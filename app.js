<!DOCTYPE html>
<html lang="en" class="scroll-smooth">

<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
  <title>Animesh Jha — Data Scientist & Applied ML Researcher</title>
  <meta name="description"
    content="Portfolio of Animesh Jha — B.Tech CSE (Data Science) at SRMIST (CGPA 9.01), IIT Delhi & SRMIST ML Researcher, COMAP MCM Meritorious Winner. Specializing in GNNs, LLM Fine-Tuning (QLoRA/DPO), Time-Series, and Responsible AI." />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link
    href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=JetBrains+Mono:wght@400;500;600&family=Space+Grotesk:wght@500;600;700&display=swap"
    rel="stylesheet" />
  <link rel="stylesheet" href="styles.css" />
</head>

<body>
  <!-- Fixed scroll-scrubbed 96-frame portrait background -->
  <div class="scroll-bg-stage" aria-hidden="true">
    <canvas id="scrollFrameCanvas" class="scroll-bg-canvas"></canvas>
    <div class="scroll-bg-vignette"></div>
  </div>

  <!-- Fixed Airbus A350-1000 Flight Stage (Takeoff -> Portfolio Drag -> Landing) -->
  <div class="flight-stage" id="flightStage" aria-hidden="true">
    <svg class="tow-svg" id="towSvg">
      <defs>
        <linearGradient id="towGrad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#fb7185" stop-opacity="0.9" />
          <stop offset="100%" stop-color="#fb923c" stop-opacity="0.25" />
        </linearGradient>
      </defs>
      <path id="towPath" d="" fill="none" stroke="url(#towGrad)" stroke-width="2" stroke-dasharray="6 5" />
    </svg>

    <div class="flight-hud" id="flightHud">
      <span class="pulse-dot"></span>
      <span class="hud-model">A350-1000</span>
      <span class="hud-sep">·</span>
      <span id="hudPhase">RWY 09L · READY</span>
      <span class="hud-sep">·</span>
      <span id="hudSpeed">0 KTS</span>
      <span class="hud-sep">·</span>
      <span id="hudAlt">0 FT</span>
      <span class="hud-sep hud-extra">·</span>
      <span id="hudVs" class="hud-extra">0 FPM</span>
      <span class="hud-sep hud-extra">·</span>
      <span id="hudPitch" class="hud-extra">+0.0°</span>
    </div>

    <div class="a350-craft" id="a350Craft">
      <svg viewBox="0 0 460 150" class="a350-svg" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="fuselageGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stop-color="#ffffff" />
            <stop offset="58%" stop-color="#e7dfe2" />
            <stop offset="100%" stop-color="#8b737b" />
          </linearGradient>
          <linearGradient id="tailGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#be123c" />
            <stop offset="100%" stop-color="#4c0519" />
          </linearGradient>
          <linearGradient id="wingGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#d4c9cd" />
            <stop offset="100%" stop-color="#5a454d" />
          </linearGradient>
          <linearGradient id="thrustGrad" x1="100%" y1="50%" x2="0%" y2="50%">
            <stop offset="0%" stop-color="#fb923c" stop-opacity="0.95" />
            <stop offset="45%" stop-color="#f43f5e" stop-opacity="0.65" />
            <stop offset="100%" stop-color="#f43f5e" stop-opacity="0" />
          </linearGradient>
        </defs>

        <!-- Jet Exhaust / Thrust Plumes -->
        <g id="a350Thrust" class="a350-thrust">
          <ellipse cx="182" cy="108" rx="44" ry="7" fill="url(#thrustGrad)" />
          <ellipse cx="222" cy="104" rx="34" ry="5.5" fill="url(#thrustGrad)" />
        </g>

        <!-- Touchdown Tire Smoke -->
        <g id="touchdownSmoke" class="touchdown-smoke">
          <circle cx="224" cy="133" r="6" fill="rgba(248, 242, 244, 0.55)" />
          <circle cx="236" cy="132" r="8" fill="rgba(248, 242, 244, 0.4)" />
          <circle cx="214" cy="131" r="5" fill="rgba(248, 242, 244, 0.35)" />
        </g>

        <!-- Landing Gear (Nose @ x=388,y=133 | Main 6-Wheel Bogie @ x=235,y=133) -->
        <g id="a350Gear" class="a350-gear">
          <!-- Nose Gear -->
          <line x1="388" y1="108" x2="388" y2="129" stroke="#9ca3af" stroke-width="3" />
          <circle cx="386" cy="131" r="3.6" fill="#181114" stroke="#6b7280" stroke-width="1.2" />
          <circle cx="391" cy="131" r="3.6" fill="#181114" stroke="#6b7280" stroke-width="1.2" />
          <!-- Main 6-Wheel Bogie -->
          <line x1="235" y1="106" x2="235" y2="128" stroke="#9ca3af" stroke-width="4" />
          <rect x="223" y="127" width="24" height="3" rx="1.5" fill="#6b7280" />
          <circle cx="226" cy="131" r="3.9" fill="#181114" stroke="#6b7280" stroke-width="1.2" />
          <circle cx="235" cy="131" r="3.9" fill="#181114" stroke="#6b7280" stroke-width="1.2" />
          <circle cx="244" cy="131" r="3.9" fill="#181114" stroke="#6b7280" stroke-width="1.2" />
        </g>

        <!-- Vertical Stabilizer (Tailfin) -->
        <path d="M54 78 L22 24 L48 24 L94 78 Z" fill="url(#tailGrad)" />
        <path d="M36 30 L52 30 L76 68 L62 68 Z" fill="#fb7185" opacity="0.55" />
        <!-- Horizontal Stabilizer -->
        <path d="M48 87 L16 80 L30 89 L64 93 Z" fill="#4c0519" />

        <!-- Main Fuselage (A350-1000 stretched body) -->
        <path
          d="M54 84 C54 78, 86 76, 130 76 L372 76 C408 76, 434 86, 444 95 C447 98, 445 103, 436 105 C418 109, 392 109, 360 109 L106 109 C74 109, 54 98, 54 84 Z"
          fill="url(#fuselageGrad)" />
        <!-- Crimson Belly Accent Stripe -->
        <path d="M98 104 L374 104 C404 104, 424 102, 436 100 L432 104 C414 108, 390 109, 360 109 L106 109 Z"
          fill="#9f1239" />

        <!-- Signature A350 Raccoon-Mask Cockpit Windows -->
        <path d="M412 83 L428 87 C432 88, 434 91, 430 92 L412 91 Z" fill="#14070b" />
        <path d="M414 84.5 L425 87.5 L425 89.5 L414 89 Z" fill="#38bdf8" opacity="0.45" />

        <!-- Cabin Windows -->
        <g fill="#26131a" opacity="0.75">
          <rect x="128" y="85" width="4" height="3" rx="1" />
          <rect x="137" y="85" width="4" height="3" rx="1" />
          <rect x="146" y="85" width="4" height="3" rx="1" />
          <rect x="155" y="85" width="4" height="3" rx="1" />
          <rect x="164" y="85" width="4" height="3" rx="1" />
          <rect x="173" y="85" width="4" height="3" rx="1" />
          <rect x="182" y="85" width="4" height="3" rx="1" />
          <rect x="191" y="85" width="4" height="3" rx="1" />
          <rect x="200" y="85" width="4" height="3" rx="1" />
          <rect x="268" y="85" width="4" height="3" rx="1" />
          <rect x="277" y="85" width="4" height="3" rx="1" />
          <rect x="286" y="85" width="4" height="3" rx="1" />
          <rect x="295" y="85" width="4" height="3" rx="1" />
          <rect x="304" y="85" width="4" height="3" rx="1" />
          <rect x="313" y="85" width="4" height="3" rx="1" />
          <rect x="322" y="85" width="4" height="3" rx="1" />
          <rect x="331" y="85" width="4" height="3" rx="1" />
          <rect x="340" y="85" width="4" height="3" rx="1" />
          <rect x="349" y="85" width="4" height="3" rx="1" />
          <rect x="358" y="85" width="4" height="3" rx="1" />
          <rect x="367" y="85" width="4" height="3" rx="1" />
          <rect x="376" y="85" width="4" height="3" rx="1" />
        </g>

        <!-- Fuselage Title -->
        <text x="272" y="99" fill="#9f1239" font-family="Space Grotesk, sans-serif" font-size="9.5" font-weight="700"
          letter-spacing="1.8">AJ-350</text>

        <!-- Swept Wing + Curved Scimitar Winglet -->
        <path d="M254 94 L162 63 L146 47 L154 46 L174 60 L282 92 Z" fill="url(#wingGrad)" />
        <path d="M146 47 L154 46 L160 55 L151 55 Z" fill="#fb7185" />
        <!-- Wing Spoilers / Airbrakes (deploy on touchdown) -->
        <path id="a350Spoilers" class="a350-spoilers" d="M206 76 L236 85 L232 76 L202 68 Z" fill="#fb7185"
          opacity="0" />

        <!-- Rolls-Royce Trent XWB Turbofan Engines -->
        <g>
          <rect x="232" y="97" width="32" height="14" rx="5" fill="#d4c9cd" stroke="#4c0519" stroke-width="1" />
          <ellipse cx="264" cy="104" rx="3" ry="6.8" fill="#181114" />
          <rect x="198" y="101" width="26" height="12" rx="4.5" fill="#a8999e" stroke="#4c0519" stroke-width="1" />
          <ellipse cx="224" cy="107" rx="2.5" ry="5.6" fill="#181114" />
        </g>

        <!-- Nav Strobe Lights -->
        <circle cx="150" cy="48" r="2.2" fill="#fb7185" class="strobe-dot" />
        <circle cx="24" cy="25" r="2" fill="#ffffff" class="strobe-dot-alt" />
      </svg>
    </div>
  </div>

  <!-- Subtle ambient grid & cursor glow -->
  <div class="bg-grid" aria-hidden="true"></div>
  <div class="cursor-glow" id="cursorGlow" aria-hidden="true"></div>

  <!-- Top Navigation -->
  <header class="navbar" id="navbar">
    <div class="nav-inner">
      <a href="#hero" class="brand" aria-label="Animesh Jha Home">
        <span class="brand-dot"></span>
        <span class="brand-name">Animesh <span class="accent">Jha</span></span>
      </a>

      <nav class="nav-links" aria-label="Primary Navigation">
        <a href="#hero">Home</a>
        <a href="#about">Profile</a>
        <a href="#experience">Experience</a>
        <a href="#projects">Projects</a>
        <a href="#lab">ML Lab</a>
        <a href="#skills">Skills</a>
        <a href="#contact">Contact</a>
      </nav>

      <div class="nav-actions">
        <button class="cmd-btn" id="openCmdBtn" type="button" title="Open Command Palette (Ctrl+K)">
          <span class="cmd-icon">⌘K</span>
          <span class="cmd-label">Search</span>
        </button>
        <a href="#contact" class="btn-primary-sm">Hire / Collaborate</a>
        <button class="mobile-menu-btn" id="mobileMenuBtn" type="button" aria-label="Toggle Menu">
          <span></span><span></span><span></span>
        </button>
      </div>
    </div>

    <!-- Mobile Drawer -->
    <div class="mobile-nav" id="mobileNav">
      <a href="#hero">Home</a>
      <a href="#about">Profile</a>
      <a href="#experience">Experience</a>
      <a href="#projects">Projects</a>
      <a href="#lab">ML Lab</a>
      <a href="#skills">Skills</a>
      <a href="#contact">Contact</a>
    </div>
  </header>

  <!-- DEPARTURE RUNWAY (Real AI-Generated A350-1000 Takeoff Video with Canvas Inpainting) -->
  <section id="takeoff-runway" class="runway-section takeoff-section" aria-label="Airbus A350-1000 Departure Runway">
    <div class="video-fixed-stage" id="takeoffStage">
      <video id="takeoffVideo" class="flight-video-src" src="Airbus_A350_taking_off_41e36d90_1080p.mp4" preload="auto"
        muted playsinline webkit-playsinline disableRemotePlayback></video>
      <canvas id="takeoffCanvas" class="flight-video-canvas"></canvas>
      <div class="video-vignette" aria-hidden="true"></div>

      <div class="container runway-intro video-overlay-intro" id="takeoffIntro">
        <div class="takeoff-interactive-inner" id="takeoffTilt">
          <span class="hero-kicker takeoff-eyebrow">ANIMESH JHA</span>
          <h2 class="runway-title takeoff-display">Curious Mind. <span class="gradient-text">Built to Ship.</span></h2>
          <div class="role-stage">
            <button type="button" class="role-rotator" id="roleRotator" title="Click to cycle role">
              <span class="role-prefix">//</span>
              <span class="role-text" id="roleText">Data Science Student</span>
              <span class="role-cursor" aria-hidden="true"></span>
            </button>
            <div class="role-dots" id="roleDots" aria-label="Role selector">
              <button type="button" class="role-dot active" data-role="0" aria-label="Data Science Student"></button>
              <button type="button" class="role-dot" data-role="1" aria-label="Applied ML Researcher"></button>
              <button type="button" class="role-dot" data-role="2" aria-label="Aspiring Data Scientist"></button>
            </div>
          </div>
          <div class="runway-actions">
            <button type="button" class="scroll-launch" id="scrollLaunchBtn" aria-label="Scroll down to explore portfolio">
              <span class="scroll-mouse" aria-hidden="true">
                <span class="scroll-wheel"></span>
              </span>
              <span class="scroll-launch-text">Scroll Down to Explore Portfolio</span>
              <span class="scroll-chevrons" aria-hidden="true">
                <i></i><i></i><i></i>
              </span>
            </button>
            <a href="#hero" class="btn-secondary-sm skip-intro-btn">Skip Intro →</a>
          </div>
        </div>
      </div>

      <div class="video-phase-rail" aria-hidden="true">
        <div class="phase-labels">
          <span>09L</span>
          <span>V1 · 148 KTS</span>
          <span>VR · ROTATE</span>
          <span>VLOF</span>
          <span>CLIMB</span>
        </div>
        <div class="phase-track">
          <div class="phase-fill" id="takeoffRailFill"></div>
        </div>
      </div>
    </div>
  </section>

  <main id="portfolioContent" class="portfolio-shell">
    <!-- HERO SECTION (Editorial Layout + Live Portrait Backdrop) -->
    <section id="hero" class="hero-section">
      <canvas id="gnnCanvas" class="hero-canvas" aria-hidden="true"></canvas>

      <div class="container hero-editorial">
        <div class="hero-split">
          <div class="hero-left reveal">
            <span class="hero-kicker">Hey, I’m Animesh Jha</span>
            <h1 class="hero-display">
              Applied ML<br />
              Researcher
            </h1>
            <div class="status-pill">
              <span class="pulse-dot"></span>
              <span>Data Scientist · COMAP MCM Meritorious Winner</span>
            </div>

            <div class="hero-cta">
              <a href="#projects" class="btn-primary">
                Explore Research
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M5 12h14M12 5l7 7-7 7" />
                </svg>
              </a>
              <a href="#lab" class="btn-secondary">Interactive ML Lab</a>
              <a href="https://github.com/animeshjha01" target="_blank" rel="noopener noreferrer" class="btn-secondary"
                aria-label="GitHub Profile">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                  <path
                    d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z" />
                </svg>
                <span>GitHub</span>
              </a>
              <a href="https://www.linkedin.com/in/AnimeshJha" target="_blank" rel="noopener noreferrer"
                class="btn-secondary btn-linkedin" aria-label="LinkedIn Profile">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                  <path
                    d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
                </svg>
                <span>LinkedIn</span>
              </a>
            </div>
          </div>

          <div class="hero-right reveal">
            <h2 class="hero-manifesto">
              Engineering <span class="gradient-text">Rigorous</span>, Explainable Intelligence.
            </h2>
            <p class="hero-subtitle">
              Data Science undergraduate at <strong>SRMIST (CGPA 9.01)</strong> with applied ML research experience at
              <strong>IIT Delhi</strong>, <strong>SRMIST</strong>, and <strong>Adani Power</strong>. I build and audit
              Graph Neural Networks, QLoRA/DPO-aligned LLMs, and time-series deep learning systems.
            </p>

            <div class="hero-metrics">
              <div class="metric-chip">
                <span class="metric-val">9.01<small>/10</small></span>
                <span class="metric-lbl">B.Tech CGPA</span>
              </div>
              <div class="metric-chip">
                <span class="metric-val">2</span>
                <span class="metric-lbl">Research Roles</span>
              </div>
              <div class="metric-chip">
                <span class="metric-val">MCM</span>
                <span class="metric-lbl">COMAP Winner</span>
              </div>
              <div class="metric-chip">
                <span class="metric-val">RAI</span>
                <span class="metric-lbl">SHAP & Fairness</span>
              </div>
            </div>
          </div>
        </div>

        <nav class="hero-index" aria-label="Quick Section Index">
          <a href="#about" class="hero-index-item">
            <span class="idx-num">#01</span>
            <span class="idx-label">Profile & Education</span>
          </a>
          <a href="#experience" class="hero-index-item">
            <span class="idx-num">#02</span>
            <span class="idx-label">Research & Experience</span>
          </a>
          <a href="#projects" class="hero-index-item">
            <span class="idx-num">#03</span>
            <span class="idx-label">Selected Projects</span>
          </a>
          <a href="#lab" class="hero-index-item">
            <span class="idx-num">#04</span>
            <span class="idx-label">Interactive ML Lab</span>
          </a>
        </nav>
      </div>
    </section>

    <!-- ABOUT & EDUCATION -->
    <section id="about" class="section">
      <div class="container">
        <div class="section-header reveal">
          <span class="section-eyebrow">01 / PROFILE & EDUCATION</span>
          <h2 class="section-title">Research Mindset. Production Discipline.</h2>
        </div>

        <div class="about-grid">
          <div class="glass-card reveal">
            <h3>Research Philosophy</h3>
            <p>
              Great ML isn’t just higher accuracy on a random split—it’s <strong>leakage-free validation</strong>,
              <strong>calibrated probabilities</strong>, <strong>fairness auditing</strong>, and <strong>statistical
                rigor</strong>. Whether aligning Mistral-7B with DPO, auditing GraphSAGE credit models with SHAP, or
              training 1D-CNN/LSTM models with subject-wise cross-validation on wearable SpO₂ signals, I treat every
              model as a scientific hypothesis.
            </p>
            <div class="pill-row">
              <span class="tag">Subject-wise CV</span>
              <span class="tag">Demographic Parity</span>
              <span class="tag">Equalized Odds</span>
              <span class="tag">Calibration</span>
              <span class="tag">Significance Testing</span>
              <span class="tag">Weights & Biases</span>
            </div>
          </div>

          <div class="glass-card reveal">
            <div class="edu-header">
              <div>
                <span class="edu-badge">08/2024 – Present</span>
                <h3>SRM Institute of Science & Technology</h3>
                <p class="edu-sub">B.Tech in Computer Science and Engineering (Data Science)</p>
              </div>
              <div class="cgpa-box">
                <span class="cgpa-num">9.01</span>
                <span class="cgpa-den">/ 10 CGPA</span>
              </div>
            </div>
            <p class="edu-loc">Kattankulathur, Chennai, Tamil Nadu · Till 4th Semester</p>
            <div class="coursework">
              <span class="course-label">Relevant Coursework:</span>
              <div class="pill-row">
                <span class="tag-subtle">Machine Learning</span>
                <span class="tag-subtle">Deep Learning</span>
                <span class="tag-subtle">Artificial Intelligence</span>
                <span class="tag-subtle">Fundamentals of Data Science</span>
                <span class="tag-subtle">Probability & Statistics</span>
                <span class="tag-subtle">Linear Algebra</span>
                <span class="tag-subtle">DSA</span>
                <span class="tag-subtle">DBMS</span>
                <span class="tag-subtle">Computer Networks</span>
                <span class="tag-subtle">Operating Systems</span>
              </div>
            </div>
          </div>
        </div>

        <!-- COMAP Award Spotlight -->
        <div class="award-banner reveal">
          <div class="award-icon" aria-hidden="true">🏆</div>
          <div class="award-body">
            <div class="award-top">
              <span class="award-tag">INTERNATIONAL HONOR · 05/2026</span>
              <h3>Meritorious Winner — COMAP Mathematical Contest in Modeling (MCM)</h3>
            </div>
            <p>
              Modelled smartphone battery drain dynamics using a <strong>Modified Kinetic Battery Model (KiBaM)</strong>
              coupled with <strong>thermal feedback</strong> and a <strong>Hidden Markov Model (HMM)</strong> for
              stochastic usage state transitions.
            </p>
          </div>
        </div>
      </div>
    </section>

    <!-- EXPERIENCE TIMELINE -->
    <section id="experience" class="section section-alt">
      <div class="container">
        <div class="section-header reveal">
          <span class="section-eyebrow">02 / EXPERIENCE LOG</span>
          <h2 class="section-title">Applied Research & Systems Engineering</h2>
          <p class="section-desc">From on-premise enterprise LLM inference servers to autonomous V2V robotics and
            clinical wearable deep learning.</p>
        </div>

        <div class="timeline">
          <!-- Adani Power -->
          <article class="timeline-item reveal">
            <div class="timeline-marker"></div>
            <div class="glass-card exp-card">
              <div class="exp-top">
                <div>
                  <span class="exp-date">12/2026 – Present</span>
                  <h3>Networking Intern — <span class="accent">Adani Power Limited</span></h3>
                  <p class="exp-loc">Raigarh, Chhattisgarh</p>
                </div>
                <span class="domain-badge">Enterprise LLM & Infra</span>
              </div>
              <ul class="exp-list">
                <li>Co-developing an <strong>on-premise LLM policy assistant</strong>: configured its Linux inference
                  server and plant-LAN access (static IP, firewall rules, auto-restart services).</li>
                <li>Built <strong>PDF ingestion with OCR</strong> for scanned circulars and curated an employee QA
                  benchmark set to measure retrieval accuracy.</li>
                <li>Manage enterprise network operations across TCP/IP, routing, switching, VLANs, and live plant
                  troubleshooting.</li>
              </ul>
              <div class="pill-row">
                <span class="tag-subtle">Linux</span>
                <span class="tag-subtle">On-Prem LLM</span>
                <span class="tag-subtle">OCR / RAG</span>
                <span class="tag-subtle">TCP/IP & VLANs</span>
              </div>
            </div>
          </article>

          <!-- IIT Delhi -->
          <article class="timeline-item reveal">
            <div class="timeline-marker"></div>
            <div class="glass-card exp-card">
              <div class="exp-top">
                <div>
                  <span class="exp-date">05/2026 – 08/2026</span>
                  <h3>Research Intern — <span class="accent">Indian Institute of Technology Delhi</span></h3>
                  <p class="exp-loc">New Delhi, India</p>
                </div>
                <span class="domain-badge">Autonomous Robotics · ROS</span>
              </div>
              <ul class="exp-list">
                <li>Established <strong>vehicle-to-vehicle (V2V) communication</strong> between JetRacer ROS AI Kit
                  robots so autonomous vehicles share real-time position and speed telemetry.</li>
                <li>Engineered Python ROS nodes and conducted quantitative <strong>latency and packet-loss
                    analysis</strong> under multi-agent motion.</li>
              </ul>
              <div class="pill-row">
                <span class="tag-subtle">ROS</span>
                <span class="tag-subtle">Python</span>
                <span class="tag-subtle">JetRacer AI Kit</span>
                <span class="tag-subtle">V2V Telemetry</span>
              </div>
            </div>
          </article>

          <!-- SRMIST UROP -->
          <article class="timeline-item reveal">
            <div class="timeline-marker"></div>
            <div class="glass-card exp-card">
              <div class="exp-top">
                <div>
                  <span class="exp-date">01/2026 – Present</span>
                  <h3>UROP Research Intern — <span class="accent">SRM Institute of Science & Technology</span></h3>
                  <p class="exp-loc">Chennai, Tamil Nadu</p>
                </div>
                <span class="domain-badge">Biomedical Time-Series</span>
              </div>
              <ul class="exp-list">
                <li>Developing deep learning architectures (<strong>1D-CNN, LSTM</strong>) on multi-channel wearable
                  sensor streams (<strong>SpO₂, heart rate, motion</strong>) for early detection of sleep apnea.</li>
                <li>Designed signal preprocessing pipelines and <strong>subject-wise cross-validation</strong> to
                  eliminate data leakage; evaluating with sensitivity, specificity, and AUROC.</li>
              </ul>
              <div class="pill-row">
                <span class="tag-subtle">PyTorch</span>
                <span class="tag-subtle">1D-CNN & LSTM</span>
                <span class="tag-subtle">Subject-wise CV</span>
                <span class="tag-subtle">AUROC</span>
              </div>
            </div>
          </article>
        </div>
      </div>
    </section>

    <!-- PROJECTS SHOWCASE -->
    <section id="projects" class="section">
      <div class="container">
        <div class="section-header reveal">
          <span class="section-eyebrow">03 / SELECTED PROJECTS</span>
          <h2 class="section-title">End-to-End ML Systems & Research</h2>
          <p class="section-desc">Filter by domain or inspect any project’s architecture, evaluation rigor, and
            responsible AI design.</p>
        </div>

        <div class="filter-bar reveal" role="tablist" aria-label="Project Domain Filters">
          <button class="filter-btn active" data-filter="all" type="button">All Systems</button>
          <button class="filter-btn" data-filter="gnn" type="button">GNNs & Responsible AI</button>
          <button class="filter-btn" data-filter="llm" type="button">LLMs & Alignment</button>
          <button class="filter-btn" data-filter="vision" type="button">Computer Vision</button>
          <button class="filter-btn" data-filter="algo" type="button">Algorithms & Web</button>
        </div>

        <div class="projects-grid" id="projectsGrid">
          <!-- CreditSense -->
          <article class="project-card glass-card reveal" data-category="gnn">
            <div class="project-meta">
              <span class="project-date">11/2026 – 12/2026</span>
              <span class="project-type">Graph ML · RAI</span>
            </div>
            <h3>CreditSense — Explainable Credit Risk Scoring with GNNs</h3>
            <p class="project-summary">
              Modelled borrowers, merchants, and transactions as a heterogeneous interaction graph and trained a
              <strong>GraphSAGE</strong> model to predict default risk, benchmarked against a <strong>LightGBM</strong>
              tabular baseline.
            </p>
            <ul class="project-highlights">
              <li>Audited fairness across demographic parity & equalized odds</li>
              <li>Evaluated probability calibration & SHAP feature attributions</li>
            </ul>
            <div class="pill-row">
              <span class="tag-subtle">PyTorch Geometric</span>
              <span class="tag-subtle">LightGBM</span>
              <span class="tag-subtle">SHAP</span>
              <span class="tag-subtle">Fairness Audit</span>
            </div>
            <button class="inspect-btn" data-project="creditsense" type="button">
              Inspect Model Card & Architecture →
            </button>
          </article>

          <!-- SupportTuned -->
          <article class="project-card glass-card reveal" data-category="llm">
            <div class="project-meta">
              <span class="project-date">10/2026 – 11/2026</span>
              <span class="project-type">LLM Fine-Tuning</span>
            </div>
            <h3>SupportTuned — Fine-Tuned & DPO-Aligned Customer Support LLM</h3>
            <p class="project-summary">
              Fine-tuned <strong>Mistral-7B</strong> with <strong>QLoRA</strong> on payment-support dialogues, then
              aligned responses using <strong>Direct Preference Optimization (DPO)</strong> on curated preference pairs.
            </p>
            <ul class="project-highlights">
              <li>Served via vLLM with systematic ablations on LoRA rank, data size & quantization</li>
              <li>Benchmarked win-rate, latency, and GPU cost vs. base Mistral-7B & GPT-4o-mini</li>
            </ul>
            <div class="pill-row">
              <span class="tag-subtle">Hugging Face TRL</span>
              <span class="tag-subtle">QLoRA</span>
              <span class="tag-subtle">DPO</span>
              <span class="tag-subtle">vLLM</span>
            </div>
            <button class="inspect-btn" data-project="supporttuned" type="button">
              Inspect Model Card & Architecture →
            </button>
          </article>

          <!-- CricketVision AI -->
          <article class="project-card glass-card reveal" data-category="vision">
            <div class="project-meta">
              <span class="project-date">10/2026 – 11/2026</span>
              <span class="project-type">Pose & Biomechanics</span>
            </div>
            <h3>CricketVision AI — Batting Technique Analysis</h3>
            <p class="project-summary">
              Analyses cricket batting footage using real-time pose estimation to extract joint angles, stance geometry,
              and bat-swing biomechanical features.
            </p>
            <ul class="project-highlights">
              <li>Automated shot classification & technique scoring ML pipeline</li>
              <li>Interactive Streamlit analytics dashboard for frame-by-frame feedback</li>
            </ul>
            <div class="pill-row">
              <span class="tag-subtle">OpenCV</span>
              <span class="tag-subtle">MediaPipe</span>
              <span class="tag-subtle">scikit-learn</span>
              <span class="tag-subtle">Streamlit</span>
            </div>
            <button class="inspect-btn" data-project="cricketvision" type="button">
              Inspect Model Card & Architecture →
            </button>
          </article>

          <!-- PathMind -->
          <article class="project-card glass-card reveal" data-category="algo">
            <div class="project-meta">
              <span class="project-date">Deployed on Vercel</span>
              <span class="project-type">Search & Visualization</span>
            </div>
            <h3>PathMind — AI Pathfinding Visualizer</h3>
            <p class="project-summary">
              Interactive graph search & pathfinding workbench built with Flask, visualizing frontier expansion and
              shortest-path guarantees for <strong>A*, Dijkstra, BFS, and DFS</strong>.
            </p>
            <ul class="project-highlights">
              <li>Real-time heuristic & unweighted search comparison</li>
              <li>Continuously deployed to Vercel (try the live mini-sim in ML Lab below!)</li>
            </ul>
            <div class="pill-row">
              <span class="tag-subtle">Flask</span>
              <span class="tag-subtle">A* / Dijkstra</span>
              <span class="tag-subtle">BFS / DFS</span>
              <span class="tag-subtle">Vercel CI/CD</span>
            </div>
            <button class="inspect-btn" data-project="pathmind" type="button">
              Inspect Architecture & Try Demo →
            </button>
          </article>
        </div>
      </div>
    </section>

    <!-- INTERACTIVE ML LAB -->
    <section id="lab" class="section section-alt">
      <div class="container">
        <div class="section-header reveal">
          <span class="section-eyebrow">04 / INTERACTIVE ML WORKBENCH</span>
          <h2 class="section-title">Inside the Lab</h2>
          <p class="section-desc">Interactive explorations of the methodologies behind my projects—from GNN fairness
            audits and QLoRA/DPO trade-offs to live A* pathfinding.</p>
        </div>

        <div class="lab-shell glass-card reveal">
          <div class="lab-tabs" role="tablist" aria-label="ML Workbench Tabs">
            <button class="lab-tab active" data-tab="tab-gnn" type="button">
              <span class="tab-dot cyan"></span> CreditSense: GNN & Fairness Audit
            </button>
            <button class="lab-tab" data-tab="tab-llm" type="button">
              <span class="tab-dot emerald"></span> SupportTuned: QLoRA & DPO Explorer
            </button>
            <button class="lab-tab" data-tab="tab-path" type="button">
              <span class="tab-dot amber"></span> PathMind: Live Search Grid
            </button>
          </div>

          <!-- TAB 1: CreditSense GNN & Fairness -->
          <div class="lab-panel active" id="tab-gnn">
            <div class="lab-split">
              <div class="lab-left">
                <div class="lab-control-row">
                  <span class="lab-label">Compare Architecture:</span>
                  <div class="segmented" id="gnnModelToggle">
                    <button type="button" class="seg-btn" data-mode="lightgbm">LightGBM (Tabular)</button>
                    <button type="button" class="seg-btn active" data-mode="graphsage">GraphSAGE (Graph + RAI)</button>
                  </div>
                </div>
                <p class="lab-note">
                  Illustrative methodology comparison: GraphSAGE aggregates 2-hop borrower–merchant–transaction
                  neighborhoods, while fairness & calibration auditing ensures equitable credit decisions.
                </p>

                <div class="metric-bars" id="gnnMetrics">
                  <!-- Populated by JS -->
                </div>
              </div>

              <div class="lab-right">
                <h4 class="panel-subtitle">SHAP Feature Attribution (Sample Credit Decision)</h4>
                <div class="shap-chart" id="shapChart">
                  <!-- Populated by JS -->
                </div>
              </div>
            </div>
          </div>

          <!-- TAB 2: SupportTuned QLoRA & DPO -->
          <div class="lab-panel" id="tab-llm">
            <div class="lab-split">
              <div class="lab-left">
                <div class="lab-control-row">
                  <label class="lab-label" for="loraRankSelect">LoRA Rank (r):</label>
                  <div class="segmented" id="loraRankBtns">
                    <button type="button" class="seg-btn" data-rank="8">r = 8</button>
                    <button type="button" class="seg-btn active" data-rank="16">r = 16</button>
                    <button type="button" class="seg-btn" data-rank="32">r = 32</button>
                    <button type="button" class="seg-btn" data-rank="64">r = 64</button>
                  </div>
                </div>

                <div class="lab-control-row">
                  <span class="lab-label">Alignment & Serving:</span>
                  <div class="segmented" id="dpoToggleBtns">
                    <button type="button" class="seg-btn" data-stage="sft">QLoRA SFT Only</button>
                    <button type="button" class="seg-btn active" data-stage="dpo">QLoRA + DPO + vLLM</button>
                  </div>
                </div>

                <p class="lab-note">
                  Interactive ablation explorer illustrating how LoRA rank, DPO preference alignment, and vLLM serving
                  balance response quality against latency and VRAM footprint.
                </p>

                <div class="ablation-stats" id="llmStats">
                  <!-- Populated by JS -->
                </div>
              </div>

              <div class="lab-right">
                <h4 class="panel-subtitle">Inference & Alignment Trade-Off Profile</h4>
                <div class="llm-bars" id="llmBars">
                  <!-- Populated by JS -->
                </div>
              </div>
            </div>
          </div>

          <!-- TAB 3: PathMind Live Grid -->
          <div class="lab-panel" id="tab-path">
            <div class="path-toolbar">
              <div class="path-controls">
                <select id="pathAlgo" class="select-input" aria-label="Select Pathfinding Algorithm">
                  <option value="astar">A* Search (Manhattan Heuristic)</option>
                  <option value="dijkstra">Dijkstra’s Algorithm</option>
                  <option value="bfs">Breadth-First Search (BFS)</option>
                  <option value="dfs">Depth-First Search (DFS)</option>
                </select>
                <button id="runPathBtn" class="btn-primary-sm" type="button">Run Search</button>
                <button id="clearWallsBtn" class="btn-secondary-sm" type="button">Clear Walls</button>
                <button id="mazeBtn" class="btn-secondary-sm" type="button">Random Obstacles</button>
              </div>
              <div class="path-legend">
                <span><i class="swatch start"></i> Start</span>
                <span><i class="swatch end"></i> Goal</span>
                <span><i class="swatch wall"></i> Wall (click/drag)</span>
                <span><i class="swatch visited"></i> Explored</span>
                <span><i class="swatch path"></i> Shortest Path</span>
              </div>
            </div>
            <div class="path-grid-wrap">
              <div id="pathGrid" class="path-grid" role="grid" aria-label="Interactive Pathfinding Grid"></div>
            </div>
            <div class="path-status" id="pathStatus">Click or drag on cells to draw walls, then press <strong>Run
                Search</strong>.</div>
          </div>
        </div>
      </div>
    </section>

    <!-- TECHNICAL SKILLS -->
    <section id="skills" class="section">
      <div class="container">
        <div class="section-header reveal">
          <span class="section-eyebrow">05 / TECHNICAL STACK</span>
          <h2 class="section-title">Data Science, Machine Learning & AI</h2>
        </div>

        <div class="skills-grid">
          <div class="skill-card glass-card reveal">
            <div class="skill-head">
              <span class="skill-icon">⚡</span>
              <h3>Deep Learning & ML</h3>
            </div>
            <div class="pill-row">
              <span class="tag">PyTorch</span>
              <span class="tag">PyTorch Geometric</span>
              <span class="tag">scikit-learn</span>
              <span class="tag">LightGBM</span>
              <span class="tag">OpenCV</span>
              <span class="tag">MediaPipe</span>
              <span class="tag">Pandas</span>
              <span class="tag">NumPy</span>
              <span class="tag">Matplotlib</span>
            </div>
          </div>

          <div class="skill-card glass-card reveal">
            <div class="skill-head">
              <span class="skill-icon">🧠</span>
              <h3>LLMs & GenAI</h3>
            </div>
            <div class="pill-row">
              <span class="tag">Hugging Face Transformers</span>
              <span class="tag">TRL</span>
              <span class="tag">PEFT / QLoRA</span>
              <span class="tag">DPO</span>
              <span class="tag">vLLM</span>
              <span class="tag">LlamaIndex</span>
              <span class="tag">Prompt Engineering</span>
              <span class="tag">Function Calling</span>
            </div>
          </div>

          <div class="skill-card glass-card reveal">
            <div class="skill-head">
              <span class="skill-icon">🛡️</span>
              <h3>Evaluation & Responsible AI</h3>
            </div>
            <div class="pill-row">
              <span class="tag">Cross-Validation</span>
              <span class="tag">AUROC</span>
              <span class="tag">Calibration</span>
              <span class="tag">Fairness Metrics</span>
              <span class="tag">SHAP</span>
              <span class="tag">Significance Testing</span>
              <span class="tag">Weights & Biases</span>
            </div>
          </div>

          <div class="skill-card glass-card reveal">
            <div class="skill-head">
              <span class="skill-icon">🛠️</span>
              <h3>Engineering & Systems</h3>
            </div>
            <div class="pill-row">
              <span class="tag">FastAPI</span>
              <span class="tag">Flask</span>
              <span class="tag">React</span>
              <span class="tag">Streamlit</span>
              <span class="tag">REST APIs</span>
              <span class="tag">PostgreSQL / MySQL</span>
              <span class="tag">Docker</span>
              <span class="tag">Git & Linux</span>
              <span class="tag">ROS</span>
              <span class="tag">Vercel</span>
            </div>
          </div>

          <div class="skill-card glass-card reveal">
            <div class="skill-head">
              <span class="skill-icon">💻</span>
              <h3>Languages</h3>
            </div>
            <div class="pill-row">
              <span class="tag">Python</span>
              <span class="tag">C++</span>
              <span class="tag">Java</span>
              <span class="tag">JavaScript</span>
              <span class="tag">SQL</span>
            </div>
          </div>

          <div class="skill-card glass-card reveal">
            <div class="skill-head">
              <span class="skill-icon">∑</span>
              <h3>Mathematics</h3>
            </div>
            <div class="pill-row">
              <span class="tag">Linear Algebra</span>
              <span class="tag">Probability</span>
              <span class="tag">Statistics</span>
              <span class="tag">Optimization</span>
              <span class="tag">Mathematical Modelling</span>
              <span class="tag">Hidden Markov Models</span>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- CONTACT / FOOTER -->
    <section id="contact" class="section section-alt">
      <div class="container">
        <div class="contact-card glass-card reveal">
          <div class="contact-left">
            <span class="section-eyebrow">06 / CONNECT</span>
            <h2>Let’s Build Together.</h2>
            <p>
              Open to Applied ML / Data Science research collaborations, internships, and LLM/GNN engineering roles.
              Open to remote and relocation opportunities worldwide.
            </p>
            <div class="contact-actions">
              <a href="https://mail.google.com/mail/?view=cm&fs=1&to=jhabani1010@gmail.com&su=Collaboration%20%2F%20ML%20Opportunity"
                target="_blank" rel="noopener noreferrer" class="btn-primary">Email Animesh (Gmail)</a>
              <button id="copyEmailBtn" class="btn-secondary" type="button">Copy Email Address</button>
            </div>
          </div>

          <div class="contact-links">
            <a href="mailto:jhabani1010@gmail.com" class="contact-row">
              <span class="c-lbl">Email</span>
              <span class="c-val-link">jhabani1010@gmail.com</span>
            </a>
            <a href="tel:+919131011783" class="contact-row">
              <span class="c-lbl">Phone</span>
              <span class="c-val-link">+91 91310 11783</span>
            </a>
            <a href="https://github.com/animeshjha01" target="_blank" rel="noopener noreferrer" class="contact-row">
              <span class="c-lbl">GitHub</span>
              <span class="c-val-link">github.com/animeshjha01 ↗</span>
            </a>
            <a href="https://www.linkedin.com/in/AnimeshJha" target="_blank" rel="noopener noreferrer"
              class="contact-row">
              <span class="c-lbl">LinkedIn</span>
              <span class="c-val-link">linkedin.com/in/AnimeshJha ↗</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  </main>

  <footer class="footer">
    <div class="container footer-inner">
      <span>Animesh Jha · Data Science & Applied ML</span>
      <span class="mono-dim">Press <kbd>Ctrl</kbd>+<kbd>K</kbd> (or <kbd>⌘K</kbd>) for Command Palette</span>
    </div>
  </footer>

  <!-- DESTINATION RUNWAY (Real AI-Generated A350-1000 Landing Video with Canvas Inpainting) -->
  <section id="landing-runway" class="runway-section landing-section" aria-label="Airbus A350-1000 Landing Runway">
    <div class="video-fixed-stage landing-fixed-stage" id="landingStage">
      <video id="landingVideo" class="flight-video-src" src="Airplane_landing_on_wet_runway_e42bb3db.mp4"
        preload="metadata" muted playsinline webkit-playsinline disableRemotePlayback></video>
      <canvas id="landingCanvas" class="flight-video-canvas"></canvas>
      <div class="video-vignette landing-vignette" aria-hidden="true"></div>

      <div class="container runway-intro video-overlay-intro landing-intro" id="landingIntro">
        <span class="hero-kicker takeoff-eyebrow">ANIMESH JHA</span>
        <h2 class="runway-title takeoff-display">Always Learning. <span class="gradient-text">Always Building.</span></h2>
        <p class="runway-sub" id="landingStatusText">On 3° glideslope — descending toward wet Runway 27R.</p>
        <div class="runway-actions">
          <a href="#takeoff-runway" class="btn-primary-sm">Fly Back to Top ↑</a>
          <a href="#contact" class="btn-secondary-sm">Back to Contact</a>
        </div>
      </div>

      <div class="video-phase-rail" aria-hidden="true">
        <div class="phase-labels">
          <span>APP · 350 FT</span>
          <span>FLARE</span>
          <span>TOUCHDOWN</span>
          <span>REV THRUST</span>
          <span>RWY 27R</span>
        </div>
        <div class="phase-track">
          <div class="phase-fill" id="landingRailFill"></div>
        </div>
      </div>
    </div>
  </section>

  <!-- PROJECT CASE STUDY MODAL -->
  <div class="modal-backdrop" id="projectModal" aria-hidden="true" role="dialog" aria-modal="true"
    aria-labelledby="modalTitle">
    <div class="modal-box glass-card">
      <div class="modal-header">
        <div>
          <span class="project-type" id="modalType"></span>
          <h3 id="modalTitle"></h3>
        </div>
        <button class="modal-close" id="closeModalBtn" type="button" aria-label="Close modal">✕</button>
      </div>
      <div class="modal-body" id="modalBody"></div>
    </div>
  </div>

  <!-- COMMAND PALETTE -->
  <div class="modal-backdrop" id="cmdModal" aria-hidden="true" role="dialog" aria-modal="true"
    aria-label="Command Palette">
    <div class="cmd-box glass-card">
      <div class="cmd-input-wrap">
        <span class="cmd-prompt">›</span>
        <input type="text" id="cmdInput" placeholder="Jump to section, open project, copy email..."
          autocomplete="off" />
        <kbd class="esc-kbd">ESC</kbd>
      </div>
      <ul class="cmd-list" id="cmdList"></ul>
    </div>
  </div>

  <!-- TOAST -->
  <div class="toast" id="toast" role="status" aria-live="polite"></div>

  <script src="app.js"></script>
</body>

</html>
