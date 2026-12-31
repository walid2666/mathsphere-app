// What was read from a photo and what is known about the result (Walid, 2026-12-31).
//  1. A sign that can be read in two ways: the student is asked about this one sign, never to take the whole photo again. When only one reading gives one of the printed choices, the arithmetic decides and says so.
//  2. The words under a solution that was worked out a second time by the server's own calculator.
(function () {
  'use strict';
  const S = window.Solver; if (!S) return;
  const T = (...a) => a[Math.max(0, ['ar', 'en', 'fr', 'es', 'pt'].indexOf(window.App && App.lang || 'ar'))] || a[1];
  const el = (t, c, x) => { const n = document.createElement(t); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const css = el('style'); css.textContent = `.sv-cf-row.has-db{flex-wrap:wrap}.sv-db{flex:1 0 100%;margin:4px 2px 2px;padding:10px 12px;border-radius:12px;border:1px solid #f2b544;background:rgba(242,181,68,.12);color:inherit;font-size:16px;line-height:1.7}
.sv-db b{display:block;font-weight:700}.sv-db .o{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:8px}.sv-db button{min-height:46px;padding:8px;border-radius:10px;border:1.5px solid #f2b544;background:transparent;color:inherit;font:inherit;font-size:18px;font-weight:600;unicode-bidi:plaintext}
.sv-db sup{font-size:.8em;line-height:0;vertical-align:.55em}.sv-db button.on{background:#f2b544;color:#1b1300}.sv-db.late{outline:3px solid #ff8a7a;outline-offset:2px}.sv-db.set{border-style:dashed}`; document.head.append(css);

  // a raised sign is drawn raised, as on the paper; a power without its base stands on an empty square
  const face = (b, v) => { const s = v[0] === '^' ? '▢' + v : v, R = /\^\(([^()]*)\)|\^([^\s()])/g; let i = 0, m; while ((m = R.exec(s))) { b.append(s.slice(i, m.index), el('sup', '', m[1] || m[2])); i = R.lastIndex; } b.append(s.slice(i)); return b; };
  const lat = t => String(t || '').replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/٫/g, '.').replace(/[−–]/g, '-').replace(/[\s\u200e\u200f\u2066-\u2069]/g, '').replace(/^[^=<>]*=/, '');
  const CH = /^\s*\(?([أابجدهو]ـ?|[A-Ha-h])\s?[).\-–]\s*(\S[^\n]*)$/gm;
  // the printed choice that this reading leads to, worked out on the phone; null when it cannot be worked out
  function lands(text, lang) {
    const C = [...String(text).matchAll(CH)].map(m => lat(m[2])), stem = String(text).replace(CH, '').trim(); if (C.length < 3 || !window.MWSolveText) return null;
    try { const r = MWSolveText(stem, lang); if (!r || r.error || r.kind === 'error' || !r.steps || !r.steps.length || !r.answer) return null; return C.includes(lat(r.answer)); } catch (e) { return null; }
  }
  function settle(text, d) { const l = S.sl(), a = lands(text, l), b = a === null ? null : lands(text.replace(d.at, () => d.b), l); return a === true && b === false ? 'a' : a === false && b === true ? 'b' : ''; }

  window.MWDoubt = {
    settle,
    row(row, x, m) {
      const D = m && Array.isArray(m.doubts) ? m.doubts : []; D.forEach(d => {
        if (x.value.split(d.at).length !== 2) return; // the piece must be found once, or a tap could change another sign
        const sum = d.why ? '' : settle(x.value, d), box = el('div', 'sv-db'); let now = d.at; if (sum === 'b') { x.value = x.value.replace(d.at, () => d.b); now = d.b; }
        const say = el('span'), o = el('div', 'o'), B = [d.at, d.b].map(v => { const b = face(el('button'), v); b.type = 'button'; b.onclick = () => pick(v); return b; });
        const show = () => B.forEach((b, i) => { const on = box._ok && [d.at, d.b][i] === now; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
        const pick = v => { if (x.value.split(now).length === 2) x.value = x.value.replace(now, () => v); now = v; box._ok = true; box.classList.remove('late'); show(); x.dispatchEvent(new Event('input')); if (window.MWNew) MWNew.seen('svdoubt'); };
        box._ok = !!(d.why || sum); box.classList.toggle('set', box._ok); box._live = () => x.isConnected && x.value.split(now).length === 2;
        const h = el('b', '', box._ok ? T('رمز كان يحتمل قراءتين', 'A sign that could be read in two ways', 'Un signe à deux lectures possibles', 'Un signo con dos lecturas posibles', 'Um sinal com duas leituras possíveis') : T('رمز غير واضح: أيّهما في الورقة؟', 'Unclear sign: which one is on the paper?', 'Signe peu clair : lequel est sur la feuille ?', 'Signo poco claro: ¿cuál está en la hoja?', 'Sinal pouco claro: qual está na folha?'));
        if (window.MWNew) h.append(' ', MWNew.badge('svdoubt'));
        if (box._ok) say.textContent = d.why ? T('السبب: ', 'Reason: ', 'Raison : ', 'Motivo: ', 'Motivo: ') + d.why : T('هذه القراءة وحدها تعطي أحد الاختيارات المطبوعة.', 'Only this reading gives one of the printed choices.', 'Seule cette lecture donne l’un des choix imprimés.', 'Solo esta lectura da una de las opciones impresas.', 'Só esta leitura dá uma das opções impressas.');
        o.append(...B); box.append(h, say, o); row.classList.add('has-db'); row.append(box); show();
      });
    },
    // an open question comes before the solution; a problem that is left out or typed anew asks nothing
    stop(list) {
      const w = [...list.querySelectorAll('.sv-cf-row')].filter(r => r.querySelector('.sv-cf-cb').checked).flatMap(r => [...r.querySelectorAll('.sv-db')]).filter(b => !b._ok && b._live()); if (!w.length) return false;
      w.forEach(b => b.classList.add('late')); w[0].scrollIntoView({ block: 'center', behavior: 'smooth' }); return true;
    }
  };
  window.MWCheck = k => k === 'again' ? ['ok', '✓ ' + T('رُوجعت النتائج بحساب مستقل ثانٍ', 'Results confirmed by a second, independent calculation', 'Résultats confirmés par un second calcul indépendant', 'Resultados confirmados con un segundo cálculo independiente', 'Resultados confirmados por um segundo cálculo independente')]
    : k === 'doubt' ? ['warn', '⚠ ' + T('لم تتطابق المراجعة الحسابية مع كل النتائج، فراجع الحل قبل اعتماده', 'The second calculation does not agree with every result: check the solution before you use it', 'Le second calcul ne confirme pas tous les résultats : vérifie la solution', 'El segundo cálculo no confirma todos los resultados: revisa la solución', 'O segundo cálculo não confirma todos os resultados: verifica a resolução')] : null;
  // a graph from the server: only plain calculator signs, and only when every marked point lies on the curve
  window.MWGraph = g => {
    if (!g || !Array.isArray(g.fns) || g.fns.length !== 1 || !/^[\w\s+\-*/^().,]{1,300}$/.test(g.fns[0].expr || '')) return null;
    const e = g.fns[0].expr.replace(/\blog\(/g, 'log10(').replace(/\bln\(/g, 'log('), P = (Array.isArray(g.points) ? g.points : []).filter(p => Array.isArray(p) && p.every(Number.isFinite)).slice(0, 12); return P.length ? { fns: [{ expr: e, label: 'y' }], points: P } : null;
  };
})();
