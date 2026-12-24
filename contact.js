/*
 * ANONYMOUS SDMCET — Unified Contact Page Engine
 * Optical 3D Starfield, Procedural Monochrome Obsidian Globe,
 * 3-Chapter Scroll Choreography & Interactive Tactile Controls
 */

const CANVAS_ID = 'space-canvas';
const VOID_COLOR = 0x050608;
const DHARWAD = { lat: 15.4589, lon: 75.0078 };

const prefersReduced = Boolean(
  window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches
);

/* =========================================================================
   1. SOUND FX, BADGE SYNC & LIVE IST CLOCK
   ========================================================================= */
const AudioFX = window.AnonSound || {
  enabled: localStorage.getItem('anon_sound_enabled') !== 'false',
  init() {},
  tick() {},
  click() {},
  setEnabled(v) {
    this.enabled = Boolean(v);
    localStorage.setItem('anon_sound_enabled', String(this.enabled));
  },
  bindGlobalInteractions() {}
};

if (typeof AudioFX.bindGlobalInteractions === 'function') {
  AudioFX.bindGlobalInteractions({
    interactiveSelector: 'a, button, .header-link, .bento-card, .pill-btn'
  });
}

const audioToggleBtn = document.getElementById('audio-toggle');
const audioLabel = document.getElementById('audio-label');

function syncAudioToggleUI() {
  if (!audioToggleBtn) return;
  audioToggleBtn.classList.toggle('audio-active', AudioFX.enabled);
  if (audioLabel) audioLabel.textContent = AudioFX.enabled ? 'Sound: On' : 'Sound: Off';
}
syncAudioToggleUI();

if (audioToggleBtn) {
  audioToggleBtn.addEventListener('click', () => {
    AudioFX.setEnabled(!AudioFX.enabled);
    syncAudioToggleUI();
  });
}

const badgeBoot2Kali = document.getElementById('badge-boot2kali');
if (badgeBoot2Kali && localStorage.getItem('badge_boot2kali') === 'true') {
  badgeBoot2Kali.classList.add('unlocked');
}

const istClockEl = document.getElementById('ist-clock');
function updateIstClock() {
  if (!istClockEl) return;
  try {
    const fmt = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Kolkata',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false
    });
    istClockEl.textContent = `Dharwad, India \u00b7 ${fmt.format(new Date())} IST`;
  } catch (_) {
    istClockEl.textContent = 'Dharwad, India \u00b7 IST';
  }
}
updateIstClock();
setInterval(updateIstClock, 1000);

/* =========================================================================
   2. ONE-CLICK CLIPBOARD COPY & BENTO SPOTLIGHT / SIBLING DIMMING
   ========================================================================= */
async function copyText(text) {
  if (!text) return false;
  if (navigator.clipboard && window.isSecureContext) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch (_) {}
  }
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(ta);
    return ok;
  } catch (_) {
    return false;
  }
}

const toastEl = document.getElementById('contact-toast');
const toastTextEl = document.getElementById('contact-toast-text');
let toastTimer = null;

function showToast(message, variant = 'copy') {
  if (!toastEl || !toastTextEl) return;
  toastTextEl.textContent = message;
  toastEl.classList.toggle('is-focus-toast', variant === 'focus');
  toastEl.classList.add('is-visible');
  toastEl.setAttribute('aria-hidden', 'false');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toastEl.classList.remove('is-visible');
    toastEl.setAttribute('aria-hidden', 'true');
  }, 2100);
}

// Pointer-following subtle sheen on pill buttons
document.querySelectorAll('.pill-btn').forEach((btn) => {
  btn.addEventListener('pointermove', (e) => {
    const rect = btn.getBoundingClientRect();
    btn.style.setProperty('--bx', `${(e.clientX - rect.left).toFixed(1)}px`);
    btn.style.setProperty('--by', `${(e.clientY - rect.top).toFixed(1)}px`);
  });
});

document.querySelectorAll('[data-copy]').forEach((btn) => {
  let resetTimer = null;

  btn.addEventListener('click', async (e) => {
    e.stopPropagation();
    const val = btn.getAttribute('data-copy');
    const toastMsg = btn.getAttribute('data-toast') || `Copied ${val}`;
    const ok = await copyText(val);
    if (ok) {
      AudioFX.tick(680);
      btn.classList.add('is-copied');
      showToast(toastMsg, 'copy');
      clearTimeout(resetTimer);
      resetTimer = setTimeout(() => {
        btn.classList.remove('is-copied');
      }, 1900);
    }
  });
});

const bentoGrid = document.getElementById('channels-bento-grid');
const bentoCards = Array.from(document.querySelectorAll('.bento-card'));

bentoCards.forEach((card) => {
  card.addEventListener('pointermove', (e) => {
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    card.style.setProperty('--mx', `${x.toFixed(1)}px`);
    card.style.setProperty('--my', `${y.toFixed(1)}px`);
  });

  card.addEventListener('mouseenter', () => {
    if (bentoGrid) bentoGrid.classList.add('is-dimming');
  });

  card.addEventListener('mouseleave', () => {
    if (bentoGrid) bentoGrid.classList.remove('is-dimming');
  });
});

const scrollExploreBtn = document.getElementById('scroll-explore-btn');
const chapterChannelsEl = document.getElementById('chapter-channels');
if (scrollExploreBtn && chapterChannelsEl) {
  scrollExploreBtn.addEventListener('click', () => {
    chapterChannelsEl.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth' });
  });
}

const backToTopBtn = document.getElementById('footer-back-to-top');
if (backToTopBtn) {
  backToTopBtn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: prefersReduced ? 'auto' : 'smooth' });
  });
}

let lastAudioChapter = 0;
window.addEventListener(
  'scroll',
  () => {
    const y = window.scrollY || 0;
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    if (typeof AudioFX.onScroll === 'function') {
      AudioFX.onScroll(y, maxScroll);
    }
    const vh = Math.max(1, window.innerHeight);
    const chapterIdx = y > vh * 1.45 ? 2 : y > vh * 0.48 ? 1 : 0;
    if (chapterIdx !== lastAudioChapter) {
      lastAudioChapter = chapterIdx;
      if (typeof AudioFX.sectionDetent === 'function') {
        AudioFX.sectionDetent(chapterIdx);
      }
    }
  },
  { passive: true }
);

/* =========================================================================
   3. THREE.JS UNIFIED STARFIELD + HIGH-DETAIL MONOCHROME OBSIDIAN GLOBE
   ========================================================================= */
const focusDharwadBtn = document.getElementById('focus-dharwad-btn');
let focusDharwadHandler = null;
let focusResetTimer = null;
if (focusDharwadBtn) {
  focusDharwadBtn.addEventListener('click', () => {
    AudioFX.tick(620);
    if (typeof focusDharwadHandler === 'function') focusDharwadHandler();
    focusDharwadBtn.classList.add('is-focused');
    showToast('Locked onto Dharwad · 15.4589° N, 75.0078° E', 'focus');
    clearTimeout(focusResetTimer);
    focusResetTimer = setTimeout(() => {
      focusDharwadBtn.classList.remove('is-focused');
    }, 2200);
  });
}

// World continent polygons [lon, lat] for crisp 1024x512 procedural mask
const CONTINENT_POLYGONS = [
  // North America + Central America
  [
    [-168, 65], [-162, 70], [-140, 70], [-125, 71], [-105, 73], [-82, 73],
    [-64, 62], [-55, 52], [-66, 44], [-75, 36], [-81, 25], [-83, 30],
    [-90, 29], [-97, 26], [-96, 19], [-88, 21], [-84, 10], [-78, 8],
    [-81, 7], [-86, 11], [-93, 15], [-105, 20], [-112, 30], [-117, 32],
    [-124, 42], [-125, 49], [-136, 58], [-152, 60], [-162, 56], [-168, 65]
  ],
  // Greenland
  [
    [-72, 78], [-45, 83], [-18, 81], [-22, 71], [-38, 65], [-44, 60],
    [-54, 66], [-62, 74], [-72, 78]
  ],
  // Cuba / Hispaniola
  [[-85, 22], [-74, 20], [-75, 21], [-84, 23], [-85, 22]],
  // South America
  [
    [-78, 9], [-72, 12], [-62, 10], [-50, 1], [-35, -6], [-38, -14],
    [-40, -22], [-48, -28], [-53, -34], [-62, -40], [-66, -48], [-68, -55],
    [-74, -52], [-74, -42], [-71, -30], [-70, -18], [-77, -12], [-81, -5],
    [-79, 2], [-78, 9]
  ],
  // Africa
  [
    [-17, 15], [-13, 28], [-6, 36], [10, 37], [12, 33], [25, 32], [32, 31],
    [35, 26], [42, 12], [51, 12], [49, 4], [41, -2], [40, -11], [35, -20],
    [32, -28], [26, -34], [18, -34], [14, -22], [12, -12], [9, 4],
    [3, 6], [-8, 5], [-16, 11], [-17, 15]
  ],
  // Madagascar
  [[44, -25], [47, -25], [50, -14], [48, -12], [44, -18], [44, -25]],
  // Eurasia (Europe + Middle East + India + East & SE Asia)
  [
    [-9, 37], [-9, 43], [-2, 43], [-4, 48], [2, 51], [8, 54], [9, 57],
    [5, 61], [16, 69], [28, 71], [42, 68], [60, 70], [72, 73], [96, 77],
    [122, 73], [142, 72], [178, 66], [170, 60], [162, 55], [156, 51],
    [142, 54], [136, 44], [129, 36], [126, 38], [122, 37], [121, 31],
    [114, 22], [109, 20], [109, 12], [104, 10], [103, 2], [100, 6],
    [98, 16], [91, 22], [86, 20], [80, 13], [77.5, 8.1], [75, 11],
    [72.8, 19], [68, 23.5], [62, 25], [56, 26], [51, 25], [58, 22],
    [54, 16], [44, 13], [35, 29], [36, 36], [27, 37], [26, 41], [23, 37],
    [18, 40], [16, 38], [12, 42], [14, 45], [8, 44], [3, 43], [-5, 36], [-9, 37]
  ],
  // Great Britain & Ireland
  [[-6, 50], [-5, 58], [-2, 58], [1, 53], [-1, 50], [-6, 50]],
  [[-10, 52], [-6, 52], [-6, 55], [-10, 54], [-10, 52]],
  // Sri Lanka
  [[79.8, 9.6], [81.8, 7.6], [80.4, 6.0], [79.6, 7.8], [79.8, 9.6]],
  // Japan
  [[130, 32], [136, 34], [141, 38], [145, 44], [141, 45], [138, 38], [132, 34], [130, 32]],
  // Sumatra, Java, Borneo, Philippines, Sulawesi
  [[95, 5], [105, -5], [103, -6], [96, 2], [95, 5]],
  [[106, -6], [114, -8], [114, -7], [106, -5], [106, -6]],
  [[109, -3], [118, -3], [118, 6], [112, 3], [109, -3]],
  [[120, 18], [126, 7], [122, 7], [119, 14], [120, 18]],
  // Australia & Tasmania
  [
    [114, -22], [122, -17], [131, -12], [136, -12], [142, -11], [149, -20],
    [153, -28], [150, -37], [141, -38], [135, -34], [128, -32], [115, -34],
    [113, -26], [114, -22]
  ],
  [[145, -41], [148, -41], [147, -43], [145, -43], [145, -41]],
  // New Zealand
  [[167, -46], [174, -41], [178, -37], [175, -35], [171, -42], [167, -46]],
  // Papua New Guinea
  [[132, -2], [141, -2], [150, -10], [143, -9], [135, -5], [132, -2]],
  // Antarctica
  [
    [-180, -72], [-130, -74], [-90, -73], [-60, -64], [-40, -75], [0, -70],
    [55, -67], [110, -66], [165, -72], [180, -72], [180, -90], [-180, -90], [-180, -72]
  ]
];

const MOUNTAIN_RIDGES = [
  // Himalayas & Tibetan Plateau
  { lat: 31.0, lon: 84.0, rLat: 6.5, rLon: 14.0, amp: 0.95 },
  // Western Ghats (India)
  { lat: 14.5, lon: 75.0, rLat: 5.5, rLon: 2.2, amp: 0.55 },
  // Andes
  { lat: -22.0, lon: -68.5, rLat: 26.0, rLon: 3.5, amp: 0.85 },
  // Rockies
  { lat: 46.0, lon: -114.0, rLat: 13.0, rLon: 6.0, amp: 0.78 },
  // Alps
  { lat: 46.5, lon: 10.5, rLat: 2.5, rLon: 6.0, amp: 0.65 },
  // East African Rift & Ethiopian Highlands
  { lat: 4.5, lon: 37.5, rLat: 11.0, rLon: 4.0, amp: 0.72 }
];

function hash2D(x, y) {
  let n = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263)) | 0;
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) * 2.3283064365386963e-10;
}

function valueNoise2D(x, y) {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);
  const a = hash2D(ix, iy);
  const b = hash2D(ix + 1, iy);
  const c = hash2D(ix, iy + 1);
  const d = hash2D(ix + 1, iy + 1);
  return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
}

function fbm2D(x, y) {
  return (
    0.5 * valueNoise2D(x, y) +
    0.25 * valueNoise2D(x * 2.04, y * 2.04) +
    0.125 * valueNoise2D(x * 4.16, y * 4.16)
  );
}

const RIDGE_BOXES = MOUNTAIN_RIDGES.map((mt) => ({
  lat: mt.lat,
  lon: mt.lon,
  invRLat: 1 / mt.rLat,
  invRLon: 1 / mt.rLon,
  amp: mt.amp,
  minLat: mt.lat - mt.rLat * 2.45,
  maxLat: mt.lat + mt.rLat * 2.45,
  minLon: mt.lon - mt.rLon * 2.45,
  maxLon: mt.lon + mt.rLon * 2.45
}));

function buildContinentMaskData() {
  const W = 1024;
  const H = 512;
  const off = document.createElement('canvas');
  off.width = W;
  off.height = H;
  const g = off.getContext('2d', { willReadFrequently: true });

  g.fillStyle = '#000000';
  g.fillRect(0, 0, W, H);
  g.fillStyle = '#ffffff';

  for (let p = 0; p < CONTINENT_POLYGONS.length; p++) {
    const poly = CONTINENT_POLYGONS[p];
    g.beginPath();
    for (let i = 0; i < poly.length; i++) {
      const px = ((poly[i][0] + 180) / 360) * W;
      const py = ((90 - poly[i][1]) / 180) * H;
      if (i === 0) g.moveTo(px, py);
      else g.lineTo(px, py);
    }
    g.closePath();
    g.fill();
  }

  const raw = g.getImageData(0, 0, W, H).data;
  const totalPx = W * H;
  const land = new Uint8Array(totalPx);
  const coast = new Float32Array(totalPx);
  const elev = new Float32Array(totalPx);

  for (let i = 0; i < totalPx; i++) {
    land[i] = raw[i << 2] > 127 ? 1 : 0;
  }

  const lats = new Float32Array(H);
  for (let y = 0; y < H; y++) lats[y] = 90 - (y / H) * 180;
  const lons = new Float32Array(W);
  for (let x = 0; x < W; x++) lons[x] = (x / W) * 360 - 180;

  // Fast ocean-edge pruning + mountain relief
  for (let y = 0; y < H; y++) {
    const lat = lats[y];
    const rowOff = y * W;
    const ym1 = Math.max(0, y - 1) * W;
    const yp1 = Math.min(H - 1, y + 1) * W;
    const ym2 = Math.max(0, y - 2) * W;
    const yp2 = Math.min(H - 1, y + 2) * W;

    for (let x = 0; x < W; x++) {
      const idx = rowOff + x;
      if (!land[idx]) continue;

      const xm1 = (x - 1 + W) & (W - 1);
      const xp1 = (x + 1) & (W - 1);
      const xm2 = (x - 2 + W) & (W - 1);
      const xp2 = (x + 2) & (W - 1);

      if (
        !land[ym1 + x] || !land[yp1 + x] || !land[rowOff + xm1] || !land[rowOff + xp1] ||
        !land[ym2 + x] || !land[yp2 + x] || !land[rowOff + xm2] || !land[rowOff + xp2] ||
        !land[ym2 + xm2] || !land[ym2 + xp2] || !land[yp2 + xm2] || !land[yp2 + xp2]
      ) {
        let nearOcean = 0;
        for (let dy = -2; dy <= 2; dy++) {
          const ny = y + dy;
          const cy = (ny < 0 ? 0 : ny >= H ? H - 1 : ny) * W;
          for (let dx = -2; dx <= 2; dx++) {
            const nx = (x + dx + W) & (W - 1);
            if (!land[cy + nx]) {
              const dist = Math.hypot(dx, dy);
              const s = 1 - dist * 0.3333333;
              if (s > nearOcean) nearOcean = s;
            }
          }
        }
        coast[idx] = nearOcean > 1 ? 1 : nearOcean;
      }

      const lon = lons[x];
      let ridge = 0;
      for (let m = 0; m < RIDGE_BOXES.length; m++) {
        const mt = RIDGE_BOXES[m];
        if (lat < mt.minLat || lat > mt.maxLat || lon < mt.minLon || lon > mt.maxLon) continue;
        const dLat = (lat - mt.lat) * mt.invRLat;
        const dLon = (lon - mt.lon) * mt.invRLon;
        const d2 = dLat * dLat + dLon * dLon;
        if (d2 < 6.0) {
          const val = mt.amp * Math.exp(-d2 * 1.2);
          if (val > ridge) ridge = val;
        }
      }

      const detail = fbm2D(lon * 0.16 + 31.4, lat * 0.16 + 17.2);
      const micro = valueNoise2D(lon * 0.42 + 7.1, lat * 0.42 + 11.8);
      const hVal = ridge * (0.68 + detail * 0.58) + detail * 0.28 + micro * 0.14;
      elev[idx] = hVal > 1 ? 1 : hVal < 0.06 ? 0.06 : hVal;
    }
  }

  // Compute finite-difference elevation slope for carved 3D relief lighting
  const slopeX = new Float32Array(totalPx);
  const slopeY = new Float32Array(totalPx);
  for (let y = 1; y < H - 1; y++) {
    const rowOff = y * W;
    const upOff = (y - 1) * W;
    const dnOff = (y + 1) * W;
    for (let x = 0; x < W; x++) {
      const idx = rowOff + x;
      if (!land[idx]) continue;
      const xL = (x - 1 + W) & (W - 1);
      const xR = (x + 1) & (W - 1);
      slopeX[idx] = (elev[rowOff + xR] - elev[rowOff + xL]) * 2.6;
      slopeY[idx] = (elev[upOff + x] - elev[dnOff + x]) * 2.6;
    }
  }

  return { W, H, canvas: off, land, coast, elev, slopeX, slopeY };
}

function latLonToVec3(lat, lon, r, THREE) {
  const u = (lon + 180) / 360;
  const phi = u * Math.PI * 2;
  const theta = (90 - lat) * (Math.PI / 180);
  return new THREE.Vector3(
    -r * Math.cos(phi) * Math.sin(theta),
    r * Math.cos(theta),
    r * Math.sin(phi) * Math.sin(theta)
  );
}

async function initUnifiedSpaceAndGlobe() {
  const canvas = document.getElementById(CANVAS_ID);
  if (!canvas) return;

  let THREE = window.THREE || null;
  if (!THREE && window.location.protocol !== 'file:') {
    try {
      THREE = await import('./vendor/three.module.min.js');
    } catch (_) {
      try {
        THREE = await import('https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js');
      } catch (_) {
        THREE = null;
      }
    }
  }
  if (!THREE || !THREE.WebGLRenderer) return;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: false,
      antialias: true,
      powerPreference: 'high-performance'
    });
  } catch (_) {
    return;
  }

  renderer.setClearColor(VOID_COLOR, 1);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(window.innerWidth, window.innerHeight, false);

  const BASE_FOV = 42;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(
    BASE_FOV,
    window.innerWidth / Math.max(1, window.innerHeight),
    0.1,
    350
  );
  camera.position.set(0, 0, 12.2);
  camera.lookAt(0, 0, 0);

  // Side-lit three-quarter key light for sculpted terminator depth
  const SUN_DIR = new THREE.Vector3(-0.84, 0.32, 0.38).normalize();

  /* -----------------------------------------------------------------------
     A. OPTICAL 3D STARFIELD (380 CUSTOM GLSL POINTS ACROSS 3 STRATA)
     ----------------------------------------------------------------------- */
  const Z_MIN = -160.0;
  const Z_MAX = 10.0;
  const Z_SPAN = Z_MAX - Z_MIN;
  const STAR_COUNT = 380;

  const sPos = new Float32Array(STAR_COUNT * 3);
  const sSize = new Float32Array(STAR_COUNT);
  const sPhase = new Float32Array(STAR_COUNT);
  const sSpeed = new Float32Array(STAR_COUNT);
  const sBokeh = new Float32Array(STAR_COUNT);
  const sCol = new Float32Array(STAR_COUNT * 3);

  const starPalette = [
    new THREE.Color('#f8fafc'),
    new THREE.Color('#e2e8f0'),
    new THREE.Color('#cbd5e1'),
    new THREE.Color('#94a3b8'),
    new THREE.Color('#93c5fd')
  ];

  for (let i = 0; i < STAR_COUNT; i++) {
    const r = i / STAR_COUNT;
    const i3 = i * 3;
    let col = starPalette[i % 4];

    if (r < 0.05) {
      // Stratum 1: Foreground Defocused Bokeh
      sPos[i3] = (Math.random() - 0.5) * 95;
      sPos[i3 + 1] = (Math.random() - 0.5) * 64;
      sPos[i3 + 2] = Z_MIN + Math.random() * Z_SPAN;
      sSize[i] = 2.6 + Math.random() * 2.1;
      sBokeh[i] = 1.0;
      sSpeed[i] = 0.55 + Math.random() * 0.65;
      col = Math.random() > 0.35 ? starPalette[2] : starPalette[4];
    } else if (r < 0.38) {
      // Stratum 2: Mid-field crisp cool-white & slate pinpoints
      sPos[i3] = (Math.random() - 0.5) * 145;
      sPos[i3 + 1] = (Math.random() - 0.5) * 98;
      sPos[i3 + 2] = Z_MIN + Math.random() * Z_SPAN;
      sSize[i] = 1.15 + Math.random() * 1.1;
      sBokeh[i] = 0.0;
      sSpeed[i] = 0.8 + Math.random() * 1.4;
      col = Math.random() < 0.14 ? starPalette[4] : starPalette[Math.floor(Math.random() * 4)];
    } else {
      // Stratum 3: Evenly distributed deep field
      sPos[i3] = (Math.random() - 0.5) * 220;
      sPos[i3 + 1] = (Math.random() - 0.5) * 145;
      sPos[i3 + 2] = Z_MIN + Math.random() * Z_SPAN;
      sSize[i] = 0.8 + Math.random() * 0.8;
      sBokeh[i] = 0.0;
      sSpeed[i] = 0.7 + Math.random() * 1.5;
      col = Math.random() < 0.1 ? starPalette[4] : (Math.random() > 0.35 ? starPalette[1] : starPalette[3]);
    }

    sPhase[i] = Math.random() * Math.PI * 2;
    sCol[i3] = col.r;
    sCol[i3 + 1] = col.g;
    sCol[i3 + 2] = col.b;
  }

  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(sPos, 3));
  starGeo.setAttribute('aSize', new THREE.BufferAttribute(sSize, 1));
  starGeo.setAttribute('aPhase', new THREE.BufferAttribute(sPhase, 1));
  starGeo.setAttribute('aSpeed', new THREE.BufferAttribute(sSpeed, 1));
  starGeo.setAttribute('aBokeh', new THREE.BufferAttribute(sBokeh, 1));
  starGeo.setAttribute('aColor', new THREE.BufferAttribute(sCol, 3));

  const starUniforms = {
    uTime: { value: 0 },
    uScrollZ: { value: 0 },
    uScrollVel: { value: 0 },
    uWarpVelocity: { value: 0 },
    uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 2) }
  };

  const starMat = new THREE.ShaderMaterial({
    uniforms: starUniforms,
    vertexShader: `
      uniform float uTime;
      uniform float uScrollZ;
      uniform float uScrollVel;
      uniform float uWarpVelocity;
      uniform float uPixelRatio;
      attribute float aSize;
      attribute float aPhase;
      attribute float aSpeed;
      attribute float aBokeh;
      attribute vec3 aColor;
      varying vec3 vColor;
      varying float vAlpha;
      varying float vBokeh;
      varying float vStretch;
      varying vec2 vDir;
      varying float vPointSize;

      void main() {
        vec3 pos = position;
        pos.z = mod(pos.z + uScrollZ - (${Z_MIN.toFixed(1)}), ${Z_SPAN.toFixed(1)}) + (${Z_MIN.toFixed(1)});
        float nearFade = 1.0 - smoothstep(0.0, 8.0, pos.z);
        float farFade = smoothstep(-160.0, -108.0, pos.z);
        float twinkle = 0.78 + 0.22 * sin(uTime * aSpeed + aPhase);
        vAlpha = nearFade * farFade * twinkle;
        vColor = aColor;
        vBokeh = aBokeh;
        vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
        gl_Position = projectionMatrix * mvPosition;
        vec2 ndc = gl_Position.xy / max(0.0001, abs(gl_Position.w));
        float radialLen = length(ndc);
        vDir = radialLen > 0.001 ? normalize(ndc) : vec2(0.0, 1.0);
        float velNorm = clamp(abs(uScrollVel) * 0.055 + abs(uWarpVelocity) * 0.075, 0.0, 1.0);
        vStretch = velNorm * (0.35 + 0.65 * clamp(radialLen, 0.0, 1.2)) * (1.0 - aBokeh * 0.5);
        float depthScale = 96.0 / max(10.0, -mvPosition.z);
        float ptSize = clamp(aSize * uPixelRatio * depthScale * (1.0 + vStretch * 2.4), 1.6 * uPixelRatio, 38.0);
        vPointSize = ptSize;
        gl_PointSize = ptSize;
      }
    `,
    fragmentShader: `
      varying vec3 vColor;
      varying float vAlpha;
      varying float vBokeh;
      varying float vStretch;
      varying vec2 vDir;
      varying float vPointSize;

      void main() {
        if (vAlpha <= 0.002) discard;
        vec2 uv = gl_PointCoord - 0.5;
        uv.y = -uv.y;
        vec2 dir = vDir;
        vec2 perp = vec2(-dir.y, dir.x);
        vec2 warped = vec2(dot(uv, dir) / (1.0 + vStretch * 2.8), dot(uv, perp));
        float d = length(warped) * (1.0 + vStretch * 0.6);
        if (d > 0.5) discard;
        float smallBoost = 1.0 - smoothstep(1.8, 5.5, vPointSize);
        float coreExp = mix(22.0, 9.0, smallBoost);
        float falloff = vBokeh > 0.5
          ? (1.0 - smoothstep(0.08, 0.5, d)) * 0.34 + exp(-d * d * 10.0) * 0.36
          : exp(-d * d * coreExp) + (1.0 - smoothstep(0.0, 0.5, d)) * mix(0.32, 0.55, smallBoost);
        gl_FragColor = vec4(vColor, min(1.0, vAlpha * falloff * 0.72 * (1.0 - vStretch * 0.12)));
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending
  });

  const starPoints = new THREE.Points(starGeo, starMat);
  starPoints.frustumCulled = false;
  scene.add(starPoints);

  /* -----------------------------------------------------------------------
     B. SCULPTURAL MONOCHROME OBSIDIAN GLOBE (DEFERRED AFTER FRAME 1 SO WARP
        STARFIELD RENDERS AT INSTANT 60FPS WITHOUT STALLING PAGE ENTRY)
     ----------------------------------------------------------------------- */
  const globeRoot = new THREE.Group();
  const globeSpinGroup = new THREE.Group();
  globeRoot.add(globeSpinGroup);
  globeRoot.visible = false;
  scene.add(globeRoot);

  let globeReady = false;
  let globeReveal = prefersReduced ? 1 : 0;
  let oceanUniforms = null;
  let landUniforms = null;
  let cloudUniforms = null;
  let atmoUniforms = null;
  let gratGeoRef = null;
  let gratMatRef = null;
  let gratVertCount = 0;
  let eqGeoRef = null;
  let eqMatRef = null;
  let eqVertCount = 0;
  let orbitGeoRef = null;
  let orbitVertCount = 0;
  let cityMatRef = null;
  let beaconGroupRef = null;
  let arcUniformsList = [];
  let satGroup = null;
  let pulseRingA = null;
  let pulseRingB = null;
  const orbitRadius = 3.22;
  let DHARWAD_ROT_Y = 0;

  let rotY = -0.55;
  let rotX = -0.18;
  let velY = 0;
  let velX = 0;
  let revealSpinRemaining = prefersReduced ? 0 : 0.85;
  let isDragging = false;
  let prevPointerX = 0;
  let prevPointerY = 0;
  let focusTarget = null;
  let beaconBoost = 0;

  window.addEventListener('pointerdown', (e) => {
    if (!globeReady || e.button !== 0) return;
    if (e.target && e.target.closest && e.target.closest('a, button, .bento-card, header, footer')) {
      return;
    }
    isDragging = true;
    focusTarget = null;
    prevPointerX = e.clientX;
    prevPointerY = e.clientY;
    document.body.classList.add('is-dragging-globe');
    AudioFX.tick(340);
  });

  window.addEventListener('pointermove', (e) => {
    if (!isDragging) return;
    const dx = e.clientX - prevPointerX;
    const dy = e.clientY - prevPointerY;
    prevPointerX = e.clientX;
    prevPointerY = e.clientY;
    velY = dx * 0.0045;
    velX = dy * 0.0035;
    rotY += velY;
    rotX = Math.max(-1.05, Math.min(0.65, rotX + velX));
  }, { passive: true });

  function endDrag() {
    if (!isDragging) return;
    isDragging = false;
    document.body.classList.remove('is-dragging-globe');
  }
  window.addEventListener('pointerup', endDrag);
  window.addEventListener('pointercancel', endDrag);

  const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
  window.addEventListener('pointermove', (e) => {
    pointer.tx = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
    pointer.ty = (e.clientY / Math.max(1, window.innerHeight)) * 2 - 1;
  }, { passive: true });

  const ch1 = document.getElementById('chapter-hero');
  const ch2 = document.getElementById('chapter-channels');
  const ch3 = document.getElementById('chapter-horizon');

  function computeChapterWeights() {
    const vh = Math.max(1, window.innerHeight);
    const y = window.scrollY || 0;
    const c1 = ch1 ? ch1.offsetTop : 0;
    const c2 = ch2 ? ch2.offsetTop : vh;
    const c3 = ch3 ? ch3.offsetTop : vh * 2;

    const t12 = Math.max(0, Math.min(1, (y - c1) / Math.max(1, c2 - c1)));
    const t23 = Math.max(0, Math.min(1, (y - c2) / Math.max(1, c3 - c2)));
    const s12 = t12 * t12 * (3 - 2 * t12);
    const s23 = t23 * t23 * (3 - 2 * t23);
    return { s12, s23 };
  }

  let dampedScrollY = window.scrollY || 0;
  let prevScrollY = dampedScrollY;
  let dampedScrollVel = 0;
  let idleZ = 0;
  let warpVel = 0;
  let warpZ = 0;
  let fovSwell = 0;
  let lastNow = performance.now();
  const curPos = { x: 3.2, y: -0.08, s: 1.12, arc: 0.25 };

  function triggerWarpBurst(direction = 1) {
    if (prefersReduced) return;
    const dir = direction < 0 ? -1 : 1;
    warpVel = dir * 18.0;
  }

  window.__anonSpaceBg = { triggerWarpBurst };

  let contextLost = false;
  let rafId = null;

  function onResize() {
    if (contextLost) return;
    const w = Math.max(1, window.innerWidth);
    const h = Math.max(1, window.innerHeight);
    const pr = Math.min(window.devicePixelRatio || 1, 2);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(pr);
    renderer.setSize(w, h, false);
    starUniforms.uPixelRatio.value = pr;
    if (landUniforms) landUniforms.uPixelRatio.value = pr;
  }
  window.addEventListener('resize', onResize, { passive: true });
  if (window.visualViewport) {
    window.visualViewport.addEventListener('resize', onResize, { passive: true });
  }
  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    contextLost = true;
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  });
  canvas.addEventListener('webglcontextrestored', () => {
    contextLost = false;
    onResize();
    if (!document.hidden && rafId === null) {
      lastNow = performance.now();
      rafId = requestAnimationFrame(tick);
    }
  });

  function tick(now) {
    if (contextLost) {
      rafId = null;
      return;
    }
    const dt = Math.min(0.05, Math.max(0.001, (now - lastNow) * 0.001));
    lastNow = now;

    if (!prefersReduced) {
      starUniforms.uTime.value += dt;
      idleZ += dt * 1.45;
      if (globeReady) {
        if (cloudUniforms) cloudUniforms.uTime.value += dt;
        arcUniformsList.forEach((u) => {
          u.uTime.value += dt;
        });
      }
    }

    pointer.x += (pointer.tx - pointer.x) * 0.06;
    pointer.y += (pointer.ty - pointer.y) * 0.06;

    // Scroll depth + optical warp burst decay for starfield
    const targetY = window.scrollY || 0;
    dampedScrollY += (targetY - dampedScrollY) * 0.09;
    const rawVel = (dampedScrollY - prevScrollY) / Math.max(0.008, dt);
    prevScrollY = dampedScrollY;
    dampedScrollVel += (rawVel * 0.015 - dampedScrollVel) * 0.12;

    if (!prefersReduced && Math.abs(warpVel) > 0.005) {
      warpZ += warpVel * dt * 2.2;
      warpVel *= Math.exp(-dt * 5.2);
      if (Math.abs(warpVel) < 0.01) warpVel = 0;
    } else {
      warpVel = 0;
    }

    const targetFovBoost = prefersReduced ? 0 : Math.min(4.0, (Math.abs(warpVel) / 18.0) * 4.0);
    fovSwell += (targetFovBoost - fovSwell) * Math.min(1, dt * 14);
    if (Math.abs(camera.fov - (BASE_FOV + fovSwell)) > 0.01) {
      camera.fov = BASE_FOV + fovSwell;
      camera.updateProjectionMatrix();
    }

    starUniforms.uScrollZ.value = dampedScrollY * 0.02 + idleZ + warpZ;
    starUniforms.uScrollVel.value = prefersReduced ? 0 : dampedScrollVel;
    starUniforms.uWarpVelocity.value = prefersReduced ? 0 : warpVel;

    if (globeReady) {
      if (globeReveal < 1) {
        globeReveal = Math.min(1, globeReveal + dt * 0.46);
      }
      const easeReveal = 1 - Math.pow(1 - globeReveal, 3);
      const smooth01 = (edge0, edge1, x) => {
        const t = Math.max(0, Math.min(1, (x - edge0) / Math.max(0.0001, edge1 - edge0)));
        return t * t * (3 - 2 * t);
      };

      const { s12, s23 } = computeChapterWeights();
      const aspect = window.innerWidth / Math.max(1, window.innerHeight);
      const aspectFactor = Math.min(1.16, Math.max(0.42, aspect / 1.65));

      const x1 = 3.75 * aspectFactor;
      const x2 = -2.95 * aspectFactor;
      const x3 = 0;

      const y1 = -0.08;
      const y2 = -0.05;
      const y3 = -3.45;

      const sc1 = aspect < 0.85 ? 0.78 : 1.12;
      const sc2 = aspect < 0.85 ? 0.84 : 1.24;
      const sc3 = aspect < 0.85 ? 1.52 : 2.05;

      const targetX = (x1 * (1 - s12) + x2 * s12) * (1 - s23) + x3 * s23;
      const targetPosY = (y1 * (1 - s12) + y2 * s12) * (1 - s23) + y3 * s23;
      const targetScale = (sc1 * (1 - s12) + sc2 * s12) * (1 - s23) + sc3 * s23;
      const targetArc = (0.28 * (1 - s12) + 1.0 * s12) * (1 - s23) + 0.45 * s23;

      curPos.x += (targetX - curPos.x) * 0.09;
      curPos.y += (targetPosY - curPos.y) * 0.09;
      curPos.s += (targetScale - curPos.s) * 0.09;
      curPos.arc += (targetArc - curPos.arc) * 0.09;

      const revealedScale = curPos.s * (0.88 + 0.12 * easeReveal);
      globeRoot.position.set(curPos.x, curPos.y, 0);
      globeRoot.scale.setScalar(revealedScale);

      // Drive staged globe assembly uniforms & geometry draw ranges
      const scaffoldProgress = smooth01(0.0, 0.45, globeReveal);
      const coreProgress = smooth01(0.14, 0.64, globeReveal);
      const landProgress = smooth01(0.22, 0.88, globeReveal);
      const cloudProgress = smooth01(0.45, 0.92, globeReveal);
      const atmoProgress = smooth01(0.35, 0.90, globeReveal);
      const orbitProgress = smooth01(0.48, 0.90, globeReveal);
      const beaconProgress = smooth01(0.68, 0.94, globeReveal);
      const arcDrawProgress = smooth01(0.72, 1.0, globeReveal);

      if (gratGeoRef && gratVertCount > 0) {
        const count = Math.floor(gratVertCount * scaffoldProgress);
        gratGeoRef.setDrawRange(0, count - (count % 2));
      }
      if (gratMatRef) {
        gratMatRef.opacity = 0.045 + 0.115 * (1 - smooth01(0.45, 0.92, globeReveal));
      }
      if (eqGeoRef && eqVertCount > 0) {
        eqGeoRef.setDrawRange(0, Math.floor(eqVertCount * smooth01(0.08, 0.48, globeReveal)));
      }
      if (eqMatRef) {
        eqMatRef.opacity = 0.08 + 0.14 * (1 - smooth01(0.45, 0.92, globeReveal));
      }
      if (orbitGeoRef && orbitVertCount > 0) {
        orbitGeoRef.setDrawRange(0, Math.floor(orbitVertCount * orbitProgress));
      }

      if (oceanUniforms) oceanUniforms.uBuild.value = coreProgress;
      if (landUniforms) {
        landUniforms.uScaleFactor.value = revealedScale;
        landUniforms.uBuild.value = landProgress;
      }
      if (cloudUniforms) cloudUniforms.uBuild.value = cloudProgress;
      if (atmoUniforms) atmoUniforms.uBuild.value = atmoProgress;
      if (cityMatRef) cityMatRef.opacity = 0.72 * smooth01(0.60, 0.92, globeReveal);
      if (beaconGroupRef) {
        beaconGroupRef.visible = beaconProgress > 0.01;
        beaconGroupRef.scale.setScalar(Math.max(0.001, beaconProgress));
      }

      arcUniformsList.forEach((u) => {
        u.uGain.value = curPos.arc * easeReveal;
        u.uDraw.value = arcDrawProgress;
      });

      if (s23 > 0.45 && !isDragging) {
        const lockStrength = (s23 - 0.45) / 0.55;
        const horizonRotX = -0.68;
        let diffY = ((DHARWAD_ROT_Y - rotY + Math.PI) % (Math.PI * 2)) - Math.PI;
        if (diffY < -Math.PI) diffY += Math.PI * 2;
        rotY += diffY * 0.06 * lockStrength;
        rotX += (horizonRotX - rotX) * 0.06 * lockStrength;
        velY *= 0.85;
        velX *= 0.85;
      } else if (focusTarget && !isDragging) {
        let diffY = ((focusTarget.rotY - rotY + Math.PI) % (Math.PI * 2)) - Math.PI;
        if (diffY < -Math.PI) diffY += Math.PI * 2;
        rotY += diffY * 0.09;
        rotX += (focusTarget.rotX - rotX) * 0.09;
        if (Math.abs(diffY) < 0.008 && Math.abs(focusTarget.rotX - rotX) < 0.008) {
          focusTarget = null;
        }
      } else if (!isDragging) {
        let spinStep = 0;
        if (revealSpinRemaining > 0.001) {
          spinStep = revealSpinRemaining * Math.min(1, dt * 3.4);
          revealSpinRemaining -= spinStep;
        }
        rotY += velY + spinStep + (prefersReduced ? 0 : dt * 0.09);
        rotX = Math.max(-1.05, Math.min(0.65, rotX + velX));
        velY *= 0.94;
        velX *= 0.92;
      }

      globeSpinGroup.rotation.y = rotY;
      globeSpinGroup.rotation.x = rotX;

      if (satGroup) {
        const satScale = smooth01(0.64, 0.92, globeReveal);
        satGroup.visible = satScale > 0.02;
        satGroup.scale.setScalar(Math.max(0.001, satScale));
        const satAng = prefersReduced ? 0.8 : now * 0.00032;
        satGroup.position.set(
          Math.cos(satAng) * orbitRadius,
          0,
          Math.sin(satAng) * orbitRadius
        );
      }

      if (pulseRingA && pulseRingB) {
        beaconBoost *= 0.96;
        const tPulse = prefersReduced ? 0.35 : (now * 0.00055) % 1;
        const tPulseB = (tPulse + 0.5) % 1;
        const sA = 1 + tPulse * (1.85 + beaconBoost * 0.8);
        const sB = 1 + tPulseB * (1.85 + beaconBoost * 0.8);
        pulseRingA.scale.setScalar(sA);
        pulseRingA.material.opacity = (1 - tPulse) * (0.72 + beaconBoost * 0.25) * beaconProgress;
        pulseRingB.scale.setScalar(sB);
        pulseRingB.material.opacity = (1 - tPulseB) * (0.72 + beaconBoost * 0.25) * beaconProgress;
      }
    }

    camera.position.x = prefersReduced ? 0 : pointer.x * 0.28;
    camera.position.y = prefersReduced ? 0 : -pointer.y * 0.18;
    camera.lookAt(0, 0, 0);

    renderer.render(scene, camera);
    rafId = requestAnimationFrame(tick);
  }

  rafId = requestAnimationFrame(tick);

  // Yield until optical entrance settles (or 1 frame on direct load) so starfield warp stays at 60fps
  if (window.__anonWarpEntering) {
    await new Promise((resolve) => setTimeout(resolve, 410));
  } else {
    await new Promise((resolve) => requestAnimationFrame(resolve));
  }

  const maskData = buildContinentMaskData();
  const landMaskTex = new THREE.CanvasTexture(maskData.canvas);
  landMaskTex.wrapS = THREE.RepeatWrapping;
  landMaskTex.wrapT = THREE.ClampToEdgeWrapping;
  landMaskTex.needsUpdate = true;

  // 1. Matte Obsidian Ocean Core with Subtle Bathymetric Texture (r = 2.52, zero glossy shine)
  const oceanGeo = new THREE.SphereGeometry(2.52, 72, 48);
  oceanUniforms = {
    uLandTex: { value: landMaskTex },
    uSunDir: { value: SUN_DIR },
    uBuild: { value: prefersReduced ? 1 : 0 }
  };
  const oceanMat = new THREE.ShaderMaterial({
    uniforms: oceanUniforms,
    vertexShader: `
      varying vec2 vUv;
      varying vec3 vLocalPos;
      varying vec3 vWorldNormal;
      varying vec3 vViewDir;
      void main() {
        vUv = uv;
        vLocalPos = position;
        vec4 worldPos = modelMatrix * vec4(position, 1.0);
        vWorldNormal = normalize(mat3(modelMatrix) * normal);
        vViewDir = normalize(cameraPosition - worldPos.xyz);
        gl_Position = projectionMatrix * viewMatrix * worldPos;
      }
    `,
    fragmentShader: `
      uniform sampler2D uLandTex;
      uniform vec3 uSunDir;
      uniform float uBuild;
      varying vec2 vUv;
      varying vec3 vLocalPos;
      varying vec3 vWorldNormal;
      varying vec3 vViewDir;

      float hash3(vec3 p) {
        p = fract(p * 0.3183099 + vec3(0.11, 0.17, 0.23));
        p *= 17.0;
        return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
      }

      float noise3(vec3 x) {
        vec3 i = floor(x);
        vec3 f = fract(x);
        f = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(mix(hash3(i + vec3(0,0,0)), hash3(i + vec3(1,0,0)), f.x),
              mix(hash3(i + vec3(0,1,0)), hash3(i + vec3(1,1,0)), f.x), f.y),
          mix(mix(hash3(i + vec3(0,0,1)), hash3(i + vec3(1,0,1)), f.x),
              mix(hash3(i + vec3(0,1,1)), hash3(i + vec3(1,1,1)), f.x), f.y),
          f.z
        );
      }

      float fbm3(vec3 p) {
        float v = 0.0;
        float a = 0.5;
        for (int i = 0; i < 3; i++) {
          v += a * noise3(p);
          p *= 2.1;
          a *= 0.5;
        }
        return v;
      }

      void main() {
        if (uBuild <= 0.002) discard;
        vec3 N = normalize(vWorldNormal);
        vec3 V = normalize(vViewDir);
        vec3 L = normalize(uSunDir);
        float isLand = smoothstep(0.25, 0.72, texture2D(uLandTex, vUv).r);
        float ndotl = smoothstep(-0.22, 0.78, dot(N, L));

        // Subtle matte abyssal sea-floor ridges (zero glossy reflection)
        float trench = fbm3(normalize(vLocalPos) * 4.4);
        float scanY = vLocalPos.y / 2.52 + (trench - 0.5) * 0.16;
        float threshold = mix(1.18, -1.18, uBuild);
        if (uBuild < 0.999 && scanY < threshold) discard;

        vec3 oceanShadow = vec3(0.015, 0.018, 0.026);
        vec3 oceanLit = mix(vec3(0.032, 0.042, 0.062), vec3(0.056, 0.072, 0.102), trench);
        vec3 oceanCol = mix(oceanShadow, oceanLit, ndotl);

        // Recessed matte charcoal beneath landmass relief
        vec3 landBase = mix(vec3(0.01, 0.012, 0.017), vec3(0.022, 0.028, 0.038), ndotl);
        vec3 col = mix(oceanCol, landBase, isLand * 0.9);

        // Crisp restrained ceramic limb edge + subtle formation scanline during build
        float fresnel = pow(1.0 - max(0.0, dot(N, V)), 4.8);
        col += vec3(0.45, 0.62, 0.88) * fresnel * (0.09 + ndotl * 0.08);
        if (uBuild < 0.999) {
          float scanRim = 1.0 - smoothstep(0.0, 0.11, scanY - threshold);
          col += vec3(0.36, 0.62, 0.96) * scanRim * (1.0 - smoothstep(0.88, 1.0, uBuild)) * 0.42;
        }
        gl_FragColor = vec4(col, 1.0);
      }
    `
  });
  globeSpinGroup.add(new THREE.Mesh(oceanGeo, oceanMat));

  // 2. 18,000+ Fibonacci-Sphere Landmass Points with Carved Slope Normals (pre-allocated)
  const FIB_SAMPLES = 66000;
  const MAX_LAND = 30000;
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));
  const posArr = new Float32Array(MAX_LAND * 3);
  const normArr = new Float32Array(MAX_LAND * 3);
  const coastArr = new Float32Array(MAX_LAND);
  const elevArr = new Float32Array(MAX_LAND);
  const sizeArr = new Float32Array(MAX_LAND);
  let landCount = 0;

  const radToDeg = 180 / Math.PI;
  const mW = maskData.W;
  const mH = maskData.H;
  const mLand = maskData.land;
  const mCoast = maskData.coast;
  const mElev = maskData.elev;
  const mSlopeX = maskData.slopeX;
  const mSlopeY = maskData.slopeY;

  for (let i = 0; i < FIB_SAMPLES; i++) {
    const y = 1 - (i / (FIB_SAMPLES - 1)) * 2;
    const radAtY = Math.sqrt(Math.max(0, 1 - y * y));
    const phi = i * goldenAngle;
    const x = -Math.cos(phi) * radAtY;
    const z = Math.sin(phi) * radAtY;

    const lat = Math.asin(Math.max(-1, Math.min(1, y))) * radToDeg;
    let lon = Math.atan2(z, -x) * radToDeg - 180;
    if (lon < -180) lon += 360;
    else if (lon > 180) lon -= 360;

    const mx = (((lon + 180) / 360) * mW) | 0;
    const mxMod = mx >= mW ? mW - 1 : mx < 0 ? 0 : mx;
    const myRaw = (((90 - lat) / 180) * mH) | 0;
    const my = myRaw < 0 ? 0 : myRaw >= mH ? mH - 1 : myRaw;
    const idx = my * mW + mxMod;
    if (!mLand[idx]) continue;

    if (landCount >= MAX_LAND) break;

    const coastVal = mCoast[idx];
    const elevVal = mElev[idx];
    const reliefR = 2.55 + elevVal * 0.072;

    const sx = mSlopeX[idx];
    const sy = mSlopeY[idx];
    let ex = -z;
    let ez = x;
    const eLen = Math.hypot(ex, ez) || 1;
    ex /= eLen;
    ez /= eLen;
    const nx = y * ez;
    const ny = z * ex - x * ez;
    const nz = -y * ex;

    let tnx = x - ex * sx - nx * sy;
    let tny = y - ny * sy;
    let tnz = z - ez * sx - nz * sy;
    const tLen = Math.hypot(tnx, tny, tnz) || 1;
    tnx /= tLen;
    tny /= tLen;
    tnz /= tLen;

    const p3 = landCount * 3;
    posArr[p3] = x * reliefR;
    posArr[p3 + 1] = y * reliefR;
    posArr[p3 + 2] = z * reliefR;
    normArr[p3] = tnx;
    normArr[p3 + 1] = tny;
    normArr[p3 + 2] = tnz;
    coastArr[landCount] = coastVal;
    elevArr[landCount] = elevVal;
    sizeArr[landCount] = coastVal > 0.35 ? 1.52 : 0.92 + elevVal * 0.72;
    landCount++;
  }

  const landGeo = new THREE.BufferGeometry();
  landGeo.setAttribute('position', new THREE.BufferAttribute(posArr.subarray(0, landCount * 3), 3));
  landGeo.setAttribute('aNormal', new THREE.BufferAttribute(normArr.subarray(0, landCount * 3), 3));
  landGeo.setAttribute('aCoast', new THREE.BufferAttribute(coastArr.subarray(0, landCount), 1));
  landGeo.setAttribute('aElev', new THREE.BufferAttribute(elevArr.subarray(0, landCount), 1));
  landGeo.setAttribute('aSize', new THREE.BufferAttribute(sizeArr.subarray(0, landCount), 1));

  landUniforms = {
    uSunDir: { value: SUN_DIR },
    uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 2) },
    uScaleFactor: { value: 1.12 },
    uBuild: { value: prefersReduced ? 1 : 0 }
  };

  const landMat = new THREE.ShaderMaterial({
    uniforms: landUniforms,
    vertexShader: `
      uniform vec3 uSunDir;
      uniform float uPixelRatio;
      uniform float uScaleFactor;
      uniform float uBuild;
      attribute vec3 aNormal;
      attribute float aCoast;
      attribute float aElev;
      attribute float aSize;
      varying float vLit;
      varying float vSphereLit;
      varying float vCoast;
      varying float vElev;
      varying float vRim;
      varying float vFacing;
      varying float vBuildAlpha;
      varying float vSpark;

      void main() {
        vec3 unitDir = normalize(position);
        float latFactor = (1.0 - unitDir.y) * 0.5;
        float hashJitter = fract(sin(dot(unitDir.xz, vec2(12.9898, 78.233))) * 43758.5453);
        float delay = clamp(latFactor * 0.52 + hashJitter * 0.14, 0.0, 0.64);
        float localP = smoothstep(delay, delay + 0.36, uBuild);
        float easeP = 1.0 - pow(1.0 - localP, 3.0);

        float swirlAng = (1.0 - easeP) * 0.42;
        float cA = cos(swirlAng);
        float sA = sin(swirlAng);
        vec3 lifted = position + unitDir * ((1.0 - easeP) * 0.92);
        vec3 buildPos = vec3(
          lifted.x * cA - lifted.z * sA,
          lifted.y,
          lifted.x * sA + lifted.z * cA
        );

        vec4 worldPos = modelMatrix * vec4(buildPos, 1.0);
        vec3 sphereNorm = normalize(mat3(modelMatrix) * unitDir);
        vec3 slopeNorm = normalize(mat3(modelMatrix) * aNormal);
        vec3 viewDir = normalize(cameraPosition - worldPos.xyz);
        vec3 sun = normalize(uSunDir);

        vFacing = dot(sphereNorm, viewDir);
        vSphereLit = smoothstep(-0.14, 0.56, dot(sphereNorm, sun));
        // Carved slope lighting creates rich ridge highlights and shadow faces
        vLit = smoothstep(-0.08, 0.78, dot(slopeNorm, sun));
        vRim = pow(1.0 - max(0.0, vFacing), 3.6);
        vCoast = aCoast;
        vElev = aElev;
        vBuildAlpha = localP;
        vSpark = sin(localP * 3.14159265);

        vec4 mvPos = viewMatrix * worldPos;
        gl_Position = projectionMatrix * mvPos;
        float distScale = 11.5 / max(3.5, -mvPos.z);
        float sizePulse = 0.55 + 0.45 * easeP + vSpark * 0.35;
        gl_PointSize = clamp(aSize * sizePulse * uPixelRatio * distScale * pow(uScaleFactor, 0.45), 1.0, 5.6);
      }
    `,
    fragmentShader: `
      varying float vLit;
      varying float vSphereLit;
      varying float vCoast;
      varying float vElev;
      varying float vRim;
      varying float vFacing;
      varying float vBuildAlpha;
      varying float vSpark;

      void main() {
        if (vFacing < -0.06 || vBuildAlpha <= 0.004) discard;
        vec2 uv = gl_PointCoord - 0.5;
        float d = length(uv);
        if (d > 0.5) discard;
        float crisp = 1.0 - smoothstep(0.24, 0.5, d);

        vec3 nightCol = vec3(0.06, 0.08, 0.12) + vec3(0.14, 0.21, 0.31) * vCoast * 0.45;
        vec3 valleySlate = vec3(0.28, 0.34, 0.43);
        vec3 ridgeChalk = vec3(0.92, 0.94, 0.97);
        vec3 dayRelief = mix(valleySlate, ridgeChalk, clamp(vLit * 0.72 + vElev * 0.42 + vCoast * 0.48, 0.0, 1.0));
        vec3 col = mix(nightCol, dayRelief, vSphereLit);
        col += vec3(0.48, 0.65, 0.90) * vRim * 0.14;
        col += vec3(0.55, 0.78, 1.0) * vSpark * 0.34;

        float alpha = crisp * (0.26 + vSphereLit * (0.44 + vLit * 0.26) + vCoast * 0.16) * vBuildAlpha;
        gl_FragColor = vec4(col, min(0.94, alpha));
      }
    `,
    transparent: true,
    depthWrite: false
  });

  globeSpinGroup.add(new THREE.Points(landGeo, landMat));

  // 3. Drifting Monochrome Cloud Layer (r = 2.595, GLSL 3D FBM noise, alpha <= 0.11)
  const cloudGeo = new THREE.SphereGeometry(2.595, 56, 36);
  cloudUniforms = {
    uTime: { value: 0 },
    uSunDir: { value: SUN_DIR },
    uBuild: { value: prefersReduced ? 1 : 0 }
  };
  const cloudMat = new THREE.ShaderMaterial({
    uniforms: cloudUniforms,
    vertexShader: `
      varying vec3 vLocalPos;
      varying vec3 vWorldNormal;
      void main() {
        vLocalPos = position;
        vWorldNormal = normalize(mat3(modelMatrix) * normal);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform vec3 uSunDir;
      uniform float uBuild;
      varying vec3 vLocalPos;
      varying vec3 vWorldNormal;

      float hash3(vec3 p) {
        p = fract(p * 0.3183099 + vec3(0.1, 0.2, 0.3));
        p *= 17.0;
        return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
      }

      float noise3(vec3 x) {
        vec3 i = floor(x);
        vec3 f = fract(x);
        f = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(mix(hash3(i + vec3(0,0,0)), hash3(i + vec3(1,0,0)), f.x),
              mix(hash3(i + vec3(0,1,0)), hash3(i + vec3(1,1,0)), f.x), f.y),
          mix(mix(hash3(i + vec3(0,0,1)), hash3(i + vec3(1,0,1)), f.x),
              mix(hash3(i + vec3(0,1,1)), hash3(i + vec3(1,1,1)), f.x), f.y),
          f.z
        );
      }

      float fbm3(vec3 p) {
        float v = 0.0;
        float a = 0.5;
        for (int i = 0; i < 4; i++) {
          v += a * noise3(p);
          p *= 2.05;
          a *= 0.5;
        }
        return v;
      }

      void main() {
        if (uBuild <= 0.005) discard;
        vec3 p = normalize(vLocalPos) * 2.75 + vec3(uTime * 0.025, uTime * 0.008, -uTime * 0.015);
        float n = fbm3(p);
        float cloudMask = smoothstep(0.50, 0.80, n);
        float lit = smoothstep(-0.08, 0.48, dot(normalize(vWorldNormal), normalize(uSunDir)));
        float alpha = cloudMask * lit * 0.085 * uBuild;
        if (alpha < 0.004) discard;
        gl_FragColor = vec4(0.88, 0.91, 0.96, alpha);
      }
    `,
    transparent: true,
    depthWrite: false
  });
  globeSpinGroup.add(new THREE.Mesh(cloudGeo, cloudMat));

  // 4. Outer Atmospheric Halo (r = 2.74, BackSide, AdditiveBlending)
  const atmoGeo = new THREE.SphereGeometry(2.74, 64, 48);
  atmoUniforms = {
    uSunDir: { value: SUN_DIR },
    uBuild: { value: prefersReduced ? 1 : 0 }
  };
  const atmoMat = new THREE.ShaderMaterial({
    uniforms: atmoUniforms,
    vertexShader: `
      varying vec3 vWorldNormal;
      varying vec3 vViewDir;
      void main() {
        vec4 worldPos = modelMatrix * vec4(position, 1.0);
        vWorldNormal = normalize(mat3(modelMatrix) * normal);
        vViewDir = normalize(cameraPosition - worldPos.xyz);
        gl_Position = projectionMatrix * viewMatrix * worldPos;
      }
    `,
    fragmentShader: `
      uniform vec3 uSunDir;
      uniform float uBuild;
      varying vec3 vWorldNormal;
      varying vec3 vViewDir;
      void main() {
        vec3 N = normalize(vWorldNormal);
        vec3 V = normalize(vViewDir);
        float rim = pow(clamp(0.62 - dot(-N, V), 0.0, 1.0), 5.2);
        float sunBoost = 0.25 + 0.75 * smoothstep(-0.25, 0.55, dot(N, normalize(uSunDir)));
        gl_FragColor = vec4(0.42, 0.60, 0.86, rim * sunBoost * 0.12 * uBuild);
      }
    `,
    side: THREE.BackSide,
    blending: THREE.AdditiveBlending,
    transparent: true,
    depthWrite: false
  });
  globeRoot.add(new THREE.Mesh(atmoGeo, atmoMat));

  // 5. Ultra-fine Graticule Wireframe (opacity 0.045) + Subtle Equator (opacity 0.08)
  const gratPts = [];
  for (let lat = -75; lat <= 75; lat += 15) {
    if (lat === 0) continue;
    for (let lon = -180; lon < 180; lon += 6) {
      const a = latLonToVec3(lat, lon, 2.562, THREE);
      const b = latLonToVec3(lat, lon + 6, 2.562, THREE);
      gratPts.push(a.x, a.y, a.z, b.x, b.y, b.z);
    }
  }
  for (let lon = -180; lon < 180; lon += 15) {
    for (let lat = -84; lat < 84; lat += 6) {
      const a = latLonToVec3(lat, lon, 2.562, THREE);
      const b = latLonToVec3(lat + 6, lon, 2.562, THREE);
      gratPts.push(a.x, a.y, a.z, b.x, b.y, b.z);
    }
  }
  const gratGeo = new THREE.BufferGeometry();
  gratGeo.setAttribute('position', new THREE.Float32BufferAttribute(gratPts, 3));
  gratGeoRef = gratGeo;
  gratVertCount = gratPts.length / 3;
  if (!prefersReduced) gratGeo.setDrawRange(0, 0);
  const gratMat = new THREE.LineBasicMaterial({
    color: 0xcbd5e1,
    transparent: true,
    opacity: prefersReduced ? 0.045 : 0.16
  });
  gratMatRef = gratMat;
  globeSpinGroup.add(new THREE.LineSegments(gratGeo, gratMat));

  const eqPts = [];
  for (let lon = 0; lon <= 360; lon += 3) {
    eqPts.push(latLonToVec3(0, lon - 180, 2.568, THREE));
  }
  const eqGeo = new THREE.BufferGeometry().setFromPoints(eqPts);
  eqGeoRef = eqGeo;
  eqVertCount = eqPts.length;
  if (!prefersReduced) eqGeo.setDrawRange(0, 0);
  const eqMat = new THREE.LineBasicMaterial({
    color: 0xf8fafc,
    transparent: true,
    opacity: prefersReduced ? 0.08 : 0.22
  });
  eqMatRef = eqMat;
  globeSpinGroup.add(new THREE.Line(eqGeo, eqMat));

  // 6. Tilted High-Altitude Orbital Ring (r = 3.22) + Silent Luminous Satellite
  const orbitGroup = new THREE.Group();
  orbitGroup.rotation.set(0.46, 0.22, -0.34);
  const orbitPts = [];
  for (let i = 0; i <= 160; i++) {
    const a = (i / 160) * Math.PI * 2;
    orbitPts.push(new THREE.Vector3(Math.cos(a) * orbitRadius, 0, Math.sin(a) * orbitRadius));
  }
  orbitGeoRef = new THREE.BufferGeometry().setFromPoints(orbitPts);
  orbitVertCount = orbitPts.length;
  if (!prefersReduced) orbitGeoRef.setDrawRange(0, 0);
  const orbitLine = new THREE.Line(
    orbitGeoRef,
    new THREE.LineBasicMaterial({ color: 0x93c5fd, transparent: true, opacity: 0.11 })
  );
  orbitGroup.add(orbitLine);

  satGroup = new THREE.Group();
  if (!prefersReduced) satGroup.visible = false;
  const satCore = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.036, 0),
    new THREE.MeshBasicMaterial({ color: 0xe2e8f0 })
  );
  satGroup.add(satCore);
  orbitGroup.add(satGroup);
  globeRoot.add(orbitGroup);

  // 7. Global City Micro-Nodes
  const GLOBAL_CITIES = [
    { name: 'Bengaluru', lat: 12.9716, lon: 77.5946 },
    { name: 'Mumbai', lat: 19.0760, lon: 72.8777 },
    { name: 'Delhi', lat: 28.6139, lon: 77.2090 },
    { name: 'Singapore', lat: 1.3521, lon: 103.8198 },
    { name: 'Tokyo', lat: 35.6762, lon: 139.6503 },
    { name: 'London', lat: 51.5074, lon: -0.1278 },
    { name: 'New York', lat: 40.7128, lon: -74.0060 },
    { name: 'San Francisco', lat: 37.7749, lon: -122.4194 },
    { name: 'Zurich', lat: 47.3769, lon: 8.5417 }
  ];

  const cityPos = [];
  GLOBAL_CITIES.forEach((c) => {
    const p = latLonToVec3(c.lat, c.lon, 2.575, THREE);
    cityPos.push(p.x, p.y, p.z);
  });
  const cityGeo = new THREE.BufferGeometry();
  cityGeo.setAttribute('position', new THREE.Float32BufferAttribute(cityPos, 3));
  const cityMat = new THREE.PointsMaterial({
    color: 0xe2e8f0,
    size: 0.055,
    transparent: true,
    opacity: prefersReduced ? 0.72 : 0
  });
  cityMatRef = cityMat;
  globeSpinGroup.add(new THREE.Points(cityGeo, cityMat));

  // 8. Dharwad Beacon (15.4589 N, 75.0078 E) — Core, 0.16 Needle & Staggered Pulse Rings
  const dharwadBase = latLonToVec3(DHARWAD.lat, DHARWAD.lon, 2.55, THREE);
  const dharwadNormal = dharwadBase.clone().normalize();
  const dharwadTip = dharwadNormal.clone().multiplyScalar(2.55 + 0.16);

  const beaconGroup = new THREE.Group();
  beaconGroupRef = beaconGroup;
  if (!prefersReduced) beaconGroup.visible = false;
  const coreMesh = new THREE.Mesh(
    new THREE.SphereGeometry(0.038, 16, 16),
    new THREE.MeshBasicMaterial({ color: 0xffffff })
  );
  coreMesh.position.copy(dharwadNormal.clone().multiplyScalar(2.575));
  beaconGroup.add(coreMesh);

  const needleGeo = new THREE.BufferGeometry().setFromPoints([
    dharwadNormal.clone().multiplyScalar(2.55),
    dharwadTip
  ]);
  const needleLine = new THREE.Line(
    needleGeo,
    new THREE.LineBasicMaterial({ color: 0x93c5fd, transparent: true, opacity: 0.92 })
  );
  beaconGroup.add(needleLine);

  const tipDot = new THREE.Mesh(
    new THREE.SphereGeometry(0.024, 12, 12),
    new THREE.MeshBasicMaterial({ color: 0x60a5fa })
  );
  tipDot.position.copy(dharwadTip);
  beaconGroup.add(tipDot);

  function makePulseRing() {
    const geo = new THREE.RingGeometry(0.055, 0.072, 48);
    const mat = new THREE.MeshBasicMaterial({
      color: 0x93c5fd,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.75,
      depthWrite: false
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.copy(dharwadNormal.clone().multiplyScalar(2.58));
    mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), dharwadNormal);
    return mesh;
  }

  pulseRingA = makePulseRing();
  pulseRingB = makePulseRing();
  beaconGroup.add(pulseRingA, pulseRingB);
  globeSpinGroup.add(beaconGroup);

  // 9. 4 Elevated Great-Circle Arcs with Traveling Light Pulses
  const ARC_TARGETS = [
    { lat: 35.6762, lon: 139.6503, peak: 0.44, speed: 0.34, phase: 0.0 }, // Tokyo
    { lat: 1.3521, lon: 103.8198, peak: 0.32, speed: 0.42, phase: 0.25 }, // Singapore
    { lat: 47.3769, lon: 8.5417, peak: 0.46, speed: 0.31, phase: 0.55 },   // Zurich
    { lat: 51.5074, lon: -0.1278, peak: 0.52, speed: 0.29, phase: 0.8 }   // London
  ];

  arcUniformsList = [];
  const arcSegments = 72;

  ARC_TARGETS.forEach((target) => {
    const vStart = latLonToVec3(DHARWAD.lat, DHARWAD.lon, 1.0, THREE).normalize();
    const vEnd = latLonToVec3(target.lat, target.lon, 1.0, THREE).normalize();
    const omega = Math.acos(Math.max(-1, Math.min(1, vStart.dot(vEnd))));
    const sinOmega = Math.sin(omega);

    const pts = [];
    const ts = [];
    for (let i = 0; i <= arcSegments; i++) {
      const t = i / arcSegments;
      let dir;
      if (sinOmega < 0.001) {
        dir = vStart.clone().lerp(vEnd, t).normalize();
      } else {
        const w1 = Math.sin((1 - t) * omega) / sinOmega;
        const w2 = Math.sin(t * omega) / sinOmega;
        dir = vStart.clone().multiplyScalar(w1).add(vEnd.clone().multiplyScalar(w2)).normalize();
      }
      const elev = 2.575 + Math.sin(t * Math.PI) * target.peak;
      pts.push(dir.x * elev, dir.y * elev, dir.z * elev);
      ts.push(t);
    }

    const arcGeo = new THREE.BufferGeometry();
    arcGeo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
    arcGeo.setAttribute('aT', new THREE.Float32BufferAttribute(ts, 1));

    const uniforms = {
      uTime: { value: 0 },
      uSpeed: { value: target.speed },
      uPhase: { value: target.phase },
      uGain: { value: 0.3 },
      uDraw: { value: prefersReduced ? 1 : 0 }
    };
    arcUniformsList.push(uniforms);

    const arcMat = new THREE.ShaderMaterial({
      uniforms,
      vertexShader: `
        attribute float aT;
        varying float vT;
        void main() {
          vT = aT;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform float uTime;
        uniform float uSpeed;
        uniform float uPhase;
        uniform float uGain;
        uniform float uDraw;
        varying float vT;
        void main() {
          if (vT > uDraw) discard;
          float head = fract(uTime * uSpeed + uPhase);
          float dist = abs(vT - head);
          dist = min(dist, 1.0 - dist);
          float pulse = exp(-dist * dist * 130.0);
          float drawTip = uDraw < 0.995 ? exp(-pow((uDraw - vT) * 14.0, 2.0)) : 0.0;
          float baseAlpha = 0.12 + uGain * 0.28;
          float totalAlpha = min(0.98, baseAlpha + max(pulse, drawTip) * (0.55 + uGain * 0.45));
          vec3 col = mix(vec3(0.38, 0.65, 0.98), vec3(0.97, 0.98, 1.0), max(pulse, drawTip));
          gl_FragColor = vec4(col, totalAlpha);
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });

    globeSpinGroup.add(new THREE.Line(arcGeo, arcMat));
  });

  // Exact rotation that brings Dharwad (15.4589 N, 75.0078 E) to face +Z
  const dharwadUnit = dharwadBase.clone().normalize();
  DHARWAD_ROT_Y = Math.atan2(-dharwadUnit.x, dharwadUnit.z);
  rotY = prefersReduced ? DHARWAD_ROT_Y - 0.55 : DHARWAD_ROT_Y - 1.4;

  focusDharwadHandler = () => {
    focusTarget = { rotY: DHARWAD_ROT_Y, rotX: 0.24 };
    velY = 0;
    velX = 0;
    beaconBoost = 1;
  };

  globeRoot.visible = true;
  globeReady = true;
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initUnifiedSpaceAndGlobe, { once: true });
} else {
  initUnifiedSpaceAndGlobe();
}
