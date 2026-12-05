import React, { useRef } from 'react';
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
import { getReceiptThumbnailUrl } from '../services/cloudinary';

function formatShortDate(isoString) {
    if (!isoString) return '';
    const d = new Date(isoString);
    if (Number.isNaN(d.getTime())) return '';
    return d.toLocaleDateString('es-AR', { day: 'numeric', month: 'short' });
}

export default function ExpenseItem({
    descripcion,
    title,
    monto,
    amount,
    categoria,
    category,
    createdAt,
    receiptUrl,
    hasPendingWrites,
    grouped = false,
    showDivider = false,
    hideAmount = false,
    onPress,
    onSwipeEdit,
    onSwipeDelete,
}) {
    const { colors, isDark, radii, spacing, shadow } = useTheme();
    const { categories } = useExpenses();

    const itemTitle = title || descripcion || 'Gasto';
    const itemAmount = Number(amount ?? monto ?? 0);
    const itemCategory = category || categoria;
    const categoryTheme = getCategoryTheme(itemCategory, isDark, categories);
    const thumbnailUrl = getReceiptThumbnailUrl(receiptUrl);
    const shortDate = formatShortDate(createdAt);

    const swipeEnabled = Boolean(onSwipeEdit || onSwipeDelete);
    const translateX = useRef(new Animated.Value(0)).current;
    const isSwipingRef = useRef(false);
    const handlersRef = useRef({ onSwipeEdit, onSwipeDelete });
    handlersRef.current = { onSwipeEdit, onSwipeDelete };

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
                grouped
                    ? [styles.groupedRow, { paddingHorizontal: spacing.lg }]
                    : [
                          styles.card,
                          {
                              backgroundColor: colors.card,
                              paddingHorizontal: spacing.lg,
                              borderRadius: radii.lg,
                          },
                          shadow,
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
                {hideAmount ? '$ ••••' : `$${itemAmount.toLocaleString('es-AR')}`}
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

    return (
        <View style={styles.swipeWrapper}>
            {/* Papel trasero dividido en dos mitades detrás de la tarjeta */}
            <View pointerEvents="none" style={styles.underlayPaper}>
                <View style={styles.underlayLeftHalf}>
                    {onSwipeEdit ? (
                        <Ionicons name="create-outline" size={22} color="#FFFFFF" />
                    ) : null}
                </View>
                <View style={styles.underlayRightHalf}>
                    {onSwipeDelete ? (
                        <Ionicons name="trash-outline" size={22} color="#FFFFFF" />
                    ) : null}
                </View>
            </View>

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
        backgroundColor: '#8A3B58',
        justifyContent: 'center',
        alignItems: 'flex-start',
        paddingLeft: 24,
    },
    underlayRightHalf: {
        flex: 1,
        backgroundColor: '#DC2626',
        justifyContent: 'center',
        alignItems: 'flex-end',
        paddingRight: 24,
    },
    swipeForeground: {
        width: '100%',
    },
});
