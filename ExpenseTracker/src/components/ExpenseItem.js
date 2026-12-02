import React, { useMemo } from 'react';
import { useTheme } from '../theme/theme';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { getCategoryTheme } from '../data/categories';
import { getReceiptThumbnailUrl } from '../services/cloudinary';

export default function ExpenseItem({ descripcion, title, monto, amount, categoria, category, receiptUrl, hasPendingWrites, onPress }) {
    const { colors, isDark } = useTheme();
    const styles = useMemo(() => createStyles(colors), [colors]);
    const itemTitle = title || descripcion;
    const itemAmount = Number(amount ?? monto ?? 0);
    const itemCategory = category || categoria;
    const categoryTheme = getCategoryTheme(itemCategory, isDark);
    const thumbnailUrl = getReceiptThumbnailUrl(receiptUrl);

    const content = (
        <View style={styles.card}>
            <View style={[styles.iconContainer, { backgroundColor: categoryTheme.bg }]}>
                <Ionicons
                    name={categoryTheme.icon}
                    size={20}
                    color={categoryTheme.text}
                />
            </View>

            <View style={styles.infoContainer}>
                <Text style={styles.descripcion} numberOfLines={1}>{itemTitle}</Text>
                <View style={styles.badgesRow}>
                    {itemCategory ? (
                        <View style={[styles.badge, { backgroundColor: categoryTheme.bg }]}>
                            <Text style={[styles.badgeText, { color: categoryTheme.text }]}>
                                {itemCategory}
                            </Text>
                        </View>
                    ) : null}
                    {hasPendingWrites ? (
                        <View style={styles.pendingBadge}>
                            <Ionicons name="cloud-offline-outline" size={11} color={colors.warningText} style={{ marginRight: 3 }} />
                            <Text style={styles.pendingBadgeText}>Pendiente sync</Text>
                        </View>
                    ) : null}
                </View>
            </View>

            {thumbnailUrl ? (
                <Image
                    source={{ uri: thumbnailUrl }}
                    style={styles.thumbnail}
                />
            ) : null}

            <Text style={styles.monto}>-${itemAmount.toLocaleString('es-AR')}</Text>
        </View>
    );

    if (onPress) {
        return (
            <TouchableOpacity onPress={onPress} activeOpacity={0.7}>
                {content}
            </TouchableOpacity>
        );
    }

    return content;
}

const createStyles = (colors) => StyleSheet.create({
    card: {
        backgroundColor: colors.card,
        paddingVertical: 14,
        paddingHorizontal: 16,
        borderRadius: 14,
        marginBottom: 12,
        flexDirection: 'row',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: colors.border,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.04,
        shadowRadius: 4,
        elevation: 1.5,
    },
    iconContainer: {
        width: 44,
        height: 44,
        borderRadius: 22,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 14,
    },
    infoContainer: {
        flex: 1,
        justifyContent: 'center',
    },
    descripcion: {
        fontSize: 15,
        fontWeight: '700',
        color: colors.text,
        marginBottom: 4,
    },
    badge: {
        alignSelf: 'flex-start',
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: 6,
    },
    badgesRow: {
        flexDirection: 'row',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: 6,
    },
    pendingBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: colors.warningBg,
        borderWidth: 1,
        borderColor: colors.warningBorder,
        paddingHorizontal: 6,
        paddingVertical: 2,
        borderRadius: 6,
    },
    pendingBadgeText: {
        fontSize: 10,
        fontWeight: '700',
        color: colors.warningText,
    },
    badgeText: {
        fontSize: 11,
        fontWeight: '700',
    },
    thumbnail: {
        width: 40,
        height: 40,
        borderRadius: 8,
        marginLeft: 10,
        backgroundColor: colors.surfaceAlt,
        borderWidth: 1,
        borderColor: colors.border,
    },
    monto: {
        fontSize: 16,
        fontWeight: '700',
        color: colors.expense,
        marginLeft: 12,
    },
});
