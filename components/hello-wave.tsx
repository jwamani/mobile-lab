import Animated from 'react-native-reanimated';
import {Feather} from "@expo/vector-icons"

export function HelloWave() {
    return (
        <Animated.Text
            style={{
                fontSize: 28,
                lineHeight: 32,
                marginTop: -6,
                animationName: {
                    '0%': { transform: [{ rotate: '0deg' }] },
                    '25%': { transform: [{ rotate: '-25deg' }] },
                    '50%': { transform: [{ rotate: '0deg' }] },
                    '75%': { transform: [{ rotate: '25deg' }] },
                    '100%': { transform: [{ rotate: '0deg' }] },
                },
                animationIterationCount: 'infinite',
                animationDuration: '1400ms',
                animationTimingFunction: 'linear'
            }}>
            <Feather name="bell" size={28} />
        </Animated.Text>
    );
}
