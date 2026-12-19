import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getMaturityInfo } from '@/lib/maturity';

export const dynamic = 'force-dynamic';

export async function GET(request) {
  try {
    const role = request.headers.get('x-user-role');
    if (role !== 'admin') {
      return NextResponse.json({ error: 'Accesso riservato agli amministratori' }, { status: 403 });
    }

    const [locations, wines, movements] = await Promise.all([
      prisma.location.findMany({ orderBy: { name: 'asc' } }),
      prisma.wine.findMany({ where: { isArchived: false } }),
      prisma.movement.findMany({ orderBy: { date: 'desc' } }),
    ]);

    const locMap = new Map(locations.map(l => [l.id, l.name]));
    const wineMap = new Map(wines.map(w => [w.id, w]));

    // Track stock per wine & per (wine, location) + avg purchase price per wine
    const stockByWine = new Map();
    const stockByWineLoc = new Map();
    const priceStatsByWine = new Map();
    const monthlyConsumed = new Map();
    const consumedByWine = new Map();

    for (const m of movements) {
      if (!wineMap.has(m.wineId)) continue;
      const qty = m.quantity || 0;
      const locName = locMap.get(m.locationId) || 'Sconosciuta';
      const isTransfer = m.movementType === 'Ingresso' && String(m.reason || '').startsWith('Trasf. da');
      const isTransferOut = m.movementType === 'Uscita' && locations.some(l => {
        const ln = l.name.toLowerCase();
        const r = String(m.reason || '').trim().toLowerCase();
        return ln === r || ln.replace('cantina', '').trim() === r.replace('cantina', '').trim();
      });

      if (m.movementType === 'Ingresso') {
        stockByWine.set(m.wineId, (stockByWine.get(m.wineId) || 0) + qty);
        const key = `${m.wineId}::${locName}`;
        stockByWineLoc.set(key, (stockByWineLoc.get(key) || 0) + qty);

        const p = m.price || m.tempPrice || 0;
        if (p > 0 && qty > 0) {
          const ps = priceStatsByWine.get(m.wineId) || { sum: 0, count: 0 };
          ps.sum += p * qty;
          ps.count += qty;
          priceStatsByWine.set(m.wineId, ps);
        }
      } else if (m.movementType === 'Uscita') {
        stockByWine.set(m.wineId, (stockByWine.get(m.wineId) || 0) - qty);
        const key = `${m.wineId}::${locName}`;
        stockByWineLoc.set(key, (stockByWineLoc.get(key) || 0) - qty);

        if (!isTransfer && !isTransferOut && qty > 0) {
          const d = new Date(m.date);
          if (!isNaN(d.getTime())) {
            const ym = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
            monthlyConsumed.set(ym, (monthlyConsumed.get(ym) || 0) + qty);
          }
          consumedByWine.set(m.wineId, (consumedByWine.get(m.wineId) || 0) + qty);
        }
      }
    }

    const avgPrice = (wineId) => {
      const ps = priceStatsByWine.get(wineId);
      return ps && ps.count > 0 ? ps.sum / ps.count : 0;
    };

    const currentYear = new Date().getFullYear();
    let totalBottles = 0;
    let totalValue = 0;
    let availableLabels = 0;
    let lowStockLabels = 0;
    const maturityCounts = { ready: 0, young: 0, soon: 0, none: 0 };
    const byCategory = {};
    const byCountry = {};
    const byRegion = {};
    const byVintageDecade = {};
    const byLocation = {};
    for (const l of locations) {
      byLocation[l.name] = { name: l.name, bottles: 0, labels: 0, value: 0 };
    }

    const lowStockList = [];
    const drinkSoonList = [];

    for (const w of wines) {
      const stock = stockByWine.get(w.id) || 0;
      if (stock <= 0) continue;

      const unitPrice = avgPrice(w.id);
      const val = unitPrice * stock;
      totalBottles += stock;
      totalValue += val;
      availableLabels++;

      if (stock <= 2) {
        lowStockLabels++;
        lowStockList.push({ id: w.id, name: w.name, vintage: w.vintage || '', stock, producer: w.producer || '' });
      }

      const mat = getMaturityInfo(w.drinkFrom, w.drinkTo, currentYear);
      maturityCounts[mat.status] = (maturityCounts[mat.status] || 0) + stock;
      if (mat.status === 'soon') {
        drinkSoonList.push({ id: w.id, name: w.name, vintage: w.vintage || '', stock, drinkFrom: w.drinkFrom, drinkTo: w.drinkTo });
      }

      const cat = w.category || 'Non specificata';
      byCategory[cat] = (byCategory[cat] || 0) + stock;

      const country = w.country || 'Non specificata';
      byCountry[country] = (byCountry[country] || 0) + stock;

      const region = w.region || 'Non specificata';
      byRegion[region] = (byRegion[region] || 0) + stock;

      const yr = parseInt(w.vintage || '0', 10);
      const decade = yr >= 1950 ? `${Math.floor(yr / 5) * 5}–${Math.floor(yr / 5) * 5 + 4}` : 'Senza annata';
      byVintageDecade[decade] = (byVintageDecade[decade] || 0) + stock;

      for (const l of locations) {
        const lStock = stockByWineLoc.get(`${w.id}::${l.name}`) || 0;
        if (lStock > 0) {
          byLocation[l.name].bottles += lStock;
          byLocation[l.name].labels += 1;
          byLocation[l.name].value += unitPrice * lStock;
        }
      }
    }

    const toSortedArray = (obj, limit = 15) =>
      Object.entries(obj)
        .map(([name, bottles]) => ({ name, bottles }))
        .sort((a, b) => b.bottles - a.bottles)
        .slice(0, limit);

    const topConsumed = Array.from(consumedByWine.entries())
      .map(([wineId, qty]) => {
        const w = wineMap.get(wineId);
        return { id: wineId, name: w?.name || 'Vino', vintage: w?.vintage || '', qty };
      })
      .sort((a, b) => b.qty - a.qty)
      .slice(0, 10);

    const monthlyTrend = Array.from(monthlyConsumed.entries())
      .map(([month, qty]) => ({ month, qty }))
      .sort((a, b) => a.month.localeCompare(b.month))
      .slice(-12);

    // Recent tasting diary entries across cellar
    const recentTastings = movements
      .filter(m => m.movementType === 'Uscita' && (m.rating || m.tastingStatus))
      .slice(0, 12)
      .map(m => {
        const w = wineMap.get(m.wineId);
        return {
          id: m.id,
          date: m.date,
          wineId: m.wineId,
          wineName: w?.name || 'Vino',
          vintage: w?.vintage || '',
          rating: m.rating,
          tastingStatus: m.tastingStatus,
          notes: m.notes || '',
          user: m.user || '',
          location: locMap.get(m.locationId) || '',
        };
      });

    return NextResponse.json({
      summary: {
        totalCatalogWines: wines.length,
        availableLabels,
        totalBottles,
        totalValue: Math.round(totalValue * 100) / 100,
        lowStockLabels,
        maturityCounts,
      },
      byLocation: Object.values(byLocation).sort((a, b) => b.bottles - a.bottles),
      byCategory: toSortedArray(byCategory, 12),
      byCountry: toSortedArray(byCountry, 12),
      byRegion: toSortedArray(byRegion, 15),
      byVintageDecade: toSortedArray(byVintageDecade, 12),
      monthlyTrend,
      topConsumed,
      lowStockList: lowStockList.sort((a, b) => a.stock - b.stock || a.name.localeCompare(b.name)).slice(0, 25),
      drinkSoonList: drinkSoonList.sort((a, b) => (a.drinkTo || 9999) - (b.drinkTo || 9999)).slice(0, 25),
      recentTastings,
    });
  } catch (err) {
    console.error('Admin stats error:', err);
    return NextResponse.json({ error: 'Errore caricamento statistiche' }, { status: 500 });
  }
}
