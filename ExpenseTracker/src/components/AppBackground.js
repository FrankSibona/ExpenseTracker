import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useTheme } from '../theme/theme';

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
