(() => {
  const toggle = document.getElementById('interface-sound-toggle');
  if (!toggle) return;
  const ctas = '.button, .scroll-header-cta, .nav-contact, .page-progress-connect, .scroll-cue-button, .text-link, .project-arrow, .social-link, .recent-article a, .to-top, .welcome-guide button[type="submit"]';
  let enabled = true, context, active, hoverTimer = 0;
  try { enabled = localStorage.getItem('mhanik-interface-sounds') !== 'off'; } catch (_) {}
  function updateToggle() {
    toggle.setAttribute('aria-pressed', String(enabled));
    toggle.dataset.tooltip = enabled ? 'Interface sounds on' : 'Interface sounds off';
    toggle.querySelector('.sound-on').hidden = !enabled;
    toggle.querySelector('.sound-off').hidden = enabled;
  }
  async function unlock() {
    if (!enabled) return false;
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) return false;
    try {
      context ||= new Audio();
      if (context.state === 'suspended') await context.resume();
      return context.state === 'running';
    } catch (_) { return false; }
  }
  function stop() {
    if (!active || !context) return;
    const now = context.currentTime;
    active.gain.gain.cancelScheduledValues(now);
    active.gain.gain.setTargetAtTime(.0001, now, .008);
    active.oscillators.forEach(osc => { try { osc.stop(now + .04); } catch (_) {} });
    active = null;
  }
  async function effect(kind) {
    if (!await unlock() || !enabled || document.hidden) return;
    stop();
    const now = context.currentTime;
    const gain = context.createGain();
    gain.gain.setValueAtTime(.0001, now);
    gain.gain.exponentialRampToValueAtTime(kind === 'click' ? .035 : .022, now + .035);
    gain.gain.exponentialRampToValueAtTime(.0001, now + 1);
    gain.connect(context.destination);
    const oscillators = [];
    for (const [multiple, level] of [[1, 1], [2, .18]]) {
      const osc = context.createOscillator();
      const voice = context.createGain();
      osc.type = 'sine';
      const [from, to] = kind === 'click' ? [560, 390] : [370, 490];
      osc.frequency.setValueAtTime(from * multiple, now);
      osc.frequency.exponentialRampToValueAtTime(to * multiple, now + .35);
      voice.gain.value = level;
      osc.connect(voice);
      voice.connect(gain);
      osc.start(now);
      osc.stop(now + 1.01);
      osc.onended = () => { osc.disconnect(); voice.disconnect(); };
      oscillators.push(osc);
    }
    active = { gain, oscillators };
    oscillators[0].addEventListener('ended', () => {
      gain.disconnect();
      if (active?.gain === gain) active = null;
    }, { once: true });
  }
  document.addEventListener('pointerdown', () => { void unlock(); }, { passive: true });
  document.addEventListener('keydown', () => { void unlock(); });
  document.addEventListener('pointerover', event => {
    if (!enabled || event.pointerType !== 'mouse' || !(event.target instanceof Element)) return;
    const target = event.target.closest(ctas);
    if (!target || target.contains(event.relatedTarget)) return;
    clearTimeout(hoverTimer);
    hoverTimer = setTimeout(() => { if (target.isConnected && target.matches(':hover') && context?.state === 'running') void effect('hover'); }, 100);
  });
  document.addEventListener('pointerout', event => {
    if (!(event.target instanceof Element)) return;
    const target = event.target.closest(ctas);
    if (target && !target.contains(event.relatedTarget)) clearTimeout(hoverTimer);
  });
  document.addEventListener('click', event => {
    if (event.target instanceof Element && event.target.closest(ctas)) {
      clearTimeout(hoverTimer);
      void effect('click');
    }
  });
  toggle.addEventListener('click', () => {
    enabled = !enabled;
    try { localStorage.setItem('mhanik-interface-sounds', enabled ? 'on' : 'off'); } catch (_) {}
    if (enabled) void unlock();
    else { clearTimeout(hoverTimer); stop(); }
    updateToggle();
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden) { clearTimeout(hoverTimer); stop(); } });
  updateToggle();
})();