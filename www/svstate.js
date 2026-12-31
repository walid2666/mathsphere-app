/* Every request of the page and where it stands (Walid, 2026-12-31): done, under a condition, a datum missing, data that contradict each other, not solved, drawing not made, drawing not shown.
   The model comes from svplan.js; the drawings report through "mw-draws"; what is really on the screen is measured here. A tick for the whole stands there only when every request has its own.
   A problem without a solution keeps its place on the page and is asked for alone; what is right is never asked for again. Read before svfold.js. */
(() => {
  'use strict';
  const S = window.Solver, PL = window.MWPlan, KA = window.MWKidAsk, KS = window.MWKidStep; if (!S || !PL || !KA || !KS || !S.actionBar) return;
  const LG = ['ar', 'en', 'fr', 'es', 'pt'], T = (...a) => a[Math.max(0, LG.indexOf(S.sl()))] || a[1], el = (t, c, x) => { const n = document.createElement(t); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const css = el('style'); css.textContent = `.rq{margin:12px 0;padding:14px;border-radius:16px;background:var(--mw-card,#fff);color:var(--mw-ink,#1b2433);border:1.5px solid var(--mw-line,rgba(120,130,150,.4));font-size:16px;line-height:1.7}.rq h3{margin:0 0 6px;font-size:18px;line-height:1.5;color:inherit}.rq .mw-new{position:static;margin-inline-start:8px;transform:none}
.rq-s{margin:0 0 8px;font-weight:600}.rq-q{padding:10px 0;border-top:1px solid var(--mw-line,rgba(120,130,150,.35))}.rq-q>b{display:block;font-weight:700}.rq-l{display:grid;grid-template-columns:26px 1fr;gap:4px 8px;align-items:start;margin-top:6px}.rq-l i{font-style:normal;font-weight:800;text-align:center;border-radius:50%;width:24px;height:24px;line-height:24px;margin-top:2px;color:#fff;background:#5b6678;font-size:14px}
.rq-l .v{overflow-wrap:anywhere}.rq-l small{display:block;font-size:14px;opacity:.85}.rq-l.done i{background:#17794a}.rq-l.cond i,.rq-l.lack i,.rq-l.conflict i{background:#9a5b00}.rq-l.calcfail i,.rq-l.drawfail i,.rq-l.viewfail i{background:#b3261e}.rq button,.sv-err .rq-b{min-height:44px;padding:8px 16px;margin-top:8px;border-radius:12px;border:1.5px solid currentColor;background:transparent;color:inherit;font:inherit;font-weight:700;cursor:pointer}
.sv-multi-idx .rq-m{font-weight:800;margin-inline-start:6px}.sv-check.rq-wait{background:rgba(242,181,68,.16);color:#f2b544;border:1px solid rgba(242,181,68,.45)}.hand .sv-check.rq-wait{color:#a86b00}`; document.head.append(css);
  const MARK = { done: '✓', cond: '؟', lack: '؟', conflict: '!', calcfail: '✗', drawfail: '✗', viewfail: '✗', wait: '…' };
  const SAY = {
    cond: () => T('حلّ مشروط: صحيح بشرط مذكور في الحل', 'Conditional: right under the condition in the solution', 'Sous condition : voir la solution', 'Condicional: ver la condición en la solución', 'Condicional: ver a condição na resolução'), lack: () => T('المعطيات غير كافية لتحديد إجابة واحدة', 'Not enough data for one answer', 'Données insuffisantes pour une seule réponse', 'Faltan datos para una sola respuesta', 'Faltam dados para uma só resposta'),
    conflict: () => T('المعطيات متعارضة', 'The data contradict each other', 'Les données se contredisent', 'Los datos se contradicen', 'Os dados contradizem-se'), calcfail: () => T('لم يُحلّ بعد', 'Not solved yet', 'Pas encore résolu', 'Aún sin resolver', 'Ainda por resolver'),
    drawfail: () => T('الرسم المطلوب لم يُنشأ', 'The drawing that is asked for was not made', 'Le dessin demandé n’a pas été fait', 'No se hizo el dibujo pedido', 'O desenho pedido não foi feito'), viewfail: () => T('الرسم جاهز، ولم يظهر كاملًا على الشاشة', 'The drawing is made but does not show completely on the screen', 'Le dessin est prêt mais ne s’affiche pas entièrement', 'El dibujo está listo, pero no se ve completo', 'O desenho está pronto, mas não aparece completo'), wait: () => T('الرسم المطلوب قيد الإعداد', 'The drawing is being made', 'Le dessin se prépare', 'El dibujo se está preparando', 'O desenho está a ser preparado')
  };
  const again = () => T('إعادة المحاولة لهذا الجزء', 'Try this part again', 'Réessayer cette partie', 'Intentar otra vez esta parte', 'Tentar esta parte outra vez');
  const items = r => r ? r.multi || [r] : [], boxes = out => { const s = [...out.querySelectorAll('.sv-sub-body')]; return s.length ? s : [out]; };

  /* ---------- what is on the screen: every drawing of the problem stands in its own place, whole, readable, in its own colours ---------- */
  function seen(e, box) {
    const k = KS.store.get(KS.key(e)), P = k ? Object.values(k.P) : [], F = [...box.querySelectorAll('.ks,.ks-ask figure')].filter((n, i, L) => L.indexOf(n) === i), bad = [];
    for (const p of P) {
      const want = p.svg ? (/aria-label="([^"]*)"/.exec(p.svg) || [])[1] : null, f = F.find(n => p.svg ? [...n.querySelectorAll('svg')].some(s => KS.esc(s.getAttribute('aria-label') || '') === want || s.getAttribute('aria-label') === want) : n.querySelector('.ks-kd')); if (!f) { bad.push('absent'); continue; }
      const svg = f.querySelector('svg'); if (!svg) continue; const r = svg.getBoundingClientRect(); if (!f.getClientRects().length) continue; /* a closed block: nothing to measure */ if (r.width < 40 || r.height < 24) { bad.push('small'); continue; }
      const V = svg.viewBox && svg.viewBox.baseVal, w = f.getBoundingClientRect(), wide = f.querySelector('.ks-p.wide'); if (!wide && (r.left < w.left - 2 || r.right > w.right + 2)) bad.push('cut');
      const shape = svg.querySelectorAll('path,rect,circle,line,polygon'); if (!shape.length) { bad.push('empty'); continue; }
      const z = r.width / ((V && V.width) || r.width), B = [...svg.querySelectorAll('text')].map(t => { const q = t.getBoundingClientRect(); return { b: { x: q.left - r.left, y: q.top - r.top, width: q.width, height: q.height } }; }).filter(q => q.b.width); if (B.some(q => q.b.x < -4 * z || q.b.y < -5 * z || q.b.x + q.b.width > r.width + 4 * z || q.b.y + q.b.height > r.height + 6 * z)) bad.push('out');
      if (B.some((a, i) => B.some((c, j) => { if (j <= i) return false; const x = Math.min(a.b.x + a.b.width, c.b.x + c.b.width) - Math.max(a.b.x, c.b.x), y = Math.min(a.b.y + a.b.height, c.b.y + c.b.height) - Math.max(a.b.y, c.b.y); return x > 3 * z && y > .55 * Math.min(a.b.height, c.b.height) && x > .35 * Math.min(a.b.width, c.b.width); }))) bad.push('over');
      if ([...svg.querySelectorAll('[data-g][fill]')].some(n => { const c = n.getAttribute('fill'); if (!/^#[0-9a-f]{6}$/i.test(c)) return false; const m = getComputedStyle(n).fill.match(/\d+/g) || []; return [1, 3, 5].some((z, i) => Math.abs(parseInt(c.slice(z, z + 2), 16) - m[i]) > 2); })) bad.push('colour');
    }
    const wrong = KA.onScreen ? KA.onScreen(e, box) : ''; if (wrong) bad.push('shape'); // the shape, the number of parts, the groups and their names, measured on what is shown
    return { n: P.length, bad };
  }

  /* ---------- the state of every request ---------- */
  const shown = e => window.MWNt && MWNt.sol ? MWNt.sol(e, S.sl()) : e;
  function modelOf(e, i, box) {
    const m = PL.model({ ...e, mustDraw: !e.lost && !e.proof && KA.must(e) }, i); if (!m.draws.length) return m;
    const st = KA.state(shown(e)) || KA.state(e), done = !st && (e.graph || box.querySelector('.sv-graph') || KA.meets(m.text, Object.values((KS.store.get(KS.key(shown(e))) || {}).P || {}).map(p => p.k))), s = done ? 'done' : !st ? 'wait' : st.s, see = s === 'done' || s === 'part' ? seen(shown(e), box) : null, by = {};
    for (const d of m.draws) by[d.id] = see && see.bad.length ? 'viewfail' : s === 'part' ? (st.open.length && !st.open.includes(d.t) ? 'done' : 'drawfail') : s; m.see = see; return PL.settle(m, by);
  }
  const text = (e, v) => String((shown({ photo: true, problem: e.problem, steps: [], answer: v }) || {}).answer || v);
  const rowsOf = e => (e.items && e.items.length ? e.items.flatMap(i => !(i.rows || []).length ? [i.v ? (i.n ? i.n + ': ' : '') + i.v : ''] : i.rows.length > 2 && i.n ? [i.n + ':', ...i.rows.map(r => (r.n ? r.n + ': ' : '') + r.v)] : i.rows.map(r => [i.n, r.n].filter(Boolean).join(' ') + ': ' + r.v)).filter(Boolean).join('\n') : '') || String(e.answer || '');
  let card = null, last = null;
  function draw() {
    const out = S.mainOut, r = S.last; if (!out || !r || r.error || r.kind === 'error' || S._pv) return; const L0 = items(r), B = boxes(out); if (B.length < L0.length || !out.querySelector('.sv-actions')) return;
    const M = L0.map((e, i) => modelOf(e, i, B[i])), V = PL.verdict(M), each = L0.map((e, i) => PL.verdict([M[i]])); last = { M, V };
    // no tick stands beside a problem that is not complete
    L0.forEach((e, i) => { const n = B[i].querySelector(':scope>.sv-check,.paper .sv-check,.sv-check'); if (!n) return; if (n._t == null) { n._t = n.textContent; n._c = n.className; } const k = each[i].k; if (n._c.includes(' ok') && (k === 'part' || k === 'wait')) { n.className = 'sv-check rq-wait'; n.textContent = T('رُوجعت نتائج الحساب، ولم يكتمل الرسم المطلوب بعد', 'The results were checked; the drawing is not complete yet', 'Les résultats sont vérifiés ; le dessin n’est pas encore complet', 'Los resultados están comprobados; falta completar el dibujo', 'Os resultados foram verificados; falta completar o desenho'); } else { n.className = n._c; n.textContent = n._t; } });
    out.querySelectorAll('.sv-multi-idx .sv-chip').forEach((c, i) => { if (!each[i]) return; let m = c.querySelector('.rq-m'); if (!m) c.append(m = el('span', 'rq-m')); const k = each[i].k; m.textContent = k === 'done' ? '✓' : k === 'told' ? '؟' : k === 'wait' ? '…' : '✗'; });
    L0.forEach((e, i) => { if (e.lost) lostCard(e, i, B[i]); });
    if (card) card.remove(); card = null; const all = M.flatMap(m => m.asks); if (L0.length < 2 && all.length < 2 && !(all[0] && all[0].draws) && V.k !== 'part') return;
    card = el('section', 'rq'); card.dir = S.sl() === 'ar' ? 'rtl' : 'ltr'; card.setAttribute('aria-live', 'polite'); const h = el('h3', '', T('خلاصة المطالب وإجاباتها', 'All requests and their answers', 'Toutes les demandes et leurs réponses', 'Todo lo pedido y sus respuestas', 'Tudo o que foi pedido e as respostas')); if (window.MWNew) { const b = MWNew.badge('svstate'); if (b) h.append(b); } card.append(h);
    const open = V.of.calcfail + V.of.drawfail + V.of.viewfail; card.append(el('p', 'rq-s', V.k === 'done' ? T('اكتملت كل المطالب.', 'Every request is complete.', 'Toutes les demandes sont complètes.', 'Todo lo pedido está completo.', 'Tudo o que foi pedido está completo.') : V.k === 'wait' ? T('المسائل محلولة، والرسم المطلوب قيد الإعداد.', 'The problems are solved; a drawing is being made.', 'Les problèmes sont résolus ; un dessin se prépare.', 'Los problemas están resueltos; se prepara un dibujo.', 'Os problemas estão resolvidos; um desenho está a ser preparado.') : V.k === 'told' ? T('اكتملت المطالب، وبعضها مشروط أو تنقصه معطيات.', 'All answered; some are conditional or lack data.', 'Tout est traité ; certaines réponses dépendent d’une condition ou manquent de données.', 'Todo respondido; algo es condicional o le faltan datos.', 'Tudo respondido; algo é condicional ou tem dados em falta.') : T('بقي من المطالب ما لم يكتمل: ', 'Requests not complete yet: ', 'Demandes incomplètes : ', 'Sin completar: ', 'Por completar: ') + num(open)));
    M.forEach((m, i) => {
      const e = L0[i], q = el('div', 'rq-q'), name = L0.length > 1 ? T('المسألة ', 'Problem ', 'Problème ', 'Problema ', 'Problema ') + (shown(e).label || e.label || i + 1) : ''; if (name) q.append(el('b', '', name));
      for (const a of m.asks) {
        const l = el('div', 'rq-l ' + a.s), v = el('div', 'v'), nm = a.own ? T('الرسم المطلوب', 'The drawing that is asked for', 'Le dessin demandé', 'El dibujo pedido', 'O desenho pedido') + (a.part ? ' (' + a.part + ')' : '') + (m.asks.filter(z => z.own && z.part === a.part).length > 1 ? ' ' + num(m.asks.filter(z => z.own && z.part === a.part).indexOf(a) + 1) : '') : [a.part ? T('المطلوب ', 'Part ', 'Partie ', 'Parte ', 'Parte ') + a.part : '', text(e, a.n)].filter(Boolean).join(': '), val = a.v ? text(e, S.sl() === 'ar' ? a.v : a.v.replace(/ ؛ /g, '; ')) : !a.own && m.asks.filter(z => !z.own).length === 1 && !e.lost ? rowsOf(shown(e)) : ''; l.append(el('i', '', S.sl() === 'ar' ? MARK[a.s] : MARK[a.s].replace('؟', '?')), v);
        if (nm) { const n = el('div'); window.MWAn(n, nm); v.append(n); } if (val && a.s !== 'calcfail') val.split('\n').slice(0, 16).forEach(x => { const n = el('div'); window.MWAn(n, x); v.append(n); }); if (a.draws && (a.s === 'done' || a.s === 'cond')) v.append(el('div', '', '🖼️ ' + T('معروض داخل الحل', 'It is in the solution', 'Il est dans la solution', 'Está en la solución', 'Está na resolução')));
        if (!nm && !val && a.s === 'done' && !a.draws) v.append(el('div', '', e.proof ? T('تم البرهان', 'Proved', 'Démontré', 'Demostrado', 'Demonstrado') : T('تم الحل', 'Solved', 'Résolu', 'Resuelto', 'Resolvido'))); if (SAY[a.s]) v.append(el('small', '', SAY[a.s]())); q.append(l);
      }
      const k = each[i].of; if (k.calcfail && e.lost || k.drawfail || k.viewfail) { const b = el('button', '', again()); b.type = 'button'; b.onclick = z => { z.stopPropagation(); if (e.lost) solveOne(i, b); else if (k.drawfail) { KA.redraw(shown(e)) || KA.redraw(e); } else S.redo(1); }; q.append(b); }
      card.append(q);
    });
    card.addEventListener('click', () => { if (window.MWNew) MWNew.seen('svstate'); }, { once: true });
    const sub = [...out.querySelectorAll(':scope>.sv-sub')].pop(), at = sub || [...out.querySelectorAll(':scope>.paper,:scope>.sv-final,:scope>.sv-check,:scope>.ks-must')].pop(); if (at) at.after(card); else out.append(card);
  }
  const num = n => S.sl() === 'ar' && window.MWNt && MWNt.sol ? String((MWNt.sol({ steps: [], answer: String(n) }, 'ar') || {}).answer || n) : String(n);

  /* ---------- a problem without a solution: its place, its words, and a try of its own ---------- */
  function lostCard(e, i, box) { const c = box.querySelector('.sv-err,.hl.err'); if (!c || c._q) return; c._q = 1; c.textContent = window.MWLost(S.sl()); const b = el('button', 'rq-b', T('حلّ هذه المسألة وحدها', 'Solve this problem alone', 'Résoudre ce problème seul', 'Resolver solo este problema', 'Resolver só este problema')); b.type = 'button'; b.onclick = z => { z.stopPropagation(); solveOne(i, b); }; c.append(el('br'), b); }
  let busy = false;
  async function solveOne(i, b) {
    const r = S.last, old = items(r)[i]; if (busy || !old || !old.lost) return; busy = true; const t0 = b.textContent; b.disabled = true; b.textContent = T('جارٍ حلّ المسألة…', 'Solving…', 'Résolution…', 'Resolviendo…', 'A resolver…'); let why = '';
    const it = { photo: true, label: old.label, problem: old.problem, kind: 'photo', ...(old.fig ? { fig: true } : {}) };
    try { let img = null; if (old.fig && window.MWShot && MWShot.src) img = await fetch(MWShot.src).then(x => x.blob()).catch(() => null); await S.askItems([it], { img }, r.lang || S.sl()); if (window.MWMx) MWMx.fix(it); if (!it.steps || !it.steps.length && !it.cases) why = 'lost'; } catch (x) { why = x && x.code || 'lost'; }
    busy = false; if (S.last !== r) return; // the student has opened something else
    if (why) { b.disabled = false; b.textContent = t0; let n = b.nextElementSibling; if (!n || n.tagName !== 'P') b.after(n = el('p')); const w = S.T(); n.textContent = why === 'offline' || why === 'off' || why === 'cut' ? T('لا يوجد اتصال بالإنترنت الآن. بقية الحلول محفوظة.', 'No internet connection now. The other solutions are kept.', 'Pas de connexion. Les autres solutions sont conservées.', 'Sin conexión ahora. Las demás soluciones se conservan.', 'Sem ligação agora. As outras resoluções ficam guardadas.') : why === 'daily' ? T('انتهت مسائلك المجانية لليوم. تعود غدًا.', 'Your free problems for today are used up.', 'Tes problèmes gratuits du jour sont épuisés.', 'Ya usaste tus problemas gratis de hoy.', 'Os teus problemas gratuitos de hoje acabaram.') : why === 'rate_limited' ? w.photoBusy : window.MWLost(S.sl()); return; }
    delete it.lost; delete it.error; const u = { ...r, multi: r.multi.map((x, j) => j === i ? it : x) }; delete u._L; if (!r.multi) return; const y = S.mainOut.scrollTop; S.last = u; S.render(u); S.mainOut.scrollTop = y; S.saveHistLang(u);
  }

  let t = 0; const soon = ms => { clearTimeout(t); t = setTimeout(() => { try { draw(); } catch (x) { window.console && console.warn('requests', x); } }, ms || 60); };
  document.addEventListener('mw-draws', () => soon(120));
  const bar0 = S.actionBar; S.actionBar = function () { const r = bar0.apply(this, arguments); card = null; try { draw(); } catch (x) { window.console && console.warn('requests', x); } return r; };
  window.MWState = { get last() { return last; }, seen, draw, solveOne };
  if (S.last && S.mainOut && S.mainOut.querySelector('.sv-actions')) draw();
})();
