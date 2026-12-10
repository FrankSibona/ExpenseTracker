// guarda toda la infor de las categorias como iconos, colores, nombres, etc.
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
        key: 'orange',
        label: 'Naranja',
        color: '#F97316',
        lightBg: 'rgba(249, 115, 22, 0.12)',
        lightText: '#F97316',
        darkBg: 'rgba(249, 115, 22, 0.18)',
        darkText: '#FB923C',
    },
    {
        key: 'emerald',
        label: 'Esmeralda',
        color: '#10B981',
        lightBg: 'rgba(16, 185, 129, 0.12)',
        lightText: '#10B981',
        darkBg: 'rgba(16, 185, 129, 0.18)',
        darkText: '#34D399',
    },
    {
        key: 'violet',
        label: 'Violeta',
        color: '#7C3AED',
        lightBg: 'rgba(124, 58, 237, 0.12)',
        lightText: '#7C3AED',
        darkBg: 'rgba(124, 58, 237, 0.18)',
        darkText: '#A78BFA',
    },
    {
        key: 'blue',
        label: 'Azul',
        color: '#2563EB',
        lightBg: 'rgba(37, 99, 235, 0.12)',
        lightText: '#2563EB',
        darkBg: 'rgba(37, 99, 235, 0.18)',
        darkText: '#60A5FA',
    },
    {
        key: 'crimson',
        label: 'Frambuesa',
        color: '#E11D48',
        lightBg: 'rgba(225, 29, 72, 0.12)',
        lightText: '#E11D48',
        darkBg: 'rgba(225, 29, 72, 0.18)',
        darkText: '#FB7185',
    },
    {
        key: 'indigo',
        label: 'Índigo',
        color: '#4F46E5',
        lightBg: 'rgba(79, 70, 229, 0.12)',
        lightText: '#4F46E5',
        darkBg: 'rgba(79, 70, 229, 0.18)',
        darkText: '#818CF8',
    },
    {
        key: 'teal',
        label: 'Turquesa',
        color: '#0D9488',
        lightBg: 'rgba(13, 148, 136, 0.12)',
        lightText: '#0D9488',
        darkBg: 'rgba(13, 148, 136, 0.18)',
        darkText: '#2DD4BF',
    },
    {
        key: 'slate',
        label: 'Gris azulado',
        color: '#64748B',
        lightBg: 'rgba(100, 116, 139, 0.12)',
        lightText: '#64748B',
        darkBg: 'rgba(100, 116, 139, 0.18)',
        darkText: '#94A3B8',
    },
];

// diccionario para los gastos viejos guardados
const LEGACY_PRESET_MAP = {
    coral: 'orange',
    peach: 'orange',
    butter: 'orange',
    sky: 'blue',
    steel: 'blue',
    rose: 'crimson',
    cream: 'crimson',
    sage: 'emerald',
    lavender: 'violet',
    burgundy: 'violet',
    ochre: 'indigo',
    sand: 'slate',
    mist: 'slate',
};

// cada categoria base tendra su propio color por defecto
const BASE_ID_DEFAULT_PRESET = {
    alimentacion: 'orange',
    salud: 'emerald',
    entretenimiento: 'violet',
    transporte: 'blue',
    servicios: 'crimson',
    otros: 'slate',
};

// funcion para que cada categoria tenga su color, no importa si es viejo, nuevo, etc.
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

// funcion para crear categorias
export function buildCategoryObject({ // recibe todos los datos
    id, 
    name,
    icon = 'pricetag-outline',
    presetKey,
    monthlyLimit = null,
}) {
    // Resuelve la clave de color válida y busca su paleta completa
    const resolvedKey = resolvePresetKey(presetKey, id);
    const preset =
        CATEGORY_PRESETS.find((p) => p.key === resolvedKey) || CATEGORY_PRESETS[0];
    // Convierte el límite mensual a número para validarlo
    const parsedLimit = Number(monthlyLimit);

    // devuelve la categoria lista para usar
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
        presetKey: 'orange',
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
        presetKey: 'blue',
    }),
    buildCategoryObject({
        id: 'servicios',
        name: 'Servicios',
        icon: 'flash-outline',
        presetKey: 'crimson',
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

// categoria por defecto para gastos viejos
const FALLBACK_CATEGORY = {
    icon: 'ellipsis-horizontal-circle-outline',
    color: '#64748B',
    lightBg: 'rgba(100, 116, 139, 0.12)',
    lightText: '#64748B',
    darkBg: 'rgba(100, 116, 139, 0.18)',
    darkText: '#94A3B8',
};

//Alias para gastos viejos
const CATEGORY_ALIASES = {
    Comida: 'Alimentación',
};

// funcion para obtener el color de la categoria
export function getCategoryTheme(name, isDark = false, customCategories = null) {
    const normalizedName = CATEGORY_ALIASES[name] || name; // normaliza el nombre de la categoria
    const sourceList = // si hay categorias personalizadas, las usa, si no, usa las categorias por defecto
        Array.isArray(customCategories) && customCategories.length > 0
            ? customCategories
            : CATEGORIES;

    const found = // busca la categoria en la lista personalizada, si no la encuentra, la busca en las categorias por defecto, si no la encuentra, usa la categoria por defecto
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
