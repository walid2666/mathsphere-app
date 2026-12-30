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
    if (st === 'lesson' || st === 'exam') { // the two study widgets
      if (!ready()) return later(go);
      const s = $('.mw-splash'); if (s) s.classList.add('out');
      A.widgetDone(); used = false; document.querySelectorAll('.sv-sheet, .hp-ov, .kl-ov').forEach(n => n.remove());
      if (window.MWStudy) MWStudy.open(st); return;
    }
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

  // Settings: put a widget on the home screen from here. The phone shows its own question.
  // [number in PhotoWidget.ALL, picture, name, width of the picture, 1 = it carries an Arabic word, so other languages have their own picture]. Camera ones only where photo solving works.
  const PHOTO = [[0, 'ruler', ['المسطرة الذهبية', 'Golden ruler', 'Règle dorée', 'Regla dorada', 'Régua dourada'], 210, 1], [1, 'pill', ['الكبسولة', 'Capsule', 'Capsule', 'Cápsula', 'Cápsula'], 140, 1], [2, 'tile', ['الزر الصغير', 'Small button', 'Petit bouton', 'Botón pequeño', 'Botão pequeno'], 64]];
  const STUDY = [[3, 'lesson', ['أكمل درسك', 'Continue your lesson', 'Reprends ta leçon', 'Sigue tu lección', 'Continua a lição'], 210, 1], [4, 'exam', ['العدّ التنازلي للامتحان', 'Days until the exam', 'Jours avant l’examen', 'Días para el examen', 'Dias para o exame'], 64, 1]];
  const el = (t, c, x) => { const n = document.createElement(t); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const add = (f, name, fail) => { const w = T('إضافة', 'Add', 'Ajouter', 'Añadir', 'Adicionar'), b = el('button', 'mw-btn', '＋ ' + w); b.type = 'button'; b.setAttribute('aria-label', w + ': ' + name); b.onclick = () => { let ok = false; try { ok = f(); } catch (e) {} if (!ok) App.toast(fail()); }; return b; };
  const byHand = () => T('أضِفه من شاشة الهاتف: اضغط مطوّلًا على مكان فارغ، ثم «الأدوات» أو «Widgets»، ثم MathSphere.', 'Add it from the phone: press and hold an empty place on the home screen, then Widgets, then MathSphere.', 'Ajoute-le depuis le téléphone : appuie longuement sur un endroit vide, puis Widgets, puis MathSphere.', 'Añádelo desde el teléfono: mantén pulsado un lugar vacío, luego Widgets y MathSphere.', 'Adiciona-o no telefone: mantém premido um lugar vazio, depois Widgets e MathSphere.');
  const tileByHand = () => T('أضِفه بيدك: اسحب شريط الإشعارات إلى أسفل مرتين، واضغط القلم، ثم اسحب «صوّر المسألة» إلى الأزرار.', 'Add it by hand: pull the notification shade down twice, tap the pencil, then drag “Snap a problem” to the buttons.', 'Ajoute-le à la main : fais glisser le volet deux fois vers le bas, touche le crayon, puis fais glisser le bouton MathSphere.', 'Añádelo a mano: baja el panel dos veces, toca el lápiz y arrastra el botón de MathSphere.', 'Adiciona-o à mão: puxa o painel duas vezes para baixo, toca no lápis e arrasta o botão do MathSphere.');
  const row = (pic, name, w, b) => { const im = el('img', 'mw-wdg-p'), r = el('div', 'mw-wdg-r'); im.src = 'widgets/' + pic + '.webp'; im.alt = name; im.width = w; im.loading = 'lazy'; r.append(im, b); return r; };
  const rows = (g, L) => L.forEach(([i, k, n, w, ar]) => g.appendChild(row(k + (ar && App.lang === 'ar' ? '-ar' : ''), T(...n), w, add(() => A.pinWidget(i), T(...n), byHand))));
  const note = t => el('small', 'mw-set-n', t);
  const set0 = App.showSettings;
  App.showSettings = function (...a) {
    const r = set0.apply(this, a), help = $('#screen-settings .gd-row'), body = $('#screen-settings .mw-body'), study = !!window.MWStudy, photo = on(); if (!photo && !study || !A.pinWidget || !body) return r;
    const g = el('div', 'mw-group mw-wdg'), h = el('h3', 'mw-h', T('الويدجت على الشاشة الرئيسية', 'Home screen widgets', 'Widgets de l’écran d’accueil', 'Widgets de la pantalla de inicio', 'Widgets do ecrã principal') + ' ');
    if (window.MWNew) { h.appendChild(MWNew.badge(study ? 'widget2' : 'widget')); g.addEventListener('click', e => { if (e.target.closest('button')) MWNew.seen(study ? 'widget2' : 'widget'); }); }
    if (study) {
      g.appendChild(note(T('«أكمل درسك» يعيدك إلى آخر درس فتحته، والعدّ التنازلي يبيّن الأيام الباقية على امتحانك.', '“Continue your lesson” takes you back to the last lesson you opened. The other one shows the days left until your exam.', '« Reprends ta leçon » te ramène à la dernière leçon ouverte. L’autre montre les jours avant ton examen.', '«Sigue tu lección» te lleva a la última lección abierta. El otro muestra los días que faltan para tu examen.', '«Continua a lição» leva-te à última lição aberta. O outro mostra os dias que faltam para o exame.')));
      rows(g, STUDY);
      if (App.profile) { const b = el('button', 'mw-btn', '🗓️ ' + T('حدّد موعد الامتحان', 'Set the exam day', 'Choisir la date de l’examen', 'Poner la fecha del examen', 'Definir a data do exame')); b.type = 'button'; b.onclick = () => MWStudy.sheet(); g.appendChild(b); }
    }
    if (photo) {
      const n = note(T('هذه لتصوير المسائل: اضغط الكاميرا لتصوّر المسألة، أو الصورة لتختار من المعرض. الزر الصغير للكاميرا فقط.', 'These are for photo solving. Tap the camera to photograph a problem, or the picture to choose from the gallery. The small button is for the camera only.', 'Ceux-ci servent à photographier. Touche l’appareil photo pour photographier un problème, ou l’image pour choisir dans la galerie. Le petit bouton ouvre seulement l’appareil photo.', 'Estos son para fotografiar. Toca la cámara para fotografiar un problema, o la imagen para elegir de la galería. El botón pequeño es solo para la cámara.', 'Estes são para fotografar. Toca na câmara para fotografar um problema, ou na imagem para escolher da galeria. O botão pequeno é só para a câmara.')); if (study) n.classList.add('mw-wdg-n'); g.appendChild(n);
      rows(g, PHOTO);
      if (A.addTile) { const nm = T('زر في لوحة الإعدادات السريعة', 'Quick Settings button', 'Bouton des réglages rapides', 'Botón de ajustes rápidos', 'Botão das definições rápidas'), w = el('div', 'mw-wdg-t'); w.append(el('b', '', nm), el('small', '', T('بجانب Wi-Fi والمصباح: صوّر المسألة من أي مكان.', 'Next to Wi-Fi and the torch: photograph a problem from anywhere.', 'À côté du Wi-Fi et de la lampe : photographie un problème de n’importe où.', 'Junto al Wi-Fi y la linterna: fotografía un problema desde cualquier sitio.', 'Ao lado do Wi-Fi e da lanterna: fotografa um problema de qualquer lugar.'))); const r1 = el('div', 'mw-wdg-r'); r1.append(w, add(() => A.addTile(), nm, tileByHand)); g.appendChild(r1); }
    }
    if (help && help.parentNode === body) help.after(h, g); else body.prepend(h, g);
    return r;
  };
})();
