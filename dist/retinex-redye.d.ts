/**
 * retinex-cloth-redye — Zero-dependency 2.5D CIELAB + Retinex fabric recoloring for Canvas 2D.
 * MIT License · Standard CIE 1976 L*a*b* (D65) + O(N) Separable Masked Retinex + Soft-Shoulder BRDF.
 */
export type RgbTuple = [number, number, number];
export type LabTuple = [number, number, number];
export type FabricPreset = 'matte-knit' | 'silk-satin' | 'woven-linen';
export type LeftComparisonMode = 'before' | 'naive-hsl';
export interface FoldField {
    width: number;
    height: number;
    baseLightness: number;
    mask: Uint8Array;
    ratios: Float32Array;
}
export interface ExtractFoldOptions {
    radius?: number;
    referencePercentile?: number;
}
export interface RedyeImageOptions {
    sourceRgba: Uint8ClampedArray;
    targetRgba: Uint8ClampedArray;
    foldField: FoldField;
    targetHex: string;
    fabric?: FabricPreset;
    splitX?: number;
    leftMode?: LeftComparisonMode;
}
/** Non-periodic 2D integer spatial hash in [0, 1] — organic yarn micro-grain with zero scanline moiré. */
export declare function hash2dNoise(x: number, y: number): number;
export declare function parseHexRgb(hex: string): RgbTuple;
/** IEC 61966-2-1 sRGB [0..255] -> Linear RGB [0..1+]. */
export declare function srgbToLinear(channel8: number): number;
export declare function linearToSrgb(linear: number): number;
/** Exact D65 sRGB [0..255] -> CIE 1976 L*a*b*. */
export declare function srgbToLab(r: number, g: number, b: number): LabTuple;
/** Exact CIE 1976 L*a*b* -> D65 sRGB [0..255]. */
export declare function labToSrgb(L: number, a: number, b: number): RgbTuple;
export declare function deltaE76(labA: LabTuple, labB: LabTuple): number;
/** O(N) separable sliding-window box filter (runtime independent of kernel radius). */
export declare function boxBlurSeparable(src: Float32Array, width: number, height: number, radius: number): Float32Array;
/** Extracts an albedo-stripped 2.5D intrinsic fold field (strips bright-white albedo & regularizes dark noise floor). */
export declare function extractFoldField(rgba: Uint8ClampedArray, width: number, height: number, mask?: Uint8Array, options?: ExtractFoldOptions): FoldField;
/** Exponential soft-shoulder highlight roll-off: prevents bright channels from flat-clipping at 255. */
export declare function filmicSoftShoulder(baseC: number, shadedC: number, specularAdd?: number, grain?: number): number;
/** Shades a single cloth pixel in CIE 1976 L*a*b* with subsurface scatter, BRDF preset & soft-shoulder roll-off. */
export declare function shadeFabricPixel(targetRgb: RgbTuple, foldRatio: number, fabric?: FabricPreset, x?: number, y?: number, includeGrain?: boolean): RgbTuple;
/** Baseline naive HSL colorize (replaces H/S while keeping source HSL L — washes out white & crushes black cloth). */
export declare function naiveHslColorizePixel(srcR: number, srcG: number, srcB: number, targetRgb: RgbTuple): RgbTuple;
/** Single-pass 60fps ImageData re-dyeing with split-curtain comparison ('before' or 'naive-hsl' vs CIELAB Retinex). */
export declare function redyeImageData(options: RedyeImageOptions): void;
