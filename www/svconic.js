// Web 464: hyperbola, ellipse, circle and parabola from an equation in x and y: centre, vertices, foci, asymptotes, eccentricity.
// Reads the WHOLE text: any word that is not about a conic section leaves the question to the other solvers. Asked only when svtask.js has no answer.
(function () {
  const F = window.MWFix, K = F && F.kit, old = window.MWTask; if (!K || !old) return;
  const { parse, ev, vars, num, norm } = K;
  let lang = 'ar'; const T = (a, e) => lang === 'ar' ? a : e, st = (t, m) => ({ t, m: m || '' });
  const near = (a, b) => Math.abs(a - b) < 1e-9 * (1 + Math.abs(a) + Math.abs(b)), Q = v => { for (let d = 1; d < 400; d++) if (near(Math.round(v * d), v * d)) return [Math.round(v * d), d]; return null; };
  const N = v => { const q = Q(v); if (q) return (q[0] < 0 ? '−' : '') + Math.abs(q[0]) + (q[1] > 1 ? '/' + q[1] : ''); return num(v).replace(/-/g, '−'); };
  // √v in its simplest form, v a fraction
  const rt = v => { const q = Q(v); if (!q) return N(Math.sqrt(v)); let n = q[0] * q[1], o = 1; for (let i = 2; i * i <= n; i++) while (n % (i * i) === 0) { n /= i * i; o *= i; } const g = (a, b) => b ? g(b, a % b) : a, k = g(o, q[1]); o /= k; const d = q[1] / k; return n === 1 ? o + (d > 1 ? '/' + d : '') : (o > 1 ? o : '') + '√' + n + (d > 1 ? '/' + d : ''); };
  const plus = (h, s) => h === 0 ? s : N(h) + ' + ' + s, minus = (h, s) => h === 0 ? '−' + s : N(h) + ' − ' + s;
  const sh = (v, h) => h === 0 ? v : `(${v} ${h > 0 ? '−' : '+'} ${N(Math.abs(h))})`, sq = (v, h) => sh(v, h) + '²', over = (a, b) => near(b, 1) ? a : a + '/' + (/[/]/.test(N(b)) ? '(' + N(b) + ')' : N(b));
  const P = (x, y) => `(${x} , ${y})`;
  const WORDS = /^(?:[\s،,.:؛;؟?()\d-]|أوجد|اوجد|فأوجد|احسب|عين|عيّن|حدد|ادرس|صف|ارسم|مثل|بيانيا|بيانيًا|معادلة|المعادلة|معادلته|معادلتها|التي|الذي|للقطع|القطع|قطع|الزائد|زائد|الناقص|ناقص|المكافئ|مكافئ|الدائرة|دائرة|المنحنى|خصائص|مركز|المركز|ومركزه|رأسي|الرأسين|رأس|والرأسين|إحداثيي|احداثيي|إحداثيات|إحداثيا|البؤرتين|البؤرة|البؤرتان|بؤرتي|وبؤرتيه|والبؤرتين|معادلتي|ومعادلتي|خطي|التقارب|والاختلاف|الاختلاف|المركزي|قيمة|كلا|كلًا|كل|مما|يأتي|يلي|من|ما|هي|هو|هما|في|إذا|اذا|كان|كانت|و|ثم|e|c|find|the|of|and|a|b|centre|center|foci|focus|vertices|vertex|asymptotes|asymptote|equations|equation|eccentricity|hyperbola|ellipse|circle|parabola|whose|is|for|conic|section|graph|sketch|directrix|الدليل|ومعادلة|radius|نصف|القطر|قطر|طول|properties|given|by|its|coordinates|determine)*$/i;
  function eqn(t) { // the equation, and nothing else that has to be answered
    const m = /[-−+(\d.xy][-−+*×·/^()\d.\sxy²³]*=[-−+*×·/^()\d.\sxy²³]*[)\dxy²]/i.exec(t); if (!m) return null; const s = m[0].trim(); if (!/x/i.test(s) || !/y/i.test(s)) return null;
    const rest = (t.slice(0, m.index) + ' ' + t.slice(m.index + m[0].length)); return WORDS.test(rest.trim()) ? s : null;
  }
  function solve(text) {
    const s = eqn(norm ? norm(String(text)) : String(text)); if (!s) return null; const L = s.split('='); if (L.length !== 2) return null;
    const A0 = parse(L[0]), B0 = parse(L[1]); if ([...vars(A0), ...vars(B0)].some(v => v !== 'x' && v !== 'y')) return null;
    const f = (x, y) => ev(A0, { x, y }) - ev(B0, { x, y }), F0 = f(0, 0), A = (f(1, 0) + f(-1, 0)) / 2 - F0, D = (f(1, 0) - f(-1, 0)) / 2, C = (f(0, 1) + f(0, -1)) / 2 - F0, E = (f(0, 1) - f(0, -1)) / 2;
    const g = (x, y) => A * x * x + C * y * y + D * x + E * y + F0; if (![[1, 1], [2, -3], [-1.5, 2.25], [7, 5]].every(([x, y]) => near(f(x, y), g(x, y)))) return null;
    if (near(C, 0)) return null; // y = ax² + bx + c belongs to the function tools
    const req = st(T('المطلوب', 'Required'), s.replace(/\^2/g, '²').replace(/\*/g, '×').replace(/-/g, '−').replace(/\s*([+=−])\s*/g, ' $1 ').replace(/(^|\() − /g, '$1−').trim()), S = [req], pt = near;
    const steps = (kind, steps, ans) => ({ kind, steps, answer: ans });
    if (near(A, 0)) { // C(y − k)² + D x + … = 0 → (y − k)² = 4p(x − h)
      if (near(D, 0)) return null; const k = -E / (2 * C), p4 = -D / C, h = (C * k * k - F0) / D, p = p4 / 4;
      S.push(st(T('نكتب المعادلة على الصورة القياسية (y − k)² = 4p(x − h)', 'Write it in standard form (y − k)² = 4p(x − h)'), `${sq('y', k)} = ${N(p4)}${sh('x', h)}`), st(T('الرأس', 'Vertex'), P(N(h), N(k))), st('4p = ' + N(p4), 'p = ' + N(p)), st(T('البؤرة (h + p , k)', 'Focus (h + p , k)'), P(N(h + p), N(k))), st(T('الدليل x = h − p', 'Directrix x = h − p'), 'x = ' + N(h - p)));
      return steps('conic', S, T(`قطع مكافئ رأسه ${P(N(h), N(k))}\nالبؤرة ${P(N(h + p), N(k))}\nالدليل x = ${N(h - p)}`, `Parabola, vertex ${P(N(h), N(k))}\nFocus ${P(N(h + p), N(k))}\nDirectrix x = ${N(h - p)}`));
    }
    const h = -D / (2 * A) || 0, k = -E / (2 * C) || 0, R = A * h * h + C * k * k - F0; if (near(R, 0)) return null;
    const X = R / A, Y = R / C; // (x − h)²/X + (y − k)²/Y = 1
    if (X < 0 && Y < 0) return null;
    const cen = st(T('المركز (h , k)', 'Centre (h , k)'), P(N(h), N(k)));
    if (near(X, Y)) { S.push(st(T('الصورة القياسية (x − h)² + (y − k)² = r²', 'Standard form (x − h)² + (y − k)² = r²'), `${sq('x', h)} + ${sq('y', k)} = ${N(X)}`), cen, st(T('نصف القطر', 'Radius'), `r = √(${N(X)})`.replace(/√\((\d+)\)/, '√$1') + ' = ' + rt(X))); return steps('conic', S, T(`دائرة مركزها ${P(N(h), N(k))}\nنصف قطرها r = ${rt(X)}`, `Circle, centre ${P(N(h), N(k))}\nRadius r = ${rt(X)}`)); }
    const pair = (v, vert) => { const q = Q(v), r0 = Math.sqrt(v), z = Q(r0), base = vert ? k : h, mk = t => vert ? P(N(h), t) : P(t, N(k)); return z ? [mk(N(base + r0)), mk(N(base - r0))] : [mk(plus(base, rt(v))), mk(minus(base, rt(v)))]; };
    const src = `${over(sq('x', h), Math.abs(X))}`, ys = `${over(sq('y', k), Math.abs(Y))}`;
    if (X > 0 && Y > 0) {
      const vert = Y > X, a2 = Math.max(X, Y), b2 = Math.min(X, Y), c2 = a2 - b2, V = pair(a2, vert), O = pair(c2, vert), W = pair(b2, !vert);
      S.push(st(T('الصورة القياسية', 'Standard form'), vert ? `${ys} + ${src} = 1` : `${src} + ${ys} = 1`), cen, st(T(`العدد الأكبر تحت ${vert ? 'y' : 'x'}، فالمحور الأكبر ${vert ? 'رأسي' : 'أفقي'}`, `The larger number is under ${vert ? 'y' : 'x'}, so the major axis is ${vert ? 'vertical' : 'horizontal'}`), `a² = ${N(a2)} ∴ a = ${rt(a2)}\nb² = ${N(b2)} ∴ b = ${rt(b2)}`), st(T('في القطع الناقص c² = a² − b²', 'For an ellipse c² = a² − b²'), `c² = ${N(a2)} − ${N(b2)} = ${N(c2)} ∴ c = ${rt(c2)}`),
        st(T('الرأسان على المحور الأكبر على بعد a من المركز', 'Vertices on the major axis, a from the centre'), V.join(' , ')), st(T('طرفا المحور الأصغر على بعد b من المركز', 'Ends of the minor axis, b from the centre'), W.join(' , ')), st(T('البؤرتان على المحور الأكبر على بعد c من المركز', 'Foci on the major axis, c from the centre'), `F₁ = ${O[0]}\nF₂ = ${O[1]}`), st(T('الاختلاف المركزي', 'Eccentricity'), ecc(c2, a2)));
      return steps('conic', S, T(`قطع ناقص مركزه ${P(N(h), N(k))}\na = ${rt(a2)} , b = ${rt(b2)} , c = ${rt(c2)}\nF₁ = ${O[0]}\nF₂ = ${O[1]}\n${ecc(c2, a2)}`, `Ellipse, centre ${P(N(h), N(k))}\na = ${rt(a2)} , b = ${rt(b2)} , c = ${rt(c2)}\nF₁ = ${O[0]}\nF₂ = ${O[1]}\n${ecc(c2, a2)}`));
    }
    const vert = Y > 0, a2 = vert ? Y : X, b2 = -(vert ? X : Y), c2 = a2 + b2, V = pair(a2, vert), O = pair(c2, vert), m2 = vert ? a2 / b2 : b2 / a2, m = Q(Math.sqrt(m2));
    let as, gen = vert ? `y − k = ±(a/b)(x − h)` : `y − k = ±(b/a)(x − h)`;
    const ys0 = k === 0 ? 'y' : `y ${k > 0 ? '−' : '+'} ${N(Math.abs(k))}`, xs0 = h === 0 ? 'x' : sh('x', h), mt = m ? (m[1] > 1 ? `(${m[0]}/${m[1]})` : m[0] === 1 ? '' : String(m[0])) : /\//.test(rt(m2)) ? `(${rt(m2)})` : rt(m2), sub = `${ys0} = ±${mt}${xs0}`;
    if (m) { // y = (p x + q)/r with whole numbers
      as = [1, -1].map(z => { let p = z * m[0], r = m[1], q = k * r - p * h; const w = Q(q); if (w && w[1] > 1) { p *= w[1]; r *= w[1]; q = w[0]; } const cf = p === 1 ? 'x' : p === -1 ? '−x' : N(p) + 'x', c = near(q, 0) ? '' : ` ${q > 0 ? '+' : '−'} ${N(Math.abs(q))}`; return r === 1 ? `y = ${cf}${c}` : c ? `y = (${cf}${c})/${r}` : `y = ${p < 0 ? '−' : ''}(${Math.abs(p) === 1 ? '' : Math.abs(p)}x)/${r}`; });
    } else as = [`${ys0} = ${mt}${xs0}`, `${ys0} = −${mt}${xs0}`];
    S.push(st(T('الصورة القياسية', 'Standard form') + (vert ? ' (y − k)²/a² − (x − h)²/b² = 1' : ' (x − h)²/a² − (y − k)²/b² = 1'), vert ? `${ys} − ${src} = 1` : `${src} − ${ys} = 1`), cen,
      st(T(`الحد الموجب فيه ${vert ? 'y' : 'x'}، فالمحور القاطع ${vert ? 'رأسي' : 'أفقي'}`, `The positive term has ${vert ? 'y' : 'x'}, so the transverse axis is ${vert ? 'vertical' : 'horizontal'}`), `a² = ${N(a2)} ∴ a = ${rt(a2)}\nb² = ${N(b2)} ∴ b = ${rt(b2)}`),
      st(T('في القطع الزائد c² = a² + b²', 'For a hyperbola c² = a² + b²'), `c² = ${N(a2)} + ${N(b2)} = ${N(c2)} ∴ c = ${rt(c2)}`),
      st(T('الرأسان على المحور القاطع على بعد a من المركز', 'Vertices on the transverse axis, a from the centre'), V.join(' , ')), st(T('البؤرتان على المحور القاطع على بعد c من المركز', 'Foci on the transverse axis, c from the centre'), `F₁ = ${O[0]}\nF₂ = ${O[1]}`),
      st(T('معادلتا خطي التقارب ', 'Asymptotes ') + gen, sub), st(T('إذن', 'So'), as.join('\n')), st(T('الاختلاف المركزي', 'Eccentricity'), ecc(c2, a2)));
    return steps('conic', S, T(`المركز ${P(N(h), N(k))}\na = ${rt(a2)} , b = ${rt(b2)} , c = ${rt(c2)}\nF₁ = ${O[0]}\nF₂ = ${O[1]}\n${as.join('\n')}\n${ecc(c2, a2)}`, `Centre ${P(N(h), N(k))}\na = ${rt(a2)} , b = ${rt(b2)} , c = ${rt(c2)}\nF₁ = ${O[0]}\nF₂ = ${O[1]}\n${as.join('\n')}\n${ecc(c2, a2)}`));
  }
  function ecc(c2, a2) { const v = Math.sqrt(c2 / a2), q = Q(v), d = +v.toFixed(2); return q ? `e = c/a = ${N(v)}` + (q[1] > 1 ? (near(+v.toFixed(4), v) ? ` = ${+v.toFixed(4)}` : ` ≈ ${d}`) : '') : `e = c/a = ${rt(c2 / a2)} ≈ ${d}`; }
  window.MWTask = function (text, l) { const r = old.apply(this, arguments); if (r) return r; lang = l === 'ar' ? 'ar' : 'en'; try { return solve(text); } catch (e) { return null; } };
  window.MWConic = (t, l) => { lang = l || 'ar'; return solve(t); };
})();
