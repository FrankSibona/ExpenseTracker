import React, { useState, useMemo, useEffect, useRef } from 'react';
import { useTheme } from '../theme/theme';
import {
    StyleSheet,
    Text,
    View,
    TextInput,
    TouchableOpacity,
    Alert,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    Image,
    ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useExpenses } from '../context/ExpensesContext';
import { CATEGORIES } from '../data/categories';
import { useReceiptPicker } from '../hooks/useReceiptPicker';
import { uploadReceipt, getReceiptDetailUrl } from '../services/cloudinary';
import { extractReceiptData, isReceiptAiConfigured } from '../services/receiptAi';

export default function NewExpenseModal({ navigation, route }) {
    const { colors } = useTheme();
    const styles = useMemo(() => createStyles(colors), [colors]);
    const { addExpense, updateExpense, expenses } = useExpenses();
    const editingId = route?.params?.expenseId;
    const editingExpense = editingId
        ? (expenses || []).find((e) => String(e.id) === String(editingId))
        : null;
    const isEditing = Boolean(editingExpense);
    const {
        receiptUri,
        receiptBase64,
        isProcessing,
        takePhoto,
        pickFromGallery,
        clearReceipt,
    } = useReceiptPicker();

    const [nombre, setNombre] = useState(editingExpense?.title ?? '');
    const [monto, setMonto] = useState(editingExpense ? String(editingExpense.amount) : '');
    const [categoria, setCategoria] = useState(
        editingExpense?.category || CATEGORIES[0]?.name || 'Alimentación'
    );
    const [notas, setNotas] = useState(editingExpense?.notes ?? '');
    const [existingReceiptUrl, setExistingReceiptUrl] = useState(editingExpense?.receiptUrl || null);
    const [isUploading, setIsUploading] = useState(false);
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [aiMessage, setAiMessage] = useState('');
    const lastAnalyzedRef = useRef(null);

    const isBusy = isProcessing || isUploading || isAnalyzing;

    const analizarComprobante = async (base64Data, overwriteExisting = false) => {
        if (!base64Data || !isReceiptAiConfigured()) return;

        setIsAnalyzing(true);
        setAiMessage('');
        try {
            const extracted = await extractReceiptData(base64Data);
            let fieldsUpdated = 0;

            if (extracted.title) {
                setNombre((prev) => {
                    if (overwriteExisting || !prev.trim()) {
                        fieldsUpdated++;
                        return extracted.title;
                    }
                    return prev;
                });
            }

            if (extracted.amount !== null) {
                setMonto((prev) => {
                    if (overwriteExisting || !String(prev).trim()) {
                        fieldsUpdated++;
                        return String(extracted.amount);
                    }
                    return prev;
                });
            }

            if (extracted.category) {
                setCategoria(extracted.category);
                fieldsUpdated++;
            }

            if (extracted.notes) {
                setNotas((prev) => {
                    if (overwriteExisting || !prev.trim()) {
                        return extracted.notes;
                    }
                    return prev;
                });
            }

            setAiMessage(
                fieldsUpdated > 0
                    ? 'Datos completados automáticamente desde el comprobante.'
                    : 'No se detectaron datos claros en la imagen.'
            );
        } catch (error) {
            console.warn('[ReceiptAI] No se pudo leer el comprobante:', error.message);
            setAiMessage('No pudimos leer el ticket automáticamente. Completá los campos a mano.');
        } finally {
            setIsAnalyzing(false);
        }
    };

    // Analiza automáticamente cada vez que el usuario captura o elige una foto nueva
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

    const finalizarGuardado = (nombreLimpio, montoNumerico, receiptUrl = null) => {
        const payload = {
            title: nombreLimpio,
            amount: montoNumerico,
            category: categoria,
            notes: notas.trim(),
            receiptUrl,
        };

        if (isEditing) {
            updateExpense(editingExpense.id, payload);
        } else {
            addExpense({ ...payload, createdAt: new Date().toISOString() });
        }

        setNombre('');
        setMonto('');
        setNotas('');
        clearReceipt();
        if (navigation && navigation.goBack) {
            navigation.goBack();
        }
    };

    const replaceReceipt = () => {
        Alert.alert('Reemplazar comprobante', 'Elegí cómo querés cargar el nuevo comprobante.', [
            { text: 'Cámara', onPress: takePhoto },
            { text: 'Galería', onPress: pickFromGallery },
            { text: 'Cancelar', style: 'cancel' },
        ]);
    };

    const handleGuardar = async () => {
        const nombreLimpio = nombre.trim();
        const montoNormalizado = String(monto).replace(',', '.').trim();
        const montoNumerico = parseFloat(montoNormalizado);

        // Validación: nombre no vacío
        if (!nombreLimpio) {
            Alert.alert('Campo requerido', 'Por favor ingresa un nombre para el gasto.');
            return;
        }

        // Validación: monto mayor a 0
        if (!Number.isFinite(montoNumerico) || montoNumerico <= 0) {
            Alert.alert('Monto inválido', 'Por favor ingresa un monto mayor a 0.');
            return;
        }

        if (receiptUri) {
            setIsUploading(true);
            try {
                const uploadedUrl = await uploadReceipt(receiptUri);
                finalizarGuardado(nombreLimpio, montoNumerico, uploadedUrl);
            } catch (error) {
                console.error('Error al subir comprobante:', error);
                Alert.alert(
                    'No se pudo subir el comprobante',
                    error.message || 'Verificá tu conexión a internet e intentá nuevamente.',
                    [
                        { text: 'Reintentar luego', style: 'cancel' },
                        {
                            text: 'Guardar sin comprobante',
                            onPress: () => finalizarGuardado(nombreLimpio, montoNumerico, existingReceiptUrl),
                        },
                    ]
                );
            } finally {
                setIsUploading(false);
            }
            return;
        }

        finalizarGuardado(nombreLimpio, montoNumerico, existingReceiptUrl);
    };

    return (
        <KeyboardAvoidingView
            style={styles.keyboardContainer}
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
            <ScrollView
                contentContainerStyle={styles.scrollContainer}
                keyboardShouldPersistTaps="handled"
                showsVerticalScrollIndicator={false}
            >
                <View style={styles.card}>
                    <View style={styles.headerIconContainer}>
                        <Ionicons name="card-outline" size={28} color={colors.text} />
                    </View>

                    <Text style={styles.title}>{isEditing ? 'Editar Gasto' : 'Nuevo Gasto'}</Text>
                    <Text style={styles.subtitle}>
                        {isReceiptAiConfigured()
                            ? 'Subí tu comprobante para autocompletar con IA o ingresá los datos'
                            : 'Ingresa los detalles para tu registro'}
                    </Text>

                    {/* Sección Comprobante arriba para autocompletar rápido */}
                    <View style={styles.inputGroup}>
                        <Text style={styles.label}>Comprobante (opcional)</Text>

                        {isProcessing ? (
                            <View style={styles.processingBox}>
                                <ActivityIndicator size="small" color={colors.text} />
                                <Text style={styles.processingText}>Optimizando imagen...</Text>
                            </View>
                        ) : receiptUri ? (
                            <View style={styles.previewContainer}>
                                <Image
                                    source={{ uri: receiptUri }}
                                    style={styles.previewImage}
                                />

                                {isAnalyzing ? (
                                    <View style={styles.aiStatusBox}>
                                        <ActivityIndicator size="small" color={colors.primary} />
                                        <Text style={styles.aiStatusText}>Leyendo datos del ticket con IA...</Text>
                                    </View>
                                ) : aiMessage ? (
                                    <View style={styles.aiStatusBox}>
                                        <Ionicons name="sparkles-outline" size={15} color={colors.primary} />
                                        <Text style={styles.aiStatusText}>{aiMessage}</Text>
                                    </View>
                                ) : null}

                                <View style={styles.previewActionsRow}>
                                    {isReceiptAiConfigured() && receiptBase64 ? (
                                        <TouchableOpacity
                                            style={[styles.retakeButton, isBusy && styles.buttonDisabled]}
                                            onPress={() => analizarComprobante(receiptBase64, true)}
                                            disabled={isBusy}
                                            activeOpacity={0.85}
                                        >
                                            <Ionicons name="sparkles-outline" size={16} color={colors.primary} />
                                            <Text style={styles.retakeButtonText}>Leer con IA</Text>
                                        </TouchableOpacity>
                                    ) : (
                                        <TouchableOpacity
                                            style={[styles.retakeButton, isBusy && styles.buttonDisabled]}
                                            onPress={takePhoto}
                                            disabled={isBusy}
                                            activeOpacity={0.85}
                                        >
                                            <Ionicons name="camera-reverse-outline" size={16} color={colors.text} />
                                            <Text style={styles.retakeButtonText}>Volver a tomar</Text>
                                        </TouchableOpacity>
                                    )}

                                    <TouchableOpacity
                                        style={[styles.removeButton, isBusy && styles.buttonDisabled]}
                                        onPress={clearReceipt}
                                        disabled={isBusy}
                                        activeOpacity={0.85}
                                    >
                                        <Ionicons name="trash-outline" size={16} color={colors.danger} />
                                        <Text style={styles.removeButtonText}>Quitar</Text>
                                    </TouchableOpacity>
                                </View>
                            </View>
                        ) : existingReceiptUrl ? (
                            <View style={styles.previewContainer}>
                                <Image
                                    source={{ uri: getReceiptDetailUrl(existingReceiptUrl) }}
                                    style={styles.previewImage}
                                />
                                <View style={styles.previewActionsRow}>
                                    <TouchableOpacity
                                        style={[styles.retakeButton, isBusy && styles.buttonDisabled]}
                                        onPress={replaceReceipt}
                                        disabled={isBusy}
                                        activeOpacity={0.85}
                                    >
                                        <Ionicons name="camera-reverse-outline" size={16} color={colors.text} />
                                        <Text style={styles.retakeButtonText}>Reemplazar</Text>
                                    </TouchableOpacity>

                                    <TouchableOpacity
                                        style={[styles.removeButton, isBusy && styles.buttonDisabled]}
                                        onPress={() => setExistingReceiptUrl(null)}
                                        disabled={isBusy}
                                        activeOpacity={0.85}
                                    >
                                        <Ionicons name="trash-outline" size={16} color={colors.danger} />
                                        <Text style={styles.removeButtonText}>Quitar</Text>
                                    </TouchableOpacity>
                                </View>
                            </View>
                        ) : (
                            <View style={styles.receiptButtonsRow}>
                                <TouchableOpacity
                                    style={styles.receiptButton}
                                    onPress={takePhoto}
                                    activeOpacity={0.85}
                                >
                                    <Ionicons name="camera-outline" size={16} color={colors.textSecondary} style={{ marginRight: 6 }} />
                                    <Text style={styles.receiptButtonText}>Fotografiar ticket</Text>
                                </TouchableOpacity>

                                <TouchableOpacity
                                    style={styles.receiptButton}
                                    onPress={pickFromGallery}
                                    activeOpacity={0.85}
                                >
                                    <Ionicons name="images-outline" size={16} color={colors.textSecondary} style={{ marginRight: 6 }} />
                                    <Text style={styles.receiptButtonText}>Elegir de galería</Text>
                                </TouchableOpacity>
                            </View>
                        )}
                    </View>

                    {/* Campo Nombre */}
                    <View style={styles.inputGroup}>
                        <Text style={styles.label}>Descripción / Comercio *</Text>
                        <View style={styles.inputWrapper}>
                            <Ionicons name="pricetag-outline" size={18} color={colors.placeholder} style={styles.inputIcon} />
                            <TextInput
                                style={styles.input}
                                placeholder="Ej. Supermercado"
                                placeholderTextColor={colors.placeholder}
                                value={nombre}
                                onChangeText={setNombre}
                            />
                        </View>
                    </View>

                    {/* Campo Monto */}
                    <View style={styles.inputGroup}>
                        <Text style={styles.label}>Monto *</Text>
                        <View style={styles.inputWrapper}>
                            <Ionicons name="cash-outline" size={18} color={colors.placeholder} style={styles.inputIcon} />
                            <TextInput
                                style={styles.input}
                                placeholder="Ej. 25000"
                                placeholderTextColor={colors.placeholder}
                                keyboardType="numeric"
                                value={monto}
                                onChangeText={setMonto}
                            />
                        </View>
                    </View>

                    {/* Selector de Categoría mediante chips */}
                    <View style={styles.inputGroup}>
                        <Text style={styles.label}>Categoría</Text>
                        <View style={styles.chipsContainer}>
                            {CATEGORIES.map((cat) => {
                                const isSelected = categoria === cat.name;
                                return (
                                    <TouchableOpacity
                                        key={cat.id}
                                        style={[
                                            styles.chip,
                                            isSelected && { backgroundColor: cat.color, borderColor: cat.color },
                                        ]}
                                        onPress={() => setCategoria(cat.name)}
                                    >
                                        <Text style={[styles.chipText, isSelected && styles.chipTextSelected]}>
                                            {cat.name}
                                        </Text>
                                    </TouchableOpacity>
                                );
                            })}
                        </View>
                    </View>

                    {/* Campo Notas */}
                    <View style={styles.inputGroup}>
                        <Text style={styles.label}>Notas (opcional)</Text>
                        <TextInput
                            style={[styles.input, styles.textArea]}
                            placeholder="Notas adicionales..."
                            placeholderTextColor={colors.placeholder}
                            value={notas}
                            onChangeText={setNotas}
                            multiline
                            numberOfLines={3}
                        />
                    </View>

                    {/* Botón Guardar */}
                    <TouchableOpacity
                        style={[styles.primaryButton, isBusy && styles.buttonDisabled]}
                        onPress={handleGuardar}
                        disabled={isBusy}
                        activeOpacity={0.85}
                    >
                        {isUploading ? (
                            <>
                                <ActivityIndicator size="small" color="#ffffff" style={styles.buttonIcon} />
                                <Text style={styles.primaryButtonText}>Subiendo comprobante...</Text>
                            </>
                        ) : (
                            <>
                                <Ionicons name="checkmark-circle-outline" size={20} color="#ffffff" style={styles.buttonIcon} />
                                <Text style={styles.primaryButtonText}>{isEditing ? 'Guardar Cambios' : 'Guardar Gasto'}</Text>
                            </>
                        )}
                    </TouchableOpacity>

                    {/* Botón Cancelar */}
                    {navigation && navigation.canGoBack && navigation.canGoBack() && (
                        <TouchableOpacity
                            style={[styles.secondaryButton, isBusy && styles.buttonDisabled]}
                            onPress={() => navigation.goBack()}
                            disabled={isBusy}
                            activeOpacity={0.85}
                        >
                            <Text style={styles.secondaryButtonText}>Cancelar</Text>
                        </TouchableOpacity>
                    )}
                </View>
            </ScrollView>
        </KeyboardAvoidingView>
    );
}

const createStyles = (colors) => StyleSheet.create({
    keyboardContainer: {
        flex: 1,
        backgroundColor: colors.background,
    },
    scrollContainer: {
        flexGrow: 1,
        justifyContent: 'center',
        paddingHorizontal: 20,
        paddingVertical: 32,
    },
    card: {
        backgroundColor: colors.card,
        borderRadius: 20,
        paddingHorizontal: 24,
        paddingVertical: 28,
        borderWidth: 1,
        borderColor: colors.border,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.06,
        shadowRadius: 10,
        elevation: 3,
    },
    headerIconContainer: {
        width: 52,
        height: 52,
        borderRadius: 26,
        backgroundColor: colors.surfaceAlt,
        alignItems: 'center',
        justifyContent: 'center',
        alignSelf: 'center',
        marginBottom: 14,
    },
    title: {
        fontSize: 22,
        fontWeight: '800',
        color: colors.text,
        textAlign: 'center',
        marginBottom: 4,
    },
    subtitle: {
        fontSize: 14,
        color: colors.textMuted,
        textAlign: 'center',
        marginBottom: 24,
    },
    inputGroup: {
        marginBottom: 18,
    },
    label: {
        fontSize: 13,
        fontWeight: '700',
        color: colors.textSecondary,
        marginBottom: 8,
    },
    inputWrapper: {
        flexDirection: 'row',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: colors.borderStrong,
        borderRadius: 12,
        backgroundColor: colors.card,
        paddingHorizontal: 12,
    },
    inputIcon: {
        marginRight: 8,
    },
    input: {
        flex: 1,
        paddingVertical: 12,
        fontSize: 15,
        color: colors.text,
    },
    textArea: {
        borderWidth: 1,
        borderColor: colors.borderStrong,
        borderRadius: 12,
        padding: 12,
        height: 80,
        textAlignVertical: 'top',
    },
    chipsContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
    },
    chip: {
        paddingVertical: 8,
        paddingHorizontal: 14,
        borderRadius: 10,
        borderWidth: 1,
        borderColor: colors.borderStrong,
        backgroundColor: colors.background,
    },
    chipText: {
        fontSize: 13,
        fontWeight: '600',
        color: colors.textSecondary,
    },
    chipTextSelected: {
        color: '#ffffff',
    },
    receiptButtonsRow: {
        flexDirection: 'row',
        gap: 10,
    },
    receiptButton: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 12,
        paddingHorizontal: 10,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: colors.borderStrong,
        backgroundColor: colors.background,
    },
    receiptButtonText: {
        fontSize: 12,
        fontWeight: '600',
        color: colors.textSecondary,
        textAlign: 'center',
    },
    processingBox: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 18,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: colors.borderStrong,
        backgroundColor: colors.background,
        gap: 8,
    },
    processingText: {
        fontSize: 13,
        color: colors.textSecondary,
        fontWeight: '600',
    },
    previewContainer: {
        borderWidth: 1,
        borderColor: colors.borderStrong,
        borderRadius: 12,
        padding: 10,
        backgroundColor: colors.background,
    },
    previewImage: {
        width: '100%',
        height: 180,
        borderRadius: 8,
        marginBottom: 10,
        resizeMode: 'cover',
    },
    aiStatusBox: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: colors.surfaceAlt,
        borderRadius: 8,
        paddingVertical: 8,
        paddingHorizontal: 10,
        marginBottom: 10,
        gap: 6,
    },
    aiStatusText: {
        fontSize: 12,
        fontWeight: '600',
        color: colors.textSecondary,
        flex: 1,
    },
    previewActionsRow: {
        flexDirection: 'row',
        gap: 10,
    },
    retakeButton: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 10,
        borderRadius: 10,
        borderWidth: 1,
        borderColor: colors.borderStrong,
        backgroundColor: colors.card,
        gap: 6,
    },
    retakeButtonText: {
        fontSize: 13,
        fontWeight: '600',
        color: colors.text,
    },
    removeButton: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 10,
        borderRadius: 10,
        borderWidth: 1,
        borderColor: colors.dangerBorder,
        backgroundColor: colors.dangerBg,
        gap: 6,
    },
    removeButtonText: {
        fontSize: 13,
        fontWeight: '600',
        color: colors.danger,
    },
    primaryButton: {
        backgroundColor: colors.primary,
        paddingVertical: 15,
        borderRadius: 12,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 8,
        shadowColor: '#1e293b',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.18,
        shadowRadius: 6,
        elevation: 3,
    },
    buttonDisabled: {
        opacity: 0.6,
    },
    primaryButtonText: {
        color: '#ffffff',
        fontSize: 15,
        fontWeight: '700',
    },
    secondaryButton: {
        backgroundColor: colors.card,
        borderWidth: 1,
        borderColor: colors.borderStrong,
        paddingVertical: 14,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 10,
    },
    secondaryButtonText: {
        color: colors.textMuted,
        fontSize: 15,
        fontWeight: '600',
    },
    buttonIcon: {
        marginRight: 8,
    },
});