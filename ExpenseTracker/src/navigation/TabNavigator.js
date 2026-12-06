import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { BlurView } from 'expo-blur';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../theme/theme';
import HomeScreen from '../screens/HomeScreen';
import ExpensesScreen from '../screens/ExpensesScreen';
import MonthsScreen from '../screens/MonthsScreen';
import SettingsScreen from '../screens/SettingsScreen';

const Tab = createBottomTabNavigator();

const TAB_META = {
    Inicio: { label: 'Inicio', activeIcon: 'home', inactiveIcon: 'home-outline' },
    Gastos: { label: 'Gastos', activeIcon: 'receipt', inactiveIcon: 'receipt-outline' },
    Meses: { label: 'Meses', activeIcon: 'calendar', inactiveIcon: 'calendar-outline' },
    Ajustes: { label: 'Ajustes', activeIcon: 'options', inactiveIcon: 'options-outline' },
};

function FloatingPillTabBar({ state, navigation }) {
    const insets = useSafeAreaInsets();
    const { colors, isDark } = useTheme();

    const activeTint = isDark ? colors.tabActive : colors.hero;
    const inactiveTint = colors.tabInactive;
    const activePillBg = colors.primarySoft;
    const glassOverlayBg =
        Platform.OS === 'ios'
            ? isDark
                ? 'rgba(33, 26, 30, 0.72)'
                : 'rgba(255, 255, 255, 0.75)'
            : Platform.OS === 'web'
              ? isDark
                  ? 'rgba(33, 26, 30, 0.85)'
                  : 'rgba(255, 255, 255, 0.86)'
              : isDark
                ? 'rgba(33, 26, 30, 0.94)'
                : 'rgba(255, 255, 255, 0.95)';

    const renderTabItem = (routeName) => {
        const routeIndex = state.routes.findIndex((r) => r.name === routeName);
        if (routeIndex === -1) return null;
        const route = state.routes[routeIndex];
        const isFocused = state.index === routeIndex;
        const meta = TAB_META[routeName];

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
        <View
            pointerEvents="box-none"
            style={[
                styles.outerWrapper,
                {
                    bottom: Math.max(insets.bottom, 14),
                },
            ]}
        >
            <View
                style={[
                    styles.shadowWrapper,
                    Platform.OS === 'android' && { backgroundColor: colors.tabBar },
                    isDark ? styles.shadowDark : styles.shadowLight,
                ]}
            >
                <View style={[styles.pillClip, { borderColor: colors.borderSubtle }]}>
                    {Platform.OS === 'ios' ? (
                        <BlurView
                            intensity={85}
                            tint={isDark ? 'dark' : 'light'}
                            style={StyleSheet.absoluteFill}
                        />
                    ) : null}

                    <View
                        style={[
                            StyleSheet.absoluteFill,
                            { backgroundColor: glassOverlayBg },
                            Platform.OS === 'web'
                                ? { backdropFilter: 'blur(16px)', WebkitBackdropFilter: 'blur(16px)' }
                                : null,
                        ]}
                    />

                    <View style={styles.itemsRow}>
                        {renderTabItem('Inicio')}
                        {renderTabItem('Gastos')}

                        {/* Botón central + */}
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

export default function TabNavigator() {
    return (
        <Tab.Navigator
            tabBar={(props) => <FloatingPillTabBar {...props} />}
            screenOptions={{
                headerShown: false,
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
        borderWidth: 1,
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
