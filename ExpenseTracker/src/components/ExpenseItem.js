import React, { useMemo } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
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
    onPress,
}) {
    const { colors, isDark, radii, spacing, shadow } = useTheme();
    const { categories } = useExpenses();
    const styles = useMemo(
        () => createStyles(colors, radii, spacing, shadow),
        [colors, radii, spacing, shadow]
    );

    const itemTitle = title || descripcion || 'Gasto';
    const itemAmount = Number(amount ?? monto ?? 0);
    const itemCategory = category || categoria;
    const categoryTheme = getCategoryTheme(itemCategory, isDark, categories);
    const thumbnailUrl = getReceiptThumbnailUrl(receiptUrl);
    const shortDate = formatShortDate(createdAt);

    const content = (
        <View style={[grouped ? styles.groupedRow : styles.card, showDivider && styles.rowDivider]}>
            <View style={[styles.iconContainer, { backgroundColor: categoryTheme.bg }]}>
                <Ionicons name={categoryTheme.icon} size={18} color={categoryTheme.text} />
            </View>

            <View style={styles.infoContainer}>
                <Text style={styles.title} numberOfLines={1}>
                    {itemTitle}
                </Text>

                <View style={styles.metaRow}>
                    {itemCategory ? (
                        <Text style={[styles.categoryText, { color: categoryTheme.text }]}>
                            {itemCategory}
                        </Text>
                    ) : null}

                    {itemCategory && shortDate ? <Text style={styles.dot}>·</Text> : null}

                    {shortDate ? <Text style={styles.dateText}>{shortDate}</Text> : null}

                    {hasPendingWrites ? (
                        <View style={styles.pendingBadge}>
                            <Ionicons name="cloud-offline-outline" size={11} color={colors.warning} />
                            <Text style={styles.pendingBadgeText}>Sin enviar</Text>
                        </View>
                    ) : null}
                </View>
            </View>

            {thumbnailUrl ? (
                <Image
                    source={{ uri: thumbnailUrl }}
                    style={styles.thumbnail}
                    accessibilityLabel="Miniatura del comprobante"
                />
            ) : null}

            <Text style={styles.amount}>${itemAmount.toLocaleString('es-AR')}</Text>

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

    if (onPress) {
        return (
            <Pressable
                onPress={onPress}
                accessibilityRole="button"
                accessibilityLabel={`${itemTitle}, ${itemAmount} pesos`}
                style={({ pressed }) => [pressed && styles.pressed]}
            >
                {content}
            </Pressable>
        );
    }

    return content;
}

const createStyles = (colors, radii, spacing, shadow) =>
    StyleSheet.create({
        card: {
            backgroundColor: colors.card,
            paddingVertical: 14,
            paddingHorizontal: spacing.lg,
            borderRadius: radii.lg,
            marginBottom: 10,
            flexDirection: 'row',
            alignItems: 'center',
            borderWidth: 1,
            borderColor: colors.borderSolid,
            ...shadow,
        },
        groupedRow: {
            paddingVertical: 14,
            paddingHorizontal: spacing.lg,
            flexDirection: 'row',
            alignItems: 'center',
        },
        rowDivider: {
            borderBottomWidth: 1,
            borderBottomColor: colors.divider,
        },
        pressed: {
            backgroundColor: colors.surfaceAlt,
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
            color: colors.text,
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
            fontWeight: '600',
        },
        dot: {
            fontSize: 12,
            color: colors.textFaint,
        },
        dateText: {
            fontSize: 12,
            color: colors.textMuted,
        },
        pendingBadge: {
            flexDirection: 'row',
            alignItems: 'center',
            backgroundColor: colors.warningBg,
            paddingHorizontal: 6,
            paddingVertical: 1,
            borderRadius: 6,
            gap: 3,
            marginLeft: 2,
        },
        pendingBadgeText: {
            fontSize: 10,
            fontWeight: '600',
            color: colors.warning,
        },
        thumbnail: {
            width: 34,
            height: 34,
            borderRadius: 8,
            marginLeft: 10,
            backgroundColor: colors.surfaceAlt,
            borderWidth: 1,
            borderColor: colors.borderSubtle,
        },
        amount: {
            fontSize: 15,
            fontWeight: '700',
            color: colors.text,
            marginLeft: 10,
            fontVariant: ['tabular-nums'],
            letterSpacing: -0.2,
        },
        chevron: {
            marginLeft: 4,
        },
    });
