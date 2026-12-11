/**
 * Ambient explainer and home-care video controller.
 * Selects viewport-appropriate MP4 sources after layout metrics settle,
 * honors prefers-reduced-motion, and wires accessible play/pause controls.
 */
const PAUSE_ICON =
  '<svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><rect x="3" y="2" width="3.5" height="12" rx="1"/><rect x="9.5" y="2" width="3.5" height="12" rx="1"/></svg>';
const PLAY_ICON =
  '<svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M4.25 2.75a.75.75 0 0 1 1.14-.64l8 4.75a.75.75 0 0 1 0 1.28l-8 4.75a.75.75 0 0 1-1.14-.64V2.75z"/></svg>';

export function initMedia() {
  const videos = [...document.querySelectorAll('video[data-ambient-video]')];
  if (!videos.length) return;

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function pickSource(video) {
    const isMobile = (window.innerWidth || document.documentElement.clientWidth) <= 640;
    return isMobile
      ? (video.dataset.srcMobile || video.dataset.srcDesktop || '')
      : (video.dataset.srcDesktop || video.dataset.srcMobile || '');
  }

  function syncToggleUI(toggle, isPaused) {
    if (!toggle) return;
    toggle.setAttribute('aria-pressed', String(isPaused));
    toggle.setAttribute('aria-label', isPaused ? 'Play video' : 'Pause video');
    toggle.innerHTML = isPaused ? PLAY_ICON : PAUSE_ICON;
  }

  const setupVideos = () => {
    for (const video of videos) {
      const stage = video.closest('.media-stage');
      const toggle = stage?.querySelector('[data-video-toggle]');
      const nextSrc = pickSource(video);

      if (nextSrc && video.getAttribute('src') !== nextSrc) {
        video.setAttribute('src', nextSrc);
      }

      if (reducedMotion) {
        video.pause();
        syncToggleUI(toggle, true);
      } else {
        syncToggleUI(toggle, false);
        const p = video.play();
        if (p && typeof p.catch === 'function') {
          p.catch(() => {
            syncToggleUI(toggle, true);
          });
        }
      }

      toggle?.addEventListener('click', () => {
        if (video.paused) {
          video.play().then(() => syncToggleUI(toggle, false)).catch(() => {});
        } else {
          video.pause();
          syncToggleUI(toggle, true);
        }
      });
    }
  };

  requestAnimationFrame(setupVideos);
}
