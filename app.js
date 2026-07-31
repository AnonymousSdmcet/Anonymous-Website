/* ─────────────────────────────────────────────────────────────
   ANONYMOUS HQ — ABOUT PAGE APP ENGINE
   Minimal JS: cursor, canvas, scroll reveal, terminal
   (Same systems as original site)
   ───────────────────────────────────────────────────────────── */

(function () {
  'use strict';

  /* ── 1. TACTICAL CURSOR ── */
  const dot = document.getElementById('cyber-cursor-dot');
  const ring = document.getElementById('cyber-cursor-ring');

  if (dot && ring && matchMedia('(hover:hover) and (pointer:fine)').matches) {
    let mx = 0, my = 0, rx = 0, ry = 0;

    document.addEventListener('mousemove', e => {
      mx = e.clientX;
      my = e.clientY;
      dot.style.opacity = ring.style.opacity = '1';
      dot.style.transform = `translate3d(${mx}px,${my}px,0)`;
    });

    (function loop() {
      rx += (mx - rx) * 0.18;
      ry += (my - ry) * 0.18;
      ring.style.transform = `translate3d(${rx}px,${ry}px,0)`;
      requestAnimationFrame(loop);
    })();

    document.querySelectorAll('a, button, .nav-pill-btn, .sticky-card, .footer-social, .footer-link').forEach(el => {
      el.addEventListener('mouseenter', () => document.body.classList.add('cursor-hover'));
      el.addEventListener('mouseleave', () => document.body.classList.remove('cursor-hover'));
    });

    document.addEventListener('mousedown', () => document.body.classList.add('cursor-active'));
    document.addEventListener('mouseup', () => document.body.classList.remove('cursor-active'));
  }

  /* ── 2. THREE.JS MINIMALIST POINT CLOUD ── */
  const canvas = document.getElementById('ambient-canvas');
  if (canvas && window.THREE && window.gsap) {
    const scene = new THREE.Scene();
    // Dark background for empty space
    scene.background = new THREE.Color(0x050508);
    // Add subtle fog to fade out points in the distance
    scene.fog = new THREE.FogExp2(0x050508, 0.0015);

    const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 2000);
    // Start camera a bit back
    camera.position.z = 800;

    const renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, alpha: false });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    // Create sparse point cloud
    const particlesGeometry = new THREE.BufferGeometry();
    const particlesCount = 2000;
    const posArray = new Float32Array(particlesCount * 3);

    for (let i = 0; i < particlesCount * 3; i++) {
      // Spread points widely
      posArray[i] = (Math.random() - 0.5) * 3000;
    }

    particlesGeometry.setAttribute('position', new THREE.BufferAttribute(posArray, 3));
    const particlesMaterial = new THREE.PointsMaterial({
      size: 3,
      color: 0x88aaff,
      transparent: true,
      opacity: 0.6,
      blending: THREE.AdditiveBlending
    });

    const particlesMesh = new THREE.Points(particlesGeometry, particlesMaterial);
    scene.add(particlesMesh);

    // Mouse interaction variables
    let mouseX = 0;
    let mouseY = 0;
    let targetX = 0;
    let targetY = 0;
    const windowHalfX = window.innerWidth / 2;
    const windowHalfY = window.innerHeight / 2;

    document.addEventListener('mousemove', (e) => {
      mouseX = (e.clientX - windowHalfX);
      mouseY = (e.clientY - windowHalfY);
    });

    // Animation Loop
    const clock = new THREE.Clock();
    function animate() {
      requestAnimationFrame(animate);
      const elapsedTime = clock.getElapsedTime();

      // Slow idle rotation of the entire point cloud
      particlesMesh.rotation.y = elapsedTime * 0.02;
      particlesMesh.rotation.x = elapsedTime * 0.01;

      // Mouse parallax effect
      targetX = mouseX * 0.001;
      targetY = mouseY * 0.001;
      camera.rotation.y += 0.05 * (targetX - camera.rotation.y);
      camera.rotation.x += 0.05 * (targetY - camera.rotation.x);

      // 1. Magnetic Forcefield Effect (Warp FOV based on mouse distance)
      const mouseDist = Math.sqrt(targetX*targetX + targetY*targetY);
      const targetFOV = 75 + (mouseDist * 35);
      camera.fov += (targetFOV - camera.fov) * 0.05;
      camera.updateProjectionMatrix();

      renderer.render(scene, camera);
    }
    animate();

    // Resize handler
    window.addEventListener('resize', () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    });

    /* ── THREE.JS SCROLL INTERACTION (Fly through) ── */
    window.ambientCamera = camera;
  }

  /* ── MOBILE NAV SCROLL TRANSPARENCY ── */
  const nav = document.getElementById('main-nav');
  if (nav) {
    window.addEventListener('scroll', () => {
      if (window.innerWidth <= 768) {
        if (window.scrollY > 50) {
          nav.classList.add('nav-scrolled-mobile');
        } else {
          nav.classList.remove('nav-scrolled-mobile');
        }
      } else {
        nav.classList.remove('nav-scrolled-mobile');
      }
    });
  }

  /* ── 3. GSAP PINNED CARD STACK (Cards swap in place on scroll) ── */
  if (window.gsap && window.ScrollTrigger) {
    gsap.registerPlugin(ScrollTrigger);
    const isMobile = window.innerWidth <= 768;
    const container = document.querySelector('.sticky-cards-container');
    const viewport = document.querySelector('.sticky-cards-viewport');
    const cards = document.querySelectorAll('.sticky-card');
    const totalCards = cards.length;

    if (container && viewport && totalCards > 0) {

      // Set perspective on viewport for 3D flip
      gsap.set(viewport, { perspective: 1000 });

      // Deep cyber-themed dark gradients with high-contrast neon accents
      const themes = [
        { bg: 'linear-gradient(145deg, rgba(15, 23, 42, 0.4) 0%, rgba(2, 6, 23, 0.7) 100%)', text: '#ffffff', accent: '#3b82f6', border: 'rgba(59, 130, 246, 0.3)' }, // Blue
        { bg: 'linear-gradient(145deg, rgba(30, 17, 26, 0.4) 0%, rgba(5, 2, 4, 0.7) 100%)', text: '#ffffff', accent: '#e11d48', border: 'rgba(225, 29, 72, 0.3)' }, // Red
        { bg: 'linear-gradient(145deg, rgba(2, 44, 34, 0.4) 0%, rgba(2, 6, 23, 0.7) 100%)', text: '#ffffff', accent: '#10b981', border: 'rgba(16, 185, 129, 0.3)' }, // Green
        { bg: 'linear-gradient(145deg, rgba(23, 16, 38, 0.4) 0%, rgba(5, 2, 10, 0.7) 100%)', text: '#ffffff', accent: '#d946ef', border: 'rgba(217, 70, 239, 0.3)' }, // Purple
        { bg: 'linear-gradient(145deg, rgba(9, 19, 38, 0.4) 0%, rgba(2, 6, 23, 0.7) 100%)', text: '#ffffff', accent: '#0ea5e9', border: 'rgba(14, 165, 233, 0.3)' }  // Cyan
      ];

      cards.forEach((card, i) => {
        const theme = themes[i % themes.length];
        
        // Inject CSS variables for the card's contents
        card.style.setProperty('--card-text', theme.text);
        card.style.setProperty('--card-accent', theme.accent);
        
        const panel = card.querySelector('.card-panel--content');
        if (panel) {
          panel.style.background = theme.bg;
          panel.style.transition = 'background 0.5s ease';
        }
      });
      let mm = gsap.matchMedia();

      mm.add("(min-width: 769px)", () => {
        // Set first card visible
        gsap.set(cards[0], { opacity: 1, visibility: 'visible', pointerEvents: 'auto', zIndex: 1, y: '0%', scale: 1, filter: 'blur(0px)', clipPath: 'inset(0 0% 0 0 round 32px)' });
        // Set all other cards hidden and ready to reveal from the left
        for (let i = 1; i < totalCards; i++) {
          gsap.set(cards[i], { opacity: 1, visibility: 'hidden', pointerEvents: 'none', zIndex: i + 1, y: '0%', scale: 1, filter: 'blur(0px)', clipPath: 'inset(0 100% 0 0 round 32px)' });
        }

        // Build master timeline
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: container,
            start: 'top top',
            end: () => '+=' + (totalCards * 60 + 20) + '%',
            pin: viewport,
            scrub: 1,
            anticipatePin: 1
          }
        });

        // Init first card
        tl.to({}, { 
          duration: 0.1,
          onStart: () => {
            cards[0].classList.add('is-active');
            cards[0].style.pointerEvents = 'auto';
          }
        });
        tl.to({}, { duration: 0.3 }); // Initial pause

        // For each transition: wipe in next card from the left
        for (let i = 0; i < totalCards - 1; i++) {
          const currentCard = cards[i];
          const nextCard = cards[i + 1];

          // Phase 1: Current card fades out to prevent overlapping with transparent new card
          tl.to(currentCard, {
            opacity: 0,
            filter: 'blur(10px)',
            duration: 1,
            ease: 'power2.inOut',
            onStart: () => {
              currentCard.classList.remove('is-active');
              currentCard.style.pointerEvents = 'none';
            }
          });

          // Phase 2: Next card wipes in from the left side
          tl.fromTo(nextCard, 
            { visibility: 'hidden', clipPath: 'inset(0 100% 0 0 round 32px)' },
            {
              visibility: 'visible',
              clipPath: 'inset(0 0% 0 0 round 32px)',
              duration: 1,
              ease: 'power3.inOut',
              onStart: () => {
                nextCard.classList.add('is-active');
                nextCard.style.pointerEvents = 'auto';
              }
            },
            "<" // Start at the same time
          );

          // Subtle slide on the massive SVG icon to give the wipe some depth
          tl.fromTo(nextCard.querySelector('.cyber-icon'), 
            { x: -50, opacity: 0 }, 
            { x: 0, opacity: 0.15, duration: 1, ease: "power2.out" },
            "<0.1"
          );

          // Stagger in the text content from the left to match the wipe direction
          tl.fromTo(nextCard.querySelectorAll('.card-text-col > *'), 
            { x: -30, opacity: 0 }, 
            { x: 0, opacity: 1, duration: 0.6, stagger: 0.1, ease: "power2.out" },
            "<0.2"
          );

          // Small pause between card transitions
          tl.to({}, { duration: 0.2 });
        }

        // Sync background camera dive with the cards timeline
        if (window.ambientCamera) {
          tl.to(window.ambientCamera.position, {
            z: -1000,
            ease: "power1.inOut",
            duration: tl.duration()
          }, 0);
        }
      });
    }

    // Footer lift animations
    const footerLifts = document.querySelectorAll('.footer-lift');
    footerLifts.forEach((el) => {
      const delay = parseInt(el.getAttribute('data-lift-delay') || '0', 10) / 1000;
      gsap.fromTo(el,
        { opacity: 0, y: isMobile ? 20 : 45, scale: isMobile ? 0.98 : 0.92, rotationX: isMobile ? 5 : 12 },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          rotationX: 0,
          duration: isMobile ? 0.6 : 0.9,
          delay: isMobile ? delay * 0.5 : delay,
          ease: "back.out(1.5)",
          scrollTrigger: {
            trigger: "#site-footer",
            start: "top 95%",
            toggleActions: "play reverse play reverse"
          }
        }
      );
    });

    // 4. SCROLL PROGRESS BAR
    const progressBar = document.getElementById('scroll-progress-bar');
    if (progressBar) {
      gsap.to(progressBar, {
        scaleX: 1,
        ease: "none",
        scrollTrigger: {
          trigger: document.body,
          start: "top top",
          end: "bottom bottom",
          scrub: 0.1
        }
      });
    }
  }

  /* ── 5. GLASSMORPHISM TERMINAL (Enhanced from Anonymous OS) ── */
  const toggleBtn = document.getElementById('terminal-toggle-btn');
  const panel = document.getElementById('glass-terminal-panel');
  const input = document.getElementById('terminal-input');
  const output = document.getElementById('terminal-output');
  const header = panel ? panel.querySelector('.terminal-header') : null;

  if (!toggleBtn || !panel || !input || !output || !header) return;

  // Add initial pulse animation to draw attention
  toggleBtn.classList.add('pulse-anim');

  const cmdHistory = [];
  let historyIndex = -1;
  let hasBooted = false;
  let audioCtx = null;
  const availableCommands = [
    'help', 'about', 'mission', 'team', 'events', 'slogan', 'linkedin', 'clear',
    'whoami', 'date', 'time', 'ping', 'echo', 'decrypt', 'reveal',
    'nav', 'audio', 'matrix', 'nuke', 'glitch', 'hack', 'reboot', 'anonymous'
  ];

  const initTerminalAudio = () => {
    if (!audioCtx) {
      try {
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      } catch (e) {}
    }
  };

  const playTypeSound = (isBlip = false) => {
    if (!audioCtx) return;
    try {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      if (isBlip) {
        osc.type = 'square';
        osc.frequency.setValueAtTime(800 + Math.random() * 400, audioCtx.currentTime);
        gain.gain.setValueAtTime(0.02, audioCtx.currentTime);
        osc.start(audioCtx.currentTime);
        osc.stop(audioCtx.currentTime + 0.03);
      } else {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(120 + Math.random() * 50, audioCtx.currentTime);
        gain.gain.setValueAtTime(0.05, audioCtx.currentTime);
        osc.start(audioCtx.currentTime);
        osc.stop(audioCtx.currentTime + 0.02);
      }
    } catch(e) {}
  };

  let isDragging = false;
  let startX, startY, initialLeft, initialTop;

  header.addEventListener('mousedown', (e) => {
    if (e.target.closest('.terminal-dots')) return;
    isDragging = true;
    const rect = panel.getBoundingClientRect();
    if (panel.style.transform) {
      panel.style.left = rect.left + 'px';
      panel.style.top = rect.top + 'px';
      panel.style.right = 'auto';
      panel.style.transform = 'none';
    }
    initialLeft = rect.left;
    initialTop = rect.top;
    startX = e.clientX;
    startY = e.clientY;
  });

  document.addEventListener('mousemove', (e) => {
    if (!isDragging) return;
    const dx = e.clientX - startX;
    const dy = e.clientY - startY;
    panel.style.left = `${initialLeft + dx}px`;
    panel.style.top = `${initialTop + dy}px`;
  });

  document.addEventListener('mouseup', () => { isDragging = false; });

  const printLine = (text, className = '', animate = true, speed = 15) => {
    return new Promise((resolve) => {
      const div = document.createElement('div');
      div.className = className;
      output.appendChild(div);
      
      if (!animate) {
        div.textContent = text;
        output.scrollTop = output.scrollHeight;
        resolve();
        return;
      }
      let i = 0;
      const interval = setInterval(() => {
        div.textContent += text.charAt(i);
        output.scrollTop = output.scrollHeight;
        if (i % 2 === 0) playTypeSound(true);
        i++;
        if (i >= text.length) {
          clearInterval(interval);
          resolve();
        }
      }, speed);
    });
  };

  const printInstant = (text, className = '') => printLine(text, className, false);

  const openMemeWindow = () => {
    let memeWin = document.getElementById('meme-window');
    if (!memeWin) {
      memeWin = document.createElement('div');
      memeWin.id = 'meme-window';
      memeWin.style.position = 'fixed';
      memeWin.style.top = '50%';
      memeWin.style.left = '50%';
      memeWin.style.transform = 'translate(-50%, -50%)';
      memeWin.style.width = '560px';
      memeWin.style.height = '360px';
      memeWin.style.zIndex = '99999';
      memeWin.style.background = 'rgba(15, 15, 18, 0.7)';
      memeWin.style.backdropFilter = 'blur(16px)';
      memeWin.style.border = '1px solid rgba(255, 255, 255, 0.08)';
      memeWin.style.borderRadius = '10px';
      memeWin.style.display = 'flex';
      memeWin.style.flexDirection = 'column';
      memeWin.style.overflow = 'hidden';
      memeWin.style.boxShadow = '0 20px 50px rgba(0, 0, 0, 0.5)';
      memeWin.innerHTML = `
        <div class="terminal-header" style="cursor: move; padding: 12px 16px; background: rgba(0,0,0,0.4); border-bottom: 1px solid rgba(255,255,255,0.05); display: flex; align-items: center; justify-content: space-between;">
          <div class="terminal-dots" style="display: flex; gap: 6px;">
            <span class="dot close" id="close-meme" style="width: 12px; height: 12px; border-radius: 50%; background: #ff5f56; cursor: pointer;"></span>
            <span class="dot min" style="width: 12px; height: 12px; border-radius: 50%; background: #ffbd2e;"></span>
            <span class="dot max" style="width: 12px; height: 12px; border-radius: 50%; background: #27c93f;"></span>
          </div>
          <div class="terminal-title" style="font-family: var(--font-mono); font-size: 0.7rem; color: var(--text-secondary); letter-spacing: 1px;">SECURITY_BREACH.exe</div>
          <div style="width: 48px;"></div>
        </div>
        <div class="meme-content" style="flex: 1; width: 100%; height: 100%; position: relative;">
          <iframe style="position: absolute; top: 0; left: 0; width: 100%; height: 100%; border: none; pointer-events: none;" src="https://www.youtube.com/embed/o5hR2AhYpdQ?autoplay=1&controls=0&rel=0&modestbranding=1&disablekb=1&fs=0&iv_load_policy=3" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>
        </div>
      `;
      document.body.appendChild(memeWin);
      memeWin.querySelector('#close-meme').addEventListener('click', () => memeWin.remove());
      setTimeout(() => {
        if (document.getElementById('meme-window')) memeWin.remove();
      }, 19000);
    }
  };

  const openSdmcetMemeWindow = () => {
    if (!document.getElementById('sdmcet-meme-window')) {
      const memeWin = document.createElement('div');
      memeWin.id = 'sdmcet-meme-window';
      memeWin.style.position = 'fixed';
      memeWin.style.top = '50%';
      memeWin.style.left = '50%';
      memeWin.style.transform = 'translate(-50%, -50%)';
      memeWin.style.width = 'min(90vw, 640px)';
      memeWin.style.height = 'min(50vw, 360px)';
      memeWin.style.backgroundColor = '#000';
      memeWin.style.zIndex = '9999';
      memeWin.style.borderRadius = '8px';
      memeWin.style.overflow = 'hidden';
      memeWin.style.display = 'flex';
      memeWin.style.flexDirection = 'column';
      memeWin.style.border = '1px solid rgba(255, 255, 255, 0.1)';
      memeWin.style.boxShadow = '0 20px 50px rgba(0, 0, 0, 0.5)';
      memeWin.innerHTML = `
        <div class="terminal-header" style="cursor: move; padding: 12px 16px; background: rgba(0,0,0,0.4); border-bottom: 1px solid rgba(255,255,255,0.05); display: flex; align-items: center; justify-content: space-between;">
          <div class="terminal-dots" style="display: flex; gap: 6px;">
            <span class="dot close" id="close-sdmcet-meme" style="width: 12px; height: 12px; border-radius: 50%; background: #ff5f56; cursor: pointer;"></span>
            <span class="dot min" style="width: 12px; height: 12px; border-radius: 50%; background: #ffbd2e;"></span>
            <span class="dot max" style="width: 12px; height: 12px; border-radius: 50%; background: #27c93f;"></span>
          </div>
          <div class="terminal-title" style="font-family: var(--font-mono); font-size: 0.7rem; color: #ef4444; letter-spacing: 1px;">SDMCET_OVERRIDE.exe</div>
          <div style="width: 48px;"></div>
        </div>
        <div class="meme-content" style="flex: 1; width: 100%; height: 100%; position: relative;">
          <iframe style="position: absolute; top: 0; left: 0; width: 100%; height: 100%; border: none; pointer-events: none;" src="https://www.youtube.com/embed/ZZ5LpwO-An4?autoplay=1&controls=0&rel=0&modestbranding=1&disablekb=1&fs=0&iv_load_policy=3" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>
        </div>
      `;
      document.body.appendChild(memeWin);
      memeWin.querySelector('#close-sdmcet-meme').addEventListener('click', () => memeWin.remove());
      setTimeout(() => {
        if (document.getElementById('sdmcet-meme-window')) memeWin.remove();
      }, 19000);
    }
  };

  const runBootSequence = async () => {
    hasBooted = true;
    input.disabled = true;
    output.innerHTML = '';
    initTerminalAudio();
    const bootSteps = [
      "BIOS Date 04/18/26 14:32:11 Ver 2.01",
      "CPU: Quantum Processor @ 4.2GHz",
      "Memory Test: 64000000K OK",
      "Mounting root filesystem... [OK]",
      "Loading kernel extensions... [OK]",
      "Decrypting secure volumes... [OK]",
      "Establishing secure proxy connection...",
      "Connection established.",
      "Type 'help' to view available commands."
    ];
    for (let i = 0; i < bootSteps.length; i++) {
      printInstant(bootSteps[i], 'sys-msg');
      await new Promise(r => setTimeout(r, i < bootSteps.length - 2 ? 150 + Math.random() * 200 : 500));
    }
    input.disabled = false;
    input.focus();
  };

  toggleBtn.addEventListener('click', () => {
    initTerminalAudio();
    toggleBtn.classList.remove('pulse-anim');
    panel.classList.toggle('hidden');
    if (!panel.classList.contains('hidden')) {
      toggleBtn.classList.remove('visible');
      toggleBtn.style.opacity = '0';
      toggleBtn.style.pointerEvents = 'none';
      if (!panel.classList.contains('terminal-maximized') && !panel.style.left) {
        panel.style.transform = 'translateY(-50%) translateX(0)';
      }
      setTimeout(() => input.focus(), 100);
      if (!hasBooted) runBootSequence();
    } else {
      toggleBtn.style.opacity = '';
      toggleBtn.style.pointerEvents = '';
      toggleBtn.classList.add('visible');
      panel.style.transform = 'translateY(-50%) translateX(150%)';
      panel.style.left = '';
      panel.style.top = '';
      panel.style.right = '2rem';
      panel.classList.remove('terminal-maximized');
      input.blur();
    }
  });

  window.addEventListener('keydown', (e) => {
    if (e.ctrlKey && e.key === '`') {
      e.preventDefault();
      toggleBtn.click();
    }
  });

  const closeDot = panel.querySelector('.dot.close');
  const maxDot = panel.querySelector('.dot.max');
  const minDot = panel.querySelector('.dot.min');

  if (closeDot) closeDot.addEventListener('click', () => {
    if (!panel.classList.contains('hidden')) {
      output.innerHTML = '';
      hasBooted = false;
      toggleBtn.click();
    }
  });
  if (minDot) minDot.addEventListener('click', () => {
    if (!panel.classList.contains('hidden')) toggleBtn.click();
  });
  if (maxDot) maxDot.addEventListener('click', () => {
    panel.classList.toggle('terminal-maximized');
    if (!panel.classList.contains('terminal-maximized')) {
      panel.style.transform = 'translateY(-50%) translateX(0)';
      panel.style.left = '';
      panel.style.top = '';
      panel.style.right = '2rem';
    }
    input.focus();
  });

  const terminalBody = document.getElementById('terminal-body');
  if (terminalBody) terminalBody.addEventListener('click', () => input.focus());

  input.addEventListener('input', () => playTypeSound(false));

  input.addEventListener('keydown', async (e) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      const rawVal = input.value.toLowerCase();
      if (!rawVal) return;
      const matches = availableCommands.filter(c => c.startsWith(rawVal));
      if (matches.length === 1) input.value = matches[0] + ' ';
      else if (matches.length > 1) {
        printInstant(`> ${input.value}`, 'cmd-echo');
        printInstant(matches.join('  '), 'sys-msg');
      }
      return;
    }
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (cmdHistory.length > 0) {
        historyIndex = Math.min(historyIndex + 1, cmdHistory.length - 1);
        input.value = cmdHistory[cmdHistory.length - 1 - historyIndex];
      }
      return;
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (historyIndex > 0) {
        historyIndex -= 1;
        input.value = cmdHistory[cmdHistory.length - 1 - historyIndex];
      } else if (historyIndex === 0) {
        historyIndex = -1;
        input.value = '';
      }
      return;
    }
    if (e.key === 'Enter') {
      const rawVal = input.value.trim();
      input.value = '';
      historyIndex = -1;
      if (!rawVal) return;
      
      cmdHistory.push(rawVal);
      if (cmdHistory.length > 50) cmdHistory.shift();
      const args = rawVal.match(/(?:[^\s"]+|"[^"]*")+/g) || [];
      const cmd = args.shift().toLowerCase();
      const cleanArgs = args.map(a => a.replace(/^"|"$/g, ''));

      printInstant(`> ${rawVal}`, 'cmd-echo');
      playTypeSound(false);
      input.disabled = true;

      switch (cmd) {
        case 'help':
          printInstant('AVAILABLE COMMANDS:', 'sys-msg');
          await printLine('  about     - Club overview', 'sys-msg', true, 5);
          await printLine('  mission   - Core mission statement', 'sys-msg', true, 5);
          await printLine('  team      - Team size & composition', 'sys-msg', true, 5);
          await printLine('  events    - What we do', 'sys-msg', true, 5);
          await printLine('  slogan    - Club slogan', 'sys-msg', true, 5);
          await printLine('  linkedin  - Open LinkedIn page', 'sys-msg', true, 5);
          await printLine('  clear     - Clear terminal', 'sys-msg', true, 5);
          await printLine('  whoami    - Display user clearance', 'sys-msg', true, 5);
          await printLine('  date      - Display system time', 'sys-msg', true, 5);
          await printLine('  ping      - Test network latency', 'sys-msg', true, 5);
          await printLine('  echo      - Print text to stdout', 'sys-msg', true, 5);
          await printLine('  decrypt   - Brute-force decryption tool', 'sys-msg', true, 5);
          await printLine('  reveal    - [CLASSIFIED] Reveal hidden protocols', 'sys-msg', true, 5);
          await printLine('  exit      - Terminate secure session', 'sys-msg', true, 5);
          break;
        case 'reveal':
          printInstant('ACCESSING HIDDEN PROTOCOLS...', 'sys-error');
          await new Promise(r => setTimeout(r, 1000));
          await printLine('  hack      - Execute remote exploit sequence', 'sys-error', true, 5);
          await printLine('  matrix    - Initiate digital rain sequence', 'sys-error', true, 5);
          await printLine('  glitch    - Induce systemic UI glitch', 'sys-error', true, 5);
          await printLine('  nuke      - Initiate self-destruct protocol', 'sys-error', true, 5);
          await printLine('  reboot    - Reboot terminal OS', 'sys-error', true, 5);
          break;
        case 'about':
          await printLine('Anonymous_SDMCET — Cybersecurity club at SDM College of Engineering & Technology, Dharwad.', 'sys-msg');
          await printLine('A community of tech enthusiasts exploring infosec through hands-on practice.', 'sys-msg');
          break;
        case 'mission':
          await printLine('MISSION: Take security out of the textbook and put it directly into practice.', 'sys-msg');
          break;
        case 'team':
          await printLine('CORE MEMBERS: 5 | FOLLOWERS: 8 | STATUS: Student-led initiative', 'sys-msg');
          break;
        case 'events':
          await printLine('> Immersive mission-based workshops', 'sys-msg');
          await printLine('> CTF & Hackathon competitions', 'sys-msg');
          await printLine('> Ethical hacking & pen testing labs', 'sys-msg');
          await printLine('> Shell scripting & network defense training', 'sys-msg');
          break;
        case 'slogan':
          await printLine('Hack. Secure. Code.', 'sys-msg');
          break;
        case 'linkedin':
          await printLine('[OPENING] https://www.linkedin.com/company/anonymous-sdmcet', 'sys-msg');
          window.open('https://www.linkedin.com/company/anonymous-sdmcet', '_blank');
          break;
        case 'clear':
          output.innerHTML = '';
          break;
        case 'exit':
        case 'close':
        case 'quit':
          document.getElementById('terminal-toggle-btn').click();
          break;
        case 'reboot':
          await runBootSequence();
          break;
        case 'whoami':
          await printLine('USER: GUEST_AGENT_007', 'sys-msg');
          await printLine('CLEARANCE: LEVEL 1 (RESTRICTED)', 'err-msg');
          break;
        case 'date':
        case 'time':
          await printLine(`SYS_TIME: ${new Date().toISOString()}`, 'sys-msg');
          break;
        case 'echo':
          await printLine(cleanArgs.join(' '), 'sys-msg');
          break;
        case 'ping':
          const target = cleanArgs[0] || 'localhost';
          await printLine(`Pinging ${target}...`, 'sys-msg');
          for (let i = 0; i < 4; i++) {
            await new Promise(r => setTimeout(r, 600));
            await printLine(`Reply from ${target}: bytes=32 time=${Math.floor(Math.random() * 5) + 1}ms TTL=64`, 'sys-msg');
          }
          break;
        case 'decrypt':
          await printLine('Initializing brute-force decryption sequence...', 'sys-msg');
          const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789@#$%&*';
          const hashDiv = document.createElement('div');
          hashDiv.className = 'err-msg';
          output.appendChild(hashDiv);
          for(let k = 0; k < 20; k++) {
            let scramble = '';
            for(let j = 0; j < 32; j++) scramble += chars[Math.floor(Math.random() * chars.length)];
            hashDiv.textContent = `[${scramble}]`;
            output.scrollTop = output.scrollHeight;
            playTypeSound(true);
            await new Promise(r => setTimeout(r, 50));
          }
          hashDiv.textContent = `[DECRYPTED: THE_CAKE_IS_A_LIE]`;
          hashDiv.className = 'sys-msg';
          break;
        case 'anonymous':
          await printLine('CRITICAL ERROR: UNAUTHORIZED ACCESS DETECTED.', 'err-msg');
          setTimeout(() => openMemeWindow(), 500);
          break;
        case 'hack':
          const hackTarget = cleanArgs[0] || '192.168.1.1';
          if (hackTarget.toLowerCase() === 'anonymous') {
            await printLine('CRITICAL ERROR: UNAUTHORIZED ACCESS DETECTED.', 'err-msg');
            setTimeout(() => openMemeWindow(), 500);
            break;
          } else if (hackTarget.toLowerCase() === 'sdmcet') {
            await printLine('[SYSTEM] TARGET LOCKED: SDMCET MAINFRAME', 'sys-error', true, 20);
            await new Promise(r => setTimeout(r, 500));
            await printLine('[SYSTEM] BYPASSING EXAM DATABASE FIREWALL...', 'sys-msg', true, 20);
            await new Promise(r => setTimeout(r, 800));
            await printLine('[SYSTEM] FIREWALL BYPASSED.', 'sys-msg', true, 20);
            await new Promise(r => setTimeout(r, 500));
            await printLine('[SYSTEM] CHANGING ALL ATTENDANCE TO 100%...', 'sys-msg', true, 20);
            await new Promise(r => setTimeout(r, 1000));
            await printLine('[WARNING] PRINCIPAL HAS DETECTED INTRUSION!', 'sys-error', true, 20);
            await new Promise(r => setTimeout(r, 500));
            await printLine('DEPLOYING COUNTER-MEASURES...', 'sys-error', true, 20);
            
            // Pop the video when counter-measures deploy
            setTimeout(() => { openSdmcetMemeWindow(); }, 500);
            break;
          }
          await printLine(`Initiating exploit against [${hackTarget}]...`, 'sys-msg');
          const progDiv = document.createElement('div');
          progDiv.className = 'sys-msg';
          output.appendChild(progDiv);
          let progress = 0;
          while(progress < 100) {
            progress += Math.floor(Math.random() * 15) + 5;
            if (progress > 100) progress = 100;
            const bar = '█'.repeat(Math.floor(progress/5)) + '-'.repeat(20 - Math.floor(progress/5));
            progDiv.textContent = `[${bar}] ${progress}%`;
            output.scrollTop = output.scrollHeight;
            playTypeSound(true);
            await new Promise(r => setTimeout(r, 100 + Math.random() * 300));
          }
          await printLine('ACCESS GRANTED. Root privileges escalated.', 'sys-msg');
          break;
        case 'glitch':
          await printLine('Injecting visual corruption protocol...', 'sys-msg');
          document.body.classList.add('global-glitch');
          setTimeout(async () => {
            document.body.classList.remove('global-glitch');
            await printLine('System restored.', 'sys-msg');
          }, 2000);
          break;
        case 'nav':
        case 'goto':
          const dest = cleanArgs[0];
          if(!dest) await printLine('Usage: nav [ops|vault|command|intel|agents]', 'err-msg');
          else {
            input.disabled = false;
            input.value = dest;
            input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
            return;
          }
          break;
        case 'ops':
        case 'vault':
        case 'command':
        case 'intel':
        case 'agents':
          await printLine(`Routing to ${cmd.toUpperCase()}...`, 'sys-msg');
          setTimeout(() => window.location.href = `https://anonymous-v2-iota.vercel.app/${cmd}.html`, 500);
          break;
        case 'matrix':
          document.body.classList.toggle('matrix-mode');
          await printLine(document.body.classList.contains('matrix-mode') ? 'Matrix simulation initiated.' : 'Matrix simulation ended.', 'sys-msg');
          break;
        case 'nuke':
          await printLine('CRITICAL: SELF DESTRUCT INITIATED', 'err-msg');
          document.body.classList.add('nuke-alert');
          setTimeout(async () => {
            document.body.classList.remove('nuke-alert');
            await printLine('Self-destruct aborted. Have a nice day.', 'sys-msg');
          }, 3000);
          break;
        default:
          await printLine(`Command not found: ${cmd}`, 'err-msg');
      }
      input.disabled = false;
      input.focus();
    }
  });

  /* ── 8. DYNAMIC TYPEWRITER EFFECT ── */
  const typeTarget = document.querySelector('.type-effect');
  if (typeTarget) {
    const phrases = [
      "Hack. Secure. Code.",
      "Defend the Network.",
      "Red Team. Blue Team.",
      "Explore the Unknown.",
      "We are Anonymous."
    ];
    let phraseIndex = 0;
    let charIndex = 0;
    let isDeleting = false;
    let typeDelay = 100;

    function typeWriter() {
      const currentPhrase = phrases[phraseIndex];
      
      if (isDeleting) {
        typeTarget.textContent = currentPhrase.substring(0, charIndex - 1);
        charIndex--;
        typeDelay = 50; // Faster when deleting
      } else {
        typeTarget.textContent = currentPhrase.substring(0, charIndex + 1);
        charIndex++;
        typeDelay = 120; // Normal typing speed
      }

      // If word is completely typed
      if (!isDeleting && charIndex === currentPhrase.length) {
        isDeleting = true;
        typeDelay = 2000; // Pause at the end of the word
      } 
      // If word is completely deleted
      else if (isDeleting && charIndex === 0) {
        isDeleting = false;
        phraseIndex = (phraseIndex + 1) % phrases.length;
        typeDelay = 500; // Pause before typing next word
      }

      // Randomize typing speed slightly for realism
      const randomJitter = Math.random() * 50 - 25;
      setTimeout(typeWriter, typeDelay + (isDeleting ? 0 : randomJitter));
    }

    // Start after a slight delay
    setTimeout(typeWriter, 1500);
  }

})();
