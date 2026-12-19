'use client';

import React, { useEffect, useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, LayoutGrid, Plus, Trash, Search, Wine, Layers } from 'lucide-react';
import WineBottleLoader from '@/components/WineBottleLoader';

const DEPTH_OPTIONS = ['Davanti', 'Centro', 'Fondo', 'Sinistra', 'Destra', 'Sopra', 'Sotto'];

export default function RacksMapPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [racks, setRacks] = useState([]);
  const [locations, setLocations] = useState([]);
  const [allWines, setAllWines] = useState([]);
  const [selectedLocId, setSelectedLocId] = useState('');
  const [activeRackId, setActiveRackId] = useState(null);
  const [viewMode, setViewMode] = useState('grid'); // 'grid' | 'auto_shelf'
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCell, setSelectedCell] = useState(null); // { row, col }

  // New rack modal state
  const [showNewRack, setShowNewRack] = useState(false);
  const [newRack, setNewRack] = useState({ name: '', locationId: '', rows: 5, cols: 6, capacityPerSlot: 3 });

  // Add wine to slot state (supports 3+ wines in the same buca!)
  const [wineSearchSlot, setWineSearchSlot] = useState('');
  const [slotWineId, setSlotWineId] = useState('');
  const [slotQty, setSlotQty] = useState(1);
  const [slotDepth, setSlotDepth] = useState('Davanti');
  const [busy, setBusy] = useState(false);

  const loadData = async () => {
    try {
      const [rRes, wRes] = await Promise.all([
        fetch('/api/racks'),
        fetch('/api/wines'),
      ]);
      const rData = await rRes.json();
      const wData = await wRes.json();
      setRacks(rData.racks || []);
      setLocations(rData.locations || []);
      setAllWines(Array.isArray(wData) ? wData : []);

      if (!selectedLocId && rData.locations?.length > 0) {
        const casaNera = rData.locations.find(l => l.name.toLowerCase().includes('casa nera'));
        setSelectedLocId(String((casaNera || rData.locations[0]).id));
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const locRacks = useMemo(() => {
    if (!selectedLocId) return racks;
    return racks.filter(r => String(r.locationId) === String(selectedLocId));
  }, [racks, selectedLocId]);

  useEffect(() => {
    if (locRacks.length > 0 && !locRacks.some(r => r.id === activeRackId)) {
      setActiveRackId(locRacks[0].id);
      setSelectedCell(null);
    } else if (locRacks.length === 0) {
      setActiveRackId(null);
      setSelectedCell(null);
    }
  }, [locRacks, activeRackId]);

  const activeRack = locRacks.find(r => r.id === activeRackId) || null;
  const activeLocationObj = locations.find(l => String(l.id) === String(selectedLocId));

  // Wines available in the currently selected location (plus fallback to all wines for searching)
  const winesInSelectedLoc = useMemo(() => {
    const locName = activeLocationObj?.name;
    return allWines.map(w => {
      let stock = w.totalStock || 0;
      if (locName && w.movements) {
        stock = w.movements.reduce((s, m) => {
          if (m.location?.name !== locName) return s;
          return m.movementType === 'Ingresso' ? s + (m.quantity || 0) : s - (m.quantity || 0);
        }, 0);
      }
      return { ...w, locStock: stock };
    });
  }, [allWines, activeLocationObj]);

  const slotWineCandidates = useMemo(() => {
    const q = wineSearchSlot.trim().toLowerCase();
    const list = winesInSelectedLoc.filter(w => {
      if (!q) return w.locStock > 0;
      return (
        (w.name || '').toLowerCase().includes(q) ||
        (w.producer || '').toLowerCase().includes(q) ||
        String(w.vintage || '').includes(q)
      );
    });
    return list.sort((a, b) => (b.locStock - a.locStock) || (a.name || '').localeCompare(b.name || '')).slice(0, 60);
  }, [winesInSelectedLoc, wineSearchSlot]);

  // Automatic Shelf/Collocation View (Opzione A built right alongside Opzione B!)
  const autoShelves = useMemo(() => {
    const map = new Map();
    for (const w of winesInSelectedLoc) {
      if (w.locStock <= 0) continue;
      const col = w.collocation || 'Non assegnata';
      const sh = w.shelfNumber ? `Scaffale ${w.shelfNumber}` : 'Generico';
      const key = `${col} — ${sh}`;
      if (!map.has(key)) map.set(key, []);
      map.get(key).push(w);
    }
    return Array.from(map.entries()).sort((a, b) => a[0].localeCompare(b[0]));
  }, [winesInSelectedLoc]);

  const handleCreateRack = async (e) => {
    e.preventDefault();
    if (!newRack.name.trim()) return;
    setBusy(true);
    try {
      const res = await fetch('/api/racks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...newRack,
          locationId: newRack.locationId || selectedLocId,
        }),
      });
      if (res.ok) {
        const created = await res.json();
        setShowNewRack(false);
        setNewRack({ name: '', locationId: selectedLocId, rows: 5, cols: 6, capacityPerSlot: 3 });
        await loadData();
        setActiveRackId(created.id);
      }
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteRack = async (rackId) => {
    if (!window.confirm('Eliminare questo scaffale/frigo dalla mappa? (Le bottiglie e le giacenze in cantina NON verranno toccate!)')) return;
    setBusy(true);
    try {
      await fetch(`/api/racks/${rackId}`, { method: 'DELETE' });
      setSelectedCell(null);
      await loadData();
    } finally {
      setBusy(false);
    }
  };

  const handleAddWineToSlot = async () => {
    if (!activeRack || !selectedCell || !slotWineId) return;
    setBusy(true);
    try {
      const res = await fetch(`/api/racks/${activeRack.id}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          row: selectedCell.row,
          col: selectedCell.col,
          wineId: parseInt(slotWineId, 10),
          quantity: parseInt(slotQty, 10) || 1,
          depthNote: slotDepth,
        }),
      });
      if (res.ok) {
        setSlotWineId('');
        setSlotQty(1);
        await loadData();
      }
    } finally {
      setBusy(false);
    }
  };

  const handleRemoveSlotItem = async (itemId) => {
    if (!activeRack) return;
    setBusy(true);
    try {
      await fetch(`/api/racks/${activeRack.id}?itemId=${itemId}`, { method: 'DELETE' });
      await loadData();
    } finally {
      setBusy(false);
    }
  };

  const getCellItems = (row, col) => {
    if (!activeRack) return [];
    return (activeRack.items || []).filter(it => it.row === row && it.col === col);
  };

  const cellMatchesSearch = (items) => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return false;
    return items.some(it =>
      (it.wine?.name || '').toLowerCase().includes(q) ||
      (it.wine?.producer || '').toLowerCase().includes(q) ||
      String(it.wine?.vintage || '').includes(q)
    );
  };

  const getCatDot = (cat) => {
    const c = (cat || '').toLowerCase();
    if (c.includes('ross')) return '#be123c';
    if (c.includes('bianc')) return '#ca8a04';
    if (c.includes('ros')) return '#ec4899';
    if (c.includes('champ') || c.includes('spum') || c.includes('franc') || c.includes('pros')) return '#0284c7';
    return '#64748b';
  };

  if (loading) return <WineBottleLoader message="Caricamento mappa scaffali..." />;

  const selectedCellItems = selectedCell ? getCellItems(selectedCell.row, selectedCell.col) : [];

  return (
    <div style={{ minHeight: '100vh', background: '#f1f5f9', padding: '1.25rem' }}>
      <div style={{ maxWidth: '1340px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        {/* Header */}
        <div style={{ background: 'white', padding: '1rem 1.25rem', borderRadius: '14px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem', boxShadow: '0 2px 8px rgba(0,0,0,0.05)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <button onClick={() => router.push('/')} className="btn" style={{ border: '1px solid #cbd5e1', background: 'white', display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
              <ArrowLeft size={18} /> Cantina
            </button>
            <LayoutGrid size={24} color="#0d9488" />
            <div>
              <h1 style={{ margin: 0, fontSize: '1.25rem', color: '#0f172a' }}>Mappa Scaffali & Buche 2D</h1>
              <p style={{ margin: 0, fontSize: '0.82rem', color: '#64748b' }}>Ogni buca può contenere anche 3 o più vini diversi (Davanti / Centro / Fondo)</p>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', flexWrap: 'wrap' }}>
            <select
              value={selectedLocId}
              onChange={(e) => setSelectedLocId(e.target.value)}
              style={{ padding: '0.5rem 0.75rem', borderRadius: '8px', border: '1px solid #0d9488', fontWeight: 700, color: '#0f766e', background: '#f0fdfa' }}
            >
              {locations.map(l => <option key={l.id} value={l.id}>{l.name}</option>)}
            </select>

            <div style={{ display: 'inline-flex', background: '#e2e8f0', borderRadius: '8px', padding: '3px' }}>
              <button
                onClick={() => setViewMode('grid')}
                style={{ padding: '5px 10px', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 700, fontSize: '0.82rem', background: viewMode === 'grid' ? 'white' : 'transparent', color: '#0f172a' }}
              >
                🗺️ Griglia Buche 2D
              </button>
              <button
                onClick={() => setViewMode('auto_shelf')}
                style={{ padding: '5px 10px', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 700, fontSize: '0.82rem', background: viewMode === 'auto_shelf' ? 'white' : 'transparent', color: '#0f172a' }}
              >
                📚 Ripiani Automatici
              </button>
            </div>

            {viewMode === 'grid' && (
              <button
                onClick={() => {
                  setNewRack({ name: '', locationId: selectedLocId, rows: 5, cols: 6, capacityPerSlot: 3 });
                  setShowNewRack(true);
                }}
                className="btn btn-primary"
                style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}
              >
                <Plus size={16} /> Nuovo Scaffale / Frigo
              </button>
            )}
          </div>
        </div>

        {viewMode === 'auto_shelf' ? (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1rem' }}>
            {autoShelves.length === 0 ? (
              <div style={{ background: 'white', padding: '2rem', borderRadius: '14px', gridColumn: '1/-1', textAlign: 'center', color: '#64748b' }}>
                Nessuna bottiglia disponibile in <strong>{activeLocationObj?.name}</strong>.
              </div>
            ) : autoShelves.map(([shelfTitle, list]) => (
              <div key={shelfTitle} style={{ background: 'white', borderRadius: '14px', padding: '1rem', border: '1px solid #e2e8f0' }}>
                <h3 style={{ margin: '0 0 0.75rem', fontSize: '0.95rem', color: '#0f172a', borderBottom: '1px solid #f1f5f9', paddingBottom: '0.5rem' }}>
                  📦 {shelfTitle} ({list.reduce((s, w) => s + w.locStock, 0)} bt.)
                </h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem', maxHeight: '300px', overflowY: 'auto' }}>
                  {list.map(w => (
                    <div key={w.id} onClick={() => router.push(`/wine/${w.id}`)} style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', padding: '0.35rem 0.5rem', background: '#f8fafc', borderRadius: '8px', cursor: 'pointer' }}>
                      <div style={{ width: '28px', height: '38px', background: 'white', borderRadius: '4px', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', flexShrink: 0 }}>
                        {w.photo ? <img src={w.photo} alt="" style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }} /> : <Wine size={14} color="#94a3b8" />}
                      </div>
                      <div style={{ flex: 1, minWidth: 0, fontSize: '0.84rem' }}>
                        <div style={{ fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{w.name}</div>
                        <div style={{ fontSize: '0.76rem', color: '#64748b' }}>{w.vintage || 'N.D.'}</div>
                      </div>
                      <strong style={{ color: '#059669', fontSize: '0.85rem' }}>{w.locStock} bt.</strong>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <>
            {/* Rack Tabs + Live Wine Search Highlighter */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                {locRacks.map(r => (
                  <button
                    key={r.id}
                    onClick={() => { setActiveRackId(r.id); setSelectedCell(null); }}
                    style={{
                      padding: '0.5rem 0.9rem',
                      borderRadius: '10px',
                      border: activeRackId === r.id ? '2px solid #0d9488' : '1px solid #cbd5e1',
                      background: activeRackId === r.id ? '#0d9488' : 'white',
                      color: activeRackId === r.id ? 'white' : '#334155',
                      fontWeight: 700,
                      cursor: 'pointer',
                      fontSize: '0.88rem',
                    }}
                  >
                    🗄️ {r.name} ({r.rows}×{r.cols})
                  </button>
                ))}
              </div>

              <div style={{ position: 'relative', minWidth: '260px' }}>
                <Search size={16} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: '#64748b' }} />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Trova vino nella mappa (es. Barolo)..."
                  style={{ width: '100%', padding: '0.5rem 0.75rem 0.5rem 2rem', borderRadius: '10px', border: '1px solid #cbd5e1', background: 'white', fontSize: '0.88rem' }}
                />
              </div>
            </div>

            {!activeRack ? (
              <div style={{ background: 'white', padding: '3rem 1.5rem', borderRadius: '14px', textAlign: 'center', border: '2px dashed #cbd5e1' }}>
                <LayoutGrid size={42} color="#0d9488" style={{ margin: '0 auto 0.75rem' }} />
                <h2 style={{ margin: '0 0 0.4rem', color: '#0f172a' }}>Nessuno scaffale/frigo creato per {activeLocationObj?.name}</h2>
                <p style={{ color: '#64748b', maxWidth: '500px', margin: '0 auto 1.25rem', fontSize: '0.92rem' }}>
                  Crea il tuo primo frigo o scaffale (es. 5 ripiani × 6 buche). In ogni singola buca potrai inserire anche <strong>3 o più vini diversi</strong> indicando se sono Davanti, Centro o Fondo!
                </p>
                <button
                  onClick={() => {
                    setNewRack({ name: 'Frigo 1', locationId: selectedLocId, rows: 5, cols: 6, capacityPerSlot: 3 });
                    setShowNewRack(true);
                  }}
                  className="btn btn-primary"
                >
                  + Crea il primo Scaffale / Frigo
                </button>
              </div>
            ) : (
              <div style={{ display: 'grid', gridTemplateColumns: selectedCell ? 'minmax(0, 1.5fr) minmax(320px, 1fr)' : '1fr', gap: '1rem', alignItems: 'start' }}>
                {/* 2D Grid */}
                <div style={{ background: 'white', padding: '1.25rem', borderRadius: '14px', border: '1px solid #e2e8f0', overflowX: 'auto' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                    <div>
                      <strong style={{ fontSize: '1.05rem', color: '#0f172a' }}>{activeRack.name}</strong>
                      <span style={{ marginLeft: '0.6rem', fontSize: '0.82rem', color: '#64748b' }}>
                        {activeRack.rows} file × {activeRack.cols} buche · fino a {activeRack.capacityPerSlot}+ bottiglie/buca
                      </span>
                    </div>
                    <button
                      onClick={() => handleDeleteRack(activeRack.id)}
                      style={{ background: '#fef2f2', color: '#dc2626', border: '1px solid #fecaca', borderRadius: '8px', padding: '5px 10px', cursor: 'pointer', fontSize: '0.8rem', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: '4px' }}
                    >
                      <Trash size={14} /> Elimina scaffale
                    </button>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: `36px repeat(${activeRack.cols}, minmax(96px, 1fr))`, gap: '6px' }}>
                    <div />
                    {Array.from({ length: activeRack.cols }, (_, ci) => (
                      <div key={ci} style={{ textAlign: 'center', fontSize: '0.75rem', fontWeight: 700, color: '#64748b' }}>
                        Col. {ci + 1}
                      </div>
                    ))}

                    {Array.from({ length: activeRack.rows }, (_, ri) => {
                      const rowNum = ri + 1;
                      return (
                        <React.Fragment key={rowNum}>
                          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.78rem', fontWeight: 800, color: '#475569' }}>
                            R{rowNum}
                          </div>
                          {Array.from({ length: activeRack.cols }, (_, ci) => {
                            const colNum = ci + 1;
                            const items = getCellItems(rowNum, colNum);
                            const totBt = items.reduce((s, it) => s + (it.quantity || 1), 0);
                            const isSelected = selectedCell?.row === rowNum && selectedCell?.col === colNum;
                            const isHit = cellMatchesSearch(items);

                            return (
                              <div
                                key={`${rowNum}-${colNum}`}
                                onClick={() => setSelectedCell({ row: rowNum, col: colNum })}
                                style={{
                                  minHeight: '78px',
                                  borderRadius: '10px',
                                  padding: '6px',
                                  cursor: 'pointer',
                                  background: isHit ? '#fef08a' : isSelected ? '#ecfeff' : items.length > 0 ? '#f8fafc' : '#ffffff',
                                  border: isHit ? '2.5px solid #ca8a04' : isSelected ? '2.5px solid #0d9488' : items.length > 0 ? '1.5px solid #94a3b8' : '1px dashed #cbd5e1',
                                  display: 'flex',
                                  flexDirection: 'column',
                                  justifyContent: 'space-between',
                                  transition: 'all 0.15s',
                                }}
                                title={`Riga ${rowNum}, Buca ${colNum} — ${items.length} vini (${totBt} bt.)`}
                              >
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.68rem', color: '#64748b', fontWeight: 700 }}>
                                  <span>R{rowNum}-B{colNum}</span>
                                  {totBt > 0 && (
                                    <span style={{ background: '#0f172a', color: 'white', borderRadius: '8px', padding: '1px 5px', fontSize: '0.66rem' }}>
                                      {totBt} bt
                                    </span>
                                  )}
                                </div>

                                {items.length === 0 ? (
                                  <div style={{ textAlign: 'center', fontSize: '0.72rem', color: '#cbd5e1', margin: 'auto 0' }}>+ vuota</div>
                                ) : (
                                  <div style={{ display: 'flex', flexDirection: 'column', gap: '2px', marginTop: '3px' }}>
                                    {items.slice(0, 3).map((it) => (
                                      <div
                                        key={it.id}
                                        style={{
                                          display: 'flex',
                                          alignItems: 'center',
                                          gap: '4px',
                                          fontSize: '0.7rem',
                                          color: '#0f172a',
                                          background: 'white',
                                          borderRadius: '4px',
                                          padding: '1px 4px',
                                          borderLeft: `3px solid ${getCatDot(it.wine?.category)}`,
                                          overflow: 'hidden',
                                        }}
                                      >
                                        <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontWeight: 600 }}>
                                          {it.wine?.name}
                                        </span>
                                      </div>
                                    ))}
                                    {items.length > 3 && (
                                      <div style={{ fontSize: '0.66rem', color: '#0d9488', fontWeight: 700 }}>+{items.length - 3} altri</div>
                                    )}
                                  </div>
                                )}
                              </div>
                            );
                          })}
                        </React.Fragment>
                      );
                    })}
                  </div>
                </div>

                {/* Right Panel: Selected Buca Details (supports 3+ wines in the same buca!) */}
                {selectedCell && (
                  <div style={{ background: 'white', padding: '1.25rem', borderRadius: '14px', border: '2px solid #0d9488', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <h3 style={{ margin: 0, fontSize: '1.05rem', color: '#0f172a', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                        <Layers size={18} color="#0d9488" /> Riga {selectedCell.row} — Buca {selectedCell.col}
                      </h3>
                      <button onClick={() => setSelectedCell(null)} style={{ background: 'transparent', border: 'none', cursor: 'pointer', fontWeight: 700, color: '#64748b' }}>✕</button>
                    </div>

                    {/* Existing wines inside this buca */}
                    <div>
                      <div style={{ fontSize: '0.82rem', fontWeight: 700, color: '#475569', marginBottom: '0.5rem' }}>
                        Vini in questa buca ({selectedCellItems.length}):
                      </div>
                      {selectedCellItems.length === 0 ? (
                        <div style={{ padding: '0.85rem', background: '#f8fafc', borderRadius: '8px', color: '#64748b', fontSize: '0.86rem' }}>
                          Buca vuota. Aggiungi qui sotto uno o più vini (anche 3 diversi!).
                        </div>
                      ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                          {selectedCellItems.map((it) => (
                            <div key={it.id} style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', padding: '0.55rem', borderRadius: '10px', border: '1px solid #e2e8f0', background: '#f8fafc' }}>
                              <div style={{ width: '34px', height: '46px', background: 'white', borderRadius: '6px', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', flexShrink: 0 }}>
                                {it.wine?.photo ? <img src={it.wine.photo} alt="" style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }} /> : <Wine size={16} color="#94a3b8" />}
                              </div>
                              <div style={{ flex: 1, minWidth: 0 }}>
                                <div onClick={() => router.push(`/wine/${it.wineId}`)} style={{ fontWeight: 700, fontSize: '0.86rem', color: '#0284c7', cursor: 'pointer' }}>
                                  {it.wine?.name} {it.wine?.vintage ? `(${it.wine.vintage})` : ''}
                                </div>
                                <div style={{ fontSize: '0.76rem', color: '#475569', display: 'flex', gap: '0.4rem', flexWrap: 'wrap', marginTop: '2px' }}>
                                  <span><strong>{it.quantity} bt.</strong></span>
                                  {it.depthNote && <span style={{ background: '#e0f2fe', color: '#0369a1', padding: '0 6px', borderRadius: '10px', fontWeight: 600 }}>{it.depthNote}</span>}
                                </div>
                              </div>
                              <button
                                onClick={() => handleRemoveSlotItem(it.id)}
                                disabled={busy}
                                style={{ background: '#fee2e2', color: '#dc2626', border: 'none', borderRadius: '6px', padding: '6px', cursor: 'pointer' }}
                                title="Togli dalla buca"
                              >
                                <Trash size={14} />
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Add another wine to the SAME buca */}
                    <div style={{ borderTop: '1px solid #e2e8f0', paddingTop: '0.9rem', display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
                      <div style={{ fontSize: '0.85rem', fontWeight: 700, color: '#0f172a' }}>➕ Aggiungi un vino in questa buca:</div>
                      <input
                        type="text"
                        value={wineSearchSlot}
                        onChange={(e) => setWineSearchSlot(e.target.value)}
                        placeholder="Filtra vino (es. Barolo, Riesling)..."
                        style={{ padding: '0.5rem 0.7rem', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.86rem' }}
                      />
                      <select
                        value={slotWineId}
                        onChange={(e) => setSlotWineId(e.target.value)}
                        style={{ padding: '0.55rem', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.85rem' }}
                      >
                        <option value="">-- Scegli vino --</option>
                        {slotWineCandidates.map(w => (
                          <option key={w.id} value={w.id}>
                            {w.name} ({w.vintage || 'N.D.'}) {w.locStock > 0 ? `[${w.locStock} bt.]` : ''}
                          </option>
                        ))}
                      </select>

                      <div style={{ display: 'flex', gap: '0.5rem' }}>
                        <div style={{ flex: 1 }}>
                          <label style={{ fontSize: '0.75rem', color: '#64748b', display: 'block' }}>Bottiglie</label>
                          <input
                            type="number"
                            min="1"
                            max="30"
                            value={slotQty}
                            onChange={(e) => setSlotQty(e.target.value)}
                            style={{ width: '100%', padding: '0.45rem', borderRadius: '8px', border: '1px solid #cbd5e1' }}
                          />
                        </div>
                        <div style={{ flex: 1.4 }}>
                          <label style={{ fontSize: '0.75rem', color: '#64748b', display: 'block' }}>Posizione nella buca</label>
                          <select
                            value={slotDepth}
                            onChange={(e) => setSlotDepth(e.target.value)}
                            style={{ width: '100%', padding: '0.45rem', borderRadius: '8px', border: '1px solid #cbd5e1' }}
                          >
                            {DEPTH_OPTIONS.map(d => <option key={d} value={d}>{d}</option>)}
                          </select>
                        </div>
                      </div>

                      <button
                        type="button"
                        disabled={!slotWineId || busy}
                        onClick={handleAddWineToSlot}
                        className="btn btn-primary"
                        style={{ width: '100%', justifyContent: 'center', marginTop: '0.25rem' }}
                      >
                        {busy ? 'Salvataggio...' : 'Metti nella Buca'}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </div>

      {/* Create New Rack Modal */}
      {showNewRack && (
        <div onClick={() => setShowNewRack(false)} style={{ position: 'fixed', inset: 0, background: 'rgba(15,23,42,0.65)', zIndex: 10000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}>
          <form onClick={(e) => e.stopPropagation()} onSubmit={handleCreateRack} style={{ background: 'white', borderRadius: '14px', padding: '1.5rem', width: '100%', maxWidth: '420px', display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
            <h3 style={{ margin: 0, color: '#0f172a' }}>🗄️ Nuovo Scaffale / Frigo</h3>
            <div>
              <label style={{ fontSize: '0.82rem', fontWeight: 700, display: 'block', marginBottom: '4px' }}>Nome (es. Frigo 1, Scaffale Legno A)</label>
              <input type="text" required value={newRack.name} onChange={(e) => setNewRack({ ...newRack, name: e.target.value })} style={{ width: '100%', padding: '0.55rem', borderRadius: '8px', border: '1px solid #cbd5e1' }} />
            </div>
            <div>
              <label style={{ fontSize: '0.82rem', fontWeight: 700, display: 'block', marginBottom: '4px' }}>Cantina Fisica</label>
              <select value={newRack.locationId || selectedLocId} onChange={(e) => setNewRack({ ...newRack, locationId: e.target.value })} style={{ width: '100%', padding: '0.55rem', borderRadius: '8px', border: '1px solid #cbd5e1' }}>
                {locations.map(l => <option key={l.id} value={l.id}>{l.name}</option>)}
              </select>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0.5rem' }}>
              <div>
                <label style={{ fontSize: '0.78rem', fontWeight: 700, display: 'block' }}>Ripiani (Righe)</label>
                <input type="number" min="1" max="20" value={newRack.rows} onChange={(e) => setNewRack({ ...newRack, rows: parseInt(e.target.value, 10) || 1 })} style={{ width: '100%', padding: '0.5rem', borderRadius: '8px', border: '1px solid #cbd5e1' }} />
              </div>
              <div>
                <label style={{ fontSize: '0.78rem', fontWeight: 700, display: 'block' }}>Buche / Fila</label>
                <input type="number" min="1" max="20" value={newRack.cols} onChange={(e) => setNewRack({ ...newRack, cols: parseInt(e.target.value, 10) || 1 })} style={{ width: '100%', padding: '0.5rem', borderRadius: '8px', border: '1px solid #cbd5e1' }} />
              </div>
              <div>
                <label style={{ fontSize: '0.78rem', fontWeight: 700, display: 'block' }}>Vini/Buca</label>
                <input type="number" min="1" max="30" value={newRack.capacityPerSlot} onChange={(e) => setNewRack({ ...newRack, capacityPerSlot: parseInt(e.target.value, 10) || 3 })} style={{ width: '100%', padding: '0.5rem', borderRadius: '8px', border: '1px solid #cbd5e1' }} />
              </div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem', marginTop: '0.5rem' }}>
              <button type="button" onClick={() => setShowNewRack(false)} className="btn" style={{ border: '1px solid #cbd5e1', background: 'white' }}>Annulla</button>
              <button type="submit" disabled={busy} className="btn btn-primary">{busy ? 'Creazione...' : 'Crea Scaffale'}</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
