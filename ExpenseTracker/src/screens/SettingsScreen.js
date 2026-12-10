// Pantalla de ajustes, administrar categorías, modo oscuro y bloqueo biométrico
import { useMemo, useState } from 'react';
import { StyleSheet, Text, View, Switch, ScrollView, Alert, Platform, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../theme/theme';
import { useExpenses } from '../context/ExpensesContext';
import { isBiometricConfigured, authenticateWithBiometrics } from '../services/biometrics';
import AppBackground from '../components/AppBackground';

export default function SettingsScreen({ navigation }) {
    // Obtiene el tema activo y memoriza los estilos
    const { colors, spacing, radii, typography } = useTheme();
    const styles = useMemo(
        () => createStyles(colors, spacing, radii, typography),
        [colors, spacing, radii, typography]
    );

    // Lee ajustes y categorías desde el contexto global
    const { settings, updateSettings, categories } = useExpenses();
    const [isCheckingBiometrics, setIsCheckingBiometrics] = useState(false); // bloquea el switch mientras verifica huella/PIN

    // Alterna entre modo claro y modo oscuro
    const handleToggleDarkMode = (val) => {
        updateSettings((prev) => ({ ...prev, darkMode: val }));
    };

    // Activa o desactiva el bloqueo biométrico pidiendo siempre validar identidad
    const handleToggleBiometricLock = async (val) => {
        if (Platform.OS === 'web') {
            Alert.alert(
                'No disponible en Web',
                'El bloqueo biométrico solo funciona en dispositivos móviles.'
            );
            return;
        }

        // True mientras pedimos huella/PIN o verificamos si está configurado
        setIsCheckingBiometrics(true);
        try {
            if (!val) {
                // Al desactivar, pide huella/PIN si el dispositivo tiene seguridad configurada
                const configured = await isBiometricConfigured();
                if (!configured) {
                    updateSettings((prev) => ({ ...prev, biometricLock: false }));
                    return;
                }

                const result = await authenticateWithBiometrics(
                    'Confirmá tu identidad para desactivar el bloqueo'
                );
                if (result.success) {
                    updateSettings((prev) => ({ ...prev, biometricLock: false }));
                }
                return;
            }

            // Al activar, verifica que el teléfono tenga huella, rostro o PIN configurado
            const configured = await isBiometricConfigured();
            if (!configured) {
                Alert.alert(
                    'Seguridad no configurada',
                    'Tu dispositivo no tiene huella, rostro ni PIN configurado. Configuralo en los ajustes del teléfono para activar el bloqueo.'
                );
                return;
            }

            // Solicita autenticación para confirmar la activación
            const result = await authenticateWithBiometrics(
                'Confirmá tu identidad para activar el bloqueo'
            );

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
        <AppBackground>
            <SafeAreaView edges={['top']} style={styles.screen}>
                <ScrollView
                    style={styles.screen}
                    contentContainerStyle={styles.container}
                    showsVerticalScrollIndicator={false}
                >
                <View style={styles.header}>
                    <Text style={styles.title}>Ajustes</Text>
                </View>

                <Text style={styles.groupLabel}>ORGANIZACIÓN</Text>
                <View style={styles.card}>
                    <Pressable
                        style={({ pressed }) => [
                            styles.settingRow,
                            styles.lastRow,
                            pressed && { opacity: 0.72 },
                        ]}
                        onPress={() => navigation.navigate('ManageCategories')}
                        accessibilityRole="button"
                    >
                        <View style={styles.iconBadge}>
                            <Ionicons name="pricetags-outline" size={18} color={colors.primary} />
                        </View>
                        <View style={styles.textContainer}>
                            <Text style={styles.settingLabel}>Administrar categorías</Text>
                            <Text style={styles.settingDescription}>
                                {(categories || []).length} activas · Crear, editar o eliminar categorías.
                            </Text>
                        </View>
                        <Ionicons name="chevron-forward" size={18} color={colors.textFaint} />
                    </Pressable>
                </View>

                <Text style={styles.groupLabel}>PREFERENCIAS</Text>
                <View style={styles.card}>
                    <View style={[styles.settingRow, styles.lastRow]}>
                        <View style={styles.iconBadge}>
                            <Ionicons name="moon-outline" size={18} color={colors.primary} />
                        </View>
                        <View style={styles.textContainer}>
                            <Text style={styles.settingLabel}>Modo oscuro</Text>
                            <Text style={styles.settingDescription}>
                                Dale un descanso a tus ojos con una interfaz más suave.
                            </Text>
                        </View>
                        <Switch
                            value={Boolean(settings.darkMode)}
                            onValueChange={handleToggleDarkMode}
                            trackColor={{ false: colors.borderStrong, true: colors.primary }}
                            thumbColor="#FFFFFF"
                        />
                    </View>
                </View>

                <Text style={styles.groupLabel}>SEGURIDAD</Text>
                <View style={styles.card}>
                    <View style={[styles.settingRow, styles.lastRow]}>
                        <View style={styles.iconBadge}>
                            <Ionicons name="lock-closed-outline" size={18} color={colors.primary} />
                        </View>
                        <View style={styles.textContainer}>
                            <Text style={styles.settingLabel}>Bloqueo con biometría o PIN</Text>
                            <Text style={styles.settingDescription}>
                                Protegé tu información con huella, Face ID o PIN al abrir la app.
                            </Text>
                        </View>
                        <Switch
                            value={Boolean(settings.biometricLock)}
                            onValueChange={handleToggleBiometricLock}
                            disabled={isCheckingBiometrics}
                            trackColor={{ false: colors.borderStrong, true: colors.primary }}
                            thumbColor="#FFFFFF"
                        />
                    </View>
                </View>

                <View style={styles.infoNote}>
                    <Ionicons name="cloud-done-outline" size={18} color={colors.primary} />
                    <Text style={styles.infoDescription}>
                        Tus preferencias se guardan en este dispositivo y tus gastos se sincronizan
                        automáticamente en la nube.
                    </Text>
                </View>
                </ScrollView>
            </SafeAreaView>
        </AppBackground>
    );
}

const createStyles = (colors, spacing, radii, typography) =>
    StyleSheet.create({
        screen: {
            flex: 1,
        },
        container: {
            flexGrow: 1,
            paddingHorizontal: spacing.xl,
            paddingTop: 16,
            paddingBottom: 124,
        },
        header: {
            marginBottom: spacing.xl,
        },
        title: {
            ...typography.h1,
            color: colors.text,
            marginBottom: 3,
        },
        groupLabel: {
            fontSize: 11,
            fontWeight: '700',
            letterSpacing: 1.1,
            color: colors.textMuted,
            marginBottom: 8,
            marginLeft: 4,
        },
        card: {
            backgroundColor: colors.card,
            borderRadius: radii.lg,
            paddingHorizontal: 16,
            paddingVertical: 4,
            marginBottom: 22,
        },
        settingRow: {
            flexDirection: 'row',
            alignItems: 'center',
            paddingVertical: 14,
            borderBottomWidth: 1,
            borderBottomColor: colors.divider,
        },
        lastRow: {
            borderBottomWidth: 0,
        },
        iconBadge: {
            width: 36,
            height: 36,
            borderRadius: 10,
            backgroundColor: colors.primarySoft,
            alignItems: 'center',
            justifyContent: 'center',
            marginRight: 12,
        },
        textContainer: {
            flex: 1,
            marginRight: 12,
        },
        settingLabel: {
            fontSize: 15,
            fontWeight: '600',
            color: colors.text,
            marginBottom: 2,
        },
        settingDescription: {
            fontSize: 12,
            color: colors.textMuted,
            lineHeight: 17,
        },
        infoNote: {
            flexDirection: 'row',
            alignItems: 'center',
            gap: 10,
            backgroundColor: colors.card,
            borderRadius: radii.lg,
            padding: 16,
        },
        infoDescription: {
            flex: 1,
            fontSize: 13,
            color: colors.textSecondary,
            lineHeight: 19,
        },
    });
