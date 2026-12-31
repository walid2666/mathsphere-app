// Live updates (APK): the native Updater downloads new app files in the background and calls these.
(function () {
  const L = () => { const l = (window.App && App.lang) || (document.documentElement.lang || 'ar'); return ['ar', 'en', 'fr', 'es', 'pt'].indexOf(l) < 0 ? 1 : ['ar', 'en', 'fr', 'es', 'pt'].indexOf(l); };
  const S = {
    ready: ['✨ يوجد تحديث جديد للتطبيق', '✨ A new update is ready', '✨ Une nouvelle mise à jour est prête', '✨ Hay una nueva actualización', '✨ Há uma nova atualização'],
    now: ['تحديث الآن', 'Update now', 'Mettre à jour', 'Actualizar', 'Atualizar'],
    later: ['لاحقًا', 'Later', 'Plus tard', 'Más tarde', 'Mais tarde'],
    apk: ['نسخة جديدة من التطبيق متاحة', 'A new version of the app is available', 'Une nouvelle version de l’application est disponible', 'Hay una nueva versión de la aplicación', 'Há uma nova versão da aplicação'],
    inst: ['تنزيل وتثبيت', 'Download and install', 'Télécharger et installer', 'Descargar e instalar', 'Transferir e instalar'],
    down: ['جارٍ التنزيل…', 'Downloading…', 'Téléchargement…', 'Descargando…', 'A transferir…'],
    allow: ['اسمح للتطبيق بتثبيت التحديثات، ثم ارجع واضغط «تنزيل وتثبيت» مرة أخرى.', 'Allow the app to install updates, then come back and tap “Download and install” again.', 'Autorise l’application à installer les mises à jour, puis reviens et appuie à nouveau.', 'Permite que la aplicación instale actualizaciones y vuelve a pulsar.', 'Permite que a aplicação instale atualizações e volta a tocar.'],
    fail: ['تعذّر التنزيل الآن، حاول لاحقًا.', 'Could not download now. Try again later.', 'Téléchargement impossible pour le moment.', 'No se pudo descargar ahora.', 'Não foi possível transferir agora.']
  };
  const t = k => S[k][L()];
  let bar = null;
  function show(msg, btns) {
    if (bar) bar.remove();
    bar = document.createElement('div'); bar.className = 'mw-upd' + (btns && btns.length ? ' big' : ''); bar.dir = L() === 0 ? 'rtl' : 'ltr';
    const m = document.createElement('div'); m.className = 'mw-upd-t'; m.textContent = msg; bar.appendChild(m);
    const row = document.createElement('div'); row.className = 'mw-upd-b';
    (btns || []).forEach(([label, fn, main]) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = label; if (main) b.className = 'on'; b.onclick = fn; row.appendChild(b); });
    if (btns && btns.length) bar.appendChild(row);
    document.body.appendChild(bar); keep = btns && btns.length ? 1 : null;
  }
  let keep = null; // a screen change can wipe the bar: put it back until the user answers
  setInterval(() => { if (keep && bar && !bar.isConnected) document.body.appendChild(bar); }, 1500);
  const hide = () => { keep = null; if (bar) { bar.remove(); bar = null; } };
  // Walid 2026-12-16: the update must start by itself as soon as the app opens. Within the first 90 s after opening,
  // a new web update is applied at once and a new APK downloads by itself (Android still asks for one tap on «Install»).
  let T0 = Date.now(); const fresh = () => Date.now() - T0 < 90e3 && !(window.MWWidgetBusy && MWWidgetBusy()); /* not under a photo that came from the widget */ let autoApk = false, askAllow = false, lastAsk = 0;
  // every open and every return to the app checks at once (Walid: he must never need Settings to find an update)
  // One failed file cancels the whole download and the native side does not try again: look at its status every 20 s while it works, and retry up to 3 times.
  let watchT = 0, tries = 0;
  const run = () => { try { if (window.AndroidApp && AndroidApp.checkUpdate) { AndroidApp.checkUpdate(); if (AndroidApp.updateStatus) watch(); } } catch (e) {} };
  const watch = () => { clearTimeout(watchT); watchT = setTimeout(() => { let s = ''; try { s = String(AndroidApp.updateStatus() || ''); } catch (e) {} if (/^(checking|down)/.test(s)) watch(); else if (/^error/.test(s) && !document.hidden && tries < 3) { tries++; watchT = setTimeout(run, tries * 15e3); } }, 20e3); };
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
  const apply = () => { hide(); try { AndroidApp.applyUpdate(); } catch (e) {} }, no = () => { later = true; hide(); };
  window.mwUpdateReady = () => when('web', () => { if (fresh()) apply(); else show(t('ready'), [[t('now'), apply, true], [t('later'), no]]); });
  window.mwApkUpdate = vn => when('apk', () => { if (!autoApk) { autoApk = true; show(t('down')); install(); return; } show(t('apk') + (vn ? ' (' + vn + ')' : ''), [[t('inst'), install, true], [t('later'), no]]); });
  window.mwApkState = s => { if (s === 'down') show(t('down')); else if (s === 'allow') { askAllow = true; show(t('allow'), [[t('inst'), install, true], [t('later'), hide]]); } else if (s === 'ready') hide(); else show(t('fail'), [[t('later'), hide]]); };
})();
