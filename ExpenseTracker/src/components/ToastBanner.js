import React, { useEffect, useRef, useState } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../theme/theme';

export default function ToastBanner({ message }) {
    const insets = useSafeAreaInsets();
    const { colors, radii } = useTheme();
    const opacity = useRef(new Animated.Value(0)).current;
    const translateY = useRef(new Animated.Value(-16)).current;
    const [renderedMessage, setRenderedMessage] = useState(message);

    const incomingText = typeof message === 'string' ? message : message?.message || '';
    const activeMessage = incomingText ? message : renderedMessage;
    const text =
        typeof activeMessage === 'string' ? activeMessage : activeMessage?.message || '';
    const isWarning = typeof activeMessage === 'object' && activeMessage?.type === 'warning';

    useEffect(() => {
        if (incomingText) {
            setRenderedMessage(message);
            opacity.setValue(0);
            translateY.setValue(-16);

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
        } else if (renderedMessage) {
            Animated.parallel([
                Animated.timing(opacity, {
                    toValue: 0,
                    duration: 160,
                    useNativeDriver: true,
                }),
                Animated.timing(translateY, {
                    toValue: -16,
                    duration: 160,
                    useNativeDriver: true,
                }),
            ]).start(({ finished }) => {
                if (finished) {
                    setRenderedMessage(null);
                }
            });
        }
    }, [incomingText, message, opacity, translateY]);

    if (!text) return null;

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
                        backgroundColor: isWarning ? colors.danger : colors.hero,
                        borderRadius: radii.pill,
                    },
                ]}
            >
                <Ionicons
                    name={isWarning ? 'alert-circle' : 'checkmark-circle'}
                    size={18}
                    color={isWarning ? '#FFFFFF' : colors.onHeroMuted}
                />
                <Text
                    style={[styles.text, { color: isWarning ? '#FFFFFF' : colors.onHero }]}
                    numberOfLines={2}
                >
                    {text}
                </Text>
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
    },
    text: {
        fontSize: 13,
        fontWeight: '600',
        flexShrink: 1,
    },
});
