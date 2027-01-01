// Lesson drawings and activities (MWActs): rendered pictures with measurements drawn over them, and small labs in the important lessons.
// The pictures are static .webp files; the labs are plain SVG, redrawn only when the student touches something: no timers, no render loop, nothing runs in the background.
(function () {
  const el = (t, c, x) => { const n = document.createElement(t); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (c, x, on) => { const b = el('button', c, x); b.type = 'button'; b.onclick = on; return b; };
  const D = Math.PI / 180, f1 = n => +n.toFixed(1), pt = (x, y, r, a) => [f1(x + r * Math.cos(a * D)), f1(y - r * Math.sin(a * D))];
  // sector from angle a to angle b (degrees, anticlockwise)
  const sec = (x, y, r, a, b) => { if (b - a >= 359.9) return `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`; const p = pt(x, y, r, a), q = pt(x, y, r, b); return `M${x} ${y}L${p}A${r} ${r} 0 ${b - a > 180 ? 1 : 0} 0 ${q}Z`; };
  const arc = (x, y, r, a, b) => { const p = pt(x, y, r, a), q = pt(x, y, r, b); return `M${p}A${r} ${r} 0 ${b - a > 180 ? 1 : 0} 0 ${q}`; };
  const rnd = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
  let uid = 0;
  const svg = (w, h, inner, label) => { const d = el('div', 'la-pic'); d.innerHTML = `<svg viewBox="0 0 ${w} ${h}" role="img">${inner}</svg>`; if (label) d.firstChild.setAttribute('aria-label', label); return d; };
  const rg = (id, stops, more) => `<radialGradient id="${id}" ${more || ''}>${stops.map(s => `<stop offset="${s[0]}" stop-color="${s[1]}"/>`).join('')}</radialGradient>`;
  const lg = (id, stops, more) => `<linearGradient id="${id}" ${more || 'x1="0" y1="0" x2="0" y2="1"'}>${stops.map(s => `<stop offset="${s[0]}" stop-color="${s[1]}"/>`).join('')}</linearGradient>`;
  // an equation as separate tokens, so Arabic and digits never reorder; [a, b] is a fraction
  const eq = (box, toks, ar) => { box.textContent = ''; box.className = 'la-eq'; box.dir = ar ? 'rtl' : 'ltr'; toks.forEach(k => { if (Array.isArray(k)) { const f = el('span', 'la-fr'); f.append(el('i', '', k[0]), el('i', '', k[1])); box.appendChild(f); } else box.appendChild(el('span', '', k)); }); };
  const num = v => { v = String(v).replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[٫,]/g, '.').replace(/[°\s]/g, ''); return v === '' ? NaN : +v; };

  const BASE = 'lessons/pics/', OUT = t => /[\u0600-\u06FF]/.test(t) ? '\u2067' + t + '\u2069' : t;
  // measurements drawn over a rendered picture; coordinates are in a 320-wide frame. Ops: l line, v arrow, p polygon, a angle arc, q right angle, t text, c dot
  const ops = (L, c) => L.map(z => {
    const k = z[z.length - 1], two = d => `<path class="lu" d="${d}"/><path class="lo ${k}" d="${d}"/>`;
    if (z[0] === 'l') return two(`M${z[1]} ${z[2]}L${z[3]} ${z[4]}`);
    if (z[0] === 'y' || z[0] === 'p') { const d = 'M' + z[1].map((n, i) => n + (i % 2 ? (i < z[1].length - 1 ? 'L' : '') : ' ')).join('') + (z[0] === 'p' ? 'Z' : ''); return z[0] === 'p' ? `<path class="lf ${k}" d="${d}"/>` : two(d); }
    if (z[0] === 'v') { const [, x, y, X, Y] = z, a = Math.atan2(Y - y, X - x), h = 9, e = [X - h * .8 * Math.cos(a), Y - h * .8 * Math.sin(a)], w = r => f1(X - h * Math.cos(a + r)) + ' ' + f1(Y - h * Math.sin(a + r)); return two(`M${x} ${y}L${f1(e[0])} ${f1(e[1])}`) + `<path class="lh ${k}" d="M${X} ${Y}L${w(.45)}L${w(-.45)}Z"/>`; }
    if (z[0] === 'a') { const [, x, y, X1, Y1, X2, Y2, r] = z, p = Math.atan2(Y1 - y, X1 - x), q = Math.atan2(Y2 - y, X2 - x); let d = q - p; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; return two(`M${f1(x + r * Math.cos(p))} ${f1(y + r * Math.sin(p))}A${r} ${r} 0 0 ${d > 0 ? 1 : 0} ${f1(x + r * Math.cos(q))} ${f1(y + r * Math.sin(q))}`); }
    if (z[0] === 'q') { const [, x, y, X1, Y1, X2, Y2, r] = z, u = (X, Y) => { const n = Math.hypot(X - x, Y - y); return [(X - x) / n * r, (Y - y) / n * r]; }, a = u(X1, Y1), b = u(X2, Y2); return two(`M${f1(x + a[0])} ${f1(y + a[1])}L${f1(x + a[0] + b[0])} ${f1(y + a[1] + b[1])}L${f1(x + b[0])} ${f1(y + b[1])}`); }
    if (z[0] === 'c') return `<circle class="lc ${k}" cx="${z[1]}" cy="${z[2]}" r="${z[3]}"/>`;
    if (z[0] === 't') return `<text class="${k}" x="${z[1]}" y="${z[2]}" text-anchor="middle">${OUT(c.tx(z[3]))}</text>`;
    return '';
  }).join('');
  const frame = (o, inner, label) => { const d = el('div', 'la-pic la-ph'); d.innerHTML = `<svg viewBox="0 0 ${o.w} ${o.h}" role="img"><image href="${BASE + o.img}.webp" width="${o.w}" height="${o.h}"/>${inner}</svg>`; d.firstChild.setAttribute('aria-label', label || ''); return d; };
  // each calculation in a caption (kept between U+2066 and U+2069) is one box, so it moves whole to the next line instead of breaking in the middle
  const cap = t => {
    const p = el('p', 'la-cap'), m = x => el('span', 'la-cm', x.slice(1, x.indexOf('\u2069')));
    // a calculation stays whole and keeps the punctuation mark after it on the same line
    String(t).replace(/(\u2066[^\u2069]{34,}\u2069)\.$/, '$1').split(/(\u2066[^\u2069]*\u2069[.،؛:؟)»]*)/).forEach(x => {
      if (x[0] !== '\u2066') { if (x) p.appendChild(document.createTextNode(x)); return; }
      const c = m(x), q = x.slice(x.indexOf('\u2069') + 1);
      if (!q || x.length > 40) { p.appendChild(c); if (q) p.appendChild(document.createTextNode(q)); return; }
      const w = el('span', 'la-cw'); w.appendChild(c); w.appendChild(document.createTextNode(q)); p.appendChild(w);
    }); return p;
  };
  function photo(o, c) { c.box.append(frame(o, ops(o.o || [], c), c.tx(o.cap || ''))); if (o.cap) c.box.appendChild(cap(c.tx(o.cap))); }
  function gallery(o, c) {
    const g = el('div', 'la-gal'), ask = c.T('كم زاويته؟', 'What angle?');
    o.items.forEach(it => { const b = btn('la-card', null, () => { b.classList.toggle('on'); ans.textContent = b.classList.contains('on') ? it.a : ask; }), ans = el('i', '', ask); b.append(frame(it, ops(it.o, c), c.tx(it.n)), el('b', '', c.tx(it.n)), ans); g.appendChild(b); });
    c.box.append(el('p', 'la-say', c.tx(o.say)), g);
  }

  // ---------- paper activity: fold a disc 1, 2, 3 times, then fill the table
  function fold(o, c) {
    const u = 'la' + (++uid), P = [[0, 360], [0, 180], [0, 90], [45, 90]]; let s = `<defs>${lg(u + 'p', [[0, '#fffaf0'], [1, '#dccfb4']], 'x1="0" y1="0" x2="1" y2="1"')}</defs>`;
    P.forEach((p, i) => {
      const x = 42 + i * 79, y = 50, R = 34; if (i) s += `<path d="${sec(x, y, R, 0, 360)}" fill="none" stroke="var(--a-mut)" stroke-width=".9" stroke-dasharray="3 3"/>`;
      s += `<path d="${sec(x + 1.5, y + 2.5, R, ...p)}" fill="#000" opacity=".3"/><path d="${sec(x, y, R, ...p)}" fill="url(#${u}p)" stroke="#a08c5f" stroke-width="1"/>`;
      if (i > 1) s += `<path d="M${x} ${y}L${pt(x, y, R, p[1])}" stroke="#fff" stroke-width="2.4"/><path d="M${x} ${y}L${pt(x, y, R, p[0])}" stroke="#8a7748" stroke-width="1.6"/>`;
      if (i < 3) { const a = [0, 90, 45][i], q = pt(x, y, i ? R : R, a), z = i ? [x, y] : pt(x, y, R, 180); s += `<path d="M${z}L${q}" stroke="#c0392b" stroke-width="1.5" stroke-dasharray="4 3"/>`; }
      s += `<circle cx="${x}" cy="${y}" r="2" fill="#5c4c26"/><text x="${x}" y="104" text-anchor="middle">${c.T(['القرص', 'طية واحدة', 'طيتان', 'ثلاث طيات'], ['The disc', '1 fold', '2 folds', '3 folds'])[i]}</text>`;
    });
    // folding order follows the reading direction
    const pic = svg(320, 112, s, c.T('خطوات طي القرص', 'How to fold the disc'));
    const ol = el('ol', 'la-steps'); c.tx(o.steps).forEach(x => ol.appendChild(el('li', '', x)));
    const t = el('table', 'la-tab'), h = el('tr'); c.T(['عدد الطيات', 'الكسر من القرص', 'زاوية القطاع', 'مساحته (سم²)'], ['Folds', 'Fraction', 'Angle', 'Area (cm²)']).forEach(x => h.appendChild(el('th', '', x))); t.appendChild(h);
    const cells = []; [1, 2, 3].forEach(k => { const tr = el('tr'), fr = el('td'), F = el('span', 'la-fr'); F.append(el('i', '', '1'), el('i', '', String(2 ** k))); fr.appendChild(F); tr.append(el('td', '', String(k)), fr);
      [[360 / 2 ** k, .01, c.T('زاوية القطاع', 'Angle')], [Math.PI * o.r * o.r / 2 ** k, .6, c.T('المساحة', 'Area')]].forEach(z => { const td = el('td'), i = el('input'); i.inputMode = 'decimal'; i.autocomplete = 'off'; i.setAttribute('aria-label', z[2] + ' ' + k); i.placeholder = '؟'; if (c.en) i.placeholder = '?'; i.oninput = () => i.classList.remove('ok', 'no'); td.appendChild(i); tr.appendChild(td); cells.push([i, z]); }); t.appendChild(tr); });
    const msg = el('p', 'la-msg'); msg.setAttribute('role', 'status');
    const chk = btn('sbtn la-go', c.T('تحقّق من إجاباتي', 'Check my answers'), () => { let ok = 0, blank = 0; cells.forEach(([i, z]) => { const v = num(i.value); i.classList.remove('ok', 'no'); if (isNaN(v)) { blank++; return; } const y = Math.abs(v - z[0]) <= z[1]; ok += y; i.classList.add(y ? 'ok' : 'no'); });
      msg.className = 'la-msg ' + (ok === 6 ? 'ok' : ''); msg.textContent = ok === 6 ? c.tx(o.end) : blank ? c.T('أكمل الخانات الفارغة أولًا.', 'Fill in the empty boxes first.') : c.T('راجع الخانات الحمراء: اقسم 360° ومساحة القرص على العدد نفسه.', 'Look again at the red boxes: divide 360° and the disc area by the same number.'); });
    c.box.append(el('p', 'la-say', c.tx(o.say)), pic, ol, el('p', 'la-say', c.tx(o.ask)), t, chk, msg);
  }

  // ---------- slider row
  const slider = (name, min, max, step, val, show, on) => { const w = el('label', 'la-sl'), i = el('input'), v = el('b'); i.type = 'range'; i.min = min; i.max = max; i.step = step; i.value = val; const up = () => { v.textContent = show(+i.value); i.style.setProperty('--p', (i.value - min) / (max - min) * 100 + '%'); }; i.oninput = () => { up(); on(+i.value); }; w.append(el('span', '', name), i, v); up(); w.set = x => { i.value = x; up(); on(+i.value); }; return w; };

  // ---------- garden sprinkler: change angle and radius, watch the watered sector
  function sweep(o, c) {
    const u = 'la' + (++uid), X = 160, Y = 122, K = 14.5, R = rnd(31); let r = o.r, a = o.a, drops = [];
    for (let i = 0; i < 260; i++) drops.push([Math.sqrt(R()), R(), .6 + R() * 1.1]);
    const pic = svg(320, 244, `<defs>${rg(u + 'w', [[0, '#9fe0ff'], [1, '#4db4f0']], `gradientUnits="userSpaceOnUse" cx="${X}" cy="${Y}" r="120"`)}</defs><image href="${BASE}lawn.webp" width="320" height="244"/><circle class="z" cx="${X}" cy="${Y}" fill="none" stroke="#f3f0df" stroke-width="1.200" stroke-dasharray="5 5" opacity=".75"/><path class="w" fill="url(#${u}w)" fill-opacity=".42" stroke="#d8f3ff" stroke-width="1.600"/><g class="d" fill="#dff4ff"></g><path class="a" fill="none" stroke="#ffd66b" stroke-width="4" stroke-linecap="round"/><path class="t" fill="none" stroke="#fff" stroke-width="1.600"/><line class="j" stroke="#eafaff" stroke-width="2.500" stroke-linecap="round" opacity=".9"/><g class="la-tx"><text class="q" text-anchor="middle"></text><text class="n" text-anchor="middle"></text></g><circle class="h" r="8" fill="#ffd66b" stroke="#5b4308" stroke-width="2"/><circle class="hh" r="22" fill="transparent"/>`, c.T('رشاش يروي قطاعًا دائريًا', 'A sprinkler watering a sector'));
    const q = s => pic.querySelector(s), set = (n, m) => { for (const k in m) n.setAttribute(k, m[k]); };
    const e1 = el('div'), e2 = el('div'), msg = el('p', 'la-msg'); msg.setAttribute('role', 'status'); let won = false, first = true;
    const draw = () => {
      const P = r * K, b = pt(X, Y, P, a), A = Math.PI * r * r * a / 360, L = Math.PI * r * a / 180;
      set(q('.z'), { r: P }); set(q('.w'), { d: sec(X, Y, P, 0, a) }); set(q('.a'), { d: a >= 360 ? sec(X, Y, P, 0, 360) : arc(X, Y, P, 0, a) }); set(q('.t'), { d: a >= 360 ? '' : arc(X, Y, 24, 0, a) }); set(q('.j'), { x1: X, y1: Y, x2: b[0], y2: b[1] }); set(q('.h'), { cx: b[0], cy: b[1] }); set(q('.hh'), { cx: b[0], cy: b[1] });
      q('.d').innerHTML = drops.slice(0, Math.max(10, Math.round(260 * a / 360 * Math.min(1, r / 6)))).map(d => { const p = pt(X, Y, 16 + (P - 20) * d[0], a * d[1]); return `<circle cx="${p[0]}" cy="${p[1]}" r="${f1(d[2])}" opacity=".75"/>`; }).join('');
      const m = pt(X, Y, a < 50 ? 50 : 38, a / 2); set(q('.q'), { x: m[0], y: m[1] + 4 }); q('.q').textContent = a + '°'; set(q('.n'), { x: X + P / 2 + 4, y: Y + 17 }); q('.n').textContent = c.T('نق', 'r') + ' = ' + r;
      if (!c.en) { q('.n').textContent = '\u2067نق = ' + r + '\u2069'; }
      eq(e1, [c.T('المساحة', 'Area'), '=', [a, 360], '×', 'π', '×', r + '²', '≈', c.T('\u2067' + A.toFixed(1) + (c.ae ? ' m²' : ' م²') + '\u2069', A.toFixed(1) + ' m²')], !c.en);
      eq(e2, [c.T('طول القوس', 'Arc'), '=', [a, 360], '×', '2', '×', 'π', '×', r, '≈', c.T('\u2067' + L.toFixed(1) + ' م\u2069', L.toFixed(1) + ' m')], !c.en);
      const hit = Math.abs(A - o.goal) <= 1; if (first) { first = false; return; }
      if (hit) { won = true; msg.className = 'la-msg ok'; msg.textContent = c.T(`أحسنت! رويت ${o.goal} م² تقريبًا. هل تستطيع الوصول إلى المساحة نفسها بنصف قطر آخر؟`, `Well done! You watered about ${o.goal} m². Can you get the same area with another radius?`); }
      else if (!won) msg.textContent = ''; else { won = false; msg.className = 'la-msg'; msg.textContent = ''; }
    };
    const sa = slider(c.T('زاوية الدوران', 'Turning angle'), 10, 360, 5, a, v => v + '°', v => { a = v; draw(); }), sr = slider(c.T('مدى الماء', 'Water reach'), 3, 8, .5, r, v => c.T('\u2067' + v + ' م\u2069', v + ' m'), v => { r = v; draw(); });
    const hh = q('.hh'); hh.style.touchAction = 'none'; hh.style.cursor = 'grab';
    hh.onpointerdown = e => { hh.setPointerCapture(e.pointerId); e.preventDefault(); };
    hh.onpointermove = e => { if (!hh.hasPointerCapture(e.pointerId)) return; const b = pic.firstChild.getBoundingClientRect(), k = 320 / b.width; let z = Math.atan2(Y - (e.clientY - b.top) * k, (e.clientX - b.left) * k - X) / D; if (z < 0) z += 360; z = Math.round(z / 5) * 5; if (Math.abs(z - a) > 180) return; sa.set(Math.max(10, Math.min(360, z))); };
    draw();
    const ch = el('p', 'la-ask', c.T(`التحدي: اجعل الرشاش يروي ${o.goal} م² تقريبًا.`, `Challenge: make the sprinkler water about ${o.goal} m².`));
    c.box.append(el('p', 'la-say', c.tx(o.say)), pic, sa, sr, e1, e2, ch, msg);
  }

  // ---------- cut a sector into thin slices and lay them head to tail: nearly a rectangle, l/2 by r
  function slices(o, c) {
    const R = 150, th = o.l / o.r / D, X = 236, Y = 176, W = 320; let n = 8, laid = false;
    const pic = svg(W, 206, `<path class="la-ghost" d="${sec(X, Y, R, 90 - th / 2, 90 + th / 2)}"/><g class="s"></g><g class="k la-tx"></g>`, c.T('شرائح القطاع مرتبة على شكل مستطيل', 'Slices of the sector laid out as a rectangle'));
    const S = pic.querySelector('.s'), K = pic.querySelector('.k'), res = el('div'), ar = !c.en, iso = t => ar ? '\u2067' + t + '\u2069' : t;
    const pos = () => {
      const w = th / n, cw = 2 * R * Math.sin(w / 2 * D), x0 = 78 - (n / 2 - .5) * cw / 2;
      [...S.children].forEach((p, i) => { const j = Math.floor(i / 2), up = i % 2 === 0; p.style.transform = laid ? `translate(${f1(x0 + (up ? j : j + .5) * cw)}px,${up ? Y : Y - R}px) rotate(${up ? 0 : 180}deg)` : `translate(${X}px,${Y}px) rotate(${f1(-th / 2 + (i + .5) * w)}deg)`; });
      const half = o.l / 2 / o.r * R, l = 78 - half / 2, r = 78 + half / 2;
      K.innerHTML = `<text x="${X}" y="16" text-anchor="middle" class="g">${iso(c.T('ل', 'l') + ' = ' + o.l)}</text><text x="${X + 60}" y="142" text-anchor="middle">${iso(c.T('نق', 'r') + ' = ' + o.r)}</text>` + (laid ? `<path class="la-dim" d="M${f1(l)} ${Y + 12}H${f1(r)}M${f1(l)} ${Y + 8}v8M${f1(r)} ${Y + 8}v8"/><text x="78" y="${Y + 27}" text-anchor="middle" class="g">${iso('½ ' + c.T('ل', 'l') + ' = ' + o.l / 2)}</text><text x="16" y="105" text-anchor="middle" transform="rotate(-90 16 105)">${iso(c.T('نق', 'r') + ' = ' + o.r)}</text>` : '');
      go.textContent = laid ? c.T('أعد تجميع القطاع', 'Put the sector back') : c.T('قُصّ الشرائح ورتّبها', 'Cut and lay out the slices');
      if (laid) eq(res, [c.T('المساحة', 'Area'), '≈', '½', c.T('ل', 'l'), '×', c.T('نق', 'r'), '=', o.l / 2, '×', o.r, '=', o.l * o.r / 2, c.T('سم²', 'cm²')], ar); else { res.textContent = ''; res.className = ''; }
    };
    const build = () => { const w = th / n; S.innerHTML = Array.from({ length: n }, (_, i) => `<path class="la-s${i % 2}" d="${sec(0, 0, R, 90 - w / 2, 90 + w / 2)}"/>`).join(''); pos(); };
    const go = btn('sbtn la-go', '', () => { laid = !laid; pos(); });
    const N = [4, 6, 8, 12, 16, 24], sl = slider(c.T('عدد الشرائح', 'Number of slices'), 0, N.length - 1, 1, 2, v => N[v], v => { n = N[v]; build(); });
    build(); c.box.append(el('p', 'la-say', c.tx(o.say)), pic, sl, go, res, el('p', 'la-ask', c.tx(o.ask)));
  }

  // ---------- small interactive lab: movable points and sliders over a coordinate plane or a picture. The labs themselves are in acts-labs.js
  function lab(o, c) {
    const L = window.MWLabs && MWLabs[o.id]; if (!L) throw 0; const D0 = L(c, { eq, f1, sec, arc, pt, num, el, btn, slider, svg, BASE, OUT });
    c.box.append(el('p', 'la-say', c.T(...D0.say))); if (D0.build) return D0.build(c.box);
    const W = 320, V = D0.view || [-6, 6, -4, 4], k = W / (V[1] - V[0]), H = f1((V[3] - V[2]) * k), X = x => f1((x - V[0]) * k), Y = y => f1((V[3] - y) * k), S = { ...(D0.s || {}) }, P = D0.pts || {};
    const g = { X, Y, k, H, W,
      line: (a, b, q) => `<path class="ll ${q || ''}" d="M${X(a[0])} ${Y(a[1])}L${X(b[0])} ${Y(b[1])}"/>`,
      full: (A, B, C, q) => { const p = []; [V[0], V[1]].forEach(x => { if (Math.abs(B) > 1e-9) { const y = -(A * x + C) / B; if (y >= V[2] - 1e-9 && y <= V[3] + 1e-9) p.push([x, y]); } }); [V[2], V[3]].forEach(y => { if (Math.abs(A) > 1e-9) { const x = -(B * y + C) / A; if (x > V[0] + 1e-9 && x < V[1] - 1e-9) p.push([x, y]); } }); return p.length > 1 ? g.line(p[0], p[p.length - 1], q) : ''; },
      vec: (a, b, q) => { const x = X(a[0]), y = Y(a[1]), u = X(b[0]), v = Y(b[1]), n = Math.hypot(u - x, v - y); if (n < 4) return ''; const t = Math.atan2(v - y, u - x), h = Math.min(11, n * .6), w = r => f1(u - h * Math.cos(t + r)) + ' ' + f1(v - h * Math.sin(t + r)); return `<path class="ll ${q || ''}" d="M${x} ${y}L${f1(u - h * .8 * Math.cos(t))} ${f1(v - h * .8 * Math.sin(t))}"/><path class="lh ${q || ''}" d="M${u} ${v}L${w(.42)}L${w(-.42)}Z"/>`; },
      poly: (p, q) => `<path class="lf ${q || ''}" d="M${p.map(z => X(z[0]) + ' ' + Y(z[1])).join('L')}Z"/>`,
      circ: (x, y, r, q) => `<circle class="ll ${q || ''}" cx="${X(x)}" cy="${Y(y)}" r="${f1(r * k)}"/>`,
      dot: (x, y, q, r) => `<circle class="lc ${q || ''}" cx="${X(x)}" cy="${Y(y)}" r="${r || 4.5}"/>`,
      ang: (x, y, r, a, b, q) => `<path class="ll ${q || ''}" d="${arc(X(x), Y(y), r, a, b)}"/>`,
      // a label never leaves the frame: it moves inwards at the sides and to the other side of its point at the top and bottom
      txt: (x, y, t, q, dx, dy) => { t = String(t); dy = dy || 0; const hw = Math.min(W / 2, 3.8 * t.replace(/[\u2066-\u2069]/g, '').length + 3); let u = X(x) + (dx || 0), v = Y(y) + dy + 4; if (v < 12 || v > H - 3) v = Y(y) - dy + 4; u = Math.max(hw, Math.min(W - hw, u)); v = Math.max(12, Math.min(H - 3, v)); return `<text class="${q || ''}" x="${f1(u)}" y="${f1(v)}" text-anchor="middle">${OUT(t)}</text>`; } };
    let grid = ''; if (D0.grid) { const st = D0.grid, no = D0.nolab; for (let x = Math.ceil(V[0] / st) * st; x <= V[1] + 1e-9; x += st) grid += `<path class="${Math.abs(x) < 1e-9 ? 'ax' : 'gr'}" d="M${X(x)} 0V${H}"/>` + (no || Math.abs(x) < 1e-9 || x <= V[0] || x >= V[1] ? '' : `<text class="tk" x="${X(x)}" y="${f1(Math.min(H - 3, Y(0) + 12))}" text-anchor="middle">${OUT2(x)}</text>`); for (let y = Math.ceil(V[2] / st) * st; y <= V[3] + 1e-9; y += st) grid += `<path class="${Math.abs(y) < 1e-9 ? 'ax' : 'gr'}" d="M0 ${Y(y)}H${W}"/>` + (no || Math.abs(y) < 1e-9 || y <= V[2] || y >= V[3] ? '' : `<text class="tk" x="${f1(X(0) - 9)}" y="${f1(Y(y) + 3.5)}" text-anchor="middle">${OUT2(y)}</text>`); }
    function OUT2(n) { n = Math.round(n * 100) / 100; return c.en ? String(n).replace('-', '−') : (c.arn ? '\u2067' : '\u2066') + String(n).replace('-', '−') + '\u2069'; }
    const pic = svg(W, H, (D0.img ? `<image href="${BASE + D0.img}.webp" width="${W}" height="${H}"/>` : '') + grid + (D0.bg ? D0.bg(g) : '') + '<g class="dy"></g>' + Object.keys(P).map(n => `<g class="hd" data-n="${n}"><circle r="22" fill="transparent"/><circle class="hk" r="8"/></g>`).join(''), c.T(...D0.say)); pic.classList.add('la-lab'); if (D0.img) pic.classList.add('la-ph');
    const dy = pic.querySelector('.dy'), out = el('div'), msg = el('p', 'la-msg'); msg.setAttribute('role', 'status'); let first = true;
    const up = () => { for (const n in P) { const h = pic.querySelector(`.hd[data-n="${n}"]`); h.setAttribute('transform', `translate(${X(P[n][0])} ${Y(P[n][1])})`); } const r = D0.draw(g, S, P); dy.innerHTML = r.s; out.textContent = ''; (r.eq || []).forEach(t => { const d = el('div'); eq(d, t, !c.en && (c.arn || /[\u0621-\u064A]/.test(JSON.stringify(t)))); out.appendChild(d); });
      if (D0.goal && !first) { const ok = D0.goal.test(S, P); msg.className = 'la-msg' + (ok ? ' ok' : ''); msg.textContent = ok ? c.T(...D0.goal.ok) : ''; } first = false; };
    pic.querySelectorAll('.hd').forEach(h => { const n = h.dataset.n; h.style.touchAction = 'none'; h.style.cursor = 'grab'; h.onpointerdown = e => { h.setPointerCapture(e.pointerId); e.preventDefault(); }; h.onpointermove = e => { if (!h.hasPointerCapture(e.pointerId)) return; const b = pic.firstChild.getBoundingClientRect(), q = W / b.width, st = D0.snap || 1; let x = (e.clientX - b.left) * q / k + V[0], y = V[3] - (e.clientY - b.top) * q / k; x = Math.max(V[0], Math.min(V[1], Math.round(x / st) * st)); y = Math.max(V[2], Math.min(V[3], Math.round(y / st) * st)); if (D0.on) [x, y] = D0.on(n, x, y, P, S); x = Math.round(x * 1000) / 1000; y = Math.round(y * 1000) / 1000; if (x !== P[n][0] || y !== P[n][1]) { P[n] = [x, y]; up(); } }; });
    c.box.append(pic); const SL = {}; (D0.sl || []).forEach(z => { S[z.k] = z.v; c.box.append(SL[z.k] = slider(c.T(...z.n), z.min, z.max, z.step, z.v, z.show || OUT2, v => { S[z.k] = v; if (D0.lim) { D0.lim(S); D0.sl.forEach(q => { if (+SL[q.k].querySelector('input').value !== S[q.k]) SL[q.k].set(S[q.k]); }); } up(); })); }); up(); c.box.append(out);
    if (D0.goal) c.box.append(el('p', 'la-ask', c.T(...D0.goal.ask)), msg); else if (D0.ask) c.box.append(el('p', 'la-ask', c.T(...D0.ask)));
  }

  const KIND = { photo: 0, gallery: ['🎨', 'شاهد وخمّن', 'Look and guess'], fold: ['✂️', 'نشاط عملي', 'Hands-on activity'], sweep: ['🖐️', 'جرّب بنفسك', 'Try it yourself'], slices: ['🖐️', 'اكتشف القانون', 'Discover the rule'], lab: ['🖐️', 'جرّب بنفسك', 'Try it yourself'] }, FN = { photo, gallery, fold, sweep, slices, lab };
  // the UAE books print unit symbols in Latin letters
  const QU = s => s.replace(/(?<![\u0621-\u0652])(كجم|سم|م(?=[²³]))(?![\u0621-\u0652])/g, u => ({ 'كجم': 'kg', 'سم': 'cm', 'م': 'm' })[u]).replace(/محور السينات/g, 'المحور x').replace(/الجزء المقطوع/g, 'المقطع y').replace(/معامل التمدد/g, 'معامل القياس').replace('عندما يكون المعامل', 'عندما يكون معامل القياس').replace('المستقيم الحدي', 'المستقيم الحدودي').replace('المتداخلتان', 'المتحالفتان').replace(/النقط(?![\u0621-\u0652])/g, 'النقاط').replace('حجري نرد', 'مكعبي أعداد').replace(/^المتوسط(?= )/, 'الوسط الحسابي').replace('حول المتوسط', 'حول الوسط الحسابي').replace('ومعياره', 'ومقداره').replace(/\((−?\d+),[ \u00a0](−?\d+)\)/g, '($1 , $2)');
  const LU = s => s.replace(/(?<![\u0621-\u0652])(كجم|سم|م(?=[²³]))(?![\u0621-\u0652])/g, u => ({ 'كجم': 'kg', 'سم': 'cm', 'م': 'm' })[u]).replace(/محور السينات/g, 'المحور x').replace(/^الدورة$/, 'الفترة').replace('ودورتها', 'وفترتها').replace(/(^|[ و])المعيار(?= =|$|[ :،])/, '$1المقدار').replace(/معياره(?![\u0621-\u0652])/g, 'مقداره').replace(/معيارها(?![\u0621-\u0652])/g, 'مقدارها').replace('منحنى الجيب', 'منحنى sine').replace('قيمة الجيب', 'قيمة sine').replace('والجيب موجب', 'وقيمة sine موجبة').replace('المتداخلتان', 'الداخليتان في جهة واحدة');
  function act(o, tx, arn, g) {
    if (!o || !FN[o.t]) return null;
    const en = tx({ ar: 'ar', en: 'en' }) !== 'ar', box = el('div', 'la la-' + o.t), c = { box, tx, en, ae: /^ae-/.test(g || ''), T: (a, e) => en ? e : typeof a !== 'string' ? a : /^ae-/.test(g || '') ? LU(a) : /^qa-/.test(g || '') ? QU(a) : a, arn: !!arn, V: (a, e) => en || !arn ? e : a }, k = KIND[o.t]; box.dir = en ? 'ltr' : 'rtl';
    if (k) { const h = el('div', 'la-head'); h.appendChild(el('span', 'ls-kind la-kind', k[0] + ' ' + c.T(k[1], k[2]))); if (window.MWNew) h.appendChild(MWNew.badge('acts')); box.appendChild(h); }
    if (o.h && o.t !== 'photo') box.appendChild(el('h4', 'la-h', tx(o.h)));
    try { FN[o.t](o, c); } catch (e) { return null; }
    return box;
  }
  // ---------- which lesson gets what: lessons/acts/<country>-<grade>.js, loaded with the first lesson of that grade
  const ver = ((document.currentScript || {}).src || '').replace(/^[^?]*/, ''), LD = {}, load = src => LD[src] || (LD[src] = new Promise(r => { const s = document.createElement('script'); s.src = src + ver; s.onload = () => r(1); s.onerror = () => { delete LD[src]; r(0); }; document.head.appendChild(s); }));
  const HAS = window.MWK_ACTS = window.MWK_ACTS || {};
  window.MWActs = {
    act, load,
    // called by the lesson page for every section; fills the slot once the grade's file is there
    sec(e, o, sys, host, tx) {
      if (!e || !e.id || !o.h) return; const own = e.acts, /* a year of an international system brings its activities with its lessons */ g = own ? '' : (/^(sa|kw|ae|qa|ib)-/.test(e.id) ? '' : sys === 'gov' ? 'eg-' : '?') + e.id.replace(/-t\d.*$/, ''); if (!own && !(window.MWK_ACTS_IDX || {})[g]) return;
      const en = tx({ ar: 'ar', en: 'en' }) !== 'ar', t = v => v == null ? '' : typeof v === 'object' ? (en ? v.en : v.ar) || v.en || '' : String(v), slot = el('div', 'la-slot'); host.appendChild(slot);
      (own ? Promise.resolve() : load('lessons/acts/' + g + '.js')).then(() => { const M = own || (HAS[g] || {})[e.id] || {}, Z = e.sections || []; let L = M[o.h.en] || []; if (o === Z[0]) for (const h in M) if (!Z.some(q => q.h && q.h.en === h)) L = L.concat(M[h]); /* a renamed heading does not lose its drawing */ const put = () => L.forEach(z => { const w = act(z, t, g.startsWith('eg-') ? e.arn : z.n, g); w && slot.appendChild(w); }); return L.some(z => z.t === 'lab') ? load('acts-labs.js').then(put) : put(); });
    }
  };
})();
