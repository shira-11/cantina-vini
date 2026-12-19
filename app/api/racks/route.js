import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const locationIdParam = searchParams.get('locationId');

    const where = {};
    if (locationIdParam && !isNaN(parseInt(locationIdParam, 10))) {
      where.locationId = parseInt(locationIdParam, 10);
    }

    const [racks, items, wines, locations] = await Promise.all([
      prisma.cellarRack.findMany({ where, orderBy: [{ locationId: 'asc' }, { name: 'asc' }] }),
      prisma.rackSlotItem.findMany({ orderBy: [{ row: 'asc' }, { col: 'asc' }, { id: 'asc' }] }),
      prisma.wine.findMany({
        where: { isArchived: false },
        select: { id: true, name: true, vintage: true, category: true, producer: true, photo: true, bottleType: true, drinkFrom: true, drinkTo: true },
      }),
      prisma.location.findMany({ orderBy: { name: 'asc' } }),
    ]);

    const wineMap = new Map(wines.map(w => [w.id, w]));
    const locMap = new Map(locations.map(l => [l.id, l.name]));
    const itemsByRack = new Map();

    for (const it of items) {
      const w = wineMap.get(it.wineId);
      if (!w) continue;
      const arr = itemsByRack.get(it.rackId) || [];
      arr.push({ ...it, wine: w });
      itemsByRack.set(it.rackId, arr);
    }

    const enriched = racks.map(r => ({
      ...r,
      locationName: locMap.get(r.locationId) || '',
      items: itemsByRack.get(r.id) || [],
    }));

    return NextResponse.json({ racks: enriched, locations });
  } catch (err) {
    console.error('GET /api/racks error:', err);
    return NextResponse.json({ error: 'Errore caricamento mappa scaffali' }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const role = request.headers.get('x-user-role');
    if (role === 'viewer') {
      return NextResponse.json({ error: 'Permesso negato' }, { status: 403 });
    }
    const body = await request.json();
    const name = String(body.name || '').trim();
    const locationId = parseInt(body.locationId, 10);
    const rows = Math.min(20, Math.max(1, parseInt(body.rows, 10) || 5));
    const cols = Math.min(20, Math.max(1, parseInt(body.cols, 10) || 6));
    const capacityPerSlot = Math.min(30, Math.max(1, parseInt(body.capacityPerSlot, 10) || 3));

    if (!name || isNaN(locationId)) {
      return NextResponse.json({ error: 'Nome scaffale/frigo e Cantina sono obbligatori.' }, { status: 400 });
    }

    const rack = await prisma.cellarRack.create({
      data: { name, locationId, rows, cols, capacityPerSlot },
    });

    return NextResponse.json(rack, { status: 201 });
  } catch (err) {
    console.error('POST /api/racks error:', err);
    return NextResponse.json({ error: 'Errore creazione scaffale' }, { status: 500 });
  }
}
