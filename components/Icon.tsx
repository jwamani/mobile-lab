import { Canvas, Circle, Group, Line, Path, Skia, vec, type SkPoint } from "@shopify/react-native-skia";
import React from "react";

export type IconName = "plus" | "credit-card" | "search" | "more";

interface IconProps {
    name: IconName;
    size: number;
    position?: SkPoint;
}

export const Icon = ({ name, size, position }: IconProps) => {
    const center = vec(size, size);
    const strokeWidth = size * 0.15;
    const radius = size * 0.35;

    const drawIcon = () => {
        switch (name) {
            case "plus": {
                const half = size * 0.3;
                return (
                    <Group>
                        <Line
                            p1={vec(center.x - half, center.y)}
                            p2={vec(center.x + half, center.y)}
                            color="white"
                            strokeWidth={strokeWidth}
                        />
                        <Line
                            p1={vec(center.x, center.y - half)}
                            p2={vec(center.x, center.y + half)}
                            color="white"
                            strokeWidth={strokeWidth}
                        />
                    </Group>
                );
            }
            case "credit-card": {
                const w = size * 0.7;
                const h = size * 0.45;
                const x = center.x - w / 2;
                const y = center.y - h / 2;
                const r = size * 0.08;
                return (
                    <Group>
                        <Path
                            path={Skia.Path.Make().addRRect(Skia.RRectXY(Skia.XYWHRect(x, y, w, h), r, r))}
                            color="white"
                            style="stroke"
                            strokeWidth={strokeWidth}
                        />
                        <Line
                            p1={vec(x + w * 0.2, center.y)}
                            p2={vec(x + w * 0.5, center.y)}
                            color="white"
                            strokeWidth={strokeWidth * 0.7}
                        />
                        <Line
                            p1={vec(x + w * 0.6, center.y)}
                            p2={vec(x + w * 0.8, center.y)}
                            color="white"
                            strokeWidth={strokeWidth * 0.7}
                        />
                    </Group>
                );
            }
            case "search": {
                const r = size * 0.28;
                const handleLen = size * 0.25;
                return (
                    <Group>
                        <Circle
                            c={center}
                            r={r}
                            color="white"
                            style="stroke"
                            strokeWidth={strokeWidth}
                        />
                        <Line
                            p1={vec(center.x + r * 0.7, center.y + r * 0.7)}
                            p2={vec(center.x + r * 0.7 + handleLen, center.y + r * 0.7 + handleLen)}
                            color="white"
                            strokeWidth={strokeWidth}
                        />
                    </Group>
                );
            }
            case "more": {
                const spacing = size * 0.25;
                return (
                    <Group>
                        <Circle c={vec(center.x, center.y - spacing)} r={size * 0.06} color="white" />
                        <Circle c={vec(center.x, center.y)} r={size * 0.06} color="white" />
                        <Circle c={vec(center.x, center.y + spacing)} r={size * 0.06} color="white" />
                    </Group>
                );
            }
            default:
                return null;
        }
    };

    return (
        <Canvas style={{ width: size * 2, height: size * 2 }}>
            <Group transform={[{ translateX: (position?.x ?? 0) - size }, { translateY: (position?.y ?? 0) - size }]}>
                {drawIcon()}
            </Group>
        </Canvas>
    );
};