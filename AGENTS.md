# Project Rules — Anonymous SDMCET Website

## Global 3D Space Background & Styling
Every newly created HTML page or template in this repository MUST inherit the global matte-black `#050608` 3D Three.js space background:
1. Load the global stylesheet (`style.css`) or a page stylesheet that sets `html { background-color: #050608; }`, `body { background-color: transparent; }`, and keeps `main`, `section`, and page wrappers transparent so `#space-canvas` (`z-index: 0`) is never covered by `body`.
2. Include `<canvas id="space-canvas" aria-hidden="true"></canvas>` in `<body>` (or rely on `js/space-bg.js` auto-injection) and load:
   ```html
   <script type="module" src="js/space-bg.js"></script>
   ```
3. Do NOT add competing static starfield canvases, cursor reticle overlays, or opaque `#000`/`#0a0a0a` backgrounds on `main`, `section`, or full-page wrappers that obscure `#space-canvas`.
