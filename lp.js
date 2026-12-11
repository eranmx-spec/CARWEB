/* AutoPass – דפי שירות: תנועה, וידאו ועצירה */
(() => {
  const root = document.documentElement;
  root.classList.add('js');
  const KEY = 'autopass_paused';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const videos = [...document.querySelectorAll('video[data-hero]')];
  const toggle = document.getElementById('motionToggle');

  const setVideoBtn = (v, playing) => {
    const b = document.querySelector(`[data-video-btn="${v.id}"]`);
    if (!b) return;
    b.setAttribute('aria-pressed', String(!playing));
    b.setAttribute('aria-label', playing ? 'עצירת הסרטון' : 'הפעלת הסרטון');
    b.innerHTML = playing
      ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 5h4v14H6zM14 5h4v14h-4z"/></svg>'
      : '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>';
  };
  const playAll = () => videos.forEach(v => { const p = v.play(); if (p && p.catch) p.catch(() => {}); });
  const pauseAll = () => videos.forEach(v => v.pause());

  const applyPaused = (paused, save) => {
    root.classList.toggle('paused', paused);
    if (toggle) {
      toggle.setAttribute('aria-pressed', String(paused));
      toggle.querySelector('span').textContent = paused ? 'הפעלת תנועה' : 'עצירת תנועה';
    }
    paused ? pauseAll() : playAll();
    if (save) { try { localStorage.setItem(KEY, paused ? '1' : '0'); } catch (e) {} }
  };

  videos.forEach(v => {
    v.addEventListener('play', () => setVideoBtn(v, true));
    v.addEventListener('pause', () => setVideoBtn(v, false));
    const b = document.querySelector(`[data-video-btn="${v.id}"]`);
    if (b) b.addEventListener('click', () => (v.paused ? v.play() : v.pause()));
    setVideoBtn(v, !v.paused);
  });

  let stored = null;
  try { stored = localStorage.getItem(KEY); } catch (e) {}
  const startPaused = stored === '1' || (stored === null && reduce);
  if (toggle) toggle.addEventListener('click', () => applyPaused(!root.classList.contains('paused'), true));
  applyPaused(startPaused, false);

  // כניסה הדרגתית של אזורים
  const items = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reduce) {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
    items.forEach(i => io.observe(i));
  } else items.forEach(i => i.classList.add('in'));

  const y = document.getElementById('year'); if (y) y.textContent = new Date().getFullYear();
})();
