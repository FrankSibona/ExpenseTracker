import React, { useState, useRef, useEffect, useMemo } from 'react';
import { useTheme } from '../theme/theme';
import {
    StyleSheet,
    Text,
    View,
    TouchableOpacity,
    Alert,
    ScrollView,
    Image,
    Modal,
    Animated,
    PanResponder,
    useWindowDimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useExpenses } from '../context/ExpensesContext';
import { getCategoryTheme } from '../data/categories';
import { getReceiptDetailUrl } from '../services/cloudinary';

function ZoomableReceiptModal({ visible, imageUrl, onClose }) {
    const { colors } = useTheme();
    const styles = useMemo(() => createStyles(colors), [colors]);
    const { width: screenWidth, height: screenHeight } = useWindowDimensions();
    const dimensionsRef = useRef({ width: screenWidth, height: screenHeight });
    dimensionsRef.current = { width: screenWidth, height: screenHeight };

    const scaleAnim = useRef(new Animated.Value(1)).current;
    const translateXAnim = useRef(new Animated.Value(0)).current;
    const translateYAnim = useRef(new Animated.Value(0)).current;
    const [zoomLevel, setZoomLevel] = useState(1);

    const gestureRef = useRef({
        scale: 1,
        baseScale: 1,
        initialDistance: 0,
        isPinching: false,
        wasPinching: false,
        x: 0,
        y: 0,
        startX: 0,
        startY: 0,
        lastTap: 0,
    });

    const applyZoom = (targetScale, animate = true) => {
        const clampedScale = Math.min(4, Math.max(1, targetScale));
        const s = gestureRef.current;
        s.scale = clampedScale;

        let nextX = s.x;
        let nextY = s.y;
        if (clampedScale <= 1.02) {
            nextX = 0;
            nextY = 0;
        } else {
            const maxX = (screenWidth * (clampedScale - 1)) / 2;
            const maxY = (screenHeight * 0.75 * (clampedScale - 1)) / 2;
            nextX = Math.min(maxX, Math.max(-maxX, nextX));
            nextY = Math.min(maxY, Math.max(-maxY, nextY));
        }
        s.x = nextX;
        s.y = nextY;
        setZoomLevel(Number(clampedScale.toFixed(1)));

        if (animate) {
            Animated.parallel([
                Animated.spring(scaleAnim, { toValue: clampedScale, useNativeDriver: true, friction: 7 }),
                Animated.spring(translateXAnim, { toValue: nextX, useNativeDriver: true, friction: 7 }),
                Animated.spring(translateYAnim, { toValue: nextY, useNativeDriver: true, friction: 7 }),
            ]).start();
        } else {
            scaleAnim.setValue(clampedScale);
            translateXAnim.setValue(nextX);
            translateYAnim.setValue(nextY);
        }
    };

    useEffect(() => {
        if (visible) {
            applyZoom(1, false);
        }
    }, [visible]);

    const panResponder = useRef(
        PanResponder.create({
            onStartShouldSetPanResponder: () => true,
            onMoveShouldSetPanResponder: (_, gs) =>
                gestureRef.current.scale > 1 || Math.abs(gs.dx) > 4 || Math.abs(gs.dy) > 4,
            onPanResponderGrant: (evt) => {
                const s = gestureRef.current;
                s.startX = s.x;
                s.startY = s.y;
                s.isPinching = false;
                s.wasPinching = false;

                if (evt.nativeEvent.touches.length >= 2) {
                    const [t0, t1] = evt.nativeEvent.touches;
                    s.initialDistance = Math.hypot(t1.pageX - t0.pageX, t1.pageY - t0.pageY);
                    s.baseScale = s.scale;
                    s.isPinching = true;
                    s.wasPinching = true;
                }
            },
            onPanResponderMove: (evt, gs) => {
                const touches = evt.nativeEvent.touches;
                const s = gestureRef.current;

                if (touches.length >= 2) {
                    const [t0, t1] = touches;
                    const dist = Math.hypot(t1.pageX - t0.pageX, t1.pageY - t0.pageY);
                    if (!s.isPinching) {
                        s.initialDistance = dist;
                        s.baseScale = s.scale;
                        s.isPinching = true;
                        s.wasPinching = true;
                        return;
                    }
                    if (s.initialDistance > 0) {
                        const nextScale = Math.min(4, Math.max(1, s.baseScale * (dist / s.initialDistance)));
                        s.scale = nextScale;
                        scaleAnim.setValue(nextScale);
                        if (nextScale <= 1.02) {
                            s.x = 0;
                            s.y = 0;
                            translateXAnim.setValue(0);
                            translateYAnim.setValue(0);
                        }
                    }
                } else if (touches.length === 1 && !s.wasPinching && s.scale > 1) {
                    const { width, height } = dimensionsRef.current;
                    const maxX = (width * (s.scale - 1)) / 2;
                    const maxY = (height * 0.75 * (s.scale - 1)) / 2;
                    const nextX = Math.min(maxX, Math.max(-maxX, s.startX + gs.dx));
                    const nextY = Math.min(maxY, Math.max(-maxY, s.startY + gs.dy));
                    s.x = nextX;
                    s.y = nextY;
                    translateXAnim.setValue(nextX);
                    translateYAnim.setValue(nextY);
                }
            },
            onPanResponderRelease: (_, gs) => {
                const s = gestureRef.current;
                if (s.wasPinching) {
                    s.isPinching = false;
                    s.wasPinching = false;
                    setZoomLevel(Number(s.scale.toFixed(1)));
                    return;
                }
                if (Math.abs(gs.dx) < 8 && Math.abs(gs.dy) < 8) {
                    const now = Date.now();
                    if (now - s.lastTap < 300) {
                        s.lastTap = 0;
                        applyZoom(s.scale > 1.2 ? 1 : 2.5, true);
                        return;
                    }
                    s.lastTap = now;
                }
            },
        })
    ).current;

    return (
        <Modal
            visible={visible}
            transparent
            animationType="fade"
            onRequestClose={onClose}
        >
            <View style={styles.modalBackdrop}>
                <View style={styles.modalTopBar}>
                    <Text style={styles.modalHintText}>Pellizcá o tocá dos veces para hacer zoom</Text>
                    <TouchableOpacity
                        style={styles.modalCloseButton}
                        onPress={onClose}
                        activeOpacity={0.85}
                    >
                        <Ionicons name="close" size={20} color="#ffffff" />
                        <Text style={styles.modalCloseText}>Cerrar</Text>
                    </TouchableOpacity>
                </View>

                <View style={styles.zoomCanvas} {...panResponder.panHandlers}>
                    <Animated.Image
                        source={{ uri: imageUrl }}
                        style={[
                            styles.fullscreenImage,
                            {
                                transform: [
                                    { translateX: translateXAnim },
                                    { translateY: translateYAnim },
                                    { scale: scaleAnim },
                                ],
                            },
                        ]}
                        resizeMode="contain"
                    />
                </View>

                <View style={styles.zoomControlsBar}>
                    <TouchableOpacity
                        style={styles.zoomControlButton}
                        onPress={() => applyZoom(gestureRef.current.scale - 0.5, true)}
                        activeOpacity={0.8}
                    >
                        <Ionicons name="remove" size={20} color="#ffffff" />
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={styles.zoomResetBadge}
                        onPress={() => applyZoom(1, true)}
                        activeOpacity={0.8}
                    >
                        <Text style={styles.zoomResetText}>{Math.round(zoomLevel * 100)}%</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={styles.zoomControlButton}
                        onPress={() => applyZoom(gestureRef.current.scale + 0.5, true)}
                        activeOpacity={0.8}
                    >
                        <Ionicons name="add" size={20} color="#ffffff" />
                    </TouchableOpacity>
                </View>
            </View>
        </Modal>
    );
}

export default function ExpenseDetailScreen({ route, navigation }) {
    const { colors, isDark } = useTheme();
    const styles = useMemo(() => createStyles(colors), [colors]);
    const { id } = route?.params || {};
    const { expenses, removeExpense } = useExpenses();
    const [isImageModalVisible, setIsImageModalVisible] = useState(false);

    const expense = (expenses || []).find((e) => String(e.id) === String(id));

    const handleDelete = () => {
        if (!expense) return;

        Alert.alert(
            'Eliminar Gasto',
            '¿Estás seguro de que querés eliminar este gasto? Esta acción no se puede deshacer.',
            [
                { text: 'Cancelar', style: 'cancel' },
                {
                    text: 'Eliminar',
                    style: 'destructive',
                    onPress: () => {
                        removeExpense(expense.id);
                        if (navigation && navigation.goBack) {
                            navigation.goBack();
                        }
                    },
                },
            ]
        );
    };

    if (!expense) {
        return (
            <View style={styles.notFoundContainer}>
                <Text style={styles.notFoundTitle}>Gasto no encontrado</Text>
                <Text style={styles.notFoundText}>
                    No encontramos el gasto con identificador #{id}. Es posible que haya sido eliminado.
                </Text>
                <TouchableOpacity
                    style={styles.backButton}
                    onPress={() => navigation && navigation.goBack && navigation.goBack()}
                >
                    <Text style={styles.backButtonText}>Volver al Listado</Text>
                </TouchableOpacity>
            </View>
        );
    }

    const title = expense.title || expense.descripcion;
    const amount = Number(expense.amount ?? expense.monto ?? 0);
    const category = expense.category || expense.categoria || 'Alimentación';
    const notes = expense.notes ?? expense.notas;
    const createdAt = expense.createdAt || expense.fecha;
    const detailReceiptUrl = getReceiptDetailUrl(expense.receiptUrl);
    const categoryTheme = getCategoryTheme(category, isDark);

    return (
        <ScrollView contentContainerStyle={styles.container}>
            <View style={styles.card}>
                <View style={[styles.categoryBadge, { backgroundColor: categoryTheme.bg, borderColor: categoryTheme.border }]}>
                    <Text style={[styles.categoryBadgeText, { color: categoryTheme.text }]}>
                        {category}
                    </Text>
                </View>

                <Text style={styles.title}>{title}</Text>
                <Text style={styles.amount}>-${amount.toLocaleString('es-AR')}</Text>

                <View style={styles.divider} />

                <View style={styles.row}>
                    <Text style={styles.label}>Estado:</Text>
                    <Text style={[styles.value, { color: expense.hasPendingWrites ? colors.warning : colors.success }]}>
                        {expense.hasPendingWrites ? 'Pendiente de sincronizar (Offline)' : 'Sincronizado en Firestore'}
                    </Text>
                </View>

                <View style={styles.row}>
                    <Text style={styles.label}>Fecha:</Text>
                    <Text style={styles.value}>
                        {createdAt ? new Date(createdAt).toLocaleDateString('es-AR') : 'Sin fecha'}
                    </Text>
                </View>

                <View style={styles.notesContainer}>
                    <Text style={styles.label}>Notas:</Text>
                    <Text style={styles.notesText}>
                        {notes && notes.trim() ? notes : 'Sin notas registradas.'}
                    </Text>
                </View>

                {detailReceiptUrl ? (
                    <View style={styles.receiptContainer}>
                        <View style={styles.receiptHeaderRow}>
                            <Text style={styles.label}>Comprobante:</Text>
                            <Text style={styles.zoomHint}>Tocá para ampliar</Text>
                        </View>
                        <TouchableOpacity
                            activeOpacity={0.85}
                            onPress={() => setIsImageModalVisible(true)}
                        >
                            <Image
                                source={{ uri: detailReceiptUrl }}
                                style={styles.receiptImage}
                                resizeMode="contain"
                            />
                        </TouchableOpacity>
                    </View>
                ) : null}

                <TouchableOpacity
                    style={styles.editButton}
                    onPress={() => navigation.navigate('NewExpenseModal', { expenseId: expense.id })}
                    activeOpacity={0.85}
                >
                    <Ionicons name="create-outline" size={18} color="#ffffff" style={{ marginRight: 6 }} />
                    <Text style={styles.editButtonText}>Editar Gasto</Text>
                </TouchableOpacity>

                <TouchableOpacity style={styles.deleteButton} onPress={handleDelete}>
                    <Text style={styles.deleteButtonText}>Eliminar Gasto</Text>
                </TouchableOpacity>
            </View>

            {detailReceiptUrl ? (
                <ZoomableReceiptModal
                    visible={isImageModalVisible}
                    imageUrl={detailReceiptUrl}
                    onClose={() => setIsImageModalVisible(false)}
                />
            ) : null}
        </ScrollView>
    );
}

const createStyles = (colors) => StyleSheet.create({
    container: {
        flexGrow: 1,
        backgroundColor: colors.background,
        padding: 20,
        justifyContent: 'center',
    },
    card: {
        backgroundColor: colors.card,
        borderRadius: 16,
        padding: 24,
        alignItems: 'center',
        borderWidth: 1,
        borderColor: colors.border,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.06,
        shadowRadius: 6,
        elevation: 3,
    },
    categoryBadge: {
        paddingVertical: 6,
        paddingHorizontal: 14,
        borderRadius: 12,
        borderWidth: 1,
        marginBottom: 12,
    },
    categoryBadgeText: {
        fontSize: 13,
        fontWeight: '700',
    },
    title: {
        fontSize: 24,
        fontWeight: '800',
        color: colors.text,
        textAlign: 'center',
        marginBottom: 8,
    },
    amount: {
        fontSize: 32,
        fontWeight: '800',
        color: colors.expense,
        marginBottom: 16,
    },
    divider: {
        width: '100%',
        height: 1,
        backgroundColor: colors.surfaceAlt,
        marginVertical: 16,
    },
    row: {
        width: '100%',
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 12,
    },
    label: {
        fontSize: 14,
        fontWeight: '600',
        color: colors.textMuted,
    },
    value: {
        fontSize: 14,
        fontWeight: '700',
        color: colors.text,
    },
    notesContainer: {
        width: '100%',
        marginTop: 4,
        marginBottom: 20,
    },
    notesText: {
        fontSize: 14,
        color: colors.textSecondary,
        marginTop: 6,
        backgroundColor: colors.background,
        padding: 10,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: colors.border,
    },
    receiptContainer: {
        width: '100%',
        marginBottom: 20,
    },
    receiptHeaderRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    zoomHint: {
        fontSize: 12,
        color: colors.textMuted,
        fontWeight: '500',
    },
    receiptImage: {
        width: '100%',
        height: 260,
        marginTop: 8,
        borderRadius: 12,
        backgroundColor: colors.background,
        borderWidth: 1,
        borderColor: colors.border,
    },
    modalBackdrop: {
        flex: 1,
        backgroundColor: 'rgba(15, 23, 42, 0.95)',
        justifyContent: 'space-between',
    },
    modalTopBar: {
        paddingTop: 54,
        paddingHorizontal: 18,
        paddingBottom: 10,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        zIndex: 10,
    },
    modalHintText: {
        color: '#cbd5e1',
        fontSize: 12,
        fontWeight: '500',
        flex: 1,
        marginRight: 10,
    },
    modalCloseButton: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(255, 255, 255, 0.16)',
        paddingVertical: 8,
        paddingHorizontal: 14,
        borderRadius: 20,
        gap: 4,
    },
    modalCloseText: {
        color: '#ffffff',
        fontSize: 14,
        fontWeight: '700',
    },
    zoomCanvas: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        overflow: 'hidden',
    },
    fullscreenImage: {
        width: '100%',
        height: '100%',
    },
    zoomControlsBar: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingBottom: 38,
        paddingTop: 10,
        gap: 14,
        zIndex: 10,
    },
    zoomControlButton: {
        width: 42,
        height: 42,
        borderRadius: 21,
        backgroundColor: 'rgba(255, 255, 255, 0.16)',
        alignItems: 'center',
        justifyContent: 'center',
    },
    zoomResetBadge: {
        paddingVertical: 8,
        paddingHorizontal: 18,
        borderRadius: 20,
        backgroundColor: 'rgba(255, 255, 255, 0.16)',
    },
    zoomResetText: {
        color: '#ffffff',
        fontSize: 14,
        fontWeight: '700',
    },
    editButton: {
        width: '100%',
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: colors.primary,
        paddingVertical: 14,
        borderRadius: 10,
        marginTop: 8,
    },
    editButtonText: {
        color: '#ffffff',
        fontWeight: '700',
        fontSize: 15,
    },
    deleteButton: {
        width: '100%',
        backgroundColor: colors.dangerBg,
        borderWidth: 1,
        borderColor: colors.dangerBorder,
        paddingVertical: 14,
        borderRadius: 10,
        alignItems: 'center',
        marginTop: 8,
    },
    deleteButtonText: {
        color: colors.danger,
        fontWeight: '700',
        fontSize: 15,
    },
    notFoundContainer: {
        flex: 1,
        backgroundColor: colors.background,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 24,
    },
    notFoundTitle: {
        fontSize: 22,
        fontWeight: '800',
        color: colors.text,
        marginBottom: 8,
    },
    notFoundText: {
        fontSize: 15,
        color: colors.textMuted,
        textAlign: 'center',
        marginBottom: 24,
    },
    backButton: {
        backgroundColor: colors.primary,
        paddingVertical: 12,
        paddingHorizontal: 20,
        borderRadius: 10,
    },
    backButtonText: {
        color: '#ffffff',
        fontWeight: '700',
        fontSize: 14,
    },
});
