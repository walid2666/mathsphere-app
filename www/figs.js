// Lesson figures: MWFig({w,h,el:[...],cap}) -> <figure> with an SVG drawn from plain numbers and text (no HTML).
(function () {
  var NS = "http://www.w3.org/2000/svg";
  var OK = /^(ax|gr|ln|ln2|ln3|ds|fl|fl2|fl3|dt|dt2|op|lb|lb2|sm|tk|cv|cv2|k[a-z]|x[a-z])$/;
  function n(t, a, c) {
    var e = document.createElementNS(NS, t);
    for (var k in a) e.setAttribute(k, a[k]);
    if (OK.test(c || "")) e.setAttribute("class", c);
    return e;
  }
  window.MWFig = function (f, cap, tx) {
    var fig = document.createElement("figure");
    fig.className = "ls-fig";
    var s = n("svg", { viewBox: "0 0 " + (+f.w || 320) + " " + (+f.h || 180), role: "img" });
    if (cap) s.setAttribute("aria-label", cap);
    // f.m: a queue or a row that is counted from the right in Arabic
    var W = +f.w || 320, el = f.el || [];
    if (f.m && tx && tx({ ar: "1", en: "2" }) === "1") el = el.map(function (e) {
      var o = e.slice(), k = e[0];
      if (k === "l") { o[1] = W - e[1]; o[3] = W - e[3]; }
      else if (k === "c") o[1] = W - e[1];
      else if (k === "p" || k === "y") o[1] = e[1].map(function (v, i) { return i % 2 ? v : W - v; });
      else if (k === "r") o[1] = W - e[1] - e[3];
      else if (k === "t") { o[1] = W - e[1]; o[5] = e[5] === "s" ? "e" : e[5] === "e" ? "s" : e[5]; }
      return o;
    });
    el = el.filter(function (e) { return e[0] !== "t"; }).concat(el.filter(function (e) { return e[0] === "t"; })); // the words lie over the lines
    el.forEach(function (e) {
      var g;
      if (e[0] === "l") g = n("line", { x1: +e[1], y1: +e[2], x2: +e[3], y2: +e[4] }, e[5]);
      else if (e[0] === "p") g = n("polygon", { points: e[1].map(Number).join(" ") }, e[2]);
      else if (e[0] === "y") g = n("polyline", { points: e[1].map(Number).join(" ") }, e[2]);
      else if (e[0] === "c") g = n("circle", { cx: +e[1], cy: +e[2], r: +e[3] }, e[4]);
      else if (e[0] === "r") g = n("rect", { x: +e[1], y: +e[2], width: +e[3], height: +e[4] }, e[5]);
      else if (e[0] === "t") { g = n("text", { x: +e[1], y: +e[2], "text-anchor": e[5] === "s" ? "start" : e[5] === "e" ? "end" : "middle" }, e[4]); g.textContent = typeof e[3] === "string" ? e[3] : tx ? tx(e[3]) : e[3].en; }
      if (g) s.appendChild(g);
    });
    fig.appendChild(s);
    if (cap) { var c = document.createElement("figcaption"); c.dir = "auto"; c.textContent = cap; fig.appendChild(c); }
    return fig;
  };
})();
