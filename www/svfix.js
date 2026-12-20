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
      .replace(/(\([^()]*\)|[a-zA-Z0-9_.]+)\*\*(\(-?[0-9.]+\)|-?[0-9.]+|x)/g, '($1**$2)');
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
      else if (/^(sin|cos|tan|sind|cosd|tand|sqrt|cbrt|exp|abs)$/.test(x.t || '')) x.t = T('باستخدام الآلة الحاسبة', 'Using the calculator', 'À la calculatrice', 'Con la calculadora', 'Com a calculadora');
    });
    return r;
  }

  window.MWFix = function (e, l, solve0) {
    lang = l || 'ar';
    let r = null;
    try {
      r = trigDeg(e) || trigEq(e, solve0) || logEq(e, solve0) || quadIneq(e, solve0) || matrixArith(e) || limTrig(e);
    } catch (err) { r = null; }
    if (r) return r;
    r = solve0(e, l);
    try { r = postFix(e, limInfSign(e, integralFix(e, quadComplex(r)))); } catch (err) {}
    return r;
  };
})();
