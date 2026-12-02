import React from 'react';
import { NavigationContainer, DefaultTheme, DarkTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import TabNavigator from './TabNavigator';
import NewExpenseModal from '../screens/NewExpenseModal';
import ExpenseDetailScreen from '../screens/ExpenseDetailScreen';
import { useTheme } from '../theme/theme';

const Stack = createNativeStackNavigator();

export default function StackNavigator() {
    const { colors, isDark } = useTheme();

    const baseTheme = isDark ? DarkTheme : DefaultTheme;
    const navigationTheme = {
        ...baseTheme,
        colors: {
            ...baseTheme.colors,
            primary: colors.primary,
            background: colors.background,
            card: colors.header,
            text: colors.text,
            border: colors.border,
        },
    };

    return (
        <NavigationContainer theme={navigationTheme}>
            <Stack.Navigator
                screenOptions={{
                    headerStyle: {
                        backgroundColor: colors.header,
                    },
                    headerTintColor: '#ffffff',
                    headerTitleStyle: {
                        fontWeight: '700',
                    },
                    contentStyle: { backgroundColor: colors.background },
                }}
            >
                <Stack.Screen
                    name="MainTabs"
                    component={TabNavigator}
                    options={{
                        headerShown: false,
                    }}
                />
                <Stack.Screen
                    name="ExpenseDetail"
                    component={ExpenseDetailScreen}
                    options={{
                        title: 'Detalle del Gasto',
                    }}
                />
                <Stack.Screen
                    name="NewExpenseModal"
                    component={NewExpenseModal}
                    options={({ route }) => ({
                        title: route.params?.expenseId ? 'Editar Gasto' : 'Cargar Nuevo Gasto',
                        presentation: 'modal',
                    })}
                />
            </Stack.Navigator>
        </NavigationContainer>
    );
}
