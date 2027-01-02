(() => {
  const media = matchMedia('(max-width: 900px)');
  const header = document.querySelector('.site-header');
  const compact = document.getElementById('scroll-header');
  const menu = header?.querySelector('.menu-toggle');
  const nav = header?.querySelector('.nav-links');
  const tools = header?.querySelector('.header-tools');
  const actions = compact?.querySelector('.scroll-header-actions');
  const pause = compact?.querySelector('.ticker-pause');
  if (!header || !compact || !menu || !nav || !tools || !actions || !pause) return;
  const items = [menu, nav, tools, pause];
  const anchors = items.map(item => {
    const anchor = document.createComment('mobile header position');
    item.before(anchor);
    return anchor;
  });
  const panel = document.createElement('div');
  panel.className = 'compact-mobile-panel';
  compact.append(panel);
  function sync() {
    if (media.matches) {
      actions.prepend(menu);
      panel.append(nav, tools, pause);
    } else {
      items.forEach((item, index) => anchors[index].after(item));
      menu.setAttribute('aria-expanded', 'false');
      menu.setAttribute('aria-label', 'Open navigation');
      nav.classList.remove('open');
    }
  }
  media.addEventListener('change', sync);
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && media.matches && nav.classList.contains('open')) {
      menu.click();
      menu.focus();
    }
  });
  sync();
})();