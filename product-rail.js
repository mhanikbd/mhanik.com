(() => {
  const rail = document.querySelector('[data-product-rail]');
  const track = rail?.querySelector('.product-rail-track');
  const cards = track ? [...track.children] : [];
  if (!cards.length) return;
  const pauseButton = rail.querySelector('.rail-pause');
  const still = matchMedia('(prefers-reduced-motion: reduce)');

  const CRUISE = -44;            // px per second; negative runs right to left
  const AIM = 140, SWEEP = 760;  // pointer speed: below AIM the rail stays put so cards are easy to click
  let step = 0, loop = 0, view = 0, offset = 0, velocity = CRUISE;
  let hovering = false, stopped = false, visible = true, holdUntil = 0, glide = 0;
  let pointer = null, drag = null, dragged = false, frame = 0, last = 0;

  const wrap = (value, size) => ((value % size) + size) % size;
  const place = i => wrap(i * step + offset + step, loop) - step;
  const draw = () => cards.forEach((card, i) => { card.style.transform = `translate3d(${place(i).toFixed(2)}px,0,0)`; });

  function measure() {
    rail.classList.add('is-live');
    const style = getComputedStyle(rail);
    const tile = parseFloat(style.getPropertyValue('--tile')), gap = parseFloat(style.getPropertyValue('--gap'));
    view = track.clientWidth;
    const before = step;
    // On very wide screens the cards spread out so the loop never shows a hole.
    step = Math.max(tile + gap, (view + tile + gap) / cards.length);
    loop = step * cards.length;
    offset = before ? offset * step / before : (parseFloat(getComputedStyle(document.documentElement).fontSize) || 16);
    rail.style.setProperty('--rail-height', Math.max(...cards.map(card => card.offsetHeight)) + 20 + 'px');
    draw();
  }

  function tick(now) {
    frame = 0;
    const dt = Math.min((now - last) / 1000, .05); last = now;
    if (!drag) {
      const keyboard = track.contains(document.activeElement) && document.activeElement.matches(':focus-visible');
      const resting = hovering || keyboard || stopped || still.matches || now < holdUntil;
      const target = resting ? 0 : CRUISE;
      velocity += (target - velocity) * (1 - Math.exp(-dt * (resting ? 5 : 2.2)));
      if (Math.abs(velocity) < .5 && resting) velocity = 0;
      offset += velocity * dt;
      if (glide) { const move = still.matches ? glide : glide * (1 - Math.exp(-dt * 7)); offset += move; glide = Math.abs(glide - move) < .5 ? 0 : glide - move; }
    }
    offset = wrap(offset, loop);
    draw();
    run();
  }
  function run() {
    if (frame || !visible || document.hidden) return;
    if (!last) last = performance.now();
    frame = requestAnimationFrame(tick);
  }
  function wake() { last = performance.now(); run(); }

  // Mouse: hovering pauses the rail; sweeping across it pushes the rail the same way. No click needed.
  track.addEventListener('pointerenter', event => {
    if (event.pointerType === 'touch') return;
    hovering = true; pointer = { x: event.clientX, t: event.timeStamp };
  });
  track.addEventListener('pointerleave', event => { if (event.pointerType !== 'touch') { hovering = false; pointer = null; } });
  track.addEventListener('pointermove', event => {
    if (event.pointerType === 'touch') return dragMove(event);
    hovering = true;
    if (!pointer) { pointer = { x: event.clientX, t: event.timeStamp }; return; }
    const dt = Math.max(event.timeStamp - pointer.t, 1), dx = event.clientX - pointer.x;
    if (dt < 12) return;
    pointer = { x: event.clientX, t: event.timeStamp };
    if (dt > 200) return;
    const speed = dx / dt * 1000, push = Math.min(Math.max((Math.abs(speed) - AIM) / (SWEEP - AIM), 0), 1);
    if (push) { glide = 0; velocity += (Math.max(-1500, Math.min(1500, speed)) * .9 - velocity) * push * .45; }
  });

  // Touch: drag the rail directly, with a little follow-through.
  track.addEventListener('pointerdown', event => {
    dragged = false;
    if (event.pointerType === 'touch') { drag = { id: event.pointerId, start: event.clientX, x: event.clientX, t: event.timeStamp }; glide = 0; velocity = 0; }
  });
  function dragMove(event) {
    if (!drag || event.pointerId !== drag.id) return;
    const dx = event.clientX - drag.x, dt = Math.max(event.timeStamp - drag.t, 1);
    if (Math.abs(event.clientX - drag.start) > 7) dragged = true;
    if (dragged) { offset += dx; velocity = velocity * .6 + dx / dt * 1000 * .4; }
    drag.x = event.clientX; drag.t = event.timeStamp;
  }
  const drop = event => { if (drag && event.pointerId === drag.id) { drag = null; holdUntil = performance.now() + 2500; } };
  addEventListener('pointerup', drop); addEventListener('pointercancel', drop);
  track.addEventListener('click', event => { if (dragged) { event.preventDefault(); event.stopPropagation(); dragged = false; } }, true);

  // Bring a card into view when it is chosen from elsewhere on the page or with the keyboard.
  function reveal(card) {
    const x = place(cards.indexOf(card)), edge = Math.min(40, view * .06);
    if (x >= edge && x + card.offsetWidth <= view - edge) return;
    glide = (view - card.offsetWidth) / 2 - x; velocity = 0;
    holdUntil = performance.now() + 4000; wake();
  }
  track.addEventListener('focusin', event => { const card = event.target.closest('.rail-card'); if (card?.matches(':focus-visible')) reveal(card); });
  new MutationObserver(list => {
    const chosen = list.map(item => item.target).find(card => card.getAttribute('aria-selected') === 'true');
    if (chosen) { holdUntil = performance.now() + 4000; reveal(chosen); }
  }).observe(track, { subtree: true, attributes: true, attributeFilter: ['aria-selected'] });
  track.addEventListener('scroll', () => { track.scrollLeft = 0; });

  const syncButton = () => { pauseButton.hidden = still.matches; pauseButton.textContent = stopped ? 'Resume rail' : 'Pause rail'; };
  pauseButton.addEventListener('click', () => { stopped = !stopped; holdUntil = 0; syncButton(); });
  still.addEventListener('change', syncButton);
  document.addEventListener('visibilitychange', wake);
  if ('IntersectionObserver' in window) new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; if (visible) wake(); }).observe(track);
  new ResizeObserver(() => { if (track.clientWidth !== view) measure(); }).observe(track);
  new MutationObserver(measure).observe(document.documentElement, { attributes: true, attributeFilter: ['data-font'] });
  document.fonts?.ready.then(measure);
  measure(); syncButton(); wake();
})();
