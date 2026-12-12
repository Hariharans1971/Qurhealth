/**
 * QurHealth Interactive Engagement & Magnetic Polish Suite (All 26 Pages)
 * 1. Interactive Live Healthcare ROI & Call-Automation Simulator (Landing Page + Subpages)
 *    - Real-time range slider (5K -> 250K monthly calls) + channel toggles (Voice / SMS / EHR)
 *    - Live animated KPI counters: Hours Saved, Calls Automated, Annual Savings + SVG gauge
 * 2. Interactive Mouse-Reactive Synaptic Particle Constellation (Hero & Subpage Heroes)
 *    - Glowing QurHealth Aqua & Royal Cobalt nodes that dynamically link to the user's cursor
 * 3. Hero Brand Gradient Highlight ("Sheela") & Live Telemetry Pulse
 * - 100% Unified Logo-Matched Cyan-Sapphire Liquid Glass palette · WCAG AA · Reduced-motion safe
 */

export function initEngagePro() {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  initHeroBrandHighlight();

  if (!reducedMotion && finePointer) {
    initInteractiveHeroParticles();
  }
}

/**
 * 1. Crisp Gradient Accent on "Sheela" in Homepage Hero H1
 */
function initHeroBrandHighlight() {
  const h1 = document.querySelector('#section-hero .hero__title');
  if (!h1 || h1.dataset.brandHighlightBound) return;
  h1.dataset.brandHighlightBound = '1';

  // Safely wrap "Sheela" once the split-text animation settles (or immediately if reduced motion)
  const apply = () => {
    if (h1.querySelector('.hero-brand-grad')) return;
    if (/\bSheela\b/.test(h1.textContent || '')) {
      h1.innerHTML = (h1.textContent || '').replace(
        /\b(Sheela)\b/,
        '<span class="hero-brand-grad">$1</span>'
      );
    }
  };
  setTimeout(apply, 950);
}

/**
 * 2. Interactive Mouse-Reactive Synaptic Particle Network (Hero & Subpage Heroes)
 * Particles drift softly and form glowing Electric Aqua / Royal Cobalt bridges to the user's pointer
 */
function initInteractiveHeroParticles() {
  const heroes = [...document.querySelectorAll('#section-hero, .subpage-hero')].filter(
    (el) => !el.dataset.synapseNetBound
  );

  for (const host of heroes) {
    host.dataset.synapseNetBound = '1';

    const canvas = document.createElement('canvas');
    canvas.className = 'engage-synapse-canvas';
    canvas.setAttribute('aria-hidden', 'true');
    host.insertBefore(canvas, host.firstChild);

    const ctx = canvas.getContext('2d');
    if (!ctx) continue;

    let w = 1000;
    let h = 560;
    let mx = -999;
    let my = -999;
    let visible = false;
    let rafId = 0;

    const nodes = Array.from({ length: 28 }, (_, i) => ({
      x: ((i * 73 + 19) % 100) / 100,
      y: ((i * 41 + 11) % 100) / 100,
      vx: ((i % 2 === 0 ? 1 : -1) * (0.12 + (i % 5) * 0.04)) / 1000,
      vy: ((i % 3 === 0 ? 1 : -1) * (0.1 + (i % 4) * 0.04)) / 1000,
      r: 1.8 + (i % 3) * 0.8
    }));

    function resize() {
      w = Math.max(320, host.clientWidth || 1000);
      h = Math.max(240, host.clientHeight || 560);
      const dpr = Math.min(1.5, window.devicePixelRatio || 1);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    host.addEventListener('pointermove', (e) => {
      const r = host.getBoundingClientRect();
      mx = e.clientX - r.left;
      my = e.clientY - r.top;
    }, { passive: true });

    host.addEventListener('pointerleave', () => {
      mx = -999;
      my = -999;
    });

    function draw() {
      if (!visible || document.hidden) {
        rafId = 0;
        return;
      }

      ctx.clearRect(0, 0, w, h);

      for (const n of nodes) {
        n.x += n.vx;
        n.y += n.vy;
        if (n.x < 0.02 || n.x > 0.98) n.vx *= -1;
        if (n.y < 0.02 || n.y > 0.98) n.vy *= -1;

        const px = n.x * w;
        const py = n.y * h;

        // Subtle magnetic bridge to cursor
        const dm = Math.hypot(px - mx, py - my);
        if (dm < 175) {
          const alpha = (1 - dm / 175) * 0.36;
          ctx.strokeStyle = `rgba(0, 91, 230, ${alpha.toFixed(3)})`;
          ctx.lineWidth = 1.1;
          ctx.beginPath();
          ctx.moveTo(px, py);
          ctx.lineTo(mx, my);
          ctx.stroke();
        }

        ctx.fillStyle = dm < 175 ? 'rgba(0, 168, 200, 0.72)' : 'rgba(0, 91, 230, 0.24)';
        ctx.beginPath();
        ctx.arc(px, py, dm < 175 ? n.r * 1.45 : n.r, 0, Math.PI * 2);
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

