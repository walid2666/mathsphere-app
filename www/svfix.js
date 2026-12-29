// Web 238 (2026-12-20): accuracy fixes for the offline solver, found by a 700-problem audit
// (KG → sec3). Solver.js calls window.MWFix(text, lang, solve0) before its own engine;
// a handler returns a full result {kind, steps, answer} or null, and a post-fix may correct
// the engine's own result. Egyptian textbook method and notation throughout.
(function () {
  const LI = l => Math.max(0, ['ar', 'en', 'fr', 'es', 'pt'].indexOf(l || 'ar'));
  let lang = 'ar';
  const T = (...a) => a[LI(lang)] || a[1];
  const st = (t, m) => ({ t, m: m == null ? '' : m });
  const M = s => String(s).replace(/-/g, '−');
  const PR = s => M(String(s).trim().replace(/\s*\*\s*/g, '').replace(/\^\(?(\d+)\)?/g, (m, n) => SUP(n)).replace(/\s*([+=<>≤≥]|−|-)\s*/g, ' $1 ').replace(/\(\s*-\s*/g, '(−').replace(/\s+/g, ' ')).replace(/^ − /, '−');
  const near = (v, d) => Math.abs(v - Math.round(v * d) / d) < 1e-9;
  const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a || 1; };
  // number → exact fraction text when it is one with a small denominator, else 4 decimals
  function num(v) {
    if (!isFinite(v)) return v > 0 ? '∞' : '−∞';
    if (near(v, 1)) return M(String(Math.round(v)));
    for (let d = 2; d <= 64; d++) if (near(v * d, 1)) { const n = Math.round(v * d), g = gcd(n, d); return M((n / g) + '/' + (d / g)); }
    return M(String(Math.round(v * 1e4) / 1e4));
  }
  const dec = v => M(String(Math.round(v * 1e4) / 1e4));
  const SUP = s => String(s).replace(/[0-9−-]/g, c => '⁰¹²³⁴⁵⁶⁷⁸⁹'['0123456789'.indexOf(c)] || '⁻');
  const SUB = s => String(s).replace(/[0-9]/g, c => '₀₁₂₃₄₅₆₇₈₉'[c]);
  // light normaliser for pattern matching (keeps the user's own text for display)
  const nz = s => String(s).trim().replace(/[٠-٩]/g, c => '٠١٢٣٤٥٦٧٨٩'.indexOf(c)).replace(/٫/g, '.')
    .replace(/[−–]/g, '-').replace(/[×✕]/g, '*').replace(/÷/g, '/').replace(/²/g, '^2').replace(/³/g, '^3')
    .replace(/π/g, 'pi').replace(/جتا/g, 'cos').replace(/ظا/g, 'tan').replace(/جا/g, 'sin').replace(/س/g, 'x')
    .replace(/<=/g, '≤').replace(/>=/g, '≥').replace(/\s+/g, ' ');
  // tiny expression evaluator for numbers and x (JS Math, degrees for trig when deg=true)
  function jsfn(src, deg) {
    let s = nz(src).replace(/°/g, '').replace(/\be\b/g, 'E').replace(/\bpi\b/g, 'PI')
      .replace(/√\s*\(/g, 'sqrt(').replace(/√\s*([0-9.]+|x)/g, 'sqrt($1)').replace(/∛\s*\(/g, 'cbrt(').replace(/∛\s*([0-9.]+|x)/g, 'cbrt($1)')
      .replace(/\bln\(/g, 'LN(').replace(/\blog\(/g, 'LG(')
      .replace(/(\d)\s*([a-zA-Z(])/g, '$1*$2').replace(/\)\s*([a-zA-Z0-9(])/g, ')*$1').replace(/\bx\s*\(/g, 'x*(').replace(/\^/g, '**')
      .replace(/\b(sqrt|cbrt|sin|cos|tan|abs|LN|LG|exp)(\([^()]*\))\*\*(\(-?[0-9.]+\)|-?[0-9.]+|x)/g, '(($1$2)**$3)')
      .replace(/(?<![a-zA-Z)])(\([^()]*\)|[a-zA-Z0-9_.]+)\*\*(\(-?[0-9.]+\)|-?[0-9.]+|x)/g, '($1**$2)');
    if (/[^0-9a-zA-Z_+\-*/().,\s]/.test(s)) return null;
    const ok = (s.match(/[a-zA-Z_]+/g) || []).every(w => /^(x|E|PI|sqrt|cbrt|sin|cos|tan|abs|LN|LG|exp)$/.test(w));
    if (!ok) return null;
    const k = deg ? 'Math.PI/180*' : '';
    try {
      return new Function('x', `const E=Math.E,PI=Math.PI,sqrt=Math.sqrt,cbrt=Math.cbrt,abs=Math.abs,exp=Math.exp,LN=Math.log,LG=(a,b)=>b==null?Math.log10(a):Math.log(a)/Math.log(b),sin=t=>Math.sin(${k}t),cos=t=>Math.cos(${k}t),tan=t=>Math.tan(${k}t);return (${s});`);
    } catch (e) { return null; }
  }
  const ev = (src, x, deg) => { const f = jsfn(src, deg); if (!f) return NaN; try { return f(x); } catch (e) { return NaN; } };

  // ---------- exact values of special angles (degrees) ----------
  const EX = {
    sin: { 0: '0', 30: '1/2', 45: '1/√2', 60: '√3/2', 90: '1' },
    cos: { 0: '1', 30: '√3/2', 45: '1/√2', 60: '1/2', 90: '0' },
    tan: { 0: '0', 30: '1/√3', 45: '1', 60: '√3' }
  };
  function trigDeg(s0) {
    const m = nz(s0).match(/^(sin|cos|tan)\s*\(?\s*(-?\d+(?:\.\d+)?)\s*°?\s*\)?$/);
    if (!m) return null;
    const f = m[1], a = +m[2], A = ((a % 360) + 360) % 360;
    if (f === 'tan' && A % 180 === 90) {
      return { kind: 'arith', steps: [st(T('المعطى', 'Given', 'Donnée', 'Dato', 'Dado'), `tan ${M(a)}°`),
        st(T('∵ tan θ = sin θ ÷ cos θ ،  cos ' + M(a) + '° = 0', '∵ tan θ = sin θ ÷ cos θ and cos ' + M(a) + '° = 0', '∵ tan θ = sin θ ÷ cos θ et cos ' + M(a) + '° = 0', '∵ tan θ = sen θ ÷ cos θ y cos ' + M(a) + '° = 0', '∵ tan θ = sen θ ÷ cos θ e cos ' + M(a) + '° = 0'), `tan ${M(a)}° = ${M(Math.sin(A * Math.PI / 180))} ÷ 0`),
        st('∴', T(`tan ${M(a)}° غير معرّفة`, `tan ${M(a)}° is undefined`, `tan ${M(a)}° n'est pas définie`, `tan ${M(a)}° no está definida`, `tan ${M(a)}° não está definida`))],
        answer: T('غير معرّفة', 'undefined', 'non définie', 'no definida', 'não definida') };
    }
    if (A % 30 !== 0 && A % 45 !== 0) return null;
    if (A <= 90 && a === A) return null; // first quadrant: the engine's own table already does it
    const q = A < 90 ? 1 : A < 180 ? 2 : A < 270 ? 3 : 4;
    const ref = [A, 180 - A, A - 180, 360 - A][q - 1];
    const sgn = { sin: [1, 1, -1, -1], cos: [1, -1, -1, 1], tan: [1, -1, 1, -1] }[f][q - 1];
    const val = Math.round(Math[f](A * Math.PI / 180) * 1e12) / 1e12;
    let ex = EX[f][ref];
    const exT = A % 90 === 0 ? num(val) : (sgn < 0 ? '−' : '') + ex;
    if (A % 90 === 0) ex = exT;
    const quad = [T('الأول', 'first', 'premier', 'primer', 'primeiro'), T('الثاني', 'second', 'deuxième', 'segundo', 'segundo'), T('الثالث', 'third', 'troisième', 'tercer', 'terceiro'), T('الرابع', 'fourth', 'quatrième', 'cuarto', 'quarto')][q - 1];
    const steps = [st(T('المعطى', 'Given', 'Donnée', 'Dato', 'Dado'), `${f}(${M(a)}°)`)];
    if (a !== A) steps.push(st(T('نضيف أو نطرح مضاعفات 360°', 'Add or subtract multiples of 360°', 'On ajoute ou retranche des multiples de 360°', 'Sumamos o restamos múltiplos de 360°', 'Somamos ou subtraímos múltiplos de 360°'), `${f}(${M(a)}°) = ${f} ${A}°`));
    if (A % 90 !== 0 && q > 1) {
      steps.push(st(T(`الزاوية ${A}° في الربع ${quad}، وزاويتها المرجعية ${ref}°`, `${A}° is in the ${quad} quadrant; reference angle ${ref}°`, `${A}° est dans le ${quad} quadrant ; angle de référence ${ref}°`, `${A}° está en el ${quad} cuadrante; ángulo de referencia ${ref}°`, `${A}° está no ${quad} quadrante; ângulo de referência ${ref}°`),
        `${f} ${A}° = ${sgn < 0 ? '−' : ''}${f} ${ref}°`));
    }
    steps.push(st('∴', `${f}(${M(a)}°) = ${exT}` + (/√|\//.test(ex) ? ` ≈ ${dec(val)}` : '')));
    return { kind: 'arith', steps, answer: exT + (/√|\//.test(ex) ? ` ≈ ${dec(val)}` : '') };
  }

  // ---------- sin(x) = cos(a°), tan(x) = tan(a°) ... ----------
  function trigEq(s0, solve0) {
    const s = nz(s0);
    if (/pi/.test(s)) return null;
    const m = s.match(/^(sin|cos|tan)\s*\(?\s*x\s*\)?\s*=\s*(-?)\s*(sin|cos|tan)\s*\(?\s*(-?\d+(?:\.\d+)?)\s*°?\s*\)?$/);
    if (!m) return null;
    const f = m[1], g = m[3], a = +m[4], neg = m[2] ? -1 : 1;
    const v = neg * Math.round(Math[g](a * Math.PI / 180) * 1e12) / 1e12;
    if (!isFinite(v) || Math.abs(v) > 1e9) return null;
    const r = solve0(`${f}(x) = ${v}`, lang);
    if (!r || r.kind === 'error') return null;
    const st0 = st(T('المعادلة', 'Equation', 'Équation', 'Ecuación', 'Equação'), `${f}(x) = ${neg < 0 ? '−' : ''}${g} ${M(a)}°`);
    let conv;
    if (f !== g && f !== 'tan' && g !== 'tan' && neg > 0) {
      conv = st(T('∵ ' + g + ' θ = ' + f + '(90° − θ)', '∵ ' + g + ' θ = ' + f + '(90° − θ)'), `${g} ${M(a)}° = ${f}(90° − ${M(a)}°) = ${f} ${M(90 - a)}°` + (Math.abs(v) < 1 ? `  ≈ ${dec(v)}` : ''));
    } else conv = st(T('نحسب الطرف الأيمن', 'Work out the right side', 'On calcule le membre de droite', 'Calculamos el lado derecho', 'Calculamos o lado direito'), `${neg < 0 ? '−' : ''}${g} ${M(a)}° = ${num(v)}`);
    r.steps = [st0, conv].concat((r.steps || []).slice(1));
    return r;
  }

  // ---------- log_b(A) = n, log(A) = n, ln(A) = n : write in exponential form ----------
  function logEq(s0, solve0) {
    const s = nz(s0);
    let m = s.match(/^log\s*\((.+),\s*(\d+(?:\.\d+)?)\s*\)\s*=\s*(-?\d+(?:\.\d+)?)$/), A, b, n, bT;
    if (m) { A = m[1]; b = +m[2]; n = +m[3]; }
    else if ((m = s.match(/^log\s*_?\s*(\d+(?:\.\d+)?)\s*\((.+)\)\s*=\s*(-?\d+(?:\.\d+)?)$/))) { A = m[2]; b = +m[1]; n = +m[3]; }
    else if ((m = s.match(/^log\s*\(([^,]+)\)\s*=\s*(-?\d+(?:\.\d+)?)$/))) { A = m[1]; b = 10; n = +m[2]; }
    else if ((m = s.match(/^ln\s*\((.+)\)\s*=\s*(-?\d+(?:\.\d+)?)$/))) { A = m[1]; b = 'e'; n = +m[2]; }
    else return null;
    if (!/x/.test(A) || /log|ln|\^\s*\(?\s*x|=/.test(A)) return null;
    const rhs = b === 'e' ? Math.exp(n) : Math.pow(b, n);
    if (!isFinite(rhs)) return null;
    const rhsT = b === 'e' ? (n === 1 ? 'e' : `e${SUP(M(n))}`) : `${b}${SUP(M(n))}`;
    const rhsV = b === 'e' ? dec(rhs) : num(rhs);
    const r = solve0(`${A} = ${b === 'e' ? rhs : rhsV.replace(/−/g, '-')}`, lang);
    if (!r || r.kind === 'error' || !r.answer) return null;
    const lhsT = b === 'e' ? `ln(${PR(A)})` : b === 10 ? `log(${PR(A)})` : `log${SUB(b)}(${PR(A)})`;
    const steps = [st(T('المعادلة', 'Equation', 'Équation', 'Ecuación', 'Equação'), `${lhsT} = ${M(n)}`),
      st(T('بالتحويل إلى الصورة الأسية: logb a = n ⟺ a = bⁿ', 'Exponential form: logb a = n ⟺ a = bⁿ', 'Forme exponentielle : logb a = n ⟺ a = bⁿ', 'Forma exponencial: logb a = n ⟺ a = bⁿ', 'Forma exponencial: logb a = n ⟺ a = bⁿ'), `${PR(A)} = ${rhsT} = ${rhsV}`)];
    (r.steps || []).slice(1).forEach(x => { if (!/التحقق|Check|Vérif|Compro|Verifi/.test(x.t || '')) steps.push(x); });
    const xs = Array.isArray(r.sol) && r.sol.every(v => typeof v === 'number') ? r.sol.slice() : (String(r.answer).match(/−?\d+(?:\.\d+)?(?:\/\d+)?/g) || []).map(t => t.replace('−', '-').split('/').reduce((p, q) => +p / +q));
    const okAll = xs.length && xs.every(x => ev(A, x) > 0);
    if (xs.length) steps.push(st(T('التحقق: يجب أن يكون ما داخل اللوغاريتم موجبًا', 'Check: the quantity inside the log must be positive', 'Vérification : la quantité dans le log doit être positive', 'Comprobación: lo de dentro del log debe ser positivo', 'Verificação: o que está dentro do log deve ser positivo'),
      xs.map(x => `${A.trim() === 'x' ? 'x' : PR(A).replace(/x/g, '(' + M(x) + ')')} = ${num(ev(A, x))} ${ev(A, x) > 0 ? '> 0 ✓' : '≤ 0 ✗'}`).join('   ,   ')));
    if (!okAll) {
      const good = xs.filter(x => ev(A, x) > 0);
      return { kind: 'equation', steps, answer: good.length ? good.map(x => 'x = ' + num(x)).join('   ') : T('لا يوجد حل', 'no solution', 'pas de solution', 'sin solución', 'sem solução') };
    }
    return { kind: 'equation', steps, answer: r.answer, sol: r.sol };
  }

  // ---------- quadratic with Δ < 0: roots in ℂ (Egypt sec1) ----------
  function quadComplex(r) {
    if (!r || r.kind !== 'equation' || !Array.isArray(r.steps)) return r;
    const k = r.steps.findIndex(x => /Δ\s*<\s*0/.test(x.t || '') || /±\s*i√/.test(String(x.m || '')));
    const abc = r.steps.map(x => String(x.m || '')).find(m => /a\s*=.*b\s*=.*c\s*=/.test(m));
    if (k < 0 || !abc) return r;
    const g = n => +((abc.match(new RegExp(n + '\\s*=\\s*(−?[\\d.]+(?:/\\d+)?)')) || [])[1] || 'NaN').replace('−', '-').split('/').reduce((p, q) => p / q);
    const a = g('a'), b = g('b'), c = g('c'), D = b * b - 4 * a * c;
    if (![a, b, c].every(isFinite) || D >= 0) return r;
    const re = -b / (2 * a), im = Math.sqrt(-D) / (2 * Math.abs(a));
    const sq = Math.round(Math.sqrt(-D)), exact = sq * sq === -D;
    const imT = exact ? (near(im, 1) ? (im === 1 ? '' : num(im)) : num(im)) : (() => {
      let o = 1, i = -D; for (let f = 2; f * f <= i; f++) while (i % (f * f) === 0) { i /= f * f; o *= f; }
      const d = 2 * Math.abs(a), gg = gcd(o, d), on = o / gg, dd = d / gg;
      return (on === 1 ? '' : on) + '√' + i + (dd === 1 ? '' : '/' + dd);
    })();
    const reT = re === 0 ? '' : num(re) + ' ';
    const pm = re === 0 ? '±' : '±';
    const root = `${reT}${pm} ${/[√/]/.test(imT) ? '(' + imT + ')' : imT}i`.replace(/^± /, '±');
    r.steps.splice(k + 1, 0,
      st(T('∵ i² = −1  ∴ √(' + M(D) + ') = ' + (exact ? sq : '√' + (-D)) + 'i', '∵ i² = −1  ∴ √(' + M(D) + ') = ' + (exact ? sq : '√' + (-D)) + 'i'), `x = (${num(-b)} ± ${exact ? sq : '√' + (-D)}i) ÷ ${num(2 * a)}`),
      st(T('∴ في مجموعة الأعداد المركبة', '∴ in the complex numbers', '∴ dans les nombres complexes', '∴ en los números complejos', '∴ nos números complexos'), `x = ${root}`));
    r.answer = T('لا يوجد حل في ح ،  وفي ك: ', 'no real solution;  in ℂ: ', 'pas de solution réelle ; dans ℂ : ', 'sin solución real; en ℂ: ', 'sem solução real; em ℂ: ') + `x = ${root}`;
    r.croots = [[re, im], [re, -im]];
    return r;
  }

  // ---------- quadratic inequality: sign of the function ----------
  function quadIneq(s0, solve0) {
    const s = nz(s0);
    const ops = s.match(/[<>≤≥]/g);
    if (!ops || ops.length !== 1 || /[a-wyz]/i.test(s.replace(/\b(sin|cos|tan|sqrt)\b/g, ''))) return null;
    if (!/\^\s*2/.test(s)) return null;
    const op = ops[0], [L, R] = s.split(op);
    if (!L.trim() || !R.trim()) return null;
    const f = x => ev(L, x) - ev(R, x);
    // leading coefficient from three samples (the expression must be quadratic)
    const y0 = f(0), y1 = f(1), y2 = f(-1), a = (y1 + y2 - 2 * y0) / 2, b = (y1 - y2) / 2, c = y0;
    if (![a, b, c].every(isFinite) || Math.abs(a) < 1e-12 || Math.abs(f(3) - (9 * a + 3 * b + c)) > 1e-7 || Math.abs(f(7.5) - (56.25 * a + 7.5 * b + c)) > 1e-6) return null;
    const P = (() => { let t = ''; [[a, 'x²'], [b, 'x'], [c, '']].forEach(([k, v], i) => { if (Math.abs(k) < 1e-12) return; const kk = Math.abs(k); t += (t ? (k < 0 ? ' − ' : ' + ') : (k < 0 ? '−' : '')) + (kk === 1 && v ? '' : num(kk)) + v; }); return t; })();
    const D = b * b - 4 * a * c;
    const strict = op === '<' || op === '>', wantPos = op === '>' || op === '≥';
    const steps = [st(T('المتباينة', 'Inequality', 'Inéquation', 'Inecuación', 'Inequação'), PR(s)),
      st(T('نضع f(x) ونبحث إشارتها', 'Let f(x) and study its sign', 'On pose f(x) et on étudie son signe', 'Sea f(x); estudiamos su signo', 'Seja f(x); estudamos o seu sinal'), `f(x) = ${P}`)];
    const R1 = n => num(n);
    let ans;
    const sa = a > 0;
    if (D > 1e-12) {
      let x1 = (-b - Math.sqrt(D)) / (2 * a), x2 = (-b + Math.sqrt(D)) / (2 * a); if (x1 > x2) [x1, x2] = [x2, x1];
      const rr = solve0(`${P.replace(/−/g, '-').replace(/²/g, '^2')} = 0`, lang);
      steps.push(st(T('أصفار الدالة: f(x) = 0', 'Zeros of f: f(x) = 0', 'Zéros de f : f(x) = 0', 'Ceros de f: f(x) = 0', 'Zeros de f: f(x) = 0'),
        (rr && rr.steps && (rr.steps.find(x => /^\(x/.test(String(x.m || ''))) || {}).m ? String(rr.steps.find(x => /^\(x/.test(String(x.m || ''))).m).replace(/\s*=\s*0\s*$/, '') + ' = 0  ⟹  ' : '') + `x = ${R1(x1)}  ${T('أو', 'or', 'ou', 'o', 'ou')}  x = ${R1(x2)}`));
      steps.push(st(sa ? T('∵ معامل x² موجب ∴ f(x) سالبة بين الصفرين وموجبة خارجهما', '∵ coefficient of x² > 0 ∴ f(x) < 0 between the zeros and > 0 outside', '∵ coefficient de x² > 0 ∴ f(x) < 0 entre les zéros et > 0 à l’extérieur', '∵ coeficiente de x² > 0 ∴ f(x) < 0 entre los ceros y > 0 fuera', '∵ coeficiente de x² > 0 ∴ f(x) < 0 entre os zeros e > 0 fora')
        : T('∵ معامل x² سالب ∴ f(x) موجبة بين الصفرين وسالبة خارجهما', '∵ coefficient of x² < 0 ∴ f(x) > 0 between the zeros and < 0 outside', '∵ coefficient de x² < 0 ∴ f(x) > 0 entre les zéros et < 0 à l’extérieur', '∵ coeficiente de x² < 0 ∴ f(x) > 0 entre los ceros y < 0 fuera', '∵ coeficiente de x² < 0 ∴ f(x) > 0 entre os zeros e < 0 fora'),
        `${M('x < ' + R1(x1))} : ${sa ? '+' : '−'}   |   ${R1(x1)} < x < ${R1(x2)} : ${sa ? '−' : '+'}   |   x > ${R1(x2)} : ${sa ? '+' : '−'}`));
      const between = wantPos !== sa;
      ans = between ? (strict ? `]${R1(x1)} , ${R1(x2)}[` : `[${R1(x1)} , ${R1(x2)}]`)
        : (strict ? `ح − [${R1(x1)} , ${R1(x2)}]  =  ]−∞ , ${R1(x1)}[ ∪ ]${R1(x2)} , ∞[` : `ح − ]${R1(x1)} , ${R1(x2)}[  =  ]−∞ , ${R1(x1)}] ∪ [${R1(x2)} , ∞[`);
      if (lang !== 'ar') ans = ans.replace(/ح − [^=]+=\s+/, '');
    } else {
      const x0 = -b / (2 * a), R = lang === 'ar' ? 'ح' : 'ℝ', E = '∅';
      if (Math.abs(D) <= 1e-12) {
        steps.push(st(T('Δ = 0 ،  للدالة صفر واحد مكرر', 'Δ = 0: one repeated zero', 'Δ = 0 : un zéro double', 'Δ = 0: un cero doble', 'Δ = 0: um zero duplo'), `x = ${R1(x0)}`));
        steps.push(st(T('إشارة f(x) هي إشارة معامل x² عدا عند الصفر', 'f(x) has the sign of the x² coefficient except at the zero', 'f(x) a le signe du coefficient de x² sauf au zéro', 'f(x) tiene el signo del coeficiente de x² salvo en el cero', 'f(x) tem o sinal do coeficiente de x² exceto no zero'), sa ? 'f(x) ≥ 0' : 'f(x) ≤ 0'));
        const same = wantPos === sa;
        ans = same ? (strict ? `${R} − {${R1(x0)}}` : R) : (strict ? E : `{${R1(x0)}}`);
      } else {
        steps.push(st(T('Δ < 0 ،  لا توجد أصفار حقيقية', 'Δ < 0: no real zeros', 'Δ < 0 : pas de zéro réel', 'Δ < 0: sin ceros reales', 'Δ < 0: sem zeros reais'), `Δ = ${num(D)}`));
        steps.push(st(T('إشارة f(x) هي إشارة معامل x² دائمًا', 'f(x) always has the sign of the x² coefficient', 'f(x) a toujours le signe du coefficient de x²', 'f(x) siempre tiene el signo del coeficiente de x²', 'f(x) tem sempre o sinal do coeficiente de x²'), sa ? 'f(x) > 0' : 'f(x) < 0'));
        ans = wantPos === sa ? R : E;
      }
    }
    steps.push(st(T('∴ مجموعة الحل', '∴ Solution set', '∴ Ensemble des solutions', '∴ Conjunto solución', '∴ Conjunto solução'), ans));
    return { kind: 'inequality', steps, answer: ans };
  }

  // ---------- matrix arithmetic: A ± B, A × B, k × A ----------
  function matrixArith(s0) {
    const s = nz(s0).replace(/\s+/g, '');
    if (!/^\(?-?\d*\.?\d*\*?\[\[[-\d.,\[\]]+\]\]\)?([+\-*](-?\d+(\.\d+)?\*?)?\[\[[-\d.,\[\]]+\]\])*$/.test(s) || !/\]\][+\-*]|\d\*?\[\[|^-?\d/.test(s)) return null;
    const toks = s.match(/\[\[[-\d.,\[\]]+\]\]|-?\d+(?:\.\d+)?|[+\-*]/g);
    if (!toks) return null;
    let mats = [], i = 0;
    const parseM = t => { try { const a = JSON.parse(t); return Array.isArray(a) && a.every(r => Array.isArray(r) && r.length === a[0].length) ? a : null; } catch (e) { return null; } };
    const fmt = A => A.map(r => '[ ' + r.map(v => num(v)).join('   ') + ' ]').join('\n');
    const steps = [];
    // left to right with × before ± (only 2-3 terms are realistic)
    const terms = []; let cur = null, sign = 1, pend = null;
    for (const t of toks) {
      if (t === '+' || t === '-') { if (cur) terms.push([sign, cur]); cur = null; sign = t === '-' ? -1 : 1; continue; }
      if (t === '*') continue;
      if (/^\[\[/.test(t)) {
        const A = parseM(t); if (!A) return null;
        if (!cur) cur = { k: pend == null ? 1 : pend, mats: [A] }; else cur.mats.push(A);
        pend = null;
      } else { if (cur) return null; pend = (pend == null ? 1 : pend) * +t; }
    }
    if (cur) terms.push([sign, cur]);
    if (!terms.length) return null;
    const mul = (A, B) => {
      if (A[0].length !== B.length) return null;
      return A.map((r, i) => B[0].map((_, j) => r.reduce((s, v, k) => s + v * B[k][j], 0)));
    };
    const lab = (n, A) => `${n} = ${fmt(A)}`;
    let total = null;
    for (const [sg, t] of terms) {
      let P = t.mats[0];
      for (let j = 1; j < t.mats.length; j++) {
        const A = P, B = t.mats[j], C = mul(A, B);
        if (!C) return { kind: 'matrix', steps: [st(T('شرط الضرب: عدد أعمدة الأولى = عدد صفوف الثانية', 'To multiply, columns of the first = rows of the second', 'Pour multiplier : colonnes de la 1re = lignes de la 2e', 'Para multiplicar: columnas de la 1.ª = filas de la 2.ª', 'Para multiplicar: colunas da 1.ª = linhas da 2.ª'), `${A.length}×${A[0].length} , ${B.length}×${B[0].length}`)], answer: T('الضرب غير ممكن', 'the product is not defined', 'le produit n’est pas défini', 'el producto no está definido', 'o produto não está definido') };
        steps.push(st(T('حاصل الضرب: نضرب كل صف في الأولى في كل عمود في الثانية', 'Product: each row of the first times each column of the second', 'Produit : chaque ligne de la 1re par chaque colonne de la 2e', 'Producto: cada fila de la 1.ª por cada columna de la 2.ª', 'Produto: cada linha da 1.ª por cada coluna da 2.ª'),
          `(${A.length}×${A[0].length}) × (${B.length}×${B[0].length}) = (${A.length}×${B[0].length})`));
        steps.push(st('', C.map((r, i) => r.map((v, j) => `c${SUB(i + 1)}${SUB(j + 1)} = ` + A[i].map((a, k) => `(${num(a)})(${num(B[k][j])})`).join(' + ') + ` = ${num(v)}`).join('\n')).join('\n')));
        P = C;
      }
      if (t.k !== 1) { steps.push(st(T('ضرب عدد في مصفوفة: نضرب كل عنصر', 'Scalar × matrix: multiply every entry', 'Réel × matrice : on multiplie chaque coefficient', 'Escalar × matriz: multiplicamos cada elemento', 'Escalar × matriz: multiplicamos cada elemento'), `${num(t.k)} × ${fmt(P)}`)); P = P.map(r => r.map(v => v * t.k)); }
      if (sg < 0) P = P.map(r => r.map(v => -v));
      if (total == null) total = P;
      else {
        if (total.length !== P.length || total[0].length !== P[0].length) return { kind: 'matrix', steps: [st(T('شرط الجمع: المصفوفتان من النوع نفسه', 'To add, both matrices must have the same order', 'Pour additionner, même format', 'Para sumar, mismo orden', 'Para somar, mesma ordem'), '')], answer: T('الجمع غير ممكن', 'not defined', 'non défini', 'no definido', 'não definido') };
        steps.push(st(sg < 0 ? T('الطرح: نطرح العناصر المتناظرة', 'Subtract corresponding entries', 'On soustrait les coefficients correspondants', 'Restamos los elementos correspondientes', 'Subtraímos os elementos correspondentes') : T('الجمع: نجمع العناصر المتناظرة', 'Add corresponding entries', 'On additionne les coefficients correspondants', 'Sumamos los elementos correspondientes', 'Somamos os elementos correspondentes'), ''));
        total = total.map((r, i) => r.map((v, j) => v + P[i][j]));
      }
    }
    steps.unshift(st(T('المعطى', 'Given', 'Donnée', 'Dato', 'Dado'), M(s0.trim())));
    steps.push(st('∴', fmt(total)));
    return { kind: 'matrix', steps, answer: fmt(total) };
  }

  // ---------- integrals the engine left to "advanced methods" ----------
  function intRule(f0) {
    const f = nz(f0).replace(/\s+/g, '').replace(/^\((.*)\)$/, '$1');
    let m, k = 1, g = f;
    if ((m = g.match(/^(\d+(?:\.\d+)?)\*?(.+)$/)) && !/^\d+(\.\d+)?$/.test(g)) { k = +m[1]; g = m[2]; }
    const kk = v => (k === 1 ? '' : num(k) + ' × ');
    const out = (F, why, Fjs) => ({ F: (k === 1 ? '' : num(k)) + F, why, Fjs: (k === 1 ? '' : k + '*') + '(' + Fjs + ')' });
    const lin = s => { const t = s.match(/^(-?\d*(?:\.\d+)?)\*?x([+-]\d+(?:\.\d+)?)?$/); if (!t) return null; const a = t[1] === '' ? 1 : t[1] === '-' ? -1 : +t[1]; return { a, b: t[2] ? +t[2] : 0 }; };
    // √x, x^(p/q), 1/√x
    if (g === 'sqrt(x)' || g === '√x' || g === '√(x)') return out('(2/3)x^(3/2)', T('∫ xⁿ dx = xⁿ⁺¹ ÷ (n + 1) ،  √x = x^(1/2)', '∫ xⁿ dx = xⁿ⁺¹ ÷ (n + 1), √x = x^(1/2)'), '2/3*x**1.5');
    if (/^1\/(sqrt\(x\)|√x|√\(x\))$/.test(g)) return out('2√x', T('1 ÷ √x = x^(−1/2) ،  ∫ xⁿ dx = xⁿ⁺¹ ÷ (n + 1)', '1 ÷ √x = x^(−1/2), ∫ xⁿ dx = xⁿ⁺¹ ÷ (n + 1)'), '2*Math.sqrt(x)');
    if ((m = g.match(/^x\^\(?(-?\d+)\/(\d+)\)?$/))) { const n = +m[1] / +m[2], p = num(n + 1); return out(`(1/(${p}))x^(${p})`.replace('(1/(1))', ''), T('قاعدة القوة: ∫ xⁿ dx = xⁿ⁺¹ ÷ (n + 1)', 'Power rule: ∫ xⁿ dx = xⁿ⁺¹ ÷ (n + 1)'), `x**${n + 1}/${n + 1}`); }
    // (ax+b)^n
    if ((m = g.match(/^\((.+)\)\^\(?(-?\d+)\)?$/)) && lin(m[1]) && +m[2] !== -1) {
      const { a, b } = lin(m[1]), n = +m[2], d = a * (n + 1);
      return out(`(${PR(m[1])})${SUP(n + 1)} ÷ ${num(d)}`, T('∫ (ax + b)ⁿ dx = (ax + b)ⁿ⁺¹ ÷ (a(n + 1))', '∫ (ax + b)ⁿ dx = (ax + b)ⁿ⁺¹ ÷ (a(n + 1))'), `(${a}*x+${b})**${n + 1}/${d}`);
    }
    // e^(ax+b), e^x
    if ((m = g.match(/^e\^\(?([^()]+)\)?$/)) && lin(m[1])) {
      const { a, b } = lin(m[1]);
      return out((a === 1 ? '' : `(1/${num(a)})`) + `e^(${M(m[1].replace(/\*/g, ''))})`, T('∫ e^(ax + b) dx = e^(ax + b) ÷ a', '∫ e^(ax + b) dx = e^(ax + b) ÷ a'), `Math.exp(${a}*x+${b})/${a}`);
    }
    // sec²(ax)
    if ((m = g.match(/^sec\(([^()]+)\)\^2$/) || g.match(/^sec\^2\(([^()]+)\)$/) || g.match(/^1\/cos\(([^()]+)\)\^2$/)) && lin(m[1])) {
      const { a, b } = lin(m[1]);
      return out((a === 1 ? '' : `(1/${num(a)})`) + `tan(${M(m[1].replace(/\*/g, ''))})`, T('∫ sec²(ax) dx = tan(ax) ÷ a', '∫ sec²(ax) dx = tan(ax) ÷ a'), `Math.tan(${a}*x+${b})/${a}`);
    }
    return null;
  }
  function integralFix(s0, r) {
    if (!r || r.kind !== 'integral') return r;
    const adv = /متقدمة|advanced|avanzad|avançad|avancée/.test(String(r.answer)) || (r.steps || []).some(x => /التقريب العددي|numerically|Simpson/.test((x.t || '') + (x.m || '')));
    if (!adv) return r;
    const s = nz(s0);
    let m = s.match(/^(?:∫|integral|تكامل|int(?=\s*\())\s*(?:_\s*\(?([-0-9.pi]+)\)?\s*\^\s*\(?([-0-9.pi]+)\)?)?\s*(.*?)\s*(?:dx)?$/i), lo, hi, f;
    if (m) { lo = m[1]; hi = m[2]; f = m[3]; }
    const m2 = s.match(/^(?:∫|integral|تكامل)\s*(.+?)\s*(?:dx\s*)?(?:from|من)\s*(-?[0-9.]+|pi)\s*(?:to|إلى|الى|حتى)\s*(-?[0-9.]+|pi)\s*$/i);
    if (m2) { f = m2[1]; lo = m2[2]; hi = m2[3]; }
    if (!f) return r;
    const R = intRule(f);
    if (!R) return r;
    const Ff = new Function('x', 'return ' + R.Fjs.replace(/\^/g, '**'));
    const steps = [st(T(lo != null ? 'التكامل المحدد' : 'التكامل', lo != null ? 'Definite integral' : 'Integral', lo != null ? 'Intégrale définie' : 'Intégrale', lo != null ? 'Integral definida' : 'Integral', lo != null ? 'Integral definida' : 'Integral'), (lo != null ? `∫ [${M(lo).replace('pi', 'π')} → ${M(hi).replace('pi', 'π')}]  ` : '∫ ') + M(f.replace(/^\((.*)\)$/, '$1')).replace(/\*/g, '') + ' dx'),
      st(R.why, `F(x) = ${R.F}`)];
    if (lo == null) { steps.push(st('∴', `F(x) = ${R.F} + C`)); return { kind: 'integral', steps, answer: `${R.F} + C`, graph: r.graph }; }
    const a = lo === 'pi' ? Math.PI : +lo, b = hi === 'pi' ? Math.PI : +hi, Fa = Ff(a), Fb = Ff(b), v = Fb - Fa;
    if (![Fa, Fb].every(isFinite)) return r;
    steps.push(st(T('بالتعويض بحدي التكامل', 'Substitute the limits', 'On remplace par les bornes', 'Sustituimos los límites', 'Substituímos os limites'), `F(${M(hi).replace('pi', 'π')}) − F(${M(lo).replace('pi', 'π')}) = ${num(Fb)} − (${num(Fa)}) = ${num(v)}`));
    return { kind: 'integral', steps, answer: `= ${num(v)}`, graph: r.graph };
  }

  // ---------- limits: sin(ax)/(bx) by the school rule; ∞ sign ----------
  function limTrig(s0) {
    const s = nz(s0).replace(/\s+/g, '');
    const m = s.match(/^(?:lim|نها|نهاية)x(?:→|->)0(.+)$/i);
    if (!m) return null;
    let e = m[1].replace(/^\((.*)\)$/, '$1');
    const co = t => t === '' ? 1 : t === '-' ? -1 : +t;
    const F = '(sin|tan)', A = '\\(?(-?\\d*(?:\\.\\d+)?)\\*?x\\)?';
    let k, a, b, kind;
    if ((k = e.match(new RegExp(`^${F}\\(${A}\\)\\/\\(?${A}\\)?$`)))) { a = co(k[2]); b = co(k[3]); kind = k[1] + '/x'; }
    else if ((k = e.match(new RegExp(`^\\(?${A}\\)?\\/${F}\\(${A}\\)$`)))) { b = co(k[1]); a = co(k[3]); kind = 'x/' + k[2]; }
    else if ((k = e.match(new RegExp(`^${F}\\(${A}\\)\\/${F}\\(${A}\\)$`)))) { a = co(k[2]); b = co(k[4]); kind = k[1] + '/' + k[3]; }
    else return null;
    if (!a || !b) return null;
    const v = kind.startsWith('x/') ? b / a : a / b;
    const rule = kind.startsWith('x/') ? `lim(x → 0) ax ÷ ${kind.slice(2)}(bx) = a ÷ b` : kind.endsWith('/x') ? `lim(x → 0) ${kind.slice(0, 3)}(ax) ÷ (bx) = a ÷ b` : `lim(x → 0) ${kind.slice(0, 3)}(ax) ÷ ${kind.slice(4)}(bx) = a ÷ b`;
    const shown = M(m[1]).replace(/\*/g, '').replace(/\//g, ' ÷ ');
    const steps = [st(T('النهاية', 'Limit', 'Limite', 'Límite', 'Limite'), `lim(x → 0) ${shown}`),
      st(T('بالتعويض المباشر نحصل على 0/0 ، فنستخدم النظرية', 'Direct substitution gives 0/0, so we use the theorem', 'La substitution directe donne 0/0 : on utilise le théorème', 'La sustitución directa da 0/0: usamos el teorema', 'A substituição direta dá 0/0: usamos o teorema'), rule),
      st('∴', `= ${kind.startsWith('x/') ? num(b) + ' ÷ ' + num(a) : num(a) + ' ÷ ' + num(b)} = ${num(v)}`)];
    return { kind: 'limit', steps, answer: num(v) };
  }
  function limInfSign(s0, r) {
    if (!r || r.kind !== 'limit' || !/^\s*[−-]?∞\s*$/.test(String(r.answer))) return r;
    const s = nz(s0).replace(/\s+/g, '');
    const m = s.match(/^(?:lim|نها|نهاية)x(?:→|->)(-?)(?:∞|inf|infinity)(.+)$/i);
    if (!m) return r;
    const neg = !!m[1], X = neg ? -1e7 : 1e7, val = ev(m[2], X), val2 = ev(m[2], X * 10);
    if (!isFinite(val) || !isFinite(val2) || Math.abs(val2) < Math.abs(val)) return r;
    const sign = val < 0 ? '−∞' : '∞';
    const last = r.steps[r.steps.length - 1];
    if (last && /∞/.test(last.m || '')) {
      last.t = T('∵ درجة البسط > درجة المقام ،  والإشارة هي إشارة خارج قسمة المعاملين الرئيسيين', '∵ degree of numerator > degree of denominator; the sign is that of the leading terms', '∵ degré du numérateur > degré du dénominateur ; le signe est celui des termes dominants', '∵ grado del numerador > grado del denominador; el signo es el de los términos principales', '∵ grau do numerador > grau do denominador; o sinal é o dos termos principais');
      last.m = '= ' + sign;
    }
    r.answer = sign;
    return r;
  }

  // ---------- small post-fixes ----------
  function postFix(s0, r) {
    if (!r || !Array.isArray(r.steps)) return r;
    const s = nz(s0);
    // inverse trig: the angle in degrees
    if (/^(sin|cos|tan)⁻¹|^a(sin|cos|tan)\(/.test(s) && r.kind === 'arith' && /^−?\d+(\.\d+)?$/.test(String(r.answer).trim())) {
      r.answer = String(r.answer).trim() + '°';
      r.steps.forEach(x => { if (/^a(sin|cos|tan)d$/.test(x.t || '')) x.t = T('باستخدام الآلة الحاسبة', 'Using the calculator', 'À la calculatrice', 'Con la calculadora', 'Com a calculadora'); if (typeof x.m === 'string' && /=\s*−?\d+(\.\d+)?$/.test(x.m)) x.m += '°'; });
    }
    // raw function names used as step labels
    r.steps.forEach(x => {
      if (x.t === 'log10') x.t = T('∵ log a = n  ⟺  10ⁿ = a', '∵ log a = n  ⟺  10ⁿ = a');
      else if (x.t === 'log') x.t = /^ln/.test(s) ? T('∵ ln a = n  ⟺  eⁿ = a', '∵ ln a = n  ⟺  eⁿ = a') : T('∵ logb a = n  ⟺  bⁿ = a', '∵ logb a = n  ⟺  bⁿ = a');
      else if (x.t === 'gcd') x.t = T('العامل المشترك الأكبر', 'Greatest common factor', 'Plus grand commun diviseur', 'Máximo común divisor', 'Máximo divisor comum');
      else if (x.t === 'lcm') x.t = T('المضاعف المشترك الأصغر', 'Least common multiple', 'Plus petit commun multiple', 'Mínimo común múltiplo', 'Mínimo múltiplo comum');
      else if (x.t === 'mean') x.t = T('المتوسط = مجموع القيم ÷ عددها', 'Mean = sum of the values ÷ how many there are', 'Moyenne = somme des valeurs ÷ leur nombre', 'Media = suma de los valores ÷ cuántos son', 'Média = soma dos valores ÷ quantos são');
      else if (x.t === 'median') x.t = T('الوسيط: القيمة الوسطى بعد ترتيب القيم', 'Median: the middle value after sorting', 'Médiane : la valeur centrale après tri', 'Mediana: el valor central tras ordenar', 'Mediana: o valor central após ordenar');
      else if (/^(sin|cos|tan|sind|cosd|tand|sqrt|cbrt|exp|abs)$/.test(x.t || '')) x.t = T('باستخدام الآلة الحاسبة', 'Using the calculator', 'À la calculatrice', 'Con la calculadora', 'Com a calculadora');
    });
    return r;
  }

  // ---------- web 409: wrong or missing answers found by the December QA ----------
  const GIVEN = () => T('المعطى', 'Given', 'Donnée', 'Dato', 'Dado');
  const UNDEF = () => T('غير معرّف', 'undefined', 'non défini', 'no definido', 'não definido');
  const DIV = () => T('التكامل غير موجود (تباعدي)', 'The integral does not exist (it diverges)', 'L’intégrale n’existe pas (elle diverge)', 'La integral no existe (diverge)', 'A integral não existe (diverge)');
  const sci = (m, e) => M(String(Math.round(m * 1e4) / 1e4)) + ' × 10' + SUP(e);
  // 1.26e+30 → 1.2677 × 10³⁰
  const sciText = t => String(t).replace(/([−-]?\d+(?:\.\d+)?)e([+−-]?)(\d+)/g, (m, a, g, b) => sci(+a.replace('−', '-'), (g === '+' ? '' : g ? '-' : '') + b));

  // text the engine misreads → the same problem in a form it reads
  function clean(e) {
    let s = nz(e);
    const raw = String(e).trim().replace(/[٠-٩]/g, c => '٠١٢٣٤٥٦٧٨٩'.indexOf(c)).replace(/٫/g, '.').replace(/[−–]/g, '-').replace(/\s+/g, ' '); // nz turns the letter س into x
    // thousands separators: 1,000 + 2,000
    if (/\d{1,3}(,\d{3})+(?!\d)/.test(s) && /[+\-*/=]/.test(s) && !/[a-z(\[]/i.test(s) && !/(^|[^\d])\d{1,3},\d{1,2}(?!\d)|,\s|\d{4,},|(^|[^\d,])0,\d/.test(s)) s = s.replace(/(\d),(?=\d{3}(?!\d))/g, '$1');
    // terms with a zero coefficient: x² + 0x − 81 = 0
    if (/(^|[^\d.])0\s*\*?\s*x/.test(s) && !/->|→|lim|∫|d\/d/.test(s) && /=|[<>≤≥]/.test(s)) {
      s = s.replace(/[+\-]\s*0\s*\*?\s*x(\^\d+)?(?![\d^])/g, '').replace(/(^|[=<>≤≥])\s*0\s*\*?\s*x(\^\d+)?\s*(?=[+\-=<>≤≥]|$)/g, '$1 ')
        .replace(/(^|[=<>≤≥])\s*\+/g, '$1').replace(/(^|[=<>≤≥])\s*(?=$|[=<>≤≥])/g, (m, a) => a + ' 0 ').trim();
    }
    s = s.replace(/√\s*-\s*(\d+(?:\.\d+)?)/g, '√(-$1)');
    s = s.replace(/\b(?:arc)(sin|cos|tan)\b/g, 'a$1').replace(/\b(sin|cos|tan)\s*\^\s*\(?\s*-\s*1\s*\)?/g, 'a$1').replace(/\b(a(?:sin|cos|tan))\s+(-?\d+(?:\.\d+)?)/g, '$1($2)');
    // a% of b, raise / lower by a%
    let m;
    if ((m = s.match(/^(\d+(?:\.\d+)?)\s*[%٪]\s*(?:of|من|de)\s*(\d+(?:\.\d+)?)\s*[=؟?]*$/i))) return `${m[1]}% × ${m[2]}`;
    if ((m = raw.match(/^(?:زيادة|increase)\s+(\d+(?:\.\d+)?)\s+(?:بنسبة|by)\s+(\d+(?:\.\d+)?)\s*[%٪]$/i))) return `${m[1]} × (1 + ${m[2]}/100)`;
    if ((m = raw.match(/^(?:تخفيض|خصم|نقص|decrease)\s+(\d+(?:\.\d+)?)\s+(?:بنسبة|by)\s+(\d+(?:\.\d+)?)\s*[%٪]$/i))) return `${m[1]} × (1 − ${m[2]}/100)`;
    if ((m = raw.match(/^(?:احسب |أوجد )?مساحة (?:ال)?مثلث\s+(?:طول )?قاعدته\s*(\d+(?:\.\d+)?)\D*?ارتفاعه\s*(\d+(?:\.\d+)?)\D*$/))) return `1/2 × ${m[1]} × ${m[2]}`;
    // named calculations on a list of numbers
    const L = '((?:[\\s:,،()و]|and|et|y|e|of|de|للأعداد|للعددين|للقيم|بين|هو)*)(-?\\d[\\d\\s.,،و()a-z-]*)$', list = t => (t.match(/-?\d+(?:\.\d+)?/g) || []);
    for (const [w, f] of [['ق\\s*\\.?\\s*م\\s*\\.?\\s*أ\\s*\\.?|العامل المشترك الأ(?:كبر|على)|gcd|gcf|hcf|pgcd|mcd|mdc', 'gcd'], ['م\\s*\\.?\\s*م\\s*\\.?\\s*أ\\s*\\.?|المضاعف المشترك الأ(?:صغر|دنى)|lcm|ppcm|mcm|mmc', 'lcm'], ['(?:ال)?(?:متوسط|وسط)(?: الحسابي)?|mean|average', 'mean'], ['(?:ال)?وسيط|median', 'median']]) {
      if ((m = raw.match(new RegExp(`^(?:احسب |أوجد |find |the )*(?:${w})${L}`, 'i')))) { const n = list(m[2]); if (n.length > 1) return `${f}(${n.join(', ')})`; }
    }
    // proportion a : b = x : c
    if ((m = s.match(/^([^:=]+):([^:=]+)=([^:=]+):([^:=]+)$/)) && /x/.test(s)) {
      const w = t => /^\s*(\d+(\.\d+)?|x)\s*$/.test(t) ? t.trim() : `(${t.trim()})`;
      return `${w(m[1])}/${w(m[2])} = ${w(m[3])}/${w(m[4])}`;
    }
    // sec, csc, cot of an angle in degrees (the engine took them in radians)
    if (/\b(sec|csc|cosec|cot)\b/.test(s) && !/[xyθ=]|lim|d\/d|∫|pi/.test(s)) {
      s = s.replace(/\b(sec|csc|cosec|cot)\s*(?:\(\s*(-?[\d.]+)\s*°?\s*\)|(-?[\d.]+)\s*°?)/g, (k, f, a, b) => { const v = a || b; return f === 'cot' ? `(cos(${v})/sin(${v}))` : `(1/${f === 'sec' ? 'cos' : 'sin'}(${v}))`; });
    }
    return s === nz(e) ? null : s;
  }

  // sec 60°, csc 30°, cot 45°, and tan(π/2) and the like
  function recipTrig(s0, solve0) {
    const s = nz(s0);
    let m = s.match(/^(sin|cos|tan|sec|csc|cosec|cot)\s*\(?\s*(-?)(\d*)\s*\*?\s*pi\s*(?:\/\s*(\d+))?\s*\)?$/), a, f, from = '';
    if (m) { f = m[1]; a = (m[2] ? -1 : 1) * (m[3] === '' ? 1 : +m[3]) * 180 / (m[4] ? +m[4] : 1); from = `${M(m[2] + m[3])}π${m[4] ? '/' + m[4] : ''} = ${num(a)}°`; }
    else if ((m = s.match(/^(sec|csc|cosec|cot)\s*(?:\(\s*(-?\d+(?:\.\d+)?)\s*°?\s*\)|(-?\d+(?:\.\d+)?)\s*°?)$/))) { f = m[1]; a = +(m[2] || m[3]); }
    else return null;
    if (f === 'cosec') f = 'csc';
    const R = Math.PI / 180, S = Math.round(Math.sin(a * R) * 1e12) / 1e12, C = Math.round(Math.cos(a * R) * 1e12) / 1e12;
    if (/^(sin|cos)$/.test(f) || f === 'tan' && C) return null;
    const A = num(a) + '°', up = f === 'cot' ? C : f === 'tan' ? S : 1, dn = f === 'sec' || f === 'tan' ? C : S;
    const rule = { sec: 'sec θ = 1 ÷ cos θ', csc: 'csc θ = 1 ÷ sin θ', cot: 'cot θ = cos θ ÷ sin θ', tan: 'tan θ = sin θ ÷ cos θ' }[f];
    const steps = [st(GIVEN(), from ? `${f}(${from.split(' = ')[0]})` : `${f}(${A})`)];
    if (from) steps.push(st(T('نحوّل إلى الدرجات', 'Change to degrees', 'On convertit en degrés', 'Pasamos a grados', 'Convertemos para graus'), from));
    const D = f === 'sec' || f === 'tan' ? 'cos' : 'sin';
    if (!dn) {
      steps.push(st('∵ ' + rule, `${D} ${A} = 0`), st('∴', `${f} ${A}: ${UNDEF()}`));
      return { kind: 'arith', steps, answer: UNDEF() };
    }
    const v = up / dn, r = Math.round(Math.abs(v) * 1e9) / 1e9, sg = v < 0 ? '−' : '';
    const ex = [[1, '1'], [2, '2'], [Math.SQRT2, '√2'], [2 / Math.sqrt(3), '2/√3'], [Math.sqrt(3), '√3'], [1 / Math.sqrt(3), '1/√3'], [0, '0']].find(z => Math.abs(z[0] - r) < 1e-8);
    const ans = ex ? sg + ex[1] + (/√/.test(ex[1]) ? ' ≈ ' + dec(v) : '') : dec(v);
    steps.push(st('∵ ' + rule, f === 'cot' ? `cot ${A} = cos ${A} ÷ sin ${A} = ${dec(C)} ÷ ${dec(S)}` : `${f} ${A} = 1 ÷ ${D} ${A} = 1 ÷ ${near(dn, 2) ? num(dn) : dec(dn)}`), st('∴', `${f} ${A} = ${ans}`));
    return { kind: 'arith', steps, answer: ans };
  }

  // a < linear in x < b
  function chain(s0) {
    const m = nz(s0).match(/^(-?[\d./]+)\s*([<>≤≥])\s*([^<>≤≥=]*x[^<>≤≥=]*)\s*([<>≤≥])\s*(-?[\d./]+)$/);
    if (!m) return null;
    const up = c => c === '<' || c === '≤';
    if (up(m[2]) !== up(m[4])) return null;
    const p = ev(m[3], 0), q = ev(m[3], 1) - p, lo0 = ev(m[1], 0), hi0 = ev(m[5], 0);
    if (![p, q, lo0, hi0].every(isFinite) || !q || Math.abs(ev(m[3], 7) - (p + 7 * q)) > 1e-9 || Math.abs(ev(m[3], -3) - (p - 3 * q)) > 1e-9) return null;
    let a = lo0, b = hi0, s1 = m[2], s2 = m[4]; const flip = { '<': '>', '>': '<', '≤': '≥', '≥': '≤' };
    const co = q === 1 ? 'x' : q === -1 ? '−x' : `${num(q)}x`;
    const steps = [st(T('المتباينة', 'Inequality', 'Inéquation', 'Inecuación', 'Inequação'), PR(s0))];
    if (p) { a -= p; b -= p; steps.push(st(p > 0 ? T(`بطرح ${num(p)} من الأطراف الثلاثة`, `Subtract ${num(p)} from all three parts`, `On soustrait ${num(p)} aux trois membres`, `Restamos ${num(p)} en los tres miembros`, `Subtraímos ${num(p)} dos três membros`) : T(`بإضافة ${num(-p)} إلى الأطراف الثلاثة`, `Add ${num(-p)} to all three parts`, `On ajoute ${num(-p)} aux trois membres`, `Sumamos ${num(-p)} en los tres miembros`, `Somamos ${num(-p)} aos três membros`), `${num(a)} ${s1} ${co} ${s2} ${num(b)}`)); }
    if (q !== 1) {
      a /= q; b /= q; if (q < 0) { s1 = flip[s1]; s2 = flip[s2]; }
      steps.push(st(T(`بقسمة الأطراف الثلاثة على ${num(q)}${q < 0 ? ' ، ونعكس اتجاه المتباينة' : ''}`, `Divide all three parts by ${num(q)}${q < 0 ? ' and reverse the signs' : ''}`, `On divise les trois membres par ${num(q)}${q < 0 ? ' et on inverse le sens' : ''}`, `Dividimos los tres miembros entre ${num(q)}${q < 0 ? ' e invertimos el sentido' : ''}`, `Dividimos os três membros por ${num(q)}${q < 0 ? ' e invertemos o sentido' : ''}`), `${num(a)} ${s1} x ${s2} ${num(b)}`));
    }
    if (!up(s1)) { [a, b] = [b, a]; [s1, s2] = [flip[s2], flip[s1]]; }
    const none = a > b || a === b && !(s1 === '≤' && s2 === '≤'), ans = none ? '∅' : a === b ? `x = ${num(a)}` : `${num(a)} ${s1} x ${s2} ${num(b)}`;
    steps.push(st('∴', ans));
    return { kind: 'inequality', steps, answer: ans };
  }

  // the two sides are always equal (2x + 3 = 2x + 3) or never equal (5 = 3)
  function identity(s0, hadX) {
    const m = nz(s0).match(/^([^=<>≤≥]+)=([^=<>≤≥]+)$/);
    if (!m || /[a-wyz]/i.test(m[0].replace(/sin|cos|tan|sqrt|cbrt|log|ln|abs|pi|\be\b/g, '')) || /[,;:]/.test(m[0])) return null;
    const hasX = /x/.test(m[0]);
    if (!hasX && !/^[\d\s.+\-*/()^√]+$/.test(m[1] + m[2])) return null;
    let n = 0;
    for (const x of [-7.3, -3.1, -1.7, -0.6, 0.4, 0.9, 1.3, 2.7, 4.2, 6.1, 9.4]) {
      const a = ev(m[1], x), b = ev(m[2], x);
      if (!isFinite(a) || !isFinite(b)) continue;
      n++; if (Math.abs(a - b) > 1e-9 * Math.max(1, Math.abs(a))) { if (hasX) { const df = [-7.3, -3.1, -1.7, -0.6, 0.4, 0.9, 1.3, 2.7, 4.2, 6.1, 9.4].map(z => ev(m[1], z) - ev(m[2], z)).filter(isFinite); if (df.length < 9 || Math.abs(df[0]) < 1e-6 || df.some(z => Math.abs(z - df[0]) > 1e-8 * (1 + Math.abs(df[0]))) || /\/\s*(?:\([^()]*x|\d*\s*\*?\s*(?:x|[a-z]))/.test(m[0])) return null; const no = T('لا يوجد حل', 'No solution', 'Aucune solution', 'Sin solución', 'Sem solução'), k = +df[0].toFixed(6), nk = String(k).replace('-', '−'); return { kind: 'equation', steps: [st(T('المعادلة', 'Equation', 'Équation', 'Ecuación', 'Equação'), PR(s0)), st(T('ننقل الحدود إلى طرف واحد ونبسط، فتُحذف حدود المجهول', 'Move everything to one side and simplify: the unknown disappears', 'On regroupe et on simplifie : l’inconnue disparaît', 'Pasamos todo a un lado y simplificamos: la incógnita desaparece', 'Passamos tudo para um lado e simplificamos: a incógnita desaparece'), `${nk} = 0`), st(T('عبارة خاطئة، إذن لا توجد قيمة تحقق المعادلة', 'This is false, so no value satisfies the equation', 'C’est faux : aucune valeur ne convient', 'Es falso: ningún valor cumple la ecuación', 'É falso: nenhum valor satisfaz a equação'), `${nk} ≠ 0`), st('∴', no)], answer: no }; } const no = T('لا يوجد حل (العبارة خاطئة)', 'No solution (the statement is false)', 'Aucune solution (énoncé faux)', 'Sin solución (enunciado falso)', 'Sem solução (afirmação falsa)'); return { kind: 'equation', steps: [st(T('المعادلة', 'Equation', 'Équation', 'Ecuación', 'Equação'), PR(s0)), st('∴', `${num(a)} ≠ ${num(b)}`)], answer: no }; }
    }
    if (n < 4) return null;
    if (!hasX && !hadX) { const ok = T('عبارة صحيحة', 'True statement', 'Énoncé vrai', 'Enunciado verdadero', 'Afirmação verdadeira'); return { kind: 'equation', steps: [st(GIVEN(), PR(s0)), st('∴', num(ev(m[1], 0)) + ' = ' + num(ev(m[2], 0)))], answer: ok }; }
    const part = n < 11 || /\//.test(m[0]) && /x/.test(m[0].split('/').slice(1).join('/')) || /√|sqrt|ln|log/.test(m[0]);
    const all = part ? T('كل قيم x التي يكون عندها الطرفان معرّفين', 'Every x for which both sides are defined', 'Tout x pour lequel les deux membres sont définis', 'Todo x para el que ambos miembros están definidos', 'Todo x para o qual os dois membros estão definidos') : T('عدد لا نهائي من الحلول: كل عدد حقيقي', 'Infinitely many solutions: every real number', 'Une infinité de solutions : tout réel', 'Infinitas soluciones: todo número real', 'Infinitas soluções: todo número real');
    return { kind: 'equation', steps: [st(T('المعادلة', 'Equation', 'Équation', 'Ecuación', 'Equação'), PR(s0)), st(T('الطرفان متساويان دائمًا بعد التبسيط، فالمعادلة متطابقة', 'After simplifying, both sides are always equal: an identity', 'Après simplification, les deux membres sont toujours égaux : identité', 'Al simplificar, ambos miembros son siempre iguales: identidad', 'Após simplificar, os dois membros são sempre iguais: identidade'), PR(m[1]) + ' ≡ ' + PR(m[2])), st('∴', all)], answer: all };
  }

  // whole numbers too long for ordinary arithmetic: exact up to 30 digits, then a × 10ⁿ
  function big(s0) {
    const s = nz(s0).replace(/\s+/g, '').replace(/=$/, '');
    if (!/^[\d+\-*^!]+$/.test(s) || !/[*^!]/.test(s) && !/\d{15}/.test(s)) return null;
    let m, v = null, lg = null;
    const F = n => { let r = 1n; for (let i = 2n; i <= n; i++) r *= i; return r; };
    if ((m = s.match(/^(\d{1,6})!$/))) { const n = +m[1]; if (n <= 20) return null; if (n <= 400) v = F(BigInt(n)); else { lg = 0; for (let i = 2; i <= n; i++) lg += Math.log10(i); } }
    else if ((m = s.match(/^(\d{1,9})\^(\d{1,6})$/))) { const L = +m[2] * Math.log10(+m[1]); if (!(L > 15)) return null; if (L < 1000) v = BigInt(m[1]) ** BigInt(m[2]); else lg = L; }
    else if ((m = s.match(/^(\d{1,4})\^(\d{1,3})\^(\d{1,3})$/))) { const x = Math.pow(+m[2], +m[3]), L = x * Math.log10(+m[1]); if (!(L > 15)) return null; if (!isFinite(L) || L > 1e12) return null; if (L < 1000) v = BigInt(m[1]) ** BigInt(x); else lg = L; }
    else if (/^\d+([+\-*]\d+|\^\d{1,3})+$/.test(s)) {
      const tk = s.split(/(?=[+\-])|(?<=[+\-])/); let sum = 0n, sg = 1n, top = 0;
      for (const t of tk) { if (t === '+') sg = 1n; else if (t === '-') sg = -1n; else { let p = 1n; for (const f of t.split('*')) { const q = f.split('^'); if (q.length > 2 || q[1] && q[0].length * +q[1] > 1000) return null; p *= q[1] ? BigInt(q[0]) ** BigInt(q[1]) : BigInt(q[0]); } if (p > top) top = p; sum += sg * p; } }
      if (top < 9007199254740991n) return null; v = sum;
    }
    if (v == null && lg == null) return null;
    let ans;
    if (v != null) { const neg = v < 0n, d = String(neg ? -v : v); ans = d.length <= 30 ? (neg ? '−' : '') + d : (/^\d0+$/.test(d) ? '' : '≈ ') + (neg ? '−' : '') + sci(+(d[0] + '.' + d.slice(1, 7)), d.length - 1); }
    else { const k = Math.floor(lg); ans = '≈ ' + sci(Math.pow(10, lg - k), k); }
    const shown = M(s).replace(/\^(\d+)(?!\^)$/, (z, n) => /\^\d+\^/.test(s) ? z : SUP(n)).replace(/\^(\d+)(?=[+−*]|$)/g, (z, n) => /\^\d+\^/.test(s) ? z : SUP(n)).replace(/([+−*])/g, ' $1 ').replace(/\*/g, '×');
    const steps = [st(GIVEN(), shown)];
    if (/!$/.test(s)) steps.push(st(T('مضروب العدد = حاصل ضرب كل الأعداد من 1 إليه', 'n! is the product of all whole numbers from 1 to n', 'n! est le produit des entiers de 1 à n', 'n! es el producto de los enteros de 1 a n', 'n! é o produto dos inteiros de 1 a n'), `${m[1]}! = ${m[1]} × ${m[1] - 1} × ${m[1] - 2} × … × 2 × 1`));
    steps.push(st('∴', (/^≈/.test(ans) ? '' : '= ') + ans));
    return { kind: /!$/.test(s) ? 'comb' : 'arith', steps, answer: ans };
  }

  // limits at a point: the two sides are really compared
  function limSides(s0, r) {
    if (!r || r.kind !== 'limit') return r;
    const m = nz(s0).match(/^(?:lim|نها|نهاية)\s*\(?\s*x\s*(?:→|->)\s*(-?\d+(?:\.\d+)?)(?:\s*\)|\s|(?=[(√|a-z]))\s*(.+)$/i);
    if (!m) return r;
    const a = +m[1], src = m[2].replace(/\|([^|]+)\|/g, 'abs($1)'), f = h => ev(src, a + h), H = [1e-3, 1e-4, 1e-5];
    const R = H.map(h => f(h)), L = H.map(h => f(-h));
    if (![...R, ...L].every(isFinite)) return r;
    const inf = v => Math.abs(v[2]) > 20 && Math.abs(v[1]) > 1.2 * Math.abs(v[0]) && Math.abs(v[2]) > 1.2 * Math.abs(v[1]) && Math.abs(v[2] - v[1]) > Math.abs(v[1] - v[0]) * 1.05 ? Math.sign(v[2]) : 0;
    const settled = v => Math.abs(v[2] - v[1]) < 1e-2 * Math.max(1, Math.abs(v[2]));
    const ri = inf(R), li = inf(L), side = (v, i) => i ? (i > 0 ? '∞' : '−∞') : num(Math.round(v[2] * 1e3) / 1e3);
    let ans = null;
    if (ri && li && ri === li) ans = ri > 0 ? '∞' : '−∞';
    else if (ri || li || settled(R) && settled(L) && Math.abs(R[2] - L[2]) > 1e-2 * Math.max(1, Math.abs(R[2]))) ans = T('النهاية غير موجودة', 'The limit does not exist', 'La limite n’existe pas', 'El límite no existe', 'O limite não existe');
    if (!ans) return r;
    const steps = [r.steps[0], st(T('النهاية اليمنى', 'Right-hand limit', 'Limite à droite', 'Límite por la derecha', 'Limite à direita'), `x → ${num(a)}⁺ :  ${side(R, ri)}`), st(T('النهاية اليسرى', 'Left-hand limit', 'Limite à gauche', 'Límite por la izquierda', 'Limite à esquerda'), `x → ${num(a)}⁻ :  ${side(L, li)}`),
      st(ri && ri === li ? T('∵ النهايتان متفقتان في الإشارة', '∵ both sides grow with the same sign', '∵ même signe des deux côtés', '∵ el mismo signo por ambos lados', '∵ o mesmo sinal dos dois lados') : T('∵ النهاية اليمنى ≠ النهاية اليسرى', '∵ right-hand limit ≠ left-hand limit', '∵ limite à droite ≠ limite à gauche', '∵ límite derecho ≠ límite izquierdo', '∵ limite à direita ≠ limite à esquerda'), ans)];
    return { ...r, steps, answer: ans };
  }

  // definite integrals across a point where the function is not bounded
  function intPole(s0, r) {
    if (!r || r.kind !== 'integral') return r;
    const m = nz(s0).trim().match(/^∫\s*_?\s*\(?(-?[\d.]+|-?pi)\)?\s*\^\s*(?:\((-?[\d.]+|-?pi)\)|(-?[\d.]+|-?pi)\s)\s*(.+?)\s*dx$/);
    if (!m) return r;
    const V = t => /pi/.test(t) ? (t[0] === '-' ? -1 : 1) * Math.PI : +t, a = V(m[1]), b = V(m[2] || m[3]), f = x => ev(m[4], x);
    if (!(b > a)) return r;
    const N = 600, w = (b - a) / N, P = [];
    const g = x => { const v = Math.abs(f(x)); return isFinite(v) ? v : Infinity; };
    const G = []; for (let i = 0; i <= N; i++) G.push(g(a + i * w));
    for (let i = 0; i <= N; i++) {
      if (G[i] < (G[i - 1] ?? 0) || G[i] < (G[i + 1] ?? 0) || G[i] < 1) continue;
      let lo = Math.max(a, a + (i - 1) * w), hi = Math.min(b, a + (i + 1) * w), x = a + i * w;
      if (G[i] !== Infinity) { for (let k = 0; k < 70; k++) { const p = lo + (hi - lo) * .382, q = lo + (hi - lo) * .618; if (g(p) > g(q)) hi = q; else lo = p; } x = (lo + hi) / 2; if (g(x) < 1e6) continue; }
      P.push(x);
    }
    if (!P.length) return r;
    for (const p of P) for (const d of [1, -1]) {
      const at = h => { const x = p + d * h; return x <= a - 1e-12 || x >= b + 1e-12 ? 0 : g(x) * h; }, u = at(1e-3), v = at(1e-5);
      if (u && v > u * .5) {
        const z = num(Math.round(p * 1e6) / 1e6), at0 = Math.abs(p - Math.PI / 2) < 1e-5 ? 'π/2' : z;
        return { ...r, steps: [r.steps[0], st(T(`الدالة غير محدودة عند x = ${at0} داخل فترة التكامل`, `The function is unbounded at x = ${at0}, inside the interval`, `La fonction n’est pas bornée en x = ${at0}`, `La función no está acotada en x = ${at0}`, `A função não é limitada em x = ${at0}`), ''), st('∴', DIV())], answer: DIV() };
      }
    }
    if (!/Infinity|NaN/.test(String(r.answer))) return r;
    // unbounded but integrable (1/√x): tanh-sinh rule
    let S = 0; const c = (a + b) / 2, k = (b - a) / 2, h = 1 / 32;
    for (let i = -130; i <= 130; i++) { const t = i * h, u = Math.PI / 2 * Math.sinh(t), x = c + k * Math.tanh(u), W = Math.PI / 2 * Math.cosh(t) / Math.cosh(u) ** 2, y = f(x); if (isFinite(y) && x > a && x < b) S += y * W; }
    const v = S * k * h, t = near(Math.round(v * 1e5) / 1e5, 12) ? num(Math.round(v * 1e5) / 1e5) : '≈ ' + dec(v);
    return { ...r, steps: [r.steps[0], st(T('بالتقريب العددي', 'Numerically', 'Numériquement', 'Numéricamente', 'Numericamente'), t)], answer: /^≈/.test(t) ? t : '= ' + t };
  }

  // nothing like "Infinity", "NaN", "undefined" or 1.2e+30 may reach the pupil
  function tidy(s0, r, solve0) {
    if (!r || r.answer == null) return r;
    const s = nz(s0);
    if (/^(log|ln)\b/.test(s) && /Infinity|i$|NaN/.test(String(r.answer))) { r.answer = UNDEF(); r.steps = [st(GIVEN(), PR(s0)), st(T('اللوغاريتم معرّف للأعداد الموجبة فقط', 'A logarithm is defined for positive numbers only', 'Le logarithme n’est défini que pour les nombres positifs', 'El logaritmo solo está definido para números positivos', 'O logaritmo só está definido para números positivos'), UNDEF())]; return r; }
    if (r.kind === 'limit' && /NaN/.test(String(r.answer))) { const no = T('النهاية غير موجودة', 'The limit does not exist', 'La limite n’existe pas', 'El límite no existe', 'O limite não existe'); r.steps = [r.steps[0], st('∴', no)]; r.answer = no; return r; }
    if (r.kind === 'function' && /[<>≤≥]/.test(String(r.answer))) return solve0('+', lang);
    if (r.kind === 'arith' && !/[a-z]/i.test(s) && /^≈?\s*−?[\d.]+(e[+−-]?\d+)?$/.test(String(r.answer))) { // very small results were rounded to 0
      const v = ev(s, 0), w = +String(r.answer).replace('≈', '').replace(/−/g, '-');
      if (v && isFinite(v) && Math.abs(v) < 1e-3 && Math.abs(w - v) > 1e-3 * Math.abs(v)) { const k = Math.floor(Math.log10(Math.abs(v))), a = '≈ ' + sci(v / Math.pow(10, k), k), z = r.steps[r.steps.length - 1]; r.answer = a; if (r.steps.length > 1 && z.t === '∴') z.m = a; else r.steps.push(st('∴', a)); }
    }
    if (/Infinity|NaN|undefined(?!$)/.test(String(r.answer)) && r.kind !== 'limit') { r.answer = UNDEF(); r.steps = (r.steps || []).filter(x => !/Infinity|NaN/.test(x.m || '')); r.steps.push(st('∴', UNDEF())); return r; }
    r.answer = typeof r.answer === 'string' ? sciText(r.answer) : r.answer;
    (r.steps || []).forEach(x => { if (typeof x.m === 'string') x.m = sciText(x.m).replace(/-?Infinity/g, z => z[0] === '-' ? '−∞' : '∞'); });
    return r;
  }

  // ================= Web 438 (2026-12-29): gaps found by the full audit =================
  // Each handler below returns null when the input is not its case. Exact fractions throughout.
  const EQ = () => T('المعادلة', 'Equation', 'Équation', 'Ecuación', 'Equação');
  const INEQ = () => T('المتباينة', 'Inequality', 'Inéquation', 'Inecuación', 'Inequação');
  const SOLSET = () => T('∴ مجموعة الحل', '∴ Solution set', '∴ Ensemble des solutions', '∴ Conjunto solución', '∴ Conjunto solução');
  const NOREAL = () => T('لا يوجد حل حقيقي', 'no real solution', 'pas de solution réelle', 'sin solución real', 'sem solução real');
  // PR, but fractional powers stay readable, × stays visible between numbers, and a sign after = or < sits on its number
  const SH = s => { const K = []; return PR(String(s).replace(/\^\((-?\d+)\/(\d+)\)/g, (m, a, b) => { K.push(`^(${M(a)}/${b})`); return '\uE000'; }).replace(/([\d)%])\*(?=[\d(])/g, '$1×')).replace(/([<>≤≥=(] ?)− (?=[\dx√|(])/g, '$1−').replace(/×/g, ' × ').replace(/\uE000/g, () => K.shift()); };
  const OR = () => T('أو', 'or', 'ou', 'o', 'ou');

  // ---------- text: unicode fractions, Arabic digits, separators, mixed numbers ----------
  const UF = { '½': '1/2', '⅓': '1/3', '⅔': '2/3', '¼': '1/4', '¾': '3/4', '⅕': '1/5', '⅖': '2/5', '⅗': '3/5', '⅘': '4/5', '⅙': '1/6', '⅚': '5/6', '⅐': '1/7', '⅛': '1/8', '⅜': '3/8', '⅝': '5/8', '⅞': '7/8', '⅑': '1/9', '⅒': '1/10' };
  const UFR = new RegExp('(\\d?)\\s*([' + Object.keys(UF).join('') + '])', 'g');
  // a fraction needs brackets when a power, a division or a product touches it
  const tight = (s, i, n, f) => /[/÷:^]\s*$/.test(s.slice(0, i)) || /^\s*(?:\^|[²³]|[a-zπ√(\u0633\u0635])/i.test(s.slice(i + n)) ? `(${f})` : f;
  // 1½ → 1 1/2 ,  ½x → (1/2)x
  const uni = s => String(s).replace(/⁄/g, '/').replace(UFR, (m, d, c, i, all) => d ? d + ' ' + UF[c] : (m.match(/^\s*/)[0]) + tight(all, i, m.length, UF[c]));
  // 1 1/2 → 3/2
  const mixed = s => s.replace(/(^|[^\d.,/^])(\d+)\s+(\d+)\s*\/\s*(\d+)(?![\d.,])/g, (m, p, w, a, b, i, all) => +b && +a < +b ? p + tight(all, i + p.length, m.length - p.length, (+w * +b + +a) + '/' + b) : m);
  function norm(s) {
    s = String(s).replace(/[٠-٩]/g, c => '٠١٢٣٤٥٦٧٨٩'.indexOf(c)).replace(/[۰-۹]/g, c => '۰۱۲۳۴۵۶۷۸۹'.indexOf(c));
    s = s.replace(/(\d)٬(?=\d{3}(?!\d))/g, '$1').replace(/(\d)\s*٫\s*(\d)/g, '$1.$2').replace(/٪/g, '%');
    // a comma between two digits, never inside brackets: (2,3) is a point, C(5,2) has two inputs, 1,2,3 is a list
    let deep = 0, out = '', buf = '';
    const flush = () => { out += deep ? buf : buf.replace(/(^|[^\d.,،])(\d+(?:[,،.]\d+)+)(?![\d]|[,،.]\d)/g, (m, p, t) => {
      const u = t.replace(/،/g, ',');
      if (/^[1-9]\d{0,2}(,\d{3})+(\.\d+)?$/.test(u)) return p + u.replace(/,/g, '');   // 1,000   12,345.6
      if (/^[1-9]\d{0,2}(\.\d{3})+,\d+$/.test(u)) return p + u.replace(/\./g, '').replace(',', '.'); // 1.234,56
      if (/^\d+,\d+$/.test(u)) return p + u.replace(',', '.');                           // 0,5
      return m;
    }); buf = ''; };
    for (const c of s) { if (/[([{]/.test(c)) { flush(); deep++; out += c; } else if (/[)\]}]/.test(c)) { flush(); deep = Math.max(0, deep - 1); out += c; } else buf += c; }
    flush();
    return mixed(uni(out)).trim();
  }
  window.MWNorm = s => { try { return norm(s == null ? '' : s); } catch (e) { return String(s); } };
  // the form the handlers read: x, y, ^, *, /, ≤, ≥, no spaces around operators
  const N = s => nz(uni(s).replace(/٪/g, '%').replace(/=\s*</g, '≤').replace(/=\s*>/g, '≥').replace(/⩽/g, '≤').replace(/⩾/g, '≥')).replace(/ص/g, 'y').replace(/،/g, ',').replace(/\s*([-+*/^=<>≤≥(),|])\s*/g, '$1').trim();

  // ---------- exact fractions and polynomials in x, y ----------
  const fr = (n, d = 1) => { if (!d) throw 0; if (d < 0) { n = -n; d = -d; } const g = gcd(n, d); n /= g; d /= g; if (!Number.isSafeInteger(n) || !Number.isSafeInteger(d)) throw 0; return { n: n || 0, d }; };
  const fa = (a, b) => fr(a.n * b.d + b.n * a.d, a.d * b.d), fm = (a, b) => fr(a.n * b.n, a.d * b.d), fv = a => a.n / a.d, fneg = a => fr(-a.n, a.d);
  const ft = a => M(a.d === 1 ? String(a.n) : a.n + '/' + a.d);
  const pa = (A, B, k = 1) => { const R = { ...A }; for (const i in B) { const v = fa(R[i] || fr(0), fr(B[i].n * k, B[i].d)); if (v.n) R[i] = v; else delete R[i]; } return R; };
  const pm = (A, B) => { let R = {}; for (const i in A) for (const j in B) { const [a, b] = i.split(',').map(Number), [c, d] = j.split(',').map(Number); if (a + b + c + d > 12) throw 0; R = pa(R, { [(a + c) + ',' + (b + d)]: fm(A[i], B[j]) }); } return R; };
  const pc = n => n.n ? { '0,0': n } : {}, isC = P => Object.keys(P).every(k => k === '0,0'), cv = P => P['0,0'] || fr(0);
  // text → { n, d } (one fraction) and the list of every denominator met; throws when it is anything else
  function parse(src) {
    const tk = src.match(/\d+(?:\.\d+)?|\.\d+|[xy]|[-+*/^()]|\S/g) || []; let i = 0; const dens = [];
    const mul = (a, b) => ({ n: pm(a.n, b.n), d: pm(a.d, b.d) });
    const div = (a, b) => { if (!Object.keys(b.n).length) throw 0; if (!isC(b.n)) dens.push(b.n); return { n: pm(a.n, b.d), d: pm(a.d, b.n) }; };
    const prim = () => {
      const t = tk[i++]; let r;
      if (t === '(') { r = sum(); if (tk[i++] !== ')') throw 0; }
      else if (/^[\d.]/.test(t || '')) { const [, f = ''] = t.split('.'); r = { n: pc(fr(+t.replace('.', ''), Math.pow(10, f.length))), d: pc(fr(1)), num: 1 }; }
      else if (t === 'x' || t === 'y') r = { n: { [t === 'x' ? '1,0' : '0,1']: fr(1) }, d: pc(fr(1)) };
      else throw 0;
      if (tk[i] === '^') { let k; if (tk[i + 1] === '(' && tk[i + 3] === ')') { k = +tk[i + 2]; i += 4; } else { k = +tk[i + 1]; i += 2; } if (!Number.isInteger(k) || k < 0 || k > 9 || tk[i] === '^') throw 0; const b = r; r = { n: pc(fr(1)), d: pc(fr(1)), num: b.num }; while (k--) r = mul(r, b); r.num = b.num; }
      return r;
    };
    // 1/2x is (1/2)x but 1/xy keeps the product below, like the engine
    const juxt = stop => { let r = prim(); while (i < tk.length && /^[\d.xy(]/.test(tk[i]) && !(stop && r.num)) { const q = prim(); r = mul(r, q); } return r; };
    const unary = stop => { if (tk[i] === '-') { i++; const r = unary(stop); return { n: pa({}, r.n, -1), d: r.d, num: r.num }; } if (tk[i] === '+') { i++; return unary(stop); } return juxt(stop); };
    const prod = () => { let r = unary(false); for (;;) { if (tk[i] === '*') { i++; r = mul(r, unary(false)); } else if (tk[i] === '/') { i++; r = div(r, unary(r.num || isC(r.n) && isC(r.d))); } else if (i < tk.length && /^[\d.xy(]/.test(tk[i])) r = mul(r, juxt(false)); else return r; } };
    const sum = () => { let r = prod(); while (tk[i] === '+' || tk[i] === '-') { const k = tk[i++] === '+' ? 1 : -1, b = prod(); r = { n: pa(pm(r.n, b.d), pm(b.n, r.d), k), d: pm(r.d, b.d) }; } return r; };
    const r = sum(); if (i < tk.length) throw 0;
    return { n: r.n, d: r.d, dens };
  }
  const tryParse = s => { try { return s ? parse(s) : null; } catch (e) { return null; } };
  // polynomial in x only → [c0, c1, c2 …]
  const arr = P => { const A = []; for (const k in P) { const [i, j] = k.split(',').map(Number); if (j) return null; A[i] = P[k]; } for (let i = 0; i < A.length; i++) A[i] = A[i] || fr(0); return A.length ? A : [fr(0)]; };
  const trim = A => { while (A.length > 1 && !A[A.length - 1].n) A.pop(); return A; };
  // polynomial text, highest power first: x² − 5x + 6 (v: name of each term)
  const terms = L => { let t = ''; L.forEach(([k, v]) => { if (!k.n) return; const a = ft(fr(Math.abs(k.n), k.d)); t += (t ? (k.n < 0 ? ' − ' : ' + ') : k.n < 0 ? '−' : '') + (a === '1' && v ? '' : /\//.test(a) && v ? `(${a})` : a) + v; }); return t || '0'; };
  const pt = A => terms(A.map((c, i) => [c, i ? 'x' + (i > 1 ? SUP(i) : '') : '']).reverse());
  const under = A => { const t = pt(A); return /^(\d+|x[²³⁴-⁹]?)$/.test(t) ? t : `(${t})`; }; // a denominator, bracketed when needed
  const divmod = (A, B) => { A = A.slice(); const Q = []; for (let k = A.length - B.length; k >= 0; k--) { const q = fm(A[k + B.length - 1], fr(B[B.length - 1].d, B[B.length - 1].n)); Q[k] = q; B.forEach((b, j) => { A[k + j] = fa(A[k + j], fneg(fm(q, b))); }); } return [Q.length ? Q : [fr(0)], trim(A)]; };
  // whole coefficients without a common factor; k is what was taken out
  const prim = A => { let l = 1, g = 0; A.forEach(c => { l = l * c.d / gcd(l, c.d); }); A.forEach(c => { if (c.n) g = g ? gcd(g, c.n * l / c.d) : Math.abs(c.n * l / c.d); }); if (A[A.length - 1].n < 0) g = -g; return { k: fr(g, l), p: A.map(c => fm(c, fr(l, g))) }; };
  const pgcd = (A, B) => { A = trim(A.slice()); B = trim(B.slice()); if (A.length < B.length) [A, B] = [B, A]; while (B.length > 1 || B[0].n) { const r = A.length < B.length ? A : divmod(A, B)[1]; A = B; B = r; } return prim(A).p; };
  const divisors = n => { n = Math.abs(n); if (n > 1e9) throw 0; const o = []; for (let i = 1; i * i <= n; i++) if (n % i === 0) { o.push(i); if (i * i !== n) o.push(n / i); } return o; };
  // factors over the rationals: { k, fs: [{ p, m }] }, roots from large to small as the engine writes them
  function factorPoly(A) {
    let { k, p } = prim(trim(A.slice())); const lin = [];
    const val = (P, n, d) => P.reduceRight((s, c) => s * n / d + c.n, 0);
    while (p.length > 1 && !p[0].n) { lin.push([0, 1]); p = p.slice(1); }
    if (p.length > 2) {
      const ds = divisors(p[p.length - 1].n), ns = divisors(p[0].n);
      for (const d of ds) for (const n0 of ns) for (const n of [n0, -n0]) { if (gcd(n, d) !== 1) continue; while (p.length > 1 && Math.abs(val(p, n, d)) < 1e-6) { const [q, r] = divmod(p, [fr(-n), fr(d)]); if (r.length > 1 || r[0].n) break; lin.push([n, d]); p = q; } }
    } else if (p.length === 2) { lin.push([-p[0].n / gcd(p[0].n, p[1].n), p[1].n / gcd(p[0].n, p[1].n)]); p = [fr(1)]; }
    const fs = []; lin.sort((a, b) => b[0] / b[1] - a[0] / a[1]).forEach(([n, d]) => { const l = fs[fs.length - 1]; if (l && l.r[0] === n && l.r[1] === d) l.m++; else fs.push({ r: [n, d], p: [fr(-n), fr(d)], m: 1 }); });
    if (p.length > 1) fs.push({ p, m: 1 });
    // the constant that is left over so that k × product = A
    let lead = k; fs.forEach(f => { if (f.r) for (let i = 0; i < f.m; i++) lead = fm(lead, f.p[1]); else lead = fm(lead, f.p[f.p.length - 1]); });
    return { k: fm(k, fm(A[trim(A.slice()).length - 1], fr(lead.d, lead.n))), fs };
  }
  const factorText = ({ k, fs }) => { const one = fs.length === 1 && fs[0].m === 1 && k.n === 1 && k.d === 1; const kt = k.d === 1 && Math.abs(k.n) === 1 && fs.length ? (k.n < 0 ? '−' : '') : k.d === 1 || !fs.length ? ft(k) : `(${ft(k)})`; const isX = f => f.p.length === 2 && !f.p[0].n && f.p[1].n === 1; return kt + fs.filter(isX).concat(fs.filter(f => !isX(f))).map(f => (isX(f) ? 'x' : one ? pt(f.p) : `(${pt(f.p)})`) + (f.m > 1 ? SUP(f.m) : '')).join(''); };
  // √n in simplest form: [outside, inside]
  const rad = n => { let o = 1; for (let f = 2; f * f <= n; f++) while (n % (f * f) === 0) { n /= f * f; o *= f; } return [o, n]; };
  // real roots of a polynomial with their exact text, small to large; null when they cannot be written simply
  function rootsOf(A) {
    const out = [];
    for (const f of factorPoly(A).fs) {
      if (f.r) out.push({ v: f.r[0] / f.r[1], t: ft(fr(f.r[0], f.r[1])), m: f.m });
      else if (f.p.length === 3) {
        const [c, b, a] = f.p.map(z => z.n), D = b * b - 4 * a * c; if (D < 0) continue;
        const [o, s] = rad(D), g = gcd(gcd(o, 2 * a), b || 2 * a), P = -b / g, q = o / g, R = 2 * a / g;
        [-1, 1].forEach(z => { const rt = (q === 1 ? '' : q) + '√' + s, top = P ? `${M(P)} ${z < 0 ? '−' : '+'} ${rt}` : (z < 0 ? '−' : '') + rt; out.push({ v: (-b + z * Math.sqrt(D)) / (2 * a), t: R === 1 ? top : (P ? `(${top})` : top) + '/' + R, m: 1 }); });
      } else return null;
    }
    return out.sort((a, b) => a.v - b.v);
  }
  // union of intervals from the critical points. keep(i) = interval i is in, at(j) = point j is in
  function unionText(pts, keep, at) {
    const S = [], open = i => { S.push({ a: i === 0 ? '−∞' : pts[i - 1].t, L: ']' }); }; let cur = false;
    for (let i = 0; i <= pts.length; i++) {
      if (i > 0 && at(i - 1) && !cur) { S.push({ a: pts[i - 1].t, L: '[' }); cur = true; if (!keep(i)) { S[S.length - 1].one = 1; cur = false; } }
      if (keep(i)) { if (!cur) { open(i); cur = true; }
        const last = i === pts.length, inn = !last && at(i); if (last || !inn || !keep(i + 1)) { const z = S[S.length - 1]; z.b = last ? '∞' : pts[i].t; z.R = inn ? ']' : '['; cur = false; if (inn && !last) { at = ((f, j) => q => q !== j && f(q))(at, i); } } }
    }
    if (!S.length) return '∅';
    const txt = S.map(z => z.one ? `{${z.a}}` : `${z.L}${z.a} , ${z.b}${z.R}`).join(' ∪ ');
    return txt === ']−∞ , ∞[' ? (lang === 'ar' ? 'ح' : 'ℝ') : txt;
  }

  // ---------- 1. roots with an odd index of a negative number: (−8)^(1/3) = −2 ----------
  const IDX = q => q === 3 ? '∛' : SUP(q) + '√';
  function rootOdd(a, p, q) { // a > 0 as a fraction, exponent p/q
    const r = v => Math.round(Math.pow(v, 1 / q)), n = r(a.n), d = r(a.d), exact = Math.pow(n, q) === a.n && Math.pow(d, q) === a.d;
    return { exact, r: exact ? fr(n, d) : null, v: (p % 2 ? -1 : 1) * Math.pow(fv(a), p / q) };
  }
  function oddRoot(e, solve0) {
    const s = N(e).replace(/(∛)-(\d+(?:\.\d+)?)/g, '$1(-$2)'), RE = /\(-(\d+(?:\.\d+)?)(?:\/(\d+))?\)\^\((-?\d+)\/(\d+)\)/g;
    if (/[xyi=<>≤≥,]/.test(s) || /[a-z]/.test(s.replace(/sqrt|cbrt/g, ''))) return null;
    const all = []; let m;
    while ((m = RE.exec(s))) {
      const p = +m[3], q = +m[4]; if (!p || q < 3 || q > 15 || q % 2 === 0 || gcd(p, q) !== 1) return null;
      const f = (m[1].split('.')[1] || '').length, a = fr(+m[1].replace('.', ''), Math.pow(10, f) * (m[2] ? +m[2] : 1)); if (!a.n) return null;
      all.push({ m: m[0], a, p, q, o: rootOdd(a, p, q) });
    }
    if (!all.length) return s !== N(e) ? solve0(s, lang) : null; // ∛-8
    const steps = [st(GIVEN(), SH(s))]; let rest = s, whole = null, soft = false;
    for (const { m, a, p, q, o } of all) {
      const A = '−' + ft(a), w = Math.abs(p) === 1 ? `${IDX(q)}(${A})` : `(${IDX(q)}(${A}))${SUP(Math.abs(p))}`, base = SH(m);
      steps.push(st(T('∵ مقام الأس هو دليل الجذر', '∵ the denominator is the index of the root', '∵ le dénominateur est l’indice de la racine', '∵ el denominador es el índice de la raíz', '∵ o denominador é o índice da raiz'), `${base} = ${p < 0 ? '1 ÷ ' : ''}${w}`));
      const why = T(`∵ ${q} عدد فردي ∴ للعدد السالب جذر حقيقي سالب`, `∵ ${q} is odd ∴ the root is real and negative`, `∵ ${q} est impair ∴ la racine est réelle et négative`, `∵ ${q} es impar ∴ la raíz es real y negativa`, `∵ ${q} é ímpar ∴ a raiz é real e negativa`);
      let val, txt;
      if (o.exact) {
        const r = '−' + ft(o.r), k = Math.abs(p), pw = fr(Math.pow(-o.r.n, k), Math.pow(o.r.d, k)); val = p < 0 ? fr(pw.d, pw.n) : pw; txt = ft(val);
        steps.push(st(why, `(${r})${SUP(q)} = ${A}  ∴  ${IDX(q)}(${A}) = ${r}`));
        if (p !== 1) steps.push(st('∴', `${base} = ${p < 0 ? '1 ÷ ' : ''}(${r})${k > 1 ? SUP(k) : ''} = ${txt}`));
        rest = rest.replace(m, `(${val.d === 1 ? val.n : val.n + '/' + val.d})`);
      } else {
        const r0 = `${IDX(q)}${a.d === 1 ? ft(a) : '(' + ft(a) + ')'}`, k = Math.abs(p); txt = '≈ ' + dec(o.v);
        steps.push(st(why, `${IDX(q)}(${A}) = −${r0} ≈ ${dec(-Math.pow(fv(a), 1 / q))}`));
        if (p !== 1) steps.push(st('∴', `${base} ≈ ${dec(o.v)}`)); else txt = `−${r0} ≈ ${dec(o.v)}`;
        rest = rest.replace(m, `(${o.v.toFixed(12)})`); soft = true;
      }
      if (m === s) whole = txt;
    }
    if (whole) { steps.push(st('∴', whole)); return { kind: 'arith', steps, answer: whole }; }
    const put = T('بالتعويض', 'Substitute', 'On remplace', 'Sustituimos', 'Substituímos');
    if (soft) { const v = ev(rest, 0); if (!isFinite(v)) return null; steps.push(st(put, SH(rest.replace(/\d+\.\d{5,}/g, z => String(Math.round(z * 1e4) / 1e4)))), st('∴', '≈ ' + dec(v))); return { kind: 'arith', steps, answer: '≈ ' + dec(v) }; }
    const r = solve0(rest, lang); if (!r || r.kind === 'error') return null;
    r.steps = steps.concat((r.steps || []).map((x, i) => i ? x : st(put, SH(rest)))); if (!r.steps[r.steps.length - 1].m.includes(String(r.answer))) r.steps.push(st('∴', String(r.answer))); return r;
  }

  // ---------- 2. prime factors of a whole number ----------
  const FACTINT = /^\s*(?:(?:factor(?:i[sz]e)?|prime\s+factor(?:s|i[sz]ation)?(?:\s+of)?|(?:حل[ّ]?ل|تحليل|أوجد تحليل)|factoriser|factorise|d[ée]compose[rz]?|factori[sz]ar?|factoriza|descomp[oó]n(?:er)?|fator(?:a|ar|iza|izar)|decomp[oõ]e|decompor)\s+)(?:(?:العدد|عدد|the\s+number|le\s+nombre|el\s+n[úu]mero|o\s+n[úu]mero|en\s+facteurs\s+premiers|en\s+factores\s+primos)\s+)?([\d٠-٩]{1,15}|[\d٠-٩]{1,3}(?:[,٬][\d٠-٩]{3})+)\s*(?:(?:إلى|الى)\s+(?:عوامله?|عوامل|العوامل)(?:\s+ال?[أا]ولي[ةه])?|into\s+(?:its\s+)?prime(?:\s+factor)?s?|en\s+facteurs\s+premiers|en\s+factores\s+primos|em\s+fatores\s+primos)?\s*[.؟?]?\s*$/i;
  function factorInt(e) {
    const m = String(e).match(FACTINT); if (!m) return null;
    const n = +m[1].replace(/[٠-٩]/g, c => '٠١٢٣٤٥٦٧٨٩'.indexOf(c)).replace(/[,٬]/g, ''); if (!(n > 0 && n <= 1e13)) return null;
    const given = st(T('العدد', 'The number', 'Le nombre', 'El número', 'O número'), String(n));
    if (n === 1) { const a = T('العدد 1 ليس أوليًّا ولا يُحلَّل إلى عوامل أولية', '1 is not prime and has no prime factors', '1 n’est pas premier et n’a pas de facteur premier', '1 no es primo y no tiene factores primos', '1 não é primo e não tem fatores primos'); return { kind: 'factor', steps: [given, st('∴', a)], answer: a }; }
    const L = []; let k = n; for (let p = 2; p * p <= k; p += p === 2 ? 1 : 2) while (k % p === 0) { L.push([k, p]); k /= p; }
    if (k > 1) L.push([k, k]);
    if (L.length === 1) {
      const a = T(`${n} عدد أولي`, `${n} is a prime number`, `${n} est un nombre premier`, `${n} es un número primo`, `${n} é um número primo`), r = Math.floor(Math.sqrt(n));
      return { kind: 'factor', steps: [given, st(r > 1 ? T(`لا يقبل القسمة على أي عدد أولي حتى √${n}`, `No prime up to √${n} divides it`, `Aucun nombre premier jusqu’à √${n} ne le divise`, `Ningún primo hasta √${n} lo divide`, `Nenhum primo até √${n} o divide`) : T('لا يقبل القسمة إلا على نفسه وعلى 1', 'It can only be divided by itself and by 1', 'Il n’est divisible que par lui-même et par 1', 'Solo es divisible entre sí mismo y entre 1', 'Só é divisível por si próprio e por 1'), `${n} = 1 × ${n}`), st('∴', a)], answer: a };
    }
    const w = String(n).length, lad = L.map(([a, p]) => String(a).padStart(w, '\u2007') + ' | ' + p).concat('1'.padStart(w, '\u2007') + ' |').join('\n');
    const C = []; L.forEach(([, p]) => { const l = C[C.length - 1]; if (l && l[0] === p) l[1]++; else C.push([p, 1]); });
    const ans = C.map(([p, c]) => p + (c > 1 ? SUP(c) : '')).join(' × '), long = L.map(z => z[1]).join(' × ');
    const steps = [given, st(T('نقسم على أصغر عدد أولي ممكن حتى نصل إلى 1', 'Divide by the smallest possible prime, down to 1', 'On divise par le plus petit premier, jusqu’à 1', 'Dividimos entre el menor primo posible, hasta 1', 'Dividimos pelo menor primo possível, até 1'), lad), st(T('العدد = حاصل ضرب العوامل الأولية', 'The number is the product of its prime factors', 'Le nombre est le produit de ses facteurs premiers', 'El número es el producto de sus factores primos', 'O número é o produto dos seus fatores primos'), `${n} = ${long}`)];
    if (long !== ans) steps.push(st(T('نكتب العوامل المتكررة بالأسس', 'Write repeated factors as powers', 'On écrit les facteurs répétés avec des puissances', 'Escribimos los factores repetidos como potencias', 'Escrevemos os fatores repetidos como potências'), `${n} = ${ans}`));
    return { kind: 'factor', steps, answer: ans };
  }

  // ---------- 3. a ± p% : a changed by p% of a, as on the calculator.  7. 7%3 ----------
  const nice = v => { const a = Math.abs(v); return a && (a >= 1e12 || a < 1e-6) ? sciText(String(v)) : M(String(+v.toPrecision(12))); };
  function percent(e) {
    const s = N(e); if (!/%/.test(s)) return null;
    let m = s.match(/^(\d+(?:\.\d+)?) ?% ?(\d+(?:\.\d+)?)$/);
    if (m) {
      const [a, b] = [+m[1], +m[2]], v = nice(a * b / 100), steps = [st(T('% بين عددين تُقرأ نسبة مئوية', '% between two numbers means a percentage', '% entre deux nombres : un pourcentage', '% entre dos números: un porcentaje', '% entre dois números: uma percentagem'), T(`${a}% من ${b}`, `${a}% of ${b}`, `${a}% de ${b}`, `${a}% de ${b}`, `${a}% de ${b}`)), st('', `${a}% = ${a} ÷ 100 = ${nice(a / 100)}`), st('∴', `${nice(a / 100)} × ${b} = ${v}`)];
      if (Number.isInteger(a) && Number.isInteger(b) && b) steps.push(st(T('لإيجاد باقي القسمة اكتب mod', 'For the remainder, write mod instead', 'Pour le reste de la division, écris mod', 'Para el resto de la división, escribe mod', 'Para o resto da divisão, escreve mod'), `${a} mod ${b} = ${a % b}`));
      return { kind: 'arith', steps, answer: v };
    }
    if (!/[+-]\d+(?:\.\d+)? ?%/.test(s) || /[^\d.+\-*/^()% ]/.test(s) || /\d \d/.test(s)) return null;
    const tk = s.replace(/ /g, '').match(/\d+(?:\.\d+)?|\.\d+|./g), log = []; let i = 0;
    const prim = () => { let t = tk[i++], v, pct = false; if (t === '-') { const r = pow(); return { v: -r.v, p: r.p, neg: 1 }; } if (t === '(') { v = sum().v; if (tk[i++] !== ')') throw 0; } else if (/\d/.test(t || '')) v = +t; else throw 0; while (tk[i] === '%') { i++; v /= 100; pct = true; } return { v, p: pct }; };
    const pow = () => { const b = prim(); if (tk[i] === '^') { i++; const x = pow(); return { v: Math.pow(b.v, x.v) }; } return b; };
    const prod = () => { let a = pow(); while (tk[i] === '*' || tk[i] === '/' || tk[i] === '(' || /\d/.test(tk[i] || '')) { const o = /[*/]/.test(tk[i]) ? tk[i++] : '*', b = pow(); a = { v: o === '*' ? a.v * b.v : a.v / b.v }; } return a; };
    const sum = () => { let a = prod(); while (tk[i] === '+' || tk[i] === '-') { const o = tk[i++], g = o === '+' ? 1 : -1, b = prod(); if (b.p && !b.neg && !a.p) { const w = a.v * b.v, z = a.v + g * w; log.push([a.v, o, b.v * 100, w, z]); a = { v: z }; } else a = { v: a.v + g * b.v }; } return a; };
    let v; try { v = sum().v; } catch (x) { return null; }
    if (i < tk.length || !log.length || !isFinite(v)) return null;
    const steps = [st(GIVEN(), SH(s).replace(/\s*%/g, '%').replace(/\//g, ' ÷ '))];
    log.forEach(([a, o, p, w, z], j) => {
      const P = nice(p), A = nice(a), up = o === '+';
      if (!j) steps.push(st(up ? T(`إضافة ${P}% تعني زيادة العدد بنسبة ${P}% من قيمته`, `+ ${P}% : the number grows by ${P}% of itself`, `+ ${P}% : le nombre augmente de ${P}% de sa valeur`, `+ ${P}% : el número aumenta un ${P}% de su valor`, `+ ${P}% : o número aumenta ${P}% do seu valor`)
        : T(`طرح ${P}% يعني إنقاص العدد بنسبة ${P}% من قيمته`, `− ${P}% : the number drops by ${P}% of itself`, `− ${P}% : le nombre diminue de ${P}% de sa valeur`, `− ${P}% : el número baja un ${P}% de su valor`, `− ${P}% : o número diminui ${P}% do seu valor`), ''));
      steps.push(st(T(`${P}% من ${A}`, `${P}% of ${A}`, `${P}% de ${A}`, `${P}% de ${A}`, `${P}% de ${A}`), `${P} ÷ 100 × ${a < 0 ? `(${A})` : A} = ${nice(w)}`), st('∴', `${A} ${up ? '+' : '−'} ${w < 0 ? `(${nice(w)})` : nice(w)} = ${nice(z)}`));
    });
    if (Math.abs(v - log[log.length - 1][4]) > 1e-12 * Math.abs(v)) steps.push(st(T('نكمل العملية', 'Finish the calculation', 'On termine le calcul', 'Terminamos el cálculo', 'Terminamos o cálculo'), nice(v)));
    return { kind: 'arith', steps, answer: nice(v) };
  }

  // ---------- 4. rational expressions: factor, cancel, excluded values ----------
  const SIMP = /^\s*(?:simplif(?:y|ie[rz]?|ica[r]?)|بس[ّ]?ط|اختصر|اختزل|reduce|reduis|réduis)\s*(?::|\s)\s*(?:المقدار|الكسر|the\s+(?:expression|fraction))?\s*/i;
  function ratSimp(e, solve0) {
    const ask = SIMP.test(e), s = N(String(e).replace(SIMP, ''));
    if (!/x/.test(s) || !/\//.test(s) || /[^\dx.+\-*/^()]/.test(s)) return null;
    let d = 0; for (let i = 0; i < s.length; i++) { if (s[i] === '(') d++; else if (s[i] === ')') d--; else if (!d && i && /[+-]/.test(s[i])) return null; else if (d && s[i] === '/' && /[x(]/.test(s[i + 1] || '')) return null; }
    const r = tryParse(s); if (!r) return null;
    const n = arr(r.n), q = arr(r.d); if (!n || !q || q.length < 2 || !r.dens.length || !Object.keys(r.n).length) return null;
    const mono = P => P.filter(c => c.n).length === 1, g = pgcd(n, q);
    if (g.length < 2 || r.dens.length > 1 || !ask && r.dens.every(z => mono(arr(z)))) return null; // x²/x : the engine divides term by term
    const ex = []; for (const z of r.dens) { const R = rootsOf(arr(z)); if (!R) return null; R.forEach(w => { if (!ex.some(u => Math.abs(u.v - w.v) < 1e-12)) ex.push(w); }); }
    ex.sort((a, b) => a.v - b.v);
    const one = c => c.length === 1 && c[0].n === c[0].d, wrap = t => /[+−]/.test(t.replace(/^−/, '').replace(/\([^()]*\)/g, '')) ? `(${t})` : t;
    const exT = ex.length ? 'x ≠ ' + ex.map(z => z.t).join(' , ') : '', sep = lang === 'ar' ? ' ،  ' : ' ,  ';
    // the engine already factors and cancels proper fractions: keep its page, add the excluded values to the answer
    const r0 = solve0(String(e).replace(SIMP, ''), lang); if (r0 && r0.kind === 'rational' && !/\/\(\d+\(/.test(String(r0.answer))) { if (exT) r0.answer += sep + exT; return r0; }
    const steps = [st(T('المقدار', 'The expression', 'L’expression', 'La expresión', 'A expressão'), SH(s).replace(/\//g, ' ÷ ').replace(/ +/g, ' '))];
    const fl = (t, A) => { const f = factorText(factorPoly(A)); if (f !== pt(A)) steps.push(st(t, `${pt(A)} = ${f}`)); };
    fl(T('نحلّل البسط', 'Factor the numerator', 'On factorise le numérateur', 'Factorizamos el numerador', 'Fatorizamos o numerador'), n); fl(T('نحلّل المقام', 'Factor the denominator', 'On factorise le dénominateur', 'Factorizamos el denominador', 'Fatorizamos o denominador'), q);
    steps.push(st(ex.length ? T('∵ المقام ≠ 0 ∴ نستبعد أصفار المقام', '∵ the denominator ≠ 0 ∴ exclude its zeros', '∵ le dénominateur ≠ 0 ∴ on exclut ses zéros', '∵ el denominador ≠ 0 ∴ excluimos sus ceros', '∵ o denominador ≠ 0 ∴ excluímos os seus zeros') : T('المقام لا يساوي صفرًا لأي عدد حقيقي', 'The denominator is never zero for a real x', 'Le dénominateur ne s’annule pour aucun réel', 'El denominador no se anula para ningún real', 'O denominador não se anula para nenhum real'), exT || 'x ∈ ℝ'));
    let a = divmod(trim(n.slice()), g)[0], b = divmod(trim(q.slice()), g)[0]; const pb = prim(b); b = pb.p; a = a.map(c => fm(c, fr(pb.k.d, pb.k.n)));
    { const pa1 = prim(a); if (pa1.k.d > 1) { a = a.map(c => fm(c, fr(pa1.k.d))); b = b.map(c => fm(c, fr(pa1.k.d))); } }
    const res = one(b) ? pt(a) : b.length === 1 ? `${wrap(pt(a))} ÷ ${pt(b)}` : `${wrap(pt(a))} ÷ ${under(b)}`;
    let gt = factorText(factorPoly(g)); if (!/^\(|^x[²³⁴-⁹]?(\(|$)/.test(gt)) gt = `(${gt})`;
    steps.push(st(T(`نختصر العامل المشترك ${gt}`, `Cancel the common factor ${gt}`, `On simplifie par le facteur commun ${gt}`, `Simplificamos el factor común ${gt}`, `Simplificamos o fator comum ${gt}`), `= ${res}`));
    const ans = res + (exT ? sep + exT : ''); steps.push(st('∴', ans));
    return { kind: 'expand', steps, answer: ans };
  }

  // ---------- 5 and 6. two equations: separators, parallel lines, the same line ----------
  const splitEqs = e => {
    const t = nz(uni(String(e).replace(/\r?\n/g, ' ; '))).replace(/ص/g, 'y').replace(/ع/g, 'z').replace(/^\s*\{|\}\s*$/g, '');
    const p = t.split(/\s*(?:;|؛|\s(?:and|et)\s|(?:^|\s)و\s*(?=[-\dxyz(])|،|,(?!\d{3}(?!\d))|,(?=\d+[a-z]))\s*/).map(z => z.trim()).filter(Boolean);
    return p.length > 1 && p.length < 5 && p.every(z => (z.match(/=/g) || []).length === 1 && /[xyz]/.test(z) && !/[^\dxyz.+\-*/^()= ]/.test(z)) ? p : null;
  };
  function sysLines(e) {
    const p = splitEqs(e); if (!p || p.length !== 2 || /z/.test(p.join('')) || !/y/.test(p.join('')) || !/x/.test(p.join(''))) return null;
    const L = []; for (const q of p) { const [l, r] = N(q).split('='), A = tryParse(l), B = tryParse(r); if (!A || !B || !isC(A.d) || !isC(B.d)) return null; const k = cv(A.d), h = cv(B.d), P = pa(pm(A.n, pc(fr(k.d, k.n))), pm(B.n, pc(fr(h.d, h.n))), -1); if (Object.keys(P).some(z => !/^(0,0|1,0|0,1)$/.test(z))) return null; L.push([P['1,0'] || fr(0), P['0,1'] || fr(0), fneg(P['0,0'] || fr(0))]); }
    const [[a1, b1, c1], [a2, b2, c2]] = L; if (!a1.n && !b1.n || !a2.n && !b2.n || fa(fm(a1, b2), fneg(fm(a2, b1))).n) return null;
    const k = a1.n ? fm(a2, fr(a1.d, a1.n)) : fm(b2, fr(b1.d, b1.n)), kc = fm(c1, k), same = !fa(kc, fneg(c2)).n, line = (a, b, c) => `${terms([[a, 'x'], [b, 'y']])} = ${ft(c)}`;
    const R = (a, b) => { const v = fr(a.n * b.d, a.d * b.n); return ft(v); }, rat = [a1.n ? `a₁/a₂ = ${R(a1, a2)}` : '', b1.n ? `b₁/b₂ = ${R(b1, b2)}` : '', c2.n ? `c₁/c₂ = ${R(c1, c2)}` : `c₁ = ${ft(c1)} , c₂ = 0`].filter(Boolean).join('  ,  ');
    const steps = [st(T('المعادلات', 'Equations', 'Équations', 'Ecuaciones', 'Equações'), p.map(z => SH(z)).join('\n')),
      st(T('نكتب كل معادلة على الصورة ax + by = c', 'Write each equation as ax + by = c', 'On écrit chaque équation sous la forme ax + by = c', 'Escribimos cada ecuación en la forma ax + by = c', 'Escrevemos cada equação na forma ax + by = c'), L.map(z => line(...z)).join('\n')),
      st(T('نقارن النسب بين المعاملات', 'Compare the ratios of the coefficients', 'On compare les rapports des coefficients', 'Comparamos las razones de los coeficientes', 'Comparamos as razões dos coeficientes'), rat)];
    if (!(k.n === 1 && k.d === 1)) steps.push(st(T(`بضرب المعادلة الأولى × ${k.n < 0 || k.d > 1 ? `(${ft(k)})` : ft(k)}`, `Multiply the first equation by ${ft(k)}`, `On multiplie la première équation par ${ft(k)}`, `Multiplicamos la primera ecuación por ${ft(k)}`, `Multiplicamos a primeira equação por ${ft(k)}`), line(fm(a1, k), fm(b1, k), kc)));
    steps.push(st(T('نطرح المعادلتين', 'Subtract the equations', 'On soustrait les équations', 'Restamos las ecuaciones', 'Subtraímos as equações'), `0 = ${ft(fa(kc, fneg(c2)))}   ${same ? '✓' : '✗'}`));
    const graph = b1.n ? { fns: L.map(([a, b, c], i) => ({ expr: `(${fv(c)} - (${fv(a)})*x)/(${fv(b)})`, label: 'eq ' + (i + 1) })), points: [] } : undefined;
    let ans;
    if (same) {
      const par = b1.n ? `y = ${terms([[fm(fneg(a1), fr(b1.d, b1.n)), 'x'], [fm(c1, fr(b1.d, b1.n)), '']])}` : `x = ${ft(fm(c1, fr(a1.d, a1.n)))}`;
      steps.push(st(T('∵ العبارة صحيحة ∴ المستقيمان منطبقان', '∵ always true ∴ the two lines are the same', '∵ toujours vrai ∴ les droites sont confondues', '∵ siempre es verdadero ∴ las rectas coinciden', '∵ sempre verdade ∴ as retas coincidem'), T(`كل نقطة على المستقيم ${par} حل`, `every point of ${par} is a solution`, `tout point de ${par} est solution`, `todo punto de ${par} es solución`, `todo ponto de ${par} é solução`)));
      ans = T('عدد لا نهائي من الحلول (المستقيمان منطبقان)', 'Infinitely many solutions (the same line)', 'Une infinité de solutions (droites confondues)', 'Infinitas soluciones (la misma recta)', 'Infinitas soluções (a mesma reta)') + ` :  ${par}`;
    } else {
      steps.push(st(T('∵ العبارة خاطئة ∴ المستقيمان متوازيان', '∵ this is false ∴ the lines are parallel', '∵ c’est faux ∴ les droites sont parallèles', '∵ es falso ∴ las rectas son paralelas', '∵ é falso ∴ as retas são paralelas'), T('مجموعة الحل = ∅', 'Solution set = ∅', 'Ensemble des solutions = ∅', 'Conjunto solución = ∅', 'Conjunto solução = ∅')));
      ans = T('لا يوجد حل (المستقيمان متوازيان)', 'No solution (parallel lines)', 'Aucune solution (droites parallèles)', 'Sin solución (rectas paralelas)', 'Sem solução (retas paralelas)');
    }
    return { kind: 'system', steps, answer: ans, ...(graph ? { graph } : {}) };
  }

  // ---------- 6. |ax + b| < c and the like ----------
  const FLIP = { '<': '>', '>': '<', '≤': '≥', '≥': '≤' };
  function absIneq(e) {
    const s = N(e).replace(/abs\(([^()]+)\)/g, '|$1|'), m = s.match(/^([^<>≤≥=]+)([<>≤≥])([^<>≤≥=]+)$/), bar = s.match(/\|([^|]+)\|/g);
    if (!m || !bar || bar.length !== 1 || /y/.test(s)) return null;
    const u = tryParse(bar[0].slice(1, -1)), A = tryParse(m[1].replace(bar[0], '(y)')), B = tryParse(m[3].replace(bar[0], '(y)'));
    if (!u || !A || !B || !isC(u.d) || !isC(A.d) || !isC(B.d)) return null;
    const uu = arr(pm(u.n, pc(fr(cv(u.d).d, cv(u.d).n)))); if (!uu || uu.length !== 2) return null;
    const P = pa(pm(A.n, pc(fr(cv(A.d).d, cv(A.d).n))), pm(B.n, pc(fr(cv(B.d).d, cv(B.d).n))), -1);
    if (!P['0,1'] || Object.keys(P).some(z => !/^(0,0|0,1)$/.test(z))) return null;
    const k = P['0,1'], c = fm(fneg(cv(P)), fr(k.d, k.n)), op = k.n < 0 ? FLIP[m[2]] : m[2], less = /[<≤]/.test(op), strict = /[<>]/.test(op), U = pt(uu), C = ft(c);
    const steps = [st(INEQ(), SH(s))], given = `|${U}| ${op} ${C}`; if (!/^\|[^|]+\|[<>≤≥][^<>≤≥|]+$/.test(s)) steps.push(st(T('نعزل القيمة المطلقة', 'Isolate the absolute value', 'On isole la valeur absolue', 'Aislamos el valor absoluto', 'Isolamos o valor absoluto'), given));
    const RR = lang === 'ar' ? 'ح' : 'ℝ', pos = T('∵ القيمة المطلقة ≥ 0 دائمًا', '∵ an absolute value is always ≥ 0', '∵ une valeur absolue est toujours ≥ 0', '∵ un valor absoluto es siempre ≥ 0', '∵ um valor absoluto é sempre ≥ 0'), end = a => { steps.push(st(SOLSET(), a)); return { kind: 'inequality', steps, answer: a }; };
    const at = t => fm(fa(t, fneg(uu[0])), fr(uu[1].d, uu[1].n)); // value of x where the inside equals t
    if (c.n < 0 || !c.n && op === '<' || !c.n && op === '≥') { steps.push(st(pos, less ? T('لا يوجد عدد يحقق المتباينة', 'no number satisfies it', 'aucun nombre ne convient', 'ningún número la cumple', 'nenhum número a satisfaz') : T('كل عدد حقيقي يحقق المتباينة', 'every real number satisfies it', 'tout réel convient', 'todo número real la cumple', 'todo número real a satisfaz'))); return end(less ? '∅' : RR); }
    if (!c.n) { const z = ft(at(fr(0))); steps.push(st(pos, less ? U === 'x' ? 'x = 0' : `${U} = 0  ⟹  x = ${z}` : U === 'x' ? 'x ≠ 0' : `${U} ≠ 0  ⟹  x ≠ ${z}`)); return end(less ? `{${z}}` : `${RR} − {${z}}`); }
    const nC = ft(fneg(c)); let p = at(fneg(c)), q = at(c); const neg = uu[1].n < 0; if (fv(p) > fv(q)) [p, q] = [q, p];
    if (less) {
      steps.push(st(T(`|u| ${op} c  ⟺  −c ${op} u ${op} c`, `|u| ${op} c  ⟺  −c ${op} u ${op} c`), `${nC} ${op} ${U} ${op} ${C}`));
      if (U !== 'x') { const l = fa(fneg(c), fneg(uu[0])), h = fa(c, fneg(uu[0])); if (uu[0].n && !(uu[1].n === 1 && uu[1].d === 1)) steps.push(st(T('ننقل الحد الثابت في الأطراف الثلاثة', 'Move the constant in all three parts', 'On déplace la constante dans les trois membres', 'Pasamos la constante en los tres miembros', 'Passamos a constante nos três membros'), `${ft(l)} ${op} ${terms([[uu[1], 'x']])} ${op} ${ft(h)}`));
        steps.push(st(uu[1].n === 1 && uu[1].d === 1 ? '∴' : T(`بالقسمة على ${ft(uu[1])}${neg ? ' ، ونعكس اتجاه المتباينة' : ''}`, `Divide by ${ft(uu[1])}${neg ? ' and reverse the signs' : ''}`, `On divise par ${ft(uu[1])}${neg ? ' et on inverse le sens' : ''}`, `Dividimos entre ${ft(uu[1])}${neg ? ' e invertimos el sentido' : ''}`, `Dividimos por ${ft(uu[1])}${neg ? ' e invertemos o sentido' : ''}`), `${ft(p)} ${op} x ${op} ${ft(q)}`)); }
      return end(strict ? `]${ft(p)} , ${ft(q)}[` : `[${ft(p)} , ${ft(q)}]`);
    }
    const lo = FLIP[op]; steps.push(st(T(`|u| ${op} c  ⟺  u ${op} c  أو  u ${lo} −c`, `|u| ${op} c  ⟺  u ${op} c  or  u ${lo} −c`, `|u| ${op} c  ⟺  u ${op} c  ou  u ${lo} −c`, `|u| ${op} c  ⟺  u ${op} c  o  u ${lo} −c`, `|u| ${op} c  ⟺  u ${op} c  ou  u ${lo} −c`), `${U} ${op} ${C}   ${OR()}   ${U} ${lo} ${nC}`));
    if (U !== 'x') steps.push(st(neg ? T('نحل كلًّا منهما (القسمة على سالب تعكس الاتجاه)', 'Solve each (÷ by a negative reverses the sign)', 'On résout (÷ par un négatif inverse le sens)', 'Resolvemos (÷ entre un negativo invierte el sentido)', 'Resolvemos (÷ por um negativo inverte o sentido)') : T('نحل كل متباينة', 'Solve each one', 'On résout chacune', 'Resolvemos cada una', 'Resolvemos cada uma'), `x ${lo} ${ft(p)}   ${OR()}   x ${op} ${ft(q)}`));
    const un = strict ? `]−∞ , ${ft(p)}[ ∪ ]${ft(q)} , ∞[` : `]−∞ , ${ft(p)}] ∪ [${ft(q)} , ∞[`;
    return end(lang === 'ar' ? `ح − ${strict ? `[${ft(p)} , ${ft(q)}]` : `]${ft(p)} , ${ft(q)}[`}  =  ${un}` : un);
  }

  // ---------- 6. inequalities with x in a denominator: sign of the fraction ----------
  function ratIneq(e) {
    const s = N(e), m = s.match(/^([^<>≤≥=]+)([<>≤≥])([^<>≤≥=]+)$/); if (!m || !/\//.test(s) || !/x/.test(s) || /[^\dx.+\-*/^()<>≤≥]/.test(s)) return null;
    const A = tryParse(m[1]), B = tryParse(m[3]); if (!A || !B) return null;
    const dens = A.dens.concat(B.dens).map(arr); if (!dens.length) return null;
    let n = arr(pa(pm(A.n, B.d), pm(B.n, A.d), -1)), d = arr(pm(A.d, B.d)), op = m[2]; trim(n); trim(d);
    if (n.length > 1 || n[0].n) { const g = pgcd(n, d); if (g.length > 1) { n = divmod(n, g)[0]; d = divmod(d, g)[0]; } }
    const kd = prim(d).k; d = prim(d).p; n = n.map(c => fm(c, fr(kd.d, kd.n))); { let l = 1; n.forEach(c => { l = l * c.d / gcd(l, c.d); }); if (l > 1) { n = n.map(c => fm(c, fr(l))); d = d.map(c => fm(c, fr(l))); } }
    const zn = n.length > 1 ? rootsOf(n) : []; if (!zn) return null;
    const ex = []; for (const z of dens) { const R = rootsOf(z); if (!R) return null; R.forEach(w => { if (!ex.some(u => Math.abs(u.v - w.v) < 1e-12)) ex.push(w); }); } ex.sort((a, b) => a.v - b.v);
    const zero = z => ex.some(u => Math.abs(u.v - z.v) < 1e-12), pts = ex.map(z => ({ ...z, ex: 1 })).concat(zn.filter(z => !zero(z))).sort((a, b) => a.v - b.v);
    const val = (P, x) => P.reduceRight((q, c) => q * x + fv(c), 0), sgn = i => { const x = !pts.length ? 0 : i === 0 ? pts[0].v - 1 : i === pts.length ? pts[i - 1].v + 1 : (pts[i - 1].v + pts[i].v) / 2; return Math.sign(val(n, x) / val(d, x)); };
    const want = /[>≥]/.test(op) ? 1 : -1, eq = /[≤≥]/.test(op), nil = n.length === 1 && !n[0].n, one = d.length === 1 && d[0].n === 1;
    const w = P => P.filter(c => c.n).length > 1 ? `(${pt(P)})` : pt(P), dt = under(d), F = one ? pt(n) : `${w(n)} ÷ ${dt}`;
    const steps = [st(INEQ(), SH(s).replace(/\//g, ' ÷ '))];
    if (`${F} ${op} 0` !== SH(s).replace(/\//g, ' ÷ ')) steps.push(st(T('ننقل الحدود إلى طرف واحد ونوحّد المقامات', 'Move everything to one side, as one fraction', 'On met tout d’un côté, en une seule fraction', 'Pasamos todo a un lado, en una sola fracción', 'Passamos tudo para um lado, numa só fração'), `${F} ${op} 0`));
    if (!nil) steps.push(st(T('أصفار البسط', 'Zeros of the numerator', 'Zéros du numérateur', 'Ceros del numerador', 'Zeros do numerador'), zn.length ? `${pt(n)} = 0  ⟹  ` + zn.map(z => 'x = ' + z.t).join(`  ${OR()}  `) : T('لا توجد', 'none', 'aucun', 'ninguno', 'nenhum')));
    if (ex.length) steps.push(st(T('أصفار المقام (مستبعدة دائمًا)', 'Zeros of the denominator (always excluded)', 'Zéros du dénominateur (toujours exclus)', 'Ceros del denominador (siempre excluidos)', 'Zeros do denominador (sempre excluídos)'), 'x ≠ ' + ex.map(z => z.t).join(' , ')));
    if (!nil) steps.push(st(T('نبحث إشارة الكسر في كل فترة', 'Sign of the fraction on each interval', 'Signe de la fraction sur chaque intervalle', 'Signo de la fracción en cada intervalo', 'Sinal da fração em cada intervalo'), Array.from({ length: pts.length + 1 }, (_, i) => `]${i ? pts[i - 1].t : '−∞'} , ${i < pts.length ? pts[i].t : '∞'}[ : ${sgn(i) > 0 ? '+' : '−'}`).join('   |   ')));
    const ans = unionText(pts, i => nil ? eq : sgn(i) === want, j => eq && !pts[j].ex);
    steps.push(st(SOLSET(), ans)); return { kind: 'inequality', steps, answer: ans };
  }

  // ---------- 6. a product equal to zero ----------
  function prodZero(e) {
    const s = N(e).replace(/ /g, ''), m = s.match(/^([^=]+)=0(?:\.0+)?$/) || s.match(/^0=([^=]+)$/); if (!m || !/x/.test(s) || /[^\dx.+\-*/^()=]/.test(s)) return null;
    const F = []; let t = m[1], neg = false; if (t[0] === '-') { t = t.slice(1); neg = true; }
    while (t) { let k = 0; if (t[0] === '*') { t = t.slice(1); continue; } if (t[0] === '(') { let d = 0; for (; k < t.length; k++) { if (t[k] === '(') d++; if (t[k] === ')' && !--d) break; } k++; } else { const z = t.match(/^(?:\d+(?:\.\d+)?)?x?/)[0]; if (!z) return null; k = z.length; } const w = t.slice(k).match(/^\^\d+/); if (w) k += w[0].length; F.push(t.slice(0, k)); t = t.slice(k); }
    const X = F.filter(z => /x/.test(z)); if (X.length < 2) return null;
    const sol = [], line = [], res = [];
    for (const f of X) { const g = f.replace(/^(.*\))\^\d+$/, '$1'), P = tryParse(g); if (!P || !isC(P.d)) return null; const R = rootsOf(arr(P.n)); if (!R) return null; const b = SH(/^\([^()]*\)$/.test(g) ? g.slice(1, -1) : g); line.push(`${b} = 0`); res.push(R.length ? R.map(z => 'x = ' + z.t).join(` ${OR()} `) : `${b} = 0 : ${NOREAL()}`); R.forEach(z => { if (!sol.some(u => Math.abs(u.v - z.v) < 1e-12)) sol.push(z); }); }
    const steps = [st(EQ(), SH(s)), st(T('∵ حاصل الضرب = 0 ∴ أحد العوامل = 0', '∵ the product is 0 ∴ one of the factors is 0', '∵ le produit est nul ∴ l’un des facteurs est nul', '∵ el producto es 0 ∴ uno de los factores es 0', '∵ o produto é 0 ∴ um dos fatores é 0'), line.join(`   ${OR()}   `)), st('∴', res.join(`   ${OR()}   `))];
    sol.sort((a, b) => a.v - b.v); steps.push(st(SOLSET(), sol.length ? `{${sol.map(z => z.t).join(' , ')}}` : '∅'));
    return { kind: 'equation', steps, answer: sol.length ? sol.map(z => 'x = ' + z.t).join('   ') : NOREAL(), sol: sol.map(z => z.v), graph: { fns: [{ expr: (neg ? '-' : '') + '(' + F.map(z => z.replace(/(\d)x/g, '$1*x')).join(')*(') + ')', label: 'f(x)' }], points: sol.map(z => [z.v, 0]) } };
  }

  // ---------- 6. the equation of a circle ----------
  function circle(e) {
    const s = N(e), m = s.match(/^([^=<>≤≥,]+)=([^=<>≤≥,]+)$/); if (!m || !/x/.test(s) || !/y/.test(s) || !/\^2/.test(s) || /[^\dxy.+\-*/^()=]/.test(s)) return null;
    const A = tryParse(m[1]), B = tryParse(m[2]); if (!A || !B || !isC(A.d) || !isC(B.d)) return null;
    let P = pa(pm(A.n, pc(fr(cv(A.d).d, cv(A.d).n))), pm(B.n, pc(fr(cv(B.d).d, cv(B.d).n))), -1); const a = P['2,0'], b = P['0,2'];
    if (!a || !b || a.n !== b.n || a.d !== b.d || Object.keys(P).some(z => !/^(2,0|0,2|1,0|0,1|0,0)$/.test(z))) return null;
    P = pm(P, pc(fr(a.d, a.n))); const g = z => P[z] || fr(0), half = fr(1, 2), L = fm(g('1,0'), half), K = fm(g('0,1'), half), C = g('0,0'), h = fneg(L), k = fneg(K), r2 = fa(fa(fm(L, L), fm(K, K)), fneg(C));
    const sq = z => { const n = z.n * z.d, [o, i] = rad(n), c = fr(o, z.d); return i === 1 ? ft(c) : (c.n === 1 ? '' : c.n) + '√' + i + (c.d > 1 ? '/' + c.d : ''); };
    const br = (v, c) => c.n ? `(${v} ${c.n > 0 ? '−' : '+'} ${ft(fr(Math.abs(c.n), c.d))})²` : v + '²', std = `${br('x', h)} + ${br('y', k)} = ${ft(r2)}`, cen = `(${ft(h)} , ${ft(k)})`, steps = [st(EQ(), SH(s))];
    const squash = z => z.replace(/ /g, '');
    if (squash(SH(s)) === squash(std)) steps.push(st(T('معادلة دائرة مركزها (h , k) ونصف قطرها r', 'Circle with centre (h , k) and radius r', 'Cercle de centre (h , k) et de rayon r', 'Circunferencia de centro (h , k) y radio r', 'Circunferência de centro (h , k) e raio r'), '(x − h)² + (y − k)² = r²'));
    else {
      steps.push(st(T('الصورة العامة: x² + y² + 2Lx + 2Ky + C = 0', 'General form: x² + y² + 2Lx + 2Ky + C = 0', 'Forme générale : x² + y² + 2Lx + 2Ky + C = 0', 'Forma general: x² + y² + 2Lx + 2Ky + C = 0', 'Forma geral: x² + y² + 2Lx + 2Ky + C = 0'), terms([[fr(1), 'x²'], [fr(1), 'y²'], [g('1,0'), 'x'], [g('0,1'), 'y'], [C, '']]) + ' = 0'), st('∴', `L = ${ft(L)} ,  K = ${ft(K)} ,  C = ${ft(C)}`), st(T('المركز = (−L , −K) ،  r² = L² + K² − C', 'Centre = (−L , −K),  r² = L² + K² − C', 'Centre = (−L , −K),  r² = L² + K² − C', 'Centro = (−L , −K),  r² = L² + K² − C', 'Centro = (−L , −K),  r² = L² + K² − C'), `r² = ${ft(fm(L, L))} + ${ft(fm(K, K))} ${C.n < 0 ? '+' : '−'} ${ft(fr(Math.abs(C.n), C.d))} = ${ft(r2)}`));
      if (r2.n > 0) steps.push(st(T('الصورة القياسية', 'Standard form', 'Équation réduite', 'Forma reducida', 'Forma reduzida'), std));
    }
    if (r2.n < 0) { const x = T('لا تمثل دائرة: لا توجد نقاط حقيقية تحققها', 'Not a circle: no real point satisfies it', 'Ce n’est pas un cercle : aucun point réel ne convient', 'No es una circunferencia: ningún punto real la cumple', 'Não é uma circunferência: nenhum ponto real a satisfaz'); steps.push(st(T('∵ r² < 0', '∵ r² < 0'), x)); return { kind: 'equation', steps, answer: x }; }
    if (!r2.n) { const x = T(`نقطة واحدة فقط: ${cen}`, `One point only: ${cen}`, `Un seul point : ${cen}`, `Un solo punto: ${cen}`, `Um só ponto: ${cen}`); steps.push(st('∵ r = 0', x)); return { kind: 'equation', steps, answer: x }; }
    const R = sq(r2), ap = /√/.test(R) ? ' ≈ ' + dec(Math.sqrt(fv(r2))) : '';
    steps.push(st(T('المركز', 'Centre', 'Centre', 'Centro', 'Centro'), cen), st(T('نصف القطر', 'Radius', 'Rayon', 'Radio', 'Raio'), `r = ${R === '√' + ft(r2) ? '' : `√${r2.d > 1 ? `(${ft(r2)})` : ft(r2)} = `}${R}${ap}`));
    const half2 = z => `${fv(k)} ${z} sqrt(${fv(r2)} - (x - (${fv(h)}))^2)`;
    return { kind: 'equation', steps, answer: T(`دائرة مركزها ${cen} ونصف قطرها ${R}`, `Circle with centre ${cen} and radius ${R}`, `Cercle de centre ${cen} et de rayon ${R}`, `Circunferencia de centro ${cen} y radio ${R}`, `Circunferência de centro ${cen} e raio ${R}`) + ap, graph: { fns: [{ expr: half2('+'), label: 'y₁' }, { expr: half2('-'), label: 'y₂' }], points: [[fv(h), fv(k)]] } };
  }

  // ---------- 7. sin²x + cos²x = 1, and i² = −1 ----------
  const TARG = '(?:\\(([^()]+)\\)|((?:\\d+(?:\\.\\d+)?)?[xyθαβ]|\\d+(?:\\.\\d+)?)°?)';
  // sin²x, sin^2(x), (sin x)^2 → sin(x)^2
  const trigPow = s => s.replace(new RegExp(`(sin|cos|tan) ?\\^(?:\\((\\d)\\)|(\\d)) ?${TARG}`, 'g'), (m, f, a, b, c, d) => `${f}(${c || d})^${a || b}`).replace(new RegExp(`\\((sin|cos|tan) ?${TARG}\\)\\^(\\d)`, 'g'), (m, f, c, d, k) => `${f}(${c || d})^${k}`);
  function pythag(e) {
    const s = trigPow(N(String(e).replace(SIMP, ''))); if (!/(sin|cos)\([^()]+\)\^2/.test(s) || /[=<>≤≥,]/.test(s)) return null;
    const args = new Set(), z = s.replace(/(sin|cos)\(([^()]+)\)\^2/g, (m, f, a) => { args.add(a.replace(/[ °]/g, '')); return f === 'sin' ? '(X)' : '(Y)'; }); if (args.size !== 1 || /[a-zθαβ]/.test(z)) return null;
    const P = tryParse(z.replace(/X/g, 'x').replace(/Y/g, 'y')); if (!P || !isC(P.d)) return null; const Q = pm(P.n, pc(fr(cv(P.d).d, cv(P.d).n))); if (Object.keys(Q).some(k => !/^(1,0|0,1|0,0)$/.test(k))) return null;
    const a = Q['1,0'] || fr(0), b = Q['0,1'] || fr(0), c = cv(Q), eq = (u, v) => u.n === v.n && u.d === v.d, arg = [...args][0], w = /^\d*[xyθαβ]$/.test(arg) ? ' ' + arg : /^[\d.]+$/.test(arg) ? ` ${arg}°` : `(${M(arg)})`, S = `sin²${w}`, C = `cos²${w}`;
    let res, id; const k = u => u.n === 1 && u.d === 1 ? '' : u.n === -1 && u.d === 1 ? '−' : u.d > 1 ? `(${ft(u)})` : ft(u);
    if (a.n && eq(a, b)) { res = ft(fa(a, c)); id = `${S} + ${C} = 1`; }
    else if (a.n && !b.n && eq(c, fneg(a))) { res = k(c) + C; id = `1 − ${S} = ${C}`; }
    else if (b.n && !a.n && eq(c, fneg(b))) { res = k(c) + S; id = `1 − ${C} = ${S}`; }
    else return null;
    if (/°$/.test(w) && /²/.test(res)) return null; // a plain number is wanted: leave it to the engine
    const shown = terms([[c.n > 0 && !(a.n && b.n) ? c : fr(0), ''], [a, S], [b, C], [c.n > 0 && !(a.n && b.n) ? fr(0) : c, '']]), steps = [st(T('المقدار', 'The expression', 'L’expression', 'La expresión', 'A expressão'), shown), st(T('∵ المتطابقة الأساسية: sin²θ + cos²θ = 1', '∵ the basic identity: sin²θ + cos²θ = 1', '∵ l’identité fondamentale : sin²θ + cos²θ = 1', '∵ la identidad fundamental: sin²θ + cos²θ = 1', '∵ a identidade fundamental: sin²θ + cos²θ = 1'), id)];
    if (a.n && eq(a, b) && (a.n !== 1 || a.d !== 1 || c.n)) steps.push(st('', `${ft(a)} × 1${c.n ? (c.n < 0 ? ' − ' : ' + ') + ft(fr(Math.abs(c.n), c.d)) : ''}`));
    steps.push(st('∴', `= ${res}`)); return { kind: 'expand', steps, answer: res };
  }
  function imagEq(e) {
    const s = N(e).replace(/ /g, ''), m = s.match(/^([^=]+)=([^=]+)$/); if (!m || !/i\^|i\*?i|\)[*(^]/.test(s) || /[^\di.+\-*/^()=]/.test(s)) return null;
    const V = t => { const r = tryParse(t.replace(/i/g, 'x')); if (!r || !isC(r.d)) return null; const A = arr(r.n), z = [fr(0), fr(0)], k = cv(r.d); A.forEach((c, i) => { z[i % 2] = fa(z[i % 2], i % 4 > 1 ? fneg(c) : c); }); return z.map(c => fm(c, fr(k.d, k.n))); }, a = V(m[1]), b = V(m[2]); if (!a || !b) return null;
    const show = z => !z[1].n ? ft(z[0]) : (z[0].n ? ft(z[0]) + (z[1].n < 0 ? ' − ' : ' + ') : z[1].n < 0 ? '−' : '') + (Math.abs(fv(z[1])) === 1 ? '' : ft(fr(Math.abs(z[1].n), z[1].d))) + 'i', ok = ft(a[0]) === ft(b[0]) && ft(a[1]) === ft(b[1]);
    const ans = ok ? T('عبارة صحيحة: i² = −1', 'True: i² = −1', 'Vrai : i² = −1', 'Verdadero: i² = −1', 'Verdadeiro: i² = −1') : T('عبارة خاطئة: الطرفان غير متساويين', 'False: the two sides are not equal', 'Faux : les deux membres ne sont pas égaux', 'Falso: los dos miembros no son iguales', 'Falso: os dois membros não são iguais');
    return { kind: 'complex', steps: [st(GIVEN(), SH(s)), st('∵ i² = −1', `${SH(m[1])} = ${show(a)}`), st('∴', `${show(a)} ${ok ? '=' : '≠'} ${show(b)}`)], answer: ans };
  }

  // ---------- 8. √(−9): no real root first, then the complex value ----------
  function negRoot(e) {
    const m = N(e).match(/^(?:√|sqrt)(?:\(-(\d+(?:\.\d+)?)(?:\/(\d+))?\)|-(\d+(?:\.\d+)?))$/); if (!m) return null;
    const t = m[1] || m[3], f = (t.split('.')[1] || '').length, a = fr(+t.replace('.', ''), Math.pow(10, f) * (m[2] ? +m[2] : 1)); if (!a.n || a.n * a.d > 1e12) return null;
    const [o, i] = rad(a.n * a.d), c = fr(o, a.d), A = m[2] ? ft(a) : t, dl = !m[2] && f, C = dl && i === 1 ? nice(fv(c)) : null;
    const v = C ? C + 'i' : i === 1 ? (c.n === 1 && c.d === 1 ? 'i' : c.d > 1 ? `(${ft(c)})i` : ft(c) + 'i') : dl ? `${dec(Math.sqrt(fv(a)))}i` : `${c.n === 1 ? '' : c.n}√${i}${c.d > 1 ? '/' + c.d : ''} i`, ap = i > 1 && dl ? '≈ ' : '';
    const no = T('لا يوجد جذر تربيعي حقيقي', 'No real square root', 'Pas de racine carrée réelle', 'No hay raíz cuadrada real', 'Não há raiz quadrada real');
    return { kind: 'arith', steps: [st(GIVEN(), `√(−${A})`), st(T('∵ مربع أي عدد حقيقي ≥ 0', '∵ the square of any real number is ≥ 0', '∵ le carré de tout réel est ≥ 0', '∵ el cuadrado de todo número real es ≥ 0', '∵ o quadrado de qualquer número real é ≥ 0'), `x² ≠ −${A}`), st('∴', T(`لا يوجد جذر تربيعي حقيقي للعدد −${A}`, `−${A} has no real square root`, `−${A} n’a pas de racine carrée réelle`, `−${A} no tiene raíz cuadrada real`, `−${A} não tem raiz quadrada real`)), st(T('وفي مجموعة الأعداد المركبة (i² = −1)', 'In the complex numbers (i² = −1)', 'Dans les nombres complexes (i² = −1)', 'En los números complejos (i² = −1)', 'Nos números complexos (i² = −1)'), `√(−${A}) = √${/\//.test(A) ? `(${A})` : A} × i ${ap ? '≈' : '='} ${v}`)],
      answer: no + T(' ،  وفي ك: ', ';  in ℂ: ', ' ; dans ℂ : ', '; en ℂ: ', '; em ℂ: ') + ap + v };
  }

  const NEW = [factorInt, percent, oddRoot, negRoot, imagEq, pythag, ratSimp, sysLines, absIneq, ratIneq, circle];
  function web438(e, solve0) { for (const f of NEW) { try { const r = f(e, solve0); if (r && r.kind !== 'error') return r; } catch (x) { /* not its case */ } } return null; }
  // the engine could not read it: the same problem written the way it reads
  function respell(e) {
    const s = trigPow(mixed(N(e))).replace(/([xy])\(/g, '$1*(').replace(/\)([xy\d])/g, ')*$1');
    return s === N(e) && s === String(e).trim() ? null : s;
  }

  window.MWFix = function (e, l, solve0) {
    lang = l || 'ar';
    let r = web438(e, solve0);
    if (r) return r;
    const e0 = String(e);
    try { const p = splitEqs(e); if (p) e = p.join(', '); else if (/[½⅓⅔¼¾⅕⅖⅗⅘⅙⅚⅐⅛⅜⅝⅞⅑⅒⁄]/.test(e)) e = uni(e); } catch (err) {}
    const half = /\d\s+\d+\s*\/\s*\d+\s*[xyسص]|[½-¾⅐-⅞]\s*[xyسص]/.test(e0), tidyHalf = q => { if (half && q && q.steps) q.steps.forEach(x => { if (typeof x.m === 'string') x.m = x.m.replace(/(\d+) ÷ (\d+)(?=[xy])/g, '($1/$2)'); }); return q; }; // ½x, not 1 ÷ 2x
    r = tidyHalf(fix0(e, l, solve0));
    if (!r || r.kind === 'error') try { // Web 438: not understood as written
      const z = prodZero(e); if (z) return z;
      const s = respell(e), q = s && tidyHalf(fix0(s, l, solve0)); if (q && q.kind !== 'error' && (String(q.answer).match(/=/g) || []).length < 9) return q;
    } catch (err) {}
    return r;
  };
  function fix0(e, l, solve0) {
    let r = null;
    try { r = big(e) || recipTrig(e) || chain(e); if (r) return r; const e0 = e, c = clean(e); if (c) e = c; r = identity(c || e, /x/.test(nz(e0))); } catch (err) { r = null; }
    if (r) return r;
    try {
      r = trigDeg(e) || trigEq(e, solve0) || logEq(e, solve0) || quadIneq(e, solve0) || matrixArith(e) || limTrig(e);
    } catch (err) { r = null; }
    if (r) return r;
    r = solve0(e, l);
    try { r = postFix(e, limInfSign(e, integralFix(e, quadComplex(r)))); } catch (err) {}
    try { r = tidy(e, intPole(e, limSides(e, r)), solve0); } catch (err) {}
    return r;
  }
  // «حل المعادلة 2x+3=7», "solve 2x+3=7": the request word in front is dropped when what is left is plain maths (or a task the solver knows)
  const ASK = /^\s*(?:(?:من فضلك|please)\s+)?(?:حُ?لّ?|[أا]وجد|جد|[أا]حسب|solve|find|calculate|compute|evaluate|work out|what is|r[ée]sous|r[ée]soudre|calcule[r]?|trouve[r]?|resuelve|resolver?|calcula[r]?)\s*(?::\s*|\s+)(?:(?:المعادلتين|المعادلة|المتباينة|قيمة|ناتج|the equations?|the system|the inequality|the value of|the result of|the|l['’][ée]quation|la ecuaci[óo]n|a equa[çc][ãa]o|for)(?:\s*:\s*|\s+))?(?:[xyسص]\s*(?:[:،,]|إذا كان|if|when)\s*)?/i;
  const TASK = /^(?:مشتقة|تكامل|نهاية|نها|لوغاريتم|derivative|integral|limit)(?=\s)/i, FN = /\b(?:sin|cos|tan|cot|sec|csc|sinh|cosh|tanh|arcsin|arccos|arctan|asin|acos|atan|ln|log|exp|sqrt|lim|abs|mod|gcd|lcm|dx|dy|pi|xy|and)\b/gi;
  window.MWFix.lead = e => { try {
    const r = String(e).replace(ASK, '').replace(/[؟?.]\s*$/, '').trim().replace(/^(?:the\s+)?(derivative|integral)\s+of\s+/i, (m, w) => /^d/i.test(w) ? 'مشتقة ' : 'تكامل '); if (!r || r === String(e).trim()) return e;
    const b = r.replace(TASK, '').replace(FN, ' ');
    if (window.MWFix.words(r) || (/[\d٠-٩xyسص]/.test(b) && !/[\u0621-\u064A]{2,}|[A-Za-z]{3,}/.test(b))) return r;
    return e;
  } catch (x) { return e; } };
  // true when a question in words is one this file rewrites as a sum (so it need not go online)
  window.MWFix.words = e => { try { return FACTINT.test(e) || /[\u0600-\u06FF]{2,}/.test(e) && !!clean(e) && !/[\u0600-\u06FF]/.test(clean(e)); } catch (x) { return false; } };
})();
