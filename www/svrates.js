/* The ratings of students on the owner's own phone (Walid, 2026-12-30: every rating must reach him): a line on Home with the count of new ones,
   and a list with the problem, the note and the solution the student saw. Does nothing without the trial code, which the server checks again. */
(function () {
  'use strict';
  if (!window.MWK_TRIAL || !window.App || !App.showHome) return;
  const SRV = 'https://mathsphere-api.walid26-tab.workers.dev/v1/ratings', KEY = 'mwk.ratesSeen', T = (ar, en) => App.lang === 'ar' ? ar : en;
  const el = (t, c, x) => { const n = document.createElement(t); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const seen = () => +localStorage.getItem(KEY) || 0, off = () => window.MWMode && MWMode.student();
  const ask = async q => { const s = new AbortController(), t = setTimeout(() => s.abort(), 12000); try { const r = await fetch(SRV + q, { headers: { 'x-trial': window.MWK_TRIAL }, cache: 'no-store', credentials: 'omit', referrerPolicy: 'no-referrer', signal: s.signal }); if (!r.ok) throw 0; return await r.json(); } finally { clearTimeout(t); } };
  let n = null, at = 0;
  const label = b => { b.textContent = '⭐ ' + T('تقييمات الطلاب', 'Student ratings'); if (n) b.append(el('span', 'mw-rates-n', T('جديد: ', 'New: ') + n)); };
  const count = async () => { if (Date.now() - at < 60000 || navigator.onLine === false) return; at = Date.now(); try { n = (await ask('?count&since=' + seen())).count; const b = document.querySelector('.mw-rates'); if (b) label(b); } catch (e) { at = 0; } };
  const home0 = App.showHome;
  App.showHome = function () {
    const r = home0.apply(this, arguments); if (off()) return r;
    const next = document.querySelector('#screen-home .mw-schchip'); if (!next) return r;
    const b = el('button', 'mw-schchip mw-rates'); b.type = 'button'; b.onclick = open; label(b); next.before(b); count(); return r;
  };
  async function open() {
    const old = seen(), sh = el('div', 'sv-sheet'), box = el('div', 'sv-sheet-box'), head = el('div', 'sv-sheet-head'), x = el('button', 'sv-chip', T('إغلاق', 'Close')), list = el('div', 'mw-rates-l', T('جارٍ التحميل…', 'Loading…'));
    x.type = 'button'; x.onclick = () => sh.remove(); sh.onclick = e => { if (e.target === sh) sh.remove(); }; sh.dir = T('rtl', 'ltr'); head.append(el('b', '', T('تقييمات الطلاب', 'Student ratings')), x); box.append(head, list); sh.append(box); document.body.append(sh);
    try {
      const d = await ask(''); list.textContent = ''; if (!d.count) list.textContent = T('لم تصل تقييمات بعد.', 'No ratings yet.');
      else list.append(el('p', '', T('المتوسط ', 'Average ') + d.avg.toFixed(1) + T(' من 10، وعدد التقييمات ', ' of 10, ratings: ') + d.count));
      d.last.forEach(r => {
        const w = el('div', 'mw-rates-r'), t = el('div'), say = (c, v) => { const p = el('p', c, v); p.dir = 'auto'; t.append(p); return p; };
        if (r.at > old) w.classList.add('new'); say('', r.q || T('(بلا نص)', '(no text)')); if (r.c) say('c', '✍️ ' + r.c);
        t.append(el('small', '', (r.at ? '\u2066' + new Date(r.at).toLocaleString('en-GB', { timeZone: 'Africa/Cairo', dateStyle: 'medium', timeStyle: 'short' }) + '\u2069' : r.day) + (r.w ? ' · ' + r.w : '')));
        if (r.s) { const b = el('button', 'sv-chip', T('عرض الحل', 'Show the solution')), s = el('p', 's'); b.type = 'button'; s.hidden = true; t.append(b, s);
          b.onclick = async () => { s.hidden = !s.hidden; b.textContent = s.hidden ? T('عرض الحل', 'Show the solution') : T('إخفاء الحل', 'Hide the solution'); if (s.textContent) return; s.textContent = '…'; try { s.textContent = (await ask('?id=' + encodeURIComponent(r.id))).s || '–'; } catch (e) { s.textContent = ''; s.hidden = true; b.textContent = T('عرض الحل', 'Show the solution'); } }; }
        w.append(el('b', '', r.n), t); list.append(w);
      });
      localStorage.setItem(KEY, String(Math.max(old, ...d.last.map(r => r.at)))); n = 0; at = Date.now(); const b = document.querySelector('.mw-rates'); if (b) label(b);
    } catch (e) { list.textContent = T('تعذّر فتح التقييمات. تحقّق من الإنترنت.', 'The ratings could not be opened. Check the connection.'); }
  }
})();
