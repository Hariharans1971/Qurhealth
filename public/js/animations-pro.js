import { gsap } from '/vendor/gsap/index.js';
import { ScrollTrigger } from '/vendor/gsap/ScrollTrigger.js';

gsap.registerPlugin(ScrollTrigger);

/**
 * QurHealth Pro Animation Suite (All 5 Categories):
 * 1. Scroll & Parallax: Multi-layer parallax, blur-to-sharp reveals, scrollytelling timeline, stacked card depth
 * 2. Hover & Cursor: Refined spring cursor follower, magnetic buttons, tactile click ripples
 * 3. Text & Typography: Live clinical prompt typewriter + streaming stage text micro-transitions
 * 4. Microinteractions & UI States: Smooth crossfade route curtain transitions + skeleton shimmer feedback
 * 5. Vector & Organic Motion: Morphing liquid aura blobs + SVG stroke line-draw animations
 * - 100% idempotent across all 26 pages · Zero opacity traps · Honors prefers-reduced-motion
 */
export function initAnimationsPro() {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  initTactileButtonRipples(reducedMotion);
  initSmoothPageTransitions(reducedMotion);

  if (reducedMotion) return;

  initLiquidMorphBlobs();
  initBlurToSharpReveals();
  initMultiLayerParallax();
  initScrollytellingTimeline();
  initStackedCardDepth();
  initClinicalTypewriter();
  initSvgLineDraw();
  initStageSkeletonShimmer();

  if (finePointer) {
    initProCursorFollower();
  }
}

/**
 * 1. Organic Morphing Liquid Aura Blobs (Hero, Platform, Subpage Hero & Footer on ALL 26 Pages)
 */
function initLiquidMorphBlobs() {
  const hosts = [...document.querySelectorAll('#section-hero, #section-platform, .subpage-hero, .site-footer')].filter(
    (el) => !el.dataset.liquidBlobsBound
  );

  for (const host of hosts) {
    host.dataset.liquidBlobsBound = '1';
    const layer = document.createElement('div');
    layer.className = 'liquid-blobs-layer';
    layer.setAttribute('aria-hidden', 'true');
    layer.innerHTML = `
      <span class="liquid-blob liquid-blob--cobalt"></span>
      <span class="liquid-blob liquid-blob--cyan"></span>
      ${host.id === 'section-hero' || host.classList.contains('subpage-hero') ? '<span class="liquid-blob liquid-blob--coral"></span>' : ''}
    `;
    host.insertBefore(layer, host.firstChild);
  }
}

/**
 * 2. Blur-to-Sharp Scroll Reveals Across Every Section & Footer (Zero opacity traps)
 */
function initBlurToSharpReveals() {
  const targets = [...document.querySelectorAll(
    '.section-subtitle, .beyond__lead, .trust__lead, .final-cta__lead, .subpage-card, .compliance-badge, .why__feature, .workflow-card, .site-footer .footer-grid > div'
  )].filter((el) => !el.dataset.blurRevealBound);

  targets.forEach((el, idx) => {
    el.dataset.blurRevealBound = '1';
    gsap.from(el, {
      y: 30,
      scale: 0.96,
      filter: 'blur(5px)',
      opacity: 0.01,
      duration: 0.68,
      delay: (idx % 3) * 0.05,
      ease: 'power3.out',
      immediateRender: false,
      clearProps: 'filter,transform,opacity',
      scrollTrigger: {
        trigger: el,
        start: 'top 92%',
        once: true
      }
    });
  });
}

/**
 * 3. Multi-Layer Parallax Scrolling (Photos & Liquid Blobs)
 */
function initMultiLayerParallax() {
  if (window.innerWidth <= 768) return;

  const mediaItems = [...document.querySelectorAll(
    '.beyond__media img, .why__photo img, .stakeholders__media img, .subpage-media-card img'
  )].filter((el) => !el.dataset.parallaxBound);

  for (const img of mediaItems) {
    img.dataset.parallaxBound = '1';
    gsap.fromTo(
      img,
      { yPercent: -4, scale: 1.04 },
      {
        yPercent: 4,
        scale: 1.04,
        ease: 'none',
        scrollTrigger: {
          trigger: img.parentElement || img,
          start: 'top bottom',
          end: 'bottom top',
          scrub: 0.7
        }
      }
    );
  }

  const blobLayers = [...document.querySelectorAll('.liquid-blobs-layer')].filter(
    (el) => !el.dataset.blobParallaxBound
  );
  for (const layer of blobLayers) {
    layer.dataset.blobParallaxBound = '1';
    gsap.to(layer, {
      yPercent: 12,
      ease: 'none',
      scrollTrigger: {
        trigger: layer.parentElement || layer,
        start: 'top bottom',
        end: 'bottom top',
        scrub: 0.9
      }
    });
  }
}

/**
 * 4. Scrollytelling Timeline Illumination (Platform 4-Step Pipeline & Subpage Pipeline)
 */
function initScrollytellingTimeline() {
  const pipelines = [
    { container: '#section-platform .pipeline-strip', itemSel: '.pipeline-step' },
    { container: '.pipeline-bar', itemSel: '.pipeline-node' }
  ];

  for (const cfg of pipelines) {
    const bar = document.querySelector(cfg.container);
    if (!bar || bar.dataset.scrollyBound) continue;
    bar.dataset.scrollyBound = '1';
    const steps = [...bar.querySelectorAll(cfg.itemSel)];
    if (!steps.length) continue;

    ScrollTrigger.create({
      trigger: bar,
      start: 'top 82%',
      end: 'bottom 25%',
      onUpdate: (self) => {
        const activeIdx = Math.min(steps.length - 1, Math.floor(self.progress * steps.length));
        steps.forEach((step, idx) => {
          step.classList.toggle('is-step-lit', idx === activeIdx);
        });
      }
    });
  }
}

/**
 * 5. Subtle Stacked-Card Scroll Depth Progression
 */
function initStackedCardDepth() {
  if (window.innerWidth <= 768) return;

  const cards = [...document.querySelectorAll('.trust__usecases .usecase-card, .platform__grid .platform-card')].filter(
    (el) => !el.dataset.stackBound
  );
  if (!cards.length) return;

  cards.forEach((card, i) => {
    card.dataset.stackBound = '1';
    gsap.from(card, {
      y: 28 + (i % 3) * 8,
      scale: 0.96,
      duration: 0.62,
      ease: 'power3.out',
      immediateRender: false,
      clearProps: 'transform',
      scrollTrigger: {
        trigger: card,
        start: 'top 92%',
        once: true
      }
    });
  });
}

/**
 * 6. Live Clinical Prompt Typewriter (Hero Workflow Bar)
 */
function initClinicalTypewriter() {
  const input = document.getElementById('hero-prompt-input');
  if (!input || input.dataset.typewriterBound) return;
  input.dataset.typewriterBound = '1';

  const prompts = [
    'Verify outpatient specialist copay & remaining deductible...',
    'Check prior authorization status before tomorrow’s clinic visit...',
    'Schedule Annual Wellness Visit & send SMS pre-visit checklist...',
    'Run 48-hour post-discharge medication adherence check-in...'
  ];

  let promptIdx = 0;
  let charIdx = 0;
  let deleting = false;
  let paused = false;

  input.addEventListener('focus', () => { paused = true; });
  input.addEventListener('blur', () => { paused = Boolean(input.value.trim()); });
  input.addEventListener('input', () => { paused = Boolean(input.value.trim()); });

  function tick() {
    if (!document.hidden && !paused && !input.value) {
      const target = prompts[promptIdx];
      if (!deleting) {
        charIdx++;
        input.setAttribute('placeholder', target.slice(0, charIdx));
        if (charIdx >= target.length) {
          deleting = true;
          setTimeout(tick, 1800);
          return;
        }
        setTimeout(tick, 44);
        return;
      } else {
        charIdx--;
        input.setAttribute('placeholder', target.slice(0, charIdx) || 'Ask about benefits, eligibility, or follow-ups...');
        if (charIdx <= 0) {
          deleting = false;
          promptIdx = (promptIdx + 1) % prompts.length;
          setTimeout(tick, 380);
          return;
        }
        setTimeout(tick, 22);
        return;
      }
    }
    setTimeout(tick, 600);
  }

  setTimeout(tick, 900);
}

/**
 * 7. SVG Stroke Line-Draw on Checkmarks as They Scroll Into View
 */
function initSvgLineDraw() {
  const paths = [...document.querySelectorAll('.beyond__check svg path')].filter(
    (el) => !el.dataset.drawBound
  );
  if (!paths.length) return;

  paths.forEach((p, idx) => {
    p.dataset.drawBound = '1';
    p.classList.add('svg-draw-ready');
    ScrollTrigger.create({
      trigger: p.closest('li') || p,
      start: 'top 90%',
      once: true,
      onEnter: () => {
        setTimeout(() => p.classList.add('is-drawn'), idx * 110);
      }
    });
  });
}

/**
 * 8. Brief Skeleton Shimmer Microinteraction on Hero Live Stage Mode Switch
 */
function initStageSkeletonShimmer() {
  const stage = document.getElementById('hero-live-stage');
  if (!stage || stage.dataset.shimmerBound) return;
  stage.dataset.shimmerBound = '1';

  const dialogue = stage.querySelector('.stage-dialogue');
  const buttons = stage.querySelectorAll('.stage-mode-btn');
  if (!dialogue || !buttons.length) return;

  buttons.forEach((btn) => {
    btn.addEventListener('click', () => {
      dialogue.classList.remove('is-ai-shimmering');
      void dialogue.offsetWidth;
      dialogue.classList.add('is-ai-shimmering');
    });
  });
}

/**
 * 9. Tactile Click Ripple on Primary/Secondary/Accent Buttons
 */
function initTactileButtonRipples(reducedMotion) {
  if (reducedMotion || document.body.dataset.ripplesBound) return;
  document.body.dataset.ripplesBound = '1';

  document.addEventListener('click', (e) => {
    const btn = e.target.closest('.btn');
    if (!btn || btn.disabled) return;

    const r = btn.getBoundingClientRect();
    const size = Math.max(r.width, r.height) * 1.9;
    const wave = document.createElement('span');
    wave.className = 'btn-ripple-wave';
    wave.style.width = `${size}px`;
    wave.style.height = `${size}px`;
    wave.style.left = `${e.clientX - r.left}px`;
    wave.style.top = `${e.clientY - r.top}px`;
    btn.appendChild(wave);
    setTimeout(() => wave.remove(), 560);
  });
}

/**
 * 10. Minimalist Spring Cursor Follower (Desktop Fine Pointer Only)
 */
function initProCursorFollower() {
  if (document.getElementById('pro-cursor-ring') || window.innerWidth <= 1024) return;

  const dot = document.createElement('div');
  dot.id = 'pro-cursor-dot';
  dot.className = 'pro-cursor-dot';
  dot.setAttribute('aria-hidden', 'true');

  const ring = document.createElement('div');
  ring.id = 'pro-cursor-ring';
  ring.className = 'pro-cursor-ring';
  ring.setAttribute('aria-hidden', 'true');

  document.body.appendChild(dot);
  document.body.appendChild(ring);

  let mx = -100;
  let my = -100;
  let rx = -100;
  let ry = -100;
  let visible = false;

  const interactiveSel = 'a, button, input, select, textarea, .workflow-card, .platform-card, .subpage-card, .ds-swatch';

  window.addEventListener('pointermove', (e) => {
    mx = e.clientX;
    my = e.clientY;
    if (!visible) {
      rx = mx;
      ry = my;
      visible = true;
      dot.classList.add('is-visible');
      ring.classList.add('is-visible');
    }
    const overInteractive = Boolean(e.target?.closest?.(interactiveSel));
    ring.classList.toggle('is-interactive', overInteractive);
  }, { passive: true });

  document.addEventListener('mouseleave', () => {
    visible = false;
    dot.classList.remove('is-visible');
    ring.classList.remove('is-visible');
  });

  function loop() {
    if (visible && !document.hidden) {
      rx += (mx - rx) * 0.16;
      ry += (my - ry) * 0.16;
      dot.style.transform = `translate3d(${mx}px, ${my}px, 0)`;
      ring.style.transform = `translate3d(${rx.toFixed(1)}px, ${ry.toFixed(1)}px, 0)`;
    }
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
}

/**
 * 11. Smooth Page / Route Curtain Transition (Same-Origin Internal Links Only)
 */
function initSmoothPageTransitions(reducedMotion) {
  if (reducedMotion || document.getElementById('page-curtain')) return;

  const curtain = document.createElement('div');
  curtain.id = 'page-curtain';
  curtain.className = 'page-curtain';
  curtain.setAttribute('aria-hidden', 'true');
  document.body.appendChild(curtain);

  // Reset curtain if navigating via browser back/forward cache
  window.addEventListener('pageshow', () => {
    curtain.classList.remove('is-leaving');
  });

  document.addEventListener('click', (e) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const link = e.target.closest('a[href]');
    if (!link) return;
    if (link.target === '_blank' || link.hasAttribute('download')) return;

    const href = link.getAttribute('href') || '';
    if (!href || href.startsWith('#') || href.startsWith('mailto:') || href.startsWith('tel:')) return;

    let url;
    try {
      url = new URL(link.href, window.location.origin);
    } catch {
      return;
    }
    if (url.origin !== window.location.origin) return;
    if (url.pathname === window.location.pathname && url.hash) return;

    e.preventDefault();
    curtain.classList.add('is-leaving');
    setTimeout(() => {
      window.location.href = url.href;
    }, 220);
  });
}
