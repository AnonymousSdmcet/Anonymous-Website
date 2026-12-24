/* =========================================================================
   ANONYMOUS SDMCET — OPTICAL WARP PUSH PAGE TRANSITION & PREFETCH ENGINE
   Compositor-friendly depth push synced with #space-canvas + route warmup
   ========================================================================= */
(function () {
  'use strict';

  const STORAGE_KEY = 'anon_warp_enter';
  const MAX_AGE_MS = 5000;
  const OUT_MS = 230;
  const IN_MS = 390;
  const OUT_EASE = 'cubic-bezier(0.32, 0, 0.67, 0)';
  const IN_EASE = 'cubic-bezier(0.22, 1, 0.36, 1)';

  const ROUTE_RANK = {
    index: 0,
    events: 1,
    agents: 2,
    about: 3,
    contact: 4
  };

  const ROUTE_PREFETCH_ASSETS = {
    index: ['index.html', 'style.css?v=20261213n', 'app.js?v=20261214h'],
    events: ['events.html', 'events.css?v=20261215a', 'events.js?v=20261215a'],
    agents: ['agents.html', 'agents.css?v=20261213s', 'agents.js?v=20261213s'],
    about: ['about.html', 'about.css?v=20261223b', 'js/about-games.js?v=20261223b', 'about.js?v=20261223b'],
    contact: ['contact.html', 'contact.css?v=20261223a', 'contact.js?v=20261223a']
  };

  const prefetchedUrls = new Set();

  const prefersReduced = Boolean(
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );

  function getRouteKey(pathname) {
    const clean = (pathname || '').toLowerCase();
    if (clean.includes('contact')) return 'contact';
    if (clean.includes('about')) return 'about';
    if (clean.includes('agents')) return 'agents';
    if (clean.includes('events')) return 'events';
    return 'index';
  }

  function getDirection(targetUrl) {
    try {
      const dest = new URL(targetUrl, window.location.href);
      const srcRank = ROUTE_RANK[getRouteKey(window.location.pathname)] ?? 0;
      const dstRank = ROUTE_RANK[getRouteKey(dest.pathname)] ?? 0;
      if (dstRank === srcRank) return 1;
      return dstRank < srcRank ? -1 : 1;
    } catch (_) {
      return 1;
    }
  }

  function prefetchUrl(href, asType) {
    if (!document.head || !href) return;
    let abs;
    try {
      abs = new URL(href, window.location.href).href;
    } catch (_) {
      return;
    }
    if (prefetchedUrls.has(abs)) return;
    prefetchedUrls.add(abs);

    const link = document.createElement('link');
    link.rel = 'prefetch';
    link.href = abs;
    if (asType) link.as = asType;
    document.head.appendChild(link);
  }

  function prefetchRouteBundle(targetHref) {
    if (window.location.protocol === 'file:') return;
    const conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
    if (conn && (conn.saveData || conn.effectiveType === '2g' || conn.effectiveType === 'slow-2g')) {
      return;
    }
    let dest;
    try {
      dest = new URL(targetHref, window.location.href);
    } catch (_) {
      return;
    }
    if (dest.origin !== window.location.origin) return;
    const key = getRouteKey(dest.pathname);
    const list = ROUTE_PREFETCH_ASSETS[key];
    prefetchUrl(dest.pathname, 'document');
    if (Array.isArray(list)) {
      list.forEach((asset) => {
        const asType = asset.endsWith('.css')
          ? 'style'
          : asset.endsWith('.js')
            ? 'script'
            : 'document';
        prefetchUrl(asset, asType);
      });
    }
  }

  function scheduleIdleRoutePrefetch() {
    const currentKey = getRouteKey(window.location.pathname);
    const siblings = Object.keys(ROUTE_PREFETCH_ASSETS).filter((k) => k !== currentKey);
    const run = () => {
      siblings.forEach((key) => {
        const docPath = ROUTE_PREFETCH_ASSETS[key][0];
        prefetchRouteBundle(docPath);
      });
    };
    if (typeof window.requestIdleCallback === 'function') {
      window.requestIdleCallback(run, { timeout: 1400 });
    } else {
      setTimeout(run, 650);
    }
  }

  function getForegroundTargets() {
    if (!document.body) return [];
    const candidates = document.querySelectorAll(
      'body > header, body > main, body > footer, body > #aperture-progress-track, body > #terminal-toggle-btn'
    );
    return Array.from(candidates).filter((el) => {
      const id = el.id || '';
      if (
        id === 'space-canvas' ||
        id === 'volumetric-fog' ||
        id === 'intro-overlay' ||
        id === 'cyber-terminal' ||
        id === 'room-overlay' ||
        id === 'dossier-drawer'
      ) {
        return false;
      }
      return true;
    });
  }

  function measureOriginAndBlur(el) {
    const rect = el.getBoundingClientRect();
    const ox = window.innerWidth * 0.5 - rect.left;
    const oy = window.innerHeight * 0.5 - rect.top;
    el.style.transformOrigin = `${ox.toFixed(1)}px ${oy.toFixed(1)}px`;
    // Blur only viewport-bounded elements so 300vh-440vh <main> never reallocates huge blur textures
    return rect.height <= window.innerHeight * 1.65;
  }

  function clearElementStyles(el) {
    el.style.transform = '';
    el.style.filter = '';
    el.style.opacity = '';
    el.style.transformOrigin = '';
    el.style.willChange = '';
    el.style.pointerEvents = '';
  }

  function fireWarpBurst(direction, allowRetry) {
    if (prefersReduced) return;
    if (window.__anonSpaceBg && typeof window.__anonSpaceBg.triggerWarpBurst === 'function') {
      window.__anonSpaceBg.triggerWarpBurst(direction);
      return;
    }
    if (!allowRetry) return;
    const start = performance.now();
    function waitForSpaceBg() {
      if (window.__anonSpaceBg && typeof window.__anonSpaceBg.triggerWarpBurst === 'function') {
        window.__anonSpaceBg.triggerWarpBurst(direction);
        return;
      }
      if (performance.now() - start < 1400) {
        requestAnimationFrame(waitForSpaceBg);
      }
    }
    requestAnimationFrame(waitForSpaceBg);
  }

  function injectPrehideStyle() {
    if (document.getElementById('anon-warp-prehide') || !document.head) return;
    const style = document.createElement('style');
    style.id = 'anon-warp-prehide';
    style.textContent =
      'body > header, body > main, body > footer, body > #aperture-progress-track, body > #terminal-toggle-btn { opacity: 0 !important; }';
    document.head.appendChild(style);
  }

  function removePrehideStyle() {
    document.documentElement.classList.remove('anon-warp-prep');
    const el = document.getElementById('anon-warp-prehide');
    if (el && el.parentNode) el.parentNode.removeChild(el);
  }

  function consumePendingWarp() {
    try {
      const raw = sessionStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      sessionStorage.removeItem(STORAGE_KEY);
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed.ts !== 'number' || Date.now() - parsed.ts > MAX_AGE_MS) {
        return null;
      }
      return { dir: parsed.dir === -1 ? -1 : 1 };
    } catch (_) {
      return null;
    }
  }

  const pendingEnter = !prefersReduced ? consumePendingWarp() : null;
  if (pendingEnter) {
    window.__anonWarpEntering = true;
    injectPrehideStyle();
  } else {
    document.documentElement.classList.remove('anon-warp-prep');
  }

  function runEnterAnimation() {
    if (!pendingEnter) {
      removePrehideStyle();
      return;
    }

    fireWarpBurst(pendingEnter.dir, true);

    const targets = getForegroundTargets().filter((el) => {
      const cs = window.getComputedStyle(el);
      return cs.display !== 'none' && cs.visibility !== 'hidden';
    });

    // Start entrance emergence on first painted frame cleanly
    requestAnimationFrame(() => {
      removePrehideStyle();
      if (!targets.length) return;

      targets.forEach((el) => {
        const allowBlur = measureOriginAndBlur(el);
        el.style.willChange = allowBlur ? 'transform, filter, opacity' : 'transform, opacity';

        const startFrame = allowBlur
          ? { transform: 'scale(0.945)', filter: 'blur(6px)', opacity: 0 }
          : { transform: 'scale(0.945)', opacity: 0 };
        const endFrame = allowBlur
          ? { transform: 'scale(1)', filter: 'blur(0px)', opacity: 1 }
          : { transform: 'scale(1)', opacity: 1 };

        const anim = el.animate([startFrame, endFrame], {
          duration: IN_MS,
          easing: IN_EASE,
          fill: 'none'
        });

        let cleaned = false;
        const finish = (cancelAnim) => {
          if (cleaned) return;
          cleaned = true;
          if (cancelAnim) {
            try {
              anim.cancel();
            } catch (_) {}
          }
          clearElementStyles(el);
        };
        anim.onfinish = () => finish(false);
        setTimeout(() => finish(true), IN_MS + 450);
      });
    });
  }

  if (pendingEnter) {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', runEnterAnimation, { once: true });
    } else {
      runEnterAnimation();
    }
  }

  window.addEventListener('load', scheduleIdleRoutePrefetch, { once: true });

  let isTransitioning = false;

  window.addEventListener('pageshow', (e) => {
    isTransitioning = false;
    removePrehideStyle();
    if (e.persisted) {
      getForegroundTargets().forEach((el) => {
        el.getAnimations().forEach((a) => a.cancel());
        clearElementStyles(el);
      });
    }
  });

  function isSamePageHashOnly(anchor) {
    const rawHref = anchor.getAttribute('href') || '';
    if (rawHref.startsWith('#')) return true;
    try {
      const url = new URL(anchor.href, window.location.href);
      return (
        url.origin === window.location.origin &&
        url.pathname === window.location.pathname &&
        url.search === window.location.search &&
        Boolean(url.hash)
      );
    } catch (_) {
      return false;
    }
  }

  function warmLinkFromEvent(e) {
    const anchor = e.target && e.target.closest ? e.target.closest('a[href]') : null;
    if (!anchor) return;
    const raw = (anchor.getAttribute('href') || '').trim();
    if (!raw || raw.startsWith('#') || raw.startsWith('mailto:') || raw.startsWith('tel:') || raw.startsWith('javascript:')) {
      return;
    }
    if (isSamePageHashOnly(anchor)) return;
    prefetchRouteBundle(anchor.href);
  }

  document.addEventListener('pointerenter', warmLinkFromEvent, { capture: true, passive: true });
  document.addEventListener('focusin', warmLinkFromEvent, { passive: true });
  document.addEventListener('touchstart', warmLinkFromEvent, { capture: true, passive: true });

  document.addEventListener('click', (e) => {
    if (
      prefersReduced ||
      isTransitioning ||
      e.defaultPrevented ||
      e.button !== 0 ||
      e.metaKey ||
      e.ctrlKey ||
      e.shiftKey ||
      e.altKey
    ) {
      return;
    }

    const anchor = e.target && e.target.closest ? e.target.closest('a[href]') : null;
    if (!anchor) return;
    if (anchor.target && anchor.target !== '_self') return;
    if (anchor.hasAttribute('download')) return;

    const raw = (anchor.getAttribute('href') || '').trim();
    if (!raw || raw.startsWith('mailto:') || raw.startsWith('tel:') || raw.startsWith('javascript:')) {
      return;
    }
    if (isSamePageHashOnly(anchor)) return;

    let destUrl;
    try {
      destUrl = new URL(anchor.href, window.location.href);
    } catch (_) {
      return;
    }
    if (destUrl.origin !== window.location.origin) return;

    e.preventDefault();
    isTransitioning = true;
    prefetchRouteBundle(destUrl.href);

    const dir = getDirection(destUrl.href);
    try {
      sessionStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ dir, ts: Date.now() })
      );
    } catch (_) {
      // Ignore private-mode storage failures
    }

    fireWarpBurst(dir, false);
    if (window.AnonSound && typeof window.AnonSound.whoosh === 'function') {
      window.AnonSound.whoosh(0.85, dir);
    }

    const targets = getForegroundTargets().filter((el) => {
      const cs = window.getComputedStyle(el);
      return cs.display !== 'none' && cs.visibility !== 'hidden' && parseFloat(cs.opacity) > 0.02;
    });

    let navigated = false;
    const commitNav = () => {
      if (navigated) return;
      navigated = true;
      window.location.href = destUrl.href;
    };

    if (!targets.length) {
      setTimeout(commitNav, OUT_MS);
      return;
    }

    const anims = [];
    targets.forEach((el) => {
      const allowBlur = measureOriginAndBlur(el);
      el.style.pointerEvents = 'none';
      el.style.willChange = allowBlur ? 'transform, filter, opacity' : 'transform, opacity';

      const startFrame = allowBlur
        ? { transform: 'scale(1)', filter: 'blur(0px)', opacity: 1 }
        : { transform: 'scale(1)', opacity: 1 };
      const endFrame = allowBlur
        ? { transform: 'scale(1.048)', filter: 'blur(6px)', opacity: 0 }
        : { transform: 'scale(1.048)', opacity: 0 };

      anims.push(
        el.animate([startFrame, endFrame], {
          duration: OUT_MS,
          easing: OUT_EASE,
          fill: 'forwards'
        })
      );
    });

    Promise.race([
      Promise.all(anims.map((a) => a.finished.catch(() => {}))),
      new Promise((resolve) => setTimeout(resolve, OUT_MS + 90))
    ]).then(commitNav);
  });
})();
