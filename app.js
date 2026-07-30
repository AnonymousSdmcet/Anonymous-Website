/* -------------------------------------------------------------
   ANONYMOUS CYBER CLUB — AGENTS TEAM PAGE INTERACTIVE ENGINE
   ------------------------------------------------------------- */

// ==========================================
// 1. ALL 15 AGENTS DATA MATRIX
// Roles strictly: "Executives", "Operatives", "PR Team"
// ==========================================
const AGENTS_DATA = [
  {
    id: "AGENT-001",
    callsign: "VEX",
    name: "Alex Vance",
    role: "Executives",
    status: "ONLINE",
    clearance: "LEVEL 5",
    photo: "assets/fallback_syntax.svg",
    fallbackSvg: "assets/fallback_syntax.svg",
    bio: "Pioneering zero-day vulnerability research, threat response frameworks, and strategic security operations for the club.",
    skills: ["Offensive Security", "Network Defense", "Zero-Day Research", "Kernel Exploits"],
    stats: { cyberSecurity: 98, networking: 95, cryptography: 88, digitalForensics: 85 }
  },
  {
    id: "AGENT-002",
    callsign: "NYX",
    name: "Elena Rostova",
    role: "Executives",
    status: "ONLINE",
    clearance: "LEVEL 5",
    photo: "assets/fallback_orion.svg",
    fallbackSvg: "assets/fallback_orion.svg",
    bio: "Specializing in artificial intelligence resilience, neural safety protocols, and autonomous defense architectures.",
    skills: ["AI Security", "Neural Audit", "Cryptographic Proofs", "Network Mesh"],
    stats: { cyberSecurity: 92, networking: 90, cryptography: 98, digitalForensics: 89 }
  },
  {
    id: "AGENT-003",
    callsign: "KAIROS",
    name: "Kaelen Voss",
    role: "Executives",
    status: "ONLINE",
    clearance: "LEVEL 5",
    photo: "assets/fallback_kairos.svg",
    fallbackSvg: "assets/fallback_kairos.svg",
    bio: "Architect behind air-gapped simulation labs, distributed CTF servers, and zero-trust infrastructure networks.",
    skills: ["Zero-Trust Mesh", "Kernel Hardening", "Infrastructure", "Protocol Analysis"],
    stats: { cyberSecurity: 95, networking: 98, cryptography: 91, digitalForensics: 87 }
  },
  {
    id: "AGENT-004",
    callsign: "CHRONOS",
    name: "Sophia Chen",
    role: "Operatives",
    status: "ONLINE",
    clearance: "LEVEL 4",
    photo: "assets/fallback_chronos.svg",
    fallbackSvg: "assets/fallback_chronos.svg",
    bio: "Specializing in memory analysis, anti-forensics analysis, threat hunting, and timeline reconstruction.",
    skills: ["Memory Analysis", "Volatility", "Malware Triage", "Timeline Forensics"],
    stats: { cyberSecurity: 88, networking: 90, cryptography: 86, digitalForensics: 99 }
  },
  {
    id: "AGENT-005",
    callsign: "SYNTAX",
    name: "Marcus Thorne",
    role: "Operatives",
    status: "ONLINE",
    clearance: "LEVEL 4",
    photo: "assets/fallback_syntax.svg",
    fallbackSvg: "assets/fallback_syntax.svg",
    bio: "Researches post-quantum cipher algorithms, zero-knowledge proofs, and cryptographic verification.",
    skills: ["Post-Quantum", "Zero-Knowledge", "Cipher Audit", "Rust Security"],
    stats: { cyberSecurity: 89, networking: 88, cryptography: 100, digitalForensics: 80 }
  },
  {
    id: "AGENT-006",
    callsign: "VALKYRIE",
    name: "Aria Sterling",
    role: "Operatives",
    status: "ONLINE",
    clearance: "LEVEL 4",
    photo: "assets/fallback_valkyrie.svg",
    fallbackSvg: "assets/fallback_valkyrie.svg",
    bio: "Directs telemetry ingestion, automated threat detection rules, and rapid containment protocols.",
    skills: ["Threat Detection", "SIEM Analytics", "Network Guard", "SOC Hardening"],
    stats: { cyberSecurity: 91, networking: 94, cryptography: 85, digitalForensics: 92 }
  },
  {
    id: "AGENT-007",
    callsign: "AXION",
    name: "Darius Cole",
    role: "Operatives",
    status: "DEPLOYED",
    clearance: "LEVEL 4",
    photo: "assets/fallback_axion.svg",
    fallbackSvg: "assets/fallback_axion.svg",
    bio: "Focuses on binary disassembly, heap exploitation techniques, browser vulnerability fuzzing, and shellcode synthesis.",
    skills: ["Binary Disassembly", "Heap Exploits", "Fuzzing", "Protocol Reverse"],
    stats: { cyberSecurity: 97, networking: 89, cryptography: 82, digitalForensics: 80 }
  },
  {
    id: "AGENT-008",
    callsign: "ORION",
    name: "Maya Lin",
    role: "Operatives",
    status: "ONLINE",
    clearance: "LEVEL 4",
    photo: "assets/fallback_orion.svg",
    fallbackSvg: "assets/fallback_orion.svg",
    bio: "Secures cloud-native clusters, IAM policy privilege boundaries, and Kubernetes infrastructure isolation.",
    skills: ["Cloud Defense", "K8s Security", "Network Isolation", "Service Mesh"],
    stats: { cyberSecurity: 88, networking: 96, cryptography: 87, digitalForensics: 85 }
  },
  {
    id: "AGENT-009",
    callsign: "PHANTOM",
    name: "Lucas Wright",
    role: "Operatives",
    status: "ONLINE",
    clearance: "LEVEL 3",
    photo: "assets/fallback_phantom.svg",
    fallbackSvg: "assets/fallback_phantom.svg",
    bio: "Specialist in web authorization vulnerabilities, SSRF vector chains, GraphQL flaws, and protocol auditing.",
    skills: ["Web Audit", "OAuth Vectors", "GraphQL Flaws", "DOM Analysis"],
    stats: { cyberSecurity: 94, networking: 91, cryptography: 79, digitalForensics: 82 }
  },
  {
    id: "AGENT-010",
    callsign: "ECLIPSE",
    name: "Zoe Nakamura",
    role: "Operatives",
    status: "DEEP_RESERVE",
    clearance: "LEVEL 4",
    photo: "assets/fallback_eclipse.svg",
    fallbackSvg: "assets/fallback_eclipse.svg",
    bio: "Conducts theoretical research on quantum key distribution protocols and cryptographic resilience.",
    skills: ["Quantum Protocols", "QKD Math", "NIST Benchmarks", "Cipher Resilience"],
    stats: { cyberSecurity: 82, networking: 84, cryptography: 99, digitalForensics: 78 }
  },
  {
    id: "AGENT-011",
    callsign: "SPECTER",
    name: "Ethan Miller",
    role: "Operatives",
    status: "ONLINE",
    clearance: "LEVEL 3",
    photo: "assets/fallback_specter.svg",
    fallbackSvg: "assets/fallback_specter.svg",
    bio: "Expert in packet-level protocol dissection, wireless signal analysis, network BGP routing, and pivot techniques.",
    skills: ["Packet Dissection", "Wireless Networks", "Network Pivots", "Routing Security"],
    stats: { cyberSecurity: 90, networking: 98, cryptography: 82, digitalForensics: 87 }
  },
  {
    id: "AGENT-012",
    callsign: "AEGIS",
    name: "Freya Lind",
    role: "Operatives",
    status: "ONLINE",
    clearance: "LEVEL 4",
    photo: "assets/fallback_aegis.svg",
    fallbackSvg: "assets/fallback_aegis.svg",
    bio: "Decompiles polymorphic malware payloads, unpacks PE binaries, and authors custom YARA detection signatures.",
    skills: ["Ghidra / IDA", "YARA Rules", "PE Unpacking", "Malware Triage"],
    stats: { cyberSecurity: 92, networking: 86, cryptography: 84, digitalForensics: 96 }
  },
  {
    id: "AGENT-013",
    callsign: "MATRIX",
    name: "Julian Mercer",
    role: "Operatives",
    status: "ONLINE",
    clearance: "LEVEL 3",
    photo: "assets/fallback_matrix.svg",
    fallbackSvg: "assets/fallback_matrix.svg",
    bio: "Conducts hardware firmware extraction via JTAG/UART interfaces and embedded network protocol security.",
    skills: ["JTAG/UART Debug", "Firmware Extraction", "Embedded Systems", "Hardware Bus"],
    stats: { cyberSecurity: 91, networking: 93, cryptography: 81, digitalForensics: 84 }
  },
  {
    id: "AGENT-014",
    callsign: "VENOM",
    name: "Nora Hassan",
    role: "PR Team",
    status: "ONLINE",
    clearance: "LEVEL 3",
    photo: "assets/fallback_venom.svg",
    fallbackSvg: "assets/fallback_venom.svg",
    bio: "Leads public relations, open communications, event outreach, dark web intelligence, and social media presence.",
    skills: ["Public Relations", "Media Strategy", "OSINT Recon", "Community Outreach"],
    stats: { cyberSecurity: 86, networking: 88, cryptography: 80, digitalForensics: 90 }
  },
  {
    id: "AGENT-015",
    callsign: "CIPHER",
    name: "Leo Zhang",
    role: "PR Team",
    status: "ONLINE",
    clearance: "LEVEL 4",
    photo: "assets/fallback_cipher.svg",
    fallbackSvg: "assets/fallback_cipher.svg",
    bio: "Manages public CTF events, recruit onboarding communications, marketing campaigns, and club sponsorships.",
    skills: ["Event Direction", "Public Outreach", "CTF Promotion", "Brand Strategy"],
    stats: { cyberSecurity: 89, networking: 90, cryptography: 88, digitalForensics: 85 }
  }
];

// 10 Group & Event Photos Data for Anonymous Directory
const GROUP_PHOTOS_DATA = [
  {
    id: "g-01",
    title: "ANONYMOUS CORE SQUAD 2026",
    tag: "MAIN SQUAD",
    date: "JANUARY 2026",
    src: "assets/group_photo.jpg",
    description: "The core operative team gathered at HQ after deploying zero-trust infrastructure protocols across all global simulation nodes. Celebrating 100% network defense readiness."
  },
  {
    id: "g-02",
    title: "CYBER LAB HACKATHON NIGHT",
    tag: "WAR ROOM",
    date: "DECEMBER 2025",
    src: "assets/group_photo_2.jpg",
    description: "24-hour overnight offensive security hackathon. Operatives built custom fuzzing tools and identified 12 zero-day vulnerabilities in simulated smart contract environments."
  },
  {
    id: "g-03",
    title: "SECURITY SUMMIT CHAMPIONS",
    tag: "AWARDS",
    date: "NOVEMBER 2025",
    src: "assets/group_photo_3.jpg",
    description: "ANONYMOUS Cyber Club taking 1st place overall at the National Cyber Defense Summit after neutralizing 50 real-time simulated APT attack vectors."
  },
  {
    id: "g-04",
    title: "KEYNOTE PRESENTATION STAGE",
    tag: "CONFERENCE",
    date: "OCTOBER 2025",
    src: "assets/group_photo_4.jpg",
    description: "Executive members delivering the opening keynote speech on neural network security auditing and post-quantum cryptographic resilience before 1,200 attendees."
  },
  {
    id: "g-05",
    title: "WAR ROOM NETWORK AUDIT",
    tag: "SIMULATION",
    date: "SEPTEMBER 2025",
    src: "assets/group_photo_5.jpg",
    description: "Full red-team versus blue-team air-gapped network war game simulation. Testing memory forensic timeline reconstruction and live malware isolation."
  },
  {
    id: "g-06",
    title: "CYBER CLUB ANNUAL MEETUP",
    tag: "COMMUNITY",
    date: "AUGUST 2025",
    src: "assets/group_photo_6.jpg",
    description: "Annual gathering bringing together all 15 agents, alumni, and incoming recruits for technical workshops, hardware reverse engineering, and team bonding."
  },
  {
    id: "g-07",
    title: "DEFCON RECONNAISSANCE SQUAD",
    tag: "INTELLIGENCE",
    date: "JULY 2025",
    src: "assets/group_photo.jpg",
    description: "Field reconnaissance team conducting wireless signal spectrum analysis and hardware firmware extraction exercises."
  },
  {
    id: "g-08",
    title: "AIR-GAPPED LAB SIMULATION",
    tag: "RESEARCH",
    date: "JUNE 2025",
    src: "assets/group_photo_2.jpg",
    description: "Deep dive research session analyzing kernel level heap exploitation vectors and authoring custom YARA signature rules."
  },
  {
    id: "g-09",
    title: "GLOBAL CTF FINALS TEAM",
    tag: "TOURNAMENT",
    date: "MAY 2025",
    src: "assets/group_photo_3.jpg",
    description: "Securing top 3 global leaderboard ranking in international Capture The Flag finals, solving complex cryptography and pwn challenges."
  },
  {
    id: "g-10",
    title: "COMMUNITY SECURITY WORKSHOP",
    tag: "EDUCATION",
    date: "APRIL 2025",
    src: "assets/group_photo_4.jpg",
    description: "Open source community cybersecurity workshop teaching digital privacy, encrypted communications, and defensive network posture."
  }
];

// ==========================================
// 2. DOM INITIALIZATION
// ==========================================
document.addEventListener('DOMContentLoaded', () => {
  initCustomCursor();
  initBackgroundParallax();
  initAmbientCanvas();
  renderPinLockedTeamSpotlight();
  renderPinLockedStoryGallery();
  initGSAPScrollPinning();
  initTerminalEngine();
});

// ==========================================
// 3. TEAM SPOTLIGHT: PIN-LOCKED SCROLL-DRIVEN 3-CARD CAROUSEL
// Directly loads agent.photo first with fallbackSvg backup
// ==========================================
function renderPinLockedTeamSpotlight() {
  const container = document.getElementById('coverflow-container');
  if (!container) return;

  container.innerHTML = `
    <div class="spotlight-pinned-viewport">
      <div class="spotlight-cards-stage" id="spotlight-cards-stage">
        ${AGENTS_DATA.map((agent, i) => `
          <div class="spotlight-card-item" data-index="${i}">
            <div class="slide-card-inner">
              <div class="slide-hud-corner tl"></div>
              <div class="slide-hud-corner tr"></div>
              <div class="slide-hud-corner bl"></div>
              <div class="slide-hud-corner br"></div>

              <div class="slide-avatar-cutout-box">
                <img src="${agent.photo}" alt="${agent.name}" class="slide-avatar-cutout" onerror="this.onerror=null; this.src='${agent.fallbackSvg}'">
                <div class="cutout-overlay-gradient"></div>
              </div>

              <div class="slide-details">
                <span class="slide-callsign">${agent.callsign}</span>
                <h3 class="slide-name">${agent.name}</h3>
                
                <div class="slide-info-badges">
                  <span class="badge-role">${agent.role}</span>
                  <span class="badge-id">ID: ${agent.id}</span>
                </div>

                <button class="btn-dossier" onclick="openDossier('${agent.id}')">
                  <span>INSPECT DOSSIER</span>
                  <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
                </button>
              </div>
            </div>
          </div>
        `).join('')}
      </div>

      <!-- Counter Indicator -->
      <div class="spotlight-progress-badge">
        <span id="spotlight-current-num">01</span> / <span>15</span>
      </div>
    </div>
  `;
}

// Update positions based on continuous progress value (0 to 14)
function updateSpotlightPositions(progressIndex) {
  const cards = document.querySelectorAll('.spotlight-card-item');
  const counterEl = document.getElementById('spotlight-current-num');
  if (!cards.length) return;

  const activeInt = Math.min(14, Math.max(0, Math.round(progressIndex)));
  if (counterEl) {
    counterEl.innerText = (activeInt + 1).toString().padStart(2, '0');
  }

  cards.forEach((card, i) => {
    const diff = i - progressIndex; // fractional difference
    const absDiff = Math.abs(diff);

    // Only render cards within diff range -1.5 to +1.5 (Strictly 3 visible cards)
    if (absDiff <= 1.5) {
      card.style.display = 'block';
      
      const translateX = diff * 350; // smooth 350px offset
      const rotateY = diff * -35;    // smooth 35 deg rotation away
      const scale = Math.max(0.82, 1.05 - absDiff * 0.22);
      const opacity = Math.max(0, 1 - absDiff * 0.45);
      const zIndex = Math.round(100 - absDiff * 50);

      card.style.transform = `translate3d(${translateX}px, 0, ${100 - absDiff * 150}px) rotateY(${rotateY}deg) scale(${scale})`;
      card.style.opacity = opacity.toFixed(3);
      card.style.zIndex = zIndex;

      if (absDiff < 0.4) {
        card.classList.add('active-center');
      } else {
        card.classList.remove('active-center');
      }
    } else {
      card.style.display = 'none';
      card.style.opacity = '0';
    }
  });
}

// ==========================================
// 4. ANONYMOUS DIRECTORY: PIN-LOCKED DIAGONAL PARALLAX STORY GALLERY
// Single Centered Photo (~65-70% width) + Left Text Panel + Diagonal Parallax Transition
// ==========================================
function renderPinLockedStoryGallery() {
  const container = document.getElementById('marquee-gallery-container');
  if (!container) return;

  container.innerHTML = `
    <div class="story-pinned-viewport">
      <div class="story-stage" id="story-stage">
        ${GROUP_PHOTOS_DATA.map((photo, i) => `
          <div class="story-item-slide ${i === 0 ? 'active' : ''}" data-story-index="${i}">
            
            <!-- Left Text Information Panel -->
            <div class="story-text-panel">
              <span class="story-tag-badge">${photo.tag} · ${photo.date}</span>
              <h3 class="story-event-title">${photo.title}</h3>
              <p class="story-event-desc">${photo.description}</p>
            </div>

            <!-- Single Centered Image Box (~65-70% width) -->
            <div class="story-image-box">
              <div class="hud-corner-bracket tl"></div>
              <div class="hud-corner-bracket tr"></div>
              <div class="hud-corner-bracket bl"></div>
              <div class="hud-corner-bracket br"></div>

              <img src="${photo.src}" alt="${photo.title}" class="story-photo-img" onerror="this.onerror=null; this.src='assets/group_photo.jpg'">
              <div class="story-img-overlay"></div>
            </div>

          </div>
        `).join('')}
      </div>

      <!-- Story Gallery Counter -->
      <div class="story-gallery-counter">
        <span id="story-current-num">01</span> / <span>10</span>
      </div>
    </div>
  `;
}

// Update diagonal parallax positions for photo stories
function updateStoryGalleryPositions(progressIndex) {
  const slides = document.querySelectorAll('.story-item-slide');
  const counterEl = document.getElementById('story-current-num');
  if (!slides.length) return;

  const activeInt = Math.min(9, Math.max(0, Math.round(progressIndex)));
  if (counterEl) {
    counterEl.innerText = (activeInt + 1).toString().padStart(2, '0');
  }

  slides.forEach((slide, i) => {
    const diff = i - progressIndex; // fractional difference
    const absDiff = Math.abs(diff);

    const textPanel = slide.querySelector('.story-text-panel');
    const imageBox = slide.querySelector('.story-image-box');

    if (absDiff <= 1.2) {
      slide.style.display = 'flex';
      slide.style.opacity = Math.max(0, 1 - absDiff * 0.8).toFixed(3);
      slide.style.zIndex = Math.round(100 - absDiff * 50);

      // Diagonal Parallax Motion
      const transX = diff * 180;
      const transY = diff * 140;
      const rotate = diff * 8;
      const scale = Math.max(0.78, 1 - absDiff * 0.2);

      if (imageBox) {
        imageBox.style.transform = `translate3d(${transX}px, ${transY}px, 0) rotate(${rotate}deg) scale(${scale})`;
      }

      if (textPanel) {
        textPanel.style.transform = `translate3d(0, ${diff * 50}px, 0)`;
        textPanel.style.opacity = Math.max(0, 1 - absDiff * 1.5).toFixed(3);
      }
    } else {
      slide.style.display = 'none';
      slide.style.opacity = '0';
    }
  });
}

// ==========================================
// 5. GSAP SCROLLTRIGGER SECTION PINNING ENGINE
// ==========================================
function initGSAPScrollPinning() {
  if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') return;

  gsap.registerPlugin(ScrollTrigger);

  // 1. PIN-LOCKED TEAM SPOTLIGHT CAROUSEL
  const spotlightSection = document.getElementById('featured-carousel-section');
  if (spotlightSection) {
    ScrollTrigger.create({
      trigger: spotlightSection,
      pin: true,
      start: 'top top',
      end: '+=3000', // Scroll distance to step through all 15 cards
      scrub: 0.8,
      onUpdate: (self) => {
        const progressIndex = self.progress * (AGENTS_DATA.length - 1); // 0 to 14
        updateSpotlightPositions(progressIndex);
      }
    });
    // Initial position render
    updateSpotlightPositions(0);
  }

  // 2. PIN-LOCKED ANONYMOUS DIRECTORY DIAGONAL STORY GALLERY
  const storySection = document.getElementById('group-photo-section');
  if (storySection) {
    ScrollTrigger.create({
      trigger: storySection,
      pin: true,
      start: 'top top',
      end: '+=2500', // Scroll distance to step through all 10 stories
      scrub: 0.8,
      onUpdate: (self) => {
        const progressIndex = self.progress * (GROUP_PHOTOS_DATA.length - 1); // 0 to 9
        updateStoryGalleryPositions(progressIndex);
      }
    });
    // Initial position render
    updateStoryGalleryPositions(0);
  }
}

// ==========================================
// 6. TACTICAL CUSTOM CURSOR ENGINE
// ==========================================
function initCustomCursor() {
  const dot = document.getElementById('cyber-cursor-dot');
  const ring = document.getElementById('cyber-cursor-ring');
  if (!dot || !ring) return;

  let mouseX = window.innerWidth / 2;
  let mouseY = window.innerHeight / 2;
  let ringX = mouseX;
  let ringY = mouseY;

  document.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    dot.style.opacity = '1';
    ring.style.opacity = '1';
    dot.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0)`;
  });

  function renderCursor() {
    ringX += (mouseX - ringX) * 0.18;
    ringY += (mouseY - ringY) * 0.18;
    ring.style.transform = `translate3d(${ringX}px, ${ringY}px, 0)`;
    requestAnimationFrame(renderCursor);
  }
  renderCursor();

  const addHover = () => document.body.classList.add('cursor-hover');
  const removeHover = () => document.body.classList.remove('cursor-hover');

  document.body.addEventListener('mouseover', (e) => {
    if (e.target.closest('a, button, input, .spotlight-card-item, .story-image-box, .nav-pill-btn')) {
      addHover();
    }
  });

  document.body.addEventListener('mouseout', (e) => {
    if (e.target.closest('a, button, input, .spotlight-card-item, .story-image-box, .nav-pill-btn')) {
      removeHover();
    }
  });

  document.addEventListener('mousedown', () => document.body.classList.add('cursor-active'));
  document.addEventListener('mouseup', () => document.body.classList.remove('cursor-active'));
}

// ==========================================
// 7. BACKGROUND PARALLAX
// ==========================================
function initBackgroundParallax() {
  const bg = document.querySelector('.background-layer'); // Change this selector

  if (!bg) return;

  let mouseX = 0;
  let mouseY = 0;

  let currentX = 0;
  let currentY = 0;

  document.addEventListener("mousemove", (e) => {
    mouseX = (e.clientX / window.innerWidth - 0.5) * 20;
    mouseY = (e.clientY / window.innerHeight - 0.5) * 20;
  });

  function animate() {
    currentX += (mouseX - currentX) * 0.08;
    currentY += (mouseY - currentY) * 0.08;

    bg.style.transform = `translate3d(${currentX}px, ${currentY}px, 0)`;

    requestAnimationFrame(animate);
  }

  animate();
}

// ==========================================
// 7. AMBIENT SPACE CANVAS
// ==========================================
function initAmbientCanvas() {
  const canvas = document.getElementById('ambient-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  let width = canvas.width = window.innerWidth;
  let height = canvas.height = window.innerHeight;

  window.addEventListener('resize', () => {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
  });

  const particles = Array.from({ length: 65 }, () => ({
    x: Math.random() * width,
    y: Math.random() * height,
    radius: Math.random() * 1.5 + 0.5,
    alpha: Math.random() * 0.5 + 0.2,
    vx: (Math.random() - 0.5) * 0.3,
    vy: (Math.random() - 0.5) * 0.3
  }));

  function draw() {
    ctx.clearRect(0, 0, width, height);

    particles.forEach(p => {
      p.x += p.vx;
      p.y += p.vy;

      if (p.x < 0) p.x = width;
      if (p.x > width) p.x = 0;
      if (p.y < 0) p.y = height;
      if (p.y > height) p.y = 0;

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(96, 165, 250, ${p.alpha})`;
      ctx.fill();
    });

    requestAnimationFrame(draw);
  }
  draw();
}

// ==========================================
// 8. CREATIVE DOSSIER MODAL
// ==========================================
function openDossier(agentId) {
  const modal = document.getElementById('dossier-modal');
  const modalBody = document.getElementById('dossier-modal-body');
  if (!modal || !modalBody) return;

  const agent = AGENTS_DATA.find(a => a.id === agentId);
  if (!agent) return;

  modalBody.innerHTML = `
    <div class="dossier-creative-header">
      <div class="dossier-avatar-wrap">
        <img src="${agent.photo}" alt="${agent.name}" class="dossier-avatar-img" onerror="this.onerror=null; this.src='${agent.fallbackSvg}'">
      </div>

      <div class="dossier-meta-creative">
        <div class="dossier-top-tags">
          <span class="tag-id">${agent.id}</span>
          <span class="tag-clearance">${agent.clearance}</span>
          <span class="tag-status">${agent.status}</span>
        </div>
        <h2 class="dossier-agent-title">${agent.name} <span class="callsign">"${agent.callsign}"</span></h2>
        <div class="dossier-role-pill">${agent.role}</div>
      </div>
    </div>

    <div class="dossier-bio-card">
      <div class="bio-label">// EXECUTIVE SUMMARY</div>
      <p class="bio-text">${agent.bio}</p>
    </div>

    <div class="dossier-matrix-wrap">
      <div class="matrix-title">// TECHNICAL PROFICIENCY MATRIX</div>
      
      <div class="matrix-grid">
        <div class="matrix-item">
          <div class="matrix-head">
            <span class="name">CYBER SECURITY</span>
            <span class="val">${agent.stats.cyberSecurity}%</span>
          </div>
          <div class="matrix-bar-track">
            <div class="matrix-bar-fill" style="width: ${agent.stats.cyberSecurity}%;"></div>
          </div>
        </div>

        <div class="matrix-item">
          <div class="matrix-head">
            <span class="name">NETWORKING</span>
            <span class="val">${agent.stats.networking}%</span>
          </div>
          <div class="matrix-bar-track">
            <div class="matrix-bar-fill" style="width: ${agent.stats.networking}%;"></div>
          </div>
        </div>

        <div class="matrix-item">
          <div class="matrix-head">
            <span class="name">CRYPTOGRAPHY</span>
            <span class="val">${agent.stats.cryptography}%</span>
          </div>
          <div class="matrix-bar-track">
            <div class="matrix-bar-fill" style="width: ${agent.stats.cryptography}%;"></div>
          </div>
        </div>

        <div class="matrix-item">
          <div class="matrix-head">
            <span class="name">DIGITAL FORENSICS</span>
            <span class="val">${agent.stats.digitalForensics}%</span>
          </div>
          <div class="matrix-bar-track">
            <div class="matrix-bar-fill" style="width: ${agent.stats.digitalForensics}%;"></div>
          </div>
        </div>
      </div>
    </div>

    <div class="dossier-skills-wrap">
      <div class="skills-title">// SPECIALIZATION BADGES</div>
      <div class="skills-pills-row">
        ${agent.skills.map(s => `<span class="dossier-skill-tag">${s}</span>`).join('')}
      </div>
    </div>

    <div class="dossier-action-bar">
      <button class="btn-dossier" onclick="closeDossier()">[ CLOSE DOSSIER ]</button>
    </div>
  `;

  modal.classList.remove('hidden');
  modal.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
}

function closeDossier() {
  const modal = document.getElementById('dossier-modal');
  if (!modal) return;
  modal.classList.add('hidden');
  modal.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
}

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeDossier();
});

// ==========================================
// 9. TERMINAL ENGINE
// ==========================================
function initTerminalEngine() {
  const toggleBtn = document.getElementById('terminal-toggle-btn');
  const termPanel = document.getElementById('glass-terminal-panel');
  const termClose = document.getElementById('term-close');
  const termInput = document.getElementById('terminal-input');
  const termOutput = document.getElementById('terminal-output');

  if (!toggleBtn || !termPanel) return;

  toggleBtn.addEventListener('click', () => {
    termPanel.classList.toggle('hidden');
    if (!termPanel.classList.contains('hidden') && termInput) {
      termInput.focus();
    }
  });

  if (termClose) {
    termClose.addEventListener('click', () => termPanel.classList.add('hidden'));
  }

  if (termInput && termOutput) {
    termInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        const cmd = termInput.value.trim();
        termInput.value = '';
        if (cmd) processCommand(cmd, termOutput);
      }
    });
  }
}

function processCommand(cmd, output) {
  const lower = cmd.toLowerCase();

  const cmdLine = document.createElement('div');
  cmdLine.className = 'sys-msg';
  cmdLine.innerHTML = `<span class="prompt-symbol">agent_cli$&nbsp;</span>${cmd}`;
  output.appendChild(cmdLine);

  const resLine = document.createElement('div');
  resLine.className = 'sys-msg';

  if (lower === 'help') {
    resLine.innerHTML = `Available commands:<br>
    - <span class="highlight">agents</span> : List all 15 active members<br>
    - <span class="highlight">agent &lt;callsign&gt;</span> : View agent specs (e.g. 'agent vex')<br>
    - <span class="highlight">clear</span> : Clear terminal output<br>
    - <span class="highlight">matrix</span> : Run live network diagnostic`;
  } else if (lower === 'agents') {
    resLine.innerHTML = AGENTS_DATA.map(a => `<span class="highlight">${a.id}</span> [${a.callsign}] — ${a.name} (${a.role})`).join('<br>');
  } else if (lower.startsWith('agent ')) {
    const callsign = lower.split(' ')[1];
    const found = AGENTS_DATA.find(a => a.callsign.toLowerCase() === callsign || a.id.toLowerCase() === callsign);
    if (found) {
      resLine.innerHTML = `<span class="highlight">${found.id} // ${found.name} (${found.callsign})</span><br>Role: ${found.role}<br>Status: ${found.status}<br>Clearance: ${found.clearance}`;
    } else {
      resLine.innerHTML = `[ ERROR: Agent '${callsign}' not found in database ]`;
    }
  } else if (lower === 'clear') {
    output.innerHTML = '';
    return;
  } else if (lower === 'matrix') {
    resLine.innerHTML = `<span class="highlight">[ SYSTEM NOMINAL ]</span> 15/15 Nodes Active. Zero intrusions detected.`;
  } else {
    resLine.innerHTML = `Command not recognized: '${cmd}'. Type <span class="highlight">help</span> for commands.`;
  }

  output.appendChild(resLine);
  output.parentElement.scrollTop = output.parentElement.scrollHeight;
}
