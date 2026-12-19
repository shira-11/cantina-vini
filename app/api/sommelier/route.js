import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

const GEMINI_MODELS = [
  'gemini-3.5-flash-lite',
  'gemini-3.1-flash-lite',
  'gemini-3.1-flash-lite-preview',
];

async function getGeminiKey() {
  let apiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY || '';
  if (!apiKey) {
    const s = await prisma.systemSettings.findFirst({ where: { key: 'gemini_api_key' } });
    if (s?.value) apiKey = s.value.trim();
  }
  return apiKey;
}

function extractJson(text) {
  const cleaned = String(text || '').replace(/```json/gi, '').replace(/```/g, '').trim();
  try { return JSON.parse(cleaned); } catch {}
  const a = cleaned.indexOf('{');
  const b = cleaned.lastIndexOf('}');
  if (a !== -1 && b > a) {
    try { return JSON.parse(cleaned.slice(a, b + 1)); } catch {}
  }
  return null;
}

export async function POST(request) {
  try {
    const body = await request.json();
    const userPrompt = String(body.prompt || '').trim();
    const locationName = String(body.location || '').trim();
    const categoryFilter = String(body.category || '').trim();

    if (!userPrompt) {
      return NextResponse.json({ error: 'Scrivi cosa cucini o l\'occasione della serata.' }, { status: 400 });
    }

    const apiKey = await getGeminiKey();
    if (!apiKey) {
      return NextResponse.json({ error: 'Chiave Gemini API non configurata nelle Impostazioni.' }, { status: 400 });
    }

    const [locations, wines, movements] = await Promise.all([
      prisma.location.findMany(),
      prisma.wine.findMany({ where: { isArchived: false } }),
      prisma.movement.findMany(),
    ]);

    const locMap = new Map(locations.map(l => [l.id, l.name]));
    const stockByWine = new Map();

    for (const m of movements) {
      const mLocName = locMap.get(m.locationId) || '';
      if (locationName && locationName !== 'ALL' && mLocName !== locationName) continue;
      const prev = stockByWine.get(m.wineId) || 0;
      if (m.movementType === 'Ingresso') stockByWine.set(m.wineId, prev + (m.quantity || 0));
      else if (m.movementType === 'Uscita') stockByWine.set(m.wineId, prev - (m.quantity || 0));
    }

    const currentYear = new Date().getFullYear();
    const available = [];
    for (const w of wines) {
      const stock = stockByWine.get(w.id) || 0;
      if (stock <= 0) continue;
      if (categoryFilter && w.category !== categoryFilter) continue;
      available.push({
        id: w.id,
        name: w.name,
        vintage: w.vintage || 'N.D.',
        country: w.country || '',
        region: w.region || '',
        producer: w.producer || w.producerCellar || '',
        category: w.category || '',
        type: w.type || '',
        classification: w.classification || '',
        bottleType: w.bottleType || 'Normale 0.75',
        tempMin: w.tempMin,
        tempMax: w.tempMax,
        drinkFrom: w.drinkFrom,
        drinkTo: w.drinkTo,
        stock,
        photo: w.photo || null,
      });
    }

    if (available.length === 0) {
      return NextResponse.json({
        recommendations: [],
        message: locationName
          ? `Non ci sono bottiglie disponibili in "${locationName}" con i filtri scelti.`
          : 'Non ci sono bottiglie disponibili in cantina.',
      });
    }

    // Compact catalog lines for Gemini (cap at 220 most relevant/diverse bottles if huge)
    const catalogLines = available.slice(0, 240).map(w => {
      const win = (w.drinkFrom || w.drinkTo) ? `beva:${w.drinkFrom || '?'}-${w.drinkTo || '?'}` : '';
      return `ID:${w.id} | ${w.name} (${w.vintage}) | ${w.category}/${w.type} | ${w.country} ${w.region} | ${w.producer} | ${w.bottleType} | disp:${w.stock} | ${win}`;
    }).join('\n');

    const prompt = `Sei il Master Sommelier privato di questa cantina di altissimo livello. Anno attuale: ${currentYear}.
Richiesta del proprietario: "${userPrompt}"
${locationName ? `Cantina scelta: ${locationName}` : 'Tutte le cantine'}

Ecco l'elenco ESATTO delle bottiglie REALMENTE disponibili in cantina adesso (puoi scegliere SOLO ID presenti in questa lista!):
${catalogLines}

Scegli le 3 MIGLIORI bottiglie dalla lista sopra (se ci sono meno di 3 bottiglie, scegli quelle disponibili).
Dai priorità a vini nel loro momento ideale di beva (o "da bere presto") quando pertinente.
Rispondi ESCLUSIVAMENTE in JSON valido con questa struttura:
{
  "sommelierIntro": "Breve frase calda e raffinata da sommelier (max 2 frasi)",
  "recommendations": [
    {
      "wineId": 12345,
      "badge": "Scelta Top" oppure "Alternativa Raffinata" oppure "Sorpresa da Sommelier",
      "reason": "Spiegazione chiara in italiano (2-3 frasi) sul perché si abbina benissimo e stato di maturazione",
      "servingTemp": "es. 16-18 °C",
      "openingAdvice": "es. Stappare 1 ora prima / Servire subito fresco in calice ampio"
    }
  ]
}`;

    let parsed = null;
    for (const model of GEMINI_MODELS) {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 16000);
      try {
        const res = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            signal: ctrl.signal,
            body: JSON.stringify({
              contents: [{ parts: [{ text: prompt }] }],
              generationConfig: { temperature: 0.35, responseMimeType: 'application/json' },
            }),
          }
        );
        clearTimeout(timer);
        if (!res.ok) continue;
        const data = await res.json();
        const txt = data?.candidates?.[0]?.content?.parts?.map(p => p.text).filter(Boolean).join('') || '';
        parsed = extractJson(txt);
        if (parsed && Array.isArray(parsed.recommendations)) break;
      } catch {
        clearTimeout(timer);
      }
    }

    if (!parsed || !Array.isArray(parsed.recommendations)) {
      return NextResponse.json({ error: 'Il Sommelier IA non ha risposto in tempo. Riprova tra qualche secondo.' }, { status: 502 });
    }

    const availMap = new Map(available.map(w => [w.id, w]));
    const enriched = parsed.recommendations
      .map(rec => {
        const w = availMap.get(Number(rec.wineId));
        if (!w) return null;
        return {
          ...rec,
          wine: w,
        };
      })
      .filter(Boolean);

    return NextResponse.json({
      sommelierIntro: parsed.sommelierIntro || 'Ecco le mie migliori proposte dalla tua cantina:',
      recommendations: enriched,
      checkedCount: available.length,
    });
  } catch (err) {
    console.error('Sommelier AI error:', err);
    return NextResponse.json({ error: 'Errore interno del Sommelier IA' }, { status: 500 });
  }
}
