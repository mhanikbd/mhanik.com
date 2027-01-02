(() => {
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  function curtainHero(heading) {
    if (!heading || motion.matches) return;
    let index = 0;
    for (const line of heading.querySelectorAll('.hero-heading-line')) {
      const text = line.textContent;
      const fragment = document.createDocumentFragment();
      for (const part of text.split(/(\s+)/)) {
        if (!part) continue;
        if (/^\s+$/.test(part)) { fragment.append(part); continue; }
        const word = document.createElement('span');
        word.className = 'curtain-word';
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
        fragment.append(word);
      }
      line.replaceChildren(fragment);
    }
    heading.classList.add('curtain-hero');
  }
  window.curtainHeroHeading = curtainHero;
  curtainHero(document.querySelector('[data-hero-heading]'));
})();