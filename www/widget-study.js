/* Two home screen widgets for studying (APK 1.9.211+, chosen by Walid 2026-12-30): «أكمل درسك» = the last lesson that was opened, one tap goes back to the same place
   in it; and the days left until the exam. No internet, nothing leaves the phone. This page only writes a few words down for the phone (AndroidApp.widgetData);
   the phone counts the days by itself (StudyWidget.java), once a day.
   Kept per profile: mwk.last.<id> = the lesson, mwk.xday.<id> = { d: '2027-01-11', n: name }. Loaded BEFORE widget.js, which calls MWStudy.open. */
(function () {
  'use strict';
  const A = window.AndroidApp, App = window.App, Adv = window.Adv; if (!A || !A.widgetData || !App || !Adv) return;
  const T = (...a) => { const i = Math.max(0, ['ar', 'en', 'fr', 'es', 'pt'].indexOf(App.lang)), s = a[i] == null ? a[1] : a[i]; return i === 1 && window.EnVar ? EnVar.fix(s) : s; };
  const get = k => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }, put = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  const el = (t, c, x) => { const n = document.createElement(t); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (c, x, f) => { const b = el('button', c, x); b.type = 'button'; b.onclick = f; return b; };
  const pid = () => App.profile && App.profile.id, isKid = () => !((+(App.profile || {}).age || 0) >= 12);
  const day = (n = 0) => { const d = new Date(); d.setDate(d.getDate() + n); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  const left = d => Math.round((new Date(d + 'T12:00') - new Date(day() + 'T12:00')) / 864e5);

  // ---- what the phone shows
  function push() {
    const id = pid(); if (!id) return;
    const L = get('mwk.last.' + id), x = get('mwk.xday.' + id), ar = App.lang === 'ar', cc = (App.profile.cc || 'eg').toLowerCase();
    const o = { rtl: ar, dig: ar && !['ae', 'qa'].includes(cc), // the digits of the country's books
      h: T('أكمل درسك', 'Continue your lesson', 'Reprends ta leçon', 'Sigue tu lección', 'Continua a lição'), t: L && L.t || T('ابدأ أول درس', 'Start a lesson', 'Commence une leçon', 'Empieza una lección', 'Começa uma lição'),
      x: x && x.d || '', l: T('الامتحان', 'Exam', 'Examen', 'Examen', 'Exame'),
      w: [T('اليوم', 'Today', 'Auj.', 'Hoy', 'Hoje'), T('غدًا', 'Tomorrow', 'Demain', 'Mañana', 'Amanhã'), T('يومان', 'days', 'jours', 'días', 'dias'), T('أيام', 'days', 'jours', 'días', 'dias'), T('يومًا', 'days', 'jours', 'días', 'dias'), T('يوم', 'days', 'jours', 'días', 'dias')] };
    try { A.widgetData(JSON.stringify(o)); } catch (e) {}
  }

  // ---- the last lesson and the place in it
  let cur = null, pos = 0; // cur: the lesson on the screen, pos: how far down (0 to 1)
  const boxOf = c => c && (c.kid ? document.querySelector('.kl-ov .kl-body') : App.screen === 'adv' ? Adv.body : null);
  const keep = () => { if (!cur || !cur.t || cur.id !== pid()) return; const k = 'mwk.last.' + cur.id, o = { t: cur.t, y: Math.round(pos * 1000) / 1000 }; if (cur.kid) o.kid = cur.kid; else o.a = cur.a; if (JSON.stringify(get(k)) !== JSON.stringify(o)) put(k, o); };
  document.addEventListener('scroll', e => { const b = cur && boxOf(cur); if (b && e.target === b && b.scrollHeight > b.clientHeight) pos = b.scrollTop / (b.scrollHeight - b.clientHeight); }, { capture: true, passive: true });
  document.addEventListener('visibilitychange', () => { if (document.hidden) keep(); });
  function opened(c, title) { // the title is on the page a moment later: the lesson's file is still loading
    keep(); cur = c; pos = 0; c.id = pid(); let n = 0;
    (function look() { if (cur !== c) return; const h = title(); if (h && h.textContent.trim()) { c.t = h.textContent.trim().replace(/\s+/g, ' ').slice(0, 90); keep(); push(); } else if (++n < 40) setTimeout(look, 150); })();
  }
  const same = a => a && typeof a === 'object' && (a.eg || a.egp || a.c) && (a.li != null || a.id != null);
  const go0 = Adv.go; Adv.go = function (t, a) {
    const r = go0.apply(this, arguments);
    if (pid()) { if (t === 'learn' && same(a)) opened({ a: JSON.parse(JSON.stringify(a)) }, () => Adv.body && Adv.body.querySelector('.ls .adv-title, .ls h2')); else { keep(); cur = null; } }
    return r;
  };
  const kid0 = App.kidLessons; if (kid0) App.kidLessons = function (year, id) {
    const r = kid0.apply(this, arguments); if (pid() && id) opened({ kid: [year, id] }, () => document.querySelector('.kl-ov .kl-lesson .kl-h')); else { keep(); cur = null; }
    return r;
  };
  function back(c, y) { // to the place where the pupil stopped, unless the pupil has already moved
    let n = 0, mine = 0; const put1 = () => { const b = boxOf(c); if (cur !== c || !b || mine && Math.abs(b.scrollTop - mine) > 4) return; b.scrollTop = y * (b.scrollHeight - b.clientHeight); mine = b.scrollTop; if (++n < 4) setTimeout(put1, 350); };
    (function wait() { if (cur !== c || ++n > 60) return; if (!c.t) return setTimeout(wait, 100); n = 0; if (y > .01) setTimeout(put1, 150); })();
  }
  function lesson() {
    keep(); // the place on the screen now is newer than the one that was written down
    const L = get('mwk.last.' + pid());
    const list = () => { if (isKid() && kid0) App.kidLessons(); else { App.homeReturn = true; Adv.open('learn'); } };
    if (!L || !L.a && !L.kid) return list();
    if (cur && cur.t === L.t && boxOf(cur)) return; // it is on the screen already
    if (L.kid) App.kidLessons(...L.kid);
    else { App.homeReturn = true; const asked = Adv.schoolAsked; Adv.schoolAsked = true; if (App.screen !== 'adv') Adv.open('learn'); Adv._search = ''; Adv.go('learn', L.a); Adv.schoolAsked = asked; }
    if (cur) back(cur, L.y || 0);
  }

  // ---- the exam: its day is asked once, or comes from the study plan
  const plan0 = Adv.planSet; if (plan0) Adv.planSet = function (p) { const r = plan0.apply(this, arguments); if (pid() && p && p.exam && !p.edit) { put('mwk.xday.' + pid(), { d: p.exam, n: p.name || '' }); push(); } return r; };
  function exams() { if (isKid()) return; App.homeReturn = true; const asked = Adv.schoolAsked; Adv.schoolAsked = true; Adv.open('exam'); Adv.schoolAsked = asked; }
  function night() { // the last evening: the exam night page of this term, where the year has one
    exams(); if (isKid()) return; let n = 0; const m = new Date().getMonth(), t2 = m >= 1 && m <= 6;
    (function look() { const L = App.screen === 'adv' && Adv.tab === 'exam' && Adv.body ? Adv.body.querySelectorAll('.egx-night') : []; if (L.length) { const asked = Adv.schoolAsked; Adv.schoolAsked = true; L[t2 ? L.length - 1 : 0].click(); Adv.schoolAsked = asked; return; } if (App.screen === 'adv' && Adv.tab === 'exam' && ++n < 25) setTimeout(look, 150); })();
  }
  function sheet() {
    const id = pid(), k = 'mwk.xday.' + id, x = get(k) || {}, n = x.d ? left(x.d) : -1; document.querySelectorAll('.xd-ov').forEach(e => e.remove());
    const ov = el('div', 'sv-sheet ms-lsheet xd-ov'), box = el('div', 'sv-sheet-box'), close = () => ov.remove(); ov.dir = App.lang === 'ar' ? 'rtl' : 'ltr'; ov.onclick = e => { if (e.target === ov) close(); };
    const head = el('div', 'sv-sheet-head'), x1 = btn('mw-ic', '✕', close); x1.setAttribute('aria-label', T('إغلاق', 'Close', 'Fermer', 'Cerrar', 'Fechar')); head.append(el('b', '', T('موعد الامتحان', 'Exam day', 'Date de l’examen', 'Fecha del examen', 'Data do exame')), x1); box.append(head);
    if (n >= 0) { const num = n > 2 && App.lang === 'ar' && !['ae', 'qa'].includes((App.profile.cc || 'eg').toLowerCase()) ? String(n).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]) : String(n);
      box.append(el('p', 'xd-n', n === 0 ? T('الامتحان اليوم. بالتوفيق!', 'The exam is today. Good luck!', 'L’examen est aujourd’hui. Bonne chance !', 'El examen es hoy. ¡Suerte!', 'O exame é hoje. Boa sorte!') : n === 1 ? T('الامتحان غدًا', 'The exam is tomorrow', 'L’examen est demain', 'El examen es mañana', 'O exame é amanhã')
        : T('بقي على الامتحان ' + (n === 2 ? 'يومان' : num + (n < 11 ? ' أيام' : n % 100 > 2 && n % 100 < 11 ? ' أيام' : n % 100 > 10 ? ' يومًا' : ' يوم')), num + ' days to the exam', num + ' jours avant l’examen', num + ' días para el examen', num + ' dias para o exame'))); }
    const f = (label, i) => { const w = el('label', 'xd-f'); w.append(el('span', '', label), i); box.append(w); return i; };
    const d = el('input', 'p-in'); d.type = 'date'; d.dir = 'ltr'; d.min = day(); d.value = n >= 0 ? x.d : ''; f(T('تاريخ الامتحان', 'Date', 'Date', 'Fecha', 'Data'), d);
    const err = el('p', 'xd-e'); err.setAttribute('role', 'alert'); box.append(err);
    box.append(btn('mw-btn gold', T('حفظ', 'Save', 'Enregistrer', 'Guardar', 'Guardar'), () => {
      if (!d.value || left(d.value) < 0) { err.textContent = T('اختر يومًا لم يمضِ بعد.', 'Choose a day that has not passed yet.', 'Choisis un jour à venir.', 'Elige un día que no haya pasado.', 'Escolhe um dia que ainda não passou.'); return; }
      put(k, { d: d.value, n: x.n || '' }); push(); close(); App.toast(T('حُفظ موعد الامتحان.', 'Exam day saved.', 'Date enregistrée.', 'Fecha guardada.', 'Data guardada.')); }));
    if (x.d) box.append(btn('mw-btn ghost', T('حذف الموعد', 'Remove the date', 'Supprimer la date', 'Quitar la fecha', 'Remover a data'), () => { put(k, null); push(); close(); }));
    if (!isKid() && Adv.planView) box.append(btn('mw-btn ghost', '🗓️ ' + T('خطة المذاكرة', 'Study plan', 'Plan de révision', 'Plan de estudio', 'Plano de estudo'), () => { close(); App.homeReturn = true; Adv.open('plan'); }));
    ov.append(box); document.body.append(ov);
  }
  function exam() { const x = get('mwk.xday.' + pid()), n = x && x.d ? left(x.d) : -1; if (n === 0 || n === 1) { if (isKid()) sheet(); else night(); } else { if (n > 1) exams(); sheet(); } }

  { const u0 = App.usePlayer; App.usePlayer = function () { keep(); cur = null; const r = u0.apply(this, arguments); setTimeout(push, 0); return r; }; }
  { const s0 = App.setLang; if (s0) App.setLang = function () { const r = s0.apply(this, arguments); push(); return r; }; }
  { // a study plan made before this widget existed gives the day too
    const p0 = App.usePlayer; App.usePlayer = function () { const r = p0.apply(this, arguments), id = pid(), p = id && !get('mwk.xday.' + id) && get('mwk.plan.' + id); if (p && p.exam && left(p.exam) >= 0) put('mwk.xday.' + id, { d: p.exam, n: p.name || '' }); return r; }; }
  { const b0 = App.back; if (b0) App.back = function () { const s = document.querySelector('.xd-ov'); if (s) { s.remove(); return true; } return b0.apply(this, arguments); }; }
  window.MWStudy = { open: k => k === 'lesson' ? lesson() : exam(), sheet, push };
})();
