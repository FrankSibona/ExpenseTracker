// navegador principal, define las 4 pantallas principales
import { NavigationContainer, DefaultTheme, DarkTheme } from '@react-navigation/native'; // contenedor raíz y temas base de navegación
import { createNativeStackNavigator } from '@react-navigation/native-stack'; // crea la navegación en pila (pantallas una encima de otra)
import TabNavigator from './TabNavigator'; // barra inferior con las 4 pestañas principales
import NewExpenseModal from '../screens/NewExpenseModal'; // modal para crear o editar un gasto
import ExpenseDetailScreen from '../screens/ExpenseDetailScreen'; // pantalla de detalle de un gasto
import ManageCategoriesScreen from '../screens/ManageCategoriesScreen'; // pantalla para administrar categorías
import { useTheme } from '../theme/theme'; // hook para obtener los colores del tema activo

const Stack = createNativeStackNavigator(); // instancia del navegador en pila

export default function StackNavigator() {
    const { colors, isDark } = useTheme(); // obtiene colores y si está en modo oscuro

    // arma el tema de React Navigation combinando el tema base con los colores de la app
    const baseTheme = isDark ? DarkTheme : DefaultTheme;
    const navigationTheme = {
        ...baseTheme,
        colors: {
            ...baseTheme.colors,
            primary: colors.primary, // color de acento
            background: colors.background, // fondo de las pantallas
            card: colors.header, // fondo de la barra superior
            text: colors.text, // color del texto
            border: colors.borderSubtle, // color de bordes
        },
    };

    return (
        // envuelve toda la navegación con el tema configurado
        <NavigationContainer theme={navigationTheme}>
            <Stack.Navigator
                screenOptions={{
                    headerStyle: {
                        backgroundColor: colors.header, // fondo del encabezado
                    },
                    headerTintColor: colors.text, // color del título y flecha volver
                    headerTitleStyle: {
                        fontWeight: '600',
                        fontSize: 17,
                    },
                    headerShadowVisible: false, // quita la sombra/línea inferior del encabezado
                    headerBackButtonDisplayMode: 'minimal', // muestra solo la flecha sin texto al volver
                    contentStyle: { backgroundColor: colors.background }, // color de fondo de cada pantalla
                }}
            >
                {/* Pantalla raíz con las 4 pestañas inferiores (sin header propio) */}
                <Stack.Screen
                    name="MainTabs"
                    component={TabNavigator}
                    options={{ headerShown: false }}
                />
                {/* Pantalla de detalle de un gasto */}
                <Stack.Screen
                    name="ExpenseDetail"
                    component={ExpenseDetailScreen}
                    options={{ title: 'Detalle' }}
                />
                {/* Pantalla para crear, editar y eliminar categorías */}
                <Stack.Screen
                    name="ManageCategories"
                    component={ManageCategoriesScreen}
                    options={{ title: 'Categorías' }}
                />
                {/* Modal para crear o editar un gasto (cambia el título si recibe expenseId) */}
                <Stack.Screen
                    name="NewExpenseModal"
                    component={NewExpenseModal}
                    options={({ route }) => ({
                        title: route.params?.expenseId ? 'Editar gasto' : 'Nuevo gasto',
                        presentation: 'modal',
                    })}
                />
            </Stack.Navigator>
        </NavigationContainer>
    );
}
