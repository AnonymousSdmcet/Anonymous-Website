/* ==========================================================================
   ANONYMOUS — Team Directory at SDMCET
   ========================================================================== */

(function () {
  'use strict';

  const hasGSAP = typeof window.gsap !== 'undefined';
  const prefersReduced = Boolean(
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );

  /* =========================================================================
     1. TACTILE WEB AUDIO FEEDBACK (DELEGATED TO AnonSound)
     ========================================================================= */
  const AudioFX = window.AnonSound || {
    ctx: null,
    enabled: localStorage.getItem('anon_sound_enabled') !== 'false',
    init() {},
    tick() {},
    cardStep() {},
    cardHover() {},
    drawerOpen() {},
    drawerClose() {},
    keyClick() {},
    onScroll() {},
    setEnabled(v) {
      this.enabled = Boolean(v);
      localStorage.setItem('anon_sound_enabled', String(this.enabled));
    },
    bindGlobalInteractions() {}
  };
  if (typeof AudioFX.bindGlobalInteractions === 'function') {
    AudioFX.bindGlobalInteractions();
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

  /* =========================================================================
     2. POINTER TRACKING (for 3D card tilt)
     ========================================================================= */
  const pointer = {
    x: (window.innerWidth || 1280) * 0.5,
    y: (window.innerHeight || 800) * 0.5
  };

  /* =========================================================================
     3. SDMCET TEAM MEMBERS
     ========================================================================= */
  const AGENTS = [
    {
      id: 'akshil',
      code: 'Lead',
      name: 'Akshil Patel',
      role: 'Lead',
      division: 'Offensive Strategy',
      academic: '3rd Yr CSE',
      clearance: 'Club Lead',
      photo: 'Akshi.jpeg',
      headTop: 0.1653,
      reportsTo: null,
      accent: '#f43f5e',
      palette: ['#f43f5e', '#e11d48', '#3b82f6', '#fda4af'],
      bio: 'Club Lead of Anonymous at SDMCET. Directs offensive security research, campus-wide CTF competitions, and red-team workshops across all tracks.',
      telemetry: 'Focus: Offensive security, CTF architecture, and red-team labs'
    },
    {
      id: 'rajkishori',
      code: 'Core Team',
      name: 'Rajkishori',
      role: 'Operations',
      division: 'Club Operations',
      academic: '4th Yr CSE',
      clearance: 'Core Member',
      photo: 'rajkishori.jpeg',
      headTop: 0.1195,
      reportsTo: 'akshil',
      accent: '#3b82f6',
      palette: ['#3b82f6', '#1d4ed8', '#6366f1', '#93c5fd'],
      bio: 'Oversees club coordination, event planning, and cybersecurity initiatives across departments at SDMCET.',
      telemetry: 'Focus: Event coordination, workshops, and club governance'
    },
    {
      id: 'chaitanya',
      code: 'Core Team',
      name: 'Chaitanya Bharadwaj',
      role: 'Operations',
      division: 'Network Defense',
      academic: '3rd Yr CSE',
      clearance: 'Core Member',
      photo: 'chaitanya.jpeg',
      headTop: 0.1832,
      reportsTo: 'akshil',
      accent: '#3b82f6',
      palette: ['#2563eb', '#0284c7', '#1e40af', '#7dd3fc'],
      bio: 'Designs network defense topologies, intrusion detection labs, and packet-analysis workshops for SDMCET members.',
      telemetry: 'Focus: Network defense, intrusion detection, and Suricata labs'
    },
    {
      id: 'sumedh',
      code: 'Core Team',
      name: 'Sumedh Ambedkar',
      role: 'Operations',
      division: 'Applied Cryptography',
      academic: '3rd Yr CSE',
      clearance: 'Core Member',
      photo: 'Sumedh.jpeg',
      headTop: 0.1802,
      reportsTo: 'akshil',
      accent: '#3b82f6',
      palette: ['#3b82f6', '#4f46e5', '#0ea5e9', '#a5b4fc'],
      bio: 'Designs asymmetric cipher challenges, protocol labs, and cryptographic reverse-engineering problems for club CTFs.',
      telemetry: 'Focus: Cryptography, protocol analysis, and CTF challenge design'
    },
    {
      id: 'praveen',
      code: 'Core Team',
      name: 'Praveen',
      role: 'Operations',
      division: 'Digital Forensics',
      academic: '3rd Yr CSE',
      clearance: 'Core Member',
      photo: 'praveen.jpeg',
      headTop: 0.0647,
      reportsTo: 'akshil',
      accent: '#3b82f6',
      palette: ['#1d4ed8', '#0891b2', '#3b82f6', '#67e8f9'],
      bio: 'Specializes in memory forensics, disk artifact recovery, and incident timeline reconstruction during blue-team drills.',
      telemetry: 'Focus: Memory forensics, disk analysis, and incident response'
    },
    {
      id: 'pragati',
      code: 'Core Team',
      name: 'Pragati',
      role: 'Operations',
      division: 'Security Awareness & OSINT',
      academic: '3rd Yr CSE',
      clearance: 'Core Member',
      photo: 'pragati.jpeg',
      headTop: 0.0622,
      reportsTo: 'akshil',
      accent: '#3b82f6',
      palette: ['#3b82f6', '#7c3aed', '#2563eb', '#c4b5fd'],
      bio: 'Leads open-source intelligence tracks, campus cyber-hygiene campaigns, and investigative OSINT manhunt events.',
      telemetry: 'Focus: Open-source intelligence, digital footprinting, and awareness'
    },
    {
      id: 'divyansh',
      code: 'Core Team',
      name: 'Divyansh',
      role: 'Operations',
      division: 'Cloud & Infrastructure',
      academic: '3rd Yr CSE',
      clearance: 'Core Member',
      photo: 'divyansh.jpeg',
      headTop: 0.0579,
      reportsTo: 'akshil',
      accent: '#3b82f6',
      palette: ['#0284c7', '#3b82f6', '#1e3a8a', '#bae6fd'],
      bio: 'Manages containerized CTF deployments, isolated challenge networks, and cloud security across club infrastructure.',
      telemetry: 'Focus: Container security, CTF hosting, and cloud hardening'
    },
    {
      id: 'satwick',
      code: 'Core Team',
      name: 'Satwick Chincholi',
      role: 'Operations',
      division: 'Web Application Security',
      academic: '3rd Yr CSE',
      clearance: 'Core Member',
      photo: 'satwick.jpeg',
      headTop: 0.0699,
      reportsTo: 'akshil',
      accent: '#3b82f6',
      palette: ['#2563eb', '#4f46e5', '#06b6d4', '#93c5fd'],
      bio: 'Audits modern web stacks for authentication bypasses, injection flaws, and logic bugs while building web exploitation labs.',
      telemetry: 'Focus: Web exploitation, OWASP Top 10, and full-stack security'
    },
    {
      id: 'shree',
      code: 'Core Team',
      name: 'Shree Kalburgi',
      role: 'Operations',
      division: 'Systems & Kernel Security',
      academic: '3rd Yr CSE',
      clearance: 'Core Member',
      photo: 'shree.jpeg',
      headTop: 0.0785,
      reportsTo: 'akshil',
      accent: '#3b82f6',
      palette: ['#1e40af', '#3b82f6', '#0f766e', '#99f6e4'],
      bio: 'Focuses on Linux internals, privilege escalation, syscall auditing, and Boot2Kali system hardening workshops.',
      telemetry: 'Focus: Linux internals, privilege escalation, and Boot2Kali'
    },
    {
      id: 'swapnil',
      code: 'Core Team',
      name: 'Swapnil Ganji',
      role: 'Operations',
      division: 'Exploit Development',
      academic: '3rd Yr CSE',
      clearance: 'Core Member',
      photo: 'swapnil.jpeg',
      headTop: 0.0870,
      reportsTo: 'akshil',
      accent: '#3b82f6',
      palette: ['#3b82f6', '#6366f1', '#1d4ed8', '#a5b4fc'],
      bio: 'Researches binary exploitation, memory corruption, and reverse engineering for advanced security sessions.',
      telemetry: 'Focus: Binary exploitation, reverse engineering, and pwn labs'
    },
    {
      id: 'harshit',
      code: 'New Member',
      name: 'Harshit Jadhav',
      role: 'Recruit',
      division: 'Recon & Enumeration',
      academic: '2nd Yr ECE',
      clearance: 'Member',
      photo: 'harshit.jpeg',
      headTop: 0.0822,
      reportsTo: 'akshil',
      accent: '#06b6d4',
      palette: ['#06b6d4', '#0891b2', '#3b82f6', '#a5f3fc'],
      bio: 'Member focusing on active enumeration, hardware-interface recon, and CTF challenge solving.',
      telemetry: 'Focus: Recon, hardware basics, and CTF practice'
    },
    {
      id: 'kartik',
      code: 'New Member',
      name: 'Kartik',
      role: 'Recruit',
      division: 'Network Defense',
      academic: '2nd Yr CSE',
      clearance: 'Member',
      photo: 'kartik.jpeg',
      headTop: 0.0903,
      reportsTo: 'chaitanya',
      accent: '#06b6d4',
      palette: ['#0891b2', '#0284c7', '#06b6d4', '#bae6fd'],
      bio: 'Member in the Network Defense track, assisting with traffic monitoring, firewall labs, and club events.',
      telemetry: 'Focus: Traffic analysis, firewall rules, and defensive labs'
    }
  ];

  /* =========================================================================
     4. PROCEDURAL FLUID-MARBLE FALLBACK ARTWORK GENERATOR
     ========================================================================= */
  function renderFluidArt(canvas, agent, seedOffset = 0) {
    if (!canvas) return;
    const w = 320;
    const h = 440;
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let seed = seedOffset + 1337;
    for (let i = 0; i < agent.id.length; i++) {
      seed = (seed * 31 + agent.id.charCodeAt(i)) >>> 0;
    }
    function rand() {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    }

    const [c1, c2, c3, c4] = agent.palette;

    ctx.fillStyle = '#040508';
    ctx.fillRect(0, 0, w, h);

    for (let b = 0; b < 10; b++) {
      const bx = rand() * w;
      const by = rand() * h;
      const br = 90 + rand() * 160;
      const grad = ctx.createRadialGradient(bx, by, 4, bx, by, br);
      const col = [c1, c2, c3, c4][b % 4];
      grad.addColorStop(0, col);
      grad.addColorStop(0.52, col + '88');
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.globalCompositeOperation = b % 2 === 0 ? 'screen' : 'lighter';
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(bx, by, br, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.globalCompositeOperation = 'lighter';
    for (let s = 0; s < 14; s++) {
      ctx.beginPath();
      let px = rand() * w;
      let py = rand() * h;
      ctx.moveTo(px, py);
      const freqA = 0.014 + rand() * 0.01;
      const freqB = 0.014 + rand() * 0.01;
      for (let k = 0; k < 18; k++) {
        const angle = Math.sin(px * freqA + s * 0.7) * 2.6 + Math.cos(py * freqB - s * 0.4) * 2.4;
        px += Math.cos(angle) * 15;
        py += Math.sin(angle) * 15;
        ctx.lineTo(px, py);
      }
      ctx.strokeStyle = s % 3 === 0 ? c4 : s % 2 === 0 ? c2 : '#ffffff';
      ctx.globalAlpha = s % 4 === 0 ? 0.28 : 0.14 + rand() * 0.14;
      ctx.lineWidth = s % 4 === 0 ? 0.9 : 1.5 + rand() * 2.8;
      ctx.stroke();
    }

    ctx.globalAlpha = 0.48;
    for (let d = 0; d < 60; d++) {
      ctx.fillStyle = d % 3 === 0 ? '#ffffff' : c4;
      const r = 0.6 + rand() * 1.7;
      ctx.beginPath();
      ctx.arc(rand() * w, rand() * h, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
  }

  /* =========================================================================
     5. GSAP-POWERED 3D PERSPECTIVE CURVED CAROUSEL ENGINE
     ========================================================================= */
  const trackEl = document.getElementById('carousel-3d-track');
  const stageEl = document.getElementById('carousel-stage');
  const scrubDotsEl = document.getElementById('roster-scrub-dots');
  const readoutEl = document.getElementById('active-agent-readout');
  const gridToolbar = document.getElementById('grid-toolbar');
  const gridSearchInput = document.getElementById('grid-search-input');
  const gridMatchCount = document.getElementById('grid-match-count');
  const gridSection = document.getElementById('roster-grid-section');
  const controlsBar = document.getElementById('carousel-controls');
  const toggleMatrixBtn = document.getElementById('toggle-matrix-btn');
  const filterButtons = Array.from(document.querySelectorAll('[data-role-filter]'));

  let filteredAgents = [...AGENTS];
  let targetIndex = 0;
  const carouselState = { index: 0 };
  let cardNodes = [];
  let scrubDotNodes = [];
  let lastNormIdx = -1;
  let isMatrixMode = false;
  let activeDossierAgentId = 'akshil';
  let cachedViewportWidth = Math.max(320, window.innerWidth || 1280);

  const PHOTO_SEARCH_DIRS = ['Photos/', '', 'assets/', 'images/', 'agents/', 'photos/'];
  const runtimePhotoOverrides = {};

  function attachSmartAgentPhoto(imgEl, agent, fallbackCanvas, seedOffset, onAllFailed) {
    const overrideUrl = runtimePhotoOverrides[agent.id];
    if (overrideUrl) {
      imgEl.onerror = null;
      imgEl.src = overrideUrl;
      imgEl.style.display = 'block';
      return;
    }
    if (!agent.photo) {
      imgEl.style.display = 'none';
      if (fallbackCanvas) renderFluidArt(fallbackCanvas, agent, seedOffset);
      if (onAllFailed) onAllFailed();
      return;
    }
    let attemptIdx = 0;
    imgEl.onerror = function () {
      attemptIdx += 1;
      if (attemptIdx < PHOTO_SEARCH_DIRS.length) {
        imgEl.src = PHOTO_SEARCH_DIRS[attemptIdx] + agent.photo;
      } else {
        imgEl.style.display = 'none';
        if (fallbackCanvas) renderFluidArt(fallbackCanvas, agent, seedOffset);
        if (onAllFailed) onAllFailed();
      }
    };
    imgEl.src = PHOTO_SEARCH_DIRS[0] + agent.photo;
    imgEl.style.display = 'block';
  }

  function attachAgentCutout(cutoutEl, agent, cutoutStage, fallbackCanvas, seedOffset) {
    if (!agent.photo || runtimePhotoOverrides[agent.id]) {
      cutoutStage.style.clipPath = 'inset(0px round 22px)';
      attachSmartAgentPhoto(cutoutEl, agent, fallbackCanvas, seedOffset);
      return;
    }
    const pngName = agent.photo.replace(/\.[^.]+$/, '.png');
    cutoutEl.onerror = function () {
      cutoutEl.onerror = null;
      cutoutStage.style.clipPath = 'inset(0px round 22px)';
      attachSmartAgentPhoto(cutoutEl, agent, fallbackCanvas, seedOffset);
    };
    cutoutEl.src = 'Photos/cutouts/' + pngName;
    cutoutEl.style.display = 'block';
  }

  function bindUploadedPhotos(fileList) {
    if (!fileList || !fileList.length) return 0;
    let matched = 0;
    Array.from(fileList).forEach((file) => {
      const base = file.name.toLowerCase().replace(/\.[^.]+$/, '');
      const agent = AGENTS.find((a) => {
        const expectedBase = a.photo ? a.photo.toLowerCase().replace(/\.[^.]+$/, '') : '';
        const firstName = a.name.toLowerCase().split(/\s+/)[0];
        return (
          (expectedBase && base.includes(expectedBase)) ||
          base.includes(a.id.toLowerCase()) ||
          base.includes(firstName)
        );
      });
      if (agent) {
        if (runtimePhotoOverrides[agent.id]) {
          URL.revokeObjectURL(runtimePhotoOverrides[agent.id]);
        }
        runtimePhotoOverrides[agent.id] = URL.createObjectURL(file);
        matched += 1;
      }
    });
    if (matched > 0) {
      buildCarouselCards();
      const openAgent = AGENTS.find((a) => a.id === activeDossierAgentId);
      if (openAgent && dossierDrawer && dossierDrawer.classList.contains('open')) {
        openDossier(openAgent);
      }
      AudioFX.tick(680);
    }
    return matched;
  }

  function wrapOffset(index, center, total) {
    if (total <= 0) return 0;
    let diff = (index - center) % total;
    if (diff > total / 2) diff -= total;
    if (diff < -total / 2) diff += total;
    return diff;
  }

  function layoutCarousel() {
    const total = cardNodes.length;
    if (total === 0) return;

    const vw = cachedViewportWidth;
    const spacingX = vw < 640 ? 210 : Math.min(310, vw * 0.232);
    const depthStep = vw < 640 ? 108 : 142;
    const angleStep = vw < 640 ? 15 : 20;

    for (let i = 0; i < total; i++) {
      const item = cardNodes[i];
      const offset = wrapOffset(i, carouselState.index, total);
      const absOff = Math.abs(offset);
      const isCenterCard = absOff < 0.35;

      // Skip heavy math/DOM updates for far-offscreen cards
      if (absOff > 3.1) {
        if (item.visible) {
          item.el.style.opacity = '0';
          item.el.style.pointerEvents = 'none';
          item.el.style.transform = 'translate3d(0, 0, -600px) scale(0.65)';
          item.el.classList.remove('is-center');
          item.visible = false;
        }
        continue;
      }
      item.visible = true;

      const tiltX = isCenterCard ? item.tiltX : 0;
      const tiltY = isCenterCard ? item.tiltY : 0;

      const tx = offset * spacingX - Math.sign(offset) * Math.pow(absOff, 1.45) * 16;
      const tz = -Math.pow(absOff, 1.35) * depthStep;
      const ry = -offset * angleStep + tiltY;
      const scale = Math.max(0.72, 1 - absOff * 0.085);
      const opacity = Math.max(0, 1 - Math.pow(absOff / 2.85, 1.65));

      // GPU-composited scrim opacity replaces expensive CSS filter on 3D cards
      const scrimOpacity = isCenterCard ? 0 : Math.min(0.68, absOff * 0.24);
      const nextZ = 50 - Math.round(absOff * 10);

      item.el.style.transform = `translate3d(${tx.toFixed(1)}px, 0px, ${tz.toFixed(1)}px) rotateX(${tiltX.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) scale(${scale.toFixed(3)})`;
      item.el.style.opacity = opacity.toFixed(3);
      item.scrim.style.opacity = scrimOpacity.toFixed(3);

      if (item.lastZ !== nextZ) {
        item.el.style.zIndex = String(nextZ);
        item.lastZ = nextZ;
      }

      const canClick = absOff < 2.45;
      if (item.lastPointer !== canClick) {
        item.el.style.pointerEvents = canClick ? 'auto' : 'none';
        item.lastPointer = canClick;
      }

      if (item.isCenter !== isCenterCard) {
        item.el.classList.toggle('is-center', isCenterCard);
        item.isCenter = isCenterCard;
      }
    }

    const normIdx = ((Math.round(carouselState.index) % total) + total) % total;
    if (normIdx !== lastNormIdx) {
      const prevNorm = lastNormIdx;
      lastNormIdx = normIdx;
      if (prevNorm !== -1) {
        const stepDir = (normIdx - prevNorm + total) % total <= total / 2 ? 1 : -1;
        AudioFX.cardStep(stepDir);
      }
      if (readoutEl) {
        const active = filteredAgents[normIdx];
        if (active) {
          readoutEl.textContent = `${active.name} · ${normIdx + 1} / ${total}`;
        }
      }
      for (let d = 0; d < scrubDotNodes.length; d++) {
        scrubDotNodes[d].classList.toggle('active', d === normIdx);
      }
    }
  }

  function animateToIndex(nextTarget, duration = 0.72) {
    targetIndex = nextTarget;
    if (hasGSAP && !prefersReduced) {
      window.gsap.to(carouselState, {
        index: targetIndex,
        duration,
        ease: 'power3.out',
        overwrite: 'auto',
        onUpdate: layoutCarousel
      });
    } else {
      carouselState.index = targetIndex;
      layoutCarousel();
    }
  }

  function buildCarouselCards() {
    if (!trackEl) return;
    trackEl.innerHTML = '';
    cardNodes = [];
    lastNormIdx = -1;

    if (scrubDotsEl) {
      scrubDotsEl.innerHTML = '';
      scrubDotNodes = [];
    }

    filteredAgents.forEach((agent, idx) => {
      const card = document.createElement('article');
      card.className = 'agent-arc-card';
      card.style.setProperty('--card-accent', agent.accent);
      const portraitShift = (0.056 - 1.26 * (agent.headTop || 0.1)) * 100;
      card.style.setProperty('--portrait-y', `${portraitShift.toFixed(2)}%`);
      card.setAttribute('role', 'button');
      card.setAttribute('tabindex', '0');
      card.setAttribute('aria-label', `${agent.name} — ${agent.role}, ${agent.division}`);

      const frame = document.createElement('div');
      frame.className = 'card-frame';

      const canvas = document.createElement('canvas');
      canvas.className = 'card-art-canvas';

      frame.appendChild(canvas);

      const cutoutStage = document.createElement('div');
      cutoutStage.className = 'card-cutout-stage';

      const cutoutImg = document.createElement('img');
      cutoutImg.className = 'card-agent-cutout';
      cutoutImg.alt = agent.name;
      cutoutImg.decoding = 'async';
      attachAgentCutout(cutoutImg, agent, cutoutStage, canvas, idx * 17);
      cutoutStage.appendChild(cutoutImg);

      const overlay = document.createElement('div');
      overlay.className = 'card-overlay-clipped';

      const vignette = document.createElement('div');
      vignette.className = 'card-vignette';

      const scrim = document.createElement('div');
      scrim.className = 'card-depth-scrim';

      const sheen = document.createElement('div');
      sheen.className = 'card-specular-sheen';

      overlay.appendChild(vignette);
      overlay.appendChild(scrim);
      overlay.appendChild(sheen);

      const topMeta = document.createElement('div');
      topMeta.className = 'card-top-meta';
      topMeta.innerHTML = `
        <span class="card-role-pill"><span class="card-role-dot"></span>${agent.role}</span>
        <span class="card-index-tag">${String(idx + 1).padStart(2, '0')}</span>
      `;

      const caption = document.createElement('div');
      caption.className = 'card-editorial-caption';
      caption.innerHTML = `
        <h2 class="card-agent-name">${agent.name}</h2>
        <div class="card-agent-branch">${agent.division} &middot; ${agent.academic}</div>
      `;

      card.appendChild(frame);
      card.appendChild(cutoutStage);
      card.appendChild(overlay);
      card.appendChild(topMeta);
      card.appendChild(caption);

      const nodeObj = {
        el: card,
        scrim,
        agent,
        idx,
        tiltX: 0,
        tiltY: 0,
        visible: true,
        lastZ: -1,
        lastPointer: null,
        isCenter: false
      };

      card.addEventListener('mousemove', (e) => {
        if (!nodeObj.isCenter || prefersReduced) return;
        const rect = card.getBoundingClientRect();
        const nx = (e.clientX - rect.left) / Math.max(1, rect.width);
        const ny = (e.clientY - rect.top) / Math.max(1, rect.height);
        card.style.setProperty('--sheen-x', `${(nx * 100).toFixed(1)}%`);
        card.style.setProperty('--sheen-y', `${(ny * 100).toFixed(1)}%`);
        nodeObj.tiltX = (0.5 - ny) * 3;
        nodeObj.tiltY = (nx - 0.5) * 4;
        layoutCarousel();
      });

      card.addEventListener('mouseleave', () => {
        if (nodeObj.tiltX === 0 && nodeObj.tiltY === 0) return;
        if (hasGSAP && !prefersReduced) {
          window.gsap.to(nodeObj, {
            tiltX: 0,
            tiltY: 0,
            duration: 0.4,
            ease: 'power2.out',
            onUpdate: layoutCarousel
          });
        } else {
          nodeObj.tiltX = 0;
          nodeObj.tiltY = 0;
          layoutCarousel();
        }
      });

      card.addEventListener('click', () => {
        const offset = wrapOffset(idx, targetIndex, filteredAgents.length);
        if (Math.abs(offset) < 0.25) {
          openDossier(agent);
        } else {
          animateToIndex(targetIndex + offset);
          AudioFX.tick(480);
        }
      });

      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openDossier(agent);
        }
      });

      trackEl.appendChild(card);
      cardNodes.push(nodeObj);

      if (scrubDotsEl) {
        const dot = document.createElement('button');
        dot.type = 'button';
        dot.className = 'scrub-dot-btn';
        dot.style.setProperty('--dot-accent', agent.accent);
        dot.dataset.agentLabel = agent.name;
        dot.setAttribute('aria-label', `Jump to ${agent.name}`);
        dot.addEventListener('click', () => {
          const offset = wrapOffset(idx, targetIndex, filteredAgents.length);
          animateToIndex(targetIndex + offset);
          AudioFX.tick(510);
        });
        scrubDotsEl.appendChild(dot);
        scrubDotNodes.push(dot);
      }
    });

    layoutCarousel();
    buildMatrixGrid(gridSearchInput ? gridSearchInput.value : '');
  }

  function buildMatrixGrid(searchQuery = '') {
    if (!gridSection) return;
    gridSection.innerHTML = '';
    const q = searchQuery.trim().toLowerCase();
    const visibleList = q
      ? filteredAgents.filter(
          (a) =>
            a.name.toLowerCase().includes(q) ||
            a.division.toLowerCase().includes(q) ||
            a.academic.toLowerCase().includes(q) ||
            a.role.toLowerCase().includes(q)
        )
      : filteredAgents;

    if (gridMatchCount) {
      gridMatchCount.textContent = `Showing ${visibleList.length} members`;
    }

    visibleList.forEach((agent, idx) => {
      const card = document.createElement('article');
      card.className = 'grid-agent-card';
      card.style.setProperty('--card-accent', agent.accent);
      card.setAttribute('role', 'button');
      card.setAttribute('tabindex', '0');

      const canvas = document.createElement('canvas');
      canvas.className = 'card-art-canvas';

      const photoImg = document.createElement('img');
      photoImg.className = 'card-agent-photo';
      photoImg.alt = agent.name;
      photoImg.loading = 'lazy';
      photoImg.decoding = 'async';
      attachSmartAgentPhoto(photoImg, agent, canvas, idx * 17);

      const vignette = document.createElement('div');
      vignette.className = 'card-vignette';

      const topMeta = document.createElement('div');
      topMeta.className = 'card-top-meta';
      topMeta.innerHTML = `
        <span class="card-role-pill"><span class="card-role-dot"></span>${agent.role}</span>
        <span class="card-index-tag">${agent.code}</span>
      `;

      const caption = document.createElement('div');
      caption.className = 'card-editorial-caption';
      caption.innerHTML = `
        <h2 class="card-agent-name">${agent.name}</h2>
        <div class="card-agent-branch">${agent.division} &middot; ${agent.academic}</div>
      `;

      card.appendChild(canvas);
      card.appendChild(photoImg);
      card.appendChild(vignette);
      card.appendChild(topMeta);
      card.appendChild(caption);
      card.addEventListener('click', () => openDossier(agent));
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openDossier(agent);
        }
      });
      gridSection.appendChild(card);
    });
  }

  /* =========================================================================
     6. INTERACTION HANDLERS (BUTTONS, WHEEL, DRAG + FLICK, FILTERS, GRID)
     ========================================================================= */
  const prevBtn = document.getElementById('prev-agent-btn');
  const nextBtn = document.getElementById('next-agent-btn');
  const inspectBtn = document.getElementById('inspect-active-btn');

  if (prevBtn) {
    prevBtn.addEventListener('click', () => {
      animateToIndex(targetIndex - 1);
    });
  }

  if (nextBtn) {
    nextBtn.addEventListener('click', () => {
      animateToIndex(targetIndex + 1);
    });
  }

  if (inspectBtn) {
    inspectBtn.addEventListener('click', () => {
      const total = filteredAgents.length;
      if (!total) return;
      const normIdx = ((Math.round(targetIndex) % total) + total) % total;
      openDossier(filteredAgents[normIdx]);
    });
  }

  // Smooth Wheel Scrubbing
  let wheelLock = 0;
  if (stageEl) {
    stageEl.addEventListener(
      'wheel',
      (e) => {
        if (isMatrixMode) return;
        const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
        if (Math.abs(delta) < 6) return;
        e.preventDefault();
        const now = performance.now();
        if (now - wheelLock < 95) return;
        wheelLock = now;
        animateToIndex(targetIndex + (delta > 0 ? 1 : -1), 0.62);
      },
      { passive: false }
    );

    // Direct Pointer / Touch Swipe Dragging with GSAP Flick Inertia
    let dragStartX = null;
    let dragLastX = 0;
    let dragVelocity = 0;
    let dragStartIndex = 0;

    stageEl.addEventListener('pointerdown', (e) => {
      if (isMatrixMode) return;
      if (hasGSAP) window.gsap.killTweensOf(carouselState);
      dragStartX = e.clientX;
      dragLastX = e.clientX;
      dragVelocity = 0;
      dragStartIndex = carouselState.index;
    });

    window.addEventListener(
      'pointermove',
      (e) => {
        if (dragStartX === null || isMatrixMode) return;
        const dx = e.clientX - dragStartX;
        dragVelocity = e.clientX - dragLastX;
        dragLastX = e.clientX;
        carouselState.index = dragStartIndex - dx / 200;
        targetIndex = carouselState.index;
        layoutCarousel();
      },
      { passive: true }
    );

    window.addEventListener('pointerup', () => {
      if (dragStartX === null) return;
      const flickOffset = Math.max(-2, Math.min(2, -dragVelocity * 0.05));
      const snapped = Math.round(carouselState.index + flickOffset);
      dragStartX = null;
      animateToIndex(snapped, 0.65);
    });
  }

  // Role Filtering
  filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const role = btn.dataset.roleFilter;
      filterButtons.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');

      filteredAgents = role === 'all' ? [...AGENTS] : AGENTS.filter((a) => a.role === role);
      targetIndex = 0;
      carouselState.index = 0;

      buildCarouselCards();

      if (hasGSAP && !prefersReduced && !isMatrixMode) {
        window.gsap.fromTo(
          '.agent-arc-card',
          { scale: 0.92 },
          { scale: 1, duration: 0.45, ease: 'power3.out', onUpdate: layoutCarousel }
        );
      }
      AudioFX.tick(520);
    });
  });

  // Toggle Between 3D Curved Arc & Full 12-Member Grid
  if (toggleMatrixBtn) {
    toggleMatrixBtn.addEventListener('click', () => {
      isMatrixMode = !isMatrixMode;
      toggleMatrixBtn.classList.toggle('active', isMatrixMode);
      toggleMatrixBtn.setAttribute('aria-pressed', String(isMatrixMode));

      if (stageEl) stageEl.style.display = isMatrixMode ? 'none' : 'flex';
      if (scrubDotsEl) scrubDotsEl.style.display = isMatrixMode ? 'none' : 'flex';
      if (controlsBar) controlsBar.style.display = isMatrixMode ? 'none' : 'flex';
      if (gridToolbar) gridToolbar.classList.toggle('visible', isMatrixMode);
      if (gridSection) gridSection.classList.toggle('visible', isMatrixMode);

      if (isMatrixMode) {
        if (hasGSAP && !prefersReduced) {
          window.gsap.fromTo(
            '.grid-agent-card',
            { y: 18, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.42, stagger: 0.028, ease: 'power3.out', clearProps: 'transform' }
          );
        }
        if (gridSearchInput) gridSearchInput.focus();
      } else {
        layoutCarousel();
      }
      AudioFX.tick(580);
    });
  }

  if (gridSearchInput) {
    gridSearchInput.addEventListener('input', () => {
      buildMatrixGrid(gridSearchInput.value);
    });
  }

  /* =========================================================================
     7. SLIDE-OVER AGENT DOSSIER DRAWER & CHAIN OF COMMAND
     ========================================================================= */
  const dossierDrawer = document.getElementById('dossier-drawer');
  const dossierBackdrop = document.getElementById('dossier-backdrop');
  const closeDossierBtn = document.getElementById('close-dossier-btn');
  const dossierCode = document.getElementById('dossier-code');
  const dossierBanner = document.querySelector('.dossier-hero-banner');
  const dossierBannerCanvas = document.getElementById('dossier-banner-canvas');
  const dossierBannerPhoto = document.getElementById('dossier-banner-photo');
  const dossierName = document.getElementById('dossier-name');
  const dossierMetaLine = document.getElementById('dossier-meta-line');
  const dossierBio = document.getElementById('dossier-bio');
  const dossierClearance = document.getElementById('dossier-clearance');
  const dossierFocus = document.getElementById('dossier-focus');
  const dossierPrevBtn = document.getElementById('dossier-prev-btn');
  const dossierNextBtn = document.getElementById('dossier-next-btn');
  const dossierCopyBtn = document.getElementById('dossier-copy-btn');

  function focusAgentById(agentId) {
    let idx = filteredAgents.findIndex((a) => a.id === agentId);
    if (idx === -1) {
      filteredAgents = [...AGENTS];
      buildCarouselCards();
      idx = filteredAgents.findIndex((a) => a.id === agentId);
    }
    if (idx !== -1) {
      animateToIndex(idx);
      openDossier(filteredAgents[idx]);
    }
  }

  window.addEventListener('scroll', () => {
    const docMax = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    AudioFX.onScroll(window.scrollY || 0, docMax);
  }, { passive: true });

  function openDossier(agent) {
    if (!agent || !dossierDrawer) return;
    activeDossierAgentId = agent.id;
    AudioFX.drawerOpen();

    if (dossierCode) {
      dossierCode.textContent = agent.code;
      dossierCode.style.color = agent.accent;
    }
    if (dossierBannerPhoto) {
      if (agent.photo || runtimePhotoOverrides[agent.id]) {
        dossierBannerPhoto.alt = agent.name;
        if (dossierBanner) dossierBanner.classList.add('has-photo');
        attachSmartAgentPhoto(dossierBannerPhoto, agent, dossierBannerCanvas, 99, () => {
          if (dossierBanner) dossierBanner.classList.remove('has-photo');
        });
      } else {
        dossierBannerPhoto.removeAttribute('src');
        dossierBannerPhoto.style.display = 'none';
        if (dossierBanner) dossierBanner.classList.remove('has-photo');
        if (dossierBannerCanvas) renderFluidArt(dossierBannerCanvas, agent, 99);
      }
    }
    if (dossierName) dossierName.textContent = agent.name;
    if (dossierMetaLine) dossierMetaLine.textContent = `${agent.academic} · ${agent.division}`;
    if (dossierBio) dossierBio.textContent = agent.bio;
    if (dossierClearance) dossierClearance.textContent = agent.clearance;
    if (dossierFocus) dossierFocus.textContent = (agent.telemetry || '').replace(/^Focus:\s*/i, '');
    if (dossierCopyBtn) dossierCopyBtn.textContent = 'Copy';

    const wasOpen = dossierDrawer.classList.contains('open');
    dossierDrawer.classList.add('open');
    dossierDrawer.setAttribute('aria-hidden', 'false');
    if (dossierBackdrop) {
      dossierBackdrop.classList.add('open');
      dossierBackdrop.setAttribute('aria-hidden', 'false');
    }

    if (hasGSAP && !prefersReduced) {
      if (!wasOpen) {
        window.gsap.to(dossierBackdrop, { opacity: 1, duration: 0.3, ease: 'power2.out' });
        window.gsap.to(dossierDrawer, { x: '0%', duration: 0.46, ease: 'power3.out' });
      }
      window.gsap.fromTo(
        '.dossier-scroll-content > *',
        { y: 10, opacity: 0.4 },
        { y: 0, opacity: 1, duration: 0.32, stagger: 0.03, ease: 'power2.out', clearProps: 'transform' }
      );
    } else {
      dossierDrawer.style.transform = 'translate3d(0, 0, 0)';
      if (dossierBackdrop) dossierBackdrop.style.opacity = '1';
    }
  }

  function closeDossier() {
    if (!dossierDrawer || !dossierDrawer.classList.contains('open')) return;
    AudioFX.drawerClose();
    if (hasGSAP && !prefersReduced) {
      window.gsap.to(dossierBackdrop, {
        opacity: 0,
        duration: 0.28,
        ease: 'power2.in',
        onComplete: () => {
          if (dossierBackdrop) {
            dossierBackdrop.classList.remove('open');
            dossierBackdrop.setAttribute('aria-hidden', 'true');
          }
        }
      });
      window.gsap.to(dossierDrawer, {
        x: '102%',
        duration: 0.38,
        ease: 'power3.in',
        onComplete: () => {
          dossierDrawer.classList.remove('open');
          dossierDrawer.setAttribute('aria-hidden', 'true');
        }
      });
    } else {
      dossierDrawer.style.transform = 'translate3d(102%, 0, 0)';
      dossierDrawer.classList.remove('open');
      dossierDrawer.setAttribute('aria-hidden', 'true');
      if (dossierBackdrop) {
        dossierBackdrop.style.opacity = '0';
        dossierBackdrop.classList.remove('open');
        dossierBackdrop.setAttribute('aria-hidden', 'true');
      }
    }
  }

  if (closeDossierBtn) closeDossierBtn.addEventListener('click', closeDossier);
  if (dossierBackdrop) dossierBackdrop.addEventListener('click', closeDossier);

  function stepDossierAgent(delta) {
    const idx = AGENTS.findIndex((a) => a.id === activeDossierAgentId);
    const nextIdx = (((idx + delta) % AGENTS.length) + AGENTS.length) % AGENTS.length;
    focusAgentById(AGENTS[nextIdx].id);
  }

  if (dossierPrevBtn) dossierPrevBtn.addEventListener('click', () => stepDossierAgent(-1));
  if (dossierNextBtn) dossierNextBtn.addEventListener('click', () => stepDossierAgent(1));

  if (dossierCopyBtn) {
    dossierCopyBtn.addEventListener('click', () => {
      const current = AGENTS.find((a) => a.id === activeDossierAgentId) || AGENTS[0];
      const payload = `${current.code} | ${current.name} (${current.role} — ${current.division}, SDMCET)`;
      const markCopied = () => {
        dossierCopyBtn.textContent = 'Copied';
        AudioFX.tick(740);
        setTimeout(() => {
          dossierCopyBtn.textContent = 'Copy';
        }, 1400);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(payload).then(markCopied).catch(() => {});
      } else {
        const tempArea = document.createElement('textarea');
        tempArea.value = payload;
        tempArea.style.position = 'fixed';
        tempArea.style.opacity = '0';
        document.body.appendChild(tempArea);
        tempArea.select();
        try {
          document.execCommand('copy');
          markCopied();
        } catch (_) {}
        document.body.removeChild(tempArea);
      }
    });
  }

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeDossier();
      closeTerminal();
    } else if (e.ctrlKey && e.key === '`') {
      e.preventDefault();
      if (cyberTerminal && cyberTerminal.classList.contains('open')) {
        closeTerminal();
      } else {
        openTerminal();
      }
    } else if (
      !isMatrixMode &&
      document.activeElement !== gridSearchInput &&
      document.activeElement !== terminalInput
    ) {
      if (e.key === 'ArrowLeft') {
        animateToIndex(targetIndex - 1);
        AudioFX.tick(390);
      } else if (e.key === 'ArrowRight') {
        animateToIndex(targetIndex + 1);
        AudioFX.tick(450);
      }
    }
  });

  /* =========================================================================
     8. ANONYMOUS_OS v2.0 GLASSMORPHISM TERMINAL (SHARED ACROSS PAGES)
     ========================================================================= */
  const terminalToggleBtn = document.getElementById('terminal-toggle-btn');
  const cyberTerminal = document.getElementById('cyber-terminal');
  const terminalHeader = document.getElementById('terminal-header');
  const terminalOutput = document.getElementById('terminal-output');
  const terminalForm = document.getElementById('terminal-form');
  const terminalInput = document.getElementById('terminal-input');
  const termCloseBtn = document.getElementById('term-close-btn');
  const termMinBtn = document.getElementById('term-min-btn');
  const termMaxBtn = document.getElementById('term-max-btn');
  const badgeBoot2Kali = document.getElementById('badge-boot2kali');
  const CIPHER_GLYPHS = '0123456789ABCDEF#$@%&*<>?/\\[]{}~^';

  if (localStorage.getItem('badge_boot2kali') === 'true' && badgeBoot2Kali) {
    badgeBoot2Kali.classList.add('unlocked');
  }

  let terminalBooted = false;
  const commandHistory = [];
  let historyCursor = -1;
  const AVAILABLE_COMMANDS = [
    'help', 'clear', 'exit', 'reboot', 'date', 'echo', 'ls',
    'roster', 'agents', 'agent', 'inspect', 'whoami', 'boot2kali',
    'ping', 'decrypt', 'audio', 'matrix', 'glitch', 'hq'
  ];

  function appendTermLine(text, variant = '') {
    if (!terminalOutput) return;
    const div = document.createElement('div');
    div.className = 'term-line' + (variant ? ` term-line--${variant}` : '');
    div.textContent = text;
    terminalOutput.appendChild(div);
    terminalOutput.scrollTop = terminalOutput.scrollHeight;
  }

  function runTerminalBiosBoot() {
    if (terminalBooted) return;
    terminalBooted = true;
    const steps = [
      { t: 'Anonymous Terminal — Team Directory', v: 'sys' },
      { t: '12 SDMCET members loaded', v: 'accent' },
      { t: "Type 'member <name>' (e.g. 'member akshil') or 'help' for commands.", v: 'warn' }
    ];
    steps.forEach((s, idx) => {
      setTimeout(() => {
        appendTermLine(s.t, s.v);
        AudioFX.tick(480 + idx * 65);
      }, idx * 120);
    });
  }

  function openTerminal() {
    if (!cyberTerminal) return;
    cyberTerminal.classList.add('open');
    cyberTerminal.classList.remove('minimized');
    runTerminalBiosBoot();
    if (terminalInput) terminalInput.focus();
  }

  function closeTerminal() {
    if (!cyberTerminal) return;
    cyberTerminal.classList.remove('open', 'maximized', 'minimized');
  }

  if (terminalToggleBtn) {
    terminalToggleBtn.addEventListener('click', () => {
      if (cyberTerminal && cyberTerminal.classList.contains('open')) {
        closeTerminal();
      } else {
        openTerminal();
      }
    });
  }

  if (termCloseBtn) {
    termCloseBtn.addEventListener('click', () => {
      terminalBooted = false;
      if (terminalOutput) terminalOutput.innerHTML = '';
      closeTerminal();
    });
  }

  if (termMinBtn) {
    termMinBtn.addEventListener('click', () => {
      if (cyberTerminal) cyberTerminal.classList.toggle('minimized');
    });
  }

  if (termMaxBtn) {
    termMaxBtn.addEventListener('click', () => {
      if (cyberTerminal) {
        cyberTerminal.classList.remove('minimized');
        cyberTerminal.classList.toggle('maximized');
      }
    });
  }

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
      cyberTerminal.style.right = 'auto';
      cyberTerminal.style.bottom = 'auto';
      cyberTerminal.style.left = `${rect.left}px`;
      cyberTerminal.style.top = `${rect.top}px`;
    });

    window.addEventListener(
      'mousemove',
      (e) => {
        if (!dragging) return;
        const maxX = Math.max(0, window.innerWidth - cyberTerminal.offsetWidth);
        const maxY = Math.max(60, window.innerHeight - cyberTerminal.offsetHeight);
        cyberTerminal.style.left = `${Math.min(maxX, Math.max(0, e.clientX - dragOffsetX))}px`;
        cyberTerminal.style.top = `${Math.min(maxY, Math.max(60, e.clientY - dragOffsetY))}px`;
      },
      { passive: true }
    );

    window.addEventListener('mouseup', () => {
      dragging = false;
    });
  }

  function executeTerminalCommand(raw) {
    const trimmed = raw.trim();
    if (!trimmed) return;
    appendTermLine(`guest@anon:~$ ${trimmed}`, 'accent');

    const parts = trimmed.split(/\s+/);
    const cmd = parts[0].toLowerCase();
    const arg = parts.slice(1).join(' ');

    switch (cmd) {
      case 'help':
        appendTermLine(
          'COMMANDS: roster, agent <name>, whoami, boot2kali, ls, ping [host], decrypt, audio, matrix, glitch, hq, date, echo, reboot, clear, exit',
          'sys'
        );
        break;
      case 'clear':
        if (terminalOutput) terminalOutput.innerHTML = '';
        break;
      case 'exit':
      case 'close':
      case 'quit':
        closeTerminal();
        break;
      case 'reboot':
        terminalBooted = false;
        if (terminalOutput) terminalOutput.innerHTML = '';
        runTerminalBiosBoot();
        break;
      case 'date':
      case 'time':
        appendTermLine(new Date().toString());
        break;
      case 'echo':
        appendTermLine(arg || '');
        break;
      case 'ls':
      case 'dir':
        appendTermLine('agents.html   roster_12.json   Photos/   index.html', 'accent');
        break;
      case 'roster':
      case 'agents':
        AGENTS.forEach((a) => {
          appendTermLine(
            `${a.code} | ${a.name.padEnd(20, ' ')} | ${a.role.toUpperCase()} (${a.division})`,
            a.role === 'Lead' ? 'warn' : 'sys'
          );
        });
        break;
      case 'agent':
      case 'member':
      case 'inspect': {
        const q = arg.toLowerCase();
        if (!q) {
          appendTermLine("Usage: member <name> (e.g., 'member akshil', 'member satwick')", 'warn');
          break;
        }
        const match = AGENTS.find(
          (a) =>
            a.id.toLowerCase().includes(q) ||
            a.name.toLowerCase().includes(q) ||
            a.code.toLowerCase().includes(q)
        );
        if (match) {
          appendTermLine(`Opening profile for ${match.name}...`, 'sys');
          focusAgentById(match.id);
        } else {
          appendTermLine(`Member '${arg}' not found.`, 'err');
        }
        break;
      }
      case 'whoami': {
        const hasBadge = localStorage.getItem('badge_boot2kali') === 'true';
        appendTermLine(
          hasBadge
            ? 'Verified Boot2Kali attendee'
            : "Guest at SDMCET (run 'boot2kali' to unlock badge)",
          hasBadge ? 'sys' : 'warn'
        );
        break;
      }
      case 'boot2kali':
        localStorage.setItem('badge_boot2kali', 'true');
        if (badgeBoot2Kali) badgeBoot2Kali.classList.add('unlocked');
        appendTermLine('Boot2Kali badge unlocked and pinned to header.', 'sys');
        AudioFX.tick(720);
        break;
      case 'ping': {
        const host = arg || 'sdmcet.anon.local';
        appendTermLine(`PING ${host}: 56 data bytes`);
        [1, 2, 3].forEach((seq) => {
          setTimeout(() => {
            const ms = (1.1 + Math.random() * 2.4).toFixed(2);
            appendTermLine(`64 bytes from ${host}: icmp_seq=${seq} ttl=64 time=${ms} ms`, 'sys');
          }, seq * 200);
        });
        break;
      }
      case 'decrypt': {
        let stepCount = 0;
        const targetMsg = '12 SDMCET members verified';
        const lineEl = document.createElement('div');
        lineEl.className = 'term-line term-line--warn';
        if (terminalOutput) terminalOutput.appendChild(lineEl);
        const iv = setInterval(() => {
          stepCount += 1;
          if (stepCount >= 16) {
            clearInterval(iv);
            lineEl.className = 'term-line term-line--sys';
            lineEl.textContent = targetMsg;
          } else {
            let scramble = '';
            for (let k = 0; k < targetMsg.length; k++) {
              scramble += CIPHER_GLYPHS[Math.floor(Math.random() * CIPHER_GLYPHS.length)];
            }
            lineEl.textContent = scramble;
          }
        }, 45);
        break;
      }
      case 'audio':
        if (audioToggleBtn) audioToggleBtn.click();
        appendTermLine(`Audio subsystem toggled: ${AudioFX.enabled ? 'ONLINE' : 'MUTED'}`, 'accent');
        break;
      case 'matrix':
        document.body.classList.toggle('matrix-mode');
        appendTermLine('Chromatic overlay toggled.', 'accent');
        break;
      case 'glitch':
        document.body.classList.add('global-glitch');
        AudioFX.tick(180);
        appendTermLine('[!] SIGNAL INTERFERENCE DETECTED', 'err');
        setTimeout(() => document.body.classList.remove('global-glitch'), 1800);
        break;
      case 'hq':
      case 'home':
        appendTermLine('Opening home page...', 'sys');
        setTimeout(() => {
          window.location.href = 'index.html';
        }, 350);
        break;
      default:
        appendTermLine(`Command not found: ${cmd}. Type 'help' for valid commands.`, 'err');
    }
  }

  if (terminalForm && terminalInput) {
    terminalForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const val = terminalInput.value;
      if (val.trim()) {
        commandHistory.unshift(val);
        if (commandHistory.length > 50) commandHistory.pop();
        historyCursor = -1;
      }
      terminalInput.value = '';
      executeTerminalCommand(val);
    });

    terminalInput.addEventListener('keydown', (e) => {
      if (e.key && e.key.length === 1) AudioFX.keyClick();
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        if (historyCursor + 1 < commandHistory.length) {
          historyCursor += 1;
          terminalInput.value = commandHistory[historyCursor];
        }
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        if (historyCursor > 0) {
          historyCursor -= 1;
          terminalInput.value = commandHistory[historyCursor];
        } else {
          historyCursor = -1;
          terminalInput.value = '';
        }
      } else if (e.key === 'Tab') {
        e.preventDefault();
        const current = terminalInput.value.trim().toLowerCase();
        if (!current) return;
        const match = AVAILABLE_COMMANDS.find((c) => c.startsWith(current));
        if (match) terminalInput.value = match;
      }
    });
  }

  // Local Photo Sync & Drag-Drop Override
  const syncPhotosBtn = document.getElementById('sync-photos-btn');
  const photoFileInput = document.getElementById('photo-file-input');

  if (syncPhotosBtn && photoFileInput) {
    syncPhotosBtn.addEventListener('click', () => photoFileInput.click());
    photoFileInput.addEventListener('change', (e) => {
      bindUploadedPhotos(e.target.files);
      photoFileInput.value = '';
    });
  }

  window.addEventListener('dragover', (e) => {
    if (e.dataTransfer && Array.from(e.dataTransfer.types || []).includes('Files')) {
      e.preventDefault();
    }
  });

  window.addEventListener('drop', (e) => {
    if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files.length) {
      e.preventDefault();
      bindUploadedPhotos(e.dataTransfer.files);
    }
  });

  /* =========================================================================
     9. RESIZE & CAROUSEL INIT
     ========================================================================= */
  let sWidth = Math.max(320, window.innerWidth || 1280);

  function handleResize() {
    sWidth = Math.max(320, window.innerWidth || 1280);
    cachedViewportWidth = sWidth;
    layoutCarousel();
  }

  window.addEventListener('resize', handleResize);
  handleResize();
  buildCarouselCards();

  // Smooth GSAP Page Entrance Choreography
  if (hasGSAP && !prefersReduced) {
    const introTl = window.gsap.timeline({ defaults: { ease: 'power3.out' } });
    introTl
      .from('.editorial-headline', { y: 20, opacity: 0, duration: 0.65 })
      .from('.carousel-stage-wrapper', { y: 24, opacity: 0, duration: 0.7 }, '-=0.38')
      .from('.carousel-footer-controls', { y: 12, opacity: 0, duration: 0.45 }, '-=0.35');
  }
})();
