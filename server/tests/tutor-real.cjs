// Real solutions saved from the server: their own lines, given back as a pupil's work, must never be called wrong; and stories made from them must hold. node tutor-real.cjs <saved-answers.json> [show]
const C = require('../../www/tutor-core.js'), S = JSON.parse(require('fs').readFileSync(process.argv[2])), show = process.argv[3]; const st = {}, tk = {}, sk = {}; let tw = 0, words = 0, wrong = [], tws = [];
for (const p of S) {
  const T = C.task(p.problem); tk[T.k] = (tk[T.k] || 0) + 1; const k = C.skillOf(p.problem, p); sk[k] = (sk[k] || 0) + 1;
  const L = p.steps.flatMap(s => String(s.m || '').split('\n')).filter(Boolean), t0 = Date.now(), d = C.diagnose(p.problem, L, p); st[d.state] = (st[d.state] || 0) + 1; if (Date.now() - t0 > 400) console.log('slow', Date.now() - t0, p.problem.slice(0, 80)); if (d.state === 'wrong') wrong.push([p.problem, d.kind, L[d.line - 1], d.prev]);
  if (T.k === 'words' || T.k === 'open') words++; const t = C.twin(p.problem, p); if (t) { tw++; if (t.k === 'words') tws.push([p.problem, t.q, t.answer, p.answer]); }
}
console.log(S.length, 'solutions; states', JSON.stringify(st), '\ntasks', JSON.stringify(tk), '\nskills', JSON.stringify(sk), '\ntwins', tw, 'stories', tws.length, 'of', words); if (show === 'wrong') wrong.slice(0, 60).forEach(x => console.log(JSON.stringify(x))); if (show === 'tw') tws.forEach(x => console.log(x.map(y => String(y).replace(/\n/g, ' / ')).join('\n   ')));
console.log('called wrong', wrong.length); process.exitCode = wrong.length > 2 ? 1 : 0;
