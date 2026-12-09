// Pantalla de Categorías, crear, editar, eliminar y restaurar categorias originales
import { useMemo, useState } from 'react';
import { StyleSheet, Text, View, Pressable, ScrollView, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../theme/theme';
import { useExpenses } from '../context/ExpensesContext';
import { getCategoryTheme } from '../data/categories';
import AppBackground from '../components/AppBackground';
import CategoryFormModal from '../components/CategoryFormModal';
import { formatCurrency } from '../utils/amountFormat';

// función para gestionar categorías
export default function ManageCategoriesScreen() {
    const { colors, isDark, spacing, radii } = useTheme();
    const styles = useMemo(
        () => createStyles(colors, spacing, radii),
        [colors, spacing, radii]
    );

    // Obtiene categorías, gastos y acciones CRUD desde el contexto
    const {
        categories,
        expenses,
        addCategory,
        updateCategory,
        removeCategory,
        resetDefaultCategories,
    } = useExpenses();

    const [modalVisible, setModalVisible] = useState(false); // controla el modal de crear/editar
    const [editingCategory, setEditingCategory] = useState(null); // categoría en edición (o null si es nueva)

    // Cuenta cuántos gastos tiene asociados cada categoría
    const countsByCategory = useMemo(() => {
        const map = {};
        for (const item of expenses || []) {
            const cat = item.category || '';
            map[cat] = (map[cat] || 0) + 1;
        }
        return map; // devuelve un objeto con la cantidad de gastos por categoría
    }, [expenses]); // se ejecuta cada vez que cambian los gastos

    // Abre el modal vacío para crear una categoría nueva
    const openCreate = () => {
        setEditingCategory(null);
        setModalVisible(true);
    };

    // Abre el modal precargado para editar una categoría existente
    const openEdit = (cat) => {
        setEditingCategory(cat);
        setModalVisible(true);
    };

    // Confirma y elimina una categoría (impidiendo borrar la última activa)
    const handleDelete = (cat) => {
        if (categories.length <= 1) {
            Alert.alert('Acción no permitida', 'Debe quedar al menos una categoría activa.');
            return;
        }

        // cuenta cuántos gastos tiene asociados cada categoría
        const usageCount = countsByCategory[cat.name] || 0;
        const message =
            usageCount > 0
                ? `Hay ${usageCount} ${
                      usageCount === 1 ? 'gasto registrado' : 'gastos registrados'
                  } en "${cat.name}". Si la eliminás, esos gastos conservarán su registro con un ícono general.`
                : `¿Querés eliminar la categoría "${cat.name}"?`;

        Alert.alert('Eliminar categoría', message, [
            { text: 'Cancelar', style: 'cancel' },
            {
                text: 'Eliminar',
                style: 'destructive',
                onPress: () => {
                    const res = removeCategory(cat.id);
                    if (!res.ok) {
                        Alert.alert('Atención', res.error);
                    }
                },
            },
        ]);
    };

    // Pide confirmación antes de restaurar las 6 categorías originales
    const handleRestoreDefaults = () => {
        Alert.alert(
            'Restaurar categorías iniciales',
            'Se restablecerán las 6 categorías originales. Los gastos ya guardados no se borran.',
            [
                { text: 'Cancelar', style: 'cancel' },
                { text: 'Restaurar', onPress: resetDefaultCategories },
            ]
        );
    };

    // Guarda los cambios del modal (crea o actualiza según editingCategory)
    const handleSubmitModal = (formData) => {
        if (editingCategory) {
            return updateCategory(editingCategory.id, formData);
        }
        return addCategory(formData);
    };

    return (
        <AppBackground>
            <ScrollView
                contentContainerStyle={styles.container}
                showsVerticalScrollIndicator={false}
            >
                <View style={styles.topRow}>
                    <Text style={styles.subtitle}>
                        Creá, editá o eliminá los rubros para organizar tus gastos.
                    </Text>

                    <Pressable
                        style={({ pressed }) => [
                            styles.newButton,
                            pressed && styles.newButtonPressed,
                        ]}
                        onPress={openCreate}
                        accessibilityRole="button"
                    >
                        <Ionicons name="add" size={18} color={colors.onPrimary} />
                        <Text style={styles.newButtonText}>Nueva categoría</Text>
                    </Pressable>
                </View>

                <View style={styles.card}>
                    {categories.map((cat, idx) => {
                        const theme = getCategoryTheme(cat.name, isDark, categories);
                        const count = countsByCategory[cat.name] || 0;
                        const isLast = idx === categories.length - 1;

                        return (
                            <View
                                key={cat.id}
                                style={[styles.row, !isLast && styles.rowDivider]}
                            >
                                <View
                                    style={[
                                        styles.iconBadge,
                                        { backgroundColor: theme.bg },
                                    ]}
                                >
                                    <Ionicons name={theme.icon} size={18} color={theme.text} />
                                </View>

                                <View style={styles.info}>
                                    <Text style={styles.name}>{cat.name}</Text>
                                    <Text style={styles.countText}>
                                        {count === 0
                                            ? 'Sin gastos asociados'
                                            : `${count} ${
                                                  count === 1 ? 'gasto' : 'gastos'
                                              }`}
                                        {cat.monthlyLimit
                                            ? ` · Límite ${formatCurrency(cat.monthlyLimit)}/mes`
                                            : ''}
                                    </Text>
                                </View>

                                <View style={styles.actions}>
                                    <Pressable
                                        style={styles.iconBtn}
                                        onPress={() => openEdit(cat)}
                                        hitSlop={6}
                                        accessibilityRole="button"
                                        accessibilityLabel={`Editar ${cat.name}`}
                                    >
                                        <Ionicons
                                            name="create-outline"
                                            size={18}
                                            color={colors.textSecondary}
                                        />
                                    </Pressable>

                                    <Pressable
                                        style={[
                                            styles.iconBtn,
                                            categories.length <= 1 && styles.iconBtnDisabled,
                                        ]}
                                        onPress={() => handleDelete(cat)}
                                        hitSlop={6}
                                        accessibilityRole="button"
                                        accessibilityLabel={`Eliminar ${cat.name}`}
                                    >
                                        <Ionicons
                                            name="trash-outline"
                                            size={18}
                                            color={colors.danger}
                                        />
                                    </Pressable>
                                </View>
                            </View>
                        );
                    })}
                </View>

                <Pressable
                    style={styles.restoreBtn}
                    onPress={handleRestoreDefaults}
                    accessibilityRole="button"
                >
                    <Ionicons name="refresh-outline" size={16} color={colors.textMuted} />
                    <Text style={styles.restoreText}>Restaurar categorías por defecto</Text>
                </Pressable>

                <CategoryFormModal
                    visible={modalVisible}
                    initialCategory={editingCategory}
                    onClose={() => setModalVisible(false)}
                    onSubmit={handleSubmitModal}
                />
            </ScrollView>
        </AppBackground>
    );
}

const createStyles = (colors, spacing, radii) =>
    StyleSheet.create({
        container: {
            flexGrow: 1,
            paddingHorizontal: spacing.xl,
            paddingTop: 12,
            paddingBottom: 40,
        },
        topRow: {
            marginBottom: spacing.lg,
            gap: 14,
        },
        subtitle: {
            fontSize: 14,
            color: colors.textMuted,
            lineHeight: 20,
        },
        newButton: {
            alignSelf: 'flex-start',
            minHeight: 44,
            backgroundColor: colors.darkAction,
            paddingHorizontal: 18,
            borderRadius: radii.pill,
            flexDirection: 'row',
            alignItems: 'center',
            gap: 6,
        },
        newButtonPressed: {
            backgroundColor: colors.darkActionPressed,
        },
        newButtonText: {
            color: colors.onPrimary,
            fontSize: 14,
            fontWeight: '600',
        },
        card: {
            backgroundColor: colors.card,
            borderRadius: radii.lg,
            overflow: 'hidden',
        },
        row: {
            flexDirection: 'row',
            alignItems: 'center',
            paddingVertical: 14,
            paddingHorizontal: 16,
        },
        rowDivider: {
            borderBottomWidth: 1,
            borderBottomColor: colors.divider,
        },
        iconBadge: {
            width: 40,
            height: 40,
            borderRadius: 12,
            alignItems: 'center',
            justifyContent: 'center',
            marginRight: 13,
        },
        info: {
            flex: 1,
        },
        name: {
            fontSize: 15,
            fontWeight: '600',
            color: colors.text,
            marginBottom: 2,
        },
        countText: {
            fontSize: 12,
            color: colors.textMuted,
        },
        actions: {
            flexDirection: 'row',
            alignItems: 'center',
            gap: 6,
        },
        iconBtn: {
            width: 36,
            height: 36,
            borderRadius: 18,
            backgroundColor: colors.background,
            alignItems: 'center',
            justifyContent: 'center',
        },
        iconBtnDisabled: {
            opacity: 0.35,
        },
        restoreBtn: {
            marginTop: 22,
            alignSelf: 'center',
            flexDirection: 'row',
            alignItems: 'center',
            gap: 6,
            paddingVertical: 8,
            paddingHorizontal: 14,
        },
        restoreText: {
            fontSize: 13,
            fontWeight: '500',
            color: colors.textMuted,
        },
    });
