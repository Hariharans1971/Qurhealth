export function initNav() {
  const dropdownItems = [...document.querySelectorAll('[data-dropdown]')];
  const mobileToggle = document.getElementById('mobile-menu-toggle');
  const mobileDrawer = document.getElementById('mobile-drawer');

  // Track explicitly clicked-open dropdown separately from hover so
  // hovering then clicking immediately NEVER accidentally toggles shut!
  let pinnedItem = null;

  function setItemOpen(item, open) {
    const btn = item.querySelector('.nav-trigger');
    const panel = item.querySelector('.nav-dropdown');
    if (!btn || !panel) return;
    btn.setAttribute('aria-expanded', String(open));
    panel.classList.toggle('is-open', open);
  }

  function closeAllDropdowns(returnFocusTrigger = null) {
    pinnedItem = null;
    for (const item of dropdownItems) {
      setItemOpen(item, false);
    }
    if (returnFocusTrigger) {
      returnFocusTrigger.focus();
    }
  }

  for (const item of dropdownItems) {
    const btn = item.querySelector('.nav-trigger');
    const panel = item.querySelector('.nav-dropdown');
    if (!btn || !panel) continue;

    let closeTimer = null;

    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      clearTimeout(closeTimer);
      if (pinnedItem === item) {
        closeAllDropdowns();
      } else {
        closeAllDropdowns();
        pinnedItem = item;
        setItemOpen(item, true);
      }
    });

    item.addEventListener('mouseenter', () => {
      if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
      clearTimeout(closeTimer);
      if (pinnedItem && pinnedItem !== item) {
        setItemOpen(pinnedItem, false);
        pinnedItem = null;
      }
      for (const other of dropdownItems) {
        if (other !== item) setItemOpen(other, false);
      }
      setItemOpen(item, true);
    });

    item.addEventListener('mouseleave', () => {
      if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
      if (pinnedItem === item) return;
      closeTimer = setTimeout(() => {
        if (pinnedItem !== item) {
          setItemOpen(item, false);
        }
      }, 150);
    });

    item.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && btn.getAttribute('aria-expanded') === 'true') {
        e.preventDefault();
        closeAllDropdowns(btn);
      }
    });
  }

  document.addEventListener('click', (e) => {
    if (!e.target.closest('[data-dropdown]')) {
      closeAllDropdowns();
    }
  });

  // Mobile drawer
  if (mobileToggle && mobileDrawer) {
    function setDrawerOpen(open) {
      mobileToggle.setAttribute('aria-expanded', String(open));
      mobileToggle.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu');
      if (open) {
        mobileDrawer.hidden = false;
        requestAnimationFrame(() => mobileDrawer.classList.add('is-open'));
        document.body.style.overflow = 'hidden';
      } else {
        mobileDrawer.classList.remove('is-open');
        document.body.style.overflow = '';
        mobileDrawer.hidden = true;
      }
    }

    mobileToggle.addEventListener('click', () => {
      const isOpen = mobileToggle.getAttribute('aria-expanded') === 'true';
      setDrawerOpen(!isOpen);
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && mobileToggle.getAttribute('aria-expanded') === 'true') {
        setDrawerOpen(false);
        mobileToggle.focus();
      }
    });

    mobileDrawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => setDrawerOpen(false));
    });
  }

  initAmbientVideos();
}

function initAmbientVideos() {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isMobile = window.innerWidth < 768;
  const videos = [...document.querySelectorAll('[data-ambient-video]')];

  for (const video of videos) {
    const targetSrc = isMobile ? video.dataset.srcMobile : video.dataset.srcDesktop;
    if (targetSrc && video.getAttribute('src') !== targetSrc) {
      video.setAttribute('src', targetSrc);
    }

    const stage = video.closest('.media-stage');
    const toggleBtn = stage?.querySelector('[data-video-toggle]');

    const updateButtonUI = (isPaused) => {
      if (!toggleBtn) return;
      toggleBtn.setAttribute('aria-pressed', String(isPaused));
      toggleBtn.setAttribute('aria-label', isPaused ? 'Play background video' : 'Pause background video');
      toggleBtn.innerHTML = isPaused
        ? '<svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M4 2.5l9 5.5-9 5.5z"/></svg>'
        : '<svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><rect x="3" y="2" width="3.5" height="12" rx="1"/><rect x="9.5" y="2" width="3.5" height="12" rx="1"/></svg>';
    };

    if (reducedMotion) {
      video.pause();
      updateButtonUI(true);
    } else {
      video.play().catch(() => {});
      updateButtonUI(false);
    }

    toggleBtn?.addEventListener('click', () => {
      if (video.paused) {
        video.play().catch(() => {});
        updateButtonUI(false);
      } else {
        video.pause();
        updateButtonUI(true);
      }
    });
  }
}
