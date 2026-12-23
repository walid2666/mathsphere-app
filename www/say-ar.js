// Spoken Arabic for maths: MWSay.ar(text) turns a lesson line («س² − 4أ ج = 0 ، 1/2 ، 45°») into plain Arabic words,
// so any voice (the phone's or a recorded one) reads symbols, numbers and letters the way a teacher says them.
// Formal Arabic. Numbers that stand directly before a noun («3 أكواب») stay as digits: the voice picks the agreement.
(function () {
  const AR = '\\u0621-\\u064A\\u064B-\\u0652\\u0670';
  const LET = { 'أ': 'ألف', 'ا': 'ألف', 'ب': 'باء', 'ت': 'تاء', 'ث': 'ثاء', 'ج': 'جيم', 'ح': 'حاء', 'خ': 'خاء', 'د': 'دال', 'ذ': 'ذال', 'ر': 'راء', 'ز': 'زاي', 'س': 'سين', 'ش': 'شين', 'ص': 'صاد', 'ض': 'ضاد', 'ط': 'طاء', 'ظ': 'ظاء', 'ع': 'عين', 'غ': 'غين', 'ف': 'فاء', 'ق': 'قاف', 'ك': 'كاف', 'ل': 'لام', 'م': 'ميم', 'ن': 'نون', 'ه': 'هاء', 'ى': 'ياء', 'ي': 'ياء' };
  const LAT = { a: 'إيه', b: 'بي', c: 'سي', d: 'دي', e: 'إي', f: 'إف', g: 'جي', h: 'إتش', i: 'آي', j: 'جاي', k: 'كيه', l: 'إل', m: 'إم', n: 'نون', o: 'أو', p: 'بي', q: 'كيو', r: 'آر', s: 'إس', t: 'تي', u: 'يو', v: 'في', w: 'دبليو', x: 'إكس', y: 'واي', z: 'زد' };
  const GRK = { 'θ': 'ثيتا', 'π': 'باي', 'α': 'ألفا', 'β': 'بيتا', 'γ': 'جاما', 'σ': 'سيجما', 'φ': 'فاي', 'λ': 'لامدا', 'μ': 'ميو', 'ω': 'أوميجا', 'Δ': 'دلتا', 'ℝ': 'آر', 'ℤ': 'زد', 'ℚ': 'كيو', 'ℕ': 'نون' };
  const FN = { arcsin: 'معكوس ساين', arccos: 'معكوس كوساين', arctan: 'معكوس تان', lim: 'نهاية', 'd/dx': 'مشتقة', sin: 'ساين', cos: 'كوساين', tan: 'تان', cot: 'كوتان', sec: 'سك', csc: 'كوسك', log: 'لوغاريتم', ln: 'اللوغاريتم الطبيعي', 'جا': 'جا', 'جتا': 'جتا', 'ظا': 'ظا', 'ظتا': 'ظتا', 'قا': 'قا', 'قتا': 'قتا', 'لو': 'لو', 'نق': 'نق' };
  const SUP = { '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4', '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9', '⁺': '+', '⁻': '−', '⁽': '(', '⁾': ')', 'ⁿ': 'n', 'ʳ': 'r', 'ˣ': 'x', 'ʸ': 'y', 'ᵐ': 'm', 'ᵏ': 'k' };
  const VF = { '½': '1/2', '⅓': '1/3', '¼': '1/4', '¾': '3/4', '⅔': '2/3', '⅕': '1/5', '⅖': '2/5', '⅛': '1/8' };
  // singular, dual, plural (3-10), accusative (11-99), feminine?, squared forms follow the same order
  const UNIT = {
    'سم': ['سنتيمتر', 'سنتيمترين', 'سنتيمترات', 'سنتيمترًا'], 'م': ['متر', 'مترين', 'أمتار', 'مترًا'], 'كم': ['كيلومتر', 'كيلومترين', 'كيلومترات', 'كيلومترًا'], 'مم': ['مليمتر', 'مليمترين', 'مليمترات', 'مليمترًا'],
    'كجم': ['كيلوجرام', 'كيلوجرامين', 'كيلوجرامات', 'كيلوجرامًا'], 'جم': ['جرام', 'جرامين', 'جرامات', 'جرامًا'],
    '°': ['درجة', 'درجتين', 'درجات', 'درجة', 1], '′': ['دقيقة', 'دقيقتين', 'دقائق', 'دقيقة', 1], '″': ['ثانية', 'ثانيتين', 'ثوانٍ', 'ثانية', 1]
  };
  UNIT.cm = UNIT['سم']; UNIT.km = UNIT['كم']; UNIT.mm = UNIT['مم']; UNIT.kg = UNIT['كجم'];
  const ONES = ['صفر', 'واحد', 'اثنين', 'ثلاثة', 'أربعة', 'خمسة', 'ستة', 'سبعة', 'ثمانية', 'تسعة', 'عشرة'];
  const ONEF = ['صفر', 'واحدة', 'اثنتين', 'ثلاث', 'أربع', 'خمس', 'ست', 'سبع', 'ثماني', 'تسع', 'عشر'];
  const TENS = ['', '', 'عشرين', 'ثلاثين', 'أربعين', 'خمسين', 'ستين', 'سبعين', 'ثمانين', 'تسعين'];
  const HUND = ['', 'مئة', 'مئتين', 'ثلاثمئة', 'أربعمئة', 'خمسمئة', 'ستمئة', 'سبعمئة', 'ثمانمئة', 'تسعمئة'];
  function sub(n, f) { // 1..999, oblique case («عشرين») as numbers are read in sums
    const o = f ? ONEF : ONES, p = []; const h = Math.floor(n / 100), r = n % 100; if (h) p.push(HUND[h]);
    if (r && r <= 10) p.push(o[r]);
    else if (r > 10 && r < 20) p.push(r === 11 ? (f ? 'إحدى عشرة' : 'أحد عشر') : r === 12 ? (f ? 'اثنتي عشرة' : 'اثني عشر') : (r === 18 && f ? 'ثماني' : o[r - 10]) + (f ? ' عشرة' : ' عشر'));
    else if (r >= 20) { if (r % 10) p.push(o[r % 10] === 'واحدة' ? 'إحدى' : o[r % 10]); p.push(TENS[Math.floor(r / 10)]); }
    return p.join(' و');
  }
  function int(s, f) {
    s = String(s).replace(/^0+(?=\d)/, ''); if (s.length > 12) return s.split('').map(c => ONES[+c]).join(' ');
    let n = +s; if (!n) return 'صفر'; const p = [];
    [[1e9, 'مليار', 'مليارين', 'مليارات'], [1e6, 'مليون', 'مليونين', 'ملايين'], [1e3, 'ألف', 'ألفين', 'آلاف']].forEach(([v, a, b, c]) => {
      const q = Math.floor(n / v); n %= v; if (!q) return;
      const t = q % 100; p.push(q === 1 ? a : q === 2 ? b : sub(q) + ' ' + (t >= 3 && t <= 10 ? c : a));
    });
    if (n) p.push(sub(n, f)); return p.join(' و');
  }
  const nom = w => w.replace(/اثنتين/g, 'اثنتان').replace(/اثنتي عشرة/g, 'اثنتا عشرة').replace(/اثني عشر/g, 'اثنا عشر').replace(/اثنين/g, 'اثنان').replace(/(عشر|ثلاث|أربع|خمس|ست|سبع|ثمان|تسع)ين(?=$|\s)/g, '$1ون').replace(/(مئت|ألف|مليون|مليار|ثلث|متر|جرام|درجت|دقيقت|ثانيت|مربع|مكعب)ين(?=$|\s)/g, '$1ان');
  function num(s, f) {
    s = String(s).replace(/,/g, ''); const [a, b] = s.split('.');
    if (b == null) return int(a, f);
    return int(a) + ' فاصلة ' + b.split('').map(c => ONES[+c]).join(' ');
  }
  // number + unit, with the right agreement; sq = '' | '2' | '3'
  function withUnit(n, u, sq) {
    const U = UNIT[u], v = +String(n).replace(/,/g, ''), f = U[4], t = v % 100, adj = sq === '2' ? ['مربع', 'مربعين', 'مربعة', 'مربعًا'] : sq === '3' ? ['مكعب', 'مكعبين', 'مكعبة', 'مكعبًا'] : null;
    let k, w = num(n, f);
    if (!Number.isInteger(v)) k = 0; else if (v === 1) return U[0] + (adj ? ' ' + adj[0] : '') + (f ? ' واحدة' : ' واحد'); else if (v === 2) return U[1] + (adj ? ' ' + adj[1] : '');
    else k = t >= 3 && t <= 10 ? 2 : t >= 11 ? 3 : 0;
    return w + ' ' + U[k] + (adj ? ' ' + adj[k] : '');
  }
  const isWord = w => new RegExp('^[' + AR + ']{2,}$').test(w) && !FN[w];
  const TK = new RegExp([
    '\\d{1,3}(?:,\\d{3})+(?![\\d])|\\d+(?:\\.\\d+)?', // number
    '(?:arcsin|arccos|arctan|sin|cos|tan|cot|sec|csc|log|lim|ln|sqrt|cbrt)(?![a-z])', 'd/dx(?![a-z])', '[A-Za-z]{3,}',
    '(?:cm|km|mm|kg)(?![A-Za-z])',
    '[' + AR + 'ـ]+', '[A-Za-z]', '[⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻⁽⁾ⁿʳˣʸᵐᵏ]+', '\\s+', '[^]'].join('|'), 'g');

  function matrix(t) {
    const ord = ['الأول', 'الثاني', 'الثالث', 'الرابع'];
    const rows = b => b.match(/\[[^\[\]]*\]/g).map((r, i) => (i ? ' ؛ والصف ' : ' الصف ') + (ord[i] || '') + ': ' + r.slice(1, -1).split(/\s*[,،]\s*/).join(' ، ')).join('') + ' ؛ ';
    return t.replace(/\[(\s*\[[^\[\]]*\](?:\s*[,،]\s*\[[^\[\]]*\])*\s*)\]/g, (m, b) => ' المصفوفة:' + rows(b))
      .replace(/\|(\s*\[[^\[\]]*\](?:\s*[,،]\s*\[[^\[\]]*\])+\s*)\|/g, (m, b) => ' المحدد:' + rows(b));
  }
  // bracket at i in the token list → index of its partner
  function match(T, i, o, c) { let d = 0; for (let j = i; j < T.length; j++) { if (T[j] === o) d++; else if (T[j] === c && !--d) return j; } return -1; }
  const prose = s => (s.match(new RegExp('[' + AR + ']{2,}', 'g')) || []).some(isWord);
  const power = (e, ar) => e === '2' ? 'تربيع' : e === '3' ? 'تكعيب' : 'أس ' + line(e.replace(/^\((.*)\)$/, '$1'), true);

  function line(s, inner) {
    const T = (s.match(TK) || []), out = []; let prev = ''; // prev: 'n' number, 'v' letter or closed group, 'o' operator, 'w' word, 'p' pause, '' start
    const put = (w, k) => { if (w) out.push(w); prev = k; };
    // nominative at the start of a phrase, oblique after an operator or a preposition
    const kase = w => prev === 'o' || prev === 'n' || prev === 'v' || (prev === 'w' && /^(من|إلى|على|في|عن|بين|كل|عند|مع|يساوي|تساوي|لـ?|ب|ك)$/.test(out[out.length - 1])) ? w : nom(w);
    const nx = i => { while (i < T.length && /^\s+$/.test(T[i])) i++; return i; };
    const pow = i => { // exponent after position i: [words, next index]
      if (/^[⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻⁽⁾ⁿʳˣʸᵐᵏ]+$/.test(T[i] || '')) return [power([...T[i]].map(c => SUP[c]).join('')), i + 1];
      if (T[i] === '^') { let j = i + 1; if (T[j] === '(') { const e = match(T, j, '(', ')'); if (e > 0) return [power(T.slice(j + 1, e).join('')), e + 1]; } if (T[j] === '-' || T[j] === '−') return [power('−' + (T[j + 1] || '')), j + 2]; return [power(T[j] || ''), j + 1]; }
      return null;
    };
    for (let i = 0; i < T.length; i++) {
      const t = T[i], j = nx(i + 1), after = T[j] || ''; let m;
      if (/^\s+$/.test(t)) continue;
      if (/^\d/.test(t)) {
        if (prev === 'n' && /^\s/.test(T[i - 1] || '') && /^\d/.test(T[i - 2] || '')) put(T[i + 1] === '/' ? 'و' : '،', 'p'); // 6 5/6 = ستة وخمسة على ستة
        // plain fraction a/b
        if (T[i + 1] === '/' && /^\d+$/.test(T[i + 2] || '') && /^\d+$/.test(t) && T[i + 3] !== '^' && !SUP[(T[i + 3] || '')[0]]) {
          const F = { '1/2': 'نصف', '1/3': 'ثلث', '1/4': 'ربع', '2/3': 'ثلثين', '3/4': 'ثلاثة أرباع' }[t + '/' + T[i + 2]];
          put(F ? kase(F) : kase(num(t)) + ' على ' + num(T[i + 2]), 'n'); i += 2; continue;
        }
        const u = after === "'" ? '′' : after === '"' ? '″' : after, tail = T[nx(j + 1)] || '', gap = j > i + 1;
        const sq = SUP[tail] && j + 1 < T.length && T[j + 1] === tail ? SUP[tail] : '';
        const metre = u !== 'م' || (gap && (sq === '2' || sq === '3' || !tail || /^[.،؛:؟)!×÷/]$/.test(tail)));
        if (UNIT[u] && metre && !(prev === 'v' && !gap)) { put(kase(withUnit(t, u, sq === '2' || sq === '3' ? sq : '')), 'n'); i = sq === '2' || sq === '3' ? j + 1 : j; continue; }
        const word = gap && isWord(after) && !UNIT[after] && !/^و/.test(after) && !/^(في|من|هو|هي|أو|إلى|على|عن|عند|ثم|إذن|لأن|أي|حيث|فإن|فقط|لا|ليس|ليست|تقع|تساوي|يساوي|نجد|نحصل|كما|مع|بين|بعد|قبل|لكن)$/.test(after);
        if (word && !/^(ال|ف|بال|لل|كال|تقريب|كل|عدد|مضروب|ونصف|يمين|يسار|بدل|بدون|غير)/.test(after) && prev !== 'o') { put(t, 'n'); continue; }
        put(kase(num(t)), 'n'); const p = pow(i + 1); if (p) { put(p[0], 'v'); i = p[1] - 1; } continue;
      }
      if (/^(sqrt|cbrt)$/.test(t) || t === '√' || t === '∛') {
        const c = t === 'cbrt' || t === '∛'; let k = nx(i + 1), body;
        if (T[k] === '(') { const e = match(T, k, '(', ')'); if (e > 0) { body = line(T.slice(k + 1, e).join(''), true); const simple = e - k <= 2 || /^-?−?\d+$/.test(T.slice(k + 1, e).join('')); put((c ? 'الجذر التكعيبي لـ ' : 'جذر ') + body + (simple ? '' : ' ،'), 'v'); i = e; const p = pow(i + 1); if (p) { put('، الكل ' + p[0], 'v'); i = p[1] - 1; } continue; } }
        put(c ? 'الجذر التكعيبي لـ' : 'جذر', 'o'); continue;
      }
      if (/^[⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻⁽⁾ⁿʳˣʸᵐᵏ]+$/.test(t)) { if (T[i + 1] === '√') { put(t === 'ⁿ' ? 'الجذر النوني لـ' : 'الجذر الذي دليله ' + line([...t].map(c => SUP[c]).join(''), true) + ' لـ', 'o'); i++; continue; } const p = pow(i); put(p[0], 'v'); continue; }
      if (t === '^') { const p = pow(i); put(p[0], 'v'); i = p[1] - 1; continue; }
      if (t === 'ᵗ') { put('مدور', 'v'); continue; }
      if (t === '(') {
        const e = match(T, i, '(', ')'); if (e < 0) { put('،', 'p'); continue; }
        const raw = T.slice(i + 1, e).join(''); if (!raw.trim()) { i = e; continue; }
        const b = line(raw, true), p = pow(e + 1), single = nx(i + 1) + 1 >= e || /^\s*[−-]?\s*[\d.]+\s*$/.test(raw);
        const fn = /^[درعقfgPh]$/.test(T[i - 1] || '') || (/^[′']$/.test(T[i - 1] || '') && /^[fgh]$/.test(T[i - 2] || ''));
        if (prose(raw) && !/[=+×÷−√]/.test(raw)) put('، ' + b + ' ،', 'p');
        else if (/[،,]/.test(raw.replace(/\([^()]*\)/g, ''))) put((prev === 'v' && !fn ? '، ' : '') + b + ' ،', 'v');
        else if (p) { put((single ? '' : 'قوس ') + b + (single ? ' ' : ' ، الكل ') + p[0], 'v'); e < p[1] && (i = p[1] - 1); continue; }
        else if (single) put((prev === 'n' || (prev === 'v' && !fn) ? 'في ' : '') + b, 'v');
        else put((prev === 'n' || (prev === 'v' && !fn && !/^\s/.test(T[i - 1] || '')) ? 'في ' : '') + 'قوس ' + b + ' ،', 'v');
        i = e; continue;
      }
      if (t === '{') { const e = match(T, i, '{', '}'), raw = e > 0 ? T.slice(i + 1, e).join('') : ''; if (e > 0) { if (raw.trim()) { const M = /^\s*(\S+)\s*[:|]\s*([^]*)$/.exec(raw); put(M ? 'مجموعة كل ' + line(M[1], true) + ' حيث ' + line(M[2], true) + ' ،' : 'المجموعة ' + line(raw.replace(/\)\s*[,،]\s*\(/g, ') ثم ('), true) + ' ،', 'v'); } i = e; } continue; }
      if (t === '[' || t === ']') { // interval
        let e = i + 1; while (e < T.length && T[e] !== '[' && T[e] !== ']') e++;
        const P = T.slice(i + 1, e).join('').split(/[,،]/);
        if (e < T.length && P.length === 2) {
          const L = t === '[', R = T[e] === ']', a = line(P[0], true), b = line(P[1], true), had = /الفترة( \S+)?$/.test(out.slice(-2).join(' ')) || /الفترة$/.test(out[out.length - 1] || '');
          put((had ? '' : 'الفترة ' + (L && R ? 'المغلقة ' : !L && !R ? 'المفتوحة ' : '')) + 'من ' + a + ' إلى ' + b + (L !== R ? '، مغلقة عند ' + (L ? a : b) + ' ومفتوحة عند ' + (L ? b : a) + ' ،' : ''), 'v'); i = e;
        } continue;
      }
      if (t === '|' || t === '‖') { const e = T.indexOf(t, i + 1); if (e > 0) { put((t === '|' ? 'القيمة المطلقة لـ ' : 'معيار ') + line(T.slice(i + 1, e).join(''), true) + (e - i > 3 ? ' ،' : ''), 'v'); i = e; } continue; }
      if (t === 'Δ') { let k = nx(i + 1), L = 0; while (/^[A-Za-z]$/.test(T[k] || '') || (T[k] || '').replace(/ـ/g, '').length === 1 && LET[(T[k] || '')[0]]) { L++; k = nx(k + 1); } put(L >= 3 ? 'المثلث' : 'دلتا', L >= 3 ? 'w' : 'v'); continue; }
      if (GRK[t]) { put(GRK[t], 'v'); continue; }
      if (t === 'lim') { // lim x→2 f
        let k = nx(i + 1); const v = T[k]; k = nx(k + 1); if (T[k] === '→') { k = nx(k + 1); let a = T[k]; if (/^[−-]$/.test(a)) a += T[++k]; put('نهاية المقدار عندما يقترب ' + line(v, true) + ' من ' + line(a, true).replace(/^(\S+)ان$/, '$1ين') + ' :', 'o'); i = k; continue; }
      }
      if (/^(sin|cos|tan|cot|sec|csc)$/.test(t) && T[i + 1] === '⁻¹') { put('معكوس ' + FN[t], 'o'); i++; continue; }
      if (/^(log|لو)$/.test(t) && /^[₀-₉]$/.test(T[i + 1] || '')) { let k = i + 1, d = ''; while (/^[₀-₉]$/.test(T[k] || '')) d += T[k++].charCodeAt(0) - 0x2080; const e = T[nx(k)] === '(' ? match(T, nx(k), '(', ')') : nx(k); put('لوغاريتم ' + line(T.slice(k, e + 1).join(''), true) + ' للأساس ' + num(d), 'v'); i = e; continue; }
      if (FN[t]) { put(FN[t], t === 'نق' ? 'v' : 'o'); const p = pow(i + 1); if (p) { put(p[0], t === 'نق' ? 'v' : 'o'); i = p[1] - 1; } continue; }
      if (/^infinity$/i.test(t)) { put('ما لا نهاية', 'v'); continue; }
      if (/^log[a-z]$/.test(t)) { put('لوغاريتم للأساس ' + LAT[t[3]] + ' لـ', 'o'); continue; }
      if (/^[A-Za-z]{3,}$/.test(t)) { put(/^[A-Z]+$/.test(t) || t.length < 4 ? [...t].map(c => LAT[c.toLowerCase()]).join(' ') : t, 'v'); continue; }
      if (/^[A-Za-z]$/.test(t)) { put(LAT[t.toLowerCase()], 'v'); continue; }
      if ((m = new RegExp('^[' + AR + 'ـ]+$').test(t))) {
        const b = t.replace(/ـ/g, '');
        if (b === 'و') { put('و', prev === 'v' || prev === 'n' ? 'p' : 'w'); continue; }
        if (b.length === 1 && LET[b]) { if (t.length > 1 && /^[لبك]$/.test(b)) { put(b, 'w'); continue; } put(LET[b], 'v'); continue; }
        if (/^(سم|كم|مم|كجم|جم)$/.test(b) && (prev === 'v' || prev === 'n' || prev === 'o')) { const e = SUP[T[i + 1]]; put(UNIT[b][0] + (e === '2' ? ' مربع' : e === '3' ? ' مكعب' : ''), 'n'); if (e === '2' || e === '3') i++; continue; }
        put(b, 'w'); const p = pow(i + 1); if (p) { put(p[0], 'v'); i = p[1] - 1; } continue;
      }
      if (UNIT[t] && t.length === 1) { put(t === '°' ? 'درجة' : 'شرطة', 'v'); continue; }
      if (/^[₀-₉]$/.test(t)) { let d = '', k = i; while (/^[₀-₉]$/.test(T[k] || '')) d += T[k++].charCodeAt(0) - 0x2080; put(d.length === 2 && d[0] !== '1' ? [...d].map(c => ONES[+c]).join(' ') : num(d), 'v'); i = k - 1; continue; }
      switch (t) {
        case '−': case '-': case '–': put(prev === 'n' || prev === 'v' ? 'ناقص' : 'سالب', 'o'); break;
        case '+': put(prev === 'n' || prev === 'v' || prev === 'w' ? 'زائد' : 'موجب', 'o'); break;
        case '±': put(prev === 'n' || prev === 'v' ? 'زائد أو ناقص' : 'موجب أو سالب', 'o'); break;
        case '×': case '·': case '*': put('في', 'o'); break;
        case '÷': case '/': put('على', 'o'); break;
        case '=': put('يساوي', 'o'); break; case '≠': put('لا يساوي', 'o'); break; case '≈': put('يساوي تقريبًا', 'o'); break;
        case '<': put('أصغر من', 'o'); break; case '>': put('أكبر من', 'o'); break; case '≤': put('أصغر من أو يساوي', 'o'); break; case '≥': put('أكبر من أو يساوي', 'o'); break;
        case '∈': put('ينتمي إلى', 'o'); break; case '∉': put('لا ينتمي إلى', 'o'); break; case '⊂': put('مجموعة جزئية من', 'o'); break; case '⊆': put('مجموعة جزئية من', 'o'); break;
        case '∩': put('تقاطع', 'o'); break; case '∪': put('اتحاد', 'o'); break; case '∅': put('المجموعة الخالية', 'v'); break; case '∞': put('ما لا نهاية', 'v'); break;
        case '∥': put('يوازي', 'o'); break; case '⊥': put('عمودي على', 'o'); break; case '≡': put('يطابق', 'o'); break; case '~': case '∼': put('يشابه', 'o'); break;
        case '∠': put('الزاوية', 'w'); break; case '△': put('المثلث', 'w'); break; case 'Σ': put('مجموع', 'o'); break;
        case '∫': { const k = nx(i + 1), e = T[k] === '[' ? T.indexOf(']', k) : -1, q = e > 0 ? T.slice(k + 1, e).join('').split('→') : []; if (q.length === 2) { put('التكامل من ' + line(q[0], true) + ' إلى ' + line(q[1], true) + ' للمقدار', 'o'); i = e; } else put('تكامل', 'o'); break; } case '∂': put('دي', 'w'); break; case '∑': put('مجموع', 'o'); break; case '∝': put('يتناسب مع', 'o'); break; case '∣': put('حيث', 'o'); break; case '≅': put('يطابق', 'o'); break; case '⋅': put('في', 'o'); break; case '□': case '∎': case '✓': case '✔': break;
        case '%': put('في المئة', 'n'); break; case '∴': case '⟹': case '⟸': case '⇒': case '⇐': put('، إذن', 'p'); break; case '⟺': case '⇔': put('إذا وفقط إذا', 'p'); break; case '∵': put('بما أن', 'w'); break;
        case '→': put(prev === 'v' ? '، تصبح' : '،', 'p'); break; case '←': case '⟵': case '⟶': case ';': put('،', 'p'); break;
        case '…': put('،', 'p'); break; case "'": case '’': put('شرطة', 'v'); break;
        case '\u20D7': break; case '\u0304': put('بار', 'v'); break; case '\u0302': break;
        case ':': if (prev === 'n' && /^[\d√]/.test(after)) put('إلى', 'o'); else put(':', 'p'); break;
        case ',': put('،', 'p'); break;
        case '!': if (prev === 'n' && T[i - 1] !== ' ') { out.push('مضروب ' + out.pop()); break; } put(t, 'p'); break;
        case '.': case '،': case '؛': case '؟': case '?': put(t, 'p'); break;
        default: // bullets, quotes and marks are not read
      }
    }
    return out.join(' ');
  }
  const ORD = ['', 'أولًا', 'ثانيًا', 'ثالثًا', 'رابعًا', 'خامسًا', 'سادسًا', 'سابعًا', 'ثامنًا', 'تاسعًا', 'عاشرًا'];
  function ar(text) {
    // Saudi and Kuwait lessons print ٣٢١ digits and the decimal mark ٫ : read them like 321 and the point
    if (typeof text === 'string' && /[\u0660-\u0669]/.test(text)) text = text.replace(/[\u0660-\u0669]/g, function (d) { return String(d.charCodeAt(0) - 0x660); }).replace(/\u066b/g, '.').replace(/\u066a/g, '%');
    return String(text == null ? '' : text).split(/\n+/).map(l => {
      // marks drawn by arn.js: limits, sums, raised and lowered text, ءص/ءس
      if (/[{ء]/.test(l)) l = l.replace(/نهــا\{([^{}←]*)←([^{}]*)\}/g, ' نهاية المقدار عندما تقترب $1 من $2 ، ').replace(/Σ[\u200f]*\{([^{}]*)\}\{([^{}=]*)=([^{}]*)\}/g, ' المجموع من $2 = $3 إلى $1 للمقدار ').replace(/_\{([^{}]*)\}/g, ' $1 ').replace(/(^|[^\u0621-\u064A])ء([سصعنىف])(?![\u0621-\u064A])/g, '$1د $2');
      l = l.replace(/[\u200b-\u200f\u202a-\u202e\u2066-\u2069\ufeff]/g, '').replace(/\u00a0/g, ' ').replace(/[½⅓¼¾⅔⅕⅖⅛]/g, c => VF[c]);
      l = l.replace(/((?:[A-Za-z]{1,3}|[\u0621-\u064A]ـ?(?: [\u0621-\u064A]ـ?)?)[₀-₉]?)\u20D7/g, 'المتجه $1').replace(/المتجه (?=المتجه )/g, '').replace(/^\s*(\d{1,2})\)\s*/, (m, n) => (ORD[+n] || n) + '، ');
      l = l.replace(/ع\s?\.\s?م\s?\.\s?أ(?![\u0621-\u064A])\.?/g, 'العامل المشترك الأكبر').replace(/م\s?\.\s?م\s?\.\s?أ(?![\u0621-\u064A])\.?/g, 'المضاعف المشترك الأصغر').replace(/(^|\s)\|(?=\s)/g, '$1،');
      l = matrix(l.replace(/^\s*[•▪\-–]\s+/, ''));
      l = line(l).replace(/\sو (?=\S)/g, ' و').replace(/^و /, 'و').replace(/(^|\s)([لبك]) (?=\S)/g, '$1$2').replace(/لـ? (?=ال)/g, m => m);
      l = l.replace(/لـ /g, 'لـ').replace(/\s+([،؛:.؟!])/g, '$1').replace(/،+\s*:/g, ':').replace(/([،؛:])(?:\s*[،؛])+/g, '$1').replace(/، (?=ثم )/g, ' ').replace(/[،؛:]+\s*([.؟!])/g, '$1').replace(/^[،؛:\s]+|[،؛\s]+$/g, '').replace(/\s{2,}/g, ' ');
      return l && !/[.؟!:]$/.test(l) ? l + '.' : l;
    }).filter(Boolean).join('\n');
  }
  window.MWSay = { ar, num, int };
})();
