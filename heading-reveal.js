// Section headings: words rise in as a quick wave, and leave the same way when the heading scrolls off.
(() => {
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const headings = document.querySelectorAll('.section-heading h2, .insights-main h2, .consultation-intro h2, .competencies-head h3');
  if (!('IntersectionObserver' in window) || calm.matches) return;
  function prepare(heading) {
    const walker = document.createTreeWalker(heading, NodeFilter.SHOW_TEXT, {
      acceptNode: node => node.textContent.trim() && !node.parentElement.closest('svg, script, style, .reveal-word') ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT
    });
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    for (const node of nodes) {
      const fragment = document.createDocumentFragment();
      for (const part of node.textContent.split(/(\s+)/)) {
        if (!part) continue;
        if (/^\s+$/.test(part)) { fragment.append(part); continue; }
        const word = document.createElement('span');
        word.className = 'reveal-word'; word.textContent = part;
        fragment.append(word);
      }
      node.replaceWith(fragment);
    }
    // The whole wave takes the same short time however long the heading is.
    const words = [...heading.querySelectorAll('.reveal-word')];
    words.forEach((word, i) => word.style.setProperty('--wave', words.length > 1 ? Math.min(i * .2, i / (words.length - 1)) : 0));
  }
  const observer = new IntersectionObserver(entries => {
    for (const { target, isIntersecting, boundingClientRect } of entries) {
      // Words come from, and go back to, the side of the screen they are nearest.
      target.style.setProperty('--away', boundingClientRect.top < innerHeight / 2 ? '-.45em' : '.45em');
      target.classList.toggle('is-shown', isIntersecting);
    }
  }, { rootMargin: '-96px 0px -10% 0px' });
  headings.forEach(heading => { prepare(heading); observer.observe(heading); });
  calm.addEventListener('change', event => { if (event.matches) { observer.disconnect(); headings.forEach(heading => heading.classList.add('is-shown')); } });
})();
