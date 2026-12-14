/**
 * QurHealth AI Healthcare 3D & Clinical Motion Engine
 * 1. Real-time 3D Rotating DNA Double-Helix & Cellular Particle Canvas (Hero, Platform & All Subpages)
 * 2. Live AI Triage PQRST ECG Waveform Monitor (Hero Live Stage & Subpage Panel Cards)
 * 3. Calm AI Diagnostic Scanning Beam Transitions (Media & Clinical Panels)
 * 4. Animated Clinical SVG Radial Progress Rings (Telemetry & KPI Metrics)
 * - Calm, trustworthy clinical pacing · GPU-friendly · IntersectionObserver paused · Reduced-motion safe
 */

export function initHealthcare3D() {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  initClinicalProgressRings(reducedMotion);
  initKpiRingsAndCounters(reducedMotion);

  if (reducedMotion) return;

  init3DDnaHelix(finePointer);
  initSubpage3DOrbs(finePointer);
  initEcgVitalsMonitor();
  initAiScanBeams();
}

/**
 * 1. Real-Time 3D Rotating DNA Double-Helix + Cellular Nodes
 * Mounts subtly on #section-hero, #section-platform, and .subpage-hero (all 26 pages)
 */
function init3DDnaHelix(finePointer) {
  const hosts = [...document.querySelectorAll('#section-hero, #section-platform, .subpage-hero')].filter(
    (el) => !el.dataset.dna3dBound
  );

  for (const host of hosts) {
    host.dataset.dna3dBound = '1';
    const isDark = host.id === 'section-platform';

    const canvas = document.createElement('canvas');
    canvas.className = 'hc-dna-canvas';
    canvas.setAttribute('aria-hidden', 'true');
    host.insertBefore(canvas, host.firstChild);

    const ctx = canvas.getContext('2d');
    if (!ctx) continue;

    let w = 800;
    let h = 520;
    let phase = 0;
    let tiltOffset = 0;
    let targetTilt = 0;
    let visible = false;
    let rafId = 0;

    // 18 base pairs + 14 floating cellular micro-particles
    const PAIRS = 18;
    const cells = Array.from({ length: 14 }, (_, i) => ({
      x: 0.08 + ((i * 37) % 84) / 100,
      y: 0.1 + ((i * 53) % 80) / 100,
      r: 3 + (i % 4) * 2.2,
      speed: 0.35 + (i % 3) * 0.18,
      offset: i * 1.1
    }));

    function resize() {
      w = Math.max(320, host.clientWidth || 800);
      h = Math.max(240, host.clientHeight || 520);
      const dpr = Math.min(1.5, window.devicePixelRatio || 1);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    if (finePointer) {
      host.addEventListener('pointermove', (e) => {
        const r = host.getBoundingClientRect();
        targetTilt = ((e.clientX - r.left) / Math.max(1, r.width) - 0.5) * 0.45;
      }, { passive: true });
      host.addEventListener('pointerleave', () => { targetTilt = 0; });
    }

    function draw() {
      if (!visible || document.hidden) {
        rafId = 0;
        return;
      }

      phase += 0.014;
      tiltOffset += (targetTilt - tiltOffset) * 0.05;
      ctx.clearRect(0, 0, w, h);

      // Draw gentle floating cellular rings in background
      for (const c of cells) {
        const cx = c.x * w + Math.sin(phase * c.speed + c.offset) * 14;
        const cy = c.y * h + Math.cos(phase * c.speed * 0.8 + c.offset) * 10;
        ctx.strokeStyle = isDark ? 'rgba(94, 234, 212, 0.18)' : 'rgba(10, 108, 107, 0.14)';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(cx, cy, c.r, 0, Math.PI * 2);
        ctx.stroke();

        ctx.fillStyle = isDark ? 'rgba(232, 89, 60, 0.22)' : 'rgba(232, 89, 60, 0.14)';
        ctx.beginPath();
        ctx.arc(cx, cy, c.r * 0.38, 0, Math.PI * 2);
        ctx.fill();
      }

      // 3D DNA Double-Helix positioned calmly on the side margin
      const centerX = isDark ? w * 0.1 : w * 0.91;
      const topY = h * 0.1;
      const spanY = h * 0.8;
      const helixR = Math.min(54, w * 0.055);
      const focal = 240;

      const strandA = [];
      const strandB = [];

      for (let i = 0; i < PAIRS; i++) {
        const t = i / (PAIRS - 1);
        const angle = t * Math.PI * 3.1 + phase + tiltOffset;
        const y = topY + t * spanY;

        const xA3 = Math.cos(angle) * helixR;
        const zA3 = Math.sin(angle) * helixR;
        const scaleA = focal / (focal + zA3);

        const xB3 = Math.cos(angle + Math.PI) * helixR;
        const zB3 = Math.sin(angle + Math.PI) * helixR;
        const scaleB = focal / (focal + zB3);

        strandA.push({ sx: centerX + xA3 * scaleA, sy: y, z: zA3, scale: scaleA });
        strandB.push({ sx: centerX + xB3 * scaleB, sy: y, z: zB3, scale: scaleB });
      }

      // Draw base-pair rungs connecting Strand A & Strand B
      for (let i = 0; i < PAIRS; i++) {
        const a = strandA[i];
        const b = strandB[i];
        const avgDepth = ((a.scale + b.scale) * 0.5 - 0.7) * 1.4;
        const alpha = Math.max(0.08, Math.min(isDark ? 0.36 : 0.24, avgDepth * 0.35));

        const grad = ctx.createLinearGradient(a.sx, a.sy, b.sx, b.sy);
        grad.addColorStop(0, isDark ? `rgba(94, 234, 212, ${alpha.toFixed(3)})` : `rgba(10, 108, 107, ${alpha.toFixed(3)})`);
        grad.addColorStop(1, isDark ? `rgba(232, 89, 60, ${(alpha * 0.85).toFixed(3)})` : `rgba(20, 150, 142, ${alpha.toFixed(3)})`);
        ctx.strokeStyle = grad;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(a.sx, a.sy);
        ctx.lineTo(b.sx, b.sy);
        ctx.stroke();
      }

      // Draw smooth backbone curves
      const drawBackbone = (pts, strokeCol) => {
        ctx.strokeStyle = strokeCol;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        pts.forEach((p, idx) => {
          if (idx === 0) ctx.moveTo(p.sx, p.sy);
          else ctx.lineTo(p.sx, p.sy);
        });
        ctx.stroke();
      };

      drawBackbone(strandA, isDark ? 'rgba(94, 234, 212, 0.44)' : 'rgba(10, 108, 107, 0.28)');
      drawBackbone(strandB, isDark ? 'rgba(167, 243, 208, 0.36)' : 'rgba(20, 150, 142, 0.24)');

      // Draw depth-sorted glowing nucleotide spheres
      const nodes = [
        ...strandA.map((p) => ({ ...p, type: 'A' })),
        ...strandB.map((p) => ({ ...p, type: 'B' }))
      ].sort((a, b) => b.z - a.z);

      for (const n of nodes) {
        const radius = Math.max(2.1, 3.8 * n.scale);
        const alpha = Math.max(0.22, Math.min(isDark ? 0.9 : 0.66, n.scale * 0.65));
        ctx.fillStyle = n.type === 'A'
          ? (isDark ? `rgba(94, 234, 212, ${alpha.toFixed(3)})` : `rgba(10, 108, 107, ${alpha.toFixed(3)})`)
          : (isDark ? `rgba(232, 89, 60, ${(alpha * 0.85).toFixed(3)})` : `rgba(20, 150, 142, ${alpha.toFixed(3)})`);
        ctx.beginPath();
        ctx.arc(n.sx, n.sy, radius, 0, Math.PI * 2);
        ctx.fill();
      }

      rafId = requestAnimationFrame(draw);
    }

    resize();
    visible = true;
    draw();
    visible = false;
    window.addEventListener('resize', resize, { passive: true });

    if (typeof IntersectionObserver !== 'undefined') {
      const io = new IntersectionObserver(
        (entries) => {
          visible = entries.some((e) => e.isIntersecting);
          if (visible && !rafId) rafId = requestAnimationFrame(draw);
        },
        { threshold: 0.02 }
      );
      io.observe(host);
    } else {
      visible = true;
      rafId = requestAnimationFrame(draw);
    }
  }
}

/**
 * 2. Live AI Triage PQRST ECG Waveform Monitor
 * Renders a smooth, clinical cardiac/triage waveform inside Hero Live Stage & Subpage Panel Cards
 */
function initEcgVitalsMonitor() {
  const hosts = [...document.querySelectorAll('#hero-live-stage, .subpage-panel-card, .demo-info-card, .hc-kpi-panel')].filter(
    (el) => !el.dataset.ecgBound
  );

  // Medically shaped normalized P-Q-R-S-T pulse profile over [0..1]
  function pqrst(t) {
    const x = ((t % 1) + 1) % 1;
    if (x > 0.14 && x < 0.22) return -0.18 * Math.sin(((x - 0.14) / 0.08) * Math.PI); // P wave
    if (x >= 0.27 && x < 0.30) return 0.2 * ((x - 0.27) / 0.03);                       // Q dip
    if (x >= 0.30 && x < 0.34) return 0.2 - 1.15 * ((x - 0.30) / 0.04);                // R spike up
    if (x >= 0.34 && x < 0.38) return -0.95 + 1.32 * ((x - 0.34) / 0.04);              // S dip down
    if (x >= 0.38 && x < 0.42) return 0.37 * (1 - (x - 0.38) / 0.04);                  // return to baseline
    if (x > 0.50 && x < 0.64) return -0.28 * Math.sin(((x - 0.50) / 0.14) * Math.PI);  // T wave
    return 0;
  }

  for (const host of hosts) {
    host.dataset.ecgBound = '1';

    const strip = document.createElement('div');
    strip.className = 'hc-ecg-strip';
    strip.setAttribute('aria-hidden', 'true');
    strip.innerHTML = `
      <span class="hc-ecg-label"><span class="hc-ecg-dot"></span>AI TRIAGE TELEMETRY</span>
      <canvas class="hc-ecg-canvas"></canvas>
      <span class="hc-ecg-rate">LIVE</span>
    `;
    host.appendChild(strip);

    const canvas = strip.querySelector('.hc-ecg-canvas');
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) continue;

    let w = 220;
    let h = 28;
    let offset = 0;
    let visible = false;
    let rafId = 0;

    function resize() {
      w = Math.max(120, canvas.clientWidth || 220);
      h = Math.max(24, canvas.clientHeight || 28);
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function draw() {
      if (!visible || document.hidden) {
        rafId = 0;
        return;
      }

      offset += 0.0085;
      ctx.clearRect(0, 0, w, h);

      const midY = h * 0.56;
      const amp = h * 0.42;
      const cycles = 2.4;

      // Subtle baseline
      ctx.strokeStyle = 'rgba(94, 234, 212, 0.22)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, midY);
      ctx.lineTo(w, midY);
      ctx.stroke();

      // Glowing PQRST waveform trace
      const grad = ctx.createLinearGradient(0, 0, w, 0);
      grad.addColorStop(0, 'rgba(94, 234, 212, 0.18)');
      grad.addColorStop(0.75, 'rgba(94, 234, 212, 0.92)');
      grad.addColorStop(1, 'rgba(232, 89, 60, 0.96)');

      ctx.strokeStyle = grad;
      ctx.lineWidth = 1.75;
      ctx.lineJoin = 'round';
      ctx.beginPath();

      let lastY = midY;
      for (let x = 0; x <= w; x += 2) {
        const t = (x / w) * cycles - offset;
        const y = midY + pqrst(t) * amp;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
        lastY = y;
      }
      ctx.stroke();

      // Luminous scanning lead dot
      ctx.fillStyle = '#E8593C';
      ctx.beginPath();
      ctx.arc(w - 2, lastY, 2.6, 0, Math.PI * 2);
      ctx.fill();

      rafId = requestAnimationFrame(draw);
    }

    resize();
    visible = true;
    draw();
    visible = false;
    window.addEventListener('resize', resize, { passive: true });

    if (typeof IntersectionObserver !== 'undefined') {
      const io = new IntersectionObserver(
        (entries) => {
          visible = entries.some((e) => e.isIntersecting);
          if (visible && !rafId) rafId = requestAnimationFrame(draw);
        },
        { threshold: 0.05 }
      );
      io.observe(strip);
    } else {
      visible = true;
      rafId = requestAnimationFrame(draw);
    }
  }
}

/**
 * 3. Calm AI Diagnostic Scanning Beam Transitions
 * Periodically sweeps a restrained Electric Cyan scan beam across clinical stages & media frames
 */
function initAiScanBeams() {
  const hosts = [...document.querySelectorAll('.hero-live-stage, .beyond__media, .subpage-media-card, .subpage-panel-card, .demo-info-card, .hc-3d-stage')].filter(
    (el) => !el.dataset.scanBeamBound
  );

  for (const host of hosts) {
    host.dataset.scanBeamBound = '1';
    const beam = document.createElement('span');
    beam.className = 'hc-scan-beam';
    beam.setAttribute('aria-hidden', 'true');
    host.appendChild(beam);
  }
}

/**
 * 4. Animated Clinical SVG Radial Progress Rings
 * Enhances telemetry pills with lightweight SVG circular gauges that fill smoothly on scroll
 */
function initClinicalProgressRings(reducedMotion) {
  const pills = [...document.querySelectorAll('.telemetry-pill')].filter(
    (el) => !el.dataset.ringBound
  );
  if (!pills.length) return;

  const percentages = [0.88, 0.99, 1.0];

  pills.forEach((pill, idx) => {
    pill.dataset.ringBound = '1';
    const pct = percentages[idx % percentages.length];
    const r = 13;
    const circ = +(2 * Math.PI * r).toFixed(2);
    const targetOffset = +(circ * (1 - pct)).toFixed(2);

    const svgNS = 'http://www.w3.org/2000/svg';
    const wrap = document.createElement('span');
    wrap.className = 'hc-progress-ring';
    wrap.setAttribute('aria-hidden', 'true');
    wrap.innerHTML = `
      <svg viewBox="0 0 34 34" width="32" height="32">
        <circle class="hc-ring-track" cx="17" cy="17" r="${r}" />
        <circle class="hc-ring-fill" cx="17" cy="17" r="${r}"
          style="stroke-dasharray:${circ};stroke-dashoffset:${reducedMotion ? targetOffset : circ};"
          data-target-offset="${targetOffset}" />
      </svg>
    `;
    pill.insertBefore(wrap, pill.firstChild);

    if (!reducedMotion && typeof IntersectionObserver !== 'undefined') {
      const fill = wrap.querySelector('.hc-ring-fill');
      const io = new IntersectionObserver(
        (entries) => {
          if (entries.some((e) => e.isIntersecting)) {
            if (fill) fill.style.strokeDashoffset = String(targetOffset);
            io.disconnect();
          }
        },
        { threshold: 0.2 }
      );
      io.observe(pill);
    }
  });
}


/**
 * 5. Interactive 3D Rotating Medical Diagnostic Sphere & Orbital Sensor Rings
 * Powers [data-hc-3d-stage] on ALL 25 subpages with interactive Voice AI / EHR Sync / Guardrails modes
 */
function initSubpage3DOrbs(finePointer) {
  const stages = [...document.querySelectorAll('[data-hc-3d-stage]')].filter(
    (el) => !el.dataset.orb3dBound
  );

  const MODE_META = {
    voice: { speed: 0.012, primary: [34, 229, 255], accent: [59, 130, 246], caption: 'Real-Time Conversational Neural Lattice · 178ms' },
    ehr: { speed: 0.018, primary: [125, 211, 252], accent: [34, 229, 255], caption: 'Bi-Directional HL7 / FHIR EHR Synchronization' },
    guardrails: { speed: 0.009, primary: [34, 229, 255], accent: [255, 99, 64], caption: 'Deterministic SOP State Machine · 0.0% Drift' }
  };

  // Precompute 44 points on a Fibonacci sphere
  const N = 44;
  const golden = Math.PI * (3 - Math.sqrt(5));
  const spherePts = [];
  for (let i = 0; i < N; i++) {
    const y = 1 - (i / (N - 1)) * 2;
    const r = Math.sqrt(Math.max(0, 1 - y * y));
    const th = golden * i;
    spherePts.push({ x: Math.cos(th) * r, y, z: Math.sin(th) * r, hot: i % 5 === 0 });
  }

  for (const stage of stages) {
    stage.dataset.orb3dBound = '1';
    const canvas = stage.querySelector('.hc-3d-sphere-canvas');
    const captionEl = stage.querySelector('[data-orb-caption]');
    const modeBtns = [...stage.querySelectorAll('.hc-3d-mode')];
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) continue;

    let mode = MODE_META.voice;
    let w = 260;
    let h = 220;
    let rotY = 0;
    let rotX = 0.32;
    let targetRotX = 0.32;
    let boostY = 0;
    let visible = false;
    let rafId = 0;

    modeBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.mode || 'voice';
        mode = MODE_META[key] || MODE_META.voice;
        modeBtns.forEach((b) => {
          const active = b === btn;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-selected', String(active));
        });
        if (captionEl) captionEl.textContent = mode.caption;
      });
    });

    function resize() {
      w = Math.max(200, canvas.clientWidth || 260);
      h = Math.max(180, canvas.clientHeight || 220);
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    if (finePointer) {
      stage.addEventListener('pointermove', (e) => {
        const r = stage.getBoundingClientRect();
        const nx = (e.clientX - r.left) / Math.max(1, r.width) - 0.5;
        const ny = (e.clientY - r.top) / Math.max(1, r.height) - 0.5;
        targetRotX = 0.32 + ny * 0.7;
        boostY = nx * 0.02;
      }, { passive: true });
      stage.addEventListener('pointerleave', () => {
        targetRotX = 0.32;
        boostY = 0;
      });
    }

    function draw() {
      if (!visible || document.hidden) {
        rafId = 0;
        return;
      }

      rotY += mode.speed + boostY;
      rotX += (targetRotX - rotX) * 0.06;
      ctx.clearRect(0, 0, w, h);

      const cx = w * 0.5;
      const cy = h * 0.5;
      const radius = Math.min(w, h) * 0.34;
      const focal = radius * 3.1;
      const [pr, pg, pb] = mode.primary;
      const [ar, ag, ab] = mode.accent;

      // Ambient radial core glow
      const glow = ctx.createRadialGradient(cx, cy, radius * 0.12, cx, cy, radius * 1.45);
      glow.addColorStop(0, `rgba(${pr}, ${pg}, ${pb}, 0.28)`);
      glow.addColorStop(0.55, `rgba(${ar}, ${ag}, ${ab}, 0.10)`);
      glow.addColorStop(1, 'rgba(9, 30, 66, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(cx, cy, radius * 1.45, 0, Math.PI * 2);
      ctx.fill();

      // 3D Tilted Orbital Sensor Rings
      for (let ring = 0; ring < 2; ring++) {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(ring === 0 ? rotY * 0.35 : -rotY * 0.28 + 1.1);
        ctx.scale(1, 0.36);
        ctx.strokeStyle = ring === 0
          ? `rgba(${pr}, ${pg}, ${pb}, 0.42)`
          : `rgba(${ar}, ${ag}, ${ab}, 0.35)`;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(0, 0, radius * (1.22 + ring * 0.12), 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Project 3D Fibonacci sphere points
      const cY = Math.cos(rotY);
      const sY = Math.sin(rotY);
      const cX = Math.cos(rotX);
      const sX = Math.sin(rotX);

      const proj = spherePts.map((p) => {
        const x1 = p.x * cY - p.z * sY;
        const z1 = p.x * sY + p.z * cY;
        const y2 = p.y * cX - z1 * sX;
        const z2 = p.y * sX + z1 * cX;
        const sc = focal / (focal + z2 * radius);
        return { sx: cx + x1 * radius * sc, sy: cy + y2 * radius * sc, z: z2, sc, hot: p.hot };
      });

      // Draw geodesic synaptic mesh lines
      const maxD = radius * 0.64;
      for (let i = 0; i < proj.length; i++) {
        for (let j = i + 1; j < proj.length; j++) {
          const a = proj[i];
          const b = proj[j];
          const d = Math.hypot(a.sx - b.sx, a.sy - b.sy);
          if (d < maxD) {
            const alpha = Math.max(0.05, ((a.z + b.z) * 0.5 + 1.15) * 0.16) * (1 - d / maxD);
            ctx.strokeStyle = `rgba(${pr}, ${pg}, ${pb}, ${(alpha * 1.4).toFixed(3)})`;
            ctx.lineWidth = 0.9;
            ctx.beginPath();
            ctx.moveTo(a.sx, a.sy);
            ctx.lineTo(b.sx, b.sy);
            ctx.stroke();
          }
        }
      }

      // Draw depth-sorted glowing nodes
      proj.sort((a, b) => a.z - b.z);
      for (const p of proj) {
        const alpha = Math.max(0.2, Math.min(0.95, (p.z + 1.1) * 0.45));
        const r = Math.max(1.6, 3.1 * p.sc);
        ctx.fillStyle = p.hot
          ? `rgba(${ar}, ${ag}, ${ab}, ${alpha.toFixed(3)})`
          : `rgba(${pr}, ${pg}, ${pb}, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(p.sx, p.sy, r, 0, Math.PI * 2);
        ctx.fill();
      }

      rafId = requestAnimationFrame(draw);
    }

    resize();
    visible = true;
    draw();
    visible = false;
    window.addEventListener('resize', resize, { passive: true });

    if (typeof IntersectionObserver !== 'undefined') {
      const io = new IntersectionObserver(
        (entries) => {
          visible = entries.some((e) => e.isIntersecting);
          if (visible && !rafId) rafId = requestAnimationFrame(draw);
        },
        { threshold: 0.05 }
      );
      io.observe(stage);
    } else {
      visible = true;
      rafId = requestAnimationFrame(draw);
    }
  }
}

/**
 * 6. Animated Clinical KPI SVG Progress Rings & Number Count-Up (All Subpages)
 */
function initKpiRingsAndCounters(reducedMotion) {
  const cards = [...document.querySelectorAll('.hc-kpi-card')].filter(
    (el) => !el.dataset.kpiBound
  );
  if (!cards.length) return;

  cards.forEach((card) => {
    card.dataset.kpiBound = '1';
    const circle = card.querySelector('.hc-ring-fill');
    const valEl = card.querySelector('.hc-kpi-val');
    if (!circle) return;

    const r = 16;
    const circ = +(2 * Math.PI * r).toFixed(2);
    const pct = parseFloat(circle.dataset.pct || '0.95');
    const targetOffset = +(circ * (1 - pct)).toFixed(2);
    circle.style.strokeDasharray = String(circ);
    circle.style.strokeDashoffset = reducedMotion ? String(targetOffset) : String(circ);

    if (reducedMotion) return;

    const run = () => {
      circle.style.strokeDashoffset = String(targetOffset);
      if (valEl && valEl.dataset.countTo) {
        const target = parseFloat(valEl.dataset.countTo);
        const suffix = valEl.dataset.suffix || '';
        const isFloat = String(valEl.dataset.countTo).includes('.');
        const start = performance.now();
        const dur = 950;
        const step = (now) => {
          const p = Math.min(1, (now - start) / dur);
          const eased = 1 - Math.pow(1 - p, 3);
          const cur = target * eased;
          valEl.textContent = (isFloat ? cur.toFixed(1) : Math.round(cur)) + suffix;
          if (p < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      }
    };

    if (typeof IntersectionObserver !== 'undefined') {
      const io = new IntersectionObserver(
        (entries) => {
          if (entries.some((e) => e.isIntersecting)) {
            run();
            io.disconnect();
          }
        },
        { threshold: 0.2 }
      );
      io.observe(card);
    } else {
      run();
    }
  });
}
