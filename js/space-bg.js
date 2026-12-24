/* ==========================================================================
   ANONYMOUS SDMCET — Global 3D Space Background (#space-canvas)
   Works via classic <script defer> (including file://) and <script type="module">
   ========================================================================== */
(function () {
  'use strict';

  const CANVAS_ID = 'space-canvas';
  const VOID_COLOR = 0x050608;
  const VOID_HEX = '#050608';
  const Z_MIN = -160.0;
  const Z_MAX = 18.0;
  const Z_SPAN = Z_MAX - Z_MIN; // 178.0

  let activeInstance = null;
  let initPromise = null;

  function ensureSpaceCanvas() {
    let canvas = document.getElementById(CANVAS_ID);
    let created = false;
    if (!canvas) {
      canvas = document.createElement('canvas');
      canvas.id = CANVAS_ID;
      canvas.setAttribute('aria-hidden', 'true');
      document.body.prepend(canvas);
      created = true;
    }

    Object.assign(canvas.style, {
      position: 'fixed',
      inset: '0',
      width: '100vw',
      height: '100vh',
      zIndex: '0',
      pointerEvents: 'none',
      background: VOID_HEX,
      display: 'block'
    });

    return { canvas, created };
  }

  const VERTEX_SHADER = /* glsl */ `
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

      // Seamless infinite Z-axis looping across [-160, +18]
      pos.z = mod(pos.z + uScrollZ - (${Z_MIN.toFixed(1)}), ${Z_SPAN.toFixed(1)}) + (${Z_MIN.toFixed(1)});

      // Fade cleanly before reaching camera near-plane (cam z ~ 13.8..16) and far horizon
      float nearFade = 1.0 - smoothstep(0.0, 11.5, pos.z);
      float farFade = smoothstep(-160.0, -108.0, pos.z);
      float twinkle = 0.78 + 0.22 * sin(uTime * aSpeed + aPhase);

      vAlpha = nearFade * farFade * twinkle;
      vColor = aColor;
      vBokeh = aBokeh;

      vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
      gl_Position = projectionMatrix * mvPosition;

      // Radial screen-space direction for scroll-velocity & optical warp elongation
      vec2 ndc = gl_Position.xy / max(0.0001, abs(gl_Position.w));
      float radialLen = length(ndc);
      vDir = radialLen > 0.001 ? normalize(ndc) : vec2(0.0, 1.0);

      float velNorm = clamp(abs(uScrollVel) * 0.055 + abs(uWarpVelocity) * 0.075, 0.0, 1.0);
      vStretch = velNorm * (0.35 + 0.65 * clamp(radialLen, 0.0, 1.2)) * (1.0 - aBokeh * 0.5);

      float depthScale = 96.0 / max(10.0, -mvPosition.z);
      float basePointSize = aSize * uPixelRatio * depthScale;
      float ptSize = clamp(basePointSize * (1.0 + vStretch * 2.4), 1.6 * uPixelRatio, 38.0);
      vPointSize = ptSize;
      gl_PointSize = ptSize;
    }
  `;

  const FRAGMENT_SHADER = /* glsl */ `
    varying vec3 vColor;
    varying float vAlpha;
    varying float vBokeh;
    varying float vStretch;
    varying vec2 vDir;
    varying float vPointSize;

    void main() {
      if (vAlpha <= 0.002) discard;

      vec2 uv = gl_PointCoord - 0.5;
      // Flip Y for gl_PointCoord -> screen space alignment
      uv.y = -uv.y;

      // Project onto radial direction for clean velocity-linked elongation
      vec2 dir = vDir;
      vec2 perp = vec2(-dir.y, dir.x);
      float along = dot(uv, dir);
      float across = dot(uv, perp);

      float stretchFactor = 1.0 + vStretch * 2.8;
      vec2 warped = vec2(along / stretchFactor, across);
      float d = length(warped) * (1.0 + vStretch * 0.6);

      if (d > 0.5) discard;

      float falloff;
      if (vBokeh > 0.5) {
        // Soft defocused foreground bokeh mote
        float outer = 1.0 - smoothstep(0.08, 0.5, d);
        float inner = exp(-d * d * 10.0) * 0.36;
        falloff = outer * 0.34 + inner;
      } else {
        // Resolution-aware pinpoint star core so small points never vanish between texels
        float smallBoost = 1.0 - smoothstep(1.8, 5.5, vPointSize);
        float coreExp = mix(22.0, 9.0, smallBoost);
        float core = exp(-d * d * coreExp);
        float halo = (1.0 - smoothstep(0.0, 0.5, d)) * mix(0.32, 0.55, smallBoost);
        falloff = core + halo;
      }

      float finalAlpha = min(1.0, vAlpha * falloff * 0.72 * (1.0 - vStretch * 0.12));
      gl_FragColor = vec4(vColor, finalAlpha);
    }
  `;

  function initCanvas2DFallback(canvas, created, prefersReduced) {
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    const STAR_COUNT = 220;
    const stars = Array.from({ length: STAR_COUNT }, (_, i) => ({
      x: (Math.random() - 0.5) * 2.6,
      y: (Math.random() - 0.5) * 2.0,
      z: Math.random() * 1.0 + 0.04,
      size: i % 18 === 0 ? 2.4 : 0.85 + Math.random() * 1.25,
      blue: i % 7 === 0,
      phase: Math.random() * Math.PI * 2
    }));

    let w = Math.max(1, window.innerWidth);
    let h = Math.max(1, window.innerHeight);
    let pr = Math.min(window.devicePixelRatio || 1, 2);

    function resize() {
      w = Math.max(1, window.innerWidth);
      h = Math.max(1, window.innerHeight);
      pr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(w * pr);
      canvas.height = Math.floor(h * pr);
      ctx.setTransform(pr, 0, 0, pr, 0, 0);
    }
    resize();

    let targetScrollY = window.scrollY || 0;
    let dampedScrollY = targetScrollY;
    let warpVel = 0;
    let depthNudgeVel = 0;
    const pointer = { targetX: 0, targetY: 0, x: 0, y: 0 };
    let lastNow = performance.now();
    let rafId = null;
    let destroyed = false;

    function triggerWarpBurst(direction) {
      if (prefersReduced || destroyed) return;
      warpVel = (direction < 0 ? -1 : 1) * 18.0;
    }

    function nudgeDepth(direction) {
      if (prefersReduced || destroyed) return;
      const mag = typeof direction === 'number' && Number.isFinite(direction)
        ? Math.max(-3, Math.min(3, direction))
        : 1;
      if (mag === 0) return;
      depthNudgeVel = Math.max(-24, Math.min(24, depthNudgeVel + mag * 11.0));
    }

    function onPointerMove(e) {
      pointer.targetX = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
      pointer.targetY = (e.clientY / Math.max(1, window.innerHeight)) * 2 - 1;
    }

    function onScroll() {
      targetScrollY = window.scrollY || 0;
    }

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', resize, { passive: true });

    function tick(now) {
      if (destroyed || document.hidden) {
        rafId = null;
        return;
      }
      const dt = Math.min(0.05, Math.max(0.001, (now - lastNow) * 0.001));
      lastNow = now;

      pointer.x += (pointer.targetX - pointer.x) * 0.065;
      pointer.y += (pointer.targetY - pointer.y) * 0.065;
      const prevScroll = dampedScrollY;
      dampedScrollY += (targetScrollY - dampedScrollY) * 0.08;
      const scrollDelta = (dampedScrollY - prevScroll) * 0.0004;

      if (!prefersReduced) {
        warpVel *= Math.exp(-dt * 5.2);
        depthNudgeVel *= Math.exp(-dt * 4.4);
      } else {
        warpVel = 0;
        depthNudgeVel = 0;
      }

      const zStep = prefersReduced
        ? 0
        : dt * 0.012 + scrollDelta + (warpVel * 0.002 + depthNudgeVel * 0.0015) * dt;

      ctx.fillStyle = VOID_HEX;
      ctx.fillRect(0, 0, w, h);

      const cx = w * 0.5;
      const cy = h * 0.5;
      const scale = Math.max(w, h) * 0.62;

      for (let i = 0; i < STAR_COUNT; i++) {
        const s = stars[i];
        s.z -= zStep;
        if (s.z <= 0.03) s.z += 1.0;
        if (s.z > 1.03) s.z -= 1.0;

        const invZ = 1 / s.z;
        const sx = cx + (s.x - pointer.x * 0.08) * invZ * scale * 0.45;
        const sy = cy + (s.y - pointer.y * 0.06) * invZ * scale * 0.45;
        if (sx < -10 || sx > w + 10 || sy < -10 || sy > h + 10) continue;

        const depthAlpha = Math.min(1, (1.03 - s.z) * 1.4) * Math.min(1, s.z * 7.0);
        const twinkle = 0.8 + 0.2 * Math.sin(now * 0.002 + s.phase);
        const alpha = Math.max(0.05, Math.min(0.95, depthAlpha * twinkle));
        const r = Math.max(0.6, s.size * Math.min(2.2, invZ * 0.35));

        ctx.fillStyle = s.blue
          ? `rgba(147, 197, 253, ${alpha.toFixed(3)})`
          : `rgba(226, 232, 240, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(sx, sy, r, 0, Math.PI * 2);
        ctx.fill();
      }

      rafId = requestAnimationFrame(tick);
    }

    function onVisibilityChange() {
      if (document.hidden) {
        if (rafId !== null) {
          cancelAnimationFrame(rafId);
          rafId = null;
        }
      } else if (!destroyed && rafId === null) {
        lastNow = performance.now();
        rafId = requestAnimationFrame(tick);
      }
    }
    document.addEventListener('visibilitychange', onVisibilityChange);

    if (!document.hidden) {
      rafId = requestAnimationFrame(tick);
    }

    function destroy() {
      if (destroyed) return;
      destroyed = true;
      if (rafId !== null) cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      if (created && canvas.parentNode) canvas.parentNode.removeChild(canvas);
      activeInstance = null;
      window.__anonSpaceBg = null;
    }

    activeInstance = { destroy, triggerWarpBurst, nudgeDepth };
    window.__anonSpaceBg = activeInstance;
    return activeInstance;
  }

  async function resolveThree() {
    if (window.THREE && window.THREE.WebGLRenderer) {
      return window.THREE;
    }
    if (window.location.protocol !== 'file:') {
      try {
        return await import('../vendor/three.module.min.js');
      } catch (_) {}
      try {
        return await import('https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js');
      } catch (_) {}
    }
    return null;
  }

  function startWithThree(THREE, canvas, created, prefersReduced) {
    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: false,
        antialias: false,
        powerPreference: 'high-performance'
      });
    } catch (_) {
      return initCanvas2DFallback(canvas, created, prefersReduced);
    }

    renderer.setClearColor(VOID_COLOR, 1);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(window.innerWidth, window.innerHeight, false);

    const scene = new THREE.Scene();
    const BASE_FOV = 54;
    const camera = new THREE.PerspectiveCamera(
      BASE_FOV,
      window.innerWidth / Math.max(1, window.innerHeight),
      0.1,
      300
    );
    const BASE_Z = 16;
    const LOOK_TARGET = new THREE.Vector3(0, 0, -45);
    camera.position.set(0, 0, BASE_Z);
    camera.lookAt(LOOK_TARGET);

    // Build 3 Optical 3D Depth Strata (450 stars, evenly spaced)
    const STAR_COUNT = 450;
    const positions = new Float32Array(STAR_COUNT * 3);
    const sizes = new Float32Array(STAR_COUNT);
    const phases = new Float32Array(STAR_COUNT);
    const speeds = new Float32Array(STAR_COUNT);
    const bokehs = new Float32Array(STAR_COUNT);
    const colors = new Float32Array(STAR_COUNT * 3);

    const palette = [
      new THREE.Color('#f8fafc'),
      new THREE.Color('#e2e8f0'),
      new THREE.Color('#cbd5e1'),
      new THREE.Color('#94a3b8'),
      new THREE.Color('#93c5fd')
    ];

    for (let i = 0; i < STAR_COUNT; i++) {
      const r = i / STAR_COUNT;
      const i3 = i * 3;
      let col = palette[i % 4];

      if (r < 0.05) {
        // Stratum 1: Foreground Defocused Bokeh (~5%)
        positions[i3] = (Math.random() - 0.5) * 96;
        positions[i3 + 1] = (Math.random() - 0.5) * 66;
        positions[i3 + 2] = Z_MIN + Math.random() * Z_SPAN;
        sizes[i] = 2.6 + Math.random() * 2.2;
        bokehs[i] = 1.0;
        speeds[i] = 0.55 + Math.random() * 0.7;
        col = Math.random() > 0.35 ? palette[2] : palette[4];
      } else if (r < 0.38) {
        // Stratum 2: Mid-Field Crisp Pinpoint Stars (~33%)
        positions[i3] = (Math.random() - 0.5) * 155;
        positions[i3 + 1] = (Math.random() - 0.5) * 105;
        positions[i3 + 2] = Z_MIN + Math.random() * Z_SPAN;
        sizes[i] = 1.2 + Math.random() * 1.1;
        bokehs[i] = 0.0;
        speeds[i] = 0.8 + Math.random() * 1.4;
        col = Math.random() < 0.14 ? palette[4] : palette[Math.floor(Math.random() * 4)];
      } else {
        // Stratum 3: Evenly Distributed Deep Field (~62%)
        positions[i3] = (Math.random() - 0.5) * 240;
        positions[i3 + 1] = (Math.random() - 0.5) * 155;
        positions[i3 + 2] = Z_MIN + Math.random() * Z_SPAN;
        sizes[i] = 0.85 + Math.random() * 0.8;
        bokehs[i] = 0.0;
        speeds[i] = 0.7 + Math.random() * 1.6;
        col = Math.random() < 0.1 ? palette[4] : (Math.random() > 0.35 ? palette[1] : palette[3]);
      }

      phases[i] = Math.random() * Math.PI * 2;
      colors[i3] = col.r;
      colors[i3 + 1] = col.g;
      colors[i3 + 2] = col.b;
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
    geometry.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));
    geometry.setAttribute('aSpeed', new THREE.BufferAttribute(speeds, 1));
    geometry.setAttribute('aBokeh', new THREE.BufferAttribute(bokehs, 1));
    geometry.setAttribute('aColor', new THREE.BufferAttribute(colors, 3));

    const uniforms = {
      uTime: { value: 0 },
      uScrollZ: { value: 0 },
      uScrollVel: { value: 0 },
      uWarpVelocity: { value: 0 },
      uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 2) }
    };

    const material = new THREE.ShaderMaterial({
      uniforms,
      vertexShader: VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });

    const points = new THREE.Points(geometry, material);
    points.frustumCulled = false;
    scene.add(points);

    // Damped pointer, scroll & optical warp burst state
    const pointer = { targetX: 0, targetY: 0, x: 0, y: 0 };
    let targetScrollY = window.scrollY || 0;
    let dampedScrollY = targetScrollY;
    let prevDampedScrollY = targetScrollY;
    let dampedScrollVel = 0;
    let idleZ = 0;
    let warpVel = 0;
    let warpZ = 0;
    let depthNudgeVel = 0;
    let depthNudgeZ = 0;
    let fovSwell = 0;
    let rafId = null;
    let lastNow = performance.now();
    let destroyed = false;
    let contextLost = false;

    function triggerWarpBurst(direction) {
      if (prefersReduced || destroyed) return;
      const dir = direction < 0 ? -1 : 1;
      warpVel = dir * 18.0;
    }

    function nudgeDepth(direction) {
      if (prefersReduced || destroyed) return;
      const mag = typeof direction === 'number' && Number.isFinite(direction)
        ? Math.max(-3, Math.min(3, direction))
        : 1;
      if (mag === 0) return;
      depthNudgeVel = Math.max(-24, Math.min(24, depthNudgeVel + mag * 11.0));
    }

    function onPointerMove(e) {
      const w = Math.max(1, window.innerWidth);
      const h = Math.max(1, window.innerHeight);
      pointer.targetX = (e.clientX / w) * 2 - 1;
      pointer.targetY = (e.clientY / h) * 2 - 1;
    }

    function onScroll() {
      targetScrollY = window.scrollY || 0;
    }

    function onResize() {
      if (destroyed || contextLost) return;
      const w = Math.max(1, window.innerWidth);
      const h = Math.max(1, window.innerHeight);
      const pr = Math.min(window.devicePixelRatio || 1, 2);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(pr);
      renderer.setSize(w, h, false);
      uniforms.uPixelRatio.value = pr;
    }

    function onContextLost(e) {
      e.preventDefault();
      contextLost = true;
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    }

    function onContextRestored() {
      contextLost = false;
      onResize();
      if (!destroyed && !document.hidden && rafId === null) {
        lastNow = performance.now();
        rafId = requestAnimationFrame(tick);
      }
    }

    function onVisibilityChange() {
      if (document.hidden) {
        if (rafId !== null) {
          cancelAnimationFrame(rafId);
          rafId = null;
        }
      } else if (!destroyed && !contextLost && rafId === null) {
        lastNow = performance.now();
        rafId = requestAnimationFrame(tick);
      }
    }

    canvas.addEventListener('webglcontextlost', onContextLost);
    canvas.addEventListener('webglcontextrestored', onContextRestored);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });
    if (window.visualViewport) {
      window.visualViewport.addEventListener('resize', onResize, { passive: true });
    }
    document.addEventListener('visibilitychange', onVisibilityChange);

    function tick(now) {
      if (destroyed || document.hidden || contextLost) {
        rafId = null;
        return;
      }

      const dt = Math.min(0.05, Math.max(0.001, (now - lastNow) * 0.001));
      lastNow = now;

      if (!prefersReduced) {
        uniforms.uTime.value += dt;
        idleZ += dt * 1.65;
      }

      // Smoothly damped pointer tracking
      pointer.x += (pointer.targetX - pointer.x) * 0.065;
      pointer.y += (pointer.targetY - pointer.y) * 0.065;

      // Smoothly damped scroll depth + optical warp burst decay
      dampedScrollY += (targetScrollY - dampedScrollY) * 0.08;
      const rawVel = (dampedScrollY - prevDampedScrollY) / Math.max(0.008, dt);
      prevDampedScrollY = dampedScrollY;
      dampedScrollVel += (rawVel * 0.015 - dampedScrollVel) * 0.12;

      if (!prefersReduced && Math.abs(warpVel) > 0.005) {
        warpZ += warpVel * dt * 2.2;
        warpVel *= Math.exp(-dt * 5.2);
        if (Math.abs(warpVel) < 0.01) warpVel = 0;
      } else {
        warpVel = 0;
      }

      if (!prefersReduced && Math.abs(depthNudgeVel) > 0.005) {
        depthNudgeZ += depthNudgeVel * dt * 2.1;
        depthNudgeVel *= Math.exp(-dt * 4.2);
        if (Math.abs(depthNudgeVel) < 0.01) depthNudgeVel = 0;
      } else {
        depthNudgeVel = 0;
      }

      const combinedWarp = Math.abs(warpVel) + Math.abs(depthNudgeVel) * 0.5;
      const targetFovBoost = prefersReduced ? 0 : Math.min(4.5, (combinedWarp / 18.0) * 4.5);
      fovSwell += (targetFovBoost - fovSwell) * Math.min(1, dt * 14);
      if (Math.abs(camera.fov - (BASE_FOV + fovSwell)) > 0.01) {
        camera.fov = BASE_FOV + fovSwell;
        camera.updateProjectionMatrix();
      }

      uniforms.uScrollZ.value = dampedScrollY * 0.025 + idleZ + warpZ + depthNudgeZ;
      uniforms.uScrollVel.value = prefersReduced ? 0 : dampedScrollVel;
      uniforms.uWarpVelocity.value = prefersReduced ? 0 : (warpVel + depthNudgeVel * 0.55);

      // Subtle 3D spherical camera orbit + responsive parallax tilt
      const px = prefersReduced ? 0 : pointer.x;
      const py = prefersReduced ? 0 : pointer.y;
      camera.position.x = px * 5.8;
      camera.position.y = -py * 3.8;
      camera.position.z = BASE_Z - (px * px + py * py) * 1.6;
      camera.lookAt(LOOK_TARGET);
      camera.rotation.z = -px * 0.028;

      renderer.render(scene, camera);
      rafId = requestAnimationFrame(tick);
    }

    if (!document.hidden) {
      rafId = requestAnimationFrame(tick);
    }

    function destroy() {
      if (destroyed) return;
      destroyed = true;
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
      canvas.removeEventListener('webglcontextlost', onContextLost);
      canvas.removeEventListener('webglcontextrestored', onContextRestored);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      if (window.visualViewport) {
        window.visualViewport.removeEventListener('resize', onResize);
      }
      document.removeEventListener('visibilitychange', onVisibilityChange);
      geometry.dispose();
      material.dispose();
      renderer.dispose();
      if (created && canvas.parentNode) {
        canvas.parentNode.removeChild(canvas);
      }
      activeInstance = null;
      window.__anonSpaceBg = null;
    }

    activeInstance = { destroy, triggerWarpBurst, nudgeDepth };
    window.__anonSpaceBg = activeInstance;
    return activeInstance;
  }

  async function initSpaceBackground() {
    if (window.__anonSpaceBg) return window.__anonSpaceBg;
    if (activeInstance) return activeInstance;
    if (!document.body) return null;
    if (initPromise) return initPromise;

    initPromise = (async () => {
      const { canvas, created } = ensureSpaceCanvas();
      const prefersReduced = Boolean(
        window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches
      );
      const THREE = await resolveThree();
      if (!THREE || !THREE.WebGLRenderer) {
        return initCanvas2DFallback(canvas, created, prefersReduced);
      }
      return startWithThree(THREE, canvas, created, prefersReduced);
    })();

    return initPromise;
  }

  window.initSpaceBackground = initSpaceBackground;

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      initSpaceBackground();
    }, { once: true });
  } else {
    initSpaceBackground();
  }
})();
