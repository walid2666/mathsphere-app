// MWPlain(text): the marks that lessons write with braces (x^{n+1}, a_{n}, lim{x→2}, Σ{top}{bottom}) as plain text, for the export files and the voice.
(function () {
  var TK = /(\^|_|lim|نهــا|Σ|∫)\{([^{}]*)\}(?:\{([^{}]*)\})?/g;
  window.MWPlain = function (s) { return typeof s !== "string" || s.indexOf("{") < 0 ? s : s.replace(TK, function (m, k, a, b) { return k === "^" ? (/^\d+$/.test(a) ? a.replace(/\d/g, function (d) { return "⁰¹²³⁴⁵⁶⁷⁸⁹"[d]; }) : "^(" + a + ")") : k === "_" ? (/^\d+$/.test(a) ? a.replace(/\d/g, function (d) { return "₀₁₂₃₄₅₆₇₈₉"[d]; }) : "_" + a) : k + "(" + a + (b ? " , " + b : "") + ")"; }); };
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
    if (!cur && !typed || !u || u._nt) return; u._nt = 1;
    var ft = u.fillText, own = typed;
    u.fillText = function (t, x, y, m) {
      t = String(t); if (own) t = window.MWArk.axis(t); else if (/^-?[0-9.]+$/.test(t)) t = dig(t.replace(/^-/, "")) + (t[0] === "-" ? "−" : "");
      return m === undefined ? ft.call(u, t, x, y) : ft.call(u, t, x, y, m);
    };
  };
  window.MWNt.step = function () { next = on; };
  // Copy, share and file export use the same rewritten result, without changing what is on the screen.
  window.MWNt.exp = function (e, lang) { var c = cur, d = typed, r = window.MWNt.sol(e, lang); cur = c; typed = d; return r; };
  window.MWNt.solver = function () { sol = next; next = false; };
  // the solution as it is shown: a problem typed in Arabic signs (e._ar, svar.js) in the same signs, one opened from a lesson in the signs of its book
  var typed = false; // the page is written in the digits the pupil typed
  window.MWNt.sol = function (e, lang) {
    cur = typed = false;
    if (e && (e._ar || e._arx)) { if (lang !== "ar" || e.error || e.kind === "error") return e; typed = !!(e._ar || e._arx).d; return window.MWArk.show(e); }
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
