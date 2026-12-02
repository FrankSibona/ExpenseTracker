import { useMemo } from 'react';
import { useExpenses } from '../context/ExpensesContext';

/**
 * Paletas de color de la app. Todas las pantallas leen sus colores de acá
 * (a través de useTheme) para que el Modo Oscuro funcione en toda la app.
 */
export const lightColors = {
    background: '#f8fafc',
    card: '#ffffff',
    surfaceAlt: '#f1f5f9',
    text: '#0f172a',
    textSecondary: '#475569',
    textMuted: '#64748b',
    textFaint: '#94a3b8',
    placeholder: '#94a3b8',
    border: '#e2e8f0',
    borderStrong: '#cbd5e1',
    divider: '#f1f5f9',
    primary: '#1e293b',
    onPrimary: '#ffffff',
    hero: '#1e293b',
    header: '#1e293b',
    tabActive: '#1e293b',
    tabInactive: '#94a3b8',
    expense: '#e11d48',
    success: '#059669',
    warning: '#d97706',
    warningText: '#b45309',
    warningBg: '#fef3c7',
    warningBorder: '#fcd34d',
    danger: '#dc2626',
    dangerBg: '#fee2e2',
    dangerBorder: '#fca5a5',
};

export const darkColors = {
    background: '#0b1220',
    card: '#151f32',
    surfaceAlt: '#1e293b',
    text: '#f1f5f9',
    textSecondary: '#cbd5e1',
    textMuted: '#94a3b8',
    textFaint: '#64748b',
    placeholder: '#64748b',
    border: '#243247',
    borderStrong: '#334155',
    divider: '#243247',
    primary: '#3b82f6',
    onPrimary: '#ffffff',
    hero: '#1e293b',
    header: '#0f172a',
    tabActive: '#60a5fa',
    tabInactive: '#64748b',
    expense: '#fb7185',
    success: '#34d399',
    warning: '#fbbf24',
    warningText: '#fbbf24',
    warningBg: '#3a2a0c',
    warningBorder: '#92400e',
    danger: '#f87171',
    dangerBg: '#3a1a1f',
    dangerBorder: '#7f1d1d',
};

export function useTheme() {
    const { settings } = useExpenses();
    const isDark = Boolean(settings?.darkMode);

    return useMemo(
        () => ({ isDark, colors: isDark ? darkColors : lightColors }),
        [isDark]
    );
}
