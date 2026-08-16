import { Canvas } from "@shopify/react-native-skia";
import { useState } from "react";
import { Pressable, StyleSheet, Text, View, useWindowDimensions } from "react-native";
import { Gesture, GestureDetector, GestureHandlerRootView } from "react-native-gesture-handler";
import { Easing, useSharedValue, withTiming } from "react-native-reanimated";

import { Flowers } from "@/components/Flowers";
import { LiquidGlass } from "@/components/LiquidGlass";

export default function LiquidGlassScreen() {
    const { width, height } = useWindowDimensions();
    const moved = useSharedValue(0);
    const running = useSharedValue(1);
    const [flowing, setFlowing] = useState(true);

    const tap = Gesture.Tap().onEnd(() => {
        moved.value = withTiming(moved.value === 0 ? 1 : 0, {
            duration: 800,
            easing: Easing.inOut(Easing.cubic),
        });
    });

    const toggleFlowers = () => {
        const next = !flowing;
        setFlowing(next);
        running.value = next ? 1 : 0;
    };

    return (
        <GestureHandlerRootView style={styles.container}>
            <GestureDetector gesture={tap}>
                <View style={styles.container}>
                    <Canvas style={StyleSheet.absoluteFill}>
                        <Flowers width={width} height={height} running={running} />
                        <LiquidGlass width={width} height={height} moved={moved} />
                    </Canvas>
                </View>
            </GestureDetector>

            <Pressable style={styles.control} onPress={toggleFlowers}>
                <Text style={styles.controlText}>{flowing ? "❚❚ Pause" : "▶ Play"}</Text>
            </Pressable>
        </GestureHandlerRootView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#000",
    },
    control: {
        position: "absolute",
        top: 60,
        right: 20,
        backgroundColor: "rgba(255, 255, 255, 0.85)",
        paddingHorizontal: 16,
        paddingVertical: 10,
        borderRadius: 20,
    },
    controlText: {
        color: "#111",
        fontWeight: "700",
        fontSize: 15,
    },
});