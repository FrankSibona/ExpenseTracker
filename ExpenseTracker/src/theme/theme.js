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

export const lightShadow = {
    shadowColor: '#1E293B',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.05,
    shadowRadius: 16,
    elevation: 2,
};

export const heroShadow = {
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.14,
    shadowRadius: 20,
    elevation: 5,
};

export const lightColors = {
    background: '#d0d7dd',
    card: '#f8f8fa',
    surfaceAlt: '#EEF3F7',

    text: '#1E2227',
    textSecondary: '#434C56',
    textMuted: '#64707D',
    textFaint: '#8A96A3',
    placeholder: '#8A96A3',

    // Bordes refinados sin efecto "alambre negro"
    border: '#DCE5F0',
    borderSolid: '#DCE5F0',
    borderSubtle: '#E6EDF5',
    borderStrong: '#C8D5E3',
    divider: '#EDF2F7',

    // Marca azul acero + carbón tech de la presentación
    primary: '#1E74C0',
    primaryPressed: '#175D9B',
    primarySoft: '#DFEEF8',
    onPrimary: '#f8f8fa',

    darkAction: '#363d49ff',
    darkActionPressed: '#23272fff',

    // Degradado de la presentación
    bgGradient: ['#9cc0e06c', '#cadfdb87', '#E2DBD0', '#d0d7dd'],

    chipGradientStart: '#A4D1E8',
    chipGradientEnd: '#D6EAE3',

    // Tarjeta protagonista oscura (Slide 2)
    hero: '#363d49ff',
    heroBorder: '#383E47',
    heroDot: '#6CB8D0',
    onHero: '#f8f8fa',
    onHeroMuted: '#AEB7C2',

    header: '#E8EEF3',
    tabBar: '#f8f8fa',
    tabActive: '#23272E',
    tabInactive: '#7A8694',

    expense: '#1E2227',
    success: '#1E7E5A',
    successBg: '#E6F5EE',
    warning: '#B45309',
    warningText: '#92400E',
    warningBg: '#FEF3C7',
    warningBorder: '#FCD34D',
    danger: '#C93B3B',
    dangerBg: '#FDECEC',
    dangerBorder: '#F5C2C2',
};

export const darkColors = {
    background: '#111418',
    card: '#1A1F26',
    surfaceAlt: '#242B35',

    text: '#F1F5F9',
    textSecondary: '#CBD5E1',
    textMuted: '#94A3B8',
    textFaint: '#64748B',
    placeholder: '#64748B',

    border: '#2B3340',
    borderSolid: '#2B3340',
    borderSubtle: '#232A35',
    borderStrong: '#3B4657',
    divider: '#242C37',

    primary: '#73A7E0',
    primaryPressed: '#5C91CC',
    primarySoft: 'rgba(115, 167, 224, 0.16)',
    onPrimary: '#0F141A',

    darkAction: '#73A7E0',
    darkActionPressed: '#5C91CC',

    bgGradient: ['#192C42', '#1A3038', '#1B2B2A', '#22211E', '#111418'],

    chipGradientStart: '#2B4666',
    chipGradientEnd: '#21354D',

    hero: '#202731',
    heroBorder: '#333E4D',
    heroDot: '#A2CFFE',
    onHero: '#F8FAFC',
    onHeroMuted: '#94A3B8',

    header: '#111418',
    tabBar: '#1A1F26',
    tabActive: '#A2CFFE',
    tabInactive: '#7C899B',

    expense: '#F1F5F9',
    success: '#4ADE80',
    successBg: 'rgba(74, 222, 128, 0.14)',
    warning: '#FBBF24',
    warningText: '#FBBF24',
    warningBg: 'rgba(251, 191, 36, 0.14)',
    warningBorder: '#784E14',
    danger: '#F87171',
    dangerBg: 'rgba(248, 113, 113, 0.14)',
    dangerBorder: '#6E262A',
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
            shadow: isDark ? {} : lightShadow,
            heroShadow: isDark ? {} : heroShadow,
        }),
        [isDark]
    );
}
