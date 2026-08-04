/* -------------------------------------------------------------
   AGENTS INLINE — OVERLAY NETWORK ENGINE
   Renders the agent constellation directly on the main page
   inside a fullscreen overlay, with radial expand animation
   and a left-side dossier panel.
   ------------------------------------------------------------- */

(function () {
  'use strict';

  // ═══════════════════════════════════════════════════════════
  //  15 AGENT ROSTER — FLAT (all connect to central hub)
  // ═══════════════════════════════════════════════════════════
  const agents = [
    {
      id: 'rajkishori', name: 'Rajkishori',
      branch: 'CSE', year: '4th Year', role: 'lead',
      operation: 'Command & Control Division',
      specialization: 'Strategic Operations & Leadership',
      description: 'Supreme commander of Anonymous Cyber Club operations. Orchestrates division-wide initiatives, oversees agent deployment, and maintains operational integrity across all club units.',
    },
    {
      id: 'akshil', name: 'Akshil Patel',
      branch: 'CSE', year: '3rd Year', role: 'lead',
      operation: 'Offensive Security Unit',
      specialization: 'Red Team Ops & Penetration Testing',
      description: 'Leads offensive security operations and red team exercises. Specializes in vulnerability discovery, exploit analysis, and hardening club infrastructure against cyber threats.',
    },
    {
      id: 'chaitanya', name: 'Chaitanya Bharadwaj',
      branch: 'CSE', year: '3rd Year', role: 'operations',
      operation: 'Network Defense Unit',
      specialization: 'Network Security & Firewall Architecture',
      description: 'Architect of the club\'s network defense posture. Manages intrusion detection systems, traffic analysis, and implements layered defense protocols across all connected nodes.',
    },
    {
      id: 'sumedh', name: 'Sumedh Ambedkar',
      branch: 'CSE', year: '3rd Year', role: 'operations',
      operation: 'Cryptography Division',
      specialization: 'Cryptanalysis & Key Management',
      description: 'Head of cryptographic operations. Develops encryption protocols, manages secure key exchange systems, and conducts cryptanalysis workshops for club members.',
    },
    {
      id: 'praveen', name: 'Praveen',
      branch: 'CSE', year: '3rd Year', role: 'operations',
      operation: 'Digital Forensics Unit',
      specialization: 'Incident Response & Memory Analysis',
      description: 'Leads digital forensics and incident response operations. Expert in evidence acquisition, memory forensics, and reverse-engineering suspicious payloads.',
    },
    {
      id: 'pragati', name: 'Pragati',
      branch: 'CSE', year: '3rd Year', role: 'operations',
      operation: 'Security Awareness Unit',
      specialization: 'OSINT & Social Engineering Defense',
      description: 'Directs security awareness campaigns and OSINT operations. Trains agents to recognize social engineering vectors and conducts open-source intelligence research.',
    },
    {
      id: 'divyansh', name: 'Divyansh',
      branch: 'CSE', year: '3rd Year', role: 'operations',
      operation: 'Cloud Security Unit',
      specialization: 'Cloud Infrastructure & DevSecOps',
      description: 'Secures cloud infrastructure and implements DevSecOps pipelines. Audits container security, manages IAM policies, and ensures compliance across deployed services.',
    },
    {
      id: 'ananya', name: 'Ananya',
      branch: 'CSE', year: '3rd Year', role: 'operations',
      operation: 'Web Application Security Unit',
      specialization: 'OWASP Vulnerability Audit',
      description: 'Specializes in web application security, API security testing, and OWASP Top 10 mitigation strategies to ensure secure web services across all club platforms.',
    },
    {
      id: 'satvik', name: 'Satvik Chincholi',
      branch: 'CSE', year: '3rd Year', role: 'operations',
      operation: 'Systems Security Unit',
      specialization: 'Kernel Security & Hardening',
      description: 'Focuses on low-level systems security, operating system hardening, and memory protection mechanisms to safeguard core club server infrastructure.',
    },
    {
      id: 'shree', name: 'Shree Kalburgi',
      branch: 'CSE', year: '3rd Year', role: 'operations',
      operation: 'Security Engineering Unit',
      specialization: 'Secure Software Architecture',
      description: 'Drives secure coding standards and software architecture practices. Conducts code reviews and implements automated static and dynamic security testing tools.',
    },
    {
      id: 'sujal', name: 'Sujal',
      branch: 'CSE', year: '3rd Year', role: 'operations',
      operation: 'Exploit Development Unit',
      specialization: 'Vulnerability Research',
      description: 'Researches zero-day vulnerability classes, buffer overflows, and binary exploitation techniques to educate members on defensive patching strategies.',
    },
    {
      id: 'swapnil', name: 'Swapnil Ganji',
      branch: 'CSE', year: '3rd Year', role: 'operations',
      operation: 'Threat Intelligence Unit',
      specialization: 'Threat Recon & Attack Surface Audit',
      description: 'Monitors global threat feeds, maps attack surfaces, and provides actionable intelligence briefings to prepare operational teams for active defense scenarios.',
    },
    {
      id: 'tejashwini', name: 'Tejashwini Kurkoti',
      branch: 'CSE', year: '3rd Year', role: 'operations',
      operation: 'Identity & Access Unit',
      specialization: 'IAM & Authentication Security',
      description: 'Manages identity governance, multi-factor authentication systems, and zero-trust access architecture to protect sensitive operational resources.',
    },
    {
      id: 'harshit', name: 'Harshit Jadhav',
      branch: 'ECE', year: '2nd Year', role: 'recruit',
      operation: 'Offensive Security Unit',
      specialization: 'Web Security & Bug Bounty',
      description: 'Junior operative under Offensive Security. Focuses on web application vulnerability research, reconnaissance, and participating in CTF competitions.',
    },
    {
      id: 'karthik', name: 'Karthik',
      branch: 'CSE', year: '2nd Year', role: 'recruit',
      operation: 'Network Defense Unit',
      specialization: 'Packet Analysis & Monitoring',
      description: 'Junior operative under Network Defense. Monitors network traffic patterns, assists with SIEM configuration, and supports incident triage during security events.',
    },
  ];

  // ALL agents connect to the central hub — flat network
  const HUB_ID = '__hub__';
  const connections = agents.map(a => ({ from: HUB_ID, to: a.id }));

  // ═══════════════════════════════════════════════════════════
  //  DOM REFERENCES
  // ═══════════════════════════════════════════════════════════
  const overlay = document.getElementById('agents-overlay');
  const canvas = document.getElementById('agents-network-canvas');
  const ctx = canvas.getContext('2d');
  const tooltip = document.getElementById('agents-hover-tooltip');
  const leftPanel = document.getElementById('agents-left-panel');
  const leftPanelBody = document.getElementById('agents-panel-body');
  const closeOverlayBtn = document.getElementById('agents-close-btn');
  const panelCloseBtn = document.getElementById('agents-panel-close-btn');

  // Trigger buttons
  const triggerNav = document.getElementById('agents-trigger-nav');
  const triggerHud = document.getElementById('node-agents');

  let isOpen = false;
  let animFrameId = null;

  // ═══════════════════════════════════════════════════════════
  //  CANVAS & LAYOUT
  // ═══════════════════════════════════════════════════════════
  let W, H, cx, cy, dpr;

  function resizeCanvas() {
    dpr = window.devicePixelRatio || 1;
    W = window.innerWidth;
    H = window.innerHeight;
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    canvas.style.width = W + 'px';
    canvas.style.height = H + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    
    // Position hub in center of available space (left of the 420px right dossier panel)
    const availW = Math.max(300, W - (W > 640 ? 420 : 0));
    cx = availW * 0.45;
    cy = H * 0.50;
    
    positionNodes();
  }

  // ═══════════════════════════════════════════════════════════
  //  NODE MAP
  // ═══════════════════════════════════════════════════════════
  const roleColors = {
    hub:        { main: '#a855f7', glow: 'rgba(168, 85, 247, 0.6)',  dim: 'rgba(168, 85, 247, 0.15)', ring: 'rgba(168, 85, 247, 0.85)' },
    lead:       { main: '#f43f5e', glow: 'rgba(244, 63, 94, 0.6)',  dim: 'rgba(244, 63, 94, 0.15)', ring: 'rgba(244, 63, 94, 0.85)' },
    operations: { main: '#3b82f6', glow: 'rgba(59, 130, 246, 0.5)', dim: 'rgba(59, 130, 246, 0.14)', ring: 'rgba(59, 130, 246, 0.75)' },
    recruit:    { main: '#06b6d4', glow: 'rgba(6, 182, 212, 0.5)',  dim: 'rgba(6, 182, 212, 0.14)', ring: 'rgba(6, 182, 212, 0.75)' },
  };

  const nodeMap = {};

  // Central hub node
  nodeMap[HUB_ID] = {
    id: HUB_ID, name: 'AGENTS', role: 'hub',
    x: 0, y: 0, targetX: 0, targetY: 0,
    radius: 34,
    hovered: false, selected: false,
    entryProgress: 0,
    pulsePhase: 0,
    isHub: true,
  };

  agents.forEach(a => {
    nodeMap[a.id] = {
      ...a,
      x: 0, y: 0,
      targetX: 0, targetY: 0,
      radius: a.role === 'lead' ? 28 : a.role === 'operations' ? 21 : 17,
      hovered: false,
      selected: false,
      entryProgress: 0,
      pulsePhase: Math.random() * Math.PI * 2,
    };
  });

  // ═══════════════════════════════════════════════════════════
  //  POSITION NODES — 2 Concentric Rings in Open Space
  // ═══════════════════════════════════════════════════════════
  function positionNodes() {
    // Hub at center of available space
    nodeMap[HUB_ID].targetX = cx;
    nodeMap[HUB_ID].targetY = cy;

    const availW = Math.max(300, W - (W > 640 ? 420 : 0));
    const innerR = Math.min(availW * 0.22, H * 0.25, 200);
    const outerR = Math.min(availW * 0.40, H * 0.42, 340);

    // Inner ring: lead + first 6 operations
    const innerAgents = ['rajkishori', 'akshil', 'chaitanya', 'sumedh', 'praveen', 'pragati', 'divyansh'];
    innerAgents.forEach((id, i) => {
      const angle = (Math.PI * 2 * i) / innerAgents.length - Math.PI / 2;
      nodeMap[id].targetX = cx + Math.cos(angle) * innerR;
      nodeMap[id].targetY = cy + Math.sin(angle) * innerR;
    });

    // Outer ring: remaining 8 agents (interleaved angle)
    const outerAgents = ['ananya', 'satvik', 'shree', 'sujal', 'swapnil', 'tejashwini', 'harshit', 'karthik'];
    outerAgents.forEach((id, i) => {
      const angle = (Math.PI * 2 * i) / outerAgents.length - Math.PI / 2 + (Math.PI / outerAgents.length);
      nodeMap[id].targetX = cx + Math.cos(angle) * outerR;
      nodeMap[id].targetY = cy + Math.sin(angle) * outerR;
    });

    // Force-relaxation for overlap prevention
    const allIds = [HUB_ID, ...agents.map(a => a.id)];
    const MIN_DIST = 85;
    for (let pass = 0; pass < 15; pass++) {
      for (let i = 0; i < allIds.length; i++) {
        for (let j = i + 1; j < allIds.length; j++) {
          const n1 = nodeMap[allIds[i]];
          const n2 = nodeMap[allIds[j]];
          const dx = n2.targetX - n1.targetX;
          const dy = n2.targetY - n1.targetY;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < MIN_DIST && dist > 0) {
            const overlap = (MIN_DIST - dist) / 2;
            const nx = dx / dist;
            const ny = dy / dist;
            if (!n1.isHub) { n1.targetX -= nx * overlap; n1.targetY -= ny * overlap; }
            if (!n2.isHub) { n2.targetX += nx * overlap; n2.targetY += ny * overlap; }
          }
        }
      }
    }

    // Clamp to available viewport bounds
    allIds.forEach(id => {
      const n = nodeMap[id];
      if (n.isHub) return;
      n.targetX = Math.max(70, Math.min(availW - 70, n.targetX));
      n.targetY = Math.max(70, Math.min(H - 70, n.targetY));

      if (n.x === 0 && n.y === 0) {
        n.x = cx;
        n.y = cy;
      }
    });

    // Hub initial position
    if (nodeMap[HUB_ID].x === 0 && nodeMap[HUB_ID].y === 0) {
      nodeMap[HUB_ID].x = cx;
      nodeMap[HUB_ID].y = cy;
    }
  }

  // ═══════════════════════════════════════════════════════════
  //  GALAXY STARFIELD
  // ═══════════════════════════════════════════════════════════
  const stars = [];
  const STAR_COUNT = 180;

  function initStars() {
    stars.length = 0;
    for (let i = 0; i < STAR_COUNT; i++) {
      stars.push({
        x: Math.random() * W,
        y: Math.random() * H,
        size: Math.random() * 1.5 + 0.3,
        baseAlpha: Math.random() * 0.4 + 0.1,
        twinkleSpeed: Math.random() * 0.002 + 0.0008,
        vx: (Math.random() - 0.5) * 0.1,
        vy: (Math.random() - 0.5) * 0.1,
        phase: Math.random() * Math.PI * 2,
        color: Math.random() < 0.25 ? '#60a5fa' : Math.random() < 0.1 ? '#c084fc' : '#ffffff',
      });
    }
  }

  function drawStarfield(t) {
    stars.forEach(s => {
      s.x += s.vx;
      s.y += s.vy;
      if (s.x < 0) s.x = W; if (s.x > W) s.x = 0;
      if (s.y < 0) s.y = H; if (s.y > H) s.y = 0;

      const twinkle = 0.5 + 0.5 * Math.sin(t * s.twinkleSpeed + s.phase);
      const alpha = s.baseAlpha * twinkle;

      ctx.beginPath();
      ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
      ctx.fillStyle = s.color;
      ctx.globalAlpha = alpha;
      ctx.fill();
      ctx.globalAlpha = 1;

      if (s.size > 1.2) {
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size * 2.5, 0, Math.PI * 2);
        ctx.fillStyle = s.color;
        ctx.globalAlpha = alpha * 0.2;
        ctx.fill();
        ctx.globalAlpha = 1;
      }
    });
  }

  // ═══════════════════════════════════════════════════════════
  //  DATA PARTICLES
  // ═══════════════════════════════════════════════════════════
  const dataParticles = [];
  const MAX_PARTICLES = 70;

  function spawnParticle(fromId, toId, color, speed) {
    if (dataParticles.length > MAX_PARTICLES) return;
    dataParticles.push({
      fromId, toId,
      progress: 0,
      speed: speed || (0.003 + Math.random() * 0.004),
      color: color || 'rgba(168, 85, 247, 0.85)',
      size: 1.6 + Math.random() * 1.2,
      alive: true,
    });
  }

  function updateParticles() {
    for (let i = dataParticles.length - 1; i >= 0; i--) {
      const dp = dataParticles[i];
      dp.progress += dp.speed;
      if (dp.progress >= 1) { dataParticles.splice(i, 1); }
    }
  }

  function drawParticles() {
    dataParticles.forEach(dp => {
      const from = nodeMap[dp.fromId];
      const to = nodeMap[dp.toId];
      if (!from || !to) return;
      const x = from.x + (to.x - from.x) * dp.progress;
      const y = from.y + (to.y - from.y) * dp.progress;
      const alpha = dp.progress < 0.1 ? dp.progress / 0.1 : dp.progress > 0.9 ? (1 - dp.progress) / 0.1 : 1;

      ctx.beginPath();
      ctx.arc(x, y, dp.size, 0, Math.PI * 2);
      ctx.fillStyle = dp.color.replace(/[\d.]+\)$/, (alpha * 0.95) + ')');
      ctx.fill();

      // Trail
      const trailP = Math.max(0, dp.progress - 0.07);
      const tx = from.x + (to.x - from.x) * trailP;
      const ty = from.y + (to.y - from.y) * trailP;
      ctx.beginPath();
      ctx.moveTo(tx, ty);
      ctx.lineTo(x, y);
      ctx.strokeStyle = dp.color.replace(/[\d.]+\)$/, (alpha * 0.4) + ')');
      ctx.lineWidth = dp.size * 0.6;
      ctx.stroke();
    });
  }

  let lastSpawn = 0;
  function autoSpawn(t) {
    if (t - lastSpawn > 160) {
      lastSpawn = t;
      const conn = connections[Math.floor(Math.random() * connections.length)];
      const toNode = nodeMap[conn.to];
      if (!toNode) return;
      const color = roleColors[toNode.role].glow.replace('0.5', '0.85').replace('0.6', '0.85');
      // Alternate direction for a bi-directional living web effect
      if (Math.random() < 0.5) {
        spawnParticle(conn.from, conn.to, color);
      } else {
        spawnParticle(conn.to, conn.from, color);
      }
    }
  }

  // ═══════════════════════════════════════════════════════════
  //  SELECTION & HIGHLIGHTING
  // ═══════════════════════════════════════════════════════════
  let selectedAgentId = null;
  let highlightChain = new Set();
  let highlightConns = new Set();
  let dimFactor = 1;
  let targetDimFactor = 1;

  function playAgentAudioPing(freq = 780, decay = 0.09) {
    try {
      if (typeof playClickSound === 'function') {
        playClickSound(freq, decay, 0.12);
        return;
      }
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      if (!window._agentAudioCtx) window._agentAudioCtx = new AudioCtx();
      const ctx = window._agentAudioCtx;
      if (ctx.state === 'suspended') ctx.resume();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      gain.gain.setValueAtTime(0.12, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + decay);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + decay);
    } catch (e) {}
  }

  function selectAgent(agentId) {
    if (agentId === HUB_ID || selectedAgentId === agentId) return;

    selectedAgentId = agentId;
    highlightChain.clear();
    highlightConns.clear();

    highlightChain.add(agentId);
    highlightChain.add(HUB_ID);
    highlightConns.add(HUB_ID + '->' + agentId);

    targetDimFactor = 0.15;

    // Feature 8: Audio Soundscape for Member Select
    playAgentAudioPing(820, 0.12);

    // Feature 2: Luminous particle burst pulse along connection line
    const col = roleColors[nodeMap[agentId].role].main;
    for (let i = 0; i < 8; i++) {
      setTimeout(() => {
        spawnParticle(HUB_ID, agentId, `rgba(${hexToRgb(col)}, 0.95)`, 0.012 + Math.random() * 0.008);
        spawnParticle(agentId, HUB_ID, `rgba(${hexToRgb(col)}, 0.8)`, 0.01 + Math.random() * 0.006);
      }, i * 45);
    }
  }

  function deselectAgent() {
    selectedAgentId = null;
    highlightChain.clear();
    highlightConns.clear();
    targetDimFactor = 1;
  }

  function hexToRgb(hex) {
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    return `${r}, ${g}, ${b}`;
  }

  // ═══════════════════════════════════════════════════════════
  //  DRAWING — CONNECTIONS
  // ═══════════════════════════════════════════════════════════
  function drawConnections(t) {
    connections.forEach(conn => {
      const from = nodeMap[conn.from];
      const to = nodeMap[conn.to];
      if (from.entryProgress < 0.2 || to.entryProgress < 0.2) return;

      const connKey = conn.from + '->' + conn.to;
      const isHighlighted = highlightConns.has(connKey);
      const isAnySelected = selectedAgentId !== null;

      let alpha, lineWidth, color;

      if (isAnySelected) {
        if (isHighlighted) {
          alpha = 0.88 + 0.12 * Math.sin(t * 0.003);
          lineWidth = 2.4;
          color = roleColors[to.role].main;
        } else {
          alpha = 0.04;
          lineWidth = 0.5;
          color = '#64748b';
        }
      } else {
        alpha = 0.18 + 0.04 * Math.sin(t * 0.001 + to.pulsePhase);
        lineWidth = 0.8;
        color = '#64748b';
      }

      ctx.beginPath();
      ctx.moveTo(from.x, from.y);
      ctx.lineTo(to.x, to.y);
      ctx.strokeStyle = isHighlighted ? `rgba(${hexToRgb(color)}, ${alpha})` : `rgba(148, 163, 184, ${alpha})`;
      ctx.lineWidth = lineWidth;
      ctx.stroke();

      if (isHighlighted) {
        ctx.beginPath();
        ctx.moveTo(from.x, from.y);
        ctx.lineTo(to.x, to.y);
        ctx.strokeStyle = `rgba(${hexToRgb(color)}, ${alpha * 0.3})`;
        ctx.lineWidth = lineWidth + 6;
        ctx.stroke();
      }
    });
  }

  // ═══════════════════════════════════════════════════════════
  //  DRAWING — NODES (Enhanced Visual Aesthetics)
  // ═══════════════════════════════════════════════════════════
  function drawNode(node, t) {
    if (node.entryProgress < 0.01) return;

    const isAnySelected = selectedAgentId !== null;
    const isInChain = highlightChain.has(node.id);
    const isSelected = selectedAgentId === node.id;
    const colors = roleColors[node.role] || roleColors.hub;

    let nodeAlpha = node.entryProgress;
    if (isAnySelected && !isInChain) {
      nodeAlpha *= dimFactor;
    }

    const baseRadius = node.radius * node.entryProgress;
    const hoverScale = node.hovered ? 1.15 : 1;
    const selectScale = isSelected ? 1.22 : 1;
    const pulseScale = 1 + 0.02 * Math.sin(t * 0.002 + node.pulsePhase);
    const r = baseRadius * hoverScale * selectScale * pulseScale;

    // Glow Aura on hover/select/hub
    if (isSelected || node.hovered || node.isHub) {
      const glowSize = node.isHub ? 2.8 : 2.2;
      const glowAlpha = node.isHub ? 0.25 : 0.4;
      const grad = ctx.createRadialGradient(node.x, node.y, r * 0.5, node.x, node.y, r * glowSize);
      grad.addColorStop(0, colors.glow.replace(/[\d.]+\)$/, (glowAlpha * nodeAlpha) + ')'));
      grad.addColorStop(1, 'transparent');
      ctx.beginPath();
      ctx.arc(node.x, node.y, r * glowSize, 0, Math.PI * 2);
      ctx.fillStyle = grad;
      ctx.fill();
    }

    // Clean Glass Node Body
    const bgGrad = ctx.createRadialGradient(node.x - r * 0.2, node.y - r * 0.2, 0, node.x, node.y, r);
    bgGrad.addColorStop(0, `rgba(${hexToRgb(colors.main)}, ${0.35 * nodeAlpha})`);
    bgGrad.addColorStop(0.4, `rgba(18, 26, 46, ${0.95 * nodeAlpha})`);
    bgGrad.addColorStop(1, `rgba(6, 10, 20, ${0.98 * nodeAlpha})`);
    ctx.beginPath();
    ctx.arc(node.x, node.y, r, 0, Math.PI * 2);
    ctx.fillStyle = bgGrad;
    ctx.fill();

    // Border Ring
    const ringPulse = isSelected ? (0.9 + 0.1 * Math.sin(t * 0.004)) : (node.hovered ? 0.95 : (node.isHub ? 0.85 : 0.7));
    ctx.beginPath();
    ctx.arc(node.x, node.y, r, 0, Math.PI * 2);
    ctx.strokeStyle = colors.ring.replace(/[\d.]+\)$/, (ringPulse * nodeAlpha) + ')');
    ctx.lineWidth = isSelected ? 2.8 : (node.hovered ? 2 : (node.isHub ? 2 : 1.4));
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(node.x, node.y, r * 0.88, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(${hexToRgb(colors.main)}, ${nodeAlpha * 0.28})`;
    ctx.lineWidth = 1;
    ctx.stroke();

    // Hub: double segmented orbit ring
    if (node.isHub) {
      ctx.save();
      ctx.translate(node.x, node.y);
      ctx.rotate(-t * 0.0005);
      ctx.beginPath();
      ctx.arc(0, 0, r * 1.5, 0, Math.PI * 2);
      ctx.strokeStyle = colors.ring.replace(/[\d.]+\)$/, (0.35 * nodeAlpha) + ')');
      ctx.lineWidth = 1;
      ctx.setLineDash([6, 8]);
      ctx.stroke();
      ctx.restore();
    }

    // Status reticle dot (not for hub)
    if (!node.isHub) {
      const statusAngle = -Math.PI / 4;
      const statusX = node.x + Math.cos(statusAngle) * (r * 0.85);
      const statusY = node.y + Math.sin(statusAngle) * (r * 0.85);
      ctx.beginPath();
      ctx.arc(statusX, statusY, Math.max(2.8, r * 0.14), 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${hexToRgb(colors.main)}, ${nodeAlpha * 0.95})`;
      ctx.fill();
    }

    // Initials / label inside circle
    const label = node.isHub ? '⬡' : getInitials(node.name);
    const fontSize = node.isHub ? r * 0.55 : r * 0.5;
    ctx.font = `${node.isHub ? 400 : (node.role === 'lead' ? 600 : 500)} ${fontSize}px 'Plus Jakarta Sans', sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = `rgba(${hexToRgb(colors.main)}, ${nodeAlpha * (isInChain || !isAnySelected ? 0.98 : 0.4)})`;
    ctx.fillText(label, node.x, node.y + (node.isHub ? 1 : 0));

    // Name below node
    const nameSize = node.isHub ? Math.max(11, r * 0.38) : Math.max(9, r * 0.42);
    ctx.font = `${node.isHub ? 700 : 500} ${nameSize}px 'Plus Jakarta Sans', sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillStyle = `rgba(248, 250, 252, ${nodeAlpha * 0.92 * (isInChain || !isAnySelected ? 1 : 0.25)})`;
    ctx.fillText(node.name, node.x, node.y + r + 7);

    // Role badge (not for hub)
    if (!node.isHub) {
      const roleTag = node.role.toUpperCase();
      ctx.font = `700 ${Math.max(7, r * 0.28)}px 'Share Tech Mono', monospace`;
      ctx.fillStyle = `rgba(${hexToRgb(colors.main)}, ${nodeAlpha * 0.7 * (isInChain || !isAnySelected ? 1 : 0.2)})`;
      ctx.fillText(roleTag, node.x, node.y + r + 22);
    }
  }

  function getInitials(name) {
    return name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);
  }

  // ═══════════════════════════════════════════════════════════
  //  MOUSE INTERACTION
  // ═══════════════════════════════════════════════════════════
  let mouseX = 0, mouseY = 0;
  let hoveredAgent = null;
  let leftPanelOpen = false;

  function onMouseMove(e) {
    mouseX = e.clientX;
    mouseY = e.clientY;
    checkHover();
  }

  function onCanvasClick(e) {
    mouseX = e.clientX;
    mouseY = e.clientY;
    const clicked = getNodeUnderMouse();
    if (clicked && !clicked.isHub) {
      selectAgent(clicked.id);
      openLeftPanel(clicked);
    } else {
      deselectAgent();
    }
  }

  function onCanvasTouch(e) {
    const touch = e.touches[0];
    mouseX = touch.clientX;
    mouseY = touch.clientY;
    const clicked = getNodeUnderMouse();
    if (clicked && !clicked.isHub) {
      selectAgent(clicked.id);
      openLeftPanel(clicked);
    } else {
      deselectAgent();
    }
  }

  function getNodeUnderMouse() {
    let closest = null;
    let closestDist = Infinity;
    const allNodes = [nodeMap[HUB_ID], ...agents.map(a => nodeMap[a.id])];
    allNodes.forEach(n => {
      const dx = n.x - mouseX;
      const dy = n.y - mouseY;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < n.radius * 1.8 && dist < closestDist) {
        closest = n;
        closestDist = dist;
      }
    });
    return closest;
  }

  function checkHover() {
    hoveredAgent = getNodeUnderMouse();
    const allNodes = [nodeMap[HUB_ID], ...agents.map(a => nodeMap[a.id])];
    allNodes.forEach(n => { n.hovered = false; });

    if (hoveredAgent) {
      hoveredAgent.hovered = true;
      canvas.style.cursor = hoveredAgent.isHub ? 'default' : 'pointer';
      if (!hoveredAgent.isHub && !leftPanelOpen) {
        showTooltip(hoveredAgent);
      } else {
        hideTooltip();
      }
    } else {
      canvas.style.cursor = 'default';
      hideTooltip();
    }
  }

  // ═══════════════════════════════════════════════════════════
  //  HOVER TOOLTIP
  // ═══════════════════════════════════════════════════════════
  function showTooltip(node) {
    if (!tooltip) return;
    const roleClass = `agents-tooltip-role--${node.role}`;
    tooltip.innerHTML = `
      <div class="agents-tooltip-inner">
        <div class="agents-tooltip-name">${node.name}</div>
        <div class="agents-tooltip-role ${roleClass}">${node.role.toUpperCase()} // ${node.branch}</div>
        <div class="agents-tooltip-hint">CLICK TO VIEW DOSSIER</div>
      </div>
    `;
    let px = node.x + node.radius + 16;
    let py = node.y - 22;
    if (px + 180 > W) px = node.x - node.radius - 196;
    if (py + 70 > H) py = H - 80;
    if (py < 10) py = 10;
    tooltip.style.left = px + 'px';
    tooltip.style.top = py + 'px';
    tooltip.classList.add('visible');
  }

  function hideTooltip() {
    if (tooltip) tooltip.classList.remove('visible');
  }

  // ═══════════════════════════════════════════════════════════
  //  LEFT-SIDE DOSSIER PANEL
  // ═══════════════════════════════════════════════════════════
  function openLeftPanel(node) {
    if (!leftPanel || !leftPanelBody) return;
    hideTooltip();

    const colors = roleColors[node.role] || roleColors.hub;

    if (node.isHub) {
      leftPanelBody.innerHTML = `
        <div class="overlay-header">
          <span class="overlay-tag">CYBER_CLUB // TEAM_DIRECTORY</span>
          <button id="agents-panel-close-btn" class="overlay-close" aria-label="Close Dossier">
            <span class="close-label">EXIT DOSSIER</span>
            <span class="close-cross"></span>
          </button>
        </div>

        <div class="overlay-body">
          <div class="agents-panel-header">
            <div class="agents-panel-photo-container" style="--agent-color: ${colors.main};">
              <div class="agents-panel-photo">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/>
                </svg>
              </div>
              <div class="agents-panel-photo-scanline"></div>
            </div>
            <div class="agents-panel-title">
              <h2 class="overlay-title">CLUB MEMBERS</h2>
              <span class="overlay-subtitle">SDMCET CYBERSECURITY CLUB</span>
            </div>
          </div>

          <div class="overlay-divider"></div>

          <div class="agents-panel-specs">
            <div class="agents-spec-item">
              <span class="agents-spec-label">TOTAL MEMBERS</span>
              <span class="agents-spec-val">15 ACTIVE MEMBERS</span>
            </div>
            <div class="agents-spec-item">
              <span class="agents-spec-label">DEPARTMENTS</span>
              <span class="agents-spec-val text-active">CSE & ECE</span>
            </div>
          </div>

          <div class="overlay-details">
            Interactive member directory of the SDMCET Cybersecurity Club. Select any member node in the constellation to view their profile and specialization.
          </div>
        </div>
      `;
    } else {
      leftPanelBody.innerHTML = `
        <div class="overlay-header">
          <span class="overlay-tag">CYBER_CLUB // MEMBER_PROFILE</span>
          <button id="agents-panel-close-btn" class="overlay-close" aria-label="Close Dossier">
            <span class="close-label">EXIT DOSSIER</span>
            <span class="close-cross"></span>
          </button>
        </div>

        <div class="overlay-body">
          <div class="agents-panel-header">
            <div class="agents-panel-photo-container" style="--agent-color: ${colors.main};">
              <div class="agents-panel-photo">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                  <circle cx="12" cy="7" r="4"></circle>
                </svg>
              </div>
              <div class="agents-panel-photo-scanline"></div>
            </div>
            <div class="agents-panel-title">
              <h2 class="overlay-title">${node.name}</h2>
              <span class="overlay-subtitle">${node.role.toUpperCase()} // ${node.branch} (${node.year})</span>
            </div>
          </div>

          <div class="overlay-divider"></div>

          <div class="agents-panel-specs">
            <div class="agents-spec-item">
              <span class="agents-spec-label">ASSIGNED DOMAIN</span>
              <span class="agents-spec-val">${node.operation}</span>
            </div>
            <div class="agents-spec-item">
              <span class="agents-spec-label">PRIMARY SPECIALIZATION</span>
              <span class="agents-spec-val">${node.specialization}</span>
            </div>
          </div>

          <div class="overlay-details">
            "${node.description}"
          </div>

          <div class="agents-social-actions">
            <a href="${node.github || 'https://github.com'}" target="_blank" rel="noopener" class="agents-social-btn" aria-label="GitHub Profile">
              <svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.477 2 2 6.477 2 12c0 4.42 2.865 8.166 6.839 9.489.5.092.682-.217.682-.482 0-.237-.009-.866-.013-1.7-2.782.604-3.369-1.34-3.369-1.34-.454-1.156-1.11-1.463-1.11-1.463-.908-.62.069-.608.069-.608 1.003.07 1.531 1.03 1.531 1.03.892 1.529 2.341 1.087 2.91.831.092-.646.35-1.086.636-1.336-2.22-.253-4.555-1.11-4.555-4.943 0-1.091.39-1.984 1.029-2.683-.103-.253-.446-1.27.098-2.647 0 0 .84-.269 2.75 1.025A9.578 9.578 0 0 1 12 6.836a9.59 9.59 0 0 1 2.504.337c1.909-1.294 2.747-1.025 2.747-1.025.546 1.377.203 2.394.1 2.647.64.699 1.028 1.592 1.028 2.683 0 3.842-2.339 4.687-4.566 4.935.359.309.678.919.678 1.852 0 1.336-.012 2.415-.012 2.743 0 .267.18.578.688.48C19.138 20.163 22 16.418 22 12c0-5.523-4.477-10-10-10z"/></svg>
              <span>GITHUB</span>
            </a>
            <a href="${node.linkedin || 'https://linkedin.com'}" target="_blank" rel="noopener" class="agents-social-btn" aria-label="LinkedIn Profile">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6z"/><rect x="2" y="9" width="4" height="12"/><circle cx="4" cy="4" r="2"/></svg>
              <span>LINKEDIN</span>
            </a>
          </div>
        </div>
      `;
    }

    // Re-bind panel close button
    const closeBtn = document.getElementById('agents-panel-close-btn');
    if (closeBtn) {
      closeBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        closeLeftPanel();
      });
    }

    leftPanel.classList.add('visible');
    leftPanelOpen = true;
  }

  function closeLeftPanel() {
    if (!leftPanel) return;
    leftPanel.classList.remove('visible');
    leftPanelOpen = false;
    deselectAgent();
  }

  // ═══════════════════════════════════════════════════════════
  //  ENTRY ANIMATION — Staggered outward from center
  // ═══════════════════════════════════════════════════════════
  const entryOrder = [
    HUB_ID,
    'rajkishori',
    'akshil', 'chaitanya', 'sumedh', 'praveen', 'pragati', 'divyansh',
    'ananya', 'satvik', 'shree', 'sujal', 'swapnil', 'tejashwini',
    'harshit', 'karthik'
  ];
  const entryDelay = 80;
  const entryDuration = 600;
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
        const raw = nodeElapsed / entryDuration;
        node.entryProgress = 1 - Math.pow(1 - raw, 3); // easeOutCubic
      }
    });
  }

  // ═══════════════════════════════════════════════════════════
  //  MAIN RENDER LOOP
  // ═══════════════════════════════════════════════════════════
  function render(t) {
    ctx.clearRect(0, 0, W, H);

    updateEntryAnimation(t);
    dimFactor += (targetDimFactor - dimFactor) * 0.06;

    // Micro-floating sway
    const allIds = [HUB_ID, ...agents.map(a => a.id)];
    allIds.forEach(id => {
      const n = nodeMap[id];
      const ampX = n.isHub ? 1 : (n.role === 'lead' ? 2.5 : n.role === 'operations' ? 4 : 5.5);
      const ampY = n.isHub ? 1.5 : (n.role === 'lead' ? 3.5 : n.role === 'operations' ? 5 : 6.5);
      const floatX = Math.sin(t * 0.001 + n.pulsePhase) * ampX;
      const floatY = Math.cos(t * 0.0013 + n.pulsePhase * 1.4) * ampY;
      const curTargetX = n.targetX + floatX;
      const curTargetY = n.targetY + floatY;
      n.x += (curTargetX - n.x) * 0.06;
      n.y += (curTargetY - n.y) * 0.06;
    });

    // Background is transparent — zoomed main page shows through
    drawConnections(t);

    autoSpawn(t);
    updateParticles();
    drawParticles();

    // Draw nodes (hub last so it's on top)
    const sortedAgents = [...agents].sort((a, b) => {
      if (a.role === 'lead') return 1;
      if (b.role === 'lead') return -1;
      return 0;
    });
    sortedAgents.forEach(a => drawNode(nodeMap[a.id], t));
    drawNode(nodeMap[HUB_ID], t);

    animFrameId = requestAnimationFrame(render);
  }

  // ═══════════════════════════════════════════════════════════
  //  OVERLAY OPEN / CLOSE
  // ═══════════════════════════════════════════════════════════
  function openOverlay(originEl) {
    if (isOpen) return;
    isOpen = true;

    // Clear any inline styles left from a previous close (fixes black screen on re-open)
    overlay.style.opacity = '';
    overlay.style.visibility = '';

    // Calculate origin point from trigger button
    let originX = '50%';
    let originY = '50%';
    if (originEl) {
      const rect = originEl.getBoundingClientRect();
      originX = ((rect.left + rect.width / 2) / window.innerWidth * 100) + '%';
      originY = ((rect.top + rect.height / 2) / window.innerHeight * 100) + '%';
    }

    overlay.style.setProperty('--origin-x', originX);
    overlay.style.setProperty('--origin-y', originY);

    // Reset state
    entryStartTime = 0;
    selectedAgentId = null;
    highlightChain.clear();
    highlightConns.clear();
    dimFactor = 1;
    targetDimFactor = 1;
    dataParticles.length = 0;
    lastSpawn = 0;

    // Zoom the main page toward the AGENTS node (works for both HUD and navbar triggers)
    if (typeof state !== 'undefined' && state.zoom) {
      const nodeX = 0.12 * window.innerWidth;
      const nodeY = 0.76 * window.innerHeight;
      const availW = Math.max(300, window.innerWidth - (window.innerWidth > 640 ? 420 : 0));
      const targetCenterX = availW * 0.45;
      const targetCenterY = window.innerHeight * 0.50;
      const zoomScale = 1.35;
      state.zoom.targetScale = zoomScale;
      state.zoom.targetX = targetCenterX - (nodeX * zoomScale);
      state.zoom.targetY = targetCenterY - (nodeY * zoomScale);
      state.activeRoom = 'agents';
    }

    // Fade out ALL HUD nodes (including AGENTS) and cinematic title
    document.querySelectorAll('.nav-node').forEach(n => {
      n.style.transition = 'opacity 0.4s ease';
      n.style.opacity = '0';
      n.style.pointerEvents = 'none';
    });
    
    const titleContainer = document.getElementById('cinematic-title-container');
    if (titleContainer) {
      titleContainer.style.transition = 'opacity 0.4s ease';
      titleContainer.style.opacity = '0';
      titleContainer.style.pointerEvents = 'none';
    }

    resizeCanvas();
    initStars();

    // Reset node positions
    const allIds = [HUB_ID, ...agents.map(a => a.id)];
    allIds.forEach(id => {
      nodeMap[id].x = cx || W / 2;
      nodeMap[id].y = cy || H / 2;
      nodeMap[id].entryProgress = 0;
      nodeMap[id].hovered = false;
      nodeMap[id].selected = false;
    });

    // Open left panel with hub info by default
    openLeftPanel(nodeMap[HUB_ID]);

    overlay.classList.remove('collapsing', 'open');
    overlay.classList.add('expanding');
    
    // We do NOT need the 720ms timeout for 'open' since there's no clip-path radial animation anymore.
    // It's just a fade in. We can just set it to 'open' directly.
    setTimeout(() => {
      if (isOpen) {
        overlay.classList.remove('expanding');
        overlay.classList.add('open');
      }
    }, 50);

    // Start render
    if (animFrameId) cancelAnimationFrame(animFrameId);
    animFrameId = requestAnimationFrame(render);

    // Add event listeners
    canvas.addEventListener('mousemove', onMouseMove);
    canvas.addEventListener('click', onCanvasClick);
    canvas.addEventListener('touchstart', onCanvasTouch);

    // Prevent body scroll
    document.body.style.overflow = 'hidden';
  }

  function closeOverlay() {
    if (!isOpen) return;
    isOpen = false;

    // Close dossier panel first
    closeLeftPanel();
    deselectAgent();
    hideTooltip();

    overlay.classList.remove('expanding', 'open');
    overlay.classList.add('collapsing');
    
    // Tell app.js to zoom out and reset active room
    window.dispatchEvent(new Event('agentsOverlayClosed'));

    // Restore other HUD nodes and cinematic title
    document.querySelectorAll('.nav-node').forEach(n => {
      n.style.opacity = '1';
      n.style.pointerEvents = 'auto';
    });
    
    const titleContainer = document.getElementById('cinematic-title-container');
    if (titleContainer) {
      titleContainer.style.opacity = '1';
      titleContainer.style.pointerEvents = 'auto';
    }

    // Remove event listeners
    canvas.removeEventListener('mousemove', onMouseMove);
    canvas.removeEventListener('click', onCanvasClick);
    canvas.removeEventListener('touchstart', onCanvasTouch);

    // Stop animation and hide after collapse animation
    if (animFrameId) {
      cancelAnimationFrame(animFrameId);
      animFrameId = null;
    }

    setTimeout(() => {
      overlay.classList.remove('collapsing');
      // Use inline styles to hide — these will be cleared in openOverlay
      overlay.style.opacity = '0';
      overlay.style.visibility = 'hidden';
      document.body.style.overflow = '';
    }, 350);
  }

  // ═══════════════════════════════════════════════════════════
  //  EVENT BINDINGS
  // ═══════════════════════════════════════════════════════════
  if (triggerNav) {
    triggerNav.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      openOverlay(triggerNav);
    });
  }

  if (triggerHud) {
    triggerHud.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      openOverlay(triggerHud);
    });
  }

  if (closeOverlayBtn) {
    closeOverlayBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      closeOverlay();
    });
  }

  if (panelCloseBtn) {
    panelCloseBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      deselectAgent();
    });
  }

  window.addEventListener('closeAgentsOverlay', () => {
    if (isOpen) {
      if (selectedAgentId !== null) {
        deselectAgent();
      } else {
        closeOverlay();
      }
    }
  });

  // Handle resize while open
  window.addEventListener('resize', () => {
    if (isOpen) {
      resizeCanvas();
      initStars();
    }
  });

})();
