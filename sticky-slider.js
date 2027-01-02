(() => {
  const header = document.getElementById('scroll-header');
  const current = header?.querySelector('[data-sticky-mode="current"]');
  const profile = header?.querySelector('[data-sticky-mode="profile"]');
  const ticker = header?.querySelector('[data-sticky-mode="headlines"]');
  const runner = header?.querySelector('.ticker-headline');
  const accessible = header?.querySelector('.ticker-accessible');
  const pause = header?.querySelector('.ticker-pause');
  if (!header || !current || !profile || !ticker || !runner || !accessible || !pause) return;
  const headlines = [
    'Forward deployed engineering',
    'AI-driven technology',
    'Built from the ground up in product leadership',
    'Builder to leader',
    'Consulting in forward deployed engineering and transformation',
    'Let’s talk about an idea that becomes a unicorn',
    'You are just one click away from starting a conversation'
  ];
  const highlightWords = /\b(?:engineering|AI|technology|product|leadership|leader|transformation|unicorn|conversation)\b/gi;
  function renderHeadline(phrase, length) {
    const fragment = document.createDocumentFragment();
    let cursor = 0;
    for (const match of phrase.matchAll(highlightWords)) {
      if (match.index >= length) break;
      fragment.append(phrase.slice(cursor, match.index));
      const emphasis = document.createElement('span');
      emphasis.className = 'ticker-emphasis';
      const end = Math.min(match.index + match[0].length, length);
      emphasis.textContent = phrase.slice(match.index, end);
      fragment.append(emphasis);
      cursor = end;
    }
    fragment.append(phrase.slice(cursor, length));
    runner.replaceChildren(fragment);
  }
  const compact = matchMedia('(max-width: 650px)');
  const shortHeadlines = headlines.flatMap(phrase => {
    const parts = [];
    let part = '';
    for (const word of phrase.split(' ')) {
      if (part && (part + ' ' + word).length > 24) { parts.push(part); part = ''; }
      part = part ? part + ' ' + word : word;
    }
    if (part) parts.push(part);
    return parts;
  });
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let paused = motion.matches, started = false, index = 0;
  let slideTimer = 0, typeTimer = 0, idleTimer = 0, mode = 'current';
  function stopSlide() {
    clearTimeout(slideTimer);
    clearTimeout(typeTimer);
  }
  function setMode(next) {
    stopSlide();
    mode = next;
    current.hidden = next !== 'current';
    profile.hidden = next !== 'profile';
    ticker.hidden = next !== 'headlines';
    header.dataset.stickyMode = next;
  }
  function headline() {
    if (paused || document.hidden || !started) return;
    setMode('headlines');
    const phrases = compact.matches ? shortHeadlines : headlines;
    const phrase = phrases[index % phrases.length];
    index = (index + 1) % phrases.length;
    accessible.textContent = phrase;
    runner.textContent = '';
    runner.classList.remove('is-complete');
    let position = 0;
    function stream() {
      if (mode !== 'headlines' || paused || document.hidden) return;
      position++;
      renderHeadline(phrase, position);
      if (position < phrase.length) {
        typeTimer = setTimeout(stream, 48);
      } else {
        runner.classList.add('is-complete');
        slideTimer = setTimeout(headline, 2800);
      }
    }
    stream();
  }
  function rest() {
    if (paused || document.hidden || !started) return;
    setMode('current');
    slideTimer = setTimeout(() => {
      setMode('profile');
      slideTimer = setTimeout(headline, 3000);
    }, 3000);
  }
  function onScroll() {
    if (window.scrollY <= 96 || !header.classList.contains('is-visible')) {
      started = false;
      clearTimeout(idleTimer);
      setMode('current');
      return;
    }
    started = true;
    if (paused || document.hidden) return;
    if (mode !== 'headlines') headline();
    clearTimeout(idleTimer);
    idleTimer = setTimeout(rest, 10000);
  }
  function syncPause() {
    pause.setAttribute('aria-pressed', String(paused));
    pause.setAttribute('aria-label', paused ? 'Resume header slider' : 'Pause header slider');
    pause.title = paused ? 'Resume header slider' : 'Pause header slider';
  }
  pause.addEventListener('click', () => {
    paused = !paused;
    syncPause();
    clearTimeout(idleTimer);
    if (paused) setMode('current');
    else if (started) { headline(); idleTimer = setTimeout(rest, 10000); }
  });
  document.addEventListener('visibilitychange', () => {
    clearTimeout(idleTimer);
    if (document.hidden) setMode('current');
    else if (started && !paused) { headline(); idleTimer = setTimeout(rest, 10000); }
  });
  motion.addEventListener('change', event => {
    if (event.matches) { paused = true; clearTimeout(idleTimer); setMode('current'); syncPause(); }
  });
  window.addEventListener('scroll', onScroll, {passive: true});
  syncPause();
  setMode('current');
  if (window.scrollY > 96) onScroll();
})();