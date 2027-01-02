(() => {
  const heading = document.querySelector('[data-hero-heading]');
  const control = document.querySelector('[data-heading-control]');
  if (!heading || !control) return;
  const lines = [...heading.querySelectorAll('.hero-heading-line')];
  const phrases = [
    ['Hard problems.', 'Working tech.'],
    ['From insight.', 'To impact.'],
    ['Clear vision.', 'Smarter systems.'],
    ['AML & CFT', 'Unified compliance']
  ];
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let index = 0, timer = 0, inView = true, paused = motion.matches;
  function stop() { clearInterval(timer); timer = 0; }
  function advance() {
    index = (index + 1) % phrases.length;
    lines.forEach((line, i) => { line.textContent = phrases[index][i]; });
    heading.setAttribute('aria-label', phrases[index].join(' '));
    window.curtainHeroHeading?.(heading);
  }
  function sync() {
    stop();
    heading.classList.toggle('is-curtain-paused', paused);
    control.hidden = motion.matches;
    control.setAttribute('aria-pressed', String(paused));
    control.setAttribute('aria-label', paused ? 'Resume heading rotation' : 'Pause heading rotation');
    control.textContent = paused ? '▶ Resume headings' : 'Ⅱ Pause headings';
    if (!paused && inView && !document.hidden) timer = setInterval(advance, 4000);
  }
  control.addEventListener('click', () => { paused = !paused; sync(); });
  motion.addEventListener('change', event => { paused = event.matches; sync(); });
  document.addEventListener('visibilitychange', sync);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => { inView = entry.isIntersecting; sync(); }).observe(heading);
  }
  sync();
})();