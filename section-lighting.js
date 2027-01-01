(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !matchMedia('(pointer: fine)').matches) return;
  const cards = ':is(.about-intro, .about-aside, .case-card, .project-card, .lab-areas, .work-project, .aml-platform)';
  document.querySelectorAll('#about, #work, #products, #ai-lab').forEach(section => {
    section.addEventListener('pointermove', event => {
      const card = event.target.closest(cards);
      if (!card || !section.contains(card)) return;
      const rect = card.getBoundingClientRect();
      card.style.setProperty('--light-x', (event.clientX - rect.left) + 'px');
      card.style.setProperty('--light-y', (event.clientY - rect.top) + 'px');
    }, {passive: true});
  });
})();
