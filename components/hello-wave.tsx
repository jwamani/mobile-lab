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
                    '50%': { transform: [{ rotate: '25deg' }] },
                    '75%': {transform: [{rotate: '25deg'}]},
                },
                animationIterationCount: 'infinite',
                animationDuration: '500ms',
            }}>
            <Feather name="bell" size={28} />
        </Animated.Text>
    );
}
