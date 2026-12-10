// componente del fondo de la app
import { StyleSheet, View } from 'react-native'; // importa estilos y componentes de react native
import { useTheme } from '../theme/theme'; // importa el theme (claro/oscuro)

export default function AppBackground({ children, style }) { // se define el componente que puede recibir elementos y estilos
    const { colors } = useTheme(); // usa el theme y saca los colores que corresponden

    return ( // retorna un view con el fondo del theme y los estilos
        <View style={[styles.container, { backgroundColor: colors.background }, style]}>
            {children}
        </View>
    );
}

const styles = StyleSheet.create({ // crea el estilo para la vista
    container: {
        flex: 1,
    },
});
