// pantalla de gastos, con buscador, filtros por categoría y avisos de límite mensual
import { useEffect, useMemo, useState } from 'react';
import { StyleSheet, Text, View, Pressable, ScrollView, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../theme/theme';
import ExpenseItem from '../components/ExpenseItem';
import AppBackground from '../components/AppBackground';
import { useExpenses } from '../context/ExpensesContext';
import { formatCurrency } from '../utils/amountFormat'; // 
import {
    confirmDeleteExpense,
    filterExpensesByMonth,
    getCategoryMonthlyTotals,
} from '../utils/expenseHelpers'; // útiles para filtrar y ordenar gastos del mes

// funcion para manejar la pantalla de gastos
export default function ExpensesScreen({ navigation, route }) {
    const { colors, spacing, radii, typography } = useTheme(); // hook para el tema
    const styles = useMemo(
        () => createStyles(colors, spacing, radii, typography),
        [colors, spacing, radii, typography]
    );

    const { expenses, categories, removeExpense } = useExpenses(); // hook para usar los gastos, categorías y función de eliminar
    const [selectedCategory, setSelectedCategory] = useState('Todos'); // filtro de categoría activo
    const [searchQuery, setSearchQuery] = useState(''); // texto del buscador
    const [seenOverLimit, setSeenOverLimit] = useState(() => new Set()); // categorías con alerta ya vista

    // Marca una categoría como vista para ocultar su puntito rojo de alerta
    const markCategorySeen = (categoryName) => {
        if (!categoryName || categoryName === 'Todos') return;
        setSeenOverLimit((prev) => {
            if (prev.has(categoryName)) return prev;
            const next = new Set(prev);
            next.add(categoryName);
            return next;
        });
    };

    // Si llegamos desde Inicio tocando una categoría, aplica ese filtro y limpia el parámetro
    useEffect(() => {
        const targetCategory = route?.params?.initialCategory;
        if (targetCategory) {
            setSelectedCategory(targetCategory);
            setSearchQuery('');
            markCategorySeen(targetCategory);
            navigation.setParams({ initialCategory: undefined });
        }
    }, [route?.params?.initialCategory, navigation]);

    const listaGastos = expenses || [];

    // Nombre del mes actual en español (ej: "diciembre")
    const currentMonthLabel = useMemo(() => {
        return new Date().toLocaleDateString('es-AR', { month: 'long' });
    }, []);

    // Filtra únicamente los gastos del mes y año actual
    const currentMonthExpenses = useMemo(() => {
        const now = new Date();
        return filterExpensesByMonth(listaGastos, now.getMonth(), now.getFullYear());
    }, [listaGastos]);

    // Aplica el filtro por categoría y el texto de búsqueda
    const filteredExpenses = useMemo(() => {
        const cleanQuery = searchQuery.trim().toLowerCase();

        return currentMonthExpenses.filter((item) => {
            const cat = item.category || '';
            const matchesCategory =
                selectedCategory === 'Todos' ||
                cat === selectedCategory ||
                (selectedCategory === 'Alimentación' && cat === 'Comida');

            if (!matchesCategory) return false;
            if (!cleanQuery) return true;

            const title = String(item.title || '').toLowerCase();
            const notes = String(item.notes || '').toLowerCase();
            return (
                title.includes(cleanQuery) ||
                notes.includes(cleanQuery) ||
                cat.toLowerCase().includes(cleanQuery)
            );
        });
    }, [currentMonthExpenses, selectedCategory, searchQuery]);

    // Suma el importe total de los gastos visibles tras aplicar filtros
    const totalMostrado = useMemo(
        () => filteredExpenses.reduce((acc, curr) => acc + Number(curr.amount ?? 0), 0),
        [filteredExpenses]
    );

    // Opciones de filtro ("Todos" + nombres de categorías activas)
    const filterOptions = useMemo(
        () => ['Todos', ...(categories || []).map((c) => c.name)],
        [categories]
    );

    // Calcula qué categorías superaron su límite mensual y el detalle de la categoría seleccionada
    const { overLimitCategories, selectedCategoryLimitInfo } = useMemo(() => {
        const now = new Date();
        const monthSums = getCategoryMonthlyTotals(
            currentMonthExpenses,
            now.getMonth(),
            now.getFullYear()
        );

        // Calcula qué categorías superaron su límite mensual
        const overSet = new Set();
        for (const cat of categories || []) {
            const limit = Number(cat.monthlyLimit || 0);
            if (limit > 0 && (monthSums[cat.name] || 0) > limit) {
                overSet.add(cat.name);
            }
        }

        // Información del límite de la categoría seleccionada
        let limitInfo = null;
        if (selectedCategory !== 'Todos') {
            const catObj = (categories || []).find((c) => c.name === selectedCategory);
            const limit = Number(catObj?.monthlyLimit || 0);
            if (limit > 0) {
                const spentThisMonth = monthSums[selectedCategory] || 0;
                limitInfo = {
                    limit,
                    spentThisMonth,
                    exceeded: spentThisMonth > limit,
                };
            }
        }

        // devuelve las categorías que superaron su límite y la información del límite de la categoría seleccionada
        return {
            overLimitCategories: overSet,
            selectedCategoryLimitInfo: limitInfo,
        };
    }, [currentMonthExpenses, categories, selectedCategory]); // se ejecuta cada vez que cambia alguno de estos valores

    // Indica si hay algún filtro activo
    const hasActiveFilter = selectedCategory !== 'Todos' || searchQuery.trim().length > 0;

    return (
        <AppBackground>
            <SafeAreaView edges={['top']} style={styles.container}>
            <View style={styles.paddedHeaderArea}>
                <View style={styles.headerRow}>
                    <View>
                        <Text style={styles.title}>Gastos</Text>
                    </View>
                </View>

                {/* Buscador rápido */}
                {currentMonthExpenses.length > 0 ? (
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
            {currentMonthExpenses.length > 0 ? (
                <View style={styles.filtersWrapper}>
                    <ScrollView
                        horizontal
                        showsHorizontalScrollIndicator={false}
                        contentContainerStyle={styles.filtersRow}
                    >
                        {filterOptions.map((option) => {
                            const active = selectedCategory === option;
                            const showAlertDot =
                                overLimitCategories.has(option) && !seenOverLimit.has(option);
                            return (
                                <Pressable
                                    key={option}
                                    onPress={() => {
                                        setSelectedCategory(option);
                                        markCategorySeen(option);
                                    }}
                                    accessibilityRole="button"
                                    accessibilityState={{ selected: active }}
                                    style={[
                                        styles.filterChip,
                                        active && styles.filterChipActive,
                                    ]}
                                >
                                    <Text
                                        style={[
                                            styles.filterChipText,
                                            active && styles.filterChipTextActive,
                                        ]}
                                    >
                                        {option}
                                    </Text>
                                    {showAlertDot ? (
                                        <Ionicons
                                            name="alert-circle"
                                            size={14}
                                            color={colors.danger}
                                        />
                                    ) : null}
                                </Pressable>
                            );
                        })}

                        {/* Botón circular + al final de los filtros (estilo WhatsApp) */}
                        <Pressable
                            onPress={() => navigation.navigate('ManageCategories')}
                            style={({ pressed }) => [
                                styles.manageCatsButton,
                                pressed && { opacity: 0.72 },
                            ]}
                            accessibilityRole="button"
                            accessibilityLabel="Administrar categorías"
                        >
                            <Ionicons name="add" size={20} color={colors.text} />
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
                        {currentMonthExpenses.length === 0
                            ? `Sin gastos en ${currentMonthLabel}`
                            : 'No encontramos coincidencias'}
                    </Text>
                    <Text style={styles.emptyText}>
                        {currentMonthExpenses.length === 0
                            ? 'Tocá el botón “+” para cargar un gasto o revisá meses anteriores en la pestaña Meses.'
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
                    <View style={styles.totalCard}>
                        <View style={styles.totalInfo}>
                            <Text style={styles.totalLabel}>
                                {selectedCategory === 'Todos' && !searchQuery.trim()
                                    ? `Total de ${currentMonthLabel}`
                                    : 'Subtotal filtrado'}
                            </Text>
                            <Text style={styles.totalCount}>
                                {filteredExpenses.length}{' '}
                                {filteredExpenses.length === 1 ? 'registro' : 'registros'}
                            </Text>
                            {selectedCategoryLimitInfo ? (
                                <Text
                                    style={[
                                        styles.limitHint,
                                        selectedCategoryLimitInfo.exceeded && styles.limitHintExceeded,
                                    ]}
                                >
                                    Límite: {formatCurrency(selectedCategoryLimitInfo.limit)}/mes ·
                                    Este mes: {formatCurrency(selectedCategoryLimitInfo.spentThisMonth)}
                                </Text>
                            ) : null}
                        </View>
                        <Text
                            style={styles.totalAmount}
                            numberOfLines={1}
                            adjustsFontSizeToFit
                            minimumFontScale={0.65}
                        >
                            {formatCurrency(totalMostrado)}
                        </Text>
                    </View>

                    <View style={styles.groupedContainer}>
                        {filteredExpenses.map((item, idx) => (
                            <ExpenseItem
                                key={String(item.id)}
                                title={item.title}
                                amount={item.amount}
                                category={item.category}
                                createdAt={item.createdAt}
                                receiptUrl={item.receiptUrl}
                                hasPendingWrites={item.hasPendingWrites}
                                grouped
                                showDivider={idx < filteredExpenses.length - 1}
                                onPress={() =>
                                    navigation.navigate('ExpenseDetail', { id: item.id })
                                }
                                onSwipeEdit={() =>
                                    navigation.navigate('NewExpenseModal', {
                                        expenseId: item.id,
                                    })
                                }
                                onSwipeDelete={() =>
                                    confirmDeleteExpense(item.title, () =>
                                        removeExpense(item.id)
                                    )
                                }
                            />
                        ))}
                    </View>
                </ScrollView>
            )}
            </SafeAreaView>
        </AppBackground>
    );
}

const createStyles = (colors, spacing, radii, typography) =>
    StyleSheet.create({
        container: {
            flex: 1,
            paddingTop: 16,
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
        searchWrapper: {
            flexDirection: 'row',
            alignItems: 'center',
            backgroundColor: colors.card,
            borderRadius: radii.pill,
            paddingHorizontal: 14,
            minHeight: 44,
            marginBottom: 12,
            gap: 8,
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
            paddingHorizontal: 16,
            borderRadius: radii.pill,
            backgroundColor: colors.card,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 5,
        },
        filterChipActive: {
            backgroundColor: colors.filterActiveBg,
        },
        filterChipText: {
            fontSize: 13,
            fontWeight: '500',
            color: colors.textSecondary,
        },
        filterChipTextActive: {
            fontSize: 13,
            color: colors.filterActiveText,
            fontWeight: '700',
        },
        manageCatsButton: {
            width: 36,
            height: 36,
            borderRadius: 18,
            backgroundColor: colors.card,
            alignItems: 'center',
            justifyContent: 'center',
        },
        listContainer: {
            paddingHorizontal: spacing.xl,
            paddingBottom: 124,
        },
        groupedContainer: {
            backgroundColor: colors.card,
            borderRadius: radii.lg,
            overflow: 'hidden',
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
            backgroundColor: colors.card,
            alignItems: 'center',
            justifyContent: 'center',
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
            marginBottom: spacing.md,
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
        },
        totalInfo: {
            flex: 1,
            marginRight: 12,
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
        limitHint: {
            fontSize: 12,
            fontWeight: '500',
            color: colors.textMuted,
            marginTop: 4,
            fontVariant: ['tabular-nums'],
        },
        limitHintExceeded: {
            color: colors.danger,
            fontWeight: '600',
        },
        totalAmount: {
            fontSize: 21,
            fontWeight: '700',
            color: colors.text,
            fontVariant: ['tabular-nums'],
            letterSpacing: -0.4,
            flexShrink: 1,
        },
    });
