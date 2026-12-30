#!/usr/bin/env node
/**
 * Reproducible Headless Chromium + FFmpeg 2-Pass Palette Media Generator
 * Outputs:
 *   - assets/before-after-5s.gif    (Full 2-Stage Atelier Workbench GIF for GitHub README & Dev.to)
 *   - assets/before-after-5s.mp4    (H.264 yuv420p native MP4 for Reddit & X)
 *   - assets/lookbook-cards-4up.png (4-Up showcase of the 1080x1440 3:4 Editorial Lookbook Cards)
 *   - assets/naive-vs-retinex.png   (High-DPI 2x3 White & Black Garment optical failure comparison matrix)
 */

import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '..');
const ASSETS_DIR = path.join(REPO_ROOT, 'assets');
const TMP_DIR = path.join(REPO_ROOT, '.tmp-frames');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.wasm': 'application/wasm',
  '.onnx': 'application/octet-stream',
  '.tflite': 'application/octet-stream',
  '.task': 'application/octet-stream',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
};

async function loadPlaywright() {
  const searchBases = [
    path.join(REPO_ROOT, 'package.json'),
    path.resolve(REPO_ROOT, '../../../../package.json'),
  ];
  for (const base of searchBases) {
    if (!fs.existsSync(base)) continue;
    try {
      const req = createRequire(base);
      return req('playwright');
    } catch {
      // try next search base
    }
  }
  const mod = await import('playwright');
  return mod.chromium ? mod : mod.default;
}

function startStaticServer(rootDir) {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const urlPath = decodeURIComponent((req.url || '/').split('?')[0]);
      const safeRel = path.normalize(urlPath).replace(/^(\.\.[/\\])+/, '');
      let filePath = path.join(rootDir, safeRel);
      if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
        filePath = path.join(filePath, 'index.html');
      }
      if (!filePath.startsWith(rootDir) || !fs.existsSync(filePath)) {
        res.writeHead(404);
        res.end('Not found');
        return;
      }
      const ext = path.extname(filePath);
      res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' });
      fs.createReadStream(filePath).pipe(res);
    });
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      resolve({ server, origin: `http://127.0.0.1:${addr.port}` });
    });
  });
}

function easeInOutCubic(t) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function lerp(a, b, t) {
  return a + (b - a) * easeInOutCubic(Math.max(0, Math.min(1, t)));
}

async function renderStaticComparisonMatrix(browser, origin) {
  const page = await browser.newPage({
    viewport: { width: 1260, height: 830 },
    deviceScaleFactor: 1,
  });

  await page.goto(`${origin}/demo/index.html`, { waitUntil: 'networkidle' });
  await page.evaluate(() => window.__RETINEX_DEMO__.ready);
  await page.click('#langSwitch [data-lang="en"]');

  const captures = [];
  const specs = [
    { benchmark: 'ivory', eyewear: 'none', earring: 'none', targetHex: '#C83E4D', fabric: 'silk-satin', leftMode: 'before', splitNorm: 1.0, badge: '1A · Source Ivory Crewneck (High Albedo ~86%)', tone: 'neutral' },
    { benchmark: 'ivory', eyewear: 'none', earring: 'none', targetHex: '#C83E4D', fabric: 'silk-satin', leftMode: 'naive-hsl', splitNorm: 1.0, badge: '1B · ✕ Naive HSL Colorize (Washed-Out Chalk)', tone: 'bad' },
    { benchmark: 'ivory', eyewear: 'none', earring: 'none', targetHex: '#C83E4D', fabric: 'silk-satin', leftMode: 'before', splitNorm: 0.0, badge: '1C · ✓ CIELAB + 2.5D Retinex (Silk Satin #C83E4D)', tone: 'good' },
    { benchmark: 'jet-black', eyewear: 'none', earring: 'none', targetHex: '#2B59C3', fabric: 'woven-linen', leftMode: 'before', splitNorm: 1.0, badge: '2A · Source Black Merino Knit (Low Albedo ~9%)', tone: 'neutral' },
    { benchmark: 'jet-black', eyewear: 'none', earring: 'none', targetHex: '#2B59C3', fabric: 'woven-linen', leftMode: 'naive-hsl', splitNorm: 1.0, badge: '2B · ✕ Naive HSL / Multiply (Crushed Pitch Black)', tone: 'bad' },
    { benchmark: 'jet-black', eyewear: 'none', earring: 'none', targetHex: '#2B59C3', fabric: 'woven-linen', leftMode: 'before', splitNorm: 0.0, badge: '2C · ✓ CIELAB + 2.5D Retinex (Woven Linen #2B59C3)', tone: 'good' },
  ];

  for (const spec of specs) {
    const dataUrl = await page.evaluate(async (s) => {
      await window.__RETINEX_DEMO__.setState(s);
      return document.getElementById('stageCanvas').toDataURL('image/png');
    }, spec);
    captures.push({ ...spec, dataUrl });
  }

  await page.setContent(`
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body {
          width: 1260px;
          height: 830px;
          background-color: #efe8dc;
          background-image:
            linear-gradient(to right, rgba(96, 82, 66, 0.09) 1px, transparent 1px),
            linear-gradient(to bottom, rgba(96, 82, 66, 0.09) 1px, transparent 1px);
          background-size: 22px 22px;
          color: #26201a;
          font-family: "SF Mono", ui-monospace, SFMono-Regular, Menlo, monospace;
          padding: 22px 28px 26px;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
        }
        .top {
          display: flex;
          justify-content: space-between;
          align-items: baseline;
          gap: 16px;
          padding-bottom: 10px;
          border-bottom: 1.5px dashed #8c7a67;
        }
        .top h1 { font-size: 14.5px; font-weight: 760; color: #26201a; }
        .top span { font-size: 11.2px; font-weight: 700; color: #ad4628; }
        .grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          grid-template-rows: repeat(2, 1fr);
          gap: 16px;
          margin-top: 16px;
          flex: 1;
        }
        .card {
          position: relative;
          border-radius: 4px;
          padding: 8px 8px 10px;
          border: 1.5px dashed #8c7a67;
          background: #fdfaf3;
          display: flex;
          flex-direction: column;
        }
        .card.bad { border-color: #a83324; }
        .card.good { border-color: #1e5945; border-style: solid; }
        .card img { width: 100%; height: 100%; object-fit: cover; display: block; border: 1px solid rgba(42, 35, 29, 0.2); }
        .label {
          position: absolute;
          left: 16px;
          bottom: 18px;
          right: 16px;
          padding: 6px 10px;
          border-radius: 3px;
          font-size: 11px;
          font-weight: 700;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
          background: rgba(253, 250, 243, 0.95);
          border: 1px solid #26201a;
          color: #26201a;
        }
        .card.bad .label { background: #a83324; color: #ffffff; }
        .card.good .label { background: rgba(27, 46, 38, 0.95); color: #f4fbf7; }
      </style>
    </head>
    <body>
      <div class="top">
        <h1>Why Naive HSL &amp; CSS Blend Modes Fail on White &amp; Black Clothes — vs. 2.5D CIELAB Retinex</h1>
        <span>retinex-cloth-redye · ~310 LOC Zero-Dep Canvas 2D TS · ~2.5 ms/frame</span>
      </div>
      <div class="grid">
        ${captures.map((c) => `<div class="card ${c.tone}"><img src="${c.dataUrl}" /><div class="label">${c.badge}</div></div>`).join('')}
      </div>
    </body>
    </html>
  `);

  const pngPath = path.join(ASSETS_DIR, 'naive-vs-retinex.png');
  await page.screenshot({ path: pngPath });
  await page.close();
  console.log(`✔ Saved ${path.relative(REPO_ROOT, pngPath)}`);
}

async function render4UpLookbookShowcaseAndHeroVideo(browser, origin) {
  const page = await browser.newPage({
    viewport: { width: 1220, height: 820 },
    deviceScaleFactor: 1,
  });

  await page.goto(`${origin}/demo/index.html`, { waitUntil: 'networkidle' });
  await page.evaluate(() => window.__RETINEX_DEMO__.ready);
  await page.click('#langSwitch [data-lang="en"]');
  await page.waitForTimeout(200);

  const fps = 24;
  let frameIdx = 0;
  const snapFrames = async (count) => {
    for (let k = 0; k < count; k += 1) {
      const fp = path.join(TMP_DIR, `frame_${String(frameIdx).padStart(4, '0')}.png`);
      await page.screenshot({ path: fp });
      frameIdx += 1;
    }
  };

  // ACT 1 (~2.0s = 48 frames): Stage 1 Same-Face 60fps 2.5D Optical Duel (Tortoise+Terracotta vs Titanium+Emerald)
  await page.click('#eyewearGroup [data-eyewear="tortoise"]');
  await page.click('#earringGroup [data-earring="gold"]');
  await page.click('#swatchGrid [data-hex="#C96A3B"]');
  await page.click('#pinLookBtn');
  await page.click('#eyewearGroup [data-eyewear="titanium"]');
  await page.click('#earringGroup [data-earring="silver"]');
  await page.click('#swatchGrid [data-hex="#1F6E58"]');

  for (let i = 0; i < 48; i += 1) {
    const t = i / 47;
    const splitNorm = t < 0.55 ? lerp(0.76, 0.24, t / 0.55) : lerp(0.24, 0.50, (t - 0.55) / 0.45);
    await page.evaluate(async (s) => {
      await window.__RETINEX_DEMO__.setState({ splitNorm: s });
    }, splitNorm);
    const fp = path.join(TMP_DIR, `frame_${String(frameIdx).padStart(4, '0')}.png`);
    await page.screenshot({ path: fp });
    frameIdx += 1;
  }

  // ACT 2 (~2.1s = 50 frames): Stage 2 Full-Body Multi-Piece Deconstruction & Per-Piece Recoloring
  await page.click('#navStage2Btn');
  await page.waitForFunction(
    () => document.querySelectorAll('#s2PiecesGrid [data-piece-id]').length >= 3,
    null,
    { timeout: 35000 },
  );
  await page.waitForTimeout(200);
  await snapFrames(10);

  const pieceIds = await page.evaluate(() =>
    Array.from(document.querySelectorAll('#s2PiecesGrid [data-piece-id]')).map((b) => b.dataset.pieceId),
  );
  const setPieceHex = async (pid, hex) => {
    await page.click(`#s2PiecesGrid [data-piece-id="${pid}"]`);
    await page.fill('#s2HexInput', hex);
    await page.dispatchEvent('#s2HexInput', 'input');
  };

  if (pieceIds[0]) { await setPieceHex(pieceIds[0], '#A29382'); await snapFrames(13); }
  if (pieceIds[1]) { await setPieceHex(pieceIds[1], '#B38432'); await snapFrames(13); }
  if (pieceIds[2]) { await setPieceHex(pieceIds[2], '#3D464D'); await snapFrames(14); }
  if (pieceIds[3]) { await setPieceHex(pieceIds[3], '#6E5644'); }

  // ACT 3 (~1.6s = 38 frames): 3:4 Editorial Lookbook Card Studio (Magazine Cover & 3-Way Tonal Study)
  await page.click('#openCardStudioS2Btn');
  await page.waitForTimeout(300);

  const cardDataUrls = {};
  for (const tpl of ['anatomy', 'triptych', 'hangtag', 'magazine']) {
    await page.click(`#cardTemplateTabs [data-tpl-id="${tpl}"]`);
    await page.waitForTimeout(180);
    cardDataUrls[tpl] = await page.getAttribute('#proofPreviewImg', 'src');
  }

  await page.click('#cardTemplateTabs [data-tpl-id="magazine"]');
  await page.waitForTimeout(150);
  await snapFrames(19);
  await page.click('#cardTemplateTabs [data-tpl-id="triptych"]');
  await page.waitForTimeout(150);
  await snapFrames(19);
  await page.close();

  // Render 4-Up Editorial Lookbook Showcase PNG (1440 x 540)
  const galleryPage = await browser.newPage({
    viewport: { width: 1400, height: 540 },
    deviceScaleFactor: 2,
  });
  await galleryPage.setContent(`
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body {
          width: 1400px;
          height: 540px;
          background-color: #efe8dc;
          background-image:
            linear-gradient(to right, rgba(92, 78, 62, 0.09) 1px, transparent 1px),
            linear-gradient(to bottom, rgba(92, 78, 62, 0.09) 1px, transparent 1px);
          background-size: 22px 22px;
          padding: 20px 26px;
          font-family: "SF Mono", ui-monospace, Menlo, monospace;
          color: #26201a;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
        }
        .head {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding-bottom: 10px;
          border-bottom: 1.5px dashed #8c7a67;
        }
        .head b { font-size: 14px; letter-spacing: -0.02em; }
        .head span { font-size: 11.5px; color: #ad4628; font-weight: 700; }
        .cards {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 18px;
          margin-top: 14px;
          flex: 1;
          align-items: center;
        }
        .item {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 8px;
        }
        .item img {
          height: 416px;
          width: auto;
          border-radius: 4px;
          border: 1.5px solid #26201a;
          box-shadow: 4px 4px 0 rgba(38, 32, 26, 0.2);
          display: block;
        }
        .cap {
          font-size: 11.5px;
          font-weight: 750;
          color: #26201a;
        }
      </style>
    </head>
    <body>
      <div class="head">
        <b>1-Click 3:4 Editorial Lookbook Cards (1080 × 1440 PNG · Zero Watermark · ΔE = 0.00 Real Face)</b>
        <span>2.5D Try-On Atelier · MIT Open Source</span>
      </div>
      <div class="cards">
        <div class="item"><img src="${cardDataUrls.anatomy}" /><div class="cap">01 · Outfit Color &amp; Weave Anatomy</div></div>
        <div class="item"><img src="${cardDataUrls.triptych}" /><div class="cap">02 · Same-Face 3-Way Tonal Study</div></div>
        <div class="item"><img src="${cardDataUrls.hangtag}" /><div class="cap">03 · Polaroid &amp; Stapled Swatch Tag</div></div>
        <div class="item"><img src="${cardDataUrls.magazine}" /><div class="cap">04 · ATELIER Issue Cover Poster</div></div>
      </div>
    </body>
    </html>
  `);
  const showcasePath = path.join(ASSETS_DIR, 'lookbook-cards-4up.png');
  await galleryPage.screenshot({ path: showcasePath });
  await galleryPage.close();
  console.log(`✔ Saved ${path.relative(REPO_ROOT, showcasePath)}`);

  // Encode 2-pass GIF & H.264 MP4
  const inputPattern = path.join(TMP_DIR, 'frame_%04d.png');
  const palettePath = path.join(TMP_DIR, 'palette.png');
  const gifPath = path.join(ASSETS_DIR, 'before-after-5s.gif');
  const mp4Path = path.join(ASSETS_DIR, 'before-after-5s.mp4');

  execFileSync(
    'ffmpeg',
    [
      '-y',
      '-framerate',
      String(fps),
      '-i',
      inputPattern,
      '-vf',
      'scale=920:-2:flags=lanczos,palettegen=max_colors=256:stats_mode=full',
      palettePath,
    ],
    { stdio: 'ignore' },
  );

  execFileSync(
    'ffmpeg',
    [
      '-y',
      '-framerate',
      String(fps),
      '-i',
      inputPattern,
      '-i',
      palettePath,
      '-lavfi',
      'scale=920:-2:flags=lanczos[x];[x][1:v]paletteuse=dither=sierra2_4a:diff_mode=rectangle',
      '-loop',
      '0',
      gifPath,
    ],
    { stdio: 'ignore' },
  );
  console.log(`✔ Saved ${path.relative(REPO_ROOT, gifPath)}`);

  execFileSync(
    'ffmpeg',
    [
      '-y',
      '-framerate',
      String(fps),
      '-i',
      inputPattern,
      '-c:v',
      'libx264',
      '-pix_fmt',
      'yuv420p',
      '-crf',
      '18',
      '-preset',
      'slow',
      '-movflags',
      '+faststart',
      mp4Path,
    ],
    { stdio: 'ignore' },
  );
  console.log(`✔ Saved ${path.relative(REPO_ROOT, mp4Path)}`);
}

async function main() {
  fs.mkdirSync(ASSETS_DIR, { recursive: true });
  fs.rmSync(TMP_DIR, { recursive: true, force: true });
  fs.mkdirSync(TMP_DIR, { recursive: true });

  const originFlagIdx = process.argv.indexOf('--origin');
  const externalOrigin = originFlagIdx >= 0 ? process.argv[originFlagIdx + 1] : '';

  const { chromium } = await loadPlaywright();
  const localSrv = externalOrigin ? null : await startStaticServer(REPO_ROOT);
  const origin = externalOrigin || localSrv.origin;

  const browser = await chromium.launch({ headless: true });
  try {
    await renderStaticComparisonMatrix(browser, origin);
    if (!process.argv.includes('--png-only')) {
      await render4UpLookbookShowcaseAndHeroVideo(browser, origin);
    }
  } finally {
    await browser.close();
    if (localSrv) localSrv.server.close();
    fs.rmSync(TMP_DIR, { recursive: true, force: true });
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
