(() => {
  const map = document.querySelector('#lifecycle .lifecycle-map');
  const tabs = map?.querySelector('.lifecycle-tabs'), panel = map?.querySelector('.lifecycle-panel');
  const buttons = tabs ? [...tabs.querySelectorAll('[data-life-stage]')] : [];
  if (!panel || buttons.length < 2) return;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const make = (tag, name, parent) => { const el = document.createElement(tag); el.className = name; el.setAttribute('aria-hidden', 'true'); parent.append(el); return el; };
  const power = make('i', 'circuit-power', tabs), drop = make('i', 'circuit-drop', map), canvas = make('canvas', 'circuit-canvas', map);
  const ctx = canvas.getContext('2d');
  const PAD = 12, TRAVEL = 260, FALL = 130, LAP = 620;

  let nodes = [], box = null, radius = 0, active = Math.max(0, buttons.findIndex(b => b.getAttribute('aria-selected') === 'true'));
  let surge = null, crackles = [], sparks = [], nextCrackle = 0, hovered = -1;
  let visible = false, frame = 0, last = 0, colors = null;

  function measure() {
    const m = map.getBoundingClientRect(), p = panel.getBoundingClientRect(), dpr = Math.min(devicePixelRatio || 1, 2);
    nodes = buttons.map(button => {
      // Centre from layout, not from the animated scale.
      const dot = button.firstElementChild, r = dot.getBoundingClientRect();
      radius = dot.offsetWidth / 2;
      return { x: (r.left + r.right) / 2 - m.left + PAD, y: (r.top + r.bottom) / 2 - m.top + PAD };
    });
    box = { l: p.left - m.left + PAD, t: p.top - m.top + PAD, w: p.width, h: p.height };
    const w = m.width + PAD * 2, h = m.height + PAD * 2;
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) { canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    drop.style.top = nodes[0].y - PAD + radius - 2 + 'px';
  }
  function readColors() {
    const light = getComputedStyle(document.documentElement).colorScheme.includes('light');
    colors = light ? { core: '#006d85', mid: '#00b8d9', glow: '#00e5ff', alt: '#6366f1', blend: 'source-over' }
      : { core: '#ffffff', mid: '#7df3ff', glow: '#00e5ff', alt: '#8b8dff', blend: 'lighter' };
  }

  // A jagged line between two points, by repeated midpoint displacement.
  function jagged(a, b, rough) {
    let points = [a, b], size = Math.min(Math.hypot(b.x - a.x, b.y - a.y) * rough, 24);
    for (let pass = 0; pass < 5 && size > .6; pass++, size *= .56) {
      const next = [points[0]];
      for (let i = 1; i < points.length; i++) {
        const p = points[i - 1], q = points[i], dx = q.x - p.x, dy = q.y - p.y, len = Math.hypot(dx, dy) || 1, off = (Math.random() - .5) * 2 * size;
        next.push({ x: (p.x + q.x) / 2 - dy / len * off, y: (p.y + q.y) / 2 + dx / len * off }, q);
      }
      points = next;
    }
    return points;
  }
  function stroke(points, width, color, alpha) {
    ctx.globalAlpha = alpha; ctx.strokeStyle = color; ctx.lineWidth = width;
    ctx.beginPath(); points.forEach((p, i) => i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)); ctx.stroke();
  }
  function bolt(points, strength, scale = 1) {
    stroke(points, 11 * scale, colors.glow, .13 * strength);
    stroke(points, 4.5 * scale, colors.mid, .38 * strength);
    stroke(points, 1.7 * scale, colors.core, .95 * strength);
  }
  function burst(x, y, count, up) {
    for (let i = 0; i < count; i++) {
      const angle = up ? -Math.PI * Math.random() : Math.PI * 2 * Math.random(), speed = 70 + Math.random() * 250;
      sparks.push({ x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, life: 1, fade: 1.5 + Math.random() * 1.8, alt: Math.random() < .3 });
    }
  }
  // A point on the panel outline, a distance along it from the top-left corner.
  function outline(d) {
    const { l, t, w, h } = box, all = 2 * (w + h); d = ((d % all) + all) % all;
    if (d < w) return { x: l + d, y: t };
    if (d < w + h) return { x: l + w, y: t + d - w };
    if (d < 2 * w + h) return { x: l + w - (d - w - h), y: t + h };
    return { x: l, y: t + h - (d - 2 * w - h) };
  }

  function drawSurge(now) {
    const age = now - surge.start, to = nodes[surge.to], side = Math.sign(surge.to - surge.from) * radius;
    const from = { x: nodes[surge.from].x + side, y: to.y }; // start at the rim, clear of the number
    const reach = Math.min(age / TRAVEL, 1), head = { x: from.x + (to.x - side - from.x) * reach, y: from.y };
    if (surge.from !== surge.to && age < TRAVEL + 170) {
      const fade = age < TRAVEL ? 1 : 1 - (age - TRAVEL) / 170;
      bolt(jagged(from, head, .09), fade);
      stroke(jagged(from, head, .16), 1.2, colors.alt, .8 * fade);
      if (age < TRAVEL && Math.random() < .5) {
        const at = from.x + (head.x - from.x) * Math.random();
        bolt(jagged({ x: at, y: from.y }, { x: at + (Math.random() - .5) * 60, y: from.y + (Math.random() - .5) * 74 }, .22), .55, .6);
      }
      if (age < TRAVEL) burst(head.x, head.y, 2);
    }
    const fall = (age - TRAVEL) / FALL;
    if (fall > 0 && fall < 3.2) {
      const end = to.y + radius + (box.t - to.y - radius) * Math.min(fall, 1), fade = fall < 1 ? 1 : 1 - (fall - 1) / 2.2;
      bolt(jagged({ x: to.x, y: to.y + radius }, { x: to.x, y: end }, .24), fade);
    }
    if (fall >= 1 && !surge.struck) { surge.struck = true; burst(to.x, box.t, 30, true); }
    const lap = (age - TRAVEL - FALL) / LAP;
    if (lap > 0 && lap < 1) {
      ctx.lineCap = 'butt';
      const half = box.w + box.h, eased = 1 - (1 - lap) ** 2, tail = half * .2;
      for (const side of [1, -1]) {
        for (let i = 0; i < 16; i++) {
          const a = eased * half - tail * i / 16, b = eased * half - tail * (i + 1) / 16;
          if (b < 0) break;
          const origin = to.x - box.l, strength = (1 - i / 16) * (1 - lap ** 4);
          bolt([outline(origin + side * a), outline(origin + side * b)], strength);
        }
      }
    }
    ctx.lineCap = 'round';
    if (age > TRAVEL + FALL + LAP) surge = null;
  }

  function tick(now) {
    frame = 0;
    const dt = Math.min((now - last) / 1000, .05); last = now;
    ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.globalCompositeOperation = colors.blend; ctx.lineJoin = ctx.lineCap = 'round';
    // A pulse of current keeps running along the powered wire.
    if (!surge && active > 0) {
      const t = (now % 2100) / 2100, x = nodes[0].x + (nodes[active].x - nodes[0].x) * t, y = nodes[0].y;
      const nearDot = Math.min(...nodes.map(n => Math.abs(n.x - x))) < radius;
      if (!nearDot) bolt(jagged({ x: Math.max(nodes[0].x, x - 46), y }, { x, y }, .07), .8, .8);
    }
    if (surge) drawSurge(now);
    // Small arcs crawl around the live terminal, and the one under the pointer.
    if (now > nextCrackle) {
      nextCrackle = now + 260 + Math.random() * 620;
      for (const index of hovered >= 0 && hovered !== active ? [active, hovered] : [active]) {
        if (surge && index === active) continue;
        const start = Math.random() * Math.PI * 2, r = radius * 1.16 + 5, n = nodes[index], arc = .5 + Math.random() * .8;
        const at = angle => ({ x: n.x + Math.cos(angle) * r, y: n.y + Math.sin(angle) * r });
        crackles.push({ a: at(start), m: at(start + arc / 2), b: at(start + arc), end: now + 150 });
      }
    }
    crackles = crackles.filter(c => c.end > now);
    for (const c of crackles) bolt([...jagged(c.a, c.m, .2), ...jagged(c.m, c.b, .2)], Math.min((c.end - now) / 90, 1), .62);
    sparks = sparks.filter(s => (s.life -= dt * s.fade) > 0);
    for (const s of sparks) {
      const x = s.x, y = s.y; s.vy += 340 * dt; s.x += s.vx * dt; s.y += s.vy * dt;
      stroke([{ x, y }, { x: s.x + s.vx * .012, y: s.y + s.vy * .012 }], 1.6, s.alt ? colors.alt : colors.mid, s.life);
    }
    ctx.globalAlpha = 1;
    run();
  }
  function run() { if (!frame && visible && !document.hidden && !calm.matches) frame = requestAnimationFrame(tick); }
  function wake() { last = performance.now(); run(); }

  function paint(index) {
    map.style.setProperty('--charge', index / (buttons.length - 1));
    buttons.forEach((button, i) => button.classList.toggle('is-charged', i < index));
  }
  function energise(index) {
    const from = active; active = index; paint(index);
    if (calm.matches || !visible) return;
    measure();
    surge = { start: performance.now(), from, to: index, struck: false };
    const wait = TRAVEL;
    drop.animate([{ transform: 'scaleY(0)' }, { transform: 'scaleY(1)' }], { duration: FALL, delay: wait, fill: 'backwards', easing: 'ease-in' });
    const [kicker, title, copy, work] = panel.children, land = wait + FALL;
    // The title strikes like a tube lighting up; the rest follows it in.
    title.animate([{ opacity: 0, filter: 'blur(7px)' }, { opacity: .9, filter: 'blur(1px)', offset: .22 }, { opacity: .35, filter: 'blur(3px)', offset: .38 }, { opacity: 1, filter: 'blur(0)' }], { duration: 430, delay: land, fill: 'backwards' });
    for (const [el, later] of [[kicker, 0], [copy, 110]]) el.animate([{ opacity: 0, transform: 'translateX(-10px)' }, { opacity: 1, transform: 'none' }], { duration: 300, delay: land + later, fill: 'backwards', easing: 'ease-out' });
    [...work.children].forEach((tag, i) => tag.animate([{ opacity: 0, transform: 'scale(.86)', borderColor: '#00e5ff', boxShadow: '0 0 22px #00e5ff' }, { opacity: 1, transform: 'none', borderColor: '#00e5ff', boxShadow: '0 0 14px #00e5ff99', offset: .45 }, { opacity: 1, transform: 'none', boxShadow: '0 0 0 #00e5ff00' }], { duration: 620, delay: land + 130 + i * 85, fill: 'backwards', easing: 'ease-out' }));
    wake();
  }

  new MutationObserver(() => {
    const index = buttons.findIndex(button => button.getAttribute('aria-selected') === 'true');
    if (index >= 0 && index !== active) energise(index);
  }).observe(tabs, { subtree: true, attributes: true, attributeFilter: ['aria-selected'] });
  buttons.forEach((button, i) => {
    button.addEventListener('pointerenter', () => { hovered = i; nextCrackle = 0; });
    button.addEventListener('pointerleave', () => { if (hovered === i) hovered = -1; });
  });
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; if (visible) { measure(); wake(); } }, { threshold: .15 }).observe(map);
  new ResizeObserver(measure).observe(map);
  new MutationObserver(readColors).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  document.addEventListener('visibilitychange', wake); calm.addEventListener('change', wake);
  readColors(); paint(active); measure();
})();
