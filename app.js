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
})();
