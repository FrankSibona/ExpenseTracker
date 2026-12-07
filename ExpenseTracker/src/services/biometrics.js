import { Platform } from 'react-native';
import * as LocalAuthentication from 'expo-local-authentication';

/**
 * Verifica si el dispositivo tiene algún método de seguridad configurado
 * (huella, Face ID o PIN/código del sistema).
 */
export async function isBiometricConfigured() {
    if (Platform.OS === 'web') return false;

    try {
        const level = await LocalAuthentication.getEnrolledLevelAsync();
        return level !== LocalAuthentication.SecurityLevel.NONE;
    } catch {
        return false;
    }
}

/**
 * Solicita autenticación biométrica o por PIN/código del sistema.
 * Devuelve { success, error }.
 */
export async function authenticateWithBiometrics(promptMessage = 'Confirmá tu identidad') {
    if (Platform.OS === 'web') {
        return { success: false, error: 'not_supported_web' };
    }

    return LocalAuthentication.authenticateAsync({
        promptMessage,
        cancelLabel: 'Cancelar',
        fallbackLabel: 'Usar código',
    });
}
