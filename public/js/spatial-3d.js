import { gsap } from '/vendor/gsap/index.js';
import { ScrollTrigger } from '/vendor/gsap/ScrollTrigger.js';

gsap.registerPlugin(ScrollTrigger);

/**
 * Spatial 3D, Framer Spring Physics & Figma Collaborative Motion Engine:
 * - Interactive 3D Fibonacci Neural Constellation Sphere (real 3D perspective projection)
 * - Figma-style multiplayer collaborative cursors & 4-corner selection handles
 * - Framer-style 3D scroll-unfold perspective stage & Lenis scroll-velocity marquee physics
 * - Layered preserve-3d specular glass glare & spring tilt across cards and hero showcase
 * - Infinite 3D wireframe orbital accent rings
 * - 100% idempotent across homepage + all 24 subpages; honors prefers-reduced-motion
 */
export function initSpatial3D() {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  if (reducedMotion) return;

  init3DNeuralMeshes(finePointer);
  initFigmaCursors();
  initFigmaSelectionHandles();
  initInfinite3DRings();
  init3DGlareAndTilt(finePointer);
  initFramer3DScrollUnfold();
  initVelocityMarquees();
}

/**
 * 1. Real 3D-Projected Rotating Fibonacci Neural Constellation Sphere
 */
function init3DNeuralMeshes(finePointer) {
  const hosts = [...document.querySelectorAll('#section-platform, .subpage-hero')].filter(
    (el) => !el.dataset.mesh3dBound
  );

  for (const host of hosts) {
    host.dataset.mesh3dBound = '1';
    const isDark = host.id === 'section-platform';

    const canvas = document.createElement('canvas');
    canvas.className = 'spatial-3d-canvas';
    canvas.setAttribute('aria-hidden', 'true');
    host.insertBefore(canvas, host.firstChild);

    const ctx = canvas.getContext('2d');
    if (!ctx) continue;

    // Generate 38 evenly distributed 3D points on a Fibonacci sphere
    const N = 38;
    const points = [];
    const goldenAngle = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < N; i++) {
      const y = 1 - (i / (N - 1)) * 2;
      const r = Math.sqrt(Math.max(0, 1 - y * y));
      const theta = goldenAngle * i;
      points.push({
        x: Math.cos(theta) * r,
        y,
        z: Math.sin(theta) * r,
        accent: i % 3 === 0
      });
    }

    let w = 800;
    let h = 500;
    let rotY = 0;
    let rotX = 0.25;
    let targetRotX = 0.25;
    let targetRotYBoost = 0;
    let visible = false;
    let rafId = 0;

    function resize() {
      w = Math.max(320, host.clientWidth || 800);
      h = Math.max(240, host.clientHeight || 500);
      const dpr = Math.min(1.5, window.devicePixelRatio || 1);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    if (finePointer) {
      host.addEventListener('pointermove', (e) => {
        const r = host.getBoundingClientRect();
        const nx = (e.clientX - r.left) / Math.max(1, r.width) - 0.5;
        const ny = (e.clientY - r.top) / Math.max(1, r.height) - 0.5;
        targetRotX = 0.25 + ny * 0.55;
        targetRotYBoost = nx * 0.012;
      });
      host.addEventListener('pointerleave', () => {
        targetRotX = 0.25;
        targetRotYBoost = 0;
      });
    }

    function draw() {
      if (!visible || document.hidden) {
        rafId = 0;
        return;
      }
      rotY += 0.0045 + targetRotYBoost;
      rotX += (targetRotX - rotX) * 0.05;

      ctx.clearRect(0, 0, w, h);

      const cx = isDark ? w * 0.84 : w * 0.86;
      const cy = isDark ? h * 0.22 : h * 0.52;
      const radius = isDark ? Math.min(w, h) * 0.28 : Math.min(w, h) * 0.34;
      const focal = radius * 3.2;

      const cosY = Math.cos(rotY);
      const sinY = Math.sin(rotY);
      const cosX = Math.cos(rotX);
      const sinX = Math.sin(rotX);

      const projected = points.map((p) => {
        const x1 = p.x * cosY - p.z * sinY;
        const z1 = p.x * sinY + p.z * cosY;
        const y2 = p.y * cosX - z1 * sinX;
        const z2 = p.y * sinX + z1 * cosX;
        const scale = focal / (focal + z2 * radius);
        return {
          sx: cx + x1 * radius * scale,
          sy: cy + y2 * radius * scale,
          z: z2,
          scale,
          accent: p.accent
        };
      });

      // Draw connecting 3D geodesic lattice lines
      const maxDist = radius * 0.62;
      for (let i = 0; i < projected.length; i++) {
        for (let j = i + 1; j < projected.length; j++) {
          const a = projected[i];
          const b = projected[j];
          const dx = a.sx - b.sx;
          const dy = a.sy - b.sy;
          const d = Math.hypot(dx, dy);
          if (d < maxDist) {
            const depthAlpha = Math.max(0.04, ((a.z + b.z) * 0.5 + 1.2) * 0.12);
            const alpha = depthAlpha * (1 - d / maxDist);
            ctx.strokeStyle = isDark
              ? `rgba(34, 229, 255, ${(alpha * 1.35).toFixed(3)})`
              : `rgba(0, 122, 153, ${(alpha * 1.15).toFixed(3)})`;
            ctx.lineWidth = 0.85;
            ctx.beginPath();
            ctx.moveTo(a.sx, a.sy);
            ctx.lineTo(b.sx, b.sy);
            ctx.stroke();
          }
        }
      }

      // Draw depth-sorted glowing nodes
      projected.sort((a, b) => a.z - b.z);
      for (const p of projected) {
        const alpha = Math.max(0.18, Math.min(0.88, (p.z + 1.15) * 0.42));
        const r = Math.max(1.4, 2.7 * p.scale);
        ctx.fillStyle = p.accent
          ? (isDark ? `rgba(125, 211, 252, ${alpha.toFixed(3)})` : `rgba(0, 91, 230, ${alpha.toFixed(3)})`)
          : (isDark ? `rgba(34, 229, 255, ${alpha.toFixed(3)})` : `rgba(0, 168, 200, ${alpha.toFixed(3)})`);
        ctx.beginPath();
        ctx.arc(p.sx, p.sy, r, 0, Math.PI * 2);
        ctx.fill();
      }

      rafId = requestAnimationFrame(draw);
    }

    resize();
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
 * 2. Figma-Style Collaborative Multiplayer Cursors
 */
function initFigmaCursors() {
  if (window.innerWidth <= 768) return;

  const configs = [
    {
      sel: '#section-workflows',
      cursors: [
        { label: 'Care Manager', cls: 'figma-cursor--coral', x: [6, 22, 14], y: [14, 26, 18], dur: 9.5 },
        { label: 'EHR Sync', cls: 'figma-cursor--cobalt', x: [82, 70, 86], y: [16, 28, 20], dur: 11 }
      ]
    },
    {
      sel: '#section-platform',
      cursors: [
        { label: 'SOP Guardrail', cls: 'figma-cursor--mint', x: [78, 66, 84], y: [10, 18, 12], dur: 10.5 }
      ]
    }
  ];

  const arrowSvg =
    '<svg class="figma-cursor__arrow" viewBox="0 0 18 18" fill="none" aria-hidden="true"><path d="M2.5 2L7.5 16L10.2 10.2L16 7.5L2.5 2Z" fill="currentColor" stroke="#fff" stroke-width="1.4" stroke-linejoin="round"/></svg>';

  for (const cfg of configs) {
    const section = document.querySelector(cfg.sel);
    if (!section || section.dataset.figmaCursorsBound) continue;
    section.dataset.figmaCursorsBound = '1';

    const layer = document.createElement('div');
    layer.className = 'figma-cursors-layer';
    layer.setAttribute('aria-hidden', 'true');

    for (const c of cfg.cursors) {
      const el = document.createElement('div');
      el.className = `figma-cursor ${c.cls}`;
      el.style.color =
        c.cls === 'figma-cursor--cobalt'
          ? 'var(--color-cobalt)'
          : c.cls === 'figma-cursor--mint'
            ? 'var(--color-mint)'
            : 'var(--color-brand)';
      el.innerHTML = `${arrowSvg}<span class="figma-cursor__tag">${c.label}</span>`;
      layer.appendChild(el);

      const tl = gsap.timeline({ repeat: -1, yoyo: true });
      tl.set(el, { left: `${c.x[0]}%`, top: `${c.y[0]}%` })
        .to(el, { left: `${c.x[1]}%`, top: `${c.y[1]}%`, duration: c.dur * 0.5, ease: 'sine.inOut' })
        .to(el, { left: `${c.x[2]}%`, top: `${c.y[2]}%`, duration: c.dur * 0.5, ease: 'sine.inOut' });
    }

    section.insertBefore(layer, section.firstChild);
  }
}

/**
 * 3. Figma 4-Corner Selection Handles on Workflow Cards
 */
function initFigmaSelectionHandles() {
  const cards = [...document.querySelectorAll('.workflow-card')].filter(
    (c) => !c.dataset.figmaHandlesBound
  );
  for (const card of cards) {
    card.dataset.figmaHandlesBound = '1';
    for (const pos of ['tl', 'tr', 'bl', 'br']) {
      const h = document.createElement('span');
      h.className = `figma-handle figma-handle--${pos}`;
      h.setAttribute('aria-hidden', 'true');
      card.appendChild(h);
    }
  }
}

/**
 * 4. Infinite 3D Rotating Wireframe Accent Rings
 */
function initInfinite3DRings() {
  if (window.innerWidth <= 768) return;
  const targets = [
    { sel: '#section-workflows', cls: 'spatial-3d-ring--right' },
    { sel: '#section-cta', cls: 'spatial-3d-ring--left' }
  ];
  for (const t of targets) {
    const sec = document.querySelector(t.sel);
    if (!sec || sec.dataset.ring3dBound) continue;
    sec.dataset.ring3dBound = '1';
    const ring = document.createElement('div');
    ring.className = `spatial-3d-ring ${t.cls}`;
    ring.setAttribute('aria-hidden', 'true');
    sec.insertBefore(ring, sec.firstChild);
  }
}

/**
 * 5. Dynamic 3D Specular Glass Glare & Hero Showcase Spring Tilt
 */
function init3DGlareAndTilt(finePointer) {
  if (!finePointer) return;

  const glareCards = [...document.querySelectorAll(
    '.why__feature, .workflow-card, .platform-card, .usecase-card, .subpage-card'
  )].filter((el) => !el.dataset.glareBound);

  for (const card of glareCards) {
    card.dataset.glareBound = '1';
    const glare = document.createElement('span');
    glare.className = 'spatial-glare';
    glare.setAttribute('aria-hidden', 'true');
    card.appendChild(glare);

    card.addEventListener('pointermove', (e) => {
      const r = card.getBoundingClientRect();
      card.style.setProperty('--glare-x', `${Math.round(e.clientX - r.left)}px`);
      card.style.setProperty('--glare-y', `${Math.round(e.clientY - r.top)}px`);
      card.classList.add('is-3d-hovered');
    });
    card.addEventListener('pointerleave', () => {
      card.classList.remove('is-3d-hovered');
    });
  }

  // Subtle Framer-style 3D perspective spring tilt on Hero Showcase & Final CTA Card
  const heroCards = [...document.querySelectorAll('.hero__showcase, .final-cta__card')].filter(
    (el) => !el.dataset.heroTiltBound
  );
  for (const el of heroCards) {
    el.dataset.heroTiltBound = '1';
    el.style.transformPerspective = '1100px';
    const rotX = gsap.quickTo(el, 'rotationX', { duration: 0.45, ease: 'power3.out' });
    const rotY = gsap.quickTo(el, 'rotationY', { duration: 0.45, ease: 'power3.out' });

    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      const px = (e.clientX - r.left) / Math.max(1, r.width) - 0.5;
      const py = (e.clientY - r.top) / Math.max(1, r.height) - 0.5;
      rotY(px * 3.2);
      rotX(-py * 3.2);
    });
    el.addEventListener('pointerleave', () => {
      rotX(0);
      rotY(0);
    });
  }
}

/**
 * 6. Framer-Style 3D Perspective Unfold on Cinema Video Stage
 */
function initFramer3DScrollUnfold() {
  const stage = document.getElementById('cinema-stage');
  if (!stage || stage.dataset.unfold3dBound || window.innerWidth <= 768) return;
  stage.dataset.unfold3dBound = '1';

  gsap.fromTo(
    stage,
    { rotateX: 7, transformOrigin: 'center bottom' },
    {
      rotateX: 0,
      ease: 'none',
      scrollTrigger: {
        trigger: '#section-product-video',
        start: 'top 92%',
        end: 'top 30%',
        scrub: 0.9
      }
    }
  );
}

/**
 * 7. Framer-Style Scroll-Velocity Kinetic Skew on Infinite Marquees
 */
function initVelocityMarquees() {
  if (window.__velocityMarqueeBound) return;
  const lenis = window.__lenis;
  if (!lenis) return;

  const tracks = [...document.querySelectorAll('.marquee-track')];
  if (!tracks.length) return;
  window.__velocityMarqueeBound = true;

  let resetTimer = 0;
  lenis.on('scroll', ({ velocity }) => {
    const skew = Math.max(-3.5, Math.min(3.5, (velocity || 0) * 0.14));
    for (const track of tracks) {
      gsap.to(track, { skewX: skew, duration: 0.25, ease: 'power2.out', overwrite: 'auto' });
    }
    clearTimeout(resetTimer);
    resetTimer = setTimeout(() => {
      for (const track of tracks) {
        gsap.to(track, { skewX: 0, duration: 0.55, ease: 'elastic.out(1, 0.55)', overwrite: 'auto' });
      }
    }, 110);
  });
}
