// Helper drawings (www/svdraw.js): random problems whose answer is known. usage: node draw.cjs [seed] [rounds]
// right answer = a drawing whose results agree; wrong answer = no drawing at all; while solving = no result shown.
const D = require('../../www/svdraw.js'); let z = +process.argv[2] || 5, N = +process.argv[3] || 60; const rn = () => (z = (z * 1103515245 + 12345) % 2147483648) / 2147483648, ri = (a, b) => a + Math.floor(rn() * (b - a + 1)), r2 = x => Math.round(x * 100) / 100, rad = x => x * Math.PI / 180, hi = s => String(s).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]).replace(/\./g, '٫');
let ok = 0; const bad = [], drawn = {}; const say = (c, ...m) => c ? ok++ : bad.push(m.join(' | '));
const K = {
  legs: () => { const a = ri(3, 30), b = ri(3, 30); return ['triangle', `مثلث قائم الزاوية طولا ضلعي القائمة ${a} سم و ${b} سم. أوجد مساحته`, a * b / 2]; },
  three: () => { const a = ri(5, 20), b = ri(5, 20), c = ri(Math.abs(a - b) + 1, a + b - 1); return ['triangle', `مثلث أضلاعه ${a} سم و ${b} سم و ${c} سم أوجد محيطه`, a + b + c]; },
  sine: () => { const A = ri(35, 80), B = ri(35, 80), a = ri(4, 30); return ['triangle', `In triangle ABC, ∠A = ${A}°, ∠B = ${B}°, BC = ${a} cm. Find AC`, r2(a * Math.sin(rad(B)) / Math.sin(rad(A)))]; },
  cos: () => { const A = ri(30, 140), b = ri(4, 20), c = ri(4, 20); return ['triangle', `In triangle ABC, AB = ${c} cm, AC = ${b} cm, ∠A = ${A}°. Find BC`, r2(Math.sqrt(b * b + c * c - 2 * b * c * Math.cos(rad(A))))]; },
  named: () => { const A = ri(30, 140), b = ri(4, 20), c = ri(4, 20), x = r2(Math.sqrt(b * b + c * c - 2 * b * c * Math.cos(rad(A)))), W = [`أ ب ج مثلث فيه ق(∠أ) = ${A}° ، أ ب = ${c} سم ، أ ج = ${b} سم. أوجد طول ب ج`, `مثلث س ص ع فيه س ص = ${c} سم ، س ع = ${b} سم ، ق(∠س) = ${A}°. أوجد ص ع`]; return ['triangle', W[ri(0, 1)], x]; },
  right: () => { const [a, b, c] = [[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17]][ri(0, 3)], W = [[`في المثلث أ ب ج القائم الزاوية في ب إذا كان أ ب = ${a} سم وكان أ ج = ${c} سم فأوجد طول ب ج`, b], [`Triangle ABC is right-angled at B, AB = ${a} cm, BC = ${b} cm. Find AC`, c]]; return ['triangle', ...W[ri(0, 1)]]; },
  chord: () => { const [a, d, r] = [[4, 3, 5], [8, 6, 10], [12, 5, 13], [15, 8, 17]][ri(0, 3)], W = [[`دائرة نصف قطرها ${r} سم ، وتر طوله ${2 * a} سم. أوجد بعد الوتر عن المركز`, d], [`A circle has radius ${r} cm. A chord of length ${2 * a} cm. Find its distance from the centre`, d], [`دائرة طول نصف قطرها ${r} سم ، وتر فيها يبعد عن المركز ${d} سم. أوجد طول الوتر`, 2 * a]]; return ['chord', ...W[ri(0, 2)]]; },
  sector: () => { const r = ri(4, 20), a = ri(2, 30) * 10, W = [[`قطاع دائري نصف قطره ${r} سم وزاويته المركزية ${a}° أوجد مساحته`, r2(rad(a) * r * r / 2)], [`Find the arc length of a sector of radius ${r} cm and central angle ${a}°`, r2(rad(a) * r)]]; return ['sector', ...W[ri(0, 1)]]; },
  circle: () => { const r = ri(2, 20); return ['circle', `أوجد مساحة دائرة نصف قطرها ${r} سم`, r2(Math.PI * r * r)]; },
  forces: () => { const f = ri(3, 20), g = ri(3, 20), a = ri(3, 16) * 10; return ['forces', `قوتان مقدارهما ${f} ، ${g} نيوتن وقياس الزاوية بينهما ${a}° أوجد مقدار محصلتهما`, r2(Math.sqrt(f * f + g * g + 2 * f * g * Math.cos(rad(a))))]; },
  quad: () => { const p = ri(-6, 6), d = ri(1, 7), q = p + d, b = -(p + q), c = p * q, sg = (n, v) => n ? (n < 0 ? ' - ' : ' + ') + (Math.abs(n) === 1 && v ? '' : Math.abs(n)) + v : ''; return ['curve', `Solve x^2${sg(b, 'x')}${sg(c, '')} = 0`, `x = ${p}, x = ${q}`]; },
  ineq: () => { const a = ri(2, 6), x = ri(-6, 8), b = ri(1, 12); return ['line', `Solve ${a}x + ${b} > ${a * x + b}`, `x > ${x}`]; },
  box: () => { const a = ri(3, 12), b = ri(3, 12), c = ri(3, 12); return ['box', `متوازي مستطيلات أبعاده ${a} سم ، ${b} سم ، ${c} سم أوجد حجمه`, a * b * c]; },
  cyl: () => { const r = ri(2, 12), h = ri(3, 20); return ['cyl', `A cylinder has radius ${r} cm and height ${h} cm. Find its volume`, r * r * h + 'π', 1]; },
  cone: () => { const r = ri(2, 9), h = ri(3, 20); return ['cone', `The volume of a right cone of radius ${r} cm and height ${h} cm`, r2(Math.PI * r * r * h / 3)]; },
  rect: () => { const a = ri(5, 20), b = ri(3, 20); return ['rect', `مستطيل طوله ${a} سم وعرضه ${b} سم أوجد مساحته`, a * b]; },
  data: () => { const n = ri(5, 9), d = Array.from({ length: n }, () => ri(1, 40)), s = d.slice().sort((a, b) => a - b), md = n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2; return ['data', `Find the median of ${d.join(', ')}`, md]; },
  mid: () => { const a = [ri(-8, 8), ri(-8, 8)], b = [a[0] + 2 * ri(1, 5), a[1] + 2 * ri(-4, 4)]; return ['points', `Find the midpoint of A(${a}) and B(${b})`, `(${(a[0] + b[0]) / 2}, ${(a[1] + b[1]) / 2})`]; },
  dist: () => { const a = [ri(-8, 8), ri(-8, 8)], k = ri(1, 3), b = [a[0] + 3 * k, a[1] + 4 * k]; return ['points', `أوجد المسافة بين النقطتين (${a}) ، (${b})`, 5 * k]; },
  bag: () => { const a = ri(2, 9), b = ri(2, 9); return ['bag', `A bag has ${a} red balls and ${b} blue balls. Find the probability of a red ball`, `${a}/${a + b}`, 1]; },
  area: () => { const b = ri(2, 6); return ['region', `مساحة المنطقة المحددة بالمستقيمات ص = س ، س = ${b} ، ص = 0`, b * b / 2]; },
  turn: () => { const b = ri(2, 6); return ['turn', `أوجد حجم الجسم الناشئ من دوران المنطقة المحددة بالمستقيمات ص = س ، س = ${b} ، ص = 0 دورة كاملة حول محور السينات`, r2(Math.PI * b ** 3 / 3)]; },
  defint: () => { const a = ri(0, 3), b = a + ri(1, 4); return ['region', `∫_${a}^${b} x^2 dx`, r2((b ** 3 - a ** 3) / 3)]; },
};
const nums = s => (s.replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/٫/g, '.').match(/\d+(?:\.\d+)?/g) || []).map(Number);
const cx = s => [...s.matchAll(/<(?:path|polygon|polyline)[^>]*(?:points|d)="([^"]+)"/g)].map(m => (m[1].match(/-?\d+(?:\.\d+)?/g) || []).map(Number));
for (const [k, g] of Object.entries(K)) for (let i = 0; i < N; i++) {
  let [kind, q, a, sym] = g(); const sol = x => ({ problem: q, answer: String(x), steps: [] }), m = D.model(q, sol(a)); if (!m) { drawn[k + ' none'] = (drawn[k + ' none'] || 0) + 1; say(false, k, 'no drawing', q, a); continue; } /* a kind that the program knows and does not draw is a failure, not a case to leave out */ drawn[k] = (drawn[k] || 0) + 1;
  say(m.kind === kind, k, 'kind', m.kind, q); say(!/NaN|undefined|Infinity/.test(m.svg), k, 'broken', q);
  // the marked result is the answer
  if (!sym) { const A = nums(String(a)), F = nums(m.facts.filter(f => f.from === 'a').map(f => f.v).join(' ')); say(A.every(x => F.some(y => Math.abs(x - y) <= .051 + .006 * x)), k, 'result differs', q, a, JSON.stringify(m.facts)); }
  // everything stays inside the sheet
  const [, , w, h] = /viewBox="([^"]+)"/.exec(m.svg)[1].split(' ').map(Number); say([...m.svg.matchAll(/<text[^>]* x="([-\d.]+)" y="([-\d.]+)"/g)].every(t => +t[1] >= 0 && +t[1] <= w && +t[2] >= 0 && +t[2] <= h + 4), k, 'text outside', q);
  if (kind === 'chord') { const n = nums(q), R0 = +/class="a r1"[^>]* rx="([\d.]+)"/.exec(m.svg)[1], X = /<line class="b" x1="([-\d.]+)" y1="[-\d.]+" x2="([-\d.]+)"/.exec(m.svg), c = /يبعد/.test(q) ? a : n[1]; say(Math.abs((X[2] - X[1]) / (2 * R0) - c / (2 * n[0])) < .012, k, 'chord length on the circle', q); }
  // measured again on the drawn triangle
  if (kind === 'triangle') { const P = cx(m.svg).find(p => p.length === 6); say(!!P, k, 'no triangle path'); if (P) { const L = [[0, 2], [2, 4], [0, 4]].map(([i, j]) => Math.hypot(P[i] - P[j], P[i + 1] - P[j + 1])).sort((x, y) => x - y), G = k === 'three' ? nums(q).sort((x, y) => x - y) : k === 'legs' ? (n => [...n, Math.hypot(...n)].sort((x, y) => x - y))(nums(q)) : null; if (G) say(L.every((x, j) => Math.abs(x / L[2] - G[j] / G[2]) < .012), k, 'shape is not to scale', q, L, G); } }
  // while solving: the answer is nowhere to be read unless the question says it
  if (!sym) { const vis = nums(m.svg.replace(/aria-label="[^"]*"/g, '').replace(/<text class="c [^>]*>[^<]*<\/text>/g, '').replace(/<text class="[^"]*\bt\b[^"]*"[^>]*>[^<]*<\/text>/g, '').match(/<text[^>]*>([^<]*)/g)?.map(x => x.replace(/<[^>]*>/, '')).join(' ') || ''); const ans = nums(String(a)), given = nums(q); if (!['data', 'mid', 'quad', 'ineq'].includes(k)) say(ans.every(x => given.includes(x) || !vis.includes(x)), k, 'answer shown while solving', q, a, vis); else if (k === 'data') say(given.includes(+a) || !vis.includes(+a), k, 'median shown', q); }
  // a wrong answer is never drawn
  const wrong = sym ? (k === 'bag' ? a.replace(/^\d+/, x => +x + 1) : a.replace(/^\d+/, x => +x + 7)) : String(a).replace(/-?\d+(\.\d+)?/g, x => +x + 3 + ri(1, 4)); if (k === 'bag' && D.model(q, sol(wrong)) && nums(q)[1] === nums(wrong)[0]) continue; const w2 = D.model(q, sol(wrong)); say(!w2 || (['triangle', 'line'].includes(kind) && k !== 'ineq' && w2.facts.some(f => f.from === 'a' && nums(String(wrong)).some(y => nums(f.v + '').some(v => Math.abs(v - y) < .5 + .01 * y)))), k, 'wrong answer drawn', q, wrong, w2 && JSON.stringify(w2.facts));
  // Arabic digits give the same drawing
  if (/[أ-ي]/.test(q)) { const m2 = D.model(hi(q), { problem: hi(q), answer: hi(a), steps: [] }); say(!!m2 && m2.kind === kind, k, 'digits', hi(q)); }
}
// impossible data: only the corrective drawing, with its own title
for (let i = 0; i < N; i++) { const a = ri(2, 9), b = ri(2, 9), c = a + b + ri(0, 6), q = `هل يمكن رسم مثلث أضلاعه ${a} سم و ${b} سم و ${c} سم؟`; const m = D.model(q, { problem: q, answer: 'لا يمكن رسم المثلث', steps: [] }); say(m && m.fix && /تصحيحي/.test(m.title), 'impossible', q); const n = D.model(q, { problem: q, answer: 'نعم', steps: [] }); say(!n, 'impossible drawn as possible', q); }
// a warning or a failed second check: no drawing
{ const q = 'مستطيل طوله 8 سم وعرضه 5 سم أوجد مساحته'; say(!!D.model(q, { answer: '40', steps: [] }), 'plain'); say(!D.model(q, { answer: '40', steps: [], ck: 'no' }), 'ck no'); say(!D.model(q, { answer: '40', steps: [], warn: { k: 'conflict' } }), 'warn'); }
console.log(ok + bad.length, 'checks,', bad.length, 'failed', JSON.stringify(drawn)); const seen = {}; bad.filter(b => { const k = b.split(' | ').slice(0, 2).join(); return (seen[k] = (seen[k] || 0) + 1) < 3; }).forEach(b => console.log(' -', b)); process.exit(bad.length ? 1 : 0);
