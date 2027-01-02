(() => {
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let frame = 0, phrases = [], lastWidth = -1, reserve = 0;
  const scales = new Map();
  function renderLine(line, text, highlight, index) {
    const ink = document.createElement('span');
    ink.className = 'hero-line-ink';
    for (const part of text.split(/(\s+)/)) {
      if (!part) continue;
      if (/^\s+$/.test(part)) { ink.append(part); continue; }
      const word = document.createElement('span');
      word.className = 'curtain-word';
      if (highlight && part.toLowerCase().replace(/[.,!?]$/, '') === highlight.toLowerCase()) word.classList.add('hero-word-highlight');
      word.textContent = part;
      ink.append(word);
    }
    line.style.setProperty('--line-delay', (index * .009) + 's');
    line.style.setProperty('--line-duration', Math.min(.55, text.length * .025) + 's');
    line.style.setProperty('--line-steps', String(Math.max(1, text.length)));
    line.replaceChildren(ink);
    return index + text.length + 1;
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
  let outgoing;
  window.snapshotHeroHeading = heading => {
    if (motion.matches || !heading) return;
    outgoing?.remove();
    const parent = heading.parentElement;
    const bounds = heading.getBoundingClientRect();
    const origin = parent.getBoundingClientRect();
    const ghost = heading.cloneNode(true);
    ghost.removeAttribute('data-hero-heading');
    ghost.removeAttribute('aria-label');
    ghost.setAttribute('aria-hidden', 'true');
    ghost.inert = true;
    ghost.classList.remove('curtain-hero');
    ghost.classList.add('hero-heading-ghost');
    Object.assign(ghost.style, {
      position: 'absolute', margin: '0', pointerEvents: 'none',
      left: (bounds.left - origin.left) + 'px', top: (bounds.top - origin.top) + 'px',
      width: bounds.width + 'px', height: bounds.height + 'px'
    });
    parent.append(ghost);
    outgoing = ghost;
    setTimeout(() => { ghost.remove(); if (outgoing === ghost) outgoing = null; }, 750);
  };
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