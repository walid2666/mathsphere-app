/* Web 457 (Walid 2026-12-30): one calculator, Arabic or English signs with one switch, the same result in both.
   A problem typed in Arabic signs (س ، جتا ، لو ، نهـا ، ٣٢١) is read into the engine's letters (read), solved by the same engine,
   and its solution is written back in the pupil's own signs, right to left, as in the Arabic ministry books (back). */
(function () {
  'use strict';
  const S = window.Solver; if (!S || !window.MWNt) return;
  const AR = '\u0621-\u064A', FN = { 'جا': 'sin', 'جتا': 'cos', 'ظا': 'tan', 'قا': 'sec', 'قتا': 'csc', 'ظتا': 'cot', 'لو': 'log' };
  const V = { 'س': 'x', 'ص': 'y', 'ع': 'z', 'ن': 'n', 'م': 'm', 'ل': 'l', 'ك': 'k', 'ر': 'r', 'ت': 't', 'ق': 'q', 'أ': 'a', 'ا': 'a', 'ب': 'b', 'ج': 'c' };
  const cc = () => { try { return String(App.profile && App.profile.cc || '').toLowerCase(); } catch (e) { return ''; } };
  // the signs printed in this pupil's own ministry book: the first choice of the calculator, until the pupil turns the switch
  function book() {
    if (S.lang !== 'ar') return false; const c = cc(); let y = '';
    try { const a = JSON.parse(localStorage.getItem('mwk.adv.' + App.profile.id) || 'null') || {}; y = String(a.ck || a.grade || ''); } catch (e) { }
    const n = window.MWNota && MWNota.of(c, y); if (n) return n.l === 'ar'; if (c === 'sa') return !/sec/i.test(y); if (c === 'kw') return !/g1[0-2]/i.test(y);
    return !c || c === 'eg';
  }
  const wd = s => s.replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/(\d)٬(?=\d{3})/g, '$1').replace(/(\d)٫(?=\d)/g, '$1.').replace(/٪/g, '%');

  // ---------- Arabic signs → the engine's letters. Words stay as they are. Returns null when there is nothing Arabic to read
  function read(src) {
    const s0 = String(src || ''), N = { d: /[٠-٩]/.test(s0) ? 1 : /[0-9]/.test(s0) ? 0 : (S.keyAr ? S.keyAr() : 1) ? 1 : 0, m: {} };
    let s = wd(s0).replace(/[\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g, ''), hit = 0;
    if (!new RegExp('[' + AR + ']').test(s)) return s === s0 ? null : { t: s, N };
    const set = (l, a) => { N.m[l] = a; hit++; return l; };
    s = s.replace(/نه[ـ]*[اـ]ا?(?![\u0621-\u064A])/g, () => { hit++; return 'lim'; }).replace(/ه[ـ]+/g, '\uE001').replace(/ج[ـ]+/g, 'ج').replace(/([سصعنملكرتقأبد])ـ+/g, '$1');
    s = s.replace(new RegExp('لو\\s*(?:_\\s*)?[({]?\\s*\uE001\\s*[)}]?(?![' + AR + '])', 'g'), (m, i, z) => /^لو\s*\(/.test(m) ? m : (hit++, N.e = 1, 'ln')).replace(/لو_\{(\d+)\}/g, 'لو_$1');
    // ⁵ق₂ , ٥ق٢ , ق(٥، ٢) combinations; the same with ل for permutations
    const sm = q => q.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]/g, c => '⁰¹²³⁴⁵⁶⁷⁸⁹'.indexOf(c)).replace(/[₀-₉]/g, c => '₀₁₂₃₄₅₆₇₈₉'.indexOf(c));
    s = s.replace(/(^|[^\u0621-\u064A])([قل])\s*\(\s*(\d+)\s*[،,]\s*(\d+)\s*\)/g, (m, a, k, n, q) => { hit++; return a + (k === 'ق' ? 'C(' : 'P(') + n + ',' + q + ')'; })
      .replace(/(?:\^?\{?(\d+)\}?|([⁰¹²³⁴⁵⁶⁷⁸⁹]+))\s?([قل])\s?(?:_?\{?(\d+)\}?|([₀-₉]+))/g, (m, a, b, k, c, d) => { hit++; return (k === 'ق' ? 'C(' : 'P(') + (a || sm(b)) + ',' + (c || sm(d)) + ')'; });
    // derivatives and integrals: ءص/ءس  د/دس  ∫ … ءس
    s = s.replace(/\(\s*([ءد][²³]?[سصنع]?)\s*\)\s*\/\s*\(\s*([ءد][سصنع][²³]?)\s*\)/g, '$1/$2');
    s = s.replace(/[ءد]([²³]?)\s*([سصنع]?)\s*\/\s*[ءد]([سصنع])([²³]?)/g, (m, p, y, x, q) => 'd' + p + (y ? set(V[y], y) : '') + '/d' + set(V[x], x) + q)
      .replace(new RegExp('(^|[^' + AR + '])ء\\s?([سصنع\uE001])(?![' + AR + '])', 'g'), (m, a, x) => a + ' d' + (x === '\uE001' ? set('θ', 'هـ') : set(V[x], x)));
    if (/∫/.test(s)) s = s.replace(new RegExp('(^|[^' + AR + '])د\\s?([سصن])\\s*$'), (m, a, x) => a + ' d' + set(V[x], x));
    // functions, with their letter written on (جاس) or apart (جا س)
    s = s.replace(new RegExp('(^|[^' + AR + '])(جتا|ظتا|قتا|جا|ظا|قا|لو)(?=$|[^' + AR + ']|[سصعنأب\uE001](?![' + AR + ']))', 'g'), (m, a, f, i, z) => {
      const r = z.slice(i + m.length); if (f === 'لو' && !/^\s*(?:[\d(_₀-₉^]|[سصعنأب](?![\u0621-\u064A]))/.test(r) || f !== 'لو' && /^\s*$/.test(r)) return m;
      hit++; return a + FN[f] + (/^[سصعنأب\uE001]/.test(r) ? ' ' : '');
    });
    // د(س) is f(x), ر(س) is g(x) beside it
    s = s.replace(new RegExp('(^|[^' + AR + '])([در])(\\s*[′\'’″]{0,2}(?:⁻¹)?\\s*)\\((?=\\s*[-−]?[\\dسص]|\\s*[در]\\s*\\()', 'g'), (m, a, f, p) => f === 'د' ? a + set('f', 'د') + p.trim() + '(' : /[د]\s*\(|f\(/.test(s) || new RegExp('ر\\s*\\(\\s*س\\s*\\)\\s*=').test(s) ? a + set('g', 'ر') + p.trim() + '(' : m);
    const words = (s.replace(/حل|المعادلة|المعادلتين|المعادلات|المتباينة|مجموعة|الحل|أوجد|اوجد|احسب|قيمة|ناتج|بسط|حلل|المقدار|إذا|اذا|كان|كانت|فأوجد|حيث|أو|في/g, '').match(new RegExp('[' + AR + ']{3,}', 'g')) || []).length;
    const one = (c, i, z, n) => {
      const a = z.slice(0, i), b = z.slice(i + n);
      if (/[سصع]/.test(c)) return c === 'ع' && words > 3 ? null : V[c];
      if (/^\s*[).:]/.test(b) && /(^|\n)\s*\(?$/.test(a) && c !== '\uE001') return null; // أ) is the name of a part
      if (/[أابجد\uE001]/.test(c) && /^\s*\)/.test(b) && /(^|[\s:؛،.])\(\s*$/.test(a) && !/(sin|cos|tan|sec|csc|cot|log|ln)\s*[²³]?\s*\(\s*$/.test(a)) return null; // (أ) too
      if (c === '\uE001') { if (/(sin|cos|tan|sec|csc|cot)\s*[²³⁴⁻¹]*\s*\(?\s*\d*\s*$/.test(a)) return 'θ'; if (/^\s*[\^²³⁴⁵⁶⁷⁸⁹⁻ˣ]/.test(b) || N.e || /∫|d\/d/.test(z)) { N.e = 1; return 'e'; } if (/(sin|cos|tan)\s*[²³]?\s*\(?\s*\d*\s*\uE001/.test(z)) return 'θ'; }
      if (words > 3) return null;
      if (c === 'ت' && (!/=/.test(z) || /[xyz]|(^|[^\u0621-\u064A])[سصع](?![\u0621-\u064A])/.test(z))) return 'i'; // (٤ + ٥ت) is a complex number
      if (!/[\d=+\-−×÷*\/^<>≤≥≠(|√∛_,،[]\s*$/.test(a) && !/^\s*[=+\-−×÷*\/^<>≤≥≠²³⁴)|_,،₀-₉!]/.test(b) && !(/[a-zسصعن]\s?$/.test(a) || /^\s?[سصعن](?![\u0621-\u064A])/.test(b))) return null;
      if (/[من]/.test(c) && /\d\s*$/.test(a) && words && !/^\s*[=+\-−×÷*\/^²³]/.test(b)) return null; // ٥ م is a length
      return c === '\uE001' ? 'h' : c === 'د' ? 'd' : V[c] || null;
    };
    const run = new RegExp('(^|[^' + AR + '\uE001])([' + AR + '\uE001]{1,3})(?![' + AR + '\uE001])', 'g');
    for (let k = 0; k < 2; k++) s = s.replace(run, (m, p, w, i, z) => {
      const at = i + p.length;
      if (w.length > 1 && !/^[سصعأبنم\uE001]*[سصع][سصعأبنم\uE001]*$/.test(w)) return m; // سص , أس
      if (w.length > 1 && /^(بس|نص|عن|من|مع|بع|سن)$/.test(w)) return m;
      let r = ''; for (let j = 0; j < w.length; j++) { const c = w[j], v = w.length > 1 ? (c === '\uE001' ? 'e' : V[c]) : one(c, at + j, z, 1); if (!v) return m; r += v; }
      [...w].forEach((c, j) => set(r[j], c === '\uE001' ? 'هـ' : c === 'ج' ? 'جـ' : c)); return p + r;
    });
    s = s.replace(/(?<![a-z])([a-z][²³⁴-⁹]*)[ \u00a0]+(?=[a-z](?![a-z(]))/g, '$1') // س ص is one product: xy
      .replace(/\uE001/g, 'هـ').replace(/\b(sin|cos|tan|sec|csc|cot|log|ln)(?=\d)/g, '$1 ');
    if (/\blim\b/.test(s)) s = s.replace(/←/g, '→').replace(/lim\s*_?\s*[({]\s*([a-z]\s*→\s*[^(){}]+)[)}]/, 'lim $1 ');
    if (/\blim\b/.test(s)) s = s.replace(/(sin|cos|tan)([²³]?)\s+(-?\d*[a-z][²³]?)(?![a-z\d(^])/g, '$1$2($3)');
    if (hit) s = s.replace(/([\d)a-zθ])\s*،\s*(?=[\d(a-zθ−\-])/g, '$1, ').replace(/\s*؛\s*/g, ' ; ');
    if (!hit && !N.d) return null;
    return { t: s, N };
  }

  // ---------- the engine's text → the pupil's signs
  const L0 = { x: 'س', y: 'ص', z: 'ع', a: 'أ', b: 'ب', c: 'جـ', d: 'د', e: 'هـ', f: 'د', g: 'ر', h: 'هـ', k: 'ك', l: 'ل', m: 'م', n: 'ن', p: 'ق', q: 'ق', r: 'ر', s: 'ف', t: 'ت', u: 'ع', v: 'ل', w: 'و', i: 'ت', j: 'ى', A: 'أ', B: 'ب', C: 'جـ', D: 'د', E: 'هـ', F: 'و', G: 'ز', H: 'ح', M: 'م', N: 'ن', O: 'و', P: 'ل', Q: 'ك', R: 'ح', S: 'جـ', T: 'ت', X: 'س', Y: 'ص' };
  const FB = { sin: 'جا', cos: 'جتا', tan: 'ظا', sec: 'قا', csc: 'قتا', cot: 'ظتا', log: 'لو', ln: 'لو_هـ', logb: 'لو_ب', lim: 'نهـا', sqrt: '√', or: 'أو', and: 'و', if: 'إذا', mod: 'باقي', max: 'العظمى', min: 'الصغرى' };
  const ad = s => s.replace(/(\d)\.(?=\d)/g, '$1٫').replace(/(\d),(?=\d{3}(?!\d))/g, '$1٬').replace(/[0-9]/g, d => '٠١٢٣٤٥٦٧٨٩'[d]).replace(/%/g, '٪');
  function back(t, N) {
    if (typeof t !== 'string' || !t) return t;
    const L = c => N.m[c] || L0[c] || L0[c.toLowerCase()] || c, xs = w => [...w].map(L).join('\u00a0');
    let s = t.replace(/ⁿ/g, '^n').replace(/ˣ/g, '^x').replace(/ʸ/g, '^y')
      .replace(/(^|[^A-Za-z])d([²³]?)([a-z]?)\/d([a-zθ])([²³]?)(?![A-Za-z])/g, (m, a, p, y, x, q) => a + '(ء' + p + (y ? L(y) : '') + ')/(ء' + L(x) + q + ')')
      .replace(/(^|[^A-Za-z])d([xyztuθ])(?![A-Za-z])/g, (m, a, x) => a + (x === 'θ' ? 'ء\u00a0θ' : 'ء' + L(x)))
      .replace(/(^|[^A-Za-z])([CP])\((\d+)\s*,\s*(\d+)\)/g, (m, a, k, n, q) => a + (k === 'C' ? 'ق(' : 'ل(') + n + ' ، ' + q + ')')
      // xy/2: two letters above a bar stay together
      .replace(/(^|[^A-Za-z\d.)])(\d*[a-z]{2}[²³]?)(?=\s?\/)/g, (m, a, w) => FB[w.replace(/[\d²³]/g, '')] ? m : a + '(' + w + ')').replace(/\/\s?(\d*[a-z]{2}[²³]?)(?![A-Za-z(])/g, (m, w) => FB[w.replace(/[\d²³]/g, '')] ? m : '/(' + w + ')')
      .replace(/\+ C(?![A-Za-z(])/g, '+ ث')
      .replace(/([a-z])(?=(?:sin|cos|tan|sec|csc|cot|log|ln)(?![A-Za-z]))/g, (m, c, i, z) => /[A-Za-z]/.test(z[i - 1] || '') ? m : c + '\u00a0')
      .replace(/[A-Za-z]+/g, (w, i, z) => FB[w] || (w === 'NaN' ? w : w.length === 1 ? L(w) : /^[a-z]{2,3}$/.test(w) || /^[A-Z]{2,3}$/.test(w) ? xs(w) : w))
      .replace(/(^|[^\u0621-\u064A])(جا|جتا|ظا|قا|قتا|ظتا|لو|لو_هـ)(?=\u00a0?[سصعنهأبلمكرتقدθ\d√]ـ?(?![\u0621-\u064A]))/g, '$1$2 ')
      .replace(/→/g, '←').replace(/⇒/g, '⇐').replace(/⟶/g, '⟵').replace(/⟹/g, '⟸')
      .replace(/ ,(?=\s|$)|,(?=\s)/g, ' ،').replace(/ {2,}،/g, ' ،');
    if (N.p) s = s.replace(/π/g, 'ط');
    return N.d ? ad(s) : s;
  }
  const memo = new WeakMap();
  function conv(e) {
    if (e._arx) return e; const h = memo.get(e); if (h) return h;
    const N = e._ar, c = Object.assign({}, e, { _arx: { d: N.d } }), f = t => back(t, N);
    if (Array.isArray(e.multi)) c.multi = e.multi.map(x => conv(Object.assign({}, x, { _ar: N })));
    ['problem', 'given', 'required', 'construction'].forEach(k => { if (typeof e[k] === 'string') c[k] = f(e[k]); });
    if (e.answer != null) c.answer = f(String(e.answer)).replace(/(\S) {3}(?=\S)/g, '$1 ،  ').replace(/،\s*،/g, '،');
    if (Array.isArray(e.steps)) c.steps = e.steps.map(x => Object.assign({}, x, x.t ? { t: f(x.t) } : null, x.m ? { m: f(x.m).replace(/ {3,}(?=\([1-9١-٩]\)\s*(?:\n|$))/g, ' … ').replace(/([^\s،:⟵⟸⇐]) {3,}(?=[^\s،⟵⟸⇐✓])/g, '$1 ،  ') } : null));
    if (e.graph && Array.isArray(e.graph.fns)) c.graph = Object.assign({}, e.graph, { fns: e.graph.fns.map(q => Object.assign({}, q, { label: f(q.label) })) });
    memo.set(e, c); return c;
  }
  const nt = window.MWNt, sol0 = nt.sol, ctx0 = nt.ctx; let dg = false;
  nt.sol = function (e, lang) {
    dg = false; if (!e || !e._ar && !e._arx) return sol0(e, lang);
    sol0(null, lang); if (lang !== 'ar' || e.error || e.kind === 'error') return e;
    dg = !!(e._ar || { d: e._arx.d }).d; return conv(e);
  };
  nt.exp = (f => function (e, lang) { const k = dg, r = e && e._ar ? nt.sol(e, lang) : f(e, lang); dg = k; return r; })(nt.exp);
  nt.ctx = function (u) {
    if (!dg || !u || u._nt) return ctx0(u); u._nt = 1; const ft = u.fillText;
    u.fillText = function (t, x, y, m) { t = String(t); if (/^[-−]?[0-9.]+°?$/.test(t)) t = ad(t.replace(/^[-−]/, '')) + (/^[-−]/.test(t) ? '−' : ''); return m === undefined ? ft.call(u, t, x, y) : ft.call(u, t, x, y, m); };
  };

  // ---------- the solver reads the Arabic text, and keeps the pupil's own text in the box, the history and the online request
  let now = null;
  const run0 = S.run, ren0 = S.render, ai0 = S.aiSolve, rem0 = S.remember, hin0 = S.renderHints;
  S.run = function () {
    const box = this.input, q = box.value; let r = /[\u0621-\u064A٠-٩٫٪]/.test(q) ? read(q) : null;
    const sum = /^\s*(?:اطرح|اضرب|اقسم|اجمع|add|subtract|multiply|divide)\s*:?\s+([\d\s.,+\-−×÷*\/()]+)$/i.exec(r ? r.t : q); if (sum) r = { t: sum[1], N: r ? r.N : { d: 0, m: {}, la: 1 } };
    // جا(٣٠ : a bracket opened by a key and never closed is closed at the end, as on any calculator
    const t0 = r ? r.t : q, gap = /\n/.test(t0.trim()) || /[[\]]/.test(t0) ? 0 : (t0.match(/\(/g) || []).length - (t0.match(/\)/g) || []).length;
    if (gap > 0 && gap < 4) r = { t: t0.trim() + ')'.repeat(gap), N: r ? r.N : { d: 0, m: {}, la: 1 } };
    if (!r) { now = null; return run0.apply(this, arguments); }
    if (cc() === 'sa') r.N.p = 1; now = { q, t: r.t.trim(), N: r.N }; box.value = r.t;
    try { return run0.apply(this, arguments); } finally { box.value = q; const k = now; setTimeout(() => { if (now === k && now) now.old = 1; }, 0); }
  };
  S.render = function (e) { if (now && !now.old && e && !e.photo && !e._ar && this.out === this.mainOut) { if (!now.N.la) e._ar = now.N; e._qt = now.t; e.q = now.q; } return ren0.apply(this, arguments); };
  if (hin0) S.renderHints = function (e) { return hin0.call(this, e && e._ar ? nt.sol(e, this.sl()) : e); };
  S.remember = function (e, t) { if (now && t && t.text && !t.img && e && e._qt) t = { text: e.q }; return rem0.call(this, e, t); };
  if (ai0) S.aiSolve = function (o) { if (now && o && o.text && o.text.trim() === now.t) o = Object.assign({}, o, { text: now.q }); return ai0.call(this, o); };
  // «اشرح لي» reads the pupil's own letters: سين and صاد, not «إكس»
  const spk0 = S.speakMath;
  if (spk0) S.speakMath = function (t, lg) { const e = this.last; if (lg === 'ar' && e && e._ar && typeof t === 'string') t = back(t, e._ar).replace(/←/g, '→').replace(/نهـا/g, 'lim').replace(/لو_هـ/g, 'ln'); return spk0.call(this, t, lg); };
  const exp0 = S.explainStep;
  if (exp0) S.explainStep = function (i, lg) { const r = exp0.apply(this, arguments), e = this.last; if (lg === 'ar' && e && e._ar && r) ['show', 'm'].forEach(k => { if (typeof r[k] === 'string') r[k] = back(r[k], e._ar); }); return r; };
  window.MWArk = { read, back, cc, book, latin: t => { const r = read(t); return r ? r.t : t; } };
})();
