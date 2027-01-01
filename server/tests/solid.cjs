// THE SOLIDS OF svsolid.js, in a browser: what is drawn is measured and compared with numbers worked out here in another way. Other numbers every time.
//   node server/tests/solid.cjs [www] [seed] [n] [pictures folder]      free: nothing leaves the computer
const fs = require('fs'), path = require('path'), { chromium } = require('playwright');
const W = path.resolve(process.argv[2] || path.join(__dirname, '../../www')), SEED = +(process.argv[3] || 5), N = +(process.argv[4] || 40), PIC = process.argv[5];
let bad = 0; const ok = (n, c, x) => { console.log((c ? 'ok    ' : 'STOP  ') + n + (c || x === undefined ? '' : ' · ' + JSON.stringify(x).slice(0, 1200))); if (!c) bad++; };
const inPage = ([SEED, N, ROUND]) => {
  let S = SEED * 7919 + ROUND * 104729; const R = () => (S = (S * 1103515245 + 12345) % 2147483648) / 2147483648, I = (a, b) => a + Math.floor(R() * (b - a + 1)), pick = L => L[I(0, L.length - 1)], out = [], svgs = [];
  const still = MWSolid.still; window.whys = new Map(); MWSolid.still = (...a) => { const p = still(...a); if (!p) whys.set(a[0], MWSolid.why); return p; };
  const near = (a, b, t = 2e-3) => Math.abs(a - b) <= t * (1 + Math.abs(b)), langs = ['ar', 'en', 'fr', 'es', 'pt'];
  // what every picture has to keep: whole numbers of places, letters inside the sheet, no letter on another one, small file
  const page = (p, what) => {
    const e = []; if (!p) return [what + ': ' + [...whys.values()].pop()]; if (/NaN|Infinity|undefined/.test(p.svg)) e.push('a number could not be worked out'); if (p.svg.length > 120 * 1024) e.push('the file is ' + Math.round(p.svg.length / 1024) + ' KB');
    const h = document.createElement('div'); h.style.cssText = `position:absolute;left:0;top:0;width:${p.w}px;height:${p.h}px`; h.innerHTML = p.svg; document.body.append(h); const z = h.getBoundingClientRect();
    const T = [...h.querySelectorAll('text')].map(t => { const b = t.getBoundingClientRect(); return { t: t.textContent, g: t.dataset.g || t.textContent, l: b.left - z.left, r: b.right - z.left, u: b.top - z.top + b.height * .22, d: b.bottom - z.top - b.height * .22 }; }); h.remove();
    for (const t of T) if (t.l < -1 || t.r > p.w + 1 || t.u < -1 || t.d > p.h + 1) e.push('outside the sheet: ' + t.t);
    T.forEach((a, i) => T.slice(i + 1).forEach(b => { const x = Math.min(a.r, b.r) - Math.max(a.l, b.l), y = Math.min(a.d, b.d) - Math.max(a.u, b.u); if (x > 2 && y > 2) e.push(`«${a.t}» on «${b.t}»`); }));
    return e.map(x => what + ': ' + x);
  };
  const simpson = (f, a, b, n = 2000) => { let s = 0; const h = (b - a) / n; for (let i = 0; i <= n; i++) s += f(a + i * h) * (i === 0 || i === n ? 1 : i % 2 ? 4 : 2); return s * h / 3; };
  const radii = svg => { const d = /data-g="ring"/.test(svg) && /<path d="([^"]+)"[^>]*data-g="ring"/.exec(svg)[1]; return d.split('M').filter(Boolean).map(l => { const P = l.replace('Z', '').split('L').map(q => q.split(' ').map(Number)), x = P.map(q => q[0]), y = P.map(q => q[1]); return [(Math.max(...x) - Math.min(...x)) / 2, (Math.max(...y) - Math.min(...y)) / 2]; }); };
  for (let i = 0; i < N; i++) {
    const a = I(0, 3), b = a + I(1, 5), c = I(1, 4), k = pick([1, 2, .5]);
    const F = pick([[x => c, `${c}`], [x => k * x + c, `${k}x + ${c}`], [x => c + Math.sqrt(x), `${c} + √x`], [x => c * Math.exp(-x / 3) + 1, `${c}e^(−x/3) + 1`], [x => c + 1 + Math.sin(x), `${c + 1} + sin x`], [x => (x - a) * (b - x) + c, `(x − ${a})(${b} − x) + ${c}`], [x => c + 2 / (x + 1), `${c} + 2/(x + 1)`]]), q = pick([0, 0, .25, .5, .8]), low = x => q * F[0](x) * (pick.s ? 1 : 1);
    const axis = pick(['x', 'y']), at = pick([0, 0, -1, 2, -2.5]), side = pick([1, 1, -1]), lang = langs[i % 5], u = a + (b - a) * pick([.3, .5, .6]), v = axis, ring = q > 0;
    const Z = { axis, at, a, b, side, out: F[0], in: ring ? low : () => 0, ring, zone: { top: { t: `${axis === 'x' ? 'y' : 'x'} = ${F[1].replace(/x/g, v)}` }, low: { t: `${axis === 'x' ? 'y' : 'x'} = ${q}(${F[1].replace(/x/g, v)})` } }, cut: { u } }, name = `turned ${i} (${axis}, ${F[1]}, ${q}, line ${at}, side ${side}, ${lang})`;
    const p = MWSolid.still(Z, { part: 'solid', lang }), s = MWSolid.still(Z, { part: 'section', lang }); out.push(...page(p, name), ...page(s, name + ' section')); if (!p || !s) continue; if (i < 8) svgs.push(p.svg, s.svg); const t = p.solid9, n = t.out.length - 1;
    if (t.axis !== axis || t.at !== at || !near(t.a, a) || !near(t.b, b)) out.push(name + ': axis or ends ' + [t.axis, t.at, t.a, t.b]); const wrong = t.out.findIndex((r, j) => { const x = a + (b - a) * j / n; return !near(r, F[0](x)) || !near(t.in[j], ring ? low(x) : 0); }); if (wrong >= 0) out.push(name + ': radius at place ' + wrong);
    const V = Math.PI * simpson(x => F[0](x) ** 2 - (ring ? low(x) ** 2 : 0), a, b); if (!near(t.vol, V, 1e-3)) out.push(name + `: holds ${t.vol}, has to hold ${V}`); if (!near(t.cut.R, F[0](u)) || !near(t.cut.r, ring ? low(u) : 0)) out.push(name + ': the radii of the cross-section');
    const G = radii(s.svg); if (G.length !== (ring ? 2 : 1) || G.some(g => Math.abs(g[0] - g[1]) > .6) || ring && Math.abs(G[1][0] / G[0][0] - low(u) / F[0](u)) > .01) out.push(name + ': the ring on the picture ' + JSON.stringify(G)); for (const g of ['outer', 'cut', ...(ring ? ['inner'] : [])]) if (!(t.dots[g] > 200)) out.push(name + ': hardly to be seen: ' + g);
    if (!/data-g="axis"/.test(p.svg) || !/data-g="R"/.test(p.svg) || !/data-g="section"/.test(p.svg) || ring && !/data-g="r"/.test(p.svg)) out.push(name + ': axis or radius not drawn');
  }
  // the section of a body: its area from the formula of the school book
  const polygon = (n, s) => n * s * s / (4 * Math.tan(Math.PI / n));
  for (let i = 0; i < N; i++) {
    const n = I(3, 8), s = I(2, 6), r = I(2, 6), h = I(3, 9), t = h * pick([.25, .4, .5, .7]), unit = pick(['', 'cm']), r0 = r * .5;
    const [S9, A] = pick([[{ body: 'pyramid', n, side: s, h }, polygon(n, s) * (1 - t / h) ** 2], [{ body: 'prism', n, side: s, h }, polygon(n, s)], [{ body: 'cone', r, h }, Math.PI * (r * (1 - t / h)) ** 2], [{ body: 'cylinder', r, h }, Math.PI * r * r], [{ body: 'cylinder', r, h, r0 }, Math.PI * (r * r - r0 * r0)], [{ body: 'frustum', R: r + 2, r, h }, Math.PI * (r + 2 - 2 * t / h) ** 2], [{ body: 'cuboid', l: s, w: n, h }, s * n], [{ body: 'sphere', r: h / 2 }, Math.PI * (h * h / 4 - (t - h / 2) ** 2)], [{ body: 'hemisphere', r: h }, Math.PI * (h * h - t * t)]]);
    const Q = { ...S9, unit, cut: { at: t }, show: pick([undefined, ['slant', 'height', 'side', 'radius', 'diagonal']]) }, lang = langs[i % 5], name = `body ${i} ${JSON.stringify(Q)} ${lang}`, p = MWSolid.still(Q, { lang }), q = MWSolid.still(Q, { lang, part: 'section' }); out.push(...page(p, name), ...page(q, name + ' section')); if (i < 9 && p && q) svgs.push(p.svg, q.svg);
    if (q && !near(q.solid9.area, A, 2.5e-3)) out.push(name + `: the section has ${q.solid9.area}, has to have ${A}`); const plain = { ...S9, unit }; out.push(...page(MWSolid.still(plain, { lang }), name + ' alone'));
  }
  for (let i = 0; i < Math.ceil(N / 3); i++) {
    const r = I(2, 5), h = I(3, 7), lang = langs[i % 5], a = I(1, 3), L = [{ body: 'stack', parts: [{ body: 'cylinder', r, h }, { body: pick(['cone', 'hemisphere']), r, h: I(2, 5) }] }, { body: 'stack', parts: [{ body: pick(['cone', 'hemisphere']), r, h }, { body: 'cylinder', r, h }, { body: 'hemisphere', r }] }, { body: 'pyramid', base: [[0, 0], [h, 0], [h, r], [0, r]], h, names: ['A', 'B', 'C', 'D', 'M'] }, { body: 'cube', a, names: [...'ABCDEFGH'], cut: { p: [a / 2, -a / 2, 0], n: [1, -1, 1] } },
      { body: 'surface', f: (x, y) => a * x * x + y * y, x: [-2, 2], y: [-2, 2], t: `z = ${a}x² + y²`, points: [{ x: 1, y: 1, z: a + 1, t: 'A' }] }, { body: 'surface', f: (x, y) => x * y / a, x: [-r, r], y: [-r, r], t: `z = xy/${a}` }, { body: 'space', points: [{ p: [r, h, a], t: 'A' }, { p: [-a, r, h], t: 'B' }], vectors: [{ from: [r, h, a], to: [-a, r, h], t: 'AB' }] }, { body: 'space', planes: [{ p: [0, 0, r], n: [1, a, 1], t: `x + ${a}y + z = ${r}` }], lines: [{ p: [0, 0, 0], d: [1, a, 1], t: 'L' }], points: [{ p: [r, 0, 0], t: 'A' }] }, { body: 'space', spheres: [{ c: [a, r, h], r, t: 'M' }] }];
    L.forEach((Q, j) => { const p = MWSolid.still(Q, { lang }); out.push(...page(p, `figure ${i}.${j} ${JSON.stringify(Q)} ${lang}`)); if (p && i < 2) svgs.push(p.svg); if (p && Q.points && Q.body === 'surface' && p.solid9.points.some(o => o.off > 1e-9)) out.push(`figure ${i}.${j}: a point stands beside its surface`); });
    const c = MWSolid.still(L[3], { lang, part: 'section' }); if (!c || !near(c.solid9.area, Math.sqrt(3) / 2 * a * a)) out.push(`cube ${a}: the triangle has ${c && c.solid9.area}`);
  }
  for (const [S9, n] of [[{ axis: 'x', a: 2, b: 2, out: () => 1 }, 'no length'], [{ body: 'cone', r: 0, h: 3 }, 'no radius'], [{ body: 'cylinder', r: 2, h: 3, r0: 2 }, 'nothing left'], [{ body: 'nothing' }, 'unknown'], [{ body: 'cube', a: 2, cut: { at: 5 } }, 'a plane above']]) if (MWSolid.still(S9, { part: S9.cut ? 'section' : 'solid' })) out.push('drawn although impossible: ' + n);
  return { out, svgs };
};
(async () => {
  const br = await chromium.launch(), open = async () => { const p = await br.newPage({ viewport: { width: 393, height: 851 } }); p.on('pageerror', e => ok('no error in the page', false, String(e.stack))); await p.setContent('<body style="margin:0"></body>'); await p.addScriptTag({ path: path.join(W, 'svsolid.js') }); return p; };
  try {
    const four = await Promise.all([0, 1, 2, 3].map(async r => { const p = await open(), x = await p.evaluate(inPage, [SEED, Math.ceil(N / 4), r]); if (PIC) { await p.setViewportSize({ width: 1420, height: 900 }); await p.setContent('<body style="margin:6px;display:flex;flex-wrap:wrap;gap:6px;align-items:flex-start">' + x.svgs.join('') + '</body>'); await p.screenshot({ path: path.join(PIC, `solids-${r}.png`), fullPage: true }); } await p.close(); return x.out; }));
    const wrong = four.flat(); ok(`${N} bodies of revolution with their sections, ${N} bodies cut by a plane, ${9 * 4 * Math.ceil(Math.ceil(N / 4) / 3)} other figures: measures, names and places`, !wrong.length, [wrong.length, ...wrong.slice(0, 8)]);

    { // the problem of Walid's test of 2027-01-01
      const p = await open(), x = await p.evaluate(() => { const S = { axis: 'x', at: 0, a: 2, b: 5, out: () => 1, in: x => (x - 3) ** 2 / (x - 1), ring: true, zone: { top: { t: 'y = 1' }, low: { t: 'f(x) = (x − 3)²/(x − 1)' } }, cut: { u: 4 } }, t = h => { const d = document.createElement('div'); d.innerHTML = h; return [...d.querySelectorAll('text')].map(n => n.textContent).join('|'); }, a = MWSolid.still(S, { lang: 'ar' }), b = MWSolid.still(S, { lang: 'ar', part: 'section' }); return { v: a.solid9.vol, cut: a.solid9.cut, a: t(a.svg), b: t(b.svg) }; });
      ok('his problem: the solid holds π(64 ln 2 − 42)', Math.abs(x.v - Math.PI * (64 * Math.log(2) - 42)) < 2e-3, x.v); ok('his problem: R = 1 and r(x) = (x − 3)²/(x − 1) stand on both figures, r = 1/3 at x = 4', [x.a, x.b].every(t => /R = 1/.test(t) && /r\(x\) = ?\|\(x − 3\)²\|x − 1/.test(t) && /x = 4/.test(t) && /r = ?\|1\|3/.test(t)) && Math.abs(x.cut.r - 1 / 3) < 1e-3, x); await p.close();
    }
    { // in the hand: a picture only when something moves, nothing afterwards, nothing left behind
      const p = await open(); await p.evaluate(() => { const r = window.requestAnimationFrame.bind(window); window.N = 0; window.requestAnimationFrame = f => r(t => { N++; f(t); }); window.stop9 = MWSolid.live(document.body, { axis: 'y', at: 0, a: 0, b: 4, out: y => Math.sqrt(y) + 1, in: () => 1, ring: true, cut: { u: 2 } }, { lang: 'ar' }); });
      const shot = () => p.evaluate(() => { const c = document.querySelector('canvas'); return c && c.toDataURL().length + ':' + c.toDataURL().slice(-4000); }); ok('closed: no canvas', !(await shot())); await p.click('.m3-open'); const a = await shot(), B = await p.locator('canvas').boundingBox();
      await p.mouse.move(B.x + 150, B.y + 150); await p.mouse.down(); for (let i = 0; i < 6; i++) { await p.mouse.move(B.x + 150 + 12 * i, B.y + 150 + 5 * i); await p.waitForTimeout(20); } await p.mouse.up(); await p.waitForTimeout(450); const b = await shot(), n = await p.evaluate(() => N); await p.waitForTimeout(900); ok('a finger turns it', a !== b); ok('at rest nothing is painted', (await p.evaluate(() => N)) === n && n > 0 && n < 20, n);
      await p.locator('.m3 input').fill('120'); await p.waitForTimeout(350); const c = await shot(), at = await p.locator('.m3-at').innerText(); ok('the cross-section moves with its radii', b !== c && /y = 2\.4/.test(at) && /R ≈ 2\.549/.test(at) && /r = 1/.test(at), at); await p.locator('.m3-row button').nth(2).click(); await p.waitForTimeout(350); ok('glass looks different', c !== await shot()); await p.click('.m3-open'); ok('closed again: canvas and buttons are gone', await p.evaluate(() => !document.querySelector('canvas,.m3-row'))); await p.evaluate(() => stop9()); ok('ended: nothing is left', !(await p.evaluate(() => document.querySelector('.m3')))); await p.close();
    }
  } finally { await br.close(); }
  console.log(bad ? `${bad} stops (seed ${SEED})` : `all right (seed ${SEED})`); process.exit(bad ? 1 : 0);
})();
