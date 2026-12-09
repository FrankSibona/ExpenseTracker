// Servicio de autenticación biométrica (huella, Face ID o PIN del dispositivo)
import { Platform } from 'react-native'; // detecta si corre en Android, iOS o Web
import * as LocalAuthentication from 'expo-local-authentication'; // API nativa de biometría de Expo

// Verifica si el teléfono tiene huella, Face ID o PIN configurado
export async function isBiometricConfigured() {
    if (Platform.OS === 'web') return false; // en web no hay biometría nativa

    try {
        // consulta el nivel de seguridad enrolado en el dispositivo
        const level = await LocalAuthentication.getEnrolledLevelAsync();
        return level !== LocalAuthentication.SecurityLevel.NONE;
    } catch {
        return false;
    }
}

// Dispara el diálogo nativo de huella/Face ID/PIN y devuelve { success, error }
export async function authenticateWithBiometrics(promptMessage = 'Confirmá tu identidad') {
    if (Platform.OS === 'web') {
        return { success: false, error: 'not_supported_web' };
    }

    return LocalAuthentication.authenticateAsync({
        promptMessage, // mensaje que ve el usuario en el cartel
        cancelLabel: 'Cancelar', // texto del botón cancelar
        fallbackLabel: 'Usar código', // opción alternativa con PIN/código
    });
}
