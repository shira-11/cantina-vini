'use client';

import React from 'react';
import {
  FileText, List, FileSpreadsheet, History, CheckSquare, QrCode, Plus, User,
  Search, Mic, Camera, Image as ImageIcon, PlusCircle, MinusCircle,
  ArrowRightLeft, Shield, Settings, Users, Clock, Sparkles, LayoutGrid,
  BarChart3, Bell, Star, Smartphone, Download, ChevronDown
} from 'lucide-react';

export default function ManualContent() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem', color: '#1e293b' }}>

      {/* SEZIONE 1: TASTI E BARRA SUPERIORE (HEADER) */}
      <section className="manual-section">
        <h2 style={{ color: '#0369a1', fontSize: '1.2rem', marginBottom: '1rem', borderBottom: '2px solid #bae6fd', paddingBottom: '0.4rem', fontWeight: '700' }}>
          🔘 1. Barra Superiore e Menu Utente
        </h2>

        <div style={{ display: 'grid', gap: '0.75rem' }}>
          <div style={{ display: 'flex', gap: '0.9rem', alignItems: 'center', padding: '0.7rem 0.95rem', background: '#f8fafc', borderRadius: '10px', border: '1px solid #e2e8f0' }}>
            <div style={{ padding: '0.4rem', background: 'white', border: '1px solid #cbd5e1', borderRadius: '8px', display: 'flex', flexShrink: 0 }}>
              <FileText size={20} color="#475569" />
            </div>
            <div>
              <strong style={{ color: '#334155' }}>Stampa Scheda Vino (Copertine A4):</strong>
              <span style={{ fontSize: '0.88rem', color: '#475569', display: 'block', marginTop: '0.15rem' }}>
                Apre nella stessa pagina le copertine A4 dei vini selezionati o filtrati con foto e scheda tecnica. Puoi scegliere <strong>✅ Solo Disponibili</strong> (attivo di default) oppure <strong>📋 Tutte le Annate (anche a 0)</strong> e accendere solo le <strong>Cantine Fisiche</strong> che ti servono.
              </span>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '0.9rem', alignItems: 'center', padding: '0.7rem 0.95rem', background: '#f8fafc', borderRadius: '10px', border: '1px solid #e2e8f0' }}>
            <div style={{ padding: '0.4rem', background: 'white', border: '1px solid #cbd5e1', borderRadius: '8px', display: 'flex', flexShrink: 0 }}>
              <List size={20} color="#475569" />
            </div>
            <div>
              <strong style={{ color: '#334155' }}>Elenco Giacenze Vini per Nazione:</strong>
              <span style={{ fontSize: '0.88rem', color: '#475569', display: 'block', marginTop: '0.15rem' }}>
                Stampa una carta dei vini pulita ed elegante ordinata per Nazione e Categoria.
              </span>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '0.9rem', alignItems: 'center', padding: '0.7rem 0.95rem', background: '#fff1f2', borderRadius: '10px', border: '1px solid #fecdd3' }}>
            <div style={{ padding: '0.4rem', background: 'white', border: '1px solid #fda4af', borderRadius: '8px', display: 'flex', alignItems: 'center', gap: '2px', flexShrink: 0 }}>
              <FileText size={19} color="#f43f5e" />
              <ChevronDown size={13} color="#f43f5e" />
            </div>
            <div>
              <strong style={{ color: '#be123c' }}>Stampa Giacenze Dettagliato (Icona PDF Rossa ▾):</strong>
              <span style={{ fontSize: '0.88rem', color: '#9f1239', display: 'block', marginTop: '0.15rem' }}>
                Menu a tendina per ordinare il report PDF per <em>Nome Vino, Nazione, Cantina Produttrice o Categoria</em>. Include i pulsanti <strong>✅ Solo Disponibili</strong> vs <strong>📋 Tutte le Annate (anche a 0)</strong>, formato A4 Verticale/Orizzontale, modalità <em>Completa (Disp+Usato)</em> e selezione singola delle Cantine Fisiche.
              </span>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '0.9rem', alignItems: 'center', padding: '0.7rem 0.95rem', background: '#f0fdf4', borderRadius: '10px', border: '1px solid #bbf7d0' }}>
            <div style={{ padding: '0.4rem', background: 'white', border: '1px solid #86efac', borderRadius: '8px', display: 'flex', flexShrink: 0 }}>
              <FileSpreadsheet size={20} color="#16a34a" />
            </div>
            <div>
              <strong style={{ color: '#15803d' }}>Esporta Giacenze in Excel (Verde):</strong>
              <span style={{ fontSize: '0.88rem', color: '#166534', display: 'block', marginTop: '0.15rem' }}>
                Scarica un file Excel con tutti i vini e le colonne dinamiche di giacenza e consumo divise per ogni Cantina Fisica.
              </span>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '0.9rem', alignItems: 'center', padding: '0.7rem 0.95rem', background: '#eff6ff', borderRadius: '10px', border: '1px solid #bfdbfe' }}>
            <div style={{ padding: '0.4rem', background: 'white', border: '1px solid #93c5fd', borderRadius: '8px', display: 'flex', flexShrink: 0 }}>
              <History size={20} color="#3b82f6" />
            </div>
            <div>
              <strong style={{ color: '#1d4ed8' }}>Registro Attività Globale (Blu):</strong>
              <span style={{ fontSize: '0.88rem', color: '#1e40af', display: 'block', marginTop: '0.15rem' }}>
                Storico completo di tutti i carichi, scarichi, trasferimenti, modifiche ed eliminazioni eseguiti dagli utenti, con filtri per tipologia e ricerca interna.
              </span>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '0.9rem', alignItems: 'center', padding: '0.7rem 0.95rem', background: '#ecfdf5', borderRadius: '10px', border: '1px solid #a7f3d0' }}>
            <div style={{ padding: '0.4rem', background: 'white', border: '1px solid #6ee7b7', borderRadius: '8px', display: 'flex', flexShrink: 0 }}>
              <CheckSquare size={20} color="#10b981" />
            </div>
            <div>
              <strong style={{ color: '#047857' }}>Inventario Fisico (Conteggio e Rettifica):</strong>
              <span style={{ fontSize: '0.88rem', color: '#065f46', display: 'block', marginTop: '0.15rem' }}>
                Permette la conta fisica periodica bottiglia per bottiglia con rettifica automatica delle differenze tra giacenza teorica e reale.
              </span>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '0.9rem', alignItems: 'center', padding: '0.7rem 0.95rem', background: '#f5f3ff', borderRadius: '10px', border: '1px solid #ddd6fe' }}>
            <div style={{ padding: '0.4rem', background: 'white', border: '1px solid #c4b5fd', borderRadius: '8px', display: 'flex', flexShrink: 0 }}>
              <QrCode size={20} color="#6366f1" />
            </div>
            <div>
              <strong style={{ color: '#4338ca' }}>Etichette QR Code & Scanner Fotocamera:</strong>
              <span style={{ fontSize: '0.88rem', color: '#3730a3', display: 'block', marginTop: '0.15rem' }}>
                Genera fogli A4 di etichette QR adesive per i vini spuntati. Inquadrando un QR Code con lo scanner (dalla barra laterale o dal cellulare) si apre all'istante la scheda esatta di quella bottiglia.
              </span>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '0.9rem', alignItems: 'center', padding: '0.7rem 0.95rem', background: '#f8fafc', borderRadius: '10px', border: '1px solid #cbd5e1' }}>
            <div style={{ padding: '0.35rem 0.65rem', background: '#f1f5f9', border: '1px solid #cbd5e1', color: '#1e293b', borderRadius: '8px', fontWeight: 'bold', fontSize: '0.82rem', display: 'flex', alignItems: 'center', gap: '0.3rem', flexShrink: 0 }}>
              <User size={15} /> Utente <ChevronDown size={13} />
            </div>
            <div>
              <strong style={{ color: '#1e293b' }}>Menu a Tendina Utente (Strumenti & Admin):</strong>
              <span style={{ fontSize: '0.88rem', color: '#475569', display: 'block', marginTop: '0.15rem' }}>
                Cliccando sul tuo nome si apre il menu rapido con <strong>✨ Cosa apro stasera? (Sommelier IA)</strong>, <strong>▦ Mappa Scaffali 2D</strong>, <strong>📊 Statistiche & Valore</strong> (Admin), <strong>🛡️ Gestione Utenti</strong> (Admin), <strong>⚙️ Impostazioni & Backup</strong> (Admin) e <strong>🚪 Esci</strong>. Tutte le pagine si aprono nella stessa finestra.
              </span>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '0.9rem', alignItems: 'center', padding: '0.7rem 0.95rem', background: '#f0f9ff', borderRadius: '10px', border: '1px solid #bae6fd' }}>
            <div style={{ padding: '0.35rem 0.75rem', background: '#0284c7', color: 'white', borderRadius: '8px', fontWeight: 'bold', fontSize: '0.82rem', display: 'flex', alignItems: 'center', gap: '0.25rem', flexShrink: 0 }}>
              <Plus size={15} /> Nuovo
            </div>
            <div>
              <strong style={{ color: '#0369a1' }}>+ Nuovo (Creazione Rapida o Automatica con IA):</strong>
              <span style={{ fontSize: '0.88rem', color: '#0c4a6e', display: 'block', marginTop: '0.15rem' }}>
                Crea una nuova scheda vino manualmente oppure carica/scatta la <strong>Foto Fronte</strong> dell'etichetta per far compilare automaticamente tutti i dati tecnici tramite Intelligenza Artificiale.
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* SEZIONE 2: SEMAFORI MATURITÀ & AVVISO ULTIME BOTTIGLIE */}
      <section className="manual-section">
        <h2 style={{ color: '#047857', fontSize: '1.2rem', marginBottom: '1rem', borderBottom: '2px solid #a7f3d0', paddingBottom: '0.4rem', fontWeight: '700' }}>
          🚦 2. Semafori di Maturazione (Beva) & Avviso Ultime Bottiglie
        </h2>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '0.85rem', marginBottom: '0.9rem' }}>
          <div style={{ padding: '0.9rem', background: '#ecfdf5', borderRadius: '10px', border: '1px solid #a7f3d0' }}>
            <strong style={{ color: '#047857', fontSize: '0.95rem' }}>🟢 Pronto ora</strong>
            <p style={{ margin: '0.3rem 0 0 0', fontSize: '0.86rem', color: '#065f46' }}>
              Il vino è nella sua <strong>finestra ottimale di consumo</strong>: perfetto da stappare oggi.
            </p>
          </div>
          <div style={{ padding: '0.9rem', background: '#fffbeb', borderRadius: '10px', border: '1px solid #fde68a' }}>
            <strong style={{ color: '#b45309', fontSize: '0.95rem' }}>🟡 Giovane</strong>
            <p style={{ margin: '0.3rem 0 0 0', fontSize: '0.86rem', color: '#92400e' }}>
              Vino ancora giovane: conviene lasciarlo riposare in cantina fino all'anno di inizio finestra indicato.
            </p>
          </div>
          <div style={{ padding: '0.9rem', background: '#fef2f2', borderRadius: '10px', border: '1px solid #fecaca' }}>
            <strong style={{ color: '#b91c1c', fontSize: '0.95rem' }}>🔴 Da bere presto / Oltre picco</strong>
            <p style={{ margin: '0.3rem 0 0 0', fontSize: '0.86rem', color: '#991b1b' }}>
              Vino vicino alla fine della finestra ideale (entro 1–2 anni) o oltre picco: consigliato consumarlo con priorità.
            </p>
          </div>
        </div>

        <div style={{ display: 'grid', gap: '0.75rem' }}>
          <div style={{ display: 'flex', gap: '0.9rem', alignItems: 'center', padding: '0.75rem 1rem', background: '#fff7ed', borderRadius: '10px', border: '1px solid #fed7aa' }}>
            <div style={{ padding: '0.4rem', background: 'white', border: '1px solid #fdba74', borderRadius: '8px', display: 'flex', flexShrink: 0 }}>
              <Bell size={20} color="#dc2626" fill="#fee2e2" />
            </div>
            <div>
              <strong style={{ color: '#9a3412' }}>Campanellino 🔔 Avviso Ultime Bottiglie (1–2 rimaste):</strong>
              <span style={{ fontSize: '0.88rem', color: '#7c2d12', display: 'block', marginTop: '0.15rem' }}>
                Compare automaticamente vicino al nome del vino (sia su Computer che su Cellulare): <strong>🔔 Rosso</strong> se rimane <strong>1 sola bottiglia</strong>, <strong>🔔 Arancione</strong> se ne rimangono <strong>2</strong>. Puoi filtrarli tutti con un clic tramite <em>Disponibilità → 🔔 Ultime bottiglie (1–2)</em>.
              </span>
            </div>
          </div>

          <div style={{ padding: '0.75rem 1rem', background: '#f8fafc', borderRadius: '10px', border: '1px solid #e2e8f0', fontSize: '0.87rem', color: '#475569' }}>
            💡 <strong>Come modificare gli anni di beva:</strong> Apri qualsiasi scheda vino e modifica i campi <strong>Finestra di Beva (Da anno – A anno)</strong>. Il semaforo si aggiorna subito ovunque (su computer passando il mouse sul pallino vedi gli anni esatti; su cellulare appare direttamente il badge colorato sotto il nome).
          </div>
        </div>
      </section>

      {/* SEZIONE 3: SOMMELIER IA & MAPPA SCAFFALI 2D */}
      <section className="manual-section">
        <h2 style={{ color: '#7c3aed', fontSize: '1.2rem', marginBottom: '1rem', borderBottom: '2px solid #ddd6fe', paddingBottom: '0.4rem', fontWeight: '700' }}>
          ✨ 3. Sommelier IA ("Cosa Apro Stasera?") & ▦ Mappa Scaffali 2D
        </h2>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1rem' }}>
          <div style={{ padding: '1rem', background: '#f5f3ff', borderRadius: '10px', border: '1px solid #ddd6fe' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.45rem', color: '#6d28d9', fontWeight: 'bold', fontSize: '1rem' }}>
              <Sparkles size={19} /> Cosa Apro Stasera? (Sommelier IA)
            </div>
            <p style={{ margin: '0 0 0.5rem 0', fontSize: '0.875rem', color: '#4c1d95', lineHeight: 1.5 }}>
              Accessibile dal menu utente (PC) o dall'icona <strong>✨</strong> in alto (Cellulare). Scegli un abbinamento rapido (<em>Carne rossa, Pesce, Formaggi, Pasta, Dessert, Aperitivo…</em>) oppure scrivi il piatto che cucini.
            </p>
            <ul style={{ margin: 0, paddingLeft: '1.1rem', fontSize: '0.85rem', color: '#5b21b6', display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
              <li>Cerca <strong>solo tra i vini realmente disponibili</strong> in cantina.</li>
              <li>Puoi restringere la scelta a una singola <strong>Cantina Fisica</strong>.</li>
              <li>Puoi attivare la priorità ai vini <strong>🔴 Da bere presto</strong>.</li>
            </ul>
          </div>

          <div style={{ padding: '1rem', background: '#ecfdf5', borderRadius: '10px', border: '1px solid #a7f3d0' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.45rem', color: '#047857', fontWeight: 'bold', fontSize: '1rem' }}>
              <LayoutGrid size={19} /> Mappa Scaffali 2D (/racks)
            </div>
            <p style={{ margin: '0 0 0.5rem 0', fontSize: '0.875rem', color: '#065f46', lineHeight: 1.5 }}>
              Visualizza e organizza fisicamente pareti, scaffali e cantinette divisi per Cantina Fisica con griglia a righe e colonne.
            </p>
            <ul style={{ margin: 0, paddingLeft: '1.1rem', fontSize: '0.85rem', color: '#064e3b', display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
              <li><strong>Più vini nella stessa buca:</strong> ogni cella supporta <strong>3 o più vini diversi</strong> contemporaneamente.</li>
              <li>Indica la profondità per ogni vino: <strong>Davanti</strong>, <strong>Centro</strong> o <strong>Fondo</strong>.</li>
              <li>Include la vista automatica degli scaffali già assegnati nelle schede vino.</li>
            </ul>
          </div>
        </div>
      </section>

      {/* SEZIONE 4: RICERCA, FILTRI E COMPILAZIONE AUTOMATICA IA */}
      <section className="manual-section">
        <h2 style={{ color: '#0369a1', fontSize: '1.2rem', marginBottom: '1rem', borderBottom: '2px solid #bae6fd', paddingBottom: '0.4rem', fontWeight: '700' }}>
          🔍 4. Ricerca, Filtri & Compilazione Automatica Scheda con IA
        </h2>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '0.9rem' }}>
          <div style={{ padding: '0.95rem', background: '#f8fafc', borderRadius: '10px', border: '1px solid #e2e8f0' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.4rem', color: '#0369a1', fontWeight: 'bold' }}>
              <Search size={18} /> Ricerca Testuale & Filtri Rapidi
            </div>
            <p style={{ margin: 0, fontSize: '0.86rem', color: '#475569', lineHeight: 1.45 }}>
              Cerca per Nome, Cantina, Produttore, Annata, Nazione, Regione, Scaffale o ID con suggerimenti automatici. Nei filtri laterali trovi subito in alto <strong>Nazione</strong>, <strong>Regione</strong> e <strong>Cantina Fisica</strong>, oltre a <strong>🚦 Maturità / Beva</strong> e <strong>Disponibilità</strong>. I filtri attivi si colorano in verde; premi <strong>🔄 Azzera Filtri</strong> per pulire tutto.
            </p>
          </div>

          <div style={{ padding: '0.95rem', background: '#fef2f2', borderRadius: '10px', border: '1px solid #fecaca' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.4rem', color: '#dc2626', fontWeight: 'bold' }}>
              <Mic size={18} /> Ricerca Vocale (Microfono)
            </div>
            <p style={{ margin: 0, fontSize: '0.86rem', color: '#991b1b', lineHeight: 1.45 }}>
              Premi l'icona del microfono e pronuncia il nome del vino, della categoria o della cantina (es. <em>"Barolo"</em> o <em>"Champagne"</em>): l'app corregge la pronuncia e filtra in automatico.
            </p>
          </div>

          <div style={{ padding: '0.95rem', background: '#f5f3ff', borderRadius: '10px', border: '1px solid #ddd6fe' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.4rem', color: '#4338ca', fontWeight: 'bold' }}>
              <Camera size={18} /> Compilazione Automatica Scheda con IA
            </div>
            <p style={{ margin: 0, fontSize: '0.86rem', color: '#3730a3', lineHeight: 1.45 }}>
              Nella scheda vino, appena carichi o scatti la <strong>Foto Fronte</strong> (oppure cliccando <strong>✨ Compila Scheda con IA da questa Foto</strong>), Gemini legge l'etichetta, cerca su Internet uvaggio, gradazione, regione, classificazione e note, e compila i campi a sinistra avvisandoti anche di eventuali <strong>vini duplicati</strong>.
            </p>
          </div>

          <div style={{ padding: '0.95rem', background: '#faf5ff', borderRadius: '10px', border: '1px solid #e9d5ff' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.4rem', color: '#7e22ce', fontWeight: 'bold' }}>
              <ImageIcon size={18} /> Foto Standard & Anteprima Intelligente
            </div>
            <p style={{ margin: 0, fontSize: '0.86rem', color: '#6b21a8', lineHeight: 1.45 }}>
              Tutte le foto usano un riquadro uniforme 3:4. Su computer, passando il mouse sul nome del vino l'anteprima appare vicino alla riga e sale automaticamente in alto quando sei in fondo alla pagina.
            </p>
          </div>
        </div>

        {/* Popup Matita & Rinomina */}
        <div style={{ marginTop: '0.9rem', padding: '0.95rem', background: '#f0fdf4', borderRadius: '10px', border: '1px solid #bbf7d0' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.4rem', color: '#15803d', fontWeight: 'bold', fontSize: '0.95rem' }}>
            <span>✏️</span> Tasto Matita nei Campi & Rinomina Annate
          </div>
          <p style={{ margin: 0, fontSize: '0.86rem', color: '#166534', lineHeight: 1.5 }}>
            A destra di ciascun campo della scheda (<em>Nazione, Regione, Cantina Produttrice, Produttore, Classificazione, Categoria, Tipo Bottiglia…</em>), il tasto <strong>✏️</strong> permette di cercare, selezionare, aggiungere o <strong>rinominare globalmente</strong> una voce su tutto l'archivio. Quando modifichi il <strong>Nome</strong> di un vino, puoi applicare la modifica in un solo clic a <strong>tutte le annate</strong> dello stesso vino.
          </p>
        </div>
      </section>

      {/* SEZIONE 5: MOVIMENTI E DIARIO DEGUSTAZIONI */}
      <section className="manual-section">
        <h2 style={{ color: '#0369a1', fontSize: '1.2rem', marginBottom: '1rem', borderBottom: '2px solid #bae6fd', paddingBottom: '0.4rem', fontWeight: '700' }}>
          📦 5. Movimenti di Magazzino & ★ Diario Degustazioni
        </h2>

        <div style={{ display: 'grid', gap: '0.75rem' }}>
          <div style={{ display: 'flex', gap: '0.9rem', alignItems: 'center', padding: '0.7rem 0.95rem', background: '#f0fdf4', borderRadius: '10px', border: '1px solid #bbf7d0' }}>
            <div style={{ padding: '0.4rem', background: 'white', border: '1px solid #86efac', borderRadius: '8px', display: 'flex', flexShrink: 0 }}>
              <PlusCircle size={20} color="#16a34a" />
            </div>
            <div>
              <strong style={{ color: '#15803d' }}>Carico (Ingresso Bottiglie):</strong>
              <span style={{ fontSize: '0.88rem', color: '#166534', display: 'block', marginTop: '0.15rem' }}>
                Aumenta la giacenza scegliendo la Cantina Fisica di destinazione, causale (es. <em>Acquisto</em>, <em>Inventario</em>), formato bottiglia e prezzo unitario.
              </span>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '0.9rem', alignItems: 'center', padding: '0.7rem 0.95rem', background: '#fff1f2', borderRadius: '10px', border: '1px solid #fecdd3' }}>
            <div style={{ padding: '0.4rem', background: 'white', border: '1px solid #fda4af', borderRadius: '8px', display: 'flex', flexShrink: 0 }}>
              <MinusCircle size={20} color="#ef4444" />
            </div>
            <div>
              <strong style={{ color: '#be123c' }}>Scarico (Uscita per Consumo / Vendita):</strong>
              <span style={{ fontSize: '0.88rem', color: '#9f1239', display: 'block', marginTop: '0.15rem' }}>
                Sottrae le bottiglie dalla cantina di origine e permette di registrare subito anche le tue note di assaggio.
              </span>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '0.9rem', alignItems: 'center', padding: '0.7rem 0.95rem', background: '#fffbeb', borderRadius: '10px', border: '1px solid #fde68a' }}>
            <div style={{ padding: '0.4rem', background: 'white', border: '1px solid #fcd34d', borderRadius: '8px', display: 'flex', flexShrink: 0 }}>
              <Star size={20} color="#d97706" fill="#fef3c7" />
            </div>
            <div>
              <strong style={{ color: '#b45309' }}>★ Diario Degustazioni (Valutazione all'Uscita):</strong>
              <span style={{ fontSize: '0.88rem', color: '#92400e', display: 'block', marginTop: '0.15rem' }}>
                Quando scarichi una bottiglia puoi facoltativamente dare un <strong>voto da 1 a 5 stelle (★)</strong>, segnare come era il vino (<em>Troppo giovane, Perfetto / Al picco, In calo, Sa di tappo</em>) e scrivere un commento. Tutto viene raccolto nella scheda <strong>★ Degustazioni</strong> del vino con media automatica.
              </span>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '0.9rem', alignItems: 'center', padding: '0.7rem 0.95rem', background: '#f0f9ff', borderRadius: '10px', border: '1px solid #bae6fd' }}>
            <div style={{ padding: '0.4rem', background: 'white', border: '1px solid #7dd3fc', borderRadius: '8px', display: 'flex', flexShrink: 0 }}>
              <ArrowRightLeft size={20} color="#0284c7" />
            </div>
            <div>
              <strong style={{ color: '#0369a1' }}>Trasferimento Rapido tra Cantine:</strong>
              <span style={{ fontSize: '0.88rem', color: '#0c4a6e', display: 'block', marginTop: '0.15rem' }}>
                Sposta bottiglie da una sede fisica all'altra (es. da <em>Milano</em> a <em>Casa Nera</em>) mantenendo inalterato il totale complessivo e registrando il passaggio nello storico.
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* SEZIONE 6: USO DA CELLULARE */}
      <section className="manual-section">
        <h2 style={{ color: '#0f766e', fontSize: '1.2rem', marginBottom: '1rem', borderBottom: '2px solid #99f6e4', paddingBottom: '0.4rem', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Smartphone size={20} color="#0d9488" /> 6. Versione Cellulare (Smartphone)
        </h2>

        <div style={{ padding: '0.95rem 1.05rem', background: '#f0fdfa', borderRadius: '10px', border: '1px solid #99f6e4', fontSize: '0.88rem', color: '#115e59', lineHeight: 1.55 }}>
          Da smartphone l'app si adatta automaticamente con schede grandi e comode al tocco:
          <ul style={{ margin: '0.45rem 0 0 0', paddingLeft: '1.2rem', display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
            <li><strong>Semafori 3 colori</strong> (🟢 Pronto / 🟡 Giovane / 🔴 Da bere presto) con badge anni di beva e <strong>campanellino 🔔</strong> ultime bottiglie su ogni scheda.</li>
            <li><strong>Tasto Filtri touch:</strong> scelta rapida a pulsanti per <em>Cantina Fisica, Categoria, Disponibilità (incluse Ultime bottiglie), Maturità / Beva</em> e <em>Foto</em>.</li>
            <li><strong>Pulsanti rapidi in alto:</strong> <strong>✨ Sommelier IA</strong>, <strong>▦ Mappa Scaffali</strong>, <strong>+ Nuovo Vino</strong>, <strong>Scanner QR</strong>, <strong>Ricerca Vocale</strong>, <strong>📊 Stats</strong> (Admin) e tasto <strong>Desktop</strong> per passare alla tabella completa.</li>
          </ul>
        </div>
      </section>

      {/* SEZIONE 7: AREA AMMINISTRATORE */}
      <section className="manual-section">
        <h2 style={{ color: '#4338ca', fontSize: '1.2rem', marginBottom: '1rem', borderBottom: '2px solid #c7d2fe', paddingBottom: '0.4rem', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Shield size={21} color="#6366f1" /> 7. Area Riservata Amministratore (Admin)
        </h2>

        <div style={{ display: 'grid', gap: '0.9rem' }}>
          <div style={{ padding: '1rem', background: '#eef2ff', borderRadius: '10px', border: '1px solid #c7d2fe' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', marginBottom: '0.4rem' }}>
              <BarChart3 size={20} color="#4f46e5" />
              <strong style={{ color: '#312e81', fontSize: '0.98rem' }}>📊 Statistiche & Valore Cantina (/admin/stats)</strong>
            </div>
            <p style={{ margin: 0, fontSize: '0.87rem', color: '#3730a3', lineHeight: 1.5 }}>
              Pannello di controllo completo: totale bottiglie, etichette attive, <strong>valore economico stimato</strong> complessivo e per singola Cantina Fisica, grafici per Categoria e Nazione, andamento <strong>consumi mensili</strong>, elenco <strong>🔴 Vini da bere presto</strong> e <strong>🔔 Scorte basse (1–2 bottiglie)</strong>.
            </p>
          </div>

          <div style={{ padding: '1rem', background: '#f5f3ff', borderRadius: '10px', border: '1px solid #ddd6fe' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', marginBottom: '0.5rem' }}>
              <Settings size={20} color="#4f46e5" />
              <strong style={{ color: '#3730a3', fontSize: '0.98rem' }}>⚙️ Impostazioni, Import/Export Excel & Backup (/admin/settings)</strong>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '0.65rem', marginTop: '0.6rem' }}>
              <div style={{ background: 'white', padding: '0.7rem', borderRadius: '8px', border: '1px solid #e0e7ff', fontSize: '0.85rem' }}>
                <strong style={{ color: '#4338ca' }}>🏰 Cantine Fisiche & PIN Sicurezza:</strong><br />
                Crea, rinomina o svuota le cantine; imposta il PIN obbligatorio per le operazioni critiche.
              </div>
              <div style={{ background: 'white', padding: '0.7rem', borderRadius: '8px', border: '1px solid #e0e7ff', fontSize: '0.85rem' }}>
                <strong style={{ color: '#047857' }}>📊 Import / Export Excel di Massa:</strong><br />
                Scarica tutto il database in Excel oppure importa un file Excel per caricare o aggiornare più vini insieme.
              </div>
              <div style={{ background: 'white', padding: '0.7rem', borderRadius: '8px', border: '1px solid #e0e7ff', fontSize: '0.85rem' }}>
                <strong style={{ color: '#0369a1' }}><Download size={13} style={{ verticalAlign: 'middle' }} /> Backup Giornaliero Automatico:</strong><br />
                Ogni notte alle <strong>03:00</strong> aggiorna un unico file di backup sul server (senza occupare spazio extra). Puoi anche scaricarlo subito sul computer.
              </div>
              <div style={{ background: 'white', padding: '0.7rem', borderRadius: '8px', border: '1px solid #e0e7ff', fontSize: '0.85rem' }}>
                <strong style={{ color: '#4338ca' }}>👁️ Visitatori & Estetica:</strong><br />
                Decidi quali tasti/filtri vedono gli ospiti, personalizza sfondo login e durata anteprima foto.
              </div>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '0.85rem' }}>
            <div style={{ padding: '0.9rem', background: '#e0e7ff', borderRadius: '10px', border: '1px solid #c7d2fe' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.35rem' }}>
                <Users size={19} color="#4338ca" />
                <strong style={{ color: '#312e81', fontSize: '0.95rem' }}>Gestione Utenti (/admin/users)</strong>
              </div>
              <p style={{ margin: 0, fontSize: '0.85rem', color: '#3730a3', lineHeight: 1.45 }}>
                Crea o rimuovi collaboratori, imposta password, ruoli (<em>Admin, Operatore, Visitatore</em>), cantine consentite, limite dispositivi e auto-logout.
              </p>
            </div>

            <div style={{ padding: '0.9rem', background: '#f8fafc', borderRadius: '10px', border: '1px solid #e2e8f0' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.35rem' }}>
                <Clock size={19} color="#6366f1" />
                <strong style={{ color: '#1e293b', fontSize: '0.95rem' }}>Registro Sessioni (/admin/sessions)</strong>
              </div>
              <p style={{ margin: 0, fontSize: '0.85rem', color: '#475569', lineHeight: 1.45 }}>
                Controlla gli accessi, gli indirizzi IP e i dispositivi connessi, con possibilità di scollegare sessioni attive.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* SEZIONE 8: ARCHIVIAZIONE E RIPRISTINO */}
      <section className="manual-section">
        <h2 style={{ color: '#991b1b', fontSize: '1.2rem', marginBottom: '1rem', borderBottom: '2px solid #fecaca', paddingBottom: '0.4rem', fontWeight: '700' }}>
          🗑️ 8. Archiviazione e Ripristino Vini
        </h2>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '0.85rem' }}>
          <div style={{ padding: '0.85rem', background: '#fff1f2', borderRadius: '10px', border: '1px solid #fecdd3', fontSize: '0.86rem' }}>
            <strong style={{ color: '#be123c', display: 'block', marginBottom: '0.25rem' }}>📦 Archivia Vini Selezionati:</strong>
            Sposta le etichette esaurite nell'archivio storico conservando tutti i movimenti senza appesantire il catalogo attivo.
          </div>

          <div style={{ padding: '0.85rem', background: '#f0fdf4', borderRadius: '10px', border: '1px solid #bbf7d0', fontSize: '0.86rem' }}>
            <strong style={{ color: '#15803d', display: 'block', marginBottom: '0.25rem' }}>♻️ Ripristina in Cantina:</strong>
            Recupera un vino dall'archivio (<em>🗄️ Vedi Archivio</em>) riportandolo subito nella lista attiva.
          </div>

          <div style={{ padding: '0.85rem', background: '#fef2f2', borderRadius: '10px', border: '1px solid #fca5a5', fontSize: '0.86rem' }}>
            <strong style={{ color: '#b91c1c', display: 'block', marginBottom: '0.25rem' }}>🗑️ Elimina Definitivamente:</strong>
            Cancella l'etichetta e i relativi movimenti dal database (richiede conferma di sicurezza).
          </div>
        </div>
      </section>

    </div>
  );
}
