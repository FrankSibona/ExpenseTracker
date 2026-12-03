import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useTheme } from '../theme/theme';

/**
 * Fondo liso y limpio en gris hielo muy clarito (#F4F7FA en modo claro).
 */
export default function AppBackground({ children, style }) {
    const { colors } = useTheme();

    return (
        <View style={[styles.container, { backgroundColor: colors.background }, style]}>
            {children}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
});
