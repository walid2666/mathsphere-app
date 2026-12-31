/* Admin and student in one app (Walid, 2026-12-30). Only on the owner's phone: the trial code, which the server has checked, must be there.
   Admin: nothing is limited. Student: exactly what a student gets once photo solving is open: 3 problems a day, 2 questions about each, 20 minutes of games,
   the server's own limits and every stop message, with a count of its own that can be set back to zero.
   COMES OUT BEFORE GOOGLE PLAY: delete this file and its line in index.html. The other files only ask window.MWMode and work without it. */
(function () {
  'use strict';
  if (!window.MWK_TRIAL || !window.Solver) return;
  const S = window.Solver, KEY = 'mwk.mode', T = (...a) => a[Math.max(0, ['ar', 'en', 'fr', 'es', 'pt'].indexOf(window.App && App.lang || 'ar'))] || a[1];
  const el = (t, c, x) => { const n = document.createElement(t); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const read = () => { let o; try { o = JSON.parse(localStorage.getItem(KEY)); } catch (e) {} return o && typeof o === 'object' ? o : {}; };
  let st = read(); st.n = st.n || 1; const save = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} };
  const M = window.MWMode = { student: () => !!st.s };

  // the server applies a student's limits, on a count kept apart from the owner's
  if (window.MWLive) { const f = MWLive.fetch; MWLive.fetch = function (url, opt) { if (st.s) { try { const q = JSON.parse(opt.body); q.view = 's' + st.n; opt = Object.assign({}, opt, { body: JSON.stringify(q) }); } catch (e) {} } return f.call(this, url, opt); }; }
  // the games' 20 minutes do not run for the admin
  const get = Storage.prototype.getItem; Storage.prototype.getItem = function (k) { return !st.s && /^mwk\.play\./.test(k) ? null : get.call(this, k); };

  function fresh() { // what is on the screen now follows the mode
    document.querySelectorAll('.sv-day-l').forEach(n => window.MWDay && MWDay.note(n)); document.querySelectorAll('.sv-talk').forEach(x => x._paint && x._paint());
    if (S.out && S.out.querySelector('.sv-day') && S.showExamples) { S.out.innerHTML = ''; S.showExamples(); }
    try { if (window.App && App.screen === 'home' && App.showHome) App.showHome(); } catch (e) {}
  }
  const css = el('style'); css.textContent = '.mw-mode{position:fixed;z-index:150;left:10px;bottom:calc(80px + env(safe-area-inset-bottom));display:flex;gap:3px;padding:3px;border-radius:999px;background:#10131c;border:1.5px solid #fff;box-shadow:0 3px 12px rgba(0,0,0,.45);touch-action:none;user-select:none;-webkit-user-select:none}.mw-mode.shut{width:12px;height:52px;padding:0;gap:0;left:0!important;border-width:1.5px 1.5px 1.5px 0;border-radius:0 9px 9px 0;background:#ffcf3f;cursor:pointer}.mw-mode.shut.st{background:#2f7df6}.mw-mode.shut button{display:none!important}.mw-mode.shut::before{content:"";position:absolute;inset:-8px -12px -8px 0}.mw-mode button{min-width:58px;height:38px;padding:0 12px;border:0;border-radius:999px;background:none;color:#fff;font:700 14.5px system-ui;cursor:pointer;touch-action:none}.mw-mode .z{min-width:38px;padding:0;font-size:19px}.mw-mode .a.on{background:#ffcf3f;color:#2b1b00}.mw-mode .s.on{background:#2f7df6;color:#fff}.mw-mode-t{position:fixed;z-index:151;left:12px;right:12px;margin:auto;max-width:420px;bottom:calc(132px + env(safe-area-inset-bottom));padding:12px 15px;border-radius:15px;background:#10131c;color:#fff;border:1.5px solid #fff;font:600 15px/1.7 system-ui;text-align:center;pointer-events:none}body.mw-typing .mw-mode{display:none}';
  document.head.append(css);
  const bar = el('div', 'mw-mode'), A = el('button', 'a'), B = el('button', 's'), Z = el('button', 'z', '↺'); bar.setAttribute('role', 'group'); [A, B, Z].forEach(b => { b.type = 'button'; bar.append(b); });
  function paint() {
    A.textContent = T('أدمن', 'Admin', 'Admin', 'Admin', 'Admin'); B.textContent = T('طالب', 'Student', 'Élève', 'Alumno', 'Aluno'); A.classList.toggle('on', !st.s); B.classList.toggle('on', !!st.s); bar.classList.toggle('st', !!st.s); bar.setAttribute('aria-label', T('أدمن أو طالب', 'Admin or student', 'Admin ou élève', 'Admin o alumno', 'Admin ou aluno')); A.setAttribute('aria-pressed', String(!st.s)); B.setAttribute('aria-pressed', String(!!st.s)); Z.hidden = !st.s; Z.style.display = st.s ? '' : 'none';
    Z.setAttribute('aria-label', T('تصفير عدّاد التجربة', 'Set the test count back to zero', 'Remettre le compteur d’essai à zéro', 'Poner a cero el contador de prueba', 'Repor o contador de teste a zero')); bar.dir = T('rtl', 'ltr');
  }
  let tm = 0; const tell = x => { document.querySelectorAll('.mw-mode-t').forEach(n => n.remove()); const n = el('div', 'mw-mode-t', x); n.setAttribute('role', 'status'); n.dir = T('rtl', 'ltr'); document.body.append(n); clearTimeout(tm); tm = setTimeout(() => n.remove(), 4500); };
  const set = s => { st.s = s ? 1 : 0; save(); paint(); fresh(); tell(s ? T('وضع الطالب: ما يراه الطالب بعد فتح الخدمة. 3 مسائل في اليوم، وسؤالان لكل مسألة، و20 دقيقة للألعاب.', 'Student view: what a student gets once the service is open. 3 problems a day, 2 questions about each, 20 minutes of games.', 'Vue élève : ce que l’élève aura après l’ouverture. 3 problèmes par jour, 2 questions pour chacun, 20 minutes de jeux.', 'Vista de alumno: lo que tendrá al abrir el servicio. 3 problemas al día, 2 preguntas por cada uno y 20 minutos de juegos.', 'Vista de aluno: o que terá quando o serviço abrir. 3 problemas por dia, 2 perguntas por cada um e 20 minutos de jogos.') : T('وضع الأدمن: كل شيء مفتوح بلا حدود.', 'Admin view: everything is open, without limits.', 'Vue admin : tout est ouvert, sans limite.', 'Vista de admin: todo abierto, sin límites.', 'Vista de admin: tudo aberto, sem limites.')); };
  M.set = set;
  M.reset = () => { st.n = st.n % 999999 + 1; save(); try { Object.keys(localStorage).forEach(k => { if (k === 'mwk.day.s' || /^mwk\.play\./.test(k)) localStorage.removeItem(k); }); } catch (e) {} fresh(); tell(T('عاد عدّاد التجربة إلى الصفر.', 'The test count is back at zero.', 'Le compteur d’essai est revenu à zéro.', 'El contador de prueba vuelve a cero.', 'O contador de teste voltou a zero.')); };
  // a tap chooses; a drag moves the switch out of the way, and it stays there
  // between uses it is a thin tab at the edge of the screen, so that it covers nothing; a tap opens it for a few seconds
  let sh = 0; const open = () => { bar.classList.remove('shut'); bar.removeAttribute('tabindex'); place(); clearTimeout(sh); sh = setTimeout(() => { bar.classList.add('shut'); bar.tabIndex = 0; }, 5000); };
  bar.addEventListener('keydown', e => { if (bar.classList.contains('shut') && /^(Enter| )$/.test(e.key)) { e.preventDefault(); open(); } });
  let d = null, moved = false;
  const place = () => { if (st.x == null) return; const w = bar.offsetWidth || 130, h = bar.offsetHeight || 46; bar.style.bottom = 'auto'; bar.style.left = Math.max(4, Math.min(innerWidth - w - 4, st.x * innerWidth)) + 'px'; bar.style.top = Math.max(4, Math.min(innerHeight - h - 4, st.y * innerHeight)) + 'px'; };
  bar.addEventListener('pointerdown', e => { const r = bar.getBoundingClientRect(); d = { x: e.clientX, y: e.clientY, l: r.left, t: r.top }; moved = false; });
  addEventListener('pointermove', e => { if (!d) return; const x = e.clientX - d.x, y = e.clientY - d.y; if (!moved && Math.hypot(x, y) < 8) return; moved = true; st.x = (d.l + x) / innerWidth; st.y = (d.t + y) / innerHeight; place(); });
  ['pointerup', 'pointercancel'].forEach(k => addEventListener(k, () => { if (d && moved) save(); d = null; })); addEventListener('resize', place);
  bar.addEventListener('click', e => { e.stopPropagation(); if (moved) { moved = false; return; } const was = bar.classList.contains('shut'); open(); if (was) return; const b = e.target.closest('button'); if (b === Z) M.reset(); else if (b) set(b === B); });
  const start = () => { paint(); document.body.append(bar); open(); }; if (document.body) start(); else addEventListener('DOMContentLoaded', start);
  if (window.App) { const p = App.applyLang; if (p) App.applyLang = function () { const x = p.apply(this, arguments); paint(); return x; }; } addEventListener('load', () => { paint(); if (window.App && App.applyLang && !App.applyLang._m) { const p = App.applyLang, q = function () { const x = p.apply(this, arguments); paint(); return x; }; q._m = 1; App.applyLang = q; } });
})();
