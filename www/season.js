// MathSphere seasonal themes (bundled, offline): a season turns on and off by itself from the phone's date.
// Add an occasion = one entry in SEASONS (+ its CSS block body[data-season=<id>] in style.css).
// Control, strongest first:
//   1. preview (parents, Settings): localStorage mwk.season.preview = '<id>' shows it on any date
//   2. user switch (Settings "Seasonal decorations"): mwk.season.off = '1' hides every season
//   3. remote file <API>/data/season.json, cached in mwk.season.remote:
//      { "xmas": { "on": true | false, "from": "12-18", "to": "01-10" } }  on:false = never, on:true = now, else dates
//   4. the built-in dates below
(function () {
  const L5 = a => { const l = (window.App && App.lang) || 'ar', i = ['ar', 'en', 'fr', 'es', 'pt'].indexOf(l); return a[i < 0 ? 1 : i]; };
  const SEASONS = [
    { id: 'xmas', from: '12-20', to: '01-07',
      name: ['موسم الأعياد', 'Holiday season', 'Fêtes de fin d’année', 'Fiestas de fin de año', 'Festas de fim de ano'],
      hello: ['أعيادًا سعيدة', 'Happy holidays', 'Joyeuses fêtes', 'Felices fiestas', 'Boas festas'],
      chal: ['تحدّي الأعياد: 12 مسألة في 12 يومًا', 'Holiday challenge: 12 problems in 12 days', 'Défi des fêtes : 12 problèmes en 12 jours', 'Reto de las fiestas: 12 problemas en 12 días', 'Desafio das festas: 12 problemas em 12 dias'],
      snow: true, garland: true, ornament: true }
    // later, same shape: { id: 'ramadan', dates: { 2027: ['02-08', '03-09'] }, ... } (Hijri dates change every year)
  ];
  const get = k => { try { return localStorage.getItem('mwk.season.' + k); } catch (e) { return null; } };
  const set = (k, v) => { try { v == null ? localStorage.removeItem('mwk.season.' + k) : localStorage.setItem('mwk.season.' + k, v); } catch (e) {} };
  const remote = () => { try { return JSON.parse(get('remote') || '{}') || {}; } catch (e) { return {}; } };
  const md = d => String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const inRange = (t, a, b) => a <= b ? t >= a && t <= b : t >= a || t <= b; // ranges may cross the new year
  function rangeOf(s, d) {
    const r = remote()[s.id] || {};
    if (s.dates) { const y = s.dates[d.getFullYear()]; return y ? [r.from || y[0], r.to || y[1]] : null; }
    return [r.from || s.from, r.to || s.to];
  }
  function current(d = new Date()) {
    const pv = get('preview'); if (pv) { const s = SEASONS.find(x => x.id === pv); if (s) return s; }
    if (get('off') === '1') return null;
    for (const s of SEASONS) {
      const r = remote()[s.id] || {};
      if (r.on === false) continue;
      if (r.on === true) return s;
      const rg = rangeOf(s, d); if (rg && inRange(md(d), rg[0], rg[1])) return s;
    }
    return null;
  }
  // first day of the running season (for the 12-day challenge count)
  function startOf(s, d = new Date()) {
    const rg = rangeOf(s, d) || [s.from || '01-01'], [m, day] = rg[0].split('-').map(Number);
    let y = d.getFullYear(); const st = new Date(y, m - 1, day); if (st > d) st.setFullYear(y - 1); return st;
  }
  // remote switch: our server's /data/season.json (only when the app has a backend address); silent when offline
  function refresh() {
    let base = window.MWK_API || ''; try { if (!base && window.AndroidApp && AndroidApp.apiBase) base = AndroidApp.apiBase(); } catch (e) {}
    if (!base || !window.fetch) return;
    const ctl = window.AbortController ? new AbortController() : null; if (ctl) setTimeout(() => ctl.abort(), 5000);
    fetch(String(base).replace(/\/$/, '') + '/data/season.json', { cache: 'no-store', signal: ctl && ctl.signal })
      .then(r => r.ok ? r.json() : null).then(j => { if (j && typeof j === 'object') { const was = (current() || {}).id; set('remote', JSON.stringify(j)); if ((current() || {}).id !== was) apply(); } }).catch(() => {});
  }

  // ---------- decorations
  const svgNS = 'http://www.w3.org/2000/svg';
  const reduce = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  function garland() {
    const g = document.createElementNS(svgNS, 'svg'); g.setAttribute('class', 'ms-garland'); g.setAttribute('viewBox', '0 0 300 46'); g.setAttribute('preserveAspectRatio', 'none'); g.setAttribute('aria-hidden', 'true');
    const C = ['#ffcf6b', '#ff5a6e', '#ffe9b0', '#5fd39a'];
    let s = '<path d="M-5 4 Q 50 34 100 10 T 200 10 T 305 6" fill="none" stroke="#2c4a38" stroke-width="2"/>';
    for (let i = 0; i < 14; i++) { const x = i * 22 + 6, y = 4 + Math.abs(Math.sin(x / 100 * Math.PI)) * 20 * (x < 100 ? 1 : .8), c = C[i % 4];
      s += `<g class="ms-bulb" style="animation-delay:${(i % 5) * .4}s"><circle cx="${x}" cy="${y + 7}" r="7" fill="${c}" opacity=".25"/><ellipse cx="${x}" cy="${y + 7}" rx="3" ry="4.3" fill="${c}"/></g>`; }
    for (let i = 0; i < 5; i++) { const x = 28 + i * 62, y = 6 + Math.abs(Math.sin(x / 100 * Math.PI)) * 20 * (x < 100 ? 1 : .8); s += `<path transform="translate(${x} ${y + 14}) scale(.55)" d="M0 -9 l2.6 5.6 6.1.6-4.6 4.1 1.3 6L0 4.3l-5.4 3 1.3-6-4.6-4.1 6.1-.6z" fill="#f3d58f" opacity=".9"/><line x1="${x}" y1="${y + 4}" x2="${x}" y2="${y + 9}" stroke="#d9b56a88" stroke-width=".8"/>`; }
    g.innerHTML = s; return g;
  }
  function pine() {
    const p = document.createElementNS(svgNS, 'svg'); p.setAttribute('class', 'ms-pine'); p.setAttribute('viewBox', '0 0 120 60'); p.setAttribute('aria-hidden', 'true');
    let s = '<path d="M0 10 Q60 22 118 6" stroke="#3a2a17" stroke-width="2.5" fill="none"/>';
    for (let i = 0; i < 26; i++) { const x = 4 + i * 4.4, y = 10 + Math.sin(i / 26 * Math.PI) * 8; s += `<path d="M${x} ${y} l-6 ${10 + (i % 3) * 3} M${x} ${y} l6 ${8 + (i % 2) * 4}" stroke="${i % 2 ? '#1f5a3b' : '#2c7a50'}" stroke-width="2" stroke-linecap="round"/>`; }
    s += '<circle cx="44" cy="28" r="6" fill="#a3192b"/><circle cx="42" cy="26" r="1.6" fill="#fff8"/><circle cx="74" cy="30" r="5" fill="#d9b56a"/><circle cx="72" cy="28" r="1.3" fill="#fff8"/>';
    p.innerHTML = s; return p;
  }
  // two quiet Christmas trees in the lower corners, behind the cards (Walid 2026-12-21: richer, but never over the text). Static SVG; only the tiny lights twinkle (CSS, paused when idle)
  function tree(side) {
    const t = document.createElementNS(svgNS, 'svg'); t.setAttribute('class', 'ms-tree ms-tree-' + side); t.setAttribute('viewBox', '0 0 120 170'); t.setAttribute('aria-hidden', 'true');
    const L = ['#ffcf6b', '#ff5a6e', '#ffe9b0', '#5fd39a'];
    let s = '<defs><linearGradient id="msTg' + side + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2f8a5a"/><stop offset="1" stop-color="#0f3d29"/></linearGradient></defs>';
    s += '<rect x="53" y="146" width="14" height="20" rx="2" fill="#5a3a1e"/>';
    [[60, 22, 26, 58], [60, 44, 38, 92], [60, 70, 50, 128], [60, 98, 58, 152]].forEach(([cx, top, hw, bot], i) => { s += `<path d="M${cx} ${top} L${cx + hw} ${bot} Q${cx} ${bot - 8} ${cx - hw} ${bot} Z" fill="url(#msTg${side})" stroke="#d9b56a55" stroke-width="1"/>`; });
    s += '<path d="M24 92 Q60 104 96 88 M14 128 Q60 142 106 122" stroke="#d9b56a99" stroke-width="1.6" fill="none"/>';
    [[36, 94], [52, 98], [70, 97], [86, 92], [24, 128], [44, 134], [64, 135], [84, 130], [100, 125], [46, 64], [74, 66], [60, 50]].forEach(([x, y], i) => { const c = L[i % 4]; s += `<g class="ms-bulb" style="animation-delay:${(i % 5) * .5}s"><circle cx="${x}" cy="${y}" r="5" fill="${c}" opacity=".22"/><circle cx="${x}" cy="${y}" r="2.2" fill="${c}"/></g>`; });
    s += '<path d="M60 4 l4.2 9 9.8 1-7.3 6.6 2.1 9.6L60 25.3l-8.8 4.9 2.1-9.6L46 14l9.8-1z" fill="#f3d58f" stroke="#fff4c8" stroke-width=".8"/>';
    t.innerHTML = s; return t;
  }
  function trees() { const w = document.createElement('div'); w.className = 'ms-trees'; w.setAttribute('aria-hidden', 'true'); w.append(tree('a'), tree('b')); return w; }
  function ornament(size) {
    const w = document.createElement('div'); w.className = 'ms-swing'; w.setAttribute('aria-hidden', 'true');
    w.innerHTML = '<div class="ms-orn" style="--s:' + size + 'px"><div class="ms-glow"></div><div class="ms-hook"></div><div class="ms-cap"></div><div class="ms-ball"><div class="ms-band ms-b1"></div><div class="ms-band"></div><div class="ms-band ms-b2"></div></div><div class="ms-shine"></div></div>';
    return w;
  }
  // snow: one fixed layer, drawn only while the splash, the picker or a home screen is on screen
  let cv = null, ctx = null, fl = [], W = 0, H = 0, run = false, snowT0 = 0, snowDone = false; const SNOW_MS = 30000; // Walid 2026-12-21: snow falls for 30 s after opening, then stops for good
  const visible = () => !document.body.classList.contains('mw-ovl') && !!document.querySelector('.mw-splash, #screen-profiles:not(.hidden), .mw-screen.stu:not(.hidden), .mw-screen.kid:not(.hidden)');
  function size() { if (!cv) return; const d = window.devicePixelRatio || 1; W = innerWidth; H = innerHeight; cv.width = W * d; cv.height = H * d; ctx.setTransform(d, 0, 0, d, 0, 0); if (!fl.length) for (let i = 0; i < 60; i++) fl.push({ x: Math.random() * W, y: Math.random() * H, r: Math.random() * 1.8 + .6, v: Math.random() * .5 + .25, p: Math.random() * 6 }); }
  function tick() {
    if (!run) return;
    const age = performance.now() - snowT0; if (age > SNOW_MS) { snowDone = true; snow(false); return; }
    const on = !document.hidden && visible(); cv.style.display = on ? '' : 'none';
    if (!on || document.body.classList.contains('mw-idle')) { tick.t = 0; setTimeout(tick, 700); return; } // idle: flakes stay still, nothing redrawn
    const now = performance.now(), k = Math.min(4, (now - (tick.t || now - 16.7)) / 16.7); tick.t = now; // same speed at any frame rate
    ctx.clearRect(0, 0, W, H); const still = reduce();
    for (const f of fl) { if (!still) { f.y += f.v * k; f.p += .01 * k; f.x += Math.sin(f.p) * .3 * k; if (f.y > H + 4) { f.y = -4; f.x = Math.random() * W; } } ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, 7); ctx.fillStyle = `rgba(255,255,255,${(.3 + f.r / 5) * Math.min(1, (SNOW_MS - age) / 4000)})`; ctx.fill(); }
    if (still) setTimeout(tick, 1000); else requestAnimationFrame(tick);
  }
  function snow(on) {
    if (on && snowDone) return;
    if (on && !snowT0) snowT0 = performance.now();
    if (on && !cv) { cv = document.createElement('canvas'); cv.className = 'ms-snow'; cv.setAttribute('aria-hidden', 'true'); ctx = cv.getContext('2d'); document.body.appendChild(cv); size(); addEventListener('resize', size); }
    if (on && !run) { run = true; tick(); }
    if (!on && cv) { run = false; cv.remove(); cv = null; fl = []; removeEventListener('resize', size); }
  }
  function apply() {
    const s = current(), b = document.body; if (!b) return s;
    if (s) b.dataset.season = s.id; else delete b.dataset.season;
    snow(!!(s && s.snow));
    // repaint the open screen so its decorations follow
    try { if (window.App) { if (App.screen === 'profiles' && App.renderProfiles) App.renderProfiles(); else if (App.screen === 'home' && App.showHome) App.showHome(); } } catch (e) {}
    return s;
  }
  window.MWSeason = {
    SEASONS, current, apply, refresh, garland, pine, ornament, trees, startOf, text: L5,
    off: () => get('off') === '1', setOff(v) { set('off', v ? '1' : null); apply(); },
    preview: () => get('preview'), setPreview(id) { set('preview', id || null); apply(); }
  };
  const boot = () => { const s = current(); if (s) document.body.dataset.season = s.id; snow(!!(s && s.snow)); setTimeout(refresh, 1500); };
  if (document.body) boot(); else document.addEventListener('DOMContentLoaded', boot);
})();
