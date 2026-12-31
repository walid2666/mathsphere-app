// Angles as parts of a full turn (Walid 2026-12-31, year 4: «اكتب قياس كل زاوية بالدرجات وفي صورة كسر»): every angle gets its circle in the step that gives its measure.
// read(e) works the fraction out itself (degrees ÷ 360) and draws only when the finished solution says the same; the sides stand where the problem says, or nothing is drawn.
(function () {
  const KS = window.MWKidStep, K = window.MWKid; if (!KS || !K) return; const { T, LN, f2, INK, W, N, EQ } = KS.kit, L = KS.L;
  const DIR = [['w', /(?:^|\s)(?:و|لل|بال|ال)*يسار|\bleft\b/, 180], ['e', /(?:^|\s)(?:و|لل|بال|ال)*يمين|\bright\b(?! angle)/, 0], ['n', /(?:^|\s)(?:و|لل|بال|ال)*(?:اعلي|علوي)|\b(?:up|top|upwards?)\b/, 90], ['s', /(?:^|\s)(?:و|لل|بال|ال)*(?:اسفل|سفلي)|\b(?:down|bottom|downwards?)\b/, 270]];
  const flat = t => K.norm(String(t || '')).replace(/[\u064b-\u0652\u0640]/g, '').replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').toLowerCase(), mod = a => (a % 360 + 360) % 360, gcd = (a, b) => b ? gcd(b, a % b) : a, dirs = t => DIR.filter(d => d[1].test(t)).map(d => d[2]);
  const part = v => { const g = gcd(v, 360); return [v / g, 360 / g]; };
  const word = v => v === 360 ? L('دورة كاملة', 'a full turn', 'un tour complet', 'una vuelta completa', 'uma volta completa') : v === 180 ? L('نصف دورة', 'half a turn', 'un demi-tour', 'media vuelta', 'meia volta') : v === 90 ? L('ربع دورة', 'a quarter turn', 'un quart de tour', 'un cuarto de vuelta', 'um quarto de volta') : v === 270 ? L('ثلاثة أرباع دورة', 'three quarters of a turn', 'trois quarts de tour', 'tres cuartos de vuelta', 'três quartos de volta') : '';
  // v degrees from the direction a (degrees, counted against the clock from the right); s = -1 with the clock, 1 against it
  function draw(v, a, s) {
    const cx = W / 2, cy = 100, r = 66, D = Math.PI / 180, P = (g, q) => [f2(cx + q * Math.cos(g * D)), f2(cy - q * Math.sin(g * D))], arc = (q, g, m) => { let o = 'M' + P(g, q).join(' '); const n = Math.ceil(Math.abs(m) / 90), h = m / n; for (let i = 1; i <= n; i++) o += `A${q} ${q} 0 0 ${h < 0 ? 1 : 0} ${P(g + h * i, q).join(' ')}`; return o; }, m = s * v, end = a + m;
    let b = `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#ffffff" stroke="${INK}" stroke-width="1.8" data-g="turn"/>`;
    b += v === 360 ? `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#a9cdfb" stroke="${INK}" stroke-width="1.8"/>` : `<path d="${arc(r, a, m)}L${cx} ${cy}Z" fill="#a9cdfb" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>`;
    if (v % 90 === 0) for (let i = 0; i < 4; i++) { const [x, y] = P(a + 90 * i, r); b += LN(cx, cy, x, y, { d: 1, w: 1, c: '#7d8aa3' }); } // the quarters of the turn
    [a, end].forEach(g => { const [x, y] = P(g, r); b += LN(cx, cy, x, y, { w: 2.8 }); });
    if (v === 90) { const [x1, y1] = P(a, 13), [x2, y2] = P(end, 13), [x3, y3] = P(a + m / 2, 13 * Math.SQRT2); b += `<path d="M${x1} ${y1}L${x3} ${y3}L${x2} ${y2}" fill="none" stroke="#c62828" stroke-width="2"/>`; }
    const cut = Math.min(8, v / 4), tip = P(end, r + 13), back = end - s * 9, p1 = P(back, r + 7), p2 = P(back, r + 19); b += `<path d="${arc(r + 13, a, m - s * cut)}" fill="none" stroke="#c62828" stroke-width="2.6"/><path d="M${tip.join(' ')}L${p1.join(' ')}L${p2.join(' ')}Z" fill="#c62828"/><circle cx="${cx}" cy="${cy}" r="4" fill="${INK}"/>`;
    const w = word(v), [p, q] = part(v), z = N(v) + '°'; b += T(cx, 200, '\u2066' + z + '\u2069', { z: 20, c: '#c62828' });
    if (v < 360) { const y = 200; b += T(cx + 62, y - 11, N(p), { z: 16 }) + LN(cx + 50, y, cx + 74, y, { w: 1.8 }) + T(cx + 62, y + 12, N(q), { z: 16 }) + T(cx + 38, y, '=', { z: 16 }); }
    const say = (w ? w + ' = ' : '') + '\u2066' + z + '\u2069', o = KS.kit.pic('turn', 224, b, say, { n: { turn: 1 } }); return o && Object.assign(o, { deg: v, from: a, dir: s });
  }
  // where the sides of the drawn angle stand: only what the words of the problem allow
  function place(t, v) {
    const all = dirs(t); if (!all.length) return /افقي|راسي|عمودي|horizontal|vertical/.test(t) && v !== 360 && v !== 180 ? null : { a: v === 180 && /راسي|vertical/.test(t) ? 90 : v === 180 ? 180 : 90, s: -1 };
    if (v % 90) return null; if (v === 360) { const x = /(?:من|from)\s+\S*\s*/.exec(t); return all.length === 1 ? { a: all[0], s: /عكس|anti|counter/.test(t) ? 1 : -1 } : x && dirs(t.slice(x.index).split(/\s/).slice(1, 4).join(' ')).length === 1 ? { a: dirs(t.slice(x.index).split(/\s/).slice(1, 4).join(' '))[0], s: -1 } : null; }
    const m = /(?:^|\s)(?:من|from)\s+(\S+(?:\s\S+)?)/.exec(t), n = /(?:^|\s)(?:الي|حتي|to|until)\s+(\S+(?:\s\S+)?)/.exec(t), A = m ? dirs(' ' + m[1].split(' ').filter((x, i) => !i || !/^(?:الي|حتي|to)$/.test(x)).join(' ')) : [], B = n ? dirs(' ' + n[1]) : [], C = [];
    (A.length ? A.slice(0, 1) : all).forEach(a => [-1, 1].forEach(s => { const e = mod(a + s * v); if (!(B.length ? B[0] === e : all.includes(e))) return; if (v === 270 && ![1, 2].every(i => { const g = mod(a + s * 90 * i); return !(m && all.length > 2) || all.includes(g); })) return; C.push({ a, s }); }));
    if (v === 180) { const up = /فوق|اعلي|above|over|top/.test(t), dn = /تحت|اسفل|below|under|bottom/.test(t); if (up && dn) return null; return C.find(c => mod(c.a + c.s * 90) === (dn ? 270 : all.some(d => d % 180) && !up ? all.find(d => d % 180) : 90)) || (all.some(d => d === 90 || d === 270) ? null : { a: 180, s: dn ? 1 : -1 }); }
    if (v === 270 && !m && C.length > 1) { const c = C.filter(c => c.s === -1); return c.length === 1 ? c[0] : null; }
    if (/عكس|anti|counter/.test(t)) return C.find(c => c.s === 1) || null; return C.find(c => c.s === -1) || C[0] || null;
  }
  function read(e) {
    const S = (e.steps || []).filter(s => s && (s.t || s.m)), raw = String(e.problem || e.q || ''), t = flat(raw), tx = S.map(s => flat((s.t || '') + '\n' + (s.m || ''))), all = t + '\n' + tx.join('\n') + '\n' + flat(e.answer);
    if (!S.length || !/زاوي|زوايا|angle|ángulo|ângulo/.test(t) || !/(?:^|[^\u0621-\u064a])(?:ال|لل|و|ب)*دور(?:ه|ات)(?![\u0621-\u064a])|\bturns?\b|\btour|vuelta|\bvolta/.test(all) || !/كسر|دور(?:ه|ات)(?![\u0621-\u064a])|fraction|turn|fracci|fraç/.test(t) || /راديان|سالب|موجب|جيب|radian|مثلث|triangle|عقرب|ساعه|clock|[πθ]/.test(t)) return null;
    // every step that ends with the measure of one angle, and its fraction somewhere in the solution
    const F = [], near = i => tx.slice(i, i + 2).join('\n') + '\n' + flat(e.answer); S.forEach((s, i) => { const l = flat(s.m).split('\n').filter(Boolean).pop() || '', m = /=\s*(\d+(?:\.\d+)?)\s*°\s*\.?$/.exec(l) || /^(\d+)\s*°$/.exec(l); if (!m) return; const lhs = l.split('=')[0]; if (/دوره كامله|full turn/.test(lhs) && !/زاوي|angle/.test(lhs) || !/زاوي|angle/.test(tx[i])) return; const v = +m[1]; if (!Number.isInteger(v) || v < 10 || v > 360) return; F.push({ i, v }); });
    if (!F.length || F.length > 8) return null;
    const ok = F.every(f => { const [p, q] = part(f.v), h = near(f.i).replace(/\\d?frac\s*\{\s*(\d+)\s*\}\s*\{\s*(\d+)\s*\}/g, '$1/$2').replace(/[()]/g, ''); return f.v === 360 ? /دوره كامله|1\s*دوره|full turn|=\s*1(?!\d)|1\s*\/\s*1(?!\d)/.test(h) : new RegExp('(?:^|\\D)' + p + '\\s*/\\s*' + q + '(?!\\d)').test(h) || ({ 90: /ربع دوره|quarter/, 180: /نصف دوره|half/, 270: /ثلاثه ارباع|three.quarter/ }[f.v] || /$^/).test(h); }); if (!ok) return null;
    const own = raw.split(/\n|[.؛](?=\s)/).map(flat).filter(x => /دايره|دائره|circle|نصف قطر|قطر|radius|الزاويه (?:الاولي|الثاني|الثالث|الرابع)|سهم|arrow/.test(x) && x.length > 14), P = {};
    if (own.length && own.length !== F.length) { if (dirs(own.join(' ')).length) return null; own.length = 0; }
    for (let k = 0; k < F.length; k++) { const w = place(own[k] || '', F[k].v), d = w && draw(F[k].v, w.a, w.s); if (!d) return null; P[F[k].i] = d; } return P;
  }
  window.MWKidTurn = { read, draw, place };
})();
