(() => {
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let frame = 0, phrases = [], lastWidth = -1, reserve = 0;
  const scales = new Map();
  function renderLine(line, text, highlight, index) {
    const fragment = document.createDocumentFragment();
    for (const part of text.split(/(\s+)/)) {
      if (!part) continue;
      if (/^\s+$/.test(part)) { fragment.append(part); continue; }
      const word = document.createElement('span');
      word.className = 'curtain-word';
      if (highlight && part.toLowerCase().replace(/[.,!?]$/, '') === highlight.toLowerCase()) word.classList.add('hero-word-highlight');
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
    return index;
  }
  function applyFit(heading) {
    if (!heading || !reserve) return;
    const scale = scales.get(heading.getAttribute('aria-label')) || 1;
    heading.style.fontSize = scale < 1 ? (parseFloat(heading.dataset.baseSize) * scale) + 'px' : '';
    heading.style.height = reserve + 'px';
  }
  function fitAllHeadings() {
    const heading = document.querySelector('[data-hero-heading]');
    if (!heading || !phrases.length) return;
    const width = heading.getBoundingClientRect().width;
    if (!width) return;
    const measure = heading.cloneNode(false);
    measure.classList.add('hero-measure');
    // Keep the heading attribute for identical typography.
    measure.removeAttribute('aria-label');
    measure.setAttribute('aria-hidden', 'true');
    measure.style.cssText = 'position:absolute;visibility:hidden;pointer-events:none;top:0;left:0;width:' + width + 'px;max-width:none;height:auto;';
    heading.parentElement.append(measure);
    const base = parseFloat(getComputedStyle(measure).fontSize);
    scales.clear();
    reserve = 0;
    for (const phrase of phrases) {
      measure.replaceChildren();
      phrase.lines.forEach((text, i) => {
        const line = document.createElement('span');
        line.className = 'hero-heading-line';
        renderLine(line, text, phrase.highlight[i], 0);
        measure.append(line);
      });
      reserve = Math.max(reserve, measure.getBoundingClientRect().height);
      let ratio = 1;
      for (const line of measure.children) {
        if (line.scrollWidth > 0) ratio = Math.min(ratio, line.clientWidth / line.scrollWidth);
      }
      scales.set(phrase.lines.join(' '), ratio < 1 ? ratio * .99 : 1);
    }
    measure.remove();
    heading.dataset.baseSize = String(base);
    applyFit(heading);
  }
  function queueFit() {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(fitAllHeadings);
  }
  function curtainHero(heading) {
    if (!heading) return;
    heading.classList.add('hero-two-line');
    let index = 0;
    for (const line of heading.querySelectorAll('.hero-heading-line')) {
      index = renderLine(line, line.textContent, line.dataset.highlight || '', index);
    }
    heading.classList.toggle('curtain-hero', !motion.matches);
    applyFit(heading);
  }
  window.curtainHeroHeading = curtainHero;
  window.setHeroHeadingPhrases = list => { phrases = list; queueFit(); };
  const heading = document.querySelector('[data-hero-heading]');
  curtainHero(heading);
  if (heading && 'ResizeObserver' in window) {
    new ResizeObserver(([entry]) => {
      if (entry.contentRect.width !== lastWidth) {
        lastWidth = entry.contentRect.width;
        queueFit();
      }
    }).observe(heading.parentElement);
  }
  window.addEventListener('resize', queueFit, { passive: true });
  document.fonts?.ready.then(queueFit);
  document.fonts?.addEventListener('loadingdone', queueFit);
  new MutationObserver(queueFit).observe(document.documentElement, { attributes: true, attributeFilter: ['data-font'] });
})();