/* =================================================================
   ANONYMOUS HQ — EVENTS PAGE · 3D INTERACTIVE BACKGROUND ENGINE
   Full 7-layer ambient canvas system for the Events page.
   Instantly active on load — no loading phase required.

   Layer 1: Parallax Grid (time drift + cursor offset + radial spotlight)
   Layer 2: Dust / Star Particles (90 particles, depth-based parallax)
   Layer 3: Network Nodes & Connections (7 named nodes, 14 connections,
            signal particles, cursor attraction force field)
   Layer 4: Data Streams / Shooting Stars (horizontal/vertical paths)
   Layer 5: Ripples (click, cursor micro, autonomous center pulse)
   Layer 6: Click Burst Particles (12 radial sparks)
   Layer 7: Cursor Trail (18-point coordinate history)
   ================================================================= */

(function () {
  'use strict';

  /* ── Canvas bootstrap ──────────────────────────────────────────── */
  const canvas = document.getElementById('events-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  let W = (canvas.width  = window.innerWidth);
  let H = (canvas.height = window.innerHeight);

  /* ── Mouse / camera state ──────────────────────────────────────── */
  const mouse = {
    x:  W / 2,
    y:  H / 2,
    tx: W / 2,
    ty: H / 2,
    down: false
  };

  /* ── Resize handler ────────────────────────────────────────────── */
  window.addEventListener('resize', () => {
    W = canvas.width  = window.innerWidth;
    H = canvas.height = window.innerHeight;
    buildNodes();
  });

  /* ── Mouse tracking ────────────────────────────────────────────── */
  window.addEventListener('mousemove', e => {
    mouse.tx = e.clientX;
    mouse.ty = e.clientY;
  });

  /* ── Click handler — ripple + burst ────────────────────────────── */
  window.addEventListener('click', e => {
    spawnClickRipple(e.clientX, e.clientY);
    spawnClickBurst(e.clientX, e.clientY);
  });


  /* ════════════════════════════════════════════════════════════════
     LAYER 1 — PARALLAX GRID
     Grid lines at 80px spacing with autonomous time-based drift
     and subtle cursor parallax displacement (factor 0.025).
     Radial gradient cross spotlight at center for vanishing-point
     depth effect.
     ════════════════════════════════════════════════════════════════ */
  const GRID_SIZE   = 80;
  const GRID_COLOR  = 'rgba(59, 130, 246, 0.028)';

  function drawGrid(t) {
    ctx.save();
    ctx.strokeStyle = GRID_COLOR;
    ctx.lineWidth   = 1;

    /* Autonomous time-based drift — grid always moves slightly */
    const driftX = (t * 0.018) % GRID_SIZE;
    const driftY = (t * 0.012) % GRID_SIZE;

    /* Cursor parallax — subtle displacement (factor: 0.025) */
    const pxX = (mouse.x - W * 0.5) * 0.025 + driftX;
    const pxY = (mouse.y - H * 0.5) * 0.025 + driftY;

    /* Horizontal grid lines */
    for (let y = -GRID_SIZE; y < H + GRID_SIZE; y += GRID_SIZE) {
      ctx.beginPath();
      ctx.moveTo(0,  y + pxY);
      ctx.lineTo(W,  y + pxY);
      ctx.stroke();
    }

    /* Vertical grid lines */
    for (let x = -GRID_SIZE; x < W + GRID_SIZE; x += GRID_SIZE) {
      ctx.beginPath();
      ctx.moveTo(x + pxX, 0);
      ctx.lineTo(x + pxX, H);
      ctx.stroke();
    }

    /* Radial gradient cross spotlight — vanishing-point depth effect */
    const cx = W * 0.5;
    const cy = H * 0.5;
    const crossGrad = ctx.createRadialGradient(
      cx, cy, 0,
      cx, cy, Math.min(W, H) * 0.45
    );
    crossGrad.addColorStop(0,   'rgba(59, 130, 246, 0.06)');
    crossGrad.addColorStop(0.5, 'rgba(59, 130, 246, 0.015)');
    crossGrad.addColorStop(1,   'rgba(59, 130, 246, 0)');
    ctx.fillStyle = crossGrad;
    ctx.fillRect(0, 0, W, H);

    ctx.restore();
  }


  /* ════════════════════════════════════════════════════════════════
     LAYER 2 — DUST / STAR PARTICLES
     ~90 particles with random radii (0.3–1.8px), alpha (0.08–0.43),
     drift velocities, and distinct depth values (0.1–1.0) that
     control parallax response (cursor displacement * depth).
     Seamless screen boundary wrapping.
     ════════════════════════════════════════════════════════════════ */
  const PARTICLE_COUNT = 90;
  const particles = [];

  function makeParticle(forceX, forceY) {
    return {
      x:     forceX !== undefined ? forceX : Math.random() * W,
      y:     forceY !== undefined ? forceY : Math.random() * H,
      vx:    (Math.random() - 0.5) * 0.18,
      vy:    (Math.random() - 0.5) * 0.18,
      r:     Math.random() * 1.5 + 0.3,         // 0.3px – 1.8px
      a:     Math.random() * 0.35 + 0.08,        // 0.08 – 0.43
      depth: Math.random() * 0.9 + 0.1,          // 0.1 – 1.0
    };
  }

  function initParticles() {
    particles.length = 0;
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      particles.push(makeParticle());
    }
  }
  initParticles();

  function drawParticles() {
    const cursorInfluenceX = (mouse.x - W * 0.5);
    const cursorInfluenceY = (mouse.y - H * 0.5);

    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];

      /* Drift */
      p.x += p.vx;
      p.y += p.vy;

      /* Seamless boundary wrap */
      if (p.x < 0) p.x = W;
      if (p.x > W) p.x = 0;
      if (p.y < 0) p.y = H;
      if (p.y > H) p.y = 0;

      /* Parallax displacement: cursor displacement * depth */
      const px = p.x + cursorInfluenceX * p.depth * 0.04;
      const py = p.y + cursorInfluenceY * p.depth * 0.04;

      ctx.beginPath();
      ctx.arc(px, py, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255, 255, 255, ${p.a})`;
      ctx.fill();
    }
  }


  /* ════════════════════════════════════════════════════════════════
     LAYER 3 — NETWORK NODES & CONNECTIONS
     7 fixed named nodes at exact percentage coordinates.
     14 connection lines (adjacency matrix).
     Node styling: solid blue core (r=4px, shadowBlur:12),
     outer pulsing ring (sine wave), second slower outer ring.
     Signal particles: glowing dots spawning ~1.8s along connections.
     Cursor attraction: nodes within 200px drift toward cursor;
     smoothly return to origin when cursor moves away.
     ════════════════════════════════════════════════════════════════ */

  /* Node layout — strict percentage positions per specification */
  const NODE_DEFS = [
    { id: 'events',    px: 0.50, py: 0.18, label: 'EVENTS HQ'   },
    { id: 'ctf',       px: 0.20, py: 0.35, label: 'CTF OPS'     },
    { id: 'intel',     px: 0.80, py: 0.32, label: 'INTEL FEED'  },
    { id: 'recon',     px: 0.15, py: 0.68, label: 'RECON'       },
    { id: 'lab',       px: 0.85, py: 0.65, label: 'CYBER LAB'   },
    { id: 'forensics', px: 0.35, py: 0.82, label: 'FORENSICS'   },
    { id: 'vault',     px: 0.65, py: 0.85, label: 'VAULT'       },
  ];

  /* 14 connection lines — adjacency list */
  const CONN_DEFS = [
    ['events',    'ctf'],
    ['events',    'intel'],
    ['events',    'lab'],
    ['events',    'forensics'],
    ['ctf',       'recon'],
    ['ctf',       'lab'],
    ['ctf',       'intel'],
    ['intel',     'forensics'],
    ['intel',     'vault'],
    ['recon',     'lab'],
    ['lab',       'forensics'],
    ['forensics', 'vault'],
    ['recon',     'events'],
    ['vault',     'events'],
  ];

  let nodeMap = {};

  function buildNodes() {
    nodeMap = {};
    NODE_DEFS.forEach(def => {
      nodeMap[def.id] = {
        x:     def.px * W,
        y:     def.py * H,
        ox:    def.px * W,     // origin x for spring-back
        oy:    def.py * H,     // origin y for spring-back
        px:    def.px,
        py:    def.py,
        label: def.label,
        glow:  Math.random() * Math.PI * 2, // randomise pulse phase
        r:     4,              // core dot radius: 4px
      };
    });
  }
  buildNodes();

  /* ── Signal particles (travel along connection lines) ──────────── */
  const signals = [];

  function spawnSignal(fromId, toId) {
    signals.push({
      from:  fromId,
      to:    toId,
      t:     0,
      speed: 0.005 + Math.random() * 0.006
    });
  }

  /* Auto-spawn signals every ~1.8 seconds */
  setInterval(() => {
    const pick = CONN_DEFS[Math.floor(Math.random() * CONN_DEFS.length)];
    spawnSignal(pick[0], pick[1]);
    /* Occasionally spawn in reverse direction */
    if (Math.random() < 0.35) {
      spawnSignal(pick[1], pick[0]);
    }
  }, 1800);

  /* Distance from point (px, py) to line segment (x1, y1) -> (x2, y2) */
  function distToSeg(px, py, x1, y1, x2, y2) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const l2 = dx * dx + dy * dy;
    if (l2 === 0) return Math.sqrt((px - x1) ** 2 + (py - y1) ** 2);
    let t = ((px - x1) * dx + (py - y1) * dy) / l2;
    t = Math.max(0, Math.min(1, t));
    return Math.sqrt((px - (x1 + t * dx)) ** 2 + (py - (y1 + t * dy)) ** 2);
  }

  function drawNetwork(t) {
    ctx.save();

    /* ── 1. Update node coordinates first ── */
    const nodeEntries = Object.values(nodeMap);
    for (let i = 0; i < nodeEntries.length; i++) {
      const n = nodeEntries[i];
      n.glow += 0.018;

      const dx = mouse.x - n.ox;
      const dy = mouse.y - n.oy;
      const dist = Math.sqrt(dx * dx + dy * dy);

      let targetX = n.ox;
      let targetY = n.oy;

      if (dist < 260) {
        const pull = (1 - dist / 260) * 0.32;
        targetX = n.ox + dx * pull;
        targetY = n.oy + dy * pull;
      }

      n.x += (targetX - n.x) * 0.09;
      n.y += (targetY - n.y) * 0.09;
    }

    /* ── 2. Draw connection lines with hover highlight ── */
    CONN_DEFS.forEach(([a, b]) => {
      const na = nodeMap[a];
      const nb = nodeMap[b];
      if (!na || !nb) return;

      const d = distToSeg(mouse.x, mouse.y, na.x, na.y, nb.x, nb.y);
      let alpha = 0.22; // higher base opacity for clear visibility
      let lineW = 1.0;

      if (d < 120) {
        const factor = 1 - d / 120;
        alpha += factor * 0.35; // lines light up up to 0.57
        lineW += factor * 0.8;  // lines thicken up to 1.8px
      }

      ctx.strokeStyle = `rgba(59, 130, 246, ${alpha})`;
      ctx.lineWidth   = lineW;
      ctx.beginPath();
      ctx.moveTo(na.x, na.y);
      ctx.lineTo(nb.x, nb.y);
      ctx.stroke();
    });

    /* ── 3. Draw signal particles travelling along lines ── */
    for (let i = signals.length - 1; i >= 0; i--) {
      const s = signals[i];
      s.t += s.speed;
      if (s.t >= 1) {
        signals.splice(i, 1);
        continue;
      }

      const na = nodeMap[s.from];
      const nb = nodeMap[s.to];
      if (!na || !nb) { signals.splice(i, 1); continue; }

      const sx = na.x + (nb.x - na.x) * s.t;
      const sy = na.y + (nb.y - na.y) * s.t;

      ctx.shadowColor = 'rgba(59, 130, 246, 0.9)';
      ctx.shadowBlur  = 10;
      ctx.fillStyle   = 'rgba(59, 130, 246, 0.8)';
      ctx.beginPath();
      ctx.arc(sx, sy, 2.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
    }

    /* ── 4. Draw nodes ── */
    for (let i = 0; i < nodeEntries.length; i++) {
      const n = nodeEntries[i];

      /* ── Outer pulsing ring (sine wave animated) ── */
      const phase  = n.glow % (Math.PI * 2);
      const pulse  = (Math.sin(phase) + 1) * 0.5;
      const ringR  = n.r + pulse * 14;
      const ringA  = 0.2 * (1 - pulse * 0.7);

      ctx.strokeStyle = `rgba(59, 130, 246, ${ringA})`;
      ctx.lineWidth   = 1;
      ctx.beginPath();
      ctx.arc(n.x, n.y, ringR, 0, Math.PI * 2);
      ctx.stroke();

      /* ── Second slower outer boundary ring ── */
      const phase2 = (n.glow * 0.6) % (Math.PI * 2);
      const pulse2 = (Math.sin(phase2) + 1) * 0.5;
      const ringR2 = n.r + pulse2 * 22;

      ctx.strokeStyle = `rgba(59, 130, 246, ${0.07 * (1 - pulse2)})`;
      ctx.lineWidth   = 0.8;
      ctx.beginPath();
      ctx.arc(n.x, n.y, ringR2, 0, Math.PI * 2);
      ctx.stroke();

      /* ── Solid blue core dot with glow ── */
      ctx.shadowColor = '#3b82f6';
      ctx.shadowBlur  = 12;
      ctx.fillStyle   = 'rgba(59, 130, 246, 0.85)';
      ctx.beginPath();
      ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;

      /* ── Node label ── */
      ctx.fillStyle    = `rgba(148, 163, 184, ${0.22 + pulse * 0.1})`;
      ctx.font         = '9px "Share Tech Mono", monospace';
      ctx.textAlign    = 'center';
      ctx.textBaseline = 'top';
      ctx.fillText(n.label, n.x, n.y + n.r + 10);
    }

    ctx.restore();
  }


  /* ════════════════════════════════════════════════════════════════
     LAYER 4 — DATA STREAMS / SHOOTING STARS
     Spawn every ~2.8s in horizontal or vertical paths.
     Speed: 8px – 22px per frame with fading tail linear gradients.
     Fade in/out over lifetime.
     ════════════════════════════════════════════════════════════════ */
  const streams = [];

  function spawnStream() {
    const horiz = Math.random() > 0.45;
    const speed = Math.random() * 14 + 8;          // 8 – 22px per frame
    const fwd   = Math.random() > 0.5;

    streams.push({
      x:    horiz ? (fwd ? -40 : W + 40) : Math.random() * W,
      y:    horiz ? Math.random() * H     : (fwd ? -40 : H + 40),
      vx:   horiz ? (fwd ? speed : -speed) : 0,
      vy:   horiz ? 0 : (fwd ? speed : -speed),
      tail: Math.random() * 18 + 10,
      lw:   Math.random() * 1.2 + 0.4,
      a:    Math.random() * 0.35 + 0.12,
      life: 0,
    });
  }

  /* Spawn every ~2.8 seconds */
  setInterval(() => {
    if (Math.random() < 0.45) spawnStream();
  }, 2800);

  function drawStreams() {
    ctx.save();
    for (let i = streams.length - 1; i >= 0; i--) {
      const s = streams[i];
      s.x    += s.vx;
      s.y    += s.vy;
      s.life += 0.012;

      /* Remove if off-screen or lifetime exceeded */
      if (s.x < -60 || s.x > W + 60 || s.y < -60 || s.y > H + 60 || s.life > 1) {
        streams.splice(i, 1);
        continue;
      }

      /* Fade in/out over lifetime */
      let alpha = s.a;
      if (s.life < 0.2) alpha *= s.life / 0.2;        // fade in
      if (s.life > 0.8) alpha *= (1 - s.life) / 0.2;  // fade out

      /* Tail linear gradient */
      const grad = ctx.createLinearGradient(
        s.x, s.y,
        s.x - s.vx * s.tail,
        s.y - s.vy * s.tail
      );
      grad.addColorStop(0, `rgba(59, 130, 246, ${alpha})`);
      grad.addColorStop(1, `rgba(59, 130, 246, 0)`);

      ctx.strokeStyle = grad;
      ctx.lineWidth   = s.lw;
      ctx.beginPath();
      ctx.moveTo(s.x, s.y);
      ctx.lineTo(s.x - s.vx * s.tail, s.y - s.vy * s.tail);
      ctx.stroke();
    }
    ctx.restore();
  }


  /* ════════════════════════════════════════════════════════════════
     LAYER 5 — RIPPLES
     • Click ripples: expanding circle from click location,
       max radius = half screen width, speed 5px/frame, fading alpha.
     • Cursor micro-ripples: 4% probability on mousemove, max r=28px.
     • Autonomous center pulse: spawns every 8 seconds from center.
     ════════════════════════════════════════════════════════════════ */
  const ripples = [];

  /* Click ripples */
  function spawnClickRipple(x, y) {
    ripples.push({
      x:     x,
      y:     y,
      r:     0,
      maxR:  Math.max(W, H) * 0.5,
      speed: 5,
      a:     0.55
    });
  }

  /* Cursor micro-ripples — 4% probability on mousemove */
  window.addEventListener('mousemove', e => {
    if (Math.random() < 0.04) {
      ripples.push({
        x:     e.clientX,
        y:     e.clientY,
        r:     2,
        maxR:  28,
        speed: 0.8,
        a:     0.12
      });
    }
  });

  /* Autonomous center pulse every 8 seconds */
  setInterval(() => {
    ripples.push({
      x:     W * 0.5,
      y:     H * 0.5,
      r:     0,
      maxR:  Math.min(W, H) * 0.6,
      speed: 3,
      a:     0.18
    });
  }, 8000);

  function drawRipples() {
    ctx.save();
    for (let i = ripples.length - 1; i >= 0; i--) {
      const rp = ripples[i];
      rp.r += rp.speed;
      rp.a -= 0.008;

      if (rp.a <= 0 || rp.r >= rp.maxR) {
        ripples.splice(i, 1);
        continue;
      }

      ctx.strokeStyle = `rgba(59, 130, 246, ${rp.a})`;
      ctx.lineWidth   = 1;
      ctx.beginPath();
      ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }


  /* ════════════════════════════════════════════════════════════════
     LAYER 6 — CLICK BURST PARTICLES
     On click, spawn 12 radial spark particles with initial
     velocities, friction factor 0.9, decay rate, and blue glow
     (shadowBlur: 6).
     ════════════════════════════════════════════════════════════════ */
  const bursts = [];

  function spawnClickBurst(x, y) {
    for (let i = 0; i < 12; i++) {
      const angle = (Math.PI * 2 * i) / 12;
      const speed = Math.random() * 3 + 1.5;
      bursts.push({
        x:    x,
        y:    y,
        vx:   Math.cos(angle) * speed,
        vy:   Math.sin(angle) * speed,
        r:    Math.random() * 2 + 1,
        a:    0.8,
        life: 1,
      });
    }
  }

  function drawBursts() {
    ctx.save();
    for (let i = bursts.length - 1; i >= 0; i--) {
      const b = bursts[i];

      /* Apply velocity with friction factor 0.9 */
      b.x  += b.vx;
      b.y  += b.vy;
      b.vx *= 0.9;
      b.vy *= 0.9;

      /* Decay rate */
      b.life -= 0.035;
      b.a     = b.life * 0.8;

      if (b.life <= 0) {
        bursts.splice(i, 1);
        continue;
      }

      /* Blue glow (shadowBlur: 6) */
      ctx.shadowColor = 'rgba(59, 130, 246, 0.8)';
      ctx.shadowBlur  = 6;
      ctx.fillStyle   = `rgba(96, 165, 250, ${b.a})`;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r * b.life, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
    }
    ctx.restore();
  }


  /* ════════════════════════════════════════════════════════════════
     LAYER 7 — CURSOR TRAIL
     Track last 18 cursor coordinate history points.
     Draw connected path segments with decreasing alpha
     and decreasing line thickness toward tail.
     ════════════════════════════════════════════════════════════════ */
  const trail     = [];
  const TRAIL_LEN = 18;

  window.addEventListener('mousemove', e => {
    trail.push({ x: e.clientX, y: e.clientY });
    if (trail.length > TRAIL_LEN) trail.shift();
  });

  function drawTrail() {
    if (trail.length < 2) return;
    ctx.save();

    for (let i = 1; i < trail.length; i++) {
      /* Decreasing alpha toward tail (oldest = most transparent) */
      const progress = i / trail.length;
      const alpha    = progress * 0.25;
      /* Decreasing line thickness toward tail */
      const lineW    = progress * 2;

      ctx.strokeStyle = `rgba(59, 130, 246, ${alpha})`;
      ctx.lineWidth   = lineW;
      ctx.beginPath();
      ctx.moveTo(trail[i - 1].x, trail[i - 1].y);
      ctx.lineTo(trail[i].x,     trail[i].y);
      ctx.stroke();
    }

    ctx.restore();
  }


  /* ════════════════════════════════════════════════════════════════
     CORE RENDER LOOP
     requestAnimationFrame with translucent fill for motion blur.
     Smooth cursor position interpolation: 0.09 lerp factor.
     ════════════════════════════════════════════════════════════════ */
  const startTime = performance.now();

  function tick() {
    const t = performance.now() - startTime;

    /* Smooth cursor position interpolation */
    mouse.x += (mouse.tx - mouse.x) * 0.09;
    mouse.y += (mouse.ty - mouse.y) * 0.09;

    /* Translucent fill for motion blur effect */
    ctx.fillStyle = 'rgba(0, 0, 0, 0.88)';
    ctx.fillRect(0, 0, W, H);

    /* Draw all 7 layers in depth order */
    drawGrid(t);          // Layer 1 — Parallax Grid
    drawParticles();      // Layer 2 — Dust / Star Particles
    drawNetwork(t);       // Layer 3 — Network Nodes & Connections
    drawStreams();         // Layer 4 — Data Streams / Shooting Stars
    drawRipples();        // Layer 5 — Ripples
    drawBursts();         // Layer 6 — Click Burst Particles
    drawTrail();          // Layer 7 — Cursor Trail

    requestAnimationFrame(tick);
  }

  requestAnimationFrame(tick);

})();
