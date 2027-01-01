// Runs lists of typed problems through the app's own solver in a browser, without a network. node offline.cjs <www> <out.json> <list.json>...
const { chromium } = require('playwright'), fs = require('fs'), http = require('http'), path = require('path'); const [W, OUT, ...LISTS] = process.argv.slice(2);
const T = { '.js': 'text/javascript; charset=utf-8', '.css': 'text/css', '.html': 'text/html' };
(async () => {
  const s = http.createServer((q, r) => { const f = path.join(W, path.normalize('/' + decodeURIComponent(q.url.split('?')[0]))); fs.readFile(f, (e, d) => { if (e) { r.statusCode = 404; return r.end(); } r.setHeader('content-type', T[path.extname(f)] || 'application/octet-stream'); r.end(d); }); }).listen(0, '127.0.0.1');
  await new Promise(z => s.once('listening', z)); const P = s.address().port, b = await chromium.launch(), out = [];
  try {
    const p = await b.newPage(), er = []; p.on('pageerror', e => er.push(String(e)));
    await p.route('**/T.html', r => r.fulfill({ contentType: 'text/html', body: '<!doctype html><html dir=rtl><head><meta charset=utf-8></head><body><section id=s class=screen></section></body>' })); await p.goto(`http://127.0.0.1:${P}/T.html`);
    for (const f of ['i18n.js', 'audio.js', 'solver.js', 'arn.js', 'svfix.js', 'svalg.js', 'svtask.js', 'svconic.js', 'svask.js', 'svtext.js', 'svpart.js', 'svar.js']) if (fs.existsSync(W + '/' + f)) await p.addScriptTag({ url: '/' + f });
    await p.evaluate(() => { Solver.mount(document.getElementById('s'), () => 'ar', () => {}); Solver.remember = () => {}; Solver.aiSolve = function () { this.last = { kind: 'AI' }; }; Solver.getSampler = async () => null; Solver.hintMode = false; });
    for (const l of LISTS) { const L = JSON.parse(fs.readFileSync(l)); out.push(...await p.evaluate(L => L.map(x => { const [q, key] = Array.isArray(x) ? x : [x], t = performance.now(); let r; try { Solver.last = null; Solver.input.value = q; Solver.run(); r = Solver.last || {}; } catch (e) { r = { kind: 'THROW', answer: String(e) }; } return { q, key, kind: r.kind, ans: r.answer, ms: +(performance.now() - t).toFixed(2) }; }), L)); }
    if (er.length) throw new Error('page: ' + er.slice(0, 3).join(' | ')); fs.writeFileSync(OUT, JSON.stringify(out));
  } finally { await b.close(); s.close(); }
})().catch(e => { console.error(String(e)); process.exit(1); });
