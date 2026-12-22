/* Phones whose "Android System WebView" (Chrome on Android 7-9) was never updated cannot run the app: the pages stay half drawn or empty.
   Written in old JavaScript on purpose, and loaded first: every other file may fail to load there.
   Measured with real old engines (Dec 2026): 69 cannot read solver.js/home.js at all, 83 works with small layout faults, 91 and later are fine.
   Below 80: a full page that asks for the update. 80 to 87: a note that can be closed, at most once a week. */
(function () {
  try {
    var ua = navigator.userAgent, m = /Chrome\/(\d+)/.exec(ua), v = m ? +m[1] : 0, an = /Android (\d+)/.exec(ua);
    if (!v || !an || v >= 88) return;
    var hard = v < 80, KEY = 'mwk.wvnote';
    if (!hard) { var last = +localStorage.getItem(KEY) || 0; if (Date.now() - last < 7 * 864e5) return; }
    var pkg = ''; try { if (window.AndroidApp && AndroidApp.webViewPackage) pkg = AndroidApp.webViewPackage(); } catch (e) {}
    if (!pkg) pkg = +an[1] >= 7 && +an[1] <= 9 ? 'com.android.chrome' : 'com.google.android.webview'; // Android 7-9 draw app pages with Chrome
    if (pkg === 'com.android.webview') pkg = 'com.google.android.webview'; // the name of the version on Google Play
    var name = pkg === 'com.android.chrome' ? 'Google Chrome' : 'Android System WebView';
    var L = ['ar', 'en', 'fr', 'es', 'pt'], lang = '';
    try { lang = JSON.parse(localStorage.getItem('mwk.lang')) || ''; } catch (e) {}
    if (L.indexOf(lang) < 0) lang = String(window.AndroidApp && AndroidApp.locale ? AndroidApp.locale() : navigator.language || '').slice(0, 2);
    var i = L.indexOf(lang); if (i < 0) i = 1;
    var H = ['هاتفك يحتاج إلى تحديث صغير', 'Your phone needs a small update', 'Ton téléphone a besoin d’une petite mise à jour', 'Tu teléfono necesita una pequeña actualización', 'O teu telemóvel precisa de uma pequena atualização'][i];
    var P = (hard
      ? ['يعرض MathSphere صفحاته بواسطة تطبيق «#» الموجود على هاتفك، ونسخته الحالية قديمة جدًّا، فلا تظهر الصفحات كاملة. حدّثه مجانًا من متجر Google Play، ثم أغلق MathSphere وافتحه من جديد. ملفاتك الشخصية محفوظة كما هي.',
        'MathSphere shows its pages with the “#” app on your phone. Its version is too old, so the pages cannot be drawn properly. Update it for free on Google Play, then close MathSphere and open it again. Your profiles are safe.',
        'MathSphere affiche ses pages avec l’application « # » de ton téléphone. Sa version est trop ancienne et les pages ne s’affichent pas correctement. Mets-la à jour gratuitement sur Google Play, puis ferme et rouvre MathSphere. Tes profils sont conservés.',
        'MathSphere muestra sus páginas con la aplicación «#» de tu teléfono. Su versión es demasiado antigua y las páginas no se ven bien. Actualízala gratis en Google Play y después cierra y vuelve a abrir MathSphere. Tus perfiles están a salvo.',
        'O MathSphere mostra as páginas com a aplicação «#» do teu telemóvel. A versão é demasiado antiga e as páginas não aparecem bem. Atualiza-a gratuitamente no Google Play e depois fecha e volta a abrir o MathSphere. Os teus perfis estão seguros.']
      : ['نسخة «#» على هاتفك قديمة، فقد لا تظهر بعض الصفحات بشكل سليم. حدّثه مجانًا من متجر Google Play، ثم افتح MathSphere من جديد.',
        'The “#” app on your phone is out of date, so some pages may not look right. Update it for free on Google Play, then open MathSphere again.',
        'L’application « # » de ton téléphone n’est pas à jour : certaines pages peuvent mal s’afficher. Mets-la à jour gratuitement sur Google Play, puis rouvre MathSphere.',
        'La aplicación «#» de tu teléfono está desactualizada y algunas páginas pueden verse mal. Actualízala gratis en Google Play y vuelve a abrir MathSphere.',
        'A aplicação «#» do teu telemóvel está desatualizada e algumas páginas podem aparecer mal. Atualiza-a gratuitamente no Google Play e volta a abrir o MathSphere.'])[i].replace('#', name);
    var B = ['تحديث الآن', 'Update now', 'Mettre à jour', 'Actualizar', 'Atualizar'][i], N = ['لاحقًا', 'Later', 'Plus tard', 'Más tarde', 'Mais tarde'][i];
    var d = document.createElement('div'); d.id = 'mw-oldwv'; d.setAttribute('role', 'alertdialog'); d.dir = i === 0 ? 'rtl' : 'ltr';
    d.style.cssText = 'position:fixed;top:0;left:0;right:0;bottom:0;z-index:2147483000;overflow:auto;box-sizing:border-box;padding:12vh 26px 26px;text-align:center;font-family:system-ui,Arial,sans-serif;color:#f3eee4;background:' + (hard ? '#07090d' : 'rgba(7,9,13,.93)');
    var add = function (tag, css, text) { var e = document.createElement(tag); e.style.cssText = css; e.textContent = text; d.appendChild(e); return e; };
    var lg = add('div', 'direction:ltr;font-size:30px;font-weight:300;letter-spacing:.05em;margin-bottom:34px', 'Math'), s = document.createElement('span'); s.style.cssText = 'color:#d9b46a;font-weight:700'; s.textContent = 'Sphere'; lg.appendChild(s);
    add('h1', 'font-size:23px;line-height:1.5;margin:0 0 14px', H); add('p', 'font-size:17px;line-height:1.9;margin:0 auto 28px;max-width:460px', P);
    var go = add('button', 'display:block;width:100%;max-width:340px;min-height:54px;margin:0 auto;border:0;border-radius:16px;background:#d9b46a;color:#1a1408;font:700 18px system-ui,Arial,sans-serif', B);
    go.onclick = function () { location.href = 'https://play.google.com/store/apps/details?id=' + pkg; }; // opens in Google Play, outside the app
    var shut = function () { localStorage.setItem(KEY, String(Date.now())); if (d.parentNode) d.parentNode.removeChild(d); };
    if (!hard) add('button', 'display:block;min-height:48px;margin:12px auto 0;padding:0 24px;border:0;background:none;color:#cfc6b2;font:600 16px system-ui,Arial,sans-serif', N).onclick = shut;
    document.body.appendChild(d);
    if (hard) window.appBack = function () { return false; }; // the back button leaves the app
  } catch (e) {}
})();
