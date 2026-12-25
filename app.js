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

    let lastReelW = 0;
    let lastReelH = 0;
    function resizeReelCanvas(force = false) {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = window.innerWidth;
      const h = window.innerHeight;
      if (!w || !h) return;
      if (!force && lastReelW > 0 && Math.abs(w - lastReelW) <= 2 && Math.abs(h - lastReelH) <= 150) {
        return;
      }
      lastReelW = w;
      lastReelH = h;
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

    // Priority preload: load frame 0 immediately, then defer frames 1..95 so takeoff video gets 100% initial bandwidth
    let portraitBatchStarted = false;
    function loadPortraitIdx(idx) {
      if (frames[idx]) return;
      const img = new Image();
      img.decoding = 'async';
      img.src = getFrameSrc(idx);
      img.addEventListener('load', () => {
        if (idx === Math.round(currentFrame) || lastDrawnIdx === -1) {
          drawFrame(Math.round(currentFrame));
        }
      });
      frames[idx] = img;
    }

    function preloadFramesRest() {
      if (portraitBatchStarted) return;
      portraitBatchStarted = true;
      for (let i = 4; i < TOTAL_FRAMES; i += 4) loadPortraitIdx(i);
      for (let i = 1; i < TOTAL_FRAMES; i++) {
        if (i % 4 !== 0) loadPortraitIdx(i);
      }
    }

    window.__startPortraitPreload = preloadFramesRest;
    loadPortraitIdx(0);
    // Safety timer so portrait still preloads if takeoff finishes slowly or user sits idle
    setTimeout(preloadFramesRest, 4500);
    resizeReelCanvas();
    updateScrollTarget();

    window.addEventListener('resize', () => resizeReelCanvas(false));
    window.addEventListener('scroll', updateScrollTarget, { passive: true });
  }

  // ---------- 9. REAL-VIDEO A350-1000 FLIGHT ENGINE (CANVAS INPAINT + SILKY CROSSFADE TRANSITIONS) ----------
  const a350Craft = document.getElementById('a350Craft');
  const a350Gear = document.getElementById('a350Gear');
  const a350Thrust = document.getElementById('a350Thrust');
  const a350Spoilers = document.getElementById('a350Spoilers');
  const towPath = document.getElementById('towPath');
  const hudPhase = document.getElementById('hudPhase');
  const hudSpeed = document.getElementById('hudSpeed');
  const hudAlt = document.getElementById('hudAlt');
  const hudVs = document.getElementById('hudVs');
  const hudPitch = document.getElementById('hudPitch');

  const takeoffSection = document.getElementById('takeoff-runway');
  const takeoffStage = document.getElementById('takeoffStage');
  const takeoffVideo = document.getElementById('takeoffVideo');
  const takeoffCanvas = document.getElementById('takeoffCanvas');
  const takeoffIntro = document.getElementById('takeoffIntro');
  const takeoffRailFill = document.getElementById('takeoffRailFill');

  const landingSection = document.getElementById('landing-runway');
  const landingStage = document.getElementById('landingStage');
  const landingVideo = document.getElementById('landingVideo');
  const landingCanvas = document.getElementById('landingCanvas');
  const landingIntro = document.getElementById('landingIntro');
  const landingStatusText = document.getElementById('landingStatusText');
  const landingRailFill = document.getElementById('landingRailFill');

  const portfolioContent = document.getElementById('portfolioContent');
  const scrollBgStage = document.querySelector('.scroll-bg-stage');
  const navbarEl = document.getElementById('navbar');

  if (takeoffSection && landingSection) {
    const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
    const lerp = (a, b, t) => a + (b - a) * t;
    const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);
    const easeInOutCubic = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

    // Calibrated real-world Airbus A350-1000 physics keyframes (matched to video seconds 0..15)
    const TAKEOFF_KF = [
      { t: 0.0, gs: 0, alt: 0, vs: 0, pitch: 0.0, phase: 'RWY 09L · READY' },
      { t: 1.6, gs: 6, alt: 0, vs: 0, pitch: 0.0, phase: 'RWY 09L · TOGA SPOOL-UP' },
      { t: 2.6, gs: 22, alt: 0, vs: 0, pitch: 0.0, phase: 'TAKEOFF ROLL · THRUST SET' },
      { t: 4.5, gs: 88, alt: 0, vs: 0, pitch: 0.0, phase: 'TAKEOFF ROLL · 80 KTS+' },
      { t: 6.3, gs: 148, alt: 0, vs: 0, pitch: 0.2, phase: 'V1 · COMMITTED' },
      { t: 6.9, gs: 158, alt: 0, vs: 0, pitch: 3.5, phase: 'VR · ROTATE' },
      { t: 8.8, gs: 170, alt: 8, vs: 320, pitch: 10.8, phase: 'VR · ROTATE' },
      { t: 9.6, gs: 176, alt: 35, vs: 950, pitch: 12.6, phase: 'VLOF · LIFTOFF' },
      { t: 11.5, gs: 192, alt: 380, vs: 2150, pitch: 14.0, phase: 'POSITIVE CLIMB · GEAR UP' },
      { t: 13.5, gs: 214, alt: 1050, vs: 2600, pitch: 13.2, phase: 'INITIAL CLIMB · V2+' },
      { t: 15.0, gs: 232, alt: 1650, vs: 2650, pitch: 12.4, phase: 'CLIMBOUT · TO FL370' }
    ];

    const LANDING_KF = [
      { t: 0.0, gs: 155, alt: 350, vs: -780, pitch: 2.1, phase: 'FINAL APPROACH · RWY 27R' },
      { t: 2.0, gs: 149, alt: 205, vs: -740, pitch: 2.4, phase: 'FINAL APPROACH · 3° GS' },
      { t: 3.6, gs: 143, alt: 65, vs: -690, pitch: 2.8, phase: 'SHORT FINAL · 50 FT' },
      { t: 4.6, gs: 139, alt: 22, vs: -380, pitch: 4.5, phase: 'FLARE · RETARD' },
      { t: 5.4, gs: 136, alt: 0, vs: 0, pitch: 5.4, phase: 'MAIN GEAR TOUCHDOWN' },
      { t: 6.5, gs: 124, alt: 0, vs: 0, pitch: 3.1, phase: 'TOUCHDOWN · SPOILERS' },
      { t: 8.4, gs: 98, alt: 0, vs: 0, pitch: 0.2, phase: 'NOSE DOWN · REV THRUST' },
      { t: 10.5, gs: 68, alt: 0, vs: 0, pitch: 0.0, phase: 'AUTOBRAKE · ROLLOUT' },
      { t: 13.0, gs: 28, alt: 0, vs: 0, pitch: 0.0, phase: 'DECELERATING · RWY 27R' },
      { t: 14.5, gs: 8, alt: 0, vs: 0, pitch: 0.0, phase: 'TAXI SPEED · RWY 27R' },
      { t: 15.0, gs: 0, alt: 0, vs: 0, pitch: 0.0, phase: 'ARRIVED · RWY 27R' }
    ];

    function samplePhysics(kf, normProgress) {
      const t = clamp(normProgress, 0, 1) * 15.0;
      for (let i = 0; i < kf.length - 1; i++) {
        const a = kf[i];
        const b = kf[i + 1];
        if (t >= a.t && t <= b.t) {
          const u = (t - a.t) / Math.max(0.0001, b.t - a.t);
          return {
            gs: lerp(a.gs, b.gs, u),
            alt: lerp(a.alt, b.alt, u),
            vs: lerp(a.vs, b.vs, u),
            pitch: lerp(a.pitch, b.pitch, u),
            phase: u < 0.65 ? a.phase : b.phase
          };
        }
      }
      const last = kf[kf.length - 1];
      return { gs: last.gs, alt: last.alt, vs: last.vs, pitch: last.pitch, phase: last.phase };
    }

    function formatAlt(altFt) {
      const rounded = Math.round(altFt);
      if (rounded >= 18000) return `FL${Math.round(rounded / 100)}`;
      return `${rounded.toLocaleString('en-US')} FT`;
    }

    function formatVs(vsFpm) {
      const r = Math.round(vsFpm / 50) * 50;
      if (r === 0) return '0 FPM';
      return `${r > 0 ? '+' : ''}${r.toLocaleString('en-US')} FPM`;
    }

    // Offscreen reusable elliptical alpha feather mask for seamless tarmac watermark inpainting
    function createPatchRig() {
      const pc = document.createElement('canvas');
      pc.width = 160;
      pc.height = 140;
      const pctx = pc.getContext('2d');
      return { canvas: pc, ctx: pctx };
    }

    function resizeVideoCanvas(canvas) {
      if (!canvas) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = window.innerWidth;
      const h = window.innerHeight;
      if (!w || !h) return;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      const ctx = canvas.getContext('2d');
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    // Pre-bake seamless tarmac watermark removal directly into a reusable canvas (ZERO per-frame allocations / GC pauses!)
    function bakeIntoCanvas(video, targetCanvas, targetCtx, capW, capH, wmNorm, patchRig, useBlur) {
      if (targetCanvas.width !== capW || targetCanvas.height !== capH) {
        targetCanvas.width = capW;
        targetCanvas.height = capH;
      }
      const vidW = video.videoWidth || 1920;
      const vidH = video.videoHeight || 1080;

      targetCtx.drawImage(video, 0, 0, capW, capH);

      const cx = wmNorm.x;
      const cy = wmNorm.y;
      const pwNorm = wmNorm.w;
      const phNorm = wmNorm.h;

      const dstX = capW * (cx - pwNorm / 2);
      const dstY = capH * (cy - phNorm / 2);
      const dstW = capW * pwNorm;
      const dstH = capH * phNorm;

      const pw = Math.max(48, Math.ceil(dstW));
      const ph = Math.max(48, Math.ceil(dstH));
      if (patchRig.canvas.width !== pw || patchRig.canvas.height !== ph) {
        patchRig.canvas.width = pw;
        patchRig.canvas.height = ph;
        patchRig.grad = null;
      }

      const pctx = patchRig.ctx;
      pctx.save();
      pctx.globalCompositeOperation = 'source-over';
      pctx.clearRect(0, 0, pw, ph);

      // Sample clean wet-tarmac donor pixels strictly away from the star (x: 0.77..0.855)
      const sy = vidH * (cy - phNorm / 2);
      const sh = vidH * phNorm;
      const sw = vidW * (pwNorm * 0.92);
      const leftSx = vidW * Math.max(0, cx - pwNorm / 2 - pwNorm * 1.05);
      const lowerSy = vidH * Math.min(1 - phNorm * 0.6, cy + phNorm / 2 + 0.01);
      const lowerSh = vidH * Math.min(phNorm * 0.6, 1 - lowerSy / vidH);

      if (useBlur) pctx.filter = 'blur(3px)';
      pctx.globalAlpha = 1;
      pctx.drawImage(video, leftSx, sy, sw, sh, -4, -4, pw + 8, ph + 8);
      if (lowerSh > 4) {
        pctx.globalAlpha = 0.28;
        pctx.drawImage(video, leftSx + sw * 0.15, lowerSy, sw * 0.85, lowerSh, -4, -4, pw + 8, ph + 8);
      }
      if (useBlur) pctx.filter = 'none';
      pctx.globalAlpha = 1;

      if (!patchRig.grad) {
        const grad = pctx.createRadialGradient(pw / 2, ph / 2, Math.min(pw, ph) * 0.28, pw / 2, ph / 2, Math.max(pw, ph) * 0.5);
        grad.addColorStop(0, 'rgba(0,0,0,1)');
        grad.addColorStop(0.68, 'rgba(0,0,0,0.96)');
        grad.addColorStop(1, 'rgba(0,0,0,0)');
        patchRig.grad = grad;
      }

      pctx.globalCompositeOperation = 'destination-in';
      pctx.fillStyle = patchRig.grad;
      pctx.beginPath();
      pctx.ellipse(pw / 2, ph / 2, pw * 0.49, ph * 0.49, 0, 0, Math.PI * 2);
      pctx.fill();
      pctx.restore();

      // Match the subtle vignette tone of the bottom-right corner so patch blends invisibly
      targetCtx.save();
      if (useBlur) targetCtx.filter = 'brightness(0.90)';
      targetCtx.drawImage(patchRig.canvas, dstX, dstY, dstW, dstH);
      targetCtx.restore();
    }

    function drawCoverSource(canvas, src, srcW, srcH) {
      if (!canvas || !src || !srcW || !srcH) return;
      const cw = window.innerWidth;
      const ch = window.innerHeight;
      if (!cw || !ch) return;
      const ctx = canvas.getContext('2d');
      const aspect = cw / ch;

      if (aspect >= 1.15) {
        // Landscape / laptop: exact full-bleed cover (unchanged!)
        const scale = Math.max(cw / srcW, ch / srcH);
        const dw = srcW * scale;
        const dh = srcH * scale;
        const dx = (cw - dw) / 2;
        const dy = (ch - dh) / 2;
        ctx.drawImage(src, dx, dy, dw, dh);
        return;
      }

      // Portrait / phone: keep 100% of the Airbus A350-1000 visible from tail to nose
      // over a softly tinted crimson-obsidian ambient backdrop with feathered edges.
      ctx.fillStyle = '#070406';
      ctx.fillRect(0, 0, cw, ch);

      // Soft ambient fill from the video frame matching the weather/sky tone
      ctx.save();
      ctx.globalAlpha = 0.24;
      const bgScale = Math.max(cw / srcW, ch / srcH);
      const bgW = srcW * bgScale;
      const bgH = srcH * bgScale;
      ctx.drawImage(src, (cw - bgW) / 2, (ch - bgH) / 2, bgW, bgH);
      ctx.restore();

      // Main crisp widescreen aircraft frame centered at full phone width (or max 62% viewport height)
      const fitScale = Math.min(cw / srcW, (ch * 0.62) / srcH);
      const dw = srcW * fitScale;
      const dh = srcH * fitScale;
      const dx = (cw - dw) / 2;
      const dy = (ch - dh) / 2 + ch * 0.02;
      ctx.drawImage(src, dx, dy, dw, dh);

      // Feather top & bottom edges of the fitted video smoothly into the dark night backdrop
      const fadeH = Math.max(24, dh * 0.14);
      const topFade = ctx.createLinearGradient(0, dy - 1, 0, dy + fadeH);
      topFade.addColorStop(0, 'rgba(7, 4, 6, 0.96)');
      topFade.addColorStop(1, 'rgba(7, 4, 6, 0)');
      ctx.fillStyle = topFade;
      ctx.fillRect(0, dy - 2, cw, fadeH + 2);

      const botFade = ctx.createLinearGradient(0, dy + dh - fadeH, 0, dy + dh + 1);
      botFade.addColorStop(0, 'rgba(7, 4, 6, 0)');
      botFade.addColorStop(1, 'rgba(7, 4, 6, 0.96)');
      ctx.fillStyle = botFade;
      ctx.fillRect(0, dy + dh - fadeH, cw, fadeH + 2);
    }

    function createVideoScrubber(video, canvas, wmNorm, label) {
      const isCompact = window.innerWidth <= 768;
      // Keep full 96 slots on laptop; use lighter 64 slots on phones for snappy RAM & decode speed
      const FRAME_SLOTS = isCompact ? 64 : 96;
      const rig = createPatchRig();
      // 3-canvas ring buffer: zero GC allocation churn while extracting 96 frames on Vercel
      const ring = [0, 1, 2].map(() => {
        const c = document.createElement('canvas');
        return { canvas: c, ctx: c.getContext('2d') };
      });
      let ringIdx = 0;
      const cache = new Array(FRAME_SLOTS).fill(null);

      const scrubber = {
        targetProgress: 0,
        smoothProgress: 0,
        duration: 15,
        ready: false,
        capW: 1152,
        capH: 648,
        loadedCount: 0,
        lastDrawnKey: '',
        extracting: false,
        extracted: false,
        onExtractDone: null,
        findNearest(idx) {
          if (cache[idx]?.complete && cache[idx].naturalWidth > 0) return { img: cache[idx], idx };
          for (let offset = 1; offset < FRAME_SLOTS; offset++) {
            const r = idx + offset;
            if (r < FRAME_SLOTS && cache[r]?.complete && cache[r].naturalWidth > 0) return { img: cache[r], idx: r };
            const l = idx - offset;
            if (l >= 0 && cache[l]?.complete && cache[l].naturalWidth > 0) return { img: cache[l], idx: l };
          }
          return null;
        },
        draw(force = false) {
          if (!canvas) return;
          const idx = Math.round(clamp(scrubber.smoothProgress, 0, 1) * (FRAME_SLOTS - 1));
          const hit = scrubber.findNearest(idx);
          if (hit) {
            const key = `c-${hit.idx}`;
            if (force || scrubber.lastDrawnKey !== key) {
              drawCoverSource(canvas, hit.img, hit.img.naturalWidth, hit.img.naturalHeight);
              scrubber.lastDrawnKey = key;
            }
          } else if (video && video.readyState >= 2) {
            // Ultra-fast zero-blur fallback before cached frames land
            const slot = ring[0];
            bakeIntoCanvas(video, slot.canvas, slot.ctx, scrubber.capW, scrubber.capH, wmNorm, rig, false);
            drawCoverSource(canvas, slot.canvas, slot.canvas.width, slot.canvas.height);
            scrubber.lastDrawnKey = `v-${video.currentTime.toFixed(2)}`;
          }
        },
        captureCurrentFrame(slotIdx) {
          if (!video || video.readyState < 2 || cache[slotIdx]) return;
          const cw = scrubber.capW;
          const ch = scrubber.capH;
          const buf = ring[ringIdx];
          ringIdx = (ringIdx + 1) % ring.length;

          bakeIntoCanvas(video, buf.canvas, buf.ctx, cw, ch, wmNorm, rig, true);

          // Store as compact async-decoded JPEG blob (~38KB/frame) for 0ms scrub lag
          cache[slotIdx] = { pending: true };
          buf.canvas.toBlob((blob) => {
            if (!blob) {
              cache[slotIdx] = null;
              return;
            }
            const url = URL.createObjectURL(blob);
            const img = new Image();
            img.decoding = 'async';
            img.src = url;
            const onReady = () => {
              cache[slotIdx] = img;
              scrubber.loadedCount += 1;
              if (slotIdx === 0 || scrubber.loadedCount <= 2 || Math.abs(Math.round(scrubber.smoothProgress * (FRAME_SLOTS - 1)) - slotIdx) <= 1) {
                scrubber.draw(true);
              }
            };
            if (typeof img.decode === 'function') {
              img.decode().then(onReady).catch(onReady);
            } else {
              img.onload = onReady;
            }
          }, 'image/jpeg', 0.72);
        },
        startExtraction() {
          if (!video || scrubber.extracting || scrubber.extracted) return;
          scrubber.extracting = true;

          const startPlay = () => {
            const vidW = video.videoWidth || 1920;
            const vidH = video.videoHeight || 1080;
            const maxW = window.innerWidth <= 768 ? 720 : window.innerWidth <= 960 ? 854 : 1152;
            const scale = Math.min(1, maxW / vidW);
            scrubber.capW = Math.round(vidW * scale);
            scrubber.capH = Math.round(vidH * scale);
            scrubber.duration = Number.isFinite(video.duration) && video.duration > 0 ? video.duration : 15;
            scrubber.ready = true;

            // Play forward at 3.2x muted so hardware decoder emits frames sequentially (fastest cache fill)
            video.muted = true;
            video.defaultMuted = true;
            video.setAttribute('muted', '');
            video.setAttribute('playsinline', '');
            video.playbackRate = 3.2;
            video.currentTime = 0;

            const onFrame = () => {
              if (!scrubber.extracting) return;
              const p = clamp(video.currentTime / Math.max(0.1, scrubber.duration), 0, 1);
              const slot = Math.min(FRAME_SLOTS - 1, Math.round(p * (FRAME_SLOTS - 1)));
              scrubber.captureCurrentFrame(slot);
              if (video.ended || p >= 0.995) {
                finish();
                return;
              }
              if (typeof video.requestVideoFrameCallback === 'function') {
                video.requestVideoFrameCallback(onFrame);
              } else {
                setTimeout(onFrame, 60);
              }
            };

            const finish = () => {
              if (scrubber.extracted) return;
              scrubber.extracting = false;
              scrubber.extracted = true;
              video.pause();
              video.playbackRate = 1;
              scrubber.draw(true);
              if (typeof scrubber.onExtractDone === 'function') {
                scrubber.onExtractDone();
              }
            };

            video.addEventListener('ended', finish, { once: true });
            const p = video.play();
            if (p && typeof p.then === 'function') {
              p.then(() => {
                if (typeof video.requestVideoFrameCallback === 'function') {
                  video.requestVideoFrameCallback(onFrame);
                } else {
                  setTimeout(onFrame, 40);
                }
              }).catch(() => {
                // Fallback if autoplay blocked: keep scrubbing video directly
                scrubber.extracting = false;
                if (typeof scrubber.onExtractDone === 'function') scrubber.onExtractDone();
              });
            }
          };

          if (video.readyState >= 2) startPlay();
          else video.addEventListener('loadeddata', startPlay, { once: true });
        }
      };

      if (!video || !canvas) return scrubber;
      resizeVideoCanvas(canvas);
      video.addEventListener('loadeddata', () => {
        scrubber.ready = true;
        scrubber.captureCurrentFrame(0);
        scrubber.draw(true);
      }, { once: true });
      video.addEventListener('seeked', () => {
        if (!scrubber.extracting && scrubber.loadedCount < 10) scrubber.draw(true);
      });

      return scrubber;
    }

    // Verified Veo/Gemini star bounds on both 16:9 clips (baked cleanly out of every cached frame)
    const takeoffScrub = createVideoScrubber(takeoffVideo, takeoffCanvas, { x: 0.906, y: 0.844, w: 0.088, h: 0.145 }, 'takeoff');
    const landingScrub = createVideoScrubber(landingVideo, landingCanvas, { x: 0.906, y: 0.844, w: 0.088, h: 0.145 }, 'landing');

    // Give takeoff 100% of Vercel's initial bandwidth & CPU; once cached, kick off portrait + landing!
    takeoffScrub.onExtractDone = () => {
      if (typeof window.__startPortraitPreload === 'function') window.__startPortraitPreload();
      if (landingVideo) landingVideo.preload = 'auto';
      landingScrub.startExtraction();
    };
    takeoffScrub.startExtraction();

    let flightRaf = null;
    const smoothHud = { gs: 0, alt: 0, vs: 0, pitch: 0, phase: 'RWY 09L · READY', targetGs: 0, targetAlt: 0, targetVs: 0, targetPitch: 0 };
    const cruiseState = { x: 0, y: 0, pitch: -2, targetX: 0, targetY: 0, targetPitch: -2, visible: false, initialized: false };

    function setStageVisual(stage, opacity, scale) {
      if (!stage) return;
      const clampedOp = clamp(opacity, 0, 1);
      stage.style.opacity = clampedOp.toFixed(3);
      stage.style.visibility = clampedOp > 0.01 ? 'visible' : 'hidden';
      stage.style.pointerEvents = clampedOp > 0.45 ? 'auto' : 'none';
      stage.style.transform = scale !== 1 ? `scale3d(${scale.toFixed(4)}, ${scale.toFixed(4)}, 1)` : 'none';
    }

    function updateFlightState() {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const takeoffRect = takeoffSection.getBoundingClientRect();
      const landingRect = landingSection.getBoundingClientRect();

      const takeoffRunwaySpan = Math.max(1, takeoffSection.offsetHeight - vh);
      const landingRunwaySpan = Math.max(1, landingSection.offsetHeight - vh);

      // Pinned takeoff video progress [0..1]
      const tOff = clamp(-takeoffRect.top / takeoffRunwaySpan, 0, 1);
      // Smooth crossfade out of takeoff into portfolio as takeoffSection leaves viewport [0..1]
      const tTakeoffExit = takeoffRect.bottom < vh ? clamp((vh - takeoffRect.bottom) / vh, 0, 1) : 0;

      // Smooth crossfade into landing video as landingSection enters viewport [0..1]
      const tLandingEnter = landingRect.top < vh ? clamp((vh - landingRect.top) / vh, 0, 1) : 0;
      // Pinned landing video progress [0..1]
      const tLand = landingRect.top <= 0 ? clamp(-landingRect.top / landingRunwaySpan, 0, 1) : 0;

      takeoffScrub.targetProgress = tOff;
      landingScrub.targetProgress = tLand;

      if (takeoffRailFill) takeoffRailFill.style.width = `${(tOff * 100).toFixed(2)}%`;
      if (landingRailFill) landingRailFill.style.width = `${(tLand * 100).toFixed(2)}%`;

      // Smooth fade of takeoff intro title once roll begins
      if (takeoffIntro) {
        const introOpacity = clamp(1 - (tOff - 0.08) / 0.18, 0, 1);
        takeoffIntro.style.opacity = introOpacity.toFixed(3);
        takeoffIntro.style.transform = `translate3d(0, ${(-(1 - introOpacity) * 26).toFixed(1)}px, 0)`;
        takeoffIntro.style.pointerEvents = introOpacity > 0.15 ? 'auto' : 'none';
      }

      // Compute eased crossfades for Scene 1 -> Scene 2 and Scene 2 -> Scene 3
      const exitEase = easeInOutCubic(tTakeoffExit);
      // Delay landing crossfade slightly so #contact stays 100% crisp until you scroll past the footer
      const enterEase = easeInOutCubic(clamp((tLandingEnter - 0.12) / 0.88, 0, 1));

      const takeoffOpacity = tTakeoffExit > 0 ? 1 - exitEase : 1;
      const landingOpacity = tLandingEnter > 0 ? enterEase : 0;

      setStageVisual(takeoffStage, takeoffOpacity, 1 + exitEase * 0.045);
      setStageVisual(landingStage, landingOpacity, 1.045 - enterEase * 0.045);

      // Portfolio & portrait background fade smoothly opposite the fixed video stages
      let bgOpacity = 0;
      let navOpacity = 0;
      let portfolioOpacity = 0;
      let portfolioShiftY = 0;
      let showCruiser = false;

      // Start preloading portrait immediately if user skips or scrolls past takeoff early
      if (takeoffRect.bottom < vh * 1.15 && typeof window.__startPortraitPreload === 'function') {
        window.__startPortraitPreload();
      }

      if (takeoffRect.bottom > vh) {
        // Scene 1: Pure takeoff video
        const phys = samplePhysics(TAKEOFF_KF, tOff);
        smoothHud.phase = phys.phase;
        smoothHud.targetGs = phys.gs;
        smoothHud.targetAlt = phys.alt;
        smoothHud.targetVs = phys.vs;
        smoothHud.targetPitch = phys.pitch;
        portfolioOpacity = 0;
        portfolioShiftY = 64;
      } else if (landingRect.top > 0) {
        // Scene 2: Portfolio revealed seamlessly via crossfade & cubic glide
        const rev = easeOutCubic(tTakeoffExit);
        if (tTakeoffExit < 1) {
          bgOpacity = exitEase;
          portfolioOpacity = exitEase;
          portfolioShiftY = 64 * (1 - rev);
          navOpacity = clamp((exitEase - 0.15) / 0.75, 0, 1);
        } else {
          bgOpacity = 1 - enterEase;
          portfolioOpacity = 1 - enterEase * 0.92;
          portfolioShiftY = -28 * enterEase;
          navOpacity = 1 - enterEase;
        }

        const cruiseStart = takeoffSection.offsetHeight;
        const cruiseEnd = Math.max(cruiseStart + 1, document.documentElement.scrollHeight - landingSection.offsetHeight - vh * 0.25);
        const cProg = clamp((window.scrollY - cruiseStart) / (cruiseEnd - cruiseStart), 0, 1);

        if (cProg < 0.22) {
          const u = cProg / 0.22;
          smoothHud.targetAlt = lerp(1650, 35000, Math.pow(u, 0.85));
          smoothHud.targetGs = lerp(232, 488, u);
          smoothHud.targetVs = lerp(2650, 1100, u);
          smoothHud.targetPitch = lerp(12.4, 2.2, u);
          smoothHud.phase = smoothHud.targetAlt >= 18000 ? `CLIMB · ${formatAlt(smoothHud.targetAlt)}` : 'CLIMB · TO FL350';
        } else if (cProg < 0.72) {
          const u = (cProg - 0.22) / 0.5;
          smoothHud.targetAlt = lerp(35000, 37000, u);
          smoothHud.targetGs = 488;
          smoothHud.targetVs = 0;
          smoothHud.targetPitch = 2.0 + Math.sin(u * Math.PI * 2) * 0.15;
          smoothHud.phase = `CRUISE · M 0.85 · ${Math.round(cProg * 100)}%`;
        } else {
          const u = (cProg - 0.72) / 0.28;
          smoothHud.targetAlt = lerp(37000, 350, Math.pow(u, 0.78));
          smoothHud.targetGs = lerp(488, 155, Math.pow(u, 1.1));
          smoothHud.targetVs = u < 0.82 ? lerp(-1450, -1850, Math.sin(u * Math.PI)) : lerp(-1650, -780, (u - 0.82) / 0.18);
          smoothHud.targetPitch = lerp(2.0, -0.8, u * 0.7);
          smoothHud.phase = smoothHud.targetAlt < 2500 ? 'APPROACH · RWY 27R' : `DESCENT · ${formatAlt(smoothHud.targetAlt)}`;
        }

        showCruiser = tTakeoffExit > 0.75 && tLandingEnter < 0.25;
        if (a350Craft) {
          const craftW = a350Craft.offsetWidth || 148;
          const craftH = a350Craft.offsetHeight || 48;
          cruiseState.targetX = lerp(vw * 0.08, vw * 0.68, cProg) - craftW * 0.5;
          cruiseState.targetY = 66 + Math.sin(cProg * Math.PI * 3) * 5 - craftH * 0.5;
          cruiseState.targetPitch = -smoothHud.targetPitch * 0.6;
        }
      } else {
        // Scene 3: Pure landing video (pinned & locked on RWY 27R)
        const phys = samplePhysics(LANDING_KF, tLand);
        smoothHud.phase = phys.phase;
        smoothHud.targetGs = phys.gs;
        smoothHud.targetAlt = phys.alt;
        smoothHud.targetVs = phys.vs;
        smoothHud.targetPitch = phys.pitch;
        bgOpacity = 0;
        navOpacity = 0;
        portfolioOpacity = 0;

        if (landingStatusText) {
          if (tLand < 0.24) {
            landingStatusText.textContent = 'On 3° glideslope — descending toward wet Runway 27R.';
          } else if (tLand < 0.36) {
            landingStatusText.textContent = 'Flaring over wet threshold for main-gear touchdown.';
          } else if (tLand < 0.56) {
            landingStatusText.textContent = 'Main gear touchdown — spoilers deployed & reverse thrust active.';
          } else if (tLand < 0.94) {
            landingStatusText.textContent = 'Decelerating smoothly along wet Runway 27R.';
          } else {
            landingStatusText.textContent = 'Touchdown confirmed — Flight AJ-350 arrived safely at RWY 27R.';
          }
        }
        if (landingIntro) {
          const showArrival = tLand < 0.14 || tLand > 0.72;
          landingIntro.style.opacity = showArrival ? '1' : '0';
          landingIntro.style.pointerEvents = showArrival ? 'auto' : 'none';
        }
      }

      if (portfolioContent) {
        portfolioContent.style.opacity = portfolioOpacity.toFixed(3);
        portfolioContent.style.transform = Math.abs(portfolioShiftY) > 0.4 ? `translate3d(0, ${portfolioShiftY.toFixed(1)}px, 0)` : 'none';
        portfolioContent.style.pointerEvents = portfolioOpacity > 0.35 ? 'auto' : 'none';
      }
      if (scrollBgStage) scrollBgStage.style.opacity = bgOpacity.toFixed(3);
      if (navbarEl) {
        navbarEl.style.opacity = navOpacity.toFixed(3);
        navbarEl.style.pointerEvents = navOpacity > 0.2 ? 'auto' : 'none';
      }
      const flightHudEl = document.getElementById('flightHud');
      if (flightHudEl) {
        if (window.innerWidth > 960) {
          flightHudEl.style.top = navOpacity < 0.15 ? '18px' : '78px';
        } else {
          flightHudEl.style.top = navOpacity < 0.15
            ? 'calc(env(safe-area-inset-top, 0px) + 16px)'
            : 'calc(env(safe-area-inset-top, 0px) + 70px)';
        }
      }

      cruiseState.visible = showCruiser;
      if (a350Craft) a350Craft.style.opacity = showCruiser ? '0.78' : '0';
      if (a350Gear) a350Gear.classList.add('retracted');
      if (a350Spoilers) a350Spoilers.classList.remove('deployed');
      if (a350Thrust) {
        a350Thrust.style.opacity = '0.55';
        a350Thrust.style.transform = 'scaleX(0.95)';
      }

      if (!cruiseState.initialized) {
        cruiseState.x = cruiseState.targetX;
        cruiseState.y = cruiseState.targetY;
        cruiseState.pitch = cruiseState.targetPitch;
        smoothHud.gs = smoothHud.targetGs;
        smoothHud.alt = smoothHud.targetAlt;
        smoothHud.vs = smoothHud.targetVs;
        smoothHud.pitch = smoothHud.targetPitch;
        cruiseState.initialized = true;
      }

      scheduleFlightLoop();
    }

    function stepVideoScrub(video, scrub) {
      if (!scrub) return false;
      const diff = scrub.targetProgress - scrub.smoothProgress;
      let moving = false;
      if (Math.abs(diff) > 0.0005) {
        scrub.smoothProgress += diff * 0.2;
        moving = true;
      } else {
        scrub.smoothProgress = scrub.targetProgress;
      }

      if (scrub.loadedCount >= 3) {
        // Zero-lag 60fps cached-frame playback (instant forward & reverse!)
        scrub.draw(false);
        return moving;
      }

      // Brief fallback only while first frames extract (skip seeking if extractor is playing forward)
      if (!video || !scrub.ready || scrub.extracting) return moving;
      const maxT = Math.max(0.1, scrub.duration - 0.05);
      const desiredTime = clamp(scrub.smoothProgress * maxT, 0, maxT);
      if (Math.abs(video.currentTime - desiredTime) > 0.04) {
        moving = true;
        if (!video.seeking) {
          try { video.currentTime = desiredTime; } catch { }
        }
      }
      if (video.seeking) moving = true;
      return moving;
    }

    function scheduleFlightLoop() {
      if (flightRaf !== null) return;
      flightRaf = requestAnimationFrame(flightLoop);
    }

    function flightLoop() {
      flightRaf = null;
      const tMoving = stepVideoScrub(takeoffVideo, takeoffScrub);
      const lMoving = stepVideoScrub(landingVideo, landingScrub);

      // Smoothly damp telemetry HUD values alongside video inertial damping
      const hDiff = Math.abs(smoothHud.targetGs - smoothHud.gs)
        + Math.abs(smoothHud.targetAlt - smoothHud.alt) * 0.02
        + Math.abs(smoothHud.targetVs - smoothHud.vs) * 0.05
        + Math.abs(smoothHud.targetPitch - smoothHud.pitch) * 5;
      let hMoving = false;
      if (hDiff > 0.25) {
        smoothHud.gs = lerp(smoothHud.gs, smoothHud.targetGs, 0.18);
        smoothHud.alt = lerp(smoothHud.alt, smoothHud.targetAlt, 0.18);
        smoothHud.vs = lerp(smoothHud.vs, smoothHud.targetVs, 0.18);
        smoothHud.pitch = lerp(smoothHud.pitch, smoothHud.targetPitch, 0.18);
        hMoving = true;
      } else {
        smoothHud.gs = smoothHud.targetGs;
        smoothHud.alt = smoothHud.targetAlt;
        smoothHud.vs = smoothHud.targetVs;
        smoothHud.pitch = smoothHud.targetPitch;
      }

      if (hudPhase) hudPhase.textContent = smoothHud.phase;
      if (hudSpeed) hudSpeed.textContent = `${Math.round(smoothHud.gs)} KTS`;
      if (hudAlt) hudAlt.textContent = formatAlt(smoothHud.alt);
      if (hudVs) hudVs.textContent = formatVs(smoothHud.vs);
      if (hudPitch) hudPitch.textContent = `${smoothHud.pitch >= 0 ? '+' : ''}${smoothHud.pitch.toFixed(1)}°`;

      const dx = cruiseState.targetX - cruiseState.x;
      const dy = cruiseState.targetY - cruiseState.y;
      const dp = cruiseState.targetPitch - cruiseState.pitch;
      let cMoving = false;
      if (Math.abs(dx) > 0.2 || Math.abs(dy) > 0.2 || Math.abs(dp) > 0.05) {
        cruiseState.x += dx * 0.18;
        cruiseState.y += dy * 0.18;
        cruiseState.pitch += dp * 0.18;
        cMoving = true;
      } else {
        cruiseState.x = cruiseState.targetX;
        cruiseState.y = cruiseState.targetY;
        cruiseState.pitch = cruiseState.targetPitch;
      }

      if (a350Craft && cruiseState.visible) {
        a350Craft.style.transform = `translate3d(${cruiseState.x.toFixed(2)}px, ${cruiseState.y.toFixed(2)}px, 0) rotate(${cruiseState.pitch.toFixed(2)}deg)`;
      }

      if (towPath) {
        if (cruiseState.visible && portfolioContent) {
          const craftW = a350Craft.offsetWidth || 148;
          const craftH = a350Craft.offsetHeight || 48;
          const tailX = cruiseState.x + craftW * 0.14;
          const tailY = cruiseState.y + craftH * 0.62;
          const anchorX = Math.max(24, tailX - 58);
          const anchorY = tailY + 26;
          towPath.setAttribute('d', `M ${tailX.toFixed(1)} ${tailY.toFixed(1)} Q ${((tailX + anchorX) / 2).toFixed(1)} ${(tailY + 18).toFixed(1)} ${anchorX.toFixed(1)} ${anchorY.toFixed(1)}`);
          towPath.style.opacity = '0.75';
        } else {
          towPath.style.opacity = '0';
        }
      }

      if (tMoving || lMoving || hMoving || cMoving) {
        scheduleFlightLoop();
      }
    }

    // Ignore tiny mobile browser address-bar height shifts so canvases never flash mid-scroll
    let lastResizeW = window.innerWidth;
    let lastResizeH = window.innerHeight;
    function handleResize() {
      const w = window.innerWidth;
      const h = window.innerHeight;
      const widthChanged = Math.abs(w - lastResizeW) > 2;
      const bigHeightChange = Math.abs(h - lastResizeH) > 150;
      if (widthChanged || bigHeightChange) {
        lastResizeW = w;
        lastResizeH = h;
        resizeVideoCanvas(takeoffCanvas);
        resizeVideoCanvas(landingCanvas);
        takeoffScrub.draw(true);
        landingScrub.draw(true);
      }
      updateFlightState();
    }

    updateFlightState();
    window.addEventListener('scroll', updateFlightState, { passive: true });
    window.addEventListener('resize', handleResize);
  }

  // ---------- 10. INTERACTIVE TAKEOFF INTRO (ROLE ROTATOR, LAUNCH CLICK & DEPTH PARALLAX) ----------
  const roleRotator = document.getElementById('roleRotator');
  const roleText = document.getElementById('roleText');
  const roleDotsWrap = document.getElementById('roleDots');
  const scrollLaunchBtn = document.getElementById('scrollLaunchBtn');
  const takeoffTilt = document.getElementById('takeoffTilt');

  if (roleRotator && roleText) {
    const roles = ['Data Science Student', 'Applied ML Researcher', 'Aspiring Data Scientist'];
    let roleIdx = 0;
    let roleTimer = null;

    function setRole(nextIdx) {
      roleIdx = (nextIdx + roles.length) % roles.length;
      roleText.classList.add('swapping');
      setTimeout(() => {
        roleText.textContent = roles[roleIdx];
        roleText.classList.remove('swapping');
      }, 200);
      if (roleDotsWrap) {
        roleDotsWrap.querySelectorAll('.role-dot').forEach((dot, i) => {
          dot.classList.toggle('active', i === roleIdx);
        });
      }
    }

    function restartRoleTimer() {
      if (roleTimer) clearInterval(roleTimer);
      roleTimer = setInterval(() => setRole(roleIdx + 1), 2800);
    }

    roleRotator.addEventListener('click', () => {
      setRole(roleIdx + 1);
      restartRoleTimer();
    });

    if (roleDotsWrap) {
      roleDotsWrap.querySelectorAll('.role-dot').forEach((dot) => {
        dot.addEventListener('click', () => {
          setRole(Number(dot.dataset.role) || 0);
          restartRoleTimer();
        });
      });
    }

    restartRoleTimer();
  }

  if (scrollLaunchBtn) {
    scrollLaunchBtn.addEventListener('click', () => {
      const takeoffEl = document.getElementById('takeoff-runway');
      const targetY = takeoffEl ? Math.max(window.innerHeight * 0.48, takeoffEl.offsetHeight * 0.28) : window.innerHeight;
      window.scrollTo({ top: targetY, behavior: 'smooth' });
    });
  }

  if (takeoffTilt && window.matchMedia('(pointer: fine)').matches) {
    window.addEventListener('pointermove', (e) => {
      if (window.scrollY > window.innerHeight * 0.4) return;
      const nx = (e.clientX / window.innerWidth - 0.5) * -10;
      const ny = (e.clientY / window.innerHeight - 0.5) * -8;
      takeoffTilt.style.transform = `translate3d(${nx.toFixed(1)}px, ${ny.toFixed(1)}px, 0)`;
    }, { passive: true });
  }
})();
