import test from 'node:test';
import assert from 'node:assert/strict';
import {
  deltaE76,
  extractFoldField,
  filmicSoftShoulder,
  labToSrgb,
  naiveHslColorizePixel,
  parseHexRgb,
  redyeImageData,
  shadeFabricPixel,
  srgbToLab,
} from '../dist/retinex-redye.js';

test('D65 sRGB <-> CIE 1976 L*a*b* bidirectional round-trip accuracy (ΔE < 0.05)', () => {
  // Exact D65 reference endpoints
  const whiteLab = srgbToLab(255, 255, 255);
  assert.ok(Math.abs(whiteLab[0] - 100) < 1e-6, `Expected white L*=100, got ${whiteLab[0]}`);
  assert.ok(Math.hypot(whiteLab[1], whiteLab[2]) < 1e-5, 'Expected neutral white a*=0, b*=0');

  const blackLab = srgbToLab(0, 0, 0);
  assert.ok(Math.hypot(blackLab[0], blackLab[1], blackLab[2]) < 1e-9, 'Expected black L*=a*=b*=0');

  // Sweep 1,000 sRGB grid points spanning dark shadows, 0.04045 gamma knee, midtones & saturated primaries
  const levels = [0, 1, 6, 11, 32, 77, 128, 189, 238, 255];
  let maxDeltaEFloat = 0;
  let maxDeltaE8Bit = 0;

  for (const r of levels) {
    for (const g of levels) {
      for (const b of levels) {
        const lab1 = srgbToLab(r, g, b);
        const [rf, gf, bf] = labToSrgb(lab1[0], lab1[1], lab1[2]);
        const labFloat = srgbToLab(rf, gf, bf);
        const dFloat = deltaE76(lab1, labFloat);
        if (dFloat > maxDeltaEFloat) maxDeltaEFloat = dFloat;

        const lab8 = srgbToLab(Math.round(rf), Math.round(gf), Math.round(bf));
        const d8 = deltaE76(lab1, lab8);
        if (d8 > maxDeltaE8Bit) maxDeltaE8Bit = d8;
      }
    }
  }

  assert.ok(maxDeltaEFloat < 0.05, `Float round-trip ΔE exceeded 0.05: ${maxDeltaEFloat}`);
  assert.ok(maxDeltaE8Bit < 0.05, `8-bit integer round-trip ΔE exceeded 0.05: ${maxDeltaE8Bit}`);
});

test('filmicSoftShoulder prevents hard 255 clipping while preserving highlight ridge relief', () => {
  const baseRed = 242;
  // Naive multiplication 242 * 1.10 = 266.2 would hard-clip everything >= 1.06 to flat 255
  const r1 = filmicSoftShoulder(baseRed, baseRed * 1.08, 4);
  const r2 = filmicSoftShoulder(baseRed, baseRed * 1.22, 10);
  const r3 = filmicSoftShoulder(baseRed, baseRed * 1.38, 18);

  assert.ok(r1 > baseRed && r1 < 255, `Expected soft roll-off below 255, got ${r1}`);
  assert.ok(r2 > r1 && r2 < 255, `Expected monotonic highlight headroom r2(${r2}) > r1(${r1})`);
  assert.ok(r3 > r2 && r3 <= 255, `Expected monotonic highlight peak r3(${r3}) > r2(${r2})`);

  // Verify high-chroma silk-satin shading never overflows [0, 255]
  const brightCoral = parseHexRgb('#FF4D6D');
  for (const ratio of [0.35, 0.7, 1.0, 1.15, 1.32, 1.46]) {
    const rgb = shadeFabricPixel(brightCoral, ratio, 'silk-satin', 17, 29, false);
    for (const ch of rgb) {
      assert.ok(ch >= 0 && ch <= 255, `Channel out of [0,255] bounds: ${ch}`);
    }
  }
});

test('Fold gradient monotonicity & albedo stripping across white, mid-grey, and jet-black cloth', () => {
  const w = 64;
  const h = 16;
  const targetHex = '#1F6E58'; // Emerald Pine (L* ≈ 41.8)
  const targetRgb = parseHexRgb(targetHex);

  const ramps = [
    { name: 'ivory-white', lo: 176, hi: 248 },
    { name: 'mid-grey', lo: 52, hi: 212 },
    { name: 'jet-black', lo: 12, hi: 48 },
  ];

  for (const ramp of ramps) {
    const rgba = new Uint8ClampedArray(w * h * 4);
    const mask = new Uint8Array(w * h).fill(255);
    for (let y = 0; y < h; y += 1) {
      for (let x = 0; x < w; x += 1) {
        const v = Math.round(ramp.lo + ((ramp.hi - ramp.lo) * x) / (w - 1));
        const o = (y * w + x) * 4;
        rgba[o] = v;
        rgba[o + 1] = v;
        rgba[o + 2] = v;
        rgba[o + 3] = 255;
      }
    }

    const field = extractFoldField(rgba, w, h, mask, { radius: 8 });
    const midRow = 8 * w;

    for (let x = 1; x < w; x += 1) {
      assert.ok(
        field.ratios[midRow + x] >= field.ratios[midRow + x - 1] - 1e-6,
        `Non-monotonic fold ratio on ${ramp.name} at x=${x}: ${field.ratios[midRow + x - 1]} -> ${field.ratios[midRow + x]}`,
      );
    }
    assert.ok(
      field.ratios[midRow + w - 1] > field.ratios[midRow] + 0.18,
      `Expected meaningful fold relief on ${ramp.name}`,
    );

    // Verify re-dyed perceptual L* increases monotonically along grain-free silk-satin curve
    let prevL = -1;
    for (let x = 0; x < w; x += 4) {
      const [r, g, b] = shadeFabricPixel(targetRgb, field.ratios[midRow + x], 'silk-satin', x, 8, false);
      const [L] = srgbToLab(r, g, b);
      assert.ok(L >= prevL - 0.15, `Non-monotonic dyed L* on ${ramp.name}: ${prevL} -> ${L}`);
      prevL = L;
    }

    // Verify albedo stripping rescues both white & black cloth where Naive HSL fails
    const midIdx = midRow + Math.floor(w * 0.68);
    const [retR, retG, retB] = shadeFabricPixel(targetRgb, field.ratios[midIdx], 'matte-knit', 0, 0, false);
    const [retL] = srgbToLab(retR, retG, retB);
    assert.ok(retL > 32 && retL < 52, `Expected Retinex dyed L* near target (~42) on ${ramp.name}, got ${retL}`);
  }

  // Contrast against Naive HSL failure modes on white (242) and black (20) cloth
  const [naiveWhiteL] = srgbToLab(...naiveHslColorizePixel(242, 242, 242, targetRgb));
  const [naiveBlackL] = srgbToLab(...naiveHslColorizePixel(20, 20, 20, targetRgb));
  assert.ok(naiveWhiteL > 88, 'Naive HSL washes white cloth out to pale chalk');
  assert.ok(naiveBlackL < 14, 'Naive HSL crushes black cloth into near-black');
});

test('Mask boundary zero bleed, exterior background invariance & split-curtain isolation', () => {
  const w = 40;
  const h = 40;
  const mask = new Uint8Array(w * h);
  const srcDarkBg = new Uint8ClampedArray(w * h * 4);
  const srcBrightBg = new Uint8ClampedArray(w * h * 4);

  for (let y = 0; y < h; y += 1) {
    for (let x = 0; x < w; x += 1) {
      const idx = y * w + x;
      const o = idx * 4;
      const inside = x >= 10 && x < 30 && y >= 10 && y < 30;
      if (inside) {
        mask[idx] = 255;
        const clothVal = 150 + ((x - 10) * 3);
        srcDarkBg.set([clothVal, clothVal, clothVal, 255], o);
        srcBrightBg.set([clothVal, clothVal, clothVal, 255], o);
      } else {
        mask[idx] = 0;
        srcDarkBg.set([3, 250, 199, 255], o); // Extreme toxic cyan exterior
        srcBrightBg.set([255, 0, 255, 255], o); // Extreme neon magenta exterior
      }
    }
  }

  const fieldA = extractFoldField(srcDarkBg, w, h, mask, { radius: 8 });
  const fieldB = extractFoldField(srcBrightBg, w, h, mask, { radius: 8 });

  const outA = new Uint8ClampedArray(w * h * 4);
  const outB = new Uint8ClampedArray(w * h * 4);
  redyeImageData({
    sourceRgba: srcDarkBg,
    targetRgba: outA,
    foldField: fieldA,
    targetHex: '#C83E4D',
    fabric: 'woven-linen',
    splitX: 18,
    leftMode: 'before',
  });
  redyeImageData({
    sourceRgba: srcBrightBg,
    targetRgba: outB,
    foldField: fieldB,
    targetHex: '#C83E4D',
    fabric: 'woven-linen',
    splitX: 18,
    leftMode: 'before',
  });

  for (let y = 0; y < h; y += 1) {
    for (let x = 0; x < w; x += 1) {
      const idx = y * w + x;
      const o = idx * 4;
      if (mask[idx] === 0) {
        // Zero out-of-bounds mutation outside mask
        assert.deepEqual(
          [outA[o], outA[o + 1], outA[o + 2], outA[o + 3]],
          [srcDarkBg[o], srcDarkBg[o + 1], srcDarkBg[o + 2], srcDarkBg[o + 3]],
        );
      } else if (x < 18) {
        // Left of 'before' split curtain remains 100% original cloth
        assert.deepEqual(
          [outA[o], outA[o + 1], outA[o + 2]],
          [srcDarkBg[o], srcDarkBg[o + 1], srcDarkBg[o + 2]],
        );
      } else {
        // Right of split curtain is dyed AND completely invariant to exterior background color
        assert.ok(outA[o] > outA[o + 1] + 40, 'Expected rich crimson redye inside mask');
        assert.deepEqual(
          [outA[o], outA[o + 1], outA[o + 2]],
          [outB[o], outB[o + 1], outB[o + 2]],
          'Masked Retinex leaked exterior background pixels across cloth border',
        );
      }
    }
  }
});
