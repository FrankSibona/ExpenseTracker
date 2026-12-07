import { CATEGORIES as DEFAULT_CATEGORIES } from '../data/categories';

const GEMINI_API_KEY = process.env.EXPO_PUBLIC_GEMINI_API_KEY;
const GEMINI_ENDPOINT =
  'https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent';

export function isReceiptAiConfigured() {
  return Boolean(GEMINI_API_KEY && GEMINI_API_KEY.trim());
}

/**
 * Envía la imagen del comprobante en Base64 a Gemini y extrae comercio, monto,
 * categoría (usando las categorías personalizadas activas del usuario) y notas.
 */
export async function extractReceiptData(base64Image, customCategoryNames = null) {
  if (!isReceiptAiConfigured()) {
    throw new Error('Falta configurar EXPO_PUBLIC_GEMINI_API_KEY en el archivo .env.');
  }

  if (!base64Image) {
    throw new Error('No se pudo obtener la imagen para analizar.');
  }

  const validCategories =
    Array.isArray(customCategoryNames) && customCategoryNames.length > 0
      ? customCategoryNames
      : DEFAULT_CATEGORIES.map((c) => c.name);

  const prompt = `Analizá esta imagen de un ticket, factura o comprobante de pago y devolvé únicamente un objeto JSON con estas claves exactas:
- "title": string con el nombre del comercio o concepto principal (máximo 40 caracteres, o "" si no se distingue).
- "amount": número decimal positivo con el monto TOTAL final pagado (por ejemplo 15420.50, sin símbolo de moneda ni separadores de miles, o null si no se distingue). No confundas con CUIT, teléfono, subtotal ni vuelto.
- "category": exactamente una de estas opciones según el rubro del comercio o los productos: ${JSON.stringify(validCategories)}.
- "date": string con la fecha de emisión del comprobante en formato exacto "YYYY-MM-DD" (o null si no se distingue con claridad).
- "notes": string breve opcional con resumen corto de ítems (máximo 80 caracteres, o "").`;

  const response = await fetch(GEMINI_ENDPOINT, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-goog-api-key': GEMINI_API_KEY.trim(),
    },
    body: JSON.stringify({
      contents: [
        {
          parts: [
            {
              inline_data: {
                mimeType: 'image/jpeg',
                data: base64Image,
              },
            },
            { text: prompt },
          ],
        },
      ],
      generationConfig: {
        responseMimeType: 'application/json',
        temperature: 0.1,
      },
    }),
  });

  const payload = await response.json();

  if (!response.ok) {
    throw new Error(payload?.error?.message || 'Error al analizar el comprobante con IA.');
  }

  const rawText = payload?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!rawText) {
    throw new Error('La IA no devolvió datos legibles para este comprobante.');
  }

  const cleanedJson = rawText
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '');
  const parsed = JSON.parse(cleanedJson);
  const parsedAmount = Number(parsed.amount);

  let parsedDate = null;
  if (typeof parsed.date === 'string') {
    const m = parsed.date.trim().match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (m) {
      const y = Number(m[1]);
      const mo = Number(m[2]) - 1;
      const d = Number(m[3]);
      const candidate = new Date(y, mo, d, 12, 0, 0);
      const endOfToday = new Date();
      endOfToday.setHours(23, 59, 59, 999);
      if (
        candidate.getFullYear() === y &&
        candidate.getMonth() === mo &&
        candidate.getDate() === d &&
        candidate.getTime() <= endOfToday.getTime()
      ) {
        parsedDate = candidate.toISOString();
      }
    }
  }

  return {
    title: typeof parsed.title === 'string' ? parsed.title.trim() : '',
    amount: Number.isFinite(parsedAmount) && parsedAmount > 0 ? parsedAmount : null,
    category: validCategories.includes(parsed.category) ? parsed.category : null,
    date: parsedDate,
    notes: typeof parsed.notes === 'string' ? parsed.notes.trim() : '',
  };
}
