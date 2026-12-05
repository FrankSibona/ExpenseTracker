import React, { useMemo, useState } from 'react';
import { StyleSheet, Text, View, Pressable, ScrollView, LayoutAnimation, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../theme/theme';
import { useExpenses } from '../context/ExpensesContext';
import AppBackground from '../components/AppBackground';
import ExpenseItem from '../components/ExpenseItem';

function formatMonthTitle(year, monthIndex) {
    const d = new Date(year, monthIndex, 1);
    const label = d.toLocaleDateString('es-AR', { month: 'long', year: 'numeric' });
    return label.charAt(0).toUpperCase() + label.slice(1);
}

export default function MonthsScreen({ navigation }) {
    const { colors, spacing, radii, typography, shadow } = useTheme();
    const styles = useMemo(
        () => createStyles(colors, spacing, radii, typography, shadow),
        [colors, spacing, radii, typography, shadow]
    );

    const { expenses, removeExpense } = useExpenses();
    const listaGastos = expenses || [];

    const monthGroups = useMemo(() => {
        const groupsMap = new Map();

        for (const item of listaGastos) {
            const dateStr = item.createdAt || item.fecha;
            const d = dateStr ? new Date(dateStr) : new Date();
            const safeDate = Number.isNaN(d.getTime()) ? new Date() : d;

            const year = safeDate.getFullYear();
            const month = safeDate.getMonth();
            const key = `${year}-${String(month + 1).padStart(2, '0')}`;

            if (!groupsMap.has(key)) {
                groupsMap.set(key, {
                    key,
                    year,
                    month,
                    title: formatMonthTitle(year, month),
                    total: 0,
                    items: [],
                });
            }

            const group = groupsMap.get(key);
            group.total += Number(item.amount ?? item.monto ?? 0);
            group.items.push(item);
        }

        return Array.from(groupsMap.values()).sort((a, b) => {
            if (a.year !== b.year) return b.year - a.year;
            return b.month - a.month;
        });
    }, [listaGastos]);

    // Por defecto dejamos expandido el mes más reciente si existe
    const [expandedKey, setExpandedKey] = useState(null);
    const activeExpandedKey =
        expandedKey === null ? monthGroups[0]?.key || null : expandedKey;

    const toggleMonth = (key) => {
        LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
        setExpandedKey((prev) => {
            const current = prev === null ? monthGroups[0]?.key || null : prev;
            return current === key ? '' : key;
        });
    };

    return (
        <AppBackground>
            <SafeAreaView edges={['top']} style={styles.screen}>
                <ScrollView
                    style={styles.screen}
                    contentContainerStyle={styles.container}
                    showsVerticalScrollIndicator={false}
                >
                <View style={styles.header}>
                    <Text style={styles.title}>Meses</Text>
                </View>

                {monthGroups.length === 0 ? (
                    <View style={styles.emptyCard}>
                        <View style={styles.emptyIconBadge}>
                            <Ionicons name="calendar-outline" size={24} color={colors.primary} />
                        </View>
                        <Text style={styles.emptyTitle}>Sin historial mensual</Text>
                        <Text style={styles.emptySubtitle}>
                            Cuando registres tus primeros gastos, acá vas a poder revisar cada mes
                            por separado.
                        </Text>
                    </View>
                ) : (
                    <View style={styles.monthsList}>
                        {monthGroups.map((group) => {
                            const isExpanded = activeExpandedKey === group.key;
                            return (
                                <View key={group.key} style={styles.monthCard}>
                                    <Pressable
                                        onPress={() => toggleMonth(group.key)}
                                        accessibilityRole="button"
                                        accessibilityState={{ expanded: isExpanded }}
                                        style={({ pressed }) => [
                                            styles.monthHeader,
                                            pressed && styles.monthHeaderPressed,
                                        ]}
                                    >
                                        <View style={styles.monthLeft}>
                                            <View style={styles.monthIconBadge}>
                                                <Ionicons
                                                    name="calendar-outline"
                                                    size={18}
                                                    color={colors.primary}
                                                />
                                            </View>
                                            <View>
                                                <Text style={styles.monthTitle}>{group.title}</Text>
                                                <Text style={styles.monthCount}>
                                                    {group.items.length}{' '}
                                                    {group.items.length === 1
                                                        ? 'gasto'
                                                        : 'gastos'}
                                                </Text>
                                            </View>
                                        </View>

                                        <View style={styles.monthRight}>
                                            <Text style={styles.monthTotal}>
                                                ${group.total.toLocaleString('es-AR')}
                                            </Text>
                                            <Ionicons
                                                name={
                                                    isExpanded ? 'chevron-up' : 'chevron-down'
                                                }
                                                size={18}
                                                color={colors.textMuted}
                                            />
                                        </View>
                                    </Pressable>

                                    {isExpanded ? (
                                        <View style={styles.itemsContainer}>
                                            {group.items.map((item, idx) => (
                                                <ExpenseItem
                                                    key={String(item.id)}
                                                    title={item.title || item.descripcion}
                                                    amount={item.amount ?? item.monto}
                                                    category={item.category || item.categoria}
                                                    createdAt={item.createdAt || item.fecha}
                                                    receiptUrl={item.receiptUrl}
                                                    hasPendingWrites={item.hasPendingWrites}
                                                    grouped
                                                    showDivider={idx < group.items.length - 1}
                                                    onPress={() =>
                                                        navigation.navigate('ExpenseDetail', {
                                                            id: item.id,
                                                        })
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
                                    ) : null}
                                </View>
                            );
                        })}
                    </View>
                )}
                </ScrollView>
            </SafeAreaView>
        </AppBackground>
    );
}

const createStyles = (colors, spacing, radii, typography, shadow) =>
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
        title: {
            ...typography.h1,
            color: colors.text,
            marginBottom: 3,
        },
        monthsList: {
            gap: spacing.md,
        },
        monthCard: {
            backgroundColor: colors.card,
            borderRadius: radii.lg,
            overflow: 'hidden',
            ...shadow,
        },
        monthHeader: {
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            paddingVertical: 16,
            paddingHorizontal: spacing.lg,
        },
        monthHeaderPressed: {
            backgroundColor: colors.surfaceAlt,
        },
        monthLeft: {
            flexDirection: 'row',
            alignItems: 'center',
            gap: 12,
            flex: 1,
            marginRight: 10,
        },
        monthIconBadge: {
            width: 38,
            height: 38,
            borderRadius: 11,
            backgroundColor: colors.primarySoft,
            alignItems: 'center',
            justifyContent: 'center',
        },
        monthTitle: {
            fontSize: 15,
            fontWeight: '600',
            color: colors.text,
            marginBottom: 2,
        },
        monthCount: {
            fontSize: 12,
            color: colors.textMuted,
        },
        monthRight: {
            flexDirection: 'row',
            alignItems: 'center',
            gap: 8,
        },
        monthTotal: {
            fontSize: 16,
            fontWeight: '700',
            color: colors.text,
            fontVariant: ['tabular-nums'],
        },
        itemsContainer: {
            borderTopWidth: 1,
            borderTopColor: colors.divider,
        },
        emptyCard: {
            backgroundColor: colors.card,
            borderRadius: radii.lg,
            paddingVertical: 32,
            paddingHorizontal: spacing.xl,
            alignItems: 'center',
            ...shadow,
        },
        emptyIconBadge: {
            width: 48,
            height: 48,
            borderRadius: radii.md,
            backgroundColor: colors.primarySoft,
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: 12,
        },
        emptyTitle: {
            fontSize: 16,
            fontWeight: '600',
            color: colors.text,
            marginBottom: 6,
        },
        emptySubtitle: {
            fontSize: 13,
            color: colors.textMuted,
            textAlign: 'center',
            lineHeight: 19,
        },
    });
