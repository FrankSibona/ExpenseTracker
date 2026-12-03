import React from 'react';
import { StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../theme/theme';

export default function AppBackground({ children, style }) {
    const { colors } = useTheme();

    return (
        <LinearGradient
            colors={colors.bgGradient}
            locations={[0, 0.28, 0.56, 0.82, 1]}
            start={{ x: 0.85, y: 0 }}
            end={{ x: 0.15, y: 1 }}
            style={[styles.container, style]}
        >
            {children}
        </LinearGradient>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
});
