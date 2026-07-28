/* -------------------------------------------------------------
   AGENTS PAGE — GALAXY NETWORK WEB ENGINE
   Organic Constellation Web Visualization with 15 Agents,
   Subtle Connection Lines, High-Aesthetic Nodes,
   Overlap-Free Dynamic Layout, and Non-Blocking Side Dossier Card.
   ------------------------------------------------------------- */

(function () {
  'use strict';

  // ═══════════════════════════════════════════════════════════
  //  15 AGENT ROSTER (No Nicknames / Codenames)
  // ═══════════════════════════════════════════════════════════
  const agents = [
    {
      id: 'rajkishori', name: 'Rajkishori',
      branch: 'CSE', year: '4th Year', role: 'lead', reportsTo: null,
      operation: 'Command & Control Division',
      specialization: 'Strategic Operations & Leadership',
      description: 'Supreme commander of Anonymous Cyber Club operations. Orchestrates division-wide initiatives, oversees agent deployment, and maintains operational integrity across all club units.',
    },
    {
      id: 'akshil', name: 'Akshil Patel',
      branch: 'CSE', year: '3rd Year', role: 'operations', reportsTo: 'rajkishori',
      operation: 'Offensive Security Unit',
      specialization: 'Red Team Ops & Penetration Testing',
      description: 'Leads offensive security operations and red team exercises. Specializes in vulnerability discovery, exploit analysis, and hardening club infrastructure against cyber threats.',
    },
    {
      id: 'chaitanya', name: 'Chaitanya Bharadwaj',
      branch: 'CSE', year: '3rd Year', role: 'operations', reportsTo: 'rajkishori',
      operation: 'Network Defense Unit',
      specialization: 'Network Security & Firewall Architecture',
      description: 'Architect of the club\'s network defense posture. Manages intrusion detection systems, traffic analysis, and implements layered defense protocols across all connected nodes.',
    },
    {
      id: 'sumedh', name: 'Sumedh Ambedkar',
      branch: 'CSE', year: '3rd Year', role: 'operations', reportsTo: 'rajkishori',
      operation: 'Cryptography Division',
      specialization: 'Cryptanalysis & Key Management',
      description: 'Head of cryptographic operations. Develops encryption protocols, manages secure key exchange systems, and conducts cryptanalysis workshops for club members.',
    },
    {
      id: 'praveen', name: 'Praveen',
      branch: 'CSE', year: '3rd Year', role: 'operations', reportsTo: 'rajkishori',
      operation: 'Digital Forensics Unit',
      specialization: 'Incident Response & Memory Analysis',
      description: 'Leads digital forensics and incident response operations. Expert in evidence acquisition, memory forensics, and reverse-engineering suspicious payloads.',
    },
    {
      id: 'pragati', name: 'Pragati',
      branch: 'CSE', year: '3rd Year', role: 'operations', reportsTo: 'rajkishori',
      operation: 'Security Awareness Unit',
      specialization: 'OSINT & Social Engineering Defense',
      description: 'Directs security awareness campaigns and OSINT operations. Trains agents to recognize social engineering vectors and conducts open-source intelligence research.',
    },
    {
      id: 'divyansh', name: 'Divyansh',
      branch: 'CSE', year: '3rd Year', role: 'operations', reportsTo: 'rajkishori',
      operation: 'Cloud Security Unit',
      specialization: 'Cloud Infrastructure & DevSecOps',
      description: 'Secures cloud infrastructure and implements DevSecOps pipelines. Audits container security, manages IAM policies, and ensures compliance across deployed services.',
    },
    {
      id: 'ananya', name: 'Ananya',
      branch: 'CSE', year: '3rd Year', role: 'operations', reportsTo: 'rajkishori',
      operation: 'Web Application Security Unit',
      specialization: 'OWASP Vulnerability Audit',
      description: 'Specializes in web application security, API security testing, and OWASP Top 10 mitigation strategies to ensure secure web services across all club platforms.',
    },
    {
      id: 'satvik', name: 'Satvik Chincholi',
      branch: 'CSE', year: '3rd Year', role: 'operations', reportsTo: 'rajkishori',
      operation: 'Systems Security Unit',
      specialization: 'Kernel Security & Hardening',
      description: 'Focuses on low-level systems security, operating system hardening, and memory protection mechanisms to safeguard core club server infrastructure.',
    },
    {
      id: 'shree', name: 'Shree Kalburgi',
      branch: 'CSE', year: '3rd Year', role: 'operations', reportsTo: 'rajkishori',
      operation: 'Security Engineering Unit',
      specialization: 'Secure Software Architecture',
      description: 'Drives secure coding standards and software architecture practices. Conducts code reviews and implements automated static and dynamic security testing tools.',
    },
    {
      id: 'sujal', name: 'Sujal',
      branch: 'CSE', year: '3rd Year', role: 'operations', reportsTo: 'rajkishori',
      operation: 'Exploit Development Unit',
      specialization: 'Vulnerability Research',
      description: 'Researches zero-day vulnerability classes, buffer overflows, and binary exploitation techniques to educate members on defensive patching strategies.',
    },
    {
      id: 'swapnil', name: 'Swapnil Ganji',
      branch: 'CSE', year: '3rd Year', role: 'operations', reportsTo: 'rajkishori',
      operation: 'Threat Intelligence Unit',
      specialization: 'Threat Recon & Attack Surface Audit',
      description: 'Monitors global threat feeds, maps attack surfaces, and provides actionable intelligence briefings to prepare operational teams for active defense scenarios.',
    },
    {
      id: 'tejashwini', name: 'Tejashwini Kurkoti',
      branch: 'CSE', year: '3rd Year', role: 'operations', reportsTo: 'rajkishori',
      operation: 'Identity & Access Unit',
      specialization: 'IAM & Authentication Security',
      description: 'Manages identity governance, multi-factor authentication systems, and zero-trust access architecture to protect sensitive operational resources.',
    },
    {
      id: 'harshit', name: 'Harshit Jadhav',
      branch: 'ECE', year: '2nd Year', role: 'recruit', reportsTo: 'akshil',
      operation: 'Offensive Security Unit',
      specialization: 'Web Security & Bug Bounty',
      description: 'Junior operative under Offensive Security. Focuses on web application vulnerability research, reconnaissance, and participating in CTF competitions.',
    },
    {
      id: 'karthik', name: 'Karthik',
      branch: 'CSE', year: '2nd Year', role: 'recruit', reportsTo: 'chaitanya',
      operation: 'Network Defense Unit',
      specialization: 'Packet Analysis & Monitoring',
      description: 'Junior operative under Network Defense. Monitors network traffic patterns, assists with SIEM configuration, and supports incident triage during security events.',
    },
  ];

  // Connections
  const connections = [];
  agents.forEach(a => {
    if (a.reportsTo) {
      connections.push({ from: a.reportsTo, to: a.id });
    }
  });

  // ═══════════════════════════════════════════════════════════
  //  CANVAS & RESPONSIVE LAYOUT SETUP
  // ═══════════════════════════════════════════════════════════
  const canvas = document.getElementById('network-canvas');
  const ctx = canvas.getContext('2d');
  let W, H, cx, cy, layoutPadTop, layoutPadBottom;
  let dpr = window.devicePixelRatio || 1;

  function resize() {
    W = window.innerWidth;
    H = window.innerHeight;
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    canvas.style.width = W + 'px';
    canvas.style.height = H + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    layoutPadTop = 135;
    layoutPadBottom = 85;
    cx = W / 2;
    cy = layoutPadTop + (H - layoutPadTop - layoutPadBottom) / 2;
    positionNodes();
  }

  // ═══════════════════════════════════════════════════════════
  //  NODE POSITIONING — GUARANTEED OVERLAP-FREE LAYOUT
  // ═══════════════════════════════════════════════════════════
  const nodeMap = {};
  agents.forEach(a => {
    nodeMap[a.id] = {
      ...a,
      x: 0, y: 0,
      targetX: 0, targetY: 0,
      radius: a.role === 'lead' ? 26 : a.role === 'operations' ? 18 : 14,
      hovered: false,
      selected: false,
      entryProgress: 0,
      pulsePhase: Math.random() * Math.PI * 2,
    };
  });

  function positionNodes() {
    const usableH = H - layoutPadTop - layoutPadBottom;

    // Distribute Operations agents across 2 alternating rings
    const innerRx = Math.min(W * 0.22, 220);
    const innerRy = Math.min(usableH * 0.25, 170);

    const outerRx = Math.min(W * 0.38, 420);
    const outerRy = Math.min(usableH * 0.38, 280);

    // Lead at center
    nodeMap['rajkishori'].targetX = cx;
    nodeMap['rajkishori'].targetY = cy;

    // Inner Ring Ops (6 members)
    const innerOps = ['akshil', 'chaitanya', 'sumedh', 'praveen', 'pragati', 'divyansh'];
    innerOps.forEach((id, i) => {
      const angle = (Math.PI * 2 * i) / innerOps.length - Math.PI / 2;
      nodeMap[id].targetX = cx + Math.cos(angle) * innerRx;
      nodeMap[id].targetY = cy + Math.sin(angle) * innerRy;
    });

    // Outer Ring Ops (6 members, offset by 30° so they alternate with inner ring)
    const outerOps = ['ananya', 'satvik', 'shree', 'sujal', 'swapnil', 'tejashwini'];
    outerOps.forEach((id, i) => {
      const angle = (Math.PI * 2 * i) / outerOps.length - Math.PI / 2 + (Math.PI / 6);
      nodeMap[id].targetX = cx + Math.cos(angle) * outerRx;
      nodeMap[id].targetY = cy + Math.sin(angle) * outerRy;
    });

    // Recruits positioned outward from their unit lead
    const harshitLead = nodeMap['akshil'];
    if (harshitLead) {
      nodeMap['harshit'].targetX = harshitLead.targetX - 90;
      nodeMap['harshit'].targetY = harshitLead.targetY - 50;
    }

    const karthikLead = nodeMap['chaitanya'];
    if (karthikLead) {
      nodeMap['karthik'].targetX = karthikLead.targetX + 90;
      nodeMap['karthik'].targetY = karthikLead.targetY - 50;
    }

    // Force-relaxation pass to guarantee minimum 125px separation between every pair of nodes
    const MIN_DIST = 125;
    for (let pass = 0; pass < 20; pass++) {
      for (let i = 0; i < agents.length; i++) {
        for (let j = i + 1; j < agents.length; j++) {
          const n1 = nodeMap[agents[i].id];
          const n2 = nodeMap[agents[j].id];
          const dx = n2.targetX - n1.targetX;
          const dy = n2.targetY - n1.targetY;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (dist < MIN_DIST && dist > 0) {
            const overlap = (MIN_DIST - dist) / 2;
            const nx = dx / dist;
            const ny = dy / dist;

            if (agents[i].id !== 'rajkishori') {
              n1.targetX -= nx * overlap;
              n1.targetY -= ny * overlap;
            }
            if (agents[j].id !== 'rajkishori') {
              n2.targetX += nx * overlap;
              n2.targetY += ny * overlap;
            }
          }
        }
      }
    }

    // Clamp node targets to stay within viewport bounds with padding
    agents.forEach(a => {
      const n = nodeMap[a.id];
      const minX = 70;
      const maxX = W - 70;
      const minY = layoutPadTop + 25;
      const maxY = H - layoutPadBottom - 35;

      if (n.targetX < minX) n.targetX = minX;
      if (n.targetX > maxX) n.targetX = maxX;
      if (n.targetY < minY) n.targetY = minY;
      if (n.targetY > maxY) n.targetY = maxY;

      if (n.x === 0 && n.y === 0) {
        n.x = cx;
        n.y = cy;
      }
    });
  }

  // ═══════════════════════════════════════════════════════════
  //  ROLE COLORS
  // ═══════════════════════════════════════════════════════════
  const roleColors = {
    lead:       { main: '#f43f5e', glow: 'rgba(244, 63, 94, 0.6)',  dim: 'rgba(244, 63, 94, 0.15)', ring: 'rgba(244, 63, 94, 0.85)' },
    operations: { main: '#3b82f6', glow: 'rgba(59, 130, 246, 0.5)', dim: 'rgba(59, 130, 246, 0.14)', ring: 'rgba(59, 130, 246, 0.75)' },
    recruit:    { main: '#06b6d4', glow: 'rgba(6, 182, 212, 0.5)',  dim: 'rgba(6, 182, 212, 0.14)', ring: 'rgba(6, 182, 212, 0.75)' },
  };

  // ═══════════════════════════════════════════════════════════
  //  GALAXY STARFIELD BACKGROUND
  // ═══════════════════════════════════════════════════════════
  const stars = [];
  const STAR_COUNT = 160;

  function initGalaxyStars() {
    stars.length = 0;
    for (let i = 0; i < STAR_COUNT; i++) {
      stars.push({
        x: Math.random() * W,
        y: Math.random() * H,
        size: Math.random() * 1.5 + 0.3,
        baseAlpha: Math.random() * 0.4 + 0.1,
        twinkleSpeed: Math.random() * 0.002 + 0.0008,
        vx: (Math.random() - 0.5) * 0.12,
        vy: (Math.random() - 0.5) * 0.12,
        phase: Math.random() * Math.PI * 2,
        color: Math.random() < 0.25 ? '#60a5fa' : Math.random() < 0.1 ? '#c084fc' : '#ffffff'
      });
    }
  }

  function drawGalaxyStarfield(t) {
    stars.forEach(s => {
      s.x += s.vx;
      s.y += s.vy;
      if (s.x < 0) s.x = W;
      if (s.x > W) s.x = 0;
      if (s.y < 0) s.y = H;
      if (s.y > H) s.y = 0;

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
  //  ANIMATED DATA FLOW PARTICLES
  // ═══════════════════════════════════════════════════════════
  const dataParticles = [];
  const MAX_DATA_PARTICLES = 60;

  function spawnDataParticle(fromId, toId, color, speed) {
    if (dataParticles.length > MAX_DATA_PARTICLES) return;
    dataParticles.push({
      fromId, toId,
      progress: 0,
      speed: speed || (0.003 + Math.random() * 0.004),
      color: color || 'rgba(59, 130, 246, 0.85)',
      size: 1.6 + Math.random() * 1.2,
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
      ctx.fillStyle = dp.color.replace(/[\d.]+\)$/, (alpha * 0.95) + ')');
      ctx.fill();

      ctx.beginPath();
      const trailProgress = Math.max(0, dp.progress - 0.07);
      const tx = from.x + (to.x - from.x) * trailProgress;
      const ty = from.y + (to.y - from.y) * trailProgress;
      ctx.moveTo(tx, ty);
      ctx.lineTo(x, y);
      ctx.strokeStyle = dp.color.replace(/[\d.]+\)$/, (alpha * 0.4) + ')');
      ctx.lineWidth = dp.size * 0.6;
      ctx.stroke();
    });
  }

  let lastSpawn = 0;
  function autoSpawnParticles(t) {
    if (t - lastSpawn > 350) {
      lastSpawn = t;
      const conn = connections[Math.floor(Math.random() * connections.length)];
      const fromNode = nodeMap[conn.from];
      const color = roleColors[fromNode.role].glow.replace('0.5', '0.85').replace('0.6', '0.85');
      spawnDataParticle(conn.from, conn.to, color);
    }
  }

  // ═══════════════════════════════════════════════════════════
  //  SELECTION & HIGHLIGHTING
  // ═══════════════════════════════════════════════════════════
  let selectedAgentId = null;
  let highlightChain = new Set();
  let highlightConnections = new Set();
  let dimFactor = 1;
  let targetDimFactor = 1;

  function selectAgent(agentId) {
    if (selectedAgentId === agentId) return;

    selectedAgentId = agentId;
    highlightChain.clear();
    highlightConnections.clear();

    const agent = nodeMap[agentId];
    if (!agent) return;

    if (agent.role === 'lead') {
      agents.forEach(a => highlightChain.add(a.id));
      connections.forEach(c => highlightConnections.add(c.from + '->' + c.to));
    } else {
      highlightChain.add(agentId);
      let current = agent;
      while (current.reportsTo) {
        highlightChain.add(current.reportsTo);
        highlightConnections.add(current.reportsTo + '->' + current.id);
        current = nodeMap[current.reportsTo];
      }
      connections.forEach(c => {
        if (c.from === agentId) {
          highlightChain.add(c.to);
          highlightConnections.add(c.from + '->' + c.to);
        }
      });
    }

    targetDimFactor = 0.15;

    highlightConnections.forEach(key => {
      const [from, to] = key.split('->');
      const col = roleColors[nodeMap[from].role].main;
      for (let i = 0; i < 4; i++) {
        setTimeout(() => {
          spawnDataParticle(from, to, `rgba(${hexToRgb(col)}, 0.9)`, 0.008 + Math.random() * 0.006);
        }, i * 100);
      }
    });
  }

  function deselectAgent() {
    selectedAgentId = null;
    highlightChain.clear();
    highlightConnections.clear();
    targetDimFactor = 1;
    closeSideDossierCard();
  }

  function hexToRgb(hex) {
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    return `${r}, ${g}, ${b}`;
  }

  // ═══════════════════════════════════════════════════════════
  //  CANVAS DRAWING — VISIBLE CONNECTING LINES & SLEEK NODES
  // ═══════════════════════════════════════════════════════════
  function drawConnections(t) {
    connections.forEach(conn => {
      const from = nodeMap[conn.from];
      const to = nodeMap[conn.to];
      if (from.entryProgress < 0.2 || to.entryProgress < 0.2) return;

      const connKey = conn.from + '->' + conn.to;
      const isHighlighted = highlightConnections.has(connKey);
      const isAnySelected = selectedAgentId !== null;

      let alpha, lineWidth, color;

      if (isAnySelected) {
        if (isHighlighted) {
          alpha = 0.88 + 0.12 * Math.sin(t * 0.003);
          lineWidth = 2.2;
          color = roleColors[from.role].main;
        } else {
          alpha = 0.04;
          lineWidth = 0.5;
          color = '#64748b';
        }
      } else {
        // ALWAYS VISIBLE SUBTLE LINES CONNECTING EVERYONE
        alpha = 0.22 + 0.04 * Math.sin(t * 0.001 + from.pulsePhase);
        lineWidth = 1.0;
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
        ctx.strokeStyle = `rgba(${hexToRgb(color)}, ${alpha * 0.35})`;
        ctx.lineWidth = lineWidth + 5;
        ctx.stroke();
      }

      // Small anchor dots at endpoints
      ctx.beginPath();
      ctx.arc(from.x, from.y, 2, 0, Math.PI * 2);
      ctx.fillStyle = isHighlighted ? color : 'rgba(148, 163, 184, 0.4)';
      ctx.fill();
    });
  }

  function drawNode(node, t) {
    if (node.entryProgress < 0.01) return;

    const isAnySelected = selectedAgentId !== null;
    const isInChain = highlightChain.has(node.id);
    const isSelected = selectedAgentId === node.id;
    const colors = roleColors[node.role];

    let nodeAlpha = node.entryProgress;
    if (isAnySelected && !isInChain) {
      nodeAlpha *= dimFactor;
    }

    const baseRadius = node.radius * node.entryProgress;
    const hoverScale = node.hovered ? 1.2 : 1;
    const selectScale = isSelected ? 1.3 : 1;
    const pulseScale = 1 + 0.02 * Math.sin(t * 0.002 + node.pulsePhase);
    const r = baseRadius * hoverScale * selectScale * pulseScale;

    // Glowing aura halo
    if (isSelected || node.hovered) {
      const grad = ctx.createRadialGradient(node.x, node.y, r, node.x, node.y, r * 2.5);
      grad.addColorStop(0, colors.glow.replace(/[\d.]+\)$/, (0.45 * nodeAlpha) + ')'));
      grad.addColorStop(1, 'transparent');
      ctx.beginPath();
      ctx.arc(node.x, node.y, r * 2.5, 0, Math.PI * 2);
      ctx.fillStyle = grad;
      ctx.fill();
    }

    // Node body glass core
    const bgGrad = ctx.createRadialGradient(node.x - r * 0.2, node.y - r * 0.2, 0, node.x, node.y, r);
    bgGrad.addColorStop(0, `rgba(18, 26, 46, ${0.95 * nodeAlpha})`);
    bgGrad.addColorStop(0.7, `rgba(8, 12, 22, ${0.98 * nodeAlpha})`);
    bgGrad.addColorStop(1, colors.dim.replace(/[\d.]+\)$/, (0.4 * nodeAlpha) + ')'));
    ctx.beginPath();
    ctx.arc(node.x, node.y, r, 0, Math.PI * 2);
    ctx.fillStyle = bgGrad;
    ctx.fill();

    // Sleek border ring
    const ringPulse = isSelected ? (0.9 + 0.1 * Math.sin(t * 0.004)) : (node.hovered ? 0.95 : 0.7);
    ctx.beginPath();
    ctx.arc(node.x, node.y, r, 0, Math.PI * 2);
    ctx.strokeStyle = colors.ring.replace(/[\d.]+\)$/, (ringPulse * nodeAlpha) + ')');
    ctx.lineWidth = isSelected ? 2.5 : (node.hovered ? 1.8 : 1.2);
    ctx.stroke();

    // Status dot
    const statusAngle = -Math.PI / 4;
    const statusX = node.x + Math.cos(statusAngle) * (r * 0.85);
    const statusY = node.y + Math.sin(statusAngle) * (r * 0.85);
    ctx.beginPath();
    ctx.arc(statusX, statusY, Math.max(2.5, r * 0.14), 0, Math.PI * 2);
    ctx.fillStyle = `rgba(${hexToRgb(colors.main)}, ${nodeAlpha * 0.95})`;
    ctx.fill();

    // Initials inside circle
    const initials = getInitials(node.name);
    ctx.font = `${node.role === 'lead' ? 600 : 500} ${r * 0.52}px 'Plus Jakarta Sans', sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = `rgba(${hexToRgb(colors.main)}, ${nodeAlpha * (isInChain || !isAnySelected ? 0.95 : 0.4)})`;
    ctx.fillText(initials, node.x, node.y);

    // Name label below node
    ctx.font = `500 ${Math.max(9, r * 0.42)}px 'Plus Jakarta Sans', sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillStyle = `rgba(248, 250, 252, ${nodeAlpha * 0.9 * (isInChain || !isAnySelected ? 1 : 0.25)})`;
    ctx.fillText(node.name, node.x, node.y + r + 6);

    // Role badge below name (LEAD / OPERATIONS / RECRUIT - NO NICKNAMES)
    const roleTag = node.role.toUpperCase();
    ctx.font = `700 ${Math.max(7, r * 0.3)}px 'Share Tech Mono', monospace`;
    ctx.fillStyle = `rgba(${hexToRgb(colors.main)}, ${nodeAlpha * 0.7 * (isInChain || !isAnySelected ? 1 : 0.2)})`;
    ctx.fillText(roleTag, node.x, node.y + r + 20);
  }

  function getInitials(name) {
    return name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);
  }

  // ═══════════════════════════════════════════════════════════
  //  MOUSE INTERACTION & NON-BLOCKING CANVAS CLICKS
  // ═══════════════════════════════════════════════════════════
  let mouseX = 0, mouseY = 0;
  let hoveredAgent = null;
  const infoPanel = document.getElementById('agent-info-panel');
  const sideCard = document.getElementById('side-dossier-card');
  const sideCardBody = document.getElementById('side-card-body');
  const sideCardCloseBtn = document.getElementById('side-card-close-btn');
  let sideCardOpen = false;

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
      openSideDossierCard(clicked);
    } else {
      deselectAgent();
    }
  });

  canvas.addEventListener('touchstart', (e) => {
    const touch = e.touches[0];
    mouseX = touch.clientX;
    mouseY = touch.clientY;
    const clicked = getNodeUnderMouse();
    if (clicked) {
      selectAgent(clicked.id);
      openSideDossierCard(clicked);
    } else {
      deselectAgent();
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
      if (dist < n.radius * 1.8 && dist < closestDist) {
        closest = n;
        closestDist = dist;
      }
    });
    return closest;
  }

  function checkHover() {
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
      hideInfoPanel();
    }
  }

  // ═══════════════════════════════════════════════════════════
  //  HOVER TOOLTIP (NO NICKNAMES)
  // ═══════════════════════════════════════════════════════════
  function showInfoPanel(node) {
    const panel = infoPanel;
    if (!panel || sideCardOpen) return;

    const roleClass = `info-panel-role--${node.role}`;

    panel.innerHTML = `
      <div class="info-panel-inner info-panel-inner--tooltip">
        <div class="info-panel-name">${node.name}</div>
        <div class="info-panel-role ${roleClass}">${node.role.toUpperCase()} // ${node.branch}</div>
        <div class="info-panel-hint">CLICK TO VIEW DOSSIER</div>
      </div>
    `;

    let panelX = node.x + node.radius + 14;
    let panelY = node.y - 20;
    const panelW = 180;

    if (panelX + panelW > W) panelX = node.x - node.radius - panelW - 14;
    if (panelY + 70 > H) panelY = H - 80;
    if (panelY < layoutPadTop) panelY = layoutPadTop;

    panel.style.left = panelX + 'px';
    panel.style.top = panelY + 'px';
    panel.classList.add('visible');
  }

  function hideInfoPanel() {
    if (infoPanel) infoPanel.classList.remove('visible');
  }

  // ═══════════════════════════════════════════════════════════
  //  FLOATING SIDE DOSSIER CARD (NO NICKNAMES, SLEEK & COMPACT)
  // ═══════════════════════════════════════════════════════════
  function openSideDossierCard(node) {
    if (!sideCard || !sideCardBody) return;
    hideInfoPanel();

    const colors = roleColors[node.role];
    const reportsTo = node.reportsTo ? nodeMap[node.reportsTo] : null;
    const directReports = agents.filter(a => a.reportsTo === node.id);
    const initials = getInitials(node.name);

    let chainHtml = '';
    if (reportsTo) {
      chainHtml += `
        <div class="side-dossier-chain-item">
          <span class="dossier-label">REPORTS TO:</span>
          <span class="dossier-val dossier-val--link" data-agent-id="${reportsTo.id}">
            ${reportsTo.name} <em>(${reportsTo.branch})</em>
          </span>
        </div>`;
    }
    if (directReports.length > 0) {
      chainHtml += `
        <div class="side-dossier-chain-item">
          <span class="dossier-label">COMMANDS:</span>
          <div class="dossier-reports-tags">
            ${directReports.map(r => `
              <span class="dossier-report-pill dossier-val--link" data-agent-id="${r.id}">
                ${r.name}
              </span>
            `).join('')}
          </div>
        </div>`;
    }
    if (!reportsTo && directReports.length === 0) {
      chainHtml = `<div class="side-dossier-chain-item"><span class="dossier-label">AUTHORITY:</span><span class="dossier-val text-accent">SOVEREIGN ROOT COMMAND</span></div>`;
    }

    sideCardBody.innerHTML = `
      <div class="side-dossier-header">
        <div class="side-dossier-avatar" style="--avatar-col: ${colors.main}; --avatar-glow: ${colors.glow}">
          <span>${initials}</span>
        </div>
        <div class="side-dossier-title">
          <h2 class="side-dossier-name">${node.name}</h2>
          <div class="side-dossier-badge side-dossier-badge--${node.role}">${node.role.toUpperCase()}</div>
        </div>
      </div>

      <div class="side-dossier-specs-grid">
        <div class="spec-item">
          <span class="spec-label">ACADEMIC DEPT / YEAR</span>
          <span class="spec-val">${node.branch} — ${node.year}</span>
        </div>
        <div class="spec-item">
          <span class="spec-label">OPERATIONAL UNIT</span>
          <span class="spec-val">${node.operation}</span>
        </div>
        <div class="spec-item">
          <span class="spec-label">SPECIALIZATION</span>
          <span class="spec-val">${node.specialization}</span>
        </div>
      </div>

      <div class="side-dossier-chain-box">
        ${chainHtml}
      </div>

      <div class="side-dossier-description">
        <span class="section-tag">ROLE OVERVIEW</span>
        <p>${node.description}</p>
      </div>
    `;

    positionSideCardBesideNode(node);

    sideCard.classList.remove('hidden');
    sideCard.classList.add('visible');
    sideCardOpen = true;

    sideCardBody.querySelectorAll('[data-agent-id]').forEach(el => {
      el.addEventListener('click', (ev) => {
        ev.stopPropagation();
        const id = el.getAttribute('data-agent-id');
        const agent = nodeMap[id];
        if (agent) {
          selectAgent(agent.id);
          openSideDossierCard(agent);
        }
      });
    });
  }

  function positionSideCardBesideNode(node) {
    if (!sideCard) return;
    const cardWidth = 280;
    const cardHeight = 360;
    const gap = 16;

    let cardX, cardY;

    if (node.x > W * 0.5) {
      cardX = node.x - node.radius - cardWidth - gap;
    } else {
      cardX = node.x + node.radius + gap;
    }

    cardY = node.y - cardHeight / 2;

    if (cardX < 14) cardX = 14;
    if (cardX + cardWidth > W - 14) cardX = W - cardWidth - 14;
    if (cardY < layoutPadTop) cardY = layoutPadTop;
    if (cardY + cardHeight > H - layoutPadBottom) cardY = H - cardHeight - layoutPadBottom;

    sideCard.style.left = `${cardX}px`;
    sideCard.style.top = `${cardY}px`;
  }

  function closeSideDossierCard() {
    if (!sideCard) return;
    sideCard.classList.remove('visible');
    sideCard.classList.add('hidden');
    sideCardOpen = false;
  }

  if (sideCardCloseBtn) {
    sideCardCloseBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      deselectAgent();
    });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') deselectAgent();
  });

  // ═══════════════════════════════════════════════════════════
  //  CUSTOM CURSOR SYSTEM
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
  //  STAGGERED ENTRY ANIMATION
  // ═══════════════════════════════════════════════════════════
  const entryOrder = [
    'rajkishori',
    'akshil', 'chaitanya', 'sumedh', 'praveen', 'pragati', 'divyansh',
    'ananya', 'satvik', 'shree', 'sujal', 'swapnil', 'tejashwini',
    'harshit', 'karthik'
  ];
  const entryDelay = 100;
  const entryDuration = 650;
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
        node.entryProgress = 1 - Math.pow(1 - raw, 3);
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

    // Gentle micro-floating sway
    agents.forEach(a => {
      const n = nodeMap[a.id];
      const floatAmpX = a.role === 'lead' ? 2 : a.role === 'operations' ? 3.5 : 5;
      const floatAmpY = a.role === 'lead' ? 3 : a.role === 'operations' ? 4.5 : 6;
      const floatX = Math.sin(t * 0.001 + n.pulsePhase) * floatAmpX;
      const floatY = Math.cos(t * 0.0013 + n.pulsePhase * 1.4) * floatAmpY;

      const curTargetX = n.targetX + floatX;
      const curTargetY = n.targetY + floatY;

      n.x += (curTargetX - n.x) * 0.06;
      n.y += (curTargetY - n.y) * 0.06;
    });

    if (sideCardOpen && selectedAgentId) {
      const activeNode = nodeMap[selectedAgentId];
      if (activeNode) positionSideCardBesideNode(activeNode);
    }

    drawGalaxyStarfield(t);
    drawConnections(t);

    autoSpawnParticles(t);
    updateDataParticles();
    drawDataParticles();

    const sortedNodes = [...agents].sort((a, b) => {
      if (a.role === 'lead') return 1;
      if (b.role === 'lead') return -1;
      return 0;
    });
    sortedNodes.forEach(a => drawNode(nodeMap[a.id], t));

    updateCursor();

    requestAnimationFrame(render);
  }

  // ═══════════════════════════════════════════════════════════
  //  INITIALIZATION
  // ═══════════════════════════════════════════════════════════
  window.addEventListener('resize', () => {
    resize();
    initGalaxyStars();
  });

  document.querySelectorAll('a, button, .nav-pill-btn').forEach(el => {
    el.addEventListener('mouseenter', () => document.body.classList.add('cursor-hover'));
    el.addEventListener('mouseleave', () => document.body.classList.remove('cursor-hover'));
  });

  resize();
  initGalaxyStars();
  requestAnimationFrame(render);

})();
