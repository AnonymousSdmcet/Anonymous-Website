/* -------------------------------------------------------------
   AGENTS PAGE — NETWORK WEB ENGINE
   Interactive force-directed hierarchy visualization
   ------------------------------------------------------------- */

(function () {
  'use strict';

  // ═══════════════════════════════════════════════════════════
  //  AGENT DATA
  // ═══════════════════════════════════════════════════════════
  const agents = [
    { id: 'rajkishori', name: 'Rajkishori', branch: 'CSE', year: '4th Year', role: 'lead', reportsTo: null },
    { id: 'akshil', name: 'Akshil Patel', branch: 'CSE', year: '3rd Year', role: 'operations', reportsTo: 'rajkishori' },
    { id: 'chaitanya', name: 'Chaitanya Bharadwaj', branch: 'CSE', year: '3rd Year', role: 'operations', reportsTo: 'rajkishori' },
    { id: 'sumedh', name: 'Sumedh Ambedkar', branch: 'CSE', year: '3rd Year', role: 'operations', reportsTo: 'rajkishori' },
    { id: 'praveen', name: 'Praveen', branch: 'CSE', year: '3rd Year', role: 'operations', reportsTo: 'rajkishori' },
    { id: 'pragati', name: 'Pragati', branch: 'CSE', year: '3rd Year', role: 'operations', reportsTo: 'rajkishori' },
    { id: 'divyansh', name: 'Divyansh', branch: 'CSE', year: '3rd Year', role: 'operations', reportsTo: 'rajkishori' },
    { id: 'harshit', name: 'Harshit Jadhav', branch: 'ECE', year: '2nd Year', role: 'recruit', reportsTo: 'akshil' },
    { id: 'karthik', name: 'Karthik', branch: 'CSE', year: '2nd Year', role: 'recruit', reportsTo: 'chaitanya' },
  ];

  // Build connections from reportsTo
  const connections = [];
  agents.forEach(a => {
    if (a.reportsTo) {
      connections.push({ from: a.reportsTo, to: a.id });
    }
  });

  // ═══════════════════════════════════════════════════════════
  //  CANVAS SETUP
  // ═══════════════════════════════════════════════════════════
  const canvas = document.getElementById('network-canvas');
  const ctx = canvas.getContext('2d');
  let W, H, cx, cy;
  let dpr = window.devicePixelRatio || 1;

  function resize() {
    W = window.innerWidth;
    H = window.innerHeight;
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    canvas.style.width = W + 'px';
    canvas.style.height = H + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    cx = W / 2;
    cy = H / 2;
    positionNodes();
  }

  // ═══════════════════════════════════════════════════════════
  //  NODE POSITIONING (3-tier orbital layout)
  // ═══════════════════════════════════════════════════════════
  const nodeMap = {};
  agents.forEach(a => {
    nodeMap[a.id] = {
      ...a,
      x: 0, y: 0,
      targetX: 0, targetY: 0,
      radius: a.role === 'lead' ? 38 : a.role === 'operations' ? 28 : 24,
      glowIntensity: 0,
      hovered: false,
      selected: false,
      entryProgress: 0, // 0 to 1 for staggered entry
      orbitAngle: 0,
      orbitSpeed: (Math.random() * 0.0003 + 0.0001) * (Math.random() < 0.5 ? 1 : -1),
      pulsePhase: Math.random() * Math.PI * 2,
    };
  });

  function positionNodes() {
    const minDim = Math.min(W, H);
    const innerRadius = minDim * 0.22;
    const outerRadius = minDim * 0.36;
    const offsetY = 30; // push web center slightly down from page center

    // Lead at center
    nodeMap['rajkishori'].targetX = cx;
    nodeMap['rajkishori'].targetY = cy + offsetY;

    // Operations in inner ring
    const opsAgents = agents.filter(a => a.role === 'operations');
    opsAgents.forEach((a, i) => {
      const angle = (Math.PI * 2 * i) / opsAgents.length - Math.PI / 2;
      nodeMap[a.id].orbitAngle = angle;
      nodeMap[a.id].targetX = cx + Math.cos(angle) * innerRadius;
      nodeMap[a.id].targetY = cy + offsetY + Math.sin(angle) * innerRadius;
    });

    // Recruits in outer ring (positioned near their reporting ops agent)
    const recruitAgents = agents.filter(a => a.role === 'recruit');
    recruitAgents.forEach((a, i) => {
      const parent = nodeMap[a.reportsTo];
      if (parent) {
        const parentAngle = Math.atan2(parent.targetY - (cy + offsetY), parent.targetX - cx);
        const spread = (i % 2 === 0 ? -1 : 1) * 0.35;
        const angle = parentAngle + spread;
        nodeMap[a.id].orbitAngle = angle;
        nodeMap[a.id].targetX = cx + Math.cos(angle) * outerRadius;
        nodeMap[a.id].targetY = cy + offsetY + Math.sin(angle) * outerRadius;
      }
    });

    // Initialize positions if first time
    agents.forEach(a => {
      const n = nodeMap[a.id];
      if (n.x === 0 && n.y === 0) {
        n.x = cx;
        n.y = cy + offsetY;
      }
    });
  }

  // ═══════════════════════════════════════════════════════════
  //  ROLE COLORS
  // ═══════════════════════════════════════════════════════════
  const roleColors = {
    lead:       { main: '#e11d48', glow: 'rgba(225, 29, 72, 0.5)',  dim: 'rgba(225, 29, 72, 0.15)', ring: 'rgba(225, 29, 72, 0.8)' },
    operations: { main: '#3b82f6', glow: 'rgba(59, 130, 246, 0.4)', dim: 'rgba(59, 130, 246, 0.12)', ring: 'rgba(59, 130, 246, 0.7)' },
    recruit:    { main: '#06b6d4', glow: 'rgba(6, 182, 212, 0.4)',  dim: 'rgba(6, 182, 212, 0.12)', ring: 'rgba(6, 182, 212, 0.7)' },
  };

  // ═══════════════════════════════════════════════════════════
  //  BACKGROUND PARTICLES
  // ═══════════════════════════════════════════════════════════
  const bgParticles = [];
  const BG_PARTICLE_COUNT = 80;

  function initBgParticles() {
    bgParticles.length = 0;
    for (let i = 0; i < BG_PARTICLE_COUNT; i++) {
      bgParticles.push({
        x: Math.random() * W,
        y: Math.random() * H,
        vx: (Math.random() - 0.5) * 0.15,
        vy: (Math.random() - 0.5) * 0.15,
        size: Math.random() * 1.2 + 0.3,
        opacity: Math.random() * 0.3 + 0.05,
        phase: Math.random() * Math.PI * 2,
      });
    }
  }

  function drawBgParticles(t) {
    bgParticles.forEach(p => {
      p.x += p.vx;
      p.y += p.vy;
      if (p.x < 0) p.x = W;
      if (p.x > W) p.x = 0;
      if (p.y < 0) p.y = H;
      if (p.y > H) p.y = 0;
      const flicker = 0.5 + 0.5 * Math.sin(t * 0.001 + p.phase);
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(148, 163, 184, ${p.opacity * flicker})`;
      ctx.fill();
    });
  }

  // ═══════════════════════════════════════════════════════════
  //  DATA FLOW PARTICLES (along connections)
  // ═══════════════════════════════════════════════════════════
  const dataParticles = [];
  const MAX_DATA_PARTICLES = 60;

  function spawnDataParticle(fromId, toId, color, speed) {
    if (dataParticles.length > MAX_DATA_PARTICLES) return;
    const from = nodeMap[fromId];
    const to = nodeMap[toId];
    dataParticles.push({
      fromId, toId,
      progress: 0,
      speed: speed || (0.003 + Math.random() * 0.004),
      color: color || 'rgba(59, 130, 246, 0.8)',
      size: 1.5 + Math.random() * 1.5,
      alive: true,
    });
  }

  function updateDataParticles() {
    for (let i = dataParticles.length - 1; i >= 0; i--) {
      const dp = dataParticles[i];
      dp.progress += dp.speed;
      if (dp.progress >= 1) {
        dp.alive = false;
        dataParticles.splice(i, 1);
      }
    }
  }

  function drawDataParticles() {
    dataParticles.forEach(dp => {
      const from = nodeMap[dp.fromId];
      const to = nodeMap[dp.toId];
      if (!from || !to) return;
      const x = from.x + (to.x - from.x) * dp.progress;
      const y = from.y + (to.y - from.y) * dp.progress;
      const alpha = dp.progress < 0.1 ? dp.progress / 0.1 : dp.progress > 0.9 ? (1 - dp.progress) / 0.1 : 1;

      ctx.beginPath();
      ctx.arc(x, y, dp.size, 0, Math.PI * 2);
      ctx.fillStyle = dp.color.replace(/[\d.]+\)$/, (alpha * 0.9) + ')');
      ctx.fill();

      // Trail
      ctx.beginPath();
      const trailProgress = Math.max(0, dp.progress - 0.06);
      const tx = from.x + (to.x - from.x) * trailProgress;
      const ty = from.y + (to.y - from.y) * trailProgress;
      ctx.moveTo(tx, ty);
      ctx.lineTo(x, y);
      ctx.strokeStyle = dp.color.replace(/[\d.]+\)$/, (alpha * 0.3) + ')');
      ctx.lineWidth = dp.size * 0.6;
      ctx.stroke();
    });
  }

  // Periodically spawn data particles along connections
  let lastSpawn = 0;
  function autoSpawnParticles(t) {
    if (t - lastSpawn > 400) {
      lastSpawn = t;
      const conn = connections[Math.floor(Math.random() * connections.length)];
      const fromNode = nodeMap[conn.from];
      const color = roleColors[fromNode.role].glow.replace('0.4', '0.8').replace('0.5', '0.8');
      spawnDataParticle(conn.from, conn.to, color);
      // Occasionally spawn reverse
      if (Math.random() < 0.3) {
        spawnDataParticle(conn.to, conn.from, 'rgba(148, 163, 184, 0.5)', 0.002);
      }
    }
  }

  // ═══════════════════════════════════════════════════════════
  //  SELECTION & HIGHLIGHTING
  // ═══════════════════════════════════════════════════════════
  let selectedAgentId = null;
  let highlightChain = new Set();
  let highlightConnections = new Set();
  let dimFactor = 1; // 1 = no dim, approaches 0.15 when someone selected
  let targetDimFactor = 1;

  function selectAgent(agentId) {
    if (selectedAgentId === agentId) {
      // Deselect
      selectedAgentId = null;
      highlightChain.clear();
      highlightConnections.clear();
      targetDimFactor = 1;
      return;
    }

    selectedAgentId = agentId;
    highlightChain.clear();
    highlightConnections.clear();

    const agent = nodeMap[agentId];
    if (!agent) return;

    if (agent.role === 'lead') {
      // Lead highlights ALL
      agents.forEach(a => highlightChain.add(a.id));
      connections.forEach(c => highlightConnections.add(c.from + '->' + c.to));
    } else {
      // Walk up the chain
      highlightChain.add(agentId);
      let current = agent;
      while (current.reportsTo) {
        highlightChain.add(current.reportsTo);
        highlightConnections.add(current.reportsTo + '->' + current.id);
        current = nodeMap[current.reportsTo];
      }
      // Also highlight direct reports
      connections.forEach(c => {
        if (c.from === agentId) {
          highlightChain.add(c.to);
          highlightConnections.add(c.from + '->' + c.to);
        }
      });
    }

    targetDimFactor = 0.12;

    // Fire highlight pulse particles
    highlightConnections.forEach(key => {
      const [from, to] = key.split('->');
      const col = roleColors[nodeMap[from].role].main;
      for (let i = 0; i < 4; i++) {
        setTimeout(() => {
          spawnDataParticle(from, to, col.replace('#', 'rgba(') ? `rgba(${hexToRgb(col)}, 0.9)` : 'rgba(59, 130, 246, 0.9)', 0.008 + Math.random() * 0.006);
        }, i * 120);
      }
    });
  }

  function hexToRgb(hex) {
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    return `${r}, ${g}, ${b}`;
  }

  // ═══════════════════════════════════════════════════════════
  //  DRAWING FUNCTIONS
  // ═══════════════════════════════════════════════════════════
  function drawConnections(t) {
    connections.forEach(conn => {
      const from = nodeMap[conn.from];
      const to = nodeMap[conn.to];
      if (from.entryProgress < 0.3 || to.entryProgress < 0.3) return;

      const connKey = conn.from + '->' + conn.to;
      const isHighlighted = highlightConnections.has(connKey);
      const isAnySelected = selectedAgentId !== null;

      let alpha, lineWidth, color;

      if (isAnySelected) {
        if (isHighlighted) {
          alpha = 0.7 + 0.15 * Math.sin(t * 0.003);
          lineWidth = 1.8;
          color = roleColors[from.role].main;
        } else {
          alpha = 0.04;
          lineWidth = 0.5;
          color = '#64748b';
        }
      } else {
        alpha = 0.12 + 0.04 * Math.sin(t * 0.001 + from.pulsePhase);
        lineWidth = 0.8;
        color = '#64748b';
      }

      // Draw the line
      ctx.beginPath();
      ctx.moveTo(from.x, from.y);
      ctx.lineTo(to.x, to.y);
      ctx.strokeStyle = isHighlighted ? `rgba(${hexToRgb(color)}, ${alpha})` : `rgba(100, 116, 139, ${alpha})`;
      ctx.lineWidth = lineWidth;
      ctx.stroke();

      // Glow for highlighted
      if (isHighlighted) {
        ctx.beginPath();
        ctx.moveTo(from.x, from.y);
        ctx.lineTo(to.x, to.y);
        ctx.strokeStyle = `rgba(${hexToRgb(color)}, ${alpha * 0.3})`;
        ctx.lineWidth = lineWidth + 4;
        ctx.stroke();
      }
    });
  }

  function drawNode(node, t) {
    if (node.entryProgress < 0.01) return;

    const isAnySelected = selectedAgentId !== null;
    const isInChain = highlightChain.has(node.id);
    const isSelected = selectedAgentId === node.id;
    const colors = roleColors[node.role];

    // Compute effective opacity
    let nodeAlpha = node.entryProgress;
    if (isAnySelected && !isInChain) {
      nodeAlpha *= dimFactor;
    }

    const baseRadius = node.radius * node.entryProgress;
    const hoverScale = node.hovered ? 1.15 : 1;
    const selectScale = isSelected ? 1.2 : 1;
    const pulseScale = 1 + 0.03 * Math.sin(t * 0.002 + node.pulsePhase);
    const r = baseRadius * hoverScale * selectScale * pulseScale;

    // Outer glow
    if (isSelected || node.hovered) {
      const grad = ctx.createRadialGradient(node.x, node.y, r, node.x, node.y, r * 2.5);
      grad.addColorStop(0, colors.glow.replace(/[\d.]+\)$/, (0.3 * nodeAlpha) + ')'));
      grad.addColorStop(1, 'transparent');
      ctx.beginPath();
      ctx.arc(node.x, node.y, r * 2.5, 0, Math.PI * 2);
      ctx.fillStyle = grad;
      ctx.fill();
    }

    // Node background circle
    const bgGrad = ctx.createRadialGradient(node.x, node.y, 0, node.x, node.y, r);
    bgGrad.addColorStop(0, `rgba(15, 23, 42, ${0.9 * nodeAlpha})`);
    bgGrad.addColorStop(0.7, `rgba(8, 10, 18, ${0.95 * nodeAlpha})`);
    bgGrad.addColorStop(1, colors.dim.replace(/[\d.]+\)$/, (0.3 * nodeAlpha) + ')'));
    ctx.beginPath();
    ctx.arc(node.x, node.y, r, 0, Math.PI * 2);
    ctx.fillStyle = bgGrad;
    ctx.fill();

    // Ring border
    const ringPulse = isSelected ? (0.8 + 0.2 * Math.sin(t * 0.004)) : (node.hovered ? 0.9 : 0.5);
    ctx.beginPath();
    ctx.arc(node.x, node.y, r, 0, Math.PI * 2);
    ctx.strokeStyle = colors.ring.replace(/[\d.]+\)$/, (ringPulse * nodeAlpha) + ')');
    ctx.lineWidth = isSelected ? 2 : (node.hovered ? 1.5 : 1);
    ctx.stroke();

    // Second outer ring for lead
    if (node.role === 'lead') {
      const outerR = r + 6 + 2 * Math.sin(t * 0.0015);
      ctx.beginPath();
      ctx.arc(node.x, node.y, outerR, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(225, 29, 72, ${0.2 * nodeAlpha * (0.5 + 0.5 * Math.sin(t * 0.002))})`;
      ctx.lineWidth = 0.5;
      ctx.setLineDash([3, 6]);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // Initials
    const initials = getInitials(node.name);
    ctx.font = `${node.role === 'lead' ? 600 : 500} ${r * 0.55}px 'Plus Jakarta Sans', sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = `rgba(${hexToRgb(colors.main)}, ${nodeAlpha * (isInChain || !isAnySelected ? 0.95 : 0.4)})`;
    ctx.fillText(initials, node.x, node.y);

    // Name label below node
    ctx.font = `500 ${Math.max(9, r * 0.3)}px 'Plus Jakarta Sans', sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillStyle = `rgba(248, 250, 252, ${nodeAlpha * 0.85 * (isInChain || !isAnySelected ? 1 : 0.25)})`;
    ctx.fillText(node.name, node.x, node.y + r + 8);

    // Role badge
    const roleLabel = node.role.toUpperCase();
    ctx.font = `700 ${Math.max(7, r * 0.2)}px 'Share Tech Mono', monospace`;
    ctx.fillStyle = colors.main.replace('#', '');
    const badgeAlpha = nodeAlpha * 0.7 * (isInChain || !isAnySelected ? 1 : 0.2);
    ctx.fillStyle = `rgba(${hexToRgb(colors.main)}, ${badgeAlpha})`;
    ctx.fillText(roleLabel, node.x, node.y + r + 22);
  }

  function getInitials(name) {
    return name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);
  }

  // ═══════════════════════════════════════════════════════════
  //  MOUSE INTERACTION
  // ═══════════════════════════════════════════════════════════
  let mouseX = 0, mouseY = 0;
  let hoveredAgent = null;
  const infoPanel = document.getElementById('agent-info-panel');

  canvas.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    checkHover();
  });

  canvas.addEventListener('click', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    const clicked = getNodeUnderMouse();
    if (clicked) {
      selectAgent(clicked.id);
      showInfoPanel(clicked);
    } else {
      selectedAgentId = null;
      highlightChain.clear();
      highlightConnections.clear();
      targetDimFactor = 1;
      hideInfoPanel();
    }
  });

  // Touch support
  canvas.addEventListener('touchstart', (e) => {
    const touch = e.touches[0];
    mouseX = touch.clientX;
    mouseY = touch.clientY;
    const clicked = getNodeUnderMouse();
    if (clicked) {
      selectAgent(clicked.id);
      showInfoPanel(clicked);
    } else {
      selectedAgentId = null;
      highlightChain.clear();
      highlightConnections.clear();
      targetDimFactor = 1;
      hideInfoPanel();
    }
  });

  function getNodeUnderMouse() {
    let closest = null;
    let closestDist = Infinity;
    agents.forEach(a => {
      const n = nodeMap[a.id];
      const dx = n.x - mouseX;
      const dy = n.y - mouseY;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < n.radius * 1.5 && dist < closestDist) {
        closest = n;
        closestDist = dist;
      }
    });
    return closest;
  }

  function checkHover() {
    const prev = hoveredAgent;
    hoveredAgent = getNodeUnderMouse();

    agents.forEach(a => { nodeMap[a.id].hovered = false; });
    if (hoveredAgent) {
      hoveredAgent.hovered = true;
      canvas.style.cursor = 'pointer';
      document.body.classList.add('cursor-hover');
      showInfoPanel(hoveredAgent);
    } else {
      canvas.style.cursor = 'default';
      document.body.classList.remove('cursor-hover');
      if (!selectedAgentId) hideInfoPanel();
    }
  }

  // ═══════════════════════════════════════════════════════════
  //  INFO PANEL
  // ═══════════════════════════════════════════════════════════
  function showInfoPanel(node) {
    const panel = infoPanel;
    if (!panel) return;

    const roleClass = `info-panel-role--${node.role}`;
    const dividerClass = `info-panel-divider--${node.role}`;
    const reportsTo = node.reportsTo ? nodeMap[node.reportsTo] : null;
    const directReports = agents.filter(a => a.reportsTo === node.id);

    let reportsHtml = '';
    if (reportsTo) {
      reportsHtml = `<div class="info-panel-reports">REPORTS TO: <span class="report-name">${reportsTo.name.toUpperCase()}</span></div>`;
    }
    if (directReports.length > 0) {
      reportsHtml += `<div class="info-panel-reports">COMMANDS: <span class="report-name">${directReports.map(r => r.name.toUpperCase()).join(', ')}</span></div>`;
    }

    panel.innerHTML = `
      <div class="info-panel-inner">
        <div class="info-panel-name">${node.name}</div>
        <div class="info-panel-role ${roleClass}">${node.role.toUpperCase()}</div>
        <div class="info-panel-divider ${dividerClass}"></div>
        <div class="info-panel-meta">
          <span><span class="meta-label">BRANCH:</span> ${node.branch}</span>
          <span><span class="meta-label">YEAR:</span> ${node.year}</span>
        </div>
        ${reportsHtml}
      </div>
    `;

    // Position near node but avoid going off screen
    let panelX = node.x + node.radius + 20;
    let panelY = node.y - 40;

    if (panelX + 280 > W) panelX = node.x - node.radius - 280 - 20;
    if (panelY + 200 > H) panelY = H - 210;
    if (panelY < 70) panelY = 70;

    panel.style.left = panelX + 'px';
    panel.style.top = panelY + 'px';
    panel.classList.add('visible');
  }

  function hideInfoPanel() {
    if (infoPanel) infoPanel.classList.remove('visible');
  }

  // ═══════════════════════════════════════════════════════════
  //  CUSTOM CURSOR (Matching Homepage)
  // ═══════════════════════════════════════════════════════════
  const cursorDot = document.getElementById('cyber-cursor-dot');
  const cursorRing = document.getElementById('cyber-cursor-ring');
  let cursorX = 0, cursorY = 0;
  let cursorTargetX = 0, cursorTargetY = 0;
  let cursorVisible = false;

  document.addEventListener('mousemove', (e) => {
    cursorTargetX = e.clientX;
    cursorTargetY = e.clientY;
    if (!cursorVisible && cursorDot) {
      cursorDot.style.opacity = '1';
      cursorRing.style.opacity = '1';
      cursorVisible = true;
    }
  });

  document.addEventListener('mousedown', () => document.body.classList.add('cursor-active'));
  document.addEventListener('mouseup', () => document.body.classList.remove('cursor-active'));

  function updateCursor() {
    cursorX += (cursorTargetX - cursorX) * 0.15;
    cursorY += (cursorTargetY - cursorY) * 0.15;
    if (cursorDot) cursorDot.style.transform = `translate3d(${cursorTargetX}px, ${cursorTargetY}px, 0)`;
    if (cursorRing) cursorRing.style.transform = `translate3d(${cursorX}px, ${cursorY}px, 0)`;
  }

  // ═══════════════════════════════════════════════════════════
  //  ENTRY ANIMATION
  // ═══════════════════════════════════════════════════════════
  const entryOrder = ['rajkishori', 'akshil', 'chaitanya', 'sumedh', 'praveen', 'pragati', 'divyansh', 'harshit', 'karthik'];
  const entryDelay = 180; // ms between each node
  const entryDuration = 800; // ms per node animation
  let entryStartTime = 0;

  function updateEntryAnimation(t) {
    if (!entryStartTime) entryStartTime = t;
    const elapsed = t - entryStartTime;

    entryOrder.forEach((id, i) => {
      const node = nodeMap[id];
      const nodeStart = i * entryDelay;
      const nodeElapsed = elapsed - nodeStart;
      if (nodeElapsed <= 0) {
        node.entryProgress = 0;
      } else if (nodeElapsed >= entryDuration) {
        node.entryProgress = 1;
      } else {
        // Cubic ease out
        const raw = nodeElapsed / entryDuration;
        node.entryProgress = 1 - Math.pow(1 - raw, 3);
      }
    });
  }

  // ═══════════════════════════════════════════════════════════
  //  MAIN RENDER LOOP
  // ═══════════════════════════════════════════════════════════
  function render(t) {
    ctx.clearRect(0, 0, W, H);

    // Update entry animation
    updateEntryAnimation(t);

    // Smooth dim factor
    dimFactor += (targetDimFactor - dimFactor) * 0.06;

    // Update node positions (smooth lerp + subtle orbital drift)
    agents.forEach(a => {
      const n = nodeMap[a.id];
      // Orbital drift (very subtle)
      if (n.role !== 'lead') {
        n.orbitAngle += n.orbitSpeed;
        const minDim = Math.min(W, H);
        const orbitR = n.role === 'operations' ? minDim * 0.22 : minDim * 0.36;
        const offsetY = 30;

        if (n.role === 'operations') {
          n.targetX = cx + Math.cos(n.orbitAngle) * orbitR;
          n.targetY = cy + offsetY + Math.sin(n.orbitAngle) * orbitR;
        } else {
          // Recruits orbit relative to parent direction
          const parent = nodeMap[n.reportsTo];
          if (parent) {
            const parentAngle = Math.atan2(parent.y - (cy + offsetY), parent.x - cx);
            const baseAngle = parentAngle + (n.id === 'harshit' ? -0.35 : 0.35);
            n.orbitAngle += n.orbitSpeed * 0.5;
            n.targetX = cx + Math.cos(baseAngle + Math.sin(n.orbitAngle) * 0.1) * orbitR;
            n.targetY = cy + offsetY + Math.sin(baseAngle + Math.sin(n.orbitAngle) * 0.1) * orbitR;
          }
        }
      }

      // Lerp to target
      n.x += (n.targetX - n.x) * 0.04;
      n.y += (n.targetY - n.y) * 0.04;
    });

    // Draw background particles
    drawBgParticles(t);

    // Draw connections
    drawConnections(t);

    // Draw data flow particles
    autoSpawnParticles(t);
    updateDataParticles();
    drawDataParticles();

    // Draw nodes (lead last so it's on top)
    const sortedNodes = [...agents].sort((a, b) => {
      if (a.role === 'lead') return 1;
      if (b.role === 'lead') return -1;
      return 0;
    });
    sortedNodes.forEach(a => drawNode(nodeMap[a.id], t));

    // Update cursor
    updateCursor();

    requestAnimationFrame(render);
  }

  // ═══════════════════════════════════════════════════════════
  //  INITIALIZATION
  // ═══════════════════════════════════════════════════════════
  window.addEventListener('resize', () => {
    resize();
    initBgParticles();
  });

  // Handle hover on non-canvas elements
  document.querySelectorAll('a, button, .nav-pill-btn').forEach(el => {
    el.addEventListener('mouseenter', () => document.body.classList.add('cursor-hover'));
    el.addEventListener('mouseleave', () => document.body.classList.remove('cursor-hover'));
  });

  // Init
  resize();
  initBgParticles();
  requestAnimationFrame(render);

})();
