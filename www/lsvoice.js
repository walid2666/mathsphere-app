// Lesson read aloud by a recorded teacher («🔊 استمع إلى الشرح»).
// The recordings are files made once, listed in window.MWK_VOICE (voice-map.js, added when recordings exist):
//   { base: 'https://…/', voices: { f: 'folder', m: 'folder' }, have: { f: { '<lesson id>': ['hash', …] }, m: {…} } }
// A file is <base><folder>/<hash>.mp3, where the hash is of the exact words read (say-ar.js). If a lesson's text changes,
// its hashes change and the button hides for that lesson until the changed parts are recorded again: sound and text never disagree.
// Without recordings nothing is shown and nothing is loaded.
(function () {
  const A = window.Adv; if (!A || !A.richLesson || !window.MWSay) return;
  const say = window.MWSay.ar;
  const T = { btn: 'استمع إلى الشرح', play: 'تشغيل', pause: 'إيقاف مؤقت', prev: 'الجزء السابق', next: 'الجزء التالي', again: 'من البداية', close: 'إغلاق', done: 'انتهى الشرح', load: 'جارٍ التحميل…', fail: 'تعذّر تحميل الصوت. تحقّق من الاتصال بالإنترنت.', goals: 'ماذا ستتعلّم', ex: 'مثال محلول', mist: 'أخطاء شائعة', sum: 'الخلاصة' };
  const txt = v => v == null ? '' : typeof v === 'string' ? v : v.ar || '';
  const hash = s => { let a = 0xdeadbeef, b = 0x41c6ce57; for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); } a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909); b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909); return (4294967296 * (2097151 & b) + (a >>> 0)).toString(36); };

  // the lesson as spoken parts; at = where it is on the page: ['goals'] | ['sec', i] | ['ex', section, example] | ['mist'] | ['sum']
  function parts(L) {
    const out = [], add = (at, lbl, lines) => { const s = lines.map(txt).filter(x => x.trim()).map(say).filter(Boolean).join('\n'); if (s) out.push({ at, lbl, say: s, id: hash(s) }); };
    const goals = [].concat(txt(Array.isArray(L.goals) ? { ar: L.goals } : L.goals) || []);
    add(['goals'], T.goals, [L.title].concat(goals.length ? ['في هذا الدرس ستتعلّم:'] : [], goals));
    (L.sections || []).forEach((s, i) => {
      add(['sec', i], txt(s.h).replace(/[\u200e\u200f]/g, ''), [s.h, s.p].concat(s.f || []));
      (s.ex || []).forEach((e, k) => add(['ex', i, k], T.ex, ['مثال.', e.q].concat(...(e.steps || []).map(x => [x.t, x.m]), e.a ? ['الإجابة: ' + txt(e.a)] : [])));
    });
    if ((L.mistakes || []).length) add(['mist'], T.mist, ['أخطاء شائعة.'].concat(L.mistakes));
    if (L.summary) add(['sum'], T.sum, ['الخلاصة.', L.summary]);
    return out;
  }
  // the teacher chosen in Settings first, else the one that is recorded
  function source(L, ps) {
    const M = window.MWK_VOICE; if (!M || !M.have || !L || !L.id) return null;
    let g = 'f'; try { g = Voice.cfg().g === 'm' ? 'm' : 'f'; } catch (e) {}
    for (const v of [g, g === 'f' ? 'm' : 'f']) {
      const h = (M.have[v] || {})[L.id]; if (!h) continue;
      if (!ps.length) ps.push(...parts(L));
      const set = new Set(h); if (ps.every(p => set.has(p.id))) return M.base + M.voices[v] + '/';
    }
    return null;
  }
  function find(box, at) {
    if (at[0] === 'goals') return box.querySelector('.ls-goals') || box.querySelector('.ls-sec');
    if (at[0] === 'mist') return box.querySelector('.ls-mist'); if (at[0] === 'sum') return box.querySelector('.ls-sum');
    const s = box.querySelectorAll('.ls-sec')[at[1]]; return !s ? null : at[0] === 'sec' ? s.querySelector('.ls-h') || s : s.querySelectorAll('.ls-ex')[at[2]];
  }

  let P = null;
  const mk = (tag, cls, t) => { const e = document.createElement(tag); if (cls) e.className = cls; if (t != null) e.textContent = t; return e; };
  function close() {
    if (!P) return; const p = P; P = null; clearInterval(p.watch); p.au.onended = p.au.onerror = p.au.ontimeupdate = p.au.onplaying = p.au.onwaiting = null; p.au.pause(); p.au.removeAttribute('src'); p.au.load();
    if (p.on) p.on.classList.remove('lsv-on'); document.removeEventListener('visibilitychange', p.vis); window.removeEventListener('touchmove', p.touch); window.removeEventListener('wheel', p.touch);
    p.bar.remove(); p.sp.remove(); document.body.classList.remove('sv-vplay');
  }
  function render() {
    const p = P; if (!p) return; const s = p.ps[p.i], d = p.au.duration;
    p.lbl.textContent = p.state === 'fail' ? T.fail : p.state === 'done' ? T.done : p.state === 'load' ? T.load : s.lbl;
    p.lbl.classList.toggle('bad', p.state === 'fail');
    p.pp.textContent = p.state === 'play' || p.state === 'load' ? '⏸' : p.state === 'done' ? '↻' : '▶';
    const a = p.state === 'play' || p.state === 'load' ? T.pause : T.play; p.pp.setAttribute('aria-label', a); p.pp.title = a;
    p.prev.disabled = p.i <= 0; p.next.disabled = p.i >= p.ps.length - 1;
    p.fill.style.width = (p.state === 'done' ? 100 : 100 * (p.i + (d > 0 ? p.au.currentTime / d : 0)) / p.ps.length) + '%';
  }
  function mark() {
    const p = P, el = find(p.box, p.ps[p.i].at); if (p.on) p.on.classList.remove('lsv-on'); p.on = el; if (!el) return;
    el.classList.add('lsv-on');
    // follow the reading, unless the student has just scrolled by hand
    if (Date.now() - p.hand > 6000) el.scrollIntoView({ block: el.offsetHeight > innerHeight * 0.6 ? 'start' : 'center', behavior: 'smooth' });
  }
  function start() { const p = P; p.state = 'load'; render(); const q = p.au.play(); if (q) q.catch(e => { if (P === p && e && e.name === 'NotAllowedError') { p.state = 'pause'; render(); } }); }
  function go(i) {
    const p = P; if (!p) return; p.i = Math.max(0, Math.min(p.ps.length - 1, i));
    p.au.src = p.src + p.ps[p.i].id + '.mp3'; let r = 1; try { r = +Voice.cfg().rate || 1; } catch (e) {} p.au.defaultPlaybackRate = p.au.playbackRate = Math.max(0.6, Math.min(1.6, r));
    mark(); start();
  }
  const pause = () => { if (P && (P.state === 'play' || P.state === 'load')) { P.state = 'pause'; P.au.pause(); render(); } };

  function open(L, box, ps, src) {
    close(); try { window.Voice && Voice.stop && Voice.stop(); } catch (e) {} try { window.Solver && Solver.closeVoice && Solver.closeVoice(); } catch (e) {}
    const bar = mk('div', 'sv-vbar lsv-bar'); bar.dir = 'rtl'; const track = mk('div', 'sv-vtrack'), fill = mk('i'); track.appendChild(fill);
    const b = (t, cls, a, fn) => { const x = mk('button', 'sv-vb ' + cls, t); x.type = 'button'; x.setAttribute('aria-label', a); x.title = a; x.onclick = e => { e.stopPropagation(); fn(); }; return x; };
    const lbl = mk('span', 'sv-vlbl'), ctl = mk('div', 'sv-vctl'); lbl.setAttribute('aria-live', 'polite'); ctl.dir = 'ltr';
    const prev = b('⏮', 'prev', T.prev, () => go(P.i - 1)), next = b('⏭', 'next', T.next, () => go(P.i + 1));
    const pp = b('⏸', 'pp', T.pause, () => { const s = P.state; if (s === 'play' || s === 'load') pause(); else if (s === 'done') go(0); else if (s === 'fail') go(P.i); else start(); });
    ctl.append(b('↺', 'again', T.again, () => go(0)), prev, pp, next);
    const row = mk('div', 'sv-vrow'); row.append(b('✕', 'x', T.close, close), lbl, ctl); bar.append(track, row);
    document.body.appendChild(bar); document.body.classList.add('sv-vplay');
    const tb = document.querySelector('.mw-tabbar'), th = tb ? tb.getBoundingClientRect().height : 0;
    if (th > bar.offsetHeight) bar.style.minHeight = th + 'px'; if (tb && tb.offsetWidth) bar.style.maxWidth = tb.offsetWidth + 'px';
    const sp = mk('div', 'sv-vspace'); sp.style.height = (Math.max(th, bar.offsetHeight) + 16) + 'px'; box.appendChild(sp);
    const au = new Audio(); au.preload = 'auto';
    const p = P = { au, bar, sp, lbl, pp, prev, next, fill, box, ps, src, i: 0, state: 'load', hand: 0, on: null,
      watch: setInterval(() => { if (P && !box.isConnected) close(); }, 1000), vis: () => { if (document.hidden) pause(); }, touch: () => { p.hand = Date.now(); } };
    document.addEventListener('visibilitychange', p.vis); window.addEventListener('touchmove', p.touch, { passive: true }); window.addEventListener('wheel', p.touch, { passive: true });
    au.onplaying = () => { if (P !== p) return; if (p.state === 'load') p.state = 'play'; render(); };
    au.onwaiting = () => { if (P === p && p.state === 'play') { p.state = 'load'; render(); } };
    au.ontimeupdate = () => { if (P === p && p.state === 'play') render(); };
    au.onended = () => { if (P !== p) return; if (p.i < p.ps.length - 1) go(p.i + 1); else { p.state = 'done'; p.i = 0; if (p.on) p.on.classList.remove('lsv-on'); render(); } };
    au.onerror = () => { if (P === p && au.getAttribute('src')) { p.state = 'fail'; render(); } };
    go(0);
  }

  const old = A.richLesson;
  A.richLesson = function (L, sys, box) {
    const r = old.apply(this, arguments);
    try {
      if (window.MWK_VOICE && this.lessonText({ ar: '1', en: '2' }, 'ar') === '1') {
        const ps = [], src = source(L, ps);
        if (src) { const b = mk('button', 'sbtn lsv-btn', '🔊 ' + T.btn); b.type = 'button'; b.onclick = () => { if (window.MWNew && MWNew.seen) MWNew.seen('lsvoice'); open(L, box, ps, src); }; if (window.MWNew && MWNew.badge) { const g = MWNew.badge('lsvoice'); if (g) b.append(' ', g); } box.prepend(b); }
      }
    } catch (e) {}
    return r;
  };
  window.MWLsVoice = { parts, close, isOpen: () => !!P };
  const hook = () => { const App = window.App; if (!App || !App.back || App.back._lsv) return; const ob = App.back; App.back = function () { if (P) { close(); return true; } return ob.apply(this, arguments); }; App.back._lsv = 1; if (ob._sv) App.back._sv = 1; };
  if (document.readyState === 'complete') hook(); else window.addEventListener('load', hook);
})();
