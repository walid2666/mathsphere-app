/* Home screen widget (APK 1.9.210+, Walid 2026-12-30): one tap on the phone's home screen opens the camera or the gallery, and the photo comes here to be solved.
   Native side: PhotoWidget.java and fromWidget() in MainActivity. Where photo solving works, the camera opens before this page is ready and the photo waits for us.
   Where it does not work yet, the tap opens the solver ready for typing, with one line that says so. Loaded after terms.js. */
(function () {
  'use strict';
  const A = window.AndroidApp, App = window.App; if (!A || !A.widgetState || !App) return;
  const T = (...a) => { const i = Math.max(0, ['ar', 'en', 'fr', 'es', 'pt'].indexOf(App.lang)), s = a[i] == null ? a[1] : a[i]; return i === 1 && window.EnVar ? EnVar.fix(s) : s; };
  const on = () => !!(window.MWPhoto && MWPhoto()), $ = s => document.querySelector(s);
  const state = () => { try { return String(A.widgetState() || ''); } catch (e) { return ''; } };
  const LAST = 'mwk.wpid';
  try { A.photoOn(on()); } catch (e) {} // lets the phone list the widget, and the next tap open the camera at once

  // the student who used the app last is the one who gets the photo; with several profiles and none known, the app asks as usual
  const use0 = App.usePlayer; App.usePlayer = function (p) { try { localStorage.setItem(LAST, JSON.stringify(p.id)); } catch (e) {} return use0.apply(this, arguments); };
  const who = () => { const L = App.profiles || []; if (L.length === 1) return L[0]; let id = null; try { id = JSON.parse(localStorage.getItem(LAST)); } catch (e) {} return L.find(p => p.id === id) || null; };

  // an update must not reload the page under a photo that is on its way or being solved (upd.js)
  let used = false, T0 = 0; window.MWWidgetBusy = () => !!state() || used && App.screen === 'solver';
  const later = f => { clearTimeout(T0); T0 = setTimeout(f, 300); };
  function ready() { // terms first, then a profile
    if ($('.tm-ov')) return false;
    if (!App.profile) { const p = who(); if (p && p.placed && App.screen === 'profiles') App.usePlayer(p); }
    return !!App.profile && !['place', 'pform', 'age', 'profiles'].includes(App.screen);
  }
  function solver() {
    const s = $('.mw-splash'); if (s) s.classList.add('out');
    document.querySelectorAll('.sv-sheet, .hp-ov').forEach(n => n.remove());
    if (Solver._board && $('.bd-ov')) Solver._board.close();
    App.solverReturn = 'home'; App.openSolver('');
  }
  function go() {
    clearTimeout(T0); const st = state(); if (!st) return;
    used = true;
    if (st === 'busy') return; // the camera is open; the phone calls us again
    if ((st === 'camera' || st === 'gallery') && on()) { try { A.widgetPick(); } catch (e) {} return; } // the first tap after photo solving was switched on
    if (!ready() || st !== 'photo' && $('.mw-splash')) return later(go); // a message under the opening screen would be missed
    if (st !== 'photo') { // no photo solving here yet, or the camera was refused
      A.widgetDone(); solver();
      App.toast(on() ? T('لم يُسمح باستخدام الكاميرا. اكتب المسألة هنا، أو اسمح بالكاميرا من إعدادات الهاتف.', 'The camera is not allowed. Type the problem here, or allow the camera in the phone settings.', 'L’appareil photo n’est pas autorisé. Écris le problème ici, ou autorise-le dans les réglages du téléphone.', 'La cámara no está permitida. Escribe el problema aquí o permítela en los ajustes del teléfono.', 'A câmara não está autorizada. Escreve o problema aqui ou autoriza-a nas definições do telefone.')
        : T('حلّ المسائل بالصورة غير متاح على هذا الهاتف حتى الآن. اكتب المسألة هنا.', 'Photo solving is not available on this phone yet. Type the problem here.', 'La résolution par photo n’est pas encore disponible sur ce téléphone. Écris le problème ici.', 'La resolución por foto aún no está disponible en este teléfono. Escribe el problema aquí.', 'A resolução por fotografia ainda não está disponível neste telefone. Escreve o problema aqui.'));
      return;
    }
    solver();
    let b = ''; try { b = A.widgetPhoto() || ''; } catch (e) {}
    const bin = atob(b), u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
    // an unreadable picture goes the same way: the solver then shows its own message for it
    Promise.resolve(Solver.solvePhoto(new File([u], 'widget.jpg', { type: 'image/jpeg' }))).catch(() => {});
  }
  window.mwWidget = go; go();

  // Settings: put the widget on the home screen from here. The phone shows its own question.
  // same order as PhotoWidget.ALL: [picture, name, width of the picture in the row]. Ruler and capsule carry an Arabic word, so other languages have their own picture.
  const DESIGNS = [['ruler', ['المسطرة الذهبية', 'Golden ruler', 'Règle dorée', 'Regla dorada', 'Régua dourada'], 210, 1], ['pill', ['الكبسولة', 'Capsule', 'Capsule', 'Cápsula', 'Cápsula'], 140, 1], ['tile', ['الزر الصغير', 'Small button', 'Petit bouton', 'Botón pequeño', 'Botão pequeno'], 64]];
  const el = (t, c, x) => { const n = document.createElement(t); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const set0 = App.showSettings;
  App.showSettings = function (...a) {
    const r = set0.apply(this, a), help = $('#screen-settings .gd-row'), body = $('#screen-settings .mw-body'); if (!on() || !A.pinWidget || !body) return r;
    const g = el('div', 'mw-group mw-wdg'), h = el('h3', 'mw-h', T('الويدجت على الشاشة الرئيسية', 'Home screen widget', 'Widget de l’écran d’accueil', 'Widget de la pantalla de inicio', 'Widget do ecrã principal') + ' ');
    if (window.MWNew) h.appendChild(MWNew.badge('widget'));
    g.appendChild(el('small', 'mw-set-n', T('اختر شكلًا لشاشة الهاتف. اضغط الكاميرا لتصوّر المسألة، أو الصورة لتختار من المعرض. الزر الصغير للكاميرا فقط.', 'Choose a design for the phone’s home screen. Tap the camera to photograph a problem, or the picture to choose from the gallery. The small button is for the camera only.', 'Choisis un modèle pour l’écran d’accueil. Touche l’appareil photo pour photographier un problème, ou l’image pour choisir dans la galerie. Le petit bouton ouvre seulement l’appareil photo.', 'Elige un diseño para la pantalla de inicio. Toca la cámara para fotografiar un problema, o la imagen para elegir de la galería. El botón pequeño es solo para la cámara.', 'Escolhe um modelo para o ecrã principal. Toca na câmara para fotografar um problema, ou na imagem para escolher da galeria. O botão pequeno é só para a câmara.')));
    DESIGNS.forEach(([k, n, w, ar], i) => {
      const im = el('img', 'mw-wdg-p'); im.src = 'widgets/' + k + (ar && App.lang === 'ar' ? '-ar' : '') + '.webp'; im.alt = T(...n); im.width = w; im.loading = 'lazy';
      const b = el('button', 'mw-btn', '＋ ' + T('إضافة', 'Add', 'Ajouter', 'Añadir', 'Adicionar')); b.type = 'button'; b.setAttribute('aria-label', T('إضافة', 'Add', 'Ajouter', 'Añadir', 'Adicionar') + ': ' + im.alt);
      b.onclick = () => { if (window.MWNew) MWNew.seen('widget'); let ok = false; try { ok = A.pinWidget(i); } catch (e) {} if (!ok) App.toast(T('أضِفه من شاشة الهاتف: اضغط مطوّلًا على مكان فارغ، ثم «الأدوات» أو «Widgets»، ثم MathSphere.', 'Add it from the phone: press and hold an empty place on the home screen, then Widgets, then MathSphere.', 'Ajoute-le depuis le téléphone : appuie longuement sur un endroit vide, puis Widgets, puis MathSphere.', 'Añádelo desde el teléfono: mantén pulsado un lugar vacío, luego Widgets y MathSphere.', 'Adiciona-o no telefone: mantém premido um lugar vazio, depois Widgets e MathSphere.')); };
      const row = el('div', 'mw-wdg-r'); row.append(im, b); g.appendChild(row);
    });
    if (help && help.parentNode === body) help.after(h, g); else body.prepend(h, g);
    return r;
  };
})();
