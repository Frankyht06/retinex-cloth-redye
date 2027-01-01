import {
  boxBlurSeparable,
  extractFoldField,
  parseHexRgb,
  redyeImageData,
  srgbToLab,
} from '../dist/retinex-redye.js';
import {
  BYOK_PROVIDERS,
  EARRING_CATALOG,
  EYEWEAR_CATALOG,
  HALF_BODY_EXPANSION_TEMPLATES,
  PRESET_PORTRAIT_ANCHORS,
  STAGE2_FABRICS,
  VIBE_RECIPES,
  cutoutUploadedAccessory,
  detectAndFrameUserPortrait,
  detectFaceAnchorsOnCanvas,
  draw25DEarrings,
  draw25DEyewear,
  draw25DXRayOverlay,
  getLocalProxyCapabilities,
  runStage2ByokBake,
} from './atelier-tryon-layers.js?v=33';
import {
  LOOKBOOK_CARD_TEMPLATES,
  renderLookbookCardDataUrl,
} from './atelier-lookbook-cards.js?v=33';
import {
  S2_H,
  S2_W,
  buildVirtualExpansionPieces,
  compositeMultiPieceDraftCanvas,
  deconstructFullBodyPieces,
  drawDraftingMatBackground,
  drawPieceCalloutsOverlay,
  frameFullBodyOnBoard,
  hitTestStage2Piece,
} from './stage2-fullbody.js?v=33';

const SWATCHES = [
  { hex: '#1F6E58', name: 'Emerald Pine', nameZh: '松石祖母绿' },
  { hex: '#6B8E78', name: 'Dusty Sage', nameZh: '鼠尾草灰绿' },
  { hex: '#1E3A5F', name: 'Midnight Navy', nameZh: '午夜藏青' },
  { hex: '#2B59C3', name: 'Cobalt Ultramarine', nameZh: '克莱因钴蓝' },
  { hex: '#6FA3D2', name: 'Oxford Sky', nameZh: '牛津雾霾蓝' },
  { hex: '#7A4E9D', name: 'Royal Amethyst', nameZh: '鸢尾紫晶' },
  { hex: '#B39BC8', name: 'Lavender Mist', nameZh: '薄雾薰衣草' },
  { hex: '#6E2639', name: 'Burgundy Wine', nameZh: '勃艮第酒红' },
  { hex: '#C83E4D', name: 'Crimson Madder', nameZh: '茜草绯红' },
  { hex: '#E06D70', name: 'Coral Rose', nameZh: '珊瑚蔷薇' },
  { hex: '#D8A1A6', name: 'Blush Quartz', nameZh: '烟粉石英' },
  { hex: '#C96A3B', name: 'Burnt Terracotta', nameZh: '焦糖赤陶' },
  { hex: '#D49B38', name: 'Ochre Mustard', nameZh: '复古芥末黄' },
  { hex: '#6E5644', name: 'Espresso Umber', nameZh: '意式深咖' },
  { hex: '#A5978B', name: 'Warm Taupe', nameZh: '暖调灰褐' },
  { hex: '#E2D4BC', name: 'Raw Oat Ecru', nameZh: '原色燕麦白' },
];

const BENCH_SPECS = {
  ivory: {
    label: 'Ivory Crewneck',
    labelZh: '象牙白卫衣',
    photoUrl: './samples/ivory.jpg',
    maskUrl: './samples/ivory-mask.png',
  },
  'jet-black': {
    label: 'Black Merino Knit',
    labelZh: '纯黑精纺针织',
    photoUrl: './samples/jet-black.jpg',
    maskUrl: './samples/jet-black-mask.png',
  },
  heather: {
    label: 'Heather Top',
    labelZh: '麻灰长袖',
    photoUrl: './samples/heather.jpg',
    maskUrl: './samples/heather-mask.png',
  },
};

const FABRIC_LABELS = {
  'matte-knit': 'Matte Knit',
  'silk-satin': 'Silk Satin',
  'woven-linen': 'Woven Linen',
};
const FABRIC_LABELS_ZH = {
  'matte-knit': '哑光羊绒针织',
  'silk-satin': '真丝缎面',
  'woven-linen': '粗纺亚麻',
};

const I18N = {
  en: {
    kicker: 'OPEN-SOURCE 2.5D OPTICAL TRY-ON WORKFLOW',
    appTitle: '2.5D Try-On Atelier',
    appSub: 'ΔE = 0 FACE LOCK · ~300 LOC RETINEX CORE · MIT',
    brandByline: 'by LookNotes ↗',
    s1Title: '60fps 2.5D Optical Styling Draft',
    s1Sub: 'Eyewear + Ear Metal + CIELAB Retinex Dye · 0 Token',
    s1Badge: 'FREE LOCAL',
    s2Title: '✂️ Full-Body Piece Deconstruction & AI Outfit Render',
    s2Sub: 'Auto-Detect Coat / Top / Pants / Skirt / Scarf · Per-Piece Dye',
    s2Badge: 'FULL-BODY →',
    benchIvory: 'Ivory Tee',
    benchBlack: 'Black Knit',
    benchHeather: 'Heather Top',
    xrayBtn: '🔬 2.5D X-Ray',
    uploadBtn: '📷 Upload Your Portrait',
    dropBanner: 'Drop Frontal Portrait for 60fps 2.5D Try-On',
    curtainTag: '⇄ Curtain:',
    modeBefore: 'Original Face',
    modeDuel: '⚔️ Look A vs B',
    modeHsl: '✕ Naive HSL',
    pinBtn: '📌 Pin Right → Left',
    saveProofBtn: '📇 Export 3:4 Card',
    footerRight: 'Drag ⇄ curtain across face · Zero GPU / Zero Upload',
    z1Title: '⚡ QUICK PRESETS',
    z1Meta: '1-Click Full Look',
    z2Title: '👓 2.5D ACCESSORIES',
    eyewearHeading: 'Eyewear Frame',
    frNone: 'None',
    frTitanium: 'Titanium',
    frTortoise: 'Tortoise',
    frGoldWire: 'Gold Wire',
    frJet: 'Jet Frame',
    uploadFrameBtn: '+ Upload',
    customFrameChip: '✓ Custom Uploaded Frame',
    frameSizeLbl: 'Size',
    framePosLbl: 'Y-Pos',
    earHeading: 'Ear Jewelry Finish',
    uploadEarBtn: '+ Upload',
    customEarChip: '✓ Custom Uploaded Earring',
    erNone: 'Bare',
    erSilver: 'Silver',
    erGold: 'Gold',
    erPearl: 'Pearl',
    earSizeLbl: 'Earring Size',
    z3Title: '🎨 GARMENT DYE & WEAVE',
    weaveHeading: 'Fabric BRDF Weave',
    fabKnit: 'Matte Knit',
    fabSilk: 'Silk Satin',
    fabLinen: 'Woven Linen',
    ticketKicker: 'NEXT STEP · UNLOCK FULL-BODY MULTI-PIECE DYE & AI RENDER',
    goStage2Btn: '✂️ Full-Body Piece Dye',
    s2Card1Title: '✂️ OUTFIT PIECE DECONSTRUCTION',
    backStage1Btn: '← Stage 1',
    s2DarkroomTitle: '✨ FULL-BODY AI OUTFIT RENDER',
    s2ViewTag: '✂️ Full-Body:',
    s2ViewDraft: '🎨 Multi-Piece Dye',
    s2ViewSplitDraft: '⇄ Draft vs ✨ AI',
    s2ViewFull: '✨ Full AI Outfit',
    s2SilDrawerSum: '➕ Change / Expand Silhouettes (Coat · Pants · Skirt)',
    s2ExpOuterLbl: 'Outer Layer Silhouette',
    s2ExpBottomLbl: 'Bottoms (Pants / Skirt)',
    s2ResetPieceBtn: '↺ Original',
    s2FabricHeading: 'Piece Textile Weave',
    s2ExportCardBtn: '📇 Export 3:4 Editorial Lookbook Card (4 Templates)',
    byokDrawerSum: '⚙️ Switch Model / Custom BYOK API Key',
    lblProvider: 'Studio Image Render Engine',
    lblApiKey: 'Your API Key (Browser LocalStorage Only)',
    lblModel: 'Model / Endpoint ID',
    lblBaseUrl: 'API Base URL',
    byokNote: 'Sends your multi-piece recolored full-body visual anchor + per-piece #HEX textile specs to render photorealistic 3D drape & lighting in 1 call.',
    mTabDye: '🎨 Garment Dye',
    mTabFrames: '👓 Eyewear & Ear',
    mTabLooks: '⚡ Quick Looks',
    mTabS2Dye: '✂️ Piece Dye',
    mTabS2Render: '⚡ AI Render',
    s1ToS2Desc: 'Auto-split coat, inner top, pants & shoes for per-piece 60fps dye & optional BYOK render',
    s1FunnelTitle: 'Which colors actually flatter your skin undertone?',
    s1FunnelBody: 'Free AI 16-season personal color analysis, facial frame fit & undertone palette (zero API key)',
    s1FunnelCta: 'Personal Color Analysis ↗',
    funnelTitle: 'Not sure if gold or silver hardware & warm or cool tones suit you?',
    funnelBody: 'Free optical undertone test for gold vs. silver jewelry, eyewear metals & wardrobe color harmony:',
    funnelCta: 'Gold vs. Silver Undertone Test ↗',
    proofModalTitle: '📇 3:4 Editorial Lookbook Card Studio',
    closeBtn: '✕ Close',
    proofMeta: '1080 × 1440 (3:4 Social Ready PNG) · True Face Pixels (ΔE = 0.00)',
    downloadProofBtn: '⬇️ Download 3:4 Card PNG',
    cardFunnelPrompt: '✨ Explore 16-season color palettes, undertone & eyewear styling playbooks:',
    cardFunnelCta: 'LookNotes Color & Style Guides →',
  },
  zh: {
    kicker: 'OPEN-SOURCE 2.5D 光学试穿戴开源工作流',
    appTitle: '2.5D 光学试穿戴工坊',
    appSub: 'ΔE = 0 真脸锁死 · ~300 LOC RETINEX 核心 · MIT',
    brandByline: 'LookNotes 出品 ↗',
    s1Title: '60fps 2.5D 实时调装台 (Optical Draft)',
    s1Sub: '2.5D 镜框 + 耳饰金属 + CIELAB 织物染色 · 0 Token',
    s1Badge: '本地免费',
    s2Title: '✂️ 全身单品拆解 · 分区换色与 AI 穿搭渲染',
    s2Sub: '自动识别外套 / 内搭 / 裤子 / 半裙 / 围巾 · 有几件拆几件逐一改色渲染',
    s2Badge: '全身拆解 →',
    benchIvory: '象牙白卫衣',
    benchBlack: '纯黑针织',
    benchHeather: '麻灰长袖',
    xrayBtn: '🔬 2.5D 图层透视',
    uploadBtn: '📷 上传正面人像',
    dropBanner: '拖入正面露脸人像，开启 60fps 2.5D 实时试穿戴',
    curtainTag: '⇄ 滑帘对比:',
    modeBefore: '原图真脸',
    modeDuel: '⚔️ 双造型 PK',
    modeHsl: '✕ 传统 HSL',
    pinBtn: '📌 钉住右造型 → 左帘',
    saveProofBtn: '📇 冲印穿搭样卡',
    footerRight: '在脸部拖动 ⇄ 分割帘实时对比 · 0 上传纯本地',
    z1Title: '⚡ 一键风格套装 · PRESETS',
    z1Meta: '整套三件一键套用',
    z2Title: '👓 2.5D 配饰 · 镜框与耳饰',
    eyewearHeading: '2.5D 镜框款式 (EYEWEAR)',
    frNone: '无框',
    frTitanium: '冷银钛架',
    frTortoise: '琥珀玳瑁',
    frGoldWire: '香槟金丝',
    frJet: '墨黑窄框',
    uploadFrameBtn: '+ 上传镜框',
    customFrameChip: '✓ 已选自定义上传镜框',
    frameSizeLbl: '尺寸',
    framePosLbl: '高低',
    earHeading: '耳饰金属光泽 (EAR METAL)',
    uploadEarBtn: '+ 上传耳饰',
    customEarChip: '✓ 已选自定义上传耳饰',
    erNone: '不戴',
    erSilver: '拉丝银',
    erGold: '香槟金',
    erPearl: '温润珍珠',
    earSizeLbl: '耳饰尺寸',
    z3Title: '🎨 衣领染坊 · 颜色与面料',
    weaveHeading: '织物反射肌理 (BRDF WEAVE)',
    fabKnit: '哑光羊绒',
    fabSilk: '真丝缎面',
    fabLinen: '粗纺亚麻',
    ticketKicker: 'NEXT STEP · 解锁全身画幅与多单品自由拆解换色',
    goStage2Btn: '✂️ 全身单品拆解',
    s2Card1Title: '✂️ 全身单品自由拆解',
    backStage1Btn: '← 返回半身台',
    s2DarkroomTitle: '✨ AI 全身穿搭光影渲染',
    s2ViewTag: '✂️ 全身视图:',
    s2ViewDraft: '🎨 分区调色台',
    s2ViewSplitDraft: '⇄ 草稿 vs ✨ AI 成片',
    s2ViewFull: '✨ AI 全身成片',
    s2SilDrawerSum: '➕ 更换或延展全身款式（外套 · 裤装 · 半裙）',
    s2ExpOuterLbl: '叠穿外套款式',
    s2ExpBottomLbl: '下装款式（裤 / 裙）',
    s2ResetPieceBtn: '↺ 恢复原色',
    s2FabricHeading: '当前单品面料材质',
    s2ExportCardBtn: '📇 冲印 3:4 穿搭手稿样卡（4 款杂志模板）',
    byokDrawerSum: '⚙️ 切换生图模型 · 自定义 BYOK Key',
    lblProvider: '选择 AI 穿搭光影渲染模型',
    lblApiKey: '填入你的 API Key (仅存本地浏览器)',
    lblModel: '模型 / 推理接入点 ID',
    lblBaseUrl: '接口地址 Base URL',
    byokNote: '将左侧多单品分区调色后的全身锚点与每件衣服的 #HEX 面料规格一次性送入引擎，渲染真实 3D 全身穿搭光影。',
    mTabDye: '🎨 染织换色',
    mTabFrames: '👓 镜框耳饰',
    mTabLooks: '⚡ 灵感配方',
    mTabS2Dye: '✂️ 单品换色',
    mTabS2Render: '⚡ AI 渲染',
    s1ToS2Desc: '自动拆解外套、内搭、裤装与鞋履，逐件 60fps 改色并支持可选 BYOK 渲染',
    s1FunnelTitle: '纠结哪款色号真正显白衬肤色？',
    s1FunnelBody: '免填 Key 测 16 型四季色彩专属色卡、肤色冷暖与脸型配镜方案',
    s1FunnelCta: 'AI 肤色四季色彩测试 ↗',
    funnelTitle: '拿不准自己更衬金饰银饰与冷暖色系？',
    funnelBody: '免配置实测皮肤冷暖底色，看看金框还是银框、暖调还是冷调穿搭更提气色：',
    funnelCta: '测金饰 vs 银饰肤色适配 ↗',
    proofModalTitle: '📇 3:4 穿搭样卡冲印室 · 4 款社媒直发模板',
    closeBtn: '✕ 关闭',
    proofMeta: '1080 × 1440 (3:4 小红书 / 社媒直发 PNG) · 真脸像素 100% 零篡改',
    downloadProofBtn: '⬇️ 下载 3:4 穿搭样卡 PNG',
    cardFunnelPrompt: '✨ 查阅 16 型四季色彩色卡、肤色冷暖与脸型配镜深度指南：',
    cardFunnelCta: '浏览 LookNotes 色彩穿搭指南 →',
  },
};
const LANG_STORAGE_KEY = 'atelier_25d_lang_v1';

const TRANSFORMERS_CDN =
  'https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.4.0/dist/transformers.min.js';
const TRANSFORMERS_WASM_CDN =
  'https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.4.0/dist/';
const SEGFORMER_MODEL_ID = 'Xenova/segformer_b2_clothes';

const VISION_CDN = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/vision_bundle.mjs';
const VISION_WASM = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm';
const MULTICLASS_MODEL =
  'https://storage.googleapis.com/mediapipe-models/image_segmenter/selfie_multiclass_256x256/float32/latest/selfie_multiclass_256x256.tflite';

const BYOK_STORAGE_KEY = 'atelier_25d_byok_prefs_v1';

const canvas = document.getElementById('stageCanvas');
const ctx = canvas.getContext('2d', { willReadFrequently: true });
const canvasWrap = document.getElementById('canvasWrap');
const stageCard = document.getElementById('stageCard');
const splitLine = document.getElementById('splitLine');
const hudLeft = document.getElementById('hudLeft');
const hudRight = document.getElementById('hudRight');
const statusToast = document.getElementById('statusToast');
const perfReadout = document.getElementById('perfReadout');
const albedoReadout = document.getElementById('albedoReadout');
const labReadout = document.getElementById('labReadout');
const swatchNameEl = document.getElementById('swatchName');
const headerDyeBox = document.getElementById('headerDyeBox');
const accessoryReadout = document.getElementById('accessoryReadout');
const eyewearActiveLabel = document.getElementById('eyewearActiveLabel');
const earringActiveLabel = document.getElementById('earringActiveLabel');
const pinnedSummaryEl = document.getElementById('pinnedSummary');
const lockBadge = document.getElementById('lockBadge');
const colorPicker = document.getElementById('colorPicker');
const hexInput = document.getElementById('hexInput');
const hueSlider = document.getElementById('hueSlider');
const toneSlider = document.getElementById('toneSlider');
const swatchGrid = document.getElementById('swatchGrid');
const vibeGrid = document.getElementById('vibeGrid');
const garmentPiecesBar = document.getElementById('garmentPiecesBar');
const xrayBtn = document.getElementById('xrayBtn');
const fitNudgeRow = document.getElementById('fitNudgeRow');
const frameScaleSlider = document.getElementById('frameScaleSlider');
const frameScaleVal = document.getElementById('frameScaleVal');
const frameOffsetSlider = document.getElementById('frameOffsetSlider');
const customEyewearInput = document.getElementById('customEyewearInput');
const customEyewearChip = document.getElementById('customEyewearChip');
const customEyewearThumb = document.getElementById('customEyewearThumb');
const earringFitRow = document.getElementById('earringFitRow');
const earringScaleSlider = document.getElementById('earringScaleSlider');
const earringScaleVal = document.getElementById('earringScaleVal');
const customEarringInput = document.getElementById('customEarringInput');
const customEarringChip = document.getElementById('customEarringChip');
const customEarringThumb = document.getElementById('customEarringThumb');
const navStage1Btn = document.getElementById('navStage1Btn');
const navStage2Btn = document.getElementById('navStage2Btn');
const stage1Controls = document.getElementById('stage1Controls');
const stage1DispatchStrip = document.getElementById('stage1DispatchStrip');
const stage2Controls = document.getElementById('stage2Controls');
const mobileS1Tabs = document.getElementById('mobileS1Tabs');
const mobileS2Tabs = document.getElementById('mobileS2Tabs');
const stage1CurtainBar = document.getElementById('stage1CurtainBar');
const stage2ViewBar = document.getElementById('stage2ViewBar');
const s2ViewGroup = document.getElementById('s2ViewGroup');
const s2ProvenanceBadge = document.getElementById('s2ProvenanceBadge');
const toggleCalloutsBtn = document.getElementById('toggleCalloutsBtn');
const s2DetectedCountMeta = document.getElementById('s2DetectedCountMeta');
const s2PiecesGrid = document.getElementById('s2PiecesGrid');
const s2SilhouetteDrawer = document.getElementById('s2SilhouetteDrawer');
const s2ExpOuterSelect = document.getElementById('s2ExpOuterSelect');
const s2ExpBottomSelect = document.getElementById('s2ExpBottomSelect');
const s2Card2Title = document.getElementById('s2Card2Title');
const s2ResetPieceBtn = document.getElementById('s2ResetPieceBtn');
const s2SwatchGrid = document.getElementById('s2SwatchGrid');
const s2HueSlider = document.getElementById('s2HueSlider');
const s2ToneSlider = document.getElementById('s2ToneSlider');
const s2ColorPicker = document.getElementById('s2ColorPicker');
const s2HexInput = document.getElementById('s2HexInput');
const s2PieceStatusReadout = document.getElementById('s2PieceStatusReadout');
const s2ActiveFabricLabel = document.getElementById('s2ActiveFabricLabel');
const s2FabricGroup = document.getElementById('s2FabricGroup');
const s2MultiRecipeSummary = document.getElementById('s2MultiRecipeSummary');
const openCardStudioS2Btn = document.getElementById('openCardStudioS2Btn');
const cardTemplateTabs = document.getElementById('cardTemplateTabs');
const s2EngineMeta = document.getElementById('s2EngineMeta');
const byokDrawer = document.getElementById('byokDrawer');
const developingHud = document.getElementById('developingHud');
const developingText = document.getElementById('developingText');
const developingTimer = document.getElementById('developingTimer');
const washiTape = document.getElementById('washiTape');
const ticketSwatch = document.getElementById('ticketSwatch');
const ticketRecipeText = document.getElementById('ticketRecipeText');
const s2RecipeSwatch = document.getElementById('s2RecipeSwatch');
const s2RecipeTitle = document.getElementById('s2RecipeTitle');
const s2RecipeSub = document.getElementById('s2RecipeSub');

const W = canvas.width;
const H = canvas.height;

const urlLang = new URLSearchParams(window.location.search).get('lang');
const savedLang = (() => {
  try { return localStorage.getItem(LANG_STORAGE_KEY); } catch { return null; }
})();
const initialLang =
  urlLang === 'zh' || urlLang === 'en'
    ? urlLang
    : savedLang === 'zh' || savedLang === 'en'
      ? savedLang
      : 'en';

const state = {
  lang: initialLang, // 'en' | 'zh'
  workflowStage: 1, // 1 | 2
  benchmark: 'ivory',
  targetHex: '#1E3A5F',
  swatchName: 'Midnight Navy',
  fabric: 'matte-knit',
  eyewear: 'titanium',
  earring: 'silver',
  customEyewearAsset: null,
  customEarringAsset: null,
  frameScale: 1.0,
  earringScale: 1.0,
  frameOffsetY: 0,
  leftMode: 'before', // 'before' | 'duel' | 'naive-hsl'
  splitNorm: 0.46,
  xray: false,
  hue: 214,
  sat: 0.52,
  light: 0.25,
  activeVibeId: 'cool-intellectual',
  s2ViewMode: 'draft', // 'draft' | 'split-draft' | 'full-baked'
  s2ShowCallouts: true,
  cardTemplateId: 'anatomy', // 'anatomy' | 'triptych' | 'hangtag' | 'magazine'
  bakedProviderTag: '',
  pinnedLook: {
    hex: '#C96A3B',
    swatchName: 'Burnt Terracotta',
    fabric: 'woven-linen',
    eyewear: 'tortoise',
    earring: 'gold',
    customEyewearAsset: null,
    customEarringAsset: null,
    frameScale: 1.0,
    earringScale: 1.0,
    frameOffsetY: 0,
  },
};

const presetCache = new Map();
let segmenterPromise = null;
let segFormerPromise = null;

let sourceBuffer = new Uint8ClampedArray(W * H * 4);
let outputImageData = ctx.createImageData(W, H);
let duelLeftBuffer = new Uint8ClampedArray(W * H * 4);
let duelLeftDirty = true;

let foldField = null;
let currentAnchors = PRESET_PORTRAIT_ANCHORS.ivory;
let customImageBitmap = null;
let parsedPieces = [];
let activePieceId = 0;
let toastTimer = null;
const SHOWCASE_BENCHMARKS = new Set(['ivory', 'jet-black', 'heather']);
const s2SessionCache = new Map();
let s2Session = null;
let s2PrepareGen = 0;
let s2ContourPulseUntil = 0;
let localProxyCaps = { proxy: false };
let developingTimerId = null;
let uploadGen = 0;
let lastPortraitStage1CropRatio = 1.0;

function drawImageCoverRect(targetCtx, img, dx, dy, dstW, dstH) {
  const iw = img.naturalWidth || img.width || dstW;
  const ih = img.naturalHeight || img.height || dstH;
  const scale = Math.max(dstW / Math.max(1, iw), dstH / Math.max(1, ih));
  const sw = dstW / scale;
  const sh = dstH / scale;
  const sx = (iw - sw) * 0.5;
  const sy = (ih - sh) * 0.5;
  targetCtx.drawImage(img, sx, sy, sw, sh, dx, dy, dstW, dstH);
}

function getSubjectKey() {
  return state.benchmark === 'custom' ? `custom-${uploadGen}` : state.benchmark;
}

function getStage2PiecesSignature(sess) {
  if (!sess) return '';
  const pSig = sess.pieces
    .map((p) => `${p.id}:${p.keepOriginal ? 'orig' : p.targetHex}:${p.fabric}:${p.promptSilhouette || ''}`)
    .join(';');
  return `${sess.subjectKey}|${state.eyewear}|${state.earring}|${sess.silhouetteChangedForExpand ? 'exp' : 'in'}|${pSig}`;
}

function hasValidStage2AiRender() {
  return Boolean(
    s2Session &&
      s2Session.bakedBoardCanvas &&
      s2Session.bakedPiecesSignature === getStage2PiecesSignature(s2Session),
  );
}

function clamp(v, min, max) {
  return v < min ? min : v > max ? max : v;
}

function showStatusToast(text, durationMs = 0) {
  if (toastTimer) clearTimeout(toastTimer);
  statusToast.textContent = text;
  statusToast.classList.add('visible');
  if (durationMs > 0) {
    toastTimer = setTimeout(() => {
      statusToast.classList.remove('visible');
    }, durationMs);
  }
}

function hideStatusToast() {
  if (toastTimer) clearTimeout(toastTimer);
  statusToast.classList.remove('visible');
}

function rgbToHsl(r, g, b) {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const l = (max + min) * 0.5;
  const d = max - min;
  if (d === 0) return [0, 0, l];
  const s = d / (1 - Math.abs(2 * l - 1));
  let h = 0;
  if (max === rn) h = ((gn - bn) / d + (gn < bn ? 6 : 0)) * 60;
  else if (max === gn) h = ((bn - rn) / d + 2) * 60;
  else h = ((rn - gn) / d + 4) * 60;
  return [Math.round(h) % 360, s, l];
}

function hslToHex(hDeg, s, l) {
  const h = ((hDeg % 360) + 360) % 360;
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const hp = h / 60;
  const x = c * (1 - Math.abs((hp % 2) - 1));
  const m = l - c * 0.5;
  const [r1, g1, b1] =
    hp < 1 ? [c, x, 0] : hp < 2 ? [x, c, 0] : hp < 3 ? [0, c, x] : hp < 4 ? [0, x, c] : hp < 5 ? [x, 0, c] : [c, 0, x];
  const toHex = (v) => clamp(Math.round((v + m) * 255), 0, 255).toString(16).padStart(2, '0');
  return `#${toHex(r1)}${toHex(g1)}${toHex(b1)}`.toUpperCase();
}

function updateToneTrackGradient() {
  const midHex = hslToHex(state.hue, Math.max(0.45, state.sat), 0.5);
  const darkHex = hslToHex(state.hue, Math.max(0.35, state.sat), 0.16);
  const lightHex = hslToHex(state.hue, Math.max(0.3, state.sat * 0.75), 0.88);
  toneSlider.style.backgroundImage = `linear-gradient(to right, ${darkHex} 0%, ${midHex} 50%, ${lightHex} 100%)`;
}

function loadImage(url) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const isRemote = /^https?:\/\//i.test(url);
    if (isRemote) img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => {
      if (isRemote && img.crossOrigin) {
        const retry = new Image();
        retry.onload = () => resolve(retry);
        retry.onerror = () => reject(new Error(`Failed to load ${url}`));
        retry.src = url;
        return;
      }
      reject(new Error(`Failed to load ${url}`));
    };
    img.src = url;
  });
}

async function getLazyClothingSegmenter() {
  if (!segmenterPromise) {
    segmenterPromise = (async () => {
      let bundleUrl = VISION_CDN;
      let wasmDir = VISION_WASM;
      let modelUrl = MULTICLASS_MODEL;
      try {
        const probe = await fetch('/__local_seg/vision_bundle.mjs', { method: 'HEAD' });
        if (probe.ok) {
          bundleUrl = `${window.location.origin}/__local_seg/vision_bundle.mjs`;
          wasmDir = `${window.location.origin}/__local_seg/wasm`;
          modelUrl = `${window.location.origin}/__local_seg/selfie_multiclass_256x256.tflite`;
        }
      } catch {
        // use public CDN
      }
      const mod = await import(bundleUrl);
      const vision = await mod.FilesetResolver.forVisionTasks(wasmDir);
      return await mod.ImageSegmenter.createFromOptions(vision, {
        baseOptions: { modelAssetPath: modelUrl },
        outputCategoryMask: false,
        outputConfidenceMasks: true,
      });
    })().catch((err) => {
      segmenterPromise = null;
      throw err;
    });
  }
  return segmenterPromise;
}

async function getLazySegFormerEngine() {
  if (!segFormerPromise) {
    segFormerPromise = (async () => {
      let tfUrl = TRANSFORMERS_CDN;
      let wasmDir = TRANSFORMERS_WASM_CDN;
      let useLocalModels = false;

      try {
        const probe = await fetch('/__local_ml/vendor/transformers.min.js', { method: 'HEAD' });
        if (probe.ok) {
          tfUrl = `${window.location.origin}/__local_ml/vendor/transformers.min.js`;
          wasmDir = `${window.location.origin}/__local_ml/vendor/`;
          useLocalModels = true;
        }
      } catch {
        // use public CDN
      }

      const tf = await import(tfUrl);
      const { env, pipeline, RawImage } = tf;
      env.allowRemoteModels = true;
      env.allowLocalModels = false;
      env.backends.onnx.wasm.wasmPaths = wasmDir;

      if (useLocalModels) {
        env.remoteHost = `${window.location.origin}/__local_ml/models/`;
        env.remotePathTemplate = '{model}/';
      } else {
        let host = 'https://huggingface.co/';
        try {
          host = await Promise.any([
            fetch(`https://hf-mirror.com/${SEGFORMER_MODEL_ID}/resolve/main/config.json`, { method: 'HEAD' }).then((r) => {
              if (!r.ok) throw new Error('mirror err');
              return 'https://hf-mirror.com/';
            }),
            fetch(`https://huggingface.co/${SEGFORMER_MODEL_ID}/resolve/main/config.json`, { method: 'HEAD' }).then((r) => {
              if (!r.ok) throw new Error('hf err');
              return 'https://huggingface.co/';
            }),
          ]);
        } catch {
          host = 'https://hf-mirror.com/';
        }
        env.remoteHost = host;
        env.remotePathTemplate = '{model}/resolve/{revision}/';
      }

      // Bind INT8 quantized ONNX strictly to SIMD WASM (safe across macOS Metal WebGPU & mobile browsers)
      const segPipeline = await pipeline('image-segmentation', SEGFORMER_MODEL_ID, {
        dtype: 'q8',
        device: 'wasm',
      });
      let inferChain = Promise.resolve();
      const runExclusive = (canvasEl) => {
        const next = inferChain.then(async () => {
          const rawImg = RawImage.fromCanvas(canvasEl);
          return await segPipeline(rawImg);
        });
        inferChain = next.catch(() => {});
        return next;
      };
      return { segPipeline, RawImage, runExclusive };
    })().catch((err) => {
      console.warn('[atelier-2.5d] SegFormer init error:', err);
      segFormerPromise = null;
      throw err;
    });
  }
  return segFormerPromise;
}

/**
 * O(N) 3-Channel Diagonal CIELAB Guided Image Filter (He et al., ECCV 2010):
 * Aligns coarse neural masks directly to 1px full-resolution collar & fabric seams (~3 ms).
 */
function guidedFilterStageMask(rawFloatMask, labBuf, drawBox, radius = 5, eps = 0.0018) {
  const n = W * H;
  const g0 = new Float32Array(n);
  const g1 = new Float32Array(n);
  const g2 = new Float32Array(n);
  for (let i = 0; i < n; i += 1) {
    g0[i] = labBuf[i * 3] * 0.01;
    g1[i] = labBuf[i * 3 + 1] / 65;
    g2[i] = labBuf[i * 3 + 2] / 65;
  }

  const meanP = boxBlurSeparable(rawFloatMask, W, H, radius);
  const mean0 = boxBlurSeparable(g0, W, H, radius);
  const mean1 = boxBlurSeparable(g1, W, H, radius);
  const mean2 = boxBlurSeparable(g2, W, H, radius);

  const tmp = new Float32Array(n);
  for (let i = 0; i < n; i += 1) tmp[i] = g0[i] * rawFloatMask[i];
  const corr0P = boxBlurSeparable(tmp, W, H, radius);
  for (let i = 0; i < n; i += 1) tmp[i] = g1[i] * rawFloatMask[i];
  const corr1P = boxBlurSeparable(tmp, W, H, radius);
  for (let i = 0; i < n; i += 1) tmp[i] = g2[i] * rawFloatMask[i];
  const corr2P = boxBlurSeparable(tmp, W, H, radius);

  for (let i = 0; i < n; i += 1) tmp[i] = g0[i] * g0[i];
  const corr00 = boxBlurSeparable(tmp, W, H, radius);
  for (let i = 0; i < n; i += 1) tmp[i] = g1[i] * g1[i];
  const corr11 = boxBlurSeparable(tmp, W, H, radius);
  for (let i = 0; i < n; i += 1) tmp[i] = g2[i] * g2[i];
  const corr22 = boxBlurSeparable(tmp, W, H, radius);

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

  const ma0 = boxBlurSeparable(a0, W, H, radius);
  const ma1 = boxBlurSeparable(a1, W, H, radius);
  const ma2 = boxBlurSeparable(a2, W, H, radius);
  const mb0 = boxBlurSeparable(b0, W, H, radius);

  const out = new Uint8Array(n);
  const xEnd = drawBox.dx + drawBox.dw;
  const yEnd = drawBox.dy + drawBox.dh;
  for (let y = drawBox.dy; y < yEnd; y += 1) {
    const row = y * W;
    for (let x = drawBox.dx; x < xEnd; x += 1) {
      const i = row + x;
      const q = ma0[i] * g0[i] + ma1[i] * g1[i] + ma2[i] * g2[i] + mb0[i];
      const t = clamp((q - 0.30) / 0.40, 0, 1);
      out[i] = Math.round(t * t * (3 - 2 * t) * 255);
    }
  }
  return out;
}

async function parsePortraitGarments(stageOffCanvas, rgba, drawBox) {
  const n = W * H;
  const { dx, dy, dw, dh } = drawBox;
  const labBuf = new Float32Array(n * 3);
  const lChan = new Float32Array(n);

  for (let i = 0; i < n; i += 1) {
    const o = i * 4;
    const [L, a, b] = srgbToLab(rgba[o], rgba[o + 1], rgba[o + 2]);
    labBuf[i * 3] = L;
    labBuf[i * 3 + 1] = a;
    labBuf[i * 3 + 2] = b;
    lChan[i] = L;
  }

  const cropCanvas = document.createElement('canvas');
  cropCanvas.width = dw;
  cropCanvas.height = dh;
  cropCanvas.getContext('2d').drawImage(stageOffCanvas, dx, dy, dw, dh, 0, 0, dw, dh);

  const mpClothNet = new Float32Array(n);
  const mpVeto = new Uint8Array(n);
  let hasMp = false;

  const mpTask = (async () => {
    try {
      const mpSeg = await getLazyClothingSegmenter();
      const res = mpSeg.segment(stageOffCanvas);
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

      for (let y = dy; y < dy + dh; y += 1) {
        const fy = clamp(((y + 0.5) / H) * mH - 0.5, 0, mH - 1.001);
        const y0 = Math.floor(fy);
        const y1 = Math.min(mH - 1, y0 + 1);
        const wy = fy - y0;
        for (let x = dx; x < dx + dw; x += 1) {
          const fx = clamp(((x + 0.5) / W) * mW - 0.5, 0, mW - 1.001);
          const x0 = Math.floor(fx);
          const x1 = Math.min(mW - 1, x0 + 1);
          const wx = fx - x0;
          const bilerp = (arr) =>
            (arr[y0 * mW + x0] * (1 - wx) + arr[y0 * mW + x1] * wx) * (1 - wy) +
            (arr[y1 * mW + x0] * (1 - wx) + arr[y1 * mW + x1] * wx) * wy;

          const idx = y * W + x;
          mpClothNet[idx] = bilerp(pCloth) - bilerp(pBg) * 0.85;
          if (Math.max(bilerp(pBody), bilerp(pFace)) > 0.22 || bilerp(pHair) > 0.30 || bilerp(pAcc) > 0.20) {
            mpVeto[idx] = 1;
          }
        }
      }
      hasMp = true;
    } catch {
      hasMp = false;
    }
  })();

  let segOut = null;
  try {
    const ml = await getLazySegFormerEngine();
    segOut = await ml.runExclusive(cropCanvas);
  } catch (err) {
    console.warn('[atelier-2.5d] SegFormer error:', err);
  }
  await mpTask;

  const getCropMask = (label) => segOut?.find((s) => s.label === label)?.mask?.data || null;
  const cUpper = getCropMask('Upper-clothes');
  const cDress = getCropMask('Dress');
  const cPants = getCropMask('Pants');
  const cSkirt = getCropMask('Skirt');
  const cScarf = getCropMask('Scarf');

  const nonClothLabels = [
    'Face', 'Hair', 'Left-arm', 'Right-arm', 'Left-leg', 'Right-leg',
    'Left-shoe', 'Right-shoe', 'Bag', 'Belt', 'Sunglasses',
  ];
  const nonClothMasks = nonClothLabels.map(getCropMask).filter(Boolean);

  const stageUpper = new Uint8Array(n);
  const stageScarf = new Uint8Array(n);
  const stageLower = new Uint8Array(n);
  let upperCnt = 0;
  let scarfCnt = 0;
  let lowerCnt = 0;

  for (let cy = 0; cy < dh; cy += 1) {
    const sRow = (dy + cy) * W;
    const cRow = cy * dw;
    for (let cx = 0; cx < dw; cx += 1) {
      const si = sRow + dx + cx;
      const ci = cRow + cx;
      let excl = mpVeto[si] === 1;
      if (!excl) {
        for (const nm of nonClothMasks) {
          if (nm[ci] > 127) { excl = true; break; }
        }
      }
      if (excl) continue;

      if ((cUpper && cUpper[ci] > 127) || (cDress && cDress[ci] > 127)) {
        stageUpper[si] = 1;
        upperCnt += 1;
      } else if (cScarf && cScarf[ci] > 127) {
        stageScarf[si] = 1;
        scarfCnt += 1;
      } else if ((cPants && cPants[ci] > 127) || (cSkirt && cSkirt[ci] > 127)) {
        stageLower[si] = 1;
        lowerCnt += 1;
      }
    }
  }

  // Shield dangling white paper store price-tags inside non-white garments
  const chromaDenom = (L) => Math.max(52, L * 0.65 + 20);
  const clothUnion = new Float32Array(n);
  const weightedL = new Float32Array(n);
  for (let i = 0; i < n; i += 1) {
    const isC = stageUpper[i] || stageScarf[i] || stageLower[i] ? 1 : 0.04;
    clothUnion[i] = isC;
    weightedL[i] = lChan[i] * isC;
  }
  const blurWL = boxBlurSeparable(weightedL, W, H, 22);
  const blurW = boxBlurSeparable(clothUnion, W, H, 22);

  function buildGuidedPiece(label, bin) {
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
    if (cnt < 80) return null;
    const meanL = sL / cnt;
    const rawChroma = Math.hypot(sU / cnt, sV / cnt);
    const isWhite = meanL > 70 && rawChroma < 0.065;

    const fRaw = new Float32Array(n);
    for (let i = 0; i < n; i += 1) {
      if (!bin[i]) continue;
      if (!isWhite) {
        const pL = labBuf[i * 3];
        const pDen = chromaDenom(pL);
        const pChroma = Math.hypot(labBuf[i * 3 + 1] / pDen, labBuf[i * 3 + 2] / pDen);
        const locL = blurWL[i] / Math.max(1e-4, blurW[i]);
        const isTag =
          pL > 82 && pL - locL > 11.5 && pChroma < 0.055;
        if (isTag) continue;
      }
      fRaw[i] = 1;
    }
    return { label, mask: guidedFilterStageMask(fRaw, labBuf, drawBox) };
  }

  const pieces = [];
  if (upperCnt >= 80) {
    const p = buildGuidedPiece('👕 Collar / Top', stageUpper);
    if (p) pieces.push(p);
  }
  if (scarfCnt >= 80) {
    const p = buildGuidedPiece('🧣 Scarf', stageScarf);
    if (p) pieces.push(p);
  }
  if (lowerCnt >= 120) {
    const p = buildGuidedPiece('👖 Lower', stageLower);
    if (p) pieces.push(p);
  }

  if (pieces.length === 0 && hasMp) {
    const fRaw = new Float32Array(n);
    for (let y = dy; y < dy + dh; y += 1) {
      for (let x = dx; x < dx + dw; x += 1) {
        const i = y * W + x;
        if (!mpVeto[i] && mpClothNet[i] > 0.20) {
          fRaw[i] = clamp((mpClothNet[i] - 0.15) / 0.25, 0, 1);
        }
      }
    }
    pieces.push({ label: '👕 Garment', mask: guidedFilterStageMask(fRaw, labBuf, drawBox) });
  }

  if (pieces.length === 0) {
    const fRaw = new Float32Array(n);
    for (let y = Math.round(dy + dh * 0.58); y < dy + dh; y += 1) {
      for (let x = Math.round(dx + dw * 0.16); x < Math.round(dx + dw * 0.84); x += 1) {
        fRaw[y * W + x] = 1;
      }
    }
    pieces.push({ label: '👕 Garment', mask: guidedFilterStageMask(fRaw, labBuf, drawBox) });
  }

  return pieces.map((p, idx) => ({ id: idx, ...p }));
}

async function loadPresetBenchmark(kind) {
  const spec = BENCH_SPECS[kind] || BENCH_SPECS.ivory;
  hideStatusToast();
  garmentPiecesBar.classList.remove('visible');
  garmentPiecesBar.innerHTML = '';

  if (presetCache.has(kind)) {
    const cached = presetCache.get(kind);
    sourceBuffer = cached.rgba;
    foldField = cached.foldField;
    currentAnchors = PRESET_PORTRAIT_ANCHORS[kind] || null;
    duelLeftDirty = true;
    updateAlbedoReadout();
    return;
  }

  const [photoImg, maskImg] = await Promise.all([
    loadImage(spec.photoUrl),
    loadImage(spec.maskUrl),
  ]);

  const off = document.createElement('canvas');
  off.width = W;
  off.height = H;
  const octx = off.getContext('2d', { willReadFrequently: true });

  octx.clearRect(0, 0, W, H);
  octx.drawImage(photoImg, 0, 0, W, H);
  const rgba = new Uint8ClampedArray(octx.getImageData(0, 0, W, H).data);

  octx.clearRect(0, 0, W, H);
  octx.drawImage(maskImg, 0, 0, W, H);
  const maskRgba = octx.getImageData(0, 0, W, H).data;
  const mask = new Uint8Array(W * H);
  for (let i = 0; i < W * H; i += 1) mask[i] = maskRgba[i * 4];

  const extracted = extractFoldField(rgba, W, H, mask);
  presetCache.set(kind, { rgba, foldField: extracted });
  sourceBuffer = rgba;
  foldField = extracted;
  currentAnchors = PRESET_PORTRAIT_ANCHORS[kind] || null;
  duelLeftDirty = true;
  updateAlbedoReadout();
}

async function handleUserPortraitFile(file) {
  if (!file || !file.type.startsWith('image/')) return;
  const myGen = ++uploadGen;
  customImageBitmap = await createImageBitmap(file);
  if (myGen !== uploadGen) return;

  state.benchmark = 'custom';
  for (const b of document.querySelectorAll('#benchGroup [data-bench]')) {
    b.classList.remove('active');
    b.setAttribute('aria-pressed', 'false');
  }
  s2Session = null;
  clearStage2MediaState();

  showStatusToast(isZh() ? '正在自动黄金半身取景并锁定五官锚点...' : 'Framing golden chest-up portrait & locking face anchors...');

  const framed = await detectAndFrameUserPortrait(customImageBitmap, W, H);
  if (myGen !== uploadGen) return;
  lastPortraitStage1CropRatio = framed.crop.sh / Math.max(1, customImageBitmap.height);

  const off = document.createElement('canvas');
  off.width = W;
  off.height = H;
  const octx = off.getContext('2d', { willReadFrequently: true });
  octx.fillStyle = '#efe9de';
  octx.fillRect(0, 0, W, H);
  const { sx, sy, sw, sh, dx, dy, dw, dh } = framed.crop;
  octx.drawImage(customImageBitmap, sx, sy, sw, sh, dx, dy, dw, dh);

  sourceBuffer = new Uint8ClampedArray(octx.getImageData(0, 0, W, H).data);
  currentAnchors = framed.anchors;
  foldField = null;
  duelLeftDirty = true;

  // Immediately display crisp framed portrait with zero stale ghost mask while SegFormer runs
  outputImageData.data.set(sourceBuffer);
  ctx.putImageData(outputImageData, 0, 0);
  if (currentAnchors) {
    draw25DEarrings(ctx, currentAnchors, state.earring, state.earringScale, state.customEarringAsset);
    draw25DEyewear(ctx, currentAnchors, state.eyewear, state.frameScale, state.frameOffsetY, state.customEyewearAsset);
  }

  showStatusToast('Extracting 2.5D collar folds with SegFormer-B2 + Lab Guided Filter...');
  const pieces = await parsePortraitGarments(off, sourceBuffer, framed.drawBox);
  if (myGen !== uploadGen) return;

  parsedPieces = pieces;
  activePieceId = 0;
  renderPieceSelectorPills();
  foldField = extractFoldField(sourceBuffer, W, H, parsedPieces[0].mask);
  duelLeftDirty = true;
  state.splitNorm = 0.46;
  updateAlbedoReadout();
  if (state.workflowStage === 2) {
    await prepareAndActivateStage2Session();
    return;
  }
  renderFrame();

  if (framed.hasFace) {
    lockBadge.textContent = isZh()
      ? '✓ 已自动黄金半身取景 · 真脸像素 100% 锁定 (ΔE = 0.00)'
      : '✓ Auto-Framed Portrait · Face Pixels 100% Locked (ΔE = 0.00)';
    showStatusToast(
      isZh()
        ? '✓ 60fps 2.5D 试穿戴就绪 · 拖动 ⇄ 分割帘或点选右侧一键套装！'
        : '✓ 60fps 2.5D Layers Ready · Drag ⇄ curtain or try Quick Presets!',
      3200,
    );
  } else {
    lockBadge.textContent = isZh()
      ? '⚠ 未检测到无遮挡正脸 · 当前为纯衣物 2.5D 染色模式'
      : '⚠ No Unobstructed Face Detected · Garment-Only 2.5D Dye Mode';
    showStatusToast(
      isZh()
        ? '提示：上传正面无遮挡露脸照即可自动贴合 2.5D 镜框与耳饰'
        : 'Tip: Upload a clear frontal face portrait to unlock 2.5D Eyewear & Earrings',
      4800,
    );
  }
}

function renderPieceSelectorPills() {
  garmentPiecesBar.innerHTML = '';
  if (state.benchmark !== 'custom' || parsedPieces.length <= 1) {
    garmentPiecesBar.classList.remove('visible');
    return;
  }
  garmentPiecesBar.classList.add('visible');
  parsedPieces.forEach((p) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    const isAct = p.id === activePieceId;
    btn.className = isAct ? 'active' : '';
    btn.setAttribute('aria-pressed', String(isAct));
    btn.textContent = p.label;
    btn.addEventListener('click', () => {
      activePieceId = p.id;
      for (const b of garmentPiecesBar.querySelectorAll('button')) {
        const act = b === btn;
        b.classList.toggle('active', act);
        b.setAttribute('aria-pressed', String(act));
      }
      foldField = extractFoldField(sourceBuffer, W, H, p.mask);
      duelLeftDirty = true;
      updateAlbedoReadout();
      renderFrame();
    });
    garmentPiecesBar.appendChild(btn);
  });
}

function isZh() {
  return state.lang === 'zh';
}
function getSwatchDisplayName(hex, fallbackName = 'Custom Dye') {
  const sw = SWATCHES.find((s) => s.hex.toUpperCase() === (hex || '').toUpperCase());
  if (sw) return isZh() ? sw.nameZh : sw.name;
  if (fallbackName === 'Custom Spectrum' || fallbackName === 'Custom Dye' || fallbackName === 'Custom Picker' || fallbackName === 'Custom Hex') {
    return isZh() ? '自定义调色' : fallbackName;
  }
  return fallbackName;
}
function getFabricDisplayName(fab) {
  return isZh() ? (FABRIC_LABELS_ZH[fab] || fab) : (FABRIC_LABELS[fab] || fab);
}
function getShortEyewearLabel(id) {
  const item = EYEWEAR_CATALOG.find((e) => e.id === id);
  if (!item) return isZh() ? '无框' : 'None';
  return isZh() ? item.shortZh : item.short;
}
function getFullEyewearLabel(id) {
  const item = EYEWEAR_CATALOG.find((e) => e.id === id);
  if (!item) return isZh() ? '无镜框' : 'None';
  return isZh() ? item.labelZh : item.label;
}
function getShortEarringLabel(id) {
  const item = EARRING_CATALOG.find((e) => e.id === id);
  if (!item) return isZh() ? '不戴' : 'None';
  return isZh() ? item.shortZh : item.short;
}
function getFullEarringLabel(id) {
  const item = EARRING_CATALOG.find((e) => e.id === id);
  if (!item) return isZh() ? '无耳饰' : 'None';
  return isZh() ? item.labelZh : item.label;
}

function updateAlbedoReadout() {
  if (!foldField) return;
  const radPct = (foldField.baseLightness * 100).toFixed(1);
  if (isZh()) {
    const regimeZh =
      foldField.baseLightness > 0.68
        ? '亮白高反照率剥离已激活'
        : foldField.baseLightness < 0.18
          ? '纯黑暗部降噪正则已激活'
          : '中明度多尺度 Retinex 已激活';
    albedoReadout.textContent = `本征参考反照率: ${radPct}% (${regimeZh})`;
    return;
  }
  const regime =
    foldField.baseLightness > 0.68
      ? 'High-Albedo White Stripping Active'
      : foldField.baseLightness < 0.18
        ? 'Low-SNR Dark Regularization Active'
        : 'Mid-Tone Multi-Scale Retinex Active';
  albedoReadout.textContent = `Intrinsic Reference Albedo: ${radPct}% (${regime})`;
}

function updateHudAndControls() {
  const splitPct = (state.splitNorm * 100).toFixed(2);
  splitLine.style.left = `${splitPct}%`;

  const benchSpec = BENCH_SPECS[state.benchmark];
  const benchLabel = benchSpec
    ? (isZh() ? benchSpec.labelZh : benchSpec.label)
    : (isZh() ? '你的人像' : 'Your Portrait');
  const activeDyeLabel = getSwatchDisplayName(state.targetHex, state.swatchName);
  const pinnedDyeLabel = getSwatchDisplayName(state.pinnedLook.hex, state.pinnedLook.swatchName);

  swatchNameEl.textContent = activeDyeLabel;

  hudLeft.classList.remove('is-naive', 'is-duel');
  if (state.leftMode === 'naive-hsl') {
    hudLeft.textContent = isZh()
      ? `✕ 传统 HSL · ${state.targetHex}`
      : `✕ Naive HSL · ${state.targetHex}`;
    hudLeft.classList.add('is-naive');
  } else if (state.leftMode === 'duel') {
    const pFrame = getShortEyewearLabel(state.pinnedLook.eyewear);
    hudLeft.textContent = `LOOK A · ${pFrame} + ${pinnedDyeLabel}`;
    hudLeft.classList.add('is-duel');
  } else {
    hudLeft.textContent = `${isZh() ? '原图' : 'BEFORE'} · ${benchLabel}`;
  }

  const rFrame = getShortEyewearLabel(state.eyewear);
  const rAcc = currentAnchors && state.eyewear !== 'none' ? `${rFrame} + ` : '';
  hudRight.textContent = `${state.leftMode === 'duel' ? 'LOOK B' : '✓ 2.5D'} · ${rAcc}${activeDyeLabel}`;

  accessoryReadout.textContent = `${rFrame} · ${getShortEarringLabel(state.earring)}`;
  if (eyewearActiveLabel) {
    eyewearActiveLabel.textContent = getFullEyewearLabel(state.eyewear);
  }
  if (earringActiveLabel) {
    earringActiveLabel.textContent = getFullEarringLabel(state.earring);
  }
  if (headerDyeBox) {
    headerDyeBox.style.background = state.targetHex;
  }
  if (ticketSwatch) {
    ticketSwatch.style.background = state.targetHex;
  }
  if (ticketRecipeText) {
    ticketRecipeText.textContent = `${isZh() ? '当前搭配' : 'Draft'}: ${activeDyeLabel} · ${rFrame} · ${getShortEarringLabel(state.earring)}`;
  }
  if (s2RecipeSwatch) {
    s2RecipeSwatch.style.background = state.targetHex;
  }
  if (s2RecipeTitle) {
    s2RecipeTitle.textContent = isZh()
      ? '真脸与 Stage 1 配饰已锁定'
      : 'Face & 2.5D Accessories Locked';
  }
  if (s2RecipeSub) {
    s2RecipeSub.textContent = `${rFrame} · ${getShortEarringLabel(state.earring)} · ΔE = 0`;
  }

  if (state.workflowStage === 2) {
    hudLeft.classList.remove('is-naive', 'is-duel');
    const validAi = hasValidStage2AiRender();
    const pieceCount = s2Session?.pieces?.length || 0;
    if (validAi && state.s2ViewMode === 'full-baked') {
      hudLeft.style.display = 'none';
      hudRight.style.display = 'block';
      hudRight.textContent = isZh()
        ? '✨ STAGE 2 · AI 全身多单品精修成片'
        : '✨ STAGE 2 · AI Full-Body Multi-Piece Outfit';
    } else if (validAi && state.s2ViewMode === 'split-draft') {
      hudLeft.style.display = 'block';
      hudRight.style.display = 'block';
      hudLeft.textContent = isZh() ? '2.5D 全身分区调色草稿' : '2.5D Multi-Piece Draft';
      hudRight.textContent = isZh() ? '✨ AI 全身 3D 光影成片' : '✨ AI Full-Body Studio Render';
    } else {
      hudLeft.style.display = 'block';
      hudRight.style.display = 'block';
      hudLeft.textContent = isZh()
        ? `✂️ 已拆解 ${pieceCount} 件单品 · 点击衣服直接选色`
        : `✂️ ${pieceCount} Pieces Deconstructed · Click Garment to Dye`;
      const activeP = s2Session?.pieces?.find((p) => p.id === s2Session.activePieceId);
      hudRight.textContent = activeP
        ? `${activeP.icon} ${isZh() ? activeP.labelZh : activeP.labelEn} · ${activeP.keepOriginal ? (isZh() ? '原色' : 'Original') : activeP.targetHex}`
        : (isZh() ? '全身分区工作台' : 'Full-Body Workbench');
    }
  } else {
    hudLeft.style.display = 'block';
    hudRight.style.display = 'block';
  }
  const shortDye = isZh() ? pinnedDyeLabel : state.pinnedLook.swatchName.split(' ').pop();
  pinnedSummaryEl.textContent = `A: ${shortDye} · ${getShortEyewearLabel(state.pinnedLook.eyewear)}`;
  fitNudgeRow.classList.toggle('visible', Boolean(currentAnchors && state.eyewear !== 'none'));
  if (earringFitRow) {
    earringFitRow.classList.toggle('visible', Boolean(currentAnchors && state.earring !== 'none'));
  }

  const [r, g, b] = parseHexRgb(state.targetHex);
  const [L, a, bLab] = srgbToLab(r, g, b);
  labReadout.textContent = `L* ${L.toFixed(0)} a* ${a.toFixed(0)} b* ${bLab.toFixed(0)}`;
  updateToneTrackGradient();
}

function renderFrame() {
  if (!foldField) return;
  const t0 = performance.now();

  // In Stage 2: Full-Body Multi-Piece Deconstruction & 60fps Per-Piece Retinex Board (880 x 696)!
  if (state.workflowStage === 2) {
    if (canvas.width !== S2_W || canvas.height !== S2_H) {
      canvas.width = S2_W;
      canvas.height = S2_H;
    }
    canvasWrap.classList.add('is-fullbody');

    if (!s2Session) {
      drawDraftingMatBackground(ctx, S2_W, S2_H);
      splitLine.style.display = 'none';
      updateHudAndControls();
      return;
    }

    const needOverlayAcc =
      !s2Session.baseHasBakedAccessories ||
      state.eyewear !== 'titanium' ||
      state.earring !== 'silver';

    const draftBoard = compositeMultiPieceDraftCanvas({
      boardRgba: s2Session.boardRgba,
      pieces: s2Session.pieces,
      faceAnchors: s2Session.faceAnchors,
      drawOverlayAccessories: needOverlayAcc,
      accessoryState: state,
      reuseBuffer: true,
    });

    const validAi = hasValidStage2AiRender();

    ctx.clearRect(0, 0, S2_W, S2_H);
    if (validAi && state.s2ViewMode === 'full-baked') {
      splitLine.style.display = 'none';
      ctx.drawImage(s2Session.bakedBoardCanvas, 0, 0);
    } else if (validAi && state.s2ViewMode === 'split-draft') {
      splitLine.style.display = 'flex';
      const splitPx = Math.round(state.splitNorm * S2_W);
      ctx.drawImage(draftBoard, 0, 0);
      ctx.save();
      ctx.beginPath();
      ctx.rect(splitPx, 0, S2_W - splitPx, S2_H);
      ctx.clip();
      ctx.drawImage(s2Session.bakedBoardCanvas, 0, 0);
      ctx.restore();
    } else {
      splitLine.style.display = 'none';
      ctx.drawImage(draftBoard, 0, 0);
    }

    if (state.s2ShowCallouts && !(validAi && state.s2ViewMode === 'full-baked')) {
      drawPieceCalloutsOverlay(ctx, {
        pieces: s2Session.pieces,
        activePieceId: s2Session.activePieceId,
        drawBox: s2Session.drawBox,
        isZh: isZh(),
        showContourPulse: performance.now() < s2ContourPulseUntil,
      });
    }

    if (state.xray) {
      const activeP = s2Session.pieces.find((p) => p.id === s2Session.activePieceId);
      draw25DXRayOverlay(ctx, S2_W, S2_H, s2Session.faceAnchors, activeP?.foldField || foldField);
    }

    const elapsed = performance.now() - t0;
    perfReadout.textContent = `${elapsed.toFixed(1)} ms / frame · 60 fps`;
    updateHudAndControls();
    return;
  }

  if (canvas.width !== W || canvas.height !== H) {
    canvas.width = W;
    canvas.height = H;
  }
  canvasWrap.classList.remove('is-fullbody');

  splitLine.style.display = 'flex';
  const splitPx = Math.round(state.splitNorm * W);

  if (state.leftMode === 'duel') {
    if (duelLeftDirty) {
      redyeImageData({
        sourceRgba: sourceBuffer,
        targetRgba: duelLeftBuffer,
        foldField,
        targetHex: state.pinnedLook.hex,
        fabric: state.pinnedLook.fabric,
        splitX: 0,
        leftMode: 'before',
      });
      duelLeftDirty = false;
    }

    redyeImageData({
      sourceRgba: sourceBuffer,
      targetRgba: outputImageData.data,
      foldField,
      targetHex: state.targetHex,
      fabric: state.fabric,
      splitX: splitPx,
      leftMode: 'before',
    });

    // Copy cached Pinned Look A pixels onto left half (x < splitPx)
    const dst = outputImageData.data;
    for (let y = 0; y < H; y += 1) {
      const rowStart = y * W * 4;
      const rowSplit = rowStart + splitPx * 4;
      dst.set(duelLeftBuffer.subarray(rowStart, rowSplit), rowStart);
    }
  } else {
    redyeImageData({
      sourceRgba: sourceBuffer,
      targetRgba: outputImageData.data,
      foldField,
      targetHex: state.targetHex,
      fabric: state.fabric,
      splitX: splitPx,
      leftMode: state.leftMode,
    });
  }

  ctx.putImageData(outputImageData, 0, 0);

  // Composite 2.5D Eyewear & Metal Earring vector/cutout layers cleanly across the Split Curtain!
  if (currentAnchors) {
    if (splitPx < W) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(splitPx, 0, W - splitPx, H);
      ctx.clip();
      draw25DEarrings(ctx, currentAnchors, state.earring, state.earringScale, state.customEarringAsset);
      draw25DEyewear(ctx, currentAnchors, state.eyewear, state.frameScale, state.frameOffsetY, state.customEyewearAsset);
      ctx.restore();
    }

    if (state.leftMode === 'duel' && splitPx > 0) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, splitPx, H);
      ctx.clip();
      draw25DEarrings(
        ctx,
        currentAnchors,
        state.pinnedLook.earring,
        state.pinnedLook.earringScale ?? 1.0,
        state.pinnedLook.customEarringAsset,
      );
      draw25DEyewear(
        ctx,
        currentAnchors,
        state.pinnedLook.eyewear,
        state.pinnedLook.frameScale,
        state.pinnedLook.frameOffsetY,
        state.pinnedLook.customEyewearAsset,
      );
      ctx.restore();
    }
  }

  if (state.xray) {
    draw25DXRayOverlay(ctx, W, H, currentAnchors, foldField);
  }

  const elapsed = performance.now() - t0;
  perfReadout.textContent = `${elapsed.toFixed(1)} ms / frame · 60 fps`;
  updateHudAndControls();
}

/**
 * Renders an unsplit full-frame 880x604 canvas for Polaroid export or Stage 2 BYOK baking.
 */
function renderFullLookCanvas(kind) {
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const cctx = c.getContext('2d');
  const img = cctx.createImageData(W, H);

  if (kind === 'raw') {
    img.data.set(sourceBuffer);
    cctx.putImageData(img, 0, 0);
    return c;
  }

  if (kind === 'naive-hsl') {
    redyeImageData({
      sourceRgba: sourceBuffer,
      targetRgba: img.data,
      foldField,
      targetHex: state.targetHex,
      fabric: state.fabric,
      splitX: W,
      leftMode: 'naive-hsl',
    });
    cctx.putImageData(img, 0, 0);
    return c;
  }

  const spec =
    typeof kind === 'object' && kind !== null
      ? kind
      : kind === 'pinned'
        ? state.pinnedLook
        : {
            hex: state.targetHex,
            fabric: state.fabric,
            eyewear: state.eyewear,
            earring: state.earring,
            customEyewearAsset: state.customEyewearAsset,
            customEarringAsset: state.customEarringAsset,
            frameScale: state.frameScale,
            earringScale: state.earringScale,
            frameOffsetY: state.frameOffsetY,
          };

  redyeImageData({
    sourceRgba: sourceBuffer,
    targetRgba: img.data,
    foldField,
    targetHex: spec.hex,
    fabric: spec.fabric,
    splitX: 0,
    leftMode: 'before',
  });
  cctx.putImageData(img, 0, 0);

  if (currentAnchors) {
    draw25DEarrings(cctx, currentAnchors, spec.earring, spec.earringScale ?? 1.0, spec.customEarringAsset);
    draw25DEyewear(cctx, currentAnchors, spec.eyewear, spec.frameScale, spec.frameOffsetY, spec.customEyewearAsset);
  }
  return c;
}

function rebuildVibeButtons() {
  vibeGrid.innerHTML = '';
  VIBE_RECIPES.forEach((v) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    const isAct = v.id === state.activeVibeId;
    btn.className = `vibe-btn${isAct ? ' active' : ''}`;
    btn.setAttribute('aria-pressed', String(isAct));
    btn.dataset.vibeId = v.id;
    const fShort = getShortEyewearLabel(v.eyewear);
    const mShort = getShortEarringLabel(v.earring);
    const cShort = isZh()
      ? v.swatchNameZh
      : v.swatchName.replace('Midnight ', '').replace('Burnt ', '').replace('Raw ', '');
    const title = isZh() ? v.labelZh : v.label;
    btn.innerHTML =
      `<span class="vibe-top"><span>${title}</span><span class="vibe-dot" style="background-color:${v.hex}" aria-hidden="true"></span></span>` +
      `<span class="vibe-sub">${fShort} · ${mShort} · ${cShort}</span>`;
    btn.addEventListener('click', () => {
      state.activeVibeId = v.id;
      state.eyewear = v.eyewear;
      state.earring = v.earring;
      state.fabric = v.fabric;
      syncAccessoryAndFabricButtons();
      setHexColor(v.hex, v.swatchName, true, true);
    });
    vibeGrid.appendChild(btn);
  });
}
rebuildVibeButtons();

// Build 16 Woven Fabric Swatches
SWATCHES.forEach((sw) => {
  const btn = document.createElement('button');
  btn.type = 'button';
  const isAct = sw.hex === state.targetHex;
  btn.className = `swatch${isAct ? ' active' : ''}`;
  btn.setAttribute('aria-pressed', String(isAct));
  btn.style.backgroundColor = sw.hex;
  const lbl = `${isZh() ? sw.nameZh : sw.name} (${sw.hex})`;
  btn.title = lbl;
  btn.setAttribute('aria-label', lbl);
  btn.dataset.hex = sw.hex;
  btn.dataset.name = sw.name;
  btn.dataset.nameZh = sw.nameZh;
  btn.addEventListener('click', () => {
    state.activeVibeId = null;
    syncVibeButtons();
    setHexColor(sw.hex, sw.name);
  });
  swatchGrid.appendChild(btn);
});

function syncVibeButtons() {
  for (const b of vibeGrid.querySelectorAll('.vibe-btn')) {
    const act = b.dataset.vibeId === state.activeVibeId;
    b.classList.toggle('active', act);
    b.setAttribute('aria-pressed', String(act));
  }
}

function syncAccessoryAndFabricButtons() {
  for (const b of document.querySelectorAll('#eyewearGroup [data-eyewear]')) {
    const act = b.dataset.eyewear === state.eyewear;
    b.classList.toggle('active', act);
    b.setAttribute('aria-pressed', String(act));
  }
  if (customEyewearChip) {
    customEyewearChip.classList.toggle('visible', Boolean(state.customEyewearAsset));
    const act = state.eyewear === 'custom';
    customEyewearChip.classList.toggle('active', act);
    customEyewearChip.setAttribute('aria-pressed', String(act));
  }
  for (const b of document.querySelectorAll('#earringGroup [data-earring]')) {
    const act = b.dataset.earring === state.earring;
    b.classList.toggle('active', act);
    b.setAttribute('aria-pressed', String(act));
  }
  if (customEarringChip) {
    customEarringChip.classList.toggle('visible', Boolean(state.customEarringAsset));
    const act = state.earring === 'custom';
    customEarringChip.classList.toggle('active', act);
    customEarringChip.setAttribute('aria-pressed', String(act));
  }
  for (const b of document.querySelectorAll('#fabricGroup .seg-btn')) {
    const act = b.dataset.fabric === state.fabric;
    b.classList.toggle('active', act);
    b.setAttribute('aria-pressed', String(act));
  }
  syncVibeButtons();
}

function syncLeftModeButtons() {
  for (const b of document.querySelectorAll('#modeGroup .seg-btn')) {
    const active = b.dataset.mode === state.leftMode;
    b.classList.toggle('active', active);
    b.setAttribute('aria-pressed', String(active));
    b.classList.toggle('warn', active && state.leftMode === 'naive-hsl');
    b.classList.toggle('duel', active && state.leftMode === 'duel');
  }
}

function setHexColor(hex, label = 'Custom Dye', syncSliders = true, keepVibe = false) {
  if (!/^#[0-9a-fA-F]{6}$/.test(hex)) return;
  if (!keepVibe) {
    state.activeVibeId = null;
    syncVibeButtons();
  }
  state.targetHex = hex.toUpperCase();
  colorPicker.value = state.targetHex.toLowerCase();
  hexInput.value = state.targetHex;

  if (syncSliders) {
    const [r, g, b] = parseHexRgb(state.targetHex);
    const [h, s, l] = rgbToHsl(r, g, b);
    state.hue = h;
    state.sat = s > 0.04 ? s : 0.62;
    state.light = l;
    hueSlider.value = String(h);
    toneSlider.value = String(clamp(Math.round(l * 100), 14, 88));
  }

  let matchedName = label;
  for (const el of swatchGrid.querySelectorAll('.swatch')) {
    const match = el.dataset.hex.toUpperCase() === state.targetHex;
    el.classList.toggle('active', match);
    el.setAttribute('aria-pressed', String(match));
    if (match) matchedName = el.dataset.name;
  }
  state.swatchName = matchedName;
  swatchNameEl.textContent = matchedName;
  renderFrame();
}

hueSlider.addEventListener('input', (e) => {
  state.hue = Number(e.target.value);
  state.sat = Math.max(0.52, state.sat);
  const hex = hslToHex(state.hue, state.sat, clamp(Number(toneSlider.value) / 100, 0.14, 0.88));
  setHexColor(hex, 'Custom Spectrum', false);
});

toneSlider.addEventListener('input', (e) => {
  state.light = Number(e.target.value) / 100;
  const effSat = state.light > 0.74 ? Math.min(state.sat, 0.58) : Math.max(0.45, state.sat);
  const hex = hslToHex(state.hue, effSat, state.light);
  setHexColor(hex, 'Custom Spectrum', false);
});

colorPicker.addEventListener('input', (e) => setHexColor(e.target.value, 'Custom Picker'));
hexInput.addEventListener('input', (e) => {
  const v = e.target.value.trim();
  const normalized = v.startsWith('#') ? v : `#${v}`;
  if (/^#[0-9a-fA-F]{6}$/.test(normalized)) setHexColor(normalized, 'Custom Hex');
});

document.getElementById('modeGroup').addEventListener('click', (e) => {
  const btn = e.target.closest('[data-mode]');
  if (!btn) return;
  state.leftMode = btn.dataset.mode;
  syncLeftModeButtons();
  renderFrame();
});

document.getElementById('pinLookBtn').addEventListener('click', () => {
  state.pinnedLook = {
    hex: state.targetHex,
    swatchName: state.swatchName,
    fabric: state.fabric,
    eyewear: state.eyewear,
    earring: state.earring,
    customEyewearAsset: state.customEyewearAsset,
    customEarringAsset: state.customEarringAsset,
    frameScale: state.frameScale,
    earringScale: state.earringScale,
    frameOffsetY: state.frameOffsetY,
  };
  duelLeftDirty = true;
  state.leftMode = 'duel';
  if (state.splitNorm < 0.15 || state.splitNorm > 0.85) state.splitNorm = 0.5;
  syncLeftModeButtons();
  showStatusToast(
    isZh()
      ? '📌 已钉到左帘！现在可在右侧切换另一套预设、镜框或颜色进行同脸对比'
      : '📌 Pinned to Left Curtain! Now pick another Preset, Frame, or Color on the Right to duel.',
    2800,
  );
  renderFrame();
});

document.getElementById('eyewearGroup').addEventListener('click', (e) => {
  const btn = e.target.closest('[data-eyewear]');
  if (!btn) return;
  state.eyewear = btn.dataset.eyewear;
  state.activeVibeId = null;
  syncAccessoryAndFabricButtons();
  renderFrame();
});

frameScaleSlider.addEventListener('input', (e) => {
  const pct = Number(e.target.value);
  state.frameScale = pct / 100;
  frameScaleVal.textContent = `${pct}%`;
  renderFrame();
});

if (frameOffsetSlider) {
  frameOffsetSlider.addEventListener('input', (e) => {
    state.frameOffsetY = Number(e.target.value);
    renderFrame();
  });
}

if (customEyewearChip) {
  customEyewearChip.addEventListener('click', () => {
    if (!state.customEyewearAsset) return;
    state.eyewear = 'custom';
    state.activeVibeId = null;
    syncAccessoryAndFabricButtons();
    renderFrame();
  });
}

if (customEyewearInput) {
  customEyewearInput.addEventListener('change', async (e) => {
    const f = e.target.files?.[0];
    e.target.value = '';
    if (!f || !f.type.startsWith('image/')) return;
    showStatusToast(
      isZh() ? '正在自动抠除镜框白底与镜片底色...' : 'Auto-stripping frame background & lens interior...',
    );
    try {
      const asset = await cutoutUploadedAccessory(f, 'eyewear');
      state.customEyewearAsset = asset;
      state.eyewear = 'custom';
      state.activeVibeId = null;
      if (customEyewearThumb) customEyewearThumb.src = asset.thumbUrl;
      syncAccessoryAndFabricButtons();
      renderFrame();
      showStatusToast(
        isZh()
          ? '✓ 自定义镜框已自动抠图并 2.5D 透视贴合！可滑动尺寸/高低微调'
          : '✓ Custom frame cut out & fitted in 2.5D! Use Size / Y-Pos to fine-tune.',
        3000,
      );
    } catch {
      hideStatusToast();
    }
  });
}

if (customEarringChip) {
  customEarringChip.addEventListener('click', () => {
    if (!state.customEarringAsset) return;
    state.earring = 'custom';
    state.activeVibeId = null;
    syncAccessoryAndFabricButtons();
    renderFrame();
  });
}

if (customEarringInput) {
  customEarringInput.addEventListener('change', async (e) => {
    const f = e.target.files?.[0];
    e.target.value = '';
    if (!f || !f.type.startsWith('image/')) return;
    showStatusToast(isZh() ? '正在自动抠除耳饰商品图背景...' : 'Auto-stripping earring studio background...');
    try {
      const asset = await cutoutUploadedAccessory(f, 'earring');
      state.customEarringAsset = asset;
      state.earring = 'custom';
      state.activeVibeId = null;
      if (customEarringThumb) customEarringThumb.src = asset.thumbUrl;
      syncAccessoryAndFabricButtons();
      renderFrame();
      showStatusToast(
        isZh()
          ? '✓ 自定义耳饰已贴合耳垂！可滑动下方耳饰尺寸自由缩放'
          : '✓ Custom earring fitted to earlobe! Drag Earring Size to scale.',
        3000,
      );
    } catch {
      hideStatusToast();
    }
  });
}

earringScaleSlider.addEventListener('input', (e) => {
  const pct = Number(e.target.value);
  state.earringScale = pct / 100;
  earringScaleVal.textContent = `${pct}%`;
  renderFrame();
});

document.getElementById('earringGroup').addEventListener('click', (e) => {
  const btn = e.target.closest('[data-earring]');
  if (!btn) return;
  state.earring = btn.dataset.earring;
  state.activeVibeId = null;
  syncAccessoryAndFabricButtons();
  renderFrame();
});

document.getElementById('fabricGroup').addEventListener('click', (e) => {
  const btn = e.target.closest('[data-fabric]');
  if (!btn) return;
  state.fabric = btn.dataset.fabric;
  state.activeVibeId = null;
  syncAccessoryAndFabricButtons();
  renderFrame();
});

xrayBtn.addEventListener('click', () => {
  state.xray = !state.xray;
  xrayBtn.classList.toggle('active', state.xray);
  xrayBtn.setAttribute('aria-pressed', String(state.xray));
  renderFrame();
});

document.getElementById('benchGroup').addEventListener('click', async (e) => {
  const btn = e.target.closest('[data-bench]');
  if (!btn) return;
  uploadGen += 1;
  state.benchmark = btn.dataset.bench;
  customImageBitmap = null;
  lockBadge.textContent = isZh()
    ? '✓ 真脸与肤色像素 100% 物理锁定 (ΔE = 0.00)'
    : '✓ Skin & Face Pixels 100% Unaltered (ΔE = 0.00)';
  for (const b of document.querySelectorAll('#benchGroup [data-bench]')) {
    const act = b === btn;
    b.classList.toggle('active', act);
    b.setAttribute('aria-pressed', String(act));
  }

  clearStage2MediaState();
  await loadPresetBenchmark(state.benchmark);

  if (state.workflowStage === 2) {
    await prepareAndActivateStage2Session();
    return;
  }
  renderFrame();
});

// Smooth 60fps Split Curtain Dragging (Stage 1 & Stage 2 Split Mode) + Direct Garment Piece Click Selection in Stage 2!
let draggingCurtain = false;
function updateSplitFromClientX(clientX) {
  const rect = canvasWrap.getBoundingClientRect();
  state.splitNorm = clamp((clientX - rect.left) / Math.max(1, rect.width), 0.02, 0.98);
  renderFrame();
}

canvasWrap.addEventListener('pointerdown', (e) => {
  const rect = canvasWrap.getBoundingClientRect();
  const normX = (e.clientX - rect.left) / Math.max(1, rect.width);
  const normY = (e.clientY - rect.top) / Math.max(1, rect.height);

  if (state.workflowStage === 2 && s2Session) {
    const splitVisible = hasValidStage2AiRender() && state.s2ViewMode === 'split-draft';
    const nearCurtain =
      splitVisible && (e.target.closest('#splitLine') || Math.abs(normX - state.splitNorm) < 0.045);

    if (nearCurtain) {
      draggingCurtain = true;
      canvasWrap.setPointerCapture(e.pointerId);
      updateSplitFromClientX(e.clientX);
      return;
    }

    // Hit-test garment pieces or magazine callout tags on the 880x696 board!
    const bx = normX * S2_W;
    const by = normY * S2_H;
    const hitPiece = hitTestStage2Piece(s2Session.pieces, bx, by);
    if (hitPiece) {
      selectStage2PieceById(hitPiece.id, true);
      return;
    }
    if (splitVisible) {
      draggingCurtain = true;
      canvasWrap.setPointerCapture(e.pointerId);
      updateSplitFromClientX(e.clientX);
    }
    return;
  }

  draggingCurtain = true;
  canvasWrap.setPointerCapture(e.pointerId);
  updateSplitFromClientX(e.clientX);
});

canvasWrap.addEventListener('pointermove', (e) => {
  if (draggingCurtain) {
    updateSplitFromClientX(e.clientX);
    return;
  }
  if (state.workflowStage === 2 && s2Session) {
    const rect = canvasWrap.getBoundingClientRect();
    const normX = (e.clientX - rect.left) / Math.max(1, rect.width);
    const normY = (e.clientY - rect.top) / Math.max(1, rect.height);
    const splitVisible = hasValidStage2AiRender() && state.s2ViewMode === 'split-draft';
    if (splitVisible && Math.abs(normX - state.splitNorm) < 0.045) {
      canvasWrap.style.cursor = 'ew-resize';
      return;
    }
    const hit = hitTestStage2Piece(s2Session.pieces, normX * S2_W, normY * S2_H);
    canvasWrap.style.cursor = hit ? 'pointer' : (splitVisible ? 'ew-resize' : 'default');
  } else {
    canvasWrap.style.cursor = 'ew-resize';
  }
});
canvasWrap.addEventListener('pointerup', () => { draggingCurtain = false; });
canvasWrap.addEventListener('pointercancel', () => { draggingCurtain = false; });

document.getElementById('fileInput').addEventListener('change', (e) => {
  const f = e.target.files?.[0];
  if (f) handleUserPortraitFile(f);
  e.target.value = '';
});
stageCard.addEventListener('dragover', (e) => {
  e.preventDefault();
  stageCard.classList.add('dragover');
});
stageCard.addEventListener('dragleave', () => stageCard.classList.remove('dragover'));
stageCard.addEventListener('drop', (e) => {
  e.preventDefault();
  stageCard.classList.remove('dragover');
  if (e.dataTransfer?.files?.[0]) handleUserPortraitFile(e.dataTransfer.files[0]);
});

// =====================================================================
// 3:4 EDITORIAL LOOKBOOK CARD STUDIO (4 SOCIAL-READY TEMPLATES)
// =====================================================================
const proofModal = document.getElementById('proofModal');
const proofPreviewImg = document.getElementById('proofPreviewImg');
const downloadProofLink = document.getElementById('downloadProofLink');
let cachedCardPayload = null;

const EDITORIAL_COLOR_LEXICON = [
  ...SWATCHES,
  { hex: '#A29382', name: 'Warm Camel', nameZh: '暖驼灰褐' },
  { hex: '#C6B49E', name: 'Sandstone Khaki', nameZh: '砂岩卡其' },
  { hex: '#B38432', name: 'Amber Ochre', nameZh: '琥珀姜黄' },
  { hex: '#D49B38', name: 'Mustard Gold', nameZh: '芥末暖金' },
  { hex: '#A85D3B', name: 'Spiced Cinnamon', nameZh: '肉桂赤陶' },
  { hex: '#25303E', name: 'Deep Ink Navy', nameZh: '深墨藏青' },
  { hex: '#3D464D', name: 'Slate Blue-Grey', nameZh: '烟灰雾蓝' },
  { hex: '#525A63', name: 'Graphite Mist', nameZh: '冷炭雾灰' },
  { hex: '#5D6B78', name: 'Nordic Steel', nameZh: '冷雾灰蓝' },
  { hex: '#362C27', name: 'Dark Espresso', nameZh: '深咖羊绒' },
  { hex: '#8B7D6E', name: 'Taupe Khaki', nameZh: '灰褐卡其' },
  { hex: '#DCE2E8', name: 'Ice Mist Blue', nameZh: '冰川雾白' },
  { hex: '#2B2623', name: 'Deep Espresso', nameZh: '深咖炭褐' },
  { hex: '#4B483F', name: 'Moss Umber', nameZh: '橄榄深苔' },
  { hex: '#7C826B', name: 'Moss Sage', nameZh: '苔原灰绿' },
  { hex: '#D9A7A0', name: 'Dusty Rose', nameZh: '烟粉枯玫瑰' },
  { hex: '#8C6F7D', name: 'Muted Mauve', nameZh: '灰调梅紫' },
  { hex: '#F3EFE6', name: 'Chalk Ivory', nameZh: '粉笔象牙白' },
  { hex: '#9A9690', name: 'Warm Concrete', nameZh: '暖灰水泥' },
];

function findNearestFashionSwatchName(hex) {
  const [r, g, b] = parseHexRgb(hex);
  const [L, a, bLab] = srgbToLab(r, g, b);
  let best = EDITORIAL_COLOR_LEXICON[0];
  let bestDist = Infinity;
  for (const sw of EDITORIAL_COLOR_LEXICON) {
    const [sr, sg, sb] = parseHexRgb(sw.hex);
    const [sL, sa, sbLab] = srgbToLab(sr, sg, sb);
    const d = Math.hypot((L - sL) * 0.85, a - sa, bLab - sbLab);
    if (d < bestDist) {
      bestDist = d;
      best = sw;
    }
  }
  return isZh() ? best.nameZh : best.name;
}

function resolveCardEditorialColorName(hex, rawSwatchName) {
  const raw = String(rawSwatchName || '');
  if (!raw || raw.startsWith('Custom') || raw.startsWith('Original')) {
    return findNearestFashionSwatchName(hex);
  }
  const exact = EDITORIAL_COLOR_LEXICON.find((s) => s.hex.toUpperCase() === String(hex || '').toUpperCase());
  if (exact) return isZh() ? exact.nameZh : exact.name;
  return findNearestFashionSwatchName(hex);
}

function getAccessoryRepresentativeHex(kind, id) {
  if (kind === 'eyewear') {
    if (id === 'tortoise') return '#6E4123';
    if (id === 'champagne') return '#D4B16A';
    if (id === 'obsidian') return '#1E1F24';
    if (id === 'none') return '#BFB6A8';
    return '#9DA7B3';
  }
  if (id === 'gold') return '#DEB258';
  if (id === 'pearl') return '#EFE6D8';
  if (id === 'none') return '#BFB6A8';
  return '#B7C0CC';
}

async function ensureBakedCropDeconSession() {
  if (!s2Session || !hasValidStage2AiRender() || !s2Session.bakedCropCanvas) return null;
  if (
    s2Session.bakedCardDecon &&
    s2Session.bakedCardDecon.sig === s2Session.bakedPiecesSignature
  ) {
    return s2Session.bakedCardDecon;
  }
  const framed = frameFullBodyOnBoard(s2Session.bakedCropCanvas, S2_W, S2_H);
  const decon = await deconstructFullBodyPieces({
    boardCanvas: framed.boardCanvas,
    cropCanvas: framed.cropCanvas,
    boardRgba: framed.boardRgba,
    drawBox: framed.drawBox,
    getSegFormerEngine: getLazySegFormerEngine,
    getClothingSegmenter: getLazyClothingSegmenter,
  });
  if (!decon.pieces || decon.pieces.length === 0) return null;
  const cached = {
    sig: s2Session.bakedPiecesSignature,
    boardRgba: framed.boardRgba,
    drawBox: framed.drawBox,
    pieces: decon.pieces,
  };
  s2Session.bakedCardDecon = cached;
  return cached;
}

async function buildLookbookCardPayload() {
  const zh = isZh();
  const eyewearLabel = getFullEyewearLabel(state.eyewear);
  const earringLabel = getFullEarringLabel(state.earring);

  // STAGE 2: Full-Body Multi-Piece Outfit Payload + 3 Cohesive Same-Photo Tonal Studies!
  if (state.workflowStage === 2 && s2Session && s2Session.pieces.length > 0) {
    const needOverlayAcc =
      !s2Session.baseHasBakedAccessories ||
      state.eyewear !== 'titanium' ||
      state.earring !== 'silver';

    const useBakedBase = hasValidStage2AiRender() && Boolean(s2Session.bakedCropCanvas);
    const bakedDecon = useBakedBase ? await ensureBakedCropDeconSession() : null;

    const extractTightFullBodyCrop = (piecesList, customBase = null) => {
      const targetBoardRgba = customBase ? customBase.boardRgba : s2Session.boardRgba;
      const targetDrawBox = customBase ? customBase.drawBox : s2Session.drawBox;
      const board = compositeMultiPieceDraftCanvas({
        boardRgba: targetBoardRgba,
        pieces: piecesList,
        faceAnchors: customBase ? null : s2Session.faceAnchors,
        drawOverlayAccessories: customBase ? false : needOverlayAcc,
        accessoryState: state,
      });
      const { dx, dy, dw, dh } = targetDrawBox;
      const crop = document.createElement('canvas');
      crop.width = dw;
      crop.height = dh;
      crop.getContext('2d').drawImage(board, dx, dy, dw, dh, 0, 0, dw, dh);
      return crop;
    };

    const heroCanvas = useBakedBase
      ? s2Session.bakedCropCanvas
      : extractTightFullBodyCrop(s2Session.pieces);

    const cardPieces = s2Session.pieces.map((p) => {
      const hex = (p.keepOriginal ? p.origHex : p.targetHex).toUpperCase();
      const colorName = resolveCardEditorialColorName(hex, p.keepOriginal ? '' : p.swatchName);
      const fabSpec = STAGE2_FABRICS.find((f) => f.id === p.fabric) || STAGE2_FABRICS[0];
      return {
        icon: p.icon,
        title: zh ? p.labelZh : p.labelEn,
        hex,
        colorName,
        fabricName: zh ? fabSpec.labelZh : fabSpec.label,
      };
    });

    // Build 2 refined, quiet-luxury designer tonal palettes (Lemaire Warm Earth & The Row Cool Minimal)
    // applied onto the EXACT SAME base photo (baked 3D photo if rendered, or cuff-reclaimed draft)!
    const primaryHexA = cardPieces[0]?.hex || '#1E3A5F';
    const [pR, pG, pB] = parseHexRgb(primaryHexA);
    const [pL] = srgbToLab(pR, pG, pB);

    // Study B (Quiet Warmth): if Look A outer is medium/light warm (like camel), contrast with Deep Espresso + Oat Cream + Warm Taupe; else Warm Camel + Ivory + Espresso
    const warmPalette =
      pL > 42
        ? ['#362C27', '#EAE1D2', '#8B7D6E', '#2A231F']
        : ['#C2B29C', '#A6603E', '#332D29', '#4A3C33'];

    // Study C (Cool Minimal): refined architectural slate-navy, mist grey-blue & chalk oatmeal (zero loud primary green/red!)
    const coolPalette =
      primaryHexA === '#232D3B' || primaryHexA === '#1E3A5F'
        ? ['#627267', '#ECE7DD', '#2E343B', '#3A3F45']
        : ['#25303E', '#DCE2E8', '#525A63', '#2B2F36'];

    const sourcePiecesForVariants = bakedDecon ? bakedDecon.pieces : s2Session.pieces;
    const applyPaletteToPieces = (srcPieces, pal) =>
      srcPieces.map((p, i) => {
        // Map by semantic garment role so Outerwear / Inner / Bottoms / Shoes always get harmonious slots!
        let slot = i % pal.length;
        if (p.kind === 'outerwear' || p.kind === 'top' || p.kind === 'dress') slot = 0;
        if (p.kind === 'inner-top' || p.kind === 'scarf') slot = 1;
        if (p.kind === 'pants' || p.kind === 'skirt') slot = 2;
        if (p.kind === 'shoes' || p.kind === 'bag') slot = 3;
        return {
          ...p,
          keepOriginal: false,
          targetHex: pal[slot],
        };
      });

    const piecesB = applyPaletteToPieces(sourcePiecesForVariants, warmPalette);
    const piecesC = applyPaletteToPieces(sourcePiecesForVariants, coolPalette);

    const buildPieceRows = (list, useCardPieces = false) => {
      if (useCardPieces) {
        return cardPieces.slice(0, 4).map((cp) => ({
          role: cp.title,
          name: cp.colorName,
          hex: cp.hex,
        }));
      }
      return list.slice(0, 4).map((p) => ({
        role: zh ? p.labelZh : p.labelEn,
        name: findNearestFashionSwatchName(p.targetHex),
        hex: p.targetHex.toUpperCase(),
      }));
    };

    const rowsA = buildPieceRows(null, true);
    const rowsB = buildPieceRows(piecesB, false);
    const rowsC = buildPieceRows(piecesC, false);

    const variants = [
      {
        canvas: heroCanvas,
        tag: zh ? '当前主推' : 'SIGNATURE',
        title: zh ? '定制主推方案' : 'Your Signature',
        subtitle: rowsA.slice(0, 2).map((r) => `${r.role} ${r.name}`).join(' · '),
        swatches: rowsA.map((r) => r.hex),
        pieceRows: rowsA,
      },
      {
        canvas: extractTightFullBodyCrop(piecesB, bakedDecon),
        tag: zh ? '静奢暖调' : 'QUIET WARM',
        title: zh ? '大地静奢变奏' : 'Warm Atelier Study',
        subtitle: rowsB.slice(0, 2).map((r) => `${r.role} ${r.name}`).join(' · '),
        swatches: rowsB.map((r) => r.hex),
        pieceRows: rowsB,
      },
      {
        canvas: extractTightFullBodyCrop(piecesC, bakedDecon),
        tag: zh ? '清冷极简' : 'COOL MINIMAL',
        title: zh ? '冷调智感变奏' : 'Cool Minimal Study',
        subtitle: rowsC.slice(0, 2).map((r) => `${r.role} ${r.name}`).join(' · '),
        swatches: rowsC.map((r) => r.hex),
        pieceRows: rowsC,
      },
    ];

    return {
      isZh: zh,
      isFullBody: true,
      heroCanvas,
      pieces: cardPieces,
      eyewearLabel,
      earringLabel,
      variants,
    };
  }

  // STAGE 1: Half-Body 2.5D Portrait Payload + 3 Same-Face Optical Variants!
  const heroCanvas = renderFullLookCanvas('current');
  const mainColorName = resolveCardEditorialColorName(state.targetHex, state.swatchName);
  const cardPieces = [
    {
      icon: '👕',
      title: zh ? '上装主色' : 'Primary Garment',
      hex: state.targetHex.toUpperCase(),
      colorName: mainColorName,
      fabricName: getFabricDisplayName(state.fabric),
    },
    {
      icon: '👓',
      title: zh ? '2.5D 镜框' : '2.5D Eyewear',
      hex: getAccessoryRepresentativeHex('eyewear', state.eyewear),
      colorName: eyewearLabel,
      fabricName: zh ? '光学透视镜架' : 'Optical Frame',
    },
    {
      icon: '✨',
      title: zh ? '耳畔配饰' : 'Ear Jewelry',
      hex: getAccessoryRepresentativeHex('earring', state.earring),
      colorName: earringLabel,
      fabricName: zh ? '高光金属/珍珠' : 'Specular Finish',
    },
  ];

  const altSpecB =
    state.pinnedLook.hex.toUpperCase() !== state.targetHex.toUpperCase()
      ? state.pinnedLook
      : {
          hex: '#C96A3B',
          swatchName: 'Burnt Terracotta',
          fabric: 'woven-linen',
          eyewear: 'tortoise',
          earring: 'gold',
          frameScale: state.frameScale,
          earringScale: state.earringScale,
          frameOffsetY: state.frameOffsetY,
        };

  const altHexC =
    state.targetHex.toUpperCase() !== '#1F6E58' && altSpecB.hex.toUpperCase() !== '#1F6E58'
      ? '#1F6E58'
      : '#6E2639';
  const altSpecC = {
    hex: altHexC,
    swatchName: altHexC === '#1F6E58' ? 'Emerald Pine' : 'Burgundy Wine',
    fabric: 'silk-satin',
    eyewear: altHexC === '#1F6E58' ? 'champagne' : 'obsidian',
    earring: altHexC === '#1F6E58' ? 'pearl' : 'silver',
    frameScale: state.frameScale,
    earringScale: state.earringScale,
    frameOffsetY: state.frameOffsetY,
  };

  const s1RowsFor = (hex, swName, ew, er) => [
    {
      role: zh ? '上装' : 'Top',
      name: resolveCardEditorialColorName(hex, swName),
      hex: hex.toUpperCase(),
    },
    {
      role: zh ? '镜框' : 'Frame',
      name: getShortEyewearLabel(ew),
      hex: getAccessoryRepresentativeHex('eyewear', ew),
    },
    {
      role: zh ? '耳饰' : 'Ear',
      name: getShortEarringLabel(er),
      hex: getAccessoryRepresentativeHex('earring', er),
    },
  ];

  const variants = [
    {
      canvas: heroCanvas,
      tag: zh ? '当前主推' : 'SIGNATURE',
      title: mainColorName,
      subtitle: `${getShortEyewearLabel(state.eyewear)} · ${getShortEarringLabel(state.earring)}`,
      swatches: [
        state.targetHex.toUpperCase(),
        getAccessoryRepresentativeHex('eyewear', state.eyewear),
        getAccessoryRepresentativeHex('earring', state.earring),
      ],
      pieceRows: s1RowsFor(state.targetHex, state.swatchName, state.eyewear, state.earring),
    },
    {
      canvas: renderFullLookCanvas(altSpecB),
      tag: zh ? '静奢暖调' : 'QUIET WARM',
      title: resolveCardEditorialColorName(altSpecB.hex, altSpecB.swatchName),
      subtitle: `${getShortEyewearLabel(altSpecB.eyewear)} · ${getShortEarringLabel(altSpecB.earring)}`,
      swatches: [
        altSpecB.hex.toUpperCase(),
        getAccessoryRepresentativeHex('eyewear', altSpecB.eyewear),
        getAccessoryRepresentativeHex('earring', altSpecB.earring),
      ],
      pieceRows: s1RowsFor(altSpecB.hex, altSpecB.swatchName, altSpecB.eyewear, altSpecB.earring),
    },
    {
      canvas: renderFullLookCanvas(altSpecC),
      tag: zh ? '雅致冷调' : 'EDITORIAL',
      title: resolveCardEditorialColorName(altSpecC.hex, altSpecC.swatchName),
      subtitle: `${getShortEyewearLabel(altSpecC.eyewear)} · ${getShortEarringLabel(altSpecC.earring)}`,
      swatches: [
        altSpecC.hex.toUpperCase(),
        getAccessoryRepresentativeHex('eyewear', altSpecC.eyewear),
        getAccessoryRepresentativeHex('earring', altSpecC.earring),
      ],
      pieceRows: s1RowsFor(altSpecC.hex, altSpecC.swatchName, altSpecC.eyewear, altSpecC.earring),
    },
  ];

  return {
    isZh: zh,
    isFullBody: false,
    heroCanvas,
    pieces: cardPieces,
    eyewearLabel,
    earringLabel,
    variants,
  };
}

function rebuildCardTemplateTabs() {
  if (!cardTemplateTabs) return;
  cardTemplateTabs.innerHTML = '';
  LOOKBOOK_CARD_TEMPLATES.forEach((tpl) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    const isAct = tpl.id === state.cardTemplateId;
    btn.className = `card-tpl-btn${isAct ? ' active' : ''}`;
    btn.setAttribute('aria-pressed', String(isAct));
    btn.dataset.tplId = tpl.id;
    btn.textContent = isZh() ? tpl.labelZh : tpl.labelEn;
    btn.addEventListener('click', () => {
      state.cardTemplateId = tpl.id;
      rebuildCardTemplateTabs();
      refreshActiveLookbookCardPreview();
    });
    cardTemplateTabs.appendChild(btn);
  });
}

function refreshActiveLookbookCardPreview() {
  if (!cachedCardPayload) return;
  const tpl =
    LOOKBOOK_CARD_TEMPLATES.find((t) => t.id === state.cardTemplateId) ||
    LOOKBOOK_CARD_TEMPLATES[0];
  const dataUrl = renderLookbookCardDataUrl(tpl.id, cachedCardPayload);
  proofPreviewImg.src = dataUrl;
  downloadProofLink.href = dataUrl;
  downloadProofLink.download = tpl.fileSlug;
}

let lastFocusedBeforeModal = null;
const closeProofBtnEl = document.getElementById('closeProofBtn');

function closeLookbookCardStudio() {
  if (!proofModal.classList.contains('open')) return;
  proofModal.classList.remove('open');
  if (lastFocusedBeforeModal && typeof lastFocusedBeforeModal.focus === 'function') {
    lastFocusedBeforeModal.focus();
  }
}

async function openLookbookCardStudio() {
  if (!foldField) return;
  lastFocusedBeforeModal = document.activeElement;
  proofModal.classList.add('open');
  if (closeProofBtnEl) closeProofBtnEl.focus();
  cachedCardPayload = await buildLookbookCardPayload();
  rebuildCardTemplateTabs();
  refreshActiveLookbookCardPreview();
}

document.getElementById('saveProofBtn').addEventListener('click', openLookbookCardStudio);
if (openCardStudioS2Btn) {
  openCardStudioS2Btn.addEventListener('click', openLookbookCardStudio);
}

closeProofBtnEl.addEventListener('click', closeLookbookCardStudio);
proofModal.addEventListener('click', (e) => {
  if (e.target === proofModal) closeLookbookCardStudio();
});
document.addEventListener('keydown', (e) => {
  if (!proofModal.classList.contains('open')) return;
  if (e.key === 'Escape') {
    e.preventDefault();
    closeLookbookCardStudio();
    return;
  }
  if (e.key === 'Tab') {
    const focusables = Array.from(
      proofModal.querySelectorAll('button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])'),
    );
    if (focusables.length === 0) return;
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  }
});

// =====================================================================
// STAGE 2: FULL-BODY GARMENT PIECE DECONSTRUCTION, PER-PIECE DYE & AI RENDER
// =====================================================================
const byokProvider = document.getElementById('byokProvider');
const byokKey = document.getElementById('byokKey');
const byokModel = document.getElementById('byokModel');
const byokBaseUrl = document.getElementById('byokBaseUrl');
const runBakeBtn = document.getElementById('runBakeBtn');
const bakeStatus = document.getElementById('bakeStatus');
const downloadBakedLink = document.getElementById('downloadBakedLink');

function getActiveStage2Piece() {
  if (!s2Session || !s2Session.pieces.length) return null;
  return s2Session.pieces.find((p) => p.id === s2Session.activePieceId) || s2Session.pieces[0];
}

// Build Stage 2 16-Swatch Grid & 6-Fabric Grid & Expansion Silhouette Selectors
if (s2SwatchGrid) {
  SWATCHES.forEach((sw) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'swatch';
    btn.setAttribute('aria-pressed', 'false');
    btn.style.backgroundColor = sw.hex;
    const lbl = `${isZh() ? sw.nameZh : sw.name} (${sw.hex})`;
    btn.title = lbl;
    btn.setAttribute('aria-label', lbl);
    btn.dataset.hex = sw.hex;
    btn.dataset.name = sw.name;
    btn.dataset.nameZh = sw.nameZh;
    btn.addEventListener('click', () => {
      applyColorToActiveStage2Piece(sw.hex, sw.name, true);
    });
    s2SwatchGrid.appendChild(btn);
  });
}

function rebuildStage2FabricButtons() {
  if (!s2FabricGroup) return;
  const activeP = getActiveStage2Piece();
  const curFab = activeP?.fabric || 'tailored-wool';
  s2FabricGroup.innerHTML = '';
  STAGE2_FABRICS.forEach((f) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    const isAct = f.id === curFab;
    btn.className = `s2-fab-btn${isAct ? ' active' : ''}`;
    btn.setAttribute('aria-pressed', String(isAct));
    btn.dataset.s2fabric = f.id;
    btn.textContent = isZh() ? f.labelZh : f.label;
    btn.addEventListener('click', () => {
      const p = getActiveStage2Piece();
      if (!p) return;
      p.fabric = f.id;
      syncStage2PieceControls();
      syncStage2UiState();
      renderFrame();
    });
    s2FabricGroup.appendChild(btn);
  });
}

function rebuildExpansionSelects() {
  if (s2ExpOuterSelect) {
    const cur = s2ExpOuterSelect.value || 'none';
    s2ExpOuterSelect.innerHTML = '';
    HALF_BODY_EXPANSION_TEMPLATES.outerwear.forEach((o) => {
      const opt = document.createElement('option');
      opt.value = o.id;
      opt.textContent = `${o.icon} ${isZh() ? o.labelZh : o.label}`;
      s2ExpOuterSelect.appendChild(opt);
    });
    s2ExpOuterSelect.value = cur;
  }
  if (s2ExpBottomSelect) {
    const cur = s2ExpBottomSelect.value || 'wide-trousers';
    s2ExpBottomSelect.innerHTML = '';
    HALF_BODY_EXPANSION_TEMPLATES.bottoms.forEach((b) => {
      const opt = document.createElement('option');
      opt.value = b.id;
      opt.textContent = `${b.icon} ${isZh() ? b.labelZh : b.label}`;
      s2ExpBottomSelect.appendChild(opt);
    });
    s2ExpBottomSelect.value = cur;
  }
}
rebuildExpansionSelects();
rebuildStage2FabricButtons();

function renderStage2PieceChips() {
  if (!s2PiecesGrid) return;
  s2PiecesGrid.innerHTML = '';
  if (!s2Session || !s2Session.pieces.length) return;

  s2Session.pieces.forEach((p) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    const isAct = p.id === s2Session.activePieceId;
    btn.className = `s2-piece-chip${isAct ? ' active' : ''}`;
    btn.setAttribute('aria-pressed', String(isAct));
    btn.dataset.pieceId = p.id;
    const name = isZh() ? p.labelZh : p.labelEn;
    const statusText = p.isVirtualExpansion
      ? (isZh() ? `延展 ${p.targetHex}` : `Add ${p.targetHex}`)
      : p.keepOriginal
        ? (isZh() ? '原色' : 'Orig')
        : p.targetHex;
    const dotHex = p.keepOriginal ? p.origHex : p.targetHex;
    btn.innerHTML =
      `<span class="s2-piece-left"><span aria-hidden="true">${p.icon}</span><span class="s2-piece-name">${name}</span></span>` +
      `<span class="s2-piece-right"><span class="s2-piece-tag">${statusText}</span><span class="s2-piece-dot" style="background-color:${dotHex}" aria-hidden="true"></span></span>`;
    btn.addEventListener('click', () => selectStage2PieceById(p.id, true));
    s2PiecesGrid.appendChild(btn);
  });
}

function selectStage2PieceById(pieceId, flashContour = false) {
  if (!s2Session) return;
  const target = s2Session.pieces.find((p) => p.id === pieceId);
  if (!target) return;
  s2Session.activePieceId = target.id;
  const reducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (flashContour && !target.isVirtualExpansion && !reducedMotion) {
    s2ContourPulseUntil = performance.now() + 1400;
    setTimeout(() => {
      if (state.workflowStage === 2) renderFrame();
    }, 1450);
  }
  renderStage2PieceChips();
  syncStage2PieceControls();
  renderFrame();
}

function syncStage2PieceControls() {
  const p = getActiveStage2Piece();
  if (!p) return;

  const pName = isZh() ? p.labelZh : p.labelEn.toUpperCase();
  if (s2Card2Title) {
    s2Card2Title.textContent = isZh()
      ? `🎨 单品调色 · ${p.icon} ${pName}`
      : `🎨 PIECE DYE · ${p.icon} ${pName}`;
  }

  const activeHex = (p.keepOriginal ? p.origHex : p.targetHex).toUpperCase();
  if (s2ColorPicker) s2ColorPicker.value = activeHex.toLowerCase();
  if (s2HexInput) s2HexInput.value = activeHex;

  const [r, g, b] = parseHexRgb(activeHex);
  const [h, s, l] = rgbToHsl(r, g, b);
  if (s2HueSlider) s2HueSlider.value = String(h);
  if (s2ToneSlider) {
    s2ToneSlider.value = String(clamp(Math.round(l * 100), 14, 88));
    const midHex = hslToHex(h, Math.max(0.45, s), 0.5);
    const darkHex = hslToHex(h, Math.max(0.35, s), 0.16);
    const lightHex = hslToHex(h, Math.max(0.3, s * 0.75), 0.88);
    s2ToneSlider.style.backgroundImage = `linear-gradient(to right, ${darkHex} 0%, ${midHex} 50%, ${lightHex} 100%)`;
  }

  if (s2SwatchGrid) {
    for (const el of s2SwatchGrid.querySelectorAll('.swatch')) {
      const match = !p.keepOriginal && el.dataset.hex.toUpperCase() === activeHex;
      el.classList.toggle('active', match);
      el.setAttribute('aria-pressed', String(match));
    }
  }

  if (s2PieceStatusReadout) {
    if (p.keepOriginal && !p.isVirtualExpansion) {
      s2PieceStatusReadout.textContent = isZh() ? `保持原色 (${p.origHex})` : `Original (${p.origHex})`;
    } else {
      const swLabel = getSwatchDisplayName(p.targetHex, p.swatchName);
      s2PieceStatusReadout.textContent = swLabel;
    }
  }

  const fabSpec = STAGE2_FABRICS.find((f) => f.id === p.fabric) || STAGE2_FABRICS[0];
  if (s2ActiveFabricLabel) {
    s2ActiveFabricLabel.textContent = isZh() ? fabSpec.labelZh : fabSpec.label;
  }
  rebuildStage2FabricButtons();
}

function applyColorToActiveStage2Piece(hex, label = 'Custom Dye', syncSliders = true) {
  const p = getActiveStage2Piece();
  if (!p || !/^#[0-9a-fA-F]{6}$/.test(hex)) return;
  p.targetHex = hex.toUpperCase();
  p.keepOriginal = false;

  let matchedName = label;
  if (s2SwatchGrid) {
    for (const el of s2SwatchGrid.querySelectorAll('.swatch')) {
      if (el.dataset.hex.toUpperCase() === p.targetHex) matchedName = el.dataset.name;
    }
  }
  p.swatchName = matchedName;

  // Switch back to interactive multi-piece draft view when user tweaks piece colors after a render
  if (state.s2ViewMode === 'full-baked') {
    state.s2ViewMode = 'draft';
  }

  if (syncSliders) {
    syncStage2PieceControls();
  } else {
    if (s2ColorPicker) s2ColorPicker.value = p.targetHex.toLowerCase();
    if (s2HexInput) s2HexInput.value = p.targetHex;
    if (s2PieceStatusReadout) {
      s2PieceStatusReadout.textContent = getSwatchDisplayName(p.targetHex, p.swatchName);
    }
  }
  renderStage2PieceChips();
  syncStage2UiState();
  renderFrame();
}

if (s2ResetPieceBtn) {
  s2ResetPieceBtn.addEventListener('click', () => {
    const p = getActiveStage2Piece();
    if (!p || p.isVirtualExpansion) return;
    p.keepOriginal = true;
    p.targetHex = p.origHex;
    p.swatchName = 'Original Tone';
    renderStage2PieceChips();
    syncStage2PieceControls();
    syncStage2UiState();
    renderFrame();
  });
}

if (s2HueSlider) {
  s2HueSlider.addEventListener('input', (e) => {
    const h = Number(e.target.value);
    const l = clamp(Number(s2ToneSlider.value) / 100, 0.14, 0.88);
    const hex = hslToHex(h, 0.56, l);
    applyColorToActiveStage2Piece(hex, 'Custom Spectrum', false);
  });
}
if (s2ToneSlider) {
  s2ToneSlider.addEventListener('input', (e) => {
    const h = Number(s2HueSlider.value);
    const l = clamp(Number(e.target.value) / 100, 0.14, 0.88);
    const sat = l > 0.75 ? 0.46 : 0.56;
    const hex = hslToHex(h, sat, l);
    applyColorToActiveStage2Piece(hex, 'Custom Spectrum', false);
  });
}
if (s2ColorPicker) {
  s2ColorPicker.addEventListener('input', (e) => {
    applyColorToActiveStage2Piece(e.target.value, 'Custom Picker', true);
  });
}
if (s2HexInput) {
  s2HexInput.addEventListener('input', (e) => {
    const v = e.target.value.trim();
    const norm = v.startsWith('#') ? v : `#${v}`;
    if (/^#[0-9a-fA-F]{6}$/.test(norm)) {
      applyColorToActiveStage2Piece(norm, 'Custom Hex', true);
    }
  });
}

function handleExpansionSilhouetteChange() {
  if (!s2Session) return;
  const outId = s2ExpOuterSelect?.value || 'none';
  const botId = s2ExpBottomSelect?.value || 'wide-trousers';
  s2Session.expOuterId = outId;
  s2Session.expBottomId = botId;
  s2Session.silhouetteChangedForExpand = true;

  // Keep real upper pieces (top/scarf/hat), replace lower/virtual pieces with chosen silhouettes for expansion render!
  const realCore = s2Session.pieces.filter(
    (p) => !p.isVirtualExpansion && (p.kind === 'top' || p.kind === 'inner-top' || p.kind === 'scarf' || p.kind === 'hat'),
  );
  const baseUpper = realCore.length ? realCore : s2Session.pieces.filter((p) => !p.isVirtualExpansion).slice(0, 1);
  const virtuals = buildVirtualExpansionPieces(outId, botId);
  s2Session.pieces = [...baseUpper, ...virtuals];
  s2Session.activePieceId = virtuals[virtuals.length - 1]?.id || s2Session.pieces[0]?.id;
  renderStage2PieceChips();
  syncStage2PieceControls();
  syncStage2UiState();
  renderFrame();
}

if (s2ExpOuterSelect) s2ExpOuterSelect.addEventListener('change', handleExpansionSilhouetteChange);
if (s2ExpBottomSelect) s2ExpBottomSelect.addEventListener('change', handleExpansionSilhouetteChange);

if (toggleCalloutsBtn) {
  toggleCalloutsBtn.addEventListener('click', () => {
    state.s2ShowCallouts = !state.s2ShowCallouts;
    syncStage2UiState();
    renderFrame();
  });
}

function rebuildByokOptions() {
  const cur = byokProvider.value || BYOK_PROVIDERS[0].id;
  byokProvider.innerHTML = '';
  BYOK_PROVIDERS.forEach((p) => {
    const opt = document.createElement('option');
    opt.value = p.id;
    opt.textContent = isZh() ? p.labelZh : p.label;
    byokProvider.appendChild(opt);
  });
  byokProvider.value = BYOK_PROVIDERS.some((p) => p.id === cur) ? cur : BYOK_PROVIDERS[0].id;
}
rebuildByokOptions();

function syncStage2UiState() {
  const hasUserKey = Boolean(byokKey.value.trim());

  if (s2EngineMeta) {
    s2EngineMeta.textContent = hasUserKey
      ? (isZh() ? '✓ 已填自定义 Key' : '✓ BYOK Key Set')
      : '1-Call BYOK';
  }

  const totalPieces = s2Session?.pieces?.length || 0;
  const modifiedPieces = s2Session ? s2Session.pieces.filter((p) => !p.keepOriginal || p.isVirtualExpansion) : [];

  if (s2DetectedCountMeta) {
    s2DetectedCountMeta.textContent = isZh()
      ? `已识别 ${totalPieces} 件 · 点击画布可选中`
      : `${totalPieces} Pieces · Click Stage`;
  }

  if (s2MultiRecipeSummary && s2Session) {
    if (modifiedPieces.length === 0) {
      const names = s2Session.pieces.map((p) => `${p.icon}${isZh() ? p.labelZh : p.labelEn}`).join(' · ');
      s2MultiRecipeSummary.textContent = isZh()
        ? `已自动拆解：${names}。点击左侧衣服或上方标签逐件改色与选面料，再一键渲染全身 3D 光影。`
        : `Deconstructed: ${names}. Click any garment on canvas or chip above to recolor, then render full-body 3D lighting.`;
    } else {
      const modSummary = modifiedPieces
        .map((p) => {
          const fab = STAGE2_FABRICS.find((f) => f.id === p.fabric) || STAGE2_FABRICS[0];
          return `${p.icon}${isZh() ? p.labelZh : p.labelEn} → ${p.targetHex} (${isZh() ? fab.labelZh : fab.label})`;
        })
        .join(' · ');
      s2MultiRecipeSummary.textContent = isZh()
        ? `待渲染配方 (${modifiedPieces.length}/${totalPieces} 件改色)：${modSummary}`
        : `Active Multi-Piece Recipe (${modifiedPieces.length}/${totalPieces} dyed): ${modSummary}`;
    }
  }

  const validAi = hasValidStage2AiRender();
  const isExpandJob = Boolean(s2Session?.isHalfBodySource || s2Session?.silhouetteChangedForExpand);
  if (runBakeBtn) {
    if (isExpandJob) {
      runBakeBtn.textContent = isZh()
        ? '⚡ 一键 AI 延展渲染全身多单品穿搭大片 (~13s)'
        : '⚡ Expand & Render Full-Body Multi-Piece Outfit (~13s)';
    } else if (validAi) {
      runBakeBtn.textContent = isZh()
        ? '⚡ 重新 AI 精修渲染当前全身分区穿搭 (~12s)'
        : '⚡ Re-Render Full-Body Multi-Piece Outfit (~12s)';
    } else {
      runBakeBtn.textContent = isZh()
        ? '⚡ 一键 AI 渲染全身分区穿搭大片 (~12s)'
        : '⚡ Render Full-Body Multi-Piece Outfit (~12s)';
    }
  }

  if (toggleCalloutsBtn) {
    toggleCalloutsBtn.setAttribute('aria-pressed', String(state.s2ShowCallouts));
    toggleCalloutsBtn.textContent = state.s2ShowCallouts
      ? (isZh() ? '🏷️ 隐藏引线' : '🏷️ Hide Tags')
      : (isZh() ? '🏷️ 显示引线' : '🏷️ Show Tags');
  }

  if (s2ViewGroup) {
    for (const btn of s2ViewGroup.querySelectorAll('[data-s2view]')) {
      const mode = btn.dataset.s2view;
      const act = mode === state.s2ViewMode;
      btn.classList.toggle('active', act);
      btn.setAttribute('aria-pressed', String(act));
      if (mode === 'draft') btn.disabled = false;
      else btn.disabled = !validAi;
    }
  }

  if (s2ProvenanceBadge) {
    if (validAi) {
      s2ProvenanceBadge.textContent = state.bakedProviderTag || (isZh() ? '✨ AI 全身成片就绪' : '✨ AI Outfit Ready');
    } else {
      s2ProvenanceBadge.textContent = isZh()
        ? `✂️ ${totalPieces} 件单品可独立改色`
        : `✂️ ${totalPieces} Pieces Interactive`;
    }
  }
}

function syncProviderDefaults(providerId, preserveInputs = false) {
  const spec = BYOK_PROVIDERS.find((p) => p.id === providerId) || BYOK_PROVIDERS[0];
  if (!preserveInputs) {
    byokModel.value = spec.defaultModel;
    byokBaseUrl.value = spec.defaultBaseUrl;
  }
  byokKey.placeholder = isZh() ? spec.keyPlaceholderZh : spec.keyPlaceholder;
  syncStage2UiState();
}

syncProviderDefaults(BYOK_PROVIDERS[0].id);

let hasSavedByokProvider = false;
try {
  const saved = JSON.parse(localStorage.getItem(BYOK_STORAGE_KEY) || '{}');
  if (saved.provider && BYOK_PROVIDERS.some((p) => p.id === saved.provider)) {
    hasSavedByokProvider = true;
    byokProvider.value = saved.provider;
    syncProviderDefaults(saved.provider);
  }
  if (saved.apiKey) byokKey.value = saved.apiKey;
  if (saved.modelName) byokModel.value = saved.modelName;
  if (saved.baseUrl) byokBaseUrl.value = saved.baseUrl;
} catch {
  // ignore storage errors
}

getLocalProxyCapabilities().then((caps) => {
  localProxyCaps = caps || { proxy: false };
  // On static hosts (e.g. GitHub Pages with no local CORS proxy), default to a browser-direct CORS provider!
  if (!localProxyCaps.proxy && !hasSavedByokProvider) {
    const directDefault = isZh() ? 'qwen-siliconflow' : 'gemini';
    if (BYOK_PROVIDERS.some((p) => p.id === directDefault)) {
      byokProvider.value = directDefault;
      syncProviderDefaults(directDefault);
    }
  }
  rebuildByokOptions();
  if (byokDrawer) {
    byokDrawer.open = !byokKey.value.trim();
  }
  syncStage2UiState();
});

byokProvider.addEventListener('change', () => syncProviderDefaults(byokProvider.value));
byokKey.addEventListener('input', () => syncStage2UiState());

function setStage2ViewMode(mode) {
  state.s2ViewMode = mode;
  if (hasValidStage2AiRender() && s2Session?.bakedBoardCanvas) {
    if (state.s2ViewMode === 'split-draft' && (state.splitNorm < 0.14 || state.splitNorm > 0.86)) {
      state.splitNorm = 0.46;
    }
    try {
      downloadBakedLink.href = s2Session.bakedBoardCanvas.toDataURL('image/png');
    } catch {
      downloadBakedLink.href = s2Session.bakedCropDataUrl || '#';
    }
    downloadBakedLink.download = 'atelier-stage2-fullbody-outfit.png';
    downloadBakedLink.textContent = isZh() ? '⬇️ 下载全身穿搭成片' : '⬇️ Download Full-Body Outfit';
    downloadBakedLink.style.display = 'inline-block';
  } else {
    downloadBakedLink.style.display = 'none';
  }
  syncStage2UiState();
  renderFrame();
}

function clearStage2MediaState() {
  if (downloadBakedLink) {
    downloadBakedLink.style.display = 'none';
  }
}

async function buildDeconstructedSessionFromImage(imgSource, subjKey, isPresetShowcase = false) {
  const framed = frameFullBodyOnBoard(imgSource, S2_W, S2_H);
  const [decon, faceAnchors] = await Promise.all([
    deconstructFullBodyPieces({
      boardCanvas: framed.boardCanvas,
      cropCanvas: framed.cropCanvas,
      boardRgba: framed.boardRgba,
      drawBox: framed.drawBox,
      getSegFormerEngine: getLazySegFormerEngine,
      getClothingSegmenter: getLazyClothingSegmenter,
    }),
    detectFaceAnchorsOnCanvas(framed.boardCanvas),
  ]);

  let pieces = decon.pieces;
  const isHalfBodySource = !isPresetShowcase && !decon.hasLowerBody && lastPortraitStage1CropRatio > 0.78;
  if (isHalfBodySource) {
    const outId = s2ExpOuterSelect?.value || 'open-blazer';
    const botId = s2ExpBottomSelect?.value || 'wide-trousers';
    if (s2ExpOuterSelect) s2ExpOuterSelect.value = outId;
    if (s2ExpBottomSelect) s2ExpBottomSelect.value = botId;
    pieces = [...pieces, ...buildVirtualExpansionPieces(outId, botId)];
  }

  return {
    subjectKey: subjKey,
    boardCanvas: framed.boardCanvas,
    cropCanvas: framed.cropCanvas,
    boardRgba: framed.boardRgba,
    drawBox: framed.drawBox,
    pieces,
    activePieceId: pieces[0]?.id || '',
    faceAnchors,
    baseHasBakedAccessories: isPresetShowcase,
    isHalfBodySource,
    expOuterId: s2ExpOuterSelect?.value || 'none',
    expBottomId: s2ExpBottomSelect?.value || 'wide-trousers',
    silhouetteChangedForExpand: false,
    bakedBoardCanvas: null,
    bakedCropCanvas: null,
    bakedCropDataUrl: null,
    bakedPiecesSignature: '',
    syncedStage1Hex: '#1E3A5F',
  };
}

async function prepareAndActivateStage2Session() {
  const myGen = ++s2PrepareGen;
  const subjKey = getSubjectKey();

  if (s2SessionCache.has(subjKey)) {
    s2Session = s2SessionCache.get(subjKey);
  } else {
    s2Session = null;
    renderFrame();
    showStatusToast(
      isZh()
        ? '✂️ 正在自动识别并拆解全身单品（外套 / 内搭 / 裤裙 / 配饰）...'
        : '✂️ Auto-deconstructing full-body garment pieces (coat / top / bottoms)...',
    );
    try {
      const isPreset = SHOWCASE_BENCHMARKS.has(state.benchmark) && !customImageBitmap;
      const srcImg = isPreset
        ? await loadImage(`./samples/${state.benchmark}-stage2-fullbody.jpg`)
        : customImageBitmap;
      const built = await buildDeconstructedSessionFromImage(srcImg, subjKey, isPreset);
      if (myGen !== s2PrepareGen) return;
      s2SessionCache.set(subjKey, built);
      s2Session = built;
    } catch (err) {
      console.warn('[stage2] Deconstruct error:', err);
      hideStatusToast();
      return;
    }
    hideStatusToast();
  }

  // Carry over Stage 1's chosen garment dye color onto the primary upper garment if changed!
  if (s2Session && s2Session.syncedStage1Hex !== state.targetHex) {
    const primaryTop =
      s2Session.pieces.find((p) => p.kind === 'inner-top' || p.kind === 'top') ||
      s2Session.pieces.find((p) => p.kind === 'outerwear');
    if (primaryTop) {
      const isPresetDefaultNavy =
        s2Session.baseHasBakedAccessories && state.targetHex.toUpperCase() === '#1E3A5F';
      if (isPresetDefaultNavy) {
        primaryTop.keepOriginal = true;
        primaryTop.targetHex = primaryTop.origHex;
      } else {
        primaryTop.keepOriginal = false;
        primaryTop.targetHex = state.targetHex;
        primaryTop.swatchName = state.swatchName;
      }
    }
    s2Session.syncedStage1Hex = state.targetHex;
  }

  if (s2SilhouetteDrawer) {
    s2SilhouetteDrawer.open = Boolean(s2Session?.isHalfBodySource);
  }

  state.s2ViewMode = hasValidStage2AiRender() ? 'split-draft' : 'draft';
  renderStage2PieceChips();
  syncStage2PieceControls();
  syncStage2UiState();
  renderFrame();

  if (bakeStatus) {
    bakeStatus.style.color = '#1e5945';
    bakeStatus.textContent = s2Session.isHalfBodySource
      ? (isZh()
          ? `✓ 检测到半身人像：已为你配置全身延展单品（共 ${s2Session.pieces.length} 件），选好各件颜色后点击上方按钮直接渲染全身穿搭大片！`
          : `✓ Half-body portrait detected: choose colors for each expanded piece (${s2Session.pieces.length} pieces) & click above to render full-body lookbook!`)
      : (isZh()
          ? `✓ 已自动拆解出 ${s2Session.pieces.length} 件全身单品！直接点击画布上的衣服即可逐件实时换色，完成后点上方按钮渲染 3D 全身质感。`
          : `✓ Auto-deconstructed ${s2Session.pieces.length} garment pieces! Click any piece directly on the stage to dye at 60fps, then render 3D studio lighting.`);
  }
}

if (s2ViewGroup) {
  s2ViewGroup.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-s2view]');
    if (!btn || btn.disabled) return;
    setStage2ViewMode(btn.dataset.s2view);
  });
}

function startDevelopingHud() {
  if (!developingHud) return;
  const startTs = performance.now();
  if (developingTimerId) clearInterval(developingTimerId);
  developingText.textContent = isZh()
    ? '🎞️ 正在按每件单品的配色与面料渲染全身 3D 穿搭成片...'
    : '🎞️ Rendering full-body 3D multi-piece outfit & fabric drape...';
  developingTimer.textContent = '0.0s';
  developingHud.classList.add('visible');
  developingTimerId = setInterval(() => {
    const sec = (performance.now() - startTs) / 1000;
    developingTimer.textContent = `${sec.toFixed(1)}s`;
  }, 100);
}

function stopDevelopingHud() {
  if (developingTimerId) {
    clearInterval(developingTimerId);
    developingTimerId = null;
  }
  if (developingHud) developingHud.classList.remove('visible');
}

async function switchWorkflowStage(targetStage) {
  state.workflowStage = targetStage === 2 ? 2 : 1;
  const isS2 = state.workflowStage === 2;

  navStage1Btn.classList.toggle('active', !isS2);
  navStage1Btn.setAttribute('aria-pressed', String(!isS2));
  navStage2Btn.classList.toggle('active', isS2);
  navStage2Btn.setAttribute('aria-pressed', String(isS2));
  stage1Controls.classList.toggle('hidden', isS2);
  if (stage1DispatchStrip) stage1DispatchStrip.classList.toggle('hidden', isS2);
  stage2Controls.classList.toggle('hidden', !isS2);
  if (mobileS1Tabs) mobileS1Tabs.classList.toggle('hidden', isS2);
  if (mobileS2Tabs) mobileS2Tabs.classList.toggle('hidden', !isS2);
  stage1CurtainBar.style.display = isS2 ? 'none' : 'flex';
  if (stage2ViewBar) stage2ViewBar.style.display = isS2 ? 'flex' : 'none';
  washiTape.classList.toggle('is-stage2', isS2);
  washiTape.textContent = isS2
    ? (isZh() ? 'STAGE 2 · 全身单品拆解 · 分区换色与 AI 穿搭渲染' : 'STAGE 2 · FULL-BODY PIECE DECONSTRUCTION & AI RENDER')
    : (isZh() ? 'STAGE 1 · 60FPS 2.5D 光学实时试穿草稿' : 'STAGE 1 · 60FPS 2.5D OPTICAL TRY-ON DRAFT');

  if (isS2) {
    await prepareAndActivateStage2Session();
    return;
  }
  stopDevelopingHud();
  downloadBakedLink.style.display = 'none';
  renderFrame();
}

navStage1Btn.addEventListener('click', () => switchWorkflowStage(1));
navStage2Btn.addEventListener('click', () => switchWorkflowStage(2));
document.getElementById('openStage2Btn').addEventListener('click', () => switchWorkflowStage(2));
document.getElementById('backToStage1Btn').addEventListener('click', () => switchWorkflowStage(1));

function setMobileStage1Tab(tabId) {
  if (mobileS1Tabs) {
    for (const btn of mobileS1Tabs.querySelectorAll('[data-ms1-tab]')) {
      const act = btn.dataset.ms1Tab === tabId;
      btn.classList.toggle('active', act);
      btn.setAttribute('aria-pressed', String(act));
    }
  }
  for (const el of document.querySelectorAll('[data-m-s1]')) {
    el.classList.toggle('m-tab-active', el.dataset.mS1 === tabId);
  }
}

function setMobileStage2Tab(tabId) {
  if (mobileS2Tabs) {
    for (const btn of mobileS2Tabs.querySelectorAll('[data-ms2-tab]')) {
      const act = btn.dataset.ms2Tab === tabId;
      btn.classList.toggle('active', act);
      btn.setAttribute('aria-pressed', String(act));
    }
  }
  for (const el of document.querySelectorAll('[data-m-s2]')) {
    el.classList.toggle('m-tab-active', el.dataset.mS2 === tabId);
  }
}

if (mobileS1Tabs) {
  mobileS1Tabs.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-ms1-tab]');
    if (btn) setMobileStage1Tab(btn.dataset.ms1Tab);
  });
}
if (mobileS2Tabs) {
  mobileS2Tabs.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-ms2-tab]');
    if (btn) setMobileStage2Tab(btn.dataset.ms2Tab);
  });
}

async function executeStage2RenderJob() {
  if (!foldField || !s2Session) return;
  const jobSpec = BYOK_PROVIDERS.find((p) => p.id === byokProvider.value) || BYOK_PROVIDERS[0];
  const modelToUse = byokModel.value;
  const baseUrlToUse = byokBaseUrl.value;

  runBakeBtn.disabled = true;
  startDevelopingHud();
  bakeStatus.style.color = 'var(--muted)';

  const isExpandJob = Boolean(s2Session.isHalfBodySource || s2Session.silhouetteChangedForExpand);

  const buildCurrentDraftCropCanvas = (sess) => {
    if (sess.isHalfBodySource || sess.silhouetteChangedForExpand) {
      return renderFullLookCanvas('current');
    }
    const needOverlayAcc =
      !sess.baseHasBakedAccessories ||
      state.eyewear !== 'titanium' ||
      state.earring !== 'silver';
    const fullDraftBoard = compositeMultiPieceDraftCanvas({
      boardRgba: sess.boardRgba,
      pieces: sess.pieces,
      faceAnchors: sess.faceAnchors,
      drawOverlayAccessories: needOverlayAcc,
      accessoryState: state,
    });
    const { dx, dy, dw, dh } = sess.drawBox;
    const c = document.createElement('canvas');
    c.width = dw;
    c.height = dh;
    c.getContext('2d').drawImage(fullDraftBoard, dx, dy, dw, dh, 0, 0, dw, dh);
    return c;
  };

  const buildRecipePayload = (sess, modeStr) => ({
    lang: state.lang,
    mode: modeStr,
    hex: state.targetHex,
    swatchName: state.swatchName,
    fabric: state.fabric,
    eyewear: state.eyewear,
    earring: state.earring,
    pieces: sess.pieces.map((p) => ({
      label: isZh() ? p.labelZh : p.labelEn,
      labelEn: p.labelEn,
      hex: p.keepOriginal ? p.origHex : p.targetHex,
      origHex: p.origHex,
      swatchName: p.swatchName,
      fabric: p.fabric,
      keepOriginal: p.keepOriginal,
      promptSilhouette: p.promptSilhouette,
    })),
  });

  try {
    localStorage.setItem(
      BYOK_STORAGE_KEY,
      JSON.stringify({
        provider: byokProvider.value,
        apiKey: byokKey.value.trim(),
        modelName: byokModel.value.trim(),
        baseUrl: byokBaseUrl.value.trim(),
      }),
    );

    const activeSess = s2Session;
    const sigAtStart = getStage2PiecesSignature(activeSess);
    const inputCanvas = buildCurrentDraftCropCanvas(activeSess);

    const result = await runStage2ByokBake({
      provider: jobSpec.id,
      apiKey: byokKey.value,
      baseUrl: baseUrlToUse,
      modelName: modelToUse,
      draftCanvas: inputCanvas,
      recipe: buildRecipePayload(
        activeSess,
        isExpandJob ? 'halfbody-expand-fullbody' : 'fullbody-in-place',
      ),
      onProgress: (msg) => {
        bakeStatus.textContent = msg;
        if (developingText) developingText.textContent = msg;
      },
    });

    state.bakedProviderTag = `✨ ${modelToUse.trim() || jobSpec.defaultModel}`;
    const renderedImg = await loadImage(result.url);

    if (isExpandJob) {
      const upgraded = await buildDeconstructedSessionFromImage(renderedImg, activeSess.subjectKey, true);
      upgraded.bakedBoardCanvas = upgraded.boardCanvas;
      upgraded.bakedCropCanvas = upgraded.cropCanvas;
      upgraded.bakedCropDataUrl = result.url;
      upgraded.bakedPiecesSignature = getStage2PiecesSignature(upgraded);
      s2SessionCache.set(activeSess.subjectKey, upgraded);
      s2Session = upgraded;
      renderStage2PieceChips();
      syncStage2PieceControls();
      setStage2ViewMode('draft');
      bakeStatus.style.color = 'var(--forest)';
      bakeStatus.textContent = isZh()
        ? `✓ 已生成全身穿搭大片并自动拆解出 ${upgraded.pieces.length} 件单品！现在可直接点击全身各件衣服继续换色，或冲印 3:4 穿搭样卡。`
        : `✓ Expanded to full-body lookbook & deconstructed ${upgraded.pieces.length} pieces! Click any garment to dye or export a 3:4 card.`;
    } else {
      const { dx, dy, dw, dh } = activeSess.drawBox;
      const cleanCrop = document.createElement('canvas');
      cleanCrop.width = dw;
      cleanCrop.height = dh;
      drawImageCoverRect(cleanCrop.getContext('2d'), renderedImg, 0, 0, dw, dh);

      const bakedBoard = document.createElement('canvas');
      bakedBoard.width = S2_W;
      bakedBoard.height = S2_H;
      const bctx = bakedBoard.getContext('2d');
      drawDraftingMatBackground(bctx, S2_W, S2_H, activeSess.drawBox);
      bctx.drawImage(cleanCrop, dx, dy);

      activeSess.bakedCropCanvas = cleanCrop;
      activeSess.bakedBoardCanvas = bakedBoard;
      activeSess.bakedCropDataUrl = result.url;
      activeSess.bakedPiecesSignature = sigAtStart;
      state.splitNorm = 0.46;
      setStage2ViewMode('split-draft');
      bakeStatus.style.color = 'var(--forest)';
      bakeStatus.textContent = isZh()
        ? '✓ 全身多单品 3D 光影与面料渲染完成！可拖动 ⇄ 对比或点击上方冲印 3:4 穿搭手稿样卡。'
        : '✓ Full-body multi-piece 3D outfit rendered! Drag ⇄ curtain to compare or export a 3:4 Lookbook Card.';
    }
  } catch (err) {
    bakeStatus.style.color = 'var(--danger)';
    bakeStatus.textContent = `✕ ${err.message || 'API call failed'}`;
    if (byokDrawer && !byokKey.value.trim()) {
      byokDrawer.open = true;
    }
  } finally {
    stopDevelopingHud();
    runBakeBtn.disabled = false;
    syncStage2UiState();
  }
}

runBakeBtn.addEventListener('click', () => executeStage2RenderJob());

function applyLanguage(lang) {
  hideStatusToast();
  state.lang = lang === 'zh' ? 'zh' : 'en';
  document.documentElement.lang = state.lang === 'zh' ? 'zh-CN' : 'en';
  document.title =
    state.lang === 'zh'
      ? '2.5D 光学试穿戴工坊 · 半身配饰调色 → 全身单品拆解渲染'
      : '2.5D Try-On Atelier · 60fps Optical Draft → Full-Body Outfit Render';
  try { localStorage.setItem(LANG_STORAGE_KEY, state.lang); } catch { /* ignore */ }

  const dict = I18N[state.lang];
  for (const el of document.querySelectorAll('[data-i18n]')) {
    const key = el.dataset.i18n;
    if (dict[key]) el.textContent = dict[key];
  }
  for (const b of document.querySelectorAll('#langSwitch [data-lang]')) {
    const act = b.dataset.lang === state.lang;
    b.classList.toggle('active', act);
    b.setAttribute('aria-pressed', String(act));
  }
  for (const swEl of swatchGrid.querySelectorAll('.swatch')) {
    const nm = isZh() ? swEl.dataset.nameZh : swEl.dataset.name;
    const lbl = `${nm} (${swEl.dataset.hex})`;
    swEl.title = lbl;
    swEl.setAttribute('aria-label', lbl);
  }
  if (s2SwatchGrid) {
    for (const swEl of s2SwatchGrid.querySelectorAll('.swatch')) {
      const nm = isZh() ? swEl.dataset.nameZh : swEl.dataset.name;
      const lbl = `${nm} (${swEl.dataset.hex})`;
      swEl.title = lbl;
      swEl.setAttribute('aria-label', lbl);
    }
  }
  if (canvas) {
    canvas.setAttribute(
      'aria-label',
      isZh() ? '2.5D 光学试穿戴实时预览画布' : '2.5D Optical Try-On Preview Canvas',
    );
  }
  if (state.benchmark !== 'custom') {
    lockBadge.textContent = isZh()
      ? '✓ 真脸与肤色像素 100% 物理锁定 (ΔE = 0.00)'
      : '✓ Skin & Face Pixels 100% Unaltered (ΔE = 0.00)';
  }
  washiTape.textContent = state.workflowStage === 2
    ? (isZh() ? 'STAGE 2 · 全身单品拆解 · 分区换色与 AI 穿搭渲染' : 'STAGE 2 · FULL-BODY PIECE DECONSTRUCTION & AI RENDER')
    : (isZh() ? 'STAGE 1 · 60FPS 2.5D 光学实时试穿草稿' : 'STAGE 1 · 60FPS 2.5D OPTICAL TRY-ON DRAFT');

  rebuildVibeButtons();
  rebuildByokOptions();
  rebuildExpansionSelects();
  rebuildStage2FabricButtons();
  syncProviderDefaults(byokProvider.value, true);
  if (proofModal.classList.contains('open')) {
    buildLookbookCardPayload().then((payload) => {
      cachedCardPayload = payload;
      rebuildCardTemplateTabs();
      refreshActiveLookbookCardPreview();
    });
  }
  if (state.workflowStage === 2 && s2Session) {
    renderStage2PieceChips();
    syncStage2PieceControls();
    syncStage2UiState();
    if (hasValidStage2AiRender()) {
      downloadBakedLink.textContent = isZh() ? '⬇️ 下载全身穿搭成片' : '⬇️ Download Full-Body Outfit';
    }
    if (!runBakeBtn.disabled && bakeStatus && !hasValidStage2AiRender()) {
      bakeStatus.style.color = 'var(--forest)';
      bakeStatus.textContent = isZh()
        ? `✓ 已自动拆解出 ${s2Session.pieces.length} 件全身单品！直接点击画布上的衣服即可逐件实时换色，完成后点上方按钮渲染 3D 全身质感。`
        : `✓ Auto-deconstructed ${s2Session.pieces.length} garment pieces! Click any piece directly on the stage to dye at 60fps, then render 3D studio lighting.`;
    }
  }
  updateAlbedoReadout();
  updateHudAndControls();
  renderFrame();
}

document.getElementById('langSwitch').addEventListener('click', (e) => {
  const btn = e.target.closest('[data-lang]');
  if (!btn) return;
  applyLanguage(btn.dataset.lang);
});

applyLanguage(state.lang);

const readyPromise = (async () => {
  await Promise.all(['ivory', 'jet-black', 'heather'].map((k) => loadPresetBenchmark(k)));
  await loadPresetBenchmark('ivory');
  syncAccessoryAndFabricButtons();
  setHexColor('#1E3A5F', 'Midnight Navy', true, true);
  // Pre-warm SegFormer-B2 WASM quietly in idle time so Stage 2 piece deconstruction is instant!
  setTimeout(() => {
    getLazySegFormerEngine().catch(() => {});
  }, 350);
})();

window.__RETINEX_DEMO__ = {
  ready: readyPromise,
  switchStage: (n) => switchWorkflowStage(n),
  getStage2Pieces: () =>
    (s2Session?.pieces || []).map((p) => ({
      id: p.id,
      kind: p.kind,
      labelEn: p.labelEn,
      labelZh: p.labelZh,
      origHex: p.origHex,
      targetHex: p.targetHex,
      keepOriginal: p.keepOriginal,
      fabric: p.fabric,
      anchorX: p.anchorX,
      anchorY: p.anchorY,
    })),
  selectStage2Piece(kindOrIdx) {
    if (!s2Session) return false;
    const p =
      typeof kindOrIdx === 'number'
        ? s2Session.pieces[kindOrIdx]
        : s2Session.pieces.find((item) => item.kind === kindOrIdx || item.id === kindOrIdx);
    if (!p) return false;
    selectStage2PieceById(p.id, true);
    return true;
  },
  setStage2PieceColor(hex, swatchName = 'Custom Dye', fabric = null) {
    const p = getActiveStage2Piece();
    if (!p) return false;
    if (fabric) p.fabric = fabric;
    applyColorToActiveStage2Piece(hex, swatchName, true);
    return true;
  },
  async setState(patch) {
    await readyPromise;
    if (patch.benchmark && patch.benchmark !== state.benchmark) {
      state.benchmark = patch.benchmark;
      for (const b of document.querySelectorAll('#benchGroup [data-bench]')) {
        b.classList.toggle('active', b.dataset.bench === state.benchmark);
      }
      await loadPresetBenchmark(state.benchmark);
    }
    if (patch.eyewear) state.eyewear = patch.eyewear;
    if (patch.earring) state.earring = patch.earring;
    if (patch.fabric) state.fabric = patch.fabric;
    if (typeof patch.xray === 'boolean') {
      state.xray = patch.xray;
      xrayBtn.classList.toggle('active', state.xray);
    }
    if (patch.leftMode) {
      state.leftMode = patch.leftMode;
      syncLeftModeButtons();
    }
    if (typeof patch.splitNorm === 'number') {
      state.splitNorm = clamp(patch.splitNorm, 0, 1);
    }
    syncAccessoryAndFabricButtons();
    if (patch.targetHex) {
      setHexColor(patch.targetHex, patch.swatchName || 'Custom Dye', true, true);
    } else {
      renderFrame();
    }
  },
  getState: () => ({ ...state }),
};
