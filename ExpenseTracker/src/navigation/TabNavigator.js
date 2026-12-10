// maneja las pantallas y la barra de accion
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native'; // componentes básicos y detección de plataforma
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs'; // crea el navegador de pestañas inferiores
import { BlurView } from 'expo-blur'; // efecto de desenfoque (vidrio esmerilado) en móvil
import { Ionicons } from '@expo/vector-icons'; // íconos de la barra
import { useSafeAreaInsets } from 'react-native-safe-area-context'; // calcula márgenes seguros (notch / barra gestual)
import { useTheme } from '../theme/theme'; // colores y modo oscuro/claro
import HomeScreen from '../screens/HomeScreen';
import ExpensesScreen from '../screens/ExpensesScreen';
import MonthsScreen from '../screens/MonthsScreen';
import SettingsScreen from '../screens/SettingsScreen';

const Tab = createBottomTabNavigator(); // instancia del navegador de pestañas

// Etiqueta e íconos (activo e inactivo) de cada pestaña
const TAB_META = {
    Inicio: { label: 'Inicio', activeIcon: 'home', inactiveIcon: 'home-outline' },
    Gastos: { label: 'Gastos', activeIcon: 'receipt', inactiveIcon: 'receipt-outline' },
    Meses: { label: 'Meses', activeIcon: 'calendar', inactiveIcon: 'calendar-outline' },
    Ajustes: { label: 'Ajustes', activeIcon: 'options', inactiveIcon: 'options-outline' },
};

// Barra de acción
function FloatingPillTabBar({ state, navigation }) {
    const insets = useSafeAreaInsets(); // margen inferior seguro del teléfono
    const { colors, isDark } = useTheme(); // paleta y modo actual

    // Colores de pestaña activa, inactiva y fondo translúcido del vidrio
    const activeTint = isDark ? colors.tabActive : colors.hero;
    const inactiveTint = colors.tabInactive;
    const activePillBg = colors.primarySoft;
    const glassOverlayBg =
        Platform.OS === 'web'
            ? isDark
                ? 'rgba(50, 38, 45, 0.72)'
                : 'rgba(255, 255, 255, 0.72)'
            : isDark
              ? 'rgba(33, 26, 30, 0.48)'
              : 'rgba(255, 255, 255, 0.45)';

    // Dibuja cada botón de pestaña (Inicio, Gastos, Meses, Ajustes)
    const renderTabItem = (routeName) => {
        const routeIndex = state.routes.findIndex((r) => r.name === routeName); // busca la posición de la ruta
        if (routeIndex === -1) return null; // si la ruta no existe, no se dibuja
        const route = state.routes[routeIndex]; // ruta actual
        const isFocused = state.index === routeIndex; // true si es la pestaña actual
        const meta = TAB_META[routeName]; // metadatos de la pestaña

        // Navega a la pestaña al tocarla (si no estaba ya activa)
        const onPress = () => {
            const event = navigation.emit({
                type: 'tabPress',
                target: route.key,
                canPreventDefault: true,
            });
            if (!isFocused && !event.defaultPrevented) {
                navigation.navigate(route.name);
            }
        };

        return (
            <Pressable
                key={route.key}
                onPress={onPress}
                accessibilityRole="tab"
                accessibilityState={{ selected: isFocused }}
                accessibilityLabel={meta.label}
                style={styles.tabSlot}
            >
                {/* Pastilla interna que se pinta de color cuando la pestaña está activa */}
                <View
                    style={[
                        styles.tabInnerPill,
                        isFocused && { backgroundColor: activePillBg },
                    ]}
                >
                    <Ionicons
                        name={isFocused ? meta.activeIcon : meta.inactiveIcon}
                        size={19}
                        color={isFocused ? activeTint : inactiveTint}
                    />
                    <Text
                        numberOfLines={1}
                        style={[
                            styles.tabLabel,
                            {
                                color: isFocused ? activeTint : inactiveTint,
                                fontWeight: isFocused ? '700' : '500',
                            },
                        ]}
                    >
                        {meta.label}
                    </Text>
                </View>
            </Pressable>
        );
    };

    return (
        // Contenedor flotante posicionado abajo respetando el margen seguro
        <View
            pointerEvents="box-none"
            style={[
                styles.outerWrapper,
                {
                    bottom: Math.max(insets.bottom, 14),
                },
            ]}
        >
            {/* Sombra exterior de la barra */}
            <View
                style={[
                    styles.shadowWrapper,
                    isDark ? styles.shadowDark : styles.shadowLight,
                ]}
            >
                {/* Recorte redondeado tipo píldora */}
                <View style={styles.pillClip}>
                    {/* Desenfoque nativo en iOS y Android */}
                    {Platform.OS !== 'web' ? (
                        <BlurView
                            intensity={85}
                            tint={isDark ? 'dark' : 'light'}
                            blurMethod="dimezisBlurView"
                            style={StyleSheet.absoluteFill}
                        />
                    ) : null}

                    {/* Capa de tinte translúcido (y blur CSS en Web) */}
                    <View
                        style={[
                            StyleSheet.absoluteFill,
                            { backgroundColor: glassOverlayBg },
                            Platform.OS === 'web'
                                ? { backdropFilter: 'blur(16px)', WebkitBackdropFilter: 'blur(16px)' }
                                : null,
                        ]}
                    />

                    {/* Fila con las 4 pestañas y el botón central + */}
                    <View style={styles.itemsRow}>
                        {renderTabItem('Inicio')}
                        {renderTabItem('Gastos')}

                        {/* Botón central + para cargar un nuevo gasto */}
                        <View style={styles.centerSlot}>
                            <Pressable
                                onPress={() => navigation.navigate('NewExpenseModal')}
                                accessibilityRole="button"
                                accessibilityLabel="Cargar nuevo gasto"
                                style={({ pressed }) => [
                                    styles.centerAddButton,
                                    { backgroundColor: colors.hero },
                                    pressed && styles.centerAddPressed,
                                ]}
                            >
                                <Ionicons name="add" size={25} color={colors.onHero} />
                            </Pressable>
                        </View>

                        {renderTabItem('Meses')}
                        {renderTabItem('Ajustes')}
                    </View>
                </View>
            </View>
        </View>
    );
}

// Navegador principal de pestañas que reemplaza la barra por defecto con FloatingPillTabBar
export default function TabNavigator() {
    return (
        <Tab.Navigator
            tabBar={(props) => <FloatingPillTabBar {...props} />}
            screenOptions={{
                headerShown: false, // cada pantalla maneja su propio encabezado
            }}
        >
            <Tab.Screen name="Inicio" component={HomeScreen} />
            <Tab.Screen name="Gastos" component={ExpensesScreen} />
            <Tab.Screen name="Meses" component={MonthsScreen} />
            <Tab.Screen name="Ajustes" component={SettingsScreen} />
        </Tab.Navigator>
    );
}

const styles = StyleSheet.create({
    outerWrapper: {
        position: 'absolute',
        left: 16,
        right: 16,
        zIndex: 100,
    },
    shadowWrapper: {
        borderRadius: 999,
    },
    shadowLight: {
        shadowColor: '#2A111A',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.09,
        shadowRadius: 18,
        elevation: 8,
    },
    shadowDark: {
        shadowColor: '#000000',
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.38,
        shadowRadius: 20,
        elevation: 10,
    },
    pillClip: {
        borderRadius: 999,
        overflow: 'hidden',
    },
    itemsRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 8,
        paddingVertical: 7,
    },
    tabSlot: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
    },
    tabInnerPill: {
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 6,
        paddingHorizontal: 10,
        borderRadius: 999,
        minWidth: 56,
        gap: 2,
    },
    tabLabel: {
        fontSize: 10.5,
        letterSpacing: -0.1,
    },
    centerSlot: {
        paddingHorizontal: 6,
        alignItems: 'center',
        justifyContent: 'center',
    },
    centerAddButton: {
        width: 46,
        height: 46,
        borderRadius: 23,
        alignItems: 'center',
        justifyContent: 'center',
    },
    centerAddPressed: {
        transform: [{ scale: 0.94 }],
        opacity: 0.92,
    },
});
