(() => {
  const footer = document.querySelector('.horizon-footer');
  if (!footer) return;

  // Current time in Dhaka, so visitors elsewhere know when they are writing.
  const clock = footer.querySelector('[data-dhaka-time]');
  const format = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Dhaka', hour: 'numeric', minute: '2-digit', hour12: true });
  const tick = () => {
    clock.textContent = format.format(new Date());
    setTimeout(tick, 60000 - Date.now() % 60000);
  };
  if (clock) { tick(); clock.closest('[hidden]')?.removeAttribute('hidden'); }

  // The sun rises along the horizon once, the first time the footer is seen.
  if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  footer.classList.add('is-below');
  const observer = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    observer.disconnect();
    footer.classList.add('is-rising');
    footer.classList.remove('is-below');
    setTimeout(() => footer.classList.remove('is-rising'), 2100);
  }, { threshold: .45 });
  observer.observe(footer);
})();
