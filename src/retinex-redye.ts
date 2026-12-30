/**
 * retinex-cloth-redye — Zero-dependency 2.5D CIELAB + Retinex fabric recoloring for Canvas 2D.
 * MIT License · Standard CIE 1976 L*a*b* (D65) + O(N) Separable Masked Retinex + Soft-Shoulder BRDF.
 */

export type RgbTuple = [number, number, number];
export type LabTuple = [number, number, number];
export type FabricPreset = 'matte-knit' | 'silk-satin' | 'woven-linen';
export type LeftComparisonMode = 'before' | 'naive-hsl';

export interface FoldField {
  width: number; height: number; baseLightness: number; mask: Uint8Array; ratios: Float32Array;
}
export interface ExtractFoldOptions { radius?: number; referencePercentile?: number; }
export interface RedyeImageOptions {
  sourceRgba: Uint8ClampedArray; targetRgba: Uint8ClampedArray; foldField: FoldField;
  targetHex: string; fabric?: FabricPreset; splitX?: number; leftMode?: LeftComparisonMode;
}

const [D65_XN, D65_YN, D65_ZN] = [0.95047, 1.0, 1.08883];
const LAB_EPSILON = 216 / 24389;
const LAB_KAPPA = 24389 / 27;
const clamp = (v: number, min: number, max: number): number => (v < min ? min : v > max ? max : v);

/** Non-periodic 2D integer spatial hash in [0, 1] — organic yarn micro-grain with zero scanline moiré. */
export function hash2dNoise(x: number, y: number): number {
  let h = Math.imul(x | 0, 0x27d4eb2d) ^ Math.imul(y | 0, 0x165667b1);
  h = Math.imul(h ^ (h >>> 15), 0x85ebca6b);
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
  return (((h ^ (h >>> 16)) >>> 0) & 0xff) / 255;
}

export function parseHexRgb(hex: string): RgbTuple {
  const c = hex.replace('#', '').trim();
  if (c.length === 3) return [parseInt(c[0] + c[0], 16) || 0, parseInt(c[1] + c[1], 16) || 0, parseInt(c[2] + c[2], 16) || 0];
  if (c.length === 6) return [parseInt(c.slice(0, 2), 16) || 0, parseInt(c.slice(2, 4), 16) || 0, parseInt(c.slice(4, 6), 16) || 0];
  return [128, 128, 128];
}

/** IEC 61966-2-1 sRGB [0..255] -> Linear RGB [0..1+]. */
export function srgbToLinear(channel8: number): number {
  const v = Math.max(0, channel8 / 255);
  return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
}

function linearToSrgbUnclipped(linear: number): number {
  const l = Math.max(0, linear);
  return (l <= 0.04045 / 12.92 ? l * 12.92 : 1.055 * Math.pow(l, 1 / 2.4) - 0.055) * 255;
}

export function linearToSrgb(linear: number): number {
  return clamp(linearToSrgbUnclipped(linear), 0, 255);
}

/** Exact D65 sRGB [0..255] -> CIE 1976 L*a*b*. */
export function srgbToLab(r: number, g: number, b: number): LabTuple {
  const lr = srgbToLinear(r);
  const lg = srgbToLinear(g);
  const lb = srgbToLinear(b);
  const x = (0.4124564 * lr + 0.3575761 * lg + 0.1804375 * lb) / D65_XN;
  const y = (0.2126729 * lr + 0.7151521 * lg + 0.0721750 * lb) / D65_YN;
  const z = (0.0193339 * lr + 0.1191920 * lg + 0.9503041 * lb) / D65_ZN;
  const fx = x > LAB_EPSILON ? Math.cbrt(x) : (LAB_KAPPA * x + 16) / 116;
  const fy = y > LAB_EPSILON ? Math.cbrt(y) : (LAB_KAPPA * y + 16) / 116;
  const fz = z > LAB_EPSILON ? Math.cbrt(z) : (LAB_KAPPA * z + 16) / 116;
  return [116 * fy - 16, 500 * (fx - fy), 200 * (fy - fz)];
}

function labToSrgbRaw(L: number, a: number, b: number): RgbTuple {
  const fy = (L + 16) / 116;
  const fx = fy + a / 500;
  const fz = fy - b / 200;
  const fx3 = fx * fx * fx;
  const fz3 = fz * fz * fz;
  const X = (fx3 > LAB_EPSILON ? fx3 : (116 * fx - 16) / LAB_KAPPA) * D65_XN;
  const Y = (L > LAB_KAPPA * LAB_EPSILON ? fy * fy * fy : L / LAB_KAPPA) * D65_YN;
  const Z = (fz3 > LAB_EPSILON ? fz3 : (116 * fz - 16) / LAB_KAPPA) * D65_ZN;

  // Analytical 15-digit inverse of D65 sRGB->XYZ matrix (guarantees round-trip ΔE < 1e-10)
  const lr = 3.24045498501114 * X - 1.53713913847156 * Y - 0.498531553256229 * Z;
  const lg = -0.969266571711122 * X + 1.87601128078426 * Y + 0.0415560901426415 * Z;
  const lb = 0.0556434393797577 * X - 0.204025892543179 * Y + 1.05722516161008 * Z;
  return [linearToSrgbUnclipped(lr), linearToSrgbUnclipped(lg), linearToSrgbUnclipped(lb)];
}

/** Exact CIE 1976 L*a*b* -> D65 sRGB [0..255]. */
export function labToSrgb(L: number, a: number, b: number): RgbTuple {
  const [r, g, bl] = labToSrgbRaw(L, a, b);
  return [clamp(r, 0, 255), clamp(g, 0, 255), clamp(bl, 0, 255)];
}

export function deltaE76(labA: LabTuple, labB: LabTuple): number {
  return Math.hypot(labA[0] - labB[0], labA[1] - labB[1], labA[2] - labB[2]);
}

/** O(N) separable sliding-window box filter (runtime independent of kernel radius). */
export function boxBlurSeparable(src: Float32Array, width: number, height: number, radius: number): Float32Array {
  if (radius <= 0) return new Float32Array(src);
  const tmp = new Float32Array(width * height);
  const dst = new Float32Array(width * height);
  const inv = 1 / (radius * 2 + 1);
  for (let y = 0; y < height; y += 1) {
    const row = y * width;
    let sum = 0;
    for (let k = -radius; k <= radius; k += 1) sum += src[row + clamp(k, 0, width - 1)];
    for (let x = 0; x < width; x += 1) {
      tmp[row + x] = sum * inv;
      sum += src[row + clamp(x + radius + 1, 0, width - 1)] - src[row + clamp(x - radius, 0, width - 1)];
    }
  }
  for (let x = 0; x < width; x += 1) {
    let sum = 0;
    for (let k = -radius; k <= radius; k += 1) sum += tmp[clamp(k, 0, height - 1) * width + x];
    for (let y = 0; y < height; y += 1) {
      dst[y * width + x] = sum * inv;
      sum += tmp[clamp(y + radius + 1, 0, height - 1) * width + x] - tmp[clamp(y - radius, 0, height - 1) * width + x];
    }
  }
  return dst;
}

/** Normalized masked local mean so background colors never bleed across garment edges. */
function computeMaskedLocalMean(lum: Float32Array, wgt: Float32Array, w: number, h: number, r: number, fallback: number): Float32Array {
  const n = w * h;
  const weighted = new Float32Array(n);
  for (let i = 0; i < n; i += 1) weighted[i] = lum[i] * wgt[i];
  const numBlur = boxBlurSeparable(weighted, w, h, r);
  const denBlur = boxBlurSeparable(wgt, w, h, r);
  const out = new Float32Array(n);
  for (let i = 0; i < n; i += 1) out[i] = denBlur[i] > 0.02 ? numBlur[i] / denBlur[i] : fallback;
  return out;
}

/** Extracts an albedo-stripped 2.5D intrinsic fold field (strips bright-white albedo & regularizes dark noise floor). */
export function extractFoldField(rgba: Uint8ClampedArray, width: number, height: number, mask?: Uint8Array, options: ExtractFoldOptions = {}): FoldField {
  const n = width * height;
  const clothMask = mask ?? new Uint8Array(n).fill(255);
  const radius = clamp(Math.round(options.radius ?? Math.min(width, height) * 0.035), 4, 40);
  const refPct = clamp(options.referencePercentile ?? 0.68, 0.35, 0.9);
  const lightness = new Float32Array(n);
  const weights = new Float32Array(n);
  const samples: number[] = [];
  const stride = Math.max(1, Math.floor(n / 24000));

  for (let i = 0; i < n; i += 1) {
    const o = i * 4;
    // Perceptually-linearized D65 radiance Y^0.68 preserves full physical fold depth on high-albedo white cloth
    const yD65 = 0.2126729 * srgbToLinear(rgba[o]) + 0.7151521 * srgbToLinear(rgba[o + 1]) + 0.072175 * srgbToLinear(rgba[o + 2]);
    const normL = clamp(Math.pow(Math.max(0, yD65), 0.68), 0, 1);
    lightness[i] = normL;
    const m = clothMask[i];
    if (m > 0) {
      weights[i] = m / 255;
      if (m >= 128 && i % stride === 0) samples.push(normL);
    }
  }

  samples.sort((a, b) => a - b);
  const baseL = samples.length > 0 ? clamp(samples[Math.floor(samples.length * refPct)]!, 0.03, 0.97) : 0.55;
  const localMean = computeMaskedLocalMean(lightness, weights, width, height, radius, baseL);
  const ratios = new Float32Array(n);

  const darkW = clamp((0.16 - baseL) / 0.12, 0, 1);
  const whiteW = clamp((baseL - 0.7) / 0.2, 0, 1);
  const detailSnr = 1 - darkW * 0.42;
  const regEps = 0.018 + darkW * 0.008;
  const wGlobal = 0.74 + darkW * 0.1 - whiteW * 0.06;
  const contrast = 0.96 + darkW * 0.22 + whiteW * 0.04;

  for (let i = 0; i < n; i += 1) {
    if (clothMask[i] === 0) {
      ratios[i] = 1;
      continue;
    }
    const denoisedL = localMean[i] + detailSnr * (lightness[i] - localMean[i]);
    const globalRatio = (denoisedL + regEps) / (baseL + regEps);
    const localRatio = (denoisedL + regEps) / (localMean[i] + regEps);
    const combined = globalRatio * wGlobal + localRatio * (1 - wGlobal);
    ratios[i] = clamp(1 + (combined - 1) * contrast, 0.28, 1.48);
  }
  return { width, height, baseLightness: baseL, mask: clothMask, ratios };
}

/** Exponential soft-shoulder highlight roll-off: prevents bright channels from flat-clipping at 255. */
export function filmicSoftShoulder(baseC: number, shadedC: number, specularAdd = 0, grain = 0): number {
  let out = shadedC;
  if (shadedC > baseC) {
    const headroom = Math.max(0.5, 255 - baseC);
    out = baseC + headroom * (1 - Math.exp(-(shadedC - baseC) / (headroom * 1.35)));
  }
  if (specularAdd > 0 && out < 255) {
    const rem = 255 - out;
    out += rem * (1 - Math.exp(-specularAdd / Math.max(28, rem)));
  }
  return clamp(out + grain, 0, 255);
}

function evaluateFabricCurveLab(targetLab: LabTuple, foldRatio: number, fabric: FabricPreset): [number, number, number, number] {
  const [L0, a0, b0] = targetLab;
  const scatter = Math.max(0, (L0 - 52) / 48);
  const adj = foldRatio < 1 ? foldRatio + (1 - foldRatio) * (scatter * 0.44) : 1 + (foldRatio - 1) * (1 - scatter * 0.24);
  const gamma = fabric === 'silk-satin' ? 1.16 : fabric === 'woven-linen' ? 1.0 : 0.82;
  const curved = Math.pow(clamp(adj, 0.28, 1.48), gamma);
  const sheen =
    fabric === 'silk-satin' && foldRatio > 1.03
      ? Math.pow(clamp((foldRatio - 1.03) / 0.38, 0, 1.2), 1.42) * (27 - scatter * 8)
      : 0;
  const chromaScale = clamp(Math.pow(curved, 0.32) * (1 - sheen * 0.005), 0.34, 1.05);
  const [rr, rg, rb] = labToSrgbRaw(Math.max(0, L0 * curved), a0 * chromaScale, b0 * chromaScale);
  return [rr, rg, rb, sheen];
}

function sampleFabricGrain(fabric: FabricPreset, ratio: number, x: number, y: number): number {
  if (fabric === 'woven-linen') {
    return ((hash2dNoise(x, y >> 1) - 0.5) * 4.4 + (hash2dNoise(x >> 2, y) - 0.5) * 5.2) * clamp(ratio, 0.6, 1.2);
  }
  return fabric === 'matte-knit' ? (hash2dNoise(x, y) - 0.5) * 3.6 : 0;
}

/** Shades a single cloth pixel in CIE 1976 L*a*b* with subsurface scatter, BRDF preset & soft-shoulder roll-off. */
export function shadeFabricPixel(targetRgb: RgbTuple, foldRatio: number, fabric: FabricPreset = 'matte-knit', x = 0, y = 0, includeGrain = true): RgbTuple {
  const [rawR, rawG, rawB, sheen] = evaluateFabricCurveLab(srgbToLab(targetRgb[0], targetRgb[1], targetRgb[2]), foldRatio, fabric);
  const grain = includeGrain ? sampleFabricGrain(fabric, foldRatio, x, y) : 0;
  return [
    Math.round(filmicSoftShoulder(targetRgb[0], rawR, sheen, grain)),
    Math.round(filmicSoftShoulder(targetRgb[1], rawG, sheen * 0.98, grain)),
    Math.round(filmicSoftShoulder(targetRgb[2], rawB, sheen * 1.02, grain)),
  ];
}

/** Baseline naive HSL colorize (replaces H/S while keeping source HSL L — washes out white & crushes black cloth). */
export function naiveHslColorizePixel(srcR: number, srcG: number, srcB: number, targetRgb: RgbTuple): RgbTuple {
  const l = (Math.max(srcR, srcG, srcB) + Math.min(srcR, srcG, srcB)) / 510;
  const tr = targetRgb[0] / 255;
  const tg = targetRgb[1] / 255;
  const tb = targetRgb[2] / 255;
  const maxT = Math.max(tr, tg, tb);
  const minT = Math.min(tr, tg, tb);
  const d = maxT - minT;
  const tl = (maxT + minT) * 0.5;
  const s = d === 0 ? 0 : d / (1 - Math.abs(2 * tl - 1));
  let h = 0;
  if (d > 0) {
    h = maxT === tr ? ((tg - tb) / d + (tg < tb ? 6 : 0)) / 6 : maxT === tg ? ((tb - tr) / d + 2) / 6 : ((tr - tg) / d + 4) / 6;
  }
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const hp = h * 6;
  const x = c * (1 - Math.abs((hp % 2) - 1));
  const m = l - c * 0.5;
  const [r1, g1, b1] =
    hp < 1 ? [c, x, 0] : hp < 2 ? [x, c, 0] : hp < 3 ? [0, c, x] : hp < 4 ? [0, x, c] : hp < 5 ? [x, 0, c] : [c, 0, x];
  return [Math.round((r1 + m) * 255), Math.round((g1 + m) * 255), Math.round((b1 + m) * 255)];
}

/** Single-pass 60fps ImageData re-dyeing with split-curtain comparison ('before' or 'naive-hsl' vs CIELAB Retinex). */
export function redyeImageData(options: RedyeImageOptions): void {
  const { sourceRgba, targetRgba, foldField, targetHex, fabric = 'matte-knit', leftMode = 'before' } = options;
  const { width, height, mask, ratios } = foldField;
  const splitCol = clamp(Math.round(options.splitX ?? 0), 0, width);
  const baseRgb = parseHexRgb(targetHex);
  const targetLab = srgbToLab(baseRgb[0], baseRgb[1], baseRgb[2]);

  const lutBins = 1024;
  const rMin = 0.28;
  const rSpan = 1.2;
  const lut = new Float32Array(lutBins * 4);
  for (let b = 0; b < lutBins; b += 1) {
    const [rr, rg, rb, sh] = evaluateFabricCurveLab(targetLab, rMin + (b / (lutBins - 1)) * rSpan, fabric);
    const lo = b * 4;
    lut[lo] = rr;
    lut[lo + 1] = rg;
    lut[lo + 2] = rb;
    lut[lo + 3] = sh;
  }

  for (let y = 0; y < height; y += 1) {
    const row = y * width;
    for (let x = 0; x < width; x += 1) {
      const idx = row + x;
      const o = idx * 4;
      const sr = sourceRgba[o];
      const sg = sourceRgba[o + 1];
      const sb = sourceRgba[o + 2];
      const sa = sourceRgba[o + 3];
      const m = mask[idx];
      if (m === 0 || (x < splitCol && leftMode === 'before')) {
        targetRgba[o] = sr;
        targetRgba[o + 1] = sg;
        targetRgba[o + 2] = sb;
        targetRgba[o + 3] = sa;
        continue;
      }
      let dr: number, dg: number, db: number;
      if (x < splitCol) {
        [dr, dg, db] = naiveHslColorizePixel(sr, sg, sb, baseRgb);
      } else {
        const ratio = ratios[idx];
        const bin = clamp(Math.round(((ratio - rMin) / rSpan) * (lutBins - 1)), 0, lutBins - 1) * 4;
        const sh = lut[bin + 3];
        const grain = sampleFabricGrain(fabric, ratio, x, y);
        dr = filmicSoftShoulder(baseRgb[0], lut[bin], sh, grain);
        dg = filmicSoftShoulder(baseRgb[1], lut[bin + 1], sh * 0.98, grain);
        db = filmicSoftShoulder(baseRgb[2], lut[bin + 2], sh * 1.02, grain);
      }
      const alpha = m / 255;
      targetRgba[o] = Math.round(sr * (1 - alpha) + dr * alpha);
      targetRgba[o + 1] = Math.round(sg * (1 - alpha) + dg * alpha);
      targetRgba[o + 2] = Math.round(sb * (1 - alpha) + db * alpha);
      targetRgba[o + 3] = sa;
    }
  }
}
