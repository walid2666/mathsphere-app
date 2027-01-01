/* Pages of a solution for PDF, print, saved and shared pictures (Walid, 2027-01-01): dynamic pagination.
   1. every block (text, formulas, drawing, answer box) is measured after its fonts and pictures are ready, as rows that know their real height;
   2. the page ends are chosen for the whole solution at once: fewest pages, no step cut, no page left nearly empty, each page as full as it can be;
   3. only then the pages are drawn. Font and drawing sizes never change; when a page can be saved, only the room BETWEEN the lines gets smaller.
   Called by Wi in solver.js. Must parse on Chromium 80. Tests: server/tests/pages.cjs */
(function () {
  'use strict';
  const PW = 1240, PH = 1754, FINE = 1.75, // the sheet on the screen; files are drawn FINE times larger, about 260 dots an inch
     TOP = 118, END = PH - 88, AR = /[\u0600-ۿ]/, PIC = /^\ue900/, BIG = .5; // BIG: a step higher than this part of the page may go on over the page end, if that saves a page
  const AIR = [{ u: 58, g: 22, b: 20, s: 10, U: 64 }, { u: 54, g: 18, b: 18, s: 6, U: 60 }, { u: 50, g: 14, b: 16, s: 2, U: 56 }, { u: 47, g: 11, b: 14, s: 0, U: 54 }]; // u: height of a text line, g: room round a formula, b: in the answer box, s: before a step, U: ruled line of handwriting
  const TONE = { hyp: ['#eef4fc', '#3f6fb0', '#24528f', '#14263f'], none: ['#fdecea', '#d32f2f', '#8c1d18', '#b3261e'], warn: ['#fff0e6', '#e65100', '#a63a00', '#3b2a20'], ok: ['#fff176', '#f2a900', '#7a4b00', '#a3150d'] };
  const MORE = { ar: ' (تابع)', en: ' (continued)', fr: ' (suite)', es: ' (continuación)', pt: ' (continuação)' };

  async function fonts() { if (document.fonts) try { await document.fonts.load('600 40px MWDec', '\u066B'); await Promise.all(['400 40px HandNum', '400 40px CaveatX', '400 40px HandAr', '600 40px HandAr', '400 40px Naskh', '700 40px Naskh', '500 40px Caveat', '700 40px Caveat'].map(f => document.fonts.load(f, '\u0633abc\u0663='))); } catch (e) { } }

  // ---------- blocks → rows { top(A): room above it, none at the top of a page; h(A): height; draw(x, y, A, first) }
  function measure(items, o) {
    const { lang, hand, style } = o, ar = lang === 'ar', nas = style === 'naskh', x = document.createElement('canvas').getContext('2d'), fix = o.fix || String;
    const face = 'MWDec, ' + (hand ? nas ? 'Naskh, HandNum, CaveatX, serif' : 'HandNum, HandAr, CaveatX, Caveat, cursive' : ar ? '"Segoe UI", "Noto Naskh Arabic", Tahoma, sans-serif' : '"Segoe UI", Roboto, Arial, sans-serif'), leg = ar || !hand || nas ? face : 'Caveat, cursive';
    const fs = hand ? nas ? 42 : ar ? 40 : 44 : 34, font = k => `${k === 'title' || k === 'sec' ? hand ? 600 : 700 : 400} ${k === 'title' ? 44 : fs}px ${face}`;
    const m = ar ? { s: PW - 150, e: 90 } : { s: 150, e: PW - 90 }, ink = hand ? '#1d3b8f' : '#1b2433', colour = k => k === 'title' || k === 'sec' ? hand ? '#8a4b00' : '#0b5394' : k === 'why' ? hand ? 'rgba(29,59,143,.75)' : '#5b6575' : ink;
    const pitch = A => hand ? A.U : A.u, snap = (h, A) => hand ? Math.ceil(h / A.U - 1e-6) * A.U : h, none = () => 0;
    const wrap = (t, max) => { const out = []; let l = ''; String(t).split(/(\s+)/).forEach(w => { const n = l + w; if (l && x.measureText(n.trim()).width > max) { out.push(l.trim()); l = w.trimStart(); } else l = n; }); if (l.trim()) out.push(l.trim()); return out.length ? out : ['']; };
    const rows = []; let unit = -1, mode = '', gap = 0, box = 0; const open = k => { unit++; mode = k; };
    // what belongs together: a step with its text, formulas and drawing; a reason with its line; a heading with what follows
    const next = (b, i) => {
      const k = b.k, p = items[i - 1] || {}, pic = PIC.test(String(b.t || ''));
      if (k === 't') open('step'); else if (k === 'why' || k === 'qed') { if (mode !== 'step') open('step'); }
      else if (k === 'm') { if (mode !== 'step' || p.k === 'why' && !pic) open('step'); }
      else open(k);
    };
    items.forEach((b, i) => {
      if (b.k === 'gap') { gap = 1; return; } next(b, i);
      const k = b.k, first = rows.length, add = r => { r.unit = unit; r.mode = mode; r.k = k; r.i = i; r.top = r.top || none; rows.push(r); return r; };
      if (k === 'photo') { // the pupil's own sheet over the problem: the whole width, never much higher than half a page, never larger than it is
        const z = Math.min((PW - (hand ? 300 : 180)) / b.w, (END - TOP) * .55 / b.h, 1.4), w = b.w * z, h = b.h * z, mid = hand ? (ar ? PW - 120 : PW + 120) / 2 : PW / 2;
        add({ pic: 1, h: A => snap(h + 26, A), draw(c, y) { c.drawImage(b.im, mid - w / 2, y + 2, w, h); c.strokeStyle = '#c9d3e3'; c.lineWidth = 2; c.strokeRect(mid - w / 2, y + 2, w, h); } });
      } else if (k === 'graph') {
        const w = PW - (hand ? 300 : 240), h = Math.round(w * .62), at = hand ? ar ? 90 : 210 : 120;
        add({ pic: 1, h: A => snap(h + 78, A), draw(c, y) { const C = o.graph(c, at, y + 8, w, h, b.g, true, false); c.save(); c.direction = 'ltr'; c.textAlign = 'left'; c.font = `600 30px ${leg}`; let e = at + 10; b.g.fns.forEach((f, n) => { c.fillStyle = C[n % 3]; c.fillRect(e, y + h + 38, 46, 7); c.fillText(f.label, e + 58, y + h + 50); e += 90 + c.measureText(f.label).width; }); c.restore(); } });
      } else {
        x.font = font(k); const rtl = k === 'm' || k === 'ans' ? AR.test(b.t) : ar, off = k === 'm' || k === 'ans' ? 30 : k === 'why' ? 40 : 0, max = PW - 240 - off - (k === 'ans' ? 40 : 0), L = window.MWMx && MWMx.lines(x, b, max), X0 = ar ? m.s - off : m.s + off;
        if (k === 'ans' || k === 'warn') {
          const F0 = font(k), FL = `600 ${hand ? nas ? 42 : ar ? 40 : 44 : 34}px ${face}`, R = L ? L.map(q => ({ L: q, w: q.w * q.k, a: q.a * q.k, d: q.d * q.k, rq: q.rq, nm: q.nm })) : wrap(b.t, max).map(t => ({ t: fix(t), w: x.measureText(fix(t)).width, a: hand ? 40 : 34, d: hand ? 18 : 14 }));
          x.font = FL; const wide = t => { x.font = FL; const l = wrap(t, PW - 300); return { l, w: Math.max(...l.map(z => x.measureText(z).width)) }; }, H1 = wide(b.l || ''), H2 = wide((b.l || '') + (MORE[lang] || MORE.en)), LH = hand ? 52 : 44;
          const B = { id: ++box, tone: TONE[k === 'warn' ? 'warn' : b.tone] || TONE.ok, warn: k === 'warn', F0, FL, H1, H2, LH, rtl, w: Math.max(H1.w, ...R.map(r => r.w)) + 64, title: r => r.n === 0 ? H1 : r.part ? wide((b.l || '') + (MORE[lang] || MORE.en) + ' – ' + r.part) : H2, head: t => (hand ? 64 : 54) + (t.l.length - 1) * LH + 6, over: A => 10 + A.b * .5 };
          // a long box goes on over the page end between two parts; inside a part only when the part is long itself, and then its name is said again
          const tall = {}; let q = -1, part = ''; const W0 = R.map(r => { if (r.nm) { q++; part = r.nm; } return { q, part }; }); W0.forEach((w, n) => { tall[w.q] = (tall[w.q] || 0) + R[n].a + R[n].d + 20; });
          R.forEach((r, n) => add({ box: B, n, row: r, h: A => r.a + r.d + A.b, tie: r.rq, part: r.rq ? '' : W0[n].part.replace(/:$/, ''), inside: q > 0 && !r.rq && tall[W0[n].q] < (END - TOP) * .5 }));
        } else if (L) L.forEach((q, n) => add({ pic: !!q.ks, tie: q.hd, top: A => k === 'sec' && !n ? A.u * .35 : 0, h: A => q.ks && !hand ? q.a + q.d + A.g * .6 : hand ? snap(q.a + q.d + 4, A) : Math.max(pitch(A) * (k === 'title' ? 1.15 : 1), q.a + q.d + A.g), draw(c, y, A) { const H = this.h(A); c.font = font(k); c.fillStyle = colour(k); MWMx.draw(c, q, X0, hand && H <= A.U ? y + H - A.U * .28 : y + (H - q.a - q.d) / 2 + q.a, ar); } }));
        else wrap(b.t, max).forEach((t, n) => add({ top: A => k === 'sec' && !n ? A.u * .35 : 0, h: A => hand ? A.U : A.u * (k === 'title' ? 1.15 : 1), draw(c, y, A) {
          const N = o.noise(t), T = v => (N() * 2 - 1) * v, Y = y + pitch(A) * .72; c.save(); c.font = font(k); c.direction = rtl ? 'rtl' : 'ltr'; c.textAlign = ar ? 'right' : 'left'; c.fillStyle = colour(k);
          if (hand) { c.translate(X0, Y); c.rotate(nas ? 0 : T(.006)); c.translate(-X0 + T(3), -Y + T(2)); c.globalAlpha = .92 + N() * .08; } c.fillText(fix(t), X0, Y); c.restore(); } }));
        if (k === 'sec' && rows[first]) rows[first].rule = 1;
      }
      const r0 = rows[first]; if (!r0) return; r0.start = 1;
      if (!r0.rule && (k === 't' && mode === 'step' || gap)) { const g = gap, t0 = r0.top; r0.top = A => t0(A) + (g ? hand ? A.U : A.u * .5 : hand ? 0 : A.s); } gap = 0;
    });
    // may a page end before row i: 0 yes, 1 only by cutting something that is too high, null never
    const H = A => r => r.h(A), A0 = AIR[0], size = {}; rows.forEach(r => { size[r.unit] = (size[r.unit] || 0) + r.h(A0) + r.top(A0); });
    const count = {}; rows.forEach(r => { count[r.i] = (count[r.i] || 0) + 1; }); let at = 0;
    rows.forEach((r, i) => {
      const p = rows[i - 1]; r.cut = 0; if (!p) return; at = r.i === p.i ? at + 1 : 0;
      const short = p.k === 'head' && p.start && /[:：]?\s*$/.test(items[p.i].t) && count[p.i] === 1 && String(items[p.i].t).length < 26 && !/[:：]\s*\S/.test(items[p.i].t);
      if (p.tie || p.k === 'title' || p.k === 'sec' || short) r.cut = null; // a heading never ends a page
      else if (r.unit !== p.unit) r.cut = 0;
      else if (r.k === 'head') r.cut = at < 2 || count[r.i] - at < 2 ? null : 0; // a long problem text goes on, never one line alone
      else if (r.pic || r.k === 'why' || r.k === 'qed') r.cut = null; // a drawing and a reason stay with their line
      else if (p.k === 't') r.cut = null;
      else if (r.inside) r.cut = null;
      else r.cut = size[r.unit] > BIG * (END - TOP) && !(r.box && (at < 2 || count[r.i] - at < 2)) ? 1 : null;
    });
    return { rows, m, hand, ar, H };
  }

  // ---------- a page that starts with row i: where each following row stands. Stops when the page is full
  function fill(M, i, A, each) {
    const R = M.rows, snapTo = y => M.hand ? TOP + Math.ceil((y - TOP) / A.U - 1e-6) * A.U : y; let y = TOP, b = null;
    for (let j = i; j < R.length; j++) {
      const r = R[j]; let end;
      if (r.box) { if (!b || b.B !== r.box) b = { B: r.box, y: y + (j > i ? 10 : 2), t: r.box.title(r), rows: [] }; if (!b.h) b.h = r.box.head(b.t) + r.box.over(A); b.h += r.h(A); b.rows.push(r); b.last = r.n; end = b.y + b.h + 4; if (end > END) { if (b.rows.length === 1 && j === i) { /* higher than a page: nothing can be done */ } else return; } y = snapTo(end + 10); each(j, end, null, b); }
      else { b = null; const t = j > i ? r.top(A) : 0, a = M.hand ? snapTo(y + t) : y + t, h = r.h(A), need = a + Math.min(h, r.pic ? h : r.k === 'graph' ? h : h); if (need > END + 1 && j > i) return; y = a + h; each(j, y, a, null); }
    }
  }
  // ---------- the page ends. Cost: fewest pages first, then cut steps, pages left nearly empty, an answer alone; of equal ones the fullest first pages
  const LOW = .25, HALF = .6, room = END - TOP;
  function solve(M, A) {
    const n = M.rows.length, F = new Array(n + 1); F[n] = { p: 0, c: 0 };
    const lone = (i, j) => { for (let q = i; q < j; q++) if (!M.rows[q].box && M.rows[q].k !== 'qed' && M.rows[q].k !== 'sec') return false; return i > 0; };
    for (let i = n - 1; i >= 0; i--) {
      let best = null; const C = []; if (i && M.rows[i].cut == null && !M.force) { F[i] = null; continue; }
      fill(M, i, A, (j, y) => {
        const e = j + 1, T = F[e]; if (!T) return; const f = (y - TOP) / room, last = e === n; let c = T.c + (!last && M.rows[e].cut ? 1 : 0);
        if (last) { if (i) c += f < LOW ? 1.5 : lone(i, e) ? .9 : 0; } else if (f < HALF) c += f < .4 ? 3 : 1; /* the step before an answer that would stand alone goes with it */
        C.push({ p: T.p + 1, c, j: e, y });
      });
      const far = Math.max(0, ...C.filter(q => q.j === n || !M.rows[q.j].cut).map(q => q.j)); // only the page before the last may end early, to give company to what would stand alone
      C.forEach(q => { if ((q.j >= far || q.p < 3) && (!best || q.p < best.p || q.p === best.p && q.c <= best.c)) best = q; });
      F[i] = best;
    }
    if (!F[0]) return null; const P = []; for (let i = 0; i < n; i = F[i].j) P.push({ i, j: F[i].j, y: F[i].y, fill: (F[i].y - TOP) / room }); return { pages: P, p: F[0].p, c: F[0].c, A };
  }
  function plan(M) {
    let best = null; AIR.forEach((A, l) => { if (best && best.p === 1) return; const s = solve(M, A); if (s && (!best || s.p < best.p || s.p === best.p && s.c < best.c)) best = Object.assign(s, { level: l }); });
    if (!best && !M.force) { M.force = 1; M.rows.forEach(r => { if (r.cut == null) r.cut = 1; }); return plan(M); } // something higher than a page: cut it rather than lose it
    return best;
  }

  // ---------- drawing
  function paint(M, S, n, o, H, k) {
    const c = document.createElement('canvas'), x = c.getContext('2d'), { hand, ar, m } = M, A = S.A, P = S.pages[n]; k = k || 1; c.width = Math.round(PW * k); c.height = Math.round(H * k); x.scale(k, k);
    x.fillStyle = hand ? '#fdfbf4' : '#ffffff'; x.fillRect(0, 0, PW, H);
    if (hand) { x.strokeStyle = 'rgba(80,130,200,.28)'; x.lineWidth = 2; for (let y = TOP + A.U * .72 + 12; y < H - 60; y += A.U) { x.beginPath(); x.moveTo(0, y); x.lineTo(PW, y); x.stroke(); } x.strokeStyle = 'rgba(220,70,70,.55)'; x.lineWidth = 3; const q = ar ? PW - 120 : 120; x.beginPath(); x.moveTo(q, 0); x.lineTo(q, H); x.stroke(); }
    x.textBaseline = 'alphabetic'; x.fillStyle = '#7a8496'; x.font = '400 26px "Segoe UI", Roboto, Arial, sans-serif'; x.direction = ar ? 'rtl' : 'ltr'; x.textAlign = 'start'; x.fillText(o.title || 'MathSphere', ar ? PW - 90 : 90, 70); x.textAlign = ar ? 'left' : 'right'; x.fillText(String(n + 1), ar ? 90 : PW - 90, H - 44);
    if (!hand) { x.strokeStyle = '#d9dee8'; x.lineWidth = 2; x.beginPath(); x.moveTo(90, 92); x.lineTo(PW - 90, 92); x.stroke(); }
    const boxes = []; let drawn = 0;
    fill(M, P.i, A, (j, y, a, b) => {
      if (j >= P.j) return; const r = M.rows[j]; drawn++; if (b) { if (boxes[boxes.length - 1] !== b) boxes.push(b); b.to = b.h; b.show = b.rows.length; return; }
      if (r.rule && j > P.i) { x.strokeStyle = hand ? 'rgba(138,75,0,.35)' : '#c9d3e3'; x.lineWidth = 2; x.beginPath(); x.moveTo(m.s, a - 4); x.lineTo(m.e, a - 4); x.stroke(); }
      r.draw(x, a, A);
    });
    boxes.forEach(b => { // the frame is as high as the rows that stand in it
      const B = b.B, T = B.tone, h = b.to, hd = b.t, W = Math.max(B.w, hd.w + 64), X = ar ? m.s - W + 20 : m.s - 20, Y = b.y, k = 22; x.save(); x.fillStyle = T[0]; x.strokeStyle = T[1]; x.lineWidth = 5; x.beginPath(); x.moveTo(X + k, Y); x.arcTo(X + W, Y, X + W, Y + h, k); x.arcTo(X + W, Y + h, X, Y + h, k); x.arcTo(X, Y + h, X, Y, k); x.arcTo(X, Y, X + W, Y, k); x.closePath(); x.fill(); x.stroke();
      const q = ar ? X + W - 32 : X + 32; x.textAlign = ar ? 'right' : 'left'; x.direction = ar ? 'rtl' : 'ltr'; x.fillStyle = T[2]; x.font = B.FL; hd.l.forEach((t, i) => x.fillText(B.warn && !i ? '⚠ ' + t : t, q, Y + (hand ? 46 : 40) + i * B.LH)); let y = Y + B.head(hd); x.fillStyle = T[3];
      b.rows.slice(0, b.show).forEach(({ row: r }) => { y += r.a + A.b * .4; x.font = B.F0; if (r.L) MWMx.draw(x, r.L, q, y, ar); else { x.direction = B.rtl ? 'rtl' : 'ltr'; x.fillText(r.t, q, y); } y += r.d + A.b * .6; }); x.restore();
    });
    P.drawn = drawn; return c;
  }

  async function make(items, o) {
    await fonts(); const M = measure(items, o); if (!M.rows.length) M.rows.push({ unit: 0, k: 't', i: 0, cut: 0, top: () => 0, h: () => 0, draw() { } });
    const S = plan(M), out = S.pages.map((p, n) => paint(M, S, n, o, PH));
    // a picture of the last page ends where its content ends; PDF and print keep the whole A4 sheet
    const z = S.pages.length - 1, h = Math.ceil(S.pages[z].y + 110); const low = h < PH * .92;
    out.forEach((c, n) => { c.mwPdf = () => paint(M, S, n, o, PH, FINE); c.mwBig = low && n === z ? () => paint(M, S, z, o, h, FINE) : c.mwPdf; }); if (low) out[z].mwFit = () => { const c = paint(M, S, z, o, h); c.mwBig = out[z].mwBig; return c; };
    out.plan = { pages: S.pages.map(p => ({ from: p.i, to: p.j, fill: +p.fill.toFixed(3), drawn: p.drawn, bottom: p.y, cut: p.j < M.rows.length && !!M.rows[p.j].cut })), rows: M.rows.length, level: S.level, cost: S.c, kinds: M.rows.map(r => r.k + (r.pic ? '*' : '')), units: M.rows.map(r => r.unit), cuts: M.rows.map(r => r.cut) }; window.MWPage.last = out.plan; return out;
  }
  window.MWPage = { make, measure, plan, fill, LOW, PH, TOP, END };
})();
