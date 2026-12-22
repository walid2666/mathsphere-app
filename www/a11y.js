/* Names for the screen reader (TalkBack) on controls that show only an icon, a colour or a field. Found by the robot test (web 313).
   Light by design: runs once shortly after a tap or a screen change, never polls, and only touches controls that still have no name. */
(function () {
  const App = window.App; if (!App) return;
  const LI = () => Math.max(0, ['ar', 'en', 'fr', 'es', 'pt'].indexOf(App.lang));
  const N = {
    back: ['رجوع', 'Back', 'Retour', 'Atrás', 'Voltar'], settings: ['الإعدادات', 'Settings', 'Réglages', 'Ajustes', 'Definições'],
    swap: ['تغيير المستخدم', 'Switch user', "Changer d'utilisateur", 'Cambiar de usuario', 'Mudar de utilizador'], lang: ['اللغة', 'Language', 'Langue', 'Idioma', 'Idioma'],
    colour: ['لون', 'Colour', 'Couleur', 'Color', 'Cor'], size: ['سُمك الخط', 'Line thickness', 'Épaisseur', 'Grosor', 'Espessura'],
    empty: ['خانة فارغة', 'Empty cell', 'Case vide', 'Casilla vacía', 'Casa vazia'], row: ['الصف', 'row', 'ligne', 'fila', 'linha'], col: ['العمود', 'column', 'colonne', 'columna', 'coluna'],
    value: ['القيمة', 'Value', 'Valeur', 'Valor', 'Valor'], choose: ['اختر', 'Choose', 'Choisir', 'Elegir', 'Escolher'], pic: ['رسم توضيحي', 'Diagram', 'Schéma', 'Dibujo', 'Desenho'], close: ['إغلاق', 'Close', 'Fermer', 'Cerrar', 'Fechar']
  };
  const t = k => N[k][LI()];
  const put = (e, s) => { if (s) { e.setAttribute('aria-label', String(s).replace(/\s+/g, ' ').trim().slice(0, 80)); e.dataset.al = LI(); } };
  const mine = e => !e.hasAttribute('aria-label') || (e.dataset.al !== undefined && +e.dataset.al !== LI()); // no name yet, or our own name in the previous language
  const near = e => { // the words beside the control: its row or field title
    const w = e.closest('.mw-field, .mw-set, label, .pl-f'); const s = w && w.querySelector('span, b, small'); if (s && !s.contains(e) && s.textContent.trim()) return s.textContent;
    let p = e.previousElementSibling; while (p) { const x = p.textContent.trim(); if (x && x.length < 60 && !/^(SELECT|INPUT|BUTTON)$/.test(p.tagName)) return x; p = p.previousElementSibling; }
    return '';
  };
  const idx = e => Array.prototype.indexOf.call(e.parentNode.children, e);
  function run() {
    const q = (s, f) => document.querySelectorAll(s).forEach(e => { if (e.offsetParent && mine(e)) f(e); });
    q('.mw-gear', e => put(e, t('settings')));
    q('.bd-c', e => put(e, t('colour') + ' ' + (idx(e) + 1))); q('.mw-col', e => put(e, t('colour') + ' ' + (idx(e) + 1)));
    q('.bd-sz', e => put(e, t('size') + ' ' + (idx(e) + 1)));
    q('.mw-switch', e => { put(e, near(e)); });
    document.querySelectorAll('.mw-switch').forEach(e => { e.setAttribute('role', 'switch'); e.setAttribute('aria-checked', e.classList.contains('on')); });
    document.querySelectorAll('.gm-sc').forEach(e => { const i = idx(e), v = e.textContent.trim(); put(e, (v || t('empty')) + ', ' + t('row') + ' ' + ((i / 9 | 0) + 1) + ', ' + t('col') + ' ' + (i % 9 + 1)); });
    q('input:not([type=hidden]):not([type=file])', e => { if (!e.placeholder && !(e.labels && e.labels.length && e.closest('label').textContent.trim())) put(e, near(e) || t('value')); });
    q('select', e => put(e, near(e) || t('choose')));
    document.querySelectorAll('svg[role=img]:not([aria-label])').forEach(e => { if (!e.querySelector('title')) put(e, t('pic')); });
    // icon buttons that are left: the arrow is "back", otherwise the icon's own meaning
    q('.adv-top > .icon-btn, .mw-head > .mw-ic:first-child:not(.ghost), .gs-back', e => put(e, t('back')));
    q('#screen-home .mw-ic, #screen-profile .mw-ic', e => { if (!e.textContent.trim() && !e.classList.contains('ghost')) put(e, t('swap')); });
    q('.sv-x, .am-x, .cs-x, .gs-x', e => put(e, t('close')));
  }
  let T1 = 0, T2 = 0; const soon = () => { clearTimeout(T1); clearTimeout(T2); T1 = setTimeout(run, 80); T2 = setTimeout(run, 900); };
  document.addEventListener('click', soon, true);
  const show0 = App.show; App.show = function (...a) { const r = show0.apply(this, a); soon(); return r; };
  soon();
})();
