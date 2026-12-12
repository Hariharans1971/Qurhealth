/**
 * Hero Live Agentic Stage:
 * - Fluid Siri-inspired harmonic energy orb canvas (Electric Coral, Pearl Ice & Soft Cobalt)
 * - Live interactive clinical call transcript & deterministic guardrail verification matrix
 * - Pointer-reactive parallax tilt, Play/Pause control & full prefers-reduced-motion support
 */

const STAGE_SCENARIOS = [
  {
    badge: 'LIVE CALL · BENEFITS SOP',
    latency: '178ms',
    callerWho: 'Member · Inbound Voice',
    callerText: '"What is my outpatient specialist copay and remaining deductible?"',
    sheelaText: 'Specialist copay is $25 in-network. $340 deductible remaining. Logged to EHR.',
    checks: ['Plan Benefits SOP v4.2', 'HIPAA PHI Scoped', 'HL7 / FHIR Writeback']
  },
  {
    badge: 'LIVE CALL · PROVIDER HOTLINE',
    latency: '164ms',
    callerWho: 'Clinic Coordinator · Voice AI',
    callerText: '"Verify active coverage and prior authorization status before tomorrow’s visit."',
    sheelaText: 'Coverage active. Prior auth #PA-8841 approved through Dec 2026. Queue updated.',
    checks: ['Eligibility Guardrail', 'Prior Auth Verified', 'Scheduling Synced']
  },
  {
    badge: 'LIVE CALL · POST-DISCHARGE',
    latency: '192ms',
    callerWho: 'Patient · Outbound Check-In',
    callerText: '"I picked up my new prescription, but had a question about the evening dose."',
    sheelaText: 'Confirmed discharge schedule, flagged nurse callback, and booked 7-day follow-up.',
    checks: ['Clinical Escalation SOP', 'Human-in-the-Loop Ready', 'Care Team Alerted']
  },
  {
    badge: 'LIVE CALL · AWV CARE GAPS',
    latency: '171ms',
    callerWho: 'Health Plan Member · Omnichannel',
    callerText: '"Yes, Tuesday morning at 10 AM works for my Annual Wellness Visit."',
    sheelaText: 'Booked Tuesday 10:00 AM with Dr. Patel. Pre-visit checklist sent via SMS.',
    checks: ['HEDIS Gap Closure', 'Calendar Auto-Booked', 'Audit Log Recorded']
  }
];

export function initHeroStage() {
  const stage = document.getElementById('hero-live-stage');
  const canvas = document.getElementById('hero-orb-canvas');
  if (!stage || !canvas) return;

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  const modeBtns = [...stage.querySelectorAll('.stage-mode-btn')];
  const toggleBtn = document.getElementById('hero-stage-toggle');
  const toggleIcon = document.getElementById('hero-stage-toggle-icon');
  const badgeEl = document.getElementById('stage-call-badge');
  const latencyEl = document.getElementById('stage-latency');
  const callerMsg = document.getElementById('stage-caller-msg');
  const callerTextEl = document.getElementById('stage-caller-text');
  const sheelaMsg = document.getElementById('stage-sheela-msg');
  const sheelaTextEl = document.getElementById('stage-sheela-text');
  const callerWhoEl = callerMsg?.querySelector('.stage-bubble__who');
  const checkEls = [
    document.getElementById('stage-check-0'),
    document.getElementById('stage-check-1'),
    document.getElementById('stage-check-2')
  ];
  const checkRows = [...stage.querySelectorAll('.stage-check')];

  let isPaused = reducedMotion;
  let isVisible = true;
  let rafId = 0;
  let autoTimer = 0;
  let activeIdx = 0;
  let time = 0.9;
  let tiltX = 0;
  let tiltY = 0;
  let targetTiltX = 0;
  let targetTiltY = 0;
  let pulseLevel = 0;

  // QurHealth Electric Aqua-Cyan (#22E5FF), Sheela Royal Cobalt (#0066FF) & Glacier Ice (#7DD3FC)
  const ribbons = [
    { freq1: 3, freq2: 5, phase: 0.0, speed: 1.25, tilt: 0.3, amp: 0.17, c1: 'rgba(34, 229, 255, 0.96)', c2: 'rgba(0, 102, 255, 0.64)' },
    { freq1: 4, freq2: 2, phase: 1.5, speed: -1.1, tilt: 0.95, amp: 0.19, c1: 'rgba(0, 118, 255, 0.92)', c2: 'rgba(34, 229, 255, 0.54)' },
    { freq1: 2, freq2: 6, phase: 2.9, speed: 1.42, tilt: 1.6, amp: 0.15, c1: 'rgba(125, 211, 252, 0.90)', c2: 'rgba(0, 168, 204, 0.52)' },
    { freq1: 5, freq2: 3, phase: 4.3, speed: -1.3, tilt: 2.25, amp: 0.16, c1: 'rgba(255, 99, 64, 0.72)', c2: 'rgba(34, 229, 255, 0.48)' }
  ];

  const motes = Array.from({ length: 18 }, (_, i) => ({
    angle: (i / 18) * Math.PI * 2,
    dist: 1.05 + (i % 4) * 0.12,
    speed: (i % 2 === 0 ? 1 : -1) * (0.28 + (i % 3) * 0.08),
    size: 1.4 + (i % 3) * 0.7,
    color: i % 3 === 0 ? '#22E5FF' : i % 3 === 1 ? '#3B82F6' : '#7DD3FC'
  }));

  function resize() {
    const w = Math.max(150, canvas.clientWidth || 196);
    const h = Math.max(150, canvas.clientHeight || 196);
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function drawRibbon(cx, cy, baseR, rib, ampScale) {
    const steps = 84;
    const rot = rib.tilt + time * rib.speed * 0.24 + tiltY * 0.25;
    const cosR = Math.cos(rot);
    const sinR = Math.sin(rot);

    ctx.beginPath();
    for (let i = 0; i <= steps; i++) {
      const a = (i / steps) * Math.PI * 2;
      const w1 = Math.sin(a * rib.freq1 + time * rib.speed + rib.phase);
      const w2 = Math.cos(a * rib.freq2 - time * rib.speed * 0.7 + rib.phase);
      const r = baseR * (1 + (w1 * 0.58 + w2 * 0.42) * rib.amp * ampScale);
      const lx = Math.cos(a) * r;
      const ly = Math.sin(a) * r * (0.82 + 0.12 * Math.sin(time * 0.85 + rib.phase));
      const x = cx + lx * cosR - ly * sinR + tiltX * 9;
      const y = cy + lx * sinR + ly * cosR + tiltY * 8;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();

    const grad = ctx.createLinearGradient(cx - baseR, cy - baseR, cx + baseR, cy + baseR);
    grad.addColorStop(0, rib.c1);
    grad.addColorStop(0.5, rib.c2);
    grad.addColorStop(1, rib.c1);
    ctx.strokeStyle = grad;
    ctx.lineWidth = 1.85 + pulseLevel * 1.1;
    ctx.stroke();
  }

  function drawFrame(dt) {
    const speaking = document.body.dataset.sheelaSpeaking === 'true';
    const targetPulse = speaking ? 1 : 0;
    pulseLevel += (targetPulse - pulseLevel) * 0.08;

    if (!isPaused) {
      time += dt * (1 + pulseLevel * 0.85);
    }
    tiltX += (targetTiltX - tiltX) * 0.08;
    tiltY += (targetTiltY - tiltY) * 0.08;

    const w = canvas.clientWidth || 196;
    const h = canvas.clientHeight || 196;
    const cx = w / 2;
    const cy = h / 2;
    const baseR = Math.min(w, h) * 0.34;

    ctx.clearRect(0, 0, w, h);

    // Ambient plasma glow (QurHealth Electric Aqua + Sheela Royal Cobalt)
    const glow = ctx.createRadialGradient(cx, cy, baseR * 0.3, cx, cy, baseR * 1.48);
    glow.addColorStop(0, `rgba(34, 229, 255, ${0.4 + pulseLevel * 0.18})`);
    glow.addColorStop(0.5, `rgba(0, 102, 255, ${0.28 + pulseLevel * 0.12})`);
    glow.addColorStop(1, 'rgba(15, 110, 86, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(cx, cy, baseR * 1.48, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.globalCompositeOperation = 'screen';

    const ampScale = 1 + pulseLevel * 0.55;
    for (const rib of ribbons) {
      drawRibbon(cx, cy, baseR, rib, ampScale);
    }

    // Concentric acoustic ripples
    for (let i = 0; i < 2; i++) {
      const p = (time * 0.38 + i * 0.5) % 1;
      const r = baseR * (0.9 + p * 0.58);
      const alpha = (1 - p) * (speaking ? 0.38 : 0.22);
      ctx.strokeStyle = i === 0
        ? `rgba(255, 232, 36, ${alpha.toFixed(3)})`
        : `rgba(255, 92, 152, ${alpha.toFixed(3)})`;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Floating orbital motes
    for (const m of motes) {
      const a = m.angle + time * m.speed;
      const mx = cx + Math.cos(a) * baseR * m.dist + tiltX * 6;
      const my = cy + Math.sin(a) * baseR * m.dist + tiltY * 6;
      ctx.globalAlpha = 0.4 + 0.4 * Math.sin(time * 2.1 + m.angle);
      ctx.fillStyle = m.color;
      ctx.beginPath();
      ctx.arc(mx, my, m.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  let lastTs = 0;
  function tick(ts) {
    const pane = document.getElementById('hero-pane-reel');
    if (!isVisible || document.hidden || pane?.hidden) {
      rafId = 0;
      return;
    }
    const dt = lastTs ? Math.min(0.05, (ts - lastTs) / 1000) : 0.016;
    lastTs = ts;
    drawFrame(dt);
    if (!isPaused) {
      rafId = requestAnimationFrame(tick);
    } else {
      rafId = 0;
    }
  }

  function startLoop() {
    if (isPaused || rafId) return;
    lastTs = 0;
    rafId = requestAnimationFrame(tick);
  }

  function applyScenario(idx, animate = true) {
    activeIdx = (idx + STAGE_SCENARIOS.length) % STAGE_SCENARIOS.length;
    const data = STAGE_SCENARIOS[activeIdx];

    modeBtns.forEach((btn, i) => btn.classList.toggle('is-active', i === activeIdx));
    if (badgeEl) badgeEl.textContent = data.badge;
    if (latencyEl) latencyEl.textContent = data.latency;
    if (callerWhoEl) callerWhoEl.textContent = data.callerWho;
    if (callerTextEl) callerTextEl.textContent = data.callerText;
    if (sheelaTextEl) sheelaTextEl.textContent = data.sheelaText;
    data.checks.forEach((label, i) => {
      if (checkEls[i]) checkEls[i].textContent = label;
    });

    if (animate && !reducedMotion) {
      if (callerMsg && typeof callerMsg.animate === 'function') {
        callerMsg.animate(
          [{ opacity: 0.25, transform: 'translateY(8px)' }, { opacity: 1, transform: 'translateY(0)' }],
          { duration: 260, easing: 'cubic-bezier(0.23, 1, 0.32, 1)' }
        );
      }
      if (sheelaMsg && typeof sheelaMsg.animate === 'function') {
        sheelaMsg.animate(
          [{ opacity: 0.2, transform: 'translateY(8px)' }, { opacity: 1, transform: 'translateY(0)' }],
          { duration: 300, delay: 90, easing: 'cubic-bezier(0.23, 1, 0.32, 1)', fill: 'both' }
        );
      }
      checkRows.forEach((row, i) => {
        if (typeof row.animate === 'function') {
          row.animate(
            [{ opacity: 0.45, transform: 'translateX(-6px)' }, { opacity: 1, transform: 'translateX(0)' }],
            { duration: 240, delay: 120 + i * 55, easing: 'cubic-bezier(0.23, 1, 0.32, 1)', fill: 'both' }
          );
        }
      });
    }
  }

  function startAutoCycle() {
    clearInterval(autoTimer);
    if (isPaused) return;
    autoTimer = setInterval(() => {
      const pane = document.getElementById('hero-pane-reel');
      if (document.hidden || !isVisible || pane?.hidden) return;
      applyScenario(activeIdx + 1, true);
    }, 4200);
  }

  function syncToggleUI() {
    if (!toggleBtn || !toggleIcon) return;
    toggleBtn.setAttribute('aria-pressed', String(isPaused));
    toggleBtn.setAttribute('aria-label', isPaused ? 'Resume live animation' : 'Pause live animation');
    toggleIcon.innerHTML = isPaused
      ? '<path d="M4.5 2.5L13 8l-8.5 5.5V2.5z"/>'
      : '<rect x="3" y="2" width="3.5" height="12" rx="1"/><rect x="9.5" y="2" width="3.5" height="12" rx="1"/>';
  }

  modeBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.stageMode || 0);
      applyScenario(idx, true);
      startAutoCycle();
    });
  });

  toggleBtn?.addEventListener('click', () => {
    isPaused = !isPaused;
    syncToggleUI();
    if (isPaused) {
      clearInterval(autoTimer);
    } else {
      startLoop();
      startAutoCycle();
    }
  });

  if (finePointer && !reducedMotion) {
    stage.addEventListener('pointermove', (e) => {
      const r = stage.getBoundingClientRect();
      targetTiltX = ((e.clientX - r.left) / Math.max(1, r.width) - 0.5) * 2;
      targetTiltY = ((e.clientY - r.top) / Math.max(1, r.height) - 0.5) * 2;
    });
    stage.addEventListener('pointerleave', () => {
      targetTiltX = 0;
      targetTiltY = 0;
    });
  }

  // Resume animation cleanly when switching back to Live Agentic Stage tab
  document.getElementById('hero-tab-reel')?.addEventListener('click', () => {
    requestAnimationFrame(() => {
      resize();
      drawFrame(0);
      startLoop();
    });
  });

  if (typeof IntersectionObserver !== 'undefined') {
    const io = new IntersectionObserver(
      (entries) => {
        isVisible = entries.some((e) => e.isIntersecting);
        if (isVisible) startLoop();
      },
      { threshold: 0.05 }
    );
    io.observe(stage);
  }

  window.addEventListener('resize', () => {
    resize();
    drawFrame(0);
  }, { passive: true });

  resize();
  applyScenario(0, false);
  drawFrame(0);
  syncToggleUI();
  if (!isPaused) {
    startLoop();
    startAutoCycle();
  }
}
