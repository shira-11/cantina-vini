import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { syncEventEmitter } from '@/lib/eventEmitter';
import * as XLSX from 'xlsx';

export const dynamic = 'force-dynamic';

function norm(s) {
  return String(s || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function findCol(obj, candidates) {
  const keys = Object.keys(obj || {});
  for (const cand of candidates) {
    const k = keys.find(key => norm(key) === norm(cand) || norm(key).includes(norm(cand)));
    if (k !== undefined && obj[k] !== undefined && obj[k] !== null && String(obj[k]).trim() !== '') {
      return obj[k];
    }
  }
  return '';
}

function parseExcelRows(buffer) {
  const wb = XLSX.read(buffer, { type: 'buffer' });
  const sheetName = wb.SheetNames[0];
  const ws = wb.Sheets[sheetName];
  const raw = XLSX.utils.sheet_to_json(ws, { defval: '' });

  const parsed = [];
  for (const r of raw) {
    const name = String(findCol(r, ['nome vino', 'nome', 'vino', 'etichetta', 'name', 'descrizione']) || '').trim();
    if (!name || norm(name) === 'elenco giacenze vino' || norm(name) === 'totale') continue;

    const vintageRaw = String(findCol(r, ['annata', 'anno', 'vintage', 'year']) || '').trim();
    const vMatch = vintageRaw.match(/\b(19[5-9]\d|20[0-3]\d)\b/);
    const vintage = vMatch ? vMatch[1] : '';

    const qtyRaw = findCol(r, ['quantita', 'qta', 'q.ta', 'bottiglie', 'giacenza', 'totale disponibile', 'disponibile', 'qty', 'stock']);
    const quantity = parseInt(String(qtyRaw || '0').replace(/[^0-9-]/g, ''), 10) || 0;

    const producer = String(findCol(r, ['produttore', 'cantina produttrice', 'cantina', 'producer']) || '').trim();
    const country = String(findCol(r, ['nazione', 'paese', 'country']) || '').trim();
    const region = String(findCol(r, ['regione', 'region']) || '').trim();
    const category = String(findCol(r, ['categoria', 'category']) || '').trim();
    const bottleType = String(findCol(r, ['formato', 'tipo bottiglia', 'bottiglia', 'bottleType']) || 'Normale 0.75').trim();
    const priceRaw = findCol(r, ['prezzo', 'prezzo medio', 'price']);
    const price = parseFloat(String(priceRaw || '').replace(',', '.').replace(/[^0-9.]/g, '')) || null;

    parsed.push({
      name,
      vintage,
      quantity,
      producer,
      country,
      region,
      category,
      bottleType: bottleType || 'Normale 0.75',
      price,
    });
  }
  return parsed;
}

export async function POST(request) {
  try {
    const role = request.headers.get('x-user-role');
    if (role !== 'admin') {
      return NextResponse.json({ error: 'Accesso riservato agli amministratori' }, { status: 403 });
    }
    const currentUser = request.headers.get('x-user-username') || 'Admin';

    const formData = await request.formData();
    const file = formData.get('file');
    const mode = String(formData.get('mode') || 'preview');
    const locationId = parseInt(String(formData.get('locationId') || ''), 10);
    const reason = String(formData.get('reason') || 'Inventario').trim() || 'Inventario';
    const createMissingWines = formData.get('createMissingWines') !== 'false';

    if (!file) {
      return NextResponse.json({ error: 'Nessun file Excel caricato.' }, { status: 400 });
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const items = parseExcelRows(buffer);
    if (items.length === 0) {
      return NextResponse.json({ error: 'Nessuna riga valida trovata nel file Excel. Verifica che ci sia una colonna "Nome" o "Vino".' }, { status: 400 });
    }

    const allWines = await prisma.wine.findMany({ where: { isArchived: false } });
    const byExact = new Map();
    const byName = new Map();
    for (const w of allWines) {
      const k = `${norm(w.name)}::${String(w.vintage || '').trim()}`;
      if (!byExact.has(k)) byExact.set(k, w);
      const nk = norm(w.name);
      if (!byName.has(nk)) byName.set(nk, w);
    }

    const analyzed = items.map(item => {
      const k = `${norm(item.name)}::${item.vintage}`;
      const matched = byExact.get(k) || (!item.vintage ? byName.get(norm(item.name)) : null);
      const template = matched || byName.get(norm(item.name)) || null;
      return {
        ...item,
        status: matched ? 'matched' : (item.quantity > 0 ? 'new_wine' : 'skip_zero'),
        matchedWineId: matched?.id || null,
        matchedWineName: matched ? `${matched.name} (${matched.vintage || 'N.D.'})` : null,
        templateWineId: template?.id || null,
      };
    });

    if (mode === 'preview') {
      const matchedCount = analyzed.filter(a => a.status === 'matched' && a.quantity > 0).length;
      const newCount = analyzed.filter(a => a.status === 'new_wine' && a.quantity > 0).length;
      const skippedCount = analyzed.filter(a => a.quantity <= 0).length;
      const totalBottles = analyzed.reduce((s, a) => s + (a.quantity > 0 ? a.quantity : 0), 0);

      return NextResponse.json({
        preview: true,
        totalRows: analyzed.length,
        matchedCount,
        newCount,
        skippedCount,
        totalBottles,
        items: analyzed.slice(0, 150),
      });
    }

    if (!locationId || isNaN(locationId)) {
      return NextResponse.json({ error: 'Seleziona la Cantina Fisica di destinazione.' }, { status: 400 });
    }

    let createdWines = 0;
    let createdMovements = 0;
    let totalBottlesImported = 0;

    for (const item of analyzed) {
      if (item.quantity <= 0) continue;

      let wineId = item.matchedWineId;
      if (!wineId) {
        if (!createMissingWines) continue;
        const tpl = item.templateWineId ? allWines.find(w => w.id === item.templateWineId) : null;
        const created = await prisma.wine.create({
          data: {
            name: item.name,
            vintage: item.vintage || null,
            country: item.country || tpl?.country || null,
            region: item.region || tpl?.region || null,
            producer: item.producer || tpl?.producer || null,
            producerCellar: item.producer || tpl?.producerCellar || null,
            classification: tpl?.classification || null,
            category: item.category || tpl?.category || null,
            type: tpl?.type || null,
            alcoholContent: tpl?.alcoholContent || null,
            tempMin: tpl?.tempMin || null,
            tempMax: tpl?.tempMax || null,
            bottleType: item.bottleType || tpl?.bottleType || 'Normale 0.75',
            photo: tpl?.photo || null,
            notes: tpl?.notes || null,
          },
        });
        wineId = created.id;
        createdWines++;
      }

      await prisma.movement.create({
        data: {
          wineId,
          locationId,
          movementType: 'Ingresso',
          quantity: item.quantity,
          bottleType: item.bottleType || 'Normale 0.75',
          reason,
          price: item.price || null,
          notes: `Importato da Excel (${file.name || 'file'})`,
          user: currentUser,
        },
      });
      createdMovements++;
      totalBottlesImported += item.quantity;
    }

    syncEventEmitter.emit('db_update');

    return NextResponse.json({
      success: true,
      createdWines,
      createdMovements,
      totalBottlesImported,
    });
  } catch (err) {
    console.error('Import Excel error:', err);
    return NextResponse.json({ error: 'Errore importazione Excel: ' + err.message }, { status: 500 });
  }
}
