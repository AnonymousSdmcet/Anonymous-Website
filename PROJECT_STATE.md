# Project State — Anonymous SDMCET Website

**Last Updated:** 2026-12-18  
**Branch:** `homepage`  
**Workspace:** `D:\IMPORTANT\ANONYMOUS\WEBSITE`

---

## 1. Site Architecture & Pages

All pages share the matte-black `#050608` void, transparent content containers, subtle fractal noise overlay (`body::before`), volumetric fog (`#volumetric-fog`), Web Audio micro-interactions (`js/sound-fx.js`), and optical warp page transitions (`js/page-transition.js`).

| Route | Files | Description |
| :--- | :--- | :--- |
| **Home** | `index.html`, `style.css`, `app.js` | Skating-dino & horizon-warp intro, cipher title reveal (`ANONYMOUS`), 440vh GSAP/ScrollTrigger kinetic aperture story across 4 acts (`#identity`, `#directive`, `#capabilities`, `#handshake`), track briefing drawer (`#room-overlay`), interactive terminal (`#cyber-terminal`), and curtain footer (`#site-footer`). |
| **Events** | `events.html`, `events.css`, `events.js` | 3D perspective depth corridor showcasing 7 club workshops, CTFs, and drills (`Boot2Kali 3.0`, `Dhavalagiri CTF`, `TraceZero OSINT`, `Packet Storm`, `Break the Stack`, `CipherCraft`, `Inaugural`) with scroll/drag/keyboard navigation, timeline scrubber, procedural canvas artwork, and starfield Z-depth impulses (`nudgeDepth`). |
| **Team** | `agents.html`, `agents.css`, `agents.js` | 12-member roster in a 3D curved carousel with pointer tilt, quick-jump scrub dots, slide-over member profile drawer (`#dossier-drawer`), and `Photos/` portraits. |
| **About** | `about.html`, `about.css`, `about.js` | Interactive obsidian-glass **Desktop Workspace** floating over `#space-canvas`: 36px top menu bar (`#desktop-menubar`) with live active-window breadcrumb & IST clock, top-right typographic desk stamp, 6 draggable/grid icons (`README.md`, `Tracks`, `Our Story.md`, `Saturday Labs.txt`, `Photos`, `Facts.json`), multi-window drag/resize/stacking manager, right-click context menu, Spotlight launcher (`⌘K`/`Ctrl+K`), floating bottom dock, and `<768px` 3-column touch grid + full-width glass sheets. |
| **Contact** | `contact.html`, `contact.css`, `contact.js` | 3-chapter open-scroll layout (`#chapter-hero`, `#chapter-channels`, `#chapter-horizon`) with unified 3D starfield + procedural monochrome obsidian globe (`initUnifiedSpaceAndGlobe`), Dharwad beacon (`15.4589° N, 75.0078° E`), great-circle arcs, frosted bento grid, one-click clipboard copy, and live IST clock. |

---

## 2. Shared Engine & Vendored Dependencies

- **3D Starfield Engine (`js/space-bg.js`)**:
  - Uses local `vendor/three.min.js` (`window.THREE`, Three.js r170) with dynamic module fallback (`vendor/three.module.min.js` / CDN) on `http(s)://` and a 2D Canvas 3D-projected starfield fallback (`initCanvas2DFallback`) if WebGL is unavailable.
  - Exposes `window.initSpaceBackground` and `window.__anonSpaceBg` (`{ destroy, triggerWarpBurst, nudgeDepth }`).
  - Renders 450 evenly distributed stars across 3 optical depth strata (`Z_MIN = -160.0` to `Z_MAX = 18.0`) over `#050608`, with `webglcontextlost`/`webglcontextrestored` and `visualViewport` resize handling.
- **Contact Globe + Starfield (`contact.js`)**:
  - Reads `window.THREE` from `vendor/three.min.js` first (avoiding `file://` CORS blocks), with `vendor/three.module.min.js` / CDN fallback.
  - Renders 380 evenly distributed stars alongside the procedural continent-masked obsidian globe, atmosphere halo, graticule, orbital satellite, Dharwad beacon, and 4 great-circle arcs.
- **Page Transitions (`js/page-transition.js`)**:
  - Maps route rank across `index` (0), `events` (1), `agents` (2), `about` (3), and `contact` (4), syncing foreground scale/opacity warp with `window.__anonSpaceBg.triggerWarpBurst`.
  - Guards `prefetchRouteBundle` on `file:` protocol to avoid scheme errors during local file viewing.
- **Vendored Libraries (`vendor/`)**:
  - `vendor/gsap.min.js`
  - `vendor/ScrollTrigger.min.js`
  - `vendor/three.min.js` (classic global `window.THREE` build for both `file://` and `http://`)
  - `vendor/three.module.min.js` (ES module build of Three.js r170)

---

## 3. Navigation & Design Rules

- Primary site navigation links across pages: **Home** (`index.html`), **Events** (`events.html`), **Team** (`agents.html`), **About** (`about.html`), and **Contact** (`contact.html`).
- Global rule (`AGENTS.md` / `GEMINI.md`): Keep `html` at `#050608`, `body`/`main`/`section` transparent, and preserve `#space-canvas` at `z-index: 0` without competing starfields or opaque full-page covers.
- Visual direction: Obsidian matte-black `#050608`, frosted glass panels, electric blue `#3b82f6`/`#60a5fa` accents, warm amber `#fbbf24` note highlight for `Saturday Labs.txt`, zero Matrix green clichés, and zero `"//"` sci-fi slashes in copy.

---

## 4. Verification Snapshot (2026-12-18)

- **Headless Chrome (`file://` & `http://`)**:
  - `index.html`, `events.html`, `agents.html`, `contact.html`, and `about.html` initialized `window.THREE` and `window.__anonSpaceBg` cleanly (`glErr: 0`, `TOTAL_ERRORS: 0`).
  - `about.html` verified at `1280x800` (`openWins: ["readme", "labs"]`, live IST clock, `Next Session · Saturday, 19 Dec 2026`, Spotlight filtering, `Tracks`, `Facts.json`, `Photos`) and `390x844` mobile (3-column touch grid and full-width responsive glass sheets).
- **Accessibility & UI Polish**:
  - Updated `--text-muted` (`#8b9bb4`), `.menubar-search-btn kbd` (`var(--text-secondary)`), and `#spotlight-input::placeholder` (`var(--text-secondary)`) in `about.css` for WCAG AA contrast.
  - Replaced `.readme-pillar` left-border side-tab with a full subtle border (`1px solid rgba(255, 255, 255, 0.08)`) in `about.css`.
