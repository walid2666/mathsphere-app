// «قيّم هذا الحل» (Walid 2026-12-29): ten numbers under every solution, one tap saves the rating, another tap changes it.
// The rating is kept on the problem's own entry in the history (entry.rate), so it is deleted with it.
// Walid 2026-12-29: ratings also reach him, without names. Sent: the number, the problem's text and a random number made for this one
// rating (so that changing it replaces it). Nothing from the profile, no device number. Without internet it waits in the history (entry.ru).
(function () {
  const S = window.Solver; if (!S) return;
  const LG = ['ar', 'en', 'fr', 'es', 'pt'], T = (...a) => a[Math.max(0, LG.indexOf(S.lang))] || a[1];
  const el = (t, c, x) => { const n = document.createElement(t); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const rateOf = at => { const h = at && S.hist().find(x => x.at === at); return h && h.rate || 0; };
  const URL = 'https://mathsphere-api.walid26-tab.workers.dev/v1/rate';
  const textOf = e => { const r = e.r || {}; return String(e.q || (r.multi ? r.multi.map(p => p.problem).filter(Boolean).join('\n') : r.problem) || '').slice(0, 500); };
  let timer = 0, busy = false;
  const later = ms => { clearTimeout(timer); timer = setTimeout(send, ms); };
  async function send() {
    if (busy || !window.App || !App.profile || navigator.onLine === false) return;
    busy = true; const key = S.hkey(), read = () => { try { return JSON.parse(localStorage.getItem(key)) || []; } catch (_) { return []; } };
    try {
      for (const e of read().filter(x => x.ru).slice(0, 20)) {
        const stop = new AbortController(), t = setTimeout(() => stop.abort(), 10000); let r;
        // text/plain: no extra permission request before it
        try { r = await fetch(URL, { method: 'POST', headers: { 'content-type': 'text/plain' }, body: JSON.stringify({ id: e.ru, n: e.rate, q: textOf(e) }), signal: stop.signal, credentials: 'omit', referrerPolicy: 'no-referrer' }); } finally { clearTimeout(t); }
        if (!r.ok && r.status !== 400) break; // busy or closed: next time
        const h = read(), x = h.find(y => y.at === e.at); // it may have been changed or deleted meanwhile
        if (x && x.rate === e.rate && x.ru === e.ru) { x.rid = x.ru; delete x.ru; localStorage.setItem(key, JSON.stringify(h)); }
      }
    } catch (_) {} finally { busy = false; }
  }
  const rid = () => [...crypto.getRandomValues(new Uint8Array(12))].map(b => b.toString(16).padStart(2, '0')).join('');
  window.addEventListener('online', () => later(3000));
  const open0 = S.open; S.open = function () { later(4000); return open0.apply(this, arguments); };

  function save(at, n) {
    const h = S.hist(), e = at && h.find(x => x.at === at); if (!e) return false;
    if (e.rate !== n) e.ru = e.ru || e.rid || rid();
    e.rate = n; try { localStorage.setItem(S.hkey(), JSON.stringify(h)); return true; } catch (_) { return false; }
  }

  // changing the writing style or the language solves a typed problem again as a new object: it is still the same history entry
  const redo0 = S.redo;
  S.redo = function () { this._rateAt = this.last && this.last._at; try { return redo0.apply(this, arguments); } finally { this._rateAt = 0; } };

  const bar0 = S.actionBar;
  S.actionBar = function () {
    bar0.apply(this, arguments);
    const sol = this.last; if (!sol) return;
    if (!sol._at && this._rateAt) sol._at = this._rateAt;
    const box = el('div', 'sv-rate'), head = el('div', 'sv-rate-h'), row = el('div', 'sv-rate-n'), msg = el('p', 'sv-rate-m');
    box.dir = this.lang === 'ar' ? 'rtl' : 'ltr'; msg.setAttribute('aria-live', 'polite');
    const name = T('قيّم هذا الحل من 1 إلى 10', 'Rate this solution from 1 to 10', 'Note cette solution de 1 à 10', 'Puntúa esta solución del 1 al 10', 'Avalia esta resolução de 1 a 10');
    head.append(el('b', '', name)); if (window.MWNew) head.append(MWNew.badge('solrate'));
    row.setAttribute('role', 'group'); row.setAttribute('aria-label', name);
    const paint = (n, now) => {
      [...row.children].forEach((b, i) => { b.classList.toggle('on', i + 1 === n); b.setAttribute('aria-pressed', String(i + 1 === n)); });
      msg.textContent = !n ? T('1 = ضعيف، 10 = ممتاز', '1 = poor, 10 = excellent', '1 = faible, 10 = excellent', '1 = malo, 10 = excelente', '1 = fraco, 10 = excelente')
        : (now ? T('شكرًا لك! ', 'Thank you! ', 'Merci ! ', '¡Gracias! ', 'Obrigado! ') : '') + T('تقييمك: ', 'Your rating: ', 'Ta note : ', 'Tu puntuación: ', 'A tua avaliação: ') + T(n + ' من 10', n + ' out of 10', n + ' sur 10', n + ' de 10', n + ' em 10');
    };
    for (let n = 1; n <= 10; n++) {
      const b = el('button', '', String(n)); b.type = 'button';
      b.onclick = e => {
        e.stopPropagation();
        if (!save(sol._at, n)) { msg.textContent = T('تعذّر حفظ التقييم على هذا الهاتف.', 'The rating could not be saved on this phone.', 'La note n’a pas pu être enregistrée sur ce téléphone.', 'No se pudo guardar la puntuación en este teléfono.', 'Não foi possível guardar a avaliação neste telemóvel.'); return; }
        if (window.MWNew) { MWNew.seen('solrate'); const g = head.querySelector('.mw-new'); if (g) g.remove(); }
        window.Sound && Sound.op && Sound.op(); paint(n, true); later(3000); // a quick change of mind is sent once
      };
      row.appendChild(b);
    }
    const note = el('p', 'sv-rate-p', T('يصلنا الرقم ونص المسألة فقط، بلا اسم.', 'We receive only the number and the problem’s text, no name.', 'Nous recevons seulement la note et le texte du problème, sans nom.', 'Solo recibimos el número y el texto del problema, sin nombre.', 'Recebemos apenas o número e o texto do problema, sem nome.'));
    box.append(head, row, msg, note); paint(rateOf(sol._at));
    this.mainOut.insertBefore(box, this.mainOut.querySelector('.sv-actions.bottom'));
  };

  // the history list shows the rating beside each problem
  const list0 = S.showHistory;
  S.showHistory = function () {
    list0.apply(this, arguments); const h = this.hist();
    this.out.querySelectorAll('.sv-hrow').forEach((r, i) => { const m = h[i] && h[i].rate && r.querySelector('.sv-hmeta small'); if (m) m.append(' · ', el('span', 'sv-rate-s', T('التقييم: ', 'Rating: ', 'Note : ', 'Puntuación: ', 'Avaliação: ') + T(h[i].rate + ' من 10', h[i].rate + '/10', h[i].rate + '/10', h[i].rate + '/10', h[i].rate + '/10'))); });
  };
})();
