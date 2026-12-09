// muestra toda la información del gasto, comprobante ampliable con zoom y acciones de editar/eliminar
import { useState, useRef, useEffect, useMemo } from 'react'; // hooks de React
import {
    StyleSheet,
    Text,
    View,
    Pressable,
    ScrollView,
    Image,
    Modal,
    Animated,
    PanResponder,
    useWindowDimensions,
} from 'react-native'; 
import { Ionicons } from '@expo/vector-icons'; // íconos
import { useTheme } from '../theme/theme'; // hook para obtener tema
import { useExpenses } from '../context/ExpensesContext'; // hook para obtener gastos
import { getCategoryTheme } from '../data/categories'; // función para obtener tema de categoría
import { getReceiptDetailUrl } from '../services/cloudinary'; // función para obtener URL de comprobante
import AppBackground from '../components/AppBackground'; // componente de fondo
import { formatCurrency } from '../utils/amountFormat'; // función para formatear moneda
import { confirmDeleteExpense } from '../utils/expenseHelpers'; // función para confirmar eliminación de gasto

// Modal de visor de comprobante en pantalla completa con gestos de pellizco (pinch), doble toque y arrastre
function ZoomableReceiptModal({ visible, imageUrl, onClose }) {
    const { colors, radii } = useTheme(); // hook para el tema
    const styles = useMemo(() => createStyles(colors, radii), [colors, radii]); // hook para estilos
    const { width: screenWidth, height: screenHeight } = useWindowDimensions(); // tamaño actual de la pantalla
    const dimensionsRef = useRef({ width: screenWidth, height: screenHeight }); // ref para leer dimensiones dentro de PanResponder
    dimensionsRef.current = { width: screenWidth, height: screenHeight };

    // Valores animados para escala (zoom) y desplazamiento (pan) de la imagen
    const scaleAnim = useRef(new Animated.Value(1)).current;
    const translateXAnim = useRef(new Animated.Value(0)).current;
    const translateYAnim = useRef(new Animated.Value(0)).current;
    const [zoomLevel, setZoomLevel] = useState(1); // nivel de zoom mostrado en porcentaje (ej: 100%)

    // Estado interno mutable de los gestos táctiles (pinch, arrastre y doble toque)
    const gestureRef = useRef({
        scale: 1, // zoom actual
        baseScale: 1, // zoom al empezar el pellizco
        initialDistance: 0, // distancia inicial entre dos dedos
        isPinching: false, // true mientras pellizca con 2 dedos
        wasPinching: false, // evita arrastrar justo después de soltar un dedo
        x: 0, // posición horizontal actual
        y: 0, // posición vertical actual
        startX: 0, // posición X al iniciar el toque
        startY: 0, // posición Y al iniciar el toque
        lastTap: 0, // timestamp del último toque para detectar doble toque
    });

    // Aplica un nivel de zoom (entre 1x y 4x), limita el arrastre y anima la transición
    const applyZoom = (targetScale, animate = true) => {
        const clampedScale = Math.min(4, Math.max(1, targetScale)); // limita el zoom entre 1x y 4x
        const s = gestureRef.current;
        s.scale = clampedScale;

        let nextX = s.x;
        let nextY = s.y;
        if (clampedScale <= 1.02) {
            // Si vuelve a 1x, centra la imagen en (0, 0)
            nextX = 0;
            nextY = 0;
        } else {
            // Limita cuánto se puede arrastrar para no sacar la imagen de pantalla
            const maxX = (screenWidth * (clampedScale - 1)) / 2;
            const maxY = (screenHeight * 0.75 * (clampedScale - 1)) / 2;
            nextX = Math.min(maxX, Math.max(-maxX, nextX));
            nextY = Math.min(maxY, Math.max(-maxY, nextY));
        }
        s.x = nextX;
        s.y = nextY;
        setZoomLevel(Number(clampedScale.toFixed(1))); // actualiza el indicador de porcentaje

        if (animate) {
            // Anima con efecto resorte (spring)
            Animated.parallel([
                Animated.spring(scaleAnim, { toValue: clampedScale, useNativeDriver: true, friction: 7 }),
                Animated.spring(translateXAnim, { toValue: nextX, useNativeDriver: true, friction: 7 }),
                Animated.spring(translateYAnim, { toValue: nextY, useNativeDriver: true, friction: 7 }),
            ]).start();
        } else {
            // Aplica instantáneamente sin animación (ej. al abrir el modal)
            scaleAnim.setValue(clampedScale);
            translateXAnim.setValue(nextX);
            translateYAnim.setValue(nextY);
        }
    };

    // Al abrir el modal, reinicia el zoom a 100%
    useEffect(() => {
        if (visible) {
            applyZoom(1, false);
        }
    }, [visible]);

    // Maneja los gestos táctiles sobre la imagen: pellizco (2 dedos), arrastre (1 dedo) y doble toque
    const panResponder = useRef(
        PanResponder.create({
            onStartShouldSetPanResponder: () => true, // captura el toque inicial
            onMoveShouldSetPanResponder: (_, gs) =>
                gestureRef.current.scale > 1 || Math.abs(gs.dx) > 4 || Math.abs(gs.dy) > 4,
            onPanResponderGrant: (evt) => {
                // Guarda la posición inicial al apoyar el dedo
                const s = gestureRef.current;
                s.startX = s.x;
                s.startY = s.y;
                s.isPinching = false;
                s.wasPinching = false;

                // Si apoyó 2 dedos, guarda la distancia inicial para calcular el pellizco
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
                    // Gesto de pellizco (pinch-to-zoom) con 2 dedos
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
                    // Arrastra la imagen con 1 dedo cuando hay zoom aplicado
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
                    // Terminó el pellizco: actualiza el porcentaje visible
                    s.isPinching = false;
                    s.wasPinching = false;
                    setZoomLevel(Number(s.scale.toFixed(1)));
                    return;
                }
                // Si fue un toque rápido sin arrastre, detecta doble toque (< 300ms) para alternar zoom 1x / 2.5x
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
        <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
            <View style={styles.modalBackdrop}>
                {/* Barra superior con instrucción y botón Cerrar */}
                <View style={styles.modalTopBar}>
                    <Text style={styles.modalHintText}>Pellizcá o tocá dos veces para hacer zoom</Text>
                    <Pressable
                        style={styles.modalCloseButton}
                        onPress={onClose}
                        accessibilityRole="button"
                        accessibilityLabel="Cerrar visor"
                    >
                        <Ionicons name="close" size={20} color="#F8F5F6" />
                        <Text style={styles.modalCloseText}>Cerrar</Text>
                    </Pressable>
                </View>

                {/* Lienzo central con la imagen animada */}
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

                {/* Controles inferiores (-, porcentaje para resetear a 100%, +) */}
                <View style={styles.zoomControlsBar}>
                    <Pressable
                        style={styles.zoomControlButton}
                        onPress={() => applyZoom(gestureRef.current.scale - 0.5, true)}
                        accessibilityRole="button"
                    >
                        <Ionicons name="remove" size={20} color="#F8F5F6" />
                    </Pressable>

                    <Pressable
                        style={styles.zoomResetBadge}
                        onPress={() => applyZoom(1, true)}
                        accessibilityRole="button"
                    >
                        <Text style={styles.zoomResetText}>{Math.round(zoomLevel * 100)}%</Text>
                    </Pressable>

                    <Pressable
                        style={styles.zoomControlButton}
                        onPress={() => applyZoom(gestureRef.current.scale + 0.5, true)}
                        accessibilityRole="button"
                    >
                        <Ionicons name="add" size={20} color="#F8F5F6" />
                    </Pressable>
                </View>
            </View>
        </Modal>
    );
}

// Pantalla principal de detalle para un gasto específico recibido por route.params.id
export default function ExpenseDetailScreen({ route, navigation }) {
    const { colors, isDark, radii } = useTheme();
    const styles = useMemo(() => createStyles(colors, radii), [colors, radii]);
    const { id } = route?.params || {}; // ID del gasto seleccionado
    const { expenses, removeExpense, categories } = useExpenses();
    const [isImageModalVisible, setIsImageModalVisible] = useState(false); // controla el visor de comprobante

    // Busca el gasto en la lista sincronizada del contexto
    const expense = (expenses || []).find((e) => String(e.id) === String(id));

    // Pide confirmación, elimina el gasto en Firestore y vuelve a la pantalla anterior
    const handleDelete = () => {
        if (!expense) return;

        confirmDeleteExpense(
            expense.title,
            () => {
                removeExpense(expense.id);
                if (navigation && navigation.goBack) {
                    navigation.goBack();
                }
            },
            '¿Seguro que querés eliminar este registro? Esta acción no se puede deshacer.'
        );
    };

    // Si el gasto ya no existe (por ejemplo, fue eliminado), muestra pantalla de aviso
    if (!expense) {
        return (
            <AppBackground style={styles.notFoundContainer}>
                <Text style={styles.notFoundTitle}>Gasto no encontrado</Text>
                <Text style={styles.notFoundText}>
                    Es posible que este registro ya haya sido eliminado.
                </Text>
                <Pressable
                    style={styles.backButton}
                    onPress={() => navigation && navigation.goBack && navigation.goBack()}
                    accessibilityRole="button"
                >
                    <Text style={styles.backButtonText}>Volver al listado</Text>
                </Pressable>
            </AppBackground>
        );
    }

    // Extrae los datos del gasto, la URL optimizada del comprobante y los colores de la categoría
    const title = expense.title;
    const amount = Number(expense.amount ?? 0);
    const category = expense.category || 'Alimentación';
    const notes = expense.notes;
    const createdAt = expense.createdAt;
    const detailReceiptUrl = getReceiptDetailUrl(expense.receiptUrl);
    const categoryTheme = getCategoryTheme(category, isDark, categories);

    return (
        <AppBackground>
            <ScrollView
                style={styles.screen}
                contentContainerStyle={styles.container}
                showsVerticalScrollIndicator={false}
            >
                {/* Tarjeta principal con categoría, título, monto, fecha, estado, notas y comprobante */}
                <View style={styles.card}>
                    {/* Pastilla de categoría */}
                    <View style={[styles.categoryPill, { backgroundColor: categoryTheme.bg }]}>
                        <Ionicons name={categoryTheme.icon} size={15} color={categoryTheme.text} />
                        <Text style={[styles.categoryPillText, { color: categoryTheme.text }]}>
                            {category}
                        </Text>
                    </View>

                    {/* Nombre y monto formateado (se achica automáticamente si es muy largo) */}
                    <Text style={styles.title}>{title}</Text>
                    <Text
                        style={styles.amount}
                        numberOfLines={1}
                        adjustsFontSizeToFit
                        minimumFontScale={0.65}
                    >
                        {formatCurrency(amount)}
                    </Text>

                    <View style={styles.divider} />

                    {/* Fila de fecha en formato legible */}
                    <View style={styles.row}>
                        <Text style={styles.label}>Fecha</Text>
                        <Text style={styles.value}>
                            {createdAt
                                ? new Date(createdAt).toLocaleDateString('es-AR', {
                                      day: 'numeric',
                                      month: 'long',
                                      year: 'numeric',
                                  })
                                : 'Sin fecha'}
                        </Text>
                    </View>

                    {/* Fila de estado de sincronización con Firestore */}
                    <View style={styles.row}>
                        <Text style={styles.label}>Estado</Text>
                        <View style={styles.statusInline}>
                            <Ionicons
                                name={
                                    expense.hasPendingWrites
                                        ? 'cloud-offline-outline'
                                        : 'checkmark-circle-outline'
                                }
                                size={16}
                                color={expense.hasPendingWrites ? colors.warning : colors.success}
                            />
                            <Text
                                style={[
                                    styles.statusValue,
                                    {
                                        color: expense.hasPendingWrites
                                            ? colors.warning
                                            : colors.success,
                                    },
                                ]}
                            >
                                {expense.hasPendingWrites ? 'Sin enviar' : 'Guardado en la nube'}
                            </Text>
                        </View>
                    </View>

                    {/* Sección de notas adicionales */}
                    <View style={styles.notesContainer}>
                        <Text style={styles.label}>Notas</Text>
                        <Text style={styles.notesText}>
                            {notes && notes.trim() ? notes : 'Sin notas adicionales.'}
                        </Text>
                    </View>

                    {/* Vista previa del comprobante (al tocar abre el visor con zoom) */}
                    {detailReceiptUrl ? (
                        <View style={styles.receiptContainer}>
                            <View style={styles.receiptHeaderRow}>
                                <Text style={styles.label}>Comprobante</Text>
                                <Text style={styles.zoomHint}>Tocá para ampliar</Text>
                            </View>
                            <Pressable
                                onPress={() => setIsImageModalVisible(true)}
                                accessibilityRole="button"
                                style={({ pressed }) => [pressed && { opacity: 0.85 }]}
                            >
                                <Image
                                    source={{ uri: detailReceiptUrl }}
                                    style={styles.receiptImage}
                                    resizeMode="contain"
                                />
                            </Pressable>
                        </View>
                    ) : null}
                </View>

                {/* Botones de acción: Editar y Eliminar */}
                <View style={styles.actionsGroup}>
                    <Pressable
                        style={({ pressed }) => [
                            styles.editButton,
                            pressed && styles.editButtonPressed,
                        ]}
                        onPress={() =>
                            navigation.navigate('NewExpenseModal', { expenseId: expense.id })
                        }
                        accessibilityRole="button"
                    >
                        <Ionicons name="create-outline" size={18} color={colors.onPrimary} />
                        <Text style={styles.editButtonText}>Editar gasto</Text>
                    </Pressable>

                    <Pressable
                        style={({ pressed }) => [
                            styles.deleteButton,
                            pressed && { opacity: 0.8 },
                        ]}
                        onPress={handleDelete}
                        accessibilityRole="button"
                    >
                        <Ionicons name="trash-outline" size={17} color={colors.danger} />
                        <Text style={styles.deleteButtonText}>Eliminar gasto</Text>
                    </Pressable>
                </View>

                {detailReceiptUrl ? (
                    <ZoomableReceiptModal
                        visible={isImageModalVisible}
                        imageUrl={detailReceiptUrl}
                        onClose={() => setIsImageModalVisible(false)}
                    />
                ) : null}
            </ScrollView>
        </AppBackground>
    );
}

const createStyles = (colors, radii) =>
    StyleSheet.create({
        screen: {
            flex: 1,
        },
        container: {
            flexGrow: 1,
            paddingHorizontal: 24,
            paddingTop: 12,
            paddingBottom: 36,
        },
        card: {
            backgroundColor: colors.card,
            borderRadius: radii.xl,
            padding: 24,
            alignItems: 'center',
        },
        categoryPill: {
            flexDirection: 'row',
            alignItems: 'center',
            gap: 6,
            paddingVertical: 6,
            paddingHorizontal: 13,
            borderRadius: radii.pill,
            marginBottom: 14,
        },
        categoryPillText: {
            fontSize: 13,
            fontWeight: '600',
        },
        title: {
            fontSize: 22,
            fontWeight: '600',
            color: colors.text,
            textAlign: 'center',
            marginBottom: 6,
            letterSpacing: -0.3,
        },
        amount: {
            fontSize: 36,
            fontWeight: '700',
            color: colors.text,
            letterSpacing: -0.9,
            fontVariant: ['tabular-nums'],
            marginBottom: 8,
        },
        divider: {
            width: '100%',
            height: 1,
            backgroundColor: colors.divider,
            marginVertical: 20,
        },
        row: {
            width: '100%',
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 14,
        },
        label: {
            fontSize: 13,
            fontWeight: '500',
            color: colors.textMuted,
        },
        value: {
            fontSize: 14,
            fontWeight: '600',
            color: colors.text,
        },
        statusInline: {
            flexDirection: 'row',
            alignItems: 'center',
            gap: 5,
        },
        statusValue: {
            fontSize: 14,
            fontWeight: '600',
        },
        notesContainer: {
            width: '100%',
            marginTop: 6,
        },
        notesText: {
            fontSize: 14,
            color: colors.textSecondary,
            lineHeight: 20,
            marginTop: 8,
            backgroundColor: colors.background,
            padding: 12,
            borderRadius: radii.md,
        },
        receiptContainer: {
            width: '100%',
            marginTop: 18,
        },
        receiptHeaderRow: {
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 8,
        },
        zoomHint: {
            fontSize: 12,
            color: colors.primary,
            fontWeight: '600',
        },
        receiptImage: {
            width: '100%',
            height: 240,
            borderRadius: radii.md,
            backgroundColor: colors.background,
        },
        actionsGroup: {
            marginTop: 18,
            gap: 10,
        },
        editButton: {
            width: '100%',
            minHeight: 50,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 8,
            backgroundColor: colors.darkAction,
            borderRadius: radii.pill,
        },
        editButtonPressed: {
            backgroundColor: colors.darkActionPressed,
        },
        editButtonText: {
            color: colors.onPrimary,
            fontWeight: '600',
            fontSize: 15,
        },
        deleteButton: {
            width: '100%',
            minHeight: 48,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 6,
            backgroundColor: colors.dangerBg,
            borderRadius: radii.pill,
        },
        deleteButtonText: {
            color: colors.danger,
            fontWeight: '600',
            fontSize: 15,
        },
        notFoundContainer: {
            flex: 1,
            justifyContent: 'center',
            alignItems: 'center',
            padding: 24,
        },
        notFoundTitle: {
            fontSize: 20,
            fontWeight: '600',
            color: colors.text,
            marginBottom: 8,
        },
        notFoundText: {
            fontSize: 14,
            color: colors.textMuted,
            textAlign: 'center',
            marginBottom: 24,
        },
        backButton: {
            minHeight: 46,
            backgroundColor: colors.darkAction,
            paddingHorizontal: 22,
            borderRadius: radii.pill,
            alignItems: 'center',
            justifyContent: 'center',
        },
        backButtonText: {
            color: colors.onPrimary,
            fontWeight: '600',
            fontSize: 14,
        },
        modalBackdrop: {
            flex: 1,
            backgroundColor: 'rgba(20, 16, 18, 0.96)',
            justifyContent: 'space-between',
        },
        modalTopBar: {
            paddingTop: 56,
            paddingHorizontal: 20,
            paddingBottom: 10,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            zIndex: 10,
        },
        modalHintText: {
            color: '#D8CFD3',
            fontSize: 12,
            fontWeight: '500',
            flex: 1,
            marginRight: 10,
        },
        modalCloseButton: {
            minHeight: 40,
            flexDirection: 'row',
            alignItems: 'center',
            backgroundColor: 'rgba(255, 255, 255, 0.16)',
            paddingHorizontal: 14,
            borderRadius: radii.pill,
            gap: 4,
        },
        modalCloseText: {
            color: '#F8F5F6',
            fontSize: 14,
            fontWeight: '600',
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
            paddingBottom: 40,
            paddingTop: 10,
            gap: 14,
            zIndex: 10,
        },
        zoomControlButton: {
            width: 44,
            height: 44,
            borderRadius: 22,
            backgroundColor: 'rgba(255, 255, 255, 0.16)',
            alignItems: 'center',
            justifyContent: 'center',
        },
        zoomResetBadge: {
            minHeight: 40,
            paddingHorizontal: 18,
            borderRadius: radii.pill,
            backgroundColor: 'rgba(255, 255, 255, 0.16)',
            alignItems: 'center',
            justifyContent: 'center',
        },
        zoomResetText: {
            color: '#F8F5F6',
            fontSize: 14,
            fontWeight: '600',
            fontVariant: ['tabular-nums'],
        },
    });
