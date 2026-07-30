import os

agents = [
    ('vex', 'ALEX VANCE', 'VEX', 'EXECUTIVES', 'AGENT-001', '#eab308', '#1e1b4b', '#10b981'),
    ('nyx', 'ELENA ROSTOVA', 'NYX', 'EXECUTIVES', 'AGENT-002', '#a855f7', '#0f172a', '#3b82f6'),
    ('kairos', 'KAELEN VOSS', 'KAIROS', 'EXECUTIVES', 'AGENT-003', '#06b6d4', '#0284c7', '#6366f1'),
    ('chronos', 'SOPHIA CHEN', 'CHRONOS', 'OPERATIVES', 'AGENT-004', '#10b981', '#065f46', '#f59e0b'),
    ('syntax', 'MARCUS THORNE', 'SYNTAX', 'OPERATIVES', 'AGENT-005', '#f43f5e', '#881337', '#a855f7'),
    ('valkyrie', 'ARIA STERLING', 'VALKYRIE', 'OPERATIVES', 'AGENT-006', '#3b82f6', '#1e3a8a', '#10b981'),
    ('axion', 'DARIUS COLE', 'AXION', 'OPERATIVES', 'AGENT-007', '#f59e0b', '#78350f', '#ef4444'),
    ('orion', 'MAYA LIN', 'ORION', 'OPERATIVES', 'AGENT-008', '#8b5cf6', '#4c1d95', '#06b6d4'),
    ('phantom', 'LUCAS WRIGHT', 'PHANTOM', 'OPERATIVES', 'AGENT-009', '#06b6d4', '#164e63', '#a855f7'),
    ('eclipse', 'ZOE NAKAMURA', 'ECLIPSE', 'OPERATIVES', 'AGENT-010', '#ec4899', '#831843', '#3b82f6'),
    ('specter', 'ETHAN MILLER', 'SPECTER', 'OPERATIVES', 'AGENT-011', '#3b82f6', '#1e1b4b', '#f59e0b'),
    ('aegis', 'FREYA LIND', 'AEGIS', 'OPERATIVES', 'AGENT-012', '#10b981', '#064e3b', '#6366f1'),
    ('matrix', 'JULIAN MERCER', 'MATRIX', 'OPERATIVES', 'AGENT-013', '#f59e0b', '#451a03', '#10b981'),
    ('venom', 'NORA HASSAN', 'VENOM', 'PR TEAM', 'AGENT-014', '#ec4899', '#500724', '#3b82f6'),
    ('cipher', 'LEO ZHANG', 'CIPHER', 'PR TEAM', 'AGENT-015', '#6366f1', '#1e1b4b', '#10b981')
]

target_dir = r'C:\Users\HP\.gemini\antigravity\scratch\anonymous-team-page\assets'
os.makedirs(target_dir, exist_ok=True)

for name, fullname, callsign, role, id_code, bg_color, banner_color, accent in agents:
    svg_content = f'''<svg xmlns="http://www.w3.org/2000/svg" width="290" height="420" viewBox="0 0 290 420">
  <defs>
    <pattern id="grid-{name}" width="20" height="20" patternUnits="userSpaceOnUse">
      <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#000000" stroke-width="0.6" opacity="0.15"/>
    </pattern>
    <filter id="desaturate-{name}">
      <feColorMatrix type="matrix" values="0.33 0.33 0.33 0 0  0.33 0.33 0.33 0 0  0.33 0.33 0.33 0 0  0 0 0 1 0"/>
    </filter>
    <filter id="shadow-{name}">
      <feDropShadow dx="0" dy="8" stdDeviation="10" flood-color="#000000" flood-opacity="0.5"/>
    </filter>
  </defs>

  <!-- Card Background (Matching Reference Poster Style) -->
  <rect width="290" height="420" rx="12" fill="{bg_color}"/>
  <rect width="290" height="310" rx="12" fill="url(#grid-{name})"/>

  <!-- Aesthetic Wireframe Graphic Shapes (Reference Poster Pattern) -->
  <ellipse cx="230" cy="90" rx="90" ry="90" fill="none" stroke="#000000" stroke-width="1" opacity="0.25"/>
  <ellipse cx="230" cy="90" rx="60" ry="60" fill="none" stroke="#000000" stroke-width="1.5" opacity="0.3"/>
  <path d="M 20 180 Q 80 120 160 180 T 280 180" fill="none" stroke="#000000" stroke-width="1.5" opacity="0.2"/>
  <circle cx="50" cy="80" r="30" fill="#ffffff" opacity="0.25"/>
  <circle cx="240" cy="220" r="45" fill="#ffffff" opacity="0.2"/>

  <!-- Top Brand Header (Reference ID Style) -->
  <text x="20" y="32" font-family="'Plus Jakarta Sans', sans-serif" font-size="12" font-weight="800" fill="#000000" letter-spacing="2.5" opacity="0.85">ANONYMOUS // {role}</text>

  <!-- Grayscale Cutout Subject (Overlaying Graphic Background) -->
  <g filter="url(#desaturate-{name}) url(#shadow-{name})">
    <!-- Torso Cutout -->
    <path d="M65,310 C65,225 100,195 145,195 C190,195 225,225 225,310 Z" fill="#1e293b"/>
    <!-- Head Cutout -->
    <ellipse cx="145" cy="135" rx="42" ry="50" fill="#334155"/>
    <!-- Hair / Shoulders Contour -->
    <path d="M103,135 C103,90 187,90 187,135 C187,175 103,175 103,135 Z" fill="#0f172a" opacity="0.4"/>
  </g>

  <!-- Solid Color Bottom Banner Block (Reference Poster Layout) -->
  <rect y="310" width="290" height="110" fill="{banner_color}"/>

  <!-- Banner Details Text -->
  <text x="145" y="342" font-family="'Plus Jakarta Sans', sans-serif" font-size="15" font-weight="800" fill="#ffffff" text-anchor="middle" letter-spacing="1">{fullname}</text>
  <text x="145" y="362" font-family="'Share Tech Mono', monospace" font-size="11" font-weight="700" fill="{accent}" text-anchor="middle" letter-spacing="2">{callsign} · {role}</text>
  <text x="145" y="385" font-family="'Share Tech Mono', monospace" font-size="10" fill="#94a3b8" text-anchor="middle" letter-spacing="1.5">ID: {id_code}</text>
</svg>'''

    filepath = os.path.join(target_dir, f'fallback_{name}.svg')
    with open(filepath, 'w', encoding='utf-8') as f:
        f.write(svg_content)

print("Generated 15 exact reference ID poster SVG cutouts!")
