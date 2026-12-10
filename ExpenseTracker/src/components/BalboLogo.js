// componente del logo en svg
import Svg, { Rect, Path } from 'react-native-svg';

/**
 * Logo geométrico reutilizable de Balbo Tracker.
 * Con showBackground={false} renderiza solo la "B" para usar como marca de agua.
 */
export default function BalboLogo({ size = 32, showBackground = true, style }) {
    return (
        <Svg width={size} height={size} viewBox="0 0 100 100" fill="none" style={style}>
            {showBackground ? (
                <Rect width="100" height="100" rx="22" fill="#4A192C" />
            ) : null}

            <Path d="M24 22 L34 32 L34 45 L24 55 Z" fill="#E8C5D0" />
            <Path d="M24 60 L34 50 L34 68 L24 78 Z" fill="#E8C5D0" />

            <Path
                d="M28 20 H56 C70 20 77 27 77 37 C77 44 73 48 67 50 C75 52 80 58 80 67 C80 78 71 84 56 84 H28 L37 75 H55 C64 75 69 72 69 66 C69 59 64 56 55 56 H49 L58 47 C64 46 66 43 66 38 C66 32 62 29 54 29 H37 L28 20 Z"
                fill="#FFFFFF"
            />

            <Path d="M36 46 H55 L48 54 H36 Z" fill="#FFFFFF" />
        </Svg>
    );
}
