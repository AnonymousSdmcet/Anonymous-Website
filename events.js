/* ==========================================================================
   ANONYMOUS — Events 3D Perspective Depth Corridor (SDMCET Dharwad)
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
    enabled: localStorage.getItem('anon_sound_enabled') !== 'false',
    init() {},
    tick() {},
    cardStep() {},
    drawerOpen() {},
    drawerClose() {},
    keyClick() {},
    playTone() {},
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

  const badgeBoot2Kali = document.getElementById('badge-boot2kali');
  if (localStorage.getItem('badge_boot2kali') === 'true' && badgeBoot2Kali) {
    badgeBoot2Kali.classList.add('unlocked');
  }

  /* =========================================================================
     2. STARFIELD Z-DEPTH IMPULSE SYNCHRONIZATION
     ========================================================================= */
  function syncStarfieldDepth(direction) {
    if (prefersReduced || !direction) return;
    const bg = window.__anonSpaceBg;
    if (bg && typeof bg.nudgeDepth === 'function') {
      bg.nudgeDepth(direction);
    }
  }

  /* =========================================================================
     3. CLUB EVENTS CHRONOLOGY DATA
     ========================================================================= */
  const EVENTS = [
    {
      id: 'boot2kali-3',
      day: '14 Nov',
      year: '2026',
      shortDate: 'Nov 2026',
      shortTitle: 'Boot2Kali 3.0',
      title: 'Boot2Kali 3.0 — Linux & Offensive Basics',
      category: 'Onboarding Workshop',
      venue: 'CSE Block Lab 2 · SDMCET',
      track: 'Systems & Kernel',
      metrics: '90+ students · 12 live sandbox boxes',
      summary:
        'Hands-on Kali Linux onboarding session covering shell fluency, Unix permissions, service enumeration, and first-time privilege escalation inside isolated campus VMs.',
      tags: ['Kali Linux', 'Shell & Netcat', 'PrivEsc Sandbox'],
      accent: '#10b981',
      visualType: 'boot2kali'
    },
    {
      id: 'dhavalagiri-ctf',
      day: '19 Sep',
      year: '2026',
      shortDate: 'Sep 2026',
      shortTitle: 'Dhavalagiri CTF',
      title: 'Dhavalagiri CTF — Inter-Departmental Finals',
      category: 'Flagship CTF',
      venue: 'SDMCET Auditorium',
      track: 'All 4 Core Tracks',
      metrics: '38 teams · 24 custom challenges · 8 hrs',
      summary:
        'Anonymous flagship Jeopardy Capture-The-Flag competition built and hosted in-house across Web Exploitation, Cryptography, Forensics, Binary Pwn, and OSINT.',
      tags: ['Jeopardy CTF', '24 Challenges', 'Containerized'],
      accent: '#f43f5e',
      visualType: 'ctf'
    },
    {
      id: 'tracezero-osint',
      day: '11 Apr',
      year: '2026',
      shortDate: 'Apr 2026',
      shortTitle: 'TraceZero OSINT',
      title: 'TraceZero — Campus OSINT Manhunt',
      category: 'Investigation',
      venue: 'SDMCET Campus & Dharwad',
      track: 'OSINT & Recon',
      metrics: '28 squads · 15 staged digital trails',
      summary:
        'Timed open-source intelligence hunt pairing EXIF metadata extraction, domain pivot analysis, and geolocation triangulation across Dharwad landmarks.',
      tags: ['Geolocation', 'EXIF Forensics', 'Domain Recon'],
      accent: '#06b6d4',
      visualType: 'osint'
    },
    {
      id: 'packet-storm',
      day: '21 Feb',
      year: '2026',
      shortDate: 'Feb 2026',
      shortTitle: 'Packet Storm',
      title: 'Packet Storm — NetSec & Blue-Team Drill',
      category: 'Defense Lab',
      venue: 'Network Lab · CSE Block',
      track: 'Forensics & NetSec',
      metrics: '55 participants · 4 PCAP incidents',
      summary:
        'Defensive traffic triage and memory forensics workshop focused on writing Suricata detection signatures, spotting lateral movement, and reconstructing timelines.',
      tags: ['PCAP Triage', 'Suricata IDS', 'Memory Dump'],
      accent: '#3b82f6',
      visualType: 'netsec'
    },
    {
      id: 'break-the-stack',
      day: '08 Nov',
      year: '2025',
      shortDate: 'Nov 2025',
      shortTitle: 'Break the Stack',
      title: 'Break the Stack — Web & Binary Exploitation',
      category: 'Technical Session',
      venue: 'CSE Seminar Hall',
      track: 'Offensive Security',
      metrics: '72 attendees · 8 target binaries',
      summary:
        'Guided audit of OWASP Top 10 authentication bypasses, SQL injection internals, and introductory x86-64 stack overflow debugging with GDB.',
      tags: ['OWASP Top 10', 'Auth Bypass', 'GDB & ELF'],
      accent: '#6366f1',
      visualType: 'websec'
    },
    {
      id: 'ciphercraft',
      day: '13 Sep',
      year: '2025',
      shortDate: 'Sep 2025',
      shortTitle: 'CipherCraft',
      title: 'CipherCraft — Applied Cryptography Night',
      category: 'CTF Sprint',
      venue: 'CSE Room 304 · SDMCET',
      track: 'CTF & Cryptography',
      metrics: '44 solvers · 10 cipher puzzles',
      summary:
        'Evening challenge sprint dissecting weak RSA padding, reused XOR keystreams, and TLS handshake downgrades through live Python exploit scripts.',
      tags: ['RSA Padding', 'Stream Ciphers', 'Protocol Audit'],
      accent: '#8b5cf6',
      visualType: 'crypto'
    },
    {
      id: 'genesis-briefing',
      day: '22 Mar',
      year: '2025',
      shortDate: 'Mar 2025',
      shortTitle: 'Inaugural',
      title: 'Anonymous Inaugural — Genesis Briefing',
      category: 'Club Milestone',
      venue: 'SDMCET Main Seminar Hall',
      track: 'Founding Cohort',
      metrics: '120+ attendees · 4 tracks launched',
      summary:
        'Inaugural campus showcase introducing Anonymous Cybersecurity Club at SDMCET Dharwad, unveiling our four security tracks and weekly Saturday open labs.',
      tags: ['SDMCET Launch', '4 Core Tracks', 'Open Labs'],
      accent: '#3b82f6',
      visualType: 'genesis'
    }
  ];

  /* =========================================================================
     4. ART-DIRECTED PROCEDURAL VISUALS FOR EACH EVENT SPLIT PANEL
     ========================================================================= */
  function renderEventArtwork(canvas, ev, seedIdx) {
    if (!canvas) return;
    const w = 520;
    const h = 640;
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let seed = 4099 + seedIdx * 97;
    for (let i = 0; i < ev.id.length; i++) {
      seed = (seed * 31 + ev.id.charCodeAt(i)) >>> 0;
    }
    function rand() {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    }

    // Deep obsidian base
    ctx.fillStyle = '#050811';
    ctx.fillRect(0, 0, w, h);

    // Volumetric accent aura
    const glowA = ctx.createRadialGradient(w * 0.35, h * 0.36, 12, w * 0.35, h * 0.36, w * 0.78);
    glowA.addColorStop(0, ev.accent + '44');
    glowA.addColorStop(0.55, ev.accent + '14');
    glowA.addColorStop(1, 'rgba(5, 8, 17, 0)');
    ctx.fillStyle = glowA;
    ctx.fillRect(0, 0, w, h);

    const glowB = ctx.createRadialGradient(w * 0.8, h * 0.78, 8, w * 0.8, h * 0.78, w * 0.65);
    glowB.addColorStop(0, 'rgba(148, 163, 184, 0.14)');
    glowB.addColorStop(1, 'rgba(5, 8, 17, 0)');
    ctx.fillStyle = glowB;
    ctx.fillRect(0, 0, w, h);

    // Architectural hairline grid
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.045)';
    ctx.lineWidth = 1;
    const step = 36;
    for (let x = step; x < w; x += step) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let y = step; y < h; y += step) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    const cx = w * 0.5;
    const cy = h * 0.44;
    ctx.save();

    if (ev.visualType === 'boot2kali') {
      // Concentric kernel / shell rings
      for (let r = 46; r <= 190; r += 28) {
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.strokeStyle = r === 102 ? ev.accent : 'rgba(226, 232, 240, 0.16)';
        ctx.lineWidth = r === 102 ? 2 : 1;
        ctx.stroke();
      }
      for (let t = 0; t < 24; t++) {
        const a = (t / 24) * Math.PI * 2;
        const r1 = 114;
        const r2 = t % 3 === 0 ? 136 : 124;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1);
        ctx.lineTo(cx + Math.cos(a) * r2, cy + Math.sin(a) * r2);
        ctx.strokeStyle = t % 6 === 0 ? ev.accent : 'rgba(255, 255, 255, 0.25)';
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }
      ctx.fillStyle = ev.accent;
      ctx.font = '600 13px "Share Tech Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('root@kali-sdmcet:~#', cx, cy + 5);
    } else if (ev.visualType === 'ctf') {
      // Capture-the-flag node constellation
      const pts = [];
      for (let p = 0; p < 11; p++) {
        const a = (p / 11) * Math.PI * 2 + 0.3;
        const rad = p === 0 ? 0 : 74 + (p % 3) * 44;
        pts.push({ x: cx + Math.cos(a) * rad, y: cy + Math.sin(a) * rad });
      }
      for (let a = 0; a < pts.length; a++) {
        for (let b = a + 1; b < pts.length; b++) {
          if (a === 0 || (a + b) % 4 === 0) {
            ctx.beginPath();
            ctx.moveTo(pts[a].x, pts[a].y);
            ctx.lineTo(pts[b].x, pts[b].y);
            ctx.strokeStyle = a === 0 ? ev.accent + '88' : 'rgba(255, 255, 255, 0.12)';
            ctx.lineWidth = a === 0 ? 1.5 : 1;
            ctx.stroke();
          }
        }
      }
      pts.forEach((pt, idx) => {
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, idx === 0 ? 7 : 3.5, 0, Math.PI * 2);
        ctx.fillStyle = idx === 0 ? ev.accent : '#f8fafc';
        ctx.fill();
      });
    } else if (ev.visualType === 'osint') {
      // Geolocation triangulation sweep
      for (let r = 42; r <= 185; r += 45) {
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(6, 182, 212, 0.25)';
        ctx.lineWidth = 1.2;
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.moveTo(cx - 200, cy);
      ctx.lineTo(cx + 200, cy);
      ctx.moveTo(cx, cy - 200);
      ctx.lineTo(cx, cy + 200);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, 180, -0.85, -0.15);
      ctx.closePath();
      ctx.fillStyle = 'rgba(6, 182, 212, 0.18)';
      ctx.fill();

      ctx.fillStyle = '#e2e8f0';
      ctx.font = '400 12px "Share Tech Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('15.4589° N · 75.0078° E', cx, cy + 128);
    } else if (ev.visualType === 'netsec') {
      // Packet waveform waterfall
      for (let lane = 0; lane < 9; lane++) {
        const baseY = 120 + lane * 42;
        ctx.beginPath();
        for (let x = 36; x <= w - 36; x += 12) {
          const spike = Math.sin(x * 0.045 + lane * 0.9) * Math.cos(x * 0.019 - lane) * 18;
          const amp = lane === 4 ? spike * 1.65 : spike * 0.85;
          if (x === 36) ctx.moveTo(x, baseY + amp);
          else ctx.lineTo(x, baseY + amp);
        }
        ctx.strokeStyle = lane === 4 ? ev.accent : 'rgba(148, 163, 184, 0.28)';
        ctx.lineWidth = lane === 4 ? 2.2 : 1.1;
        ctx.stroke();
      }
    } else if (ev.visualType === 'websec') {
      // Isometric stack memory slabs
      for (let s = 0; s < 6; s++) {
        const y = 135 + s * 46;
        const inset = 54 + (s % 2) * 14;
        ctx.fillStyle = s === 2 ? 'rgba(99, 102, 241, 0.24)' : 'rgba(255, 255, 255, 0.04)';
        ctx.strokeStyle = s === 2 ? ev.accent : 'rgba(255, 255, 255, 0.16)';
        ctx.lineWidth = s === 2 ? 1.8 : 1;
        ctx.beginPath();
        ctx.roundRect(inset, y, w - inset * 2, 30, 6);
        ctx.fill();
        ctx.stroke();
      }
    } else if (ev.visualType === 'crypto') {
      // Modular cipher lattice
      const cols = 7;
      const rows = 7;
      const startX = cx - 135;
      const startY = cy - 135;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const px = startX + c * 45;
          const py = startY + r * 45;
          const highlight = (r + c) % 4 === 0;
          ctx.beginPath();
          ctx.arc(px, py, highlight ? 4.2 : 2, 0, Math.PI * 2);
          ctx.fillStyle = highlight ? ev.accent : 'rgba(226, 232, 240, 0.28)';
          ctx.fill();
        }
      }
      ctx.strokeStyle = 'rgba(139, 92, 246, 0.42)';
      ctx.lineWidth = 1.4;
      ctx.strokeRect(startX + 45, startY + 45, 180, 180);
    } else {
      // Genesis converging horizon beams
      for (let b = -3; b <= 3; b++) {
        ctx.beginPath();
        ctx.moveTo(cx + b * 64, h);
        ctx.lineTo(cx, cy - 36);
        ctx.strokeStyle = b === 0 ? ev.accent : 'rgba(148, 163, 184, 0.2)';
        ctx.lineWidth = b === 0 ? 2 : 1;
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.arc(cx, cy - 36, 44, 0, Math.PI * 2);
      ctx.strokeStyle = ev.accent;
      ctx.lineWidth = 1.8;
      ctx.stroke();
    }

    // Subtle film dust motes
    for (let m = 0; m < 45; m++) {
      ctx.fillStyle = m % 4 === 0 ? ev.accent : 'rgba(255, 255, 255, 0.45)';
      ctx.globalAlpha = 0.18 + rand() * 0.35;
      ctx.beginPath();
      ctx.arc(rand() * w, rand() * h, 0.6 + rand() * 1.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  /* =========================================================================
     5. 3D PERSPECTIVE DEPTH CORRIDOR ENGINE
     ========================================================================= */
  const stageEl = document.getElementById('corridor-stage');
  const trackEl = document.getElementById('corridor-track');
  const scrubberEl = document.getElementById('chronology-scrubber');
  const stopsContainer = document.getElementById('scrubber-stops');
  const progressFillEl = document.getElementById('scrubber-progress-fill');
  const counterEl = document.getElementById('event-depth-counter');
  const prevBtn = document.getElementById('prev-event-btn');
  const nextBtn = document.getElementById('next-event-btn');

  const corridorState = { index: 0 };
  let targetIndex = 0;
  let lastActiveIdx = -1;
  let cardNodes = [];
  let stopButtons = [];
  let cachedWidth = window.innerWidth || 1280;

  function clampIndex(idx) {
    return Math.max(0, Math.min(EVENTS.length - 1, idx));
  }

  function updateControlsUI(activeIdx) {
    const total = EVENTS.length;
    if (counterEl) {
      counterEl.textContent = `${String(activeIdx + 1).padStart(2, '0')} / ${String(total).padStart(2, '0')}`;
    }
    if (progressFillEl) {
      const pct = total > 1 ? (activeIdx / (total - 1)) * 100 : 100;
      progressFillEl.style.width = `${pct.toFixed(2)}%`;
    }
    if (prevBtn) prevBtn.disabled = activeIdx <= 0;
    if (nextBtn) nextBtn.disabled = activeIdx >= total - 1;

    stopButtons.forEach((btn, i) => {
      const isAct = i === activeIdx;
      btn.classList.toggle('active', isAct);
      btn.setAttribute('aria-selected', String(isAct));
      if (isAct && scrubberEl) {
        const btnLeft = btn.offsetLeft;
        const btnRight = btnLeft + btn.offsetWidth;
        const viewLeft = scrubberEl.scrollLeft;
        const viewRight = viewLeft + scrubberEl.clientWidth;
        if (btnLeft < viewLeft + 16 || btnRight > viewRight - 16) {
          scrubberEl.scrollTo({
            left: Math.max(0, btnLeft - scrubberEl.clientWidth * 0.5 + btn.offsetWidth * 0.5),
            behavior: prefersReduced ? 'auto' : 'smooth'
          });
        }
      }
    });
  }

  function layoutCorridor() {
    const total = cardNodes.length;
    if (!total) return;

    const isMobile = cachedWidth <= 640;
    const depthStep = isMobile ? 115 : 155;
    const liftStep = isMobile ? 18 : 26;

    for (let i = 0; i < total; i++) {
      const node = cardNodes[i];
      const diff = i - corridorState.index;

      if (diff < -1.15 || diff > 4.6) {
        if (node.visible) {
          node.el.style.opacity = '0';
          node.el.style.pointerEvents = 'none';
          node.el.style.transform = 'translate3d(0px, -140px, -780px) scale(0.6)';
          node.el.style.filter = 'none';
          node.el.classList.remove('is-active', 'is-behind');
          node.visible = false;
        }
        continue;
      }
      node.visible = true;

      const isActive = Math.abs(diff) < 0.25;
      const isBehind = diff >= 0.25 && diff <= 3.7;
      let tx = 0;
      let ty = 0;
      let tz = 0;
      let scale = 1;
      let opacity = 1;
      let blurPx = 0;
      let rx = isActive ? node.tiltX : 0;
      let ry = isActive ? node.tiltY : 0;
      let zIndex = 60;

      if (diff >= 0) {
        tz = -diff * depthStep;
        ty = -diff * liftStep;
        scale = Math.max(0.68, 1 - diff * 0.085);
        opacity = Math.max(0, 1 - Math.pow(diff / 4.2, 1.15) * 0.88);
        blurPx = prefersReduced ? 0 : Math.min(7.5, Math.max(0, diff * 1.9));
        zIndex = 60 - Math.round(diff * 10);
      } else {
        const absNeg = Math.abs(diff);
        tz = absNeg * 230;
        ty = absNeg * 16;
        scale = 1 + absNeg * 0.12;
        opacity = Math.max(0, 1 - absNeg * 1.28);
        blurPx = prefersReduced ? 0 : Math.min(8, absNeg * 5.2);
        zIndex = 70;
      }

      node.el.style.transform =
        `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, ${tz.toFixed(1)}px) ` +
        `rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) scale(${scale.toFixed(3)})`;
      node.el.style.opacity = opacity.toFixed(3);
      node.el.style.filter = blurPx > 0.08 ? `blur(${blurPx.toFixed(2)}px)` : 'none';

      if (node.lastZ !== zIndex) {
        node.el.style.zIndex = String(zIndex);
        node.lastZ = zIndex;
      }

      const canInteract = isActive || isBehind;
      if (node.lastPointer !== canInteract) {
        node.el.style.pointerEvents = canInteract ? 'auto' : 'none';
        node.lastPointer = canInteract;
      }

      if (node.isActive !== isActive) {
        node.el.classList.toggle('is-active', isActive);
        node.el.setAttribute('aria-hidden', String(!isActive && !isBehind));
        node.isActive = isActive;
      }
      if (node.isBehind !== isBehind) {
        node.el.classList.toggle('is-behind', isBehind);
        node.isBehind = isBehind;
      }
    }

    const activeIdx = clampIndex(Math.round(corridorState.index));
    if (activeIdx !== lastActiveIdx) {
      const prevIdx = lastActiveIdx;
      lastActiveIdx = activeIdx;
      if (prevIdx !== -1) {
        const stepDir = activeIdx > prevIdx ? 1 : -1;
        AudioFX.cardStep(stepDir);
      }
      updateControlsUI(activeIdx);
    }
  }

  function goToEvent(nextIdx, duration = 0.68, skipDepthImpulse = false) {
    const clamped = clampIndex(Math.round(nextIdx));
    const delta = clamped - targetIndex;
    targetIndex = clamped;

    if (!skipDepthImpulse && delta !== 0) {
      const impulse = Math.sign(delta) * Math.min(2.6, Math.max(1, Math.abs(delta) * 0.72));
      syncStarfieldDepth(impulse);
    }

    if (hasGSAP && !prefersReduced) {
      window.gsap.to(corridorState, {
        index: targetIndex,
        duration,
        ease: 'power3.out',
        overwrite: 'auto',
        onUpdate: layoutCorridor
      });
    } else {
      corridorState.index = targetIndex;
      layoutCorridor();
    }
  }

  function buildCorridor() {
    if (!trackEl) return;
    trackEl.innerHTML = '';
    cardNodes = [];
    if (stopsContainer) {
      stopsContainer.innerHTML = '';
      stopButtons = [];
    }

    EVENTS.forEach((ev, idx) => {
      const card = document.createElement('article');
      card.className = 'event-corridor-card';
      card.style.setProperty('--event-accent', ev.accent);
      card.dataset.eventId = ev.id;
      card.setAttribute('aria-label', `${ev.title} — ${ev.day} ${ev.year}`);

      const photoPane = document.createElement('div');
      photoPane.className = 'event-photo-pane';

      const canvas = document.createElement('canvas');
      canvas.className = 'event-art-canvas';
      canvas.setAttribute('aria-hidden', 'true');
      renderEventArtwork(canvas, ev, idx);
      photoPane.appendChild(canvas);

      if (ev.photo) {
        const img = document.createElement('img');
        img.className = 'event-photo-img';
        img.src = ev.photo;
        img.alt = ev.title;
        img.loading = idx <= 2 ? 'eager' : 'lazy';
        img.decoding = 'async';
        img.onerror = () => { img.remove(); };
        photoPane.appendChild(img);
      }

      const photoScrim = document.createElement('div');
      photoScrim.className = 'event-photo-scrim';
      photoScrim.setAttribute('aria-hidden', 'true');
      photoPane.appendChild(photoScrim);

      const photoMeta = document.createElement('div');
      photoMeta.className = 'event-photo-meta';
      photoMeta.innerHTML = `
        <div class="event-photo-date-badge">
          <span class="event-photo-day">${ev.day}</span>
          <span class="event-photo-year">${ev.year}</span>
        </div>
        <span class="event-photo-seq">${String(idx + 1).padStart(2, '0')}</span>
      `;
      photoPane.appendChild(photoMeta);

      const editorialPane = document.createElement('div');
      editorialPane.className = 'event-editorial-pane';
      editorialPane.innerHTML = `
        <div class="event-top-row">
          <span class="event-category-pill"><span class="event-category-dot"></span>${ev.category}</span>
          <span class="event-venue-tag">${ev.venue}</span>
        </div>
        <div class="event-copy-block">
          <h2 class="event-title">${ev.title}</h2>
          <p class="event-summary">${ev.summary}</p>
          <div class="event-tags-row">
            ${ev.tags.map((t) => `<span class="event-topic-chip">${t}</span>`).join('')}
          </div>
        </div>
        <div class="event-footer-meta">
          <span class="event-meta-stat">${ev.metrics}</span>
          <span class="event-meta-track">${ev.track}</span>
        </div>
      `;

      const sheen = document.createElement('div');
      sheen.className = 'card-specular-sheen';
      sheen.setAttribute('aria-hidden', 'true');

      card.appendChild(photoPane);
      card.appendChild(editorialPane);
      card.appendChild(sheen);

      const nodeObj = {
        el: card,
        ev,
        idx,
        tiltX: 0,
        tiltY: 0,
        visible: true,
        lastZ: -1,
        lastPointer: null,
        isActive: false,
        isBehind: false
      };

      card.addEventListener('mousemove', (e) => {
        if (!nodeObj.isActive || prefersReduced) return;
        const rect = card.getBoundingClientRect();
        const nx = (e.clientX - rect.left) / Math.max(1, rect.width);
        const ny = (e.clientY - rect.top) / Math.max(1, rect.height);
        card.style.setProperty('--sheen-x', `${(nx * 100).toFixed(1)}%`);
        card.style.setProperty('--sheen-y', `${(ny * 100).toFixed(1)}%`);
        nodeObj.tiltX = (0.5 - ny) * 2.2;
        nodeObj.tiltY = (nx - 0.5) * 2.8;
        layoutCorridor();
      });

      card.addEventListener('mouseleave', () => {
        if (nodeObj.tiltX === 0 && nodeObj.tiltY === 0) return;
        if (hasGSAP && !prefersReduced) {
          window.gsap.to(nodeObj, {
            tiltX: 0,
            tiltY: 0,
            duration: 0.38,
            ease: 'power2.out',
            onUpdate: layoutCorridor
          });
        } else {
          nodeObj.tiltX = 0;
          nodeObj.tiltY = 0;
          layoutCorridor();
        }
      });

      card.addEventListener('click', () => {
        if (didPointerDrag) return;
        if (idx !== targetIndex) {
          goToEvent(idx);
        }
      });

      trackEl.appendChild(card);
      cardNodes.push(nodeObj);

      if (stopsContainer) {
        const stopBtn = document.createElement('button');
        stopBtn.type = 'button';
        stopBtn.className = 'scrubber-stop';
        stopBtn.style.setProperty('--stop-accent', ev.accent);
        stopBtn.setAttribute('role', 'tab');
        stopBtn.setAttribute('aria-selected', String(idx === 0));
        stopBtn.setAttribute('aria-label', `${ev.shortDate}: ${ev.title}`);
        stopBtn.innerHTML = `
          <span class="scrubber-stop-date">${ev.shortDate}</span>
          <span class="scrubber-stop-title">${ev.shortTitle}</span>
        `;
        stopBtn.addEventListener('click', () => {
          goToEvent(idx);
        });
        stopsContainer.appendChild(stopBtn);
        stopButtons.push(stopBtn);
      }
    });

    layoutCorridor();
  }

  /* =========================================================================
     6. INTERACTION HANDLERS: ARROWS, KEYBOARD, WHEEL & DRAG
     ========================================================================= */
  if (prevBtn) {
    prevBtn.addEventListener('click', () => goToEvent(targetIndex - 1));
  }

  if (nextBtn) {
    nextBtn.addEventListener('click', () => goToEvent(targetIndex + 1));
  }

  // Wheel navigation across stage
  let wheelLock = 0;
  if (stageEl) {
    stageEl.addEventListener(
      'wheel',
      (e) => {
        const delta = Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
        if (Math.abs(delta) < 6) return;
        e.preventDefault();
        const now = performance.now();
        if (now - wheelLock < 150) return;
        wheelLock = now;
        goToEvent(targetIndex + (delta > 0 ? 1 : -1), 0.62);
      },
      { passive: false }
    );
  }

  // Pointer / Touch Drag with Velocity Snap
  let dragStartX = null;
  let dragStartY = null;
  let dragLastPrimary = 0;
  let dragVelocity = 0;
  let dragStartIndex = 0;
  let didPointerDrag = false;

  if (stageEl) {
    stageEl.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      if (hasGSAP) window.gsap.killTweensOf(corridorState);
      dragStartX = e.clientX;
      dragStartY = e.clientY;
      dragLastPrimary = e.clientY;
      dragVelocity = 0;
      dragStartIndex = corridorState.index;
      didPointerDrag = false;
      stageEl.classList.add('is-dragging');
    });

    window.addEventListener(
      'pointermove',
      (e) => {
        if (dragStartX === null) return;
        const dx = e.clientX - dragStartX;
        const dy = e.clientY - dragStartY;
        if (Math.hypot(dx, dy) > 8) {
          didPointerDrag = true;
        }
        const useHorizontal = Math.abs(dx) > Math.abs(dy);
        const primaryDelta = useHorizontal ? dx : dy;
        const primaryPos = useHorizontal ? e.clientX : e.clientY;
        dragVelocity = primaryPos - dragLastPrimary;
        dragLastPrimary = primaryPos;

        const rawIdx = dragStartIndex - primaryDelta / 190;
        // Soft rubber-band resistance at timeline ends
        let bounded = rawIdx;
        if (rawIdx < 0) bounded = rawIdx * 0.28;
        else if (rawIdx > EVENTS.length - 1) {
          bounded = EVENTS.length - 1 + (rawIdx - (EVENTS.length - 1)) * 0.28;
        }
        corridorState.index = bounded;
        layoutCorridor();
      },
      { passive: true }
    );

    const endDrag = () => {
      if (dragStartX === null) return;
      stageEl.classList.remove('is-dragging');
      if (didPointerDrag) {
        const flickOffset = Math.max(-1.6, Math.min(1.6, -dragVelocity * 0.045));
        const snapped = clampIndex(Math.round(corridorState.index + flickOffset));
        const prevTarget = targetIndex;
        targetIndex = snapped;
        if (snapped !== prevTarget) {
          const dir = snapped > prevTarget ? 1 : -1;
          syncStarfieldDepth(dir * Math.min(2.2, Math.abs(snapped - prevTarget) * 0.8));
        }
        goToEvent(snapped, 0.56, true);
      }
      dragStartX = null;
      dragStartY = null;
      setTimeout(() => {
        didPointerDrag = false;
      }, 40);
    };

    window.addEventListener('pointerup', endDrag);
    window.addEventListener('pointercancel', endDrag);
  }

  // Keyboard Navigation
  window.addEventListener('keydown', (e) => {
    const activeTag = document.activeElement ? document.activeElement.tagName : '';
    if (activeTag === 'INPUT' || activeTag === 'TEXTAREA') {
      if (e.key === 'Escape') closeTerminal();
      return;
    }

    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      e.preventDefault();
      goToEvent(targetIndex + 1);
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      e.preventDefault();
      goToEvent(targetIndex - 1);
    } else if (e.key === 'Home') {
      e.preventDefault();
      goToEvent(0);
    } else if (e.key === 'End') {
      e.preventDefault();
      goToEvent(EVENTS.length - 1);
    } else if (e.key === 'Escape') {
      closeTerminal();
    } else if (e.ctrlKey && e.key === '`') {
      e.preventDefault();
      if (cyberTerminal && cyberTerminal.classList.contains('open')) closeTerminal();
      else openTerminal();
    }
  });

  window.addEventListener(
    'resize',
    () => {
      cachedWidth = Math.max(320, window.innerWidth || 1280);
      layoutCorridor();
    },
    { passive: true }
  );

  /* =========================================================================
     7. ANONYMOUS TERMINAL (SHARED SITE SHELL)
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

  let termBooted = false;
  const cmdHistory = [];
  let historyIdx = -1;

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
    [
      ['Anonymous Terminal — Events Depth Corridor', 'term-line--sys'],
      ['Type "help", "events", or "event 1..7" to jump along the timeline.', '']
    ].forEach(([msg, cls], i) => {
      setTimeout(() => printTermLine(msg, cls), i * 110);
    });
  }

  function openTerminal() {
    if (!cyberTerminal) return;
    cyberTerminal.classList.add('open');
    cyberTerminal.classList.remove('minimized');
    bootTerminalOnce();
    setTimeout(() => terminalInput && terminalInput.focus(), 40);
    AudioFX.drawerOpen();
  }

  function closeTerminal() {
    if (cyberTerminal && cyberTerminal.classList.contains('open')) {
      AudioFX.drawerClose();
    }
    if (cyberTerminal) cyberTerminal.classList.remove('open');
  }

  if (terminalToggleBtn) {
    terminalToggleBtn.addEventListener('click', () => {
      if (cyberTerminal.classList.contains('open')) closeTerminal();
      else openTerminal();
    });
  }
  if (termCloseBtn) {
    termCloseBtn.addEventListener('click', () => {
      termBooted = false;
      if (terminalOutput) terminalOutput.innerHTML = '';
      closeTerminal();
    });
  }
  if (termMinBtn) termMinBtn.addEventListener('click', () => cyberTerminal.classList.toggle('minimized'));
  if (termMaxBtn) termMaxBtn.addEventListener('click', () => cyberTerminal.classList.toggle('maximized'));

  if (terminalHeader && cyberTerminal) {
    let dragging = false;
    let ox = 0;
    let oy = 0;
    terminalHeader.addEventListener('mousedown', (e) => {
      if (e.target.closest('button') || cyberTerminal.classList.contains('maximized')) return;
      dragging = true;
      const rect = cyberTerminal.getBoundingClientRect();
      ox = e.clientX - rect.left;
      oy = e.clientY - rect.top;
    });
    window.addEventListener('mousemove', (e) => {
      if (!dragging) return;
      const nx = Math.min(Math.max(8, e.clientX - ox), window.innerWidth - cyberTerminal.offsetWidth - 8);
      const ny = Math.min(Math.max(66, e.clientY - oy), window.innerHeight - 44);
      cyberTerminal.style.left = `${nx}px`;
      cyberTerminal.style.top = `${ny}px`;
      cyberTerminal.style.right = 'auto';
      cyberTerminal.style.bottom = 'auto';
    });
    window.addEventListener('mouseup', () => { dragging = false; });
  }

  function executeCommand(raw) {
    const trimmed = raw.trim();
    if (!trimmed) return;
    cmdHistory.unshift(trimmed);
    if (cmdHistory.length > 50) cmdHistory.pop();
    historyIdx = -1;
    printTermLine(`guest@anon:~$ ${trimmed}`, 'term-line--accent');

    const parts = trimmed.split(/\s+/);
    const cmd = parts[0].toLowerCase();
    const arg = parts.slice(1).join(' ').toLowerCase();

    switch (cmd) {
      case 'help':
        printTermLine('COMMANDS: help, events, event <1-7>, next, prev, boot2kali, whoami, audio, home, team, contact, matrix, glitch, clear, exit', 'term-line--sys');
        break;
      case 'events':
        EVENTS.forEach((ev, i) => {
          printTermLine(`[0${i + 1}] ${ev.shortDate} — ${ev.title}`);
        });
        break;
      case 'event': {
        const num = parseInt(arg, 10);
        if (!Number.isNaN(num) && num >= 1 && num <= EVENTS.length) {
          goToEvent(num - 1);
          printTermLine(`Focused event 0${num}: ${EVENTS[num - 1].title}`, 'term-line--sys');
        } else {
          const matchIdx = EVENTS.findIndex(
            (ev) => ev.id.includes(arg) || ev.title.toLowerCase().includes(arg)
          );
          if (arg && matchIdx !== -1) {
            goToEvent(matchIdx);
            printTermLine(`Focused ${EVENTS[matchIdx].title}`, 'term-line--sys');
          } else {
            printTermLine(`Usage: event <1-${EVENTS.length}> or keyword`, 'term-line--warn');
          }
        }
        break;
      }
      case 'next':
        goToEvent(targetIndex + 1);
        printTermLine(`Moved to 0${targetIndex + 1}: ${EVENTS[targetIndex].shortTitle}`, 'term-line--sys');
        break;
      case 'prev':
        goToEvent(targetIndex - 1);
        printTermLine(`Moved to 0${targetIndex + 1}: ${EVENTS[targetIndex].shortTitle}`, 'term-line--sys');
        break;
      case 'boot2kali':
        localStorage.setItem('badge_boot2kali', 'true');
        if (badgeBoot2Kali) badgeBoot2Kali.classList.add('unlocked');
        printTermLine('Boot2Kali badge unlocked and pinned to header.', 'term-line--sys');
        AudioFX.playTone(720, 0.2, 'triangle', 0.05);
        break;
      case 'whoami': {
        const hasBadge = localStorage.getItem('badge_boot2kali') === 'true';
        printTermLine(
          hasBadge
            ? 'Member: Verified Boot2Kali attendee'
            : 'Guest at SDMCET (run "boot2kali" to unlock attendee badge)',
          hasBadge ? 'term-line--sys' : 'term-line--warn'
        );
        break;
      }
      case 'audio':
        if (audioToggleBtn) audioToggleBtn.click();
        printTermLine(`Sound ${AudioFX.enabled ? 'enabled' : 'muted'}.`, 'term-line--sys');
        break;
      case 'home':
        window.location.href = 'index.html';
        break;
      case 'team':
      case 'agents':
        window.location.href = 'agents.html';
        break;
      case 'contact':
        window.location.href = 'contact.html';
        break;
      case 'matrix':
        document.body.classList.toggle('matrix-mode');
        printTermLine(`Matrix overlay ${document.body.classList.contains('matrix-mode') ? 'ENABLED' : 'DISABLED'}.`, 'term-line--sys');
        break;
      case 'glitch':
        document.body.classList.add('global-glitch');
        AudioFX.playTone(55, 0.6, 'sawtooth', 0.05);
        printTermLine('[WARN] Reality desync detected...', 'term-line--err');
        setTimeout(() => document.body.classList.remove('global-glitch'), 1500);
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
        printTermLine(`Command not found: ${cmd}. Type "help".`, 'term-line--err');
    }
  }

  if (terminalForm && terminalInput) {
    terminalForm.addEventListener('submit', (e) => {
      e.preventDefault();
      executeCommand(terminalInput.value);
      terminalInput.value = '';
    });

    terminalInput.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        if (historyIdx + 1 < cmdHistory.length) {
          historyIdx += 1;
          terminalInput.value = cmdHistory[historyIdx];
        }
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        if (historyIdx > 0) {
          historyIdx -= 1;
          terminalInput.value = cmdHistory[historyIdx];
        } else {
          historyIdx = -1;
          terminalInput.value = '';
        }
      }
    });
  }

  /* =========================================================================
     8. INITIALIZE CORRIDOR & ENTRANCE CHOREOGRAPHY
     ========================================================================= */
  buildCorridor();

  if (hasGSAP && !prefersReduced && !window.__anonWarpEntering) {
    window.gsap.from('.events-editorial-header', {
      y: 16,
      opacity: 0,
      duration: 0.65,
      ease: 'power3.out',
      clearProps: 'transform,opacity'
    });
    window.gsap.from('.corridor-controls-shell', {
      y: 14,
      opacity: 0,
      duration: 0.65,
      delay: 0.12,
      ease: 'power3.out',
      clearProps: 'transform,opacity'
    });
  }
})();
