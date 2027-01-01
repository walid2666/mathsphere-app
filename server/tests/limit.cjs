// THREE FREE PROBLEMS A DAY, HOWEVER MANY SHEETS (Walid, 2027-01-01): what a pupil sees and what leaves the phone when a photographed sheet has more problems than are free.
//   node server/tests/limit.cjs [www] [pictures folder]      free: nothing leaves the computer. About half a minute.
const path = require('path'), W = path.resolve(process.argv[2] || path.join(__dirname, '../../www')), PIC = process.argv[3];
let bad = 0; const ok = (n, c, x) => { console.log((c ? 'ok    ' : 'STOP  ') + n + (c || x === undefined ? '' : ' · ' + JSON.stringify(x).slice(0, 700))); if (!c) bad++; };
const names = ['أحمد', 'سارة', 'ليلى', 'عمر', 'هدى', 'كريم', 'منى', 'يوسف'], ask = (n, i) => `اشترى ${names[i]} ${n + 2} كتب و${n + 5} أقلام من المكتبة ثم أهدى أخاه ${n} أقلام.\n(أ) كم قلمًا بقي معه؟\n(ب) كم شيئًا بقي معه في المجموع؟`;
const A = names.map((_, i) => ({ label: String(i + 1), text: ask(i + 3, i) })), B = names.slice(0, 2).map((_, i) => ({ label: String(i + 1), text: ask(i + 30, i) }));
(async () => {
  const a = await require('./app.cjs').open(W, { pictures: PIC, cc: 'eg', grade: 6 }), p = a.p; if (PIC) require('fs').mkdirSync(PIC, { recursive: true }); let sheet = A, lose = '';
  const pic = async n => { if (PIC) { await p.evaluate(() => document.querySelectorAll('.mw-mode-t,.sv-toast').forEach(e => e.remove())); await p.screenshot({ path: path.join(PIC, n + '.png') }); } };
  a.srv = q => q.task === 'read' ? { end: { problems: sheet.map(x => ({ ...x, maths: true, fig: false })), other: 0, arabic_digits: false } } : q.task === 'solve' ? { end: { problems: q.data.items.map((it, i) => it.problem === lose ? null : { i, problem: it.problem, ck: 'ok', steps: [{ t: 'بالطرح', m: '5 − 3 = 2' }], answer: '2' }).filter(Boolean), failed: q.data.items.map((it, i) => it.problem === lose ? { i, why: 'lost' } : null).filter(Boolean) } } : { error: 'failed', status: 502 };
  const photo = async () => { a.calls.length = 0; await p.evaluate(async () => { const c = document.createElement('canvas'); c.width = 600; c.height = 800; const g = c.getContext('2d'); g.fillStyle = '#eee'; g.fillRect(0, 0, 600, 800); Solver.solvePhoto(new File([await new Promise(f => c.toBlob(f, 'image/jpeg'))], 'p.jpg', { type: 'image/jpeg' })); }); await p.waitForTimeout(900); };
  const see = () => p.evaluate(() => ({ note: (document.querySelector('.sv-day-pick') || {}).innerText || '', say: (document.querySelector('.sv-cf-tag.say') || {}).innerText || '', on: [...document.querySelectorAll('.sv-cf-cb')].map(c => +c.checked).join(''), shut: [...document.querySelectorAll('.sv-cf-row')].map(r => +r.classList.contains('shut')).join(''), over: !!document.querySelector('.sv-day'), rest: [...document.querySelectorAll('.sv-rest li')].length, restSays: (document.querySelector('.sv-rest') || {}).innerText || '', restGo: !!document.querySelector('.sv-rest button'), left: MWDay.left(), day: (document.querySelector('.sv-day-l') || {}).textContent }));
  const go = async () => { await p.evaluate(() => document.querySelector('.sv-confirm .pbtn-exp.main').click()); await p.waitForFunction(() => Solver.last && Solver.mainOut.querySelector('.sv-actions'), { timeout: 20000 }); await p.waitForTimeout(900); }, sent = () => a.calls.filter(q => q.task === 'solve').flatMap(q => q.data.items.map(i => i.problem)), cb = n => p.evaluate(n => document.querySelectorAll('.sv-cf-cb')[n].click(), n);
  const fresh = () => p.evaluate(() => { MWMode.reset(); Solver.newPage(); });
  try {
    await photo(); let s = await see(); ok('the owner: every problem is ticked, no lock', s.on === '11111111' && !/1/.test(s.shut) && !s.note, s);
    await p.evaluate(() => MWMode.set(true)); await fresh(); await photo(); s = await see(); await pic('1-sheet');
    ok('a pupil: three are ticked, five stay in view with a lock', s.on === '11100000' && s.shut === '00011111', s); ok('said before solving: eight, three, payment', /: 8/.test(s.note) && /3 من 3/.test(s.note) && /اشتراك مدفوع، وسيتوفّر قريبًا/.test(s.note), s.note); ok('nothing is solved yet', !sent().length);
    await cb(5); s = await see(); ok('a locked one cannot be ticked, and why is said', s.on === '11100000' && /أزل علامة/.test(s.say), s); await p.evaluate(() => document.querySelectorAll('.sv-cf-row')[3].scrollIntoView({ block: 'center' })); await pic('2-locked');
    await cb(0); s = await see(); ok('one taken away: the locks open', s.on === '01100000' && !/1/.test(s.shut), s); await cb(5); s = await see(); ok('another one in its place', s.on === '01100100' && s.shut === '10011011', s);
    await go(); s = await see(); ok('only the three chosen ones are sent', JSON.stringify(sent()) === JSON.stringify([1, 2, 5].map(i => A[i].text)), sent()); ok('a question with parts is one problem', s.left === 0, s);
    ok('under the solution: the five that are left, and payment', s.rest === 5 && /اشتراك مدفوع، وسيتوفّر قريبًا/.test(s.restSays) && !s.restGo, s);
    await p.evaluate(() => document.querySelector('.sv-rest').scrollIntoView({ block: 'center' })); await pic('3-left');
    sheet = B; await photo(); s = await see(); ok('a second sheet: the message, and the photo is not even sent', s.over && !a.calls.length, [s, a.calls.length]); await pic('4-second');
    await p.evaluate(() => Solver.pickPhoto()); await p.waitForTimeout(200); ok('said before the camera opens', await p.evaluate(() => !document.querySelector('.ms-src') && !!document.querySelector('.sv-day')));
    // the next day
    await p.evaluate(() => MWMode.reset()); a.calls.length = 0; await p.evaluate(() => Solver.openHistory(0)); await p.waitForTimeout(600); s = await see(); ok('the next day, from the history: the five can be chosen from', s.rest === 5 && s.restGo, s);
    await p.evaluate(() => document.querySelector('.sv-rest button').click()); await p.waitForTimeout(600); s = await see(); ok('three of the five, without a new photo', s.on === '11100' && s.shut === '00011' && !a.calls.length, s);
    await cb(2); await go(); s = await see(); ok('two solved, one free is left, three remain', s.left === 1 && s.rest === 3 && s.restGo, s);
    sheet = A; await photo(); s = await see(); ok('the same sheet again: what was solved today is not ticked; one is', s.on.split('1').length === 2 && /محفوظ في السجل/.test(await p.evaluate(() => document.querySelector('.sv-confirm').innerText)), s);
    await p.evaluate(() => [...document.querySelectorAll('.sv-cf-acts button')][0].click()); s = await see(); ok('an added line does not pass the limit', s.on.split('1').length === 2 && s.shut.endsWith('1'), s);
    // no solution came
    await fresh(); sheet = B; lose = B[1].text; await photo(); s = await see(); ok('two on a sheet: both ticked, no lock, no talk of payment', s.on === '11' && !/1/.test(s.shut) && !/اشتراك/.test(s.note), s);
    await go(); s = await see(); ok('a problem without a solution is not counted', s.left === 2, s); lose = ''; await p.evaluate(() => [...document.querySelectorAll('.rq-b')].find(b => b.offsetParent || true).click()); await p.waitForTimeout(1200); s = await see(); ok('it is counted when its solution comes', s.left === 1, s);
    await fresh(); sheet = [...A.slice(0, 3), A[0]]; await photo(); s = await see(); ok('the same problem twice is one problem', !/1/.test(s.shut) && !/اشتراك/.test(s.note), s);
    await p.evaluate(() => { MWMode.set(false); Solver.newPage(); }); sheet = A; await photo(); s = await see(); ok('the owner again: no limit', s.on === '11111111' && !s.note, s);
    ok('no fault on the page', !a.errors.length, a.errors);
  } catch (e) { ok('the test ran to its end', false, String(e.stack || e)); }
  await a.close(); console.log(bad ? bad + ' STOP' : 'all right'); process.exit(bad ? 1 : 0);
})();
