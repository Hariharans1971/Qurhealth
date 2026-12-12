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
  const counters = [...document.querySelectorAll('#experience-count, [data-countup]')];
  if (!counters.length || typeof IntersectionObserver === 'undefined') return;

  for (const el of counters) {
    const isExp = el.id === 'experience-count';
    const target = isExp ? 12 : Number(el.dataset.countup || 0);
    const suffix = isExp ? '+' : (el.dataset.suffix || '');
    const decimals = isExp ? 0 : Number(el.dataset.decimals || 0);
    let ran = false;

    const io = new IntersectionObserver(
      (entries) => {
        if (ran) return;
        if (!entries.some((e) => e.isIntersecting)) return;
        ran = true;
        io.disconnect();

        const duration = 950;
        const start = performance.now();
        const easeOut = (t) => 1 - Math.pow(1 - t, 3);

        function step(now) {
          const progress = Math.min(1, (now - start) / duration);
          const rawVal = easeOut(progress) * target;
          const formatted = decimals > 0 ? rawVal.toFixed(decimals) : String(Math.round(rawVal));
          el.textContent = `${formatted}${suffix}`;
          if (progress < 1) {
            requestAnimationFrame(step);
          } else {
            const finalStr = decimals > 0 ? target.toFixed(decimals) : String(target);
            el.textContent = `${finalStr}${suffix}`;
            el.closest('.telemetry-pill')?.classList.add('is-counted');
          }
        }

        requestAnimationFrame(step);
      },
      { threshold: 0.35 }
    );

    io.observe(el);
  }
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
