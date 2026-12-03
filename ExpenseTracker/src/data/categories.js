/**
 * categories.js
 * Catálogo base, presets armónicos de color, íconos seleccionables
 * y resolvedor de estilos para categorías dinámicas (CRUD).
 */

export const CATEGORY_ICONS = [
    'restaurant-outline',
    'car-outline',
    'flash-outline',
    'medkit-outline',
    'film-outline',
    'cart-outline',
    'home-outline',
    'cafe-outline',
    'airplane-outline',
    'school-outline',
    'paw-outline',
    'gift-outline',
    'barbell-outline',
    'shirt-outline',
];

export const CATEGORY_PRESETS = [
    {
        key: 'steel',
        label: 'Acero',
        color: '#2E6299',
        lightBg: '#E1EEFB',
        lightText: '#234E7A',
        darkBg: 'rgba(162, 207, 254, 0.16)',
        darkText: '#A2CFFE',
    },
    {
        key: 'sky',
        label: 'Cielo',
        color: '#0284C7',
        lightBg: '#DFF2FC',
        lightText: '#0369A1',
        darkBg: 'rgba(125, 211, 252, 0.16)',
        darkText: '#7DD3FC',
    },
    {
        key: 'indigo',
        label: 'Índigo',
        color: '#525899',
        lightBg: '#E8EAF8',
        lightText: '#3E437A',
        darkBg: 'rgba(165, 180, 252, 0.16)',
        darkText: '#A5B4FC',
    },
    {
        key: 'emerald',
        label: 'Salvia',
        color: '#2D7A68',
        lightBg: '#E0F3EE',
        lightText: '#1F5F50',
        darkBg: 'rgba(110, 231, 183, 0.15)',
        darkText: '#6EE7B7',
    },
    {
        key: 'violet',
        label: 'Lavanda',
        color: '#6E5287',
        lightBg: '#EFE8F6',
        lightText: '#553B6B',
        darkBg: 'rgba(216, 180, 254, 0.16)',
        darkText: '#D8B4FE',
    },
    {
        key: 'amber',
        label: 'Ámbar',
        color: '#B4691E',
        lightBg: '#FBF0E1',
        lightText: '#8C4F14',
        darkBg: 'rgba(251, 191, 36, 0.15)',
        darkText: '#FCD34D',
    },
    {
        key: 'rose',
        label: 'Coral',
        color: '#B84A62',
        lightBg: '#F9E8EC',
        lightText: '#913549',
        darkBg: 'rgba(251, 113, 133, 0.16)',
        darkText: '#FDA4AF',
    },
    {
        key: 'slate',
        label: 'Pizarra',
        color: '#475569',
        lightBg: '#E6ECF2',
        lightText: '#334155',
        darkBg: 'rgba(148, 163, 184, 0.18)',
        darkText: '#CBD5E1',
    },
];

export function buildCategoryObject({ id, name, icon = 'pricetag-outline', presetKey = 'steel' }) {
    const preset =
        CATEGORY_PRESETS.find((p) => p.key === presetKey) || CATEGORY_PRESETS[0];

    return {
        id: id || `cat_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        name: String(name || '').trim(),
        icon,
        presetKey: preset.key,
        color: preset.color,
        lightBg: preset.lightBg,
        lightText: preset.lightText,
        darkBg: preset.darkBg,
        darkText: preset.darkText,
    };
}

export const CATEGORIES = [
    buildCategoryObject({
        id: 'alimentacion',
        name: 'Alimentación',
        icon: 'restaurant-outline',
        presetKey: 'steel',
    }),
    buildCategoryObject({
        id: 'transporte',
        name: 'Transporte',
        icon: 'car-outline',
        presetKey: 'sky',
    }),
    buildCategoryObject({
        id: 'servicios',
        name: 'Servicios',
        icon: 'flash-outline',
        presetKey: 'indigo',
    }),
    buildCategoryObject({
        id: 'salud',
        name: 'Salud',
        icon: 'medkit-outline',
        presetKey: 'emerald',
    }),
    buildCategoryObject({
        id: 'entretenimiento',
        name: 'Entretenimiento',
        icon: 'film-outline',
        presetKey: 'violet',
    }),
];

const FALLBACK_CATEGORY = {
    icon: 'pricetag-outline',
    color: '#475569',
    lightBg: '#E6EEF6',
    lightText: '#334155',
    darkBg: 'rgba(162, 207, 254, 0.14)',
    darkText: '#CBD5E1',
};

const CATEGORY_ALIASES = {
    Comida: 'Alimentación',
};

export function getCategoryTheme(name, isDark = false, customCategories = null) {
    const normalizedName = CATEGORY_ALIASES[name] || name;
    const sourceList = Array.isArray(customCategories) && customCategories.length > 0
        ? customCategories
        : CATEGORIES;

    const found =
        sourceList.find((cat) => cat.name === normalizedName) ||
        CATEGORIES.find((cat) => cat.name === normalizedName) ||
        FALLBACK_CATEGORY;

    const preset = found.presetKey
        ? CATEGORY_PRESETS.find((p) => p.key === found.presetKey)
        : null;

    const resolved = preset || found;

    return {
        icon: found.icon || FALLBACK_CATEGORY.icon,
        border: resolved.color || FALLBACK_CATEGORY.color,
        bg: isDark ? resolved.darkBg : resolved.lightBg,
        text: isDark ? resolved.darkText : resolved.lightText,
    };
}
