'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, BarChart3, Wine, Euro, Bell, Flame, MapPin, Star, TrendingUp } from 'lucide-react';
import WineBottleLoader from '@/components/WineBottleLoader';

export default function AdminStatsPage() {
  const router = useRouter();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetch('/api/admin/stats')
      .then(async (res) => {
        const json = await res.json();
        if (!res.ok) throw new Error(json.error || 'Accesso negato');
        setData(json);
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <WineBottleLoader message="Elaborazione statistiche cantina..." />;

  const fmtEur = (n) =>
    new Intl.NumberFormat('it-IT', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(n || 0);
  const fmtNum = (n) => new Intl.NumberFormat('it-IT').format(n || 0);

  if (error || !data) {
    return (
      <div style={{ maxWidth: '800px', margin: '3rem auto', padding: '2rem', background: 'white', borderRadius: '12px', textAlign: 'center' }}>
        <h2 style={{ color: '#dc2626' }}>⚠️ {error || 'Impossibile caricare le statistiche'}</h2>
        <button className="btn btn-primary" onClick={() => router.push('/')} style={{ marginTop: '1rem' }}>
          ← Torna alla Cantina
        </button>
      </div>
    );
  }

  const { summary, byLocation, byCategory, byCountry, byRegion, byVintageDecade, monthlyTrend, topConsumed, lowStockList, drinkSoonList, recentTastings } = data;
  const maxCat = Math.max(1, ...byCategory.map(x => x.bottles));
  const maxCountry = Math.max(1, ...byCountry.map(x => x.bottles));
  const maxMonth = Math.max(1, ...monthlyTrend.map(x => x.qty));

  return (
    <div style={{ minHeight: '100vh', background: '#f1f5f9', padding: '1.25rem' }}>
      <div style={{ maxWidth: '1280px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem', background: 'white', padding: '1rem 1.25rem', borderRadius: '14px', boxShadow: '0 2px 8px rgba(0,0,0,0.05)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <button onClick={() => router.push('/')} className="btn" style={{ border: '1px solid #cbd5e1', background: 'white', display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
              <ArrowLeft size={18} /> Cantina
            </button>
            <BarChart3 size={26} color="#7c3aed" />
            <div>
              <h1 style={{ margin: 0, fontSize: '1.3rem', color: '#0f172a' }}>Dashboard Statistiche & Valore Cantina</h1>
              <p style={{ margin: 0, fontSize: '0.82rem', color: '#64748b' }}>Panoramica completa riservata agli Amministratori</p>
            </div>
          </div>
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            <button onClick={() => router.push('/admin/settings')} className="btn" style={{ border: '1px solid #cbd5e1', background: '#f8fafc', fontWeight: 600 }}>
              ⚙️ Impostazioni & Backup
            </button>
            <button onClick={() => router.push('/racks')} className="btn" style={{ border: '1px solid #0d9488', background: '#f0fdfa', color: '#0f766e', fontWeight: 600 }}>
              🗺️ Mappa Scaffali
            </button>
          </div>
        </div>

        {/* KPI Cards */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '1rem' }}>
          <div style={{ background: 'linear-gradient(135deg, #1e293b, #0f172a)', color: 'white', padding: '1.25rem', borderRadius: '14px' }}>
            <div style={{ fontSize: '0.82rem', opacity: 0.8, display: 'flex', alignItems: 'center', gap: '0.4rem' }}><Wine size={16} /> Bottiglie in Cantina</div>
            <div style={{ fontSize: '2rem', fontWeight: 800, marginTop: '0.35rem' }}>{fmtNum(summary.totalBottles)}</div>
            <div style={{ fontSize: '0.8rem', opacity: 0.75 }}>{fmtNum(summary.availableLabels)} etichette disponibili / {fmtNum(summary.totalCatalogWines)} in archivio</div>
          </div>

          <div style={{ background: 'linear-gradient(135deg, #065f46, #047857)', color: 'white', padding: '1.25rem', borderRadius: '14px' }}>
            <div style={{ fontSize: '0.82rem', opacity: 0.85, display: 'flex', alignItems: 'center', gap: '0.4rem' }}><Euro size={16} /> Valore Stimato</div>
            <div style={{ fontSize: '2rem', fontWeight: 800, marginTop: '0.35rem' }}>{fmtEur(summary.totalValue)}</div>
            <div style={{ fontSize: '0.8rem', opacity: 0.8 }}>Basato sui prezzi inseriti nei carichi</div>
          </div>

          <div style={{ background: 'white', padding: '1.25rem', borderRadius: '14px', border: '1px solid #e2e8f0' }}>
            <div style={{ fontSize: '0.82rem', color: '#64748b', fontWeight: 600 }}>🚦 Maturità / Beva</div>
            <div style={{ display: 'flex', gap: '0.75rem', marginTop: '0.5rem', flexWrap: 'wrap', fontSize: '0.92rem', fontWeight: 700 }}>
              <span style={{ color: '#047857' }}>🟢 {fmtNum(summary.maturityCounts.ready)}</span>
              <span style={{ color: '#b45309' }}>🟡 {fmtNum(summary.maturityCounts.young)}</span>
              <span style={{ color: '#b91c1c' }}>🔴 {fmtNum(summary.maturityCounts.soon)}</span>
            </div>
            <div style={{ fontSize: '0.78rem', color: '#64748b', marginTop: '0.35rem' }}>Pronte · Giovani · Da bere presto (bt.)</div>
          </div>

          <div style={{ background: 'white', padding: '1.25rem', borderRadius: '14px', border: '1px solid #fde68a' }}>
            <div style={{ fontSize: '0.82rem', color: '#b45309', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.35rem' }}><Bell size={16} /> Ultime Bottiglie (1–2)</div>
            <div style={{ fontSize: '2rem', fontWeight: 800, color: '#d97706', marginTop: '0.35rem' }}>{fmtNum(summary.lowStockLabels)}</div>
            <div style={{ fontSize: '0.8rem', color: '#92400e' }}>Etichette in esaurimento</div>
          </div>
        </div>

        {/* Per Location Table */}
        <div style={{ background: 'white', padding: '1.25rem', borderRadius: '14px', border: '1px solid #e2e8f0' }}>
          <h2 style={{ margin: '0 0 1rem', fontSize: '1.08rem', color: '#0f172a', display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
            <MapPin size={18} color="#0284c7" /> Giacenza e Valore per Cantina Fisica
          </h2>
          <div style={{ overflowX: 'auto' }}>
            <table className="data-table" style={{ width: '100%' }}>
              <thead>
                <tr>
                  <th style={{ textAlign: 'left' }}>Cantina</th>
                  <th style={{ textAlign: 'right' }}>Etichette Disp.</th>
                  <th style={{ textAlign: 'right' }}>Bottiglie</th>
                  <th style={{ textAlign: 'right' }}>Valore Stimato</th>
                </tr>
              </thead>
              <tbody>
                {byLocation.map(loc => (
                  <tr key={loc.name}>
                    <td style={{ fontWeight: 700 }}>{loc.name}</td>
                    <td style={{ textAlign: 'right' }}>{fmtNum(loc.labels)}</td>
                    <td style={{ textAlign: 'right', fontWeight: 700, color: loc.bottles > 0 ? '#059669' : '#94a3b8' }}>{fmtNum(loc.bottles)} bt.</td>
                    <td style={{ textAlign: 'right', fontWeight: 600 }}>{fmtEur(loc.value)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Categories & Countries */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '1rem' }}>
          <div style={{ background: 'white', padding: '1.25rem', borderRadius: '14px', border: '1px solid #e2e8f0' }}>
            <h3 style={{ margin: '0 0 0.85rem', fontSize: '1rem', color: '#0f172a' }}>🍷 Bottiglie per Categoria</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
              {byCategory.map(item => (
                <div key={item.name}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.86rem', marginBottom: '2px' }}>
                    <span style={{ fontWeight: 600 }}>{item.name}</span>
                    <span style={{ color: '#475569', fontWeight: 700 }}>{fmtNum(item.bottles)} bt.</span>
                  </div>
                  <div style={{ height: '8px', background: '#f1f5f9', borderRadius: '99px', overflow: 'hidden' }}>
                    <div style={{ width: `${Math.max(3, (item.bottles / maxCat) * 100)}%`, height: '100%', background: '#7c3aed', borderRadius: '99px' }} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div style={{ background: 'white', padding: '1.25rem', borderRadius: '14px', border: '1px solid #e2e8f0' }}>
            <h3 style={{ margin: '0 0 0.85rem', fontSize: '1rem', color: '#0f172a' }}>🌍 Bottiglie per Nazione</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
              {byCountry.map(item => (
                <div key={item.name}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.86rem', marginBottom: '2px' }}>
                    <span style={{ fontWeight: 600 }}>{item.name}</span>
                    <span style={{ color: '#475569', fontWeight: 700 }}>{fmtNum(item.bottles)} bt.</span>
                  </div>
                  <div style={{ height: '8px', background: '#f1f5f9', borderRadius: '99px', overflow: 'hidden' }}>
                    <div style={{ width: `${Math.max(3, (item.bottles / maxCountry) * 100)}%`, height: '100%', background: '#0284c7', borderRadius: '99px' }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Regions & Vintages */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '1rem' }}>
          <div style={{ background: 'white', padding: '1.25rem', borderRadius: '14px', border: '1px solid #e2e8f0' }}>
            <h3 style={{ margin: '0 0 0.75rem', fontSize: '1rem', color: '#0f172a' }}>📍 Top Regioni</h3>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem' }}>
              {byRegion.map(r => (
                <span key={r.name} style={{ background: '#f8fafc', border: '1px solid #e2e8f0', padding: '4px 10px', borderRadius: '20px', fontSize: '0.82rem', fontWeight: 600, color: '#334155' }}>
                  {r.name}: <strong style={{ color: '#0284c7' }}>{fmtNum(r.bottles)}</strong>
                </span>
              ))}
            </div>
          </div>

          <div style={{ background: 'white', padding: '1.25rem', borderRadius: '14px', border: '1px solid #e2e8f0' }}>
            <h3 style={{ margin: '0 0 0.75rem', fontSize: '1rem', color: '#0f172a' }}>📅 Distribuzione Annate</h3>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem' }}>
              {byVintageDecade.map(v => (
                <span key={v.name} style={{ background: '#f5f3ff', border: '1px solid #ddd6fe', padding: '4px 10px', borderRadius: '20px', fontSize: '0.82rem', fontWeight: 600, color: '#5b21b6' }}>
                  {v.name}: <strong>{fmtNum(v.bottles)} bt.</strong>
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Monthly consumption & Top Consumed */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '1rem' }}>
          <div style={{ background: 'white', padding: '1.25rem', borderRadius: '14px', border: '1px solid #e2e8f0' }}>
            <h3 style={{ margin: '0 0 0.85rem', fontSize: '1rem', color: '#0f172a', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <TrendingUp size={18} color="#059669" /> Consumi Mensili (Ultimi 12 mesi)
            </h3>
            {monthlyTrend.length === 0 ? (
              <p style={{ color: '#94a3b8', fontSize: '0.88rem' }}>Nessun consumo registrato negli ultimi 12 mesi.</p>
            ) : (
              <div style={{ display: 'flex', alignItems: 'flex-end', gap: '0.5rem', height: '130px', paddingTop: '1rem' }}>
                {monthlyTrend.map(m => (
                  <div key={m.month} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px' }}>
                    <span style={{ fontSize: '0.72rem', fontWeight: 700, color: '#059669' }}>{m.qty}</span>
                    <div style={{ width: '100%', maxWidth: '34px', height: `${Math.max(8, (m.qty / maxMonth) * 85)}px`, background: '#10b981', borderRadius: '6px 6px 0 0' }} />
                    <span style={{ fontSize: '0.68rem', color: '#64748b' }}>{m.month.slice(5)}/{m.month.slice(2, 4)}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div style={{ background: 'white', padding: '1.25rem', borderRadius: '14px', border: '1px solid #e2e8f0' }}>
            <h3 style={{ margin: '0 0 0.85rem', fontSize: '1rem', color: '#0f172a', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <Flame size={18} color="#ea580c" /> Vini più Consumati
            </h3>
            {topConsumed.length === 0 ? (
              <p style={{ color: '#94a3b8', fontSize: '0.88rem' }}>Nessuno scarico ancora registrato.</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
                {topConsumed.map(w => (
                  <div key={w.id} onClick={() => router.push(`/wine/${w.id}`)} style={{ display: 'flex', justifyContent: 'space-between', padding: '0.4rem 0.6rem', background: '#f8fafc', borderRadius: '8px', cursor: 'pointer', fontSize: '0.86rem' }}>
                    <span style={{ fontWeight: 600 }}>{w.name} {w.vintage ? `(${w.vintage})` : ''}</span>
                    <strong style={{ color: '#ea580c' }}>{w.qty} bt.</strong>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Low Stock & Drink Soon Action Lists */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '1rem' }}>
          <div style={{ background: 'white', padding: '1.25rem', borderRadius: '14px', border: '1px solid #fde68a' }}>
            <h3 style={{ margin: '0 0 0.75rem', fontSize: '1rem', color: '#b45309' }}>🔔 Ultime 1–2 Bottiglie (Lista Riordino)</h3>
            {lowStockList.length === 0 ? (
              <p style={{ color: '#94a3b8', fontSize: '0.88rem' }}>Nessuna etichetta in esaurimento.</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', maxHeight: '280px', overflowY: 'auto' }}>
                {lowStockList.map(w => (
                  <div key={w.id} onClick={() => router.push(`/wine/${w.id}`)} style={{ display: 'flex', justifyContent: 'space-between', padding: '0.45rem 0.65rem', background: '#fffbeb', borderRadius: '8px', cursor: 'pointer', fontSize: '0.86rem' }}>
                    <span><strong>{w.name}</strong> {w.vintage ? `(${w.vintage})` : ''}</span>
                    <span style={{ fontWeight: 800, color: w.stock === 1 ? '#dc2626' : '#d97706' }}>{w.stock} bt.</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div style={{ background: 'white', padding: '1.25rem', borderRadius: '14px', border: '1px solid #fecaca' }}>
            <h3 style={{ margin: '0 0 0.75rem', fontSize: '1rem', color: '#b91c1c' }}>🔴 Vini da Bere Presto (Fine Finestra)</h3>
            {drinkSoonList.length === 0 ? (
              <p style={{ color: '#94a3b8', fontSize: '0.88rem' }}>Nessun vino vicino alla fine della finestra ottimale.</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', maxHeight: '280px', overflowY: 'auto' }}>
                {drinkSoonList.map(w => (
                  <div key={w.id} onClick={() => router.push(`/wine/${w.id}`)} style={{ display: 'flex', justifyContent: 'space-between', padding: '0.45rem 0.65rem', background: '#fef2f2', borderRadius: '8px', cursor: 'pointer', fontSize: '0.86rem' }}>
                    <span><strong>{w.name}</strong> {w.vintage ? `(${w.vintage})` : ''} · {w.stock} bt.</span>
                    <span style={{ fontWeight: 700, color: '#b91c1c' }}>entro {w.drinkTo}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Recent Tastings */}
        {recentTastings.length > 0 && (
          <div style={{ background: 'white', padding: '1.25rem', borderRadius: '14px', border: '1px solid #e2e8f0' }}>
            <h3 style={{ margin: '0 0 0.85rem', fontSize: '1rem', color: '#0f172a', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <Star size={18} color="#d97706" /> Ultime Degustazioni Registrate
            </h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '0.65rem' }}>
              {recentTastings.map(t => (
                <div key={t.id} onClick={() => router.push(`/wine/${t.wineId}`)} style={{ border: '1px solid #e2e8f0', borderRadius: '10px', padding: '0.75rem', cursor: 'pointer', background: '#fcfcfc' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.86rem', fontWeight: 700 }}>
                    <span>{t.wineName} {t.vintage ? `(${t.vintage})` : ''}</span>
                    {t.rating && <span style={{ color: '#d97706' }}>{'★'.repeat(t.rating)}</span>}
                  </div>
                  <div style={{ fontSize: '0.78rem', color: '#64748b', marginTop: '2px' }}>
                    {new Date(t.date).toLocaleDateString('it-IT')} · {t.location} {t.tastingStatus ? `· ${t.tastingStatus}` : ''}
                  </div>
                  {t.notes && <p style={{ margin: '0.35rem 0 0', fontSize: '0.82rem', color: '#334155' }}>{t.notes}</p>}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
