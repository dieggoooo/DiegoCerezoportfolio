// Shared behaviour for every page.
(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  document.querySelectorAll('[data-year]').forEach(el => { el.textContent = new Date().getFullYear(); });

  // Reveal on scroll
  const reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reduced) {
    const io = new IntersectionObserver(entries => {
      entries.forEach(en => {
        if (en.isIntersecting) { en.target.classList.add('is-visible'); io.unobserve(en.target); }
      });
    }, { threshold: 0.06, rootMargin: '0px 0px -5% 0px' });
    reveals.forEach(el => io.observe(el));
  } else {
    reveals.forEach(el => el.classList.add('is-visible'));
  }

  // Pill nav hides while scrolling down, comes back on scroll up
  const nav = document.querySelector('.pill-nav');
  if (nav) {
    let last = scrollY;
    addEventListener('scroll', () => {
      const y = scrollY;
      nav.classList.toggle('is-hidden', y > last && y > 240);
      last = y;
    }, { passive: true });
  }

  // Looping videos: honour reduced motion, and only play while on screen
  const vids = document.querySelectorAll('video[autoplay]');
  if (reduced) {
    vids.forEach(v => { v.removeAttribute('autoplay'); v.pause(); v.controls = true; });
  } else if ('IntersectionObserver' in window) {
    const vio = new IntersectionObserver(entries => {
      entries.forEach(en => { en.isIntersecting ? en.target.play().catch(() => {}) : en.target.pause(); });
    }, { threshold: 0.2 });
    vids.forEach(v => vio.observe(v));
  }

  // Copy email buttons
  document.querySelectorAll('[data-copy]').forEach(btn => {
    btn.addEventListener('click', async () => {
      const label = btn.textContent;
      try { await navigator.clipboard.writeText(btn.dataset.copy); btn.textContent = 'Copied'; }
      catch { btn.textContent = btn.dataset.copy; }
      setTimeout(() => { btn.textContent = label; }, 1600);
    });
  });
})();
