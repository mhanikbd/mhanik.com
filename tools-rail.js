(() => {
  const rail = document.querySelector('[data-tools-rail]');
  const view = rail?.querySelector('.tools-view'), track = rail?.querySelector('.tools-track');
  const items = track ? [...track.querySelectorAll('.tools-group > b, .tool')] : [];
  const tools = items.map((el, i) => el.classList.contains('tool') ? i : -1).filter(i => i >= 0);
  if (!tools.length) return;
  const button = rail.querySelector('.tools-pause');
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const canvas = document.createElement('canvas'), ctx = canvas.getContext('2d');
  canvas.className = 'tools-canvas'; canvas.setAttribute('aria-hidden', 'true'); view.append(canvas);

  const CRUISE = -34, AIM = 140, SWEEP = 760;            // px per second; negative runs right to left
  const TRAVEL = 250, RISE = 90, LAP = 420, REST = 1900; // ms
  const NODE = 36, OVER = 16, FADE = 30, R = NODE / 2, TOP = OVER + 2, LINE = OVER + 46;

  let starts = [], widest = 0, loop = 0, width = 0, offset = 0, velocity = CRUISE;
  let hovering = false, stopped = false, visible = false, holdUntil = 0, pointer = null, drag = null, frame = 0, last = 0;
  let lit = -1, target = -1, hovered = -1, surge = null, sparks = [], crackles = [], nextHop = 0, nextCrackle = 0, colors = null;

  const wrap = (value, size) => ((value % size) + size) % size;
  const place = i => wrap(starts[i] + offset + widest, loop) - widest;
  const centre = i => place(i) + R;
  const draw = () => items.forEach((el, i) => { el.style.transform = `translate3d(${place(i).toFixed(2)}px,0,0)`; });

  function measure() {
    rail.classList.toggle('is-live', !calm.matches);
    button.hidden = calm.matches;
    if (calm.matches) { track.tabIndex = 0; items.forEach(el => { el.style.transform = ''; }); light(-1); return; }
    track.removeAttribute('tabindex'); track.scrollLeft = 0;
    width = view.clientWidth;
    const sizes = items.map(el => el.offsetWidth), total = sizes.reduce((a, b) => a + b, 0), before = loop;
    widest = Math.max(...sizes);
    // On very wide screens the tools spread out so the loop never shows a hole.
    const extra = Math.max(0, width + widest - total) / items.length;
    let x = 0;
    starts = sizes.map(size => { const at = x; x += size + extra; return at; });
    loop = x;
    offset = before ? offset * loop / before : FADE;
    const dpr = Math.min(devicePixelRatio || 1, 2), w = Math.round(width * dpr), h = Math.round(canvas.clientHeight * dpr);
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    draw();
  }
  function readColors() {
    const day = getComputedStyle(document.documentElement).colorScheme.includes('light');
    colors = day ? { core: '#006d85', mid: '#00b8d9', glow: '#00e5ff', alt: '#6366f1', blend: 'source-over' }
      : { core: '#ffffff', mid: '#7df3ff', glow: '#00e5ff', alt: '#8b8dff', blend: 'lighter' };
  }

  // Lightning
  function jagged(a, b, rough) {
    let points = [a, b], size = Math.min(Math.hypot(b.x - a.x, b.y - a.y) * rough, 7);
    for (let pass = 0; pass < 5 && size > .5; pass++, size *= .62) {
      const next = [points[0]];
      for (let i = 1; i < points.length; i++) {
        const p = points[i - 1], q = points[i], dx = q.x - p.x, dy = q.y - p.y, len = Math.hypot(dx, dy) || 1, off = (Math.random() - .5) * 2 * size;
        next.push({ x: (p.x + q.x) / 2 - dy / len * off, y: (p.y + q.y) / 2 + dx / len * off }, q);
      }
      points = next;
    }
    return points;
  }
  function stroke(points, size, color, alpha) {
    ctx.globalAlpha = alpha; ctx.strokeStyle = color; ctx.lineWidth = size;
    ctx.beginPath(); points.forEach((p, i) => i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)); ctx.stroke();
  }
  function bolt(points, strength, scale = 1) {
    stroke(points, 8 * scale, colors.glow, .14 * strength);
    stroke(points, 3.4 * scale, colors.mid, .4 * strength);
    stroke(points, 1.4 * scale, colors.core, .95 * strength);
  }
  function burst(x, y, count) {
    for (let i = 0; i < count; i++) {
      const angle = Math.PI * 2 * Math.random(), speed = 40 + Math.random() * 130;
      sparks.push({ x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, life: 1, fade: 2 + Math.random() * 2, alt: Math.random() < .3 });
    }
  }
  const ring = (i, angle, r) => ({ x: centre(i) + Math.cos(angle) * r, y: TOP + R + Math.sin(angle) * r });
  function light(i) { if (lit === i) return; items[lit]?.classList.remove('is-lit'); lit = i; items[i]?.classList.add('is-lit'); }
  const inView = i => { const x = centre(i); return x > FADE + R && x < width - FADE - R; };

  function strike(i, now) {
    if (i === target && (surge || lit === i)) return;
    const from = target >= 0 ? Math.max(0, Math.min(width, centre(target))) : 0;
    target = i; surge = { start: now, from }; light(-1); crackles = [];
    nextHop = now + TRAVEL + RISE + REST;
  }
  function hop(now) {
    const shown = tools.filter(inView).sort((a, b) => place(a) - place(b));
    if (!shown.length) return;
    strike(shown.find(i => i !== target && target >= 0 && place(i) > place(target)) ?? shown[0], now);
  }
  function drawSurge(now) {
    const age = now - surge.start, x = centre(target), run = Math.min(age / TRAVEL, 1), head = surge.from + (x - surge.from) * run;
    if (age < TRAVEL + 150) {
      const fade = age < TRAVEL ? 1 : 1 - (age - TRAVEL) / 150;
      bolt(jagged({ x: surge.from, y: LINE }, { x: head, y: LINE }, .09), fade);
      stroke(jagged({ x: surge.from, y: LINE }, { x: head, y: LINE }, .14), 1, colors.alt, .8 * fade);
      if (age < TRAVEL) burst(head, LINE, 1);
    }
    const rise = (age - TRAVEL) / RISE, base = TOP + NODE;
    if (rise > 0 && rise < 3) bolt(jagged({ x, y: LINE }, { x, y: LINE + (base - LINE) * Math.min(rise, 1) }, .3), rise < 1 ? 1 : 1 - (rise - 1) / 2);
    if (rise >= 1 && lit !== target) { light(target); burst(x, base, 14); }
    const lap = (age - TRAVEL - RISE) / LAP;
    if (lap > 0 && lap < 1) {
      const end = (1 - (1 - lap) ** 2) * Math.PI;
      for (const side of [1, -1]) for (let i = 0; i < 9; i++) {
        const a = end - i * .11, b = a - .11;
        if (b < 0) break;
        bolt([ring(target, Math.PI / 2 + side * a, R + 1), ring(target, Math.PI / 2 + side * b, R + 1)], (1 - i / 9) * (1 - lap ** 4));
      }
    }
    if (lap >= 1) surge = null;
  }
  function spark(now, dt) {
    ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
    ctx.clearRect(0, 0, width, canvas.clientHeight);
    ctx.globalCompositeOperation = colors.blend; ctx.lineJoin = ctx.lineCap = 'round';
    if (hovered >= 0) strike(hovered, now);
    else if (!surge && !stopped && (now > nextHop || target < 0 || !inView(target))) hop(now);
    if (surge) drawSurge(now);
    else if (lit >= 0 && now > nextCrackle && (!stopped || hovered >= 0)) {
      nextCrackle = now + 220 + Math.random() * 520;
      crackles.push({ at: Math.random() * Math.PI * 2, arc: .5 + Math.random() * .8, end: now + 150 });
    }
    crackles = crackles.filter(c => c.end > now);
    for (const c of crackles) bolt(jagged(ring(lit, c.at, R + 5), ring(lit, c.at + c.arc, R + 5), .24), Math.min((c.end - now) / 90, 1), .7);
    sparks = sparks.filter(s => (s.life -= dt * s.fade) > 0);
    for (const s of sparks) {
      const x = s.x, y = s.y; s.vy += 220 * dt; s.x += s.vx * dt; s.y += s.vy * dt;
      stroke([{ x, y }, { x: s.x + s.vx * .012, y: s.y + s.vy * .012 }], 1.3, s.alt ? colors.alt : colors.mid, s.life);
    }
    ctx.globalAlpha = 1;
  }

  function tick(now) {
    frame = 0;
    if (calm.matches) return;
    const dt = Math.min((now - last) / 1000, .05); last = now;
    if (!drag) {
      const resting = hovering || stopped || now < holdUntil;
      velocity += ((resting ? 0 : CRUISE) - velocity) * (1 - Math.exp(-dt * (resting ? 5 : 2.2)));
      if (resting && Math.abs(velocity) < .5) velocity = 0;
      offset += velocity * dt;
    }
    offset = wrap(offset, loop);
    draw(); spark(now, dt); run();
  }
  function run() { if (!frame && visible && !document.hidden && !calm.matches) frame = requestAnimationFrame(tick); }
  function wake() { last = performance.now(); run(); }

  // Mouse: hovering pauses the rail; sweeping across it pushes the rail the same way. No click needed.
  track.addEventListener('pointerover', event => {
    if (event.pointerType === 'touch') return;
    hovered = items.indexOf(event.target.closest('.tool')); nextCrackle = 0;
  });
  track.addEventListener('pointerleave', event => { if (event.pointerType !== 'touch') { hovering = false; pointer = null; hovered = -1; nextHop = performance.now() + REST; } });
  track.addEventListener('pointermove', event => {
    if (event.pointerType === 'touch') return dragMove(event);
    hovering = true;
    if (!pointer) { pointer = { x: event.clientX, t: event.timeStamp }; return; }
    const dt = Math.max(event.timeStamp - pointer.t, 1), dx = event.clientX - pointer.x;
    if (dt < 12) return;
    pointer = { x: event.clientX, t: event.timeStamp };
    if (dt > 200) return;
    const speed = dx / dt * 1000, push = Math.min(Math.max((Math.abs(speed) - AIM) / (SWEEP - AIM), 0), 1);
    if (push) velocity += (Math.max(-1500, Math.min(1500, speed)) * .9 - velocity) * push * .45;
  });
  // Touch: drag the rail directly, with a little follow-through.
  track.addEventListener('pointerdown', event => { if (event.pointerType === 'touch' && !calm.matches) { drag = { id: event.pointerId, x: event.clientX, t: event.timeStamp }; velocity = 0; } });
  function dragMove(event) {
    if (!drag || event.pointerId !== drag.id) return;
    const dx = event.clientX - drag.x, dt = Math.max(event.timeStamp - drag.t, 1);
    offset += dx; velocity = velocity * .6 + dx / dt * 1000 * .4;
    drag.x = event.clientX; drag.t = event.timeStamp;
  }
  const drop = event => { if (drag && event.pointerId === drag.id) { drag = null; holdUntil = performance.now() + 2000; } };
  addEventListener('pointerup', drop); addEventListener('pointercancel', drop);

  button.addEventListener('click', () => {
    stopped = !stopped; button.toggleAttribute('data-stopped', stopped);
    button.setAttribute('aria-label', stopped ? 'Resume tools rail' : 'Pause tools rail');
  });
  calm.addEventListener('change', () => { measure(); wake(); });
  document.addEventListener('visibilitychange', wake);
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; if (visible) wake(); }).observe(view);
  new ResizeObserver(() => { if (view.clientWidth !== width) measure(); }).observe(view);
  new MutationObserver(() => { readColors(); measure(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'data-font'] });
  document.fonts?.ready.then(measure);
  readColors(); measure();
})();
