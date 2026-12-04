import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { syncEventEmitter } from '@/lib/eventEmitter';
import { addCustomMetadata } from '@/lib/metadata';
import { getWinesCache, setWinesCache } from '@/lib/serverCache';

export const dynamic = 'force-dynamic';
export const fetchCache = 'force-no-store';
export const revalidate = 0;

async function loadAllWines(showArchived) {
  const cached = getWinesCache(showArchived);
  if (cached) return cached;

  // Run 4 flat queries in parallel (1 network round-trip to Turso instead of 8+ sequential Prisma includes)
  const [locations, rawWines, allGrapes, allMovements] = await Promise.all([
    prisma.location.findMany(),
    prisma.wine.findMany({
      where: { isArchived: showArchived },
      orderBy: { name: 'asc' }
    }),
    prisma.grapeVariety.findMany(),
    prisma.movement.findMany()
  ]);

  const locMap = new Map(locations.map(l => [l.id, l]));

  const grapesByWine = new Map();
  for (const g of allGrapes) {
    let arr = grapesByWine.get(g.wineId);
    if (!arr) {
      arr = [];
      grapesByWine.set(g.wineId, arr);
    }
    arr.push(g);
  }

  const movementsByWine = new Map();
  for (const m of allMovements) {
    let arr = movementsByWine.get(m.wineId);
    if (!arr) {
      arr = [];
      movementsByWine.set(m.wineId, arr);
    }
    arr.push({
      ...m,
      location: m.locationId ? (locMap.get(m.locationId) || null) : null
    });
  }

  const winesWithStock = rawWines.map(w => {
    const wineMovs = movementsByWine.get(w.id) || [];
    let totalStock = 0;
    for (const m of wineMovs) {
      if (m.movementType === 'Ingresso') totalStock += m.quantity;
      else if (m.movementType === 'Uscita') totalStock -= m.quantity;
    }
    return {
      ...w,
      grapeVarieties: grapesByWine.get(w.id) || [],
      movements: wineMovs,
      totalStock
    };
  });

  return setWinesCache(showArchived, winesWithStock);
}

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const search = (searchParams.get('search') || '').trim();
    const showArchived = searchParams.get('archived') === 'true';

    const cached = await loadAllWines(showArchived);

    if (!search) {
      return new NextResponse(cached.jsonString, {
        status: 200,
        headers: {
          'Content-Type': 'application/json',
          'Cache-Control': 'no-store'
        }
      });
    }

    // Exact ID shortcut for QR code scans or direct ID search (e.g. "11203")
    if (/^\d+$/.test(search)) {
      const exactId = parseInt(search, 10);
      const exactWine = cached.data.find(w => w.id === exactId);
      if (exactWine) {
        return NextResponse.json([exactWine]);
      }
    }

    const stopWords = ['di', 'da', 'in', 'con', 'su', 'per', 'tra', 'fra', 'il', 'lo', 'la', 'i', 'gli', 'le', 'un', 'uno', 'una', 'vino', 'annata', 'del', 'della', 'dello', 'degli', 'delle'];
    const words = search.toLowerCase()
      .replace(/italiano/g, 'italia')
      .replace(/italiana/g, 'italia')
      .replace(/francese/g, 'francia')
      .replace(/spagnolo/g, 'spagna')
      .split(/[\s,]+/)
      .filter(w => w.length > 1 && !stopWords.includes(w));

    const searchTerms = words.length > 0 ? words : [search.toLowerCase()];

    const filtered = cached.data.filter(w => {
      return searchTerms.every(term => {
        const numVal = parseInt(term, 10);
        const isNumeric = !isNaN(numVal) && String(numVal) === term;
        if (isNumeric && w.id === numVal) return true;
        if (w.name && w.name.toLowerCase().includes(term)) return true;
        if (w.country && w.country.toLowerCase().includes(term)) return true;
        if (w.category && w.category.toLowerCase().includes(term)) return true;
        if (w.producer && w.producer.toLowerCase().includes(term)) return true;
        if (w.producerCellar && w.producerCellar.toLowerCase().includes(term)) return true;
        if (w.region && w.region.toLowerCase().includes(term)) return true;
        if (w.collocation && w.collocation.toLowerCase().includes(term)) return true;
        if (w.shelfNumber && w.shelfNumber.toLowerCase().includes(term)) return true;
        if (w.classification && w.classification.toLowerCase().includes(term)) return true;
        if (w.bottleType && w.bottleType.toLowerCase().includes(term)) return true;
        if (w.vintage && w.vintage.toLowerCase().includes(term)) return true;
        if (w.position && w.position.toLowerCase().includes(term)) return true;
        if (w.movements && w.movements.some(m =>
          (m.bottleType && m.bottleType.toLowerCase().includes(term)) ||
          (m.location && m.location.name && m.location.name.toLowerCase().includes(term))
        )) return true;
        return false;
      });
    });

    return NextResponse.json(filtered);
  } catch (error) {
    console.error("Database Error:", error);
    return NextResponse.json({ error: "Failed to fetch wines" }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const role = request.headers.get('x-user-role');
    if (role === 'viewer') {
      return NextResponse.json({ error: "Forbidden: Viewer cannot perform this action" }, { status: 403 });
    }
    const data = await request.json();
    const currentUser = request.headers.get('x-user-username');

    const newWine = await prisma.wine.create({
      data: {
        name: data.name,
        vintage: data.vintage,
        country: data.country,
        region: data.region,
        position: data.position || null,
        collocation: data.collocation || null,
        shelfNumber: data.shelfNumber || null,
        producerCellar: data.producerCellar,
        producer: data.producer,
        classification: data.classification,
        category: data.category,
        type: data.type,
        alcoholContent: data.alcoholContent ? parseFloat(data.alcoholContent) : null,
        tempMin: data.tempMin ? parseFloat(data.tempMin) : null,
        tempMax: data.tempMax ? parseFloat(data.tempMax) : null,
        bottleType: data.bottleType || data._initialBottleType || null,
        notes: data.notes,
        photo: data.photo,
        photoBack: data.photoBack,
        movements: {
          create: (() => {
            const movs = [];
            if (data.movements?.filter(m => m.isNew || String(m.id).startsWith('temp-')).length > 0) {
              data.movements.filter(m => m.isNew || String(m.id).startsWith('temp-')).forEach(m => {
                movs.push({
                  date: new Date(m.date),
                  movementType: m.movementType,
                  quantity: m.quantity,
                  bottleType: m.bottleType,
                  collocation: m.collocation || data.collocation || null,
                  shelfNumber: m.shelfNumber || data.shelfNumber || null,
                  reason: m.reason,
                  vendor: m.vendor,
                  price: m.price ? parseFloat(m.price) : null,
                  tempPrice: m.tempPrice ? parseFloat(m.tempPrice) : null,
                  locationId: parseInt(m.locationId || m.location?.id),
                  notes: m.notes || '',
                  user: m.user || currentUser || null
                });
              });
            }
            // Always log the creation of the wine record if a valid location is provided
            const locId = (data.movements && data.movements[0]?.locationId) 
              ? parseInt(data.movements[0].locationId) 
              : (data.locationId ? parseInt(data.locationId) : null);
            
            if (locId) {
              movs.push({
                date: new Date(),
                movementType: 'Modifica',
                quantity: 0,
                reason: 'Nuova Scheda Vino',
                locationId: locId,
                notes: 'Nuova scheda vino aggiunta al gestionale',
                user: currentUser || null
              });
            }
            return movs;
          })()
        },
        grapeVarieties: (data.grapeVarieties?.filter(g => g.name && g.name.trim() !== '').length > 0) ? {
          create: data.grapeVarieties.filter(g => g.name && g.name.trim() !== '').map(g => ({
            name: g.name,
            percentage: g.percentage ? parseFloat(g.percentage) : null
          }))
        } : undefined
      }
    });

    // Auto-register custom metadata to keep in suggestions
    if (data.position) await addCustomMetadata('position', data.position);
    if (data.collocation) await addCustomMetadata('collocation', data.collocation);
    if (data.shelfNumber) await addCustomMetadata('shelfNumber', data.shelfNumber);
    if (data.producerCellar) await addCustomMetadata('producerCellar', data.producerCellar);
    if (data.producer) await addCustomMetadata('producer', data.producer);
    if (data.classification) await addCustomMetadata('classification', data.classification);
    if (data.category) await addCustomMetadata('category', data.category);
    if (data.type) await addCustomMetadata('type', data.type);

    syncEventEmitter.emit('db_update');
    return NextResponse.json(newWine, { status: 201 });
  } catch (error) {
    console.error("Database Error:", error);
    return NextResponse.json({ error: "Failed to create wine" }, { status: 500 });
  }
}
