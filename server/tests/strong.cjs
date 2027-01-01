// THE STRONG MODEL ONLY AFTER THE CHEAP ONE FAILED (Walid, 2027-01-01): what the phone asks for, in which order, and what the pupil sees at the end.
//   node server/tests/strong.cjs [www]      free: nothing leaves the computer. Some seconds.
const path = require('path'), W = path.resolve(process.argv[2] || path.join(__dirname, '../../www')); let bad = 0; const ok = (n, c, x) => { console.log((c ? 'ok    ' : 'STOP  ') + n + (c || x === undefined ? '' : ' · ' + JSON.stringify(x).slice(0, 900))); if (!c) bad++; };
const text = 'إذا كان المتجه أ = (4, 1) والمتجه ب = (−2, 3)، فمثّل المتجهين أ و ب ومتجه الفرق بينهما في المستوى الإحداثي.', steps = [{ t: 'الفرق', m: 'أ − ب = (6, −2)' }], answer = '(6, −2)';
const arrow = (x, y, t) => ({ p: [0, 0, x, y], t, dash: false, arrow: true, close: false, fill: '' }), data = lines => ({ step: 1, kind: 'plane', values: [], labels: [], rows: [], axis: [-3, 7, -3, 4], op: '', rule: '', example: false, fns: [], pts: [], circ: [], ang: [], case: 0, unit: '', total: 0, say: 'المتجهات', lines });
const right = data([arrow(4, 1, 'أ'), arrow(-2, 3, 'ب'), arrow(6, -2, 'أ − ب')]), wrong = { ...data([]), axis: [] }; // no arrow at all: the phone cannot show it
const cases = [
  ['the cheap drawing is right: one call, no strong model, no look', [{ draws: [right], all: true }], [], ['draw'], true],
  ['the phone cannot show the cheap drawing: the strong model, then the look at its picture', [{ draws: [wrong], all: true }, { draws: [right], all: true, see: 1 }], [{ right: true }], ['draw', 'strong', 'look'], true],
  ['the server went to the strong model itself: its picture is looked at', [{ draws: [right], all: true, see: 1 }], [{ right: true }], ['draw', 'look'], true],
  ['the look refuses the first picture: once more, with the reason', [{ draws: [right], all: true, see: 1 }, { draws: [right], all: true, see: 1 }], [{ right: false, why: 'an arrow is missing' }, { right: true }], ['draw', 'look', 'strong', 'look'], true],
  ['never more than five drawings, and a refused picture is not shown', [{ draws: [right], all: true, see: 1 }], [{ right: false, why: 'wrong' }], ['draw', 'look', 'strong', 'look', 'strong', 'look', 'strong', 'look', 'strong', 'look'], false],
  ['the look does not answer: the measured drawing stays', [{ draws: [right], all: true, see: 1 }], [null], ['draw', 'look'], true]];
(async () => {
  await Promise.all(cases.map(async ([name, D, L, want, shown]) => {
    const a = await require('./app.cjs').open(W, { grade: 11, pictures: 1, cc: 'eg' }), seen = []; let d = 0, l = 0, why = ''; const at = (A, i) => A[Math.min(i, A.length - 1)];
    a.srv = q => { if (q.task === 'solve') return { end: { problems: q.data.items.map((it, i) => ({ i, problem: it.problem, ck: 'ok', steps, answer })) } }; if (q.task !== 'draw') return { error: 'failed', status: 502 }; if (q.data.look) { seen.push('look'); const v = at(L, l++); return v && (q.images || []).length === 1 ? { end: v } : { error: 'failed', status: 502 }; } seen.push(q.data.strong ? 'strong' : 'draw'); if (q.data.strong) why = JSON.stringify(q.data.want || ''); return { end: at(D, d++) }; };
    await a.solve([{ text }], 1500); for (let i = 0; i < 24 && seen.length < want.length; i++) await a.p.waitForTimeout(250); await a.p.waitForTimeout(1200);
    const n = await a.p.evaluate(() => [...document.querySelectorAll('.sv-out .ks svg, .ks svg')].filter(s => s.getBoundingClientRect().width > 60).length); await a.close();
    ok(name, seen.join() === want.join() && n > 0 === shown && (!/refuses the first/.test(name) || /arrow is missing/.test(why)), { seen, want, n, why });
  }));
  console.log(bad ? bad + ' failed' : 'the strong model comes only after a failure: all right'); process.exit(bad ? 1 : 0);
})();
