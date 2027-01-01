// The deterministic side of the solver: plain calculation, no AI, no cost, no network. The AI understands a problem and explains it; what can be computed is computed again here.
//  audit(steps)   every numeric equality written in the steps is worked out again
//  judge(model)   the data of a problem written as relations are solved independently, and the state of the results follows from them
// Rule of the house: a doubt of this file is never shown as a fault. It says "wrong" or "impossible" only when it can prove it; everything else is "open".

/* ---------- a small calculator: text to a tree, tree to a number. No eval ---------- */
const FN1 = { sqrt: Math.sqrt, cbrt: Math.cbrt, abs: Math.abs, ln: Math.log, log: Math.log10, exp: Math.exp, sin: Math.sin, cos: Math.cos, tan: Math.tan, cot: x => 1 / Math.tan(x), sec: x => 1 / Math.cos(x), csc: x => 1 / Math.sin(x), asin: Math.asin, acos: Math.acos, atan: Math.atan, sinh: Math.sinh, cosh: Math.cosh, tanh: Math.tanh, floor: Math.floor, ceil: Math.ceil, sign: Math.sign, fact: n => { if (n < 0 || n > 170 || Math.abs(n - Math.round(n)) > 1e-9) return NaN; let r = 1; for (let i = 2; i <= Math.round(n); i++) r *= i; return r; } };
const perm = (n, r) => { if (r < 0 || n < r || r > 1000 || Math.abs(n - Math.round(n)) > 1e-9 || Math.abs(r - Math.round(r)) > 1e-9) return NaN; let v = 1; for (let i = 0; i < Math.round(r); i++) v *= n - i; return v; };
const sum = a => a.reduce((x, y) => x + y, 0), mean = a => sum(a) / a.length, vari = a => { const m = mean(a); return sum(a.map(x => (x - m) ** 2)) / a.length; };
const FN = {
  root: (x, n) => x < 0 && Math.round(n) % 2 ? -Math.pow(-x, 1 / n) : Math.pow(x, 1 / n), logb: (b, x) => Math.log(x) / Math.log(b), nCr: (n, r) => perm(n, r) / FN1.fact(r), nPr: perm, atan2: Math.atan2, hypot: Math.hypot, mod: (a, b) => ((a % b) + b) % b,
  min: Math.min, max: Math.max, gcd: (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b > 1e-9) [a, b] = [b, a % b]; return a; }, lcm: (a, b) => Math.abs(a * b) / FN.gcd(a, b),
  sum: (...a) => sum(a), mean: (...a) => mean(a), median: (...a) => { a.sort((x, y) => x - y); const n = a.length; return n % 2 ? a[(n - 1) / 2] : (a[n / 2 - 1] + a[n / 2]) / 2; }, range: (...a) => Math.max(...a) - Math.min(...a),
  mode: (...a) => { const c = new Map(); for (const x of a) c.set(x, (c.get(x) || 0) + 1); const m = Math.max(...c.values()), top = [...c].filter(x => x[1] === m); return top.length === 1 ? top[0][0] : NaN; },
  var: (...a) => vari(a), sd: (...a) => Math.sqrt(vari(a)), svar: (...a) => vari(a) * a.length / (a.length - 1), ssd: (...a) => Math.sqrt(vari(a) * a.length / (a.length - 1)),
  det: (...a) => { const n = Math.round(Math.sqrt(a.length)); if (n * n !== a.length || n > 5) return NaN; const go = M => M.length === 1 ? M[0][0] : M[0].reduce((s, v, i) => s + (i % 2 ? -v : v) * go(M.slice(1).map(r => r.filter((_, j) => j !== i))), 0); return go(Array.from({ length: n }, (_, i) => a.slice(i * n, i * n + n))); }
};
// the first argument is an expression, the second its letter: derivative at a point, second derivative, integral, limit, sum, greatest and least value on an interval
const FORM = { D: 3, D2: 3, I: 4, L: 3, S: 4, MAX: 4, MIN: 4, ARGMAX: 4, ARGMIN: 4 };
const CONST = { pi: Math.PI, e: Math.E, deg: Math.PI / 180, inf: Infinity };
export function parse(src) {
  const s = String(src); if (s.length > 600) throw new Error('long');
  const T = s.match(/\d+(?:\.\d+)?|\.\d+|[A-Za-z][A-Za-z0-9_]*|<=|>=|!=|[-+*/^(),=<>!]|\S/g) || []; let i = 0, deep = 0;
  const eat = x => T[i] === x ? (i++, true) : false, need = x => { if (!eat(x)) throw new Error('need ' + x); };
  const add = () => { let a = mul(); for (;;) if (eat('+')) a = ['+', a, mul()]; else if (eat('-')) a = ['-', a, mul()]; else return a; };
  const mul = () => { let a = un(); for (;;) if (eat('*')) a = ['*', a, un()]; else if (eat('/')) a = ['/', a, un()]; else if (T[i] && /^[A-Za-z(]/.test(T[i]) && /^[\d.)A-Za-z!]/.test(T[i - 1])) a = ['*', a, pow()]; else return a; };
  const un = () => { if (++deep > 200) throw new Error('deep'); const r = eat('-') ? ['neg', un()] : eat('+') ? un() : pow(); deep--; return r; };
  const pow = () => { let a = at(); while (eat('!')) a = ['f', 'fact', [a]]; return eat('^') ? ['^', a, un()] : a; };
  const at = () => {
    const t = T[i++]; if (t === undefined) throw new Error('end');
    if (t === '(') { const a = add(); need(')'); return a; }
    if (/^[\d.]/.test(t)) return ['n', +t];
    if (!/^[A-Za-z]/.test(t)) throw new Error('sign ' + t);
    if (T[i] === '(' && (FN1[t] || FN[t] || FORM[t])) { i++; const a = []; if (!eat(')')) { do a.push(add()); while (eat(',')); need(')'); } if (FORM[t] ? a.length !== FORM[t] || a[1][0] !== 'v' : FN1[t] ? a.length !== 1 : !a.length) throw new Error('args ' + t); return ['f', t, a]; }
    return t in CONST ? ['n', CONST[t]] : ['v', t];
  };
  let a = add(); if (i < T.length && /^(<=|>=|!=|=|<|>)$/.test(T[i])) { const R = [a], ops = []; while (i < T.length) { const o = T[i++]; if (!/^(<=|>=|!=|=|<|>)$/.test(o)) throw new Error('sign ' + o); ops.push(o); R.push(add()); } return ['rel', ops, R]; }
  if (i < T.length) throw new Error('rest ' + T[i]); return a;
}
export function vars(a, out = new Set(), hide = []) {
  if (!Array.isArray(a)) return out;
  if (a[0] === 'v') { if (!hide.includes(a[1])) out.add(a[1]); } else if (a[0] === 'f' && FORM[a[1]]) { vars(a[2][0], out, [...hide, a[2][1][1]]); a[2].slice(2).forEach(x => vars(x, out, hide)); }
  else if (a[0] === 'f') a[2].forEach(x => vars(x, out, hide)); else if (a[0] === 'rel') a[2].forEach(x => vars(x, out, hide)); else if (a[0] !== 'n') a.slice(1).forEach(x => vars(x, out, hide));
  return out;
}
let left = Infinity; // evaluations that one check may still use: a hard problem ends as "open", never as a long wait
export function val(a, E) {
  if (--left < 0) throw new Error('budget');
  switch (a[0]) {
    case 'n': return a[1]; case 'v': return a[1] in E ? E[a[1]] : NaN; case 'neg': return -val(a[1], E);
    case '+': return val(a[1], E) + val(a[2], E); case '-': return val(a[1], E) - val(a[2], E); case '*': return val(a[1], E) * val(a[2], E); case '/': return val(a[1], E) / val(a[2], E);
    case '^': { const x = val(a[1], E), n = val(a[2], E); if (x < 0 && a[2][0] === '/' && Math.abs(val(a[2][2], E) % 2) === 1) { const p = val(a[2][1], E), r = Math.pow(-x, n); return Math.abs(p % 2) === 1 ? -r : r; } return Math.pow(x, n); } // (-8)^(1/3) is real at school
    case 'f': {
      const [, n, A] = a; if (FN1[n]) return FN1[n](val(A[0], E)); if (FN[n]) return FN[n](...A.map(x => val(x, E)));
      const x = A[1][1], f = t => val(A[0], { ...E, [x]: t }), p = val(A[2], E), h = 1e-3 * Math.max(1, Math.abs(p));
      if (n === 'D') { const q = [-2, -1, 1, 2].map(k => f(p + k * h)), v = (q[0] - 8 * q[1] + 8 * q[2] - q[3]) / (12 * h); return Math.abs(v) <= 1e-14 * Math.max(...q.map(Math.abs)) / h ? 0 : v; } // smaller than the rounding of the values themselves: the slope is 0
      if (n === 'D2') return (-f(p - 2 * h) + 16 * f(p - h) - 30 * f(p) + 16 * f(p + h) - f(p + 2 * h)) / (12 * h * h);
      if (n === 'S') { const q = val(A[3], E); if (!(q - p < 1e4)) return NaN; let s = 0; for (let k = p; k <= q + 1e-9; k++) s += f(k); return s; }
      if (n === 'I') { const q = val(A[3], E); if (!isFinite(p) || !isFinite(q)) return NaN; const G = [[0, .5688888888888889], [.5384693101056831, .47862867049936647], [-.5384693101056831, .47862867049936647], [.9061798459386640, .23692688505618908], [-.9061798459386640, .23692688505618908]], go = N => { let s = 0; const w = (q - p) / N / 2; for (let i = 0; i < N; i++) for (const [u, v] of G) s += v * f(p + (2 * i + 1 + u) * w) * w; return s; }, u = go(20), v = go(47); return near(u, v, 1e-5) ? v : NaN; }
      if (/M(AX|IN)$/.test(n)) { // the absolute one: the whole interval with both ends, then finer round the best place
        let q = val(A[3], E), l = p, g = /MAX/.test(n) ? 1 : -1, at = NaN, best = -Infinity; if (!isFinite(l) || !isFinite(q) || q <= l) return NaN;
        for (let k = 0, a = l, b = q; k < 9; k++) { const N = k ? 40 : 1500, w = (b - a) / N; for (let j = 0; j <= N; j++) { const t = a + j * w, y = g * f(t); if (y > best) { best = y; at = t; } } if (!(best < 1e12)) return NaN; a = Math.max(l, at - w); b = Math.min(q, at + w); }
        return /ARG/.test(n) ? at : g * best;
      }
      const side = s => { const L = isFinite(p) ? [1e-3, 1e-4, 1e-5].map(d => f(p + s * d * Math.max(1, Math.abs(p)))) : [1e4, 1e5, 1e6].map(d => f(Math.sign(p) * d)); if (!L.every(isFinite)) return NaN; const lim = L[2] + (L[2] - L[1]) / 9; if (Math.abs(L[2]) > 1e4 && Math.abs(L[2]) > 5 * Math.abs(L[1])) return Math.sign(L[2]) * Infinity; return Math.abs(L[2] - L[1]) <= Math.abs(L[1] - L[0]) / 2 + 1e-7 ? lim : NaN; };
      if (!isFinite(p)) return side(1); const l = side(-1), r = side(1); return near(l, r, 1e-4) ? (l + r) / 2 : NaN;
    }
  }
  return NaN;
}
export const near = (a, b, t = 1e-6) => a === b || Math.abs(a - b) <= t * Math.max(1, Math.abs(a), Math.abs(b));

/* ---------- the arithmetic of the steps ---------- */
const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹', VULGAR = { '½': '(1/2)', '¼': '(1/4)', '¾': '(3/4)', '⅓': '(1/3)', '⅔': '(2/3)', '⅕': '(1/5)', '⅛': '(1/8)', '⅜': '(3/8)' };
const AR = [['جتا', 'cos'], ['ظتا', 'cot'], ['قتا', 'csc'], ['جا', 'sin'], ['ظا', 'tan'], ['قا', 'sec'], ['لو', 'log']];
const UNIT = '(?:مم|سم|ديسم|كم|متر|مترًا|أمتار|م|كيلومتر|جم|جرام|جرامًا|كجم|كيلوجرام|طن|ث|ثانية|ثوانٍ|دقيقة|دقائق|ساعة|ساعات|يوم|يومًا|أيام|نيوتن|داين|جول|إرج|وات|حصان|لتر|لترًا|مل|جنيه|جنيهًا|جنيهات|ريال|ريالًا|ريالات|درهم|درهمًا|دينار|دينارًا|قرش|وحدة|وحدات|mm|cm|dm|km|m|mg|kg|g|t|s|sec|min|h|hours?|days?|N|kN|J|kJ|W|kW|hp|Pa|L|l|ml|mL|cl|units?|AED|QR|SAR|KD|EGP)', TAIL = new RegExp('^([^]*?[\\d)!%i])\\s*(' + UNIT + '(?:\\s*(?:\\^\\([23]\\)|مربعة?|مكعبة?|squared|cubed))?(?:\\s*[./*]\\s*(?:س|د|' + UNIT + ')(?:\\^\\([23]\\))?)*|°)\\s*$');
// one side of a printed equality as text for the calculator; null when it is not a plain number
export function plain(t) {
  const ar = /[٠-٩]/.test(t); let s = ' ' + String(t).replace(/[\u200e\u200f\u061c\u2066-\u2069]/g, '').replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/٫/g, '.').replace(/٪/g, '%').replace(/[−–]/g, '-').replace(/[⋅·∙]/g, '*').replace(/[×✕]/g, '*').replace(/÷/g, '/').replace(/[½¼¾⅓⅔⅕⅛⅜]/g, c => VULGAR[c]) + ' ';
  if (/[±∓□…|[\]{}<>≤≥≠∫∑ΣΔ∞?☐_∠△:؛;]|\.\.|°\s*[\d.]|′|″/.test(s)) return null;
  s = s.replace(/(\d)[,٬](\d{3})(?!\d)(?=[^,]|$)/g, (m, a, b) => ar ? m : a + b); if (ar) s = s.replace(/(\d),(\d)/g, '$1.$2'); if (/[,،]/.test(s)) return null;
  s = s.replace(/(^|[^\d.])(\d{1,3})\s+(\d{1,2})\s*\/\s*(\d{1,3})(?![\d.])/g, (m, a, b, c, d) => +c < +d ? `${a}(${b}+${c}/${d})` : m).replace(/(\d)\s+(\(\d+\/\d+\))/g, '($1+$2)'); if (/\d\s+[\d.]/.test(s)) return null;
  s = s.replace(new RegExp('[' + SUP + ']+', 'g'), m => '^(' + [...m].map(c => SUP.indexOf(c)).join('') + ')').replace(/⁻/g, '?');
  for (const [a, b] of AR) s = s.replace(new RegExp('(^|[^\\u0621-\\u064A])' + a + '(?![\\u0621-\\u064A])', 'g'), '$1' + b); s = s.replace(/(^|[^\u0621-\u064A])ط(?![\u0621-\u064A])/g, '$1 pi ').replace(/π/g, ' pi ');
  s = s.replace(/∛/g, 'cbrt ').replace(/∜/g, '?').replace(/√/g, 'sqrt ').replace(/(sqrt|cbrt|sin|cos|tan|cot|sec|csc|log|ln)\s*(\d+(?:\.\d+)?)/g, '$1($2)').replace(/\blog\(/g, 'log(');
  if (/(sin|cos|tan|cot|sec|csc|log|ln)\s*[\^]/.test(s)) return null; // sin² 30 has its power on the name
  let unit = '', whole = false; const w = TAIL.exec(s); if (w && !(w[2] === '°' && /sin|cos|tan|cot|sec|csc/.test(s))) { s = w[1]; unit = w[2].replace(/\s+/g, ''); if (/[*\/]\s*\d*$/.test(s.replace(/[\d.]+$/, '')) && !/[)\d]$/.test(s)) return null; }
  if (/^[^%]*[\d)]\s*%\s*$/.test(s) && /[-+*\/]/.test(s)) { s = s.replace(/%\s*$/, ''); whole = true; }
  const deg = /°/.test(s) || unit === '°', pct = whole || /%/.test(s); s = s.replace(/(sin|cos|tan|cot|sec|csc)\s*\(([^()]*)°\s*\)/g, '$1(($2)*deg)').replace(/(sin|cos|tan|cot|sec|csc)\((\d+(?:\.\d+)?)\)\s*°/g, '$1($2*deg)').replace(/°/g, '');
  if (/(sin|cos|tan|cot|sec|csc)\((?!\(?[^()]*(?:deg|pi))/.test(s)) return null; // an angle without a unit
  s = s.replace(/(\d+(?:\.\d+)?)\s*%/g, '($1/100)').replace(/\)\s*(?=[\d(])/g, ')*').replace(/(\d)\s*(?=\()/g, '$1*').replace(/^\s*[a-z]+\*\(/i, '(');
  s = s.trim(); if (!s || /[^\d\s.+\-*/^()!a-z]/i.test(s) || /[a-z]/i.test(s.replace(/\b(sqrt|cbrt|sin|cos|tan|cot|sec|csc|log|ln|pi|deg)\b/g, ''))) return null;
  let v; try { v = val(parse(s), {}); } catch { return null; } if (!isFinite(v)) return null;
  const fine = Math.max(0, ...(s.match(/\d*\.\d+/g) || []).map(x => x.replace(/^[0.]+|\./g, '').length).filter(n => n > 3).map(n => 10 ** (1 - n))); const last = /(?:^|[^\d.])(\d+(?:\.(\d+))?)\s*$/.exec(s); // how many decimals are written, for a rounded value
  return { v: whole ? v / 100 : v, fine, unit, deg, pct, bare: /^-?\d+(\.\d+)?$/.test(s), dec: last && last[2] ? last[2].length : 0, pi: /\bpi\b/.test(s) };
}
export function audit(steps) {
  left = Infinity;
  const bad = [], all = (steps || []).map(x => String(x && x.m || '')).join('\n'), taa = /(?:^|[^\u0621-\u064A])ط²|(?:^|∴|أو|،)\s*ط\s*(?:=\s*(?!٣[٫,]١٤|(?:٢٢|\(٢٢\))\s*\/)|[<>≤≥])/m.test(all), /* ط is an unknown here, not the number π */ letters = new Set([...all.matchAll(/(?:^|[\s∴∵(+×−-])([A-Za-zم])\s*(?:=|≈|_)/gm)].map(m => m[1])); let n = 0; // a letter that has a value of its own is no unit
  (steps || []).forEach((st, i) => String(st && st.m || '').split('\n').forEach(line => {
    if (taa && /(?:^|[^\u0621-\u064A])ط(?![\u0621-\u064A])/.test(line) || /⇒|⟹|→|≡|mod/i.test(line) || (line.match(/[=≈≃]/g) || []).length > 12) return;
    const P = line.replace(/^[\s∴∵]+/, '').split(/([=≈≃])/); let prev = null;
    for (let k = 0; k < P.length; k += 2) {
      const cur = plain(P[k]), about = k && P[k - 1] !== '=';
      if (cur && prev && !letters.has(cur.unit) && !letters.has(prev.unit)) {
        if (about && !cur.dec || prev.unit && prev.unit !== cur.unit && (cur.unit || !cur.bare) || prev.deg !== cur.deg && (prev.pi || cur.pi)) { prev = cur; continue; } // a whole number after ≈ is an estimate; 2 m = 200 cm is a change of units
        n++; const half = q => q.bare && q.dec ? .51 * 10 ** -q.dec : 0, tol = Math.max(half(cur), half(prev), about ? Math.abs(cur.v) * 6e-3 : 0, cur.fine * Math.abs(cur.v), prev.fine * Math.abs(cur.v), 1e-9 * Math.max(1, Math.abs(cur.v)));
        const d = Math.abs(cur.v - prev.v), pc = (cur.pct || prev.pct) && (Math.abs(cur.v - prev.v / 100) <= tol || Math.abs(cur.v / 100 - prev.v) <= tol || Math.abs(cur.v * 100 - prev.v) <= tol * 100 || Math.abs(cur.v - 100 * prev.v) <= tol);
        if (d > tol && !pc) bad.push({ i, line: line.trim().slice(0, 200), a: P[k - 2].trim(), b: P[k].trim(), want: +prev.v.toPrecision(10), got: +cur.v.toPrecision(10) });
      }
      prev = cur;
    }
  }));
  return { n, bad };
}

/* ---------- the data as relations, solved without the AI ----------
   model = { vars: [{ v: 'r', is: 'length' }], given: ['a + b = 10', 'tri(a, b, c)', 'chord(7, r)'], want: [{ ref: '1', e: 'a*b', v: '24' }] }
   is: length area volume mass time speed force money count prob angle (of a triangle, in degrees) | real | free (a letter that stays a letter)
   v: the values that the solution claims, '3; -2' for several, 'none' for none; with a free letter a formula, or for an inequality its solution, 'x < 2 | x > 5' */
const POS = /^(length|area|volume|mass|money|size)$/, rand = seed => () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const holds = (a, b, op, t = 1e-6) => op === '=' ? near(a, b, t) : op === '!=' ? !near(a, b, t) : op === '<' ? a < b && !near(a, b, t) : op === '>' ? a > b && !near(a, b, t) : op === '<=' ? a <= b || near(a, b, t) : a >= b || near(a, b, t);
function rules(vs, given) { // equations and limits, each with the text it came from
  const eq = [], lim = [], put = (src, why) => { const a = parse(src); if (a[0] !== 'rel') throw new Error('no relation: ' + src); a[1].forEach((op, i) => (op === '=' ? eq : lim).push({ op, a: a[2][i], b: a[2][i + 1], why: why || { k: 'rel', src }, vars: [...vars(['rel', [op], [a[2][i], a[2][i + 1]]])] })); };
  for (const g of given) {
    const m = /^\s*(tri|chord|prob|len)\s*\(([^]*)\)\s*$/.exec(g), A = m && split(m[2]);
    if (m && m[1] === 'tri' && A.length === 3) for (const [a, b, c] of [[0, 1, 2], [1, 2, 0], [0, 2, 1]]) put(`(${A[a]}) + (${A[b]}) > (${A[c]})`, { k: 'tri', src: A });
    else if (m && m[1] === 'chord' && A.length === 2) put(`(${A[0]}) <= 2*(${A[1]})`, { k: 'chord', src: A });
    else if (m && m[1] === 'prob') for (const a of A) put(`0 <= (${a}) <= 1`, { k: 'prob', src: [a] });
    else if (m && m[1] === 'len') for (const a of A) put(`(${a}) > 0`, { k: 'length', src: [a] });
    else put(g);
  }
  for (const { v, is } of vs) {
    if (POS.test(is)) put(`${v} > 0`, { k: is, src: [v] }); else if (/^(time|speed|force)$/.test(is)) put(`${v} >= 0`, { k: is, src: [v] }); else if (is === 'prob') put(`0 <= ${v} <= 1`, { k: 'prob', src: [v] });
    else if (is === 'angle') put(`0 < ${v} < 180`, { k: 'angle', src: [v] }); else if (is === 'count') { put(`${v} >= 0`, { k: 'count', src: [v] }); lim.push({ op: 'int', a: ['v', v], b: ['n', 0], why: { k: 'count', src: [v] }, vars: [v] }); }
  }
  return { eq, lim };
}
const split = s => { const o = ['']; let d = 0; for (const c of s) { if (c === '(') d++; if (c === ')') d--; if (c === ',' && !d) o.push(''); else o[o.length - 1] += c; } return o.map(x => x.trim()); };
const test = (l, E, t) => l.op === 'int' ? near(val(l.a, E), Math.round(val(l.a, E)), 1e-6) : holds(val(l.a, E), val(l.b, E), l.op, t);
// every root of one equation in one letter; "all" is false when there may be more
function roots1(f, lo, hi) {
  const X = [], out = []; const cut = isFinite(lo) && isFinite(hi) && hi - lo < 1e5;
  if (cut) for (let i = 0; i <= 3000; i++) X.push(lo + (hi - lo) * i / 3000); else { for (let i = -900; i <= 900; i++) X.push(i / 9 + 1e-4); for (let k = -5; k <= 9; k += .04) X.push(10 ** k, -(10 ** k)); X.push(0); X.sort((a, b) => a - b); }
  const P = cut ? X : X.filter(x => x >= lo && x <= hi), Y = P.map(f), add = x => { if (out.every(r => !near(r, x, 1e-5))) out.push(Math.abs(x - Math.round(x)) < 1e-9 ? Math.round(x) : x); };
  for (let i = 0; i < P.length; i++) {
    if (Y[i] === 0 || cut && (!i || i === P.length - 1) && Math.abs(Y[i]) < 1e-9) { add(P[i]); continue; } if (!i || !isFinite(Y[i]) || !isFinite(Y[i - 1])) continue;
    if (Y[i] * Y[i - 1] < 0) { let a = P[i - 1], b = P[i], fa = Y[i - 1]; for (let k = 0; k < 90; k++) { const m = (a + b) / 2, y = f(m); if (y * fa <= 0) b = m; else { a = m; fa = y; } } const x = (a + b) / 2; if (Math.abs(f(x)) <= 1e-6 * Math.max(1, Math.abs(Y[i]), Math.abs(Y[i - 1]))) add(x); }
    else if (i > 1 && Math.abs(Y[i - 1]) <= Math.abs(Y[i]) && Math.abs(Y[i - 1]) <= Math.abs(Y[i - 2])) { let a = P[i - 2], b = P[i]; for (let k = 0; k < 120; k++) { const u = a + (b - a) / 3, v = b - (b - a) / 3; if (Math.abs(f(u)) < Math.abs(f(v))) b = v; else a = u; } const x = (a + b) / 2; if (Math.abs(f(x)) < 1e-10 * Math.max(1, Math.abs(Y[i]))) { const r = Math.round(x * 1e4) / 1e4; add(Math.abs(f(r)) < 1e-10 ? r : x); } }
  }
  return out;
}
const linear = (M, y) => { const n = y.length, A = M.map((r, i) => [...r, y[i]]); for (let c = 0; c < n; c++) { let p = c; for (let r = c + 1; r < n; r++) if (Math.abs(A[r][c]) > Math.abs(A[p][c])) p = r; if (Math.abs(A[p][c]) < 1e-14) return null; [A[c], A[p]] = [A[p], A[c]]; for (let r = 0; r < n; r++) if (r !== c) { const k = A[r][c] / A[c][c]; for (let j = c; j <= n; j++) A[r][j] -= k * A[c][j]; } } return A.map((r, i) => r[n] / r[i]); };
// proof that an equation has no root at all: it is a constant or a quadratic (seen at seven places) that never reaches 0
const never = f => { const q = [-2, 0, 3].map(f), a = (q[2] - q[1]) / 15 - (q[1] - q[0]) / 10, b = (q[1] - q[0]) / 2 + 2 * a, c = q[1]; return [q[0], q[1], q[2]].every(isFinite) && [-31, -7.3, 1.7, 88].every(x => near(f(x), a * x * x + b * x + c, 1e-9)) && (Math.abs(a) < 1e-12 ? Math.abs(b) < 1e-12 && Math.abs(c) > 1e-6 : b * b - 4 * a * c < -1e-3 * Math.max(b * b, Math.abs(4 * a * c))); };
// the range that an expression can never leave, whatever its unknown letters are: a proof that cos t = 2 or |x| + 5 = 2 has no solution
export function range(a, E = {}) {
  const all = [-Infinity, Infinity], fix = ([x, y]) => Number.isNaN(x) || Number.isNaN(y) ? all : [x, y];
  switch (a[0]) {
    case 'n': return [a[1], a[1]]; case 'v': return a[1] in E ? [E[a[1]], E[a[1]]] : all; case 'neg': { const [x, y] = range(a[1], E); return [-y, -x]; }
    case '+': case '-': { const [p, q] = range(a[1], E); let [u, v] = range(a[2], E); if (a[0] === '-') [u, v] = [-v, -u]; return fix([p + u, q + v]); }
    case '*': { const A = range(a[1], E), B = range(a[2], E), c = A.flatMap(x => B.map(y => x === 0 || y === 0 ? 0 : x * y)); return fix([Math.min(...c), Math.max(...c)]); }
    case '/': { const A = range(a[1], E), [u, v] = range(a[2], E); if (u <= 0 && v >= 0) return all; const c = A.flatMap(x => [x / u, x / v]); return fix([Math.min(...c), Math.max(...c)]); }
    case '^': { const n = range(a[2], E), [u, v] = range(a[1], E); if (n[0] !== n[1] || !(n[0] > 0) || n[0] % 2) return all; const c = [Math.abs(u) ** n[0], Math.abs(v) ** n[0]]; return [u <= 0 && v >= 0 ? 0 : Math.min(...c), Math.max(...c)]; }
    case 'f': { if (/^(sin|cos)$/.test(a[1])) return [-1, 1]; if (a[1] === 'sqrt') return [0, Infinity]; if (a[1] === 'exp') return [0, Infinity]; if (a[1] === 'abs') { const [u, v] = range(a[2][0], E); return [u <= 0 && v >= 0 ? 0 : Math.min(Math.abs(u), Math.abs(v)), Math.max(Math.abs(u), Math.abs(v))]; } return all; }
  }
  return all;
}
const apart = (q, E) => { const [a, b] = range(q.a, E), [c, d] = range(q.b, E), t = 1e-6 * Math.max(1, ...[a, b, c, d].filter(isFinite).map(Math.abs)); return a > d + t || c > b + t; };
// several equations at once: damped least squares from many starts, always the same ones
function rootsN(eqs, U, E, seed, most) {
  const R = rand(seed), res = x => { const e = { ...E }; U.forEach((u, i) => { e[u] = x[i]; }); return eqs.map(q => { const a = val(q.a, e), b = val(q.b, e); return (a - b) / Math.max(1, q.size || 1); }); }, norm = r => r.reduce((s, v) => s + v * v, 0), out = [];
  for (const q of eqs) q.size = 1;
  for (let s = 0; s < 90 && out.length < most; s++) {
    let x = U.map(() => (s % 5 ? 1 : R() < .5 ? -1 : 1) * 10 ** (R() * [1, 2, 1.5, 3, 2][s % 5])), r = res(x), c = norm(r), l = 1e-2; if (!isFinite(c)) continue;
    for (let k = 0; k < 80 && c > 1e-22; k++) {
      const J = U.map((_, i) => { const h = 1e-6 * Math.max(1, Math.abs(x[i])), y = [...x]; y[i] += h; const p = res(y); return p.map((v, j) => (v - r[j]) / h); });
      const A = U.map((_, i) => U.map((_, j) => J[i].reduce((t, v, n) => t + v * J[j][n], 0))), g = J.map(q => -q.reduce((t, v, n) => t + v * r[n], 0)); let ok = false;
      for (let t = 0; t < 8 && !ok; t++) { const d = linear(A.map((q, i) => q.map((v, j) => i === j ? v * (1 + l) + 1e-12 : v)), g); if (!d) { l *= 10; continue; } const y = x.map((v, i) => v + d[i]), p = res(y), n = norm(p); if (n < c) { x = y; r = p; c = n; l = Math.max(1e-12, l / 8); ok = true; } else l *= 6; }
      if (!ok) break;
    }
    if (eqs.every((q, i) => { const e = { ...E }; U.forEach((u, i) => { e[u] = x[i]; }); return near(val(q.a, e), val(q.b, e), 1e-7); }) && out.every(o => o.some((v, i) => !near(v, x[i], 1e-4)))) out.push(x.map(v => Math.abs(v - Math.round(v)) < 1e-7 ? Math.round(v) : v));
  }
  return out;
}
// all ways to fill in the letters. free = letters that nothing fixes
function fill(eq, lim, names, seed, whole = []) {
  const done = [], dead = []; let open = false; const work = [{ E: {}, eq }];
  while (work.length && done.length < 40) {
    const { E, eq } = work.pop(), left = []; let hit = null, broke = null;
    for (const q of eq) { const u = q.vars.filter(v => !(v in E)); if (!u.length) { const a = val(q.a, E), b = val(q.b, E); if (!isFinite(a) || !isFinite(b)) open = true; else if (!near(a, b, 2e-3) && !broke) broke = { q, a, b }; } else { left.push(q); if (u.length === 1 && !hit) hit = { q, u: u[0] }; } }
    if (broke) { dead.push({ E, ...broke }); continue; }
    if (hit) {
      let lo = -Infinity, hi = Infinity; // the limits of this letter that are plain numbers
      for (const l of lim) if (l.why.k === 'rel') for (const [x, y, o] of [[l.a, l.b, l.op], [l.b, l.a, { '<': '>', '>': '<', '<=': '>=', '>=': '<=' }[l.op]]]) if (x[0] === 'v' && x[1] === hit.u && y[0] !== 'v' && !vars(y).size) { const v = val(y, {}); if (/</.test(o)) hi = Math.min(hi, v); if (/>/.test(o)) lo = Math.max(lo, v); }
      const { a: qa, b: qb } = hit.q, own = [[qa, qb], [qb, qa]].find(([x, y]) => x[0] === 'v' && x[1] === hit.u && !vars(y).has(hit.u)), given = own && val(own[1], E); // the letter stands alone on one side
      const gap = x => { const e = { ...E, [hit.u]: x }; return val(hit.q.a, e) - val(hit.q.b, e); }, no = !own && (never(gap) || apart(hit.q, E)), r = no ? [] : own ? (isFinite(given) ? [given] : []) : roots1(gap, lo, hi);
      if (!r.length || r.length > 24) { if (!no) open = true; dead.push({ E, q: hit.q, none: 1, no }); continue; }
      for (const x of r.reverse()) work.push({ E: { ...E, [hit.u]: x }, eq: left.filter(q => q !== hit.q) }); continue;
    }
    if (left.length) {
      const U = [...new Set(left.flatMap(q => q.vars.filter(v => !(v in E))))]; if (U.length > 8) { open = true; continue; }
      // an equation in which one letter is only added or multiplied gives this letter; what is left is one equation in one letter
      const two = left.length === 2 && U.length === 2 && (() => { for (const [p, q] of [[0, 1], [1, 0]]) for (const [u, w] of [[0, 1], [1, 0]]) { const g = (i, x, y) => { const e = { ...E, [U[u]]: x, [U[w]]: y }; return val(left[i].a, e) - val(left[i].b, e); }, at = y => { const c = g(p, 0, y), m = g(p, 1, y) - c; return -c / m; }; if ([.7, 2.3, 11].every(y => { const c = g(p, 0, y), m = g(p, 1, y) - c; return isFinite(m) && Math.abs(m) > 1e-9 && near(g(p, 5.5, y), c + 5.5 * m, 1e-9); }) && never(y => g(q, at(y), y))) return true; } return false; })();
      if (two) { dead.push({ E, q: left.find(q => q.why) , none: 1, no: true }); continue; }
      const n = left.length < U.length && U.find(u => whole.includes(u)), more = n ? [1, 2, 3, 4, 5, 6, 8, 10, 12, 20, 40] : [0];
      const r = more.flatMap(k => rootsN(n ? [...left, { a: ['v', n], b: ['n', k] }] : left, U, E, seed, n ? 1 : left.length < U.length ? 12 : 8)); if (!r.length) { open = true; dead.push({ E, q: left[0], none: 1 }); continue; }
      for (const x of r) { const e = { ...E }; U.forEach((u, i) => { e[u] = x[i]; }); done.push({ E: e, loose: left.length < U.length }); } continue;
    }
    done.push({ E, loose: false });
  }
  for (const d of done) d.free = names.filter(v => !(v in d.E)); return { done, dead, open };
}
const truth = (src, E) => String(src).split('|').some(p => p.split('&').every(q => { const a = parse(q); return a[0] === 'rel' && a[1].every((o, i) => holds(val(a[2][i], E), val(a[2][i + 1], E), o)); }));
export function judge(m, seed = 7, budget = 3e6) {
  left = budget * .7; const out = { state: 'open', want: [], why: null }, vs = (m.vars || []).slice(0, 20), want = (m.want || []).slice(0, 24);
  try {
    for (const { v } of vs) if (!/^[A-Za-z]\w{0,11}$/.test(v) || v in CONST) throw new Error('name ' + v);
    const { eq, lim } = rules(vs, (m.given || []).slice(0, 40)), frees = vs.filter(x => x.is === 'free').map(x => x.v), used = new Set([...eq, ...lim].flatMap(q => q.vars));
    for (const w of want) { try { w.t = parse(w.e); } catch { w.t = null; } if (w.t) vars(w.t).forEach(v => used.add(v)); }
    for (const v of used) if (!vs.some(x => x.v === v)) throw new Error('unknown ' + v);
    // the data themselves: limits that hold only numbers
    let S; try { S = fill(eq, lim, [...used].filter(v => !frees.includes(v)), seed, vs.filter(x => x.is === 'count').map(x => x.v)); } catch (e) { if (e.message !== 'budget') throw e; S = { done: [], dead: [], open: true }; } // too long: only what needs no letter can still be compared
    left = Math.max(left, 0) + budget * .3;
    // a helper letter that comes out as a negative whole number is a change or a difference: no proof against the data
    const solo = v => want.some(w => w.t && w.t[0] === 'v' && w.t[1] === v), change = (l, E) => l.why.k === 'count' && l.op !== 'int' && !solo(l.vars[0]) && near(E[l.vars[0]], Math.round(E[l.vars[0]]), 1e-9);
    const split1 = d => { d.bad = lim.filter(l => l.vars.every(v => v in d.E)).filter(l => { const a = val(l.a, d.E), b = val(l.b, d.E); return isFinite(a) && isFinite(b) && !change(l, d.E) && !test(l, d.E, 2e-3) && !test(l, d.E, 1e-7); }); return d; };
    S.done.forEach(split1); const good = S.done.filter(d => !d.bad.length), odd = S.done.filter(d => d.bad.length);
    const say = d => ({ ...d.bad[0].why, a: +val(d.bad[0].a, d.E).toPrecision(6), b: +val(d.bad[0].b, d.E).toPrecision(6), op: d.bad[0].op });
    const claims = w => /^\s*none\s*$/i.test(w.v) ? [] : String(w.v).split(';').filter(x => x.trim()).map(x => { const a = parse(x); if (vars(a).size) throw new Error('letter'); return val(a, {}); });
    const letters = w => w.t && [...vars(w.t)].some(v => frees.includes(v) || !S.done.length || S.done.some(d => !(v in d.E))) && [...vars(w.t)].every(v => frees.includes(v));
    const others = w => { const L = []; for (const q of want) if (q !== w && q.t && q.t[0] !== 'rel') try { L.push(...claims(q)); } catch { /* a formula */ } return L; };
    for (const w of want) {
      const o = { ref: w.ref, k: 'open' }; out.want.push(o); if (!w.t) continue;
      try {
        if (w.t[0] === 'rel' || letters(w)) { // a formula, an identity, a solution set: compared at many places
          const L = [...new Set([...vars(w.t), ...(w.t[0] === 'rel' ? [] : vars(parse(w.v)))])], R = rand(seed); let n = 0, bad = null; const set = w.t[0] === 'rel', V = set ? null : parse(w.v);
          for (let i = 0; i < 900 && n < (set ? 600 : 40); i++) {
            const E = {}; L.forEach(v => { E[v] = set && i % 3 === 0 ? Math.round(R() * 40 - 20) : (R() * 2 - (set || i % 2 ? 1 : 0)) * (set ? [12, 60][i % 2] : 3); });
            if (!lim.filter(l => l.vars.every(v => v in E)).every(l => test(l, E))) continue;
            if (set) { const a = val(w.t[2][0], E), b = val(w.t[2][w.t[2].length - 1], E), edge = near(a, b, 1e-9); if (!isFinite(a) || !isFinite(b)) { if (Number.isNaN(a) || Number.isNaN(b)) { n++; if (truth(w.v, E)) { bad = E; break; } } continue; } n++; if (w.t[1].every((q, j) => holds(val(w.t[2][j], E), val(w.t[2][j + 1], E), q, edge ? 1e-7 : 1e-12)) !== truth(w.v, E)) { bad = E; break; } }
            else { const a = val(w.t, E), b = val(V, E); if (!isFinite(a) || !isFinite(b)) continue; n++; if (!near(a, b, 1e-4)) { bad = { ...E, _: [a, b] }; break; } }
          }
          if (bad) Object.assign(o, { k: 'wrong', at: bad }); else if (n >= 12) o.k = 'ok'; continue;
        }
        if (/^\s*lack\s*$/i.test(w.v)) { // claimed: the data do not fix it. Two values are the proof, one single value refutes it
          const u = [], V = [...vars(w.t)]; let gone = false; for (const d of good) { const x = val(w.t, d.E); if (!V.every(v => v in d.E)) gone = true; else if (isFinite(x) && u.every(y => !near(x, y, 1e-5))) u.push(x); }
          const loose = S.done.some(d => d.loose); if (gone || loose && u.length > 1) o.k = 'ok'; else if (V.length && u.length && !S.open && (!loose || u.length === 1 && good.length > 2)) Object.assign(o, { k: 'known', want: u.slice(0, 6).map(x => +x.toPrecision(7)) }); continue;
        }
        // a claimed value fits when it is the value, or its rounding as it is written; "near" = too close to call it wrong, too far to call it right
        const C = claims(w), dec = String(w.v).split(';').map(x => /^\s*-?\d*\.(\d+)\s*$/.exec(x)).map(m => m ? .51 * 10 ** -m[1].length : 0), at = L => { const u = []; for (const d of L) { const x = val(w.t, d.E); if (isFinite(x) && u.every(y => !near(x, y, 1e-5))) u.push(x); } return u.sort((a, b) => a - b); };
        const gap = (c, x) => { const d = Math.abs(c - x), m = Math.max(Math.abs(c), Math.abs(x)); return d <= Math.max(1e-9, 1e-4 * m, dec[C.indexOf(c)]) ? 2 : d <= Math.max(1e-2 * m, Number.isInteger(c) && Math.abs(x - Math.round(x)) > 1e-6 ? .51 : 0) ? 1 : 0; }, fits = (c, L) => L.some(x => gap(c, x)), exact = (c, L) => L.some(x => gap(c, x) === 2);
        const alone = !vars(w.t).size, G = alone && (!S.done.length && S.open || S.done.some(d => d.loose)) ? [val(w.t, {})].filter(isFinite) : at(good), O = at(odd), short = L => L.slice(0, 6).map(x => +x.toPrecision(7)); if (S.done.some(d => vars(w.t).size && [...vars(w.t)].some(v => !(v in d.E)))) { o.k = 'lack'; continue; }
        if (!alone && S.done.some(d => d.loose)) { if (G.length > 1) { o.k = 'lack'; o.two = short(G); } else if (G.length === 1 && good.length > 2 && C.length === 1 && exact(C[0], G)) o.k = 'ok'; continue; } // too few equations, but this value may still be fixed
        if (!G.length && !O.length) { if (S.dead.length && !S.open && !C.length) o.k = 'ok'; else if (S.dead.length && !S.open) o.k = 'none'; continue; }
        if (!C.length) { if (!G.length) o.k = 'ok'; else Object.assign(o, { k: 'wrong', want: short(G) }); continue; }
        if (C.every(c => fits(c, G))) { const Q = others(w), miss = G.filter(x => !C.some(c => fits(c, [x])) && !Q.some(c => fits(c, [x]))); Object.assign(o, miss.length ? { k: 'more', want: short(G) } : { k: C.every(c => exact(c, G)) ? 'ok' : 'open' }); }
        else if (G.length && w.t[0] === 'v' && G.every(x => C.some(c => exact(c, [x]))) && C.every(c => good.some(d => vs.some(q => q.v in d.E && near(d.E[q.v], c, 1e-6))))) o.k = 'ok'; // "the two numbers": every unknown in one list
        else if (!G.length && C.every(c => fits(c, O))) Object.assign(o, { k: 'formal', why: say(odd[0]) }); else if (G.length && C.every(c => fits(c, G) || fits(c, O))) Object.assign(o, { k: 'extra', want: short(G), why: say(odd[0]) });
        else Object.assign(o, G.length ? { k: 'wrong', want: short(G) } : { k: 'formal', why: say(odd[0]) });
      } catch (e) { if (e && e.message === 'budget') throw e; o.k = 'open'; }
    }
    const K = out.want.map(w => w.k), dead = S.dead.find(d => !d.none), hurt = !S.done.length && S.dead.map(split1).find(d => d.bad.length);
    if (hurt) { out.state = 'impossible'; out.why = say(hurt); out.want.forEach(w => { w.k = 'formal'; w.why = out.why; }); }
    else if (!S.done.length && !dead && !S.open && S.dead.length) out.state = K.length && K.every(k => k === 'ok') ? 'valid' : 'none', out.why = S.dead[0].q.why;
    else if (!S.done.length && dead && !S.open) { out.state = 'none'; out.why = { ...dead.q.why, a: +dead.a.toPrecision(6), b: +dead.b.toPrecision(6), op: '=' }; }
    else if (S.done.length && !good.length && !S.open && !S.done.some(d => d.loose)) { out.state = 'impossible'; out.why = say(odd[0]); }
    else if (K.some(k => /wrong|more|extra|known/.test(k))) out.state = 'wrong'; else if (K.includes('lack')) out.state = 'lack'; else if (K.length && K.every(k => k === 'ok')) out.state = 'valid';
  } catch (e) { out.err = String(e && e.message).slice(0, 60); }
  return out;
}

/* ---------- the model as the solver writes it: one statement on a line ----------
   let a, b: length  |  a + b = 10  |  want 1: a*b -> 24  |  plot: x^2 - 1, -3, 3 */
const KIND = 'length|area|volume|mass|time|speed|force|money|count|prob|angle|real|free', SAY = /^(?:let|want|plot)\b/i;
const pieces = row => { // several statements on one line; "8; 6" after an arrow stays one value
  const o = []; for (const p of row.split(/;|\.(?=\s|$)/).map(x => x.trim())) { if (!p) continue; const b = o[o.length - 1]; if (b && />\s*\S/.test(b) && /->/.test(b) && !SAY.test(p) && !/[=<>:]/.test(p)) o[o.length - 1] = b + '; ' + p; else o.push(p); } return o;
};
const bare1 = s => { s = s.trim(); while (/^\([^]*\)$/.test(s)) { let d = 0, i = 0; for (; i < s.length; i++) { if (s[i] === '(') d++; if (s[i] === ')' && !--d) break; } if (i < s.length - 1) break; s = s.slice(1, -1).trim(); } return s; };
export function model(text) {
  const m = { vars: [], given: [], want: [], plot: null, skip: 0, auto: 0, text: '' }, kept = []; let n = 0, T = String(text || '').slice(0, 9000).replace(/[−–]/g, '-').replace(/≤/g, '<=').replace(/≥/g, '>=').replace(/≠/g, '!=').replace(/×|·/g, '*').replace(/÷/g, '/').replace(/π/g, 'pi');
  if (/^\s*let\b[^:]*\be\b[^:]*:/m.test(T)) T = T.replace(/\be\b/g, 'e_'); // "e" is a length here, not 2.718
  T = T.replace(/(\d)\s*(?:km\/h|m\/s|cm|mm|km|kg|min)\b(?!\s*[(\^])/g, '$1');
  // the probability of an event is a name; the laws that hold for every two events come with it
  const P = new Map(), name = t => t.replace(/\s+/g, '').replace(/'/g, '_c'); if (/\bP\(\s*[A-Za-z]'?\s*\)\s*=\s*[\d.]/.test(T)) T = T.replace(/\bP\(\s*([A-Za-z]'?)\s*(?:(and|or|∩|∪)\s*([A-Za-z]'?)\s*)?\)/g, (_, a, op, b) => { const k = op ? (/or|∪/.test(op) ? 'or' : 'and') : '', v = 'P' + name(a) + (k ? k + name(b) : ''); P.set(v, { a, b, k }); return v; });
  // f(0) = 1 with a function that is not given by its rule: no relation of numbers, and never "f times 0"
  const told = new Set([...T.matchAll(/^\s*(?:let\s+)?([A-Za-z][\w\s,:]*):\s*(?:real|free|length|count|pos)/gim)].flatMap(x => x[1].split(/[\s,:]+/))), FN = [...new Set([...T.matchAll(/\bD\(\s*([A-Za-z])\s*,/g), ...T.matchAll(/\b([fgh])'*\(/g)].map(x => x[1]))].filter(v => !told.has(v)), isFn = FN.length ? new RegExp('\\b(?:' + FN.join('|') + ")'*\\(|\\bD\\(\\s*(?:" + FN.join('|') + ')\\s*,') : null;
  const read = l => { let k; if (isFn && !/^let\b/i.test(l) && isFn.test(l)) return 0;
    if (/^let\b/i.test(l) || new RegExp('^[A-Za-z]\\w*(?:\\s*,\\s*[A-Za-z]\\w*)*\\s*:\\s*(?:' + KIND + ')$', 'i').test(l)) { let any = 0; for (k of l.replace(/^let\s+/i, '').matchAll(new RegExp('([\\w\\s,]+?)\\s*:\\s*(' + KIND + ')\\b', 'gi'))) for (const v of k[1].split(/[\s,]+/).filter(v => v && v !== 'let')) { m.vars.push({ v, is: k[2].toLowerCase() }); any = 1; } return any; }
    if ((k = /^want\s+([^:]{1,20}?)\s*:\s*([^]+?)\s*->\s*([^]+)$/i.exec(l) || /^([\w.]{1,8})\s*:\s*([^]+?)\s*->\s*([^]+)$/.exec(l))) {
      for (const q of (k[2] + ' -> ' + k[3]).split(/&(?=[^&]*->)/)) {
        const [e, v] = q.split('->').map(x => x.trim()); if (!v) return 0; const E = split(bare1(e)), V = v.split(';').map(x => split(bare1(x)));
        if (E.length > 1) { const no = /^none$/i.test(v); if (!no && V.some(x => x.length !== E.length)) return 0; E.forEach((e, i) => m.want.push({ ref: k[1], e, v: no ? 'none' : V.map(x => x[i]).join('; ') })); } else m.want.push({ ref: k[1], e, v });
      } return 1;
    }
    if ((k = /^plot\s*:\s*([^]+)$/i.exec(l))) { const a = split(k[1]); try { const f = parse(a[0]), lo = val(parse(a[1]), {}), hi = val(parse(a[2]), {}), V = [...vars(f)]; if (V.length < 2 && (!V.length || V[0] === 'x') && lo < hi && hi - lo < 1e4) m.plot = { e: a[0], lo, hi }; } catch { /* no graph then */ } return 1; }
    if (/[A-Za-z]{2,}\s+[A-Za-z]{2,}/.test(l)) return 0; if (!/^(?:tri|chord|prob|len)\s*\(/.test(l)) try { if (parse(l)[0] !== 'rel') return 0; } catch { return 0; }
    m.given.push(l); return 1;
  };
  for (const l of T.split('\n').flatMap(pieces).slice(0, 90)) { n++; if (read(l)) kept.push(l); else m.skip++; }
  m.text = kept.join('\n'); if (!n) return null;
  for (const [v, { a, b, k }] of P) { if (!m.vars.some(x => x.v === v)) m.vars.push({ v, is: 'prob' }); if (k && P.has('P' + name(a)) && P.has('P' + name(b))) { const [x, y, i, u] = ['P' + name(a), 'P' + name(b), 'P' + name(a) + 'and' + name(b), 'P' + name(a) + 'or' + name(b)]; if (k === 'and') m.given.push(`${v} <= ${x}`, `${v} <= ${y}`); else if (P.has(i)) m.given.push(`${u} = ${x} + ${y} - ${i}`); } }
  // a letter without its kind; and a letter called free although the equations fix its number
  const of = t => { try { return vars(parse(t)); } catch { return new Set(); } }, inEq = new Set(m.given.filter(g => /[^<>!]=|^=/.test(g)).flatMap(g => [...of(g)])), all = new Set([...m.given.flatMap(g => { const k = /^\s*(?:tri|chord|prob|len)\s*\(([^]*)\)\s*$/.exec(g); return k ? split(k[1]).flatMap(x => [...of(x)]) : [...of(g)]; }), ...m.want.flatMap(w => [...of(w.e)])]);
  for (const v of all) if (!m.vars.some(x => x.v === v)) { m.vars.push({ v, is: inEq.has(v) ? 'real' : 'free' }); m.auto++; }
  for (const w of m.want) if (!/[A-Za-z]/.test(w.v.replace(/none|lack|sqrt|cbrt|pi|ln|log|exp|sin|cos|tan|deg/gi, ''))) { let t; try { t = parse(w.e); } catch { continue; } if (t[0] !== 'rel') for (const v of vars(t)) for (const x of m.vars) if (x.v === v && x.is === 'free' && inEq.has(v)) { x.is = 'real'; m.auto++; } }
  return m;
}
// the zeros and turning points of a graph, computed from its own equation, so that no marked point can lie beside the curve
export function points(p) {
  const f = parse(p.e), y = t => val(f, { x: t }), d = t => (y(t + 1e-4) - y(t - 1e-4)) / 2e-4, tidy = v => +(Math.abs(v - Math.round(v)) < 1e-6 ? Math.round(v) : v).toFixed(4) + 0; left = 6e6; const at = [];
  try { for (const g of [y, d]) { const r = roots1(g, p.lo, p.hi); if (r.length <= 8) at.push(...r); } } catch { return []; }
  if (p.lo <= 0 && p.hi >= 0) at.push(0); return [...new Map(at.map(x => [tidy(x), y(x)]).filter(q => isFinite(q[1])).map(([x, v]) => [x, [x, tidy(v)]])).values()].sort((a, b) => a[0] - b[0]).slice(0, 12);
}
const LAT = t => String(t || '').replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/٫/g, '.');
// numbers of the problem that the model does not use (without the numbers of parts and the printed choices)
export function unused(problem, text) {
  const has = new Set((String(text || '').replace(/^want\s+[^:]*:/gm, '').match(/\d+(?:\.\d+)?/g) || []).map(Number)), P = LAT(problem).replace(/(\d)[ \u00a0\u202f](\d{3})(?!\d|\.\d)/g, '$1$2').replace(/(?:شكل|رقم|figure|fig\.)\s*\(?\s*\d{1,3}\s*\)?/gi, '').replace(/^\s*\(?(?:[أابجدهو]ـ?|[A-Ha-h])\s?[).][^\n]*$/gm, m => /[أابجدهوa-h]ـ?\s?[).][^\n]*[أابجدهوa-h]ـ?\s?[).]/i.test(m) || m.length < 40 ? '' : m).replace(/^\s*\(?\d{1,2}\s?[).\-–](?=\s)/gm, '').replace(/(\d),(\d{3})(?!\d)/g, '$1$2').replace(/(\d),(\d)/g, '$1.$2');
  const pct = /[%٪]|بالمئة|بالمائة/.test(problem), units = new Set((LAT(problem).match(/(?<![\u0621-\u064A])(?:مم|(?:بال|ال)(?:ملل?يمتر|سنتيمتر|متر|كيلومتر|جرام|دقائق|ساعات|ثواني)|ملل?يمتر|سم|ديسم|كم|متر|م|جم|كجم|جرام|كيلوجرام|طن|ث|ثانية|دقيقة|دقائق|ساعة|ساعات|لتر|مل|سنتيمتر|كيلومتر|شهر|شهور|أشهر|سنة|سنوات)(?![\u0621-\u064A])|(?<![A-Za-z])(?:mm|cm|dm|km|m|g|kg|t|s|min|h|hours?|minutes?|seconds?|L|ml|mL|months?|years?)(?![A-Za-z])/g) || [])), turned = pct || units.size > 1, TURN = [...(pct ? [.01] : []), ...(units.size > 1 ? [10, 100, 1e3, 1e4, 1e6, 60, 3600, 3.6, 12] : [])]; // the same quantity in another unit
  return [...new Set((P.match(/\d+(?:\.\d+)?/g) || []).map(Number))].filter(n => !has.has(n) && !(turned && [...has].some(h => n && h && TURN.some(k => near(h, n * k, 1e-9) || near(h * k, n, 1e-9)) || pct && (near(h, 1 + n / 100, 1e-9) || near(h, 1 - n / 100, 1e-9)))));
}

/* ---------- what the problem orders: a number is not the answer to every question ---------- */
const ORDER = {
  prove: /برهن|[اأ]ثبت|بر[ّ]?هن|prove\b|show that|démontr|montrer que|demuestr|demonstr|mostr[ae] que/i,
  explain: /عل[ّ]?ل|فس[ّ]?ر|بر[ّ]?ر|لماذا|اذكر السبب|\bwhy\b|explain|justify|give a reason|pourquoi|justifie|expliqu|por qué|justifica|explica|porqu[eê]/i,
  check: /تحقق|هل .{2,80}[؟?]|verify|\bcheck (?:that|whether|if)|is it true|vérifi|comprueba|verifica/i,
  compare: /قارن|compare|comparer|compara/i, draw: /ارسم|م[َ]?ث[ّ]?ل(?:ْ|ي)? .{0,40}بياني|draw|sketch|plot|graph (?:the|of)|tracer|trace (?:la|le)|dibuja|representa gráf|desenha|esboça/i,
  all: /جميع (?:ال)?(?:حلول|قيم|الحالات)|كل (?:ال)?(?:حلول|قيم|الحالات)|جميع الحلول|all (?:the )?(?:possible )?(?:solutions|values|cases)|toutes les|todos los valores|todas las soluciones|todos os valores|todas as soluções/i,
  extreme: /أكبر|أصغر|القيم(?:ة|تين)? (?:العظمى|الصغرى|القصوى)|عظمى|صغرى|maximum|minimum|greatest|largest|least|smallest|maximal|minimal|máxim|mínim/i, discuss: /ناقش|discuss|discut/i
};
const CALCULUS = /مشتق|اشتقاق|تفاضل|عظمى مطلقة|derivat|dérivé|differentiat/i;
export const orders = p => Object.keys(ORDER).filter(k => ORDER[k].test(String(p || '')));
const wordy = t => (String(t || '').match(/[\u0621-\u064A\u064B-\u0652]{3,}|[A-Za-zÀ-ÿ]{3,}/g) || []).length;
// what the solution owes to the order and does not show; only what can be seen for certain
export function owes(problem, x) {
  const O = orders(problem), all = [...(x.steps || []), ...(x.cases || []).flatMap(c => c.steps || [])], out = [], R = (x.results || []), text = all.map(s => s.t + ' ' + s.m).join(' ') + ' ' + R.map(r => [r.n, r.v, r.c].join(' ')).join(' ') + ' ' + (x.answer || '');
  if (x.warn && x.warn.k === 'missing' || (x.cases || []).length) return out;
  if (O.includes('prove') && (all.length < 2 || all.filter(s => wordy(s.t)).length < 1)) out.push('The problem asks for a proof. Show the chain of statements, each with its reason, that ends in the relation to prove.');
  if (O.includes('explain') && wordy(text) < 6) out.push('The problem asks why. Give the reason in words, not only the result.');
  if (O.includes('compare') && !/[<>=]|أكبر|أصغر|يساوي|تساوي|greater|less|equal|larger|smaller|more|plus|moins|mayor|menor|igual|maior/i.test(text)) out.push('The problem asks for a comparison. Say which is greater, or that they are equal.');
  if (O.includes('extreme') && CALCULUS.test(problem + text) && /\b[df]\s*′|′\s*\(|dy\/dx|دص\/دس/.test(text) && !/[<>≤≥]|تزايد|تناقص|increas|decreas|croissant|décroissant|crecient|decrecient|crescent|عند الطرف|الأطراف|endpoint|bornes|extremos/i.test(text)) out.push('The greatest or least value is shown only at a critical point. Prove that it is the absolute one: the sign of the derivative on both sides, or the values at the ends of the interval.');
  return out;
}
/* ---------- the branch, for the budget and the statistics ---------- */
const BRANCH = [['calculus', /∫|تكامل|مشتق|اشتق|(?<![\u0621-\u064A])نهـ?ـ?ا(?![\u0621-\u064A])|نهاي[ةه]|integra|derivat|dérivé|\blim|d\/dx|dy\/dx|′/i], ['mechanics', /نيوتن|ث كجم|عجل[ةه]|احتكاك|عزم|محصل[ةه]|بكر[ةه]|قوتان|\bnewton|friction|accelerat|velocity|\d\s*N\b|resultant|pulley|tension/i], ['stats', /احتمال|انحراف|وسيط|منوال|تباين|الوسط الحسابي|متوسط|توافيق|تباديل|عين[ةه]|probab|deviation|median|mean\b|average|variance|dice|estad|estat/i], ['geometry', /∠|△|مثلث|دائر|زاوي|مماس|وتر|مستطيل|مربع|مضلع|مخروط|هرم|كر[ةه]|أسطوان|محيط|مساح|حجم|triangle|circle|cercle|círculo|angle|ángulo|chord|polygon|rectangle|square|cone|pyramid|sphere|cylinder|perimeter|area|volume/i], ['trig', /جا |جتا|ظا |ظتا|\bsin|\bcos|\btan/i], ['algebra', /[=<>≤≥].*[xyzسصعن]|[xyzسصع].*[=<>≤≥]|معادل|متباين|مصفوف|equation|inequal|matri|لو|log|متتابع|sequence/i]];
export const branch = p => (BRANCH.find(([, r]) => r.test(String(p || ''))) || ['numbers'])[0];
