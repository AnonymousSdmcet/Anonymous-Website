# Gemini Project Instructions — Anonymous SDMCET Website

## Required Global Background Inheritance
Every newly created HTML page or template MUST:
1. Load `style.css` (or keep `html` at `background-color: #050608` and `body`, `main`, and `section` containers transparent so `#space-canvas` at `z-index: 0` renders uninterrupted).
2. Include `<script type="module" src="js/space-bg.js"></script>` (and optionally `<canvas id="space-canvas" aria-hidden="true"></canvas>` inside `<body>`, which `js/space-bg.js` also auto-injects if omitted).
3. Avoid adding opaque section/page-wrapper backgrounds or duplicate particle/starfield canvases that cover `#space-canvas`.
