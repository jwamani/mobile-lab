import ParallaxScrollView from "@/components/parallax-scroll-view";
import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { Image } from "expo-image";
import { Button, StyleSheet, View, Text } from "react-native";
import { Gesture, GestureDetector, GestureHandlerRootView } from 'react-native-gesture-handler';
import Animated, { useSharedValue, useAnimatedStyle, runOnJS } from "react-native-reanimated";
import { useState } from "react";

export default function LabScreen() {

    // --- JS-thread version (PanResponder replaced with a plain gesture + JS callback) ---
    const [jsPosition, setJsPosition] = useState({ x: 0, y: 0 });

    const updatePositionOnJS = (x: any, y: any) => {
        setJsPosition({ x, y });
    };

    const jsGesture = Gesture.Pan().onUpdate((e) => {
        'worklet';
        runOnJS(updatePositionOnJS)(e.translationX, e.translationY);
    });

    

    // --- UI-thread version (Reanimated worklet, no JS involved per-frame) ---
    const translateX = useSharedValue(0);
    const translateY = useSharedValue(0);

    const uiGesture = Gesture.Pan().onUpdate((e) => {
        'worklet';
        translateX.value = e.translationX;
        translateY.value = e.translationY;
    });

    const uiAnimatedStyle = useAnimatedStyle(() => ({
        transform: [
            { translateX: translateX.value },
            { translateY: translateY.value },
        ],
    }));

    // --- The JS thread blocker ---
    const blockJSThread = (ms = 3000) => {
        const start = Date.now();
        while (Date.now() - start < ms) {
            // synchronous spin — freezes JS thread event loop
        }
    };
    return (
        <ParallaxScrollView
            headerBackgroundColor={{ light: "#ccc", dark: "#0ce" }}
            headerImage={
                <Image
                    source={require("@/assets/images/islamic-new-year-bro.svg")}
                    style={styles.islamImage}
                />}>
            <ThemedView>
                <ThemedText type="title">
                    Welcome here to labs
                </ThemedText>
            </ThemedView>

            <GestureHandlerRootView style={{ flex: 1 }}>
                <View style={styles.container}>
                    <Text style={styles.label}>JS-thread box (setState-driven)</Text>
                    <GestureDetector gesture={jsGesture}>
                        <View
                            style={[
                                styles.box,
                                { backgroundColor: 'tomato', transform: [{ translateX: jsPosition.x }, { translateY: jsPosition.y }] },
                            ]}
                        />
                    </GestureDetector>

                    <Text style={styles.label}>UI-thread box (Reanimated worklet)</Text>
                    <GestureDetector gesture={uiGesture}>
                        <Animated.View style={[styles.box, { backgroundColor: 'dodgerblue' }, uiAnimatedStyle]} />
                    </GestureDetector>

                    <Button title="Block JS thread for 3s" onPress={() => blockJSThread(3000)} />
                </View>
            </GestureHandlerRootView>
        </ParallaxScrollView>
    )
}

const styles = StyleSheet.create({
    islamImage: {
        height: 250,
        width: 250,
        position: 'absolute',
        bottom: 0,
        left: 100,
    },
    container: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 40 },
    label: { fontSize: 14, marginBottom: 10 },
    box: { width: 80, height: 80, borderRadius: 12 },
})