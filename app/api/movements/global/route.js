import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';
export const fetchCache = 'force-no-store';
export const revalidate = 0;

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const limit = parseInt(searchParams.get('limit')) || 100;
    const page = parseInt(searchParams.get('page')) || 1;
    const skip = (page - 1) * limit;

    // Controllo data di azzeramento visivo del registro
    const clearedSetting = await prisma.systemSettings.findFirst({
      where: { key: 'global_log_cleared_at' }
    });

    let dateFilter = {};
    if (clearedSetting && clearedSetting.value) {
      dateFilter = {
        date: {
          gt: new Date(clearedSetting.value)
        }
      };
    }

    const rawMovements = await prisma.movement.findMany({
      where: dateFilter,
      skip,
      take: limit,
      orderBy: {
        date: 'desc'
      },
      include: {
        location: {
          select: {
            name: true
          }
        }
      }
    });

    // Load referenced wines separately so deleted/orphan wineIds can NEVER crash the global log
    const wineIds = [...new Set(rawMovements.map(m => m.wineId).filter(Boolean))];
    const winesList = wineIds.length > 0
      ? await prisma.wine.findMany({
          where: { id: { in: wineIds } },
          select: {
            id: true,
            name: true,
            vintage: true,
            producer: true,
            photo: true
          }
        })
      : [];
    const wineMap = new Map(winesList.map(w => [w.id, w]));

    const movements = rawMovements.map(m => ({
      ...m,
      wine: wineMap.get(m.wineId) || {
        id: m.wineId,
        name: 'Vino eliminato',
        vintage: '',
        producer: '',
        photo: null
      }
    }));

    const total = await prisma.movement.count({ where: dateFilter });

    return NextResponse.json({
      movements,
      total,
      page,
      totalPages: Math.ceil(total / limit)
    });
  } catch (error) {
    console.error('Error fetching global movements:', error);
    return NextResponse.json({ error: 'Failed to fetch global movements' }, { status: 500 });
  }
}

export async function DELETE(request) {
  try {
    const role = request.headers.get('x-user-role');
    if (role === 'viewer') {
      return NextResponse.json({ error: "Forbidden: Viewer cannot perform this action" }, { status: 403 });
    }
    const currentUser = request.headers.get('x-user-username');
    const { pin } = await request.json();

    // Verification of Deletion PIN from SystemSettings
    const pinSetting = await prisma.systemSettings.findFirst({
      where: { key: 'deletion_pin' }
    });
    const expectedPin = pinSetting?.value || '1234';

    if (String(pin || '').trim() !== String(expectedPin).trim()) {
      return NextResponse.json({ error: "PIN di sicurezza errato. Operazione annullata." }, { status: 401 });
    }

    // Imposta la data di azzeramento visivo dell'elenco del registro ad ADESSO
    const nowIso = new Date().toISOString();
    const existing = await prisma.systemSettings.findFirst({
      where: { key: 'global_log_cleared_at' }
    });

    if (existing) {
      await prisma.systemSettings.update({
        where: { id: existing.id },
        data: { value: nowIso }
      });
    } else {
      await prisma.systemSettings.create({
        data: {
          key: 'global_log_cleared_at',
          value: nowIso
        }
      });
    }

    // Elimina fisicamente solo le note/audit logs di modifica
    await prisma.movement.deleteMany({
      where: {
        OR: [
          { movementType: 'Modifica' },
          { movementType: 'Modifica Scheda' },
          { movementType: 'Modifica Movimento' },
          { movementType: 'Eliminazione Movimento' },
          { reason: 'Nuova Scheda Vino' },
          { reason: 'Modifica della scheda' }
        ]
      }
    });

    const { syncEventEmitter } = await import('@/lib/eventEmitter');
    syncEventEmitter.emit('db_update');

    return NextResponse.json({ success: true, message: 'Elenco del registro svuotato con successo. Le giacenze e le bottiglie in cantina sono rimaste intatte al 100%.' });
  } catch (error) {
    console.error('Error clearing global movement log:', error);
    return NextResponse.json({ error: 'Errore durante lo svuotamento del registro' }, { status: 500 });
  }
}
