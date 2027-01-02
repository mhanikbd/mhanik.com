(() => {
  const viewer = document.querySelector('[data-lab-viewer]');
  const list = viewer?.querySelector('.lab-list');
  const tabs = list ? [...list.querySelectorAll('.lab-tab')] : [], panels = viewer ? [...viewer.querySelectorAll('.lab-panel')] : [];
  if (!tabs.length || tabs.length !== panels.length) return;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  let active = 0, seen = false, timer = 0;
  viewer.classList.add('is-live');
  list.setAttribute('role', 'tablist');

  function play() {
    panels.forEach(panel => panel.classList.remove('is-playing'));
    if (calm.matches || !seen) return;
    void panels[active].offsetWidth;
    panels[active].classList.add('is-playing');
  }
  function select(index, replay = true) {
    const changed = index !== active;
    active = index;
    tabs.forEach((tab, i) => { tab.setAttribute('aria-selected', i === index); tab.tabIndex = i === index ? 0 : -1; });
    panels.forEach((panel, i) => panel.classList.toggle('is-active', i === index));
    // On phones the list scrolls sideways: keep the chosen name in view without moving the page.
    if (list.scrollWidth > list.clientWidth) list.scrollTo({ left: tabs[index].offsetLeft - (list.clientWidth - tabs[index].offsetWidth) / 2, behavior: calm.matches ? 'auto' : 'smooth' });
    if (changed || replay) play();
  }

  // The lab shows each experiment once, then stops. Pointing, tapping or tabbing into it stops the tour for good.
  const stopTour = () => viewer.classList.remove('is-touring');
  if (!calm.matches) viewer.classList.add('is-touring');
  list.addEventListener('animationend', event => {
    if (event.animationName !== 'lab-tour') return;
    if (active === tabs.length - 1) { stopTour(); select(0); } else select(active + 1);
  });
  viewer.addEventListener('pointerenter', event => { if (event.pointerType !== 'touch') stopTour(); });
  viewer.addEventListener('pointerdown', stopTour);
  viewer.addEventListener('focusin', stopTour);

  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => { stopTour(); clearTimeout(timer); select(i); });
    // Resting the pointer on a name is enough; the short wait ignores a pointer that is only passing by.
    tab.addEventListener('pointerenter', event => { if (event.pointerType === 'touch') return; clearTimeout(timer); timer = setTimeout(() => select(i, false), 150); });
    tab.addEventListener('pointerleave', () => clearTimeout(timer));
  });
  list.addEventListener('keydown', event => {
    const move = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[event.key];
    const next = move ? (active + move + tabs.length) % tabs.length : event.key === 'Home' ? 0 : event.key === 'End' ? tabs.length - 1 : -1;
    if (next < 0) return;
    event.preventDefault(); stopTour(); select(next); tabs[next].focus({ preventScroll: true });
  });

  select(0, false);
  if (!('IntersectionObserver' in window)) { seen = true; viewer.classList.add('is-seen'); return; }
  new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting === seen) return;
    seen = entry.isIntersecting; viewer.classList.toggle('is-seen', seen);
    if (seen) play();
  }, { threshold: .3 }).observe(viewer);
})();
