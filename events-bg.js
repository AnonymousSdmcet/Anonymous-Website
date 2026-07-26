/* =================================================================
   ANONYMOUS HQ — EVENTS PAGE · 3D INTERACTIVE BACKGROUND ENGINE
   Full port of the home page ambient-canvas system, adapted for a
   scrollable page. No loading phase — instantly active on load.
   Features: parallax grid · network nodes & connections · signal
   particles · cursor ripples · data stream shooting stars ·
   mouse-pull force field · click ripple waves.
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
  const mouse = { x: W / 2, y: H / 2, tx: W / 2, ty: H / 2, down: false };
  const cam   = { x: 0, y: 0, z: 1 }; // z = zoom (kept at 1 for scroll page)

  /* ── Resize ────────────────────────────────────────────────────── */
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

  window.addEventListener('click', e => {
    spawnClickRipple(e.clientX, e.clientY);
    spawnClickBurst(e.clientX, e.clientY);
  });

  /* ════════════════════════════════════════════════════════════════
     LAYER 1 — PARALLAX GRID
     Drifts slowly over time + follows cursor with subtle parallax
     ════════════════════════════════════════════════════════════════ */
  const GRID_SIZE   = 80;
  const GRID_COLOR  = 'rgba(59, 130, 246, 0.028)';

  function drawGrid(t) {
    ctx.save();
    ctx.strokeStyle = GRID_COLOR;
    ctx.lineWidth = 1;

    /* Autonomous time-based drift so the grid always moves slightly */
    const driftX = (t * 0.018) % GRID_SIZE;
    const driftY = (t * 0.012) % GRID_SIZE;

    /* Cursor parallax — very subtle */
    const pxX = (mouse.x - W * 0.5) * 0.025 + driftX;
    const pxY = (mouse.y - H * 0.5) * 0.025 + driftY;

    /* Horizontal lines */
    for (let y = -GRID_SIZE; y < H + GRID_SIZE; y += GRID_SIZE) {
      ctx.beginPath();
      ctx.moveTo(0,  y + pxY);
      ctx.lineTo(W,  y + pxY);
      ctx.stroke();
    }
    /* Vertical lines */
    for (let x = -GRID_SIZE; x < W + GRID_SIZE; x += GRID_SIZE) {
      ctx.beginPath();
      ctx.moveTo(x + pxX, 0);
      ctx.lineTo(x + pxX, H);
      ctx.stroke();
    }

    /* Perspective vanishing-point effect: central brighter cross */
    const cx = W * 0.5, cy = H * 0.5;
    const crossGrad = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.min(W, H) * 0.45);
    crossGrad.addColorStop(0,   'rgba(59,130,246,0.06)');
    crossGrad.addColorStop(0.5, 'rgba(59,130,246,0.015)');
    crossGrad.addColorStop(1,   'rgba(59,130,246,0)');
    ctx.fillStyle = crossGrad;
    ctx.fillRect(0, 0, W, H);

    ctx.restore();
  }

  /* ════════════════════════════════════════════════════════════════
     LAYER 2 — STAR / DUST PARTICLES (parallax depth)
     ════════════════════════════════════════════════════════════════ */
  const PARTICLE_COUNT = 90;
  const particles = [];

  function initParticles() {
    particles.length = 0;
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      particles.push(makeParticle());
    }
  }

  function makeParticle(forceX, forceY) {
    return {
      x:     forceX !== undefined ? forceX : Math.random() * W,
      y:     forceY !== undefined ? forceY : Math.random() * H,
      vx:    (Math.random() - 0.5) * 0.18,
      vy:    (Math.random() - 0.5) * 0.18,
      r:     Math.random() * 1.5 + 0.3,
      a:     Math.random() * 0.35 + 0.08,
      depth: Math.random() * 1.8 + 0.4,
    };
  }

  initParticles();

  function drawParticles() {
    const cursorInfluenceX = (mouse.x - W * 0.5) * 0.04;
    const cursorInfluenceY = (mouse.y - H * 0.5) * 0.04;

    particles.forEach(p => {
      p.x += p.vx;
      p.y += p.vy;

      if (p.x < 0) p.x = W;
      if (p.x > W) p.x = 0;
      if (p.y < 0) p.y = H;
      if (p.y > H) p.y = 0;

      const px = p.x + cursorInfluenceX * p.depth;
      const py = p.y + cursorInfluenceY * p.depth;

      ctx.beginPath();
      ctx.arc(px, py, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255,255,255,${p.a})`;
      ctx.fill();
    });
  }

  /* ════════════════════════════════════════════════════════════════
     LAYER 3 — NETWORK NODES & CONNECTIONS
     Topology mirrors the home page HUD spider-web pattern, but
     positioned across the full scrollable background area.
     ════════════════════════════════════════════════════════════════ */

  /* Node layout — percentage positions (of viewport W × H) */
  const NODE_DEFS = [
    { id: 'events',     px: 0.50, py: 0.22, label: 'EVENTS HQ'    },
    { id: 'ctf',        px: 0.15, py: 0.32, label: 'CTF OPS'      },
    { id: 'intel',      px: 0.85, py: 0.32, label: 'INTEL FEED'   },
    { id: 'recon',      px: 0.12, py: 0.72, label: 'RECON'        },
    { id: 'lab',        px: 0.33, py: 0.82, label: 'CYBER LAB'    },
    { id: 'forensics',  px: 0.67, py: 0.82, label: 'FORENSICS'    },
    { id: 'vault',      px: 0.88, py: 0.72, label: 'VAULT'        },
  ];

  /* Adjacency list */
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
        px:    def.px,
        py:    def.py,
        label: def.label,
        glow:  Math.random() * Math.PI * 2, // randomise pulse phase
        r:     4,
      };
    });
  }
  buildNodes();

  /* Signal particles (travel along connection lines) */
  const signals = [];

  function spawnSignal(fromId, toId) {
    signals.push({ from: fromId, to: toId, t: 0, speed: 0.005 + Math.random() * 0.006 });
  }

  /* Auto-spawn signals periodically */
  setInterval(() => {
    const pick = CONN_DEFS[Math.floor(Math.random() * CONN_DEFS.length)];
    spawnSignal(pick[0], pick[1]);
    /* Occasionally reverse direction */
    if (Math.random() < 0.35) spawnSignal(pick[1], pick[0]);
  }, 1800);

  function drawNetwork(t) {
    ctx.save();

    /* ── Connection lines ── */
    CONN_DEFS.forEach(([a, b]) => {
      const na = nodeMap[a], nb = nodeMap[b];
      if (!na || !nb) return;

      /* Base line */
      ctx.strokeStyle = 'rgba(59,130,246,0.09)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(na.x, na.y);
      ctx.lineTo(nb.x, nb.y);
      ctx.stroke();
    });

    /* ── Signals on lines ── */
    for (let i = signals.length - 1; i >= 0; i--) {
      const s = signals[i];
      s.t += s.speed;
      if (s.t >= 1) { signals.splice(i, 1); continue; }

      const na = nodeMap[s.from], nb = nodeMap[s.to];
      const sx = na.x + (nb.x - na.x) * s.t;
      const sy = na.y + (nb.y - na.y) * s.t;

      ctx.shadowColor  = 'rgba(59,130,246,0.9)';
      ctx.shadowBlur   = 10;
      ctx.fillStyle    = 'rgba(59,130,246,0.8)';
      ctx.beginPath();
      ctx.arc(sx, sy, 2.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur   = 0;
    }

    /* ── Nodes ── */
    Object.values(nodeMap).forEach(n => {
      n.glow += 0.018;

      /* Outer pulse ring */
      const phase   = n.glow % (Math.PI * 2);
      const pulse   = (Math.sin(phase) + 1) * 0.5;
      const ringR   = n.r + pulse * 14;
      const ringA   = 0.2 * (1 - pulse * 0.7);
      ctx.strokeStyle = `rgba(59,130,246,${ringA})`;
      ctx.lineWidth   = 1;
      ctx.beginPath();
      ctx.arc(n.x, n.y, ringR, 0, Math.PI * 2);
      ctx.stroke();

      /* Second slower ring */
      const phase2  = (n.glow * 0.6) % (Math.PI * 2);
      const pulse2  = (Math.sin(phase2) + 1) * 0.5;
      const ringR2  = n.r + pulse2 * 22;
      ctx.strokeStyle = `rgba(59,130,246,${0.07 * (1 - pulse2)})`;
      ctx.lineWidth   = 0.8;
      ctx.beginPath();
      ctx.arc(n.x, n.y, ringR2, 0, Math.PI * 2);
      ctx.stroke();

      /* Core dot glow */
      ctx.shadowColor = 'rgba(59,130,246,0.7)';
      ctx.shadowBlur  = 12;
      ctx.fillStyle   = 'rgba(59,130,246,0.85)';
      ctx.beginPath();
      ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur  = 0;

      /* Cursor pull: nodes subtly drift toward cursor */
      const dx = mouse.x - n.x;
      const dy = mouse.y - n.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < 200) {
        const force = (1 - dist / 200) * 0.25;
        n.x += dx * force * 0.012;
        n.y += dy * force * 0.012;
      } else {
        /* Drift back to home position gently */
        n.x += (n.px * W - n.x) * 0.015;
        n.y += (n.py * H - n.y) * 0.015;
      }
    });

    ctx.restore();
  }

  /* ════════════════════════════════════════════════════════════════
     LAYER 4 — DATA STREAMS / SHOOTING STARS
     ════════════════════════════════════════════════════════════════ */
  const streams = [];

  function spawnStream() {
    const horiz  = Math.random() > 0.45;
    const speed  = Math.random() * 14 + 8;
    const fwd    = Math.random() > 0.5;
    streams.push({
      x:     horiz ? (fwd ? -40 : W + 40) : Math.random() * W,
      y:     horiz ? Math.random() * H     : (fwd ? -40 : H + 40),
      vx:    horiz ? (fwd ? speed : -speed) : 0,
      vy:    horiz ? 0 : (fwd ? speed : -speed),
      tail:  Math.random() * 18 + 10,
      lw:    Math.random() * 1.2 + 0.4,
      a:     Math.random() * 0.35 + 0.12,
      life:  0,
    });
  }

  setInterval(() => { if (Math.random() < 0.45) spawnStream(); }, 2800);

  function drawStreams() {
    ctx.save();
    for (let i = streams.length - 1; i >= 0; i--) {
      const s = streams[i];
      s.x    += s.vx;
      s.y    += s.vy;
      s.life += 0.012;

      if (s.x < -60 || s.x > W + 60 || s.y < -60 || s.y > H + 60 || s.life > 1) {
        streams.splice(i, 1);
        continue;
      }

      let alpha = s.a;
      if (s.life < 0.2) alpha *= s.life / 0.2;
      if (s.life > 0.8) alpha *= (1 - s.life) / 0.2;

      const grad = ctx.createLinearGradient(s.x, s.y, s.x - s.vx * s.tail, s.y - s.vy * s.tail);
      grad.addColorStop(0, `rgba(59,130,246,${alpha})`);
      grad.addColorStop(1, `rgba(59,130,246,0)`);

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
     LAYER 5 — RIPPLES (click + occasional autonomous)
     ════════════════════════════════════════════════════════════════ */
  const ripples = [];

  function spawnClickRipple(x, y) {
    ripples.push({ x, y, r: 0, maxR: Math.max(W, H) * 0.5, speed: 5, a: 0.55 });
  }

  /* Cursor movement micro-ripples */
  window.addEventListener('mousemove', e => {
    if (Math.random() < 0.04) {
      ripples.push({ x: e.clientX, y: e.clientY, r: 2, maxR: 28, speed: 0.8, a: 0.12 });
    }
  });

  /* Autonomous pulse from centre every 8 s */
  setInterval(() => {
    ripples.push({ x: W * 0.5, y: H * 0.5, r: 0, maxR: Math.min(W, H) * 0.6, speed: 3, a: 0.18 });
  }, 8000);

  function drawRipples() {
    ctx.save();
    for (let i = ripples.length - 1; i >= 0; i--) {
      const rp = ripples[i];
      rp.r  += rp.speed;
      rp.a  -= 0.008;
      if (rp.a <= 0 || rp.r >= rp.maxR) { ripples.splice(i, 1); continue; }
      ctx.strokeStyle = `rgba(59,130,246,${rp.a})`;
      ctx.lineWidth   = 1;
      ctx.beginPath();
      ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  /* ════════════════════════════════════════════════════════════════
     LAYER 6 — CLICK BURST PARTICLES (sparks on click)
     ════════════════════════════════════════════════════════════════ */
  const bursts = [];

  function spawnClickBurst(x, y) {
    for (let i = 0; i < 12; i++) {
      const angle = (Math.PI * 2 * i) / 12;
      const speed = Math.random() * 3 + 1.5;
      bursts.push({
        x, y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        r:  Math.random() * 2 + 1,
        a:  0.8,
        life: 1,
      });
    }
  }

  function drawBursts() {
    ctx.save();
    for (let i = bursts.length - 1; i >= 0; i--) {
      const b = bursts[i];
      b.x    += b.vx;
      b.y    += b.vy;
      b.vx   *= 0.9;
      b.vy   *= 0.9;
      b.life -= 0.035;
      b.a     = b.life * 0.8;
      if (b.life <= 0) { bursts.splice(i, 1); continue; }

      ctx.shadowColor = 'rgba(59,130,246,0.8)';
      ctx.shadowBlur  = 6;
      ctx.fillStyle   = `rgba(96,165,250,${b.a})`;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r * b.life, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur  = 0;
    }
    ctx.restore();
  }

  /* ════════════════════════════════════════════════════════════════
     LAYER 7 — CURSOR TRAIL (subtle neon streak)
     ════════════════════════════════════════════════════════════════ */
  const trail = [];
  const TRAIL_LEN = 18;

  window.addEventListener('mousemove', e => {
    trail.push({ x: e.clientX, y: e.clientY, a: 0.4 });
    if (trail.length > TRAIL_LEN) trail.shift();
  });

  function drawTrail() {
    if (trail.length < 2) return;
    ctx.save();
    for (let i = 1; i < trail.length; i++) {
      const a  = (i / trail.length) * 0.25;
      const lw = (i / trail.length) * 2;
      ctx.strokeStyle = `rgba(59,130,246,${a})`;
      ctx.lineWidth   = lw;
      ctx.beginPath();
      ctx.moveTo(trail[i - 1].x, trail[i - 1].y);
      ctx.lineTo(trail[i].x,     trail[i].y);
      ctx.stroke();
    }
    ctx.restore();
  }

  /* ════════════════════════════════════════════════════════════════
     CORE RENDER LOOP
     ════════════════════════════════════════════════════════════════ */
  let startTime = performance.now();

  function tick() {
    const t = performance.now() - startTime;

    /* Smooth cursor lag */
    mouse.x += (mouse.tx - mouse.x) * 0.09;
    mouse.y += (mouse.ty - mouse.y) * 0.09;

    /* Dark base — semi-transparent to create motion blur / trails */
    ctx.fillStyle = 'rgba(0,0,0,0.88)';
    ctx.fillRect(0, 0, W, H);

    /* Draw layers in depth order */
    drawGrid(t);
    drawStreams();
    drawParticles();
    drawNetwork(t);
    drawRipples();
    drawBursts();
    drawTrail();

    requestAnimationFrame(tick);
  }

  requestAnimationFrame(tick);

})();
