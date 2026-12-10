// cada gasto en la lista de gastos
import { useRef } from 'react'; // hook para crear referencias que persisten entre renderizados
import {
    Animated,
    Easing,
    Image,
    PanResponder,
    Platform,
    Pressable,
    StyleSheet,
    Text,
    View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../theme/theme';
import { useExpenses } from '../context/ExpensesContext';
import { getCategoryTheme } from '../data/categories';
import { getReceiptThumbnailUrl } from '../services/cloudinary'; // para obtener la miniatura de la imagen del comprobante
import { formatCurrency } from '../utils/amountFormat'; // pasar el monto a texto

// funcion para pasar la fecha a texto
function formatShortDate(isoString) {
    if (!isoString) return ''; // si no hay fecha, no devuelve nada
    const d = new Date(isoString); // se crea una fecha
    if (Number.isNaN(d.getTime())) return ''; // si no es una fecha valida, no devuelve nada
    return d.toLocaleDateString('es-AR', { day: 'numeric', month: 'short' }); // devuelve la fecha en formato texto
}

// funcion para crear cada gasto
export default function ExpenseItem({
    title, // nombre
    amount, // cantidad
    category, // categoria
    createdAt, // fecha
    receiptUrl, // url de la imagen del comprobante
    hasPendingWrites, // true si el gasto tiene escrituras pendientes
    grouped = false, // true si el gasto esta en un grupo
    showDivider = false, // true si el gasto tiene un divisor
    hideAmount = false, // true si el gasto no se muestra
    onPress, // funcion para cuando se presiona el gasto
    onSwipeEdit, // funcion cuando se desliza el gasto hacia la derecha
    onSwipeDelete, // funcion cuando se desliza el gasto hacia la izquierda
}) {
    const { colors, isDark, radii, spacing } = useTheme(); // se obtienen los colores, el tema y el espaciado del tema
    const { categories } = useExpenses(); // se obtienen las categorias del contexto de gastos

    const itemTitle = title || 'Gasto'; // se obtiene el titulo del gasto
    const itemAmount = Number(amount ?? 0); // se obtiene la cantidad del gasto
    const itemCategory = category; // se obtiene la categoria
    const categoryTheme = getCategoryTheme(itemCategory, isDark, categories); // se obtiene el tema de la categoria
    const thumbnailUrl = getReceiptThumbnailUrl(receiptUrl); // se obtiene la miniatura de la imagen del comprobante
    const shortDate = formatShortDate(createdAt); // se obtiene la fecha en formato texto

    const swipeEnabled = Boolean(onSwipeEdit || onSwipeDelete); // true si se puede deslizar el gasto
    const translateX = useRef(new Animated.Value(0)).current; // valor de la animacion
    const isSwipingRef = useRef(false); // true si se esta deslizando el gasto
    const handlersRef = useRef({ onSwipeEdit, onSwipeDelete }); // para manejar la animacion
    handlersRef.current = { onSwipeEdit, onSwipeDelete }; // mantiene actualizadas las funciones de swipe sin recrear PanResponder

    // funcion para resetear el swipe
    const resetSwipe = () => {
        Animated.timing(translateX, {
            toValue: 0,
            duration: 200,
            easing: Easing.out(Easing.ease),
            useNativeDriver: true,
        }).start(() => {
            isSwipingRef.current = false;
        });
    };

    // creacion de un pan responder para detectar el movimiento del swipe
    const panResponder = useRef(
        PanResponder.create({
            onMoveShouldSetPanResponderCapture: (_, gs) => {
                const isHorizontal =
                    Math.abs(gs.dx) > 8 && Math.abs(gs.dx) > Math.abs(gs.dy) * 1.2;
                if (isHorizontal) {
                    isSwipingRef.current = true;
                }
                return isHorizontal;
            },
            onPanResponderTerminationRequest: () => false,
            onPanResponderMove: (_, gs) => {
                let nextX = gs.dx;
                if (!handlersRef.current.onSwipeEdit && nextX > 0) nextX = 0;
                if (!handlersRef.current.onSwipeDelete && nextX < 0) nextX = 0;
                const clamped = Math.max(-120, Math.min(120, nextX));
                translateX.setValue(clamped);
            },
            onPanResponderRelease: (_, gs) => {
                if (gs.dx >= 80 && handlersRef.current.onSwipeEdit) {
                    handlersRef.current.onSwipeEdit();
                } else if (gs.dx <= -80 && handlersRef.current.onSwipeDelete) {
                    handlersRef.current.onSwipeDelete();
                }
                resetSwipe();
            },
            onPanResponderTerminate: () => {
                resetSwipe();
            },
        })
    ).current;

    const content = (
        <View
            style={[
                grouped // si el gasto esta en un grupo, se aplica el estilo groupedRow
                    ? [styles.groupedRow, { paddingHorizontal: spacing.lg }]
                    : [
                          styles.card, // si no, se aplica el estilo card
                          {
                              backgroundColor: colors.card,
                              paddingHorizontal: spacing.lg,
                              borderRadius: radii.lg,
                          },
                      ],
                showDivider && {
                    borderBottomWidth: 1,
                    borderBottomColor: colors.divider,
                },
            ]}
        >
            <View style={[styles.iconContainer, { backgroundColor: categoryTheme.bg }]}>
                <Ionicons name={categoryTheme.icon} size={18} color={categoryTheme.text} />
            </View>

            <View style={styles.infoContainer}>
                <Text style={[styles.title, { color: colors.text }]} numberOfLines={1}>
                    {itemTitle}
                </Text>

                <View style={styles.metaRow}>
                    {itemCategory ? (
                        <Text style={[styles.categoryText, { color: colors.textMuted }]}>
                            {itemCategory}
                        </Text>
                    ) : null}

                    {itemCategory && shortDate ? (
                        <Text style={[styles.dot, { color: colors.textFaint }]}>·</Text>
                    ) : null}

                    {shortDate ? (
                        <Text style={[styles.dateText, { color: colors.textMuted }]}>
                            {shortDate}
                        </Text>
                    ) : null}

                    {hasPendingWrites ? (
                        <View
                            style={[
                                styles.pendingBadge,
                                { backgroundColor: colors.warningBg },
                            ]}
                        >
                            <Ionicons
                                name="cloud-offline-outline"
                                size={11}
                                color={colors.warning}
                            />
                            <Text style={[styles.pendingBadgeText, { color: colors.warning }]}>
                                Sin enviar
                            </Text>
                        </View>
                    ) : null}
                </View>
            </View>

            {thumbnailUrl ? (
                <Image
                    source={{ uri: thumbnailUrl }}
                    style={[styles.thumbnail, { backgroundColor: colors.surfaceAlt }]}
                    accessibilityLabel="Miniatura del comprobante"
                />
            ) : null}

            <Text style={[styles.amount, { color: colors.text }]}>
                {formatCurrency(itemAmount, hideAmount)}
            </Text>

            {onPress ? (
                <Ionicons
                    name="chevron-forward"
                    size={15}
                    color={colors.textFaint}
                    style={styles.chevron}
                />
            ) : null}
        </View>
    );

    const rowNode = onPress ? (
        <Pressable
            onPress={() => {
                if (isSwipingRef.current) return;
                onPress();
            }}
            accessibilityRole="button"
            accessibilityLabel={`${itemTitle}, ${itemAmount} pesos`}
            style={({ pressed }) => [
                { backgroundColor: pressed ? colors.surfaceAlt : colors.card },
            ]}
        >
            {content}
        </Pressable>
    ) : (
        <View style={{ backgroundColor: colors.card }}>{content}</View>
    );

    if (!swipeEnabled) {
        return rowNode;
    }

    const underlayOpacity = translateX.interpolate({
        inputRange: [-8, -1, 0, 1, 8],
        outputRange: [1, 0.8, 0, 0.8, 1],
        extrapolate: 'clamp',
    });

    return (
        <View style={styles.swipeWrapper}>
            {/* Papel trasero dividido en dos mitades detrás de la tarjeta (oculto en reposo para evitar flashes al animar) */}
            <Animated.View
                pointerEvents="none"
                style={[styles.underlayPaper, { opacity: underlayOpacity }]}
            >
                <View style={[styles.underlayLeftHalf, { backgroundColor: colors.filterActiveBg }]}>
                    {onSwipeEdit ? (
                        <Ionicons name="create-outline" size={22} color={colors.onPrimary} />
                    ) : null}
                </View>
                <View style={[styles.underlayRightHalf, { backgroundColor: colors.danger }]}>
                    {onSwipeDelete ? (
                        <Ionicons name="trash-outline" size={22} color={colors.onPrimary} />
                    ) : null}
                </View>
            </Animated.View>

            {/* Tarjeta delantera sólida que tapa el papel en reposo y se desliza */}
            <Animated.View
                {...panResponder.panHandlers}
                style={[
                    styles.swipeForeground,
                    { backgroundColor: colors.card, transform: [{ translateX }] },
                ]}
            >
                {rowNode}
            </Animated.View>
        </View>
    );
}

const styles = StyleSheet.create({
    card: {
        paddingVertical: 14,
        marginBottom: 10,
        flexDirection: 'row',
        alignItems: 'center',
    },
    groupedRow: {
        paddingVertical: 14,
        flexDirection: 'row',
        alignItems: 'center',
    },
    iconContainer: {
        width: 40,
        height: 40,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 13,
    },
    infoContainer: {
        flex: 1,
        justifyContent: 'center',
    },
    title: {
        fontSize: 15,
        fontWeight: '600',
        marginBottom: 3,
        letterSpacing: -0.1,
    },
    metaRow: {
        flexDirection: 'row',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: 5,
    },
    categoryText: {
        fontSize: 12,
        fontWeight: '500',
    },
    dot: {
        fontSize: 12,
    },
    dateText: {
        fontSize: 12,
    },
    pendingBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 6,
        paddingVertical: 1,
        borderRadius: 6,
        gap: 3,
        marginLeft: 2,
    },
    pendingBadgeText: {
        fontSize: 10,
        fontWeight: '600',
    },
    thumbnail: {
        width: 34,
        height: 34,
        borderRadius: 8,
        marginLeft: 10,
    },
    amount: {
        fontSize: 15,
        fontWeight: '700',
        marginLeft: 10,
        fontVariant: ['tabular-nums'],
        letterSpacing: -0.2,
    },
    chevron: {
        marginLeft: 4,
    },
    swipeWrapper: {
        position: 'relative',
        overflow: 'hidden',
        width: '100%',
        ...(Platform.OS === 'web' ? { userSelect: 'none' } : {}),
    },
    underlayPaper: {
        position: 'absolute',
        top: 1,
        bottom: 1,
        left: 1,
        right: 1,
        flexDirection: 'row',
    },
    underlayLeftHalf: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'flex-start',
        paddingLeft: 24,
    },
    underlayRightHalf: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'flex-end',
        paddingRight: 24,
    },
    swipeForeground: {
        width: '100%',
    },
});
