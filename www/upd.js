// Live updates (APK): the native Updater downloads new app files in the background and calls these.
(function () {
  const L = () => { const l = (window.App && App.lang) || (document.documentElement.lang || 'ar'); return ['ar', 'en', 'fr', 'es', 'pt'].indexOf(l) < 0 ? 1 : ['ar', 'en', 'fr', 'es', 'pt'].indexOf(l); };
  const S = {
    ready: ['✨ يوجد تحديث جديد للتطبيق', '✨ A new update is ready', '✨ Une nouvelle mise à jour est prête', '✨ Hay una nueva actualización', '✨ Há uma nova atualização'],
    now: ['تحديث الآن', 'Update now', 'Mettre à jour', 'Actualizar', 'Atualizar'],
    later: ['لاحقًا', 'Later', 'Plus tard', 'Más tarde', 'Mais tarde'],
    apk: ['نسخة جديدة من التطبيق متاحة', 'A new version of the app is available', 'Une nouvelle version de l’application est disponible', 'Hay una nueva versión de la aplicación', 'Há uma nova versão da aplicação'],
    inst: ['تنزيل وتثبيت', 'Download and install', 'Télécharger et installer', 'Descargar e instalar', 'Transferir e instalar'],
    down: ['✨ توجد نسخة جديدة من التطبيق، جارٍ تنزيلها… بعد التنزيل سيطلب منك الهاتف الضغط على «تثبيت»، ثم يُغلق التطبيق حتى يكتمل التثبيت.', '✨ A new version of the app is downloading… Your phone will then ask you to tap “Install”, and the app closes until it is installed.', '✨ Une nouvelle version est en cours de téléchargement… Ton téléphone te demandera ensuite « Installer », puis l’application se fermera le temps de l’installation.', '✨ Se está descargando una versión nueva… Después el teléfono te pedirá «Instalar» y la aplicación se cerrará mientras se instala.', '✨ Está a ser transferida uma nova versão… Depois o telefone pede «Instalar» e a aplicação fecha até ficar instalada.'],
    load: ['✨ يوجد تحديث جديد للتطبيق، جارٍ تنزيله…', '✨ A new update is downloading…', '✨ Une mise à jour est en cours de téléchargement…', '✨ Se está descargando una actualización…', '✨ Está a ser transferida uma atualização…'],
    work: ['جارٍ تحديث التطبيق الآن', 'Updating the app now', 'Mise à jour de l’application', 'Actualizando la aplicación', 'A atualizar a aplicação'],
    wait: ['يوجد تحديث جديد. سيُعاد فتح التطبيق وحده خلال ثوانٍ، وبياناتك محفوظة.', 'There is a new update. The app reopens by itself in a few seconds, and your data is safe.', 'Une nouvelle version est prête. L’application se rouvre toute seule dans quelques secondes, tes données sont conservées.', 'Hay una actualización. La aplicación se vuelve a abrir sola en unos segundos y tus datos están a salvo.', 'Há uma nova atualização. A aplicação volta a abrir sozinha em poucos segundos e os teus dados estão guardados.'],
    done: ['✓ تم تحديث التطبيق', '✓ The app has been updated', '✓ L’application a été mise à jour', '✓ La aplicación se ha actualizado', '✓ A aplicação foi atualizada'],
    allow: ['اسمح للتطبيق بتثبيت التحديثات، ثم ارجع واضغط «تنزيل وتثبيت» مرة أخرى.', 'Allow the app to install updates, then come back and tap “Download and install” again.', 'Autorise l’application à installer les mises à jour, puis reviens et appuie à nouveau.', 'Permite que la aplicación instale actualizaciones y vuelve a pulsar.', 'Permite que a aplicação instale atualizações e volta a tocar.'],
    fail: ['تعذّر التنزيل الآن، حاول لاحقًا.', 'Could not download now. Try again later.', 'Téléchargement impossible pour le moment.', 'No se pudo descargar ahora.', 'Não foi possível transferir agora.']
  };
  const t = k => S[k][L()];
  let bar = null, kind = ''; // kind: '' a message or a question, 'load' the download line, 'work' the full screen before the page reopens, 'done' after it
  const el = (cls, text) => { const d = document.createElement('div'); d.className = cls; if (text) d.textContent = text; return d; };
  function show(msg, btns, k) {
    if (bar) bar.remove();
    kind = k || ''; const ask = btns && btns.length;
    bar = el('mw-upd' + (ask ? ' big' : kind ? ' ' + kind : '')); bar.dir = L() === 0 ? 'rtl' : 'ltr'; bar.setAttribute('role', 'status');
    bar.appendChild(el('mw-upd-t', msg));
    if (kind === 'work') bar.append(el('mw-upd-p', t('wait')));
    if (kind === 'load' || kind === 'work') { const line = el('mw-upd-line'); line.appendChild(document.createElement('i')); bar.appendChild(line); }
    if (ask) {
      const row = el('mw-upd-b');
      btns.forEach(([label, fn, main]) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = label; if (main) b.className = 'on'; b.onclick = fn; row.appendChild(b); });
      bar.appendChild(row);
    }
    document.body.appendChild(bar); keep = ask || kind === 'work' ? 1 : null;
  }
  let keep = null; // a screen change can wipe the bar: put it back until the user answers
  setInterval(() => { if (keep && bar && !bar.isConnected) document.body.appendChild(bar); }, 1500);
  const hide = () => { keep = null; kind = ''; if (bar) { bar.remove(); bar = null; } };
  // Walid 2026-12-16: the update must start by itself as soon as the app opens. Within the first 90 s after opening,
  // a new web update is applied at once and a new APK downloads by itself (Android still asks for one tap on «Install»).
  let T0 = Date.now(); const fresh = () => Date.now() - T0 < 90e3 && !(window.MWWidgetBusy && MWWidgetBusy()); /* not under a photo that came from the widget */ let autoApk = false, askAllow = false, lastAsk = 0;
  // every open and every return to the app checks at once (Walid: he must never need Settings to find an update)
  // One failed file cancels the whole download and the native side does not try again: look at its status every second while it works (and say so on a quiet screen), and retry up to 3 times.
  let watchT = 0, tries = 0;
  const run = () => { try { if (window.AndroidApp && AndroidApp.checkUpdate) { AndroidApp.checkUpdate(); if (AndroidApp.updateStatus) watch(); } } catch (e) {} };
  const status = () => { try { return String(AndroidApp.updateStatus() || ''); } catch (e) { return ''; } };
  const watch = () => { clearTimeout(watchT); watchT = setTimeout(() => { const s = status(); loading(s); if (/^(checking|down)/.test(s)) watch(); else if (/^error/.test(s) && !document.hidden && tries < 3) { tries++; watchT = setTimeout(run, tries * 15e3); } }, document.hidden ? 20e3 : 1000); };
  // «down:120/400»: a small line with the progress. It covers no button, and it stays away from lessons, exams and solutions.
  const loading = s => {
    const m = /^down:(\d+)\/(\d+)/.exec(s);
    if (!m || !calm()) { if (kind === 'load') hide(); return; }
    if (bar && kind !== 'load') return;
    if (!bar || !bar.isConnected) show(t('load'), null, 'load');
    bar.querySelector('i').style.width = Math.round(100 * m[1] / m[2]) + '%';
  };
  // GitHub may answer with the old version for 5 minutes after a publish: one more look 6 minutes after opening or returning, never again and again (battery, data).
  let again = 0, later = false; const jobs = {};
  const repeat = () => { clearTimeout(again); again = document.hidden ? 0 : setTimeout(() => { if (document.hidden || later || keep || autoApk || jobs.web || jobs.apk) return; tries = 0; run(); }, 6 * 60e3); };
  const ask = () => { if (Date.now() - lastAsk < 60e3) return; lastAsk = Date.now(); tries = 0; run(); };
  // nobody is interrupted in a lesson, an exam, a solution, a game or while typing: the news waits until a quiet screen is open (or the next start, which uses the new version anyway)
  const calm = () => { const A = window.App, f = document.activeElement; return !document.hidden && !!A && ['home', 'profiles', 'profile', 'settings'].includes(A.screen) && !document.querySelector('body > [class*="-ov"], .kl-ov, .sim-ov, .tl-ov, .tm-mail, .sv-sheet, .modal:not(.hidden)') && !(f && /^(INPUT|TEXTAREA|SELECT)$/.test(f.tagName)); };
  let poll = 0; const look = () => { if (calm()) Object.keys(jobs).forEach(k => { const f = jobs[k]; delete jobs[k]; f(); }); if (!Object.keys(jobs).length) { clearInterval(poll); poll = 0; } };
  const when = (k, f) => { jobs[k] = f; look(); if (jobs[k] && !poll) poll = setInterval(look, 3000); };
  setTimeout(ask, 2500); repeat();
  document.addEventListener('visibilitychange', () => { if (!document.hidden) { T0 = Date.now(); autoApk = later = false; ask(); } repeat(); });
  const install = () => { try { AndroidApp.installUpdate(); } catch (e) {} };
  document.addEventListener('visibilitychange', () => { if (!document.hidden && askAllow) { askAllow = false; install(); } }); // back from «allow installs»
  // Applying opens the page again, which looked like a crash (Walid 2027-01-01): first say what happens, long enough to read it, and say «updated» on the new page.
  const DONE = 'mw.updated';
  const apply = () => {
    if (kind === 'work') return;
    show(t('work'), null, 'work');
    setTimeout(() => {
      if (window.MWWidgetBusy && MWWidgetBusy()) { hide(); return window.mwUpdateReady(); } // a photo from the widget arrived meanwhile: it goes first
      try { sessionStorage.setItem(DONE, '1'); } catch (e) {}
      setTimeout(() => { if (kind === 'work') hide(); }, 15e3); // the page did not reopen: never leave the user locked in
      try { AndroidApp.applyUpdate(); } catch (e) { hide(); }
    }, 3000);
  };
  try { if (sessionStorage.getItem(DONE)) { sessionStorage.removeItem(DONE); show(t('done'), null, 'done'); const mine = bar; setTimeout(() => { if (bar === mine) hide(); }, 5000); } } catch (e) {}
  const no = () => { later = true; hide(); };
  window.mwUpdateNow = apply; // the button in Settings
  window.mwUpdateReady = () => when('web', () => { if (fresh()) apply(); else show(t('ready'), [[t('now'), apply, true], [t('later'), no]]); });
  window.mwApkUpdate = vn => when('apk', () => { if (!autoApk) { autoApk = true; show(t('down')); install(); return; } show(t('apk') + (vn ? ' (' + vn + ')' : ''), [[t('inst'), install, true], [t('later'), no]]); });
  window.mwApkState = s => { if (s === 'down') show(t('down')); else if (s === 'allow') { askAllow = true; show(t('allow'), [[t('inst'), install, true], [t('later'), hide]]); } else if (s === 'ready') hide(); else show(t('fail'), [[t('later'), hide]]); };
})();
