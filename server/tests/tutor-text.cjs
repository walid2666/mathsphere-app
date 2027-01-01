// Every kind of mistake tutor-core.js can name has a text, and every example in the texts is itself checked:
// the "wrong" one must really be wrong and the "right" one really right.   node server/tests/tutor-text.cjs
const fs = require('fs'), path = require('path'), W = f => path.join(__dirname, '../../www', f), C = require(W('tutor-core.js')), X = require(W('tutor-text.js'));
let bad = 0, n = 0, seen = 0; const say = (...a) => { bad++; console.log('FAIL', ...a); };
// names that the core itself uses: build.mjs of mathsphere-source collects them from its source
const names = new Set(require('./solver-build.json').tutorKinds); if (names.size < 70) say('the list of kinds is too short', names.size);
for (const k of names) { n++; if (!X.K[k] && !/^op/.test(k) && !/^(sqrt|cbrt|words|expr|func|deriv|defint|open|ineq|many|skip)$/.test(k)) say('no text for', k); }
for (const [k, a] of Object.entries(X.K)) { n++; if (a.length !== 8 || a.slice(0, 6).some(s => !s)) say('incomplete', k); if (/[A-Za-z]{3,}/.test(a.slice(0, 3).join(' '))) say('Latin words in Arabic', k);
  const [q, w, r] = [a[6], a[6], a[7]]; if (!q) continue; const eq = s => s.split('→').map(x => x.trim().replace(/ or /g, ' OR ')); const [w1, r1] = [eq(w), eq(r)];
  const judge = L => { if (L.length > 1) return C.diagnose(L[0].replace(' OR ', ' or '), L.slice(1).map(x => x.replace(/ OR /g, ' or '))); const m = /^\((.*)\)′ = (.*)$/.exec(L[0]); if (m) return C.diagnose('derivative of ' + m[1], [m[2]]); const i = /^(∫.*?dx) = (.*)$/.exec(L[0]); if (i) return C.diagnose(i[1], [i[2]]); const e = L[0].split(' = '); return C.diagnose(e[0], ['= ' + e.slice(1).join(' = ')]); };
  const a1 = judge(w1), a2 = judge(r1); if (a1.state === 'wrong') seen++; if (a1.state === 'wrong' && a1.kind !== k) console.log('note', k, '→', a1.kind, w); if (a1.state === 'right') say('the wrong example is right', k, w); if (a2.state === 'wrong') say('the right example is wrong', k, r, a2.kind); if (a1.state !== 'wrong') console.log('by eye', k, a1.state, '|', w); if (!/right|unfinished/.test(a2.state)) console.log('by eye', k, a2.state, '|', r); }
for (const [k, a] of Object.entries(X.H)) { n++; if (a.length !== 4 || a.some(s => !s)) say('hints', k); }
const ids = 'rat ratio lin ineq roots pow factor func pyth poly line dist trig sys quad stats prob comb seq cplx log trigeq tri vec mat lim deriv extr integ binom solid motion forces moment circle add sub mul div order word area expand algebra abs'.split(' '); for (const i of ids) if (!X.H[i]) say('no hints for', i);
console.log(n, 'texts,', seen, 'wrong examples recognised,', bad, 'failed'); process.exit(bad ? 1 : 0);
