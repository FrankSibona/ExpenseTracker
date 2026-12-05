import React, { useState, useEffect, useMemo } from 'react';
import {
    Modal,
    View,
    Text,
    TextInput,
    Pressable,
    StyleSheet,
    ScrollView,
    KeyboardAvoidingView,
    Platform,
    Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../theme/theme';
import { CATEGORY_ICONS, CATEGORY_PRESETS, getCategoryTheme } from '../data/categories';
import {
    formatLiveAmount,
    parseFormattedAmount,
    numberToFormattedInput,
} from '../utils/amountFormat';

export default function CategoryFormModal({
    visible,
    initialCategory = null,
    onClose,
    onSubmit,
}) {
    const { colors, isDark, radii, spacing, shadow } = useTheme();
    const styles = useMemo(
        () => createStyles(colors, radii, spacing, shadow),
        [colors, radii, spacing, shadow]
    );

    const [name, setName] = useState('');
    const [icon, setIcon] = useState(CATEGORY_ICONS[0]);
    const [presetKey, setPresetKey] = useState(CATEGORY_PRESETS[0].key);
    const [monthlyLimit, setMonthlyLimit] = useState('');

    useEffect(() => {
        if (visible) {
            setName(initialCategory?.name || '');
            setIcon(initialCategory?.icon || CATEGORY_ICONS[0]);
            setPresetKey(initialCategory?.presetKey || CATEGORY_PRESETS[0].key);
            setMonthlyLimit(
                initialCategory?.monthlyLimit
                    ? numberToFormattedInput(initialCategory.monthlyLimit)
                    : ''
            );
        }
    }, [visible, initialCategory]);

    const previewTheme = useMemo(() => {
        const tempCat = [{ name: name || 'Vista previa', icon, presetKey }];
        return getCategoryTheme(name || 'Vista previa', isDark, tempCat);
    }, [name, icon, presetKey, isDark]);

    const handleSave = () => {
        const hasLimit = monthlyLimit.trim().length > 0;
        const parsedLimit = hasLimit ? parseFormattedAmount(monthlyLimit) : null;
        if (hasLimit && (Number.isNaN(parsedLimit) || parsedLimit <= 0)) {
            Alert.alert('Atención', 'Si cargás un límite mensual, debe ser mayor a 0.');
            return;
        }

        const result = onSubmit({
            name,
            icon,
            presetKey,
            monthlyLimit: parsedLimit,
        });

        if (result && !result.ok) {
            Alert.alert('Atención', result.error || 'No se pudo guardar la categoría.');
            return;
        }

        onClose();
    };

    return (
        <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
            <KeyboardAvoidingView
                style={styles.backdrop}
                behavior={Platform.OS === 'ios' ? 'padding' : undefined}
            >
                <View style={styles.sheet}>
                    <View style={styles.headerRow}>
                        <Text style={styles.sheetTitle}>
                            {initialCategory ? 'Editar categoría' : 'Nueva categoría'}
                        </Text>
                        <Pressable
                            onPress={onClose}
                            hitSlop={10}
                            accessibilityRole="button"
                            accessibilityLabel="Cerrar"
                        >
                            <Ionicons name="close" size={22} color={colors.textMuted} />
                        </Pressable>
                    </View>

                    <ScrollView
                        showsVerticalScrollIndicator={false}
                        keyboardShouldPersistTaps="handled"
                    >
                        {/* Vista previa en vivo */}
                        <View style={styles.previewRow}>
                            <View
                                style={[
                                    styles.previewBadge,
                                    { backgroundColor: previewTheme.bg },
                                ]}
                            >
                                <Ionicons
                                    name={icon}
                                    size={20}
                                    color={previewTheme.text}
                                />
                                <Text
                                    style={[
                                        styles.previewBadgeText,
                                        { color: previewTheme.text },
                                    ]}
                                >
                                    {name.trim() || 'Nombre de categoría'}
                                </Text>
                            </View>
                        </View>

                        {/* Nombre */}
                        <Text style={styles.label}>Nombre *</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="Ej. Mascotas, Gimnasio, Facultad..."
                            placeholderTextColor={colors.placeholder}
                            value={name}
                            onChangeText={setName}
                            maxLength={28}
                        />

                        {/* Límite mensual opcional */}
                        <Text style={styles.label}>Límite mensual (opcional)</Text>
                        <View style={styles.limitWrapper}>
                            <Text style={styles.limitPrefix}>$</Text>
                            <TextInput
                                style={styles.limitInput}
                                placeholder="Sin límite"
                                placeholderTextColor={colors.placeholder}
                                keyboardType="decimal-pad"
                                value={monthlyLimit}
                                onChangeText={(txt) => setMonthlyLimit(formatLiveAmount(txt))}
                                maxLength={12}
                            />
                        </View>

                        {/* Selector de color */}
                        <Text style={styles.label}>Color</Text>
                        <View style={styles.colorsGrid}>
                            {CATEGORY_PRESETS.map((preset) => {
                                const selected = preset.key === presetKey;
                                return (
                                    <View key={preset.key} style={styles.colorCell}>
                                        <Pressable
                                            onPress={() => setPresetKey(preset.key)}
                                            accessibilityRole="button"
                                            accessibilityLabel={`Color ${preset.label}`}
                                            style={[
                                                styles.colorSwatch,
                                                { backgroundColor: preset.color },
                                                selected && styles.colorSwatchSelected,
                                            ]}
                                        >
                                            {selected ? (
                                                <Ionicons name="checkmark" size={16} color="#FFFFFF" />
                                            ) : null}
                                        </Pressable>
                                    </View>
                                );
                            })}
                        </View>

                        {/* Selector de ícono */}
                        <Text style={styles.label}>Ícono</Text>
                        <View style={styles.iconsGrid}>
                            {CATEGORY_ICONS.map((iconName) => {
                                const selected = iconName === icon;
                                return (
                                    <Pressable
                                        key={iconName}
                                        onPress={() => setIcon(iconName)}
                                        accessibilityRole="button"
                                        style={[
                                            styles.iconOption,
                                            selected && {
                                                backgroundColor: previewTheme.bg,
                                            },
                                        ]}
                                    >
                                        <Ionicons
                                            name={iconName}
                                            size={20}
                                            color={selected ? previewTheme.text : colors.textSecondary}
                                        />
                                    </Pressable>
                                );
                            })}
                        </View>

                        <View style={styles.actionsRow}>
                            <Pressable
                                style={styles.cancelButton}
                                onPress={onClose}
                                accessibilityRole="button"
                            >
                                <Text style={styles.cancelText}>Cancelar</Text>
                            </Pressable>

                            <Pressable
                                style={({ pressed }) => [
                                    styles.saveButton,
                                    pressed && styles.saveButtonPressed,
                                ]}
                                onPress={handleSave}
                                accessibilityRole="button"
                            >
                                <Text style={styles.saveText}>
                                    {initialCategory ? 'Guardar' : 'Crear'}
                                </Text>
                            </Pressable>
                        </View>
                    </ScrollView>
                </View>
            </KeyboardAvoidingView>
        </Modal>
    );
}

const createStyles = (colors, radii, spacing, shadow) =>
    StyleSheet.create({
        backdrop: {
            flex: 1,
            backgroundColor: 'rgba(15, 20, 28, 0.55)',
            justifyContent: 'center',
            paddingHorizontal: 20,
        },
        sheet: {
            backgroundColor: colors.card,
            borderRadius: radii.xl,
            padding: 22,
            maxHeight: '86%',
            ...shadow,
        },
        headerRow: {
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 14,
        },
        sheetTitle: {
            fontSize: 18,
            fontWeight: '700',
            color: colors.text,
        },
        previewRow: {
            alignItems: 'center',
            paddingVertical: 10,
            marginBottom: 12,
        },
        previewBadge: {
            flexDirection: 'row',
            alignItems: 'center',
            gap: 8,
            paddingVertical: 8,
            paddingHorizontal: 16,
            borderRadius: radii.pill,
        },
        previewBadgeText: {
            fontSize: 14,
            fontWeight: '600',
        },
        label: {
            fontSize: 13,
            fontWeight: '600',
            color: colors.textSecondary,
            marginBottom: 8,
            marginTop: 6,
        },
        input: {
            backgroundColor: colors.background,
            borderRadius: radii.md,
            paddingHorizontal: 14,
            paddingVertical: 12,
            fontSize: 15,
            color: colors.text,
            marginBottom: 10,
        },
        limitWrapper: {
            flexDirection: 'row',
            alignItems: 'center',
            backgroundColor: colors.background,
            borderRadius: radii.md,
            paddingHorizontal: 14,
            marginBottom: 10,
        },
        limitPrefix: {
            fontSize: 15,
            fontWeight: '600',
            color: colors.textMuted,
            marginRight: 6,
        },
        limitInput: {
            flex: 1,
            paddingVertical: 12,
            fontSize: 15,
            color: colors.text,
            fontVariant: ['tabular-nums'],
        },
        colorsGrid: {
            flexDirection: 'row',
            flexWrap: 'wrap',
            rowGap: 12,
            marginBottom: 14,
        },
        colorCell: {
            width: '25%',
            alignItems: 'center',
        },
        colorSwatch: {
            width: 38,
            height: 38,
            borderRadius: 19,
            alignItems: 'center',
            justifyContent: 'center',
        },
        colorSwatchSelected: {
            borderWidth: 3,
            borderColor: colors.text,
        },
        iconsGrid: {
            flexDirection: 'row',
            flexWrap: 'wrap',
            gap: 8,
            marginBottom: 20,
        },
        iconOption: {
            width: 44,
            height: 44,
            borderRadius: 12,
            backgroundColor: colors.background,
            alignItems: 'center',
            justifyContent: 'center',
        },
        actionsRow: {
            flexDirection: 'row',
            gap: spacing.md,
            marginTop: 4,
        },
        cancelButton: {
            flex: 1,
            minHeight: 46,
            borderRadius: radii.pill,
            backgroundColor: colors.background,
            alignItems: 'center',
            justifyContent: 'center',
        },
        cancelText: {
            fontSize: 14,
            fontWeight: '600',
            color: colors.textSecondary,
        },
        saveButton: {
            flex: 1.2,
            minHeight: 46,
            borderRadius: radii.pill,
            backgroundColor: colors.darkAction,
            alignItems: 'center',
            justifyContent: 'center',
        },
        saveButtonPressed: {
            backgroundColor: colors.darkActionPressed,
        },
        saveText: {
            fontSize: 14,
            fontWeight: '600',
            color: colors.onPrimary,
        },
    });
