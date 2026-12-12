import { gsap } from '/vendor/gsap/index.js';

export function initStakeholders() {
  const tablist = document.querySelector('.stakeholders__tablist');
  const indicator = tablist?.querySelector('.stakeholders__indicator');
  const tabs = [...document.querySelectorAll('.stakeholders__tab[role="tab"]')];
  const panels = [...document.querySelectorAll('.stakeholders__panel[role="tabpanel"]')];
  const counterEl = document.getElementById('stakeholder-number');
  const prevBtn = document.getElementById('stakeholder-prev');
  const nextBtn = document.getElementById('stakeholder-next');

  if (!tabs.length || tabs.length !== panels.length) return;

  let activeIndex = 0;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function syncIndicator() {
    if (!indicator || !tablist) return;
    const activeTab = tabs[activeIndex];
    if (!activeTab) return;
    const x = activeTab.offsetLeft;
    const w = activeTab.offsetWidth;
    indicator.style.width = `${w}px`;
    indicator.style.transform = `translate3d(${x}px, 0, 0)`;
    indicator.classList.add('is-ready');
  }

  function animatePanel(panel, direction = 1) {
    if (reducedMotion || !panel) return;
    gsap.fromTo(
      panel,
      { opacity: 0.72, x: direction * 14 },
      { opacity: 1, x: 0, duration: 0.28, ease: 'power3.out', clearProps: 'transform,opacity' }
    );

    const points = panel.querySelectorAll('.stakeholders__points li');
    if (points.length) {
      gsap.fromTo(
        points,
        { opacity: 0.4, y: 6 },
        { opacity: 1, y: 0, duration: 0.28, stagger: 0.04, ease: 'power3.out', clearProps: 'transform,opacity' }
      );
    }

    const photoImg = panel.querySelector('.stakeholders__photo img');
    if (photoImg) {
      gsap.fromTo(
        photoImg,
        { scale: 1.035 },
        { scale: 1, duration: 0.42, ease: 'power3.out', clearProps: 'transform' }
      );
    }
  }

  function applyTabState(index, moveFocus, animate = true) {
    const prevIndex = activeIndex;
    activeIndex = (index + tabs.length) % tabs.length;
    const direction = activeIndex >= prevIndex ? 1 : -1;

    tabs.forEach((tab, i) => {
      const selected = i === activeIndex;
      tab.setAttribute('aria-selected', String(selected));
      tab.tabIndex = selected ? 0 : -1;
      panels[i].hidden = !selected;
    });

    if (counterEl) {
      counterEl.textContent = String(activeIndex + 1).padStart(2, '0');
      if (animate && !reducedMotion) {
        gsap.fromTo(
          counterEl,
          { y: direction * 9, opacity: 0.2 },
          { y: 0, opacity: 1, duration: 0.24, ease: 'power3.out', clearProps: 'transform,opacity' }
        );
      }
    }

    const progressFill = document.getElementById('stakeholder-progress-fill');
    if (progressFill) {
      progressFill.style.setProperty('--stakeholder-progress', ((activeIndex + 1) / tabs.length).toFixed(4));
    }

    syncIndicator();

    if (animate) {
      animatePanel(panels[activeIndex], direction);
      tabs[activeIndex].scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'nearest', inline: 'nearest' });
    }

    if (moveFocus) {
      tabs[activeIndex].focus();
    }
  }

  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => applyTabState(index, false, true));
    tab.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
        e.preventDefault();
        applyTabState(index + 1, true, true);
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        e.preventDefault();
        applyTabState(index - 1, true, true);
      } else if (e.key === 'Home') {
        e.preventDefault();
        applyTabState(0, true, true);
      } else if (e.key === 'End') {
        e.preventDefault();
        applyTabState(tabs.length - 1, true, true);
      }
    });
  });

  prevBtn?.addEventListener('click', () => applyTabState(activeIndex - 1, false, true));
  nextBtn?.addEventListener('click', () => applyTabState(activeIndex + 1, false, true));

  if (typeof ResizeObserver !== 'undefined' && tablist) {
    const ro = new ResizeObserver(() => syncIndicator());
    ro.observe(tablist);
  } else {
    window.addEventListener('resize', syncIndicator, { passive: true });
  }

  applyTabState(0, false, false);
}
