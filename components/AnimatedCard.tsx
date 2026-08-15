import { Dimensions, StyleSheet } from "react-native";
import Animated, { interpolate, useAnimatedStyle } from "react-native-reanimated";

import type { Cards } from "./Card";
import { Card } from "./Card";
import { StyleGuide } from "./StyleGuide";

const { width } = Dimensions.get("window");
const origin = -(width / 2 - StyleGuide.spacing * 2);
const styles = StyleSheet.create({
    overlay: {
        ...StyleSheet.absoluteFillObject,
        justifyContent: "center",
        alignItems: "center",
        padding: StyleGuide.spacing * 4,
    },
});

interface AnimatedCardProps {
    transition: any;
    index: number;
    card: Cards;
}

export const AnimatedCard = ({ card, transition, index }: AnimatedCardProps) => {
    const alpha = (index - 1) * Math.PI / 6; // Pi is 180 degs, so we are rotating the cards by 30 degs each time

    const style = useAnimatedStyle(() => {
        const rotate = interpolate(transition.value, [0, 1], [0, alpha]);

        return {
            transform: [
                { translateX: origin },
                { rotate: `${rotate}rad` },
                { translateX: -origin }
            ],
        }
    })
    return (
        <Animated.View key={card} style={[styles.overlay, style]}>
            <Card {...{ card }} />
        </Animated.View>
    );
};

