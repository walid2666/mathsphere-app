/* THE PLAN OF A PROBLEM (Walid, 2026-12-31): what is asked, one entry with an id for every request, what each one has to show, and in which state it is.
   Written once here, used by the server (worker.js) and, through server/tests/sync.mjs, by the app (www/svplan.js); a test compares the two.
   Nothing in this file knows a particular problem: it reads relations, names, counts and data. No AI, no page, no network. */

/* ---------- text ---------- */
const AR = '\\u0621-\\u064A', dig = s => String(s == null ? '' : s).replace(/[٠-٩]/g, c => '٠١٢٣٤٥٦٧٨٩'.indexOf(c)).replace(/٫/g, '.').replace(/[−–]/g, '-').replace(/[\u200e\u200f\u2066-\u2069\u0640]/g, '');
export const flat = s => dig(s).replace(/[\u064B-\u0652]/g, '').replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').toLowerCase();
const has = (t, ar, la) => new RegExp('(?:^|[^' + AR + '])[وفثبل]?(?:ال|لل)?(?:' + ar + ')(?![' + AR + '])' + (la ? '|(?:^|[^a-zà-ÿ])(?:' + la + ')(?![a-zà-ÿ])' : '')).test(t);
const COUNT = { 'واحد': 1, 'واحده': 1, 'اثنين': 2, 'اثنان': 2, 'اثنتين': 2, 'ثلاث': 3, 'ثلاثه': 3, 'اربع': 4, 'اربعه': 4, 'خمس': 5, 'خمسه': 5, 'ست': 6, 'سته': 6, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, deux: 2, trois: 3, dos: 2, tres: 3, dois: 2, duas: 2 };
export const numbers = s => (dig(s).match(/\d+(?:\.\d+)?/g) || []).map(Number);

/* ---------- the requests that the words themselves show ---------- */
const VERB = [
  ['draw', 'ا?رسم(?:ي|وا|ا)?|نرسم|خطط|انشي(?:ء)?|انشئ|مثل(?:ي|وا)?|ظلل|لون|كون|صمم', 'draw|sketch|plot|graph|construct|shade|represent|dessine[rz]?|trace[rz]?|représente[rz]?|construis|dibuja|traza|representa|desenh[ae]|esboça'],
  ['proof', 'برهن(?:ي)?|اثبت(?:ي)?', 'prove|show that|démontre[rz]?|prouve[rz]?|demuestra|demonstr[ae]|mostre que'],
  ['explain', 'اشرح|فسر|علل|برر|وضح|لماذا|ناقش', 'explain|justify|why|describe|explique[rz]?|justifie[rz]?|explica|justifica|porquê|por qué'],
  ['compare', 'قارن(?:ي)?|ايهما|رتب(?:ي)?', 'compare|which is (?:greater|less|more|larger|smaller)|order|comparez|compara'],
  ['calc', 'احسب(?:ي)?|اوجد(?:ي)?|جد|حل|بسط|حلل|اختصر|ما|كم|استنتج|اكتب|حدد|عين|عبر|حول|قدر|اكمل', 'find|calculate|compute|solve|simplify|evaluate|factor(?:ise|ize)?|what|how (?:many|much|far|long)|determine|write|estimate|calcule[rz]?|trouve[rz]?|résou[sd]re?|halla|encuentra|calcula|resuelve|determina|cuánt[oa]s?|encontra|resolve|quant[oa]s?']
];
const VRX = VERB.map(([k, a, l]) => [k, new RegExp('(?:^|[\\s:،,.؛;)(])(?:ثم\\s+)?[وفث]?(?:' + a + ')(?:ها|ه|هم|هما)?(?![' + AR + '])|(?:^|[^a-zà-ÿ])(?:' + l + ')(?![a-zà-ÿ])', 'g')]);
const PARTRX = /^\s*[([]?((?:\d{1,2}(?:[-.]\d{1,2})?)|[اأبجده]|جـ|هـ|[a-hivx]{1,3})\s?[)\].:-](?!\d)\s*(?=\S)/i, BULLET = /^\s*[•●▪*\-–]\s+/;
const SUPPORT = /^(?:[وف]?(?:ثم\s+)?(?:اكتب|ضع|سم|حدد|بين|وضح|اختر|استخدم|label|write|name|mark|give|add|use|choose|show)\S*)\s[^.]{0,60}?(?:عنوان|تسمي|مسمي|محور|محاور|مفتاح|مقياس|زاوي|راس|رؤوس|نقط|title|label|ax[ei]s|key|scale|angle|vert|point)/;
/* clauses with their kind: "ارسم … ثم احسب … واكتب العنوان" is one drawing (with a title) and one value */
export function clauses(problem) {
  const out = []; let part = '', order = 0; const L = String(problem || '').split('\n').filter(s => s.trim());
  L.forEach((raw, li) => {
    const bullet = BULLET.test(raw), m = PARTRX.exec(raw), q = m && (L.length > 1 || li) ? dig(m[1]) : ''; if (q) part = q; const body = q ? raw.slice(m[0].length) : raw.replace(BULLET, ''), f = flat(body), at = [];
    for (const [k, rx] of VRX) { rx.lastIndex = 0; let z; while (z = rx.exec(f)) { at.push([z.index + (/^[\s:،,.؛;)(]/.test(z[0]) ? 1 : 0), k]); if (z.index === rx.lastIndex) rx.lastIndex++; } }
    at.sort((a, b) => a[0] - b[0] || (a[1] === 'draw' ? -1 : 1));
    const cut = at.filter((x, i) => !i || x[0] > at[i - 1][0] + 1);
    cut.forEach(([i, k], n) => { const t = f.slice(i, n + 1 < cut.length ? cut[n + 1][0] : undefined).trim().replace(/[\s،,؛;]+(?:و|ثم)?$/, ''); out.push({ i: order++, part, line: li, bullet, k, t, lead: n ? '' : f.slice(0, i) }); });
    if (!cut.length) out.push({ i: order++, part, line: li, bullet, k: '', t: f, lead: '' });
  });
  return out;
}

/* ---------- data: named values, points, sides, laws ---------- */
/* «الأسد: 8 طلاب، الفيل: 4 طلاب» · "Lion 8, elephant 4" · a table row "name | 3" */
export function pairs(problem) {
  const t = dig(problem), tries = [/([^\d:،,؛;()|=\n.]{1,30}?)\s*(?::|=|\|)\s*(\d+(?:\.\d+)?)(?!\s*[:\d])\s*([^\d،,؛;()|=\n.:]{0,18})/g]; let best = [];
  for (const rx of tries) for (const seg of t.split('\n').concat(t)) { const o = []; seg.replace(rx, (m, n, v, u) => { n = n.replace(/^\s*(?:و(?=ال))?/, '').replace(/^.*(?:كالتالي|التاليه|الاتيه|النتائج)\s*/, '').trim(); if (n && n.length <= 26 && /[A-Za-zÀ-ÿ\u0621-\u064A]/.test(n) && !/^(?:[a-z]|[\u0621-\u064A])$/i.test(n)) o.push({ n, v: +v, u: u.trim() }); return m; }); if (o.length > best.length) best = o; }
  // two rows of a table: names, then as many numbers
  if (best.length < 2) { const R = t.split('\n').map(r => r.split(/\s*\|\s*/).map(c => c.trim()).filter(Boolean)); for (let i = 0; i + 1 < R.length; i++) { const a = R[i], b = R[i + 1]; if (a.length >= 3 && a.length === b.length && b.slice(1).every(c => /^\d+(?:\.\d+)?$/.test(c)) && a.slice(1).every(c => !/^\d+(?:\.\d+)?$/.test(c))) best = a.slice(1).map((n, j) => ({ n, v: +b[j + 1], u: '' })); } }
  const seen = new Set(); return best.length >= 2 && best.every(p => !seen.has(p.n) && seen.add(p.n)) ? best : [];
}
/* A(2, 3) · أ(٢ ، ٣) */
export function points(problem) { const o = []; dig(problem).replace(/([A-Z]|[\u0621-\u064A]ـ?)\s?(['′]?)\s*\(\s*(-?\d+(?:\.\d+)?)\s*[,،;]\s*(-?\d+(?:\.\d+)?)\s*\)/g, (m, n, q, x, y) => { if (!o.some(p => p.t === n + q)) o.push({ t: n + q, x: +x, y: +y }); return m; }); return o; }
/* pairs of straight lines and their relation: «AB يوازي CD», "XY intersects UV", «أ ب ⊥ جـ د» */
const NAME2 = '([A-Z]\\s?[A-Z]|[\\u0621-\\u064A]ـ?\\s[\\u0621-\\u064A]ـ?)(?![A-Za-z\\u0621-\\u064A])';
const RELW = [['par', '(?:يوازي|توازي|//|∥|\\|\\||is parallel to|parallel to|est parallèle à|es paralel[ao] a|é paralel[ao] a)'], ['perp', '(?:عمودي(?:ه)? علي|يعامد|تعامد|⊥|is perpendicular to|perpendicular to|est perpendiculaire à|es perpendicular a|é perpendicular a)'], ['cross', '(?:يتقاطع مع|يقطع|تقطع|intersects?|cuts|coupe|corta(?: a)?)']];
export function relations(problem) {
  const t = dig(problem).replace(/[\u064B-\u0652\u0305]/g, '').replace(/[أإآ](?=[\u0621-\u064A])/g, 'ا').replace(/[إآ]/g, 'أ').replace(/ى/g, 'ي').replace(/ة/g, 'ه'), o = [], W = '(?:\\s|المستقيم|القطعه|المستقيمه|الشعاع|the|line|segment|ray|droite|recta|reta|la|le|a)*';
  for (const [k, w] of RELW) t.replace(new RegExp('(?:^|[^A-Za-z\\u0621-\\u064A])' + NAME2 + '\\s*' + w + '\\s*' + W + NAME2, 'g'), (m, a, b) => { const z = s => s.replace(/[\sـ]/g, ''); if (z(a) !== z(b) && !o.some(r => r.k === k && r.a === z(a) && r.b === z(b))) o.push({ k, a: z(a), b: z(b) }); return m; });
  return o;
}

/* ---------- what a drawing has to show ("demand"). fam = the family of drawing; everything else is measured on the finished drawing ---------- */
const FAM = [ // the first that fits; a word inside another request never reaches this list, because every clause is read on its own
  ['hist', 'مدرج(?:ا)?(?: تكراري(?:ا)?)?', 'histogram(?:me|a)?'], ['pie', 'القطاعات|قطاعات دائري[هة]|قطاعات|دائريه', 'pie (?:chart|graph)|circle graph|diagramme circulaire|(?:gráfic[oa]|diagrama) circular'], ['box', 'صندوق(?: و?ا?ل?طرفي\\S*)?', 'box(?:[- ]and[- ]whiskers?)?(?: ?plot| diagram)|boîte à moustaches|diagrama de caja'], ['scatter', 'انتشار|تشتت', 'scatter ?(?:plot|graph|diagram)|nuage de points|dispersi[óo]n|dispersão'],
  ['venn', 'فن', 'venn'], ['tree', 'شجر(?:ه|ي|يه)?', 'tree(?: diagram)?|arbre|árbol|árvore'], ['numline', 'خط (?:ال)?اعداد', 'number line|droite (?:graduée|numérique)|recta (?:num[eé]rica|graduada)|reta num[eé]rica'], ['bars', 'اعمده|عمودي(?:ا)? مزدوج', 'bar (?:graph|chart|diagram)|diagramme en (?:barres|bâtons)|(?:gráfic[oa]|diagrama) de barras'], ['dots', 'نقاط مجمعه|مخطط (?:ال)?نقاط|لوحه نقاط', 'dot plot|line plot'], ['linegraph', '(?:خطوط|خط) (?:ال)?بياني(?:ه)?|منكسر|مضلع تكراري', 'line graph|frequency polygon'],
  ['solid', 'مكعب(?:ا)?|متوازي(?: ال)? ?(?:ال)?مستطيلات|اسطوان(?:ه|ي)|مخروط(?:ا)?|كره|هرم(?:ا)?|منشور(?:ا)?|مجسم(?:ا)?', 'cube|cuboid|cylinder|cone|sphere|pyramid|prism|cylindre|cône|cilindro|cono'],
  ['forces', 'القوي|قوي|مخطط الجسم الحر', 'free[- ]body|forces?'], ['vector', 'متجه(?:ا|ات|ين)?', 'vectors?|vecteurs?|vector(?:es)?|vetor(?:es)?'],
  ['transform', 'انعكاس|دوران|انتقال|ازاحه|تكبير|تصغير|تمدد', 'reflection|reflect(?:ed)?|rotat(?:e|ion|ed)|translat(?:e|ion|ed)|dilat(?:e|ion)|enlarge(?:ment)?'],
  ['lines', 'متوازيه|متوازيين|متوازيان|متعامده|متعامدين|متعامدان|متقاطعه|متقاطعين|متقاطعان|مستقيم(?:ا|ين|ان|ات)?|شعاع(?:ا|ين)?|قطعه مستقيمه|قطعتين مستقيمتين', 'parallel lines|perpendicular lines|intersecting lines|(?:a|two|the) lines?|rays?|segments?'],
  ['polygon', 'مثلث(?:ا|ين|ان|ات)?|مربع(?:ا|ين|ان)?|مستطيل(?:ا|ين|ان)?|معين(?:ا|ين)?|شبه(?:ي)? منحرف|متوازي(?:ي)? (?:ال)?اضلاع|رباعي(?:ي|ا)?(?: (?:ال)?اضلاع)?|(?:شكل(?:ا|ين)?) رباعي(?:ا|ين)?|خماسي(?:ا)?|سداسي(?:ا)?|مضلع(?:ا|ين)?', 'triangles?|squares?|rectangles?|rhombus(?:es)?|trapez(?:oid|ium)s?|parallelograms?|quadrilaterals?|pentagons?|hexagons?|polygons?|carré|losange|cuadrado|quadrado|triángulo|triângulo'],
  ['angle', 'زاويه|زاويتين|زوايا', 'angles?|ángulos?|ângulos?'], ['circle', 'دائره|دائرتين|نصف دائره', 'circles?|cercles?|círculos?'],
  ['graph', 'منحني|داله|الداله|بياني(?:ا)?|المستوي الاحداثي|احداثي', 'function|curve|parabola|graph|coordinate (?:plane|grid)|courbe|graphiquement|gr[áa]ficamente'], ['clock', 'الساعه|عقارب', 'clock'], ['fraction', 'كسر|الكسر|كسور', 'fractions?'], ['array', 'مصفوفه|شبكه', 'array'], ['place', 'القيمه المكانيه|جدول المنازل', 'place value']
];
const SIDES = [[3, 'مثلث(?:ا|ين|ان|ات)?', 'triangles?|tri[áâ]ngulos?'], [4, 'رباعي(?:ي|ا|ين)?(?: (?:ال)?اضلاع)?|مربع(?:ا|ين|ان)?|مستطيل(?:ا|ين|ان)?|معين(?:ا|ين)?|شبه(?:ي)? منحرف|متوازي(?:ي)? (?:ال)?اضلاع', 'quadrilaterals?|squares?|rectangles?|rhombus(?:es)?|trapez(?:oid|ium)s?|parallelograms?'], [5, 'خماسي(?:ا)?', 'pentagons?'], [6, 'سداسي(?:ا)?', 'hexagons?']];
const SHAPE = [['rhombus', 'معين(?:ا|ين)?', 'rhombus(?:es)?|losanges?'], ['square', 'مربع(?:ا|ين|ان)?', 'squares?|carrés?|cuadrados?|quadrados?'], ['rect', 'مستطيل(?:ا|ين|ان)?', 'rectangles?|rectángulos?|retângulos?'], ['para', 'متوازي(?:ي)? (?:ال)?اضلاع', 'parallelograms?|parallélogrammes?|paralelogramos?'], ['trap', 'شبه(?:ي)? منحرف', 'trapez(?:oid|ium)s?|trapèzes?|trapecios?|trapézios?']];
const SOLID = [['cuboid', 'متوازي(?: ال)? ?(?:ال)?مستطيلات', 'cuboid|rectangular prism'], ['cube', 'مكعب(?:ا)?', 'cube'], ['cylinder', 'اسطوان(?:ه|ي)', 'cylinder|cylindre|cilindro'], ['cone', 'مخروط(?:ا)?', 'cone|cône|cono'], ['sphere', 'كره', 'sphere|sphère|esfera'], ['pyramid', 'هرم(?:ا)?', 'pyramide?|pir[áâ]mide'], ['prism', 'منشور(?:ا)?', 'prisme?']];
const pick = (t, list) => { for (const [k, a, l] of list) if (has(t, a, l)) return k; return ''; };
const howMany = t => { if (/شكلين|مثلثين|مربعين|مستطيلين|رباعيي|زاويتين|دائرتين|مختلفين|مختلفتين|شعاعين|قطعتين/.test(t)) return 2; const m = /(?:^|\s)(\d|[a-z]+|[\u0621-\u064A]+)\s+(?:مثلثات|اشكال|مضلعات|زوايا|مستطيلات|مربعات|(?:different |distinct |equal )?(?:triangles|quadrilaterals|polygons|figures|shapes|angles|rectangles|squares))/.exec(t); return m ? (+m[1] || COUNT[m[1]] || 1) : 1; };
const about = t => { const a = [], n = /(?:اصغر من|اقل من|less than|smaller than|<)\s*90|زاويه حاده|زوايا حاده|الزاويه الحاده|acute/.test(t); if (n) a.push('acute'); if (/(?:اكبر من|more than|greater than|>)\s*90|منفرج|obtuse/.test(t)) a.push('obtuse'); if (/قائم|right[- ]angl/.test(t) || /(?:قياسها|يساوي|=)\s*90/.test(t)) a.push('right'); return a; };

/* the demand of one drawing clause. `whole` = the whole problem (its data), `after` = what is said about the same drawing later */
export function demand(t, whole, after) {
  const s = t + ' ' + (after || ''), w = flat(whole), fam = pick(t, FAM) || pick(s, FAM), d = { fam: fam || 'any', n: 1 };
  if (fam === 'bars' || fam === 'pie' || fam === 'hist') { const P = pairs(whole); if (P.length) d.data = P; const m = /(?:مقياس|بمقياس|scale|échelle|escala)\D{0,14}(\d+(?:\.\d+)?)/.exec(w); if (m) d.scale = +m[1]; if (/عنوان|title|titre|t[ií]tulo/.test(s)) d.title = 1; if (/تسمي|مسمي|سم المحور|label|محاور|محورين|axes/.test(s)) d.axes = 1; if (/افقي/.test(t) && !/المحور الافقي/.test(t)) d.flat = 1; }
  if (fam === 'lines') { const R = relations(whole), here = relations(t.toUpperCase()), mine = here.length ? R.filter(r => here.some(h => h.a.toLowerCase() === r.a.toLowerCase() && h.b.toLowerCase() === r.b.toLowerCase())) : R; d.rel = mine.length ? mine : []; const k = /متواز|parallel/.test(t) ? 'par' : /متعامد|perpendicular/.test(t) ? 'perp' : /متقاطع|intersect/.test(t) ? 'cross' : ''; if (!d.rel.length && k) d.rel = [{ k, a: '', b: '' }]; if (k) d.rel = d.rel.filter(r => r.k === k || k === 'cross' && r.k === 'perp'); if (/شعاع|\bray/.test(t)) d.ends = 'ray'; else if (/قطعه|قطعتين|segment/.test(t)) d.ends = 'seg'; else d.ends = 'line'; if (!d.rel.length) { const m = new RegExp('(?:المستقيم|الشعاع|القطعه المستقيمه|line|ray|segment)\\s+' + NAME2).exec(dig(whole)); if (m) d.name = m[1].replace(/[\sـ]/g, ''); } }
  if (fam === 'polygon') { d.sides = pick(t, SIDES) || 0; d.shape = pick(t, SHAPE); d.n = howMany(t); if (/مختلف|differ|distinct/.test(t)) d.diff = 1; d.ang = about(s); d.markAng = /(?:حدد|عين|ضع علامه|mark|identify|label)[^.]{0,20}(?:زاوي|angle)/.test(s) ? 1 : 0; const P = points(whole); if (P.length >= 3) d.pts = P; }
  if (fam === 'angle') { d.deg = [...new Set((t.match(/\d+(?:\.\d+)?(?=\s*(?:°|درج|deg))/g) || []).map(Number))]; d.ang = about(t); d.n = Math.max(1, d.deg.length, howMany(t)); }
  if (fam === 'solid') d.solid = pick(t, SOLID);
  if (fam === 'graph') { const P = points(whole); if (P.length) d.pts = P; }
  if (fam === 'numline' || fam === 'fraction' || fam === 'place') d.vals = numbers(t.replace(/خط (?:ال)?اعداد/g, ''));
  if (fam === 'transform') { const P = points(whole); if (P.length) d.pts = P; }
  return d;
}
/* every drawing that the problem orders. `on` = the problem orders one for certain (mustDraw, or the reader said so); a clause «مثّل» or «ارسم» alone is not enough */
export function demands(problem, on) {
  if (!on) return []; const C = clauses(problem), out = [];
  C.forEach((c, i) => {
    if (c.k !== 'draw') return; let after = ''; for (let j = i + 1; j < C.length && C[j].part === c.part; j++) { if (C[j].k === 'draw' || C[j].k === 'proof') break; if (SUPPORT.test(C[j].t) || /زاوي|عنوان|تسمي|محور|angle|title|label|ax[ei]s/.test(C[j].t)) { after += ' ' + C[j].t; C[j].of = c.i; } }
    const p = out[out.length - 1]; if (p && p.line === c.line && !pick(c.t, FAM)) { p.more = (p.more || '') + ' ' + c.t; return; }
    out.push({ ...demand(c.t, problem, after), part: c.part, line: c.line, t: c.t.slice(0, 160) });
  });
  return out.map((d, i) => ({ id: 'd' + (i + 1), ...d })).slice(0, 8);
}

/* ---------- is this drawing the one that is asked for? Measured on its data, never believed from its words ---------- */
const KINDS = { bars: /^(?:bars|chart)$/, hist: /^hist$/, pie: /^pie$/, box: /^box$/, scatter: /^plane$/, dots: /^dots$/, linegraph: /^plane$/, venn: /^venn$/, tree: /^tree$/, numline: /^(?:line|interval)$/, solid: /^(?:shape|solid)$/, forces: /^figure$/, vector: /^(?:figure|plane)$/, transform: /^(?:plane|figure)$/, lines: /^(?:figure|plane)$/, polygon: /^(?:figure|shape|plane)$/, angle: /^(?:angle|figure|turn)$/, circle: /^(?:figure|shape|plane)$/, graph: /^(?:plane|grid)$/, clock: /^clock$/, fraction: /^(?:fraction|line|equal|parts|figure)$/, array: /^(?:array|groups|figure)$/, place: /^place$/ };
const near = (a, b) => Math.abs(a - b) < 1e-6 * (1 + Math.abs(a)), name = s => dig(s).replace(/[\u064B-\u0652\u0305\s⃗ـ]/g, '').toUpperCase(), word = s => flat(s).replace(/[^\u0621-\u064Aa-zà-ÿ0-9]/g, '').replace(/^ال/, '');
const seg = l => [l.p[0], l.p[1], l.p[l.p.length - 2], l.p[l.p.length - 1]], dir = q => { const n = Math.hypot(q[2] - q[0], q[3] - q[1]) || 1; return [(q[2] - q[0]) / n, (q[3] - q[1]) / n]; };
/* a line by its name: its own text, or two marked points that lie on it */
function lineOf(d, nm) { if (!nm) return null; const L = (d.lines || []).filter(l => !l.close), A = L.find(l => name(l.t) === nm || name(l.t) === nm.split('').reverse().join('')); if (A) return A; const p = nm.split('').map(c => (d.pts || []).find(q => name(q.t) === c)); if (p.some(q => !q)) return null; const on = (l, q) => { const s = seg(l), u = dir(s); return Math.abs((q.x - s[0]) * u[1] - (q.y - s[1]) * u[0]) < 1e-3 * (1 + Math.hypot(s[2] - s[0], s[3] - s[1])); }; return L.find(l => p.every(q => on(l, q))) || null; }
export function measure(k, a, b) { const p = seg(a), q = seg(b), u = dir(p), v = dir(q), c = Math.abs(u[0] * v[1] - u[1] * v[0]), dot = Math.abs(u[0] * v[0] + u[1] * v[1]); if (k === 'par') return c < 1e-3 && Math.abs((q[0] - p[0]) * u[1] - (q[1] - p[1]) * u[0]) > 1e-3; if (k === 'perp') return dot < 1e-3 && meet(p, q); return c > .05 && meet(p, q); }
const meet = (p, q) => { const d = (p[2] - p[0]) * (q[3] - q[1]) - (p[3] - p[1]) * (q[2] - q[0]); if (Math.abs(d) < 1e-9) return false; const s = ((q[0] - p[0]) * (q[3] - q[1]) - (q[1] - p[1]) * (q[2] - q[0])) / d, t = ((q[0] - p[0]) * (p[3] - p[1]) - (q[1] - p[1]) * (p[2] - p[0])) / d; return s > -1e-6 && s < 1 + 1e-6 && t > -1e-6 && t < 1 + 1e-6; };
export function corners(p) { const n = p.length / 2, o = []; let area = 0; for (let i = 0; i < n; i++) { const j = (i + 1) % n; area += p[2 * i] * p[2 * j + 1] - p[2 * j] * p[2 * i + 1]; } for (let i = 0; i < n; i++) { const a = (i + n - 1) % n, b = (i + 1) % n, u = [p[2 * a] - p[2 * i], p[2 * a + 1] - p[2 * i + 1]], v = [p[2 * b] - p[2 * i], p[2 * b + 1] - p[2 * i + 1]]; let g = Math.atan2(v[0] * u[1] - v[1] * u[0], u[0] * v[0] + u[1] * v[1]) * 180 / Math.PI; if (area < 0) g = -g; o.push({ x: p[2 * i], y: p[2 * i + 1], a: (g + 360) % 360, l: Math.hypot(v[0], v[1]) }); } return o; }
export const shapeOf = p => { const c = corners(p), n = c.length, r = c.every(q => Math.abs(q.a - 90) < .2), m = Math.max(...c.map(q => q.l)), e = c.every(q => Math.abs(q.l - m) < 2e-3 * m), par = i => { const a = [p[2 * i], p[2 * i + 1], p[(2 * i + 2) % p.length], p[(2 * i + 3) % p.length]], j = (i + 2) % n, b = [p[2 * j], p[2 * j + 1], p[(2 * j + 2) % p.length], p[(2 * j + 3) % p.length]], u = dir(a), v = dir(b); return Math.abs(u[0] * v[1] - u[1] * v[0]) < 2e-3; }; return n !== 4 ? '' : r && e ? 'square' : r ? 'rect' : e ? 'rhombus' : par(0) && par(1) ? 'para' : par(0) || par(1) ? 'trap' : ''; };
const IS = { square: ['square'], rect: ['rect', 'square'], rhombus: ['rhombus', 'square'], para: ['para', 'rect', 'rhombus', 'square'], trap: ['trap'] };
const alike = (p, q) => { const a = corners(p), b = corners(q); if (a.length !== b.length) return false; const n = a.length, S = c => c.reduce((s, z) => s + z.l, 0), A = S(a), B = S(b); for (const w of [b, b.slice().reverse()]) for (let k = 0; k < n; k++) if (a.every((z, i) => Math.abs(z.a - w[(i + k) % n].a) < 2) && a.every((z, i) => Math.abs(z.l / A - (w === b ? w[(i + k) % n] : w[(i + k + 1) % n]).l / B) < .02)) return true; return false; };
/* '' when the drawing answers the demand, else what is wrong or missing (English, it goes to the solver or to a log) */
export function unmet(d, w) {
  if (w.fam === 'any') return ''; const K = KINDS[w.fam]; if (!K.test(d.kind)) return `The problem asks for ${w.fam}, this drawing is a "${d.kind}".`;
  if (w.fam === 'bars' || w.fam === 'pie') {
    if (w.data) { if (d.values.length !== w.data.length) return `The problem gives ${w.data.length} values, the drawing has ${d.values.length}.`; for (const p of w.data) { const i = d.labels.findIndex(l => word(l) === word(p.n)); if (i < 0) return `"${p.n}" has no ${w.fam === 'pie' ? 'sector' : 'bar'}.`; if (!near(d.values[i], p.v) && w.fam === 'bars') return `"${p.n}" is ${p.v}, the drawing shows ${d.values[i]}.`; } if (w.fam === 'pie') { const T = w.data.reduce((s, p) => s + p.v, 0), U = d.values.reduce((s, v) => s + v, 0); for (const p of w.data) if (Math.abs(d.values[d.labels.findIndex(l => word(l) === word(p.n))] / U - p.v / T) > .006) return `The share of "${p.n}" is not right.`; } }
    if (w.scale && !(d.axis && near(d.axis[0], w.scale))) return `The scale has to be ${w.scale}.`;
    const R = d.rows && d.rows[0] || []; if (w.title && !(R[0] || '').trim()) return 'The title is missing.'; if (w.axes && !((R[1] || '').trim() && (R[2] || '').trim())) return 'The names of the axes are missing.';
  }
  if (w.fam === 'lines') { for (const r of w.rel || []) { let a = lineOf(d, name(r.a)), b = lineOf(d, name(r.b)); if (!r.a) { const L = (d.lines || []).filter(l => !l.close); if (!L.some((p, i) => L.some((q, j) => j > i && measure(r.k, p, q)))) return `No two lines of the drawing are ${r.k === 'par' ? 'parallel' : r.k === 'perp' ? 'perpendicular' : 'crossing'}.`; continue; } if (!a || !b) return `The line ${!a ? r.a : r.b} is not on the drawing.`; if (!measure(r.k, a, b)) return `${r.a} and ${r.b} are not ${r.k === 'par' ? 'parallel' : r.k === 'perp' ? 'perpendicular' : 'crossing'} on the drawing.`; } if (!(d.lines || []).length) return 'There is no line.'; if (w.name && !lineOf(d, name(w.name))) return `The line ${w.name} is not on the drawing.`; }
  if (w.fam === 'polygon' && d.kind !== 'shape') {
    const P = (d.lines || []).filter(l => l.close && (!w.sides || corners(l.p).filter(c => Math.abs(c.a - 180) > .5).length === w.sides)); if (P.length < w.n) return `The problem asks for ${w.n} figure(s)${w.sides ? ' with ' + w.sides + ' sides' : ''}, the drawing has ${P.length}.`;
    if (w.shape && P.filter(l => IS[w.shape].includes(shapeOf(l.p))).length < w.n) return `The figure is not a ${w.shape}.`;
    if (w.diff) for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) if (alike(P[i].p, P[j].p)) return 'The figures have to be different; two of them have the same shape.';
    const OK = { acute: a => a < 89.5, obtuse: a => a > 90.5 && a < 180, right: a => Math.abs(a - 90) < .3 };
    for (const k of w.ang || []) for (const l of P) { const c = corners(l.p).filter(q => OK[k](q.a)); if (!c.length) return `A figure has no ${k} angle.`; if (w.markAng && !(d.ang || []).some(g => c.some(q => Math.hypot(g.p[2] - q.x, g.p[3] - q.y) < 1e-3))) return `The ${k} angle is not marked in every figure.`; }
    if (w.pts) for (const p of w.pts) if (!(d.pts || []).some(q => name(q.t) === name(p.t) && near(q.x, p.x) && near(q.y, p.y))) return `The point ${p.t} is not at (${p.x}, ${p.y}).`;
  }
  if (w.fam === 'polygon' && d.kind === 'shape' && (w.n > 1 || w.shape && !(IS[w.shape] || []).includes({ rectangle: 'rect', square: 'square' }[d.labels[0]]))) return 'This drawing does not show the figure that is asked for.';
  if (w.fam === 'angle' && w.deg && w.deg.length) { const V = d.kind === 'figure' ? (d.ang || []).map(g => { const [a, b, x, y, c, e] = g.p; return Math.abs(((Math.atan2(e - y, c - x) - Math.atan2(b - y, a - x)) * 180 / Math.PI + 540) % 360 - 180); }) : d.values; for (const v of w.deg) if (!V.some(z => Math.abs(z - v) < .6 || Math.abs(360 - z - v) < .6)) return `There is no angle of ${v}°.`; }
  if (w.fam === 'solid' && w.solid && d.labels[0] !== w.solid) return `The problem asks for a ${w.solid}.`;
  if (w.fam === 'graph' && w.pts && d.kind === 'plane' && !(d.fns || []).length) for (const p of w.pts) if (!(d.pts || []).some(q => near(q.x, p.x) && near(q.y, p.y)) && !(d.lines || []).some(l => { for (let i = 0; i < l.p.length; i += 2) if (near(l.p[i], p.x) && near(l.p[i + 1], p.y)) return true; return false; })) return `The point ${p.t} is not on the drawing.`;
  return '';
}
/* the drawings against all demands: which are met, by which drawing, and what is still open. A drawing may meet several demands */
export function cover(W, D) { const by = {}, open = []; for (const w of W) { let why = ''; const i = D.findIndex(d => { const u = unmet(d, w); if (u && (!why || KINDS[w.fam] && KINDS[w.fam].test(d.kind))) why = u; return !u; }); if (i < 0) open.push({ ...w, why: why || 'It has not been drawn.' }); else by[w.id] = i; } return { by, open }; }

/* ---------- the finished solution, request by request ---------- */
export const STATES = ['done', 'cond', 'lack', 'conflict', 'calcfail', 'drawfail', 'viewfail', 'wait'];
const LEFT = /^(?:لم يُحلّ|not solved|non résolu|sin resolver|por resolver)$/;
/* asks = what the server sent ({id, part, n, k, s, v}); without it (older solutions, the phone's own solver) the solution is one request */
export function model(e, i = 0) {
  const problem = String(e.problem || e.q || ''), id = 'q' + (i + 1), lost = !!e.lost, ar = Array.isArray(e.asks) ? e.asks : [], w = e.warn && e.warn.k;
  const base = (ar.length ? ar : [{ id: '1', part: '', n: '', s: '' }]).map(a => { const own = !!a.s; let s = lost ? 'calcfail' : a.s === 'open' ? 'calcfail' : a.s === 'lack' ? 'lack' : a.s === 'impossible' ? 'conflict' : a.s === 'calc' ? 'conflict' : a.s === 'if' ? 'cond' : 'done'; if (!own && !lost && w === 'missing') s = 'lack'; if (!own && !lost && w === 'conflict') s = 'conflict'; return { id: id + '.' + a.id, part: a.part || '', n: a.n || '', k: a.k || '', v: a.v || '', s, calc: s }; });
  const on = e.requiresDiagram === true || e.mustDraw === true, W = lost ? [] : demands(problem, on), dr = (W.length ? W : on && !lost ? [{ id: 'd1', fam: 'any', n: 1, part: '', t: '' }] : []).map(d => ({ ...d, id: id + '.' + d.id, s: 'wait' }));
  // a drawing belongs to the request of its own part, else to the one that is a drawing, else to the last one of its order
  const D = base.filter(a => a.k === 'draw'); dr.forEach((d, j) => { const same = d.part && base.filter(a => dig(a.part) === d.part), pool = same && same.length ? same : D.length ? D : base, a = pool.find(q => q.k === 'draw' && !q.draws) || pool[Math.min(j, pool.length - 1)]; d.of = a.id; (a.draws = a.draws || []).push(d); });
  return { v: 1, id, label: e.label || '', text: problem, lang: e.lang || '', data: { pairs: pairs(problem), points: points(problem), rel: relations(problem) }, issues: w ? [{ k: w, t: e.warn.t }] : [], asks: base, draws: dr, solved: !lost };
}
/* the drawings change the state of their request; what is missing is never hidden by what is there */
export function settle(m, seen) { // seen: demand id -> 'done' | 'drawfail' | 'viewfail' | 'wait'
  for (const d of m.draws) if (seen && seen[d.id]) d.s = seen[d.id];
  for (const a of m.asks) { const l = (a.draws || []).map(d => d.s), bad = ['drawfail', 'viewfail', 'wait'].find(s => l.includes(s)); a.s = a.calc === 'done' || a.calc === 'cond' ? bad || a.calc : a.calc; }
  return m;
}
export function verdict(M) { const A = M.flatMap(m => m.asks), n = s => A.filter(a => a.s === s).length, bad = ['calcfail', 'drawfail', 'viewfail'].some(n), k = bad ? 'part' : n('wait') ? 'wait' : ['lack', 'conflict', 'cond'].some(n) ? 'told' : 'done'; return { k, all: A.length, done: n('done') + n('cond') + n('lack') + n('conflict') - 0, of: Object.fromEntries(STATES.map(s => [s, n(s)])) }; }
/* does this solution belong to this problem? Two answers of one page that were exchanged show the numbers of the other problem and none of their own */
export function foreign(problem, solution, others) {
  const N = t => new Set(numbers(t).filter(v => v > 1 && v !== 90 && v !== 180 && v !== 100 && v !== 360)), mine = N(problem), S = N(solution), part = A => A.size ? [...A].filter(v => S.has(v)).length / A.size : 0; if (mine.size < 2 || part(mine) > 0) return false;
  return others.some(o => { const O = N(o); return O.size >= 2 && part(O) >= .6; });
}
