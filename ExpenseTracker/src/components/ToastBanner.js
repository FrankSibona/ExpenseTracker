import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../theme/theme';

export default function ToastBanner({ message }) {
    const insets = useSafeAreaInsets();
    const { colors, radii, heroShadow } = useTheme();
    const opacity = useRef(new Animated.Value(0)).current;
    const translateY = useRef(new Animated.Value(-16)).current;

    useEffect(() => {
        if (message) {
            Animated.parallel([
                Animated.timing(opacity, {
                    toValue: 1,
                    duration: 200,
                    useNativeDriver: true,
                }),
                Animated.spring(translateY, {
                    toValue: 0,
                    friction: 7,
                    useNativeDriver: true,
                }),
            ]).start();
        } else {
            Animated.timing(opacity, {
                toValue: 0,
                duration: 160,
                useNativeDriver: true,
            }).start();
        }
    }, [message, opacity, translateY]);

    if (!message) return null;

    return (
        <Animated.View
            pointerEvents="none"
            style={[
                styles.wrapper,
                {
                    top: Math.max(insets.top + 8, 28),
                    opacity,
                    transform: [{ translateY }],
                },
            ]}
        >
            <View
                style={[
                    styles.pill,
                    {
                        backgroundColor: colors.hero,
                        borderColor: colors.heroBorder,
                        borderRadius: radii.pill,
                        ...heroShadow,
                    },
                ]}
            >
                <Ionicons name="checkmark-circle" size={17} color={colors.heroDot} />
                <Text style={[styles.text, { color: colors.onHero }]}>{message}</Text>
            </View>
        </Animated.View>
    );
}

const styles = StyleSheet.create({
    wrapper: {
        position: 'absolute',
        left: 24,
        right: 24,
        alignItems: 'center',
        zIndex: 900,
        elevation: 900,
    },
    pill: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        paddingVertical: 10,
        paddingHorizontal: 18,
        borderWidth: 1,
    },
    text: {
        fontSize: 13,
        fontWeight: '600',
    },
});
