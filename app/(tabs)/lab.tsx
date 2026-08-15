import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { Image } from "expo-image";
import { useState } from "react";
import { Button, StyleSheet, Text, View } from "react-native";
import { Gesture, GestureDetector, GestureHandlerRootView } from 'react-native-gesture-handler';
import Animated, { runOnJS, useAnimatedStyle, useSharedValue } from "react-native-reanimated";
import { useThemeColor } from "@/hooks/use-theme-color";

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

    const backgroundColor = useThemeColor({}, 'background');

    return (
        <View style={[styles.container, { backgroundColor }]}>
            <Image
                source={require("@/assets/images/islamic-new-year-bro.svg")}
                style={styles.islamImage}
            />

            <ThemedView style={{  top: 50}}>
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
        </View>


    )
}

const styles = StyleSheet.create({
    islamImage: {
        height: 250,
        width: 250,
        position: 'absolute',
        top: 70,
        left: 100,
    },
    container: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 40 },
    label: { fontSize: 14, marginBottom: 10 },
    box: { width: 80, height: 80, borderRadius: 12 },
    screen: {}
})