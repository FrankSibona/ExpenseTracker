import { useMemo, useState } from 'react';
import { StyleSheet, Text, View, Pressable, ScrollView, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../theme/theme';
import { useExpenses } from '../context/ExpensesContext';
import { getCategoryTheme } from '../data/categories';
import ExpenseItem from '../components/ExpenseItem';
import AppBackground from '../components/AppBackground';
import BalboLogo from '../components/BalboLogo';

export default function HomeScreen({ navigation }) {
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
                heroShadow
            ),
        [colors, isDark, spacing, radii, typography, shadow, heroShadow]
    );

    const { expenses, categories, removeExpense } = useExpenses();
    const [showAllCategories, setShowAllCategories] = useState(false);
    const [hideAmounts, setHideAmounts] = useState(false);
    const listaGastos = expenses || [];

    const { totalHistorico, totalMesActual, totalMesAnterior, cantidadMesActual, recientes, breakdown } = useMemo(() => {
        const now = new Date();
        const currentMonth = now.getMonth();
        const currentYear = now.getFullYear();
        const prevMonthDate = new Date(currentYear, currentMonth - 1, 1);
        const prevMonth = prevMonthDate.getMonth();
        const prevYear = prevMonthDate.getFullYear();

        let total = 0;
        let mes = 0;
        let mesAnterior = 0;
        let countMesActual = 0;
        const sumsByCat = {};
        const monthSumsByCat = {};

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
                    countMesActual += 1;
                    monthSumsByCat[catName] = (monthSumsByCat[catName] || 0) + amount;
                } else if (d.getMonth() === prevMonth && d.getFullYear() === prevYear) {
                    mesAnterior += amount;
                }
            }
        }

        const rawEntries = Object.entries(monthSumsByCat)
            .filter(([, value]) => value > 0)
            .sort((a, b) => b[1] - a[1]);

        // Método de restos mayores para que los porcentajes siempre sumen exactamente 100%
        const exactItems = rawEntries.map(([name, value], index) => {
            const exact = mes > 0 ? (value / mes) * 100 : 0;
            const floor = Math.floor(exact);
            const catDef = (categories || []).find((c) => c.name === name);
            const limit = Number(catDef?.monthlyLimit || 0);
            const isOverLimit = limit > 0 && (monthSumsByCat[name] || 0) > limit;
            return {
                index,
                name,
                amount: value,
                percent: floor,
                remainder: exact - floor,
                isOverLimit,
                theme: getCategoryTheme(name, isDark, categories),
            };
        });

        let remaining = mes > 0 ? 100 - exactItems.reduce((acc, i) => acc + i.percent, 0) : 0;
        const byRemainder = [...exactItems].sort((a, b) => b.remainder - a.remainder);
        for (let i = 0; i < remaining && i < byRemainder.length; i++) {
            byRemainder[i].percent += 1;
        }

        const sortedBreakdown = exactItems;

        return {
            totalHistorico: total,
            totalMesActual: mes,
            totalMesAnterior: mesAnterior,
            cantidadMesActual: countMesActual,
            recientes: listaGastos.slice(0, 3),
            breakdown: sortedBreakdown,
        };
    }, [listaGastos, isDark, categories]);

    const { currentMonthLabel, prevMonthLabel } = useMemo(() => {
        const now = new Date();
        const prevMonthDate = new Date(now.getFullYear(), now.getMonth() - 1, 1);
        return {
            currentMonthLabel: now.toLocaleDateString('es-AR', { month: 'long' }).toLowerCase(),
            prevMonthLabel: prevMonthDate.toLocaleDateString('es-AR', { month: 'long' }).toLowerCase(),
        };
    }, []);

    return (
        <AppBackground>
            <SafeAreaView edges={['top']} style={styles.screen}>
                <ScrollView
                    style={styles.screen}
                    contentContainerStyle={styles.container}
                    showsVerticalScrollIndicator={false}
                >
                <View style={styles.header}>
                    <View style={styles.brandRow}>
                        <BalboLogo size={32} showBackground />
                        <Text style={styles.title}>Balbo Tracker</Text>
                    </View>
                </View>

                {/* Tarjeta principal de Total acumulado */}
                <View style={styles.heroCard}>
                    <View pointerEvents="none" style={styles.heroWatermark}>
                        <BalboLogo size={140} showBackground={false} />
                    </View>
                    <View style={styles.heroTopRow}>
                        <Text style={styles.heroLabel}>Gastos de {currentMonthLabel}</Text>
                        <Pressable
                            onPress={() => setHideAmounts((prev) => !prev)}
                            hitSlop={10}
                            accessibilityRole="button"
                            accessibilityLabel={hideAmounts ? 'Mostrar montos' : 'Ocultar montos'}
                        >
                            <Ionicons
                                name={hideAmounts ? 'eye-off-outline' : 'eye-outline'}
                                size={20}
                                color={colors.onHeroMuted}
                            />
                        </Pressable>
                    </View>
                    <Text
                        style={styles.heroAmount}
                        numberOfLines={1}
                        adjustsFontSizeToFit
                        minimumFontScale={0.65}
                    >
                        {hideAmounts ? '$ ••••••' : `$${totalMesActual.toLocaleString('es-AR')}`}
                    </Text>
                </View>

                {/* Métricas rápidas */}
                <View style={styles.statsGrid}>
                    <View style={styles.statCard}>
                        <View style={styles.statHeaderRow}>
                            <View style={[styles.statIconBadge, { backgroundColor: colors.primarySoft }]}>
                                <Ionicons name="calendar-outline" size={14} color={colors.primary} />
                            </View>
                            <Text style={styles.statLabel} numberOfLines={1}>
                                En {prevMonthLabel}
                            </Text>
                        </View>
                        <Text style={styles.statValue} numberOfLines={1}>
                            {hideAmounts ? '$ •••••' : `$${totalMesAnterior.toLocaleString('es-AR')}`}
                        </Text>
                    </View>

                    <View style={styles.statCard}>
                        <View style={styles.statHeaderRow}>
                            <View style={[styles.statIconBadge, { backgroundColor: colors.primarySoft }]}>
                                <Ionicons name="layers-outline" size={14} color={colors.primary} />
                            </View>
                            <Text style={styles.statLabel}>Movimientos</Text>
                        </View>
                        <Text style={styles.statValue}>
                            {cantidadMesActual}{' '}
                            <Text style={styles.statUnit}>
                                {cantidadMesActual === 1 ? 'gasto' : 'gastos'}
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
                                            flex: Math.max(item.amount / totalMesActual, 0.04),
                                            backgroundColor: item.theme.border,
                                        },
                                    ]}
                                />
                            ))}
                        </View>

                        <View style={styles.legendList}>
                            {(showAllCategories ? breakdown : breakdown.slice(0, 4)).map((item) => (
                                <Pressable
                                    key={item.name}
                                    style={({ pressed }) => [
                                        styles.legendRow,
                                        pressed && { opacity: 0.7 },
                                    ]}
                                    onPress={() =>
                                        navigation.navigate('Gastos', {
                                            initialCategory: item.name,
                                        })
                                    }
                                    accessibilityRole="button"
                                    accessibilityLabel={`Ver gastos de ${item.name}`}
                                >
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
                                        {item.isOverLimit ? (
                                            <Ionicons
                                                name="alert-circle"
                                                size={14}
                                                color={colors.danger}
                                            />
                                        ) : null}
                                    </View>
                                    <View style={styles.legendRight}>
                                        <Text style={styles.legendPercent}>{item.percent}%</Text>
                                        <Text style={styles.legendAmount}>
                                            {hideAmounts
                                                ? '$ ••••'
                                                : `$${item.amount.toLocaleString('es-AR')}`}
                                        </Text>
                                    </View>
                                </Pressable>
                            ))}
                        </View>

                        {breakdown.length > 4 ? (
                            <Pressable
                                style={({ pressed }) => [
                                    styles.expandButton,
                                    pressed && { opacity: 0.7 },
                                ]}
                                onPress={() => {
                                    setShowAllCategories((prev) => !prev);
                                }}
                                hitSlop={8}
                                accessibilityRole="button"
                            >
                                <Text style={styles.expandButtonText}>
                                    {showAllCategories
                                        ? 'Ver menos'
                                        : `Ver todas (${breakdown.length})`}
                                </Text>
                                <Ionicons
                                    name={showAllCategories ? 'chevron-up' : 'chevron-down'}
                                    size={15}
                                    color={colors.primary}
                                />
                            </Pressable>
                        ) : null}
                    </View>
                ) : null}

                {/* Últimos movimientos */}
                <View style={styles.recentSection}>
                    <View style={styles.sectionHeader}>
                        <Text style={styles.sectionTitle}>Últimos movimientos</Text>
                        {recientes.length > 0 ? (
                            <Pressable
                                onPress={() => navigation.navigate('Gastos')}
                                hitSlop={8}
                                accessibilityRole="button"
                                accessibilityLabel="Ver todos los gastos"
                            >
                                <Text style={styles.sectionLink}>Ver todos</Text>
                            </Pressable>
                        ) : null}
                    </View>

                    {recientes.length === 0 ? (
                        <View style={styles.emptyCard}>
                            <View style={styles.emptyIconBadge}>
                                <Ionicons name="receipt-outline" size={22} color={colors.primary} />
                            </View>
                            <Text style={styles.emptyTitle}>Sin gastos registrados</Text>
                            <Text style={styles.emptySubtitle}>
                                Tocá el botón “+” en el centro para cargar tu primer gasto.
                            </Text>
                        </View>
                    ) : (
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
                                    hideAmount={hideAmounts}
                                    showDivider={idx < recientes.length - 1}
                                    onPress={() =>
                                        navigation.navigate('ExpenseDetail', { id: item.id })
                                    }
                                    onSwipeEdit={() =>
                                        navigation.navigate('NewExpenseModal', {
                                            expenseId: item.id,
                                        })
                                    }
                                    onSwipeDelete={() =>
                                        Alert.alert(
                                            'Eliminar gasto',
                                            `¿Querés eliminar "${item.title || item.descripcion || 'este gasto'}"?`,
                                            [
                                                { text: 'Cancelar', style: 'cancel' },
                                                {
                                                    text: 'Eliminar',
                                                    style: 'destructive',
                                                    onPress: () => removeExpense(item.id),
                                                },
                                            ]
                                        )
                                    }
                                />
                            ))}
                        </View>
                    )}
                </View>
                </ScrollView>
            </SafeAreaView>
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
    heroShadow
) =>
    StyleSheet.create({
        screen: {
            flex: 1,
        },
        container: {
            flexGrow: 1,
            paddingHorizontal: spacing.xl,
            paddingTop: 16,
            paddingBottom: 124,
        },
        header: {
            marginBottom: spacing.lg,
        },
        brandRow: {
            flexDirection: 'row',
            alignItems: 'center',
            gap: 11,
        },
        title: {
            ...typography.h1,
            color: colors.text,
        },
        heroCard: {
            width: '100%',
            backgroundColor: colors.hero,
            borderRadius: radii.xl,
            paddingHorizontal: spacing.xl,
            paddingVertical: 24,
            marginBottom: spacing.md,
            overflow: 'hidden',
            position: 'relative',
            ...heroShadow,
        },
        heroWatermark: {
            position: 'absolute',
            right: 3,
            bottom: -30,
            opacity: 0.10,
            transform: [{ rotate: '-18deg' }],
        },
        heroTopRow: {
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 8,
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
            padding: 18,
            marginBottom: spacing.xl,
            overflow: 'hidden',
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
        expandButton: {
            marginTop: 12,
            paddingTop: 10,
            borderTopWidth: 1,
            borderTopColor: colors.divider,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 4,
        },
        expandButtonText: {
            fontSize: 13,
            fontWeight: '600',
            color: colors.primary,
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
            overflow: 'hidden',
            ...shadow,
        },
        emptyCard: {
            backgroundColor: colors.card,
            borderRadius: radii.lg,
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
