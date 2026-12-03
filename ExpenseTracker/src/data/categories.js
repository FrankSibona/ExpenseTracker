/**
 * categories.js
 * Paleta limpia, fresca y con vida para diferenciar cada categoría de un vistazo
 * sobre fondos pastel muy claritos que armonizan con la paleta navy (#F3F5F8 / #1B2A4A).
 */

export const CATEGORY_ICONS = [
    'restaurant-outline',
    'car-outline',
    'flash-outline',
    'medkit-outline',
    'film-outline',
    'ellipsis-horizontal-circle-outline',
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
        key: 'coral',
        label: 'Coral suave',
        color: '#F56A47',
        lightBg: '#FFF1EC',
        lightText: '#F56A47',
        darkBg: 'rgba(245, 106, 71, 0.18)',
        darkText: '#FB9274',
    },
    {
        key: 'emerald',
        label: 'Esmeralda',
        color: '#10B981',
        lightBg: '#E6FAF2',
        lightText: '#10B981',
        darkBg: 'rgba(16, 185, 129, 0.18)',
        darkText: '#34D399',
    },
    {
        key: 'violet',
        label: 'Violeta',
        color: '#8B5CF6',
        lightBg: '#F3EEFF',
        lightText: '#8B5CF6',
        darkBg: 'rgba(139, 92, 246, 0.18)',
        darkText: '#A78BFA',
    },
    {
        key: 'sky',
        label: 'Celeste',
        color: '#0EA5E9',
        lightBg: '#E6F4FE',
        lightText: '#0EA5E9',
        darkBg: 'rgba(14, 165, 233, 0.18)',
        darkText: '#38BDF8',
    },
    {
        key: 'rose',
        label: 'Rosa',
        color: '#EC4899',
        lightBg: '#FCEEF6',
        lightText: '#EC4899',
        darkBg: 'rgba(236, 72, 153, 0.18)',
        darkText: '#F472B6',
    },
    {
        key: 'indigo',
        label: 'Índigo',
        color: '#6366F1',
        lightBg: '#EEF2FF',
        lightText: '#6366F1',
        darkBg: 'rgba(99, 102, 241, 0.18)',
        darkText: '#818CF8',
    },
    {
        key: 'teal',
        label: 'Turquesa',
        color: '#14B8A6',
        lightBg: '#E6FAF8',
        lightText: '#14B8A6',
        darkBg: 'rgba(20, 184, 166, 0.18)',
        darkText: '#2DD4BF',
    },
    {
        key: 'slate',
        label: 'Pizarra',
        color: '#64748B',
        lightBg: '#EEF2F8',
        lightText: '#64748B',
        darkBg: 'rgba(148, 163, 184, 0.18)',
        darkText: '#94A3B8',
    },
];

// Compatibilidad con claves guardadas en versiones previas de AsyncStorage
const LEGACY_PRESET_MAP = {
    peach: 'coral',
    butter: 'coral',
    steel: 'sky',
    sage: 'emerald',
    lavender: 'violet',
    burgundy: 'violet',
    cream: 'rose',
    ochre: 'indigo',
    sand: 'slate',
    mist: 'slate',
};

const BASE_ID_DEFAULT_PRESET = {
    alimentacion: 'coral',
    salud: 'emerald',
    entretenimiento: 'violet',
    transporte: 'sky',
    servicios: 'rose',
    otros: 'slate',
};

export function resolvePresetKey(presetKey, id) {
    if (presetKey && CATEGORY_PRESETS.some((p) => p.key === presetKey)) {
        return presetKey;
    }
    if (id && BASE_ID_DEFAULT_PRESET[id]) {
        return BASE_ID_DEFAULT_PRESET[id];
    }
    if (presetKey && LEGACY_PRESET_MAP[presetKey]) {
        return LEGACY_PRESET_MAP[presetKey];
    }
    return 'slate';
}

export function buildCategoryObject({
    id,
    name,
    icon = 'pricetag-outline',
    presetKey,
    monthlyLimit = null,
}) {
    const resolvedKey = resolvePresetKey(presetKey, id);
    const preset =
        CATEGORY_PRESETS.find((p) => p.key === resolvedKey) || CATEGORY_PRESETS[0];
    const parsedLimit = Number(monthlyLimit);

    return {
        id: id || `cat_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        name: String(name || '').trim(),
        icon,
        presetKey: preset.key,
        monthlyLimit: Number.isFinite(parsedLimit) && parsedLimit > 0 ? parsedLimit : null,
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
        presetKey: 'coral',
    }),
    buildCategoryObject({
        id: 'salud',
        name: 'Salud',
        icon: 'medkit-outline',
        presetKey: 'emerald',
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
        presetKey: 'rose',
    }),
    buildCategoryObject({
        id: 'entretenimiento',
        name: 'Entretenimiento',
        icon: 'film-outline',
        presetKey: 'violet',
    }),
    buildCategoryObject({
        id: 'otros',
        name: 'Otros',
        icon: 'ellipsis-horizontal-circle-outline',
        presetKey: 'slate',
    }),
];

const FALLBACK_CATEGORY = {
    icon: 'ellipsis-horizontal-circle-outline',
    color: '#64748B',
    lightBg: '#EEF2F8',
    lightText: '#64748B',
    darkBg: 'rgba(148, 163, 184, 0.18)',
    darkText: '#94A3B8',
};

const CATEGORY_ALIASES = {
    Comida: 'Alimentación',
};

export function getCategoryTheme(name, isDark = false, customCategories = null) {
    const normalizedName = CATEGORY_ALIASES[name] || name;
    const sourceList =
        Array.isArray(customCategories) && customCategories.length > 0
            ? customCategories
            : CATEGORIES;

    const found =
        sourceList.find((cat) => cat.name === normalizedName) ||
        CATEGORIES.find((cat) => cat.name === normalizedName) ||
        FALLBACK_CATEGORY;

    const resolvedKey = resolvePresetKey(found.presetKey, found.id);
    const preset = CATEGORY_PRESETS.find((p) => p.key === resolvedKey) || found;

    return {
        icon: found.icon || FALLBACK_CATEGORY.icon,
        // border se usa en la barra y puntitos de "Distribución por categoría"
        border: preset.color || FALLBACK_CATEGORY.color,
        // bg y text se usan en el cuadradito e ícono de cada gasto
        bg: isDark ? preset.darkBg : preset.lightBg,
        text: isDark ? preset.darkText : preset.lightText,
    };
}
