import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

const GEMINI_MODELS = [
  'gemini-3.5-flash-lite',
  'gemini-3.1-flash-lite',
  'gemini-3.1-flash-lite-preview',
  'gemini-flash-lite-latest',
];

const VALID_CATEGORIES = [
  'Rosso',
  'Bianco',
  'Rosè',
  'Champagne',
  'Franciacorta',
  'Prosecco',
  'Spumante Secco',
  'Spumante Dolce',
  'Passito',
  'Moscato',
];

const VALID_TYPES = ['Secco', 'Semi secco', 'Dolce', 'Frizzante'];

const COUNTRY_MAP = {
  italy: 'Italia',
  italia: 'Italia',
  france: 'Francia',
  francia: 'Francia',
  germany: 'Germania',
  deutschland: 'Germania',
  germania: 'Germania',
  spain: 'Spagna',
  españa: 'Spagna',
  espana: 'Spagna',
  spagna: 'Spagna',
  austria: 'Austria',
  österreich: 'Austria',
  portugal: 'Portogallo',
  portogallo: 'Portogallo',
  switzerland: 'Svizzera',
  svizzera: 'Svizzera',
  usa: 'Stati Uniti',
  'united states': 'Stati Uniti',
  'stati uniti': 'Stati Uniti',
  argentina: 'Argentina',
  chile: 'Cile',
  cile: 'Cile',
  australia: 'Australia',
  'new zealand': 'Nuova Zelanda',
  'nuova zelanda': 'Nuova Zelanda',
  'south africa': 'Sud Africa',
  'sud africa': 'Sud Africa',
  greece: 'Grecia',
  grecia: 'Grecia',
  slovenia: 'Slovenia',
  croatia: 'Croazia',
  croazia: 'Croazia',
  hungary: 'Ungheria',
  ungheria: 'Ungheria',
  lebanon: 'Libano',
  libano: 'Libano',
  georgia: 'Georgia',
  england: 'Inghilterra',
  'united kingdom': 'Inghilterra',
  inghilterra: 'Inghilterra',
  romania: 'Romania',
};

function normalizeCountry(val) {
  if (!val || typeof val !== 'string') return '';
  const clean = val.trim();
  return COUNTRY_MAP[clean.toLowerCase()] || clean;
}

function normalizeCategory(val, rawHint = '') {
  const s = `${val || ''}`.trim();
  const low = s.toLowerCase();
  const hint = `${rawHint || ''}`.toLowerCase();
  if (VALID_CATEGORIES.includes(s)) return s;
  if (low.includes('champagne') || hint.includes('champagne')) return 'Champagne';
  if (low.includes('franciacorta') || hint.includes('franciacorta')) return 'Franciacorta';
  if (low.includes('prosecco') || hint.includes('prosecco')) return 'Prosecco';
  if (low.includes('moscato')) return 'Moscato';
  if (low.includes('passito') || low.includes('sauternes') || low.includes('icewine') || low.includes('eiswein') || low.includes('trockenbeerenauslese')) return 'Passito';
  if (low.includes('spumant') || low.includes('sparkling') || low.includes('sekt') || low.includes('crémant') || low.includes('cremant') || low.includes('cava') || low.includes('metodo classico') || low.includes('bollicin')) {
    return (low.includes('dolce') || low.includes('sweet') || low.includes('demi')) ? 'Spumante Dolce' : 'Spumante Secco';
  }
  if (low.includes('rosat') || low.includes('rosé') || low.includes('rose')) return 'Rosè';
  if (low.includes('bianc') || low.includes('white') || low.includes('blanc') || low.includes('weiß') || low.includes('weiss')) return 'Bianco';
  if (low.includes('ross') || low.includes('red') || low.includes('rouge') || low.includes('tinto')) return 'Rosso';
  return '';
}

function normalizeType(val, category = '', rawHint = '') {
  const s = `${val || ''}`.trim();
  const low = s.toLowerCase();
  const hint = `${rawHint || ''}`.toLowerCase();
  if (VALID_TYPES.includes(s)) return s;
  if (low.includes('frizzant') || hint.includes('frizzant') || hint.includes('lambrusco')) return 'Frizzante';
  if (low.includes('semi') || low.includes('abbocc') || low.includes('off-dry') || low.includes('feinherb') || low.includes('halbtrocken') || low.includes('kabinett') || low.includes('demi-sec')) return 'Semi secco';
  if (low.includes('dolce') || low.includes('sweet') || low.includes('passito') || low.includes('auslese') || low.includes('spätlese') || low.includes('spatlese') || category === 'Passito' || category === 'Moscato' || category === 'Spumante Dolce') return 'Dolce';
  if (low.includes('secco') || low.includes('dry') || low.includes('brut') || low.includes('trocken') || low.includes('pas dos') || low.includes('nature') || low.includes('dosaggio zero')) return 'Secco';
  return 'Secco';
}

function normalizeBottleType(val) {
  if (!val || typeof val !== 'string') return 'Normale 0.75';
  const low = val.toLowerCase().replace(/\s+/g, '');
  if (low.includes('0,375') || low.includes('0.375') || low.includes('375') || low.includes('mezza')) return '0,375 L';
  if (low.includes('1,5') || low.includes('1.5') || low.includes('1500') || low.includes('magnum')) return '1,5 L';
  if (low.includes('3l') || low.includes('3,0') || low.includes('3.0') || low.includes('jeroboam') || low.includes('doppiamagnum')) return '3 L';
  if (low.includes('6l') || low.includes('6,0') || low.includes('imperiale') || low.includes('mathusalem')) return '6 L';
  if (low.includes('12l') || low.includes('balthazar')) return '12 L';
  return 'Normale 0.75';
}

function parseNumber(val) {
  if (val === null || val === undefined || val === '') return '';
  const n = parseFloat(String(val).replace(',', '.').replace(/[^0-9.]/g, ''));
  return Number.isFinite(n) && n > 0 ? n : '';
}

function normalizeGrapeVarieties(arr) {
  if (!Array.isArray(arr)) return [];
  const out = [];
  for (const item of arr) {
    if (!item) continue;
    if (typeof item === 'string' && item.trim()) {
      out.push({ name: item.trim(), percentage: '' });
    } else if (typeof item === 'object' && item.name && String(item.name).trim()) {
      const pct = parseNumber(item.percentage);
      out.push({
        name: String(item.name).trim(),
        percentage: pct !== '' && pct <= 100 ? pct : '',
      });
    }
  }
  return out;
}

function normalizeFields(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const rawHint = `${raw.name || ''} ${raw.classification || ''} ${raw.category || ''} ${raw.type || ''} ${raw.notes || ''}`;
  const category = normalizeCategory(raw.category, rawHint);
  const type = normalizeType(raw.type, category, rawHint);
  const producer = String(raw.producer || raw.producerCellar || '').trim();
  const producerCellar = String(raw.producerCellar || raw.producer || '').trim();
  const alc = parseNumber(raw.alcoholContent ?? raw.alcohol);
  const tMin = parseNumber(raw.tempMin);
  const tMax = parseNumber(raw.tempMax);
  const dFrom = parseNumber(raw.drinkFrom);
  const dTo = parseNumber(raw.drinkTo);

  let vintage = String(raw.vintage || '').trim();
  const vMatch = vintage.match(/\b(19[5-9]\d|20[0-3]\d)\b/);
  vintage = vMatch ? vMatch[1] : '';

  return {
    name: String(raw.name || '').trim(),
    vintage,
    country: normalizeCountry(raw.country),
    region: String(raw.region || '').trim(),
    producerCellar,
    producer,
    classification: String(raw.classification || '').trim(),
    category,
    type,
    alcoholContent: alc,
    alcohol: alc,
    tempMin: tMin,
    tempMax: tMax,
    drinkFrom: dFrom >= 1980 && dFrom <= 2100 ? Math.round(dFrom) : '',
    drinkTo: dTo >= 1980 && dTo <= 2100 ? Math.round(dTo) : '',
    bottleType: normalizeBottleType(raw.bottleType),
    grapeVarieties: normalizeGrapeVarieties(raw.grapeVarieties),
    notes: String(raw.notes || '').trim(),
  };
}

function extractJsonFromText(text) {
  if (!text || typeof text !== 'string') return null;
  const cleaned = text.replace(/```json/gi, '').replace(/```/g, '').trim();
  try {
    return JSON.parse(cleaned);
  } catch {
    const start = cleaned.indexOf('{');
    const end = cleaned.lastIndexOf('}');
    if (start !== -1 && end > start) {
      try {
        return JSON.parse(cleaned.slice(start, end + 1));
      } catch {
        return null;
      }
    }
    return null;
  }
}

async function getGeminiApiKey() {
  let apiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY || '';
  if (!apiKey) {
    try {
      const setting = await prisma.systemSettings.findFirst({
        where: { key: 'gemini_api_key' },
      });
      if (setting?.value) apiKey = setting.value.trim();
    } catch (e) {
      console.warn('Error loading gemini_api_key from SystemSettings:', e?.message);
    }
  }
  return apiKey;
}

async function callGeminiREST(apiKey, parts, timeoutMs = 15000) {
  for (const model of GEMINI_MODELS) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal: controller.signal,
          body: JSON.stringify({
            contents: [{ parts }],
            generationConfig: {
              temperature: 0.2,
              responseMimeType: 'application/json',
            },
          }),
        }
      );
      clearTimeout(timer);
      if (!res.ok) {
        const errTxt = await res.text().catch(() => '');
        console.warn(`Gemini ${model} HTTP ${res.status}: ${errTxt.slice(0, 180)}`);
        continue;
      }
      const data = await res.json();
      const text = data?.candidates?.[0]?.content?.parts
        ?.map((p) => p.text)
        .filter(Boolean)
        .join('') || '';
      const parsed = extractJsonFromText(text);
      if (parsed) {
        return { parsed, model };
      }
    } catch (err) {
      clearTimeout(timer);
      console.warn(`Gemini ${model} error:`, err?.message || err);
    }
  }
  return null;
}

async function fetchWebSnippets(query) {
  if (!query || query.trim().length < 3) return '';
  const cleanQuery = query.replace(/[^\w\sàèéìòùáéíóúäöüß'-]/gi, ' ').replace(/\s+/g, ' ').trim();
  const snippets = [];

  // 1. DuckDuckGo HTML search (free, fast)
  try {
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), 4500);
    const ddgUrl = `https://html.duckduckgo.com/html/?q=${encodeURIComponent(cleanQuery + ' vino wine scheda tecnica vitigno alcool')}`;
    const res = await fetch(ddgUrl, {
      signal: ctrl.signal,
      headers: {
        'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36',
      },
    });
    clearTimeout(t);
    if (res.ok) {
      const html = await res.text();
      const regex = /<a class="result__snippet[^"]*"[^>]*>([\s\S]*?)<\/a>/gi;
      let m;
      while ((m = regex.exec(html)) !== null && snippets.length < 8) {
        const txt = m[1].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
        if (txt.length > 25) snippets.push(txt);
      }
    }
  } catch (e) {
    console.warn('Web snippet search timeout/error:', e?.message);
  }

  // 2. Wikipedia IT quick fallback
  if (snippets.length < 2) {
    try {
      const ctrl = new AbortController();
      const t = setTimeout(() => ctrl.abort(), 3000);
      const wikiUrl = `https://it.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(cleanQuery + ' vino')}&format=json&origin=*`;
      const wRes = await fetch(wikiUrl, { signal: ctrl.signal, headers: { 'User-Agent': 'CantinaViniApp/1.0' } });
      clearTimeout(t);
      if (wRes.ok) {
        const wData = await wRes.json();
        const hit = wData?.query?.search?.[0];
        if (hit?.snippet) {
          snippets.push(hit.snippet.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim());
        }
      }
    } catch {}
  }

  return snippets.join('\n- ');
}

const VISION_PROMPT = `Sei un Master Sommelier esperto e un sistema OCR di altissima precisione per un gestionale italiano di cantina vini.
Analizza con attenzione la foto della bottiglia/etichetta e fornisci la scheda tecnica COMPLETA in italiano.

REGOLE RIGIDE PER I VALORI:
- "name": Nome esatto e completo del vino (es. "Barolo Monfortino Riserva", "Kiedrich Gräfenberg Riesling Trocken GG"). Non mettere l'annata nel nome.
- "vintage": Solo l'anno a 4 cifre (es. "2021") se leggibile sull'etichetta, altrimenti "".
- "country": Nazione SEMPRE in italiano (es. "Italia", "Francia", "Germania", "Spagna", "Austria", "Portogallo", "Stati Uniti").
- "region": Regione vitivinicola precisa (es. "Piemonte", "Toscana", "Champagne", "Bordeaux", "Bourgogne", "Rheingau", "Mosel", "Sicilia").
- "producerCellar": Nome della cantina/tenuta produttrice (es. "Weingut Robert Weil", "Gaja", "Schloss Johannisberg").
- "producer": Produttore (uguale a producerCellar se non diverso).
- "classification": Denominazione / classificazione precisa (es. "DOCG", "DOC", "IGT", "AOC", "Grand Cru", "Premier Cru", "VDP.Grosse Lage", "VDP.Erste Lage", "Prädikatswein Spätlese", "Prädikatswein Auslese", "Prädikatswein Kabinett").
- "category": SCEGLI ESCLUSIVAMENTE uno tra: "Rosso", "Bianco", "Rosè", "Champagne", "Franciacorta", "Prosecco", "Spumante Secco", "Spumante Dolce", "Passito", "Moscato".
- "type": SCEGLI ESCLUSIVAMENTE uno tra: "Secco", "Semi secco", "Dolce", "Frizzante". (Nota: i vini tedeschi Trocken/GG/Brut/Extra Brut sono "Secco"; Kabinett/Feinherb sono "Semi secco"; Spätlese/Auslese/Passito/Sauternes sono "Dolce").
- "alcoholContent": Numero decimale della gradazione alcolica (es. 13.5, 12.5, 8.5). Se non stampato sul fronte, usa il valore reale noto per quel vino/tipologia.
- "tempMin" e "tempMax": Temperature di servizio ideali in °C (numeri interi, es. 16 e 18 per un Barolo, 8 e 10 per un Riesling, 6 e 8 per uno Champagne).
- "drinkFrom" e "drinkTo": Finestra di beva ideale (anni a 4 cifre, es. 2026 e 2036 per un grande Barolo 2020, o 2025 e 2029 per un bianco fresco 2024).
- "bottleType": SCEGLI tra "Normale 0.75", "1,5 L" (se bottiglia Magnum evidente), "0,375 L", "3 L". Di default "Normale 0.75".
- "grapeVarieties": Array di oggetti [{"name": "Nome Vitigno", "percentage": numero_o_null}] con l'uvaggio reale del vino (es. [{"name": "Nebbiolo", "percentage": 100}] o [{"name": "Cabernet Sauvignon", "percentage": 85}, {"name": "Cabernet Franc", "percentage": 15}]).
- "notes": Descrizione elegante in italiano (2-3 frasi) con profilo aromatico, gusto, stile e abbinamenti gastronomici consigliati.

Rispondi ESCLUSIVAMENTE con JSON valido e completo.`;

async function findSimilarWinesInDB(name, vintage) {
  if (!name || name.trim().length < 3) return [];
  try {
    const normalizedTarget = name.toLowerCase().replace(/[^a-z0-9àèéìòùäöü]/gi, ' ').replace(/\s+/g, ' ').trim();
    const tokens = normalizedTarget.split(' ').filter((t) => t.length >= 3);
    if (tokens.length === 0) return [];

    // Fetch candidate wines matching first meaningful token
    const allActive = await prisma.wine.findMany({
      where: { isArchived: false },
      select: {
        id: true,
        name: true,
        vintage: true,
        producer: true,
        bottleType: true,
        photo: true,
      },
    });

    const matches = [];
    for (const w of allActive) {
      const wn = (w.name || '').toLowerCase().replace(/[^a-z0-9àèéìòùäöü]/gi, ' ').replace(/\s+/g, ' ').trim();
      if (!wn) continue;
      const exactName = wn === normalizedTarget;
      const containsEither = wn.includes(normalizedTarget) || normalizedTarget.includes(wn);
      let shared = 0;
      for (const tok of tokens) {
        if (wn.includes(tok)) shared++;
      }
      const overlap = shared / tokens.length;

      if (exactName || (containsEither && Math.min(wn.length, normalizedTarget.length) >= 5) || (tokens.length >= 2 && overlap >= 0.8)) {
        const sameVintage = Boolean(vintage && w.vintage && String(w.vintage).trim() === String(vintage).trim());
        matches.push({
          id: w.id,
          name: w.name,
          vintage: w.vintage || '',
          producer: w.producer || '',
          bottleType: w.bottleType || 'Normale 0.75',
          exactMatch: exactName && sameVintage,
          sameVintage,
          score: (exactName ? 100 : overlap * 70) + (sameVintage ? 30 : 0),
        });
      }
    }

    matches.sort((a, b) => b.score - a.score);
    return matches.slice(0, 5);
  } catch (e) {
    console.warn('Duplicate check error:', e?.message);
    return [];
  }
}

export async function POST(request) {
  try {
    const contentType = request.headers.get('content-type') || '';
    const apiKey = await getGeminiApiKey();

    if (!apiKey) {
      return NextResponse.json({
        error: 'Chiave Gemini API non configurata nelle Impostazioni.',
        fields: null,
        isUnclear: true,
      }, { status: 400 });
    }

    let fields = null;
    let usedModel = '';
    let webEnriched = false;

    if (contentType.includes('application/json')) {
      // Allow enriching by wine text/name or existing imageUrl too
      const json = await request.json();
      const queryText = String(json.text || '').trim();
      if (queryText.length >= 3) {
        const snippets = await fetchWebSnippets(queryText);
        const prompt = `${VISION_PROMPT}\n\nVino da ricercare e compilare: "${queryText}"${snippets ? `\n\nInformazioni trovate sul web:\n- ${snippets}` : ''}`;
        const res = await callGeminiREST(apiKey, [{ text: prompt }]);
        if (res?.parsed) {
          fields = normalizeFields(res.parsed);
          usedModel = res.model;
          webEnriched = Boolean(snippets);
        }
      }
    } else {
      const formData = await request.formData();
      const file = formData.get('file');
      if (!file) {
        return NextResponse.json({ error: 'Nessun file immagine ricevuto', fields: null, isUnclear: true }, { status: 400 });
      }

      const bytes = await file.arrayBuffer();
      const buffer = Buffer.from(bytes);
      const mimeType = file.type || 'image/jpeg';
      const base64Data = buffer.toString('base64');

      // Stage 1: Vision analysis with Gemini 3.5 / 3.1 Flash-Lite
      const visionRes = await callGeminiREST(apiKey, [
        { text: VISION_PROMPT },
        { inline_data: { mime_type: mimeType, data: base64Data } },
      ]);

      if (visionRes?.parsed) {
        fields = normalizeFields(visionRes.parsed);
        usedModel = visionRes.model;

        // Stage 2: Autonomous live web search enrichment to verify ABV, grape blend %, notes
        if (fields && fields.name) {
          const searchQuery = [fields.producerCellar || fields.producer, fields.name, fields.vintage].filter(Boolean).join(' ');
          const snippets = await fetchWebSnippets(searchQuery);
          if (snippets && snippets.length > 60) {
            const refinePrompt = `Sei un Master Sommelier. Hai già letto questa etichetta di vino e hai questi dati iniziali:
${JSON.stringify(fields)}

Ecco estratti reali trovati su Internet per questo vino:
- ${snippets.slice(0, 2800)}

Verifica e perfeziona la scheda usando le informazioni reali trovate sul web (soprattutto: gradazione alcolica reale "alcoholContent", uvaggio esatto con percentuali "grapeVarieties", denominazione "classification", temperatura di servizio "tempMin"/"tempMax", stile "type" e "notes" accurate in italiano).
Mantieni il "name" e "vintage" letti dall'etichetta (a meno di evidenti refusi di lettura OCR).
Rispetta rigorosamente i valori ammessi per "category" (${VALID_CATEGORIES.join(', ')}) e "type" (${VALID_TYPES.join(', ')}).
Rispondi ESCLUSIVAMENTE con il JSON completo aggiornato.`;

            const refined = await callGeminiREST(apiKey, [{ text: refinePrompt }], 10000);
            if (refined?.parsed) {
              const merged = normalizeFields(refined.parsed);
              if (merged && merged.name) {
                fields = {
                  ...fields,
                  ...merged,
                  // Preserve exact vintage read from physical bottle label if web showed a different vintage
                  vintage: fields.vintage || merged.vintage,
                  bottleType: fields.bottleType !== 'Normale 0.75' ? fields.bottleType : merged.bottleType,
                };
                webEnriched = true;
              }
            }
          }
        }
      }
    }

    if (!fields || (!fields.name && !fields.producer && !fields.vintage)) {
      return NextResponse.json({
        text: '',
        fields: null,
        duplicates: [],
        isUnclear: true,
        warning: "Non sono riuscito a leggere chiaramente l'etichetta. Prova con una foto più nitida o ravvicinata.",
      });
    }

    // Stage 3: Check for existing duplicates / similar wines in cellar DB
    const duplicates = await findSimilarWinesInDB(fields.name, fields.vintage);

    return NextResponse.json({
      text: `${fields.name} ${fields.producerCellar} ${fields.vintage}`.trim(),
      fields,
      duplicates,
      meta: { model: usedModel, webEnriched },
      isUnclear: false,
    });
  } catch (error) {
    console.error('OCR Error:', error);
    return NextResponse.json({
      error: 'Errore durante la lettura automatica della foto',
      fields: null,
      duplicates: [],
      isUnclear: true,
    }, { status: 500 });
  }
}
