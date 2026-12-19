'use client';

import React from 'react';
import { X, Printer, HelpCircle } from 'lucide-react';
import ManualContent from './ManualContent';

export default function HelpGuideModal({ onClose }) {
  const handlePrint = () => {
    window.location.href = '/print/guida';
  };

  return (
    <div className="modal-overlay" onClick={onClose} style={{ zIndex: 10000 }}>
      <div
        className="modal-content help-guide-modal-container"
        onClick={e => e.stopPropagation()}
        style={{
          maxWidth: '880px',
          width: '94%',
          maxHeight: '90vh',
          overflowY: 'auto',
          borderRadius: '16px',
          padding: 0,
          background: '#ffffff',
          boxShadow: '0 20px 40px rgba(0,0,0,0.2)'
        }}
      >
        {/* CSS Globale per Stampa PDF pulita */}
        <style jsx global>{`
          @media print {
            body * {
              visibility: hidden;
            }
            .help-guide-modal-container, .help-guide-modal-container * {
              visibility: visible;
            }
            .help-guide-modal-container {
              position: absolute !important;
              left: 0 !important;
              top: 0 !important;
              width: 100% !important;
              max-width: 100% !important;
              max-height: none !important;
              overflow: visible !important;
              box-shadow: none !important;
              border: none !important;
              background: white !important;
              padding: 0 !important;
            }
            .no-print {
              display: none !important;
            }
          }
        `}</style>

        {/* Modal Top Header */}
        <div style={{
          position: 'sticky',
          top: 0,
          background: 'rgba(255,255,255,0.97)',
          backdropFilter: 'blur(8px)',
          zIndex: 10,
          padding: '1.15rem 1.5rem',
          borderBottom: '1px solid #e2e8f0',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '0.75rem',
          flexWrap: 'wrap'
        }}>
          <div>
            <h2 style={{ margin: 0, fontSize: '1.3rem', color: '#0f172a', display: 'flex', alignItems: 'center', gap: '0.55rem', fontWeight: '700' }}>
              <HelpCircle size={24} color="#0284c7" /> Manuale & Guida all'Uso Gestionale Cantina
            </h2>
            <p style={{ margin: '0.2rem 0 0 0', color: '#64748b', fontSize: '0.85rem' }}>
              Guida completa aggiornata: semafori, Sommelier IA, scaffali 2D, degustazioni, mobile e Admin
            </p>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }} className="no-print">
            <button
              onClick={handlePrint}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.45rem',
                background: '#0284c7',
                color: 'white',
                border: 'none',
                padding: '0.5rem 0.9rem',
                borderRadius: '8px',
                fontWeight: '600',
                fontSize: '0.85rem',
                cursor: 'pointer',
                boxShadow: '0 2px 4px rgba(2, 132, 199, 0.25)'
              }}
              title="Stampa o Salva questa guida in PDF"
            >
              <Printer size={16} /> Esporta PDF
            </button>

            <button
              onClick={onClose}
              style={{
                background: '#f1f5f9',
                border: 'none',
                width: '2.2rem',
                height: '2.2rem',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                color: '#64748b'
              }}
              title="Chiudi"
            >
              <X size={20} />
            </button>
          </div>
        </div>

        {/* Modal Main Body */}
        <div style={{ padding: '1.5rem' }}>
          <ManualContent />
        </div>

        {/* Modal Footer */}
        <div style={{
          borderTop: '1px solid #e2e8f0',
          padding: '1rem 1.5rem',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '0.75rem',
          flexWrap: 'wrap',
          background: '#f8fafc',
          position: 'sticky',
          bottom: 0,
          borderBottomLeftRadius: '16px',
          borderBottomRightRadius: '16px'
        }}>
          <button
            className="no-print"
            onClick={handlePrint}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.45rem',
              background: 'white',
              color: '#0284c7',
              border: '1px solid #0284c7',
              padding: '0.6rem 1.05rem',
              borderRadius: '8px',
              fontWeight: '700',
              fontSize: '0.88rem',
              cursor: 'pointer'
            }}
          >
            <Printer size={17} /> Stampa / Esporta Guida PDF
          </button>

          <button
            className="no-print"
            onClick={onClose}
            style={{
              background: '#0284c7',
              color: 'white',
              border: 'none',
              padding: '0.6rem 1.4rem',
              borderRadius: '8px',
              fontWeight: '700',
              fontSize: '0.88rem',
              cursor: 'pointer',
              boxShadow: '0 2px 4px rgba(2, 132, 199, 0.3)'
            }}
          >
            Ho Capito
          </button>
        </div>

      </div>
    </div>
  );
}
