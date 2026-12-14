/* MathSphere: the school on a satellite map, inside the app (no Maps app).
   A small slippy map: Esri World Imagery tiles, drag to move, pinch / double-tap / + − to zoom,
   a gold pin with the school's name. Needs internet; says so when the tiles can't load. */
(function () {
  const TILE = 256, MAXZ = 19, MINZ = 3;
  const URL = (z, x, y) => `https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/${z}/${y}/${x}`;
  const LBL = (z, x, y) => `https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/${z}/${y}/${x}`;
  const px = (lat, lon, z) => { const n = TILE * 2 ** z, s = Math.sin(lat * Math.PI / 180); return [(lon + 180) / 360 * n, (0.5 - Math.log((1 + s) / (1 - s)) / (4 * Math.PI)) * n]; };
  const h = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };

  function open(o) {
    close();
    const ar = (o.lang || 'ar') === 'ar', T = (a, e) => ar ? a : e;
    const ov = h('div', 'mwm-ov'); ov.dir = ar ? 'rtl' : 'ltr';
    const head = h('header', 'mwm-head');
    const back = h('button', 'mwm-back', ar ? '›' : '‹'); back.type = 'button'; back.setAttribute('aria-label', T('رجوع', 'Back')); back.onclick = close;
    const tt = h('div', 'mwm-tt'); tt.append(h('b', '', o.name || ''), h('small', '', o.sub || ''));
    head.append(back, tt); ov.appendChild(head);
    const stage = h('div', 'mwm-stage'); ov.appendChild(stage);
    document.body.appendChild(ov); MWMap.view = ov;

    if (typeof o.lat !== 'number' || typeof o.lon !== 'number') {
      const m = h('div', 'mwm-msg'); m.append(h('b', '', '📍 ' + T('الموقع الدقيق لهذه المدرسة غير مسجَّل بعد', "We don't have this school's exact spot yet")), h('p', '', T('اختر مدرستك من الاقتراحات أثناء كتابة اسمها لتظهر على الخريطة. المدارس المعروف موقعها تظهر بدبوس على صورة القمر الصناعي.', 'Pick your school from the suggestions while typing its name. Schools with a known spot show with a pin on the satellite view.')));
      stage.appendChild(m); return;
    }
    const tiles = h('div', 'mwm-tiles'), labels = h('div', 'mwm-tiles mwm-lbl'), pin = h('div', 'mwm-pin'); stage.append(tiles, labels, pin);
    const tag = h('div', 'mwm-tag', o.name || ''); tag.dir = 'auto'; pin.append(tag, h('i', 'mwm-dot'));
    const ctr = h('div', 'mwm-ctl');
    const zin = h('button', '', '+'), zout = h('button', '', '−'), home = h('button', 'mwm-home', '◎'); [zin, zout, home].forEach(b => b.type = 'button');
    home.title = T('العودة إلى المدرسة', 'Back to the school');
    ctr.append(zin, zout, home); stage.appendChild(ctr);
    const attr = h('div', 'mwm-attr', 'Imagery © Esri, Maxar, Earthstar Geographics'); stage.appendChild(attr);
    const off = h('div', 'mwm-off', T('الخريطة تحتاج إلى اتصال بالإنترنت. تأكد من الاتصال وحاول مرة أخرى.', 'The map needs internet. Check your connection and try again.')); off.hidden = true; stage.appendChild(off);

    let z = Math.min(o.zoom || 18, MAXZ), c = px(o.lat, o.lon, z), ok = 0, bad = 0;
    const cache = new Map();
    function draw() {
      const W = stage.clientWidth, H = stage.clientHeight, n = 2 ** z;
      const x0 = c[0] - W / 2, y0 = c[1] - H / 2;
      const tx0 = Math.floor(x0 / TILE), ty0 = Math.floor(y0 / TILE), tx1 = Math.floor((x0 + W) / TILE), ty1 = Math.floor((y0 + H) / TILE);
      const keep = new Set();
      for (let ty = ty0; ty <= ty1; ty++) for (let tx = tx0; tx <= tx1; tx++) {
        if (ty < 0 || ty >= n) continue; const wx = ((tx % n) + n) % n;
        [[tiles, URL, 'i'], [labels, LBL, 'l']].forEach(([layer, url, k]) => {
          const key = k + z + '/' + tx + '/' + ty; keep.add(key);
          let im = cache.get(key);
          if (!im) { im = new Image(); im.draggable = false; im.decoding = 'async'; if (k === 'i') { im.onload = () => { ok++; off.hidden = true; }; im.onerror = () => { bad++; if (!ok && bad > 3) off.hidden = false; }; } else im.onerror = () => im.remove(); im.src = url(z, wx, ty); cache.set(key, im); layer.appendChild(im); }
          im.style.transform = `translate(${tx * TILE - x0}px, ${ty * TILE - y0}px)`;
        });
      }
      cache.forEach((im, key) => { if (!keep.has(key)) { im.remove(); cache.delete(key); } });
      const p = px(o.lat, o.lon, z); pin.style.transform = `translate(${p[0] - x0}px, ${p[1] - y0}px)`;
      zin.disabled = z >= MAXZ; zout.disabled = z <= MINZ;
    }
    function zoomTo(nz, fx, fy) {
      nz = Math.max(MINZ, Math.min(MAXZ, nz)); if (nz === z) return;
      const W = stage.clientWidth, H = stage.clientHeight; fx = fx == null ? W / 2 : fx; fy = fy == null ? H / 2 : fy;
      const k = 2 ** (nz - z); const wx = c[0] - W / 2 + fx, wy = c[1] - H / 2 + fy;
      c = [wx * k - fx + W / 2, wy * k - fy + H / 2]; z = nz; draw();
    }
    zin.onclick = () => zoomTo(z + 1); zout.onclick = () => zoomTo(z - 1);
    home.onclick = () => { z = Math.min(o.zoom || 18, MAXZ); c = px(o.lat, o.lon, z); draw(); };
    // drag, pinch, double tap
    const pts = new Map(); let pinch0 = 0, lastTap = 0;
    stage.addEventListener('pointerdown', e => { if (e.target.closest('.mwm-ctl')) return; stage.setPointerCapture(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]); if (pts.size === 2) { const [a, b] = [...pts.values()]; pinch0 = Math.hypot(a[0] - b[0], a[1] - b[1]); } });
    stage.addEventListener('pointermove', e => {
      const q = pts.get(e.pointerId); if (!q) return;
      if (pts.size === 1) { c = [c[0] - (e.clientX - q[0]), c[1] - (e.clientY - q[1])]; pts.set(e.pointerId, [e.clientX, e.clientY]); draw(); return; }
      pts.set(e.pointerId, [e.clientX, e.clientY]); const [a, b] = [...pts.values()]; const d = Math.hypot(a[0] - b[0], a[1] - b[1]);
      if (pinch0 && Math.abs(Math.log2(d / pinch0)) >= 0.6) { const r = stage.getBoundingClientRect(); zoomTo(z + (d > pinch0 ? 1 : -1), (a[0] + b[0]) / 2 - r.left, (a[1] + b[1]) / 2 - r.top); pinch0 = d; }
    });
    const up = e => { pts.delete(e.pointerId); if (pts.size < 2) pinch0 = 0; };
    stage.addEventListener('pointerup', e => { up(e); if (e.target.closest('.mwm-ctl')) return; const t = Date.now(); if (t - lastTap < 300) { const r = stage.getBoundingClientRect(); zoomTo(z + 1, e.clientX - r.left, e.clientY - r.top); lastTap = 0; } else lastTap = t; });
    stage.addEventListener('pointercancel', up);
    stage.addEventListener('wheel', e => { e.preventDefault(); const r = stage.getBoundingClientRect(); zoomTo(z + (e.deltaY < 0 ? 1 : -1), e.clientX - r.left, e.clientY - r.top); }, { passive: false });
    MWMap._onResize = () => draw(); window.addEventListener('resize', MWMap._onResize);
    requestAnimationFrame(draw);
    if (navigator.onLine === false) off.hidden = false;
  }
  function close() { const v = MWMap.view; if (v) { v.remove(); MWMap.view = null; } if (MWMap._onResize) { window.removeEventListener('resize', MWMap._onResize); MWMap._onResize = null; } }
  window.MWMap = { open, close, view: null };
})();
