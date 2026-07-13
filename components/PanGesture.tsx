import { View, StyleSheet } from "react-native";
// import PanGestureHan
import { Gesture, GestureDetector,  } from "react-native-gesture-handler"

import { Card, CARD_HEIGHT, CARD_WIDTH, Cards } from "./Card";
import Animated, { clamp, useAnimatedStyle, useSharedValue, withDecay } from "react-native-reanimated";

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
});

interface GestureProps {
    width: number;
    height: number;
}

export const PanGesture = ({ width, height }: GestureProps) => {

    console.log({ width, height });

    const boundX = width - CARD_WIDTH;
    const boundY = height - CARD_HEIGHT - 11
    const translateX = useSharedValue(0)
    const translateY = useSharedValue(0)
    const prevTranslationX = useSharedValue(0);
    const prevTranslationY = useSharedValue(0);

    const panGesture = Gesture.Pan()
        .onStart(() => {
            prevTranslationX.value = translateX.value
            prevTranslationY.value = translateY.value
        })
        .onUpdate((event) => {
            translateX.value = clamp(prevTranslationX.value + event.translationX, 0, boundX) 
            translateY.value = clamp(prevTranslationY.value + event.translationY, 0, boundY)
        })
        .onEnd((event) => {
            translateX.value = withDecay({ velocity: event.velocityX, clamp: [0, boundX], rubberBandEffect: true })
            translateY.value = withDecay({velocity: event.velocityY, clamp: [0, boundY], rubberBandEffect: true})
        })
    
    const animatedStyles = useAnimatedStyle(() => ({
        transform: [
            { translateX: translateX.value },
            {translateY: translateY.value}
        ]
    }))

    // const onGestureEvent = useAnimatedGestureHandler()
    return (
        <View style={styles.container}>
            <GestureDetector gesture={panGesture} >
                <Animated.View style={animatedStyles}>
                    <Card card={Cards.Card1} />
                </Animated.View>
            </GestureDetector>
        </View>
    );
};