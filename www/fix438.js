/* Web 438 (2026-12-29): photo buttons only with a server, the safety screen before AR, names for the screen reader, backup file. Loaded after home.js. Must parse on Chromium 80. */
(function () {
  'use strict';
  const App = window.App, Adv = window.Adv; if (!App || !Adv) return;
  const el = (tag, cls, txt) => { const n = document.createElement(tag); if (cls) n.className = cls; if (txt != null) n.textContent = txt; return n; };
  const btn = (cls, txt, on) => { const b = el('button', cls, txt); b.type = 'button'; if (on) b.onclick = on; return b; };
  const LI = () => Math.max(0, ['ar', 'en', 'fr', 'es', 'pt'].indexOf(App.lang));
  const T = (...a) => { const i = LI(), s = a[i] == null ? a[1] : a[i]; return i === 1 && window.EnVar ? EnVar.fix(s) : s; };

  // ---------- 1. photo solving needs a server: its buttons, tour steps and hints stay away until there is one (window.MWK_API), then return by themselves
  const photo = window.MWPhoto = () => !!(window.MWK_API || window.claude);
  const mark = () => document.documentElement.classList.toggle('mw-nophoto', !photo()); mark();
  if (window.MWFix) { // the error text of the solver offered the photo as well
    const f0 = window.MWFix; const f = window.MWFix = function (...a) {
      const r = f0.apply(this, a);
      if (r && r.error && !photo()) r.error = String(r.error).replace('، أو صوّرها', '').replace(/, or take a photo| , ?ou prends une photo|, ou prends une photo| o haz una foto| ou tira uma foto/, '');
      return r;
    }; Object.assign(f, f0);
  }

  // ---------- 2. AR: a safety screen every time, before the camera (Google Play Families policy)
  if (window.MWKAR && MWKAR.open) {
    const open0 = MWKAR.open; let ask = null;
    MWKAR.open = function (...a) {
      if (this.view) return open0.apply(this, a);
      return new Promise((ok, no) => {
        if (ask) ask.remove();
        const o = ask = el('div', 'ar-safe'), c = el('div', 'ar-safe-c'); o.dir = App.lang === 'ar' ? 'rtl' : 'ltr'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-modal', 'true');
        const h = el('b', '', '⚠ ' + T('قبل أن تبدأ', 'Before you start', 'Avant de commencer', 'Antes de empezar', 'Antes de começar')); h.id = 'ar-safe-t'; o.setAttribute('aria-labelledby', h.id);
        const ul = el('ul'); [
          T('استعمل هذا العرض مع أحد والديك أو مع شخص كبير.', 'Use this view with a parent or another adult.', 'Utilise cette vue avec un parent ou un adulte.', 'Usa esta vista con tu padre, tu madre u otro adulto.', 'Usa esta vista com o pai, a mãe ou outro adulto.'),
          T('انتبه لما حولك: قد تصطدم بالأثاث أو تتعثر وأنت تنظر إلى الشاشة.', 'Watch what is around you: you may bump into things or trip while looking at the screen.', 'Fais attention autour de toi : tu peux te cogner ou trébucher en regardant l’écran.', 'Atento a lo que te rodea: puedes chocar o tropezar mientras miras la pantalla.', 'Atenção ao que te rodeia: podes bater ou tropeçar enquanto olhas para o ecrã.'),
          T('قف أو اجلس في مكان آمن، بعيدًا عن السلالم والطريق.', 'Stand or sit in a safe place, away from stairs and roads.', 'Reste dans un endroit sûr, loin des escaliers et de la route.', 'Quédate en un lugar seguro, lejos de escaleras y calles.', 'Fica num lugar seguro, longe de escadas e da rua.')
        ].forEach(s => ul.appendChild(el('li', '', s)));
        const row = el('div', 'ar-safe-b'), end = () => { o.remove(); ask = null; };
        row.append(btn('pbtn', T('فهمت، ابدأ', 'I understand, start', 'J’ai compris, commencer', 'Entendido, empezar', 'Percebi, começar'), () => { end(); try { Promise.resolve(open0.apply(this, a)).then(ok, no); } catch (e) { no(e); } }), btn('sbtn', T('إلغاء', 'Cancel', 'Annuler', 'Cancelar', 'Cancelar'), end));
        c.append(h, ul, row); o.appendChild(c); document.body.appendChild(o); o.onclick = e => { if (e.target === o) end(); }; try { row.firstChild.focus({ preventScroll: true }); } catch (e) {}
      });
    };
    const back0 = App.back; App.back = function () { if (ask) { ask.remove(); ask = null; return true; } return back0.apply(this, arguments); };
  }

  // ---------- 3. names for the screen reader in the app language; the short message leaves the answer buttons free
  const LBL = { Back: ['رجوع', 'Back', 'Retour', 'Atrás', 'Voltar'], History: ['السجل', 'History', 'Historique', 'Historial', 'Histórico'] };
  const name = () => { const s = window.Solver; if (!s) return; [[s.backBtn, 'Back'], [s.histBtn, 'History']].forEach(([b, k]) => { if (b) b.setAttribute('aria-label', T(...LBL[k])); }); };
  const show0 = App.show; App.show = function (...a) { const r = show0.apply(this, a); name(); mark(); return r; }; name();
  const toast0 = App.toast; App.toast = function (...a) { const t = document.getElementById('toast'); if (t) t.classList.toggle('up', this.screen === 'adv'); return toast0.apply(this, a); };

  // ---------- 4. backup file for a new phone (parents): Settings
  const SKIP = /^mwk\.(wipe|new|low|spexit|dev|usage$|tl\.pxmm|repsent\.)/;
  const OK_KEY = k => /^mwk\.[\w.:-]{1,80}$/.test(k) && !SKIP.test(k);
  const Backup = window.MWBackup = {
    make() { const d = {}; Object.keys(localStorage).filter(OK_KEY).forEach(k => { d[k] = localStorage.getItem(k); }); return JSON.stringify({ app: 'MathSphere', kind: 'backup', v: 1, at: new Date().toISOString(), data: d }); },
    read(txt) { let o; try { o = JSON.parse(txt); } catch (e) { return null; } if (!o || o.app !== 'MathSphere' || o.kind !== 'backup' || !o.data || typeof o.data !== 'object') return null;
      const d = {}; for (const k in o.data) if (OK_KEY(k) && typeof o.data[k] === 'string') { try { JSON.parse(o.data[k]); } catch (e) { continue; } d[k] = o.data[k]; }
      let p = null; try { p = JSON.parse(d['mwk.profiles']); } catch (e) {} if (!Array.isArray(p) || !p.length || !p.every(x => x && typeof x.id === 'string' && /^[\w-]{1,60}$/.test(x.id))) return null;
      return { data: d, at: String(o.at || '').slice(0, 10), names: p.map(x => String(x.name || '').slice(0, 30)) }; },
    put(b) { const old = {}; Object.keys(localStorage).filter(OK_KEY).forEach(k => { old[k] = localStorage.getItem(k); });
      try { Object.keys(old).forEach(k => localStorage.removeItem(k)); Object.keys(b.data).forEach(k => localStorage.setItem(k, b.data[k])); return true; }
      catch (e) { try { Object.keys(localStorage).filter(OK_KEY).forEach(k => localStorage.removeItem(k)); Object.keys(old).forEach(k => localStorage.setItem(k, old[k])); } catch (x) {} return false; } }, // storage full: everything goes back as it was
    save() {
      const txt = this.make(), n = new Date(), nm = 'MathSphere-' + n.getFullYear() + '-' + String(n.getMonth() + 1).padStart(2, '0') + '-' + String(n.getDate()).padStart(2, '0') + '.json';
      if (window.AndroidShare && AndroidShare.shareFile) { const u = new TextEncoder().encode(txt); let s = ''; for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode.apply(null, u.subarray(i, i + 8192)); AndroidShare.shareFile(nm, btoa(s), ''); return; }
      const a = el('a'); a.href = URL.createObjectURL(new Blob([txt], { type: 'application/json' })); a.download = nm; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 4000);
    },
    can() { const A = window.AndroidApp; try { return !A || !A.versionCode || A.versionCode() >= 103; } catch (e) { return true; } } // older app versions can only pick pictures
  };
  const set0 = App.showSettings; App.showSettings = function (...a) {
    const r = set0.apply(this, a), body = document.querySelector('#screen-settings .mw-body'); if (!body || body.querySelector('.bk-row')) return r;
    const first = body.querySelector('.mw-btn.danger'), g = first && first.parentNode; if (!g) return r;
    const box = el('div', 'bk-row'), h = el('small', 'mw-set-l', T('نقل البيانات إلى هاتف آخر', 'Move the data to another phone', 'Transférer les données vers un autre téléphone', 'Pasar los datos a otro teléfono', 'Passar os dados para outro telemóvel')); h.append(' '); if (window.MWNew) h.append(MWNew.badge('backup'));
    const out = btn('mw-btn', '⬆ ' + T('احفظ نسخة احتياطية في ملف', 'Save a backup file', 'Enregistrer une sauvegarde', 'Guardar una copia de seguridad', 'Guardar uma cópia de segurança'), () => App.openGate(() => { if (window.MWNew) MWNew.seen('backup'); Backup.save(); }));
    const inp = el('input'); inp.type = 'file'; inp.accept = 'application/json,.json'; inp.hidden = true;
    const msg = el('p', 'adv-note bk-msg', T('في الملف أسماء المستخدمين وتقدمهم وسجل المسائل. احتفظ به عندك، ولا ترسله إلى أحد لا تعرفه.', 'The file holds the users’ names, progress and problem history. Keep it to yourself and do not send it to strangers.', 'Le fichier contient les noms, les progrès et l’historique. Garde-le pour toi et ne l’envoie pas à des inconnus.', 'El archivo contiene los nombres, el progreso y el historial. Guárdalo y no lo envíes a desconocidos.', 'O ficheiro tem os nomes, o progresso e o histórico. Guarda-o e não o envies a desconhecidos.'));
    const inb = btn('mw-btn', '⬇ ' + T('استعد نسخة من ملف', 'Restore from a file', 'Restaurer depuis un fichier', 'Restaurar desde un archivo', 'Restaurar a partir de um ficheiro'), () => { if (!Backup.can()) { msg.textContent = T('تحتاج الاستعادة إلى النسخة 1.9.209 من التطبيق أو أحدث. ثبّتها من «التحقق من التحديثات» في الأسفل.', 'Restoring needs app version 1.9.209 or newer. Install it from “Check for updates” below.', 'La restauration demande la version 1.9.209 ou plus récente. Installe-la avec « Rechercher des mises à jour ».', 'Para restaurar hace falta la versión 1.9.209 o posterior. Instálala con «Buscar actualizaciones».', 'Para restaurar é precisa a versão 1.9.209 ou mais recente. Instala-a em «Procurar atualizações».'); return; } App.openGate(() => inp.click()); });
    inp.onchange = () => { const f = inp.files && inp.files[0]; inp.value = ''; if (!f) return; if (f.size > 12e6) return bad(); f.text().then(t => { const b = Backup.read(t); if (!b) return bad(); confirm(b); }, bad); };
    const bad = () => { msg.textContent = T('هذا الملف ليس نسخة احتياطية من MathSphere، أو أنه تالف. لم يتغيّر شيء.', 'This file is not a MathSphere backup, or it is damaged. Nothing was changed.', 'Ce fichier n’est pas une sauvegarde MathSphere, ou il est abîmé. Rien n’a changé.', 'Este archivo no es una copia de MathSphere o está dañado. No se ha cambiado nada.', 'Este ficheiro não é uma cópia do MathSphere ou está danificado. Nada mudou.'); };
    const confirm = b => { const old = box.querySelector('.bk-ask'); if (old) old.remove(); const w = el('div', 'bk-ask'); w.append(el('p', '', T('نسخة ', 'Backup of ', 'Sauvegarde du ', 'Copia del ', 'Cópia de ') + b.at + ': ' + b.names.join('، ')), el('p', '', T('ستحل محل كل البيانات الموجودة الآن على هذا الهاتف.', 'It will replace all the data now on this phone.', 'Elle remplacera toutes les données de ce téléphone.', 'Sustituirá todos los datos de este teléfono.', 'Vai substituir todos os dados deste telemóvel.')),
      btn('mw-btn gold', T('استبدل البيانات الآن', 'Replace the data now', 'Remplacer maintenant', 'Sustituir ahora', 'Substituir agora'), () => { if (Backup.put(b)) location.reload(); else msg.textContent = T('لم تكفِ مساحة التخزين، فبقيت بياناتك كما هي.', 'There was not enough storage; your data is unchanged.', 'Espace insuffisant ; tes données sont inchangées.', 'No hay espacio suficiente; tus datos no han cambiado.', 'Sem espaço suficiente; os teus dados não mudaram.'); }), btn('mw-btn', T('إلغاء', 'Cancel', 'Annuler', 'Cancelar', 'Cancelar'), () => w.remove())); box.appendChild(w); try { w.scrollIntoView({ block: 'center' }); } catch (e) {} };
    box.append(h, out, inb, inp, msg); g.insertBefore(box, first); return r;
  };
})();
