import type { SkImageFilter, SkRuntimeEffect } from "@shopify/react-native-skia";
import { processUniforms, Skia, TileMode } from "@shopify/react-native-skia";

export type GlassShape =
    | { type: "pill"; center: { x: number; y: number }; halfSize: { x: number; y: number }; radius: number }
    | { type: "circle"; center: { x: number; y: number }; radius: number };

/**
 * Real liquid-glass shader (based on the technique in the react-native-skia
 * LiquidGlass example). It computes an SDF of the shape, then:
 *  - refracts the blurred backdrop near the edges (Fresnel + IOR),
 *  - adds chromatic aberration (RGB sampled at slightly different offsets),
 *  - leaves the sharp backdrop untouched outside the shape.
 *
 * `image`        = the sharp backdrop (implicit child 0)
 * `blurredImage` = a blurred copy of the backdrop (named child)
 */
export const glassSource: SkRuntimeEffect = Skia.RuntimeEffect.Make(`
uniform float shapeType;
uniform vec2 center;
uniform vec2 halfSize;
uniform float radius;
uniform vec2 resolution;
uniform shader image;
uniform shader blurredImage;

float sdShape(vec2 p) {
  if (shapeType < 0.5) {
    // rounded box (pill)
    vec2 q = abs(p) - halfSize + radius;
    return min(max(q.x, q.y), 0.0) + length(max(q, 0.0)) - radius;
  } else {
    // circle
    return length(p) - radius;
  }
}

vec2 calculateGradient(vec2 p) {
  const float epsilon = 0.001;
  float dx = sdShape(p + vec2(epsilon, 0.0)) - sdShape(p - vec2(epsilon, 0.0));
  float dy = sdShape(p + vec2(0.0, epsilon)) - sdShape(p - vec2(0.0, epsilon));
  return vec2(dx, dy) / (2.0 * epsilon);
}

vec3 getNormal(float sd, vec2 gradient, float thickness) {
  float dx = gradient.x;
  float dy = gradient.y;
  float n_cos = max(thickness + sd, 0.0) / thickness;
  float n_sin = sqrt(1.0 - n_cos * n_cos);
  return normalize(vec3(dx * n_cos, dy * n_cos, n_sin));
}

float height(float sd, float thickness) {
  if (sd >= 0.0) return 0.0;
  if (sd < -thickness) return thickness;
  float x = thickness + sd;
  return sqrt(thickness * thickness - x * x);
}

vec4 calculateLiquidGlass(float sd, vec2 g, vec2 fragCoord) {
  float thickness = 14.0;
  float transmission = 0.9;
  float ior = 1.5;
  float chromaticAberration = 0.08;
  float distortionScale = 2.0;

  vec3 normal = getNormal(sd, g * distortionScale, thickness);
  vec3 incident = vec3(0.0, 0.0, -1.0);
  float fresnel = pow(1.0 - abs(dot(incident, normal)), 3.0);

  vec3 refract_vec = refract(incident, normal, 1.0 / ior);
  float h = height(sd, thickness);
  float base_height = thickness * 8.0;
  float refract_length = (h + base_height) / dot(vec3(0.0, 0.0, -1.0), refract_vec);

  vec2 base_coord = fragCoord + refract_vec.xy * refract_length;
  vec2 uv_base = base_coord / resolution.xy;

  vec2 offset = refract_vec.xy * chromaticAberration;
  float r = blurredImage.eval((uv_base - offset) * resolution).r;
  float g_ch = blurredImage.eval(uv_base * resolution).g;
  float b = blurredImage.eval((uv_base + offset) * resolution).b;
  vec4 refract_color = vec4(r, g_ch, b, 1.0);

  vec3 reflect_vec = reflect(incident, normal);
  vec4 reflect_color = vec4(0.0);

  vec4 glass_color = mix(refract_color, reflect_color, fresnel * (1.0 - transmission));
  return glass_color;
}

vec4 main(vec2 fragCoord) {
  vec2 p = fragCoord - center;
  float d = sdShape(p);
  vec2 g = calculateGradient(p);
  if (d > 0.0) {
    return image.eval(fragCoord);
  } else {
    return calculateLiquidGlass(d, g, fragCoord);
  }
}
`)!;

export const makeGlassFilter = (
    shape: GlassShape,
    width: number,
    height: number
): SkImageFilter => {
    const builder = Skia.RuntimeShaderBuilder(glassSource);
    processUniforms(
        glassSource,
        {
            shapeType: shape.type === "pill" ? 0 : 1,
            center: [shape.center.x, shape.center.y],
            halfSize: shape.type === "pill" ? [shape.halfSize.x, shape.halfSize.y] : [0, 0],
            radius: shape.radius,
            resolution: [width, height],
        },
        builder
    );
    return Skia.ImageFilter.MakeRuntimeShaderWithChildren(
        builder,
        0,
        ["blurredImage"],
        [Skia.ImageFilter.MakeBlur(8, 8, TileMode.Clamp)]
    );
};