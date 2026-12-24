/* ==========================================================================
   ANONYMOUS SDMCET — About Desktop Minigames Engine
   1. Snake (Packet Run)
   2. Krillion (Cybersecurity Rarity Dive)
   3. Bug Sweep (Minesweeper)
   ========================================================================== */
(function (global) {
  'use strict';

  function getAudio() {
    return global.AnonSound || {
      tick() {},
      click() {},
      playTone() {},
      drawerOpen() {},
      drawerClose() {}
    };
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function normalizeText(s) {
    return String(s || '')
      .toLowerCase()
      .replace(/[^a-z0-9+.#]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function compactText(s) {
    return String(s || '').toLowerCase().replace(/[^a-z0-9]/g, '');
  }

  function safeGet(key, fallback) {
    try {
      const v = localStorage.getItem(key);
      return v !== null ? v : fallback;
    } catch (_) {
      return fallback;
    }
  }

  function safeSet(key, val) {
    try {
      localStorage.setItem(key, String(val));
    } catch (_) {}
  }

  /* =========================================================================
     1. SNAKE (PACKET RUN)
     ========================================================================= */
  function mountSnake(bodyEl, isActiveFn) {
    const GRID = 20;
    const BEST_KEY = 'anon_snake_best';
    let best = Number(safeGet(BEST_KEY, 0)) || 0;

    bodyEl.classList.add('win-body--flush');
    bodyEl.innerHTML = `
      <div class="game-shell">
        <div class="game-hud">
          <div class="game-stats">
            <div class="game-stat">
              <span class="game-stat-lbl">Score</span>
              <span class="game-stat-val game-stat-val--accent" data-sn-score>0</span>
            </div>
            <div class="game-stat">
              <span class="game-stat-lbl">Best</span>
              <span class="game-stat-val game-stat-val--amber" data-sn-best>${best}</span>
            </div>
            <div class="game-stat">
              <span class="game-stat-lbl">Lvl</span>
              <span class="game-stat-val" data-sn-lvl>1</span>
            </div>
          </div>
          <div class="game-controls-inline">
            <button type="button" class="game-chip-btn" data-sn-pause>Pause</button>
            <button type="button" class="game-chip-btn game-chip-btn--primary" data-sn-restart>Restart</button>
          </div>
        </div>
        <div class="snake-stage" data-sn-stage>
          <canvas class="snake-canvas" width="360" height="360" aria-label="Snake game board"></canvas>
          <div class="snake-overlay" data-sn-overlay>
            <div class="snake-overlay-title" data-sn-ov-title>Packet Snake</div>
            <div class="snake-overlay-sub" data-sn-ov-sub>Capture blue packets to grow and grab amber zero-days for 3x points. Use arrow keys or WASD.</div>
            <button type="button" class="game-chip-btn game-chip-btn--primary" data-sn-start>Start Game</button>
          </div>
        </div>
        <div class="snake-footer">
          <div class="snake-legend">
            <span class="snake-legend-item"><i class="snake-swatch" style="background:#60a5fa"></i>Packet +10</span>
            <span class="snake-legend-item"><i class="snake-swatch" style="background:#fbbf24"></i>Zero-Day +30</span>
          </div>
          <div class="snake-dpad" aria-label="Direction Controls">
            <button type="button" data-dir="0,-1" aria-label="Up">&uarr;</button>
            <button type="button" data-dir="-1,0" aria-label="Left">&larr;</button>
            <button type="button" data-dir="0,1" aria-label="Down">&darr;</button>
            <button type="button" data-dir="1,0" aria-label="Right">&rarr;</button>
          </div>
        </div>
      </div>
    `;

    const canvas = bodyEl.querySelector('.snake-canvas');
    const ctx = canvas.getContext('2d');
    const stageEl = bodyEl.querySelector('[data-sn-stage]');
    const scoreEl = bodyEl.querySelector('[data-sn-score]');
    const bestEl = bodyEl.querySelector('[data-sn-best]');
    const lvlEl = bodyEl.querySelector('[data-sn-lvl]');
    const overlayEl = bodyEl.querySelector('[data-sn-overlay]');
    const ovTitleEl = bodyEl.querySelector('[data-sn-ov-title]');
    const ovSubEl = bodyEl.querySelector('[data-sn-ov-sub]');
    const startBtn = bodyEl.querySelector('[data-sn-start]');
    const pauseBtn = bodyEl.querySelector('[data-sn-pause]');
    const restartBtn = bodyEl.querySelector('[data-sn-restart]');

    let snake = [];
    let dir = { x: 1, y: 0 };
    let nextDir = { x: 1, y: 0 };
    let food = { x: 14, y: 10 };
    let bonus = null; // { x, y, ttl }
    let score = 0;
    let eaten = 0;
    let level = 1;
    let mode = 'ready'; // ready | running | paused | gameover
    let rafId = 0;
    let lastTs = 0;
    let accum = 0;
    let boardPx = 360;
    let alive = true;

    function resetState() {
      snake = [
        { x: 6, y: 10 },
        { x: 5, y: 10 },
        { x: 4, y: 10 }
      ];
      dir = { x: 1, y: 0 };
      nextDir = { x: 1, y: 0 };
      score = 0;
      eaten = 0;
      level = 1;
      bonus = null;
      accum = 0;
      food = randomFreeCell();
      syncHud();
    }

    function randomFreeCell() {
      for (let i = 0; i < 400; i++) {
        const c = {
          x: Math.floor(Math.random() * GRID),
          y: Math.floor(Math.random() * GRID)
        };
        if (
          !snake.some((s) => s.x === c.x && s.y === c.y) &&
          (!bonus || bonus.x !== c.x || bonus.y !== c.y)
        ) {
          return c;
        }
      }
      return { x: 0, y: 0 };
    }

    function syncHud() {
      scoreEl.textContent = String(score);
      bestEl.textContent = String(best);
      lvlEl.textContent = String(level);
      pauseBtn.textContent = mode === 'paused' ? 'Resume' : 'Pause';
    }

    function setOverlay(show, title, sub, btnText) {
      overlayEl.classList.toggle('is-hidden', !show);
      if (title) ovTitleEl.textContent = title;
      if (sub) ovSubEl.textContent = sub;
      if (btnText) startBtn.textContent = btnText;
    }

    function resizeCanvas() {
      if (!stageEl || !alive) return;
      const rect = stageEl.getBoundingClientRect();
      const size = Math.max(200, Math.floor(Math.min(rect.width - 24, rect.height - 24, 420)));
      boardPx = size;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.style.width = `${size}px`;
      canvas.style.height = `${size}px`;
      canvas.width = Math.floor(size * dpr);
      canvas.height = Math.floor(size * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw(performance.now());
    }

    function queueDir(dx, dy) {
      if (mode === 'ready') {
        startGame();
      }
      if (dx === -dir.x && dy === -dir.y) return;
      nextDir = { x: dx, y: dy };
    }

    function startGame() {
      if (mode === 'gameover' || mode === 'ready') {
        resetState();
      }
      mode = 'running';
      setOverlay(false);
      syncHud();
      lastTs = performance.now();
      getAudio().tick(620);
    }

    function togglePause() {
      if (mode === 'running') {
        mode = 'paused';
        setOverlay(true, 'Paused', 'Press P, Space, or Resume to continue.', 'Resume');
        syncHud();
      } else if (mode === 'paused') {
        mode = 'running';
        setOverlay(false);
        syncHud();
        lastTs = performance.now();
      }
    }

    function step() {
      dir = nextDir;
      const head = { x: snake[0].x + dir.x, y: snake[0].y + dir.y };

      if (
        head.x < 0 ||
        head.y < 0 ||
        head.x >= GRID ||
        head.y >= GRID ||
        snake.some((s) => s.x === head.x && s.y === head.y)
      ) {
        mode = 'gameover';
        if (score > best) {
          best = score;
          safeSet(BEST_KEY, best);
        }
        syncHud();
        setOverlay(true, 'Signal Lost', `Score: ${score} · Best: ${best}. Press Space or click to run again.`, 'Play Again');
        getAudio().playTone(170, 0.24, 'sawtooth', 0.08, 70);
        return;
      }

      snake.unshift(head);
      let grew = false;

      if (head.x === food.x && head.y === food.y) {
        score += 10;
        eaten += 1;
        level = 1 + Math.floor(eaten / 5);
        grew = true;
        food = randomFreeCell();
        if (!bonus && eaten > 0 && eaten % 4 === 0) {
          bonus = { ...randomFreeCell(), ttl: 6500 };
        }
        getAudio().tick(520 + Math.min(340, level * 32));
      } else if (bonus && head.x === bonus.x && head.y === bonus.y) {
        score += 30;
        grew = true;
        bonus = null;
        getAudio().playTone(680, 0.16, 'triangle', 0.09, 1020);
      }

      if (!grew) snake.pop();

      if (score > best) {
        best = score;
        safeSet(BEST_KEY, best);
      }
      syncHud();
    }

    function draw(now) {
      const cell = boardPx / GRID;
      ctx.fillStyle = '#060911';
      ctx.fillRect(0, 0, boardPx, boardPx);

      // Subtle grid lines
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.065)';
      ctx.lineWidth = 1;
      for (let i = 1; i < GRID; i++) {
        const p = Math.floor(i * cell) + 0.5;
        ctx.beginPath();
        ctx.moveTo(p, 0);
        ctx.lineTo(p, boardPx);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, p);
        ctx.lineTo(boardPx, p);
        ctx.stroke();
      }

      const pulse = 0.5 + 0.5 * Math.sin(now * 0.008);

      // Draw food (blue data packet)
      const fx = (food.x + 0.5) * cell;
      const fy = (food.y + 0.5) * cell;
      const fr = cell * (0.28 + pulse * 0.05);
      ctx.save();
      ctx.strokeStyle = 'rgba(96, 165, 250, 0.35)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(fx, fy, fr + 3, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#60a5fa';
      ctx.beginPath();
      ctx.arc(fx, fy, fr, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#eff6ff';
      ctx.beginPath();
      ctx.arc(fx, fy, fr * 0.42, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Draw bonus zero-day
      if (bonus) {
        const bx = (bonus.x + 0.5) * cell;
        const by = (bonus.y + 0.5) * cell;
        const br = cell * 0.34;
        ctx.save();
        ctx.fillStyle = '#fbbf24';
        ctx.beginPath();
        ctx.moveTo(bx, by - br);
        ctx.lineTo(bx + br, by);
        ctx.lineTo(bx, by + br);
        ctx.lineTo(bx - br, by);
        ctx.closePath();
        ctx.fill();
        // TTL arc
        const pct = Math.max(0, bonus.ttl / 6500);
        ctx.strokeStyle = 'rgba(251, 191, 36, 0.72)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(bx, by, br + 3, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * pct);
        ctx.stroke();
        ctx.restore();
      }

      // Draw snake body
      for (let i = snake.length - 1; i >= 0; i--) {
        const seg = snake[i];
        const t = snake.length > 1 ? i / (snake.length - 1) : 0;
        const pad = i === 0 ? 1.2 : 2;
        const x = seg.x * cell + pad;
        const y = seg.y * cell + pad;
        const w = cell - pad * 2;
        const r = Math.max(3, w * 0.28);

        if (i === 0) {
          ctx.fillStyle = '#93c5fd';
        } else {
          const b = Math.round(246 - t * 68);
          const g = Math.round(165 - t * 88);
          const red = Math.round(96 - t * 66);
          ctx.fillStyle = `rgb(${red}, ${g}, ${b})`;
        }

        ctx.beginPath();
        if (ctx.roundRect) {
          ctx.roundRect(x, y, w, w, r);
        } else {
          ctx.rect(x, y, w, w);
        }
        ctx.fill();

        if (i === 0) {
          // Eyes aligned with direction
          ctx.fillStyle = '#050608';
          const cx = (seg.x + 0.5) * cell;
          const cy = (seg.y + 0.5) * cell;
          const ex = dir.x * cell * 0.16;
          const ey = dir.y * cell * 0.16;
          const px = -dir.y * cell * 0.15;
          const py = dir.x * cell * 0.15;
          ctx.beginPath();
          ctx.arc(cx + ex + px, cy + ey + py, Math.max(1.5, cell * 0.08), 0, Math.PI * 2);
          ctx.arc(cx + ex - px, cy + ey - py, Math.max(1.5, cell * 0.08), 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    function loop(ts) {
      if (!alive) return;
      const dt = Math.min(100, ts - lastTs);
      lastTs = ts;

      if (mode === 'running') {
        const interval = Math.max(62, 142 - (level - 1) * 10);
        accum += dt;
        if (bonus) {
          bonus.ttl -= dt;
          if (bonus.ttl <= 0) bonus = null;
        }
        while (accum >= interval && mode === 'running') {
          accum -= interval;
          step();
        }
      }

      draw(ts);
      rafId = requestAnimationFrame(loop);
    }

    function onKeyDown(e) {
      if (!isActiveFn()) return;
      const tag = (e.target && e.target.tagName) || '';
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;

      const k = e.key.toLowerCase();
      if (k === 'arrowup' || k === 'w') { e.preventDefault(); queueDir(0, -1); }
      else if (k === 'arrowdown' || k === 's') { e.preventDefault(); queueDir(0, 1); }
      else if (k === 'arrowleft' || k === 'a') { e.preventDefault(); queueDir(-1, 0); }
      else if (k === 'arrowright' || k === 'd') { e.preventDefault(); queueDir(1, 0); }
      else if (k === 'p') { e.preventDefault(); togglePause(); }
      else if (k === ' ' || k === 'enter') {
        if (mode !== 'running') {
          e.preventDefault();
          startGame();
        }
      }
    }

    startBtn.addEventListener('click', startGame);
    pauseBtn.addEventListener('click', togglePause);
    restartBtn.addEventListener('click', () => {
      resetState();
      mode = 'running';
      setOverlay(false);
      syncHud();
      lastTs = performance.now();
      getAudio().tick(620);
    });
    bodyEl.querySelectorAll('[data-dir]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const [dx, dy] = btn.getAttribute('data-dir').split(',').map(Number);
        queueDir(dx, dy);
      });
    });

    const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(resizeCanvas) : null;
    if (ro && stageEl) ro.observe(stageEl);
    window.addEventListener('keydown', onKeyDown);

    resetState();
    resizeCanvas();
    lastTs = performance.now();
    rafId = requestAnimationFrame(loop);

    return {
      destroy() {
        alive = false;
        cancelAnimationFrame(rafId);
        window.removeEventListener('keydown', onKeyDown);
        if (ro) ro.disconnect();
      }
    };
  }

  /* =========================================================================
     2. KRILLION — CYBERSECURITY EDITION (PACKET DIVE)
     Rule: Open-ended prompts, 25s timer, rarer valid answers dive deeper!
     1000m max per prompt × 7 prompts = 7,000m perfect dive.
     "Honeypot" = Too Clever trap (150m)!
     ========================================================================= */
  // Answer tuple: [canonicalLabel, meters(150-1000), tierKey, aliases[]]
  // tierKey: trap | common | school | rare | deep | krillion
  const KRILLION_BANK = [
    {
      id: 'recon-tools',
      cat: 'tools',
      prompt: 'Name a reconnaissance or network scanning tool.',
      hint: 'CLI scanners, subdomain finders, or passive OSINT suites.',
      answers: [
        ['Nmap', 210, 'common', ['network mapper']],
        ['Wireshark', 240, 'common', ['tshark']],
        ['Shodan', 290, 'common', []],
        ['Burp Suite', 260, 'common', ['burp', 'burpsuite']],
        ['Kali Linux', 150, 'trap', ['kali']],
        ['Maltego', 150, 'trap', ['maltego ce']],
        ['Netcat', 360, 'school', ['nc', 'ncat']],
        ['Gobuster', 440, 'school', []],
        ['ffuf', 480, 'school', ['fuzz faster u fool']],
        ['Amass', 510, 'school', ['owasp amass']],
        ['Subfinder', 540, 'school', []],
        ['Nikto', 450, 'school', []],
        ['Masscan', 560, 'school', []],
        ['Recon-ng', 490, 'school', ['reconng']],
        ['theHarvester', 530, 'school', ['harvester']],
        ['Dirsearch', 520, 'school', []],
        ['Feroxbuster', 660, 'rare', []],
        ['RustScan', 690, 'rare', ['rust scan']],
        ['Censys', 640, 'rare', []],
        ['Naabu', 740, 'deep', []],
        ['httpx', 710, 'deep', ['projectdiscovery httpx']],
        ['Katana', 780, 'deep', []],
        ['FOFA', 820, 'deep', []],
        ['ZMap', 760, 'deep', []],
        ['SpiderFoot', 670, 'rare', ['spider foot']],
        ['Sn1per', 730, 'deep', ['sniper']],
        ['Sublist3r', 580, 'school', ['sublister']],
        ['Dnsenum', 750, 'deep', ['dns enum']],
        ['Fierce', 860, 'krillion', []],
        ['Unicornscan', 940, 'krillion', ['unicorn scan']],
        ['Massdns', 910, 'krillion', ['mass dns']],
        ['Puredns', 960, 'krillion', ['pure dns']],
        ['Assetfinder', 870, 'krillion', []],
        ['Bbot', 930, 'krillion', ['black lantern bbot']],
        ['Chaos', 890, 'krillion', ['chaos client']],
        ['Hping3', 790, 'deep', ['hping']]
      ]
    },
    {
      id: 'well-known-ports',
      cat: 'protocols',
      prompt: 'Name a TCP/UDP protocol associated with a port under 1024.',
      hint: 'Classic IANA system services (e.g., SSH, DNS, BGP...)',
      answers: [
        ['HTTP', 200, 'common', ['port 80', '80']],
        ['HTTPS', 210, 'common', ['port 443', '443']],
        ['SSH', 230, 'common', ['port 22', '22', 'secure shell']],
        ['FTP', 250, 'common', ['port 21', '21', '20']],
        ['DNS', 260, 'common', ['port 53', '53']],
        ['Telnet', 150, 'trap', ['port 23', '23']],
        ['SMTP', 340, 'school', ['port 25', '25']],
        ['DHCP', 390, 'school', ['port 67', '68']],
        ['IMAP', 440, 'school', ['port 143', '993']],
        ['POP3', 450, 'school', ['port 110', '995']],
        ['SNMP', 490, 'school', ['port 161', '162']],
        ['NTP', 500, 'school', ['port 123', '123']],
        ['LDAP', 520, 'school', ['port 389']],
        ['LDAPS', 650, 'rare', ['port 636']],
        ['SMB', 430, 'school', ['port 445', '445']],
        ['SFTP', 360, 'school', []],
        ['TFTP', 610, 'rare', ['port 69', '69']],
        ['BGP', 670, 'rare', ['port 179', '179']],
        ['Kerberos', 640, 'rare', ['port 88', '88']],
        ['Syslog', 620, 'rare', ['port 514', '514']],
        ['NetBIOS', 680, 'rare', ['port 137', '138', '139']],
        ['IRC', 630, 'rare', ['port 194', '194']],
        ['RTSP', 760, 'deep', ['port 554', '554']],
        ['IPP', 830, 'deep', ['port 631', '631']],
        ['Whois', 580, 'school', ['port 43', '43']],
        ['Finger', 890, 'krillion', ['port 79', '79']],
        ['Gopher', 920, 'krillion', ['port 70', '70']],
        ['Daytime', 940, 'krillion', ['port 13', '13']],
        ['Chargen', 970, 'krillion', ['port 19', '19']],
        ['Echo', 840, 'deep', ['port 7', '7']],
        ['Ident', 950, 'krillion', ['port 113', '113']],
        ['TACACS+', 880, 'krillion', ['tacacs', 'port 49', '49']],
        ['Rsync', 720, 'deep', ['port 873', '873']],
        ['NNTP', 910, 'krillion', ['port 119', '119']],
        ['AFS', 980, 'krillion', []]
      ]
    },
    {
      id: 'web-vulns',
      cat: 'attacks',
      prompt: 'Name a web application vulnerability or attack class.',
      hint: 'Think OWASP, injection flaws, or browser-side exploits.',
      answers: [
        ['SQL Injection', 200, 'common', ['sqli', 'sql']],
        ['XSS', 220, 'common', ['cross site scripting', 'cross-site scripting']],
        ['CSRF', 320, 'school', ['cross site request forgery', 'xsrf']],
        ['IDOR', 380, 'school', ['broken object level authorization', 'bola']],
        ['SSRF', 440, 'school', ['server side request forgery']],
        ['Clickjacking', 150, 'trap', ['ui redress']],
        ['Directory Traversal', 420, 'school', ['path traversal', 'lfi', 'local file inclusion']],
        ['RFI', 560, 'school', ['remote file inclusion']],
        ['Command Injection', 410, 'school', ['os command injection', 'rce', 'remote code execution']],
        ['XXE', 600, 'rare', ['xml external entity']],
        ['SSTI', 640, 'rare', ['server side template injection']],
        ['Open Redirect', 540, 'school', []],
        ['CORS Misconfiguration', 580, 'school', ['cors']],
        ['HTTP Request Smuggling', 710, 'deep', ['request smuggling', 'cl te', 'te cl']],
        ['Prototype Pollution', 740, 'deep', []],
        ['Insecure Deserialization', 630, 'rare', ['deserialization']],
        ['JWT None Algorithm', 690, 'rare', ['jwt bypass', 'jwt confusion']],
        ['LDAP Injection', 770, 'deep', []],
        ['NoSQL Injection', 660, 'rare', ['nosqli']],
        ['Mass Assignment', 750, 'deep', []],
        ['CRLF Injection', 810, 'deep', ['http response splitting']],
        ['Race Condition', 680, 'rare', ['toctou']],
        ['GraphQL Introspection', 790, 'deep', ['graphql injection']],
        ['Subdomain Takeover', 650, 'rare', []],
        ['Web Cache Poisoning', 830, 'deep', ['cache poisoning']],
        ['DOM Clobbering', 920, 'krillion', []],
        ['XS-Leaks', 950, 'krillion', ['xsleaks', 'cross site leaks']],
        ['DNS Rebinding', 870, 'krillion', []],
        ['Second-Order SQLi', 880, 'krillion', ['second order sqli', 'second order sql injection']],
        ['Expression Language Injection', 930, 'krillion', ['el injection', 'ognl injection']],
        ['Dangling Markup', 960, 'krillion', ['dangling markup injection']],
        ['Parameter Pollution', 860, 'krillion', ['hpp', 'http parameter pollution']],
        ['CSV Injection', 890, 'krillion', ['formula injection']],
        ['Client-Side Template Injection', 910, 'krillion', ['csti']]
      ]
    },
    {
      id: 'famous-malware-vulns',
      cat: 'attacks',
      prompt: 'Name a famous CVE, vulnerability, or malware campaign.',
      hint: 'Named bugs, worms, ransomware families, or CPU flaws.',
      answers: [
        ['WannaCry', 200, 'common', ['wanna cry']],
        ['Log4Shell', 260, 'common', ['log4j', 'cve-2021-44228']],
        ['Heartbleed', 150, 'trap', ['cve-2014-0160']],
        ['Stuxnet', 150, 'trap', []],
        ['Pegasus', 300, 'common', []],
        ['NotPetya', 420, 'school', ['petya']],
        ['Mirai', 460, 'school', ['mirai botnet']],
        ['Spectre', 480, 'school', []],
        ['Meltdown', 490, 'school', []],
        ['EternalBlue', 440, 'school', ['eternal blue', 'ms17-010']],
        ['Shellshock', 520, 'school', []],
        ['SolarWinds', 390, 'school', ['sunburst']],
        ['ILOVEYOU', 380, 'school', ['love bug']],
        ['Conficker', 610, 'rare', []],
        ['Morris Worm', 590, 'school', ['morris']],
        ['LockBit', 550, 'school', ['lockbit 3.0']],
        ['ZeroLogon', 660, 'rare', ['zerologon', 'cve-2020-1472']],
        ['BlueKeep', 690, 'rare', []],
        ['POODLE', 680, 'rare', []],
        ['KRACK', 720, 'deep', []],
        ['Rowhammer', 740, 'deep', ['row hammer']],
        ['PrintNightmare', 650, 'rare', []],
        ['Dirty COW', 670, 'rare', ['dirtycow']],
        ['Dirty Pipe', 760, 'deep', ['dirtypipe']],
        ['XZ Backdoor', 620, 'rare', ['cve-2024-3094', 'xz utils']],
        ['Follina', 810, 'deep', []],
        ['BEAST', 790, 'deep', []],
        ['DROWN', 840, 'deep', []],
        ['MoveIT', 640, 'rare', ['clop']],
        ['RegreSSHion', 880, 'krillion', ['regresshion']],
        ['Looney Tunables', 910, 'krillion', []],
        ['Zenbleed', 930, 'krillion', []],
        ['Badlock', 950, 'krillion', []],
        ['SLAM', 970, 'krillion', []],
        ['Code Red', 750, 'deep', []],
        ['SQL Slammer', 780, 'deep', ['slammer']]
      ]
    },
    {
      id: 'linux-commands',
      cat: 'tools',
      prompt: 'Name a Linux command useful for forensics or debugging.',
      hint: 'Binary inspection, networking, processes, or log triage.',
      answers: [
        ['ls', 200, 'common', []],
        ['grep', 220, 'common', ['egrep', 'fgrep']],
        ['cat', 210, 'common', []],
        ['ps', 280, 'common', ['htop', 'top']],
        ['netstat', 340, 'school', []],
        ['whoami', 150, 'trap', ['id']],
        ['chmod', 250, 'common', []],
        ['strings', 430, 'school', []],
        ['tcpdump', 460, 'school', []],
        ['lsof', 540, 'school', []],
        ['strace', 620, 'rare', []],
        ['ltrace', 730, 'deep', []],
        ['ss', 510, 'school', []],
        ['awk', 450, 'school', ['gawk']],
        ['sed', 440, 'school', []],
        ['find', 330, 'school', []],
        ['file', 480, 'school', []],
        ['hexdump', 560, 'school', ['xxd', 'od']],
        ['objdump', 650, 'rare', []],
        ['readelf', 690, 'rare', []],
        ['nm', 750, 'deep', []],
        ['dmesg', 590, 'school', []],
        ['journalctl', 610, 'rare', []],
        ['iptables', 490, 'school', ['nft']],
        ['stat', 600, 'rare', []],
        ['ldd', 710, 'deep', []],
        ['dig', 470, 'school', ['nslookup']],
        ['sha256sum', 550, 'school', ['md5sum']],
        ['auditctl', 870, 'krillion', ['ausearch']],
        ['perf', 860, 'krillion', []],
        ['bpftrace', 940, 'krillion', ['ebpf']],
        ['gdb', 570, 'school', []],
        ['lsblk', 720, 'deep', []],
        ['lastb', 910, 'krillion', ['last']],
        ['fuser', 890, 'krillion', []],
        ['chisel', 780, 'deep', []],
        ['binwalk', 580, 'school', []],
        ['exiftool', 520, 'school', []]
      ]
    },
    {
      id: 'crypto-algos',
      cat: 'attacks',
      prompt: 'Name a cryptographic cipher, hash function, or key exchange.',
      hint: 'Symmetric, asymmetric, hashing, or elliptic curves.',
      answers: [
        ['AES', 200, 'common', ['aes-256', 'aes256', 'rijndael']],
        ['RSA', 210, 'common', []],
        ['SHA-256', 240, 'common', ['sha256', 'sha2']],
        ['MD5', 150, 'trap', []],
        ['Caesar Cipher', 150, 'trap', ['caesar', 'rot13']],
        ['DES', 340, 'school', ['3des', 'triple des']],
        ['SHA-1', 310, 'school', ['sha1']],
        ['Diffie-Hellman', 430, 'school', ['dh', 'ecdh', 'diffie hellman']],
        ['ECC', 480, 'school', ['elliptic curve', 'ecdsa']],
        ['Blowfish', 520, 'school', []],
        ['Twofish', 640, 'rare', []],
        ['ChaCha20', 610, 'rare', ['chacha', 'chacha20-poly1305']],
        ['RC4', 560, 'school', []],
        ['bcrypt', 530, 'school', []],
        ['scrypt', 680, 'rare', []],
        ['Argon2', 660, 'rare', ['argon2id', 'argon2i']],
        ['PBKDF2', 670, 'rare', []],
        ['Ed25519', 710, 'deep', ['curve25519', 'x25519']],
        ['SHA-3', 590, 'school', ['sha3', 'keccak']],
        ['BLAKE3', 790, 'deep', ['blake2', 'blake2b']],
        ['Vigenere', 450, 'school', ['vigenere cipher']],
        ['Enigma', 420, 'school', []],
        ['ElGamal', 740, 'deep', ['el gamal']],
        ['DSA', 570, 'school', []],
        ['Kyber', 830, 'deep', ['ml-kem', 'crystals-kyber']],
        ['Dilithium', 880, 'krillion', ['ml-dsa']],
        ['Serpent', 860, 'krillion', []],
        ['Salsa20', 840, 'deep', []],
        ['IDEA', 910, 'krillion', []],
        ['Whirlpool', 890, 'krillion', []],
        ['RIPEMD-160', 920, 'krillion', ['ripemd']],
        ['SipHash', 940, 'krillion', []],
        ['Camellia', 960, 'krillion', []],
        ['SPHINCS+', 970, 'krillion', ['sphincs']]
      ]
    },
    {
      id: 'blue-team',
      cat: 'attacks',
      prompt: 'Name a blue-team, SIEM, IDS, or defensive security tool.',
      hint: 'Log collectors, EDRs, firewalls, or packet detectors.',
      answers: [
        ['Firewall', 200, 'common', ['windows defender', 'defender']],
        ['Wireshark', 240, 'common', []],
        ['Splunk', 300, 'common', []],
        ['Snort', 420, 'school', []],
        ['Suricata', 480, 'school', []],
        ['Zeek', 580, 'school', ['bro']],
        ['Wazuh', 560, 'school', []],
        ['pfSense', 460, 'school', ['opnsense']],
        ['CrowdStrike', 430, 'school', ['falcon']],
        ['ELK Stack', 470, 'school', ['elasticsearch', 'kibana', 'elastic']],
        ['QRadar', 540, 'school', ['ibm qradar']],
        ['Microsoft Sentinel', 520, 'school', ['sentinel']],
        ['OSSEC', 660, 'rare', []],
        ['Fail2Ban', 530, 'school', ['fail2ban']],
        ['YARA', 620, 'rare', []],
        ['Sigma', 670, 'rare', ['sigma rules']],
        ['ClamAV', 590, 'school', []],
        ['Volatility', 640, 'rare', ['volatility 3']],
        ['Autopsy', 600, 'rare', []],
        ['Velociraptor', 760, 'deep', []],
        ['ModSecurity', 710, 'deep', ['modsec']],
        ['TheHive', 740, 'deep', ['the hive']],
        ['Cortex', 770, 'deep', []],
        ['MISP', 750, 'deep', []],
        ['Graylog', 690, 'rare', []],
        ['Sysmon', 650, 'rare', []],
        ['CrowdSec', 830, 'deep', []],
        ['Arkime', 890, 'krillion', ['moloch']],
        ['Security Onion', 680, 'rare', []],
        ['Osquery', 790, 'deep', []],
        ['AppArmor', 730, 'deep', []],
        ['SELinux', 630, 'rare', []],
        ['Falco', 840, 'deep', []],
        ['RITA', 940, 'krillion', []],
        ['Stenographer', 960, 'krillion', []],
        ['Chainsaw', 910, 'krillion', []],
        ['Hayabusa', 920, 'krillion', []],
        ['Tetragon', 950, 'krillion', []]
      ]
    },
    {
      id: 'exploitation-tools',
      cat: 'tools',
      prompt: 'Name a password cracking, exploit, or post-exploitation tool.',
      hint: 'CTF staples, AD blood-hounds, C2s, or hash crackers.',
      answers: [
        ['Metasploit', 150, 'trap', ['msfconsole', 'msf']],
        ['Hydra', 150, 'trap', ['thc hydra']],
        ['Hashcat', 260, 'common', []],
        ['John the Ripper', 280, 'common', ['john', 'jtr']],
        ['Aircrack-ng', 340, 'school', ['aircrack']],
        ['SQLMap', 300, 'common', ['sqlmap']],
        ['Cobalt Strike', 460, 'school', []],
        ['BloodHound', 540, 'school', ['bloodhound', 'sharphound']],
        ['Mimikatz', 490, 'school', []],
        ['Impacket', 620, 'rare', []],
        ['Responder', 640, 'rare', []],
        ['CrackMapExec', 660, 'rare', ['cme', 'netexec', 'nxc']],
        ['Evil-WinRM', 690, 'rare', ['evilwinrm']],
        ['Ligolo-ng', 780, 'deep', ['ligolo']],
        ['Chisel', 720, 'deep', []],
        ['Sliver', 760, 'deep', ['sliver c2']],
        ['Havoc', 820, 'deep', ['havoc c2']],
        ['Mythic', 840, 'deep', []],
        ['Medusa', 630, 'rare', []],
        ['BeEF', 580, 'school', ['browser exploitation framework']],
        ['SET', 600, 'rare', ['social engineering toolkit']],
        ['LinPEAS', 590, 'school', ['winpeas', 'peass']],
        ['SearchSploit', 550, 'school', ['exploit-db']],
        ['Pwntools', 650, 'rare', []],
        ['ROPgadget', 770, 'deep', ['ropper']],
        ['Empire', 710, 'deep', ['powershell empire']],
        ['Rubeus', 790, 'deep', []],
        ['Certipy', 870, 'krillion', []],
        ['Kerbrute', 830, 'deep', []],
        ['Covenant', 860, 'krillion', []],
        ['LaZagne', 890, 'krillion', []],
        ['Pspy', 880, 'krillion', ['pspy64']],
        ['Seatbelt', 910, 'krillion', []],
        ['Donut', 930, 'krillion', []],
        ['ScareCrow', 960, 'krillion', []]
      ]
    },
    {
      id: 're-tools',
      cat: 'tools',
      prompt: 'Name a reverse engineering, debugging, or binary analysis tool.',
      hint: 'Disassemblers, decompilers, hex editors, or mobile RE tools.',
      answers: [
        ['Ghidra', 260, 'common', []],
        ['IDA Pro', 290, 'common', ['ida', 'ida free']],
        ['GDB', 300, 'common', ['pwndbg', 'gef', 'peda']],
        ['Radare2', 490, 'school', ['r2']],
        ['Cutter', 620, 'rare', []],
        ['Binary Ninja', 580, 'school', ['binja']],
        ['x64dbg', 460, 'school', ['x32dbg', 'ollydbg']],
        ['WinDbg', 590, 'school', []],
        ['Frida', 640, 'rare', []],
        ['jadx', 660, 'rare', ['jadx-gui']],
        ['apktool', 610, 'rare', []],
        ['dnSpy', 680, 'rare', ['ilspy']],
        ['ILSpy', 740, 'deep', []],
        ['Angr', 780, 'deep', []],
        ['LLDB', 560, 'school', []],
        ['Cheat Engine', 150, 'trap', ['cheatengine']],
        ['ImHex', 720, 'deep', []],
        ['010 Editor', 750, 'deep', []],
        ['HxD', 650, 'rare', []],
        ['Hopper', 770, 'deep', []],
        ['Rizin', 860, 'krillion', []],
        ['Detect It Easy', 820, 'deep', ['die']],
        ['PE-bear', 850, 'krillion', ['pebear']],
        ['pestudio', 810, 'deep', []],
        ['Objection', 870, 'krillion', []],
        ['Smali', 840, 'deep', ['baksmali']],
        ['JD-GUI', 760, 'deep', []],
        ['QEMU', 630, 'rare', []],
        ['Unicorn', 890, 'krillion', ['unicorn engine']],
        ['Capstone', 910, 'krillion', []],
        ['RetDec', 940, 'krillion', []],
        ['Bochs', 950, 'krillion', []],
        ['Triton', 970, 'krillion', []]
      ]
    },
    {
      id: 'net-protocols',
      cat: 'protocols',
      prompt: 'Name a networking, tunneling, or VPN protocol.',
      hint: 'Layer 2–7 protocols, routing, or encrypted tunnels.',
      answers: [
        ['TCP', 200, 'common', []],
        ['UDP', 210, 'common', []],
        ['HTTP', 220, 'common', ['http/2', 'http/3']],
        ['ARP', 360, 'school', []],
        ['ICMP', 390, 'school', ['ping']],
        ['TLS', 310, 'school', ['ssl']],
        ['IPsec', 490, 'school', ['ikev2']],
        ['WireGuard', 540, 'school', ['wireguard']],
        ['OpenVPN', 440, 'school', []],
        ['OSPF', 600, 'rare', []],
        ['BGP', 620, 'rare', []],
        ['VLAN', 430, 'school', ['802.1q']],
        ['QUIC', 650, 'rare', []],
        ['GRE', 740, 'deep', []],
        ['STP', 660, 'rare', ['spanning tree']],
        ['MPLS', 720, 'deep', []],
        ['SIP', 670, 'rare', []],
        ['MQTT', 680, 'rare', []],
        ['SOCKS5', 560, 'school', ['socks']],
        ['DNS over HTTPS', 610, 'rare', ['doh']],
        ['VXLAN', 830, 'deep', []],
        ['EIGRP', 790, 'deep', []],
        ['RIP', 640, 'rare', []],
        ['LLDP', 810, 'deep', ['cdp']],
        ['RADIUS', 690, 'rare', []],
        ['Diameter', 890, 'krillion', []],
        ['SCTP', 910, 'krillion', []],
        ['GTP', 940, 'krillion', []],
        ['HSRP', 860, 'krillion', ['vrrp']],
        ['L2TP', 710, 'deep', []],
        ['PPTP', 630, 'rare', []],
        ['SMB', 420, 'school', []],
        ['IGMP', 840, 'deep', []],
        ['WebSocket', 530, 'school', ['wss']],
        ['gRPC', 680, 'rare', []],
        ['CoAP', 930, 'krillion', []],
        ['BGPsec', 970, 'krillion', []]
      ]
    },
    {
      id: 'sec-frameworks',
      cat: 'protocols',
      prompt: 'Name a cybersecurity standard, framework, or certification.',
      hint: 'Compliance standards, threat matrices, or well-known certs.',
      answers: [
        ['OWASP', 220, 'common', ['owasp top 10']],
        ['NIST', 280, 'common', ['nist csf']],
        ['ISO 27001', 300, 'common', ['iso27001']],
        ['CEH', 150, 'trap', ['certified ethical hacker']],
        ['CISSP', 350, 'school', []],
        ['OSCP', 390, 'school', []],
        ['Security+', 340, 'school', ['comptia security+', 'sec+']],
        ['MITRE ATT&CK', 430, 'school', ['mitre', 'attack']],
        ['SOC 2', 420, 'school', ['soc2']],
        ['GDPR', 380, 'school', []],
        ['PCI DSS', 470, 'school', ['pci']],
        ['HIPAA', 460, 'school', []],
        ['Cyber Kill Chain', 530, 'school', ['kill chain']],
        ['CIS Controls', 610, 'rare', ['cis']],
        ['CVSS', 580, 'school', []],
        ['PTES', 740, 'deep', []],
        ['OSSTMM', 840, 'deep', []],
        ['Diamond Model', 760, 'deep', []],
        ['STRIDE', 650, 'rare', []],
        ['PASTA', 860, 'krillion', []],
        ['DREAD', 810, 'deep', []],
        ['CISM', 640, 'rare', []],
        ['CISA', 630, 'rare', []],
        ['GPEN', 720, 'deep', []],
        ['eJPT', 600, 'rare', []],
        ['CRTO', 790, 'deep', []],
        ['OSEP', 780, 'deep', []],
        ['COBIT', 750, 'deep', []],
        ['FedRAMP', 710, 'deep', []],
        ['SLSA', 890, 'krillion', []],
        ['SBOM', 770, 'deep', []],
        ['SABSA', 950, 'krillion', []],
        ['OCTAVE', 940, 'krillion', []],
        ['NIST 800-53', 820, 'deep', []],
        ['IEC 62443', 920, 'krillion', []]
      ]
    },
    {
      id: 'social-attacks',
      cat: 'attacks',
      prompt: 'Name a social engineering, auth, or network attack technique.',
      hint: 'Human-factor tricks, credential attacks, or LAN spoofing.',
      answers: [
        ['Phishing', 200, 'common', []],
        ['DDoS', 220, 'common', ['dos']],
        ['Man in the Middle', 250, 'common', ['mitm']],
        ['Brute Force', 240, 'common', ['dictionary attack']],
        ['Vishing', 420, 'school', ['voice phishing']],
        ['Smishing', 430, 'school', ['sms phishing']],
        ['Spear Phishing', 360, 'school', []],
        ['Whaling', 490, 'school', []],
        ['Baiting', 530, 'school', []],
        ['Tailgating', 520, 'school', ['piggybacking']],
        ['Pretexting', 560, 'school', []],
        ['ARP Spoofing', 470, 'school', ['arp poisoning']],
        ['DNS Spoofing', 510, 'school', ['dns poisoning']],
        ['Password Spraying', 580, 'school', []],
        ['Credential Stuffing', 540, 'school', []],
        ['Session Hijacking', 550, 'school', []],
        ['Typosquatting', 640, 'rare', []],
        ['Watering Hole', 660, 'rare', []],
        ['Evil Twin', 610, 'rare', []],
        ['Quid Pro Quo', 690, 'rare', []],
        ['Pass-the-Hash', 670, 'rare', ['pass the hash', 'pth']],
        ['Kerberoasting', 730, 'deep', []],
        ['AS-REP Roasting', 810, 'deep', ['asrep roasting']],
        ['Golden Ticket', 740, 'deep', []],
        ['Silver Ticket', 820, 'deep', []],
        ['BGP Hijacking', 790, 'deep', []],
        ['SIM Swapping', 620, 'rare', []],
        ['MFA Fatigue', 680, 'rare', ['push bombing']],
        ['Homograph Attack', 850, 'krillion', ['idn homograph']],
        ['Dumpster Diving', 590, 'school', []],
        ['Shoulder Surfing', 480, 'school', []],
        ['DCSync', 830, 'deep', []],
        ['MAC Flooding', 760, 'deep', []],
        ['VLAN Hopping', 860, 'krillion', []],
        ['BGP Route Leak', 910, 'krillion', []],
        ['LLMNR Poisoning', 880, 'krillion', []],
        ['Quishing', 770, 'deep', ['qr phishing']],
        ['Evilginx', 780, 'deep', []],
        ['Tabnabbing', 930, 'krillion', ['reverse tabnabbing']]
      ]
    },
    {
      id: 'sec-distros',
      cat: 'tools',
      prompt: 'Name a security-focused Linux distro or lab platform.',
      hint: 'Pentest OSes, privacy distros, or CTF training sites.',
      answers: [
        ['Kali Linux', 200, 'common', ['kali']],
        ['Parrot OS', 270, 'common', ['parrot', 'parrotsec']],
        ['TryHackMe', 250, 'common', ['thm']],
        ['Hack The Box', 240, 'common', ['htb', 'hackthebox']],
        ['Tails', 390, 'school', ['tails os']],
        ['Qubes OS', 510, 'school', ['qubes']],
        ['BlackArch', 460, 'school', []],
        ['Whonix', 580, 'school', []],
        ['PortSwigger Academy', 480, 'school', ['portswigger']],
        ['PicoCTF', 430, 'school', []],
        ['VulnHub', 540, 'school', []],
        ['BackTrack', 150, 'trap', ['backtrack']],
        ['REMnux', 720, 'deep', []],
        ['FLARE VM', 740, 'deep', ['flarevm']],
        ['SIFT Workstation', 760, 'deep', ['sift', 'sans sift']],
        ['Metasploitable', 520, 'school', []],
        ['DVWA', 470, 'school', []],
        ['Juice Shop', 530, 'school', ['owasp juice shop']],
        ['Security Onion', 640, 'rare', []],
        ['Pentoo', 840, 'deep', []],
        ['Kodachi', 870, 'krillion', []],
        ['Tsurugi Linux', 910, 'krillion', ['tsurugi']],
        ['CAINE', 880, 'krillion', []],
        ['Athena OS', 830, 'deep', []],
        ['Exegol', 860, 'krillion', []],
        ['Commando VM', 820, 'deep', []],
        ['OverTheWire', 550, 'school', ['bandit']],
        ['pwn.college', 780, 'deep', ['pwn college']],
        ['Root-Me', 690, 'rare', ['rootme']],
        ['OffSec PG', 730, 'deep', ['proving grounds']],
        ['Cryptohack', 770, 'deep', ['cryptohack']],
        ['ArchStrike', 930, 'krillion', []],
        ['Buscador', 960, 'krillion', []],
        ['SamuraiWTF', 950, 'krillion', []]
      ]
    },
    {
      id: 'http-headers',
      cat: 'protocols',
      prompt: 'Name an HTTP security header or authentication mechanism.',
      hint: 'Response headers defending browsers, or modern auth specs.',
      answers: [
        ['CORS', 230, 'common', ['access-control-allow-origin']],
        ['JWT', 250, 'common', ['json web token']],
        ['OAuth', 260, 'common', ['oauth 2', 'oauth2']],
        ['CSP', 410, 'school', ['content-security-policy', 'content security policy']],
        ['HSTS', 460, 'school', ['strict-transport-security']],
        ['X-Frame-Options', 490, 'school', ['x frame options']],
        ['MFA', 220, 'common', ['2fa', 'totp']],
        ['SAML', 540, 'school', []],
        ['OpenID Connect', 560, 'school', ['oidc']],
        ['Passkeys', 520, 'school', ['webauthn', 'fido2']],
        ['Kerberos', 580, 'school', []],
        ['NTLM', 610, 'rare', []],
        ['X-Content-Type-Options', 640, 'rare', ['nosniff']],
        ['Referrer-Policy', 660, 'rare', ['referrer policy']],
        ['Permissions-Policy', 720, 'deep', ['feature-policy']],
        ['SameSite', 590, 'school', ['httponly', 'secure cookie']],
        ['Set-Cookie', 390, 'school', ['cookie']],
        ['Authorization', 340, 'school', ['bearer']],
        ['mTLS', 690, 'rare', ['mutual tls']],
        ['SRI', 790, 'deep', ['subresource integrity']],
        ['COOP', 860, 'krillion', ['cross-origin-opener-policy']],
        ['COEP', 880, 'krillion', ['cross-origin-embedder-policy']],
        ['CORP', 890, 'krillion', ['cross-origin-resource-policy']],
        ['Clear-Site-Data', 910, 'krillion', []],
        ['PKCE', 770, 'deep', []],
        ['HOTP', 820, 'deep', []],
        ['DPoP', 940, 'krillion', []],
        ['Expect-CT', 920, 'krillion', []],
        ['HPKP', 930, 'krillion', ['public key pinning']],
        ['PASETO', 950, 'krillion', []],
        ['Macaroons', 970, 'krillion', []]
      ]
    }
  ];

  const TIER_META = {
    miss: { label: 'Timeout', cls: 'kr-tier-miss', zone: 'Clearnet Surface' },
    trap: { label: 'Honeypot', cls: 'kr-tier-trap', zone: 'Too Clever Trap' },
    common: { label: 'Surface', cls: 'kr-tier-common', zone: 'Clearnet Surface' },
    school: { label: 'Schooler', cls: 'kr-tier-school', zone: 'Proxy Shelf' },
    rare: { label: 'Rare', cls: 'kr-tier-rare', zone: 'Deep Packet Zone' },
    deep: { label: 'Deep Cut', cls: 'kr-tier-deep', zone: 'Zero-Day Trench' },
    krillion: { label: 'One in a Krillion', cls: 'kr-tier-krillion', zone: 'Krillion Abyss' }
  };

  function getDaySeed() {
    try {
      const parts = new Intl.DateTimeFormat('en-CA', {
        timeZone: 'Asia/Kolkata',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit'
      }).format(new Date());
      let h = 2166136261;
      for (let i = 0; i < parts.length; i++) {
        h ^= parts.charCodeAt(i);
        h = Math.imul(h, 16777619);
      }
      return { seed: h >>> 0, label: parts };
    } catch (_) {
      return { seed: 4242, label: 'Today' };
    }
  }

  function seededShuffle(arr, seed) {
    const out = arr.slice();
    let s = seed >>> 0;
    const rand = () => {
      s = (Math.imul(1664525, s) + 1013904223) >>> 0;
      return s / 4294967296;
    };
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  }

  function matchAnswer(promptObj, rawInput) {
    const norm = normalizeText(rawInput);
    const comp = compactText(rawInput);
    if (!norm || norm.length < 1) return null;

    // 1. Exact canonical or alias match
    for (const row of promptObj.answers) {
      const [label, meters, tier, aliases] = row;
      const candidates = [label, ...(aliases || [])];
      for (const c of candidates) {
        if (normalizeText(c) === norm || (comp.length >= 2 && compactText(c) === comp)) {
          return { label, meters, tier };
        }
      }
    }
    // 2. Mild prefix/substring match only for longer inputs (>= 5 chars)
    if (comp.length >= 5) {
      for (const row of promptObj.answers) {
        const [label, meters, tier, aliases] = row;
        const candidates = [label, ...(aliases || [])];
        for (const c of candidates) {
          const cc = compactText(c);
          if (cc.length >= 5 && (cc.startsWith(comp) || comp.startsWith(cc))) {
            return { label, meters, tier };
          }
        }
      }
    }
    return null;
  }

  function getZoneLabel(depth) {
    if (depth >= 5600) return 'Krillion Abyss';
    if (depth >= 4200) return 'Zero-Day Trench';
    if (depth >= 2800) return 'Deep Packet Zone';
    if (depth >= 1200) return 'Proxy Shelf';
    return 'Clearnet Surface';
  }

  function mountKrillion(bodyEl, isActiveFn) {
    const BEST_KEY = 'anon_krillion_best';
    const STREAK_KEY = 'anon_krillion_streak';
    const ROUND_SEC = 25;
    const TOTAL_ROUNDS = 7;
    const MAX_DEPTH = TOTAL_ROUNDS * 1000;

    let bestDepth = Number(safeGet(BEST_KEY, 0)) || 0;
    let streak = Number(safeGet(STREAK_KEY, 0)) || 0;

    bodyEl.classList.add('win-body--flush');
    bodyEl.innerHTML = `
      <div class="game-shell">
        <div class="game-hud">
          <div class="game-stats">
            <div class="game-stat">
              <span class="game-stat-lbl">Depth</span>
              <span class="game-stat-val game-stat-val--cyan" data-kr-depth>0 m</span>
            </div>
            <div class="game-stat">
              <span class="game-stat-lbl">Best</span>
              <span class="game-stat-val game-stat-val--amber" data-kr-best>${bestDepth} m</span>
            </div>
            <div class="game-stat">
              <span class="game-stat-lbl">Streak</span>
              <span class="game-stat-val game-stat-val--emerald" data-kr-streak>${streak}</span>
            </div>
          </div>
          <div class="game-controls-inline">
            <button type="button" class="game-chip-btn" data-kr-ping title="Emit sonar ping">Ping</button>
            <button type="button" class="game-chip-btn" data-kr-menu>Packs</button>
          </div>
        </div>
        <div class="krillion-shell">
          <div class="krillion-dive-pane" data-kr-dive-pane aria-label="Interactive submarine dive viewport">
            <canvas class="krillion-dive-canvas" data-kr-canvas></canvas>
            <div class="krillion-dive-hud">
              <div class="krillion-dive-top">
                <span>0 m</span>
                <span>7 km max</span>
              </div>
              <div class="krillion-dive-bottom">
                <div class="krillion-dive-meters" data-kr-dive-meters>0 m</div>
                <div class="krillion-dive-zone" data-kr-dive-zone>Clearnet Surface</div>
                <div class="krillion-dive-hint">Move to aim &middot; Click for sonar</div>
              </div>
            </div>
          </div>
          <div class="krillion-main" data-kr-main></div>
        </div>
      </div>
    `;

    const depthEl = bodyEl.querySelector('[data-kr-depth]');
    const bestEl = bodyEl.querySelector('[data-kr-best]');
    const streakEl = bodyEl.querySelector('[data-kr-streak]');
    const menuBtn = bodyEl.querySelector('[data-kr-menu]');
    const pingBtn = bodyEl.querySelector('[data-kr-ping]');
    const mainEl = bodyEl.querySelector('[data-kr-main]');
    const divePane = bodyEl.querySelector('[data-kr-dive-pane]');
    const diveCanvas = bodyEl.querySelector('[data-kr-canvas]');
    const diveMetersEl = bodyEl.querySelector('[data-kr-dive-meters]');
    const diveZoneEl = bodyEl.querySelector('[data-kr-dive-zone]');
    const ctx = diveCanvas.getContext('2d');

    let deck = [];
    let packName = 'Daily Dive';
    let roundIdx = 0;
    let totalDepth = 0;
    let results = [];
    let roundDeadline = 0;
    let timerFillEl = null;
    let timerSecEl = null;
    let lastShownSec = ROUND_SEC;
    let phase = 'menu'; // menu | playing | reveal | summary
    let alive = true;
    let rafId = 0;
    let lastTs = performance.now();

    // Submarine spring-physics & interactive ocean state
    let cw = 206;
    let ch = 460;
    let targetDepth = 0;
    let displayDepth = 0;
    let depthVel = 0;
    let subTilt = 0;
    let propAngle = 0;
    let accentHex = '#60a5fa';
    let pointerX = 0.72;
    let pointerY = 0.52;
    let pointerActive = false;

    const bubbles = [];
    const pings = [];
    const callouts = [];
    const motes = Array.from({ length: 42 }, (_, i) => ({
      x: Math.random(),
      y: Math.random(),
      r: 0.7 + Math.random() * 1.6,
      s: 0.25 + Math.random() * 0.75,
      a: 0.14 + Math.random() * 0.34,
      warm: i % 11 === 0
    }));

    function spawnPing(nx, ny, color = '#60a5fa', sound = true) {
      pings.push({
        x: nx !== undefined ? nx : cw * 0.5,
        y: ny !== undefined ? ny : getSubScreenY(),
        r: 6,
        maxR: Math.max(cw, ch) * 0.85,
        color,
        life: 1
      });
      if (sound) {
        getAudio().playTone(840, 0.34, 'sine', 0.055, 520);
      }
    }

    function spawnBubbles(count, burst = 1) {
      const subY = getSubScreenY();
      const subX = cw * 0.5;
      for (let i = 0; i < count; i++) {
        bubbles.push({
          x: subX - 24 + (Math.random() - 0.5) * 14,
          y: subY + (Math.random() - 0.5) * 10,
          vx: (-12 - Math.random() * 26) * burst + (Math.random() - 0.5) * 16,
          vy: (-24 - Math.random() * 44) * burst,
          r: 1.1 + Math.random() * 2.8,
          life: 1,
          decay: 0.45 + Math.random() * 0.55
        });
      }
      if (bubbles.length > 90) bubbles.splice(0, bubbles.length - 90);
    }

    function spawnCallout(text, color) {
      callouts.push({
        x: cw * 0.5,
        y: Math.max(54, getSubScreenY() - 22),
        text,
        color,
        life: 1
      });
    }

    function getSubScreenY() {
      const pct = Math.max(0, Math.min(1, displayDepth / MAX_DEPTH));
      const minY = Math.min(ch * 0.28, 66);
      const maxY = Math.max(minY + 30, ch - 82);
      return minY + pct * (maxY - minY);
    }

    function resizeDiveCanvas() {
      if (!divePane || !alive) return;
      const rect = divePane.getBoundingClientRect();
      cw = Math.max(120, Math.round(rect.width));
      ch = Math.max(100, Math.round(rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      diveCanvas.width = Math.floor(cw * dpr);
      diveCanvas.height = Math.floor(ch * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function updateDepthTarget(val, tierColor) {
      const delta = val - targetDepth;
      targetDepth = Math.max(0, Math.min(MAX_DEPTH, val));
      if (tierColor) accentHex = tierColor;
      bestEl.textContent = `${bestDepth} m`;
      streakEl.textContent = String(streak);
      if (delta > 0) {
        spawnBubbles(Math.min(26, Math.max(10, Math.round(delta / 45))), 1.4);
        spawnPing(cw * 0.5, getSubScreenY(), accentHex, false);
        spawnCallout(`+${delta} m`, accentHex);
      } else if (val === 0 && displayDepth > 80) {
        spawnBubbles(12, 1.1);
      }
    }

    function drawSubmarine(now, x, y, tilt) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(tilt);

      // Searchlight cone aiming gently toward pointer
      const aimX = pointerActive ? (pointerX * cw - x) : 95;
      const aimY = pointerActive ? (pointerY * ch - y) : 14;
      const beamAngle = Math.max(-0.55, Math.min(0.62, Math.atan2(aimY, Math.max(40, Math.abs(aimX)))));
      const beamLen = Math.min(180, Math.max(92, cw * 0.85));

      ctx.save();
      ctx.translate(24, 1);
      ctx.rotate(beamAngle * 0.55);
      const beamGrad = ctx.createLinearGradient(0, 0, beamLen, 0);
      beamGrad.addColorStop(0, 'rgba(253, 230, 138, 0.24)');
      beamGrad.addColorStop(0.55, 'rgba(147, 197, 253, 0.08)');
      beamGrad.addColorStop(1, 'rgba(147, 197, 253, 0)');
      ctx.fillStyle = beamGrad;
      ctx.beginPath();
      ctx.moveTo(0, -3);
      ctx.lineTo(beamLen, -34);
      ctx.lineTo(beamLen, 34);
      ctx.lineTo(0, 3);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      // Rear stabilizer fins
      ctx.fillStyle = '#334155';
      ctx.beginPath();
      ctx.moveTo(-25, 0);
      ctx.lineTo(-33, -9);
      ctx.lineTo(-29, 0);
      ctx.lineTo(-33, 9);
      ctx.closePath();
      ctx.fill();

      // Spinning propeller blades
      const bladeH = 4 + Math.abs(Math.sin(propAngle)) * 6.5;
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-32.5, -bladeH);
      ctx.lineTo(-32.5, bladeH);
      ctx.stroke();

      // Conning sail / fin & antenna mast
      ctx.fillStyle = '#1e293b';
      ctx.strokeStyle = 'rgba(203, 213, 225, 0.48)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(-6, -8);
      ctx.lineTo(-2, -17);
      ctx.lineTo(8, -17);
      ctx.lineTo(11, -8);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.strokeStyle = 'rgba(203, 213, 225, 0.5)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(3, -17);
      ctx.lineTo(3, -24);
      ctx.stroke();

      // Navigation beacon pulse on mast
      const blink = 0.45 + 0.55 * Math.sin(now * 0.006);
      ctx.fillStyle = accentHex;
      ctx.globalAlpha = blink;
      ctx.beginPath();
      ctx.arc(3, -24, 1.9, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;

      // Main sleek bathyscaphe hull
      const hullGrad = ctx.createLinearGradient(0, -11, 0, 11);
      hullGrad.addColorStop(0, '#475569');
      hullGrad.addColorStop(0.38, '#1e293b');
      hullGrad.addColorStop(1, '#090d16');
      ctx.fillStyle = hullGrad;
      ctx.strokeStyle = 'rgba(226, 232, 240, 0.58)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(-28, 0);
      ctx.bezierCurveTo(-24, -10.5, -10, -11, 10, -10.5);
      ctx.bezierCurveTo(22, -10, 29, -5.2, 29.5, 0);
      ctx.bezierCurveTo(29, 5.2, 22, 10, 10, 10.5);
      ctx.bezierCurveTo(-10, 11, -24, 10.5, -28, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Trim stripe along flank
      ctx.strokeStyle = accentHex;
      ctx.globalAlpha = 0.72;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(-17, 2.5);
      ctx.lineTo(14, 2.5);
      ctx.stroke();
      ctx.globalAlpha = 1;

      // Viewport glass dome (nose)
      ctx.fillStyle = '#0f172a';
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(19.5, 0, 4.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Warm cabin highlight inside glass dome
      ctx.fillStyle = '#fde68a';
      ctx.globalAlpha = 0.85;
      ctx.beginPath();
      ctx.arc(20.6, -0.8, 2.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;

      // Specular highlight along top ridge
      ctx.strokeStyle = 'rgba(248, 250, 252, 0.35)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(-12, -7.8);
      ctx.lineTo(12, -7.4);
      ctx.stroke();

      ctx.restore();
    }

    function drawDiveFrame(now, dt) {
      // Critically damped smooth descent (zero jarring overshoot)
      const force = (targetDepth - displayDepth) * 7.2;
      depthVel = (depthVel + force * dt) * Math.pow(0.018, dt);
      displayDepth += depthVel * dt;
      if (Math.abs(targetDepth - displayDepth) < 0.6 && Math.abs(depthVel) < 1.2) {
        displayDepth = targetDepth;
        depthVel = 0;
      }

      const depthNorm = Math.max(0, Math.min(1, displayDepth / MAX_DEPTH));
      const speedMag = Math.abs(depthVel);
      propAngle += dt * (9 + Math.min(28, speedMag * 0.04));

      const targetTilt = Math.max(-0.42, Math.min(0.42, depthVel * 0.00048));
      subTilt += (targetTilt - subTilt) * Math.min(1, dt * 8);

      // Keep UI depth numbers smoothly rolling in sync
      const rounded = Math.round(displayDepth);
      if (depthEl) depthEl.textContent = `${rounded} m`;
      if (diveMetersEl) diveMetersEl.textContent = `${rounded} m`;
      if (diveZoneEl) diveZoneEl.textContent = getZoneLabel(rounded);

      // Ambient prop bubbles while moving or idling
      if (Math.random() < (speedMag > 45 ? 0.42 : 0.08)) {
        spawnBubbles(1, speedMag > 45 ? 1.0 : 0.5);
      }

      // Ocean gradient shifting darker with depth
      const bgGrad = ctx.createLinearGradient(0, 0, 0, ch);
      const topBlue = Math.round(42 - depthNorm * 28);
      const topGreen = Math.round(28 - depthNorm * 18);
      bgGrad.addColorStop(0, `rgb(7, ${topGreen}, ${topBlue})`);
      bgGrad.addColorStop(0.55, `rgb(5, ${Math.max(7, Math.round(14 - depthNorm * 7))}, ${Math.max(14, Math.round(28 - depthNorm * 14))})`);
      bgGrad.addColorStop(1, '#04060b');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, cw, ch);

      // Subtle diagonal surface light shafts (fade as you dive deep)
      const shaftAlpha = Math.max(0, (1 - depthNorm * 1.45) * 0.085);
      if (shaftAlpha > 0.004) {
        ctx.save();
        for (let i = 0; i < 3; i++) {
          const sx = (cw * (0.18 + i * 0.34)) + Math.sin(now * 0.00045 + i * 2.1) * 14;
          const sg = ctx.createLinearGradient(sx, 0, sx + 26, ch * 0.65);
          sg.addColorStop(0, `rgba(147, 197, 253, ${shaftAlpha})`);
          sg.addColorStop(1, 'rgba(147, 197, 253, 0)');
          ctx.fillStyle = sg;
          ctx.beginPath();
          ctx.moveTo(sx - 18, 0);
          ctx.lineTo(sx + 18, 0);
          ctx.lineTo(sx + 54, ch * 0.68);
          ctx.lineTo(sx - 12, ch * 0.68);
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();
      }

      // Animated surface wave line
      const waveY = 26 - depthNorm * 28;
      if (waveY > -12) {
        ctx.strokeStyle = 'rgba(147, 197, 253, 0.32)';
        ctx.lineWidth = 1.25;
        ctx.beginPath();
        for (let wx = 0; wx <= cw; wx += 8) {
          const wy = waveY + Math.sin(wx * 0.045 + now * 0.0022) * 3 + Math.cos(wx * 0.02 - now * 0.0014) * 1.5;
          if (wx === 0) ctx.moveTo(wx, wy);
          else ctx.lineTo(wx, wy);
        }
        ctx.stroke();
      }

      // Depth strata ruler lines scrolling past as parallax!
      ctx.font = '10px "Share Tech Mono", monospace';
      const rulerSpacing = 74;
      const scrollPx = (displayDepth / 500) * rulerSpacing;
      const startRow = Math.floor(scrollPx / rulerSpacing) - 1;
      for (let row = startRow; row < startRow + Math.ceil(ch / rulerSpacing) + 3; row++) {
        const ly = row * rulerSpacing - scrollPx + 50;
        if (ly < -10 || ly > ch + 10) continue;
        const metersMark = row * 500;
        if (metersMark < 0 || metersMark > MAX_DEPTH) continue;
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.1)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(0, ly);
        ctx.lineTo(cw, ly);
        ctx.stroke();
        if (ly > 34 && ly < ch - 58) {
          ctx.fillStyle = 'rgba(148, 163, 184, 0.36)';
          ctx.fillText(`${metersMark}m`, 8, ly - 4);
        }
      }

      // Deep trench ridge silhouette near abyss floor
      if (depthNorm > 0.55) {
        const floorFade = Math.min(1, (depthNorm - 0.55) / 0.45);
        const fy = ch - floorFade * 48;
        ctx.fillStyle = `rgba(9, 12, 20, ${0.4 + floorFade * 0.5})`;
        ctx.beginPath();
        ctx.moveTo(0, ch);
        ctx.lineTo(0, fy + 16);
        ctx.lineTo(cw * 0.28, fy + 4);
        ctx.lineTo(cw * 0.56, fy + 14);
        ctx.lineTo(cw * 0.82, fy);
        ctx.lineTo(cw, fy + 12);
        ctx.lineTo(cw, ch);
        ctx.closePath();
        ctx.fill();
      }

      // Drifting parallax marine snow / packet motes
      const driftVel = Math.max(0.02, speedMag * 0.00055);
      for (let i = 0; i < motes.length; i++) {
        const m = motes[i];
        m.y -= (driftVel + 0.008 * m.s) * dt * (depthVel >= -2 ? 1 : -1);
        if (m.y < 0) { m.y += 1; m.x = Math.random(); }
        if (m.y > 1) { m.y -= 1; m.x = Math.random(); }
        const mx = m.x * cw + Math.sin(now * 0.0008 + i) * 3;
        const my = m.y * ch;
        ctx.fillStyle = m.warm && depthNorm > 0.4
          ? `rgba(251, 191, 36, ${m.a})`
          : `rgba(147, 197, 253, ${m.a})`;
        ctx.beginPath();
        ctx.arc(mx, my, m.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Expanding sonar ping waves
      for (let i = pings.length - 1; i >= 0; i--) {
        const p = pings[i];
        p.r += dt * 135;
        p.life -= dt * 0.82;
        if (p.life <= 0) {
          pings.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.strokeStyle = p.color;
        ctx.globalAlpha = Math.max(0, p.life * 0.55);
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Buoyant submarine bobbing
      const bobY = Math.sin(now * 0.0021) * 4.2;
      const bobX = Math.cos(now * 0.0012) * 2.5;
      const subX = cw * 0.5 + bobX;
      const subY = getSubScreenY() + bobY;

      // Subtle guide tether line down from surface
      ctx.strokeStyle = 'rgba(96, 165, 250, 0.14)';
      ctx.setLineDash([3, 5]);
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(cw * 0.5, 0);
      ctx.lineTo(subX, subY - 12);
      ctx.stroke();
      ctx.setLineDash([]);

      // Draw rising bubbles
      for (let i = bubbles.length - 1; i >= 0; i--) {
        const b = bubbles[i];
        b.x += (b.vx + Math.sin(now * 0.006 + i) * 6) * dt;
        b.y += b.vy * dt;
        b.life -= dt * b.decay;
        if (b.life <= 0) {
          bubbles.splice(i, 1);
          continue;
        }
        ctx.strokeStyle = `rgba(203, 213, 225, ${b.life * 0.55})`;
        ctx.lineWidth = 0.9;
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Render the bathyscaphe
      drawSubmarine(now, subX, subY, subTilt);

      // Floating +meters callouts
      for (let i = callouts.length - 1; i >= 0; i--) {
        const c = callouts[i];
        c.y -= dt * 32;
        c.life -= dt * 0.72;
        if (c.life <= 0) {
          callouts.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.font = '700 13px "Share Tech Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillStyle = c.color;
        ctx.globalAlpha = Math.max(0, Math.min(1, c.life * 1.25));
        ctx.fillText(c.text, c.x, c.y);
        ctx.restore();
      }

      // Silky 60fps countdown bar during active prompt
      if (phase === 'playing' && roundDeadline > 0) {
        const left = Math.max(0, roundDeadline - Date.now());
        const pct = left / (ROUND_SEC * 1000);
        const secs = Math.ceil(left / 1000);
        if (timerFillEl) {
          timerFillEl.style.transform = `scaleX(${pct.toFixed(4)})`;
          timerFillEl.classList.toggle('is-urgent', secs <= 6);
        }
        if (timerSecEl && secs !== lastShownSec) {
          lastShownSec = secs;
          timerSecEl.textContent = `${secs}s`;
        }
        if (left <= 0) {
          roundDeadline = 0;
          finishRound(null);
        }
      }
    }

    function loop(ts) {
      if (!alive) return;
      const dt = Math.min(0.05, Math.max(0.001, (ts - lastTs) / 1000));
      lastTs = ts;
      drawDiveFrame(ts, dt);
      rafId = requestAnimationFrame(loop);
    }

    divePane.addEventListener('pointermove', (e) => {
      const r = divePane.getBoundingClientRect();
      pointerX = (e.clientX - r.left) / Math.max(1, r.width);
      pointerY = (e.clientY - r.top) / Math.max(1, r.height);
      pointerActive = true;
    });
    divePane.addEventListener('pointerleave', () => {
      pointerActive = false;
    });
    divePane.addEventListener('pointerdown', (e) => {
      const r = divePane.getBoundingClientRect();
      spawnPing(e.clientX - r.left, e.clientY - r.top, accentHex, true);
      spawnBubbles(6, 0.8);
    });
    if (pingBtn) {
      pingBtn.addEventListener('click', () => {
        spawnPing(cw * 0.5, getSubScreenY(), accentHex, true);
        spawnBubbles(8, 0.9);
      });
    }

    const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(resizeDiveCanvas) : null;
    if (ro) ro.observe(divePane);

    function renderMenu() {
      phase = 'menu';
      roundDeadline = 0;
      timerFillEl = null;
      timerSecEl = null;
      totalDepth = 0;
      results = [];
      accentHex = '#60a5fa';
      updateDepthTarget(0, '#60a5fa');
      const day = getDaySeed();

      mainEl.innerHTML = `
        <div class="krillion-panel-anim">
          <div>
            <div class="win-eyebrow">Cybersecurity Rarity Trivia</div>
            <h2 class="win-h1" style="font-size:20px">Krillion: Packet Dive</h2>
            <p class="win-lead" style="font-size:13px; margin-top:6px;">
              Right answers aren&apos;t enough&mdash;you want <strong>rare</strong> ones.
              Type any valid cybersecurity answer in 25 seconds. Obvious picks stay near the surface; niche deep cuts sink the sub toward <strong>7,000 m</strong>.
            </p>
          </div>
          <div class="krillion-tiers-key">
            <span class="kr-badge kr-tier-trap">Honeypot 150m</span>
            <span class="kr-badge kr-tier-common">Surface</span>
            <span class="kr-badge kr-tier-school">Schooler</span>
            <span class="kr-badge kr-tier-rare">Rare</span>
            <span class="kr-badge kr-tier-deep">Deep Cut</span>
            <span class="kr-badge kr-tier-krillion">Krillion 850-1000m</span>
          </div>
          <div class="krillion-pack-grid">
            <button type="button" class="krillion-pack-card" data-pack="daily">
              <strong>Daily Dive &middot; ${escapeHtml(day.label)}</strong>
              <span>7 seeded cyber prompts. Same dive for everyone today.</span>
            </button>
            <button type="button" class="krillion-pack-card" data-pack="mixed">
              <strong>Random Dive</strong>
              <span>Fresh shuffled mix across tools, ports, crypto &amp; vulns.</span>
            </button>
            <button type="button" class="krillion-pack-card" data-pack="tools">
              <strong>Tools &amp; CLI Pack</strong>
              <span>Recon scanners, RE suites, Linux triage &amp; distros.</span>
            </button>
            <button type="button" class="krillion-pack-card" data-pack="attacks">
              <strong>Attacks &amp; Defense Pack</strong>
              <span>Web vulns, CVEs, crypto, blue-team &amp; social engineering.</span>
            </button>
          </div>
        </div>
      `;

      mainEl.querySelectorAll('[data-pack]').forEach((btn) => {
        btn.addEventListener('click', () => startPack(btn.getAttribute('data-pack')));
      });
    }

    function startPack(kind) {
      const day = getDaySeed();
      if (kind === 'daily') {
        packName = `Daily Dive (${day.label})`;
        deck = seededShuffle(KRILLION_BANK, day.seed).slice(0, TOTAL_ROUNDS);
      } else if (kind === 'tools') {
        packName = 'Tools & CLI Pack';
        const pool = KRILLION_BANK.filter((q) => q.cat === 'tools' || q.cat === 'protocols');
        deck = seededShuffle(pool, Date.now()).slice(0, TOTAL_ROUNDS);
      } else if (kind === 'attacks') {
        packName = 'Attacks & Defense Pack';
        const pool = KRILLION_BANK.filter((q) => q.cat === 'attacks' || q.cat === 'protocols');
        deck = seededShuffle(pool, Date.now()).slice(0, TOTAL_ROUNDS);
      } else {
        packName = 'Random Dive';
        deck = seededShuffle(KRILLION_BANK, Date.now()).slice(0, TOTAL_ROUNDS);
      }

      roundIdx = 0;
      totalDepth = 0;
      results = [];
      updateDepthTarget(0, '#60a5fa');
      spawnPing(cw * 0.5, getSubScreenY(), '#60a5fa', true);
      getAudio().drawerOpen();
      renderPrompt();
    }

    function renderPrompt() {
      phase = 'playing';
      const q = deck[roundIdx];
      lastShownSec = ROUND_SEC;
      roundDeadline = Date.now() + ROUND_SEC * 1000;

      mainEl.innerHTML = `
        <div class="krillion-panel-anim">
          <div class="krillion-timer-track" aria-hidden="true">
            <div class="krillion-timer-fill" data-kr-timer-fill></div>
          </div>
          <div class="krillion-prompt-box">
            <div class="krillion-prompt-meta">
              <span>Dive ${roundIdx + 1} / ${deck.length} &middot; ${escapeHtml(packName)}</span>
              <span data-kr-sec>${ROUND_SEC}s</span>
            </div>
            <h3 class="krillion-prompt-text">${escapeHtml(q.prompt)}</h3>
            <p class="krillion-prompt-hint">${escapeHtml(q.hint)}</p>
          </div>
          <form class="krillion-input-form" data-kr-form autocomplete="off">
            <input class="krillion-input" data-kr-input type="text" placeholder="Type an obscure valid answer..." aria-label="Your answer" spellcheck="false" />
            <button type="submit" class="game-chip-btn game-chip-btn--primary" style="padding:0 16px">Dive</button>
          </form>
          <div class="krillion-feedback is-info" data-kr-fb>Avoid the first thing that pops into your head&mdash;watch out for Honeypot traps!</div>
          <div style="display:flex; justify-content:flex-end;">
            <button type="button" class="game-chip-btn" data-kr-skip>Skip (0 m)</button>
          </div>
        </div>
      `;

      timerFillEl = mainEl.querySelector('[data-kr-timer-fill]');
      timerSecEl = mainEl.querySelector('[data-kr-sec]');
      const form = mainEl.querySelector('[data-kr-form]');
      const input = mainEl.querySelector('[data-kr-input]');
      const fb = mainEl.querySelector('[data-kr-fb]');
      const skipBtn = mainEl.querySelector('[data-kr-skip]');

      setTimeout(() => {
        if (alive && isActiveFn() && input) input.focus();
      }, 60);

      form.addEventListener('submit', (e) => {
        e.preventDefault();
        if (phase !== 'playing') return;
        const raw = input.value.trim();
        if (!raw) return;
        const hit = matchAnswer(q, raw);
        if (!hit) {
          fb.textContent = `"${raw}" isn't in this packet bank — keep guessing!`;
          fb.classList.remove('is-info');
          input.classList.remove('is-shake');
          void input.offsetWidth;
          input.classList.add('is-shake');
          input.select();
          spawnPing(cw * 0.5, getSubScreenY(), '#f87171', false);
          getAudio().playTone(190, 0.1, 'triangle', 0.06, 130);
          return;
        }
        roundDeadline = 0;
        finishRound(hit);
      });

      skipBtn.addEventListener('click', () => {
        if (phase !== 'playing') return;
        roundDeadline = 0;
        finishRound(null);
      });
    }

    function finishRound(hit) {
      phase = 'reveal';
      timerFillEl = null;
      timerSecEl = null;
      const q = deck[roundIdx];
      const entry = hit
        ? { prompt: q.prompt, answer: hit.label, meters: hit.meters, tier: hit.tier }
        : { prompt: q.prompt, answer: '—', meters: 0, tier: 'miss' };

      const tierColorMap = {
        miss: '#94a3b8',
        trap: '#f87171',
        common: '#cbd5e1',
        school: '#60a5fa',
        rare: '#34d399',
        deep: '#93c5fd',
        krillion: '#fbbf24'
      };
      const tColor = tierColorMap[entry.tier] || '#60a5fa';

      results.push(entry);
      totalDepth += entry.meters;
      updateDepthTarget(totalDepth, tColor);

      const meta = TIER_META[entry.tier] || TIER_META.miss;
      const crowdPct = entry.tier === 'miss'
        ? 0
        : entry.tier === 'trap'
          ? 34
          : Math.max(1, Math.round((1000 - entry.meters) / 14));

      const commonSamples = q.answers
        .filter((a) => a[2] === 'common' || a[2] === 'trap')
        .slice(0, 3)
        .map((a) => a[0])
        .join(', ');
      const rareSamples = q.answers
        .filter((a) => a[2] === 'krillion')
        .slice(0, 3)
        .map((a) => a[0])
        .join(', ');

      if (entry.tier === 'krillion') getAudio().playTone(720, 0.28, 'triangle', 0.1, 1080);
      else if (entry.tier === 'miss') getAudio().playTone(160, 0.2, 'sawtooth', 0.07, 90);
      else if (entry.tier === 'trap') getAudio().playTone(260, 0.2, 'triangle', 0.08, 170);
      else getAudio().tick(480 + Math.round(entry.meters * 0.3));

      const isLast = roundIdx >= deck.length - 1;
      const barPct = Math.round((entry.meters / 1000) * 100);
      const trapNote = entry.tier === 'trap'
        ? 'Classic Honeypot! Players think this is a clever deep cut, so everyone types it.'
        : entry.tier === 'krillion'
          ? 'Abyssal pull! Almost nobody else surfaced that one.'
          : entry.tier === 'miss'
            ? 'No valid packet locked in before the timer ran out.'
            : `Estimated crowd pick rate: ~${crowdPct}% of players.`;

      mainEl.innerHTML = `
        <div class="krillion-panel-anim">
          <div class="krillion-reveal-card">
            <div class="krillion-reveal-head">
              <span class="kr-badge ${meta.cls}">${escapeHtml(meta.label)}</span>
              <span class="krillion-reveal-depth">+${entry.meters} m</span>
            </div>
            <div style="font-size:13.5px; color:#e2e8f0;">
              ${hit ? `Locked in: <strong style="color:#fff">${escapeHtml(entry.answer)}</strong> &middot; ${escapeHtml(meta.zone)}` : 'Out of time on this dive.'}
            </div>
            <div class="krillion-rarity-bar">
              <div class="krillion-rarity-fill" data-kr-rfill></div>
            </div>
            <div style="font-size:12px; color:var(--text-secondary)">${trapNote}</div>
            <div class="krillion-samples">
              <div class="krillion-sample-box">
                <small>Surface / Traps</small>
                <span>${escapeHtml(commonSamples || 'N/A')}</span>
              </div>
              <div class="krillion-sample-box">
                <small>One in a Krillion</small>
                <span style="color:#fde68a">${escapeHtml(rareSamples || 'N/A')}</span>
              </div>
            </div>
          </div>
          <div style="display:flex; justify-content:flex-end;">
            <button type="button" class="game-chip-btn game-chip-btn--primary" data-kr-next style="padding:7px 16px">
              ${isLast ? 'View Dive Summary' : 'Next Prompt →'}
            </button>
          </div>
        </div>
      `;

      const rfill = mainEl.querySelector('[data-kr-rfill]');
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          if (rfill) rfill.style.width = `${barPct}%`;
        });
      });

      const nextBtn = mainEl.querySelector('[data-kr-next]');
      nextBtn.addEventListener('click', () => {
        if (isLast) renderSummary();
        else {
          roundIdx += 1;
          renderPrompt();
        }
      });
      setTimeout(() => nextBtn.focus(), 40);
    }

    function getRankTitle(depth) {
      if (depth >= 5600) return 'Abyssal Root';
      if (depth >= 4400) return 'Zero-Day Diver';
      if (depth >= 3200) return 'Deep Packet Scout';
      if (depth >= 2000) return 'Proxy Explorer';
      return 'Clearnet Tourist';
    }

    function renderSummary() {
      phase = 'summary';
      roundDeadline = 0;
      streak += 1;
      safeSet(STREAK_KEY, streak);
      if (totalDepth > bestDepth) {
        bestDepth = totalDepth;
        safeSet(BEST_KEY, bestDepth);
      }
      updateDepthTarget(totalDepth, totalDepth >= 5000 ? '#fbbf24' : '#60a5fa');
      spawnPing(cw * 0.5, getSubScreenY(), totalDepth >= 5000 ? '#fbbf24' : '#60a5fa', true);

      const rank = getRankTitle(totalDepth);
      const rows = results.map((r, i) => {
        const meta = TIER_META[r.tier] || TIER_META.miss;
        return `
          <div class="krillion-summary-row">
            <span style="font-family:var(--font-mono); color:var(--text-muted)">0${i + 1}</span>
            <span class="krillion-summary-ans">${escapeHtml(r.answer)}</span>
            <span class="kr-badge ${meta.cls}">${escapeHtml(meta.label)}</span>
            <span class="krillion-summary-pts">${r.meters}m</span>
          </div>
        `;
      }).join('');

      const tierEmoji = {
        miss: '⬛', trap: '🟥', common: '🟦', school: '🔷', rare: '🟩', deep: '🟪', krillion: '🟨'
      };
      const shareText = [
        `Anonymous Krillion — ${packName}`,
        `Depth: ${totalDepth}m / ${MAX_DEPTH}m (${rank})`,
        results.map((r) => tierEmoji[r.tier] || '⬛').join('')
      ].join('\n');

      mainEl.innerHTML = `
        <div class="krillion-panel-anim">
          <div class="krillion-reveal-card">
            <div class="win-eyebrow" style="color:#fbbf24; margin-bottom:0">${escapeHtml(rank)}</div>
            <div style="display:flex; align-items:baseline; justify-content:space-between; gap:10px; flex-wrap:wrap;">
              <div class="krillion-reveal-depth" style="font-size:26px">${totalDepth} m <span style="font-size:13px; color:var(--text-secondary); font-weight:500">/ ${MAX_DEPTH} m</span></div>
              <span style="font-family:var(--font-mono); font-size:11.5px; color:var(--text-secondary)">Streak: ${streak}</span>
            </div>
            <div class="krillion-summary-list">${rows}</div>
          </div>
          <div style="display:flex; gap:8px; flex-wrap:wrap;">
            <button type="button" class="game-chip-btn game-chip-btn--primary" data-kr-copy style="padding:7px 14px">Copy Result</button>
            <button type="button" class="game-chip-btn" data-kr-again style="padding:7px 14px">New Dive</button>
          </div>
        </div>
      `;

      mainEl.querySelector('[data-kr-again]').addEventListener('click', renderMenu);
      const copyBtn = mainEl.querySelector('[data-kr-copy]');
      copyBtn.addEventListener('click', async () => {
        try {
          if (navigator.clipboard && window.isSecureContext) {
            await navigator.clipboard.writeText(shareText);
          } else {
            const ta = document.createElement('textarea');
            ta.value = shareText;
            document.body.appendChild(ta);
            ta.select();
            document.execCommand('copy');
            ta.remove();
          }
          copyBtn.textContent = 'Copied!';
          getAudio().tick(700);
          setTimeout(() => { copyBtn.textContent = 'Copy Result'; }, 1600);
        } catch (_) {}
      });
    }

    menuBtn.addEventListener('click', renderMenu);
    resizeDiveCanvas();
    renderMenu();
    lastTs = performance.now();
    rafId = requestAnimationFrame(loop);

    return {
      destroy() {
        alive = false;
        cancelAnimationFrame(rafId);
        if (ro) ro.disconnect();
      }
    };
  }

  /* =========================================================================
     3. BUG SWEEP (MINESWEEPER)
     Classic OS desktop minigame with safe first click + flag mode toggle
     ========================================================================= */
  const SWEEP_LEVELS = {
    easy: { label: '8×8', rows: 8, cols: 8, mines: 10 },
    med: { label: '10×10', rows: 10, cols: 10, mines: 16 },
    hard: { label: '12×12', rows: 12, cols: 12, mines: 26 }
  };

  function mountMinesweeper(bodyEl) {
    bodyEl.classList.add('win-body--flush');
    bodyEl.innerHTML = `
      <div class="game-shell">
        <div class="game-hud">
          <div class="game-stats">
            <div class="game-stat">
              <span class="game-stat-lbl">Bugs</span>
              <span class="game-stat-val game-stat-val--amber" data-sw-left>10</span>
            </div>
            <div class="game-stat">
              <span class="game-stat-lbl">Time</span>
              <span class="game-stat-val game-stat-val--cyan" data-sw-time>0s</span>
            </div>
            <div class="game-stat">
              <span class="game-stat-lbl">Status</span>
              <span class="game-stat-val" data-sw-status>Ready</span>
            </div>
          </div>
          <div class="game-controls-inline">
            <button type="button" class="game-chip-btn" data-sw-flagmode title="Toggle flag mode">Flag Off</button>
            <button type="button" class="game-chip-btn is-active" data-sw-lvl="easy">8×8</button>
            <button type="button" class="game-chip-btn" data-sw-lvl="med">10×10</button>
            <button type="button" class="game-chip-btn" data-sw-lvl="hard">12×12</button>
            <button type="button" class="game-chip-btn game-chip-btn--primary" data-sw-reset>Reset</button>
          </div>
        </div>
        <div class="sweep-stage">
          <div class="sweep-grid" data-sw-grid role="grid" aria-label="Bug Sweep Board"></div>
          <div class="sweep-hint">Left-click to inspect &middot; Right-click or Flag Mode to quarantine a bug</div>
        </div>
      </div>
    `;

    const gridEl = bodyEl.querySelector('[data-sw-grid]');
    const leftEl = bodyEl.querySelector('[data-sw-left]');
    const timeEl = bodyEl.querySelector('[data-sw-time]');
    const statusEl = bodyEl.querySelector('[data-sw-status]');
    const flagBtn = bodyEl.querySelector('[data-sw-flagmode]');
    const resetBtn = bodyEl.querySelector('[data-sw-reset]');
    const lvlBtns = Array.from(bodyEl.querySelectorAll('[data-sw-lvl]'));

    let levelKey = 'easy';
    let rows = 8;
    let cols = 8;
    let mineCount = 10;
    let cells = [];
    let firstClick = true;
    let gameOver = false;
    let won = false;
    let flagMode = false;
    let elapsed = 0;
    let timerId = 0;

    function stopTimer() {
      if (timerId) {
        clearInterval(timerId);
        timerId = 0;
      }
    }

    function startTimer() {
      if (timerId) return;
      timerId = setInterval(() => {
        elapsed += 1;
        timeEl.textContent = `${elapsed}s`;
      }, 1000);
    }

    function idxOf(r, c) { return r * cols + c; }

    function neighbors(r, c) {
      const out = [];
      for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
          if (dr === 0 && dc === 0) continue;
          const nr = r + dr;
          const nc = c + dc;
          if (nr >= 0 && nr < rows && nc >= 0 && nc < cols) out.push([nr, nc]);
        }
      }
      return out;
    }

    function initBoard() {
      stopTimer();
      const cfg = SWEEP_LEVELS[levelKey];
      rows = cfg.rows;
      cols = cfg.cols;
      mineCount = cfg.mines;
      firstClick = true;
      gameOver = false;
      won = false;
      elapsed = 0;
      cells = Array.from({ length: rows * cols }, () => ({
        mine: false,
        revealed: false,
        flagged: false,
        adj: 0
      }));
      timeEl.textContent = '0s';
      statusEl.textContent = 'Ready';
      statusEl.style.color = '#f8fafc';
      leftEl.textContent = String(mineCount);
      gridEl.style.gridTemplateColumns = `repeat(${cols}, 28px)`;
      renderGrid();
    }

    function placeMines(safeR, safeC) {
      const safeSet = new Set([idxOf(safeR, safeC)]);
      neighbors(safeR, safeC).forEach(([nr, nc]) => safeSet.add(idxOf(nr, nc)));
      let placed = 0;
      while (placed < mineCount) {
        const i = Math.floor(Math.random() * cells.length);
        if (safeSet.has(i) || cells[i].mine) continue;
        cells[i].mine = true;
        placed += 1;
      }
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          if (cells[idxOf(r, c)].mine) continue;
          cells[idxOf(r, c)].adj = neighbors(r, c).filter(([nr, nc]) => cells[idxOf(nr, nc)].mine).length;
        }
      }
    }

    function revealCell(r, c) {
      const i = idxOf(r, c);
      const cell = cells[i];
      if (gameOver || won || cell.revealed || cell.flagged) return;

      if (firstClick) {
        firstClick = false;
        placeMines(r, c);
        startTimer();
        statusEl.textContent = 'Scanning';
      }

      if (cell.mine) {
        cell.revealed = true;
        gameOver = true;
        stopTimer();
        cells.forEach((x) => { if (x.mine) x.revealed = true; });
        statusEl.textContent = 'Breached';
        statusEl.style.color = '#f87171';
        getAudio().playTone(150, 0.28, 'sawtooth', 0.08, 65);
        renderGrid();
        return;
      }

      const queue = [[r, c]];
      while (queue.length) {
        const [cr, cc] = queue.shift();
        const cur = cells[idxOf(cr, cc)];
        if (cur.revealed || cur.flagged) continue;
        cur.revealed = true;
        if (cur.adj === 0) {
          neighbors(cr, cc).forEach(([nr, nc]) => {
            const nb = cells[idxOf(nr, nc)];
            if (!nb.revealed && !nb.mine) queue.push([nr, nc]);
          });
        }
      }

      getAudio().tick(500);

      const safeRemaining = cells.filter((x) => !x.mine && !x.revealed).length;
      if (safeRemaining === 0) {
        won = true;
        stopTimer();
        statusEl.textContent = 'Patched!';
        statusEl.style.color = '#34d399';
        cells.forEach((x) => { if (x.mine) x.flagged = true; });
        getAudio().playTone(620, 0.22, 'triangle', 0.09, 980);
      }

      syncFlags();
      renderGrid();
    }

    function toggleFlag(r, c) {
      if (gameOver || won) return;
      const cell = cells[idxOf(r, c)];
      if (cell.revealed) return;
      cell.flagged = !cell.flagged;
      syncFlags();
      getAudio().tick(cell.flagged ? 640 : 400);
      renderGrid();
    }

    function syncFlags() {
      const flagged = cells.filter((x) => x.flagged).length;
      leftEl.textContent = String(mineCount - flagged);
    }

    function renderGrid() {
      gridEl.innerHTML = '';
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const cell = cells[idxOf(r, c)];
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'sweep-cell';
          if (cell.revealed) {
            btn.classList.add('is-revealed');
            if (cell.mine) {
              btn.classList.add('is-mine');
              btn.textContent = '✕';
            } else if (cell.adj > 0) {
              btn.classList.add(`sweep-n${cell.adj}`);
              btn.textContent = String(cell.adj);
            }
          } else if (cell.flagged) {
            btn.classList.add('is-flagged');
            btn.textContent = '⚑';
          }

          btn.addEventListener('click', (e) => {
            if (flagMode || e.shiftKey) toggleFlag(r, c);
            else revealCell(r, c);
          });
          btn.addEventListener('contextmenu', (e) => {
            e.preventDefault();
            toggleFlag(r, c);
          });
          gridEl.appendChild(btn);
        }
      }
    }

    flagBtn.addEventListener('click', () => {
      flagMode = !flagMode;
      flagBtn.classList.toggle('is-active', flagMode);
      flagBtn.textContent = flagMode ? 'Flag On' : 'Flag Off';
    });

    resetBtn.addEventListener('click', initBoard);
    lvlBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        levelKey = btn.getAttribute('data-sw-lvl');
        lvlBtns.forEach((b) => b.classList.toggle('is-active', b === btn));
        initBoard();
      });
    });

    initBoard();

    return {
      destroy() {
        stopTimer();
      }
    };
  }

  global.AnonGames = {
    mountSnake,
    mountKrillion,
    mountMinesweeper
  };
})(window);
