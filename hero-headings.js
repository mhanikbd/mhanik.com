(() => {
  const heading = document.querySelector('[data-hero-heading]');
  const control = document.querySelector('[data-heading-control]');
  if (!heading || !control) return;
  const lines = [...heading.querySelectorAll('.hero-heading-line')];
  const phrases = [
    { lines: ['Great to', 'meet you.'], highlight: ['', 'meet'] },
    { lines: ['Business vision.', 'Engineering impact.'], highlight: ['', 'impact'] },
    { lines: ['From discovery to delivery.', 'Built around real needs.'], highlight: ['delivery', ''] },
    { lines: ['Human insight.', 'Intelligent technology.'], highlight: ['', 'technology'] },
    { lines: ['Smarter banking.', 'Unified compliance.'], highlight: ['banking', ''] },
    { lines: ['Product thinking.', 'Enterprise execution.'], highlight: ['', 'execution'] }
  ];
  window.setHeroHeadingPhrases?.(phrases);
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let index = 0, timer = 0, inView = true, paused = motion.matches;
  function stop() { clearTimeout(timer); timer = 0; }
  function tick() { advance(); sync(); }
  function advance() {
    window.snapshotHeroHeading?.(heading);
    index = (index + 1) % phrases.length;
    lines.forEach((line, i) => {
      line.textContent = phrases[index].lines[i];
      line.dataset.highlight = phrases[index].highlight[i];
    });
    heading.setAttribute('aria-label', phrases[index].lines.join(' '));
    window.curtainHeroHeading?.(heading);
  }
  function sync() {
    stop();
    heading.classList.toggle('is-curtain-paused', paused);
    control.hidden = motion.matches;
    control.setAttribute('aria-pressed', String(paused));
    control.setAttribute('aria-label', paused ? 'Resume heading rotation' : 'Pause heading rotation');
    control.textContent = paused ? '▶ Resume headings' : 'Ⅱ Pause headings';
    if (!paused && inView && !document.hidden) timer = setTimeout(tick, 4000);
  }
  control.addEventListener('click', () => { paused = !paused; sync(); });
  motion.addEventListener('change', event => { paused = event.matches; sync(); });
  document.addEventListener('visibilitychange', sync);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => { inView = entry.isIntersecting; sync(); }).observe(heading);
  }
  sync();
})();