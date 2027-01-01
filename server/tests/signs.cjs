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
  if (a.errors.length) r.errors = { n: 1, bad: a.errors };
  await a.close(); let no = 0, all = 0; for (const [k, v] of Object.entries(r)) { all += v.n; no += v.bad.length; console.log(`${v.bad.length ? 'WRONG' : 'ok'}  ${k}: ${v.n - Math.min(v.n, v.bad.length)} of ${v.n}` + v.bad.slice(0, 6).map(x => '\n      ' + x).join('')); }
  console.log(`${no ? 'WRONG' : 'ok'}: written form, ${all} checks, ${no} wrong`); process.exit(no ? 1 : 0);
})();
