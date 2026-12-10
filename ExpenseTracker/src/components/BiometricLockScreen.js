// Componente de la pantalla de bloqueo biométrico
import { useMemo } from 'react'; // hook de react para memorizar el resultado de un cálculo y que no se vuelva a ejecutar cada vez que la pantalla se redibuja
import { StyleSheet, Text, View, Pressable, ActivityIndicator } from 'react-native'; // importa estilos y componentes de react native
import { Ionicons } from '@expo/vector-icons'; // importa iconos
import { useTheme } from '../theme/theme'; // importa el tema
import AppBackground from './AppBackground'; // importa el fondo de la app

// se define el componente
// onUnlock - funcion para desbloquear
// isAuthenticating - verifica la huella/pin
// errorMessage - texto de error
export default function BiometricLockScreen({ onUnlock, isAuthenticating, errorMessage }) {
    // obtiene los estilos y los pasa a useMemo para no hacerlo cada vez
    const { colors, radii, spacing } = useTheme();
    const styles = useMemo(
        () => createStyles(colors, radii, spacing),
        [colors, radii, spacing]
    );

    return (
        <AppBackground style={styles.container}>
            <View style={styles.card}> {/* tarjeta */}
                <View style={styles.iconBadge}> {/* icono de candado */}
                    <Ionicons name="lock-closed-outline" size={32} color={colors.primary} />
                </View>

                <Text style={styles.title}>Balbo Tracker bloqueado</Text>
                <Text style={styles.subtitle}>
                    Confirmá tu identidad con huella, rostro o código del dispositivo para acceder.
                </Text>

                {errorMessage ? ( /* mensaje de error */
                    <View style={styles.errorBox}>
                        <Ionicons name="alert-circle-outline" size={16} color={colors.danger} />
                        <Text style={styles.errorText}>{errorMessage}</Text>
                    </View>
                ) : null}

                <Pressable /* boton para desbloquear */
                    style={({ pressed }) => [
                        styles.unlockButton,
                        pressed && !isAuthenticating && styles.unlockButtonPressed,
                        isAuthenticating && styles.buttonDisabled,
                    ]}
                    onPress={onUnlock}
                    disabled={isAuthenticating}
                    accessibilityRole="button"
                    accessibilityLabel="Desbloquear aplicación"
                >
                    {isAuthenticating ? ( /*mientras esta verificando muestra cargando si no muestra desbloquear*/
                        <ActivityIndicator size="small" color={colors.onPrimary} />
                    ) : (
                        <Ionicons name="finger-print-outline" size={20} color={colors.onPrimary} />
                    )}
                    <Text style={styles.unlockButtonText}>
                        {isAuthenticating ? 'Verificando...' : 'Desbloquear'}
                    </Text>
                </Pressable>
            </View>
        </AppBackground>
    );
}

const createStyles = (colors, radii, spacing) =>
    StyleSheet.create({
        container: {
            flex: 1,
            justifyContent: 'center',
            alignItems: 'center',
            paddingHorizontal: spacing.xl,
        },
        card: {
            width: '100%',
            backgroundColor: colors.card,
            borderRadius: radii.xl,
            padding: 28,
            alignItems: 'center',
        },
        iconBadge: {
            width: 68,
            height: 68,
            borderRadius: radii.lg,
            backgroundColor: colors.primarySoft,
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: 18,
        },
        title: {
            fontSize: 21,
            fontWeight: '600',
            color: colors.text,
            textAlign: 'center',
            marginBottom: 8,
            letterSpacing: -0.3,
        },
        subtitle: {
            fontSize: 14,
            color: colors.textMuted,
            textAlign: 'center',
            lineHeight: 20,
            marginBottom: 24,
        },
        errorBox: {
            width: '100%',
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: colors.dangerBg,
            borderRadius: radii.md,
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
            minHeight: 50,
            backgroundColor: colors.darkAction,
            borderRadius: radii.pill,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 8,
        },
        unlockButtonPressed: {
            backgroundColor: colors.darkActionPressed,
        },
        buttonDisabled: {
            opacity: 0.6,
        },
        unlockButtonText: {
            color: colors.onPrimary,
            fontSize: 15,
            fontWeight: '600',
        },
    });
