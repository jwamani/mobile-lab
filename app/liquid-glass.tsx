import { Scene } from "@/components/LiquidGlass";
import { StyleSheet } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";

export default function LiquidGlassScreen() {
    return (
        <GestureHandlerRootView style={styles.container}>
            <Scene />
        </GestureHandlerRootView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#000",
    },
});