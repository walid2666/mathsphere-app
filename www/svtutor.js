/* The tutor (Walid's master prompt 2026-12-31, sections 4, 5 and 12).
   1) MWSkill: what the pupil can do, from real attempts only: right alone, right with help, wrong and with which mistake. It stays on this phone.
   2) «اكتب محاولتك»: the pupil's own steps, checked by calculation (tutor-core.js): the first wrong line, the rule that was broken, a hint. Never the full solution.
   3) «ساعدني أفهم»: idea, rule, start, and only then the steps one by one. The full solution stays the default after a photo.
   4) «تعلّم من هذه المسألة» under a solution: a similar question whose answer was worked out twice, or the pupil's own steps.
   5) «مراجعة اليوم»: skills that are due, spaced by results; a card on Home only when something is due.
   No AI, no internet, nothing runs until it is tapped. */
(function () {
  'use strict';
  const S = window.Solver, C = window.MWTC, X = window.MWTX, App = window.App; if (!S || !C || !X) return;
  const LG = ['ar', 'en', 'fr', 'es', 'pt'], ui = () => S.lang || App && App.lang || 'ar', T = (...a) => a[Math.max(0, LG.indexOf(ui()))] || a[1], isAr = () => ui() === 'ar';
  const el = (t, c, x) => { const n = document.createElement(t); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (c, x, f) => { const b = el('button', c, x); b.type = 'button'; b.onclick = e => { e.stopPropagation(); f(b); }; return b; };
  const count = k => { try { const u = window.MWUsage; u && u.count && u.count('part:' + k); } catch (e) {} };
  const arabicSum = r => { const p = String(r && (r.problem || r.q) || ''); return /[٠-٩]/.test(p) || !r.photo && document.documentElement.lang === 'ar' && S.mainOut && S.mainOut.classList.contains('nt-ar'); };
  // a formula inside an Arabic sentence keeps its own direction and stays in one piece
  const iso = t => isAr() ? String(t).replace(/[A-Za-z0-9(√|∫][A-Za-z0-9().√²³|^/ =+−×÷-]*[A-Za-z0-9)|²³]|[A-Za-z]/g, m => '\u2066' + (m.length < 26 ? m.replace(/ /g, '\u00a0') : m) + '\u2069') : t;
  const N = (n, ar) => ar ? String(n).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]) : String(n);

  /* ---------- the record ---------- */
  const DAYS = [1, 3, 7, 16, 35], day = (t = Date.now()) => { const d = new Date(t); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  const plus = (d, n) => { const t = new Date(d + 'T12:00'); t.setDate(t.getDate() + n); return day(t.getTime()); }, gap = (a, b) => Math.round((new Date(b + 'T12:00') - new Date(a + 'T12:00')) / 864e5);
  const Sk = window.MWSkill = {
    key: () => 'mwk.skill.' + (App && App.profile && App.profile.id || 'guest'),
    read() { let o; try { o = JSON.parse(localStorage.getItem(Sk.key())); } catch (e) {} return o && o.s && o.e ? o : { v: 1, s: {}, e: [], hw: [] }; },
    write(o) { try { localStorage.setItem(Sk.key(), JSON.stringify(o)); } catch (e) {} },
    // res: 1 right alone, .5 right after help or a corrected mistake, 0 wrong. more: {kind, sol, q, again}
    note(id, res, more = {}) {
      if (!id) return; const o = Sk.read(), d = day(), s = o.s[id] = o.s[id] || { h: [], iv: 0 };
      if (more.again && s.h.length) { const l = s.h[s.h.length - 1]; if (l[1] < res) l[1] = res; } else { s.h.push([d, res]); s.h = s.h.slice(-12); if (res === 1) s.iv = s.up === d ? s.iv : Math.min(DAYS.length - 1, s.h.length > 1 ? s.iv + 1 : 0); else s.iv = 0; if (res === 1) s.up = d; }
      s.due = plus(d, DAYS[s.iv]); if (more.kind) Sk.err(id, more.kind, o);
      if (more.q) { const q = { q: String(more.q), a: String(more.sol && more.sol.answer || ''), st: (more.sol && more.sol.steps || []).map(x => ({ t: '', m: x.m || '' })).filter(x => x.m) }; if (JSON.stringify(q).length < 1200) s.q = q; }
      Sk.write(o);
    },
    err(id, kind, o0) { const o = o0 || Sk.read(); o.e.push([day(), kind, id]); o.e = o.e.slice(-150); if (!o0) Sk.write(o); },
    times: (kind, o = Sk.read()) => { const d = day(); return o.e.filter(x => x[1] === kind && gap(x[0], d) <= 30).length; },
    // measured on real attempts: at least three, on two different days, before a skill is called mastered
    state(s) { const h = s.h.slice(-5), n = h.length; if (n < 2) return n && h[0][1] === 0 ? 'weak' : 'new'; const m = h.reduce((a, x) => a + x[1], 0) / n; if (h.slice(-2).every(x => x[1] === 0) || m < .5) return 'weak'; return n >= 3 && m >= .8 && new Set(h.map(x => x[0])).size > 1 ? 'good' : 'mid'; },
    due(o = Sk.read()) { const d = day(), R = { weak: 0, new: 1, mid: 1, good: 2 }; return Object.keys(o.s).filter(k => o.s[k].h.length && o.s[k].due <= d).sort((a, b) => R[Sk.state(o.s[a])] - R[Sk.state(o.s[b])] || (o.s[a].due < o.s[b].due ? -1 : 1)); },
  };
  const skillName = id => { const n = X.N[id]; if (n) return isAr() ? n[0] : n[1]; try { return window.Adv.topicName(id); } catch (e) { return id; } };
  const STATE = () => ({ good: T('متقنة', 'Mastered', 'Maîtrisé', 'Dominado', 'Dominado'), mid: T('قيد التثبيت', 'Settling in', 'En cours', 'En proceso', 'Em curso'), weak: T('تحتاج إلى مراجعة', 'Needs review', 'À revoir', 'Por repasar', 'Por rever'), new: T('بداية', 'Just started', 'Début', 'Inicio', 'Início') });

  /* ---------- drawn by the solver itself, so everything looks like the solution ---------- */
  function draw(o, ctx, pick) {
    const out = S.out, h = S.hand, last = S.last, w = el('div'), nt = S.mainOut && S.mainOut.classList.contains('nt-ar'); let r = Object.assign({ problem: ctx.q || '', steps: [], answer: '', lang: S.sl() }, o);
    try { if (!ctx.photo && window.MWNt && MWNt.exp) r = MWNt.exp(r, S.sl()) || r; } catch (e) {}
    S.out = w; S.hand = false; try { S._pv = 1; S._render(Object.assign({}, r, { photo: true })); } catch (e) { w.textContent = ''; } finally { S._pv = 0; S.out = out; S.hand = h; S.last = last; if (S.mainOut) S.mainOut.classList.toggle('nt-ar', !!nt); }
    w.querySelectorAll('.sv-note, .sv-check, .kd, .kd-open, .kd-hid').forEach(n => n.classList.contains('kd-hid') ? n.classList.remove('kd-hid') : n.remove());
    const b = el('div', 'tt-d' + (r._nt ? ' nt-ar' : '')); [...w.querySelectorAll(pick)].filter(n => !n.parentElement.closest(pick)).forEach(n => b.append(n)); return b;
  }
  const maths = (m, ctx) => { const b = draw({ steps: [{ t: '', m: String(m) }], answer: '' }, ctx, '.sv-card:not(.sv-photo-q) .sv-m'); if (!b.childNodes.length) { b.textContent = m; b.dir = 'auto'; } return b; };
  const question = (q, ctx) => { const b = draw({ problem: q }, { ...ctx, q }, '.sv-photo-q .sv-m'); if (!b.childNodes.length) { b.textContent = q; b.dir = 'auto'; } b.classList.add('tt-q'); return b; };

  /* ---------- the box for the pupil's own steps ---------- */
  const PAD = ['1', '2', '3', '+', '−', '=', '4', '5', '6', '×', '÷', '/', '7', '8', '9', 'x', 'x²', '√', '0', '.', '(', ')', 'xʸ', 'π', '<', '>', '≤', '≥', '±', '⌫'];
  /* ctx: {q, sol, photo, skill, helped, source}. done(result) after every check that could be decided */
  function attempt(ctx, done) {
    const box = el('div', 'tt-try'), ta = el('textarea'), L = T('اكتب محاولتك، كل خطوة في سطر', 'Write your attempt, one step on each line', 'Écris ta tentative, une étape par ligne', 'Escribe tu intento, un paso por línea', 'Escreve a tua tentativa, um passo por linha');
    ta.rows = 2; ta.maxLength = 1500; ta.dir = 'auto'; ta.placeholder = L; ta.setAttribute('aria-label', L); ta.spellcheck = false; ta.autocapitalize = 'off'; ta.setAttribute('autocorrect', 'off'); ta.value = ctx.text || '';
    const pad = el('div', 'sv2-kp tt-pad'), bar = el('div', 'tt-row'), res = el('div', 'tt-res'); res.setAttribute('aria-live', 'polite'); pad.hidden = true; let fails = 0, logged = null, kinds = new Set();
    const grow = () => { ctx.text = ta.value; go.disabled = !ta.value.trim(); ta.style.height = 'auto'; ta.style.height = Math.min(260, Math.max(76, ta.scrollHeight + 4)) + 'px'; };
    const side = Object.create(S, { input: { value: ta } });
    const fill = () => { pad.textContent = ''; PAD.forEach(c => { const k = el('button', 'sv-key' + (/^[0-9.]$/.test(c) ? ' num' : ' op')); k.type = 'button'; const f = S.face && /^[0-9.x]$|^x[²ʸ]$/.test(c) ? S.face(c) : c; k.innerHTML = f; k.setAttribute('aria-label', c === '⌫' ? T('حذف', 'Delete', 'Effacer', 'Borrar', 'Apagar') : k.textContent); k.onclick = () => { S.key.call(side, c); grow(); }; pad.append(k); });
      const nl = el('button', 'sv-key op tt-nl', '↵ ' + T('سطر جديد', 'New line', 'Nouvelle ligne', 'Nueva línea', 'Nova linha')); nl.type = 'button'; nl.onclick = () => { S.key.call(side, '\n'); grow(); }; pad.append(nl); };
    pad.addEventListener('mousedown', e => e.preventDefault()); ta.oninput = grow;
    const kb = btn('tt-b', '√ 123', () => { const on = pad.hidden; if (on && !pad.childNodes.length) fill(); pad.hidden = !on; ta.inputMode = on ? 'none' : 'text'; kb.setAttribute('aria-pressed', String(on)); if (document.activeElement === ta) ta.blur(); ta.focus({ preventScroll: true }); });
    kb.setAttribute('aria-label', T('أرقام ورموز', 'Numbers and symbols', 'Chiffres et symboles', 'Números y símbolos', 'Números e símbolos')); kb.setAttribute('aria-pressed', 'false');
    const go = btn('tt-b main', T('راجع محاولتي', 'Check my attempt', 'Vérifier ma tentative', 'Revisar mi intento', 'Verificar a minha tentativa'), () => check());
    bar.append(kb, go); box.append(ta, pad, bar, res);
    const P = (c, x) => { const p = el('p', c, x); res.append(p); return p; };
    function check() {
      let R; try { R = C.diagnose(ctx.q, ta.value, ctx.sol); } catch (e) { R = { state: 'open', lines: [] }; } if (ctx.a && (/^(open|differs|unfinished|unread)$/.test(R.state) || R.state === 'wrong' && R.kind === 'changed')) { const v = given(ta.value, ctx.a); if (v) R = { ...R, state: 'right', lines: R.lines.map(l => ({ ...l, s: l.s === 'ok' ? 'ok' : 'open' })) }; else if (v === false && R.lines.length === 1) R = { ...R, state: 'miss', lines: R.lines }; } res.textContent = ''; box.dataset.state = R.state; count('محاولة الطالب');
      const many = R.lines.length > 1, ar = /[٠-٩]/.test(ta.value);
      if (many || R.state === 'wrong') { const ol = el('ol', 'tt-lines'); R.lines.forEach(l => { const li = el('li', l.s === 'ok' ? 'ok' : l.s === 'bad' ? 'bad' : l.s === 'after' ? 'after' : 'open'), t = el('span', '', l.t); t.dir = 'auto'; const m = el('i', '', l.s === 'ok' ? '✓' : l.s === 'bad' ? '✗' : '•'); m.setAttribute('aria-label', l.s === 'ok' ? T('سليم', 'Right', 'Juste', 'Bien', 'Certo') : l.s === 'bad' ? T('خطأ', 'Wrong', 'Faux', 'Mal', 'Errado') : T('لم يُراجَع', 'Not checked', 'Non vérifié', 'Sin revisar', 'Não verificado')); li.append(m, t); ol.append(li); }); res.append(ol); }
      const help = !!ctx.helped, note = (v, k) => { if (!ctx.skill) return; if (logged == null) { Sk.note(ctx.skill, v, { kind: k, q: ctx.keep === false ? null : ctx.q0 || ctx.q, sol: ctx.sol0 || ctx.sol }); logged = v; } else if (v > logged) { Sk.note(ctx.skill, .5, { again: 1 }); logged = .5; } else if (k && !kinds.has(k)) Sk.err(ctx.skill, k); if (k) kinds.add(k); };
      if (R.state === 'right') {
        P('tt-ok', T('إجابتك صحيحة، وخطواتك سليمة.', 'Your answer is right and so are your steps.', 'Ta réponse est juste, et tes étapes aussi.', 'Tu respuesta es correcta y tus pasos también.', 'A tua resposta está certa e os passos também.'));
        if (R.alt) P('', T('وصلت بطريقة تختلف عن الحل المعروض، وهي طريقة صحيحة.', 'You got there by another method than the solution shown, and it is right.', 'Tu y arrives par une autre méthode que la solution, et elle est juste.', 'Has llegado por otro método distinto al de la solución, y es correcto.', 'Chegaste por outro método diferente do da resolução, e está certo.'));
        if (R.lines.some(l => l.s === 'open' || l.s === 'skip') && many) P('tt-s', T('الأسطر التي أمامها نقطة كتابة لم أستطع مراجعتها بالحساب.', 'Lines with a dot could not be checked by calculation.', 'Les lignes avec un point n’ont pas pu être vérifiées par le calcul.', 'Las líneas con un punto no se pudieron revisar con cálculo.', 'As linhas com um ponto não puderam ser verificadas pelo cálculo.'));
        if (window.Sound && Sound.ok) try { Sound.ok(); } catch (e) {} note(help || fails ? .5 : 1);
      } else if (R.state === 'wrong') {
        fails++; const k = X.kind(R.kind, isAr(), R.task), n = R.kind === 'changed' ? 0 : Sk.times(R.kind) + (kinds.has(R.kind) ? 0 : 1); note(0, R.kind === 'changed' ? null : R.kind);
        const h = P('tt-bad', ''); h.append(el('b', '', T('أول خطأ في السطر ', 'First mistake in line ', 'Première erreur à la ligne ', 'Primer error en la línea ', 'Primeiro erro na linha ') + N(R.line, ar) + (R.kind === 'changed' ? '' : T(': ', ': ', ' : ', ': ', ': ') + (R.sure ? '' : T('الأرجح ', 'most likely ', 'probablement ', 'probablemente ', 'provavelmente ')) + (isAr() ? '«' + k.name + '»' : k.name.toLowerCase()))));
        P('', iso(k.why)); const w = P('tt-hint', ''); w.append(el('b', '', T('جرّب هذا: ', 'Try this: ', 'Essaie ceci : ', 'Prueba esto: ', 'Experimenta: ')), document.createTextNode(iso(k.hint)));
        if (R.cls === 'slip' && n < 3) P('tt-s', T('يبدو خطأً عابرًا في الحساب، لا في الفهم.', 'This looks like a passing slip in the arithmetic, not in the understanding.', 'Cela ressemble à une étourderie de calcul, pas à un problème de compréhension.', 'Parece un despiste de cálculo, no de comprensión.', 'Parece um deslize de cálculo, não de compreensão.'));
        else if (n >= 2) P('tt-rep', isAr() ? 'تكرر هذا الخطأ ' + (n === 2 ? 'مرتين' : N(n, 1) + (n < 11 ? ' مرات' : ' مرة')) + ' خلال شهر. راجع القاعدة قبل أن تكمل.' : T('', `You made this mistake ${n} times this month. Go over the rule before you go on.`, `Tu as fait cette erreur ${n} fois ce mois-ci. Revois la règle avant de continuer.`, `Has cometido este error ${n} veces este mes. Repasa la regla antes de seguir.`, `Fizeste este erro ${n} vezes este mês. Revê a regra antes de continuar.`));
        if (k.bad) { const ex = el('details', 'tt-ex'); ex.append(el('summary', '', T('مثال قصير بأعداد أخرى', 'A short example with other numbers', 'Un court exemple avec d’autres nombres', 'Un ejemplo corto con otros números', 'Um exemplo curto com outros números'))); ex.ontoggle = () => { if (ex.open && ex.children.length === 1) [['✗', k.bad, 'bad'], ['✓', k.good, 'ok']].forEach(([m, x, c]) => { const r = el('div', 'tt-exr ' + c); r.append(el('i', '', m), maths(words(x), ctx)); ex.append(r); }); }; res.append(ex); }
      } else if (R.state === 'unfinished') P('tt-ok', T('كل ما كتبته صحيح حتى الآن. أكمل حتى تصل إلى الإجابة النهائية.', 'Everything so far is right. Go on to the final answer.', 'Tout est juste jusqu’ici. Continue jusqu’à la réponse finale.', 'Todo va bien hasta aquí. Sigue hasta la respuesta final.', 'Até aqui está tudo certo. Continua até à resposta final.'));
      else if (R.state === 'differs') { fails++; note(0); P('tt-bad', '').append(el('b', '', T('حساباتك سليمة، لكن الناتج الأخير لا يطابق ناتج الحل.', 'Your arithmetic is right, but the last result does not match the solution.', 'Tes calculs sont justes, mais le dernier résultat ne correspond pas à la solution.', 'Tus cálculos están bien, pero el último resultado no coincide con la solución.', 'Os teus cálculos estão certos, mas o último resultado não coincide com a resolução.'))); P('tt-hint', T('راجع اختيار العملية من نص المسألة: هل استعملت كل المعطيات؟ وهل أجبت عن المطلوب نفسه؟', 'Go back to the question: did you use all the data, and did you answer exactly what is asked?', 'Reviens à l’énoncé : as-tu utilisé toutes les données, et répondu à la question posée ?', 'Vuelve al enunciado: ¿usaste todos los datos y respondiste a lo que se pide?', 'Volta ao enunciado: usaste todos os dados e respondeste ao que é pedido?')); }
      else if (R.state === 'miss') { fails++; note(0); P('tt-bad', '').append(el('b', '', T('هذا الناتج غير صحيح.', 'This result is not right.', 'Ce résultat n’est pas juste.', 'Este resultado no es correcto.', 'Este resultado não está certo.'))); P('tt-hint', T('اكتب خطواتك، كل خطوة في سطر، لأبيّن لك أول سطر فيه خطأ.', 'Write your steps, one on each line, and I will point to the first wrong one.', 'Écris tes étapes, une par ligne, et je t’indiquerai la première fausse.', 'Escribe tus pasos, uno por línea, y te diré cuál es el primero con error.', 'Escreve os teus passos, um por linha, e indico-te o primeiro errado.')); }
      else if (R.state === 'unread') P('tt-s', T('لم أفهم الكتابة. اكتب كل خطوة في سطر، بالأرقام والرموز.', 'I could not read this. Write each step on its own line, with numbers and symbols.', 'Je n’ai pas pu lire. Écris chaque étape sur sa ligne, avec des nombres et des symboles.', 'No he podido leerlo. Escribe cada paso en su línea, con números y símbolos.', 'Não consegui ler. Escreve cada passo na sua linha, com números e símbolos.'));
      else P('tt-s', T('لا أستطيع الحكم على هذه الخطوات بالحساب، فلن أقول إنها خطأ. قارنها بخطوات الحل، أو اكتب الناتج النهائي وحده.', 'I cannot judge these steps by calculation, so I will not call them wrong. Compare them with the solution, or write only the final result.', 'Je ne peux pas juger ces étapes par le calcul, je ne dirai donc pas qu’elles sont fausses. Compare-les à la solution, ou écris seulement le résultat final.', 'No puedo juzgar estos pasos con cálculo, así que no diré que están mal. Compáralos con la solución o escribe solo el resultado final.', 'Não consigo avaliar estes passos pelo cálculo, por isso não direi que estão errados. Compara-os com a resolução, ou escreve só o resultado final.'));
      if (window.MWNew) MWNew.seen('tutor'); done && done(R, fails); if (box.isConnected) res.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }
    grow(); if (!box.isConnected) setTimeout(grow, 60); return Object.assign(box, { _ta: ta, _check: check });
  }
  // «or» in the examples, in the language of the page
  const words = x => x.replace(/ → /g, '\n').replace(/ or /g, isAr() ? ' أو ' : ui() === 'fr' ? ' ou ' : ui() === 'es' ? ' o ' : ui() === 'pt' ? ' ou ' : ' or ');

  /* ---------- graded hints: the idea, the rule, the start ---------- */
  function ladder(ctx, start) { // start(): shows how the solution begins; returns nothing
    const [idea, rule] = ctx.proof ? X.hints('proof', isAr()) : X.hints(ctx.skill, isAr()), b = el('div', 'tt-lad'), list = el('div'); let at = 0;
    const NAME = [T('الفكرة', 'The idea', 'L’idée', 'La idea', 'A ideia'), T('القانون', 'The rule', 'La règle', 'La regla', 'A regra'), T('بداية الحل', 'How it starts', 'Le début', 'El comienzo', 'O começo')];
    const say = () => { more.textContent = '💡 ' + T('تلميح ', 'Hint ', 'Indice ', 'Pista ', 'Pista ') + (at + 1) + '/3 · ' + NAME[at]; };
    const more = btn('tt-b main', '', () => { ctx.helped = 1; count('التلميحات'); if (at < 2) { const c = el('div', 'tt-h'); c.append(el('b', '', NAME[at])); const t = at ? rule : idea; /[=^∫√]|\d\/\d/.test(t) ? c.append(rich(t, ctx)) : c.append(el('p', '', iso(t))); list.append(c); } else { start(); more.remove(); } at++; if (at < 3) say(); });
    say(); b.append(list, more); return b;
  }
  // a sentence with a formula inside: the solver's own text drawing
  const rich = (t, ctx) => { const b = draw({ steps: [{ t, m: '' }] }, ctx, '.sv-tt'); if (!b.childNodes.length) b.append(el('p', '', t)); return b; };

  // the first step that does something: not the question written again
  const flat = x => C.norm(String(x || '')).replace(/[\s.:]/g, ''), opening = (sol, q) => { const L = (sol.steps || []).filter(s => s.t || s.m), Q = flat(q); return L.find(s => s.m && !Q.includes(flat(s.m)) && !(flat(s.m).startsWith(Q) && s.m.indexOf('\n') < 0)) || L[0]; };
  /* ---------- a similar question ---------- */
  const solveIt = q => { const f = window.MWDay && MWDay.free; try { return window.MWSolveText ? MWSolveText(q, S.sl()) : null; } catch (e) { return null; } };
  function similar(q, sol) { // the answer is worked out by the generator and, apart from it, by the solver; both must agree
    for (let i = 0; i < 6; i++) {
      let t = null; try { t = C.twin(q, sol); } catch (e) {} if (!t) return null; if (t.k === 'func') return null;
      if (t.steps) return { q: t.q, sol: { steps: t.steps, answer: t.answer } };
      const r = solveIt(t.q); if (!r || r.kind === 'error' || r.error || !r.answer) continue; let ok = false; try { ok = C.diagnose(t.q, String(r.answer).split(/\n/), r).state === 'right'; if (!ok && t.ans) { const a = C.ansOf(r); ok = a.length === t.ans.length && t.ans.every(x => a.some(y => C.near(x, y, 1e-6))); } } catch (e) {} if (ok) return { q: t.q, sol: r };
    } return null;
  }
  // no similar question can be made: one from the app's own exercises on the same skill, whose answer the solver finds as well
  const hasTopic = id => { const A = window.Adv; try { return !!A && !X.N[id] && !!A.topicName(id) && !(A.isLow && A.isLow()); } catch (e) { return false; } };
  function exercise(id) {
    if (!hasTopic(id)) return null; for (let i = 0; i < 4; i++) try {
      const o = Object.create(window.Adv); Object.defineProperty(o, 'body', { value: el('div') }); o.practice(id); const a = o.cur, r = a && solveIt(a.q); if (!a || a.a == null || !r || r.kind === 'error' || r.error) continue;
      const all = String(r.answer) + ' ' + (r.steps || []).map(x => x.m).join(' '), nums = [...C.norm(all).replace(/\s*\/\s*/g, '/').matchAll(/-?\d+(?:\.\d+)?(?:\/\d+)?/g)].map(m => { const f = m[0].split('/'); return f[1] ? f[0] / f[1] : +f[0]; }), W = [].concat(a.a); if (!W.every(x => nums.some(y => Math.abs(y - x) <= 2e-3 * Math.max(1, Math.abs(x)) || Math.abs(Math.abs(y) - Math.abs(x)) < 1e-9))) continue;
      return { q: a.ask ? a.ask[isAr() ? 'ar' : ui()] || a.ask.en : a.q, sol: { steps: (r.steps || []).map(x => ({ t: x.t, m: x.m })), answer: W.length === 1 && a.ask ? String(+(+W[0]).toFixed(4)) : r.answer }, a, gen: 1 };
    } catch (e) {} return null;
  }
  // the pupil's last line against the exercise's own answer
  function given(text, a) {
    const L = String(text).split('\n').map(x => x.trim()).filter(Boolean), W = [].concat(a.a).map(Number), t = C.norm(L[L.length - 1] || '').replace(/°/g, ''), tol = x => Number.isInteger(x) ? 1e-6 : .002 * Math.max(1, Math.abs(x));
    const V = t.split(/\s+(?:or|and|أو|و)\s+|\|\s*OR\s*\||[,،;]/).map(x => { try { const e = C.parse(x.split(/[=≈]/).pop()); const v = e && C.val(e); return isFinite(v) ? v : null; } catch (e) { return null; } }); if (!V.length || V.some(v => v == null)) return null; const ok = v => W.some(x => Math.abs(v - x) <= tol(x) || (String(v).split('.')[1] || '').length >= 1 && Math.abs(v - x) <= .51 * 10 ** -(String(v).split('.')[1]).length);
    return V.every(ok) && new Set(V).size >= new Set(W).size;
  }
  function twinBox(ctx, next) { // ctx of the question it comes from
    const w = el('div', 'tt-twin'), g = !ctx.gen && similar(ctx.q, ctx.sol) || exercise(ctx.skill); count('مسألة مشابهة'); if (window.MWNew) MWNew.seen('tutor');
    if (!g) {
      w.append(el('p', '', T('لا أستطيع أن أصوغ لهذه المسألة مسألة مشابهة وأتأكد من حلها. راجع حلّك أنت بالزر المجاور.', 'I cannot make a similar question for this one and be sure of its answer. Check your own solution instead.', 'Je ne peux pas créer une question semblable dont je sois sûr de la réponse. Vérifie plutôt ta propre solution.', 'No puedo crear una pregunta parecida y estar seguro de su respuesta. Revisa mejor tu propia solución.', 'Não consigo criar uma pergunta semelhante e ter a certeza da resposta. Verifica antes a tua resolução.'))); return w;
    }
    const c = { q: g.q, sol: g.sol, photo: ctx.photo && !g.gen, skill: ctx.skill, q0: g.gen ? null : ctx.q0 || ctx.q, sol0: ctx.sol0 || ctx.sol, keep: g.gen ? false : undefined, a: g.a }; w._g = g;
    w.append(el('b', 'tt-k', g.gen ? T('تمرين في الموضوع نفسه: ', 'An exercise on the same topic: ', 'Un exercice sur le même thème : ', 'Un ejercicio del mismo tema: ', 'Um exercício do mesmo tema: ') + skillName(ctx.skill) : T('مسألة مشابهة', 'A similar question', 'Une question semblable', 'Una pregunta parecida', 'Uma pergunta semelhante')), question(g.q, c));
    const steps = () => { const f = opening(g.sol, g.q); hold.append(f && f.t ? rich(f.t, c) : maths(String(f && f.m || '').split('\n')[0], c)); };
    const lad = ladder(c, steps), hold = el('div', 'tt-h0'), end = el('div', 'tt-end'), sol = el('div', 'tt-sol');
    const A = attempt(c, (R, fails) => { end.textContent = ''; if (R.state === 'right') { lad.remove(); show.remove(); level(end, c.skill); end.append(btn('tt-b main', T('مسألة أخرى', 'Another one', 'Une autre', 'Otra más', 'Mais uma'), () => next())); } else if (fails > 1) show.classList.add('main'); });
    const show = btn('tt-b', T('أرني الحل', 'Show the solution', 'Montre la solution', 'Mostrar la solución', 'Mostrar a resolução'), () => { if (!c.helped && A.dataset.state !== 'right' && !A._noted) { A._noted = 1; c.helped = 1; Sk.note(c.skill, 0, g.gen ? {} : { q: c.q0, sol: c.sol0 }); } show.remove(); lad.remove(); sol.append(draw({ steps: g.sol.steps, answer: g.sol.answer, problem: g.q }, c, '.sv-card:not(.sv-photo-q), .sv-answer')); end.textContent = ''; end.append(btn('tt-b main', T('مسألة أخرى', 'Another one', 'Une autre', 'Otra más', 'Mais uma'), () => next())); });
    w.append(A, lad, hold, show, sol, end); w._try = A; return w;
  }
  function level(host, id) { // what the attempts say, in one line
    const s = Sk.read().s[id]; if (!s) return; const st = Sk.state(s), p = el('div', 'tt-lv ' + st), dots = el('span', 'tt-dots'); s.h.slice(-5).forEach(x => dots.append(el('i', x[1] === 1 ? 'y' : x[1] ? 'h' : 'n'))); dots.setAttribute('aria-hidden', 'true');
    const n = Math.max(0, gap(day(), s.due)), when = n <= 0 ? T('اليوم', 'today', 'aujourd’hui', 'hoy', 'hoje') : n === 1 ? T('غدًا', 'tomorrow', 'demain', 'mañana', 'amanhã') : isAr() ? 'بعد ' + n + (n < 11 ? ' أيام' : ' يومًا') : T('', `in ${n} days`, `dans ${n} jours`, `en ${n} días`, `daqui a ${n} dias`);
    p.append(el('b', '', skillName(id)), dots, el('span', '', STATE()[st] + ' · ' + T('المراجعة القادمة ', 'next review ', 'prochaine révision ', 'próximo repaso ', 'próxima revisão ') + when)); host.append(p);
  }

  /* ---------- under a solution ---------- */
  const bad = r => !r || r.error || r.kind === 'error' || r.ck === 'no' || r.warn || r.cases, partsOf = r => (r.multi || [r]).filter(p => !bad(p) && String(p.problem || p.q || r.q || '').trim());
  const ctxOf = (p, r) => { const q = String(p.problem || p.q || r.q || ''); let skill = 'word'; try { skill = C.skillOf(q, p) || 'word'; } catch (e) {} return { q, sol: p, photo: !!(r.photo || p.photo), skill, proof: !!p.proof, helped: 1 }; };
  function learn(r) {
    const P = partsOf(r); if (!P.length) return null; let at = 0, tab = ''; const b = el('div', 'tt'), body = el('div', 'tt-body'), pick = el('div', 'sv-talk-p'), row = el('div', 'tt-tabs'); b.dir = isAr() ? 'rtl' : 'ltr'; b.onclick = e => e.stopPropagation();
    const h = el('div', 'tt-hd'); h.append(el('b', '', '🎓 ' + T('تعلّم من هذه المسألة', 'Learn from this problem', 'Apprends de ce problème', 'Aprende de este problema', 'Aprende com este problema'))); if (window.MWNew) h.append(MWNew.badge('tutor'));
    const sub = el('p', 'tt-s', T('حلّ واحدة مثلها بنفسك لتتأكد أنك فهمت.', 'Solve one like it by yourself to be sure you understood.', 'Résous-en une semblable tout seul pour vérifier que tu as compris.', 'Resuelve una parecida por tu cuenta para comprobar que lo entendiste.', 'Resolve uma parecida sozinho para teres a certeza de que percebeste.'));
    if (P.length > 1) P.forEach((p, k) => { const c = btn('sv-chip' + (k ? '' : ' on'), LB9(T('المسألة ', 'Problem ', 'Problème ', 'Problema ', 'Problema '), p.label || k + 1), () => { at = k; [...pick.children].forEach((x, i) => { x.classList.toggle('on', i === k); x.setAttribute('aria-pressed', String(i === k)); }); open(tab); }); c.setAttribute('aria-pressed', String(!k)); pick.append(c); });
    const mk = (k, t) => { const x = btn('tt-t', t, () => open(tab === k ? '' : k)); x.dataset.k = k; row.append(x); return x; };
    mk('twin', T('جرّب مسألة مشابهة', 'Try a similar one', 'Essayer une semblable', 'Probar una parecida', 'Tentar uma parecida')); if (!P.every(p => p.proof)) mk('mine', T('راجع حلّي أنا', 'Check my own solution', 'Vérifier ma solution', 'Revisar mi solución', 'Verificar a minha resolução')); mk('level', T('مستواي', 'My level', 'Mon niveau', 'Mi nivel', 'O meu nível'));
    function open(k) {
      tab = k; [...row.children].forEach(x => { x.classList.toggle('on', x.dataset.k === k); x.setAttribute('aria-expanded', String(x.dataset.k === k)); }); body.textContent = ''; if (!k) return; const c = ctxOf(P[at], r);
      if (k === 'twin') { const go = () => { body.textContent = ''; body.append(twinBox(c, go)); body.firstChild.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }; go(); }
      else if (k === 'mine') { if (c.proof) body.append(el('p', 'tt-s', T('البرهان لا يُراجَع بالحساب. قارن خطواتك بخطوات الحل أعلاه.', 'A proof cannot be checked by calculation. Compare your steps with the solution above.', 'Une démonstration ne se vérifie pas par le calcul. Compare tes étapes avec la solution.', 'Una demostración no se revisa con cálculo. Compara tus pasos con la solución.', 'Uma demonstração não se verifica pelo cálculo. Compara os teus passos com a resolução.'))); else body.append(el('p', 'tt-s', T('اكتب خطواتك كما في كراستك، لتعرف أول سطر فيه خطأ وسببه.', 'Copy your steps from your notebook to find the first wrong line and why.', 'Recopie tes étapes pour trouver la première ligne fausse et la raison.', 'Copia tus pasos del cuaderno para encontrar la primera línea con error y su causa.', 'Copia os teus passos do caderno para encontrares a primeira linha errada e a razão.')), attempt(c)); }
      else { level(body, c.skill); if (!body.childNodes.length) body.append(el('p', 'tt-s', T('لم تحلّ مسألة من هذا النوع بنفسك بعد. ابدأ بالمسألة المشابهة.', 'You have not solved one of this kind by yourself yet. Start with the similar one.', 'Tu n’as pas encore résolu ce type de problème seul. Commence par la question semblable.', 'Aún no has resuelto uno de este tipo por tu cuenta. Empieza por la pregunta parecida.', 'Ainda não resolveste um deste tipo sozinho. Começa pela pergunta parecida.'))); body.append(btn('tt-b', T('كل مهاراتي', 'All my skills', 'Toutes mes compétences', 'Todas mis destrezas', 'Todas as minhas competências'), () => page())); }
    }
    b.append(h, sub, pick, row, body); b._open = open; return b;
  }
  const bar0 = S.actionBar; S.actionBar = function () { bar0.apply(this, arguments); try { const r = this.last, c = r && learn(r); if (!c) return; const M = this.mainOut; M.insertBefore(c, M.querySelector('.sv-day-l') || M.querySelector('.sv-talk') || M.querySelector('.sv-rate') || M.querySelector('.sv-actions.bottom')); } catch (e) { window.console && console.warn('tutor', e); } };

  /* ---------- «ساعدني أفهم» ---------- */
  const hints0 = S.renderHints; S.renderHints = function (e) {
    const x = hints0.apply(this, arguments); try {
      const out = this.out, old = out.querySelector('.sv-hint-try'), fb = out.querySelector('.sv-hint-fb'), ctl = out.querySelector('.sv-hint-ctl'), list = out.querySelector('.sv-hints'), intro = out.querySelector('p.sv-hint'); if (!old || !ctl || !list) return x;
      const c = ctxOf(e, e); c.helped = 0; const w = el('div', 'tt tt-in'); w.dir = isAr() ? 'rtl' : 'ltr'; w.onclick = v => v.stopPropagation(); old.style.setProperty('display', 'none', 'important'); fb.style.display = 'none'; ctl.classList.add('tt-off'); if (intro) intro.textContent = T('جرّب بنفسك أولًا. وإذا توقفت فاطلب تلميحًا: الفكرة، ثم القانون، ثم بداية الحل.', 'Try it yourself first. If you get stuck ask for a hint: the idea, then the rule, then how it starts.', 'Essaie d’abord seul. Si tu bloques, demande un indice : l’idée, la règle, puis le début.', 'Inténtalo primero. Si te atascas, pide una pista: la idea, la regla y luego el comienzo.', 'Tenta primeiro sozinho. Se ficares parado, pede uma pista: a ideia, a regra e depois o começo.');
      const steps = () => { ctl.classList.remove('tt-off'); const f = ctl.querySelector('button'); if (f && !f.disabled) f.click(); }, lad = ladder(c, steps);
      if (!e.proof && !bad(e)) w.append(attempt(c, (R, fails) => { if (R.state === 'right') { lad.remove(); level(w, c.skill); } else if (fails > 1) ctl.classList.remove('tt-off'); })); w.append(lad); list.before(w); ctl.querySelectorAll('button').forEach(b => b.addEventListener('click', () => { c.helped = 1; }));
      if (e.warn || e.ck === 'no') { /* the data are in doubt: no judging of the pupil against them */ }
    } catch (v) { window.console && console.warn('tutor hints', v); } return x;
  };

  /* ---------- the pupil's skills and today's review ---------- */
  function sheet(title) { const s = el('div', 'sv-sheet ms-lsheet tt-sheet'), b = el('div', 'sv-sheet-box'), h = el('div', 'sv-sheet-head'); s.dir = isAr() ? 'rtl' : 'ltr'; h.append(el('b', '', title), Object.assign(btn('sv-x', '✕', () => s.remove()), { ariaLabel: T('إغلاق', 'Close', 'Fermer', 'Cerrar', 'Fechar') })); b.append(h); s.append(b); s.onclick = e => { if (e.target === s) s.remove(); }; document.querySelectorAll('.tt-sheet').forEach(x => x.remove()); document.body.append(s); return b; }
  const kindName = k => X.kind(k, isAr(), /^op/.test(k) ? 'words' : '').name;
  function page() {
    const o = Sk.read(), b = sheet(T('مهاراتي', 'My skills', 'Mes compétences', 'Mis destrezas', 'As minhas competências')), ids = Object.keys(o.s).filter(k => o.s[k].h.length), D = Sk.due(o);
    if (window.MWNew) MWNew.seen('tutor'); if (!ids.length) { b.append(el('p', 'tt-s', T('لا يوجد شيء بعد. حلّ مسألة، ثم جرّب مسألة مشابهة بنفسك، فتظهر هنا مهارتك ونتيجتك.', 'Nothing yet. Solve a problem, then try a similar one by yourself, and your skill appears here.', 'Rien pour l’instant. Résous un problème, puis un semblable tout seul : ta compétence apparaîtra ici.', 'Todavía nada. Resuelve un problema y luego uno parecido por tu cuenta: tu destreza aparecerá aquí.', 'Ainda nada. Resolve um problema e depois um parecido sozinho: a tua competência aparece aqui.'))); return b; }
    if (D.length) b.append(btn('tt-b main wide', '🔁 ' + T('ابدأ مراجعة اليوم', 'Start today’s review', 'Commencer la révision du jour', 'Empezar el repaso de hoy', 'Começar a revisão de hoje') + ' (' + Math.min(5, D.length) + ')', () => review()));
    const rep = {}; o.e.forEach(x => { if (gap(x[0], day()) <= 30) rep[x[1]] = (rep[x[1]] || 0) + 1; }); const R = Object.keys(rep).filter(k => rep[k] > 1 && C.cls(k) !== 'slip').sort((x, y) => rep[y] - rep[x]).slice(0, 4), slips = o.e.filter(x => C.cls(x[1]) === 'slip' && gap(x[0], day()) <= 30).length;
    if (R.length || slips > 2) { b.append(el('h4', 'tt-h4', T('أخطاء تكررت هذا الشهر', 'Mistakes repeated this month', 'Erreurs répétées ce mois-ci', 'Errores repetidos este mes', 'Erros repetidos este mês'))); R.forEach(k => { const d = el('details', 'tt-ex'), t = X.kind(k, isAr(), /^op/.test(k) ? 'words' : ''); d.append(el('summary', '', kindName(k) + ' · ' + rep[k] + '×'), el('p', '', iso(t.why)), el('p', 'tt-hint', iso(t.hint))); b.append(d); }); if (slips > 2) b.append(el('p', 'tt-s', T('أخطاء حسابية عابرة: ', 'Passing arithmetic slips: ', 'Étourderies de calcul : ', 'Despistes de cálculo: ', 'Deslizes de cálculo: ') + slips + T('. راجع كل عملية بالعملية العكسية.', '. Check each result with the opposite operation.', '. Vérifie chaque calcul avec l’opération inverse.', '. Comprueba cada cuenta con la operación inversa.', '. Verifica cada conta com a operação inversa.'))); }
    b.append(el('h4', 'tt-h4', T('كل المهارات', 'All skills', 'Toutes les compétences', 'Todas las destrezas', 'Todas as competências'))); const W = { weak: 0, mid: 1, new: 2, good: 3 }; ids.sort((x, y) => W[Sk.state(o.s[x])] - W[Sk.state(o.s[y])]).forEach(k => level(b, k));
    b.append(el('p', 'tt-s', T('تُحسب من محاولاتك أنت فقط، وتبقى محفوظة على هذا الهاتف. الدائرة الممتلئة: صحيحة وحدك، والنصف: بمساعدة، والفارغة: خطأ.', 'Counted from your own attempts only, and kept on this phone. Full dot: right on your own; half: with help; empty: wrong.', 'Calculé uniquement à partir de tes essais et conservé sur ce téléphone. Point plein : juste seul ; demi : avec aide ; vide : faux.', 'Se calcula solo con tus intentos y se guarda en este teléfono. Punto lleno: bien tú solo; medio: con ayuda; vacío: mal.', 'Calculado só com as tuas tentativas e guardado neste telemóvel. Ponto cheio: certo sozinho; meio: com ajuda; vazio: errado.'))); return b;
  }
  function review() {
    const o = Sk.read(), D = Sk.due(o).slice(0, 5), b = sheet(T('مراجعة اليوم', 'Today’s review', 'Révision du jour', 'Repaso de hoy', 'Revisão de hoje')), host = el('div'), first = {}; let i = 0; b.append(host); count('مراجعة اليوم');
    const step = () => {
      host.textContent = ''; if (i >= D.length) { const ok = D.filter(k => first[k]).length; host.append(el('p', 'tt-ok', isAr() ? 'أنهيت مراجعة اليوم: ' + ok + ' من ' + D.length + ' صحيحة من أول محاولة.' : T('', `Today’s review is done: ${ok} of ${D.length} right first time.`, `Révision terminée : ${ok} sur ${D.length} justes du premier coup.`, `Repaso terminado: ${ok} de ${D.length} bien a la primera.`, `Revisão terminada: ${ok} de ${D.length} certas à primeira.`))); D.forEach(k => level(host, k)); host.append(btn('tt-b main wide', T('تم', 'Done', 'Terminé', 'Listo', 'Concluído'), () => { b.parentNode.remove(); home(); })); return; }
      const id = D[i], s = o.s[id]; host.append(el('p', 'tt-s', (i + 1) + ' / ' + D.length + ' · ' + skillName(id))); const nx = () => { const w = Sk.read().s[id], l = w && w.h[w.h.length - 1]; if (l && l[0] === day()) first[id] = l[1] === 1; i++; step(); }, ctx = s.q ? { q: s.q.q, sol: { steps: s.q.st, answer: s.q.a }, photo: true, skill: id } : { q: '', sol: null, skill: id, gen: 1 };
      const w = twinBox(ctx, nx); if (w._g) host.append(w); else host.append(el('p', '', T('لا يوجد تمرين جاهز لهذه المهارة الآن. ستعود إليك بعد أيام.', 'No exercise is ready for this skill now. It will come back in a few days.', 'Aucun exercice prêt pour cette compétence. Elle reviendra dans quelques jours.', 'No hay ejercicio listo para esta destreza. Volverá en unos días.', 'Não há exercício pronto para esta competência. Voltará dentro de dias.')));
      host.append(btn('tt-b tt-nx', i === D.length - 1 ? T('إنهاء', 'Finish', 'Terminer', 'Terminar', 'Terminar') : T('التالي', 'Next', 'Suivant', 'Siguiente', 'Seguinte'), nx));
    }; step(); return b;
  }
  // Home: a real reason to come back, shown only when something is due
  function home() {
    const H = document.querySelector('#screen-home') || document.querySelector('.screen.mw-screen.stu, .screen.mw-screen.kid'), hero = H && (H.querySelector('.mw-cur') || H.querySelector('.mw-stat, .mw-kid-hero')); if (!hero) return; H.querySelectorAll('.tt-home').forEach(x => x.remove()); const o = Sk.read(), D = Sk.due(o); if (!D.length) return;
    const id = D[0], s = o.s[id], l = s.h[s.h.length - 1], b = btn('tt-home', '', () => review()), t = el('span'), n = D.length, ago = gap(l[0], day());
    t.append(el('b', '', T('مراجعة اليوم: ', 'Today’s review: ', 'Révision du jour : ', 'Repaso de hoy: ', 'Revisão de hoje: ') + (isAr() ? n === 1 ? 'مهارة واحدة' : n === 2 ? 'مهارتان' : n + (n < 11 ? ' مهارات' : ' مهارة') : T('', n + (n === 1 ? ' skill' : ' skills'), n + (n === 1 ? ' compétence' : ' compétences'), n + (n === 1 ? ' destreza' : ' destrezas'), n + (n === 1 ? ' competência' : ' competências')))),
      el('small', '', skillName(id) + ' · ' + (l[1] === 0 ? T('أخطأت فيها في آخر محاولة', 'wrong last time', 'faux la dernière fois', 'fallada la última vez', 'errada da última vez') : isAr() ? 'آخر محاولة ' + (ago === 0 ? 'اليوم' : ago === 1 ? 'أمس' : 'قبل ' + (ago === 2 ? 'يومين' : ago + (ago < 11 ? ' أيام' : ' يومًا'))) : T('', `last tried ${ago} days ago`, `dernier essai il y a ${ago} jours`, `último intento hace ${ago} días`, `última tentativa há ${ago} dias`))));
    b.append(el('i', '', '🔁'), t); if (window.MWNew) b.append(MWNew.badge('tutor')); hero.matches('.mw-kid-hero') ? hero.after(b) : hero.before(b);
  }
  const wrap = () => { if (!App || App._tt || !App.showHome) return; App._tt = 1; const h0 = App.showHome; App.showHome = function () { const r = h0.apply(this, arguments); try { home(); } catch (e) {} return r; }; const A = window.Adv; if (!A) return;
    // the app's own exercises feed the same record: the first answer to each question counts
    const g0 = A.grade1; if (g0) A.grade1 = function (v, q) { const r = g0.apply(this, arguments); try { if (r != null && q && q.topic && !q._sk) { q._sk = 1; Sk.note(q.topic, r ? 1 : 0, { q: /[\u0621-\u064A]{3}|^[a-z]{4,}/i.test(q.q) ? null : q.q }); } } catch (e) {} return r; };
    const m0 = A.me; if (m0) A.me = function () { const r = m0.apply(this, arguments); try { const o = Sk.read(), n = Object.keys(o.s).length, b = btn('tt-b main wide', '🎓 ' + T('مهاراتي ومراجعة اليوم', 'My skills and today’s review', 'Mes compétences et la révision', 'Mis destrezas y el repaso', 'As minhas competências e a revisão'), () => page()); if (window.MWNew) b.append(MWNew.badge('tutor')); const h = this.body.querySelector('.kpis'); h ? h.before(b) : this.body.append(b); } catch (e) {} return r; };
    /* homework: the kind of mistake, its rule and a hint; the right answer is behind a button, so that the pupil tries first */
    const w0 = A.homeworkView; if (w0) A.homeworkView = function (e) { const r = w0.apply(this, arguments); try { let st = {}; try { st = JSON.parse(localStorage.getItem('mwk.stats.' + (this.pid || 'guest'))) || {}; } catch (_) {} const n = e && e.idx != null ? (st.hw || [])[e.idx] : null; if (n) homework(this.body, n); } catch (v) { window.console && console.warn('tutor homework', v); } return r; };
  };
  function homework(body, n) {
    const cards = [...body.querySelectorAll('.hw-item')], o = Sk.read(), id = C.norm(JSON.stringify(n.items.map(x => [x.problem, x.student]))).split('').reduce((h, c) => (h * 33 ^ c.charCodeAt(0)) >>> 0, 5381).toString(36), fresh = !(o.hw = o.hw || []).includes(id); if (fresh) { o.hw = o.hw.concat(id).slice(-40); Sk.write(o); }
    n.items.forEach((s, i) => {
      const k = cards[i]; if (!k) return; const sol = { steps: [], answer: s.right }, c = { q: String(s.problem || ''), sol, photo: true, skill: C.skillOf(String(s.problem || ''), null) || (s.topic || 'word') }; let R = null; if (!s.correct && s.lines && s.lines.length) try { R = C.diagnose(c.q, s.lines, sol); } catch (e) {}
      const same = R && R.state === 'wrong' && R.kind !== 'changed' && (!s.first || R.line === s.first); if (fresh) Sk.note(c.skill, s.correct ? 1 : 0, { kind: same ? R.kind : null, q: c.q, sol }); if (s.correct) return;
      const right = k.querySelector('.hw-right'), row = right && right.closest('.hw-a'); if (row) { row.hidden = true; const sh = btn('chip sm', T('أظهر الإجابة الصحيحة', 'Show the right answer', 'Montrer la bonne réponse', 'Mostrar la respuesta correcta', 'Mostrar a resposta certa'), () => { row.hidden = false; sh.remove(); }); row.after(sh); }
      const w = el('div', 'tt tt-in'); w.dir = isAr() ? 'rtl' : 'ltr'; if (same) { const t = X.kind(R.kind, isAr(), R.task), h = el('p', 'tt-hint'); w.append(Object.assign(el('p', 'tt-bad'), { innerHTML: '' })); w.firstChild.append(el('b', '', (R.sure ? '' : T('الأرجح: ', 'Most likely: ', 'Probablement : ', 'Probablemente: ', 'Provavelmente: ')) + t.name)); w.append(el('p', '', iso(t.why))); h.append(el('b', '', T('جرّب هذا: ', 'Try this: ', 'Essaie ceci : ', 'Prueba esto: ', 'Experimenta: ')), document.createTextNode(iso(t.hint))); w.append(h); }
      const slot = el('div'), again = btn('tt-b', T('أعد حلّها بنفسك', 'Try it again yourself', 'Refais-la toi-même', 'Hazla otra vez', 'Resolve-a de novo'), () => { again.remove(); slot.append(attempt({ ...c, helped: 1, keep: false }, null)); }); w.append(again, slot); (k.querySelector('.hw-acts') || k.lastChild).before(w);
    });
  }
  // the very first visit to the solver: one tap gives a first result; it does not use up a problem of the day, and never shows again once something was solved
  const S0 = window.Solver; if (S0 && S0.open) { const o0 = S0.open; S0.open = function (e) {
    const r = o0.apply(this, arguments); try { const box = this.input && this.input.parentNode; if (!box) return r; box.querySelectorAll('.tt-first').forEach(x => x.remove()); if (e || (this.hist() || []).length) return r;
      let g = 0; try { g = +(JSON.parse(localStorage.getItem('mwk.adv.' + (App.profile || {}).id) || '{}').grade || 0); } catch (x) {} const q = g && g < 4 ? '7 + 5' : g && g < 7 ? '3/4 + 1/6' : '2x + 3 = 11', shown = isAr() ? { '7 + 5': '٧ + ٥', '3/4 + 1/6': '٣/٤ + ١/٦' }[q] || '٢س + ٣ = ١١' : q, c = el('div', 'tt-first'), b = btn('tt-b', '', () => { c.remove(); if (window.MWDay && MWDay.free) MWDay.free(shown); App.openSolver(shown); count('جرّب مثالًا'); });
      b.append(document.createTextNode('✨ ' + T('جرّب مثالًا: ', 'Try an example: ', 'Essaie un exemple : ', 'Prueba un ejemplo: ', 'Experimenta um exemplo: ')), el('bdi', '', shown)); b.type = 'button'; c.append(b); this.input.after(c); const off = () => { if (this.input.value) c.remove(); }; this.input.addEventListener('input', off, { once: true }); } catch (x) {} return r; }; }
  wrap(); window.addEventListener('load', wrap); setTimeout(() => { try { home(); } catch (e) {} }, 0);
  window.MWTutor = { exercise, attempt, similar, learn, page, review, home, level, homework, ctxOf };
})();
