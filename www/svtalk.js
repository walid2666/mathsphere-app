// Walid, 2026-12-30. Two things that belong together:
// 1) MWDay: three solved problems a day in all, by the AI or by the phone itself; the same problem again, the history, another language and a solution that never arrived are not counted.
//    The stop works only where photo solving is open to students (MWK_API without the trial code); the owner's phone (trial code, checked by the server) has no limits and no counters, unless mwmode.js (the switch between admin and student, taken out before Google Play) stands on student.
// 2) «ناقش المسألة»: after the solution and before the rating the student asks about this problem, two questions for each problem, then a word about the subscription.
(function () {
  const S = window.Solver; if (!S) return;
  const LG = ['ar', 'en', 'fr', 'es', 'pt'], T = (...a) => a[Math.max(0, LG.indexOf(S.lang))] || a[1];
  const el = (t, c, x) => { const n = document.createElement(t); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const DAY = 3, EACH = 2, MAX = 400, tried = () => !!window.MWMode && MWMode.student(), KEY = () => tried() ? 'mwk.day.s' : 'mwk.day';
  const today = () => new Date(Date.now() + 72e5).toISOString().slice(0, 10); // midnight in Cairo, as on the server
  const key = t => { const s = String(t || '').replace(/[\s\u200e\u200f\u2066-\u2069]+/g, ''); let h = 5381; for (let i = 0; i < s.length; i++) h = (h * 33 ^ s.charCodeAt(i)) >>> 0; return h.toString(36) + s.length; };
  const read = () => { let o; try { o = JSON.parse(localStorage.getItem(KEY())); } catch (e) {} return o && o.d === today() && o.s && o.t ? o : { d: today(), s: {}, t: {} }; };
  const write = o => { try { localStorage.setItem(KEY(), JSON.stringify(o)); } catch (e) {} };
  const half = () => Object.keys(read().p || {}).length / 2, amount = v => { const w = Math.floor(v); return v === w ? String(v) : w ? w + '½' : '½'; }; // Walid, 2026-12-31: a drawing that a pupil asks for is half a problem
  let free = null; // a problem opened from a lesson
  const D = window.MWDay = {
    on: () => !!window.MWK_API, own: () => !!window.MWK_TRIAL && !tried(), stops: () => !!window.MWK_API && !D.own(),
    left: () => Math.max(0, DAY - Object.keys(read().s).length - half()),
    off: () => { const s = read().s; return Object.keys(s).filter(k => s[k] === 'o').length; },
    has: t => key(t) in read().s,
    free: t => { free = key(t); },
    drew: t => key(t) in (read().p || {}), draw(t) { const o = read(); o.p = o.p || {}; o.p[key(t)] = 1; write(o); },
    add(list) { const o = read(); list.forEach(([t, k]) => { const x = key(t); if (x !== free && !o.s[x]) o.s[x] = k; }); write(o); },
    line: () => T('بقي لك اليوم ' + amount(D.left()) + ' من ' + DAY + ' مسائل مجانية', amount(D.left()) + ' of ' + DAY + ' free problems left today', 'Problèmes gratuits restants aujourd’hui : ' + amount(D.left()) + ' sur ' + DAY, 'Problemas gratis que te quedan hoy: ' + amount(D.left()) + ' de ' + DAY, 'Problemas gratuitos que te restam hoje: ' + amount(D.left()) + ' de ' + DAY),
    note(n) { n.textContent = D.own() ? T('وضع الأدمن: بلا حدود', 'Admin view: no limits', 'Vue admin : sans limite', 'Vista de admin: sin límites', 'Vista de admin: sem limites') : D.line(); return n; },
    card() {
      const c = el('div', 'sv-card sv-day');
      c.append(el('b', '', D.left() >= .5 ? T('بقي لك اليوم نصف مسألة: يكفي لطلب رسمة توضيحية، ولا يكفي لحل مسألة جديدة.', 'You have half a problem left today: enough for a drawing, not for a new problem.', 'Il te reste un demi-problème aujourd’hui : assez pour un dessin, pas pour un nouveau problème.', 'Te queda medio problema hoy: basta para un dibujo, no para un problema nuevo.', 'Resta-te meio problema hoje: chega para um desenho, não para um problema novo.') : T('استعملت مسائلك الثلاث المجانية لهذا اليوم.', 'You have used your three free problems for today.', 'Tu as utilisé tes trois problèmes gratuits du jour.', 'Ya has usado tus tres problemas gratis de hoy.', 'Já usaste os teus três problemas gratuitos de hoje.')),
        el('p', '', T('تعود ثلاث مسائل جديدة غدًا. ولحلّ المزيد اليوم يلزم اشتراك مدفوع، وسيتوفّر قريبًا. وتبقى حلولك السابقة والدروس والآلة الحاسبة متاحة لك.', 'Three new ones are ready tomorrow. Solving more today needs a paid subscription, which is coming soon. Your earlier solutions, the lessons and the calculator stay open.', 'Trois nouveaux t’attendent demain. Pour en résoudre plus aujourd’hui, il faut un abonnement payant, bientôt disponible. Tes solutions précédentes, les leçons et la calculatrice restent accessibles.', 'Mañana tendrás tres más. Para resolver más hoy hace falta una suscripción de pago, disponible pronto. Tus soluciones anteriores, las lecciones y la calculadora siguen abiertas.', 'Amanhã tens mais três. Para resolver mais hoje é precisa uma subscrição paga, disponível em breve. As tuas resoluções anteriores, as lições e a calculadora continuam abertas.')));
      return c;
    }
  };
  const stop = () => { S.last = null; S.pad.classList.add('collapsed'); S.out.classList.remove('hand'); S.out.innerHTML = ''; S.out.append(D.card()); S.input.blur(); };
  const parts = r => r.multi || [r], textOf = (p, r) => String(p.problem || r.q || '');
  const wrap = (k, f) => { const o = S[k]; if (o) S[k] = function (...a) { return f.call(this, () => o.apply(this, a), a); }; };
  wrap('run', function (go) {
    const t = this.input.value.trim(); if (t && D.stops() && D.left() < 1 && !D.has(t) && key(t) !== free) return stop();
    this._typed = t; return go();
  });
  wrap('open', function (go, [t]) { if (!t || key(t) !== free) free = null; return go(); });
  wrap('solvePhoto', function (go) { return D.stops() && D.left() < 1 ? stop() : go(); });
  wrap('solveItems', function (go, [list]) {
    const n = D.stops() ? new Set(list.filter(x => !D.has(x.text)).map(x => key(x.text))).size : 0; if (n <= D.left()) return go();
    if (D.left() < 1) return stop();
    const box = this.out.querySelector('.sv-confirm'); if (!box) return stop(); let p = box.querySelector('.sv-day-n'); if (!p) box.append(p = el('p', 'sv-day-n')); p.setAttribute('role', 'alert');
    p.textContent = D.line() + '. ' + T('أزل علامة الاختيار عن المسائل الأخرى ثم اضغط زر الحلّ.', 'Untick the other problems, then tap the solve button.', 'Décoche les autres problèmes, puis touche le bouton de résolution.', 'Desmarca los demás problemas y toca el botón de resolver.', 'Desmarca os outros problemas e toca no botão de resolver.'); p.scrollIntoView({ block: 'nearest' });
  });
  wrap('remember', function (go, [r, how]) {
    // what the phone solved is 'o', what the server solved is 'a' (the server counts those itself)
    D.add(parts(r).map(p => [!r.photo && how && how.text ? this._typed || how.text : textOf(p, r), !p.photo || p.check === 'engine' ? 'o' : 'a']));
    const x = go(); this.mainOut.querySelectorAll('.sv-day-l').forEach(D.note); return x;
  });
  wrap('showExamples', function (go) { const x = go(), b = this.out.querySelector('.sv-blank'); if (b && D.on()) b.append(D.note(el('p', 'sv-day-l'))); return x; });
  // the steps of a lesson's own example or exercise are part of the lesson; what is written in the calculator is counted
  const adv = () => { const A = window.Adv; if (!A || !A.steps || A._day) return; A._day = 1; const s0 = A.steps; A.steps = function (q) { if (q && ![...document.querySelectorAll('#screen-adv input, #screen-adv textarea')].some(i => i.value === q) && !(this.hist || []).some(h => h && h[0] === q)) D.free(q); return s0.apply(this, arguments); }; };
  adv(); window.addEventListener('load', adv);

  // ---------- the discussion
  const mem = new WeakMap(), PADS = {
    num: [['7', '8', '9', '÷', 'x', '4', '5', '6', '×', 'x²', '1', '2', '3', '−', '√', '0', '.', '=', '+', '( )'], ['y', '/', 'xʸ', 'π', '⌫']],
    sym: [['sin', 'cos', 'tan', 'log', 'ln', 'd/dx', '∫', 'lim', '∞', '°', '<', '>', '≤', '≥', '≠', '|x|', '∛', 'θ', '%', ','], ['z', 'n', 'a', 'b', '⌫']]
  };
  const entry = (at, h) => at && (h || S.hist()).find(x => x.at === at);
  const said = (r, i) => { const e = entry(r._at); return e && e.talk && e.talk[i] || r._talk && r._talk[i] || []; };
  function keep(r, i, x) {
    r._talk = r._talk || {}; r._talk[i] = said(r, i).concat(x);
    const h = S.hist(), e = entry(r._at, h); if (e) { e.talk = e.talk || {}; e.talk[i] = r._talk[i]; try { localStorage.setItem(S.hkey(), JSON.stringify(h)); } catch (_) {} }
  }
  // a short formula in the student's own words stays on one line, from left to right
  const whole = t => String(t).replace(/[A-Za-z0-9().√²³πθ°∠△|^]+(?:[^\S\n]*[=+−×÷<>≤≥≈\/*^-]+[^\S\n]*[A-Za-z0-9().√²³πθ°∠△|]+)+/g, m => m.length > 30 ? m : '\u2066' + m.replace(/\s+/g, '\u00a0').replace(/([=+−×÷<>≤≥≈\/*-])(?=\S)/g, '$1\u2060') + '\u2069');
  const used = (r, i) => Math.max(tried() ? 0 : said(r, i).length, read().t[key(textOf(parts(r)[i], r))] || 0);
  const count = (r, i, n) => { const o = read(), k = key(textOf(parts(r)[i], r)); o.t[k] = n; write(o); };
  // drawn by the solver itself, so a reply looks like the solution
  function draw(o, to, problem) {
    const out = S.out, h = S.hand, last = S.last, make = sol => { const w = el('div'); S.out = w; S.hand = false; try { S._pv = 1; S._render(Object.assign({ photo: true, problem }, sol)); } catch (e) { w.textContent = ''; } finally { S._pv = 0; S.out = out; S.hand = h; S.last = last; } w.querySelectorAll('.sv-photo-q, .sv-note, .sv-check').forEach(n => n.remove()); return w; };
    const nt = S.mainOut.classList.contains('nt-ar');
    const say = make({ steps: [{ t: o.text, m: '' }], answer: '' }), tt = say.querySelector('.sv-tt'), p = el('div', 'sv-talk-t'); if (tt) p.append(tt); else p.textContent = o.text; to.append(p);
    if (o.steps && o.steps.length || o.answer) { const w = make({ steps: o.steps || [], answer: o.answer || '' }); if (!o.answer) w.querySelectorAll('.sv-answer').forEach(n => n.remove()); w.className = 'sv-talk-w' + (nt ? ' nt-ar' : ''); to.append(w); }
    S.mainOut.classList.toggle('nt-ar', nt);
  }
  function box(r) {
    const P = parts(r), b = el('div', 'sv-talk'), ar = S.lang === 'ar'; let at = 0; b.dir = ar ? 'rtl' : 'ltr'; b.onclick = e => e.stopPropagation();
    const head = el('div', 'sv-rate-h'); head.append(el('b', '', '💬 ' + T('ناقش المسألة', 'Discuss this problem', 'Discuter de ce problème', 'Comenta este problema', 'Discute este problema'))); if (window.MWNew) head.append(MWNew.badge('solvetalk'));
    const pick = el('div', 'sv-talk-p'), body = el('div'); b.append(head, pick, body);
    const st = () => { if (!mem.has(r)) mem.set(r, {}); const m = mem.get(r); return m[at] = m[at] || {}; };
    const paint = () => {
      pick.textContent = ''; body.textContent = ''; const s = st(), i = at, log = said(r, i), own = D.own(), left = own && !s.end ? EACH : Math.max(0, EACH - used(r, i));
      if (P.length > 1) P.forEach((p, k) => { const c = el('button', 'sv-chip' + (k === at ? ' on' : ''), LB9(T('المسألة ', 'Problem ', 'Problème ', 'Problema ', 'Problema '), p.label || k + 1)); c.type = 'button'; c.setAttribute('aria-pressed', String(k === at)); c.onclick = () => { at = k; paint(); }; pick.append(c); });
      log.concat(s.busy ? { q: s.busy } : []).forEach(x => {
        const q = el('div', 'sv-talk-q', whole(x.q)); q.dir = 'auto'; body.append(q); if (!x.text) return; const a = el('div', 'sv-talk-a'); a.append(el('b', 'sv-talk-k ' + x.k, x.k === 'fixed' ? T('تصحيح الحل', 'Correction', 'Correction', 'Corrección', 'Correção') : x.k === 'right' ? T('راجعنا الخطوة: الحل صحيح', 'Checked again: the solution is right', 'Vérifié : la solution est juste', 'Revisado: la solución es correcta', 'Verificado: a resolução está certa') : T('الرد', 'Reply', 'Réponse', 'Respuesta', 'Resposta')));
        body.append(a); draw(x, a, textOf(P[i], r));
      });
      if (s.busy) { const w = el('div', 'sv-talk-a wait'); w.append(el('i'), el('i'), el('i'), T('جارٍ مراجعة سؤالك…', 'Looking at your question…', 'Examen de ta question…', 'Revisando tu pregunta…', 'A analisar a tua pergunta…')); w.setAttribute('role', 'status'); body.append(w); return; }
      if (!left) {
        const c = el('div', 'sv-talk-end'); c.append(el('b', '', T('انتهى سؤالاك المجانيان عن هذه المسألة.', 'You have used your two free questions about this problem.', 'Tu as utilisé tes deux questions gratuites sur ce problème.', 'Ya has usado tus dos preguntas gratis sobre este problema.', 'Já usaste as tuas duas perguntas gratuitas sobre este problema.')),
          el('p', '', T('لأكمل معك المناقشة يلزم اشتراك مدفوع، وسيتوفّر قريبًا.', 'To go on with the discussion you need a paid subscription, which is coming soon.', 'Pour continuer la discussion, il faut un abonnement payant, bientôt disponible.', 'Para seguir la conversación hace falta una suscripción de pago, disponible pronto.', 'Para continuar a conversa é precisa uma subscrição paga, disponível em breve.'))); body.append(c); return;
      }
      if (!log.length) body.append(el('p', 'sv-rate-m', T('هل لديك سؤال عن هذه المسألة، أو ترى خطأً في خطوة؟ اكتبه هنا.', 'Do you have a question about this problem, or see a mistake in a step? Write it here.', 'Une question sur ce problème, ou une erreur dans une étape ? Écris-la ici.', '¿Tienes una pregunta sobre este problema o ves un error en un paso? Escríbela aquí.', 'Tens uma pergunta sobre este problema ou vês um erro num passo? Escreve-a aqui.')));
      const ta = el('textarea'); ta.rows = 2; ta.maxLength = MAX; ta.dir = 'auto'; ta.value = s.d || ''; ta.placeholder = T('مثال: لماذا بدأنا بهذه الخطوة؟', 'Example: why did we start with this step?', 'Exemple : pourquoi commence-t-on par cette étape ?', 'Ejemplo: ¿por qué empezamos por este paso?', 'Exemplo: porque começámos por este passo?'); ta.setAttribute('aria-label', ta.placeholder);
      const tabs = el('div', 'sv-talk-tabs'), pad = el('div', 'sv-talk-pad'), bot = el('div', 'sv-rate-b'), n = el('small'), go = el('button', 'sv-rate-go', T('إرسال', 'Send', 'Envoyer', 'Enviar', 'Enviar')), err = el('p', 'sv-rate-m', s.err || ''); go.type = 'button'; err.setAttribute('aria-live', 'polite');
      n.textContent = own ? '' : left === 2 ? T('لك سؤالان عن هذه المسألة', 'You have two questions about this problem', 'Tu as deux questions sur ce problème', 'Tienes dos preguntas sobre este problema', 'Tens duas perguntas sobre este problema') : T('بقي لك سؤال واحد', 'One question left', 'Il te reste une question', 'Te queda una pregunta', 'Resta-te uma pergunta');
      const see = () => { s.d = ta.value; go.disabled = !ta.value.trim(); ta.style.height = 'auto'; ta.style.height = Math.min(200, ta.scrollHeight + 4) + 'px'; }; ta.oninput = see;
      const side = Object.create(S, { input: { value: ta } }), page = k => {
        s.pad = k; pad.textContent = ''; tabs.querySelectorAll('[data-k]').forEach(x => { x.classList.toggle('on', x.dataset.k === k); x.setAttribute('aria-pressed', String(x.dataset.k === k)); }); if (flip) flip.hidden = k === 'abc';
        ta.inputMode = k === 'abc' ? 'text' : 'none'; if (k === 'abc') return;
        PADS[k].forEach((A, z) => { const g = el('div', 'sv2-kp'); A.forEach(c => { const x = el('button', 'sv-key' + (/^[0-9.]$/.test(c) ? ' num' : z ? ' fn' : ' op')); x.type = 'button'; x.innerHTML = S.face ? S.face(c) : c; x.setAttribute('aria-label', c === '⌫' ? T('حذف', 'Delete', 'Effacer', 'Borrar', 'Apagar') : x.textContent); x.onclick = () => { S.key.call(side, c); see(); }; g.append(x); }); pad.append(g); });
      };
      [['abc', ar ? '⌨️ أ ب ت' : '⌨️ ABC'], ['num', T('أرقام', '123', '123', '123', '123')], ['sym', T('رموز', '√ ∫ π', '√ ∫ π', '√ ∫ π', '√ ∫ π')]].forEach(([k, t]) => { const x = el('button', '', t); x.type = 'button'; x.dataset.k = k; x.onclick = () => { page(k); if (document.activeElement === ta) ta.blur(); ta.focus({ preventScroll: true }); }; tabs.append(x); });
      let flip = null; if (S.face && window.MWArk) { flip = el('button', 'flip', 'عربي / EN'); flip.type = 'button'; flip.dir = 'ltr'; flip.onclick = () => { S.flipBtn ? S.flipBtn.click() : 0; page(s.pad); }; tabs.append(flip); }
      [tabs, pad].forEach(z => z.addEventListener('mousedown', e => e.preventDefault())); // the box keeps the cursor
      go.onclick = () => send(r, i, ta.value.trim(), s, () => { if (b.isConnected) paint(); });
      bot.append(n, go); body.append(ta, tabs, pad, bot, err); page(s.pad || 'abc'); see(); if (!b.isConnected) setTimeout(see, 60);
    };
    paint(); b._paint = paint; return b;
  }
  async function send(r, i, q, s, again) {
    if (!q || s.busy) return; const p = parts(r)[i], lang = r.lang || S.sl(), v = window.MWNt && MWNt.sol ? MWNt.sol(p, lang) || p : p; // in the signs the student sees
    s.busy = q; s.err = ''; if (window.MWNew) MWNew.seen('solvetalk'); document.querySelectorAll('.sv-talk .mw-new').forEach(n => n.remove()); again();
    try {
      const c = await S.getSampler(); if (!c || !c.json || c.kind !== 'backend') throw { code: 'offline' };
      const o = await c.json('', { task: 'talk', lang, data: { question: q, before: said(r, i).map(x => ({ q: x.q, text: x.text, steps: x.steps, answer: x.answer })), item: { problem: textOf(v, r), steps: (v.steps || []).map(x => ({ t: String(x.t || ''), m: String(x.m || '') })), answer: String(v.answer || ''), warn: p.warn, cases: p.cases, fig: !!(r.photo && S.hasFig && S.hasFig(p)) } } });
      if (!o || !o.text) throw { code: 'server' }; const n = used(r, i) + 1; keep(r, i, { q, k: o.k, text: o.text, steps: o.steps || [], answer: o.answer || '' }); count(r, i, n); s.d = '';
    } catch (e) {
      const c = e && e.code; if (e && e.status === 409) { count(r, i, EACH); s.end = 1; }
      else s.err = c === 'offline' || c === 'off' ? T('المناقشة تحتاج إلى اتصال بالإنترنت. سؤالك محفوظ هنا، ولم يُحتسب.', 'The discussion needs an internet connection. Your question is still here and was not counted.', 'La discussion a besoin d’Internet. Ta question est gardée ici et n’est pas comptée.', 'La conversación necesita Internet. Tu pregunta sigue aquí y no se ha contado.', 'A conversa precisa de Internet. A tua pergunta continua aqui e não foi contada.')
        : c === 'daily' ? T('وصلت خدمة الحلّ إلى حدّها لهذا اليوم. حاول غدًا.', 'The service has reached its limit for today. Try tomorrow.', 'Le service a atteint sa limite du jour. Réessaie demain.', 'El servicio ha llegado a su límite de hoy. Inténtalo mañana.', 'O serviço atingiu o limite de hoje. Tenta amanhã.')
        : T('لم يصل الرد. اضغط «إرسال» مرة أخرى، ولن يُحتسب سؤالك مرتين.', 'The reply did not arrive. Tap “Send” again; your question is not counted twice.', 'La réponse n’est pas arrivée. Touche « Envoyer » de nouveau ; ta question n’est pas comptée deux fois.', 'La respuesta no llegó. Toca «Enviar» otra vez; tu pregunta no se cuenta dos veces.', 'A resposta não chegou. Toca em «Enviar» outra vez; a tua pergunta não conta duas vezes.');
    } finally { s.busy = ''; again(); const b = S.mainOut.querySelector('.sv-talk'); if (b && b._paint) b._paint(); }
  }
  const bar0 = S.actionBar;
  S.actionBar = function () {
    bar0.apply(this, arguments); const r = this.last; if (!r || !D.on()) return;
    const rate = this.mainOut.querySelector('.sv-rate') || this.mainOut.querySelector('.sv-actions.bottom');
    this.mainOut.insertBefore(D.note(el('p', 'sv-day-l')), rate); this.mainOut.insertBefore(box(r), rate);
  };
})();
