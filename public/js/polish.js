/**
 * Craft & 3D Interaction Layer:
 * 1. Adaptive Dark/Light Glass Header synced with Hero scroll position
 * 2. Smooth 3D Perspective Tilt + Specular Sheen ([data-tilt-3d])
 * 3. Pointer-tracked radial spotlight on Platform Bento cards
 * 4. One-time 12+ counter roll on viewport entry
 * 5. Scroll-triggered once reveals ([data-reveal])
 * 6. Scroll-illuminated compliance statement (AA-safe at all positions)
 */
export function initPolish() {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  initAdaptiveHeader();
  initScrollProgress();

  if (finePointer && !reducedMotion) {
    initTilt3D();
    initPlatformSpotlight();
    initMagneticButtons();
    initCursorAura();
  }

  if (!reducedMotion) {
    initScrollReveals();
    initExperienceCount();
    initComplianceWordHighlight();
  }
}

function initAdaptiveHeader() {
  const header = document.getElementById('site-header');
  const hero = document.getElementById('section-hero');
  if (!header || !hero) return;

  let rafId = 0;
  function syncHeaderTheme() {
    rafId = 0;
    const rect = hero.getBoundingClientRect();
    const headerH = header.offsetHeight || 76;
    const theme = rect.bottom > headerH + 8 ? 'dark' : 'light';
    if (header.getAttribute('data-header-theme') !== theme) {
      header.setAttribute('data-header-theme', theme);
    }
  }

  const onScroll = () => {
    if (!rafId) rafId = requestAnimationFrame(syncHeaderTheme);
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
  syncHeaderTheme();
}

function initScrollProgress() {
  const bar = document.getElementById('scroll-progress');
  if (!bar) return;

  let rafId = 0;
  function update() {
    rafId = 0;
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const progress = Math.max(0, Math.min(1, window.scrollY / maxScroll));
    bar.style.setProperty('--scroll-progress', progress.toFixed(4));
  }

  const onScroll = () => {
    if (!rafId) rafId = requestAnimationFrame(update);
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
  update();
}

function initCursorAura() {
  const aura = document.getElementById('cursor-aura');
  if (!aura) return;

  let targetX = -100;
  let targetY = -100;
  let currentX = -100;
  let currentY = -100;
  let rafId = 0;
  let visible = false;

  function tick() {
    currentX += (targetX - currentX) * 0.24;
    currentY += (targetY - currentY) * 0.24;
    aura.style.transform = `translate3d(${currentX.toFixed(1)}px, ${currentY.toFixed(1)}px, 0) translate(-50%, -50%)`;

    if (Math.abs(targetX - currentX) > 0.3 || Math.abs(targetY - currentY) > 0.3) {
      rafId = requestAnimationFrame(tick);
    } else {
      rafId = 0;
    }
  }

  document.addEventListener('pointermove', (e) => {
    targetX = e.clientX;
    targetY = e.clientY;
    if (!visible) {
      currentX = targetX;
      currentY = targetY;
      visible = true;
      aura.classList.add('is-visible');
    }
    const isInteractive = Boolean(
      e.target?.closest?.('a, button, .platform-card, .workflow-card, .hero-3d-stage, summary')
    );
    aura.classList.toggle('is-active', isInteractive);
    if (!rafId) {
      rafId = requestAnimationFrame(tick);
    }
  }, { passive: true });

  document.addEventListener('pointerleave', () => {
    visible = false;
    aura.classList.remove('is-visible', 'is-active');
  });
}

function initTilt3D() {
  const nodes = [...document.querySelectorAll('[data-tilt-3d]')];
  for (const el of nodes) {
    let rafId = 0;
    const maxDeg = Number(el.dataset.tiltMax) || 4.5;

    el.addEventListener('pointermove', (e) => {
      if (rafId) cancelAnimationFrame(rafId);
      const cx = e.clientX;
      const cy = e.clientY;
      rafId = requestAnimationFrame(() => {
        const rect = el.getBoundingClientRect();
        const nx = (cx - rect.left) / rect.width - 0.5;
        const ny = (cy - rect.top) / rect.height - 0.5;
        const rx = (-ny * maxDeg * 2).toFixed(2);
        const ry = (nx * maxDeg * 2).toFixed(2);
        el.style.transform = `perspective(1000px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-2px)`;
        el.style.setProperty('--mx', `${Math.round(cx - rect.left)}px`);
        el.style.setProperty('--my', `${Math.round(cy - rect.top)}px`);
      });
    });

    el.addEventListener('pointerleave', () => {
      if (rafId) cancelAnimationFrame(rafId);
      el.style.transform = '';
    });
  }
}

function initPlatformSpotlight() {
  const cards = [...document.querySelectorAll('.platform-card, .why__feature, .usecase-card')];
  for (const card of cards) {
    let rafId = 0;
    card.addEventListener('pointermove', (e) => {
      if (rafId) cancelAnimationFrame(rafId);
      const clientX = e.clientX;
      const clientY = e.clientY;
      rafId = requestAnimationFrame(() => {
        const rect = card.getBoundingClientRect();
        card.style.setProperty('--mx', `${Math.round(clientX - rect.left)}px`);
        card.style.setProperty('--my', `${Math.round(clientY - rect.top)}px`);
      });
    });
  }
}

function initMagneticButtons() {
  const buttons = [...document.querySelectorAll('.btn--primary, .voice-fab')];
  for (const btn of buttons) {
    let rafId = 0;
    btn.addEventListener('pointermove', (e) => {
      if (rafId) cancelAnimationFrame(rafId);
      const cx = e.clientX;
      const cy = e.clientY;
      rafId = requestAnimationFrame(() => {
        const rect = btn.getBoundingClientRect();
        const dx = ((cx - rect.left) / rect.width - 0.5) * 9;
        const dy = ((cy - rect.top) / rect.height - 0.5) * 7;
        btn.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0) scale(1.025)`;
      });
    });
    btn.addEventListener('pointerleave', () => {
      if (rafId) cancelAnimationFrame(rafId);
      btn.style.transform = '';
    });
  }
}

function initScrollReveals() {
  const targets = [...document.querySelectorAll('[data-reveal]')];
  if (!targets.length || typeof IntersectionObserver === 'undefined') return;

  const vh = window.innerHeight || 900;
  for (const el of targets) {
    if (el.getBoundingClientRect().top < vh * 0.92) {
      el.classList.add('is-revealed');
    }
  }

  document.documentElement.classList.add('js-reveal-ready');

  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-revealed');
          io.unobserve(entry.target);
        }
      }
    },
    { threshold: 0.1, rootMargin: '0px 0px -30px 0px' }
  );

  for (const el of targets) {
    if (!el.classList.contains('is-revealed')) {
      io.observe(el);
    }
  }
}

function initExperienceCount() {
  const el = document.getElementById('experience-count');
  if (!el || typeof IntersectionObserver === 'undefined') return;

  const target = 12;
  let ran = false;

  const io = new IntersectionObserver(
    (entries) => {
      if (ran) return;
      if (!entries.some((e) => e.isIntersecting)) return;
      ran = true;
      io.disconnect();

      const duration = 850;
      const start = performance.now();
      const easeOut = (t) => 1 - Math.pow(1 - t, 3);

      function step(now) {
        const progress = Math.min(1, (now - start) / duration);
        const value = Math.round(easeOut(progress) * target);
        el.textContent = `${value}+`;
        if (progress < 1) {
          requestAnimationFrame(step);
        } else {
          el.textContent = `${target}+`;
        }
      }

      requestAnimationFrame(step);
    },
    { threshold: 0.4 }
  );

  io.observe(el);
}

function initComplianceWordHighlight() {
  const el = document.getElementById('compliance-statement');
  if (!el) return;

  const raw = el.textContent.trim();
  const tokens = raw.split(/(\s+)/);
  el.textContent = '';

  const wordSpans = [];
  for (const tok of tokens) {
    if (!tok) continue;
    if (/^\s+$/.test(tok)) {
      el.appendChild(document.createTextNode(tok));
    } else {
      const span = document.createElement('span');
      span.className = 'wh-word';
      span.textContent = tok;
      el.appendChild(span);
      wordSpans.push(span);
    }
  }

  let rafId = 0;
  function update() {
    rafId = 0;
    const rect = el.getBoundingClientRect();
    const vh = window.innerHeight || 900;
    const startY = vh * 0.88;
    const endY = vh * 0.38;
    const rawProgress = (startY - rect.top) / Math.max(1, startY - endY);
    const progress = Math.max(0, Math.min(1, rawProgress));
    const litCount = Math.round(progress * wordSpans.length);

    wordSpans.forEach((span, i) => {
      span.classList.toggle('is-lit', i < litCount);
    });
  }

  const onScroll = () => {
    if (!rafId) rafId = requestAnimationFrame(update);
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
  update();
}
