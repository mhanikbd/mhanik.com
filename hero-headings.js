(() => {
  const heading = document.querySelector('[data-hero-heading]');
  const control = document.querySelector('[data-heading-control]');
  if (!heading || !control) return;
  const phrases = [
    { lines: ['Great to meet', 'you. Let’s build', 'what matters.'], highlight: ['meet', '', 'matters'] },
    { lines: ['Your business', 'needs solutions', 'that work.'], highlight: ['business', '', 'work'] },
    { lines: ['From discovery', 'to delivery,', 'built around you.'], highlight: ['', 'delivery', 'you'] },
    { lines: ['Make complex', 'workflows', 'feel simple.'], highlight: ['', 'workflows', 'simple'] },
    { lines: ['Smarter banking', 'with unified', 'compliance.'], highlight: ['banking', '', 'compliance'] },
    { lines: ['Turn AI ideas', 'into practical', 'everyday tools.'], highlight: ['AI', '', 'tools'] },
    { lines: ['Lead products', 'from first idea', 'to real impact.'], highlight: ['products', '', 'impact'] }
  ];
  const lines = [...heading.querySelectorAll('.hero-heading-line')];
  window.setHeroHeadingPhrases?.(phrases);
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let index = 0, timer = 0, inView = true, paused = motion.matches;
  function sync() {
    clearTimeout(timer);
    heading.classList.toggle('is-curtain-paused', paused);
    control.hidden = motion.matches;
    control.setAttribute('aria-pressed', String(paused));
    control.setAttribute('aria-label', paused ? 'Resume heading rotation' : 'Pause heading rotation');
    control.textContent = paused ? '▶ Resume headings' : 'Ⅱ Pause headings';
    if (!paused && inView && !document.hidden) timer = setTimeout(advance, 4000);
  }
  function advance() {
    window.snapshotHeroHeading?.(heading);
    index = (index + 1) % phrases.length;
    lines.forEach((line, i) => {
      line.textContent = phrases[index].lines[i];
      line.dataset.highlight = phrases[index].highlight[i];
    });
    heading.setAttribute('aria-label', phrases[index].lines.join(' '));
    window.curtainHeroHeading?.(heading);
    sync();
  }
  control.addEventListener('click', () => { paused = !paused; sync(); });
  motion.addEventListener('change', event => { paused = event.matches; sync(); });
  document.addEventListener('visibilitychange', sync);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => { inView = entry.isIntersecting; sync(); }).observe(heading);
  }
  sync();
})();
