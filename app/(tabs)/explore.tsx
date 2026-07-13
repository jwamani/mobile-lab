import {LayoutRectangle, useWindowDimensions} from 'react-native';
import { useState } from 'react';
import { PanGesture } from '@/components/PanGesture';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

const ExploreScreen = () => {
    const [container, setContainer] = useState<null | LayoutRectangle>()
    const { width, height } = useWindowDimensions();
    return (
        <GestureHandlerRootView>
            <PanGesture width={width} height={height} />
        </GestureHandlerRootView>
    )
}

export default ExploreScreen

