/* The tutor's own mathematics (master prompt, stage 2: sections 4 and 5). No AI, no network, no cost, nothing on the screen.
     diagnose(problem, work, sol)  the first line of a student's work that is wrong, and WHY: the wrong rule itself is tried on the line before it
     twin(problem, sol, rnd)       the same skill with other numbers; the new question is solved and checked here before anyone sees it
     skillOf(problem, sol)         the skill a problem trains (names of the practice topics, so that both share one record)
   Rule of the house (as in server/engine.js): a line is called wrong only when that is proved; what cannot be decided is "open" and is said to be open. */
(function (root) {
  'use strict';

  /* ---------- reading what a pupil writes ---------- */
  const AD = '٠١٢٣٤٥٦٧٨٩', SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹', FR = { '½': '(1/2)', '⅓': '(1/3)', '⅔': '(2/3)', '¼': '(1/4)', '¾': '(3/4)', '⅕': '(1/5)', '⅖': '(2/5)', '⅗': '(3/5)', '⅘': '(4/5)', '⅙': '(1/6)', '⅛': '(1/8)', '⅜': '(3/8)', '⅝': '(5/8)', '⅞': '(7/8)' };
  const AF = [['جتا', 'cos'], ['ظتا', 'cot'], ['قتا', 'csc'], ['جا', 'sin'], ['ظا', 'tan'], ['قا', 'sec'], ['لو', 'log'], ['نها', 'lim']], AL = { 'س': 'x', 'ص': 'y', 'ع': 'z', 'ن': 'n', 'م': 'm', 'ل': 'l', 'ك': 'k', 'أ': 'a', 'ا': 'a', 'ب': 'b', 'ج': 'c', 'جـ': 'c', 'د': 'd', 'ر': 'r', 'ف': 'v', 'ت': 't', 'ح': 'h', 'ق': 'q', 'و': 'w', 'هـ': 'e', 'ه': 'e', 'ز': 'Z', 'ث': 'C', 'خ': 'K', 'ذ': 'D', 'ش': 'S', 'ض': 'W', 'غ': 'G', 'ي': 'Y' };
  let decC = false; // «٣,٤٢»: the comma of this problem is the decimal sign (Kuwait's books)
  function norm(s) {
    s = String(s == null ? '' : s).replace(/[\u200e\u200f\u202a-\u202e\u2060\u2066-\u2069\u0640\u064B-\u0652]/g, m => m === '\u0640' ? '\u0640' : '')
      .replace(/([٠-٩]),([٠-٩]+)(?![٠-٩])/g, (m, a, b) => b.length !== 3 || decC ? a + '٫' + b : m).replace(/[٠-٩]/g, d => AD.indexOf(d)).replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/(\d)٬(?=\d{3})/g, '$1').replace(/٫/g, '.').replace(/(\d),(?=\d{3}(?!\d))/g, '$1')
      .replace(/[½⅓⅔¼¾⅕⅖⅗⅘⅙⅛⅜⅝⅞]/g, c => FR[c]).replace(/[⁻]?[⁰¹²³⁴⁵⁶⁷⁸⁹]+/g, m => '^(' + m.replace('⁻', '-').replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]/g, c => SUP.indexOf(c)) + ')').replace(/ⁿ/g, '^n')
      .replace(/[−–—]/g, '-').replace(/[×✕✖∙·•]/g, '*').replace(/[÷∶]/g, ' ÷ ').replace(/⁄/g, '/').replace(/٪/g, '%').replace(/π|(^|[^\u0621-\u064A])ط(?![\u0621-\u064A])/g, '$1 pi ').replace(/<=|≤/g, '≤').replace(/>=|≥/g, '≥').replace(/!=|≠/g, '≠').replace(/≃|≅(?=\s*[\d.])|~=/g, '≈').replace(/[،؛]/g, m => m === '؛' ? ';' : ',').replace(/[′’]/g, "'").replace(/⟹|⇒|⟸|→|←|∴|∵|⟶/g, ' ; ').replace(/(^|\s)(?:صفر|صفرًا|zero)(?=\s|$)/g, '$1 0 ').replace(/\bsqrt\b/g, '√').replace(/\bcbrt\b/g, '∛').replace(/\*\*/g, '^').replace(/θ/g, ' θ ');
    s = s.replace(/(^|[^\u0621-\u064A])(جتا|ظتا|قتا|جا|ظا|قا|لو)(?=\s*(?:\^|[\d(√]|[سصعنهأبج](?![\u0621-\u064A])))/g, (m, a, f) => a + ' ' + AF.find(x => x[0] === f)[1] + ' ');
    s = s.replace(/(^|[^\u0621-\u064A])نق(?![\u0621-\u064A])/g, '$1 r ').replace(/([\u0621-\u064A])\u0640(?![\u0621-\u064A])/g, (m, c) => c === 'ه' ? m : c);
    s = s.replace(/(^|[^\u0621-\u064A])(هـ|[\u0621-\u064A])(?![\u0621-\u064A\u0640])/g, (m, a, c) => c === 'و' ? (/^\s/.test(a || ' ') ? a + ' ; ' : a + 'w') : AL[c] ? a + AL[c] : m);
    s = s.replace(/(^|[^\u0621-\u064A])((?:[سصعن]){2,3})(?![\u0621-\u064A])/g, (m, a, w) => a + [...w].map(c => AL[c]).join(''));
    return s;
  }
  // words are taken away; «أو / or» separates the values of the unknown
  const WD = '[\\u0621-\\u064A]{2,}|[A-Za-z]{4,}', OPW = new RegExp('(?:^|[=(≈]|[-+*/÷])\\s*(?:(?:' + WD + ')\\s*)+[-+*/÷)]|[-+*/÷]\\s*(?:(?:' + WD + ')\\s*)+(?:$|[=≈)])');
  function sides(s, words) { // «المساحة = الطول × العرض = ٥ × ٣»: a side made of words is no calculation; «٢ ساعة و ٣٧ دقيقة», «٧ آلاف», «١:٣٠» are amounts, not equalities
    if (/\d\s*:\s*\d\d(?!\d)/.test(s) && /[\u0621-\u064A]{3,}|[AaPp]\.?[Mm]/.test(s)) return null; if (/عشرات|آحاد|احاد|مئات|آلاف|الاف|ألف|مليون|(?:^|\s)مئة|thousand|hundred|\btens\b|\bones\b|million/.test(s)) return null;
    const P = s.split(/([=≈])/); if (P.length < 3) return s; const w = x => (x.match(new RegExp(WD, 'g')) || []).map(y => y.slice(0, 3));
    for (let i = 0; i + 2 < P.length; i += 2) { const L0 = P[i]; if (/^\s*[\d./]+\s*(?:[\u0621-\u064A]{2,}|[a-zA-Z]{1,8})\s*$/.test(L0) && (words || w(L0).length)) { const a = w(L0), b = w(P.slice(i + 2).join(' ')); if (a.length && b.length && b.some(y => !a.includes(y)) || /\d\s*[\u0621-\u064Aa-zA-Z]+\s*;\s*\d/.test(P[i + 2])) return null; if (/[a-zA-Z]\s*$/.test(L0) && /\d\s*[a-zA-Z]+\s*$/.test(P[P.length - 1])) return null; } }
    const keep = []; for (let i = 0; i < P.length; i += 2) if (!OPW.test(P[i])) keep.push(i); if (keep.length === (P.length + 1) / 2) return s; return keep.map((i, k) => (k ? P[i - 1] : '') + P[i]).join('') || null;
  }
  function bare(s, words) {
    s = sides(norm(String(s).replace(/(?:نهـ?ـ?ا|lim)[\s_({]*[^\s→]{1,3}\s*(?:→|->)\s*[-−]?[^\s()]+\)?/g, ' ')).replace(/([\u0621-\u064A]{2,})\s*\^\(\d\)/g, '$1'), words); if (s == null) return { s: '', had: true, amount: true };
    if (words) { const u = words === 'ar' ? 'm' : 'mglhsLNJW'; s = s.replace(new RegExp('(\\d)\\s+[' + u + '](?:\\^\\(\\d\\))?(?![A-Za-z(\\d])', 'g'), '$1').replace(new RegExp('(=[^=]*\\d)\\s*[' + u + '](?:\\^\\(\\d\\))?\\s*$'), '$1'); }
    s = s.replace(/(\d\s*)(?:[\u0621-\u064A]{2,}\s+)+[a-z]\s*[.؟?]?\s*$/, '$1');
    s = s.replace(/(^|\s)(?:أو|او)(?=\s)|\bor\b|\bou\b/gi, ' | OR | ').replace(/\band\b|\bet\b/gi, ' ; ');
    const had = /[\u0621-\u064A]{2,}|[A-Za-z]{4,}/.test(s.replace(/\| OR \|/g, ''));
    s = s.replace(/^[^=<>≤≥]*:(?=.*[\dA-Za-z])/, m => /[\u0621-\u064A]{2,}|[A-Za-z]{4,}/.test(m) ? ' ' : m).replace(/[\u0621-\u064A]+/g, ' ')
      .replace(/(\d|\))\s*(?:cm|mm|km|kg|ml|min|mm|EGP|SAR|KD|QR|AED|m\/s|km\/h|N\.m|dyn|newton|rad|sec|units?|deg)\b(?:\^\(\d\))?\.?/g, '$1')
      .replace(/\b(?!arcsin|arccos|arctan|asin|acos|atan|sinh|cosh|tanh|sin|cos|tan|cot|sec|csc|log|ln|exp|abs|lim|pi|OR)[a-z]{4,}\b/g, ' ').replace(/\b(?:so|then|thus|the|is|of|by|to|we|get|has|area)\b/g, ' ').replace(/[$«»"“”؟?!]+(?=\s|$)/g, ' ').replace(/✓|✔/g, '');
    return { s: s.replace(/\s+/g, ' ').trim(), had };
  }

  /* ---------- text to a tree ---------- */
  const FN = { sin: Math.sin, cos: Math.cos, tan: Math.tan, cot: x => 1 / Math.tan(x), sec: x => 1 / Math.cos(x), csc: x => 1 / Math.sin(x), asin: Math.asin, acos: Math.acos, atan: Math.atan, arcsin: Math.asin, arccos: Math.acos, arctan: Math.atan, sinh: Math.sinh, cosh: Math.cosh, tanh: Math.tanh, ln: Math.log, log: Math.log10, exp: Math.exp, abs: Math.abs, sqrt: Math.sqrt, cbrt: Math.cbrt }, TRIG = /^(sin|cos|tan|cot|sec|csc)$/;
  const FNS = Object.keys(FN).filter(k => k.length > 1).sort((a, b) => b.length - a.length).join('|'), TOK = new RegExp('\\s*(\\d+(?:\\.\\d+)?|\\.\\d+|' + FNS + '|pi|[A-Z]{1,3}(?:_\\w)?|[a-zθ]|[-+*/÷^()\\[\\]{}|√∛°%!±∞,\'])', 'y');
  function parse(src) {
    const t = [], sp = []; let r = String(src), i = 0; if (r.length > 400) return null;
    while (i < r.length) { if (/^\s*$/.test(r.slice(i))) break; TOK.lastIndex = i; const m = TOK.exec(r); if (!m) return null; t.push(m[1]); sp.push(/^\s/.test(m[0])); i = TOK.lastIndex; }
    if (!t.length) return null; let p = 0, bars = 0; const at = k => t[p + (k || 0)], isN = x => /^[\d.]/.test(x || '');
    const E = {};
    function sum() { let l = term(); while (at() === '+' || at() === '-') { const o = t[p++], q = term(); l = [o, l, q]; } return l; }
    const starts = () => { const x = at(); return x && (isN(x) || /^[A-Za-zθ√∛([{]/.test(x) || x === '|' && !bars || x === '∞'); };
    function term() {
      let l = sign(); for (;;) {
        if (at() === '*' || at() === '/' || at() === '÷') { const o = t[p++] === '*' ? '*' : '/', q = sign(); l = [o, l, q]; }
        else if (starts()) {
          if (isN(at()) && l[0] === 'n' && isN(t[p - 1]) && at(1) === '/' && isN(at(2)) && Number.isInteger(l[1]) && l[1] && sp[p] && +at() < +at(2)) { const a = +t[p], b = +t[p + 2]; p += 3; l = ['mix', l, ['/', ['n', a], ['n', b]]]; continue; } // 2 1/3
          if (isN(at())) throw E; const q = pow(); l = ['*', l, q, 1];
        } else return l;
      }
    }
    function sign() { if (at() === '-') { p++; return ['neg', sign()]; } if (at() === '+') { p++; return sign(); } if (at() === '±') { p++; return ['pm', sign()]; } return pow(); }
    function pow() { let b = post(); if (at() === '^') { p++; const e = at() === '-' ? (p++, ['neg', pow()]) : pow(); b = ['^', b, e]; } return b; }
    function post() { let b = prim(); for (;;) { if (at() === '°') { p++; b = ['deg', b]; } else if (at() === '%') { p++; b = ['/', b, ['n', 100]]; } else if (at() === '!') { p++; b = ['fact', b]; } else return b; } }
    function group(c) { p++; const q = sum(); if (at() !== c) throw E; p++; return q; }
    function prim() {
      const x = at(); if (x == null) throw E;
      if (isN(x)) { p++; if (at() === '/' && isN(at(1)) && at(2) !== '^' && at(2) !== '!' && !/^(?:[/^√∛]|[a-z]{2,})$/.test(at(-2) || '') && +at(1)) { p += 2; return ['/', ['n', +x, x], ['n', +t[p - 1], t[p - 1]]]; } return ['n', +x, x]; } if (x === '(') return ['par', group(')')]; if (x === '[') return ['par', group(']')]; if (x === '{') return ['par', group('}')];
      if (x === '|') { bars++; p++; const q = sum(); if (at() !== '|') throw E; p++; bars--; return ['f', 'abs', q]; }
      if (x === '√' || x === '∛') { p++; const n = x === '√' ? 'sqrt' : 'cbrt'; let q; if (/^[([{]$/.test(at() || '')) q = prim(); else { q = prim(); } return ['f', n, un(q)]; }
      if (x === 'pi') { p++; return ['pi']; } if (x === '∞') { p++; return ['n', Infinity]; }
      if (FN[x]) { p++; let e = null; if (at() === '^') { p++; e = at() === '-' ? (p++, ['neg', pow()]) : prim(); } if (e && un(e)[0] === 'neg' && TRIG.test(x)) { e = null; const a = arg(); return ['f', 'a' + x, a]; } const a = arg(), f = ['f', x, a]; return e ? ['^', f, un(e)] : f; }
      if (/^[A-Za-zθ]/.test(x)) { p++; return ['v', x]; } throw E;
    }
    function arg() { if (/^[([{]$/.test(at() || '')) return un(prim()); let l = pow(); if (l[0] === 'n' || l[0] === 'pi') { while (starts() && !isN(at()) && !FN[at()] && !/^[([{]$/.test(at())) l = ['*', l, pow(), 1]; } if (at() === '/' && l[0] === 'pi' && isN(at(1))) { p++; l = ['/', l, prim()]; } return at() === '°' ? (p++, ['deg', l]) : l; }
    try { const q = sum(); return p === t.length ? q : null; } catch (e) { if (e !== E) throw e; return null; }
  }
  const un = a => a && a[0] === 'par' ? un(a[1]) : a;
  const kids = a => a[0] === 'n' || a[0] === 'v' || a[0] === 'pi' ? [] : a[0] === 'f' ? [2] : a[0] === '+' || a[0] === '-' || a[0] === '*' || a[0] === '/' || a[0] === '^' || a[0] === 'mix' ? [1, 2] : [1];
  const vars = (a, o = new Set()) => { if (!a) return o; if (a[0] === 'v') o.add(a[1]); else kids(a).forEach(i => vars(a[i], o)); return o; };
  const has = (a, f) => f(a) || kids(a).some(i => has(a[i], f));
  const isE = a => a[0] === 'v' && a[1] === 'e';
  function val(a, E) {
    switch (a[0]) {
      case 'n': return a[1]; case 'pi': return Math.PI; case 'v': return E && a[1] in E ? E[a[1]] : a[1] === 'e' ? Math.E : NaN; case 'par': return val(a[1], E); case 'neg': return -val(a[1], E); case 'deg': return val(a[1], E) * Math.PI / 180;
      case '+': return val(a[1], E) + val(a[2], E); case '-': return val(a[1], E) - val(a[2], E); case '*': return val(a[1], E) * val(a[2], E); case '/': { const d = val(a[2], E); return Math.abs(d) < 1e-13 ? NaN : val(a[1], E) / d; }
      case 'mix': return val(a[1], E) + val(a[2], E); case 'fact': { const n = val(a[1], E); if (n < 0 || n > 170 || n % 1) return NaN; let r = 1; for (let i = 2; i <= n; i++) r *= i; return r; }
      case '^': { const b = val(a[1], E), e = val(a[2], E); if (b < 0 && e % 1) { const q = un(a[2]); if (q[0] === '/' && un(q[2])[0] === 'n' && un(q[2])[1] % 2 === 1 && un(q[1])[0] === 'n') return Math.pow(-Math.pow(-b, 1 / un(q[2])[1]), un(q[1])[1]); return NaN; } if (b === 0 && e <= 0) return NaN; return Math.pow(b, e); }
      case 'f': { let x = val(a[2], E); const d = un(a[2]); if (TRIG.test(a[1]) && d[0] === 'n' && Math.abs(d[1]) >= 10) x *= Math.PI / 180; const y = FN[a[1]](x); return typeof y === 'number' && Math.abs(y) > 1e13 ? NaN : y; }
    } return NaN;
  }
  /* a tree back to text, as a book prints it */
  const N = v => String(+(+v).toPrecision(12)).replace('-', '−'), UP = s => /^\d+$/.test(s) ? [...s].map(c => SUP[+c]).join('') : null;
  const PRI = { '+': 1, '-': 1, neg: 1.5, '*': 2, '/': 2, mix: 3, '^': 4 };
  function show(a, need = 0) {
    const w = (s, p) => p < need ? '(' + s + ')' : s;
    switch (a[0]) {
      case 'n': return a[1] < 0 && need > 1 ? '(' + N(a[1]) + ')' : N(a[1]); case 'pi': return 'π'; case 'v': return a[1]; case 'par': return show(a[1], need); case 'deg': return show(a[1], 4) + '°'; case 'fact': return show(a[1], 4) + '!';
      case 'neg': return w('−' + show(a[1], 2), 1.5); case '+': return w(show(a[1], 1) + ' + ' + show(a[2], 1.6), 1); case '-': return w(show(a[1], 1) + ' − ' + show(a[2], 1.6), 1); case 'mix': return show(a[1]) + ' ' + show(a[2]); case 'pm': return '±' + show(a[1], 2);
      case '*': { const l = show(a[1], 2), r = show(a[2], 2.5), tight = a[3] && !/^[\d−]/.test(r) && !/\/[^)]*$/.test(l); return w(l + (tight ? '' : ' × ') + r, 2); }
      case '/': return w(show(a[1], 2.5) + '/' + show(a[2], 2.6), 2);
      case '^': { const e = show(a[2]), b = show(a[1], 4.5), f = un(a[1]); if (f[0] === 'f' && TRIG.test(f[1]) && UP(e)) return f[1] + UP(e) + '(' + show(f[2]) + ')'; return (f[0] === 'f' && f[1] === 'sqrt' ? '(' + b + ')' : b) + (UP(e) || '^' + (/^[\w]$/.test(e) ? e : '(' + e + ')')); }
      case 'f': return a[1] === 'sqrt' ? '√' + (un(a[2])[0] === 'n' || un(a[2])[0] === 'v' ? show(un(a[2])) : '(' + show(a[2]) + ')') : a[1] === 'cbrt' ? '∛(' + show(a[2]) + ')' : a[1] === 'abs' ? '|' + show(a[2]) + '|' : a[1] + '(' + show(a[2]) + ')';
    } return '?';
  }

  /* ---------- polynomials of one letter, as [c0, c1, ...] over [d0, ...] ---------- */
  const trim = p => { p = p.slice(); while (p.length > 1 && Math.abs(p[p.length - 1]) < 1e-11) p.pop(); return p; }, pa = (a, b, k = 1) => trim(Array.from({ length: Math.max(a.length, b.length) }, (_, i) => (a[i] || 0) + k * (b[i] || 0))), pm = (a, b) => { const r = Array(a.length + b.length - 1).fill(0); a.forEach((x, i) => b.forEach((y, j) => { r[i + j] += x * y; })); return trim(r); };
  function rat(a, v) { // {n, d} or null
    a = un(a); if (!vars(a).has(v)) { const c = val(a); return isFinite(c) ? { n: [c], d: [1] } : null; }
    if (a[0] === 'v') return { n: [0, 1], d: [1] }; if (a[0] === 'neg') { const q = rat(a[1], v); return q && { n: q.n.map(c => -c), d: q.d }; }
    if (a[0] === '^') { const b = rat(a[1], v), e = val(a[2]); if (!b || !Number.isInteger(e) || Math.abs(e) > 8) return null; let r = { n: [1], d: [1] }; for (let i = 0; i < Math.abs(e); i++) r = { n: pm(r.n, b.n), d: pm(r.d, b.d) }; return e < 0 ? { n: r.d, d: r.n } : r; }
    if (!/^[-+*/]$/.test(a[0])) return null; const l = rat(a[1], v), r = rat(a[2], v); if (!l || !r) return null;
    if (a[0] === '*') return { n: pm(l.n, r.n), d: pm(l.d, r.d) }; if (a[0] === '/') return r.n.length === 1 && !r.n[0] ? null : { n: pm(l.n, r.d), d: pm(l.d, r.n) };
    return { n: pa(pm(l.n, r.d), pm(r.n, l.d), a[0] === '+' ? 1 : -1), d: pm(l.d, r.d) };
  }
  const at = (p, x) => p.reduceRight((s, c) => s * x + c, 0), snap = x => { for (const d of [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 100]) if (Math.abs(x * d - Math.round(x * d)) < 1e-6) return Math.round(x * d) / d; return x; };
  function roots(p) { // real roots, each once
    p = trim(p); const n = p.length - 1; if (n < 1) return []; if (n === 1) return [-p[0] / p[1]];
    if (n === 2) { const D = p[1] * p[1] - 4 * p[2] * p[0], s = Math.abs(D) < 1e-9 * (p[1] * p[1] + 1) ? 0 : D; return s < 0 ? [] : s === 0 ? [-p[1] / 2 / p[2]] : [(-p[1] - Math.sqrt(s)) / 2 / p[2], (-p[1] + Math.sqrt(s)) / 2 / p[2]].sort((a, b) => a - b); }
    const crit = roots(p.slice(1).map((c, i) => c * (i + 1))), B = 1 + Math.max(...p.slice(0, -1).map(c => Math.abs(c / p[n]))), pts = [-B, ...crit, B], out = [], big = Math.max(...p.map(Math.abs));
    for (const c of crit) if (Math.abs(at(p, c)) < 1e-9 * big * (1 + Math.abs(c) ** n)) out.push(c);
    for (let i = 0; i + 1 < pts.length; i++) { let a = pts[i], b = pts[i + 1], fa = at(p, a), fb = at(p, b); if (!(fa * fb < 0) || out.some(z => Math.abs(z - a) < 1e-7 || Math.abs(z - b) < 1e-7) && Math.min(Math.abs(fa), Math.abs(fb)) < 1e-9 * big) continue; for (let k = 0; k < 90; k++) { const m = (a + b) / 2, f = at(p, m); if (fa * f <= 0) b = m; else { a = m; fa = f; } } out.push((a + b) / 2); }
    return out.map(x => { const s = snap(x); return Math.abs(at(p, s)) <= Math.abs(at(p, x)) + 1e-9 * big ? s : x; }).sort((a, b) => a - b).filter((x, i, A) => !i || Math.abs(x - A[i - 1]) > 1e-7);
  }
  // the solutions of l = r: {all} | {r: [...], sure}
  function solve(l, r, v) {
    const q = rat(['-', l, r], v);
    if (q) { if (q.n.length === 1) return Math.abs(q.n[0]) < 1e-9 ? { all: 1, sure: 1 } : { r: [], sure: 1 }; const bad = denominators(l, r, v); return { r: roots(q.n).filter(x => !bad.some(b => Math.abs(b - x) < 1e-7)), sure: 1 }; }
    const f = x => val(l, { [v]: x }) - val(r, { [v]: x }), out = []; let px = null, pf = NaN, fin = 0; const pts = []; for (let x = -60; x <= 60.0001; x += .0831) pts.push(x);
    for (const x of pts) { const y = f(x); if (isFinite(y)) fin++; if (Math.abs(y) < 1e-10) out.push(x); else if (isFinite(y) && isFinite(pf) && y * pf < 0) { let a = px, b = x, fa = pf; for (let k = 0; k < 80; k++) { const m = (a + b) / 2, g = f(m); if (!isFinite(g)) { a = NaN; break; } if (fa * g <= 0) b = m; else { a = m; fa = g; } } if (isFinite(a) && Math.abs(f((a + b) / 2)) < 1e-5) out.push((a + b) / 2); } px = x; pf = y; }
    for (let k = -60; k <= 60; k++) for (const d of [1, 2, 3, 4]) { const x = k / d; if (Math.abs(f(x)) < 1e-11 && !out.some(z => Math.abs(z - x) < 1e-6)) out.push(x); }
    if (fin && out.length > 400) return { all: 1 };
    return { r: out.map(snap).sort((a, b) => a - b).filter((x, i, A) => !i || Math.abs(x - A[i - 1]) > 1e-6), sure: !has(['-', l, r], a => a[0] === 'f' && TRIG.test(a[1]) && vars(a[2]).size > 0) && fin > 20 && out.length < 12 };
  }
  function denominators(l, r, v) { const o = []; const go = a => { if (a[0] === '/') { const q = rat(a[2], v); if (q) o.push(...roots(q.n)); } if (a[0] === '^') { const e = val(a[2]); if (e < 0) { const q = rat(a[1], v); if (q) o.push(...roots(q.n)); } } kids(a).forEach(i => go(a[i])); }; go(l); go(r); return o; }

  /* ---------- are two expressions the same? 1 yes, 0 no (proved), -1 cannot tell ---------- */
  const PTS = [1.3717, 2.7093, .6381, 3.9137, 5.2219, -1.8329, -.4713, -3.1873, 7.713], near = (a, b, t = 1e-7) => a === b || Math.abs(a - b) <= t * Math.max(1, Math.abs(a), Math.abs(b));
  const decs = a => { let d = -1, z = 0; const go = q => { if (q[0] === 'n' && q[2] && /\./.test(q[2])) { d = Math.max(d, q[2].split('.')[1].length); } kids(q).forEach(i => go(q[i])); }; go(a); return d; };
  const lone = a => { a = un(a); if (a[0] === 'neg') a = un(a[1]); return a[0] === 'n' ? a : null; };
  function same(a, b, loose) {
    const V = [...new Set([...vars(a), ...vars(b)])].filter(x => x !== 'e' || has(a, q => q[0] === 'v' && q[1] !== 'e') === false && 0), sizes = [0, 0];
    if (!V.length) {
      const x = val(a), y = val(b); if (!isFinite(x) || !isFinite(y)) return -1; if (near(x, y)) return 1;
      const L = lone(b), d = L ? decs(b) : -1; if (d >= 1 && Math.abs(x - y) <= .51 * 10 ** -d) return 1; // the pupil rounded
      if (loose && (y === 0 || L && /0{2}$/.test(String(y)) || Num(b) && !lone(b))) return Math.abs(x - y) <= .2 * Math.abs(x) + 500 ? -1 : 0; { const m = Math.max(decs(a), decs(b)); if (m >= 3 && Math.abs(x - y) <= 2e-3 * Math.abs(x)) return 1; } if (loose && L && Math.abs(x - y) <= .51 * 10 ** (/0*$/.exec(String(Math.abs(y)))[0].length)) return 1; if ((has(a, q => q[0] === 'pi') || has(b, q => q[0] === 'pi')) && Math.abs(x - y) <= .0009 * Math.abs(x)) return 1; // 3.14 or 22/7
      const da = decs(a); if (da >= 1 && d >= 0 && Math.abs(x - y) <= 1.2 * 10 ** -da) return 1; return 0;
    }
    let yes = 0, no = 0, half = 0;
    for (let k = 0; k < PTS.length; k++) { const E = {}; V.forEach((v, i) => { E[v] = PTS[(k + i * 2) % PTS.length] * (1 + i * .137); }); const x = val(a, E), y = val(b, E), p = isFinite(x), q = isFinite(y); if (p && q) near(x, y, 1e-7) ? yes++ : no++; else if (p !== q) half++; }
    if (no) return 0; return yes >= 2 ? 1 : -1;
  }

  /* ---------- one written line ---------- */
  const REL = /(≤|≥|≠|=|<|>|≈)/;
  function split(s) { const p = []; let d = 0, b = ''; for (const c of s) { if (/[([{]/.test(c)) d++; if (/[)\]}]/.test(c)) d = Math.max(0, d - 1); if (/[,;]/.test(c) && !d) { p.push(b); b = ''; } else b += c; } p.push(b); return p.map(x => x.trim()).filter(Boolean); }
  function interval(s) { // ]2, 5]  [2, ∞[  R − {3}
    const m = /^(?:([a-z])\s*∈\s*)?([\][()])\s*(-?\s*(?:∞|[\d./]+))\s*[,;]\s*(-?\s*(?:∞|[\d./]+))\s*([\][()])$/.exec(s.trim()); if (!m) return null;
    const n = t => { t = t.replace(/\s/g, ''); return /∞/.test(t) ? (t[0] === '-' ? -Infinity : Infinity) : val(parse(t) || ['n', NaN]); }, a = n(m[3]), b = n(m[4]); if (isNaN(a) || isNaN(b)) return null;
    const la = m[2] === '[', lb = m[5] === ']'; return { k: 'ineq', v: m[1] || '', test: x => (la ? x >= a - 1e-9 : x > a + 1e-9) && (lb ? x <= b + 1e-9 : x < b - 1e-9), crit: [a, b].filter(isFinite), done: 1 };
  }
  // {k:'expr', es:[..]} | {k:'eq', l, r, v} | {k:'set', v, vals, exact} | {k:'ineq', ..} | {k:'many', list} | {k:'skip'} | {k:'open'}
  function line(text, words) {
    text = String(text); if (/=/.test(text) && /[A-Za-z\u0621-\u064A]/.test(text)) text = text.replace(/(\S)\s+[(（]\s*[1-9١-٩]\s*[)）]\s*$/, '$1'); // «… = 9   (1)» is the number of the equation
    const B = bare(text, words); if (B.amount) return { k: 'open' }; let s = B.s; if (!s || !/[\dA-Za-z∅φΦ]/.test(s)) return { k: 'skip' };
    if (/^(?:S\.?\s?S\.?|SS|S|m\s*\.?\s*h)?\s*=?\s*(?:∅|φ|Φ|\{\s*\})\s*$/.test(s)) return { k: 'set', v: '', vals: [], done: 1 };
    s = s.replace(/^(?:S\.?\s?S\.?|SS|m\s*\.\s*h\.?)\s*=\s*(?=[{[\]])/i, ''); const iv = interval(s); if (iv) return iv;
    const br = /^(?:([a-z])\s*∈\s*)?\{([^{}]*)\}$/.exec(s); if (br) { const vs = split(br[2]).map(x => parse(x)); return vs.every(Boolean) && vs.every(x => !vars(x).size) ? { k: 'set', v: br[1] || '', vals: vs.map(x => val(x)), done: 1 } : { k: 'open' }; }
    let parts = s.split(/\| OR \|/).map(x => x.trim()).filter(Boolean); const or = parts.length > 1; parts = parts.flatMap(split); if (parts.length > 1) {
      let lead = ''; const L = parts.map(x => { if (!REL.test(x) && lead) x = lead + x; const m = /^([a-zA-Z]\w*\s*=)/.exec(x); if (m) lead = m[1]; return one(x); });
      if (L.some(x => x.k === 'open')) return { k: 'open' }; const S = L.filter(x => x.k !== 'skip'); if (!S.length) return { k: 'skip' };
      const vs = new Set(S.map(x => x.v)); if (S.every(x => x.k === 'set') && vs.size === 1) return { k: 'set', v: S[0].v, vals: S.flatMap(x => x.vals), asts: S.flatMap(x => x.asts || []), done: 1 };
      return S.length === 1 ? S[0] : { k: 'many', list: S, or };
    }
    return one(parts[0] || s);
  }
  function one(s) {
    const P = s.split(REL).map(x => x.trim()); if (P[P.length - 1] === '') { P.pop(); P.pop(); } const lead = P[0] === ''; if (lead) P.splice(0, 2); // «= 3 + 8»
    if (!P.length) return { k: 'skip' }; const R = P.filter((_, i) => i % 2), T = P.filter((_, i) => i % 2 === 0); let es = T.map(x => parse(x)); if (es.some(e => !e)) { // f(x), f'(x), dy/dx, y' on the left are names
      const nm = /^(?:[fghyFGH]\s*'{0,2}\s*(?:\(\s*-?[\w.]+\s*\))?|d\s*[yf]?\s*\/\s*d\s*[a-z]|d\^\(2\)\s*y\s*\/\s*dx\^\(2\)|∫.*|\[.*\][^=]*|lim.*|P\s*\(.*\)|[A-Za-z]\s*'|m?\s*\(?<?[A-Z]{3}>?\)?|∠.*)$/; if (!es[0] && nm.test(T[0])) { const rest = T.slice(1).map(x => parse(x)); if (rest.length && rest.every(Boolean) && R.slice(1).every(x => x === '=' || x === '≈')) return { k: 'expr', es: rest, named: T[0], loose: R.includes('≈') }; } return { k: 'open' }; }
    if (R.includes('≠')) return { k: 'open' };
    if (!R.length) { if (has(es[0], a => a[0] === 'pm')) return { k: 'open' }; return { k: 'expr', es, lead }; }
    if (R.some(x => /[<>≤≥]/.test(x))) { if (R.some(x => !/[<>≤≥]/.test(x))) return { k: 'open' }; const V = [...es.reduce((o, e) => vars(e, o), new Set())].filter(x => x !== 'e'); if (V.length > 1) return { k: 'open' }; return ineq(es, R, V[0] || 'x'); }
    const V = [...es.reduce((o, e) => vars(e, o), new Set())].filter(x => x !== 'e');
    const loose = R.includes('≈');
    if (es.some(e => has(e, a => a[0] === 'pm'))) { if (es.length === 2 && un(es[0])[0] === 'v') { const go = (a, sg) => a[0] === 'pm' ? (sg > 0 ? go(a[1], sg) : ['neg', go(a[1], sg)]) : kids(a).length ? a.map((c, i) => kids(a).includes(i) ? go(c, sg) : c) : a, x = [1, -1].map(g => go(fixpm(es[1]), g)); if (x.every(q => !vars(q).size)) return { k: 'set', v: es[0][1], vals: x.map(q => val(q)), asts: x, done: 1 }; } return { k: 'open' }; }
    if (!V.length) return { k: 'expr', es, chain: 1, lead, loose };
    const v0 = un(es[0]); if (v0[0] === 'v' && es.slice(1).every(e => !vars(e).size || [...vars(e)].every(x => x === 'e'))) return { k: 'set', v: v0[1], vals: [val(es[es.length - 1])], asts: es.slice(1), chainOf: es.slice(1), done: es.length > 2 || !!lone(es[1]) || simple(es[1]), loose };
    if (es.length === 2) { const v1 = un(es[1]); if (v1[0] === 'v' && !vars(es[0]).size) return { k: 'set', v: v1[1], vals: [val(es[0])], asts: [es[0]], chainOf: [es[0]], done: 1 }; }
    return { k: 'eq', es, l: es[0], r: es[1], V, v: V[0], lead, loose };
  }
  const simple = a => { a = un(a); if (a[0] === 'neg') a = un(a[1]); return a[0] === 'n' || a[0] === '/' && !!lone(a[1]) && !!lone(a[2]) || a[0] === 'f' && a[1] === 'sqrt' && un(a[2])[0] === 'n' || a[0] === 'mix' || a[0] === 'pi'; };
  const fixpm = a => a[0] === '*' && a[1][0] === 'pm' ? ['pm', ['*', a[1][1], a[2]]] : a; // ± 2√3
  function ineq(es, R, v) {
    const crit = []; let ok = 1; for (let i = 0; i + 1 < es.length; i++) { const q = solve(es[i], es[i + 1], v); if (q.all) continue; if (!q.sure) ok = 0; crit.push(...q.r, ...denominators(es[i], es[i + 1], v)); }
    const cmp = (a, o, b) => !isFinite(a) && isNaN(a) || isNaN(b) ? false : o === '<' ? a < b - 1e-9 : o === '>' ? a > b + 1e-9 : o === '≤' ? a <= b + 1e-9 : a >= b - 1e-9;
    const u = un(es[0]), w = un(es[es.length - 1]), alone = es.length === 2 ? u[0] === 'v' && !vars(w).size || w[0] === 'v' && !vars(u).size : es.length === 3 && un(es[1])[0] === 'v' && !vars(u).size && !vars(w).size;
    return ok ? { k: 'ineq', v, es, R, crit, test: x => R.every((o, i) => cmp(val(es[i], { [v]: x }), o, val(es[i + 1], { [v]: x }))), done: alone } : { k: 'open' };
  }
  const probe = (...S) => { const c = [...new Set(S.flatMap(s => s.crit).map(x => +x.toFixed(9)))].sort((a, b) => a - b); if (!c.length) return [0, 1, -1]; const o = [c[0] - 1, c[c.length - 1] + 1]; c.forEach((x, i) => { o.push(x); if (i) o.push((x + c[i - 1]) / 2); }); return o; };
  const sameI = (a, b) => probe(a, b).every(x => a.test(x) === b.test(x));

  /* ---------- the wrong rules pupils really use: each is applied to the line before, and the result compared with the pupil's line ---------- */
  const add = a => { a = un(a); return a[0] === '+' ? [...add(a[1]), ...add(a[2])] : a[0] === '-' ? [...add(a[1]), ...add(a[2]).map(neg)] : a[0] === 'neg' && /^[-+]$/.test(un(a[1])[0]) ? add(a[1]).map(neg) : [a]; };
  const neg = a => { a = un(a); return a[0] === 'neg' ? a[1] : a[0] === 'n' ? ['n', -a[1]] : ['neg', a]; }, tot = L => L.length ? L.slice(1).reduce((s, t) => un(t)[0] === 'neg' ? ['-', s, un(t)[1]] : un(t)[0] === 'n' && un(t)[1] < 0 ? ['-', s, ['n', -un(t)[1]]] : ['+', s, t], L[0]) : ['n', 0];
  const mul = a => { a = un(a); return a[0] === '*' ? [...mul(a[1]), ...mul(a[2])] : [a]; }, pro = L => L.length ? L.slice(1).reduce((s, t) => ['*', s, t], L[0]) : ['n', 1], Num = a => !vars(a).size, n = v => ['n', v];
  function node(a) { // [kind, tree] for the top of this tree only
    const o = [], P = (k, t) => o.push([k, t]); a = un(a); const f = a[0], l = a[1], r = a[2];
    if (f === '*') {
      const L = un(l), R = un(r), S = x => /^[-+]$/.test(x[0]); // a(b + c)
      if (S(R)) { const T = add(R); P('dist', tot([pro([l, T[0]]), ...T.slice(1)])); if (T.length > 1) P('dist', tot([...T.slice(0, -1), pro([l, T[T.length - 1]])])); if (T.length > 1) P('distSign', tot([pro([l, T[0]]), ...T.slice(1).map(t => neg(pro([l, t])))])); }
      if (S(L)) { const T = add(L); P('dist', tot([pro([T[0], r]), ...T.slice(1)])); P('dist', tot([...T.slice(0, -1), pro([T[T.length - 1], r])])); }
      if (S(L) && S(R)) { const A = add(L), B = add(R); if (A.length === 2 && B.length === 2) { P('foil', tot([pro([A[0], B[0]]), pro([A[1], B[1]])])); P('foil', tot([pro([A[0], B[0]]), pro([A[0], B[1]]), pro([A[1], B[1]])])); P('foil', tot([pro([A[0], B[0]]), pro([A[1], B[0]]), pro([A[1], B[1]])])); } }
      const pw = x => x[0] === '^' ? [x[1], x[2]] : [x, n(1)], A = pw(L), B = pw(R); if ((L[0] === '^' || R[0] === '^') && same(A[0], B[0]) === 1) { P('powMul', ['^', A[0], ['*', A[1], B[1]]]); if (Num(A[0])) P('powBase', ['^', ['*', A[0], B[0]], ['+', A[1], B[1]]]); }
      if (L[0] === '*' && un(L[2])[0] === '^' && R[0] === '^' && same(un(L[2])[1], R[1]) === 1) P('powMul', ['*', L[1], ['^', R[1], ['*', un(L[2])[2], R[2]]]]);
      if (L[0] === '/' && R[0] === '/') { P('fracMul', ['/', ['*', L[1], R[2]], ['*', L[2], R[1]]]); } if (R[0] === '/' && Num(L) && L[0] === 'n') { P('fracWhole', ['/', ['*', L, R[1]], ['*', L, R[2]]]); }
      if (L[0] === '/' && l[0] !== 'par') P('leftRight', ['/', L[1], ['*', L[2], r]]); P('signMul', ['neg', a]); if (Num(l) && Num(r)) P('opAdd', ['+', l, r]);
    }
    if (f === '+' || f === '-') {
      const L = un(l), R = un(r), T = add(a);
      if (L[0] === '/' && R[0] === '/') { P('fracAdd', ['/', [f, L[1], R[1]], [f, L[2], R[2]]]); P('fracAddTop', ['/', [f, L[1], R[1]], ['*', L[2], R[2]]]); P('fracAddTop', ['/', [f, L[1], R[1]], R[2]]); P('fracAddTop', ['/', [f, L[1], R[1]], L[2]]); }
      else if (L[0] === '/' || R[0] === '/') { const F = L[0] === '/' ? L : R, W = L[0] === '/' ? R : L; P('fracAddWhole', L[0] === '/' ? ['/', [f, F[1], W], F[2]] : ['/', [f, W, F[1]], F[2]]); }
      if (f === '-' && /^[-+]$/.test(R[0]) || f === '-' && R[0] === '*' && /^[-+]$/.test(un(R[2])[0])) { const B = R[0] === '*' ? add(R[2]).map(t => pro([R[1], t])) : add(R); P('minusPar', tot([l, neg(B[0]), ...B.slice(1)])); }
      if (f === '-') { P('subSwap', ['-', r, l]); if (R[0] === 'neg' || R[0] === 'n' && R[1] < 0) P('dblNeg', ['-', l, neg(R)]); }
      if (f === '+' && (R[0] === 'neg' || R[0] === 'n' && R[1] < 0)) P('addNeg', ['+', l, neg(R)]);
      if (T.length === 2 && Num(T[0]) !== Num(T[1])) { const V = Num(T[0]) ? T[1] : T[0], C = Num(T[0]) ? T[0] : T[1], c = coef(V); if (c) P('unlike', ['*', n(c.c + val(C)), c.b]); }
      if (T.length === 2 && !Num(T[0]) && !Num(T[1])) { const A = coef(T[0]), B = coef(T[1]); if (A && B) { if (same(A.b, B.b) === 1) { P('likePow', ['*', n(A.c + B.c), ['*', A.b, B.b]]); } else if (has(['*', A.b, B.b], x => /^[-+]$/.test(x[0]))) { /* not single terms */ } else if ([...vars(A.b)].join() === [...vars(B.b)].join()) { P('unlikePow', ['*', n(A.c + B.c), ['*', A.b, B.b]]); P('unlikePow', ['*', n(A.c + B.c), A.b]); P('unlikePow', ['*', n(A.c + B.c), B.b]); } else P('unlikePow', ['*', n(A.c + B.c), ['*', A.b, B.b]]); } }
      if (L[0] === 'f' && R[0] === 'f' && L[1] === R[1]) { if (L[1] === 'sqrt') P('rootSum', ['f', 'sqrt', [f, L[2], R[2]]]); if (/^(log|ln)$/.test(L[1])) { P('logSum', ['f', L[1], [f, L[2], R[2]]]); } }
      // order of operations: the sum was done before the product
      if (un(r)[0] === '*' && r[0] !== 'par') P('order', ['*', [f, l, un(r)[1]], un(r)[2]]); if (un(r)[0] === '/' && r[0] !== 'par') P('order', ['/', [f, l, un(r)[1]], un(r)[2]]); if (un(l)[0] === '*' && l[0] !== 'par') P('order', ['*', un(l)[1], [f, un(l)[2], r]]); if (un(l)[0] === '/' && l[0] !== 'par' && !(un(un(l)[2])[0] === 'n' && un(un(l)[1])[0] === 'n' && R[0] === '/')) P('order', ['/', un(l)[1], [f, un(l)[2], r]]);
      if (un(l)[0] === '-' && l[0] !== 'par') P('leftRight', ['-', un(l)[1], [f === '+' ? '+' : '-', un(l)[2], r]]);
      if (un(r)[0] === '^' && r[0] !== 'par') P('order', ['^', [f, l, un(r)[1]], un(r)[2]]);
    }
    if (f === '/') {
      const L = un(l), R = un(r); if (/^[-+]$/.test(L[0])) { const T = add(L); P('cancelPart', tot([['/', T[0], r], ...T.slice(1)])); P('cancelPart', tot([...T.slice(0, -1), ['/', T[T.length - 1], r]])); }
      if (/^[-+]$/.test(L[0]) && /^[-+]$/.test(R[0])) { const A = add(L), B = add(R); if (A.length === 2 && B.length === 2) { if (same(A[0], B[0]) === 1) P('cancelTerm', ['/', A[1], B[1]]); if (same(A[1], B[1]) === 1) P('cancelTerm', ['/', A[0], B[0]]); P('cancelTerm', ['+', ['/', A[0], B[0]], ['/', A[1], B[1]]]); } } else if (/^[-+]$/.test(R[0])) { const B = add(R); P('splitDen', tot(B.map(t => ['/', l, t]))); }
      if (R[0] === '/') { P('fracDiv', ['*', l, r]); if (L[0] === '/') P('fracDiv', ['/', ['*', L[2], R[1]], ['*', L[1], R[2]]]); } if (L[0] === '*' && l[0] !== 'par') P('leftRight', ['/', L[1], ['*', L[2], r]]); if (L[0] === '/' && l[0] !== 'par') P('leftRight', ['/', L[1], ['/', L[2], r]]);
      const pw = x => x[0] === '^' ? [x[1], x[2]] : [x, n(1)], A = pw(L), B = pw(R); if ((L[0] === '^' || R[0] === '^') && same(A[0], B[0]) === 1) { P('powDiv', ['^', A[0], ['/', A[1], B[1]]]); P('powDiv', ['^', A[0], ['+', A[1], B[1]]]); if (Num(A[0])) P('powBase', ['-', A[1], B[1]]); }
      P('divSwap', ['/', r, l]); P('signMul', ['neg', a]);
    }
    if (f === '^') {
      const b = un(l), e = val(r); if (e === 2 && /^[-+]$/.test(b[0])) { const T = add(b); if (T.length === 2) { P('sqSum', ['+', ['^', T[0], n(2)], ['^', T[1], n(2)]]); P('sqSum', tot([['^', T[0], n(2)], un(b)[0] === '-' ? neg(['^', neg(T[1]), n(2)]) : ['^', T[1], n(2)]])); P('sqMid', tot([['^', T[0], n(2)], pro([T[0], T[1]]), ['^', T[1], n(2)]])); P('sqSign', tot([['^', T[0], n(2)], neg(pro([n(2), T[0], T[1]])), ['^', T[1], n(2)]])); P('sqSign', tot([['^', T[0], n(2)], pro([n(2), T[0], T[1]]), neg(['^', T[1], n(2)])])); } }
      if (e === 3 && /^[-+]$/.test(b[0])) { const T = add(b); if (T.length === 2) P('sqSum', ['+', ['^', T[0], n(3)], ['^', T[1], n(3)]]); }
      if (b[0] === '*') { const T = mul(b); P('powProd', pro([...T.slice(0, -1), ['^', T[T.length - 1], r]])); P('powProd', pro([['^', T[0], r], ...T.slice(1)])); if (Num(T[0])) P('powTimes', pro([['*', T[0], r], ...T.slice(1).map(t => ['^', t, r])])); } if (b[0] === '/') { P('powProd', ['/', ['^', b[1], r], b[2]]); P('powProd', ['/', b[1], ['^', b[2], r]]); }
      if (b[0] === '^') { P('powPow', ['^', b[1], ['+', b[2], r]]); P('powPow', ['^', b[1], ['^', b[2], r]]); }
      if (e < 0) { P('powNeg', ['neg', ['^', l, n(-e)]]); P('powNeg', ['^', l, n(-e)]); P('powNeg', ['*', l, r]); } if (e === 0) { P('powZero', n(0)); P('powZero', l); } if (e !== 0 && e !== 1) P('powTimes', ['*', l, r]);
      if (b[0] === 'neg' || b[0] === 'n' && b[1] < 0) { if (e % 2 === 0) P('sqNeg', ['neg', ['^', neg(b), r]]); else if (e % 1 === 0) P('sqNeg', ['^', neg(b), r]); } const q = un(r); if (q[0] === '/') { P('powFrac', ['/', ['*', l, q[1]], q[2]]); P('powFrac', ['^', l, ['/', q[2], q[1]]]); }
    }
    if (f === 'neg') { const b = un(l); if (b[0] === '^' && val(b[2]) % 2 === 0) P('sqNeg', b); if (/^[-+]$/.test(b[0])) { const T = add(b); P('minusPar', tot([neg(T[0]), ...T.slice(1)])); } P('signDrop', b); }
    if (f === 'f') {
      const b = un(r); if (l === 'sqrt' || l === 'cbrt') { if (/^[-+]$/.test(b[0])) { const T = add(b); P('rootSum', tot(T.map(t => un(t)[0] === 'neg' ? ['neg', ['f', l, un(t)[1]]] : un(t)[0] === 'n' && un(t)[1] < 0 ? n(-FN[l](-un(t)[1])) : ['f', l, t]))); if (T.every(t => un(t)[0] === '^')) P('rootSum', tot(T.map(t => un(t)[1]))); } if (b[0] === '*') { const T = mul(b); P('rootPart', pro([['f', l, T[0]], ...T.slice(1)])); P('rootPart', pro([...T.slice(0, -1), ['f', l, T[T.length - 1]]])); } P('rootHalf', ['/', r, n(l === 'sqrt' ? 2 : 3)]); P('rootLost', r); }
      if (/^(log|ln)$/.test(l)) { if (/^[-+]$/.test(b[0])) P('logSum', [b[0], ['f', l, b[1]], ['f', l, b[2]]]); if (b[0] === '*') P('logProd', ['*', ['f', l, b[1]], ['f', l, b[2]]]); if (b[0] === '/') P('logProd', ['/', ['f', l, b[1]], ['f', l, b[2]]]); if (b[0] === '^') P('logPow', ['^', ['f', l, b[1]], b[2]]); }
      if (l === 'abs') P('absNeg', r); if (TRIG.test(l)) { if (/^[-+]$/.test(b[0])) P('trigSum', [b[0], ['f', l, b[1]], ['f', l, b[2]]]); if (b[0] === '*' && Num(b[1])) P('trigMul', ['*', b[1], ['f', l, b[2]]]); if (l === 'sin') P('trigSwap', ['f', 'cos', r]); if (l === 'cos') P('trigSwap', ['f', 'sin', r]); }
    }
    return o;
  }
  const coef = a => { const M = mul(un(a)[0] === 'neg' ? un(a)[1] : a), c = M.filter(Num), b = M.filter(x => !Num(x)); return b.length ? { c: (un(a)[0] === 'neg' ? -1 : 1) * c.reduce((s, x) => s * val(x), 1), b: pro(b) } : null; };
  function wrongs(a, deep = 0, out = []) { // every place of the tree, one wrong rule at a time
    if (deep > 7 || out.length > 260) return out; node(a).forEach(x => out.push(x)); kids(a).forEach(i => { const o = []; wrongs(a[i], deep + 1, o); o.forEach(([k, t]) => { const c = a.slice(); c[i] = ['par', t]; out.push([k, c]); }); }); return out;
  }
  function termSlip(A, B) { // sums that differ in one term: its sign or its number
    const v = [...new Set([...vars(A), ...vars(B)])]; if (v.length > 1) return null; if (!v.length) return null; const p = rat(A, v[0]), q = rat(B, v[0]); if (!p || !q || p.d.length > 1 || q.d.length > 1) return null; const a = p.n.map(x => x / p.d[0]), b = q.n.map(x => x / q.d[0]), D = []; for (let i = 0; i < Math.max(a.length, b.length); i++) if (!near(a[i] || 0, b[i] || 0)) D.push(i);
    if (D.length !== 1) return null; const i = D[0], x = a[i] || 0, y = b[i] || 0; return { deg: i, k: near(x, -y) && x ? 'signTerm' : !y ? 'lostTerm' : 'coefSlip' };
  }
  function why(A, B) { // A (right) became B (wrong)
    const M = wrongs(A); for (const pass of [0, 1]) for (const [k, t] of M) { if ((pass === 0) === /^(signMul|opAdd|signDrop|subSwap|trigSwap|divSwap|absNeg|rootLost)$/.test(k)) continue; if (same(t, B) === 1) return { kind: k, sure: 1 }; }
    const s = termSlip(A, B); if (s) return { kind: s.k, deg: s.deg, sure: 1 };
    if (Num(A) && Num(B)) return { kind: 'slip', sure: 1 }; return { kind: 'changed', sure: 0 };
  }
  const flipR = { '<': '>', '>': '<', '≤': '≥', '≥': '≤' };
  function eqWrongs(l, r) { // wrong moves on a whole equation
    const o = [], P = (k, a, b) => o.push([k, a, b]), side = (L, R, sw) => {
      const Q = (k, a, b) => sw ? P(k, b, a) : P(k, a, b), T = add(L);
      if (T.length > 1) T.forEach((t, i) => { const rest = tot(T.filter((_, j) => j !== i)); Q('moveSign', rest, ['+', R, t]); Q('oneSide', rest, R); if (un(t)[0] === '/') { const u = un(t); Q('denPart', tot(T.map((x, j) => j === i ? u[1] : x)), ['*', R, u[2]]); Q('denPart', tot(T.map((x, j) => j === i ? u[1] : ['*', x, u[2]])), R); } const c = coef(t); if (c && Num(tot(T.filter((_, j) => j !== i))) && Math.abs(c.c) !== 1) Q('divPart', tot([c.b, ...T.filter((_, j) => j !== i)]), ['/', R, n(c.c)]); });
      else { const c = coef(L); if (c && c.c !== 1) { Q('divSub', c.b, ['-', R, n(c.c)]); Q('divSub', c.b, ['+', R, n(c.c)]); Q('divMul', c.b, ['*', R, n(c.c)]); Q('divInv', c.b, ['/', n(c.c), R]); Q('divSign', c.b, ['neg', ['/', R, n(c.c)]]); Q('oneSide', c.b, R); } const u = un(L); if (u[0] === '/' && Num(u[2])) { Q('mulDiv', u[1], ['/', R, u[2]]); Q('mulDiv', u[1], ['-', R, u[2]]); Q('oneSide', u[1], R); }
        if (u[0] === '^' && val(u[2]) === 2) { Q('sqHalf', u[1], ['/', R, n(2)]); Q('sqKeep', u[1], R); } if (u[0] === 'f' && u[1] === 'sqrt') { Q('rootSq', u[2], R); Q('rootSq', u[2], ['f', 'sqrt', R]); Q('rootSq', u[2], ['*', R, n(2)]); } if (u[0] === '*' && !Num(u[1]) && !Num(u[2])) { Q('zeroProd', u[1], R); Q('zeroProd', u[2], R); } }
      node(L).forEach(() => 0); wrongs(L).forEach(([k, t]) => Q(k, t, R)); };
    side(l, r, 0); side(r, l, 1);
    const L = add(l), R = add(r); if (L.length === 1 && R.length === 1 && un(l)[0] === '/' && un(r)[0] === '/') P('crossMul', ['*', un(l)[1], un(r)[1]], ['*', un(l)[2], un(r)[2]]);
    // fractions on both sides were multiplied by the common denominator, but not every term
    const dens = [...L, ...R].map(t => un(t)[0] === '/' && Num(un(t)[2]) ? val(un(t)[2]) : un(t)[0] === 'neg' && un(un(t)[1])[0] === '/' && Num(un(un(t)[1])[2]) ? val(un(un(t)[1])[2]) : 1); if (dens.some(d => d !== 1) && dens.every(d => Number.isInteger(d))) { const g = (a, b) => b ? g(b, a % b) : a, m = dens.reduce((a, b) => Math.abs(a * b) / g(a, b), 1), up = (t, d) => ['*', t, n(m)]; if (dens.some(d => d === 1)) P('denPart', tot(L.map((t, i) => dens[i] === 1 ? t : up(t))), tot(R.map((t, i) => dens[L.length + i] === 1 ? t : up(t)))); }
    return o;
  }
  function whyEq(A, B, v) {
    const prop = (a, b, c, d) => same(a, c) === 1 && same(b, d) === 1 || same(a, d) === 1 && same(b, c) === 1, W = eqWrongs(A.l, A.r), weak = k => /^(signMul|opAdd|signDrop|subSwap|trigSwap|divSwap|absNeg|rootLost)$/.test(k);
    for (const pass of [0, 1]) for (const [k, l, r] of W) if (weak(k) === !!pass && B.l && prop(l, r, B.l, B.r)) return { kind: k, sure: 1 };
    // two steps in one line: the wrong rule first, then right work
    const set = B.set || solve(B.l, B.r, v), hit = new Map(); if (!set.all && set.r) for (const [k, l, r] of W) { if (weak(k)) continue; const s = solve(l, r, v); if (!s.all && s.sure && s.r.length && sameSet(s.r, set.r)) hit.set(k, (hit.get(k) || 0) + 1); }
    if (hit.size === 1) return { kind: [...hit.keys()][0], sure: 0 }; for (const k of ['moveSign', 'dist', 'minusPar', 'divPart', 'denPart', 'unlike', 'divSub', 'divSign', 'divMul', 'divInv', 'sqSum']) if (hit.has(k)) return { kind: k, sure: 0 };
    if (B.l) { for (const [a, b, c, d] of [[A.l, A.r, B.l, B.r], [A.r, A.l, B.r, B.l]]) if (same(b, d) === 1) { const w = why(a, c); return w.sure ? w : { kind: 'changed', sure: 0 }; } const la = rat(A.l, v), ra = rat(A.r, v), lb = rat(B.l, v), rb = rat(B.r, v); if (la && lb && ra && rb && B.done && lb.n.length === 2) return { kind: 'slip', sure: 0 }; }
    if (B.set && B.set.r.length === 1) { const c = coef(A.l), k = Num(A.r) ? val(A.r) : NaN; if (c && add(A.l).length === 1 && un(c.b)[0] === 'v' && isFinite(k)) return { kind: 'slip', sure: 1 }; }
    return { kind: 'changed', sure: 0 };
  }
  const sameSet = (a, b) => a.length === b.length && a.every((x, i) => near(x, b[i], 1e-6)), uniq = a => a.slice().sort((x, y) => x - y).filter((x, i, A) => !i || !near(x, A[i - 1], 1e-9));

  /* ---------- derivatives and integrals, right and with the usual wrong rules ---------- */
  function D(a, v, bug) {
    a = un(a); const d = x => D(x, v, bug); if (!vars(a).has(v)) return bug === 'dConst' && a[0] === 'n' ? a : n(0); const L = a[1], R = a[2];
    switch (a[0]) {
      case 'v': return bug === 'dX' ? a : n(1); case 'neg': return ['neg', d(L)]; case '+': case '-': return [a[0], d(L), d(R)];
      case '*': if (!vars(L).has(v)) return ['*', L, d(R)]; if (!vars(R).has(v)) return ['*', d(L), R]; return bug === 'dProd' ? ['*', d(L), d(R)] : [bug === 'dProdSign' ? '-' : '+', ['*', d(L), R], ['*', L, d(R)]];
      case '/': if (!vars(R).has(v)) return ['/', d(L), R]; return bug === 'dQuot' ? ['/', d(L), d(R)] : ['/', [bug === 'dQuotSign' ? '+' : '-', ['*', d(L), R], ['*', L, d(R)]], bug === 'dQuotDen' ? R : ['^', R, n(2)]];
      case '^': { if (vars(R).has(v)) return vars(L).has(v) && !isE(un(L)) ? null_() : isE(un(L)) ? ['*', a, bug === 'dChain' ? n(1) : d(R)] : bug === 'dExp' ? ['*', R, ['^', L, ['-', R, n(1)]]] : ['*', ['*', a, ['f', 'ln', L]], bug === 'dChain' ? n(1) : d(R)]; const p = bug === 'dNoReduce' ? ['*', R, a] : bug === 'dNoMult' ? ['^', L, ['-', R, n(1)]] : bug === 'dUp' ? ['*', R, ['^', L, ['+', R, n(1)]]] : ['*', R, ['^', L, ['-', R, n(1)]]]; return un(L)[0] === 'v' || bug === 'dChain' ? p : ['*', p, d(L)]; }
      case 'f': { const u = R, i = un(u)[0] === 'v' || bug === 'dChain' ? n(1) : d(u), s = bug === 'dTrigSign' ? -1 : 1, S = (x, k) => ['*', k < 0 ? ['neg', x] : x, i], g = f => ['f', f, u]; switch (L) { case 'sin': return S(g('cos'), s); case 'cos': return S(g('sin'), -s); case 'tan': return S(['^', g('sec'), n(2)], 1); case 'cot': return S(['^', g('csc'), n(2)], -s); case 'sec': return S(['*', g('sec'), g('tan')], 1); case 'csc': return S(['*', g('csc'), g('cot')], -s); case 'ln': return ['/', i, u]; case 'log': return ['/', i, ['*', u, ['f', 'ln', n(10)]]]; case 'exp': return S(a, 1); case 'sqrt': return ['/', i, ['*', n(2), a]]; } }
    } return null_();
  }
  const null_ = () => ['n', NaN];
  function I(a, v, bug) { // sums of c·xⁿ, sin, cos, eˣ, 1/x
    a = un(a); const i = x => I(x, v, bug); if (!vars(a).has(v)) return ['*', a, ['v', v]]; if (a[0] === 'neg') return ['neg', i(a[1])]; if (/^[-+]$/.test(a[0])) return [a[0], i(a[1]), i(a[2])]; const M = mul(a), c = M.filter(x => !vars(x).has(v)), b = M.filter(x => vars(x).has(v)); if (c.length) return ['*', pro(c), i(pro(b))];
    if (a[0] === '/' && !vars(a[2]).has(v)) return ['/', i(a[1]), a[2]]; const pow = (x, e) => { if (e === -1) return ['f', 'ln', ['f', 'abs', x]]; const u = ['^', x, n(e + 1)]; return bug === 'iNoDiv' ? u : bug === 'iDivOld' ? ['/', u, n(e)] : bug === 'iMult' ? ['*', n(e + 1), u] : bug === 'iKeep' ? ['/', ['^', x, n(e)], n(e + 1)] : ['/', u, n(e + 1)]; };
    if (a[0] === 'v') return pow(a, 1); if (a[0] === '^' && un(a[1])[0] === 'v' && !vars(a[2]).size && a[1][1] !== 'e') return pow(a[1], val(a[2])); if (a[0] === 'f' && a[1] === 'sqrt' && un(a[2])[0] === 'v') return pow(a[2], .5); if (a[0] === '/' && un(a[1])[0] === 'n') { const q = un(a[2]), e = q[0] === 'v' ? 1 : q[0] === '^' && un(q[1])[0] === 'v' && !vars(q[2]).size ? val(q[2]) : NaN; if (isFinite(e)) return ['*', a[1], pow(['v', v], -e)]; }
    if (a[0] === '^' && isE(un(a[1])) && un(a[2])[0] === 'v') return a; if (a[0] === 'f' && un(a[2])[0] === 'v') { const s = bug === 'iTrigSign' ? -1 : 1; if (a[1] === 'sin') return s > 0 ? ['neg', ['f', 'cos', a[2]]] : ['f', 'cos', a[2]]; if (a[1] === 'cos') return s > 0 ? ['f', 'sin', a[2]] : ['neg', ['f', 'sin', a[2]]]; } return null_();
  }

  /* ---------- what a problem is ---------- */
  const INSTR = /^\s*(?:(?:حلل|حل|بسط|أوجد|اوجد|احسب|فك|اختصر|المعادلة|المعادلتين|المعادلات|المتباينة|المقدار|النظام|الناتج|ناتج|قيمة|مجموعة|الحل|الآتية|التالية|الآتي|التالي|system|solve|factor|expand|simplify|evaluate|calculate|find|the|equation|inequality|value|of)(?![\u0621-\u064Aa-z])\s*:?\s*)+/i;
  function task(problem) {
    const raw = String(problem || '').replace(/[\u064B-\u0652]/g, ''), t = norm(raw).replace(/\s+/g, ' ').trim(), cut = s => bare(s).s;
    if (/(^|[^\u0621-\u064Aa-z])(نهـ?ـ?ا|lim(?![a-z])|limit)/i.test(raw)) return { k: 'open' };
    let m = /∫\s*(?:\[([^\]]*?)(?:to|,|;)([^\]]*?)\]|_\(?\s*(-?[\w./]+)\s*\)?\s*\^\s*\(?\s*(-?[\w./]+)\s*\)?)?\s*(.+?)\s*d\s*([xytθu])\b(.*)$/.exec(t);
    if (m) { const f = parse(m[5]), lim = /(?:من|from)\s*(?:[xytu]\s*=\s*)?(-?[\d./]+|pi|-?∞)\s*(?:إلى|الى|to)\s*(?:[xytu]\s*=\s*)?(-?[\d./]+|pi)/.exec(m[7]), a = parse(m[1] || m[3] || lim && lim[1] || ''), b = parse(m[2] || m[4] || lim && lim[2] || ''); if (!f) return { k: 'open' }; return a && b ? { k: 'defint', f, v: m[6], a: val(a), b: val(b) } : /[\d]\s*(?:إلى|to)/.test(m[7]) ? { k: 'open' } : { k: 'int', f, v: m[6] }; }
    m = /(?:مشتقة|اشتق|أوجد د'|derivative of|derivative|differentiate|d\s*\/\s*d\s*[a-z]|dérivée de|derivada de)\s*(?:الدالة|the function|:)?\s*(.+)$/i.exec(t);
    if (m) { let e = m[1].replace(/^(?:[fgyd]\s*(?:\([a-z]\))?|y)\s*=\s*/, '').replace(/(?:بالنسبة|with respect).*$/i, '').replace(/[.؟?]\s*$/, ''); const f = parse(cut(e)), V = f && [...vars(f)].filter(x => x !== 'e'); return f && V.length === 1 && !/عند|at\s/i.test(m[1]) ? { k: 'deriv', f, v: V[0] } : { k: 'open' }; }
    const words = (raw.match(/[\u0621-\u064A]{3,}|[A-Za-z]{4,}/g) || []).filter(w => !/^(حل|حلل|حلّ|بسط|أوجد|اوجد|احسب|المعادلة|المعادلات|المتباينة|مجموعة|الحل|قيمة|ناتج|المقدار|في|فك|اختصر|أبسط|صورة|تحليل|التحليل|تحليلا|كاملا|تحليلًا|كاملًا|solve|factor|expand|simplify|find|evaluate|value|calculate|equation|inequality|sin|cos|tan|system|النظام|معادلتين|المعادلتين|الأعداد|الحقيقية|حيث|for|the|جبريا|جبريًا|sqrt|log|تحقق|وتحقق|صحة|حلك|لإيجاد|الآتية|التالية|الآتي|التالي|المجهول|الناتج|المقدارين|بدلالة|العوامل|following|unknown|check|your|answer)$/i.test(w));
    if (words.length > 1 || /\n.*\n/.test(raw) && words.length) return { k: 'words' };
    const L = raw.split(/\n|;|؛/).map(x => line(x.replace(INSTR, ''))).filter(x => x.k !== 'skip'); if (!L.length || L.some(x => x.k === 'open')) return { k: 'open' };
    const S = L.flatMap(x => x.k === 'many' ? x.list : [x]); if (S.length > 1) { if (S.every(x => x.k === 'eq' || x.k === 'set')) return system(S); return { k: 'open' }; }
    const q = S[0]; if (q.k === 'expr') return (q.es.length === 1 || q.chain) && kids(un(q.es[0])).length ? { k: 'expr', e: q.es[0], v: [...vars(q.es[0])][0], factor: /حلل|تحليل|factor/i.test(raw) } : { k: 'open' }; if (q.k === 'ineq') return { k: 'ineq', s: q, v: q.v }; if (q.k === 'set') return { k: 'open' };
    if (q.k === 'eq') { if (q.V.length > 1) { if (un(q.l)[0] === 'v' && un(q.l)[1] === 'y' && !vars(q.r).has('y')) return { k: 'func', f: q.r, v: q.V.find(x => x !== 'y') || 'x' }; return { k: 'open' }; } const s = solve(q.l, q.r, q.v); return s.all ? { k: 'open' } : { k: 'eq', l: q.l, r: q.r, v: q.v, set: s }; } return { k: 'open' };
  }
  function system(S) { // two (three) equations of the first degree
    const L = S.map(x => x.k === 'set' ? { l: ['v', x.v], r: n(x.vals[0]) } : x), V = [...L.reduce((o, x) => vars(x.r, vars(x.l, o)), new Set())]; if (V.length !== L.length || V.length > 3) return { k: 'open' }; const f = (x, E) => val(x.l, E) - val(x.r, E), Z = Object.fromEntries(V.map(v => [v, 0])), M = L.map(x => { const c = f(x, Z); return [...V.map(v => f(x, { ...Z, [v]: 1 }) - c), -c]; });
    for (const x of L) { const E = Object.fromEntries(V.map((v, i) => [v, 1.7 + i * 2.3])), i = L.indexOf(x); if (!near(f(x, E), V.reduce((s, v, j) => s + M[i][j] * E[v], 0) - M[i][V.length], 1e-8)) return { k: 'open' }; }
    for (let i = 0; i < V.length; i++) { const p = M.slice(i).reduce((b, r, j) => Math.abs(r[i]) > Math.abs(M[b][i]) ? i + j : b, i); if (Math.abs(M[p][i]) < 1e-10) return { k: 'open' }; [M[i], M[p]] = [M[p], M[i]]; for (let j = 0; j < V.length; j++) if (j !== i) { const c = M[j][i] / M[i][i]; M[j] = M[j].map((x, z) => x - c * M[i][z]); } }
    return { k: 'sys', V, eqs: L, at: Object.fromEntries(V.map((v, i) => [v, snap(M[i][V.length] / M[i][i])])) };
  }

  /* ---------- diagnosis ---------- */
  const SLIP = /^(slip|coefSlip|copy)$/, cls = k => SLIP.test(k) ? 'slip' : /^(changed|final|value)$/.test(k) ? 'unknown' : 'concept';
  const comma = t => /[٠-٩],[٠-٩]{1,2}(?![٠-٩])|[٠-٩],[٠-٩]{4,}/.test(t);
  function diagnose(problem, work, sol) { // «٢,٣»: two numbers or one with a decimal sign; the reading that is right is the pupil's
    const all = [problem, ...[].concat(work), ...(sol && sol.steps || []).map(s => s.m), sol && sol.answer].join('\n'), was = decC; try { decC = comma(all); const a = diagnose1(problem, work, sol); if (a.state !== 'wrong' && a.state !== 'open' && a.state !== 'differs' || !/[٠-٩],[٠-٩]/.test(all)) return a; decC = !decC; const b = diagnose1(problem, work, sol); if (b.state === 'right' || b.state === 'unfinished') return b; const c = diagnose1(String(problem), [].concat(work).join('\n').replace(/([٠-٩]),(?=[٠-٩])/g, '$1 , '), sol); return c.state === 'right' ? c : a; } finally { decC = was; }
  }
  function diagnose1(problem, work, sol) {
    const T = task(problem), L = (Array.isArray(work) ? work : String(work || '').split('\n')).map(x => String(x).trim()).filter(Boolean).slice(0, 40), R = { task: T.k, lines: L.map(t => ({ t, s: 'open' })) };
    if (!L.length) return { ...R, state: 'empty' }; const W_ = T.k === 'words' || T.k === 'open' ? /[\u0621-\u064A]/.test(problem) ? 'ar' : 'en' : 0, P = L.map(x => line(x, W_)); let out;
    P.forEach((p, i) => { if (p.k === 'skip') R.lines[i].s = 'skip'; });
    if (P.every(p => p.k === 'skip')) return { ...R, state: 'unread' };
    if (T.k === 'eq') out = eqWork(T, P, R); else if (T.k === 'ineq') out = ineqWork(T, P, R); else if (T.k === 'expr') out = exprWork(T, P, R); else if (T.k === 'sys') out = sysWork(T, P, R); else if (/int|deriv/.test(T.k)) out = calcWork(T, P, R); else out = wordWork(problem, P, R, sol, L);
    if (out.line) { out.cls = cls(out.kind); out.lines.forEach((x, i) => { if (i === out.line - 1) x.s = 'bad'; else if (i >= out.line) x.s = 'after'; }); } return out;
  }
  const bad = (R, i, w, prev) => ({ ...R, state: 'wrong', line: i + 1, ...w, prev });
  // a chain a = b = c inside one line, with no unknown to find
  function chain(es, i, R, loose) { for (let k = 0; k + 1 < es.length; k++) if (same(es[k], es[k + 1], loose) === 0) return bad(R, i, why(es[k], es[k + 1]), show(es[k])); return null; }
  function eqWork(T, P, R) {
    const v = T.v, full = T.set.r; let ref = { l: T.l, r: T.r, set: T.set }, cur = null, found = [], sub = 0, extra = 0, last = null, open = 0; if (!T.set.sure) return { ...R, state: 'open' };
    for (let i = 0; i < P.length; i++) {
      let p = P[i]; if (p.k === 'skip') continue; if (p.k === 'open') { open = i + 1; continue; }
      if (p.k === 'expr') { if (Num(p.es[0]) && p.es.length > 1) { const c = chain(p.es, i, R, p.loose); if (c) return c; R.lines[i].s = 'ok'; } else open = i + 1; continue; }
      if (p.k === 'ineq') { open = i + 1; continue; }
      let set, B; if (p.k === 'set') { if (p.v && p.v !== v) { open = i + 1; continue; } if (p.chainOf && p.chainOf.length > 1) { const c = chain(p.chainOf, i, R, p.loose); if (c) return c; } set = { r: uniq(p.vals), sure: 1 }; B = { l: p.asts && p.asts.length === 1 ? ['v', v] : null, r: p.asts && p.asts[0], set, done: 1 }; }
      else if (p.k === 'many') { const S = p.list.map(q => q.k === 'set' && q.v && q.v !== v ? null /* a = 1 , b = 3 : other letters */ : q.k === 'set' ? { r: q.vals, sure: 1 } : q.k === 'eq' && q.V.length === 1 && q.v === v ? solve(q.l, q.r, v) : null); if (S.some(s => !s || s.all || !s.sure)) { open = i + 1; continue; } set = { r: uniq(S.flatMap(s => s.r)), sure: 1 }; B = { l: null, set }; }
      else { if (p.V.length !== 1 || p.v !== v) { open = i + 1; continue; } // 2x = 14 − 6 = 8
        const tail = p.es.slice(1); if (tail.length > 1) { const c = chain(tail, i, R, p.loose); if (c) return c; } set = solve(p.l, p.es[p.es.length - 1], v); if (!set.sure && !set.all) { open = i + 1; continue; } B = { l: p.l, r: tail[0], set, done: simple(p.l) }; }
      const cmp = set.all ? null : fit(set.r, p), isIn = x => cmp(full).includes(x);
      if (set.all) { if (T.set.r) return bad(R, i, whyEq(ref, { l: B.l, r: B.r }, v), showEq(ref)); }
      const eqTo = s => !set.all && sameSet2(set.r, s, p);
      if (eqTo(full)) { ref = { ...B, l: B.l || ref.l, r: B.r || ref.r, set }; if (!B.l) ref.just = 1; cur = null; found = []; sub = 0; extra = 0; last = { p, set }; R.lines[i].s = 'ok'; continue; }
      if (cur && eqTo(cur.set.r)) { cur = { ...cur, ...B, l: B.l || cur.l, r: B.r || cur.r }; R.lines[i].s = 'ok'; last = { p, set }; continue; }
      if (extra && eqTo(extra.set.r)) { extra = { set, l: B.l || extra.l, r: B.r || extra.r, i: extra.i }; R.lines[i].s = 'ok'; last = { p, set }; continue; }
      const inFull = set.r.length && set.r.every(x => full.some(y => close(x, y, p)));
      if (inFull) { cur = { set, l: B.l || ref.l, r: B.r || ref.r }; found = uniq([...found, ...full.filter(y => set.r.some(x => close(x, y, p)))]); if (!sub) sub = i + 1; last = { p, set }; R.lines[i].s = 'ok'; continue; }
      const from = extra || (cur && (!B.l || true) ? cur : ref), inExtra = extra && set.r.length && set.r.every(x => extra.set.r.some(y => close(x, y, p))); if (inExtra) { last = { p, set }; R.lines[i].s = 'ok'; continue; }
      const covers = full.every(y => set.r.some(x => close(x, y, p))) && set.r.length > full.length && !p.done && !B.done;
      if (covers && isSquared(from, B, v)) { extra = { set, l: B.l, r: B.r, i: i + 1 }; R.lines[i].s = 'ok'; last = { p, set }; continue; }
      const ab_ = s => s.map(Math.abs).sort((x, y) => x - y), neg_ = set.r.length && (!!p.done || p.k !== 'eq') && set.r.length === full.length && sameSet(ab_(set.r), ab_(full)) && !sameSet(uniq(set.r), uniq(full)); let w = neg_ && full.length > 1 ? { kind: 'signSol', sure: 1 } : from.l && !from.just ? whyEq(from, B, v) : { kind: 'changed', sure: 0 }; if (cur && w.kind === 'changed') { const w2 = whyEq(ref, B, v); if (w2.kind !== 'changed') w = w2; }
      if (w.kind === 'changed' && set.r.length && set.r.every(x => full.some(y => close(-x, y, p)))) w = { kind: 'signSol', sure: 1 };
      return bad(R, i, w, showEq(from));
    }
    if (found.length && found.length < full.length) { if (last && last.p.done) return bad(R, sub - 1, { kind: lostKind(ref, v), sure: 1, lost: full.length - found.length }, showEq(ref)); return { ...R, state: 'unfinished' }; }
    if (extra) return last && last.p.done ? bad(R, P.length - 1, { kind: 'extra', sure: 1 }, showEq(extra)) : { ...R, state: 'unfinished' };
    if (!last) return { ...R, state: 'open' }; const fin = last.p.k === 'set' || last.p.done || found.length === full.length && full.length > 1; return { ...R, state: fin ? 'right' : 'unfinished', open };
  }
  const close = (x, y, p) => near(x, y, 1e-6) || p && p.asts && p.asts.some(a => { const d = decs(a); return d >= 1 && Math.abs(val(a) - x) < 1e-9 && Math.abs(x - y) <= .51 * 10 ** -d; }) || p && p.loose && Math.abs(x - y) <= .51, sameSet2 = (a, b, p) => a.length === b.length && a.every((x, i) => close(x, b[i], p)), fit = r => f => r.filter(x => f.some(y => near(x, y, 1e-6)));
  const showEq = q => q.just ? '' : show(q.l) + ' = ' + show(q.r);
  function isSquared(A, B, v) { if (!A.l || !B.l) return false; const sq = (a, b) => same(['^', a, n(2)], b) === 1; if (sq(A.l, B.l) && sq(A.r, B.r)) return true; const d = denominators(A.l, A.r, v); return d.length > 0 || has(['-', A.l, A.r], a => a[0] === 'f' && /sqrt|abs|log|ln/.test(a[1]) && vars(a[2]).size); }
  function lostKind(A, v) { const u = un(A.l), w = un(A.r); if ([u, w].some(x => x[0] === 'f' && x[1] === 'abs')) return 'absLost'; if (has(['-', A.l, A.r], a => a[0] === '^' && val(a[2]) === 2) && [u, w].some(x => x[0] === '^') && (Num(A.l) || Num(A.r) || w[0] === '^')) return 'rootSign'; const q = rat(['-', A.l, A.r], v); if (q && Math.abs(q.n[0]) < 1e-9) return 'cancelVar'; return 'lostRoot'; }
  function ineqWork(T, P, R) {
    let ref = T.s, last = null; for (let i = 0; i < P.length; i++) {
      let p = P[i]; if (p.k === 'skip') continue; if (p.k === 'expr' && p.es.length > 1 && Num(p.es[0])) { const c = chain(p.es, i, R); if (c) return c; R.lines[i].s = 'ok'; continue; }
      if (p.k === 'many' && p.list.every(q => q.k === 'ineq')) { const Q = p.list; p = { k: 'ineq', v: Q[0].v, crit: Q.flatMap(q => q.crit), test: p.or ? x => Q.some(q => q.test(x)) : x => Q.every(q => q.test(x)), done: Q.every(q => q.done) }; }
      if (p.k === 'set' || p.k === 'eq') { const s = p.k === 'set' ? p.vals : solve(p.l, p.r, T.v).r || []; if (s.length && s.every(x => T.s.crit.some(c => near(x, c, 1e-6)))) { if (i === P.length - 1) return bad(R, i, { kind: 'relEq', sure: 1 }, showI(ref)); R.lines[i].s = 'open'; continue; } if (ref.es && ref.es.length === 2 && p.k !== 'eq') { const w = whyEq({ l: ref.es[0], r: ref.es[1] }, { l: ['v', T.v], r: p.asts && p.asts[0], set: { r: p.vals } }, T.v); return bad(R, i, { kind: w.kind === 'changed' ? 'relEq' : w.kind, sure: 0 }, showI(ref)); } continue; }
      if (p.k !== 'ineq' || p.v && p.v !== T.v) continue;
      if (sameI(ref, p)) { if (p.es || !ref.es) ref = p; last = p; R.lines[i].s = 'ok'; continue; }
      const pts = probe(ref, p), open_ = x => pts.filter(y => !ref.crit.concat(p.crit).some(c => near(c, y, 1e-9))).every(x);
      const eqCrit = sameSet(uniq(ref.crit), uniq(p.crit)); let w = null;
      if (eqCrit && open_(x => ref.test(x) === p.test(x))) w = { kind: 'relStrict', sure: 1 }; else if (ref.es && ref.es.length === 2 && p.es && p.es.length === 2) {
        if (eqCrit) w = { kind: ref.crit.length > 1 ? 'ineqRegion' : 'flip', sure: 1 }; else if (ref.crit.length > 1 && p.crit.length === 1 && ref.crit.some(c => near(c, p.crit[0], 1e-6))) w = { kind: 'ineqQuad', sure: 1 }; else { const w0 = whyEq({ l: ref.es[0], r: ref.es[1] }, { l: p.es[0], r: p.es[1], done: p.done }, T.v); w = w0; }
      } else if (eqCrit) w = { kind: ref.crit.length > 1 ? 'ineqRegion' : 'flip', sure: 1 }; else if (ref.crit.length > 1 && p.crit.length === 1 && ref.crit.some(c => near(c, p.crit[0], 1e-6))) w = { kind: 'ineqQuad', sure: 1 };
      return bad(R, i, w || { kind: 'changed', sure: 0 }, showI(ref));
    } return { ...R, state: !last ? 'open' : last.done ? 'right' : 'unfinished' };
  }
  const showI = q => q.es ? q.es.map((e, i) => show(e) + (q.R[i] ? ' ' + q.R[i] + ' ' : '')).join('') : '';
  function exprWork(T, P, R) {
    let prev = T.e, any = 0, last = null; const start = T.e; for (let i = 0; i < P.length; i++) {
      const p = P[i]; let es; if (p.k === 'skip') continue; if (p.k === 'expr') es = p.es; else if (p.k === 'eq' || p.k === 'set') { es = p.k === 'eq' ? p.es : p.chainOf; if (!es || p.k === 'set' && T.v === p.v) { continue; } } else continue;
      // a side calculation («3 × 8 = 24») is judged alone; a line that begins like the problem goes on from it
      let k = 0; if (same(prev, es[0], p.loose) === 1 || same(start, es[0]) === 1) k = 1; else if (es.length > 1 && !p.lead && es.every((e, z) => !z || same(es[z - 1], e, p.loose) !== 0) && (T.v ? Num(es[0]) || vars(es[0]).size : 1) && (w => isPart(start, es[0]) || isPart(prev, es[0]) || !w.sure || SLIP.test(w.kind) || /^(signMul|opAdd|signDrop|subSwap|trigSwap|divSwap)$/.test(w.kind))(why(prev, es[0]))) { R.lines[i].s = 'ok'; any = 1; continue; } else if (es.length > 1 && !p.lead && Num(es[0]) && (T.v || isPart(prev, es[0]) || isPart(start, es[0]))) { const c = chain(es, i, R, p.loose); if (c) return c; R.lines[i].s = 'ok'; any = 1; continue; }
      else { if (same(prev, es[0], p.loose) !== 0 || lone(es[0]) && P.slice(i + 1).some(q => q.k === 'expr' && same(start, q.es[0]) === 1)) continue; return bad(R, i, why(prev, es[0]), show(prev)); }
      for (; k < es.length; k++) if (same(es[k - 1], es[k], p.loose) === 0) return bad(R, i, why(es[k - 1], es[k]), show(es[k - 1])); prev = es[es.length - 1]; last = prev; any = 1; R.lines[i].s = 'ok';
    }
    if (!last) return { ...R, state: any ? 'unfinished' : 'open' }; let done; if (Num(last)) done = simple(last) || /^\(?−?\d*\)?√|^−?[\d.]+(?: × )?(?:π|√)/.test(show(last)) || lone(last); else done = T.factor ? un(last)[0] === '*' || un(last)[0] === '^' : size(last) <= size(T.e) || add(last).length > 1 && !has(last, a => a[0] === 'par' && /^[-+]$/.test(un(a)[0])) && size(last) !== size(T.e); if (same(last, T.e) === 1 && show(last) === show(T.e)) done = false; return { ...R, state: done ? 'right' : 'unfinished' };
  }
  const size = a => 1 + kids(a).reduce((s, i) => s + size(a[i]), 0), isPart = (A, b) => { const v = show(b); let ok = 0; const go = a => { if (show(un(a)) === v) ok = 1; kids(a).forEach(i => go(a[i])); }; go(A); if (ok) return true; const u = un(b); return kids(u).length === 2 && kids(u).every(i => { const x = val(u[i]); return has(A, a => near(val(a), x)); }); };
  function sysWork(T, P, R) {
    let got = {}, prev = null; for (let i = 0; i < P.length; i++) { const S = P[i].k === 'many' ? P[i].list : [P[i]]; let used = 0;
      for (const p of S) { if (p.k === 'expr') { if (p.es.length > 1 && Num(p.es[0])) { const c = chain(p.es, i, R, p.loose); if (c) return c; used = 1; } continue; } if (p.k === 'set' && T.V.includes(p.v)) { if (p.chainOf && p.chainOf.length > 1) { const c = chain(p.chainOf, i, R, p.loose); if (c) return c; } if (!close(p.vals[0], T.at[p.v], p)) { const w = prev && prev.V.length === 1 && prev.V[0] === p.v ? whyEq(prev, { l: ['v', p.v], r: p.asts[0], set: { r: p.vals }, done: 1 }, p.v) : { kind: 'sysPoint', sure: 0 }; return bad(R, i, w.kind === 'changed' ? { kind: 'sysPoint', sure: 0 } : w, prev ? showEq(prev) : ''); } got[p.v] = 1; used = 1; continue; }
        if (p.k !== 'eq' || !p.V.every(v => T.V.includes(v))) continue; const x = val(p.l, T.at), y = val(p.es[p.es.length - 1], T.at); if (!near(x, y, 1e-6)) { let w = { kind: 'sysComb', sure: 0 }; if (prev && prev.V.length === 1 && p.V.length === 1) { const a = whyEq(prev, p, p.v); if (a.kind !== 'changed') w = a; } else for (const q of T.eqs) { for (const c of [2, 3, 4, 5, 6, 7, 8, 9, -1, -2, -3]) if (same(['*', n(c), q.l], p.l) === 1 && same(q.r, p.r) === 1) w = { kind: 'sysMul', sure: 1 }; if (w.kind === 'sysComb') { const a = eqWrongs(q.l, q.r).find(([k, l, r]) => same(l, p.l) === 1 && same(r, p.r) === 1); if (a) w = { kind: a[0], sure: 1 }; } } return bad(R, i, w, prev ? showEq(prev) : ''); } prev = p; used = 1; }
      if (used) R.lines[i].s = 'ok'; }
    const N_ = Object.keys(got).length; return { ...R, state: N_ === T.V.length ? 'right' : R.lines.some(l => l.s === 'ok') ? 'unfinished' : 'open' };
  }
  function calcWork(T, P, R) {
    const v = T.v, d = D(T.f, v), num = f => x => (val(f, { [v]: x + 1e-5 }) - val(f, { [v]: x - 1e-5 })) / 2e-5, fits = (F, g) => { let y = 0; for (const x of PTS) { const a = num(F)(x), b = val(g, { [v]: x }); if (isFinite(a) && isFinite(b)) { if (Math.abs(a - b) > 1e-3 * Math.max(1, Math.abs(b))) return 0; y++; } } return y > 1 ? 1 : -1; }; let last = null;
    if (T.k === 'deriv') {
      const bugs = ['dNoReduce', 'dNoMult', 'dUp', 'dProd', 'dProdSign', 'dQuot', 'dQuotSign', 'dQuotDen', 'dChain', 'dTrigSign', 'dConst', 'dExp', 'dX']; let prev = null;
      for (let i = 0; i < P.length; i++) { const p = P[i]; if (p.k === 'skip' || p.k !== 'expr' && !(p.k === 'set' && p.v === 'y') && !(p.k === 'eq' && un(p.l)[0] === 'v')) continue; let es = p.es || p.chainOf; if (p.k === 'eq') { if (same(p.r, T.f) === 1) { R.lines[i].s = 'ok'; continue; } es = p.es.slice(1); if (un(p.l)[1] !== 'y') continue; } if (!prev && es.length === 1 && same(es[0], T.f) === 1 && !(p.named && /'|\//.test(p.named))) { R.lines[i].s = 'ok'; continue; }
        for (const e of es) { const ok = fits(T.f, e); if (ok < 0) break; if (!ok) { if (prev) return bad(R, i, why(prev, e), show(prev)); for (const b of bugs) { const q = D(T.f, v, b); if (same(q, e) === 1) return bad(R, i, { kind: b, sure: 1 }, show(T.f)); } const s = termSlip(d, e); return bad(R, i, s ? { kind: s.k === 'lostTerm' ? 'lostTerm' : s.k, deg: s.deg, sure: 1 } : { kind: 'changed', sure: 0 }, show(T.f)); } prev = e; last = e; R.lines[i].s = 'ok'; } }
      return { ...R, state: last ? 'right' : 'open' };
    }
    const F = I(T.f, v), known = isFinite(val(F, { [v]: 1.37 })), area = T.k === 'defint' ? simpson(x => val(T.f, { [v]: x }), T.a, T.b) : NaN; let seenC = 0, numb = 0, prev = null;
    for (let i = 0; i < P.length; i++) { const p = P[i]; if (p.k === 'skip') continue; const raw = R.lines[i].t; if (/\+\s*(?:c|C|ث|ج)\s*$/.test(norm(raw)) || /[+]\s*ث/.test(raw)) seenC = 1; let es = p.k === 'expr' ? p.es : p.k === 'eq' ? p.es.filter(e => !(un(e)[0] === 'v')) : p.k === 'set' ? p.chainOf : null; if (!es) continue;
      if (T.k === 'defint' && es.every(Num)) { const c = chain(es, i, R, p.loose); if (c) return c; const y = val(es[es.length - 1]); numb = 1; if (es.length === 1 && i < P.length - 1 && !near(y, area, 1e-6)) continue; const L_ = lone(es[es.length - 1]), dd = L_ ? decs(es[es.length - 1]) : -1; if (!near(y, area, 1e-5) && !(dd > 0 && Math.abs(y - area) <= .51 * 10 ** -dd)) { if (!known && i < P.length - 1) continue; const Fv = x => val(F, { [v]: x }); let k = 'changed'; if (near(y, -area, 1e-5)) k = 'iSwap'; else if (known && near(y, Fv(T.b), 1e-5)) k = 'iUpper'; else if (known && near(y, Fv(T.b) + Fv(T.a), 1e-5)) k = 'iPlus'; else if (near(y, val(T.f, { [v]: T.b }) - val(T.f, { [v]: T.a }), 1e-5)) k = 'iNoInt'; else for (const b of ['iNoDiv', 'iDivOld', 'iMult', 'iKeep']) { const G = I(T.f, v, b), z = val(G, { [v]: T.b }) - val(G, { [v]: T.a }); if (near(z, y, 1e-5)) k = b; } return bad(R, i, { kind: k, sure: k !== 'changed' ? 1 : 0 }, prev ? show(prev) : ''); } last = es[es.length - 1]; R.lines[i].s = 'ok'; continue; }
      for (const e0 of es) { const e = seenC || vars(e0).has('c') || vars(e0).has('C') ? noC(e0) : e0; if ([...vars(e)].some(x => x !== v && x !== 'e')) break; if (!prev && same(e, T.f) === 1) { R.lines[i].s = 'ok'; continue; } const ok = fits(e, T.f); if (ok < 0) break; if (!ok) { for (const b of ['iNoDiv', 'iDivOld', 'iMult', 'iKeep', 'iTrigSign']) if (known && same(I(T.f, v, b), e) === 1) return bad(R, i, { kind: b, sure: 1 }, show(T.f)); if (same(d, e) === 1) return bad(R, i, { kind: 'iDeriv', sure: 1 }, show(T.f)); if (prev) return bad(R, i, why(prev, e), show(prev)); const s = known && termSlip(F, e); return bad(R, i, s ? { kind: s.k, deg: s.deg, sure: 1 } : { kind: 'changed', sure: 0 }, show(T.f)); } prev = e; last = e; R.lines[i].s = 'ok'; } }
    if (!last) return { ...R, state: 'open' }; if (T.k === 'int' && !seenC) return { ...bad(R, P.length - 1, { kind: 'iNoC', sure: 1 }, '') }; return { ...R, state: T.k === 'int' || Num(last) && numb ? 'right' : 'unfinished' };
  }
  const noC = a => tot(add(a).filter(t => !/^[cC]$/.test(un(t)[1] && un(t)[0] === 'v' ? un(t)[1] : '')));
  const simpson = (f, a, b) => { const N0 = 2000, h = (b - a) / N0; let s = f(a) + f(b); for (let i = 1; i < N0; i++) s += f(a + i * h) * (i % 2 ? 4 : 2); return s * h / 3; };

  /* word problems, geometry, mechanics, statistics: the arithmetic of every line, then the operations and results of the finished solution */
  const nums = s => { const o = []; norm(s).replace(/(\d+(?:\.\d+)?)(?:\s*\/\s*(\d+(?:\.\d+)?))?/g, (m, a, b) => { o.push(b && +b ? a / b : +a); if (b) o.push(+a, +b); }); return o; };
  const calcs = steps => { const o = []; (steps || []).forEach((s, i) => String(s.m || '').split('\n').forEach(l => split(bare(l, /[\u0621-\u064A]/.test(l) ? 'ar' : 'en').s).forEach(q => { const es = q.split(/[=≈]/).map(x => parse(x)).filter(e => e && Num(e)); es.forEach((e, k) => { if (kids(un(e)).length === 2 || un(e)[0] === 'f') o.push({ e, v: val(e), i, last: val(es[es.length - 1]) }); }); }))); return o; };
  const ansOf = sol => { if (!sol) return []; const t = []; if (Array.isArray(sol.items)) sol.items.forEach(x => (x.rows || []).forEach(r => t.push(r.v))); if (Array.isArray(sol.cases)) sol.cases.forEach(c => (c.res || []).forEach(r => t.push(r.v))); if (!t.length) t.push(sol.answer); return t.map(x => { const s = String(x || '').replace(/^\s*\(?[a-eأ-هA-E]\)\s*/, '').split(/[=≈]/), e = parse(bare(s[s.length - 1], /[\u0621-\u064A]/.test(s[s.length - 1]) ? 'ar' : 'en').s); return e && Num(e) ? val(e) : nums(s[s.length - 1])[0]; }).filter(x => x != null && isFinite(x)); };
  function wordWork(problem, P, R, sol, L) {
    let last = null; const C = calcs(sol && sol.steps), given = new Set(nums(problem)), A = ansOf(sol), vals = new Set(C.flatMap(c => [c.v, c.last])), known = x => [...vals, ...given, ...A].some(y => near(x, y, 1e-6)), seen = []; let guess = null, any = 0;
    for (let i = 0; i < P.length; i++) { const S = P[i].k === 'many' ? P[i].list : [P[i]]; for (const p of S) {
      const es = p.k === 'expr' ? p.es : p.k === 'set' ? p.chainOf || (p.asts && p.asts.length === 1 ? p.asts : []) : null; if (!es || !es.length || !es.every(Num)) { if (p.k === 'eq' && p.V.length === 1) { /* an equation of the pupil's own: checked by the known answer */ const vv = A.concat([...vals]); if (vv.length && vv.some(x => near(val(p.l, { [p.v]: x }), val(p.r, { [p.v]: x }), 1e-6))) { R.lines[i].s = 'ok'; any = 1; } } continue; }
      any = 1; const c = es.length > 1 && !es.every(x => lone(x)) && chain(es, i, R, p.loose); if (c) return c; const e = es[0], y = val(es[es.length - 1]); last = { y, i, d: decs(es[es.length - 1]), loose: p.loose }; const ok = [...vals, ...A, ...given].some(z => near(y, z, 1e-6) || last.d >= 0 && Math.abs(y - z) <= .51 * 10 ** -Math.max(last.d, 0) || p.loose && Math.abs(y - z) <= .51); if (ok) R.lines[i].s = 'ok';
      else if (!guess && C.length && S.length === 1 && !lone(e)) { const u = un(e); let k = null; if (kids(u).length === 2 && u[0] !== 'f') { const a = val(u[1]), b = val(u[2]); for (const q of C) { const z = un(q.e); if (kids(z).length !== 2) continue; const x = val(z[1]), w = val(z[2]); if ((near(a, x) && near(b, w) || near(a, w) && near(b, x)) && z[0] !== u[0]) k = 'op' + ({ '+': 'Add', '-': 'Sub', '*': 'Mul', '/': 'Div' }[z[0]] || ''); else if (near(a, w) && near(b, x) && z[0] === u[0] && /[-/]/.test(u[0])) k = u[0] === '-' ? 'subSwap' : 'divSwap'; } } for (const q of C) { if (k) break; const w = why(q.e, e); if (w.sure && !SLIP.test(w.kind) && !/^(signMul|opAdd|signDrop|subSwap|divSwap|trigSwap)$/.test(w.kind)) k = w.kind; } guess = { i, k }; } } }
    if (!any) return { ...R, state: 'open' }; const right = last && A.some(z => near(last.y, z, 1e-6) || last.d >= 1 && Math.abs(last.y - z) <= .51 * 10 ** -last.d || last.loose && Math.abs(last.y - z) <= .51); if (right) return { ...R, state: 'right', alt: !!guess };
    if (guess && guess.k) return bad(R, guess.i, { kind: guess.k, sure: 0 }, ''); if (last && known(last.y) && !guess) return { ...R, state: 'unfinished' }; if (A.length && last) return { ...R, state: 'differs', at: (guess ? guess.i : last.i) + 1 }; return { ...R, state: 'open' };
  }
  // one final answer against the solution: 1 right, 0 wrong, -1 cannot tell
  function answerIs(sol, text) {
    const p = line(text), A = ansOf(sol), got = p.k === 'set' ? p.vals.map((v, i) => [v, p.asts && p.asts[i]]) : p.k === 'expr' && Num(p.es[p.es.length - 1]) ? [[val(p.es[p.es.length - 1]), p.es[p.es.length - 1]]] : null; if (!got || !A.length) return -1; return got.every(([v, a]) => A.some(z => near(v, z, 1e-6) || a && decs(a) >= 1 && Math.abs(v - z) <= .51 * 10 ** -decs(a))) && (got.length >= new Set(A.map(x => +x.toFixed(6))).size || A.length > 2) ? 1 : 0;
  }

  /* ---------- a similar question ---------- */
  const LIT = /[0-9٠-٩]+(?:[.٫][0-9٠-٩]+)?/g, west = s => norm(s), like = (v, src) => { let s = String(v); if (/[٠-٩]/.test(src)) s = s.replace(/\d/g, d => AD[+d]).replace('.', '٫'); return s; };
  function lits(text) { const o = []; let m; LIT.lastIndex = 0; while (m = LIT.exec(text)) { const b = text.slice(0, m.index), a = text.slice(m.index + m[0].length); o.push({ i: m.index, s: m[0], v: +west(m[0]), pow: /\^\s*\(?\s*-?$/.test(b), deg: /^\s*(?:°|درجة|degrees)/.test(a), pct: /^\s*[%٪]/.test(a), den: /[/⁄]\s*$/.test(b), num: /^\s*[/⁄]/.test(a), sub: /[₀-₉_A-Za-z]$/.test(b) && /_$/.test(b), dot: /[0-9٠-٩][.٫,]$/.test(b), label: /(?:^|\n)\s*$/.test(b) && /^\s*[)\-–.]\s/.test(a) }); } return o; }
  const put = (text, L, V) => { let s = '', p = 0; L.forEach((l, k) => { s += text.slice(p, l.i) + (V[k] === l.v ? l.s : like(V[k], l.s)); p = l.i + l.s.length; }); return s + text.slice(p); };
  const dig = v => { const s = String(+(+v).toFixed(6)); return /\./.test(s) ? s.split('.')[1].length : 0; }, group = v => !Number.isInteger(v) ? 'd' : v === 0 ? 0 : v === 1 ? 1 : v === 2 ? 2 : v % 100 >= 3 && v % 100 <= 10 ? 'p' : v % 100 >= 11 ? 's' : 'h'; // «٥ أقلام» but «١٢ قلمًا»
  const pick = (r, a, b) => a + Math.floor(r() * (b - a + 1));
  function other(l, r, keep) { // another number of the same kind
    const v = l.v; if (v === 0 || v === 1 || !isFinite(v)) return v; const d = dig(v), q = 10 ** d, w = v * q, lo = Math.max(2, Math.floor(w * .5)), hi = Math.max(9, Math.ceil(w * 1.6)); let x; for (let k = 0; k < 40; k++) { x = pick(r, lo, hi); if (!d && v >= 20 && v % 10 === 0) x = Math.round(x / 10) * 10; else if (!d && v >= 20 && v % 5 === 0) x = Math.round(x / 5) * 5; if (d && x % 10 === 0) continue; x = x / q; if (v < 1 && x >= 1) continue; if (x !== v && x > 0 && (!keep || group(x) === group(v))) return x; } return v;
  }
  const kindOf = x => Number.isInteger(+x.toFixed(7)) ? 0 : (() => { for (let d = 2; d <= 12; d++) if (Math.abs(x * d - Math.round(x * d)) < 1e-7) return d; return 99; })();
  const nice = (A, B) => A.length === B.length && B.every(x => Math.abs(x) <= Math.max(12, 2.2 * Math.max(...A.map(Math.abs)))) && Math.max(0, ...B.map(kindOf)) <= Math.max(0, ...A.map(kindOf)) && A.some(x => x < 0) >= B.some(x => x < 0);
  const gcd = (a, b) => b ? gcd(b, a % b) : a, carry = (a, b, o) => { let k = 0; if (o === '-') { b = String(b); a = String(a).padStart(b.length, 0); for (let i = 1; i <= b.length; i++) if (+a[a.length - i] < +b[b.length - i]) k = 1; } else { while (a && b) { if (a % 10 + b % 10 > 9) k = 1; a = Math.floor(a / 10); b = Math.floor(b / 10); } } return k; };
  // the question stays as hard as it was: fractions in lowest terms, no round tens that were not there, carrying where there was carrying
  function tidy(L, V, k) {
    for (let i = 0; i < L.length; i++) { if (V[i] % 10 === 0 && L[i].v % 10 !== 0) return false; if (L[i].num && L[i + 1] && L[i + 1].den) { const a = L[i].v, b = L[i + 1].v, x = V[i], y = V[i + 1]; if (gcd(a, b) === 1 && gcd(x, y) !== 1 || a < b !== x < y || y > Math.max(12, b)) return false; } }
    for (let i = 0; i < L.length; i++) for (let j = 0; j < i; j++) if (L[i].pow && L[j].pow && Math.sign(L[i].v - L[j].v) !== Math.sign(V[i] - V[j]) || L[i].den && L[j].den && (L[i].v === L[j].v) !== (V[i] === V[j])) return false;
    return true;
  }
  function twin(problem, sol, r = Math.random) { const was = decC; decC = comma([problem, ...(sol && sol.steps || []).map(s => s.m)].join('\n')); try { return twin1(problem, sol, r); } finally { decC = was; } }
  function twin1(problem, sol, r) {
    const text = String(problem || ''), T = task(text), L = lits(text); if (!L.length || L.length > 24 || L.some(l => l.dot)) return null; const out = (q, V, more) => ({ q, vals: V, k: T.k, ...more });
    if (T.k === 'words' || T.k === 'open') { const cut = text.split(/\s*[;؛]?\s*(?:^|\n|\s)\(?[أaA]\)\s/)[0].replace(/\s*=?\s*[.…_]{3,}\s*(?:[.]|(?=\S+\s*$))?/, ' = ؟ ').trim(); return storyTwin(cut, lits(cut), sol, r); }
    for (let tries = 0; tries < 700; tries++) {
      const V = L.map(l => l.pow ? (/deriv|^int$|defint/.test(T.k) && l.v > 1 && l.v < 8 ? pick(r, 2, 5) : l.v) : l.deg || l.sub || l.label ? l.v : other(l, r)); let q = put(text, L, V);
      // equations: one number is worked out so that the solution is a round one, like in the question itself
      if (T.k === 'eq' || T.k === 'ineq' || T.k === 'sys') {
        const goal = () => { const s = T.k === 'eq' ? T.set.r : T.k === 'ineq' ? T.s.crit : Object.values(T.at), m = Math.max(6, ...s.map(x => Math.ceil(Math.abs(x) * 1.4))); return s.some(x => x < 0) ? pick(r, -m, m) : pick(r, 1, m); }, t = task(q); if (t.k !== T.k) continue;
        const kn = (T.k === 'eq' ? T.set.r : T.k === 'ineq' ? T.s.crit : Object.values(T.at)).every(x => kindOf(x) === 0) && (T.k !== 'eq' || T.set.r.length > 0);
        if (kn) { const free = L.map((l, k) => k).filter(k => !L[k].pow && !L[k].den && L[k].v !== 0); let ok = false; if (T.k === 'sys') { const at_ = Object.fromEntries(T.V.map(v => [v, goal()])); ok = true; const P = text.split(/\n|;|؛|،|,/); if (P.length < T.V.length) continue; let pos = 0; for (const part of P) { const from = text.indexOf(part, pos), to = from + part.length; pos = to; if (!/=/.test(part)) continue; const idx = free.filter(k => L[k].i >= from && L[k].i < to), k = idx[idx.length - 1]; if (k == null) { ok = false; break; } const f = z => { V[k] = z; const s = task(put(text, L, V)); return s; }; const g = z => { const W = V.slice(); W[k] = z; const p = line(put(text, L, W).slice(...span(text, L, W, from, to))); return p.k === 'eq' ? val(p.l, at_) - val(p.r, at_) : NaN; }; const a = g(0), b = g(1), z = -a / (b - a); if (!Number.isInteger(+z.toFixed(6)) || z <= 1 && L[k].v > 1 || z <= 0) { ok = false; break; } V[k] = Math.round(z); } if (!ok) continue; q = put(text, L, V); }
          else { const x0 = goal(); for (const k of free.slice().reverse()) { const g = z => { const W = V.slice(); W[k] = z; const s = task(put(text, L, W)); const [l_, r_] = s.k === 'eq' ? [s.l, s.r] : s.k === 'ineq' && s.s.es.length === 2 ? s.s.es : []; return l_ ? val(l_, { [T.v]: x0 }) - val(r_, { [T.v]: x0 }) : NaN; }; const a = g(3), b = g(4), c = g(5); if (!isFinite(a + b + c) || Math.abs(c - 2 * b + a) > 1e-7 || Math.abs(b - a) < 1e-9) continue; const z = 3 - a / (b - a); if (!Number.isInteger(+z.toFixed(6)) || z <= 0 || z === 1 && L[k].v > 1 || z > Math.max(60, 4 * L[k].v)) continue; V[k] = Math.round(z); ok = true; break; } if (!ok) continue; q = put(text, L, V); } }
        const t2 = task(q); if (t2.k !== T.k || q === text) continue; if (T.k === 'eq') { if (!t2.set.sure || !nice(T.set.r, t2.set.r) || sameSet(T.set.r, t2.set.r) || t2.set.r.some(x => x === 0) && !T.set.r.some(x => x === 0)) continue; return out(q, V, { ans: t2.set.r, v: t2.v }); }
        if (T.k === 'sys') { const A = Object.values(T.at), B = Object.values(t2.at); if (!nice(A, B) || A.every((x, i) => x === B[i])) continue; return out(q, V, { ans: B, at: t2.at }); }
        const a = uniq(T.s.crit), b = uniq(t2.s.crit); if (!nice(a, b) || sameSet(a, b) || shape(T.s) !== shape(t2.s)) continue; return out(q, V, { s: t2.s, v: t2.v });
      }
      if (q === text || !tidy(L, V, T.k)) continue; const t = task(q); if (t.k !== T.k) continue;
      if (T.k === 'expr') { if (Num(T.e)) { const a = val(T.e), b = val(t.e); if (!isFinite(a) || !isFinite(b) || a > 0 !== b > 0 || kindOf(a) < 99 && kindOf(b) > Math.max(kindOf(a), kindOf(a) ? 12 : 0) || dig(a) < 6 && dig(b) > dig(a) && kindOf(a) !== 0 && /[.٫]/.test(text) || Math.abs(b) > 4 * Math.abs(a) + 20 || near(a, b) || !steady(T.e, t.e) || /^[-+]$/.test(T.e[0]) && lone(T.e[1]) && lone(T.e[2]) && Number.isInteger(a) && (carry(val(T.e[1]), val(T.e[2]), T.e[0]) !== carry(val(t.e[1]), val(t.e[2]), T.e[0]))) continue; return out(q, V, { ans: [b], e: t.e }); }
        const p = rat(T.e, T.v), s = rat(t.e, t.v); if (vars(T.e).size !== 1 || !p || !s) { if (vars(T.e).size > 1 && !T.factor) return out(q, V, { e: t.e }); continue; } if (T.factor) { const a = roots(p.n), b = roots(s.n); if (p.n.length !== s.n.length) continue; if (p.n.length === 3) { const free = L.map((l, k) => k).filter(k => !L[k].pow); const k = free[free.length - 1], A2 = s.n[2], B2 = s.n[1], x0 = pick(r, 1, 8) * (r() < .5 ? -1 : 1), c = -(A2 * x0 * x0 + B2 * x0); if (k != null && Math.abs(Math.abs(p.n[0]) - L[k].v) < 1e-9 && Math.sign(c) === Math.sign(p.n[0]) && Math.abs(c) > 1 && Math.abs(c) <= Math.max(40, 2 * L[k].v)) { const V2 = V.slice(); V2[k] = Math.abs(c); const q2 = put(text, L, V2), u = task(q2), z = u.k === 'expr' && rat(u.e, u.v); if (z && nice(a, roots(z.n)) && roots(z.n).length === a.length && q2 !== text) return out(q2, V2, { e: u.e }); } } if (!nice(a, b)) continue; } return out(q, V, { e: t.e }); }
      if (T.k === 'func') { const a = rat(T.f, T.v), b = rat(t.f, t.v); if (a && b && a.d.length === 1 && b.d.length === 1 && a.n.length > 2 && (b.n.length !== a.n.length || !nice(roots(a.n), roots(b.n)))) continue; }
      if (T.k === 'func') return out(q, V, { f: t.f }); if (T.k === 'deriv') return isFinite(val(D(t.f, t.v), { [t.v]: 1.37 })) ? out(q, V, { e: D(t.f, t.v), f: t.f }) : null; if (T.k === 'int') return out(q, V, { F: I(t.f, t.v), f: t.f });
      if (T.k === 'defint') { if (t.a >= t.b || T.a < T.b === false) continue; const a = simpson(x => val(T.f, { [T.v]: x }), T.a, T.b), b = simpson(x => val(t.f, { [t.v]: x }), t.a, t.b), s = snap(b); if (!isFinite(b) || kindOf(+s.toFixed(7)) > Math.max(kindOf(snap(a)), 1) || Math.abs(b) > 5 * Math.abs(a) + 30) continue; return out(q, V, { ans: [s] }); }
      return null;
    } return null;
  }
  const span = (text, L, W, from, to) => { let a = from, b = to; L.forEach((l, k) => { const d = (W[k] === l.v ? l.s : like(W[k], l.s)).length - l.s.length; if (l.i < from) { a += d; b += d; } else if (l.i < to) b += d; }); return [a, b]; };
  const shape = s => { const P = probe(s); return uniq(s.crit).length + ':' + P.slice().sort((a, b) => a - b).map(x => +s.test(x)).join(''); };
  const steady = (a, b) => { const x = val(a), y = val(b); if (!kids(a).length) return true; if (!isFinite(y) || kindOf(x) === 0 && kindOf(y) !== 0 || x >= 0 && y < 0) return false; return kids(a).every(i => steady(a[i], b[i])); }; // no part becomes negative or loses its exact division

  // the calculations of a solved story: where every number comes from (the question, an earlier result, or a constant such as 100)
  const CONST = [100, 60, 1000, 7, 24, 12, 2, 3, 4, .5, 180, 360, 90, 10, 1];
  function replay(L, steps) {
    const G = L.map((l, k) => ({ v: l.v, k })).filter(g => !L[g.k].label), S = []; for (const [i, s] of (steps || []).entries()) for (const l of String(s.m || '').split('\n')) for (const q of split(bare(l, /[\u0621-\u064A]/.test(l) ? 'ar' : 'en').s)) {
      if (/[<>≤≥≠∠]/.test(q)) return null; const parts = q.split(/[=≈]/).map(x => x.trim()).filter(Boolean), es = parts.map(x => parse(x)); let list = es.filter(e => e && Num(e)); if (es.some(e => e && !Num(e) && kids(un(e)).length === 2)) return null; if (!list.length) continue; const e0 = list.find(e => size(e) > 1 && !(un(e)[0] === 'neg')); if (!e0) { if (list.length && !G.some(g => near(g.v, val(list[0]))) && !S.some(x => near(x.v, val(list[0])))) return null; continue; }
      const v = val(list[list.length - 1]); if (list.some(e => same(e, list[list.length - 1], /≈/.test(q)) !== 1)) return null;
      const from = []; let bad_ = 0; const mark = a => { if (a[0] === 'n') { const x = a[1], g = G.filter(z => near(z.v, x)), p = S.filter(z => near(z.v, x)); if (g.length > 1 || p.length > 1 || g.length && p.length || (g.length || p.length) && (x === 1 || x === 2 && un(e0)[0] !== '*' && un(e0)[0] !== '-' && un(e0)[0] !== '+')) { bad_ = 1; return a; } if (g.length) { from.push('g' + g[0].k); return ['ref', 'g', g[0].k]; } if (p.length) { from.push('s'); return ['ref', 's', S.indexOf(p[0])]; } if (CONST.includes(x)) return a; bad_ = 1; return a; } return kids(a).length ? a.map((c, z) => kids(a).includes(z) ? mark(c) : c) : a; };
      const e = mark(e0); if (bad_) return null; if (!from.length) return null; S.push({ e, v, i, t: s.t, m: s.m, exact: near(val(e0), v), d: dig(v), tail: tailOf(l) });
    } return S.length ? S : null;
  }
  const l10 = v => v % 10 === 0;
  // carrying (or borrowing) where the question had it, and only there
  function sameCarry(a, b, L, S) { const f = a[0]; if (f !== '+' && f !== '-') return true; const g = fill(a, L.map(l => l.v), S.map(s => s.v)), x = val(g[1]), y = val(g[2]), u = val(b[1]), v = val(b[2]); if (![x, y, u, v].every(Number.isInteger)) return true; return !!carry(x, y, f) === !!carry(u, v, f); }
  const tailOf = l => { const m = /[0-9٠-٩][^0-9٠-٩=]*$/.exec(String(l)); return m ? m[0].slice(1).replace(/[✓✔.]\s*$/, '').trim() : ''; };
  const fill = (a, V, S) => a[0] === 'ref' ? n(a[1] === 'g' ? V[a[2]] : S[a[2]]) : kids(a).length ? a.map((c, z) => kids(a).includes(z) ? fill(c, V, S) : c) : a;
  const CAP = [[/^\s*(?:أيام|يومًا|يوم|days?)/, 7], [/^\s*(?:ساعات|ساعة|hours?|h\b)/, 12], [/^\s*(?:أشهر|شهور|شهرًا|months?)/, 12], [/^\s*(?:دقائق|دقيقة|minutes?|min\b)/, 59], [/^\s*[%٪]/, 95]];
  function storyTwin(text, L, sol, r) {
    if (!sol || sol.multi || sol.proof || sol.cases || sol.warn || sol.ck === 'no') return null; const S = replay(L, sol.steps); if (!S) return null; const A = ansOf(sol); if (new Set(A).size !== 1 || !near(S[S.length - 1].v, A[0], 1e-6)) return null;
    // numbers that are also in a picture, orders of numbers, rounding, blanks, open tasks: changing a number there may change the question itself
    if (/جدول|table|الشكل|الرسم|بياني|figure|graph|chart|الوسيط|المدى|الربيع|المنوال|median|range|quartile|\bmode\b|قر[ّ]?ب|أقرب|قد[ّ]?ر|round|estimat|nearest|منزل|الرقم الذي|place value|○|□|___|\.\.\.|…|أرسم|ارسم|draw|الساعة|o'clock|story|قص[ةّ]|معياري|standard|أثبت|برهن|prove|أكبر ما|أصغر ما|greatest|least|maxim|minim|أي مما|which of|عشرات|آحاد|تاريخ|عام \d|سنة \d/i.test(text.replace(/[\u064B-\u0652]/g, ''))) return null;
    if (!/[؟?]|أوجد|اوجد|احسب|أحسب|\bfind\b|how (?:many|much|long|far)|calculate|what is/i.test(text.replace(/[\u064B-\u0652]/g, '')) || /[√π∛/]/.test(String(sol.answer)) || S.some(s => /^%/.test(s.tail) || s.d > 3)) return null; L.forEach(l => { if (/^-[A-Za-z]/.test(text.slice(l.i + l.s.length))) l.deg = true; });
    const used = new Set(); S.forEach(s => { const go = a => { if (a[0] === 'ref' && a[1] === 'g') used.add(a[2]); kids(a[0] === 'ref' ? ['n'] : a).forEach(i => go(a[i])); }; go(s.e); }); const reach = new Set(); { const go = a => { if (a[0] === 'ref') { if (a[1] === 's' && !reach.has(a[2])) { reach.add(a[2]); go(S[a[2]].e); } } else kids(a).forEach(i => go(a[i])); }; go(S[S.length - 1].e); } if (reach.size !== S.length - 1) return null; // a step that leads nowhere: not understood
    const cap = L.map(l => { const a = text.slice(l.i + l.s.length), c = CAP.find(x => x[0].test(a)); return c && l.v <= c[1] ? c[1] : Infinity; });
    for (let tries = 0; tries < 900; tries++) {
      const V = L.map((l, k) => !used.has(k) || l.deg ? l.v : l.pct ? Math.min(95, Math.max(5, pick(r, 1, 18) * 5)) : other(l, r, 1)); if (V.every((v, k) => v === L[k].v) || V.some((v, k) => v > cap[k])) continue;
      let ok = true; for (let i = 0; i < L.length && ok; i++) for (let j = 0; j < i; j++) if (Math.sign(L[i].v - L[j].v) !== Math.sign(V[i] - V[j])) { ok = false; break; } if (!ok) continue; // what was the larger one stays the larger one
      if (V.some((v, k) => v !== L[k].v && !l10(L[k].v) && l10(v))) continue; // no round tens that were not there
      const W = []; for (const s of S) { const e = fill(s.e, V, W), v = val(e), w = +v.toFixed(s.exact ? 9 : s.d); if (!isFinite(v) || v <= 0 || (Number.isInteger(s.v) && s.exact ? !Number.isInteger(+v.toFixed(7)) || group(Math.round(v)) !== group(s.v) : dig(w) > Math.max(s.d, 1)) || v > 4 * s.v + 20 || Number.isInteger(s.v) && Number.isInteger(+v.toFixed(7)) && (String(Math.round(v)).length > String(s.v).length || !sameCarry(s.e, e, L, S))) { ok = false; break; } W.push(Number.isInteger(+w.toFixed(7)) ? Math.round(w) : w); } if (!ok || near(W[W.length - 1], A[0])) continue;
      const ar = /[٠-٩]/.test(text), F = x => ar ? like(x, '٠') : String(x), disp = e => { const s = show(e); return ar ? s.replace(/\d+(?:\.\d+)?/g, m => like(m, '٠')) : s; };
      const steps = S.map((s, i) => { const f = fill(s.e, V, W); return { t: /[0-9٠-٩]/.test(String(s.t || '')) ? '' : s.t || '', m: disp(f) + (s.exact ? ' = ' : ' ≈ ') + F(W[i]) + (s.tail && s.tail.length < 24 && !/[=×÷+−<>]/.test(s.tail) ? ' ' + s.tail : '') }; }), last = F(W[W.length - 1]), t = S[S.length - 1].tail;
      const q = put(text, L, V); return { q, vals: V, k: 'words', ans: [W[W.length - 1]], steps, answer: last + (t && t.length < 24 && !/[=×÷+−<>]/.test(t) ? ' ' + t : '') };
    } return null;
  }

  /* ---------- the skill ---------- */
  const SK = [
    ['integ', /∫|تكامل|integral|integrate|مساحة المنطقة المحددة|حجم الجسم الناشئ|volume of (?:the )?(?:solid|revolution)/i], ['deriv', /مشتق|اشتق|derivative|differentiat|d\/dx|dy\/dx|معدل (?:تغير|التغير)|ميل المماس|المماس للمنحنى|tangent to the curve/i], ['extr', /عظمى|صغرى|تزايد|تناقص|نقط(?:ة|تا) انقلاب|maxim|minim|extrem|increasing on|inflection|أكبر (?:مساحة|حجم) ممكن/i], ['lim', /نهاي(?:ة|ات) الدالة|نهـ?ـ?ا\s|\blim\b|\blimit\b|نهاية|متصلة عند|continuous at/i],
    ['forces', /محصلة|قوتان|قوى|اتزان|متزن|resultant|equilibrium|رد فعل|احتكاك|friction|شد (?:في )?الخيط|tension|نيوتن|newton|ث\.?\s?كجم/i], ['moment', /عزم|\bmoment\b|ازدواج/i], ['motion', /عجلة|سرعة ابتدائية|تسارع|acceleration|projectile|مقذوف|يتحرك (?:جسم|جسيم)|initial velocity|كمية الحركة|momentum|شغل|طاقة (?:الحركة|حركة|وضع)|kinetic/i],
    ['binom', /ذات الحدين|binomial|مفكوك/i], ['comb', /توافيق|تباديل|مضروب|كم (?:طريقة|عددًا يمكن|عددا يمكن)|combination|permutation|how many ways|\d+\s*!|[₀-₉⁰¹²³⁴⁵⁶⁷⁸⁹]?[CP]_\d/i], ['prob', /احتمال|probab|حجر نرد|قطعة نقود|سحب(?:ت)? كرة|dice|coin/i], ['stats', /الوسط الحسابي|متوسط|الوسيط|المنوال|انحراف معياري|الانحراف|تباين|mean|median|\bmode\b|standard deviation|معامل ارتباط|correlation|المدى\b/i],
    ['mat', /مصفوف|محدد|matrix|matrices|determinant/i], ['vec', /متجه|vector/i], ['cplx', /عدد(?:ان)? مركب|الأعداد المركبة|complex number|(?:^|[^a-z])i\^?\(?2|ت²/i], ['seq', /متتابعة|متسلسلة|متوالية|sequence|series|الحد النوني|الحد العام|n-?th term/i], ['log', /لوغاريتم|logarithm|\blog|\bln\b|لو_|لو\s*[\d٠-٩س(]/i], ['trigeq', /(?:sin|cos|tan|جا|جتا|ظا)[^=]*=.*(?:حيث|where|°|<|≤)|حل المعادلة المثلثية|متطابق|identity/i], ['tri', /قاعدة (?:الجيب|جيب التمام)|قانون (?:الجيب|جيب)|law of (?:sines|cosines)|(?:sine|cosine) rule|حل المثلث/i],
    ['circle', /دائرة|محيط دائر|وتر(?!\s*ال?مثلث)|قطاع دائري|circle|chord|radius|circumference|نصف (?:ال)?قطر/i], ['solid', /حجم|أسطوانة|اسطوانة|مخروط|كرة|هرم|منشور|مكعب|متوازي مستطيلات|volume|cylinder|cone|sphere|pyramid|prism|cuboid/i], ['pyth', /فيثاغورس|pythag|الوتر|hypotenuse|قائم الزاوية|right-angled|right triangle/i], ['trig', /(?:^|[^a-z])(?:sin|cos|tan)|جا |جتا|ظا |زاوية ارتفاع|زاوية انخفاض|angle of (?:elevation|depression)/i],
    ['dist', /البعد بين|المسافة بين النقط|منتصف|midpoint|distance between/i], ['line', /معادلة (?:ال)?(?:خط|مستقيم)|ميل المستقيم|slope|gradient|equation of (?:the )?line|الخط المستقيم المار/i], ['poly', /مضلع|قياس(?:ات)? (?:ال)?زاوي|زوايا|polygon|interior angle|متوازي أضلاع|شبه منحرف|معين|parallelogram|تشابه|تطابق|similar|congruent/i], ['area', /مساحة|محيط|area|perimeter/i], ['ratio', /[%٪]|نسبة|تناسب|مقياس (?:ال)?رسم|ratio|proportion|percent|خصم|تخفيض|ربح|discount/i]
  ];
  function skillOf(problem, sol) {
    const t = String(problem || ''), T = task(t), k = T.k; if (/int$/.test(k)) return 'integ'; if (k === 'deriv') return 'deriv'; if (k === 'sys') return 'sys'; if (k === 'ineq') return 'ineq'; if (k === 'func') return 'func';
    if (k === 'eq') { const q = rat(['-', T.l, T.r], T.v); if (has(['-', T.l, T.r], a => a[0] === 'f' && /^(log|ln)$/.test(a[1]))) return 'log'; if (has(['-', T.l, T.r], a => a[0] === 'f' && TRIG.test(a[1]))) return 'trigeq'; if (has(['-', T.l, T.r], a => a[0] === '^' && vars(a[2]).size > 0)) return 'pow'; if (q && q.n.length === 2 && q.d.length === 1) return 'lin'; if (q && q.n.length > 2) return 'quad'; return has(['-', T.l, T.r], a => a[0] === 'f' && a[1] === 'sqrt') ? 'roots' : has(['-', T.l, T.r], a => a[0] === 'f' && a[1] === 'abs') ? 'abs' : 'lin'; }
    if (k === 'expr') { const a = T.e; if (T.factor) return 'factor'; if (vars(a).size) return has(a, x => x[0] === 'par' && /^[-+]$/.test(un(x)[0])) ? 'expand' : 'algebra'; if (has(a, x => x[0] === 'f' && /^(log|ln)$/.test(x[1]))) return 'log'; if (has(a, x => x[0] === 'f' && TRIG.test(x[1]))) return 'trig'; if (has(a, x => x[0] === 'f' && /sqrt|cbrt/.test(x[1]))) return 'roots'; if (has(a, x => x[0] === '/' && !!lone(x[1]) && !!lone(x[2]) && val(x[1]) % val(x[2]) !== 0 || x[0] === 'mix')) return 'rat'; if (/[%٪]/.test(t)) return 'ratio'; if (has(a, x => x[0] === '^')) return 'pow'; const ops = new Set(); has(a, x => { if (/^[-+*/]$/.test(x[0])) ops.add(x[0]); return false; }); if (ops.size > 1 || has(a, x => x[0] === 'par' && size(x) > 2)) return 'order'; return { '+': 'add', '-': 'sub', '*': 'mul', '/': 'div' }[[...ops][0]] || 'order'; }
    const w = norm(t).replace(/\(\s*$/, ''); for (const [id, re] of SK) if (re.test(t) || re.test(w)) return id; return 'word';
  }

  const api = { norm, bare, parse, val, show, vars, solve, roots, rat, same, line, task, diagnose, twin, skillOf, answerIs, ansOf, calcs, replay, lits, D, I, cls, un, uniq, near, node, wrongs, eqWrongs };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.MWTC = api;
})(typeof window !== 'undefined' ? window : this);
