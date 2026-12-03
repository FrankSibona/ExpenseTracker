import React, { useMemo, useState } from 'react';
import { StyleSheet, Text, View, Pressable, ScrollView, TextInput } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../theme/theme';
import ExpenseItem from '../components/ExpenseItem';
import AppBackground from '../components/AppBackground';
import FloatingAddButton from '../components/FloatingAddButton';
import { useExpenses } from '../context/ExpensesContext';

export default function ExpensesScreen({ navigation }) {
    const insets = useSafeAreaInsets();
    const { colors, isDark, spacing, radii, typography, shadow } = useTheme();
    const styles = useMemo(
        () => createStyles(colors, isDark, spacing, radii, typography, shadow, insets.top),
        [colors, isDark, spacing, radii, typography, shadow, insets.top]
    );

    const { expenses, categories } = useExpenses();
    const [selectedCategory, setSelectedCategory] = useState('Todos');
    const [searchQuery, setSearchQuery] = useState('');

    const listaGastos = expenses || [];

    const filteredExpenses = useMemo(() => {
        const cleanQuery = searchQuery.trim().toLowerCase();

        return listaGastos.filter((item) => {
            const cat = item.category || item.categoria || '';
            const matchesCategory =
                selectedCategory === 'Todos' ||
                cat === selectedCategory ||
                (selectedCategory === 'Alimentación' && cat === 'Comida');

            if (!matchesCategory) return false;
            if (!cleanQuery) return true;

            const title = String(item.title || item.descripcion || '').toLowerCase();
            const notes = String(item.notes || item.notas || '').toLowerCase();
            return (
                title.includes(cleanQuery) ||
                notes.includes(cleanQuery) ||
                cat.toLowerCase().includes(cleanQuery)
            );
        });
    }, [listaGastos, selectedCategory, searchQuery]);

    const totalMostrado = useMemo(
        () =>
            filteredExpenses.reduce(
                (acc, curr) => acc + Number(curr.amount ?? curr.monto ?? 0),
                0
            ),
        [filteredExpenses]
    );

    const filterOptions = useMemo(
        () => ['Todos', ...(categories || []).map((c) => c.name)],
        [categories]
    );

    const hasActiveFilter = selectedCategory !== 'Todos' || searchQuery.trim().length > 0;

    return (
        <AppBackground style={styles.container}>
            <View style={styles.paddedHeaderArea}>
                <View style={styles.headerRow}>
                    <View>
                        <Text style={styles.title}>Gastos</Text>
                    </View>
                </View>

                {/* Buscador rápido */}
                {listaGastos.length > 0 ? (
                    <View style={styles.searchWrapper}>
                        <Ionicons name="search-outline" size={18} color={colors.textMuted} />
                        <TextInput
                            style={styles.searchInput}
                            placeholder="Buscar por comercio, nota o categoría..."
                            placeholderTextColor={colors.placeholder}
                            value={searchQuery}
                            onChangeText={setSearchQuery}
                            returnKeyType="search"
                            accessibilityLabel="Buscar gastos"
                        />
                        {searchQuery.length > 0 ? (
                            <Pressable
                                onPress={() => setSearchQuery('')}
                                hitSlop={8}
                                accessibilityRole="button"
                                accessibilityLabel="Limpiar búsqueda"
                            >
                                <Ionicons
                                    name="close-circle"
                                    size={18}
                                    color={colors.textMuted}
                                />
                            </Pressable>
                        ) : null}
                    </View>
                ) : null}
            </View>

            {/* Filtros estilo pill + atajo directo para editar categorías */}
            {listaGastos.length > 0 ? (
                <View style={styles.filtersWrapper}>
                    <ScrollView
                        horizontal
                        showsHorizontalScrollIndicator={false}
                        contentContainerStyle={styles.filtersRow}
                    >
                        {filterOptions.map((option) => {
                            const active = selectedCategory === option;
                            if (active) {
                                return (
                                    <Pressable
                                        key={option}
                                        onPress={() => setSelectedCategory(option)}
                                        accessibilityRole="button"
                                        accessibilityState={{ selected: true }}
                                    >
                                        <LinearGradient
                                            colors={[
                                                colors.chipGradientStart,
                                                colors.chipGradientEnd,
                                            ]}
                                            start={{ x: 0, y: 0 }}
                                            end={{ x: 1, y: 1 }}
                                            style={[styles.filterChip, styles.filterChipActive]}
                                        >
                                            <Text style={styles.filterChipTextActive}>
                                                {option}
                                            </Text>
                                        </LinearGradient>
                                    </Pressable>
                                );
                            }
                            return (
                                <Pressable
                                    key={option}
                                    onPress={() => setSelectedCategory(option)}
                                    accessibilityRole="button"
                                    accessibilityState={{ selected: false }}
                                    style={styles.filterChip}
                                >
                                    <Text style={styles.filterChipText}>{option}</Text>
                                </Pressable>
                            );
                        })}

                        {/* Atajo contextual al final de los filtros */}
                        <Pressable
                            onPress={() => navigation.navigate('ManageCategories')}
                            style={styles.manageCatsChip}
                            accessibilityRole="button"
                            accessibilityLabel="Administrar categorías"
                        >
                            <Ionicons
                                name="options-outline"
                                size={15}
                                color={colors.primary}
                            />
                            <Text style={styles.manageCatsChipText}>Editar</Text>
                        </Pressable>
                    </ScrollView>
                </View>
            ) : null}

            {filteredExpenses.length === 0 ? (
                <View style={styles.emptyContainer}>
                    <View style={styles.emptyIconBadge}>
                        <Ionicons
                            name={hasActiveFilter ? 'search-outline' : 'receipt-outline'}
                            size={26}
                            color={colors.primary}
                        />
                    </View>
                    <Text style={styles.emptyTitle}>
                        {listaGastos.length === 0
                            ? 'Todavía no registraste gastos'
                            : 'No encontramos coincidencias'}
                    </Text>
                    <Text style={styles.emptyText}>
                        {listaGastos.length === 0
                            ? 'Tocá el botón “+” abajo a la derecha para cargar tu primer gasto.'
                            : 'Probá con otro término de búsqueda o cambiando la categoría.'}
                    </Text>

                    {hasActiveFilter ? (
                        <Pressable
                            style={styles.resetFilterButton}
                            onPress={() => {
                                setSelectedCategory('Todos');
                                setSearchQuery('');
                            }}
                            accessibilityRole="button"
                        >
                            <Text style={styles.resetFilterText}>Limpiar filtros</Text>
                        </Pressable>
                    ) : null}
                </View>
            ) : (
                <ScrollView
                    contentContainerStyle={styles.listContainer}
                    showsVerticalScrollIndicator={false}
                    keyboardShouldPersistTaps="handled"
                >
                    <View style={styles.groupedContainer}>
                        {filteredExpenses.map((item, idx) => (
                            <ExpenseItem
                                key={String(item.id)}
                                title={item.title || item.descripcion}
                                amount={item.amount ?? item.monto}
                                category={item.category || item.categoria}
                                createdAt={item.createdAt || item.fecha}
                                receiptUrl={item.receiptUrl}
                                hasPendingWrites={item.hasPendingWrites}
                                grouped
                                showDivider={idx < filteredExpenses.length - 1}
                                onPress={() =>
                                    navigation.navigate('ExpenseDetail', { id: item.id })
                                }
                            />
                        ))}
                    </View>

                    <View style={styles.totalCard}>
                        <View>
                            <Text style={styles.totalLabel}>
                                {selectedCategory === 'Todos' && !searchQuery.trim()
                                    ? 'Total acumulado'
                                    : 'Subtotal filtrado'}
                            </Text>
                            <Text style={styles.totalCount}>
                                {filteredExpenses.length}{' '}
                                {filteredExpenses.length === 1 ? 'registro' : 'registros'}
                            </Text>
                        </View>
                        <Text style={styles.totalAmount}>
                            ${totalMostrado.toLocaleString('es-AR')}
                        </Text>
                    </View>
                </ScrollView>
            )}

            <FloatingAddButton onPress={() => navigation.navigate('NewExpenseModal')} />
        </AppBackground>
    );
}

const createStyles = (colors, isDark, spacing, radii, typography, shadow, topInset) =>
    StyleSheet.create({
        container: {
            flex: 1,
            paddingTop: Math.max(topInset + 16, 36),
        },
        paddedHeaderArea: {
            paddingHorizontal: spacing.xl,
        },
        headerRow: {
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: spacing.md,
        },
        title: {
            ...typography.h1,
            color: colors.text,
            marginBottom: 3,
        },
        subtitle: {
            fontSize: 13,
            color: colors.textMuted,
            fontVariant: ['tabular-nums'],
        },
        searchWrapper: {
            flexDirection: 'row',
            alignItems: 'center',
            backgroundColor: colors.card,
            borderRadius: radii.pill,
            borderWidth: 1,
            borderColor: colors.borderSolid,
            paddingHorizontal: 14,
            minHeight: 44,
            marginBottom: 12,
            gap: 8,
            ...shadow,
        },
        searchInput: {
            flex: 1,
            fontSize: 14,
            color: colors.text,
            paddingVertical: 8,
        },
        filtersWrapper: {
            marginBottom: spacing.lg,
        },
        filtersRow: {
            gap: 8,
            paddingHorizontal: spacing.xl,
        },
        filterChip: {
            minHeight: 36,
            paddingHorizontal: 15,
            borderRadius: radii.pill,
            backgroundColor: isDark ? colors.card : 'rgba(255, 255, 255, 0.72)',
            borderWidth: 1,
            borderColor: colors.borderSolid,
            alignItems: 'center',
            justifyContent: 'center',
        },
        filterChipActive: {
            borderColor: isDark ? colors.primary : '#90C2F9',
        },
        filterChipText: {
            fontSize: 13,
            fontWeight: '500',
            color: colors.textSecondary,
        },
        filterChipTextActive: {
            fontSize: 13,
            color: colors.text,
            fontWeight: '600',
        },
        manageCatsChip: {
            minHeight: 36,
            paddingHorizontal: 13,
            borderRadius: radii.pill,
            backgroundColor: colors.primarySoft,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 5,
        },
        manageCatsChipText: {
            fontSize: 12,
            fontWeight: '600',
            color: colors.primary,
        },
        listContainer: {
            paddingHorizontal: spacing.xl,
            paddingBottom: 96,
        },
        groupedContainer: {
            backgroundColor: colors.card,
            borderRadius: radii.lg,
            borderWidth: 1,
            borderColor: colors.borderSolid,
            overflow: 'hidden',
            ...shadow,
        },
        emptyContainer: {
            flex: 1,
            justifyContent: 'center',
            alignItems: 'center',
            paddingHorizontal: spacing.xl,
            paddingBottom: 64,
        },
        emptyIconBadge: {
            width: 52,
            height: 52,
            borderRadius: radii.lg,
            backgroundColor: colors.primarySoft,
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: 14,
        },
        emptyTitle: {
            fontSize: 17,
            fontWeight: '600',
            color: colors.text,
            marginBottom: 6,
            textAlign: 'center',
        },
        emptyText: {
            fontSize: 14,
            color: colors.textMuted,
            textAlign: 'center',
            lineHeight: 20,
            marginBottom: spacing.xl,
        },
        resetFilterButton: {
            minHeight: 44,
            paddingHorizontal: 18,
            borderRadius: radii.pill,
            borderWidth: 1,
            borderColor: colors.borderSolid,
            backgroundColor: colors.card,
            alignItems: 'center',
            justifyContent: 'center',
            ...shadow,
        },
        resetFilterText: {
            fontSize: 14,
            fontWeight: '600',
            color: colors.text,
        },
        totalCard: {
            backgroundColor: colors.card,
            paddingVertical: 16,
            paddingHorizontal: spacing.lg,
            borderRadius: radii.lg,
            marginTop: spacing.md,
            borderWidth: 1,
            borderColor: colors.borderSolid,
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            ...shadow,
        },
        totalLabel: {
            fontSize: 14,
            fontWeight: '600',
            color: colors.textSecondary,
        },
        totalCount: {
            fontSize: 12,
            color: colors.textMuted,
            marginTop: 2,
        },
        totalAmount: {
            fontSize: 21,
            fontWeight: '700',
            color: colors.text,
            fontVariant: ['tabular-nums'],
            letterSpacing: -0.4,
        },
    });
