(() => {
  const section = document.querySelector('.competencies');
  if (!section) return;
  const cards = [...section.querySelectorAll('.competency-card')];
  const title = section.querySelector('[data-competency-title]');
  const detail = section.querySelector('[data-competency-detail]');
  function select(index) {
    const card = cards[index];
    if (!card) return;
    section.dataset.active = String(index);
    cards.forEach((item, i) => item.setAttribute('aria-pressed', String(i === index)));
    title.textContent = card.querySelector('strong').textContent;
    detail.textContent = card.dataset.detail;
  }
  cards.forEach((card, index) => card.addEventListener('click', () => select(index)));
  select(0);
})();
