/* =========================================================================
   ANONYMOUS SDMCET — UNIFIED WEB AUDIO INTERACTION & SCROLL SOUND ENGINE
   ========================================================================= */
(function (global) {
  'use strict';

  const STORAGE_KEY = 'anon_sound_enabled';

  const AnonSound = {
    ctx: null,
    masterGain: null,
    noiseBuffer: null,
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
        if (AudioCtx) {
          this.ctx = new AudioCtx();
          try {
            const comp = this.ctx.createDynamicsCompressor();
            comp.threshold.setValueAtTime(-12, this.ctx.currentTime);
            comp.knee.setValueAtTime(16, this.ctx.currentTime);
            comp.ratio.setValueAtTime(6, this.ctx.currentTime);
            comp.attack.setValueAtTime(0.003, this.ctx.currentTime);
            comp.release.setValueAtTime(0.12, this.ctx.currentTime);

            this.masterGain = this.ctx.createGain();
            this.masterGain.gain.setValueAtTime(1.45, this.ctx.currentTime);
            this.masterGain.connect(comp);
            comp.connect(this.ctx.destination);

            // Reusable soft noise buffer for airy scroll shwoosh effects
            const bufLen = Math.floor(this.ctx.sampleRate * 0.28);
            const buf = this.ctx.createBuffer(1, bufLen, this.ctx.sampleRate);
            const ch = buf.getChannelData(0);
            let b0 = 0, b1 = 0, b2 = 0;
            for (let i = 0; i < bufLen; i++) {
              const white = Math.random() * 2 - 1;
              b0 = 0.997 * b0 + white * 0.029;
              b1 = 0.985 * b1 + white * 0.032;
              b2 = 0.95 * b2 + white * 0.048;
              ch[i] = (b0 + b1 + b2 + white * 0.18) * 1.4;
            }
            this.noiseBuffer = buf;
          } catch (_) {
            this.masterGain = null;
          }
        }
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

    playTone(freq, duration = 0.12, type = 'sine', gainVal = 0.08, slideTo = null) {
      if (!this.canPlay()) return;
      try {
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        const level = Math.min(0.32, Math.max(0.005, gainVal * 1.4));

        osc.type = type;
        osc.frequency.setValueAtTime(Math.max(30, freq), now);
        if (slideTo) {
          osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), now + duration);
        }

        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(level, now + 0.006);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

        osc.connect(gain);
        gain.connect(this.masterGain || this.ctx.destination);
        osc.start(now);
        osc.stop(now + duration + 0.02);
      } catch (_) {}
    },

    tick(freq = 440) {
      this.playTone(freq, 0.085, 'triangle', 0.085, freq * 1.32);
    },

    hover() {
      const nowMs = performance.now();
      if (nowMs - this._lastHoverAt < 55) return;
      this._lastHoverAt = nowMs;
      this.playTone(980, 0.036, 'sine', 0.044, 740);
    },

    click() {
      this.playTone(540, 0.058, 'triangle', 0.098, 280);
    },

    cardHover() {
      const nowMs = performance.now();
      if (nowMs - this._lastCardHoverAt < 140) return;
      this._lastCardHoverAt = nowMs;
      this.playTone(280, 0.11, 'sine', 0.068, 420);
    },

    cardStep(dir = 1) {
      const start = dir >= 0 ? 480 : 410;
      const end = dir >= 0 ? 610 : 330;
      this.playTone(start, 0.06, 'triangle', 0.082, end);
    },

    drawerOpen() {
      this.playTone(280, 0.16, 'sine', 0.088, 540);
    },

    drawerClose() {
      this.playTone(440, 0.12, 'sine', 0.078, 220);
    },

    keyClick() {
      const nowMs = performance.now();
      if (nowMs - this._lastKeyAt < 28) return;
      this._lastKeyAt = nowMs;
      this.playTone(860, 0.024, 'triangle', 0.045, 600);
    },

    sectionDetent(stageIdx = 0) {
      const base = 220 + stageIdx * 42;
      this.playTone(base, 0.11, 'triangle', 0.075, base * 1.24);
    },

    whoosh(speedNorm = 0.35, dir = 1) {
      if (!this.canPlay() || !this.noiseBuffer) return;
      try {
        const now = this.ctx.currentTime;
        const dur = 0.11 + speedNorm * 0.06;
        const src = this.ctx.createBufferSource();
        src.buffer = this.noiseBuffer;

        const filter = this.ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.Q.setValueAtTime(1.5, now);

        const fLow = 340 + speedNorm * 180;
        const fHigh = 1280 + speedNorm * 720;
        const startFreq = dir >= 0 ? fLow : fHigh;
        const endFreq = dir >= 0 ? fHigh : fLow;
        filter.frequency.setValueAtTime(startFreq, now);
        filter.frequency.exponentialRampToValueAtTime(endFreq, now + dur);

        const gain = this.ctx.createGain();
        const peak = Math.min(0.24, 0.085 + speedNorm * 0.12);
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(peak, now + dur * 0.28);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);

        src.connect(filter);
        filter.connect(gain);
        gain.connect(this.masterGain || this.ctx.destination);
        src.start(now, Math.random() * 0.06, dur + 0.02);
      } catch (_) {}
    },

    onScroll(scrollY, maxScroll) {
      if (!this.enabled) return;
      if (this._lastScrollY === null) {
        this._lastScrollY = scrollY;
        return;
      }
      const deltaY = scrollY - this._lastScrollY;
      const dy = Math.abs(deltaY);
      this._lastScrollY = scrollY;
      if (dy < 1) return;

      this._scrollAccum += dy;
      const nowMs = performance.now();
      if (this._scrollAccum >= 80 && nowMs - this._lastScrollTickAt >= 95) {
        this._scrollAccum = 0;
        this._lastScrollTickAt = nowMs;
        const speedNorm = Math.min(1, dy / 90);
        this.whoosh(speedNorm, deltaY >= 0 ? 1 : -1);
      }
    },

    playRevealChord() {
      if (!this.enabled) return;
      const notes = [220, 277.18, 329.63, 440, 554.37];
      notes.forEach((n, idx) => {
        setTimeout(() => this.playTone(n, 0.5, 'triangle', 0.072), idx * 75);
      });
    },

    setEnabled(val) {
      this.enabled = Boolean(val);
      localStorage.setItem(STORAGE_KEY, String(this.enabled));
      if (this.enabled) {
        this.init();
        this.playTone(520, 0.15, 'triangle', 0.11, 780);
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
          if (target.classList.contains('agent-arc-card') || target.classList.contains('bento-card')) {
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
