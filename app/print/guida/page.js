'use client';

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Printer, HelpCircle } from 'lucide-react';
import ManualContent from '../../components/ManualContent';

export default function PrintGuidaPage() {
  const router = useRouter();

  useEffect(() => {
    const timer = setTimeout(() => {
      window.print();
    }, 600);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div style={{ minHeight: '100vh', background: '#f8fafc', color: '#0f172a', fontFamily: 'system-ui, -apple-system, sans-serif' }}>
      {/* CSS Globale per Stampa e PDF A4 */}
      <style jsx global>{`
        @media print {
          .no-print {
            display: none !important;
          }
          body {
            background: white !important;
            color: black !important;
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
          }
          .printable-content {
            box-shadow: none !important;
            border: none !important;
            padding: 0 !important;
            margin: 0 !important;
            width: 100% !important;
            max-width: 100% !important;
          }
          .manual-section {
            break-inside: avoid-page;
          }
          @page {
            size: A4;
            margin: 1.4cm;
          }
        }
      `}</style>

      {/* Toolbar Superiore Non-Stampabile */}
      <div className="no-print" style={{
        position: 'sticky',
        top: 0,
        zIndex: 100,
        background: 'white',
        borderBottom: '1px solid #cbd5e1',
        padding: '0.85rem 1.5rem',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '0.75rem',
        boxShadow: '0 2px 4px rgba(0,0,0,0.04)'
      }}>
        <button
          onClick={() => router.push('/')}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            background: 'white',
            border: '1px solid #cbd5e1',
            padding: '0.5rem 1rem',
            borderRadius: '8px',
            cursor: 'pointer',
            fontWeight: '600',
            color: '#334155'
          }}
        >
          <ArrowLeft size={18} /> Torna alla Home
        </button>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <HelpCircle size={22} color="#0284c7" />
          <span style={{ fontWeight: '700', fontSize: '1.1rem', color: '#0f172a' }}>Manuale & Guida Stampa PDF</span>
        </div>

        <button
          onClick={() => window.print()}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            background: '#0284c7',
            color: 'white',
            border: 'none',
            padding: '0.55rem 1.25rem',
            borderRadius: '8px',
            cursor: 'pointer',
            fontWeight: '700',
            boxShadow: '0 4px 6px rgba(2, 132, 199, 0.25)'
          }}
        >
          <Printer size={18} /> Stampa Ora / Salva PDF
        </button>
      </div>

      {/* Contenuto Stampabile Guida */}
      <div className="printable-content" style={{ maxWidth: '900px', margin: '2rem auto', background: 'white', padding: '2.25rem', borderRadius: '16px', border: '1px solid #e2e8f0', boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }}>

        {/* Header Documento */}
        <div style={{ borderBottom: '3px solid #0284c7', paddingBottom: '1rem', marginBottom: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: '1rem', flexWrap: 'wrap' }}>
          <div>
            <h1 style={{ margin: 0, fontSize: '1.75rem', color: '#0f172a', fontWeight: '800', display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
              🍷 Manuale & Guida all'Uso Gestionale Cantina
            </h1>
            <p style={{ margin: '0.3rem 0 0 0', color: '#64748b', fontSize: '0.95rem' }}>
              Documentazione ufficiale aggiornata di tutte le funzionalità (Computer, Cellulare e Admin)
            </p>
          </div>
          <div style={{ textAlign: 'right', fontSize: '0.85rem', color: '#64748b' }}>
            Aggiornato al: {new Date().toLocaleDateString('it-IT')}
          </div>
        </div>

        <ManualContent />

      </div>
    </div>
  );
}
