/* ==========================================================================
   ANONYMOUS SDMCET — About Us Interactive Desktop Workspace Engine
   ========================================================================== */
(function () {
  'use strict';

  const CLUB_EMAIL = 'anonymous@sdmcet.ac.in';
  const prefersReduced = Boolean(
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );

  /* =========================================================================
     1. SOUND FX & LIVE IST CLOCK
     ========================================================================= */
  const AudioFX = window.AnonSound || {
    tick() {},
    click() {},
    hover() {},
    drawerOpen() {},
    drawerClose() {},
    keyClick() {},
    bindGlobalInteractions() {}
  };

  if (typeof AudioFX.bindGlobalInteractions === 'function') {
    AudioFX.bindGlobalInteractions({
      interactiveSelector: 'a, button, .header-link, .desktop-icon, .dock-item, .track-nav-btn, .photos-thumb'
    });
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
      if (typeof AudioFX.setEnabled === 'function') {
        AudioFX.setEnabled(!AudioFX.enabled);
      }
      syncAudioToggleUI();
    });
  }

  const badgeBoot2Kali = document.getElementById('badge-boot2kali');
  if (badgeBoot2Kali && localStorage.getItem('badge_boot2kali') === 'true') {
    badgeBoot2Kali.classList.add('unlocked');
  }

  const clockEl = document.getElementById('menubar-ist-clock');
  function updateClock() {
    if (!clockEl) return;
    try {
      const fmt = new Intl.DateTimeFormat('en-GB', {
        timeZone: 'Asia/Kolkata',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false
      });
      clockEl.textContent = `${fmt.format(new Date())} IST`;
    } catch (_) {
      clockEl.textContent = 'IST';
    }
  }
  updateClock();
  setInterval(updateClock, 1000);

  function getNextSaturdayIST() {
    try {
      const now = new Date();
      const parts = new Intl.DateTimeFormat('en-US', {
        timeZone: 'Asia/Kolkata',
        year: 'numeric',
        month: 'numeric',
        day: 'numeric',
        weekday: 'short',
        hour: 'numeric',
        hour12: false
      }).formatToParts(now);

      const map = {};
      parts.forEach((p) => {
        if (p.type !== 'literal') map[p.type] = p.value;
      });

      const dayIndexMap = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
      const dow = dayIndexMap[map.weekday] ?? 6;
      const hour = Number(map.hour || 0);
      let daysAhead = (6 - dow + 7) % 7;
      if (daysAhead === 0 && hour >= 17) {
        daysAhead = 7;
      }

      const istMidday = new Date(
        Date.UTC(Number(map.year), Number(map.month) - 1, Number(map.day) + daysAhead, 6, 30, 0)
      );
      const formatted = new Intl.DateTimeFormat('en-IN', {
        timeZone: 'Asia/Kolkata',
        weekday: 'long',
        day: 'numeric',
        month: 'short',
        year: 'numeric'
      }).format(istMidday);

      return {
        label: formatted,
        isToday: daysAhead === 0
      };
    } catch (_) {
      return { label: 'Upcoming Saturday', isToday: false };
    }
  }

  async function copyText(text) {
    if (!text) return false;
    if (navigator.clipboard && window.isSecureContext) {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch (_) {}
    }
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand('copy');
      document.body.removeChild(ta);
      return ok;
    } catch (_) {
      return false;
    }
  }

  function flashCopyButton(btn, tempText) {
    if (!btn) return;
    const orig = btn.dataset.origLabel || btn.textContent;
    btn.dataset.origLabel = orig;
    btn.textContent = tempText || 'Copied';
    btn.classList.add('is-copied');
    clearTimeout(btn._copyTimer);
    btn._copyTimer = setTimeout(() => {
      btn.textContent = orig;
      btn.classList.remove('is-copied');
    }, 1700);
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  /* =========================================================================
     2. WORKSPACE DATA & ARCHITECTURAL OBSIDIAN-GLASS ICON DEFINITIONS
     ========================================================================= */
  let _iconUid = 0;
  function makeSquircleIcon(defsSvg, bodySvg, accentRim = 'rgba(255,255,255,0.16)') {
    const uid = `ic${++_iconUid}`;
    const stampedDefs = (defsSvg || '').replace(/__ID__/g, uid);
    const stampedBody = bodySvg.replace(/__ID__/g, uid);
    return `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <defs>
        <linearGradient id="chassis_${uid}" x1="10" y1="3" x2="54" y2="61" gradientUnits="userSpaceOnUse">
          <stop offset="0" stop-color="#171d29"/>
          <stop offset="0.52" stop-color="#0d1119"/>
          <stop offset="1" stop-color="#07090e"/>
        </linearGradient>
        <linearGradient id="rim_${uid}" x1="12" y1="3" x2="52" y2="61" gradientUnits="userSpaceOnUse">
          <stop offset="0" stop-color="${accentRim}"/>
          <stop offset="0.45" stop-color="rgba(255,255,255,0.06)"/>
          <stop offset="1" stop-color="rgba(255,255,255,0.03)"/>
        </linearGradient>
        <linearGradient id="sheen_${uid}" x1="32" y1="4" x2="32" y2="28" gradientUnits="userSpaceOnUse">
          <stop offset="0" stop-color="#ffffff" stop-opacity="0.06"/>
          <stop offset="1" stop-color="#ffffff" stop-opacity="0"/>
        </linearGradient>
        ${stampedDefs}
      </defs>
      <rect x="4" y="4" width="56" height="56" rx="14" fill="url(#chassis_${uid})"/>
      <rect x="5" y="5" width="54" height="24" rx="12" fill="url(#sheen_${uid})"/>
      ${stampedBody}
      <rect x="4.5" y="4.5" width="55" height="55" rx="13.5" stroke="url(#rim_${uid})" stroke-width="1"/>
    </svg>`;
  }

  const ICON_BUILDERS = {
    readme: () => makeSquircleIcon(
      '',
      `<path d="M21 15h14l8 8v26a2 2 0 0 1-2 2H21a2 2 0 0 1-2-2V17a2 2 0 0 1 2-2z" fill="rgba(255,255,255,0.03)" stroke="#cbd5e1" stroke-width="1.6" stroke-linejoin="round"/>
      <path d="M35 15v7a1 1 0 0 0 1 1h7" stroke="#cbd5e1" stroke-width="1.5" stroke-linejoin="round"/>
      <line x1="24" y1="29" x2="32" y2="29" stroke="#60a5fa" stroke-width="1.8" stroke-linecap="round"/>
      <line x1="24" y1="35" x2="38" y2="35" stroke="#94a3b8" stroke-width="1.5" stroke-linecap="round"/>
      <line x1="24" y1="40.5" x2="38" y2="40.5" stroke="#64748b" stroke-width="1.5" stroke-linecap="round"/>
      <line x1="24" y1="45.5" x2="33" y2="45.5" stroke="#475569" stroke-width="1.5" stroke-linecap="round"/>`
    ),
    tracks: () => makeSquircleIcon(
      '',
      `<path d="M16 21a2.5 2.5 0 0 1 2.5-2.5H27l3 3.5h15.5A2.5 2.5 0 0 1 48 24.5V43a3 3 0 0 1-3 3H19a3 3 0 0 1-3-3V21z" fill="rgba(59,130,246,0.08)" stroke="#93c5fd" stroke-width="1.6" stroke-linejoin="round"/>
      <line x1="16.5" y1="26.5" x2="47.5" y2="26.5" stroke="rgba(147,197,253,0.45)" stroke-width="1.2"/>
      <path d="M23 34l3 3-3 3" stroke="#60a5fa" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
      <line x1="29" y1="40" x2="39" y2="40" stroke="#cbd5e1" stroke-width="1.5" stroke-linecap="round"/>`,
      'rgba(96,165,250,0.28)'
    ),
    story: () => makeSquircleIcon(
      '',
      `<circle cx="32" cy="32" r="15.5" stroke="#cbd5e1" stroke-width="1.5" stroke-opacity="0.88"/>
      <circle cx="32" cy="32" r="12" stroke="#475569" stroke-width="0.9" stroke-dasharray="1.5 3.6"/>
      <path d="M32 19.5v2.2M32 42.3v2.2M19.5 32h2.2M42.3 32h2.2" stroke="#94a3b8" stroke-width="1.4" stroke-linecap="round"/>
      <path d="M32 23.5V32l6 3.5" stroke="#f8fafc" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>
      <circle cx="32" cy="32" r="1.9" fill="#60a5fa"/>`
    ),
    labs: () => makeSquircleIcon(
      '',
      `<rect x="17" y="19" width="30" height="28" rx="3.5" fill="rgba(251,191,36,0.04)" stroke="#d6d3d1" stroke-width="1.5"/>
      <line x1="17" y1="26.5" x2="47" y2="26.5" stroke="rgba(251,191,36,0.45)" stroke-width="1.3"/>
      <line x1="25" y1="15.5" x2="25" y2="21.5" stroke="#e2e8f0" stroke-width="1.6" stroke-linecap="round"/>
      <line x1="39" y1="15.5" x2="39" y2="21.5" stroke="#e2e8f0" stroke-width="1.6" stroke-linecap="round"/>
      <rect x="23" y="32" width="3.5" height="3.5" rx="0.8" fill="#64748b"/>
      <rect x="30.25" y="32" width="3.5" height="3.5" rx="0.8" fill="#64748b"/>
      <rect x="37.5" y="32" width="3.5" height="3.5" rx="0.8" fill="#64748b"/>
      <rect x="23" y="38.5" width="3.5" height="3.5" rx="0.8" fill="#475569"/>
      <rect x="30.25" y="38.5" width="3.5" height="3.5" rx="0.8" fill="#475569"/>
      <rect x="37.5" y="38.5" width="3.5" height="3.5" rx="0.8" fill="#fbbf24"/>`,
      'rgba(251,191,36,0.34)'
    ),
    photos: () => makeSquircleIcon(
      '',
      `<rect x="16" y="19" width="32" height="26" rx="3" fill="rgba(255,255,255,0.025)" stroke="#cbd5e1" stroke-width="1.5"/>
      <path d="M18.5 39l8.5-8.5 6.5 6.5 5-5 7 7" stroke="#93c5fd" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round"/>
      <circle cx="38.5" cy="25.5" r="2.6" stroke="#e2e8f0" stroke-width="1.4"/>
      <line x1="16" y1="45" x2="48" y2="45" stroke="rgba(255,255,255,0.08)" stroke-width="1"/>`
    ),
    facts: () => makeSquircleIcon(
      '',
      `<path d="M25.5 19c-3.2 0-4.2 1.8-4.2 4.3v4.4c0 2.3-1.2 3.8-3.3 4.3 2.1.5 3.3 2 3.3 4.3v4.4c0 2.5 1 4.3 4.2 4.3" stroke="#cbd5e1" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M38.5 19c3.2 0 4.2 1.8 4.2 4.3v4.4c0 2.3 1.2 3.8 3.3 4.3-2.1.5-3.3 2-3.3 4.3v4.4c0 2.5-1 4.3-4.2 4.3" stroke="#cbd5e1" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/>
      <line x1="28.5" y1="28.5" x2="35.5" y2="28.5" stroke="#60a5fa" stroke-width="1.7" stroke-linecap="round"/>
      <line x1="28.5" y1="35.5" x2="33.5" y2="35.5" stroke="#94a3b8" stroke-width="1.7" stroke-linecap="round"/>`
    ),
    krillion: () => makeSquircleIcon(
      `<linearGradient id="sea___ID__" x1="32" y1="18" x2="32" y2="49" gradientUnits="userSpaceOnUse">
        <stop offset="0" stop-color="#60a5fa" stop-opacity="0.16"/>
        <stop offset="1" stop-color="#3b82f6" stop-opacity="0.02"/>
      </linearGradient>`,
      `<circle cx="32" cy="34" r="15" fill="url(#sea___ID__)" stroke="rgba(96,165,250,0.28)" stroke-width="1"/>
      <path d="M16 20c5.3-1.8 10.7 1.8 16 0s10.7 1.8 16 0" stroke="#94a3b8" stroke-width="1.2" stroke-linecap="round" stroke-opacity="0.7"/>
      <line x1="32" y1="20" x2="32" y2="28.5" stroke="#64748b" stroke-width="1.1" stroke-dasharray="1.5 2.4"/>
      <path d="M29 29.5h5v3.5h-5z" stroke="#e2e8f0" stroke-width="1.35" stroke-linejoin="round"/>
      <path d="M21.5 36.5c0-2.4 2.4-3.8 6.5-3.8h9.5c4.5 0 7.2 1.6 7.2 3.8s-2.7 3.8-7.2 3.8H28c-4.1 0-6.5-1.4-6.5-3.8z" fill="rgba(226,232,240,0.08)" stroke="#e2e8f0" stroke-width="1.5"/>
      <path d="M17.5 33.8l3.5 2.7-3.5 2.7" stroke="#94a3b8" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/>
      <circle cx="36.5" cy="36.5" r="1.4" fill="#fbbf24"/>
      <path d="M24 44.5a11 11 0 0 0 16 0" stroke="#60a5fa" stroke-width="1.25" stroke-linecap="round" stroke-opacity="0.75"/>`,
      'rgba(96,165,250,0.34)'
    ),
    snake: () => makeSquircleIcon(
      '',
      `<rect x="16" y="16" width="32" height="32" rx="4" stroke="rgba(148,163,184,0.16)" stroke-width="1" stroke-dasharray="2 3"/>
      <path d="M20 42h14v-10h-10v-10h16" stroke="#e2e8f0" stroke-width="2.6" stroke-linecap="square" stroke-linejoin="miter"/>
      <path d="M20 42h14v-10" stroke="#60a5fa" stroke-width="2.6" stroke-linecap="square" stroke-linejoin="miter" stroke-opacity="0.7"/>
      <rect x="38.5" y="19.5" width="5" height="5" fill="#f8fafc"/>
      <path d="M44 37l3.2 3.2-3.2 3.2-3.2-3.2z" fill="#fbbf24"/>`,
      'rgba(148,163,184,0.24)'
    ),
    minesweeper: () => makeSquircleIcon(
      '',
      `<circle cx="32" cy="32" r="14" stroke="rgba(148,163,184,0.22)" stroke-width="1" stroke-dasharray="2 3"/>
      <path d="M32 16v5.5M32 42.5V48M16 32h5.5M42.5 32H48" stroke="#cbd5e1" stroke-width="1.5" stroke-linecap="round"/>
      <path d="M21 21l3.6 3.6M39.4 39.4L43 43M43 21l-3.6 3.6M24.6 39.4L21 43" stroke="#64748b" stroke-width="1.4" stroke-linecap="round"/>
      <circle cx="32" cy="32" r="8.5" fill="rgba(255,255,255,0.03)" stroke="#e2e8f0" stroke-width="1.55"/>
      <circle cx="32" cy="32" r="2.6" fill="#f87171"/>`,
      'rgba(248,113,113,0.26)'
    )
  };

  function getIconSvg(id) {
    return ICON_BUILDERS[id] ? ICON_BUILDERS[id]() : '';
  }

  const TRACKS_DATA = [
    {
      id: 'offensive',
      num: '01',
      name: 'Offensive Security',
      subtitle: 'Web Exploitation & Privilege Escalation',
      desc: 'Members audit real-world web applications, analyze authentication flaws, and practice Linux privilege escalation inside isolated campus sandboxes.',
      tags: ['OWASP Top 10', 'Burp Suite', 'PrivEsc Labs', 'Linux Internals'],
      leadFocus: 'Web app auditing and red-team lab authoring',
      cadence: 'Weekly hands-on workshop'
    },
    {
      id: 'osint',
      num: '02',
      name: 'OSINT & Recon',
      subtitle: 'Open-Source Intelligence & Digital Footprinting',
      desc: 'Guided investigations combining EXIF metadata extraction, domain pivot mapping, public record analysis, and campus-wide geolocation hunts.',
      tags: ['Geolocation', 'EXIF Triage', 'Domain Recon', 'TraceZero'],
      leadFocus: 'Structured investigation playbooks',
      cadence: 'Case-study sprints and field hunts'
    },
    {
      id: 'ctf',
      num: '03',
      name: 'CTF & Cryptography',
      subtitle: 'Applied Crypto, Binary Analysis & Challenge Design',
      desc: 'From dissecting weak RSA padding and stream ciphers to debugging ELF binaries with GDB, our members both compete in and author Jeopardy CTFs.',
      tags: ['RSA & AES', 'Reverse Engineering', 'GDB & ELF', 'Jeopardy CTF'],
      leadFocus: 'In-house challenge development',
      cadence: 'Bi-weekly solve sessions'
    },
    {
      id: 'netsec',
      num: '04',
      name: 'Forensics & NetSec',
      subtitle: 'Packet Triage, Memory Analysis & Blue-Team Defense',
      desc: 'Defensive traffic inspection, writing Suricata detection signatures, reconstructing incident timelines from PCAP captures, and Boot2Kali onboarding.',
      tags: ['PCAP Triage', 'Suricata IDS', 'Memory Forensics', 'Boot2Kali'],
      leadFocus: 'Network defense and Linux foundations',
      cadence: 'Defense labs and Boot2Kali onboarding'
    }
  ];

  const STORY_TIMELINE = [
    {
      year: '2022',
      title: 'Collective Founded at SDMCET',
      copy: 'Started by a small group of CSE students in Dharwad wanting a practical space beyond classroom theory to study Linux, networking, and security.'
    },
    {
      year: '2023',
      title: 'First Weekly Open Study Circles',
      copy: 'Established regular Saturday problem-solving meetups in the CSE Block, sharing writeups, local VM labs, and peer-led code reviews.'
    },
    {
      year: '2024',
      title: 'Boot2Kali & Structured Tracks',
      copy: 'Formalized our four core learning tracks—Offensive Security, OSINT, Cryptography, and Network Defense—and launched the Boot2Kali onboarding series.'
    },
    {
      year: '2025',
      title: 'Genesis Showcase & Campus Sprints',
      copy: 'Hosted the inaugural Genesis Briefing with 120+ attendees alongside evening sprints including CipherCraft and Break the Stack.'
    },
    {
      year: '2026',
      title: 'Dhavalagiri CTF & Boot2Kali 3.0',
      copy: 'Ran our 24-challenge inter-departmental Dhavalagiri CTF (38 teams) and onboarded 90+ students through Boot2Kali 3.0 sandbox VMs.'
    }
  ];

  const GALLERY_SLIDES = [
    {
      src: 'Photos/Akshi.jpeg',
      alt: 'Akshil Patel, Club Lead at Anonymous SDMCET',
      title: 'Red-Team & CTF Leadership',
      meta: 'Akshil Patel · Club Lead · CSE Block Lab'
    },
    {
      src: 'Photos/rajkishori.jpeg',
      alt: 'Rajkishori, Core Operations at Anonymous SDMCET',
      title: 'Campus Operations & Workshops',
      meta: 'Rajkishori · Core Operations · SDMCET'
    },
    {
      src: 'Photos/chaitanya.jpeg',
      alt: 'Chaitanya Bharadwaj, Network Defense Lead at Anonymous SDMCET',
      title: 'Network Defense & Suricata Drills',
      meta: 'Chaitanya Bharadwaj · NetSec Track'
    },
    {
      src: 'Photos/Sumedh.jpeg',
      alt: 'Sumedh Ambedkar, Applied Cryptography at Anonymous SDMCET',
      title: 'Applied Cryptography & Challenge Authoring',
      meta: 'Sumedh Ambedkar · CTF & Crypto Track'
    }
  ];

  const CLUB_FACTS = {
    organization: 'Anonymous Cybersecurity Club',
    institution: 'SDM College of Engineering and Technology (SDMCET)',
    location: 'Dhavalagiri, Dharwad, Karnataka 580002',
    coordinates: '15.4589 N, 75.0078 E',
    founded: 2022,
    motto: 'Breaking systems to secure them.',
    activeMembers: 12,
    coreTracks: [
      'Offensive Security',
      'OSINT & Recon',
      'CTF & Cryptography',
      'Forensics & NetSec'
    ],
    weeklySessions: 'Saturdays · CSE Block, SDMCET Dharwad',
    flagshipEvents: [
      'Boot2Kali Onboarding Series',
      'Dhavalagiri CTF',
      'TraceZero Campus OSINT',
      'Packet Storm NetSec Drill'
    ],
    contactEmail: CLUB_EMAIL,
    github: 'https://github.com/AnonymousSdmcet'
  };

  const FILES = [
    {
      id: 'readme',
      label: 'README.md',
      kind: 'Markdown',
      defaultSize: { w: 576, h: 586 },
      minSize: { w: 360, h: 340 },
      warm: false
    },
    {
      id: 'tracks',
      label: 'Tracks',
      kind: 'Folder',
      defaultSize: { w: 620, h: 430 },
      minSize: { w: 420, h: 300 },
      warm: false
    },
    {
      id: 'story',
      label: 'Our Story.md',
      kind: 'Chronicle',
      defaultSize: { w: 500, h: 460 },
      minSize: { w: 340, h: 300 },
      warm: false
    },
    {
      id: 'labs',
      label: 'Saturday Labs.txt',
      kind: 'Note',
      defaultSize: { w: 368, h: 376 },
      minSize: { w: 290, h: 270 },
      warm: true
    },
    {
      id: 'photos',
      label: 'Photos',
      kind: 'Gallery',
      defaultSize: { w: 540, h: 450 },
      minSize: { w: 360, h: 320 },
      warm: false
    },
    {
      id: 'facts',
      label: 'Facts.json',
      kind: 'JSON',
      defaultSize: { w: 520, h: 440 },
      minSize: { w: 360, h: 280 },
      warm: false
    },
    {
      id: 'krillion',
      label: 'Krillion',
      kind: 'Game',
      group: 'game',
      defaultSize: { w: 720, h: 540 },
      minSize: { w: 400, h: 420 },
      warm: false
    },
    {
      id: 'snake',
      label: 'Snake',
      kind: 'Game',
      group: 'game',
      defaultSize: { w: 460, h: 520 },
      minSize: { w: 340, h: 400 },
      warm: false
    },
    {
      id: 'minesweeper',
      label: 'Bug Sweep',
      kind: 'Game',
      group: 'game',
      defaultSize: { w: 580, h: 480 },
      minSize: { w: 360, h: 360 },
      warm: false
    }
  ];

  /* =========================================================================
     3. RENDER WINDOW CONTENT BUILDERS
     ========================================================================= */
  let selectedTrackId = TRACKS_DATA[0].id;
  let activeSlideIdx = 0;

  function renderReadmeContent(bodyEl) {
    bodyEl.innerHTML = `
      <div class="win-eyebrow">SDMCET Dharwad &middot; Est. 2022</div>
      <h1 class="win-h1">Breaking systems to secure them.</h1>
      <p class="win-lead">
        Anonymous is the student-led cybersecurity collective at SDM College of Engineering and Technology, Dharwad.
        We focus on hands-on engineering—building vulnerable sandboxes, hosting campus-wide Capture-The-Flag competitions,
        and learning defensive fundamentals in the open.
      </p>
      <div class="readme-stats">
        <div class="readme-stat">
          <span class="readme-stat-val">Est. 2022</span>
          <span class="readme-stat-lbl">Student-run at SDMCET</span>
        </div>
        <div class="readme-stat">
          <span class="readme-stat-val">4 Tracks</span>
          <span class="readme-stat-lbl">Offense, OSINT, Crypto, NetSec</span>
        </div>
        <div class="readme-stat">
          <span class="readme-stat-val">Saturdays</span>
          <span class="readme-stat-lbl">Open CSE Block labs</span>
        </div>
      </div>
      <div class="readme-pillars">
        <div class="readme-pillar">
          <strong>Learn by building and breaking:</strong> Every concept is paired with an isolated VM, packet capture, or source audit rather than slide decks.
        </div>
        <div class="readme-pillar">
          <strong>Open campus community:</strong> Beginners start with Boot2Kali onboarding before authoring challenges for Dhavalagiri CTF.
        </div>
      </div>
      <div class="win-action-row">
        <button type="button" class="win-btn win-btn--primary" data-open-file="tracks">Explore Tracks</button>
        <button type="button" class="win-btn" data-open-file="story">Our Story</button>
        <button type="button" class="win-btn" data-open-file="photos">Photos</button>
        <a href="agents.html" class="win-btn">Meet the Team</a>
        <a href="contact.html" class="win-btn">Contact Desk</a>
      </div>
    `;
  }

  function renderTracksContent(bodyEl) {
    bodyEl.classList.add('win-body--flush');
    const activeTrack = TRACKS_DATA.find((t) => t.id === selectedTrackId) || TRACKS_DATA[0];

    const sidebarItems = TRACKS_DATA.map((t) => `
      <button type="button" class="track-nav-btn${t.id === activeTrack.id ? ' is-active' : ''}" data-track-select="${t.id}">
        <span class="track-nav-num">${t.num}</span>
        <span>${escapeHtml(t.name)}</span>
      </button>
    `).join('');

    const tagsHtml = activeTrack.tags.map((tag) => `<span class="track-tag">${escapeHtml(tag)}</span>`).join('');

    bodyEl.innerHTML = `
      <div class="tracks-split">
        <aside class="tracks-sidebar" aria-label="Core Tracks">
          <div class="tracks-sidebar-label">Core Tracks</div>
          ${sidebarItems}
        </aside>
        <div class="tracks-detail">
          <div class="win-eyebrow">Track ${activeTrack.num} &middot; ${escapeHtml(activeTrack.subtitle)}</div>
          <h2 class="win-h1">${escapeHtml(activeTrack.name)}</h2>
          <p class="win-lead">${escapeHtml(activeTrack.desc)}</p>
          <div class="track-tags">${tagsHtml}</div>
          <div class="track-meta-box">
            <div class="track-meta-row">
              <span>Primary Focus</span>
              <span>${escapeHtml(activeTrack.leadFocus)}</span>
            </div>
            <div class="track-meta-row">
              <span>Session Format</span>
              <span>${escapeHtml(activeTrack.cadence)}</span>
            </div>
            <div class="track-meta-row">
              <span>Location</span>
              <span>CSE Block, SDMCET Dharwad</span>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  function renderStoryContent(bodyEl) {
    const itemsHtml = STORY_TIMELINE.map((item) => `
      <article class="story-node">
        <div class="story-year">${escapeHtml(item.year)}</div>
        <h3 class="story-heading">${escapeHtml(item.title)}</h3>
        <p class="story-copy">${escapeHtml(item.copy)}</p>
      </article>
    `).join('');

    bodyEl.innerHTML = `
      <div class="win-eyebrow">2022 &ndash; 2026 Chronicle</div>
      <h2 class="win-h1">How Anonymous grew at SDMCET</h2>
      <div class="story-timeline">${itemsHtml}</div>
    `;
  }

  function renderLabsContent(bodyEl) {
    const nextSat = getNextSaturdayIST();
    bodyEl.innerHTML = `
      <div class="labs-badge">
        <span class="labs-badge-dot" aria-hidden="true"></span>
        <span>${nextSat.isToday ? 'Today' : 'Next Session'} &middot; ${escapeHtml(nextSat.label)}</span>
      </div>
      <h2 class="win-h1" style="margin-top: 12px; font-size: 18px;">Saturday Open Labs</h2>
      <p class="win-lead" style="font-size: 13px; margin-top: 6px;">
        Open weekly technical sessions for SDMCET students across all years. Bring a laptop and curiosity.
      </p>
      <div class="labs-details">
        <div class="labs-row">
          <span>Venue</span>
          <span>CSE Block, SDMCET Dharwad</span>
        </div>
        <div class="labs-row">
          <span>Timing</span>
          <span>Saturdays &middot; Afternoon IST</span>
        </div>
        <div class="labs-row">
          <span>Desk Email</span>
          <span>${CLUB_EMAIL}</span>
        </div>
      </div>
      <div class="win-action-row" style="margin-top: 14px;">
        <button type="button" class="win-btn win-btn--primary" data-copy-email>Copy Email</button>
        <a href="contact.html" class="win-btn">Campus Map</a>
      </div>
    `;
  }

  function renderPhotosContent(bodyEl) {
    bodyEl.classList.add('win-body--flush');
    const slidesHtml = GALLERY_SLIDES.map((s, idx) => `
      <figure class="photos-slide${idx === activeSlideIdx ? ' is-active' : ''}" data-slide-idx="${idx}">
        <img src="${s.src}" alt="${escapeHtml(s.alt)}" loading="lazy" />
        <figcaption class="photos-caption-bar">
          <div>
            <div class="photos-caption-title">${escapeHtml(s.title)}</div>
            <div class="photos-caption-meta">${escapeHtml(s.meta)}</div>
          </div>
          <div class="photos-nav-group">
            <button type="button" class="photos-nav-btn" data-photo-prev aria-label="Previous photo">&larr;</button>
            <span style="font-family: var(--font-mono); font-size: 11px; color: #cbd5e1;">${idx + 1} / ${GALLERY_SLIDES.length}</span>
            <button type="button" class="photos-nav-btn" data-photo-next aria-label="Next photo">&rarr;</button>
          </div>
        </figcaption>
      </figure>
    `).join('');

    const thumbsHtml = GALLERY_SLIDES.map((s, idx) => `
      <button type="button" class="photos-thumb${idx === activeSlideIdx ? ' is-active' : ''}" data-photo-goto="${idx}" aria-label="View photo ${idx + 1}: ${escapeHtml(s.title)}">
        <img src="${s.src}" alt="" loading="lazy" />
      </button>
    `).join('');

    bodyEl.innerHTML = `
      <div class="photos-shell">
        <div class="photos-stage">${slidesHtml}</div>
        <div class="photos-thumbs">${thumbsHtml}</div>
      </div>
    `;
  }

  function formatSyntaxJsonLines(obj) {
    const raw = JSON.stringify(obj, null, 2);
    return raw.split('\n').map((line, i) => {
      const highlighted = escapeHtml(line).replace(
        /(&quot;(\\u[a-zA-Z0-9]{4}|\\[^u]|[^\\&])*?&quot;(\s*:)?|\b(true|false|null)\b|-?\d+(?:\.\d*)?(?:[eE][+-]?\d+)?|[{}\[\],:])/g,
        (match) => {
          if (/^&quot;/.test(match)) {
            if (/:$/.test(match)) {
              return `<span class="json-key">${match.slice(0, -1)}</span><span class="json-punct">:</span>`;
            }
            return `<span class="json-str">${match}</span>`;
          }
          if (/^(true|false|null)$/.test(match)) {
            return `<span class="json-bool">${match}</span>`;
          }
          if (/^[{}\[\],:]$/.test(match)) {
            return `<span class="json-punct">${match}</span>`;
          }
          return `<span class="json-num">${match}</span>`;
        }
      );
      return `<div class="json-line"><span class="json-ln">${i + 1}</span><span class="json-text">${highlighted}</span></div>`;
    }).join('');
  }

  function renderFactsContent(bodyEl) {
    bodyEl.classList.add('win-body--flush');
    const linesHtml = formatSyntaxJsonLines(CLUB_FACTS);
    const lineCount = JSON.stringify(CLUB_FACTS, null, 2).split('\n').length;

    bodyEl.innerHTML = `
      <div class="json-shell">
        <div class="json-toolbar">
          <span class="json-toolbar-note">Verified club profile &middot; SDMCET Dharwad</span>
          <div class="json-toolbar-actions">
            <button type="button" class="win-btn" data-copy-email>Copy Email</button>
            <button type="button" class="win-btn win-btn--primary" data-copy-json>Copy JSON</button>
          </div>
        </div>
        <div class="json-code-wrap" tabindex="0" aria-label="Facts.json source">
          ${linesHtml}
        </div>
        <div class="json-statusbar">
          <span>UTF-8 &middot; JSON</span>
          <span>${lineCount} lines</span>
        </div>
      </div>
    `;
  }

  function renderWindowBody(fileId, bodyEl, isActiveFn) {
    bodyEl.classList.remove('win-body--flush');
    if (fileId === 'readme') renderReadmeContent(bodyEl);
    else if (fileId === 'tracks') renderTracksContent(bodyEl);
    else if (fileId === 'story') renderStoryContent(bodyEl);
    else if (fileId === 'labs') renderLabsContent(bodyEl);
    else if (fileId === 'photos') renderPhotosContent(bodyEl);
    else if (fileId === 'facts') renderFactsContent(bodyEl);
    else if (window.AnonGames) {
      if (fileId === 'snake') return window.AnonGames.mountSnake(bodyEl, isActiveFn);
      if (fileId === 'krillion') return window.AnonGames.mountKrillion(bodyEl, isActiveFn);
      if (fileId === 'minesweeper') return window.AnonGames.mountMinesweeper(bodyEl, isActiveFn);
    }
    return null;
  }

  /* =========================================================================
     4. DESKTOP ICON STACK, DRAGGING & RESET LAYOUT
     ========================================================================= */
  const iconsContainer = document.getElementById('desktop-icons');
  const windowsContainer = document.getElementById('desktop-windows');
  const dockEl = document.getElementById('desktop-dock');
  const activeWinIndicator = document.getElementById('active-window-indicator');

  const iconPositions = new Map();
  const iconElements = new Map();
  const dockElements = new Map();

  function isMobileLayout() {
    return window.innerWidth < 768;
  }

  function getDefaultIconPosition(idx) {
    const file = FILES[idx];
    const headerOffset = window.innerWidth <= 820 ? 102 : 76;
    const availH = Math.max(360, window.innerHeight - headerOffset - 92);
    const stepY = 98;
    const perCol = Math.max(3, Math.floor(availH / stepY));
    if (file && file.group === 'game') {
      const gameIdx = FILES.filter((f) => f.group === 'game').indexOf(file);
      return {
        x: Math.max(20, window.innerWidth - 116),
        y: 118 + Math.max(0, gameIdx) * stepY
      };
    }
    const col = Math.floor(idx / perCol);
    const row = idx % perCol;
    return {
      x: 20 + col * 106,
      y: 14 + row * stepY
    };
  }

  function applyIconPositions() {
    if (isMobileLayout()) return;
    const maxX = Math.max(20, window.innerWidth - 112);
    const maxY = Math.max(18, window.innerHeight - 196);
    FILES.forEach((file) => {
      const el = iconElements.get(file.id);
      const pos = iconPositions.get(file.id);
      if (!el || !pos) return;
      pos.x = Math.max(10, Math.min(maxX, pos.x));
      pos.y = Math.max(10, Math.min(maxY, pos.y));
      el.style.left = `${Math.round(pos.x)}px`;
      el.style.top = `${Math.round(pos.y)}px`;
    });
  }

  function resetIconLayout() {
    FILES.forEach((file, idx) => {
      iconPositions.set(file.id, getDefaultIconPosition(idx));
    });
    applyIconPositions();
  }

  function buildDesktopIcons() {
    if (!iconsContainer) return;
    iconsContainer.innerHTML = '';

    FILES.forEach((file, idx) => {
      const pos = getDefaultIconPosition(idx);
      iconPositions.set(file.id, pos);

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'desktop-icon';
      btn.dataset.file = file.id;
      btn.setAttribute('aria-label', `Open ${file.label}`);
      btn.innerHTML = `
        <span class="desktop-icon-tile" aria-hidden="true">${getIconSvg(file.id)}</span>
        <span class="desktop-icon-label">${escapeHtml(file.label)}</span>
        <span class="desktop-icon-dot" aria-hidden="true"></span>
      `;

      let dragStart = null;
      let moved = false;

      btn.addEventListener('pointerdown', (e) => {
        if (e.button !== 0) return;
        iconsContainer.querySelectorAll('.desktop-icon.is-selected').forEach((node) => {
          node.classList.remove('is-selected');
        });
        btn.classList.add('is-selected');

        if (isMobileLayout()) return;
        const cur = iconPositions.get(file.id) || getDefaultIconPosition(idx);
        dragStart = {
          pointerId: e.pointerId,
          startX: e.clientX,
          startY: e.clientY,
          origX: cur.x,
          origY: cur.y
        };
        moved = false;
        btn.setPointerCapture(e.pointerId);
      });

      btn.addEventListener('pointermove', (e) => {
        if (!dragStart || dragStart.pointerId !== e.pointerId) return;
        const dx = e.clientX - dragStart.startX;
        const dy = e.clientY - dragStart.startY;
        if (!moved && Math.hypot(dx, dy) > 5) {
          moved = true;
          btn.classList.add('is-dragging');
        }
        if (!moved) return;

        const maxX = Math.max(20, window.innerWidth - 116);
        const maxY = Math.max(18, window.innerHeight - 190);
        const nx = Math.max(10, Math.min(maxX, dragStart.origX + dx));
        const ny = Math.max(10, Math.min(maxY, dragStart.origY + dy));
        iconPositions.set(file.id, { x: nx, y: ny });
        btn.style.left = `${Math.round(nx)}px`;
        btn.style.top = `${Math.round(ny)}px`;
      });

      const endDrag = (e) => {
        if (!dragStart || dragStart.pointerId !== e.pointerId) return;
        try {
          btn.releasePointerCapture(e.pointerId);
        } catch (_) {}
        btn.classList.remove('is-dragging');
        dragStart = null;
      };

      btn.addEventListener('pointerup', endDrag);
      btn.addEventListener('pointercancel', endDrag);
      btn.addEventListener('click', () => {
        if (moved) {
          moved = false;
          return;
        }
        openWindow(file.id);
      });

      iconsContainer.appendChild(btn);
      iconElements.set(file.id, btn);
    });

    applyIconPositions();
  }

  /* =========================================================================
     5. FLOATING BOTTOM GLASS DOCK
     ========================================================================= */
  function buildDock() {
    if (!dockEl) return;
    dockEl.innerHTML = '';

    FILES.forEach((file, idx) => {
      if (file.group === 'game' && (idx === 0 || FILES[idx - 1].group !== 'game')) {
        const gameSep = document.createElement('span');
        gameSep.className = 'dock-sep';
        gameSep.setAttribute('aria-hidden', 'true');
        dockEl.appendChild(gameSep);
      }
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'dock-item';
      btn.dataset.file = file.id;
      btn.setAttribute('aria-label', file.label);
      btn.innerHTML = `
        ${getIconSvg(file.id)}
        <span class="dock-tooltip">${escapeHtml(file.label)}</span>
        <span class="dock-item-dot" aria-hidden="true"></span>
      `;
      btn.addEventListener('click', () => toggleOrFocusWindow(file.id));
      dockEl.appendChild(btn);
      dockElements.set(file.id, btn);
    });

    const sep = document.createElement('span');
    sep.className = 'dock-sep';
    sep.setAttribute('aria-hidden', 'true');
    dockEl.appendChild(sep);

    const arrangeBtn = document.createElement('button');
    arrangeBtn.type = 'button';
    arrangeBtn.className = 'dock-item dock-action-btn';
    arrangeBtn.setAttribute('aria-label', 'Arrange Windows');
    arrangeBtn.innerHTML = `
      <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>
      <span class="dock-tooltip">Arrange Windows</span>
    `;
    arrangeBtn.addEventListener('click', arrangeOpenWindows);
    dockEl.appendChild(arrangeBtn);

    const clearBtn = document.createElement('button');
    clearBtn.type = 'button';
    clearBtn.className = 'dock-item dock-action-btn';
    clearBtn.setAttribute('aria-label', 'Clear Desktop');
    clearBtn.innerHTML = `
      <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="18" x2="12" y2="21"/></svg>
      <span class="dock-tooltip">Clear Desktop</span>
    `;
    clearBtn.addEventListener('click', clearDesktop);
    dockEl.appendChild(clearBtn);
  }

  /* =========================================================================
     6. OBSIDIAN-GLASS WINDOW MANAGER
     ========================================================================= */
  const openWindows = new Map();
  let topZ = 20;
  let activeWindowId = null;

  function getWorkspaceBounds() {
    const pad = 16;
    const top = window.innerWidth <= 820 ? 106 : 78;
    const bottomDockSpace = 84;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    return {
      minX: pad,
      minY: top,
      maxRight: Math.max(340, vw - pad),
      maxBottom: Math.max(320, vh - bottomDockSpace),
      availW: Math.max(300, vw - pad * 2),
      availH: Math.max(240, vh - top - bottomDockSpace)
    };
  }

  function updateIndicators() {
    FILES.forEach((file) => {
      const win = openWindows.get(file.id);
      const isOpen = Boolean(win);
      const icon = iconElements.get(file.id);
      const dock = dockElements.get(file.id);
      if (icon) icon.classList.toggle('is-open', isOpen);
      if (dock) dock.classList.toggle('is-open', isOpen);
    });

    if (activeWinIndicator) {
      const activeFile = FILES.find((f) => f.id === activeWindowId);
      activeWinIndicator.textContent = activeFile ? activeFile.label : 'Desktop';
    }
  }

  function syncFocusClasses() {
    let highestWin = null;
    let highestZ = -1;

    openWindows.forEach((state, id) => {
      if (state.minimized) {
        state.el.classList.remove('is-focused');
        return;
      }
      if (state.z > highestZ) {
        highestZ = state.z;
        highestWin = id;
      }
    });

    activeWindowId = highestWin;
    openWindows.forEach((state, id) => {
      state.el.classList.toggle('is-focused', id === activeWindowId && !state.minimized);
    });
    updateIndicators();
  }

  function focusWindow(fileId) {
    const state = openWindows.get(fileId);
    if (!state) return;
    if (state.minimized) {
      state.minimized = false;
      state.el.classList.remove('is-minimized');
    }
    state.z = ++topZ;
    state.el.style.zIndex = String(state.z);
    syncFocusClasses();
  }

  function closeWindow(fileId) {
    const state = openWindows.get(fileId);
    if (!state) return;
    if (state.controller && typeof state.controller.destroy === 'function') {
      state.controller.destroy();
    }
    state.el.remove();
    openWindows.delete(fileId);
    AudioFX.drawerClose();
    syncFocusClasses();
  }

  function minimizeWindow(fileId) {
    const state = openWindows.get(fileId);
    if (!state) return;
    state.minimized = true;
    state.el.classList.add('is-minimized');
    AudioFX.tick(340);
    syncFocusClasses();
  }

  function applyWindowRect(state) {
    const b = getWorkspaceBounds();
    if (state.maximized) {
      state.el.style.left = `${b.minX}px`;
      state.el.style.top = `${b.minY}px`;
      state.el.style.width = `${b.availW}px`;
      state.el.style.height = `${b.availH}px`;
      return;
    }

    const file = FILES.find((f) => f.id === state.id);
    const minW = file ? file.minSize.w : 320;
    const minH = file ? file.minSize.h : 240;

    state.w = Math.max(minW, Math.min(b.availW, state.w));
    state.h = Math.max(minH, Math.min(b.availH, state.h));
    state.x = Math.max(b.minX, Math.min(b.maxRight - Math.min(state.w, 180), state.x));
    state.y = Math.max(b.minY, Math.min(b.maxBottom - 44, state.y));

    state.el.style.left = `${Math.round(state.x)}px`;
    state.el.style.top = `${Math.round(state.y)}px`;
    state.el.style.width = `${Math.round(state.w)}px`;
    state.el.style.height = `${Math.round(state.h)}px`;
  }

  function toggleMaximizeWindow(fileId) {
    const state = openWindows.get(fileId);
    if (!state) return;
    if (!state.maximized) {
      state.restoreRect = { x: state.x, y: state.y, w: state.w, h: state.h };
      state.maximized = true;
      state.el.classList.add('is-maximized');
    } else {
      state.maximized = false;
      state.el.classList.remove('is-maximized');
      if (state.restoreRect) {
        state.x = state.restoreRect.x;
        state.y = state.restoreRect.y;
        state.w = state.restoreRect.w;
        state.h = state.restoreRect.h;
      }
    }
    applyWindowRect(state);
    focusWindow(fileId);
    AudioFX.tick(520);
  }

  function getDefaultWindowRect(file, indexHint) {
    const b = getWorkspaceBounds();
    const w = Math.min(file.defaultSize.w, b.availW);
    const h = Math.min(file.defaultSize.h, b.availH);
    const leftSafe = Math.min(140, Math.max(20, b.availW * 0.14));

    if (file.id === 'readme') {
      return {
        x: Math.max(b.minX, Math.min(b.maxRight - w, leftSafe + 24)),
        y: Math.max(b.minY, Math.min(b.maxBottom - h, b.minY + 18)),
        w,
        h
      };
    }
    if (file.id === 'labs' && window.innerWidth >= 1150) {
      return {
        x: Math.max(b.minX, Math.min(b.maxRight - w - 120, leftSafe + 604)),
        y: Math.max(b.minY, Math.min(b.maxBottom - h, b.minY + 126)),
        w,
        h
      };
    }

    const offset = (indexHint % 6) * 28;
    const centerX = Math.max(leftSafe + 24, (window.innerWidth - w) * 0.5 - 20 + offset);
    const centerY = Math.max(b.minY + 16, (window.innerHeight - h) * 0.44 + offset - 20);
    return {
      x: Math.min(b.maxRight - w, centerX),
      y: Math.min(b.maxBottom - h, centerY),
      w,
      h
    };
  }

  function bindWindowContentEvents(fileId, bodyEl) {
    bodyEl.querySelectorAll('[data-open-file]').forEach((btn) => {
      btn.addEventListener('click', () => {
        openWindow(btn.getAttribute('data-open-file'));
      });
    });

    bodyEl.querySelectorAll('[data-track-select]').forEach((btn) => {
      btn.addEventListener('click', () => {
        selectedTrackId = btn.getAttribute('data-track-select');
        renderWindowBody('tracks', bodyEl);
        bindWindowContentEvents('tracks', bodyEl);
        AudioFX.tick(580);
      });
    });

    bodyEl.querySelectorAll('[data-copy-email]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        if (await copyText(CLUB_EMAIL)) {
          AudioFX.tick(680);
          flashCopyButton(btn, 'Copied Email');
        }
      });
    });

    bodyEl.querySelectorAll('[data-copy-json]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        if (await copyText(JSON.stringify(CLUB_FACTS, null, 2))) {
          AudioFX.tick(680);
          flashCopyButton(btn, 'Copied JSON');
        }
      });
    });

    if (fileId === 'photos') {
      const stepPhoto = (delta) => {
        activeSlideIdx = (activeSlideIdx + delta + GALLERY_SLIDES.length) % GALLERY_SLIDES.length;
        renderWindowBody('photos', bodyEl);
        bindWindowContentEvents('photos', bodyEl);
        AudioFX.tick(540);
      };
      const prevBtn = bodyEl.querySelector('[data-photo-prev]');
      const nextBtn = bodyEl.querySelector('[data-photo-next]');
      if (prevBtn) prevBtn.addEventListener('click', () => stepPhoto(-1));
      if (nextBtn) nextBtn.addEventListener('click', () => stepPhoto(1));
      bodyEl.querySelectorAll('[data-photo-goto]').forEach((thumb) => {
        thumb.addEventListener('click', () => {
          activeSlideIdx = Number(thumb.getAttribute('data-photo-goto') || 0);
          renderWindowBody('photos', bodyEl);
          bindWindowContentEvents('photos', bodyEl);
          AudioFX.tick(540);
        });
      });
    }
  }

  function openWindow(fileId, options = {}) {
    const file = FILES.find((f) => f.id === fileId);
    if (!file || !windowsContainer) return null;

    if (isMobileLayout()) {
      openWindows.forEach((_, id) => {
        if (id !== fileId) closeWindow(id);
      });
    }

    let state = openWindows.get(fileId);
    if (state) {
      if (fileId === 'tracks' && options.trackId) {
        selectedTrackId = options.trackId;
        renderWindowBody('tracks', state.bodyEl);
        bindWindowContentEvents('tracks', state.bodyEl);
      }
      focusWindow(fileId);
      return state;
    }

    if (fileId === 'tracks' && options.trackId) {
      selectedTrackId = options.trackId;
    }

    const rect = getDefaultWindowRect(file, openWindows.size);
    const winEl = document.createElement('article');
    winEl.className = `glass-window${file.warm ? ' is-warm' : ''}`;
    winEl.dataset.winId = fileId;
    winEl.setAttribute('role', 'dialog');
    winEl.setAttribute('aria-label', file.label);

    winEl.innerHTML = `
      <header class="win-titlebar">
        <div class="win-controls">
          <button type="button" class="win-dot win-dot--close" aria-label="Close ${escapeHtml(file.label)}">&times;</button>
          <button type="button" class="win-dot win-dot--min" aria-label="Minimize ${escapeHtml(file.label)}">&minus;</button>
          <button type="button" class="win-dot win-dot--max" aria-label="Expand ${escapeHtml(file.label)}">+</button>
        </div>
        <div class="win-title-group">
          <span class="win-title-icon" aria-hidden="true">${getIconSvg(fileId)}</span>
          <span class="win-title">${escapeHtml(file.label)}</span>
          <span class="win-kind">${escapeHtml(file.kind)}</span>
        </div>
        <span class="win-titlebar-spacer" aria-hidden="true"></span>
      </header>
      <div class="win-body"></div>
      <div class="win-resize-handle" aria-hidden="true"></div>
    `;

    const titlebarEl = winEl.querySelector('.win-titlebar');
    const bodyEl = winEl.querySelector('.win-body');
    const resizeEl = winEl.querySelector('.win-resize-handle');

    const isActiveFn = () => activeWindowId === fileId && Boolean(state && !state.minimized) && (!spotlightBackdrop || !spotlightBackdrop.classList.contains('is-open'));
    const controller = renderWindowBody(fileId, bodyEl, isActiveFn);
    bindWindowContentEvents(fileId, bodyEl);

    state = {
      id: fileId,
      el: winEl,
      bodyEl,
      controller,
      x: rect.x,
      y: rect.y,
      w: rect.w,
      h: rect.h,
      z: ++topZ,
      minimized: false,
      maximized: false,
      restoreRect: null
    };

    winEl.style.zIndex = String(state.z);
    applyWindowRect(state);

    winEl.addEventListener('pointerdown', () => focusWindow(fileId));
    winEl.querySelector('.win-dot--close').addEventListener('click', (e) => {
      e.stopPropagation();
      closeWindow(fileId);
    });
    winEl.querySelector('.win-dot--min').addEventListener('click', (e) => {
      e.stopPropagation();
      minimizeWindow(fileId);
    });
    winEl.querySelector('.win-dot--max').addEventListener('click', (e) => {
      e.stopPropagation();
      toggleMaximizeWindow(fileId);
    });
    titlebarEl.addEventListener('dblclick', (e) => {
      if (e.target.closest('.win-dot') || isMobileLayout()) return;
      toggleMaximizeWindow(fileId);
    });

    // Titlebar Drag
    let dragState = null;
    titlebarEl.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 || e.target.closest('.win-dot') || isMobileLayout() || state.maximized) return;
      dragState = {
        pointerId: e.pointerId,
        startX: e.clientX,
        startY: e.clientY,
        origX: state.x,
        origY: state.y
      };
      winEl.classList.add('is-interacting');
      titlebarEl.setPointerCapture(e.pointerId);
    });

    titlebarEl.addEventListener('pointermove', (e) => {
      if (!dragState || dragState.pointerId !== e.pointerId) return;
      const b = getWorkspaceBounds();
      const nx = dragState.origX + (e.clientX - dragStartOffset(dragState).x);
      const ny = dragState.origY + (e.clientY - dragStartOffset(dragState).y);
      state.x = Math.max(b.minX - state.w + 140, Math.min(b.maxRight - 140, nx));
      state.y = Math.max(b.minY, Math.min(b.maxBottom - 40, ny));
      winEl.style.left = `${Math.round(state.x)}px`;
      winEl.style.top = `${Math.round(state.y)}px`;
    });

    const endWinDrag = (e) => {
      if (!dragState || dragState.pointerId !== e.pointerId) return;
      try {
        titlebarEl.releasePointerCapture(e.pointerId);
      } catch (_) {}
      winEl.classList.remove('is-interacting');
      dragState = null;
    };
    titlebarEl.addEventListener('pointerup', endWinDrag);
    titlebarEl.addEventListener('pointercancel', endWinDrag);

    // Corner Resize
    let resizeState = null;
    resizeEl.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 || isMobileLayout() || state.maximized) return;
      e.stopPropagation();
      focusWindow(fileId);
      resizeState = {
        pointerId: e.pointerId,
        startX: e.clientX,
        startY: e.clientY,
        origW: state.w,
        origH: state.h
      };
      winEl.classList.add('is-interacting');
      resizeEl.setPointerCapture(e.pointerId);
    });

    resizeEl.addEventListener('pointermove', (e) => {
      if (!resizeState || resizeState.pointerId !== e.pointerId) return;
      const b = getWorkspaceBounds();
      const maxW = b.maxRight - state.x;
      const maxH = b.maxBottom - state.y;
      state.w = Math.max(file.minSize.w, Math.min(maxW, resizeState.origW + (e.clientX - resizeState.startX)));
      state.h = Math.max(file.minSize.h, Math.min(maxH, resizeState.origH + (e.clientY - resizeState.startY)));
      winEl.style.width = `${Math.round(state.w)}px`;
      winEl.style.height = `${Math.round(state.h)}px`;
    });

    const endResize = (e) => {
      if (!resizeState || resizeState.pointerId !== e.pointerId) return;
      try {
        resizeEl.releasePointerCapture(e.pointerId);
      } catch (_) {}
      winEl.classList.remove('is-interacting');
      resizeState = null;
    };
    resizeEl.addEventListener('pointerup', endResize);
    resizeEl.addEventListener('pointercancel', endResize);

    windowsContainer.appendChild(winEl);
    openWindows.set(fileId, state);
    if (!options.silent) AudioFX.drawerOpen();
    syncFocusClasses();
    return state;
  }

  function dragStartOffset(ds) {
    return { x: ds.startX, y: ds.startY };
  }

  function toggleOrFocusWindow(fileId) {
    const state = openWindows.get(fileId);
    if (!state) {
      openWindow(fileId);
      return;
    }
    if (state.minimized) {
      focusWindow(fileId);
      AudioFX.drawerOpen();
      return;
    }
    if (activeWindowId === fileId) {
      minimizeWindow(fileId);
    } else {
      focusWindow(fileId);
    }
  }

  function arrangeOpenWindows() {
    const list = Array.from(openWindows.values());
    if (!list.length) {
      openWindow('readme');
      return;
    }
    const b = getWorkspaceBounds();
    const leftSafe = Math.min(144, Math.max(16, b.availW * 0.13));
    const usableW = Math.max(320, b.maxRight - leftSafe);
    const count = list.length;

    list.forEach((state, idx) => {
      state.minimized = false;
      state.maximized = false;
      state.el.classList.remove('is-minimized', 'is-maximized');
      const file = FILES.find((f) => f.id === state.id);

      if (count === 1) {
        state.w = Math.min(file.defaultSize.w, usableW);
        state.h = Math.min(file.defaultSize.h, b.availH);
        state.x = leftSafe + Math.max(0, (usableW - state.w) * 0.5);
        state.y = b.minY + Math.max(0, (b.availH - state.h) * 0.35);
      } else if (count === 2 && usableW >= 780) {
        const gap = 16;
        const colW = Math.floor((usableW - gap) * 0.5);
        state.w = Math.max(file.minSize.w, Math.min(file.defaultSize.w, colW));
        state.h = Math.min(file.defaultSize.h, b.availH - 20);
        state.x = idx === 0 ? leftSafe : leftSafe + colW + gap;
        state.y = b.minY + 18;
      } else {
        const step = 30;
        state.w = Math.min(file.defaultSize.w, usableW - 24);
        state.h = Math.min(file.defaultSize.h, b.availH - 24);
        state.x = Math.min(b.maxRight - state.w, leftSafe + idx * step);
        state.y = Math.min(b.maxBottom - state.h, b.minY + 14 + idx * step);
      }

      applyWindowRect(state);
      state.z = ++topZ;
      state.el.style.zIndex = String(state.z);
    });

    syncFocusClasses();
    AudioFX.tick(600);
  }

  function clearDesktop() {
    openWindows.forEach((state) => {
      if (state.controller && typeof state.controller.destroy === 'function') {
        state.controller.destroy();
      }
      state.el.remove();
    });
    openWindows.clear();
    activeWindowId = null;
    updateIndicators();
    AudioFX.drawerClose();
  }

  /* =========================================================================
     7. RIGHT-CLICK CONTEXT MENU
     ========================================================================= */
  const ctxMenu = document.getElementById('desktop-context-menu');

  function closeContextMenu() {
    if (!ctxMenu) return;
    ctxMenu.classList.remove('is-open');
    ctxMenu.setAttribute('aria-hidden', 'true');
  }

  function buildContextMenu() {
    if (!ctxMenu) return;
    ctxMenu.innerHTML = `
      <button type="button" class="ctx-btn" data-ctx-action="open-readme"><span>Open README.md</span></button>
      <button type="button" class="ctx-btn" data-ctx-action="open-krillion"><span>Play Krillion (Cyber)</span></button>
      <button type="button" class="ctx-btn" data-ctx-action="open-snake"><span>Play Snake</span></button>
      <button type="button" class="ctx-btn" data-ctx-action="open-sweep"><span>Play Bug Sweep</span></button>
      <button type="button" class="ctx-btn" data-ctx-action="quick-search"><span>Quick Search</span><span class="ctx-kbd">Ctrl+K</span></button>
      <div class="ctx-sep" role="separator"></div>
      <button type="button" class="ctx-btn" data-ctx-action="arrange"><span>Arrange Windows</span></button>
      <button type="button" class="ctx-btn" data-ctx-action="reset-icons"><span>Reset Icon Layout</span></button>
      <button type="button" class="ctx-btn" data-ctx-action="clear-desktop"><span>Clear Desktop</span></button>
      <div class="ctx-sep" role="separator"></div>
      <button type="button" class="ctx-btn" data-ctx-action="copy-email"><span>Copy Club Email</span></button>
    `;

    ctxMenu.querySelectorAll('[data-ctx-action]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const action = btn.getAttribute('data-ctx-action');
        closeContextMenu();
        if (action === 'open-readme') openWindow('readme');
        else if (action === 'open-krillion') openWindow('krillion');
        else if (action === 'open-snake') openWindow('snake');
        else if (action === 'open-sweep') openWindow('minesweeper');
        else if (action === 'quick-search') openSpotlight();
        else if (action === 'arrange') arrangeOpenWindows();
        else if (action === 'reset-icons') {
          resetIconLayout();
          AudioFX.tick(520);
        } else if (action === 'clear-desktop') clearDesktop();
        else if (action === 'copy-email') {
          await copyText(CLUB_EMAIL);
          AudioFX.tick(680);
        }
      });
    });
  }

  function openContextMenu(clientX, clientY) {
    if (!ctxMenu || isMobileLayout()) return;
    ctxMenu.classList.add('is-open');
    ctxMenu.setAttribute('aria-hidden', 'false');
    const mw = ctxMenu.offsetWidth || 210;
    const mh = ctxMenu.offsetHeight || 220;
    const x = Math.min(window.innerWidth - mw - 10, Math.max(10, clientX));
    const y = Math.min(window.innerHeight - mh - 10, Math.max(42, clientY));
    ctxMenu.style.left = `${x}px`;
    ctxMenu.style.top = `${y}px`;
  }

  const desktopSurface = document.getElementById('desktop-surface');
  if (desktopSurface) {
    desktopSurface.addEventListener('contextmenu', (e) => {
      if (e.target.closest('.glass-window') || e.target.closest('.desktop-dock')) return;
      e.preventDefault();
      openContextMenu(e.clientX, e.clientY);
    });
  }

  document.addEventListener('pointerdown', (e) => {
    if (ctxMenu && ctxMenu.classList.contains('is-open') && !e.target.closest('#desktop-context-menu')) {
      closeContextMenu();
    }
    if (!e.target.closest('.desktop-icon')) {
      iconsContainer?.querySelectorAll('.desktop-icon.is-selected').forEach((n) => n.classList.remove('is-selected'));
    }
  });

  /* =========================================================================
     8. SPOTLIGHT QUICK LAUNCHER (CMD/CTRL + K)
     ========================================================================= */
  const spotlightBackdrop = document.getElementById('spotlight-backdrop');
  const spotlightInput = document.getElementById('spotlight-input');
  const spotlightResults = document.getElementById('spotlight-results');
  const quickSearchBtn = document.getElementById('quick-search-btn');
  const spotlightEscBtn = document.getElementById('spotlight-esc-btn');

  const SPOTLIGHT_ITEMS = [
    ...FILES.map((f) => ({
      title: f.label,
      sub: f.group === 'game' ? 'Play Minigame' : `Open ${f.kind}`,
      keywords: `${f.label} ${f.kind} ${f.group === 'game' ? 'game minigame play arcade' : 'file'}`,
      run: () => openWindow(f.id)
    })),
    ...TRACKS_DATA.map((t) => ({
      title: t.name,
      sub: `Tracks · ${t.subtitle}`,
      keywords: `${t.name} ${t.subtitle} ${t.tags.join(' ')} track`,
      run: () => openWindow('tracks', { trackId: t.id })
    })),
    {
      title: 'Arrange Windows',
      sub: 'Workspace layout',
      keywords: 'arrange tile windows layout',
      run: arrangeOpenWindows
    },
    {
      title: 'Reset Icon Layout',
      sub: 'Workspace layout',
      keywords: 'reset icons grid position',
      run: resetIconLayout
    },
    {
      title: 'Clear Desktop',
      sub: 'Hide all open windows',
      keywords: 'clear close windows starfield',
      run: clearDesktop
    },
    {
      title: 'Copy Club Email',
      sub: CLUB_EMAIL,
      keywords: 'email mail contact anonymous',
      run: () => copyText(CLUB_EMAIL)
    },
    {
      title: 'Go to Team',
      sub: 'agents.html',
      keywords: 'team members roster agents',
      run: () => { window.location.href = 'agents.html'; }
    },
    {
      title: 'Go to Events',
      sub: 'events.html',
      keywords: 'events workshops ctf boot2kali',
      run: () => { window.location.href = 'events.html'; }
    },
    {
      title: 'Go to Contact',
      sub: 'contact.html',
      keywords: 'contact map campus dharwad',
      run: () => { window.location.href = 'contact.html'; }
    }
  ];

  let spotlightFiltered = SPOTLIGHT_ITEMS.slice();
  let spotlightSelIdx = 0;

  function renderSpotlightList() {
    if (!spotlightResults) return;
    if (!spotlightFiltered.length) {
      spotlightResults.innerHTML = '<div class="spotlight-empty">No matching files, tracks, or actions.</div>';
      return;
    }

    spotlightResults.innerHTML = spotlightFiltered.map((item, idx) => `
      <button type="button" class="spotlight-item${idx === spotlightSelIdx ? ' is-selected' : ''}" data-spot-idx="${idx}" role="option" aria-selected="${idx === spotlightSelIdx}">
        <span>${escapeHtml(item.title)}</span>
        <span class="spotlight-item-sub">${escapeHtml(item.sub)}</span>
      </button>
    `).join('');

    spotlightResults.querySelectorAll('[data-spot-idx]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.getAttribute('data-spot-idx') || 0);
        executeSpotlightItem(idx);
      });
    });
  }

  function executeSpotlightItem(idx) {
    const item = spotlightFiltered[idx];
    closeSpotlight();
    if (item && typeof item.run === 'function') {
      item.run();
    }
  }

  function openSpotlight() {
    if (!spotlightBackdrop) return;
    closeContextMenu();
    spotlightBackdrop.classList.add('is-open');
    spotlightBackdrop.setAttribute('aria-hidden', 'false');
    spotlightFiltered = SPOTLIGHT_ITEMS.slice();
    spotlightSelIdx = 0;
    if (spotlightInput) {
      spotlightInput.value = '';
      renderSpotlightList();
      requestAnimationFrame(() => spotlightInput.focus());
    }
    AudioFX.tick(560);
  }

  function closeSpotlight() {
    if (!spotlightBackdrop) return;
    spotlightBackdrop.classList.remove('is-open');
    spotlightBackdrop.setAttribute('aria-hidden', 'true');
  }

  if (quickSearchBtn) quickSearchBtn.addEventListener('click', openSpotlight);
  if (spotlightEscBtn) spotlightEscBtn.addEventListener('click', closeSpotlight);
  if (spotlightBackdrop) {
    spotlightBackdrop.addEventListener('click', (e) => {
      if (e.target === spotlightBackdrop) closeSpotlight();
    });
  }

  if (spotlightInput) {
    spotlightInput.addEventListener('input', () => {
      const q = spotlightInput.value.trim().toLowerCase();
      spotlightFiltered = q
        ? SPOTLIGHT_ITEMS.filter((it) =>
            it.title.toLowerCase().includes(q) ||
            it.sub.toLowerCase().includes(q) ||
            it.keywords.toLowerCase().includes(q)
          )
        : SPOTLIGHT_ITEMS.slice();
      spotlightSelIdx = 0;
      renderSpotlightList();
    });

    spotlightInput.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        if (spotlightFiltered.length) {
          spotlightSelIdx = (spotlightSelIdx + 1) % spotlightFiltered.length;
          renderSpotlightList();
        }
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        if (spotlightFiltered.length) {
          spotlightSelIdx = (spotlightSelIdx - 1 + spotlightFiltered.length) % spotlightFiltered.length;
          renderSpotlightList();
        }
      } else if (e.key === 'Enter') {
        e.preventDefault();
        executeSpotlightItem(spotlightSelIdx);
      }
    });
  }

  /* =========================================================================
     9. GLOBAL KEYBOARD SHORTCUTS & RESIZE HANDLING
     ========================================================================= */
  window.addEventListener('keydown', (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      if (spotlightBackdrop && spotlightBackdrop.classList.contains('is-open')) {
        closeSpotlight();
      } else {
        openSpotlight();
      }
      return;
    }

    if (e.key === 'Escape') {
      if (spotlightBackdrop && spotlightBackdrop.classList.contains('is-open')) {
        closeSpotlight();
        return;
      }
      if (ctxMenu && ctxMenu.classList.contains('is-open')) {
        closeContextMenu();
        return;
      }
      if (activeWindowId) {
        closeWindow(activeWindowId);
      }
      return;
    }

    if (
      activeWindowId === 'photos' &&
      (!spotlightBackdrop || !spotlightBackdrop.classList.contains('is-open')) &&
      (e.key === 'ArrowLeft' || e.key === 'ArrowRight')
    ) {
      const photosWin = openWindows.get('photos');
      if (photosWin && !photosWin.minimized) {
        e.preventDefault();
        const delta = e.key === 'ArrowRight' ? 1 : -1;
        activeSlideIdx = (activeSlideIdx + delta + GALLERY_SLIDES.length) % GALLERY_SLIDES.length;
        renderWindowBody('photos', photosWin.bodyEl);
        bindWindowContentEvents('photos', photosWin.bodyEl);
        AudioFX.tick(540);
      }
    }
  });

  window.addEventListener('resize', () => {
    applyIconPositions();
    openWindows.forEach((state) => applyWindowRect(state));
  });

  /* =========================================================================
     10. BOOT WORKSPACE
     ========================================================================= */
  buildDesktopIcons();
  buildDock();
  buildContextMenu();

  if (!isMobileLayout()) {
    openWindow('readme', { silent: true });
    if (window.innerWidth >= 1150) {
      openWindow('labs', { silent: true });
      focusWindow('readme');
    }
  }
})();
