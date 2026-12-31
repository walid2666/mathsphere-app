/* Everything under a solution stands in closed blocks (Walid 2026-12-31): a tap opens what is in the block right under it, another tap closes it.
   The boxes themselves (svtutor.js, svtalk.js, kidask.js, svrate.js, the last action bar) stay where they were, direct children of the page: only a heading is put before each one.
   Read last (tutor-load.js), so that its actionBar runs after all the others. A new box under the solution: add a line in list(). */
(() => {
  const S = window.Solver; if (!S || !S.actionBar || S._fold) return; S._fold = 1;
  const LG = ['ar', 'en', 'fr', 'es', 'pt'], T = (...a) => a[Math.max(0, LG.indexOf(S.lang))] || a[1];
  const el = (t, c, x) => { const n = document.createElement(t); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  let open = {}, again = 0, uid = 0; // what is open: kept when the same solution is drawn again (font, language), forgotten with a new one
  const rated = () => { const r = S.last, e = r && r._at && S.hist().find(x => x.at === r._at), n = e && e.rate; return n ? T('تقييمك: ' + n + ' من 10', 'Your rating: ' + n + ' out of 10', 'Ta note : ' + n + ' sur 10', 'Tu puntuación: ' + n + ' de 10', 'A tua avaliação: ' + n + ' em 10') : ''; };
  const plain = n => { const c = n && n.cloneNode(true); if (!c) return ''; c.querySelectorAll('.mw-new').forEach(x => x.remove()); return c.textContent.replace(/^[^\p{L}\p{N}]+/u, '').trim(); };

  function fold(key, box, icon, title, o) {
    if (!box || box._fd) return; box._fd = 1; box.classList.add('fd-b'); box.id = box.id || 'fd-' + (++uid);
    const h = el('button', 'fd-h'), tx = el('span', 'fd-t'), sub = el('small', 'fd-s'); h.type = 'button'; h.dir = S.lang === 'ar' ? 'rtl' : 'ltr'; h.setAttribute('aria-controls', box.id);
    const ic = el('span', 'fd-i', icon), ar = el('i', 'fd-a'); ic.setAttribute('aria-hidden', 'true'); ar.setAttribute('aria-hidden', 'true');
    const line = el('span', 'fd-l'); line.append(el('b', '', title)); if (o.badge) line.append(' ', o.badge); tx.append(line, sub); h.append(ic, tx, ar);
    // the box after the heading: a font change puts the pupil's own old box back in its place
    const now = () => h.nextElementSibling || box, note = () => { sub.textContent = o.sub ? o.sub(now()) || '' : ''; };
    const paint = () => { const on = !!open[key], b = now(); h.setAttribute('aria-expanded', String(on)); h.classList.toggle('on', on); b.classList.toggle('fd-off', !on); note(); };
    h.onclick = e => {
      e.stopPropagation(); const on = open[key] = !open[key], b = now(); paint(); if (!on) { b.classList.remove('fd-pop'); return; }
      b.classList.add('fd-pop'); if (o.badge) { o.badge.remove(); if (window.MWNew) MWNew.seen(o.key); }
      if (o.open) o.open(b); b.querySelectorAll('textarea').forEach(t => { if (t.scrollHeight > t.clientHeight + 4) t.style.height = Math.min(200, t.scrollHeight + 4) + 'px'; }); see(h, b);
    };
    box.before(h); box.addEventListener('click', () => setTimeout(note)); paint();
  }
  // what has just opened comes into sight, and its heading stays in sight
  function see(h, b) {
    let c = h.parentElement; while (c && !(c.scrollHeight > c.clientHeight + 4 && /auto|scroll/.test(getComputedStyle(c).overflowY))) c = c.parentElement; if (!c) return;
    const v = c.getBoundingClientRect(), bar = document.querySelector('.mw-tabbar'), t = bar && bar.getBoundingClientRect(), end = t && t.height ? Math.min(v.bottom, t.top) : v.bottom; // the bar at the bottom covers the page
    const d = Math.min(b.getBoundingClientRect().bottom + 12 - end, h.getBoundingClientRect().top - Math.max(0, v.top) - 90);
    if (d > 0) c.scrollBy({ top: d, behavior: window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  }

  function list() {
    const M = S.mainOut, q = s => M.querySelector(':scope>' + s), bad = (n, key) => { const b = n && n.querySelector('.mw-new'); return b ? { badge: b, key } : {}; };
    M.classList.add('fd-on'); // the sheet ends where the solution ends: filled up to the height of the page it would grow, and move what is on screen, with every tap
    const first = q('.tt') || q('.sv-talk') || q('.sv-rate'), day = q('.sv-day-l'); if (first && day) first.before(day); // the day's count stands before the blocks, not between them
    let n = q('.tt'), h; if (n) { h = n.querySelector('.tt-hd'); fold('learn', n, '🎓', plain(h), bad(h, 'tutor')); }
    n = q('.sv-talk'); if (n) { h = n.querySelector('.sv-rate-h'); fold('talk', n, '💬', plain(h), bad(h, 'solvetalk')); }
    // the picture: the tap that opens the block also asks for the drawing, once; the button inside is for another try
    M.querySelectorAll('.ks-btn:not(.ks-must)').forEach((k, i) => { const b = k.querySelector(':scope>button'); fold('pic' + i, k, '🖼️', b ? plain(b) : T('التوضيح بصورة', 'Explained with a picture', 'Expliqué avec un dessin', 'Explicado con un dibujo', 'Explicado com um desenho'), Object.assign(bad(b, 'stepdraw'), { sub: x => { const p = x.querySelector('.ks-half'); return p && !x.querySelector('.ks-ask') ? p.textContent : ''; }, open: x => { const g = x.querySelector(':scope>button'); if (!g || g.hidden || x.querySelector('.ks-ask')) return; g.click(); const w = new MutationObserver(() => { if (g.disabled) return; w.disconnect(); if (x.isConnected && !x.classList.contains('fd-off')) see(x.previousElementSibling, x); }); w.observe(x, { childList: true, subtree: true, attributes: true }); } })); });
    n = q('.sv-rate'); if (n) { h = n.querySelector('.sv-rate-h'); fold('rate', n, '⭐', plain(h), Object.assign(bad(h, 'solrate'), { sub: rated })); }
    n = q('.sv-actions.bottom'); if (n && n.children.length > 1) { const x = el('div', 'sv-actions fd-x'); while (n.children.length > 1) x.append(n.firstElementChild); n.before(x); fold('save', x, '📤', T('حفظ الحل ومشاركته', 'Save and share the solution', 'Enregistrer et partager la solution', 'Guardar y compartir la solución', 'Guardar e partilhar a resolução'), {}); } // «clear all» stays outside
  }
  const run = () => { try { list(); } catch (e) { window.console && console.warn('blocks', e); } };
  const redo0 = S.redo; S.redo = function () { again++; try { return redo0.apply(this, arguments); } finally { again--; } };
  const bar0 = S.actionBar; S.actionBar = function () { const r = bar0.apply(this, arguments); if (!again) open = {}; run(); return r; };
  // the font change (setFace) puts the old boxes back after the page is drawn
  const face0 = S.setFace; if (face0) S.setFace = function () { const r = face0.apply(this, arguments); S.mainOut.querySelectorAll('.fd-h').forEach(h => { const b = h.nextElementSibling; if (b) { b.classList.toggle('fd-off', !h.classList.contains('on')); h.setAttribute('aria-controls', b.id); } }); return r; };
  if (S.last && S.mainOut && S.mainOut.querySelector('.sv-actions.bottom')) run();
})();
