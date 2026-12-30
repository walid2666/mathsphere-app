// Lesson notation. MWMat draws [[a,b],[c,d]] as a matrix and |[a,b],[c,d]| as a determinant.
// AB\u20D7 gets an arrow over the letters. x^{n+1} and a_{n} are raised / lowered text; lim{x→2}, Σ{top}{bottom} and ∫{top}{bottom} are drawn with their limits.
// MWPlain(text) gives the same marks as plain text (export files, voice).
// MWArn (Arabic secondary lessons) draws stacked fractions and right-to-left roots, as printed in the ministry books.
(function () {
  var W = "[\\u0621-\\u0652\\u0370-\\u03FF\\u200f\\u00a0°′″₀-₉⁰¹²³⁴-⁹⁻ⁿ0-9\\u202f\\u0660-\\u0669\\u066b.\uE000-\uEFFF]", G = "\\((?:[^()]|\\((?:[^()]|\\((?:[^()]|\\([^()]*\\))*\\))*\\))*\\)", U = "(?:[√∛∜]?" + G + "|\\|[^|=\\n\\u2066-\\u2069]*\\||[√∛∜]?" + W + ")+",
    FR = new RegExp("(" + U + ")\\s*\\/\\s*(" + U + ")"), RT = new RegExp("([√∛∜])(" + G + "|[0-9\\u0660-\\u0669]+(?:[.\\u066b][0-9\\u0660-\\u0669]+)?|\\u200f?[\\u0621-\\u064A\\u0370-\\u03FF][ـ\\u200f]*[²³]?)"),
    TRIG = /جتا|ظتا|قتا/g, WORD = /[\u0621-\u064A]{3,}/;
  var UL = U.split("[\\u0621").join("[A-Za-z⁺ˣᵗ□☐∞!\\u0621"), LTR = false,
    FRL = new RegExp("(" + UL + ")\\s*\\/\\s*(" + UL + ")"), RTL = new RegExp("([√∛∜])(" + G + "|[0-9][0-9\\u202f]*(?:\\.[0-9]+)?|[A-Za-z\\u0370-\\u03FF][²³]?)"), TRIGL = /sin|cos|tan|sec|csc|cot|log|lim/g, WORDL = /[A-Za-z]{3,}/, UNIT = /^\s*(?:k?m|cm|k?g|N|L|[ck]?m[²³])\s*$/;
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
        if (k === "^" || k === "_") { e = part(q[1], k === "^" ? "sup" : "sub", "arn-ex"); if (LTR || /[A-Za-zλθω]/.test(q[1])) e.dir = "ltr"; }
        else if (k === "Σ" || k === "∫") { e = el("span", "arn-lm" + (k === "∫" ? " in" : "")); e.appendChild(part(q[1], "small")); e.appendChild(part(k, "b")); e.appendChild(part(q[2] || "", "small")); [0, 2].forEach(function (j) { if (!/[\u0600-\u06FF]/.test(q[j ? 2 : 1] || "")) e.childNodes[j].dir = "ltr"; }); }
        else { e = el("span", "arn-lm"); e.appendChild(part(k, "span")); e.appendChild(part(q[1], "small")); if (/[A-Za-z]/.test(q[1])) e.lastChild.dir = "ltr"; }
        f.appendChild(e);
      });
      x.replaceWith(f);
    });
  }
  window.MWPlain = function (s) { return typeof s !== "string" || s.indexOf("{") < 0 ? s : s.replace(TK, function (m, k, a, b) { return k === "^" ? (/^\d+$/.test(a) ? a.replace(/\d/g, function (d) { return "⁰¹²³⁴⁵⁶⁷⁸⁹"[d]; }) : "^(" + a + ")") : k === "_" ? (/^\d+$/.test(a) ? a.replace(/\d/g, function (d) { return "₀₁₂₃₄₅₆₇₈₉"[d]; }) : "_" + a) : k + "(" + a + (b ? " , " + b : "") + ")"; }); };
  function el(t, c) { var e = document.createElement(t); if (c) e.className = c; return e; }
  function strip(s) { s = s.trim().replace(/^[\u200f\u00a0]+(?=\()|(\))[\u200f\u00a0]+$/g, "$1"); return new RegExp("^" + G + "$").test(s) ? s.slice(1, -1) : s; }
  function clean(s, u) { if (LTR) s = s.replace(/^(\d[\d.]*)\u00a0[^]*$/, "$1"); return s.replace(LTR && u.indexOf("!") < 0 ? /[.!\u00a0]+$/ : /[.\u00a0]+$/, ""); }
  // a leading minus sign stays on the same line as its fraction or root
  function neg(s, out) { var m = /(^|[\s(=،\[])−$/.exec(s); if (!m) { out.appendChild(document.createTextNode(s)); return out; } out.appendChild(document.createTextNode(s.slice(0, -1))); var w = el("span", "arn-nw"); w.textContent = "−"; out.appendChild(w); return w; }
  function build(s, out) {
    if (LTR) s = s.replace(/\u00a0(?=[□☐])|([□☐])\u00a0/g, "$1 ");
    var i = 0, m;
    while (i < s.length) {
      var r = s.slice(i), f = (LTR ? FRL : FR).exec(r), q = (LTR ? RTL : RT).exec(r), T = LTR ? TRIGL : TRIG, O = LTR ? WORDL : WORD;
      if (f && (/^كم$/.test(f[1].trim()) || LTR && /[\u0621-\u064A][ \u00a0]$/.test(r.slice(0, f.index)) && /[\u0621-\u064A]{3,}$/.test(f[1]) || !IN && UNIT.test(f[1]) || O.test(f[1].replace(T, "").replace(/\([^]*\)/g, "")) || O.test(f[2].replace(T, "").replace(/\([^]*\)/g, "")))) { if (q && q.index < f.index + f[0].length) f = null; else { out.appendChild(document.createTextNode(r.slice(0, f.index + f[0].length))); i += f.index + f[0].length; continue; } }
      if (f && (!q || f.index <= q.index)) {
        var sp = LTR && /^(?:[^]*\d)?\u00a0+(?=\d+$)|^[\uE000-\uEFFF\u00a0]+(?=[^\uE000-\uEFFF\u00a0])/.exec(f[1]), h = neg(r.slice(0, f.index) + (sp ? sp[0] : ""), out);
        var d = clean(f[2], f[1]), b = el("span", LTR ? "arn-fr arn-l" : "arn-fr"), n = el("span"), k = el("span"); build(strip(sp ? f[1].slice(sp[0].length) : f[1]), n); build(strip(d), k); b.appendChild(n); b.appendChild(k); h.appendChild(b); i += f.index + f[0].length - (f[2].length - d.length);
      } else if (q) {
        var j = neg(r.slice(0, q.index), out);
        var t = el("span", LTR ? "arn-rt arn-l" : "arn-rt"), g = el("i"), v = el("span"); g.textContent = q[1]; build(strip(q[2]), v); if (v.querySelector(".arn-fr")) t.className += " arn-tl"; t.appendChild(g); t.appendChild(v); j.appendChild(t); i += q.index + q[0].length;
      } else { out.appendChild(document.createTextNode(r)); break; }
    }
  }
  var MX = /\[(\s*\[[^\[\]]*\](?:\s*[,،]\s*\[[^\[\]]*\])*\s*)\]|\|(\s*\[[^\[\]]*\](?:\s*[,،]\s*\[[^\[\]]*\])+\s*)\||\{(\s*\[[^\[\]]*\](?:\s*[,،]\s*\[[^\[\]]*\])+\s*)\}/;
  // raised, lowered and limit marks that are not part of a fraction
  // exam papers write powers as e^(3x), 10^6, 2^x: give them the braces that MWEx and MWArn draw as raised text
  window.MWPow = function (root) {
    if (!/[\^]|[Σ∫]_\{/.test(root.textContent)) return;
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), l = [], n;
    while ((n = w.nextNode())) if (/[\^]|[Σ∫]_\{/.test(n.data) && !n.parentElement.closest("svg")) l.push(n);
    l.forEach(function (x) {
      x.data = x.data.replace(new RegExp("\\^[\\u2066-\\u2069]*(" + G + ")", "g"), function (m, g) { return "^{" + g.slice(1, -1).replace(/^-/, "−").replace(/[{}]/g, "") + "}"; })
        .replace(/\^([−-]?(?:\d+(?:\.\d+)?|[A-Za-zθλπ\u0621-\u064A](?![A-Za-z\u0621-\u064A])))/g, function (m, g) { return "^{" + g.replace("-", "−") + "}"; })
        .replace(/([Σ∫])_\{([^{}]*)\}\^\{([^{}]*)\}/g, "$1{$3}{$2}");
    });
  };
  window.MWEx = function (root) {
    var tx = root.textContent, w, l = [], n;
    if (/[\^_mاΣ∫]\{/.test(tx)) {
      w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
      while ((n = w.nextNode())) if (n.data.indexOf("{") >= 0 && !n.parentElement.closest("svg")) l.push(n);
      l.forEach(function (x) { x.data = enc(x.data); var p = x.parentNode; dec(p); }); reg = []; l = [];
    }
  };
  // bars and arrows over letters. Inside a bracketed fraction they wait (later) until MWArn has built the fraction
  var DF = /\([^\/]*[\u0304\u0305\u20D7][^\/]*\)\s*\/|\/\s*\([^\/]*[\u0304\u0305\u20D7]/;
  function marks(root, later) {
    var tx = root.textContent, w, n, l = [];
    if (/[\u0304\u0305]/.test(tx)) {
      w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
      while ((n = w.nextNode())) if (/[\u0304\u0305]/.test(n.data) && !n.parentElement.closest("svg") && !(later && DF.test(n.data))) l.push(n);
      l.forEach(function (x) {
        var f = document.createDocumentFragment();
        x.data.split(/((?:[0-9A-Za-z][\u0304\u0305])+)/).forEach(function (t, i) {
          if (i % 2) { var v = el("span", "arn-br"); v.textContent = t.replace(/[\u0304\u0305]/g, ""); f.appendChild(v); } else if (t) f.appendChild(document.createTextNode(t));
        });
        x.replaceWith(f);
      });
      l = [];
    }
    if (tx.indexOf("\u20D7") >= 0) {
      w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
      while ((n = w.nextNode())) if (n.data.indexOf("\u20D7") >= 0 && !n.parentElement.closest("svg") && !(later && DF.test(n.data))) l.push(n);
      l.forEach(function (x) {
        var f = document.createDocumentFragment();
        x.data.split(/((?:[A-Za-z]{1,3}|[\u0621-\u064A]ـ?(?:\u00a0[\u0621-\u064A]ـ?){0,2})[₀-₉]?\u20D7)/).forEach(function (t, i) {
          if (i % 2) { var v = el("span", "arn-vc"); v.textContent = t.slice(0, -1); if (/[A-Za-z]/.test(t) && window.Adv && !window.Adv._arn) v.dir = "ltr"; f.appendChild(v); } else if (t) f.appendChild(document.createTextNode(t));
        });
        x.replaceWith(f);
      });
      l = [];
    }
  }
  window.MWMat = function (root) {
    var tx = root.textContent, w, l = [], n;
    // a bar over digits or a letter (recurring decimals, the mean): drawn as a line, because the combining mark comes from another font
    marks(root, true);
    if (!/[\[|{]\s*\[/.test(tx)) return;
    w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    while ((n = w.nextNode())) if (MX.test(n.data) && !n.parentElement.closest("svg,.arn-mx")) l.push(n);
    l.forEach(function (x) {
      var f = document.createDocumentFragment(), s = x.data, m;
      while ((m = MX.exec(s))) {
        f.appendChild(document.createTextNode(s.slice(0, m.index)));
        var g = el("span", "arn-mx" + (m[1] ? window.MWLsCC === "qa" ? " sq" : "" : m[2] ? " det" : " cs")), rows = (m[1] || m[2] || m[3]).match(/\[[^\[\]]*\]/g).map(function (r) { return r.slice(1, -1).split(/\s*[,،]\s*/); });
        if (m[3]) g.style.setProperty("--n", rows.length); // a rule given in cases: {[x + 1 , x ≤ 2],[6 − x , x > 2]}
        g.style.gridTemplateColumns = "repeat(" + rows[0].length + ",auto)";
        if (window.Adv && !window.Adv._arn) g.dir = "ltr"; // Latin-notation lessons keep the columns in order inside Arabic text
        rows.forEach(function (r) { r.forEach(function (c) { var d = el("span"); d.textContent = c.trim(); g.appendChild(d); }); });
        f.appendChild(g); s = s.slice(m.index + m[0].length);
      }
      f.appendChild(document.createTextNode(s)); x.replaceWith(f);
    });
  };
  // a short expression with a drawn fraction or root stays on one line: broken across lines it reads in the wrong order in Arabic
  var keep = function (f) {
    for (var c = f.firstChild, a = null; c; c = c.nextSibling) {
      if (c.nodeType !== 3) continue;
      if (a) {
        var e = c.data.indexOf("\u2069"); if (e < 0) continue;
        var z = c.splitText(e + 1), s = el("span", "arn-nw"), k = a;
        while (k !== z) { var n = k.nextSibling; s.appendChild(k); k = n; }
        a = null; f.insertBefore(s, z);
        if (s.textContent.length > 34) while (s.firstChild) f.insertBefore(s.firstChild, s);
        else s.style.whiteSpace = "nowrap";
        if (s.textContent.length === 0) s.remove();
        c = z;
      }
      var b = c.data.lastIndexOf("\u2066");
      if (b >= 0 && c.data.indexOf("\u2069", b) < 0) { a = c = c.splitText(b); }
    }
  };
  window.MWArn = function (root, ltr) {
    LTR = !!ltr;
    if (!ltr) root.querySelectorAll(".ls-ln[dir=ltr]").forEach(function (e) { e.dir = "rtl"; });
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), l = [], n;
    while ((n = w.nextNode())) if (/[/√∛∜{]/.test(n.data) && !n.parentElement.closest("svg,.arn-fr,.arn-rt,.ls-kind")) l.push(n);
    l.forEach(function (x) { var f = document.createDocumentFragment(); build(enc(ltr ? x.data.replace(/\u00a0(?=(?:(?:d[xytuv]|sin|cos|tan|sec|csc|cot|ln|log)(?![A-Za-z])|(?:km|cm|mm|m|kg|g|L|mL)[²³]?\/))/g, " ") : x.data), f); dec(f); keep(f); x.replaceWith(f); }); reg = []; LTR = false; marks(root);
  };
})();
// MWExQ turns the engine command of a worked example ("expand (x + 1)^2") into a question a student can read, in Arabic or English.
(function () {
  var SP = "⁰¹²³⁴⁵⁶⁷⁸⁹", M = function (s) { return String(s).replace(/\^(?:\((-?\d+)\)|(-?\d+))/g, function (m, d, c) { return (d || c).replace(/\d/g, function (c) { return SP[c]; }).replace("-", "⁻"); }).replace(/\s*\*\s*(?=[(a-z])/g, "").replace(/\*/g, " × ").replace(/sqrt\(/g, "√(").replace(/exp\(([^()]*)\)/g, "e^{$1}").replace(/^inf$/, "∞").replace(/-/g, "−").replace(/\s*,\s*/g, " , ").trim(); };
  var L = function (s) { return s.split(/\s*,\s*/).join("، "); }, PT = "(\\([^()]*\\))", R = [
    [/^expand (.+)$/, "أوجد مفكوك: $1", "Expand: $1"],
    [/^lim x->(-?\w+) (.+)$/, "أوجد: lim{x → $1} $2", "Find: lim{x → $1} $2"],
    [/^int\((.+), (-?\w+), (-?\w+)\)$/, "أوجد: ∫{$3}{$2} ($1) d@", "Find: ∫{$3}{$2} ($1) d@"],
    [/^pi \* int\((.+), (-?\w+), (-?\w+)\)$/, "أوجد: π ∫{$3}{$2} ($1) d@", "Find: π ∫{$3}{$2} ($1) d@"],
    [/^∫\((.+)\)dx$/, "أوجد: ∫ ($1) dx", "Find: ∫ ($1) dx"], [/^d\/dx\((.+)\)$/, "أوجد مشتقة الدالة: $1", "Differentiate: $1"],
    [/^det (\[\[.+\]\])$/, "أوجد قيمة محدد المصفوفة: $1", "Find the determinant of: $1", 2], [/^inv (\[\[.+\]\])$/, "أوجد معكوس المصفوفة: $1", "Find the inverse of: $1", 2],
    [/^nCr\(5, 2\)\*2\^3\*\(-3\)\^2$/, "احسب: ⁵C₂ × 2³ × (−3)²", "Evaluate: ⁵C₂ × 2³ × (−3)²"],
    [/^solve: (.+)$/, "حل المعادلتين معًا: $1", "Solve together: $1"], [/^(.+), subject (\w)$/, "اجعل $2 موضوع القانون: $1", "Make $2 the subject: $1"],
    [new RegExp("^line perpendicular to (.+) through " + PT + "$"), "أوجد معادلة المستقيم العمودي على $1 والمار بالنقطة $2", "Find the line perpendicular to $1 through $2"],
    [/^factor (\d+)(?: into primes)?$/, "حلّل العدد $1 إلى عوامله الأولية.", "Write $1 as a product of primes."],
    [/^factor (.+)$/, "حلّل تحليلًا كاملًا: $1", "Factorise completely: $1"],
    [/^extrema (.+)$/, "أوجد القيم العظمى والصغرى للمقدار: $1", "Find the maximum and minimum values of: $1"],
    [/^complete square (.+)$/, "أكمل المربع: $1", "Complete the square: $1"],
    [/^compare (.+) and (.+)$/, "قارن بين العددين $1 و $2", "Compare $1 and $2"],
    [new RegExp("^distance " + PT + " " + PT + "$"), "أوجد المسافة بين النقطتين $1 و $2", "Find the distance between the points $1 and $2"],
    [new RegExp("^line " + PT + " m=(\\S+)$"), "أوجد معادلة المستقيم المار بالنقطة $1 وميله $2", "Find the line through $1 with gradient $2"],
    [new RegExp("^line (?:through )?" + PT + "(?: and)? " + PT + "$"), "أوجد معادلة المستقيم المار بالنقطتين $1 و $2", "Find the line through the points $1 and $2"],
    [new RegExp("^slope of " + PT + " and " + PT + "$"), "أوجد ميل المستقيم المار بالنقطتين $1 و $2", "Find the gradient of the line through $1 and $2"],
    [new RegExp("^vectors " + PT + " " + PT + "$"), "المتجهان $1 و $2", "The vectors $1 and $2"],
    [new RegExp("^moment " + PT + " " + PT + "$"), "أوجد عزم القوة $1 المؤثرة في النقطة $2 حول نقطة الأصل", "Find the moment about the origin of the force $1 acting at the point $2"],
    [/^median of (.+)$/, "أوجد الوسيط للقيم: $1", "Find the median of $1", 1], [/^IQR of (.+)$/, "أوجد المدى الربيعي للقيم: $1", "Find the interquartile range of $1", 1],
    [/^gcd\((.+), (.+)\)$/, "أوجد العامل المشترك الأكبر للعددين $1 و $2", "Find the highest common factor of $1 and $2"],
    [/^lcm\((.+), (.+)\)$/, "أوجد المضاعف المشترك الأصغر للعددين $1 و $2", "Find the lowest common multiple of $1 and $2"],
    [/^round\((\d+)\/1000\)\*1000$/, "قرّب العدد $1 لأقرب ألف.", "Round $1 to the nearest thousand."], [/^round\(([\d.]+)\*100\)\/100$/, "قرّب العدد $1 لأقرب جزء من مئة.", "Round $1 to the nearest hundredth."],
    [/^inverse (?:of |f\(x\) = )(.+)$/, "أوجد الدالة العكسية للدالة: $1", "Find the inverse of the function: $1"],
    [/^nth term (.+)$/, "أوجد الحد العام للمتتابعة: $1", "Find the nth term of the sequence $1", 1],
    [/^motion u=(\S+) a=(\S+) t=(\S+)$/, "جسم سرعته الابتدائية $1 م/ث وعجلته $2 م/ث². أوجد سرعته وإزاحته بعد $3 ث.", "A body has initial velocity $1 m/s and acceleration $2 m/s². Find its velocity and displacement after $3 s."],
    [/^forces (\S+)@(\S+) (\S+)@(\S+)$/, "أوجد محصلة قوتين مقدارهما $1 و $3 تصنعان مع محور السينات $2° و $4°", "Find the resultant of forces $1 and $3 at $2° and $4° to the x-axis"],
    [/^triangle a=(\S+) b=(\S+) C=(\S+)$/, "حل المثلث الذي فيه ضلعان طولاهما $1 و $2 وقياس الزاوية المحصورة بينهما $3°", "Solve the triangle with sides $1 and $2 and included angle $3°"],
    [/^triangle a=(\S+) A=(\S+) B=(\S+)$/, "حل المثلث الذي فيه زاويتان قياساهما $2° و $3°، والضلع المقابل للأولى طوله $1", "Solve the triangle with angles $2° and $3°, where the side opposite the first is $1"],
    [/^(.+) cars needed$/, "كم سيارة نحتاج؟ $1", "How many cars are needed? $1"],
    [/^divide (\d+) by (\d+) with remainder$/, "اقسم $1 على $2 واكتب الباقي.", "Divide $1 by $2 and give the remainder."],
    [/^value of digit (\d) in (\d+)$/, "ما القيمة المكانية للرقم $1 في العدد $2؟", "What is the value of the digit $1 in $2?"],
    [/^(?:hour hand after 8, minute hand on 5)$/, "عقرب الساعات بعد 8 بقليل وعقرب الدقائق على 5. كم الساعة؟", "The hour hand is just after 8 and the minute hand is on 5. What time is it?"],
    [/^short hand between 4 and 5, long hand 6$/, "العقرب القصير بين 4 و 5 والعقرب الطويل على 6. كم الساعة؟", "The short hand is between 4 and 5 and the long hand is on 6. What time is it?"],
    [/^short hand 7, long hand 12$/, "العقرب القصير على 7 والعقرب الطويل على 12. كم الساعة؟", "The short hand is on 7 and the long hand is on 12. What time is it?"],
    [/^line of 7, 3rd from front → from back$/, "صف فيه 7 أطفال، وطفل هو الثالث من الأمام. ما ترتيبه من الخلف؟", "There are 7 children in a line and one is 3rd from the front. What is the place from the back?"],
    [/^trace the face of a can$/, "ما الشكل الذي نحصل عليه عندما نرسم حول قاعدة علبة أسطوانية؟", "Which shape do we get by drawing around the bottom of a can?"],
    [/^Rotate \(3, 1\) about the origin by 90°$/, "أوجد صورة النقطة (3 , 1) بالدوران حول نقطة الأصل بزاوية 90°", "Rotate (3, 1) about the origin by 90°"],
    [/^Enlarge \(4, 2\) centre \(0,0\) scale -1\/2$/, "أوجد صورة النقطة (4 , 2) بالتمدد الذي مركزه نقطة الأصل ومعامله −1/2", "Enlarge (4, 2), centre the origin, scale factor −1/2"],
    [/^tangent to y = (.+) at x = (\S+)$/, "أوجد معادلة المماس للمنحنى y = $1 عند x = $2", "Find the tangent to y = $1 at x = $2"],
    [/^y = (.+) vertex$/, "أوجد رأس منحنى الدالة y = $1", "Find the vertex of y = $1"]];
  window.MWExQ = function (q, ar) {
    for (var i = 0; i < R.length; i++) { var r = R[i], m = r[0].exec(q); if (m) return (ar ? r[1] : r[2]).replace(/\$(\d)/g, function (z, k) { return r[3] === 2 ? m[k].replace(/-/g, "−") : r[3] ? (ar ? m[k].split(/\s*,\s*/).join(" ، ") : m[k]) : M(m[k]); }).replace("d@", /\bt\b|\dt/.test(q) ? "dt" : "dx"); }
    return null;
  };
})();

// Book digits at run time (MWNt): Saudi and Kuwait primary and intermediate books print ٣٢١ digits and Arabic letters.
// Their lesson and exam text is stored that way; this covers what the app draws itself while such a lesson or exam is open:
// question numbers, marks and the labs inside the lesson. The step-by-step solver screen draws handwriting and is left alone. One observer, only while needed.
(function () {
  var on = false, obs = null;
  var LO = { x: "س", y: "ص", z: "ع", a: "أ", b: "ب", c: "جـ", d: "د", k: "ك", m: "م", n: "ن", t: "ت", h: "ع", w: "ض", l: "ل", r: "نق", s: "ش", p: "ق", q: "ط", u: "ث", v: "ذ", e: "هـ", f: "د", g: "هـ" };
  function dig(s) { return s.replace(/3D|[0-9]/g, function (d) { return d === "3D" ? d : "٠١٢٣٤٥٦٧٨٩"[d]; }).replace(/([٠-٩])\.(?=[٠-٩])/g, "$1٫").replace(/%/g, "٪"); }
  function let1(s) { return s.replace(/[A-Za-z]+/g, function (w) { return /^[a-z]{1,2}$/.test(w) ? w.split("").map(function (c) { return LO[c] || c; }).join("\u00a0") : w; }); }
  function live(p) {
    if (!on) return 0;
    var a = p.closest("#screen-adv"); if (!a || !a.querySelector(".ls-arn, .ls-sec")) return 0;
    return 2;
  }
  function fix(n) {
    var p = n.parentElement, s = n.data; if (!p || !/[0-9%]|[a-z]/.test(s) || /^(SCRIPT|STYLE|TEXTAREA|INPUT|SELECT|OPTION)$/.test(p.tagName) || p.isContentEditable) return;
    var k = live(p); if (!k || /[A-Za-z]{3,}/.test(s)) return;
    var t = dig(k === 2 && !/[A-Za-z]{3,}/.test(s) && !p.closest("button") ? let1(s) : s);
    if (t !== s) n.data = t;
  }
  function scan(r) { var w = document.createTreeWalker(r, NodeFilter.SHOW_TEXT), l = [], n; while ((n = w.nextNode())) l.push(n); l.forEach(fix); }
  function watch() {
    if (!on) { if (obs) obs.disconnect(); return; }
    if (!obs) obs = new MutationObserver(function (ms) { ms.forEach(function (m) { if (m.type === "characterData") fix(m.target); else m.addedNodes.forEach(function (x) { if (x.nodeType === 3) fix(x); else if (x.nodeType === 1) scan(x); }); }); });
    obs.disconnect();
    obs.observe(document.body, { subtree: true, childList: true, characterData: true });
    setTimeout(function () { document.querySelectorAll("#screen-adv").forEach(scan); }, 0);
  }
  window.MWNt = function (v) { on = !!v; watch(); };
  // The step-by-step solver opened from such a lesson: its result is rewritten before it is drawn (the screen writes glyph by glyph,
  // so the text cannot be changed afterwards). Only the Arabic solution; the typed question and the history stay as typed.
  var next = false, sol = false, pend = false, memo = new WeakMap(), FN = { sin: "جا", cos: "جتا", tan: "ظا", sqrt: "√", or: "أو", and: "و" };
  function tr(s) {
    if (typeof s !== "string" || !/[0-9A-Za-z%→⇒]/.test(s)) return s;
    return dig(s.replace(/[A-Za-z]+/g, function (w) { return FN[w] || (/^[a-z]{1,2}$/.test(w) ? w.split("").map(function (c) { return LO[c] || c; }).join("\u00a0") : w); }))
      .replace(/→/g, "\uE102").replace(/←/g, "→").replace(/\uE102/g, "←").replace(/⇒/g, "⇐").replace(/⟶/g, "⟵").replace(/⟹/g, "⟸").replace(/\s?,(\s|$)/g, " ،$1").replace(/([\u0660-\u0669]) (?=[\u0660-\u0669]+\/[\u0660-\u0669])/g, "$1\u00a0");
  }
  // Small raised and lowered digits: Unicode has no Arabic-Indic superscripts, so after the screen is built each one is swapped,
  // glyph for glyph, for the Arabic digit in a small raised or lowered span. Nothing else in the drawing is touched.
  var SUP = "⁰¹²³⁴⁵⁶⁷⁸⁹", SUB = "₀₁₂₃₄₅₆₇₈₉", SRE = /[⁰¹²³⁴⁵⁶⁷⁸⁹₀₁₂₃₄₅₆₇₈₉⁻⁺]/, cur = false;
  function small(ch) {
    var i = SUP.indexOf(ch), k = "nt-sup";
    if (i < 0) { i = SUB.indexOf(ch); k = "nt-sub"; }
    if (i < 0) { if (ch === "⁻") return ["−", "nt-sup"]; if (ch === "⁺") return ["+", "nt-sup"]; return null; }
    return [String.fromCharCode(0x660 + i), k];
  }
  function sups(root) {
    if (!root) return;
    var w = document.createTreeWalker(root, 4, null), n, L = [];
    while ((n = w.nextNode())) if (SRE.test(n.nodeValue)) L.push(n);
    L.forEach(function (t) {
      var p = t.parentNode, v = t.nodeValue, one;
      if (!p || p.closest("canvas, button, textarea, input")) return;
      if (p.classList && p.classList.contains("hc") && v.length === 1 && (one = small(v))) { t.nodeValue = one[0]; p.classList.add(one[1]); return; }
      var f = document.createDocumentFragment(), buf = "";
      v.split("").forEach(function (ch) {
        var o = small(ch);
        if (!o) { buf += ch; return; }
        if (buf) { f.appendChild(document.createTextNode(buf)); buf = ""; }
        var sp = document.createElement("span"); sp.className = o[1]; sp.textContent = o[0]; f.appendChild(sp);
      });
      if (buf) f.appendChild(document.createTextNode(buf));
      p.replaceChild(f, t);
    });
  }
  // Numbers on the graph axes: the canvas text call is wrapped for this one drawing; a minus goes to the right of its number.
  window.MWNt.ctx = function (u) {
    if (!cur || !u || u._nt) return; u._nt = 1;
    var ft = u.fillText;
    u.fillText = function (t, x, y, m) {
      t = String(t); if (/^-?[0-9.]+$/.test(t)) t = dig(t.replace(/^-/, "")) + (t[0] === "-" ? "−" : "");
      return m === undefined ? ft.call(u, t, x, y) : ft.call(u, t, x, y, m);
    };
  };
  window.MWNt.step = function () { next = on; };
  // Copy, share and file export use the same rewritten result, without changing what is on the screen.
  window.MWNt.exp = function (e, lang) { var c = cur, r = window.MWNt.sol(e, lang); cur = c; return r; };
  window.MWNt.solver = function () { sol = next; next = false; };
  window.MWNt.sol = function (e, lang) {
    cur = false;
    if (!sol || lang !== "ar" || !e || e.error || e.kind === "error") return e;
    if (Array.isArray(e.multi)) { var mh = memo.get(e); if (!mh) { mh = Object.assign({}, e, { multi: e.multi.map(function (x) { return window.MWNt.sol(x, lang); }) }); memo.set(e, mh); } return mh; }
    if (!Array.isArray(e.steps)) return e;
    var pq = String(e.problem || ''); if (e.photo && ((window.MWMx && window.MWMx.latin(pq)) || (/[0-9]/.test(pq) && !/[٠-٩]/.test(pq)))) return e; // the sheet's own x, y and 0-9 stay
    cur = true; if (!pend) { pend = true; setTimeout(function () { pend = false; if (cur && window.Solver) sups(window.Solver.out); }, 0); }
    if (e._nt) return e; var h = memo.get(e); if (h) return h;
    var c = Object.assign({}, e); ["problem", "given", "required", "construction"].forEach(function (k) { if (typeof e[k] === "string") c[k] = tr(e[k]); }); if (e.photo && typeof e.label === "string") c.label = dig(e.label); c.answer = tr(String(e.answer == null ? "" : e.answer)).replace(/(\S) {3}(?=\S)/g, "$1 ،  "); c.steps = e.steps.map(function (x) { var y = Object.assign({}, x); if (x.t) y.t = tr(x.t); if (x.m) y.m = tr(x.m); return y; }); var ob = function (o, L) { var y = Object.assign({}, o); L.forEach(function (k) { if (typeof y[k] === "string") y[k] = tr(y[k]); }); return y; }; if (e.warn) c.warn = ob(e.warn, ["t", "a"]); var ow = function (o) { var y = ob(o, ["n", "v"]); if (o.rows) y.rows = o.rows.map(ow); return y; }; if (typeof e.base === "string") c.base = tr(e.base); if (e.items) c.items = e.items.map(ow); if (e.cases) c.cases = e.cases.map(function (q) { var y = ob(q, ["title", "say", "note"]); y.steps = (q.steps || []).map(function (x) { return ob(x, ["t", "m"]); }); y.res = (q.res || []).map(ow); return y; });
    if (e.graph && Array.isArray(e.graph.fns)) c.graph = Object.assign({}, e.graph, { fns: e.graph.fns.map(function (f) { return Object.assign({}, f, { label: tr(f.label) }); }) });
    c._nt = 1; memo.set(e, c); return c;
  };
})();
