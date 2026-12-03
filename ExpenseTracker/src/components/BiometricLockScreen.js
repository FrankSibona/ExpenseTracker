import React, { useMemo } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../theme/theme';

export default function BiometricLockScreen({ onUnlock, isAuthenticating, errorMessage }) {
    const { colors } = useTheme();
    const styles = useMemo(() => createStyles(colors), [colors]);

    return (
        <View style={styles.container}>
            <View style={styles.card}>
                <View style={styles.iconBadge}>
                    <Ionicons name="lock-closed-outline" size={38} color={colors.primary} />
                </View>

                <Text style={styles.title}>ExpenseTracker bloqueado</Text>
                <Text style={styles.subtitle}>
                    Confirmá tu identidad con huella, rostro o código del dispositivo para ver tus gastos.
                </Text>

                {errorMessage ? (
                    <View style={styles.errorBox}>
                        <Ionicons name="alert-circle-outline" size={16} color={colors.danger} />
                        <Text style={styles.errorText}>{errorMessage}</Text>
                    </View>
                ) : null}

                <TouchableOpacity
                    style={[styles.unlockButton, isAuthenticating && styles.buttonDisabled]}
                    onPress={onUnlock}
                    disabled={isAuthenticating}
                    activeOpacity={0.85}
                >
                    {isAuthenticating ? (
                        <ActivityIndicator size="small" color="#ffffff" style={{ marginRight: 8 }} />
                    ) : (
                        <Ionicons name="finger-print-outline" size={20} color="#ffffff" style={{ marginRight: 8 }} />
                    )}
                    <Text style={styles.unlockButtonText}>
                        {isAuthenticating ? 'Verificando...' : 'Desbloquear'}
                    </Text>
                </TouchableOpacity>
            </View>
        </View>
    );
}

const createStyles = (colors) => StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.background,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 24,
    },
    card: {
        width: '100%',
        backgroundColor: colors.card,
        borderRadius: 20,
        padding: 28,
        alignItems: 'center',
        borderWidth: 1,
        borderColor: colors.border,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.08,
        shadowRadius: 12,
        elevation: 4,
    },
    iconBadge: {
        width: 76,
        height: 76,
        borderRadius: 38,
        backgroundColor: colors.surfaceAlt,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 18,
    },
    title: {
        fontSize: 22,
        fontWeight: '800',
        color: colors.text,
        textAlign: 'center',
        marginBottom: 8,
    },
    subtitle: {
        fontSize: 14,
        color: colors.textMuted,
        textAlign: 'center',
        lineHeight: 20,
        marginBottom: 22,
    },
    errorBox: {
        width: '100%',
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: colors.dangerBg,
        borderWidth: 1,
        borderColor: colors.dangerBorder,
        borderRadius: 10,
        paddingVertical: 10,
        paddingHorizontal: 12,
        marginBottom: 18,
        gap: 6,
    },
    errorText: {
        fontSize: 13,
        color: colors.danger,
        fontWeight: '600',
        flexShrink: 1,
    },
    unlockButton: {
        width: '100%',
        backgroundColor: colors.primary,
        paddingVertical: 15,
        borderRadius: 12,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
    },
    buttonDisabled: {
        opacity: 0.65,
    },
    unlockButtonText: {
        color: '#ffffff',
        fontSize: 15,
        fontWeight: '700',
    },
});
