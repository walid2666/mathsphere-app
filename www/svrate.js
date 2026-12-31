// «قيّم هذا الحل» (Walid 2026-12-29): ten numbers under every solution, one tap saves the rating, another tap changes it.
// The rating is kept on the problem's own entry in the history (entry.rate), so it is deleted with it.
// Walid 2026-12-29: ratings also reach him, without names. Sent: the number, the problem's text and a random number made for this one
// rating (so that changing it replaces it), the solution as it was on the screen (Walid 2026-12-30: every rating, so that a fault can be seen; entry.rs until it is sent), and (Walid 2026-12-30) what the student writes about the faults of the solution (entry.rc)
// and a first name, only if typed there (entry.rw; never taken from the profile, never filled in by itself). No phone number. Nothing from the profile, no device number. Without internet it waits in the history (entry.ru).
(function () {
  const S = window.Solver; if (!S) return;
  const LG = ['ar', 'en', 'fr', 'es', 'pt'], T = (...a) => a[Math.max(0, LG.indexOf(S.lang))] || a[1];
  const el = (t, c, x) => { const n = document.createElement(t); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const entry = at => at && S.hist().find(x => x.at === at) || {}, MAX = 300;
  // the family's, teacher's and school's names from the profile are cut out of the note
  const clean = t => {
    const p = window.App && App.profile || {}, W = '\\p{L}\\p{M}\\p{N}';
    [p.father, p.mother, p.teacher, p.schoolName, p.school && p.school.name].forEach(v => String(typeof v === 'string' ? v : '').trim().split(/\s+/).concat(v).forEach(w => { if (typeof w === 'string' && w.trim().length > 2) t = t.replace(new RegExp('(?<![' + W + '])' + w.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(?![' + W + '])', 'giu'), '…'); }));
    return t;
  };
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
        try { r = await fetch(URL, { method: 'POST', headers: { 'content-type': 'text/plain' }, body: JSON.stringify({ id: e.ru, n: e.rate, q: textOf(e), ...(e.rs ? { s: e.rs } : {}), ...(e.rc != null ? { c: clean(e.rc) } : {}), ...(e.rw != null ? { w: e.rw } : {}) }), signal: stop.signal, credentials: 'omit', referrerPolicy: 'no-referrer' }); } finally { clearTimeout(t); }
        if (!r.ok && r.status !== 400) break; // busy or closed: next time
        const h = read(), x = h.find(y => y.at === e.at); // it may have been changed or deleted meanwhile
        if (x && x.rate === e.rate && x.rc === e.rc && x.rw === e.rw && x.ru === e.ru) { x.rid = x.ru; delete x.ru; delete x.rs; localStorage.setItem(key, JSON.stringify(h)); }
      }
    } catch (_) {} finally { busy = false; }
  }
  const rid = () => [...crypto.getRandomValues(new Uint8Array(12))].map(b => b.toString(16).padStart(2, '0')).join('');
  window.addEventListener('online', () => later(3000));
  const open0 = S.open; S.open = function () { later(4000); return open0.apply(this, arguments); };

  // the solution on the screen, as «copy as text» gives it
  const shown = at => { try { return S.last && S.last._at === at && clean(String(S.solText() || '')).trim().slice(0, 6000) || ''; } catch (_) { return ''; } };
  function save(at, n, c, w) {
    const h = S.hist(), e = at && h.find(x => x.at === at); if (!e) return false;
    if (e.rate !== n || c != null && c !== (e.rc || '') || w != null && w !== (e.rw || '')) { e.ru = e.ru || e.rid || rid(); const s = shown(at); if (s) e.rs = s; }
    e.rate = n; if (c != null && (c || e.rc)) e.rc = c; if (w != null && (w || e.rw)) e.rw = w;
    const put = () => { try { localStorage.setItem(S.hkey(), JSON.stringify(h)); return true; } catch (_) { return false; } };
    if (put()) return true; delete e.rs; return put(); // a full phone: the rating without the solution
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
    // what was wrong with the solution, in the student's own words: optional, the numbers work without it
    const was = entry(sol._at), form = el('div', 'sv-rate-w'), lab = el('label', 'sv-rate-l'), ta = el('textarea'), bot = el('div', 'sv-rate-b'), left = el('small'), go = el('button', 'sv-rate-go'), said = el('p', 'sv-rate-m');
    const id = 'sv-rate-t'; lab.htmlFor = id; ta.id = id; ta.rows = 3; ta.maxLength = MAX; ta.dir = 'auto'; go.type = 'button'; said.setAttribute('aria-live', 'polite');
    lab.append(el('b', '', T('ما العيوب التي رأيتها في الحل؟ (اختياري)', 'What was wrong with the solution? (optional)', 'Quels défauts as-tu vus dans la solution ? (facultatif)', '¿Qué fallos viste en la solución? (opcional)', 'Que falhas viste na resolução? (opcional)'))); if (window.MWNew) lab.append(MWNew.badge('solnote'));
    ta.placeholder = T('مثال: الخطوة الثانية غير واضحة', 'Example: the second step is not clear', 'Exemple : la deuxième étape n’est pas claire', 'Ejemplo: el segundo paso no está claro', 'Exemplo: o segundo passo não está claro');
    const who = el('input', 'sv-rate-who'); who.type = 'text'; who.maxLength = 24; who.dir = 'auto'; who.autocomplete = 'off'; who.placeholder = T('اسمك الأول (اختياري)', 'Your first name (optional)', 'Ton prénom (facultatif)', 'Tu nombre de pila (opcional)', 'O teu primeiro nome (opcional)'); who.setAttribute('aria-label', who.placeholder);
    const draft = this._rateDraft && this._rateDraft.at === sol._at ? this._rateDraft : { t: was.rc || '', w: was.rw || '' }; ta.value = draft.t; who.value = draft.w;
    const state = () => { left.textContent = ta.value.length + ' / ' + MAX; const e = entry(sol._at), same = ta.value.trim() === (e.rc || '') && who.value.trim() === (e.rw || ''); go.disabled = same; go.textContent = same && (e.rc || e.rw) ? T('تم الإرسال ✓', 'Sent ✓', 'Envoyé ✓', 'Enviado ✓', 'Enviado ✓') : T('إرسال', 'Send', 'Envoyer', 'Enviar', 'Enviar'); };
    left.dir = 'ltr'; ta.oninput = who.oninput = () => { this._rateDraft = { at: sol._at, t: ta.value, w: who.value }; said.textContent = ''; state(); };
    // under 13 (or age unknown): no name box, and a written note goes only after the parents' step (Google Play Families)
    const kid = !(+(window.App && App.profile && App.profile.age) >= 13), send = () => {
      const n = entry(sol._at).rate; if (!n) { said.textContent = T('اختر رقمًا من 1 إلى 10 أولًا، ثم أرسل ملاحظتك.', 'Choose a number from 1 to 10 first, then send your note.', 'Choisis d’abord une note de 1 à 10, puis envoie ta remarque.', 'Elige primero un número del 1 al 10 y luego envía tu nota.', 'Escolhe primeiro um número de 1 a 10 e depois envia a tua nota.'); return; }
      const t = ta.value.trim(), w = who.value.trim(); if (!save(sol._at, n, t, w)) { said.textContent = T('تعذّر الحفظ على هذا الهاتف.', 'It could not be saved on this phone.', 'Impossible d’enregistrer sur ce téléphone.', 'No se pudo guardar en este teléfono.', 'Não foi possível guardar neste telemóvel.'); return; }
      this._rateDraft = null; ta.value = t; who.value = w; ta.blur(); who.blur(); state(); later(1500);
      if (window.MWNew) { MWNew.seen('solnote'); const g = lab.querySelector('.mw-new'); if (g) g.remove(); }
      said.textContent = t || w ? T('شكرًا لك! ملاحظتك تساعدنا على تحسين الحل.', 'Thank you! Your note helps us improve the solution.', 'Merci ! Ta remarque nous aide à améliorer la solution.', '¡Gracias! Tu nota nos ayuda a mejorar la solución.', 'Obrigado! A tua nota ajuda-nos a melhorar a resolução.') : T('حُذفت ملاحظتك.', 'Your note was removed.', 'Ta remarque a été supprimée.', 'Tu nota se ha borrado.', 'A tua nota foi apagada.');
    };
    go.onclick = () => kid && ta.value.trim() && window.App && App.openGate ? App.openGate(send) : send();
    bot.append(left, go); form.append(lab, ta, who, bot, said); if (kid) who.remove(); box.onclick = e => e.stopPropagation(); state();
    const note = el('p', 'sv-rate-p', kid ? T('يصلنا فقط الرقم ونص المسألة وحلّها، وملاحظتك إن كتبتها ووافق وليّ أمرك. لا تكتب اسمك ولا رقم هاتفك.', 'We receive only the number, the problem’s text and its solution, plus your note if you write one and a parent agrees. Do not write your name or phone number.', 'Nous recevons seulement la note, le texte du problème et sa solution, ainsi que ta remarque si tu en écris une et qu’un parent est d’accord. N’écris ni ton nom ni ton numéro de téléphone.', 'Solo recibimos el número, el texto del problema y su solución, además de tu nota si escribes una y tus padres están de acuerdo. No escribas tu nombre ni tu teléfono.', 'Recebemos apenas o número, o texto do problema e a resolução, e a tua nota se escreveres uma e os teus pais concordarem. Não escrevas o teu nome nem o teu telefone.') : T('يصلنا فقط الرقم ونص المسألة وحلّها، وملاحظتك واسمك الأول إن كتبتهما. لا تكتب رقم هاتفك.', 'We receive only the number, the problem’s text and its solution, plus your note and first name if you write them. Do not write your phone number.', 'Nous recevons seulement la note, le texte du problème et sa solution, ainsi que ta remarque et ton prénom si tu les écris. N’écris pas ton numéro de téléphone.', 'Solo recibimos el número, el texto del problema y su solución, además de tu nota y tu nombre de pila si los escribes. No escribas tu teléfono.', 'Recebemos apenas o número, o texto do problema e a resolução, e a tua nota e o primeiro nome se os escreveres. Não escrevas o teu telefone.'));
    box.append(head, row, msg, form, note); paint(was.rate || 0);
    this.mainOut.insertBefore(box, this.mainOut.querySelector('.sv-actions.bottom'));
  };

  // the history list shows the rating beside each problem
  const list0 = S.showHistory;
  S.showHistory = function () {
    list0.apply(this, arguments); const h = this.hist();
    this.out.querySelectorAll('.sv-hrow').forEach((r, i) => { const m = h[i] && h[i].rate && r.querySelector('.sv-hmeta small'); if (m) m.append(' · ', el('span', 'sv-rate-s', T('التقييم: ', 'Rating: ', 'Note : ', 'Puntuación: ', 'Avaliação: ') + T(h[i].rate + ' من 10', h[i].rate + '/10', h[i].rate + '/10', h[i].rate + '/10', h[i].rate + '/10'))); });
  };
})();
