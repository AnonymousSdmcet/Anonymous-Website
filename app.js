/* ==========================================================================
   ANONYMOUS — Cybersecurity Club at SDMCET
   ========================================================================== */

(function () {
  'use strict';

  const hasGSAP = typeof window.gsap !== 'undefined';
  const hasScrollTrigger = hasGSAP && typeof window.ScrollTrigger !== 'undefined';
  if (hasScrollTrigger) {
    // Source: GSAP 3.12.5 ScrollTrigger docs (https://gsap.com/docs/v3/Plugins/ScrollTrigger/)
    window.gsap.registerPlugin(window.ScrollTrigger);
  }
  const prefersReduced = Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  function getSafeViewport() {
    const w = Math.max(320, Math.floor(window.innerWidth || document.documentElement.clientWidth || 1280));
    const h = Math.max(320, Math.floor(window.innerHeight || document.documentElement.clientHeight || 800));
    return { w, h };
  }

  /* =========================================================================
     1. UNIFIED WEB AUDIO SYNTHESIZER (DELEGATED TO AnonSound)
     ========================================================================= */
  const AudioEngine = window.AnonSound || {
    ctx: null,
    enabled: localStorage.getItem('anon_sound_enabled') !== 'false',
    init() {},
    playTone() {},
    playRevealChord() {},
    drawerOpen() {},
    drawerClose() {},
    onScroll() {},
    setEnabled(v) {
      this.enabled = Boolean(v);
      localStorage.setItem('anon_sound_enabled', String(this.enabled));
    },
    bindGlobalInteractions() {}
  };
  if (typeof AudioEngine.bindGlobalInteractions === 'function') {
    AudioEngine.bindGlobalInteractions();
  }

  const audioToggleBtn = document.getElementById('audio-toggle');
  const audioLabel = document.getElementById('audio-label');
  function syncAudioUI() {
    if (!audioToggleBtn) return;
    audioToggleBtn.classList.toggle('audio-active', AudioEngine.enabled);
    if (audioLabel) audioLabel.textContent = AudioEngine.enabled ? 'Sound: On' : 'Sound: Off';
  }
  syncAudioUI();

  if (audioToggleBtn) {
    audioToggleBtn.addEventListener('click', () => {
      AudioEngine.setEnabled(!AudioEngine.enabled);
      syncAudioUI();
    });
  }

  const vpInit = getSafeViewport();

  /* =========================================================================
     4. PRE-HERO SKATING DINO & SEAMLESS HORIZON WARP TRANSITION
     ========================================================================= */
  const introOverlay = document.getElementById('intro-overlay');
  const introCanvas = document.getElementById('intro-canvas');
  const introHudBar = document.getElementById('intro-hud-bar');
  const introStageLabel = document.getElementById('intro-stage-label');
  const skipIntroBtn = document.getElementById('skip-intro-btn');
  const replayIntroBtn = document.getElementById('replay-intro-btn');
  const hudContainer = document.getElementById('hud-container');
  const mainNav = document.getElementById('main-nav');
  const apertureProgressTrack = document.getElementById('aperture-progress-track');
  const terminalToggleBtn = document.getElementById('terminal-toggle-btn');

  const ictx = introCanvas.getContext('2d');
  let iWidth = vpInit.w;
  let iHeight = vpInit.h;
  let iDpr = Math.min(window.devicePixelRatio || 1, 2);
  let introDone = false;
  let heroRevealed = false;
  let introPhase = 'DINO'; // 'DINO' | 'TRANSITION' | 'DONE'
  let introPhaseStart = 0;
  let introRafId = null;
  let introFailsafeTimer = null;

  const STAGE1_MS = 1950;
  const STAGE2_MS = 950;

  const DINO_BITMAP = [
    '00000000001111111100',
    '00000000011111111110',
    '00000000011011111110',
    '00000000011111111110',
    '00000000011111111110',
    '00000000011111100000',
    '00000000011111111000',
    '10000000111111000000',
    '10000001111111000000',
    '11000011111111110000',
    '11100111111111010000',
    '11111111111111000000',
    '01111111111110000000',
    '00111111111100000000',
    '00011111111000000000',
    '00001110011000000000',
    '00001100001100000000'
  ];

  const SKATE_BITMAP = [
    '00000000000000001110',
    '01111111111111111100',
    '11000000000000001000',
    '00011000000001100000',
    '00011000000001100000'
  ];

  const CACTUS_BITMAP = [
    '0000110000',
    '0000110011',
    '1100110011',
    '1100110011',
    '1111110011',
    '0000111111',
    '0000110000',
    '0000110000',
    '0000110000',
    '0000110000',
    '0000110000'
  ];

  const PTERO_FRAMES = [
    [
      '0000011000000000',
      '0000011100000000',
      '0000011110000000',
      '0011111111100000',
      '1111111111111110',
      '0000111111111000',
      '0000001111000000'
    ],
    [
      '0000000000000000',
      '0000000000000000',
      '0011111111100000',
      '1111111111111110',
      '0000111111111000',
      '0000011110000000',
      '0000011000000000'
    ]
  ];

  const CLOUD_BITMAP = [
    '000001111100000',
    '000110000011000',
    '011000000000110',
    '100000000000001',
    '111111111111111'
  ];

  // Deterministic 1-bit pixel sparks & speed lines for the dino kickflip dash
  const DASH_SPARKS = Array.from({ length: 28 }, (_, i) => ({
    dx: -(12 + ((i * 37) % 140)),
    dy: ((i * 19) % 24) - 12,
    size: i % 3 === 0 ? 4 : 2,
    speed: 0.65 + (i % 5) * 0.22,
    blue: i % 4 === 0
  }));

  const SPEED_LINES = Array.from({ length: 14 }, (_, i) => ({
    yOffset: ((i % 7) - 3) * 18,
    xSeed: (i * 0.17) % 1,
    len: 36 + (i % 4) * 28,
    blue: i % 3 === 0
  }));

  function resizeIntroCanvas() {
    const vp = getSafeViewport();
    iWidth = vp.w;
    iHeight = vp.h;
    iDpr = Math.min(window.devicePixelRatio || 1, 2);
    introCanvas.width = iWidth * iDpr;
    introCanvas.height = iHeight * iDpr;
    introCanvas.style.width = `${iWidth}px`;
    introCanvas.style.height = `${iHeight}px`;
    ictx.setTransform(iDpr, 0, 0, iDpr, 0, 0);
  }

  function drawBitmap(ctx, bitmap, x, y, scale) {
    ctx.fillStyle = '#ffffff';
    for (let r = 0; r < bitmap.length; r++) {
      const row = bitmap[r];
      for (let c = 0; c < row.length; c++) {
        if (row[c] === '1') {
          const px = Math.round(x + c * scale);
          const py = Math.round(y + r * scale);
          ctx.fillRect(px, py, scale, scale);
        }
      }
    }
  }

  function getDinoMetrics() {
    const scale = Math.max(3, Math.floor(Math.min(iWidth, iHeight) / 140));
    const groundY = Math.round(iHeight * 0.64);
    const sceneW = Math.min(680, Math.round(iWidth * 0.84));
    const sceneLeft = Math.round((iWidth - sceneW) * 0.5);
    return { scale, groundY, sceneW, sceneLeft };
  }

  function renderDinoStage(elapsedMs) {
    const progress = Math.min(1, Math.max(0, elapsedMs / STAGE1_MS));
    ictx.fillStyle = '#000000';
    ictx.fillRect(0, 0, iWidth, iHeight);

    const { scale, groundY, sceneW, sceneLeft } = getDinoMetrics();

    // Score counter 000000 -> 100000
    const score = Math.min(100000, Math.floor(progress * 100000));
    ictx.fillStyle = '#ffffff';
    ictx.font = `bold ${Math.max(15, scale * 4)}px "Share Tech Mono", monospace`;
    ictx.textAlign = 'right';
    ictx.fillText(String(score).padStart(6, '0'), sceneLeft + sceneW, groundY - scale * 34);

    // Parallax Hollow Clouds
    const cloudDrift = (elapsedMs * 0.04) % (sceneW + 120);
    drawBitmap(ictx, CLOUD_BITMAP, sceneLeft + sceneW - cloudDrift, groundY - scale * 25, scale);
    drawBitmap(ictx, CLOUD_BITMAP, sceneLeft + ((sceneW * 0.45 - cloudDrift * 0.68 + sceneW) % sceneW), groundY - scale * 31, scale);

    // Flapping Pterodactyl
    const pteroFrame = PTERO_FRAMES[Math.floor(elapsedMs / 150) % PTERO_FRAMES.length];
    const pteroX = sceneLeft + sceneW - ((elapsedMs * 0.14) % (sceneW + 80));
    const pteroY = groundY - scale * 23 + Math.sin(elapsedMs * 0.008) * scale * 1.2;
    drawBitmap(ictx, pteroFrame, pteroX, pteroY, scale);

    // Ground & Scrolling Pebbles
    ictx.fillStyle = '#ffffff';
    const groundH = Math.max(2, Math.floor(scale * 0.7));
    ictx.fillRect(sceneLeft, groundY, sceneW, groundH);
    for (let i = 0; i < 20; i++) {
      const gx = sceneLeft + ((i * 44 - Math.floor(elapsedMs * 0.3)) % sceneW + sceneW) % sceneW;
      const gy = groundY + scale * 2 + (i % 3) * 3;
      ictx.fillRect(gx, gy, scale, 2);
    }

    // Three Cacti Cluster
    const cactusCenter = sceneLeft + sceneW * 0.52;
    drawBitmap(ictx, CACTUS_BITMAP, cactusCenter - scale * 16, groundY - scale * 11, scale);
    drawBitmap(ictx, CACTUS_BITMAP, cactusCenter, groundY - scale * 13, Math.round(scale * 1.15));
    drawBitmap(ictx, CACTUS_BITMAP, cactusCenter + scale * 16, groundY - scale * 11, scale);

    // Smooth Parabolic Skateboarding Ollie
    const jumpArc = Math.sin(progress * Math.PI) * (scale * 20);
    const dinoX = sceneLeft + sceneW * 0.24 + progress * (sceneW * 0.18);
    const dinoY = groundY - scale * 21 - jumpArc;
    const tilt = Math.sin(progress * Math.PI * 2) * -0.18;

    ictx.save();
    ictx.translate(dinoX + scale * 10, dinoY + scale * 14);
    ictx.rotate(tilt);
    drawBitmap(ictx, DINO_BITMAP, -scale * 10, -scale * 14, scale);
    drawBitmap(ictx, SKATE_BITMAP, -scale * 10, scale * 3.5, scale);
    ictx.restore();
  }

  function revealHeroUnderlying() {
    if (heroRevealed) return;
    heroRevealed = true;

    hudContainer.classList.add('revealed');
    mainNav.classList.remove('hidden');
    if (apertureProgressTrack) apertureProgressTrack.classList.remove('hidden');
    terminalToggleBtn.classList.add('visible');

    updateScrollTargets();
    smoothScrollProgress = targetScrollProgress;
    if (hasScrollTrigger) {
      requestAnimationFrame(() => {
        window.ScrollTrigger.refresh();
        updateTelemetryFromProgress(targetScrollProgress);
      });
    } else {
      updateTelemetryFromProgress(targetScrollProgress);
    }

    triggerAllHeroCiphers();
    AudioEngine.playRevealChord();
  }

  function renderHorizonWarpStage(elapsedMs) {
    const t = Math.min(1, Math.max(0, elapsedMs / STAGE2_MS));
    const { scale, groundY, sceneW, sceneLeft } = getDinoMetrics();

    // Clear canvas so the live Hero DOM underneath shines through the parting horizon!
    ictx.clearRect(0, 0, iWidth, iHeight);

    // 1) Horizon shutters part cleanly from groundY outward to top & bottom edges
    const shutterEase = 1 - Math.pow(1 - t, 3.6);
    const topShutterH = Math.max(0, groundY * (1 - shutterEase));
    const bottomShutterY = groundY + (iHeight - groundY) * shutterEase;

    ictx.fillStyle = '#000000';
    if (topShutterH > 0.5) {
      ictx.fillRect(0, 0, iWidth, Math.ceil(topShutterH));
    }
    if (bottomShutterY < iHeight - 0.5) {
      ictx.fillRect(0, Math.floor(bottomShutterY), iWidth, Math.ceil(iHeight - bottomShutterY));
    }

    // 2) Crisp 1px parting horizon hairlines (expand from sceneW to full viewport width)
    const lineExpand = Math.min(1, t * 2.4);
    const lineEase = 1 - Math.pow(1 - lineExpand, 3);
    const curLineLeft = sceneLeft * (1 - lineEase);
    const curLineW = sceneW + (iWidth - sceneW) * lineEase;
    const lineAlpha = Math.max(0, 1 - Math.pow(t, 2.2));

    if (lineAlpha > 0.01) {
      const grad = ictx.createLinearGradient(curLineLeft, 0, curLineLeft + curLineW, 0);
      grad.addColorStop(0, `rgba(59, 130, 246, ${lineAlpha * 0.7})`);
      grad.addColorStop(0.5, `rgba(255, 255, 255, ${lineAlpha})`);
      grad.addColorStop(1, `rgba(59, 130, 246, ${lineAlpha * 0.7})`);
      ictx.fillStyle = grad;
      ictx.fillRect(curLineLeft, Math.round(topShutterH), curLineW, 1.5);
      ictx.fillRect(curLineLeft, Math.round(bottomShutterY), curLineW, 1.5);
    }

    // 3) Dino Turbo Kickflip Dash off the right edge + 1-bit pixel wake
    const dashT = Math.min(1, t / 0.62);
    if (dashT < 1) {
      const dashEase = Math.pow(dashT, 1.85);
      const startDinoX = sceneLeft + sceneW * 0.42;
      const dinoX = startDinoX + dashEase * (iWidth - startDinoX + scale * 28);
      const kickHop = Math.sin(dashT * Math.PI) * (scale * 9);
      const dinoY = groundY - scale * 21 - kickHop;
      const wheelieTilt = -0.22 * Math.sin(dashT * Math.PI);

      // Horizontal 1-bit speed lines streaking across the opening horizon
      for (let i = 0; i < SPEED_LINES.length; i++) {
        const sl = SPEED_LINES[i];
        const sx = dinoX - sl.xSeed * iWidth * 0.55 - dashEase * 120;
        const sy = groundY + sl.yOffset * (1 + t * 1.4);
        const alpha = (1 - dashT) * 0.75;
        ictx.fillStyle = sl.blue ? `rgba(96, 165, 250, ${alpha})` : `rgba(255, 255, 255, ${alpha})`;
        ictx.fillRect(Math.round(sx), Math.round(sy), sl.len, 1.5);
      }

      // 1-bit pixel sparks from the rear skateboard wheel
      for (let i = 0; i < DASH_SPARKS.length; i++) {
        const sp = DASH_SPARKS[i];
        const px = dinoX + sp.dx * (0.35 + dashT * sp.speed);
        const py = dinoY + scale * 18 + sp.dy * (1 + dashT * 1.5);
        const alpha = Math.max(0, 1 - dashT * 1.15);
        ictx.fillStyle = sp.blue ? `rgba(59, 130, 246, ${alpha})` : `rgba(255, 255, 255, ${alpha})`;
        ictx.fillRect(Math.round(px), Math.round(py), sp.size, sp.size);
      }

      ictx.save();
      ictx.translate(dinoX + scale * 10, dinoY + scale * 14);
      ictx.rotate(wheelieTilt);
      drawBitmap(ictx, DINO_BITMAP, -scale * 10, -scale * 14, scale);
      drawBitmap(ictx, SKATE_BITMAP, -scale * 10, scale * 3.5, scale);
      ictx.restore();
    }
  }

  function introTick(rawNow) {
    if (introDone) return;
    const now = typeof rawNow === 'number' && Number.isFinite(rawNow) ? rawNow : performance.now();
    if (!introPhaseStart) introPhaseStart = now;
    const elapsed = Math.max(0, now - introPhaseStart);

    try {
      if (introPhase === 'DINO') {
        if (introStageLabel) introStageLabel.textContent = 'Loading';
        if (elapsed < STAGE1_MS) {
          renderDinoStage(elapsed);
        } else {
          introPhase = 'TRANSITION';
          introPhaseStart = now;
          if (introHudBar) introHudBar.style.opacity = '0';
          introOverlay.style.background = 'transparent';
          revealHeroUnderlying();
          renderHorizonWarpStage(0);
        }
      } else if (introPhase === 'TRANSITION') {
        if (elapsed < STAGE2_MS) {
          renderHorizonWarpStage(elapsed);
        } else {
          completeIntroHandoff();
          return;
        }
      }
      introRafId = requestAnimationFrame(introTick);
    } catch (_) {
      completeIntroHandoff();
    }
  }

  function startIntroSequence() {
    introDone = false;
    heroRevealed = false;
    introPhase = 'DINO';
    introPhaseStart = 0;
    clearTimeout(introFailsafeTimer);
    if (introRafId) cancelAnimationFrame(introRafId);

    document.documentElement.style.overflow = 'hidden';
    introOverlay.style.display = 'block';
    introOverlay.style.background = '#000000';
    introOverlay.style.opacity = '1';
    if (introHudBar) introHudBar.style.opacity = '1';
    hudContainer.classList.remove('revealed');
    mainNav.classList.add('hidden');
    if (apertureProgressTrack) apertureProgressTrack.classList.add('hidden');
    terminalToggleBtn.classList.remove('visible');

    resizeIntroCanvas();

    introFailsafeTimer = setTimeout(() => {
      if (!introDone) completeIntroHandoff();
    }, 4500);

    introRafId = requestAnimationFrame(introTick);
  }

  function completeIntroHandoff() {
    if (introDone) return;
    introDone = true;
    introPhase = 'DONE';
    clearTimeout(introFailsafeTimer);
    if (introRafId) cancelAnimationFrame(introRafId);

    document.documentElement.style.overflow = '';
    introOverlay.style.opacity = '0';
    setTimeout(() => {
      if (introDone) introOverlay.style.display = 'none';
    }, 320);

    revealHeroUnderlying();

    if (hasGSAP && !prefersReduced) {
      window.gsap.fromTo('.hero-perimeter-frame', { opacity: 0.4 }, { opacity: 1, duration: 0.55, ease: 'power2.out' });
    }
  }

  if (skipIntroBtn) {
    skipIntroBtn.addEventListener('click', () => {
      AudioEngine.playTone(440, 0.1, 'sine', 0.04);
      completeIntroHandoff();
    });
  }

  if (replayIntroBtn) {
    replayIntroBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'instant' });
      startIntroSequence();
    });
  }

  /* =========================================================================
     5. CRYPTOGRAPHIC DECRYPTION & WORD-LEVEL HOVER SCRAMBLE ENGINE
     ========================================================================= */
  const heroCipherTitle = document.getElementById('hero-cipher-title');
  const heroMottoEl = document.getElementById('hero-motto-cipher');

  const TITLE_TEXT = 'ANONYMOUS';
  const MOTTO_TEXT = 'BREAKING SYSTEMS TO SECURE THEM.';
  const CIPHER_GLYPHS = '0123456789ABCDEF#$@%&*<>?/\\[]{}~^';

  let titleRaf = null;
  let mottoRaf = null;

  function runCharacterSpanDecryption(container, targetText, classPrefix, durationMs, onDone) {
    if (!container) return;
    container.innerHTML = '';
    const spans = Array.from(targetText).map((ch) => {
      const span = document.createElement('span');
      span.className = classPrefix;
      span.textContent = ch === ' ' ? '\u00A0' : ch;
      container.appendChild(span);
      return { span, ch, locked: ch === ' ' };
    });

    const start = performance.now();
    let lastTick = 0;

    function step(now) {
      const elapsed = now - start;
      const lockedCount = Math.floor((elapsed / durationMs) * spans.length);

      if (now - lastTick >= 30) {
        lastTick = now;
        for (let i = 0; i < spans.length; i++) {
          const item = spans[i];
          if (item.ch === ' ') continue;
          if (i < lockedCount) {
            if (!item.locked) {
              item.locked = true;
              item.span.textContent = item.ch;
              item.span.classList.add('just-locked');
              setTimeout(() => item.span.classList.remove('just-locked'), 160);
            }
          } else {
            item.span.textContent = CIPHER_GLYPHS[Math.floor(Math.random() * CIPHER_GLYPHS.length)];
          }
        }
      }

      if (lockedCount < spans.length) {
        const id = requestAnimationFrame(step);
        if (container === heroCipherTitle) titleRaf = id;
        else mottoRaf = id;
      } else {
        spans.forEach(item => {
          item.span.textContent = item.ch === ' ' ? '\u00A0' : item.ch;
        });
        if (onDone) onDone();
      }
    }

    const id = requestAnimationFrame(step);
    if (container === heroCipherTitle) titleRaf = id;
    else mottoRaf = id;
  }

  function mountHoverableMottoWords() {
    if (!heroMottoEl) return;
    heroMottoEl.innerHTML = '';
    MOTTO_TEXT.split(' ').forEach((word, idx, arr) => {
      const span = document.createElement('span');
      span.className = 'motto-word';
      span.textContent = word;
      let wordTimer = null;

      span.addEventListener('mouseenter', () => {
        clearInterval(wordTimer);
        const start = performance.now();
        wordTimer = setInterval(() => {
          const elapsed = performance.now() - start;
          if (elapsed >= 420) {
            clearInterval(wordTimer);
            span.textContent = word;
            return;
          }
          const locked = Math.floor((elapsed / 420) * word.length);
          let scrambled = '';
          for (let i = 0; i < word.length; i++) {
            scrambled += i < locked ? word[i] : CIPHER_GLYPHS[Math.floor(Math.random() * CIPHER_GLYPHS.length)];
          }
          span.textContent = scrambled;
        }, 32);
      });

      heroMottoEl.appendChild(span);
      if (idx < arr.length - 1) heroMottoEl.appendChild(document.createTextNode(' '));
    });
  }

  function triggerAllHeroCiphers() {
    if (titleRaf) cancelAnimationFrame(titleRaf);
    if (mottoRaf) cancelAnimationFrame(mottoRaf);
    runCharacterSpanDecryption(heroCipherTitle, TITLE_TEXT, 'cipher-char', 950);
    runCharacterSpanDecryption(heroMottoEl, MOTTO_TEXT, 'cipher-char', 1250, mountHoverableMottoWords);
  }

  if (heroCipherTitle) {
    heroCipherTitle.addEventListener('mouseenter', () => {
      runCharacterSpanDecryption(heroCipherTitle, TITLE_TEXT, 'cipher-char', 800);
    });
  }

  window.addEventListener('keydown', (e) => {
    if (!introDone && e.key === 'Escape') {
      completeIntroHandoff();
      return;
    }
    if ((e.key === 'r' || e.key === 'R') && document.activeElement !== terminalInput && introDone) {
      triggerAllHeroCiphers();
    }
  });

  /* =========================================================================
     6. GSAP SCROLL CHOREOGRAPHY
     ========================================================================= */
  let aWidth = vpInit.w;
  let aHeight = vpInit.h;

  function resizeAllCanvases() {
    const vp = getSafeViewport();
    aWidth = vp.w;
    aHeight = vp.h;

    if (!introDone) {
      resizeIntroCanvas();
    }
    if (hasScrollTrigger && introDone) {
      window.ScrollTrigger.refresh();
    }
  }

  window.addEventListener('resize', resizeAllCanvases);
  resizeAllCanvases();

  // Kinetic Aperture DOM Handles
  const heroSection = document.getElementById('hero-section');
  const kineticBrandAnchor = document.getElementById('kinetic-brand-anchor');
  const heroSubLineEl = document.getElementById('hero-sub-line');
  const heroScrollDownBtn = document.getElementById('hero-scroll-down-btn');
  const splitStoryStage = document.getElementById('split-story-stage');
  const storyNarrativeCol = document.querySelector('.story-narrative-col');
  const apertureVerticalSpine = document.querySelector('.aperture-vertical-spine');
  const editorialStageCol = document.querySelector('.editorial-stage-col');
  const directiveManifesto = document.getElementById('directive-manifesto');
  const directiveItems = Array.from(document.querySelectorAll('.directive-item'));
  const capabilitiesIndex = document.getElementById('capabilities-index');
  const capabilityRows = Array.from(document.querySelectorAll('.capability-row'));
  const editorialKineticCanvas = document.getElementById('editorial-kinetic-canvas');
  const editorialVisualLabel = document.getElementById('editorial-visual-label');
  const kctx = editorialKineticCanvas ? editorialKineticCanvas.getContext('2d') : null;
  const spineLaserFill = document.getElementById('spine-laser-fill');
  const apertureProgressFill = document.getElementById('aperture-progress-fill');
  const chapterCounterEl = document.getElementById('chapter-counter');
  const narrativeHeadlineEl = document.getElementById('narrative-headline');
  const narrativeBodyEl = document.getElementById('narrative-body');
  const convergencePortal = document.getElementById('convergence-portal');
  const portalApertureRule = document.getElementById('portal-aperture-rule');
  const navActButtons = Array.from(document.querySelectorAll('.header-link[data-act-jump]'));
  const footerParallaxInner = document.getElementById('footer-parallax-inner');
  const siteFooter = document.getElementById('site-footer');

  const CHAPTER_COPY = [
    {
      tag: 'Mission',
      title: 'Hands-on security at SDMCET.',
      body: 'We run adversarial simulations, custom Capture-The-Flag competitions, and hands-on security labs at SDMCET Dharwad.'
    },
    {
      tag: 'Core Tracks',
      title: 'What We Focus On',
      body: 'Four hands-on tracks—from web exploitation and OSINT investigations to cryptography and network defense.'
    }
  ];

  // Ratios corresponding to Act 0 (Home), Act 1 (Mission), Act 2 (Tracks), Act 3 (Connect)
  const CHAPTER_RATIOS = [0.0, 0.27, 0.64, 0.96];
  let targetScrollProgress = 0;
  let smoothScrollProgress = 0;
  let currentStage = 0;
  let activeChapterIndex = 0;
  let countedAct1 = false;
  let visualMode = 'dir-0';
  let visualHoverMode = null;
  let visualActive = false;
  let visualRafId = null;
  let visualSwitchTime = 0;
  let lastActiveDirIdx = -1;
  let lastActiveCapIdx = -1;

  const VISUAL_LABELS = {
    'dir-0': 'LIVE TRACE // 01_BREAK',
    'dir-1': 'LIVE TRACE // 02_BUILD',
    'dir-2': 'LIVE TRACE // 03_SHARE',
    'cap-0': 'SECTOR 01 // BREACH_VECTOR',
    'cap-1': 'SECTOR 02 // OSINT_SWEEP',
    'cap-2': 'SECTOR 03 // CIPHER_RINGS',
    'cap-3': 'SECTOR 04 // PACKET_WAVE'
  };

  function setupKineticCanvas() {
    if (!editorialKineticCanvas || !kctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    editorialKineticCanvas.width = 280 * dpr;
    editorialKineticCanvas.height = 240 * dpr;
    kctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  setupKineticCanvas();

  function setVisualMode(nextMode) {
    if (!nextMode || nextMode === visualMode) return;
    visualMode = nextMode;
    visualSwitchTime = performance.now();
    if (!visualHoverMode && editorialVisualLabel && VISUAL_LABELS[nextMode]) {
      editorialVisualLabel.textContent = VISUAL_LABELS[nextMode];
    }
  }

  function renderEditorialVisual(now) {
    if (!visualActive || !kctx) {
      visualRafId = null;
      return;
    }

    const W = 280;
    const H = 240;
    const cx = W * 0.5;
    const cy = H * 0.5;
    const t = now * 0.001;
    const switchAge = Math.min(1, Math.max(0, (now - visualSwitchTime) / 220));
    const popScale = 0.94 + 0.06 * (1 - Math.pow(1 - switchAge, 3));

    kctx.clearRect(0, 0, W, H);
    const mode = visualHoverMode || visualMode;

    kctx.save();
    kctx.globalAlpha = 0.35 + 0.65 * switchAge;
    kctx.translate(cx, cy);
    kctx.scale(popScale, popScale);
    kctx.translate(-cx, -cy);

    if (mode === 'dir-0') {
      const cycle = (Math.sin(t * 2.1) + 1) * 0.5;
      const openLift = Math.pow(cycle, 1.8) * 18;

      kctx.strokeStyle = 'rgba(59, 130, 246, 0.16)';
      kctx.lineWidth = 1;
      kctx.beginPath();
      kctx.arc(cx, cy, 82, 0, Math.PI * 2);
      kctx.stroke();

      kctx.strokeStyle = cycle > 0.6 ? '#60a5fa' : '#ffffff';
      kctx.lineWidth = 3;
      kctx.beginPath();
      kctx.arc(cx, cy - 26 - openLift, 24, Math.PI, 0, false);
      kctx.stroke();
      kctx.beginPath();
      kctx.moveTo(cx - 24, cy - 26 - openLift);
      kctx.lineTo(cx - 24, cy - 6 - openLift * 0.4);
      kctx.moveTo(cx + 24, cy - 26 - openLift);
      kctx.lineTo(cx + 24, cy - 6);
      kctx.stroke();

      kctx.strokeStyle = '#ffffff';
      kctx.lineWidth = 2;
      kctx.strokeRect(cx - 38, cy - 6, 76, 56);
      kctx.fillStyle = cycle > 0.6 ? '#3b82f6' : '#ffffff';
      kctx.fillRect(cx - 3, cy + 12, 6, 18);

      if (cycle > 0.45) {
        for (let i = 0; i < 6; i++) {
          const px = cx + Math.sin(t * 3 + i * 1.4) * 34;
          const py = cy - 46 - ((t * 32 + i * 14) % 42);
          kctx.fillStyle = i % 2 === 0 ? '#60a5fa' : '#ffffff';
          kctx.fillRect(Math.round(px), Math.round(py), 3, 3);
        }
      }
      kctx.fillStyle = cycle > 0.6 ? '#60a5fa' : '#94a3b8';
      kctx.font = '11px "Share Tech Mono", monospace';
      kctx.textAlign = 'center';
      kctx.fillText(cycle > 0.6 ? 'STATUS // UNLOCKED' : 'PROBING // 0x7F', cx, cy + 84);
    } else if (mode === 'dir-1') {
      const baseY = cy + 48;
      kctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
      kctx.lineWidth = 1;
      kctx.beginPath();
      kctx.moveTo(46, baseY);
      kctx.lineTo(234, baseY);
      kctx.stroke();

      for (let r = 0; r < 2; r++) {
        const p = (t * 0.55 + r * 0.5) % 1;
        kctx.strokeStyle = `rgba(59, 130, 246, ${(1 - p) * 0.55})`;
        kctx.beginPath();
        kctx.ellipse(cx - 18, baseY, 18 + p * 68, 5 + p * 16, 0, 0, Math.PI * 2);
        kctx.stroke();
      }

      const poleX = cx - 18;
      kctx.fillStyle = '#ffffff';
      kctx.fillRect(poleX, cy - 52, 3, 100);
      for (let c = 0; c < 18; c++) {
        const wave = Math.round(Math.sin(t * 5.2 - c * 0.45) * 4);
        for (let r = 0; r < 9; r++) {
          if ((c + r) % 2 === 0 || c < 4) {
            kctx.fillStyle = c % 4 < 2 ? '#3b82f6' : '#ffffff';
            kctx.fillRect(poleX + 4 + c * 4, cy - 50 + r * 4 + wave, 3, 3);
          }
        }
      }
      kctx.fillStyle = '#60a5fa';
      kctx.font = '11px "Share Tech Mono", monospace';
      kctx.textAlign = 'center';
      kctx.fillText('FLAG{SDMCET_ARENA}', cx, cy + 84);
    } else if (mode === 'dir-2') {
      const groundY = cy + 28;
      kctx.fillStyle = 'rgba(255, 255, 255, 0.25)';
      kctx.fillRect(28, groundY, W - 56, 1.5);

      const loopW = W - 110;
      const progress = (t * 0.42) % 1;
      const dx = 46 + progress * loopW;
      const jump = progress > 0.3 && progress < 0.7
        ? Math.sin(((progress - 0.3) / 0.4) * Math.PI) * 28
        : 0;
      const dy = groundY - 40 - jump;
      drawBitmap(kctx, DINO_BITMAP, dx, dy, 2);
      drawBitmap(kctx, SKATE_BITMAP, dx, dy + 35, 2);

      drawBitmap(kctx, CACTUS_BITMAP, cx + 10, groundY - 22, 2);
      kctx.fillStyle = '#60a5fa';
      kctx.font = '12px "Share Tech Mono", monospace';
      kctx.textAlign = 'center';
      const blink = Math.floor(t * 2.5) % 2 === 0 ? '_' : ' ';
      kctx.fillText(`root@kali:~# boot2kali${blink}`, cx, cy + 68);
    } else if (mode === 'cap-0') {
      const barrierX = cx + 26;
      kctx.strokeStyle = 'rgba(255, 255, 255, 0.24)';
      kctx.lineWidth = 1.5;
      kctx.setLineDash([4, 4]);
      kctx.beginPath();
      kctx.moveTo(barrierX, cy - 70);
      kctx.lineTo(barrierX, cy + 70);
      kctx.stroke();
      kctx.setLineDash([]);

      const lockX = cx - 22 + Math.sin(t * 2.2) * 8;
      kctx.save();
      kctx.translate(lockX, cy);
      kctx.rotate(t * 0.7);
      kctx.strokeStyle = '#3b82f6';
      kctx.lineWidth = 1.5;
      kctx.setLineDash([10, 6]);
      kctx.beginPath();
      kctx.arc(0, 0, 42, 0, Math.PI * 2);
      kctx.stroke();
      kctx.setLineDash([]);
      kctx.restore();

      kctx.strokeStyle = '#ffffff';
      kctx.lineWidth = 1.5;
      kctx.beginPath();
      kctx.arc(lockX, cy, 18, 0, Math.PI * 2);
      kctx.moveTo(lockX - 54, cy);
      kctx.lineTo(lockX - 24, cy);
      kctx.moveTo(lockX + 24, cy);
      kctx.lineTo(lockX + 54, cy);
      kctx.moveTo(lockX, cy - 54);
      kctx.lineTo(lockX, cy - 24);
      kctx.moveTo(lockX, cy + 24);
      kctx.lineTo(lockX, cy + 54);
      kctx.stroke();

      const pulseX = lockX + ((t * 140) % 96);
      kctx.fillStyle = '#60a5fa';
      kctx.fillRect(Math.round(pulseX), cy - 1.5, 14, 3);
      kctx.fillStyle = '#60a5fa';
      kctx.font = '11px "Share Tech Mono", monospace';
      kctx.textAlign = 'center';
      kctx.fillText('SHELL // UID=0 (ROOT)', cx, cy + 88);
    } else if (mode === 'cap-1') {
      [26, 52, 78].forEach((r) => {
        kctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
        kctx.lineWidth = 1;
        kctx.beginPath();
        kctx.arc(cx, cy - 6, r, 0, Math.PI * 2);
        kctx.stroke();
      });

      const angle = t * 1.9;
      const sx = cx + Math.cos(angle) * 78;
      const sy = (cy - 6) + Math.sin(angle) * 78;
      const grad = kctx.createLinearGradient(cx, cy - 6, sx, sy);
      grad.addColorStop(0, 'rgba(59, 130, 246, 0.1)');
      grad.addColorStop(1, '#60a5fa');
      kctx.strokeStyle = grad;
      kctx.lineWidth = 2;
      kctx.beginPath();
      kctx.moveTo(cx, cy - 6);
      kctx.lineTo(sx, sy);
      kctx.stroke();

      const targets = [
        { a: 0.7, r: 44 },
        { a: 2.5, r: 62 },
        { a: 4.4, r: 34 }
      ];
      targets.forEach((tg) => {
        const diff = Math.abs(((angle - tg.a) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2));
        const glow = diff < 0.9 ? 1 - diff / 0.9 : 0.2;
        const tx = cx + Math.cos(tg.a) * tg.r;
        const ty = (cy - 6) + Math.sin(tg.a) * tg.r;
        kctx.fillStyle = glow > 0.5 ? '#60a5fa' : `rgba(255,255,255,${glow})`;
        kctx.fillRect(Math.round(tx - 3), Math.round(ty - 3), 6, 6);
      });

      kctx.fillStyle = '#60a5fa';
      kctx.font = '11px "Share Tech Mono", monospace';
      kctx.textAlign = 'center';
      kctx.fillText('LOCK // 15.4589° N, 75.0078° E', cx, cy + 92);
    } else if (mode === 'cap-2') {
      const glyphs = ['A', '9', '#', 'F', '2', '!', 'K', '0'];
      kctx.save();
      kctx.translate(cx, cy - 6);
      kctx.rotate(t * 0.45);
      kctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
      kctx.lineWidth = 1.2;
      kctx.setLineDash([14, 10]);
      kctx.beginPath();
      kctx.arc(0, 0, 72, 0, Math.PI * 2);
      kctx.stroke();
      kctx.setLineDash([]);
      kctx.font = '11px "Share Tech Mono", monospace';
      kctx.fillStyle = '#94a3b8';
      kctx.textAlign = 'center';
      kctx.textBaseline = 'middle';
      glyphs.forEach((g, idx) => {
        const a = (idx / glyphs.length) * Math.PI * 2;
        kctx.fillText(g, Math.cos(a) * 60, Math.sin(a) * 60);
      });
      kctx.restore();

      kctx.save();
      kctx.translate(cx, cy - 6);
      kctx.rotate(-t * 0.7);
      kctx.strokeStyle = '#3b82f6';
      kctx.lineWidth = 1.5;
      kctx.setLineDash([8, 8]);
      kctx.beginPath();
      kctx.arc(0, 0, 40, 0, Math.PI * 2);
      kctx.stroke();
      kctx.setLineDash([]);
      kctx.restore();

      kctx.fillStyle = '#ffffff';
      kctx.fillRect(cx - 10, cy - 22, 2, 32);
      for (let c = 0; c < 7; c++) {
        const w = Math.round(Math.sin(t * 6 + c * 0.7) * 1.5);
        kctx.fillStyle = c % 2 === 0 ? '#60a5fa' : '#ffffff';
        kctx.fillRect(cx - 8 + c * 3, cy - 21 + w, 2, 12);
      }

      kctx.fillStyle = '#60a5fa';
      kctx.font = '11px "Share Tech Mono", monospace';
      kctx.textAlign = 'center';
      kctx.fillText('DECODED // FLAG{SOLVED}', cx, cy + 88);
    } else if (mode === 'cap-3') {
      const baseY = cy + 6;
      const scanX = 36 + ((t * 95) % (W - 72));
      const spikeCenter = cx + 22;

      kctx.strokeStyle = '#ffffff';
      kctx.lineWidth = 1.6;
      kctx.beginPath();
      for (let x = 28; x <= W - 28; x += 3) {
        const distSpike = Math.abs(x - spikeCenter);
        const spike = distSpike < 18 ? Math.cos((distSpike / 18) * (Math.PI / 2)) * -48 : 0;
        const wave = Math.sin(x * 0.08 - t * 4.5) * 10 + Math.cos(x * 0.14 + t * 2) * 5;
        const y = baseY + wave + spike;
        if (x === 28) kctx.moveTo(x, y);
        else kctx.lineTo(x, y);
      }
      kctx.stroke();

      kctx.strokeStyle = 'rgba(59, 130, 246, 0.7)';
      kctx.lineWidth = 1.5;
      kctx.beginPath();
      kctx.moveTo(scanX, cy - 58);
      kctx.lineTo(scanX, cy + 54);
      kctx.stroke();

      const nearSpike = Math.abs(scanX - spikeCenter) < 22;
      kctx.fillStyle = nearSpike ? '#60a5fa' : 'rgba(255,255,255,0.45)';
      kctx.beginPath();
      kctx.arc(spikeCenter, baseY - 46, nearSpike ? 5 : 3, 0, Math.PI * 2);
      kctx.fill();

      kctx.fillStyle = nearSpike ? '#60a5fa' : '#94a3b8';
      kctx.font = '11px "Share Tech Mono", monospace';
      kctx.textAlign = 'center';
      kctx.fillText(nearSpike ? 'PKT #42 // ANOMALY FOUND' : 'INSPECTING // 1,420 PKTS', cx, cy + 84);
    }

    kctx.restore();
    visualRafId = requestAnimationFrame(renderEditorialVisual);
  }

  function updateVisualLoopState(shouldRun) {
    if (shouldRun && !prefersReduced) {
      if (!visualActive) {
        visualActive = true;
        visualSwitchTime = performance.now();
        if (!visualRafId) visualRafId = requestAnimationFrame(renderEditorialVisual);
      }
    } else {
      visualActive = false;
      if (visualRafId) {
        cancelAnimationFrame(visualRafId);
        visualRafId = null;
      }
    }
  }

  function triggerTitleMicroScramble(titleEl) {
    if (!titleEl || prefersReduced) return;
    if (!titleEl.dataset.origTitle) titleEl.dataset.origTitle = titleEl.textContent;
    const orig = titleEl.dataset.origTitle;
    if (titleEl._scrambleTimer) clearInterval(titleEl._scrambleTimer);

    let frame = 0;
    const totalFrames = 6;
    titleEl._scrambleTimer = setInterval(() => {
      frame++;
      if (frame >= totalFrames) {
        clearInterval(titleEl._scrambleTimer);
        titleEl._scrambleTimer = null;
        titleEl.textContent = orig;
        return;
      }
      const revealRatio = frame / totalFrames;
      let out = '';
      for (let i = 0; i < orig.length; i++) {
        if (orig[i] === ' ') {
          out += ' ';
        } else if (i / orig.length <= revealRatio) {
          out += orig[i];
        } else {
          out += CIPHER_GLYPHS[(frame * 5 + i * 3) % CIPHER_GLYPHS.length];
        }
      }
      titleEl.textContent = out;
    }, 30);
  }

  function triggerIoDecode(ioOutEl) {
    if (!ioOutEl || prefersReduced) return;
    const targetText = ioOutEl.dataset.ioOut || ioOutEl.textContent;
    if (ioOutEl._ioTimer) clearInterval(ioOutEl._ioTimer);

    let frame = 0;
    const totalFrames = 8;
    ioOutEl._ioTimer = setInterval(() => {
      frame++;
      if (frame >= totalFrames) {
        clearInterval(ioOutEl._ioTimer);
        ioOutEl._ioTimer = null;
        ioOutEl.textContent = targetText;
        return;
      }
      const ratio = frame / totalFrames;
      let out = '';
      for (let i = 0; i < targetText.length; i++) {
        if (targetText[i] === ' ') {
          out += ' ';
        } else if (i / targetText.length <= ratio) {
          out += targetText[i];
        } else {
          out += CIPHER_GLYPHS[(frame * 7 + i * 5) % CIPHER_GLYPHS.length];
        }
      }
      ioOutEl.textContent = out;
    }, 32);
  }

  directiveItems.forEach((item, idx) => {
    const titleEl = item.querySelector('.editorial-item-title');
    const ioOutEl = item.querySelector('.io-out');
    const enter = () => {
      visualHoverMode = `dir-${idx}`;
      visualSwitchTime = performance.now();
      if (editorialVisualLabel && VISUAL_LABELS[visualHoverMode]) {
        editorialVisualLabel.textContent = VISUAL_LABELS[visualHoverMode];
      }
      triggerTitleMicroScramble(titleEl);
      triggerIoDecode(ioOutEl);
      AudioEngine.playTone(460 + idx * 55, 0.045, 'triangle', 0.015);
    };
    const leave = () => {
      visualHoverMode = null;
      visualSwitchTime = performance.now();
      if (editorialVisualLabel && VISUAL_LABELS[visualMode]) {
        editorialVisualLabel.textContent = VISUAL_LABELS[visualMode];
      }
    };
    item.addEventListener('mouseenter', enter);
    item.addEventListener('focus', enter);
    item.addEventListener('mouseleave', leave);
    item.addEventListener('blur', leave);
  });

  capabilityRows.forEach((row, idx) => {
    const titleEl = row.querySelector('.editorial-item-title');
    const ioOutEl = row.querySelector('.io-out');
    const enter = () => {
      visualHoverMode = `cap-${idx}`;
      visualSwitchTime = performance.now();
      if (editorialVisualLabel && VISUAL_LABELS[visualHoverMode]) {
        editorialVisualLabel.textContent = VISUAL_LABELS[visualHoverMode];
      }
      triggerTitleMicroScramble(titleEl);
      triggerIoDecode(ioOutEl);
      AudioEngine.playTone(520 + idx * 60, 0.045, 'triangle', 0.016);
    };
    const leave = () => {
      visualHoverMode = null;
      visualSwitchTime = performance.now();
      if (editorialVisualLabel && VISUAL_LABELS[visualMode]) {
        editorialVisualLabel.textContent = VISUAL_LABELS[visualMode];
      }
    };
    row.addEventListener('mouseenter', enter);
    row.addEventListener('focus', enter);
    row.addEventListener('mouseleave', leave);
    row.addEventListener('blur', leave);
  });

  function animateTelemetryCountUp() {
    if (countedAct1) return;
    countedAct1 = true;
    document.querySelectorAll('[data-count-target]').forEach((el) => {
      const target = Number(el.dataset.countTarget || 0);
      const suffix = el.dataset.countSuffix || '';
      if (hasGSAP && !prefersReduced) {
        const counter = { val: 0 };
        window.gsap.to(counter, {
          val: target,
          duration: 0.75,
          ease: 'power3.out',
          onUpdate: () => {
            el.textContent = `${Math.round(counter.val)}${suffix}`;
          }
        });
      } else {
        el.textContent = `${target}${suffix}`;
      }
    });
  }

  function swapNarrativeCopy(chapterIdx) {
    const nextCopy = CHAPTER_COPY[chapterIdx];
    if (!nextCopy || !chapterCounterEl || !narrativeHeadlineEl || !narrativeBodyEl) return;
    const targets = [chapterCounterEl, narrativeHeadlineEl, narrativeBodyEl];

    if (!hasGSAP || prefersReduced) {
      chapterCounterEl.textContent = nextCopy.tag;
      narrativeHeadlineEl.textContent = nextCopy.title;
      narrativeBodyEl.textContent = nextCopy.body;
      return;
    }

    window.gsap.killTweensOf(targets);
    window.gsap.to(targets, {
      opacity: 0,
      y: -8,
      duration: 0.14,
      ease: 'power2.in',
      onComplete: () => {
        chapterCounterEl.textContent = nextCopy.tag;
        narrativeHeadlineEl.textContent = nextCopy.title;
        narrativeBodyEl.textContent = nextCopy.body;
        window.gsap.fromTo(
          targets,
          { opacity: 0, y: 10 },
          { opacity: 1, y: 0, duration: 0.32, stagger: 0.04, ease: 'power3.out' }
        );
      }
    });
  }

  function updateTelemetryFromProgress(p) {
    const clamped = Math.min(1, Math.max(0, p));
    smoothScrollProgress = clamped;

    // Interactive gating per phase so hidden layers never intercept clicks
    if (kineticBrandAnchor) {
      kineticBrandAnchor.style.pointerEvents = clamped < 0.15 ? 'auto' : 'none';
    }
    if (splitStoryStage) {
      const stageVisible = clamped >= 0.17 && clamped <= 0.79;
      splitStoryStage.classList.toggle('interactive', stageVisible);
      updateVisualLoopState(stageVisible);
    }
    if (directiveItems.length) {
      const activeDirIdx = (clamped >= 0.18 && clamped < 0.43)
        ? Math.min(directiveItems.length - 1, Math.floor(((clamped - 0.18) / 0.25) * directiveItems.length))
        : -1;
      directiveItems.forEach((item, idx) => {
        item.classList.toggle('is-active', idx === activeDirIdx);
      });
      if (activeDirIdx !== lastActiveDirIdx) {
        lastActiveDirIdx = activeDirIdx;
        if (activeDirIdx >= 0) {
          triggerIoDecode(directiveItems[activeDirIdx].querySelector('.io-out'));
        }
      }
      if (activeDirIdx >= 0) {
        setVisualMode(`dir-${activeDirIdx}`);
      }
    }
    if (capabilitiesIndex) {
      const capVisible = clamped >= 0.44 && clamped <= 0.78;
      capabilitiesIndex.classList.toggle('is-visible', capVisible);
      capabilitiesIndex.setAttribute('aria-hidden', String(!capVisible));
    }
    if (capabilityRows.length) {
      const activeIdx = (clamped >= 0.45 && clamped <= 0.74)
        ? Math.min(capabilityRows.length - 1, Math.floor(((clamped - 0.45) / 0.27) * capabilityRows.length))
        : -1;
      capabilityRows.forEach((row, idx) => {
        row.classList.toggle('is-active', idx === activeIdx);
      });
      if (activeIdx !== lastActiveCapIdx) {
        lastActiveCapIdx = activeIdx;
        if (activeIdx >= 0) {
          triggerIoDecode(capabilityRows[activeIdx].querySelector('.io-out'));
        }
      }
      if (activeIdx >= 0) {
        setVisualMode(`cap-${activeIdx}`);
      }
    }
    if (convergencePortal) {
      convergencePortal.classList.toggle('interactive', clamped >= 0.82);
    }

    // Chapter morph between Mission and Core Tracks
    const nextChapter = clamped < 0.45 ? 0 : 1;
    if (nextChapter !== activeChapterIndex) {
      activeChapterIndex = nextChapter;
      swapNarrativeCopy(nextChapter);
    }

    let nextStage = 0;
    if (clamped >= 0.80) {
      nextStage = 3;
    } else if (clamped >= 0.45) {
      nextStage = 2;
    } else if (clamped >= 0.18) {
      nextStage = 1;
    }

    if (nextStage !== currentStage) {
      currentStage = nextStage;
      if (introDone) {
        AudioEngine.playTone(340 + currentStage * 85, 0.08, 'sine', 0.025);
      }
      if (currentStage >= 1) animateTelemetryCountUp();
    }

    navActButtons.forEach((btn) => {
      btn.classList.toggle('active', Number(btn.dataset.actJump) === currentStage);
    });
  }

  function updateFooterRevealClip() {
    if (!heroSection || !siteFooter) return;
    if (!siteFooter.classList.contains('footer-underneath')) {
      siteFooter.style.clipPath = '';
      siteFooter.style.pointerEvents = 'auto';
      return;
    }
    const footerH = siteFooter.offsetHeight || 0;
    const revealStart = heroSection.offsetTop + heroSection.offsetHeight - window.innerHeight;
    const uncovered = Math.max(0, Math.min(footerH, (window.scrollY || 0) - revealStart));
    const hiddenTop = Math.max(0, Math.round(footerH - uncovered));
    siteFooter.style.clipPath = `inset(${hiddenTop}px 0 0 0)`;
    siteFooter.style.pointerEvents = uncovered > 8 ? 'auto' : 'none';
  }

  function updateScrollTargets() {
    const currentY = window.scrollY || 0;
    if (!heroSection) return;
    const maxScroll = Math.max(1, heroSection.offsetHeight - window.innerHeight);
    targetScrollProgress = Math.min(1, Math.max(0, (currentY - heroSection.offsetTop) / maxScroll));

    const docMax = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    if (apertureProgressFill) {
      const pageRatio = Math.min(1, Math.max(0, currentY / docMax));
      apertureProgressFill.style.transform = `scaleX(${pageRatio.toFixed(4)})`;
    }
    if (introDone) {
      AudioEngine.onScroll(currentY, docMax);
    }

    updateFooterRevealClip();
    if (!hasScrollTrigger) {
      updateTelemetryFromProgress(targetScrollProgress);
    }
  }

  window.addEventListener('scroll', updateScrollTargets, { passive: true });
  updateScrollTargets();

  function buildKineticApertureTimeline(isStacked) {
    const gsap = window.gsap;
    if (!gsap || !heroSection || !kineticBrandAnchor || !splitStoryStage || !convergencePortal) return;

    // Reset baseline state cleanly inside matchMedia context
    gsap.set(kineticBrandAnchor, { left: '50%', top: '50%', xPercent: -50, yPercent: -50, x: 0, y: 0, scale: 1, opacity: 1 });
    gsap.set([heroMottoEl, heroSubLineEl, heroScrollDownBtn], { opacity: 1, y: 0 });
    gsap.set(splitStoryStage, { opacity: 0, y: 24 });
    gsap.set(storyNarrativeCol, { x: 0, y: 20, opacity: 0 });
    gsap.set(apertureVerticalSpine, {
      scaleX: isStacked ? 0 : 1,
      scaleY: isStacked ? 1 : 0,
      opacity: 0,
      transformOrigin: 'center center'
    });
    gsap.set(editorialStageCol, { x: isStacked ? 0 : 32, y: isStacked ? 20 : 0, opacity: 0 });
    gsap.set(directiveManifesto, { opacity: 1, y: 0 });
    gsap.set(capabilitiesIndex, { opacity: 0, y: 18 });
    gsap.set(spineLaserFill, {
      scaleX: isStacked ? 0 : 1,
      scaleY: isStacked ? 1 : 0,
      transformOrigin: isStacked ? 'left center' : 'top center'
    });
    gsap.set(convergencePortal, { opacity: 0, y: 30, scale: 0.94 });
    gsap.set(portalApertureRule, { scaleX: 0, transformOrigin: 'center center' });
    gsap.set('.portal-stagger', { opacity: 0, y: 18 });

    const masterTl = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: {
        trigger: heroSection,
        start: 'top top',
        end: 'bottom bottom',
        scrub: prefersReduced ? true : 0.65,
        invalidateOnRefresh: true,
        onUpdate: (self) => updateTelemetryFromProgress(self.progress)
      }
    });

    // Phase A (0.00 -> 0.24): Supporting hero text dissolves; ANONYMOUS docks up into subtle watermark
    masterTl.to(
      [heroMottoEl, heroSubLineEl, heroScrollDownBtn],
      { opacity: 0, y: -18, stagger: 0.012, duration: 0.09, ease: 'power2.in' },
      0.00
    );
    masterTl.to(
      kineticBrandAnchor,
      {
        y: () => -Math.round(aHeight * (isStacked ? 0.38 : 0.35)),
        scale: isStacked ? 0.32 : 0.36,
        opacity: isStacked ? 0 : 0.16,
        duration: 0.22,
        ease: 'power2.inOut'
      },
      0.00
    );

    // Phase A exit (0.72 -> 0.82): Upper desktop watermark clears before Handshake Portal opens
    if (!isStacked) {
      masterTl.to(
        kineticBrandAnchor,
        {
          y: () => -Math.round(aHeight * 0.35) - 38,
          opacity: 0,
          duration: 0.10,
          ease: 'power2.in',
          immediateRender: false
        },
        0.72
      );
    }

    // Phase B1 (0.16 -> 0.27): Split-Screen Aperture & 1px Optical Spine open in unison
    masterTl.to(splitStoryStage, { opacity: 1, y: 0, duration: 0.10, ease: 'power2.out' }, 0.16);
    masterTl.to(storyNarrativeCol, { opacity: 1, y: 0, duration: 0.10, ease: 'power3.out' }, 0.17);
    masterTl.to(
      apertureVerticalSpine,
      { scaleX: 1, scaleY: 1, opacity: 1, duration: 0.10, ease: 'power2.out' },
      0.17
    );
    masterTl.to(editorialStageCol, { opacity: 1, x: 0, y: 0, duration: 0.10, ease: 'power3.out' }, 0.17);

    // Phase B2 (0.27 -> 0.72): Center Optical Spine Laser Fill + Directive -> Capabilities cross-morph
    masterTl.to(
      spineLaserFill,
      { scaleX: 1, scaleY: 1, duration: 0.45, ease: 'none' },
      0.27
    );
    masterTl.to(
      directiveManifesto,
      { opacity: 0, y: -16, duration: 0.04, ease: 'power2.in' },
      0.40
    );
    masterTl.to(
      capabilitiesIndex,
      { opacity: 1, y: 0, duration: 0.05, ease: 'power3.out' },
      0.45
    );

    // Phase B3 (0.72 -> 0.83): Aperture Blast Doors part cleanly outward while spine collapses
    masterTl.to(
      storyNarrativeCol,
      {
        x: isStacked ? 0 : -64,
        y: isStacked ? -34 : 0,
        opacity: 0,
        duration: 0.11,
        ease: 'power2.inOut',
        immediateRender: false
      },
      0.72
    );
    masterTl.to(
      editorialStageCol,
      {
        x: isStacked ? 0 : 64,
        y: isStacked ? 34 : 0,
        opacity: 0,
        duration: 0.11,
        ease: 'power2.inOut',
        immediateRender: false
      },
      0.72
    );
    masterTl.to(
      apertureVerticalSpine,
      {
        scaleX: isStacked ? 0 : 1,
        scaleY: isStacked ? 1 : 0,
        opacity: 0,
        duration: 0.10,
        ease: 'power2.inOut',
        immediateRender: false
      },
      0.72
    );
    masterTl.to(
      splitStoryStage,
      { opacity: 0, duration: 0.04, ease: 'none', immediateRender: false },
      0.80
    );

    // Phase C (0.82 -> 0.96): Convergence Handshake Portal expands into center focus
    masterTl.to(
      convergencePortal,
      { opacity: 1, y: 0, scale: 1, duration: 0.13, ease: 'power3.out' },
      0.82
    );
    masterTl.to(
      portalApertureRule,
      { scaleX: 1, duration: 0.12, ease: 'power2.out' },
      0.82
    );
    masterTl.to(
      '.portal-stagger',
      { opacity: 1, y: 0, stagger: 0.025, duration: 0.10, ease: 'power3.out' },
      0.84
    );
  }

  function initGSAPChoreography() {
    if (!hasScrollTrigger) return;
    const gsap = window.gsap;
    const mm = gsap.matchMedia();

    mm.add('(min-width: 961px)', () => {
      buildKineticApertureTimeline(false);
    });
    mm.add('(max-width: 960px)', () => {
      buildKineticApertureTimeline(true);
    });
  }

  function syncFooterRevealLayout() {
    if (!heroSection || !siteFooter) return;
    const footerH = siteFooter.offsetHeight || 0;
    const canStickUnder = footerH > 0 && footerH <= (window.innerHeight || 900) * 0.92;
    siteFooter.classList.toggle('footer-underneath', canStickUnder);
    heroSection.style.marginBottom = canStickUnder ? `${footerH}px` : '0px';
    updateScrollTargets();
  }

  syncFooterRevealLayout();
  window.addEventListener('resize', syncFooterRevealLayout);
  window.addEventListener('load', syncFooterRevealLayout);
  initGSAPChoreography();

  const scrollProxy = { y: 0 };
  function scrollToHeroAct(actIdx) {
    if (!heroSection) return;
    if (!introDone) completeIntroHandoff();
    const maxScroll = Math.max(1, heroSection.offsetHeight - window.innerHeight);
    const targetY = heroSection.offsetTop + maxScroll * (CHAPTER_RATIOS[actIdx] || 0);

    if (hasGSAP && !prefersReduced) {
      window.gsap.killTweensOf(scrollProxy);
      scrollProxy.y = window.scrollY || 0;
      window.gsap.to(scrollProxy, {
        y: targetY,
        duration: 0.95,
        ease: 'power3.inOut',
        onUpdate: () => window.scrollTo(0, scrollProxy.y)
      });
    } else {
      window.scrollTo({ top: targetY, behavior: 'auto' });
    }
  }

  document.querySelectorAll('[data-act-jump]').forEach((el) => {
    el.addEventListener('click', (e) => {
      e.preventDefault();
      scrollToHeroAct(Number(el.dataset.actJump || 0));
    });
  });

  /* =========================================================================
     7. TRACK DETAILS DRAWER (#room-overlay)
     ========================================================================= */
  const ROOM_DATA = [
    {
      name: 'Offensive Security',
      status: 'Active track',
      desc: 'Web exploitation, privilege escalation, and red-team labs. Members audit real-world applications and practice penetration testing in isolated sandboxes.',
      log: [
        'Focus: Web app auditing & privilege escalation',
        'Labs: 8 isolated sandbox environments',
        'Sessions: Weekly hands-on red-team workshops'
      ]
    },
    {
      name: 'OSINT & Recon',
      status: 'Active track',
      desc: 'Open-source intelligence, digital footprinting, and investigations. Members practice geolocation, metadata analysis, and campus-wide OSINT challenges.',
      log: [
        'Focus: Geolocation, EXIF & domain recon',
        'Events: Campus-wide OSINT manhunt challenges',
        'Sessions: Guided investigation case studies'
      ]
    },
    {
      name: 'CTF & Cryptography',
      status: 'Active track',
      desc: 'Reverse engineering, binary exploitation, and CTF challenges. Members design and solve Jeopardy and Attack-Defense problems across crypto and pwn.',
      log: [
        'Focus: Reverse engineering, pwn & cryptography',
        'Formats: Jeopardy & Attack-Defense CTFs',
        'Sessions: Weekly problem-solving & authoring'
      ]
    },
    {
      name: 'Forensics & NetSec',
      status: 'Active track',
      desc: 'Packet analysis, incident response, and network defense. Includes memory forensics, traffic inspection, and our Boot2Kali Linux onboarding workshops.',
      log: [
        'Focus: PCAP analysis, memory triage & Linux',
        'Bootcamp: Boot2Kali onboarding series',
        'Sessions: Defensive hardening & log analysis'
      ]
    }
  ];

  const roomOverlay = document.getElementById('room-overlay');
  const closeRoomBtn = document.getElementById('close-room-btn');
  const roomSectorTag = document.getElementById('room-sector-tag');
  const roomTitle = document.getElementById('room-title');
  const roomSubtitle = document.getElementById('room-subtitle');
  const roomDesc = document.getElementById('room-desc');
  const roomTelemetryLog = document.getElementById('room-telemetry-log');
  const roomLaunchTerm = document.getElementById('room-launch-term');
  let roomLogTimer = null;

  function openRoomDrawer(idx) {
    const data = ROOM_DATA[idx];
    if (!data || !roomOverlay) return;
    if (!introDone) completeIntroHandoff();
    clearInterval(roomLogTimer);

    if (roomSectorTag) roomSectorTag.textContent = 'Core Track';
    if (roomTitle) roomTitle.textContent = data.name;
    if (roomSubtitle) roomSubtitle.textContent = data.status;
    if (roomDesc) roomDesc.textContent = data.desc;

    if (roomTelemetryLog) {
      roomTelemetryLog.innerHTML = '';
      let lineIdx = 0;
      const appendLog = () => {
        if (lineIdx >= data.log.length) {
          clearInterval(roomLogTimer);
          return;
        }
        const div = document.createElement('div');
        div.textContent = data.log[lineIdx++];
        roomTelemetryLog.appendChild(div);
      };
      appendLog();
      roomLogTimer = setInterval(appendLog, 170);
    }

    roomOverlay.classList.add('open');
    AudioEngine.drawerOpen();
  }

  function closeRoomDrawer() {
    clearInterval(roomLogTimer);
    if (roomOverlay && roomOverlay.classList.contains('open')) {
      AudioEngine.drawerClose();
    }
    if (roomOverlay) roomOverlay.classList.remove('open');
  }

  document.querySelectorAll('[data-room-jump]').forEach((el) => {
    el.addEventListener('click', (e) => {
      e.preventDefault();
      openRoomDrawer(Number(el.dataset.roomJump || 0));
    });
    el.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openRoomDrawer(Number(el.dataset.roomJump || 0));
      }
    });
  });

  if (closeRoomBtn) closeRoomBtn.addEventListener('click', closeRoomDrawer);
  if (roomLaunchTerm) {
    roomLaunchTerm.addEventListener('click', () => {
      closeRoomDrawer();
      openTerminal();
    });
  }

  /* =========================================================================
     8. ANONYMOUS_OS v2.0 GLASSMORPHISM TERMINAL
     ========================================================================= */
  const cyberTerminal = document.getElementById('cyber-terminal');
  const terminalHeader = document.getElementById('terminal-header');
  const terminalOutput = document.getElementById('terminal-output');
  const terminalForm = document.getElementById('terminal-form');
  const terminalInput = document.getElementById('terminal-input');
  const badgeBoot2Kali = document.getElementById('badge-boot2kali');
  const termCloseBtn = document.getElementById('term-close-btn');
  const termMinBtn = document.getElementById('term-min-btn');
  const termMaxBtn = document.getElementById('term-max-btn');

  let termBooted = false;
  const cmdHistory = [];
  let historyIdx = -1;
  const COMMAND_NAMES = [
    'help', 'whoami', 'boot2kali', 'sectors', 'agents', 'ls', 'ping',
    'decrypt', 'hack', 'matrix', 'glitch', 'nuke', 'audio', 'replay', 'clear', 'exit'
  ];

  if (localStorage.getItem('badge_boot2kali') === 'true' && badgeBoot2Kali) {
    badgeBoot2Kali.classList.add('unlocked');
  }

  function printTermLine(text, cls = '') {
    if (!terminalOutput) return;
    const div = document.createElement('div');
    div.className = `term-line ${cls}`.trim();
    div.textContent = text;
    terminalOutput.appendChild(div);
    terminalOutput.scrollTop = terminalOutput.scrollHeight;
  }

  function bootTerminalOnce() {
    if (termBooted) return;
    termBooted = true;
    const bootLines = [
      ['Anonymous Terminal — SDMCET Cybersecurity Club', 'term-line--sys'],
      ['Type "help" for available commands or "boot2kali" to unlock the badge.', '']
    ];
    bootLines.forEach(([msg, cls], idx) => {
      setTimeout(() => printTermLine(msg, cls), idx * 120);
    });
  }

  function openTerminal() {
    if (!cyberTerminal) return;
    cyberTerminal.classList.add('open');
    cyberTerminal.classList.remove('minimized');
    bootTerminalOnce();
    setTimeout(() => terminalInput && terminalInput.focus(), 40);
    AudioEngine.drawerOpen();
  }

  function closeTerminal() {
    if (cyberTerminal && cyberTerminal.classList.contains('open')) {
      AudioEngine.drawerClose();
    }
    if (cyberTerminal) cyberTerminal.classList.remove('open');
  }

  if (terminalToggleBtn) {
    terminalToggleBtn.addEventListener('click', () => {
      if (cyberTerminal.classList.contains('open')) closeTerminal();
      else openTerminal();
    });
  }

  const openCliCta = document.getElementById('open-cli-cta');
  const footerCliLink = document.getElementById('footer-cli-link');
  const footerBackToTop = document.getElementById('footer-back-to-top');
  if (openCliCta) openCliCta.addEventListener('click', openTerminal);
  if (footerCliLink) {
    footerCliLink.addEventListener('click', (e) => {
      e.preventDefault();
      openTerminal();
    });
  }
  if (footerBackToTop) {
    footerBackToTop.addEventListener('click', () => {
      scrollToHeroAct(0);
    });
  }

  if (termCloseBtn) {
    termCloseBtn.addEventListener('click', () => {
      termBooted = false;
      if (terminalOutput) terminalOutput.innerHTML = '';
      closeTerminal();
    });
  }

  if (termMinBtn) {
    termMinBtn.addEventListener('click', () => cyberTerminal.classList.toggle('minimized'));
  }

  if (termMaxBtn) {
    termMaxBtn.addEventListener('click', () => cyberTerminal.classList.toggle('maximized'));
  }

  // Draggable Terminal Window
  if (terminalHeader && cyberTerminal) {
    let dragging = false;
    let dragOffsetX = 0;
    let dragOffsetY = 0;

    terminalHeader.addEventListener('mousedown', (e) => {
      if (e.target.closest('button') || cyberTerminal.classList.contains('maximized')) return;
      dragging = true;
      const rect = cyberTerminal.getBoundingClientRect();
      dragOffsetX = e.clientX - rect.left;
      dragOffsetY = e.clientY - rect.top;
    });

    window.addEventListener('mousemove', (e) => {
      if (!dragging) return;
      const nx = Math.min(Math.max(8, e.clientX - dragOffsetX), window.innerWidth - cyberTerminal.offsetWidth - 8);
      const ny = Math.min(Math.max(66, e.clientY - dragOffsetY), window.innerHeight - 44);
      cyberTerminal.style.left = `${nx}px`;
      cyberTerminal.style.top = `${ny}px`;
      cyberTerminal.style.right = 'auto';
      cyberTerminal.style.bottom = 'auto';
    });

    window.addEventListener('mouseup', () => { dragging = false; });
  }

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeRoomDrawer();
      closeTerminal();
    }
    if (e.ctrlKey && e.key === '`') {
      e.preventDefault();
      if (cyberTerminal.classList.contains('open')) closeTerminal();
      else openTerminal();
    }
  });

  function executeCommand(raw) {
    const trimmed = raw.trim();
    if (!trimmed) return;
    cmdHistory.unshift(trimmed);
    if (cmdHistory.length > 50) cmdHistory.pop();
    historyIdx = -1;
    printTermLine(`guest@anon:~$ ${trimmed}`, 'term-line--accent');

    const parts = trimmed.split(/\s+/);
    const cmd = parts[0].toLowerCase();
    const arg = parts.slice(1).join(' ');

    switch (cmd) {
      case 'help':
        printTermLine('COMMANDS: help, whoami, boot2kali, sectors, agents, ls, ping [host], decrypt, hack [target], matrix, glitch, nuke, audio, replay, clear, exit', 'term-line--sys');
        break;
      case 'whoami': {
        const hasBadge = localStorage.getItem('badge_boot2kali') === 'true';
        if (hasBadge) {
          printTermLine('Member: Verified Boot2Kali attendee', 'term-line--sys');
        } else {
          printTermLine('Guest at SDMCET (run "boot2kali" to unlock attendee badge)', 'term-line--warn');
        }
        break;
      }
      case 'boot2kali':
        localStorage.setItem('badge_boot2kali', 'true');
        if (badgeBoot2Kali) badgeBoot2Kali.classList.add('unlocked');
        printTermLine('Boot2Kali badge unlocked and pinned to header.', 'term-line--sys');
        AudioEngine.playTone(720, 0.2, 'triangle', 0.05);
        break;
      case 'sectors':
      case 'tracks':
        printTermLine('Offensive Security | OSINT & Recon | CTF & Cryptography | Forensics & NetSec', 'term-line--sys');
        break;
      case 'agents':
      case 'team':
        printTermLine('Opening team directory (agents.html)...', 'term-line--sys');
        setTimeout(() => { window.location.href = 'agents.html'; }, 400);
        break;
      case 'ls':
      case 'dir':
        printTermLine('index.html   agents.html   directives.md   capabilities.json   secret.txt');
        break;
      case 'ping': {
        const host = arg || 'localhost';
        printTermLine(`PING ${host}: 32 data bytes`);
        for (let seq = 1; seq <= 3; seq++) {
          setTimeout(async () => {
            if (host === 'localhost' || host === '127.0.0.1') {
              const ms = (1.1 + Math.random() * 2.8).toFixed(2);
              printTermLine(`Reply from ${host}: seq=${seq} ttl=64 time=${ms} ms`, 'term-line--sys');
            } else {
              const t0 = performance.now();
              try {
                const url = /^https?:\/\//i.test(host) ? host : `https://${host}`;
                await fetch(`${url}?_cb=${Date.now()}`, { mode: 'no-cors', cache: 'no-store' });
                const ms = Math.max(1, Math.round(performance.now() - t0));
                printTermLine(`Reply from ${host}: seq=${seq} ttl=54 time=${ms} ms`, 'term-line--sys');
              } catch (_) {
                printTermLine(`Request timed out for ${host}.`, 'term-line--err');
              }
            }
          }, seq * 220);
        }
        break;
      }
      case 'decrypt': {
        let step = 0;
        const dTimer = setInterval(() => {
          step++;
          const randHash = Array.from({ length: 24 }, () => CIPHER_GLYPHS[Math.floor(Math.random() * CIPHER_GLYPHS.length)]).join('');
          if (step < 8) {
            printTermLine(`[DECRYPTING] ${randHash}`);
          } else {
            clearInterval(dTimer);
            printTermLine('Decrypted: Breaking systems to secure them — SDMCET', 'term-line--sys');
          }
        }, 85);
        break;
      }
      case 'hack': {
        const target = arg || 'mainframe';
        printTermLine(`[INIT] Running exploit chain against ${target}...`, 'term-line--warn');
        setTimeout(() => {
          printTermLine('[####################] 100% — Access Granted.', 'term-line--sys');
        }, 620);
        break;
      }
      case 'matrix':
        document.body.classList.toggle('matrix-mode');
        printTermLine(`Matrix overlay ${document.body.classList.contains('matrix-mode') ? 'ENABLED' : 'DISABLED'}.`, 'term-line--sys');
        break;
      case 'glitch':
        document.body.classList.add('global-glitch');
        AudioEngine.playTone(55, 0.6, 'sawtooth', 0.05);
        printTermLine('[WARN] Reality desync detected...', 'term-line--err');
        setTimeout(() => document.body.classList.remove('global-glitch'), 1500);
        break;
      case 'nuke':
      case 'destruct':
        document.body.classList.add('nuke-alert');
        AudioEngine.playTone(120, 1.4, 'sawtooth', 0.05, 760);
        printTermLine('[CRITICAL] SELF-DESTRUCT ARMED — ABORTING IN 2.4s...', 'term-line--err');
        setTimeout(() => {
          document.body.classList.remove('nuke-alert');
          printTermLine('Sequence aborted.', 'term-line--sys');
        }, 2400);
        break;
      case 'audio':
        if (audioToggleBtn) audioToggleBtn.click();
        printTermLine(`Audio synthesizer ${AudioEngine.enabled ? 'ONLINE' : 'MUTED'}.`);
        break;
      case 'replay':
        closeTerminal();
        window.scrollTo({ top: 0, behavior: 'instant' });
        startIntroSequence();
        break;
      case 'clear':
        if (terminalOutput) terminalOutput.innerHTML = '';
        break;
      case 'exit':
      case 'close':
      case 'quit':
        closeTerminal();
        break;
      default:
        printTermLine(`Command not found: ${cmd}. Type 'help' for valid commands.`, 'term-line--err');
    }
  }

  if (terminalForm && terminalInput) {
    terminalForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const val = terminalInput.value;
      terminalInput.value = '';
      executeCommand(val);
    });

    terminalInput.addEventListener('keydown', (e) => {
      if (e.key === 'Tab') {
        e.preventDefault();
        const val = terminalInput.value.toLowerCase();
        if (!val) return;
        const matches = COMMAND_NAMES.filter(c => c.startsWith(val));
        if (matches.length === 1) terminalInput.value = `${matches[0]} `;
        else if (matches.length > 1) printTermLine(matches.join('  '), 'term-line--accent');
      } else if (e.key === 'ArrowUp' && cmdHistory.length) {
        e.preventDefault();
        historyIdx = Math.min(cmdHistory.length - 1, historyIdx + 1);
        terminalInput.value = cmdHistory[historyIdx];
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        historyIdx = Math.max(-1, historyIdx - 1);
        terminalInput.value = historyIdx === -1 ? '' : cmdHistory[historyIdx];
      }
    });
  }

  /* =========================================================================
     9. BOOT SEQUENCE LAUNCH & HASH DEEP-LINK SUPPORT
     ========================================================================= */
  const HASH_TO_ACT = {
    '#identity': 0,
    '#directive': 1,
    '#capabilities': 2,
    '#handshake': 3
  };
  const requestedHash = (window.location.hash || '').toLowerCase();

  if (prefersReduced || requestedHash in HASH_TO_ACT || window.__anonWarpEntering) {
    completeIntroHandoff();
    if (requestedHash in HASH_TO_ACT) {
      requestAnimationFrame(() => scrollToHeroAct(HASH_TO_ACT[requestedHash]));
    }
  } else {
    startIntroSequence();
  }
})();
