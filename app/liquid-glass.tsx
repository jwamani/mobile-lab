import { Canvas } from "@shopify/react-native-skia";
import { StyleSheet, View, useWindowDimensions } from "react-native";

import { Flowers } from "@/components/Flowers";
import { LiquidGlass } from "@/components/LiquidGlass";

export default function LiquidGlassScreen() {
    const { width, height } = useWindowDimensions();

    return (
        <View style={styles.container}>
            <Canvas style={StyleSheet.absoluteFill}>
                <Flowers width={width} height={height} />
                <LiquidGlass width={width} height={height} />
            </Canvas>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#000",
    },
});