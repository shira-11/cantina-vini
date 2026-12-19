'use client';

import React, { useEffect, useState } from 'react';
import { FileSpreadsheet, Download, Upload, Database, RefreshCw } from 'lucide-react';

export default function AdminExcelBackupCard({ locations = [], onToast }) {
  const [backupInfo, setBackupInfo] = useState(null);
  const [backupBusy, setBackupBusy] = useState(false);

  // Export options
  const [exportLoc, setExportLoc] = useState('');
  const [exportOnlyAvail, setExportOnlyAvail] = useState(true);

  // Import Excel state
  const [importFile, setImportFile] = useState(null);
  const [importLocId, setImportLocId] = useState('');
  const [importReason, setImportReason] = useState('Inventario');
  const [importPreview, setImportPreview] = useState(null);
  const [importBusy, setImportBusy] = useState(false);

  const loadBackupInfo = async () => {
    try {
      const res = await fetch('/api/admin/backup');
      if (res.ok) setBackupInfo(await res.json());
    } catch {}
  };

  useEffect(() => {
    loadBackupInfo();
  }, []);

  const handleRunBackupNow = async () => {
    setBackupBusy(true);
    try {
      const res = await fetch('/api/admin/backup', { method: 'POST' });
      const data = await res.json();
      if (res.ok) {
        setBackupInfo({ exists: true, ...data });
        onToast?.(`Backup singolo aggiornato (${data.sizeKB} KB, ${data.totalRows} righe)!`, 'success');
      } else {
        onToast?.(data.error || 'Errore backup', 'error');
      }
    } finally {
      setBackupBusy(false);
    }
  };

  const handlePreviewImport = async (file) => {
    if (!file) return;
    setImportFile(file);
    setImportBusy(true);
    setImportPreview(null);
    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('mode', 'preview');
      const res = await fetch('/api/admin/import-excel', { method: 'POST', body: fd });
      const data = await res.json();
      if (res.ok) {
        setImportPreview(data);
      } else {
        onToast?.(data.error || 'Errore lettura file Excel', 'error');
      }
    } finally {
      setImportBusy(false);
    }
  };

  const handleCommitImport = async () => {
    if (!importFile || !importLocId) {
      onToast?.('Seleziona prima la Cantina Fisica di destinazione.', 'error');
      return;
    }
    if (!window.confirm(`Confermi l'importazione di ${importPreview?.totalBottles || 0} bottiglie nella cantina selezionata?`)) return;
    setImportBusy(true);
    try {
      const fd = new FormData();
      fd.append('file', importFile);
      fd.append('mode', 'commit');
      fd.append('locationId', importLocId);
      fd.append('reason', importReason);
      fd.append('createMissingWines', 'true');
      const res = await fetch('/api/admin/import-excel', { method: 'POST', body: fd });
      const data = await res.json();
      if (res.ok) {
        onToast?.(`Importazione completata! ${data.createdMovements} carichi (${data.totalBottlesImported} bt.), ${data.createdWines} nuove schede.`, 'success');
        setImportPreview(null);
        setImportFile(null);
      } else {
        onToast?.(data.error || 'Errore importazione Excel', 'error');
      }
    } finally {
      setImportBusy(false);
    }
  };

  const exportUrl = `/api/admin/export-excel?${new URLSearchParams({
    ...(exportLoc ? { location: exportLoc } : {}),
    ...(exportOnlyAvail ? { onlyAvailable: '1' } : {}),
  }).toString()}`;

  return (
    <div style={{ background: 'white', borderRadius: '14px', border: '1px solid #e2e8f0', padding: '1.5rem', boxShadow: '0 2px 4px rgba(0,0,0,0.03)', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', paddingBottom: '0.85rem', borderBottom: '1px solid #f1f5f9' }}>
        <div style={{ background: '#dcfce7', padding: '0.45rem', borderRadius: '8px', display: 'flex' }}>
          <FileSpreadsheet size={20} color="#15803d" />
        </div>
        <div>
          <h3 style={{ margin: 0, fontSize: '1.15rem', color: '#1e293b', fontWeight: 700 }}>Import / Export Excel & Backup Giornaliero</h3>
          <span style={{ fontSize: '0.825rem', color: '#64748b' }}>Esporta/importa inventari Excel e scarica l&apos;unico backup aggiornato ogni notte</span>
        </div>
      </div>

      {/* 1. Export Excel */}
      <div style={{ background: '#f8fafc', padding: '1rem', borderRadius: '10px', border: '1px solid #e2e8f0' }}>
        <div style={{ fontWeight: 700, fontSize: '0.92rem', color: '#0f172a', marginBottom: '0.6rem' }}>📥 Esporta Catalogo / Giacenze in Excel (.xlsx)</div>
        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
          <select value={exportLoc} onChange={(e) => setExportLoc(e.target.value)} style={{ padding: '0.45rem 0.65rem', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.86rem' }}>
            <option value="">Tutte le cantine</option>
            {locations.map(l => <option key={l.id} value={l.name}>{l.name}</option>)}
          </select>
          <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.84rem', color: '#334155', cursor: 'pointer' }}>
            <input type="checkbox" checked={exportOnlyAvail} onChange={(e) => setExportOnlyAvail(e.target.checked)} />
            Solo disponibili (&gt; 0)
          </label>
          <a
            href={exportUrl}
            style={{
              marginLeft: 'auto',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.4rem',
              background: '#16a34a',
              color: 'white',
              padding: '0.5rem 0.9rem',
              borderRadius: '8px',
              textDecoration: 'none',
              fontWeight: 700,
              fontSize: '0.86rem',
            }}
          >
            <Download size={15} /> Scarica Excel
          </a>
        </div>
      </div>

      {/* 2. Import Excel */}
      <div style={{ background: '#f8fafc', padding: '1rem', borderRadius: '10px', border: '1px solid #e2e8f0' }}>
        <div style={{ fontWeight: 700, fontSize: '0.92rem', color: '#0f172a', marginBottom: '0.4rem' }}>📤 Importa Giacenze da File Excel (.xlsx / .xls)</div>
        <p style={{ margin: '0 0 0.7rem', fontSize: '0.8rem', color: '#64748b' }}>
          Colonne riconosciute automaticamente: <strong>Nome</strong>, <strong>Annata</strong>, <strong>Quantità</strong> (opz. Produttore, Nazione, Regione, Prezzo). Mostra sempre l&apos;anteprima prima di salvare.
        </p>

        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
          <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', background: '#0284c7', color: 'white', padding: '0.5rem 0.9rem', borderRadius: '8px', cursor: 'pointer', fontWeight: 700, fontSize: '0.85rem' }}>
            <Upload size={15} /> {importBusy ? 'Lettura...' : 'Scegli File Excel'}
            <input
              type="file"
              accept=".xlsx,.xls,.csv"
              style={{ display: 'none' }}
              disabled={importBusy}
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) handlePreviewImport(f);
                e.target.value = '';
              }}
            />
          </label>
          {importFile && <span style={{ fontSize: '0.82rem', color: '#334155', fontWeight: 600 }}>{importFile.name}</span>}
        </div>

        {importPreview && (
          <div style={{ marginTop: '0.85rem', padding: '0.85rem', background: 'white', borderRadius: '8px', border: '1px solid #93c5fd', display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
            <div style={{ fontSize: '0.85rem', color: '#1e3a8a', fontWeight: 700 }}>
              Anteprima: {importPreview.totalBottles} bottiglie · {importPreview.matchedCount} vini già in archivio · {importPreview.newCount} nuovi da creare · {importPreview.skippedCount} righe a 0 saltate
            </div>
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
              <select value={importLocId} onChange={(e) => setImportLocId(e.target.value)} style={{ padding: '0.45rem 0.65rem', borderRadius: '8px', border: '1px solid #0284c7', fontWeight: 600, fontSize: '0.85rem' }}>
                <option value="">-- Scegli Cantina di destinazione --</option>
                {locations.map(l => <option key={l.id} value={l.id}>{l.name}</option>)}
              </select>
              <select value={importReason} onChange={(e) => setImportReason(e.target.value)} style={{ padding: '0.45rem 0.65rem', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.85rem' }}>
                <option value="Inventario">Causale: Inventario</option>
                <option value="Acquisto">Causale: Acquisto</option>
              </select>
              <button
                type="button"
                disabled={importBusy || !importLocId}
                onClick={handleCommitImport}
                style={{ background: '#10b981', color: 'white', border: 'none', borderRadius: '8px', padding: '0.5rem 0.9rem', fontWeight: 700, cursor: 'pointer', fontSize: '0.85rem' }}
              >
                {importBusy ? 'Importazione...' : '✅ Conferma Importazione'}
              </button>
              <button
                type="button"
                onClick={() => { setImportPreview(null); setImportFile(null); }}
                style={{ background: '#f1f5f9', color: '#475569', border: '1px solid #cbd5e1', borderRadius: '8px', padding: '0.5rem 0.75rem', fontWeight: 600, cursor: 'pointer', fontSize: '0.84rem' }}
              >
                Annulla
              </button>
            </div>
          </div>
        )}
      </div>

      {/* 3. Backup Automatico Giornaliero (Single Overwriting File) */}
      <div style={{ background: '#f0fdf4', padding: '1rem', borderRadius: '10px', border: '1px solid #86efac' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '0.75rem' }}>
          <div>
            <div style={{ fontWeight: 700, fontSize: '0.94rem', color: '#14532d', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <Database size={17} color="#15803d" /> Backup Automatico Giornaliero (File Singolo)
            </div>
            <div style={{ fontSize: '0.82rem', color: '#166534', marginTop: '0.25rem' }}>
              Si aggiorna ogni notte alle <strong>03:00</strong> sovrascrivendo sempre lo stesso file (non occupa mai spazio extra).
            </div>
            {backupInfo?.exists && (
              <div style={{ fontSize: '0.8rem', color: '#15803d', marginTop: '0.35rem', fontWeight: 600 }}>
                Ultimo aggiornamento: {new Date(backupInfo.updatedAt).toLocaleString('it-IT')} · {backupInfo.sizeKB} KB
              </div>
            )}
          </div>
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            <button
              type="button"
              onClick={handleRunBackupNow}
              disabled={backupBusy}
              style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', background: 'white', color: '#15803d', border: '1px solid #86efac', borderRadius: '8px', padding: '0.48rem 0.85rem', fontWeight: 700, cursor: 'pointer', fontSize: '0.84rem' }}
            >
              <RefreshCw size={15} /> {backupBusy ? 'Salvataggio...' : 'Aggiorna Ora'}
            </button>
            <a
              href="/api/admin/backup?download=1"
              style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', background: '#15803d', color: 'white', borderRadius: '8px', padding: '0.48rem 0.9rem', fontWeight: 700, textDecoration: 'none', fontSize: '0.84rem' }}
            >
              <Download size={15} /> Scarica Backup
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
