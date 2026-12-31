// Varied lesson exercises (practice items with a kind k): choose the answer, find the mistake, prove, solve with steps; figures come from figs.js.
// MWPrx(adv, item, number, pick) returns one exercise card; pick(text) gives the text in the language of the lesson.
(function () {
  var AR = /[\u0621-\u064A]/, KIND = {
    mcq: ['✔️', 'اختر الإجابة', 'Choose', 'Choisis', 'Elige', 'Escolhe'],
    fix: ['🔎', 'اكتشف الخطأ', 'Find the mistake', 'Trouve l’erreur', 'Encuentra el error', 'Encontra o erro'],
    prove: ['📐', 'برهن أو علّل', 'Prove or explain', 'Démontre ou explique', 'Demuestra o explica', 'Demonstra ou explica'],
    solve: ['✍️', 'مسألة بالخطوات', 'Solve step by step', 'Résous par étapes', 'Resuelve por pasos', 'Resolve por passos']
  };
  function el(t, c, s) { var e = document.createElement(t); if (c) e.className = c; if (s != null) e.textContent = s; return e; }
  function txt(t, c, s) { var e = el(t, c, s); e.dir = AR.test(s) ? 'rtl' : 'ltr'; return e; }
  // same order as the exam screen: isolate the maths first, then draw fractions and roots
  function maths(adv, box) {
    try {
      adv.bidiPass(box, true);
      box.querySelectorAll('.prx-m').forEach(function (l) { window.MWArn && MWArn(l, 1); window.MWEx && MWEx(l); });
    } catch (e) {}
  }
  window.MWPrx = function (adv, h, n, pick) {
    var K = KIND[h.k] || KIND.solve, box = el('div', 'prx prx-' + h.k), top = el('div', 'prx-h'), opened = false;
    top.append(el('b', 'prx-n', n), el('span', 'prx-k', K[0] + ' ' + adv.T.apply(adv, K.slice(1))));
    if (window.MWNew) top.append(MWNew.badge('prx'));
    box.append(top, txt('div', 'prx-q prx-m', pick(h.t)));
    if (h.fig && window.MWFig) box.append(MWFig(h.fig, '', pick));
    var seen = function () { if (window.MWNew) MWNew.seen('prx'); };
    if (h.ch) {
      var wrap = el('div', 'egx-ch'), abc = AR.test(pick({ ar: 'أ', en: 'A' })) ? ['أ', 'ب', 'ج', 'د'] : ['A', 'B', 'C', 'D'];
      if (h.ch.some(function (c) { var t = String(pick(c)).replace(/[\u2066-\u2069]/g, ''); return t.length > (/[\u0621-\u064A]{3}|[A-Za-z]{3}/.test(t) ? 26 : 13); })) wrap.style.gridTemplateColumns = 'minmax(0,1fr)'; // long choices: one under another
      h.ch.forEach(function (c, i) {
        var bt = el('button', 'egx-opt'); bt.type = 'button';
        bt.append(el('i', '', abc[i]), txt('span', 'egx-ot prx-m', pick(c)));
        bt.onclick = function () {
          if (opened) return; opened = true; seen();
          var ok = i === h.ok; [].forEach.call(wrap.children, function (x, j) { x.disabled = true; if (j === h.ok) x.classList.add('right'); });
          if (!ok) bt.classList.add('wrong');
          var w = txt('div', 'egx-why prx-m', pick(h.why)), r = el('b', 'prx-r ' + (ok ? 'ok' : 'no'), ok ? '✓ ' + adv.T('إجابة صحيحة', 'Correct', 'Exact', 'Correcto', 'Certo') : '✗ ' + adv.T('إجابة غير صحيحة', 'Not correct', 'Incorrect', 'Incorrecto', 'Errado'));
          var out = el('div'); out.append(r, w); box.append(out); maths(adv, out);
        };
        wrap.append(bt);
      });
      box.append(wrap);
    } else {
      var go = el('button', 'chip sm prx-go', adv.T('حاول أولًا، ثم اعرض الحل', 'Try first, then show the solution', 'Essaie, puis affiche la solution', 'Inténtalo y mira la solución', 'Tenta e depois vê a resolução')); go.type = 'button';
      go.onclick = function () {
        seen(); go.remove();
        var s = el('div', 'prx-s');
        h.steps.forEach(function (x) { var d = el('div', 'prx-st'); d.append(txt('div', 'prx-m', pick(x.t)), txt('div', 'egx-math prx-m', pick(x.m))); s.append(d); });
        s.append(txt('div', 'prx-a prx-m', '∴ ' + pick(h.a)));
        box.append(s); maths(adv, s);
      };
      box.append(go);
    }
    maths(adv, box);
    return box;
  };
})();
