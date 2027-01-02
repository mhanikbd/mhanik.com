(() => {
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let frame = 0, phrases = [], lastWidth = -1, reserve = 0, scale = 1, outgoing;
  function renderLine(line, text, highlight) {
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
    line.replaceChildren(ink);
  }
  function applyFit(heading) {
    if (!heading || !reserve) return;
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
    measure.removeAttribute('aria-label');
    measure.setAttribute('aria-hidden', 'true');
    measure.style.cssText = 'position:absolute;visibility:hidden;pointer-events:none;top:0;left:0;width:' + width + 'px;max-width:none;height:auto;';
    heading.parentElement.append(measure);
    const base = parseFloat(getComputedStyle(measure).fontSize);
    scale = 1;
    let baseHeight = 0;
    for (const phrase of phrases) {
      measure.replaceChildren();
      phrase.lines.forEach((text, i) => {
        const line = document.createElement('span');
        line.className = 'hero-heading-line';
        renderLine(line, text, phrase.highlight[i]);
        measure.append(line);
      });
      baseHeight = Math.max(baseHeight, measure.getBoundingClientRect().height);
      for (const line of measure.children) {
        if (line.scrollWidth > 0) scale = Math.min(scale, line.clientWidth / line.scrollWidth);
      }
    }
    if (scale < 1) scale *= .99;
    reserve = Math.ceil(baseHeight * scale);
    measure.remove();
    heading.dataset.baseSize = String(base);
    applyFit(heading);
  }
  function queueFit() {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(fitAllHeadings);
  }
  function renderHeading(heading) {
    if (!heading) return;
    heading.classList.add('hero-three-line');
    for (const line of heading.querySelectorAll('.hero-heading-line')) {
      renderLine(line, line.textContent, line.dataset.highlight || '');
    }
    heading.querySelectorAll('.curtain-word').forEach((word, i) => word.style.setProperty('--word-index', i));
    heading.classList.toggle('curtain-hero', !motion.matches);
    applyFit(heading);
  }
  window.snapshotHeroHeading = heading => {
    if (motion.matches || !heading) return;
    outgoing?.remove();
    const parent = heading.parentElement;
    const bounds = heading.getBoundingClientRect();
    const ghost = heading.cloneNode(true);
    ghost.removeAttribute('data-hero-heading');
    ghost.removeAttribute('aria-label');
    ghost.setAttribute('aria-hidden', 'true');
    ghost.inert = true;
    ghost.classList.remove('curtain-hero', 'is-swapping');
    ghost.classList.add('hero-heading-ghost');
    Object.assign(ghost.style, {
      position: 'absolute', margin: '0', pointerEvents: 'none',
      left: '0', top: '0',
      width: bounds.width + 'px', height: bounds.height + 'px'
    });
    parent.append(ghost);
    // Line the copy up with the live heading, whichever ancestor it is positioned against.
    const placed = ghost.getBoundingClientRect();
    ghost.style.left = (bounds.left - placed.left) + 'px';
    ghost.style.top = (bounds.top - placed.top) + 'px';
    outgoing = ghost;
    heading.classList.add('is-swapping');
    Promise.allSettled(ghost.getAnimations({ subtree: true }).map(animation => animation.finished)).then(() => {
      ghost.remove();
      if (outgoing === ghost) outgoing = null;
    });
  };
  window.curtainHeroHeading = renderHeading;
  window.setHeroHeadingPhrases = list => { phrases = list; queueFit(); };
  const heading = document.querySelector('[data-hero-heading]');
  renderHeading(heading);
  motion.addEventListener('change', () => heading?.classList.toggle('curtain-hero', !motion.matches));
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
