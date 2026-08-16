import { Skia } from "@shopify/react-native-skia";

export const glsl = (strings: TemplateStringsArray, ...values: unknown[]) => {
    return strings.reduce((acc, str, i) => acc + str + (values[i] ?? ""), "");
};

export const frag = (strings: TemplateStringsArray, ...values: unknown[]) => {
    const source = glsl(strings, ...values);
    return Skia.RuntimeEffect.Make(source)!;
};