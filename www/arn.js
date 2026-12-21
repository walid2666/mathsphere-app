// Lesson notation. MWMat draws [[a,b],[c,d]] as a matrix and |[a,b],[c,d]| as a determinant.
// AB\u20D7 gets an arrow over the letters. x^{n+1} and a_{n} are raised / lowered text; lim{x→2}, Σ{top}{bottom} and ∫{top}{bottom} are drawn with their limits.
// MWPlain(text) gives the same marks as plain text (export files, voice).
// MWArn (Arabic secondary lessons) draws stacked fractions and right-to-left roots, as printed in the ministry books.
(function () {
  var W = "[\\u0621-\\u0652\\u0370-\\u03FF\\u200f\\u00a0°′″₀-₉⁰¹²³⁴-⁹⁻ⁿ0-9.\uE000-\uEFFF]", G = "\\((?:[^()]|\\((?:[^()]|\\([^()]*\\))*\\))*\\)", U = "(?:[√∛]?" + G + "|\\|[^|]*\\||[√∛]?" + W + ")+",
    FR = new RegExp("(" + U + ")\\s*\\/\\s*(" + U + ")"), RT = new RegExp("([√∛])(" + G + "|[0-9]+(?:\\.[0-9]+)?|\\u200f?[\\u0621-\\u064A\\u0370-\\u03FF][ـ\\u200f]*[²³]?)"),
    TRIG = /جتا|ظتا|قتا/g, WORD = /[\u0621-\u064A]{3,}/;
  var UL = U.split("[\\u0621").join("[A-Za-z\\u0621"), LTR = false,
    FRL = new RegExp("(" + UL + ")\\s*\\/\\s*(" + UL + ")"), RTL = new RegExp("([√∛])(" + G + "|[0-9]+(?:\\.[0-9]+)?|[A-Za-z\\u0370-\\u03FF][²³]?)"), TRIGL = /sin|cos|tan|sec|csc|cot|log|lim/g, WORDL = /[A-Za-z]{3,}/, UNIT = /^\s*(?:k?m|cm|k?g|N|L)\s*$/;
  // marks written with braces become one private character while fractions are being built, then real elements
  var TK = /(\^|_|lim|نهــا|Σ|∫)\{([^{}]*)\}(?:\{([^{}]*)\})?/g, reg = [], IN = 0;
  function enc(s) { return s.replace(TK, function (m, k, a, b) { reg.push([k, a, b]); return String.fromCharCode(0xE000 + reg.length - 1); }); }
  function part(s, tag, c) { var e = el(tag, c), o = LTR; if (/[A-Za-z]/.test(s)) LTR = true; IN++; build(s, e); IN--; LTR = o; return e; }
  function dec(root) {
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), l = [], n;
    while ((n = w.nextNode())) if (/[\uE000-\uEFFF]/.test(n.data)) l.push(n);
    l.forEach(function (x) {
      var f = document.createDocumentFragment();
      x.data.split(/([\uE000-\uEFFF])/).forEach(function (t, i) {
        if (!(i % 2)) { if (t) f.appendChild(document.createTextNode(t)); return; }
        var q = reg[t.charCodeAt(0) - 0xE000], k = q[0], e;
        if (k === "^" || k === "_") e = part(q[1], k === "^" ? "sup" : "sub", "arn-ex");
        else if (k === "Σ" || k === "∫") { e = el("span", "arn-lm" + (k === "∫" ? " in" : "")); e.appendChild(part(q[1], "small")); e.appendChild(part(k, "b")); e.appendChild(part(q[2] || "", "small")); }
        else { e = el("span", "arn-lm"); e.appendChild(part(k, "span")); e.appendChild(part(q[1], "small")); }
        f.appendChild(e);
      });
      x.replaceWith(f);
    });
  }
  window.MWPlain = function (s) { return typeof s !== "string" || s.indexOf("{") < 0 ? s : s.replace(TK, function (m, k, a, b) { return k === "^" ? (/^\d+$/.test(a) ? a.replace(/\d/g, function (d) { return "⁰¹²³⁴⁵⁶⁷⁸⁹"[d]; }) : "^(" + a + ")") : k === "_" ? (/^\d+$/.test(a) ? a.replace(/\d/g, function (d) { return "₀₁₂₃₄₅₆₇₈₉"[d]; }) : "_" + a) : k + "(" + a + (b ? " , " + b : "") + ")"; }); };
  function el(t, c) { var e = document.createElement(t); if (c) e.className = c; return e; }
  function strip(s) { s = s.trim().replace(/^[\u200f\u00a0]+(?=\()|(\))[\u200f\u00a0]+$/g, "$1"); return new RegExp("^" + G + "$").test(s) ? s.slice(1, -1) : s; }
  function clean(s) { return s.replace(/[.\u00a0]+$/, ""); }
  // a leading minus sign stays on the same line as its fraction or root
  function neg(s, out) { var m = /(^|[\s(=،\[])−$/.exec(s); if (!m) { out.appendChild(document.createTextNode(s)); return out; } out.appendChild(document.createTextNode(s.slice(0, -1))); var w = el("span", "arn-nw"); w.textContent = "−"; out.appendChild(w); return w; }
  function build(s, out) {
    var i = 0, m;
    while (i < s.length) {
      var r = s.slice(i), f = (LTR ? FRL : FR).exec(r), q = (LTR ? RTL : RT).exec(r), T = LTR ? TRIGL : TRIG, O = LTR ? WORDL : WORD;
      if (f && (/^كم$/.test(f[1].trim()) || !IN && UNIT.test(f[1]) || O.test(f[1].replace(T, "").replace(/\([^]*\)/g, "")) || O.test(f[2].replace(T, "").replace(/\([^]*\)/g, "")))) { if (q && q.index < f.index + f[0].length) f = null; else { out.appendChild(document.createTextNode(r.slice(0, f.index + f[0].length))); i += f.index + f[0].length; continue; } }
      if (f && (!q || f.index <= q.index)) {
        var h = neg(r.slice(0, f.index), out);
        var d = clean(f[2]), b = el("span", LTR ? "arn-fr arn-l" : "arn-fr"), n = el("span"), k = el("span"); build(strip(f[1]), n); build(strip(d), k); b.appendChild(n); b.appendChild(k); h.appendChild(b); i += f.index + f[0].length - (f[2].length - d.length);
      } else if (q) {
        var j = neg(r.slice(0, q.index), out);
        var t = el("span", LTR ? "arn-rt arn-l" : "arn-rt"), g = el("i"), v = el("span"); g.textContent = q[1]; build(strip(q[2]), v); if (v.querySelector(".arn-fr")) t.className += " arn-tl"; t.appendChild(g); t.appendChild(v); j.appendChild(t); i += q.index + q[0].length;
      } else { out.appendChild(document.createTextNode(r)); break; }
    }
  }
  var MX = /\[(\s*\[[^\[\]]*\](?:\s*[,،]\s*\[[^\[\]]*\])*\s*)\]|\|(\s*\[[^\[\]]*\](?:\s*[,،]\s*\[[^\[\]]*\])+\s*)\|/;
  // raised, lowered and limit marks that are not part of a fraction
  window.MWEx = function (root) {
    var tx = root.textContent, w, l = [], n;
    if (/[\^_mاΣ∫]\{/.test(tx)) {
      w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
      while ((n = w.nextNode())) if (n.data.indexOf("{") >= 0 && !n.parentElement.closest("svg")) l.push(n);
      l.forEach(function (x) { x.data = enc(x.data); var p = x.parentNode; dec(p); }); reg = []; l = [];
    }
  };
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
  window.MWArn = function (root, ltr) {
    LTR = !!ltr;
    if (!ltr) root.querySelectorAll(".ls-ln[dir=ltr]").forEach(function (e) { e.dir = "rtl"; });
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), l = [], n;
    while ((n = w.nextNode())) if (/[/√∛{]/.test(n.data) && !n.parentElement.closest("svg,.arn-fr,.arn-rt")) l.push(n);
    l.forEach(function (x) { var f = document.createDocumentFragment(); build(enc(x.data), f); dec(f); x.replaceWith(f); }); reg = []; LTR = false;
  };
})();
