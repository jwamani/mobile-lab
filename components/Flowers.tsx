import { Fill, ImageShader, useClock, useImage } from "@shopify/react-native-skia";
import { useDerivedValue } from "react-native-reanimated";

export type FlowersProps = {
    width: number;
    height: number;
    running: number; // 1 = scrolling, 0 = frozen
};

export const Flowers = ({ width, height, running }: FlowersProps) => {
    const clock = useClock();
    const image = useImage(require("@/components/assets/flowers.jpg"));

    // Scroll speed controlled by `running` (0 or 1)
    const scrollY = useDerivedValue(() => {
        return (clock.value * 0.055 * running) % 512;
    });

    const rect = useDerivedValue(() => ({
        x: 0,
        y: scrollY.value,
        width: 512,
        height: 512,
    }));

    if (!image) return null;

    return (
        <Fill>
            <ImageShader
                image={image}
                rect={rect}
                fit="contain"
                tx="repeat"
                ty="repeat"
            />
        </Fill>
    );
};
