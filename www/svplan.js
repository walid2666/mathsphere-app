// Made from server/plan.js by server/tests/sync.mjs: change it there, never here.
(function () {
'use strict';
/* THE PLAN OF A PROBLEM (Walid, 2026-12-31): what is asked, one entry with an id for every request, what each one has to show, and in which state it is.
   Written once here, used by the server (worker.js) and, through server/tests/sync.mjs, by the app (www/svplan.js); a test compares the two.
   Nothing in this file knows a particular problem: it reads relations, names, counts and data. No AI, no page, no network. */

/* ---------- text ---------- */
const AR = '\\u0621-\\u064A', dig = s => String(s == null ? '' : s).replace(/[٠-٩]/g, c => '٠١٢٣٤٥٦٧٨٩'.indexOf(c)).replace(/٫/g, '.').replace(/[−–]/g, '-').replace(/[\u200e\u200f\u2066-\u2069\u0640]/g, '');
const flat = s => dig(s).replace(/[\u064B-\u0652]/g, '').replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').toLowerCase();
const has = (t, ar, la) => new RegExp('(?:^|[^' + AR + '])[وفثبل]?(?:ال|لل)?(?:' + ar + ')(?![' + AR + '])' + (la ? '|(?:^|[^a-zà-ÿ])(?:' + la + ')(?![a-zà-ÿ])' : '')).test(t);
const COUNT = { 'واحد': 1, 'واحده': 1, 'اثنين': 2, 'اثنان': 2, 'اثنتين': 2, 'ثلاث': 3, 'ثلاثه': 3, 'اربع': 4, 'اربعه': 4, 'خمس': 5, 'خمسه': 5, 'ست': 6, 'سته': 6, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, deux: 2, trois: 3, dos: 2, tres: 3, dois: 2, duas: 2 };
const numbers = s => (dig(s).match(/\d+(?:\.\d+)?/g) || []).map(Number);

/* ---------- the requests that the words themselves show ---------- */
const VERB = [
  ['draw', 'ارسم(?:ي|وا|ا)?|(?:المطلوب|يطلب|يلزم|اكمل)[\\s:]+رسم|نرسم|خطط|انشي(?:ء)?|انشئ|مثل(?:ي|وا)?|ظلل|لون|كون|صمم', 'draw|sketch|plot|graph|construct|shade|represent|dessine[rz]?|trace[rz]?|représente[rz]?|construis|dibuja|traza|representa|desenh[ae]|esboça'],
  ['proof', 'برهن(?:ي)?|اثبت(?:ي)?', 'prove|show that|démontre[rz]?|prouve[rz]?|demuestra|demonstr[ae]|mostre que'],
  ['explain', 'اشرح|فسر|علل|برر|وضح|لماذا|ناقش', 'explain|justify|why|describe|explique[rz]?|justifie[rz]?|explica|justifica|porquê|por qué'],
  ['compare', 'قارن(?:ي)?|ايهما|رتب(?:ي)?', 'compare|which is (?:greater|less|more|larger|smaller)|order|comparez|compara'],
  ['calc', 'احسب(?:ي)?|اوجد(?:ي)?|جد|حل|بسط|حلل|اختصر|ما|كم|استنتج|اكتب|حدد|عين|عبر|حول|قدر|اكمل', 'find|calculate|compute|solve|simplify|evaluate|factor(?:ise|ize)?|what|how (?:many|much|far|long)|determine|write|estimate|calcule[rz]?|trouve[rz]?|résou[sd]re?|halla|encuentra|calcula|resuelve|determina|cuánt[oa]s?|encontra|resolve|quant[oa]s?']
];
const VRX = VERB.map(([k, a, l]) => [k, new RegExp('(?:^|[\\s:،,.؛;)(])(?:ثم\\s+)?[وفث]?(?:' + a + ')(?:ها|ه|هم|هما)?(?![' + AR + '])|(?:^|[^a-zà-ÿ])(?:' + l + ')(?![a-zà-ÿ])', 'g')]);
const PARTRX = /^\s*[([]?((?:\d{1,2}(?:[-.]\d{1,2})?)|[اأبجده]|جـ|هـ|[a-hivx]{1,3})\s?[)\].:-](?!\d)\s*(?=\S)/i, BULLET = /^\s*[•●▪*\-–]\s+/;
const SUPPORT = /^(?:[وف]?(?:ثم\s+)?(?:اكتب|ضع|سم|حدد|بين|وضح|اختر|استخدم|label|write|name|mark|give|add|use|choose|show)\S*)\s[^.]{0,60}?(?:عنوان|تسمي|مسمي|محور|محاور|مفتاح|مقياس|زاوي|راس|رؤوس|نقط|title|label|ax[ei]s|key|scale|angle|vert|point)/;
/* the heading of a lesson or of an empty box for the pupil is no request: «(درس رسم المستقيمات …)», «Lesson 4: draw …», «مساحة الرسم (…)» */
const HEAD = /^\s*[([]?\s*(?:(?:ال)?(?:درس|وحدة|موضوع|هدف)(?![\u0621-\u064A])|(?:lesson|unit|topic|le[çc]on|lecci[óo]n|li[çc][ãa]o)\b)[^\n]*?(?:\)\s*:?|\]\s*:?|$|\.\s)|^\s*(?:مساحة|مكان|مربع)\s+(?:ال)?رسم[^\n]*$/i;
/* clauses with their kind: "ارسم … ثم احسب … واكتب العنوان" is one drawing (with a title) and one value */
function clauses(problem) {
  const out = []; let part = '', order = 0; const L = String(problem || '').split('\n').filter(s => s.trim());
  L.forEach((raw, li) => {
    raw = raw.replace(HEAD, m => ' '.repeat(m.length)); if (!raw.trim()) return; const bullet = BULLET.test(raw), m = PARTRX.exec(raw), q = m && (L.length > 1 || li) ? dig(m[1]) : ''; if (q) part = q; const body = q ? raw.slice(m[0].length) : raw.replace(BULLET, ''), f = flat(body), at = [];
    for (const [k, rx] of VRX) { rx.lastIndex = 0; let z; while (z = rx.exec(f)) { at.push([z.index + (/^[\s:،,.؛;)(]/.test(z[0]) ? 1 : 0), k]); if (z.index === rx.lastIndex) rx.lastIndex++; } }
    at.sort((a, b) => a[0] - b[0] || (a[1] === 'draw' ? -1 : 1));
    const cut = at.filter((x, i) => !i || x[0] > at[i - 1][0] + 1 && !(x[1] === 'draw' && at[i - 1][1] === 'draw' && x[0] - at[i - 1][0] < 32 && !/[.:;،؛,]|(?:^|\s)(?:ثم|and|then)\s/.test(f.slice(at[i - 1][0], x[0]) + ' ' + (/^ثم\s/.exec(f.slice(x[0])) || '')))); // «draw a bar graph»: one order
    cut.forEach(([i, k], n) => { const t = f.slice(i, n + 1 < cut.length ? cut[n + 1][0] : undefined).trim().replace(/[\s،,؛;]+(?:و|ثم)?$/, ''); out.push({ i: order++, part, line: li, bullet, k, t, lead: n ? '' : f.slice(0, i) }); });
    if (!cut.length) out.push({ i: order++, part, line: li, bullet, k: '', t: f, lead: '' });
  });
  return out;
}

/* ---------- data: named values, points, sides, laws ---------- */
/* «الأسد: 8 طلاب، الفيل: 4 طلاب» · "Lion 8, elephant 4" · a table row "name | 3" */
function pairs(problem) {
  const t = dig(problem), tries = [/([^\d:،,؛;()|=\n.]{1,30}?)\s*(?::|=|\|)\s*(\d+(?:\.\d+)?)(?!\s*[:\d])\s*([^\d،,؛;()|=\n.:]{0,18})/g]; let best = [];
  for (const rx of tries) for (const seg of t.split('\n').concat(t)) { const o = []; seg.replace(rx, (m, n, v, u) => { n = n.replace(/^\s*(?:و(?=ال))?/, '').replace(/^.*(?:كالتالي|التاليه|الاتيه|النتائج)\s*/, '').trim(); if (n && n.length <= 26 && /[A-Za-zÀ-ÿ\u0621-\u064A]/.test(n) && !/^(?:[a-z]|[\u0621-\u064A])$/i.test(n)) o.push({ n, v: +v, u: u.trim() }); return m; }); if (o.length > best.length) best = o; }
  // two rows of a table: names, then as many numbers
  if (best.length < 2) { const R = t.split('\n').map(r => r.split(/\s*\|\s*/).map(c => c.trim()).filter(Boolean)); for (let i = 0; i + 1 < R.length; i++) { const a = R[i], b = R[i + 1]; if (a.length >= 3 && a.length === b.length && b.slice(1).every(c => /^\d+(?:\.\d+)?$/.test(c)) && a.slice(1).every(c => !/^\d+(?:\.\d+)?$/.test(c))) best = a.slice(1).map((n, j) => ({ n, v: +b[j + 1], u: '' })); } }
  const seen = new Set(); return best.length >= 2 && best.every(p => !seen.has(p.n) && seen.add(p.n)) ? best : [];
}
/* A(2, 3) · أ(٢ ، ٣) */
function points(problem) { const o = []; dig(problem).replace(/([A-Z]|[\u0621-\u064A]ـ?)\s?(['′]?)\s*\(\s*(-?\d+(?:\.\d+)?)\s*[,،;]\s*(-?\d+(?:\.\d+)?)\s*\)/g, (m, n, q, x, y) => { if (!o.some(p => p.t === n + q)) o.push({ t: n + q, x: +x, y: +y }); return m; }); return o; }
/* pairs of straight lines and their relation: «AB يوازي CD», "XY intersects UV", «أ ب ⊥ جـ د» */
const NAME2 = '([A-Z]\\s?[A-Z]|[\\u0621-\\u064A]ـ?\\s[\\u0621-\\u064A]ـ?)(?![A-Za-z\\u0621-\\u064A])';
const RELW = [['par', '(?:يوازي|توازي|//|∥|\\|\\||is parallel to|parallel to|est parallèle à|es paralel[ao] a|é paralel[ao] a)'], ['perp', '(?:عمودي(?:ه)? علي|يعامد|تعامد|⊥|is perpendicular to|perpendicular to|est perpendiculaire à|es perpendicular a|é perpendicular a)'], ['cross', '(?:يتقاطع مع|يقطع|تقطع|intersects?|cuts|coupe|corta(?: a)?)']];
function relations(problem) {
  const t = dig(problem).replace(/[\u064B-\u0652\u0305]/g, '').replace(/[أإآ](?=[\u0621-\u064A])/g, 'ا').replace(/[إآ]/g, 'أ').replace(/ى/g, 'ي').replace(/ة/g, 'ه'), o = [], W = '(?:\\s|المستقيم|القطعه|المستقيمه|الشعاع|the|line|segment|ray|droite|recta|reta|la|le|a)*';
  for (const [k, w] of RELW) t.replace(new RegExp('(?:^|[^A-Za-z\\u0621-\\u064A])' + NAME2 + '\\s*' + w + '\\s*' + W + NAME2, 'g'), (m, a, b) => { const z = s => s.replace(/[\sـ]/g, ''); if (z(a) !== z(b) && !o.some(r => r.k === k && r.a === z(a) && r.b === z(b))) o.push({ k, a: z(a), b: z(b) }); return m; });
  return o;
}

/* ---------- what a drawing has to show ("demand"). fam = the family of drawing; everything else is measured on the finished drawing ---------- */
const FAM = [ // the first that fits; a word inside another request never reaches this list, because every clause is read on its own
  ['hist', 'مدرج(?:ا)?(?: تكراري(?:ا)?)?', 'histogram(?:me|a)?'], ['pie', 'القطاعات|قطاعات دائري[هة]|قطاعات|دائريه', 'pie (?:chart|graph)|circle graph|diagramme circulaire|(?:gráfic[oa]|diagrama) circular'], ['box', 'صندوق(?: و?ا?ل?طرفي\\S*)?', 'box(?:[- ]and[- ]whiskers?)?(?: ?plot| diagram)|boîte à moustaches|diagrama de caja'], ['scatter', 'انتشار|تشتت', 'scatter ?(?:plot|graph|diagram)|nuage de points|dispersi[óo]n|dispersão'],
  ['venn', 'فن', 'venn'], ['tree', 'شجر(?:ه|ي|يه)?', 'tree(?: diagram)?|arbre|árbol|árvore'], ['numline', 'خط (?:ال)?اعداد', 'number line|droite (?:graduée|numérique)|recta (?:num[eé]rica|graduada)|reta num[eé]rica'], ['array', 'صفوف و ?\\d+ اعمده|صفوف في كل صف|\\d+ (?:×|x|في) \\d+ (?:نقاط|مربعات)', 'rows (?:of|and) \\d+'], ['bars', 'اعمده|عمودي(?:ا)? مزدوج', 'bar (?:graph|chart|diagram)|diagramme en (?:barres|bâtons)|(?:gráfic[oa]|diagrama) de barras'], ['dots', 'نقاط مجمعه|مخطط (?:ال)?نقاط|لوحه نقاط', 'dot plot|line plot'], ['linegraph', '(?:خطوط|خطا|خط) (?:ال)?بياني(?:ه|ا)?|(?:ال)?خطوط (?:ال)?بيانيه|منكسر|مضلع تكراري', 'line graph|frequency polygon'],
  ['solid', 'مكعب(?:ا)?|متوازي(?: ال)? ?(?:ال)?مستطيلات|اسطوان(?:ه|ي)|مخروط(?:ا)?|كره|هرم(?:ا)?|منشور(?:ا)?|مجسم(?:ا)?', 'cube|cuboid|cylinder|cone|sphere|pyramid|prism|cylindre|cône|cilindro|cono'],
  ['forces', 'القوي|قوي|مخطط الجسم الحر', 'free[- ]body|forces?'], ['vector', 'متجه(?:ا|ات|ين)?', 'vectors?|vecteurs?|vector(?:es)?|vetor(?:es)?'],
  ['transform', 'انعكاس|دوران|انتقال|ازاحه|تكبير|تصغير|تمدد', 'reflection|reflect(?:ed)?|rotat(?:e|ion|ed)|translat(?:e|ion|ed)|dilat(?:e|ion)|enlarge(?:ment)?'],
  ['lines', 'متوازيه|متوازيين|متوازيان|متعامده|متعامدين|متعامدان|متقاطعه|متقاطعين|متقاطعان|مستقيم(?:ا|ين|ان|ات)?|شعاع(?:ا|ين)?|قطعه (?:ال)?مستقيمه|قطعتين (?:ال)?مستقيمتين', 'parallel lines|perpendicular lines|intersecting lines|(?:a|two|the) lines?|rays?|segments?'],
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
function demand(t, whole, after) {
  const s = t + ' ' + (after || ''), w = flat(whole), round = has(t, 'دائره|دائرتين|نصف دائره', 'circles?|cercles?|c[íi]rculos?'), fam0 = pick(t, FAM) || pick(s, FAM), fam = round && /^(?:lines|polygon|angle)$/.test(fam0) ? 'circle' : fam0, d = { fam: fam || 'any', n: 1 }; if (round && fam0 !== fam) d.mixed = 1; // a circle together with a line or a polygon
  if (fam === 'bars' || fam === 'pie' || fam === 'hist') { const P = pairs(whole); if (P.length) d.data = P; const m = /(?:مقياس|بمقياس|scale|échelle|escala)\D{0,14}(\d+(?:\.\d+)?)/.exec(w); if (m) d.scale = +m[1]; if (/عنوان|title|titre|t[ií]tulo/.test(s)) d.title = 1; if (/تسمي|مسمي|سم المحور|label|محاور|محورين|axes/.test(s)) d.axes = 1; if (/افقي|horizontal/.test(t.replace(/(?:ال)?محور (?:ال)?افقي|horizontal axis/g, ''))) d.flat = 1; }
  if (fam === 'lines') { const R = relations(whole), sq = z => flat(z).replace(/\s/g, ''), here = R.filter(r => sq(t).includes(sq(r.a)) && sq(t).includes(sq(r.b))), mine = here.length ? here : R; /* the pairs that this sentence names */ d.rel = mine.length ? mine : []; const k = /متواز|parallel/.test(t) ? 'par' : /متعامد|perpendicular/.test(t) ? 'perp' : /متقاطع|intersect/.test(t) ? 'cross' : ''; if (!d.rel.length && k) d.rel = [{ k, a: '', b: '' }]; if (k) d.rel = d.rel.filter(r => r.k === k || k === 'cross' && r.k === 'perp'); if (/شعاع|\bray/.test(t)) d.ends = 'ray'; else if (/قطعه|قطعتين|segment/.test(t)) d.ends = 'seg'; else d.ends = 'line'; if (!d.rel.length) { const m = new RegExp('(?:المستقيم|الشعاع|القطع[ةه] المستقيم[ةه]|line|ray|segment)\\s+' + NAME2).exec(dig(whole)); if (m) d.name = m[1].replace(/[\sـ]/g, ''); } }
  if (fam === 'polygon') { d.sides = pick(t, SIDES) || 0; d.shape = pick(t, SHAPE); d.n = howMany(t); if (/مختلف|differ|distinct/.test(t)) d.diff = 1; d.ang = about(s); d.markAng = /(?:حدد|عين|ضع علامه|mark|identify|label)[^.]{0,20}(?:زاوي|angle)/.test(s) ? 1 : 0; const P = points(whole); if (P.length >= 3) d.pts = P; }
  if (fam === 'angle') { d.deg = [...new Set((t.match(/\d+(?:\.\d+)?(?=\s*(?:°|درج|deg))/g) || []).map(Number))]; d.ang = about(t); d.n = Math.max(1, d.deg.length, howMany(t)); }
  if (fam === 'solid') d.solid = pick(t, SOLID);
  if (fam === 'graph') { const P = points(whole); if (P.length) d.pts = P; }
  if (fam === 'numline' || fam === 'fraction' || fam === 'place') d.vals = numbers(t.replace(/خط (?:ال)?اعداد/g, ''));
  if (fam === 'transform') { const P = points(whole); if (P.length) d.pts = P; }
  return d;
}
/* every drawing that the problem orders. `on` = the problem orders one for certain (mustDraw, or the reader said so); a clause «مثّل» or «ارسم» alone is not enough */
function demands(problem, on) {
  if (!on) return []; const C = clauses(problem), out = [];
  C.forEach((c, i) => {
    if (c.k !== 'draw') return; let after = ''; for (let j = i + 1; j < C.length && C[j].part === c.part; j++) { if (C[j].k === 'draw' || C[j].k === 'proof') break; if (SUPPORT.test(C[j].t) || /زاوي|عنوان|تسمي|محور|angle|title|label|ax[ei]s/.test(C[j].t)) { after += ' ' + C[j].t; C[j].of = c.i; } }
    const p = out[out.length - 1]; if (p && p.line === c.line && !pick(c.t, FAM)) { p.more = (p.more || '') + ' ' + c.t; return; }
    out.push({ ...demand(c.t, problem, after), part: c.part, line: c.line, t: c.t.slice(0, 160) });
  });
  return out.map((d, i) => ({ id: 'd' + (i + 1), ...d })).slice(0, 8);
}

/* ---------- is this drawing the one that is asked for? Measured on its data, never believed from its words ---------- */
const KINDS = { bars: /^(?:bars|chart)$/, hist: /^hist$/, pie: /^pie$/, box: /^box$/, scatter: /^plane$/, dots: /^dots$/, linegraph: /^(?:plane|bars)$/, venn: /^venn$/, tree: /^tree$/, numline: /^(?:line|interval)$/, solid: /^(?:shape|solid)$/, forces: /^figure$/, vector: /^(?:figure|plane)$/, transform: /^(?:plane|figure)$/, lines: /^(?:figure|plane)$/, polygon: /^(?:figure|shape|plane)$/, angle: /^(?:angle|figure|turn)$/, circle: /^(?:figure|shape|plane)$/, graph: /^(?:plane|grid)$/, clock: /^clock$/, fraction: /^(?:fraction|line|equal|parts|figure)$/, array: /^(?:array|groups|figure)$/, place: /^place$/ };
/* a named chart, tree, Venn diagram or clock is that and nothing else, and none of them stands for a figure of geometry */
const APART = /^(?:bars|chart|hist|pie|box|scatter|dots|linegraph|venn|tree|clock)$/, GEO = /^(?:lines|polygon|angle|circle|graph|vector|transform|forces|solid|numline)$/;
const near = (a, b) => Math.abs(a - b) < 1e-6 * (1 + Math.abs(a)), name = s => dig(s).replace(/[\u064B-\u0652\u0305\s⃗ـ]/g, '').toUpperCase(), word = s => flat(s).replace(/[^\u0621-\u064Aa-zà-ÿ0-9]/g, '').replace(/^ال/, '');
const seg = l => [l.p[0], l.p[1], l.p[l.p.length - 2], l.p[l.p.length - 1]], dir = q => { const n = Math.hypot(q[2] - q[0], q[3] - q[1]) || 1; return [(q[2] - q[0]) / n, (q[3] - q[1]) / n]; };
/* a line by its name: its own text, or two marked points that lie on it */
function lineOf(d, nm) { if (!nm) return null; const L = (d.lines || []).filter(l => !l.close), A = L.find(l => name(l.t) === nm || name(l.t) === nm.split('').reverse().join('')); if (A) return A; const p = nm.split('').map(c => (d.pts || []).find(q => name(q.t) === c)); if (p.some(q => !q)) return null; const on = (l, q) => { const s = seg(l), u = dir(s); return Math.abs((q.x - s[0]) * u[1] - (q.y - s[1]) * u[0]) < 1e-3 * (1 + Math.hypot(s[2] - s[0], s[3] - s[1])); }; return L.find(l => p.every(q => on(l, q))) || null; }
function measure(k, a, b) { const p = seg(a), q = seg(b), u = dir(p), v = dir(q), c = Math.abs(u[0] * v[1] - u[1] * v[0]), dot = Math.abs(u[0] * v[0] + u[1] * v[1]); if (k === 'par') return c < 1e-3 && Math.abs((q[0] - p[0]) * u[1] - (q[1] - p[1]) * u[0]) > 1e-3; if (k === 'perp') return dot < 1e-3 && meet(p, q); return c > .05 && meet(p, q); }
const meet = (p, q) => { const d = (p[2] - p[0]) * (q[3] - q[1]) - (p[3] - p[1]) * (q[2] - q[0]); if (Math.abs(d) < 1e-9) return false; const s = ((q[0] - p[0]) * (q[3] - q[1]) - (q[1] - p[1]) * (q[2] - q[0])) / d, t = ((q[0] - p[0]) * (p[3] - p[1]) - (q[1] - p[1]) * (p[2] - p[0])) / d; return s > -1e-6 && s < 1 + 1e-6 && t > -1e-6 && t < 1 + 1e-6; };
function corners(p) { const n = p.length / 2, o = []; let area = 0; for (let i = 0; i < n; i++) { const j = (i + 1) % n; area += p[2 * i] * p[2 * j + 1] - p[2 * j] * p[2 * i + 1]; } for (let i = 0; i < n; i++) { const a = (i + n - 1) % n, b = (i + 1) % n, u = [p[2 * a] - p[2 * i], p[2 * a + 1] - p[2 * i + 1]], v = [p[2 * b] - p[2 * i], p[2 * b + 1] - p[2 * i + 1]]; let g = Math.atan2(v[0] * u[1] - v[1] * u[0], u[0] * v[0] + u[1] * v[1]) * 180 / Math.PI; if (area < 0) g = -g; o.push({ x: p[2 * i], y: p[2 * i + 1], a: (g + 360) % 360, l: Math.hypot(v[0], v[1]) }); } return o; }
const shapeOf = p => { const c = corners(p), n = c.length, r = c.every(q => Math.abs(q.a - 90) < .2), m = Math.max(...c.map(q => q.l)), e = c.every(q => Math.abs(q.l - m) < 2e-3 * m), par = i => { const a = [p[2 * i], p[2 * i + 1], p[(2 * i + 2) % p.length], p[(2 * i + 3) % p.length]], j = (i + 2) % n, b = [p[2 * j], p[2 * j + 1], p[(2 * j + 2) % p.length], p[(2 * j + 3) % p.length]], u = dir(a), v = dir(b); return Math.abs(u[0] * v[1] - u[1] * v[0]) < 2e-3; }; return n !== 4 ? '' : r && e ? 'square' : r ? 'rect' : e ? 'rhombus' : par(0) && par(1) ? 'para' : par(0) || par(1) ? 'trap' : ''; };
const IS = { square: ['square'], rect: ['rect', 'square'], rhombus: ['rhombus', 'square'], para: ['para', 'rect', 'rhombus', 'square'], trap: ['trap'] };
const alike = (p, q) => { const a = corners(p), b = corners(q); if (a.length !== b.length) return false; const n = a.length, S = c => c.reduce((s, z) => s + z.l, 0), A = S(a), B = S(b); for (const w of [b, b.slice().reverse()]) for (let k = 0; k < n; k++) if (a.every((z, i) => Math.abs(z.a - w[(i + k) % n].a) < 2) && a.every((z, i) => Math.abs(z.l / A - (w === b ? w[(i + k) % n] : w[(i + k + 1) % n]).l / B) < .02)) return true; return false; };
/* '' when the drawing answers the demand, else what is wrong or missing (English, it goes to the solver or to a log) */
function unmet(d, w) {
  if (w.fam === 'any') return ''; const K = KINDS[w.fam]; if (!K.test(d.kind)) return APART.test(w.fam) || APART.test(d.kind) && GEO.test(w.fam) ? `The drawing has to be: ${w.fam}. A "${d.kind}" shows something else.` : `The problem asks for ${w.fam}, this drawing is a "${d.kind}".`;
  if (w.fam === 'bars' || w.fam === 'pie') {
    if (w.data && !(d.kind === 'bars' && d.rows[1] && d.rows[1].length > 1)) { if (d.values.length !== w.data.length) return `The problem gives ${w.data.length} values, the drawing has ${d.values.length}.`; for (const p of w.data) { const i = d.labels.findIndex(l => word(l) === word(p.n)); if (i < 0) return `"${p.n}" has no ${w.fam === 'pie' ? 'sector' : 'bar'}.`; if (!near(d.values[i], p.v) && w.fam === 'bars') return `"${p.n}" is ${p.v}, the drawing shows ${d.values[i]}.`; } if (w.fam === 'pie') { const T = w.data.reduce((s, p) => s + p.v, 0), U = d.values.reduce((s, v) => s + v, 0); for (const p of w.data) if (Math.abs(d.values[d.labels.findIndex(l => word(l) === word(p.n))] / U - p.v / T) > .006) return `The share of "${p.n}" is not right.`; } }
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
  if (w.fam === 'solid' && w.solid && d.labels[0].replace(/\d$/, '') !== w.solid) return `The problem asks for a ${w.solid}.`;
  if (w.fam === 'graph' && w.pts && d.kind === 'plane' && !(d.fns || []).length) for (const p of w.pts) if (!(d.pts || []).some(q => near(q.x, p.x) && near(q.y, p.y)) && !(d.lines || []).some(l => { for (let i = 0; i < l.p.length; i += 2) if (near(l.p[i], p.x) && near(l.p[i + 1], p.y)) return true; return false; })) return `The point ${p.t} is not on the drawing.`;
  return '';
}
/* a drawing of another kind may still be right (the list of kinds is a rule of thumb); one that is measured and does not fit is wrong */
const hard = why => !!why && !/^The problem asks for \w+, this drawing/.test(why) && why !== 'It has not been drawn.';
/* the drawings against all demands: which are met, by which drawing, and what is still open. A drawing may meet several demands */
function cover(W, D) {
  const by = {}, open = [];
  for (const w of W) {
    let why = '', on = []; const fits = (d, x) => { const u = unmet(d, x); if (u && (!why || KINDS[w.fam] && KINDS[w.fam].test(d.kind))) why = u; return !u; };
    if (w.n > 1 && /^(?:polygon|angle)$/.test(w.fam)) { // several figures may stand on one drawing or on several
      const F = D.map((d, i) => ({ d, i })).filter(({ d }) => /^(?:figure|angle)$/.test(d.kind) && (w.fam === 'angle' || (d.lines || []).some(l => l.close))), all = { kind: w.fam === 'angle' && F.every(f => f.d.kind === 'angle') ? 'angle' : 'figure', values: F.flatMap(f => f.d.values || []), labels: [], rows: [], lines: F.flatMap((f, k) => (f.d.lines || []).map(l => ({ ...l, p: l.p.map((v, z) => z % 2 ? v : v + 1000 * k) }))), pts: [], ang: F.flatMap((f, k) => (f.d.ang || []).map(g => ({ ...g, p: g.p.map((v, z) => z % 2 ? v : v + 1000 * k) }))), circ: [] };
      if (F.length && fits(all, w)) on = F.map(f => f.i);
    } else { const i = D.findIndex(d => fits(d, w)); if (i >= 0) on = [i]; }
    if (on.length) by[w.id || 'd1'] = on; else open.push({ ...w, why: why || 'It has not been drawn.' });
  }
  return { by, open };
}

/* ---------- the finished solution, request by request ---------- */
const STATES = ['done', 'cond', 'lack', 'conflict', 'calcfail', 'drawfail', 'viewfail', 'wait'];
const LEFT = /^(?:لم يُحلّ|not solved|non résolu|sin resolver|por resolver)$/;
/* asks = what the server sent ({id, part, n, k, s, v}); without it (older solutions, the phone's own solver) the solution is one request */
function model(e, i = 0) {
  const problem = String(e.problem || e.q || ''), id = 'q' + (i + 1), lost = !!e.lost, ar = Array.isArray(e.asks) ? e.asks : [], w = e.warn && e.warn.k;
  const base = (ar.length ? ar : [{ id: '1', part: '', n: '', s: '' }]).map(a => { const own = !!a.s; let s = lost ? 'calcfail' : a.s === 'open' ? 'calcfail' : a.s === 'lack' ? 'lack' : a.s === 'impossible' ? 'conflict' : a.s === 'calc' ? 'conflict' : a.s === 'if' ? 'cond' : 'done'; if (!own && !lost && w === 'missing') s = 'lack'; if (!own && !lost && w === 'conflict') s = 'conflict'; return { id: id + '.' + a.id, part: a.part || '', n: a.n || '', k: a.k || '', v: a.v || '', s, calc: s }; });
  const on = e.requiresDiagram === true || e.mustDraw === true, W = lost ? [] : demands(problem, on), dr = (W.length ? W : on && !lost ? [{ id: 'd1', fam: 'any', n: 1, part: '', t: '' }] : []).map(d => ({ ...d, id: id + '.' + d.id, s: 'wait' }));
  // a drawing belongs to the request of its own part, else to the one that is a drawing, else to the last one of its order
  // when the solver named no drawing among the requests, every drawing is a request of its own: a drawing that fails never makes a right calculation look wrong
  if (!base.some(a => a.k === 'draw')) dr.forEach(d => { const at = d.part ? base.map(a => dig(a.part) === d.part).lastIndexOf(true) + 1 : 0; base.splice(at || base.length, 0, { id: d.id, part: d.part || '', n: '', k: 'draw', v: '', s: 'done', calc: 'done', own: 1 }); });
  const D = base.filter(a => a.k === 'draw'); dr.forEach((d, j) => { const its = base.find(a => a.id === d.id); if (its) { d.of = its.id; its.draws = [d]; return; } const same = d.part && base.filter(a => dig(a.part) === d.part), pool = same && same.length ? same : D.length ? D : base, a = pool.find(q => q.k === 'draw' && !q.draws) || pool[Math.min(j, pool.length - 1)]; d.of = a.id; (a.draws = a.draws || []).push(d); });
  return { v: 1, id, label: e.label || '', text: problem, lang: e.lang || '', data: { pairs: pairs(problem), points: points(problem), rel: relations(problem) }, issues: w ? [{ k: w, t: e.warn.t }] : [], asks: base, draws: dr, solved: !lost };
}
/* the drawings change the state of their request; what is missing is never hidden by what is there */
function settle(m, seen) { // seen: demand id -> 'done' | 'drawfail' | 'viewfail' | 'wait'
  for (const d of m.draws) if (seen && seen[d.id]) d.s = seen[d.id];
  for (const a of m.asks) { const l = (a.draws || []).map(d => d.s), bad = ['drawfail', 'viewfail', 'wait'].find(s => l.includes(s)); a.s = a.calc === 'done' || a.calc === 'cond' ? bad || a.calc : a.calc; }
  return m;
}
function verdict(M) { const A = M.flatMap(m => m.asks), n = s => A.filter(a => a.s === s).length, bad = ['calcfail', 'drawfail', 'viewfail'].some(n), k = bad ? 'part' : n('wait') ? 'wait' : ['lack', 'conflict', 'cond'].some(n) ? 'told' : 'done'; return { k, all: A.length, done: n('done') + n('cond') + n('lack') + n('conflict') - 0, of: Object.fromEntries(STATES.map(s => [s, n(s)])) }; }
/* does this solution belong to this problem? Two answers of one page that were exchanged show the numbers of the other problem and none of their own */
function foreign(problem, solution, others) {
  const N = t => new Set(numbers(t).filter(v => v > 1 && v !== 90 && v !== 180 && v !== 100 && v !== 360)), mine = N(problem), S = N(solution), part = A => A.size ? [...A].filter(v => S.has(v)).length / A.size : 0; if (mine.size < 2 || part(mine) > 0) return false;
  return others.some(o => { const O = N(o); return O.size >= 2 && part(O) >= .6; });
}

/* ---------- drawings that need no AI: the machine makes them from the words and the numbers, and measures them again with "unmet" ----------
   build() gives the data of one or more drawings, or null when the problem says something it does not understand: then the solver's drawing is asked for. Nothing is ever filled in: a length, a name or a value stands on a drawing only when the problem or its solution gives it. */
const SAY = {
  bars: ['كل عمود يصل إلى العدد الذي يمثله.', 'Every bar reaches the number it stands for.', 'Chaque barre atteint le nombre qu’elle représente.', 'Cada barra llega al número que representa.', 'Cada barra chega ao número que representa.'],
  linegraph: ['كل نقطة عند العدد الذي تمثله، وتصل بينها قطع مستقيمة.', 'Every point stands at its number; line segments join them.', 'Chaque point est à sa valeur ; des segments les relient.', 'Cada punto está en su valor; los segmentos los unen.', 'Cada ponto está no seu valor; segmentos unem-nos.'],
  pie: ['مساحة كل قطاع تناسب نصيبه من المجموع.', 'Every sector is as large as its share of the total.', 'Chaque secteur est proportionnel à sa part du total.', 'Cada sector es proporcional a su parte del total.', 'Cada setor é proporcional à sua parte do total.'],
  par: ['مستقيمان متوازيان: لا يتقاطعان مهما امتدّا.', 'Parallel lines: they never meet, however far they run.', 'Droites parallèles : elles ne se coupent jamais.', 'Rectas paralelas: nunca se cortan.', 'Retas paralelas: nunca se cruzam.'],
  perp: ['مستقيمان متعامدان: يصنعان زاوية قائمة.', 'Perpendicular lines: they make a right angle.', 'Droites perpendiculaires : elles forment un angle droit.', 'Rectas perpendiculares: forman un ángulo recto.', 'Retas perpendiculares: formam um ângulo reto.'],
  cross: ['مستقيمان متقاطعان: يلتقيان في نقطة واحدة.', 'Intersecting lines: they meet in one point.', 'Droites sécantes : elles se coupent en un point.', 'Rectas secantes: se cortan en un punto.', 'Retas secantes: cruzam-se num ponto.'],
  one: ['الشكل المطلوب.', 'The figure that is asked for.', 'La figure demandée.', 'La figura pedida.', 'A figura pedida.'],
  nth: ['الشكل الثاني المطلوب، وهو مختلف عن الأول.', 'The figure that is asked for, a different one.', 'La figure demandée, une autre.', 'La figura pedida, otra distinta.', 'A figura pedida, outra diferente.'],
  angle: ['الزاوية المطلوبة.', 'The angle that is asked for.', 'L’angle demandé.', 'El ángulo pedido.', 'O ângulo pedido.'],
  numline: ['موضع العدد على خط الأعداد.', 'Where the number stands on the number line.', 'La place du nombre sur la droite.', 'El lugar del número en la recta.', 'O lugar do número na reta.'],
  fraction: ['الأجزاء الملوّنة من الأجزاء المتساوية.', 'The coloured parts out of the equal parts.', 'Les parts coloriées parmi les parts égales.', 'Las partes coloreadas de las partes iguales.', 'As partes coloridas das partes iguais.'],
  transform: ['الشكل الأصلي وصورته.', 'The figure and its image.', 'La figure et son image.', 'La figura y su imagen.', 'A figura e a sua imagem.'],
  points: ['النقاط في مواضعها على المستوى الإحداثي.', 'The points at their places on the coordinate plane.', 'Les points à leur place dans le repère.', 'Los puntos en su lugar en el plano.', 'Os pontos no seu lugar no plano.'],
  array: ['صفوف متساوية.', 'Equal rows.', 'Des rangées égales.', 'Filas iguales.', 'Filas iguais.'], venn: ['العناصر المشتركة في الجزء المتداخل.', 'What belongs to both stands in the overlap.', 'Les éléments communs sont dans l’intersection.', 'Los elementos comunes están en la intersección.', 'Os elementos comuns estão na interseção.'],
  dots: ['نقطة واحدة لكل قيمة.', 'One dot for every value.', 'Un point pour chaque valeur.', 'Un punto por cada valor.', 'Um ponto por cada valor.'], clock: ['العقربان عند الوقت المطلوب.', 'The hands at the time that is asked for.', 'Les aiguilles à l’heure demandée.', 'Las agujas en la hora pedida.', 'Os ponteiros na hora pedida.'], solid: ['المجسم المطلوب.', 'The solid that is asked for.', 'Le solide demandé.', 'El cuerpo pedido.', 'O sólido pedido.'], circle: ['الدائرة المطلوبة ومركزها.', 'The circle that is asked for, with its centre.', 'Le cercle demandé et son centre.', 'La circunferencia pedida y su centro.', 'A circunferência pedida e o seu centro.']
};
const ANG = { acute: ['زاوية حادة', 'acute', 'aigu', 'agudo', 'agudo'], obtuse: ['زاوية منفرجة', 'obtuse', 'obtus', 'obtuso', 'obtuso'], right: ['', '', '', '', ''] };
const LANGS = ['ar', 'en', 'fr', 'es', 'pt'], BASE = () => ({ step: 1, values: [], labels: [], rows: [], axis: [], op: '', rule: '', example: false, fns: [], pts: [], lines: [], circ: [], ang: [], case: 0, unit: '', total: 0 });
/* figures of a kind, by their property; the first two of a list are never similar */
const PATTERN = {
  3: { any: [[0, 0, 6, 0, 2, 4], [0, 0, 6, 0, 5, 3]], acute: [[0, 0, 6, 0, 2.5, 4.5], [0, 0, 5, 0, 2.5, 6]], obtuse: [[0, 0, 5, 0, 7.5, 3], [0, 0, 6, 0, 3, 1.6]], right: [[0, 0, 6, 0, 0, 4], [0, 0, 5, 0, 0, 5]], eq: [[0, 0, 6, 0, 3, 5.196152]], iso: [[0, 0, 4, 0, 2, 5], [0, 0, 7, 0, 3.5, 2.6]] },
  4: { any: [[0, 0, 6, 0, 4.6, 3.4, 1, 4], [0, 0, 7, 0, 5, 3, 1.5, 3]], acute: [[0, 0, 7, 0, 5, 3, 2, 3], [0, 0, 5, 0, 7, 3.4, 2, 3.4]], obtuse: [[0, 0, 5, 0, 7, 3.4, 2, 3.4], [0, 0, 7, 0, 5, 3, 2, 3]], right: [[0, 0, 6, 0, 6, 3.5, 0, 3.5], [0, 0, 6, 0, 4, 3.5, 0, 3.5]], square: [[0, 0, 4, 0, 4, 4, 0, 4]], rect: [[0, 0, 6, 0, 6, 3.5, 0, 3.5], [0, 0, 7, 0, 7, 2.5, 0, 2.5]], rhombus: [[0, 0, 5, 0, 8, 4, 3, 4], [0, 0, 5, 0, 9, 3, 4, 3]], para: [[0, 0, 5, 0, 7, 3.4, 2, 3.4], [0, 0, 6, 0, 7, 3, 1, 3]], trap: [[0, 0, 7, 0, 5, 3, 2, 3], [0, 0, 7, 0, 4, 3.4, 0, 3.4]] },
  5: { any: [[0, 0, 4, 0, 5, 3, 2, 5, -1, 3], [0, 0, 5, 0, 5, 3, 2.5, 5, 0, 3]] }, 6: { any: [[0, 0, 4, 0, 6, 3, 4, 6, 0, 6, -2, 3], [0, 0, 6, 0, 6, 2, 3, 2, 3, 5, 0, 5]] }
};
const regular = n => { const p = []; for (let i = 0; i < n; i++) { const a = -Math.PI / 2 - Math.PI / n + i * 2 * Math.PI / n; p.push(+(3 * Math.cos(a)).toFixed(6), +(3 * Math.sin(a)).toFixed(6)); } return p; };
const UNIT = '(?:سم|مم|كم|م|سنتيمتر(?:ا|ات)?|امتار|متر(?:ا)?|cm|mm|km|m|in|ft|units?|وحد(?:ه|ات))', lens = t => { const o = []; flat(t).replace(new RegExp('(\\d+(?:\\.\\d+)?)\\s*(' + UNIT + ')(?![\\u0621-\\u064Aa-z²³])', 'g'), (m, v, u) => { o.push({ v: +v, u }); return m; }); return o; };
/* what the solution calls something: «عنوان الرسم: حيوانات مفضلة» stands in a result or in a step */
const said = (sol, rx) => { const R = (sol && sol.names || []).find(r => rx.test(flat(r.n)) && r.v && !/\d/.test(r.v) && String(r.v).length <= 58); return R ? String(R.v).replace(/^[^:]*:\s*/, '').replace(/[«»"“”]/g, '').trim() : ''; };
function names(e) { const o = [], go = r => { if (!r) return; if (r.rows && r.rows.length) r.rows.forEach(go); else if (r.v) o.push({ n: r.n || '', v: String(r.v) }); }; (e.items || []).forEach(i => { if (i.rows && i.rows.length === 1) go({ n: (i.n || '') + ' ' + (i.rows[0].n || ''), v: i.rows[0].v }); else go(i); }); (e.asks || []).forEach(go); (e.steps || []).forEach(s => { if (s.t && s.m) o.push({ n: s.t, v: String(s.m).split('\n')[0] }); String((s.t || '') + '\n' + (s.m || '')).split('\n').forEach(l => { const m = /^\s*([^:：]{3,40})[:：]\s*(\S.*)$/.exec(l); if (m) o.push({ n: m[1], v: m[2] }); }); }); return o; }
/* a table with a head and rows of numbers: two or three series */
function series(problem) { const R = dig(problem).split('\n').filter(r => /\|/.test(r)).map(r => r.replace(/^\s*\||\|\s*$/g, '').split('|').map(c => c.trim())), H = R[0]; if (!H || H.length < 3) return null; const isN = c => /^\d+(?:\.\d+)?$/.test(c), B = R.slice(1).filter(r => r.length === H.length && r.slice(1).every(isN)); if (B.length < 1 || H.slice(1).some(isN)) return null; return B.length >= H.length - 1 || B.length > 3 ? { cats: B.map(r => r[0]), names: H.slice(1), v: B.map(r => r.slice(1).map(Number)) } : { cats: H.slice(1), names: B.map(r => r[0]), v: H.slice(1).map((_, i) => B.map(r => +r[i + 1])) }; }
/* the move that the problem names, as a function of a point */
function move(t) {
  t = flat(t); let m; const num = '(\\d+(?:\\.\\d+)?)';
  if (/انعكاس|reflect/.test(t)) return /محور (?:ال)?سينات|المحور السيني|x-? ?axis|محور س(?![\u0621-\u064A])/.test(t) ? (x, y) => [x, -y] : /محور (?:ال)?صادات|المحور الصادي|y-? ?axis|محور ص(?![\u0621-\u064A])/.test(t) ? (x, y) => [-x, y] : /نقطه الاصل|origin/.test(t) ? (x, y) => [-x, -y] : /(?:ص\s*=\s*س|y\s*=\s*x)(?!\s*[+\-\d])/.test(t) ? (x, y) => [y, x] : null;
  if (/دوران|rotat/.test(t)) { m = new RegExp(num + '\\s*(?:°|درج|deg)').exec(t); if (!m || +m[1] % 90 || !/نقطه الاصل|origin|\(\s*0\s*[,،]\s*0\s*\)/.test(t)) return null; const cw = /(?:^|[^\u0621-\u064A])(?:مع|باتجاه|في اتجاه|اتجاه) (?:اتجاه |دوران |حركه )?عقارب|(?:^|[^-r])clockwise/.test(t) && !/عكس|ضد|counter|anti/.test(t); let k = +m[1] / 90 % 4; if (cw) k = (4 - k) % 4; return [(x, y) => [x, y], (x, y) => [-y, x], (x, y) => [-x, -y], (x, y) => [y, -x]][k]; }
  if (/تكبير|تصغير|تمدد|dilat|enlarge/.test(t)) { m = /(?:معامل(?:ه)?|مقياس|scale factor|factor)\D{0,14}(\d+(?:\.\d+)?)(?:\s*\/\s*(\d+))?/.exec(t); if (!m || !/نقطه الاصل|origin/.test(t)) return null; const k = m[2] ? m[1] / m[2] : +m[1]; return (x, y) => [k * x, k * y]; }
  if (/انتقال|ازاحه|translat/.test(t)) {
    m = /(?:س|x)\s*([+-])\s*(\d+(?:\.\d+)?)\s*[,،]\s*(?:ص|y)\s*([+-])\s*(\d+(?:\.\d+)?)/.exec(t); if (m) { const a = (m[1] === '-' ? -1 : 1) * m[2], b = (m[3] === '-' ? -1 : 1) * m[4]; return (x, y) => [x + a, y + b]; }
    let a = 0, b = 0, hit = 0; const W = { r: 'يمين(?:ا)?|right', l: 'يسار(?:ا)?|left', u: 'اعلي|فوق|up', d: 'اسفل|تحت|down' }; for (const k in W) { m = new RegExp(num + '\\s*(?:وحد[ها][ت]?|units?)?\\s*(?:الي |نحو |ل|لل|to the )?(?:ال)?(?:' + W[k] + ')').exec(t); if (m) { hit++; if (k === 'r') a += +m[1]; if (k === 'l') a -= +m[1]; if (k === 'u') b += +m[1]; if (k === 'd') b -= +m[1]; } } return hit ? (x, y) => [x + a, y + b] : null;
  }
  return null;
}
const frame = P => { const xs = P.map(p => p[0]).concat(0), ys = P.map(p => p[1]).concat(0); return [Math.floor(Math.min(...xs)) - 1, Math.ceil(Math.max(...xs)) + 1, Math.floor(Math.min(...ys)) - 1, Math.ceil(Math.max(...ys)) + 1]; };
/* the step of the solution that a drawing belongs to (counted from 1): the one of its part that speaks of the same names and words */
function stepOf(w, steps) {
  const T = (steps || []).map(s => flat((s.t || '') + ' ' + (s.m || ''))), K = [...new Set((flat(w.t).match(/[a-z\u0621-\u064A]{2,}|\d+/g) || []))].filter(k => !/^(?:the|and|ارسم|من|في|علي|كل|منهما)$/.test(k)); let part = '', best = [0, T.length || 1];
  T.forEach((t, i) => { const h = /^\s*(?:المطلوب|part|partie|parte|apartado)\s+\(?([^\s:()]+)\)?\s*:/.exec(t); if (h) part = h[1]; if (w.part && part && flat(w.part) !== part) return; const v = K.filter(k => t.includes(k)).length + (/رسم|تمثيل|draw|graph|plot|diagram/.test(t) ? 2.5 : 0); if (v >= best[0] && v > 0) best = [v, i + 1]; }); return best[1];
}
/* ---------- a figure with names and measures, built from its own conditions: sides, angles, parallels, the kind of the shape. The corners are found by calculation and every condition is measured again; what cannot be met gives nothing ---------- */
const WORDS = '(مثلث(?:ا)?|متوازي (?:ال)?[اأ]ضلاع|شبه (?:ال)?منحرف|مستطيل(?:ا)?|مربع(?:ا)?|معين(?:ا)?|(?:ال)?شكل (?:ال)?رباعي|رباعي(?:ا)?(?: (?:ال)?[اأ]ضلاع)?|(?:ال)?خماسي(?:ا)?|(?:ال)?سداسي(?:ا)?|(?:the |a )?(?:right |isosceles |scalene |equilateral )?(?:triangle|parallelogram|trapez(?:oid|ium)|rectangle|square|rhombus|quadrilateral|pentagon|hexagon|polygon)|△)', bare = s => dig(s).replace(/[\u064B-\u0652\u0305]/g, '').replace(/ة/g, 'ه').replace(/ى/g, 'ي'), LET = '(?:[A-Z]|[\\u0621-\\u064A])';
const TOK = new RegExp('^(.*?)(?:(?:∠|<|(?:ال)?زاويه|angle)\\s*\\(?\\s*(' + LET + ')(?:\\s?(' + LET + ')\\s?(' + LET + '))?\\s*\\)?|(?:^|(?<=[^A-Za-z\\u0621-\\u064A]))(' + LET + ')\\s?(' + LET + '))\\s*$');
const token = s => { if (/(?:^|[^\u0621-\u064A])(?:سم|كم|مم)\s*$/.test(s)) return null; /* a unit, not the side س م */ const m = TOK.exec(s.trim().replace(/^\|(.*)\|$/, '$1')); if (!m || /[+\-*/×÷·]\s*$/.test(m[1])) return null; return m[2] ? { a: m[3] ? [m[2], m[3], m[4]] : [m[2]] } : { s: [m[5], m[6]] }; };
function conditions(text) {
  const t = bare(text), F = [], C = []; t.replace(new RegExp(WORDS + '\\s+((?:[A-Z]{3,6})(?![A-Za-z])|(?:[\\u0621-\\u064A]\\s){2,5}[\\u0621-\\u064A](?![\\u0621-\\u064A]))', 'gi'), (m, k, n) => { const v = n.replace(/\s/g, '').split(''), f = flat(k); if (/^[a-z]/.test(n) || new Set(v).size !== v.length || F.some(z => [...z.v].sort().join() === [...v].sort().join())) return m; F.push({ v, shape: pick(f, SHAPE), sides: pick(f, SIDES) || (/△|triangle/.test(f) ? 3 : 0) }); return m; });
  // «AB = CD = 5 cm», «∠E = ∠H = 90°», «EF ∥ HG»
  t.split(/[،,؛;\n.](?!\d)|:(?=\s)|\s(?:and|et|y|e|then|ثم)\s|\sو(?=(?:احسب|اوجد|أوجد|حدد|جد|بين)(?![\u0621-\u064A]))|\sو(?=\s?(?:∠|[A-Z]{2}\b|[اأ-ي]\s[اأ-ي]\s*=))/).forEach(c => { const q = c.replace(/[()]\s*(?:وكذلك|also)?\s*(?=∠)/g, '|').split('|').join(' = ').split('='), val = q.map(x => /^\s*(\d+(?:\.\d+)?)\s*(°|درج\S*|deg\S*|[A-Za-z\u0621-\u064A]{1,10})?\s*\)?\s*(?:<\s*90\s*°?)?$/.exec(x)).find(Boolean), T = q.map(token).filter(Boolean); if (val) T.forEach(z => { const g = /^(?:°|درج|deg)/.test(val[2] || ''); if (z.a ? g || !val[2] : !g) C.push({ ...z, v: +val[1], u: val[2] || '' }); }); else if (T.length > 1 && T.every(z => z.s)) for (let i = 1; i < T.length; i++) C.push({ s: T[0].s, eq: T[i].s }); });
  t.replace(new RegExp('(' + LET + '\\s?' + LET + ')\\s*(∥|//|\\|\\||⊥|يوازي|عمودي علي|is parallel to|is perpendicular to)\\s*(' + LET + '\\s?' + LET + ')(?![A-Za-z\\u0621-\\u064A])', 'g'), (m, a, r, b) => { C.push({ s: a.replace(/\s/g, '').split(''), rel: /⊥|عمودي|perp/.test(r) ? 'perp' : 'par', to: b.replace(/\s/g, '').split('') }); return m; });
  t.replace(new RegExp('(?:قائم(?:ه)?(?: الزاويه)?|right[- ]angled?|right angle) (?:في|عند|at) (?:النقطه |الراس |point |vertex )?(' + LET + ')(?![A-Za-z\\u0621-\\u064A])', 'gi'), (m, a) => { C.push({ a: [a], v: 90, u: '°' }); return m; });
  // «طول ضلعه 5 سم», «طوله 7 سم وعرضه 3 سم», said about the only figure there
  if (F.length === 1) { const v = F[0].v, len = rx => { const m = new RegExp('(?:' + rx + ')\\D{0,12}?(\\d+(?:\\.\\d+)?)\\s*([a-z\\u0621-\\u064A]{1,10})?', 'i').exec(flat(t)); return m && { v: +m[1], u: m[2] || '' }; }, sd = len('طول ضلعه|طول ضلعها|طول الضلع|side(?: length)?(?: of)?'), l = len('طوله|طولها|length'), w = len('عرضه|عرضها|width'); if (sd && (/^(?:square|rhombus)$/.test(F[0].shape) || v.length === 3 && /متساوي الاضلاع|equilateral/.test(flat(t)))) (v.length === 3 ? [0, 1, 2] : [0]).forEach(i => C.push({ s: [v[i], v[(i + 1) % v.length]], ...sd })); if (F[0].shape === 'rect' && l && w) C.push({ s: [v[0], v[1]], ...l }, { s: [v[1], v[2]], ...w }); }
  return { F, C };
}
function construct(f, C0) {
  const n = f.v.length, at = c => f.v.indexOf(c), my = C0.filter(c => (c.s || c.a).concat(c.to || [], c.eq || []).every(z => at(z) >= 0)), R = [], next = (i, j) => (i + 1) % n === j || (j + 1) % n === i; if (f.sides && f.sides !== n) return null;
  const seen = {}; for (const c of my) if (c.v != null) { let k; if (c.a) { const b = at(c.a[c.a.length === 3 ? 1 : 0]); if (c.a.length === 3 && !(next(at(c.a[0]), b) && next(at(c.a[2]), b))) return null; k = 'a' + b; R.push({ k: 'a', b, v: c.v }); } else { const [i, j] = [at(c.s[0]), at(c.s[1])].sort((x, y) => x - y); k = 's' + i + j; R.push({ k: 's', i, j, v: c.v }); } if (seen[k] != null && Math.abs(seen[k] - c.v) > 1e-9) return null; seen[k] = c.v; }
  const S = i => [i, (i + 1) % n], par = (p, q) => R.push({ k: 'par', p, q }), eq = (p, q) => R.push({ k: 'eq', p, q }), rt = b => R.push({ k: 'a', b, v: 90 }); my.forEach(c => { if (c.rel) R.push({ k: c.rel, p: c.s.map(at), q: c.to.map(at) }); if (c.eq) eq(c.s.map(at), c.eq.map(at)); });
  if (n === 4) { if (f.shape === 'para' || f.shape === 'rhombus') { par(S(0), S(2)); par(S(1), S(3)); } if (f.shape === 'rhombus') { eq(S(0), S(1)); } if (f.shape === 'rect' || f.shape === 'square') [0, 1, 2].forEach(rt); if (f.shape === 'square') eq(S(0), S(1)); if (f.shape === 'trap' && !my.some(c => c.rel === 'par')) par(S(0), S(2)); }
  const len = R.filter(r => r.k === 's').map(r => r.v), z = len.length ? len.reduce((a, b) => a + b) / len.length : 5, hy = (P, i, j) => Math.hypot(P[2 * j] - P[2 * i], P[2 * j + 1] - P[2 * i + 1]), uv = (P, [i, j]) => { const l = hy(P, i, j) || 1e-9; return [(P[2 * j] - P[2 * i]) / l, (P[2 * j + 1] - P[2 * i + 1]) / l]; };
  const E = P => R.map(r => { if (r.k === 's') return (hy(P, r.i, r.j) - r.v) / z; if (r.k === 'eq') return (hy(P, ...r.p) - hy(P, ...r.q)) / z; if (r.k === 'a') { const u = uv(P, [r.b, (r.b + 1) % n]), v = uv(P, [r.b, (r.b + n - 1) % n]); return Math.atan2(u[0] * v[1] - u[1] * v[0], u[0] * v[0] + u[1] * v[1]) - r.v * Math.PI / 180; } const u = uv(P, r.p), v = uv(P, r.q); return r.k === 'par' ? u[0] * v[1] - u[1] * v[0] : u[0] * v[0] + u[1] * v[1]; });
  const starts = ((PATTERN[n] || {})[f.shape] || (PATTERN[n] || {}).any || []).concat((PATTERN[n] || {}).any || [], n > 4 ? [regular(n)] : []).map(p => { const k = z / (hy(p, 0, 1) || 1); return p.map((v, i) => (v - p[i % 2]) * k); });
  for (const s0 of starts) { // damped least squares; the first corner stays and the first side lies flat
    let P = s0.slice(), free = P.map((_, i) => i).filter(i => i > 1 && i !== 3), mu = 1e-3, e = E(P), c = e.reduce((a, b) => a + b * b, 0);
    for (let it = 0; it < 200 && c > 1e-20 && R.length; it++) { const J = free.map(k => { const Q = P.slice(), h = 1e-6 * z; Q[k] += h; const g = E(Q); return g.map((v, i) => (v - e[i]) / 1e-6); }), m = free.length, A = J.map((a, i) => J.map((b, j) => a.reduce((s, v, k) => s + v * b[k], 0) + (i === j ? mu : 0)).concat(-J[i].reduce((s, v, k) => s + v * e[k], 0))); for (let i = 0; i < m; i++) { let q = i; for (let r = i + 1; r < m; r++) if (Math.abs(A[r][i]) > Math.abs(A[q][i])) q = r; [A[i], A[q]] = [A[q], A[i]]; for (let r = 0; r < m; r++) if (r !== i) { const g = A[r][i] / A[i][i]; for (let k = i; k <= m; k++) A[r][k] -= g * A[i][k]; } } const Q = P.slice(); free.forEach((k, i) => { Q[k] += A[i][m] / A[i][i] * z; }); const e2 = E(Q), c2 = e2.reduce((a, b) => a + b * b, 0); if (c2 < c) { P = Q; e = e2; c = c2; mu = Math.max(1e-12, mu / 5); } else { mu *= 4; if (mu > 1e8) break; } }
    if (!(c < 1e-14) || P.some(v => !isFinite(v))) continue; P = P.map(v => +v.toFixed(6) + 0); const K = corners(P), L = K.map(q => q.l); if (Math.min(...L) < .08 * Math.max(...L) || Math.abs(K.reduce((a, q) => a + q.a, 0) - 180 * (n - 2)) > .1 || K.some(q => q.a > 179 || q.a < 4)) continue; if (f.shape === 'trap' && shapeOf(P) !== 'trap') continue; return { p: P, sides: R.filter(r => r.k === 's'), angles: R.filter(r => r.k === 'a') };
  }
  return null;
}
function build(w, problem, sol, lang) {
  const li = Math.max(0, LANGS.indexOf(lang)), mk = (kind, o, k) => ({ ...BASE(), kind, say: SAY[k || w.fam][li], ...o }), t = w.t || '', q = flat(problem), D = [];
  const TITLES = () => { const a = said(sol, /عنوان|title|titre|titulo|título/), x = said(sol, /افقي|horizontal/), y = said(sol, /راسي(?!ه)|vertical/); return a && x && y ? [[a, x, y]] : null; };
  if (w.fam === 'bars' || w.fam === 'linegraph') {
    const S = series(problem), R = TITLES() || (w.title || w.axes ? null : [['', '', '']]); if (!R) return null; const rule = w.fam === 'linegraph' ? 'line' : w.flat ? 'flat' : '';
    if (S && S.names.length > 1 && S.names.length <= 3 && S.cats.length >= 2 && S.cats.length <= 8) D.push(mk('bars', { values: S.v.flat(), labels: S.cats, rows: [R[0], S.names], rule }));
    else { const P = S && S.names.length === 1 ? S.cats.map((n, i) => ({ n, v: S.v[i][0] })) : w.data || pairs(problem); if (P.length < 2 || P.length > 8 || /مزدوج|double/.test(t)) return null; const all = numbers(dig(problem).replace(/^\s*\(?\d{1,2}\s?[).\-–]/gm, ' ')), used = P.map(p => p.v).concat(w.scale || []); if (all.some(v => !used.some(u => near(u, v)))) return null; D.push(rule ? mk('bars', { values: P.map(p => p.v), labels: P.map(p => p.n), rows: [R[0], ['']], rule }) : mk('chart', { values: P.map(p => p.v), labels: P.map(p => p.n), rows: R[0][0] ? R : [] })); }
  }
  if (w.fam === 'pie') { const P = w.data || pairs(problem); if (P.length < 2 || P.length > 8 || P.some(p => p.v <= 0)) return null; D.push(mk('pie', { values: P.map(p => p.v), labels: P.map(p => p.n) })); }
  if (w.fam === 'lines') {
    if ((w.rel || []).length > 1 || !(w.rel || []).length && !w.name) return null; if (numbers(t).length || lens(problem).length) return null; const r = (w.rel || [])[0], G = !r ? [[0, 0, 5, 0]] : { par: [[0, 2.4, 5, 2.4], [0, 0, 5, 0]], perp: [[0, 0, 5, 0], [2, -2.2, 2, 2.8]], cross: [[0, 0, 5, 2.6], [0, 2.8, 5, -.4]] }[r.k], N2 = r ? [r.a, r.b] : [w.name];
    if (N2.some(n => n && n.length !== 2) || new Set(N2.join('')).size !== N2.join('').length) return null; const pts = [], pr = []; G.forEach((p, i) => { if (!N2[i]) return; const c = N2[i].split(''); pts.push({ x: p[0], y: p[1], t: c[0] }, { x: p[2], y: p[3], t: c[1] }); }); if (r && r.k === 'perp') pr.push({ p: [5, 0, 2, 0, 2, 2.8], t: '' });
    D.push(mk('figure', { lines: G.map(p => ({ p, t: '', dash: false, arrow: false, close: false, fill: '' })), pts, ang: pr, ends: w.ends }, r ? r.k : 'one'));
  }
  if (w.fam === 'polygon' && !w.pts) {
    // the figure has names: its conditions stand in the problem, or, when the pupil may choose, in the solution; then the drawing shows the very figures of the solution
    const own = conditions(problem), its = own.F.filter(f => !w.sides || f.v.length === w.sides), sl = its.length ? own : conditions((sol && sol.text) || ''), fs = (its.length ? its : sl.F.filter(f => f.v.length === w.sides && (!w.shape || !f.shape || f.shape === w.shape))).slice(0, Math.max(1, w.n));
    if (fs.length && fs.length === w.n) {
      const B = fs.map(f => construct({ ...f, shape: f.shape || w.shape }, sl.C)); if (B.some(b => !b) || its.length && numbers(t).some(v => !sl.C.some(c => c.v === v) && v !== 90 && v !== w.n) || w.n === 2 && w.diff && alike(B[0].p, B[1].p)) return null;
      B.forEach((b, i) => { const f = fs[i], N = f.v.length, K = corners(b.p), mark = []; if (its.length) b.angles.forEach(a => mark.push([a.b, a.v])); (w.ang || []).forEach(k => { const ok = z => k === 'acute' ? z < 89.5 : k === 'obtuse' ? z > 90.5 : Math.abs(z - 90) < .3, g = b.angles.find(a => ok(a.v)), j = g ? g.b : K.findIndex(q => ok(q.a)); if (j >= 0 && !mark.some(m => m[0] === j)) mark.push([j, g ? g.v : null, k]); });
        if ((w.ang || []).some(k => !mark.some(m => m[2] === k || m[1] != null && (k === 'acute' ? m[1] < 90 : k === 'obtuse' ? m[1] > 90 : m[1] === 90)))) return;
        D.push(mk('figure', { lines: [{ p: b.p, t: '', dash: false, arrow: false, close: true, fill: 'white' }, ...(its.length ? b.sides : []).map(r => ({ p: [b.p[2 * r.i], b.p[2 * r.i + 1], b.p[2 * r.j], b.p[2 * r.j + 1]], t: r.v + (sl.C.find(c => c.s && c.v === r.v && c.u) ? ' ' + sl.C.find(c => c.s && c.v === r.v && c.u).u : ''), dash: false, arrow: false, close: false, fill: '' }))], pts: f.v.map((c, k) => ({ x: b.p[2 * k], y: b.p[2 * k + 1], t: c })), ang: mark.map(([j, v, k]) => { const a = (j + 1) % N, c = (j + N - 1) % N, P = b.p; return { p: [P[2 * a], P[2 * a + 1], P[2 * j], P[2 * j + 1], P[2 * c], P[2 * c + 1]], t: v === 90 ? '' : v != null ? v + '°' : ANG[k][li] }; }) }, i ? 'nth' : 'one')); });
      return D.length === w.n ? D : null;
    }
    const L0 = lens(t + ' ' + (lens(t).length ? '' : problem)), dimW = has(t, 'مساح\\S*|محيط\\S*|area|perimeter'); if (dimW || w.n > 2) return null; let F = [];
    const reg = /منتظم|regular/.test(t), eq = /متساوي الاضلاع|متطابق (?:الاضلاع|الثلاثه)|equilateral/.test(t), iso = /متساوي (?:ال)?(?:ساقين|ضلعين)|متطابق (?:ال)?ضلعين|isosceles/.test(t), kind = (w.ang || [])[0];
    if (L0.length) { // real lengths: only shapes that they fix
      const v = L0.map(x => x.v), u = L0[0].u, lab = (p, k) => k.map(([i, x]) => { const j = (i + 1) % (p.length / 2); return { p: [p[2 * i], p[2 * i + 1], p[2 * j], p[2 * j + 1]], t: x + ' ' + (L0[0].raw || rawUnit(problem, u)), dash: false, arrow: false, close: false, fill: '' }; }); let p = null, k = [];
      if (w.n > 1) return null;
      if (w.shape === 'square' && v.length === 1 || w.shape === 'rect' && v.length === 2) { const [a, b] = [Math.max(...v), Math.min(...v)]; p = [0, 0, a, 0, a, b, 0, b]; k = v.length === 1 ? [[0, a]] : [[0, a], [1, b]]; }
      else if (w.sides === 3 && v.length === 3 && !kind) { const [a, b, c] = v, x = (a * a + b * b - c * c) / (2 * a), y2 = b * b - x * x; if (y2 <= 1e-6) return null; p = [0, 0, a, 0, +x.toFixed(6), +Math.sqrt(y2).toFixed(6)]; k = [[0, a], [1, c], [2, b]]; }
      else if (w.sides === 3 && (eq && v.length === 1)) { const a = v[0]; p = [0, 0, a, 0, a / 2, +(a * Math.sqrt(3) / 2).toFixed(6)]; k = [[0, a]]; }
      else if (w.sides === 3 && kind === 'right' && v.length === 2 && /ضلعي (?:ال)?قائمه|ضلعا (?:ال)?(?:زاويه )?(?:ال)?قائمه|\blegs?\b/.test(q)) { const [a, b] = v; p = [0, 0, a, 0, 0, b]; k = [[0, a], [2, b]]; }
      if (!p) return null; F = [{ p, k: lab(p, k) }];
    } else {
      const T0 = PATTERN[w.sides] || {}, list = w.sides > 4 ? (reg ? [regular(w.sides)] : T0.any) : reg ? T0.eq || T0.square : eq ? T0.eq : iso && w.sides === 3 ? T0.iso : w.shape ? T0[w.shape] : kind ? T0[kind] : T0.any; if (!list || list.length < w.n || numbers(t).filter(x => x !== 90 && x !== w.n).length) return null; F = list.slice(0, w.n).map(p => ({ p, k: [] }));
    }
    F.forEach((f, i) => { const ang = (w.ang || []).map(k => { const c = corners(f.p), j = c.findIndex(z => k === 'acute' ? z.a < 89.5 : k === 'obtuse' ? z.a > 90.5 && z.a < 180 : Math.abs(z.a - 90) < .3); if (j < 0) return null; const n = c.length, a = c[(j + 1) % n], b = c[(j + n - 1) % n]; return { p: [a.x, a.y, c[j].x, c[j].y, b.x, b.y], t: ANG[k][li] }; }); D.push(mk('figure', { lines: [{ p: f.p, t: '', dash: false, arrow: false, close: true, fill: 'white' }, ...f.k], ang: ang.filter(Boolean) }, i ? 'nth' : 'one')); });
  }
  if (w.fam === 'polygon' && w.pts) { const P = w.pts, p = P.flatMap(z => [z.x, z.y]); if (w.sides && w.sides !== P.length || w.n > 1) return null; D.push(mk('plane', { axis: frame(P.map(z => [z.x, z.y])), pts: P, lines: [{ p, t: '', dash: false, arrow: false, close: true, fill: '' }] }, 'points')); }
  if (w.fam === 'graph' && w.pts && !/=|داله|function/.test(q)) D.push(mk('plane', { axis: frame(w.pts.map(z => [z.x, z.y])), pts: w.pts }, 'points'));
  if (w.fam === 'transform' && w.pts) { const own = w.pts.filter(p => !/['′]/.test(p.t)), f = move(problem); if (!f || own.length < 1 || own.length > 5) return null; const I = own.map(p => { const [x, y] = f(p.x, p.y); return { t: p.t.replace(/ـ/g, '') + '′', x, y }; }); { const Q = points(problem), S9 = points((sol && sol.text) || '').filter(z => !Q.some(q => q.x === z.x && q.y === z.y)), pr = [...dig((sol && sol.text) || '').matchAll(/\(\s*(-?\d+(?:\.\d+)?)\s*[,،;]\s*(-?\d+(?:\.\d+)?)\s*\)/g)].map(m => [+m[1], +m[2]]); if (S9.length && I.some(z => !pr.some(q => near(q[0], z.x) && near(q[1], z.y)))) return null; } /* the solution says other places: the drawing never contradicts it */ const line = (P, dash) => ({ p: P.flatMap(z => [z.x, z.y]), t: '', dash, arrow: false, close: P.length > 2, fill: '' }); D.push(mk('plane', { axis: frame(own.concat(I).map(z => [z.x, z.y])), pts: own.concat(I), lines: own.length > 1 ? [line(own, false), line(I, true)] : [] })); }
  if (w.fam === 'angle') { if (w.deg && w.deg.length) { if (w.deg.some(v => v <= 0 || v >= 360)) return null; w.deg.forEach(v => D.push(mk('angle', { values: [v] }))); } else { const K = { acute: [50, 'acute'], obtuse: [125, 'obtuse'], right: [90, 'right'] }; if (!(w.ang || []).length) return null; w.ang.forEach(k => { const a = K[k][0] * Math.PI / 180, x = +(4 * Math.cos(a)).toFixed(6), y = +(4 * Math.sin(a)).toFixed(6); D.push(mk('figure', { lines: [{ p: [0, 0, 4, 0], t: '', dash: false, arrow: false, close: false, fill: '' }, { p: [0, 0, x, y], t: '', dash: false, arrow: false, close: false, fill: '' }], ang: [{ p: [4, 0, 0, 0, x, y], t: ANG[k][li] }], ends: 'ray' })); }); } }
  if (w.fam === 'numline') { if (/متباين|inequal|فتر|interval|[<>≤≥]/.test(q)) return null; const v = [], den = []; t.replace(/خط (?:ال)?اعداد.*$/, '').replace(/(-?\s*)(\d+(?:\.\d+)?)(?:\s*\/\s*(\d+))?/g, (m, s, a, b) => { const z = (/-/.test(s) ? -1 : 1) * a / (b || 1); v.push([z, (z < 0 ? '−' : '') + a + (b ? '/' + b : '')]); den.push(+b || ((a.split('.')[1] || '').length ? 10 ** a.split('.')[1].length : 1)); return m; }); if (!v.length || v.length > 5 || new Set(v.map(x => x[0])).size < v.length) return null; const g = (a, b) => b ? g(b, a % b) : a, dn = den.reduce((a, b) => a * b / g(a, b), 1); let lo = Math.floor(Math.min(0, ...v.map(x => x[0]))), hi = Math.max(lo + 1, Math.ceil(Math.max(...v.map(x => x[0])))), s = 1 / dn; if (dn === 1) { hi++; if ((hi - lo) > 20) { s = [2, 5, 10, 20, 25, 50, 100, 200, 500, 1000].find(k => (hi - lo) / k <= 15 && v.every(x => x[0] % k === 0)); if (!s) return null; lo = Math.floor(lo / s) * s; hi = Math.ceil(hi / s) * s; } } if ((hi - lo) / s > 20.01) { lo = Math.floor(Math.min(...v.map(x => x[0]))); if ((hi - lo) / s > 20.01) return null; } D.push(mk('line', { values: v.map(x => x[0]), labels: v.map(x => x[1]), axis: [lo, hi, s] })); }
  if (w.fam === 'fraction') { const F = []; t.replace(/(\d+)\s*\/\s*(\d+)/g, (m, a, b) => { F.push(+a, +b); return m; }); if (!F.length || F.length > 6 || F.some((v, i) => i % 2 && (v > 24 || F[i - 1] > v))) return null; D.push(mk('fraction', { values: F })); }
  if (w.fam === 'array') { const m = /(\d+)\s*(?:صفوف|rows)\D{0,24}(\d+)/.exec(t) || /(\d+)\s*[×x*]\s*(\d+)/.exec(t); if (!m) return null; D.push(mk('array', { values: [+m[1], +m[2]] })); }
  if (w.fam === 'clock') { const m = /(\d{1,2})\s*:\s*(\d{2})/.exec(t); if (!m) return null; D.push(mk('clock', { values: [+m[1], +m[2]] })); }
  if (w.fam === 'dots') { const L = /(?:\d+(?:\.\d+)?\s*[,،؛;]\s*){4,}\d+(?:\.\d+)?/.exec(dig(problem)); if (!L) return null; const V = numbers(L[0]); if (V.length > 30) return null; D.push(mk('dots', { values: V })); }
  if (w.fam === 'venn') { const S = sets(problem); if (S.length < 2 || S.length > 3) return null; D.push(mk('venn', { rows: S })); }
  if (w.fam === 'circle') { if (w.mixed) return null; const L0 = lens(t), rad = /نصف قطر|radius/.test(t), dia = !rad && /قطر|diameter/.test(t); if (L0.length > 1 || w.n > 1 || L0.length && !rad && !dia) return null; const r = L0.length ? L0[0].v / (dia ? 2 : 1) : 1, c = /مركز(?:ها|ه)?\s*(?:النقطه\s*)?([\u0621-\u064A]|[A-Z])(?![\u0621-\u064A])/i.exec(dig(problem)); D.push(mk('figure', { circ: [{ x: 0, y: 0, r, t: L0.length && rad ? L0[0].v + ' ' + rawUnit(problem, L0[0].u) : '', a: [], fill: 'white' }], pts: [{ x: 0, y: 0, t: c ? c[1] : '' }], lines: L0.length && dia ? [{ p: [-r, 0, r, 0], t: L0[0].v + ' ' + rawUnit(problem, L0[0].u), dash: false, arrow: false, close: false, fill: '' }] : [] })); }
  if (w.fam === 'solid') { const L0 = lens(t).map(x => x.v), k = { cube: 1, cuboid: 3, cylinder: 2, cone: 2, sphere: 1 }[w.solid]; if (!w.solid) return null; if (k) { const by = rx => { const m = new RegExp('(?:' + rx + ')\\S{0,3}(?:\\s+(?:قاعدته|قاعدتها|of|=|:|is))*\\s*(\\d+(?:\\.\\d+)?)|(\\d+(?:\\.\\d+)?)\\s*(?:cm|m|mm|in|ft|units?)?\\s+(?:' + rx + ')').exec(t); return m && +(m[1] || m[2]); }, R1 = by('نصف (?:ال)?قطر|radius'), H1 = by('ارتفاع|height|high'), l = by('طول(?! حرف)|length|long'), b = by('عرض|width|wide'); let V = L0;
    if (L0.length) { if (L0.length !== k) return null; if (w.solid === 'cylinder' || w.solid === 'cone') V = [R1, H1]; else if (w.solid === 'sphere') V = [R1]; else if (w.solid === 'cuboid' && (l || b || H1)) V = [l, b, H1]; if (V.some(v => !v)) return null; } D.push(mk('shape', { labels: [w.solid], values: V })); } else { if (L0.length) return null; const b = /ثلاثي|triang/.test(t) ? 3 : /خماسي|pentag/.test(t) ? 5 : /سداسي|hexag/.test(t) ? 6 : /رباعي|مربع|square|rectang|مستطيل/.test(t) ? 4 : w.solid === 'pyramid' ? 4 : 3; D.push(mk('solid', { labels: [w.solid + b] })); } }
  if (!D.length) return null;
  // the machine is measured by the same rule as the AI
  return cover([w], D).open.length ? null : D;
}
const rawUnit = (problem, u) => { const m = new RegExp('\\d\\s*([\\u0621-\\u064Aa-zA-Z]+)').exec(dig(problem)); const all = [...dig(problem).matchAll(/\d\s*([\u0621-\u064Aa-zA-Z]+)/g)].map(x => x[1]); return all.find(x => flat(x) === u) || (m ? m[1] : u); };
/* «س = {١، ٢، ٣}» · "A = {2, 4, 6}" */
function sets(problem) { const o = []; dig(problem).replace(/([A-Z]|[\u0621-\u064A]ـ?|[\u0621-\u064A]{2,20}|[A-Za-z]{2,20})\s*=\s*\{([^{}]{1,160})\}/g, (m, n, e) => { const E = [...new Set(e.split(/\s*[,،؛;]\s*/).map(x => x.trim()).filter(Boolean))]; if (E.length && E.length <= 12 && !E.some(x => /\.\.|…|:|\|/.test(x)) && !o.some(r => r[0] === n)) o.push([n, ...E]); return m; }); return o; }

window.MWPlan = { flat, numbers, clauses, pairs, points, relations, demand, demands, measure, corners, shapeOf, unmet, hard, cover, STATES, model, settle, verdict, foreign, names, stepOf, conditions, construct, build, sets };
})();
