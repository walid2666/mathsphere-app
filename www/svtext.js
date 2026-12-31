// Web 446 (Walid 2026-12-29): a typed problem is solved on the phone whenever it can be, with no internet.
// 1. trigonometric equations and expressions in any angle: tan²(3θ) − 3tan(3θ) − 4 = 0
// 2. text round the maths: «المعطى:», «المطلوب:», «أوجد مجموعة حل …», several lines, several problems, θ and other letters
// It wraps window.MWFix (svfix.js). A result is given only when it was checked by substitution; otherwise the older engine or the online answer goes on as before.
(function () {
  const base = window.MWFix; if (!base) return;
  let lang = 'ar';
  const T = (...a) => a[Math.max(0, ['ar', 'en', 'fr', 'es', 'pt'].indexOf(lang))] || a[1];
  const st = (t, m) => ({ t, m: m == null ? '' : m });
  const mi = s => String(s).replace(/-/g, '−');
  const R = Math.PI / 180, EPS = 1e-9;
  const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b > 1e-9) [a, b] = [b, a % b]; return a || 1; };

  // ---------- text → one spelling ----------
  const FNS = { 'قتا': 'csc', 'ظتا': 'cot', 'جتا': 'cos', 'قا': 'sec', 'ظا': 'tan', 'جا': 'sin' };
  const strip = s => String(s).replace(/[\u200b-\u200f\u202a-\u202e\u2060-\u2069\ufeff]/g, '').replace(/[\u064b-\u0652\u0640]/g, m => m === '\u0640' ? 'ـ' : '').replace(/\u00a0/g, ' ').replace(/\r/g, '');
  const AFN = /(^|[^\u0621-\u064a])(قتا|ظتا|جتا|قا|ظا|جا)(?=\s*[²³⁴^(\d٠-٩θα-ωa-z]|\s*(?:س|ص|هـ)(?![\u0621-\u064a])|\s+(?:س|ص|هـ))/g;
  // a/b ÷ c/d with letters: the second fraction is one number
  const GRP = /÷\s*(\([^()]*\)|[\da-zα-ω²³]+)\s*\/\s*(\([^()]*\)|[\da-zα-ω²³]+)/g;
  function can(s) {
    s = bases(strip(s)).replace(/[٠-٩]/g, c => '٠١٢٣٤٥٦٧٨٩'.indexOf(c)).replace(/٫/g, '.').replace(/ϑ/g, 'θ').replace(/ϕ/g, 'φ');
    s = s.replace(AFN, (m, p, f) => p + FNS[f]).replace(/(^|[^\u0621-\u064a])هـ?(?![\u0621-\u064a])/g, '$1θ').replace(/(^|[^\u0621-\u064a])س(?![\u0621-\u064a])/g, '$1x').replace(/(^|[^\u0621-\u064a])ص(?![\u0621-\u064a])/g, '$1y');
    s = s.replace(/[□⬜]|_{2,}|\.{4,}/g, '☐').replace(/(^|[-+−–×÷*/=:]\s*|[(\n:]\s*)[?؟](?=\s*[-+−–×÷*/=])/g, '$1☐').replace(/([-+−–×÷*/]\s*)[?؟](?=\s*(?:=|$|\n))/g, '$1☐').replace(/^([^\na-zA-Zθ]*\d\s*)=\s*[?؟]\s*$/, '$1= ☐').replace(/(^|[^\d.])(\d+)\s+☐\s*\/\s*(\d+)/g, '$1($2+☐/$3)').replace(/(^|[^\d.])(\d+)\s+(\d+)\s*\/\s*☐/g, '$1($2+$3/☐)').replace(/\{([^{}=,;:]*)\}/g, '($1)').replace(GRP, (m, a, b) => /[a-zα-ω]/.test(m) ? `/((${a})/(${b}))` : m);
    return s.replace(/[−–—]/g, '-').replace(/[×✕·⋅]/g, '*').replace(/÷/g, '/').replace(/[²³⁴⁵⁶]/g, c => '^' + '²³⁴⁵⁶'.indexOf(c).toString().replace(/./, d => +d + 2)).replace(/π/g, ' pi ')
      .replace(/⩽|<=/g, '≤').replace(/⩾|>=/g, '≥').replace(/\bsen\b/g, 'sin').replace(/\bcosec\b/g, 'csc').replace(/\btg\b/g, 'tan').replace(/\b(?:ctg|cotg)\b/g, 'cot');
  }
  // لو₅ 49 , log₂ x → log_5(49)
  const bases = s => s.replace(/(sin|cos|tan|جتا|جا|ظا)\s*(⁻¹|\^\s*\(?\s*[-−]\s*1\s*\)?)\s*(-?[\d٠-٩]+\s*\/\s*[\d٠-٩]+)/g, '$1⁻¹($3)').replace(/(?:لو|log)\s*([₀-₉]+)\s*(\(|\d+(?:\.\d+)?|[a-zس])/g, (m, b, x) => 'log_' + b.replace(/./g, c => '₀₁₂₃₄₅₆₇₈₉'.indexOf(c)) + (x === '(' ? '(' : `(${x})`));
  const TRIG = /(sin|cos|tan|sec|csc|cot)/;

  // ---------- parser ----------
  // nodes: {n} number · {v} letter · {f, a} function · {o, a, b} operation; pi is a number that sets the unit to radians
  function parse(src) {
    const tk = src.match(/\d+(?:\.\d+)?|sin|cos|tan|sec|csc|cot|sqrt|pi|[a-zα-ω]|[-+*/^()√°]|\S/g) || []; let i = 0;
    const FN = /^(sin|cos|tan|sec|csc|cot)$/, st0 = t => t != null && (/^[\d.]+$/.test(t) || /^[a-zα-ω]$/.test(t) || t === 'pi' || t === '(' || t === '√' || t === 'sqrt' || FN.test(t));
    const sum = () => { let a = prod(); while (tk[i] === '+' || tk[i] === '-') { const o = tk[i++]; a = { o, a, b: prod() }; } return a; };
    const prod = () => { let a = un(); for (;;) { if (tk[i] === '*' || tk[i] === '/') { const o = tk[i++]; a = { o, a, b: un() }; } else if (st0(tk[i])) a = { o: '*', a, b: pow() }; else return a; } };
    const un = () => { if (tk[i] === '-') { i++; return { o: '*', a: { n: -1 }, b: un() }; } if (tk[i] === '+') { i++; return un(); } return pow(); };
    const pow = () => { let a = at(); while (tk[i] === '°') i++; if (tk[i] === '^') { i++; const neg = tk[i] === '-' && ++i; let b = at(); if (neg) b = { n: -val(b) }; a = { o: '^', a, b }; } return a; };
    const val = b => { if (b.n == null) throw 0; return b.n; };
    const at = () => {
      const t = tk[i++]; if (t == null) throw 0;
      if (/^[\d.]+$/.test(t)) return { n: +t };
      if (t === 'pi') return { n: Math.PI, pi: 1 };
      if (t === '(') { const a = sum(); if (tk[i++] !== ')') throw 0; return a.o ? { ...a, par: 1 } : a; }
      if (t === '√' || t === 'sqrt') return { o: 'r', a: at() };
      if (FN.test(t)) {
        let p = 1; if (tk[i] === '^') { i++; p = tk[i] === '(' ? null : +tk[i++]; if (!(p >= 1 && p <= 6)) throw 0; }
        let a;
        if (tk[i] === '(') { i++; a = sum(); if (tk[i++] !== ')') throw 0; }
        else { a = null; while (tk[i] != null && (/^[\d.]+$/.test(tk[i]) || /^[a-zα-ω]$/.test(tk[i]) || tk[i] === 'pi')) { const b = at(); a = a ? { o: '*', a, b } : b; if (!/^[\d.]+$/.test(tk[i - 1]) && tk[i - 1] !== 'pi') break; } if (!a) throw 0; if (tk[i] === '^') throw 0; }
        while (tk[i] === '°') i++;
        const f = { f: t, a }; return p > 1 ? { o: '^', a: f, b: { n: p } } : f;
      }
      if (/^[a-zα-ω]$/.test(t)) return { v: t };
      throw 0;
    };
    const r = sum(); if (i < tk.length) throw 0; return r;
  }
  const walk = (n, f) => { f(n); ['a', 'b'].forEach(k => n[k] && typeof n[k] === 'object' && walk(n[k], f)); };
  // numeric value; u = 1 for radians, R for degrees; a zero denominator, or tan and the like at a missing angle, gives NaN even when rounding leaves a tiny number there
  const TINY = 1e-7;
  function ev(n, x, u) {
    if (n.n != null) return n.n;
    if (n.v) return x;
    if (n.f) { const a = ev(n.a, x, u) * u, s = Math.sin(a), c = Math.cos(a), z = v => Math.abs(v) < TINY ? NaN : v; switch (n.f) { case 'sin': return s; case 'cos': return c; case 'tan': return s / z(c); case 'cot': return c / z(s); case 'sec': return 1 / z(c); default: return 1 / z(s); } }
    if (n.o === 'r') { const a = ev(n.a, x, u); return Math.sqrt(a < 0 && a > -1e-12 ? 0 : a); }
    const a = ev(n.a, x, u), b = ev(n.b, x, u); if (n.o === '/' && Math.abs(b) < TINY || n.o === '^' && b < 0 && Math.abs(a) < TINY) return NaN;
    return n.o === '+' ? a + b : n.o === '-' ? a - b : n.o === '*' ? a * b : n.o === '/' ? a / b : Math.pow(a, b);
  }

  // ---------- numbers and angles as text ----------
  const near = v => Math.abs(v - Math.round(v)) < 1e-8;
  function num(v) {
    if (Math.abs(v) < 1e-11) return '0';
    for (let d = 1; d <= 60; d++) if (near(v * d)) return mi(Math.round(v * d) + (d > 1 ? '/' + d : ''));
    if (near(1 / (v * v)) && Math.abs(v) > .1) return (v < 0 ? '−' : '') + '1/√' + Math.round(1 / (v * v));
    for (let d = 1; d <= 12; d++) { const q = v * v * d * d; if (near(q) && Math.round(q) < 5000) { let k = 1, r = Math.round(q); for (let j = 2; j * j <= r; j++) while (r % (j * j) === 0) { r /= j * j; k *= j; } return (v < 0 ? '−' : '') + (k > 1 ? k : '') + '√' + r + (d > 1 ? '/' + d : ''); } }
    return mi(String(Math.round(v * 1e4) / 1e4));
  }
  const exact = v => !/\.\d{3}/.test(num(v));
  function ang(a, u) {
    if (u === 1) { const q = a / Math.PI; if (Math.abs(q) < 1e-9) return '0'; for (let d = 1; d <= 36; d++) if (near(q * d)) { const n = Math.round(q * d); return (n < 0 ? '−' : '') + (Math.abs(n) === 1 ? '' : Math.abs(n)) + 'π' + (d > 1 ? '/' + d : ''); } return mi(String(Math.round(a * 1e4) / 1e4)); }
    return mi(String(Math.round(a * 100) / 100)) + '°';
  }
  const SUP = n => String(n).replace(/\d/g, c => '⁰¹²³⁴⁵⁶⁷⁸⁹'[c]).replace('-', '⁻');

  // ---------- the angle k·θ + c ----------
  function lin(n) {
    if (n.n != null) return { k: 0, c: n.n };
    if (n.v) return { k: 1, c: 0 };
    if (!n.o || n.o === '^') throw 0;
    if (n.o === 'r') { const a = lin(n.a); if (a.k) throw 0; return { k: 0, c: Math.sqrt(a.c) }; }
    const a = lin(n.a), b = lin(n.b);
    if (n.o === '+') return { k: a.k + b.k, c: a.c + b.c };
    if (n.o === '-') return { k: a.k - b.k, c: a.c - b.c };
    if (n.o === '*') { if (a.k && b.k) throw 0; return { k: a.k * b.c + b.k * a.c, c: a.c * b.c }; }
    if (b.k || !b.c) throw 0; return { k: a.k / b.c, c: a.c / b.c };
  }
  function argT(A, v, u) {
    const ak = Math.abs(A.k), kt = near(ak) ? (Math.round(ak) === 1 ? v : Math.round(ak) + v) : near(1 / ak) ? v + '/' + Math.round(1 / ak) : (() => { const q = num(ak).split('/'); return q.length === 2 ? q[0] + v + '/' + q[1] : num(ak) + v; })();
    const pk = ak / Math.PI; if (u === 1 && !near(ak) && near(pk * 12)) return argT({ k: A.k / Math.PI, c: A.c }, 'π' + v, u);
    if (!A.k) return ang(A.c, u);
    if (Math.abs(A.c) < EPS) return (A.k < 0 ? '−' : '') + kt;
    return A.k < 0 ? `${ang(A.c, u)} − ${kt}` : `${kt} ${A.c < 0 ? '−' : '+'} ${ang(Math.abs(A.c), u)}`;
  }
  // the problem as typed, tidied
  function show(n, v, u, top) {
    if (n.n != null) return n.pi ? 'π' : num(n.n);
    if (n.v) return n.v;
    if (n.f) return `${n.f}(${argT(lin(n.a), v, u)})`;
    if (n.o === 'r') return '√' + (n.a.n != null && !n.a.pi ? num(n.a.n) : `(${show(n.a, v, u, 1)})`);
    if (n.o === '^') return n.a.f && n.b.n > 0 ? `${n.a.f}${SUP(n.b.n)}(${argT(lin(n.a.a), v, u)})` : (n.a.o ? `(${show(n.a, v, u, 1)})` : show(n.a, v, u)) + SUP(n.b.n);
    const br = m => m.o === '+' || m.o === '-' ? `(${show(m, v, u, 1)})` : show(m, v, u);
    if (n.o === '*') { if (n.a.n === -1 && !n.a.pi) return '−' + br(n.b); const l = br(n.a), r = br(n.b); return /[\d.]$/.test(l) && /^[\d.]/.test(r) ? `${l} × ${r}` : /[\w)]$/.test(l) && /^[a-z]{3}/.test(r) && !/^\d+$/.test(l) || /√\d+$/.test(l) ? `${l} ${r}` : l + r; }
    if (n.o === '/') { const d = n.b.o === '*' || n.b.o === '/' ? `(${show(n.b, v, u, 1)})` : br(n.b); return n.a.n != null && n.b.n != null ? `${show(n.a, v, u)}/${d}` : `${br(n.a)} ÷ ${d}`; }
    const r = show(n.b, v, u, 1); return `${show(n.a, v, u, 1)} ${n.o === '-' ? '−' : r[0] === '−' ? '−' : '+'} ${n.o === '-' && (n.b.o === '+' || n.b.o === '-' || r[0] === '−') ? `(${r})` : n.o === '+' && r[0] === '−' ? r.slice(1) : r}`;
  }

  // ---------- polynomials in the six functions of one angle ----------
  const ORD = ['sin', 'cos', 'tan', 'sec', 'csc', 'cot'], Z = '0,0,0,0,0,0';
  const add = (A, B, k = 1) => { const O = { ...A }; for (const i in B) { const v = (O[i] || 0) + k * B[i]; if (Math.abs(v) < 1e-10) delete O[i]; else O[i] = v; } return O; };
  const mul = (A, B) => { let O = {}; for (const i in A) for (const j in B) { const e = i.split(',').map((q, x) => +q + +j.split(',')[x]); if (Math.max(...e) > 12) throw 0; O = add(O, { [e.join()]: A[i] * B[j] }); } return O; };
  const con = c => Math.abs(c) < 1e-12 ? {} : { [Z]: c };
  const one = (f, p = 1) => ({ [ORD.map(g => g === f ? p : 0).join()]: 1 });
  const isC = P => Object.keys(P).every(k => k === Z);
  const powr = (P, n) => { let O = con(1); while (n--) O = mul(O, P); return O; };
  const terms = P => Object.keys(P).map(k => ({ e: k.split(',').map(Number), c: P[k] }));
  const atoms = P => ORD.filter((f, i) => terms(P).some(t => t.e[i]));
  function pt(P, a) {
    const L = terms(P).sort((p, q) => { const d = q.e.reduce((x, y) => x + y) - p.e.reduce((x, y) => x + y); if (d) return d; for (let i = 0; i < 6; i++) if (p.e[i] !== q.e[i]) return q.e[i] - p.e[i]; return 0; });
    if (!L.length) return '0';
    return L.map((t, i) => { const m = t.e.map((p, j) => p ? ORD[j] + (p > 1 ? SUP(p) : '') + `(${a})` : '').filter(Boolean).join(' '), c = Math.abs(t.c), s = m ? (Math.abs(c - 1) < 1e-10 ? '' : num(c) + (/\/|√|\./.test(num(c)) ? ' ' : '')) + m : num(c); return (i ? (t.c < 0 ? ' − ' : ' + ') : t.c < 0 ? '−' : '') + s; }).join('');
  }
  // replace f² (even powers of f) by the polynomial Q
  function even(P, f, Q) { const i = ORD.indexOf(f); let O = {}; for (const t of terms(P)) { const e = t.e.slice(), h = e[i] / 2; e[i] = 0; O = add(O, mul({ [e.join()]: t.c }, powr(Q, h))); } return O; }
  const allEven = (P, f) => { const i = ORD.indexOf(f); return terms(P).every(t => t.e[i] % 2 === 0); };

  // f(kθ + c) with the angle folded to 90° steps: sin(90° − θ) = cos θ, cos(−θ) = cos θ
  function fold(f, A, u) {
    const q = u === 1 ? Math.PI / 2 : 90, m = A.c / q; let s = 1, k = A.k, c = A.c, n = 0;
    if (near(m)) { n = ((Math.round(m) % 4) + 4) % 4; c = 0; }
    if (k < 0) { k = -k; c = -c; if (/sin|tan|cot|csc/.test(f)) s = -1; if (n) { n = (4 - n) % 4; } } // f(−w) with w = kθ − c
    const co = { sin: 'cos', cos: 'sin', tan: 'cot', cot: 'tan', sec: 'csc', csc: 'sec' };
    for (; n > 0; n--) { if (/cos|tan|cot|sec/.test(f)) s = -s; f = co[f]; }
    return { f, s, k, c };
  }

  // {num, den} of an expression; every function goes through put(f, A)
  function rat(n, put) {
    if (n.n != null) return [con(n.n), con(1)];
    if (n.v) throw 0;
    if (n.f) return [put(n.f, lin(n.a)), con(1)];
    if (n.o === 'r') { const [a, b] = rat(n.a, put); if (!isC(a) || !isC(b)) throw 0; const v = (a[Z] || 0) / b[Z]; if (v < 0) throw 0; return [con(Math.sqrt(v)), con(1)]; }
    const [a, b] = rat(n.a, put);
    if (n.o === '^') { const p = n.b.n; if (!Number.isInteger(p) || Math.abs(p) > 6) throw 0; return p < 0 ? [powr(b, -p), powr(a, -p)] : [powr(a, p), powr(b, p)]; }
    const [c, d] = rat(n.b, put);
    if (n.o === '*') return [mul(a, c), mul(b, d)];
    if (n.o === '/') { if (isC(c) && !(c[Z])) throw 0; return isC(c) && isC(d) ? [mul(a, con(d[Z] / c[Z])), b] : [mul(a, d), mul(b, c)]; }
    const k = n.o === '-' ? -1 : 1;
    if (isC(b) && isC(d)) return [add(mul(a, con(1 / b[Z])), mul(c, con(1 / d[Z])), k), con(1)];
    return [add(mul(a, d), mul(c, b), k), mul(b, d)];
  }

  // ---------- f(angle) = value → families {a, p}: angle = a + p·n ----------
  const pick = (f, v, u) => {
    const F = u === 1 ? 2 * Math.PI : 360, H = F / 2, z = x => ((x % F) + F) % F;
    if (f === 'csc' || f === 'sec') { if (Math.abs(v) < 1 - EPS) return null; return pick(f === 'csc' ? 'sin' : 'cos', 1 / v, u); }
    if (f === 'cot') return Math.abs(v) < EPS ? [{ a: H / 2, p: H }] : pick('tan', 1 / v, u);
    if (f === 'tan') { const a = Math.atan(v) / u; return [{ a: ((a % H) + H) % H, p: H }]; }
    if (Math.abs(v) > 1 + EPS) return null; v = Math.max(-1, Math.min(1, v));
    if (f === 'sin') { if (Math.abs(v) < EPS) return [{ a: 0, p: H }]; const a = Math.asin(v) / u; return Math.abs(Math.abs(v) - 1) < EPS ? [{ a: z(a), p: F }] : [{ a: z(a), p: F }, { a: z(H - a), p: F }].sort((x, y) => x.a - y.a); }
    if (Math.abs(v) < EPS) return [{ a: H / 2, p: H }]; const a = Math.acos(v) / u;
    return Math.abs(Math.abs(v) - 1) < EPS ? [{ a: z(a), p: F }] : [{ a, p: F }, { a: F - a, p: F }];
  };
  const fam = (w, u) => ang(w.p, u) === '1' ? (Math.abs(w.a) < 1e-7 ? '' : ang(w.a, u) + ' + ') + 'n' : (Math.abs(w.a) < 1e-7 ? '' : ang(w.a, u) + ' + ') + (u === 1 ? ang(w.p, u) : ang(w.p, u)) + (u === 1 && /\//.test(ang(w.p, u)) ? ' ' : '') + 'n';

  // real roots of a0 + a1 f + a2 f² …
  function roots(c) {
    const f = x => c.reduceRight((s, q) => s * x + q, 0), d = c.length - 1;
    if (d === 1) return [-c[0] / c[1]];
    if (d === 2) { const D = c[1] * c[1] - 4 * c[2] * c[0]; if (D < -1e-10) return []; const s = Math.sqrt(Math.max(0, D)); return [...new Set([(-c[1] + s) / (2 * c[2]), (-c[1] - s) / (2 * c[2])])].filter((x, i, L) => !i || Math.abs(x - L[0]) > 1e-9); }
    // real roots lie between the turning points
    const dc = c.slice(1).map((q, i) => q * (i + 1)), M = 1 + Math.max(...c.slice(0, -1).map(q => Math.abs(q / c[d]))), P = [-M, ...roots(dc).sort((a, b) => a - b), M], out = [];
    for (let i = 0; i + 1 < P.length; i++) { let a = P[i], b = P[i + 1]; if (Math.abs(f(a)) < 1e-9) { out.push(a); continue; } if (f(a) * f(b) < 0) { for (let k = 0; k < 90; k++) { const m = (a + b) / 2; f(a) * f(m) <= 0 ? b = m : a = m; } out.push((a + b) / 2); } }
    return out.map(x => { for (let q = 1; q <= 12; q++) if (Math.abs(x * q - Math.round(x * q)) < 1e-7 && Math.abs(f(Math.round(x * q) / q)) < 1e-9) return Math.round(x * q) / q; return x; }).filter((x, i, L) => !L.slice(0, i).some(y => Math.abs(x - y) < 1e-7));
  }

  const OR = () => T(' أو ', ' or ', ' ou ', ' o ', ' ou ');
  // steps for a polynomial equation in the one function f; returns the values of f
  function polyEq(P, f, a, steps) {
    const i = ORD.indexOf(f), c = []; terms(P).forEach(t => { c[t.e[i]] = t.c; }); for (let j = 0; j < c.length; j++) c[j] = c[j] || 0;
    const X = `${f}(${a})`, r = roots(c).sort((p, q) => q - p), d = c.length - 1;
    if (d === 1) { const m1 = `${X} = ${num(r[0])}`; if ((Math.abs(c[0]) > 1e-12 || c[1] !== 1) && !steps.some(x => x.m === m1)) steps.push(st('∴', m1)); return r; }
    if (!r.length) { steps.push(st(T('المميز سالب: لا توجد جذور حقيقية', 'The discriminant is negative: no real roots', 'Discriminant négatif : pas de racine réelle', 'Discriminante negativo: sin raíces reales', 'Discriminante negativo: sem raízes reais'), '')); return r; }
    if (c.slice(1, -1).every(q => !q) && d === 2) { steps.push(st('∴', `${f}²(${a}) = ${num(-c[0] / c[2])}`)); steps.push(st(T('بأخذ الجذر التربيعي للطرفين', 'Take the square root of both sides', 'On prend la racine carrée', 'Sacamos la raíz cuadrada', 'Extraímos a raiz quadrada'), `${X} = ±${num(Math.abs(r[0]))}`)); return r; }
    const good = r.length === d && r.every(x => /^−?\d+(\/\d+)?$/.test(num(x))) || d === 2 && r.length === 1;
    if (good) {
      const L = d === 2 && r.length === 1 ? [r[0], r[0]] : r; let left = c[d];
      const F = L.map(x => { const q = +(num(x).split('/')[1] || 1); left /= q; const n = Math.round(x * q); return { q, n, t: n ? `(${q === 1 ? '' : q}${X} ${n > 0 ? '−' : '+'} ${Math.abs(n)})` : `${q === 1 ? '' : q}${X}` }; });
      const k = Math.abs(left - 1) < 1e-9 ? '' : Math.abs(left + 1) < 1e-9 ? '−' : num(left);
      steps.push(st(T('بالتحليل', 'Factorise', 'On factorise', 'Factorizamos', 'Fatorizamos'), `${k}${L.length === 2 && r.length === 1 ? F[0].t + (F[0].n ? '²' : ' × ' + F[0].t) : F.map(z => z.t).join('')} = 0`));
    } else if (d === 2) steps.push(st(T('بالقانون العام: (−b ± √(b² − 4ac)) ÷ 2a', 'Quadratic formula: (−b ± √(b² − 4ac)) ÷ 2a', 'Formule : (−b ± √(b² − 4ac)) ÷ 2a', 'Fórmula: (−b ± √(b² − 4ac)) ÷ 2a', 'Fórmula resolvente: (−b ± √(b² − 4ac)) ÷ 2a'), `a = ${num(c[2])} ,  b = ${num(c[1])} ,  c = ${num(c[0])}`));
    else steps.push(st(T(`نحل المعادلة من الدرجة ${d} في ${f}`, `Solve the degree ${d} equation in ${f}`, `On résout l’équation de degré ${d} en ${f}`, `Resolvemos la ecuación de grado ${d} en ${f}`, `Resolvemos a equação de grau ${d} em ${f}`), ''));
    steps.push(st('∴', r.map(x => `${X} ${exact(x) ? '=' : '≈'} ${num(x)}`).join(OR())));
    return r;
  }

  const ID = (l, r, a) => `${l.replace(/#/g, `(${a})`)} = ${r.replace(/#/g, `(${a})`)}`;
  const USE = () => T('من المتطابقات المثلثية', 'Trigonometric identity', 'Identité trigonométrique', 'Identidad trigonométrica', 'Identidade trigonométrica');
  const SQ = [['sec', 'tan', { [Z]: 1 }, 1, 'sec²# = 1 + tan²#'], ['csc', 'cot', { [Z]: 1 }, 1, 'csc²# = 1 + cot²#'], ['tan', 'sec', { [Z]: -1 }, 1, 'tan²# = sec²# − 1'], ['cot', 'csc', { [Z]: -1 }, 1, 'cot²# = csc²# − 1'], ['cos', 'sin', { [Z]: 1 }, -1, 'cos²# = 1 − sin²#'], ['sin', 'cos', { [Z]: 1 }, -1, 'sin²# = 1 − cos²#']];
  function bySquare(P) {
    const A = atoms(P); if (A.length !== 2) return null;
    for (const [f, g, c, k, t] of SQ) if (A.includes(f) && A.includes(g) && allEven(P, f)) return { P: even(P, f, add(c, one(g, 2), k)), id: t };
    return null;
  }
  const idT = (t, a) => t.replace(/#/g, `(${a})`);
  // everything in sin and cos, multiplied out
  function toSC(P) {
    const W = { tan: [1, -1], sec: [0, -1], csc: [-1, 0], cot: [-1, 1] }; let L = terms(P).map(t => { let s = t.e[0], c = t.e[1]; ['tan', 'sec', 'csc', 'cot'].forEach((f, i) => { s += W[f][0] * t.e[i + 2]; c += W[f][1] * t.e[i + 2]; }); return { s, c, k: t.c }; });
    const ms = Math.min(0, ...L.map(t => t.s)), mc = Math.min(0, ...L.map(t => t.c)); let O = {};
    L.forEach(t => { O = add(O, { [[t.s - ms, t.c - mc, 0, 0, 0, 0].join()]: t.k }); }); return O;
  }

  // the leading term positive, no common whole factor
  function tidy(L) {
    const t = terms(L); if (!t.length || isC(L)) return L; let q = t.every(z => near(z.c)) ? t.reduce((x, z) => gcd(x, z.c), t[0].c) : 1; const top = t.slice().sort((x, y) => y.e.reduce((i, j) => i + j) - x.e.reduce((i, j) => i + j))[0]; if (top.c < 0) q = -q;
    const O = {}; for (const i in L) O[i] = L[i] / q; return O;
  }
  // P = 0 → list of families for the angle; throws when no school method fits
  function solveP(P, a, u, steps, deep = 0) {
    if (deep > 6) throw 0;
    if (!Object.keys(P).length) return 'all';
    if (isC(P)) { steps.push(st(T('ناتج غير ممكن', 'Impossible', 'Impossible', 'Imposible', 'Impossível'), `${num(P[Z])} ≠ 0`)); return []; }
    const A = atoms(P), give = (f, vs) => {
      let out = []; vs.forEach(v => { const F = pick(f, v, u); if (!F) { steps.push(st(T(`مرفوض لأن ${/s[ie]n|cos/.test(f) ? `−1 ≤ ${f} ≤ 1` : `|${f}| ≥ 1`}`, `Rejected: ${/s[ie]n|cos/.test(f) ? `−1 ≤ ${f} ≤ 1` : `|${f}| ≥ 1`}`, `Rejeté : ${/s[ie]n|cos/.test(f) ? `−1 ≤ ${f} ≤ 1` : `|${f}| ≥ 1`}`, `Rechazado: ${/s[ie]n|cos/.test(f) ? `−1 ≤ ${f} ≤ 1` : `|${f}| ≥ 1`}`, `Rejeitado: ${/s[ie]n|cos/.test(f) ? `−1 ≤ ${f} ≤ 1` : `|${f}| ≥ 1`}`), `${f}(${a}) = ${num(v)}`)); return; } out.push(...F); steps.push(st(T('ومنها', 'So', 'Donc', 'Luego', 'Logo'), `${f}(${a}) ${exact(v) ? '=' : '≈'} ${num(v)}  ⟹  ${F.map(w => `${a} = ${fam(w, u)}`).join(OR())}`)); }); return out;
    };
    if (A.length === 1) return polyOrFactor(P, A[0], a, steps, give);
    // a common factor
    const L = terms(P), m = ORD.map((f, i) => Math.min(...L.map(t => t.e[i])));
    if (m.some(x => x)) {
      const Q = {}; L.forEach(t => { Q[t.e.map((x, i) => x - m[i]).join()] = t.c; }); const M = { [m.join()]: 1 };
      steps.push(st(T('بأخذ العامل المشترك', 'Take out the common factor', 'On met en facteur', 'Sacamos factor común', 'Pomos em evidência'), `${pt(M, a)} (${pt(Q, a)}) = 0`));
      let out = []; ORD.forEach((f, i) => { if (m[i]) out.push(...give(f, /sec|csc/.test(f) ? [] : [0])); });
      const r = solveP(Q, a, u, steps, deep + 1); return r === 'all' ? r : out.concat(r);
    }
    const lin1 = L.every(t => t.e.reduce((x, y) => x + y) <= 1);
    if (A.length === 2 && A.includes('sin') && A.includes('cos')) {
      const D = L.map(t => t.e[0] + t.e[1]), d = Math.max(...D);
      if (D.every(x => x === d) || !lin1 && D.every(x => (d - x) % 2 === 0) && !bySquare(P)) {
        let H = {}; L.forEach((t, i) => { H = add(H, mul({ [t.e.join()]: t.c }, powr(add(one('sin', 2), one('cos', 2)), (d - D[i]) / 2))); });
        if (!terms(H).some(t => t.e[0] === d)) { const s = solveCommon(H); if (s) return s; }
        const Q = {}; terms(H).forEach(t => { Q[[0, 0, t.e[0], 0, 0, 0].join()] = t.c; });
        if (D.some(x => x !== d)) steps.push(st('∵ sin² + cos² = 1', `${pt(H, a)} = 0`));
        steps.push(st(T(`بالقسمة على cos${d > 1 ? SUP(d) : ''}(${a}) ≠ 0`, `Divide by cos${d > 1 ? SUP(d) : ''}(${a}) ≠ 0`, `On divise par cos${d > 1 ? SUP(d) : ''}(${a}) ≠ 0`, `Dividimos entre cos${d > 1 ? SUP(d) : ''}(${a}) ≠ 0`, `Dividimos por cos${d > 1 ? SUP(d) : ''}(${a}) ≠ 0`), `${pt(Q, a)} = 0`));
        return solveP(Q, a, u, steps, deep + 1);
      }
      if (lin1) {
        const k = one('sin'), A1 = P[Object.keys(k)[0]] || 0, B1 = P[Object.keys(one('cos'))[0]] || 0, C1 = -(P[Z] || 0), Rr = Math.hypot(A1, B1), al = Math.atan2(B1, A1) / u, v = C1 / Rr;
        steps.push(st(T('نضع a sin + b cos على الصورة R sin(زاوية + α)', 'Write a sin + b cos as R sin(angle + α)', 'On écrit a sin + b cos = R sin(angle + α)', 'Escribimos a sin + b cos = R sin(ángulo + α)', 'Escrevemos a sin + b cos = R sin(ângulo + α)'), `R = √(${num(A1 * A1)} + ${num(B1 * B1)}) = ${num(Rr)} ,  α = ${ang(al, u)}`));
        steps.push(st('∴', `sin(${a} ${al < 0 ? '−' : '+'} ${ang(Math.abs(al), u)}) ${exact(v) ? '=' : '≈'} ${num(v)}`));
        const F = pick('sin', v, u); if (!F) { steps.push(st(T('لا يوجد حل لأن −1 ≤ sin ≤ 1', 'No solution, because −1 ≤ sin ≤ 1', 'Pas de solution, car −1 ≤ sin ≤ 1', 'Sin solución, porque −1 ≤ sin ≤ 1', 'Sem solução, porque −1 ≤ sin ≤ 1'), '')); return []; }
        const G = F.map(w => ({ a: (((w.a - al) % w.p) + w.p) % w.p, p: w.p })); steps.push(st(T('ومنها', 'So', 'Donc', 'Luego', 'Logo'), G.map(w => `${a} = ${fam(w, u)}`).join(OR()))); return G;
      }
    }
    const s = bySquare(P);
    if (s) { s.P = tidy(s.P); steps.push(st(USE(), idT(s.id, a))); steps.push(st(T('بالتعويض والتبسيط', 'Substitute and simplify', 'On remplace et on simplifie', 'Sustituimos y simplificamos', 'Substituímos e simplificamos'), `${pt(s.P, a)} = 0`)); return solveP(s.P, a, u, steps, deep + 1); }
    if (A.length === 2) for (const [f, g] of [['cot', 'tan'], ['csc', 'sin'], ['sec', 'cos']]) if (A.includes(f) && A.includes(g)) {
      const i = ORD.indexOf(f), j = ORD.indexOf(g), h = Math.max(...L.map(t => t.e[i])); let Q = {}; L.forEach(t => { const e = t.e.slice(); e[j] += h - e[i]; e[i] = 0; Q = add(Q, { [e.join()]: t.c }); });
      steps.push(st(`∵ ${f}(${a}) = 1 ÷ ${g}(${a})`, `${pt(Q, a)} = 0`)); return solveP(Q, a, u, steps, deep + 1);
    }
    if (A.some(f => !/sin|cos/.test(f))) { const Q = toSC(P); steps.push(st(T('نكتب الدوال بدلالة sin و cos ونتخلص من المقامات', 'Write everything in sin and cos and clear the denominators', 'On écrit tout avec sin et cos et on supprime les dénominateurs', 'Escribimos todo con sin y cos y quitamos los denominadores', 'Escrevemos tudo com sin e cos e eliminamos os denominadores'), `${pt(Q, a)} = 0`)); return solveP(Q, a, u, steps, deep + 1); }
    throw 0;
    function solveCommon() { return null; }
  }
  function polyOrFactor(P, f, a, steps, give) { return give(f, polyEq(P, f, a, steps)); }

  const spec = F => { const o = []; F.forEach(w => { if (!o.some(z => Math.abs(z.p - w.p) < 1e-7 && Math.abs(((z.a - w.a) % w.p + 1.5 * w.p) % w.p - w.p / 2) < 1e-6)) o.push(w); }); return o; };
  // the same set with fewer lines: 60° + 360°n and 240° + 360°n → 60° + 180°n
  function merge(F) {
    F = spec(F); for (const q of [6, 5, 4, 3, 2]) for (const w of F) { const p = w.p / q, L = F.filter(z => Math.abs(z.p - w.p) < 1e-7 && Math.abs((((z.a - w.a) % p) + 1.5 * p) % p - p / 2) < 1e-6); if (L.length === q) return merge(F.filter(z => !L.includes(z)).concat({ a: ((w.a % p) + p) % p, p })); }
    F = F.filter(w => !F.some(z => z !== w && w.p > z.p + 1e-7 && near(w.p / z.p) && Math.abs((((w.a - z.a) % z.p) + 1.5 * z.p) % z.p - z.p / 2) < 1e-6));
    return F.sort((x, y) => x.a - y.a);
  }

  // roots of g in [lo, hi], by sign changes and touching points
  function scan(g, lo, hi) {
    const N = 7200, h = (hi - lo) / N, out = [], put = x => { if (!out.some(y => Math.abs(x - y) < h / 20)) out.push(x); }, ok = x => Math.abs(g(x)) < 1e-6;
    const G = []; for (let i = -1; i <= N + 1; i++) G.push(g(lo + i * h));
    for (let i = 1; i <= N + 1; i++) {
      const x = lo + (i - 1) * h, p = G[i - 1], c = G[i], n = G[i + 1];
      if (Math.abs(c) < 1e-10) { put(x); continue; }
      if (i <= N && isFinite(c) && isFinite(n) && Math.abs(n) >= 1e-10 && c * n < 0) { let a = x, b = x + h; for (let k = 0; k < 70; k++) { const m = (a + b) / 2; g(a) * g(m) <= 0 ? b = m : a = m; } const r = (a + b) / 2; if (ok(r)) put(r); }
      else if (Math.abs(c) <= Math.abs(p) && Math.abs(c) <= Math.abs(n) && Math.abs(c) < .01) { let a = x - h, b = x + h; for (let k = 0; k < 80; k++) { const m1 = a + (b - a) / 3, m2 = b - (b - a) / 3; Math.abs(g(m1)) < Math.abs(g(m2)) ? b = m2 : a = m1; } const r = (a + b) / 2; if (Math.abs(g(r)) < 1e-9 && r >= lo - 1e-9 && r <= hi + 1e-9) put(r); }
    }
    return out.sort((a, b) => a - b);
  }

  const RNG = r => `${r.lo.s ? '[' : ']'}${ang(r.lo.v, r.u)} , ${ang(r.hi.v, r.u)}${r.hi.s ? ']' : '['}`;
  // an equation between trigonometric expressions of one letter. rg: {lo:{v,s}, hi:{v,s}} in the unit of the problem
  const hasV = n => { let r = false; walk(n, m => { if (m.v) r = true; }); return r; };
  function trigEq(s, rg, forceRad) {
    const m = s.split('='); if (m.length !== 2) return null;
    const l = parse(m[0]), r = parse(m[1]), F = { o: '-', a: l, b: r }, vs = new Set(); let pi = !!forceRad, out = false;
    walk(F, n => { if (n.v) vs.add(n.v); if (n.pi) pi = true; }); if (vs.size !== 1) return null;
    (function chk(n) { if (n.v) out = true; if (!n.f) ['a', 'b'].forEach(k => n[k] && typeof n[k] === 'object' && chk(n[k])); })(F); if (out) return null; // x + sin x
    const v = [...vs][0], u = pi ? 1 : R, full = pi ? 2 * Math.PI : 360, eq = `${show(l, v, u, 1)} = ${show(r, v, u, 1)}`;
    const args = []; walk(F, n => { if (n.f) { const A = lin(n.a); if (A.k) args.push(A); } }); if (!args.length) return null;
    const g = x => ev(l, x, u) - ev(r, x, u);
    const steps = [st(T('المعادلة', 'The equation', 'L’équation', 'La ecuación', 'A equação'), eq)];
    let fams = null, all = false;
    const S0 = steps.length;
    const one1 = n => { let k = 1; while (n.o === '*' && n.a.n === -1) { k = -k; n = n.b; } return n.f && lin(n.a).k ? { f: n.f, A: lin(n.a), k } : null; };
    try { fams = same(one1(l), one1(r)) || factors() || general(); } catch (e) { steps.length = S0; fams = null; }
    if (fams === 'all') { let ok = true, c = 0; for (let i = 0; i < 40; i++) { const y = g(full * (i + .37) / 41); if (isFinite(y)) { c++; if (Math.abs(y) > 1e-8) ok = false; } } if (!ok || !c) return null; all = true; }
    if (all) { steps.push(st(T('الطرفان متساويان لكل قيم الزاوية المعرّفة: متطابقة', 'Both sides are equal for every allowed angle: an identity', 'Les deux membres sont égaux pour tout angle permis : une identité', 'Los dos miembros son iguales para todo ángulo permitido: una identidad', 'Os dois membros são iguais para todo o ângulo permitido: uma identidade'), '')); return { kind: 'equation', steps, answer: T('متطابقة صحيحة لكل القيم المعرّفة', 'True for every allowed value', 'Vraie pour toute valeur permise', 'Cierta para todo valor permitido', 'Verdadeira para todo o valor permitido') }; }
    // where the equation has no meaning: zeros of the denominators, cos under tan and sec, sin under cot and csc
    const BAD = []; walk(F, n => { if (n.o === '/' && hasV(n.b)) BAD.push([n.b, `${show(n.b, v, u, 1)}`]); if (n.f && /tan|sec|cot|csc/.test(n.f) && lin(n.a).k) { const f = /tan|sec/.test(n.f) ? 'cos' : 'sin'; BAD.push([{ f, a: n.a }, `${f}(${argT(lin(n.a), v, u)})`]); } });
    const lo = rg ? rg.lo.v : 0, hi = rg ? rg.hi.v : full, inR = x => (rg && rg.lo.s || !rg ? x >= lo - 1e-7 : x > lo + 1e-7) && (rg && rg.hi.s ? x <= hi + 1e-7 : x < hi - 1e-7);
    if (!(hi > lo) || hi - lo > 20 * full) return null;
    const list = scan(g, lo, hi).filter(inR);
    let cut = false; const F0 = (fams || []).map(w => ({ a: w.a, p: w.p }));
    if (fams) { // every family must satisfy the equation, and together they must give every root found by the scan
      const val = x => { const y = Math.abs(g(x)); return isFinite(y) && y < 1e-6 * (1 + Math.abs(ev(l, x, u))); };
      fams = fams.filter(w => { let ok = 0, n = 0; for (let j = 0; j < 12; j++) { n++; if (val(w.a + w.p * j)) ok++; } if (ok && ok < n) cut = true; return ok; });
      const L = []; fams.forEach(w => { for (let j = Math.ceil((lo - w.a) / w.p - 1e-9); w.a + w.p * j <= hi + 1e-7; j++) { const x = w.a + w.p * j; if (inR(x) && val(x) && !L.some(y => Math.abs(x - y) < 1e-5 * full / 360)) L.push(x); } });
      const near1 = (x, A) => A.some(y => Math.abs(x - y) < 1e-3 * full / 360);
      if (!list.every(x => near1(x, L)) || !L.every(x => near1(x, list))) { fams = null; steps.length = S0; } else { L.sort((a, b) => a - b); list.length = 0; list.push(...L); }
    }
    if (!fams) { if (list.length > 40) return null; if (list.length) steps.push(st(T('نبحث عدديًا عن كل الحلول في الفترة ونختبر كل قيمة في المعادلة الأصلية', 'We look for every solution in the interval numerically and test each value in the original equation', 'Recherche numérique de toutes les solutions, chacune testée dans l’équation de départ', 'Buscamos numéricamente todas las soluciones y probamos cada una en la ecuación original', 'Procuramos numericamente todas as soluções e testamos cada uma na equação original'), '')); }
    else fams = merge(fams);
    const holes = []; if (BAD.length) { const e = full * 2e-5; [...new Map(BAD.map(z => [z[1], z])).values()].forEach(([n, t]) => scan(x => ev(n, x, u), lo, hi).filter(inR).forEach(x => { const a = g(x - e), b = g(x + e), y = isFinite(a) ? a : b; if (isFinite(g(x)) || holes.some(h => Math.abs(h.x - x) < full * 1e-6) || holes.length > 40) return; if (fams && F0.some(w => { const q = (x - w.a) / w.p; return Math.abs(q - Math.round(q)) * w.p < full * 1e-6; }) || isFinite(y) && (Math.abs(a) < .02 && Math.abs(b) < .02 || !isFinite(a) && Math.abs(b) < .02 || !isFinite(b) && Math.abs(a) < .02)) holes.push({ x, t }); })); holes.sort((a, b) => a.x - b.x); }
    const reject = () => { if (holes.length && holes.length <= 24) { const by = new Map(); holes.forEach(h => by.set(h.t, (by.get(h.t) || []).concat(ang(h.x, u)))); steps.push(st(T('قيم مرفوضة: المعادلة الأصلية غير معرّفة عندها (المقام = 0)', 'Rejected values: the original equation is not defined there (zero denominator)', 'Valeurs rejetées : l’équation de départ n’y est pas définie (dénominateur nul)', 'Valores rechazados: la ecuación original no está definida ahí (denominador cero)', 'Valores rejeitados: a equação original não está definida aí (denominador zero)'), [...by].map(([t, L]) => `${v} = ${L.join(' , ')}  ⟸  ${t} = 0`).join('\n'))); } };
    if (!list.length && !(fams && fams.length)) { reject(); const no = T('لا يوجد حل', 'No solution', 'Pas de solution', 'No hay solución', 'Sem solução'); steps.push(st('∴', no)); return { kind: 'equation', steps, answer: no }; }
    const gen = fams && fams.length && !cut ? fams.map(w => `${v} = ${fam(w, u)}`).join(' ,  ') : '';
    if (gen) steps.push(st(T('الحل العام (n عدد صحيح)', 'General solution (n is an integer)', 'Solution générale (n entier)', 'Solución general (n entero)', 'Solução geral (n inteiro)'), gen));
    const rt = RNG({ ...(rg || { lo: { v: 0, s: 1 }, hi: { v: full, s: 0 } }), u }), lt = list.map(x => ang(x, u)).join(' , ');
    if (list.length <= 40) steps.push(st(T('الحلول في الفترة ', 'Solutions in ', 'Solutions dans ', 'Soluciones en ', 'Soluções em ') + rt, list.length ? `${v} = ${lt}` : '∅'));
    reject();
    if (list.length) steps.push(st(T('التحقق بالتعويض في المعادلة الأصلية', 'Check in the original equation', 'Vérification dans l’équation de départ', 'Comprobación en la ecuación original', 'Verificação na equação original'), (list.length > 12 ? list.slice(0, 12) : list).map(x0 => `${v} = ${ang(x0, u)} :  ${mi(+ev(l, x0, u).toFixed(3) || 0)} = ${mi(+ev(r, x0, u).toFixed(3) || 0)}  ✓`).join('\n')));
    if (list.some(x => !(Math.abs(g(x)) < 1e-5 * (1 + Math.abs(ev(l, x, u)))))) return null; // never an answer that fails in the original equation
    const none = T('لا يوجد حل في الفترة المعطاة', 'No solution in the given interval', 'Pas de solution dans l’intervalle', 'Sin solución en el intervalo', 'Sem solução no intervalo');
    return { kind: 'equation', steps, answer: rg ? (list.length ? `${v} = ${lt}` : none) : gen && (list.length > 4 || !list.length) ? gen + '  (n ∈ ℤ)' : `${v} = ${lt}` };

    // f(A) = ±g(B) with different angles: sin 3θ = cos 2θ
    function same(p, q) {
      if (!p || !q) return null; const G = { sin: 0, csc: 0, cos: 1, sec: 1, tan: 2, cot: 3 }, rec = { csc: 'sin', sec: 'cos' };
      if (/csc|sec/.test(p.f) !== /csc|sec/.test(q.f)) return null; const f = rec[p.f] || p.f, h = rec[q.f] || q.f; let A = p.A, B = q.A; const sg = p.k * q.k, H = full / 2, Q = full / 4;
      if (Math.abs(A.k - B.k) < EPS && Math.abs(A.c - B.c) < EPS) return null; if (G[f] > 1 !== G[h] > 1) return null;
      const say = (t, m) => steps.push(st(t, m)); let O = [];
      const solveA = (C, D, P) => { const k = C.k - D.k; if (Math.abs(k) < EPS) { if (Math.abs(((D.c - C.c) / P) - Math.round((D.c - C.c) / P)) < 1e-9) throw 0; return; } const p1 = Math.abs(P / k), a1 = (D.c - C.c) / k; O.push({ a: ((a1 % p1) + p1) % p1, p: p1 }); };
      if (f !== h) { const N = { k: -B.k, c: Q - B.c }; say(`∵ ${h}(${argT(B, v, u)}) = ${f}(${ang(Q, u)} − (${argT(B, v, u)}))`, `${f}(${argT(A, v, u)}) = ${sg < 0 ? '−' : ''}${f}(${argT(N, v, u)})`); B = N; }
      if (sg < 0) { B = f === 'cos' ? { k: -B.k, c: H - B.c } : { k: -B.k, c: -B.c }; say(T('ندخل الإشارة السالبة في الزاوية', 'Move the minus sign into the angle', 'On fait entrer le signe moins dans l’angle', 'Pasamos el signo menos al ángulo', 'Passamos o sinal menos para o ângulo'), `${f}(${argT(A, v, u)}) = ${f}(${argT(B, v, u)})`); }
      const a = argT(A, v, u), b = argT(B, v, u), F1 = ang(full, u) + 'n';
      if (G[f] > 1) { say('∴', `${a} = ${b} + ${ang(H, u)}n`); solveA(A, B, H); }
      else { const D = f === 'sin' ? { k: -B.k, c: H - B.c } : { k: -B.k, c: -B.c }; say('∴', `${a} = ${b} + ${F1}${OR()}${a} = ${argT(D, v, u)} + ${F1}`); solveA(A, B, full); solveA(A, D, full); }
      if (!O.length) throw 0; return O;
    }
    // (2 sin x − 1)(cos x + 1) = 0
    function factors() {
      const z = r.n === 0 ? l : l.n === 0 ? r : null; if (!z || z.o !== '*') return null;
      const L = []; (function f(n) { if (n.o === '*') { f(n.a); f(n.b); } else if (n.f || n.o === '^' || n.par || n.o) L.push(n); else if (n.n == null || !n.n) throw 0; })(z); if (L.length < 2) return null;
      steps.push(st(T('حاصل ضرب = 0 ، إذن أحد العوامل = 0', 'A product is 0 when one factor is 0', 'Un produit est nul si un facteur est nul', 'Un producto es 0 si un factor es 0', 'Um produto é 0 se um fator é 0'), L.map(n => `${show(n, v, u, 1)} = 0`).join(OR())));
      let O = []; L.forEach(n => { const q = general({ o: '-', a: n, b: { n: 0 } }); if (q === 'all') throw 0; O = O.concat(q); }); return O;
    }
    function general(F1) {
      const E = F1 || F, A = []; walk(E, n => { if (n.f) { const q = lin(n.a); if (q.k) { const w = fold(n.f, q, u); A.push(w); if ((w.f !== n.f || w.s < 0) && !steps.some(z => z.m.startsWith(`${n.f}(${argT(q, v, u)}) =`))) steps.push(st(USE(), `${n.f}(${argT(q, v, u)}) = ${w.s < 0 ? '−' : ''}${w.f}(${argT(w, v, u)})`)); } } });
      if (!A.length) throw 0;
      const c0 = A[0].c, sameC = A.every(w => Math.abs(w.c - c0) < EPS), sameK = A.every(w => Math.abs(w.k - A[0].k) < EPS); let k = A[0].k, c = c0;
      if (!sameC || !sameK && Math.abs(c0) > EPS) throw 0;
      if (!sameK) { k = A.reduce((x, w) => gcd(x, w.k), A[0].k); if (A.some(w => !/^[123]$/.test(num(w.k / k)))) throw 0; }
      const base1 = { k, c }, a = argT(base1, v, u), used = new Set(A.filter(w => Math.abs(w.k - k) < EPS).map(w => w.f)), said = new Set();
      const say = (t) => { if (!said.has(t)) { said.add(t); steps.push(st(USE(), t)); } };
      const put = (f, q) => {
        if (!q.k) return con(ev({ f, a: { n: q.c } }, 0, u)); const w = fold(f, q, u), n = Math.round(w.k / k); let P;
        if (n === 1) P = one(w.f); else {
          const S = one('sin'), C = one('cos'), N = argT({ k: w.k, c: 0 }, v, u);
          const sn = n === 2 ? mul(mul(S, C), con(2)) : add(mul(S, con(3)), powr(S, 3), -4), cs = n === 2 ? (used.has('cos') && !used.has('sin') || !used.size ? add(mul(one('cos', 2), con(2)), con(1), -1) : used.has('sin') && !used.has('cos') ? add(con(1), one('sin', 2), -2) : add(one('cos', 2), one('sin', 2), -1)) : add(mul(powr(C, 3), con(4)), C, -3);
          if (w.f === 'sin') { say(`sin(${N}) = ${pt(sn, a)}`); P = sn; } else if (w.f === 'cos') { say(`cos(${N}) = ${pt(cs, a)}`); P = cs; } else throw 0;
        }
        return w.s < 0 ? mul(P, con(-1)) : P;
      };
      const [P, D] = rat(E, put); void D;
      const L = tidy(P);
      const now = `${pt(L, a)} = 0`, was = F1 ? '' : eq, one2 = !F1 && one1(l) && r.n != null || !F1 && Object.keys(L).length < 3 && atoms(L).length === 1 && terms(L).every(t => t.e.reduce((x, y) => x + y) < 2); if (!one2 && now.replace(/[\s()]/g, '') !== was.replace(/[\s()]/g, '') && !(F1 && Object.keys(L).length < 2)) steps.push(st(T('بالتبسيط ونقل الحدود إلى طرف واحد', 'Simplify, everything on one side', 'On simplifie, tout dans un membre', 'Simplificamos, todo en un miembro', 'Simplificamos, tudo num membro'), now));
      const W = solveP(L, a, u, steps); if (W === 'all') return W;
      const O = W.map(w => { const p1 = w.p / k, a1 = (w.a - c) / k; return { a: ((a1 % p1) + p1) % p1, p: p1 }; });
      if ((Math.abs(k - 1) > EPS || Math.abs(c) > EPS) && O.length) steps.push(st(Math.abs(c) < EPS && near(k) ? T(`بالقسمة على ${num(k)}`, `Divide by ${num(k)}`, `On divise par ${num(k)}`, `Dividimos entre ${num(k)}`, `Dividimos por ${num(k)}`) : T(`بإيجاد ${v}`, `Find ${v}`, `On trouve ${v}`, `Hallamos ${v}`, `Determinamos ${v}`), O.map(w => `${v} = ${fam(w, u)}`).join(' ,  ')));
      return O;
    }
  }

  // an expression with no equals sign: simplest form, then its factors
  function trigExpr(s) {
    const E = parse(s), vs = new Set(); let pi = false; walk(E, n => { if (n.v) vs.add(n.v); if (n.pi) pi = true; }); if (vs.size !== 1) return null;
    const v = [...vs][0], u = pi ? 1 : R; let A = null, ok = true, bad = false;
    (function chk(n) { if (n.v) bad = true; if (n.f) { const q = lin(n.a); if (q.k) { const w = fold(n.f, q, u); if (A && (Math.abs(A.k - w.k) > EPS || Math.abs(A.c - w.c) > EPS)) ok = false; A = A || w; } } else ['a', 'b'].forEach(k => n[k] && typeof n[k] === 'object' && chk(n[k])); })(E); if (bad || !A) return null;
    const t0 = show(E, v, u, 1), steps = [st(T('المقدار', 'The expression', 'L’expression', 'La expresión', 'A expressão'), t0)], g = x => ev(E, x, u), a = argT(A, v, u), pts = [];
    for (let i = 1; i < 60 && pts.length < 14; i++) { const x = (pi ? 1 : 57.3) * (.137 + i * .311) / Math.max(1, A.k), y = g(x); if (isFinite(y) && Math.abs(y) < 1e4) pts.push([x, y]); } if (pts.length < 10) return null;
    const fits = f => pts.every(([x, y]) => { const z = f(x); return isFinite(z) && Math.abs(z - y) < 1e-7 * (1 + Math.abs(y)); }), size = t => t.replace(/[\s()°]/g, '').length;
    let best = null;
    if (fits(() => pts[0][1]) && exact(pts[0][1])) best = num(pts[0][1]);
    for (const m of ok ? [1, 2] : [1]) for (const f of ORD) for (const p of [1, 2]) if (!best) {
      const B = { k: A.k * m, c: A.c * m }, F = x => Math.pow(ev({ f, a: { n: B.k * x + B.c } }, 0, u), p), k = pts[0][1] / F(pts[0][0]);
      if (Math.abs(k) > 1e-6 && /^−?\d+(\/\d)?$/.test(num(k)) && fits(x => k * F(x))) { const c = num(k), q = `${c === '1' ? '' : c === '−1' ? '−' : c + (/\//.test(c) ? ' ' : '')}${f}${p > 1 ? '²' : ''}(${argT(B, v, u)})`; if (size(q) < size(t0) || !/[-+/]/.test(q) && /[-+/]/.test(s)) best = q; }
    }
    if (best && best.replace(/\s/g, '') === t0.replace(/\s/g, '')) return null;
    const put = (f, q) => { if (!q.k) return con(ev({ f, a: { n: q.c } }, 0, u)); const w = fold(f, q, u); return mul(one(w.f), con(w.s)); };
    if (best) {
      const dbl = ok && best.includes(`(${argT({ k: A.k * 2, c: A.c * 2 }, v, u)})`);
      if (E.f) { steps.push(st(T('من نسب الزوايا المنتسبة', 'Related angles', 'Angles associés', 'Ángulos asociados', 'Ângulos associados'), `${t0} = ${best}`)); return { kind: 'expand', steps, answer: best }; }
      if (dbl) steps.push(st(USE(), /sin/.test(best) ? `sin(${argT({ k: A.k * 2, c: 2 * A.c }, v, u)}) = ${idT('2 sin# cos#', a)}` : `cos(${argT({ k: A.k * 2, c: 2 * A.c }, v, u)}) = ${idT('cos²# − sin²#', a)}`));
      else try { if (ok) { const [P, D] = rat(E, put), sq = isC(D) && bySquare(P); const pd = isC(D) && atoms(P).length === 1 && { tan: '1 + tan²# = sec²#', cot: '1 + cot²# = csc²#', sec: 'sec²# − 1 = tan²#', csc: 'csc²# − 1 = cot²#', sin: '1 − sin²# = cos²#', cos: '1 − cos²# = sin²#' }[atoms(P)[0]]; if (pd && best.includes(`²(${a})`)) steps.push(st(USE(), idT(pd, a))); else if (/^−?(tan|cot)\(/.test(best) && !/[²³]/.test(t0)) steps.push(st(USE(), idT(/tan/.test(best) ? 'tan# = sin# ÷ cos#' : 'cot# = cos# ÷ sin#', a))); else if (sq && isC(D)) steps.push(st(USE(), idT(sq.id, a))); else if (atoms(P).concat(atoms(D)).some(f => !/sin|cos/.test(f))) { const L = ORD.slice(2).filter(f => atoms(P).concat(atoms(D)).includes(f)), W = { tan: 'sin# ÷ cos#', cot: 'cos# ÷ sin#', sec: '1 ÷ cos#', csc: '1 ÷ sin#' }; steps.push(st(T('نكتب الدوال بدلالة sin و cos', 'Write everything in sin and cos', 'On écrit tout avec sin et cos', 'Escribimos todo con sin y cos', 'Escrevemos tudo com sin e cos'), L.map(f => ID(f + '#', W[f], a)).join(' ,  '))); if (!/^−?\d/.test(best) || /sin|cos/.test(best)) steps.push(st('', idT('sin²# + cos²# = 1', a))); } else steps.push(st(USE(), idT('sin²# + cos²# = 1', a))); } } catch (e) { steps.push(st(USE(), '')); }
      if (steps[steps.length - 1].m !== `${t0} = ${best}`) steps.push(st(T('بالتعويض والتبسيط', 'Substitute and simplify', 'On remplace et on simplifie', 'Sustituimos y simplificamos', 'Substituímos e simplificamos'), `${t0} = ${best}`)); return { kind: 'expand', steps, answer: best };
    }
    if (!ok) return null;
    let [P, D] = rat(E, put); if (!isC(D)) return null; P = mul(P, con(1 / D[Z])); const n0 = pt(P, a);
    if (n0.replace(/\s/g, '') !== t0.replace(/\s/g, '')) steps.push(st(T('بجمع الحدود المتشابهة', 'Collect like terms', 'On réduit', 'Agrupamos términos', 'Reduzimos os termos'), n0));
    const sq = bySquare(P); if (sq && (atoms(sq.P).length < atoms(P).length)) { steps.push(st(USE(), idT(sq.id, a))); P = sq.P; steps.push(st(T('بالتعويض والتبسيط', 'Substitute and simplify', 'On remplace et on simplifie', 'Sustituimos y simplificamos', 'Substituímos e simplificamos'), pt(P, a))); }
    let ans = pt(P, a); const at = atoms(P);
    if (at.length === 1 && Object.keys(P).length > 1) { // factors, and where the expression is 0
      const q = [], z = {}; for (const i in P) z[i] = P[i];
      const vals = polyEq(z, at[0], a, q), fs = q.find(x => /\)\s*= 0$/.test(x.m) || /²? = 0$/.test(x.m) && /\(.*\).*\(/.test(x.m));
      if (fs) { ans = fs.m.replace(/ = 0$/, ''); steps.push(st(fs.t, ans)); }
      if (vals.length && Math.max(...terms(P).map(t => t.e.reduce((i, j) => i + j))) > 1) { const W = []; vals.forEach(x => { const w = pick(at[0], x, u); if (w) W.push(`${at[0]}(${a}) = ${num(x)}  ⟹  ${w.map(y => { const p = y.p / A.k, b = (y.a - A.c) / A.k; return `${v} = ${fam({ a: ((b % p) + p) % p, p }, u)}`; }).join(OR())}`); }); if (W.length) steps.push(st(T('وإذا كان المقدار = 0 (n عدد صحيح)', 'And if the expression = 0 (n is an integer)', 'Et si l’expression = 0 (n entier)', 'Y si la expresión = 0 (n entero)', 'E se a expressão = 0 (n inteiro)'), W.join('\n'))); }
    }
    return steps.length > 1 ? { kind: 'expand', steps, answer: ans } : null;
  }

  // ---------- one piece of maths ----------
  const SKIP = /d\s*\/\s*d|∫|lim|→|->|\blog|\bln\b|exp|\bi\b|[\[\]{},!%|]|⁻|a(?:sin|cos|tan)|arc|sinh|cosh|tanh|\^\s*\(?\s*-\s*1/;
  function trig(s, rg, own, rad) {
    if (!TRIG.test(s) || SKIP.test(s) || /[<>≤≥]/.test(s)) return null;
    try { return /=/.test(s) ? trigEq(s, rg, rad) : own ? trigExpr(s) : null; } catch (e) { return null; }
  }
  // letters the older engine does not know (θ, α, …) → x, and back again
  function letter(s, call) {
    const G = [...new Set(s.match(/[α-ωΑ-Ω☐]/g) || [])].filter(c => c !== 'π'); if (!G.length) return call(s);
    const free = ['x', 'y', 'z'].filter(c => !new RegExp('(^|[^a-z])' + c + '(?![a-z])').test(s.replace(/sin|cos|tan|sqrt|log|ln/g, ' '))); if (G.length > free.length) return null;
    let q = s; G.forEach((c, i) => { q = q.split(c).join(free[i]); }); const r = call(q); if (!r || r.kind === 'error') return r;
    const back = t => { t = String(t == null ? '' : t); G.forEach((c, i) => { t = t.replace(new RegExp('(^|[^a-zA-Z])' + free[i] + '(?![a-zA-Z])', 'g'), '$1' + c).replace(new RegExp('(^|[^a-zA-Z])' + free[i] + '(?=' + free[i] + ')', 'g'), '$1' + c); }); return t; };
    return { ...r, answer: back(r.answer), steps: (r.steps || []).map(x => ({ t: back(x.t), m: back(x.m) })), sol: r.sol };
  }
  const old = (s, solve0) => { const r = letter(s, q => base(q, lang, solve0)); return r && r.kind !== 'error' && !r.error && (r.steps || []).length && !/undefined|NaN|function|Infinity|متقدمة|dvanced|avanc|avanz/.test(r.answer) && r.answer !== '' ? r : null; };

  // ---------- reading a problem written with words ----------
  const PROVE = /(?:^|[^\u0621-\u064a])(?:برهن|[أا]ثبت|بيّ?ن أن|prove|show that|d[ée]montre|demuestra|demonstra)/i;
  const W = (s, f = 'gi') => new RegExp('(^|[^\\u0621-\\u064Aa-z])[وفب]?(?:' + s + ')(?![\\u0621-\\u064Aa-z])', f);
  const TASKS = [['factor', 'حلل|حلّل|تحليل|factor(?:ise|ize)?'], ['simp', 'اختصر|بسط|بسّط|لأبسط صورة|لابسط صورة|في أبسط صورة|أبسط صورة|ابسط صورة|بسيط|simplify|simplest form'], ['expand', 'فك|انشر|expand'], ['deriv', 'المشتقة الأولى|المشتقة|مشتقة|اشتق|derivative|differentiate'], ['int', 'التكامل|تكامل|integral|integrate']];
  const VIE = [['vsum', /(?:مجموع|ناتج جمع|sum of(?: the)?)\s*(?:جذري|جذور|الجذرين|الجذور|حلي|roots|solutions)(?:\s+(?:of|في|فى))?/i], ['vprod', /(?:حاصل ضرب|ناتج ضرب|product of(?: the)?)\s*(?:جذري|جذور|الجذرين|الجذور|حلي|roots|solutions)(?:\s+of)?/i], ['disc', /(?:المميز|مميز|discriminant(?:\s+of)?)(?![\u0621-\u064A])/i]];
  const FILL = 'المعطيات|المعطى|المعطي|معطى|معطيات|المطلوب|مطلوب|المسألة|مسألة|السؤال|سؤال|التمرين|تمرين|مثال|من فضلك|لو سمحت|أوجد|اوجد|جد|احسب|أحسب|حل|حلل|حلي|حلول|الحل|مجموعة|مجموعات|قيمة|قيم|القيمة|ناتج|الناتج|نتيجة|الجمع|الطرح|الضرب|القسمة|المضبوطة|بالضبط|ذهنيا|كاملا|تحليلا|تاما|sum|product|difference|quotient|exact|mentally|completely|fully|المعادلة|المعادلات|معادلة|معادلات|المعادلتين|معادلتين|المثلثية|الجبرية|الخطية|التربيعية|الرياضية|المقدار|المقادير|مقدار|العبارة|عبارة|العملية|عملية|الدالة|دالة|الآتية|الاتية|الآتي|الاتي|الآتيتين|التالية|التالي|التاليتين|يأتي|يلي|ما|مما|كل|كلا|من|في|فى|إذا|اذا|كان|كانت|أن|ان|بأن|علما|حيث|التي|الذي|تحقق|يحقق|هو|هي|ثم|بالدرجات|بالراديان|بالخطوات|خطوات|خطوة|بخطوة|مع|المتغير|المجهول|المجهولين|لكل|إلى|الزاوية|زاوية|قياس|قياسها|حادة|معا|آنيا|جبريا|هذه|هذا|لهذه|بالنسبة|أكمل|اكمل|اكتب|العدد|الناقص|المفقود|complete|missing|number|work|out|write|down|let|evaluate|its|your|answer|عدد حقيقي|الفترة|على|و|أو'
    + '|given|required|problem|question|exercise|solve|find|calculate|compute|evaluate|work out|determine|the|a(?=\\s+[a-z]{3,})|an|following|equations?|inequality|expression|system|of|values?|for|in|all|real|solutions?|solution set|set|roots?|that|if|then|when|where|what is|what|is|are|and|or|please|step|by|steps|function|result|angle|acute|interval|simultaneous|x such that|such'
    + '|donn[ée]es?|r[ée]soudre|r[ée]sous|calculer?|trouver?|trouve|l|la|le|les|[ée]quation|expression|valeur|dado|dados|datos?|resolver?|resuelve|calcular?|hallar?|halla|el|ecuaci[óo]n|equa[çc][ãa]o|valor|de|da|do|du';
  const FILLR = W(FILL), FNW = /(?:sin|cos|tan|sec|csc|cot|sqrt|cbrt|log|exp|abs|lim)(?![b-df-hj-np-wz]{2})|(?<![a-z])(?:ln|pi|dx|dy|xy|xyz|ab|abc|ac|bc)(?![a-z])/gi;
  const CUT = /(^|[\s.،,:؛])(فأوجد|فاوجد|فاحسب|فأحسب|فما قيمة|فما ناتج|فما هو|فما|أوجد|اوجد|المطلوب|المعطيات|المعطى|حيث|عندما|لما|إذا كان|اذا كان|إذا كانت|علما بأن|علما أن|when|where|for|required|then find|find|given|if)(?![\u0621-\u064Aa-z])/gi;
  // «في ح», x ∈ ℝ, x ∈ ص: the set the answers come from
  const DOM = [[/(?:∈\s*|في\s+|فى\s+|in\s+)(?:ح|ℝ|R)(?![\u0621-\u064Aa-zA-Z])/g, null], [/∈\s*(?:ن|ℚ|Q)(?![\u0621-\u064Aa-zA-Z])|(?:في|فى)\s+ن(?![\u0621-\u064A])/g, 'Q'], [/∈\s*(?:ص|ℤ|Z|y)(?![\u0621-\u064Aa-zA-Z])|(?:في|فى)\s+(?:ص|y)(?=\s*(?:$|[:.\n،,]))/g, 'Z'], [/∈\s*(?:ط|ℕ|N)(?![\u0621-\u064Aa-zA-Z])|(?:في|فى)\s+ط(?=\s*(?:$|[:.\n،,]))/g, 'N']];
  const NUM = '-?(?:\\d+(?:\\.\\d+)?)?\\s*\\*?\\s*(?:pi)?\\s*(?:/\\s*\\d+)?\\s*°?', VAR = '([a-zα-ω])';
  const nv = t => { t = t.replace(/[\s°*]/g, ''); const m = t.match(/^(-?)(\d*\.?\d*)(pi)?(?:\/(\d+))?$/); if (!m || !m[2] && !m[3]) return null; return { v: (m[1] ? -1 : 1) * (m[2] ? +m[2] : 1) * (m[3] ? Math.PI : 1) / (m[4] ? +m[4] : 1), pi: !!m[3] }; };
  // 0 ≤ θ < 360, θ ∈ [0, 2π[, x > 0 taken out of the text
  function range(s) {
    let rg = null, v = null, pi = false; const set = (l, ls, x, hs, h) => { const a = l == null ? { v: -Infinity } : nv(l), b = h == null ? { v: Infinity } : nv(h); if (!a || !b) return false; rg = { lo: { v: a.v, s: ls }, hi: { v: b.v, s: hs } }; v = x; pi = !!(a.pi || b.pi); return true; };
    s = s.replace(new RegExp(`(^|[\\s,،:;(])(${NUM})\\s*([<≤])\\s*${VAR}\\s*([<≤])\\s*(${NUM})(?=$|[\\s,،:;.)])`), (m, p, a, o, x, q, b) => a.trim() && b.trim() && set(a, o === '≤', x, q === '≤', b) ? p + ' ' : m);
    if (!rg) s = s.replace(new RegExp(`${VAR}\\s*(?:∈|في|فى|in)\\s*(?:الفترة\\s*)?([\\[\\](])\\s*(${NUM})\\s*[,،;]\\s*(${NUM})\\s*([\\[\\])])`), (m, x, a, l, h, b) => set(l, a === '[', x, b === ']', h) ? ' ' : m);
    if (!rg) s = s.replace(new RegExp(`(?:(?:في|على|فى)\\s*الفترة|in the interval|on the interval|interval)\\s*([\\[\\](])\\s*(${NUM})\\s*[,،;]\\s*(${NUM})\\s*([\\[\\])])`), (m, a, l, h, b) => set(l, a === '[', '*', b === ']', h) ? ' ' : m);
    if (!rg) s = s.replace(new RegExp(`(^|[\\s,،:;(])${VAR}\\s*([<>≤≥])\\s*(${NUM})(?=\\s*(?:$|[,،:;.)\\n]))`), (m, p, x, o, n, i, all) => { if (!/=/.test(all) || !n.trim()) return m; return (/[<≤]/.test(o) ? set(null, false, x, o === '≤', n) : set(n, o === '≥', x, false, null)) ? p + ' ' : m; });
    if (!rg && /حادة|acute/i.test(s)) { rg = { lo: { v: 0, s: false }, hi: { v: 90, s: false } }; v = '*'; }
    return { s, rg, v, pi };
  }
  const LAB = /^\s*(?:\(\s*(\d{1,2}|[أ-ي]|[a-hA-H])\s*\)\s+|(\d{1,2}|[أ-ي]|[a-hA-H])\s*\)\s*|(\d{1,2})\.\s+|(?:سؤال|السؤال|مسألة|تمرين|س|Q|question|problem)\s*(\d{1,2})\s*[:.)\-]\s*)/i, DASH = /^\s*(\d{1,2}|[أ-ي])\s?-\s+/;
  const VARS = s => [...new Set((s.replace(/sin|cos|tan|sec|csc|cot|sqrt|cbrt|log|ln|exp|abs|pi/g, ' ').match(/[a-zα-ω]/g) || []))];
  const words = t => t.replace(FNW, ' ').match(/[\u0621-\u064A]{2,}|[A-Za-z]{3,}/g);

  function read(e0) {
    let e = can(e0); if (PROVE.test(e)) return null;
    // the pupil's own answer after «الحل:» is not part of the problem
    e = e.replace(/\n\s*(?:الحل|الإجابة|solution|answer)\s*:[\s\S]*$/i, '');
    if (/(^|\s)\(1\)\s*\S/.test(e) && /\s\(2\)\s*\S/.test(e)) e = e.replace(/(^|\s)\((\d{1,2})\)\s*(?=\S)/g, '$1\n($2) ');
    for (const [a, b] of [['a', 'b'], ['أ', 'ب'], ['i', 'ii']]) if (new RegExp(`(^|\\s)\\(${a}\\)\\s*\\S`).test(e) && new RegExp(`\\s\\(${b}\\)\\s*\\S`).test(e)) e = e.replace(a === 'أ' ? /(^|\s)\(([أبجد])\)\s*(?=\S)/g : a === 'a' ? /(^|\s)\(([a-e])\)\s*(?=\S)/g : /(^|\s)\((i{1,3}|iv|v)\)\s*(?=\S)/g, '$1\n($2) ');
    e = e.replace(/(=[^=\n,،]*?)\s+(?:and|و)\s+(?=[^=\n]*=)/gi, '$1 , ');
    const raw = e.split('\n').map(s => s.trim()).filter(Boolean), lines = [];
    raw.forEach(s => { if (lines.length && (/^[-+*/=]\s*\S/.test(s) && !/[:،]$/.test(lines[lines.length - 1]) && !DASH.test(s) || /[-+*/=]$/.test(lines[lines.length - 1]))) lines[lines.length - 1] += ' ' + s; else lines.push(s); }); // a line that goes on
    const dash = lines.filter(s => DASH.test(s)).length > 1, P = []; let cur = { label: '', part: [] }; P.push(cur);
    lines.forEach(s => { const m = s.match(LAB) || dash && s.match(DASH); if (m) { cur = { label: m.slice(1).find(Boolean), part: [] }; P.push(cur); s = s.slice(m[0].length); } if (s.trim()) cur.part.push(s); });
    const head = P[0].part.length && P.length > 1 ? P[0] : null; let out = [];
    const H = head ? piece(head.part.join('\n'), null) : null; if (H === false) return null;
    for (const p of P) { if (p === head && !H.items.length || !p.part.length) continue; const q = piece(p.part.join('\n'), H && H.task); if (!q) return null; if (!q.items.length) return null; if (H && !q.rg) { q.rg = H.rg; q.v = H.v; q.pi = H.pi; } out.push({ ...q, label: p.label }); }
    return out.length ? out : null;
  }
  // one problem → its lines of maths, the task and the interval; false when a real word is left
  function piece(s, task) {
    let dom; const r0 = range(s); s = r0.s;
    let lim = null; s = s.replace(/(?:نهاية|النهاية|نها|limit of|limit)\s*(?:الدالة|المقدار|لل?دالة)?\s*:?\s*([^\n]+?)\s*(?:عندما|when|as)\s*([a-z])\s*(?:تؤول إلى|تؤول الى|تقترب من|→|->|approaches|tends to)\s*(-?[\d.]+|∞)/i, (m, f, x, n) => { lim = `lim ${x}→${mi(n)} (${f.replace(/^\s*(?:f\(x\)|y)\s*=/, '')})`; return ' '; });
    for (const [re, d] of DOM) s = s.replace(re, () => { dom = d; return ' '; });
    let from = null; s = s.replace(/(?:من|from)\s*(?:x\s*=\s*)?(-?[\d.]+)\s*(?:إلى|الى|to)\s*(?:x\s*=\s*)?(-?[\d.]+)/i, (m, a, b) => { from = [a, b]; return ' '; });
    s = s.replace(CUT, (m, p, w) => `${p}\n${w}`);
    for (const [t, re] of VIE) s = s.replace(re, () => { if (/^v/.test(task || '')) from = ['v', 'v']; task = t; return ' '; });
    const items = [];
    for (let l of s.split(/\n|[؛;]|\.\s+(?=\D)/)) {
      for (const [t, re] of TASKS) { const x = W(re), y = l.replace(x, '$1 '); if (y !== l) { task = t; l = y; } }
      for (let i = 0; i < 6; i++) { const y = l.replace(FILLR, '$1 '); if (y === l) break; l = y; }
      l = l.replace(/[؟?]/g, ' ').replace(/[∴∵]/g, ' ').replace(/([.:،,]\s*)+$/, '').replace(/^(\s*[.:،,])+/, '').replace(/\s*:\s*(?=[^\d\s]|\d+[a-zα-ω^(*+/-])/g, m => /\d:\d/.test(m) ? m : ' ').trim();
      if (!l) continue;
      if (words(l) || /[\u0621-\u064A]/.test(l)) return false;
      if (/^[a-zα-ω]$/.test(l)) continue; // «قيمة x»
      if (!/[\da-zα-ω]/.test(l)) continue;
      l.split(/(?:[،,]|\s{2,})\s*(?=[^=]+=)/).length > 1 && /^[^=]+=[^=,،]+[,،]/.test(l) && !/[(\[]\s*[^)\]]*[,،][^)\]]*[)\]]/.test(l) ? l.split(/[،,]/).forEach(x => x.trim() && items.push(x.trim())) : items.push(l);
    }
    if (lim) { if (items.length) return false; items.push(lim); task = null; }
    if (from && task !== 'int') return false;
    // a true statement about numbers (4 − 3 = 1) is a hint, not the question
    let I = items.filter((x, i) => items.indexOf(x) === i); if (I.length > 1) I = I.filter(x => !(/=/.test(x) && !/[a-zα-ω☐]/.test(x))); if (I.some(x => (x.match(/☐/g) || []).length > 1 || /☐/.test(x) && (!/=/.test(x) || VARS(x).length))) return false;
    return { items: I, task, rg: r0.rg, v: r0.v, pi: r0.pi, dom, from };
  }

  const back = s => String(s).replace(/\s*\*\s*/g, ' × ').replace(/\s*\/\s*/g, '/').replace(/\^(\d)/g, (m, d) => SUP(d)).replace(/\s*\bpi\b\s*/g, 'π').replace(/-/g, '−');
  // ax² + bx + c = 0 → the sum or product of its roots, or the discriminant
  function vieta(s, task) {
    const m = s.split('='), v = VARS(s); if (m.length > 2 || v.length !== 1 || TRIG.test(s) || /[^\da-zα-ω.+\-*/^()=\s√]/.test(s)) return null;
    const l = parse(m[0]), r = m[1] ? parse(m[1]) : { n: 0 }, f = x => ev(l, x, 1) - ev(r, x, 1), c = f(0), a = (f(1) + f(-1)) / 2 - c, b = (f(1) - f(-1)) / 2;
    if (Math.abs(a) < 1e-9 || [2, 3, .37, -4.1].some(x => !(Math.abs(f(x) - (a * x * x + b * x + c)) < 1e-7))) return null;
    const D = b * b - 4 * a * c, steps = [st(T('المعادلة', 'The equation', 'L’équation', 'La ecuación', 'A equação'), back(s)), st(T('نقارن بالصورة ax² + bx + c = 0', 'Compare with ax² + bx + c = 0', 'On compare avec ax² + bx + c = 0', 'Comparamos con ax² + bx + c = 0', 'Comparamos com ax² + bx + c = 0'), `a = ${num(a)} ,  b = ${num(b)} ,  c = ${num(c)}`)], P = x => x < 0 ? `(${num(x)})` : num(x);
    const [t, e, y] = task === 'vsum' ? [T('مجموع الجذرين = −b ÷ a', 'Sum of the roots = −b ÷ a', 'Somme des racines = −b ÷ a', 'Suma de las raíces = −b ÷ a', 'Soma das raízes = −b ÷ a'), `−${P(b)} ÷ ${P(a)}`, -b / a] : task === 'vprod' ? [T('حاصل ضرب الجذرين = c ÷ a', 'Product of the roots = c ÷ a', 'Produit des racines = c ÷ a', 'Producto de las raíces = c ÷ a', 'Produto das raízes = c ÷ a'), `${num(c)} ÷ ${P(a)}`, c / a] : [T('المميز = b² − 4ac', 'Discriminant = b² − 4ac', 'Discriminant = b² − 4ac', 'Discriminante = b² − 4ac', 'Discriminante = b² − 4ac'), `${P(b)}² − 4 × ${P(a)} × ${P(c)}`, D];
    steps.push(st(t, `${e} = ${num(y)}`)); return { kind: 'equation', steps, answer: num(y) };
  }
  function solveOne(q, solve0) {
    const L = q.items; let task = q.task; if (!L.length || L.length > 3) return null;
    const asg = L.filter(x => /^\s*[a-zα-ω]\s*=\s*-?[\d.]+(?:\s*\/\s*\d+)?\s*$/.test(x)), rest = L.filter(x => !asg.includes(x));
    // x = 3 , y = 2 : the value of 2x² + y
    if (asg.length && rest.length === 1 && !/[=<>≤≥]/.test(rest[0]) && !task && !q.rg) {
      const V = {}; asg.forEach(x => { const m = x.split('='); V[m[0].trim()] = m[1].trim(); }); const vs = VARS(rest[0]); if (!vs.length || !vs.every(x => x in V) || TRIG.test(rest[0]) || /[a-z]{3}/.test(rest[0].replace(/sqrt/g, ''))) return null;
      const t = rest[0].replace(/sqrt/g, '√').replace(/(\d|\))?\s*([a-zα-ω])(?=(\s*[a-zα-ω\d(])?)/g, (m, p, x, n) => (p ? p + '*' : '') + `(${V[x]})` + (n ? '*' : '')).replace(/\s*([+-])\s*(?=[\d(√])(?<=[\d)]\s*[+-]\s*)/g, ' $1 ');
      const sub = back(t.replace(/\((\d+(?:\.\d+)?)\)/g, '$1')), r = old(sub, solve0); if (!r) return null; if (r.steps[0]) r.steps = r.steps.slice(1);
      return { ...r, steps: [st(T('المعطى', 'Given', 'Données', 'Datos', 'Dados'), asg.map(back).join(' ,  ')), st(T('المطلوب: قيمة المقدار', 'Required: the value of', 'On cherche la valeur de', 'Se pide el valor de', 'Pede-se o valor de'), back(rest[0])), st(T('بالتعويض', 'Substitute', 'On remplace', 'Sustituimos', 'Substituímos'), sub)].concat(r.steps, r.steps.length && r.steps[r.steps.length - 1].m ? [] : st('∴', `${sub} = ${r.answer}`)) };
    }
    if (L.length > 1) { // equations that share their letters go together
      if (task || q.rg || q.dom || !L.every(x => (x.match(/=/g) || []).length === 1)) return null; const vs = VARS(L.join(' ')); if (vs.length !== L.length || L.some(x => VARS(x).length < 2 && L.length === 2 && asg.length) || TRIG.test(L.join())) return null;
      return old(L.join(', '), solve0);
    }
    if (/^v|disc/.test(task || '')) return L.length === 1 && !q.rg && !q.dom ? vieta(L[0], task) : null;
    let s = L[0]; if (q.v && q.v !== '*' && !VARS(s).includes(q.v)) return null;
    if (q.v === '*' && VARS(s).length !== 1) return null;
    if (task === 'deriv' || task === 'int' || task === 'factor' || task === 'expand' || task === 'simp') {
      if (q.rg || q.dom) return null; const f = s.replace(/^\s*(?:[yf]|[a-z]\s*\(\s*x\s*\))\s*=/, ''); if (/=/.test(f)) return null;
      if (task === 'simp' && TRIG.test(f)) return trig(f, null, true) || null;
      const g = f.replace(/\s*dx\s*$/, '');
      if (task === 'simp') { const r = old(back(g), solve0); const z = r && r.kind !== 'function' ? r : old('اختصر ' + back(g), solve0), k = t => String(t).replace(/[\s()×*]/g, '').replace(/÷/g, '/'); return z && (/[a-zα-ω]/.test(g) && k(z.answer) === k(back(g)) || /\d\.\d{5}/.test(z.answer)) ? null : z; }
      if (task === 'int') return old(q.from ? `∫(${g}, ${q.from[0]}, ${q.from[1]})` : `∫(${g})`, solve0);
      if (task === 'expand') { const r = old(back(g), solve0); if (r && r.kind === 'expand') return r; }
      return old((task === 'deriv' ? 'd/dx' : task === 'factor' ? 'حلل ' : 'فك ') + `(${g})`, solve0);
    }
    const inf = q.rg && !(isFinite(q.rg.lo.v) && isFinite(q.rg.hi.v)), t = !inf && trig(s, q.rg, true, q.pi); if (t) return q.dom ? null : t;
    if (q.rg && TRIG.test(s)) return null;
    const r = old(back(s), solve0); if (!r || /(^|[^a-z])i(?![a-z])/.test(s) && /=/.test(s)) return null;
    if (q.dom || q.rg) { // keep the answers that are in the set
      if (!Array.isArray(r.sol) || !/=/.test(s) || VARS(s).length !== 1) return null; const v = VARS(s)[0], int = x => Math.abs(x - Math.round(x)) < 1e-9;
      const ok = x => (!q.dom || (q.dom === 'Q' ? /^−?\d+(\/\d+)?$/.test(num(x)) : int(x) && (q.dom === 'Z' || x > -1e-9))) && (!q.rg || (q.rg.lo.s ? x >= q.rg.lo.v - 1e-9 : x > q.rg.lo.v + 1e-9) && (q.rg.hi.s ? x <= q.rg.hi.v + 1e-9 : x < q.rg.hi.v - 1e-9));
      const K = r.sol.filter(ok); if (K.length === r.sol.length) return r; const a = K.length ? K.map(x => `${v} = ${num(x)}`).join('   ') : '∅';
      return { ...r, sol: K, steps: r.steps.concat(st(T('نأخذ الحلول التي تحقق الشرط المعطى فقط', 'Keep only the solutions that meet the condition', 'On garde les solutions qui vérifient la condition', 'Quedan las soluciones que cumplen la condición', 'Ficam as soluções que cumprem a condição'), a)), answer: a };
    }
    return r;
  }

  // the first words of tasks the older engine reads by itself
  const OWN = /^\s*(?:مثلث|محدد|معكوس|إحصاء|احصاء|بيانات|احتمال|قوى|محصلة|عزم|حركة|متجه|متجهات|متتابعة|البعد|المسافة|منتصف|المنتصف|الميل|ميل|مستقيم|مكعب|متوازي|أسطوانة|اسطوانة|مخروط|كرة|هرم|لوغاريتم|ذات|system|معادلات|binomial|log|stats?|statistics|data|prob|probability|arith|geo|distance|midpoint|line|slope|triangle|vectors?|extrema|cube|cuboid|cylinder|cone|sphere|pyramid|motion|suvat|forces|resultant|moment|det|inv)(?![\u0621-\u064Aa-z])/i;
  function solve(e, solve0) {
    const s = can(e), box = /☐/.test(s), wordy = box || /(^|\s)\((?:1|a|أ|i)\)\s*\S.*\s\((?:2|b|ب|ii)\)\s*\S/.test(s) || /\n/.test(strip(e).trim()) || !!words(s), greek = /[α-ωΑ-Ω]/.test(s.replace(/π/g, ''));
    const cond = /∈|[,،;؛]\s*-?[\d. pi/°]*\s*[<≤]\s*[a-z]\s*[<≤]|=.*[,،;؛]\s*[a-z]\s*[<>≤≥]/.test(s);
    if (/ω|…|\.\.\.|[₀-₉]/.test(s)) return null; // cube root of unity, long sums, bases
    if (OWN.test(s) || SKIP.test(s) && !wordy && !greek && !cond) return null;
    if (!wordy && !cond && !/[;؛،]|[\d°πi)\]]\s*,/.test(s)) { const eq = /=/.test(s) && !/^\s*[xs]?\s*(?:y|f\s*\(\s*x\s*\))\s*=/.test(s), simple = /^\s*(?:sin|cos|tan)\s*\(\s*x\s*\)\s*=\s*-?[\d./√]+\s*$/.test(s); const t = !simple && (eq || greek || /sin|cos|tan|sec|csc|cot/.test(s)) && trig(s, null, greek || /sec|csc|cot/.test(s) || /\)?\s*[-+]\s*/.test(s) && /\^\s*2|sin.*cos|cos.*sin/.test(s) && !eq); if (t) return t; if (!greek) return null; if (!TRIG.test(s) || !/=/.test(s) || /^\s*y\s*=/.test(s)) { const r = old(s, solve0); if (r) return r; } return null; }
    if (!wordy && !greek && !cond && !TRIG.test(s)) return null;
    const L = read(e); if (!L) return null;
    if (L.length === 1) { const r = solveOne(L[0], solve0); if (r) return r; if (L[0].items.length < 2) return null; }
    // several separate problems, one after the other
    let Q = L; if (L.length === 1) { const q = L[0]; if (q.items.some(x => /^\s*[a-zα-ω]\s*=\s*-?[\d./]+\s*$/.test(x)) || /المطلوب|required|إذا كان|اذا كان/i.test(s)) return null; Q = q.items.map(x => ({ ...q, items: [x], label: '' })); }
    const eqs = L[0].items.filter(x => /=/.test(x)).length; if (L.length === 1 && eqs && eqs < L[0].items.length && /إذا|اذا|حيث|علم|المعطى|if|when|where|given/i.test(s)) return null; // the lines depend on each other
    if (Q.length > 40) return null;
    const M = Q.map((q, i) => { const r = solveOne(q, solve0); return r && { ...r, label: q.label || String(i + 1), problem: q.items.map(back).join(' ,  ') }; }); if (M.some(r => !r)) return null;
    return { kind: 'multi', multi: M, steps: [], answer: M.map(r => `${r.label}) ${r.answer}`).join('   ') };
  }

  let memo = {};
  function get(e, l, solve0) {
    const k = l + '|' + e; if (memo.k === k) return memo.r && JSON.parse(memo.r);
    const l0 = lang; lang = l || 'ar'; let r = null; try { const Q = window.MWAsk; r = Q && Q.run(String(e), lang); if (!r && Q) { const w = Q.reword(Q.norm(e).replace(/\s*[؟?.:]+$/, '')); if (w && w !== String(e).trim()) { const z = window.MWTask && window.MWTask(w, lang, solve0) || base(w, l, solve0); if (z && z.kind !== 'error' && z.answer) r = z; } } r = r || window.MWTask && window.MWTask(String(e), lang, solve0) || solve(String(e), solve0); } catch (x) { r = null; } lang = l0; memo = { k, r: r && JSON.stringify(r) }; return r;
  }
  let S0 = null; // the engine under MWFix, kept from the first call
  const MISS = () => T('لم أستطع قراءة هذه المسألة. راجع الأقواس والأسس وعلامة =، أو اكتب كل مسألة في سطر وحدها.', 'I could not read this problem. Check the brackets, powers and = sign, or put each problem on its own line.', 'Je n’ai pas pu lire ce problème. Vérifie les parenthèses, les puissances et le signe =, ou écris un problème par ligne.', 'No pude leer este problema. Revisa los paréntesis, las potencias y el signo =, o escribe un problema por línea.', 'Não consegui ler este problema. Verifica os parênteses, as potências e o sinal =, ou escreve um problema por linha.');
  // «أوجد قيمة س في المعادلة: س + ١٤ = ١٧»: a letter that is only named among the words is not a factor of the equation after them.
  // eq = the equation alone; other = the words ask for something else than the value of that letter (its square, the number of roots …)
  const FN = /^(?:sin|cos|tan|cot|sec|csc|log|ln|sqrt|exp|abs|pi|جا|جتا|ظا|لو|لط)$/i;
  const OTHER = /acute|obtuse|reflex|quadrant|prime|even|odd|between|interval|degree|radian|حاد|منفرج|منعكس|الربع|أولي|زوجي|فردي|بين|الفترة|حيث أن|محصور|مجموع|عدد|ضرب|مميز|مشتق|ميل|رسم|مثل|مربع|ضعف|نصف|مكعب|موجب|سالب|أكبر|أصغر|اكبر|اصغر|طبيعي|تحقق من|أثبت|اثبت|برهن|معكوس|مقلوب|نظير|sum|number|product|discriminant|slope|derivative|graph|square|twice|double|half|cube|positive|negative|integer|largest|smallest|greatest|natural|check|prove|show|inverse|reciprocal|opposite|whole|somme|nombre|produit|carré|positi|négati|suma|número|producto|cuadrado|soma|produto|quadrado/i;
  const named = t => { if (/\n/.test(t)) return null; let k = 0; for (const m of t.matchAll(/[a-zà-ÿ\u0621-\u0652]{2,}/gi)) if (!FN.test(m[0])) k = m.index + m[0].length; if (!k) return null;
    const a = t.slice(0, k).replace(/^\s*[(\[]?\s*(?:\d{1,3}|[أبجد])\s*[)\].:-]\s*/, ''), b = t.slice(k).replace(/^[\s:：,،؛;]+/, ''); if (/[\d=+*/×÷^<>≤≥√²³()−-]/.test(a) || !/[=<>≤≥]/.test(b)) return null;
    const lone = z => [...new Set([...z.matchAll(/(?:^|[^a-zà-ÿ\u0621-\u0652'’])([a-z]|هـ|[سصعنمكلر])(?![a-zà-ÿ\u0621-\u0652'’])/gi)].map(m => m[1].toLowerCase()))], q = b.replace(/^([a-z]|[سصعنمكلر])\s*[:：]\s*/i, ''), V = new Set([...q.matchAll(/[a-z]|[سصعنمكلر]/gi)].map(m => m[0].toLowerCase())), L = lone(a + ' ' + (q === b ? '' : b.slice(0, 1))).filter(v => V.has(v));
    return L.length === 1 && (q.match(/[=]/g) || []).length < 2 ? { eq: q.replace(/[\s.؟?]+$/, ''), other: OTHER.test(a) && !/المعادلة صحيحة/.test(a) } : null; };
  // "Find n: n = 8 × 6" → n = 8 × 6 ; "8 : 2 = 24 : ☐" → 8/2 = 24/☐
  const tidyIn = e => { let t = String(e).replace(/[٠-٩]/g, c => '٠١٢٣٤٥٦٧٨٩'.indexOf(c)).replace(/(\d)٫(?=\d)/g, '$1.').replace(/(^|[^\d.,])(\d{1,3})((?:[ \u00a0\u202f\u2009]\d{3})+)(?![\d.])(\s*[/÷]\s*(\d+))?/g, (m, p, a, b, f, c) => f && /\//.test(f) && +b.slice(-3) < +c ? m : p + a + b.replace(/\D/g, '') + (f || '')); const kp = base.kit; if (kp && !/[=<>≤≥]/.test(t)) { const g = t.match(/^\s*(?:(?:work out|calculate|evaluate|find|simplify|compute|احسب|أوجد|اوجد|بسط|اختصر|عيّن)(?![a-z\u0621-\u064a])\s*)?(?:(?:the exact values? of|the values? of|القيمة المضبوطة لـ?|قيمة كل من|قيمة|قيم|ناتج|كلًا من|كلا من|كل من)\s*)*:?\s*(.+?)\s*[.?؟]*$/i), P0 = g && g[1].split(/\s*[,،;؛]\s*(?:and\s+|و\s*)?|\s+and\s+|\s+و\s*/); if (P0 && P0.length > 1 && P0.length < 9 && /\s(?:and|و)\s*/.test(g[1])) { try { const N0 = P0.map(z => kp.norm(can(z)).replace(/°/g, '').trim()), ops = N0.filter(z => /[-+*/^√|]|sin|cos|tan|log|ln|sqrt/.test(z.replace(/^-/, ''))).length; if (ops === N0.length && N0.every(z => { const V = kp.vars(kp.parse(z)); return !V.length || V.join() === 'i'; })) return P0; } catch (x) { /* not a list */ } } }
    t = (/\([^()]*[,،][^()]*\)\s*[·⋅∙]/.test(t) ? t : t.replace(/\s*[·⋅∙]\s*/g, ' × ')).replace(/ˣ/g, '^x').replace(/ʸ/g, '^y').replace(/ⁿ/g, '^n').replace(/(sin|cos|tan|cot|sec|csc|sen|جا|جتا|ظا)?([²³⁴-⁹¹⁰])(?=[a-z])/gi, (m, f, p) => f ? m : p + ' ');
    { const g = t.match(/^\s*(?:simplify|بسط|بسّط|اختصر)\s*:?\s*([^a-z\u0621-\u064a]+)$/i); if (g) return g[1].trim(); }
    t = t.replace(/(sin|cos|tan|sec|csc|cot)\s*(²|³|\^\s*[23])\s*\(?\s*(\d+(?:\.\d+)?)\s*°?\s*\)?(?![\w.(/πα-ω])/gi, (m, f, p, a) => `(${f}(${a}°))^${/²|2/.test(p) ? 2 : 3}`);
    t = t.replace(/(sin|cos|tan|sec|csc|cot)\s*(-?\d*\s*(?:π|pi)(?:\s*\/\s*\d+)?)(?![\w(α-ω])/gi, '$1($2)');
    t = t.replace(/\bvs\b\.?/gi, 'versus').replace(/^\s*نشر\s+(?=[(\d])/, 'انشر ').replace(/\[([^\[\];؛]+(?:[;؛][^\[\];؛]+)+)\]/g, (m, q) => '[' + q.split(/[;؛]/).map(r => `[${r.trim().split(/\s*[,،]\s*|\s+/).join(',')}]`).join(',') + ']');
    { const g = t.match(/^\s*(\([-\d.\s,،/]+\))\s*[·⋅∙]\s*(\([-\d.\s,،/]+\))\s*$/); if (g && /[,،]/.test(g[1])) return `dot product ${g[1]} , ${g[2]}`; }
    t = t.replace(/∫\s*d\s*([a-z])\s*\/\s*(\([^()]*(?:\([^()]*\)[^()]*)*\)|[a-z\d²³]+)\s*$/i, '∫ 1/$2 d$1');
    if (/\[/.test(t) && !/[,،;]|\[\s*\[|[<>≤≥∈]/.test(t)) t = t.replace(/\[/g, '(').replace(/\]/g, ')');
    t = t.replace(/([a-z\d)\]])\s?(⁻?[⁰¹²³⁴⁵⁶⁷⁸⁹]+)(?![√⁰¹²³⁴⁵⁶⁷⁸⁹⁻\u207d])/gi, (m, b, p) => /^[²³]$/.test(p) || /^⁻¹$/.test(p) ? m : b + '^' + (k => k[0] === '-' ? `(${k})` : k)(p.replace(/./g, c => c === '⁻' ? '-' : '⁰¹²³⁴⁵⁶⁷⁸⁹'.indexOf(c))) + ' ');
    t = t.replace(/\blog(\d+)(?=\s*\(|\s+[\da-z])/gi, 'log_$1').replace(/(log_\d+)\s+(\d+(?:\.\d+)?|[a-z](?![a-z(]))/gi, '$1($2)').replace(/لو\s*([₀-₉]+)\s*(\d+(?:\.\d+)?)/g, 'log$1($2)');
    if (/\d\s*[xX]\s*\d/.test(t) && !/[a-wyz\u0621-\u064a]/i.test(t.replace(/^\s*(?:what is|what's|calculate|work out|find|evaluate|how much is|احسب|أوجد|اوجد|ما ناتج|كم ناتج|كم يساوي)\s/i, '')) && !/x/i.test(t.replace(/\d\s*x\s*(?=\d)/gi, ''))) t = t.replace(/(\d)\s*x\s*(?=\d)/gi, '$1 × ');
    { const g = t.match(/^\s*((?:[a-z]\s*=\s*-?\s*[\d./]+\s*(?:,|،|;|and|و)?\s*)+)\s*[:;,،]\s*([^=:\u0621-\u064a]*[a-z][^=:\u0621-\u064a]*)$/i); if (g && /[-+*×÷/^²³\d]/.test(g[2]) && !/find|solve|what|the/i.test(g[2])) return `إذا كان ${g[1].trim().replace(/[,،;:]+$/, '')} فأوجد قيمة ${g[2].trim()}`; }
    t = t.replace(/دص\s*\/\s*دس/g, 'dy/dx').replace(/(^|[^\u0621-\u064a])س(\d)(?![\d\u0621-\u064a])/g, (m, a, b) => /dy\/dx|مشتق|اشتق/.test(t) ? a + 'س^' + b : m);
    if (/d\s*\/\s*dx|مشتق|اشتق|deriv|differ/i.test(t)) t = t.replace(/(sin|cos|tan|sec|csc|cot)\s*(?:²|\^\s*2)\s*(\d*[a-z])(?![a-z(])/gi, '($1($2))^2');
    if (/dy\s*\/\s*dx/.test(t)) t = t.replace(/(^|[^\u0621-\u064a])س(?![\u0621-\u064a])/g, '$1x').replace(/(^|[^\u0621-\u064a])ص(?![\u0621-\u064a])/g, '$1y');
    { const g = t.match(/^\s*(?:(?:find|أوجد|اوجد|احسب)\s+)?(?:dy\s*\/\s*dx|y\s*[′'])\s*(?:for|of|if|when|given|إذا كانت?|اذا كانت?|للدالة|حيث|:)?\s*[:,]?\s*(?:y|ص)\s*=\s*([^=,،]+)$/i) || t.match(/^\s*(?:if |إذا كانت? |اذا كانت? )?\s*(?:y|ص)\s*=\s*([^=,،\u0621-\u064a]+?)\s*[,،]?\s*(?:find|then find|أوجد|فأوجد|فاوجد|احسب|فإن)\s*(?:dy\s*\/\s*dx|y\s*[′'])\s*[.؟?]?$/i); if (g) return `d/dx (${g[1].trim()})`; }
    { const Q1 = '(\\([^()]*\\)|[^\\s:=()\\u0621-\\u064a]+)', g = t.match(new RegExp(`(^|\\s)${Q1}\\s*:\\s*${Q1}\\s*=\\s*${Q1}\\s*:\\s*${Q1}\\s*$`)); if (g && /[a-z☐□_?]/i.test(g[0]) && !/[,،]/.test(g[0])) t = t.slice(0, g.index) + `${g[1]}(${g[2]})/(${g[3]}) = (${g[4]})/(${g[5]})`.replace(/\((\d+|[a-z☐□])\)/gi, '$1'); }
    { // Simplify: (a) … (b) …
      const g = t.replace(/\n/g, ' ').match(/^\s*([^()]*?)\s*[:：]?\s*(?:\((?:a|1|أ|i)\)|(?:a|1|أ)\))\s*(\S.*?)\s*[,،;؛]?\s+(?:\((?:b|2|ب|ii)\)|(?:b|2|ب)\))\s*(\S.*)$/i), c = g && g[3].match(/^(.*?)\s*[,،;؛]?\s+(?:\((?:c|3|ج|جـ|iii)\)|(?:c|3|ج)\))\s*(\S.*)$/i); if (g && (!g[1] || /^(?:simplify|expand|factori[sz]e|factor|find|calculate|work out|evaluate|solve|differentiate|بسط|بسّط|اختصر|فك|حلل|حلّل|أوجد|اوجد|احسب|حل|اشتق)(?:\s+(?:the value of|ناتج|قيمة|المعادلات|كلًا مما يأتي|ما يأتي|المعادلة|مشتقة))*$/i.test(g[1]))) { const L = [g[2], ...(c ? [c[1], c[2]] : [g[3]])]; if (!L.some(z => /^[\^²³⁴-⁹*×÷\/+=]/.test(z.trim())) && !L.slice(0, -1).some(z => /[-+*×÷\/=−]$/.test(z.trim()))) return L.map(z => `${g[1]} ${z}`.trim()); } }
    { // one Arabic letter as the unknown: 7م = 56
      const M = { 'م': 'm', 'ن': 'n', 'ل': 'l', 'ك': 'k', 'ع': 'z', 'ر': 'r', 'ت': 't', 'ق': 'q', 'أ': 'a', 'ب': 'b', 'ج': 'c', 'هـ': 'h' }, one = [...new Set((t.match(/(?:^|[^\u0621-\u064aـ])(هـ|[منلكعرتقأبج])(?![\u0621-\u064aـ])/g) || []).map(z => z.replace(/[^\u0621-\u064aـ]/g, '')))]; if (one.length === 1 && (t.match(/=/g) || []).length === 1 && !/(^|[^\u0621-\u064a])[سص](?![\u0621-\u064a])|[a-z]/i.test(t)) { const w = (t.match(/[\u0621-\u064a]{2,}/g) || []).filter(z => z !== 'هـ' && !/^(حل|المعادلة|المعادلات|أوجد|اوجد|قيمة|احسب|ذهنيا|ذهنيًا|التالية|الآتية|إذا|كان|كانت|فأوجد|ما|في|ح)$/.test(z)); if (!w.length) return t.replace(new RegExp(`(^|[^\\u0621-\\u064aـ])${one[0]}(?![\\u0621-\\u064aـ])`, 'g'), `$1${M[one[0]]}`).replace(/[\u0621-\u064aً]+/g, ' '); } }
    if (/÷\s*\d*[a-z]/.test(t) && !/=/.test(t)) return t.replace(/÷\s*(\d*[a-z](?:[⁰¹²³⁴⁵⁶⁷⁸⁹]|\^\d+|[a-z])*)(?![a-z(])/g, (m, d) => d.length > 1 ? `÷ (${d})` : m);
    { const g = named(t); if (g && !g.other) t = g.eq; }
    let r = t.replace(/^\s*(?:(?:find|calculate|work out|solve for|أوجد|اوجد|جد|احسب)\s+)?(?:قيمة\s+|the value of\s+)?([a-zسص])\s*[:：]\s*(?=.*\1.*=|.*=.*\1)/i, ''); if (/^[^a-z\u0621-\u064a]*$/i.test(r.replace(/^[^:=\d]*:/, ''))) r = r.replace(/([\d☐□_?.)]+)\s*:\s*([\d☐□_?.(]+)(\s*=\s*)([\d☐□_?.)]+)\s*:\s*([\d☐□_?.(]+)/, '$1/$2$3$4/$5'); return r; };
  const F = window.MWFix = function (e, l, solve0) {
    if (/^\s*(?:lim|limit|نها|نهاية)/i.test(String(e)) && /(^|[^a-z])h\s*(?:→|->|تؤول)/i.test(String(e)) && !/(^|[^a-z])x(?![a-z])/i.test(String(e))) { const r = F(String(e).replace(/(^|[^a-z])h(?![a-z])/gi, '$1x'), l, solve0), bk = z => typeof z === 'string' ? z.replace(/(^|[^a-zA-Z])x(?![a-zA-Z])/g, '$1h') : z; if (r && r.steps) { r.answer = bk(r.answer); r.steps = r.steps.map(z => ({ ...z, t: bk(z.t), m: bk(z.m) })); } return r; }
    if (window.MWAsk) { let q = null; try { q = window.MWAsk.run(String(e), l || 'ar'); } catch (x) { q = null; } if (q) { try { return base.tidy ? base.tidy(q) || q : q; } catch (x) { return q; } } }
    { const g = named(String(e).replace(/[٠-٩]/g, c => '٠١٢٣٤٥٦٧٨٩'.indexOf(c))); if (g && g.other) return { kind: 'error', steps: [], answer: '', error: F.off(e, l) }; }
    const z = tidyIn(e), t = base.tidy; if (Array.isArray(z)) { const M = z.map(q => F(q, l, solve0)); if (M.every(q => q && q.kind !== 'error' && q.kind !== 'multi' && q.answer)) return { kind: 'multi', multi: M.map((q, i) => ({ ...q, label: String(i + 1), problem: base.kit.pretty(base.kit.norm(z[i])) })), steps: [], answer: M.map((q, i) => `${i + 1}) ${q.answer}`).join('   ') }; const r0 = main(e, l, solve0); if (r0 && r0.kind === 'multi') { try { (r0.multi || []).forEach(t); } catch (x) { /* as it was */ } return r0; } lang = l || 'ar'; return { kind: 'error', steps: [], answer: '', error: words(can(String(e))) ? F.off(e, l) : MISS() }; } const r = main(Array.isArray(z) ? z.join('\n') : z, l, solve0); if (!r || !t) return r; try { t(r); (r.multi || []).forEach(t); } catch (x) { /* as it was */ } return r;
  };
  const main = function (e, l, solve0) {
    S0 = solve0 || S0; lang = l || 'ar';
    const r = get(e, l, solve0); if (r) return r;
    const t0 = bases(strip(e)), t = t0.replace(GRP, (m, a, b) => /[a-zα-ωسص]/.test(m) ? `÷ ((${a})/(${b}))` : m), q = base(t, l, solve0); lang = l || 'ar';
    if (q && q.kind === 'equation' && /(^|[^a-z])i(?![a-z])/.test(can(t)) && !/i/.test(String(q.answer))) { q.kind = 'error'; q.steps = []; q.answer = ''; q.error = MISS(); } // an unknown with complex numbers
    // words that nothing here read: the older engine would skip them and answer something else
    if (q && q.kind !== 'error' && /^(equation|arith|expand|factor|function|system|inequality|exp|rational|quad|trig|multi)$/.test(q.kind) && !(base.words && base.words(e)) && !OWN.test(can(t)) && !/\b(?:gcf|hcf|gcd|lcm|area|volume|perimeter|circumference)\b/i.test(t)) { let w = can(t); for (const [, re] of TASKS) w = w.replace(W(re), '$1 '); for (let i = 0; i < 6; i++) w = w.replace(FILLR, '$1 '); w = words(w.replace(/\b(?:let|solution|cbrt|sinh|cosh|tanh|sech|csch|coth|asin|acos|atan|arcsin|arccos|arctan|fact|gcd|lcm|mod|max|min|ceil|floor|round)\b/gi, ' ')); if (w) { q.kind = 'error'; q.steps = []; q.answer = ''; q.multi = undefined; q.graph = undefined; q.left = w.join(' '); q.error = F.off(t, l); return q; } }
    if (q && /^function/.test(String(q.answer))) { q.kind = 'error'; q.steps = []; q.answer = ''; q.error = MISS(); }
    if (q && q.kind === 'error' && TRIG.test(can(t)) && !words(can(t)) && (t.match(/=/g) || []).length === 1) { const m = can(t).split('='), z = old(back(`(${m[0]})-(${m[1]}) = 0`), solve0); if (z) { if (z.steps[0]) z.steps[0].m = back(can(t)); return z; } }
    if (q && q.kind === 'error' && !window.MWK_API) q.error = words(can(t)) ? F.off(t, l) : MISS();
    return q;
  };
  F.kit = base.kit; F.tools = { range, back, can, strip };
  F.vet = (e, r) => base.check ? base.check(r && r.kind === 'multi' ? '' : (F.src || (() => e))(e), r) : null;
  F.lead = e => { const t = bases(strip(e)); return base.lead ? base.lead(t) : t; };
  // solved here: the text does not have to go online
  F.words = (e, solve0) => { S0 = solve0 || S0; return !!(base.words && base.words(e)) || !!(S0 && get(e, window.Solver ? Solver.sl() : 'ar', S0)) || (() => { try { const z = tidyIn(e); if (!S0 || z === e || !Array.isArray(z) && /[\u0621-\u064a]{2}/.test(z)) return false; const r = F(e, window.Solver ? Solver.sl() : 'ar', S0); return !!(r && r.kind !== 'error' && r.answer); } catch (x) { return false; } })(); };
  // what the pupil reads when the problem really needs the online teacher
  F.off = (e, l) => {
    lang = l || 'ar'; const s = can(e || ''), pr = PROVE.test(s), m = /[=<>≤≥]|\d\s*[-+*/^]\s*\d|[a-z]\^/.test(s);
    const why = pr ? T('هذه مسألة برهان', 'This is a proof', 'C’est une démonstration', 'Es una demostración', 'É uma demonstração') : T('هذه المسألة تحتاج إلى فهم الكلام المكتوب', 'This problem depends on understanding the words', 'Ce problème demande de comprendre le texte', 'Este problema requiere entender el texto', 'Este problema exige compreender o texto');
    return why + T('، وحلّها يكون بالذكاء الاصطناعي عبر الإنترنت، وهو غير مفعّل في التطبيق بعد. ', ', and it is solved by the online AI, which is not switched on in the app yet. ', ', et il est résolu par l’IA en ligne, pas encore activée dans l’application. ', ', y lo resuelve la IA en línea, que aún no está activada en la aplicación. ', ', e é resolvido pela IA online, que ainda não está ativada na aplicação. ')
      + (pr ? '' : m ? T('كتابتك للرياضيات سليمة؛ جرّب حذف الكلام وترك المعادلة أو العملية وحدها.', 'Your maths is fine; try leaving only the equation or calculation, without the words.', 'Tes maths sont bien écrites ; essaie de ne laisser que l’équation ou le calcul.', 'Las matemáticas están bien; prueba a dejar solo la ecuación o la operación.', 'A matemática está bem; experimenta deixar só a equação ou a conta.') : T('إن عرفت المعادلة أو العملية المطلوبة فاكتبها وحدها لتُحلّ هنا فورًا.', 'If you know the equation or calculation, type it alone and it is solved here at once.', 'Si tu connais l’équation ou le calcul, écris-le seul : il est résolu ici tout de suite.', 'Si sabes la ecuación u operación, escríbela sola y se resuelve aquí al momento.', 'Se souberes a equação ou a conta, escreve-a sozinha e é resolvida aqui de imediato.'));
  };
})();
