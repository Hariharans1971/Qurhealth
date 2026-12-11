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

  function syncIndicator() {
    if (!indicator || !tablist) return;
    const activeTab = tabs[activeIndex];
    if (!activeTab) return;
    const x = activeTab.offsetLeft;
    const y = activeTab.offsetTop;
    const w = activeTab.offsetWidth;
    const h = activeTab.offsetHeight;
    indicator.style.width = `${w}px`;
    indicator.style.height = `${h}px`;
    indicator.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    indicator.classList.add('is-ready');
  }

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let activeTransition = null;

  function applyTabState(index, moveFocus) {
    activeIndex = (index + tabs.length) % tabs.length;

    tabs.forEach((tab, i) => {
      const selected = i === activeIndex;
      tab.setAttribute('aria-selected', String(selected));
      tab.tabIndex = selected ? 0 : -1;
      panels[i].hidden = !selected;
    });

    if (counterEl) {
      counterEl.textContent = String(activeIndex + 1).padStart(2, '0');
    }

    syncIndicator();

    if (moveFocus) {
      tabs[activeIndex].focus();
    }
  }

  function activateTab(index, moveFocus = false, useViewTransition = false) {
    if (
      useViewTransition &&
      !reducedMotion &&
      !activeTransition &&
      typeof document.startViewTransition === 'function'
    ) {
      const vt = document.startViewTransition(() => applyTabState(index, moveFocus));
      activeTransition = vt;
      vt.finished.finally(() => {
        if (activeTransition === vt) activeTransition = null;
      });
      return;
    }
    applyTabState(index, moveFocus);
  }

  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => activateTab(index, false, true));
    tab.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
        e.preventDefault();
        activateTab(index + 1, true);
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        e.preventDefault();
        activateTab(index - 1, true);
      } else if (e.key === 'Home') {
        e.preventDefault();
        activateTab(0, true);
      } else if (e.key === 'End') {
        e.preventDefault();
        activateTab(tabs.length - 1, true);
      }
    });
  });

  prevBtn?.addEventListener('click', () => activateTab(activeIndex - 1, false));
  nextBtn?.addEventListener('click', () => activateTab(activeIndex + 1, false));

  if (typeof ResizeObserver !== 'undefined' && tablist) {
    const ro = new ResizeObserver(() => syncIndicator());
    ro.observe(tablist);
  } else {
    window.addEventListener('resize', syncIndicator, { passive: true });
  }

  activateTab(0, false);
}
