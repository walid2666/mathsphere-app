/* CURVES, THE REGIONS BETWEEN THEM AND THE SOLIDS THEY MAKE (Walid, 2027-01-01): a region is data first and a picture afterwards.
   rule   = { f, e, v: has x in it, c: its value when it has none }            an expression as a function, and as the text that the drawing reads
   zone   = { top, low: rules, t: their names, a, b, cuts: [[x, y]], area }    the region between two graphs (one of them may be the x axis) from x = a to x = b
   solid  = { zone, axis: 'x' | 'y', at, a, b, out(u), in(u), vol, cut: { u, R, r } }   the zone turned about a line; out and in = the radii of its cross-section
   The boundaries come from the problem, the limits are worked out here, and the area or the volume (or the limits) has to be the one of the solution, or there is no drawing.
   Nothing here knows a particular problem. Used by plan.js and the app (server/tests/sync.mjs). */
const UP = { '⁰': 0, '¹': 1, '²': 2, '³': 3, '⁴': 4, '⁵': 5, '⁶': 6, '⁷': 7, '⁸': 8, '⁹': 9, '⁻': '-' };
const CALL = { sin: Math.sin, cos: Math.cos, tan: Math.tan, ln: Math.log, log: Math.log10, exp: Math.exp, sqrt: Math.sqrt, abs: Math.abs }, ARAB = { 'جتا': 'cos', 'جا': 'sin', 'ظا': 'tan', 'لو': 'log' };

/* ---------- an expression ---------- */
export const west3 = s => String(s == null ? '' : s).replace(/[٠-٩]/g, c => '٠١٢٣٤٥٦٧٨٩'.indexOf(c)).replace(/٫/g, '.').replace(/[−–]/g, '-').replace(/[\u200e\u200f\u2066-\u2069\u0640\u064B-\u0652]/g, '');
/* more = 1: the letters y and z (ص, ع) are variables too; then f takes (x, y, z) and vars names the letters that stand in the text */
export function rule(text, more) {
  let yv = 0, zv = 0; const vars = new Set(), s = west3(text).replace(/log[_ ]?\(?([₂₃₅]|(?<=_\(?)\d+)\)?/g, (m, b) => 'log#' + ('₂₃₅'.includes(b) ? { '₂': 2, '₃': 3, '₅': 5 }[b] : b) + '#').replace(/[صع]/g, c => more ? (c === 'ص' ? 'y' : 'z') : c).replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻]+/g, m => '^(' + [...m].map(c => UP[c]).join('') + ')').replace(/لو(?:_?\(?ه\)?)(?=\s*[(|س])/g, 'ln').replace(/جتا|جا|ظا|لو/g, m => ' ' + ARAB[m]).replace(/[×·⋅]/g, '*').replace(/÷/g, '/').replace(/π|\bpi\b/gi, 'π').replace(/س/g, 'x').replace(/\[/g, '(').replace(/\]/g, ')').trim();
  if (!s || s.length > 120) return null; let i = 0, vary = false; const skip = () => { while (s[i] === ' ') i++; }, peek = () => { skip(); return s[i] || ''; };
  const node = (f, e, k) => ({ f, e, k }), wrap = (n, k) => n.k < k ? `(${n.e})` : n.e; // k: 1 a sum, 2 a product, 3 a power, 4 an atom
  const sum = () => { let a = product(); for (;;) { const c = peek(); if (c !== '+' && c !== '-') return a; i++; const l = a, r = product(); a = node(c === '+' ? x => l.f(x) + r.f(x) : x => l.f(x) - r.f(x), `${l.e}${c}${wrap(r, 2)}`, 1); } };
  const product = () => { let a = sign(); for (;;) { const c = peek(), l = a; if (c === '*' || c === '/') { i++; const r = sign(); a = node(c === '*' ? x => l.f(x) * r.f(x) : x => l.f(x) / r.f(x), `${wrap(l, 2)}${c}${wrap(r, 3)}`, 2); } else if (/[\dxeπ√(a-z]/i.test(c) && c !== '#') { const r = power(); a = node(x => l.f(x) * r.f(x), `${wrap(l, 2)}*${wrap(r, 3)}`, 2); } else return a; } };
  const sign = () => { const c = peek(); if (c === '-') { i++; const r = sign(); return node(x => -r.f(x), `-${wrap(r, 2)}`, 1); } if (c === '+') { i++; return sign(); } return power(); };
  const power = () => { const a = atom(); if (peek() !== '^') return a; i++; const r = sign(); return node(x => Math.pow(a.f(x), r.f(x)), `${wrap(a, 4)}^${/^\d+$/.test(r.e) ? r.e : `(${r.e})`}`, 3); };
  const inside = close => { const a = sum(); if (peek() !== close) throw 0; i++; return a; };
  // «ln 2», «sin 2x», «√3»: without brackets a function takes the numbers and letters that follow it
  const argument = () => { const c = peek(); if (c === '(') { i++; return inside(')'); } let a = simple(); while (/[\dxπ]/.test(s[i] || '')) { const l = a, r = simple(); a = node(x => l.f(x) * r.f(x), `${wrap(l, 2)}*${r.e}`, 2); } return a; };
  const simple = () => { const a = atom(); if (peek() !== '^') return a; i++; const r = atom(); return node(x => Math.pow(a.f(x), r.f(x)), `${wrap(a, 4)}^(${r.e})`, 3); };
  const call = n => { let p = null; if (peek() === '^') { i++; p = atom(); } const a = argument(), f = CALL[n], g = node(x => f(a.f(x)), `${n}(${a.e})`, 4); return p ? node(x => Math.pow(g.f(x), p.f(x)), `${g.e}^(${p.e})`, 3) : g; };
  const atom = () => {
    const c = peek(), m = /^\d+(?:\.\d+)?/.exec(s.slice(i)); if (m) { i += m[0].length; const v = +m[0]; return node(() => v, m[0], 4); }
    if (c === '(') { i++; const a = inside(')'); return node(a.f, `(${a.e})`, 4); } if (c === '|') { i++; const a = inside('|'); return node(x => Math.abs(a.f(x)), `abs(${a.e})`, 4); } if (c === '√') { i++; const a = argument(); return node(x => Math.sqrt(a.f(x)), `sqrt(${a.e})`, 4); } if (c === 'π') { i++; return node(() => Math.PI, 'pi', 4); }
    const lg = /^log#(\d+)#/.exec(s.slice(i)); if (lg) { i += lg[0].length; const a = argument(), b = +lg[1]; return node(x => Math.log(a.f(x)) / Math.log(b), `(ln(${a.e})/ln(${b}))`, 4); } if (more && /[yzYZ]/.test(c) && !/[a-wyz]/i.test(s[i + 1] || '')) { i++; const k = c.toLowerCase(); vars.add(k); return node(() => k === 'y' ? yv : zv, k, 4); }
    const w = /^(?:sin|cos|tan|ln|log|exp|sqrt|abs)(?![a-z]{2})/i.exec(s.slice(i)); if (w) { i += w[0].length; return call(w[0].toLowerCase()); }
    if (/[xX]/.test(c) && !/[a-wyz]/i.test(s[i + 1] || '')) { i++; vary = true; vars.add('x'); return node(x => x, 'x', 4); } if (c === 'e' && !/[a-wyz]/i.test(s[i + 1] || '')) { i++; return node(() => Math.E, 'e', 4); } throw 0;
  };
  try { const a = sum(); if (peek()) return null; const e = a.e.replace(/\(\(([^()]*)\)\)/g, '($1)'); return { f: more ? (x, y = 0, z = 0) => { yv = y; zv = z; return a.f(x); } : a.f, e, v: vary, vars, c: vary || vars.size ? NaN : a.f(0) }; } catch { return null; }
}
/* the longest beginning of a text that is an expression: «x² − 4 and the line …» gives x² − 4 */
function reads(t) { t = t.split(/\n|[،؛;:؟?]|,(?!\d)|\.(?!\d)|=|≤|≥|<|>/)[0].slice(0, 90); const ends = [...t.matchAll(/(?=\s)|$/g)].map(m => m.index).filter(Boolean).reverse(); for (const n of ends) { const s = t.slice(0, n).trim().replace(/[+\-*/^(]+$/, '').replace(/\s+(?:و|a|y|e|et)$/, ''), r = s && rule(s); if (r) return { ...r, t: s }; } return null; }

/* ---------- what the problem names ---------- */
const DEF = /(?<![A-Za-z\u0621-\u064A])((?:y|ص)(?:\s*[₁₂₃1-3])?|[fghFGHدرقه]\s*[₁₂]?\s*\(\s*[xXس]\s*\))\s*(\^2|²)?\s*=\s*/g;
export function graphs(problem) { // the functions in their order, each once; «y² = 4x» is two halves
  const q = west3(problem), F = []; for (const m of q.matchAll(DEF)) { const r = reads(q.slice(m.index + m[0].length)); if (!r) continue; const n = m[1].replace(/\s/g, ''); const put = (z, half) => { if (!F.some(g => same(g.f, z.f))) F.push({ ...z, n, half, i: m.index }); };
    if (m[2]) { if (r.v) { put({ ...r, t: `${n}² = ${r.t}`, f: x => Math.sqrt(r.f(x)), e: `sqrt(${r.e})` }, 1); put({ ...r, t: '', f: x => -Math.sqrt(r.f(x)), e: `-sqrt(${r.e})` }, 2); } } else put({ ...r, t: `${n} = ${r.t}` }, 0); }
  // a circle or an ellipse about the origin: its upper and its lower half
  for (const m of q.matchAll(/[xXس]\s*(?:\^2|²)\s*(?:\/\s*(\d+(?:\.\d+)?))?\s*\+\s*[yYص]\s*(?:\^2|²)\s*(?:\/\s*(\d+(?:\.\d+)?))?\s*=\s*(\d+(?:\.\d+)?)/g)) { const A = +(m[1] || 1) * +m[3], B = +(m[2] || 1) * +m[3], e = `sqrt(${B}-${+(B / A).toFixed(8)}*x^2)`, f = x => Math.sqrt(Math.max(-1, B - B / A * x * x) < 0 && B - B / A * x * x > -1e-9 ? 0 : B - B / A * x * x); F.push({ f, e, v: true, c: NaN, n: 'y', t: m[0], half: 1, i: m.index }, { f: x => -f(x), e: '-' + e, v: true, c: NaN, n: 'y', t: '', half: 2, i: m.index }); }
  // «د(س) = س² + ٣ إذا كان س < −١ ، د(س) = ٢ − س …»: branches, or a rule on a part of the line only; no graph on the whole line
  const twice = F.some((g, i) => /\(/.test(g.n) && F.some((h, k) => k < i && h.n === g.n)), piece = twice || [...q.matchAll(DEF)].some(m => COND.test(q.slice(m.index + m[0].length, m.index + m[0].length + 90).split(/\n|[.؛;]\s/)[0])); if (piece) F.forEach(g => { g.piece = 1; });
  return F;
}
const COND = /(?:إذا كان|إذا كانت|عندما|لكل|حيث|when|\bif\b|\bfor\b|\bsi\b|\bse\b|\bpour\b|\bpara\b|[,،]|\{)\s*(?:-?[\d.]+\s*[<≤]\s*)?[xXس]\s*[<>≤≥∈]/;
const same = (f, g) => { let n = 0; for (const x of [-7.3, -3.1, -1.2, -.4, .3, .8, 1.7, 2.9, 4.6, 8.2]) { const a = f(x), b = g(x); if (Number.isFinite(a) !== Number.isFinite(b)) return false; if (Number.isFinite(a)) { n++; if (Math.abs(a - b) > 1e-7 * (1 + Math.abs(a))) return false; } } return n > 0; };
export const sameRule = same;
const walls = q => { const X = []; for (const m of q.matchAll(/(?<![\d^)(+\-*/]\s*)(?<![\w\u0621-\u064A])[xXس]\s*=\s*(-?\s*(?:ln\s*\d+|[\dπ√e][^\s,،؛;.\n]*(?:\.\d+)?))/g)) { const r = rule(m[1].replace(/و$/, '')); if (r && !r.v && Number.isFinite(r.c) && !X.some(v => Math.abs(v - r.c) < 1e-9)) X.push(r.c); } return X; };

/* ---------- numbers ---------- */
export const integral = (f, a, b) => { const n = 800, h = (b - a) / n; let s = 0; for (let i = 0; i <= n; i++) { let y = f(a + i * h); if (!Number.isFinite(y)) y = f(a + (i || 1e-6) * h + (i === n ? -1e-6 * h : 1e-6 * h)); s += y * (i === 0 || i === n ? 1 : i % 2 ? 4 : 2); } return s * h / 3; };
const neat = v => { for (let q = 1; q <= 12; q++) { const p = Math.round(v * q); if (Math.abs(v - p / q) < 1e-7) return p / q; } return v; };
export function crossings(f, g, a = -20, b = 20) {
  const h = x => f(x) - g(x), Z = [], n = 4000, d = (b - a) / n, put = z => { z = neat(z); if (!Z.some(w => Math.abs(w - z) < 1e-4)) Z.push(z); }; let p = h(a);
  for (let i = 1; i <= n; i++) { const x0 = a + (i - 1) * d, x1 = a + i * d, y = h(x1); if (Number.isFinite(y) && Math.abs(y) < 1e-10) put(x1); else if (Number.isFinite(p) && Number.isFinite(y) && p * y < 0) { let l = x0, r = x1; for (let k = 0; k < 60; k++) { const m = (l + r) / 2; if (h(l) * h(m) <= 0) r = m; else l = m; } if (Math.abs(h(l)) < 1e-4) put(l); } else if (Number.isFinite(p) !== Number.isFinite(y)) { /* the edge of a root: y = √x meets the axis in 0 */ let l = x0, r = x1; const L = Number.isFinite(p); for (let k = 0; k < 60; k++) { const m = (l + r) / 2; if (Number.isFinite(h(m)) === L) l = m; else r = m; } const z = neat((l + r) / 2), v = h(z); if (Number.isFinite(v) && Math.abs(v) < 1e-6) put(z); } p = y; }
  return Z.sort((u, v) => u - v);
}
/* every number that the solution states: «= 15/2 − 8 ln 2 ≈ 1.955» gives both */
export const asksRegion = q => ZONE.test(q);
export const asksTurn = q => TURN.test(q);
export const piOf = t => String(t).replace(/(?<![\u0621-\u064A])ط(?![\u0621-\u064A²٢])/g, 'π'); // «٩ط»: the school letter for π
export function stated(text) { const o = []; for (const l of west3(piOf(text)).split('\n')) for (const p of l.split(/[=≈≃]|→|:/).slice(0, 12)) { const t = p.replace(/[\u0621-\u064A]{2,}.*$|(?:cubic|square|units?|cm|سم)\b.*$/g, '').replace(/[،,؛;.]\s*$/, '').trim(); if (!/[\dπe]/.test(t) || t.length > 60) continue; const r = rule(t); if (r && !r.v && Number.isFinite(r.c)) o.push(Math.abs(r.c)); } return o; }
const AXIS = '(?:محور (?:ال)?(?:سينات|سيني|س(?![\\u0621-\\u064A])|x)|(?:the )?x[- ]axis|(?:axe des (?:abscisses|x)|eje (?:de las? )?x|eixo (?:dos? )?x|eixo das abcissas))', AXISY = '(?:محور (?:ال)?(?:صادات|صادي|ص(?![\\u0621-\\u064A])|y)|(?:the )?y[- ]axis|(?:axe des (?:ordonnées|y)|eje (?:de las? )?y|eixo (?:dos? )?y))';
const TURN = /دوران|يدور|دار[تن]?\s|دُوّر|دو?رت|تدور|revol|rotat|turned about|tourn|rotación|rotação|gir[ao]/i;
const ABOUT = new RegExp(`(?:حول|about|around|autour de|alrededor de|em torno d[eo])\\s*(?:(?:ال)?مستقيم\\s*|the line\\s*|la droite\\s*|la recta\\s*|a reta\\s*|l['’]|el |o )?(${AXIS}|${AXISY}|(?:y|ص|x|س)\\s*=\\s*-?\\s*\\d+(?:\\.\\d+)?)`, 'i');
const ZONE = /المنطق[ةه]|المساح[ةه] المحصور|المحصور[ةه]?|region|enclosed|bounded|area between|délimitée|région|limitad[ao]|encerrad[ao]|região/i;

/* ---------- the interval of a graph, and what is born of a function: its derivatives, its tangent and normal, its inverse ---------- */
const SPAN = /(?:الفتر[ةه]|interval(?:le|o)?|على|\bon\b|\bsur\b|في)\s*([[\](])\s*([^,،;()[\]]{1,12})\s*[,،;]\s*([^,،;()[\]]{1,12})\s*([[\])])|(?<![\w.²^)])(-?\s*[\dπط./]+)\s*(≤|<=|<)\s*[xXس]\s*(≤|<=|<)\s*(-?\s*[\dπط./]+)/;
/* [a, b, open at a, open at b]: in the order itself, or beside the function */
export function onPart(t, problem) { const q = west3(problem), D = [...q.matchAll(DEF)].map(m => q.slice(m.index).split(/\n|[.؟?](?!\d)/)[0]); for (const s of [west3(t), ...D.slice(0, 1)]) { const m = SPAN.exec(s); if (!m) continue; const v = x => { const r = rule(x.replace(/ط(?![\u0621-\u064A])/g, 'π')); return r && !r.v ? r.c : NaN; }, a = v(m[2] || m[5]), b = v(m[3] || m[8]); if (!Number.isFinite(a) || !Number.isFinite(b) || b - a < .5 || b - a > 2000) continue; return [a, b, m[1] ? +(m[1] !== '[') : +(m[6] === '<'), m[4] ? +(m[4] !== ']') : +(m[7] === '<')]; } return null; }
const slope = (f, x, h = 1e-5) => (f(x + h) - f(x - h)) / (2 * h), slope2 = (f, x, h = 1e-3) => (f(x + h) - 2 * f(x) + f(x - h)) / (h * h);
const fitsRule = (g, h, tol) => { let n = 0; for (const x of [-4.3, -2.7, -1.2, -.4, .35, .8, 1.7, 2.9, 4.6, 7.2]) { const a = g(x), b = h(x); if (!Number.isFinite(a) || !Number.isFinite(b)) continue; n++; if (Math.abs(a - b) > tol * (1 + Math.abs(a))) return false; } return n > 2; };
/* null = nothing of the kind is ordered; false = it is, and no rule in the text stands the test by numbers; else { fns, alone: the function itself is not ordered } */
export function bornOf(g, t, text) {
  const q = west3(t).replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه'), T = west3(text), eq = (name, fits, label) => { let best = null; for (const m of T.matchAll(name)) for (const p of T.slice(m.index + m[0].length).split(/\n|[،؛;]/)[0].split('=')) { const r = reads(p); if (r && r.e.length < 70 && fits(r) && (!best || r.t.length < best.t.length)) best = r; } return best && { ...best, t: `${label} = ${best.t}`, n: label, half: 0, i: -1 }; }, fns = [], n = g.n.replace(/\(.*$/, ''), of = k => /\(/.test(g.n) ? g.n.replace(/\(/, k + '(') : g.n + k; let alone = false;
  if (/مشتق|(?<![a-z])[fghy]\s*(?:\^\(?)?['′’″]|derivativ|dérivée|derivada/.test(q)) { const two = /الثانيه|second|[fghy]\s*(?:['′’]{2}|″)|seconde|segunda/.test(q), one = !two || /الاولي|first|المشتقتين/.test(q); if (one) { const d = eq(/(?:[fghdyدرص]\s*['′’](?!['′’])|dy\/dx)\s*(?:\(\s*[xس]\s*\))?\s*=/g, r => fitsRule(x => slope(g.f, x), r.f, 1e-4), of('′')); if (!d) return false; fns.push(d); } if (two) { const d = eq(/[fghdyدرص]\s*(?:['′’]{2}|″)\s*(?:\(\s*[xس]\s*\))?\s*=/g, r => fitsRule(x => slope2(g.f, x), r.f, 1e-3), of('″')); if (!d) return false; fns.push(d); } const rest = q.replace(/(?:ل)?(?:ال)?مشتق\S*(?:\s+(?:الاولي|الثانيه|الاول|الثاني))*(?:\s+(?:ل)?ل?(?:ال)?داله)?(?:\s+[a-zد]\s*['′’″]*\s*\([xس]\))?|(?:first |second )?derivatives?(?: of (?:the )?(?:function|curve|graph))?(?: [fghy] ?\(x\)| y)?|[fghyد]\s*['′’″]+\s*(?:\([xس]\))?/g, ' '); alone = !/الداله|[fghد] ?\([xس]\)|المنحني|(?:of|the) (?:function|curve)|y ?=/.test(rest); }
  const touch = /مماس|tangent/.test(q), norm = /العمودي|\bnormal/.test(q); if (touch || norm) { const L = []; for (const m of T.matchAll(/(?<![A-Za-z\u0621-\u064A'′])[yص]\s*=\s*/g)) { const r = reads(T.slice(m.index + m[0].length)); if (!r || L.some(l => same(l.f, r.f)) || same(r.f, g.f)) continue; const k = r.f(1) - r.f(0), b = r.f(0); if (![k, b].every(Number.isFinite) || Math.abs(r.f(7.3) - 7.3 * k - b) > 1e-7 * (1 + Math.abs(b))) continue; const at = [...crossings(g.f, r.f), ...low(x => g.f(x) - r.f(x))].filter(x => Math.abs(g.f(x) - r.f(x)) < 1e-4 && (touch && Math.abs(slope(g.f, x) - k) < 2e-3 * (1 + Math.abs(k)) || norm && k && Math.abs(slope(g.f, x) + 1 / k) < 2e-3 * (1 + Math.abs(1 / k)))); if (at.length) L.push({ ...r, t: `y = ${r.t}`, n: 'y', half: 0, i: -1 }); } if (!L.length || touch && norm && L.length < 2) return false; fns.push(...L.slice(0, 2)); }
  if (/معكوس|العكسيه|inverse|réciproque|inversa/.test(q)) { const d = eq(/(?:[fghدر]\s*(?:⁻¹|\^\(?-1\)?)\s*\(\s*[xس]\s*\)|[yص])\s*=/g, r => { let k = 0; for (const x of [.3, .7, 1.1, 1.9, 2.6, 3.4, 5.2]) { const v = r.f(g.f(x)); if (!Number.isFinite(v)) continue; k++; if (Math.abs(v - x) > 1e-6) return false; } return k > 2; }, of('⁻¹')); if (!d) return fns.length ? { fns, alone } : graphs(text).length > 1 ? null : false; fns.push(d, { ...rule('x'), t: 'y = x', n: 'y', half: 0, i: -1 }); }
  return fns.length ? { fns, alone } : null;
}
/* where a function touches 0 without crossing it */
const low = h => { const Z = []; for (let i = -2000; i <= 2000; i++) { const x = i / 100, v = Math.abs(h(x)); if (v <= Math.abs(h(x - .01)) && v <= Math.abs(h(x + .01)) && v < .01) { let a = x - .01, b = x + .01; for (let k = 0; k < 60; k++) { const p = a + (b - a) / 3, q = b - (b - a) / 3; if (Math.abs(h(p)) < Math.abs(h(q))) b = q; else a = p; } const z = neat((a + b) / 2); if (!Z.some(w => Math.abs(w - z) < 1e-3)) Z.push(Math.abs(z - Math.round(z * 12) / 12) < 1e-4 ? Math.round(z * 12) / 12 : z); } } return Z; };

/* ---------- the region ---------- */
export function regionBetween(problem, text) {
  const q = west3(problem); if (!ZONE.test(q)) return null; const F = graphs(problem); if (!F.length) return null;
  const bare = q.replace(new RegExp(ABOUT, 'gi'), ' '), S = bare.split(/\n|(?<!\d)\.(?!\d)|[؛;]/).filter(s => ZONE.test(s)).join(' \n '), W = walls(bare), onX = new RegExp(AXIS, 'i').test(S), onY = new RegExp(AXISY, 'i').test(S), I = onPart('', problem), zero = { ...rule('0'), t: 'y = 0', n: 'axis', i: -1 };
  const L = F.slice(0, 5), P = []; L.forEach((f, i) => { L.slice(i + 1).forEach(g => P.push([f, g])); P.push([f, zero]); }); if (I) I.slice(0, 2).forEach(v => { if (!W.some(u => Math.abs(u - v) < 1e-9)) W.push(v); }); // «for 0 ≤ x ≤ π»
  const say = stated(text || ''), near = v => say.some(s => Math.abs(s - v) < .0006 * (1 + v) + (v > 50 ? .006 : 0)), T = west3(text || '').replace(/\s/g, ''), turned = TURN.test(q) ? turnAxis(q) : null, out = [];
  const lim = (a, b) => { const M = [...T.matchAll(/∫_?[({[]?(-?[\dπ√./e]+)[)}\],،]*\^?[({[]?(-?[\dπ√./e]+)/g)]; return M.some(m => { const u = rule(m[1]), v = rule(m[2]); return u && v && Math.abs(u.c - a) < 1e-6 && Math.abs(v.c - b) < 1e-6; }); };
  for (const [f, g] of P) {
    const Z = crossings(f.f, g.f).filter(z => Math.abs(z) < 19.9), B = []; if (W.length > 1) W.forEach((u, i) => W.slice(i + 1).forEach(v => B.push([Math.min(u, v), Math.max(u, v), 'w']))); if (Z.length > 1) { B.push([Z[0], Z[Z.length - 1], 'z']); if (Z.length > 2) Z.slice(1).forEach((z, i) => B.push([Z[i], z, 'p'])); } for (const w of onY ? [...W, 0] : W) for (const z of Z) if (Math.abs(w - z) > 1e-6) B.push([Math.min(w, z), Math.max(w, z), 'm']);
    for (const [a, b, k] of B) {
      if (b - a < 1e-3 || b - a > 40) continue; const h = x => Math.abs(f.f(x) - g.f(x)); let good = true; for (let i = 1; i < 40; i++) if (!Number.isFinite(h(a + (b - a) * i / 40))) good = false; if (!good) continue;
      const area = integral(h, a, b), z = { f, g, a, b, k, area }, so = turned && solidOf(z, turned), sure = near(area) || !!so && near(so.vol), score = (near(area) ? 10 : 0) + (so && near(so.vol) ? 10 : 0) + (lim(a, b) ? 4 : 0) + (S.includes(f.t.slice(4, 12)) ? .3 : 0) + (g.n === 'axis' ? onX ? .6 : -1.5 : .5) + ({ w: .4, z: .3, m: .2, p: 0 })[k] + (k === 'm' && onY ? .2 : 0) + (a >= -1e-9 ? .1 : 0); out.push({ z, score, sure });
    }
  }
  out.sort((p, r) => r.score - p.score); const best = out[0]; if (!best || (text && say.length > 2 ? !best.sure && best.score < 4 : best.score < .5) || out[1] && out[1].score > best.score - .05 && Math.abs(out[1].z.area - best.z.area) > 1e-6) return null;
  const { a, b, area } = best.z, u = a + .4837 * (b - a), [f, g] = best.z.f.f(u) >= best.z.g.f(u) ? [best.z.f, best.z.g] : [best.z.g, best.z.f]; /* top is the upper one of the two */ return { top: f, low: g, a, b, area, cuts: [a, b].filter(x => Math.abs(f.f(x) - g.f(x)) < 1e-6).map(x => [x, neat(f.f(x))]), inner: crossings(f.f, g.f).filter(x => x > a + 1e-6 && x < b - 1e-6).map(x => [x, neat(f.f(x))]) };
}
/* the closed border of a region as points: along the one graph and back along the other */
export function border(z, n = 40) { const X = Array.from({ length: n + 1 }, (_, i) => z.a + (z.b - z.a) * i / n), r6 = v => +v.toFixed(6), y = (f, x, i) => { let v = f(x); if (!Number.isFinite(v)) v = f(x + (i ? -1 : 1) * 1e-6); return v; }; return X.map((x, i) => [x, y(z.top.f, x, i)]).concat(X.slice().reverse().map((x, i) => [x, y(z.low.f, x, i < n)])).flat().map(r6); }

/* ---------- the solid ---------- */
export function turnAxis(problem) { const m = ABOUT.exec(west3(problem)); if (!m) return null; const e = /([yصxس])\s*=\s*(-?\s*\d+(?:\.\d+)?)/.exec(m[1]); if (e) return { axis: /[yص]/.test(e[1]) ? 'x' : 'y', at: +e[2].replace(/\s/g, '') }; return { axis: new RegExp('^' + AXISY, 'i').test(m[1]) ? 'y' : 'x', at: 0 }; }
/* the zone { f, g, a, b } turned about a line: the two radii at every place, null when a cross-section is not one ring */
function solidOf(z, t) {
  const f = z.f.f, g = z.g.f, k = t.at, fin = v => Number.isFinite(v) ? v : 0;
  if (t.axis === 'x') { const both = x => [f(x) - k, g(x) - k], R = x => { const [p, q] = both(x); return Math.max(Math.abs(fin(p)), Math.abs(fin(q))); }, r = x => { const [p, q] = both(x); return p * q < 0 ? 0 : Math.min(Math.abs(fin(p)), Math.abs(fin(q))); }; const m = (z.a + z.b) / 2; return { axis: 'x', at: k, side: fin(f(m)) + fin(g(m)) < 2 * k ? -1 : 1, a: z.a, b: z.b, out: R, in: r, vol: Math.PI * integral(x => R(x) ** 2 - r(x) ** 2, z.a, z.b) }; }
  if (z.a < k - 1e-9 && z.b > k + 1e-9 && !(same(x => f(x), x => f(2 * k - x)) && same(x => g(x), x => g(2 * k - x)))) return null; // the region lies on both sides of the line
  const n = 1200, X = Array.from({ length: n + 1 }, (_, i) => z.a + (z.b - z.a) * i / n), lo = X.map(x => Math.min(fin(f(x)), fin(g(x)))), hi = X.map(x => Math.max(fin(f(x)), fin(g(x)))), a = Math.min(...lo), b = Math.max(...hi); let whole = true;
  // at the height y: the nearest and the farthest place of the region, an edge between two samples by halving
  const at = y => { let p = Infinity, r = 0, runs = 0, on = false; const put = x => { const u = Math.abs(x - k); p = Math.min(p, u); r = Math.max(r, u); }, edge = (q, o) => { for (let j = 0; j < 40; j++) { const c = (q + o) / 2, v = fin(f(c)), w = fin(g(c)); if (Math.min(v, w) <= y + 1e-9 && Math.max(v, w) >= y - 1e-9) q = c; else o = c; } return q; };
    for (let i = 0; i <= n; i++) { const is = lo[i] <= y + 1e-9 && hi[i] >= y - 1e-9; if (is) { put(X[i]); if (!on) { runs++; if (i) put(edge(X[i], X[i - 1])); } } else if (on) put(edge(X[i - 1], X[i])); on = is; } if (!runs) { let j = 0, d = Infinity; X.forEach((x, i) => { const v = Math.max(lo[i] - y, y - hi[i]); if (v < d) { d = v; j = i; } }); put(X[j]); } /* a corner of the region */ if (runs > (z.a < k - 1e-9 && z.b > k + 1e-9 ? 2 : 1)) whole = false; return [r, p === Infinity ? 0 : p]; };
  const seen = new Map(), on = j => y => { const u = Math.min(b, Math.max(a, y)); if (!seen.has(u)) seen.set(u, at(u)); return seen.get(u)[j]; }; for (let i = 0; i <= 240; i++) on(0)(a + (b - a) * i / 240); if (!whole) return null;
  const inner = on(1); return { axis: 'y', at: k, side: z.a + z.b < 2 * k ? -1 : 1, a, b, out: on(0), in: y => { const v = inner(y); return v < 1e-6 ? 0 : v; }, vol: 2 * Math.PI * integral(x => Math.abs(x - k) * Math.abs(fin(f(x)) - fin(g(x))), z.a, z.b) * (z.a < k - 1e-9 && z.b > k + 1e-9 ? .5 : 1) };
}
const turnedOver = t => west3(t).replace(/(?<![A-Za-z\u0621-\u064A])[xyXYسص](?![A-Za-z\u0621-\u064A])/g, c => ({ x: 'y', y: 'x', X: 'Y', Y: 'X', 'س': 'ص', 'ص': 'س' })[c]).replace(/محور ال(سينات|صادات)/g, (m, w) => 'محور ال' + (w === 'سينات' ? 'صادات' : 'سينات'));
export function solid(problem, text) {
  const S = solidAt(problem, text); if (S || !/(?<![\w\u0621-\u064A])[xس]\s*=\s*[^\n،,.]{0,20}[yص]/.test(west3(problem))) return S;
  const V = solidAt(turnedOver(problem), turnedOver(text)); return V && { ...V, axis: V.axis === 'x' ? 'y' : 'x', outer: turnedOver(V.outer), inner: turnedOver(V.inner), zone: { ...V.zone, over: true } }; // x is given by y: the same solid with the two axes exchanged
}
/* the border of a region read from the y axis, when it is as simple as in a school book: y = x² gives x = √y, y = 4 − x² gives x = √(4 − y) */
function asOf(x, a, b, ar) {
  const P = [.11, .27, .48, .69, .88].map(q => a + q * (b - a)), v = ar ? 'ص' : 'y', part = n => { for (let q = 1; q <= 12; q++) if (Math.abs(n * q - Math.round(n * q)) < 2e-4) return [Math.round(n * q), q]; return null; }, num = ([p, q]) => q === 1 ? '' + p : `${p}/${q}`;
  for (const k of ['line', 'root', 'square']) {
    const g = u => { const w = x(u); return k === 'line' ? w : k === 'root' ? w * w : Math.sqrt(w); }, B = (g(P[4]) - g(P[0])) / (P[4] - P[0]), A = part(g(P[0]) - B * P[0]), C = part(B); if (!A || !C || !C[0]) continue;
    const back = u => { const w = A[0] / A[1] + C[0] / C[1] * u; return k === 'line' ? w : k === 'root' ? Math.sign(x(P[2])) * Math.sqrt(w) : w * w; }; if (!P.every(u => Math.abs(back(u) - x(u)) < 2e-4 * (1 + Math.abs(x(u))))) continue;
    const c = Math.abs(C[0]), y = `${c === 1 ? '' : c}${v}${C[1] === 1 ? '' : '/' + C[1]}`, L = !A[0] ? (C[0] < 0 ? '-' : '') + y : C[0] < 0 ? `${num(A)} - ${y}` : `${y} ${A[0] < 0 ? '-' : '+'} ${num([Math.abs(A[0]), A[1]])}`, bare = L === v;
    return `${ar ? 'س' : 'x'} = ` + (k === 'line' ? L : k === 'root' ? (x(P[2]) < 0 ? '-' : '') + (bare ? '√' + v : `√(${L})`) : bare ? v + '²' : `(${L})²`);
  } return '';
}
function solidAt(problem, text) {
  const t = TURN.test(west3(problem)) && turnAxis(problem), z = t && regionBetween(problem, text); if (!z) return null; const s = solidOf({ f: z.top, g: z.low, a: z.a, b: z.b }, t); if (!s) return null;
  // where it is cut: the place that the solution itself names, else a round place where both radii can be seen
  const T = west3(text || ''), V = s.axis === 'x' ? '[xXس]' : '[yYص]', named = [...T.matchAll(new RegExp(`${V}\\s*=\\s*(-?\\d+(?:\\.\\d+)?(?:\\s*/\\s*\\d+)?)\\s*[:،,]?\\s*(?:[rRن]|نق)`, 'g'))].map(m => rule(m[1]).c), ring = [.2, .4, .5, .6, .8].some(w => s.in(s.a + w * (s.b - s.a)) > 1e-6), w = s.b - s.a;
  const good = u => { const R = s.out(u), r = s.in(u), top = Math.max(...[.1, .3, .5, .7, .9].map(q => s.out(s.a + q * w))); return u > s.a + .12 * w && u < s.b - .12 * w && R > .3 * top && (!ring || r > .15 * R && r < .8 * R); }, all = [...named, ...Array.from({ length: 41 }, (_, i) => Math.ceil(s.a + 1e-9) + i).filter(u => u < s.b), ...[.5, .6, .4, .7, .3, .25, .75, .2, .8].map(q => +(s.a + q * w).toFixed(w < 2 ? 2 : 1))], u = all.find(good) ?? s.a + w / 2;
  // the graph that makes the outer surface and the one that makes the inner, and the side of the line on which the region lies
  const at5 = [.1, .3, .5, .7, .9].map(q => s.a + q * w), mid = (z.a + z.b) / 2, below = s.axis === 'x' ? at5.every(u => z.top.f(u) < s.at + 1e-9 && z.low.f(u) < s.at + 1e-9) : z.b < s.at + 1e-9 && mid < s.at, makes = r => s.axis === 'x' ? ([z.top, z.low].find(g => at5.every(u => Math.abs(Math.abs(g.f(u) - s.at) - r(u)) < 1e-6)) || {}).t || '' : asOf(u => s.at + (below ? -1 : 1) * r(u), s.a, s.b, /[سص]/.test(z.top.t + z.low.t));
  return { ...s, zone: z, outer: makes(s.out), inner: ring ? makes(s.in) : '', side: below ? -1 : 1, ring, cut: { u: neat(u), R: neat(s.out(u)), r: ring ? neat(s.in(u)) : 0 } };
}
/* a drawing of a solid has the very radii of the problem at every place, and a cross-section between its ends */
export function solidFault(d, S) { const t = d && d.solid9; if (!t || !Array.isArray(t.out) || t.out.length < 9 || t.out.length !== t.in.length) return 'There is no solid of revolution on the drawing.'; if (!S) return ''; if (t.axis !== S.axis || Math.abs(t.at - S.at) > 1e-6 || Math.abs(t.a - S.a) > 1e-4 || Math.abs(t.b - S.b) > 1e-4) return 'The solid has another axis or other ends.'; const n = t.out.length - 1, tol = 1e-3 * (1 + Math.max(...t.out)); for (let i = 1; i < n; i++) { const u = S.a + (S.b - S.a) * i / n; if (Math.abs(t.out[i] - S.out(u)) > tol || Math.abs(t.in[i] - S.in(u)) > tol) return `The radii at ${+u.toFixed(2)} are not those of the region.`; } return t.cut && t.cut.u > t.a && t.cut.u < t.b && Math.abs(t.cut.R - S.out(t.cut.u)) < 5 * tol ? '' : 'The cross-section is missing.'; }
