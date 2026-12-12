import { gsap } from '/vendor/gsap/index.js';

export function initWorkflows() {
  const cards = [...document.querySelectorAll('[data-workflow-list] .workflow-card')];
  if (!cards.length) return;

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let currentActive = cards.find((c) => c.classList.contains('is-active')) || null;

  function setActive(target) {
    if (target === currentActive) return;
    currentActive = target;

    for (const card of cards) {
      const isSelected = card === target;
      card.classList.toggle('is-active', isSelected);
      const trigger = card.querySelector('.workflow-card__trigger');
      if (trigger) trigger.setAttribute('aria-expanded', String(isSelected));
    }

    if (!reducedMotion) {
      const icon = target.querySelector('.icon-3d');
      if (icon) {
        gsap.fromTo(
          icon,
          { scale: 0.94, y: 2 },
          { scale: 1.06, y: -2, duration: 0.28, ease: 'power3.out', clearProps: 'transform' }
        );
      }
      const visual = target.querySelector('.workflow-card__visual svg');
      const drawLine = target.querySelector('.svg-draw-line');
      if (visual) {
        gsap.fromTo(visual, { scale: 0.94 }, { scale: 1.05, duration: 0.45, ease: 'power3.out' });
      }
      if (drawLine) {
        gsap.fromTo(
          drawLine,
          { strokeDashoffset: 240 },
          { strokeDashoffset: 0, duration: 0.85, ease: 'power2.out' }
        );
      }
    }
  }

  let autoTimer = 0;
  function stopAuto() {
    if (autoTimer) {
      clearInterval(autoTimer);
      autoTimer = 0;
    }
  }

  for (const card of cards) {
    card.addEventListener('click', () => { stopAuto(); setActive(card); });
    card.addEventListener('focus', () => { stopAuto(); setActive(card); });
    card.addEventListener('mouseenter', () => {
      if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
        stopAuto();
        setActive(card);
      }
    });
  }

  if (!reducedMotion && cards.length > 1) {
    autoTimer = setInterval(() => {
      if (document.hidden) return;
      const idx = cards.indexOf(currentActive);
      const next = cards[(idx + 1) % cards.length];
      if (next) setActive(next);
    }, 3400);
  }
}
