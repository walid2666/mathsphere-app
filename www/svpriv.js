// What leaves the phone holds no personal details that the maths does not need (2027-01-01, review of web 533).
// text(t)  = the text of a problem: whole names saved in the profiles, the saved WhatsApp number, phone numbers, e-mails and links are cut. A single first name stays: «اشترى أحمد ٣ أقلام» is the problem itself.
// note(t)  = what a pupil writes about a solution: every single word of those names goes too, except the first name of the pupil.
// The photo: a switch in «أضف المسألة» lets the pupil cover a name or a number with a finger before the photo is sent. Off at first, remembered on the phone.
(function () {
  'use strict';
  const S = window.Solver; if (!S) return;
  const W = '\\p{L}\\p{M}\\p{N}', D = '[0-9\u0660-\u0669]', esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\s+/g, '\\s+'), tidy = v => typeof v === 'string' ? v.trim().replace(/\s+/g, ' ') : '';
  const people = () => (window.App && (App.profiles && App.profiles.length ? App.profiles : App.profile ? [App.profile] : [])) || [];
  const names = p => [p.father, p.mother, p.teacher, p.schoolName, p.school && p.school.name, p.last, ...(Array.isArray(p.teachers) ? p.teachers.map(t => t && t.n) : [])].map(tidy).filter(Boolean), full = p => [tidy(p.name), tidy(tidy(p.name) + ' ' + tidy(p.last))];
  const cut = (t, l) => { l = [...new Set(l)].sort((a, b) => b.length - a.length); return l.length ? t.replace(new RegExp('(?<![' + W + '])(?:' + l.map(esc).join('|') + ')(?![' + W + '])', 'giu'), '…') : t; };
  const west = s => s.replace(/[\u0660-\u0669]/g, c => c.charCodeAt(0) - 0x660), digits = s => west(String(s == null ? '' : s)).replace(/\D/g, '');
  const LINK = /[^\s@]+@[^\s@]+\.[^\s@]+|https?:\/\/\S+|www\.\S+/g;
  // a number with a country code, or a national one that begins with 0 (a number of a sum never does); 0110101 is binary
  const TEL = new RegExp('(?<![' + W + ')\\].,\u066b\u066c])(?<![\\p{N})\\].,\u066b\u066c]\\s+)(?<!(?<![' + W + '])\\p{L}\\s+)(?:\\+|00|\u0660\u0660)' + D + '(?:[ -]?' + D + '){9,13}(?!' + D + ')|(?<![' + W + '.,\u066b\u066c])[0\u0660][1-9\u0661-\u0669](?:[ -]?' + D + '){7,9}(?![.,\u066b\u066c]?' + D + ')', 'gu');
  const phones = t => { t = t.replace(LINK, '…').replace(TEL, m => /^[01\s-]+$/.test(west(m)) ? m : '…'); for (const p of people()) { const n = digits(p.parentPhone); if (n.length > 7) t = t.replace(new RegExp('(?<!' + D + ')' + [...n].map(c => '[' + c + String.fromCharCode(0x660 + +c) + ']').join('[ -]?') + '(?!' + D + ')', 'g'), '…'); } return t; };
  const text = t => { if (typeof t !== 'string' || t.length < 4) return t; return cut(phones(t), people().flatMap(p => names(p).concat(full(p))).filter(v => /\s/.test(v) && v.length > 5)); };
  const note = t => cut(text(String(t || '')), [window.App && App.profile || {}].flatMap(p => names(p).flatMap(v => [v, ...v.split(' ')]).concat(full(p).filter(v => / /.test(v)))).filter(v => v.length > 2));
  const data = v => typeof v === 'string' ? text(v) : Array.isArray(v) ? v.map(data) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, data(x)])) : v;

  // ---------- covering a part of the photo
  const T = (...a) => a[Math.max(0, ['ar', 'en', 'fr', 'es', 'pt'].indexOf(window.App && App.lang || S.lang || 'ar'))] || a[1];
  const el = (t, c, x) => { const n = document.createElement(t); if (c) n.className = c; if (x != null) n.textContent = x; return n; }, KEY = 'mwk.cover', on = () => localStorage.getItem(KEY) === 'true', done = new WeakSet();
  const css = el('style'); css.textContent = `.sv-cov-row{display:flex;align-items:center;gap:12px;width:100%;min-height:56px;margin-top:12px;padding:10px 16px;border-radius:16px;border:1px solid rgba(217,180,106,.3);background:none;color:var(--mw-ink,#f3eee4);font:inherit;text-align:start}
.sv-cov-row b{display:block;font-size:16px}.sv-cov-row small{display:block;font-size:14px;color:var(--mw-mut,#a9a596)}.sv-cov-row>span{flex:1}.sv-cov-row>i{flex:none;width:46px;height:26px;border-radius:13px;background:#565b68;position:relative}.sv-cov-row>i:after{content:"";position:absolute;top:3px;inset-inline-start:3px;width:20px;height:20px;border-radius:50%;background:#fff}
.sv-cov-row[aria-checked=true]>i{background:#c99332}.sv-cov-row[aria-checked=true]>i:after{inset-inline-start:23px}
.sv-cov{position:fixed;inset:0;z-index:420;display:flex;flex-direction:column;background:#05060a;color:#fff}.sv-cov p{margin:0;padding:calc(12px + env(safe-area-inset-top)) 16px 12px;font-size:16px;line-height:1.5;text-align:center}
.sv-cov .pic{flex:1;min-height:0;display:flex;align-items:center;justify-content:center;padding:0 8px}.sv-cov canvas{max-width:100%;max-height:100%;touch-action:none;border-radius:6px}
.sv-cov .tb{display:flex;gap:10px;padding:12px 12px calc(14px + env(safe-area-inset-bottom))}.sv-cov .tb button{flex:1;min-height:52px;border-radius:14px;border:1.5px solid rgba(255,255,255,.55);background:#171a24;color:#fff;font-family:inherit;font-size:16px;font-weight:700}.sv-cov .tb button.go{flex:1.6;border:0;background:#e2bd6e;color:#1d1607}.sv-cov .tb button:disabled{opacity:.45}`;
  document.head.append(css);
  function row() {
    const b = el('button', 'sv-cov-row'), s = el('span'), h = el('b', '', T('أغطّي اسمي قبل الإرسال', 'Cover my name before sending', 'Cacher mon nom avant l’envoi', 'Tapar mi nombre antes de enviar', 'Tapar o meu nome antes de enviar')); b.type = 'button'; b.setAttribute('role', 'switch'); b.setAttribute('aria-checked', String(on()));
    if (window.MWNew) h.append(' ', MWNew.badge('solvecover')); s.append(h, el('small', '', T('تخفي بإصبعك الاسم أو رقم الهاتف من الصورة', 'Hide a name or phone number in the photo with your finger', 'Masque du doigt un nom ou un numéro sur la photo', 'Oculta con el dedo un nombre o teléfono de la foto', 'Esconde com o dedo um nome ou número na fotografia'))); b.append(s, el('i'));
    b.onclick = () => { const v = !on(); try { localStorage.setItem(KEY, String(v)); } catch (e) {} b.setAttribute('aria-checked', String(v)); if (window.MWNew) MWNew.seen('solvecover'); }; return b;
  }
  // the photo with the covered parts painted over (the covered dots are gone from the file); null = the pupil went back
  const cover = file => new Promise((ok, no) => {
    const url = URL.createObjectURL(file), im = new Image(); im.onerror = () => { URL.revokeObjectURL(url); no(new Error('img')); };
    im.onload = () => {
      const k = Math.min(1, 2576 / Math.max(im.width, im.height)), c = el('canvas'), g = c.getContext('2d'), R = []; c.width = Math.round(im.width * k); c.height = Math.round(im.height * k);
      const v = el('div', 'sv-cov'), pic = el('div', 'pic'), tb = el('div', 'tb'), b = (t, f, cl) => { const n = el('button', cl || '', t); n.type = 'button'; n.onclick = f; tb.append(n); return n; }; v.dir = T('rtl', 'ltr', 'ltr', 'ltr', 'ltr'); v.setAttribute('role', 'dialog'); v.setAttribute('aria-modal', 'true');
      const tip = el('p', '', T('مرّر إصبعك فوق الاسم أو رقم الهاتف لتغطيته، ثم اضغط «إرسال».', 'Drag your finger over the name or phone number to cover it, then tap “Send”.', 'Glisse le doigt sur le nom ou le numéro pour le cacher, puis touche « Envoyer ».', 'Pasa el dedo sobre el nombre o el teléfono para taparlo y toca «Enviar».', 'Passa o dedo sobre o nome ou o número para o tapar e toca em «Enviar».'));
      const draw = () => { g.drawImage(im, 0, 0, c.width, c.height); g.fillStyle = '#111'; R.forEach(r => g.fillRect(Math.min(r[0], r[2]), Math.min(r[1], r[3]), Math.abs(r[2] - r[0]), Math.abs(r[3] - r[1]))); undo.disabled = !R.length; };
      const end = x => { v.remove(); URL.revokeObjectURL(url); if (S._board === me) S._board = null; removeEventListener('keydown', key); c.width = c.height = 0; ok(x); }, me = { close: () => end(null) }, key = e => { if (e.key === 'Escape') end(null); };
      b(T('إلغاء', 'Cancel', 'Annuler', 'Cancelar', 'Cancelar'), () => end(null)); const undo = b(T('تراجع', 'Undo', 'Défaire', 'Deshacer', 'Desfazer'), () => { R.pop(); draw(); }), go = b(T('إرسال', 'Send', 'Envoyer', 'Enviar', 'Enviar'), () => { go.disabled = true; c.toBlob(x => end(x ? new File([x], 'problem.jpg', { type: 'image/jpeg' }) : null), 'image/jpeg', .93); }, 'go');
      let cur = null, id = null; const at = e => { const q = c.getBoundingClientRect(); return [(e.clientX - q.left) * c.width / q.width, (e.clientY - q.top) * c.height / q.height]; }, thick = () => c.width * .035; // a straight swipe along a line of writing covers the line
      c.onpointerdown = e => { if (cur) return; id = e.pointerId; try { c.setPointerCapture(id); } catch (x) {} const [x, y] = at(e); cur = { x, y }; R.push([x, y - thick(), x, y + thick()]); draw(); };
      c.onpointermove = e => { if (!cur || e.pointerId !== id) return; const [x, y] = at(e), h = thick(); R[R.length - 1] = [cur.x, Math.min(cur.y, y) - h, x, Math.max(cur.y, y) + h]; draw(); };
      c.onpointerup = c.onpointercancel = e => { if (!cur || e.pointerId !== id) return; const r = R[R.length - 1]; cur = null; if (Math.abs(r[2] - r[0]) < c.width * .01) R.pop(); draw(); };
      pic.append(c); v.append(tip, pic, tb); document.body.append(v); S._board = me; addEventListener('keydown', key); draw(); go.focus({ preventScroll: true });
    };
    im.src = url;
  });
  const first = (o, k) => { const f = o && o[k]; if (f) o[k] = async function (x, ...a) { if (x instanceof File && x.name !== 'board.jpg' && on() && !done.has(x)) { let y; try { y = await cover(x); } catch (e) { y = x; } if (!y) return; done.add(y); x = y; } return f.call(this, x, ...a); }; };
  first(S, 'solvePhoto'); first(window.Adv, 'homeworkRun');
  const src = S.chooseSource; if (src) S.chooseSource = function () { const r = src.apply(this, arguments), all = [...document.querySelectorAll('.ms-src .ms-src-all')].pop(); if (all) all.after(row()); return r; };
  window.MWPriv = { text, note, data, cover };
})();
