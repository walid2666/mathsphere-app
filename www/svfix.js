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
      n++; if (Math.abs(a - b) > 1e-9 * Math.max(1, Math.abs(a))) { if (hasX) return null; const no = T('لا يوجد حل (العبارة خاطئة)', 'No solution (the statement is false)', 'Aucune solution (énoncé faux)', 'Sin solución (enunciado falso)', 'Sem solução (afirmação falsa)'); return { kind: 'equation', steps: [st(T('المعادلة', 'Equation', 'Équation', 'Ecuación', 'Equação'), PR(s0)), st('∴', `${num(a)} ≠ ${num(b)}`)], answer: no }; }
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

  window.MWFix = function (e, l, solve0) {
    lang = l || 'ar';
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
  };
  // «حل المعادلة 2x+3=7», "solve 2x+3=7": the request word in front is dropped when what is left is plain maths (or a task the solver knows)
  const ASK = /^\s*(?:(?:من فضلك|please)\s+)?(?:حُ?لّ?|[أا]وجد|جد|[أا]حسب|solve|find|calculate|compute|evaluate|work out|what is|r[ée]sous|r[ée]soudre|calcule[r]?|trouve[r]?|resuelve|resolver?|calcula[r]?)\s*(?::\s*|\s+)(?:(?:المعادلة|المتباينة|قيمة|ناتج|the equation|the inequality|the value of|the result of|the|l['’][ée]quation|la ecuaci[óo]n|a equa[çc][ãa]o|for)(?:\s*:\s*|\s+))?(?:[xyسص]\s*(?:[:،,]|إذا كان|if|when)\s*)?/i;
  const TASK = /^(?:مشتقة|تكامل|نهاية|نها|لوغاريتم|derivative|integral|limit)(?=\s)/i, FN = /\b(?:sin|cos|tan|cot|sec|csc|sinh|cosh|tanh|arcsin|arccos|arctan|asin|acos|atan|ln|log|exp|sqrt|lim|abs|mod|gcd|lcm|dx|dy|pi|xy)\b/gi;
  window.MWFix.lead = e => { try {
    const r = String(e).replace(ASK, '').replace(/[؟?.]\s*$/, '').trim().replace(/^(?:the\s+)?(derivative|integral)\s+of\s+/i, (m, w) => /^d/i.test(w) ? 'مشتقة ' : 'تكامل '); if (!r || r === String(e).trim()) return e;
    const b = r.replace(TASK, '').replace(FN, ' ');
    if (window.MWFix.words(r) || (/[\d٠-٩xyسص]/.test(b) && !/[\u0621-\u064A]{2,}|[A-Za-z]{3,}/.test(b))) return r;
    return e;
  } catch (x) { return e; } };
  // true when a question in words is one this file rewrites as a sum (so it need not go online)
  window.MWFix.words = e => { try { return /[\u0600-\u06FF]{2,}/.test(e) && !!clean(e) && !/[\u0600-\u06FF]/.test(clean(e)); } catch (x) { return false; } };
})();
