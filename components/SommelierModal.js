'use client';

import React, { useState, useEffect } from 'react';
import { Sparkles, X, Wine, Thermometer, Clock, ExternalLink } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { getMaturityInfo } from '@/lib/maturity';

const PRESET_PROMPTS = [
  { label: '🥩 Carne / Arrosto', text: 'Stasera cucino carne rossa / arrosto per 4 persone, vorrei un grande rosso pronto da bere.' },
  { label: '🐟 Pesce / Crostacei', text: 'Cena di pesce e crostacei, cerco un bianco elegante o uno spumante raffinato.' },
  { label: '🍄 Tartufo / Funghi', text: 'Piatti al tartufo e funghi porcini, consigliami il miglior abbinamento pronto ora.' },
  { label: '🥂 Aperitivo / Festa', text: 'Brindisi speciale e aperitivo tra amici, uno Champagne o bollicina memorabile.' },
  { label: '🧀 Formaggi / Fine cena', text: 'Tagliere di formaggi stagionati ed erborinati o fine cena da meditazione.' },
  { label: '🔴 Apri i "Da bere presto"', text: 'Consigliami le migliori bottiglie che sono vicine alla fine della finestra di beva e meritano di essere aperte presto.' },
];

export default function SommelierModal({ isOpen, onClose, locations = [], defaultLocation = '' }) {
  const router = useRouter();
  const [selectedLoc, setSelectedLoc] = useState(defaultLocation || '');
  const [prompt, setPrompt] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);

  useEffect(() => {
    if (isOpen) {
      setSelectedLoc(defaultLocation || '');
      setError('');
    }
  }, [isOpen, defaultLocation]);

  if (!isOpen) return null;

  const handleAsk = async (customPrompt) => {
    const q = (customPrompt !== undefined ? customPrompt : prompt).trim();
    if (!q) {
      setError('Scrivi o scegli cosa cucini o che tipo di serata stai preparando!');
      return;
    }
    if (customPrompt !== undefined) setPrompt(q);
    setLoading(true);
    setError('');
    setResult(null);

    try {
      const res = await fetch('/api/sommelier', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: q,
          location: selectedLoc || 'ALL',
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Errore durante la consultazione del Sommelier IA.');
      } else {
        setResult(data);
      }
    } catch {
      setError('Errore di rete durante la chiamata al Sommelier IA.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(15, 23, 42, 0.72)',
        backdropFilter: 'blur(4px)',
        zIndex: 10000,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '1rem',
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          background: 'white',
          borderRadius: '16px',
          width: '100%',
          maxWidth: '760px',
          maxHeight: '90vh',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
          boxShadow: '0 25px 50px -12px rgba(0,0,0,0.45)',
        }}
      >
        {/* Header */}
        <div
          style={{
            background: 'linear-gradient(135deg, #4c1d95 0%, #7c3aed 55%, #db2777 100%)',
            color: 'white',
            padding: '1.25rem 1.5rem',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div style={{ background: 'rgba(255,255,255,0.2)', padding: '0.55rem', borderRadius: '12px', display: 'flex' }}>
              <Sparkles size={24} />
            </div>
            <div>
              <h2 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 700 }}>Sommelier IA — Cosa apro stasera?</h2>
              <p style={{ margin: '0.15rem 0 0', fontSize: '0.85rem', opacity: 0.9 }}>
                Sceglie solo tra le bottiglie realmente disponibili nella tua cantina
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            style={{
              background: 'rgba(255,255,255,0.2)',
              border: 'none',
              color: 'white',
              width: '34px',
              height: '34px',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
            }}
          >
            <X size={20} />
          </button>
        </div>

        {/* Body */}
        <div style={{ padding: '1.25rem 1.5rem', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {/* Cellar selector */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
            <label style={{ fontWeight: 700, fontSize: '0.9rem', color: '#334155' }}>Cantina Fisica:</label>
            <select
              value={selectedLoc}
              onChange={(e) => setSelectedLoc(e.target.value)}
              style={{
                padding: '0.45rem 0.75rem',
                borderRadius: '8px',
                border: '1px solid #cbd5e1',
                fontSize: '0.9rem',
                fontWeight: 600,
                color: '#0f172a',
                background: '#f8fafc',
              }}
            >
              <option value="">Tutte le cantine</option>
              {locations.map((loc) => (
                <option key={loc} value={loc}>{loc}</option>
              ))}
            </select>
          </div>

          {/* Preset chips */}
          <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap' }}>
            {PRESET_PROMPTS.map((p, idx) => (
              <button
                key={idx}
                type="button"
                disabled={loading}
                onClick={() => handleAsk(p.text)}
                style={{
                  background: '#f5f3ff',
                  color: '#5b21b6',
                  border: '1px solid #ddd6fe',
                  borderRadius: '20px',
                  padding: '0.35rem 0.75rem',
                  fontSize: '0.82rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                {p.label}
              </button>
            ))}
          </div>

          {/* Custom prompt box */}
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <input
              type="text"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') handleAsk(); }}
              placeholder="Es. Stasera cucino filetto al pepe verde a Casa Nera per 4 ospiti..."
              style={{
                flex: 1,
                padding: '0.7rem 0.9rem',
                borderRadius: '10px',
                border: '1px solid #cbd5e1',
                fontSize: '0.95rem',
              }}
            />
            <button
              type="button"
              onClick={() => handleAsk()}
              disabled={loading}
              style={{
                background: 'linear-gradient(135deg, #6d28d9, #9333ea)',
                color: 'white',
                border: 'none',
                borderRadius: '10px',
                padding: '0 1.25rem',
                fontWeight: 700,
                fontSize: '0.92rem',
                cursor: loading ? 'wait' : 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.4rem',
                whiteSpace: 'nowrap',
              }}
            >
              <Sparkles size={16} />
              {loading ? 'Cerco...' : 'Consigliami'}
            </button>
          </div>

          {error && (
            <div style={{ background: '#fef2f2', color: '#991b1b', border: '1px solid #fecaca', padding: '0.75rem 1rem', borderRadius: '10px', fontSize: '0.9rem' }}>
              ⚠️ {error}
            </div>
          )}

          {loading && (
            <div style={{ textAlign: 'center', padding: '2rem 1rem', color: '#6d28d9', fontWeight: 600 }}>
              🍷 Il Sommelier sta controllando le tue bottiglie disponibili...
            </div>
          )}

          {result && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
              {result.message && result.recommendations?.length === 0 && (
                <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', padding: '1rem', borderRadius: '10px', color: '#475569' }}>
                  {result.message}
                </div>
              )}

              {result.sommelierIntro && result.recommendations?.length > 0 && (
                <div style={{ background: '#faf5ff', border: '1px solid #e9d5ff', padding: '0.85rem 1rem', borderRadius: '10px', color: '#581c87', fontStyle: 'italic', fontSize: '0.95rem' }}>
                  “{result.sommelierIntro}”
                </div>
              )}

              {result.recommendations?.map((rec, i) => {
                const w = rec.wine;
                const mat = getMaturityInfo(w.drinkFrom, w.drinkTo);
                return (
                  <div
                    key={w.id || i}
                    style={{
                      display: 'flex',
                      gap: '1rem',
                      padding: '0.95rem',
                      borderRadius: '12px',
                      border: i === 0 ? '2px solid #8b5cf6' : '1px solid #e2e8f0',
                      background: i === 0 ? '#fcfaff' : 'white',
                      alignItems: 'flex-start',
                    }}
                  >
                    <div
                      style={{
                        width: '72px',
                        height: '96px',
                        flexShrink: 0,
                        borderRadius: '8px',
                        border: '1px solid #f1f5f9',
                        background: 'white',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        overflow: 'hidden',
                      }}
                    >
                      {w.photo ? (
                        <img src={w.photo} alt={w.name} style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }} />
                      ) : (
                        <Wine size={28} color="#94a3b8" />
                      )}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.5rem', flexWrap: 'wrap' }}>
                        <div>
                          <span
                            style={{
                              display: 'inline-block',
                              fontSize: '0.72rem',
                              fontWeight: 700,
                              textTransform: 'uppercase',
                              padding: '2px 8px',
                              borderRadius: '12px',
                              background: i === 0 ? '#7c3aed' : '#e2e8f0',
                              color: i === 0 ? 'white' : '#334155',
                              marginBottom: '0.25rem',
                            }}
                          >
                            {rec.badge || `Scelta #${i + 1}`}
                          </span>
                          <h3 style={{ margin: '0.15rem 0', fontSize: '1.05rem', color: '#0f172a' }}>
                            {w.name} <span style={{ color: '#64748b', fontWeight: 500 }}>({w.vintage})</span>
                          </h3>
                          <div style={{ fontSize: '0.82rem', color: '#64748b', display: 'flex', gap: '0.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
                            <span>{w.producer}</span>
                            {w.region && <span>· {w.region}</span>}
                            <span style={{ color: '#059669', fontWeight: 700 }}>· {w.stock} bt. disp.</span>
                            {mat.status !== 'none' && (
                              <span style={{ background: mat.bg, color: mat.color, padding: '1px 6px', borderRadius: '10px', fontWeight: 600 }}>
                                {mat.dot} {mat.shortLabel}
                              </span>
                            )}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            onClose();
                            router.push(`/wine/${w.id}`);
                          }}
                          style={{
                            background: '#0f172a',
                            color: 'white',
                            border: 'none',
                            borderRadius: '8px',
                            padding: '0.45rem 0.75rem',
                            fontSize: '0.8rem',
                            fontWeight: 600,
                            cursor: 'pointer',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '0.3rem',
                          }}
                        >
                          Apri scheda <ExternalLink size={13} />
                        </button>
                      </div>

                      <p style={{ margin: '0.5rem 0', fontSize: '0.88rem', color: '#334155', lineHeight: 1.45 }}>
                        {rec.reason}
                      </p>

                      <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', fontSize: '0.8rem', color: '#475569' }}>
                        {rec.servingTemp && (
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
                            <Thermometer size={14} color="#0284c7" /> <strong>Servizio:</strong> {rec.servingTemp}
                          </span>
                        )}
                        {rec.openingAdvice && (
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
                            <Clock size={14} color="#d97706" /> <strong>Apertura:</strong> {rec.openingAdvice}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
