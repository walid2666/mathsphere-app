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
    bulb: 'M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.5c.7.7 1 1.5 1 2.5h6c0-1 .3-1.8 1-2.5A6 6 0 0 0 12 3z',
    spark: 'M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z'
  };
  const FN = ['sin', 'cos', 'tan', 'log', 'π', '∫', 'd/dx', 'lim', 'xʸ', '⌫'];
  const KP = ['7', '8', '9', '÷', 'x', '4', '5', '6', '×', 'x²', '1', '2', '3', '−', '√', '0', '.', '=', '+', '( )'];
  const INS = { log: 'log(', lim: 'lim x→', 'xʸ': '^', '( )': '()' };
  const mk = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; };

  const key0 = S.key;
  S.key = function (k) {
    if (!(k in INS)) return key0.call(this, k);
    const t = this.input, v = t.value, a = t.selectionStart ?? v.length, b = t.selectionEnd ?? v.length, s = INS[k];
    t.value = v.slice(0, a) + s + v.slice(b);
    const c = a + (k === '( )' ? 1 : s.length); t.setSelectionRange(c, c);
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
    this.kbTog = mk('button', 'sv2-mini'); this.kbTog.type = 'button';
    this.kbTog.onclick = e => { e.stopPropagation(); me.setKb(me.kbMode === 'sys' ? 'calc' : 'sys', true); };
    tools.append(this.photoBtn, this.boardBtn, this.kbTog);
    this.input.addEventListener('focus', () => { if (me.kbMode !== 'sys') { me.pad.classList.remove('collapsed'); setTimeout(() => document.body.classList.remove('mw-typing'), 120); } });
    this.input.addEventListener('input', () => me.fitIn());
    disp.append(tools, this.input);
    inRow.replaceWith(disp);
    // keypad: maths functions row + numbers
    this.pad.innerHTML = '';
    const fk = mk('div', 'sv2-fk'), kp = mk('div', 'sv2-kp');
    FN.forEach(k => { const b = mk('button', 'sv-key fn' + (k === '⌫' ? ' del' : '')); b.type = 'button'; b.textContent = k; b.onclick = () => { me.key(k); me.fitIn(); }; fk.appendChild(b); });
    KP.forEach(k => { const b = mk('button', 'sv-key' + (/^[0-9.]$/.test(k) ? ' num' : ' op')); b.type = 'button'; b.textContent = k; b.onclick = () => { me.key(k); me.fitIn(); }; kp.appendChild(b); });
    this.pad.append(fk, kp);
    // actions: help me understand + solve
    const act = mk('div', 'sv2-act');
    this.hintBtn.classList.add('sv2-help'); this.goBtn.classList.add('sv2-go');
    act.append(this.hintBtn, this.goBtn);
    const opts = host.querySelector('.sv-opts');
    host.insertBefore(this.pad, opts.nextSibling);
    host.insertBefore(act, this.pad.nextSibling);
    host.insertBefore(this.kbBtn, act.nextSibling);
    const kbs = this.setKb;
    this.setKb = function (m, f) { kbs.call(this, m, f); me.paintTools(); if (m !== 'sys' && host.classList.contains('sv-empty')) me.pad.classList.remove('collapsed'); };
    let m0 = null; try { m0 = JSON.parse(localStorage.getItem('mwk.kbMode2')); } catch (e) {}
    this.setKb(m0 === 'sys' ? 'sys' : 'calc', false);
    this.pad.classList.remove('collapsed');
    this.applyLang();
    new MutationObserver(() => me.fitIn()).observe(host, { attributes: true, attributeFilter: ['class'] }); // empty page ↔ solution
  };
  const kbsave = (m) => { try { localStorage.setItem('mwk.kbMode2', JSON.stringify(m)); } catch (e) {} };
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
    const v = t.value, long = Math.max(...v.split('\n').map(s => s.length)), n = Math.max(long, v.length / 2), words = /[\u0621-\u064A]{3,}/.test(v);
    t.style.fontSize = n > 40 || words && v.length > 30 ? '20px' : n > 24 || /\n/.test(v) || words ? '24px' : '';
    // a line that starts with Arabic words goes right to left, a line of maths stays left to right
    t.style.unicodeBidi = words ? 'plaintext' : ''; t.style.textAlign = words ? 'start' : '';
    // after solving, the box is as tall as the problem: no line is cut in half (up to a third of the screen, then it scrolls)
    t.style.height = ''; t.style.maxHeight = ''; t.style.flex = '';
    if (v && this.host && !this.host.classList.contains('sv-empty')) { const m = Math.max(150, Math.round(innerHeight * .34)); t.style.maxHeight = m + 'px'; t.style.flex = '0 0 auto'; t.style.height = 'auto'; t.style.height = Math.min(m, t.scrollHeight + 2) + 'px'; }
  };
  S.paintTools = function () {
    if (!this.kbTog) return;
    const sys = this.kbMode === 'sys';
    // new-feature badge on the title (Walid's standing rule); home.js (MWNew) loads after this file
    if (!this._nbDone && window.MWNew) { this._nbDone = 1; const b = MWNew.badge('solvetxt2'); if (b.nodeType === 1) this._nb = b; }
    if (this._nb && this._nb.parentNode !== this.titleEl) this.titleEl.appendChild(this._nb);
    kbsave(this.kbMode);
    this.photoBtn.innerHTML = svg(IC.cam) + '<span>' + L(['صوّر', 'Photo', 'Photo', 'Foto', 'Foto']) + '</span>';
    this.boardBtn.innerHTML = svg(IC.board) + '<span>' + L(['السبورة', 'Whiteboard', 'Tableau', 'Pizarra', 'Quadro']) + '</span>';
    this.kbTog.innerHTML = sys ? svg(IC.sym) + '<span>' + L(['لوحة الرموز', 'Maths keys', 'Touches maths', 'Teclas', 'Teclas']) + '</span>'
      : svg(IC.kbd) + '<span>' + L(['لوحة الهاتف', 'Phone keyboard', 'Clavier', 'Teclado', 'Teclado']) + '</span>';
    this.goBtn.innerHTML = svg(IC.spark) + '<span>' + L(['حلّ بالخطوات', 'Solve', 'Résoudre', 'Resolver', 'Resolver']) + '</span>';
    this.hintBtn.innerHTML = svg(IC.bulb) + '<span>' + this.T().hintMode + '</span>';
    this.hintBtn.classList.toggle('on', !!this.hintMode);
    this.input.placeholder = L(['اكتب المسألة هنا…', 'Type the problem…', 'Écris le problème…', 'Escribe el problema…', 'Escreve o problema…']);
  };
  const al0 = S.applyLang;
  S.applyLang = function () { al0.call(this); this.paintTools && this.paintTools(); };
  const po0 = S.paintOpts;
  S.paintOpts = function () { po0.call(this); if (this.kbTog) { this.hintBtn.innerHTML = svg(IC.bulb) + '<span>' + this.T().hintMode + '</span>'; } };
  const ex0 = S.showExamples;
  S.showExamples = function () { ex0.call(this); if (this.pad && this.kbMode !== 'sys') this.pad.classList.remove('collapsed'); };
  const run0 = S.run;
  S.run = function () { if (this._nb && window.MWNew) { MWNew.seen('solvetxt2'); this._nb.remove(); this._nb = null; } const r = run0.apply(this, arguments); setTimeout(() => this.fitIn(), 0); return r; };
  const open0 = S.open;
  S.open = function () { const r = open0.apply(this, arguments); this.fitIn(); return r; };
})();
