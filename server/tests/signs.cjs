// The WRITTEN form of the mathematics, as an eye sees it: the place of every sign on the screen and on the pages, not the value behind it.
//   node server/tests/signs.cjs [www]       intervals of every kind, sets and points · the bar over a name with a tail · a short relation is never cut · numbers of an axis under a point · the answer box says nothing twice
const W = process.argv[2] || require('path').join(__dirname, '../../www');
(async () => {
  const a = await require('./app.cjs').open(W, { grade: 10, cc: 'eg' });
  const r = await a.p.evaluate(() => {
    const out = {}, put = (k, n, bad) => (out[k] = { n, bad });
    const g = document.createElement('canvas').getContext('2d'); g.font = '600 36px sans-serif';
    const LAT = { ar: true, r: false, ind: false }, ARA = { ar: true, r: true, ind: true };
    // what the pen writes, line by line: [text, x]; the lines it draws as [x0, x1, y]
    const pen = (t, mx, w, k = 'm') => MWMx.lines(g, { k, mx, t }, w).map(l => { const T = [], f = g.fillText; g.fillText = (z, x, y) => { const m = g.getTransform(); T.push([z, m.a * x + m.e, m.a * x + m.e + g.measureText(z).width]); }; MWMx.draw(g, l, 0, 0, true); g.fillText = f; return T; });
    const flat = l => l.slice().sort((p, q) => p[1] - q[1]).map(q => q[0]).join('').replace(/\s/g, '').replace(/،/g, ',');
    const show = (t, w, latin) => { const e = document.createElement('div'); e.dir = 'rtl'; e.style.cssText = `position:absolute;top:0;left:0;width:${w}px;font-size:20px`; document.body.append(e); MWMx.show(e, t, { problem: latin ? 'أوجد مدى الدالة x' : 'أوجد طول أ ب', steps: [{ t: 'أوجد', m: latin ? 'x = 2' : 'س = ٢' }], photo: true }); return e; };
    const marks = e => { const L = [], w = document.createTreeWalker(e, 4); let k; while ((k = w.nextNode())) for (let i = 0; i < k.data.length; i++) { if (!k.data[i].trim()) continue; const q = document.createRange(); q.setStart(k, i); q.setEnd(k, i + 1); const b = q.getBoundingClientRect(); L.push([k.data[i], b.left, b.top, b.bottom]); } return L; };
    { // 1. intervals, points and sets inside Arabic sentences, with either comma
      const V = [['−3', '2'], ['−∞', '2'], ['2', '∞'], ['x', '5'], ['−∞', '∞'], ['0', '2π']], B = ['[]', '][', ']]', '[[', '()', '{}', '(]', '[)'], X = [s => s, s => 'الدالة تناقصية في ' + s, s => 'المدى = ' + s, s => 'x ∈ ' + s + ' أو x = 9', s => 'الحل ' + s + '، وهو المطلوب.', s => 'الفترتان ' + s + ' ، ' + s], C = [' ، ', '، ', ',', ', '];
      let n = 0; const S = [], P = [], K = [];
      for (const v of V) for (const b of B) for (const x of X) for (const c of C) {
        const t = x(b[0] + v[0] + c + v[1] + b[1]), want = b[0] + v[0] + ',' + v[1] + b[1]; n++;
        const e = show(t, 1200, true), m = marks(e), seen = m.sort((p, q) => p[1] - q[1]).map(q => q[0]).join('').replace(/،/g, ','), bare = (v[0] + ',' + v[1]).replace(/−/g, ''); e.remove();
        if (!seen.replace(/−/g, '').includes(bare)) S.push(t + ' => ' + seen);
        const p = pen(t, LAT, 1100).map(flat).join(''); if (!p.includes(want)) P.push(t + ' => ' + p);
        const y = MWMx.copy(t, LAT, 'm').replace(/[\u2066-\u2069\s]/g, ''); if (!y.includes(want)) K.push(t + ' => ' + y);
      }
      put('intervals, points, sets: the screen', n, S); put('the same on the pages', n, P); put('the same in the copied text', n, K);
    }
    { // 2. the bar over «ب جـ» covers the tail, wherever the sign was typed
      const bad = []; let n = 0; const find = l => l.flatMap(q => [q, ...['x', 'n', 'd'].flatMap(k => (Array.isArray(q[k]) ? find(q[k].flat()) : []))]);
      for (const c of ['ج', 'ه']) for (const s of ['\u0305', '\u0304', '\u20d7']) for (const t of [`ب ${c}${s}ـ`, `ب${s} ${c}${s}ـ`, `ب${s} ${c}ـ${s}`, `طول ب${s}\u00a0${c}${s}ـ = ٥`]) { n++; const l = pen(t, ARA, 1100).flat().map(q => q[0]); if (l.some(z => /^\s*ـ/.test(z)) || !l.some(z => z.includes(c + 'ـ'))) bad.push(t + ' => ' + l.join('|')); const e = show(t, 900); if ([...e.querySelectorAll('*')].some(q => !q.children.length && /^\s*ـ/.test(q.textContent)) || marks(e).some((q, i, A) => q[0] === 'ـ' && (!i || A[i - 1][0] !== c))) bad.push('screen: ' + t); e.remove(); }
      put('the bar covers the tail of جـ and هـ', n, bad);
    }
    { // the name before a result is set like the result: a bar or an arrow is a line over the letters, never a sign of the font (Walid's file of 2027-01-02: «طول س̅ ص̅:» came out as empty boxes)
      const bad = [], MARK = /[\u0300-\u036f\u20d0-\u20ff]/, has = (l, k) => (l || []).some(q => (q.l || []).some(x => x.k === k)); let n = 0;
      for (const [t, mx] of [['طول س̅ ص̅: س ص = ٤ سم', ARA], ['طول ب̅ جـ̅: ٤ سم', ARA], ['المتجه أ\u00a0ب\u20d7: (٢ ، ٣)', ARA], ['طول X̅Y̅: XY = 4', LAT], ['Length of X̅Y̅: XY = 4 cm', { ar: false, r: false, ind: false }]]) { n++; const b = { k: 'ans', raw: 1, mx, t }, L = MWMx.lines(g, b, 1100), T = [], f = g.fillText; g.fillText = z => T.push(z); L.forEach(l => MWMx.draw(g, l, 0, 0, true)); g.fillText = f; if (T.some(z => MARK.test(z))) bad.push('pages: ' + t + ' => ' + T.join('|')); const R = MWMx.read(b); if (!R.every(r => r.name ? has(r.N, 'o') : has(r.P, 'o'))) bad.push('Word: ' + t); }
      put('bars and arrows in the name of a result', n, bad);
    }
    { // 3. a short relation at the end of a sentence stands on one line, at every width
      const bad = []; let n = 0;
      for (const [x, y] of [['ل₁', 'ل₂'], ['س', 'ص']]) for (const R of ['⊥', '∥', '=', '≠', '≡']) for (let w = 420; w < 1100; w += 34) { n++; const t = `إذا كان المستقيم يصنع مع الاتجاه الموجب لمحور السينات زاوية حادة ، فبرهن أن ${x} ${R} ${y}`, L = pen(t, ARA, w), i = L.findIndex(l => l.some(q => q[0].includes(R))), l = L[i] || [], s = flat(l); if (!(s.includes(y[0]) && l.filter(q => q[0].trim()).findIndex(q => q[0].includes(R)) > 0) || i < 0) bad.push(w + ': ' + L.map(flat).join(' / '));
        if (w < 800) { const e = show(t, w * 0.55), m = marks(e), k = m.findIndex(q => q[0] === R), mid = q => (q[2] + q[3]) / 2, near = [m[k - 1], m[k + 1]]; if (k < 0 || near.some(q => !q || Math.abs(mid(q) - mid(m[k])) > 14)) bad.push('screen ' + w + ': ' + t.slice(-12)); e.remove(); } }
      put('a short relation is never cut', n, bad);
    }
    { // a point whose name has a tail is a point; only two letters are a vector
      const bad = [], at = (m, t) => MWMx.whole({ problem: 'أوجد ' + m, steps: [{ t, m }], photo: true }).steps.map(x => x.t + ' ' + x.m).join(); let n = 0;
      for (const p of ['هـ', 'جـ', 'د', 'و', 'أ', 'A']) { n++; const x = at(p + ' = (٢ ، ٣)', 'النقطة ' + p); if (x.includes('\u20d7') || /ه ـ/.test(x)) bad.push(x); }
      for (const p of ['د هـ', 'أ جـ', 'هـ و', 'أ ب', 'AB']) { n++; const x = at(p + ' = (٢ ، ٣)', 'نحسب ' + p); if ((x.match(/\u20d7/g) || []).length !== 2) bad.push(x); }
      put('a point with a tail is no vector', n, bad);
    }
    { // the style of intervals: one for each country, never a point or a function call turned into an interval
      const bad = []; let n = 0; for (const [s, o, t] of [['المجال = (−∞ ، 2) ∪ (2 ، ∞)', 'out', 'المجال = ]−∞ ، 2[ ∪ ]2 ، ∞['], ['تزايدية في (1 ، 3)', 'out', 'تزايدية في ]1 ، 3['], ['النقطة (1 ، 2)', 'out', 0], ['f(1, 2)', 'out', 0], ['المدى = [٠ ، ∞) والرأس (٠ ، ٣)', 'out', 'المدى = [٠ ، ∞[ والرأس (٠ ، ٣)'], [']−∞ ، 2[ ∪ [3 ، ∞[', 'round', '(−∞ ، 2) ∪ [3 ، ∞)'], ['[1 ، 2] ، [3 ، 4]', 'round', 0], ['](1)/(2) ، √3[', 'round', '((1)/(2) ، √3)'], ['{1 ، 2} ، (3 ، 4)', 'out', 0]]) { n++; const g = MWPlan.intervals(s, o); if (g !== (t || s)) bad.push(s + ' => ' + g); }
      for (const [c, l, w] of [['eg', 'ar', 'out'], ['qa', 'ar', 'out'], ['sa', 'ar', 'round'], ['kw', 'ar', 'round'], ['ae', 'ar', 'round'], ['eg', 'fr', 'out'], ['eg', 'en', 'round']]) { n++; if (MWNota.brackets(c, l) !== w) bad.push(c + ' ' + l); }
      n++; const x = MWPlan.final({ problem: 'حل المعادلة x² = 4', steps: [{ t: '', m: 'x = 2' }], answer: 'x = 2', items: [{ n: 'المطلوب', rows: [{ n: 'مجموعة حل المعادلة', v: 'x = 2 ، x = −2', s: '' }] }] }, 'ar', 'out').items[0].rows[0].v; if (x.replace(/\s/g, '') !== '{2،−2}' && x.replace(/\s/g, '') !== '{2,−2}') bad.push(x);
      put('style of intervals and sets', n, bad);
    }
    { // 4. the answer box: one heading for one request, and a value is not named by its own word
      const row = (n, v) => ({ n, v, s: '' }), I = [{ n: 'المطلوب الأول', rows: [row('نقطة رأس المنحنى', '(2, −3)')] }, { n: 'المطلوب الأول: نقطتا التقاطع مع محور السينات', rows: [row('النقطة الأولى', '(−1, 0)'), row('النقطة الثانية', '(5, 0)')] }, { n: 'المطلوب الثاني', rows: [row('مدى الدالة', '[−3 ، ∞[')] }, { n: 'المطلوب الثاني: اطراد الدالة', rows: [row('تناقص', 'الدالة تناقصية في ]−∞ ، 2['), row('تزايد', 'الدالة تزايدية في ]2 ، ∞[')] }];
      const f = MWPlan.final({ problem: 'الدالة f(x)\n1) ارسم.\n2) أوجد.', steps: [{ t: 'أ', m: 'x = 2' }], items: I }, 'ar'), o = (f && f.items) || f || [], t = JSON.stringify(o);
      put('the answer box says nothing twice', 1, (t.match(/المطلوب الأول/g) || []).length === 1 && (t.match(/المطلوب الثاني/g) || []).length === 1 && !/"تناقص"|"تزايد"|النقطة الأولى/.test(t) && ['(5, 0)', '(−1, 0)', 'تزايدية', 'تناقصية', '∞['].every(z => t.includes(z)) ? [] : [t]);
    }
    return out;
  });
  // 5. a graph with marked points on its axes: no number of an axis under a point, nor under the thin line from a point to its name
  {
    const S = [{ t: 'رأس المنحنى', m: '(2, −3)' }, { t: 'التقاطع مع المحورين', m: 'x = 5 أو x = −1' }], P = [['abs(x-2)-3', [[2, -3], [-1, 0], [5, 0], [0, -1]]], ['x^2-4', [[0, -4], [2, 0], [-2, 0]]], ['-x+3', [[0, 3], [3, 0]]], ['x^3-x+2', [[0, 2]]]];
    const bad = []; let n = 0;
    for (const [f, pts] of P) {
      a.srv = async q => q.task === 'solve' ? { end: { problems: q.data.items.map((it, i) => ({ i, problem: it.problem, ck: 'ok', steps: S, items: [{ n: 'المطلوب', rows: [{ n: 'المدى', v: 'R', s: '' }] }], all: 1, answer: 'x' })) } } : q.task === 'draw' ? { end: { draws: [{ step: 1, values: [], labels: [], rows: [], axis: [-6, 7, -5, 5], op: '', rule: '', example: false, kind: 'plane', say: 'منحنى f(x).', fns: [{ e: f, t: 'f', on: [] }], pts: pts.map(([x, y]) => ({ x, y, t: '' })), lines: [], circ: [], ang: [], case: 0, unit: '', total: 0 }], all: true } } : { error: 'failed', status: 502 };
      await a.solve([{ text: `لتكن الدالة f(x) = ${f.replace('abs(x-2)-3', '|x − 2| − 3').replace(/\^2/, '²').replace(/\^3/, '³').replace(/-/g, ' − ')}\n1) ارسم الشكل البياني للدالة f(x) موضحاً نقاط التقاطع مع المحورين.` }], 2500);
      const s = await a.p.evaluate(() => [...Solver.mainOut.querySelectorAll('svg')].filter(s => s.querySelectorAll('line').length > 9).map(s => { const T = [...s.querySelectorAll('text')].filter(t => t.getAttribute('font-size') === '10').map(t => [t.textContent, t.getBoundingClientRect()]), C = [...s.querySelectorAll('circle')].map(c => c.getBoundingClientRect()); const H = [...s.querySelectorAll('line')].filter(l => /7b8794/.test(l.getAttribute('stroke') + l.getAttribute('style'))).flatMap(l => { const m = l.getScreenCTM(), v = k => +l.getAttribute(k); return Array.from({ length: 21 }, (_, i) => { const x = v('x1') + (v('x2') - v('x1')) * i / 20, y = v('y1') + (v('y2') - v('y1')) * i / 20; return [m.a * x + m.e, m.d * y + m.f]; }); }); return { t: T.length, c: C.length, lead: H.length / 21, hit: T.filter(([, b]) => H.some(q => q[0] > b.left + 1 && q[0] < b.right - 1 && q[1] > b.top + 3 && q[1] < b.bottom - 3) || C.some(q => Math.min(b.right, q.right) - Math.max(b.left, q.left) > 1.5 && Math.min(b.bottom - 3, q.bottom) - Math.max(b.top + 3, q.top) > 1.5)).map(x => x[0]) }; })[0]);
      n++; if (!s || s.t < 8 || s.c < pts.length || s.hit.length) bad.push(f + ' ' + JSON.stringify(s || 'no graph'));
    }
    r['numbers of the axes beside marked points'] = { n, bad };
  }
  // 6. a sheet with several graph questions (Walid, 2027-01-01): every ordered graph is on the page AND in the files, with the service of the drawings off, whether or not the answer brings the data of a graph
  {
    const G = [['د(س) = س² + ٤ س + ٤', 'x^2+4*x+4', [[-2, 0], [0, 4]]], ['د(س) = ٣ − س²', '3-x^2', [[0, 3], [1, 2]]], ['د(س) = ١ − (س + ٢)²', '1-(x+2)^2', [[-2, 1], [-1, 0]]]], bad = []; let n = 0; const ar = v => String(v).replace('-', '−').replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]);
    for (const data of [1, 0]) {
      a.srv = async q => q.task === 'solve' ? { end: { problems: q.data.items.map((it, i) => { const g = G.find(z => it.problem.includes(z[0])); return { i, problem: it.problem, ck: 'ok', steps: [{ t: 'رأس المنحنى', m: `(${ar(g[2][0][0])} ، ${ar(g[2][0][1])})` }], items: [{ n: 'المدى', rows: [{ n: 'المدى', v: '[٠ ، ∞)', s: '' }] }, { n: 'النوع', rows: [{ n: 'النوع', v: 'نهاية صغرى', s: '' }] }], all: 1, answer: 'المدى = [٠ ، ∞)', ...(data ? { graph: { fns: [{ expr: g[1], label: 'y' }], points: g[2] } } : {}) }; }) } } : { error: 'failed', status: 502 };
      await a.p.evaluate(() => Object.keys(localStorage).filter(k => /kidask/.test(k)).forEach(k => localStorage.setItem(k, '{}')));
      await a.solve(G.map(([f], i) => ({ text: `ارسم الشكل البياني للدالة ${f}${data ? '' : ' ثم'} ومن الرسم استنتج المدى والاطراد والنوع` })), 4000);
      const s = await a.p.evaluate(async () => { let file = 0; const dp = MWKidStep.drawPicture; MWKidStep.drawPicture = function () { file++; return dp.apply(this, arguments); }; try { await Solver.openExport(); } catch {} MWKidStep.drawPicture = dp; return { file, page: [...Solver.mainOut.querySelectorAll('.sv-sub-body')].map(b => b.querySelectorAll('svg [data-view]').length), state: MWState.last.M.map(m => m.asks.filter(x => x.k === 'draw').map(x => x.s).join()), text: Solver.mainOut.innerText.replace(/\s+/g, ' ') }; });
      n += 3; if (s.page.join() !== '1,1,1' || s.state.join() !== 'done,done,done') bad.push((data ? 'with' : 'without') + ' data: ' + JSON.stringify([s.page, s.state]));
      n++; if (s.file < 3) bad.push('drawings in the file: ' + s.file);
      n++; { const c = /منحنى د\(س\) = ٣ − س.{0,200}?التقاطع مع المحورين: ([^.]*)/.exec(s.text); if (c && (c[1].match(/،\s*٠\s*\)/g) || []).length !== 2) bad.push('only a part of the crossings with the axes: ' + c[1]); }
      n += 2; if (!/ليست زوجية ولا فردية/.test(s.text) || !/زوجية/.test(s.text.replace(/ليست زوجية/g, '')) || /نهاية صغرى(?! ?المحلية)/.test(s.text)) bad.push('النوع: ' + s.text.slice(-500));
      if (/∞ ?\)/.test(s.text)) bad.push('intervals of Egypt: ' + (/.{20}∞ ?\)/.exec(s.text) || [''])[0]);
    }
    r['a sheet with three graphs'] = { n, bad };
  }
  // brackets that hold only a fraction (Walid, 2027-01-01, choices أ and د of his sheet): gone where the bar is enough, kept where they mean a product, a function or a base
  {
    const bad = []; let n = 0; const L = [['ل = (١/٤) π نق²', 0], ['م = (١/٢) × ٢نق × ع', 0], ['ل = −(١/٤)س²', 0], ['قيمة (١/٤) π نق²', 0], ['ل = ٣(١/٤)', 1], ['د(١/٢) = ٣', 1], ['ل = (١/٢)^٣', 1], ['ل = جا (١/٢)س', 1], ['ل = (١/٢ + ١)س', 1]];
    a.srv = async q => q.task === 'solve' ? { end: { problems: q.data.items.map((it, i) => ({ i, problem: it.problem, ck: 'ok', steps: L.map((l, k) => ({ t: 'الخطوة ' + k, m: l[0] })), items: [], answer: 'ل = ١' })) } } : { error: 'failed', status: 502 };
    await a.solve([{ label: '13', text: 'احسب مساحة الشكل المقابل ل بدلالة نق' }, { label: '14', text: 'احسب محيط الشكل المقابل ل بدلالة نق' }], 1500);
    const g = await a.p.evaluate(() => ({ b: [...Solver.mainOut.querySelector('.sv-sub-body').querySelectorAll('.sv-m')].map(x => !!x.querySelector('.mx-b')), t: Solver.mainOut.innerText.replace(/\s+/g, ' ') }));
    L.forEach(([t, w], k) => { n++; if (g.b[k + 1] !== !!w) bad.push(t + ' ' + g.b[k]); });
    n++; if (/السؤال ال/.test(g.t) || (g.t.match(/السؤال (?:13|١٣)/g) || []).length < 2) bad.push('one form of the number of a question: ' + g.t.slice(-200));
    r['brackets round a fraction, name of a question'] = { n, bad };
  }
  // the printed solution of the sheet belongs to another question (Walid's question 25): said above our solution, on the page and in the files; nothing is asked when the sheet prints none
  {
    const bad = []; let n = 0, asked = 0;
    a.srv = async q => q.task === 'solve' ? { end: { problems: q.data.items.map((it, i) => ({ i, problem: it.problem, ck: 'ok', steps: [{ t: 'الرأس', m: '(٠ ، ٣)' }], items: [], answer: 'رأسه (٠ ، ٣)' })) } } : q.task === 'sheet' ? (asked++, { items: [{ i: 0, bad: [{ n: 'المدى', was: '[٣ ، ∞[', now: ']−∞ ، ٣]' }] }] }) : { error: 'failed', status: 502 };
    for (const printed of ['المدى = [٣ ، ∞[', '']) {
      await a.solve([{ label: '25', text: 'ارسم المنحنى د(س) = ٣ − س²', printed }, { label: '26', text: 'ارسم المنحنى د(س) = ١ − (س + ٢)²' }], 2500);
      const g = await a.p.evaluate(async () => { let L; const mk = MWPage.make; MWPage.make = async function () { L = arguments[0]; return mk.apply(this, arguments); }; const C = CanvasRenderingContext2D.prototype, fill = C.fillText, move = C.moveTo; let X0 = 0, out = 0; C.moveTo = function (x) { X0 = x - 22; return move.apply(this, arguments); }; C.fillText = function (t, x) { if (/^⚠/.test(t) && this.textAlign === 'right' && x - this.measureText(t).width < X0 + 8) out++; return fill.apply(this, arguments); }; await Solver.openExport(); Object.assign(C, { fillText: fill, moveTo: move}); MWPage.make = mk; return { out, card: [...Solver.mainOut.querySelectorAll('.sv-warn9')].map(x => x.innerText.replace(/\s+/g, ' ')), file: L.filter(x => x.k === 'warn').map(x => x.l + ' ' + x.t) }; });
      n += 3; if (g.out) bad.push('the name of the notice leaves its frame'); if (g.card.length !== (printed ? 1 : 0) || printed && !/المطبوع.*٣.*الصحيح.*٣/.test(g.card[0])) bad.push('screen ' + JSON.stringify(g)); if (g.file.length !== (printed ? 1 : 0)) bad.push('file ' + JSON.stringify(g));
    }
    n++; if (asked !== 1) bad.push('asked ' + asked); r['printed solution of another question'] = { n, bad };
  }
  // a sheet of graphs (Walid's questions 24 to 26): every drawing is done, none is called "not completely shown"; no number of an axis stands under the name of a point; the name of the notice stays inside its frame
  {
    const bad = []; let n = 0; const I = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
    for (const lang of ['ar', 'en']) {
      const Q = Array.from({ length: 6 }, (_, i) => { const a = i < 2 ? [1, -1][i] : [1, -1, 2][I(0, 2)], h = I(-4, 4), k = i < 2 ? 0 : I(-4, 4), f = x => a * (x - h) ** 2 + k, e = `${a === 1 ? '' : a === -1 ? '−' : a}(x ${h < 0 ? '+ ' + -h : '− ' + h})² ${k < 0 ? '− ' + -k : '+ ' + k}`; return { e, f, h, P: [-2, -1, 0, 1, 2].map(d => `(${h + d}, ${f(h + d)})`.replace(/-/g, '−')).join(', ') }; });
      a.srv = async q => q.task === 'solve' ? { end: { problems: q.data.items.map((it, i) => ({ i, problem: it.problem, ck: 'ok', requiresDiagram: true, steps: [{ t: lang === 'ar' ? 'بتعيين بعض النقاط' : 'Some points', m: lang === 'ar' ? Q[i].P.replace(/, (?=[−\d]+\))/g, ' ، ') : Q[i].P }], asks: [{ id: '1', part: '', n: lang === 'ar' ? 'رسم الشكل البياني' : 'Graph', k: 'draw', s: 'ok', v: '' }], items: [], answer: 'V' })) } } : { error: 'failed', status: 502 };
      await a.solve(Q.map((q, i) => ({ label: String(i + 1), text: lang === 'ar' ? 'ارسم الشكل البياني للدالة د(س) = ' + q.e.replace(/x/g, 'س') : 'Draw the graph of f(x) = ' + q.e })), 4000);
      const g = await a.p.evaluate(() => ((MWState.last || {}).M || []).map(m => ({ n: (m.see || {}).n, bad: (m.see || { bad: ['not looked at'] }).bad, s: m.draws.map(d => d.s).join() })));
      n += 6; if (g.length !== 6) bad.push('bodies ' + g.length); g.forEach((z, i) => { if (lang === 'ar' && !z.n || z.bad.length || z.s !== 'done') bad.push(lang + ' ' + Q[i].e + ' ' + JSON.stringify(z)); });
    }
    r['a sheet of graphs: drawn, shown, nothing on top of anything'] = { n, bad };
  }
  // 7. typed functions: |x − 2| and 2^x as the book writes them, in the steps, the answer and the label of the graph
  {
    const bad = []; let n = 0;
    for (const [q, w] of [['y = |x - 2| - 3', 'y = |x − 2| − 3'], ['y = 2^x', 'y = 2^x'], ['y = 2^(x+1) - 1', 'y = 2^(x + 1) − 1'], ['y = sqrt(x + 1)', 'y = √(x + 1)']]) {
      const t = await a.p.evaluate(async q => { if (Solver.input) Solver.input.value = q; Solver.last = null; await (Solver.solveText || Solver.run).call(Solver, q); for (let i = 0; i < 40 && !(Solver.last && Solver.last.steps); i++) await new Promise(r => setTimeout(r, 50)); const e = Solver.last || {}; return JSON.stringify([e.steps, e.answer, e.graph]); }, 'ارسم منحنى الدالة ' + q);
      n += 2; if (!t.includes(w)) bad.push(q + ' => ' + t.slice(0, 200)); if (/abs\(|undefined|NaN/.test(t.replace(/"expr":"[^"]*"/g, ''))) bad.push(q + ' has a word of the calculator: ' + t.slice(0, 200));
    }
    r['typed functions'] = { n, bad };
  }
  if (a.errors.length) r.errors = { n: 1, bad: a.errors };
  await a.close(); let no = 0, all = 0; for (const [k, v] of Object.entries(r)) { all += v.n; no += v.bad.length; console.log(`${v.bad.length ? 'WRONG' : 'ok'}  ${k}: ${v.n - Math.min(v.n, v.bad.length)} of ${v.n}` + v.bad.slice(0, 6).map(x => '\n      ' + x).join('')); }
  console.log(`${no ? 'WRONG' : 'ok'}: written form, ${all} checks, ${no} wrong`); process.exit(no ? 1 : 0);
})();
