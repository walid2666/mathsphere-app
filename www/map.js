/* MathSphere: the school on a satellite map, inside the app (no Maps app).
   A small slippy map: Esri World Imagery tiles, drag to move (with glide), smooth pinch,
   double-tap and + − to zoom, a gold pin with the school's name. Needs internet; says so when the tiles can't load.
   web 232: smooth fractional zoom, one transform per layer per frame, old tiles stay until the new ones arrive
   (no blank flashes while zooming), tiles around the screen preloaded so dragging shows no gaps. */
(function () {
  const TILE = 256, MAXZ = 20, MINZ = 3, TMAX = 19; // TMAX = deepest tile level; deeper zoom enlarges those tiles
  const URL = (z, x, y) => `https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/${z}/${y}/${x}`;
  const LBL = (z, x, y) => `https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/${z}/${y}/${x}`;
  // world position in [0,1) units, independent of zoom
  const wpos = (lat, lon) => { const s = Math.sin(Math.max(-85, Math.min(85, lat)) * Math.PI / 180); return [(lon + 180) / 360, 0.5 - Math.log((1 + s) / (1 - s)) / (4 * Math.PI)]; };
  const h = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
  const now = () => performance.now();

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

    // no known spot: with a center and onSet the user moves the map under a fixed pin and saves the spot (web 247)
    if ((typeof o.lat !== 'number' || typeof o.lon !== 'number') && o.center && o.onSet) o = Object.assign({}, o, { lat: o.center[0], lon: o.center[1], zoom: o.cz || 12, pick: true });
    if (typeof o.lat !== 'number' || typeof o.lon !== 'number') {
      const m = h('div', 'mwm-msg'); m.append(h('b', '', '📍 ' + T('الموقع الدقيق لهذه المدرسة غير مسجَّل بعد', "We don't have this school's exact spot yet")), h('p', '', T('اختر مدرستك من الاقتراحات أثناء كتابة اسمها لتظهر على الخريطة. المدارس المعروف موقعها تظهر بدبوس على صورة القمر الصناعي.', 'Pick your school from the suggestions while typing its name. Schools with a known spot show with a pin on the satellite view.')));
      stage.appendChild(m); return;
    }
    const world = h('div', 'mwm-world'), pin = h('div', 'mwm-pin'); stage.append(world, pin);
    const tag = h('div', 'mwm-tag', o.name || ''); tag.dir = 'auto'; pin.append(tag, h('i', 'mwm-dot'));
    const ctr = h('div', 'mwm-ctl');
    const zin = h('button', '', '+'), zout = h('button', '', '−'), home = h('button', 'mwm-home', '◎'); [zin, zout, home].forEach(b => b.type = 'button');
    zin.setAttribute('aria-label', T('تكبير', 'Zoom in')); zout.setAttribute('aria-label', T('تصغير', 'Zoom out'));
    home.title = T('العودة إلى المدرسة', 'Back to the school');
    ctr.append(zin, zout, home); stage.appendChild(ctr);
    const attr = h('div', 'mwm-attr', 'Imagery © Esri, Maxar, Earthstar Geographics'); stage.appendChild(attr);
    const off = h('div', 'mwm-off', T('الخريطة تحتاج إلى اتصال بالإنترنت. تأكد من الاتصال وحاول مرة أخرى.', 'The map needs internet. Check your connection and try again.')); off.hidden = true; stage.appendChild(off);

    let school = wpos(o.lat, o.lon); const Z0 = Math.min(o.zoom || 17, MAXZ);
    let z = Z0, c = school.slice(), ok = 0, bad = 0, W = 0, H = 0;
    // one layer (div) per tile level; its tiles sit at fixed offsets and the whole layer moves with one transform
    const levels = new Map(); // tz -> {el, lbl, tiles: Map(key -> {img, l, done})}
    function level(tz) {
      let L = levels.get(tz); if (L) return L;
      const n0 = 2 ** tz; // tiles sit relative to the tile under the view when the level is made (keeps CSS numbers small)
      L = { tz, bx: Math.floor(c[0] * n0), by: Math.floor(c[1] * n0), el: h('div', 'mwm-lv'), lbl: h('div', 'mwm-lv mwm-lbl'), tiles: new Map() };
      world.append(L.el, L.lbl); levels.set(tz, L); return L;
    }
    function tile(L, tx, ty, n) {
      const key = tx + '/' + ty; let t = L.tiles.get(key); if (t) return t;
      const wx = ((tx % n) + n) % n;
      const img = new Image(); img.draggable = false; img.decoding = 'async'; img.alt = '';
      t = { img, lab: null, done: false };
      img.onload = () => { t.done = true; ok++; off.hidden = true; img.classList.add('on'); if (L.tz === cur) sweep(); };
      img.onerror = () => { t.done = true; bad++; img.remove(); if (!ok && bad > 3) off.hidden = false; if (L.tz === cur) sweep(); };
      img.style.left = ((tx - L.bx) * TILE) + 'px'; img.style.top = ((ty - L.by) * TILE) + 'px';
      img.src = URL(L.tz, wx, ty); L.el.appendChild(img);
      if (L.tz <= 17) { // place names; deeper levels have none
        const lb = new Image(); lb.draggable = false; lb.decoding = 'async'; lb.alt = '';
        lb.style.left = img.style.left; lb.style.top = img.style.top; lb.onload = () => lb.classList.add('on'); lb.onerror = () => lb.remove();
        lb.src = LBL(L.tz, wx, ty); L.lbl.appendChild(lb); t.lab = lb;
      }
      L.tiles.set(key, t); return t;
    }
    let cur = -1, need = []; // the level shown now and the tiles it needs on screen
    // drop old levels once the current level covers the screen; trim far-away tiles
    function sweep() {
      if (!need.length || need.some(t => !t.done)) return;
      levels.forEach((L, tz) => { if (tz !== cur) { L.el.remove(); L.lbl.remove(); levels.delete(tz); } });
    }
    let raf = 0;
    const draw = () => { if (!raf) raf = requestAnimationFrame(render); };
    function render() {
      raf = 0; W = stage.clientWidth; H = stage.clientHeight; if (!W || !H) return;
      const tz = Math.max(MINZ, Math.min(TMAX, Math.round(z))), n = 2 ** tz;
      if (tz !== cur) { cur = tz; level(tz); }
      const full = TILE * 2 ** z; // world size in screen px now
      c[1] = Math.max(H / 2 / full, Math.min(1 - H / 2 / full, c[1])); // no dragging off the top/bottom of the world
      const ox = W / 2 - c[0] * full, oy = H / 2 - c[1] * full; // screen position of world (0,0)
      levels.forEach(L => { // every level: one transform for the whole layer
        const s = full / (TILE * 2 ** L.tz), tr = `translate3d(${W / 2 + (L.bx / 2 ** L.tz - c[0]) * full}px,${H / 2 + (L.by / 2 ** L.tz - c[1]) * full}px,0) scale(${s})`;
        L.el.style.transform = tr; L.lbl.style.transform = tr; L.el.style.zIndex = L.lbl.style.zIndex = L.tz === cur ? 2 : 1;
      });
      // tiles of the current level on screen (+1 ring preloaded so dragging shows no gaps)
      const L = levels.get(cur), ts = full / n, m = 1;
      const tx0 = Math.floor(-ox / ts) - m, ty0 = Math.max(0, Math.floor(-oy / ts) - m), tx1 = Math.floor((W - ox) / ts) + m, ty1 = Math.min(n - 1, Math.floor((H - oy) / ts) + m);
      const vx0 = Math.floor(-ox / ts), vx1 = Math.floor((W - ox) / ts), vy0 = Math.floor(-oy / ts), vy1 = Math.floor((H - oy) / ts);
      const keep = new Set(); need = [];
      for (let ty = ty0; ty <= ty1; ty++) for (let tx = tx0; tx <= tx1; tx++) {
        const t = tile(L, tx, ty, n); keep.add(tx + '/' + ty);
        if (tx >= vx0 && tx <= vx1 && ty >= vy0 && ty <= vy1) need.push(t); // on screen now
      }
      if (L.tiles.size > keep.size + 40) L.tiles.forEach((t, k) => { if (!keep.has(k)) { t.img.remove(); if (t.lab) t.lab.remove(); L.tiles.delete(k); } });
      sweep();
      if (o.pick) school = c.slice();
      pin.style.transform = `translate3d(${W / 2 + (school[0] - c[0]) * full}px,${H / 2 + (school[1] - c[1]) * full}px,0)`;
      zin.disabled = z >= MAXZ - 0.01; zout.disabled = z <= MINZ + 0.01;
    }
    // zoom keeping the screen point (fx, fy) still
    function zoomAt(nz, fx, fy) {
      nz = Math.max(MINZ, Math.min(MAXZ, nz)); if (fx == null) { fx = W / 2; fy = H / 2; }
      const f0 = TILE * 2 ** z, f1 = TILE * 2 ** nz;
      const wx = c[0] + (fx - W / 2) / f0, wy = c[1] + (fy - H / 2) / f0;
      c = [wx - (fx - W / 2) / f1, wy - (fy - H / 2) / f1]; z = nz; draw();
    }
    let anim = 0;
    function stopAnim() { if (anim) { cancelAnimationFrame(anim); anim = 0; } }
    function animZoom(to, fx, fy, toC) { // smooth zoom (buttons, double tap, ◎)
      stopAnim(); to = Math.max(MINZ, Math.min(MAXZ, to));
      const z0 = z, c0 = c.slice(), t0 = now(), dur = 260;
      const step = () => {
        const k = Math.min(1, (now() - t0) / dur), e = 1 - (1 - k) ** 3;
        if (toC) { z = z0 + (to - z0) * e; c = [c0[0] + (toC[0] - c0[0]) * e, c0[1] + (toC[1] - c0[1]) * e]; draw(); }
        else zoomAt(z0 + (to - z0) * e, fx, fy);
        anim = k < 1 ? requestAnimationFrame(step) : 0;
      };
      anim = requestAnimationFrame(step);
    }
    zin.onclick = () => animZoom(Math.round(z) + 1); zout.onclick = () => animZoom(Math.round(z) - 1);
    home.onclick = () => animZoom(Z0, null, null, school.slice());
    if (o.onSet) {
      const wll = p => [Math.atan(Math.sinh(Math.PI * (1 - 2 * p[1]))) * 180 / Math.PI, p[0] * 360 - 180];
      const bar = h('div', 'mwm-pick' + (o.pick ? ' on' : ''));
      if (o.pick) bar.appendChild(h('span', '', T('حرّك الخريطة حتى يقع الدبوس على مدرستك، ثم اضغط الزر.', 'Move the map until the pin is on your school, then tap the button.')));
      const sb = h('button', '', o.pick ? '✓ ' + T('هذا موقع مدرستي', 'This is my school') : '✎ ' + T('تعديل موقع المدرسة', 'Fix the school spot')); sb.type = 'button';
      sb.onclick = () => {
        if (!o.pick) { const ll = wll(school); MWMap.open(Object.assign({}, o, { lat: undefined, lon: undefined, center: ll, cz: Math.max(15, Math.round(z)) })); return; }
        const ll = wll(c); o.onSet(ll[0], ll[1]); MWMap.open(Object.assign({}, o, { lat: ll[0], lon: ll[1], zoom: Math.max(16, Math.round(z)), pick: false, center: null }));
      };
      bar.appendChild(sb); stage.appendChild(bar); if (o.pick) { stage.classList.add('picking'); home.hidden = true; }
    }

    // touch: one finger drags (and glides on release), two fingers pinch-zoom smoothly and move together
    const pts = new Map(); let g = null, lastTap = 0, tapXY = null, vel = [0, 0], lastMove = 0, moved = 0;
    const rel = e => { const r = stage.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    function gesture() { // start a fresh gesture from the fingers now down
      const p = [...pts.values()];
      if (p.length >= 2) { const [a, b] = p; g = { two: true, d: Math.hypot(a[0] - b[0], a[1] - b[1]) || 1, m: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], z: z }; }
      else if (p.length === 1) g = { two: false, p: p[0] };
      else g = null;
    }
    stage.addEventListener('pointerdown', e => {
      if (e.target.closest('.mwm-ctl,.mwm-pick')) return; stopAnim(); stopGlide();
      try { stage.setPointerCapture(e.pointerId); } catch (_) {}
      pts.set(e.pointerId, rel(e)); gesture(); vel = [0, 0]; lastMove = now();
      if (pts.size === 1) { moved = 0; tapXY = rel(e); }
    });
    stage.addEventListener('pointermove', e => {
      if (!pts.has(e.pointerId) || !g) return;
      pts.set(e.pointerId, rel(e)); const p = [...pts.values()], full = TILE * 2 ** z, t = now();
      if (!g.two) {
        const q = p[0], dx = q[0] - g.p[0], dy = q[1] - g.p[1]; moved += Math.abs(dx) + Math.abs(dy);
        c = [c[0] - dx / full, c[1] - dy / full]; g.p = q;
        const dt = Math.max(1, t - lastMove); vel = [vel[0] * 0.6 + 0.4 * dx / dt, vel[1] * 0.6 + 0.4 * dy / dt]; lastMove = t;
        draw(); return;
      }
      const [a, b] = p, d = Math.hypot(a[0] - b[0], a[1] - b[1]) || 1, m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
      c = [c[0] - (m[0] - g.m[0]) / full, c[1] - (m[1] - g.m[1]) / full]; g.m = m; moved += 99; // move with the fingers
      zoomAt(g.z + Math.log2(d / g.d), m[0], m[1]); // and zoom smoothly around their middle
    });
    const up = e => {
      if (!pts.has(e.pointerId)) return;
      const wasOne = g && !g.two; pts.delete(e.pointerId); gesture();
      if (wasOne && !pts.size && now() - lastMove < 80 && Math.hypot(vel[0], vel[1]) > 0.15) glide();
      return wasOne;
    };
    stage.addEventListener('pointerup', e => {
      const one = up(e); if (e.target.closest('.mwm-ctl,.mwm-pick') || !one || pts.size || moved > 12) return;
      const t = now(), q = rel(e);
      if (t - lastTap < 320 && tapXY && Math.hypot(q[0] - tapXY[0], q[1] - tapXY[1]) < 40) { animZoom(Math.round(z) + 1, q[0], q[1]); lastTap = 0; }
      else { lastTap = t; tapXY = q; }
    });
    stage.addEventListener('pointercancel', up);
    let gl = 0;
    function stopGlide() { if (gl) { cancelAnimationFrame(gl); gl = 0; } }
    function glide() {
      let v = vel.slice(), t0 = now();
      const step = () => {
        const t = now(), dt = Math.min(40, t - t0); t0 = t; const full = TILE * 2 ** z;
        c = [c[0] - v[0] * dt / full, c[1] - v[1] * dt / full]; draw();
        const k = Math.pow(0.995, dt); v = [v[0] * k, v[1] * k];
        gl = Math.hypot(v[0], v[1]) > 0.02 ? requestAnimationFrame(step) : 0;
      };
      gl = requestAnimationFrame(step);
    }
    stage.addEventListener('wheel', e => { e.preventDefault(); stopAnim(); const q = rel(e); zoomAt(z - Math.max(-1, Math.min(1, e.deltaY / 240)), q[0], q[1]); }, { passive: false });
    MWMap._onResize = draw; window.addEventListener('resize', draw);
    MWMap._stop = () => { stopAnim(); stopGlide(); if (raf) cancelAnimationFrame(raf); raf = 0; };
    draw();
    if (navigator.onLine === false) off.hidden = false;
  }
  function close() {
    const v = MWMap.view; if (MWMap._stop) { MWMap._stop(); MWMap._stop = null; }
    if (v) { v.remove(); MWMap.view = null; }
    if (MWMap._onResize) { window.removeEventListener('resize', MWMap._onResize); MWMap._onResize = null; }
  }
  window.MWMap = { open, close, view: null };
})();
