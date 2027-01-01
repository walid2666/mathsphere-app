// INTERNATIONAL SCHOOLS IN EGYPT: what the app answers by itself to a typed question of an American, British or French year.
// A wrong answer is a stop; so is a question of the first list that is no longer answered here. Our own problems only.
//   node server/tests/school.cjs [www] [list.json to try instead]      free: nothing leaves the computer.
const fs = require('fs'), path = require('path'), { chromium } = require('playwright'), W = path.resolve(process.argv[2] || path.join(__dirname, '../../www'));
const LIST = process.argv[3] ? JSON.parse(fs.readFileSync(process.argv[3], 'utf8')) : JSON.parse(fs.readFileSync(path.join(__dirname, 'school.json'), 'utf8'));
const FILES = ['i18n', 'audio', 'solver', 'arn', 'notation', 'svfix', 'svalg', 'svtask', 'svconic', 'svask', 'svtext', 'svpart', 'svar'];
const flat = s => String(s == null ? '' : s).replace(/[\u200e\u200f\u2066-\u2069]/g, '').replace(/[٠-٩]/g, c => '٠١٢٣٤٥٦٧٨٩'.indexOf(c)).replace(/[−–]/g, '-').replace(/[\s\u202f\u00a0]/g, '').toLowerCase();
(async () => {
  const b = await chromium.launch(), p = await b.newPage(); let bad = 0, right = 0, online = 0; const wrong = [], lost = [], faults = []; p.on('pageerror', e => faults.push(String(e)));
  await p.route('**/*', r => { const u = new URL(r.request().url()).pathname; if (u === '/T.html') return r.fulfill({ contentType: 'text/html', body: '<!doctype html><meta charset=utf-8><section id=s class=screen></section>' }); const f = W + u; return fs.existsSync(f) ? r.fulfill({ contentType: 'text/javascript; charset=utf-8', body: fs.readFileSync(f) }) : r.abort(); });
  await p.goto('http://app.test/T.html'); for (const f of FILES) await p.addScriptTag({ url: `/${f}.js` });
  const out = await p.evaluate(list => { Solver.mount(document.getElementById('s'), () => window.appLang, () => {}); Solver.remember = () => {}; Solver.aiSolve = function () { this.last = { kind: 'AI' }; }; Solver.getSampler = async () => null; Solver.hintMode = false;
    return list.map(x => { window.appLang = x.app || (x.c === 'fr' ? 'fr' : 'en'); window.MWCur = () => ({ c: x.c, y: x.y, x: x.c }); EnVar.set(x.c === 'us' ? 'us' : 'gb'); Solver.solLang = null; Solver.last = null; Solver.input.value = x.q; Solver.run(); const r = Solver.last || {}; return { kind: r.kind, ans: r.answer, t: (r.steps || []).map(s => s.t + ' ' + s.m).join(' | ') }; }); }, LIST);
  LIST.forEach((x, i) => { const r = out[i]; if (/^(AI|error)$/.test(r.kind || 'error')) { online++; if (x.here) lost.push(x.q); return; } const ok = x.a.some(a => flat(r.ans) === flat(a) || flat(r.ans).split('≈').includes(flat(a)) || flat(r.ans).split('=').pop() === flat(a)) && (!x.says || new RegExp(x.says).test(r.t + r.ans)); if (ok) right++; else wrong.push(`${x.c} ${x.y}: ${x.q.replace(/\n/g, ' / ')} => ${r.ans}${x.says ? ' | ' + r.t.slice(0, 160) : ''} (expected ${x.a[0]})`); });
  if (process.env.SHOW) LIST.forEach((x, i) => console.log(x.c, x.y, '|', x.q.replace(/\n/g, ' / '), '=>', out[i].kind, '|', out[i].ans));
  if (wrong.length) { bad++; console.log('STOP  wrong answers:\n        ' + wrong.join('\n        ')); } if (lost.length) { bad++; console.log('STOP  no longer answered on the phone:\n        ' + lost.join('\n        ')); } if (faults.length) { bad++; console.log('STOP  ' + faults.slice(0, 3)); }
  await b.close(); console.log(`international questions: ${LIST.length}, right on the phone ${right}, sent online ${online}, wrong ${wrong.length}`); process.exit(bad ? 1 : 0);
})();
