/* ==========================================================================
   Animesh Jha — Data Scientist & Applied ML Portfolio
   Interactive GNN Canvas, ML Lab Demos, PathMind Grid & Command Palette
   ========================================================================== */

(() => {
  'use strict';

  // ---------- 1. CURSOR GLOW & MOBILE NAV ----------
  const cursorGlow = document.getElementById('cursorGlow');
  if (cursorGlow && window.matchMedia('(pointer: fine)').matches) {
    window.addEventListener('pointermove', (e) => {
      cursorGlow.style.left = `${e.clientX}px`;
      cursorGlow.style.top = `${e.clientY}px`;
    });
  }

  const mobileMenuBtn = document.getElementById('mobileMenuBtn');
  const mobileNav = document.getElementById('mobileNav');
  if (mobileMenuBtn && mobileNav) {
    mobileMenuBtn.addEventListener('click', () => mobileNav.classList.toggle('open'));
    mobileNav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => mobileNav.classList.remove('open'));
    });
  }

  // ---------- 2. SCROLL REVEAL ----------
  const revealEls = document.querySelectorAll('.reveal');
  const revealObs = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          revealObs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );
  revealEls.forEach((el) => revealObs.observe(el));

  // ---------- 3. HERO GNN MESSAGE-PASSING CANVAS ----------
  const canvas = document.getElementById('gnnCanvas');
  if (canvas) {
    const ctx = canvas.getContext('2d');
    const labels = ['GraphSAGE', 'QLoRA', 'DPO', 'SHAP', '1D-CNN', 'LSTM', 'vLLM', 'MediaPipe', 'ROS V2V', 'KiBaM', 'HMM', 'AUROC'];
    let width = 0;
    let height = 0;
    let nodes = [];
    let pulses = [];
    const mouse = { x: -9999, y: -9999 };

    function resizeCanvas() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      initNodes();
    }

    function initNodes() {
      const count = Math.min(36, Math.max(18, Math.floor((width * height) / 32000)));
      nodes = Array.from({ length: count }, (_, i) => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.45,
        vy: (Math.random() - 0.5) * 0.45,
        r: i < labels.length ? 3.8 : 2.3,
        label: i < labels.length ? labels[i] : null,
        color: i % 3 === 0 ? '#22d3ee' : i % 3 === 1 ? '#10b981' : '#818cf8'
      }));
      pulses = [];
    }

    window.addEventListener('pointermove', (e) => {
      const rect = canvas.getBoundingClientRect();
      mouse.x = e.clientX - rect.left;
      mouse.y = e.clientY - rect.top;
    });

    canvas.addEventListener('pointerleave', () => {
      mouse.x = -9999;
      mouse.y = -9999;
    });

    function tick() {
      ctx.clearRect(0, 0, width, height);

      // Update nodes
      for (const n of nodes) {
        const dx = n.x - mouse.x;
        const dy = n.y - mouse.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 130 && dist > 1) {
          const force = (130 - dist) / 130;
          n.vx += (dx / dist) * force * 0.16;
          n.vy += (dy / dist) * force * 0.16;
        }
        n.vx *= 0.985;
        n.vy *= 0.985;
        n.x += n.vx;
        n.y += n.vy;

        if (n.x < 10 || n.x > width - 10) n.vx *= -1;
        if (n.y < 10 || n.y > height - 10) n.vy *= -1;
        n.x = Math.max(10, Math.min(width - 10, n.x));
        n.y = Math.max(10, Math.min(height - 10, n.y));
      }

      // Draw edges & spawn message-passing pulses
      const maxDist = 165;
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const a = nodes[i];
          const b = nodes[j];
          const d = Math.hypot(a.x - b.x, a.y - b.y);
          if (d < maxDist) {
            const alpha = (1 - d / maxDist) * 0.22;
            ctx.strokeStyle = `rgba(34, 211, 238, ${alpha})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();

            if (pulses.length < 18 && Math.random() < 0.0018) {
              pulses.push({ a, b, t: 0, speed: 0.015 + Math.random() * 0.02 });
            }
          }
        }
      }

      // Update & draw message pulses
      for (let i = pulses.length - 1; i >= 0; i--) {
        const p = pulses[i];
        p.t += p.speed;
        if (p.t >= 1) {
          pulses.splice(i, 1);
          continue;
        }
        const px = p.a.x + (p.b.x - p.a.x) * p.t;
        const py = p.a.y + (p.b.y - p.a.y) * p.t;
        ctx.fillStyle = '#34d399';
        ctx.beginPath();
        ctx.arc(px, py, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }

      // Draw nodes & subtle labels
      ctx.font = '10px "JetBrains Mono", monospace';
      for (const n of nodes) {
        ctx.fillStyle = n.color;
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
        ctx.fill();

        if (n.label) {
          ctx.fillStyle = 'rgba(148, 163, 184, 0.45)';
          ctx.fillText(n.label, n.x + 7, n.y + 3);
        }
      }

      requestAnimationFrame(tick);
    }

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);
    requestAnimationFrame(tick);
  }

  // ---------- 4. PROJECT FILTERS & CASE STUDY MODAL ----------
  const filterBtns = document.querySelectorAll('.filter-btn');
  const projectCards = document.querySelectorAll('.project-card');

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      filterBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      const filter = btn.dataset.filter;
      projectCards.forEach((card) => {
        const show = filter === 'all' || card.dataset.category === filter;
        card.classList.toggle('hidden', !show);
      });
    });
  });

  const projectDetails = {
    creditsense: {
      type: 'Graph Neural Networks · Responsible AI (11/2026 – 12/2026)',
      title: 'CreditSense — Explainable Credit Risk Scoring with GNNs',
      problem: 'Tabular credit models miss relational fraud and shared-risk signals across borrowers, merchants, and transaction networks.',
      architecture: 'Constructed a heterogeneous interaction graph (borrowers, merchants, transactions) in PyTorch Geometric and trained a GraphSAGE message-passing model against a strong LightGBM tabular baseline.',
      evaluation: 'Audited both models for probability calibration and group fairness (demographic parity and equalized odds), and surfaced local & global feature attributions using SHAP to support transparent credit decisions.',
      stack: ['PyTorch Geometric', 'GraphSAGE', 'LightGBM', 'SHAP', 'Fairness Metrics', 'Calibration']
    },
    supporttuned: {
      type: 'LLM Fine-Tuning & Alignment (10/2026 – 11/2026)',
      title: 'SupportTuned — Fine-Tuned LLM for Customer Support',
      problem: 'General-purpose LLMs either hallucinate payment policies or incur high API latency/cost for high-volume customer support.',
      architecture: 'Fine-tuned Mistral-7B with QLoRA on domain payment-support conversations using Hugging Face TRL, followed by Direct Preference Optimization (DPO) on preference pairs and high-throughput serving via vLLM.',
      evaluation: 'Conducted systematic ablations across LoRA rank, training data size, and quantization—benchmarking win-rate, token latency, and GPU cost against base Mistral-7B and GPT-4o-mini.',
      stack: ['Mistral-7B', 'Hugging Face TRL', 'PEFT / QLoRA', 'DPO', 'vLLM', 'Ablation Studies']
    },
    cricketvision: {
      type: 'Computer Vision & Biomechanics (10/2026 – 11/2026)',
      title: 'CricketVision AI — Batting Technique Analysis',
      problem: 'Manual video coaching lacks quantitative biomechanical measurements of stance, joint angles, and bat-swing consistency.',
      architecture: 'Built an OpenCV + MediaPipe pose-estimation pipeline to extract skeletal keypoints, joint angles, and bat-swing kinematics from batting videos, feeding ML models for shot classification and technique scoring.',
      evaluation: 'Delivered an interactive Streamlit dashboard enabling frame-by-frame biomechanical inspection, shot classification, and actionable technique scores.',
      stack: ['OpenCV', 'MediaPipe', 'scikit-learn', 'Pose Estimation', 'Streamlit']
    },
    pathmind: {
      type: 'Algorithms & Interactive Visualization',
      title: 'PathMind — AI Pathfinding Visualizer',
      problem: 'Understanding heuristic vs. uninformed graph search algorithms is far more intuitive through live frontier exploration.',
      architecture: 'Built a Flask web application visualizing A*, Dijkstra, BFS, and DFS step-by-step on custom obstacle grids, continuously deployed to Vercel.',
      evaluation: 'Try the live interactive search grid directly in the ML Lab section (#lab) of this portfolio!',
      stack: ['Flask', 'Python', 'A*', 'Dijkstra', 'BFS / DFS', 'Vercel']
    }
  };

  const projectModal = document.getElementById('projectModal');
  const modalType = document.getElementById('modalType');
  const modalTitle = document.getElementById('modalTitle');
  const modalBody = document.getElementById('modalBody');
  const closeModalBtn = document.getElementById('closeModalBtn');

  function openProjectModal(key) {
    const data = projectDetails[key];
    if (!data || !projectModal) return;
    modalType.textContent = data.type;
    modalTitle.textContent = data.title;
    modalBody.innerHTML = `
      <div class="modal-section">
        <h4>PROBLEM STATEMENT</h4>
        <p>${data.problem}</p>
      </div>
      <div class="modal-section">
        <h4>ARCHITECTURE & METHODOLOGY</h4>
        <p>${data.architecture}</p>
      </div>
      <div class="modal-section">
        <h4>EVALUATION & RIGOR</h4>
        <p>${data.evaluation}</p>
      </div>
      <div class="modal-section">
        <h4>TECH STACK</h4>
        <div class="pill-row">${data.stack.map((s) => `<span class="tag">${s}</span>`).join('')}</div>
      </div>
    `;
    projectModal.classList.add('open');
    projectModal.setAttribute('aria-hidden', 'false');
  }

  function closeProjectModal() {
    if (!projectModal) return;
    projectModal.classList.remove('open');
    projectModal.setAttribute('aria-hidden', 'true');
  }

  document.querySelectorAll('.inspect-btn').forEach((btn) => {
    btn.addEventListener('click', () => openProjectModal(btn.dataset.project));
  });

  if (closeModalBtn) closeModalBtn.addEventListener('click', closeProjectModal);
  if (projectModal) {
    projectModal.addEventListener('click', (e) => {
      if (e.target === projectModal) closeProjectModal();
    });
  }

  // ---------- 5. INTERACTIVE ML LAB TABS ----------
  const labTabs = document.querySelectorAll('.lab-tab');
  const labPanels = document.querySelectorAll('.lab-panel');

  function activateLabTab(tabId) {
    labTabs.forEach((t) => t.classList.toggle('active', t.dataset.tab === tabId));
    labPanels.forEach((p) => p.classList.toggle('active', p.id === tabId));
  }

  labTabs.forEach((tab) => {
    tab.addEventListener('click', () => activateLabTab(tab.dataset.tab));
  });

  // --- TAB 1: CreditSense GNN & Fairness Explorer (Illustrative) ---
  const gnnProfiles = {
    lightgbm: {
      metrics: [
        { label: 'Tabular Signal Capture', val: 78, cls: '' },
        { label: 'Graph Neighborhood Signal', val: 24, cls: 'warn' },
        { label: 'Calibration Alignment', val: 74, cls: '' },
        { label: 'Fairness (Parity & Equalized Odds)', val: 68, cls: 'warn' }
      ],
      shap: [
        { feat: 'Debt-to-Income Ratio', val: 78, dir: 'pos', txt: '+0.42' },
        { feat: 'Recent Delinquencies', val: 64, dir: 'pos', txt: '+0.35' },
        { feat: 'Account Tenure', val: 48, dir: 'neg', txt: '-0.24' },
        { feat: '2-Hop Merchant Risk', val: 12, dir: 'pos', txt: '+0.05' }
      ]
    },
    graphsage: {
      metrics: [
        { label: 'Tabular Signal Capture', val: 82, cls: 'good' },
        { label: 'Graph Neighborhood Signal', val: 91, cls: 'good' },
        { label: 'Calibration Alignment', val: 88, cls: 'good' },
        { label: 'Fairness (Parity & Equalized Odds)', val: 89, cls: 'good' }
      ],
      shap: [
        { feat: '2-Hop Merchant Risk', val: 82, dir: 'pos', txt: '+0.46' },
        { feat: 'Debt-to-Income Ratio', val: 66, dir: 'pos', txt: '+0.34' },
        { feat: 'Shared Device Degree', val: 54, dir: 'pos', txt: '+0.27' },
        { feat: 'Verified Repayment Graph', val: 60, dir: 'neg', txt: '-0.31' }
      ]
    }
  };

  const gnnMetricsEl = document.getElementById('gnnMetrics');
  const shapChartEl = document.getElementById('shapChart');
  const gnnToggleBtns = document.querySelectorAll('#gnnModelToggle .seg-btn');

  function renderGnnLab(mode) {
    const data = gnnProfiles[mode];
    if (!data || !gnnMetricsEl || !shapChartEl) return;

    gnnMetricsEl.innerHTML = data.metrics
      .map(
        (m) => `
      <div class="bar-row">
        <div class="bar-head"><span>${m.label}</span><span>${m.val}%</span></div>
        <div class="bar-track"><div class="bar-fill ${m.cls}" style="width:${m.val}%"></div></div>
      </div>`
      )
      .join('');

    shapChartEl.innerHTML = data.shap
      .map(
        (s) => `
      <div class="shap-row">
        <span>${s.feat}</span>
        <div class="shap-track"><div class="shap-${s.dir}" style="width:${s.val}%"></div></div>
        <span style="text-align:right;color:${s.dir === 'pos' ? '#fb7185' : '#22d3ee'}">${s.txt}</span>
      </div>`
      )
      .join('');
  }

  gnnToggleBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      gnnToggleBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      renderGnnLab(btn.dataset.mode);
    });
  });
  renderGnnLab('graphsage');

  // --- TAB 2: SupportTuned QLoRA & DPO Explorer (Illustrative) ---
  let currentRank = '16';
  let currentStage = 'dpo';

  const llmConfigMap = {
    '8': { quality: 72, throughput: 94, vram: '5.8 GB', params: '0.11%' },
    '16': { quality: 84, throughput: 89, vram: '6.4 GB', params: '0.22%' },
    '32': { quality: 88, throughput: 82, vram: '7.5 GB', params: '0.44%' },
    '64': { quality: 90, throughput: 73, vram: '9.2 GB', params: '0.88%' }
  };

  const llmStatsEl = document.getElementById('llmStats');
  const llmBarsEl = document.getElementById('llmBars');
  const rankBtns = document.querySelectorAll('#loraRankBtns .seg-btn');
  const stageBtns = document.querySelectorAll('#dpoToggleBtns .seg-btn');

  function renderLlmLab() {
    const cfg = llmConfigMap[currentRank];
    if (!cfg || !llmStatsEl || !llmBarsEl) return;

    const dpoBoost = currentStage === 'dpo' ? 9 : 0;
    const vllmBoost = currentStage === 'dpo' ? 8 : -14;
    const prefScore = Math.min(97, cfg.quality + dpoBoost);
    const speedScore = Math.max(40, Math.min(98, cfg.throughput + vllmBoost));
    const costEfficiency = currentStage === 'dpo' ? 92 : 76;

    llmStatsEl.innerHTML = `
      <div class="stat-tile"><strong>${cfg.vram}</strong><span>4-bit NF4 VRAM</span></div>
      <div class="stat-tile"><strong>${cfg.params}</strong><span>Trainable Params</span></div>
      <div class="stat-tile"><strong>${currentStage === 'dpo' ? 'DPO + vLLM' : 'SFT Only'}</strong><span>Pipeline Stage</span></div>
    `;

    llmBarsEl.innerHTML = `
      <div class="bar-row">
        <div class="bar-head"><span>Preference Alignment / Helpfulness</span><span>${prefScore}/100</span></div>
        <div class="bar-track"><div class="bar-fill good" style="width:${prefScore}%"></div></div>
      </div>
      <div class="bar-row">
        <div class="bar-head"><span>Serving Throughput (vLLM vs Naive)</span><span>${speedScore}/100</span></div>
        <div class="bar-track"><div class="bar-fill" style="width:${speedScore}%"></div></div>
      </div>
      <div class="bar-row">
        <div class="bar-head"><span>GPU Cost Efficiency vs API Baseline</span><span>${costEfficiency}/100</span></div>
        <div class="bar-track"><div class="bar-fill good" style="width:${costEfficiency}%"></div></div>
      </div>
    `;
  }

  rankBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      rankBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      currentRank = btn.dataset.rank;
      renderLlmLab();
    });
  });

  stageBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      stageBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      currentStage = btn.dataset.stage;
      renderLlmLab();
    });
  });
  renderLlmLab();

  // --- TAB 3: PathMind Live Search Grid ---
  const ROWS = 11;
  const COLS = 24;
  const START = [5, 3];
  const END = [5, 20];
  const pathGridEl = document.getElementById('pathGrid');
  const pathStatusEl = document.getElementById('pathStatus');
  const pathAlgoEl = document.getElementById('pathAlgo');
  const runPathBtn = document.getElementById('runPathBtn');
  const clearWallsBtn = document.getElementById('clearWallsBtn');
  const mazeBtn = document.getElementById('mazeBtn');

  let walls = new Set();
  let isDrawing = false;
  let isRunning = false;

  const keyOf = (r, c) => `${r},${c}`;

  function buildGrid() {
    if (!pathGridEl) return;
    pathGridEl.innerHTML = '';
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const cell = document.createElement('div');
        cell.className = 'cell';
        cell.dataset.r = r;
        cell.dataset.c = c;
        if (r === START[0] && c === START[1]) cell.classList.add('start');
        else if (r === END[0] && c === END[1]) cell.classList.add('end');
        else if (walls.has(keyOf(r, c))) cell.classList.add('wall');

        cell.addEventListener('pointerdown', () => {
          if (isRunning) return;
          isDrawing = true;
          toggleWall(r, c, cell);
        });
        cell.addEventListener('pointerenter', () => {
          if (!isDrawing || isRunning) return;
          toggleWall(r, c, cell, true);
        });
        pathGridEl.appendChild(cell);
      }
    }
  }

  window.addEventListener('pointerup', () => { isDrawing = false; });

  function toggleWall(r, c, cell, forceAdd = false) {
    if ((r === START[0] && c === START[1]) || (r === END[0] && c === END[1])) return;
    const k = keyOf(r, c);
    if (forceAdd || !walls.has(k)) {
      walls.add(k);
      cell.classList.add('wall');
    } else {
      walls.delete(k);
      cell.classList.remove('wall');
    }
  }

  function clearSearchVisuals() {
    if (!pathGridEl) return;
    pathGridEl.querySelectorAll('.cell').forEach((el) => {
      el.classList.remove('visited', 'path');
    });
  }

  function getNeighbors(r, c) {
    const dirs = [[-1, 0], [1, 0], [0, -1], [0, 1]];
    const res = [];
    for (const [dr, dc] of dirs) {
      const nr = r + dr;
      const nc = c + dc;
      if (nr >= 0 && nr < ROWS && nc >= 0 && nc < COLS && !walls.has(keyOf(nr, nc))) {
        res.push([nr, nc]);
      }
    }
    return res;
  }

  function solvePath(algo) {
    const startKey = keyOf(START[0], START[1]);
    const endKey = keyOf(END[0], END[1]);
    const visitedOrder = [];
    const parent = new Map();
    const seen = new Set([startKey]);

    if (algo === 'bfs' || algo === 'dfs') {
      const frontier = [START];
      while (frontier.length) {
        const curr = algo === 'bfs' ? frontier.shift() : frontier.pop();
        const ck = keyOf(curr[0], curr[1]);
        visitedOrder.push(curr);
        if (ck === endKey) break;
        for (const [nr, nc] of getNeighbors(curr[0], curr[1])) {
          const nk = keyOf(nr, nc);
          if (!seen.has(nk)) {
            seen.add(nk);
            parent.set(nk, ck);
            frontier.push([nr, nc]);
          }
        }
      }
    } else {
      // A* or Dijkstra
      const gScore = new Map([[startKey, 0]]);
      const pq = [{ pos: START, f: 0 }];
      const closed = new Set();

      while (pq.length) {
        pq.sort((a, b) => a.f - b.f);
        const { pos } = pq.shift();
        const ck = keyOf(pos[0], pos[1]);
        if (closed.has(ck)) continue;
        closed.add(ck);
        visitedOrder.push(pos);
        if (ck === endKey) break;

        for (const [nr, nc] of getNeighbors(pos[0], pos[1])) {
          const nk = keyOf(nr, nc);
          const tentativeG = (gScore.get(ck) ?? Infinity) + 1;
          if (tentativeG < (gScore.get(nk) ?? Infinity)) {
            gScore.set(nk, tentativeG);
            parent.set(nk, ck);
            const h = algo === 'astar' ? Math.abs(nr - END[0]) + Math.abs(nc - END[1]) : 0;
            pq.push({ pos: [nr, nc], f: tentativeG + h });
          }
        }
      }
    }

    const shortestPath = [];
    let cur = endKey;
    if (parent.has(endKey)) {
      while (cur && cur !== startKey) {
        const [r, c] = cur.split(',').map(Number);
        shortestPath.unshift([r, c]);
        cur = parent.get(cur);
      }
    }
    return { visitedOrder, shortestPath };
  }

  async function animatePath() {
    if (isRunning || !pathGridEl) return;
    isRunning = true;
    clearSearchVisuals();
    const algo = pathAlgoEl.value;
    const { visitedOrder, shortestPath } = solvePath(algo);
    pathStatusEl.innerHTML = `Running <strong>${algo.toUpperCase()}</strong>...`;

    const cellAt = (r, c) => pathGridEl.children[r * COLS + c];

    for (const [r, c] of visitedOrder) {
      if (!((r === START[0] && c === START[1]) || (r === END[0] && c === END[1]))) {
        cellAt(r, c).classList.add('visited');
      }
      await new Promise((res) => setTimeout(res, 10));
    }

    if (shortestPath.length) {
      for (const [r, c] of shortestPath) {
        if (!(r === END[0] && c === END[1])) {
          cellAt(r, c).classList.add('path');
        }
        await new Promise((res) => setTimeout(res, 22));
      }
      pathStatusEl.innerHTML = `<strong>${algo.toUpperCase()}</strong> explored <strong>${visitedOrder.length}</strong> cells · Path length: <strong>${shortestPath.length}</strong> steps.`;
    } else {
      pathStatusEl.innerHTML = `No path found — clear some walls and try again.`;
    }
    isRunning = false;
  }

  if (runPathBtn) runPathBtn.addEventListener('click', animatePath);
  if (clearWallsBtn) {
    clearWallsBtn.addEventListener('click', () => {
      if (isRunning) return;
      walls.clear();
      buildGrid();
      pathStatusEl.textContent = 'Grid cleared.';
    });
  }
  if (mazeBtn) {
    mazeBtn.addEventListener('click', () => {
      if (isRunning) return;
      walls.clear();
      for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
          if ((r === START[0] && c === START[1]) || (r === END[0] && c === END[1])) continue;
          if (Math.random() < 0.25) walls.add(keyOf(r, c));
        }
      }
      buildGrid();
      pathStatusEl.textContent = 'Random obstacles generated. Press Run Search!';
    });
  }
  buildGrid();

  // ---------- 6. TOAST & COPY EMAIL ----------
  const toastEl = document.getElementById('toast');
  let toastTimer = null;

  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2400);
  }

  const copyEmailBtn = document.getElementById('copyEmailBtn');
  if (copyEmailBtn) {
    copyEmailBtn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText('jhabani1010@gmail.com');
        showToast('Copied jhabani1010@gmail.com to clipboard');
      } catch {
        showToast('Email: jhabani1010@gmail.com');
      }
    });
  }

  // ---------- 7. COMMAND PALETTE (Ctrl+K / Cmd+K) ----------
  const cmdModal = document.getElementById('cmdModal');
  const openCmdBtn = document.getElementById('openCmdBtn');
  const cmdInput = document.getElementById('cmdInput');
  const cmdList = document.getElementById('cmdList');

  const commands = [
    { label: 'Jump to Top (Hero)', hint: '#hero', action: () => location.assign('#hero') },
    { label: 'Jump to Profile & Education', hint: '#about', action: () => location.assign('#about') },
    { label: 'Jump to Experience Log', hint: '#experience', action: () => location.assign('#experience') },
    { label: 'Jump to Selected Projects', hint: '#projects', action: () => location.assign('#projects') },
    { label: 'Launch ML Lab: CreditSense GNN & Fairness', hint: '#lab', action: () => { location.assign('#lab'); activateLabTab('tab-gnn'); } },
    { label: 'Launch ML Lab: SupportTuned QLoRA & DPO', hint: '#lab', action: () => { location.assign('#lab'); activateLabTab('tab-llm'); } },
    { label: 'Launch ML Lab: PathMind Search Grid', hint: '#lab', action: () => { location.assign('#lab'); activateLabTab('tab-path'); } },
    { label: 'Jump to Technical Skills', hint: '#skills', action: () => location.assign('#skills') },
    { label: 'Copy Email (jhabani1010@gmail.com)', hint: 'clipboard', action: () => copyEmailBtn?.click() },
    { label: 'Open GitHub (animeshjha01)', hint: 'external', action: () => window.open('https://github.com/animeshjha01', '_blank', 'noopener') },
    { label: 'Open LinkedIn (AnimeshJha)', hint: 'external', action: () => window.open('https://www.linkedin.com/in/AnimeshJha', '_blank', 'noopener') }
  ];

  let filteredCmds = [...commands];
  let selectedIdx = 0;

  function renderCmdList() {
    if (!cmdList) return;
    cmdList.innerHTML = filteredCmds
      .map(
        (c, idx) => `
      <li class="cmd-item ${idx === selectedIdx ? 'selected' : ''}" data-idx="${idx}">
        <span>${c.label}</span>
        <span class="cmd-hint">${c.hint}</span>
      </li>`
      )
      .join('');

    cmdList.querySelectorAll('.cmd-item').forEach((item) => {
      item.addEventListener('click', () => {
        const idx = Number(item.dataset.idx);
        filteredCmds[idx]?.action();
        closeCmd();
      });
    });
  }

  function openCmd() {
    if (!cmdModal) return;
    cmdModal.classList.add('open');
    cmdModal.setAttribute('aria-hidden', 'false');
    cmdInput.value = '';
    filteredCmds = [...commands];
    selectedIdx = 0;
    renderCmdList();
    setTimeout(() => cmdInput.focus(), 20);
  }

  function closeCmd() {
    if (!cmdModal) return;
    cmdModal.classList.remove('open');
    cmdModal.setAttribute('aria-hidden', 'true');
  }

  if (openCmdBtn) openCmdBtn.addEventListener('click', openCmd);
  if (cmdModal) {
    cmdModal.addEventListener('click', (e) => {
      if (e.target === cmdModal) closeCmd();
    });
  }

  if (cmdInput) {
    cmdInput.addEventListener('input', () => {
      const q = cmdInput.value.trim().toLowerCase();
      filteredCmds = commands.filter((c) => c.label.toLowerCase().includes(q) || c.hint.toLowerCase().includes(q));
      selectedIdx = 0;
      renderCmdList();
    });

    cmdInput.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        selectedIdx = (selectedIdx + 1) % Math.max(1, filteredCmds.length);
        renderCmdList();
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        selectedIdx = (selectedIdx - 1 + filteredCmds.length) % Math.max(1, filteredCmds.length);
        renderCmdList();
      } else if (e.key === 'Enter' && filteredCmds[selectedIdx]) {
        e.preventDefault();
        filteredCmds[selectedIdx].action();
        closeCmd();
      }
    });
  }

  window.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      if (cmdModal?.classList.contains('open')) closeCmd();
      else openCmd();
    } else if (e.key === 'Escape') {
      closeCmd();
      closeProjectModal();
    }
  });

  // ---------- 8. FULL-PAGE SCROLL-DRIVEN 96-FRAME BACKGROUND ----------
  const reelCanvas = document.getElementById('scrollFrameCanvas');

  if (reelCanvas) {
    const TOTAL_FRAMES = 96;
    const FRAME_DIR = 'a_smooth_video_a2897001_1080p-jpg-frames';
    const rCtx = reelCanvas.getContext('2d');
    const frames = new Array(TOTAL_FRAMES);
    let currentFrame = 0;
    let targetFrame = 0;
    let lastDrawnIdx = -1;
    let rafId = null;

    function getFrameSrc(idx) {
      const num = String(idx + 1).padStart(3, '0');
      return `${FRAME_DIR}/ezgif-frame-${num}.jpg`;
    }

    function resizeReelCanvas() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = window.innerWidth;
      const h = window.innerHeight;
      if (!w || !h) return;
      reelCanvas.width = Math.floor(w * dpr);
      reelCanvas.height = Math.floor(h * dpr);
      rCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      lastDrawnIdx = -1;
      drawFrame(Math.round(currentFrame));
    }

    function findNearestLoaded(idx) {
      if (frames[idx]?.complete && frames[idx].naturalWidth > 0) return frames[idx];
      for (let offset = 1; offset < TOTAL_FRAMES; offset++) {
        const right = idx + offset;
        if (right < TOTAL_FRAMES && frames[right]?.complete && frames[right].naturalWidth > 0) {
          return frames[right];
        }
        const left = idx - offset;
        if (left >= 0 && frames[left]?.complete && frames[left].naturalWidth > 0) {
          return frames[left];
        }
      }
      return null;
    }

    function drawFrame(idx) {
      const clamped = Math.max(0, Math.min(TOTAL_FRAMES - 1, idx));
      const img = findNearestLoaded(clamped);
      if (!img) return;

      const cw = window.innerWidth;
      const ch = window.innerHeight;
      if (!cw || !ch) return;

      const scale = Math.max(cw / img.naturalWidth, ch / img.naturalHeight);
      const dw = img.naturalWidth * scale;
      const dh = img.naturalHeight * scale;
      const dx = (cw - dw) / 2;
      const dy = (ch - dh) / 2;

      rCtx.clearRect(0, 0, cw, ch);
      rCtx.drawImage(img, dx, dy, dw, dh);

      // Feather-mask bottom-right corner watermark into the dark studio backdrop
      const wmX = dx + dw * 0.905;
      const wmY = dy + dh * 0.84;
      const wmR = dw * 0.085;
      const maskGrad = rCtx.createRadialGradient(wmX, wmY, wmR * 0.25, wmX, wmY, wmR);
      maskGrad.addColorStop(0, 'rgba(9, 4, 6, 0.98)');
      maskGrad.addColorStop(0.55, 'rgba(9, 4, 6, 0.82)');
      maskGrad.addColorStop(1, 'rgba(9, 4, 6, 0)');
      rCtx.fillStyle = maskGrad;
      rCtx.beginPath();
      rCtx.arc(wmX, wmY, wmR, 0, Math.PI * 2);
      rCtx.fill();

      lastDrawnIdx = clamped;
    }

    function updateScrollTarget() {
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const progress = Math.max(0, Math.min(1, window.scrollY / maxScroll));
      targetFrame = progress * (TOTAL_FRAMES - 1);
      scheduleRender();
    }

    function scheduleRender() {
      if (rafId !== null) return;
      rafId = requestAnimationFrame(renderLoop);
    }

    function renderLoop() {
      rafId = null;
      const diff = targetFrame - currentFrame;
      if (Math.abs(diff) > 0.05) {
        currentFrame += diff * 0.24;
        scheduleRender();
      } else {
        currentFrame = targetFrame;
      }

      const idx = Math.round(currentFrame);
      if (idx !== lastDrawnIdx) {
        drawFrame(idx);
      }
    }

    // Priority preload: frame 0 first, then every 4th frame, then remaining frames
    function preloadFrames() {
      const order = [0];
      for (let i = 4; i < TOTAL_FRAMES; i += 4) order.push(i);
      for (let i = 1; i < TOTAL_FRAMES; i++) {
        if (i % 4 !== 0) order.push(i);
      }

      order.forEach((idx) => {
        const img = new Image();
        img.decoding = 'async';
        img.src = getFrameSrc(idx);
        img.addEventListener('load', () => {
          if (idx === Math.round(currentFrame) || lastDrawnIdx === -1) {
            drawFrame(Math.round(currentFrame));
          }
        });
        frames[idx] = img;
      });
    }

    preloadFrames();
    resizeReelCanvas();
    updateScrollTarget();

    window.addEventListener('resize', resizeReelCanvas);
    window.addEventListener('scroll', updateScrollTarget, { passive: true });
  }

  // ---------- 9. AIRBUS A350-1000 FLIGHT PHYSICS (TAKEOFF -> PORTFOLIO DRAG -> LANDING) ----------
  const a350Craft = document.getElementById('a350Craft');
  const a350Gear = document.getElementById('a350Gear');
  const a350Thrust = document.getElementById('a350Thrust');
  const a350Spoilers = document.getElementById('a350Spoilers');
  const touchdownSmoke = document.getElementById('touchdownSmoke');
  const towPath = document.getElementById('towPath');
  const hudPhase = document.getElementById('hudPhase');
  const hudSpeed = document.getElementById('hudSpeed');
  const hudPitch = document.getElementById('hudPitch');
  const takeoffSection = document.getElementById('takeoff-runway');
  const takeoffStrip = document.getElementById('takeoffStrip');
  const takeoffCenterline = document.getElementById('takeoffCenterline');
  const landingSection = document.getElementById('landing-runway');
  const landingStrip = document.getElementById('landingStrip');
  const landingCenterline = document.getElementById('landingCenterline');
  const landingStatusText = document.getElementById('landingStatusText');
  const portfolioContent = document.getElementById('portfolioContent');
  const scrollBgStage = document.querySelector('.scroll-bg-stage');
  const navbarEl = document.getElementById('navbar');

  if (a350Craft && takeoffSection && landingSection) {
    const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
    const easeOut = (t) => 1 - Math.pow(1 - t, 3);
    const easeInOut = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);

    let flightRaf = null;
    let smokedThisLanding = false;

    const state = {
      x: 0,
      y: 0,
      pitch: 0,
      targetX: 0,
      targetY: 0,
      targetPitch: 0,
      initialized: false
    };

    function computeFlightTargets() {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const craftW = a350Craft.offsetWidth || 320;
      const craftH = a350Craft.offsetHeight || 104;

      // Exact main gear pivot offset inside #a350Craft (matches CSS transform-origin 51.087% 88.667%)
      const pivotX = craftW * 0.51087;
      const pivotY = craftH * 0.88667;

      const takeoffRect = takeoffSection.getBoundingClientRect();
      const takeoffStripRect = takeoffStrip.getBoundingClientRect();
      const landingRect = landingSection.getBoundingClientRect();
      const landingStripRect = landingStrip.getBoundingClientRect();

      const tOff = clamp(-takeoffRect.top / Math.max(1, takeoffSection.offsetHeight - vh * 0.25), 0, 1);
      // tLand starts as landing-runway enters viewport; runway locks at top=0 by tLand=0.50
      const tLand = clamp((vh - landingRect.top) / Math.max(1, landingSection.offsetHeight), 0, 1);

      const cruiseY = Math.max(84, vh * 0.14);
      const takeoffSurfaceY = takeoffStripRect.top + 44;
      const landingSurfaceY = landingStripRect.top + 44;

      let gearRetracted = false;
      let spoilersDeployed = false;
      let thrustLevel = 0.18;
      let phaseText = 'RWY 09L · READY';
      let speedKts = 0;
      let towActive = false;
      let portfolioShiftY = 0;
      let portfolioOpacity = 1;
      let bgOpacity = 1;
      let navOpacity = 1;

      if (tOff < 1) {
        // PHASE 1: PURE FLIGHT SCENE -> TAKEOFF FROM RWY 09L -> DRAG PORTFOLIO IN
        smokedThisLanding = false;
        if (touchdownSmoke) touchdownSmoke.classList.remove('puff');

        const startWheelX = Math.max(craftW * 0.55, vw * 0.16);

        if (tOff < 0.35) {
          // 1a. Takeoff Roll (quadratic acceleration x = 0.5 * a * t^2)
          const u = tOff / 0.35;
          const rollDist = vw * 0.22;
          state.targetX = startWheelX + u * u * rollDist - pivotX;
          state.targetY = takeoffSurfaceY - pivotY;
          state.targetPitch = 0;
          speedKts = Math.round(u * 155);
          thrustLevel = 0.3 + 0.7 * u;
          phaseText = u < 0.05 ? 'RWY 09L · READY' : 'TAKEOFF ROLL';
          portfolioShiftY = 180;
          portfolioOpacity = 0;
          bgOpacity = 0;
          navOpacity = 0;
          if (takeoffCenterline) {
            takeoffCenterline.style.backgroundPositionX = `${-(u * u * 520)}px`;
          }
        } else if (tOff < 0.55) {
          // 1b. VR Rotation around main landing gear pivot
          const u = (tOff - 0.35) / 0.2;
          const rollDist = vw * 0.22 + u * (vw * 0.1);
          state.targetX = startWheelX + rollDist - pivotX;
          state.targetY = takeoffSurfaceY - pivotY;
          state.targetPitch = -11.5 * easeOut(u);
          speedKts = 155 + Math.round(u * 25);
          thrustLevel = 1.0;
          phaseText = 'V1 · ROTATE';
          portfolioShiftY = 180;
          portfolioOpacity = 0;
          bgOpacity = 0;
          navOpacity = 0;
          if (takeoffCenterline) {
            takeoffCenterline.style.backgroundPositionX = `${-(520 + u * 280)}px`;
          }
        } else {
          // 1c. Liftoff & Climbout — A350-1000 drags portfolio into view
          const u = (tOff - 0.55) / 0.45;
          const climbU = easeInOut(u);
          state.targetX = startWheelX + vw * 0.32 - climbU * (vw * 0.14) - pivotX;
          state.targetY = takeoffSurfaceY + (cruiseY - takeoffSurfaceY) * climbU - pivotY;
          state.targetPitch = -11.5 + 8 * climbU;
          gearRetracted = u > 0.2;
          speedKts = 180 + Math.round(u * 100);
          thrustLevel = 0.94;
          phaseText = 'AIRBORNE · DRAGGING PORTFOLIO';
          towActive = u > 0.12;
          portfolioShiftY = 180 * (1 - climbU);
          portfolioOpacity = clamp((u - 0.15) / 0.65, 0, 1);
          bgOpacity = clamp((u - 0.2) / 0.65, 0, 1);
          navOpacity = clamp((u - 0.35) / 0.5, 0, 1);
        }
      } else if (tLand <= 0.01) {
        // PHASE 2: CRUISE & PORTFOLIO DRAG
        smokedThisLanding = false;
        if (touchdownSmoke) touchdownSmoke.classList.remove('puff');

        const cruiseStart = takeoffSection.offsetHeight - vh * 0.25;
        const cruiseEnd = Math.max(cruiseStart + 1, document.documentElement.scrollHeight - vh - landingSection.offsetHeight * 0.88);
        const cProg = clamp((window.scrollY - cruiseStart) / (cruiseEnd - cruiseStart), 0, 1);

        const glideX = vw * 0.18 + cProg * (vw * 0.18);
        const waveY = Math.sin(cProg * Math.PI * 3) * 7;
        state.targetX = glideX - pivotX;
        state.targetY = cruiseY + waveY - pivotY;
        state.targetPitch = -2.2 + Math.cos(cProg * Math.PI * 3) * 1.1;
        gearRetracted = true;
        thrustLevel = 0.65;
        speedKts = 485;
        phaseText = `CRUISE · ${Math.round(cProg * 100)}%`;
        towActive = true;
        portfolioShiftY = 0;
        portfolioOpacity = 1;
        bgOpacity = 1;
        navOpacity = 1;
      } else {
        // PHASE 3: FINAL APPROACH (NOSE DOWN) -> GROUND EFFECT FLARE -> TOUCHDOWN -> ROLLOUT ON LOCKED RWY 27R
        bgOpacity = clamp(1 - tLand * 2.4, 0, 1);
        navOpacity = 1;
        if (tLand < 0.48) {
          // 3a. 3-degree Glideslope Descent: steady nose-down attitude (+5.5 deg) while runway rises & locks
          const u = tLand / 0.48;
          const glideslopeU = easeInOut(u);
          const approachX = vw * 0.18 + u * (vw * 0.22);
          const targetAlt = (landingSurfaceY - 22) - cruiseY;
          state.targetX = approachX - pivotX;
          state.targetY = cruiseY + targetAlt * glideslopeU - pivotY;
          state.targetPitch = -2.0 + 7.5 * Math.min(1, u * 1.4);
          gearRetracted = u < 0.15;
          spoilersDeployed = false;
          speedKts = Math.round(235 - u * 85);
          thrustLevel = 0.35;
          phaseText = 'FINAL APPROACH · GEAR DOWN';
          if (landingStatusText) landingStatusText.textContent = 'On 3° glideslope — nose down, landing gear extended for RWY 27R.';
        } else if (tLand < 0.60) {
          // 3b. Ground-effect Flare on locked runway: sink rate cushions, pitch flares (+5.5 -> -5.0 deg)
          const u = (tLand - 0.48) / 0.12;
          const flareU = easeOut(u);
          const flareX = vw * 0.40 + u * (vw * 0.08);
          state.targetX = flareX - pivotX;
          state.targetY = (landingSurfaceY - 22) + 22 * flareU - pivotY;
          state.targetPitch = 5.5 - 10.5 * flareU;
          gearRetracted = false;
          spoilersDeployed = false;
          speedKts = Math.round(150 - u * 12);
          thrustLevel = 0.2;
          phaseText = 'FLARE · RWY 27R';
          if (landingStatusText) landingStatusText.textContent = 'Flaring in ground effect for main-gear touchdown.';
        } else if (tLand < 0.74) {
          // 3c. Main-Gear Touchdown, Oleo Compression & Spoilers + Nose Gear Lowering
          const u = (tLand - 0.60) / 0.14;
          const touchX = vw * 0.48 + u * (vw * 0.09);
          // Subtle 3px oleo-strut compression bounce right after touchdown
          const oleo = Math.sin(Math.min(1, u * 2.2) * Math.PI) * 3;
          state.targetX = touchX - pivotX;
          state.targetY = landingSurfaceY + oleo - pivotY;
          state.targetPitch = -5.0 * (1 - easeOut(u));
          gearRetracted = false;
          spoilersDeployed = true;
          speedKts = Math.round(138 - u * 52);
          thrustLevel = 0.55; // Reverse thrust spool
          phaseText = 'TOUCHDOWN · REVERSE THRUST';
          if (!smokedThisLanding && touchdownSmoke) {
            smokedThisLanding = true;
            touchdownSmoke.classList.remove('puff');
            void touchdownSmoke.offsetWidth;
            touchdownSmoke.classList.add('puff');
          }
          if (landingCenterline) {
            landingCenterline.style.backgroundPositionX = `${-(u * 260)}px`;
          }
          if (landingStatusText) landingStatusText.textContent = 'Main gear touchdown — spoilers deployed, nose gear settling.';
        } else {
          // 3d. Deceleration Rollout & Safe Stop on RWY 27R
          const u = (tLand - 0.74) / 0.26;
          const decel = 1 - Math.pow(1 - u, 2.2);
          const stopX = vw * 0.57 + decel * (vw * 0.14);
          state.targetX = stopX - pivotX;
          state.targetY = landingSurfaceY - pivotY;
          state.targetPitch = 0;
          gearRetracted = false;
          spoilersDeployed = u < 0.85;
          speedKts = Math.round(86 * (1 - decel));
          thrustLevel = 0.14 * (1 - u);
          phaseText = speedKts < 5 ? 'PARKED · RWY 27R' : 'ROLLOUT · BRAKING';
          if (landingCenterline) {
            landingCenterline.style.backgroundPositionX = `${-(260 + decel * 280)}px`;
          }
          if (landingStatusText) {
            landingStatusText.textContent =
              speedKts < 5
                ? 'Touchdown confirmed — Flight AJ-350 parked safely on RWY 27R.'
                : 'Decelerating smoothly along RWY 27R.';
          }
        }
      }

      if (a350Gear) a350Gear.classList.toggle('retracted', gearRetracted);
      if (a350Spoilers) a350Spoilers.classList.toggle('deployed', spoilersDeployed);
      if (a350Thrust) {
        a350Thrust.style.opacity = String(thrustLevel);
        a350Thrust.style.transform = `scaleX(${0.5 + thrustLevel * 0.9})`;
      }
      if (portfolioContent) {
        portfolioContent.style.transform = portfolioShiftY ? `translate3d(0, ${portfolioShiftY.toFixed(1)}px, 0)` : 'none';
        portfolioContent.style.opacity = String(portfolioOpacity);
      }
      if (scrollBgStage) {
        scrollBgStage.style.opacity = String(bgOpacity);
      }
      if (navbarEl) {
        navbarEl.style.opacity = String(navOpacity);
        navbarEl.style.pointerEvents = navOpacity > 0.1 ? 'auto' : 'none';
      }
      if (hudPhase) hudPhase.textContent = phaseText;
      if (hudSpeed) hudSpeed.textContent = `${speedKts} KTS`;
      if (hudPitch) hudPitch.textContent = `${(-state.targetPitch).toFixed(1)}°`;

      if (!state.initialized) {
        state.x = state.targetX;
        state.y = state.targetY;
        state.pitch = state.targetPitch;
        state.initialized = true;
      }

      state.towActive = towActive;
      scheduleFlightLoop();
    }

    function scheduleFlightLoop() {
      if (flightRaf !== null) return;
      flightRaf = requestAnimationFrame(flightLoop);
    }

    function flightLoop() {
      flightRaf = null;
      const dx = state.targetX - state.x;
      const dy = state.targetY - state.y;
      const dp = state.targetPitch - state.pitch;

      if (Math.abs(dx) > 0.2 || Math.abs(dy) > 0.2 || Math.abs(dp) > 0.05) {
        state.x += dx * 0.22;
        state.y += dy * 0.22;
        state.pitch += dp * 0.22;
        scheduleFlightLoop();
      } else {
        state.x = state.targetX;
        state.y = state.targetY;
        state.pitch = state.targetPitch;
      }

      a350Craft.style.transform = `translate3d(${state.x.toFixed(2)}px, ${state.y.toFixed(2)}px, 0) rotate(${state.pitch.toFixed(2)}deg)`;

      // Update tow-cable Bezier curve from A350 tail to top of portfolio
      if (towPath) {
        if (state.towActive && portfolioContent) {
          const craftW = a350Craft.offsetWidth || 320;
          const craftH = a350Craft.offsetHeight || 104;
          const tailX = state.x + craftW * 0.14;
          const tailY = state.y + craftH * 0.62;
          const portRect = portfolioContent.getBoundingClientRect();
          const anchorX = Math.max(40, Math.min(window.innerWidth - 40, tailX - 70));
          const anchorY = Math.max(tailY + 24, Math.min(window.innerHeight - 20, portRect.top + 14));
          const ctrlX = (tailX + anchorX) / 2 - 20;
          const ctrlY = (tailY + anchorY) / 2 + 18;
          towPath.setAttribute('d', `M ${tailX.toFixed(1)} ${tailY.toFixed(1)} Q ${ctrlX.toFixed(1)} ${ctrlY.toFixed(1)} ${anchorX.toFixed(1)} ${anchorY.toFixed(1)}`);
          towPath.style.opacity = '0.85';
        } else {
          towPath.style.opacity = '0';
        }
      }
    }

    computeFlightTargets();
    window.addEventListener('scroll', computeFlightTargets, { passive: true });
    window.addEventListener('resize', computeFlightTargets);
  }
})();
