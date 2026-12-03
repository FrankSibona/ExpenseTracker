import React from 'react';
import { Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../theme/theme';

export default function FloatingAddButton({ onPress, label = 'Cargar nuevo gasto' }) {
    const { colors, heroShadow } = useTheme();

    return (
        <Pressable
            onPress={onPress}
            accessibilityRole="button"
            accessibilityLabel={label}
            style={({ pressed }) => [
                styles.fab,
                {
                    backgroundColor: pressed ? colors.darkActionPressed : colors.darkAction,
                    ...heroShadow,
                },
                pressed && styles.fabPressed,
            ]}
        >
            <Ionicons name="add" size={28} color={colors.onPrimary} />
        </Pressable>
    );
}

const styles = StyleSheet.create({
    fab: {
        position: 'absolute',
        right: 22,
        bottom: 20,
        width: 58,
        height: 58,
        borderRadius: 29,
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 50,
    },
    fabPressed: {
        transform: [{ scale: 0.95 }],
    },
});
