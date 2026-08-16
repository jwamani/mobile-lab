import type { SkRuntimeEffect } from "@shopify/react-native-skia";
import { Skia } from "@shopify/react-native-skia";

/**
 * Liquid glass shader — exact port of Shader2.tsx from the react-native-skia repo.
 * Features:
 * - SDF with smin for liquid morph (circle shrinks, merges into bar)
 * - Refraction via surface normal (thickness, IOR)
 * - Chromatic aberration (RGB sampled at different offsets)
 * - Fresnel reflection at grazing angles
 * - 4x4 supersampling anti-aliasing in main()
 *
 * `image`        = sharp backdrop (implicit child 0)
 * `blurredImage` = blurred backdrop (named child)
 */
export const liquidSource: SkRuntimeEffect = Skia.RuntimeEffect.Make(`
uniform float progress;
uniform vec2 c1;     // circle center (screen px)
uniform vec4 box;    // bar rect: x, y, w, h (screen px)
uniform float r;     // circle radius / bar corner radius
uniform vec2 resolution;
uniform shader image;
uniform shader blurredImage;

float sdCircle(vec2 p, vec2 center, float radius) {
  return length(p - center) - radius;
}

float sdRoundedBox(vec2 p, vec2 b, float radius) {
  vec2 q = abs(p) - b + radius;
  return min(max(q.x, q.y), 0.0) + length(max(q, 0.0)) - radius;
}

float smin(float a, float b, float k) {
  float h = clamp(0.5 + 0.5 * (a - b) / k, 0.0, 1.0);
  return mix(a, b, h) - k * h * (1.0 - h);
}

float sdf(vec2 p) {
  float circleRadius = r * (1.0 - smoothstep(0.8, 1.0, progress));
  float sdf1 = sdCircle(p, c1, circleRadius);
  vec2 bCenter = box.xy + box.zw * 0.5;
  vec2 bHalf = box.zw * 0.5;
  float sdf2 = sdRoundedBox(p - bCenter, bHalf, r);
  float k = 20.0 + 20.0 * (1.0 - abs(2.0 * progress - 1.0));
  return smin(sdf1, sdf2, k);
}

vec2 calculateGradient(vec2 p) {
  const float epsilon = 0.001;
  float dx = sdf(p + vec2(epsilon, 0.0)) - sdf(p - vec2(epsilon, 0.0));
  float dy = sdf(p + vec2(0.0, epsilon)) - sdf(p - vec2(0.0, epsilon));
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
  float chromaticAberration = 0.03;
  float distortionScale = 1.0;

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

vec4 render(vec2 xy) {
  float d = sdf(xy);
  vec2 g = calculateGradient(xy);
  if (d > 0.0) {
    return image.eval(xy);
  } else {
    return calculateLiquidGlass(d, g, xy);
  }
}

vec4 main(vec2 fragCoord) {
  const int samples = 4;
  float sampleStrength = 1.0 / float(samples * samples);
  vec4 finalColor = vec4(0.0);

  for (int m = 0; m < samples; m++) {
    for (int n = 0; n < samples; n++) {
      vec2 offset = (samples > 1)
          ? (vec2(float(m), float(n)) / float(samples) - 0.5 / float(samples))
          : vec2(0.0);
      vec2 p = fragCoord + offset;
      vec4 color = render(p);
      finalColor += color * sampleStrength;
    }
  }

  return finalColor;
}
`)!;
