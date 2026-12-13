/* =========================================================================
   ANONYMOUS SDMCET — UNIFIED WEB AUDIO INTERACTION & SCROLL SOUND ENGINE
   ========================================================================= */
(function (global) {
  'use strict';

  const STORAGE_KEY = 'anon_sound_enabled';

  const AnonSound = {
    ctx: null,
    enabled: localStorage.getItem(STORAGE_KEY) !== 'false',
    unlocked: false,
    _lastHoverAt: 0,
    _lastCardHoverAt: 0,
    _lastScrollTickAt: 0,
    _lastKeyAt: 0,
    _lastScrollY: null,
    _scrollAccum: 0,

    init() {
      if (!this.ctx) {
        const AudioCtx = global.AudioContext || global.webkitAudioContext;
        if (AudioCtx) this.ctx = new AudioCtx();
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().then(() => {
          this.unlocked = true;
        }).catch(() => {});
      } else if (this.ctx && this.ctx.state === 'running') {
        this.unlocked = true;
      }
    },

    canPlay() {
      if (!this.enabled) return false;
      if (!this.ctx) this.init();
      if (!this.ctx) return false;
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
        return false;
      }
      return this.ctx.state === 'running';
    },

    playTone(freq, duration = 0.12, type = 'sine', gainVal = 0.04, slideTo = null) {
      if (!this.canPlay()) return;
      try {
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(Math.max(30, freq), now);
        if (slideTo) {
          osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), now + duration);
        }
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(gainVal, now + 0.004);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + duration + 0.02);
      } catch (_) {}
    },

    tick(freq = 440) {
      this.playTone(freq, 0.065, 'sine', 0.025, freq * 1.32);
    },

    hover() {
      const nowMs = performance.now();
      if (nowMs - this._lastHoverAt < 55) return;
      this._lastHoverAt = nowMs;
      this.playTone(1180, 0.024, 'sine', 0.011, 860);
    },

    click() {
      this.playTone(540, 0.042, 'triangle', 0.028, 300);
    },

    cardHover() {
      const nowMs = performance.now();
      if (nowMs - this._lastCardHoverAt < 140) return;
      this._lastCardHoverAt = nowMs;
      this.playTone(260, 0.09, 'sine', 0.02, 390);
    },

    cardStep(dir = 1) {
      const start = dir >= 0 ? 480 : 410;
      const end = dir >= 0 ? 590 : 340;
      this.playTone(start, 0.045, 'triangle', 0.024, end);
    },

    drawerOpen() {
      this.playTone(280, 0.13, 'sine', 0.026, 520);
    },

    drawerClose() {
      this.playTone(430, 0.1, 'sine', 0.022, 220);
    },

    keyClick() {
      const nowMs = performance.now();
      if (nowMs - this._lastKeyAt < 28) return;
      this._lastKeyAt = nowMs;
      this.playTone(880, 0.016, 'triangle', 0.011, 620);
    },

    sectionDetent(stageIdx = 0) {
      this.playTone(210 + stageIdx * 36, 0.065, 'sine', 0.018, 260 + stageIdx * 40);
    },

    onScroll(scrollY, maxScroll) {
      if (!this.enabled) return;
      if (this._lastScrollY === null) {
        this._lastScrollY = scrollY;
        return;
      }
      const dy = Math.abs(scrollY - this._lastScrollY);
      this._lastScrollY = scrollY;
      if (dy < 1) return;

      this._scrollAccum += dy;
      const nowMs = performance.now();
      if (this._scrollAccum >= 92 && nowMs - this._lastScrollTickAt >= 68) {
        this._scrollAccum = 0;
        this._lastScrollTickAt = nowMs;
        const progress = maxScroll > 0 ? Math.min(1, Math.max(0, scrollY / maxScroll)) : 0;
        const speedBoost = Math.min(140, dy * 1.4);
        const freq = 300 + progress * 220 + speedBoost;
        this.playTone(freq, 0.022, 'sine', 0.013, freq * 0.82);
      }
    },

    playRevealChord() {
      if (!this.enabled) return;
      const notes = [220, 277.18, 329.63, 440, 554.37];
      notes.forEach((n, idx) => {
        setTimeout(() => this.playTone(n, 0.45, 'triangle', 0.026), idx * 75);
      });
    },

    setEnabled(val) {
      this.enabled = Boolean(val);
      localStorage.setItem(STORAGE_KEY, String(this.enabled));
      if (this.enabled) {
        this.init();
        this.playTone(520, 0.13, 'sine', 0.04, 780);
      }
    },

    bindGlobalInteractions(options = {}) {
      const unlock = () => {
        if (!this.enabled) return;
        this.init();
      };
      ['pointerdown', 'keydown', 'touchstart'].forEach((evt) => {
        global.addEventListener(evt, unlock, { passive: true });
      });

      const interactiveSelector =
        options.interactiveSelector ||
        'a, button, [role="button"], .editorial-row, .header-link, .scrub-dot-btn';

      let lastHovered = null;
      document.addEventListener(
        'pointerover',
        (e) => {
          const target = e.target && e.target.closest ? e.target.closest(interactiveSelector) : null;
          if (!target || target === lastHovered) return;
          lastHovered = target;
          if (target.classList.contains('agent-arc-card')) {
            this.cardHover();
          } else {
            this.hover();
          }
        },
        { passive: true }
      );

      document.addEventListener(
        'pointerout',
        (e) => {
          if (lastHovered && (!e.relatedTarget || !lastHovered.contains(e.relatedTarget))) {
            lastHovered = null;
          }
        },
        { passive: true }
      );

      document.addEventListener(
        'click',
        (e) => {
          const target = e.target && e.target.closest ? e.target.closest(interactiveSelector) : null;
          if (!target || target.id === 'audio-toggle') return;
          if (!target.classList.contains('agent-arc-card')) {
            this.click();
          }
        },
        { passive: true }
      );

      const termInput = document.getElementById('terminal-input');
      if (termInput) {
        termInput.addEventListener('keydown', (e) => {
          if (e.key && e.key.length === 1) this.keyClick();
        });
      }
    }
  };

  global.AnonSound = AnonSound;
})(window);
