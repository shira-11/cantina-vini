import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

// Manage slot items inside a rack (add/update/remove multiple wines per single slot/buca!)
export async function POST(request, { params }) {
  try {
    const role = request.headers.get('x-user-role');
    if (role === 'viewer') {
      return NextResponse.json({ error: 'Permesso negato' }, { status: 403 });
    }
    const { id } = await params;
    const rackId = parseInt(id, 10);
    const body = await request.json();

    const row = parseInt(body.row, 10);
    const col = parseInt(body.col, 10);
    const wineId = parseInt(body.wineId, 10);
    const quantity = Math.max(1, parseInt(body.quantity, 10) || 1);
    const depthNote = String(body.depthNote || '').trim() || null;

    if (isNaN(rackId) || isNaN(row) || isNaN(col) || isNaN(wineId)) {
      return NextResponse.json({ error: 'Dati buca o vino non validi.' }, { status: 400 });
    }

    const item = await prisma.rackSlotItem.create({
      data: { rackId, row, col, wineId, quantity, depthNote },
    });

    return NextResponse.json(item, { status: 201 });
  } catch (err) {
    console.error('POST /api/racks/[id] error:', err);
    return NextResponse.json({ error: 'Errore inserimento vino nella buca' }, { status: 500 });
  }
}

export async function PUT(request, { params }) {
  try {
    const role = request.headers.get('x-user-role');
    if (role === 'viewer') {
      return NextResponse.json({ error: 'Permesso negato' }, { status: 403 });
    }
    const { id } = await params;
    const rackId = parseInt(id, 10);
    const body = await request.json();

    // Update a single slot item quantity / depthNote
    if (body.itemId) {
      const itemId = parseInt(body.itemId, 10);
      const updated = await prisma.rackSlotItem.update({
        where: { id: itemId },
        data: {
          quantity: body.quantity !== undefined ? Math.max(1, parseInt(body.quantity, 10) || 1) : undefined,
          depthNote: body.depthNote !== undefined ? (String(body.depthNote).trim() || null) : undefined,
        },
      });
      return NextResponse.json(updated);
    }

    // Otherwise update rack metadata
    const updatedRack = await prisma.cellarRack.update({
      where: { id: rackId },
      data: {
        name: body.name ? String(body.name).trim() : undefined,
        rows: body.rows ? Math.min(20, Math.max(1, parseInt(body.rows, 10))) : undefined,
        cols: body.cols ? Math.min(20, Math.max(1, parseInt(body.cols, 10))) : undefined,
        capacityPerSlot: body.capacityPerSlot ? Math.min(30, Math.max(1, parseInt(body.capacityPerSlot, 10))) : undefined,
      },
    });
    return NextResponse.json(updatedRack);
  } catch (err) {
    console.error('PUT /api/racks/[id] error:', err);
    return NextResponse.json({ error: 'Errore aggiornamento scaffale' }, { status: 500 });
  }
}

export async function DELETE(request, { params }) {
  try {
    const role = request.headers.get('x-user-role');
    if (role === 'viewer') {
      return NextResponse.json({ error: 'Permesso negato' }, { status: 403 });
    }
    const { id } = await params;
    const rackId = parseInt(id, 10);
    const { searchParams } = new URL(request.url);
    const itemId = searchParams.get('itemId');

    if (itemId) {
      await prisma.rackSlotItem.delete({ where: { id: parseInt(itemId, 10) } });
      return NextResponse.json({ success: true });
    }

    await prisma.rackSlotItem.deleteMany({ where: { rackId } });
    await prisma.cellarRack.delete({ where: { id: rackId } });
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error('DELETE /api/racks/[id] error:', err);
    return NextResponse.json({ error: 'Errore eliminazione' }, { status: 500 });
  }
}
