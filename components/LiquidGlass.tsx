import {
    BackdropBlur,
    Circle,
    Fill,
    Group,
    RoundedRect,
    Skia,
} from "@shopify/react-native-skia";
import { useEffect } from "react";
import { Easing, useDerivedValue, useSharedValue, withRepeat, withSequence, withTiming } from "react-native-reanimated";

export type LiquidGlassProps = {
    width: number;
    height: number;
};

const BAR_WIDTH = 250;
const BAR_HEIGHT = 60;
const BUTTON_RADIUS = 30;
const GAP = 40;
const BLUR = 15;

/**
 * Liquid glass UI: a horizontal pill bar and a circular button, both frosted
 * with a BackdropBlur over whatever is drawn behind them in the same canvas.
 * Content-only (no own Canvas). The button slides right into the bar and back,
 * auto-looping on the UI thread.
 */
export const LiquidGlass = ({ width, height }: LiquidGlassProps) => {
    const barX = (width - BAR_WIDTH) / 1.1;
    const barY = (height - BAR_HEIGHT) / 2;

    // Button is at the bar's vertical center, offset to the left by a gap.
    const buttonCx = barX - GAP - BUTTON_RADIUS;
    const buttonCy = height / 2;

    // Distance to slide right so the circle's left edge aligns with the bar's left edge.
    // Circle left edge starts at (buttonCx - BUTTON_RADIUS).
    // We need: (buttonCx - BUTTON_RADIUS) + MOVE == barX
    // => MOVE = barX - buttonCx + BUTTON_RADIUS = GAP + 2 * BUTTON_RADIUS
    const MOVE = GAP + 2 * BUTTON_RADIUS;

    const translateX = useSharedValue(0);

    useEffect(() => {
        translateX.value = 0;
        translateX.value = withRepeat(
            withSequence(
                withTiming(MOVE, { duration: 1200, easing: Easing.inOut(Easing.cubic) }),
                withTiming(0, { duration: 1200, easing: Easing.inOut(Easing.cubic) })
            ),
            -1,
            false
        );
    }, [translateX, MOVE]);

    const transform = useDerivedValue(() => [{ translateX: translateX.value }]);

    // Clips for the frosted regions.
    const barClip = Skia.RRectXY(Skia.XYWHRect(barX, barY, BAR_WIDTH, BAR_HEIGHT), BAR_HEIGHT / 2, BAR_HEIGHT / 2);
    const circleClip = Skia.Path.Make().addCircle(buttonCx, buttonCy, BUTTON_RADIUS);

    return (
        <>
            {/* Pill bar — frosted */}
            <BackdropBlur blur={BLUR} clip={barClip}>
                <Fill color="rgba(255, 255, 255, 0.35)" />
            </BackdropBlur>
            <RoundedRect
                x={barX}
                y={barY}
                width={BAR_WIDTH}
                height={BAR_HEIGHT}
                r={BAR_HEIGHT / 2}
                color="rgba(255, 255, 255, 0.6)"
                style="stroke"
                strokeWidth={1.5}
            />

            {/* Circular button — frosted like the bar, moves */}
            <Group transform={transform}>
                <BackdropBlur blur={BLUR} clip={circleClip}>
                    <Fill color="rgba(255, 255, 255, 0.35)" />
                </BackdropBlur>
                <Circle
                    c={{ x: buttonCx, y: buttonCy }}
                    r={BUTTON_RADIUS}
                    color="rgba(255, 255, 255, 0.6)"
                    style="stroke"
                    strokeWidth={1.5}
                />
            </Group>
        </>
    );
};
