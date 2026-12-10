// notificacion de gasto guardado, eliminado, limite superado, etc.
import { useEffect, useRef, useState } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context'; // hook para obtener las dimensiones de la zona segura
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../theme/theme';

// funcion de la notificacion, recibe el msj q va a mostrar
export default function ToastBanner({ message }) {
    const insets = useSafeAreaInsets(); // obtenemos las dimensiones de la zona segura
    const { colors, radii } = useTheme(); // hook para obtener los colores y radios de la tema
    const opacity = useRef(new Animated.Value(0)).current; // valor de la animacion de opacidad
    const translateY = useRef(new Animated.Value(-16)).current; // valor de la animacion de traslacion
    const [renderedMessage, setRenderedMessage] = useState(message); // mensaje que se muestra en la notificacion

    // mensaje que se muestra en la notificacion
    // Extrae el texto del mensaje nuevo (puede venir como string o como objeto { message, type })
    const incomingText = typeof message === 'string' ? message : message?.message || '';
    // Mantiene el mensaje anterior mientras corre la animación de salida
    const activeMessage = incomingText ? message : renderedMessage;
    // Texto final que se muestra en la píldora
    const text =
        typeof activeMessage === 'string' ? activeMessage : activeMessage?.message || '';
    // Determina si es una advertencia para mostrarla en rojo con ícono de alerta
    const isWarning = typeof activeMessage === 'object' && activeMessage?.type === 'warning';

    // hook para manejar la animacion de entrada y salida de la notificacion
    useEffect(() => {
        if (incomingText) { // si hay un nuevo mensaje
            setRenderedMessage(message); // se actualiza el mensaje
            opacity.setValue(0); // se establece la opacidad en 0
            translateY.setValue(-16); // se establece la traslacion en -16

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
    }, [incomingText, message, opacity, translateY]); // se ejecuta cada vez que cambia el mensaje o las animaciones

    if (!text) return null; // si no hay mensaje, no se muestra la notificacion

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
