(() => {
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  function prepare(heading) {
    const walker = document.createTreeWalker(heading, NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        if (!node.textContent.trim() || node.parentElement.closest('svg, script, style, .reveal-word')) return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      }
    });
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    for (const node of nodes) {
      const fragment = document.createDocumentFragment();
      for (const part of node.textContent.split(/(\s+)/)) {
        if (!part) continue;
        if (/^\s+$/.test(part)) { fragment.append(part); continue; }
        const mask = document.createElement('span');
        const word = document.createElement('span');
        mask.className = 'reveal-word';
        word.className = 'reveal-word-inner';
        word.textContent = part;
        mask.append(word);
        fragment.append(mask);
      }
      node.replaceWith(fragment);
    }
    return [...heading.querySelectorAll('.reveal-word-inner')];
  }
  function reveal(heading, quick = false, start = true) {
    if (!heading || motion.matches) return;
    heading.classList.remove('reveal-active');
    const words = prepare(heading);
    heading.classList.add('reveal-prepared');
    words.forEach((word, index) => {
      const fraction = words.length > 1 ? index / (words.length - 1) : 0;
      word.style.setProperty('--reveal-delay', (fraction * (quick ? .24 : 1.9)) + 's');
    });
    heading.classList.toggle('reveal-quick', quick);
    if (start) {
      void heading.offsetWidth;
      heading.classList.add('reveal-active');
    }
  }
  window.revealHeading = reveal;
  const headings = document.querySelectorAll('.section-heading h2, .insights-main h2, .consultation-intro h2, .competencies-head h3');
  if (!('IntersectionObserver' in window) || motion.matches) return;
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      void entry.target.offsetWidth;
      entry.target.classList.add('reveal-active');
      observer.unobserve(entry.target);
    }
  }, { threshold: .15, rootMargin: '0px 0px -5% 0px' });
  headings.forEach(heading => { reveal(heading, false, false); observer.observe(heading); });
  motion.addEventListener('change', event => {
    if (event.matches) {
      document.querySelectorAll('.reveal-prepared').forEach(heading => heading.classList.add('reveal-active'));
      observer.disconnect();
    }
  });
})();