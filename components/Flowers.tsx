import {
    Group,
    Image,
    useImage,
} from "@shopify/react-native-skia";
import { Easing, cancelAnimation, useAnimatedReaction, useDerivedValue, useSharedValue, withRepeat, withTiming } from "react-native-reanimated";
import type { SharedValue } from "react-native-reanimated";

export type FlowersProps = {
    width: number;
    height: number;
    /** 1 = scrolling, 0 = frozen. Toggle to inspect. */
    running: SharedValue<number>;
    /** Duration of one full scroll loop in ms. Default 7000. */
    duration?: number;
};

/**
 * Renders the flowers asset scrolling downward forever. Content-only (no own
 * Canvas) so it can be composed inside the same canvas as the glass.
 *
 * Two copies of the image are stacked (y=0 and y=-height) inside a Group whose
 * translate animates 0 -> height. Because the pattern repeats every `height`
 * pixels, the wrap is seamless.
 */
export const Flowers = ({ width, height, duration = 7000, running }: FlowersProps) => {
    const image = useImage(require("@/components/assets/flowers.jpg"));
    const progress = useSharedValue(0);

    // Start / stop the scroll when `running` changes.
    useAnimatedReaction(
        () => running.value,
        (current) => {
            if (current === 1) {
                progress.value = withRepeat(
                    withTiming(1, { duration, easing: Easing.linear }),
                    -1,
                    false
                );
            } else {
                cancelAnimation(progress);
            }
        },
        [duration]
    );

    const transform = useDerivedValue(() => [{ translateY: progress.value * height }]);

    if (!image) {
        return null;
    }

    return (
        <Group transform={transform}>
            <Image image={image} x={0} y={0} width={width} height={height} fit="cover" />
            <Image image={image} x={0} y={-height} width={width} height={height} fit="cover" />
        </Group>
    );
};
