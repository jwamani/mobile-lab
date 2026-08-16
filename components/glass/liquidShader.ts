import type { SkRuntimeEffect } from "@shopify/react-native-skia";
import { Skia } from "@shopify/react-native-skia";

/**
 * Liquid-shape glass shader (Candillon's pattern). It samples the backdrop
 * directly: outside the merged shape it returns the SHARP backdrop untouched,
 * inside it returns the BLURRED backdrop with a white tint (simple frosted
 * glass). No refraction yet — that comes last.
 *
 * `image`        = the sharp backdrop (implicit child 0)
 * `blurredImage` = a blurred copy of the backdrop (named child)
 *
 * `smin` merges the circle and bar into one liquid shape: the circle slides
 * right, shrinks to nothing, and the two shapes blend via smooth minimum
 * (smoothing `k` peaks mid-morph).
 *
 * All coordinates are absolute screen space.
 */
export const liquidSource: SkRuntimeEffect = Skia.RuntimeEffect.Make(`
uniform float progress;
uniform vec2 c1;     // circle center (screen px)
uniform vec4 box;    // bar rect: x, y, w, h (screen px)
uniform float r;     // circle radius / bar corner radius
uniform shader image;
uniform shader blurredImage;

float sdCircle(vec2 p, vec2 center, float radius) {
  return length(p - center) - radius;
}

float sdRoundedBox(vec2 p, vec2 b, float radius) {
  vec2 q = abs(p) - b + radius;
  return min(max(q.x, q.y), 0.0) + length(max(q, 0.0)) - radius;
}

// Smooth minimum — Candillon's liquid merge. Kept for the shape-morph step.
float smin(float a, float b, float k) {
  float h = clamp(0.5 + 0.5 * (a - b) / k, 0.0, 1.0);
  return mix(a, b, h) - k * h * (1.0 - h);
}

float sdf(vec2 p) {
  // Circle shrinks to nothing as progress -> 1 (Candillon's morph).
  float circleRadius = r * (1.0 - smoothstep(0.8, 1.0, progress));
  float sdf1 = sdCircle(p, c1, circleRadius);
  vec2 bCenter = box.xy + box.zw * 0.5;
  vec2 bHalf = box.zw * 0.5;
  float sdf2 = sdRoundedBox(p - bCenter, bHalf, r);
  // Smoothing factor peaks mid-morph for the liquid merge.
  float k = 20.0 + 20.0 * (1.0 - abs(2.0 * progress - 1.0));
  return smin(sdf1, sdf2, k);
}

vec4 main(vec2 fragCoord) {
  float d = sdf(fragCoord);
  if (d < 0.0) {
    // Inside the shape: frosted glass (blurred backdrop + white tint).
    vec4 blurred = blurredImage.eval(fragCoord);
    return mix(blurred, vec4(1.0), 0.4);
  }
  // Outside the shape: sharp backdrop untouched.
  return image.eval(fragCoord);
}
`)!;
