# ANONYMOUS HQ — Comprehensive Site Specification & System Prompt

Use this prompt to understand, reproduce, audit, or extend the entire **ANONYMOUS — Cyber Club HQ** web experience (Cybersecurity Club of SDMCET).

---

## Master Prompt

Build a complete, zero-dependency, vanilla **HTML5 / CSS3 / ES6+ JavaScript** web application for **ANONYMOUS — Cyber Club HQ** (the Cybersecurity Club of SDMCET; footer tagline: `"Cybersecurity Club — Defending the Digital Frontier"`). Avoid frameworks, bundlers, or build steps; serve static files directly. External runtime dependencies are strictly limited to:
- **Google Fonts**: `Plus Jakarta Sans` (300, 400, 500, 700), `Share Tech Mono`, and `Cormorant Garamond` (300, 400, italic 300).
- **GSAP `3.12.5` + `ScrollTrigger 3.12.5`** (CDN, loaded on the homepage).
- **YouTube IFrame Player API** (`https://www.youtube.com/iframe_api`), dynamically injected on demand by terminal Easter-egg commands.
- **External Contact Portal**: `https://anonymous-contact-page.vercel.app`.

---

### 1. Site File Architecture
Organize the codebase into the following static files:
- `index.html`, `style.css`, `app.js` — Primary HQ landing experience, 5-phase cinematic boot sequence, ambient network canvas, `THE ARCHIVE` interactive spatial museum, sticky parallax footer, Web Audio synthesizers, and `ANONYMOUS_OS v2.0` glassmorphism terminal.
- `agents.html`, `agents.css`, `agents.js` — Full-viewport interactive 15-member hierarchy constellation map with chain tracing and a non-blocking floating side dossier card.
- `loader.html`, `loading_animation.html` — Standalone CSS-masked `logo.png` metallic shine loader prototypes (kept independent and not wired into `index.html`).
- `logo.png` — Primary eagle/Anonymous emblem used in navbar, dormant ring loader, footer, and loader prototypes.
- `design_language.md`, `propmt.txt` — Reference design system guidelines and original opening-viewport narrative brief.

---

### 2. Visual Language, Tokens & Atmospheric Layers
- **Core Aesthetic**: *Swiss Editorial / Cinematic Cyber Minimalist Dark Mode*. Deep matte black canvases with selective electric-blue lighting, high-contrast editorial typography, and HUD monospaced telemetry. Avoid green "Matrix code rain" tropes on the main HUD (phosphor green is reserved strictly for the 1988 Morris Worm exhibit and terminal system messages).
- **CSS Custom Properties (`:root`)**:
  - Surfaces: `--bg-primary: #000000`, `--bg-secondary: #050505`
  - Text (`style.css`): `--text-primary: #f8fafc`, `--text-secondary: #64748b`, `--text-muted: #334155`
  - Text (`agents.css`): `--text-primary: #f8fafc`, `--text-secondary: #94a3b8`, `--text-muted: #475569`
  - Primary Accent: `--accent-color: #3b82f6`, `--accent-rgba: rgba(59, 130, 246, 0.4)`, `--accent-faint: rgba(59, 130, 246, 0.08)`
  - Agent Role Tokens (`agents.css`): `--role-lead: #f43f5e`, `--role-ops: #3b82f6`, `--role-recruit: #06b6d4`
  - Font Stacks: `--font-ui: 'Plus Jakarta Sans', sans-serif`, `--font-mono: 'Share Tech Mono', monospace`, `--font-editorial: 'Cormorant Garamond', serif`
- **Motion Curves**:
  - Primary cinematic deceleration: `cubic-bezier(0.16, 1, 0.3, 1)`
  - Elastic overshoot lift (footer): `cubic-bezier(0.34, 1.56, 0.64, 1)`
- **Persistent Overlays (Both Main Pages)**:
  - **Fractal Noise Grain (`body::before`)**: Fixed `100%` SVG `<feTurbulence>` overlay (`opacity: 0.02`, `z-index: 9999`, `pointer-events: none`).
  - **Volumetric Nebula Fog (`#volumetric-fog`)**: Fixed `200% × 200%` layered radial gradients (blue, violet, cyan) blurred `80px`, `mix-blend-mode: screen`, `opacity: 0.15`, drifting via `@keyframes nebula-drift` (`40s linear infinite alternate`).

---

### 3. Tactical Cyber Custom Cursor (`index.html` & `agents.html`)
Enabled on `@media (hover: hover) and (pointer: fine)` (`* { cursor: none !important; }`) and completely disabled below `640px`.
- **Two Fixed Layers (`z-index: 999999`, `pointer-events: none`)**:
  1. `#cyber-cursor-dot` (`.dot-visual`): `5px × 9px` rounded-1px `#60a5fa` block snapping instantly to `(clientX, clientY)`.
  2. `#cyber-cursor-ring`: `32px × 32px` container holding four 5px corner L-brackets (`.reticle-bracket.tl/.tr/.bl/.br`) that smoothly track via `0.15` lerp per frame.
- **Cursor States (via `body` classes)**:
  - `.cursor-hover`: Ring expands to `44px × 44px`, brackets rotate `90deg` and brighten to `#3b82f6` (`1.5px` border), center dot scales `1.4×` white. Observed dynamically on `index.html` with `MutationObserver` across `a, button, input, select, textarea, label, [role="button"], .nav-node, .spatial-exhibit, .nav-pill-btn`.
  - `.cursor-active` (`mousedown`): Ring brackets shrink `0.8×` and rotate `45deg`; dot shrinks `0.6×`.
  - `.cursor-tension` *(Archive hover build-up)*: Ring contracts to `28px`, brackets spin (`0.5s linear infinite`) pulsing red/amber while center dot jitter-shakes.
  - `.cursor-freakout` *(Archive active virus takeover)*: Ring `36px`, brackets enlarge to `8px × 8px` in `#f43f5e`, clamp inward (`±2px`), snap through 4-step rotations (`0.25s steps(4) infinite`), and dot flickers rapidly across `#ef4444`, `#ffffff`, `#00ff66`, and `#f59e0b`.
  - On `index.html`, cursor elements fade out after `3000ms` of idle mouse or on `mouseleave`.

---

### 4. Homepage (`index.html`, `style.css`, `app.js`)

#### A. Full-Width Frosted Top Navbar (`#main-nav.tiger-nav`)
- Initially `.hidden` (`opacity: 0`, `translateY(-10px)`), revealed smoothly in Phase 4.
- Edge-to-edge fixed header (`min-height: 60px`, `background: rgba(4, 5, 8, 0.92)`, `backdrop-filter: blur(20px)`, `border-bottom: 1.5px dotted rgba(59, 130, 246, 0.35)`).
- **Left Pill Cluster**:
  - `AGENTS` (`href="agents.html"`, `data-nav-index="0"`)
  - `EVENTS` (`href="#events"`, `data-nav-index="1"`)
  - `ABOUT` (`href="#about"`, `data-nav-index="2"`)
  - Clicking `#events` or `#about` invokes `changeSwipeTab()` to transition `.main-title` text; hovering/clicking pills emits subtle Web Audio tones.
- **Dead-Centered Brand Emblem (`.nav-center-brand`)**:
  - `logo.png` (`26px` tall), `ANONYMOUS` mono wordmark, and `#badge-boot2kali` (`BOOT2KALI` emerald pulsing pill badge, hidden unless `localStorage.getItem('badge_boot2kali') === 'true'`).
- **Right Pill Cluster**:
  - `CONTACT US` (`href="https://anonymous-contact-page.vercel.app"`, blue-tinted `.nav-pill-btn--join`)
  - `#audio-toggle` featuring a 4-bar `.audio-wave` visualizer (`.audio-active` animates staggered `bounce-wave`) and `#audio-label` (`SOUND: ON` / `SOUND: OFF`).

#### B. 5-Phase Cinematic Boot Sequence & Hero Viewport (`100vh`)
Controlled by `state.phase` (`1 → 5`):
1. **Phase 1 — Dormant (`#dormant-screen`)**: Pure `#000000` full-screen overlay centered around a `160px × 160px` `.loader-wrap`. `logo.png` (`72px × 72px`) fades upward (`0.8s` after `0.1s` delay) inside an SVG track ring (`r="72"`, circumference `≈452.4`) whose `#3b82f6` stroke draws clockwise from `-90deg` over `2.2s` (`0.3s` delay). Automatically triggers boot at `2600ms` from viewport center, or immediately on early user `click` from `(e.clientX, e.clientY)`.
2. **Phase 2 — Ignition (`startHackerBootSequence`)**: Adds `.fade-out` to `#dormant-screen` (`1.8s`), initializes Web Audio, plays a `200Hz` click + `80Hz → 520Hz` sine sweep (`2.2s`), spawns an expanding blue ripple, locates the closest of the 7 navigation nodes, and grows an `ignitionLines` vector (`progress += 0.045/frame`) toward it.
3. **Phase 3 — Network Boot (`triggerNetworkBoot` / `updateNetworkBoot`)**: Once the ignition vector reaches the first node, traverse a 14-edge spiderweb graph (`connectionDefs`) outward at `0.025 + Math.random() * 0.015` per frame, waking nodes (`dormant → booting → active`), emitting glowing signal particles, and playing soft randomized chimes (`300–700Hz`).
4. **Phase 4 — Reveal (`triggerRevealSequence`)**: When all 7 nodes are `'active'` and all edges reach `1`, pause `700ms`, play a 5-note arpeggiated A-major-9 Web Audio chord (`220, 277.18, 329.63, 440, 554.37 Hz`), add `.revealed` to `#hud-container`, reveal `#main-nav` and `#terminal-toggle-btn`, spawn a pulse ripple from `COMMAND CENTER`, and enter Phase 5.
5. **Phase 5 — Interactive HUD (`#hud-container`)**:
   - **Hero Title**: Centered `<h1 class="main-title">ANONYMOUS</h1>` (`clamp(1.8rem, 7.5vw, 5rem)`), transitioning `letter-spacing` `0.3em → 0.4em` over `3s` then looping `@keyframes elegant-breathe-title` (`translateY(0 → -8px) scale(1 → 1.02)` over `8s`).
   - **7 Network Nodes (`#network-navigation`)**:
     - `COMMAND CENTER` (`command.html`, `24% top, 50% left`, status `SECURE`)
     - `OPERATIONS` (`operations.html`, `34% top, 15% left`, status `ACTIVE_FEED`)
     - `INTELLIGENCE` (`intelligence.html`, `34% top, 85% left`, status `ENCRYPTED`)
     - `AGENTS` (`agents.html`, `76% top, 12% left`, status `COMM_LINK`)
     - `CYBER LAB` (`cyber-lab.html`, `84% top, 32% left`, status `OFFLINE_TEST`)
     - `FORENSICS` (`forensics.html`, `84% top, 68% left`, status `STANDBY`)
     - `VAULT` (`vault.html`, `76% top, 88% left`, status `RESTRICTED` with `text-glimmer` animation)
   - **Node Interactions**: Hovering plays a dual-oscillator harmonic hover tone (`880/1320Hz → 1200/1800Hz`, throttled `150ms`) and scales `.node-ring` `1.4×` with electric blue glow. Clicking any node calls `e.preventDefault()`, sets `state.activeRoom`, zooms the canvas camera (`scale = 1.8`, damped `0.06` lerp) onto that node, applies `.nav-clicked-transition` (`opacity: 0; scale(1.08)`) to `#hud-container`, and after `450ms` slides in `#room-overlay` (a `450px` right-hand drawer injected by JS displaying sector tag, title, subtitle, editorial description, and a mock status terminal). Press `Escape` or `EXIT DECK [ESC]` to zoom back out.
   - **Mobile Swipe Navigation**: Horizontal touch swipes (`>50px`) in Phase 4+ cycle `swipeTabs` (`AGENTS`, `EVENTS`, `ABOUT`, `ANONYMOUS`, `CONTACT US`) and update `.main-title` and active navbar pill state.

#### C. Background Space Canvas (`#ambient-canvas`)
A continuous `requestAnimationFrame(tick)` loop clearing with `rgba(2, 3, 5, 0.96)` and rendering under camera transforms (`state.zoom`):
1. **Architectural Grid (`drawGrid`)**: `80px` grid (`rgba(59, 130, 246, 0.025)`) combining autonomous diagonal time drift and `0.03×` damped cursor parallax.
2. **Data Streams (`drawDataStreams`)**: Occasional orthogonal linear-gradient streaks spawned every `3000ms` (`40%` chance in Phase 4+).
3. **Depth Particles (`drawParticles`)**: 70 drifting white stars with depth-weighted cursor parallax (`0.05 * depth`) and edge wrapping.
4. **Network Lines & Signal Packets (`drawNetworkLines`)**: 14 spiderweb connections plus glowing data particles fired every `2200ms` in Phase 5.
5. **Interactive Ripples (`drawRipples`)**: Expanding blue rings from clicks and active cursor motion (`6%` chance per `mousemove` when moving `>2px` in Phase 5).
6. **Active Node Pulses & DOM Sync (`drawNodes`)**: Expanding ring pulses around active canvas nodes and frame-by-frame `left`/`top` synchronization of the 7 DOM `.nav-node` elements.

#### D. Scroll Section: `THE ARCHIVE` — Cybersecurity Spatial Museum (`#archive-hallway`)
Unboxed, alternating left/right spatial timeline powered by GSAP `ScrollTrigger`:
- **Floating Year Badge (`#archive-year-badge`)**: Fixed top-right frosted badge (`THE ARCHIVE // YEAR: 1988`) visible while `#archive-hallway` spans `top 60%` to `bottom 20%`, updating dynamically to each active exhibit's year.
- **Matrix Scramble Title**: Hovering `.archive-title` (`THE ARCHIVE`) runs a `30ms` random character reveal (`ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789@#$%&*`).
- **6 Spatial Exhibits** (revealing from `blur(8px)`, `translateY(60px)`, `rotateX(-5deg)` when crossing `top 75%`):
  1. **1988 — MORRIS WORM (`morris`)**: Green phosphor CRT circular lens displaying `fingerd` buffer-overflow memory traces (`6,000 MACHINES // 10% OF INTERNET // FIRST CONVICTION`).
  2. **2000 — ILOVEYOU (`iloveyou`)**: Crimson envelope SVG scaling up while scattering three `LOVE-LETTER-FOR-YOU.TXT.vbs` fragments (`50,000,000 INFECTED // $10B DAMAGES // 10% GLOBAL PCS`).
  3. **2010 — STUXNET (`stuxnet`)**: Dual-needle SCADA gauge snapping needles into redline while toggling `STATUS: NOMINAL` to `OVERHEAT OVERCLOCK` (`1,000 CENTRIFUGES // 4 ZERO-DAYS // FIRST CYBER WEAPON`).
  4. **2016 — MIRAI BOTNET (`mirai`)**: 12 nodes igniting electric blue and expanding outward (`600,000 IOT NODES // 1.2 TBS DDOS // DYN US EAST SHUTDOWN`).
  5. **2017 — WANNACRY (`wannacry`)**: Rotating wireframe globe SVG with 4 crimson bloom dots expanding from `r=4` to `r=8` (`200,000+ MACHINES // 150 COUNTRIES // 4 DAYS // ETERNALBLUE`).
  6. **2020 — SOLARWINDS (SUNBURST) (`solarwinds`)**: Four-node pipeline (`SOURCE — SUNBURST — BUILD — TARGETS`) glowing blue on hover (`18,000 ORGANIZATIONS // 9 MONTH SILENCE // GOVT INTEL`).
- **Museum Musical Sequencer & Sustained-Hover Virus Takeover**:
  - Entering `#archive-hallway` starts a `110 BPM` 8th-note (`272ms`) procedural Web Audio sequencer (`Am → F → Dm → Esus4/E`) combining sawtooth cello plucks, quarter-note sine taiko kicks (`130Hz → 42Hz`), and detuned soaring strings.
  - Entering an exhibit's `.exhibit-spatial-visual` applies `0.08×` magnetic translation, opens cello lowpass filter (`500Hz → 1100Hz`), switches cursor to `.cursor-tension`, and plays an exhibit chime.
  - After **`700ms` desktop hover** (or **`500ms` touch hold**), full virus takeover triggers:
    - Applies `body.infect-<type>` (`#archive-hallway::after` overlays CRT scanlines, crimson tint, 45° red stripes, blue aura, dark vignette, or cyan glow) and switches cursor to `.cursor-freakout`.
    - Plays sub-bass drop + sawtooth riser, starts a continuous `115Hz` FM-tremolo gated industrial siren (`15Hz` tremolo, `2.2Hz` gate), plus continuous attack-specific Web Audio layers (slithering sweeps, crystalline chimes, `52/54Hz` centrifuge motor hum, DDoS pings, `G#1/D#2` drone, or high-frequency uplink sweeps).
    - Activates full-screen fixed `#archive-effect-canvas` (`z-index: 15`) rendering real-time animations: 14 slithering green code-labeled worms (`morris`), 40 falling `♥` / `.vbs` drops (`iloveyou`), cursor-centered rotor ring & sparks (`stuxnet`), 16 screen-edge-to-cursor blue DDoS lasers (`mirai`), cursor-centered crimson shockwave rings (`wannacry`), or horizontal cyan `SUNBURST_BACKDOOR_PAYLOAD` streams (`solarwinds`). Leaving restores state cleanly.

#### E. Sticky Parallax Footer (`#site-footer`)
- Sits `position: sticky; bottom: 0; z-index: 1` behind `#archive-hallway` (`z-index: 2`), divided by a centered glowing blue `.footer-separator` hairline (`1px`).
- Scroll listener counter-shifts `.footer-inner` upward (`(1 - progress) * 35px`), while an `IntersectionObserver` triggers staggered 3D elastic arrivals (`.footer-lift` with `data-lift-delay` `0–480ms`, `rotateX(12deg → 0deg)` overshoot bounce + `600ms` `.lift-pulse` drop shadow).
- **Content**: Centered brand block (`logo.png`, `ANONYMOUS`, tagline), 3-column grid (`NAVIGATE`: Command Center, Operations, Intelligence, Agents, Vault; `RESOURCES`: Forensics Lab, CTF Challenges, Blog & Writeups, Contact Us; `CONNECT`: circular SVG icons for Instagram, LinkedIn, GitHub, X/Twitter), and legal row (`© 2025 ANONYMOUS CYBER CLUB · ALL RIGHTS RESERVED · CLEARANCE: OPEN`).

#### F. Glassmorphism Interactive Terminal (`ANONYMOUS_OS v2.0`)
- Opened via bottom-right SVG toggle button (`#terminal-toggle-btn`, revealed in Phase 4) or `Ctrl + \``.
- `400px × 500px` frosted glass panel (`rgba(0, 0, 0, 0.35)`, `blur(16px)`) with CRT scanlines (`::before`), draggable header, and macOS dots: Red resets boot state + clears output + closes; Yellow minimizes; Green toggles `90vw × 90vh` maximize.
- First open plays a 9-step simulated BIOS/Quantum CPU/proxy boot sequence; subsequent input supports `Tab` autocomplete, 50-entry `ArrowUp`/`ArrowDown` history, typewriter printing (`15ms`/char), and synthesized keystroke blips.
- **Supported Commands**:
  - `help`, `clear`, `exit` / `close` / `quit`, `reboot`, `date` / `time`, `echo`, `ls` / `dir` (`index.html  style.css  app.js  secret.txt`)
  - `whoami`: Reads `localStorage.badge_boot2kali` to show `GUEST_AGENT_007` at Level 1 (`RESTRICTED`) or Level 2 (`VERIFIED ATTENDEE` with `[BOOT2KALI_ATTENDEE]`).
  - `boot2kali`: Stores `badge_boot2kali = 'true'` in `localStorage` and reveals `#badge-boot2kali` in the navbar.
  - `ping [host]`: Measures 4 `fetch(..., { mode: 'no-cors' })` round-trips (or simulated 1–5ms for `localhost`/`127.0.0.1`) with packet loss and min/max/avg statistics.
  - `decrypt`: 20-step hash-scrambling animation resolving to `[DECRYPTED: THE_CAKE_IS_A_LIE]`.
  - `hack [target]`: Animated 20-char ASCII progress bar (`Access Granted`); passing `anonymous` opens the `SECURITY_BREACH.exe` popup.
  - `nav` / `goto`, `ops` / `operations`, `vault`, `command` / `hq`, `intel` / `intelligence`, `agents`: Redirect to `.html` targets after `500ms`.
  - `audio`: Programmatically clicks `#audio-toggle`.
  - `matrix`: Toggles purple/lavender `body.matrix-mode` overlay (`mix-blend-mode: overlay`).
  - `glitch`: Triggers `2s` `.global-glitch` RGB/skew CSS distortion + `50Hz` sawtooth audio buzz.
  - `nuke` / `destruct`: Flashes crimson `body.nuke-alert` overlay + `100Hz → 800Hz` rising sawtooth siren for `3s` before aborting.
  - `anonymous`, `rickroll`, `curl`: `anonymous` opens draggable `SECURITY_BREACH.exe` YouTube popup (`o5hR2AhYpdQ`, auto-closing on end or `6.5s`); `rickroll` or `curl` matching `ascii.live`/`rick` opens draggable `RICK_ROLLED.mp4` YouTube popup (`Aq5WXmQQooo`); standard `curl` simulates a `200 OK` HTML response.
  - `sudo`, `fbi` / `police`, `hesoyam`: Delayed Santa sudoers rejection, 12-frame red/blue screen strobe, and GTA cheat Easter egg.

---

### 5. Agent Network Page (`agents.html`, `agents.css`, `agents.js`)
- Locked `100vw × 100vh` (`overflow: hidden`) interactive canvas page featuring a matching `.tiger-nav` bar (`AGENTS` active, `EVENTS`/`ABOUT` → `index.html#...`, center logo → `index.html`, right `JOIN US` → `index.html#join`), `#page-header` (`AGENT NETWORK`, `ANONYMOUS CYBER CLUB // OPERATIONAL HIERARCHY WEB`, color-coded legend), bottom `#status-hud` (`CYBER GRID ACTIVE — 15 AGENTS CONNECTED`), and bottom-left `#back-btn` (`BACK TO HQ` → `index.html`).
- **15-Agent Roster & Hierarchy**:
  - **1 Lead (`#f43f5e`, `r=26`)**: `Rajkishori` (4th Yr CSE, Command & Control Division, `reportsTo: null`).
  - **12 Operations (`#3b82f6`, `r=18`, all `reportsTo: 'rajkishori'`)**: Inner ring (`Akshil Patel`, `Chaitanya Bharadwaj`, `Sumedh Ambedkar`, `Praveen`, `Pragati`, `Divyansh`) + Outer ring (`Ananya`, `Satvik Chincholi`, `Shree Kalburgi`, `Sujal`, `Swapnil Ganji`, `Tejashwini Kurkoti`) — all 3rd Yr CSE across Offensive Security, Network Defense, Cryptography, Digital Forensics, Security Awareness, Cloud Security, Web App Security, Systems Security, Security Engineering, Exploit Dev, Threat Intelligence, and IAM.
  - **2 Recruits (`#06b6d4`, `r=14`)**: `Harshit Jadhav` (2nd Yr ECE, `reportsTo: 'akshil'`) and `Karthik` (2nd Yr CSE, `reportsTo: 'chaitanya'`).
- **Constellation Layout & Canvas Rendering (`#network-canvas`)**:
  - Positions Lead at center, inner 6 Operations on an ellipse (`min(0.22W, 220) × min(0.25H, 170)`), outer 6 Operations staggered `30°` on an outer ellipse (`min(0.38W, 420) × min(0.38H, 280)`), and recruits `±90px X, -50px Y` outward from their leads. Executes 20 passes of force relaxation enforcing `MIN_DIST = 125px` (keeping Lead pinned) and viewport bounds clamping.
  - Draws 160 twinkling drifting stars, reporting-chain connections, trailing data packets (`350ms` auto-spawn + 4 fast particles per selected edge on click), staggered `650ms` cubic entry (`100ms` delay each), and gentle sinusoidal floating physics (`0.06` lerp).
  - Each glass-gradient circular node shows a corner status dot, 2-letter initials, full name, and uppercase role badge.
- **Hover Tooltip & Non-Blocking Side Dossier Card**:
  - Hovering displays `#agent-info-panel` (`Name`, `ROLE // BRANCH`, `CLICK TO VIEW DOSSIER`).
  - Clicking/tapping dims unrelated nodes (`dimFactor → 0.15`), highlights the full upward `reportsTo` chain + downward direct reports (or entire network for Lead), and opens `#side-dossier-card` (`280px` wide) docked beside the node (or bottom sheet on `<=640px`).
  - `#side-dossier-card` sets `pointer-events: none` on the wrapper and `pointer-events: auto` on `.side-card-inner` so users can continue clicking nodes behind/around it. Inside, `REPORTS TO` and `COMMANDS` badges act as clickable chain links that immediately focus that agent. `Escape`, empty canvas clicks, or `×` deselects.

---

### 6. Standalone Loader Prototypes (`loader.html`, `loading_animation.html`)
- `loading_animation.html`: Masks `logo.png` in white with a `20s` slow diagonal blue/white gradient `background-position` shine sweep over pure `#000`.
- `loader.html`: GPU-composited `#site-loader` over radial midnight (`#0b1220 → #05070a`) masking `logo.png` in `#1b2330` graphite with an oversized `220% × 220%` `.shine-sweep` moving via `transform: translate(...)` (`4.5s` loop), including `@media (prefers-reduced-motion: reduce)`, `@supports not (mask-image)` fallback, and a `MIN_VISIBLE_MS = 1800` lifecycle script removing `#site-loader` after `load` + `transitionend`.

---

### 7. Responsive Breakpoints & Implementation Notes
- **Responsive Rules**:
  - `<= 900px`: Compact navbar, `#audio-label` hidden, scaled hero typography and `0.9×` nodes.
  - `<= 768px`: Single-column archive exhibits (visual on top, left-aligned text below), 1-column centered footer, narrower `400px`-tall terminal.
  - `<= 640px`: Custom cursor disabled (`cursor: auto`), `.brand-title-text` and inactive `.pill-text` hidden, `32px` mobile navbar logo, `agents.html` side dossier docked to bottom (`bottom: 60px; width: 90%`).
- **Known Existing Quirks / Future Integration Targets** *(preserve or intentionally resolve when extending)*:
  1. Only `index.html` and `agents.html` exist among page routes; `command.html`, `operations.html`, `intelligence.html`, `cyber-lab.html`, `forensics.html`, and `vault.html` (referenced by hero nodes, footer, and terminal redirects) are not yet built on this branch.
  2. In `style.css` lines `1418–1476`, an early `}` at line `1435` exits `@media (max-width: 768px)` prematurely, inadvertently applying `.node-card { display: none !important; }` and `#system-alert-box { display: none; }` globally.
  3. `agents.html` top navbar links to `JOIN US` (`index.html#join`) and omits `#audio-toggle` and the terminal, whereas `index.html` links to `CONTACT US` (`https://anonymous-contact-page.vercel.app`) and does not parse incoming URL hashes (`#events`, `#about`, `#join`) on load.
  4. `app.js` uses three separate `AudioContext` instances (hero, archive, and shadowed local terminal context), so `#audio-toggle` does not mute terminal audio.
  5. Footer `CTF Challenges`, `Blog & Writeups`, and all 4 social icons currently use `href="#"`, and `app.js` contains a duplicate unreachable `case 'sudo'` branch.
