// Fresh problems for the engine, never the same as the examples it was written with: every seed makes its own, and the same seed makes them again.
//   node random.mjs [seed] [count per kind]
// Each kind is built backwards from an answer that is known by construction; then it is told in other ways that mean the same (order, names, units, one more datum),
// with a wrong value, with one value forgotten, and changed by one number so that no such figure or value exists.
import { judge } from '../engine.js';
export function run(seed = 1, N = 40) {
  let s = seed * 7919 + 13; const R = () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const I = (a, b) => a + Math.floor(R() * (b - a + 1)), nz = (a, b) => { let x; do x = I(a, b); while (!x); return x; }, mix = L => { L = [...L]; for (let i = L.length - 1; i > 0; i--) { const j = I(0, i); [L[i], L[j]] = [L[j], L[i]]; } return L; }, f = x => Math.abs(x) < 1e-9 ? '0' : +x.toPrecision(9) + '';
  const P = (vars, given, want, bad) => ({ vars, given, want, bad });
  const KIND = {
    'algebra: linear system': () => { const x = nz(-12, 12), y = nz(-12, 12), a = nz(-6, 6), b = nz(-6, 6), c = nz(-6, 6); let d = nz(-6, 6); while (a * d === b * c) d = nz(-7, 9); return P({ x: 'real', y: 'real' }, [`(${a})*x + (${b})*y = ${a * x + b * y}`, `(${c})*x + (${d})*y = ${c * x + d * y}`], [['x', [x]], ['y', [y]]], { drop: 0 }); },
    'algebra: quadratic': () => { const p = I(-11, 11), q = I(-11, 11), a = nz(-4, 4); return P({ x: 'real' }, [`(${a})*x^2 + (${-a * (p + q)})*x + (${a * p * q}) = 0`], [['x', p === q ? [p] : [p, q]]]); },
    'algebra: rational equation with a forbidden value': () => { const p = nz(-9, 9); let q = nz(-9, 9); while (q === p) q = nz(-9, 9); return P({ x: 'real' }, [`(x^2 - (${p + q})*x + (${p * q}))/(x - (${p})) = 0`], [['x', [q]]]); },
    'algebra: exponential': () => { const b = I(2, 7), n = I(-3, 6), k = nz(1, 5); return P({ x: 'real' }, [`${k}*${b}^(x - ${k}) = ${k * b ** n}`], [['x', [n + k]]]); },
    'word: rectangle from perimeter and area': () => { const a = I(3, 30), b = I(1, a - 1); return P({ l: 'length', w: 'length' }, [`2*(l + w) = ${2 * (a + b)}`, `l*w = ${a * b}`, 'l > w'], [['l', [a]], ['w', [b]]], { hurt: [`l*w = ${Math.ceil((a + b) ** 2 / 4) + I(1, 9)}`, 1] }); },
    'word: ages': () => { const k = I(2, 5), x = I(4, 15), t = I(2, 9); return P({ a: 'count', b: 'count' }, [`a = ${k}*b`, `a + ${t} + b + ${t} = ${k * x + x + 2 * t}`], [['a', [k * x]], ['b', [x]]], { hurt: [`a + ${t} + b + ${t} = ${k * x + x + 2 * t + 1}`, 1], drop: 1 }); },
    'geometry: right triangle': () => { const [a, b, c] = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [20, 21, 29]][I(0, 4)].map(x => x * 1), k = I(1, 6); return P({ a: 'length', b: 'length', h: 'length' }, [`a = ${a * k}`, `h = ${c * k}`, 'a^2 + b^2 = h^2', 'h > a'], [['b', [b * k]], ['a*b/2', [a * b * k * k / 2]]], { hurt: [`h = ${a * k - I(1, 2)}`, 1], drop: 1 }); },
    'geometry: triangle from three sides': () => { const a = I(4, 20), b = I(4, 20), c = I(Math.abs(a - b) + 1, a + b - 1); return P({ A: 'real' }, [`tri(${a}, ${b}, ${c})`, `cos(A*deg) = (${b}^2 + ${c}^2 - ${a}^2)/(2*${b}*${c})`, '0 < A < 180'], [['A', [Math.acos((b * b + c * c - a * a) / (2 * b * c)) * 180 / Math.PI]]], { hurt: [`tri(${a}, ${b}, ${a + b + I(1, 6)})`, 0] }); },
    'geometry: chord and its distance': () => { const r = I(5, 25), h = I(1, r - 1); return P({ r: 'length', c: 'length', d: 'length' }, [`r = ${r}`, `c = ${f(2 * Math.sqrt(r * r - h * h))}`, 'chord(c, r)', '(c/2)^2 + d^2 = r^2'], [['d', [h]]], { hurt: [`c = ${2 * r + I(1, 9)}`, 1], drop: 0 }); },
    'geometry: cone': () => { const r = I(2, 12), h = I(2, 15); return P({ r: 'length', h: 'length', l: 'length', V: 'volume' }, [`r = ${r}`, `l = ${f(Math.hypot(r, h))}`, 'l^2 = r^2 + h^2', 'V = pi*r^2*h/3'], [['h', [h]], ['V', [Math.PI * r * r * h / 3]]], { drop: 1 }); },
    'calculus: derivative at a point': () => { const a = nz(-5, 5), b = nz(-5, 5), c = I(-3, 3), p = I(-3, 3); return P({}, [], [[`D((${a})*x^3 + (${b})*x^2 + (${c})*exp(x), x, ${p})`, [3 * a * p * p + 2 * b * p + c * Math.exp(p)]]]); },
    'calculus: definite integral': () => { const a = nz(-5, 5), b = nz(-5, 5), p = I(-3, 1), q = p + I(1, 4), F = x => a * x ** 3 / 3 + b * x * x / 2; return P({}, [], [[`I((${a})*x^2 + (${b})*x, x, ${p}, ${q})`, [F(q) - F(p)]]]); },
    'calculus: absolute maximum of a box': () => { const a = I(3, 20); return P({ x: 'length', V: 'volume' }, [`x = ARGMAX(t*(${2 * a} - 2*t)^2, t, 0, ${a})`, `V = x*(${2 * a} - 2*x)^2`], [['x', [a / 3]], ['V', [16 * a ** 3 / 27]]]); },
    'calculus: absolute minimum at an end': () => { const a = I(1, 4), b = a + I(1, 5); return P({}, [], [[`MIN(x^3 + x, x, ${-a}, ${b})`, [-(a ** 3) - a]], [`ARGMIN(x^3 + x, x, ${-a}, ${b})`, [-a]]]); },
    'limits': () => { const a = nz(-9, 9), k = nz(1, 7); return P({}, [], [[`L((x^2 - ${a * a})/(x - (${a})), x, ${a})`, [2 * a]], [`L((${k}*x^2 + x)/(x^2 + 1), x, inf)`, [k]]]); },
    'statics: two strings': () => { const u = I(2, 7) * 10, v = I(2, 7) * 10, W = I(5, 60), S = Math.sin((u + v) * Math.PI / 180); return P({ T: 'force', S: 'force', W: 'force' }, [`W = ${W}`, `T*cos(${u}*deg) = S*cos(${v}*deg)`, `T*sin(${u}*deg) + S*sin(${v}*deg) = W`], [['T', [W * Math.cos(v * Math.PI / 180) / S]], ['S', [W * Math.cos(u * Math.PI / 180) / S]]], { drop: 0 }); },
    'dynamics: braking': () => { const u = I(5, 40), a = I(1, 9); return P({ t: 'time', s: 'length' }, [`0 = ${u} - ${a}*t`, `s = ${u}*t - ${a}*t^2/2`], [['t', [u / a]], ['s', [u * u / (2 * a)]]], { hurt: [`0 = ${u} + ${a}*t`, 0] }); },
    'dynamics: thrown up, time in the air': () => { const u = I(5, 40); return P({ t: 'time' }, [`0 = ${u}*t - 9.8*t^2/2`, 't > 0'], [['t', [2 * u / 9.8]]]); },
    'statistics': () => { const L = Array.from({ length: I(5, 9) }, () => I(1, 30)), n = L.length, m = L.reduce((a, b) => a + b, 0) / n, v = L.reduce((a, b) => a + (b - m) ** 2, 0) / n, z = [...L].sort((a, b) => a - b); return P({}, [], [[`mean(${L})`, [m]], [`sd(${L})`, [Math.sqrt(v)]], [`median(${L})`, [n % 2 ? z[(n - 1) / 2] : (z[n / 2 - 1] + z[n / 2]) / 2]]]); },
    'probability': () => { const c = I(1, 30), a = c + I(0, 30), b = c + I(1, 100 - a); return P({ A: 'prob', B: 'prob', C: 'prob', U: 'prob' }, [`A = ${a / 100}`, `B = ${b / 100}`, `C = ${c / 100}`, 'U = A + B - C', 'C <= A', 'C <= B'], [['U', [(a + b - c) / 100]], ['1 - U', [1 - (a + b - c) / 100]]], { hurt: [`C = ${(Math.min(a, b) + I(1, 9)) / 100}`, 2], drop: 2 }); }
  };
  const score = {}, miss = [];
  for (const [kind, make] of Object.entries(KIND)) {
    const c = score[kind] = { same: [0, 0], wrong: [0, 0], part: [0, 0], never: [0, 0], few: [0, 0] };
    for (let i = 0; i < N; i++) {
      const p = make(), go = (o = {}) => judge({ vars: Object.entries(o.vars || p.vars).map(([v, is]) => ({ v, is })), given: o.given || p.given, want: (o.want || p.want).map(([e, v], i) => ({ ref: '' + i, e, v: v.map(f).join('; ') })) }), count = (k, ok, r, how) => { c[k][1]++; if (ok) c[k][0]++; else if (miss.length < 60) miss.push({ kind, how, r, p }); };
      // the same problem told in other ways: nothing may change
      const names = Object.keys(p.vars), other = Object.fromEntries(names.map((v, i) => [v, 'q' + (names.length - i)])), re = t => t.replace(/[A-Za-z]\w*/g, w => other[w] || w);
      for (const [how, o] of [['as told', {}], ['data in another order', { given: mix(p.given) }], ['other names', { vars: Object.fromEntries(names.map(v => [other[v], p.vars[v]])), given: p.given.map(re), want: p.want.map(([e, v]) => [re(e), v]) }], ['another unit in the question', { want: p.want.map(([e, v]) => [`1000*(${e})`, v.map(x => x * 1000)]) }], ['a datum that is not needed', { vars: { ...p.vars, zz: 'mass' }, given: [...p.given, `zz = ${I(2, 90)}`] }]]) { const r = go(o); count('same', r.state === 'valid', r, how); }
      { const k = I(0, p.want.length - 1), w = p.want.map((x, j) => j === k ? [x[0], x[1].map((v, n) => n ? v : v + (Math.abs(v) * .1 + 1) * (R() < .5 ? -1 : 1))] : x), r = go({ want: w }); count('wrong', /^(wrong|formal|extra|more)$/.test(r.want[k] && r.want[k].k) && r.want.every((x, j) => j === k || x.k === 'ok'), r, 'a wrong value'); }
      if (p.want.some(w => w[1].length > 1)) { const r = go({ want: p.want.map(([e, v]) => [e, v.slice(1)]) }); count('part', r.state === 'wrong', r, 'one value forgotten'); }
      if (p.bad && p.bad.hurt) { const r = go({ given: p.given.map((g, i) => i === p.bad.hurt[1] ? p.bad.hurt[0] : g) }); count('never', r.state !== 'valid' && (/impossible|none/.test(r.state) || r.state === 'open'), r, 'one number changed: impossible'); c.proved = (c.proved || 0) + /impossible|none/.test(r.state); }
      if (p.bad && 'drop' in p.bad) { const r = go({ given: p.given.filter((_, i) => i !== p.bad.drop) }); count('few', r.state === 'lack' || r.state === 'open', r, 'a datum missing'); c.told = (c.told || 0) + (r.state === 'lack'); }
    }
  }
  return { score, miss };
}
if (process.argv[1] === import.meta.filename) {
  const t = Date.now(), { score, miss } = run(+process.argv[2] || 1, +process.argv[3] || 40), T = {}; let bad = 0;
  for (const [k, c] of Object.entries(score)) { console.log(k.padEnd(52), Object.entries(c).filter(([, v]) => !Array.isArray(v) || v[1]).map(([n, v]) => Array.isArray(v) ? `${n} ${v[0]}/${v[1]}` : `${n} ${v}`).join('  ')); for (const [n, v] of Object.entries(c)) if (Array.isArray(v)) { (T[n] ||= [0, 0])[0] += v[0]; T[n][1] += v[1]; bad += v[1] - v[0]; } }
  console.log('all', JSON.stringify(T), Date.now() - t + ' ms'); if (process.env.V) for (const m of miss.slice(0, +process.env.V)) console.log(m.kind, '|', m.how, JSON.stringify(m.r).slice(0, 500), JSON.stringify(m.p).slice(0, 400)); process.exit(bad ? 1 : 0);
}
