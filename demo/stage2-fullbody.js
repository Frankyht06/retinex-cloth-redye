/**
 * Stage 2 Full-Body Multi-Piece Garment Deconstruction, 60fps Per-Piece Retinex Compositor,
 * and Editorial Magazine Leader-Line Callout Renderer (MIT).
 *
 * Automatically discovers all clothing items present in a full-body or 3/4-body photograph
 * (Outerwear, Inner Top, Single Top, Scarf, Dress, Pants, Skirt, Bag, Shoes, Hat, Belt),
 * including splitting open outerwear (blazer / coat / jacket) from contrasting inner tops
 * via CIELAB flank-vs-placket clustering + 3-channel CIELAB Guided Image Filtering.
 */
import {
  boxBlurSeparable,
  extractFoldField,
  redyeImageData,
  srgbToLab,
} from '../dist/retinex-redye.js';
import {
  HALF_BODY_EXPANSION_TEMPLATES,
  STAGE2_FABRICS,
  draw25DEarrings,
  draw25DEyewear,
} from './atelier-tryon-layers.js';

export const S2_W = 880;
export const S2_H = 696;

function clamp(v, min, max) {
  return v < min ? min : v > max ? max : v;
}

function rgbToHex(r, g, b) {
  const h = (v) => clamp(Math.round(v), 0, 255).toString(16).padStart(2, '0');
  return `#${h(r)}${h(g)}${h(b)}`.toUpperCase();
}

function medianOf(arr) {
  if (!arr.length) return 0;
  const sorted = Float32Array.from(arr).sort();
  return sorted[Math.floor(sorted.length * 0.5)];
}

export function getFabricBrdf(fabricId) {
  const found = STAGE2_FABRICS.find((f) => f.id === fabricId);
  return found ? found.brdf : 'matte-knit';
}

/**
 * Draws the warm Atelier drafting-table mat background + centered uncropped full-body image.
 */
export function frameFullBodyOnBoard(imgSource, w = S2_W, h = S2_H) {
  const srcW = imgSource.naturalWidth || imgSource.width || w;
  const srcH = imgSource.naturalHeight || imgSource.height || h;
  const isVertical = srcH >= srcW * 0.92;

  const padY = 16;
  const maxW = isVertical ? w - 236 : w - 44;
  const maxH = h - padY * 2;
  const scale = Math.min(maxW / Math.max(1, srcW), maxH / Math.max(1, srcH));
  const dw = Math.max(64, Math.round(srcW * scale));
  const dh = Math.max(64, Math.round(srcH * scale));
  const dx = Math.round((w - dw) * 0.5);
  const dy = Math.round((h - dh) * 0.5);

  const board = document.createElement('canvas');
  board.width = w;
  board.height = h;
  const bctx = board.getContext('2d', { willReadFrequently: true });

  drawDraftingMatBackground(bctx, w, h, { dx, dy, dw, dh });
  bctx.drawImage(imgSource, 0, 0, srcW, srcH, dx, dy, dw, dh);

  const cropCanvas = document.createElement('canvas');
  cropCanvas.width = dw;
  cropCanvas.height = dh;
  cropCanvas.getContext('2d').drawImage(imgSource, 0, 0, srcW, srcH, 0, 0, dw, dh);

  const boardRgba = new Uint8ClampedArray(bctx.getImageData(0, 0, w, h).data);
  return {
    boardCanvas: board,
    cropCanvas,
    boardRgba,
    drawBox: { dx, dy, dw, dh },
  };
}

export function drawDraftingMatBackground(ctx, w, h, drawBox = null) {
  ctx.fillStyle = '#f2ece1';
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = 'rgba(96, 82, 66, 0.075)';
  ctx.lineWidth = 1;
  for (let x = 0; x < w; x += 20) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h);
    ctx.stroke();
  }
  for (let y = 0; y < h; y += 20) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  }

  if (drawBox) {
    ctx.save();
    ctx.shadowColor = 'rgba(38, 28, 18, 0.16)';
    ctx.shadowBlur = 18;
    ctx.shadowOffsetY = 5;
    ctx.fillStyle = '#fcf9f2';
    ctx.fillRect(drawBox.dx - 4, drawBox.dy - 4, drawBox.dw + 8, drawBox.dh + 8);
    ctx.restore();

    ctx.strokeStyle = 'rgba(42, 35, 29, 0.35)';
    ctx.lineWidth = 1;
    ctx.strokeRect(drawBox.dx - 4.5, drawBox.dy - 4.5, drawBox.dw + 9, drawBox.dh + 9);
  }
}

/**
 * O(N) 3-Channel Diagonal CIELAB Guided Image Filter for arbitrary board dimensions.
 */
function guidedFilterBoardMask(rawFloatMask, labBuf, w, h, drawBox, radius = 4, eps = 0.0018) {
  const n = w * h;
  const g0 = new Float32Array(n);
  const g1 = new Float32Array(n);
  const g2 = new Float32Array(n);
  for (let i = 0; i < n; i += 1) {
    g0[i] = labBuf[i * 3] * 0.01;
    g1[i] = labBuf[i * 3 + 1] / 65;
    g2[i] = labBuf[i * 3 + 2] / 65;
  }

  const meanP = boxBlurSeparable(rawFloatMask, w, h, radius);
  const mean0 = boxBlurSeparable(g0, w, h, radius);
  const mean1 = boxBlurSeparable(g1, w, h, radius);
  const mean2 = boxBlurSeparable(g2, w, h, radius);

  const tmp = new Float32Array(n);
  for (let i = 0; i < n; i += 1) tmp[i] = g0[i] * rawFloatMask[i];
  const corr0P = boxBlurSeparable(tmp, w, h, radius);
  for (let i = 0; i < n; i += 1) tmp[i] = g1[i] * rawFloatMask[i];
  const corr1P = boxBlurSeparable(tmp, w, h, radius);
  for (let i = 0; i < n; i += 1) tmp[i] = g2[i] * rawFloatMask[i];
  const corr2P = boxBlurSeparable(tmp, w, h, radius);

  for (let i = 0; i < n; i += 1) tmp[i] = g0[i] * g0[i];
  const corr00 = boxBlurSeparable(tmp, w, h, radius);
  for (let i = 0; i < n; i += 1) tmp[i] = g1[i] * g1[i];
  const corr11 = boxBlurSeparable(tmp, w, h, radius);
  for (let i = 0; i < n; i += 1) tmp[i] = g2[i] * g2[i];
  const corr22 = boxBlurSeparable(tmp, w, h, radius);

  const a0 = new Float32Array(n);
  const a1 = new Float32Array(n);
  const a2 = new Float32Array(n);
  const b0 = new Float32Array(n);

  for (let i = 0; i < n; i += 1) {
    const v0 = Math.max(0, corr00[i] - mean0[i] * mean0[i]);
    const v1 = Math.max(0, corr11[i] - mean1[i] * mean1[i]);
    const v2 = Math.max(0, corr22[i] - mean2[i] * mean2[i]);
    const inv = 1 / (v0 + v1 + v2 + eps);
    const c0 = (corr0P[i] - mean0[i] * meanP[i]) * inv;
    const c1 = (corr1P[i] - mean1[i] * meanP[i]) * inv;
    const c2 = (corr2P[i] - mean2[i] * meanP[i]) * inv;
    a0[i] = c0;
    a1[i] = c1;
    a2[i] = c2;
    b0[i] = meanP[i] - (c0 * mean0[i] + c1 * mean1[i] + c2 * mean2[i]);
  }

  const ma0 = boxBlurSeparable(a0, w, h, radius);
  const ma1 = boxBlurSeparable(a1, w, h, radius);
  const ma2 = boxBlurSeparable(a2, w, h, radius);
  const mb0 = boxBlurSeparable(b0, w, h, radius);

  const out = new Uint8Array(n);
  const xEnd = drawBox.dx + drawBox.dw;
  const yEnd = drawBox.dy + drawBox.dh;
  for (let y = drawBox.dy; y < yEnd; y += 1) {
    const row = y * w;
    for (let x = drawBox.dx; x < xEnd; x += 1) {
      const i = row + x;
      const q = ma0[i] * g0[i] + ma1[i] * g1[i] + ma2[i] * g2[i] + mb0[i];
      const t = clamp((q - 0.30) / 0.40, 0, 1);
      out[i] = Math.round(t * t * (3 - 2 * t) * 255);
    }
  }
  return out;
}

/**
 * Splits SegFormer `Upper-clothes` into `Outerwear` (coat/blazer/jacket) + `Inner Top`
 * whenever an unbuttoned/open jacket wraps around a contrasting central inner top.
 */
function splitOpenOuterwearAndInner(rawUpper, lowerUnion, tagMask, labBuf, w, h, drawBox) {
  let uMinX = w, uMaxX = -1, uMinY = h, uMaxY = -1, totalUpper = 0;
  let lowerTopY = h;
  const xEnd = drawBox.dx + drawBox.dw;
  const yEnd = drawBox.dy + drawBox.dh;

  for (let y = drawBox.dy; y < yEnd; y += 1) {
    const row = y * w;
    for (let x = drawBox.dx; x < xEnd; x += 1) {
      const i = row + x;
      if (lowerUnion[i] && y < lowerTopY) lowerTopY = y;
      if (!rawUpper[i]) continue;
      totalUpper += 1;
      if (x < uMinX) uMinX = x;
      if (x > uMaxX) uMaxX = x;
      if (y < uMinY) uMinY = y;
      if (y > uMaxY) uMaxY = y;
    }
  }

  const uW = uMaxX - uMinX;
  const uH = uMaxY - uMinY;
  if (totalUpper < 450 || uW < 36 || uH < 36) {
    return { isSplit: false, singleBin: rawUpper };
  }

  const rowBoundsMin = new Int32Array(h).fill(-1);
  const rowBoundsMax = new Int32Array(h).fill(-1);
  const perimL = [], perimA = [], perimB = [];

  for (let y = uMinY; y <= uMaxY; y += 1) {
    const row = y * w;
    let rMin = w, rMax = -1;
    for (let x = uMinX; x <= uMaxX; x += 1) {
      if (rawUpper[row + x]) {
        if (x < rMin) rMin = x;
        if (x > rMax) rMax = x;
      }
    }
    if (rMax <= rMin) continue;
    rowBoundsMin[y] = rMin;
    rowBoundsMax[y] = rMax;

    const span = rMax - rMin;
    if (span < uW * 0.32) continue;
    // Sample outer sleeves / outer flanks (outer 23% on each side) to lock Outerwear reference color
    for (let x = rMin + 2; x <= rMax - 2; x += 2) {
      const idx = row + x;
      if (!rawUpper[idx] || (tagMask && tagMask[idx])) continue;
      if (x <= rMin + span * 0.23 || x >= rMax - span * 0.23) {
        perimL.push(labBuf[idx * 3]);
        perimA.push(labBuf[idx * 3 + 1]);
        perimB.push(labBuf[idx * 3 + 2]);
      }
    }
  }

  if (perimL.length < 80) {
    return { isSplit: false, singleBin: rawUpper };
  }

  const Lo = medianOf(perimL);
  const ao = medianOf(perimA);
  const bo = medianOf(perimB);

  // Discover contrasting inner-garment pixels inside the central torso zone (works on frontal AND 3/4 mirror selfies!)
  const torsoMidX = (uMinX + uMaxX) * 0.5;
  const candL = [], candA = [], candB = [];
  let upperHalfCandCnt = 0;

  for (let y = uMinY; y <= Math.round(uMinY + uH * 0.90); y += 1) {
    const rMin = rowBoundsMin[y];
    const rMax = rowBoundsMax[y];
    if (rMin < 0 || rMax - rMin < 18) continue;
    // Below waist where pants/skirt occupy center gap -> coat tails are 100% Outerwear
    if (y > lowerTopY + 24) continue;

    const rMid = (rMin + rMax) * 0.5;
    const rHalf = Math.max(12, (rMax - rMin) * 0.5);
    const row = y * w;
    for (let x = rMin + 3; x <= rMax - 3; x += 2) {
      const i = row + x;
      if (!rawUpper[i] || (tagMask && tagMask[i])) continue;
      const nxRow = Math.abs(x - rMid) / rHalf;
      const nxGlobal = Math.abs(x - torsoMidX) / (uW * 0.5);
      // Inner top must lie within central torso corridor (allows 3/4 turn shift up to 0.62)
      if (nxRow > 0.62 || nxGlobal > 0.60) continue;

      const L = labBuf[i * 3];
      const a = labBuf[i * 3 + 1];
      const b = labBuf[i * 3 + 2];
      // Weight chromaticity (a*, b*) 1.6x over L* so bright spotlight folds on colored jackets stay on Outerwear!
      const dOut = Math.hypot((L - Lo) * 0.54, (a - ao) * 1.62, (b - bo) * 1.62);
      if (dOut >= 14.0) {
        candL.push(L);
        candA.push(a);
        candB.push(b);
        if (y <= uMinY + uH * 0.55) upperHalfCandCnt += 1;
      }
    }
  }

  if (candL.length < 32 || upperHalfCandCnt < 10) {
    return { isSplit: false, singleBin: rawUpper };
  }

  const Li = medianOf(candL);
  const ai = medianOf(candA);
  const bi = medianOf(candB);
  const layerDeltaE = Math.hypot((Lo - Li) * 0.56, (ao - ai) * 1.62, (bo - bi) * 1.62);
  if (layerDeltaE < 13.5) {
    return { isSplit: false, singleBin: rawUpper };
  }

  const innerRawFloat = new Float32Array(w * h);
  for (let y = uMinY; y <= Math.round(uMinY + uH * 0.92); y += 1) {
    const rMin = rowBoundsMin[y];
    const rMax = rowBoundsMax[y];
    if (rMin < 0 || rMax <= rMin) continue;
    if (y > lowerTopY + 28) continue;

    const rMid = (rMin + rMax) * 0.5;
    const rHalf = Math.max(12, (rMax - rMin) * 0.5);
    const row = y * w;
    for (let x = rMin; x <= rMax; x += 1) {
      const i = row + x;
      if (!rawUpper[i] || (tagMask && tagMask[i])) continue;
      const nxRow = Math.abs(x - rMid) / rHalf;
      const nxGlobal = Math.abs(x - torsoMidX) / (uW * 0.5);
      if (nxRow > 0.62 || nxGlobal > 0.58) continue;

      const L = labBuf[i * 3];
      const a = labBuf[i * 3 + 1];
      const b = labBuf[i * 3 + 2];
      const dOut = Math.hypot((L - Lo) * 0.54, (a - ao) * 1.62, (b - bo) * 1.62);
      const dIn = Math.hypot((L - Li) * 0.54, (a - ai) * 1.62, (b - bi) * 1.62);
      const spatialBias = nxRow > 0.36 ? (nxRow - 0.36) * 52 : 0;
      if (dIn + spatialBias < dOut - 2.0) {
        innerRawFloat[i] = 1;
      }
    }
  }

  // Smooth out isolated buttons, then extract ONLY the single connected central inner-top component
  // and fill shadow-crease indents inside a smooth 1D vertical placket/zipper envelope!
  const smoothedInner = boxBlurSeparable(innerRawFloat, w, h, 3);
  const seedBin = new Uint8Array(w * h);
  for (let y = uMinY; y <= uMaxY; y += 1) {
    const row = y * w;
    for (let x = uMinX; x <= uMaxX; x += 1) {
      const i = row + x;
      if (rawUpper[i] && smoothedInner[i] >= 0.48) seedBin[i] = 1;
    }
  }

  // 4-connected BFS to discard detached pocket/lapel highlight islands while uniting vertically-aligned placket segments!
  const compId = new Int32Array(w * h);
  const queue = new Int32Array(totalUpper + 16);
  const comps = [];
  let curComp = 0;
  let bestComp = null;
  const upperTorsoY = uMinY + uH * 0.62;

  for (let y = uMinY; y <= uMaxY; y += 1) {
    const row = y * w;
    for (let x = uMinX; x <= uMaxX; x += 1) {
      const start = row + x;
      if (!seedBin[start] || compId[start]) continue;
      curComp += 1;
      let qh = 0, qt = 0, area = 0, upperHits = 0, sumX = 0;
      let cMinX = w, cMaxX = -1, cMinY = h, cMaxY = -1;
      compId[start] = curComp;
      queue[qt++] = start;
      while (qh < qt) {
        const idx = queue[qh++];
        const cy = Math.floor(idx / w);
        const cx = idx - cy * w;
        area += 1;
        sumX += cx;
        if (cx < cMinX) cMinX = cx;
        if (cx > cMaxX) cMaxX = cx;
        if (cy < cMinY) cMinY = cy;
        if (cy > cMaxY) cMaxY = cy;
        if (cy <= upperTorsoY) upperHits += 1;
        if (cx > uMinX) { const ni = idx - 1; if (seedBin[ni] && !compId[ni]) { compId[ni] = curComp; queue[qt++] = ni; } }
        if (cx < uMaxX) { const ni = idx + 1; if (seedBin[ni] && !compId[ni]) { compId[ni] = curComp; queue[qt++] = ni; } }
        if (cy > uMinY) { const ni = idx - w; if (seedBin[ni] && !compId[ni]) { compId[ni] = curComp; queue[qt++] = ni; } }
        if (cy < uMaxY) { const ni = idx + w; if (seedBin[ni] && !compId[ni]) { compId[ni] = curComp; queue[qt++] = ni; } }
      }
      const meta = {
        id: curComp,
        area,
        upperHits,
        meanX: sumX / Math.max(1, area),
        spanX: cMaxX - cMinX,
        minY: cMinY,
        maxY: cMaxY,
      };
      comps.push(meta);
      if (upperHits >= 10 && (!bestComp || area > bestComp.area)) {
        bestComp = meta;
      }
    }
  }

  if (!bestComp || bestComp.area < 80) {
    return { isSplit: false, singleBin: rawUpper };
  }

  // Unite vertically aligned central-placket segments (e.g. collar V + lower tee split by a horizontal shadow crease)
  // while rejecting off-axis jacket pocket / sleeve islands!
  const validCompSet = new Uint8Array(curComp + 1);
  validCompSet[bestComp.id] = 1;
  for (const c of comps) {
    if (c.id === bestComp.id || c.area < 36) continue;
    if (
      Math.abs(c.meanX - bestComp.meanX) <= uW * 0.14 &&
      c.spanX <= uW * 0.42 &&
      c.maxY <= lowerTopY + 24
    ) {
      validCompSet[c.id] = 1;
    }
  }

  // Build smooth 1D left/right lapel/zipper envelope along y (interpolating across horizontal shadow creases)!
  const rawInL = new Int32Array(h).fill(-1);
  const rawInR = new Int32Array(h).fill(-1);
  let compMinY = h, compMaxY = -1;
  for (let y = uMinY; y <= uMaxY; y += 1) {
    const row = y * w;
    let l = w, r = -1;
    for (let x = uMinX; x <= uMaxX; x += 1) {
      if (validCompSet[compId[row + x]]) {
        if (x < l) l = x;
        if (x > r) r = x;
      }
    }
    if (r >= l) {
      rawInL[y] = l;
      rawInR[y] = r;
      if (y < compMinY) compMinY = y;
      if (y > compMaxY) compMaxY = y;
    }
  }

  // Clamp any localized horizontal lapel reflection jut (> 1.22x median placket width)
  const validWidths = [];
  for (let y = compMinY; y <= compMaxY; y += 1) {
    if (rawInL[y] >= 0) validWidths.push(rawInR[y] - rawInL[y]);
  }
  const medPlacketW = Math.max(12, medianOf(validWidths));
  for (let y = compMinY; y <= compMaxY; y += 1) {
    if (rawInL[y] >= 0 && rawInR[y] - rawInL[y] > medPlacketW * 1.24) {
      rawInR[y] = Math.round(rawInL[y] + medPlacketW * 1.15);
    }
  }

  // Linearly bridge short vertical shadow gaps (< 48px) between collar segment and lower tee segment
  let prevValidY = -1;
  for (let y = compMinY; y <= compMaxY; y += 1) {
    if (rawInL[y] >= 0) {
      if (prevValidY >= 0 && y - prevValidY > 1 && y - prevValidY <= 52) {
        const gap = y - prevValidY;
        for (let gy = prevValidY + 1; gy < y; gy += 1) {
          const t = (gy - prevValidY) / gap;
          rawInL[gy] = Math.round(rawInL[prevValidY] * (1 - t) + rawInL[y] * t);
          rawInR[gy] = Math.round(rawInR[prevValidY] * (1 - t) + rawInR[y] * t);
        }
      }
      prevValidY = y;
    }
  }

  const winR = 16;
  const outerBin = new Uint8Array(w * h);
  const innerBin = new Uint8Array(w * h);
  let outerCnt = 0;
  let innerCnt = 0;

  for (let y = uMinY; y <= uMaxY; y += 1) {
    const row = y * w;
    let envL = -1;
    let envR = -1;
    if (y >= compMinY && y <= compMaxY && y <= lowerTopY + 24) {
      const ls = [];
      const rs = [];
      const wy0 = Math.max(compMinY, y - winR);
      const wy1 = Math.min(compMaxY, y + winR);
      for (let wy = wy0; wy <= wy1; wy += 1) {
        if (rawInL[wy] >= 0) {
          ls.push(rawInL[wy]);
          rs.push(rawInR[wy]);
        }
      }
      if (ls.length >= 3) {
        ls.sort((a, b) => a - b);
        rs.sort((a, b) => a - b);
        // Outer-quantile envelope bridges inward shadow-crease indents smoothly
        envL = ls[Math.floor(ls.length * 0.25)];
        envR = rs[Math.floor(rs.length * 0.75)];
        const uSpan = Math.max(1, rowBoundsMax[y] - rowBoundsMin[y]);
        if (envR - envL > uSpan * 0.58) {
          const midE = (envL + envR) * 0.5;
          envL = Math.round(midE - uSpan * 0.29);
          envR = Math.round(midE + uSpan * 0.29);
        }
      }
    }

    for (let x = uMinX; x <= uMaxX; x += 1) {
      const i = row + x;
      if (!rawUpper[i]) continue;
      const inPlacket =
        validCompSet[compId[i]] === 1 ||
        (envL >= 0 && x >= envL && x <= envR && !(tagMask && tagMask[i]));
      if (inPlacket) {
        innerBin[i] = 1;
        innerCnt += 1;
      } else {
        outerBin[i] = 1;
        outerCnt += 1;
      }
    }
  }

  if (innerCnt < Math.max(120, totalUpper * 0.022) || outerCnt < totalUpper * 0.24) {
    return { isSplit: false, singleBin: rawUpper };
  }

  return { isSplit: true, outerBin, innerBin };
}

function findInteriorAnchorPoint(mask, w, h, drawBox, preferLeftSide = null) {
  const x0 = drawBox.dx;
  const x1 = drawBox.dx + drawBox.dw;
  const y0 = drawBox.dy;
  const y1 = drawBox.dy + drawBox.dh;
  const midX = drawBox.dx + drawBox.dw * 0.5;

  let sumX = 0, sumY = 0, cnt = 0;
  let lSumX = 0, lSumY = 0, lCnt = 0;
  let rSumX = 0, rSumY = 0, rCnt = 0;

  for (let y = y0 + 2; y < y1 - 2; y += 2) {
    const row = y * w;
    for (let x = x0 + 2; x < x1 - 2; x += 2) {
      const i = row + x;
      if (mask[i] < 190) continue;
      if (mask[i - 2] < 130 || mask[i + 2] < 130 || mask[i - 2 * w] < 130 || mask[i + 2 * w] < 130) continue;
      sumX += x; sumY += y; cnt += 1;
      if (x < midX) { lSumX += x; lSumY += y; lCnt += 1; }
      else { rSumX += x; rSumY += y; rCnt += 1; }
    }
  }

  let targetX = cnt > 0 ? sumX / cnt : midX;
  let targetY = cnt > 0 ? sumY / cnt : drawBox.dy + drawBox.dh * 0.5;
  if (preferLeftSide === true && lCnt > 14) {
    targetX = lSumX / lCnt;
    targetY = lSumY / lCnt;
  } else if (preferLeftSide === false && rCnt > 14) {
    targetX = rSumX / rCnt;
    targetY = rSumY / rCnt;
  }

  let bestX = Math.round(targetX);
  let bestY = Math.round(targetY);
  let bestDist = Infinity;

  for (let y = y0 + 4; y < y1 - 4; y += 2) {
    const row = y * w;
    for (let x = x0 + 4; x < x1 - 4; x += 2) {
      const i = row + x;
      if (mask[i] < 200) continue;
      if (mask[i - 4] < 160 || mask[i + 4] < 160 || mask[i - 4 * w] < 160 || mask[i + 4 * w] < 160) continue;
      const d = Math.hypot(x - targetX, (y - targetY) * 1.15);
      if (d < bestDist) {
        bestDist = d;
        bestX = x;
        bestY = y;
      }
    }
  }
  return { x: bestX, y: bestY };
}

function sampleMaskOriginalHex(rgba, mask) {
  const rs = [], gs = [], bs = [];
  for (let i = 0; i < mask.length; i += 3) {
    if (mask[i] < 185) continue;
    const o = i * 4;
    rs.push(rgba[o]);
    gs.push(rgba[o + 1]);
    bs.push(rgba[o + 2]);
  }
  if (rs.length < 12) return '#6E6A64';
  return rgbToHex(medianOf(rs), medianOf(gs), medianOf(bs));
}

/**
 * Discovers all garment pieces present on a full-body board (`有几件拆几件`),
 * computes 1px CIELAB Guided Filter masks, extracts per-piece 2.5D Retinex fold fields,
 * and builds editorial callout anchor coordinates.
 */
export async function deconstructFullBodyPieces({
  boardCanvas,
  cropCanvas,
  boardRgba,
  drawBox,
  getSegFormerEngine,
  getClothingSegmenter,
}) {
  const w = S2_W;
  const h = S2_H;
  const n = w * h;
  const { dx, dy, dw, dh } = drawBox;

  const labBuf = new Float32Array(n * 3);
  const lChan = new Float32Array(n);
  for (let i = 0; i < n; i += 1) {
    const o = i * 4;
    const [L, a, b] = srgbToLab(boardRgba[o], boardRgba[o + 1], boardRgba[o + 2]);
    labBuf[i * 3] = L;
    labBuf[i * 3 + 1] = a;
    labBuf[i * 3 + 2] = b;
    lChan[i] = L;
  }

  const skinHairVeto = new Uint8Array(n);
  const handPhoneVeto = new Uint8Array(n);
  const bgClosetVeto = new Uint8Array(n);

  const mpTask = (async () => {
    try {
      const mpSeg = await getClothingSegmenter();
      const res = mpSeg.segment(boardCanvas);
      const cm = res.confidenceMasks;
      const mW = cm[4].width;
      const mH = cm[4].height;
      const pBg = new Float32Array(cm[0].getAsFloat32Array());
      const pHair = new Float32Array(cm[1].getAsFloat32Array());
      const pBody = new Float32Array(cm[2].getAsFloat32Array());
      const pFace = new Float32Array(cm[3].getAsFloat32Array());
      const pCloth = new Float32Array(cm[4].getAsFloat32Array());
      const pAcc = new Float32Array(cm[5].getAsFloat32Array());
      res.close();

      // Measure horizontal span of foreground person (body/face/cloth) so we only veto side-wall closet racks, NEVER lower-body coats/pants!
      let pMinX = w, pMaxX = -1;
      for (let y = dy; y < dy + dh; y += 2) {
        const fy = clamp(((y + 0.5) / h) * mH - 0.5, 0, mH - 1.001);
        const y0 = Math.floor(fy);
        for (let x = dx; x < dx + dw; x += 2) {
          const fx = clamp(((x + 0.5) / w) * mW - 0.5, 0, mW - 1.001);
          const mIdx = y0 * mW + Math.floor(fx);
          if (pCloth[mIdx] > 0.25 || pFace[mIdx] > 0.25 || pBody[mIdx] > 0.25) {
            if (x < pMinX) pMinX = x;
            if (x > pMaxX) pMaxX = x;
          }
        }
      }
      const hasPersonSpan = pMaxX > pMinX + 24;
      const corridorPad = Math.round((pMaxX - pMinX) * 0.16) + 14;

      for (let y = dy; y < dy + dh; y += 1) {
        const fy = clamp(((y + 0.5) / h) * mH - 0.5, 0, mH - 1.001);
        const y0 = Math.floor(fy);
        const y1 = Math.min(mH - 1, y0 + 1);
        const wy = fy - y0;
        for (let x = dx; x < dx + dw; x += 1) {
          const fx = clamp(((x + 0.5) / w) * mW - 0.5, 0, mW - 1.001);
          const x0 = Math.floor(fx);
          const x1 = Math.min(mW - 1, x0 + 1);
          const wx = fx - x0;
          const bilerp = (arr) =>
            (arr[y0 * mW + x0] * (1 - wx) + arr[y0 * mW + x1] * wx) * (1 - wy) +
            (arr[y1 * mW + x0] * (1 - wx) + arr[y1 * mW + x1] * wx) * wy;

          const idx = y * w + x;
          const skinProb = Math.max(bilerp(pBody), bilerp(pFace));
          // Protect face & hair strictly; let full-res SegFormer limb masks + CIELAB cuff filter handle wrists/hands without 256x256 halo bites!
          if (bilerp(pFace) > 0.60 || bilerp(pHair) > 0.60) {
            skinHairVeto[idx] = 1;
          }
          if (bilerp(pAcc) > 0.65 && bilerp(pCloth) < 0.22) {
            handPhoneVeto[idx] = 1;
          }
          // Exclude side-wall hanging clothes on closet racks outside the person's horizontal body corridor!
          const outsidePersonCorridor =
            hasPersonSpan && (x < pMinX - corridorPad || x > pMaxX + corridorPad);
          if (outsidePersonCorridor && bilerp(pBg) > 0.78 && bilerp(pCloth) < 0.08 && skinProb < 0.06) {
            bgClosetVeto[idx] = 1;
          }
        }
      }
    } catch {
      // optional MediaPipe pass
    }
  })();

  let segOut = null;
  try {
    const ml = await getSegFormerEngine();
    segOut = ml.runExclusive
      ? await ml.runExclusive(cropCanvas)
      : await ml.segPipeline(ml.RawImage.fromCanvas(cropCanvas));
  } catch (err) {
    console.warn('[stage2-fullbody] SegFormer error:', err);
  }
  await mpTask;

  const getCropMask = (label) => segOut?.find((s) => s.label === label)?.mask?.data || null;
  const cUpper = getCropMask('Upper-clothes');
  const cDress = getCropMask('Dress');
  const cPants = getCropMask('Pants');
  const cSkirt = getCropMask('Skirt');
  const cScarf = getCropMask('Scarf');
  const cHat = getCropMask('Hat');
  const cBag = getCropMask('Bag');
  const cBelt = getCropMask('Belt');
  const cLeftShoe = getCropMask('Left-shoe');
  const cRightShoe = getCropMask('Right-shoe');

  const strictSkinMasks = ['Face', 'Hair', 'Sunglasses']
    .map(getCropMask)
    .filter(Boolean);
  const limbSkinMasks = ['Left-arm', 'Right-arm', 'Left-leg', 'Right-leg']
    .map(getCropMask)
    .filter(Boolean);

  const rawUpper = new Uint8Array(n);
  const rawDress = new Uint8Array(n);
  const rawPants = new Uint8Array(n);
  const rawSkirt = new Uint8Array(n);
  const rawScarf = new Uint8Array(n);
  const rawHat = new Uint8Array(n);
  const rawBag = new Uint8Array(n);
  const rawBelt = new Uint8Array(n);
  const rawShoes = new Uint8Array(n);
  const lowerUnion = new Uint8Array(n);

  let cntUpper = 0, cntDress = 0, cntPants = 0, cntSkirt = 0;
  let cntScarf = 0, cntHat = 0, cntBag = 0, cntBelt = 0, cntShoes = 0;

  for (let cy = 0; cy < dh; cy += 1) {
    const sRow = (dy + cy) * w;
    const cRow = cy * dw;
    for (let cx = 0; cx < dw; cx += 1) {
      const si = sRow + dx + cx;
      const ci = cRow + cx;
      if (skinHairVeto[si] || bgClosetVeto[si]) continue;
      let isSkinSeg = false;
      for (const sm of strictSkinMasks) {
        if (sm[ci] > 127) { isSkinSeg = true; break; }
      }
      if (!isSkinSeg) {
        for (const lm of limbSkinMasks) {
          if (lm[ci] > 196) { isSkinSeg = true; break; }
        }
      }
      if (isSkinSeg) continue;

      if (cHat && cHat[ci] > 127) { rawHat[si] = 1; cntHat += 1; }
      else if (cScarf && cScarf[ci] > 127) { rawScarf[si] = 1; cntScarf += 1; }
      else if (cBag && cBag[ci] > 127) { rawBag[si] = 1; cntBag += 1; }
      else if (cBelt && cBelt[ci] > 127) { rawBelt[si] = 1; cntBelt += 1; }
      else if ((cLeftShoe && cLeftShoe[ci] > 127) || (cRightShoe && cRightShoe[ci] > 127)) {
        rawShoes[si] = 1; cntShoes += 1;
      } else if (cPants && cPants[ci] > 127) {
        rawPants[si] = 1; lowerUnion[si] = 1; cntPants += 1;
      } else if (cSkirt && cSkirt[ci] > 127) {
        rawSkirt[si] = 1; lowerUnion[si] = 1; cntSkirt += 1;
      } else if (cDress && cDress[ci] > 127 && !handPhoneVeto[si]) {
        rawDress[si] = 1; lowerUnion[si] = 1; cntDress += 1;
      } else if (cUpper && cUpper[ci] > 127 && !handPhoneVeto[si]) {
        rawUpper[si] = 1; cntUpper += 1;
      }
    }
  }

  // Reabsorb tiny false-positive accessory fragments (e.g. blazer pocket flap misclassified as sub-520px Bag)
  // into their adjacent primary garment so no undyed pocket/hem corner is left behind!
  const reabsorbSubThresholdAccessory = (accBin, accCnt, minKeep) => {
    if (accCnt <= 0 || accCnt >= minKeep) return;
    for (let y = dy + 1; y < dy + dh - 1; y += 1) {
      const row = y * w;
      for (let x = dx + 1; x < dx + dw - 1; x += 1) {
        const i = row + x;
        if (!accBin[i]) continue;
        accBin[i] = 0;
        let nearUpper = 0, nearPants = 0, nearSkirt = 0, nearDress = 0;
        for (let oy = -10; oy <= 10; oy += 5) {
          const ny = clamp(y + oy, dy, dy + dh - 1) * w;
          for (let ox = -10; ox <= 10; ox += 5) {
            const ni = ny + clamp(x + ox, dx, dx + dw - 1);
            if (rawUpper[ni]) nearUpper += 1;
            else if (rawPants[ni]) nearPants += 1;
            else if (rawSkirt[ni]) nearSkirt += 1;
            else if (rawDress[ni]) nearDress += 1;
          }
        }
        if (nearUpper >= nearPants && nearUpper >= nearSkirt && nearUpper > 0) {
          rawUpper[i] = 1; cntUpper += 1;
        } else if (nearPants >= nearSkirt && nearPants > 0) {
          rawPants[i] = 1; lowerUnion[i] = 1; cntPants += 1;
        } else if (nearSkirt > 0) {
          rawSkirt[i] = 1; lowerUnion[i] = 1; cntSkirt += 1;
        } else if (nearDress > 0) {
          rawDress[i] = 1; lowerUnion[i] = 1; cntDress += 1;
        } else if (cntUpper > 0 && y < dy + dh * 0.62) {
          rawUpper[i] = 1; cntUpper += 1;
        }
      }
    }
  };
  reabsorbSubThresholdAccessory(rawBag, cntBag, 520);
  if (cntBag < 520) cntBag = 0;
  reabsorbSubThresholdAccessory(rawBelt, cntBelt, 95);
  if (cntBelt < 95) cntBelt = 0;
  reabsorbSubThresholdAccessory(rawScarf, cntScarf, 110);
  if (cntScarf < 110) cntScarf = 0;

  // Reclaim shadowed cuff/hem corners where SegFormer's coarse `Left-arm`/`Right-arm` mask
  // spilled onto neutral/beige outerwear adjacent to the hands (e.g. blazer hem corner next to thumb).
  if (cntUpper >= 220 && limbSkinMasks.length > 0) {
    const cFace = getCropMask('Face');
    const skinL = [], skinA = [], skinB = [];
    const outL = [], outA = [], outB = [];
    let uMinX = w, uMaxX = -1, uMinY = h, uMaxY = -1;

    for (let cy = 0; cy < dh; cy += 2) {
      const sRow = (dy + cy) * w;
      const cRow = cy * dw;
      for (let cx = 0; cx < dw; cx += 2) {
        const si = sRow + dx + cx;
        const ci = cRow + cx;
        if (cFace && cFace[ci] > 180) {
          skinL.push(labBuf[si * 3]);
          skinA.push(labBuf[si * 3 + 1]);
          skinB.push(labBuf[si * 3 + 2]);
        }
        if (rawUpper[si]) {
          if (dx + cx < uMinX) uMinX = dx + cx;
          if (dx + cx > uMaxX) uMaxX = dx + cx;
          if (dy + cy < uMinY) uMinY = dy + cy;
          if (dy + cy > uMaxY) uMaxY = dy + cy;
        }
      }
    }

    if (uMaxX > uMinX + 24 && skinL.length >= 20) {
      const uSpan = uMaxX - uMinX;
      for (let y = uMinY; y <= uMaxY; y += 2) {
        const row = y * w;
        for (let x = uMinX; x <= uMaxX; x += 2) {
          const si = row + x;
          if (!rawUpper[si]) continue;
          if (x <= uMinX + uSpan * 0.24 || x >= uMaxX - uSpan * 0.24) {
            outL.push(labBuf[si * 3]);
            outA.push(labBuf[si * 3 + 1]);
            outB.push(labBuf[si * 3 + 2]);
          }
        }
      }

      if (outL.length >= 40) {
        const Ls = medianOf(skinL), as = medianOf(skinA), bs = medianOf(skinB);
        const Lo = medianOf(outL), ao = medianOf(outA), bo = medianOf(outB);

        // Sample outer backdrop corners so Background false-negatives on blazer corners are reclaimed cleanly too
        const bgL = [], bgA = [], bgB = [];
        for (let cy = 4; cy < Math.min(dh - 4, 96); cy += 6) {
          for (const cx of [4, 10, dw - 11, dw - 5]) {
            if (cx >= 0 && cx < dw) {
              const si = (dy + cy) * w + dx + cx;
              bgL.push(labBuf[si * 3]);
              bgA.push(labBuf[si * 3 + 1]);
              bgB.push(labBuf[si * 3 + 2]);
            }
          }
        }
        const Lbg = bgL.length ? medianOf(bgL) : 20;
        const abg = bgA.length ? medianOf(bgA) : 0;
        const bbg = bgB.length ? medianOf(bgB) : 0;

        const upperFloat = new Float32Array(n);
        for (let i = 0; i < n; i += 1) upperFloat[i] = rawUpper[i] ? 1 : 0;
        const upperNear = boxBlurSeparable(upperFloat, w, h, 18);

        for (let cy = 0; cy < dh; cy += 1) {
          const y = dy + cy;
          if (y < uMinY || y > Math.min(dy + dh - 1, uMaxY + 28)) continue;
          const sRow = y * w;
          const cRow = cy * dw;
          for (let cx = 0; cx < dw; cx += 1) {
            const si = sRow + dx + cx;
            const ci = cRow + cx;
            if (rawUpper[si] || rawShoes[si] || skinHairVeto[si] || bgClosetVeto[si]) continue;
            if (upperNear[si] < 0.045) continue;
            let inStrictFaceHair = false;
            for (const sm of strictSkinMasks) {
              if (sm[ci] > 127) { inStrictFaceHair = true; break; }
            }
            if (inStrictFaceHair) continue;

            let inLimbMask = false;
            for (const lm of limbSkinMasks) {
              if (lm[ci] > 127) { inLimbMask = true; break; }
            }
            const isBgHole = !inLimbMask && !rawPants[si] && !rawSkirt[si] && !rawDress[si];
            if (!inLimbMask && !isBgHole) continue;

            const L = labBuf[si * 3];
            const a = labBuf[si * 3 + 1];
            const b = labBuf[si * 3 + 2];
            const dOut = Math.hypot((L - Lo) * 0.40, (a - ao) * 1.68, (b - bo) * 1.45);
            const dSkin = Math.hypot((L - Ls) * 0.34, (a - as) * 1.75, (b - bs) * 1.35);
            const dBg = Math.hypot((L - Lbg) * 0.72, (a - abg) * 1.35, (b - bbg) * 1.35);

            if (inLimbMask && dOut < 11.0 && dOut + 4.0 < dSkin) {
              rawUpper[si] = 1;
              cntUpper += 1;
            } else if (isBgHole && upperNear[si] >= 0.08 && dOut < 9.2 && dOut + 4.0 < dSkin && dOut + 11.0 < dBg) {
              rawUpper[si] = 1;
              cntUpper += 1;
            }
          }
        }
      }
    }
  }

  // Price-tag shielding precomputation for non-white garments
  const chromaDenom = (L) => Math.max(52, L * 0.65 + 20);
  const clothUnion = new Float32Array(n);
  const weightedL = new Float32Array(n);
  for (let i = 0; i < n; i += 1) {
    const anyCloth =
      rawUpper[i] || rawDress[i] || rawPants[i] || rawSkirt[i] || rawScarf[i] ? 1 : 0.04;
    clothUnion[i] = anyCloth;
    weightedL[i] = lChan[i] * anyCloth;
  }
  const blurWL = boxBlurSeparable(weightedL, w, h, 20);
  const blurW = boxBlurSeparable(clothUnion, w, h, 20);

  // Precompute bright dangling store price-tag mask so price tags neither dye nor trigger inner-top split!
  const tagVetoMask = new Uint8Array(n);
  const hardIsolatedTagMask = new Uint8Array(n);
  for (let i = 0; i < n; i += 1) {
    if (!rawUpper[i] && !rawPants[i] && !rawSkirt[i]) continue;
    const pL = labBuf[i * 3];
    const pDen = chromaDenom(pL);
    const pChroma = Math.hypot(labBuf[i * 3 + 1] / pDen, labBuf[i * 3 + 2] / pDen);
    const locL = blurWL[i] / Math.max(1e-4, blurW[i]);
    if (pL > 82 && pL - locL > 11.5 && pChroma < 0.055) {
      tagVetoMask[i] = 1;
    }
    if (pL > 83 && pL - locL > 18.0 && pChroma < 0.052) {
      hardIsolatedTagMask[i] = 1;
    }
  }

  const candidates = [];
  const pushCandidate = (spec, bin, minPixels) => {
    let sL = 0, sU = 0, sV = 0, cnt = 0;
    for (let i = 0; i < n; i += 1) {
      if (!bin[i]) continue;
      const L = labBuf[i * 3];
      const den = chromaDenom(L);
      sL += L;
      sU += labBuf[i * 3 + 1] / den;
      sV += labBuf[i * 3 + 2] / den;
      cnt += 1;
    }
    if (cnt < minPixels) return;
    const meanL = sL / cnt;
    const rawChroma = Math.hypot(sU / cnt, sV / cnt);
    const isWhite = meanL > 70 && rawChroma < 0.065;

    const fRaw = new Float32Array(n);
    for (let i = 0; i < n; i += 1) {
      if (!bin[i]) continue;
      if (spec.shieldTags !== false && hardIsolatedTagMask[i]) continue;
      if (!isWhite && spec.shieldTags !== false && tagVetoMask[i]) continue;
      fRaw[i] = 1;
    }
    const mask = guidedFilterBoardMask(fRaw, labBuf, w, h, drawBox);
    candidates.push({ ...spec, mask, pixelCount: cnt });
  };

  if (cntHat >= 140) {
    pushCandidate({ kind: 'hat', icon: '🧢', labelEn: 'Hat', labelZh: '帽饰', defaultFabric: 'woven-linen', shieldTags: false }, rawHat, 140);
  }
  if (cntScarf >= 110) {
    pushCandidate({ kind: 'scarf', icon: '🧣', labelEn: 'Scarf', labelZh: '围巾', defaultFabric: 'matte-knit' }, rawScarf, 110);
  }

  if (cntUpper >= 180) {
    const splitRes = splitOpenOuterwearAndInner(rawUpper, lowerUnion, tagVetoMask, labBuf, w, h, drawBox);
    if (splitRes.isSplit) {
      pushCandidate(
        { kind: 'outerwear', icon: '🧥', labelEn: 'Outerwear', labelZh: '外套', defaultFabric: 'tailored-wool', preferLeftAnchor: true },
        splitRes.outerBin,
        200,
      );
      pushCandidate(
        { kind: 'inner-top', icon: '👕', labelEn: 'Inner Top', labelZh: '内搭', defaultFabric: 'matte-knit', preferLeftAnchor: false },
        splitRes.innerBin,
        115,
      );
    } else {
      pushCandidate(
        { kind: 'top', icon: '👕', labelEn: 'Top', labelZh: '上衣', defaultFabric: 'matte-knit' },
        rawUpper,
        180,
      );
    }
  }

  if (cntDress >= 260) {
    pushCandidate({ kind: 'dress', icon: '👗', labelEn: 'Dress', labelZh: '连衣裙', defaultFabric: 'silk-satin' }, rawDress, 260);
  }
  if (cntBelt >= 95) {
    pushCandidate({ kind: 'belt', icon: '🧷', labelEn: 'Belt', labelZh: '腰带', defaultFabric: 'smooth-leather', shieldTags: false }, rawBelt, 95);
  }
  if (cntPants >= 45) {
    pushCandidate({ kind: 'pants', icon: '👖', labelEn: 'Pants', labelZh: '裤装', defaultFabric: 'tailored-wool' }, rawPants, 45);
  }
  if (cntSkirt >= 160) {
    pushCandidate({ kind: 'skirt', icon: '👗', labelEn: 'Skirt', labelZh: '半裙', defaultFabric: 'silk-satin' }, rawSkirt, 160);
  }
  if (cntBag >= 260) {
    pushCandidate({ kind: 'bag', icon: '👜', labelEn: 'Bag', labelZh: '包袋', defaultFabric: 'smooth-leather', shieldTags: false }, rawBag, 260);
  }
  if (cntShoes >= 110) {
    pushCandidate({ kind: 'shoes', icon: '👟', labelEn: 'Shoes', labelZh: '鞋履', defaultFabric: 'smooth-leather', shieldTags: false }, rawShoes, 110);
  }

  // Fallback if flat-lay or abstract photo had no semantic hits
  if (candidates.length === 0) {
    const fRaw = new Float32Array(n);
    for (let y = Math.round(dy + dh * 0.25); y < Math.round(dy + dh * 0.88); y += 1) {
      for (let x = Math.round(dx + dw * 0.20); x < Math.round(dx + dw * 0.80); x += 1) {
        if (!skinHairVeto[y * w + x]) fRaw[y * w + x] = 1;
      }
    }
    candidates.push({
      kind: 'top',
      icon: '👕',
      labelEn: 'Garment',
      labelZh: '服装主件',
      defaultFabric: 'matte-knit',
      mask: guidedFilterBoardMask(fRaw, labBuf, w, h, drawBox),
      pixelCount: 1000,
    });
  }

  // Normalize overlapping seam pixels so adjacent dyed pieces blend cleanly without double-dyeing
  if (candidates.length > 1) {
    for (let i = 0; i < n; i += 1) {
      let sumA = 0;
      for (let k = 0; k < candidates.length; k += 1) sumA += candidates[k].mask[i];
      if (sumA > 255) {
        const ratio = 255 / sumA;
        for (let k = 0; k < candidates.length; k += 1) {
          candidates[k].mask[i] = Math.round(candidates[k].mask[i] * ratio);
        }
      }
    }
  }

  const hasLowerBody = Boolean(cntPants >= 45 || cntSkirt >= 160 || cntDress >= 260 || cntShoes >= 110);

  const pieces = candidates.map((c, idx) => {
    const preferLeft =
      typeof c.preferLeftAnchor === 'boolean' ? c.preferLeftAnchor : idx % 2 === 0;
    const anchor = findInteriorAnchorPoint(c.mask, w, h, drawBox, preferLeft);
    const origHex = sampleMaskOriginalHex(boardRgba, c.mask);
    const foldField = extractFoldField(boardRgba, w, h, c.mask);
    return {
      id: `piece-${idx}-${c.kind}`,
      kind: c.kind,
      icon: c.icon,
      labelEn: c.labelEn,
      labelZh: c.labelZh,
      mask: c.mask,
      foldField,
      origHex,
      targetHex: origHex,
      swatchName: 'Original Tone',
      fabric: c.defaultFabric,
      keepOriginal: true,
      anchorX: anchor.x,
      anchorY: anchor.y,
      preferLeft,
      tagRect: null,
      isVirtualExpansion: false,
      promptSilhouette: '',
    };
  });

  return { pieces, hasLowerBody };
}

/**
 * Creates virtual full-body expansion piece entries (e.g. Bottoms + Optional Outerwear + Shoes)
 * when the user uploaded a tight half-body selfie that has no lower body yet!
 */
export function buildVirtualExpansionPieces(outerTemplateId = 'none', bottomTemplateId = 'wide-trousers') {
  const virtuals = [];
  const outerSpec = HALF_BODY_EXPANSION_TEMPLATES.outerwear.find((o) => o.id === outerTemplateId);
  if (outerSpec && outerSpec.id !== 'none') {
    virtuals.push({
      id: `virtual-outer-${outerSpec.id}`,
      kind: 'outerwear',
      icon: outerSpec.icon,
      labelEn: outerSpec.label,
      labelZh: outerSpec.labelZh,
      mask: null,
      foldField: null,
      origHex: outerSpec.defaultHex,
      targetHex: outerSpec.defaultHex,
      swatchName: outerSpec.defaultSwatch,
      fabric: outerSpec.defaultFabric,
      keepOriginal: false,
      anchorX: 0,
      anchorY: 0,
      preferLeft: true,
      tagRect: null,
      isVirtualExpansion: true,
      promptSilhouette: outerSpec.promptSilhouette,
    });
  }

  const bottomSpec =
    HALF_BODY_EXPANSION_TEMPLATES.bottoms.find((b) => b.id === bottomTemplateId) ||
    HALF_BODY_EXPANSION_TEMPLATES.bottoms[0];
  virtuals.push({
    id: `virtual-bottom-${bottomSpec.id}`,
    kind: bottomSpec.id.includes('skirt') ? 'skirt' : 'pants',
    icon: bottomSpec.icon,
    labelEn: bottomSpec.label,
    labelZh: bottomSpec.labelZh,
    mask: null,
    foldField: null,
    origHex: bottomSpec.defaultHex,
    targetHex: bottomSpec.defaultHex,
    swatchName: bottomSpec.defaultSwatch,
    fabric: bottomSpec.defaultFabric,
    keepOriginal: false,
    anchorX: 0,
    anchorY: 0,
    preferLeft: false,
    tagRect: null,
    isVirtualExpansion: true,
    promptSilhouette: bottomSpec.promptSilhouette,
  });

  return virtuals;
}

/**
 * Composites all non-original real pieces onto `boardRgba` via 2.5D CIELAB Retinex (~4 ms total),
 * plus optional 2.5D facial eyewear/earrings when not already baked into the base photo.
 */
let sharedDraftCanvas = null;
let sharedDraftCtx = null;
let sharedDraftImgData = null;
let sharedWorkingBuf = null;
let sharedNextBuf = null;

export function compositeMultiPieceDraftCanvas({
  boardRgba,
  pieces,
  faceAnchors,
  drawOverlayAccessories,
  accessoryState,
  reuseBuffer = false,
}) {
  let outCanvas;
  let octx;
  let imgData;
  let working;
  let nextBuf;

  if (reuseBuffer && typeof document !== 'undefined') {
    if (!sharedDraftCanvas) {
      sharedDraftCanvas = document.createElement('canvas');
      sharedDraftCanvas.width = S2_W;
      sharedDraftCanvas.height = S2_H;
      sharedDraftCtx = sharedDraftCanvas.getContext('2d');
      sharedDraftImgData = sharedDraftCtx.createImageData(S2_W, S2_H);
    }
    if (!sharedWorkingBuf || sharedWorkingBuf.length !== boardRgba.length) {
      sharedWorkingBuf = new Uint8ClampedArray(boardRgba.length);
      sharedNextBuf = new Uint8ClampedArray(boardRgba.length);
    }
    outCanvas = sharedDraftCanvas;
    octx = sharedDraftCtx;
    imgData = sharedDraftImgData;
    sharedWorkingBuf.set(boardRgba);
    working = sharedWorkingBuf;
    nextBuf = sharedNextBuf;
  } else {
    outCanvas = document.createElement('canvas');
    outCanvas.width = S2_W;
    outCanvas.height = S2_H;
    octx = outCanvas.getContext('2d');
    imgData = octx.createImageData(S2_W, S2_H);
    working = new Uint8ClampedArray(boardRgba);
    nextBuf = new Uint8ClampedArray(boardRgba.length);
  }

  for (const p of pieces) {
    if (p.isVirtualExpansion || p.keepOriginal || !p.foldField) continue;
    redyeImageData({
      sourceRgba: working,
      targetRgba: nextBuf,
      foldField: p.foldField,
      targetHex: p.targetHex,
      fabric: getFabricBrdf(p.fabric),
      splitX: 0,
      leftMode: 'before',
    });
    working.set(nextBuf);
  }

  imgData.data.set(working);
  octx.putImageData(imgData, 0, 0);

  if (drawOverlayAccessories && faceAnchors && accessoryState) {
    draw25DEarrings(
      octx,
      faceAnchors,
      accessoryState.earring,
      accessoryState.earringScale ?? 1.0,
      accessoryState.customEarringAsset,
    );
    draw25DEyewear(
      octx,
      faceAnchors,
      accessoryState.eyewear,
      accessoryState.frameScale ?? 1.0,
      accessoryState.frameOffsetY ?? 0,
      accessoryState.customEyewearAsset,
    );
  }

  return outCanvas;
}

/**
 * Renders magazine editorial piece-deconstruction leader lines & clickable margin tags,
 * plus a subtle tailor's chalk highlight outline around the active garment piece!
 */
export function drawPieceCalloutsOverlay(ctx, {
  pieces,
  activePieceId,
  drawBox,
  isZh,
  showContourPulse = false,
}) {
  const realPieces = pieces.filter((p) => !p.isVirtualExpansion && p.mask);
  if (!realPieces.length) return;

  // 1) Subtle tailor's chalk contour outline on the currently selected piece
  const activePiece = realPieces.find((p) => p.id === activePieceId);
  if (activePiece && showContourPulse) {
    ctx.save();
    ctx.fillStyle = 'rgba(255, 248, 232, 0.92)';
    const m = activePiece.mask;
    const xEnd = drawBox.dx + drawBox.dw - 1;
    const yEnd = drawBox.dy + drawBox.dh - 1;
    for (let y = drawBox.dy + 1; y < yEnd; y += 2) {
      const row = y * S2_W;
      for (let x = drawBox.dx + 1; x < xEnd; x += 2) {
        const i = row + x;
        const v = m[i] >= 120;
        if (!v) continue;
        if (m[i - 2] < 120 || m[i + 2] < 120 || m[i - 2 * S2_W] < 120 || m[i + 2 * S2_W] < 120) {
          ctx.fillRect(x, y, 1.8, 1.8);
        }
      }
    }
    ctx.restore();
  }

  // 2) Sort pieces into Left and Right margin columns without vertical overlap
  const leftCol = [];
  const rightCol = [];
  realPieces.forEach((p, idx) => {
    const goLeft = typeof p.preferLeft === 'boolean' ? p.preferLeft : idx % 2 === 0;
    if (goLeft) leftCol.push(p);
    else rightCol.push(p);
  });

  const layoutColumn = (col, isLeft) => {
    col.sort((a, b) => a.anchorY - b.anchorY);
    const minGap = 38;
    let prevY = 46;
    return col.map((p) => {
      const boxY = clamp(Math.max(p.anchorY - 13, prevY), 46, S2_H - 46);
      prevY = boxY + minGap;
      return { piece: p, boxY, isLeft };
    });
  };

  const placements = [
    ...layoutColumn(leftCol, true),
    ...layoutColumn(rightCol, false),
  ];

  ctx.save();
  for (const { piece, boxY, isLeft } of placements) {
    const isAct = piece.id === activePieceId;
    const name = isZh ? piece.labelZh : piece.labelEn;
    const statusStr = piece.keepOriginal ? (isZh ? '原色' : 'Orig') : piece.targetHex;
    const labelText = `${piece.icon} ${name} · ${statusStr}`;

    ctx.font = '700 11.5px "SF Mono", ui-monospace, Menlo, monospace';
    const textW = ctx.measureText(labelText).width;
    const pillW = Math.min(182, Math.round(textW + 30));
    const pillH = 26;

    const pillX = isLeft
      ? Math.max(8, Math.min(drawBox.dx - pillW - 10, 16))
      : Math.min(S2_W - pillW - 8, Math.max(drawBox.dx + drawBox.dw + 10, S2_W - pillW - 16));

    piece.tagRect = { x: pillX, y: boxY, w: pillW, h: pillH };

    const lineStartX = isLeft ? pillX + pillW : pillX;
    const lineStartY = boxY + pillH * 0.5;
    const elbowX = isLeft
      ? Math.min(piece.anchorX - 10, drawBox.dx + 8)
      : Math.max(piece.anchorX + 10, drawBox.dx + drawBox.dw - 8);

    // Leader line from margin pill to garment anchor dot
    ctx.beginPath();
    ctx.moveTo(lineStartX, lineStartY);
    ctx.lineTo(elbowX, lineStartY);
    ctx.lineTo(piece.anchorX, piece.anchorY);
    ctx.lineWidth = isAct ? 1.8 : 1.15;
    ctx.strokeStyle = isAct ? '#b85233' : 'rgba(58, 48, 38, 0.58)';
    if (!isAct) ctx.setLineDash([4, 3]);
    else ctx.setLineDash([]);
    ctx.stroke();
    ctx.setLineDash([]);

    // Target dot on the garment fabric
    ctx.beginPath();
    ctx.arc(piece.anchorX, piece.anchorY, isAct ? 5.2 : 4.0, 0, Math.PI * 2);
    ctx.fillStyle = '#fffdf8';
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = '#26201a';
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(piece.anchorX, piece.anchorY, isAct ? 3.0 : 2.2, 0, Math.PI * 2);
    ctx.fillStyle = piece.keepOriginal ? piece.origHex : piece.targetHex;
    ctx.fill();

    // Margin Callout Tag Pill
    ctx.save();
    ctx.shadowColor = 'rgba(38, 32, 26, 0.16)';
    ctx.shadowBlur = 6;
    ctx.shadowOffsetY = 2;
    ctx.fillStyle = isAct ? '#2b241e' : 'rgba(253, 250, 243, 0.96)';
    ctx.beginPath();
    ctx.roundRect(pillX, boxY, pillW, pillH, 4);
    ctx.fill();
    ctx.restore();

    ctx.lineWidth = isAct ? 1.6 : 1.1;
    ctx.strokeStyle = isAct ? '#b85233' : '#26201a';
    ctx.beginPath();
    ctx.roundRect(pillX, boxY, pillW, pillH, 4);
    ctx.stroke();

    // Mini swatch square inside pill
    const swColor = piece.keepOriginal ? piece.origHex : piece.targetHex;
    ctx.fillStyle = swColor;
    ctx.fillRect(pillX + 7, boxY + 6.5, 12, 12);
    ctx.strokeStyle = isAct ? 'rgba(255,255,255,0.8)' : 'rgba(38,32,26,0.7)';
    ctx.lineWidth = 1;
    ctx.strokeRect(pillX + 7, boxY + 6.5, 12, 12);

    // Label text
    ctx.fillStyle = isAct ? '#fdfaf3' : '#26201a';
    ctx.font = '700 11px "SF Mono", ui-monospace, Menlo, monospace';
    ctx.fillText(labelText, pillX + 24, boxY + 16.8, pillW - 30);
  }
  ctx.restore();
}

/**
 * Hit-tests a click at `(bx, by)` in `S2_W × S2_H` board coordinates:
 * 1) First checks margin callout pills (`piece.tagRect`);
 * 2) Next checks pixel masks (`piece.mask[by * S2_W + bx] > 96`).
 */
export function hitTestStage2Piece(pieces, bx, by) {
  for (const p of pieces) {
    if (!p.tagRect) continue;
    const r = p.tagRect;
    if (bx >= r.x && bx <= r.x + r.w && by >= r.y && by <= r.y + r.h) {
      return p;
    }
  }
  const ix = clamp(Math.round(bx), 0, S2_W - 1);
  const iy = clamp(Math.round(by), 0, S2_H - 1);
  const idx = iy * S2_W + ix;
  let bestPiece = null;
  let bestAlpha = 90;
  for (const p of pieces) {
    if (p.isVirtualExpansion || !p.mask) continue;
    if (p.mask[idx] > bestAlpha) {
      bestAlpha = p.mask[idx];
      bestPiece = p;
    }
  }
  return bestPiece;
}
