(() => {
  const root = document.documentElement;
  const header = document.querySelector('.site-header');
  const toggle = document.getElementById('nav-collapse-toggle');
  if (!header || !toggle) return;
  const desktop = matchMedia('(min-width: 901px)');
  // Starts collapsed; stays open only for visitors who opened it themselves. The inline script in index.html matches this.
  const key = 'mhanik-nav-v2';
  let collapsed = true;
  try { collapsed = localStorage.getItem(key) !== 'open'; } catch (_) {}
  function sync() {
    const active = desktop.matches && collapsed;
    root.classList.toggle('nav-collapsed', active);
    toggle.setAttribute('aria-expanded', String(!active));
    toggle.setAttribute('aria-label', active ? 'Expand navigation' : 'Collapse navigation');
    toggle.title = active ? 'Expand navigation' : 'Collapse navigation';
    for (const item of header.children) {
      if (item !== toggle) item.inert = active;
    }
  }
  toggle.addEventListener('click', () => {
    collapsed = !collapsed;
    try { localStorage.setItem(key, collapsed ? 'collapsed' : 'open'); } catch (_) {}
    sync();
    window.dispatchEvent(new Event('resize'));
  });
  desktop.addEventListener('change', sync);
  sync();
})();
