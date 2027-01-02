(() => {
  const frame = document.querySelector('.hero-portrait.has-video');
  if (!frame) return;
  const video = frame.querySelector('video');
  const controls = frame.querySelector('.hero-video-controls');
  const play = frame.querySelector('[data-video-play]');
  const sound = frame.querySelector('[data-video-sound]');
  const seek = frame.querySelector('.hero-video-seek');
  if (!video || !controls || !play || !sound || !seek) return;
  const icons = {
    play: '<path d="M8 5v14l11-7z"/>',
    pause: '<path d="M6 5h4v14H6zM14 5h4v14h-4z"/>',
    sound: '<path d="M3 9v6h4l5 4V5L7 9H3zm13.5-1.5v9c1.5-1 2.5-2.5 2.5-4.5s-1-3.5-2.5-4.5z"/>',
    mute: '<path d="M3 9v6h4l5 4V5L7 9H3zm13.4.6 2.1 2.1 2.1-2.1 1.4 1.4-2.1 2.1 2.1 2.1-1.4 1.4-2.1-2.1-2.1 2.1-1.4-1.4 2.1-2.1-2.1-2.1z"/>'
  };
  function icon(button, name) { button.querySelector('svg').innerHTML = icons[name]; }
  function sync() {
    const playing = !video.paused && !video.ended;
    frame.classList.toggle('is-playing', playing && video.readyState >= 2);
    const muted = video.muted || video.volume === 0;
    play.setAttribute('aria-label', playing ? 'Pause video' : 'Play video');
    play.title = playing ? 'Pause video' : 'Play video';
    sound.setAttribute('aria-label', muted ? 'Enable sound' : 'Mute sound');
    sound.title = muted ? 'Enable sound' : 'Mute sound';
    icon(play, playing ? 'pause' : 'play');
    icon(sound, muted ? 'mute' : 'sound');
  }
  function updateProgress() {
    const value = Number.isFinite(video.duration) && video.duration > 0 ? video.currentTime / video.duration * 100 : 0;
    seek.value = String(value);
    seek.style.setProperty('--video-progress', value + '%');
    seek.setAttribute('aria-valuetext', Math.floor(value) + '% played');
  }
  function start() { video.play().catch(sync); }
  play.addEventListener('click', () => {
    if (video.paused || video.ended) {
      video.muted = false;
      video.volume = 1;
      video.currentTime = 0;
      updateProgress();
      start();
    } else {
      video.pause();
    }
  });
  sound.addEventListener('click', () => {
    if (video.muted || video.volume === 0) {
      video.muted = false;
      video.volume = 1;
      video.currentTime = 0;
      updateProgress();
      start();
    } else {
      video.muted = true;
    }
    sync();
  });
  seek.addEventListener('input', () => {
    if (Number.isFinite(video.duration) && video.duration > 0) video.currentTime = Number(seek.value) / 100 * video.duration;
    updateProgress();
  });
  ['play', 'playing', 'pause', 'ended', 'volumechange', 'loadeddata'].forEach(event => video.addEventListener(event, sync));
  ['timeupdate', 'loadedmetadata', 'durationchange', 'seeked'].forEach(event => video.addEventListener(event, updateProgress));
  video.addEventListener('error', () => { controls.hidden = true; frame.classList.remove('video-enhanced'); video.controls = true; });
  frame.classList.add('video-enhanced');
  video.controls = false;
  controls.hidden = false;
  // Audible autoplay is subject to the visitor's browser permissions.
  // Fall back to muted playback when the browser requires a gesture.
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
    video.pause();
  } else {
    video.muted = false;
    video.volume = 1;
    video.play().catch(error => {
      if (error.name === 'NotAllowedError') {
        video.muted = true;
        video.play().catch(sync);
      }
      sync();
    });
  }
  sync();
  updateProgress();
})();