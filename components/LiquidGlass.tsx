import type {
    SkImageFilter,
    SkRuntimeEffect,
    SkShader,
} from "@shopify/react-native-skia";
import {
    BackdropFilter,
    Canvas,
    convertToColumnMajor3,
    ImageFilter,
    processTransform2d,
    processUniforms,
    Skia,
    TileMode,
    useCanvasSize,
} from "@shopify/react-native-skia";
import React from "react";
import { View } from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import {
    ReduceMotion,
    useDerivedValue,
    useSharedValue,
    withSpring,
} from "react-native-reanimated";

import { frag, glsl } from "@/components/ShaderLib";

import { ButtonGroup, useButtonGroup } from "@/components/ButtonGroup";
import { Pattern } from "@/components/Pattern";

export const baseUniforms = glsl`
uniform float progress;
uniform vec2 c1;
uniform vec4 box;
uniform float r;
`;

const source = frag`
${baseUniforms}
uniform mat3 transform;
uniform vec2 resolution;
uniform shader image;
uniform shader blurredImage;

float sdCircle(vec2 p, vec2 center, float radius) {
  vec2 offset = p - center;
  float d = length(offset) - radius;
  return d;
}

float sdRoundedBox(in vec2 p, in vec2 b, in vec4 r) {
  r.xy = (p.x > 0.0) ? r.xy : r.zw;
  r.x = (p.y > 0.0) ? r.x : r.y;
  vec2 q = abs(p) - b + r.x;
  float d = min(max(q.x, q.y), 0.0) + length(max(q, 0.0)) - r.x;
  return d;
}

float smin(float a, float b, float k) {
  float h = clamp(0.5 + 0.5 * (a - b) / k, 0.0, 1.0);
  return mix(a, b, h) - k * h * (1.0 - h);
}

vec2 project(vec2 p, mat3 m) {
  vec3 result = inverse(m) * vec3(p, 1.0);
  return result.xy;
}

float sdf(vec2 xy) {
  vec2 p = project(xy, transform);
  float circleRadius = r * (1.0 - smoothstep(0.8, 1.0, progress));
  float sdf1 = sdCircle(p + vec2(0, -r), c1, circleRadius);
  float sdf2 = sdRoundedBox(p - box.xy - box.zw * 0.5, box.zw * 0.5, vec4(r));
  float k = 20.0 + 20.0 * (1.0 - abs(2.0 * progress - 1.0));
  float d = smin(sdf1, sdf2, k);
  return d;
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
  vec2 p = project(xy, transform);
  float d = sdf(xy);
  vec2 g = calculateGradient(p);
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
`;

const r = 30;

interface SceneProps {
    filter?: (shader: SkShader) => SkImageFilter;
    shader?: SkRuntimeEffect;
}

export const Scene = ({
    filter: filterCB,
    shader: shaderFilter,
}: SceneProps) => {
    const { ref, size } = useCanvasSize();
    const { width, height } = size;
    const props = useButtonGroup({ width, height }, r);
    const { progress, c1, box, bounds } = props;

    // Track intended target (0 or 1) separately from animated progress.
    // This prevents rapid taps from reading mid-animation values.
    const target = useSharedValue(0);

    const uniforms = useDerivedValue(() => {
        return {
            progress: progress.value,
            c1: c1.value,
            box: box,
            boxRadius: r,
            r,
        };
    });

    const filter = useDerivedValue(() => {
        const localMatrix = processTransform2d([
            { translateX: bounds.x },
            { translateY: bounds.y },
        ]);

        if (filterCB) {
            const shader = source.makeShader(
                processUniforms(source, uniforms.value),
                localMatrix
            );
            return filterCB(shader);
        } else if (shaderFilter) {
            const builder = Skia.RuntimeShaderBuilder(shaderFilter);
            const transform = convertToColumnMajor3(localMatrix.get());
            processUniforms(
                shaderFilter,
                {
                    ...uniforms.value,
                    transform,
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
        } else {
            // Use embedded shader (source) when no props provided
            const builder = Skia.RuntimeShaderBuilder(source);
            const transform = convertToColumnMajor3(localMatrix.get());
            processUniforms(
                source,
                {
                    ...uniforms.value,
                    transform,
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
        }
    });

    const gesture = Gesture.Tap().onEnd(() => {
        const next = target.value === 0 ? 1 : 0;
        target.value = next;
        progress.value = withSpring(next, {
            duration: 2000,
            dampingRatio: 0.5,
            overshootClamping: false,
            reduceMotion: ReduceMotion.System,
        });
    });

    return (
        <View style={{ flex: 1 }}>
            <GestureDetector gesture={gesture}>
                <Canvas style={{ flex: 1 }} ref={ref}>
                    <Pattern />
                    <BackdropFilter filter={<ImageFilter filter={filter} />} />
                    <ButtonGroup {...props} />
                </Canvas>
            </GestureDetector>
        </View>
    );
};
