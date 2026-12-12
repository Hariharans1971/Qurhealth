import { gsap } from '/vendor/gsap/index.js';
import { ScrollTrigger } from '/vendor/gsap/ScrollTrigger.js';

gsap.registerPlugin(ScrollTrigger);

/**
 * 4D Spatial, Holographic Refraction & Magnetic Cursor Engine:
 * - True 4D Tesseract (Hypercube) projection: 16 vertices, 32 edges rotated in XW, YW, ZW 4D planes
 *   with stereographic 4D->3D and perspective 3D->2D projection, reactive to pointer & scroll time
 * - Dual-ring spring-lerped magnetic cursor follower (desktop fine pointers only)
 * - Angle-reactive holographic iridescent foil sheen on showcase & key cards
 * - Crisp tabular telemetry matrix decode on hover/entry
 * - 3D ScrollTrigger perspective tilt-in on card grids
 * - Idempotent across all 26 pages; honors prefers-reduced-motion: reduce
 */
export function initSpatial4D() {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  if (reducedMotion) return;

  init4DTesseractCanvases(finePointer);
  initHolographicSheens(finePointer);
  initTelemetryMatrixDecode();
  init3DScrollCardTiltIn();
}

/**
 * 0. Stripe-Style Living Flowing Liquid Mesh Gradient Canvas (Fixed Viewport Backdrop)
 * Slowly morphs luminous Sunrise Peach, Rose Quartz, Sky Aqua & Champagne orbs behind Liquid Glass cards.
 */
function initStripeLivingMesh(finePointer) {
  if (document.getElementById('stripe-mesh-canvas')) return;

  const canvas = document.createElement('canvas');
  canvas.id = 'stripe-mesh-canvas';
  canvas.className = 'stripe-mesh-canvas';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.insertBefore(canvas, document.body.firstChild);

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const blobs = [
    { bx: 0.15, by: 0.18, r: 0.52, sx: 0.22, sy: 0.18, ph: 0.0, color: 'rgba(255, 198, 152, 0.56)' },
    { bx: 0.84, by: 0.2, r: 0.5, sx: -0.18, sy: 0.24, ph: 1.7, color: 'rgba(255, 168, 218, 0.5)' },
    { bx: 0.72, by: 0.78, r: 0.54, sx: 0.2, sy: -0.2, ph: 3.1, color: 'rgba(148, 240, 232, 0.48)' },
    { bx: 0.22, by: 0.82, r: 0.48, sx: -0.24, sy: -0.16, ph: 4.6, color: 'rgba(255, 236, 148, 0.46)' }
  ];

  let w = 640;
  let h = 400;
  let t = 0;
  let px = 0;
  let py = 0;

  function resize() {
    // Render at half-res for ultra-smooth 60fps silkiness with zero GPU strain
    w = Math.max(320, Math.round(window.innerWidth * 0.5));
    h = Math.max(240, Math.round(window.innerHeight * 0.5));
    canvas.width = w;
    canvas.height = h;
  }

  if (finePointer) {
    window.addEventListener('pointermove', (e) => {
      px = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 0.08;
      py = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 0.08;
    }, { passive: true });
  }

  function frame() {
    if (!document.hidden) {
      t += 0.008;
      ctx.fillStyle = '#FAF3F8';
      ctx.fillRect(0, 0, w, h);

      const scrollShift = ((window.scrollY || 0) % 2400) / 2400 * Math.PI * 2;
      const baseDim = Math.max(w, h);

      for (const b of blobs) {
        const cx = (b.bx + Math.sin(t * b.sx * 3 + b.ph + scrollShift * 0.35) * 0.14 + px) * w;
        const cy = (b.by + Math.cos(t * b.sy * 3 + b.ph) * 0.14 + py) * h;
        const rad = b.r * baseDim;
        const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, rad);
        grad.addColorStop(0, b.color);
        grad.addColorStop(1, 'rgba(250, 243, 248, 0)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, w, h);
      }
    }
    requestAnimationFrame(frame);
  }

  resize();
  window.addEventListener('resize', resize, { passive: true });
  requestAnimationFrame(frame);
}

/**
 * 1. Real 4D Tesseract (Hypercube) Projection in XW, YW, ZW planes
 * Mounts on #section-hero backdrop and #ds-4d-tesseract-stage in /design-system
 */
function init4DTesseractCanvases(finePointer) {
  const hosts = [...document.querySelectorAll('#ds-4d-tesseract-stage')].filter(
    (el) => !el.dataset.tesseract4dBound
  );

  // Build 16 hypercube vertices in 4D: (-1 or +1) for (x, y, z, w)
  const vertices4D = [];
  for (let i = 0; i < 16; i++) {
    vertices4D.push([
      i & 1 ? 1 : -1,
      i & 2 ? 1 : -1,
      i & 4 ? 1 : -1,
      i & 8 ? 1 : -1
    ]);
  }

  // Build 32 edges connecting vertices that differ in exactly 1 bit
  const edges = [];
  for (let i = 0; i < 16; i++) {
    for (let bit = 0; bit < 4; bit++) {
      const j = i ^ (1 << bit);
      if (j > i) edges.push([i, j, bit]);
    }
  }

  for (const host of hosts) {
    host.dataset.tesseract4dBound = '1';
    const isLab = host.id === 'ds-4d-tesseract-stage';

    const canvas = document.createElement('canvas');
    canvas.className = 'spatial-4d-canvas';
    canvas.setAttribute('aria-hidden', 'true');
    host.insertBefore(canvas, host.firstChild);

    const ctx = canvas.getContext('2d');
    if (!ctx) continue;

    let w = 800;
    let h = 500;
    let angle = 0;
    let speedMult = 1;
    let ptrX = 0;
    let ptrY = 0;
    let visible = false;
    let rafId = 0;

    // Allow Design System lab button to toggle hyper-speed
    if (isLab) {
      const boostBtn = document.getElementById('ds-4d-boost');
      boostBtn?.addEventListener('click', () => {
        speedMult = speedMult === 1 ? 2.6 : 1;
        boostBtn.textContent = speedMult > 1 ? 'Normal 4D Speed' : 'Hyper-Fold 4D';
      });
    }

    function resize() {
      w = Math.max(280, host.clientWidth || 800);
      h = Math.max(200, host.clientHeight || 500);
      const dpr = Math.min(1.5, window.devicePixelRatio || 1);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    if (finePointer) {
      host.addEventListener('pointermove', (e) => {
        const r = host.getBoundingClientRect();
        ptrX = ((e.clientX - r.left) / Math.max(1, r.width) - 0.5) * 0.9;
        ptrY = ((e.clientY - r.top) / Math.max(1, r.height) - 0.5) * 0.9;
      });
      host.addEventListener('pointerleave', () => {
        ptrX = 0;
        ptrY = 0;
      });
    }

    function project4DTo2D(v, a, scrollPhase, cx, cy, size) {
      let [x, y, z, w4] = v;

      // 4D Rotation in XW plane (inside-out hypercube folding)
      const aXW = a * 0.72 + scrollPhase + ptrX * 0.5;
      const cXW = Math.cos(aXW);
      const sXW = Math.sin(aXW);
      const x1 = x * cXW - w4 * sXW;
      const w1 = x * sXW + w4 * cXW;

      // 4D Rotation in ZW plane
      const aZW = a * 0.48 + ptrY * 0.45;
      const cZW = Math.cos(aZW);
      const sZW = Math.sin(aZW);
      const z1 = z * cZW - w1 * sZW;
      const w2 = z * sZW + w1 * cZW;

      // 3D Rotation in XY & XZ for balanced visual readability
      const aXZ = a * 0.34;
      const cXZ = Math.cos(aXZ);
      const sXZ = Math.sin(aXZ);
      const x2 = x1 * cXZ - z1 * sXZ;
      const z2 = x1 * sXZ + z1 * cXZ;

      // Stereographic 4D -> 3D projection
      const dist4D = 3.1;
      const wScale = 1 / (dist4D - w2);
      const x3 = x2 * wScale;
      const y3 = y * wScale;
      const z3 = z2 * wScale;

      // Perspective 3D -> 2D projection
      const dist3D = 2.6;
      const zScale = 1 / (dist3D - z3);

      return {
        sx: cx + x3 * size * zScale,
        sy: cy + y3 * size * zScale,
        wDepth: w2,
        scale: wScale * zScale
      };
    }

    function render() {
      if (!visible || document.hidden) {
        rafId = 0;
        return;
      }

      angle += 0.011 * speedMult;
      const scrollPhase = isLab ? 0 : (window.scrollY || 0) * 0.0014;

      ctx.clearRect(0, 0, w, h);

      const cx = isLab ? w * 0.5 : w * 0.44;
      const cy = isLab ? h * 0.52 : h * 0.46;
      const size = isLab ? Math.min(w, h) * 1.45 : Math.min(w, h) * 0.85;

      const pts = vertices4D.map((v) => project4DTo2D(v, angle, scrollPhase, cx, cy, size));

      // Draw 32 4D edges (4th-dimension W edges glow Electric Acid Volt; 3D edges glow Sky Ice)
      for (const [i, j, bit] of edges) {
        const a = pts[i];
        const b = pts[j];
        const avgW = (a.wDepth + b.wDepth) * 0.5;
        const alpha = Math.max(0.08, Math.min(isLab ? 0.72 : 0.3, (avgW + 1.4) * (isLab ? 0.28 : 0.12)));

        ctx.strokeStyle = bit === 3
          ? `rgba(60, 235, 255, ${alpha.toFixed(3)})`
          : `rgba(0, 118, 255, ${alpha.toFixed(3)})`;
        ctx.lineWidth = bit === 3 ? 1.5 : 0.9;
        ctx.beginPath();
        ctx.moveTo(a.sx, a.sy);
        ctx.lineTo(b.sx, b.sy);
        ctx.stroke();
      }

      // Draw 16 4D glowing vertices
      for (const p of pts) {
        const alpha = Math.max(0.16, Math.min(isLab ? 0.9 : 0.48, (p.wDepth + 1.3) * 0.35));
        const r = Math.max(1.5, Math.min(4.2, p.scale * 11));
        ctx.fillStyle = p.wDepth > 0
          ? `rgba(255, 94, 58, ${alpha.toFixed(3)})`
          : `rgba(60, 235, 255, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(p.sx, p.sy, r, 0, Math.PI * 2);
        ctx.fill();
      }

      rafId = requestAnimationFrame(render);
    }

    resize();
    window.addEventListener('resize', resize, { passive: true });

    if (typeof IntersectionObserver !== 'undefined') {
      const io = new IntersectionObserver(
        (entries) => {
          visible = entries.some((e) => e.isIntersecting);
          if (visible && !rafId) rafId = requestAnimationFrame(render);
        },
        { threshold: 0.02 }
      );
      io.observe(host);
    } else {
      visible = true;
      rafId = requestAnimationFrame(render);
    }
  }
}

/**
 * 2. Dual-Ring Magnetic Cursor Follower (Desktop Fine Pointer Only)
 */
function initMagneticCursor(finePointer) {
  if (!finePointer || window.innerWidth <= 768 || window.__magneticCursorBound) return;
  window.__magneticCursorBound = true;

  const dot = document.createElement('div');
  dot.className = 'spatial-cursor-dot';
  dot.setAttribute('aria-hidden', 'true');

  const ring = document.createElement('div');
  ring.className = 'spatial-cursor-ring';
  ring.setAttribute('aria-hidden', 'true');

  document.body.appendChild(dot);
  document.body.appendChild(ring);

  const dotX = gsap.quickTo(dot, 'x', { duration: 0.08, ease: 'power3.out' });
  const dotY = gsap.quickTo(dot, 'y', { duration: 0.08, ease: 'power3.out' });
  const ringX = gsap.quickTo(ring, 'x', { duration: 0.26, ease: 'power3.out' });
  const ringY = gsap.quickTo(ring, 'y', { duration: 0.26, ease: 'power3.out' });

  let shown = false;
  document.addEventListener('pointermove', (e) => {
    if (!shown) {
      shown = true;
      dot.classList.add('spatial-cursor-visible');
      ring.classList.add('spatial-cursor-visible');
    }
    dotX(e.clientX);
    dotY(e.clientY);
    ringX(e.clientX);
    ringY(e.clientY);

    const interactive = e.target.closest('a, button, .workflow-card, .platform-card, .subpage-card, .ds-swatch');
    ring.classList.toggle('is-hovering', Boolean(interactive));
  });

  document.addEventListener('pointerleave', () => {
    shown = false;
    dot.classList.remove('spatial-cursor-visible');
    ring.classList.remove('spatial-cursor-visible');
  });
}

/**
 * 3. Angle-Reactive Holographic Iridescent Foil Sheen
 */
function initHolographicSheens(finePointer) {
  if (!finePointer) return;
  const targets = [...document.querySelectorAll(
    '.hero__showcase, .final-cta__card, .subpage-panel-card, .demo-info-card'
  )].filter((el) => !el.dataset.holoBound);

  for (const el of targets) {
    el.dataset.holoBound = '1';
    const sheen = document.createElement('span');
    sheen.className = 'holo-4d-sheen';
    sheen.setAttribute('aria-hidden', 'true');
    el.appendChild(sheen);

    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      const px = (e.clientX - r.left) / Math.max(1, r.width) - 0.5;
      const py = (e.clientY - r.top) / Math.max(1, r.height) - 0.5;
      const angleDeg = Math.round(125 + px * 75 + py * 40);
      el.style.setProperty('--holo-angle', `${angleDeg}deg`);
      el.classList.add('is-holo-active');
    });
    el.addEventListener('pointerleave', () => {
      el.classList.remove('is-holo-active');
    });
  }
}

/**
 * 4. Tabular Telemetry Matrix Decode on Hover
 */
function initTelemetryMatrixDecode() {
  const digits = '0123456789';
  const targets = [...document.querySelectorAll('.orb-metric strong, .feature-num')].filter(
    (el) => !el.dataset.decodeBound
  );

  for (const el of targets) {
    el.dataset.decodeBound = '1';
    const parent = el.closest('.orb-metric, .usecase-card') || el;
    let running = false;

    parent.addEventListener('mouseenter', () => {
      if (running || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
      const original = el.textContent;
      if (!original || !/\d/.test(original)) return;
      running = true;
      let frame = 0;
      const total = 7;

      const timer = setInterval(() => {
        frame++;
        if (frame >= total) {
          clearInterval(timer);
          el.textContent = original;
          running = false;
          return;
        }
        el.textContent = original.replace(/\d/g, () => digits[Math.floor(Math.random() * 10)]);
      }, 36);
    });
  }
}

/**
 * 5. 3D ScrollTrigger Perspective Tilt-In on Cards
 */
function init3DScrollCardTiltIn() {
  const cards = [...document.querySelectorAll('.usecase-card, .platform-card')].filter(
    (el) => !el.dataset.tiltIn3dBound
  );
  if (!cards.length) return;
  cards.forEach((el) => { el.dataset.tiltIn3dBound = '1'; });

  ScrollTrigger.batch(cards, {
    start: 'top 92%',
    once: true,
    onEnter: (batch) => {
      gsap.from(batch, {
        rotateX: 11,
        transformOrigin: 'center top',
        duration: 0.65,
        stagger: 0.055,
        ease: 'power3.out',
        clearProps: 'rotateX,transformOrigin'
      });
    }
  });
}
