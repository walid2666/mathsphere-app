/* Usage statistics without names (Walid 2026-12-30: who uses the app, and where).
   Sent to the MathSphere server: GROUPS and COUNTS only. School year, student or parent, app language, "first time today / this week / this month / ever",
   days since the first use, app version, Android version, phone make, minutes of use, and how often each part was opened.
   Never: a name, photo, age, school, city, problem text, or any number that marks a phone or a person. "First time today" is worked out here on the phone,
   so the server only adds to totals. The random number of a report exists only so that a report that arrives twice is counted once.
   Light: no timers while the app is used; one small request after opening and at most one every 30 minutes when the app is left. Without internet it waits.
   Settings › Parents only turns it off. Nothing is counted before the terms (version 2, which say this) are accepted, nor outside the Android app. */
(function () {
  'use strict';
  const App = window.App, A = window.AndroidApp; if (!App) return;
  const URL = window.MWK_USAGE_TEST || 'https://mathsphere-api.walid26-tab.workers.dev/v1/use', KEY = 'mwk.usage', TERMS = 2;
  const get = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } };
  const real = !!(window.MWK_USAGE_TEST || (A && A.versionCode));
  let st = get(KEY, {}), timer = 0, busy = false, touched = 0;
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} };
  const on = () => real && !st.off && (get('mwk.terms', {}).v || 0) >= TERMS;
  const day = (t = Date.now()) => { const d = new Date(t); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  const noon = d => new Date(d + 'T12:00').getTime(), week = d => { const t = new Date(d + 'T12:00'); t.setDate(t.getDate() - (t.getDay() + 1) % 7); return day(t.getTime()); }; // weeks start on Saturday
  const rid = () => [...crypto.getRandomValues(new Uint8Array(12))].map(b => b.toString(16).padStart(2, '0')).join('');

  const roll = () => { if (st.cur) { (st.q = st.q || []).push(st.cur); st.q = st.q.slice(-10); st.cur = null; } };
  const cur = () => { const d = day(); if (st.cur && st.cur.d !== d) roll(); return st.cur || (st.cur = { id: rid(), d, s: 0, h: [], u: [], c: {} }); };
  const add = (k, n = 1) => { if (!on()) return; const c = cur().c; if (c[k] || Object.keys(c).length < 60) c[k] = Math.min(500, (c[k] || 0) + n); };

  // which "first time" this is: d day, w week, m month, n ever; and how many days ago the first use was
  function mark(k) {
    const d = day(), o = (st.seen = st.seen || {})[k] = st.seen[k] || {}, f = (o.f ? '' : 'n') + (o.d === d ? '' : 'd') + (o.w === week(d) ? '' : 'w') + (o.m === d.slice(0, 7) ? '' : 'm');
    if (!f) return null; o.f = o.f || d; o.d = d; o.w = week(d); o.m = d.slice(0, 7);
    return { f, a: Math.max(0, Math.round((noon(d) - noon(o.f)) / 864e5)) };
  }
  function make() { // only the make of the phone, worked out from the model name the browser gives; the model itself is not sent
    const m = (/Android [\d.]+; ([^;)]+?)(?: Build|\)|;)/.exec(navigator.userAgent) || [])[1] || '';
    const L = [['Samsung', /^(SM|GT|SC)-|samsung/i], ['Oppo', /^(CPH|OPPO|P[A-Z]{3}\d0)/i], ['Realme', /^RMX|realme/i], ['Vivo', /^(V\d{4}|vivo|I\d{4})/i], ['Infinix', /infinix/i], ['Tecno', /tecno/i], ['itel', /itel/i], ['Honor', /honor|^[A-Z]{3}-N[XL]\d/i], ['Huawei', /huawei|^[A-Z]{3}-(L|AL|LX|TL)\w+/i], ['Xiaomi', /xiaomi|redmi|poco|^mi |^M\d{4}|^2\d{3,}/i], ['Nokia', /nokia|^TA-/i], ['Motorola', /^moto|^XT\d/i], ['OnePlus', /oneplus|^(CPH|NE|LE|KB)2\d{3}$/i], ['Google', /pixel/i], ['Lenovo', /lenovo|^TB/i]];
    return (L.find(x => x[1].test(m)) || ['?'])[0];
  }
  const ver = f => { try { return A ? String(A[f]()) : ''; } catch (e) { return ''; } };
  async function visit() {
    const p = App.profile; if (!p || !on()) return;
    const me = mark(p.id), ph = mark('$'), h = new Date().getHours(), c = cur(), H = st.hrs && st.hrs[0] === c.d ? st.hrs : (st.hrs = [c.d]);
    if (!H.includes(h, 1)) { H.push(h); c.h.push(h); }
    if (ph) c.p = Object.assign(c.p || {}, { a: ph.a, f: ((c.p || {}).f || '') + ph.f });
    if (me) {
      const u = { f: me.f, a: me.a, l: App.lang, r: ['mother', 'father'].includes(p.role) ? 'parent' : !p.role || p.role === 'student' ? 'student' : 'other' }; c.u.push(u);
      const ids = App.profiles.map(x => x.id); Object.keys(st.seen).forEach(k => { if (k !== '$' && !ids.includes(k)) delete st.seen[k]; });
      if (u.r !== 'student') u.y = u.g = 'ليس طالبًا'; else try { const y = App.yearInfo && await App.yearInfo(p); if (y) { u.y = y.year; u.g = y.stage.split(':')[0].trim(); } } catch (e) {}
    }
    if (me || ph) save();
    if (me || ph || (st.q && st.q.length)) later(12000);
  }
  const later = ms => { clearTimeout(timer); timer = setTimeout(send, ms); };
  async function send(leaving) {
    if (busy || !on() || navigator.onLine === false) return;
    if (st.cur) { const c = st.cur; if (c.u.length || c.p || c.s || c.h.length || Object.keys(c.c).length) roll(); }
    st.q = (st.q || []).filter(r => Date.now() - noon(r.d) < 7 * 864e5); if (!st.q.length) return;
    busy = true; save(); // the ids are kept first: if the answer is lost, the same reports go again and are counted once
    const stop = new AbortController(), t = setTimeout(() => stop.abort(), 10000), r = st.q.slice();
    try {
      const x = await fetch(URL, { method: 'POST', headers: { 'content-type': 'text/plain' }, keepalive: leaving === true, credentials: 'omit', referrerPolicy: 'no-referrer', signal: stop.signal,
        body: JSON.stringify({ v: ver('version'), w: +ver('webVersion') || 0, o: +(/Android (\d+)/.exec(navigator.userAgent) || [])[1] || 0, b: make(), r }) });
      if (x.ok || x.status === 400) { st.q = (st.q || []).filter(q => !r.some(o => o.id === q.id)); st.last = Date.now(); save(); }
    } catch (e) {} finally { clearTimeout(t); busy = false; }
  }

  // minutes of use: the time between touches, at most two minutes each (reading a page); no timer runs
  const tick = most => { const n = Date.now(); if (touched && on()) { const c = cur(); c.s = Math.min(43200, c.s + Math.min(most, Math.max(0, Math.round((n - touched) / 1000)))); } touched = n; };
  ['pointerdown', 'keydown'].forEach(e => addEventListener(e, () => { if (!App.profile) return; if (!touched) touched = Date.now(); else if (Date.now() - touched > 1000) tick(120); }, { passive: true, capture: true }));
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) { touched = 0; visit(); return; }
    tick(30); touched = 0; if (!on() || !st.cur) return;
    if (Date.now() - (st.last || 0) > 30 * 60e3) send(true); else save();
  });
  addEventListener('online', () => { if ((st.q || []).length) later(5000); });

  // what is opened. Each wrapper only adds one to a counter in memory.
  const wrap = (o, k, f) => { const g = o && o[k]; if (typeof g !== 'function') return; o[k] = function () { try { f.apply(this, arguments); } catch (e) {} return g.apply(this, arguments); }; };
  wrap(App, 'showHome', () => { if (!st.off) setTimeout(visit, 0); });
  let part = '';
  const opened = k => { if (k !== part) { part = k; add('part:' + k); } };
  wrap(App, 'show', n => { if (n === 'solver') opened('solve'); else if (n === 'home') part = ''; });
  wrap(App, 'openFarm', () => add('part:story')); wrap(App, 'kidLessons', (y, id) => { if (!id) opened('learn'); });
  wrap(window.Adv, 'go', t => { if (/^(learn|practice|cards|daily|duel|mist|plan|exam|me)$/.test(t)) opened(t); });
  wrap(window.Adv, 'open', t => { if (/^(learn|practice|cards|daily|duel|mist|plan|exam|me)$/.test(t)) opened(t); });
  let last = '', sol = null;
  wrap(window.Adv, 'richLesson', L => { const t = L && L.title && (typeof L.title === 'string' ? L.title : L.title.ar || L.title.en); if (!t || t === last) return; last = t; add('lesson:' + String(t).replace(/\s+/g, ' ').trim().slice(0, 70)); });
  wrap(window.Adv, 'egxResult', function () { if (this.egx && !this.egx.saved) add('exam'); }); wrap(window.Adv, 'finishExam', function () { if (this.ex && !this.ex.done) add('mock'); });
  wrap(window.Solver, 'actionBar', function () { if (this.last && this.last !== sol && !this._rateAt) add('solve'); sol = this.last; });
  wrap(window.Solver, 'pickPhoto', () => add('photo')); wrap(window.Solver, 'openBoard', () => add('part:board'));
  wrap(window.MWTools, 'open', k => add(k ? 'tool:' + k : 'part:tools')); wrap(window.MWGames, 'open', k => add(k ? 'game:' + k : 'part:games'));
  wrap(window.MWSims, 'open', () => add('part:sim')); wrap(window.MWKAR, 'open', () => add('part:ar'));

  // the switch in Settings (parents): off = nothing is counted or sent, and what was waiting on the phone is deleted
  const T = (...a) => a[Math.max(0, ['ar', 'en', 'fr', 'es', 'pt'].indexOf(App.lang))] || a[1], el = (t, c, x) => { const n = document.createElement(t); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const set0 = App.showSettings; App.showSettings = function () {
    const r = set0.apply(this, arguments), body = document.querySelector('#screen-settings .mw-body'), first = body && body.querySelector('.mw-btn.danger'), g = first && first.parentNode; if (!g || g.querySelector('.us-row')) return r;
    const row = el('div', 'mw-set us-row'), name = T('إحصاءات الاستخدام بلا أسماء', 'Usage statistics without names', 'Statistiques d’utilisation sans noms', 'Estadísticas de uso sin nombres', 'Estatísticas de utilização sem nomes'), l = el('span', '', name + ' '), b = el('button', 'mw-switch');
    if (window.MWNew) l.append(MWNew.badge('usage')); b.type = 'button'; b.append(el('i')); b.setAttribute('role', 'switch'); b.setAttribute('aria-label', name);
    const paint = () => { b.classList.toggle('on', !st.off); b.setAttribute('aria-checked', String(!st.off)); }; paint();
    b.onclick = () => { if (window.MWNew) MWNew.seen('usage'); clearTimeout(timer); st = st.off ? {} : { off: 1 }; save(); paint(); if (!st.off) visit(); };
    row.append(l, b); g.insertBefore(row, first);
    g.insertBefore(el('small', 'mw-set-n', T('نعدّ فقط: السنة الدراسية، والدولة والمحافظة تقريبًا، ونوع الهاتف، وما يُفتح من أقسام. لا اسم ولا صورة ولا مدرسة.', 'We only count: the school year, the approximate country and region, the kind of phone, and which parts are opened. No name, photo or school.', 'Nous comptons seulement : la classe, le pays et la région approximatifs, le type de téléphone et les parties ouvertes. Ni nom, ni photo, ni école.', 'Solo contamos: el curso, el país y la región aproximados, el tipo de teléfono y las partes que se abren. Sin nombre, foto ni colegio.', 'Contamos apenas: o ano escolar, o país e a região aproximados, o tipo de telemóvel e as partes abertas. Sem nome, fotografia nem escola.')), first);
    return r;
  };
  window.MWUsage = { state: () => st, send, visit, count: k => add(k) };
})();
