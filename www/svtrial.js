/* Photo solving is closed to everyone until the trial ends. A phone where the trial code was typed once gets it now.
   Settings › About: five quick taps on the version box open the box for the code. The server checks the code; it is not in these files.
   Loaded before solver.js, because the other files look at window.MWK_API when they start. */
(function () {
  'use strict';
  var SRV = 'https://mathsphere-api.walid26-tab.workers.dev', KEY = 'mwk.trial', code = null;
  try { code = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) {}
  if (typeof code === 'string' && code) { window.MWK_API = SRV; window.MWK_TRIAL = code; }
  var T = function () { var a = arguments, i = ['ar', 'en', 'fr', 'es', 'pt'].indexOf(window.App && App.lang || 'ar'); return a[i] || a[1]; };
  var el = function (t, c, x) { var n = document.createElement(t); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  function open(after) {
    var old = document.querySelector('.mw-trial'); if (old) { old.remove(); return; }
    var box = el('div', 'mw-trial'), msg = el('p', 'mw-upd-st'), inp = el('input'), go = el('button', 'mw-btn gold', T('تشغيل', 'Turn on', 'Activer', 'Activar', 'Ativar'));
    box.style.cssText = 'display:grid;gap:10px;margin:12px 0';
    inp.placeholder = T('رمز التجربة', 'Trial code', 'Code d’essai', 'Código de prueba', 'Código de teste'); inp.setAttribute('aria-label', inp.placeholder); inp.dir = 'ltr'; inp.maxLength = 80; inp.inputMode = 'numeric'; inp.autocapitalize = 'none'; inp.autocomplete = 'off'; inp.spellcheck = false;
    inp.style.cssText = 'min-height:48px;padding:0 14px;border-radius:12px;border:1.5px solid #d9b46a;background:none;color:inherit;font:600 18px/1.4 monospace;text-align:center;min-width:0';
    go.type = 'button';
    go.onclick = function () {
      var v = inp.value.replace(/\s+/g, '').toLowerCase(); if (!v) return; go.disabled = true; msg.textContent = '…';
      fetch(SRV + '/v1/usage', { headers: { 'x-trial': v }, cache: 'no-store' }).then(function (r) {
        if (!r.ok) throw 0; localStorage.setItem(KEY, JSON.stringify(v));
        msg.textContent = '✓ ' + T('حلّ المسائل بالصورة يعمل الآن على هذا الهاتف.', 'Photo solving now works on this phone.', 'La résolution par photo est activée sur ce téléphone.', 'La resolución por foto ya funciona en este teléfono.', 'A resolução por fotografia já funciona neste telefone.');
        try { if (window.AndroidApp && AndroidApp.saveStore) { var o = {}; Object.keys(localStorage).forEach(function (k) { if (k.indexOf('mwk.') === 0) o[k] = localStorage.getItem(k); }); AndroidApp.saveStore(JSON.stringify(o)); } } catch (e) {}
        setTimeout(function () { location.reload(); }, 1500);
      }).catch(function (e) { go.disabled = false; msg.textContent = e === 0 ? T('الرمز غير صحيح.', 'The code is not right.', 'Code incorrect.', 'El código no es correcto.', 'O código não está certo.') : T('تعذّر الاتصال بالإنترنت.', 'No internet connection.', 'Pas de connexion Internet.', 'Sin conexión a Internet.', 'Sem ligação à Internet.'); });
    };
    if (window.MWK_TRIAL) { // already on: only a way to turn it off
      var off = el('button', 'mw-btn', T('إيقاف حلّ المسائل بالصورة', 'Turn photo solving off', 'Désactiver la résolution par photo', 'Desactivar la resolución por foto', 'Desativar a resolução por fotografia')); off.type = 'button';
      off.onclick = function () { localStorage.removeItem(KEY); location.reload(); }; box.append(off);
    } else box.append(inp, go, msg);
    after.after(box);
  }
  var n = 0, t = 0;
  document.addEventListener('click', function (e) {
    var v = e.target.closest && e.target.closest('.mw-ver'); if (!v) return;
    var now = Date.now(); n = now - t < 1200 ? n + 1 : 1; t = now; if (n >= 5) { n = 0; open(v); }
  });
})();
