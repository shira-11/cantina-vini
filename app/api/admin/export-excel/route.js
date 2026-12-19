import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import * as XLSX from 'xlsx';

export const dynamic = 'force-dynamic';

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const locationFilter = (searchParams.get('location') || '').trim();
    const onlyAvailable = searchParams.get('onlyAvailable') === '1';

    const [locations, wines, movements, grapes] = await Promise.all([
      prisma.location.findMany({ orderBy: { name: 'asc' } }),
      prisma.wine.findMany({ where: { isArchived: false }, orderBy: [{ name: 'asc' }, { vintage: 'asc' }] }),
      prisma.movement.findMany(),
      prisma.grapeVariety.findMany(),
    ]);

    const locMap = new Map(locations.map(l => [l.id, l.name]));
    const grapesByWine = new Map();
    for (const g of grapes) {
      const arr = grapesByWine.get(g.wineId) || [];
      arr.push(g.percentage ? `${g.name} ${g.percentage}%` : g.name);
      grapesByWine.set(g.wineId, arr);
    }

    const stockByWineLoc = new Map();
    const avgPriceByWine = new Map();
    for (const m of movements) {
      const lName = locMap.get(m.locationId) || '';
      const qty = m.quantity || 0;
      const key = `${m.wineId}::${lName}`;
      if (m.movementType === 'Ingresso') {
        stockByWineLoc.set(key, (stockByWineLoc.get(key) || 0) + qty);
        const p = m.price || m.tempPrice || 0;
        if (p > 0 && qty > 0) {
          const prev = avgPriceByWine.get(m.wineId) || { sum: 0, count: 0 };
          prev.sum += p * qty;
          prev.count += qty;
          avgPriceByWine.set(m.wineId, prev);
        }
      } else if (m.movementType === 'Uscita') {
        stockByWineLoc.set(key, (stockByWineLoc.get(key) || 0) - qty);
      }
    }

    const activeLocNames = locationFilter
      ? locations.filter(l => l.name === locationFilter).map(l => l.name)
      : locations.map(l => l.name);

    const rows = [];
    for (const w of wines) {
      let dispTot = 0;
      const locCols = {};
      for (const lName of activeLocNames) {
        const s = stockByWineLoc.get(`${w.id}::${lName}`) || 0;
        dispTot += s;
        locCols[lName] = s > 0 ? s : 0;
      }
      if (onlyAvailable && dispTot <= 0) continue;

      const ps = avgPriceByWine.get(w.id);
      const unitPrice = ps && ps.count > 0 ? Math.round((ps.sum / ps.count) * 100) / 100 : '';

      rows.push({
        ID: w.id,
        'Nome Vino': w.name,
        Annata: w.vintage || '',
        Nazione: w.country || '',
        Regione: w.region || '',
        Produttore: w.producer || w.producerCellar || '',
        Classificazione: w.classification || '',
        Categoria: w.category || '',
        Tipologia: w.type || '',
        Formato: w.bottleType || 'Normale 0.75',
        'Alcol %': w.alcoholContent || '',
        'Beva Da': w.drinkFrom || '',
        'Beva Fino': w.drinkTo || '',
        Vitigni: (grapesByWine.get(w.id) || []).join(', '),
        Collocazione: w.collocation || '',
        Scaffale: w.shelfNumber || '',
        'Prezzo Medio (€)': unitPrice,
        'Totale Disponibile': dispTot,
        ...locCols,
      });
    }

    const ws = XLSX.utils.json_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Cantina Vini');
    const buf = XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });

    const dateStr = new Date().toISOString().slice(0, 10);
    const suffix = locationFilter ? `_${locationFilter.replace(/\s+/g, '_')}` : '';

    return new NextResponse(buf, {
      status: 200,
      headers: {
        'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'Content-Disposition': `attachment; filename="Cantina_Vini${suffix}_${dateStr}.xlsx"`,
        'Cache-Control': 'no-store',
      },
    });
  } catch (err) {
    console.error('Export Excel error:', err);
    return NextResponse.json({ error: 'Errore esportazione Excel' }, { status: 500 });
  }
}
