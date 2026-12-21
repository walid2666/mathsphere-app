// MathSphere 3D simulations (v1.9): realistic studio scenes that act out an idea step by step.
// MWSims.open(key, {lang, a, b}) opens a full-screen player: 3D stage, caption, step controls, numbers to change.
// Keys: pv-add, pv-sub, mul-groups, mul-area, div-share, fraction-pizza, decimal-line, percent-bar, square-cubes, sqrt-cubes,
// angles-triangle, polygon-angles, pythagoras, circle-area, solids, stats-bars, probability-dice, vectors.
(function () {
  const LI = l => ({ ar: 0, en: 1, fr: 2, es: 3, pt: 4 })[l] ?? 1;
  let LANG = 'en';
  const t = (...v) => { const s = v[LI(LANG)] ?? v[1]; return LI(LANG) === 1 && window.EnVar ? EnVar.fix(s) : s; };
  const fmtN = n => { const s = (Math.round(n * 1000) / 1000).toString(); return LANG === 'en' || LANG === 'ar' ? s : s.replace('.', ','); };

  // ---------- textures made on the fly (no downloads): maple wood, a grid for base-ten blocks, labels
  function canvasTex(w, h, draw) {
    const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
    const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 4; return tx;
  }
  let THREE;
  const TEX = {};
  function wood(base, dark) {
    return canvasTex(512, 512, (g, w, h) => {
      g.fillStyle = base; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 140; i++) {
        const y = Math.random() * h, a = .04 + Math.random() * .1; g.strokeStyle = `rgba(${dark},${a})`; g.lineWidth = .6 + Math.random() * 2.2;
        g.beginPath(); g.moveTo(0, y); for (let x = 0; x <= w; x += 32) g.lineTo(x, y + Math.sin(x / 90 + i) * 4 + (Math.random() - .5) * 2); g.stroke();
      }
    });
  }
  function blockTex(cols, rows, color) {
    return canvasTex(64 * cols, 64 * rows, (g, w, h) => {
      g.fillStyle = color; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 60 * cols; i++) { g.fillStyle = `rgba(90,50,10,${Math.random() * .05})`; g.fillRect(Math.random() * w, Math.random() * h, 30, 1.5); }
      g.strokeStyle = 'rgba(70,40,10,.55)'; g.lineWidth = 3;
      for (let i = 1; i < cols; i++) { g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, h); g.stroke(); }
      for (let j = 1; j < rows; j++) { g.beginPath(); g.moveTo(0, j * 64); g.lineTo(w, j * 64); g.stroke(); }
      g.strokeStyle = 'rgba(255,255,255,.18)'; g.lineWidth = 2; g.strokeRect(1, 1, w - 2, h - 2);
    });
  }
  function label(text, opt = {}) {
    const fs = opt.size || 64, pad = 22, font = `600 ${fs}px "Segoe UI", Roboto, "Noto Sans Arabic", "Noto Sans", system-ui, sans-serif`;
    const m = document.createElement('canvas').getContext('2d'); m.font = font; const tw = Math.ceil(m.measureText(text).width);
    const tex = canvasTex(tw + pad * 2, fs + pad * 1.4, (g, w, h) => {
      if (opt.bg !== false) { g.fillStyle = opt.bg || 'rgba(12,14,18,.82)'; const r = h / 2; g.beginPath(); g.moveTo(r, 0); g.arcTo(w, 0, w, h, r); g.arcTo(w, h, 0, h, r); g.arcTo(0, h, 0, 0, r); g.arcTo(0, 0, w, 0, r); g.fill(); g.strokeStyle = 'rgba(217,180,106,.7)'; g.lineWidth = 3; g.stroke(); }
      g.font = font; g.fillStyle = opt.color || '#f6ead0'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.direction = /[؀-ۿ]/.test(text) ? 'rtl' : 'ltr'; g.fillText(text, w / 2, h / 2 + 2);
    });
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthTest: false, transparent: true }));
    const k = (opt.scale || .5) / fs * 1.0; sp.scale.set(tex.image.width * k, tex.image.height * k, 1); sp.renderOrder = 10; sp.userData.label = true; return sp;
  }

  // ---------- the stage: renderer, studio light, a wooden table, simple orbit, tweens
  function Stage(host) {
    THREE = window.THREE;
    const r = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    r.setPixelRatio(Math.min(2, window.devicePixelRatio || 1)); r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.0; r.outputColorSpace = THREE.SRGBColorSpace;
    r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; host.appendChild(r.domElement);
    const scene = new THREE.Scene(); scene.background = new THREE.Color(0x0b0d11); scene.fog = new THREE.Fog(0x0b0d11, 14, 30);
    // studio environment for reflections
    { const sc = new THREE.Scene(); sc.background = new THREE.Color(0x222020);
      const box = (w, h, x, y, z, c, k) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); sc.add(m); };
      box(8, 4, 0, 8, 1, 0xffffff, 3); box(4, 6, 8, 2, 4, 0xfff0d8, 2.2); box(3, 5, -8, 1, 3, 0xdde8ff, 1.2); box(9, 2, 0, 1, -8, 0xffffff, .8); box(8, 5, 0, 3, 9, 0xfff5e6, 1.8);
      const pm = new THREE.PMREMGenerator(r); scene.environment = pm.fromScene(sc, .03).texture; pm.dispose(); }
    const key = new THREE.DirectionalLight(0xfff0dc, 2.2); key.position.set(4, 9, 6); key.castShadow = true;
    key.shadow.mapSize.set(window.MWLow ? 1024 : 2048, window.MWLow ? 1024 : 2048); Object.assign(key.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8, near: 1, far: 30 }); key.shadow.bias = -.0004; key.shadow.radius = 4; scene.add(key);
    scene.add(new THREE.HemisphereLight(0xfff6ea, 0x2a2016, .35));
    TEX.table = TEX.table || wood('#6b4426', '40,20,8'); TEX.table.wrapS = TEX.table.wrapT = THREE.RepeatWrapping; TEX.table.repeat.set(2, 2);
    const table = new THREE.Mesh(new THREE.BoxGeometry(16, .4, 10), new THREE.MeshPhysicalMaterial({ map: TEX.table, roughness: .55, clearcoat: .5, clearcoatRoughness: .25 }));
    table.position.y = -.2; table.receiveShadow = true; scene.add(table);
    const cam = new THREE.PerspectiveCamera(38, 1, .1, 60);
    const S = { r, scene, cam, group: new THREE.Group(), tweens: [], instant: false, az: 0, el: .78, dist: 10, target: new THREE.Vector3(0, .3, 0), dead: false };
    scene.add(S.group);
    S.frame = (dist, ty = .3, el = .78) => { S.user = false; S.dist = dist; S.target.set(0, ty, 0); S.el = el; S.az = 0; };
    const place = () => { const hf = 2 * Math.atan(Math.tan(cam.fov * Math.PI / 360) * cam.aspect), d = S.user ? S.dist : Math.max(S.dist, S.dist * .72 / 2 / Math.tan(hf / 2) * 1.05); if (!S.user) S.cur = d; cam.position.set(S.target.x + d * Math.sin(S.az) * Math.cos(S.el), S.target.y + d * Math.sin(S.el), S.target.z + d * Math.cos(S.az) * Math.cos(S.el)); cam.lookAt(S.target); };
    const size = () => { const w = host.clientWidth || 360, h = host.clientHeight || 400; r.setSize(w, h, false); r.domElement.style.width = '100%'; r.domElement.style.height = '100%'; cam.aspect = w / h; cam.fov = w < h ? 48 : 36; cam.updateProjectionMatrix(); };
    size(); S.size = size; window.addEventListener('resize', size);
    // orbit with one finger, zoom with two
    { const pts = new Map(); let pd = 0; const cv = r.domElement; cv.style.touchAction = 'none';
      cv.addEventListener('pointerdown', e => { cv.setPointerCapture(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]); });
      cv.addEventListener('pointermove', e => { const p = pts.get(e.pointerId); if (!p) return; if (pts.size === 1) { S.az -= (e.clientX - p[0]) * .008; S.el = Math.max(.12, Math.min(1.45, S.el + (e.clientY - p[1]) * .006)); } else if (pts.size === 2) { pts.set(e.pointerId, [e.clientX, e.clientY]); const [a, b] = [...pts.values()]; const d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pd) { if (!S.user) { S.user = true; S.dist = S.cur || S.dist; } S.dist = Math.max(3, Math.min(40, S.dist * pd / d)); } pd = d; return; } pts.set(e.pointerId, [e.clientX, e.clientY]); });
      const up = e => { pts.delete(e.pointerId); pd = 0; }; cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
      cv.addEventListener('wheel', e => { e.preventDefault(); if (!S.user) { S.user = true; S.dist = S.cur || S.dist; } S.dist = Math.max(3, Math.min(40, S.dist * (1 + Math.sign(e.deltaY) * .08))); }, { passive: false }); }
    // tweens: move / scale / fade, with delay, eased
    const ease = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
    S.to = (o, prop, val, dur = .7, delay = 0, arc = 0) => {
      if (S.instant) { if (prop === 'opacity') setOp(o, val); else o[prop].copy ? o[prop].copy(val) : (o[prop] = val); return; }
      const from = prop === 'opacity' ? (o.userData.op ?? 1) : o[prop].clone(); S.tweens.push({ o, prop, from, val, dur, t: -delay, arc });
    };
    S.move = (o, x, y, z, dur, delay, arc = .8) => S.to(o, 'position', new THREE.Vector3(x, y, z), dur, delay, arc);
    function setOp(o, v) { o.userData.op = v; o.traverse(m => { [].concat(m.material || []).forEach(x => { x.transparent = v < 1 || !!m.userData.label; x.opacity = v; }); }); o.visible = v > .01; }
    S.setOp = setOp;
    S.fade = (o, v, dur = .5, delay = 0) => { if (!S.instant && v > 0 && !o.visible) { setOp(o, 0.011); } S.to(o, 'opacity', v, dur, delay); };
    S.pop = (o, delay = 0) => { if (S.instant) return; const s = o.scale.clone(); o.scale.setScalar(.001); S.tweens.push({ o, prop: 'scale', from: o.scale.clone(), val: s, dur: .45, t: -delay }); };
    S.busyUntil = () => S.tweens.reduce((m, w) => Math.max(m, w.dur - w.t), 0);
    S.clear = () => { S.tweens = []; S.spin = null; while (S.group.children.length) { const o = S.group.children.pop(); o.traverse(m => { if (m.geometry) m.geometry.dispose(); [].concat(m.material || []).forEach(x => { if (x.map && m.userData.label) x.map.dispose(); x.dispose(); }); }); } };
    // battery: draw only while something moves (tweens, spin, a touch, a step) and once a second otherwise
    ['to', 'pop', 'clear', 'frame', 'size', 'fade', 'move'].forEach(k => { const f = S[k]; if (typeof f === 'function') S[k] = function () { S.wake = performance.now(); return f.apply(this, arguments); }; });
    r.domElement.addEventListener('pointermove', () => { S.wake = performance.now(); }, { passive: true });
    let last = performance.now();
    const loop = now => {
      if (S.dead) return; requestAnimationFrame(loop);
      const dt = Math.min(.05, (now - last) / 1000); last = now;
      if (!S.tweens.length && !S.spin && now - (S.wake || 0) > 900 && now - (window.MWAct || 0) > 1500 && now - (S.drawn || 0) < 1000) return;
      S.drawn = now;
      for (let i = S.tweens.length - 1; i >= 0; i--) {
        const w = S.tweens[i]; w.t += dt; if (w.t < 0) continue; const k = ease(Math.min(1, w.t / w.dur));
        if (w.prop === 'opacity') setOp(w.o, w.from + (w.val - w.from) * k);
        else if (w.prop === 'rotation') { const f = w.from, v = w.val; w.o.rotation.set(f.x + (v.x - f.x) * k, f.y + (v.y - f.y) * k, f.z + (v.z - f.z) * k); } else { w.o[w.prop].lerpVectors(w.from, w.val, k); if (w.arc && w.prop === 'position') w.o.position.y += Math.sin(Math.PI * k) * w.arc; }
        if (w.t >= w.dur) S.tweens.splice(i, 1);
      }
      if (S.spin) S.spin(dt);
      place(); r.render(scene, cam);
    };
    requestAnimationFrame(loop);
    S.destroy = () => { S.dead = true; S.clear(); window.removeEventListener('resize', size); r.dispose(); try { r.forceContextLoss(); } catch (e) {} r.domElement.remove(); };
    return S;
  }

  // ---------- materials and pieces
  const MAT = {};
  function mats() {
    if (MAT.unit) return MAT;
    const m = (map, extra = {}) => new THREE.MeshPhysicalMaterial(Object.assign({ map, roughness: .5, clearcoat: .35, clearcoatRoughness: .3 }, extra));
    MAT.unit = m(blockTex(1, 1, '#e8c58c')); MAT.rod = [m(blockTex(1, 10, '#d9a85f')), m(blockTex(1, 1, '#d9a85f'))]; MAT.flat = [m(blockTex(10, 10, '#c98d45')), m(blockTex(10, 1, '#c98d45')), m(blockTex(1, 10, '#c98d45'))];
    MAT.plate = new THREE.MeshPhysicalMaterial({ color: 0xf4f1ea, roughness: .25, clearcoat: 1, clearcoatRoughness: .08 });
    MAT.gold = new THREE.MeshPhysicalMaterial({ color: 0xe0b468, metalness: 1, roughness: .22 });
    MAT.glass = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: .05, transmission: .92, thickness: .3, ior: 1.45, transparent: true, opacity: .55 });
    MAT.red = new THREE.MeshPhysicalMaterial({ color: 0xb8402e, roughness: .45, clearcoat: .4 });
    MAT.dark = new THREE.MeshPhysicalMaterial({ color: 0x1b1d22, roughness: .6 });
    MAT.cream = new THREE.MeshPhysicalMaterial({ color: 0xefe3c8, roughness: .7 });
    return MAT;
  }
  const U = .2; // one unit cube
  function piece(kind) {
    let g, mt;
    if (kind === 'u') { g = new THREE.BoxGeometry(U * .96, U * .96, U * .96); mt = MAT.unit; }
    else if (kind === 't') { g = new THREE.BoxGeometry(U * .96, U * .96, U * 10); mt = [MAT.rod[1], MAT.rod[1], MAT.rod[0], MAT.rod[0], MAT.rod[1], MAT.rod[1]]; }
    else { g = new THREE.BoxGeometry(U * 10, U * .96, U * 10); mt = [MAT.flat[2], MAT.flat[2], MAT.flat[0], MAT.flat[0], MAT.flat[1], MAT.flat[1]]; }
    const o = new THREE.Mesh(g, Array.isArray(mt) ? mt.map(x => x.clone()) : mt.clone()); o.castShadow = o.receiveShadow = true; o.userData.kind = kind; return o;
  }

  // ---------- place value: hundreds | tens | units columns, two rows
  const COLX = { h: -2.9, t: 0, u: 2.6 };
  function slot(kind, i, rowZ) {
    if (kind === 'u') return [COLX.u + ((i % 5) - 2) * .24, U / 2 + Math.floor(i / 20) * U, rowZ - .45 + (Math.floor(i / 5) % 4) * .24];
    if (kind === 't') return [COLX.t + ((i % 10) - 4.5) * .23, U / 2 + Math.floor(i / 10) * U, rowZ];
    return [COLX.h + (i >= 9 ? .25 : 0), U / 2 + (i % 9) * U, rowZ + (i >= 9 ? .25 : 0)];
  }
  const digits = n => ({ h: Math.floor(n / 100), t: Math.floor(n / 10) % 10, u: n % 10 });
  function colHeads(S) {
    [['h', t('مئات', 'Hundreds', 'Centaines', 'Centenas', 'Centenas')], ['t', t('عشرات', 'Tens', 'Dizaines', 'Decenas', 'Dezenas')], ['u', t('آحاد', 'Ones', 'Unités', 'Unidades', 'Unidades')]].forEach(([k, s]) => {
      const l = label(s, { scale: .32 }); l.position.set(COLX[k], .05, -2.9); S.group.add(l);
      const line = new THREE.Mesh(new THREE.BoxGeometry(.02, .01, 5.4), MAT.gold); line.position.set(k === 'h' ? -1.45 : 1.45, .005, 0); if (k !== 'u') S.group.add(line);
    });
  }
  function makeRow(S, n, rowZ, delay0 = 0) {
    const d = digits(n), set = { h: [], t: [], u: [] }; let k = 0;
    ['h', 't', 'u'].forEach(kind => { for (let i = 0; i < d[kind]; i++) { const o = piece(kind); o.position.set(...slot(kind, i, rowZ)); S.group.add(o); S.pop(o, delay0 + (k++) * .05); set[kind].push(o); } });
    return set;
  }
  function relayout(S, set, rowZ, delay = 0) { ['h', 't', 'u'].forEach(kind => set[kind].forEach((o, i) => S.move(o, ...slot(kind, i, rowZ), .8, delay + i * .03))); }

  const SIMS = {};
  SIMS['pv-add'] = {
    op: '+',
    title: () => t('الجمع بالقيمة المكانية', 'Adding with place value', 'Addition avec la valeur de position', 'Suma con valor posicional', 'Adição com valor posicional'),
    params: [['a', 247, 1, 999], ['b', 168, 1, 999]],
    steps(p) {
      const a = p.a, b = p.b, da = digits(a), db = digits(b); let A, B, rowLbl = [];
      const st = [];
      st.push({ say: () => t(`العدد ${a}: ${da.h} مئات و${da.t} عشرات و${da.u} آحاد.`, `${a} is ${da.h} hundreds, ${da.t} tens and ${da.u} ones.`, `${a}, c'est ${da.h} centaines, ${da.t} dizaines et ${da.u} unités.`, `${a} son ${da.h} centenas, ${da.t} decenas y ${da.u} unidades.`, `${a} são ${da.h} centenas, ${da.t} dezenas e ${da.u} unidades.`),
        run(S) { S.frame(12.5, .3, .9); colHeads(S); A = makeRow(S, a, -1.2); const l = label(String(a), { scale: .45 }); l.position.set(-4.9, .4, -1.2); S.group.add(l); rowLbl.push(l); } });
      st.push({ say: () => t(`ونضع تحته ${b}: ${db.h} مئات و${db.t} عشرات و${db.u} آحاد.`, `Below it we put ${b}: ${db.h} hundreds, ${db.t} tens and ${db.u} ones.`, `En dessous, ${b} : ${db.h} centaines, ${db.t} dizaines et ${db.u} unités.`, `Debajo ponemos ${b}: ${db.h} centenas, ${db.t} decenas y ${db.u} unidades.`, `Por baixo pomos ${b}: ${db.h} centenas, ${db.t} dezenas e ${db.u} unidades.`),
        run(S) { B = makeRow(S, b, 1.3); const l = label('+ ' + b, { scale: .45 }); l.position.set(-4.9, .4, 1.3); S.group.add(l); rowLbl.push(l); } });
      const u = da.u + db.u, carryU = u >= 10;
      st.push({ say: () => carryU ? t(`نجمع الآحاد: ${da.u} + ${db.u} = ${u}. كل 10 آحاد تكوّن عشرة واحدة، ننقلها إلى خانة العشرات.`, `Add the ones: ${da.u} + ${db.u} = ${u}. Ten ones join into one ten and move to the tens column.`, `Unités : ${da.u} + ${db.u} = ${u}. Dix unités forment une dizaine, qui passe dans la colonne des dizaines.`, `Unidades: ${da.u} + ${db.u} = ${u}. Diez unidades forman una decena, que pasa a la columna de las decenas.`, `Unidades: ${da.u} + ${db.u} = ${u}. Dez unidades formam uma dezena, que passa para a coluna das dezenas.`)
                                    : t(`نجمع الآحاد: ${da.u} + ${db.u} = ${u}.`, `Add the ones: ${da.u} + ${db.u} = ${u}.`, `Unités : ${da.u} + ${db.u} = ${u}.`, `Unidades: ${da.u} + ${db.u} = ${u}.`, `Unidades: ${da.u} + ${db.u} = ${u}.`),
        run(S) { A.u.push(...B.u); B.u = []; relayout(S, { h: [], t: [], u: A.u }, -1.2);
          if (carryU) { const ten = A.u.splice(0, 10); ten.forEach((o, i) => S.move(o, COLX.u - .9 + i * 0 , U / 2, -1.2 - .9 + i * U, .6, 1.0 + i * .02, .3)); const rod = piece('t'); rod.position.set(COLX.u - .9, U / 2, -1.2); S.group.add(rod); S.fade(rod, 0, 0); S.fade(rod, 1, .3, 1.8); ten.forEach(o => S.fade(o, 0, .3, 1.8)); A.t.push(rod); S.move(rod, ...slot('t', A.t.length - 1, -1.2), .9, 2.3, 1); relayout(S, { h: [], t: [], u: A.u }, -1.2, 2.3); } } });
      const tt = da.t + db.t + (carryU ? 1 : 0), carryT = tt >= 10;
      st.push({ say: () => t(`نجمع العشرات: ${da.t} + ${db.t}${carryU ? ' + 1' : ''} = ${tt}${carryT ? '. كل 10 عشرات تكوّن مئة واحدة، ننقلها إلى خانة المئات.' : '.'}`, `Add the tens: ${da.t} + ${db.t}${carryU ? ' + 1' : ''} = ${tt}${carryT ? '. Ten tens make one hundred, which moves up.' : '.'}`, `Dizaines : ${da.t} + ${db.t}${carryU ? ' + 1' : ''} = ${tt}${carryT ? '. Dix dizaines font une centaine.' : '.'}`, `Decenas: ${da.t} + ${db.t}${carryU ? ' + 1' : ''} = ${tt}${carryT ? '. Diez decenas forman una centena.' : '.'}`, `Dezenas: ${da.t} + ${db.t}${carryU ? ' + 1' : ''} = ${tt}${carryT ? '. Dez dezenas formam uma centena.' : '.'}`),
        run(S) { A.t.push(...B.t); B.t = []; relayout(S, { h: [], t: A.t, u: [] }, -1.2);
          if (carryT) { const ten = A.t.splice(0, 10); ten.forEach((o, i) => S.move(o, -1.45 + (i - 4.5) * U, U / 2, -1.2, .6, 1.0)); const fl = piece('h'); fl.position.set(-1.45, U / 2, -1.2); S.group.add(fl); S.fade(fl, 0, 0); S.fade(fl, 1, .3, 1.8); ten.forEach(o => S.fade(o, 0, .3, 1.8)); A.h.push(fl); S.move(fl, ...slot('h', A.h.length - 1, -1.2), .9, 2.3, 1); relayout(S, { h: [], t: A.t, u: [] }, -1.2, 2.3); } } });
      const hh = da.h + db.h + (carryT ? 1 : 0), sum = a + b;
      st.push({ say: () => t(`نجمع المئات: ${hh}. الناتج ${a} + ${b} = ${sum}.`, `Add the hundreds: ${hh}. So ${a} + ${b} = ${sum}.`, `Centaines : ${hh}. Donc ${a} + ${b} = ${sum}.`, `Centenas: ${hh}. Así que ${a} + ${b} = ${sum}.`, `Centenas: ${hh}. Logo ${a} + ${b} = ${sum}.`),
        run(S) { A.h.push(...B.h); B.h = []; relayout(S, { h: A.h, t: [], u: [] }, -1.2); rowLbl.forEach(l => S.fade(l, 0)); const l = label(`${a} + ${b} = ${sum}`, { scale: .5, bg: 'rgba(40,30,12,.9)' }); l.position.set(0, .6, 2.9); S.group.add(l); S.fade(l, 0, 0); S.fade(l, 1, .6, .9); } });
      return st;
    }
  };

  SIMS['pv-sub'] = {
    op: '−',
    title: () => t('الطرح بالقيمة المكانية', 'Subtracting with place value', 'Soustraction avec la valeur de position', 'Resta con valor posicional', 'Subtração com valor posicional'),
    params: [['a', 432, 2, 999], ['b', 175, 1, 998]],
    steps(p) {
      let a = Math.max(p.a, p.b), b = Math.min(p.a, p.b); const da = digits(a), db = digits(b); let A; const st = [];
      st.push({ say: () => t(`لدينا ${a}: ${da.h} مئات و${da.t} عشرات و${da.u} آحاد، ونريد أن نطرح منه ${b}.`, `We have ${a}: ${da.h} hundreds, ${da.t} tens, ${da.u} ones. We take away ${b}.`, `On a ${a} : ${da.h} centaines, ${da.t} dizaines, ${da.u} unités. On enlève ${b}.`, `Tenemos ${a}: ${da.h} centenas, ${da.t} decenas, ${da.u} unidades. Quitamos ${b}.`, `Temos ${a}: ${da.h} centenas, ${da.t} dezenas, ${da.u} unidades. Tiramos ${b}.`),
        run(S) { S.frame(12.5, .3, .9); colHeads(S); A = makeRow(S, a, 0); const l = label(`${a} − ${b}`, { scale: .45 }); l.position.set(-4.9, .5, 0); S.group.add(l); } });
      const away = (S, arr, n, delay) => { const gone = arr.splice(arr.length - n, n); gone.forEach((o, i) => { S.move(o, o.position.x + 1.5, 1.6, 3.6, .8, delay + i * .06, .6); S.fade(o, 0, .4, delay + .6 + i * .06); }); };
      const breakOne = (S, from, to, kind, delay) => { // one rod -> 10 ones, or one flat -> 10 rods
        const big = from.pop(); S.fade(big, 0, .3, delay + .5); const xs = big.position.clone();
        for (let i = 0; i < 10; i++) { const o = piece(kind); o.position.copy(xs); o.position.y += .3; S.group.add(o); S.fade(o, 0, 0); S.fade(o, 1, .25, delay + .5); to.push(o); }
        relayout(S, { h: [], t: kind === 't' ? to : [], u: kind === 'u' ? to : [] }, 0, delay + .9);
      };
      const borrowU = da.u < db.u; let u = da.u, tn = da.t, h = da.h;
      st.push({ say: () => borrowU ? t(`الآحاد: ${da.u} أقل من ${db.u}، لذلك نفكّ عشرة واحدة إلى 10 آحاد: ${da.u + 10} − ${db.u} = ${da.u + 10 - db.u}.`, `Ones: ${da.u} is less than ${db.u}, so we break one ten into 10 ones: ${da.u + 10} − ${db.u} = ${da.u + 10 - db.u}.`, `Unités : ${da.u} < ${db.u}, on casse une dizaine en 10 unités : ${da.u + 10} − ${db.u} = ${da.u + 10 - db.u}.`, `Unidades: ${da.u} < ${db.u}, rompemos una decena en 10 unidades: ${da.u + 10} − ${db.u} = ${da.u + 10 - db.u}.`, `Unidades: ${da.u} < ${db.u}, partimos uma dezena em 10 unidades: ${da.u + 10} − ${db.u} = ${da.u + 10 - db.u}.`)
                                      : t(`الآحاد: ${da.u} − ${db.u} = ${da.u - db.u}.`, `Ones: ${da.u} − ${db.u} = ${da.u - db.u}.`, `Unités : ${da.u} − ${db.u} = ${da.u - db.u}.`, `Unidades: ${da.u} − ${db.u} = ${da.u - db.u}.`, `Unidades: ${da.u} − ${db.u} = ${da.u - db.u}.`),
        run(S) { let d = 0; if (borrowU) { if (!A.t.length) breakOne(S, A.h, A.t, 't', 0), d = 1.4; breakOne(S, A.t, A.u, 'u', d); d += 1.6; } away(S, A.u, db.u, d); } });
      if (borrowU) { u += 10; tn -= 1; } if (tn < 0) { tn += 10; h -= 1; }
      const borrowT = tn < db.t;
      st.push({ say: () => borrowT ? t(`العشرات: ${tn} أقل من ${db.t}، لذلك نفكّ مئة واحدة إلى 10 عشرات: ${tn + 10} − ${db.t} = ${tn + 10 - db.t}.`, `Tens: ${tn} is less than ${db.t}, so we break a hundred into 10 tens: ${tn + 10} − ${db.t} = ${tn + 10 - db.t}.`, `Dizaines : ${tn} < ${db.t}, on casse une centaine : ${tn + 10} − ${db.t} = ${tn + 10 - db.t}.`, `Decenas: ${tn} < ${db.t}, rompemos una centena: ${tn + 10} − ${db.t} = ${tn + 10 - db.t}.`, `Dezenas: ${tn} < ${db.t}, partimos uma centena: ${tn + 10} − ${db.t} = ${tn + 10 - db.t}.`)
                                      : t(`العشرات: ${tn} − ${db.t} = ${tn - db.t}.`, `Tens: ${tn} − ${db.t} = ${tn - db.t}.`, `Dizaines : ${tn} − ${db.t} = ${tn - db.t}.`, `Decenas: ${tn} − ${db.t} = ${tn - db.t}.`, `Dezenas: ${tn} − ${db.t} = ${tn - db.t}.`),
        run(S) { let d = 0; if (borrowT) { breakOne(S, A.h, A.t, 't', 0); d = 1.6; } away(S, A.t, db.t, d); } });
      st.push({ say: () => t(`المئات: ${borrowT ? h - 1 : h} − ${db.h}. الناتج ${a} − ${b} = ${a - b}.`, `Hundreds: ${borrowT ? h - 1 : h} − ${db.h}. So ${a} − ${b} = ${a - b}.`, `Centaines : ${borrowT ? h - 1 : h} − ${db.h}. Donc ${a} − ${b} = ${a - b}.`, `Centenas: ${borrowT ? h - 1 : h} − ${db.h}. Así que ${a} − ${b} = ${a - b}.`, `Centenas: ${borrowT ? h - 1 : h} − ${db.h}. Logo ${a} − ${b} = ${a - b}.`),
        run(S) { away(S, A.h, db.h, 0); const l = label(`${a} − ${b} = ${a - b}`, { scale: .5, bg: 'rgba(40,30,12,.9)' }); l.position.set(0, .6, 2.9); S.group.add(l); S.fade(l, 0, 0); S.fade(l, 1, .6, 1); } });
      return st;
    }
  };

  // ---------- multiplication as equal groups on plates
  function plate(r = .7) { const g = new THREE.CylinderGeometry(r, r * .78, .07, 48); const o = new THREE.Mesh(g, MAT.plate.clone()); o.castShadow = o.receiveShadow = true; return o; }
  const ballMat = () => new THREE.MeshPhysicalMaterial({ color: 0xc8362a, roughness: .35, clearcoat: .8, clearcoatRoughness: .15, sheen: .3 });
  function apple() { const g = new THREE.Group(); const b = new THREE.Mesh(new THREE.SphereGeometry(.13, 24, 16), ballMat()); b.scale.y = .9; b.castShadow = true; g.add(b); const s = new THREE.Mesh(new THREE.CylinderGeometry(.01, .012, .07, 6), new THREE.MeshStandardMaterial({ color: 0x4a3018 })); s.position.y = .13; g.add(s); return g; }
  function ringPos(i, n, r) { if (n === 1) return [0, 0]; const per = Math.min(n, 6), ring = Math.floor(i / per); const k = i % per, rr = ring === 0 && n > 6 ? .12 : r * (ring ? .45 : 1); const a = k / Math.min(per, n - ring * per) * Math.PI * 2; return n <= 6 || ring ? [Math.cos(a) * r * (ring ? 1 : .45), Math.sin(a) * r * (ring ? 1 : .45)] : [Math.cos(a) * rr, Math.sin(a) * rr]; }
  function gridIn(i, n, r) { const c = Math.ceil(Math.sqrt(n)); const x = i % c, y = Math.floor(i / c), rows = Math.ceil(n / c), sp = Math.min(.29, (r * 1.4) / c); return [(x - (c - 1) / 2) * sp, (y - (rows - 1) / 2) * sp]; }
  function platesLayout(n) { const cols = n <= 3 ? n : n <= 4 ? 2 : n <= 6 ? 3 : n <= 9 ? 3 : 4; const rows = Math.ceil(n / cols); return i => [((i % cols) - (cols - 1) / 2) * 1.9, (Math.floor(i / cols) - (rows - 1) / 2) * 1.9]; }
  SIMS['mul-groups'] = {
    op: '×',
    title: () => t('الضرب: مجموعات متساوية', 'Multiplication: equal groups', 'Multiplication : groupes égaux', 'Multiplicación: grupos iguales', 'Multiplicação: grupos iguais'),
    params: [['b', 3, 1, 12], ['a', 4, 1, 10]],
    steps(p) {
      const a = p.a, b = p.b; let items = [], P = []; const st = [];
      st.push({ say: () => t(`${b} × ${a} أي ${b} مجموعات، في كل مجموعة ${a}. نضع ${b} أطباق.`, `${b} × ${a} means ${b} groups of ${a}. We set out ${b} plates.`, `${b} × ${a}, c'est ${b} groupes de ${a}. On pose ${b} assiettes.`, `${b} × ${a} son ${b} grupos de ${a}. Ponemos ${b} platos.`, `${b} × ${a} são ${b} grupos de ${a}. Pomos ${b} pratos.`),
        run(S) { const L = platesLayout(b); S.frame(b > 6 ? 12 : b > 3 ? 10 : 8, 0, .95); for (let i = 0; i < b; i++) { const pl = plate(); const [x, z] = L(i); pl.position.set(x, .035, z); S.group.add(pl); S.pop(pl, i * .08); P.push([x, z]); } } });
      st.push({ say: () => t(`نضع في كل طبق ${a}.`, `We put ${a} on each plate.`, `On met ${a} dans chaque assiette.`, `Ponemos ${a} en cada plato.`, `Pomos ${a} em cada prato.`),
        run(S) { let k = 0; P.forEach(([x, z], g) => { for (let i = 0; i < a; i++) { const o = apple(); const [dx, dz] = gridIn(i, a, .6); o.position.set(x + dx, .2, z + dz); S.group.add(o); o.position.y = 3; S.move(o, x + dx, .19, z + dz, .55, (k++) * .05, 0); items.push(o); } }); } });
      st.push({ say: () => t(`نَعُدّ المجموعات كلها: ${Array(b).fill(a).join(' + ')} = ${a * b}. إذن ${b} × ${a} = ${a * b}.`, `Count all groups: ${Array(b).fill(a).join(' + ')} = ${a * b}. So ${b} × ${a} = ${a * b}.`, `On compte : ${Array(b).fill(a).join(' + ')} = ${a * b}. Donc ${b} × ${a} = ${a * b}.`, `Contamos: ${Array(b).fill(a).join(' + ')} = ${a * b}. Así que ${b} × ${a} = ${a * b}.`, `Contamos: ${Array(b).fill(a).join(' + ')} = ${a * b}. Logo ${b} × ${a} = ${a * b}.`),
        run(S) { P.forEach(([x, z], g) => { const l = label(String(a * (g + 1)), { scale: .3 }); l.position.set(x, .75, z); S.group.add(l); S.fade(l, 0, 0); S.fade(l, 1, .3, g * .45); }); const l = label(`${b} × ${a} = ${a * b}`, { scale: .5, bg: 'rgba(40,30,12,.9)' }); l.position.set(0, 2, -1); S.group.add(l); S.fade(l, 0, 0); S.fade(l, 1, .5, b * .45 + .2); } });
      return st;
    }
  };

  // ---------- multiplication as area: tiles, or split into tens and ones for bigger numbers
  SIMS['mul-area'] = {
    op: '×',
    title: () => t('الضرب: نموذج المساحة', 'Multiplication: the area model', "Multiplication : le modèle d'aire", 'Multiplicación: el modelo de área', 'Multiplicação: o modelo de área'),
    params: [['a', 23, 1, 99], ['b', 14, 1, 99]],
    steps(p) {
      const a = p.a, b = p.b; const st = []; const parts = n => n >= 10 && n % 10 ? [n - n % 10, n % 10] : [n];
      const pa = parts(a), pb = parts(b), sc = 6 / Math.max(a, b), cols = [0xc98d45, 0xd9a85f, 0xe8c58c, 0xb07a3c];
      st.push({ say: () => t(`${a} × ${b} هي مساحة مستطيل طوله ${a} وعرضه ${b}.`, `${a} × ${b} is the area of a rectangle ${a} long and ${b} wide.`, `${a} × ${b}, c'est l'aire d'un rectangle de ${a} sur ${b}.`, `${a} × ${b} es el área de un rectángulo de ${a} por ${b}.`, `${a} × ${b} é a área de um retângulo de ${a} por ${b}.`),
        run(S) { S.frame(10, 0, 1.05); const fr = new THREE.Mesh(new THREE.BoxGeometry(a * sc + .1, .04, b * sc + .1), MAT.dark); fr.position.y = .02; fr.receiveShadow = true; S.group.add(fr);
          const la = label(String(a), { scale: .38 }); la.position.set(0, .2, -b * sc / 2 - .45); S.group.add(la); const lb = label(String(b), { scale: .38 }); lb.position.set(-a * sc / 2 - .5, .2, 0); S.group.add(lb);
          if (a <= 12 && b <= 12) { let k = 0; for (let i = 0; i < a; i++) for (let j = 0; j < b; j++) { const o = new THREE.Mesh(new THREE.BoxGeometry(sc * .94, .12, sc * .94), MAT.unit.clone()); o.castShadow = true; o.position.set((i - (a - 1) / 2) * sc, .1, (j - (b - 1) / 2) * sc); S.group.add(o); S.pop(o, (k++) * .012); } } } });
      if (pa.length > 1 || pb.length > 1) {
        st.push({ say: () => t(`نقسم ${a} = ${pa.join(' + ')} و${b} = ${pb.join(' + ')}، فينقسم المستطيل إلى ${pa.length * pb.length} أجزاء.`, `Split ${a} = ${pa.join(' + ')} and ${b} = ${pb.join(' + ')}, so the rectangle splits into ${pa.length * pb.length} parts.`, `On décompose ${a} = ${pa.join(' + ')} et ${b} = ${pb.join(' + ')} : ${pa.length * pb.length} parties.`, `Descomponemos ${a} = ${pa.join(' + ')} y ${b} = ${pb.join(' + ')}: ${pa.length * pb.length} partes.`, `Decompomos ${a} = ${pa.join(' + ')} e ${b} = ${pb.join(' + ')}: ${pa.length * pb.length} partes.`),
          run(S) { let x0 = -a * sc / 2, k = 0; pa.forEach(w => { let z0 = -b * sc / 2; pb.forEach(h => { const o = new THREE.Mesh(new THREE.BoxGeometry(w * sc - .06, .18, h * sc - .06), new THREE.MeshPhysicalMaterial({ color: cols[k % 4], roughness: .5, clearcoat: .4 })); o.castShadow = true; o.position.set(x0 + w * sc / 2, .12, z0 + h * sc / 2); S.group.add(o); S.pop(o, k * .25);
            const l = label(`${w}×${h} = ${w * h}`, { scale: .3 }); l.position.set(o.position.x, .5, o.position.z); S.group.add(l); S.fade(l, 0, 0); S.fade(l, 1, .3, .4 + k * .25); z0 += h * sc; k++; }); x0 += w * sc; }); } });
      }
      const terms = []; pa.forEach(w => pb.forEach(h => terms.push(w * h)));
      st.push({ say: () => t(`المساحة الكلية = ${terms.join(' + ')} = ${a * b}.`, `Total area = ${terms.join(' + ')} = ${a * b}.`, `Aire totale = ${terms.join(' + ')} = ${a * b}.`, `Área total = ${terms.join(' + ')} = ${a * b}.`, `Área total = ${terms.join(' + ')} = ${a * b}.`),
        run(S) { const l = label(`${a} × ${b} = ${a * b}`, { scale: .5, bg: 'rgba(40,30,12,.9)' }); l.position.set(0, 1.6, 0); S.group.add(l); S.fade(l, 0, 0); S.fade(l, 1, .5, .2); } });
      return st;
    }
  };

  // ---------- division as fair sharing, with the remainder left in the middle
  SIMS['div-share'] = {
    op: '÷',
    title: () => t('القسمة: التوزيع بالتساوي', 'Division: sharing fairly', 'Division : partager équitablement', 'División: repartir por igual', 'Divisão: partilhar igualmente'),
    params: [['a', 14, 1, 60], ['b', 4, 1, 9]],
    steps(p) {
      const a = p.a, b = p.b, q = Math.floor(a / b), r = a % b; let items = [], P = []; const st = [];
      st.push({ say: () => t(`لدينا ${a} تفاحة، ونريد أن نوزّعها بالتساوي على ${b} أطباق.`, `We have ${a} apples to share fairly on ${b} plates.`, `On a ${a} pommes à partager sur ${b} assiettes.`, `Tenemos ${a} manzanas para repartir en ${b} platos.`, `Temos ${a} maçãs para partilhar por ${b} pratos.`),
        run(S) { S.frame(b > 6 ? 12 : 10, 0, 1.0); const L = platesLayout(b); for (let i = 0; i < b; i++) { const pl = plate(); const [x, z] = L(i); pl.position.set(x, .035, z + .8); S.group.add(pl); P.push([x, z + .8]); }
          const bowl = new THREE.Mesh(new THREE.CylinderGeometry(.85, .6, .35, 48, 1, true), MAT.glass.clone()); bowl.position.set(0, .18, -2.4); S.group.add(bowl);
          for (let i = 0; i < a; i++) { const o = apple(); const ang = i * 2.4, rr = .15 + .55 * Math.sqrt(i / a); o.position.set(Math.cos(ang) * rr, .14 + Math.floor(i / 12) * .2, -2.4 + Math.sin(ang) * rr); S.group.add(o); items.push(o); } } });
      st.push({ say: () => t(`نوزّعها واحدةً واحدةً على الأطباق بالتناوب...`, `We hand them out one at a time, plate by plate...`, `On distribue une par une, assiette par assiette...`, `Repartimos una a una, plato por plato...`, `Distribuímos uma a uma, prato a prato...`),
        run(S) { const cnt = Array(b).fill(0); for (let i = 0; i < q * b; i++) { const g = i % b, k = cnt[g]++; const [dx, dz] = gridIn(k, q, .6); S.move(items[i], P[g][0] + dx, .19, P[g][1] + dz, .5, i * .14, .9); } } });
      st.push({ say: () => r ? t(`أخذ كل طبق ${q}، وبقي ${r} لا يمكن توزيعها بالتساوي: هذا هو الباقي. ${a} ÷ ${b} = ${q} والباقي ${r}.`, `Each plate got ${q}, and ${r} are left that can't be shared fairly: the remainder. ${a} ÷ ${b} = ${q} remainder ${r}.`, `Chaque assiette a ${q}, il en reste ${r} : le reste. ${a} ÷ ${b} = ${q} reste ${r}.`, `Cada plato tiene ${q} y sobran ${r}: el resto. ${a} ÷ ${b} = ${q} resto ${r}.`, `Cada prato tem ${q} e sobram ${r}: o resto. ${a} ÷ ${b} = ${q} resto ${r}.`)
                              : t(`أخذ كل طبق ${q}، ولا يوجد باقٍ. ${a} ÷ ${b} = ${q}.`, `Each plate got ${q}, nothing left over. ${a} ÷ ${b} = ${q}.`, `Chaque assiette a ${q}, sans reste. ${a} ÷ ${b} = ${q}.`, `Cada plato tiene ${q}, sin resto. ${a} ÷ ${b} = ${q}.`, `Cada prato tem ${q}, sem resto. ${a} ÷ ${b} = ${q}.`),
        run(S) { P.forEach(([x, z]) => { const l = label(String(q), { scale: .3 }); l.position.set(x, .75, z); S.group.add(l); });
          for (let i = q * b; i < a; i++) { const o = items[i]; o.children[0].material.emissive = new THREE.Color(0x553300); S.move(o, (i - q * b - (r - 1) / 2) * .32, .3, -1.2, .6, (i - q * b) * .1, .5); }
          const l = label(r ? `${a} ÷ ${b} = ${q}  (${t('الباقي', 'remainder', 'reste', 'resto', 'resto')} ${r})` : `${a} ÷ ${b} = ${q}`, { scale: .5, bg: 'rgba(40,30,12,.9)' }); l.position.set(0, 1.9, -1); S.group.add(l); S.fade(l, 0, 0); S.fade(l, 1, .5, .6); } });
      return st;
    }
  };

  // ---------- fractions: a real pie cut into equal slices
  SIMS['fraction-pizza'] = {
    op: '/',
    title: () => t('الكسور', 'Fractions', 'Fractions', 'Fracciones', 'Frações'),
    params: [['a', 3, 1, 12], ['b', 8, 2, 12]],
    steps(p) {
      const d = p.b, n = Math.min(p.a, d); let sl = []; const st = [];
      const crustM = () => new THREE.MeshPhysicalMaterial({ color: 0xc98a3e, roughness: .75, sheen: .4 }), topM = () => new THREE.MeshPhysicalMaterial({ color: 0xd9a441, roughness: .55, clearcoat: .3 });
      const slice = (i, cnt) => { const g = new THREE.Group(), th = Math.PI * 2 / cnt; const base = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.6, .14, 48, 1, false, i * th, th * .985), crustM()); base.castShadow = base.receiveShadow = true; g.add(base);
        const top = new THREE.Mesh(new THREE.CylinderGeometry(1.45, 1.45, .05, 48, 1, false, i * th, th * .985), topM()); top.position.y = .09; g.add(top);
        for (let k = 0; k < 2; k++) { const a = i * th + th * (k + 1) / 3, rr = .55 + k * .45; const pep = new THREE.Mesh(new THREE.CylinderGeometry(.14, .14, .03, 20), MAT.red.clone()); pep.position.set(Math.sin(a) * rr, .125, Math.cos(a) * rr); g.add(pep); }
        g.userData.mid = i * th + th / 2; return g; };
      st.push({ say: () => t('هذه بيتزا كاملة، أي واحد صحيح.', 'Here is a whole pizza: one whole.', 'Voici une pizza entière : une unité.', 'Aquí hay una pizza entera: una unidad.', 'Aqui está uma piza inteira: uma unidade.'),
        run(S) { S.frame(7, 0, .95); const board = new THREE.Mesh(new THREE.CylinderGeometry(1.9, 1.9, .08, 64), new THREE.MeshPhysicalMaterial({ map: wood('#8a5a32', '50,25,8'), roughness: .6 })); board.position.y = .04; board.receiveShadow = true; S.group.add(board); const whole = slice(0, 1); whole.position.y = .15; whole.name = 'whole'; S.group.add(whole); } });
      st.push({ say: () => t(`نقسمها إلى ${d} قطع متساوية. كل قطعة = 1/${d}.`, `Cut it into ${d} equal slices. Each slice is 1/${d}.`, `On la coupe en ${d} parts égales. Chaque part = 1/${d}.`, `La cortamos en ${d} partes iguales. Cada parte = 1/${d}.`, `Cortamos em ${d} partes iguais. Cada parte = 1/${d}.`),
        run(S) { const w = S.group.getObjectByName('whole'); if (w) S.group.remove(w); for (let i = 0; i < d; i++) { const s = slice(i, d); s.position.y = .15; S.group.add(s); sl.push(s); const m = s.userData.mid; S.move(s, Math.sin(m) * .12, .15, Math.cos(m) * .12, .6, i * .05, 0); } } });
      st.push({ say: () => t(`نأخذ ${n} من ${d} قطع: هذا هو الكسر ${n}/${d}. البسط ${n} (ما أخذناه)، والمقام ${d} (عدد القطع كلها).`, `Take ${n} of the ${d} slices: that's ${n}/${d}. The numerator ${n} is what we took, the denominator ${d} is all the slices.`, `On prend ${n} parts sur ${d} : c'est ${n}/${d}. Numérateur ${n}, dénominateur ${d}.`, `Tomamos ${n} de ${d} partes: eso es ${n}/${d}. Numerador ${n}, denominador ${d}.`, `Tiramos ${n} de ${d} partes: isso é ${n}/${d}. Numerador ${n}, denominador ${d}.`),
        run(S) { for (let i = 0; i < n; i++) { const s = sl[i], m = s.userData.mid; S.move(s, Math.sin(m) * 1.1, .55, Math.cos(m) * 1.1, .7, i * .12, .3); }
          const l = label(`${n}/${d}`, { scale: .7, bg: 'rgba(40,30,12,.9)' }); l.position.set(0, 1.9, 0); S.group.add(l); S.fade(l, 0, 0); S.fade(l, 1, .5, .6); } });
      const g = (x, y) => y ? g(y, x % y) : x, k = g(n, d);
      st.push({ say: () => k > 1 ? t(`${n}/${d} = ${n / k}/${d / k} بقسمة البسط والمقام على ${k}. وهذا يساوي ${fmtN(n / d)} أو ${fmtN(n / d * 100)}%.`, `${n}/${d} = ${n / k}/${d / k}, dividing top and bottom by ${k}. It equals ${fmtN(n / d)} or ${fmtN(n / d * 100)}%.`, `${n}/${d} = ${n / k}/${d / k} (on divise par ${k}). Cela fait ${fmtN(n / d)} soit ${fmtN(n / d * 100)} %.`, `${n}/${d} = ${n / k}/${d / k} (dividimos entre ${k}). Es ${fmtN(n / d)} o ${fmtN(n / d * 100)} %.`, `${n}/${d} = ${n / k}/${d / k} (dividimos por ${k}). É ${fmtN(n / d)} ou ${fmtN(n / d * 100)} %.`)
                                : t(`${n}/${d} يساوي ${fmtN(n / d)} أو ${fmtN(n / d * 100)}%.`, `${n}/${d} equals ${fmtN(n / d)} or ${fmtN(n / d * 100)}%.`, `${n}/${d} = ${fmtN(n / d)} soit ${fmtN(n / d * 100)} %.`, `${n}/${d} = ${fmtN(n / d)} o ${fmtN(n / d * 100)} %.`, `${n}/${d} = ${fmtN(n / d)} ou ${fmtN(n / d * 100)} %.`),
        run(S) { const l = label(`= ${fmtN(n / d)} = ${fmtN(n / d * 100)}%`, { scale: .4 }); l.position.set(0, .5, 2.4); S.group.add(l); S.fade(l, 0, 0); S.fade(l, 1, .5, .2); } });
      return st;
    }
  };

  // ---------- decimals on a brass ruler, zooming into tenths and hundredths
  SIMS['decimal-line'] = {
    title: () => t('الكسور العشرية على خط الأعداد', 'Decimals on the number line', 'Décimaux sur la droite graduée', 'Decimales en la recta numérica', 'Decimais na reta numérica'),
    params: [['a', 37, 1, 99]],
    steps(p) {
      const v = p.a / 100, tenth = Math.floor(p.a / 10) / 10; const st = []; let marker, ruler;
      const W = 8;
      const makeRuler = (lo, hi, step, big) => { const g = new THREE.Group(); const bar = new THREE.Mesh(new THREE.BoxGeometry(W + .4, .08, .9), MAT.cream.clone()); bar.position.y = .04; bar.castShadow = bar.receiveShadow = true; g.add(bar);
        const n = Math.round((hi - lo) / step); for (let i = 0; i <= n; i++) { const x = -W / 2 + i * W / n, major = i % big === 0; const tk = new THREE.Mesh(new THREE.BoxGeometry(.025, .02, major ? .4 : .22), MAT.dark); tk.position.set(x, .09, -.25 + (major ? .05 : -.04)); g.add(tk);
          if (major || n <= 10) { const l = label(fmtN(lo + i * step), { scale: .22, bg: false, color: '#20160a' }); l.position.set(x, .12, .22); l.material.depthTest = true; g.add(l); } } return g; };
      const pin = () => { const g = new THREE.Group(); const c = new THREE.Mesh(new THREE.ConeGeometry(.12, .4, 24), MAT.gold); c.rotation.x = Math.PI; c.position.y = .35; c.castShadow = true; g.add(c); const s = new THREE.Mesh(new THREE.SphereGeometry(.12, 24, 16), MAT.gold); s.position.y = .6; g.add(s); return g; };
      const X = (val, lo, hi) => -W / 2 + (val - lo) / (hi - lo) * W;
      st.push({ say: () => t('هذا خط الأعداد من 0 إلى 1، مقسَّم إلى 10 أجزاء متساوية: كل جزء عُشر واحد (0.1).', 'This number line goes from 0 to 1, split into 10 equal parts: each is a tenth (0.1).', 'Cette droite va de 0 à 1, en 10 parts égales : chacune vaut un dixième (0,1).', 'Esta recta va de 0 a 1, en 10 partes iguales: cada una es una décima (0,1).', 'Esta reta vai de 0 a 1, em 10 partes iguais: cada uma é uma décima (0,1).'),
        run(S) { S.frame(13, 0, .9); ruler = makeRuler(0, 1, .1, 1); S.group.add(ruler); marker = pin(); marker.position.set(X(0, 0, 1), 0, -.1); S.group.add(marker); } });
      st.push({ say: () => t(`${fmtN(v)} يبدأ بـ ${fmtN(tenth)}، إذن يقع بين ${fmtN(tenth)} و${fmtN(tenth + .1)}.`, `${fmtN(v)} starts with ${fmtN(tenth)}: it lies between ${fmtN(tenth)} and ${fmtN(tenth + .1)}.`, `${fmtN(v)} commence par ${fmtN(tenth)} : il est entre ${fmtN(tenth)} et ${fmtN(tenth + .1)}.`, `${fmtN(v)} empieza por ${fmtN(tenth)}: está entre ${fmtN(tenth)} y ${fmtN(tenth + .1)}.`, `${fmtN(v)} começa por ${fmtN(tenth)}: está entre ${fmtN(tenth)} e ${fmtN(tenth + .1)}.`),
        run(S) { S.move(marker, X(tenth, 0, 1), 0, -.1, 1, 0, .4); const hl = new THREE.Mesh(new THREE.BoxGeometry(W / 10, .01, .9), new THREE.MeshBasicMaterial({ color: 0xe0b468, transparent: true, opacity: .35 })); hl.position.set(X(tenth + .05, 0, 1), .085, 0); S.group.add(hl); } });
      st.push({ say: () => t(`نكبّر هذا الجزء ونقسمه إلى 10 أجزاء مرة أخرى: كل جزء صغير جزء من مئة (0.01). ${fmtN(v)} = ${Math.floor(p.a / 10)} أعشار و${p.a % 10} أجزاء من مئة.`, `Zoom in and split it into 10 again: each small part is a hundredth (0.01). ${fmtN(v)} = ${Math.floor(p.a / 10)} tenths and ${p.a % 10} hundredths.`, `On zoome et on recoupe en 10 : chaque petite part vaut 0,01. ${fmtN(v)} = ${Math.floor(p.a / 10)} dixièmes et ${p.a % 10} centièmes.`, `Ampliamos y volvemos a dividir en 10: cada parte es una centésima (0,01). ${fmtN(v)} = ${Math.floor(p.a / 10)} décimas y ${p.a % 10} centésimas.`, `Ampliamos e dividimos outra vez em 10: cada parte é uma centésima (0,01). ${fmtN(v)} = ${Math.floor(p.a / 10)} décimas e ${p.a % 10} centésimas.`),
        run(S) { S.fade(ruler, 0, .4); const r2 = makeRuler(tenth, tenth + .1, .01, 5); r2.position.z = 1.6; S.group.add(r2); S.fade(r2, 0, 0); S.fade(r2, 1, .5, .4); S.move(marker, X(v, tenth, tenth + .1), 0, 1.5, 1, .9, .5);
          const l = label(fmtN(v), { scale: .5, bg: 'rgba(40,30,12,.9)' }); l.position.set(X(v, tenth, tenth + .1), 1.3, 1.5); S.group.add(l); S.fade(l, 0, 0); S.fade(l, 1, .4, 1.8); } });
      return st;
    }
  };

  // ---------- percent: a 10 × 10 tray of tiles
  SIMS['percent-bar'] = {
    op: '% ×',
    title: () => t('النسبة المئوية', 'Percentages', 'Pourcentages', 'Porcentajes', 'Percentagens'),
    params: [['a', 35, 0, 100], ['b', 240, 1, 9999]],
    steps(p) {
      const pc = p.a, N = p.b; const st = []; let tiles = [];
      st.push({ say: () => t('هذه لوحة فيها 100 مربع متساوٍ: كل مربع = 1%.', 'This tray has 100 equal tiles: each tile is 1%.', 'Ce plateau a 100 carreaux égaux : chacun vaut 1 %.', 'Esta bandeja tiene 100 casillas iguales: cada una es 1 %.', 'Este tabuleiro tem 100 quadrados iguais: cada um é 1 %.'),
        run(S) { S.frame(8, 0, 1.1); const tray = new THREE.Mesh(new THREE.BoxGeometry(4.4, .1, 4.4), MAT.dark); tray.position.y = .05; tray.receiveShadow = true; S.group.add(tray);
          for (let i = 0; i < 100; i++) { const o = new THREE.Mesh(new THREE.BoxGeometry(.38, .08, .38), MAT.cream.clone()); o.position.set(((i % 10) - 4.5) * .42, .14, (Math.floor(i / 10) - 4.5) * .42); o.castShadow = true; S.group.add(o); tiles.push(o); } } });
      st.push({ say: () => t(`${pc}% تعني ${pc} من كل 100: نلوّن ${pc} مربعًا. أي ${pc}/100 = ${fmtN(pc / 100)}.`, `${pc}% means ${pc} out of every 100: we fill ${pc} tiles. That is ${pc}/100 = ${fmtN(pc / 100)}.`, `${pc} % veut dire ${pc} sur 100 : on colorie ${pc} carreaux. Soit ${pc}/100 = ${fmtN(pc / 100)}.`, `${pc} % significa ${pc} de cada 100: coloreamos ${pc} casillas. Es ${pc}/100 = ${fmtN(pc / 100)}.`, `${pc} % significa ${pc} em cada 100: pintamos ${pc} quadrados. É ${pc}/100 = ${fmtN(pc / 100)}.`),
        run(S) { for (let i = 0; i < pc; i++) { const o = tiles[i]; o.material = MAT.gold.clone(); S.move(o, o.position.x, .2, o.position.z, .25, i * .02, .15); } const l = label(`${pc}% = ${pc}/100 = ${fmtN(pc / 100)}`, { scale: .45 }); l.position.set(0, 1.2, -2.8); S.group.add(l); S.fade(l, 0, 0); S.fade(l, 1, .4, .4); } });
      const res = pc * N / 100;
      st.push({ say: () => t(`${pc}% من ${N} = ${N} × ${pc} ÷ 100 = ${fmtN(res)}.`, `${pc}% of ${N} = ${N} × ${pc} ÷ 100 = ${fmtN(res)}.`, `${pc} % de ${N} = ${N} × ${pc} ÷ 100 = ${fmtN(res)}.`, `${pc} % de ${N} = ${N} × ${pc} ÷ 100 = ${fmtN(res)}.`, `${pc} % de ${N} = ${N} × ${pc} ÷ 100 = ${fmtN(res)}.`),
        run(S) { const l = label(`${pc}% × ${N} = ${fmtN(res)}`, { scale: .5, bg: 'rgba(40,30,12,.9)' }); l.position.set(0, .6, 3.1); S.group.add(l); S.fade(l, 0, 0); S.fade(l, 1, .5, .1); } });
      return st;
    }
  };

  // ---------- squares and square roots with cubes
  function cubeGrid(S, n, delay = 0, y = U / 2) { const arr = []; for (let i = 0; i < n * n; i++) { const o = piece('u'); o.scale.setScalar(1.6); o.position.set(((i % n) - (n - 1) / 2) * U * 1.65, y, (Math.floor(i / n) - (n - 1) / 2) * U * 1.65); S.group.add(o); S.pop(o, delay + i * .015); arr.push(o); } return arr; }
  SIMS['square-cubes'] = {
    title: () => t('التربيع', 'Squaring a number', 'Le carré d\'un nombre', 'El cuadrado de un número', 'O quadrado de um número'),
    params: [['a', 6, 1, 15]],
    steps(p) {
      const n = p.a; const st = [];
      st.push({ say: () => t(`نصفّ ${n} مكعبات في صف واحد.`, `Lay ${n} cubes in a row.`, `On aligne ${n} cubes.`, `Ponemos ${n} cubos en fila.`, `Pomos ${n} cubos em fila.`),
        run(S) { S.frame(3.2 + n * .55, 0, 1.0); for (let i = 0; i < n; i++) { const o = piece('u'); o.scale.setScalar(1.6); o.position.set((i - (n - 1) / 2) * U * 1.65, U * .8, -(n - 1) / 2 * U * 1.65); S.group.add(o); S.pop(o, i * .05); } } });
      st.push({ say: () => t(`ونكوّن ${n} صفوف مثله، فنحصل على مربع ${n} × ${n}. ${n}² = ${n} × ${n} = ${n * n}.`, `Make ${n} such rows: a ${n} × ${n} square. ${n}² = ${n} × ${n} = ${n * n}.`, `On fait ${n} rangées : un carré ${n} × ${n}. ${n}² = ${n * n}.`, `Hacemos ${n} filas: un cuadrado ${n} × ${n}. ${n}² = ${n * n}.`, `Fazemos ${n} filas: um quadrado ${n} × ${n}. ${n}² = ${n * n}.`),
        run(S) { for (let j = 1; j < n; j++) for (let i = 0; i < n; i++) { const o = piece('u'); o.scale.setScalar(1.6); o.position.set((i - (n - 1) / 2) * U * 1.65, U * .8, (j - (n - 1) / 2) * U * 1.65); S.group.add(o); S.pop(o, j * .12 + i * .01); }
          const l = label(`${n}² = ${n * n}`, { scale: .5, bg: 'rgba(40,30,12,.9)' }); l.position.set(0, 1.4 + n * .05, 0); S.group.add(l); S.fade(l, 0, 0); S.fade(l, 1, .5, n * .12 + .2); } });
      return st;
    }
  };
  SIMS['sqrt-cubes'] = {
    title: () => t('الجذر التربيعي', 'Square roots', 'Racine carrée', 'Raíz cuadrada', 'Raiz quadrada'),
    params: [['a', 49, 1, 225]],
    steps(p) {
      const N = p.a, s = Math.floor(Math.sqrt(N)), rest = N - s * s; let cubes = []; const st = [];
      st.push({ say: () => t(`لدينا ${N} مكعبًا، ونريد أن نرتّبها على شكل مربع: طول ضلعه هو √${N}.`, `We have ${N} cubes. Arrange them into a square: its side is √${N}.`, `On a ${N} cubes. Rangeons-les en carré : son côté est √${N}.`, `Tenemos ${N} cubos. Los ordenamos en un cuadrado: su lado es √${N}.`, `Temos ${N} cubos. Arrumamo-los num quadrado: o lado é √${N}.`),
        run(S) { S.frame(3.6 + s * .6, 0, 1.0); for (let i = 0; i < N; i++) { const o = piece('u'); o.scale.setScalar(1.6); const a = i * 2.4, r = .2 + Math.sqrt(i) * .2; o.position.set(Math.cos(a) * r, U * .8 + (i % 3) * .02, Math.sin(a) * r); o.rotation.y = i; S.group.add(o); cubes.push(o); } } });
      st.push({ say: () => rest ? t(`أكبر مربع يمكن تكوينه ${s} × ${s} = ${s * s}، ويتبقى ${rest}. إذن √${N} يقع بين ${s} و${s + 1} (تقريبًا ${fmtN(Math.sqrt(N))}).`, `The biggest square we can make is ${s} × ${s} = ${s * s}, with ${rest} left. So √${N} is between ${s} and ${s + 1} (about ${fmtN(Math.sqrt(N))}).`, `Le plus grand carré possible : ${s} × ${s} = ${s * s}, il reste ${rest}. Donc √${N} est entre ${s} et ${s + 1} (≈ ${fmtN(Math.sqrt(N))}).`, `El mayor cuadrado posible: ${s} × ${s} = ${s * s}, sobran ${rest}. √${N} está entre ${s} y ${s + 1} (≈ ${fmtN(Math.sqrt(N))}).`, `O maior quadrado possível: ${s} × ${s} = ${s * s}, sobram ${rest}. √${N} está entre ${s} e ${s + 1} (≈ ${fmtN(Math.sqrt(N))}).`)
                                 : t(`كوّنت المكعبات مربعًا ${s} × ${s} تمامًا. إذن √${N} = ${s} لأن ${s} × ${s} = ${N}.`, `They make an exact ${s} × ${s} square. So √${N} = ${s}, because ${s} × ${s} = ${N}.`, `Ils forment un carré ${s} × ${s} exact. Donc √${N} = ${s}, car ${s} × ${s} = ${N}.`, `Forman un cuadrado ${s} × ${s} exacto. √${N} = ${s}, porque ${s} × ${s} = ${N}.`, `Formam um quadrado ${s} × ${s} exato. √${N} = ${s}, porque ${s} × ${s} = ${N}.`),
        run(S) { const sp = U * 1.65; cubes.forEach((o, i) => { if (i < s * s) { S.move(o, ((i % s) - (s - 1) / 2) * sp, U * .8, (Math.floor(i / s) - (s - 1) / 2) * sp, .7, i * .02, .5); } else { S.move(o, (s / 2 + 1) * sp, U * .8, ((i - s * s) - (rest - 1) / 2) * sp * .9, .7, i * .02, .5); } S.to(o, 'rotation', new THREE.Euler(0, 0, 0), .5, i * .02); });
          const side = label(String(s), { scale: .4 }); side.position.set(0, .3, -(s / 2 + .9) * sp); S.group.add(side); S.fade(side, 0, 0); S.fade(side, 1, .4, N * .02 + .5);
          const l = label(rest ? `${s} < √${N} < ${s + 1}` : `√${N} = ${s}`, { scale: .5, bg: 'rgba(40,30,12,.9)' }); l.position.set(0, 1.5 + s * .05, 0); S.group.add(l); S.fade(l, 0, 0); S.fade(l, 1, .5, N * .02 + .6); } });
      return st;
    }
  };

  // ================= geometry, data and vectors (v1.9.1) =================
  const RES = (txt, sc = .5) => label(txt, { scale: sc, bg: 'rgba(40,30,12,.9)' });
  const showLate = (S, o, delay) => { S.group.add(o); S.fade(o, 0, 0); S.fade(o, 1, .5, delay); return o; };
  const stone = c => new THREE.MeshPhysicalMaterial({ color: c, roughness: .35, clearcoat: .6, clearcoatRoughness: .2 });
  const PAL = [0xc98d45, 0x5f8fb0, 0x7da36a, 0xb8402e, 0x9a7bb5, 0xd9b46a, 0x4f9e98, 0xc77a8a];
  // a flat polygon plate from math points [x, y] (y = away from the camera)
  function plateOf(pts, color, h = .08) {
    const sh = new THREE.Shape(); pts.forEach(([x, y], i) => i ? sh.lineTo(x, y) : sh.moveTo(x, y)); sh.closePath();
    const g = new THREE.ExtrudeGeometry(sh, { depth: h, bevelEnabled: false }); g.rotateX(-Math.PI / 2);
    const o = new THREE.Mesh(g, typeof color === 'number' ? stone(color) : color); o.castShadow = o.receiveShadow = true; return o;
  }
  // a flat sector, inside a wrapper whose rotation.y turns it: it spans math angles [phi, phi + len]
  function sector(r, lenDeg, color) {
    const w = new THREE.Group(); const m = new THREE.Mesh(new THREE.CircleGeometry(r, 40, 0, lenDeg * Math.PI / 180), new THREE.MeshPhysicalMaterial({ color, roughness: .4, clearcoat: .5, side: THREE.DoubleSide }));
    m.rotation.x = -Math.PI / 2; m.castShadow = true; w.add(m); return w;
  }
  const W3 = (x, y, h = 0) => new THREE.Vector3(x, h, -y);
  const deg = d => d * Math.PI / 180;
  const fx = (n, k = 2) => fmtN(Math.round(n * Math.pow(10, k)) / Math.pow(10, k));

  // ---------- angles of a triangle: tear off the corners and line them up
  SIMS['angles-triangle'] = {
    title: () => t('مجموع زوايا المثلث', 'Angles in a triangle', "Les angles d'un triangle", 'Ángulos de un triángulo', 'Ângulos de um triângulo'),
    params: [['a', 50, 15, 140], ['b', 60, 15, 140]],
    steps(p) {
      let a = p.a, b = p.b; if (a + b > 165) b = 165 - a; const c = 180 - a - b; const st = []; let A, B, C;
      const L = 4.2, AC = L * Math.sin(deg(b)) / Math.sin(deg(a + b)), PA = [-L / 2, -1.2], PB = [L / 2, -1.2], PC = [PA[0] + AC * Math.cos(deg(a)), PA[1] + AC * Math.sin(deg(a))];
      const top = Math.max(PC[1], .2), sh = (top + -1.2) / 2 - .3; [PA, PB, PC].forEach(q => q[1] -= sh);
      const R = .55, P = [0, -2.6];
      st.push({ say: () => t(`هذا مثلث قياسات زواياه ${a}° و${b}° و${c}°.`, `Here is a triangle with angles ${a}°, ${b}° and ${c}°.`, `Voici un triangle d'angles ${a}°, ${b}° et ${c}°.`, `Este triángulo tiene ángulos de ${a}°, ${b}° y ${c}°.`, `Este triângulo tem ângulos de ${a}°, ${b}° e ${c}°.`),
        run(S) { S.frame(10, 0, 1.2); S.group.add(plateOf([PA, PB, PC], 0xefe3c8));
          A = sector(R, a, PAL[0]); A.position.copy(W3(...PA, .1)); B = sector(R, b, PAL[1]); B.position.copy(W3(...PB, .1)); B.rotation.y = deg(180 - b); C = sector(R, c, PAL[2]); C.position.copy(W3(...PC, .1)); C.rotation.y = deg(180 + a);
          [A, B, C].forEach((s, i) => { S.group.add(s); S.pop(s, .2 + i * .15); });
          [[PA, a, a / 2], [PB, b, 180 - b / 2], [PC, c, 180 + a + c / 2]].forEach(([q, v, mid], i) => { const l = label(v + '°', { scale: .3 }); l.position.copy(W3(q[0] + Math.cos(deg(mid)) * (R + .35), q[1] + Math.sin(deg(mid)) * (R + .35), .3)); showLate(S, l, .5 + i * .15); }); } });
      st.push({ say: () => t('نقصّ الزوايا الثلاث ونضعها متجاورة عند نقطة واحدة على خط مستقيم.', 'Tear off the three corners and put them side by side at one point on a straight line.', 'On découpe les trois coins et on les place côte à côte sur une droite.', 'Cortamos las tres esquinas y las juntamos en un punto de una recta.', 'Cortamos os três cantos e juntamo-los num ponto de uma reta.'),
        run(S) { const line = new THREE.Mesh(new THREE.BoxGeometry(3.4, .03, .04), MAT.dark); line.position.copy(W3(P[0], P[1], .02)); showLate(S, line, 0);
          S.move(A, ...W3(...P, .1).toArray(), 1, .2, .6); S.move(C, ...W3(...P, .12).toArray(), 1.1, .5, .6); S.to(C, 'rotation', new THREE.Euler(0, deg(a), 0), 1.1, .5); S.move(B, ...W3(...P, .14).toArray(), 1, .8, .6); } });
      st.push({ say: () => t(`الزوايا الثلاث معًا كوّنت زاوية مستقيمة: ${a}° + ${b}° + ${c}° = 180°. مجموع قياسات زوايا أي مثلث 180°.`, `Together they fill half a turn on the line: ${a}° + ${b}° + ${c}° = 180°. The angles of any triangle add up to 180°.`, `Ensemble ils forment un angle plat : ${a}° + ${b}° + ${c}° = 180°. C'est vrai pour tout triangle.`, `Juntos forman un ángulo llano: ${a}° + ${b}° + ${c}° = 180°. Se cumple en cualquier triángulo.`, `Juntos formam um ângulo raso: ${a}° + ${b}° + ${c}° = 180°. Vale para qualquer triângulo.`),
        run(S) { const l = RES(`${a}° + ${b}° + ${c}° = 180°`, .45); l.position.copy(W3(0, P[1] - .75, .4)); showLate(S, l, .2); } });
      return st;
    }
  };

  // ---------- polygon angles: split into triangles from one corner
  SIMS['polygon-angles'] = {
    title: () => t('زوايا المضلع', 'Angles of a polygon', "Les angles d'un polygone", 'Ángulos de un polígono', 'Ângulos de um polígono'),
    params: [['a', 5, 3, 12]],
    steps(p) {
      const n = p.a, R = 2.1, V = []; for (let i = 0; i < n; i++) { const th = Math.PI / 2 + Math.PI / n + i * 2 * Math.PI / n; V.push([R * Math.cos(th), R * Math.sin(th)]); }
      const names = { 3: t('مثلث', 'triangle', 'triangle', 'triángulo', 'triângulo'), 4: t('شكل رباعي', 'quadrilateral', 'quadrilatère', 'cuadrilátero', 'quadrilátero'), 5: t('شكل خماسي', 'pentagon', 'pentagone', 'pentágono', 'pentágono'), 6: t('شكل سداسي', 'hexagon', 'hexagone', 'hexágono', 'hexágono'), 8: t('شكل ثماني', 'octagon', 'octogone', 'octógono', 'octógono') };
      const nm = names[n] || t(`مضلع ${n} أضلاع`, `${n}-sided polygon`, `polygone à ${n} côtés`, `polígono de ${n} lados`, `polígono de ${n} lados`), sum = (n - 2) * 180; const st = [];
      st.push({ say: () => t(`هذا ${nm}: له ${n} أضلاع و${n} رؤوس و${n} زوايا.`, `This is a ${nm}: ${n} sides, ${n} corners and ${n} angles.`, `Voici un ${nm} : ${n} côtés, ${n} sommets et ${n} angles.`, `Esto es un ${nm}: ${n} lados, ${n} vértices y ${n} ángulos.`, `Isto é um ${nm}: ${n} lados, ${n} vértices e ${n} ângulos.`),
        run(S) { S.frame(9.5, 0, 1.25); S.group.add(plateOf(V, 0xefe3c8, .06)); V.forEach((q, i) => { const s = new THREE.Mesh(new THREE.SphereGeometry(.09, 20, 14), MAT.gold); s.position.copy(W3(q[0], q[1], .1)); S.group.add(s); S.pop(s, i * .06); }); } });
      st.push({ say: () => n === 3 ? t('المثلث هو مثلث واحد أصلًا.', 'A triangle is already one triangle.', 'Un triangle est déjà un triangle.', 'Un triángulo ya es un triángulo.', 'Um triângulo já é um triângulo.')
                                  : t(`نرسم الأقطار من رأس واحد، فينقسم المضلع إلى ${n - 2} مثلثات.`, `Draw diagonals from one corner: the shape splits into ${n - 2} triangles.`, `Depuis un sommet, on trace les diagonales : ${n - 2} triangles.`, `Desde un vértice trazamos diagonales: ${n - 2} triángulos.`, `A partir de um vértice traçamos diagonais: ${n - 2} triângulos.`),
        run(S) { for (let i = 1; i < n - 1; i++) { const tri = plateOf([V[0], V[i], V[i + 1]], PAL[(i - 1) % PAL.length], .1); tri.scale.set(.97, 1, .97); tri.position.y = .02; S.group.add(tri); S.pop(tri, i * .3); } } });
      st.push({ say: () => t(`مجموع زوايا كل مثلث 180°، إذن المجموع = (${n} − 2) × 180° = ${sum}°.${n > 3 ? ` وإذا كان المضلع منتظمًا فقياس كل زاوية = ${fx(sum / n, 1)}°.` : ''}`, `Each triangle has 180°, so the total is (${n} − 2) × 180° = ${sum}°.${n > 3 ? ` In a regular one each angle is ${fx(sum / n, 1)}°.` : ''}`, `Chaque triangle fait 180°, donc la somme vaut (${n} − 2) × 180° = ${sum}°.${n > 3 ? ` S'il est régulier, chaque angle mesure ${fx(sum / n, 1)}°.` : ''}`, `Cada triángulo suma 180°: (${n} − 2) × 180° = ${sum}°.${n > 3 ? ` Si es regular, cada ángulo mide ${fx(sum / n, 1)}°.` : ''}`, `Cada triângulo soma 180°: (${n} − 2) × 180° = ${sum}°.${n > 3 ? ` Se for regular, cada ângulo mede ${fx(sum / n, 1)}°.` : ''}`),
        run(S) { const l = RES(`(${n} − 2) × 180° = ${sum}°`, .45); l.position.copy(W3(0, -R - .8, .5)); showLate(S, l, .1); } });
      return st;
    }
  };

  // ---------- Pythagoras: squares on the three sides
  SIMS['pythagoras'] = {
    title: () => t('نظرية فيثاغورس', "Pythagoras' theorem", 'Théorème de Pythagore', 'Teorema de Pitágoras', 'Teorema de Pitágoras'),
    params: [['a', 3, 1, 8], ['b', 4, 1, 8]],
    steps(p) {
      const a = p.a, b = p.b, c2 = a * a + b * b, c = Math.sqrt(c2), cs = Number.isInteger(c) ? String(c) : `√${c2} ≈ ${fx(c)}`;
      const sc = 4.2 / (a + b), cx = (a - b) / 2, cy = b / 2 - a / 2 + (b - a) / 4; const M = (x, y, h = 0) => W3((x - cx) * sc, (y - cy) * sc, h); const st = [];
      const tri = [[0, 0], [a, 0], [0, b]].map(([x, y]) => [(x - cx) * sc, (y - cy) * sc]);
      st.push({ say: () => t(`مثلث قائم الزاوية، طولا ضلعي القائمة فيه ${a} و${b}. الضلع الأطول المقابل للزاوية القائمة يُسمّى الوتر.`, `A right triangle with legs ${a} and ${b}. The longest side, opposite the right angle, is the hypotenuse.`, `Un triangle rectangle dont les côtés de l'angle droit mesurent ${a} et ${b}. Le plus long côté est l'hypoténuse.`, `Un triángulo rectángulo con catetos ${a} y ${b}. El lado mayor es la hipotenusa.`, `Um triângulo retângulo com catetos ${a} e ${b}. O lado maior é a hipotenusa.`),
        run(S) { S.frame(11, 0, 1.3); S.group.add(plateOf(tri, 0xefe3c8, .1)); const ra = plateOf([[0, 0], [.35, 0], [.35, .35], [0, .35]].map(([x, y]) => [tri[0][0] + x, tri[0][1] + y]), MAT.dark, .11); S.group.add(ra);
          let l = label(String(a), { scale: .32 }); l.position.copy(M(a / 2, .1, .5)); S.group.add(l); l = label(String(b), { scale: .32 }); l.position.copy(M(.1, b / 2, .5)); S.group.add(l); } });
      st.push({ say: () => t(`نرسم مربعًا على كل ضلع من ضلعي القائمة: ${a}² = ${a * a}، و${b}² = ${b * b}.`, `Build a square on each leg: ${a}² = ${a * a} tiles and ${b}² = ${b * b} tiles.`, `On construit un carré sur chaque côté : ${a}² = ${a * a} et ${b}² = ${b * b}.`, `Construimos un cuadrado en cada cateto: ${a}² = ${a * a} y ${b}² = ${b * b}.`, `Construímos um quadrado em cada cateto: ${a}² = ${a * a} e ${b}² = ${b * b}.`),
        run(S) { let k = 0; const tile = (x, y, col) => { const o = new THREE.Mesh(new THREE.BoxGeometry(sc * .92, .12, sc * .92), stone(col)); o.position.copy(M(x + .5, y + .5, .06)); o.castShadow = true; S.group.add(o); S.pop(o, (k++) * .02); };
          for (let i = 0; i < a; i++) for (let j = 0; j < a; j++) tile(i, -a + j, PAL[0]); for (let i = 0; i < b; i++) for (let j = 0; j < b; j++) tile(-b + i, j, PAL[1]);
          let l = label(`${a}² = ${a * a}`, { scale: .32 }); l.position.copy(M(a / 2, -a / 2, .6)); showLate(S, l, k * .02); l = label(`${b}² = ${b * b}`, { scale: .32 }); l.position.copy(M(-b / 2, b / 2, .6)); showLate(S, l, k * .02); } });
      st.push({ say: () => t(`ومساحة المربع المرسوم على الوتر = ${a * a} + ${b * b} = ${c2}. إذن طول الوتر = ${cs}.`, `The square on the hypotenuse has area ${a * a} + ${b * b} = ${c2}. So the hypotenuse is ${cs}.`, `Le carré sur l'hypoténuse a pour aire ${a * a} + ${b * b} = ${c2}. L'hypoténuse vaut ${cs}.`, `El cuadrado sobre la hipotenusa mide ${a * a} + ${b * b} = ${c2}. La hipotenusa es ${cs}.`, `O quadrado sobre a hipotenusa mede ${a * a} + ${b * b} = ${c2}. A hipotenusa é ${cs}.`),
        run(S) { const q = [[a, 0], [0, b], [b, a + b], [a + b, a]].map(([x, y]) => [(x - cx) * sc, (y - cy) * sc]); const pl = plateOf(q, PAL[5], .14); S.group.add(pl); S.pop(pl, .1);
          const m = [(a + b) / 2 + 0, (a + b) / 2]; let l = label(`c² = ${c2}`, { scale: .34 }); l.position.copy(M(m[0], m[1], .6)); showLate(S, l, .5);
          l = RES(`${a}² + ${b}² = c²  →  c = ${cs}`, .42); l.position.copy(M((a - b) / 2, -a - .9 / sc, .8)); showLate(S, l, .9); } });
      return st;
    }
  };

  // ---------- circle area: cut into sectors and unroll into a near-rectangle
  SIMS['circle-area'] = {
    title: () => t('مساحة الدائرة', 'Area of a circle', "Aire d'un disque", 'Área del círculo', 'Área do círculo'),
    params: [['a', 3, 1, 20]],
    steps(p) {
      const r = p.a, N = 16, w = 360 / N, R = 1.4, ch = 2 * R * Math.sin(deg(w / 2)), H = R * Math.cos(deg(w / 2)); let parts = []; const st = []; const O = [0, 1.6];
      st.push({ say: () => t(`دائرة طول نصف قطرها ${r}. محيطها = 2πr = ${fx(2 * Math.PI * r)}.`, `A circle of radius ${r}. Its circumference is 2πr = ${fx(2 * Math.PI * r)}.`, `Un disque de rayon ${r}. Son périmètre vaut 2πr = ${fx(2 * Math.PI * r)}.`, `Un círculo de radio ${r}. Su circunferencia es 2πr = ${fx(2 * Math.PI * r)}.`, `Um círculo de raio ${r}. O perímetro é 2πr = ${fx(2 * Math.PI * r)}.`),
        run(S) { S.frame(10, 0, 1.2); for (let i = 0; i < N; i++) { const s = sector(R, w * .985, i % 2 ? PAL[0] : PAL[5]); s.position.copy(W3(O[0], O[1], .06)); s.rotation.y = deg(i * w); S.group.add(s); parts.push(s); }
          const rl = new THREE.Mesh(new THREE.BoxGeometry(R, .03, .03), MAT.dark); rl.position.copy(W3(O[0] + R / 2, O[1], .1)); S.group.add(rl); const l = label('r = ' + r, { scale: .3 }); l.position.copy(W3(O[0] + R / 2, O[1] + .25, .4)); S.group.add(l); } });
      st.push({ say: () => t(`نقسمها إلى ${N} قطاعًا متساويًا، ونرتّبها بالتبادل: قطاع إلى الأعلى وقطاع إلى الأسفل.`, `Cut it into ${N} slices and lay them alternately up and down.`, `On la coupe en ${N} parts et on les aligne tête-bêche.`, `La cortamos en ${N} porciones y las colocamos alternando arriba y abajo.`, `Cortamos em ${N} fatias e alinhamo-las alternando para cima e para baixo.`),
        run(S) { const x0 = -(N / 2 + .5) * ch / 2 + ch / 2, y0 = -1.4; parts.forEach((s, i) => { const j = Math.floor(i / 2), up = i % 2 === 0;
          const tip = up ? [x0 + j * ch, y0 - H / 2] : [x0 + (j + .5) * ch, y0 + H / 2]; S.move(s, ...W3(tip[0], tip[1], .06).toArray(), .9, i * .07, .5); S.to(s, 'rotation', new THREE.Euler(0, deg(up ? 90 - w / 2 : 270 - w / 2), 0), .9, i * .07); }); } });
      st.push({ say: () => t(`نحصل على شكل يشبه المستطيل: طوله نصف المحيط (πr) وعرضه r. المساحة = πr × r = πr² = π × ${r}² ≈ ${fx(Math.PI * r * r)}.`, `It is almost a rectangle: πr long (half the circumference) and r tall. Area = πr × r = πr² = π × ${r}² ≈ ${fx(Math.PI * r * r)}.`, `On obtient presque un rectangle de longueur πr et de largeur r. Aire = πr² = π × ${r}² ≈ ${fx(Math.PI * r * r)}.`, `Es casi un rectángulo de largo πr y alto r. Área = πr² = π × ${r}² ≈ ${fx(Math.PI * r * r)}.`, `É quase um retângulo de comprimento πr e altura r. Área = πr² = π × ${r}² ≈ ${fx(Math.PI * r * r)}.`),
        run(S) { let l = label('πr', { scale: .32 }); l.position.copy(W3(0, -1.4 + H / 2 + .35, .4)); showLate(S, l, .1); l = label('r', { scale: .32 }); l.position.copy(W3(-(N / 4 + .5) * ch - .25, -1.4, .4)); showLate(S, l, .2);
          l = RES(`A = πr² ≈ ${fx(Math.PI * r * r)}`, .45); l.position.copy(W3(0, -2.75, .6)); showLate(S, l, .5); } });
      return st;
    }
  };

  // ---------- solids: name them, count faces / edges / corners, then fill a cuboid with unit cubes
  SIMS['solids'] = {
    op: '×',
    title: () => t('المجسمات', 'Solids', 'Les solides', 'Cuerpos geométricos', 'Sólidos geométricos'),
    params: [['a', 4, 1, 8], ['b', 3, 1, 8], ['c', 2, 1, 6]],
    steps(p) {
      const st = []; let items = [];
      const defs = [
        ['cube', () => new THREE.BoxGeometry(1, 1, 1), t('مكعب', 'Cube', 'Cube', 'Cubo', 'Cubo'), [6, 12, 8]],
        ['cuboid', () => new THREE.BoxGeometry(1.3, .8, .7), t('متوازي مستطيلات', 'Cuboid', 'Pavé droit', 'Prisma rectangular', 'Paralelepípedo'), [6, 12, 8]],
        ['pyr', () => new THREE.ConeGeometry(.75, 1.1, 4, 1).rotateY(Math.PI / 4), t('هرم رباعي', 'Square pyramid', 'Pyramide', 'Pirámide', 'Pirâmide'), [5, 8, 5]],
        ['cyl', () => new THREE.CylinderGeometry(.5, .5, 1.1, 48), t('أسطوانة', 'Cylinder', 'Cylindre', 'Cilindro', 'Cilindro'), [3, 2, 0]],
        ['cone', () => new THREE.ConeGeometry(.55, 1.1, 48), t('مخروط', 'Cone', 'Cône', 'Cono', 'Cone'), [2, 1, 1]],
        ['sph', () => new THREE.SphereGeometry(.6, 48, 32), t('كرة', 'Sphere', 'Sphère', 'Esfera', 'Esfera'), [1, 0, 0]]];
      const pos = i => [((i % 3) - 1) * 2.3, i < 3 ? .9 : -1.5];
      st.push({ say: () => t('هذه أشهر المجسمات: المكعب، ومتوازي المستطيلات، والهرم، والأسطوانة، والمخروط، والكرة. أدِرها بإصبعك.', 'These are the main solids: cube, cuboid, pyramid, cylinder, cone and sphere. Turn them with your finger.', 'Voici les solides principaux : cube, pavé, pyramide, cylindre, cône et sphère. Fais-les tourner du doigt.', 'Estos son los cuerpos principales: cubo, prisma, pirámide, cilindro, cono y esfera. Gíralos con el dedo.', 'Estes são os sólidos principais: cubo, paralelepípedo, pirâmide, cilindro, cone e esfera. Roda-os com o dedo.'),
        run(S) { S.frame(10.5, 0, 1.0); defs.forEach(([k, g, nm], i) => { const geo = g(); geo.computeBoundingBox(); const m = new THREE.Mesh(geo, stone(PAL[i])); m.castShadow = true;
            const gr = new THREE.Group(); gr.add(m); if (k !== 'sph' && k !== 'cyl' && k !== 'cone') gr.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo), new THREE.LineBasicMaterial({ color: 0x20160a })));
            const [x, y] = pos(i); gr.position.copy(W3(x, y, -geo.boundingBox.min.y)); S.group.add(gr); S.pop(gr, i * .1); items.push(gr);
            const l = label(nm, { scale: .26 }); l.position.copy(W3(x, y - .95, .1)); S.group.add(l); });
          S.spin = dt => items.forEach(o => { o.rotation.y += dt * .35; }); } });
      st.push({ say: () => t('نَعُدّ لكل مجسم أوجهه وأحرفه ورؤوسه. للمكعب 6 أوجه و12 حرفًا و8 رؤوس.', 'For each solid, count faces, edges and corners. A cube has 6 faces, 12 edges and 8 corners.', 'Pour chaque solide : faces, arêtes, sommets. Le cube a 6 faces, 12 arêtes et 8 sommets.', 'Para cada cuerpo: caras, aristas y vértices. El cubo tiene 6 caras, 12 aristas y 8 vértices.', 'Para cada sólido: faces, arestas e vértices. O cubo tem 6 faces, 12 arestas e 8 vértices.'),
        run(S) { const F = t('أوجه', 'F', 'F', 'C', 'F'), E = t('أحرف', 'E', 'A', 'A', 'A'), Vt = t('رؤوس', 'V', 'S', 'V', 'V');
          defs.forEach(([, , , n], i) => { const [x, y] = pos(i); const l = label(`${n[0]} ${F} · ${n[1]} ${E} · ${n[2]} ${Vt}`, { scale: .2 }); l.position.copy(W3(x, y + 1.05, .1)); showLate(S, l, i * .12); }); } });
      const { a, b, c } = p, V = a * b * c;
      st.push({ say: () => t(`حجم متوازي المستطيلات = عدد مكعبات الوحدة التي تملؤه. طوله ${a} وعرضه ${b} وارتفاعه ${c}: في كل طبقة ${a} × ${b} = ${a * b} مكعبًا.`, `The volume of a cuboid is how many unit cubes fill it. It is ${a} long, ${b} wide and ${c} tall: each layer is ${a} × ${b} = ${a * b} cubes.`, `Le volume d'un pavé, c'est le nombre de cubes unités qui le remplissent : ${a} × ${b} = ${a * b} cubes par couche.`, `El volumen es cuántos cubos unidad lo llenan: cada capa tiene ${a} × ${b} = ${a * b} cubos.`, `O volume é quantos cubos unitários o enchem: cada camada tem ${a} × ${b} = ${a * b} cubos.`),
        run(S) { S.clear(); items = []; S.frame(6 + Math.max(a, b) * .5, .4, .85); const s = .5; let k = 0;
          for (let z = 0; z < c; z++) for (let j = 0; j < b; j++) for (let i = 0; i < a; i++) { const o = piece('u'); o.scale.setScalar(s / U); o.position.set((i - (a - 1) / 2) * s, s / 2 + z * s, (j - (b - 1) / 2) * s); S.group.add(o); S.pop(o, z * .6 + (k++ % (a * b)) * .03); }
          const la = label(String(a), { scale: .3 }); la.position.set(0, .1, b * s / 2 + .4); S.group.add(la); const lb = label(String(b), { scale: .3 }); lb.position.set(a * s / 2 + .4, .1, 0); S.group.add(lb); const lc = label(String(c), { scale: .3 }); lc.position.set(-a * s / 2 - .35, c * s / 2, b * s / 2); S.group.add(lc); } });
      st.push({ say: () => t(`${c} طبقات × ${a * b} = ${V}. الحجم = الطول × العرض × الارتفاع = ${a} × ${b} × ${c} = ${V} وحدة مكعبة.`, `${c} layers × ${a * b} = ${V}. Volume = length × width × height = ${a} × ${b} × ${c} = ${V} cubic units.`, `${c} couches × ${a * b} = ${V}. V = L × l × h = ${a} × ${b} × ${c} = ${V} unités cubes.`, `${c} capas × ${a * b} = ${V}. V = largo × ancho × alto = ${a} × ${b} × ${c} = ${V} unidades cúbicas.`, `${c} camadas × ${a * b} = ${V}. V = comprimento × largura × altura = ${a} × ${b} × ${c} = ${V} unidades cúbicas.`),
        run(S) { const l = RES(`V = ${a} × ${b} × ${c} = ${V}`, .45); l.position.set(0, c * .5 + .9, 0); showLate(S, l, .1); } });
      return st;
    }
  };

  // ---------- data: bars of cubes, then level them to show the mean
  SIMS['stats-bars'] = {
    title: () => t('الأعمدة البيانية والمتوسط', 'Bar charts and the mean', 'Diagrammes en barres et moyenne', 'Gráficos de barras y media', 'Gráficos de barras e média'),
    params: [['a', 4, 0, 12], ['b', 7, 0, 12], ['c', 9, 0, 12], ['d', 8, 0, 12]],
    steps(p) {
      const vals = [p.a, p.b, p.c, p.d], T = vals.reduce((x, y) => x + y, 0), n = vals.length, mean = T / n, s = .42, X = i => (i - 1.5) * 1.15; let cols = []; const st = [];
      const slotY = h => s / 2 + h * s;
      st.push({ say: () => t(`أربع قيم: ${vals.join(' و')}. كل مكعب = 1، وارتفاع العمود هو القيمة.`, `Four values: ${vals.join(', ')}. Each cube is 1, so the height of a bar is its value.`, `Quatre valeurs : ${vals.join(', ')}. Chaque cube vaut 1 : la hauteur de la barre est la valeur.`, `Cuatro valores: ${vals.join(', ')}. Cada cubo vale 1: la altura de la barra es el valor.`, `Quatro valores: ${vals.join(', ')}. Cada cubo vale 1: a altura da barra é o valor.`),
        run(S) { S.frame(9.5, 1.6, .5); const base = new THREE.Mesh(new THREE.BoxGeometry(5.2, .04, 1), MAT.dark); base.position.y = .02; S.group.add(base); let k = 0;
          vals.forEach((v, i) => { const col = []; for (let h = 0; h < v; h++) { const o = new THREE.Mesh(new THREE.BoxGeometry(s * .95, s * .95, s * .95), stone(PAL[i])); o.castShadow = true; o.position.set(X(i), slotY(h), 0); S.group.add(o); S.pop(o, (k++) * .03); col.push(o); } cols.push(col);
            const l = label(String(v), { scale: .3 }); l.position.set(X(i), slotY(v) + .15, 0); l.userData.top = true; S.group.add(l); }); } });
      st.push({ say: () => t(`المجموع = ${vals.join(' + ')} = ${T}.`, `Total = ${vals.join(' + ')} = ${T}.`, `Total = ${vals.join(' + ')} = ${T}.`, `Total = ${vals.join(' + ')} = ${T}.`, `Total = ${vals.join(' + ')} = ${T}.`),
        run(S) { const l = label(`Σ = ${T}`, { scale: .36 }); l.position.set(0, -.1, 1.1); showLate(S, l, .1); } });
      st.push({ say: () => t(`نوزّع المكعبات بالتساوي على الأعمدة، فيصبح ارتفاع كل عمود ${fx(mean)}. المتوسط = ${T} ÷ ${n} = ${fx(mean)}.`, `Share the cubes out evenly: each bar becomes ${fx(mean)}. Mean = ${T} ÷ ${n} = ${fx(mean)}.`, `On répartit les cubes équitablement : chaque barre vaut ${fx(mean)}. Moyenne = ${T} ÷ ${n} = ${fx(mean)}.`, `Repartimos los cubos por igual: cada barra queda en ${fx(mean)}. Media = ${T} ÷ ${n} = ${fx(mean)}.`, `Repartimos os cubos por igual: cada barra fica com ${fx(mean)}. Média = ${T} ÷ ${n} = ${fx(mean)}.`),
        run(S) { S.group.children.filter(o => o.userData.top).forEach(o => S.fade(o, 0, .3));
          const tgt = vals.map((_, i) => Math.floor(T / n) + (i < T % n ? 1 : 0)), spare = []; cols.forEach((c, i) => { while (c.length > tgt[i]) spare.push(c.pop()); });
          let d = .3; cols.forEach((c, i) => { while (c.length < tgt[i] && spare.length) { const o = spare.pop(); c.push(o); S.move(o, X(i), slotY(c.length - 1), 0, .8, d, .8); d += .12; } });
          const pl = new THREE.Mesh(new THREE.BoxGeometry(5.2, .02, 1.1), new THREE.MeshBasicMaterial({ color: 0xe0b468, transparent: true, opacity: .45 })); pl.position.set(0, mean * s, 0); showLate(S, pl, d + .2);
          const l = RES(`x̄ = ${T} ÷ ${n} = ${fx(mean)}`, .42); l.position.set(0, mean * s + .7, .6); showLate(S, l, d + .4); } });
      return st;
    }
  };

  // ---------- probability: roll a real die many times and watch each face approach 1/6
  function dieMats() {
    if (MAT.die) return MAT.die;
    const PIPS = { 1: [[.5, .5]], 2: [[.27, .27], [.73, .73]], 3: [[.25, .25], [.5, .5], [.75, .75]], 4: [[.27, .27], [.73, .27], [.27, .73], [.73, .73]], 5: [[.25, .25], [.75, .25], [.5, .5], [.25, .75], [.75, .75]], 6: [[.28, .22], [.72, .22], [.28, .5], [.72, .5], [.28, .78], [.72, .78]] };
    MAT.die = [3, 4, 1, 6, 2, 5].map(f => new THREE.MeshPhysicalMaterial({ roughness: .3, clearcoat: .9, clearcoatRoughness: .1, map: canvasTex(256, 256, (g, w) => { g.fillStyle = '#f6f2ea'; g.fillRect(0, 0, w, w); g.fillStyle = f === 1 ? '#b8402e' : '#1b1d22'; PIPS[f].forEach(([x, y]) => { g.beginPath(); g.arc(x * w, y * w, f === 1 ? 30 : 22, 0, 7); g.fill(); }); }) }));
    return MAT.die;
  }
  SIMS['probability-dice'] = {
    title: () => t('الاحتمال: رمي حجر النرد', 'Probability: rolling a die', 'Probabilité : lancer un dé', 'Probabilidad: lanzar un dado', 'Probabilidade: lançar um dado'),
    params: [['a', 60, 6, 600]],
    steps(p) {
      const N = p.a, cnt = [0, 0, 0, 0, 0, 0]; for (let i = 0; i < N; i++) cnt[Math.floor(Math.random() * 6)]++; let die; const st = [];
      const mk = () => { const g = new THREE.BoxGeometry(.9, .9, .9, 1, 1, 1); const o = new THREE.Mesh(g, dieMats()); o.castShadow = true; return o; };
      st.push({ say: () => t('لحجر النرد 6 أوجه متساوية. احتمال ظهور أي عدد = 1/6.', 'A die has 6 equal faces. The probability of any one number is 1/6.', 'Un dé a 6 faces égales. La probabilité de chaque nombre est 1/6.', 'Un dado tiene 6 caras iguales. La probabilidad de cada número es 1/6.', 'Um dado tem 6 faces iguais. A probabilidade de cada número é 1/6.'),
        run(S) { S.frame(9.5, 1, .6); die = mk(); die.position.set(0, .45, -2.8); die.rotation.set(.3, .6, 0); S.group.add(die); S.pop(die);
          const l = label('P = 1/6 ≈ 0.17', { scale: .34 }); l.position.set(0, 1.5, -2.8); l.name = 'pl'; showLate(S, l, .3); } });
      st.push({ say: () => t(`نرمي الحجر ${N} مرة، ونَعُدّ كم مرة ظهر كل عدد.`, `Roll the die ${N} times and count how often each number comes up.`, `On lance le dé ${N} fois et on compte chaque résultat.`, `Lanzamos el dado ${N} veces y contamos cada resultado.`, `Lançamos o dado ${N} vezes e contamos cada resultado.`),
        run(S) { for (let k = 0; k < 4; k++) { S.to(die, 'rotation', new THREE.Euler(Math.PI / 2 * (k * 3 + 1), Math.PI / 2 * (k * 2 + 1), 0), .35, k * .35); S.move(die, (Math.random() - .5) * 1.2, .45, -2.8, .35, k * .35, .8); } const pl0 = S.group.getObjectByName('pl'); if (pl0) S.fade(pl0, 0, .3);
          const mx = Math.max(...cnt), hmax = 2.6; cnt.forEach((c, i) => { const h = Math.max(.02, c / mx * hmax), x = (i - 2.5) * .8; const bar = new THREE.Mesh(new THREE.BoxGeometry(.55, 1, .55), stone(PAL[i])); bar.castShadow = true; bar.scale.y = h; bar.position.set(x, h / 2, .9); S.group.add(bar); S.pop(bar, 1.4 + i * .1);
            const f = label(String(i + 1), { scale: .34, bg: 'rgba(246,242,234,.95)', color: '#1b1d22' }); f.position.set(x, .25, 1.6); S.group.add(f);
            const l = label(String(c), { scale: .26 }); l.position.set(x, h + .25, .9); showLate(S, l, 1.6 + i * .1); }); } });
      st.push({ say: () => t(`المتوقع لكل عدد نحو ${N} ÷ 6 = ${fx(N / 6, 1)} مرة. وكلما زاد عدد الرميات، اقتربت النتائج من 1/6.`, `We expect each number about ${N} ÷ 6 = ${fx(N / 6, 1)} times. The more we roll, the closer each gets to 1/6.`, `On attend chaque nombre environ ${N} ÷ 6 = ${fx(N / 6, 1)} fois. Plus on lance, plus on s'approche de 1/6.`, `Esperamos cada número unas ${N} ÷ 6 = ${fx(N / 6, 1)} veces. Cuantas más tiradas, más cerca de 1/6.`, `Esperamos cada número cerca de ${N} ÷ 6 = ${fx(N / 6, 1)} vezes. Quanto mais lançamentos, mais perto de 1/6.`),
        run(S) { const mx = Math.max(...cnt), y = N / 6 / mx * 2.6; const pl = new THREE.Mesh(new THREE.BoxGeometry(5.2, .02, .8), new THREE.MeshBasicMaterial({ color: 0xe0b468, transparent: true, opacity: .5 })); pl.position.set(0, y, .9); showLate(S, pl, .1);
          const l = RES(`≈ ${N} ÷ 6 = ${fx(N / 6, 1)}`, .4); l.position.set(0, Math.max(y, 2.6) + .7, .9); showLate(S, l, .3); } });
      return st;
    }
  };

  // ---------- vectors: arrows on a grid, added head to tail
  function arrow(len, color) {
    const g = new THREE.Group(), m = new THREE.MeshPhysicalMaterial({ color, roughness: .3, clearcoat: .7, metalness: .1 }), hl = Math.min(.35, len * .4);
    const sh = new THREE.Mesh(new THREE.CylinderGeometry(.045, .045, Math.max(.01, len - hl), 16), m); sh.rotation.z = -Math.PI / 2; sh.position.x = (len - hl) / 2; sh.castShadow = true; g.add(sh);
    const hd = new THREE.Mesh(new THREE.ConeGeometry(.13, hl, 24), m.clone()); hd.rotation.z = -Math.PI / 2; hd.position.x = len - hl / 2; hd.castShadow = true; g.add(hd); return g;
  }
  SIMS['vectors'] = {
    op: ',',
    title: () => t('جمع المتجهات', 'Adding vectors', 'Addition de vecteurs', 'Suma de vectores', 'Adição de vetores'),
    params: [['a', 3, -6, 6], ['b', 1, -6, 6], ['c', 1, -6, 6], ['d', 3, -6, 6]],
    steps(p) {
      const A = [p.a, p.b], B = [p.c, p.d], R = [A[0] + B[0], A[1] + B[1]], sc = 3.6 / Math.max(3, Math.abs(R[0]), Math.abs(R[1]), Math.abs(A[0]), Math.abs(A[1]), Math.abs(B[0]), Math.abs(B[1]));
      const mag = v => Math.hypot(...v), put = (o, from, v) => { o.position.copy(W3(from[0] * sc, from[1] * sc, .08)); o.rotation.y = Math.atan2(v[1], v[0]); }; let bArr; const st = [];
      const vs = v => `(${v[0]}, ${v[1]})`;
      st.push({ say: () => t(`المتجه a = ${vs(A)}: يتحرك ${A[0]} أفقيًّا و${A[1]} رأسيًّا.`, `Vector a = ${vs(A)}: ${A[0]} across and ${A[1]} up.`, `Le vecteur a = ${vs(A)} : ${A[0]} en horizontal, ${A[1]} en vertical.`, `El vector a = ${vs(A)}: ${A[0]} en horizontal y ${A[1]} en vertical.`, `O vetor a = ${vs(A)}: ${A[0]} na horizontal e ${A[1]} na vertical.`),
        run(S) { S.frame(11, 0, 1.25); const gh = new THREE.GridHelper(8, Math.round(8 / sc), 0x8a7a5a, 0x4a4232); gh.position.y = .01; S.group.add(gh);
          [[8, .03, .03], [.03, .03, 8]].forEach(d => { const ax = new THREE.Mesh(new THREE.BoxGeometry(...d), MAT.dark); ax.position.y = .02; S.group.add(ax); });
          if (mag(A)) { const o = arrow(mag(A) * sc, 0xd9b46a); put(o, [0, 0], A); S.group.add(o); S.pop(o); const l = label('a ' + vs(A), { scale: .3 }); l.position.copy(W3(A[0] * sc / 2, A[1] * sc / 2 + .3, .4)); showLate(S, l, .3); } } });
      st.push({ say: () => t(`والمتجه b = ${vs(B)}.`, `And vector b = ${vs(B)}.`, `Et le vecteur b = ${vs(B)}.`, `Y el vector b = ${vs(B)}.`, `E o vetor b = ${vs(B)}.`),
        run(S) { if (!mag(B)) return; bArr = arrow(mag(B) * sc, 0x5f8fb0); put(bArr, [0, 0], B); S.group.add(bArr); S.pop(bArr); const l = label('b ' + vs(B), { scale: .3 }); l.position.copy(W3(B[0] * sc / 2 + .3, B[1] * sc / 2, .4)); l.name = 'bl'; showLate(S, l, .3); } });
      st.push({ say: () => t(`ننقل b بحيث تكون بدايته عند نهاية a. المتجه من البداية إلى النهاية هو a + b = ${vs(R)}، وطوله = √(${R[0]}² + ${R[1]}²) ≈ ${fx(mag(R))}.`, `Slide b so it starts where a ends. The arrow from start to finish is a + b = ${vs(R)}, length √(${R[0]}² + ${R[1]}²) ≈ ${fx(mag(R))}.`, `On fait glisser b au bout de a. Le vecteur somme est a + b = ${vs(R)}, de norme ≈ ${fx(mag(R))}.`, `Deslizamos b hasta el final de a. La suma es a + b = ${vs(R)}, de módulo ≈ ${fx(mag(R))}.`, `Deslizamos b até ao fim de a. A soma é a + b = ${vs(R)}, de norma ≈ ${fx(mag(R))}.`),
        run(S) { const bl = S.group.getObjectByName('bl'); if (bl) S.fade(bl, 0, .3); if (bArr) S.move(bArr, ...W3(A[0] * sc, A[1] * sc, .08).toArray(), .9, 0, .4);
          if (mag(R)) { const o = arrow(mag(R) * sc, 0xb8402e); put(o, [0, 0], R); o.position.y = .1; showLate(S, o, 1.1); }
          const l = RES(`a + b = ${vs(R)}`, .42); l.position.copy(W3(0, -3.4, .7)); showLate(S, l, 1.3); } });
      return st;
    }
  };

  // ---------- the player UI
  function open(key, opt = {}) {
    if (!window.THREE) return false;
    const sim = SIMS[key]; if (!sim) return false;
    THREE = window.THREE; LANG = opt.lang || (window.App && App.lang) || 'en'; mats();
    const rtl = LANG === 'ar';
    const ov = document.createElement('div'); ov.className = 'sim-ov'; ov.dir = rtl ? 'rtl' : 'ltr';
    ov.innerHTML = '<header class="sim-head"><button class="sim-x" aria-label="close">✕</button><b></b><button class="sim-sp" aria-label="voice">🔊</button></header><div class="sim-stage"></div><div class="sim-params"></div><div class="sim-cap"><p></p><div class="sim-dots"></div><div class="sim-nav"><button class="sim-prev"></button><button class="sim-replay">↻</button><button class="sim-next"></button></div></div>';
    document.body.appendChild(ov);
    const $ = s => ov.querySelector(s);
    $('.sim-head b').textContent = sim.title();
    $('.sim-prev').textContent = rtl ? '›' : '‹'; $('.sim-next').textContent = (rtl ? '‹ ' : '') + t('التالي', 'Next', 'Suivant', 'Siguiente', 'Seguinte') + (rtl ? '' : ' ›');
    let S; try { S = Stage($('.sim-stage')); } catch (e) { ov.remove(); return false; }
    const p = {}; sim.params.forEach(([k, v]) => { p[k] = opt[k] != null && isFinite(opt[k]) ? +opt[k] : v; });
    let steps = [], cur = -1, voice = !window.Voice || window.Voice.enabled !== false;
    const say = txt => { $('.sim-cap p').textContent = txt; try { if (voice && window.Voice && Voice.say) Voice.say(txt, LANG); else if (voice && window.AndroidTTS) AndroidTTS.speak(txt, LANG); } catch (e) {} };
    const dots = () => { const d = $('.sim-dots'); d.innerHTML = ''; steps.forEach((_, i) => { const s = document.createElement('i'); if (i <= cur) s.className = 'on'; d.appendChild(s); }); $('.sim-prev').disabled = cur <= 0; $('.sim-next').textContent = cur >= steps.length - 1 ? '↻ ' + t('من البداية', 'Again', 'Recommencer', 'Otra vez', 'De novo') : ((rtl ? '‹ ' : '') + t('التالي', 'Next', 'Suivant', 'Siguiente', 'Seguinte') + (rtl ? '' : ' ›')); };
    const go = k => { S.clear(); steps = sim.steps(p); k = Math.max(0, Math.min(steps.length - 1, k)); for (let i = 0; i <= k; i++) { S.instant = i < k; steps[i].run(S); } S.instant = false; cur = k; say(steps[k].say()); dots(); };
    const next = () => { if (cur >= steps.length - 1) return go(0); cur++; S.instant = false; steps[cur].run(S); say(steps[cur].say()); dots(); };
    $('.sim-next').onclick = next; $('.sim-prev').onclick = () => go(cur - 1); $('.sim-replay').onclick = () => go(cur);
    $('.sim-sp').onclick = () => { voice = !voice; $('.sim-sp').textContent = voice ? '🔊' : '🔇'; if (!voice && window.Voice && Voice.stop) Voice.stop(); };
    const close = () => { S.destroy(); ov.remove(); if (window.Voice && Voice.stop) try { Voice.stop(); } catch (e) {} };
    $('.sim-x').onclick = close;
    // numbers the student can change
    const pr = $('.sim-params'); pr.dir = 'ltr';
    sim.params.forEach(([k, v, lo, hi], pi) => { const f = document.createElement('input'); f.type = 'number'; f.inputMode = 'numeric'; f.min = lo; f.max = hi; f.value = p[k]; f.dir = 'ltr';
      f.onchange = () => { let x = Math.round(+f.value); if (!isFinite(x)) x = v; x = Math.max(lo, Math.min(hi, x)); f.value = x; p[k] = x; go(0); }; if (pi === 1 && sim.op) { const o = document.createElement('span'); o.className = 'sim-op'; o.textContent = sim.op; pr.appendChild(o); } pr.appendChild(f); });
    requestAnimationFrame(() => { S.size(); go(0); });
    return true;
  }
  window.MWSims = { open, has: k => !!SIMS[k], keys: () => Object.keys(SIMS) };
})();
