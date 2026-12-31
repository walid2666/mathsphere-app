/* The tutor (own-work check, similar problems, skill record, computed drawings) is read after the app is on screen, so it does not slow the start. */
(() => {
  const ver = ((document.currentScript || {}).src || '').replace(/^[^?]*/, ''); let on = 0;
  const go = () => { if (on++) return; ['tutor-core', 'tutor-text', 'svtutor', 'svdraw'].forEach(f => { const s = document.createElement('script'); s.src = f + '.js' + ver; s.async = false; document.head.appendChild(s); }); };
  const soon = () => window.requestIdleCallback ? requestIdleCallback(go, { timeout: 1200 }) : setTimeout(go, 400);
  document.readyState === 'complete' ? soon() : window.addEventListener('load', soon); document.addEventListener('pointerdown', go, { once: true, capture: true });
})();
