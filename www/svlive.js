// Photo reading and solving that survive leaving the app, and steps that show while they are written (Walid, 2026-12-30).
// Every photo and solve has a number of its own. The server goes on when the phone is gone; the app comes back with the number for the same answer, which is counted once.
(function () {
  if (!window.Solver || !window.fetch || !window.ReadableStream || !window.AbortController) return;
  const S = window.Solver, KEY = 'mwk.jobs', wait = t => new Promise(r => setTimeout(r, t));
  const li = () => Math.max(0, ['ar', 'en', 'fr', 'es', 'pt'].indexOf(window.App && App.lang || 'ar'));
  const L = a => a[li()];
  const TX = {
    back: ['جاري استكمال الحلّ…', 'Picking the solution up again…', 'Reprise de la solution…', 'Retomando la solución…', 'A retomar a resolução…'],
    cut: ['انقطع الاتصال قبل أن يصلك الحلّ. اضغط «إعادة المحاولة» لتستكمله، ولن تُحتسب عليك هذه المسألة مرتين.', 'The connection was cut before the solution reached you. Tap “Try again” to pick it up; this problem is not counted twice.', 'La connexion a été coupée avant l’arrivée de la solution. Touche « Réessayer » pour la reprendre ; ce problème n’est pas compté deux fois.', 'La conexión se cortó antes de que llegara la solución. Toca «Reintentar» para retomarla; este problema no se cuenta dos veces.', 'A ligação caiu antes de a resolução chegar. Toca em «Tentar de novo» para a retomar; este problema não conta duas vezes.'],
    no: ['المسألة', 'Problem', 'Problème', 'Problema', 'Problema'],
    due: ['الرسم المطلوب يظهر هنا بعد اكتمال الحلّ.', 'The drawing that is asked for appears here when the solution is complete.', 'Le dessin demandé apparaît ici quand la solution est terminée.', 'El dibujo pedido aparece aquí cuando la solución esté completa.', 'O desenho pedido aparece aqui quando a resolução estiver completa.'],
    again: ['إعادة المحاولة', 'Try again', 'Réessayer', 'Reintentar', 'Tentar de novo']
  };
  const id = () => { const b = crypto.getRandomValues(new Uint8Array(15)); return Array.from(b, x => ('0' + x.toString(16)).slice(-2)).join(''); };
  const got = { get() { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) { return []; } }, set(v) { try { localStorage.setItem(KEY, JSON.stringify(v.slice(-10))); } catch (e) {} } };
  let last = null; // the one that has not arrived yet: { sig, id, at }

  // one connection. Ends with the last line; fails when the line goes quiet (the server says something every 4 seconds)
  async function listen(url, opt, body, on) {
    const c = new AbortController(); let t; const alive = () => { clearTimeout(t); t = setTimeout(() => c.abort(), 15000); };
    alive(); if (body.length > 1e5) { clearTimeout(t); t = setTimeout(() => c.abort(), 90000); } // a photo needs time to go up
    try {
      const r = await fetch(url, Object.assign({}, opt, { body, signal: c.signal }));
      if (!/ndjson/.test(r.headers.get('content-type') || '')) { const o = await r.json().catch(() => ({})); return { status: r.status, o, none: !!o.none }; }
      const rd = r.body.getReader(), d = new TextDecoder(); let buf = '', end = null;
      for (;;) {
        alive(); const x = await rd.read(); if (x.done) break;
        buf += d.decode(x.value, { stream: true }); const p = buf.split('\n'); buf = p.pop();
        for (const s of p) { if (!s) continue; const o = JSON.parse(s); if (o.end || o.error) end = o; else on(o); }
        if (end) break;
      }
      if (!end) throw new Error('cut');
      return end.end ? { status: 200, o: end.end } : { status: end.status || 500, o: { error: end.error } };
    } finally { clearTimeout(t); c.abort(); }
  }
  const seen = () => document.hidden ? new Promise(r => { const f = () => { if (!document.hidden) { document.removeEventListener('visibilitychange', f); r(); } }; document.addEventListener('visibilitychange', f); }) : Promise.resolve();
  const res = x => ({ ok: x.status >= 200 && x.status < 300, status: x.status, json: async () => x.o });

  window.MWLive = {
    // a drawing is counted only when the phone could show it: the server gives a try back that was never marked as arrived
    took(id) { if (id) got.set(got.get().concat(id)); },
    // stands in for fetch in the one place where the app calls the server
    async fetch(url, opt) {
      const q = JSON.parse(opt.body); if (window.MWMode && MWMode.student()) q.view = MWMode.view(); if (window.MWPriv) q.data = MWPriv.data(q.data); /* names, phone numbers and links of the profile stay on the phone (svpriv.js) */ if (!/^(read|solve|talk|draw)$/.test(q.task)) return fetch(url, Object.assign({}, opt, { body: JSON.stringify(q) }));
      const sig = opt.body.length + '|' + JSON.stringify(q.data) + '|' + (q.images && q.images[0] ? q.images[0].data.slice(-400) : ''), same = last && last.sig === sig && Date.now() - last.at < 55 * 6e4;
      const me = last = same ? last : { sig, id: id(), at: Date.now() }, full = () => JSON.stringify(Object.assign({}, q, { job: me.id, got: got.get(), off: window.MWDay ? MWDay.off() : 0 })), look = JSON.stringify({ v: q.v, job: me.id, look: 1 });
      const board = q.task === 'solve' ? live((q.data && q.data.items) || []) : null; let ask = !same, bad = 0;
      for (;;) {
        try {
          let any = false; const on = o => { if (!any) { any = true; board && board.clear(); } bad = 0; board && board.add(o); };
          let x = await listen(url, opt, ask ? full() : look, on); if (x.none) x = await listen(url, opt, full(), on);
          if (last === me) last = null; if (x.status === 200) { if (q.task === 'draw') x.o._job = me.id; else got.set(got.get().concat(me.id)); } return res(x);
        } catch (e) {
          if (navigator.onLine === false && ask && !bad && !(board && board.any)) { last = null; throw e; } // there was no internet to begin with
          ask = false; if (++bad > 5) throw { code: 'cut' };
          board ? board.say(L(TX.back)) : 0; const away = document.hidden; await seen(); await wait(away ? 300 : 700 * bad);
        }
      }
    },
    // the message with its button
    card(again) {
      const c = document.createElement('div'); c.className = 'sv-card sv-err sv-cut'; const p = document.createElement('p'); p.textContent = L(TX.cut);
      const b = document.createElement('button'); b.type = 'button'; b.className = 'pbtn-exp main'; b.textContent = L(TX.again); b.onclick = again; c.append(p, b); return c;
    }
  };

  // the steps that have arrived, under the waiting card, drawn by the solver's own drawing
  function live(items) {
    const out = S.out, card = out.querySelector('.sv-wait'); if (!card) return null;
    const box = document.createElement('div'); box.className = 'sv-live'; box.setAttribute('aria-hidden', 'true'); out.insertBefore(box, card);
    let P = {}, t = 0, n = 0; const words = card.lastChild;
    const draw = () => {
      t = 0; if (!card.isConnected || S.out !== out) return; const ids = Object.keys(P).filter(k => P[k].length);
      box.textContent = '';
      ids.forEach(k => {
        const w = document.createElement('div'), h = S.hand, keep = S.last; if (ids.length > 1) w.className = 'sv-live-one'; S.out = w; S.hand = false;
        try { S._pv = 1; S._render({ photo: true, problem: String((items[k] || {}).problem || ''), steps: P[k].map(s => s.title ? { t: '', m: s.title } : s), answer: '' }); } catch (e) {} finally { S._pv = 0; S.out = out; S.hand = h; S.last = keep; }
        w.querySelectorAll('.sv-photo-q, .sv-answer, .sv-note, .sv-check').forEach(e => e.remove()); box.append(w);
        if (ids.length > 1) { const b = document.createElement('p'); b.className = 'sv-live-n'; b.textContent = L(TX.no) + ' ' + (+k + 1); w.prepend(b); }
        const A = window.MWKidAsk; if (A && A.due({ problem: (items[k] || {}).problem })) { const d = document.createElement('p'); d.className = 'sv-live-due'; d.textContent = '🖼️ ' + L(TX.due); w.append(d); }
      });
      const nw = box.querySelectorAll('.sv-card'); for (let i = n; i < nw.length; i++) nw[i].classList.add('sv-new'); n = nw.length;
      this_.any = n > 0;
    };
    const this_ = {
      any: false,
      add(o) { if (o.ids) { o.ids.forEach(k => { P[k] = []; }); n = 0; } else (P[o.id] = P[o.id] || []).push(o.title ? { title: o.title } : { t: o.t || '', m: o.m || '' }); if (!t) t = setTimeout(draw, 120); },
      clear() { P = {}; n = 0; }, say(s) { if (words) words.textContent = s; }
    };
    return this_;
  }
})();
