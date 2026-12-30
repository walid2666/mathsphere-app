/* Terms on first open + optional newsletter (Walid 2026-12-21).
   - Nobody uses the app before accepting the terms once (mwk.terms = {v, t}). Raise VER when terms.html changes in substance: everybody is asked again.
   - The newsletter is separate from the terms, never pre-ticked, and behind the parents' gate, because children use the app (Google Play Families).
   - NEWS.url = the PUBLIC sign-up form address of the newsletter service (never an API key: this repository is public). While it is empty,
     the newsletter is hidden everywhere, so no address is ever typed into a form that goes nowhere. When it is set, also remove `hidden` from .news in privacy.html. */
(function () {
  const App = window.App; if (!App) return;
  const VER = 2, NEWS = { url: '', email: 'email', lang: '', extra: {} };
  const get = k => { try { return JSON.parse(localStorage.getItem('mwk.' + k)); } catch (e) { return null; } }, put = (k, v) => { try { localStorage.setItem('mwk.' + k, JSON.stringify(v)); } catch (e) {} };
  const T = (...a) => { const i = Math.max(0, ['ar', 'en', 'fr', 'es', 'pt'].indexOf(App.lang)); return i === 1 && window.EnVar ? EnVar.fix(a[1]) : a[i]; };
  const el = (t, c, x) => { const n = document.createElement(t); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const btn = (c, x, f) => { const b = el('button', c, x); b.type = 'button'; b.onclick = f; return b; };
  const LANGS = [['ar', 'العربية'], ['en', 'English'], ['fr', 'Français'], ['es', 'Español'], ['pt', 'Português']];
  let ov = null;
  const gate = document.getElementById('gate'), gateHome = gate.parentNode; // #app is its own layer, so the gate moves above this screen while it is open
  const close = () => { if (ov) { ov.remove(); gateHome.appendChild(gate); } ov = null; document.body.classList.remove('tm-on'); };
  function page() {
    if (!ov) { ov = el('div', 'tm-ov'); ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); document.body.append(ov, gate); document.body.classList.add('tm-on'); }
    ov.innerHTML = ''; ov.dir = App.lang === 'ar' ? 'rtl' : 'ltr'; ov.scrollTop = 0; const b = el('div', 'tm-in'); ov.appendChild(b); return b;
  }
  const newsOn = () => !!NEWS.url;

  function terms() {
    let agreed = false;
    const draw = () => {
      const b = page();
      const ls = el('div', 'tm-lang'); LANGS.forEach(([v, l]) => ls.appendChild(btn(App.lang === v ? 'on' : '', l, () => { App.setLang(v); draw(); }))); b.appendChild(ls);
      const lg = el('div', 'tm-logo', 'Math'); lg.appendChild(el('b', '', 'Sphere')); b.appendChild(lg);
      b.appendChild(el('h2', 'tm-h', T('قبل أن نبدأ', 'Before we start', 'Avant de commencer', 'Antes de empezar', 'Antes de começar')));
      const u = el('ul', 'tm-list');
      [['📐', T('التطبيق للتعلّم والمراجعة. راجع الحلول مع معلّمك، فقد يقع فيها خطأ.', 'The app is for learning and revision. Check solutions with your teacher, as mistakes can happen.', 'L’application sert à apprendre et à réviser. Vérifie les solutions avec ton professeur : une erreur est possible.', 'La aplicación sirve para aprender y repasar. Comprueba las soluciones con tu profesor, porque puede haber errores.', 'A aplicação serve para aprender e rever. Confirma as soluções com o teu professor, pois pode haver erros.')],
       ['🛡️', T('ملفك الشخصي وسجلّك يبقيان على هذا الجهاز.', 'Your profile and history stay on this device.', 'Ton profil et ton historique restent sur cet appareil.', 'Tu perfil y tu historial se quedan en este dispositivo.', 'O teu perfil e o teu histórico ficam neste dispositivo.')],
       ['📊', T('نعدّ استخدام التطبيق بلا أسماء: السنة الدراسية، والمنطقة تقريبًا، والأقسام المفتوحة. ويمكن إيقاف ذلك من الإعدادات.', 'We count how the app is used, without names: school year, approximate region and the sections opened. This can be turned off in Settings.', 'Nous comptons l’utilisation de l’application sans noms : classe, région approximative et parties ouvertes. Cela se désactive dans les réglages.', 'Contamos el uso de la aplicación sin nombres: curso, región aproximada y secciones abiertas. Se puede desactivar en los ajustes.', 'Contamos a utilização da aplicação sem nomes: ano escolar, região aproximada e secções abertas. Pode desativar-se nas definições.')],
       ['👨‍👩‍👧', T('إن كان عمرك أقل من 18 سنة، فاطلب من وليّ أمرك أن يقرأ الشروط ويوافق عليها.', 'If you are under 18, ask a parent or guardian to read and accept the terms.', 'Si tu as moins de 18 ans, demande à un parent ou tuteur de lire et d’accepter les conditions.', 'Si tienes menos de 18 años, pide a tu madre, padre o tutor que lea y acepte los términos.', 'Se tens menos de 18 anos, pede à tua mãe, ao teu pai ou tutor que leia e aceite os termos.')]
      ].forEach(([i, x]) => { const li = el('li'); li.append(el('span', '', i), el('div', '', x)); u.appendChild(li); }); b.appendChild(u);
      const d = el('div', 'tm-docs'); d.append(btn('', T('الشروط والأحكام', 'Terms and conditions', 'Conditions d’utilisation', 'Términos y condiciones', 'Termos e condições'), () => App.openTerms()), btn('', T('سياسة الخصوصية', 'Privacy policy', 'Politique de confidentialité', 'Política de privacidad', 'Política de privacidade'), () => App.openPrivacy())); b.appendChild(d);
      const ck = el('label', 'tm-ck'), c = el('input'); c.type = 'checkbox'; c.checked = agreed; ck.append(c, el('span', '', T('قرأتُ الشروط والأحكام وسياسة الخصوصية وأوافق عليها، أو وافق عليها وليّ أمري.', 'I have read and accept the terms and conditions and the privacy policy, or my parent or guardian has accepted them.', 'J’ai lu et j’accepte les conditions d’utilisation et la politique de confidentialité, ou mon parent ou tuteur les a acceptées.', 'He leído y acepto los términos y condiciones y la política de privacidad, o los ha aceptado mi madre, padre o tutor.', 'Li e aceito os termos e condições e a política de privacidade, ou a minha mãe, o meu pai ou tutor aceitou-os.'))); b.appendChild(ck);
      const go = btn('tm-go', T('موافق، ابدأ', 'Accept and start', 'Accepter et commencer', 'Aceptar y empezar', 'Aceitar e começar'), () => { put('terms', { v: VER, t: Date.now() }); if (newsOn() && !get('news')) news(); else close(); }); go.disabled = !agreed; b.appendChild(go);
      c.onchange = () => { agreed = c.checked; go.disabled = !agreed; };
    };
    draw();
  }

  // optional: "Not now" is always there, and nothing in the app depends on it
  function news() {
    const b = page(), done = () => { if (!get('news')) put('news', { t: Date.now() }); close(); };
    b.append(el('div', 'tm-logo', '✉️'), el('h2', 'tm-h', T('النشرة البريدية', 'Newsletter', 'Lettre d’information', 'Boletín por correo', 'Newsletter')),
      el('p', 'tm-p', T('آخر التحديثات وأفضل العروض والأسعار على بريدك الإلكتروني. الاشتراك اختياري، ويمكنك إلغاؤه في أي وقت من أي رسالة.', 'The latest updates, best offers and prices in your inbox. It is optional, and you can unsubscribe from any message at any time.', 'Les dernières nouveautés, les meilleures offres et les prix par e-mail. C’est facultatif, et vous pouvez vous désabonner à tout moment depuis chaque message.', 'Las últimas novedades, las mejores ofertas y los precios en su correo. Es opcional y puede darse de baja en cualquier momento desde cada mensaje.', 'As últimas novidades, as melhores ofertas e os preços no seu e-mail. É opcional e pode cancelar a qualquer momento em cada mensagem.')),
      el('p', 'tm-p', T('🔒 لأولياء الأمور ومن بلغ 18 سنة فقط', '🔒 For parents and users aged 18 or over only', '🔒 Réservé aux parents et aux personnes de 18 ans ou plus', '🔒 Solo para padres y mayores de 18 años', '🔒 Só para pais e maiores de 18 anos')),
      btn('tm-go', T('أريد الاشتراك', 'Subscribe', 'Je m’abonne', 'Quiero suscribirme', 'Quero subscrever'), () => App.openGate(mail)),
      btn('tm-no', T('ليس الآن', 'Not now', 'Pas maintenant', 'Ahora no', 'Agora não'), done));
  }
  function mail() {
    const b = page(), inp = el('input', 'tm-mail'), msg = el('p', 'tm-msg'), ck = el('label', 'tm-ck'), c = el('input'); let busy = false;
    inp.type = 'email'; inp.maxLength = 254; inp.autocomplete = 'email'; inp.placeholder = 'name@example.com'; inp.setAttribute('aria-label', T('البريد الإلكتروني', 'Email', 'E-mail', 'Correo electrónico', 'E-mail')); c.type = 'checkbox'; msg.setAttribute('role', 'status');
    ck.append(c, el('span', '', T('بلغتُ 18 سنة، وأوافق على استلام رسائل عن التحديثات والعروض والأسعار.', 'I am 18 or over, and I agree to receive emails about updates, offers and prices.', 'J’ai 18 ans ou plus et j’accepte de recevoir des e-mails sur les nouveautés, les offres et les prix.', 'Tengo 18 años o más y acepto recibir correos sobre novedades, ofertas y precios.', 'Tenho 18 anos ou mais e aceito receber e-mails sobre novidades, ofertas e preços.')));
    const say = (x, bad) => { msg.textContent = x; msg.classList.toggle('bad', !!bad); };
    c.onchange = inp.oninput = () => say('');
    const go = btn('tm-go', T('اشترك', 'Subscribe', 'S’abonner', 'Suscribirme', 'Subscrever'), async () => {
      if (busy) return; const v = inp.value.trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) return say(T('اكتب بريدًا إلكترونيًا صحيحًا.', 'Enter a valid email address.', 'Saisissez une adresse e-mail valide.', 'Escriba un correo válido.', 'Escreva um e-mail válido.'), 1);
      if (!c.checked) return say(T('ضع علامة الموافقة أولًا.', 'Tick the box to agree first.', 'Cochez d’abord la case d’accord.', 'Marque primero la casilla.', 'Marque primeiro a caixa.'), 1);
      busy = true; go.disabled = true; say(T('جارٍ الإرسال…', 'Sending…', 'Envoi…', 'Enviando…', 'A enviar…'));
      const f = new URLSearchParams(NEWS.extra); f.set(NEWS.email, v); if (NEWS.lang) f.set(NEWS.lang, App.lang);
      try {
        // form services do not allow reading the answer from an app page (no CORS): we know it was delivered, and the confirmation email does the rest
        await fetch(NEWS.url, { method: 'POST', mode: 'no-cors', credentials: 'omit', body: f });
        put('news', { t: Date.now(), sent: 1 }); const p = page();
        p.append(el('div', 'tm-logo', '📬'), el('h2', 'tm-h', T('افتح بريدك لتأكيد الاشتراك', 'Check your inbox to confirm', 'Confirmez depuis votre boîte de réception', 'Confirme desde su correo', 'Confirme no seu e-mail')), el('p', 'tm-p', T('أرسلنا طلبك. اضغط رابط التأكيد في الرسالة التي ستصلك، وابحث عنها في البريد غير المرغوب إن لم تجدها.', 'Your request was sent. Tap the confirmation link in the email you receive, and look in spam if you cannot find it.', 'Votre demande est envoyée. Touchez le lien de confirmation dans l’e-mail reçu ; regardez aussi dans les indésirables.', 'Solicitud enviada. Pulse el enlace de confirmación del correo que recibirá; mire también en spam.', 'Pedido enviado. Toque no link de confirmação do e-mail que vai receber; veja também no spam.')), btn('tm-go', T('تم', 'Done', 'Terminé', 'Listo', 'Concluído'), close));
      } catch (e) { busy = false; go.disabled = false; say(T('تعذّر الإرسال. تحقّق من الإنترنت وحاول مرة أخرى.', 'Could not send. Check your internet connection and try again.', 'Envoi impossible. Vérifiez la connexion et réessayez.', 'No se pudo enviar. Compruebe la conexión e inténtelo de nuevo.', 'Não foi possível enviar. Verifique a ligação e tente de novo.'), 1); }
    });
    b.append(el('div', 'tm-logo', '✉️'), el('h2', 'tm-h', T('اكتب بريدك الإلكتروني', 'Enter your email', 'Saisissez votre e-mail', 'Escriba su correo', 'Escreva o seu e-mail')), inp, ck, msg, go, btn('tm-no', T('ليس الآن', 'Not now', 'Pas maintenant', 'Ahora no', 'Agora não'), () => { if (!get('news')) put('news', { t: Date.now() }); close(); }));
  }

  // Back: closes an open document or the gate first; on the terms it leaves the app, on the newsletter it means "Not now"
  const back0 = App.back; App.back = function () {
    if (ov && gate.classList.contains('hidden') && !document.querySelector('.kl-ov')) { if (!accepted()) return false; if (!get('news')) put('news', { t: Date.now() }); close(); return true; }
    return back0.call(this);
  };
  const accepted = () => { const t = get('terms'); return !!t && t.v >= VER; };
  if (newsOn() && window.MWGuideText) {
    MWGuideText.items.news = ['✉️', ['النشرة البريدية', 'Newsletter', 'Lettre d’information', 'Boletín por correo', 'Newsletter'], ['لأولياء الأمور ومن بلغ 18 سنة: اشترك من الإعدادات لتصلك أخبار التحديثات والعروض. ولإلغاء الاشتراك اضغط الرابط الموجود في أي رسالة.', 'For parents and users aged 18 or over: subscribe in Settings to get news about updates and offers. To stop, tap the link in any message.', 'Pour les parents et les 18 ans ou plus : abonnement dans les Réglages. Pour arrêter, touche le lien dans un message.', 'Para padres y mayores de 18 años: suscripción en Ajustes. Para darse de baja, pulsa el enlace de cualquier mensaje.', 'Para pais e maiores de 18 anos: subscrição em Definições. Para cancelar, toca no link de qualquer mensagem.'], ''];
    const s = MWGuideText.secs.find(x => x[2].includes('terms')); if (s) s[2].push('news');
  }
  window.MWTerms = { newsOn, news, open: terms };
  if (!accepted()) terms(); else if (newsOn() && !get('news')) news();
})();
