import os

agents = [
    ('vex', 'VEX', 'Executive', '#3b82f6', '#1d4ed8'),
    ('nyx', 'NYX', 'Executive', '#60a5fa', '#2563eb'),
    ('kairos', 'KAIROS', 'Executive', '#38bdf8', '#0284c7'),
    ('chronos', 'CHRONOS', 'Operative', '#10b981', '#059669'),
    ('syntax', 'SYNTAX', 'Operative', '#a855f7', '#7e22ce'),
    ('valkyrie', 'VALKYRIE', 'Operative', '#60a5fa', '#1d4ed8'),
    ('axion', 'AXION', 'Operative', '#f59e0b', '#d97706'),
    ('orion', 'ORION', 'Operative', '#10b981', '#047857'),
    ('phantom', 'PHANTOM', 'Operative', '#38bdf8', '#0284c7'),
    ('eclipse', 'ECLIPSE', 'Operative', '#a855f7', '#6b21a8'),
    ('specter', 'SPECTER', 'Operative', '#3b82f6', '#1e40af'),
    ('aegis', 'AEGIS', 'Operative', '#10b981', '#065f46'),
    ('matrix', 'MATRIX', 'Operative', '#f59e0b', '#b45309'),
    ('venom', 'VENOM', 'PR Team', '#ec4899', '#be185d'),
    ('cipher', 'CIPHER', 'PR Team', '#f43f5e', '#e11d48')
]

target_dir = r'C:\Users\HP\.gemini\antigravity\scratch\anonymous-team-page\assets'
os.makedirs(target_dir, exist_ok=True)

for name, callsign, role, c1, c2 in agents:
    svg_content = f'''<svg xmlns="http://www.w3.org/2000/svg" width="280" height="260" viewBox="0 0 280 260">
  <defs>
    <linearGradient id="bg-{name}" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="{c1}" stop-opacity="0.25"/>
      <stop offset="100%" stop-color="{c2}" stop-opacity="0.75"/>
    </linearGradient>
    <pattern id="grid-{name}" width="20" height="20" patternUnits="userSpaceOnUse">
      <path d="M 20 0 L 0 0 0 20" fill="none" stroke="{c1}" stroke-width="0.5" opacity="0.3"/>
    </pattern>
    <filter id="shadow-{name}">
      <feDropShadow dx="0" dy="6" stdDeviation="8" flood-color="#000000" flood-opacity="0.6"/>
    </filter>
  </defs>

  <!-- Aesthetic ID Poster Background (Matching User Reference) -->
  <rect width="280" height="260" fill="url(#bg-{name})"/>
  <rect width="280" height="260" fill="url(#grid-{name})"/>

  <!-- Graphic Tech Shapes -->
  <circle cx="210" cy="70" r="80" fill="none" stroke="{c1}" stroke-width="1.5" opacity="0.4"/>
  <circle cx="210" cy="70" r="110" fill="none" stroke="{c1}" stroke-width="1" opacity="0.2"/>
  <polygon points="20,30 80,30 50,80" fill="{c1}" opacity="0.15"/>
  
  <!-- Top Header Graphic Text (ID Card Style) -->
  <text x="20" y="32" font-family="sans-serif" font-size="11" font-weight="bold" fill="#ffffff" letter-spacing="2" opacity="0.8">ANONYMOUS // {role.upper()}</text>
  
  <!-- Cutout Subject Silhouette (Overlaying Background) -->
  <g filter="url(#shadow-{name})">
    <!-- Body Cutout -->
    <path d="M70,260 C70,180 100,155 140,155 C180,155 210,180 210,260 Z" fill="#0f172a" stroke="{c1}" stroke-width="2"/>
    <!-- Head Cutout -->
    <ellipse cx="140" cy="115" rx="36" ry="44" fill="#1e293b" stroke="{c1}" stroke-width="2"/>
    <!-- Cyber Visor/Eyes -->
    <rect x="114" y="105" width="52" height="12" rx="4" fill="{c1}"/>
    <circle cx="128" cy="111" r="2.5" fill="#ffffff"/>
    <circle cx="152" cy="111" r="2.5" fill="#ffffff"/>
  </g>
</svg>'''

    filepath = os.path.join(target_dir, f'fallback_{name}.svg')
    with open(filepath, 'w', encoding='utf-8') as f:
        f.write(svg_content)

print("Generated 15 aesthetic ID card cutout SVG avatars!")
