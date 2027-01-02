(() => {
  const section = document.querySelector('.competencies');
  if (!section) return;
  const cards = [...section.querySelectorAll('.competency-card')];
  const title = section.querySelector('[data-competency-title]');
  const detail = section.querySelector('[data-competency-detail]');
  let selected = 0;
  function preview(index) {
    const card = cards[index];
    if (!card) return;
    section.dataset.active = String(index);
    title.textContent = card.querySelector('strong').textContent;
    detail.textContent = card.dataset.detail;
  }
  function select(index) {
    selected = index;
    cards.forEach((item, i) => item.setAttribute('aria-pressed', String(i === index)));
    preview(index);
  }
  cards.forEach((card, index) => {
    card.addEventListener('click', () => select(index));
    card.addEventListener('pointerenter', event => {
      if (event.pointerType === 'mouse') preview(index);
    });
    card.addEventListener('pointerleave', () => preview(selected));
    card.addEventListener('focus', () => preview(index));
    card.addEventListener('blur', () => preview(selected));
  });
  select(0);
})();