import React, { useEffect } from 'react';
import { View, ActivityIndicator, StyleSheet, Appearance } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ExpensesProvider, useExpenses } from './src/context/ExpensesContext';
import { useTheme } from './src/theme/theme';
import StackNavigator from './src/navigation/StackNavigator';

function MainApp() {
    const { isLoaded } = useExpenses();
    const { colors, isDark } = useTheme();

    // Sincroniza los componentes nativos (alertas, teclado) con el modo elegido en Ajustes
    useEffect(() => {
        Appearance.setColorScheme(isDark ? 'dark' : 'light');
    }, [isDark]);

    if (!isLoaded) {
        return (
            <View style={[styles.loadingContainer, { backgroundColor: colors.background }]}>
                <StatusBar style={isDark ? 'light' : 'dark'} />
                <ActivityIndicator size="large" color={colors.textSecondary} />
            </View>
        );
    }

    return (
        <>
            <StatusBar style={isDark ? 'light' : 'dark'} />
            <StackNavigator />
        </>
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
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
});
