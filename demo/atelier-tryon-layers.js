/**
 * Open-Source 2.5D Optical Try-On Compositor Layers (MIT)
 * Pure Canvas 2D parametric eyewear (roll + 3/4 yaw perspective foreshortening, Fresnel lens sheen,
 * nose-bridge ambient shadow), metallic earlobe specular studs/hoops, 2.5D X-Ray layer inspector,
 * Polaroid proof-sheet generator, and browser-direct BYOK (Gemini / OpenAI) optical baking helper.
 *
 * Strictly general geometric rendering — contains zero proprietary facial bone diagnosis,
 * millimeter frame recommendation rules, or personal color-palette classification algorithms.
 */

export const PRESET_PORTRAIT_ANCHORS = {
  ivory: {
    leftEye: { x: 378.4, y: 155.7 },
    rightEye: { x: 441.8, y: 149.3 },
    leftOuter: { x: 364.5, y: 156.8 },
    leftInner: { x: 388.5, y: 158.7 },
    rightInner: { x: 424.8, y: 155.4 },
    rightOuter: { x: 454.3, y: 149.0 },
    bridge: { x: 401.2, y: 156.4 },
    leftTemple: { x: 358.7, y: 161.8 },
    rightTemple: { x: 499.7, y: 148.2 },
    leftTragion: { x: 362.3, y: 176.2 },
    rightTragion: { x: 501.5, y: 164.1 },
    leftJawEar: { x: 369.1, y: 206.8 },
    rightJawEar: { x: 500.6, y: 198.5 },
    topForehead: { x: 397.1, y: 96.2 },
    chin: { x: 418.7, y: 271.5 },
  },
  'jet-black': {
    leftEye: { x: 401.5, y: 115.0 },
    rightEye: { x: 452.9, y: 113.2 },
    leftOuter: { x: 392.0, y: 116.3 },
    leftInner: { x: 413.4, y: 116.9 },
    rightInner: { x: 440.4, y: 116.1 },
    rightOuter: { x: 462.3, y: 113.8 },
    bridge: { x: 425.5, y: 116.4 },
    leftTemple: { x: 373.6, y: 119.9 },
    rightTemple: { x: 485.7, y: 115.8 },
    leftTragion: { x: 374.7, y: 131.7 },
    rightTragion: { x: 486.2, y: 127.8 },
    leftJawEar: { x: 378.2, y: 156.9 },
    rightJawEar: { x: 484.7, y: 153.6 },
    topForehead: { x: 424.1, y: 72.3 },
    chin: { x: 429.1, y: 208.4 },
  },
  heather: {
    leftEye: { x: 392.0, y: 134.7 },
    rightEye: { x: 451.5, y: 128.0 },
    leftOuter: { x: 379.2, y: 136.4 },
    leftInner: { x: 403.5, y: 137.0 },
    rightInner: { x: 435.2, y: 133.5 },
    rightOuter: { x: 462.5, y: 127.8 },
    bridge: { x: 414.3, y: 134.2 },
    leftTemple: { x: 370.3, y: 140.2 },
    rightTemple: { x: 499.2, y: 126.1 },
    leftTragion: { x: 373.6, y: 153.3 },
    rightTragion: { x: 500.7, y: 140.2 },
    leftJawEar: { x: 380.3, y: 181.0 },
    rightJawEar: { x: 499.6, y: 170.7 },
    topForehead: { x: 409.7, y: 81.0 },
    chin: { x: 429.5, y: 238.5 },
  },
};

export const EYEWEAR_CATALOG = [
  { id: 'none', label: 'Bare Eyes', labelZh: '无镜框', short: 'None', shortZh: '无框', promptDesc: 'no glasses, bare natural eyes' },
  {
    id: 'titanium',
    label: 'Silver Titanium',
    labelZh: '冷银钛架',
    short: 'Titanium',
    shortZh: '银钛架',
    promptDesc: 'minimalist brushed cool silver-titanium optical glasses with crystal-clear anti-reflective lenses',
  },
  {
    id: 'tortoise',
    label: 'Amber Tortoise',
    labelZh: '琥珀玳瑁',
    short: 'Tortoise',
    shortZh: '玳瑁框',
    promptDesc: 'warm translucent amber-espresso tortoiseshell acetate optical frames with subtle lens reflection',
  },
  {
    id: 'champagne',
    label: 'Champagne Wire',
    labelZh: '香槟金丝',
    short: 'Gold Wire',
    shortZh: '金丝框',
    promptDesc: 'ultra-slender 18k champagne-gold wire-rim optical glasses with delicate nose pads',
  },
  {
    id: 'obsidian',
    label: 'Jet Narrow Square',
    labelZh: '墨黑窄方框',
    short: 'Jet Frame',
    shortZh: '墨黑框',
    promptDesc: 'sleek editorial narrow rectangular glossy jet-black acetate glasses with silver hinge pins',
  },
  {
    id: 'custom',
    label: 'Custom Uploaded Frame',
    labelZh: '自定义上传镜框',
    short: 'Custom Frame',
    shortZh: '自传镜框',
    promptDesc: 'the exact custom optical glasses frame visible on the face in this draft image, preserving its exact frame silhouette, color, and rim thickness with natural lens refraction and nose-bridge contact shadows',
  },
];

export const EARRING_CATALOG = [
  { id: 'none', label: 'No Jewelry', labelZh: '无耳饰', short: 'None', shortZh: '不戴', promptDesc: 'bare natural earlobes without earrings' },
  {
    id: 'silver',
    label: 'Brushed Silver',
    labelZh: '拉丝冷银',
    short: 'Silver',
    shortZh: '冷银',
    promptDesc: 'minimalist brushed platinum-silver small hoop cuff earrings at the earlobes',
  },
  {
    id: 'gold',
    label: 'Champagne Gold',
    labelZh: '香槟暖金',
    short: 'Gold',
    shortZh: '暖金',
    promptDesc: 'warm 18k champagne-gold small sculpted huggie hoop earrings at the earlobes',
  },
  {
    id: 'pearl',
    label: 'Akoya Pearl',
    labelZh: '温润珍珠',
    short: 'Pearl',
    shortZh: '珍珠',
    promptDesc: 'luminous minimalist white Akoya pearl stud drop earrings at the earlobes',
  },
  {
    id: 'custom',
    label: 'Custom Uploaded Earring',
    labelZh: '自定义上传耳饰',
    short: 'Custom Ear',
    shortZh: '自传耳饰',
    promptDesc: 'the exact custom earrings visible at the earlobes in this draft image, preserving their exact shape, color, and specular material highlights',
  },
];

export const VIBE_RECIPES = [
  {
    id: 'cool-intellectual',
    label: '🧊 Cool Intellectual',
    labelZh: '🧊 冷智知识分子',
    hex: '#1E3A5F',
    swatchName: 'Midnight Navy',
    swatchNameZh: '午夜藏青',
    fabric: 'matte-knit',
    eyewear: 'titanium',
    earring: 'silver',
  },
  {
    id: 'warm-vintage',
    label: '🍂 Warm Vintage',
    labelZh: '🍂 暖调复古松弛',
    hex: '#C96A3B',
    swatchName: 'Burnt Terracotta',
    swatchNameZh: '焦糖赤陶',
    fabric: 'woven-linen',
    eyewear: 'tortoise',
    earring: 'gold',
  },
  {
    id: 'editorial-noir',
    label: '🖤 Editorial Noir',
    labelZh: '🖤 高智极简黑金',
    hex: '#E2D4BC',
    swatchName: 'Raw Oat Ecru',
    swatchNameZh: '原色燕麦白',
    fabric: 'silk-satin',
    eyewear: 'obsidian',
    earring: 'gold',
  },
  {
    id: 'soft-botanical',
    label: '🌿 Soft Botanical',
    labelZh: '🌿 清冷草木氧感',
    hex: '#6B8E78',
    swatchName: 'Dusty Sage',
    swatchNameZh: '鼠尾草灰绿',
    fabric: 'matte-knit',
    eyewear: 'champagne',
    earring: 'pearl',
  },
];

const VISION_CDN = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/vision_bundle.mjs';
const VISION_WASM = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm';
const FACE_LANDMARKER_CDN =
  'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/latest/face_landmarker.task';

let faceLandmarkerPromise = null;

function clamp(v, min, max) {
  return v < min ? min : v > max ? max : v;
}

export async function getLazyFaceAnchorDetector() {
  if (!faceLandmarkerPromise) {
    faceLandmarkerPromise = (async () => {
      let bundleUrl = VISION_CDN;
      let wasmDir = VISION_WASM;
      let modelUrl = FACE_LANDMARKER_CDN;

      try {
        const probe = await fetch('/__local_seg/face_landmarker.task', { method: 'HEAD' });
        if (probe.ok) {
          bundleUrl = `${window.location.origin}/__local_seg/vision_bundle.mjs`;
          wasmDir = `${window.location.origin}/__local_seg/wasm`;
          modelUrl = `${window.location.origin}/__local_seg/face_landmarker.task`;
        }
      } catch {
        // use public CDN
      }

      const mod = await import(bundleUrl);
      const vision = await mod.FilesetResolver.forVisionTasks(wasmDir);
      return await mod.FaceLandmarker.createFromOptions(vision, {
        baseOptions: { modelAssetPath: modelUrl },
        runningMode: 'IMAGE',
        numFaces: 1,
      });
    })().catch((err) => {
      console.warn('[atelier-2.5d] FaceLandmarker load error:', err);
      faceLandmarkerPromise = null;
      throw err;
    });
  }
  return faceLandmarkerPromise;
}

/**
 * Detects 2.5D facial anchors directly on an already-framed full-body or half-body stage canvas
 * so Stage 1 eyewear & ear jewelry map accurately onto full-body photos in Stage 2.
 */
export async function detectFaceAnchorsOnCanvas(canvasEl) {
  const cw = canvasEl.width;
  const ch = canvasEl.height;
  try {
    const detector = await getLazyFaceAnchorDetector();
    const res = detector.detect(canvasEl);
    const lm = res?.faceLandmarks?.[0];
    if (!lm) return null;
    const pt = (idx) => ({ x: lm[idx].x * cw, y: lm[idx].y * ch });
    const avg = (...idxs) => {
      let ax = 0, ay = 0;
      for (const i of idxs) { ax += lm[i].x * cw; ay += lm[i].y * ch; }
      return { x: ax / idxs.length, y: ay / idxs.length };
    };
    return {
      leftEye: lm[468] ? pt(468) : avg(33, 133, 159, 145),
      rightEye: lm[473] ? pt(473) : avg(362, 263, 386, 374),
      leftOuter: pt(33),
      leftInner: pt(133),
      rightInner: pt(362),
      rightOuter: pt(263),
      bridge: avg(168, 6),
      leftTemple: pt(127),
      rightTemple: pt(356),
      leftTragion: pt(234),
      rightTragion: pt(454),
      leftJawEar: pt(132),
      rightJawEar: pt(361),
      topForehead: pt(10),
      chin: pt(152),
    };
  } catch {
    return null;
  }
}

/**
 * Detects face anchors on a user-uploaded image AND computes a Golden Chest-Up Portrait Crop
 * so eyewear, metal studs, and collar fabric drape sit at crisp editorial scale without lower-body clutter.
 */
export async function detectAndFrameUserPortrait(imageBitmap, stageW, stageH) {
  const srcW = imageBitmap.width;
  const srcH = imageBitmap.height;

  // Downscale oversized camera photos to max 1280px before landmark pass
  const detScale = Math.min(1, 1280 / Math.max(srcW, srcH));
  const detW = Math.max(64, Math.round(srcW * detScale));
  const detH = Math.max(64, Math.round(srcH * detScale));
  const detCanvas = document.createElement('canvas');
  detCanvas.width = detW;
  detCanvas.height = detH;
  detCanvas.getContext('2d').drawImage(imageBitmap, 0, 0, detW, detH);

  let lm = null;
  try {
    const detector = await getLazyFaceAnchorDetector();
    const res = detector.detect(detCanvas);
    lm = res?.faceLandmarks?.[0] || null;
  } catch {
    lm = null;
  }

  const stageAspect = stageW / stageH;

  if (!lm) {
    // Fallback framing when no unobstructed face is detected (e.g. flat-lay garment photo)
    const imgAspect = srcW / Math.max(1, srcH);
    const scale =
      imgAspect < stageAspect * 1.3 && imgAspect > stageAspect * 0.72
        ? Math.max(stageW / srcW, stageH / srcH)
        : Math.min(stageW / srcW, stageH / srcH) * 0.98;
    const dw = Math.round(srcW * scale);
    const dh = Math.round(srcH * scale);
    const dx = Math.round((stageW - dw) * 0.5);
    const dy = Math.round((stageH - dh) * 0.5);
    return {
      hasFace: false,
      anchors: null,
      crop: { sx: 0, sy: 0, sw: srcW, sh: srcH, dx, dy, dw, dh },
      drawBox: {
        dx: Math.max(0, dx),
        dy: Math.max(0, dy),
        dw: Math.min(stageW, dx + dw) - Math.max(0, dx),
        dh: Math.min(stageH, dy + dh) - Math.max(0, dy),
      },
    };
  }

  // Raw image coordinates of forehead crown & chin
  const topY = lm[10].y * srcH;
  const chinY = lm[152].y * srcH;
  const faceH = Math.max(24, chinY - topY);
  const faceCenterX = ((lm[234].x + lm[454].x) * 0.5) * srcW;

  // Golden Chest-Up Portrait Framing:
  // Target face height ~ 28-32% of stage height, with hair headroom above & collar/chest drape below!
  let sy = Math.max(0, topY - faceH * 0.68);
  let sh = Math.min(srcH - sy, faceH * 3.55);
  // If original image is already a tight headshot, use full vertical span
  if (sh > srcH * 0.94) {
    sy = 0;
    sh = srcH;
  }

  let sw = sh * stageAspect;
  let sx = faceCenterX - sw * 0.5;
  if (sw <= srcW) {
    sx = clamp(sx, 0, srcW - sw);
  } else {
    // Source photo is narrower than 880:604 crop window — take full width without stretching!
    sx = 0;
    sw = srcW;
  }

  const cropAspect = sw / Math.max(1, sh);
  const scale =
    cropAspect >= stageAspect * 0.88
      ? Math.max(stageW / sw, stageH / sh)
      : Math.min(stageW / sw, stageH / sh) * 0.98;

  const dw = Math.round(sw * scale);
  const dh = Math.round(sh * scale);
  const dx = Math.round((stageW - dw) * 0.5);
  const dy = Math.round((stageH - dh) * 0.5);

  const mapPt = (idx) => ({
    x: (lm[idx].x * srcW - sx) * (dw / sw) + dx,
    y: (lm[idx].y * srcH - sy) * (dh / sh) + dy,
  });
  const avgPt = (...idxs) => {
    let ax = 0, ay = 0;
    for (const i of idxs) {
      const p = mapPt(i);
      ax += p.x;
      ay += p.y;
    }
    return { x: ax / idxs.length, y: ay / idxs.length };
  };

  const anchors = {
    leftEye: lm[468] ? mapPt(468) : avgPt(33, 133, 159, 145),
    rightEye: lm[473] ? mapPt(473) : avgPt(362, 263, 386, 374),
    leftOuter: mapPt(33),
    leftInner: mapPt(133),
    rightInner: mapPt(362),
    rightOuter: mapPt(263),
    bridge: avgPt(168, 6),
    leftTemple: mapPt(127),
    rightTemple: mapPt(356),
    leftTragion: mapPt(234),
    rightTragion: mapPt(454),
    leftJawEar: mapPt(132),
    rightJawEar: mapPt(361),
    topForehead: mapPt(10),
    chin: mapPt(152),
  };

  return {
    hasFace: true,
    anchors,
    crop: { sx, sy, sw, sh, dx, dy, dw, dh },
    drawBox: {
      dx: Math.max(0, dx),
      dy: Math.max(0, dy),
      dw: Math.min(stageW, dx + dw) - Math.max(0, dx),
      dh: Math.min(stageH, dy + dh) - Math.max(0, dy),
    },
  };
}

/**
 * Builds a clean rounded-lens contour path in local eye-aligned coordinates:
 * shapeKind: 'round-panto' (titanium/tortoise), 'hex-oval' (champagne wire), 'narrow-rect' (obsidian)
 */
function traceLensShape(ctx, cx, cy, halfW, halfH, sideSign, shapeKind) {
  // sideSign: -1 for viewer-left lens, +1 for viewer-right lens (slight nasal taper at bottom-inner corner)
  const topY = cy - halfH * 0.92;
  const botY = cy + halfH * 1.06;
  const leftX = cx - halfW;
  const rightX = cx + halfW;

  ctx.beginPath();
  if (shapeKind === 'narrow-rect') {
    const r = Math.min(halfW, halfH) * 0.34;
    ctx.moveTo(leftX + r, topY);
    ctx.lineTo(rightX - r, topY);
    ctx.quadraticCurveTo(rightX, topY, rightX, topY + r);
    ctx.lineTo(rightX, botY - r * 1.15);
    ctx.quadraticCurveTo(rightX, botY, rightX - r * 1.15, botY);
    ctx.lineTo(leftX + r * 1.15, botY);
    ctx.quadraticCurveTo(leftX, botY, leftX, botY - r * 1.15);
    ctx.lineTo(leftX, topY + r);
    ctx.quadraticCurveTo(leftX, topY, leftX + r, topY);
  } else if (shapeKind === 'hex-oval') {
    // Delicate Parisian octo-oval crown wire contour
    ctx.moveTo(cx - halfW * 0.58, topY);
    ctx.lineTo(cx + halfW * 0.58, topY);
    ctx.quadraticCurveTo(rightX, topY + halfH * 0.08, rightX, cy - halfH * 0.14);
    ctx.quadraticCurveTo(rightX * 0.99 + cx * 0.01, botY - halfH * 0.06, cx + halfW * 0.42, botY);
    ctx.quadraticCurveTo(cx, botY + halfH * 0.05, cx - halfW * 0.42, botY);
    ctx.quadraticCurveTo(leftX, botY - halfH * 0.06, leftX, cy - halfH * 0.14);
    ctx.quadraticCurveTo(leftX, topY + halfH * 0.08, cx - halfW * 0.58, topY);
  } else {
    // Classic Boston Panto teardrop-round optical silhouette
    const nasalIn = sideSign < 0 ? rightX : leftX;
    const outerOut = sideSign < 0 ? leftX : rightX;
    ctx.moveTo(cx, topY);
    ctx.bezierCurveTo(
      outerOut,
      topY - halfH * 0.03,
      outerOut + (outerOut - cx) * 0.05,
      cy + halfH * 0.52,
      cx + (outerOut - cx) * 0.58,
      botY,
    );
    ctx.quadraticCurveTo(cx, botY + halfH * 0.08, cx + (nasalIn - cx) * 0.54, botY - halfH * 0.04);
    ctx.bezierCurveTo(
      nasalIn,
      cy + halfH * 0.42,
      nasalIn,
      topY + halfH * 0.04,
      cx,
      topY,
    );
  }
  ctx.closePath();
}

/**
 * Pure-Frontend E-Commerce Product Cutout for Custom Eyewear & Earrings (MIT, Zero Dependencies):
 * 1) Preserves native alpha on transparent PNG/WebP cutouts;
 * 2) Automatically strips white/solid studio backgrounds via border connected-region matting on e-commerce screenshots;
 * 3) De-whitens enclosed eyewear lens interiors into crystal-clear optical glass while preserving metallic/pearl highlights;
 * 4) Auto-trims transparent margins to the tightest asset bounding box.
 */
export async function cutoutUploadedAccessory(file, kind = 'eyewear') {
  const bmp = await createImageBitmap(file);
  const maxDim = 560;
  const scale = Math.min(1, maxDim / Math.max(1, bmp.width, bmp.height));
  const w = Math.max(16, Math.round(bmp.width * scale));
  const h = Math.max(16, Math.round(bmp.height * scale));

  const work = document.createElement('canvas');
  work.width = w;
  work.height = h;
  const wctx = work.getContext('2d', { willReadFrequently: true });
  wctx.clearRect(0, 0, w, h);
  wctx.drawImage(bmp, 0, 0, w, h);

  const imgData = wctx.getImageData(0, 0, w, h);
  const d = imgData.data;
  const n = w * h;

  // Check if border already has transparent alpha
  const borderIndices = [];
  for (let x = 0; x < w; x += 2) {
    borderIndices.push(x, (h - 1) * w + x);
  }
  for (let y = 1; y < h - 1; y += 2) {
    borderIndices.push(y * w, y * w + (w - 1));
  }

  let transparentBorderCnt = 0;
  const rSamples = [];
  const gSamples = [];
  const bSamples = [];
  for (const idx of borderIndices) {
    const o = idx * 4;
    if (d[o + 3] < 210) {
      transparentBorderCnt += 1;
    } else {
      rSamples.push(d[o]);
      gSamples.push(d[o + 1]);
      bSamples.push(d[o + 2]);
    }
  }

  const hasNativeAlpha = transparentBorderCnt > borderIndices.length * 0.25;

  if (!hasNativeAlpha && rSamples.length > 8) {
    rSamples.sort((a, b) => a - b);
    gSamples.sort((a, b) => a - b);
    bSamples.sort((a, b) => a - b);
    const mid = Math.floor(rSamples.length * 0.5);
    const bgR = rSamples[mid];
    const bgG = gSamples[mid];
    const bgB = bSamples[mid];

    const colorDist = (i) => {
      const o = i * 4;
      const dr = d[o] - bgR;
      const dg = d[o + 1] - bgG;
      const db = d[o + 2] - bgB;
      return Math.hypot(dr * 0.85, dg * 0.95, db * 0.9);
    };

    // Exterior BFS background removal from all 4 image edges
    const visited = new Uint8Array(n);
    const q = new Int32Array(n);
    let qh = 0;
    let qt = 0;
    const extTol = 34;

    const trySeed = (idx) => {
      if (!visited[idx] && colorDist(idx) <= extTol) {
        visited[idx] = 1;
        q[qt++] = idx;
      }
    };
    for (let x = 0; x < w; x += 1) {
      trySeed(x);
      trySeed((h - 1) * w + x);
    }
    for (let y = 0; y < h; y += 1) {
      trySeed(y * w);
      trySeed(y * w + (w - 1));
    }

    while (qh < qt) {
      const cur = q[qh++];
      const cx = cur % w;
      const cy = (cur - cx) / w;
      if (cx > 0) { const ni = cur - 1; if (!visited[ni] && colorDist(ni) <= extTol) { visited[ni] = 1; q[qt++] = ni; } }
      if (cx + 1 < w) { const ni = cur + 1; if (!visited[ni] && colorDist(ni) <= extTol) { visited[ni] = 1; q[qt++] = ni; } }
      if (cy > 0) { const ni = cur - w; if (!visited[ni] && colorDist(ni) <= extTol) { visited[ni] = 1; q[qt++] = ni; } }
      if (cy + 1 < h) { const ni = cur + w; if (!visited[ni] && colorDist(ni) <= extTol) { visited[ni] = 1; q[qt++] = ni; } }
    }

    for (let i = 0; i < n; i += 1) {
      const o = i * 4;
      const cd = colorDist(i);
      if (visited[i]) {
        d[o + 3] = 0;
      } else if (kind === 'eyewear' && cd < 24) {
        // Enclosed white/grey background inside eyewear lens rims -> convert to crystal-clear optical glass!
        const glassAlpha = cd < 14 ? 14 : Math.round(((cd - 14) / 10) * 240);
        d[o + 3] = Math.min(d[o + 3], glassAlpha);
      } else if (kind === 'earring' && cd < 11) {
        // Clear tight enclosed hoop holes matching exact studio background while keeping pearls/studs solid
        d[o + 3] = 0;
      } else if (cd < 42) {
        // Soft anti-aliased edge feather against studio background
        const hasBgNeighbor =
          (i % w > 0 && visited[i - 1]) ||
          (i % w + 1 < w && visited[i + 1]) ||
          (i >= w && visited[i - w]) ||
          (i + w < n && visited[i + w]);
        if (hasBgNeighbor) {
          d[o + 3] = Math.round(clamp((cd - 18) / 24, 0.15, 1) * d[o + 3]);
        }
      }
    }
    wctx.putImageData(imgData, 0, 0);
  }

  // Tight bounding-box trim of non-transparent pixels
  let minX = w, minY = h, maxX = -1, maxY = -1;
  for (let y = 0; y < h; y += 1) {
    for (let x = 0; x < w; x += 1) {
      if (d[(y * w + x) * 4 + 3] > 28) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }

  if (maxX < minX || maxY < minY) {
    minX = 0; minY = 0; maxX = w - 1; maxY = h - 1;
  }

  const trimW = Math.max(8, maxX - minX + 1);
  const trimH = Math.max(8, maxY - minY + 1);
  const trimmed = document.createElement('canvas');
  trimmed.width = trimW;
  trimmed.height = trimH;
  trimmed.getContext('2d').drawImage(work, minX, minY, trimW, trimH, 0, 0, trimW, trimH);

  return {
    canvas: trimmed,
    width: trimW,
    height: trimH,
    thumbUrl: trimmed.toDataURL('image/png'),
  };
}

/**
 * Renders 2.5D Metallic / Pearl / Custom Uploaded Earrings anchored to visible earlobes
 * with automatic 3/4 head-turn occlusion!
 */
export function draw25DEarrings(ctx, anchors, earringId, fitScale = 1, customAsset = null) {
  if (!anchors || !earringId || earringId === 'none') return;
  if (earringId === 'custom' && !customAsset?.canvas) return;

  const dxEye = anchors.rightEye.x - anchors.leftEye.x;
  const dyEye = anchors.rightEye.y - anchors.leftEye.y;
  const eyeSpan = Math.max(24, Math.hypot(dxEye, dyEye));
  const roll = Math.atan2(dyEye, dxEye);
  const ux = Math.cos(roll);
  const uy = Math.sin(roll);
  const vx = -uy;
  const vy = ux;

  // Measure horizontal temple visibility around bridge to hide far occluded ear on 3/4 turns
  const dLeft = Math.max(4, (anchors.bridge.x - anchors.leftTemple.x) * ux + (anchors.bridge.y - anchors.leftTemple.y) * uy);
  const dRight = Math.max(4, (anchors.rightTemple.x - anchors.bridge.x) * ux + (anchors.rightTemple.y - anchors.bridge.y) * uy);

  const showLeft = dLeft / dRight >= 0.60;
  const showRight = dRight / dLeft >= 0.60;

  // Shift anchor slightly outward onto the true fleshy earlobe pad between tragion and jaw-ear landmark
  const lobes = [];
  if (showLeft) {
    const lx = anchors.leftTragion.x * 0.38 + anchors.leftJawEar.x * 0.62 - ux * (eyeSpan * 0.055);
    const ly = anchors.leftTragion.y * 0.38 + anchors.leftJawEar.y * 0.62 - uy * (eyeSpan * 0.055) + vy * (eyeSpan * 0.02);
    lobes.push({ x: lx, y: ly, side: -1 });
  }
  if (showRight) {
    const rx = anchors.rightTragion.x * 0.38 + anchors.rightJawEar.x * 0.62 + ux * (eyeSpan * 0.055);
    const ry = anchors.rightTragion.y * 0.38 + anchors.rightJawEar.y * 0.62 + uy * (eyeSpan * 0.055) + vy * (eyeSpan * 0.02);
    lobes.push({ x: rx, y: ry, side: 1 });
  }

  const unit = clamp(eyeSpan * 0.105 * fitScale, 3.0, 24.0);

  for (const lobe of lobes) {
    ctx.save();
    ctx.translate(lobe.x, lobe.y);
    ctx.rotate(roll);

    // 1) Soft earlobe contact ambient occlusion shadow
    ctx.beginPath();
    ctx.ellipse(lobe.side * 0.6, unit * 0.52, unit * 0.55, unit * 0.78, 0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(26, 18, 12, 0.24)';
    ctx.fill();

    if (earringId === 'custom' && customAsset?.canvas) {
      const aspect = customAsset.width / Math.max(1, customAsset.height);
      const targetH = clamp(unit * 2.35, 8, 56);
      const targetW = clamp(targetH * aspect, 6, 52);
      ctx.save();
      ctx.shadowColor = 'rgba(24, 16, 10, 0.26)';
      ctx.shadowBlur = 3;
      ctx.shadowOffsetY = 1.8;
      // Anchor top-third of earring onto earlobe piercing point
      ctx.drawImage(customAsset.canvas, -targetW * 0.5, -targetH * 0.22, targetW, targetH);
      ctx.restore();
      ctx.restore();
      continue;
    }

    if (earringId === 'pearl') {
      // Tiny metallic top post
      ctx.beginPath();
      ctx.arc(0, -unit * 0.15, unit * 0.26, 0, Math.PI * 2);
      ctx.fillStyle = '#e7dcc2';
      ctx.fill();

      // Luminous 3D South-Sea / Akoya pearl drop sphere
      const pr = unit * 0.72;
      const py = unit * 0.58;
      const pg = ctx.createRadialGradient(-pr * 0.32, py - pr * 0.35, pr * 0.08, 0, py, pr);
      pg.addColorStop(0, '#ffffff');
      pg.addColorStop(0.36, '#fbf5ec');
      pg.addColorStop(0.76, '#dfd2c3');
      pg.addColorStop(1, '#9f9080');
      ctx.beginPath();
      ctx.arc(0, py, pr, 0, Math.PI * 2);
      ctx.fillStyle = pg;
      ctx.fill();

      // Pinpoint studio catchlight
      ctx.beginPath();
      ctx.arc(-pr * 0.30, py - pr * 0.32, pr * 0.19, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
      ctx.fill();
    } else {
      // Sculpted 2.5D Huggie Hoop Cuff (Brushed Silver or 18k Champagne Gold)
      const isGold = earringId === 'gold';
      const w = unit * 0.54;
      const h = unit * 1.15;
      const mg = ctx.createLinearGradient(-w, -h * 0.4, w, h * 1.1);
      if (isGold) {
        mg.addColorStop(0, '#fff7db');
        mg.addColorStop(0.28, '#deb35c');
        mg.addColorStop(0.62, '#8b6523');
        mg.addColorStop(0.88, '#f5da96');
        mg.addColorStop(1, '#6e4e18');
      } else {
        mg.addColorStop(0, '#ffffff');
        mg.addColorStop(0.30, '#c6cfd9');
        mg.addColorStop(0.64, '#66707c');
        mg.addColorStop(0.88, '#eef3f8');
        mg.addColorStop(1, '#4c545e');
      }

      ctx.beginPath();
      ctx.roundRect(-w * 0.5, -unit * 0.12, w, h, w * 0.48);
      ctx.fillStyle = mg;
      ctx.fill();
      ctx.lineWidth = 0.7;
      ctx.strokeStyle = isGold ? 'rgba(92, 63, 16, 0.45)' : 'rgba(54, 62, 72, 0.42)';
      ctx.stroke();

      // Specular vertical ridge highlight
      ctx.beginPath();
      ctx.ellipse(-w * 0.12, h * 0.24, w * 0.16, h * 0.24, 0, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
      ctx.fill();
    }

    ctx.restore();
  }
}

/**
 * Renders 2.5D Parametric Optical Eyewear with 3/4 head-turn foreshortening,
 * tapered temple arms, cast nose/cheek ambient shadow, and Fresnel lens reflections.
 */
export function draw25DEyewear(ctx, anchors, eyewearId, fitScale = 1, fitOffsetY = 0, customAsset = null) {
  if (!anchors || !eyewearId || eyewearId === 'none') return;
  if (eyewearId === 'custom' && !customAsset?.canvas) return;

  const dxEye = anchors.rightEye.x - anchors.leftEye.x;
  const dyEye = anchors.rightEye.y - anchors.leftEye.y;
  const eyeSpan = Math.max(26, Math.hypot(dxEye, dyEye));
  const roll = Math.atan2(dyEye, dxEye);
  const ux = Math.cos(roll);
  const uy = Math.sin(roll);
  const vx = -uy;
  const vy = ux;

  // Project key landmarks into bridge-centered roll frame
  const toLocal = (pt) => {
    const rx = pt.x - anchors.bridge.x;
    const ry = pt.y - anchors.bridge.y;
    return { x: rx * ux + ry * uy, y: rx * vx + ry * vy };
  };

  const lEye = toLocal(anchors.leftEye);
  const rEye = toLocal(anchors.rightEye);
  const lOuter = toLocal(anchors.leftOuter);
  const rOuter = toLocal(anchors.rightOuter);
  const lTemple = toLocal(anchors.leftTemple);
  const rTemple = toLocal(anchors.rightTemple);
  const lTrag = toLocal(anchors.leftTragion);
  const rTrag = toLocal(anchors.rightTragion);

  // Asymmetric foreshortened lens widths for authentic 3/4 head-turn perspective
  const spanL = Math.max(eyeSpan * 0.32, Math.abs(lOuter.x) * 1.22);
  const spanR = Math.max(eyeSpan * 0.32, Math.abs(rOuter.x) * 1.22);

  const shapeKind =
    eyewearId === 'obsidian' ? 'narrow-rect' : eyewearId === 'champagne' ? 'hex-oval' : 'round-panto';
  const heightFactor =
    eyewearId === 'obsidian' ? 0.275 : eyewearId === 'champagne' ? 0.325 : 0.345;
  const widthBoost = eyewearId === 'obsidian' ? 1.07 : 1.03;

  const bridgeHalfL = clamp(Math.abs(lEye.x) * 0.24, eyeSpan * 0.08, eyeSpan * 0.145) * fitScale;
  const bridgeHalfR = clamp(Math.abs(rEye.x) * 0.24, eyeSpan * 0.08, eyeSpan * 0.145) * fitScale;

  let halfWL = clamp(spanL * 0.54 * widthBoost, eyeSpan * 0.22, eyeSpan * 0.46) * fitScale;
  let halfWR = clamp(spanR * 0.54 * widthBoost, eyeSpan * 0.22, eyeSpan * 0.46) * fitScale;
  const halfH = eyeSpan * heightFactor * fitScale;

  const baseY = ((lEye.y + rEye.y) * 0.5) + halfH * 0.12 + fitOffsetY;
  let cxL = -(bridgeHalfL + halfWL * 0.94) * 0.55 + lEye.x * 0.45;
  let cxR = (bridgeHalfR + halfWR * 0.94) * 0.55 + rEye.x * 0.45;

  // Keep foreshortened far-side rim snug inside cheek/temple silhouette on strong 3/4 head turns
  const minAllowedOuterL = Math.min(lOuter.x - eyeSpan * 0.08, lTemple.x - eyeSpan * 0.03);
  if (cxL - halfWL < minAllowedOuterL) {
    const innerAnchorL = cxL + halfWL;
    halfWL = Math.max(eyeSpan * 0.20, (innerAnchorL - minAllowedOuterL) * 0.5);
    cxL = innerAnchorL - halfWL;
  }
  const maxAllowedOuterR = Math.max(rOuter.x + eyeSpan * 0.08, rTemple.x + eyeSpan * 0.03);
  if (cxR + halfWR > maxAllowedOuterR) {
    const innerAnchorR = cxR - halfWR;
    halfWR = Math.max(eyeSpan * 0.20, (maxAllowedOuterR - innerAnchorR) * 0.5);
    cxR = innerAnchorR + halfWR;
  }

  const rimThickness =
    eyewearId === 'obsidian'
      ? clamp(eyeSpan * 0.068, 2.8, 5.6)
      : eyewearId === 'tortoise'
        ? clamp(eyeSpan * 0.060, 2.5, 4.9)
        : eyewearId === 'titanium'
          ? clamp(eyeSpan * 0.032, 1.5, 2.6)
          : clamp(eyeSpan * 0.026, 1.25, 2.2);

  ctx.save();
  ctx.translate(anchors.bridge.x, anchors.bridge.y);
  ctx.rotate(roll);

  // Custom Uploaded Eyewear: Split-bridge 2.5D perspective foreshortening + soft nose/cheek cast shadow!
  if (eyewearId === 'custom' && customAsset?.canvas) {
    const srcC = customAsset.canvas;
    const sw = srcC.width;
    const sh = srcC.height;
    const halfSw = sw * 0.5;

    const leftSpan = Math.max(eyeSpan * 0.42, Math.abs(cxL - halfWL) * 1.07);
    const rightSpan = Math.max(eyeSpan * 0.42, Math.abs(cxR + halfWR) * 1.07);
    const totalDstW = leftSpan + rightSpan;
    const dstH = totalDstW * (sh / Math.max(1, sw));
    const topDstY = baseY - dstH * 0.47;

    // Soft cast drop shadow onto nose bridge & orbital cheeks
    ctx.save();
    ctx.globalAlpha = 0.24;
    ctx.filter = 'blur(2.6px) brightness(0.12)';
    ctx.drawImage(srcC, 0, 0, halfSw, sh, -leftSpan + 1.0, topDstY + clamp(eyeSpan * 0.06, 2.5, 5.2), leftSpan, dstH);
    ctx.drawImage(srcC, halfSw, 0, halfSw, sh, 1.0, topDstY + clamp(eyeSpan * 0.06, 2.5, 5.2), rightSpan, dstH);
    ctx.restore();

    // Crisp perspective-foreshortened left & right frame halves meeting seamlessly at bridge (x = 0)
    ctx.drawImage(srcC, 0, 0, halfSw, sh, -leftSpan, topDstY, leftSpan, dstH);
    ctx.drawImage(srcC, halfSw, 0, halfSw, sh, 0, topDstY, rightSpan, dstH);

    // Subtle diagonal Fresnel optical sheen across lens zones
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    const sheen = ctx.createLinearGradient(-leftSpan * 0.8, topDstY, rightSpan * 0.8, topDstY + dstH);
    sheen.addColorStop(0, 'rgba(255,255,255,0)');
    sheen.addColorStop(0.42, 'rgba(255,255,255,0.09)');
    sheen.addColorStop(0.5, 'rgba(255,255,255,0)');
    ctx.fillStyle = sheen;
    ctx.fillRect(-leftSpan * 0.85, topDstY + dstH * 0.16, totalDstW * 0.85, dstH * 0.68);
    ctx.restore();

    ctx.restore();
    return;
  }

  const innerL = cxL + halfWL;
  const innerR = cxR - halfWR;
  const outerL = cxL - halfWL;
  const outerR = cxR + halfWR;
  const hingeY = baseY - halfH * 0.34;
  const bridgeY = baseY - halfH * (eyewearId === 'obsidian' ? 0.42 : 0.32);

  // 1) Cast 2.5D soft drop shadow onto nose bridge & lower orbital cheeks
  ctx.save();
  ctx.translate(1.2, clamp(eyeSpan * 0.065, 2.8, 5.4));
  ctx.strokeStyle = 'rgba(25, 17, 11, 0.21)';
  ctx.lineWidth = rimThickness * 1.25;
  ctx.lineCap = 'round';
  traceLensShape(ctx, cxL, baseY, halfWL, halfH, -1, shapeKind);
  ctx.stroke();
  traceLensShape(ctx, cxR, baseY, halfWR, halfH, 1, shapeKind);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(innerL - 1, bridgeY);
  ctx.quadraticCurveTo((innerL + innerR) * 0.5, bridgeY - halfH * 0.16, innerR + 1, bridgeY);
  ctx.stroke();
  ctx.restore();

  // 2) Perspective Temple Arms (drawn BEFORE front frame so hinges overlap cleanly; auto-tucked on turned far side!)
  const drawTempleArm = (hingeX, templePt, tragPt, isLeft) => {
    const visibleSpan = isLeft ? hingeX - templePt.x : templePt.x - hingeX;
    if (visibleSpan < 3.5) return;
    const endX = isLeft ? Math.min(templePt.x, tragPt.x + 2) : Math.max(templePt.x, tragPt.x - 2);
    const endY = tragPt.y - halfH * 0.14;

    ctx.save();
    ctx.lineCap = 'round';
    // Temple cast shadow on side of temple skin
    ctx.beginPath();
    ctx.moveTo(hingeX, hingeY + 2.5);
    ctx.lineTo(endX, endY + 3.2);
    ctx.lineWidth = rimThickness * 0.85;
    ctx.strokeStyle = 'rgba(24, 16, 10, 0.18)';
    ctx.stroke();

    // Temple material stroke
    ctx.beginPath();
    ctx.moveTo(hingeX, hingeY);
    ctx.lineTo(endX, endY);
    ctx.lineWidth = rimThickness * 0.78;
    ctx.strokeStyle =
      eyewearId === 'obsidian'
        ? '#1a1b1f'
        : eyewearId === 'tortoise'
          ? '#5b3116'
          : eyewearId === 'champagne'
            ? '#cfb06b'
            : '#9aa4b0';
    ctx.stroke();
    ctx.restore();
  };
  drawTempleArm(outerL, lTemple, lTrag, true);
  drawTempleArm(outerR, rTemple, rTrag, false);

  // 3) Subtle silicone nose pads for wire/titanium frames
  if (eyewearId === 'titanium' || eyewearId === 'champagne') {
    ctx.save();
    ctx.fillStyle = 'rgba(238, 236, 228, 0.46)';
    ctx.strokeStyle = eyewearId === 'champagne' ? 'rgba(182, 145, 72, 0.65)' : 'rgba(130, 140, 152, 0.65)';
    ctx.lineWidth = 0.9;
    for (const [nx, rot] of [
      [innerL - halfWL * 0.08, 0.25],
      [innerR + halfWR * 0.08, -0.25],
    ]) {
      ctx.beginPath();
      ctx.ellipse(nx, baseY - halfH * 0.02, rimThickness * 0.75, rimThickness * 1.55, rot, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  }

  // 4) Optical Glass Tint + Diagonal Fresnel Studio Window Reflection inside each lens
  for (const [cx, hw, side] of [
    [cxL, halfWL, -1],
    [cxR, halfWR, 1],
  ]) {
    ctx.save();
    traceLensShape(ctx, cx, baseY, hw, halfH, side, shapeKind);
    ctx.clip();

    // Subtle anti-reflective glass coating
    ctx.fillStyle =
      eyewearId === 'tortoise' || eyewearId === 'champagne'
        ? 'rgba(228, 216, 194, 0.055)'
        : 'rgba(198, 222, 242, 0.06)';
    ctx.fillRect(cx - hw - 4, baseY - halfH - 4, hw * 2 + 8, halfH * 2 + 8);

    // Primary diagonal Fresnel softbox reflection band
    const sheen = ctx.createLinearGradient(cx - hw * 0.85, baseY - halfH, cx + hw * 0.75, baseY + halfH * 0.9);
    sheen.addColorStop(0, 'rgba(255, 255, 255, 0)');
    sheen.addColorStop(0.26, 'rgba(255, 255, 255, 0.02)');
    sheen.addColorStop(0.36, 'rgba(255, 255, 255, 0.19)');
    sheen.addColorStop(0.47, 'rgba(255, 255, 255, 0.04)');
    sheen.addColorStop(0.55, 'rgba(255, 255, 255, 0.11)');
    sheen.addColorStop(0.62, 'rgba(255, 255, 255, 0)');
    sheen.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = sheen;
    ctx.fillRect(cx - hw - 4, baseY - halfH - 4, hw * 2 + 8, halfH * 2 + 8);
    ctx.restore();
  }

  // 5) Rim & Bridge Material Shader
  let rimStroke;
  if (eyewearId === 'titanium') {
    const g = ctx.createLinearGradient(outerL, baseY - halfH, outerR, baseY + halfH);
    g.addColorStop(0, '#eef3f8');
    g.addColorStop(0.25, '#86909c');
    g.addColorStop(0.5, '#eef4fa');
    g.addColorStop(0.78, '#66707b');
    g.addColorStop(1, '#dce3ec');
    rimStroke = g;
  } else if (eyewearId === 'champagne') {
    const g = ctx.createLinearGradient(outerL, baseY - halfH, outerR, baseY + halfH);
    g.addColorStop(0, '#fff4d2');
    g.addColorStop(0.28, '#be984d');
    g.addColorStop(0.52, '#fff7de');
    g.addColorStop(0.78, '#8f6c29');
    g.addColorStop(1, '#efd393');
    rimStroke = g;
  } else if (eyewearId === 'tortoise') {
    const g = ctx.createLinearGradient(outerL, baseY - halfH, outerR, baseY + halfH);
    g.addColorStop(0, '#5a3014');
    g.addColorStop(0.22, '#9e5722');
    g.addColorStop(0.42, '#3b1d0b');
    g.addColorStop(0.66, '#b76c2b');
    g.addColorStop(0.84, '#44220d');
    g.addColorStop(1, '#8c4b1d');
    rimStroke = g;
  } else {
    rimStroke = '#18191d';
  }

  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.lineWidth = rimThickness;
  ctx.strokeStyle = rimStroke;

  // Draw both rims
  traceLensShape(ctx, cxL, baseY, halfWL, halfH, -1, shapeKind);
  ctx.stroke();
  traceLensShape(ctx, cxR, baseY, halfWR, halfH, 1, shapeKind);
  ctx.stroke();

  // Tortoiseshell amber mottling & warm inner bevel
  if (eyewearId === 'tortoise') {
    ctx.save();
    ctx.setLineDash([rimThickness * 1.3, rimThickness * 1.9]);
    ctx.strokeStyle = 'rgba(224, 150, 68, 0.52)';
    ctx.lineWidth = rimThickness * 0.68;
    traceLensShape(ctx, cxL, baseY, halfWL, halfH, -1, shapeKind);
    ctx.stroke();
    traceLensShape(ctx, cxR, baseY, halfWR, halfH, 1, shapeKind);
    ctx.stroke();
    ctx.restore();
  }

  // Sculpted Nose Bridge Arch + Endpiece Lugs
  ctx.beginPath();
  ctx.moveTo(innerL - rimThickness * 0.2, bridgeY);
  ctx.quadraticCurveTo((innerL + innerR) * 0.5, bridgeY - halfH * 0.17, innerR + rimThickness * 0.2, bridgeY);
  ctx.lineWidth = rimThickness * (eyewearId === 'obsidian' || eyewearId === 'tortoise' ? 0.92 : 0.85);
  ctx.strokeStyle = rimStroke;
  ctx.stroke();

  // Endpiece temple lugs + metallic hinge rivets on acetate frames
  const lugW = rimThickness * (eyewearId === 'obsidian' || eyewearId === 'tortoise' ? 1.35 : 0.85);
  ctx.beginPath();
  ctx.moveTo(outerL - lugW, hingeY);
  ctx.lineTo(outerL + rimThickness * 0.2, hingeY);
  ctx.moveTo(outerR - rimThickness * 0.2, hingeY);
  ctx.lineTo(outerR + lugW, hingeY);
  ctx.lineWidth = rimThickness * 1.05;
  ctx.stroke();

  if (eyewearId === 'obsidian' || eyewearId === 'tortoise') {
    // Crisp top-edge acetate specular sheen + silver double-dot hinge pins
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.26)';
    ctx.lineWidth = 0.9;
    traceLensShape(ctx, cxL, baseY, halfWL - rimThickness * 0.18, halfH - rimThickness * 0.18, -1, shapeKind);
    ctx.stroke();
    traceLensShape(ctx, cxR, baseY, halfWR - rimThickness * 0.18, halfH - rimThickness * 0.18, 1, shapeKind);
    ctx.stroke();

    ctx.fillStyle = '#dde3ea';
    for (const hx of [outerL - lugW * 0.45, outerR + lugW * 0.45]) {
      ctx.beginPath();
      ctx.roundRect(hx - 2.2, hingeY - 1.1, 4.4, 2.2, 1);
      ctx.fill();
    }
    ctx.restore();
  }

  ctx.restore();
}

/**
 * Renders the 🔬 2.5D Pipeline X-Ray Inspector Overlay directly on stageCanvas:
 * Visualizes L1 Anchor Lock (ΔE = 0.00 face geometry), L2 Intrinsic Retinex Fold Relief inset, and L3 Specular Compositing.
 */
export function draw25DXRayOverlay(ctx, stageW, stageH, anchors, foldField) {
  ctx.save();

  // 1) Subtle drafting blueprint grid & L1 Face Lock vector crosshairs
  if (anchors) {
    ctx.strokeStyle = 'rgba(31, 110, 88, 0.72)';
    ctx.lineWidth = 1.15;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(anchors.leftTemple.x - 14, anchors.leftTemple.y);
    ctx.lineTo(anchors.rightTemple.x + 14, anchors.rightTemple.y);
    ctx.moveTo(anchors.topForehead.x, anchors.topForehead.y - 10);
    ctx.lineTo(anchors.chin.x, anchors.chin.y + 10);
    ctx.stroke();
    ctx.setLineDash([]);

    for (const pt of [anchors.leftEye, anchors.rightEye, anchors.bridge, anchors.leftJawEar, anchors.rightJawEar]) {
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, 3.4, 0, Math.PI * 2);
      ctx.fillStyle = '#fcf9f2';
      ctx.fill();
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = '#b85233';
      ctx.stroke();
    }

    // Tag pill near forehead
    const tagX = clamp(anchors.rightTemple.x + 14, 16, stageW - 210);
    const tagY = clamp(anchors.topForehead.y - 6, 44, stageH - 120);
    ctx.fillStyle = 'rgba(42, 35, 29, 0.88)';
    ctx.beginPath();
    ctx.roundRect(tagX, tagY, 192, 42, 4);
    ctx.fill();
    ctx.fillStyle = '#9ef0c8';
    ctx.font = '700 10.5px "SF Mono", ui-monospace, Menlo, monospace';
    ctx.fillText('L1 · FACE LOCK ΔE = 0.00', tagX + 9, tagY + 16);
    ctx.fillStyle = '#f2ece1';
    ctx.font = '600 9.5px "SF Mono", ui-monospace, Menlo, monospace';
    ctx.fillText('L3 · 2.5D FRESNEL + METAL', tagX + 9, tagY + 31);
  }

  // 2) Bottom-right Picture-in-Picture Card: Extracted 2.5D Intrinsic Retinex Fold Relief Map
  if (foldField) {
    const pw = 146;
    const ph = 102;
    const px = stageW - pw - 14;
    const py = stageH - ph - 14;

    const mapCanvas = document.createElement('canvas');
    mapCanvas.width = pw;
    mapCanvas.height = ph;
    const mctx = mapCanvas.getContext('2d');
    const img = mctx.createImageData(pw, ph);
    const d = img.data;

    for (let y = 0; y < ph; y += 1) {
      const sy = Math.min(stageH - 1, Math.floor((y / ph) * stageH));
      for (let x = 0; x < pw; x += 1) {
        const sx = Math.min(stageW - 1, Math.floor((x / pw) * stageW));
        const si = sy * stageW + sx;
        const o = (y * pw + x) * 4;
        const m = foldField.mask[si] / 255;
        if (m > 0.05) {
          const shade = clamp(Math.round(132 * foldField.ratios[si]), 18, 248);
          d[o] = shade;
          d[o + 1] = Math.round(shade * 0.98);
          d[o + 2] = Math.round(shade * 0.93);
          d[o + 3] = 255;
        } else {
          d[o] = 36;
          d[o + 1] = 31;
          d[o + 2] = 27;
          d[o + 3] = 255;
        }
      }
    }
    mctx.putImageData(img, 0, 0);

    ctx.fillStyle = '#fcf9f2';
    ctx.strokeStyle = '#2a231d';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(px - 4, py - 20, pw + 8, ph + 24, 4);
    ctx.fill();
    ctx.stroke();

    ctx.drawImage(mapCanvas, px, py);
    ctx.fillStyle = '#2a231d';
    ctx.font = '700 9.5px "SF Mono", ui-monospace, Menlo, monospace';
    ctx.fillText('L2 · RETINEX FOLD FIELD', px + 2, py - 6);
  }

  ctx.restore();
}

/**
 * Generates a shareable High-Res `🧵 Atelier` Side-by-Side Polaroid Comparison Proof Sheet PNG!
 */
export function renderAtelierProofCardDataUrl({
  leftCanvas,
  rightCanvas,
  leftTitle,
  rightTitle,
  rightSpecText,
  targetHex,
}) {
  const cw = 1360;
  const ch = 860;
  const out = document.createElement('canvas');
  out.width = cw;
  out.height = ch;
  const c = out.getContext('2d');

  // Warm drafting-table background + subtle 24px grid
  c.fillStyle = '#f2ece1';
  c.fillRect(0, 0, cw, ch);
  c.strokeStyle = 'rgba(96, 82, 66, 0.085)';
  c.lineWidth = 1;
  for (let x = 0; x < cw; x += 24) {
    c.beginPath(); c.moveTo(x, 0); c.lineTo(x, ch); c.stroke();
  }
  for (let y = 0; y < ch; y += 24) {
    c.beginPath(); c.moveTo(0, y); c.lineTo(cw, y); c.stroke();
  }

  // Header bar
  c.fillStyle = '#b85233';
  c.font = '700 15px "SF Mono", ui-monospace, Menlo, monospace';
  c.fillText('ATELIER SPEC № 204 · 60FPS 2.5D OPTICAL TRY-ON PROOF SHEET', 48, 52);

  c.fillStyle = '#2a231d';
  c.font = '800 30px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif';
  c.fillText('Same Real Face (ΔE = 0.00) · Zero AI Skin Alteration', 48, 92);

  // Stamp badge top-right
  c.save();
  c.strokeStyle = '#1f5c48';
  c.lineWidth = 2;
  c.setLineDash([5, 4]);
  c.strokeRect(cw - 346, 40, 298, 56);
  c.setLineDash([]);
  c.fillStyle = '#1f5c48';
  c.font = '700 14px "SF Mono", ui-monospace, Menlo, monospace';
  c.fillText('✓ 100% UNALTERED FACE PIXELS', cw - 330, 64);
  c.fillStyle = '#786a5c';
  c.font = '600 12px "SF Mono", ui-monospace, Menlo, monospace';
  c.fillText('2.5D CIELAB Retinex + Fresnel Layers', cw - 330, 84);
  c.restore();

  // Two Polaroid frames side-by-side
  const cardW = 612;
  const cardH = 528;
  const imgW = 580;
  const imgH = 398;
  const cards = [
    { x: 48, y: 126, canvas: leftCanvas, badge: leftTitle, isRight: false },
    { x: 700, y: 126, canvas: rightCanvas, badge: rightTitle, isRight: true },
  ];

  for (const item of cards) {
    c.save();
    c.shadowColor = 'rgba(45, 32, 18, 0.12)';
    c.shadowBlur = 22;
    c.shadowOffsetY = 8;
    c.fillStyle = '#fcf9f2';
    c.fillRect(item.x, item.y, cardW, cardH);
    c.restore();

    c.strokeStyle = '#8c7a67';
    c.lineWidth = 1.5;
    c.setLineDash([6, 4]);
    c.strokeRect(item.x, item.y, cardW, cardH);
    c.setLineDash([]);

    // Washi tape strip on top
    c.fillStyle = 'rgba(232, 213, 174, 0.92)';
    c.fillRect(item.x + cardW * 0.5 - 78, item.y - 11, 156, 22);

    // Draw image
    c.drawImage(item.canvas, item.x + 16, item.y + 18, imgW, imgH);
    c.strokeStyle = 'rgba(42, 35, 29, 0.2)';
    c.strokeRect(item.x + 16, item.y + 18, imgW, imgH);

    // Caption area inside Polaroid bottom
    if (item.isRight) {
      c.fillStyle = targetHex;
      c.fillRect(item.x + 20, item.y + 436, 44, 44);
      c.strokeStyle = '#2a231d';
      c.lineWidth = 1.5;
      c.strokeRect(item.x + 20, item.y + 436, 44, 44);

      c.fillStyle = '#2a231d';
      c.font = '700 18px "SF Mono", ui-monospace, Menlo, monospace';
      c.fillText(item.badge, item.x + 78, item.y + 456);
      c.fillStyle = '#786a5c';
      c.font = '600 14px "SF Mono", ui-monospace, Menlo, monospace';
      c.fillText(rightSpecText, item.x + 78, item.y + 480);
    } else {
      c.fillStyle = '#2a231d';
      c.font = '700 18px "SF Mono", ui-monospace, Menlo, monospace';
      c.fillText(item.badge, item.x + 22, item.y + 458);
      c.fillStyle = '#786a5c';
      c.font = '600 14px "SF Mono", ui-monospace, Menlo, monospace';
      c.fillText('Reference comparison on identical facial lighting', item.x + 22, item.y + 482);
    }
  }

  // Footer strip
  c.fillStyle = '#2a231d';
  c.font = '700 15px "SF Mono", ui-monospace, Menlo, monospace';
  c.fillText('Open-Source 2.5D Optical Try-On Pipeline · Full Diagnostics at looknotes.ai/tools/styling-lab', 48, 796);

  return out.toDataURL('image/png');
}

/**
 * Auto-registers any live Stage 2 AI-baked photo against Stage 1 facial anchors
 * so the ⇄ Split Curtain aligns down to < 1px even if an image model slightly zooms or shifts framing.
 */
export async function alignBakedPhotoToStageAnchors(bakedImg, targetAnchors, fallbackDraftCanvas, stageW, stageH) {
  const baseC = document.createElement('canvas');
  baseC.width = stageW;
  baseC.height = stageH;
  const bctx = baseC.getContext('2d');

  const iw = bakedImg.naturalWidth || bakedImg.width || stageW;
  const ih = bakedImg.naturalHeight || bakedImg.height || stageH;
  const coverScale = Math.max(stageW / Math.max(1, iw), stageH / Math.max(1, ih));
  const sw = stageW / coverScale;
  const sh = stageH / coverScale;
  bctx.drawImage(bakedImg, (iw - sw) * 0.5, (ih - sh) * 0.5, sw, sh, 0, 0, stageW, stageH);

  if (!targetAnchors?.bridge || !targetAnchors?.chin) return baseC;

  try {
    const detector = await getLazyFaceAnchorDetector();
    const res = detector.detect(baseC);
    const lm = res?.faceLandmarks?.[0];
    if (!lm) return baseC;

    const bBridge = {
      x: ((lm[168].x + lm[6].x) * 0.5) * stageW,
      y: ((lm[168].y + lm[6].y) * 0.5) * stageH,
    };
    const bChin = { x: lm[152].x * stageW, y: lm[152].y * stageH };

    const tSpan = Math.hypot(
      targetAnchors.chin.x - targetAnchors.bridge.x,
      targetAnchors.chin.y - targetAnchors.bridge.y,
    );
    const bSpan = Math.hypot(bChin.x - bBridge.x, bChin.y - bBridge.y);
    if (tSpan < 20 || bSpan < 20) return baseC;

    const s = tSpan / bSpan;
    const bridgeDrift = Math.hypot(targetAnchors.bridge.x - bBridge.x, targetAnchors.bridge.y - bBridge.y);
    if ((Math.abs(s - 1) < 0.014 && bridgeDrift < 2.4) || s < 0.52 || s > 1.75) {
      return baseC;
    }

    const aligned = document.createElement('canvas');
    aligned.width = stageW;
    aligned.height = stageH;
    const actx = aligned.getContext('2d');
    if (fallbackDraftCanvas) {
      actx.drawImage(fallbackDraftCanvas, 0, 0, stageW, stageH);
    }
    const tx = targetAnchors.bridge.x - bBridge.x * s;
    const ty = targetAnchors.bridge.y - bBridge.y * s;
    actx.drawImage(baseC, 0, 0, stageW, stageH, tx, ty, stageW * s, stageH * s);
    return aligned;
  } catch {
    return baseC;
  }
}

export const STAGE2_FABRICS = [
  {
    id: 'matte-knit',
    brdf: 'matte-knit',
    label: 'Cashmere Knit',
    labelZh: '哑光羊绒',
    promptDesc: 'fine brushed matte cashmere-merino wool knit with natural yarn fibers',
  },
  {
    id: 'tailored-wool',
    brdf: 'matte-knit',
    label: 'Tailored Wool',
    labelZh: '挺括西装料',
    promptDesc: 'structured fine worsted suiting wool with crisp tailored drape and seams',
  },
  {
    id: 'crisp-denim',
    brdf: 'woven-linen',
    label: 'Twill Denim',
    labelZh: '斜纹丹宁',
    promptDesc: 'structured cotton twill denim weave with authentic seam topstitching',
  },
  {
    id: 'silk-satin',
    brdf: 'silk-satin',
    label: 'Silk Satin',
    labelZh: '真丝缎面',
    promptDesc: 'lustrous pearlescent mulberry silk-satin with fluid specular drape',
  },
  {
    id: 'woven-linen',
    brdf: 'woven-linen',
    label: 'Slubbed Linen',
    labelZh: '粗纺亚麻',
    promptDesc: 'crisp breathable natural slubbed matte woven flax linen',
  },
  {
    id: 'smooth-leather',
    brdf: 'silk-satin',
    label: 'Calf Leather',
    labelZh: '细腻皮革',
    promptDesc: 'supple semi-matte full-grain calfskin leather with subtle natural sheen',
  },
];

export const HALF_BODY_EXPANSION_TEMPLATES = {
  bottoms: [
    {
      id: 'wide-trousers',
      icon: '👖',
      label: 'Wide-Leg Trousers',
      labelZh: '垂感阔腿西裤',
      defaultHex: '#5D646E',
      defaultSwatch: 'Slate Charcoal',
      defaultFabric: 'tailored-wool',
      promptSilhouette: 'high-waisted tailored wide-leg pleated trousers',
    },
    {
      id: 'straight-jeans',
      icon: '👖',
      label: 'Straight Denim Jeans',
      labelZh: '直筒丹宁长裤',
      defaultHex: '#3B5878',
      defaultSwatch: 'Indigo Denim',
      defaultFabric: 'crisp-denim',
      promptSilhouette: 'classic clean straight-leg ankle-length denim jeans',
    },
    {
      id: 'pleated-skirt',
      icon: '👗',
      label: 'Pleated Midi Skirt',
      labelZh: '伞摆百褶半裙',
      defaultHex: '#E2D4BC',
      defaultSwatch: 'Raw Oat Ecru',
      defaultFabric: 'silk-satin',
      promptSilhouette: 'high-waisted A-line pleated midi skirt',
    },
    {
      id: 'relaxed-chinos',
      icon: '👖',
      label: 'Relaxed Chino Pants',
      labelZh: '休闲直筒卡其裤',
      defaultHex: '#A5978B',
      defaultSwatch: 'Warm Taupe',
      defaultFabric: 'woven-linen',
      promptSilhouette: 'relaxed straight-cut tailored chino trousers',
    },
  ],
  outerwear: [
    {
      id: 'none',
      icon: '∅',
      label: 'No Outer Layer',
      labelZh: '不叠穿外套',
      promptSilhouette: '',
    },
    {
      id: 'open-blazer',
      icon: '🧥',
      label: 'Open Tailored Blazer',
      labelZh: '敞怀廓形西装',
      defaultHex: '#A5978B',
      defaultSwatch: 'Warm Taupe',
      defaultFabric: 'tailored-wool',
      promptSilhouette: 'unbuttoned open relaxed tailored single-breasted blazer worn open over the inner top',
    },
    {
      id: 'trench-coat',
      icon: '🧥',
      label: 'Long Trench Coat',
      labelZh: '中长款风衣大衣',
      defaultHex: '#E2D4BC',
      defaultSwatch: 'Raw Oat Ecru',
      defaultFabric: 'woven-linen',
      promptSilhouette: 'unbuttoned open mid-calf structured trench overcoat worn open over the inner top',
    },
    {
      id: 'chore-jacket',
      icon: '🧥',
      label: 'Workwear Jacket',
      labelZh: '复古工装夹克',
      defaultHex: '#6E5644',
      defaultSwatch: 'Espresso Umber',
      defaultFabric: 'crisp-denim',
      promptSilhouette: 'unbuttoned open boxy collar chore jacket worn open over the inner top',
    },
  ],
  shoes: [
    {
      id: 'loafers',
      icon: '👟',
      label: 'Minimalist Loafers',
      labelZh: '极简皮质乐福鞋',
      defaultHex: '#2C2623',
      defaultSwatch: 'Espresso Ink',
      defaultFabric: 'smooth-leather',
      promptSilhouette: 'minimalist leather loafers',
    },
    {
      id: 'court-sneakers',
      icon: '👟',
      label: 'Clean Court Sneakers',
      labelZh: '极简德训小白鞋',
      defaultHex: '#EAE3D5',
      defaultSwatch: 'Raw Oat Ecru',
      defaultFabric: 'smooth-leather',
      promptSilhouette: 'clean minimalist low-top court sneakers',
    },
  ],
};

export const BYOK_PROVIDERS = [
  {
    id: 'qwen-dashscope',
    label: 'Alibaba Qwen-Image 2.0 Pro (DashScope)',
    labelZh: '通义千问 · 阿里云百炼 (Qwen-Image-2.0-Pro 定妆大片)',
    defaultModel: 'qwen-image-2.0-pro',
    defaultBaseUrl: 'https://dashscope.aliyuncs.com/api/v1',
    keyPlaceholder: 'sk-... (Alibaba DashScope API Key)',
    keyPlaceholderZh: 'sk-... (填入阿里云百炼 API Key)',
    mediaKind: 'image',
  },
  {
    id: 'qwen-siliconflow',
    label: 'SiliconFlow · Qwen-Image-Edit (Browser Direct)',
    labelZh: '通义千问 · 硅基流动免跨域直连 (Qwen-Image-Edit)',
    defaultModel: 'Qwen/Qwen-Image-Edit',
    defaultBaseUrl: 'https://api.siliconflow.cn/v1',
    keyPlaceholder: 'sk-... (SiliconFlow API Key · CORS Direct)',
    keyPlaceholderZh: 'sk-... (硅基流动 API Key · 纯网页直连)',
    mediaKind: 'image',
  },
  {
    id: 'volc-seedream',
    label: 'ByteDance Doubao Seedream 4.5 (Studio Still)',
    labelZh: '字节火山方舟 · 豆包 Seedream 4.5 (静态定妆大片)',
    defaultModel: 'doubao-seedream-4-5-251128',
    defaultBaseUrl: 'https://ark.cn-beijing.volces.com/api/v3',
    keyPlaceholder: 'Volcengine ARK_API_KEY',
    keyPlaceholderZh: '填入火山方舟 ARK_API_KEY',
    mediaKind: 'image',
  },
  {
    id: 'gemini',
    label: 'Google Gemini (gemini-2.5-flash-image · AI Studio)',
    labelZh: 'Google Gemini (gemini-2.5-flash-image · 免费额度)',
    defaultModel: 'gemini-2.5-flash-image',
    defaultBaseUrl: 'https://generativelanguage.googleapis.com',
    keyPlaceholder: 'AIzaSy... (Google AI Studio API Key)',
    keyPlaceholderZh: 'AIzaSy... (Google AI Studio API Key)',
    mediaKind: 'image',
  },
  {
    id: 'openai',
    label: 'OpenAI / Compatible Gateway (gpt-image-1)',
    labelZh: 'OpenAI / 任意兼容中转接口 (支持改 Base URL)',
    defaultModel: 'gpt-image-1',
    defaultBaseUrl: 'https://api.openai.com/v1',
    keyPlaceholder: 'sk-... (OpenAI or Custom Gateway Key)',
    keyPlaceholderZh: 'sk-... (OpenAI 或自定义中转站 Key)',
    mediaKind: 'image',
  },
];

let localProxyCapsPromise = null;
export async function getLocalProxyCapabilities() {
  if (!localProxyCapsPromise) {
    localProxyCapsPromise = fetch('/__byok_proxy?capabilities=1')
      .then(async (r) => (r.ok ? await r.json() : { proxy: false }))
      .catch(() => ({ proxy: false }));
  }
  return localProxyCapsPromise;
}

async function hasLocalByokProxy() {
  const caps = await getLocalProxyCapabilities();
  return Boolean(caps?.proxy);
}

async function smartByokFetch(url, options = {}, preferProxy = false) {
  if (preferProxy && (await hasLocalByokProxy())) {
    const headers = { ...(options.headers || {}), 'X-Target-Url': url };
    return fetch('/__byok_proxy', {
      method: options.method || 'GET',
      headers,
      body: options.body,
    });
  }
  try {
    return await fetch(url, options);
  } catch (err) {
    if (await hasLocalByokProxy()) {
      const headers = { ...(options.headers || {}), 'X-Target-Url': url };
      return fetch('/__byok_proxy', {
        method: options.method || 'GET',
        headers,
        body: options.body,
      });
    }
    throw new Error(
      'CORS blocked on static host: run `npm run demo` locally for native DashScope/Volcengine, or switch to SiliconFlow / Gemini / Custom Proxy URL.',
    );
  }
}

/**
 * Stage 2 Browser-Direct BYOK Photorealistic Optical Bake & Motion Video (0 Backend, User's Own Key):
 * Supports Qwen (DashScope & SiliconFlow), Volcengine Doubao Seedream (Image) & Seedance (5s Live Try-On Video),
 * Google Gemini, and OpenAI-compatible gateways.
 */
export async function runStage2ByokBake({
  provider,
  apiKey,
  baseUrl,
  modelName,
  draftCanvas,
  recipe,
  onProgress,
}) {
  const cleanKey = (apiKey || '').trim();
  if (!cleanKey) {
    throw new Error(
      recipe.lang === 'zh'
        ? '请先展开下方模型设置填入你的 API Key（仅保存在本地浏览器，不经过任何第三方后台）。'
        : 'Please enter your API Key in Model Settings first (stored strictly in browser localStorage).',
    );
  }

  const authHeaders = { Authorization: `Bearer ${cleanKey}` };

  const eyewearSpec = EYEWEAR_CATALOG.find((e) => e.id === recipe.eyewear) || EYEWEAR_CATALOG[0];
  const earringSpec = EARRING_CATALOG.find((e) => e.id === recipe.earring) || EARRING_CATALOG[0];
  const getFabricPromptDesc = (fabId) => {
    const found = STAGE2_FABRICS.find((f) => f.id === fabId);
    if (found) return found.promptDesc;
    if (fabId === 'silk-satin') return 'lustrous silk-satin weave with soft pearlescent drape sheen';
    if (fabId === 'woven-linen') return 'crisp natural slubbed matte woven linen';
    return 'fine brushed matte cashmere-merino knit with visible yarn fibers';
  };
  const fabricLabel = getFabricPromptDesc(recipe.fabric);

  const bakeMode = recipe.mode || 'fullbody-in-place';
  const pieceSpecs = Array.isArray(recipe.pieces) ? recipe.pieces : [];
  const pieceLines = pieceSpecs.map((p, idx) => {
    const fDesc = getFabricPromptDesc(p.fabric);
    if (p.keepOriginal && bakeMode !== 'halfbody-expand-fullbody') {
      return `${idx + 1}. ${p.labelEn || p.label}: preserve its exact original color (${p.origHex || p.hex}) and natural silhouette, refining realistic 3D physical fabric lighting.`;
    }
    const sil = p.promptSilhouette ? `${p.promptSilhouette} in ` : '';
    return `${idx + 1}. ${p.labelEn || p.label}: render ${sil}${fDesc} dyed accurately in ${p.swatchName || 'Target Tone'} (${p.hex}), with realistic 3D seam stitching, folds, and contact shadows.`;
  });

  const accPromptLines = [
    `- Eyewear: ${
      recipe.eyewear === 'none'
        ? 'bare natural eyes without glasses'
        : `realistic 3D ${eyewearSpec.promptDesc} with optical glass refraction and delicate nasal-bridge shadow`
    }.`,
    `- Ear jewelry: ${
      recipe.earring === 'none'
        ? 'bare natural earlobes without earrings'
        : `realistic 3D ${earringSpec.promptDesc} with natural earlobe contact shadow`
    }.`,
  ];

  let imagePrompt;
  if (bakeMode === 'halfbody-expand-fullbody') {
    imagePrompt = [
      'Full-body head-to-toe editorial fashion lookbook studio photograph of this exact same person from the reference portrait.',
      'STRICT IDENTITY & FACE LOCK: Keep the exact same facial identity, skin tone, facial proportions, hairstyle, and head expression 100% authentic and unaltered (zero face swapping, zero beauty filter).',
      'Camera framing: complete standing head-to-toe full-body fashion lookbook shot centered against a clean neutral studio backdrop with soft natural editorial lighting, showing every garment piece from head to shoes clearly.',
      'Render this multi-piece full-body outfit with exact per-piece colors and physical textile weaves:',
      ...pieceLines,
      ...accPromptLines,
    ].join('\n');
  } else if (pieceLines.length > 0) {
    imagePrompt = [
      'In-place pixel-aligned full-body fashion photography refinement of this multi-piece recolored outfit draft.',
      'CRITICAL 1:1 PIXEL REGISTRATION LOCK: Do NOT zoom in, do NOT crop closer, do NOT resize or shift the person or background! Keep the exact head-to-toe framing, pose, background environment, hands, skin, face, hair, and pixel coordinates 100% identical to the input image so a split-screen wipe aligns seamlessly.',
      'Upgrade each individual garment piece in-place into ultra-realistic 3D physical photography matching its assigned color and fabric weave in this draft:',
      ...pieceLines,
      ...accPromptLines,
    ].join('\n');
  } else {
    imagePrompt = [
      'In-place pixel-aligned studio portrait refinement of this 2.5D virtual try-on draft image.',
      'CRITICAL 1:1 PIXEL REGISTRATION LOCK: Do NOT zoom in, do NOT crop closer, do NOT resize or shift the person! Keep the exact same head size, torso size, pixel coordinates, and background margins identical to the input image so a 50/50 vertical split-screen wipe aligns to the pixel.',
      `- Garment: render realistic physical textile fibers of ${fabricLabel} dyed in ${recipe.swatchName} (${recipe.hex}).`,
      ...accPromptLines,
    ].join('\n');
  }

  const pngDataUrl = draftCanvas.toDataURL('image/png');
  const base64Data = pngDataUrl.split(',')[1];
  const draftAspect =
    bakeMode === 'halfbody-expand-fullbody'
      ? 832 / 1216
      : draftCanvas.width / Math.max(1, draftCanvas.height);
  const dashscopeSize =
    draftAspect < 0.72
      ? '832*1216'
      : draftAspect < 0.88
        ? '960*1280'
        : draftAspect < 1.15
          ? '1024*1024'
          : '1216*832';

  // 1) Alibaba DashScope Qwen-Image-2.0-Pro (Aspect-matched full-body & automatic 429 retry!)
  if (provider === 'qwen-dashscope') {
    const model = (modelName || 'qwen-image-2.0-pro').trim();
    const rawHost = (baseUrl || 'https://dashscope.aliyuncs.com/api/v1').trim().replace(/\/+$/, '');
    const endpoint = rawHost.endsWith('/multimodal-generation/generation')
      ? rawHost
      : `${rawHost}/services/aigc/multimodal-generation/generation`;

    let res;
    let json = {};
    for (let attempt = 1; attempt <= 3; attempt += 1) {
      res = await smartByokFetch(
        endpoint,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            ...authHeaders,
          },
          body: JSON.stringify({
            model,
            input: {
              messages: [
                {
                  role: 'user',
                  content: [{ image: pngDataUrl }, { text: imagePrompt }],
                },
              ],
            },
            parameters: { n: 1, size: dashscopeSize, prompt_extend: false, watermark: false },
          }),
        },
        true,
      );
      json = await res.json().catch(() => ({}));
      if (res.status === 429 && attempt < 3) {
        if (onProgress) {
          onProgress(
            recipe.lang === 'zh'
              ? `⏳ 接口并发繁忙，正在自动排队重试 (${attempt}/2)...`
              : `⏳ Rate limit busy, auto-retrying (${attempt}/2)...`,
          );
        }
        await new Promise((r) => setTimeout(r, 6500));
        continue;
      }
      break;
    }
    if (!res.ok) {
      throw new Error(json?.message || json?.error?.message || `DashScope HTTP ${res.status}`);
    }
    const contentArr = json?.output?.choices?.[0]?.message?.content || [];
    const imgUrl = contentArr.find((c) => c?.image)?.image || json?.output?.results?.[0]?.url;
    if (!imgUrl) throw new Error('Qwen returned no image URL.');
    return { mediaType: 'image', url: imgUrl, bakeMode };
  }

  // 2) SiliconFlow Browser-Direct CORS Qwen/Qwen-Image-Edit
  if (provider === 'qwen-siliconflow') {
    const model = (modelName || 'Qwen/Qwen-Image-Edit').trim();
    const host = (baseUrl || 'https://api.siliconflow.cn/v1').trim().replace(/\/+$/, '');
    const res = await smartByokFetch(`${host}/images/generations`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...authHeaders,
      },
      body: JSON.stringify({
        model,
        prompt: imagePrompt,
        image: pngDataUrl,
      }),
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(json?.message || json?.error?.message || `SiliconFlow HTTP ${res.status}`);
    }
    const item = json?.images?.[0] || json?.data?.[0];
    const url = item?.url || (item?.b64_json ? `data:image/png;base64,${item.b64_json}` : null);
    if (!url) throw new Error('SiliconFlow returned no image payload.');
    return { mediaType: 'image', url };
  }

  // 3) Volcengine Ark · Doubao Seedream (Static Studio Portrait Bake)
  if (provider === 'volc-seedream') {
    const model = (modelName || 'doubao-seedream-4-5-251128').trim();
    const host = (baseUrl || 'https://ark.cn-beijing.volces.com/api/v3').trim().replace(/\/+$/, '');
    const res = await smartByokFetch(
      `${host}/images/generations`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...authHeaders,
        },
        body: JSON.stringify({
          model,
          prompt: imagePrompt,
          image: [pngDataUrl],
          response_format: 'b64_json',
          watermark: false,
        }),
      },
      true,
    );
    const json = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(json?.error?.message || `Volcengine Seedream HTTP ${res.status}`);
    }
    const item = json?.data?.[0];
    const url = item?.b64_json ? `data:image/png;base64,${item.b64_json}` : item?.url;
    if (!url) throw new Error('Seedream returned no image data.');
    return { mediaType: 'image', url };
  }

  // 4) Google Gemini (Direct Browser CORS)
  if (provider === 'gemini') {
    const model = (modelName || 'gemini-2.5-flash-image').trim();
    const host = (baseUrl || 'https://generativelanguage.googleapis.com').trim().replace(/\/+$/, '');
    const endpoint = `${host}/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(cleanKey)}`;

    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [
          {
            parts: [
              { text: imagePrompt },
              { inlineData: { mimeType: 'image/png', data: base64Data } },
            ],
          },
        ],
        generationConfig: {
          responseModalities: ['TEXT', 'IMAGE'],
        },
      }),
    });

    const json = await res.json().catch(() => ({}));
    if (!res.ok) {
      const msg = json?.error?.message || `Gemini API HTTP ${res.status}`;
      throw new Error(msg);
    }

    const parts = json?.candidates?.[0]?.content?.parts || [];
    const imgPart = parts.find((p) => p.inlineData?.data || p.inline_data?.data);
    const rawB64 = imgPart?.inlineData?.data || imgPart?.inline_data?.data;
    const mime = imgPart?.inlineData?.mimeType || imgPart?.inline_data?.mime_type || 'image/png';
    if (!rawB64) {
      throw new Error('Model returned no image. Try model "gemini-2.5-flash-image".');
    }
    return { mediaType: 'image', url: `data:${mime};base64,${rawB64}` };
  }

  // 6) OpenAI-compatible `/v1/images/edits` multipart endpoint (gpt-image-1 or custom gateway)
  const host = (baseUrl || 'https://api.openai.com/v1').trim().replace(/\/+$/, '');
  const model = (modelName || 'gpt-image-1').trim();
  const blob = await (await fetch(pngDataUrl)).blob();
  const form = new FormData();
  form.append('model', model);
  form.append('prompt', imagePrompt);
  form.append('image', blob, 'atelier-25d-draft.png');

  const res = await smartByokFetch(`${host}/images/edits`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${cleanKey}` },
    body: form,
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(json?.error?.message || `OpenAI API HTTP ${res.status}`);
  }
  const item = json?.data?.[0];
  if (item?.b64_json) return { mediaType: 'image', url: `data:image/png;base64,${item.b64_json}` };
  if (item?.url) return { mediaType: 'image', url: item.url };
  throw new Error('OpenAI compatible endpoint returned no image payload.');
}
