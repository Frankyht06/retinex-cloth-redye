# 2.5D Try-On Atelier (`retinex-cloth-redye`)

**The open-source, zero-face-alteration (`ΔE = 0.00`) virtual try-on & multi-piece outfit color studio.**  
Test eyewear, ear jewelry, exact `#HEX` garment colors, and textile weaves on your real unaltered face at **60fps** in the browser, deconstruct full-body outfits piece-by-piece, and export `3:4` editorial lookbook cards. Run free locally (MIT) or use the zero-setup diagnostic cloud.

| Capability | 2.5D Try-On Atelier (this repo) | Closed AI Try-On Apps | Chat Image Agents | CSS / HSL Recolorers |
|---|:---:|:---:|:---:|:---:|
| **Open source & self-hostable** | **Yes (MIT)** | No | No | Partial |
| **Unaltered real face & skin (`ΔE = 0.00`)** | **Yes (pixel-locked)** | No (hallucinates face & lighting) | No (redrawn every prompt) | Yes |
| **60fps exact `#HEX` + white/black cloth dye** | **Yes (`~2.5 ms/frame`)** | No (`12–25s` per generation) | No (drifts from `#HEX`) | Fails on white & black cloth |
| **Full-body multi-piece deconstruction** | **Yes (local WASM)** | Paid tiers | Manual prompting | Single mask only |
| **Free `3:4` lookbook cards without watermark** | **Yes (4 templates)** | Watermarked / paid | No | No |
| **Zero-dep TS core + AI Agent `SKILL.md`** | **Yes (`~310 LOC`)** | No | No | No |

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](./LICENSE)
[![Runtime Dependencies: 0](https://img.shields.io/badge/dependencies-0-1e5945.svg)](./package.json)
[![Canvas 2D: 60fps](https://img.shields.io/badge/Canvas_2D-60fps_(~2.5ms)-b85031.svg)](./src/retinex-redye.ts)
[![Agent Skill: Included](https://img.shields.io/badge/Agent_Skill-SKILL.md-26201a.svg)](./SKILL.md)

![2.5D Try-On Atelier: Stage 1 60fps Optical Duel, Stage 2 Full-Body Piece Deconstruction, and 3:4 Editorial Lookbook Cards](./assets/before-after-5s.gif)

<sub>Real output captured directly from this repository's browser workbench — not a mock-up. Skin and facial pixels remain 100% unaltered (`ΔE = 0.00`) so you can judge how colors and frames actually interact with your real complexion.</sub>

---

## Two Ways to Run It

Prompting an image model *"put me in a navy sweater and silver glasses"* takes 15 seconds, drifts off your target `#HEX`, and subtly redraws your facial structure and skin lighting—defeating the entire point of checking whether a color flatters you.

**2.5D Try-On Atelier** separates **60fps optical drafting on your real face** from **optional 1-shot 3D fabric rendering**:

| | Self-Hosted / Local Workbench (this repo) | Hosted on [LookNotes Styling Lab](https://looknotes.ai/tools/styling-lab?ref=github) |
|---|---|---|
| **Price** | **Free forever, MIT** | Free instant preview · Paid personal blueprint & cloud packs |
| **Stage 1 (60fps eyewear, earrings & dye)** | **100% browser-local, `$0` token, offline-capable** | Included |
| **Stage 2 (full-body piece deconstruction)** | **100% browser-local (`SegFormer-B2` WASM)** | Cloud-accelerated multi-layer parsing |
| **Stage 2 (photorealistic 3D studio render)** | Bring your own API key (`Qwen-Image`, `Seedream`, `Gemini`, `OpenAI`) + local Node CORS proxy | **Zero API keys, zero setup —frontier GPU models included** |
| **How you pick colors & frames** | **Manual workbench** (you explore 16M `#HEX` shades, 5 frames + custom uploads, 6 weaves) | **Automated personal diagnosis first** (analyzes your facial proportions for frame fit & your undertone for flattering vs. draining palettes) |
| **Extended styling modules** | Eyewear, ear jewelry, garment dye & `3:4` lookbook cards | Adds **hairstyle previews, facial geometry fit report & printable keepsake styling dossier** |
| **Watermarks or export limits** | **None, ever** (`1080 × 1440` PNG cards) | High-res exports & persistent cloud wardrobe |
| **Your photos** | Never leave your browser (except optional Stage 2 BYOK call to your chosen provider) | Private encrypted session |

Running this repository yourself is genuinely free under MIT and always will be. If you already know which colorways and frame silhouettes you want to test—or enjoy wiring up your own API keys—this repo gives you the complete workbench with zero watermarks. **[LookNotes Cloud](https://looknotes.ai/tools/styling-lab?ref=github)** exists to remove API-key/proxy setup and to answer the upstream question manual sliders cannot: *which exact colors, frame geometries, and hairstyles flatter your face and undertone best.*

---

## 3:4 Editorial Lookbook Card Showcase

Every session in Stage 1 or Stage 2 exports publication-ready **`1080 × 1440` (`3:4`)** social cards in 1 click—replacing clinical Before/After collages with four editorial layouts:

![4 Built-In 3:4 Editorial Lookbook Card Templates: Outfit Anatomy, 3-Way Tonal Study, Swatch Hangtag, and Magazine Cover](./assets/lookbook-cards-4up.png)

1. **🧵 Outfit Color & Textile Anatomy** — Full outfit print paired with exploded woven swatch chips, poetic color names, exact `#HEX` codes, fabric weaves, and a proportional color-harmony bar.
2. **🎞️ Same-Face 3-Way Tonal Study** — Automatically renders your signature colorway alongside two harmonious quiet-warm and cool-minimal tonal variations on the exact same unaltered face (`A · B · C` poll ready).
3. **🏷️ Polaroid & Stapled Swatch Hangtag** — Washi-taped instant print overlapped by a die-cut tailor's hangtag with brass eyelet, twine loop, and silver-stapled cloth swatches.
4. **📖 `ATELIER` Magazine Issue Cover** — Off-center head-to-toe editorial framing, adaptive negative-space cover story lines, and a 4-column bottom Pantone/textile index with ISSN barcode.

---

## What's Inside

### 1. Stage 1 · 60fps Chest-Up 2.5D Optical Draft (`0 Token`)
- **Smart Golden Chest-Up Framing**: Drop any portrait or mirror selfie; MediaPipe face landmarks automatically frame a balanced head-and-shoulders composition while locking skin and facial pixels at `ΔE = 0.00`.
- **2.5D Perspective Eyewear & Ear Jewelry**: 4 parametric optical frame silhouettes + `+ Upload` custom product cutout (auto-strips white studio backgrounds and tints translucent lenses with Fresnel sheen + nose-bridge shadow), paired with metallic/pearl ear jewelry and live `Size` / `Y-Pos` sliders.
- **Live Split-Curtain Duel (`Look A vs Look B`)**: Pin any outfit + eyewear recipe to the left curtain and scrub a 60fps divider across your face to compare two styling directions side-by-side.
- **`🔬 2.5D X-Ray` Mode**: Visualizes the underlying face-pose perspective vectors and the extracted albedo-stripped Retinex fold field in real time.

### 2. Stage 2 · Full-Body Multi-Piece Deconstruction & BYOK 3D Render
- **Free-Form Garment Deconstruction (`有几件拆几件`)**: Uncrops uploaded full-body photos automatically (projecting Stage 1's 2.5D eyewear & earrings onto full-body landmarks) and runs quantized `SegFormer-B2` WASM + a CIELAB Guided Image Filter (`1px` seam alignment) + an open-outerwear/inner-top chromaticity splitter to isolate `Outerwear`, `Inner Top`, `Top`, `Pants`, `Skirt`, `Dress`, `Scarf`, `Bag`, `Belt`, and `Shoes`.
- **60fps Click-on-Garment Dye & 6 Textile Weaves**: Click any piece directly on the stage or via editorial leader-line tags to recolor at 60fps across `Matte Cashmere`, `Tailored Wool`, `Twill Denim`, `Silk Satin`, `Woven Linen`, and `Smooth Leather`.
- **Optional 1-Shot BYOK Studio Render**: Feeds your multi-piece recolored visual anchor + per-piece `#HEX` textile specification into your own `Qwen-Image-2.0-Pro` (DashScope / SiliconFlow), `Volcengine Seedream`, `Gemini 2.5 Flash Image`, or `OpenAI` key to render realistic 3D drape and lighting in a single call.

### 3. Standalone `~310-LOC` Zero-Dependency TypeScript Core (`src/retinex-redye.ts`)
- Pure CPU `ImageData` math module (`0` runtime `dependencies`, no WebGL, no DOM coupling) ready to drop into any e-commerce product customizer, canvas editor, or Node image pipeline.
- Includes [`SKILL.md`](./SKILL.md) out of the box so AI coding agents (Claude Code, Codex, Cursor, Antigravity) can discover and invoke the optical recoloring engine automatically.

---

## Quickstart

### A. Launch the Full 2-Stage Workbench Locally

Requires **Node.js 22.13+** (includes built-in static server + optional local CORS proxy for domestic BYOK image APIs; `0` mandatory npm installs):

```bash
git clone https://github.com/Frankyht06/retinex-cloth-redye.git
cd retinex-cloth-redye

# Run unit tests (D65 <-> CIELAB ΔE < 0.05, 255 soft-shoulder, fold monotonicity, zero mask bleed)
npm test

# Start local workbench + optional BYOK CORS proxy at http://127.0.0.1:4178/demo/
npm run demo
```

*(Note: Because Stage 1 and Stage 2 piece deconstruction are pure static HTML/JS/WASM, you can also deploy the root repository directly to **GitHub Pages** in 1 click.)*

### B. Use the `~310-LOC` Optical Core in Your Own App (15 Lines)

```ts
import { extractFoldField, redyeImageData } from 'retinex-cloth-redye';

const ctx = canvas.getContext('2d')!;
const source = ctx.getImageData(0, 0, canvas.width, canvas.height);
const output = ctx.createImageData(canvas.width, canvas.height);

// 1. Precompute 2.5D intrinsic fold field once per garment image + alpha mask (0..255)
const foldField = extractFoldField(source.data, canvas.width, canvas.height, clothMask);

// 2. Re-dye at 60fps (~2.5 ms/frame) as user scrubs hex colors, fabrics, or split curtain
redyeImageData({
  sourceRgba: source.data,
  targetRgba: output.data,
  foldField,
  targetHex: '#1F6E58',
  fabric: 'silk-satin', // 'matte-knit' | 'silk-satin' | 'woven-linen'
});
ctx.putImageData(output, 0, 0);
```

---

## Why `mix-blend-mode: multiply` & Naive HSL Fail on Real Fabrics

Standard 2D recoloring shortcuts break whenever the source garment is not a neutral 50% mid-grey:

![Why Naive HSL and CSS Blend Modes Fail vs 2.5D CIELAB Retinex](./assets/naive-vs-retinex.png)

| Input Garment Regime | `mix-blend-mode: multiply` | Naive HSL / CSS `color` Blend (`H_dst, S_dst, L_src`) | `retinex-cloth-redye` (2.5D CIELAB + Masked Retinex) |
| :--- | :--- | :--- | :--- |
| **Ivory / White Cloth** (`L ≈ 0.90–0.97`) | Darkens midtones linearly; clips saturated fold ridges | Pins output lightness near `0.93`, washing deep crimson or emerald into pale chalk | Strips high white albedo to `1.0`; renders full target pigment depth + 3D fold shadows |
| **Jet-Black Cloth** (`L ≈ 0.05–0.15`) | `0.08 × target ≈ 0` — output stays pitch black for every swatch | Pins output lightness near `0.08` — output stays dead charcoal | Regularizes low-SNR dark folds and lifts neutral cloth plane to exact target `L*a*b*` |
| **Bright Saturated Ridges** (`R > 235`) | Clips or muddies highlights | Hard-clips dominant sRGB channel to flat `255` neon blobs | Exponential soft-shoulder (`filmicSoftShoulder`) preserves subtle ridge relief up to `255` |
| **Mask Edges** | Bleeds unless pre-clipped | Bleeds across anti-aliased borders | Normalized masked convolution isolates background (`0` halo bleed across borders) |

---

## Optical & Colorimetric Formulation

### 1. Exact Bidirectional D65 `sRGB ↔ Linear RGB ↔ CIE 1976 L*a*b*`

All perceptual lightness and chroma operations use the IEC 61966-2-1 piecewise transfer function and the analytical 15-digit inverse of the CIE D65 `sRGB → XYZ` matrix ($X_n = 0.95047, Y_n = 1.00000, Z_n = 1.08883$), achieving continuous round-trip accuracy $\Delta E_{76} < 10^{-9}$.

### 2. $O(N)$ Separable Masked Retinex Intrinsic Shading Decomposition

Under smooth cloth irradiance, observed perceptually-linearized radiance $I(x,y) = Y_{\text{D65}}(x,y)^{0.68}$ factors into base textile albedo $R$ and 2.5D surface fold shading $S(x,y)$:

$$I(x, y) \approx R \cdot S(x, y)$$

To prevent exterior background pixels from leaking halos into garment borders while keeping runtime strictly $O(N)$ independent of blur radius $r$, we compute normalized masked convolution via two 1D sliding-window passes (`boxBlurSeparable`):

$$\bar{I}_r(x, y) = \frac{(I \cdot W) * B_r}{W * B_r}, \qquad W(x, y) = \frac{\text{mask}(x, y)}{255}$$

Using the 68th-percentile masked radiance $B_{P68}$ as the lit neutral cloth plane, we combine macro drape shading with local multi-scale Retinex crease detail and adaptive low-SNR regularization $\epsilon_d$ (preventing 8-bit quantization noise explosion on jet-black garments):

$$\tilde{I}(x, y) = \bar{I}_r(x, y) + \alpha_{\text{snr}}\bigl(I(x, y) - \bar{I}_r(x, y)\bigr)$$

$$F(x, y) = 1 + \kappa \left[ w_g \frac{\tilde{I}(x, y) + \epsilon_d}{B_{P68} + \epsilon_d} + (1 - w_g) \frac{\tilde{I}(x, y) + \epsilon_d}{\bar{I}_r(x, y) + \epsilon_d} - 1 \right]$$

### 3. Light-Fabric Subsurface Scattering & Exponential Soft-Shoulder Roll-Off

Light-colored dyes ($L^*_0 > 52$, such as oat ecru or pastels) scatter photons laterally between yarn fibers, softening shadow valleys so folds look creamy rather than muddy grey:

$$F_{\text{adj}} = \begin{cases} F + (1 - F)\cdot 0.44\,\sigma & F < 1 \\ 1 + (F - 1)\cdot (1 - 0.24\,\sigma) & F \ge 1 \end{cases}, \qquad \sigma = \max\!\left(0, \frac{L^*_0 - 52}{48}\right)$$

After modulating $(L^*, a^*, b^*)$ by the fabric BRDF exponent $\gamma$ (`0.82` for `matte-knit`, `1.00` for `woven-linen`, `1.16` + pearlescent specular lobe for `silk-satin`), `filmicSoftShoulder` compresses highlights asymptotically toward `255`:

$$c_{\text{out}} = c_0 + (255 - c_0)\left(1 - \exp\!\left(-\frac{c_{\text{raw}} - c_0}{1.35\,(255 - c_0)}\right)\right)$$

---

## Core TypeScript API

- `extractFoldField(rgba, width, height, mask?, options?) → FoldField` — Extracts the albedo-stripped 2.5D fold ratio map (`Float32Array`) inside `mask` (`Uint8Array`, `0..255`).
- `redyeImageData({ sourceRgba, targetRgba, foldField, targetHex, fabric?, splitX?, leftMode? })` — Single-pass 1024-bin LUT-accelerated CIELAB re-dyeing with optional split-curtain comparison (`leftMode: 'before' | 'naive-hsl'`).
- `shadeFabricPixel(targetRgb, foldRatio, fabric?, x?, y?, includeGrain?) → [r, g, b]` — Single-pixel CIELAB fabric shading + 2D non-periodic hash micro-grain.
- `srgbToLab(r, g, b)` / `labToSrgb(L, a, b)` / `deltaE76(labA, labB)` / `filmicSoftShoulder(...)` — Standalone D65 colorimetry primitives.

---

## Reproducing Showcase Media

```bash
# Regenerates assets/before-after-5s.gif, assets/before-after-5s.mp4,
# assets/lookbook-cards-4up.png, and assets/naive-vs-retinex.png
npm run render:media
```

---

## Scope, Honest Limitations & License

- **Single-Albedo 2.5D Shading**: `extractFoldField` models solid and heathered fabrics with 3D folds; multi-color plaid or screen-printed graphics require separate region masks.
- **License**: All code in this repository is licensed under [MIT](./LICENSE). Built and extracted by the engineering team behind [LookNotes Styling Lab](https://looknotes.ai/tools/styling-lab?ref=github).
