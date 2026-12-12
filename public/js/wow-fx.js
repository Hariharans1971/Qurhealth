/**
 * QurHealth Signature Landing & All-Page "Wow" Animation Suite
 * Inspired by Aceternity UI · Magic UI · Awwwards SOTD · GSAP Showcase:
 * 1. Aceternity UI Shooting Meteor Shower (Dark Stages, Platform, Footer, 3D Stages)
 * 2. Magic UI Animated SVG Data-Flow Beams (Curved Bezier Light-Pulses into Sheela Core)
 * 3. Magic UI Dual-Ring Orbiting Healthcare Ecosystem Circles (CTA Stage on ALL 26 Pages)
 * 4. Aceternity UI Animated Grid Light-Pulses (Hero & Subpage Heroes)
 * 5. Cyber-Clinical Text Scramble / Decode on Hover (Badges & Kickers)
 * 6. Micro-Sparkle Particle Burst on Primary CTA Click & Demo Form Submit
 * - 100% Unified Electric Cobalt, Luminous Cyan & Coral Spark palette
 * - GPU-composited · Reduced-motion safe · Zero layout shift
 */

export function initWowFx() {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  if (reducedMotion) return;

  initMeteorShowers();
  initAnimatedDataBeams();
  initOrbitingCircles();
  initHeroGridBeams();
  initFloatingGlassOrbs();
  initScrollRingButton();
  initSparkleBursts();

  if (finePointer) {
    initTextScramble();
  }
}

/**
 * 1. Aceternity UI Shooting Meteor Shower
 * Mounts glowing diagonal meteors on dark stages & footers across ALL 26 pages
 */
function initMeteorShowers() {
  const hosts = [...document.querySelectorAll('#section-platform, #section-product-video, .site-footer, .hc-3d-stage, .subpage-panel-card')].filter(
    (el) => !el.dataset.meteorsBound
  );

  for (const host of hosts) {
    host.dataset.meteorsBound = '1';
    const isLarge = host.id === 'section-platform' || host.id === 'section-product-video' || host.classList.contains('site-footer');
    const count = isLarge ? 10 : 5;

    const layer = document.createElement('div');
    layer.className = 'wow-meteors-layer';
    layer.setAttribute('aria-hidden', 'true');

    for (let i = 0; i < count; i++) {
      const m = document.createElement('span');
      m.className = 'wow-meteor';
      const left = Math.round(((i * 97 + 13) % 92) + 4);
      const delay = ((i * 1.37) % 6.5).toFixed(2);
      const dur = (3.4 + (i % 4) * 1.1).toFixed(2);
      m.style.left = `${left}%`;
      m.style.animationDelay = `${delay}s`;
      m.style.animationDuration = `${dur}s`;
      layer.appendChild(m);
    }

    host.insertBefore(layer, host.firstChild);
  }
}

/**
 * 2. Magic UI Animated SVG Data-Flow Beams (Homepage #section-workflows & #section-platform)
 * Renders curved Bezier light-trails streaming from Healthcare Inputs -> Sheela AI -> EHR/Care Team
 */
function initAnimatedDataBeams() {
  const platformHead = document.querySelector('#section-platform .pipeline-strip');
  if (platformHead && !platformHead.dataset.beamsBound) {
    platformHead.dataset.beamsBound = '1';

    const hub = document.createElement('div');
    hub.className = 'wow-beam-hub';
    hub.setAttribute('aria-hidden', 'true');
    hub.innerHTML = `
      <div class="wow-beam-col">
        <span class="wow-beam-node">Inbound Voice</span>
        <span class="wow-beam-node">SMS &amp; Web Chat</span>
        <span class="wow-beam-node">Payer SOP Rules</span>
      </div>
      <div class="wow-beam-core">
        <span class="wow-beam-core__ring"></span>
        <strong>Sheela AI</strong>
        <small>Deterministic Core</small>
      </div>
      <div class="wow-beam-col">
        <span class="wow-beam-node">HL7 / FHIR EHR</span>
        <span class="wow-beam-node">Care Team Triage</span>
        <span class="wow-beam-node">HIPAA Audit Log</span>
      </div>
      <svg class="wow-beam-svg" viewBox="0 0 800 180" preserveAspectRatio="none">
        <defs>
          <linearGradient id="wowBeamGradA" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stop-color="#005BE6" stop-opacity="0" />
            <stop offset="50%" stop-color="#22E5FF" stop-opacity="1" />
            <stop offset="100%" stop-color="#7DD3FC" stop-opacity="0" />
          </linearGradient>
        </defs>
        <!-- Left inputs to center Sheela Core -->
        <path class="wow-beam-track" d="M 150 30 C 260 30, 290 90, 360 90" />
        <path class="wow-beam-track" d="M 150 90 L 360 90" />
        <path class="wow-beam-track" d="M 150 150 C 260 150, 290 90, 360 90" />
        <!-- Center Sheela Core to right outputs -->
        <path class="wow-beam-track" d="M 440 90 C 510 90, 540 30, 650 30" />
        <path class="wow-beam-track" d="M 440 90 L 650 90" />
        <path class="wow-beam-track" d="M 440 90 C 510 90, 540 150, 650 150" />

        <!-- Animated luminous light pulses -->
        <path class="wow-beam-pulse" d="M 150 30 C 260 30, 290 90, 360 90" style="animation-delay:0s" />
        <path class="wow-beam-pulse" d="M 150 90 L 360 90" style="animation-delay:0.6s" />
        <path class="wow-beam-pulse" d="M 150 150 C 260 150, 290 90, 360 90" style="animation-delay:1.2s" />
        <path class="wow-beam-pulse" d="M 440 90 C 510 90, 540 30, 650 30" style="animation-delay:0.3s" />
        <path class="wow-beam-pulse" d="M 440 90 L 650 90" style="animation-delay:0.9s" />
        <path class="wow-beam-pulse" d="M 440 90 C 510 90, 540 150, 650 150" style="animation-delay:1.5s" />
      </svg>
    `;
    platformHead.insertAdjacentElement('afterend', hub);
  }
}

/**
 * 3. Magic UI Dual-Ring Orbiting Healthcare Ecosystem Circles
 * Wraps the Sheela CTA avatar on the Homepage AND ALL 25 Subpages with orbiting compliance/AI pills
 */
function initOrbitingCircles() {
  const avatars = [...document.querySelectorAll('.final-cta__avatar')].filter(
    (el) => !el.dataset.orbitBound
  );

  const items = ['HIPAA', 'FHIR', 'VOICE', 'SOC 2'];

  for (const avatar of avatars) {
    avatar.dataset.orbitBound = '1';
    avatar.classList.add('wow-orbit-host');

    const ring = document.createElement('div');
    ring.className = 'wow-orbit-ring';
    ring.setAttribute('aria-hidden', 'true');

    items.forEach((label, idx) => {
      const node = document.createElement('span');
      node.className = `wow-orbit-chip wow-orbit-chip--${idx}`;
      node.innerHTML = `<span>${label}</span>`;
      ring.appendChild(node);
    });

    avatar.appendChild(ring);
  }
}

/**
 * 4. Aceternity UI Animated Grid Light-Pulses (Hero & Subpage Heroes)
 */
function initHeroGridBeams() {
  const heroes = [...document.querySelectorAll('#section-hero, .subpage-hero')].filter(
    (el) => !el.dataset.gridBeamsBound
  );

  for (const hero of heroes) {
    hero.dataset.gridBeamsBound = '1';
    const grid = document.createElement('div');
    grid.className = 'wow-hero-grid';
    grid.setAttribute('aria-hidden', 'true');
    grid.innerHTML = `
      <span class="wow-grid-pulse wow-grid-pulse--h1"></span>
      <span class="wow-grid-pulse wow-grid-pulse--h2"></span>
      <span class="wow-grid-pulse wow-grid-pulse--v1"></span>
    `;
    hero.insertBefore(grid, hero.firstChild);
  }
}

/**
 * 5. Cyber-Clinical Text Scramble / Decode on Hover (Kickers, Badges & Section Eyebrows)
 */
function initTextScramble() {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789·';
  const targets = [...document.querySelectorAll('.hero__ai-pill > span:last-child, .subpage-panel-card__kicker, .hc-3d-stage__badge')].filter(
    (el) => !el.dataset.scrambleBound
  );

  for (const el of targets) {
    el.dataset.scrambleBound = '1';
    const original = el.textContent.trim();
    let timer = 0;

    el.addEventListener('pointerenter', () => {
      clearInterval(timer);
      let frame = 0;
      const total = Math.min(14, original.length);
      timer = setInterval(() => {
        frame++;
        const out = original
          .split('')
          .map((ch, idx) => {
            if (ch === ' ') return ' ';
            if (idx < (frame / total) * original.length) return ch;
            return chars[Math.floor(Math.random() * chars.length)];
          })
          .join('');
        el.textContent = out;
        if (frame >= total) {
          clearInterval(timer);
          el.textContent = original;
        }
      }, 24);
    });
  }
}

/**
 * 6. Micro-Sparkle Particle Burst on Primary CTA Clicks
 */
function initSparkleBursts() {
  if (document.body.dataset.sparklesBound) return;
  document.body.dataset.sparklesBound = '1';

  const colors = ['#005BE6', '#22E5FF', '#00A8C8', '#FFFFFF'];

  document.addEventListener('click', (e) => {
    const btn = e.target.closest('.btn--primary');
    if (!btn || btn.disabled) return;

    const cx = e.clientX;
    const cy = e.clientY;

    for (let i = 0; i < 10; i++) {
      const p = document.createElement('span');
      p.className = 'wow-sparkle';
      p.setAttribute('aria-hidden', 'true');
      const angle = (i / 10) * Math.PI * 2 + (Math.random() - 0.5) * 0.4;
      const dist = 26 + Math.random() * 30;
      p.style.left = `${cx}px`;
      p.style.top = `${cy}px`;
      p.style.backgroundColor = colors[i % colors.length];
      p.style.setProperty('--sx', `${(Math.cos(angle) * dist).toFixed(1)}px`);
      p.style.setProperty('--sy', `${(Math.sin(angle) * dist).toFixed(1)}px`);
      document.body.appendChild(p);
      setTimeout(() => p.remove(), 560);
    }
  });
}


/**
 * 7. Floating 3D Refractive Glassmorphic Orbs (Hero & Subpage Heroes)
 */
function initFloatingGlassOrbs() {
  const hosts = [...document.querySelectorAll('#section-hero, .subpage-hero')].filter(
    (el) => !el.dataset.glassOrbsBound
  );

  for (const host of hosts) {
    host.dataset.glassOrbsBound = '1';
    const layer = document.createElement('div');
    layer.className = 'wow-glass-orbs';
    layer.setAttribute('aria-hidden', 'true');
    layer.innerHTML = `
      <span class="wow-glass-orb wow-glass-orb--1"></span>
      <span class="wow-glass-orb wow-glass-orb--2"></span>
      <span class="wow-glass-orb wow-glass-orb--3"></span>
    `;
    host.insertBefore(layer, host.firstChild);
  }
}

/**
 * 8. Live SVG Scroll-Percentage Ring Around Floating Back-to-Top Button (All 26 Pages)
 */
function initScrollRingButton() {
  const btn = document.querySelector('.back-to-top');
  if (!btn || btn.dataset.scrollRingBound) return;
  btn.dataset.scrollRingBound = '1';

  const r = 21;
  const circ = +(2 * Math.PI * r).toFixed(2);
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('class', 'wow-btt-ring');
  svg.setAttribute('viewBox', '0 0 46 46');
  svg.setAttribute('aria-hidden', 'true');
  svg.innerHTML = `<circle cx="23" cy="23" r="${r}" style="stroke-dasharray:${circ};stroke-dashoffset:${circ};" />`;
  btn.appendChild(svg);

  const circle = svg.querySelector('circle');
  const update = () => {
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const pct = Math.min(1, Math.max(0, window.scrollY / maxScroll));
    if (circle) circle.style.strokeDashoffset = String(+(circ * (1 - pct)).toFixed(2));
  };

  window.addEventListener('scroll', update, { passive: true });
  update();
}
