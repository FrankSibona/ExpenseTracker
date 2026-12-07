/**
 * Formatea un texto numérico estilo Mercado Pago (es-AR):
 * - Separador de miles con punto (.)
 * - Separador decimal con coma (,) y hasta 2 decimales
 */
export function formatLiveAmount(rawText) {
    if (!rawText) return '';

    // Quitamos puntos de miles previos y dejamos solo dígitos y coma
    const cleaned = String(rawText).replace(/\./g, '').replace(/[^0-9,]/g, '');
    if (!cleaned) return '';

    const commaIndex = cleaned.indexOf(',');
    let intPart = commaIndex >= 0 ? cleaned.slice(0, commaIndex) : cleaned;
    const decPart =
        commaIndex >= 0 ? cleaned.slice(commaIndex + 1).replace(/,/g, '').slice(0, 2) : null;

    // Evitar ceros a la izquierda innecesarios (ej: 007 -> 7, pero permitir "0" o "0,5")
    if (intPart.length > 1) {
        intPart = intPart.replace(/^0+/, '') || '0';
    } else if (intPart === '' && decPart !== null) {
        intPart = '0';
    }

    const formattedInt = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    return decPart !== null ? `${formattedInt},${decPart}` : formattedInt;
}

export function parseFormattedAmount(formattedText) {
    if (!formattedText) return NaN;
    const normalized = String(formattedText).replace(/\./g, '').replace(',', '.').trim();
    return parseFloat(normalized);
}

export function numberToFormattedInput(value) {
    const num = Number(value);
    if (!Number.isFinite(num) || num <= 0) return '';
    const fixed = Number.isInteger(num) ? String(num) : num.toFixed(2).replace(/\.?0+$/, '');
    return formatLiveAmount(fixed.replace('.', ','));
}

export function formatCurrency(amount, hideAmount = false, mask = '$ ••••') {
    if (hideAmount) return mask;
    return `$${Number(amount || 0).toLocaleString('es-AR')}`;
}
