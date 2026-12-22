/* «الإبلاغ عن خطأ»: a report about one lesson, question or solution, sent from the phone's own mail app.
   - Does nothing at all until support.js holds an address: no button, no Help entry.
   - Children: under 13 the parents' step comes first. No name, age, school or photo is in the message, there is no box to type in,
     and the whole message is shown before the mail app opens (where the parent can still change it or cancel).
   - Light: like guide.js, buttons are placed after a tap or a screen change, no polling. */
(function () {
  const App = window.App, TO = (window.MWSupport || {}).mail; if (!App || !TO) return;
  const T = (...a) => { const i = Math.max(0, ['ar', 'en', 'fr', 'es', 'pt'].indexOf(App.lang)); return i === 1 && window.EnVar ? EnVar.fix(a[1]) : a[i]; };
  const el = (t, c, x) => { const n = document.createElement(t); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (c, x, f) => { const b = el('button', c, x); b.type = 'button'; b.onclick = e => { e.stopPropagation(); f(e); }; return b; };
  const NAME = () => T('الإبلاغ عن خطأ', 'Report an error', 'Signaler une erreur', 'Informar de un error', 'Comunicar um erro');
  const WHY = [
    ['answer', 'الإجابة خاطئة', 'The answer is wrong', 'La réponse est fausse', 'La respuesta es incorrecta', 'A resposta está errada'],
    ['text', 'الشرح أو السؤال غير صحيح أو غير واضح', 'The text is wrong or unclear', 'Le texte est faux ou peu clair', 'El texto es incorrecto o confuso', 'O texto está errado ou confuso'],
    ['picture', 'الرسم لا يطابق الكلام', 'The picture does not match', 'L’image ne correspond pas', 'El dibujo no corresponde', 'O desenho não corresponde'],
    ['display', 'الصفحة لا تظهر أو لا تعمل بشكل سليم', 'The page does not show or work properly', 'La page s’affiche ou fonctionne mal', 'La página no se ve o no funciona bien', 'A página não aparece ou não funciona bem']
  ];
  const clean = s => String(s || '').replace(/[\u200e\u200f\u202a-\u202e\u2066-\u2069]/g, '').replace(/\s+/g, ' ').trim().slice(0, 400);
  const q = s => document.querySelector(s);
  const lessonRef = () => { const A = window.Adv || {}, c = A._lsCur, L = c && c.L; return [L && (L.id || L.no), clean(A._lsTitle), clean(A._lsSub)].filter(Boolean).join(' | '); };
  const body = (why, where, what) => {
    let web = '', apk = ''; try { web = AndroidApp.webVersion(); apk = AndroidApp.version(); } catch (e) {}
    const ch = (/Chrome\/(\d+)/.exec(navigator.userAgent) || [])[1] || '', an = (/Android [\d.]+/.exec(navigator.userAgent) || [])[0] || '';
    return [why[0] + ': ' + T(...why.slice(1)), where, what, 'MathSphere ' + apk + ' / ' + web + ' / ' + an + ' / ' + ch + ' / ' + App.lang].filter(Boolean).join('\n\n');
  };
  let ov = null; const close = () => { if (ov) ov.remove(); ov = null; };
  function open(where, what) {
    close(); if (window.MWNew) MWNew.seen('report');
    ov = el('div', 'sv-sheet rp-sheet'); ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); ov.dir = App.lang === 'ar' ? 'rtl' : 'ltr'; ov.onclick = e => { if (e.target === ov) close(); };
    const box = el('div', 'sv-sheet-box'), head = el('div', 'sv-sheet-head'), x = btn('sv-x', '✕', close); x.setAttribute('aria-label', T('إغلاق', 'Close', 'Fermer', 'Cerrar', 'Fechar')); head.append(el('b', '', '⚑ ' + NAME()), x);
    const list = el('div', 'rp-why'), msg = el('pre', 'rp-msg'); msg.dir = 'auto'; let why = null;
    const go = btn('rp-go', T('أرسل من تطبيق البريد', 'Send from the mail app', 'Envoyer avec l’application mail', 'Enviar con la aplicación de correo', 'Enviar pela aplicação de e-mail'), () => {
      const send = () => {
        const u = 'mailto:' + TO + '?subject=' + encodeURIComponent('MathSphere: ' + why[0] + (where ? ' - ' + where.split(' | ')[0] : '')) + '&body=' + encodeURIComponent(body(why, where, what));
        close(); location.href = u;
        // no answer comes back from the mail app: if we are still in front, there is none on this phone
        setTimeout(() => { if (!document.hidden && document.hasFocus()) App.toast(T('لم نجد تطبيق بريد على هذا الهاتف. راسلنا على: ', 'No mail app was found on this phone. Write to us at: ', 'Aucune application mail trouvée. Écrivez-nous à : ', 'No hay aplicación de correo. Escríbanos a: ', 'Não há aplicação de e-mail. Escreva-nos para: ') + TO); }, 2500);
      };
      const age = +(App.profile && App.profile.age) || 0; if (age >= 13) send(); else { close(); App.openGate(send); }
    }); go.disabled = true;
    WHY.forEach(w => { const b = btn('rp-w', T(...w.slice(1)), () => { why = w; list.querySelectorAll('.on').forEach(n => { n.classList.remove('on'); n.setAttribute('aria-pressed', 'false'); }); b.classList.add('on'); b.setAttribute('aria-pressed', 'true'); msg.textContent = body(w, where, what); msg.hidden = false; go.disabled = false; }); b.setAttribute('aria-pressed', 'false'); list.appendChild(b); });
    msg.hidden = true;
    box.append(head, el('p', 'rp-p', T('ما الخطأ الذي وجدته؟', 'What is wrong?', 'Quel est le problème ?', '¿Qué error hay?', 'Qual é o erro?')), list, msg, go,
      el('p', 'rp-n', T('هذا كل ما يُرسَل. لا نرسل اسمك ولا أي بيانات من ملفك الشخصي، لكن بريدك يظهر لنا لأنك ترسل منه.', 'This is all that is sent. Your name and profile are not included, but we see the email address you send from.', 'C’est tout ce qui est envoyé. Ni ton nom ni ton profil, mais nous voyons l’adresse d’envoi.', 'Esto es todo lo que se envía. No se incluye tu nombre ni tu perfil, pero vemos el correo desde el que escribes.', 'É tudo o que é enviado. O teu nome e o perfil não são incluídos, mas vemos o e-mail de envio.')));
    ov.appendChild(box); document.body.appendChild(ov);
  }
  const flag = (n, where, what) => { if (n.querySelector('.rp-f')) return; const b = btn('rp-f', '⚑', () => open(where(), what())); b.title = NAME(); b.setAttribute('aria-label', NAME()); n.appendChild(b); };
  const textOf = n => { const c = n.cloneNode(true); c.querySelectorAll('button, svg, em.mw-new, .ls-q-hide:not(:only-child)').forEach(e => e.remove()); return clean(c.textContent); };
  function marks() {
    if (!App.profile) return;
    const tools = q('#screen-adv .ls-tools');
    if (tools && !tools.querySelector('.rp-t')) { const b = btn('ls-tool rp-t', '', () => open(lessonRef(), '')); b.append(el('i', '', '⚑'), el('span', '', NAME())); if (window.MWNew) b.appendChild(MWNew.badge('report')); tools.insertBefore(b, tools.children[1] || null); }
    document.querySelectorAll('#screen-adv .ls-pq').forEach(n => flag(n, lessonRef, () => textOf(n)));
    if (q('#screen-adv .egx-score')) document.querySelectorAll('#screen-adv .egx-q').forEach(n => flag(n, () => { const e = window.Adv && Adv.egx; return clean(e ? [e.key, e.paper && e.paper.id, e.id].filter(x => typeof x === 'string').join(' ') : 'exam'); }, () => textOf(n)));
    const act = q('#screen-solver .sv-actions:not(.bottom)');
    if (act && !(act.nextElementSibling && act.nextElementSibling.classList.contains('rp-line'))) { const l = el('div', 'rp-line'); l.appendChild(btn('', '⚑ ' + NAME(), () => open('solver', clean(window.Solver && Solver.input && Solver.input.value)))); act.after(l); }
  }
  let T1 = 0, T2 = 0; const soon = () => { clearTimeout(T1); clearTimeout(T2); T1 = setTimeout(marks, 90); T2 = setTimeout(marks, 1000); };
  document.addEventListener('click', soon, true);
  const show0 = App.show; App.show = function (...a) { const r = show0.apply(this, a); soon(); return r; };
  const back0 = App.back; App.back = function () { if (ov && ov.isConnected) { close(); return true; } return back0.call(this); };
  const css = el('style'); css.textContent = '.rp-f{min-width:44px;min-height:44px;margin:-8px 0;border:0;background:none;color:inherit;opacity:.6;font-size:16px;vertical-align:middle}.rp-line{text-align:center}.rp-line button{min-height:44px;padding:0 16px;border:0;background:none;color:inherit;font-family:inherit;font-size:14px;opacity:.8}.rp-p{margin:6px 0 10px;font-size:16px}.rp-why{display:grid;gap:8px}.rp-w{min-height:48px;padding:10px 14px;border-radius:14px;border:1.5px solid rgba(140,150,165,.45);background:none;color:inherit;font:600 15px/1.5 inherit;font-family:inherit;text-align:start}.rp-w.on{border-color:#d9b46a;background:rgba(217,180,106,.18)}.rp-msg{margin:12px 0 0;padding:10px 12px;border-radius:12px;background:rgba(140,150,165,.16);font:13px/1.7 inherit;font-family:inherit;white-space:pre-wrap;overflow-wrap:anywhere;max-height:26vh;overflow:auto}.rp-go{width:100%;min-height:52px;margin-top:12px;border:0;border-radius:16px;background:#d9b46a;color:#1a1408;font-family:inherit;font-weight:700;font-size:16px}.rp-go:disabled{opacity:.45}.rp-n{margin:10px 0 0;font-size:13px;line-height:1.7;opacity:.85}'; document.head.appendChild(css);
  window.MWReport = { open };
  soon();
})();
