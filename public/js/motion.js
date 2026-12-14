import Lenis from '/vendor/lenis/lenis.mjs';
import { gsap } from '/vendor/gsap/index.js';
import { ScrollTrigger } from '/vendor/gsap/ScrollTrigger.js';

gsap.registerPlugin(ScrollTrigger);

/**
 * Full-Site Motion Engine (Lenis + GSAP ScrollTrigger + Linear/Stripe/Emil Kowalski precision):
 * - Idempotent Lenis smooth scrolling synced with GSAP ScrollTrigger (safe across homepage & 24 subpages)
 * - Scroll-aware header elevation
 * - Kinetic masked-word hero headline entrance (restores clean text node on complete)
 * - Staggered hero & subpage choreography
 * - Cinema product video scroll-linked scale settle + interactive chapters
 * - Linear-style pointer spotlight + subtle 3D perspective tilt + magnetic primary CTAs
 * - Section-wide ScrollTrigger waves, photo settle, pipeline step choreography & footer reveal
 * - Strictly honors prefers-reduced-motion: reduce and never traps opacity: 0
 */
export function initMotion() {
  initCinemaPlayer();
  initHeaderScrollState();

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  if (reducedMotion) return;

  // Initialize Lenis once per page load
  if (!window.__lenis) {
    const lenis = new Lenis({
      lerp: 0.09,
      smoothWheel: true
    });

    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((time) => lenis.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);
    window.__lenis = lenis;

    // Smooth anchor scrolling via Lenis
    document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
      anchor.addEventListener('click', (e) => {
        const id = anchor.getAttribute('href');
        if (!id || id === '#') return;
        const target = document.querySelector(id);
        if (target) {
          e.preventDefault();
          lenis.scrollTo(target, { offset: -80 });
        }
      });
    });
  }

  // 1. Kinetic Masked-Word Hero Headline Entrance (Homepage + Subpages)
  initSplitHeroHeadlines();

  // 2. Homepage Staggered Hero Choreography (keeps opacity visible at rest)
  const heroTargets = [...document.querySelectorAll(
    '.hero__ai-pill, .hero__subtitle, .hero__tagline, .hero__actions, .hero-prompt-bar'
  )].filter((el) => !el.dataset.motionBound);
  if (heroTargets.length) {
    heroTargets.forEach((el) => { el.dataset.motionBound = '1'; });
    gsap.from(heroTargets, {
      y: 16,
      opacity: 0.01,
      duration: 0.56,
      delay: 0.08,
      stagger: 0.06,
      ease: 'power3.out',
      clearProps: 'transform,opacity'
    });
  }

  const heroShowcase = document.querySelector('.hero__showcase');
  if (heroShowcase && !heroShowcase.dataset.motionBound) {
    heroShowcase.dataset.motionBound = '1';
    gsap.from(heroShowcase, {
      y: 22,
      scale: 0.975,
      duration: 0.68,
      delay: 0.14,
      ease: 'power3.out',
      clearProps: 'transform'
    });
  }

  // 3. Subpage Hero, Form & Info Card Choreography (all 24 internal routes)
  const subpageHeroItems = [...document.querySelectorAll(
    '.subpage-breadcrumb, .subpage-hero__lead, .subpage-hero__actions'
  )].filter((el) => !el.dataset.motionBound);
  if (subpageHeroItems.length) {
    subpageHeroItems.forEach((el) => { el.dataset.motionBound = '1'; });
    gsap.from(subpageHeroItems, {
      y: 16,
      opacity: 0.01,
      duration: 0.52,
      delay: 0.06,
      stagger: 0.06,
      ease: 'power3.out',
      clearProps: 'transform,opacity'
    });
  }

  const subpageMedia = [...document.querySelectorAll(
    '.subpage-media-card, .subpage-panel-card, .demo-form-card, .demo-info-card'
  )].filter((el) => !el.dataset.motionBound);
  if (subpageMedia.length) {
    subpageMedia.forEach((el) => { el.dataset.motionBound = '1'; });
    gsap.from(subpageMedia, {
      y: 22,
      scale: 0.97,
      opacity: 0.01,
      duration: 0.62,
      delay: 0.1,
      stagger: 0.08,
      ease: 'power3.out',
      clearProps: 'transform,opacity'
    });
  }

  const subpagePhotoImg = document.querySelector('.subpage-media-card img');
  if (subpagePhotoImg && !subpagePhotoImg.dataset.motionBound) {
    subpagePhotoImg.dataset.motionBound = '1';
    subpagePhotoImg.classList.add('is-developing');
  }

  const demoFields = [...document.querySelectorAll('.demo-field, .demo-info-list li')].filter(
    (el) => !el.dataset.motionBound
  );
  if (demoFields.length) {
    demoFields.forEach((el) => { el.dataset.motionBound = '1'; });
    gsap.from(demoFields, {
      y: 14,
      opacity: 0.01,
      duration: 0.46,
      delay: 0.16,
      stagger: 0.045,
      ease: 'power3.out',
      clearProps: 'transform,opacity'
    });
  }

  // 4. Niticore-Style Cinema Video Scroll-Zoom Entrance
  const cinemaStage = document.getElementById('cinema-stage');
  if (cinemaStage && !cinemaStage.dataset.motionBound && window.innerWidth > 768) {
    cinemaStage.dataset.motionBound = '1';
    gsap.fromTo(
      cinemaStage,
      { scale: 0.94, y: 20 },
      {
        scale: 1,
        y: 0,
        ease: 'none',
        scrollTrigger: {
          trigger: '#section-product-video',
          start: 'top 90%',
          end: 'top 25%',
          scrub: 0.85
        }
      }
    );
  }

  // 5. Fine-Pointer Micro-Interactions: Magnetic CTAs, Cursor Spotlight & Subtle 3D Tilt
  if (finePointer) {
    const magnets = [...document.querySelectorAll('.btn--primary, #voice-fab-btn')].filter(
      (el) => !el.dataset.magnetBound
    );
    for (const el of magnets) {
      el.dataset.magnetBound = '1';
      const moveX = gsap.quickTo(el, 'x', { duration: 0.32, ease: 'power3.out' });
      const moveY = gsap.quickTo(el, 'y', { duration: 0.32, ease: 'power3.out' });
      el.addEventListener('pointermove', (e) => {
        const rect = el.getBoundingClientRect();
        const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.14;
        const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.16;
        moveX(Math.max(-6, Math.min(6, dx)));
        moveY(Math.max(-5, Math.min(5, dy)));
      });
      el.addEventListener('pointerleave', () => {
        moveX(0);
        moveY(0);
      });
    }

    // Linear-style interactive cursor spotlight across bento & subpage cards
    const spotCards = [...document.querySelectorAll(
      '.why__feature, .workflow-card, .platform-card, .usecase-card, .subpage-card'
    )].filter((el) => !el.dataset.spotBound);
    for (const card of spotCards) {
      card.dataset.spotBound = '1';
      card.addEventListener('pointermove', (e) => {
        const r = card.getBoundingClientRect();
        card.style.setProperty('--spot-x', `${Math.round(e.clientX - r.left)}px`);
        card.style.setProperty('--spot-y', `${Math.round(e.clientY - r.top)}px`);
      });
    }

    // Subtle 3D Perspective Tilt on Bento & Subpage Cards
    const tiltCards = [...document.querySelectorAll(
      '.workflow-card, .platform-card, .why__feature, .subpage-card'
    )].filter((el) => !el.dataset.tiltBound);
    for (const card of tiltCards) {
      card.dataset.tiltBound = '1';
      const rotX = gsap.quickTo(card, 'rotationX', { duration: 0.35, ease: 'power2.out' });
      const rotY = gsap.quickTo(card, 'rotationY', { duration: 0.35, ease: 'power2.out' });
      card.style.transformPerspective = '900px';
      card.addEventListener('pointermove', (e) => {
        const r = card.getBoundingClientRect();
        const px = (e.clientX - r.left) / Math.max(1, r.width) - 0.5;
        const py = (e.clientY - r.top) / Math.max(1, r.height) - 0.5;
        rotY(px * 4);
        rotX(-py * 4);
      });
      card.addEventListener('pointerleave', () => {
        rotX(0);
        rotY(0);
      });
    }
  }

  // 6. Section Heading Rise + Fade on Scroll
  const sectionTitles = [...document.querySelectorAll('[data-split-reveal]')].filter(
    (el) => !el.dataset.motionBound
  );
  for (const heading of sectionTitles) {
    heading.dataset.motionBound = '1';
    gsap.from(heading, {
      y: 24,
      opacity: 0.01,
      duration: 0.62,
      ease: 'power3.out',
      immediateRender: false,
      clearProps: 'transform,opacity',
      scrollTrigger: {
        trigger: heading,
        start: 'top 90%',
        once: true
      }
    });
  }

  // 7. Photo Film-Develop, Media Stage Clip-Path Curtain, Parallax Depth & SVG Checkmark Draw
  const whyPhotoImg = document.querySelector('.why__photo img');
  if (whyPhotoImg && !whyPhotoImg.dataset.motionBound) {
    whyPhotoImg.dataset.motionBound = '1';
    ScrollTrigger.create({
      trigger: '.why__photo',
      start: 'top 86%',
      once: true,
      onEnter: () => whyPhotoImg.classList.add('is-developing')
    });
  }

  const beyondStage = document.querySelector('#section-beyond .media-stage');
  if (beyondStage && !beyondStage.dataset.motionBound) {
    beyondStage.dataset.motionBound = '1';
    gsap.fromTo(
      beyondStage,
      { clipPath: 'inset(8% 3% 8% 3% round 20px)', y: 20 },
      {
        clipPath: 'inset(0% 0% 0% 0% round 16px)',
        y: 0,
        duration: 0.78,
        ease: 'power3.out',
        clearProps: 'clipPath,transform',
        scrollTrigger: {
          trigger: beyondStage,
          start: 'top 88%',
          once: true
        }
      }
    );
  }

  // Subtle scroll-scrubbed parallax on floating captions & telemetry rows (desktop only)
  if (window.innerWidth > 768) {
    const beyondCaption = document.querySelector('.beyond__caption');
    if (beyondCaption && !beyondCaption.dataset.motionBound) {
      beyondCaption.dataset.motionBound = '1';
      gsap.fromTo(
        beyondCaption,
        { y: 18 },
        {
          y: -10,
          ease: 'none',
          scrollTrigger: {
            trigger: '#section-beyond',
            start: 'top 85%',
            end: 'bottom 25%',
            scrub: 0.8
          }
        }
      );
    }

    const whyTelemetry = document.querySelector('.why__telemetry-row');
    if (whyTelemetry && !whyTelemetry.dataset.motionBound) {
      whyTelemetry.dataset.motionBound = '1';
      gsap.fromTo(
        whyTelemetry,
        { y: 16 },
        {
          y: -8,
          ease: 'none',
          scrollTrigger: {
            trigger: '#section-why',
            start: 'top 85%',
            end: 'bottom 25%',
            scrub: 0.8
          }
        }
      );
    }
  }

  // Sequential SVG checkmark stroke-draw in Beyond The Visit
  const checkPaths = [...document.querySelectorAll('.beyond__check svg path')].filter(
    (el) => !el.dataset.motionBound
  );
  if (checkPaths.length) {
    checkPaths.forEach((el) => { el.dataset.motionBound = '1'; });
    gsap.fromTo(
      checkPaths,
      { strokeDashoffset: 22 },
      {
        strokeDashoffset: 0,
        duration: 0.55,
        stagger: 0.12,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: '.beyond__points',
          start: 'top 88%',
          once: true
        }
      }
    );
  }

  // 8. Pipeline Steps Choreography + Live Sequential Step Illumination
  const pipelineSteps = [...document.querySelectorAll('.pipeline-step, .pipeline-node')].filter(
    (el) => !el.dataset.motionBound
  );
  if (pipelineSteps.length) {
    pipelineSteps.forEach((el) => { el.dataset.motionBound = '1'; });
    const triggerEl = document.querySelector('.pipeline-strip, .pipeline-bar');
    if (triggerEl) {
      gsap.from(pipelineSteps, {
        y: 16,
        opacity: 0.01,
        duration: 0.52,
        stagger: 0.09,
        ease: 'power3.out',
        immediateRender: false,
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: triggerEl,
          start: 'top 90%',
          once: true
        }
      });
    }
  }

  // 9. Staggered Scroll-Triggered Waves across Grids, Lists & Footer
  const batchTargets = [...document.querySelectorAll(
    '.compliance-badge, .standard-chip, .beyond__point, .telemetry-pill, .why__feature, .workflow-card, .platform-card, .usecase-card, .subpage-card, .final-cta__card, .cinema-chapter-btn, .footer-grid > div'
  )].filter((el) => !el.dataset.batchBound);

  if (batchTargets.length) {
    batchTargets.forEach((el) => { el.dataset.batchBound = '1'; });
    ScrollTrigger.batch(batchTargets, {
      start: 'top 91%',
      once: true,
      onEnter: (batch) => {
        gsap.from(batch, {
          y: 28,
          scale: 0.965,
          opacity: 0.01,
          duration: 0.58,
          ease: 'power3.out',
          stagger: 0.055,
          clearProps: 'transform,opacity'
        });
      }
    });
  }

  // 10. Live Ambient Loops, Award Moments & Controls
  initHeroVoiceStatusCycler();
  initPipelineStepCycler();
  initTactileRipples();
  initMarqueeControls();
  initSectionCursorSpotlights(finePointer);
  initSheelaHarmonicAuras();
  initListenEqualizers();
  initScrollTopProgressRing();

  const voiceFab = document.getElementById('voice-fab-btn');
  if (voiceFab && !voiceFab.dataset.fabEntranceBound) {
    voiceFab.dataset.fabEntranceBound = '1';
    gsap.from(voiceFab, {
      y: 18,
      scale: 0.92,
      opacity: 0.01,
      duration: 0.52,
      delay: 0.42,
      ease: 'back.out(1.4)',
      clearProps: 'transform,opacity'
    });
  }

  ScrollTrigger.refresh();
  if (!window.__motionLoadBound) {
    window.__motionLoadBound = true;
    window.addEventListener('load', () => ScrollTrigger.refresh(), { once: true });
  }
}

/**
 * Cycles live clinical status phrases inside the hero voice visualizer pill.
 */
function initHeroVoiceStatusCycler() {
  const pillText = document.querySelector('.hero-voice-pill > span:last-child');
  if (!pillText || pillText.dataset.cyclerBound) return;
  pillText.dataset.cyclerBound = '1';

  const phrases = [
    'Verifying coverage…',
    'Checking prior auth…',
    'Confirming follow-up…',
    'Syncing EHR audit log…'
  ];
  let idx = 0;

  setInterval(() => {
    if (document.hidden) return;
    idx = (idx + 1) % phrases.length;
    pillText.classList.add('is-swapping');
    setTimeout(() => {
      pillText.textContent = phrases[idx];
      pillText.classList.remove('is-swapping');
    }, 220);
  }, 3200);
}

/**
 * Illuminates each step in the 4-stage platform pipeline strip in sync with the traveling beam.
 */
function initPipelineStepCycler() {
  const steps = [...document.querySelectorAll('.pipeline-strip .pipeline-step, .pipeline-bar .pipeline-node')];
  if (!steps.length || steps[0].dataset.cyclerBound) return;
  steps[0].dataset.cyclerBound = '1';

  let active = 0;
  function sync() {
    steps.forEach((step, i) => step.classList.toggle('is-step-lit', i === active));
  }
  sync();
  setInterval(() => {
    if (document.hidden) return;
    active = (active + 1) % steps.length;
    sync();
  }, 1050);
}

/**
 * Tactile click ripple feedback on buttons, chips, and chapter pills.
 */
function initTactileRipples() {
  if (window.__rippleBound) return;
  window.__rippleBound = true;

  document.addEventListener('pointerdown', (e) => {
    const target = e.target.closest('.btn, .hero-prompt-chip, .cinema-chapter-btn, .usecase-speak-btn');
    if (!target || target.disabled) return;

    const rect = target.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height);
    const ripple = document.createElement('span');
    ripple.className = 'ui-ripple';
    ripple.style.width = `${size}px`;
    ripple.style.height = `${size}px`;
    ripple.style.left = `${e.clientX - rect.left - size / 2}px`;
    ripple.style.top = `${e.clientY - rect.top - size / 2}px`;

    const pos = getComputedStyle(target).position;
    if (pos === 'static') target.style.position = 'relative';
    target.style.overflow = 'hidden';

    target.appendChild(ripple);
    ripple.addEventListener('animationend', () => ripple.remove(), { once: true });
    setTimeout(() => ripple.remove(), 550);
  });
}

/**
 * Adds accessible Pause/Play toggle buttons to infinite marquees.
 */
function initMarqueeControls() {
  const marquees = [...document.querySelectorAll('.compliance-marquee, .platform-marquee, .subpage-marquee')].filter(
    (el) => !el.dataset.marqueeControlBound
  );
  for (const mq of marquees) {
    mq.dataset.marqueeControlBound = '1';
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'marquee-pause-btn';
    btn.setAttribute('aria-label', 'Pause scrolling ticker');
    btn.setAttribute('aria-pressed', 'false');
    btn.innerHTML =
      '<svg width="12" height="12" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><rect x="3" y="2" width="3.5" height="12" rx="1"/><rect x="9.5" y="2" width="3.5" height="12" rx="1"/></svg>';
    btn.addEventListener('click', () => {
      const paused = mq.classList.toggle('is-marquee-paused');
      btn.setAttribute('aria-pressed', String(paused));
      btn.setAttribute('aria-label', paused ? 'Resume scrolling ticker' : 'Pause scrolling ticker');
      btn.innerHTML = paused
        ? '<svg width="12" height="12" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M4.5 2.5L13 8l-8.5 5.5V2.5z"/></svg>'
        : '<svg width="12" height="12" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><rect x="3" y="2" width="3.5" height="12" rx="1"/><rect x="9.5" y="2" width="3.5" height="12" rx="1"/></svg>';
    });
    mq.appendChild(btn);
  }
}

/**
 * Cursor-following ambient spotlight on Hero and Dark Platform sections (fine pointers only).
 */
function initSectionCursorSpotlights(finePointer) {
  if (!finePointer) return;

  const configs = [
    { sel: '#section-hero', mx: '--hero-mx', my: '--hero-my', op: '--hero-spot-opacity' },
    { sel: '#section-platform', mx: '--plat-mx', my: '--plat-my', op: '--plat-spot-opacity' },
    { sel: '.subpage-hero', mx: '--sub-mx', my: '--sub-my', op: '--sub-spot-opacity' }
  ];

  for (const cfg of configs) {
    const section = document.querySelector(cfg.sel);
    if (!section || section.dataset.spotlightBound) continue;
    section.dataset.spotlightBound = '1';

    section.addEventListener('pointermove', (e) => {
      const r = section.getBoundingClientRect();
      section.style.setProperty(cfg.mx, `${Math.round(e.clientX - r.left)}px`);
      section.style.setProperty(cfg.my, `${Math.round(e.clientY - r.top)}px`);
      section.style.setProperty(cfg.op, '1');
    });
    section.addEventListener('pointerleave', () => {
      section.style.setProperty(cfg.op, '0');
    });
  }
}

/**
 * Lightweight Siri-inspired harmonic ribbon canvas behind Sheela avatars.
 * Automatically pauses when off-screen or when tab is hidden.
 */
function initSheelaHarmonicAuras() {
  const hosts = [...document.querySelectorAll('.platform__avatar, .final-cta__avatar')].filter(
    (el) => !el.dataset.auraCanvasBound
  );

  for (const host of hosts) {
    host.dataset.auraCanvasBound = '1';
    const canvas = document.createElement('canvas');
    canvas.className = 'sheela-harmonic-canvas';
    canvas.setAttribute('aria-hidden', 'true');
    host.insertBefore(canvas, host.firstChild);

    const ctx = canvas.getContext('2d');
    if (!ctx) continue;

    const ribbons = [
      { freq: 3, phase: 0, speed: 1.25, color: 'rgba(229, 255, 46, 0.68)' },
      { freq: 4, phase: 2.1, speed: -1.05, color: 'rgba(140, 226, 255, 0.56)' },
      { freq: 5, phase: 4.2, speed: 0.9, color: 'rgba(244, 255, 118, 0.48)' }
    ];

    let visible = false;
    let rafId = 0;
    let time = 0;

    function resize() {
      const w = Math.max(120, canvas.clientWidth || 136);
      const h = Math.max(120, canvas.clientHeight || 136);
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function render() {
      if (!visible || document.hidden) {
        rafId = 0;
        return;
      }
      time += 0.025;
      const w = canvas.clientWidth || 136;
      const h = canvas.clientHeight || 136;
      const cx = w / 2;
      const cy = h / 2;
      const baseR = Math.min(w, h) * 0.41;

      ctx.clearRect(0, 0, w, h);

      for (const rib of ribbons) {
        ctx.beginPath();
        const steps = 64;
        for (let i = 0; i <= steps; i++) {
          const a = (i / steps) * Math.PI * 2;
          const wave = Math.sin(a * rib.freq + time * rib.speed + rib.phase) * 0.085;
          const r = baseR * (1 + wave);
          const x = cx + Math.cos(a) * r;
          const y = cy + Math.sin(a) * r;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.closePath();
        ctx.strokeStyle = rib.color;
        ctx.lineWidth = 1.6;
        ctx.stroke();
      }

      rafId = requestAnimationFrame(render);
    }

    resize();
    if (typeof IntersectionObserver !== 'undefined') {
      const io = new IntersectionObserver(
        (entries) => {
          visible = entries.some((e) => e.isIntersecting);
          if (visible && !rafId) rafId = requestAnimationFrame(render);
        },
        { threshold: 0.05 }
      );
      io.observe(host);
    } else {
      visible = true;
      rafId = requestAnimationFrame(render);
    }
  }
}

/**
 * Adds mini 3-bar soundwave equalizer icons inside Trust Listen buttons.
 */
function initListenEqualizers() {
  const btns = [...document.querySelectorAll('.usecase-speak-btn')].filter(
    (btn) => !btn.dataset.eqBound
  );
  for (const btn of btns) {
    btn.dataset.eqBound = '1';
    const eq = document.createElement('span');
    eq.className = 'listen-eq';
    eq.setAttribute('aria-hidden', 'true');
    eq.innerHTML = '<i></i><i></i><i></i>';
    btn.insertBefore(eq, btn.firstChild);
  }
}

/**
 * Floating bottom-left Scroll-to-Top button with live circular SVG progress ring.
 */
function initScrollTopProgressRing() {
  if (document.getElementById('scroll-top-ring')) return;

  const btn = document.createElement('button');
  btn.type = 'button';
  btn.id = 'scroll-top-ring';
  btn.className = 'scroll-top-ring';
  btn.setAttribute('aria-label', 'Back to top');
  btn.innerHTML = `
    <svg class="scroll-top-ring__svg" viewBox="0 0 46 46" aria-hidden="true">
      <circle class="scroll-top-ring__track" cx="23" cy="23" r="20"/>
      <circle class="scroll-top-ring__fill" cx="23" cy="23" r="20"/>
    </svg>
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M8 12.5V3.5M4 7.5L8 3.5l4 4"/>
    </svg>
  `;
  document.body.appendChild(btn);

  const fillCircle = btn.querySelector('.scroll-top-ring__fill');
  const circumference = 2 * Math.PI * 20;

  let rafId = 0;
  function sync() {
    rafId = 0;
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const progress = Math.max(0, Math.min(1, window.scrollY / maxScroll));
    btn.classList.toggle('is-visible', window.scrollY > 420);
    if (fillCircle) {
      fillCircle.style.strokeDashoffset = (circumference * (1 - progress)).toFixed(2);
    }
  }

  const onScroll = () => {
    if (!rafId) rafId = requestAnimationFrame(sync);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  sync();

  btn.addEventListener('click', () => {
    if (window.__lenis) {
      window.__lenis.scrollTo(0, { duration: 0.9 });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  });
}

/**
 * Kinetic masked-word entrance for hero <h1> elements.
 * Restores the clean original text node once the entrance settles.
 */
function initSplitHeroHeadlines() {
  const headings = [...document.querySelectorAll('[data-split-hero]')].filter(
    (el) => !el.dataset.splitBound
  );
  for (const h1 of headings) {
    h1.dataset.splitBound = '1';
    const originalText = h1.textContent.trim();
    if (!originalText) continue;

    const words = originalText.split(/\s+/);
    h1.textContent = '';
    const inners = [];

    words.forEach((word, idx) => {
      const mask = document.createElement('span');
      mask.className = 'split-word-mask';
      const inner = document.createElement('span');
      inner.className = 'split-word-inner';
      inner.textContent = word;
      mask.appendChild(inner);
      h1.appendChild(mask);
      if (idx < words.length - 1) {
        h1.appendChild(document.createTextNode(' '));
      }
      inners.push(inner);
    });

    gsap.from(inners, {
      yPercent: 105,
      opacity: 0.01,
      duration: 0.62,
      stagger: 0.045,
      ease: 'power3.out',
      clearProps: 'transform,opacity',
      onComplete: () => {
        h1.textContent = originalText;
      }
    });
  }
}

/**
 * Scroll-aware header elevation (Linear / Vercel style)
 */
function initHeaderScrollState() {
  if (window.__headerScrollBound) return;
  const header = document.getElementById('site-header');
  if (!header) return;
  window.__headerScrollBound = true;

  let rafId = 0;
  function sync() {
    rafId = 0;
    header.classList.toggle('is-scrolled', window.scrollY > 24);
  }
  const onScroll = () => {
    if (!rafId) rafId = requestAnimationFrame(sync);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  sync();
}

/**
 * Interactive Clinical Product Walkthrough Player Controls
 * Drives the synchronized 12-second looping walkthrough stage & chapter buttons.
 */
function initCinemaPlayer() {
  const walkthrough = document.getElementById('cinema-walkthrough');
  const toggleBtn = document.getElementById('cinema-play-toggle');
  const playLabel = document.getElementById('cinema-play-label');
  const playIcon = document.getElementById('cinema-play-icon');
  const progressFill = document.getElementById('cinema-progress-fill');
  const timeLabel = document.getElementById('cinema-time-label');
  const statusEl = document.getElementById('walkthrough-status');
  const captionEl = document.getElementById('walkthrough-caption');
  const chapters = [...document.querySelectorAll('.cinema-chapter-btn')];
  const cards = [...document.querySelectorAll('.cinema-wt__card')];

  if (!walkthrough || !toggleBtn || toggleBtn.dataset.cinemaBound) return;
  toggleBtn.dataset.cinemaBound = '1';

  const SCENES = [
    {
      status: 'ACTIVE CALL · BENEFITS SOP',
      caption: '“Your in-network specialist copay is $35 and $420 remains on your annual deductible.”'
    },
    {
      status: 'ACTIVE CALL · ELIGIBILITY HOTLINE',
      caption: '“Coverage verified for Member #QH-4821 — prior authorization #PA-9042 is approved.”'
    },
    {
      status: 'ACTIVE CALL · POST-DISCHARGE CARE',
      caption: '“Glad your blood pressure is steady today. I have confirmed your Friday cardiology follow-up.”'
    },
    {
      status: 'ACTIVE CALL · AWV CARE GAPS',
      caption: '“Your Annual Wellness Visit is covered at $0 copay. Shall I reserve Tuesday at 10:00 AM?”'
    }
  ];

  const DURATION = 12;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let paused = reducedMotion;
  let currentTime = 0;
  let lastTick = performance.now();

  function formatTime(sec) {
    const s = Math.max(0, Math.floor(sec || 0));
    const m = Math.floor(s / 60);
    const rem = s % 60;
    return `${String(m).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
  }

  function syncPlayUI() {
    walkthrough.classList.toggle('is-paused', paused);
    toggleBtn.setAttribute('aria-pressed', String(paused));
    if (playLabel) {
      playLabel.textContent = paused ? 'Watch Walkthrough' : 'Playing Walkthrough';
    }
    if (playIcon) {
      playIcon.innerHTML = paused
        ? '<path d="M4.5 2.5L13 8l-8.5 5.5V2.5z"/>'
        : '<rect x="3" y="2" width="3.5" height="12" rx="1"/><rect x="9.5" y="2" width="3.5" height="12" rx="1"/>';
    }
  }

  function syncScene() {
    if (progressFill) {
      progressFill.style.setProperty('--video-progress', Math.max(0.04, Math.min(1, currentTime / DURATION)).toFixed(4));
    }
    if (timeLabel) {
      timeLabel.textContent = formatTime(currentTime);
    }

    const activeIdx = Math.min(SCENES.length - 1, Math.floor(currentTime / 3));
    chapters.forEach((btn, idx) => btn.classList.toggle('is-active', idx === activeIdx));
    cards.forEach((card, idx) => card.classList.toggle('is-active', idx === activeIdx));
    if (statusEl) statusEl.textContent = SCENES[activeIdx].status;
    if (captionEl) captionEl.textContent = SCENES[activeIdx].caption;
  }

  function jumpToChapter(idx) {
    currentTime = Math.max(0, Math.min(DURATION - 0.1, idx * 3));
    paused = false;
    lastTick = performance.now();
    syncPlayUI();
    syncScene();
  }

  toggleBtn.addEventListener('click', () => {
    paused = !paused;
    lastTick = performance.now();
    syncPlayUI();
  });

  chapters.forEach((btn, idx) => {
    btn.addEventListener('click', () => jumpToChapter(idx));
  });

  cards.forEach((card, idx) => {
    card.addEventListener('click', () => jumpToChapter(idx));
  });

  function tick(now) {
    const dt = Math.min((now - lastTick) / 1000, 0.1);
    lastTick = now;
    if (!paused) {
      currentTime = (currentTime + dt) % DURATION;
      syncScene();
    }
    window.requestAnimationFrame(tick);
  }

  syncPlayUI();
  syncScene();
  window.requestAnimationFrame(tick);
}
