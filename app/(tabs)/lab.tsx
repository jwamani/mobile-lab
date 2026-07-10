import ParallaxScrollView from "@/components/parallax-scroll-view";
import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { Image } from "expo-image";
import { StyleSheet } from "react-native";

export default function LabScreen() {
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
    }
})