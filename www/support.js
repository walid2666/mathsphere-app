/* THE ONE SETTING for the support address (Walid creates the email). While it is empty, the «report an error» buttons do not exist anywhere,
   and the privacy page keeps its general contact line. Writing the address here turns on: the buttons (report.js), their Help entry,
   and the address + the paragraph about reports in privacy.html and terms.html. Nothing else has to change. */
window.MWSupport = { mail: 'support@nilenation.com' };
(function () { // the published pages (privacy.html, terms.html)
  var m = window.MWSupport.mail; if (!m) return;
  function run() {
    var i, a, n = document.querySelectorAll('[data-support]');
    for (i = 0; i < n.length; i++) { a = document.createElement('a'); a.href = 'mailto:' + m; a.textContent = m; a.dir = 'ltr'; n[i].textContent = ''; n[i].appendChild(a); }
    n = document.querySelectorAll('.report-info'); for (i = 0; i < n.length; i++) n[i].hidden = false;
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run); else run();
})();
