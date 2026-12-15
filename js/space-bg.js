import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js';

const CANVAS_ID = 'space-canvas';
const VOID_COLOR = 0x020304;
const Z_MIN = -160.0;
const Z_MAX = 18.0;
const Z_SPAN = Z_MAX - Z_MIN; // 178.0

let activeInstance = null;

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
    background: '#020304',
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

  void main() {
    vec3 pos = position;

    // Seamless infinite Z-axis looping across [-160, +18]
    pos.z = mod(pos.z + uScrollZ - (${Z_MIN.toFixed(1)}), ${Z_SPAN.toFixed(1)}) + (${Z_MIN.toFixed(1)});

    // Smooth near-camera (+18 -> +6) and far-horizon (-160 -> -115) alpha fade
    float nearFade = 1.0 - smoothstep(6.0, 18.0, pos.z);
    float farFade = smoothstep(-160.0, -115.0, pos.z);
    float twinkle = 0.74 + 0.26 * sin(uTime * aSpeed + aPhase);

    vAlpha = nearFade * farFade * twinkle;
    vColor = aColor;
    vBokeh = aBokeh;

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPosition;

    // Radial screen-space direction for scroll-velocity & optical warp elongation
    vec2 ndc = gl_Position.xy / max(0.0001, abs(gl_Position.w));
    float radialLen = length(ndc);
    vDir = radialLen > 0.001 ? normalize(ndc) : vec2(0.0, 1.0);

    float velNorm = clamp(abs(uScrollVel) * 0.045 + abs(uWarpVelocity) * 0.065, 0.0, 1.0);
    vStretch = velNorm * (0.35 + 0.65 * clamp(radialLen, 0.0, 1.2)) * (1.0 - aBokeh * 0.5);

    float depthScale = 90.0 / max(8.0, -mvPosition.z);
    float basePointSize = aSize * uPixelRatio * depthScale;
    gl_PointSize = clamp(basePointSize * (1.0 + vStretch * 2.2), 1.0, 34.0);
  }
`;

const FRAGMENT_SHADER = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;
  varying float vBokeh;
  varying float vStretch;
  varying vec2 vDir;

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

    float stretchFactor = 1.0 + vStretch * 2.6;
    vec2 warped = vec2(along / stretchFactor, across);
    float d = length(warped) * (1.0 + vStretch * 0.65);

    if (d > 0.5) discard;

    float falloff;
    if (vBokeh > 0.5) {
      // Soft defocused bokeh mote
      float outer = 1.0 - smoothstep(0.06, 0.5, d);
      float inner = exp(-d * d * 12.0) * 0.3;
      falloff = outer * 0.28 + inner;
    } else {
      // Crisp pinpoint star core + minimal optical halo
      float core = exp(-d * d * 42.0);
      float halo = (1.0 - smoothstep(0.0, 0.5, d)) * 0.24;
      falloff = core + halo;
    }

    float finalAlpha = vAlpha * falloff * 0.78 * (1.0 - vStretch * 0.15);
    gl_FragColor = vec4(vColor, finalAlpha);
  }
`;

export function initSpaceBackground() {
  if (typeof window !== 'undefined' && window.__anonSpaceBg) {
    return window.__anonSpaceBg;
  }
  if (activeInstance) return activeInstance;
  if (typeof window === 'undefined' || !document.body) return null;

  const { canvas, created } = ensureSpaceCanvas();
  const prefersReduced = Boolean(
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: false,
      antialias: false,
      powerPreference: 'high-performance'
    });
  } catch (_) {
    return null;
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
  const LOOK_TARGET = new THREE.Vector3(0, 0, -35);
  camera.position.set(0, 0, BASE_Z);
  camera.lookAt(LOOK_TARGET);

  // Build 3 Optical 3D Depth Strata (~2,200 stars total)
  const STAR_COUNT = 2200;
  const positions = new Float32Array(STAR_COUNT * 3);
  const sizes = new Float32Array(STAR_COUNT);
  const phases = new Float32Array(STAR_COUNT);
  const speeds = new Float32Array(STAR_COUNT);
  const bokehs = new Float32Array(STAR_COUNT);
  const colors = new Float32Array(STAR_COUNT * 3);

  const palette = [
    new THREE.Color('#f8fafc'),
    new THREE.Color('#cbd5e1'),
    new THREE.Color('#94a3b8')
  ];

  const tiltEuler = new THREE.Euler(0.36, 0.0, -0.44);
  const tmpVec = new THREE.Vector3();

  for (let i = 0; i < STAR_COUNT; i++) {
    const r = i / STAR_COUNT;
    const i3 = i * 3;
    let col = palette[i % palette.length];

    if (r < 0.04) {
      // Stratum 1: Foreground Defocused Bokeh (~4%)
      positions[i3] = (Math.random() - 0.5) * 90;
      positions[i3 + 1] = (Math.random() - 0.5) * 62;
      positions[i3 + 2] = Z_MIN + Math.random() * Z_SPAN;
      sizes[i] = 2.8 + Math.random() * 2.8;
      bokehs[i] = 1.0;
      speeds[i] = 0.55 + Math.random() * 0.7;
      col = Math.random() > 0.45 ? palette[1] : palette[2];
    } else if (r < 0.32) {
      // Stratum 2: Mid-Field Crisp Pinpoint Stars (~28%)
      positions[i3] = (Math.random() - 0.5) * 145;
      positions[i3 + 1] = (Math.random() - 0.5) * 98;
      positions[i3 + 2] = Z_MIN + Math.random() * Z_SPAN;
      sizes[i] = 1.1 + Math.random() * 1.1;
      bokehs[i] = 0.0;
      speeds[i] = 0.8 + Math.random() * 1.4;
      col = palette[Math.floor(Math.random() * palette.length)];
    } else {
      // Stratum 3: Tilted 3D Galactic Dust Plane & Deep Field (~68%)
      const inGalacticBand = Math.random() < 0.62;
      if (inGalacticBand) {
        const spreadX = (Math.random() - 0.5) * 210;
        const spreadY = (Math.random() + Math.random() - 1.0) * 18;
        const spreadZ = Z_MIN + Math.random() * Z_SPAN;
        tmpVec.set(spreadX, spreadY, spreadZ).applyEuler(tiltEuler);
        positions[i3] = tmpVec.x;
        positions[i3 + 1] = tmpVec.y;
        positions[i3 + 2] = Z_MIN + (((tmpVec.z - Z_MIN) % Z_SPAN + Z_SPAN) % Z_SPAN);
        sizes[i] = 0.65 + Math.random() * 0.75;
      } else {
        // Deep spherical background stars
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(2 * Math.random() - 1);
        const rad = 55 + Math.random() * 95;
        positions[i3] = rad * Math.sin(phi) * Math.cos(theta);
        positions[i3 + 1] = rad * Math.sin(phi) * Math.sin(theta);
        positions[i3 + 2] = Z_MIN + Math.random() * Z_SPAN;
        sizes[i] = 0.6 + Math.random() * 0.7;
      }
      bokehs[i] = 0.0;
      speeds[i] = 0.7 + Math.random() * 1.6;
      col = Math.random() > 0.35 ? palette[1] : palette[2];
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

  function triggerWarpBurst(direction = 1) {
    if (prefersReduced || destroyed) return;
    const dir = direction < 0 ? -1 : 1;
    warpVel = dir * 18.0;
  }

  function nudgeDepth(direction = 1) {
    if (prefersReduced || destroyed) return;
    const mag = typeof direction === 'number' && Number.isFinite(direction)
      ? Math.max(-3, Math.min(3, direction))
      : 1;
    if (mag === 0) return;
    depthNudgeVel = Math.max(-24, Math.min(24, depthNudgeVel + mag * 8.5));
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
    const w = Math.max(1, window.innerWidth);
    const h = Math.max(1, window.innerHeight);
    const pr = Math.min(window.devicePixelRatio || 1, 2);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(pr);
    renderer.setSize(w, h, false);
    uniforms.uPixelRatio.value = pr;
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

  window.addEventListener('pointermove', onPointerMove, { passive: true });
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onResize, { passive: true });
  document.addEventListener('visibilitychange', onVisibilityChange);

  function tick(now) {
    if (destroyed || document.hidden) {
      rafId = null;
      return;
    }

    const dt = Math.min(0.05, Math.max(0.001, (now - lastNow) * 0.001));
    lastNow = now;

    if (!prefersReduced) {
      uniforms.uTime.value += dt;
      idleZ += dt * 0.45;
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
      depthNudgeZ += depthNudgeVel * dt * 1.9;
      depthNudgeVel *= Math.exp(-dt * 4.4);
      if (Math.abs(depthNudgeVel) < 0.01) depthNudgeVel = 0;
    } else {
      depthNudgeVel = 0;
    }

    const combinedWarp = Math.abs(warpVel) + Math.abs(depthNudgeVel) * 0.45;
    const targetFovBoost = prefersReduced ? 0 : Math.min(4.0, (combinedWarp / 18.0) * 4.0);
    fovSwell += (targetFovBoost - fovSwell) * Math.min(1, dt * 14);
    if (Math.abs(camera.fov - (BASE_FOV + fovSwell)) > 0.01) {
      camera.fov = BASE_FOV + fovSwell;
      camera.updateProjectionMatrix();
    }

    uniforms.uScrollZ.value = dampedScrollY * 0.022 + idleZ + warpZ + depthNudgeZ;
    uniforms.uScrollVel.value = prefersReduced ? 0 : dampedScrollVel;
    uniforms.uWarpVelocity.value = prefersReduced ? 0 : (warpVel + depthNudgeVel * 0.55);

    // Subtle 3D spherical camera orbit + responsive parallax tilt
    const px = prefersReduced ? 0 : pointer.x;
    const py = prefersReduced ? 0 : pointer.y;
    camera.position.x = px * 6.5;
    camera.position.y = -py * 4.2;
    camera.position.z = BASE_Z - (px * px + py * py) * 2.2;
    camera.lookAt(LOOK_TARGET);
    camera.rotation.z = -px * 0.036;
    points.rotation.y = px * 0.035;
    points.rotation.x = py * 0.022;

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
    window.removeEventListener('pointermove', onPointerMove);
    window.removeEventListener('scroll', onScroll);
    window.removeEventListener('resize', onResize);
    document.removeEventListener('visibilitychange', onVisibilityChange);
    geometry.dispose();
    material.dispose();
    renderer.dispose();
    if (created && canvas.parentNode) {
      canvas.parentNode.removeChild(canvas);
    }
    activeInstance = null;
    if (typeof window !== 'undefined') window.__anonSpaceBg = null;
  }

  activeInstance = { destroy, triggerWarpBurst, nudgeDepth };
  if (typeof window !== 'undefined') window.__anonSpaceBg = activeInstance;
  return activeInstance;
}

export function triggerWarpBurst(direction = 1) {
  if (activeInstance && typeof activeInstance.triggerWarpBurst === 'function') {
    activeInstance.triggerWarpBurst(direction);
  }
}

export function nudgeDepth(direction = 1) {
  if (activeInstance && typeof activeInstance.nudgeDepth === 'function') {
    activeInstance.nudgeDepth(direction);
  }
}

if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => initSpaceBackground(), { once: true });
  } else {
    initSpaceBackground();
  }
}
