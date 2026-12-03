import React, { useMemo, useState } from 'react';
import { useTheme } from '../theme/theme';
import { StyleSheet, Text, View, Switch, ScrollView, Alert, Platform } from 'react-native';
import * as LocalAuthentication from 'expo-local-authentication';
import { useExpenses } from '../context/ExpensesContext';

export default function SettingsScreen() {
    const { colors } = useTheme();
    const styles = useMemo(() => createStyles(colors), [colors]);
    const { settings, updateSettings } = useExpenses();
    const [isCheckingBiometrics, setIsCheckingBiometrics] = useState(false);

    const handleToggleNotifications = (val) => {
        updateSettings((prev) => ({ ...prev, notifications: val }));
    };

    const handleToggleDarkMode = (val) => {
        updateSettings((prev) => ({ ...prev, darkMode: val }));
    };

    const handleToggleBiometricLock = async (val) => {
        if (!val) {
            updateSettings((prev) => ({ ...prev, biometricLock: false }));
            return;
        }

        if (Platform.OS === 'web') {
            Alert.alert('No disponible en Web', 'El bloqueo biométrico solo funciona en dispositivos móviles.');
            return;
        }

        setIsCheckingBiometrics(true);
        try {
            const securityLevel = await LocalAuthentication.getEnrolledLevelAsync();
            if (securityLevel === LocalAuthentication.SecurityLevel.NONE) {
                Alert.alert(
                    'Seguridad no configurada',
                    'Tu dispositivo no tiene huella, rostro ni PIN configurado. Configurá uno en los ajustes del teléfono para activar el bloqueo.'
                );
                return;
            }

            const result = await LocalAuthentication.authenticateAsync({
                promptMessage: 'Confirmá tu identidad para activar el bloqueo',
                cancelLabel: 'Cancelar',
                fallbackLabel: 'Usar código',
            });

            if (result.success) {
                updateSettings((prev) => ({ ...prev, biometricLock: true }));
            }
        } catch (error) {
            console.error('[SettingsScreen] Error al verificar biometría:', error);
            Alert.alert('Error', 'No se pudo verificar la autenticación del dispositivo.');
        } finally {
            setIsCheckingBiometrics(false);
        }
    };

    return (
        <ScrollView contentContainerStyle={styles.container}>
            <Text style={styles.title}>Ajustes</Text>
            <Text style={styles.subtitle}>Preferencias de la aplicación</Text>

            <View style={styles.section}>
                <Text style={styles.sectionTitle}>Notificaciones y Visualización</Text>

                {/* Switch de Notificaciones */}
                <View style={styles.settingRow}>
                    <View style={styles.textContainer}>
                        <Text style={styles.settingLabel}>Notificaciones</Text>
                        <Text style={styles.settingDescription}>
                            Recibir avisos para registrar tus gastos diarios
                        </Text>
                    </View>
                    <Switch
                        value={Boolean(settings.notifications)}
                        onValueChange={handleToggleNotifications}
                        trackColor={{ false: colors.borderStrong, true: colors.primary }}
                        thumbColor={settings.notifications ? '#ffffff' : '#f8fafc'}
                    />
                </View>

                {/* Switch de Modo Oscuro */}
                <View style={styles.settingRow}>
                    <View style={styles.textContainer}>
                        <Text style={styles.settingLabel}>Modo Oscuro</Text>
                        <Text style={styles.settingDescription}>
                            Ajustar la paleta de colores para descanso visual
                        </Text>
                    </View>
                    <Switch
                        value={Boolean(settings.darkMode)}
                        onValueChange={handleToggleDarkMode}
                        trackColor={{ false: colors.borderStrong, true: colors.primary }}
                        thumbColor={settings.darkMode ? '#ffffff' : '#f8fafc'}
                    />
                </View>

                {/* Switch de Bloqueo Biométrico */}
                <View style={[styles.settingRow, styles.lastRow]}>
                    <View style={styles.textContainer}>
                        <Text style={styles.settingLabel}>Bloqueo con biometría / PIN</Text>
                        <Text style={styles.settingDescription}>
                            Pedir huella, rostro o código al abrir la app o volver de segundo plano
                        </Text>
                    </View>
                    <Switch
                        value={Boolean(settings.biometricLock)}
                        onValueChange={handleToggleBiometricLock}
                        disabled={isCheckingBiometrics}
                        trackColor={{ false: colors.borderStrong, true: colors.primary }}
                        thumbColor={settings.biometricLock ? '#ffffff' : '#f8fafc'}
                    />
                </View>
            </View>

            <View style={styles.infoCard}>
                <Text style={styles.infoTitle}>Almacenamiento Local Activo</Text>
                <Text style={styles.infoDescription}>
                    Tus ajustes se guardan en el dispositivo mediante AsyncStorage (Capa 1) y tus gastos se sincronizan en la nube con Firestore (Capa 2).
                </Text>
            </View>
        </ScrollView>
    );
}

const createStyles = (colors) => StyleSheet.create({
    container: {
        flexGrow: 1,
        backgroundColor: colors.background,
        paddingHorizontal: 20,
        paddingTop: 60,
        paddingBottom: 30,
    },
    title: {
        fontSize: 28,
        fontWeight: '800',
        color: colors.text,
        marginBottom: 4,
    },
    subtitle: {
        fontSize: 15,
        color: colors.textMuted,
        marginBottom: 24,
    },
    section: {
        backgroundColor: colors.card,
        borderRadius: 16,
        padding: 20,
        borderWidth: 1,
        borderColor: colors.border,
        marginBottom: 20,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.04,
        shadowRadius: 6,
        elevation: 2,
    },
    sectionTitle: {
        fontSize: 16,
        fontWeight: '700',
        color: colors.text,
        marginBottom: 16,
    },
    settingRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingVertical: 14,
        borderBottomWidth: 1,
        borderBottomColor: colors.divider,
    },
    lastRow: {
        borderBottomWidth: 0,
        paddingBottom: 4,
    },
    textContainer: {
        flex: 1,
        marginRight: 16,
    },
    settingLabel: {
        fontSize: 15,
        fontWeight: '600',
        color: colors.text,
        marginBottom: 2,
    },
    settingDescription: {
        fontSize: 13,
        color: colors.textMuted,
    },
    infoCard: {
        backgroundColor: colors.surfaceAlt,
        borderRadius: 14,
        padding: 16,
        borderWidth: 1,
        borderColor: colors.border,
    },
    infoTitle: {
        fontSize: 14,
        fontWeight: '700',
        color: colors.text,
        marginBottom: 4,
    },
    infoDescription: {
        fontSize: 13,
        color: colors.textSecondary,
        lineHeight: 18,
    },
});
