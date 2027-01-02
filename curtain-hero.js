(() => {
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let frame = 0;
  function fitHeading(heading) {
    if (!heading) return;
    heading.style.fontSize = '';
    const lines = [...heading.querySelectorAll('.hero-heading-line')];
    const available = Math.min(...lines.map(line => line.clientWidth));
    const required = Math.max(...lines.map(line => line.scrollWidth));
    if (available > 0 && required > available) {
      const size = parseFloat(getComputedStyle(heading).fontSize);
      heading.style.fontSize = (size * available / required * .99) + 'px';
    }
  }
  function queueFit() {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => fitHeading(document.querySelector('[data-hero-heading]')));
  }
  function curtainHero(heading) {
    if (!heading) return;
    heading.classList.add('hero-two-line');
    let index = 0;
    for (const line of heading.querySelectorAll('.hero-heading-line')) {
      const text = line.textContent;
      const highlight = (line.dataset.highlight || '').toLowerCase();
      const fragment = document.createDocumentFragment();
      for (const part of text.split(/(\s+)/)) {
        if (!part) continue;
        if (/^\s+$/.test(part)) { fragment.append(part); continue; }
        const word = document.createElement('span');
        word.className = 'curtain-word';
        if (highlight && part.toLowerCase().replace(/[.,!?]$/, '') === highlight) word.classList.add('hero-word-highlight');
        if (motion.matches) {
          word.textContent = part;
        } else {
          for (const letter of Array.from(part)) {
            const mask = document.createElement('span');
            const glyph = document.createElement('span');
            mask.className = 'curtain-mask';
            glyph.className = 'curtain-glyph';
            glyph.style.setProperty('--i', String(index++));
            glyph.textContent = letter;
            mask.append(glyph);
            word.append(mask);
          }
        }
        fragment.append(word);
      }
      line.replaceChildren(fragment);
    }
    heading.classList.toggle('curtain-hero', !motion.matches);
    queueFit();
  }
  window.curtainHeroHeading = curtainHero;
  curtainHero(document.querySelector('[data-hero-heading]'));
  window.addEventListener('resize', queueFit, { passive: true });
  document.fonts?.ready.then(queueFit);
})();