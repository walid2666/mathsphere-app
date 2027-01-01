// The update messages (www/upd.js) with an imitated phone: download line, «updating» screen before the page reopens, «updated» after it. node update.cjs [folder for pictures]
// The new version lies in another folder, as on a phone (files/upd/w<N>/), opened over file://.
const { chromium } = require('playwright'), fs = require('fs'), os = require('os'), path = require('path'), assert = require('assert');
const W = path.join(__dirname, '../../www'), SHOTS = process.argv[2], tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'upd-')), NEW = path.join(tmp, 'w2');
fs.symlinkSync(W, NEW);
const phone = NEW => { // what Updater.java offers to the page
  const S = window.P = { status: 'latest', checks: 0, applied: 0 };
  window.AndroidApp = { checkUpdate() { S.checks++; if (!location.href.includes('/w2/')) S.status = 'down:1/400'; }, updateStatus: () => S.status, applyUpdate() { S.applied++; location.href = 'file://' + NEW + '/index.html'; }, installUpdate() {}, webVersion: () => 1, version: () => '1', loadStore: () => '', saveStore() {} };
};
(async () => {
  const b = await chromium.launch({ args: ['--allow-file-access-from-files'] });
  try {
    for (const lang of ['ar', 'en']) {
      const c = await b.newContext({ viewport: { width: 390, height: 800 }, deviceScaleFactor: SHOTS ? 2 : 1 }), p = await c.newPage(), er = []; p.on('pageerror', e => er.push(String(e)));
      await c.addInitScript(phone, NEW);
      await c.addInitScript(lang => { const s = (k, v) => localStorage.getItem('mwk.' + k) || localStorage.setItem('mwk.' + k, v); s('wipe', '1'); s('lang', JSON.stringify(lang)); s('terms', '{"v":2,"t":1}'); s('profiles', JSON.stringify([{ id: 'p1', name: 'Test', age: 14, gender: 'boy', placed: true }])); }, lang);
      const shot = async n => SHOTS && p.screenshot({ path: path.join(SHOTS, `${lang}-${n}.png`) }), text = s => p.locator(s).innerText();
      await p.goto('file://' + W + '/index.html');
      await p.waitForSelector('.mw-upd.load', { timeout: 15000 }); await p.waitForSelector('.mw-splash', { state: 'detached' });
      await p.evaluate(() => { P.status = 'down:200/400'; }); await p.waitForFunction(() => document.querySelector('.mw-upd.load i').style.width === '50%'); await shot('1-download');
      // not in a lesson or a solution
      await p.evaluate(() => { App._s = App.screen; App.screen = 'solver'; }); await p.waitForSelector('.mw-upd', { state: 'detached' });
      await p.evaluate(() => { App.screen = App._s; }); await p.waitForSelector('.mw-upd.load');
      // ready: the message comes first, the page reopens only after it could be read
      await p.evaluate(() => { P.status = 'ready:2'; mwUpdateReady(2); }); await p.waitForSelector('.mw-upd.work'); const t0 = Date.now();
      assert.match(await text('.mw-upd.work'), lang === 'ar' ? /جارٍ تحديث التطبيق الآن/ : /Updating the app now/);
      await p.waitForTimeout(1500); assert.equal(await p.evaluate(() => P.applied), 0); await shot('2-updating');
      await p.waitForURL(u => u.href.includes('/w2/')); assert(Date.now() - t0 > 2500, 'the message was too short');
      await p.waitForSelector('.mw-upd.done'); assert.match(await text('.mw-upd.done'), lang === 'ar' ? /تم تحديث التطبيق/ : /has been updated/);
      await p.waitForSelector('.mw-splash', { state: 'detached' }); await shot('3-updated');
      await p.waitForSelector('.mw-upd', { state: 'detached', timeout: 9000 });
      // a normal start says nothing
      await p.reload(); await p.waitForTimeout(4500); assert.equal(await p.locator('.mw-upd').count(), 0);
      // later than 90 seconds after opening: a question, and its button goes through the same screen
      await p.evaluate(() => { const n = Date.now; Date.now = () => n() + 100e3; mwUpdateReady(2); }); await p.waitForSelector('.mw-upd.big'); await shot('4-question');
      await p.click('.mw-upd.big button.on'); await p.waitForSelector('.mw-upd.work');
      assert.deepEqual(er, []); console.log(lang, 'ok'); await c.close();
    }
  } finally { await b.close(); fs.rmSync(tmp, { recursive: true }); }
})().catch(e => { console.error(e); process.exit(1); });
