/* Pictures for every primary problem (Walid, 2026-12-31: at least 90 % of nursery and primary problems get a drawing, and no drawing may be wrong).
   Each reader below reads the problem, WORKS THE RESULT OUT BY ITSELF, and draws only when its result is the answer of the solution. No match, no drawing.
   window.MWKidPics.find({ text, answer, steps, ar, dec, lang, cc, l, g }) → [{ say, pic, line, tell, tap }] or null. Texts exist in Arabic and English. Read after the start of the app (tutor-load.js). */
(function () {
  'use strict';
  const K = window.MWKidDraw; if (!K) return; const C = K.C, PAL = K.PAL;
  /* ================= numbers: exact fractions { n, d } ================= */
  const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a || 1; }, lcm = (a, b) => a / gcd(a, b) * b;
  const F = (n, d) => { d = d || 1; if (d < 0) { n = -n; d = -d; } const g = gcd(n, d); return { n: n / g, d: d / g }; }, V = f => f.n / f.d;
  const add = (a, b) => F(a.n * b.d + b.n * a.d, a.d * b.d), sub = (a, b) => F(a.n * b.d - b.n * a.d, a.d * b.d), mul = (a, b) => F(a.n * b.n, a.d * b.d), div = (a, b) => b.n ? F(a.n * b.d, a.d * b.n) : null, same = (a, b) => !!a && !!b && a.n === b.n && a.d === b.d, int = f => f.d === 1;
  const dec = s => { const p = String(s).split('.'), k = (p[1] || '').length; return F(Math.round(+(p[0] + (p[1] || ''))), Math.pow(10, k)); };
  // one number as it is written: 3, 2.5, 3/4, 2 1/5, 45%
  const NUM = '\\d+\\s+\\d+/\\d+|\\d+/\\d+|\\d+(?:\\.\\d+)?%?', num = s => { s = s.trim(); let neg = 1; if (/^-/.test(s)) { neg = -1; s = s.slice(1).trim(); } let m = /^(\d+)\s+(\d+)\/(\d+)$/.exec(s), r; if (m) r = +m[3] ? F(+m[1] * +m[3] + +m[2], +m[3]) : null; else if ((m = /^(\d+)\/(\d+)$/.exec(s))) r = +m[2] ? F(+m[1], +m[2]) : null; else if ((m = /^(\d+(?:\.\d+)?)%$/.exec(s))) r = div(dec(m[1]), F(100)); else r = /^\d+(?:\.\d+)?$/.test(s) ? dec(s) : null; return r && neg < 0 ? F(-r.n, r.d) : r; };
  // a calculation: { op, a: [l, r], v, s } ; leaves { v, s }. letters: { x: value }
  function ev(str, let_) {
    let s = str.trim(); const t = []; while (s) { const m = new RegExp('^(' + NUM + '|[a-zس-ي△?]|[-+×÷*:()^]|[²³])\\s*').exec(s); if (!m) return null; t.push(m[1]); s = s.slice(m[0].length); }
    let i = 0; const A = () => t[i], leaf = x => ({ v: x, s: '' });
    const pow = q => { while (q && (A() === '²' || A() === '³' || A() === '^')) { let e = A() === '²' ? 2 : 3; if (A() === '^') { i++; e = +A(); if (!(e >= 0 && e < 13)) return null; } i++; let r = F(1); for (let k = 0; k < e; k++) r = mul(r, q.v); q = { op: '^', a: [q, { v: F(e), s: String(e) }], v: r }; } return q; };
    const prim = () => { const x = A(); if (x == null) return null; if (x === '(') { i++; const q = sum(); if (!q || A() !== ')') return null; i++; q.par = 1; return pow(q); } if (x === '-') { i++; const q = prim(); return q && !q.op ? { v: F(-q.v.n, q.v.d), s: '-' + q.s } : null; } if (let_ && let_[x]) { i++; return pow({ v: let_[x], s: x, x: 1 }); } const v = /^\d/.test(x) && num(x); if (!v) return null; i++; return pow({ v, s: x }); };
    const prod = () => { let l = prim(); while (l) { const o = A(); if (o === '×' || o === '*' || o === '÷' || o === ':') { i++; const r = prim(); if (!r) return null; const dv = o === '÷' || o === ':', v = dv ? div(l.v, r.v) : mul(l.v, r.v); if (!v) return null; l = { op: dv ? '÷' : '×', a: [l, r], v }; } else if (o === '(' || let_ && let_[o] && !(l.x && 0)) { const r = prim(); if (!r) return null; l = { op: '×', a: [l, r], v: mul(l.v, r.v) }; } else break; } return l; };
    const sum = () => { let l = prod(); while (l && (A() === '+' || A() === '-')) { const o = t[i++], r = prod(); if (!r) return null; l = { op: o, a: [l, r], v: o === '+' ? add(l.v, r.v) : sub(l.v, r.v) }; } return l; };
    const q = sum(); return q && i === t.length && [q.v.n, q.v.d].every(Number.isSafeInteger) ? q : null;
  }
  const flat = (q, o) => { o = o || []; if (q.op) { q.a.forEach(x => flat(x, o)); o.push(q); } return o; };

  /* ================= words: numbers written as words, things, days, units ================= */
  const uni = s => String(s).replace(/[\u064B-\u0652\u0640]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي').toLowerCase();
  const AW = {}; [['صفر', 0], ['واحد واحده احد احدي', 1], ['اثنان اثنين اثنا اثني اثنتان اثنتين اثنتا اثنتي', 2], ['ثلاثه ثلاث', 3], ['اربعه اربع', 4], ['خمسه خمس', 5], ['سته ست', 6], ['سبعه سبع', 7], ['ثمانيه ثماني ثمان', 8], ['تسعه تسع', 9], ['عشره عشر', 10], ['عشرون عشرين', 20], ['ثلاثون ثلاثين', 30], ['اربعون اربعين', 40], ['خمسون خمسين', 50], ['ستون ستين', 60], ['سبعون سبعين', 70], ['ثمانون ثمانين', 80], ['تسعون تسعين', 90], ['مييه مايه ميه', 100], ['مييتان مايتان ميتان مييتين مايتين ميتين', 200], ['الف الاف الفا', 1000], ['الفان الفين', 2000], ['مليون ملايين مليونا', 1e6], ['مليونان مليونين', 2e6]].forEach(([w, v]) => w.split(' ').forEach(x => { AW[x] = v; }));
  ['ثلاث', 'اربع', 'خمس', 'ست', 'سبع', 'ثماني', 'تسع', 'ثمان'].forEach((w, i) => ['مييه', 'مايه', 'ميه'].forEach(h => { AW[w + h] = [3, 4, 5, 6, 7, 8, 9, 8][i] * 100; }));
  const EW = { zero: 0, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16, seventeen: 17, eighteen: 18, nineteen: 19, twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90, hundred: 100, thousand: 1000, million: 1e6 };
  const wordNum = s => { // the number of a phrase made only of number words
    const t = uni(s).replace(/[.،,؛:«»"]/g, ' ').replace(/-/g, ' ').replace(/\band\b/g, ' ').trim().split(/\s+/).filter(x => x && x !== 'و'); if (!t.length) return null; let tot = 0, cur = 0;
    for (let w of t) { let v = w in AW ? AW[w] : /^و/.test(w) && w.slice(1) in AW ? AW[w.slice(1)] : EW[w]; if (v == null) return null; if (v === 100 && cur % 100 > 0 && cur % 100 < 10) cur = cur - cur % 100 + cur % 100 * 100; else if (v >= 1000) { tot += v % 1e6 && v !== 1000 || v === 2e6 ? v : (cur || 1) * v; cur = 0; } else cur += v; } return tot + cur; };
  const ORD = [['اول', 'first', '1st'], ['ثاني', 'second', '2nd'], ['ثالث', 'third', '3rd'], ['رابع', 'fourth', '4th'], ['خامس', 'fifth', '5th'], ['سادس', 'sixth', '6th'], ['سابع', 'seventh', '7th'], ['ثامن', 'eighth', '8th'], ['تاسع', 'ninth', '9th'], ['عاشر', 'tenth', '10th']];
  const ordOf = s => { const t = ' ' + uni(s).replace(/[^\u0621-\u064Aa-z0-9]+/g, ' ') + ' '; for (let i = 9; i >= 0; i--) { const [a, b, c] = ORD[i]; if (new RegExp(' (?:و|ب|ل)?(?:ال)?' + a + '(?:ه)?' + (i ? '' : '|( (?:ال)?اولي)') + ' ').test(t) || t.includes(' ' + b + ' ') || t.includes(' ' + c + ' ')) return i + 1; } return 0; };
  // things of the child's world: picture, words (stems, unified spelling), English, group, size in cm, weight in g, holds ml
  const TH = `🍎|تفاحه تفاح تفاحات|apple apples|f|8|180
🍊|برتقاله برتقال برتقالات|orange oranges|f|8|200
🍌|موزه موز|banana bananas|f|18|120
🍇|عنب|grapes|f|15|300
🍓|فراوله|strawberry strawberries|f|3|15
🍉|بطيخه بطيخ|watermelon|f|30|5000
🍋|ليمونه ليمون|lemon lemons|f|6|80
🍐|كمثري|pear|f|9|170
🍑|خوخ خوخه|peach|f|8|150
🍒|كرز كرزه|cherry cherries|f|2|8
🍍|اناناس|pineapple|f|30|1500
🥕|جزره جزر|carrot carrots|v|18|70
🍅|طماطم طماطمه بندوره|tomato tomatoes|v|7|120
🥒|خيار خياره|cucumber|v|18|200
🐘|فيل افيال|elephant|a|320|5000000
🐭|فار فاره فيران|mouse|a|8|25
🐱|قطه قط قطط|cat cats|a|30|4000
📄|ورقهبيضاء|sheetpaper|s|21|5
🐻|دبدوب|bear bears|a|150|200000
🐶|كلب كلاب|dog dogs|a|60|20000
🐰|ارنب ارانب|rabbit rabbits|a|25|2000
🐴|حصان احصنه خيل|horse|a|160|500000
🐮|بقره ابقار|cow cows|a|150|600000
🐑|خروف خراف|sheep|a|80|60000
🐐|ماعز عنزه|goat goats|a|75|45000
🦒|زرافه|giraffe|a|500|900000
🦁|اسد|lion|a|110|190000
🐵|قرد|monkey|a|50|8000
🐪|جمل|camel|a|200|500000
🐥|كتكوت صوص فرخ|chick chicks|a|6|40
🦆|بطه بط|duck ducks|a|35|1500
🐔|دجاجه دجاج|hen chicken|a|35|2500
🐓|ديك|rooster cock|a|40|3000
🐦|عصفور طاير عصافير طيور|bird birds|a|12|30
🐟|سمكه سمك اسماك|fish|a|15|200
🐜|نمله نمل|ant ants|a|0.4|0.005
🐝|نحله نحل|bee bees|a|1.2|0.1
🦋|فراشه فراشات|butterfly|a|6|0.5
🐢|سلحفاه|turtle tortoise|a|15|3000
🐸|ضفدع|frog|a|7|50
🐌|حلزون|snail|a|3|10
🐳|حوت|whale|a|1500|90000000
🚗|سياره سيارات|car cars|t|150|1200000
🚌|حافله اتوبيس باص حافلات|bus|t|300|10000000
🚲|دراجه دراجات|bicycle bike bicycles bikes|t|105|14000
✈️|طايره طايرات|plane airplane aeroplane|t|1200|60000000
🚢|سفينه سفن|ship|t|3000|900000000
⛵|مركب قارب|boat|t|400|800000
🚂|قطار|train|t|380|80000000
🚚|شاحنه|truck lorry|t|350|9000000
🏠|بيت منزل|house|p|600|90000000
🏫|مدرسه|school|p|900|900000000
🌳|شجره شجر اشجار|tree|n|800|900000
🌸|زهره ورده زهره زهور ورده|flower|n|15|10
🌞|شمس|sun|n
🌙|قمر هلال|moon|n
⭐|نجمه نجوم|star stars|n
☁️|سحابه غيمه|cloud|n
🪑|كرسي كراسي|chair|h|90|6000
🛏️|سرير|bed|h|60|50000
🚪|باب|door|h|210|30000
🛋️|اريكه كنبه|sofa|h|85|45000
📺|تلفاز|television tv|h|60|9000
⚽|كره|ball football|y|22|430
🎾|كره تنس|tennis ball|y|7|58
🎈|بالون بالونات|balloon|y|30|3
🧸|دميه دبدوب لعبه|teddy doll toy|y|35|400
🥁|طبل|drum|y|40|3000
🎲|نرد حجر نرد|dice die|y|1.6|5
✏️|قلم اقلام|pencil pen|s|17|6
📏|مسطره|ruler|s|30|25
📖|كتاب كتب|book books|s|25|500
📓|كراسه دفتر|notebook|s|24|150
🎒|حقيبه|school bag backpack bag|s|40|900
✂️|مقص|scissors|s|16|60
📎|مشبك ورق|paperclip|s|3|1
🪶|ريشه|feather|n|10|0.1
🪨|حجر صخره|stone rock|n|20|3000
🔑|مفتاح|key|h|6|15
🥄|ملعقه معلقه|spoon|k|17|40|12
☕|فنجان كاس صغير|cup teacup|k|8|200|150
🥛|كاس كوب|glass mug|k|11|250|250
🍶|زجاجه قنينه|bottle|k|25|400|1000
🫖|ابريق|jug teapot pitcher|k|24|700|2000
🪣|دلو سطل|bucket|k|32|900|10000
🍲|قدر حله وعاء|pot|k|22|1500|5000
🛁|حوض استحمام حوض الاستحمام|bathtub bath|h|60|60000|200000
🏊|حوض سباحه مسبح|swimming pool pool|p|200|9000000|90000000
🍽️|صحن طبق|plate dish|k|3|300
👟|حذاء|shoe shoes|c|12|400
🧦|جورب|sock socks|c|25|40
👕|قميص|shirt|c|65|180
🧢|قبعه|hat cap|c|14|90
🎂|كعكه تورته|cake|k|15|1200
🍕|بيتزا قطعه بيتزا|pizza|k|3|600
🍦|مثلجات ايس كريم|ice cream|k|15|120
🥚|بيضه بيض|egg eggs|k|6|60
🧊|مكعب ثلج|ice cube|k|3|25
🕯️|شمعه|candle|h|15|80
🎁|هديه علبه هديه|gift present|y|20|800
📦|صندوق علبه احذيه علبه|box|h|30|500
🥫|علبه فول علبه عصير|can tin|k|11|400
⏰|ساعه منبه|clock alarm clock|h|12|300
📱|هاتف|phone|h|15|180
💻|حاسوب|computer laptop|h|25|2000
🌂|مظله|umbrella|c|80|400
🧒|طفل ولد اطفال اولاد|child boy kid|q|110|20000
👧|بنت طفله بنات|girl|q|110|20000
👨|رجل اب|man father dad|q|175|80000
👶|رضيع|baby|q|60|6000
🐚|صدفه اصداف|shell|n|5|15
🍪|بسكويت بسكويته|biscuit cookie|k|5|12
🍞|خبز رغيف|bread loaf|k|12|400
🧃|عصير|juice|k|12|220
🐛|دوده|worm caterpillar|a|4|2
🐞|دعسوقه|ladybird ladybug|a|0.7|0.03
🚓|شرطه|police car|t|150|1300000
🎨|رسم تلوين|painting drawing|y
📚|قراءه|reading books|y
🏊|سباحه|swimming|y
⛺|خيمه|tent|p|150|5000
🌽|ذره|corn|v|20|200
🥔|بطاطس بطاطا|potato|v|8|170
🍬|حلوي قطعه حلوي|sweet candy|k|2|5
🚦|اشاره مرور|traffic light|h|300|30000`.split('\n').map(l => { const p = l.split('|'); return { e: p[0], a: p[1].split(' ').length > 2 ? p[1].split(' ') : p[1].split(' '), full: p[1], en: p[2].split(' '), enf: p[2], g: p[3], s: +p[4] || 0, w: +p[5] || 0, c: +p[6] || 0 }; });
  const CATS = { f: [/فاكه|فواكه|fruit/, 'f'], v: [/خضر?او?ات|خضار|vegetable/, 'v'], a: [/حيوان|animal/, 'a'], t: [/نقل|مواصلات|transport|vehicle/, 't'], c: [/ملابس|clothes/, 'c'], s: [/ادوات مدرس|مدرسيه|school (?:things|tools)/, 's'], y: [/العاب|لعب|toys/, 'y'] };
  const byE = {}; TH.forEach(t => { const k = t.e.replace(/\ufe0f/g, ''); if (!byE[k]) byE[k] = t; }); [['🐈', '🐱'], ['🐇', '🐰'], ['🐤', '🐥'], ['🚙', '🚗'], ['🐠', '🐟'], ['🐁', '🐭'], ['🌼', '🌸'], ['🌷', '🌸'], ['🌹', '🌸'], ['📘', '📖'], ['📕', '📖'], ['🍏', '🍎'], ['🚕', '🚗'], ['🐕', '🐶'], ['🌟', '⭐'], ['🚤', '⛵'], ['🧁', '🎂'], ['🍰', '🎂'], ['👦', '🧒'], ['🎄', '🌳'], ['🌲', '🌳']].forEach(([a, b]) => { if (byE[b]) byE[a] = byE[b]; });
  // the thing a phrase names: only when a whole word fits
  const thingOf = s => { const u = uni(s).replace(/[^\u0621-\u064Aa-z ]+/g, ' ').replace(/\s+/g, ' ').trim().replace(/(^| )(ال)?دب(?= |$)/g, '$1$2دبدوب').replace(/paper clip/g, 'paperclip').replace(/sheet of paper/g, 'sheetpaper'); if (!u) return null; let best = null, bl = 0; const w = u.split(' '); TH.forEach(t => { const try1 = (x, y) => { if (y.length > bl && x) { best = t; bl = y.length; } }; const F2 = t.full; if (/ /.test(F2)) { if (new RegExp('(?:^| )(?:و|ب|ل)?(?:ال)?' + F2.split(' ').join(' (?:ال)?') + '(?: |$)').test(u)) try1(1, F2 + '  '); } t.a.forEach(x => { if (x.length > 2 && w.some((q, i) => i < 3 && q.replace(/^(?:وال|بال|لل|ال|و(?=ال))/, '') === x.replace(/^ال/, ''))) try1(!/^(?:كره|حجر|علبه|كاس|صغير|قطعه|حوض|دب)$/.test(x) || t.a.length < 3 || t.full.indexOf(x) === 0 && !/ /.test(t.full) || w.length === 1, x); }); if (t.enf.includes(' ') && new RegExp('\\b' + t.enf + '\\b').test(u)) try1(1, t.enf + ' '); else t.en.forEach(x => { if (w.includes(x)) try1(1, x); }); }); return best; };
  const DAYS = [['السبت', 'Saturday'], ['الاحد', 'Sunday'], ['الاثنين', 'Monday'], ['الثلاثاء', 'Tuesday'], ['الاربعاء', 'Wednesday'], ['الخميس', 'Thursday'], ['الجمعه', 'Friday']], DAYSHOW = ['السبت', 'الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة'];
  const dayOf = s => DAYS.findIndex(d => new RegExp('(?:^|[^\\u0621-\\u064Aa-z])(?:و|ل|ب)?' + d[0] + '(?![\\u0621-\\u064A])').test(uni(s)) || new RegExp('\\b' + d[1] + '\\b', 'i').test(s));
  const COLORS = [['احمر حمراء حمر', 'red', '#d93636', '🔴🟥'], ['ازرق زرقاء زرق', 'blue', '#2f6fe0', '🔵🟦'], ['اخضر خضراء خضر خضراوان خضراوين', 'green', '#2e9d4f', '🟢🟩'], ['اصفر صفراء صفر', 'yellow', '#f0c419', '🟡🟨'], ['برتقالي برتقاليه', 'orange', '#ef8a1d', '🟠🟧'], ['بنفسجي بنفسجيه ارجواني', 'purple violet', '#8250c4', '🟣🟪'], ['بني بنيه', 'brown', '#8a5a33', '🟤🟫'], ['اسود سوداء سود', 'black', '#333333', '⚫⬛'], ['ابيض بيضاء بيض', 'white', '#ffffff', '⚪⬜'], ['وردي ورديه', 'pink', '#ee7fb0', '🌸']];
  const colOf = s => { const w = ' ' + uni(s).replace(/[^\u0621-\u064Aa-z]+/g, ' ') + ' '; return COLORS.findIndex(c => (c[0] + ' ' + c[1]).split(' ').some(x => new RegExp(' (?:و)?(?:ال)?' + x + ' ').test(w))); }, colE = e => COLORS.findIndex(c => c[3].includes(e) && !/🌸/.test(e));
  const SHN = [['circle', /داير|دواير|قرص|\bcircles?\b/, '🔴🔵🟢🟡🟠🟣🟤⚫⚪'], ['square', /مربع|\bsquares?\b/, '🟥🟦🟩🟨🟧🟪🟫⬛⬜'], ['triangle', /مثلث|\btriangles?\b/, '🔺🔻'], ['rectangle', /مستطيل|\brectangles?\b/, '▬'], ['star', /نجم|\bstars?\b/, '⭐'], ['pentagon', /خماسي|\bpentagons?\b/, ''], ['hexagon', /سداسي|\bhexagons?\b/, ''], ['octagon', /ثماني (?:ال)?(?:اضلاع)?|شكل (?:ال)?ثماني|\boctagons?\b/, ''], ['rhombus', /معين|\brhombus(?:es)?\b/, ''], ['parallelogram', /متوازي (?:ال)?اضلاع|\bparallelograms?\b/, ''], ['trapezoid', /شبه (?:ال)?منحرف|\btrapezi(?:um|a|ums)\b|\btrapezoids?\b/, '']];
  const SOL = [['cube', /مكعب(?!ات|ا? *:|ين|ان)|\bcube\b/], ['cuboid', /متوازي (?:ال)?مستطيلات|منشور رباعي|\bcuboid\b|\brectangular prism\b/], ['sphere', /(?:^|\s)(?:ال)?كره(?=\s|$|[؟?.،])|\bsphere\b/], ['cylinder', /اسطوان|\bcylinder\b/], ['cone', /مخروط|\bcone\b/], ['prism', /منشور (?:ال)?ثلاثي|\btriangular prism\b/], ['tetra', /هرم (?:ال)?ثلاثي|\btriangular pyramid\b/], ['pyramid', /هرم|\bpyramid\b/]];
  const shapeE = e => { const s = SHN.find(x => x[2] && x[2].includes(e)); return s ? s[0] : ''; };

  /* ================= drawings not in kiddraw.js ================= */
  function tools(D, T, ar, rtl) {
    const n = D.N, { svg, tx, cross, esc } = D, G = {}, q = ar ? '؟' : '?', dg = s => ar ? String(s).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]).replace(/(\d|[٠-٩])\.(?=[٠-٩\d])/g, (m, a) => a + (n('0.5')[1])) : String(s);
    G.dg = dg; const f1 = v => (+v).toFixed(1);
    G.fr = f => int(f) ? n(f.n) : n(f.n + '/' + f.d); // a value as the child writes it: whole, mixed or plain fraction
    G.mix = f => { if (int(f)) return n(f.n); const a = Math.abs(f.n), w = Math.floor(a / f.d); return (f.n < 0 ? '−' : '') + (w ? n(w) + ' ' : '') + n(a % f.d + '/' + f.d); };
    G.show = f => { if (int(f)) return n(f.n); let d = f.d; while (d % 2 === 0) d /= 2; while (d % 5 === 0) d /= 5; return d === 1 && f.d > 1 ? n(+V(f).toFixed(6)) : G.mix(f); };
    // a row of cards: { t: picture or word, b: small text below, on, x, q }
    G.row = (cells, o) => { o = o || {}; return `<div class="kdp-row${o.big ? ' big' : ''}${o.one ? ' one' : ''}" dir="${o.ltr ? 'ltr' : rtl || o.rtl ? 'rtl' : 'ltr'}">${cells.map((c, i) => `<span class="kdp-c${c.on ? ' on' : ''}${c.x ? ' off' : ''}${c.q ? ' q' : ''}${c.w ? ' w' : ''}" data-i="${i}">${c.h || `<i${c.z ? ` style="font-size:${c.z}em"` : ''}>${esc(/^[\u2600-\u27BF]$/.test(c.t) ? c.t + '\ufe0f' : c.t)}</i>`}${c.b != null ? `<small>${esc(c.b)}</small>` : ''}</span>`).join('')}</div>`; };
    // rows of equal squares or things with a name in front: lengths, amounts one under the other
    G.rows = (list, o) => { o = o || {}; const mx = Math.max(...list.map(r => r.n), 1), s = Math.min(32, 300 / mx), h = s + 26; let b = ''; list.forEach((r, i) => { const y = i * h; b += tx(rtl ? 304 : 2, y + 16, (r.t || '') + (o.num === false ? '' : (r.t ? ': ' : '') + n(r.n)), 15, { a: rtl ? 'end' : 'start', f: r.on ? C.r : C.ink }); if (r.on) b += `<rect class="ringb" x="0" y="${y + 20}" width="306" height="${s + 4}" rx="7" fill="#e3f6ea" stroke="${C.r}" stroke-width="2"/>`; for (let j = 0; j < r.n; j++) { const X = rtl ? 304 - (j + 1) * s : 2 + j * s; b += `<g data-r="${i}">${D.one(r.it || { k: 'cube', c: r.c || PAL[i % 5] }, X, y + 22, s)}</g>`; } }); return svg(308, list.length * h + 4, b, 'rows'); };
    // the number line, true to scale. pts [{ v, t, on, c }], jumps [[from, to, text]]
    G.line = (pts, o) => {
      o = o || {}; const all = pts.map(p => p.v).concat(...(o.jumps || []).map(j => [j[0], j[1]])); let lo = o.lo != null ? o.lo : Math.min(...all), hi = o.hi != null ? o.hi : Math.max(...all); if (lo === hi) { lo -= 1; hi += 1; }
      const nice = [1, 2, 5], span = hi - lo; let st = o.st; if (!st) { const p = Math.pow(10, Math.floor(Math.log10(span / 5))); st = [1, 2, 5, 10].map(k => k * p).find(k => span / k <= 10) || 10 * p; if (pts.every(p => Number.isInteger(p.v)) && st < 1) st = 1; } if (o.lo == null) lo = Math.floor(lo / st + 1e-9) * st; if (o.hi == null) hi = Math.ceil(hi / st - 1e-9) * st; if (hi === lo) hi += st;
      const w = 344, x0 = 26, x1 = w - 26, X = v => x0 + (v - lo) / (hi - lo) * (x1 - x0), J = (o.jumps || []).length, L = pts.slice().sort((a, b) => a.v - b.v), lev = []; L.forEach((p, i) => { const wd = String(p.t).length * 8.5 + 10; let k = 0; while (lev[k] != null && X(p.v) - wd / 2 < lev[k]) k++; p.k = k; lev[k] = X(p.v) + wd / 2; });
      const up = lev.length * 24 + 12 + (J ? 34 : 0), y = up + 6; let s = `<path d="M6 ${y}H${w - 6}M${w - 13} ${y - 5}l7 5-7 5${lo < 0 ? `M13 ${y - 5}l-7 5 7 5` : ''}" stroke="${C.ink}" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
      const N1 = Math.round((hi - lo) / st), sk = Math.ceil(N1 * String(+hi.toFixed(4)).length * 8.4 / (x1 - x0)) || 1; if (N1 <= 100) for (let i = 0; i <= N1; i++) { const v = +(lo + i * st).toFixed(6); s += `<path class="tk" d="M${f1(X(v))} ${y - 6}v12" stroke="${C.ink}" stroke-width="1.8"/>` + (i % sk || !o.tick && Math.abs(v * 1000 - Math.round(v * 1000)) > 1e-6 ? '' : tx(X(v), y + 23, o.tick ? o.tick(v, i) : n(v), 13, { f: '#5b6b86', b: 600 })); }
      (o.jumps || []).forEach(j => { const a = X(j[0]), b = X(j[1]), h = Math.min(32, 14 + Math.abs(b - a) * .3), d = b > a ? 1 : -1; s += `<path class="jump" d="M${f1(a)} ${y - 8}Q${f1((a + b) / 2)} ${f1(y - 8 - 2 * h)} ${f1(b)} ${y - 8}M${f1(b - d * 8)} ${y - 14}L${f1(b)} ${y - 7}L${f1(b + d)} ${y - 18}" fill="none" stroke="${C.b}" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>` + (j[2] && Math.abs(b - a) > 16 ? tx((a + b) / 2, y - 12 - h, j[2], 14, { f: C.b }) : ''); });
      L.forEach(p => { const yy = y - 14 - p.k * 24 - (J ? 34 : 0); s += (p.k || J ? `<path d="M${f1(X(p.v))} ${y}V${yy + 6}" stroke="${p.on ? C.r : C.soft}" stroke-width="1.4" stroke-dasharray="3 3"/>` : '') + `<circle class="pt" data-v="${p.v}" cx="${f1(X(p.v))}" cy="${y}" r="${p.on ? 7 : 5.5}" fill="${p.on ? C.r : p.c || C.a}"/>` + tx(Math.max(16, Math.min(w - 16, X(p.v))), yy, p.t, 16, { f: p.on ? C.r : p.c || C.a, c: 'pl' }); }); return svg(w, y + 30, s, 'line2'); };
    // bars whose lengths are the amounts
    G.cmp = list => { const mx = Math.max(...list.map(r => r.v)) || 1; let b = ''; list.forEach((r, i) => { const y = i * 48; b += tx(rtl ? 338 : 2, y + 16, r.t, 16, { a: rtl ? 'end' : 'start', f: r.on ? C.r : C.ink }) + (r.v > 0 ? `<rect class="cb" data-v="${r.v}" x="${f1(rtl ? 338 - 336 * r.v / mx : 2)}" y="${y + 21}" width="${f1(Math.max(1.5, 336 * r.v / mx))}" height="20" rx="4" fill="${r.on ? C.r : PAL[i % 5]}"/>` : ''); }); return svg(340, list.length * 48, b, 'cmpb'); };
    // the places of the digits. nums: strings; hi: the place (0 = ones, 1 = tens, -1 = tenths) in colour
    const PN = { 0: T('آحاد', 'ones'), 1: T('عشرات', 'tens'), 2: T('مئات', 'hundreds'), 3: T('آلاف', 'thousands'), 4: T('عشرات الآلاف', 'ten thousands'), 5: T('مئات الآلاف', 'hundred thousands'), 6: T('ملايين', 'millions'), 7: T('عشرات الملايين', 'ten millions'), 8: T('مئات الملايين', 'hundred millions'), 9: T('مليارات', 'billions'), 10: T('عشرات المليارات', 'ten billions'), '-1': T('أعشار', 'tenths'), '-2': T('أجزاء من مئة', 'hundredths'), '-3': T('أجزاء من ألف', 'thousandths'), '-4': T('أجزاء من ' + n(10000), 'ten thousandths') }; G.place = k => PN[k];
    G.pv = (nums, o) => { o = o || {}; const P = nums.map(s => String(s).split('.')), L = Math.max(...P.map(p => p[0].length)), R = Math.max(...P.map(p => (p[1] || '').length)); if (L > 11 || R > 5) return null; const cs = []; for (let k = L - 1; k >= -R; k--) cs.push(k); const hi = [].concat(o.hi == null ? [] : o.hi);
      const cell = (p, k) => k >= 0 ? k < p[0].length ? p[0][p[0].length - 1 - k] : '' : (p[1] || '')[-k - 1] || ''; const sep = k => k === 0 && R ? `<td class="pt">${ar ? n('0.5')[1] : '.'}</td>` : '';
      return `<table class="kdp-pv n${cs.length > 7 ? 9 : cs.length > 5 || R > 2 ? 7 : 5}" dir="ltr"><tr>${cs.map(k => `<th class="${hi.includes(k) ? 'on' : ''}">${PN[k]}</th>${k === 0 && R ? '<th class="pt"></th>' : ''}`).join('')}</tr>${P.map((p, i) => `<tr class="${o.row === i ? 'ok' : ''}">${cs.map(k => `<td data-k="${k}" class="${hi.includes(k) ? 'on' : ''}">${n(cell(p, k))}</td>${sep(k)}`).join('')}</tr>`).join('')}</table>`; };
    G.table = (rows, o) => `<table class="kdp-t" dir="${rtl ? 'rtl' : 'ltr'}">${rows.map(r => `<tr>${r.map((c, i) => c && c.h ? `<td class="${c.on ? 'on' : ''}">${c.h}</td>` : `<${i ? 'td' : 'th'} class="${c && c.on ? 'on' : ''}"><bdi>${esc(c && c.t != null ? c.t : c)}</bdi></${i ? 'td' : 'th'}>`).join('')}</tr>`).join('')}</table>`;
    // a hundred square with k coloured hundredths
    G.hund = k => { let b = ''; for (let i = 0; i < 100; i++) b += `<rect class="${i < k ? 'f' : ''}" x="${Math.floor(i / 10) * 15 + 1}" y="${(i % 10) * 15 + 1}" width="14" height="14" fill="${i < k ? C.b : '#fff'}" stroke="#9fb0c9" stroke-width=".8"/>`; return svg(152, 152, b, 'hund'); };
    G.hunds = k => { const o = []; let r = k; while (r > 0 && o.length < 4) { o.push(G.hund(Math.min(100, r))); r -= 100; } return `<div class="kd-two">${o.join('')}</div>`; };
    // n/d as circles (or strips when there are many parts)
    G.frac = (a, d, col) => { const w = Math.max(1, Math.ceil(a / d)); if (w > 6) return ''; const p = []; for (let i = 0; i < w; i++) { const k = Math.min(d, a - i * d); p.push(d <= 12 && w <= 4 ? D.pie(k, d, { c: col || C.b }) : D.strip(k, d, { c: col || C.b })); } return d <= 12 && w <= 4 ? `<div class="kd-two kdp-pies">${p.join('')}</div>` : p.join(''); };
    // a polygon through real points, a text on each side, optional inner height, angles at the corners
    G.poly = (P, o) => { o = o || {}; const put = []; const xs = P.map(p => p[0]), ys = P.map(p => p[1]), W1 = Math.max(...xs) - Math.min(...xs), H1 = Math.max(...ys) - Math.min(...ys), s = Math.min(210 / W1, 140 / H1), ox = 56 + (210 - W1 * s) / 2, oy = 26, Q = P.map(p => [ox + (p[0] - Math.min(...xs)) * s, oy + (Math.max(...ys) - p[1]) * s]), H = H1 * s, cx = Q.reduce((t, p) => t + p[0], 0) / Q.length, cy = Q.reduce((t, p) => t + p[1], 0) / Q.length;
      let b = `<polygon points="${Q.map(p => f1(p[0]) + ',' + f1(p[1])).join(' ')}" fill="#dbe9ff" stroke="${C.a}" stroke-width="4" stroke-linejoin="round"/>`; const out = (x, y, d) => { const l = Math.hypot(x - cx, y - cy) || 1; return [x + (x - cx) / l * d, y + (y - cy) / l * d]; };
      (o.side || []).forEach((t, i) => { if (!t) return; const a = Q[i], z = Q[(i + 1) % Q.length], dx = z[0] - a[0], dy = z[1] - a[1], l = Math.hypot(dx, dy) || 1; let nx = dy / l, ny = -dx / l; const mx = (a[0] + z[0]) / 2, my = (a[1] + z[1]) / 2; if ((mx - cx) * nx + (my - cy) * ny < 0) { nx = -nx; ny = -ny; } b += tx(mx + nx * (14 + Math.abs(nx) * String(t).length * 3.4), my + ny * 16 + 5, t, 16, { f: o.on === i ? C.r : C.ink }); });
      (o.ang || []).forEach((t, i) => { if (t == null) return; const p = Q[i], a = Q[(i + Q.length - 1) % Q.length], z = Q[(i + 1) % Q.length], u = q => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; return [(q[0] - p[0]) / l, (q[1] - p[1]) / l]; }, A = u(a), Z = u(z), r = 20, m = [A[0] + Z[0], A[1] + Z[1]], ml = Math.hypot(m[0], m[1]) || 1; if (o.right && o.right.includes(i)) b += `<path d="M${f1(p[0] + A[0] * 15)} ${f1(p[1] + A[1] * 15)}L${f1(p[0] + (A[0] + Z[0]) * 15)} ${f1(p[1] + (A[1] + Z[1]) * 15)}L${f1(p[0] + Z[0] * 15)} ${f1(p[1] + Z[1] * 15)}" fill="none" stroke="${C.x}" stroke-width="2.4"/>`; else b += `<path d="M${f1(p[0] + A[0] * r)} ${f1(p[1] + A[1] * r)}Q${f1(p[0] + m[0] / ml * r * 1.25)} ${f1(p[1] + m[1] / ml * r * 1.25)} ${f1(p[0] + Z[0] * r)} ${f1(p[1] + Z[1] * r)}" fill="none" stroke="${C.x}" stroke-width="2.4"/>`; if (t) { const at = [40, 62, 27, 80].map(d => [p[0] + m[0] / ml * d, p[1] + m[1] / ml * d * .9 + 5]), g = at.find(z => !put.some(y => Math.abs(y[0] - z[0]) < 32 && Math.abs(y[1] - z[1]) < 14)) || at[0]; put.push(g); b += tx(g[0], g[1], t, 14, { f: o.askA === i ? C.r : C.x }); } });
      if (o.h) { const [ax, ay, bx, by, t] = o.h, z = p => [ox + (p[0] - Math.min(...xs)) * s, oy + (Math.max(...ys) - p[1]) * s], a = z([ax, ay]), c = z([bx, by]); b += `<path class="ht" d="M${f1(a[0])} ${f1(a[1])}L${f1(c[0])} ${f1(c[1])}" stroke="${C.x}" stroke-width="2.6" stroke-dasharray="6 4"/>` + tx(a[0] + 8, (a[1] + c[1]) / 2 + 5, t, 15, { a: 'start', f: C.x }); }
      return svg(322, oy + H + 28, b, 'poly'); };
    G.box = (l, w, h, u, o) => { o = o || {}; const m = o.m || Math.max(l, w, h), cl = v => Math.max(o.m ? .1 : .28, v / m) * 120, L = cl(l), W1 = cl(w) * .55, H = cl(h), x = 40, y = 14 + W1 * .7, dx = W1, dy = W1 * .7; const p = a => a.map(z => z.map(f1).join(',')).join(' '); const b = `<polygon points="${p([[x, y], [x + L, y], [x + L, y + H], [x, y + H]])}" fill="#dbe9ff" stroke="${C.a}" stroke-width="3"/><polygon class="top" points="${p([[x, y], [x + dx, y - dy], [x + L + dx, y - dy], [x + L, y]])}" fill="${o.open ? '#fff' : '#eef5ff'}" stroke="${C.a}" stroke-width="3"/><polygon points="${p([[x + L, y], [x + L + dx, y - dy], [x + L + dx, y + H - dy], [x + L, y + H]])}" fill="#bcd4fb" stroke="${C.a}" stroke-width="3"/>` + (o.txt === false ? '' : tx(x + L / 2, y + H + 20, n(l) + ' ' + u, 16, { f: C.a }) + tx(x + L + dx / 2 + 8, y + H - dy / 2 + 14, n(w) + ' ' + u, 16, { a: 'start', f: C.b }) + tx(x - 5, y + H / 2 + 5, n(h), 16, { a: 'end', f: C.x })); return svg(x + L + dx + 62, y + H + 28, b, 'box'); };
    G.solid = k => { const a = '#dbe9ff', c = '#bcd4fb', s = `stroke="${C.a}" stroke-width="3" stroke-linejoin="round"`, B = { sphere: `<circle cx="75" cy="72" r="58" fill="${a}" ${s}/><ellipse cx="75" cy="72" rx="58" ry="16" fill="none" stroke="${C.a}" stroke-width="1.6" stroke-dasharray="5 4"/><ellipse cx="56" cy="46" rx="14" ry="9" fill="#fff" opacity=".8"/>`, cylinder: `<path d="M27 34v78a48 15 0 0 0 96 0V34" fill="${a}" ${s}/><ellipse cx="75" cy="34" rx="48" ry="15" fill="${c}" ${s}/>`, cone: `<path d="M75 10L25 114a50 15 0 0 0 100 0z" fill="${a}" ${s}/><path d="M25 114a50 15 0 0 1 100 0" fill="none" stroke="${C.a}" stroke-width="1.6" stroke-dasharray="5 4"/>`, pyramid: `<polygon points="75,10 18,104 88,132" fill="${a}" ${s}/><polygon points="75,10 88,132 134,96" fill="${c}" ${s}/><path d="M18 104L64 80L134 96M64 80L75 10" fill="none" stroke="${C.a}" stroke-width="1.6" stroke-dasharray="5 4"/>`, tetra: `<polygon points="70,10 18,112 92,134" fill="${a}" ${s}/><polygon points="70,10 92,134 134,92" fill="${c}" ${s}/><path d="M18 112L134 92" stroke="${C.a}" stroke-width="1.6" stroke-dasharray="5 4"/>`, prism: `<polygon points="42,24 10,112 74,112" fill="${a}" ${s}/><polygon points="42,24 106,14 138,102 74,112" fill="${c}" ${s}/><path d="M10 112L74 102L138 102M74 102L106 14" fill="none" stroke="${C.a}" stroke-width="1.6" stroke-dasharray="5 4"/>` }; return k === 'cube' ? G.box(3, 3, 3, '', { txt: false }) : k === 'cuboid' ? G.box(6, 3, 3, '', { txt: false }) : B[k] ? svg(150, 144, B[k], 'solid') : null; };
    G.circle = (r, u, o) => { o = o || {}; return svg(180, 170, `<circle cx="90" cy="80" r="70" fill="#dbe9ff" stroke="${C.a}" stroke-width="4"/><circle cx="90" cy="80" r="4" fill="${C.ink}"/>` + (o.d ? `<path d="M20 80h140" stroke="${C.x}" stroke-width="3"/>` + tx(90, 70, o.d + ' ' + u, 16, { f: C.x }) + (o.r ? `<path d="M90 80h70" stroke="${C.r}" stroke-width="4"/>` + tx(126, 102, o.r + ' ' + u, 16, { f: C.r }) : '') : `<path d="M90 80h70" stroke="${C.x}" stroke-width="3"/>` + tx(125, 72, r + ' ' + u, 16, { f: C.x })), 'circle'); };
    // rays from one point, angles in degrees one after the other
    G.angle = (list, o) => { o = o || {}; const cx = o.cx || (list.reduce((t, a) => t + a.v, 0) > 100 ? 130 : 60), cy = 128, r = 108; let a0 = 0, b = ''; const P = (a, l) => [cx + l * Math.cos(a * Math.PI / 180), cy - l * Math.sin(a * Math.PI / 180)]; list.forEach((x, i) => { const a1 = a0 + x.v, R = 34 + i * 10, p = P(a0, R), q1 = P(a1, R), m = P((a0 + a1) / 2, R + 24), c = PAL[i % 5]; b += x.v === 90 ? `<path d="M${P(a0, 20).map(f1).join(' ')}L${[P(a0, 20)[0] + P(a1, 20)[0] - cx, P(a0, 20)[1] + P(a1, 20)[1] - cy].map(f1).join(' ')}L${P(a1, 20).map(f1).join(' ')}" fill="none" stroke="${c}" stroke-width="3"/>` : `<path class="arc" data-v="${x.v}" d="M${p.map(f1).join(' ')}A${R} ${R} 0 ${x.v > 180 ? 1 : 0} 0 ${q1.map(f1).join(' ')}" fill="none" stroke="${c}" stroke-width="4"/>`; b += tx(m[0], m[1] + 5, x.t, 15, { f: x.on ? C.r : c }); a0 = a1; }); a0 = 0; [0].concat(list.map(x => a0 += x.v)).forEach(a => { const p = P(a, r); b += `<path d="M${cx} ${cy}L${p.map(f1).join(' ')}" stroke="${C.ink}" stroke-width="3.4" stroke-linecap="round"/>`; }); b += `<circle cx="${cx}" cy="${cy}" r="4.500" fill="${C.ink}"/>`; const big = a0 > 180; return svg(260, big ? 250 : 142, b, 'angle'); };
    // the plane: pts [{ x, y, t, on }], join: polygon or path
    G.plane = (pts, o) => { o = o || {}; const X0 = pts.map(p => p.x).concat(0), Y0 = pts.map(p => p.y).concat(0); let a = Math.min(...X0), b = Math.max(...X0), c = Math.min(...Y0), d = Math.max(...Y0); a = a < 0 ? a - 1 : 0; b = Math.max(b + 1, a + 6); c = c < 0 ? c - 1 : 0; d = Math.max(d + 1, c + 6); if (b - a > 32 || d - c > 32) return null; const s = Math.min(292 / (b - a), 270 / (d - c), 34), X = v => 26 + (v - a) * s, Y = v => 12 + (d - v) * s, w = 26 + (b - a) * s + 14, h = 12 + (d - c) * s + 24; let g = ''; const sk = s < 11 ? 5 : s < 17 ? 2 : 1;
      for (let i = a; i <= b; i++) g += `<path d="M${f1(X(i))} ${f1(Y(d))}V${f1(Y(c))}" stroke="#dfe6f2"/>` + (i && i % sk === 0 ? tx(X(i), Y(0) + 14, n(i), 11, { f: '#5b6b86', b: 600 }) : ''); for (let j = c; j <= d; j++) g += `<path d="M${f1(X(a))} ${f1(Y(j))}H${f1(X(b))}" stroke="#dfe6f2"/>` + (j && j % sk === 0 ? tx(X(0) - 6, Y(j) + 4, n(j), 11, { a: 'end', f: '#5b6b86', b: 600 }) : '');
      g += `<path d="M${f1(X(a))} ${f1(Y(0))}H${f1(X(b) + 6)}M${f1(X(0))} ${f1(Y(c))}V${f1(Y(d) - 6)}" stroke="${C.ink}" stroke-width="2.4"/>` + tx(X(0) - 6, Y(0) + 14, n(0), 11, { a: 'end' }) + tx(X(b) + 6, Y(0) - 7, o.nx || 'x', 14) + tx(X(0) + 11, Y(d) + 2, o.ny || 'y', 14); if (o.join) g += `<path d="${o.join.map((p, i) => (i ? 'L' : 'M') + f1(X(p[0])) + ' ' + f1(Y(p[1]))).join('')}${o.shut ? 'Z' : ''}" fill="${o.shut ? '#2f7df633' : 'none'}" stroke="${C.a}" stroke-width="3" stroke-linejoin="round"/>`;
      if (o.mirror) g += o.mirror === 'y' ? `<path d="M${f1(X(0))} ${f1(Y(c))}V${f1(Y(d))}" stroke="${C.x}" stroke-width="4" stroke-dasharray="7 5"/>` : `<path d="M${f1(X(a))} ${f1(Y(0))}H${f1(X(b))}" stroke="${C.x}" stroke-width="4" stroke-dasharray="7 5"/>`;
      pts.forEach(p => { const nb = pts.find(q => q !== p && q.y === p.y && Math.abs(X(q.x) - X(p.x)) < 58), L = Math.max(24, Math.min(w - 24, X(p.x) + (nb ? (nb.x > p.x ? -28 : 28) : 0))); g += `<circle class="cp" data-x="${p.x}" data-y="${p.y}" cx="${f1(X(p.x))}" cy="${f1(Y(p.y))}" r="6" fill="${p.on ? C.r : C.b}"/>` + (p.t === '' ? '' : tx(L, Y(p.y) - 10 < 10 ? Y(p.y) + 20 : Y(p.y) - 10, p.t || '(' + n(p.x) + ' , ' + n(p.y) + ')', 13, { f: p.on ? C.r : C.ink }).replace('<text ', '<text paint-order="stroke" stroke="#fffaf0" stroke-width="4" stroke-linejoin="round" ')); }); return svg(w, h, g, 'plane'); };
    // one more mark for every value: [{ t, n }]
    G.dots = rows => { const mx = Math.max(...rows.map(r => r.n), 1), w = Math.min(60, 320 / rows.length), s = Math.min(20, 150 / mx); let b = `<path d="M4 ${mx * s + 10}H${rows.length * w + 6}" stroke="${C.ink}" stroke-width="2.6"/>`; rows.forEach((r, i) => { const x = 5 + (rtl && ar && !rows.every(q => /^[\d٠-٩.,٫/\s]+$/.test(q.t)) ? rows.length - 1 - i : i) * w + w / 2; for (let j = 0; j < r.n; j++) b += `<circle class="dt" data-c="${i}" cx="${f1(x)}" cy="${f1(mx * s + 4 - (j + .5) * s)}" r="${f1(s * .4)}" fill="${r.on ? C.r : C.a}"/>`; b += tx(x, mx * s + 28, r.t, 14, { f: r.on ? C.r : C.ink }); }); return svg(rows.length * w + 10, mx * s + 36, b, 'dots'); };
    G.bag = list => { const tot = list.reduce((t, x) => t + x.n, 0); if (tot > 40) return null; const per = Math.ceil(Math.sqrt(tot * 1.6)), s = Math.min(34, 190 / per), rows = Math.ceil(tot / per), seq = [], left = list.map(x => x.n); while (seq.length < tot) list.forEach((x, i) => { if (left[i]) { left[i]--; seq.push(i); } }); let b = `<path d="M34 20q-28 50-28 ${rows * s + 30}q0 18 18 18h${per * s + 4}q18 0 18-18q0-${rows * s - 20}-28-${rows * s + 30}z" fill="#f3e3c3" stroke="#a8803c" stroke-width="3"/>`; b = `<rect x="6" y="8" width="${per * s + 28}" height="${rows * s + 24}" rx="22" fill="#f3e3c3" stroke="#a8803c" stroke-width="3"/>`; seq.forEach((k, i) => { b += `<circle class="bl" data-c="${k}" cx="${f1(20 + (i % per + .5) * s)}" cy="${f1(20 + (Math.floor(i / per) + .5) * s)}" r="${f1(s * .41)}" fill="${list[k].c}" stroke="${list[k].on ? C.ink : '#0005'}" stroke-width="${list[k].on ? 3 : 1}"/>`; }); return svg(per * s + 40, rows * s + 40, b, 'bag'); };
    G.tally = k => { let b = '', x = 8; for (let i = 0; i < k; i++) { const p = i % 5; if (p < 4) { b += `<path class="ty" d="M${x} 8v44" stroke="${C.a}" stroke-width="4.500" stroke-linecap="round"/>`; x += 11; } else { b += `<path class="ty" d="M${x - 50} 46L${x - 4} 14" stroke="${C.x}" stroke-width="4.500" stroke-linecap="round"/>`; x += 16; } } return svg(x + 4, 60, b, 'tally'); };
    // the hundred chart, only the rows needed
    G.chart = (a, b, on, path) => { const r0 = Math.floor((a - 1) / 10), r1 = Math.floor((b - 1) / 10); let h = ''; for (let r = r0; r <= r1; r++) { h += '<tr>'; for (let k = 1; k <= 10; k++) { const v = r * 10 + k; h += `<td class="${on.includes(v) ? 'on' : (path || []).includes(v) ? 'pa' : ''}">${n(v)}</td>`; } h += '</tr>'; } return `<table class="kdp-h" dir="ltr">${h}</table>`; };
    // a × b as a coloured part of unit squares cut into b.d columns and d.d rows
    G.farea = (a, b) => { const uw = Math.max(1, Math.ceil(V(a))), uh = Math.max(1, Math.ceil(V(b))), cols = uw * a.d, rows = uh * b.d; if (cols > 60 || rows > 60 || uw > 8 || uh > 8) return null; const S = Math.min(240 / uw, 200 / uh, 170), cw = S / a.d, rh = S / b.d; let g = `<rect class="pr" x="2" y="2" width="${f1(a.n * cw)}" height="${f1(b.n * rh)}" fill="${C.b}"/>`; for (let i = 0; i <= cols; i++) g += `<path d="M${f1(2 + i * cw)} 2v${f1(uh * S)}" stroke="${i % a.d ? '#7f97bd' : C.ink}" stroke-width="${i % a.d ? .9 : 2.6}"/>`; for (let j = 0; j <= rows; j++) g += `<path d="M2 ${f1(2 + j * rh)}h${f1(uw * S)}" stroke="${j % b.d ? '#7f97bd' : C.ink}" stroke-width="${j % b.d ? .9 : 2.6}"/>`; return svg(uw * S + 4, uh * S + 4, g, 'farea'); };
    // how many times does b fit into a: a cut in pieces of size b
    G.fit = (a, b) => { const q1 = div(a, b), k = Math.floor(V(q1)); if (k > 48) return null; const w = 336, X = v => 4 + w * v / Math.max(V(a), V(b)); let g = ''; for (let i = 0; i < k; i++) g += `<rect class="ft" x="${f1(X(i * V(b)))}" y="4" width="${f1(X((i + 1) * V(b)) - X(i * V(b)))}" height="40" fill="${i % 2 ? '#ffd9ae' : C.b}" stroke="#fff"/>` + (k <= 20 ? tx(X((i + .5) * V(b)), 30, n(i + 1), k > 14 ? 10 : 14, { f: i % 2 ? C.ink : '#fff' }) : ''); const r = V(a) - k * V(b); if (r > 1e-9) g += `<rect class="rm" x="${f1(X(k * V(b)))}" y="4" width="${f1(X(V(a)) - X(k * V(b)))}" height="40" fill="#dbe3ee" stroke="#fff"/>`; g += `<rect x="4" y="4" width="${f1(X(V(a)) - 4)}" height="40" fill="none" stroke="${C.ink}" stroke-width="2.4"/>`; const u = Math.floor(V(a)); if (u <= 16) for (let i = 0; i <= u; i++) g += `<path d="M${f1(X(i))} 44v9" stroke="${C.ink}" stroke-width="2"/>` + tx(X(i), 68, n(i), 12, { b: 600 }); return svg(w + 8, 74, g, 'fit'); };
    // factors in a rainbow: each pair gives the number
    G.rain = k => { const f = []; for (let i = 1; i <= k; i++) if (k % i === 0) f.push(i); if (f.length > 16) return null; const st = Math.min(44, 316 / f.length), w = f.length * st + 16, X = i => 8 + (i + .5) * st, H = Math.min(80, w / 3); let b = ''; for (let i = 0; i < Math.floor(f.length / 2); i++) { const a = X(i), c = X(f.length - 1 - i), h = H * (c - a) / (w); b += `<path class="ar" d="M${f1(a)} ${H + 8}Q${f1((a + c) / 2)} ${f1(H + 8 - 2 * h - 14)} ${f1(c)} ${H + 8}" fill="none" stroke="${PAL[i % 5]}" stroke-width="3"/>`; } f.forEach((v, i) => { b += tx(X(i), H + 28, n(v), f.length > 9 ? 12 : 16); }); return svg(w, H + 38, b, 'rain'); };
    G.tree = k => { const p = []; let m = k; for (let q = 2; q <= m; q++) while (m % q === 0) { p.push(q); m /= q; } if (p.length < 2 || p.length > 9) return null; let b = '', x = 90, y = 20, r = k; b += tx(x, y + 6, n(k), 19); for (let i = 0; i < p.length - 1; i++) { r /= p[i]; const last = i === p.length - 2, xl = x - 34, xr = x + 34, yy = y + 46; b += `<path d="M${x - 5} ${y + 12}L${xl + 4} ${yy - 14}M${x + 5} ${y + 12}L${xr - 4} ${yy - 14}" stroke="${C.ink}" stroke-width="2.2"/><circle class="pf" cx="${xl}" cy="${yy}" r="15" fill="#e3f6ea" stroke="${C.r}" stroke-width="2"/>` + tx(xl, yy + 6, n(p[i]), 16, { f: C.r }) + (last ? `<circle class="pf" cx="${xr}" cy="${yy}" r="15" fill="#e3f6ea" stroke="${C.r}" stroke-width="2"/>` : '') + tx(xr, yy + 6, n(r), 16, { f: last ? C.r : C.ink }); x = xr; y = yy; } return { pic: svg(x + 24, y + 24, b, 'tree'), p }; };
    // algebra: x bars and ones. t = { x: count, 1: count }
    G.tiles = (cx, c1, lx, col) => { if (cx < 0 || c1 < 0 || cx > 14 || c1 > 40) return null; let b = '', X = 2, i = 0; for (; i < cx; i++) { b += `<rect class="tx" x="${X}" y="2" width="22" height="70" rx="4" fill="${col || C.a}"/>` + tx(X + 11, 43, lx, 16, { f: '#fff' }); X += 26; if (i === 11 && 0) break; } const x1 = X + (cx ? 8 : 0); for (let j = 0; j < c1; j++) b += `<rect class="t1" x="${x1 + Math.floor(j / 4) * 18}" y="${2 + (j % 4) * 18}" width="16" height="16" rx="3" fill="${C.b}"/>`; return svg(Math.max(30, x1 + Math.ceil(c1 / 4) * 18 + 4), 76, b, 'tiles'); };
    G.cards = (list, o) => G.row(list.map(x => ({ t: x.e, h: x.h, b: x.w, on: x.on, w: 1, z: x.z })), Object.assign({ big: 1 }, o));
    G.box2 = (html, t, c) => `<div class="kd-box" style="--c:${c || C.a}">${html}${t ? `<b${/^[\d\s\/.,+×÷−=<>-]+$/.test(t) ? ' dir="ltr"' : ''}>${esc(t)}</b>` : ''}</div>`;
    return G;
  }
  window.MWKidPics = { _: { orig: (c, w) => { const i = uni(c.U).indexOf(w), z = i < 0 ? w : String(c.U).slice(i, i + w.length); return uni(z) === w ? z : w; }, F, V, add, sub, mul, div, same, int, num, ev, flat, gcd, lcm, uni, wordNum, ordOf, thingOf, dayOf, colOf, colE, shapeE, TH, byE, CATS, DAYS, DAYSHOW, COLORS, SHN, SOL, NUM, tools, C, PAL, K } };
})();
