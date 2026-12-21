/* MathSphere guide (Walid 2026-12-21): 1) a short coach tour the first time each part is opened, 2) Settings › Help, the whole app explained.
   Texts are in guide-text.js. Seen state per profile: mwk.guide.<pid> = { off:1, s:{screen:1} }.
   Light by design: no polling; a check runs only after a tap or a screen change, and nothing is drawn while no tour is open. */
(function () {
  const App = window.App, D = window.MWGuideText; if (!App || !D) return;
  const LI = () => Math.max(0, ['ar', 'en', 'fr', 'es', 'pt'].indexOf(App.lang)), rtl = () => App.lang === 'ar';
  const X = a => { const i = LI(), s = a[i] || a[1]; return i === 1 && window.EnVar ? EnVar.fix(s) : s; };
  const el = (t, c, x) => { const n = document.createElement(t); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (c, x, f) => { const b = el('button', c, x); b.type = 'button'; b.onclick = f; return b; };
  const UI = {
    next: ['التالي', 'Next', 'Suivant', 'Siguiente', 'Seguinte'], prev: ['السابق', 'Back', 'Précédent', 'Anterior', 'Anterior'], skip: ['تخطّي', 'Skip', 'Passer', 'Saltar', 'Saltar'], ok: ['فهمت', 'Got it', 'Compris', 'Entendido', 'Percebi'],
    hi: ['أهلًا بك في MathSphere', 'Welcome to MathSphere', 'Bienvenue dans MathSphere', 'Te damos la bienvenida a MathSphere', 'Boas-vindas ao MathSphere'],
    hiT: ['جولة قصيرة تعرّفك على أبواب التطبيق وما يفعله كل منها. وبعدها يظهر شرح بسيط عند أول دخول لكل باب.', 'A short tour shows you the parts of the app and what each one does. After that, a small note appears the first time you open each part.', 'Une courte visite te montre les parties de l’application et leur rôle. Ensuite, une petite note apparaît à la première ouverture de chaque partie.', 'Un breve recorrido te muestra las partes de la aplicación y para qué sirve cada una. Después verás una nota la primera vez que abras cada parte.', 'Uma visita rápida mostra-te as partes da aplicação e para que serve cada uma. Depois aparece uma nota na primeira vez que abrires cada parte.'],
    go: ['ابدأ الجولة', 'Start the tour', 'Commencer la visite', 'Empezar el recorrido', 'Começar a visita'], no: ['لا أحتاج إلى شرح', 'No thanks, I know the app', 'Non merci, je connais', 'No, ya la conozco', 'Não, já conheço'],
    help: ['المساعدة', 'Help', 'Aide', 'Ayuda', 'Ajuda'], helpS: ['شرح كل أبواب التطبيق وطريقة استخدامها', 'Every part of the app and how to use it', 'Chaque partie de l’application et son utilisation', 'Cada parte de la aplicación y cómo usarla', 'Cada parte da aplicação e como usá-la'],
    intro: ['MathSphere يحلّ مسائل الرياضيات خطوة بخطوة، ويشرح منهج سنتك، ويدرّبك على الامتحانات. اختر أي باب لتعرف ما يفعله وكيف تستخدمه.', 'MathSphere solves maths problems step by step, teaches your year’s curriculum and trains you for exams. Choose any part to see what it does and how to use it.', 'MathSphere résout les problèmes étape par étape, explique le programme de ton année et te prépare aux examens. Choisis une partie pour savoir à quoi elle sert.', 'MathSphere resuelve problemas paso a paso, explica el temario de tu curso y te prepara para los exámenes. Elige una parte para ver qué hace y cómo se usa.', 'O MathSphere resolve problemas passo a passo, explica o programa do teu ano e prepara-te para os exames. Escolhe uma parte para veres o que faz e como se usa.'],
    find: ['ابحث في المساعدة…', 'Search help…', 'Chercher dans l’aide…', 'Buscar en la ayuda…', 'Pesquisar na ajuda…'], none: ['لا توجد نتائج. جرّب كلمة أخرى.', 'Nothing found. Try another word.', 'Aucun résultat. Essaie un autre mot.', 'Sin resultados. Prueba otra palabra.', 'Sem resultados. Tenta outra palavra.'],
    tour: ['شاهد الجولة التعريفية', 'Watch the app tour', 'Voir la visite guidée', 'Ver el recorrido', 'Ver a visita guiada'], open: ['افتحه الآن', 'Open it now', 'Ouvrir', 'Abrir ahora', 'Abrir agora'],
    auto: ['إظهار الشرح عند أول استخدام لكل باب', 'Explain each part the first time I open it', 'Expliquer chaque partie à la première ouverture', 'Explicar cada parte la primera vez que la abra', 'Explicar cada parte na primeira vez que a abrir'],
    again: ['إعادة عرض كل الشروح من البداية', 'Show all the notes again', 'Revoir toutes les explications', 'Mostrar otra vez todas las notas', 'Mostrar de novo todas as notas'], againOk: ['ستظهر الشروح من جديد ✓', 'The notes will appear again ✓', 'Les explications réapparaîtront ✓', 'Las notas volverán a aparecer ✓', 'As notas voltarão a aparecer ✓'],
    hear: ['استمع', 'Listen', 'Écouter', 'Escuchar', 'Ouvir'], back: ['رجوع', 'Back', 'Retour', 'Volver', 'Voltar'], clear: ['مسح', 'Clear', 'Effacer', 'Borrar', 'Limpar']
  };
  const u = k => X(UI[k]);
  const isKid = () => !!App.profile && !((+App.profile.age || 0) >= 12);
  const key = () => 'mwk.guide.' + ((App.profile && App.profile.id) || 'guest');
  const st = () => { try { return Object.assign({ s: {} }, JSON.parse(localStorage.getItem(key()) || '{}')); } catch (e) { return { s: {} }; } };
  const put = o => { try { localStorage.setItem(key(), JSON.stringify(o)); } catch (e) {} };
  const seen = c => { const o = st(); o.s[c] = 1; put(o); }, unsee = c => { const o = st(); delete o.s[c]; put(o); };
  const q = s => document.querySelector(s), shown = n => !!n && n.isConnected && n.getClientRects().length > 0 && n.getBoundingClientRect().height > 4;
  const inn = (id, s) => q('#screen-' + id + ' ' + s);

  // names, icons and texts of an item; the tools take their name and icon from the tool itself
  const item = id => {
    if (id.startsWith('gm-')) { const g = MWGames.G[id.slice(3)]; return { id, ic: g.ic, t: g.name(), d: g.sub() }; }
    const r = D.items[id]; if (!r) return null; let ic = r[0], t = r[1] && X(r[1]);
    if (!t) { const o = window.MWTools && MWTools.T[id.slice(3)]; if (!o) return null; ic = o.ic; t = o.name(); }
    return { id, ic, t, d: X(r[2]), who: r[3] };
  };
  const forMe = id => { const w = (D.items[id] || [])[3]; return !w || (w === 'k') === isKid(); };

  // ---------- 1. where is each thing on the screen
  const homeB = c => () => inn('home', c);
  const AT = {
    snap: homeB('.mw-snap'), duo: homeB('.mw-duo'), gsbar: homeB('.mw-gsbar'), tools: homeB('.mw-tools'), games: homeB('.mw-games'), cur: () => inn('home', '.mw-cur2') || inn('home', '.mw-cur:not(.mw-tools):not(.mw-games):not(.mw-exm)'), exm: homeB('.mw-exm'), quick: homeB('.mw-quick'), gear: homeB('.mw-gear'), tabbar: () => q('.mw-tabbar'),
    kbook: homeB('.mw-tiles.big .mw-tile:nth-child(1)'), kstory: homeB('.mw-tiles.big .mw-tile:nth-child(2)'), kapple: homeB('.mw-tiles.big .mw-tile:nth-child(3)'), kpizza: homeB('.mw-tiles.big .mw-tile:nth-child(4)'), ktools: homeB('.mw-tiles.big .mw-tile:nth-child(5)'),
    svtools: () => inn('solver', '.sv2-tools'), svpad: () => inn('solver', '.sv-pad:not(.collapsed)'), svhand: () => inn('solver', '.sv-opts .sv-seg'), svhint: () => inn('solver', '.sv-hintbtn'), svgo: () => inn('solver', '.sv-go'), svhist: () => inn('solver', '.sv-histbtn'),
    svlang: () => inn('solver', '.sv-lsw'), svexport: () => inn('solver', '.sv-act.main'), svvoice: () => [...document.querySelectorAll('#screen-solver .sv-act')].find(b => b.textContent.includes('🔊')),
    bdtools: () => q('.bd-tools'), bdgo: () => q('.bd-go'),
    csbox: () => inn('adv', '.cs-box'), modes: () => inn('adv', '.cur-modes'), year: () => inn('adv', '.yr-card .eg-branch') || inn('adv', '.yr-card'), advtop: () => inn('adv', '.adv-focus'),
    lssim: () => inn('adv', '.ls-sim'), lsprac: () => inn('adv', '.ls-prac > *'), lstop: () => inn('adv', '.ls-top'),
    egxlist: () => inn('adv', '.egx-paper .egx-sum') || inn('adv', '.egx-list'), egxnight: () => inn('adv', '.egx-night'), mock: () => inn('adv', '.p-card .pbtn.big'),
    pftop: () => inn('profile', '.mw-prof-top + .mw-btn'), pfquick: () => inn('profile', '.mw-quick'), pfschool: () => { const h = q('#mw-school-sec'); return shown(h) ? h : null; },
    sthelp: () => inn('settings', '.gd-row'), stlook: () => inn('settings', '.mw-themes'),
    tlgrid: () => q('.tl-ov .tl-grid'), gmclock: () => q('.gm-ov .gm-clock')
  };
  // the user is writing (Practice and the daily challenge focus an empty answer box by themselves: that does not count)
  const typing = () => document.body.classList.contains('mw-typing') && !(App.screen === 'adv' && document.activeElement && document.activeElement.value === '' && window.Adv && ['practice', 'daily'].includes(Adv.tab));
  // which part is open now (null = nothing to explain, or something else is on top)
  function where() {
    if (!App.profile || document.hidden) return null;
    if ([...document.querySelectorAll('.sv-sheet, .sim-ov, .mw-upd.big, .hp-ov, .gs-ov, .tl-modal')].some(shown)) return null;
    if (shown(q('#gate')) || shown(q('.adv-modal')) || typing() || document.body.classList.contains('sv-vplay')) return null;
    if ((window.MWKAR && MWKAR.view) || (window.MWMap && MWMap.view)) return null;
    if (q('.bd-ov')) return 'board';
    const gm = q('.gm-ov'); if (gm) return window.MWGames && !MWGames.cur ? 'games' : null; // each game already explains itself on first open
    const tl = q('.tl-ov'); if (tl) { const c = window.MWTools && MWTools.cur; return !c ? 'tools' : D.items['tl-' + c] ? 'tl-' + c : null; }
    const kl = q('.kl-ov'); if (kl) return kl.querySelector('.kl-list, .kl-item') ? 'kidlessons' : null;
    const s = App.screen;
    if (s === 'home') return isKid() ? 'kidhome' : 'home';
    if (s === 'solver') return shown(AT.svlang()) && shown(AT.svvoice()) ? 'solution' : 'solver';
    if (s === 'profile' || s === 'settings') return s;
    if (s === 'adv') {
      const t = window.Adv && Adv.tab;
      if (inn('adv', '.ls-bar')) return 'lesson';
      if (t === 'learn') return shown(AT.modes()) ? 'learn' : null;
      if (t === 'exam') return shown(inn('adv', '.egx-list')) || shown(AT.mock()) ? 'exam' : null; // never over a running exam
      if (['mist', 'plan', 'duel', 'daily', 'practice', 'cards'].includes(t)) return t;
      if (t === 'me') return 'progress';
    }
    return null;
  }
  const stepsOf = c => {
    const mk = s => { const it = s.length === 2 ? item(s[1]) : null; return { at: s[0] ? AT[s[0]] : null, ic: it ? it.ic : '', t: it ? it.t : X(s[1]), d: it ? it.d : X(s[2]) }; };
    if (D.tours[c]) return D.tours[c].map(mk).filter(s => !s.at || shown(s.at()));
    return D.items[c] ? [mk([null, c])] : [];
  };

  // ---------- 2. the coach: dims the screen, lights one thing, explains it
  let G = null;
  const hush = () => { try { window.Voice && Voice.stop && Voice.stop(); } catch (e) {} };
  function say(t) { try { window.Voice && Voice.raw && Voice.raw(t, App.lang); } catch (e) {} }
  function end(mark) {
    if (!G) return; const g = G; G = null; clearTimeout(g.t); hush(); g.ov.remove(); removeEventListener('resize', place); if (mark !== false) seen(g.c); if (g.y) g.y();
  }
  function start(c, steps, force) {
    if (G) end(false); steps = steps || stepsOf(c); if (!steps.length) return;
    if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
    const first = (c === 'home' || c === 'kidhome') && !force;
    const ov = el('div', 'gd-ov'); ov.dir = rtl() ? 'rtl' : 'ltr'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true');
    const probe = el('i', 'gd-probe'), hole = el('div', 'gd-hole'), card = el('div', 'gd-card'); card.tabIndex = -1; ov.append(probe, hole, card); document.body.appendChild(ov);
    // the page keeps its scroll position after the tour
    const sc = q('#screen-' + App.screen + ' .mw-body, #screen-' + App.screen + ' .adv-body'), y0 = sc ? sc.scrollTop : 0;
    G = { c, steps, i: first ? -1 : 0, ov, probe, hole, card, y: () => { if (sc && sc.isConnected) sc.scrollTop = y0; } };
    addEventListener('resize', place); paint();
  }
  function move(d) { if (!G) return; hush(); G.i += d; if (G.i >= G.steps.length) return end(); paint(); }
  function paint() {
    const g = G, card = g.card, s = g.steps[g.i]; card.innerHTML = '';
    if (!s) { // welcome
      const n = App.profile && App.profile.name; card.className = 'gd-card hi';
      card.append(el('div', 'gd-ic', '👋'), el('b', 'gd-t', u('hi') + (n ? (rtl() ? '\u200f، ' : ', ') + '\u2068' + n + '\u2069' : '') + (rtl() ? '\u200f!' : '!')), el('p', 'gd-d', u('hiT')));
      card.append(btn('gd-b on', u('go'), () => move(1)), btn('gd-b', u('no'), () => { const o = st(); o.off = 1; put(o); end(); }));
    } else {
      card.className = 'gd-card'; const n = g.steps.length, last = g.i === n - 1;
      const h = el('div', 'gd-h'); if (s.ic) h.appendChild(el('span', 'gd-ic', s.ic)); h.append(el('b', 'gd-t', s.t)); const v = btn('gd-v', '🔊', () => say(s.t + '. ' + s.d)); v.setAttribute('aria-label', u('hear')); h.appendChild(v);
      const row = el('div', 'gd-row-b');
      if (n > 1) { if (!last) row.appendChild(btn('gd-s', u('skip'), () => end())); const c = el('span', 'gd-n', (g.i + 1) + ' / ' + n); c.dir = 'ltr'; row.appendChild(c); if (g.i > 0) { const pv = btn('gd-b gd-p', rtl() ? '›' : '‹', () => move(-1)); pv.setAttribute('aria-label', u('prev')); row.appendChild(pv); } }
      row.appendChild(btn('gd-b on', last ? u('ok') : u('next'), () => move(1)));
      card.append(h, el('p', 'gd-d', s.d), row);
      if (isKid()) { try { Voice.speak(s.t + '. ' + s.d, App.lang); } catch (e) {} } // young children listen (follows the narrator switch)
      const t = s.at && s.at(); if (t) { try { t.scrollIntoView({ block: 'center', inline: 'nearest' }); } catch (e) {} }
    }
    place(); clearTimeout(g.t); g.t = setTimeout(place, 260); try { card.focus({ preventScroll: true }); } catch (e) {}
  }
  function place() {
    const g = G; if (!g) return; const s = g.steps[g.i], t = s && s.at && s.at(), H = g.hole, C = g.card;
    // text size = body zoom, and WebViews measure zoomed boxes differently: the probe (100px wide) tells the real ratio
    const k = 100 / (g.probe.getBoundingClientRect().width || 100), o = g.ov.getBoundingClientRect(), W = o.width * k, VH = o.height * k;
    if (!shown(t)) { g.ov.classList.add('plain'); C.style.top = ''; return; }
    g.ov.classList.remove('plain'); const r = t.getBoundingClientRect(), p = 6;
    const y1 = Math.max(4, (r.top - o.top) * k - p), y2 = Math.min(VH - 4, (r.bottom - o.top) * k + p), x1 = Math.max(4, (r.left - o.left) * k - p), x2 = Math.min(W - 4, (r.right - o.left) * k + p);
    const ch = C.offsetHeight, gap = 12, below = VH - y2 - gap - 10, above = y1 - gap - 10;
    if (below < ch && above < ch && !s.sc) { s.sc = 1; try { t.scrollIntoView({ block: 'start' }); } catch (e) {} return place(); } // no room on either side: bring it to the top of the page
    let top, b2 = y2; if (below >= ch) top = y2 + gap; else if (above >= ch) top = y1 - gap - ch; else { top = VH - ch - 10; b2 = Math.max(y1 + 40, Math.min(y2, top - gap)); }
    H.style.cssText = `left:${x1}px;top:${y1}px;width:${x2 - x1}px;height:${Math.max(0, b2 - y1)}px`; C.style.top = Math.max(8, top) + 'px';
  }

  // ---------- 3. when to show it: after a tap or a screen change, once the screen has settled
  let T = 0;
  function check(left) {
    clearTimeout(T); if (G && !G.ov.isConnected) end(false); if (G) return; const o = st(); if (o.off || !App.profile) return;
    const c = where(); if (!c || o.s[c]) return;
    T = setTimeout(() => { if (G || where() !== c) return left > 0 ? check(left - 1) : 0; const s = stepsOf(c); if (s.length) start(c, s); else if (left > 0) check(left - 1); }, c === 'solution' ? 1400 : 500);
  }
  const soon = () => { clearTimeout(T); T = setTimeout(() => check(4), 250); };
  document.addEventListener('click', e => { if (!G && !(e.target.closest && e.target.closest('.gd-ov'))) soon(); }, true);
  const show0 = App.show; App.show = function (...a) { if (G && a[0] !== this.screen) end(false); const r = show0.apply(this, a); soon(); return r; };
  const back0 = App.back; App.back = function () { if (G) { if (G.i > 0) move(-1); else end(); return true; } return back0.call(this); };
  document.addEventListener('keydown', e => { if (G && e.key === 'Escape') { e.preventDefault(); end(); } });

  // ---------- 4. Settings › Help
  const adv = t => () => { App.homeReturn = true; Adv.open(t); };
  const tapTile = n => () => { App.showHome(); const b = inn('home', '.mw-tiles.big .mw-tile:nth-child(' + n + ')'); if (b) b.click(); };
  const solver = f => () => { App.solverReturn = 'home'; App.openSolver(''); if (f) f(); };
  const OPEN = {
    tabs: () => App.showHome(), search: () => MWSearch.open(''), type: solver(), photo: solver(() => Solver.pickPhoto()), board: solver(() => Solver.openBoard()), hint: solver(), history: solver(() => Solver.showHistory()),
    homework: () => { adv('practice')(); Adv.homeworkPick(); }, learn: adv('learn'), models: adv('exam'), night: adv('exam'), mock: adv('exam'), practice: adv('practice'), daily: adv('daily'), mist: adv('mist'), plan: adv('plan'), duel: adv('duel'), cards: adv('cards'), focus: () => { adv('practice')(); Adv.focusMenu(); },
    ar: () => { adv('learn')(); const b = inn('adv', '.adv-ar'); if (b) b.click(); }, progress: adv('me'), kidlessons: () => App.kidLessons(), stories: tapTile(2), apples: tapTile(3), pizza: tapTile(4), games: () => MWGames.open(),
    report: () => { adv('me')(); setTimeout(() => Adv.report(), 60); }, me: () => App.showProfile(), look: () => App.showSettings(), privacy: () => App.openPrivacy()
  };
  const opener = id => id.startsWith('tl-') ? () => MWTools.open(id.slice(3)) : id.startsWith('gm-') ? () => { MWGames.open(); setTimeout(() => { MWGames.left() > 0 ? MWGames.open(id.slice(3)) : MWGames.timeUp && MWGames.timeUp(); }, 30); } : OPEN[id];
  const fold = s => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f\u064b-\u0652\u0640]/g, '').replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه');
  function help(focusId) {
    const old = q('.hp-ov'); if (old) old.remove(); if (window.MWNew) MWNew.seen('guide');
    const ov = el('div', 'kl-ov hp-ov'); ov.dir = rtl() ? 'rtl' : 'ltr';
    const head = el('header', 'mw-head'), bk = btn('mw-ic', rtl() ? '›' : '‹', () => ov.remove()); bk.setAttribute('aria-label', u('back')); head.append(bk, el('b', 'mw-title', u('help')), el('span', 'mw-ic ghost', ''));
    const body = el('div', 'hp-body'); ov.append(head, body); document.body.appendChild(ov);
    body.appendChild(el('p', 'hp-intro', u('intro')));
    if (App.profile) body.appendChild(btn('gd-b on hp-tour', '▶ ' + u('tour'), () => { ov.remove(); App.showHome(); setTimeout(() => start(isKid() ? 'kidhome' : 'home', null, true), 350); }));
    const inp = el('input', 'hp-in'); inp.type = 'search'; inp.placeholder = u('find'); inp.setAttribute('aria-label', u('find')); inp.autocomplete = 'off'; body.appendChild(inp);
    const list = el('div', 'hp-list'); body.appendChild(list);
    const row = (id, open) => {
      const it = item(id); if (!it) return null; const d = el('details', 'hp-it'); if (open) d.open = true;
      const s = el('summary'); s.append(el('span', 'hp-ic', it.ic), el('b', '', it.t)); d.append(s, el('p', '', it.d));
      const f = App.profile && opener(id); if (f) d.appendChild(btn('gd-b hp-go', u('open') + (rtl() ? ' ‹' : ' ›'), () => { ov.remove(); hush(); const c = { type: 'solver', hint: 'solver', models: 'exam', night: 'exam', mock: 'exam', me: 'profile', look: 'settings' }[id] || id; unsee(c); f(); soon(); }));
      return d;
    };
    const ids = sec => sec[2].flatMap(i => i === '*games' ? Object.keys((window.MWGames && MWGames.G) || {}).map(k => 'gm-' + k) : [i]).filter(forMe);
    const draw = () => {
      const w = fold(inp.value).split(/\s+/).filter(Boolean); list.innerHTML = ''; let n = 0;
      D.secs.forEach(sec => {
        const L = ids(sec); if (!L.length) return;
        if (w.length) { L.forEach(id => { const it = item(id); if (it && w.every(x => fold(it.t + ' ' + it.d + ' ' + X(sec[1])).includes(x))) { list.appendChild(row(id, n < 3)); n++; } }); return; }
        const d = el('details', 'hp-sec'), s = el('summary'); s.append(el('span', 'hp-ic', sec[0]), el('b', '', X(sec[1]))); d.appendChild(s);
        const fill = () => { if (d.childElementCount < 2) L.forEach(id => { const r = row(id, id === focusId); if (r) d.appendChild(r); }); }; // built on first open: the page appears at once
        d.addEventListener('toggle', () => { if (d.open) fill(); }); if (focusId && L.includes(focusId)) { fill(); d.open = true; } list.appendChild(d); n++;
      });
      if (!n) list.appendChild(el('p', 'hp-intro', u('none')));
    };
    let t = 0; inp.oninput = () => { clearTimeout(t); t = setTimeout(draw, 180); }; draw();
    if (App.profile) {
      const r = el('div', 'mw-set hp-sw'), b = btn('mw-switch' + (st().off ? '' : ' on'), '', () => { const o = st(); if (o.off) delete o.off; else o.off = 1; put(o); b.classList.toggle('on', !o.off); b.setAttribute('aria-pressed', String(!o.off)); });
      b.appendChild(el('i')); b.setAttribute('aria-label', u('auto')); r.append(el('span', '', u('auto')), b); body.appendChild(r);
      body.appendChild(btn('mw-btn', '↻ ' + u('again'), () => { put({ s: {} }); b.classList.add('on'); App.toast && App.toast(u('againOk')); }));
    }
  }
  // the Help row is the first thing in Settings
  const set0 = App.showSettings;
  App.showSettings = function (...a) {
    const r = set0.apply(this, a), body = inn('settings', '.mw-body');
    if (body && !body.querySelector('.gd-row')) {
      const b = btn('gd-row', '', () => help()), tx = el('span', 'gd-row-t'); tx.append(el('b', '', u('help')), el('small', '', u('helpS'))); b.append(el('span', 'gd-row-ic', rtl() ? '؟' : '?'), tx);
      if (window.MWNew) b.appendChild(MWNew.badge('guide')); b.appendChild(el('span', 'gd-row-go', rtl() ? '‹' : '›')); body.prepend(b);
    }
    return r;
  };
  window.MWGuide = { help, start, check: soon, where, reset: () => put({ s: {} }) };
})();
