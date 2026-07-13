import { Platform, StyleSheet, LayoutRectangle, View, Text } from 'react-native';
import { useState } from 'react';
import { PanGesture } from '@/components/PanGesture';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

const ExploreScreen = () => {
    const [container, setContainer] = useState<null | LayoutRectangle>()

    return (
        <GestureHandlerRootView>
            <PanGesture width={800} height={900} />
        </GestureHandlerRootView>
    )
}

export default ExploreScreen

