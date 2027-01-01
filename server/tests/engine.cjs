// THE DRAWING ENGINE ALONE (Walid, 2027-01-01, second order, point 3). No model, no problem text, no server: the data of a drawing go straight to its renderer, with numbers made at random, and the picture is measured in a real browser:
// it exists, every sign of it lies inside the picture, no word stands on another, every number of the data is written, circles are round, sectors and bars have the shares of their numbers. Spoilt data have to be refused WITH a reason.
//   node server/tests/engine.cjs [www] [seed] [drawings of each kind] [pictures folder]      free: nothing leaves the computer.
const { chromium } = require('playwright'), path = require('path'), fs = require('fs'), W = path.resolve(process.argv[2] || path.join(__dirname, '../../www')), NK = +(process.argv[4] || 8), PIC = process.argv[5];
let S = +(process.argv[3] || 11); const R = () => (S = (S * 1103515245 + 12345) % 2147483648) / 2147483648, I = (a, b) => a + Math.floor(R() * (b - a + 1)), pick = l => l[Math.floor(R() * l.length)], many = (n, f) => Array.from({ length: n }, (_, i) => f(i)), sum = l => l.reduce((a, b) => a + b, 0);
const AR = ['تفاح', 'موز', 'برتقال', 'عنب', 'تمر', 'تين', 'رمان', 'خوخ'], B = { step: 1, values: [], labels: [], rows: [], axis: [], op: '', rule: '', example: false, say: 'الرسم المطلوب', fns: [], pts: [], lines: [], circ: [], ang: [], case: 0, unit: '', total: 0 }, L = (p, t, x) => ({ p, t: t || '', dash: false, arrow: false, close: false, fill: '', ...x }), C = (p, t) => L(p, t, { close: true });
const rot = (p, c, g) => [c[0] + p * Math.cos(g * Math.PI / 180), c[1] + p * Math.sin(g * Math.PI / 180)], r3 = v => +v.toFixed(6);
// every kind gives [data, the numbers that have to stand on the picture, extra check by name]
const K = {
  parts: () => { const V = many(I(2, 5), () => I(6, 40)); return [{ values: V, labels: AR.slice(0, V.length) }, [...V, sum(V)]]; },
  compare: () => { const V = many(I(2, 4), () => I(8, 60)); return [{ values: V, labels: AR.slice(0, V.length) }, V]; },
  equal: () => { const n = I(2, 9), v = I(2, 12); return [{ values: [n, v] }, [v, n * v]]; },
  area: () => { const a = I(4, 12), b = I(3, 9); return [{ values: [a, b] }, a > 10 ? [10, a - 10, b] : [a, b]]; }, // past ten the model shows the side as 10 and the rest
  fraction: () => { const n = I(2, 12), a = I(1, n); return [{ values: [a, n], say: `${a}/${n} من الشكل` }, []]; },
  line: () => { const a = -I(0, 5), b = a + 10, V = [...new Set(many(3, () => I(a, b)))]; return [{ axis: [a, b, 1], values: V }, V.map(Math.abs)]; },
  table: () => { const k = I(2, 9), X = [1, 2, 3, 4]; return [{ rows: [['س', 'ص'], ...X.map(x => [String(x), String(x * k)])], rule: '*' + k }, X.map(x => x * k)]; },
  chart: () => { const V = many(I(3, 7), () => I(2, 30)); return [{ values: V, labels: AR.slice(0, V.length), rows: [['الفواكه المباعة', 'النوع', 'العدد']] }, V, 'bars']; },
  bars: () => { const c = I(2, 5), V = many(c * 2, () => I(3, 28)); return [{ values: V, labels: AR.slice(0, c), rows: [['عدد الطلاب', 'النشاط', 'العدد'], ['بنون', 'بنات']] }, V]; },
  linegraph: () => { const c = I(4, 7), V = many(c, () => I(5, 35)); return [{ kind: 'bars', values: V, labels: ['السبت', 'الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة'].slice(0, c), rows: [['درجات الحرارة', 'اليوم', 'الدرجة'], ['']], rule: 'line' }, V]; },
  dots: () => { const V = many(I(6, 15), () => I(2, 9)); return [{ values: V }, [...new Set(V)]]; },
  box: () => { const V = [I(2, 6)]; while (V.length < 5) V.push(V[V.length - 1] + I(2, 9)); return [{ values: V }, V]; },
  clock: () => { const h = I(1, 12), m = 5 * I(0, 11); return [{ values: [h, m] }, []]; },
  solid3d: () => { const k = pick(['cube', 'cuboid', 'cylinder', 'cone', 'sphere']), n = { cube: 1, cuboid: 3, cylinder: 2, cone: 2, sphere: 1 }[k], V = many(n, () => I(4, 9)); return [{ kind: 'shape', labels: [k], values: V }, V]; },
  prism: () => [{ kind: 'solid', labels: [pick(['prism3', 'prism5', 'prism6', 'pyramid3', 'pyramid4', 'pyramid6'])] }, []],
  shape: () => { const k = pick(['square', 'rectangle', 'circle']), V = k === 'rectangle' ? [I(6, 12), I(3, 5)] : [I(3, 9)]; return [{ labels: [k], values: V }, V]; },
  angle: () => { const V = many(I(1, 2), () => I(25, 150)); return [{ values: V }, V]; },
  turn: () => { const v = pick([-1, 1]) * I(30, 700); return [{ values: [v], labels: [v + '°'] }, [Math.abs(v)]]; },
  grid: () => { const P = many(I(2, 4), () => [I(-6, 6), I(-6, 6)]); return [{ values: P.flat(), labels: ['أ', 'ب', 'ج', 'د'].slice(0, P.length) }, []]; },
  count: () => { const V = [I(3, 12), I(2, 9)]; return [{ values: V, op: '+', labels: [] }, []]; },
  place: () => [{ values: [I(1000, 99999)] }, []],
  groups: () => { const g = I(2, 6), n = I(2, 9); return [{ values: [g, n] }, [g, n, g * n]]; },
  array: () => { const g = I(2, 8), n = I(2, 10); return [{ values: [g, n] }, [g, n, g * n]]; },
  hist: () => { const n = I(4, 6), V = many(n, () => I(2, 15)), s = I(2, 5) * 2; return [{ values: V, labels: many(n + 1, i => String(10 + i * s)) }, [...V, 10, 10 + s]]; },
  pie: () => { const V = many(I(3, 6), () => I(10, 45)); return [{ values: V, labels: AR.slice(0, V.length) }, V, 'pie']; },
  interval: () => { const a = I(-5, 0), b = a + I(2, 6), l = pick(['[', '(']), r = pick([']', ')']); return [{ axis: [a - 2, b + 2, 1], rows: [[l, String(a), String(b), r]] }, [Math.abs(a), Math.abs(b)]]; },
  tree: () => { const a = I(1, 4); return [{ rows: [['o', '', 'البداية', ''], ['a', 'o', 'أحمر', `${a}/5`], ['b', 'o', 'أزرق', `${5 - a}/5`], ['aa', 'a', 'أحمر', `${a}/5`], ['ab', 'a', 'أزرق', `${5 - a}/5`], ['ba', 'b', 'أحمر', `${a}/5`], ['bb', 'b', 'أزرق', `${5 - a}/5`]] }, [a, 5 - a]]; },
  venn: () => [{ rows: [['مجموعة أ', '1', '2', '3', '4'], ['مجموعة ب', '3', '4', '5', '6']] }, [1, 2, 3, 4, 5, 6]],
  along: () => { const g = I(2, 6), n = I(3, 9); return [{ values: [g * n, g], labels: ['tree'] }, [g * n, g]]; },
  flow: () => [{ labels: ['المجموع ١٢', 'القسمة على ٣', 'الناتج ٤'] }, []],
  curve: () => { const b = pick([-4, -2, 2, 4]), c = I(-3, 3), v = -b / 2, f = x => x * x + b * x + c, e = `x^2${b < 0 ? b : '+' + b}*x${c < 0 ? c : '+' + c}`; return [{ kind: 'plane', axis: [v - 4, v + 4, f(v) - 2, f(v) + 12], fns: [{ e, t: 'د(س)' }], pts: [{ x: v, y: f(v), t: 'رأس' }] }, []]; },
  lineargraph: () => { const m = pick([-2, -1, 1, 2, 3]), c = I(-3, 3); return [{ kind: 'plane', axis: [-5, 5, -5 * Math.abs(m) + c - 1, 5 * Math.abs(m) + c + 1], fns: [{ e: `${m}*x${c < 0 ? c : '+' + c}`, t: '' }] }, []]; },
  vectors: () => { const a = [I(2, 6), I(1, 5)], b = [I(-5, -1), I(2, 6)]; return [{ kind: 'plane', axis: [-7, 7, -2, 12], lines: [L([0, 0, ...a], 'أ', { arrow: true }), L([0, 0, ...b], 'ب', { arrow: true }), L([0, 0, a[0] + b[0], a[1] + b[1]], 'أ + ب', { arrow: true })] }, []]; },
  forces: () => { const P = many(3, () => I(5, 30)), g = I(20, 70); return [{ kind: 'figure', lines: P.map((v, i) => L([0, 0, ...rot(5, [0, 0], g + 120 * i).map(r3)], `${v} نيوتن`, { arrow: true })) }, P, 'free']; },
  triangle: () => { const a = I(4, 9), h = I(3, 8), x = I(1, a - 1); return [{ kind: 'figure', _q: `مثلث طول قاعدته ${a} سم وارتفاعه ${h} سم`, lines: [C([0, 0, a, 0, x, h]), L([0, 0, a, 0], `${a} سم`), L([x, 0, x, h], `${h} سم`, { dash: true })], pts: [{ x: 0, y: 0, t: 'أ' }, { x: a, y: 0, t: 'ب' }, { x, y: h, t: 'ج' }] }, [a, h]]; },
  circlechord: () => { const r = I(4, 9), g = I(20, 60); return [{ kind: 'figure', _q: `دائرة نصف قطرها ${r} سم`, circ: [{ x: 0, y: 0, r, t: `${r} سم`, a: [], fill: '' }], lines: [L([...rot(r, [0, 0], g), ...rot(r, [0, 0], g + 110)].map(r3), '')] }, [r]]; },
  plan: () => { const h = I(3, 8), P = many(I(2, 4), () => I(2, 6)); return [{ values: [sum(P), h, ...P.map(v => v * h)], labels: AR.slice(0, P.length), unit: 'م' }, [sum(P), h, ...P.map(v => v * h)]]; },
  compose: () => pick([
    () => { const w = I(14, 30), h = I(10, 13), r = I(2, 4); return [{ unit: 'م', _q: `${w} ${h} ${r}`, lines: [C([0, 0, w, 0, w, h, 0, h], 'حديقة')], circ: [{ x: w / 2, y: h / 2, r, t: 'نافورة', a: [], fill: '' }] }, [w, h, r]]; },
    () => { const r = I(2, 6), h = I(4, 10); return [{ unit: 'سم', _q: `${2 * r} ${h}`, lines: [C([0, 0, 2 * r, 0, 2 * r, h, 0, h], 'مستطيل')], circ: [{ x: r, y: h, r, t: 'نصف دائرة', a: [0, 180], fill: '' }] }, [2 * r, h]]; },
    () => { const a = I(4, 8), h = I(2, 5); return [{ unit: 'م', _q: `${a} ${h}`, lines: [C([0, 0, a, 0, a, a, 0, a], 'واجهة'), C([0, a, a, a, a / 2, a + h], 'سقف')] }, [a, h]]; },
    () => { const w = I(16, 26), h = I(10, 14), s = I(4, 6), b = I(3, 6), k = I(3, 6), r = I(1, 2); return [{ unit: 'م', _q: `${w} ${h} ${s} ${b} ${k} ${r}`, lines: [C([0, 0, w, 0, w, h, 0, h], 'أرض'), C([0, 0, s, 0, s, s, 0, s], 'منزل'), C([w - b, 0, w, 0, w, k], 'زهور')], circ: [{ x: w / 2, y: h - r - 1, r, t: 'بئر', a: [], fill: '' }] }, [w, h, s, b, k, r]]; }
  ])()
};
// data that are wrong: [name, data, source text, what the reason has to speak about]
const SPOILT = [
  ['a part that overlaps another', { kind: 'compose', lines: [C([0, 0, 10, 0, 10, 6, 0, 6], 'أ'), C([2, 2, 12, 2, 12, 5, 2, 5], 'ب')] }, '10 6 12 5 3', /overlap/],
  ['a gap between two parts', { kind: 'compose', lines: [C([0, 0, 10, 0, 10, 6, 0, 6], 'أ'), C([11, 0, 15, 0, 15, 6, 11, 6], 'ب')] }, '10 6 4', /gap/],
  ['a length that nobody gave', { kind: 'compose', lines: [C([0, 0, 10, 0, 10, 6, 0, 6], 'أ'), C([10, 0, 17.3, 0, 10, 6], 'ب')] }, '10 6', /7\.3/],
  ['a number that stands nowhere', { kind: 'parts', values: [24, 17, 32], labels: ['أ', 'ب', 'ج'] }, '24 16 32 72', /17|parts/],
  ['two lengths in two scales', { kind: 'figure', lines: [C([0, 0, 8, 0, 8, 5, 0, 5], ''), L([0, 0, 8, 0], '8 سم'), L([8, 0, 8, 5], '9 سم')] }, '8 سم 5 سم 9 سم 26', /figure|measured|number/],
  ['a kind without a renderer', { kind: 'hologram' }, '1', /not known|kind/]
];
let bad = 0; const ok = (n, c, x) => { console.log((c ? 'ok    ' : 'STOP  ') + n + (c ? '' : ' · ' + String(x).slice(0, 700))); if (!c) bad++; };
(async () => {
  const br = await chromium.launch({ args: ['--allow-file-access-from-files'] }), p = await br.newPage({ viewport: { width: 393, height: 850 }, deviceScaleFactor: 1 }), er = []; p.on('pageerror', e => er.push(String(e)));
  try {
    await p.goto('file://' + W + '/index.html'); await p.waitForFunction(() => window.MWKidAsk && window.MWPlan && window.Solver, { timeout: 30000 }); await p.waitForTimeout(500);
    let all = 0, right = 0; const shots = [], missing = await p.evaluate(k => Object.keys(MWKidAsk.M).filter(x => !k.includes(x)), Object.entries(K).map(([k, f]) => f()[0].kind || k).concat('revolve', 'body') /* measured in solid.cjs and ordered.cjs */); ok('every renderer of the app has a direct test', !missing.length, missing.join());
    for (const [name, f] of Object.entries(K)) {
      const set = many(NK, f).map(([d, n, x]) => ({ d: { ...B, kind: name, ...d, _q: d._q || '', _ar: (d._q || 'مسألة') + ' ' + n.join(' ') }, n, x }));
      const out = await p.evaluate(set => { const host = document.createElement('div'); host.style.cssText = 'position:fixed;left:0;top:0;width:360px;background:#fff;z-index:99999'; document.body.append(host); Solver.sl = () => 'ar'; const res = set.map(({ d, n, x }) => { const w = [], P = MWKidAsk.make(d); if (!P) return { w: ['not drawn: ' + (MWKidAsk.said ? MWKidAsk.said().why : '?')] }; host.innerHTML = P.svg || P.html; const s = host.querySelector('svg'); if (!s) return P.html ? { w, svg: '', html: P.html } : { w: ['no svg'] }; const b = s.getBoundingClientRect(); if (b.width < 60 || b.height < 30) w.push(`the picture is ${b.width} x ${b.height}`);
        const T = [...s.querySelectorAll('text')].filter(t => t.textContent.trim()).map(t => ({ t: t.textContent.replace(/[\u2066-\u2069]/g, ''), r: t.getBoundingClientRect() })); for (const n9 of s.querySelectorAll('rect,circle,path,line,text,polygon,ellipse')) { if (n9.closest('defs,clipPath,marker')) continue; const r = n9.getBoundingClientRect(); if (!r.width && !r.height) continue; if (r.left < b.left - 3 || r.right > b.right + 3 || r.top < b.top - 3 || r.bottom > b.bottom + 3) { w.push(`${n9.tagName} "${(n9.textContent || '').trim()}" is cut (${[r.left - b.left, r.top - b.top, r.right - b.right, r.bottom - b.bottom].map(Math.round)})`); break; } }
        for (let i = 0; i < T.length; i++) for (let j = 0; j < i; j++) { const a = T[i].r, c = T[j].r, ox = Math.min(a.right, c.right) - Math.max(a.left, c.left), oy = Math.min(a.bottom, c.bottom) - Math.max(a.top, c.top); if (ox > 3 && oy > .45 * Math.min(a.height, c.height)) { w.push(`"${T[i].t}" stands on "${T[j].t}"`); i = T.length; break; } }
        const txt = T.map(t => t.t).join(' ').replace(/[٠-٩]/g, c => '٠١٢٣٤٥٦٧٨٩'.indexOf(c)).replace(/٫/g, '.') + ' ' + (P.say || ''), num = (txt.match(/\d+(?:\.\d+)?/g) || []).map(Number); for (const v of n) if (!num.some(u => Math.abs(u - v) < 1e-6)) { w.push(`the number ${v} is not written`); break; } if (/NaN|undefined/.test(s.outerHTML)) w.push('NaN');
        for (const c of s.querySelectorAll('circle')) { const r = c.getBoundingClientRect(); if (r.width > 8 && Math.abs(r.width - r.height) > .5) w.push('a circle is not round'); }
        if (x === 'bars') { const H = [...s.querySelectorAll('rect[data-g^=b]')].map(q => +q.getAttribute('height')), k = H.map((h, i) => h / d.values[i]); if (H.length === d.values.length && Math.max(...k) / Math.min(...k) > 1.03) w.push('the bars are not in proportion'); }
        if (x === 'pie') { const t = d.values.reduce((a, b) => a + b, 0), A = [...s.querySelectorAll('path')].map(q => /A[\d.]+ [\d.]+ 0 \d 1/.test(q.getAttribute('d')) && q).filter(Boolean).map(q => { const m = q.getAttribute('d').match(/-?[\d.]+/g).map(Number), [cx, cy, x1, y1] = m, x2 = m[m.length - 2], y2 = m[m.length - 1]; let g = Math.atan2(y2 - cy, x2 - cx) - Math.atan2(y1 - cy, x1 - cx); while (g < 0) g += 2 * Math.PI; return g / 2 / Math.PI; }); A.forEach((g, i) => { if (Math.abs(g - d.values[i] / t) > .004) w.push('a sector has the wrong share'); }); if (A.length !== d.values.length) w.push('sectors: ' + A.length); }
        return { w, svg: P.svg || '' }; }); host.remove(); return res; }, set);
      const no = out.map((o, i) => o.w.length ? `${o.w.join('; ')} · ${JSON.stringify({ v: set[i].d.values, l: set[i].d.labels, lines: set[i].d.lines.length })}` : '').filter(Boolean); all += out.length; right += out.length - no.length; ok(`${name}: ${out.length - no.length} of ${out.length}`, !no.length, no.join(' || ')); shots.push([name, out.slice(0, 3).map(o => o.svg || o.html || '')]);
    }
    const sp = await p.evaluate(({ X, B }) => X.map(([n, d, src]) => { const r = MWKidAsk.drawOK({ ...B, ...d }, src, src); return [n, r, MWKidAsk.why ? MWKidAsk.why() : '']; }), { X: SPOILT.map(s => s.slice(0, 3)), B }); sp.forEach(([n, r, w], i) => ok(`refused with its reason: ${n}`, !r && SPOILT[i][3].test(w), `${r} "${w}"`));
    if (PIC) { fs.mkdirSync(PIC, { recursive: true }); const q = await br.newPage({ viewport: { width: 1180, height: 900 }, deviceScaleFactor: 1 }); for (let i = 0; i < shots.length; i += 6) { await q.setContent('<body style="margin:8px;font:14px Arial;background:#fff">' + shots.slice(i, i + 6).map(([n, l]) => `<div style="display:flex;gap:12px;align-items:flex-start;border-bottom:1px solid #ccc"><b style="width:80px">${n}</b>${l.map(s => `<div style="width:345px">${s}</div>`).join('')}</div>`).join('')); await q.screenshot({ path: path.join(PIC, 'engine' + i / 6 + '.png'), fullPage: true }); } }
    ok('no error on the page', !er.length, er.join(' | ')); console.log(bad ? `NOT RIGHT: ${bad}` : `the engine alone: ${right} of ${all} drawings of ${Object.keys(K).length} sorts right`);
  } catch (e) { console.log('STOP  ' + (e.stack || e)); bad++; } await br.close(); process.exit(bad ? 1 : 0);
})();
