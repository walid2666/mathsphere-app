/* Web 512 (2026-12-31): moving between lessons without Back. At the top of every open lesson «قائمة الدروس» opens the year's
   lessons over the page (this lesson marked) and ✕ closes the lesson at its place in the list; at the end, previous / next lesson.
   Covers Adv lessons (Egypt {eg,ti,ui,li}, other countries {c,k,ti,ui,li}) and the kids' pages «دروسي» (.kl-ov, year + "ti-ui-li").
   Back keeps its own way. A lesson opened from an exam keeps only its way back to the exam. Must parse on Chromium 80. */
(function () {
  'use strict';
  const App = window.App, Adv = window.Adv; if (!App || !Adv || !Adv.lessonBar) return;
  const el = (tag, cls, txt) => { const n = document.createElement(tag); if (cls) n.className = cls; if (txt != null) n.textContent = txt; return n; };
  const btn = (cls, txt, on) => { const b = el('button', cls, txt); b.type = 'button'; if (on) b.onclick = on; return b; };
  const T = (...a) => a[Math.max(0, ['ar', 'en', 'fr', 'es', 'pt'].indexOf(App.lang))];
  const LIST = () => T('قائمة الدروس', 'Lesson list', 'Liste des leçons', 'Lista de lecciones', 'Lista de lições');
  const CLOSE = () => T('إغلاق الدرس', 'Close the lesson', 'Fermer la leçon', 'Cerrar la lección', 'Fechar a lição');
  const isLesson = a => !!a && typeof a === 'object' && !!(a.eg || a.c) && a.li != null;

  // one shape for both kinds of page: D = the year's data, at = the lesson on the screen, open(at), close()
  const all = D => { const L = [], own = D && MWIntl.isFolder(D.cc) && Adv.xTrack(D.cc, D.key), tr = own ? own.track : null; /* a track of an international system shows only its own lessons (Core, Extended...) */ (D && D.terms || []).forEach((t, ti) => (t.units || []).forEach((u, ui) => (u.lessons || []).forEach((l, li) => MWIntl.teaches(tr, l) && L.push({ t, u, l, ti, ui, li })))); return L; };
  const same = (a, b) => +a.ti === +b.ti && +a.ui === +b.ui && +a.li === +b.li;
  const namer = lang => o => { const k = Adv._lsLang; Adv._lsLang = lang; try { return Adv.lessonText(o, lang); } finally { Adv._lsLang = k; } };
  const put = (n, s) => { n.textContent = s; n.dir = 'auto'; return n; };

  function sheet(p) {
    const old = document.querySelector('.ln-sheet'); if (old) old.remove();
    const ov = el('div', 'sv-sheet ln-sheet'), box = el('div', 'sv-sheet-box'), h = el('div', 'sv-sheet-head'), list = el('div', 'ln-list');
    ov.dir = App.lang === 'ar' ? 'rtl' : 'ltr';
    h.append(el('b', '', LIST()), btn('sv-x', '✕', () => ov.remove())); box.append(h, list); ov.appendChild(box);
    ov.onclick = e => { if (e.target === ov) ov.remove(); };
    let ti = -1, ui = -1, here = null; const many = p.D.terms.length > 1;
    all(p.D).forEach(x => {
      if (x.ti !== ti) { ti = x.ti; ui = -1; if (many) list.appendChild(put(el('h3', 'ln-term'), p.X(x.t.name) || T('الفصل الدراسي ', 'Term ', 'Trimestre ', 'Trimestre ', 'Período ') + (ti + 1))); }
      if (x.ui !== ui) { ui = x.ui; list.appendChild(put(el('h4', 'ln-unit'), p.X(x.u.name) || T('الوحدة ', 'Unit ', 'Unité ', 'Unidad ', 'Unidade ') + (x.u.no || ui + 1))); }
      const on = same(x, p.at), b = btn('ln-row' + (on ? ' on' : ''), '', () => { ov.remove(); if (!on) p.open(x); });
      b.appendChild(put(el('span', 'ln-t'), [x.l.no, p.X(x.l.title)].filter(Boolean).join('  ')));
      if (on) { b.setAttribute('aria-current', 'true'); b.appendChild(el('em', 'ln-here', T('أنت هنا', 'You are here', 'Tu es ici', 'Estás aquí', 'Estás aqui'))); here = b; }
      list.appendChild(b);
    });
    document.body.appendChild(ov);
    if (here) list.scrollTop = here.offsetTop - list.offsetTop - list.clientHeight / 3;
  }

  function listBtn(onTap) {
    const b = btn('ln-listb', '', () => { if (window.MWNew) MWNew.seen('lsnav'); const n = b.querySelector('.mw-new'); if (n) n.remove(); onTap(); });
    b.append(el('i', '', '☰'), el('span', '', LIST())); if (window.MWNew) b.appendChild(MWNew.badge('lsnav')); return b;
  }
  const closeBtn = on => { const b = btn('ln-x', '✕', on); b.setAttribute('aria-label', CLOSE()); b.title = CLOSE(); return b; };

  function foot(p) { // the end of the lesson
    const L = all(p.D), i = L.findIndex(x => same(x, p.at)), f = el('div', 'ln-foot'); if (i < 0) return f;
    const side = (x, cls, label) => { if (!x) return; const b = btn('ln-go ' + cls, '', () => p.open(x)); b.append(el('small', '', label), put(el('b'), p.X(x.l.title))); f.appendChild(b); };
    side(L[i + 1], 'next', T('الدرس التالي', 'Next lesson', 'Leçon suivante', 'Lección siguiente', 'Próxima lição'));
    side(L[i - 1], 'prev', T('الدرس السابق', 'Previous lesson', 'Leçon précédente', 'Lección anterior', 'Lição anterior'));
    f.appendChild(btn('ln-end', '✕ ' + CLOSE(), p.close)); return f;
  }

  // ---------- 1. the lessons of the curriculum screen
  const load = a => a.eg ? Adv.loadEg(a.eg) : Adv.loadC(a.c, a.k);
  const uk = a => (a.eg || a.c + a.k) + ':' + a.ti + '-' + a.ui, mark = a => { if (a.eg) Adv._egU = uk(a); else Adv._cU = uk(a); }; // the unit that the list opens by itself
  const fromRow = a => (a.eg ? Adv._egU : Adv._cU) === uk(a); // a tap on a row of the list wrote its unit down; the search and the saved lessons do not
  const langOf = (a, D) => a.eg ? Adv._egPick || Adv.egFirst() : Adv._cPick || Adv.cFirst(D);
  let moved = false; // the pupil went on to another lesson: the old place in the list is no longer his place

  const rowOf = a => { const u = Adv.body.querySelector('.yr-card.open .eg-unit[data-uk="' + a.ti + '-' + a.ui + '"]'); return u && [...u.querySelectorAll('.cur-lesson:not(.unit-test)')][a.li] || null; };
  const letters = s => String(s || '').replace(/[^\p{L}]/gu, '');
  function findRow(a, none) { load(a).then(D => { // the list is drawn a moment after the page opens
    const x = all(D).find(z => same(z, a)); if (!x) return; const name = letters(namer(a.eg ? Adv.egFirst() : Adv.cFirst(D))(x.l.title)); // another year has units with the same numbers
    let n = 0; const look = () => {
      if (App.screen !== 'adv' || Adv.tab !== 'learn' || Adv._curArg) return;
      let r = rowOf(a); if (r && !letters(r.textContent).includes(name)) { r = null; n = 99; } if (!r) { if (++n < 25) setTimeout(look, 80); else if (none) none(); return; }
      for (let d = r.parentElement; d && d !== Adv.body; d = d.parentElement) if (d.tagName === 'DETAILS') d.open = true;
      setTimeout(() => { r.scrollIntoView({ block: 'center' }); r.classList.add('ln-was'); setTimeout(() => r.classList.remove('ln-was'), 2600); }, 60);
    }; look();
  }); }
  function closeLesson(a) {
    const direct = !moved && fromRow(a) && Adv._listY != null && !Adv._search && !Adv._showSaved && !Adv._gsArg;
    Adv._search = ''; Adv._showSaved = false; Adv._gsArg = null; mark(a);
    if (direct) return Adv.go('learn'); // straight back to the place he left
    Adv._listY = null; moved = false; Adv.go('learn');
    findRow(a, () => { // a lesson of another year or country (from the search or the saved lessons): open that year
      if (!a.eg && MWIntl.isFolder(a.c)) { Adv.xOpen(a.c, a.k); Adv.go('learn'); return findRow(a); }
      const sys = a.eg ? 'gov' : a.c === 'gb' ? 'igcse' : a.c, mine = Adv.pref().sys; Adv.curMode = sys === mine || a.eg && /^(gov|exp|azhar)$/.test(mine) ? 'all' : 'other';
      if (Adv.curMode === 'other') Adv.browse = sys; if (a.eg) Adv.egKey = a.eg; else Adv.cOpen = 'c:' + a.k;
      Adv.go('learn'); findRow(a);
    });
  }
  let left = null; // the lesson he goes back to the list from
  Adv.on('leave', function (t, a) {
    const was = this._curArg; left = t === 'learn' && !a && isLesson(was) && moved && !this._gsArg && !this._search && !this._showSaved ? was : null;
    if (left) this._listY = null; if (!(t === 'learn' && isLesson(a) && isLesson(was))) moved = false;
  });
  Adv.on('go', () => { if (left) findRow(left); left = null; });

  const plan = (a, D) => ({ D, at: a, X: namer(langOf(a, D)), close: () => closeLesson(a),
    open: x => { const n = a.eg ? { eg: a.eg } : { c: a.c, k: a.k }; n.ti = x.ti; n.ui = x.ui; n.li = x.li; mark(n); moved = true; Adv.go('learn', n); } });
  Adv.on('lesson', function (a, exam) {
    const bar = this.body.querySelector('.ls-bar'), ls = this.body.querySelector('.ls');
    if (exam || !bar || !ls || !isLesson(a)) return;
    const save = bar.querySelector('.ls-save'), tools = this.body.querySelector('.ls-tools'); if (save && tools) tools.prepend(save); if (tools) this.body.querySelector('.ls-top').after(tools); // one slim row stays; saving and files scroll away with the page
    bar.classList.add('ln-bar'); bar.append(listBtn(() => load(a).then(D => { if (D && D.terms && ls.isConnected) sheet(plan(a, D)); })), closeBtn(() => closeLesson(a)));
    load(a).then(D => { if (D && D.terms && ls.isConnected) ls.after(foot(plan(a, D))); });
  });

  // ---------- 2. the kids' lesson pages
  App.on('kidLesson', (body, year, id) => {
    const [ti, ui, li] = String(id).split('-').map(Number), at = { ti, ui, li };
    Adv.loadEg(/^kg/.test(year) ? year : 'p' + year).then(D => {
      const box = body.querySelector('.kl-lesson'); if (!box || !D || !D.terms) return;
      const shut = () => { App.kidLessons(year); let n = 0; const look = () => { // the row he was in, unless it is on the screen already
        const b = document.querySelector('.kl-ov .kl-body'), i = all(D).findIndex(x => same(x, at)), row = b && b.querySelectorAll('.kl-item')[i]; if (!row) { if (++n < 25) setTimeout(look, 80); return; }
        const d = row.closest('details'); if (d) d.open = true; const s = row.getBoundingClientRect(), v = b.getBoundingClientRect(); if (s.top < v.top || s.bottom > v.bottom) b.scrollTop += s.top - v.top - b.clientHeight / 3;
        row.classList.add('ln-was'); setTimeout(() => row.classList.remove('ln-was'), 2600); }; setTimeout(look, 320); };
      const p = { D, at, X: namer(Adv.lang4() === 'en' ? 'en' : 'ar'), close: shut, open: x => App.kidLessons(year, x.ti + '-' + x.ui + '-' + x.li) };
      const bar = el('div', 'ln-bar ln-kid'); bar.append(listBtn(() => sheet(p)), closeBtn(shut)); body.before(bar); body.appendChild(foot(p));
    });
  });
})();
