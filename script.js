(() => {
  const root = document.documentElement;
  const themeButton = document.querySelector('.theme-toggle');
  const menuButton = document.querySelector('.menu-toggle');
  const nav = document.querySelector('.nav-links');
  let storedTheme = null;
  try {
    storedTheme = localStorage.getItem('mhanik-theme-v2');
  } catch (_) {
    storedTheme = null;
  }

  if (storedTheme === 'light' || storedTheme === 'dark') root.dataset.theme = storedTheme;
  updateThemeLabel();

  themeButton.addEventListener('click', () => {
    const next = root.dataset.theme === 'light' ? 'dark' : 'light';
    root.dataset.theme = next;
    try {
      localStorage.setItem('mhanik-theme-v2', next);
    } catch (_) {
      // Theme switching still works if storage is unavailable for this origin.
    }
    updateThemeLabel();
  });

  menuButton.addEventListener('click', () => {
    const isOpen = menuButton.getAttribute('aria-expanded') === 'true';
    menuButton.setAttribute('aria-expanded', String(!isOpen));
    menuButton.setAttribute('aria-label', isOpen ? 'Open navigation' : 'Close navigation');
    nav.classList.toggle('open', !isOpen);
  });

  nav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
    if (link.hash) {
      sectionLinks.forEach(sectionLink => {
        if (sectionLink === link) sectionLink.setAttribute('aria-current', 'location');
        else sectionLink.removeAttribute('aria-current');
      });
    }
    menuButton.setAttribute('aria-expanded', 'false');
    menuButton.setAttribute('aria-label', 'Open navigation');
    nav.classList.remove('open');
  }));

  const sectionLinks = [...nav.querySelectorAll('a[href^="#"]')];
  const linkedSections = sectionLinks
    .map(link => document.querySelector(link.getAttribute('href')))
    .filter(Boolean);
  if ('IntersectionObserver' in window) {
    const sectionObserver = new IntersectionObserver(entries => {
      const visible = entries
        .filter(entry => entry.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (!visible) return;
      sectionLinks.forEach(link => {
        if (link.hash === `#${visible.target.id}`) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      });
    }, { rootMargin: '-35% 0px -45% 0px', threshold: [0, 0.15, 0.35, 0.6] });
    linkedSections.forEach(section => sectionObserver.observe(section));
  }

  const lendingStages = [
    'Customer onboarding and e-KYC establish the application record.',
    'Credit scoring and screening help assess the application.',
    'Configured product rules and approval workflows guide the decision.',
    'The lifecycle continues through disbursement, repayments and collections.'
  ];
  const lendingDetail = document.getElementById('loan-stage-detail');
  document.querySelectorAll('[data-loan-stage]').forEach(button => {
    button.addEventListener('click', () => {
      const selected = Number(button.dataset.loanStage);
      document.querySelectorAll('[data-loan-stage]').forEach(stage => {
        const active = stage === button;
        stage.classList.toggle('is-active', active);
        stage.setAttribute('aria-pressed', String(active));
      });
      lendingDetail.textContent = lendingStages[selected];
    });
  });

  document.getElementById('year').textContent = new Date().getFullYear();

  function updateThemeLabel() {
    const isLight = root.dataset.theme === 'light';
    themeButton.setAttribute('aria-label', isLight ? 'Switch to dark theme' : 'Switch to light theme');
    themeButton.title = isLight ? 'Switch to dark theme' : 'Switch to light theme';
    themeButton.querySelector('.theme-icon').textContent = isLight ? '☼' : '◐';
    document.querySelector('meta[name="theme-color"]').content = isLight ? '#f5f8fc' : '#060A14';
  }
})();
