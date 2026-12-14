/**
 * Infinite U-Shaped Curved Arc Marquee for Healthcare Compliance Badges
 * Cards glide continuously along a parabolic U-curve from upper-left,
 * dipping level at the center focal point, and sweeping back up to upper-right.
 */
export function initComplianceArc() {
  const stage = document.getElementById('compliance-arc-stage');
  if (!stage) return;

  const cards = [...stage.querySelectorAll('.compliance-badge')];
  if (cards.length === 0) return;

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let offset = 0;
  let lastTime = performance.now();
  let isHovered = false;
  let velocityScale = 1;
  let rafId = 0;

  stage.addEventListener('pointerenter', () => {
    isHovered = true;
  });
  stage.addEventListener('pointerleave', () => {
    isHovered = false;
  });
  stage.addEventListener('focusin', () => {
    isHovered = true;
  });
  stage.addEventListener('focusout', () => {
    isHovered = false;
  });

  function layout(now) {
    const dt = Math.min((now - lastTime) / 1000, 0.05);
    lastTime = now;

    const stageWidth = stage.clientWidth || 1000;
    const isMobile = stageWidth < 680;
    const cardWidth = isMobile ? 184 : 224;
    const gap = isMobile ? 22 : 30;
    const pitch = cardWidth + gap;
    const loopWidth = cards.length * pitch;

    // Smooth velocity easing on hover
    const targetVel = isHovered || reducedMotion.matches ? 0 : 1;
    velocityScale += (targetVel - velocityScale) * Math.min(1, dt * 7);

    const baseSpeed = isMobile ? 42 : 54; // px/sec along the U-arc
    offset = (offset + baseSpeed * velocityScale * dt) % loopWidth;

    const halfSpan = Math.max(stageWidth * 0.48, isMobile ? 240 : 440);
    const arcDepth = isMobile ? 54 : 88;
    const maxTilt = isMobile ? 13 : 18;

    let closestCard = null;
    let closestDist = Infinity;

    for (let i = 0; i < cards.length; i += 1) {
      const card = cards[i];
      let rawX = (((i * pitch - offset) % loopWidth) + loopWidth) % loopWidth;
      if (rawX > loopWidth / 2) rawX -= loopWidth;

      const u = rawX / halfSpan;
      const absU = Math.abs(u);

      if (absU < closestDist) {
        closestDist = absU;
        closestCard = card;
      }

      if (absU > 1.38) {
        card.style.opacity = '0';
        card.style.pointerEvents = 'none';
        continue;
      }

      // Parabolic U-curve: center sits at bottom (+0.42 * arcDepth), left & right sweep upward
      const y = arcDepth * 0.42 - u * u * arcDepth;
      // Tangent angle: left arm slopes down (+deg), center level (0deg), right arm slopes up (-deg)
      const angle = Math.max(-24, Math.min(24, -u * maxTilt));
      const centerProx = Math.max(0, 1 - absU * 0.85);
      const scale = 0.91 + centerProx * 0.13;

      // Smooth fade near both upper tips of the U
      let opacity = 1;
      if (absU > 0.92) {
        opacity = Math.max(0, 1 - (absU - 0.92) / 0.42);
      }

      card.style.transform = `translate3d(${rawX.toFixed(1)}px, ${y.toFixed(1)}px, 0) rotate(${angle.toFixed(2)}deg) scale(${scale.toFixed(3)})`;
      card.style.opacity = opacity.toFixed(3);
      card.style.zIndex = String(Math.round(10 + centerProx * 20));
      card.style.pointerEvents = opacity > 0.25 ? 'auto' : 'none';
    }

    for (let i = 0; i < cards.length; i += 1) {
      cards[i].classList.toggle('is-arc-center', cards[i] === closestCard && closestDist < 0.28);
    }

    if (!reducedMotion.matches) {
      rafId = window.requestAnimationFrame(layout);
    }
  }

  // Initial paint (even when reduced motion is enabled, renders static U-arc)
  layout(performance.now());

  // Re-layout on resize if reduced motion is active
  window.addEventListener('resize', () => {
    if (reducedMotion.matches) {
      layout(performance.now());
    }
  });

  reducedMotion.addEventListener('change', () => {
    window.cancelAnimationFrame(rafId);
    lastTime = performance.now();
    layout(lastTime);
  });
}
