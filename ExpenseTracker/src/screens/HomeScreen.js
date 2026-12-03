import React, { useMemo } from 'react';
import { StyleSheet, Text, View, Pressable, ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../theme/theme';
import { useExpenses } from '../context/ExpensesContext';
import { getCategoryTheme } from '../data/categories';
import ExpenseItem from '../components/ExpenseItem';
import AppBackground from '../components/AppBackground';
import FloatingAddButton from '../components/FloatingAddButton';

export default function HomeScreen({ navigation }) {
    const insets = useSafeAreaInsets();
    const { colors, isDark, spacing, radii, typography, shadow, heroShadow } = useTheme();
    const styles = useMemo(
        () =>
            createStyles(
                colors,
                isDark,
                spacing,
                radii,
                typography,
                shadow,
                heroShadow,
                insets.top
            ),
        [colors, isDark, spacing, radii, typography, shadow, heroShadow, insets.top]
    );

    const { expenses, categories } = useExpenses();
    const listaGastos = expenses || [];

    const { totalHistorico, totalMesActual, recientes, breakdown } = useMemo(() => {
        const now = new Date();
        const currentMonth = now.getMonth();
        const currentYear = now.getFullYear();

        let total = 0;
        let mes = 0;
        const sumsByCat = {};

        for (const item of listaGastos) {
            const amount = Number(item.amount ?? item.monto ?? 0);
            total += amount;

            const catName = item.category || item.categoria || 'Otros';
            sumsByCat[catName] = (sumsByCat[catName] || 0) + amount;

            const dateStr = item.createdAt || item.fecha;
            if (dateStr) {
                const d = new Date(dateStr);
                if (d.getMonth() === currentMonth && d.getFullYear() === currentYear) {
                    mes += amount;
                }
            }
        }

        const sortedBreakdown = Object.entries(sumsByCat)
            .filter(([, value]) => value > 0)
            .sort((a, b) => b[1] - a[1])
            .map(([name, value]) => ({
                name,
                amount: value,
                percent: total > 0 ? Math.round((value / total) * 100) : 0,
                theme: getCategoryTheme(name, isDark, categories),
            }));

        return {
            totalHistorico: total,
            totalMesActual: mes,
            recientes: listaGastos.slice(0, 3),
            breakdown: sortedBreakdown,
        };
    }, [listaGastos, isDark, categories]);

    const currentMonthLabel = useMemo(() => {
        return new Date().toLocaleDateString('es-AR', { month: 'long' });
    }, []);

    return (
        <AppBackground>
            <ScrollView
                style={styles.screen}
                contentContainerStyle={styles.container}
                showsVerticalScrollIndicator={false}
            >
                <View style={styles.header}>
                    <Text style={styles.title}>ExpenseTracker</Text>
                </View>

                {/* Tarjeta principal oscura estilo Slide 2 */}
                <View style={styles.heroCard}>
                    <View style={styles.heroTopRow}>
                        <Text style={styles.heroLabel}>Total acumulado</Text>
                        <View style={styles.heroAccentDot} />
                    </View>
                    <Text style={styles.heroAmount}>
                        ${totalHistorico.toLocaleString('es-AR')}
                    </Text>
                </View>

                {/* Métricas rápidas */}
                <View style={styles.statsGrid}>
                    <View style={styles.statCard}>
                        <View style={styles.statHeaderRow}>
                            <View style={styles.statIconBadge}>
                                <Ionicons name="calendar-outline" size={14} color={colors.primary} />
                            </View>
                            <Text style={styles.statLabel} numberOfLines={1}>
                                En {currentMonthLabel}
                            </Text>
                        </View>
                        <Text style={styles.statValue} numberOfLines={1}>
                            ${totalMesActual.toLocaleString('es-AR')}
                        </Text>
                    </View>

                    <View style={styles.statCard}>
                        <View style={styles.statHeaderRow}>
                            <View style={styles.statIconBadge}>
                                <Ionicons name="layers-outline" size={14} color={colors.primary} />
                            </View>
                            <Text style={styles.statLabel}>Movimientos</Text>
                        </View>
                        <Text style={styles.statValue}>
                            {listaGastos.length}{' '}
                            <Text style={styles.statUnit}>
                                {listaGastos.length === 1 ? 'gasto' : 'gastos'}
                            </Text>
                        </Text>
                    </View>
                </View>

                {/* Barra de proporción por categoría */}
                {breakdown.length > 0 ? (
                    <View style={styles.breakdownCard}>
                        <View style={styles.breakdownHeader}>
                            <Text style={styles.breakdownTitle}>Distribución por categoría</Text>
                            <Pressable
                                onPress={() => navigation.navigate('ManageCategories')}
                                hitSlop={8}
                                accessibilityRole="button"
                            >
                                <Text style={styles.sectionLink}>Categorías</Text>
                            </Pressable>
                        </View>

                        <View style={styles.progressBar}>
                            {breakdown.map((item) => (
                                <View
                                    key={item.name}
                                    style={[
                                        styles.progressSegment,
                                        {
                                            flex: Math.max(item.amount / totalHistorico, 0.04),
                                            backgroundColor: item.theme.border,
                                        },
                                    ]}
                                />
                            ))}
                        </View>

                        <View style={styles.legendList}>
                            {breakdown.slice(0, 4).map((item) => (
                                <View key={item.name} style={styles.legendRow}>
                                    <View style={styles.legendLeft}>
                                        <View
                                            style={[
                                                styles.legendDot,
                                                { backgroundColor: item.theme.border },
                                            ]}
                                        />
                                        <Text style={styles.legendName} numberOfLines={1}>
                                            {item.name}
                                        </Text>
                                    </View>
                                    <View style={styles.legendRight}>
                                        <Text style={styles.legendPercent}>{item.percent}%</Text>
                                        <Text style={styles.legendAmount}>
                                            ${item.amount.toLocaleString('es-AR')}
                                        </Text>
                                    </View>
                                </View>
                            ))}
                        </View>
                    </View>
                ) : null}

                {/* Últimos movimientos */}
                <View style={styles.recentSection}>
                    <View style={styles.sectionHeader}>
                        <Text style={styles.sectionTitle}>Últimos movimientos</Text>
                    </View>

                    {recientes.length === 0 ? (
                        <View style={styles.emptyCard}>
                            <View style={styles.emptyIconBadge}>
                                <Ionicons name="receipt-outline" size={22} color={colors.primary} />
                            </View>
                            <Text style={styles.emptyTitle}>Sin gastos registrados</Text>
                            <Text style={styles.emptySubtitle}>
                                Tocá el botón “+” abajo a la derecha para cargar tu primer gasto.
                            </Text>
                        </View>
                    ) : (
                        <>
                            <View style={styles.groupedContainer}>
                                {recientes.map((item, idx) => (
                                    <ExpenseItem
                                        key={String(item.id)}
                                        title={item.title || item.descripcion}
                                        amount={item.amount ?? item.monto}
                                        category={item.category || item.categoria}
                                        createdAt={item.createdAt || item.fecha}
                                        receiptUrl={item.receiptUrl}
                                        hasPendingWrites={item.hasPendingWrites}
                                        grouped
                                        showDivider={idx < recientes.length - 1}
                                        onPress={() =>
                                            navigation.navigate('ExpenseDetail', { id: item.id })
                                        }
                                    />
                                ))}
                            </View>

                            <Pressable
                                style={({ pressed }) => [
                                    styles.glassButton,
                                    pressed && styles.glassButtonPressed,
                                ]}
                                onPress={() => navigation.navigate('Gastos')}
                                accessibilityRole="button"
                                accessibilityLabel="Ver listado completo de gastos"
                            >
                                <Text style={styles.glassButtonText}>Ver listado completo</Text>
                                <Ionicons name="arrow-forward" size={16} color={colors.text} />
                            </Pressable>
                        </>
                    )}
                </View>
            </ScrollView>

            <FloatingAddButton onPress={() => navigation.navigate('NewExpenseModal')} />
        </AppBackground>
    );
}

const createStyles = (
    colors,
    isDark,
    spacing,
    radii,
    typography,
    shadow,
    heroShadow,
    topInset
) =>
    StyleSheet.create({
        screen: {
            flex: 1,
        },
        container: {
            flexGrow: 1,
            paddingHorizontal: spacing.xl,
            paddingTop: Math.max(topInset + 16, 36),
            paddingBottom: 96,
        },
        header: {
            marginBottom: spacing.lg,
        },
        title: {
            ...typography.h1,
            color: colors.text,
            marginBottom: 3,
        },
        subtitle: {
            fontSize: 14,
            color: colors.textMuted,
        },
        heroCard: {
            width: '100%',
            backgroundColor: colors.hero,
            borderRadius: radii.xl,
            borderWidth: 1,
            borderColor: colors.heroBorder,
            paddingHorizontal: spacing.xl,
            paddingVertical: 24,
            marginBottom: spacing.md,
            ...heroShadow,
        },
        heroTopRow: {
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 8,
        },
        heroAccentDot: {
            width: 11,
            height: 11,
            borderRadius: 6,
            backgroundColor: colors.heroDot,
        },
        heroLabel: {
            fontSize: 13,
            fontWeight: '500',
            color: colors.onHeroMuted,
        },
        heroAmount: {
            fontSize: 36,
            fontWeight: '700',
            color: colors.onHero,
            letterSpacing: -0.9,
            fontVariant: ['tabular-nums'],
        },
        statsGrid: {
            flexDirection: 'row',
            gap: spacing.md,
            marginBottom: spacing.lg,
        },
        statCard: {
            flex: 1,
            backgroundColor: colors.card,
            borderRadius: radii.lg,
            borderWidth: 1,
            borderColor: colors.borderSolid,
            padding: 16,
            justifyContent: 'space-between',
            minHeight: 90,
            ...shadow,
        },
        statHeaderRow: {
            flexDirection: 'row',
            alignItems: 'center',
            gap: 8,
            marginBottom: 10,
        },
        statIconBadge: {
            width: 26,
            height: 26,
            borderRadius: 8,
            backgroundColor: colors.primarySoft,
            alignItems: 'center',
            justifyContent: 'center',
        },
        statLabel: {
            fontSize: 12,
            fontWeight: '500',
            color: colors.textMuted,
            textTransform: 'capitalize',
            flexShrink: 1,
        },
        statValue: {
            fontSize: 19,
            fontWeight: '700',
            color: colors.text,
            fontVariant: ['tabular-nums'],
            letterSpacing: -0.3,
        },
        statUnit: {
            fontSize: 13,
            fontWeight: '500',
            color: colors.textMuted,
        },
        breakdownCard: {
            backgroundColor: colors.card,
            borderRadius: radii.lg,
            borderWidth: 1,
            borderColor: colors.borderSolid,
            padding: 18,
            marginBottom: spacing.xl,
            ...shadow,
        },
        breakdownHeader: {
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 12,
        },
        breakdownTitle: {
            fontSize: 14,
            fontWeight: '600',
            color: colors.text,
        },
        progressBar: {
            height: 9,
            borderRadius: 5,
            backgroundColor: colors.surfaceAlt,
            flexDirection: 'row',
            overflow: 'hidden',
            gap: 2,
            marginBottom: 14,
        },
        progressSegment: {
            height: '100%',
            borderRadius: 4,
        },
        legendList: {
            gap: 8,
        },
        legendRow: {
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
        },
        legendLeft: {
            flexDirection: 'row',
            alignItems: 'center',
            gap: 8,
            flex: 1,
            marginRight: 8,
        },
        legendDot: {
            width: 8,
            height: 8,
            borderRadius: 4,
        },
        legendName: {
            fontSize: 13,
            fontWeight: '500',
            color: colors.textSecondary,
        },
        legendRight: {
            flexDirection: 'row',
            alignItems: 'center',
            gap: 10,
        },
        legendPercent: {
            fontSize: 12,
            fontWeight: '600',
            color: colors.textMuted,
            fontVariant: ['tabular-nums'],
        },
        legendAmount: {
            fontSize: 13,
            fontWeight: '700',
            color: colors.text,
            fontVariant: ['tabular-nums'],
            minWidth: 68,
            textAlign: 'right',
        },
        recentSection: {
            flex: 1,
        },
        sectionHeader: {
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: spacing.md,
        },
        sectionTitle: {
            fontSize: 16,
            fontWeight: '600',
            color: colors.text,
            letterSpacing: -0.2,
        },
        sectionLink: {
            fontSize: 13,
            fontWeight: '600',
            color: colors.primary,
        },
        groupedContainer: {
            backgroundColor: colors.card,
            borderRadius: radii.lg,
            borderWidth: 1,
            borderColor: colors.borderSolid,
            overflow: 'hidden',
            ...shadow,
        },
        glassButton: {
            marginTop: 14,
            minHeight: 48,
            backgroundColor: isDark ? 'rgba(255, 255, 255, 0.07)' : 'rgba(255, 255, 255, 0.58)',
            borderWidth: 1,
            borderColor: isDark ? 'rgba(255, 255, 255, 0.14)' : 'rgba(255, 255, 255, 0.92)',
            borderRadius: radii.pill,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            paddingHorizontal: spacing.lg,
            gap: 6,
            ...shadow,
        },
        glassButtonPressed: {
            backgroundColor: isDark ? 'rgba(255, 255, 255, 0.14)' : 'rgba(255, 255, 255, 0.82)',
        },
        glassButtonText: {
            color: colors.text,
            fontSize: 14,
            fontWeight: '600',
        },
        emptyCard: {
            backgroundColor: colors.card,
            borderRadius: radii.lg,
            borderWidth: 1,
            borderColor: colors.borderSolid,
            paddingVertical: 28,
            paddingHorizontal: spacing.xl,
            alignItems: 'center',
            ...shadow,
        },
        emptyIconBadge: {
            width: 44,
            height: 44,
            borderRadius: radii.md,
            backgroundColor: colors.primarySoft,
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: 12,
        },
        emptyTitle: {
            fontSize: 15,
            fontWeight: '600',
            color: colors.text,
            marginBottom: 4,
        },
        emptySubtitle: {
            fontSize: 13,
            color: colors.textMuted,
            textAlign: 'center',
            lineHeight: 19,
        },
    });
