// Utilidades para formatear y parsear montos de dinero en formato argentino (es-AR)

// Formatea un texto mientras el usuario escribe: puntos de miles y coma decimal (máx. 2 decimales)
export function formatLiveAmount(rawText) {
    if (!rawText) return '';

    // Quita puntos previos y deja solo dígitos y coma
    const cleaned = String(rawText).replace(/\./g, '').replace(/[^0-9,]/g, '');
    if (!cleaned) return '';

    const commaIndex = cleaned.indexOf(','); // busca si hay separador decimal
    let intPart = commaIndex >= 0 ? cleaned.slice(0, commaIndex) : cleaned; // parte entera
    const decPart =
        commaIndex >= 0 ? cleaned.slice(commaIndex + 1).replace(/,/g, '').slice(0, 2) : null; // hasta 2 decimales

    // Evita ceros a la izquierda innecesarios (ej: 007 -> 7), pero permite "0" o "0,5"
    if (intPart.length > 1) {
        intPart = intPart.replace(/^0+/, '') || '0';
    } else if (intPart === '' && decPart !== null) {
        intPart = '0';
    }

    // Agrega puntos de miles cada 3 dígitos
    const formattedInt = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    return decPart !== null ? `${formattedInt},${decPart}` : formattedInt;
}

// Convierte un texto formateado ("15.420,50") a número JS (15420.5)
export function parseFormattedAmount(formattedText) {
    if (!formattedText) return NaN;
    const normalized = String(formattedText).replace(/\./g, '').replace(',', '.').trim();
    return parseFloat(normalized);
}

// Convierte un número guardado (15420.5) a texto listo para mostrar en un TextInput ("15.420,5")
export function numberToFormattedInput(value) {
    const num = Number(value);
    if (!Number.isFinite(num) || num <= 0) return '';
    const fixed = Number.isInteger(num) ? String(num) : num.toFixed(2).replace(/\.?0+$/, '');
    return formatLiveAmount(fixed.replace('.', ','));
}

// Formatea un monto con símbolo "$" (o devuelve la máscara si está activo el modo privacidad)
export function formatCurrency(amount, hideAmount = false, mask = '$ ••••') {
    if (hideAmount) return mask;
    return `$${Number(amount || 0).toLocaleString('es-AR')}`;
}
