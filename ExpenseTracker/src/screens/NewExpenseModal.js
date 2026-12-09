// Modal para crear o editar un gasto, con foto de comprobante, lectura con IA, selector de fecha y validación de límites
import{ useState, useMemo, useEffect, useRef } from 'react';
import {
    StyleSheet,
    Text,
    View,
    TextInput,
    Pressable,
    Alert,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    Image,
    ActivityIndicator,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../theme/theme';
import { useExpenses } from '../context/ExpensesContext';
import { CATEGORIES, getCategoryTheme } from '../data/categories';
import { useReceiptPicker } from '../hooks/useReceiptPicker';
import { uploadReceipt, getReceiptDetailUrl } from '../services/cloudinary';
import { extractReceiptData, isReceiptAiConfigured } from '../services/receiptAi';
import AppBackground from '../components/AppBackground';
import CategoryFormModal from '../components/CategoryFormModal';
import DatePickerModal from '../components/DatePickerModal';
import {
    formatLiveAmount,
    parseFormattedAmount,
    numberToFormattedInput,
    formatCurrency,
} from '../utils/amountFormat';
import { isSameDay } from '../utils/expenseHelpers';

// funcion para crear o editar gastos
export default function NewExpenseModal({ navigation, route }) {
    const insets = useSafeAreaInsets(); // hook para obtener el borde de la pantalla
    const { colors, isDark, spacing, radii } = useTheme(); // hook para obtener los colores 
    const styles = useMemo(
        () => createStyles(colors, spacing, radii, insets.bottom),
        [colors, spacing, radii, insets.bottom]
    );

  // hook que usa los gastos, categorias, etc del contexto
    const {
        addExpense,
        updateExpense,
        expenses,
        categories,
        addCategory,
        checkCategoryLimit,
        showToast,
    } = useExpenses();
    // usa las categorias del usuario o las prederminadas si no hay ninguna
    const activeCategories = categories && categories.length > 0 ? categories : CATEGORIES;
  // variable para controlar la visibilidad del modal de categorias
    const [newCatModalVisible, setNewCatModalVisible] = useState(false);
    // Si recibe expenseId por parámetros, entra en modo edición cargando ese gasto
    const editingId = route?.params?.expenseId;
    const editingExpense = editingId
        ? (expenses || []).find((e) => String(e.id) === String(editingId))
        : null;
    const isEditing = Boolean(editingExpense);

    // Hook para sacar foto o elegir de galería y optimizar la imagen
    const {
        receiptUri,
        receiptBase64,
        isProcessing,
        takePhoto,
        pickFromGallery,
        clearReceipt,
    } = useReceiptPicker();

    // Estados del formulario (precargados si estamos editando)
    const [nombre, setNombre] = useState(editingExpense?.title ?? ''); // descripción o comercio
    const [monto, setMonto] = useState(
        editingExpense ? numberToFormattedInput(editingExpense.amount) : '' // monto formateado para el input
    );
    const [categoria, setCategoria] = useState(
        editingExpense?.category || activeCategories[0]?.name || 'Alimentación' // categoría inicial
    );
    const [notas, setNotas] = useState(editingExpense?.notes ?? ''); // notas opcionales
    // Calcula la fecha inicial: usa la del gasto si se está editando (y es válida), o la fecha de hoy
    const initialDate = useMemo(() => {
        if (editingExpense?.createdAt) {
            const parsed = new Date(editingExpense.createdAt); // convierte el texto ISO a Date
            if (!Number.isNaN(parsed.getTime())) return parsed; // si es válida, la usa
        }
        return new Date(); // si es un gasto nuevo, arranca con la fecha actual
    }, [editingExpense?.createdAt]);

    const [selectedDate, setSelectedDate] = useState(initialDate); // fecha elegida para el gasto
    const [datePickerVisible, setDatePickerVisible] = useState(false); // controla si el calendario está abierto
    const [existingReceiptUrl, setExistingReceiptUrl] = useState(
        editingExpense?.receiptUrl || null // URL del comprobante ya guardado (solo al editar)
    );
    
    const [isUploading, setIsUploading] = useState(false); // true mientras sube la foto a Cloudinary
    const [isAnalyzing, setIsAnalyzing] = useState(false); // true mientras Gemini analiza el ticket
    const [aiMessage, setAiMessage] = useState(''); // feedback del análisis con IA
    const lastAnalyzedRef = useRef(null); // evita analizar dos veces la misma imagen
    const hasManualCategoryRef = useRef(Boolean(editingExpense)); // evita que la IA pise una categoría elegida a mano
    const hasManualDateRef = useRef(Boolean(editingExpense)); // evita que la IA pise una fecha elegida a mano

    const isBusy = isProcessing || isUploading || isAnalyzing;

    // Envía la imagen Base64 a Gemini y autocompleta los campos vacíos (o todos si overwriteExisting=true)
    const analizarComprobante = async (base64Data, overwriteExisting = false) => {
        if (!base64Data || !isReceiptAiConfigured()) return; // sale si no hay imagen o falta la API key

        setIsAnalyzing(true);
        setAiMessage('');
        try {
            // Llama a la API de Gemini pasando la imagen en Base64 y los nombres de categorías activas
            const extracted = await extractReceiptData(
                base64Data,
                activeCategories.map((c) => c.name)
            );
            let fieldsUpdated = 0; // cuenta cuántos campos se pudieron completar

            // Completa el título solo si está vacío o si el usuario pidió releer todo
            if (extracted.title && (overwriteExisting || !nombre.trim())) {
                setNombre(extracted.title);
                fieldsUpdated++;
            }

            // Completa el monto formateado solo si está vacío o si se pidió sobrescribir
            if (extracted.amount !== null && (overwriteExisting || !String(monto).trim())) {
                setMonto(numberToFormattedInput(extracted.amount));
                fieldsUpdated++;
            }

            // Completa la categoría si el usuario no la eligió manualmente antes
            if (extracted.category && (overwriteExisting || !hasManualCategoryRef.current)) {
                setCategoria(extracted.category);
                fieldsUpdated++;
            }

            // Completa la fecha si es válida y el usuario no la eligió manualmente antes
            if (extracted.date && (overwriteExisting || !hasManualDateRef.current)) {
                const parsedAiDate = new Date(extracted.date);
                if (!Number.isNaN(parsedAiDate.getTime())) {
                    setSelectedDate(parsedAiDate);
                    fieldsUpdated++;
                }
            }

            // Completa las notas si están vacías o si se pidió sobrescribir
            if (extracted.notes && (overwriteExisting || !notas.trim())) {
                setNotas(extracted.notes);
                fieldsUpdated++;
            }

            // Muestra feedback según si la IA pudo extraer datos o no
            setAiMessage(
                fieldsUpdated > 0
                    ? 'Datos completados automáticamente desde el ticket.'
                    : 'No se distinguieron datos claros en la imagen.'
            );
        } catch (error) {
            console.warn('[ReceiptAI] No se pudo leer el comprobante:', error.message);
            setAiMessage('No pudimos leer el ticket automáticamente. Completalo a mano.');
        } finally {
            setIsAnalyzing(false); // siempre apaga el spinner al terminar
        }
    };

    // Cuando llega una foto nueva en Base64, dispara el análisis automático con IA
    useEffect(() => {
        if (!receiptBase64) {
            lastAnalyzedRef.current = null;
            setAiMessage('');
            return;
        }
        if (lastAnalyzedRef.current === receiptBase64) return;
        lastAnalyzedRef.current = receiptBase64;
        analizarComprobante(receiptBase64, false);
    }, [receiptBase64]);

    // Guarda el gasto en Firestore, verifica si superó el límite mensual de la categoría y cierra el modal
    const finalizarGuardado = (nombreLimpio, montoNumerico, receiptUrl = null) => {
        const payload = {
            title: nombreLimpio,
            amount: montoNumerico,
            category: categoria,
            notes: notas.trim(),
            receiptUrl,
            createdAt: selectedDate.toISOString(),
        };

        // Actualiza el gasto existente o crea uno nuevo
        if (isEditing) {
            updateExpense(editingExpense.id, payload);
        } else {
            addExpense(payload);
        }

        // Comprueba si con este gasto se superó el límite mensual de la categoría
        const limitWarning = checkCategoryLimit({
            categoryName: categoria,
            amount: montoNumerico,
            excludeExpenseId: isEditing ? editingExpense.id : null,
            targetDate: selectedDate.toISOString(),
        });

        // Limpia los campos del formulario
        setNombre('');
        setMonto('');
        setNotas('');
        clearReceipt();

        // Si superó el límite mensual, muestra un toast rojo de advertencia
        if (limitWarning) {
            showToast(
                `Límite superado en ${limitWarning.categoryName}: ${formatCurrency(limitWarning.monthlyTotal)} / ${formatCurrency(limitWarning.limit)}`,
                'warning',
                4500
            );
        }

        // Cierra el modal y vuelve a la pantalla anterior
        if (navigation && navigation.goBack) {
            navigation.goBack();
        }
    };

    // Pregunta si el usuario quiere reemplazar el comprobante con cámara o galería
    const replaceReceipt = () => {
        Alert.alert('Reemplazar comprobante', 'Elegí cómo querés cargar el nuevo comprobante.', [
            { text: 'Cámara', onPress: takePhoto },
            { text: 'Galería', onPress: pickFromGallery },
            { text: 'Cancelar', style: 'cancel' },
        ]);
    };

    // Valida los campos obligatorios, sube el comprobante a Cloudinary si hay foto nueva y guarda el gasto
    const handleGuardar = async () => {
        const nombreLimpio = nombre.trim();
        const montoNumerico = parseFormattedAmount(monto); // convierte el texto formateado a número

        if (!nombreLimpio) {
            Alert.alert('Campo requerido', 'Ingresá una descripción o comercio para el gasto.');
            return;
        }

        if (!Number.isFinite(montoNumerico) || montoNumerico <= 0) {
            Alert.alert('Monto inválido', 'Ingresá un monto mayor a 0.');
            return;
        }

        // Impide guardar gastos con fecha futura
        const endOfToday = new Date();
        endOfToday.setHours(23, 59, 59, 999);
        if (selectedDate.getTime() > endOfToday.getTime()) {
            Alert.alert('Fecha inválida', 'No podés registrar un gasto con una fecha futura.');
            return;
        }

        // Si hay una foto nueva, primero la sube a Cloudinary para obtener la URL pública
        if (receiptUri) {
            setIsUploading(true);
            try {
                const uploadedUrl = await uploadReceipt(receiptUri, receiptBase64);
                finalizarGuardado(nombreLimpio, montoNumerico, uploadedUrl);
            } catch (error) {
                console.error('Error al subir comprobante:', error);
                // Si falla (ej. sin internet), permite guardar el gasto sin el comprobante
                Alert.alert(
                    'No se pudo subir el comprobante',
                    error.message || 'Verificá tu conexión a internet e intentá nuevamente.',
                    [
                        { text: 'Reintentar luego', style: 'cancel' },
                        {
                            text: 'Guardar sin comprobante',
                            onPress: () =>
                                finalizarGuardado(nombreLimpio, montoNumerico, existingReceiptUrl),
                        },
                    ]
                );
            } finally {
                setIsUploading(false);
            }
            return;
        }

        // Si no hay foto nueva, guarda directamente conservando el comprobante anterior (si existía)
        finalizarGuardado(nombreLimpio, montoNumerico, existingReceiptUrl);
    };

    return (
        <AppBackground>
            <KeyboardAvoidingView
                style={styles.keyboardContainer}
                behavior={Platform.OS === 'ios' ? 'padding' : undefined}
            >
                <ScrollView
                    contentContainerStyle={styles.scrollContainer}
                    keyboardShouldPersistTaps="handled"
                    showsVerticalScrollIndicator={false}
                >
                    {/* Comprobante + Escaneo IA arriba para autocompletar sin escribir */}
                    <View style={styles.sectionCard}>
                        <View style={styles.labelRow}>
                            <Text style={styles.sectionLabel}>Comprobante</Text>
                            <View style={styles.tagPill}>
                                <Ionicons
                                    name={
                                        isReceiptAiConfigured()
                                            ? 'sparkles-outline'
                                            : 'document-outline'
                                    }
                                    size={12}
                                    color={colors.primary}
                                />
                                <Text style={styles.tagPillText}>
                                    {isReceiptAiConfigured() ? 'Autocompleta con IA' : 'Opcional'}
                                </Text>
                            </View>
                        </View>

                        {isProcessing ? (
                            <View style={styles.processingBox}>
                                <ActivityIndicator size="small" color={colors.primary} />
                                <Text style={styles.processingText}>Optimizando imagen...</Text>
                            </View>
                        ) : receiptUri ? (
                            <View>
                                <Image source={{ uri: receiptUri }} style={styles.previewImage} />

                                {isAnalyzing ? (
                                    <View style={styles.aiStatusBox}>
                                        <ActivityIndicator size="small" color={colors.primary} />
                                        <Text style={styles.aiStatusText}>
                                            Leyendo datos del ticket con IA...
                                        </Text>
                                    </View>
                                ) : aiMessage ? (
                                    <View style={styles.aiStatusBox}>
                                        <Ionicons
                                            name="sparkles-outline"
                                            size={15}
                                            color={colors.primary}
                                        />
                                        <Text style={styles.aiStatusText}>{aiMessage}</Text>
                                    </View>
                                ) : null}

                                <View style={styles.previewActionsRow}>
                                    {isReceiptAiConfigured() && receiptBase64 ? (
                                        <Pressable
                                            style={[
                                                styles.previewActionBtn,
                                                isBusy && styles.buttonDisabled,
                                            ]}
                                            onPress={() => analizarComprobante(receiptBase64, true)}
                                            disabled={isBusy}
                                            accessibilityRole="button"
                                        >
                                            <Ionicons
                                                name="sparkles-outline"
                                                size={15}
                                                color={colors.primary}
                                            />
                                            <Text style={styles.previewActionText}>
                                                Releer con IA
                                            </Text>
                                        </Pressable>
                                    ) : (
                                        <Pressable
                                            style={[
                                                styles.previewActionBtn,
                                                isBusy && styles.buttonDisabled,
                                            ]}
                                            onPress={takePhoto}
                                            disabled={isBusy}
                                            accessibilityRole="button"
                                        >
                                            <Ionicons
                                                name="camera-reverse-outline"
                                                size={15}
                                                color={colors.text}
                                            />
                                            <Text style={styles.previewActionText}>
                                                Volver a tomar
                                            </Text>
                                        </Pressable>
                                    )}

                                    <Pressable
                                        style={[styles.removeBtn, isBusy && styles.buttonDisabled]}
                                        onPress={clearReceipt}
                                        disabled={isBusy}
                                        accessibilityRole="button"
                                    >
                                        <Ionicons
                                            name="trash-outline"
                                            size={15}
                                            color={colors.danger}
                                        />
                                        <Text style={styles.removeBtnText}>Quitar</Text>
                                    </Pressable>
                                </View>
                            </View>
                        ) : existingReceiptUrl ? (
                            <View>
                                <Image
                                    source={{ uri: getReceiptDetailUrl(existingReceiptUrl) }}
                                    style={styles.previewImage}
                                />
                                <View style={styles.previewActionsRow}>
                                    <Pressable
                                        style={[
                                            styles.previewActionBtn,
                                            isBusy && styles.buttonDisabled,
                                        ]}
                                        onPress={replaceReceipt}
                                        disabled={isBusy}
                                        accessibilityRole="button"
                                    >
                                        <Ionicons
                                            name="camera-reverse-outline"
                                            size={15}
                                            color={colors.text}
                                        />
                                        <Text style={styles.previewActionText}>Reemplazar</Text>
                                    </Pressable>

                                    <Pressable
                                        style={[styles.removeBtn, isBusy && styles.buttonDisabled]}
                                        onPress={() => setExistingReceiptUrl(null)}
                                        disabled={isBusy}
                                        accessibilityRole="button"
                                    >
                                        <Ionicons
                                            name="trash-outline"
                                            size={15}
                                            color={colors.danger}
                                        />
                                        <Text style={styles.removeBtnText}>Quitar</Text>
                                    </Pressable>
                                </View>
                            </View>
                        ) : (
                            <View style={styles.receiptButtonsRow}>
                                <Pressable
                                    style={({ pressed }) => [
                                        styles.receiptButton,
                                        pressed && styles.receiptButtonPressed,
                                    ]}
                                    onPress={takePhoto}
                                    accessibilityRole="button"
                                    accessibilityLabel="Fotografiar comprobante"
                                >
                                    <Ionicons
                                        name="camera-outline"
                                        size={18}
                                        color={colors.primary}
                                    />
                                    <Text style={styles.receiptButtonText}>Cámara</Text>
                                </Pressable>

                                <Pressable
                                    style={({ pressed }) => [
                                        styles.receiptButton,
                                        pressed && styles.receiptButtonPressed,
                                    ]}
                                    onPress={pickFromGallery}
                                    accessibilityRole="button"
                                    accessibilityLabel="Elegir comprobante de la galería"
                                >
                                    <Ionicons
                                        name="images-outline"
                                        size={18}
                                        color={colors.primary}
                                    />
                                    <Text style={styles.receiptButtonText}>Galería</Text>
                                </Pressable>
                            </View>
                        )}
                    </View>

                    {/* Tarjeta agrupada con los campos del gasto */}
                    <View style={styles.sectionCard}>
                        <View style={styles.fieldGroup}>
                            <Text style={styles.label}>Monto *</Text>
                            <View style={styles.amountWrapper}>
                                <Text style={styles.currencyPrefix}>$</Text>
                                <TextInput
                                    style={styles.amountInput}
                                    placeholder="0"
                                    placeholderTextColor={colors.placeholder}
                                    keyboardType="decimal-pad"
                                    value={monto}
                                    onChangeText={(txt) => setMonto(formatLiveAmount(txt))}
                                    accessibilityLabel="Monto del gasto"
                                />
                            </View>
                        </View>

                        <View style={styles.fieldGroup}>
                            <Text style={styles.label}>Descripción o comercio *</Text>
                            <TextInput
                                style={styles.input}
                                placeholder="Ej. Supermercado, Farmacia, Subte..."
                                placeholderTextColor={colors.placeholder}
                                value={nombre}
                                onChangeText={setNombre}
                                accessibilityLabel="Descripción o comercio"
                            />
                        </View>

                        <View style={styles.fieldGroup}>
                            <Text style={styles.label}>Categoría</Text>
                            <View style={styles.chipsContainer}>
                                {activeCategories.map((cat) => {
                                    const isSelected = categoria === cat.name;
                                    const catTheme = getCategoryTheme(
                                        cat.name,
                                        isDark,
                                        activeCategories
                                    );
                                    return (
                                        <Pressable
                                            key={cat.id}
                                            onPress={() => {
                                                hasManualCategoryRef.current = true;
                                                setCategoria(cat.name);
                                            }}
                                            accessibilityRole="button"
                                            accessibilityState={{ selected: isSelected }}
                                            style={[
                                                styles.chip,
                                                isSelected && {
                                                    backgroundColor: catTheme.bg,
                                                },
                                            ]}
                                        >
                                            <Ionicons
                                                name={cat.icon}
                                                size={15}
                                                color={
                                                    isSelected ? catTheme.text : colors.textMuted
                                                }
                                            />
                                            <Text
                                                style={[
                                                    styles.chipText,
                                                    isSelected && {
                                                        color: catTheme.text,
                                                        fontWeight: '600',
                                                    },
                                                ]}
                                            >
                                                {cat.name}
                                            </Text>
                                        </Pressable>
                                    );
                                })}

                                {/* Atajo rápido para crear una categoría sin salir del gasto */}
                                <Pressable
                                    onPress={() => setNewCatModalVisible(true)}
                                    accessibilityRole="button"
                                    accessibilityLabel="Crear nueva categoría"
                                    style={styles.addCatChip}
                                >
                                    <Ionicons name="add" size={16} color={colors.primary} />
                                    <Text style={styles.addCatChipText}>Nueva</Text>
                                </Pressable>
                            </View>
                        </View>

                        <View style={styles.fieldGroup}>
                            <Text style={styles.label}>Fecha</Text>
                            {(() => {
                                const today = new Date();
                                const yesterday = new Date();
                                yesterday.setDate(today.getDate() - 1);
                                const isTodaySelected = isSameDay(selectedDate, today);
                                const isYesterdaySelected = isSameDay(selectedDate, yesterday);
                                const isCustomSelected = !isTodaySelected && !isYesterdaySelected;

                                const selectPresetDate = (d) => {
                                    hasManualDateRef.current = true;
                                    setSelectedDate(d);
                                };

                                return (
                                    <View style={styles.chipsContainer}>
                                        <Pressable
                                            onPress={() => selectPresetDate(new Date())}
                                            accessibilityRole="button"
                                            style={[
                                                styles.chip,
                                                isTodaySelected && styles.dateChipActive,
                                            ]}
                                        >
                                            <Text
                                                style={[
                                                    styles.chipText,
                                                    isTodaySelected && styles.dateChipTextActive,
                                                ]}
                                            >
                                                Hoy
                                            </Text>
                                        </Pressable>

                                        <Pressable
                                            onPress={() => {
                                                const y = new Date();
                                                y.setDate(y.getDate() - 1);
                                                selectPresetDate(y);
                                            }}
                                            accessibilityRole="button"
                                            style={[
                                                styles.chip,
                                                isYesterdaySelected && styles.dateChipActive,
                                            ]}
                                        >
                                            <Text
                                                style={[
                                                    styles.chipText,
                                                    isYesterdaySelected &&
                                                        styles.dateChipTextActive,
                                                ]}
                                            >
                                                Ayer
                                            </Text>
                                        </Pressable>

                                        <Pressable
                                            onPress={() => setDatePickerVisible(true)}
                                            accessibilityRole="button"
                                            style={[
                                                styles.chip,
                                                isCustomSelected && styles.dateChipActive,
                                            ]}
                                        >
                                            <Ionicons
                                                name="calendar-outline"
                                                size={14}
                                                color={
                                                    isCustomSelected
                                                        ? colors.filterActiveText
                                                        : colors.textMuted
                                                }
                                            />
                                            <Text
                                                style={[
                                                    styles.chipText,
                                                    isCustomSelected && styles.dateChipTextActive,
                                                ]}
                                            >
                                                {isCustomSelected
                                                    ? selectedDate.toLocaleDateString('es-AR', {
                                                          day: 'numeric',
                                                          month: 'short',
                                                          year: 'numeric',
                                                      })
                                                    : 'Elegir fecha'}
                                            </Text>
                                        </Pressable>
                                    </View>
                                );
                            })()}
                        </View>

                        <View style={styles.lastFieldGroup}>
                            <Text style={styles.label}>Notas (opcional)</Text>
                            <TextInput
                                style={[styles.input, styles.textArea]}
                                placeholder="Detalle adicional..."
                                placeholderTextColor={colors.placeholder}
                                value={notas}
                                onChangeText={setNotas}
                                multiline
                                numberOfLines={3}
                                accessibilityLabel="Notas adicionales"
                            />
                        </View>
                    </View>

                    {/* Botones finales estilo píldora */}
                    <View style={styles.actionsSection}>
                        <Pressable
                            style={({ pressed }) => [
                                styles.primaryButton,
                                pressed && !isBusy && styles.primaryButtonPressed,
                                isBusy && styles.buttonDisabled,
                            ]}
                            onPress={handleGuardar}
                            disabled={isBusy}
                            accessibilityRole="button"
                        >
                            {isUploading ? (
                                <>
                                    <ActivityIndicator size="small" color={colors.onPrimary} />
                                    <Text style={styles.primaryButtonText}>
                                        Subiendo comprobante...
                                    </Text>
                                </>
                            ) : (
                                <Text style={styles.primaryButtonText}>
                                    {isEditing ? 'Guardar cambios' : 'Guardar gasto'}
                                </Text>
                            )}
                        </Pressable>

                        {navigation && navigation.canGoBack && navigation.canGoBack() ? (
                            <Pressable
                                style={[styles.cancelButton, isBusy && styles.buttonDisabled]}
                                onPress={() => navigation.goBack()}
                                disabled={isBusy}
                                accessibilityRole="button"
                            >
                                <Text style={styles.cancelButtonText}>Cancelar</Text>
                            </Pressable>
                        ) : null}
                    </View>
                    <CategoryFormModal
                        visible={newCatModalVisible}
                        onClose={() => setNewCatModalVisible(false)}
                        onSubmit={(data) => {
                            const res = addCategory(data);
                            if (res.ok && res.category) {
                                setCategoria(res.category.name);
                            }
                            return res;
                        }}
                    />

                    <DatePickerModal
                        visible={datePickerVisible}
                        value={selectedDate}
                        onSelect={(d) => {
                            hasManualDateRef.current = true;
                            setSelectedDate(d);
                        }}
                        onClose={() => setDatePickerVisible(false)}
                    />
                </ScrollView>
            </KeyboardAvoidingView>
        </AppBackground>
    );
}

const createStyles = (colors, spacing, radii, bottomInset) =>
    StyleSheet.create({
        keyboardContainer: {
            flex: 1,
        },
        scrollContainer: {
            flexGrow: 1,
            paddingHorizontal: spacing.xl,
            paddingTop: spacing.md,
            paddingBottom: Math.max(bottomInset + 24, 36),
            gap: spacing.lg,
        },
        sectionCard: {
            backgroundColor: colors.card,
            borderRadius: radii.lg,
            padding: 18,
        },
        fieldGroup: {
            marginBottom: 18,
        },
        lastFieldGroup: {
            marginBottom: 0,
        },
        labelRow: {
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 12,
        },
        sectionLabel: {
            fontSize: 14,
            fontWeight: '600',
            color: colors.text,
        },
        tagPill: {
            flexDirection: 'row',
            alignItems: 'center',
            gap: 4,
            backgroundColor: colors.primarySoft,
            paddingHorizontal: 10,
            paddingVertical: 4,
            borderRadius: radii.pill,
        },
        tagPillText: {
            fontSize: 11,
            fontWeight: '600',
            color: colors.primary,
        },
        label: {
            fontSize: 13,
            fontWeight: '600',
            color: colors.textSecondary,
            marginBottom: 8,
        },
        amountWrapper: {
            flexDirection: 'row',
            alignItems: 'center',
            backgroundColor: colors.background,
            borderRadius: radii.md,
            paddingHorizontal: 16,
            minHeight: 54,
        },
        currencyPrefix: {
            fontSize: 22,
            fontWeight: '600',
            color: colors.textMuted,
            marginRight: 6,
        },
        amountInput: {
            flex: 1,
            fontSize: 24,
            fontWeight: '700',
            color: colors.text,
            paddingVertical: 10,
            fontVariant: ['tabular-nums'],
        },
        input: {
            backgroundColor: colors.background,
            borderRadius: radii.md,
            paddingHorizontal: 14,
            paddingVertical: 12,
            minHeight: 48,
            fontSize: 15,
            color: colors.text,
        },
        textArea: {
            minHeight: 82,
            textAlignVertical: 'top',
        },
        chipsContainer: {
            flexDirection: 'row',
            flexWrap: 'wrap',
            gap: 8,
        },
        chip: {
            minHeight: 38,
            flexDirection: 'row',
            alignItems: 'center',
            gap: 6,
            paddingHorizontal: 13,
            borderRadius: radii.pill,
            backgroundColor: colors.background,
        },
        chipText: {
            fontSize: 13,
            fontWeight: '500',
            color: colors.textSecondary,
        },
        dateChipActive: {
            backgroundColor: colors.filterActiveBg,
        },
        dateChipTextActive: {
            color: colors.filterActiveText,
            fontWeight: '600',
        },
        addCatChip: {
            minHeight: 38,
            flexDirection: 'row',
            alignItems: 'center',
            gap: 4,
            paddingHorizontal: 13,
            borderRadius: radii.pill,
            backgroundColor: colors.primarySoft,
        },
        addCatChipText: {
            fontSize: 13,
            fontWeight: '600',
            color: colors.primary,
        },
        receiptButtonsRow: {
            flexDirection: 'row',
            gap: 10,
        },
        receiptButton: {
            flex: 1,
            minHeight: 46,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 7,
            borderRadius: radii.pill,
            backgroundColor: colors.background,
        },
        receiptButtonPressed: {
            backgroundColor: colors.surfaceAlt,
        },
        receiptButtonText: {
            fontSize: 14,
            fontWeight: '600',
            color: colors.text,
        },
        processingBox: {
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            paddingVertical: 18,
            borderRadius: radii.md,
            backgroundColor: colors.background,
            gap: 8,
        },
        processingText: {
            fontSize: 13,
            color: colors.textSecondary,
            fontWeight: '500',
        },
        previewImage: {
            width: '100%',
            height: 170,
            borderRadius: radii.md,
            marginBottom: 10,
            resizeMode: 'cover',
        },
        aiStatusBox: {
            flexDirection: 'row',
            alignItems: 'center',
            backgroundColor: colors.primarySoft,
            borderRadius: radii.sm,
            paddingVertical: 8,
            paddingHorizontal: 10,
            marginBottom: 10,
            gap: 6,
        },
        aiStatusText: {
            fontSize: 12,
            fontWeight: '600',
            color: colors.primary,
            flex: 1,
        },
        previewActionsRow: {
            flexDirection: 'row',
            gap: 10,
        },
        previewActionBtn: {
            flex: 1,
            minHeight: 42,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            borderRadius: radii.pill,
            backgroundColor: colors.background,
            gap: 6,
        },
        previewActionText: {
            fontSize: 13,
            fontWeight: '600',
            color: colors.text,
        },
        removeBtn: {
            flex: 1,
            minHeight: 42,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            borderRadius: radii.pill,
            backgroundColor: colors.dangerBg,
            gap: 6,
        },
        removeBtnText: {
            fontSize: 13,
            fontWeight: '600',
            color: colors.danger,
        },
        actionsSection: {
            gap: 8,
        },
        primaryButton: {
            minHeight: 52,
            backgroundColor: colors.darkAction,
            borderRadius: radii.pill,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 8,
        },
        primaryButtonPressed: {
            backgroundColor: colors.darkActionPressed,
        },
        primaryButtonText: {
            color: colors.onPrimary,
            fontSize: 15,
            fontWeight: '600',
        },
        buttonDisabled: {
            opacity: 0.58,
        },
        cancelButton: {
            minHeight: 44,
            borderRadius: radii.pill,
            alignItems: 'center',
            justifyContent: 'center',
        },
        cancelButtonText: {
            color: colors.textMuted,
            fontSize: 14,
            fontWeight: '600',
        },
    });