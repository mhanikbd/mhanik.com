(() => {
  const root = document.documentElement;
  const header = document.querySelector('.site-header');
  const toggle = document.getElementById('nav-collapse-toggle');
  if (!header || !toggle) return;
  const desktop = matchMedia('(min-width: 901px)');
  let collapsed = false;
  try { collapsed = localStorage.getItem('mhanik-nav-collapsed') === 'true'; } catch (_) {}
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
    try { localStorage.setItem('mhanik-nav-collapsed', String(collapsed)); } catch (_) {}
    sync();
    window.dispatchEvent(new Event('resize'));
  });
  desktop.addEventListener('change', sync);
  sync();
})();
