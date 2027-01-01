/* PROBABILITY TREES, LAWS AND THE CHARTS OF DATA (Walid, 2027-01-01): a tree is data first and a picture afterwards.
   node = { id, up: id of the one it grows from, stage: 1, 2, …, ev: event, t: the branch as it is written, p: [n, d] on the branch, path: [n, d] from the start to here, end: a leaf }
   tree = { nodes, stages }. Exact fractions: the branches of every point add up to 1 and so do the ends of all paths, or there is no tree.
   Sources: the conditional probabilities of the solution, and the story itself (boxes, draws with and without replacement, coins). Where both speak they have to agree.
   Nothing here knows a particular problem. Used by plan.js, worker.js and the app (server/tests/sync.mjs). */
const west1 = s => String(s == null ? '' : s).replace(/[٠-٩]/g, c => '٠١٢٣٤٥٦٧٨٩'.indexOf(c)).replace(/٫/g, '.').replace(/[−–]/g, '-').replace(/[\u200e\u200f\u2066-\u2069\u0640]/g, '');
const plain1 = s => west1(s).replace(/[\u064B-\u0652]/g, '').replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه');

/* ---------- exact fractions ---------- */
const gcd = (a, b) => b ? gcd(b, a % b) : a, fr = (n, d) => { const g = gcd(Math.abs(n), d) || 1; return [n / g, d / g]; };
const times = (a, b) => fr(a[0] * b[0], a[1] * b[1]), plus = (a, b) => fr(a[0] * b[1] + b[0] * a[1], a[1] * b[1]), same = (a, b) => a[0] * b[1] === b[0] * a[1], total = l => l.reduce(plus, [0, 1]), ONE = [1, 1];
const safe = q => q.every(Number.isSafeInteger);
/* «2/3», «(2)/(3)», «0.35», «35%» as a fraction; null for anything else */
export function share(s) { const m = /^\(?(\d+)(?:\.(\d+))?\)?\s*(?:\/\s*\(?(\d+)\)?|(%|٪))?$/.exec(west1(s).trim()); if (!m || m[2] && m[2].length > 6) return null; const k = 10 ** (m[2] || '').length, q = fr(+(m[1] + (m[2] || '')), k * (m[3] ? +m[3] : m[4] ? 100 : 1)); return q[1] && safe(q) ? q : null; }
/* the fraction as a text: with decimals when the branches are written with decimals */
const put = (q, dec) => dec ? String(+(q[0] / q[1]).toFixed(6)) : q[1] === 1 ? String(q[0]) : `${q[0]}/${q[1]}`;
const ends = chain => chain.split('=').map(c => c.replace(/\s+(?:[\u0621-\u064A]{2}|[a-z]{2}).*$/, '').replace(/[.]$/, '').trim()).filter(Boolean);

/* ---------- the tree ---------- */
/* rows [id, id of the parent or "", event, branch] to a tree; null = not a tree of probabilities (a factor tree, a tree of outcomes without numbers). A first point without a branch is the start; «R₂: 1/5» and a last point that is only a number are the result of a path, not an event */
export function treeOf(rows) {
  const by = new Map(), kids = new Map(); for (const r of rows || []) { const id = String(r[0]).trim(), up = String(r[1] || '').trim(); if (!id || by.has(id) || up && !by.has(up)) return null; by.set(id, { id, up, ev: String(r[2] || '').trim(), t: String(r[3] || '').trim() }); kids.set(up, [...(kids.get(up) || []), id]); }
  const top = kids.get('') || [], start = top.length === 1 && !by.get(top[0]).t ? top[0] : '', N = []; let bad = false;
  const go = (up, over, stage, path) => { for (const id of kids.get(up) || []) { const r = by.get(id); let said = null;
    if (!r.t) { if (stage > 1 && (kids.get(up) || []).length === 1 && !kids.has(id) && share(r.ev.replace(/^=\s*/, ''))) { const q = N.find(n => n.id === up); q.said = share(r.ev.replace(/^=\s*/, '')); continue; } bad = true; return; }
    const p = share(r.t.replace(/^.*=\s*/, '')), m = /^(.*\S)\s*[:=،,]\s*([\d./%٪()]+)$/.exec(r.ev); if (!p) { bad = true; return; } if (m && !kids.has(id) && share(m[2])) said = share(m[2]);
    const me = { id, up: over, stage, ev: said ? m[1].trim() : r.ev, t: r.t.replace(/^.*=\s*/, ''), p, path: times(path, p), end: true, said }; N.push(me); go(id, id, stage + 1, me.path); } };
  go(start, '', 1, ONE); if (bad || N.length < 2) return null; const has = new Set(N.map(n => n.up)); N.forEach(n => { n.end = !has.has(n.id); }); return { nodes: N, stages: Math.max(...N.map(n => n.stage)) };
}
export const rowsOf = T => T.nodes.map(n => [n.id, n.up, n.ev, n.t]);
export const leaves = T => T.nodes.filter(n => n.end);
/* the probability of a whole path as a text */
export const pathText = (T, n) => put(n.path, T.nodes.every(x => /\./.test(x.t) || /^[01]$/.test(x.t)));
/* '' = the tree is whole and right; otherwise what is wrong, for the next try */
export function treeFault(T) {
  const by = new Map(); for (const n of T.nodes) { if (n.p[0] < 0 || n.p[0] > n.p[1]) return `The branch to "${n.ev}" carries ${n.t}, which is no probability.`; by.set(n.up, [...(by.get(n.up) || []), n]); }
  const rounded = T.nodes.some(n => /\.\d{2,}/.test(n.t)), one = l => { const s = total(l); return same(s, ONE) || rounded && Math.abs(s[0] / s[1] - 1) < .006 * l.length; };
  for (const [up, l] of by) { const at = up ? `"${T.nodes.find(n => n.id === up).ev}"` : 'the start'; if (!one(l.map(n => n.p))) return `The branches from ${at} add up to ${put(total(l.map(n => n.p)))}, not to 1: a branch is missing or wrong.`; if (new Set(l.map(n => n.ev)).size < l.length) return `Two branches from ${at} have the same name.`; }
  const E = leaves(T); if (!one(E.map(n => n.path))) return `The ends of all paths add up to ${put(total(E.map(n => n.path)))}, not to 1.`;
  const lie = E.find(n => n.said && !same(n.said, n.path) && Math.abs(n.said[0] / n.said[1] - n.path[0] / n.path[1]) > .0051); return lie ? `The path that ends in "${lie.ev}" has the probability ${put(lie.path)}, not ${put(lie.said)}.` : '';
}
/* the same for the rows of a drawing; a tree without probabilities is not measured here */
export const treeWrong = rows => { const T = treeOf(rows); return T ? treeFault(T) : ''; };
const sizes = T => leaves(T).map(n => n.path[0] / n.path[1]).filter(v => v > 0).sort((a, b) => a - b);
/* do two trees have the same paths? equal probabilities count one by one, a path with probability 0 may be left out */
export const sameTree = (A, B) => { const a = sizes(A), b = sizes(B); return A.stages === B.stages && a.length === b.length && a.every((v, i) => Math.abs(v - b[i]) < 6e-4); };

/* ---------- from the solution: «P(R₂|A∩R₁) = 3/5» ---------- */
const MEASURE = '(?<![A-Za-z\\u0621-\\u064A])([PpلحL])\\s*\\(', EQUALS = '((?:\\s*=\\s*(?:(?![PpلحL]\\s*\\()[^=،,؛;\\n])+)+)';
export function solvedTree(text) {
  const K = new Map(), cut = s => s.replace(/\s+/g, ' ').split(/[∩∧]/).map(x => x.trim()).filter(Boolean), id = L => L.join('∩');
  for (const m of west1(text).matchAll(new RegExp(MEASURE + '([^()=]+)\\)' + EQUALS, 'g'))) { const [ev, on = ''] = m[2].split(/[|∣/]/), E = cut(ev), v = ends(m[3]).filter(share); if (E.length !== 1 || !v.length || E[0].length > 14 || /^\d/.test(E[0]) || /^[A-Z]$/.test(E[0]) && /[<>≤≥]/.test(m[2])) continue; const at = id(cut(on)), k = K.get(at) || new Map(); if (!k.has(E[0])) k.set(E[0], v[v.length - 1]); K.set(at, k); }
  const first = K.get(''); if (!first || K.size < 2) return null;
  // «P(D|A) = 0.02» alone speaks of D and of its opposite; only when no point names more than one
  const later = [...K].filter(([at]) => at), lone = later.every(([, k]) => k.size === 1);
  const full = k => { if (!k) return null; const l = [...k]; if (lone && l.length === 1 && k !== first) { const p = share(l[0][1]); l.push([l[0][0] + '′', put(fr(p[1] - p[0], p[1]), /\./.test(l[0][1]))]); } const s = total(l.map(x => share(x[1]))); return l.length > 1 && (same(s, ONE) || l.some(x => /\.\d\d/.test(x[1])) && Math.abs(s[0] / s[1] - 1) < .006) ? l : null; };
  // the first stage: the events that the later stages go on from, not every probability that stands alone (the total probability of «blue» is no branch)
  const after = new Set(later.flatMap(([, k]) => [...k.keys()])), start = full(new Map([...first].filter(([n]) => K.has(n) && !after.has(n)))) || full(first); if (!start) return null;
  const R = []; let open = false, ragged = new Set(); const go = (L, kids) => { for (const [n, t] of kids) { const me = [...L, n], k = K.get(id(me)) || me.length > 1 && K.get(id([...me].reverse())), next = full(k); R.push([id(me), id(L), n, t]); if (k && !next) open = true; if (next && me.length < 6) go(me, next); else ragged.add(me.length); } };
  go([], start); const T = !open && ragged.size === 1 && !ragged.has(1) && R.length <= 64 ? treeOf(R) : null; return T && !treeFault(T) ? T : null;
}

/* ---------- from the story: boxes, draws, coins ---------- */
const KIND = [['حمر(?:اء|اوان|اوين|اوتان)?|احمر', 'حمراء', 'red'], ['زرق(?:اء|اوان|اوين)?|ازرق', 'زرقاء', 'blue'], ['بيض(?:اء|اوان|اوين)?|ابيض', 'بيضاء', 'white'], ['سود(?:اء|اوان|اوين)?|اسود', 'سوداء', 'black'], ['خضر(?:اء|اوان|اوين)?|اخضر', 'خضراء', 'green'], ['صفر(?:اء|اوان|اوين)|اصفر', 'صفراء', 'yellow'], ['تالف(?:ه|تان|تين)?', 'تالفة', 'defective'], ['معيب(?:ه|تان|تين)?', 'معيبة', 'faulty'], ['سليم(?:ه|تان|تين)?', 'سليمة', 'good|working'], ['صالح(?:ه|تان|تين)?', 'صالحة', 'sound']];
const NUMBER = { 'واحده': 1, 'كرتان': 2, 'كرتين': 2, 'اثنتان': 2, 'اثنتين': 2, 'ثلاث': 3, 'ثلاثه': 3, 'اربع': 4, 'اربعه': 4, 'خمس': 5, 'خمسه': 5, 'ست': 6, 'سته': 6, 'سبع': 7, 'سبعه': 7, 'ثمان': 8, 'ثماني': 8, 'تسع': 9, 'تسعه': 9, 'عشر': 10, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10 };
const THING = '(?:كرات|كره|بطاقات|بطاقه|مصابيح|مصباح|قطع|قطعه|balls?|marbles?|counters?|beads?|cards?|bulbs?|discs?|sweets?)', HOW = '(\\d+|' + Object.keys(NUMBER).join('|') + ')', num = w => NUMBER[w] || +w;
const BOX = '(?:صندوق|صناديق|كيس|اكياس|وعاء|اوعيه|حقيبه|سله|box(?:es)?|bags?|urns?|jars?)';
/* what lies in one box: [{ ev, n, ar, en }] */
function inside(t) {
  const O = []; for (const [ar, word, en] of KIND) { const m = new RegExp('(?:^|[^\\u0621-\\u064Aa-z\\d])و?' + HOW + '\\s+(?:' + THING + '\\s+)?(?:' + ar + '|' + en + ')(?![\\u0621-\\u064Aa-z])(?:\\s+' + THING + ')?(?:\\s*\\(\\s*([A-Za-z\\u0621-\\u064A])\\s*\\))?', 'i').exec(t); if (m) O.push({ n: num(m[1].toLowerCase()), sym: m[2], word, en: en.split('|')[0], at: m.index }); else if (new RegExp('(?:^|\\s)و?(?:كره|a|one)\\s+(?:' + ar + '|' + en + ')(?![\\u0621-\\u064Aa-z])', 'i').test(t) && !/(?:نسحب|سحب|احتمال|probability|drawn?)/i.test(t)) O.push({ n: 1, sym: (new RegExp('(?:' + ar + '|' + en + ')\\s*\\(\\s*([A-Za-z\\u0621-\\u064A])\\s*\\)', 'i').exec(t) || [])[1], word, en: en.split('|')[0], at: t.search(new RegExp('(?:كره|a|one)\\s+(?:' + ar + '|' + en + ')', 'i')) }); }
  const of = O.length === 1 && new RegExp(HOW + '\\s+(?:' + THING + ')[^.\\d]{0,20}(?:منها|بينها|من بينها|of which|of them|including)[^\\d]{0,12}$', 'i').exec(t.slice(0, O[0].at + 1)), bad = of && /معيبة|تالفة/.test(O[0].word); if (of && num(of[1].toLowerCase()) > O[0].n) O.push({ n: num(of[1].toLowerCase()) - O[0].n, word: bad ? 'سليمة' : 'غير ' + O[0].word, en: bad ? 'good' : 'not ' + O[0].en, at: 1e9 });
  return O.sort((a, b) => a.at - b.at);
}
const ORDER = { 'الاول': 'الأول', 'الثاني': 'الثاني', 'الثالث': 'الثالث', 'الرابع': 'الرابع' }, DRAW = /(?:^|[^\u0621-\u064A])[وف]?(?:[نيت]?سحب|اختير)|\bdrawn?\b|\bpicked\b|\btaken\b|\bchosen\b/i, SUB = '₁₂₃₄₅₆';
export function toldTree(problem) {
  const raw = west1(problem), t = plain1(problem).replace(/\bP\(/g, 'P('), low = t.toLowerCase(), latin = !/[\u0621-\u064A]{3}/.test(t);
  // coins: fair, or with the probability of one side given
  const coin = /(?:قطعه|قطعتي|عمله)\s+(?:نقود|نقد|معدنيه)|\bcoins?\b/i.exec(t); let S = null, kinds = null;
  if (coin && !new RegExp(BOX, 'i').test(t) && !/حجر نرد|زهر|\bdi(?:e|ce)\b/i.test(t)) {
    const k = /مرتين|twice|two times|قطعتي|two coins/i.test(t) ? 2 : (/(?:(\d+|ثلاث|اربع|خمس)\s+مرات|(\d+|three|four|five)\s+(?:times|coins))/i.exec(t) || []).slice(1).filter(Boolean).map(w => num(w.toLowerCase()))[0]; if (!k || k > 5) return null;
    const p0 = /غير (?:متزن|منتظم|عادل)|biased|unfair|متحيز/i.test(t) ? (/(?:صوره|heads?|P\(\s*[HصS]\s*\))[^\d\n]{0,20}(\d+\/\d+|0?\.\d+)/i.exec(t) || [])[1] : '1/2', p = p0 && share(p0); if (!p) return null; const q = fr(p[1] - p[0], p[1]), dec = /\./.test(p0);
    kinds = [{ ev: latin ? 'H' : 'صورة', word: 'صورة', en: 'head' }, { ev: latin ? 'T' : 'كتابة', word: 'كتابة', en: 'tail' }]; S = Array.from({ length: k }, () => () => [[kinds[0].ev, p, put(p, dec)], [kinds[1].ev, q, put(q, dec)]]);
  } else {
    if (!new RegExp(BOX, 'i').test(t) || /نرد|زهر|\bdi(?:e|ce)\b|نقود|\bcoin/i.test(t)) return null;
    // the boxes: «A: 4 red, 2 blue», «الصندوق الأول يحتوي على …», «Box 2 contains …»
    const mark = new RegExp('(?:^|\\n|[.؛;]\\s*|[,،]\\s*)\\s*(?:و?(?:ال)?' + BOX + '\\s+)?(?:\\(?([A-Zأ-ي])\\)?\\s*[:：])|(?:و?(?:ال)?' + BOX + ')\\s+(?:(الاول|الثاني|الثالث|الرابع)|\\(?([A-Z]|\\d)\\)?)(?=\\s)(?=[^.\\n]{0,40}(?:\\d|كر))|(?:^|[\\s،,])و?(الاول|الثاني|الثالث|الرابع)(?=\\s+(?:به|فيه|يحتوي|يحوي|بها|فيها))', 'gi'), M = [...t.matchAll(mark)], B = [];
    M.forEach((m, i) => { const seg = t.slice(m.index + m[0].length, i + 1 < M.length ? M[i + 1].index : undefined).split(/\n|\.\s/)[0].split(DRAW)[0], C = inside(seg), nm = ORDER[m[2] || m[4]] || m[1] || m[3]; if (C && C.length > 1 && !B.some(b => b.nm === nm)) B.push({ nm, C }); });
    const many = new RegExp('صناديق|صندوق(?:ان|ين)|كيس(?:ان|ين)|اكياس|اوعيه|\\b(?:two|three|four|2|3|4) (?:boxes|bags|urns|jars)', 'i').test(t); if (many && B.length < 2) return null;
    const boxes = B.length > 1 ? B : [{ nm: '', C: inside(t.split(DRAW)[0]) }]; if (!boxes.every(b => b.C && b.C.length > 1)) return null;
    const after = new RegExp('(?:نسحب|سحبت|سحب|يسحب|تسحب|drawn?|draws?|picks?|picked|taken?|takes)[^.\\n]{0,40}?(كرتان|كرتين|بطاقتين|بطاقتان|مصباحين|مصباحان|قطعتين|قطعتان|(?:' + HOW + ')\\s+' + THING + ')', 'i').exec(t) || new RegExp('()((?:' + HOW + ')\\s+' + THING + ')\\s+(?:are|is)\\s+(?:drawn|picked|taken|chosen)', 'i').exec(t), word = after && (after[2] || after[1]), k = !word ? boxes.length > 1 && /(?:نسحب|سحبت|سحب|يسحب|تسحب|drawn?|picked|taken)[^.\n]{0,20}(?:كره|a ball|one ball)/i.test(t) ? 1 : 0 : /(?:ين|ان)$/.test(word) ? 2 : num((/^\S+/.exec(word) || [''])[0].toLowerCase()); if (!k || k > 5 || boxes.length < 2 && k < 2) return null;
    const keep = /(?:دون|بدون|بلا|من غير)\s+(?:ال)?(?:ارجاع|اعاده|احلال)|without (?:replacement|replacing)|(?:لا|لم) (?:ترجع|تعاد|نرجع)/i.test(t), back = /(?:مع|ب)\s*(?:ال)?(?:ارجاع|اعاده|احلال)|with replacement|(?:^|\s)(?:اعيدت|ارجعت|تعاد|ترجع)|replaced/i.test(t.replace(/(?:دون|بدون|بلا|من غير|without)\s+\S+/gi, ' ')); if (k > 1 && keep === back) return null;
    const syms = boxes.every(b => b.C.every(c => c.sym)), nameOf = c => syms ? c.sym : latin ? c.en : c.word; kinds = [...new Map(boxes.flatMap(b => b.C).map(c => [nameOf(c), { ev: nameOf(c), word: c.word, en: c.en }])).values()];
    const pick = boxes.map(b => (new RegExp('[PpلحL]\\s*\\(\\s*' + b.nm + '\\s*\\)\\s*=\\s*(\\d+(?:\\.\\d+)?(?:\\s*/\\s*\\d+)?)').exec(raw) || [])[1]); let w = pick.every(Boolean) ? pick : pick.some(Boolean) ? null : /عشوائي|random/i.test(t) && !/احتمال (?:ال)?(?:اختيار|مكتوب|موضح)/.test(t) ? boxes.map(() => '1/' + boxes.length) : null; if (boxes.length > 1 && !w) return null;
    const draw = i => h => { const b = boxes[boxes.length > 1 ? h[0] : 0], C = b.C.map(c => ({ ev: nameOf(c), n: c.n })); if (!back) for (const e of h.slice(boxes.length > 1 ? 1 : 0)) C[e].n--; const all = C.reduce((s, c) => s + c.n, 0); return all > 0 && C.every(c => c.n >= 0) ? C.map(c => [c.ev, fr(c.n, all), put(fr(c.n, all))]) : null; };
    S = [...(boxes.length > 1 ? [() => boxes.map((b, i) => [b.nm, share(w[i]), w[i].replace(/\s/g, '')])] : []), ...Array.from({ length: k }, (_, i) => draw(i))];
    S.boxed = boxes.length > 1;
  }
  const R = [], D = S.length - (S.boxed ? 1 : 0); let dead = false;
  const go = (up, h, i) => { if (i === S.length) return; const l = S[i](h); if (!l) { dead = true; return; } l.forEach(([ev, p, txt], j) => { const id = up + '/' + j, n = i + 1 - (S.boxed ? 1 : 0); R.push([id, up, n && D > 1 && ev.length === 1 ? ev + SUB[n - 1] : ev, txt]); if (p[0]) go(id, [...h, j], i + 1); }); };
  go('', [], 0); if (dead || R.length > 64) return null; const T = treeOf(R); return T && !treeFault(T) ? { ...T, kinds } : null;
}
/* the tree of a problem: what the solution and the story say together. null when neither says enough, or when they say different things */
export function chanceTree(problem, text) { const A = solvedTree(text), B = toldTree(problem); if (A && B) return sameTree(A, B) ? { ...A, kinds: B.kinds } : A.stages < B.stages ? B : null; return A || B; }

/* ---------- the law of a random variable ---------- */
/* «P(X = 0) = 1/5 = 18/90» for every value: { p, n: names, x: values, v: probabilities, t: as they are written, with one denominator when the solution has it } */
export function law(text) {
  const by = new Map(); let p = '', n = ''; for (const m of west1(text).matchAll(new RegExp(MEASURE + '\\s*([A-Za-z\\u0621-\\u064A])ـ?\\s*=\\s*(-?\\d+(?:\\.\\d+)?)\\s*\\)' + EQUALS, 'g'))) { const E = ends(m[4]).filter(share); if (!E.length || n && m[2] !== n) continue; p = m[1]; n = m[2]; by.set(m[3], [...(by.get(m[3]) || []), ...E]); }
  const val = c => { const q = share(c); return q[0] / q[1]; }, x = [...by.keys()].sort((a, b) => a - b), v = x.map(k => val(by.get(k)[0])); if (x.length < 2 || x.length > 8 || Math.abs(v.reduce((a, b) => a + b, 0) - 1) > .006 || x.some((k, i) => by.get(k).some(c => Math.abs(val(c) - v[i]) > .006))) return null;
  const den = c => (/\/\s*\(?(\d+)/.exec(c) || [])[1], one = by.get(x[0]).map(den).find(d => d && x.every(k => by.get(k).some(c => den(c) === d))); return { p, n, x, v, t: x.map(k => by.get(k).find(c => one && den(c) === one) || by.get(k)[by.get(k).length - 1]) };
}
/* the same law counted on the tree: X = the number of red balls, of heads. null when the story does not say what X counts */
export function countLaw(problem, T) {
  if (!T || !T.kinds) return null; const t = plain1(problem), m = /([A-Za-zسص])\s*(?:هو|=|be|is|يمثل|يعبر عن|المتغير العشوائي الذي يمثل)?\s*(?:ال)?(?:عدد|the number of|number of)\s+([^.\n،,؛]{2,50})/i.exec(t) || /()(?:المتغير العشوائي|random variable)[^.\n]{0,40}?(?:عدد|number of)\s+([^.\n،,؛]{2,50})/i.exec(t); if (!m) return null;
  const K = T.kinds.filter(k => { const c = KIND.find(c => c[1] === k.word); return new RegExp((c ? c[0] + '|' + c[2] : plain1(k.word) + '|' + k.en) + '|(?:^|\\s)' + k.ev + '(?:\\s|$)', 'i').test(m[2]); }); if (K.length !== 1) return null;
  const by = new Map(T.nodes.map(n => [n.id, n])), base = s => s.replace(/[₁-₆]/g, ''), L = new Map(); for (const n of leaves(T)) { let c = 0; for (let q = n; q; q = by.get(q.up)) if (base(q.ev) === K[0].ev) c++; L.set(c, plus(L.get(c) || [0, 1], n.path)); }
  const x = [...L.keys()].filter(k => L.get(k)[0]).sort((a, b) => a - b), q = x.map(k => L.get(k)); return x.length > 1 ? { p: 'P', n: m[1] || 'X', x: x.map(String), v: q.map(f => f[0] / f[1]), t: q.map(f => put(f)) } : null;
}
/* the law that the table and the bars are drawn from: the written one, compared with the tree when there is one */
export function lawOf(problem, text) { const W = law(text) || law(problem), C = countLaw(problem, chanceTree(problem, text)); if (W && C) { const z = new Map(C.x.map((k, i) => [+k, C.v[i]])); return W.x.every((k, i) => Math.abs((z.get(+k) || 0) - W.v[i]) < .006) ? W : null; } return W || C; }

/* ---------- the data of a histogram and of a box plot ---------- */
/* «from 0 to less than 10: 6, from 10 to less than 20: 12»: classes of one width without a gap. { edges, f } or null */
export function classes(problem) {
  const t = plain1(problem), L = [...t.matchAll(/(?:من\s+)?(\d+(?:\.\d+)?)\s*(?:الي|ل|-|to|≤\s*[a-zسص]\s*<)\s*(?:(?:اقل من|less than|under|below)\s*)?(\d+(?:\.\d+)?)\s*(?:[:：=]|تكرارها|,? frequency)\s*(\d+)(?!\d|\.\d)/gi)].map(m => [+m[1], +m[2], +m[3]]);
  const w = L.length && L[0][1] - L[0][0]; return L.length > 1 && L.length < 13 && w > 0 && L.every(([a, b], i) => Math.abs(b - a - w) < 1e-9 && (!i || a === L[i - 1][1])) ? { edges: [L[0][0], ...L.map(x => x[1])], f: L.map(x => x[2]) } : null;
}
/* least, quartiles and greatest of a list of data. The solution decides how the quartiles are taken; where it names none they are the medians of the two halves */
export function five(problem, text) {
  const t = plain1(problem), run = [...t.matchAll(/\d+(?:\.\d+)?(?:\s*[،,؛;]\s*(?:و\s*)?\d+(?:\.\d+)?){4,}/g)].map(m => m[0].match(/\d+(?:\.\d+)?/g).map(Number)).sort((a, b) => b.length - a.length); if (!run.length || run[1] && run[1].length === run[0].length) return null;
  const V = run[0].slice().sort((a, b) => a - b), n = V.length, mid = l => l.length % 2 ? l[(l.length - 1) / 2] : (l[l.length / 2 - 1] + l[l.length / 2]) / 2, s = plain1(text), said = rx => { const m = new RegExp('(?:' + rx + ')[^\\n]*').exec(s); if (!m) return null; const line = m[0] + (s.slice(m.index + m[0].length).split('\n')[1] && !/\d/.test(m[0].replace(/[QRر][₁₂₃123]/g, '')) ? ' ' + s.slice(m.index + m[0].length).split('\n')[1] : ''), N = line.replace(/[QRر][₁₂₃123]/g, '').split(/[،,؛;]/)[0].match(/\d+(?:\.\d+)?/g); return N ? +N[N.length - 1] : null; };
  const m = mid(V), q1 = said('الربيع (?:الاول|الادني)|Q[1₁]|lower quartile|first quartile'), q3 = said('الربيع (?:الثالث|الاعلي)|Q[3₃]|upper quartile|third quartile'), a = q1 === null ? mid(V.slice(0, Math.floor(n / 2))) : q1, b = q3 === null ? mid(V.slice(Math.ceil(n / 2))) : q3, sm = said('(?<!اولا )(?:الوسيط|[Mm]edian)');
  return sm !== null && sm !== m || !(V[0] <= a && a <= m && m <= b && b <= V[n - 1]) || V[0] === V[n - 1] ? null : [V[0], a, m, b, V[n - 1]];
}
