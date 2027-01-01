// THE RELEASE GATE. A version of the engine is accepted only when nothing that worked before is worse, not when it merely builds.
//   cd server && npm install && npm test      everything it needs is in this repository (kit/ = the problems, package.json = wrangler and Playwright)
//   WRANGLER=<wrangler's bin> KIT=<folder> node server/tests/gate.mjs [ref to compare with, default origin/main]
// In the project's own workspace KIT is /mnt/project-files/solver-tests: the same problems and many more saved real solutions (not public).
// It writes $KIT/engine/passed.json with a fingerprint of the engine files; publish.py refuses other engine files than these. About two minutes, no account, no key, no cost.
import { spawn, execFileSync } from 'node:child_process'; import fs from 'node:fs'; import os from 'node:os'; import { join } from 'node:path'; import { createHash } from 'node:crypto'; import { pathToFileURL } from 'node:url'; import { gzipSync } from 'node:zlib'; import { GUARD } from './guard.mjs';
const HERE = import.meta.dirname, REPO = join(HERE, '../..'), OWN = '/mnt/project-files/solver-tests', KIT = process.env.KIT || (fs.existsSync(OWN) ? OWN : join(HERE, 'kit')), REF = process.argv[2] || 'origin/main', TMP = fs.mkdtempSync(join(os.tmpdir(), 'gate-')), T0 = Date.now();
const print = root => createHash('sha256').update(GUARD.map(f => { const p = join(root, f); return f + ' ' + (fs.existsSync(p) ? createHash('sha256').update(fs.readFileSync(p)).digest('hex') : '-'); }).join('\n')).digest('hex');
const run = (cmd, a, o = {}) => new Promise(done => { const c = spawn(cmd, a, { env: process.env, ...o }); let s = ''; c.stdout.on('data', d => s += d); c.stderr.on('data', d => s += d); c.on('close', code => done({ code, s })); });
const lines = [], fail = []; const say = (ok, t) => { lines.push((ok ? 'ok    ' : 'STOP  ') + t); console.log(lines.at(-1)); if (!ok) fail.push(t); };

// the version that is live now
const OLD = join(TMP, 'old'); fs.mkdirSync(OLD); execFileSync('sh', ['-c', 'git -C "$1" archive "$2" www/*.js server | tar -x -C "$3"'.replace('www/*.js', "':(glob)www/*.js'"), '-', REPO, REF, OLD]);
const was = print(REPO), base = execFileSync('git', ['-C', REPO, 'rev-parse', '--short', REF], { encoding: 'utf8' }).trim(); fs.cpSync(KIT, join(TMP, 'kit'), { recursive: true, filter: f => !/\/(typeset|office|audit|shots|photo-stays)(\/|$)/.test(f) }); const K = join(TMP, 'kit');

/* 1. the engine on the server: written cases, random problems (a fixed seed and a new one each time), the lines of the saved real solutions */
const { branch, audit, owes, judge } = await import(pathToFileURL(join(HERE, '../engine.js'))); const seed = +(process.env.SEED || T0 % 1e6 | 0);
const server = async () => {
  const [c, r1, r2, t] = await Promise.all([run('node', [join(HERE, 'cases.mjs')]), run('node', [join(HERE, 'random.mjs'), '3', '25']), run('node', [join(HERE, 'random.mjs'), String(seed), '25']), run('node', [join(HERE, '../test.mjs')], { cwd: join(HERE, '..') })]);
  say(!c.code, 'written cases: ' + c.s.trim().split('\n')[0]); say(!r1.code, 'random problems, fixed seed 3: ' + r1.s.trim().split('\n').at(-1)); say(!r2.code, `random problems, new seed ${seed}: ` + r2.s.trim().split('\n').at(-1));
  const ok = (t.s.match(/^ok/gm) || []).length; say(!t.code && ok > 0, `server with an imitated model: ${ok} tests passed` + (t.code ? '\n' + t.s.slice(-600) : ''));
};
/* 2. the app's own solver on problems with a known answer: old and new, branch by branch */
const bad = k => !k || /^(AI|error|THROW)$/.test(k), D = s => String(s).replace(/[\u2066-\u2069\u200e\u200f$]/g, '').replace(/[٠-٩]/g, c => '٠١٢٣٤٥٦٧٨٩'.indexOf(c)).replace(/٫/g, '.').replace(/[−–]/g, '-').replace(/س/g, 'x').replace(/ص/g, 'y').replace(/(\d)[,٬\u00a0\u202f ](?=\d{3}(\D|$))/g, '$1').replace(/\{,\}/g, '');
const vals = t => (D(t).replace(/√\s*\(?(\d+)\)?/g, (m, a) => '<' + Math.sqrt(a) + '>').replace(/(\d+)\s*<([\d.]+)>/g, (m, a, b) => a * b).replace(/[<>]/g, '').replace(/(\d+)\s+(\d+)\s*\/\s*(\d+)/g, (m, a, b, c) => ` ${+a + b / c} `).replace(/([\d.]+)\s*\/\s*([\d.]+)/g, (m, a, b) => ` ${a / b} `).replace(/([\d.]+)\s*%/g, (m, a) => a / 100).match(/\d+(\.\d+)?/g) || []).map(Number);
const canon = t => D(t).replace(/ظا/g, 'tan').replace(/جتا/g, 'cos').replace(/جا/g, 'sin').replace(/\s|×|\*|·|[{}()[\]]/g, '').replace(/÷/g, '/').split('').sort().join('');
const right = r => { if (canon(r.key) === canon(r.ans)) return true; const A = vals(r.key), B = [...vals(r.ans), ...vals(String(r.ans).split('≈').pop())]; return !!A.length && A.every(x => B.some(y => Math.abs(x - y) < Math.max(x % 1 ? .06 : 0, 1e-6))) || /لا يوجد|no (real )?sol/i.test(r.ans) && /لا يوجد|لا حل|∅|Φ|no |فاي/i.test(r.key); };
const offline = async () => {
  const sets = ['', 'f0', 'f1'].flatMap(d => [0, 1, 2, 3].map(i => join(K, d, `k${i}.json`))), hand = ['new1', 'new2', 'new3', 'new4', 'new5', 'new6', 'new7', 'new9'].map(f => join(K, f + '.json')), group = [0, 1].map(i => [...sets.filter((_, k) => k % 2 === i), ...hand.filter((_, k) => k % 2 === i)]);
  const all = async (www, tag) => { const o = await Promise.all(group.map((g, i) => run('node', [join(HERE, 'offline.cjs'), www, join(TMP, tag + i), ...g], { env: { ...process.env, NODE_PATH: process.env.NODE_PATH || '' } }))); const e = o.find(x => x.code); if (e) throw new Error(e.s.slice(-400)); return group.flatMap((_, i) => JSON.parse(fs.readFileSync(join(TMP, tag + i)))); };
  const [A, B] = await Promise.all([all(join(OLD, 'www'), 'a'), all(join(REPO, 'www'), 'b')]), S = {}, worse = []; let alone = [0, 0];
  A.forEach((a, i) => { const b = B[i], n = branch(a.q), s = S[n] ||= { n: 0, old: 0, new: 0 }; alone[0] += !bad(a.kind); alone[1] += !bad(b.kind); if (a.key == null) { if (!bad(a.kind) && String(a.ans) !== String(b.ans)) worse.push(b); return; } s.n++; const x = !bad(a.kind) && right(a), y = !bad(b.kind) && right(b); s.old += x; s.new += y; if (x && !y) worse.push(b); });
  for (const [n, s] of Object.entries(S)) say(s.new >= s.old, `offline, ${n}: ${s.n} problems, right before ${s.old}, now ${s.new}`);
  say(!worse.length, `offline: ${A.length} problems, answered on the phone before ${alone[0]}, now ${alone[1]}; right before and not now: ${worse.length}` + worse.slice(0, 8).map(w => `\n        ${w.q.slice(0, 90)} => ${w.ans}`).join(''));
  const q = (L, p) => { const t = L.map(x => x.ms).sort((a, b) => a - b); return t[Math.floor(t.length * p)]; }, o = q(A, .95), w = q(B, .95); say(w <= o * 1.25 + 2, `offline speed: 95 of 100 problems within ${o} ms before, ${w} ms now (middle ${q(A, .5)} and ${q(B, .5)})`);
  return { S, alone };
};
/* 3. what the phone has to load */
const size = (root, late) => { const page = fs.readFileSync(join(REPO, 'www/index.html'), 'utf8'); return fs.readdirSync(join(root, 'www')).filter(f => /^(sv|solver|arn|mathfmt|tutor-).*\.js$/.test(f) && late !== page.includes(f)).reduce((s, f) => s + gzipSync(fs.readFileSync(join(root, 'www', f))).length, 0) / 1024; };
const saved = () => { const S = JSON.parse(fs.readFileSync(join(K, 'engine/saved-answers.json'))); let n = 0, b = 0, o = 0; const t = performance.now(); for (const p of S) { const r = audit(p.steps); n += r.n; b += r.bad.length; o += owes(p.problem, p).length; } const ms = (performance.now() - t) / S.length; say(b <= 1 && !o, `saved real solutions: ${S.length}, ${n} equalities worked out again, ${b} flagged (1 is a known real fault), ${o} false reminders; ${ms.toFixed(2)} ms each`); };
saved(); // loaded with the page (a script tag in index.html) and loaded later, when a button asks for it
for (const [late, most, what] of [[false, 25, 'at start'], [true, 60, 'later, on demand']]) { const a = size(OLD, late), b = size(REPO, late); say(b <= a + most, `solver files loaded ${what}, compressed: ${a.toFixed(0)} KB before, ${b.toFixed(0)} KB now`); }
const small = [['sync.mjs', '--check'], ['plan.mjs', '3', '40'], ['plan.mjs', String(seed), '40'], ['state.mjs'], ['page.cjs', join(REPO, 'www'), String(seed)], ['shape.cjs', join(REPO, 'www'), String(seed), '40'], ['tutor.cjs', String(seed)], ['tutor-text.cjs'], ['tutor-real.cjs', join(K, 'engine/saved-answers.json')], ['draw.cjs', String(seed)], ['final.mjs', String(seed)], ['exam.cjs', join(REPO, 'www'), String(seed)], ['graph.cjs', join(REPO, 'www'), String(seed), '24'], ['pages.cjs', join(REPO, 'www'), String(seed)], ['grid.cjs', join(REPO, 'www'), String(seed), '40'], ['priv.cjs', join(REPO, 'www'), join(K, 'engine/saved-answers.json'), ...[0, 1, 2, 3].map(i => join(K, `k${i}.json`))]], more = small.map(() => null); let next = 0; // four at a time: none of them measures time
await Promise.all([0, 1, 2, 3].map(async () => { while (next < small.length) { const i = next++, [f, ...x] = small[i]; more[i] = await run('node', [join(HERE, f), ...x]); } })); small.forEach(([f], i) => say(!more[i].code, `${f}: ${more[i].s.trim().split('\n').pop().slice(0, 160)}`));
let off = null; await server(); try { off = await offline(); } catch (e) { say(false, 'offline: ' + e); }
if (print(REPO) !== was) say(false, 'the files changed while the gate was running');
const pass = { ok: !fail.length, print: was, base, at: new Date().toISOString(), seconds: Math.round((Date.now() - T0) / 1000), seed, off, lines }; fs.rmSync(TMP, { recursive: true, force: true });
fs.mkdirSync(join(KIT, 'engine/log'), { recursive: true }); fs.writeFileSync(join(KIT, 'engine/log', pass.at.replace(/[:.]/g, '-') + '.json'), JSON.stringify(pass, null, 1)); if (pass.ok) fs.writeFileSync(join(KIT, 'engine/passed.json'), JSON.stringify(pass, null, 1));
console.log(pass.ok ? `\nACCEPTED against ${base} in ${pass.seconds} s` : `\nNOT ACCEPTED: ${fail.length} stops`); process.exit(pass.ok ? 0 : 1);
