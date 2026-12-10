// Pantalla de Inicio: muestra el resumen del mes actual, comparación con el mes anterior, distribución por categoría y últimos movimientos
import { useMemo, useState } from 'react';
import { StyleSheet, Text, View, Pressable, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../theme/theme';
import { useExpenses } from '../context/ExpensesContext';
import { getCategoryTheme } from '../data/categories';
import ExpenseItem from '../components/ExpenseItem';
import AppBackground from '../components/AppBackground';
import BalboLogo from '../components/BalboLogo';
import { formatCurrency } from '../utils/amountFormat'; // para formatear monedas
import { confirmDeleteExpense } from '../utils/expenseHelpers'; // para confirmar la eliminación

// funcion de la pantalla de inicio
export default function HomeScreen({ navigation }) {
    const { colors, isDark, spacing, radii, typography } = useTheme(); // hook del tema
    const styles = useMemo(
        () => createStyles(colors, spacing, radii, typography),
        [colors, spacing, radii, typography]
    );

    // hook que maneja los gastos, categorías y función para eliminar
    const { expenses, categories, removeExpense } = useExpenses();
    const [showAllCategories, setShowAllCategories] = useState(false); // expande o contrae la lista de categorías
    const [hideAmounts, setHideAmounts] = useState(false); // modo privacidad (oculta los montos con el ojo)
    const listaGastos = expenses || [];

    // Calcula totales del mes actual, mes anterior, cantidad de movimientos, recientes y distribución por categoría
    const { totalMesActual, totalMesAnterior, cantidadMesActual, recientes, breakdown } = useMemo(() => {
        const now = new Date(); // fecha actual
        const currentMonth = now.getMonth(); // mes actual
        const currentYear = now.getFullYear(); // año actual
        const prevMonthDate = new Date(currentYear, currentMonth - 1, 1); // mes anterior
        const prevMonth = prevMonthDate.getMonth(); // mes anterior
        const prevYear = prevMonthDate.getFullYear(); // año anterior

        // variables para acumular los gastos
        let mes = 0; // acumulador gastos mes actual
        let mesAnterior = 0; // acumulador gastos mes anterior
        let countMesActual = 0; // cantidad de gastos mes actual
        const monthSumsByCat = {}; // acumulador gastos por categoría

        // Recorre todos los gastos y acumula los del mes actual y del mes anterior
        for (const item of listaGastos) {
            const amount = Number(item.amount ?? 0);
            const catName = item.category || 'Otros';

            // Verifica que el gasto tenga fecha antes de procesarlo
            if (item.createdAt) {
                const d = new Date(item.createdAt); // Convierte la fecha en un objeto Date para leer mes y año
                // Si el gasto pertenece al mes y año actuales
                if (d.getMonth() === currentMonth && d.getFullYear() === currentYear) {
                    mes += amount; // suma el gasto al total del mes actual
                    countMesActual += 1; // incrementa la cantidad de gastos del mes
                    monthSumsByCat[catName] = (monthSumsByCat[catName] || 0) + amount; // acumula el gasto en su categoría (arranca en 0 si es nueva)
                } else if (d.getMonth() === prevMonth && d.getFullYear() === prevYear) {
                    mesAnterior += amount; // suma el gasto al total del mes anterior
                }
            }
        }

        // Ordena las categorías del mes actual de mayor a menor gasto
        const rawEntries = Object.entries(monthSumsByCat)
            .filter(([, value]) => value > 0)
            .sort((a, b) => b[1] - a[1]);

        // Método de restos mayores para que los porcentajes siempre sumen exactamente 100%
        const exactItems = rawEntries.map(([name, value], index) => {
            const exact = mes > 0 ? (value / mes) * 100 : 0; // porcentaje exacto con decimales
            const floor = Math.floor(exact); // parte entera del porcentaje (redondeado hacia abajo)
            const catDef = (categories || []).find((c) => c.name === name); // busca la configuración de la categoría
            const limit = Number(catDef?.monthlyLimit || 0); // obtiene su límite mensual (0 si no tiene)
            const isOverLimit = limit > 0 && (monthSumsByCat[name] || 0) > limit; // true si superó el límite del mes
            return {
                index, // posición en el ranking
                name, // nombre de la categoría
                amount: value, // monto total gastado en esa categoría este mes
                percent: floor, // porcentaje base entero
                remainder: exact - floor, // parte decimal sobrante para repartir luego hasta llegar a 100%
                isOverLimit, // indica si mostrar el ícono rojo de alerta
                theme: getCategoryTheme(name, isDark, categories), // colores e ícono de la categoría
            };
        });

        // Distribuye los decimales restantes (sobrantes de cada categoría) sumando +1% a quienes tengan mayor decimal, hasta completar el 100%
        let remaining = mes > 0 ? 100 - exactItems.reduce((acc, i) => acc + i.percent, 0) : 0;
        const byRemainder = [...exactItems].sort((a, b) => b.remainder - a.remainder);
        for (let i = 0; i < remaining && i < byRemainder.length; i++) {
            byRemainder[i].percent += 1; // suma +1% a la categoría con mayor decimal restante
        }

        // devuelve los gastos ordenados por porcentaje
        const sortedBreakdown = exactItems;

        return {
            totalMesActual: mes, // total de gastos del mes actual
            totalMesAnterior: mesAnterior, // total de gastos del mes anterior
            cantidadMesActual: countMesActual, // cantidad de gastos del mes actual
            recientes: listaGastos.slice(0, 3), // últimos 3 movimientos registrados
            breakdown: sortedBreakdown, // desglose de gastos por categoría ordenados por porcentaje
        };
    }, [listaGastos, isDark, categories]); // se ejecuta cuando cambian los gastos, el tema o las categorías

    // Nombres dinámicos del mes actual y del mes anterior en minúscula
    const { currentMonthLabel, prevMonthLabel } = useMemo(() => {
        const now = new Date(); // fecha actual
        const prevMonthDate = new Date(now.getFullYear(), now.getMonth() - 1, 1); // fecha anterior
        return { // devuelve los nombres de los meses en minúscula 
            currentMonthLabel: now.toLocaleDateString('es-AR', { month: 'long' }).toLowerCase(),
            prevMonthLabel: prevMonthDate.toLocaleDateString('es-AR', { month: 'long' }).toLowerCase(),
        };
    }, []); // se ejecuta cuando cambia la fecha

    return (
        <AppBackground>
            <SafeAreaView edges={['top']} style={styles.screen}>
                <ScrollView
                    style={styles.screen}
                    contentContainerStyle={styles.container}
                    showsVerticalScrollIndicator={false}
                >
                {/* Encabezado con el logo y nombre de la app */}
                <View style={styles.header}>
                    <View style={styles.brandRow}>
                        <BalboLogo size={32} showBackground />
                        <Text style={styles.title}>Balbo Tracker</Text>
                    </View>
                </View>

                {/* Tarjeta principal bordó con el total de gastos del mes actual y botón de modo privacidad */}
                <View style={styles.heroCard}>
                    {/* Marca de agua decorativa de fondo */}
                    <View pointerEvents="none" style={styles.heroWatermark}>
                        <BalboLogo size={140} showBackground={false} />
                    </View>
                    <View style={styles.heroTopRow}>
                        <Text style={styles.heroLabel}>Gastos de {currentMonthLabel}</Text>
                        {/* Botón del ojo para ocultar o mostrar los montos */}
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
                    {/* Monto total del mes actual (se achica si es muy largo) */}
                    <Text
                        style={styles.heroAmount}
                        numberOfLines={1}
                        adjustsFontSizeToFit
                        minimumFontScale={0.65}
                    >
                        {formatCurrency(totalMesActual, hideAmounts, '$ ••••••')}
                    </Text>
                </View>

                {/* Dos tarjetas rápidas: total del mes anterior y cantidad de movimientos del mes actual */}
                <View style={styles.statsGrid}>
                    {/* Tarjeta izquierda: gasto total del mes anterior */}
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
                            {formatCurrency(totalMesAnterior, hideAmounts, '$ •••••')}
                        </Text>
                    </View>

                    {/* Tarjeta derecha: cantidad de gastos cargados en el mes actual */}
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

                {/* Tarjeta de distribución por categoría del mes actual (solo se muestra si hay gastos este mes) */}
                {breakdown.length > 0 ? (
                    <View style={styles.breakdownCard}>
                        <View style={styles.breakdownHeader}>
                            <Text style={styles.breakdownTitle}>Distribución por categoría</Text>
                            {/* Atajo a la pantalla de administrar categorías */}
                            <Pressable
                                onPress={() => navigation.navigate('ManageCategories')}
                                hitSlop={8}
                                accessibilityRole="button"
                            >
                                <Text style={styles.sectionLink}>Categorías</Text>
                            </Pressable>
                        </View>

                        {/* Barra horizontal proporcional de colores */}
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

                        {/* Lista de categorías con porcentaje, monto y alerta si superó el límite mensual */}
                        <View style={styles.legendList}>
                            {(showAllCategories ? breakdown : breakdown.slice(0, 4)).map((item) => (
                                <Pressable
                                    key={item.name}
                                    style={({ pressed }) => [
                                        styles.legendRow,
                                        pressed && { opacity: 0.7 },
                                    ]}
                                    onPress={() =>
                                        // Navega a la pestaña Gastos filtrando por esa categoría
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
                                            {formatCurrency(item.amount, hideAmounts)}
                                        </Text>
                                    </View>
                                </Pressable>
                            ))}
                        </View>

                        {/* Botón para expandir o contraer cuando hay más de 4 categorías */}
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

                {/* Sección de los últimos 3 movimientos registrados (con toque a detalle y swipe para editar/eliminar) */}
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
                                    title={item.title}
                                    amount={item.amount}
                                    category={item.category}
                                    createdAt={item.createdAt}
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
                                        confirmDeleteExpense(item.title, () =>
                                            removeExpense(item.id)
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

const createStyles = (colors, spacing, radii, typography) =>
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
        },
        emptyCard: {
            backgroundColor: colors.card,
            borderRadius: radii.lg,
            paddingVertical: 28,
            paddingHorizontal: spacing.xl,
            alignItems: 'center',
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
