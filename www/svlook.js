// Web 236 (Walid 2026-12-20, idea 2 of 5): new look for «حلّ بالخطوات»:
// a display card (photo · whiteboard · keyboard switch + the problem), style chips,
// a maths-symbol keypad, then «ساعدني أفهم» + «حلّ بالخطوات». The phone keyboard stays one tap away.
(function () {
  if (!window.Solver) return;
  const S = window.Solver, LI = () => Math.max(0, ['ar', 'en', 'fr', 'es', 'pt'].indexOf(S.lang));
  const L = a => a[LI()] || a[1];
  const svg = d => '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + d + '"/></svg>';
  const IC = {
    cam: 'M4 8h3l2-3h6l2 3h3v11H4zM12 9.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7z',
    board: 'M3 4h18v12H3zM8 20l4-4 4 4M7 12l3-3 2 2 4-4',
    kbd: 'M2.5 6h19v12h-19zM6 10h1M10 10h1M14 10h1M18 10h.01M7 14h10',
    sym: 'M5 7h6M8 4v6M14 7h5M5 17l5-5M10 17l-5-5M14 15h5M14 19h5',
    wipe: 'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5',
    bulb: 'M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.5c.7.7 1 1.5 1 2.5h6c0-1 .3-1.8 1-2.5A6 6 0 0 0 12 3z',
    spark: 'M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z'
  };
  const WIPE = ['مسح الكل', 'Clear all', 'Tout effacer', 'Borrar todo', 'Limpar tudo'];
  const FN = ['sin', 'cos', 'tan', 'log', 'π', '∫', 'd/dx', 'lim', 'xʸ', '⌫'];
  const KP = ['7', '8', '9', '÷', 'x', '4', '5', '6', '×', 'x²', '1', '2', '3', '−', '√', '0', '.', '=', '+', '( )'];
  // web 449: the signs a pupil could not reach from the numbers page
  const S1 = ['sin⁻¹', 'cos⁻¹', 'tan⁻¹', 'ln', 'e', '°', '∞', '∛', '|x|', '⌫'];
  const S2 = ['x', 'y', 'z', 'θ', 'n', '<', '>', '≤', '≥', '≠', '[ ]', '%', '!', ':', '/', 'a', 'b', ',', '↵'];
  // web 454: signs beside the phone keyboard, one tap each, without leaving it
  const QS = ['x²', 'xʸ', '√', '÷', '×', '( )', '=', 'π', 'θ', '°', '≤', '≥', '≠', '|x|', '∛', '∫', '∞', 'sin', 'cos', 'tan', 'log', 'ln', '↵'];
  const INS = { log: 'log(', lim: 'lim x→', 'xʸ': '^', '( )': '()', 'sin⁻¹': 'sin⁻¹(', 'cos⁻¹': 'cos⁻¹(', 'tan⁻¹': 'tan⁻¹(', ln: 'ln(', '∛': '∛(', '|x|': '||', '[ ]': '[]', '↵': '\n', ',': ', ' };
  // web 457 (Walid): the same calculator in Arabic or English signs; one switch turns every key, in its own place
  const AF = { '.': '٫', x: 'س', y: 'ص', z: 'ع', n: 'ن', a: 'أ', b: 'ب', e: 'هـ', 'x²': 'س²', 'xʸ': 'س<sup>ص</sup>', sin: 'جا', cos: 'جتا', tan: 'ظا', log: 'لو', ln: 'لو<sub>هـ</sub>', lim: 'نهـا', 'd/dx': 'ء/ءس', 'sin⁻¹': 'جا<sup>−١</sup>', 'cos⁻¹': 'جتا<sup>−١</sup>', 'tan⁻¹': 'ظا<sup>−١</sup>', '|x|': '|س|', '%': '٪', ',': '،' };
  const AI = { '.': '٫', x: 'س', y: 'ص', z: 'ع', n: 'ن', a: 'أ', b: 'ب', e: 'هـ', sin: 'جا(', cos: 'جتا(', tan: 'ظا(', log: 'لو(', ln: 'لو_هـ(', lim: 'نهـا س←', 'd/dx': 'ء/ءس(', 'sin⁻¹': 'جا⁻¹(', 'cos⁻¹': 'جتا⁻¹(', 'tan⁻¹': 'ظا⁻¹(', '%': '٪', ',': '، ' };
  const ard = d => '٠١٢٣٤٥٦٧٨٩'[d], sa = () => window.MWArk && MWArk.cc() === 'sa';
  const face = k => /^\d$/.test(k) ? ard(k) : k === 'π' && sa() ? 'ط' : AF[k] || k, put = k => /^\d$/.test(k) ? ard(k) : k === 'π' && sa() ? 'ط' : AI[k];
  S.face = function (k) { return this.keyAr() ? face(k) : k; }; // the sign on a key, for the discussion's keypad too
  S.keyAr = function () {
    if (!window.MWArk || this.lang !== 'ar' && this._kar == null) return false;
    if (this._kar == null) { try { this._kar = JSON.parse(localStorage.getItem('mwk.calcAr')); } catch (e) { } }
    return this._kar == null ? MWArk.book() : !!this._kar;
  };
  const mk = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; };

  const key0 = S.key;
  S.key = function (k) {
    const A = this.keyAr() ? put(k) : null;
    if (!A && !(k in INS)) return key0.call(this, k);
    const t = this.input, v = t.value, a = t.selectionStart ?? v.length, b = t.selectionEnd ?? v.length, s = A || INS[k];
    t.value = v.slice(0, a) + s + v.slice(b);
    const c = a + (/^(\( \)|\|x\||\[ \])$/.test(k) ? 1 : s.length); t.setSelectionRange(c, c);
    window.Sound && Sound.op && Sound.op();
  };

  const mount0 = S.mount;
  S.mount = function (host, getLang, onBack) {
    mount0.call(this, host, getLang, onBack);
    const me = this, inRow = this.input.parentNode;
    host.classList.add('sv2');
    // display card: tools row + the problem box
    const disp = mk('div', 'sv2-disp'), tools = mk('div', 'sv2-tools');
    this.photoBtn.className = 'sv2-mini is-photo'; this.boardBtn.className = 'sv2-mini';
    // web 454: one tap empties the box and the old answer, and the keyboard is ready for the next problem
    this.wipeBtn = mk('button', 'sv2-mini sv2-wipe'); this.wipeBtn.type = 'button';
    this.wipeBtn.onclick = e => { e.stopPropagation(); if (window.MWNew) MWNew.seen('solvewipe'); if (me._wpn) { me._wpn.remove(); me._wpn = null; } me.newPage(); };
    tools.append(this.photoBtn, this.boardBtn, this.wipeBtn);
    // web 449: three pages of one keyboard, always in sight: numbers · letters (the phone's own keyboard) · signs
    this.kbTabs = mk('div', 'sv2-tabs');
    ['abc', 'num', 'sym'].forEach(k => { const b = mk('button', 'sv2-tab'); b.type = 'button'; b.dataset.k = k; b.onclick = e => { e.stopPropagation(); me.kbPage(k); }; this.kbTabs.appendChild(b); });
    this.flipBtn = mk('button', 'sv2-flip', '<i>عربي</i><i>EN</i>'); this.flipBtn.type = 'button'; this.kbTabs.appendChild(this.flipBtn);
    this.flipBtn.onclick = e => { e.stopPropagation(); me._kar = !me.keyAr(); try { localStorage.setItem('mwk.calcAr', JSON.stringify(me._kar)); } catch (x) { } if (window.MWNew) MWNew.seen('solvear'); if (me._arn) { me._arn.remove(); me._arn = null; } me.paintTools(); };
    this.kbTabs.addEventListener('mousedown', e => { if (e.target.closest('.sv2-flip')) e.preventDefault(); });
    // web 454 (Walid): the phone keyboard is the main one. A tap on the box opens it, unless the numbers or signs page is in use
    this.input.addEventListener('click', () => { if (me.kbMode !== 'sys' && (!me.input.value || me.pad.classList.contains('collapsed'))) me.kbPage('abc'); });
    { // the phone keyboard was closed with Back: the box lets go, so the tab bar comes back and a tap opens it again
      const vv = window.visualViewport, H = () => vv ? vv.height : innerHeight; let up = false, w = innerWidth, top = H();
      (vv || window).addEventListener('resize', () => { const h = H(); if (innerWidth !== w) { w = innerWidth; top = h; up = false; return; } top = Math.max(top, h); if (h < top - 120) up = true; else if (up && h > top - 80) { up = false; if (me.kbMode === 'sys') me.input.blur(); } });
    }
    this.input.addEventListener('focus', () => { if (me.kbMode !== 'sys') { setTimeout(() => { if (me.kbMode !== 'sys') document.body.classList.remove('mw-typing'); }, 120); } });
    this.input.addEventListener('input', () => { me.fitIn(); me.wipeSee(); });
    disp.append(tools, this.input);
    inRow.replaceWith(disp);
    // keypad: maths functions row + numbers
    this.pad.innerHTML = '';
    const fk = mk('div', 'sv2-fk'), kp = mk('div', 'sv2-kp');
    FN.forEach(k => { const b = mk('button', 'sv-key fn' + (k === '⌫' ? ' del' : '')); b.type = 'button'; b.dataset.k = k; b.onclick = () => { me.key(k); me.fitIn(); }; fk.appendChild(b); });
    KP.forEach(k => { const b = mk('button', 'sv-key' + (/^[0-9.]$/.test(k) ? ' num' : ' op')); b.type = 'button'; b.dataset.k = k; b.onclick = () => { me.key(k); me.fitIn(); }; kp.appendChild(b); });
    const s1 = mk('div', 'sv2-fk sy'), s2 = mk('div', 'sv2-kp sy');
    [[S1, s1], [S2, s2]].forEach(([A, box]) => A.forEach(k => { const b = mk('button', 'sv-key ' + (k === '⌫' ? 'fn del' : box === s1 ? 'fn' : k === '↵' ? 'op nl' : 'op')); b.type = 'button'; b.dataset.s = b.dataset.k = k; b.onclick = () => { me.key(k); me.fitIn(); if (k === '↵') me.input.scrollTop = 1e6; }; box.appendChild(b); }));
    this.pad.append(fk, kp, s1, s2);
    this.quick = mk('div', 'sv2-quick');
    QS.forEach(k => { const b = mk('button', 'sv-key'); b.type = 'button'; b.dataset.s = b.dataset.k = k; b.onclick = e => { e.stopPropagation(); me.key(k); me.fitIn(); me.wipeSee(); if (k === '↵') me.input.scrollTop = 1e6; }; this.quick.appendChild(b); });
    // the box keeps the cursor (and the phone keyboard stays up) while a key is tapped
    [this.pad, this.quick].forEach(z => z.addEventListener('mousedown', e => e.preventDefault()));
    this.pad.addEventListener('click', () => me.wipeSee());
    // actions: help me understand + solve
    const act = mk('div', 'sv2-act');
    this.hintBtn.classList.add('sv2-help'); this.goBtn.classList.add('sv2-go');
    act.append(this.hintBtn, this.goBtn);
    const opts = host.querySelector('.sv-opts');
    host.insertBefore(this.kbTabs, opts.nextSibling);
    host.insertBefore(this.quick, this.kbTabs.nextSibling);
    host.insertBefore(this.pad, this.quick.nextSibling);
    host.insertBefore(act, this.pad.nextSibling);
    host.insertBefore(this.kbBtn, act.nextSibling);
    const kbs = this.setKb;
    this.setKb = function (m, f) { kbs.call(this, m, f); me.paintTools(); };
    this.setKb('sys', false);
    const seen = () => { const sys = me.kbMode === 'sys'; host.classList.toggle('kb-open', sys ? document.activeElement === me.input : !me.pad.classList.contains('collapsed')); host.classList.toggle('kb-sys', sys); };
    this.input.addEventListener('focus', seen); this.input.addEventListener('blur', () => setTimeout(seen, 120));
    this.kbBtn.onclick = () => me.kbPage('abc');
    new MutationObserver(seen).observe(this.pad, { attributes: true, attributeFilter: ['class'] }); seen();
    this.applyLang();
    new MutationObserver(() => { me.fitIn(); me.wipeSee(); }).observe(host, { attributes: true, attributeFilter: ['class'] }); // empty page ↔ solution
  };
  S.kbPage = function (k) {
    this.pad.classList.toggle('sym', k === 'sym');
    if (k === 'abc') { this.setKb('sys', true); setTimeout(() => { if (this.kbMode === 'sys' && document.activeElement === this.input) document.body.classList.add('mw-typing'); }, 160); return; }
    if (this.kbMode === 'sys') this.setKb('calc', true);
    this.pad.classList.remove('collapsed'); this.paintTools();
    // the cursor stays in sight at the same place (inputmode none: the phone keyboard does not come up)
    setTimeout(() => { if (this.kbMode !== 'sys') this.input.focus({ preventScroll: true }); }, 60);
  };
  // the button is there whenever there is something to empty
  S.wipeSee = function () { if (this.wipeBtn && this.host) this.wipeBtn.classList.toggle('show', !!this.input.value || !this.host.classList.contains('sv-empty')); };
  const T0 = S.T; // the button under the solution carries the same name as the one above it
  S.T = function () { const t = T0.apply(this, arguments); if (t) t.newPage = L(WIPE); return t; };
  const np0 = S.newPage;
  S.newPage = function () {
    try { window.Voice && Voice.stop && Voice.stop(); window.AndroidTTS && AndroidTTS.stop && AndroidTTS.stop(); window.speechSynthesis && speechSynthesis.cancel(); } catch (e) { }
    np0.apply(this, arguments); if (this.host) this.host.scrollTop = 0;
    this.fitIn(); this.wipeSee(); this.kbPage('abc');
  };
  // web 446: a line of maths wider than the paper is made a little smaller, then goes on to a second line (it was cut at the edge)
  S.fit = function (page) {
    const go = () => page.querySelectorAll('.hl').forEach(h => {
      const p = h.parentElement, cs = getComputedStyle(p), room = p.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight), run = [...h.querySelectorAll('.hw-run')]; if (!(room > 0)) return;
      h.classList.remove('lw'); h.style.fontSize = '';
      const over = () => h.scrollWidth > room + 6 || h.offsetWidth > room + 6 || h.scrollWidth > h.clientWidth + 6;
      if (!over()) return;
      const f = parseFloat(getComputedStyle(h).fontSize); let n = f; while (over() && n > 19) { n -= 1.5; h.style.fontSize = n + 'px'; }
      if (over()) { h.style.fontSize = Math.min(f, 21) + 'px'; if (run.length) { h.classList.add('lw'); const cut = () => run.forEach(r => { if (!r.textContent.includes(',') || r.querySelector('.np')) return; let g = null; [...r.childNodes].forEach(t => { if (!g) { if (t.nodeType === 3) return; g = document.createElement('span'); g.className = 'np'; r.insertBefore(g, t); } g.appendChild(t); if (/,\s*$/.test(t.textContent)) g = null; }); }); cut(); if (over()) run.forEach(r => r.querySelectorAll('.np').forEach(g => { g.style.whiteSpace = 'normal'; })); } }
    });
    go(); if (document.fonts && document.fonts.ready) document.fonts.ready.then(go);
  };
  S.fitIn = function () {
    const t = this.input; if (!t) return;
    const v = t.value, long = Math.max(...v.split('\n').map(s => s.length)), n = Math.max(long, v.length / 2), words = /[\u0621-\u064A]{3,}/.test(v.replace(/جتا|ظتا|قتا|نه[ـ]*ا|لو_هـ/g, '')), rt = /[\u0621-\u064A\u0660-\u0669]/.test(v) && !/[A-Za-z]/.test(v);
    t.style.fontSize = n > 40 || words && v.length > 30 ? '20px' : n > 24 || /\n/.test(v) || words ? '24px' : '';
    // a line that starts with Arabic words goes right to left, a line of maths stays left to right
    t.style.direction = rt ? 'rtl' : ''; t.style.unicodeBidi = words && !rt ? 'plaintext' : ''; t.style.textAlign = words || rt ? 'start' : '';
    // after solving, the box is as tall as the problem: no line is cut in half (up to a third of the screen, then it scrolls)
    t.style.height = ''; t.style.paddingBottom = ''; t.style.maxHeight = ''; t.style.flex = '';
    if (v && this.host && !this.host.classList.contains('sv-empty')) { const m = Math.max(150, Math.round(innerHeight * .34)); t.style.maxHeight = m + 'px'; t.style.flex = '0 0 auto'; t.style.height = 'auto'; const need = t.scrollHeight + 2, c = getComputedStyle(t), lh = parseFloat(c.lineHeight) || parseFloat(c.fontSize) * 1.35, top = parseFloat(c.paddingTop) || 0; if (need <= m) t.style.height = need + 'px'; else { t.style.paddingBottom = '0px'; t.style.height = Math.round(top + Math.floor((m - top - 2) / lh) * lh + 2) + 'px'; } }
  };
  // the pen writes line by line, but a long solution (or its drawing) never takes more than about 24 seconds to appear
  const ink0 = S.ink;
  if (ink0) S.ink = function (L) {
    const r = ink0.apply(this, arguments); const E = [...(L || [])].filter(z => z && z.style && z.style.animationDelay), end = Math.max(0, ...E.map(z => (parseFloat(z.style.animationDelay) || 0) + (parseFloat(z.style.animationDuration) || 0)));
    if (end > 24) { const k = 24 / end; E.forEach(z => { z.style.animationDelay = (parseFloat(z.style.animationDelay) * k).toFixed(2) + 's'; z.style.animationDuration = Math.max(.25, parseFloat(z.style.animationDuration) * k).toFixed(2) + 's'; }); }
    return r;
  };
  S.paintTools = function () {
    if (!this.kbTabs) return;
    const ar = this.keyAr(), flip = ar || this.lang === 'ar' || /^(eg|sa|kw|ae|qa)$/.test(window.MWArk ? MWArk.cc() : '');
    [this.pad, this.quick].forEach(z => { z.classList.toggle('ar', ar); z.querySelectorAll('[data-k]').forEach(b => { b.innerHTML = ar ? face(b.dataset.k) : b.dataset.k.replace('<', '&lt;'); b.dir = ar ? 'rtl' : 'ltr'; }); });
    this.flipBtn.hidden = !flip; this.flipBtn.firstChild.className = ar ? 'on' : ''; this.flipBtn.children[1].className = ar ? '' : 'on';
    this.flipBtn.setAttribute('aria-label', L(['قلب المفاتيح بين العربية والإنجليزية', 'Switch the keys between Arabic and English', 'Passer les touches en arabe ou en anglais', 'Cambiar las teclas entre árabe e inglés', 'Mudar as teclas entre árabe e inglês']));
    if (!this._ard && window.MWNew) { this._ard = 1; const b = MWNew.badge('solvear'); if (b.nodeType === 1) this._arn = b; }
    if (this._arn) this.flipBtn.appendChild(this._arn);
    this.photoBtn.innerHTML = svg(IC.cam) + '<span>' + L(['صوّر', 'Photo', 'Photo', 'Foto', 'Foto']) + '</span>';
    this.boardBtn.innerHTML = svg(IC.board) + '<span>' + L(['السبورة', 'Whiteboard', 'Tableau', 'Pizarra', 'Quadro']) + '</span>';
    const now = this.kbMode === 'sys' ? 'abc' : this.pad.classList.contains('sym') ? 'sym' : 'num';
    const TB = { num: [ar ? '١٢٣' : '123', L(['أرقام', 'Numbers', 'Chiffres', 'Números', 'Números'])], abc: [this.lang === 'ar' ? 'أ ب ج' : 'ABC', L(['حروف', 'Letters', 'Lettres', 'Letras', 'Letras'])], sym: [ar ? 'س ≤ θ' : 'θ ≤ y', L(['رموز', 'Signs', 'Signes', 'Signos', 'Sinais'])] };
    this.kbTabs.querySelectorAll('.sv2-tab').forEach(b => { const k = b.dataset.k; b.innerHTML = '<b>' + TB[k][0] + '</b><span>' + TB[k][1] + '</span>'; b.classList.toggle('on', k === now); b.setAttribute('aria-pressed', k === now); });
    this.wipeBtn.innerHTML = svg(IC.wipe) + '<span>' + L(WIPE) + '</span>';
    if (!this._wpd && window.MWNew) { this._wpd = 1; const b = MWNew.badge('solvewipe'); if (b.nodeType === 1) this._wpn = b; }
    if (this._wpn) this.wipeBtn.appendChild(this._wpn);
    const nl = this.pad.querySelector('.nl'); if (nl) nl.textContent = '↵ ' + L(['سطر جديد', 'New line', 'Ligne', 'Línea', 'Linha']);
    this.goBtn.innerHTML = svg(IC.spark) + '<span>' + L(['حلّ بالخطوات', 'Solve', 'Résoudre', 'Resolver', 'Resolver']) + '</span>';
    this.hintBtn.innerHTML = svg(IC.bulb) + '<span>' + this.T().hintMode + '</span>';
    this.hintBtn.classList.toggle('on', !!this.hintMode);
    this.input.placeholder = L(['اكتب المسألة هنا…', 'Type the problem…', 'Écris le problème…', 'Escribe el problema…', 'Escreve o problema…']);
  };
  const sk0 = S.syncKb;
  S.syncKb = function () { sk0.call(this); if (this.pad.classList.contains('collapsed')) this.kbBtn.textContent = '⌨  ' + L(['لوحة الكتابة', 'Keyboard', 'Clavier', 'Teclado', 'Teclado']) + '  ▲'; };
  const al0 = S.applyLang;
  S.applyLang = function () { al0.call(this); this.paintTools && this.paintTools(); };
  const po0 = S.paintOpts;
  S.paintOpts = function () { po0.call(this); if (this.kbTabs) { this.hintBtn.innerHTML = svg(IC.bulb) + '<span>' + this.T().hintMode + '</span>'; } };
  const ex0 = S.showExamples;
  S.showExamples = function () { ex0.call(this); if (this.wipeBtn) setTimeout(() => this.wipeSee(), 0); };
  const run0 = S.run;
  S.run = function () { if (this.kbTabs && this.input.value.trim()) { this.input.blur(); if (this.kbMode !== 'sys') this.setKb('sys', false); } const r = run0.apply(this, arguments); setTimeout(() => { this.fitIn(); this.wipeSee(); }, 0); return r; };
  const open0 = S.open;
S.open = function () {
    if (this.kbTabs) { this.pad.classList.remove('sym'); this.setKb('sys', false); }
    const r = open0.apply(this, arguments); this.fitIn(); this.wipeSee();
    // an empty page is there to be typed on: the phone keyboard comes up, unless a photo, the board or the history was asked for
    clearTimeout(this._ot); this._ot = setTimeout(() => {
      const t = this.input, q = t.getBoundingClientRect(), at = q.width && document.elementFromPoint(q.left + q.width / 2, q.top + q.height / 2);
      if (this.kbMode === 'sys' && !t.value && at === t) t.focus({ preventScroll: true });
    }, 350);
    return r;
  };
  ['pickPhoto', 'openBoard', 'showHistory'].forEach(k => { const f = S[k]; if (f) S[k] = function () { clearTimeout(this._ot); this.input && this.input.blur(); return f.apply(this, arguments); }; });
})();
