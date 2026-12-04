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

export const flatSurface = {};

/**
 * Paleta bordó editorial nítida:
 * - Modo claro: fondo neutro #F7F6F7, tarjetas #FFFFFF, bordó profundo #4A192C,
 *   bordó acento #8A3B58, acento suave #F5EBF0, textos #1F1B1D / #6E6A6C.
 * - Modo oscuro: fondo #141012, tarjetas #211A1E, tarjeta de saldo #3D1525, acentos #D48CA5.
 */
export const lightColors = {
    background: '#F7F6F7',
    card: '#FFFFFF',
    surfaceAlt: '#EFECEF',

    text: '#1F1B1D',
    textSecondary: '#4A4447',
    textMuted: '#6E6A6C',
    textFaint: '#9C9699',
    placeholder: '#9C9699',

    borderSubtle: '#EAE7E9',
    borderStrong: '#D6D0D3',
    divider: '#F3F0F2',

    // Bordó acento (#8A3B58) para links, switches activos e íconos de resumen/Ajustes
    primary: '#8A3B58',
    primarySoft: '#F5EBF0',
    onPrimary: '#FFFFFF',

    // Bordó principal (#4A192C) para el botón flotante + y acciones principales
    darkAction: '#4A192C',
    darkActionPressed: '#381221',

    // Pastilla del filtro activo en Gastos (#F5EBF0 con texto #4A192C)
    filterActiveBg: '#F5EBF0',
    filterActiveText: '#4A192C',

    // Tarjeta de Total acumulado
    hero: '#4A192C',
    onHero: '#FFFFFF',
    onHeroMuted: '#E8C5D0',

    header: '#F7F6F7',
    tabBar: '#FFFFFF',
    tabActive: '#8A3B58',
    tabInactive: '#6E6A6C',

    success: '#10B981',
    warning: '#8A3B58',
    warningBg: '#F5EBF0',
    danger: '#E11D48',
    dangerBg: '#FFF1F2',
};

export const darkColors = {
    background: '#141012',
    card: '#211A1E',
    surfaceAlt: '#2D2328',

    text: '#F8F5F6',
    textSecondary: '#D8CFD3',
    textMuted: '#9E9297',
    textFaint: '#73686D',
    placeholder: '#73686D',

    borderSubtle: '#2E2429',
    borderStrong: '#45363D',
    divider: '#2B2226',

    primary: '#D48CA5',
    primarySoft: 'rgba(212, 140, 165, 0.16)',
    onPrimary: '#FFFFFF',

    darkAction: '#8A3B58',
    darkActionPressed: '#6E2D45',

    filterActiveBg: 'rgba(212, 140, 165, 0.22)',
    filterActiveText: '#F5EBF0',

    hero: '#3D1525',
    onHero: '#FFFFFF',
    onHeroMuted: '#E8C5D0',

    header: '#141012',
    tabBar: '#211A1E',
    tabActive: '#D48CA5',
    tabInactive: '#9E9297',

    success: '#34D399',
    warning: '#D48CA5',
    warningBg: 'rgba(212, 140, 165, 0.16)',
    danger: '#FB7185',
    dangerBg: 'rgba(225, 29, 72, 0.16)',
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
