/**
 * Siri-Style Fluid Harmonic Energy Orb behind Sheela's Medallion
 * - Replaces wireframe sphere with silky overlapping multi-frequency sinusoidal waves
 * - Iridescent Champagne Gold, Rose-Coral, Silk Magenta-Rose, and Soft Amethyst ribbons
 * - Reacts dynamically to fine-pointer position and live Sheela speaking state
 * - Renders static balanced frame immediately under prefers-reduced-motion
 */
export function initHero3D() {
  const canvas = document.getElementById('hero-3d-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const toggleBtn = document.getElementById('hero-3d-toggle');
  const sheelaOrb = document.getElementById('hero-sheela-orb');
  const stage = canvas.closest('.hero-3d-stage');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  let isPaused = reducedMotion;
  let rafId = 0;
  let width = 0;
  let height = 0;
  let dpr = 1;

  // Fluid Siri-inspired harmonic ribbon descriptors (zero green, zero flat blue)
  const ribbons = [
    { freq1: 3, freq2: 5, phase: 0.0, speed: 1.35, tilt: 0.28, amp: 0.19, colors: ['rgba(243, 207, 160, 0.78)', 'rgba(245, 154, 132, 0.52)'] },
    { freq1: 4, freq2: 2, phase: 1.25, speed: -1.12, tilt: 0.86, amp: 0.22, colors: ['rgba(183, 148, 244, 0.72)', 'rgba(244, 166, 194, 0.48)'] },
    { freq1: 2, freq2: 6, phase: 2.4, speed: 1.58, tilt: 1.48, amp: 0.17, colors: ['rgba(245, 154, 132, 0.74)', 'rgba(239, 196, 136, 0.5)'] },
    { freq1: 5, freq2: 3, phase: 3.7, speed: -1.42, tilt: 2.15, amp: 0.2, colors: ['rgba(247, 222, 192, 0.65)', 'rgba(183, 148, 244, 0.46)'] },
    { freq1: 3, freq2: 7, phase: 5.1, speed: 1.05, tilt: 2.72, amp: 0.15, colors: ['rgba(232, 121, 96, 0.68)', 'rgba(247, 222, 192, 0.44)'] }
  ];

  // Ambient drifting bokeh motes in Siri energy halo
  const motes = Array.from({ length: 24 }, (_, idx) => ({
    angle: (idx / 24) * Math.PI * 2,
    dist: 1.02 + (idx % 5) * 0.11,
    speed: (idx % 2 === 0 ? 1 : -1) * (0.22 + (idx % 4) * 0.07),
    size: 1.4 + (idx % 3) * 0.85,
    hue: idx % 3 === 0 ? '#F7DEC0' : idx % 3 === 1 ? '#F59A84' : '#B794F4'
  }));

  let time = 0.8;
  let pulseLevel = 0;
  let targetTiltX = 0;
  let targetTiltY = 0;
  let tiltX = 0;
  let tiltY = 0;

  function resize() {
    const rect = canvas.getBoundingClientRect();
    width = Math.max(260, rect.width || 480);
    height = Math.max(220, rect.height || 420);
    dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function drawSiriRibbon(cx, cy, baseR, ribbon, ampScale) {
    const steps = 110;
    const pts = [];
    const rot = ribbon.tilt + time * ribbon.speed * 0.22 + tiltY * 0.28;

    for (let i = 0; i <= steps; i++) {
      const a = (i / steps) * Math.PI * 2;
      const wave1 = Math.sin(a * ribbon.freq1 + time * ribbon.speed + ribbon.phase);
      const wave2 = Math.cos(a * ribbon.freq2 - time * ribbon.speed * 0.72 + ribbon.phase);
      const wave3 = Math.sin(a * 2 + time * 1.9);
      const r = baseR * (1 + (wave1 * 0.55 + wave2 * 0.35 + wave3 * 0.2) * ribbon.amp * ampScale);

      const lx = Math.cos(a) * r;
      const ly = Math.sin(a) * r * (0.76 + 0.14 * Math.sin(time * 0.9 + ribbon.phase));

      const cosR = Math.cos(rot);
      const sinR = Math.sin(rot);
      pts.push({
        x: cx + lx * cosR - ly * sinR + tiltX * 14,
        y: cy + lx * sinR + ly * cosR + tiltY * 12
      });
    }

    const grad = ctx.createLinearGradient(
      cx - baseR * 1.2,
      cy - baseR,
      cx + baseR * 1.2,
      cy + baseR
    );
    grad.addColorStop(0, ribbon.colors[0]);
    grad.addColorStop(0.5, ribbon.colors[1]);
    grad.addColorStop(1, ribbon.colors[0]);

    // Soft glowing petal fill
    ctx.beginPath();
    for (let i = 0; i < pts.length; i++) {
      if (i === 0) ctx.moveTo(pts[i].x, pts[i].y);
      else ctx.lineTo(pts[i].x, pts[i].y);
    }
    ctx.closePath();

    const fillGrad = ctx.createRadialGradient(cx, cy, baseR * 0.36, cx, cy, baseR * 1.38);
    fillGrad.addColorStop(0, 'rgba(255, 255, 255, 0.02)');
    fillGrad.addColorStop(0.58, ribbon.colors[1].replace(/0\.\d+\)$/, '0.18)'));
    fillGrad.addColorStop(1, 'rgba(30, 27, 45, 0)');
    ctx.fillStyle = fillGrad;
    ctx.fill();

    ctx.strokeStyle = grad;
    ctx.lineWidth = 2.1 + pulseLevel * 1.3;
    ctx.stroke();
  }

  function drawFrame(dt) {
    const speaking = document.body.dataset.sheelaSpeaking === 'true';
    const targetPulse = speaking ? 1 : 0;
    pulseLevel += (targetPulse - pulseLevel) * 0.09;

    if (!isPaused) {
      time += dt * (1 + pulseLevel * 0.95);
    }

    tiltX += (targetTiltX - tiltX) * 0.08;
    tiltY += (targetTiltY - tiltY) * 0.08;

    ctx.clearRect(0, 0, width, height);

    const cx = width * 0.5;
    const cy = height * 0.5;
    const baseR = Math.min(width, height) * 0.31;

    // Ambient plasma sphere glow behind Sheela face
    const bgGlow = ctx.createRadialGradient(cx, cy, baseR * 0.25, cx, cy, baseR * 1.85);
    bgGlow.addColorStop(0, `rgba(243, 207, 160, ${0.42 + pulseLevel * 0.18})`);
    bgGlow.addColorStop(0.38, `rgba(183, 148, 244, ${0.28 + pulseLevel * 0.14})`);
    bgGlow.addColorStop(0.68, `rgba(232, 121, 96, ${0.18 + pulseLevel * 0.1})`);
    bgGlow.addColorStop(1, 'rgba(30, 27, 45, 0)');
    ctx.fillStyle = bgGlow;
    ctx.beginPath();
    ctx.arc(cx, cy, baseR * 1.85, 0, Math.PI * 2);
    ctx.fill();

    // Blend Siri fluid energy waves additively
    ctx.save();
    ctx.globalCompositeOperation = 'screen';

    const ampScale = 1 + pulseLevel * 0.65;
    for (const ribbon of ribbons) {
      drawSiriRibbon(cx, cy, baseR, ribbon, ampScale);
    }

    // Concentric acoustic ripple pulses when active or speaking
    const waveCount = speaking ? 3 : 2;
    for (let w = 0; w < waveCount; w++) {
      const p = (time * 0.42 + w / waveCount) % 1;
      const r = baseR * (0.9 + p * 0.78);
      const a = (1 - p) * (speaking ? 0.36 : 0.16);
      ctx.strokeStyle = w % 2 === 0
        ? `rgba(243, 207, 160, ${a.toFixed(3)})`
        : `rgba(183, 148, 244, ${a.toFixed(3)})`;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Floating light motes around the fluid orb
    for (const m of motes) {
      const a = m.angle + time * m.speed;
      const mx = cx + Math.cos(a) * baseR * m.dist + tiltX * 10;
      const my = cy + Math.sin(a) * baseR * m.dist + tiltY * 8;
      ctx.globalAlpha = 0.45 + 0.35 * Math.sin(time * 2 + m.angle);
      ctx.fillStyle = m.hue;
      ctx.beginPath();
      ctx.arc(mx, my, m.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.restore();
  }

  let lastTs = 0;
  function loop(ts) {
    const dt = lastTs ? Math.min(0.05, (ts - lastTs) / 1000) : 0.016;
    lastTs = ts;
    drawFrame(dt);
    if (!isPaused) {
      rafId = requestAnimationFrame(loop);
    }
  }

  function updateToggleUI() {
    if (!toggleBtn) return;
    toggleBtn.setAttribute('aria-pressed', String(isPaused));
    toggleBtn.setAttribute('aria-label', isPaused ? 'Play Siri wave orb' : 'Pause Siri wave orb');
    toggleBtn.innerHTML = isPaused
      ? '<svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M4 2.5l9 5.5-9 5.5z"/></svg>'
      : '<svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><rect x="3" y="2" width="3.5" height="12" rx="1"/><rect x="9.5" y="2" width="3.5" height="12" rx="1"/></svg>';
  }

  if (finePointer && !reducedMotion && stage) {
    stage.addEventListener('pointermove', (e) => {
      const rect = stage.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
      targetTiltY = nx * 0.4;
      targetTiltX = -ny * 0.3;
      if (sheelaOrb) {
        sheelaOrb.style.setProperty('--orb-x', `${(nx * 10).toFixed(1)}px`);
        sheelaOrb.style.setProperty('--orb-y', `${(ny * 8).toFixed(1)}px`);
      }
    });
    stage.addEventListener('pointerleave', () => {
      targetTiltX = 0;
      targetTiltY = 0;
      if (sheelaOrb) {
        sheelaOrb.style.setProperty('--orb-x', '0px');
        sheelaOrb.style.setProperty('--orb-y', '0px');
      }
    });
  }

  sheelaOrb?.addEventListener('click', () => {
    const fab = document.getElementById('voice-fab-btn');
    if (fab && fab.getAttribute('aria-expanded') !== 'true') {
      fab.click();
    } else {
      document.getElementById('voice-play-btn')?.focus();
    }
  });

  const orbPills = [...document.querySelectorAll('.hero-orb-pill')];
  for (const pill of orbPills) {
    pill.addEventListener('click', () => {
      const mode = pill.dataset.orbMode || 'idle';
      for (const p of orbPills) {
        const active = p === pill;
        p.classList.toggle('is-active', active);
        p.setAttribute('aria-pressed', String(active));
      }
      if (typeof window.__sheelaTrigger === 'function') {
        if (mode === 'compliance') {
          window.__sheelaTrigger('speak', 'compliance');
        } else {
          window.__sheelaTrigger(mode, 'overview');
        }
      }
    });
  }

  toggleBtn?.addEventListener('click', () => {
    isPaused = !isPaused;
    updateToggleUI();
    if (!isPaused) {
      lastTs = 0;
      rafId = requestAnimationFrame(loop);
    } else if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
  });

  if (typeof ResizeObserver !== 'undefined') {
    const ro = new ResizeObserver(() => {
      resize();
      if (isPaused) drawFrame(0);
    });
    ro.observe(canvas);
  } else {
    window.addEventListener('resize', () => {
      resize();
      if (isPaused) drawFrame(0);
    }, { passive: true });
  }

  resize();
  updateToggleUI();
  drawFrame(0);
  if (!isPaused) {
    rafId = requestAnimationFrame(loop);
  }
}
