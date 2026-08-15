import React, { useEffect, useState } from "react";
import { StyleSheet, View, Button } from "react-native";
import { StyleGuide } from "./StyleGuide";
import {cards} from "./Card";

import { AnimatedCard } from "./AnimatedCard";
import { useDerivedValue, useSharedValue, withSpring, withTiming } from "react-native-reanimated";

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: StyleGuide.palette.background,
        justifyContent: "flex-end",
    },
});

export const UseTransition = () => {
    const [toggled, setToggle] = useState(false);

    const isToggled = useSharedValue(false);

    useEffect(() => {
        isToggled.value = toggled
    }, [toggled, isToggled]);

    const transition = useDerivedValue(() => {
        return withTiming(isToggled.value);
    })
    return (
        <View style={styles.container}>
            {cards.slice(0, 3).map((card, index) => (
                <AnimatedCard key={card} {...{ index, card, transition }} />
            ))}
            <Button
                title={toggled ? "Reset" : "Start"}
                onPress={() => setToggle((prev) => !prev)}
            />
        </View>
    );
};