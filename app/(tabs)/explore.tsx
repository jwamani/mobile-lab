import { useWindowDimensions } from 'react-native';
import { PanGesture } from '@/components/PanGesture';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { useThemeColor } from '@/hooks/use-theme-color';

const ExploreScreen = () => {
    const { width, height } = useWindowDimensions();
    const backgroundColor = useThemeColor({}, 'background');
    return (
        <GestureHandlerRootView style={[{ flex: 1, backgroundColor }]}>
            <PanGesture width={width} height={height} />
        </GestureHandlerRootView>
    );
}

export default ExploreScreen

