export function initWorkflows() {
  const cards = [...document.querySelectorAll('[data-workflow-list] .workflow-card')];
  if (!cards.length) return;

  function setActive(target) {
    for (const card of cards) {
      const isSelected = card === target;
      card.classList.toggle('is-active', isSelected);
      card.setAttribute('aria-expanded', String(isSelected));
    }
  }

  for (const card of cards) {
    card.addEventListener('click', () => setActive(card));
    card.addEventListener('focus', () => setActive(card));
    card.addEventListener('mouseenter', () => {
      if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
        setActive(card);
      }
    });
  }
}
