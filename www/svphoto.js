// The student's photo stays above the solution (Walid, 2026-12-31): from the moment it is taken, while the problem is read and solved, with the solution and when the solution is opened again from the history.
// Its lower strip stays at the top of the screen while the page moves (plain CSS "sticky", nothing runs during scrolling); a tap opens the photo large, with zoom.
(function () {
  'use strict';
  const S = window.Solver; if (!S || !S.solveItems) return;
  const T = (...a) => a[Math.max(0, ['ar', 'en', 'fr', 'es', 'pt'].indexOf(window.App && App.lang || 'ar'))] || a[1];
  const el = (t, c, x) => { const n = document.createElement(t); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const css = el('style'); css.textContent = `.sv-shot{position:-webkit-sticky;position:sticky;top:0;z-index:20;flex-shrink:0;margin:8px 12px 4px;padding:0;border:1px solid rgba(217,180,106,.45);border-radius:16px;background:#14161f;color:#fff;overflow:hidden;display:block;width:auto;font:inherit;text-align:start;cursor:pointer;-webkit-tap-highlight-color:transparent}
.sv-shot .mw-new{position:static;margin:0;transform:none;align-self:center;top:auto}
.sv-shot[hidden],#screen-solver.sv-empty .sv-shot{display:none}.sv-shot .big{display:block;width:100%;max-height:min(32vh,270px);object-fit:contain;background:#0c0e14}
.sv-shot .bar{display:flex;align-items:center;gap:10px;height:48px;padding:0 10px;background:#14161f}.sv-shot .bar img{width:38px;height:38px;object-fit:cover;border-radius:8px;flex:none;border:1px solid rgba(255,255,255,.35)}
.sv-shot .bar b{font-size:15px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.sv-shot .bar svg{width:22px;height:22px;margin-inline-start:auto;flex:none;color:#e9c884}.sv-shot~.sv-out .sv-cf-photo,.sv-shot:not([hidden])~.sv-out .sv-hphoto{display:none}
.sv-shot[hidden]~.sv-out .sv-cf-photo{display:block}
.sv-zoom{position:fixed;inset:0;z-index:400;background:#05060a;overflow:hidden;touch-action:none;user-select:none;-webkit-user-select:none}.sv-zoom img{position:absolute;left:0;top:0;width:100%;height:100%;object-fit:contain;transform-origin:0 0;-webkit-user-drag:none}
.sv-zoom .tb{position:absolute;left:0;right:0;bottom:calc(18px + env(safe-area-inset-bottom));display:flex;justify-content:center;gap:12px;direction:ltr}.sv-zoom button{width:52px;height:52px;border-radius:50%;border:1.5px solid rgba(255,255,255,.7);background:#171a24;color:#fff;font:700 25px/1 system-ui;cursor:pointer}`;
  document.head.append(css);

  // ---------- a sharp copy of the newest photos on the phone (the history itself keeps only a small picture)
  const KEEP = 40; let dbp = null;
  const db = () => dbp || (dbp = new Promise((ok, no) => { const r = indexedDB.open('mwk-shots', 1); r.onupgradeneeded = () => r.result.createObjectStore('s'); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); }));
  const store = async (mode, f) => { const d = await db(); return new Promise((ok, no) => { const t = d.transaction('s', mode), q = f(t.objectStore('s')); t.oncomplete = () => ok(q && q.result); t.onerror = t.onabort = () => no(t.error); }); };
  const key = at => S.hkey() + '|' + at;
  // what was deleted from the history is deleted here too
  const prune = async () => { try { const k = S.hkey() + '|', keys = (await store('readonly', s => s.getAllKeys())).map(String), mine = keys.filter(x => x.startsWith(k)), have = new Set(S.hist().map(h => k + h.at)), old = mine.filter(x => have.has(x)).sort((a, b) => +b.split('|').pop() - +a.split('|').pop()).slice(KEEP); const drop = keys.filter(x => x.startsWith(k) ? !have.has(x) || old.includes(x) : localStorage.getItem(x.slice(0, x.lastIndexOf('|'))) == null); if (drop.length) await store('readwrite', s => { drop.forEach(x => s.delete(x)); }); } catch (e) { } };
  const put = async (at, blob) => { try { await store('readwrite', s => s.put(blob, key(at))); await prune(); } catch (e) { } };
  const get = async at => { try { return await store('readonly', s => s.get(key(at))); } catch (e) { return null; } };

  // ---------- the card
  let box = null, big, small, label, cur = null, busy = 0; // cur: { src, blob, at }
  const fit = () => { if (!box || box.hidden) return; const h = big.offsetHeight; if (h) box.style.top = -h + 'px'; }; // only the strip stays in view
  const name = () => { if (box) { label.textContent = T('صورة المسألة', 'Photo of the problem', 'Photo du problème', 'Foto del problema', 'Foto do problema'); box.dir = T('rtl', 'ltr'); box.setAttribute('aria-label', label.textContent + ': ' + T('اضغط للتكبير', 'tap to enlarge', 'touche pour agrandir', 'toca para ampliar', 'toca para ampliar')); } };
  function make() {
    if (box) return true; const out = S.mainOut || S.out; if (!out || !out.parentElement) return false;
    box = el('button', 'sv-shot'); box.type = 'button'; box.hidden = true; big = el('img', 'big'); small = el('img'); big.alt = small.alt = ''; big.onload = fit;
    big.onerror = () => { if (cur && cur.back && cur.src !== cur.back) paint(cur.src = cur.back); else hide(); }; // a picture that is gone leaves no empty space
    const bar = el('span', 'bar'); label = el('b'); bar.append(small, label); if (window.MWNew) bar.append(MWNew.badge('solveshot')); bar.insertAdjacentHTML('beforeend', '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5 21 21M10.5 7.8v5.4M7.8 10.5h5.4"/></svg>');
    box.append(big, bar); box.onclick = () => { if (window.MWNew) MWNew.seen('solveshot'); box.querySelectorAll('.mw-new').forEach(n => n.remove()); zoom(); };
    out.before(box); addEventListener('resize', fit); return true;
  }
  const paint = src => { big.src = src; small.src = src; };
  const free = () => { if (cur && cur.url) URL.revokeObjectURL(cur.url); };
  function hide() { free(); cur = null; if (box) { box.hidden = true; big.removeAttribute('src'); small.removeAttribute('src'); } }
  function show(o) { // o: { blob } or { src } and the time of the solution, if it has one
    if (!make()) return; if (cur && o.blob && cur.blob === o.blob) { box.hidden = false; return; }
    free(); const url = o.blob ? URL.createObjectURL(o.blob) : ''; cur = { blob: o.blob, url, src: url || o.src, at: o.at, back: o.back }; name(); box.hidden = false; paint(cur.src); fit();
  }
  async function old(at) { // a solution from the history: the small picture at once, the sharp one when it is there
    const h = S.hist().find(x => x.at === at); if (!h || !h.photo) return hide();
    show({ src: h.photo, at }); const b = await get(at); if (b && cur && cur.at === at && !cur.blob) show({ blob: b, at, back: h.photo });
  }

  // ---------- large, with zoom: two fingers, double tap, or the buttons
  function zoom() {
    if (!cur) return; const v = el('div', 'sv-zoom'), im = el('img'), tb = el('div', 'tb'); im.src = cur.src; im.alt = label.textContent; v.setAttribute('role', 'dialog'); v.setAttribute('aria-label', label.textContent);
    let z = 1, x = 0, y = 0, tap = 0, moved = 0; const P = new Map(), set = () => { const w = v.clientWidth, h = v.clientHeight; z = Math.max(1, Math.min(6, z)); x = Math.min(0, Math.max(w - w * z, x)); y = Math.min(0, Math.max(h - h * z, y)); im.style.transform = `translate(${x}px,${y}px) scale(${z})`; };
    const at = (nz, cx, cy) => { nz = Math.max(1, Math.min(6, nz)); x = cx - (cx - x) * nz / z; y = cy - (cy - y) * nz / z; z = nz; set(); }, mid = f => at(z * f, v.clientWidth / 2, v.clientHeight / 2);
    const close = () => { v.remove(); if (S._board === me) S._board = null; removeEventListener('keydown', esc); if (box) box.focus({ preventScroll: true }); }, me = { close }, esc = e => { if (e.key === 'Escape') close(); };
    const b = (t, l, f) => { const n = el('button', '', t); n.type = 'button'; n.setAttribute('aria-label', l); n.onclick = f; tb.append(n); return n; };
    b('−', T('تصغير', 'Zoom out', 'Réduire', 'Alejar', 'Reduzir'), () => mid(1 / 1.6)); const c = b('✕', T('إغلاق', 'Close', 'Fermer', 'Cerrar', 'Fechar'), close); b('+', T('تكبير', 'Zoom in', 'Agrandir', 'Acercar', 'Ampliar'), () => mid(1.6));
    v.addEventListener('pointerdown', e => { if (e.target.closest('button')) return; P.set(e.pointerId, [e.clientX, e.clientY]); if (P.size === 1) moved = 0; });
    v.addEventListener('pointermove', e => { const o = P.get(e.pointerId); if (!o) return; const n = [e.clientX, e.clientY]; if (P.size === 1) { x += n[0] - o[0]; y += n[1] - o[1]; moved += Math.abs(n[0] - o[0]) + Math.abs(n[1] - o[1]); set(); } else { moved = 99; const q = [...P].find(([k]) => k !== e.pointerId)[1], d = (a, s) => Math.hypot(a[0] - s[0], a[1] - s[1]) || 1; at(z * d(n, q) / d(o, q), (n[0] + q[0]) / 2, (n[1] + q[1]) / 2); } P.set(e.pointerId, n); });
    const up = e => { if (!P.delete(e.pointerId) || P.size || e.type !== 'pointerup' || moved > 10) return; const n = Date.now(); if (n - tap < 320) { at(z > 1.2 ? 1 : 2.6, e.clientX, e.clientY); tap = 0; } else tap = n; }; v.addEventListener('pointerup', up); v.addEventListener('pointercancel', up);
    v.append(im, tb); document.body.append(v); S._board = me; addEventListener('keydown', esc); c.focus({ preventScroll: true }); // the phone's back button closes it
  }

  // ---------- when it shows
  const wrap = (k, f) => { const o = S[k]; if (o) S[k] = function (...a) { return f.call(this, () => o.apply(this, a), a); }; };
  wrap('solvePhoto', function (go) { hide(); return go(); });
  wrap('readPhoto', function (go, [b]) { if (b instanceof Blob) show({ blob: b }); return go(); });
  const during = async function (go, img) { if (img instanceof Blob) show({ blob: img }); else hide(); busy++; try { return await go(); } finally { busy--; } };
  wrap('solveItems', function (go, [, t]) { return during(go, t && t.img); });
  wrap('aiSolve', function (go, [t]) { return during(go, t && t.img); });
  wrap('remember', function (go, [r, t]) { const x = go(); if (t && t.img instanceof Blob && r && r._at) { if (cur && (!cur.blob || cur.blob === t.img)) cur.at = r._at; put(r._at, t.img); } return x; });
  wrap('render', function (go, [e]) {
    if (!this._pv && (!this.mainOut || this.out === this.mainOut)) { name(); if (!e || !e.photo) hide(); else if (e._at ? !cur || cur.at !== e._at : !busy) e._at ? old(e._at) : hide(); }
    return go();
  });
  ['showHistory', 'showExamples', 'newPage'].forEach(k => wrap(k, function (go) { hide(); if (k === 'showHistory') prune(); return go(); }));
  window.MWShot = { get on() { return !!cur; }, get src() { return cur && box && !box.hidden ? cur.src : ''; }, hide };
})();
