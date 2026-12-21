// Lesson notation. MWMat draws [[a,b],[c,d]] as a matrix and |[a,b],[c,d]| as a determinant.
// AB\u20D7 gets an arrow over the letters.
// MWArn (Arabic secondary lessons) draws stacked fractions and right-to-left roots, as printed in the ministry books.
(function () {
  var W = "[\\u0621-\\u0652\\u0370-\\u03FF\\u200f\\u00a0°′″₀-₉⁰¹²³⁴-⁹⁻ⁿ0-9.]", G = "\\((?:[^()]|\\((?:[^()]|\\([^()]*\\))*\\))*\\)", U = "(?:[√∛]?" + G + "|\\|[^|]*\\||[√∛]?" + W + ")+",
    FR = new RegExp("(" + U + ")\\s*\\/\\s*(" + U + ")"), RT = new RegExp("([√∛])(" + G + "|[0-9]+(?:\\.[0-9]+)?|\\u200f?[\\u0621-\\u064A\\u0370-\\u03FF][ـ\\u200f]*[²³]?)"),
    TRIG = /جتا|ظتا|قتا/g, WORD = /[\u0621-\u064A]{3,}/;
  function el(t, c) { var e = document.createElement(t); if (c) e.className = c; return e; }
  function strip(s) { s = s.trim().replace(/^[\u200f\u00a0]+(?=\()|(\))[\u200f\u00a0]+$/g, "$1"); return new RegExp("^" + G + "$").test(s) ? s.slice(1, -1) : s; }
  function clean(s) { return s.replace(/[.\u00a0]+$/, ""); }
  // a leading minus sign stays on the same line as its fraction or root
  function neg(s, out) { var m = /(^|[\s(=،\[])−$/.exec(s); if (!m) { out.appendChild(document.createTextNode(s)); return out; } out.appendChild(document.createTextNode(s.slice(0, -1))); var w = el("span", "arn-nw"); w.textContent = "−"; out.appendChild(w); return w; }
  function build(s, out) {
    var i = 0, m;
    while (i < s.length) {
      var r = s.slice(i), f = FR.exec(r), q = RT.exec(r);
      if (f && (/^كم$/.test(f[1].trim()) || WORD.test(f[1].replace(TRIG, "").replace(/\([^]*\)/g, "")) || WORD.test(f[2].replace(TRIG, "").replace(/\([^]*\)/g, "")))) { if (q && q.index < f.index + f[0].length) f = null; else { out.appendChild(document.createTextNode(r.slice(0, f.index + f[0].length))); i += f.index + f[0].length; continue; } }
      if (f && (!q || f.index <= q.index)) {
        var h = neg(r.slice(0, f.index), out);
        var d = clean(f[2]), b = el("span", "arn-fr"), n = el("span"), k = el("span"); build(strip(f[1]), n); build(strip(d), k); b.appendChild(n); b.appendChild(k); h.appendChild(b); i += f.index + f[0].length - (f[2].length - d.length);
      } else if (q) {
        var j = neg(r.slice(0, q.index), out);
        var t = el("span", "arn-rt"), g = el("i"), v = el("span"); g.textContent = q[1]; build(strip(q[2]), v); t.appendChild(g); t.appendChild(v); j.appendChild(t); i += q.index + q[0].length;
      } else { out.appendChild(document.createTextNode(r)); break; }
    }
  }
  var MX = /\[(\s*\[[^\[\]]*\](?:\s*[,،]\s*\[[^\[\]]*\])*\s*)\]|\|(\s*\[[^\[\]]*\](?:\s*[,،]\s*\[[^\[\]]*\])+\s*)\|/;
  window.MWMat = function (root) {
    var tx = root.textContent, w, l = [], n;
    if (tx.indexOf("\u20D7") >= 0) {
      w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
      while ((n = w.nextNode())) if (n.data.indexOf("\u20D7") >= 0 && !n.parentElement.closest("svg")) l.push(n);
      l.forEach(function (x) {
        var f = document.createDocumentFragment();
        x.data.split(/((?:[A-Za-z]{1,3}|[\u0621-\u064A]ـ?(?:\u00a0[\u0621-\u064A]ـ?){0,2})[₀-₉]?\u20D7)/).forEach(function (t, i) {
          if (i % 2) { var v = el("span", "arn-vc"); v.textContent = t.slice(0, -1); f.appendChild(v); } else if (t) f.appendChild(document.createTextNode(t));
        });
        x.replaceWith(f);
      });
      l = [];
    }
    if (!/[\[|]\s*\[/.test(tx)) return;
    w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    while ((n = w.nextNode())) if (MX.test(n.data) && !n.parentElement.closest("svg,.arn-mx")) l.push(n);
    l.forEach(function (x) {
      var f = document.createDocumentFragment(), s = x.data, m;
      while ((m = MX.exec(s))) {
        f.appendChild(document.createTextNode(s.slice(0, m.index)));
        var g = el("span", "arn-mx" + (m[1] ? "" : " det")), rows = (m[1] || m[2]).match(/\[[^\[\]]*\]/g).map(function (r) { return r.slice(1, -1).split(/\s*[,،]\s*/); });
        g.style.gridTemplateColumns = "repeat(" + rows[0].length + ",auto)";
        rows.forEach(function (r) { r.forEach(function (c) { var d = el("span"); d.textContent = c.trim(); g.appendChild(d); }); });
        f.appendChild(g); s = s.slice(m.index + m[0].length);
      }
      f.appendChild(document.createTextNode(s)); x.replaceWith(f);
    });
  };
  window.MWArn = function (root) {
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), l = [], n;
    while ((n = w.nextNode())) if (/[/√∛]/.test(n.data) && !n.parentElement.closest("svg,.arn-fr,.arn-rt")) l.push(n);
    l.forEach(function (x) { var f = document.createDocumentFragment(); build(x.data, f); x.replaceWith(f); });
  };
})();
