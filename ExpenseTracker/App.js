import React, { useEffect, useState, useRef, useCallback } from 'react';
import { View, ActivityIndicator, StyleSheet, Appearance, AppState, Platform } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import * as LocalAuthentication from 'expo-local-authentication';
import { ExpensesProvider, useExpenses } from './src/context/ExpensesContext';
import { useTheme } from './src/theme/theme';
import StackNavigator from './src/navigation/StackNavigator';
import BiometricLockScreen from './src/components/BiometricLockScreen';
import ToastBanner from './src/components/ToastBanner';
import { isSystemPickerActive } from './src/hooks/useReceiptPicker';

function MainApp() {
    const { isLoaded, settings, toastMessage } = useExpenses();
    const { colors, isDark } = useTheme();
    const biometricEnabled = Boolean(settings?.biometricLock) && Platform.OS !== 'web';

    const [isLocked, setIsLocked] = useState(false);
    const [isAuthenticating, setIsAuthenticating] = useState(false);
    const [authError, setAuthError] = useState('');

    const hasCheckedInitialLock = useRef(false);
    const isAuthenticatingRef = useRef(false);
    const appStateRef = useRef(AppState.currentState);

    // Sincroniza los componentes nativos (alertas, teclado) con el modo elegido en Ajustes
    useEffect(() => {
        Appearance.setColorScheme(isDark ? 'dark' : 'light');
    }, [isDark]);

    const authenticateUser = useCallback(async () => {
        if (isAuthenticatingRef.current) return;
        isAuthenticatingRef.current = true;
        setIsAuthenticating(true);
        setAuthError('');

        try {
            const result = await LocalAuthentication.authenticateAsync({
                promptMessage: 'Desbloqueá ExpenseTracker',
                cancelLabel: 'Cancelar',
                fallbackLabel: 'Usar código',
            });

            if (result.success) {
                setIsLocked(false);
            } else if (result.error === 'user_cancel' || result.error === 'system_cancel') {
                setAuthError('Autenticación cancelada. Tocá Desbloquear para reintentar.');
            } else {
                setAuthError('No se pudo verificar tu identidad. Intentá nuevamente.');
            }
        } catch (error) {
            console.error('[BiometricLock] Error al autenticar:', error);
            setAuthError('Error al iniciar la autenticación del dispositivo.');
        } finally {
            isAuthenticatingRef.current = false;
            setIsAuthenticating(false);
        }
    }, []);

    // Bloqueo inicial al abrir la app si el ajuste está activado
    useEffect(() => {
        if (!isLoaded || hasCheckedInitialLock.current) return;
        hasCheckedInitialLock.current = true;

        if (biometricEnabled) {
            setIsLocked(true);
            authenticateUser();
        }
    }, [isLoaded, biometricEnabled, authenticateUser]);

    // Bloqueo al volver desde segundo plano (background -> active)
    useEffect(() => {
        const subscription = AppState.addEventListener('change', (nextAppState) => {
            const previousState = appStateRef.current;
            appStateRef.current = nextAppState;

            if (
                biometricEnabled &&
                previousState === 'background' &&
                nextAppState === 'active' &&
                !isAuthenticatingRef.current &&
                !isSystemPickerActive()
            ) {
                setIsLocked(true);
                authenticateUser();
            }
        });

        return () => subscription.remove();
    }, [biometricEnabled, authenticateUser]);

    if (!isLoaded) {
        return (
            <View style={[styles.loadingContainer, { backgroundColor: colors.background }]}>
                <StatusBar style={isDark ? 'light' : 'dark'} />
                <ActivityIndicator size="large" color={colors.textSecondary} />
            </View>
        );
    }

    return (
        <View style={styles.appContainer}>
            <StatusBar style={isDark ? 'light' : 'dark'} />
            <StackNavigator />
            <ToastBanner message={toastMessage} />
            {isLocked ? (
                <View style={styles.lockOverlay}>
                    <BiometricLockScreen
                        onUnlock={authenticateUser}
                        isAuthenticating={isAuthenticating}
                        errorMessage={authError}
                    />
                </View>
            ) : null}
        </View>
    );
}

export default function App() {
    return (
        <SafeAreaProvider>
            <ExpensesProvider>
                <MainApp />
            </ExpensesProvider>
        </SafeAreaProvider>
    );
}

const styles = StyleSheet.create({
    appContainer: {
        flex: 1,
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    lockOverlay: {
        ...StyleSheet.absoluteFillObject,
        zIndex: 999,
        elevation: 999,
    },
});
