/**
 * Restrained UI Polish Layer:
 * 1. Top reading progress bar (#scroll-progress)
 * 2. Scroll-triggered once reveals ([data-reveal])
 * 3. One-time 12+ counter roll on viewport entry (#experience-count)
 * 4. Scroll-illuminated compliance statement (#compliance-statement)
 */
export function initPolish() {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  initScrollProgress();

  if (!reducedMotion) {
    initScrollReveals();
    initExperienceCount();
    initComplianceWordHighlight();
  }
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
