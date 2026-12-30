/**
 * Atelier 3:4 Vertical Editorial Lookbook Card Studio (1080 × 1440 High-DPI PNG)
 * Replaces clinical Before/After comparison sheets with 4 social-ready designer formats:
 *   1. `anatomy`  — 🧵 Outfit Color & Textile Anatomy Manuscript
 *   2. `triptych` — 🎞️ Same-Face A / B / C 3-Colorway Film Contact Sheet
 *   3. `hangtag`  — 🏷️ Physical Polaroid & Stapled Fabric Swatch Hangtag Pinboard
 *   4. `magazine` — 📖 3:4 Minimalist Fashion Magazine Issue Cover Poster
 */

export const CARD_W = 1080;
export const CARD_H = 1440;

export const LOOKBOOK_CARD_TEMPLATES = [
  {
    id: 'anatomy',
    labelEn: '🧵 Outfit Anatomy',
    labelZh: '🧵 穿搭拆解手稿',
    fileSlug: 'atelier-outfit-anatomy-3x4.png',
  },
  {
    id: 'triptych',
    labelEn: '🎞️ 3-Way Tonal Study',
    labelZh: '🎞️ 同脸三色实测',
    fileSlug: 'atelier-3way-tonal-study-3x4.png',
  },
  {
    id: 'hangtag',
    labelEn: '🏷️ Swatch Hangtag',
    labelZh: '🏷️ 布料吊牌拼贴',
    fileSlug: 'atelier-hangtag-collage-3x4.png',
  },
  {
    id: 'magazine',
    labelEn: '📖 Magazine Cover',
    labelZh: '📖 杂志封面海报',
    fileSlug: 'atelier-magazine-cover-3x4.png',
  },
];

function clamp(v, min, max) {
  return v < min ? min : v > max ? max : v;
}

function parseHex(hex) {
  const clean = String(hex || '#1E3A5F').replace('#', '');
  if (clean.length !== 6) return [30, 58, 95];
  return [
    parseInt(clean.slice(0, 2), 16),
    parseInt(clean.slice(2, 4), 16),
    parseInt(clean.slice(4, 6), 16),
  ];
}

function isLightHex(hex) {
  const [r, g, b] = parseHex(hex);
  return (r * 0.299 + g * 0.587 + b * 0.114) > 164;
}

/**
 * Draws an image/canvas into `(dx, dy, dw, dh)` preserving aspect ratio with headroom-aware focus
 * so faces & tops of heads are never chopped off on vertical full-body or chest-up crops.
 */
function drawCoverHeadroom(ctx, src, dx, dy, dw, dh, focusX = 0.5, focusY = 0.22) {
  const sw0 = src.naturalWidth || src.width || dw;
  const sh0 = src.naturalHeight || src.height || dh;
  const scale = Math.max(dw / Math.max(1, sw0), dh / Math.max(1, sh0));
  const sw = dw / scale;
  const sh = dh / scale;
  const sx = clamp((sw0 - sw) * focusX, 0, Math.max(0, sw0 - sw));
  const sy = clamp((sh0 - sh) * focusY, 0, Math.max(0, sh0 - sh));
  ctx.drawImage(src, sx, sy, sw, sh, dx, dy, dw, dh);
}

function drawPaperGridBackground(ctx, bgHex = '#F4EEE3', step = 28) {
  ctx.fillStyle = bgHex;
  ctx.fillRect(0, 0, CARD_W, CARD_H);
  ctx.strokeStyle = 'rgba(96, 82, 66, 0.08)';
  ctx.lineWidth = 1;
  for (let x = 0; x < CARD_W; x += step) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, CARD_H);
    ctx.stroke();
  }
  for (let y = 0; y < CARD_H; y += step) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(CARD_W, y);
    ctx.stroke();
  }
}

/**
 * Renders a tactile woven textile swatch square with diagonal twill lines & tailor's running stitch.
 */
function drawWovenSwatchChip(ctx, x, y, w, h, hex, radius = 6, withStitch = true) {
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, radius);
  ctx.fillStyle = hex;
  ctx.fill();
  ctx.clip();

  // Diagonal woven fabric threads
  const lightThread = isLightHex(hex) ? 'rgba(255,255,255,0.28)' : 'rgba(255,255,255,0.13)';
  const darkThread = isLightHex(hex) ? 'rgba(42,35,29,0.09)' : 'rgba(0,0,0,0.16)';
  ctx.lineWidth = 1.2;
  for (let d = -h; d < w + h; d += 6) {
    ctx.strokeStyle = d % 12 === 0 ? lightThread : darkThread;
    ctx.beginPath();
    ctx.moveTo(x + d, y);
    ctx.lineTo(x + d - h, y + h);
    ctx.stroke();
  }

  if (withStitch && w >= 42 && h >= 42) {
    ctx.strokeStyle = isLightHex(hex) ? 'rgba(42,35,29,0.34)' : 'rgba(255,255,255,0.42)';
    ctx.lineWidth = 1.2;
    ctx.setLineDash([4, 3]);
    ctx.beginPath();
    ctx.roundRect(x + 5, y + 5, w - 10, h - 10, Math.max(2, radius - 2));
    ctx.stroke();
    ctx.setLineDash([]);
  }
  ctx.restore();

  ctx.save();
  ctx.strokeStyle = 'rgba(38, 32, 26, 0.78)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, radius);
  ctx.stroke();
  ctx.restore();
}

function drawWashiTape(ctx, cx, cy, w, h, angleRad = -0.03, color = 'rgba(232, 212, 172, 0.88)') {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(angleRad);
  ctx.shadowColor = 'rgba(38, 28, 18, 0.12)';
  ctx.shadowBlur = 5;
  ctx.shadowOffsetY = 2;
  ctx.fillStyle = color;
  ctx.fillRect(-w * 0.5, -h * 0.5, w, h);
  ctx.strokeStyle = 'rgba(130, 108, 78, 0.35)';
  ctx.lineWidth = 1.2;
  ctx.setLineDash([3, 3]);
  ctx.beginPath();
  ctx.moveTo(-w * 0.5, -h * 0.5);
  ctx.lineTo(-w * 0.5, h * 0.5);
  ctx.moveTo(w * 0.5, -h * 0.5);
  ctx.lineTo(w * 0.5, h * 0.5);
  ctx.stroke();
  ctx.restore();
}

/**
 * TEMPLATE 1: 🧵 Outfit Color & Textile Anatomy Manuscript (1080 × 1440)
 */
function renderAnatomyTemplate(c, payload) {
  const { isZh, isFullBody, heroCanvas, pieces, eyewearLabel, earringLabel } = payload;
  drawPaperGridBackground(c, '#F4EEE3', 26);

  // Crisp outer editorial frame
  c.strokeStyle = '#2A231D';
  c.lineWidth = 2;
  c.strokeRect(28, 28, CARD_W - 56, CARD_H - 56);
  c.strokeStyle = 'rgba(42, 35, 29, 0.25)';
  c.lineWidth = 1;
  c.strokeRect(35, 35, CARD_W - 70, CARD_H - 70);

  // Header
  c.fillStyle = '#B85233';
  c.font = '700 17px "SF Mono", ui-monospace, Menlo, monospace';
  c.fillText(
    isZh
      ? 'ATELIER COLOR FORMULA · 穿搭色卡与面料拆解手稿'
      : 'ATELIER COLOR FORMULA · OUTFIT & TEXTILE ANATOMY',
    62,
    82,
  );

  c.fillStyle = '#231D18';
  c.font = '800 38px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif';
  c.fillText(
    isFullBody
      ? (isZh ? '全身多单品色彩与面料配方卡' : 'Full-Body Multi-Piece Formula')
      : (isZh ? '2.5D 配饰与主色光学搭配卡' : '2.5D Optical Styling Formula'),
    62,
    130,
  );

  // Top-right authenticity stamp
  c.save();
  c.strokeStyle = '#1E5945';
  c.lineWidth = 2;
  c.setLineDash([6, 4]);
  c.strokeRect(752, 62, 266, 74);
  c.setLineDash([]);
  c.fillStyle = '#1E5945';
  c.font = '800 16px "SF Mono", ui-monospace, Menlo, monospace';
  c.fillText(isZh ? '✓ ΔE = 0 真脸肤色锁定' : '✓ ΔE = 0 TRUE FACE LOCK', 768, 92);
  c.fillStyle = '#6D5F50';
  c.font = '600 13px "SF Mono", ui-monospace, Menlo, monospace';
  c.fillText(isZh ? '零美颜滤镜 · 真实光学着色' : 'Zero Beauty Filter · CIELAB', 768, 118);
  c.restore();

  // Divider dashed line
  c.save();
  c.strokeStyle = '#A89884';
  c.lineWidth = 1.5;
  c.setLineDash([6, 5]);
  c.beginPath();
  c.moveTo(62, 158);
  c.lineTo(1018, 158);
  c.stroke();
  c.restore();

  // Left Hero Outfit Mount Card
  const heroX = 62;
  const heroY = 186;
  const heroW = 564;
  const heroH = 918;

  c.save();
  c.shadowColor = 'rgba(38, 28, 18, 0.14)';
  c.shadowBlur = 24;
  c.shadowOffsetY = 10;
  c.fillStyle = '#FCF9F2';
  c.fillRect(heroX, heroY, heroW, heroH);
  c.restore();

  c.strokeStyle = '#2A231D';
  c.lineWidth = 1.8;
  c.strokeRect(heroX, heroY, heroW, heroH);

  drawWashiTape(c, heroX + heroW * 0.5, heroY, 170, 26, -0.025);

  const imgPad = 18;
  const innerW = heroW - imgPad * 2;
  const innerH = heroH - imgPad * 2 - 44;
  c.save();
  c.beginPath();
  c.rect(heroX + imgPad, heroY + imgPad, innerW, innerH);
  c.clip();
  drawCoverHeadroom(
    c,
    heroCanvas,
    heroX + imgPad,
    heroY + imgPad,
    innerW,
    innerH,
    0.5,
    isFullBody ? 0.18 : 0.35,
  );
  c.restore();
  c.strokeStyle = 'rgba(42, 35, 29, 0.22)';
  c.lineWidth = 1;
  c.strokeRect(heroX + imgPad, heroY + imgPad, innerW, innerH);

  // Caption under hero image inside Polaroid mount
  c.fillStyle = '#6D5F50';
  c.font = '700 14px "SF Mono", ui-monospace, Menlo, monospace';
  c.fillText(
    isZh
      ? `LOOK SPEC · 共拆解 ${pieces.length} 件服装单品 + 面部配饰`
      : `LOOK SPEC · ${pieces.length} GARMENT PIECES + OPTICAL HARDWARE`,
    heroX + 20,
    heroY + heroH - 22,
  );

  // Right Column: Exploded Swatch Spec Stack
  const colX = 652;
  const colW = 366;
  const displayPieces = pieces.slice(0, 4);
  const totalCards = displayPieces.length + 1; // +1 for Face Accessories Card
  const gapY = 16;
  const cardH = Math.min(182, Math.floor((heroH - gapY * (totalCards - 1)) / totalCards));

  displayPieces.forEach((p, idx) => {
    const cy = heroY + idx * (cardH + gapY);

    // Connector tick from Hero Frame to Spec Card
    const tickY = cy + cardH * 0.5;
    c.save();
    c.strokeStyle = '#B85233';
    c.lineWidth = 1.6;
    c.setLineDash([4, 3]);
    c.beginPath();
    c.moveTo(heroX + heroW, tickY);
    c.lineTo(colX, tickY);
    c.stroke();
    c.setLineDash([]);
    c.fillStyle = '#B85233';
    c.beginPath();
    c.arc(heroX + heroW, tickY, 4.5, 0, Math.PI * 2);
    c.fill();
    c.restore();

    // Spec Card Box
    c.save();
    c.shadowColor = 'rgba(38, 28, 18, 0.08)';
    c.shadowBlur = 12;
    c.shadowOffsetY = 4;
    c.fillStyle = '#FCF9F2';
    c.beginPath();
    c.roundRect(colX, cy, colW, cardH, 6);
    c.fill();
    c.restore();

    c.strokeStyle = '#2A231D';
    c.lineWidth = 1.5;
    c.beginPath();
    c.roundRect(colX, cy, colW, cardH, 6);
    c.stroke();

    const swSize = Math.min(92, cardH - 32);
    drawWovenSwatchChip(c, colX + 16, cy + (cardH - swSize) * 0.5, swSize, swSize, p.hex, 6, true);

    const tx = colX + 16 + swSize + 16;
    const maxTw = colW - swSize - 44;
    c.fillStyle = '#B85233';
    c.font = '800 13px "SF Mono", ui-monospace, Menlo, monospace';
    c.fillText(`0${idx + 1} · ${p.icon} ${p.title}`, tx, cy + 32, maxTw);

    c.fillStyle = '#231D18';
    c.font = '800 21px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif';
    c.fillText(p.colorName, tx, cy + 64, maxTw);

    c.fillStyle = '#5C4F42';
    c.font = '700 15px "SF Mono", ui-monospace, Menlo, monospace';
    c.fillText(p.hex, tx, cy + 92, maxTw);

    c.fillStyle = '#7A6C5D';
    c.font = '600 14px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif';
    c.fillText(`${isZh ? '面料' : 'Weave'}: ${p.fabricName}`, tx, cy + 118, maxTw);
  });

  // Face Accessories Hardware Card at bottom of right stack
  const accY = heroY + displayPieces.length * (cardH + gapY);
  const accH = heroY + heroH - accY;
  c.save();
  c.fillStyle = '#EAF3EE';
  c.beginPath();
  c.roundRect(colX, accY, colW, accH, 6);
  c.fill();
  c.strokeStyle = '#1E5945';
  c.lineWidth = 1.6;
  c.stroke();
  c.restore();

  c.fillStyle = '#1E5945';
  c.font = '800 13px "SF Mono", ui-monospace, Menlo, monospace';
  c.fillText(isZh ? '👓 2.5D 面部配饰配方' : '👓 2.5D OPTICAL HARDWARE', colX + 18, accY + 30);

  c.fillStyle = '#231D18';
  c.font = '700 18px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif';
  c.fillText(
    `${isZh ? '镜框' : 'Frame'}: ${eyewearLabel}`,
    colX + 18,
    accY + Math.min(64, accH * 0.52),
    colW - 36,
  );
  c.fillStyle = '#4E4339';
  c.font = '700 17px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif';
  c.fillText(
    `${isZh ? '耳饰' : 'Ear'}: ${earringLabel}`,
    colX + 18,
    accY + Math.min(96, accH * 0.78),
    colW - 36,
  );

  // Bottom Outfit Color Harmony Proportion Bar
  const barX = 62;
  const barY = 1152;
  const barW = 956;
  const barH = 74;

  c.fillStyle = '#6D5F50';
  c.font = '800 14px "SF Mono", ui-monospace, Menlo, monospace';
  c.fillText(
    isZh ? 'OUTFIT COLOR HARMONY · 全身色彩比例色带' : 'OUTFIT COLOR HARMONY · PROPORTION PALETTE',
    barX,
    barY - 12,
  );

  const weights = displayPieces.map((_, i) => (i === 0 ? 0.38 : i === 1 ? 0.28 : i === 2 ? 0.22 : 0.12));
  const wSum = weights.reduce((a, b) => a + b, 0) || 1;
  let curX = barX;
  displayPieces.forEach((p, i) => {
    const segW = i === displayPieces.length - 1 ? barX + barW - curX : Math.round((weights[i] / wSum) * barW);
    c.fillStyle = p.hex;
    c.fillRect(curX, barY, segW, barH);
    c.fillStyle = isLightHex(p.hex) ? '#231D18' : '#FDF9F2';
    c.font = '800 15px "SF Mono", ui-monospace, Menlo, monospace';
    if (segW > 95) {
      c.fillText(p.hex, curX + 14, barY + 32);
      c.font = '600 13px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif';
      c.fillText(p.title, curX + 14, barY + 54, segW - 22);
    }
    curX += segW;
  });
  c.strokeStyle = '#2A231D';
  c.lineWidth = 2;
  c.strokeRect(barX, barY, barW, barH);

  // Colophon Footer
  c.fillStyle = '#231D18';
  c.font = '800 18px "SF Mono", ui-monospace, Menlo, monospace';
  c.fillText('2.5D TRY-ON ATELIER', 62, 1368);
  c.fillStyle = '#786A5C';
  c.font = '600 15px "SF Mono", ui-monospace, Menlo, monospace';
  const rightColophon = 'Open-Source 2.5D Optical Workflow · looknotes.ai';
  c.fillText(rightColophon, CARD_W - 62 - c.measureText(rightColophon).width, 1368);
}

/**
 * TEMPLATE 2: 🎞️ Same-Face A / B / C 3-Colorway Capsule Film Contact Sheet (1080 × 1440)
 */
function drawTriptychPortrait(c, src, dx, dy, dw, dh, isFullBody) {
  const sw = src.width || 1;
  const sh = src.height || 1;
  const srcAspect = sw / sh;
  const dstAspect = dw / dh;

  if (!isFullBody) {
    drawCoverHeadroom(c, src, dx, dy, dw, dh, 0.5, 0.30);
    return;
  }

  // For wide full-body photos (e.g. 3:4 mirror selfies where cover into 0.48 would chop off arms),
  // cap horizontal crop so arms/shoulders stay completely inside the frame!
  const maxSafeCropFactor = 1.34;
  if (srcAspect > dstAspect * maxSafeCropFactor) {
    const drawW = Math.round(dw * maxSafeCropFactor);
    const drawH = Math.round(drawW / srcAspect);
    const drawX = dx - Math.round((drawW - dw) * 0.5);
    const drawY = dy + Math.round((dh - drawH) * 0.42);
    c.save();
    c.filter = 'blur(22px) brightness(0.86)';
    drawCoverHeadroom(c, src, dx - 16, dy - 16, dw + 32, dh + 32, 0.5, 0.35);
    c.restore();
    c.drawImage(src, 0, 0, sw, sh, drawX, drawY, drawW, drawH);
    return;
  }

  drawCoverHeadroom(c, src, dx, dy, dw, dh, 0.5, 0.18);
}

/**
 * TEMPLATE 2: 🎞️ Clean Architectural 3-Way Tonal Styling Sheet (1080 × 1440)
 */
function renderTriptychTemplate(c, payload) {
  const { isZh, isFullBody, variants } = payload;

  // Warm gallery alabaster paper stock (airy architectural grid, zero heavy black film box!)
  c.fillStyle = '#F7F3EB';
  c.fillRect(0, 0, CARD_W, CARD_H);
  c.strokeStyle = 'rgba(130, 114, 96, 0.08)';
  c.lineWidth = 1;
  for (let x = 0; x < CARD_W; x += 36) {
    c.beginPath(); c.moveTo(x, 0); c.lineTo(x, CARD_H); c.stroke();
  }
  for (let y = 0; y < CARD_H; y += 36) {
    c.beginPath(); c.moveTo(0, y); c.lineTo(CARD_W, y); c.stroke();
  }

  // Outer fine gallery rule
  c.strokeStyle = 'rgba(35, 29, 24, 0.20)';
  c.lineWidth = 1.5;
  c.strokeRect(22, 22, CARD_W - 44, CARD_H - 44);

  const marginX = 45;
  const contentW = CARD_W - marginX * 2; // 990

  // Editorial Top Kicker & Title
  c.fillStyle = '#B85233';
  c.font = '800 14px "SF Mono", ui-monospace, Menlo, monospace';
  c.fillText('SAME-FACE 3-WAY TONAL STUDY  ·  ΔE = 0.00 IDENTITY LOCK', marginX, 64);

  const topRightMeta = 'CIELAB 2.5D RETINEX';
  c.fillStyle = '#1E5945';
  c.fillText(topRightMeta, marginX + contentW - c.measureText(topRightMeta).width, 64);

  c.fillStyle = '#1F1A16';
  c.font = '800 38px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif';
  c.fillText(
    isZh ? '同脸同版型 · 三组色系上身实测' : 'One Silhouette · Three Tonal Studies',
    marginX,
    114,
  );

  c.strokeStyle = '#231D18';
  c.lineWidth = 1.6;
  c.beginPath();
  c.moveTo(marginX, 138);
  c.lineTo(marginX + contentW, 138);
  c.stroke();

  // 3 Airy Gallery Columns (318 × 720 portrait frames — generous shoulder air + balanced vertical rhythm!)
  const colGap = 18;
  const frameW = Math.floor((contentW - colGap * 2) / 3); // 318
  const colHeadY = 166;
  const frameY = 182;
  const frameH = 720;
  const letters = ['A', 'B', 'C'];
  const nums = ['01', '02', '03'];

  variants.slice(0, 3).forEach((v, idx) => {
    const fx = marginX + idx * (frameW + colGap);
    const isPrimary = idx === 0;

    // Minimalist Column Index Header above each portrait
    c.fillStyle = isPrimary ? '#B85233' : '#231D18';
    c.font = '800 14px "SF Mono", ui-monospace, Menlo, monospace';
    c.fillText(`${nums[idx]} / ${v.tag}`, fx, colHeadY);

    const optCode = `LOOK ${letters[idx]}`;
    c.fillStyle = isPrimary ? '#B85233' : '#7C6F61';
    c.fillText(optCode, fx + frameW - c.measureText(optCode).width, colHeadY);

    // Portrait Frame with subtle studio drop shadow
    c.save();
    c.shadowColor = 'rgba(28, 20, 12, 0.10)';
    c.shadowBlur = 16;
    c.shadowOffsetY = 6;
    c.fillStyle = '#25272A';
    c.fillRect(fx, frameY, frameW, frameH);
    c.restore();

    c.save();
    c.beginPath();
    c.rect(fx, frameY, frameW, frameH);
    c.clip();
    drawTriptychPortrait(c, v.canvas, fx, frameY, frameW, frameH, isFullBody);
    c.restore();

    // Clean architectural border
    c.strokeStyle = isPrimary ? '#B85233' : '#231D18';
    c.lineWidth = isPrimary ? 2.2 : 1.4;
    c.strokeRect(fx, frameY, frameW, frameH);

    // Minimalist 32×32 square index stamp at top-left of image
    c.save();
    c.fillStyle = isPrimary ? '#B85233' : 'rgba(247, 243, 235, 0.92)';
    c.fillRect(fx + 12, frameY + 12, 32, 32);
    c.strokeStyle = isPrimary ? '#FAF6EE' : '#231D18';
    c.lineWidth = 1.2;
    c.strokeRect(fx + 12, frameY + 12, 32, 32);
    c.fillStyle = isPrimary ? '#FAF6EE' : '#231D18';
    c.font = '800 16px "SF Mono", ui-monospace, Menlo, monospace';
    const lw = c.measureText(letters[idx]).width;
    c.fillText(letters[idx], fx + 12 + (32 - lw) * 0.5, frameY + 34);
    c.restore();

    // Attached Multi-Segment Pantone Color Proportion Bar directly underneath frame
    const barY = frameY + frameH + 14;
    const barH = 24;
    const sws = (v.swatches || []).slice(0, 4);
    const props =
      sws.length === 4
        ? [0.42, 0.25, 0.23, 0.10]
        : sws.length === 3
          ? [0.46, 0.28, 0.26]
          : sws.length === 2
            ? [0.58, 0.42]
            : [1];
    let bx = fx;
    sws.forEach((hex, si) => {
      const segW = si === sws.length - 1 ? fx + frameW - bx : Math.round(frameW * props[si]);
      c.fillStyle = hex;
      c.fillRect(bx, barY, segW, barH);
      bx += segW;
    });
    c.strokeStyle = '#231D18';
    c.lineWidth = 1.4;
    c.strokeRect(fx, barY, frameW, barH);

    // Clean Editorial Spec Table underneath each column (supports up to 4 garment pieces!)
    const specTopY = barY + barH + 24;
    c.fillStyle = '#1F1A16';
    c.font = '800 22px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif';
    c.fillText(v.title, fx, specTopY, frameW - 6);

    c.strokeStyle = 'rgba(35, 29, 24, 0.20)';
    c.lineWidth = 1;
    c.beginPath();
    c.moveTo(fx, specTopY + 13);
    c.lineTo(fx + frameW, specTopY + 13);
    c.stroke();

    const rows =
      v.pieceRows && v.pieceRows.length > 0
        ? v.pieceRows.slice(0, 4)
        : sws.map((hex, si) => ({
            role: `0${si + 1}`,
            name: hex,
            hex,
          }));

    const rowStep = rows.length >= 4 ? 50 : 58;
    rows.forEach((row, ri) => {
      const ry = specTopY + 26 + ri * rowStep;
      drawWovenSwatchChip(c, fx, ry, 34, 34, row.hex, 4, false);

      c.fillStyle = '#7A6C5D';
      c.font = '700 12px "SF Mono", ui-monospace, Menlo, monospace';
      c.fillText(row.role, fx + 46, ry + 13, 96);

      c.fillStyle = '#231D18';
      c.font = '700 16px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif';
      c.fillText(row.name, fx + 46, ry + 32, frameW - 134);

      c.fillStyle = '#6D5F50';
      c.font = '700 13px "SF Mono", ui-monospace, Menlo, monospace';
      const hw = c.measureText(row.hex).width;
      c.fillText(row.hex, fx + frameW - hw, ry + 24);
    });
  });

  // Understated Editorial Voting & Colophon Footer (No heavy black pill!)
  const footRuleY = 1286;
  c.strokeStyle = '#231D18';
  c.lineWidth = 1.5;
  c.beginPath();
  c.moveTo(marginX, footRuleY);
  c.lineTo(marginX + contentW, footRuleY);
  c.stroke();

  c.fillStyle = '#B85233';
  c.font = '800 14px "SF Mono", ui-monospace, Menlo, monospace';
  c.fillText(isZh ? 'STYLING POLL · 选色投票' : 'STYLING POLL · TONAL VOTE', marginX, footRuleY + 34);

  c.fillStyle = '#1F1A16';
  c.font = '800 22px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif';
  c.fillText(
    isZh
      ? '同一张真脸零滤镜，A · B · C 哪组色系更衬气色？'
      : 'Same Unaltered Face — Does Look A, B, or C Win?',
    marginX,
    footRuleY + 68,
  );

  c.fillStyle = '#786A5C';
  c.font = '700 14px "SF Mono", ui-monospace, Menlo, monospace';
  const brandTag = '2.5D Try-On Atelier · looknotes.ai';
  c.fillText(brandTag, marginX + contentW - c.measureText(brandTag).width, footRuleY + 68);
}

/**
 * TEMPLATE 3: 🏷️ Physical Polaroid & Stapled Fabric Swatch Hangtag Pinboard (1080 × 1440)
 */
function renderHangtagTemplate(c, payload) {
  const { isZh, isFullBody, heroCanvas, pieces, eyewearLabel, earringLabel } = payload;

  // Warm woven linen pinboard texture background
  c.fillStyle = '#E8DFD1';
  c.fillRect(0, 0, CARD_W, CARD_H);
  c.strokeStyle = 'rgba(110, 92, 72, 0.065)';
  c.lineWidth = 1;
  for (let x = 0; x < CARD_W; x += 8) {
    c.beginPath(); c.moveTo(x, 0); c.lineTo(x, CARD_H); c.stroke();
  }
  for (let y = 0; y < CARD_H; y += 8) {
    c.beginPath(); c.moveTo(0, y); c.lineTo(CARD_W, y); c.stroke();
  }

  // Top subtle stamped board label
  c.fillStyle = '#6B5A48';
  c.font = '800 16px "SF Mono", ui-monospace, Menlo, monospace';
  c.fillText('ATELIER SAMPLE PINBOARD · ARCHIVE EDITION № 20', 64, 72);

  // 1) Tilted Instant Polaroid Photo Print on Left (-2.4 deg)
  c.save();
  c.translate(390, 660);
  c.rotate(-0.042);

  const polW = 636;
  const polH = 980;
  const px = -polW * 0.5;
  const py = -polH * 0.5;

  c.save();
  c.shadowColor = 'rgba(32, 22, 12, 0.24)';
  c.shadowBlur = 34;
  c.shadowOffsetX = -6;
  c.shadowOffsetY = 18;
  c.fillStyle = '#FDFBF6';
  c.fillRect(px, py, polW, polH);
  c.restore();

  c.strokeStyle = 'rgba(42, 35, 29, 0.24)';
  c.lineWidth = 1.5;
  c.strokeRect(px, py, polW, polH);

  const pPad = 28;
  const pImgW = polW - pPad * 2;
  const pImgH = polH - pPad - 134;
  c.save();
  c.beginPath();
  c.rect(px + pPad, py + pPad, pImgW, pImgH);
  c.clip();
  drawCoverHeadroom(c, heroCanvas, px + pPad, py + pPad, pImgW, pImgH, 0.5, isFullBody ? 0.18 : 0.34);
  c.restore();
  c.strokeStyle = 'rgba(38, 32, 26, 0.18)';
  c.strokeRect(px + pPad, py + pPad, pImgW, pImgH);

  // Polaroid bottom chin caption
  c.fillStyle = '#2A231D';
  c.font = '800 24px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif';
  c.fillText(
    isZh ? '2.5D 光学试穿定妆样片' : '2.5D Optical Fitting Proof',
    px + 32,
    py + polH - 72,
  );
  c.fillStyle = '#7D6E5E';
  c.font = '700 15px "SF Mono", ui-monospace, Menlo, monospace';
  c.fillText(
    `${eyewearLabel}  ·  ${earringLabel}  ·  ΔE = 0.00`,
    px + 32,
    py + polH - 38,
  );

  // Top-left & top-right translucent washi tape strips pinning the Polaroid
  drawWashiTape(c, px + 68, py + 6, 150, 30, -0.32, 'rgba(226, 198, 154, 0.86)');
  drawWashiTape(c, px + polW - 68, py + 10, 150, 30, 0.28, 'rgba(196, 214, 198, 0.86)');
  c.restore();

  // 2) Overlapping Die-Cut Tailor's Garment Hangtag on Right (+3.1 deg)
  c.save();
  c.translate(812, 810);
  c.rotate(0.052);

  const tagW = 414;
  const tagH = 924;
  const tx = -tagW * 0.5;
  const ty = -tagH * 0.5;
  const chamf = 48;

  const traceHangtagPath = () => {
    c.beginPath();
    c.moveTo(tx + chamf, ty);
    c.lineTo(tx + tagW - chamf, ty);
    c.lineTo(tx + tagW, ty + chamf);
    c.lineTo(tx + tagW, ty + tagH - 12);
    c.quadraticCurveTo(tx + tagW, ty + tagH, tx + tagW - 12, ty + tagH);
    c.lineTo(tx + 12, ty + tagH);
    c.quadraticCurveTo(tx, ty + tagH, tx, ty + tagH - 12);
    c.lineTo(tx, ty + chamf);
    c.closePath();
  };

  c.save();
  c.shadowColor = 'rgba(28, 18, 10, 0.28)';
  c.shadowBlur = 32;
  c.shadowOffsetX = 8;
  c.shadowOffsetY = 18;
  c.fillStyle = '#FAF5EA';
  traceHangtagPath();
  c.fill();
  c.restore();

  c.strokeStyle = '#2A231D';
  c.lineWidth = 2;
  traceHangtagPath();
  c.stroke();

  // Inner dashed tailor ticket border
  c.save();
  c.strokeStyle = 'rgba(92, 76, 60, 0.38)';
  c.lineWidth = 1.2;
  c.setLineDash([5, 4]);
  c.strokeRect(tx + 18, ty + 88, tagW - 36, tagH - 108);
  c.restore();

  // Brass Grommet Eyelet Hole + Twine String Loop at top of Hangtag
  c.beginPath();
  c.arc(0, ty + 44, 17, 0, Math.PI * 2);
  c.fillStyle = '#C59B57';
  c.fill();
  c.lineWidth = 2;
  c.strokeStyle = '#5A411C';
  c.stroke();

  c.beginPath();
  c.arc(0, ty + 44, 9.5, 0, Math.PI * 2);
  c.fillStyle = '#E8DFD1';
  c.fill();
  c.stroke();

  // Twine string curving upward off the grommet
  c.save();
  c.strokeStyle = '#8C6D46';
  c.lineWidth = 3.5;
  c.lineCap = 'round';
  c.beginPath();
  c.moveTo(0, ty + 34);
  c.bezierCurveTo(-18, ty - 38, 42, ty - 84, 18, ty - 135);
  c.stroke();
  c.restore();

  // Hangtag Typography Header
  c.fillStyle = '#B85233';
  c.font = '800 14px "SF Mono", ui-monospace, Menlo, monospace';
  c.fillText('ATELIER GARMENT SWATCH TAG', tx + 34, ty + 124);

  c.fillStyle = '#231D18';
  c.font = '800 26px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif';
  c.fillText(isZh ? '制版布料与色号吊牌' : 'Fabric & Dye Spec Tag', tx + 34, ty + 160);

  // Stapled Physical Fabric Swatches along the Hangtag
  const tagPieces = pieces.slice(0, 4);
  const slotH = 148;
  tagPieces.forEach((p, idx) => {
    const sy = ty + 190 + idx * slotH;

    // Slight natural tilt on each physical stapled fabric square
    c.save();
    c.translate(tx + 76, sy + 52);
    c.rotate(idx % 2 === 0 ? -0.04 : 0.045);
    c.shadowColor = 'rgba(25, 18, 12, 0.18)';
    c.shadowBlur = 8;
    c.shadowOffsetY = 4;
    drawWovenSwatchChip(c, -42, -42, 84, 84, p.hex, 4, true);

    // Metallic silver staple pinning top of fabric swatch!
    c.strokeStyle = '#D8E0E8';
    c.lineWidth = 3.2;
    c.beginPath();
    c.moveTo(-14, -36);
    c.lineTo(14, -36);
    c.stroke();
    c.strokeStyle = '#535B64';
    c.lineWidth = 1;
    c.strokeRect(-15, -38, 30, 4);
    c.restore();

    // Swatch text right of the stapled cloth
    const lx = tx + 138;
    c.fillStyle = '#B85233';
    c.font = '800 13px "SF Mono", ui-monospace, Menlo, monospace';
    c.fillText(`${p.icon} ${p.title}`, lx, sy + 30, tagW - 166);

    c.fillStyle = '#231D18';
    c.font = '800 20px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif';
    c.fillText(p.colorName, lx, sy + 58, tagW - 166);

    c.fillStyle = '#5C4F42';
    c.font = '700 15px "SF Mono", ui-monospace, Menlo, monospace';
    c.fillText(`${p.hex} · ${p.fabricName}`, lx, sy + 84, tagW - 166);

    if (idx < tagPieces.length - 1) {
      c.save();
      c.strokeStyle = 'rgba(130, 114, 96, 0.35)';
      c.setLineDash([3, 3]);
      c.beginPath();
      c.moveTo(tx + 34, sy + slotH - 12);
      c.lineTo(tx + tagW - 34, sy + slotH - 12);
      c.stroke();
      c.restore();
    }
  });

  // Barcode & Serial Strip at bottom of Hangtag
  const barBaseY = ty + tagH - 86;
  c.fillStyle = '#231D18';
  for (let bx = tx + 36; bx < tx + tagW - 136; bx += 6) {
    const bw = ((bx * 7) % 3) + 1.5;
    c.fillRect(bx, barBaseY, bw, 32);
  }
  c.font = '700 13px "SF Mono", ui-monospace, Menlo, monospace';
  c.fillText('LOT 2026-ATELIER · MIT OSS', tx + 36, barBaseY + 50);
  c.restore();

  // Bottom-left colophon on pinboard
  c.fillStyle = '#5A4C3E';
  c.font = '700 16px "SF Mono", ui-monospace, Menlo, monospace';
  c.fillText('2.5D Try-On Atelier · looknotes.ai', 64, 1384);
}

/**
 * TEMPLATE 4: 📖 3:4 Minimalist Fashion Magazine Issue Cover Poster (1080 × 1440)
 */
function isSeamlessBackdropEdge(srcCanvas) {
  try {
    const sw = srcCanvas.width;
    const sh = srcCanvas.height;
    const ctx = srcCanvas.getContext('2d');
    if (!ctx || sw < 16 || sh < 16) return false;
    const leftData = ctx.getImageData(2, 0, 1, sh).data;
    const rightData = ctx.getImageData(sw - 3, 0, 1, sh).data;
    const checkSmooth = (arr) => {
      let maxJump = 0;
      const step = Math.max(4, Math.floor(sh / 32));
      for (let y = step; y < sh - step; y += step) {
        const i0 = (y - step) * 4;
        const i1 = y * 4;
        const jump = Math.max(
          Math.abs(arr[i1] - arr[i0]),
          Math.abs(arr[i1 + 1] - arr[i0 + 1]),
          Math.abs(arr[i1 + 2] - arr[i0 + 2]),
        );
        if (jump > maxJump) maxJump = jump;
      }
      return maxJump < 28;
    };
    return checkSmooth(leftData) && checkSmooth(rightData);
  } catch {
    return false;
  }
}

function drawTrackedCenteredText(c, text, centerX, y, trackingPx) {
  const chars = Array.from(text);
  const widths = chars.map((ch) => c.measureText(ch).width);
  const totalW = widths.reduce((a, b) => a + b, 0) + Math.max(0, chars.length - 1) * trackingPx;
  let curX = centerX - totalW * 0.5;
  chars.forEach((ch, idx) => {
    c.fillText(ch, curX, y);
    curX += widths[idx] + trackingPx;
  });
}

function sampleRegionMeanLuma(c, x, y, w, h) {
  try {
    const data = c.getImageData(x, y, Math.max(1, w), Math.max(1, h)).data;
    let sum = 0;
    let cnt = 0;
    for (let i = 0; i < data.length; i += 16) {
      sum += 0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2];
      cnt += 1;
    }
    return cnt > 0 ? sum / cnt : 60;
  } catch {
    return 60;
  }
}

function renderMagazineTemplate(c, payload) {
  const { isZh, isFullBody, heroCanvas, pieces, eyewearLabel, earringLabel } = payload;

  // Warm archival CLUEL / FUDGE / ARKET magazine cover stock
  c.fillStyle = '#F9F5ED';
  c.fillRect(0, 0, CARD_W, CARD_H);

  // Subtle outer trim line
  c.strokeStyle = 'rgba(35, 29, 24, 0.20)';
  c.lineWidth = 1.5;
  c.strokeRect(22, 22, CARD_W - 44, CARD_H - 44);

  const mPad = 48;
  const imgX = mPad;
  const imgW = CARD_W - mPad * 2; // 984

  // 1) Editorial Masthead Header Band (Zero text ever overlaps model's eyes or head!)
  c.fillStyle = '#9E472A';
  c.font = '800 13px "SF Mono", ui-monospace, Menlo, monospace';
  const issueLeft = isZh
    ? 'ISSUE No. 20  /  AUTUMN–WINTER OPTICAL ARCHIVE'
    : 'ISSUE No. 20  /  AUTUMN–WINTER OPTICAL ARCHIVE';
  c.fillText(issueLeft, imgX, 58);

  const issueRight = isZh ? 'ΔE = 0.00 真脸定妆  ·  MIT OPEN SOURCE' : 'ΔE = 0.00 TRUE IDENTITY  ·  MIT OSS';
  c.fillStyle = '#1E5945';
  c.fillText(issueRight, imgX + imgW - c.measureText(issueRight).width, 58);

  c.strokeStyle = '#231D18';
  c.lineWidth = 1.6;
  c.beginPath();
  c.moveTo(imgX, 72);
  c.lineTo(imgX + imgW, 72);
  c.stroke();

  // Tracked-out Luxury Didone/Serif Masthead
  c.save();
  c.fillStyle = '#1D1814';
  c.font = '900 96px Georgia, "Times New Roman", serif';
  drawTrackedCenteredText(c, 'ATELIER', CARD_W * 0.5, 162, 22);
  c.restore();

  // 2) Main Cover Photograph Frame (y = 186..1174, 984 × 988)
  const imgY = 186;
  const imgH = 988;

  c.save();
  c.beginPath();
  c.rect(imgX, imgY, imgW, imgH);
  c.clip();

  const sw = heroCanvas.width || 1;
  const sh = heroCanvas.height || 1;
  const srcAspect = sw / sh;
  const dstAspect = imgW / imgH;
  const seamlessStudio = isSeamlessBackdropEdge(heroCanvas);

  if (isFullBody && srcAspect < dstAspect * 0.96) {
    // 100% Head-to-Shoes preservation: shift model gracefully right-of-center (0.72)
    // leaving open editorial negative space on the left for authentic magazine cover lines!
    const drawH = imgH;
    const drawW = Math.round(drawH * srcAspect);
    if (seamlessStudio) {
      const drawX = imgX + Math.round((imgW - drawW) * 0.72);
      const leftPad = drawX - imgX;
      const rightPad = imgX + imgW - (drawX + drawW);
      if (leftPad > 0) {
        c.drawImage(heroCanvas, 1, 0, 3, sh, imgX, imgY, leftPad + 3, drawH);
      }
      if (rightPad > 0) {
        c.drawImage(heroCanvas, sw - 4, 0, 3, sh, drawX + drawW - 3, imgY, rightPad + 3, drawH);
      }
      c.drawImage(heroCanvas, 0, 0, sw, sh, drawX, imgY, drawW, drawH);
    } else {
      // Real room / mirror selfie: darkened ambient studio backdrop + crisp full-height framed print
      c.save();
      c.filter = 'blur(30px) brightness(0.62)';
      drawCoverHeadroom(c, heroCanvas, imgX - 28, imgY - 28, imgW + 56, imgH + 56, 0.5, 0.35);
      c.restore();
      const drawX = imgX + Math.round((imgW - drawW) * 0.74);
      c.save();
      c.shadowColor = 'rgba(0, 0, 0, 0.42)';
      c.shadowBlur = 32;
      c.drawImage(heroCanvas, 0, 0, sw, sh, drawX, imgY, drawW, drawH);
      c.restore();
      c.strokeStyle = 'rgba(255, 255, 255, 0.32)';
      c.lineWidth = 1.4;
      c.strokeRect(drawX, imgY, drawW, drawH);
    }
  } else {
    // Half-body portrait (Stage 1): position slightly right and add gentle left editorial vignette
    drawCoverHeadroom(c, heroCanvas, imgX, imgY, imgW, imgH, 0.42, 0.22);
    const leftScrim = c.createLinearGradient(imgX, 0, imgX + 420, 0);
    leftScrim.addColorStop(0, 'rgba(18, 15, 13, 0.54)');
    leftScrim.addColorStop(1, 'rgba(18, 15, 13, 0)');
    c.fillStyle = leftScrim;
    c.fillRect(imgX, imgY, 420, imgH);
  }

  // Adaptive Magazine Cover Lines inside Left Negative Space (NO clunky white UI popup box!)
  const leftLuma = sampleRegionMeanLuma(c, imgX + 24, imgY + 40, 230, 340);
  const darkBg = leftLuma < 142;
  const primaryInk = darkBg ? '#FAF6EE' : '#1E1915';
  const mutedInk = darkBg ? 'rgba(250, 246, 238, 0.78)' : 'rgba(30, 25, 21, 0.76)';
  const accentInk = darkBg ? '#E58A68' : '#B85233';

  const copyX = imgX + 36;
  const copyTopY = imgY + 62;

  // Short editorial accent bar
  c.fillStyle = accentInk;
  c.fillRect(copyX, copyTopY - 22, 38, 3);
  c.font = '800 13px "SF Mono", ui-monospace, Menlo, monospace';
  c.fillText(isZh ? 'COVER STORY · 01' : 'COVER STORY · 01', copyX, copyTopY);

  // Stacked Editorial Cover Headline
  c.fillStyle = primaryInk;
  if (isZh) {
    c.font = '800 34px "Songti SC", Georgia, "PingFang SC", serif';
    c.fillText('同一张真脸，', copyX, copyTopY + 52);
    c.fillText('色彩与面料的', copyX, copyTopY + 98);
    c.fillText('光学试衣间。', copyX, copyTopY + 144);

    c.fillStyle = mutedInk;
    c.font = '500 15px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif';
    c.fillText('拒绝重绘五官与假面滤镜', copyX, copyTopY + 188);
    c.fillText('保留每一道真实织物高光与暗部褶皱', copyX, copyTopY + 212);
  } else {
    c.font = '700 36px Georgia, "Times New Roman", serif';
    c.fillText('The Optical', copyX, copyTopY + 50);
    c.fillText('Wardrobe', copyX, copyTopY + 94);
    c.fillText('Study.', copyX, copyTopY + 138);

    c.fillStyle = mutedInk;
    c.font = '500 15px -apple-system, BlinkMacSystemFont, sans-serif';
    c.fillText('Multi-piece color & textile', copyX, copyTopY + 182);
    c.fillText('fitting on unaltered skin.', copyX, copyTopY + 204);
  }

  // Bottom-Left Minimalist Editorial Issue Number & Hardware Credit (Pure Typography!)
  const botLeftY = imgY + imgH - 104;
  c.fillStyle = accentInk;
  c.font = '700 44px Georgia, "Times New Roman", serif';
  c.fillText('№ 20', copyX, botLeftY);

  c.fillStyle = primaryInk;
  c.font = '700 13px "SF Mono", ui-monospace, Menlo, monospace';
  c.fillText(isZh ? '2.5D 面部配饰定妆' : '2.5D OPTICAL HARDWARE', copyX, botLeftY + 34);
  c.fillStyle = mutedInk;
  c.font = '600 15px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif';
  c.fillText(`${eyewearLabel}  ×  ${earringLabel}`, copyX, botLeftY + 60);

  // Right-Edge Vertical Magazine Spine Credit
  c.save();
  c.translate(imgX + imgW - 20, imgY + imgH - 36);
  c.rotate(-Math.PI / 2);
  c.fillStyle = mutedInk;
  c.font = '700 12px "SF Mono", ui-monospace, Menlo, monospace';
  c.fillText('LOOKNOTES STYLING LAB  ·  CIELAB 2.5D RETINEX  ·  ARCHIVE EDITION', 0, 0);
  c.restore();

  c.restore(); // end image clip

  c.strokeStyle = '#231D18';
  c.lineWidth = 1.8;
  c.strokeRect(imgX, imgY, imgW, imgH);

  // 3) Architectural Bottom Pantone / Woven Fabric Index Footer (y = 1196..1396, on cream paper stock!)
  const idxTopY = 1204;
  c.fillStyle = '#9E472A';
  c.font = '800 13px "SF Mono", ui-monospace, Menlo, monospace';
  c.fillText(
    isZh ? 'COVER OUTFIT INDEX  ·  封面全身色彩与面料配方' : 'COVER OUTFIT INDEX  ·  COLOR & TEXTILE SPEC',
    imgX,
    idxTopY,
  );

  const urlTag = 'looknotes.ai/tools/styling-lab';
  c.fillStyle = '#7A6C5D';
  c.fillText(urlTag, imgX + imgW - c.measureText(urlTag).width, idxTopY);

  c.strokeStyle = 'rgba(35, 29, 24, 0.25)';
  c.lineWidth = 1;
  c.beginPath();
  c.moveTo(imgX, idxTopY + 14);
  c.lineTo(imgX + imgW, idxTopY + 14);
  c.stroke();

  const footerPieces = pieces.slice(0, 4);
  const barcodeZoneW = 136;
  const colsAreaW = imgW - barcodeZoneW - 20; // 828
  const colW = Math.floor(colsAreaW / Math.max(1, footerPieces.length));
  const rowY = idxTopY + 34;

  footerPieces.forEach((p, idx) => {
    const cx = imgX + idx * colW;
    if (idx > 0) {
      c.strokeStyle = 'rgba(35, 29, 24, 0.16)';
      c.lineWidth = 1;
      c.beginPath();
      c.moveTo(cx - 10, rowY + 2);
      c.lineTo(cx - 10, rowY + 114);
      c.stroke();
    }

    drawWovenSwatchChip(c, cx, rowY + 4, 48, 48, p.hex, 5, true);

    c.fillStyle = '#9E472A';
    c.font = '800 12px "SF Mono", ui-monospace, Menlo, monospace';
    c.fillText(`0${idx + 1} · ${p.title}`, cx + 60, rowY + 20, colW - 74);

    c.fillStyle = '#1E1915';
    c.font = '800 18px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif';
    c.fillText(p.colorName, cx + 60, rowY + 46, colW - 74);

    c.fillStyle = '#5C4F42';
    c.font = '700 13px "SF Mono", ui-monospace, Menlo, monospace';
    c.fillText(p.hex, cx, rowY + 82, colW - 18);

    c.fillStyle = '#7A6C5D';
    c.font = '600 13px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif';
    c.fillText(p.fabricName, cx, rowY + 104, colW - 18);
  });

  // Authentic Minimalist Magazine EAN Barcode Block on Bottom-Right
  const bcX = imgX + imgW - barcodeZoneW + 10;
  const bcY = rowY + 6;
  c.fillStyle = '#1E1915';
  for (let x = 0; x < 116; x += 4) {
    const wBar = ((x * 11 + 3) % 3) + 1.2;
    const hBar = x < 8 || x > 106 || (x > 52 && x < 60) ? 74 : 64;
    c.fillRect(bcX + x, bcY, wBar, hBar);
  }
  c.font = '700 11px "SF Mono", ui-monospace, Menlo, monospace';
  c.fillText('ISSN 2026-2500', bcX + 6, bcY + 88);
  c.fillStyle = '#7A6C5D';
  c.fillText('ISSUE 20 · ¥0', bcX + 12, bcY + 104);
}

/**
 * Main entry point: renders any of the 4 1080×1440 (3:4) templates and returns a PNG Data URL.
 */
export function renderLookbookCardDataUrl(templateId, payload) {
  const out = document.createElement('canvas');
  out.width = CARD_W;
  out.height = CARD_H;
  const c = out.getContext('2d');

  if (templateId === 'triptych') {
    renderTriptychTemplate(c, payload);
  } else if (templateId === 'hangtag') {
    renderHangtagTemplate(c, payload);
  } else if (templateId === 'magazine') {
    renderMagazineTemplate(c, payload);
  } else {
    renderAnatomyTemplate(c, payload);
  }
  return out.toDataURL('image/png');
}
