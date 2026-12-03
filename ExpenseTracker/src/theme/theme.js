import { useMemo } from 'react';
import { useExpenses } from '../context/ExpensesContext';

export const spacing = {
    xs: 4,
    sm: 8,
    md: 12,
    lg: 16,
    xl: 24,
    xxl: 32,
};

export const radii = {
    sm: 10,
    md: 14,
    lg: 20,
    xl: 24,
    pill: 999,
};

export const typography = {
    h1: {
        fontSize: 28,
        fontWeight: '700',
        letterSpacing: -0.6,
    },
    h2: {
        fontSize: 20,
        fontWeight: '600',
        letterSpacing: -0.3,
    },
    body: {
        fontSize: 15,
        fontWeight: '400',
        lineHeight: 22,
    },
};

// Superficies limpias con bordes finos de 1px
export const flatSurface = {};

/**
 * Paleta monocromática sobria basada en azul navy:
 * - Fondo liso: #F3F5F8
 * - Tarjetas: #FFFFFF con borde 1px solid #E2E8F0
 * - Navy principal: #1B2A4A (hero, botón +, títulos y montos)
 * - Navy acento apagado: #415A77 (links, tab activa, switches activos)
 * - Navy muy suave: #E0E7F1 (filtro activo en Gastos e íconos en Ajustes)
 * - Textos secundarios: #64748B
 */
export const lightColors = {
    background: '#F3F5F8',
    card: '#FFFFFF',
    surfaceAlt: '#EAEEF4',

    text: '#1B2A4A',
    textSecondary: '#475569',
    textMuted: '#64748B',
    textFaint: '#94A3B8',
    placeholder: '#94A3B8',

    borderSubtle: '#E2E8F0',
    borderStrong: '#CBD5E1',
    divider: '#F1F5F9',

    // Navy acento apagado (#415A77) para links, switches e íconos de apoyo
    primary: '#415A77',
    primarySoft: '#E0E7F1',
    onPrimary: '#FFFFFF',

    // Navy principal (#1B2A4A) para el botón flotante + y acciones principales
    darkAction: '#1B2A4A',
    darkActionPressed: '#131F38',

    // Filtro activo en Gastos (#E0E7F1 con texto #1B2A4A)
    filterActiveBg: '#E0E7F1',
    filterActiveText: '#1B2A4A',

    // Tarjeta de Total acumulado en navy principal (#1B2A4A)
    hero: '#1B2A4A',
    onHero: '#FFFFFF',
    onHeroMuted: '#9EB2CC',

    header: '#F3F5F8',
    tabBar: '#FFFFFF',
    tabActive: '#415A77',
    tabInactive: '#64748B',

    success: '#10B981',
    warning: '#415A77',
    warningBg: '#E0E7F1',
    danger: '#DC2626',
    dangerBg: '#FEF2F2',
};

export const darkColors = {
    background: '#0D1526',
    card: '#152036',
    surfaceAlt: '#1E2D4A',

    text: '#F1F5F9',
    textSecondary: '#CBD5E1',
    textMuted: '#94A3B8',
    textFaint: '#64748B',
    placeholder: '#64748B',

    borderSubtle: '#1E2D4A',
    borderStrong: '#33476B',
    divider: '#1E2D4A',

    primary: '#9EB2CC',
    primarySoft: 'rgba(158, 178, 204, 0.16)',
    onPrimary: '#FFFFFF',

    darkAction: '#415A77',
    darkActionPressed: '#33475E',

    filterActiveBg: 'rgba(158, 178, 204, 0.2)',
    filterActiveText: '#E0E7F1',

    hero: '#1B2A4A',
    onHero: '#FFFFFF',
    onHeroMuted: '#9EB2CC',

    header: '#0D1526',
    tabBar: '#152036',
    tabActive: '#9EB2CC',
    tabInactive: '#64748B',

    success: '#34D399',
    warning: '#9EB2CC',
    warningBg: 'rgba(158, 178, 204, 0.16)',
    danger: '#F87171',
    dangerBg: 'rgba(248, 113, 113, 0.14)',
};

export function useTheme() {
    const { settings } = useExpenses();
    const isDark = Boolean(settings?.darkMode);

    return useMemo(
        () => ({
            isDark,
            colors: isDark ? darkColors : lightColors,
            spacing,
            radii,
            typography,
            shadow: flatSurface,
            heroShadow: flatSurface,
        }),
        [isDark]
    );
}
