import {
    BackdropFilter,
    ImageFilter,
    Skia,
    TileMode,
    processUniforms,
} from "@shopify/react-native-skia";
import type { SharedValue } from "react-native-reanimated";
import { useDerivedValue } from "react-native-reanimated";

import { liquidSource } from "./glass/liquidShader";

export type LiquidGlassProps = {
    width: number;
    height: number;
    /** 0 = at rest (circle beside the bar), 1 = circle slid to the bar's left edge. */
    moved: SharedValue<number>;
};

const BAR_WIDTH = 250;
const BAR_HEIGHT = 60;
const BUTTON_RADIUS = 30;
const GAP = 40;
const BLUR = 8;

/**
 * Liquid glass UI (Candillon-style): a circle and a bar drawn with ONE
 * BackdropFilter using a single SDF shader. The circle slides right to the
 * bar's left edge and merges into it via smooth minimum (smin) — the liquid
 * shape morph. One filter = one GPU pass (no FPS collapse).
 *
 * Content-only (no own Canvas). The `filter` is rebuilt each frame inside a
 * derived value (worklet-safe: `processUniforms` is worklet-annotated), so the
 * morph uniforms animate on the UI thread.
 */
export const LiquidGlass = ({ width, height, moved }: LiquidGlassProps) => {
    const barX = (width - BAR_WIDTH) / 1.1;
    const barY = (height - BAR_HEIGHT) / 2;
    const barCenterY = barY + BAR_HEIGHT / 2;

    // Circle starts to the left of the bar, at the same vertical center.
    const buttonCx = barX - GAP - BUTTON_RADIUS;
    const buttonCy = height / 2;

    // Destination center: circle's LEFT edge touches the bar's LEFT edge,
    // i.e. center sits at barX + radius.
    const landedCx = barX + BUTTON_RADIUS;

    // Animated uniform: circle center slides until it lands at the bar's edge.
    const uniforms = useDerivedValue(() => {
        const p = moved.value;
        return {
            progress: p,
            c1: [buttonCx + (landedCx - buttonCx) * p, buttonCy] as [number, number],
            box: [barX, barY, BAR_WIDTH, BAR_HEIGHT] as [number, number, number, number],
            r: BUTTON_RADIUS,
        };
    });

    // Simple frosted glass (Candillon's pattern): the shader samples the sharp
    // backdrop (child 0) and a blurred copy (named child "blurredImage"), and
    // returns frosted glass inside the shape, sharp backdrop outside. Rebuilt
    // each frame on the UI thread so the mask follows the moving circle.
    const filter = useDerivedValue(() => {
        const builder = Skia.RuntimeShaderBuilder(liquidSource);
        processUniforms(liquidSource, uniforms.value, builder);
        return Skia.ImageFilter.MakeRuntimeShaderWithChildren(
            builder,
            0,
            ["blurredImage"],
            [Skia.ImageFilter.MakeBlur(BLUR, BLUR, TileMode.Clamp)]
        );
    });

    // Static clip covering the whole morph bounding area (circle travel + bar).
    // Clipping here means the filter only runs over this region, not the screen.
    const pad = BUTTON_RADIUS + 12;
    const clipX = buttonCx - BUTTON_RADIUS - pad;
    const clipY = barY - BUTTON_RADIUS - pad;
    const clipW = barX + BAR_WIDTH + BUTTON_RADIUS + pad - clipX;
    const clipH = barY + BAR_HEIGHT + BUTTON_RADIUS + pad - clipY;
    const clip = Skia.RRectXY(Skia.XYWHRect(clipX, clipY, clipW, clipH), 0, 0);

    return <BackdropFilter clip={clip} filter={<ImageFilter filter={filter} />} />;
};
