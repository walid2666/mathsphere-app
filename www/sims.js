// MathSphere 3D simulations (v1.9): realistic studio scenes that act out an idea step by step.
// MWSims.open(key, {lang, a, b}) opens a full-screen player: 3D stage, caption, step controls, numbers to change.
// Keys: pv-add, pv-sub, mul-groups, mul-area, div-share, fraction-pizza, decimal-line, percent-bar, square-cubes, sqrt-cubes,
// angles-triangle, polygon-angles, pythagoras, circle-area, solids, stats-bars, probability-dice, vectors.
(function () {
  const LI = l => ({ ar: 0, en: 1, fr: 2, es: 3, pt: 4 })[l] ?? 1;
  let LANG = 'en';
  // UAE book words (the country of the last opened lesson), and Arabic number agreement
  const AEW = [['الوجه والحرف والرأس', 'الوجه والحافة والرأس'], ['الحرف هو الخط', 'الحافة هي الخط'], ['حرف L', 'الحرف\u00a0L'], [/الأحرف/g, 'الحواف'], ['وأحرفه', 'وحوافه'], [/(\d+) حرفًا/g, '$1 حافة'], [/^أحرف$/, 'حواف'],
    ['لمحور السينات', 'للمحور x'], ['الإحداثي السيني', 'الإحداثي x'], ['الإحداثي الصادي', 'الإحداثي y'], [/جيب التمام/g, 'cosine'], [/الجيب/g, 'sine'], ['صار الراسم', 'صار الارتفاع الجانبي']];
  const fixAr = s => { if (typeof s !== 'string') return s; s = s.replace(/ويبعد عنه خطوتان/, 'ويبعد عنه خطوتين').replace(/إلى 2 أجزاء/, 'إلى جزأين').replace(/إلى 2 مثلثات/, 'إلى مثلثين').replace(/ و(\d+) = \1(?=،)/, '').replace(/^(\d+) و(\d+) تساوي (?=\d+ أجزاء)/, '$1 + $2 = ').replace(/ إذن (\d+ : \d+) = \1\./, '').replace(/إلى 2 قطع متساوية/, 'إلى قطعتين متساويتين').replace(/نأخذ 1 من 2 قطع/, 'نأخذ قطعة من قطعتين').replace(/نأخذ 1 من (\d+) قطع/, 'نأخذ قطعة من $1 قطع').replace(/والفرق مكعبين/, 'والفرق مكعبان').replace(/المئات: 0 − 0\. /, '')
      .replace(/√\((−?\d+)² \+ (−?\d+)²\) ≈ (\d+)\./, (m, x, y, z) => { const n = v => +v.replace('−', '-'); return n(x) ** 2 + n(y) ** 2 === n(z) ** 2 ? m.replace('≈', '=') : m; }).replace(/^2 طبقات × (\d+) = /, 'طبقتان، في كل منهما $1 مكعبًا: 2 × $1 = ');
    if (window.MWLsCC === 'ae') AEW.forEach(([a, b]) => { s = s.replace(a, b); }); return s; };
  const t = (...v) => { const i = LI(LANG), s = v[i] ?? v[1]; return i === 1 && window.EnVar ? EnVar.fix(s) : i === 0 ? fixAr(s) : s; };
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
  let COLX = { h: -2.7, t: .2, u: 2.6 }, PVL = -4.75; // PVL: x of the row labels
  const pvCols = big => { COLX = big ? { h: -2.5, t: .3, u: 2.65 } : { h: -4.2, t: -.7, u: 1.75 }; PVL = big ? -4.45 : -2.75; };
  const pvFrame = (S, big) => S.frame(big ? 14.8 : 9.8, .3, .95);
  const pvSay = d => { const E = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`, ar = [d.h && (d.h === 1 ? 'مئة واحدة' : d.h === 2 ? 'مئتان' : `${d.h} مئات`), d.t && (d.t === 1 ? 'عشرة واحدة' : d.t === 2 ? 'عشرتان' : `${d.t} عشرات`), d.u && (d.u === 1 ? 'واحد' : d.u === 2 ? 'اثنان' : `${d.u} آحاد`)].filter(Boolean), en = [d.h && E(d.h, 'hundred'), d.t && E(d.t, 'ten'), d.u && E(d.u, 'one')].filter(Boolean); return t(ar.join(' و') || '0', en.length > 1 ? en.slice(0, -1).join(', ') + ' and ' + en[en.length - 1] : en[0] || '0'); };
  function slot(kind, i, rowZ) {
    if (kind === 'u') return [COLX.u + ((i % 5) - 2) * .24, U / 2 + Math.floor(i / 20) * U, rowZ - .45 + (Math.floor(i / 5) % 4) * .24];
    if (kind === 't') return [COLX.t + ((i % 10) - 4.5) * .23, U / 2 + Math.floor(i / 10) * U, rowZ];
    return [COLX.h + (i >= 9 ? .25 : 0), U / 2 + (i % 9) * U, rowZ + (i >= 9 ? .25 : 0)];
  }
  const digits = n => ({ h: Math.floor(n / 100), t: Math.floor(n / 10) % 10, u: n % 10 });
  function colHeads(S, big = true) {
    [['h', t('مئات', 'Hundreds', 'Centaines', 'Centenas', 'Centenas')], ['t', t('عشرات', 'Tens', 'Dizaines', 'Decenas', 'Dezenas')], ['u', t('آحاد', 'Ones', 'Unités', 'Unidades', 'Unidades')]].filter(q => big || q[0] !== 'h').forEach(([k, s]) => {
      const l = label(s, { scale: .32 }); l.position.set(COLX[k], .05, -2.9); S.group.add(l);
      const line = new THREE.Mesh(new THREE.BoxGeometry(.02, .01, 5.4), MAT.gold); line.position.set(k === 'h' ? (COLX.h + COLX.t) / 2 : (COLX.t + COLX.u) / 2 - .1, .005, 0); if (k !== 'u') S.group.add(line);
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
      const a = p.a, b = p.b, big = a + b >= 100, da = digits(a), db = digits(b); let A, B, rowLbl = [];
      const st = [];
      st.push({ say: () => t(`العدد ${a}: ${pvSay(da)}.`, `${a} is ${pvSay(da)}.`, `${a}, c'est ${da.h} centaines, ${da.t} dizaines et ${da.u} unités.`, `${a} son ${da.h} centenas, ${da.t} decenas y ${da.u} unidades.`, `${a} são ${da.h} centenas, ${da.t} dezenas e ${da.u} unidades.`),
        run(S) { pvCols(big); pvFrame(S, big); colHeads(S, big); A = makeRow(S, a, -1.2); const l = label(String(a), { scale: .45 }); l.position.set(PVL, .4, -1.2); S.group.add(l); rowLbl.push(l); } });
      st.push({ say: () => t(`ونضع تحته ${b}: ${pvSay(db)}.`, `Below it we put ${b}: ${pvSay(db)}.`, `En dessous, ${b} : ${db.h} centaines, ${db.t} dizaines et ${db.u} unités.`, `Debajo ponemos ${b}: ${db.h} centenas, ${db.t} decenas y ${db.u} unidades.`, `Por baixo pomos ${b}: ${db.h} centenas, ${db.t} dezenas e ${db.u} unidades.`),
        run(S) { B = makeRow(S, b, 1.3); const l = label('+ ' + b, { scale: .45 }); l.position.set(PVL, .4, 1.3); S.group.add(l); rowLbl.push(l); } });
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
      st.push({ say: () => t(`${hh ? `نجمع المئات: ${hh}. ` : ''}الناتج ${a} + ${b} = ${sum}.`, `${hh ? `Add the hundreds: ${hh}. ` : ''}So ${a} + ${b} = ${sum}.`, `Centaines : ${hh}. Donc ${a} + ${b} = ${sum}.`, `Centenas: ${hh}. Así que ${a} + ${b} = ${sum}.`, `Centenas: ${hh}. Logo ${a} + ${b} = ${sum}.`),
        run(S) { A.h.push(...B.h); B.h = []; relayout(S, { h: A.h, t: [], u: [] }, -1.2); rowLbl.forEach(l => S.fade(l, 0)); const l = label(`${a} + ${b} = ${sum}`, { scale: .5, bg: 'rgba(40,30,12,.9)' }); l.position.set(0, .6, 2.9); S.group.add(l); S.fade(l, 0, 0); S.fade(l, 1, .6, .9); } });
      return st;
    }
  };

  SIMS['pv-sub'] = {
    op: '−',
    title: () => t('الطرح بالقيمة المكانية', 'Subtracting with place value', 'Soustraction avec la valeur de position', 'Resta con valor posicional', 'Subtração com valor posicional'),
    params: [['a', 432, 2, 999], ['b', 175, 1, 998]],
    steps(p) {
      let a = Math.max(p.a, p.b), b = Math.min(p.a, p.b); const big = a >= 100, da = digits(a), db = digits(b); let A; const st = [];
      st.push({ say: () => t(`لدينا العدد ${a}: ${pvSay(da)}. ونريد أن نطرح منه ${b}.`, `We have ${a}: ${pvSay(da)}. We take away ${b}.`, `On a ${a} : ${da.h} centaines, ${da.t} dizaines, ${da.u} unités. On enlève ${b}.`, `Tenemos ${a}: ${da.h} centenas, ${da.t} decenas, ${da.u} unidades. Quitamos ${b}.`, `Temos ${a}: ${da.h} centenas, ${da.t} dezenas, ${da.u} unidades. Tiramos ${b}.`),
        run(S) { pvCols(big); pvFrame(S, big); colHeads(S, big); A = makeRow(S, a, 0); const l = label(`${a} − ${b}`, { scale: .45 }); l.position.set(-1.2 + PVL * .3, .5, -3.6); S.group.add(l); } });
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
      st.push({ say: () => t(`${h ? `المئات: ${borrowT ? h - 1 : h} − ${db.h}. ` : ''}الناتج ${a} − ${b} = ${a - b}.`, `${h ? `Hundreds: ${borrowT ? h - 1 : h} − ${db.h}. ` : ''}So ${a} − ${b} = ${a - b}.`, `Centaines : ${borrowT ? h - 1 : h} − ${db.h}. Donc ${a} − ${b} = ${a - b}.`, `Centenas: ${borrowT ? h - 1 : h} − ${db.h}. Así que ${a} − ${b} = ${a - b}.`, `Centenas: ${borrowT ? h - 1 : h} − ${db.h}. Logo ${a} − ${b} = ${a - b}.`),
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
    params: [['b', 3, 1, 12], ['a', 4, 1, 10]], extra: { o: 0 }, // o = 1: the lessons write the size of a group first (4 × 3 = three groups of 4)
    steps(p) {
      const a = p.a, b = p.b, M = p.o ? `${a} × ${b}` : `${b} × ${a}`; let items = [], P = []; const st = [];
      st.push({ say: () => t(`${M} أي ${AN(b, 'مجموعة واحدة', 'مجموعتان', 'مجموعات', 'مجموعة')}، في كل مجموعة ${a}. نضع ${AN(b, 'طبقًا واحدًا', 'طبقين', 'أطباق', 'طبقًا')}.`, `${M} means ${b} groups of ${a}. We set out ${b} plates.`, `${M}, c'est ${b} groupes de ${a}. On pose ${b} assiettes.`, `${M} son ${b} grupos de ${a}. Ponemos ${b} platos.`, `${M} são ${b} grupos de ${a}. Pomos ${b} pratos.`),
        run(S) { const L = platesLayout(b); S.frame(b > 6 ? 12 : b > 3 ? 10 : 8, 0, .95); for (let i = 0; i < b; i++) { const pl = plate(); const [x, z] = L(i); pl.position.set(x, .035, z); S.group.add(pl); S.pop(pl, i * .08); P.push([x, z]); } } });
      st.push({ say: () => t(`نضع في كل طبق ${a}.`, `We put ${a} on each plate.`, `On met ${a} dans chaque assiette.`, `Ponemos ${a} en cada plato.`, `Pomos ${a} em cada prato.`),
        run(S) { let k = 0; P.forEach(([x, z], g) => { for (let i = 0; i < a; i++) { const o = apple(); const [dx, dz] = gridIn(i, a, .6); o.position.set(x + dx, .2, z + dz); S.group.add(o); o.position.y = 3; S.move(o, x + dx, .19, z + dz, .55, (k++) * .05, 0); items.push(o); } }); } });
      st.push({ say: () => t(`نَعُدّ المجموعات كلها: ${Array(b).fill(a).join(' + ')} = ${a * b}. إذن ${M} = ${a * b}.`, `Count all groups: ${Array(b).fill(a).join(' + ')} = ${a * b}. So ${M} = ${a * b}.`, `On compte : ${Array(b).fill(a).join(' + ')} = ${a * b}. Donc ${M} = ${a * b}.`, `Contamos: ${Array(b).fill(a).join(' + ')} = ${a * b}. Así que ${M} = ${a * b}.`, `Contamos: ${Array(b).fill(a).join(' + ')} = ${a * b}. Logo ${M} = ${a * b}.`),
        run(S) { P.forEach(([x, z], g) => { const l = label(String(a * (g + 1)), { scale: .3 }); l.position.set(x, .75, z); S.group.add(l); S.fade(l, 0, 0); S.fade(l, 1, .3, g * .45); }); const l = label(`${M} = ${a * b}`, { scale: .5, bg: 'rgba(40,30,12,.9)' }); l.position.set(0, 2, -1); S.group.add(l); S.fade(l, 0, 0); S.fade(l, 1, .5, b * .45 + .2); } });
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
            const l = label(w * sc < 2 ? String(w * h) : `${w}×${h} = ${w * h}`, { scale: .3 }); l.position.set(o.position.x, .5, o.position.z); S.group.add(l); S.fade(l, 0, 0); S.fade(l, 1, .3, .4 + k * .25); z0 += h * sc; k++; }); x0 += w * sc; }); } });
      }
      const terms = []; pa.forEach(w => pb.forEach(h => terms.push(w * h)));
      st.push({ say: () => t(`المساحة الكلية = ${terms.join(' + ')} = ${a * b}.`, `Total area = ${terms.join(' + ')} = ${a * b}.`, `Aire totale = ${terms.join(' + ')} = ${a * b}.`, `Área total = ${terms.join(' + ')} = ${a * b}.`, `Área total = ${terms.join(' + ')} = ${a * b}.`),
        run(S) { const l = label(`${a} × ${b} = ${a * b}`, { scale: .5, bg: 'rgba(40,30,12,.9)' }); l.position.set(0, .3, b * sc / 2 + .75); S.group.add(l); S.fade(l, 0, 0); S.fade(l, 1, .5, .2); } });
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
      st.push({ say: () => t(`لدينا ${AN(a, 'تفاحة واحدة', 'تفاحتان', 'تفاحات', 'تفاحة')}، ونريد أن نوزّعها بالتساوي على ${AN(b, 'طبق واحد', 'طبقين', 'أطباق', 'طبقًا')}.`, `We have ${a} apples to share fairly on ${b} plates.`, `On a ${a} pommes à partager sur ${b} assiettes.`, `Tenemos ${a} manzanas para repartir en ${b} platos.`, `Temos ${a} maçãs para partilhar por ${b} pratos.`),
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
      const slice = (i, cnt) => { const g = new THREE.Group(), th = Math.PI * 2 / cnt; const base = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.6, .14, 48, 1, false, i * th, cnt === 1 ? th : th * .985), crustM()); base.castShadow = base.receiveShadow = true; g.add(base);
        const top = new THREE.Mesh(new THREE.CylinderGeometry(1.45, 1.45, .05, 48, 1, false, i * th, cnt === 1 ? th : th * .985), topM()); top.position.y = .09; g.add(top);
        for (let k = 0; k < (cnt === 1 ? 9 : 2); k++) { const a = cnt === 1 ? k * 2.4 : i * th + th * (k + 1) / 3, rr = cnt === 1 ? .35 + (k % 3) * .4 : .55 + k * .45; const pep = new THREE.Mesh(new THREE.CylinderGeometry(.14, .14, .03, 20), MAT.red.clone()); pep.position.set(Math.sin(a) * rr, .125, Math.cos(a) * rr); g.add(pep); }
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
      const vs = v => window.MWLsCC === 'ae' ? `⟨${v[0]} , ${v[1]}⟩` : `(${v[0]}, ${v[1]})`;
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


  // ================= scenes for the lessons (web 303): each acts out one lesson idea, with numbers that fit the age =================
  // Arabic counted nouns: 1 / 2 / 3-10 / 11+
  const AN = (n, one, two, few, many) => { const r = n % 100; return n === 1 ? one : n === 2 ? two : r >= 3 && r <= 10 ? `${n} ${few}` : `${n} ${many}`; };
  const aBall = (n, acc) => AN(n, 'كرة واحدة', acc ? 'كرتين' : 'كرتان', 'كرات', 'كرة'), eN = (n, w, p) => `${n} ${n === 1 ? w : p || w + 's'}`;
  const BC = [0xc8362a, 0x3a78b8, 0xe0a92c, 0x4d9150, 0x8a5ab0];
  const bead = (c, r = .3) => { const o = new THREE.Mesh(new THREE.SphereGeometry(r, 32, 22), new THREE.MeshPhysicalMaterial({ color: c, roughness: .3, clearcoat: .9, clearcoatRoughness: .12 })); o.castShadow = true; return o; };
  const slab = (w, h, d, c) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), stone(c)); o.castShadow = o.receiveShadow = true; return o; };
  const add = (S, o, x, y, z, delay) => { o.position.set(x, y, z); S.group.add(o); if (delay != null) S.pop(o, delay); return o; };
  const tag = (S, s, x, y, z, scale = .4, delay) => { const l = label(String(s), { scale }); l.position.set(x, y, z); return delay == null ? (S.group.add(l), l) : showLate(S, l, delay); };
  const res = (S, s, x, y, z, delay = .2, sc = .5) => { const l = RES(s, sc); l.position.set(x, y, z); return showLate(S, l, delay); };
  const spots = (n, x0 = 0, z0 = 0, per = 5, g = .8) => Array.from({ length: n }, (_, i) => { const rows = Math.ceil(n / per), c = Math.min(per, n); return [x0 + (i % per - (c - 1) / 2) * g, z0 + (Math.floor(i / per) - (rows - 1) / 2) * g]; });
  const tray = (S, x, z) => { add(S, slab(4.3, .16, 1.8, 0x6b4a2c), x, .08, z); for (let i = 0; i < 10; i++) { const h = new THREE.Mesh(new THREE.CylinderGeometry(.33, .33, .02, 32), new THREE.MeshPhysicalMaterial({ color: 0x3c2817, roughness: .8 })); add(S, h, ...tr(i, x, z, .165)); } };
  const tr = (i, x, z, y = .42) => [x + (i % 5 - 2) * .82, y, z + (i < 5 ? -.4 : .42)];
  const noP = [], seq = n => Array.from({ length: n }, (_, i) => i + 1).join(LANG === 'ar' ? '، ' : ', ');

  SIMS['count'] = { title: () => t('نَعُدّ معًا', 'Let us count'), params: [['a', 5, 1, 20]], steps(p) { const n = p.a; let P = spots(n), B = [];
    return [{ say: () => t('هيا نَعُدّ الكرات. نلمس كل كرة مرة واحدة، ونقول عددًا واحدًا مع كل لمسة.', 'Let us count the balls. Touch each ball once and say one number with each touch.'), run(S) { S.frame(n > 10 ? 9.5 : 8, .1, .95); B = P.map(([x, z], i) => add(S, bead(BC[Math.floor(i / 5) % 5]), x, .3, z, i * .06)); } },
      { say: () => t('نَعُدّ: ', 'Count: ') + seq(n) + '.', run(S) { P.forEach(([x, z], i) => { S.move(B[i], x, .3, z, .35, i * .55, .5); tag(S, i + 1, x, .95, z, .32, i * .55 + .2); }); } },
      { say: () => t(`آخر عدد قلناه هو ${n}. إذن لدينا ${aBall(n)}.`, `The last number we said is ${n}. So there ${n === 1 ? 'is' : 'are'} ${eN(n, 'ball')}.`), run(S) { res(S, n, 0, 1.9, -1, .1, .8); } }]; } };

  SIMS['ten-box'] = { title: () => t('علبة العشرة', 'The box of ten'), params: [['a', 7, 1, 20]], steps(p) { const n = p.a, m = Math.min(n, 10), k = n - 10; const st = [];
    st.push({ say: () => t('في العلبة 10 أماكن: 5 في الصف الأول و5 في الصف الثاني.', 'The box has 10 places: 5 in the first row and 5 in the second.'), run(S) { S.frame(8, .1, .95); tray(S, 0, k > 0 ? -.8 : 0); } });
    st.push({ say: () => n <= 5 ? t(`نضع ${aBall(n, 1)}.`, `We put in ${eN(n, 'ball')}.`) : n < 10 ? t(`الصف الأول ممتلئ: 5. ومعه ${n - 5} في الصف الثاني.`, `The first row is full: 5. And there ${n - 5 === 1 ? 'is' : 'are'} ${n - 5} in the second row.`) : t('امتلأت العلبة: 10 كرات.', 'The box is full: 10 balls.'), run(S) { for (let i = 0; i < m; i++) add(S, bead(BC[i < 5 ? 0 : 1]), ...tr(i, 0, k > 0 ? -.8 : 0), i * .12); } });
    if (k > 0) st.push({ say: () => t(`وبجانبها ${aBall(k)}. لا نعود إلى البداية، بل نقول: 10، ثم نكمل.`, `Beside it ${k === 1 ? 'is' : 'are'} ${eN(k, 'ball')}. We do not start again: say 10 and go on.`), run(S) { spots(k, 0, 1.3).forEach(([x, z], i) => { add(S, bead(BC[2]), x, .3, z, i * .35); tag(S, 11 + i, x, .9, z, .28, i * .35 + .2); }); } });
    st.push({ say: () => k > 0 ? t(`10 و${k} تساوي ${n}.`, `10 and ${k} make ${n}.`) : n > 5 && n < 10 ? t(`5 و${n - 5} تساوي ${n}، وبقي ${10 - n} لتمتلئ العلبة.`, `5 and ${n - 5} make ${n}. ${10 - n} more would fill the box.`) : n === 10 ? t('5 و5 تساوي 10.', '5 and 5 make 10.') : t(`في العلبة ${aBall(n)}.`, `There ${n === 1 ? 'is' : 'are'} ${eN(n, 'ball')} in the box.`), run(S) { res(S, k > 0 ? `10 + ${k} = ${n}` : n > 5 ? `5 + ${n - 5} = ${n}` : n, 0, 1.7, -1.6, .1, .6); } }); return st; } };

  SIMS['add-count'] = { op: '+', title: () => t('الجمع: نضمّ ونَعُدّ', 'Adding: put together and count'), params: [['a', 4, 1, 12], ['b', 3, 1, 10]], extra: { c: 0 }, steps(p) { const a = p.a, b = p.b, c = p.c, n = a + b + c; let G = []; const st = [];
    const X = c ? [-2.1, 0, 2.1] : [-1.75, 1.75], per = c ? 2 : a > 8 || b > 8 ? 4 : 3, g = c ? .75 : per === 4 ? .72 : .85, put = (S, k, m, col, d) => spots(m, X[k], 0, per, g).forEach(([x, z], i) => G.push(add(S, bead(col), x, .3, z, d + i * .1)));
    st.push({ say: () => t(`لدينا ${aBall(a)}.`, `We have ${eN(a, 'red ball')}.`), run(S) { S.frame(9, .1, .95); put(S, 0, a, BC[0], 0); tag(S, a, X[0], .4, 2.2, .42); } });
    st.push({ say: () => t(`ثم جاءت ${aBall(b)}.`, `Then ${eN(b, 'more ball')} come${b === 1 ? 's' : ''}.`), run(S) { put(S, 1, b, BC[1], 0); tag(S, b, X[1], .4, 2.2, .42); } });
    if (c) st.push({ say: () => t(`ثم جاءت ${aBall(c)}. ${a} + ${b} = ${a + b}، ثم نضيف ${c}.`, `Then ${eN(c, 'more ball')} come${c === 1 ? 's' : ''}. ${a} + ${b} = ${a + b}, then we add ${c}.`), run(S) { put(S, 2, c, BC[2], 0); tag(S, c, X[2], .4, 2.2, .42); } });
    st.push({ say: () => t(`نضمّها معًا ونَعُدّها كلها: ${n}. نكتب: ${a} + ${b}${c ? ' + ' + c : ''} = ${n}.`, `Put them together and count them all: ${n}. We write ${a} + ${b}${c ? ' + ' + c : ''} = ${n}.`), run(S) { const P = spots(n, 0, -.1, 5, .78); G.forEach((o, i) => { S.move(o, P[i][0], .3, P[i][1], .7, i * .05, .5); tag(S, i + 1, P[i][0], .92, P[i][1], .26, .8 + i * .25); }); res(S, `${a} + ${b}${c ? ' + ' + c : ''} = ${n}`, 0, 1.4, -2.2, .8 + n * .25); S.group.children.filter(o => o.userData.label && o.position.z === 2.2).forEach(l => S.fade(l, 0, .3)); } }); return st; } };

  SIMS['sub-take'] = { op: '−', title: () => t('الطرح: نأخذ ونَعُدّ الباقي', 'Subtracting: take away and count what is left'), params: [['a', 8, 1, 20], ['b', 3, 1, 20]], steps(p) { const a = p.a, b = Math.min(p.b, a), r = a - b; let G = []; const P = spots(a, 0, 0, 5, .8);
    return [{ say: () => t(`لدينا ${aBall(a)}.`, `We have ${eN(a, 'ball')}.`), run(S) { S.frame(9, .1, .95); G = P.map(([x, z], i) => add(S, bead(BC[0]), x, .3, z, i * .07)); tag(S, a, 0, 1.2, -2, .5); } },
      { say: () => t(`نأخذ منها ${aBall(b, 1)}.`, `We take away ${eN(b, 'ball')}.`), run(S) { G.slice(r).forEach((o, i) => { S.move(o, P[r + i][0], 1.6, 3.4, .8, i * .18, .8); S.fade(o, 0, .3, .8 + i * .18); }); } },
      { say: () => t(`نَعُدّ ما بقي: ${r}. نكتب: ${a} − ${b} = ${r}.`, `Count what is left: ${r}. We write ${a} − ${b} = ${r}.`), run(S) { S.group.children.filter(o => o.userData.label).forEach(l => S.fade(l, 0, .2)); for (let i = 0; i < r; i++) tag(S, i + 1, P[i][0], .92, P[i][1], .28, i * .25); res(S, `${a} − ${b} = ${r}`, 0, 1.4, -2.1, r * .25 + .2); } }]; } };

  SIMS['make-ten'] = { op: '+', title: () => t('نملأ العلبة أولًا', 'Fill the box first'), params: [['a', 9, 5, 9], ['b', 5, 2, 9]], steps(p) { const a = p.a, b = p.b, need = Math.min(10 - a, b), r = b - need, n = a + b; let O = [];
    return [{ say: () => t(`في العلبة ${aBall(a)}، ومعنا خارجها ${aBall(b)}.`, `The box holds ${eN(a, 'ball')} and ${b} are outside.`), run(S) { S.frame(8.5, .1, .95); tray(S, 0, -.8); for (let i = 0; i < a; i++) add(S, bead(BC[0]), ...tr(i, 0, -.8), i * .05); O = spots(b, 0, 1.4).map(([x, z], i) => add(S, bead(BC[1]), x, .3, z, .4 + i * .08)); } },
      { say: () => t(`تحتاج العلبة إلى ${10 - a} لتمتلئ، فننقل ${need} إليها.`, `The box needs ${10 - a} more to be full, so we move ${need} into it.`), run(S) { for (let i = 0; i < need; i++) S.move(O[i], ...tr(a + i, 0, -.8), .8, i * .25, .9); } },
      { say: () => a + need === 10 ? t(`صارت العلبة 10، وبقي خارجها ${r}. إذن ${a} + ${b} = 10 + ${r} = ${n}.`, `Now the box has 10 and ${r} ${r === 1 ? 'is' : 'are'} left outside. So ${a} + ${b} = 10 + ${r} = ${n}.`) : t(`في العلبة الآن ${n}: ${a} + ${b} = ${n}.`, `Now the box has ${n}: ${a} + ${b} = ${n}.`), run(S) { res(S, `${a} + ${b} = ${a + need === 10 ? '10 + ' + r + ' = ' : ''}${n}`, 0, 1.6, -1.8, .1); } }]; } };

  SIMS['from-ten'] = { op: '−', title: () => t('نأخذ من العشرة', 'Taking from the ten'), params: [['a', 14, 11, 18], ['b', 9, 2, 9]], steps(p) { const a = p.a, b = p.b, o = a - 10, r = a - b; let T = [];
    return [{ say: () => t(`${a} هي علبة فيها 10، ومعها ${o}. نريد أن نأخذ ${b}.`, `${a} is a box of 10 and ${o} more. We want to take ${b}.`), run(S) { S.frame(8.5, .1, .95); tray(S, 0, -.8); for (let i = 0; i < 10; i++) T.push(add(S, bead(BC[0]), ...tr(i, 0, -.8), i * .04)); spots(o, 0, 1.4).forEach(([x, z], i) => add(S, bead(BC[1]), x, .3, z, .4 + i * .06)); } },
      { say: () => t(`نأخذ ${b} من العلبة: 10 − ${b} = ${10 - b}.`, `Take ${b} from the box: 10 − ${b} = ${10 - b}.`), run(S) { T.slice(10 - b).forEach((q, i) => { S.move(q, q.position.x, 1.8, -3.2, .8, i * .1, .5); S.fade(q, 0, .3, .8 + i * .1); }); } },
      { say: () => t(`بقي ${10 - b} في العلبة و${o} خارجها: ${10 - b} + ${o} = ${r}. إذن ${a} − ${b} = ${r}.`, `${10 - b} left in the box and ${o} outside: ${10 - b} + ${o} = ${r}. So ${a} − ${b} = ${r}.`), run(S) { res(S, `${a} − ${b} = ${10 - b} + ${o} = ${r}`, 0, 1.6, -1.8, .1); } }]; } };

  SIMS['pair'] = { title: () => t('الأكثر والأقل', 'More and fewer'), params: [['a', 6, 1, 8], ['b', 4, 1, 8]], steps(p) { const a = p.a, b = p.b, m = Math.max(a, b), X = i => (i - (m - 1) / 2) * (m > 6 ? .78 : .95), k = Math.min(a, b); let A = [];
    const ap = (n) => AN(n, 'تفاحة واحدة', 'تفاحتان', 'تفاحات', 'تفاحة'), pl = n => AN(n, 'طبق واحد', 'طبقان', 'أطباق', 'طبقًا');
    return [{ say: () => t(`لدينا ${ap(a)}، و${pl(b)}. هل لكل تفاحة طبق؟`, `We have ${eN(a, 'apple')} and ${eN(b, 'plate')}. Is there a plate for each apple?`), run(S) { S.frame(m > 6 ? 9 : 8.6, .1, .9); for (let i = 0; i < a; i++) { const o = apple(); o.scale.setScalar(2.1); A.push(add(S, o, X(i), .26, -1, i * .07)); } for (let i = 0; i < b; i++) add(S, plate(.4), X(i), .04, .9, .4 + i * .07); } },
      { say: () => t('نعطي كل تفاحة طبقًا واحدًا.', 'Give each apple one plate.'), run(S) { for (let i = 0; i < k; i++) S.move(A[i], X(i), .32, .9, .7, i * .3, .6); } },
      { say: () => a === b ? t('لكل تفاحة طبق ولم يبق شيء: العددان متساويان.', 'Every apple has a plate and nothing is left: the two groups are equal.') : a > b ? t(`بقي بلا طبق ${ap(a - b)}. إذن التفاحات أكثر والأطباق أقل.`, `${eN(a - b, 'apple')} ${a - b === 1 ? 'has' : 'have'} no plate. So there are more apples and fewer plates.`) : t(`بقي بلا تفاحة ${pl(b - a)}. إذن الأطباق أكثر والتفاحات أقل.`, `${eN(b - a, 'plate')} ${b - a === 1 ? 'has' : 'have'} no apple. So there are more plates and fewer apples.`), run(S) { res(S, a === b ? `${a} = ${b}` : a > b ? t(`${a} أكثر من ${b}`, `${a} is more than ${b}`) : t(`${a} أقل من ${b}`, `${a} is less than ${b}`), 0, 1.7, -1.6, .1); } }]; } };

  SIMS['order'] = { title: () => t('الترتيب', 'Order'), params: [['a', 7, 3, 10], ['b', 3, 1, 10]], steps(p) { const n = p.a, k = Math.min(p.b, n), X = i => ((n - 1) / 2 - i) * .85; const OR = ['الأولى', 'الثانية', 'الثالثة', 'الرابعة', 'الخامسة', 'السادسة', 'السابعة', 'الثامنة', 'التاسعة', 'العاشرة'], oe = i => i + (['', 'st', 'nd', 'rd'][i] || 'th'); let B = [];
    return [{ say: () => t(`${aBall(n)} في صف واحد. الأولى هي التي عند العلم.`, `${n} balls in a row. The first one is next to the flag.`), run(S) { S.frame(9.4, .2, .7); for (let i = 0; i < n; i++) B.push(add(S, bead(i === k - 1 ? BC[0] : BC[1]), X(i), .3, 0, i * .07)); const f = new THREE.Group(), q = new THREE.Mesh(new THREE.CylinderGeometry(.03, .03, 1.5, 12), MAT.cream); q.position.y = .75; f.add(q); const w = slab(.5, .32, .03, 0x4d9150); w.position.set(.26, 1.3, 0); f.add(w); add(S, f, X(0) + .65, 0, 0); } },
      { say: () => t(`نعدّ من العلم: الكرة الحمراء هي ${OR[k - 1]}.`, `Count from the flag: the red ball is ${oe(k)}.`), run(S) { for (let i = 0; i < k; i++) tag(S, i + 1, X(i), .95, 0, .34, i * .4); } },
      { say: () => t(`وإذا عددنا من الطرف الآخر فالكرة نفسها هي ${OR[n - k]}. الترتيب يتغير حسب جهة البدء.`, `Counting from the other end, the same ball is ${oe(n - k + 1)}. The order depends on where we start.`), run(S) { for (let i = n - 1; i >= k - 1; i--) tag(S, n - i, X(i), .15, 1, .34, (n - 1 - i) * .4); } }]; } };

  SIMS['length'] = { title: () => t('نقيس الطول بالمكعبات', 'Measuring length with cubes'), params: [['a', 7, 2, 10], ['b', 3, 1, 10]], steps(p) { const a = p.a, b = p.b, s = Math.min(.62, 6.2 / Math.max(a, b)), x0 = -Math.max(a, b) * s / 2;
    const pencil = (S, L, z, c) => { const g = new THREE.Group(), w = L * s, m = new THREE.Mesh(new THREE.CylinderGeometry(.16, .16, w - .35, 6), stone(c)); m.rotation.z = Math.PI / 2; m.position.x = (w - .35) / 2; g.add(m); const k = new THREE.Mesh(new THREE.ConeGeometry(.16, .35, 24), stone(0xe0b98a)); k.rotation.z = -Math.PI / 2; k.position.x = w - .175; g.add(k); g.traverse(o => { o.castShadow = true; }); return add(S, g, x0, .18, z); };
    const cu = n => AN(n, 'مكعبًا واحدًا', 'مكعبين', 'مكعبات', 'مكعبًا'), row = (S, n, z, d) => { for (let i = 0; i < n; i++) { add(S, slab(s * .95, s * .95, s * .95, i % 2 ? 0xc8362a : 0xe0a92c), x0 + (i + .5) * s, s / 2, z, d + i * .15); tag(S, i + 1, x0 + (i + .5) * s, s + .25, z, .24, d + i * .15); } };
    return [{ say: () => t('قلمان نضعهما بحيث يبدآن من الخط نفسه.', 'Two pencils that start at the same line.'), run(S) { S.frame(9, .1, 1.32); pencil(S, a, -1.5, 0x4d9150); pencil(S, b, .9, 0x3a78b8); add(S, slab(.03, .02, 4.4, 0xffffff), x0, .02, .1); } },
      { say: () => t(`نصفّ مكعبات متساوية بلا فراغات: طول القلم الأخضر ${cu(a)}، وطول الأزرق ${cu(b)}.`, `Line up equal cubes with no gaps: the green pencil is ${eN(a, 'cube')} long and the blue one ${eN(b, 'cube')}.`), run(S) { row(S, a, -.8, 0); row(S, b, 1.6, a * .15); } },
      { say: () => a === b ? t('الطولان متساويان.', 'They are equally long.') : t(`القلم ${a > b ? 'الأخضر' : 'الأزرق'} أطول، والفرق ${cu(Math.abs(a - b))}.`, `The ${a > b ? 'green' : 'blue'} pencil is longer, by ${eN(Math.abs(a - b), 'cube')}.`), run(S) { res(S, a >= b ? `${a} − ${b} = ${a - b}` : `${b} − ${a} = ${b - a}`, 0, 1.5, -2.3, .1); } }]; } };

  SIMS['shapes'] = { title: () => t('الأشكال', 'Shapes'), params: noP, steps() { const X = [-1.5, 1.5, -1.5, 1.5], Z = [-1.5, -1.5, 1.3, 1.3], M = [];
    const D = [[t('دائرة', 'Circle'), t('بلا أضلاع', 'no sides'), 0xc8362a, () => Array.from({ length: 72 }, (_, i) => [.8 * Math.cos(i * Math.PI / 36), .8 * Math.sin(i * Math.PI / 36)])], [t('مثلث', 'Triangle'), t('3 أضلاع', '3 sides'), 0xe0a92c, () => [[-.95, -.75], [.95, -.75], [0, .85]]], [t('مربع', 'Square'), t('4 أضلاع متساوية', '4 equal sides'), 0x3a78b8, () => [[-.75, -.75], [.75, -.75], [.75, .75], [-.75, .75]]], [t('مستطيل', 'Rectangle'), t('4 أضلاع', '4 sides'), 0x4d9150, () => [[-1.15, -.6], [1.15, -.6], [1.15, .6], [-1.15, .6]]]];
    const side = (S, i, d) => { const q = D[i][3](); if (!i) return; q.forEach((a, k) => { const b = q[(k + 1) % q.length]; tag(S, k + 1, X[i] + (a[0] + b[0]) * .5, .35, Z[i] - (a[1] + b[1]) * .5, .3, d + k * .35); }); };
    return [{ say: () => t('هذه أربعة أشكال: دائرة، ومثلث، ومربع، ومستطيل.', 'Here are four shapes: a circle, a triangle, a square and a rectangle.'), run(S) { S.frame(8.6, 0, 1.15); D.forEach((d, i) => { const o = plateOf(d[3](), d[2], .16); M.push(add(S, o, X[i], 0, Z[i], i * .2)); tag(S, d[0], X[i], .1, Z[i] + 1.15, .3, i * .2); }); } },
      { say: () => t('الدائرة مستديرة: بلا أضلاع ولا أركان، ولذلك تتدحرج مثل العجلة.', 'The circle is round: no sides and no corners, so it rolls like a wheel.'), run(S) { S.move(M[0], X[0], .6, Z[0], .5, 0, 0); S.move(M[0], X[0], 0, Z[0], .5, .9, 0); } },
      { say: () => t('للمثلث 3 أضلاع و3 أركان.', 'The triangle has 3 sides and 3 corners.'), run(S) { side(S, 1, 0); } },
      { say: () => t('للمربع 4 أضلاع متساوية. وللمستطيل 4 أضلاع: اثنان طويلان واثنان قصيران.', 'The square has 4 equal sides. The rectangle has 4 sides: two long and two short.'), run(S) { side(S, 2, 0); side(S, 3, 1.4); } }]; } };

  // parts of the older "solids" scene, one idea at a time
  const part = (k, from, to, title, params) => ({ op: params === noP ? undefined : SIMS[k].op, title, params: params || SIMS[k].params, steps: p => { const q = {}; SIMS[k].params.forEach(([n, v]) => { q[n] = p[n] ?? v; }); return SIMS[k].steps(q).slice(from, to); } });
  SIMS['solid-names'] = part('solids', 0, 1, () => t('المجسمات', 'Solids'), noP);
  SIMS['volume'] = part('solids', 2, 4, () => t('الحجم: كم مكعبًا؟', 'Volume: how many cubes?'));
  SIMS['fraction'] = part('fraction-pizza', 0, 3, () => t('الكسر: جزء من الكل', 'A fraction: part of a whole'));

  SIMS['box-parts'] = { title: () => t('الوجه والحرف والرأس', 'Face, edge and vertex'), params: noP, steps() { const w = 2.6, h = 1.7, d = 1.8, V = [-1, 1].flatMap(x => [-1, 1].flatMap(y => [-1, 1].map(z => [x * w / 2, h / 2 + .4 + y * h / 2, z * d / 2])));
    return [{ say: () => t('هذا الصندوق له 6 أوجه: أعلى وأسفل، وأمام وخلف، ويمين ويسار. الوجه جزء مستوٍ. أدِر الصندوق بإصبعك.', 'This box has 6 faces: top and bottom, front and back, left and right. A face is flat. Turn the box with your finger.'), run(S) { S.frame(7.2, 1, .55); S.az = .6; const C = [0xc8362a, 0xc8362a, 0xe0a92c, 0xe0a92c, 0x3a78b8, 0x3a78b8].map(c => stone(c)); const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), C); o.castShadow = true; add(S, o, 0, h / 2 + .4, 0, 0); tag(S, t('6 أوجه', '6 faces'), 0, 3.1, 0, .42); } },
      { say: () => t('الحرف هو الخط الذي يلتقي عنده وجهان: 4 في الأعلى، و4 في الأسفل، و4 قائمة، أي 12 حرفًا.', 'An edge is the line where two faces meet: 4 on top, 4 below and 4 standing up: 12 edges.'), run(S) { S.group.children.filter(o => o.userData.label).forEach(l => S.fade(l, 0, .2)); let k = 0; V.forEach((a, i) => V.forEach((b, j) => { if (j <= i || a.filter((q, m) => Math.abs(q - b[m]) > .01).length !== 1) return; const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), e = new THREE.Mesh(new THREE.CylinderGeometry(.045, .045, A.distanceTo(B), 12), MAT.gold); e.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize()); add(S, e, ...A.add(B).multiplyScalar(.5).toArray(), (k++) * .12); })); const l = tag(S, t('12 حرفًا', '12 edges'), 0, 3.1, 0, .42, .3); l.name = 'e'; } },
      { say: () => t('الرأس هو الركن المدبب الذي تلتقي عنده الأحرف. للصندوق 8 رؤوس.', 'A vertex is the pointed corner where edges meet. The box has 8 vertices.'), run(S) { const e = S.group.getObjectByName('e'); if (e) S.fade(e, 0, .2); V.forEach((v, i) => add(S, bead(0xffffff, .11), ...v, i * .15)); tag(S, t('8 رؤوس', '8 vertices'), 0, 3.1, 0, .42, .3); } }]; } };

  SIMS['net'] = { title: () => t('نفتح الصندوق: الشبكة', 'Opening a box: its net'), params: noP, steps() { const a = 1.5, b = 1.1, c = .9; let H = [];
    const hinge = (par, x, y, z, w, d, dx, dz, col) => { const g = new THREE.Group(); g.position.set(x, y, z); const m = slab(w, .05, d, col); m.position.set(dx, 0, dz); g.add(m); par.add(g); return g; };
    const mk = S => { const root = new THREE.Group(); root.position.set(0, .05, 0); S.group.add(root); const base = slab(a, .05, b, 0xe0a92c); root.add(base); const q = Math.PI / 2; const R = hinge(root, a / 2, 0, 0, c, b, c / 2, 0, 0xc8362a), L = hinge(root, -a / 2, 0, 0, c, b, -c / 2, 0, 0xc8362a), F = hinge(root, 0, 0, b / 2, a, c, 0, c / 2, 0x3a78b8), B = hinge(root, 0, 0, -b / 2, a, c, 0, -c / 2, 0x3a78b8), T = hinge(B, 0, 0, -c, a, b, 0, -b / 2, 0xe0a92c); R.rotation.z = q; L.rotation.z = -q; F.rotation.x = -q; B.rotation.x = q; T.rotation.x = q; H = [F, R, L, B, T]; };
    return [{ say: () => t('صندوق مغلق له 6 أوجه. كل وجه يطابق الوجه المقابل له.', 'A closed box has 6 faces, and each face matches the one opposite.'), run(S) { S.frame(7.5, .3, .8); S.az = .5; mk(S); } },
      { say: () => t('نفتحه عند الأحرف وجهًا بعد وجه حتى يصير مسطحًا.', 'Open it along the edges, face by face, until it lies flat.'), run(S) { H.forEach((g, i) => S.to(g, 'rotation', new THREE.Euler(0, 0, 0), .9, i * .55)); } },
      { say: () => t('هذا الشكل المسطح هو شبكة الصندوق: 6 مستطيلات، كل لون مستطيلان متطابقان. وإذا طويناها عاد الصندوق.', 'This flat shape is the net: 6 rectangles, two matching ones of each colour. Fold it and the box comes back.'), run(S) { res(S, t('6 أوجه', '6 faces'), 0, .8, 2, .1); } }]; } };

  SIMS['pv-show'] = { title: () => t('بيوت العدد', 'The houses of a number'), params: [['a', 346, 10, 4999]], steps(p) { const n = p.a, d = { k: Math.floor(n / 1000), h: Math.floor(n / 100) % 10, t: Math.floor(n / 10) % 10, u: n % 10 }, K = ['k', 'h', 't', 'u'].filter(k => n >= { k: 1000, h: 100, t: 10, u: 0 }[k]), W = { k: 2.6, h: 2.6, t: 2.3, u: 1.5 }, tot = K.reduce((s, k) => s + W[k], 0), X = {}, st = []; let x = -tot / 2; K.forEach(k => { X[k] = x + W[k] / 2; x += W[k]; });
    const nm = { k: t('آلاف', 'Thousands'), h: t('مئات', 'Hundreds'), t: t('عشرات', 'Tens'), u: t('آحاد', 'Ones') }, val = { k: 1000, h: 100, t: 10, u: 1 };
    const say = { k: m => t(`${AN(m, 'ألف واحد', 'ألفان', 'آلاف', 'ألفًا')} = ${m * 1000}.`, `${eN(m, 'thousand')} = ${m * 1000}.`), h: m => t(`${AN(m, 'مئة واحدة', 'مئتان', 'مئات', 'مئة')} = ${m * 100}.`, `${eN(m, 'hundred')} = ${m * 100}.`), t: m => t(`${AN(m, 'عشرة واحدة', 'عشرتان', 'عشرات', 'عشرة')} = ${m * 10}. في كل عمود 10 مكعبات.`, `${eN(m, 'ten')} = ${m * 10}. Each rod has 10 cubes.`), u: m => t(`وفي بيت الآحاد ${m}.`, `And ${m} in the ones house.`) };
    K.forEach((k, i) => st.push({ say: () => (d[k] ? say[k](d[k]) : t(`بيت ال${nm[k]} فيه 0.`, `There are 0 in the ${nm[k].toLowerCase()} house.`)), run(S) { if (!i) { S.frame(tot * 1.45 + 1.4, .4, .9); K.forEach(q => tag(S, nm[q], X[q], .1, 2.35, .34)); }
      for (let j = 0; j < d[k]; j++) { let o, pos; if (k === 'k') { o = new THREE.Mesh(new THREE.BoxGeometry(2, 2, 2), stone(0xb07a3c)); o.scale.setScalar(.99); o.castShadow = true; pos = [X.k - .15, 1, -.1 - j * 2.1]; } else if (k === 'h') { o = piece('h'); pos = [X.h, U / 2 + j * U * 1.02, 0]; } else if (k === 't') { o = piece('t'); pos = [X.t + (j - (d.t - 1) / 2) * .23, U / 2, 0]; } else { o = piece('u'); pos = [X.u + ((j % 3) - 1) * .3, U / 2, (Math.floor(j / 3) - 1) * .3]; } add(S, o, ...pos, j * .12); }
      tag(S, d[k], X[k], .1, 1.5, .5, .3); } }));
    st.push({ say: () => t(`العدد هو ${K.filter(k => d[k]).map(k => d[k] * val[k]).join(' + ')} = ${n}.`, `The number is ${K.filter(k => d[k]).map(k => d[k] * val[k]).join(' + ')} = ${n}.`), run(S) { res(S, `${K.filter(k => d[k]).map(k => d[k] * val[k]).join(' + ')} = ${n}`, 0, .5, 3.4, .1, .46); } }); return st; } };

  SIMS['bars'] = { title: () => t('الأعمدة البيانية', 'Bar graph'), params: [['a', 6, 0, 10], ['b', 4, 0, 10], ['c', 5, 0, 10], ['d', 2, 0, 10]], steps(p) { const V = [p.a, p.b, p.c, p.d], N = [t('كرة القدم', 'Football'), t('سباحة', 'Swimming'), t('جري', 'Running'), t('رسم', 'Drawing')], s = .4, X = i => (i - 1.5) * 1.35, hi = Math.max(...V), lo = Math.min(...V);
    return [{ say: () => t('سألنا الأطفال: ما نشاطك المفضل؟ كل مكعب يمثل طفلًا واحدًا.', 'We asked the children: what do you like best? Each cube is one child.'), run(S) { S.frame(8.6, 1.5, .42); V.forEach((v, i) => { for (let j = 0; j < v; j++) add(S, slab(.85, s * .84, .6, BC[i]), X(i), s / 2 + j * s, 0, i * .2 + j * .07); tag(S, N[i], X(i), .05, .95, .27); }); } },
      { say: () => t('ننظر إلى أعلى كل عمود لنعرف العدد.', 'Look at the top of each column to read the number.'), run(S) { V.forEach((v, i) => tag(S, v, X(i), v * s + .3, .1, .38, i * .3)); } },
      { say: () => hi === lo ? t('كل الأعمدة متساوية.', 'All the columns are equal.') : t(`أطول عمود هو الأكثر: ${N[V.indexOf(hi)]}، وأقصر عمود هو الأقل: ${N[V.indexOf(lo)]}. الفرق بينهما ${hi} − ${lo} = ${hi - lo}.`, `The tallest column is the most: ${N[V.indexOf(hi)].toLowerCase()}. The shortest is the least: ${N[V.indexOf(lo)].toLowerCase()}. The difference is ${hi} − ${lo} = ${hi - lo}.`), run(S) { res(S, `${hi} − ${lo} = ${hi - lo}`, 0, hi * s + 1.1, 0, .1); } }]; } };

  // a number line made of a wooden bar: ticks at each of the values, f = label
  const lineBar = (S, lo, hi, step, f = fmtN, W = 7, z = 0) => { const X = v => -W / 2 + (v - lo) / (hi - lo) * W; add(S, slab(W + .5, .08, .8, 0xefe3c8), 0, .04, z); for (let v = lo, i = 0; v <= hi + 1e-9; v = lo + step * ++i) { const k = new THREE.Mesh(new THREE.BoxGeometry(.03, .02, .3), MAT.dark); add(S, k, X(v), .09, z - .15); const s = f(v, i); if (s !== '') { const l = label(s, { scale: .27, bg: false, color: '#20160a' }); l.position.set(X(v), .15, z + .2); S.group.add(l); } } return X; };
  const pinAt = (S, c, x, z = -.15, d) => { const g = new THREE.Group(), k = new THREE.Mesh(new THREE.ConeGeometry(.12, .4, 24), stone(c)); k.rotation.x = Math.PI; k.position.y = .3; g.add(k); const b = bead(c, .14); b.position.y = .58; g.add(b); return add(S, g, x, 0, z, d); };
  const hop = (S, X, v, w, c, z, d) => { const n = Math.abs(w - v), s = Math.sign(w - v); for (let i = 0; i < n; i++) add(S, slab(Math.abs(X(1) - X(0)) * .86, .05, .16, c), X(v + s * (i + .5)), .12, z, d + i * .2); };

  SIMS['int-line'] = { title: () => t('خط الأعداد والأعداد السالبة', 'The number line below zero'), params: [['a', -2, -9, 9], ['b', 5, -9, 9]], steps(p) { const a = p.a, b = p.b; let X; const far = v => Math.abs(v), sN = v => String(v).replace('-', '−'), stp = n => AN(n, 'خطوة واحدة', 'خطوتان', 'خطوات', 'خطوة'), say1 = v => v === 0 ? t('العدد 0 في المنتصف.', '0 is in the middle.') : t(`${sN(v)} ${v < 0 ? 'سالب، يقع إلى يسار الصفر' : 'موجب، يقع إلى يمين الصفر'}، ويبعد عنه ${stp(far(v))}: |${sN(v)}| = ${far(v)}.`, `${sN(v)} is ${v < 0 ? 'negative, to the left of zero' : 'positive, to the right of zero'}, ${eN(far(v), 'step')} away: |${sN(v)}| = ${far(v)}.`);
    return [{ say: () => t('الصفر في المنتصف. الأعداد الموجبة على يمينه، والسالبة على يساره.', 'Zero is in the middle. Positive numbers are on the right and negative ones on the left.'), run(S) { S.frame(10.4, 0, .95); X = lineBar(S, -9, 9, 1, v => v % 3 ? '' : sN(v), 7.4); pinAt(S, 0xffffff, X(0)); } },
      { say: () => say1(a), run(S) { pinAt(S, 0xc8362a, X(a), -.15, 0); hop(S, X, 0, a, 0xc8362a, -.75, .2); tag(S, sN(a), X(a), 1.15, -.2, .42, .3); } },
      { say: () => say1(b), run(S) { pinAt(S, 0x3a78b8, X(b), -.15, 0); hop(S, X, 0, b, 0x3a78b8, 1.05, .2); tag(S, sN(b), X(b), 1.15, -.2, .42, .3); } },
      { say: () => a === b ? t('العددان متساويان.', 'The numbers are equal.') : t(`العدد الأكبر هو الأبعد إلى اليمين: ${sN(Math.max(a, b))} > ${sN(Math.min(a, b))}.`, `The greater number is further right: ${sN(Math.max(a, b))} > ${sN(Math.min(a, b))}.`), run(S) { res(S, a === b ? `${sN(a)} = ${sN(b)}` : `${sN(Math.max(a, b))} > ${sN(Math.min(a, b))}`, 0, 1.2, 2.4, .1); } }]; } };

  // v = the number, s = round to the nearest s; both may be decimals
  SIMS['round'] = { title: () => t('التقريب على خط الأعداد', 'Rounding on a number line'), params: noP, extra: { a: 36800, s: 1000 }, steps(p) { const v = p.a, s = p.s, lo = Math.floor(v / s + 1e-9) * s, hi = lo + s, mid = lo + s / 2, up = v >= mid, r = up ? hi : lo, F = n => { const q = fmtN(n); return Math.abs(n) >= 1000 ? q.replace(/\B(?=(\d{3})+(?!\d))/g, LANG === 'ar' || LANG === 'en' ? ',' : ' ') : q; }; let X, m;
    return [{ say: () => t(`يقع العدد ${F(v)} بين ${F(lo)} و${F(hi)}.`, `${F(v)} lies between ${F(lo)} and ${F(hi)}.`), run(S) { S.frame(11.6, 0, .95); X = lineBar(S, lo, hi, s / 10, (q, i) => i % 5 ? '' : F(q), 6.6); m = pinAt(S, 0xc8362a, X(v), -.15, .2); tag(S, F(v), X(v), 1.2, -.2, .42, .3); } },
      { say: () => t(`نقطة المنتصف هي ${F(mid)}، والعدد ${F(v)} ${v === mid ? 'عندها تمامًا، وقد اتفقنا على التقريب إلى الأعلى' : up ? 'بعدها، فهو أقرب إلى ' + F(hi) : 'قبلها، فهو أقرب إلى ' + F(lo)}.`, `The midpoint is ${F(mid)}. ${F(v)} is ${v === mid ? 'exactly there, and we agreed to round up' : up ? 'past it, so it is nearer to ' + F(hi) : 'before it, so it is nearer to ' + F(lo)}.`), run(S) { const k = slab(.05, .5, .8, 0xe0a92c); add(S, k, X(mid), .3, 0, 0); } },
      { say: () => t(`إذن ${F(v)} ≈ ${F(r)}.`, `So ${F(v)} ≈ ${F(r)}.`), run(S) { S.move(m, X(r), 0, -.15, 1, 0, .6); res(S, `${F(v)} ≈ ${F(r)}`, 0, 1.3, 2, .8); } }]; } };

  // ---- pies: n slices of d at a place
  const pieTop = c => new THREE.MeshPhysicalMaterial({ color: c, roughness: .55, clearcoat: .3 });
  const wedge = (R, i, d, c) => { const g = new THREE.Group(), th = Math.PI * 2 / d, a = new THREE.Mesh(new THREE.CylinderGeometry(R, R, .16, Math.max(4, Math.ceil(72 / d)), 1, false, i * th + .015, th - .03), pieTop(c)); a.castShadow = true; a.position.y = .08; g.add(a); return g; };
  const pie = (S, x, z, R, n, d, c, delay = 0) => { add(S, plate(R * 1.15), x, .04, z); const o = []; for (let i = 0; i < d; i++) { const w = wedge(R, i, d, i < n ? c : 0xd8cbb0); if (i >= n) w.children[0].scale.y = .3; o.push(add(S, w, x, .06, z, delay + i * .05)); } return o; };
  const fr = (n, d) => `${n}/${d}`, gc = (a, b) => b ? gc(b, a % b) : a, lcm = (a, b) => a / gc(a, b) * b;

  SIMS['frac-add'] = { title: () => t('جمع كسرين لهما المقام نفسه', 'Adding fractions with one denominator'), params: noP, extra: { a: 2, b: 5, d: 9 }, steps(p) { const { a, b, d } = p; return [
    { say: () => t(`الفطيرة مقسومة إلى ${d} أجزاء متساوية. الأحمر ${fr(a, d)}.`, `The pie is cut into ${d} equal parts. The red part is ${fr(a, d)}.`), run(S) { S.frame(8, 0, 1.1); pie(S, 0, 0, 1.8, a, d, 0xc8362a); tag(S, fr(a, d), -1.7, .6, -2.2, .45, .3); } },
    { say: () => t(`نضيف ${fr(b, d)} باللون الأزرق. الأجزاء كلها بالحجم نفسه، فنعدّها.`, `Add ${fr(b, d)} in blue. All the parts are the same size, so we count them.`), run(S) { for (let i = a; i < a + b; i++) add(S, wedge(1.8, i, d, 0x3a78b8), 0, .07, 0, (i - a) * .25); tag(S, '+ ' + fr(b, d), 1.5, .6, -2.2, .45, .3); } },
    { say: () => t(`${a} و${b} تساوي ${a + b} أجزاء من ${d}. نجمع البسطين ويبقى المقام كما هو.`, `${a} and ${b} make ${a + b} parts out of ${d}. Add the numerators and keep the denominator.`), run(S) { res(S, `${fr(a, d)} + ${fr(b, d)} = ${fr(a + b, d)}`, 0, .5, 2.7, .1); } }]; } };

  SIMS['frac-size'] = { title: () => t('أي قطعة أكبر؟', 'Which piece is bigger?'), params: noP, extra: { a: 4, b: 10 }, steps(p) { const { a, b } = p; return [
    { say: () => t(`فطيرتان متساويتان: قُسمت الأولى إلى ${a} أجزاء، والثانية إلى ${b} أجزاء.`, `Two equal pies: the first is cut into ${a} parts and the second into ${b}.`), run(S) { S.frame(8.6, 0, 1.1); pie(S, 0, -1.7, 1.35, 0, a, 0); pie(S, 0, 1.6, 1.35, 0, b, 0, .3); } },
    { say: () => t('نأخذ قطعة واحدة من كل فطيرة.', 'Take one piece from each pie.'), run(S) { S.move(add(S, wedge(1.35, 0, a, 0xc8362a), 0, .1, -1.7), .5, .35, -1.2, .8, 0, .2); S.move(add(S, wedge(1.35, 0, b, 0x3a78b8), 0, .1, 1.6), .5, .35, 2.1, .8, .3, .2); tag(S, fr(1, a), -2.2, .4, -1.7, .45, .5); tag(S, fr(1, b), -2.2, .4, 1.6, .45, .7); } },
    { say: () => t(`كلما زاد عدد الأجزاء صغرت القطعة: ${fr(1, a)} > ${fr(1, b)}.`, `The more parts, the smaller the piece: ${fr(1, a)} > ${fr(1, b)}.`), run(S) { res(S, `${fr(1, a)} > ${fr(1, b)}`, 0, .4, 3.7, .1); } }]; } };

  SIMS['frac-equal'] = { title: () => t('كسور متكافئة', 'Equivalent fractions'), params: noP, steps() { const D = [[1, 2], [2, 4], [4, 8]], Z = [-2.4, 0, 2.4]; return D.map(([n, d], i) => ({ say: () => [t('نقسم الفطيرة نصفين ونأخذ أحدهما: 1/2.', 'Cut the pie into two halves and take one: 1/2.'), t('نقسم فطيرة مثلها إلى 4 أجزاء ونأخذ 2: 2/4. المقدار نفسه!', 'Cut the same pie into 4 parts and take 2: 2/4. It is the same amount!'), t('ونقسمها إلى 8 أجزاء ونأخذ 4: 4/8. إذن 1/2 = 2/4 = 4/8.', 'Cut it into 8 parts and take 4: 4/8. So 1/2 = 2/4 = 4/8.')][i], run(S) { if (!i) S.frame(9.4, 0, 1.15); pie(S, .7, Z[i], 1, n, d, 0xc8362a); tag(S, fr(n, d), -1.5, .3, Z[i], .5, .3); } })); } };

  SIMS['frac-unlike'] = { title: () => t('جمع كسرين مختلفي المقام', 'Adding fractions with different denominators'), params: noP, extra: { a: 1, b: 2, c: 1, d: 3 }, steps(p) { const { a, b, c, d } = p, L = lcm(b, d), x = a * L / b, y = c * L / d; return [
    { say: () => t(`نريد ${fr(a, b)} + ${fr(c, d)}. القطع مختلفة الحجم، فلا يمكن أن نعدّها معًا.`, `We want ${fr(a, b)} + ${fr(c, d)}. The pieces have different sizes, so we cannot count them together.`), run(S) { S.frame(9, 0, 1.15); pie(S, -1.45, -1.8, 1.15, a, b, 0xc8362a); pie(S, 1.45, -1.8, 1.15, c, d, 0x3a78b8, .3); tag(S, fr(a, b), -1.45, .5, -.35, .4); tag(S, fr(c, d), 1.45, .5, -.35, .4); } },
    { say: () => t(`نقطّع الفطيرتين إلى أجزاء متساوية: ${L} في كل واحدة. ${fr(a, b)} = ${fr(x, L)} و${fr(c, d)} = ${fr(y, L)}.`, `Cut both pies into equal parts: ${L} in each. ${fr(a, b)} = ${fr(x, L)} and ${fr(c, d)} = ${fr(y, L)}.`), run(S) { pie(S, -1.45, -1.8, 1.16, x, L, 0xc8362a); pie(S, 1.45, -1.8, 1.16, y, L, 0x3a78b8, .3); S.group.children.filter(o => o.userData.label).forEach(l => S.fade(l, 0, .2)); tag(S, `${fr(a, b)} = ${fr(x, L)}`, -1.45, .5, -.35, .34, .4); tag(S, `${fr(c, d)} = ${fr(y, L)}`, 1.45, .5, -.35, .34, .6); } },
    { say: () => t(`الآن نعدّ: ${fr(x, L)} + ${fr(y, L)} = ${fr(x + y, L)}.`, `Now we can count: ${fr(x, L)} + ${fr(y, L)} = ${fr(x + y, L)}.`), run(S) { pie(S, 0, 1.5, 1.2, x, L, 0xc8362a); for (let i = x; i < x + y && i < L; i++) add(S, wedge(1.2, i, L, 0x3a78b8), 0, .07, 1.5, .4 + (i - x) * .15); res(S, `${fr(x, L)} + ${fr(y, L)} = ${fr(x + y, L)}`, 0, .4, 3.2, .8, .45); } }]; } };

  SIMS['frac-mixed'] = { title: () => t('العدد الكسري', 'A mixed number'), params: noP, extra: { a: 3, b: 3, d: 5 }, steps(p) { const { a, b, d } = p, n = a + 1, X = i => (i % 2 ? 1.35 : -1.35), Z = i => (Math.floor(i / 2) - (Math.ceil(n / 2) - 1) / 2) * 2.6; return [
    { say: () => t(`${AN(a, 'فطيرة كاملة', 'فطيرتان كاملتان', 'فطائر كاملة', 'فطيرة كاملة')} و${fr(b, d)} من فطيرة أخرى: هذا هو ${a} ${fr(b, d)}.`, `${a} whole pie${a > 1 ? 's' : ''} and ${fr(b, d)} of another: that is ${a} ${fr(b, d)}.`), run(S) { S.frame(9, 0, 1.15); for (let i = 0; i < a; i++) pie(S, X(i), Z(i), 1.05, 1, 1, 0xc8362a, i * .2); pie(S, X(a), Z(a), 1.05, b, d, 0xc8362a, a * .2); } },
    { say: () => t(`نقطّع كل فطيرة كاملة إلى ${d} أجزاء: ${a} × ${d} = ${a * d} جزءًا.`, `Cut each whole pie into ${d} parts: ${a} × ${d} = ${a * d} parts.`), run(S) { S.clear(); for (let i = 0; i < a; i++) pie(S, X(i), Z(i), 1.05, d, d, 0xe07a3a, i * .2); pie(S, X(a), Z(a), 1.05, b, d, 0xc8362a); } },
    { say: () => t(`ومعها ${b} أجزاء، فالمجموع ${a * d + b}: ${a} ${fr(b, d)} = ${fr(a * d + b, d)}.`, `With the other ${b} there are ${a * d + b}: ${a} ${fr(b, d)} = ${fr(a * d + b, d)}.`), run(S) { res(S, `${a} ${fr(b, d)} = ${fr(a * d + b, d)}`, 0, .4, Z(a) + 1.9, .1); } }]; } };

  SIMS['frac-div'] = { title: () => t('القسمة تسأل: كم مرة؟', 'Division asks: how many times?'), params: noP, extra: { a: 2, d: 3 }, steps(p) { const { a, d } = p, W = 5.6, w = W / a; return [
    { say: () => t(`شريط طوله ${AN(a, 'متر واحد', 'متران', 'أمتار', 'مترًا')}. نريد قطعًا طول كل منها ${fr(1, d)} متر.`, `A ribbon ${a} metres long. We want pieces that are ${fr(1, d)} of a metre.`), run(S) { S.frame(9, 0, 1); add(S, slab(W, .1, .8, 0xc8362a), 0, .05, -.6); for (let i = 0; i <= a; i++) { add(S, slab(.04, .2, 1.3, 0xffffff), -W / 2 + i * w, .1, -.6); tag(S, i, -W / 2 + i * w, .3, -1.6, .34); } } },
    { say: () => t(`في كل متر ${d} قطع.`, `Each metre holds ${d} pieces.`), run(S) { for (let i = 0; i < a * d; i++) { const o = add(S, slab(w / d - .08, .14, .8, BC[Math.floor(i / d) % 5]), -W / 2 + (i + .5) * w / d, .09, -.6); S.move(o, o.position.x, .09, .9, .7, i * .15, .4); tag(S, i + 1, o.position.x, .5, 1.7, .32, i * .15 + .5); } } },
    { say: () => t(`عدد القطع ${a * d}. إذن ${a} ÷ ${fr(1, d)} = ${a} × ${d} = ${a * d}.`, `There are ${a * d} pieces. So ${a} ÷ ${fr(1, d)} = ${a} × ${d} = ${a * d}.`), run(S) { res(S, `${a} ÷ ${fr(1, d)} = ${a * d}`, 0, .8, 2.8, .1); } }]; } };

  // a/b of c/d on a square cut into d columns and b rows
  SIMS['frac-of'] = { title: () => t('كسر من كسر', 'A fraction of a fraction'), params: noP, extra: { a: 2, b: 5, c: 3, d: 4 }, steps(p) { const { a, b, c, d } = p, W = 4.4, X = i => -W / 2 + (i + .5) * W / d, Z = j => -W / 2 + (j + .5) * W / b, dec = b === 10 && d === 10, f = (n, m) => dec ? fmtN(n / 10) : fr(n, m); return [
    { say: () => t(`مربع يمثل الواحد الصحيح. نقسمه إلى ${d} أعمدة ونلوّن ${c}: ${f(c, d)}.`, `The square is one whole. Cut it into ${d} columns and colour ${c}: ${f(c, d)}.`), run(S) { S.frame(8.2, 0, 1.2); for (let i = 0; i < d; i++) add(S, slab(W / d - .05, .12, W, i < c ? 0xe0a92c : 0xefe3c8), X(i), .06, 0, i * .08); tag(S, f(c, d), 0, .4, -W / 2 - .5, .4); } },
    { say: () => t(`نقسمه إلى ${b} صفوف ونأخذ ${a} من الجزء الملوّن: ${f(a, b)} من ${f(c, d)}.`, `Cut it into ${b} rows and take ${a} of them from the coloured part: ${f(a, b)} of ${f(c, d)}.`), run(S) { for (let j = 1; j < b; j++) add(S, slab(W, .02, .05, 0x20242a), 0, .14, -W / 2 + j * W / b); for (let j = 0; j < a; j++) for (let i = 0; i < c; i++) add(S, slab(W / d - .07, .1, W / b - .07, 0xc8362a), X(i), .18, Z(j), .3 + (j * c + i) * .05); } },
    { say: () => t(`عدد الأجزاء الحمراء ${a} × ${c} = ${a * c} من أصل ${b} × ${d} = ${b * d}. الناتج ${dec ? fmtN(a * c / 100) : fr(a * c, b * d)}.`, `The red parts are ${a} × ${c} = ${a * c} out of ${b} × ${d} = ${b * d}. The answer is ${dec ? fmtN(a * c / 100) : fr(a * c, b * d)}.`), run(S) { res(S, `${f(a, b)} × ${f(c, d)} = ${dec ? fmtN(a * c / 100) : fr(a * c, b * d)}`, 0, .5, W / 2 + .6, .1); } }]; } };

  SIMS['perimeter'] = { title: () => t('المحيط: نمشي حول الشكل', 'Perimeter: walk round the shape'), params: [['a', 6, 1, 12], ['b', 4, 1, 12]], steps(p) { const a = p.a, b = p.b, s = Math.min(4.6 / a, 4 / b), w = a * s, h = b * s, C = [[-w / 2, h / 2], [w / 2, h / 2], [w / 2, -h / 2], [-w / 2, -h / 2]]; let m; const L = [a, b, a, b];
    return [{ say: () => t(`مستطيل طوله ${a} وعرضه ${b}. ستمشي النملة على حدوده من ركن حتى تعود إليه.`, `A rectangle ${a} long and ${b} wide. An ant will walk along its border from one corner back to the same corner.`), run(S) { S.frame(9, 0, 1.1); add(S, slab(w, .06, h, 0x4d9150), 0, .03, 0); m = add(S, bead(0x20242a, .16), C[0][0], .2, C[0][1]); } },
      { say: () => t(`تمشي على الأضلاع الأربعة: ${L.join(' + ')}.`, `It walks along the four sides: ${L.join(' + ')}.`), run(S) { C.forEach((q, i) => { const n = C[(i + 1) % 4], hz = i % 2 === 0, e = slab(hz ? w : .1, .1, hz ? .1 : h, 0xe0a92c); add(S, e, (q[0] + n[0]) / 2, .09, (q[1] + n[1]) / 2, i * .8 + .5); S.move(m, n[0], .2, n[1], .75, i * .8, 0); tag(S, L[i], (q[0] + n[0]) / 2 + (hz ? 0 : Math.sign(q[0]) * .5), .3, (q[1] + n[1]) / 2 + (hz ? Math.sign(q[1]) * .5 : 0), .36, i * .8 + .5); }); } },
      { say: () => t(`المحيط = ${L.join(' + ')} = ${2 * (a + b)}، أي 2 × (${a} + ${b}).`, `Perimeter = ${L.join(' + ')} = ${2 * (a + b)}, that is 2 × (${a} + ${b}).`), run(S) { res(S, `2 × (${a} + ${b}) = ${2 * (a + b)}`, 0, .7, 0, .1); } }]; } };

  SIMS['l-area'] = { title: () => t('مساحة شكل مركب', 'The area of a composite shape'), params: noP, extra: { a: 10, b: 3, c: 4, d: 5 }, steps(p) { const { a, b, c, d } = p, s = .5, x0 = -a * s / 2, z0 = (b + d) * s / 2; const blk = (S, w, h, x, z, col, dl) => { for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) add(S, slab(s * .94, .12, s * .94, col), x0 + (x + i + .5) * s, .06, z0 - (z + j + .5) * s, dl + (i + j) * .03); };
    return [{ say: () => t('غرفة على شكل حرف L. لا قاعدة جاهزة لها، لكننا نعرف مساحة المستطيل.', 'A room shaped like an L. There is no ready rule for it, but we know rectangles.'), run(S) { S.frame(8.6, 0, 1.15); blk(S, a, b, 0, 0, 0xefe3c8, 0); blk(S, c, d, 0, b, 0xefe3c8, .2); } },
      { say: () => t(`نقسمها إلى مستطيلين: ${a} × ${b} = ${a * b} و${c} × ${d} = ${c * d}.`, `Split it into two rectangles: ${a} × ${b} = ${a * b} and ${c} × ${d} = ${c * d}.`), run(S) { blk(S, a, b, 0, 0, 0xc98d45, 0); blk(S, c, d, 0, b, 0x5f8fb0, .4); tag(S, `${a} × ${b} = ${a * b}`, 0, .5, z0 - b * s / 2, .38, .5); tag(S, `${c} × ${d} = ${c * d}`, x0 + c * s / 2 + .15, .5, z0 - (b + d / 2) * s, .34, .9); } },
      { say: () => t(`المساحة الكلية ${a * b} + ${c * d} = ${a * b + c * d} وحدة مربعة.`, `The total area is ${a * b} + ${c * d} = ${a * b + c * d} square units.`), run(S) { res(S, `${a * b} + ${c * d} = ${a * b + c * d}`, .3, .6, -z0 - .75, .1); } }]; } };

  SIMS['factors'] = { title: () => t('العوامل: كم مستطيلًا يمكن أن نكوّن؟', 'Factors: how many rectangles can we make?'), params: [['a', 18, 2, 36]], steps(p) { const n = p.a, F = []; for (let i = 1; i * i <= n; i++) if (n % i === 0) F.push([i, n / i]); let T = [];
    const all = [...new Set(F.flat())].sort((x, y) => x - y), st = F.map(([r, c], k) => ({ say: () => t(`${r} × ${c} = ${n}.`, `${r} × ${c} = ${n}.`) + (k ? '' : t(' صف واحد: هذا ممكن دائمًا.', ' One row: this is always possible.')), run(S) { const s = Math.min(.55, 6.4 / c); if (!k) { S.frame(8.6, 0, 1.1); for (let i = 0; i < n; i++) T.push(add(S, slab(1, .14, 1, 0x3a78b8), 0, .07, 0)); } T.forEach((o, i) => { o.scale.set(s * .92, 1, s * .92); S.move(o, (i % c - (c - 1) / 2) * s, .07, (Math.floor(i / c) - (r - 1) / 2) * s, .7, i * .015, .4); }); S.group.children.filter(o => o.userData.label).forEach(l => S.fade(l, 0, .15)); tag(S, `${r} × ${c}`, 0, .6, -r * s / 2 - .7, .45, .6); } }));
    st.push({ say: () => F.length === 1 ? t(`لا يوجد إلا مستطيل واحد، فعوامل ${n} هي 1 و${n} فقط: ${n} عدد أولي.`, `There is only one rectangle, so the factors of ${n} are just 1 and ${n}: it is a prime number.`) : t(`عوامل ${n} هي: ${all.join('، ')}.`, `The factors of ${n} are ${all.join(', ')}.`), run(S) { res(S, all.join('  '), 0, .5, 2.6, .1, .42); } }); return st; } };

  // an angle opened by a moving arm
  const angleSt = (V, lab) => { let arm, cur = 0; const A = 2.5; return V.map(([a, sAr, sEn], k) => ({ say: () => t(sAr, sEn), run(S) { if (!k) { S.frame(8.4, 0, 1.2); const b = slab(A, .1, .14, 0x3a78b8); add(S, b, A / 2, .08, .6); arm = new THREE.Group(); const m = slab(A, .1, .14, 0xc8362a); m.position.x = A / 2; arm.add(m); add(S, arm, 0, .12, .6); add(S, bead(0xffffff, .13), 0, .16, .6); }
      S.group.children.filter(o => o.userData.arc || o.userData.label).forEach(o => { S.fade(o, 0, .15); }); S.to(arm, 'rotation', new THREE.Euler(0, deg(a), 0), .9, 0); if (S.instant) arm.rotation.set(0, deg(a), 0);
      const w = a === 90 ? (() => { const g = plateOf([[0, 0], [.5, 0], [.5, .5], [0, .5]], 0xe0a92c, .04); return g; })() : sector(.9, a, 0xe0a92c); w.userData.arc = true; w.position.set(0, .06, .6); showLate(S, w, .7); const l = tag(S, lab ? lab(a) : `${a}°`, 1.45 * Math.cos(deg(a / 2)), .5, .6 - 1.45 * Math.sin(deg(a / 2)), .4, .8); if (a >= 180) l.position.set(0, .5, a === 180 ? -1 : 2); cur = a; } })); };
  SIMS['angle-kinds'] = { title: () => t('أنواع الزوايا', 'Kinds of angles'), params: noP, steps: () => angleSt([[90, 'الزاوية القائمة مثل ركن الورقة تمامًا، وبها نحكم على غيرها.', 'A right angle is exactly like the corner of a sheet of paper. We judge the others by it.'], [40, 'أصغر من القائمة: زاوية حادة.', 'Smaller than a right angle: an acute angle.'], [130, 'أكبر من القائمة: زاوية منفرجة.', 'Bigger than a right angle: an obtuse angle.']], a => ({ 90: t('قائمة', 'right'), 40: t('حادة', 'acute'), 130: t('منفرجة', 'obtuse') })[a]) };
  SIMS['angle'] = { title: () => t('قياس الزاوية', 'Measuring an angle'), params: [['a', 60, 5, 175]], steps: p => angleSt([[Math.max(5, Math.round(p.a / 3)), 'نفتح الذراع الأحمر قليلًا مثل الباب. الزاوية تقيس مقدار الدوران.', 'Open the red arm a little, like a door. The angle measures how much it turned.'], [p.a, `كلما فتحناه أكثر كبرت الزاوية: قياسها الآن ${p.a}°. طول الذراع لا يغيّر الزاوية.`, `The more it opens, the bigger the angle: now it is ${p.a}°. The length of the arm does not change it.`]]) };
  SIMS['turn'] = { title: () => t('الدورة الكاملة 360°', 'A full turn is 360°'), params: noP, steps: () => angleSt([[90, 'ربع دورة = 90°.', 'A quarter turn is 90°.'], [180, 'نصف دورة = 180°: خط مستقيم.', 'Half a turn is 180°: a straight line.'], [270, 'ثلاثة أرباع دورة = 270°.', 'Three quarters of a turn is 270°.'], [360, 'دورة كاملة = 360°: عدنا إلى نقطة البداية.', 'A full turn is 360°: we are back where we started.']]) };

  SIMS['tri-half'] = { title: () => t('المثلث القائم نصف مستطيل', 'A right triangle is half a rectangle'), params: [['a', 6, 1, 12], ['b', 4, 1, 12]], steps(p) { const a = p.a, b = p.b, s = Math.min(4.6 / a, 3.4 / b), w = a * s / 2, h = b * s / 2; let T; return [
    { say: () => t(`ورقة مستطيلة طولها ${a} وعرضها ${b}، ومساحتها ${a * b}.`, `A rectangular sheet, ${a} by ${b}. Its area is ${a * b}.`), run(S) { S.frame(8.6, 0, 1.15); S.group.add(plateOf([[-w, -h], [w, -h], [-w, h]], 0xc98d45)); T = plateOf([[w, -h], [w, h], [-w, h]], 0xc98d45); S.group.add(T); tag(S, a, 0, .2, h + .45, .38); tag(S, b, -w - .5, .2, 0, .38); } },
    { say: () => t('نقصّها على القطر، فنحصل على مثلثين قائمين.', 'Cut along the diagonal: we get two right triangles.'), run(S) { S.move(T, .5, 0, -.5, .9, 0, .3); } },
    { say: () => t(`المثلثان متطابقان، فمساحة كل منهما نصف المستطيل: ½ × ${a} × ${b} = ${fmtN(a * b / 2)}.`, `They match exactly, so each is half the rectangle: ½ × ${a} × ${b} = ${fmtN(a * b / 2)}.`), run(S) { S.move(T, 0, .12, 0, 1.2, 0, .8); S.to(T, 'rotation', new THREE.Euler(0, Math.PI, 0), 1.2, 0); res(S, `½ × ${a} × ${b} = ${fmtN(a * b / 2)}`, 0, .6, -h - .8, 1.2); } }]; } };

  SIMS['para-cut'] = { title: () => t('متوازي الأضلاع يصير مستطيلًا', 'A parallelogram becomes a rectangle'), params: [['a', 7, 3, 12], ['b', 4, 1, 8]], steps(p) { const a = p.a, b = p.b, s = Math.min(4.4 / a, 3 / b), w = a * s, h = b * s, k = Math.min(w * .35, 1.2), x = -(w + k) / 2, z = h / 2; let T; return [
    { say: () => t(`متوازي أضلاع قاعدته ${a} وارتفاعه ${b}.`, `A parallelogram with base ${a} and height ${b}.`), run(S) { S.frame(8.8, 0, 1.15); T = plateOf([[x, -z], [x + k, -z], [x + k, z]], 0xc8362a); S.group.add(T); S.group.add(plateOf([[x + k, -z], [x + w, -z], [x + w + k, z], [x + k, z]], 0xc98d45)); tag(S, a, x + w / 2, .2, z + .45, .38); tag(S, b, x + k + .3, .4, 0, .36); } },
    { say: () => t('نقصّ المثلث الأحمر من طرف، ونلصقه عند الطرف الآخر.', 'Cut the red triangle from one end and stick it on at the other.'), run(S) { S.move(T, w, 0, 0, 1.2, .2, .9); } },
    { say: () => t(`صار مستطيلًا بالقاعدة نفسها والارتفاع نفسه: المساحة = ${a} × ${b} = ${a * b}.`, `Now it is a rectangle with the same base and height: area = ${a} × ${b} = ${a * b}.`), run(S) { res(S, `${a} × ${b} = ${a * b}`, 0, .6, -z - .8, .2); } }]; } };

  const bar3 = (S, a, b, c, r = .05, d) => { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), o = new THREE.Mesh(new THREE.CylinderGeometry(r, r, A.distanceTo(B), 14), stone(c)); o.castShadow = true; o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize()); return add(S, o, ...A.add(B).multiplyScalar(.5).toArray(), d); };
  const onC = (R, a, y = .16) => [R * Math.cos(deg(a)), y, -R * Math.sin(deg(a))], disk = (S, R, c = 0xefe3c8) => { const o = new THREE.Mesh(new THREE.CylinderGeometry(R, R, .08, 96), stone(c)); o.castShadow = o.receiveShadow = true; add(S, o, 0, .04, 0); const k = new THREE.Mesh(new THREE.TorusGeometry(R, .04, 12, 120), MAT.gold); k.rotation.x = Math.PI / 2; add(S, k, 0, .1, 0); };
  SIMS['circle-parts'] = { title: () => t('ما الدائرة؟', 'What is a circle?'), params: noP, steps() { const R = 2; return [
    { say: () => t('كل نقطة على الدائرة تبعد المسافة نفسها عن المركز.', 'Every point on the circle is the same distance from the centre.'), run(S) { S.frame(8.2, 0, 1.2); disk(S, R); add(S, bead(0xffffff, .12), 0, .16, 0); [20, 75, 130, 200, 250, 310].forEach((a, i) => { bar3(S, [0, .16, 0], onC(R, a), 0x3a78b8, .03, i * .2); add(S, bead(0xc8362a, .1), ...onC(R, a), i * .2); }); tag(S, t('المركز', 'centre'), 0, .7, .1, .3); } },
    { say: () => t('هذه المسافة هي نصف القطر. والقطر قطعة تمر بالمركز، وطوله ضعف نصف القطر.', 'That distance is the radius. A diameter passes through the centre and is twice as long.'), run(S) { S.clear(); disk(S, R); add(S, bead(0xffffff, .12), 0, .16, 0); bar3(S, onC(R, 0), onC(R, 180), 0xc8362a, .05, 0); bar3(S, [0, .16, 0], onC(R, 70), 0x3a78b8, .05, .4); tag(S, t('القطر', 'diameter'), -1, .45, .35, .32, .2); tag(S, t('نصف القطر', 'radius'), .75, .45, -1, .32, .6); } },
    { say: () => t('والوتر قطعة تصل بين نقطتين على الدائرة. أطول وتر هو القطر.', 'A chord joins two points of the circle. The longest chord is the diameter.'), run(S) { bar3(S, onC(R, 215), onC(R, 325), 0xe0a92c, .05, 0); tag(S, t('وتر', 'chord'), 0, .4, 1.55, .32, .3); } }]; } };

  SIMS['inscribed'] = { title: () => t('الزاوية المحيطية والمركزية', 'Inscribed and central angles'), params: [['a', 80, 30, 150]], steps(p) { const c = p.a, R = 2, A = 270 - c / 2, B = 270 + c / 2, arm = (S, V, col, d) => { bar3(S, V, onC(R, A), col, .045, d); bar3(S, V, onC(R, B), col, .045, d); }; const mid = [105, 60, 135]; return [
    { say: () => t(`الزاوية المركزية رأسها المركز، وتقابل القوس. قياسها هنا ${c}°.`, `A central angle has its vertex at the centre and faces the arc. Here it is ${c}°.`), run(S) { S.frame(8.2, 0, 1.2); disk(S, R); arm(S, [0, .16, 0], 0x3a78b8, 0); tag(S, `${c}°`, 0, .5, .75, .38, .3); } },
    { say: () => t(`من نقطة على الدائرة نرى القوس نفسه بزاوية محيطية تساوي النصف: ${fmtN(c / 2)}°.`, `From a point on the circle the same arc is seen under an inscribed angle, which is half: ${fmtN(c / 2)}°.`), run(S) { const V = onC(R, mid[0]); arm(S, V, 0xc8362a, 0); add(S, bead(0xc8362a, .12), ...V); tag(S, `${fmtN(c / 2)}°`, V[0], .5, V[2] + .75, .36, .3); } },
    { say: () => t('وإذا غيّرنا المكان على الدائرة من الجهة نفسها بقيت الزاوية كما هي.', 'Move to another place on the same side of the circle and the angle stays the same.'), run(S) { [1, 2].forEach(i => { const V = onC(R, mid[i]); arm(S, V, [0, 0xe0a92c, 0x4d9150][i], i * .4); add(S, bead([0, 0xe0a92c, 0x4d9150][i], .12), ...V, i * .4); }); res(S, `${c}° ÷ 2 = ${fmtN(c / 2)}°`, 0, .5, 2.9, .9); } }]; } };

  SIMS['sector'] = { title: () => t('القطاع الدائري', 'A circular sector'), params: [['a', 60, 10, 350], ['b', 6, 1, 20]], steps(p) { const a = p.a, r = p.b, R = 2; return [
    { say: () => t(`نقطع من الفطيرة قطعة زاويتها ${a}°. هذا قطاع دائري نصف قطره ${r}.`, `Cut a slice with an angle of ${a}° from the pie. It is a sector with radius ${r}.`), run(S) { S.frame(8.4, 0, 1.2); disk(S, R); const s = sector(R, a, 0xc8362a); s.position.y = .12; showLate(S, s, .2); tag(S, `${a}°`, .75 * Math.cos(deg(a / 2)), .4, -.75 * Math.sin(deg(a / 2)), .34, .4); tag(S, `r = ${r}`, 1, .3, .4, .32, .5); } },
    { say: () => t(`القطعة ${a} من 360 من الدائرة، فطول قوسها ${a}/360 × 2π × ${r} ≈ ${fx(a / 360 * 2 * Math.PI * r)}.`, `The slice is ${a} out of 360 of the circle, so its arc is ${a}/360 × 2π × ${r} ≈ ${fx(a / 360 * 2 * Math.PI * r)}.`), run(S) { const k = new THREE.Mesh(new THREE.TorusGeometry(R + .06, .07, 12, 80, deg(a)), MAT.gold); k.rotation.x = -Math.PI / 2; k.position.y = .16; showLate(S, k, 0); tag(S, '≈ ' + fx(a / 360 * 2 * Math.PI * r), 2.5 * Math.cos(deg(a / 2)) * .9, .5, -2.65 * Math.sin(deg(a / 2)), .34, .3); } },
    { say: () => t(`ومحيط القطاع = القوس + نصفا القطر ≈ ${fx(a / 360 * 2 * Math.PI * r)} + ${2 * r} = ${fx(a / 360 * 2 * Math.PI * r + 2 * r)}. ومساحته = ${a}/360 × π × ${r}² ≈ ${fx(a / 360 * Math.PI * r * r)}.`, `Its perimeter is the arc plus two radii ≈ ${fx(a / 360 * 2 * Math.PI * r)} + ${2 * r} = ${fx(a / 360 * 2 * Math.PI * r + 2 * r)}. Its area is ${a}/360 × π × ${r}² ≈ ${fx(a / 360 * Math.PI * r * r)}.`), run(S) { res(S, `A ≈ ${fx(a / 360 * Math.PI * r * r)}`, 0, .5, 2.8, .1); } }]; } };

  // k bags + a = b on a pair of scales
  SIMS['balance'] = { title: () => t('المعادلة ميزان متزن', 'An equation is a balanced scale'), params: noP, extra: { k: 1, a: 3, b: 12 }, steps(p) { const { k, a, b } = p, r = (b - a) / k, X = 1.75, s = .3, kx = (k > 1 ? k : '') + 'x', L = [], Rr = [], G = []; const pos = (i, x) => [x + (i % 3 - 1) * s * 1.08, 1.5 + Math.floor(i / 9) * s, (Math.floor(i / 3) % 3 - 1) * s * 1.08];
    const wt = () => slab(s * .94, s * .94, s * .94, 0x3a78b8), st = [];
    st.push({ say: () => t(`الميزان متزن: في كفة ${k > 1 ? AN(k, '', 'كيسان متساويان', 'أكياس متساوية', 'كيسًا') : 'كيس لا نعرف كتلته (x)'} و${AN(a, 'مكعب واحد', 'مكعبان', 'مكعبات', 'مكعبًا')}، وفي الأخرى ${AN(b, 'مكعب واحد', 'مكعبان', 'مكعبات', 'مكعبًا')}. نكتب: ${kx} + ${a} = ${b}.`, `The scale is balanced: one pan has ${k > 1 ? k + ' equal bags' : 'a bag of unknown mass (x)'} and ${eN(a, 'cube')}, the other ${eN(b, 'cube')}. We write ${kx} + ${a} = ${b}.`), run(S) { S.frame(9.4, 1.4, .42); bar3(S, [0, 0, 0], [0, 2.9, 0], 0xb98a3c, .08); add(S, slab(1.6, .12, 1, 0xb98a3c), 0, .06, 0); bar3(S, [-X, 2.8, 0], [X, 2.8, 0], 0xb98a3c, .06); [-X, X].forEach(x => { add(S, plate(1), x, 1.3, 0); [-.7, .7].forEach(q => bar3(S, [x + q, 1.34, 0], [x, 2.8, 0], 0xb98a3c, .015)); }); for (let i = 0; i < k; i++) { const g = bead(0xc8362a, .36); g.scale.y = .95; G.push(add(S, g, -X - .45 + (k > 1 ? i * .0 : 0), 1.72, k > 1 ? (i - (k - 1) / 2) * .75 : 0)); tag(S, 'x', G[i].position.x, 1.75, G[i].position.z + .4, .3); } for (let i = 0; i < a; i++) L.push(add(S, wt(), -X + .35 + (i % 2) * s * 1.1, 1.5 + Math.floor(i / 4) * s, (Math.floor(i / 2) % 2 - .5) * s * 1.1, .2)); for (let i = 0; i < b; i++) Rr.push(add(S, wt(), ...pos(i, X), .2)); tag(S, `${kx} + ${a}`, -X, .55, 1.3, .38); tag(S, b, X, .55, 1.3, .38); } });
    st.push({ say: () => t(`نرفع ${a} من الكفتين معًا فيبقى الميزان متزنًا: ${kx} = ${b - a}.`, `Take ${a} from both pans and it stays balanced: ${kx} = ${b - a}.`), run(S) { L.concat(Rr.slice(b - a)).forEach((o, i) => { S.move(o, o.position.x, 4.4, 0, .9, i * .05, 0); S.fade(o, 0, .3, .8 + i * .05); }); res(S, `${kx} = ${b - a}`, 0, 3.7, 0, 1); } });
    if (k > 1) st.push({ say: () => t(`نقسم على ${k}: في مقابل كل كيس ${r}. إذن x = ${r}.`, `Divide by ${k}: each bag matches ${r}. So x = ${r}.`), run(S) { S.group.children.filter(o => o.userData.label && o.position.y > 3.5).forEach(l => S.fade(l, 0, .2)); res(S, `x = ${b - a} ÷ ${k} = ${r}`, 0, 3.7, 0, .3); } });
    st.push({ say: () => t(`نتحقق: ${k > 1 ? k + ' × ' : ''}${r} + ${a} = ${b}. صحيح!`, `Check: ${k > 1 ? k + ' × ' : ''}${r} + ${a} = ${b}. Correct!`), run(S) { tag(S, `${k > 1 ? k + ' × ' : ''}${r} + ${a} = ${b} ✓`, 0, .5, 2.2, .4, .1); } }); return st; } };

  SIMS['ratio'] = { op: ':', title: () => t('النسبة: مقارنة بالقسمة', 'Ratio: comparing by division'), params: [['a', 6, 1, 12], ['b', 8, 1, 12]], steps(p) { const a = p.a, b = p.b, g = gc(a, b), x = a / g, y = b / g; let A = [], B = []; return [
    { say: () => t(`لدينا ${AN(a, 'تفاحة واحدة', 'تفاحتان', 'تفاحات', 'تفاحة')} و${AN(b, 'برتقالة واحدة', 'برتقالتان', 'برتقالات', 'برتقالة')}. النسبة بينهما ${a} : ${b}.`, `We have ${eN(a, 'apple')} and ${eN(b, 'orange')}. The ratio is ${a} : ${b}.`), run(S) { S.frame(9, 0, 1); spots(a, 0, -1.2, 6, .8).forEach(([q, z], i) => { const o = apple(); o.scale.setScalar(2); A.push(add(S, o, q, .25, z, i * .05)); }); spots(b, 0, 1.3, 6, .8).forEach(([q, z], i) => B.push(add(S, bead(0xe07a1f, .27), q, .27, z, i * .05))); } },
    { say: () => g === 1 ? t('لا يمكن تبسيط النسبة أكثر.', 'The ratio cannot be made simpler.') : t(`نوزّعها على ${AN(g, '', 'مجموعتين متساويتين', 'مجموعات متساوية', 'مجموعة متساوية')}.`, `Put them into ${g} equal groups.`), run(S) { if (g === 1) return; const Z = k => (k - (g - 1) / 2) * Math.min(1.7, 5 / g); for (let k = 0; k < g; k++) { add(S, slab((x + y) * .62 + .5, .05, Math.min(1.2, 4 / g), 0xefe3c8), 0, .025, Z(k)); for (let i = 0; i < x; i++) S.move(A[k * x + i], (i - (x + y - 1) / 2) * .62, .3, Z(k), .8, .1, .6); for (let i = 0; i < y; i++) S.move(B[k * y + i], (x + i - (x + y - 1) / 2) * .62, .32, Z(k), .8, .1, .6); } } },
    { say: () => t(`في كل مجموعة ${x} من التفاح مقابل ${y} من البرتقال. إذن ${a} : ${b} = ${x} : ${y}.`, `Each group has ${eN(x, 'apple')} for ${eN(y, 'orange')}. So ${a} : ${b} = ${x} : ${y}.`), run(S) { res(S, `${a} : ${b} = ${x} : ${y}`, 0, 1.2, -2.9, .1); } }]; } };

  SIMS['unit-circle'] = { title: () => t('دائرة الوحدة', 'The unit circle'), params: [['a', 30, -360, 720]], steps(p) { const a = p.a, R = 2, c = Math.cos(deg(a)), s = Math.sin(deg(a)), P = onC(R, a), sg = v => fmtN(Math.round(v * 1000) / 1000).replace('-', '−'), q = ((a % 360) + 360) % 360, Q = q % 90 === 0 ? 0 : Math.floor(q / 90) + 1, nm = ['', t('الأول', 'first'), t('الثاني', 'second'), t('الثالث', 'third'), t('الرابع', 'fourth')]; return [
    { say: () => t(`دائرة نصف قطرها 1 ومركزها نقطة الأصل. ندور من الاتجاه الموجب لمحور السينات بزاوية ${String(a).replace('-', '−')}°${a < 0 ? ' مع عقارب الساعة' : ' عكس عقارب الساعة'}.`, `A circle of radius 1 at the origin. Turn ${String(a).replace('-', '−')}° from the positive x-axis, ${a < 0 ? 'clockwise' : 'anticlockwise'}.`), run(S) { S.frame(8.6, 0, 1.25); disk(S, R); bar3(S, [-2.6, .12, 0], [2.6, .12, 0], 0x20242a, .02); bar3(S, [0, .12, 2.6], [0, .12, -2.6], 0x20242a, .02); tag(S, 'x', 2.75, .2, 0, .26); tag(S, 'y', 0, .2, -2.75, .26); bar3(S, [0, .18, 0], P, 0xc8362a, .05, .2); add(S, bead(0xc8362a, .13), ...P, .3); tag(S, String(a).replace('-', '−') + '°', P[0] * 1.27, .4, P[2] * 1.27, .36, .4); } },
    { say: () => t(`الإحداثي السيني للنقطة هو جيب التمام: cos = ${sg(c)}. والإحداثي الصادي هو الجيب: sin = ${sg(s)}.`, `The x-coordinate of the point is the cosine: cos = ${sg(c)}. The y-coordinate is the sine: sin = ${sg(s)}.`), run(S) { if (Math.abs(c) > .01) bar3(S, [0, .2, 0], [P[0], .2, 0], 0x3a78b8, .05, 0); if (Math.abs(s) > .01) bar3(S, [P[0], .2, 0], P, 0x4d9150, .05, .4); } },
    { say: () => Q ? t(`النقطة في الربع ${nm[Q]}: الجيب ${s > 0 ? 'موجب' : 'سالب'}، وجيب التمام ${c > 0 ? 'موجب' : 'سالب'}. ودائمًا sin² + cos² = 1.`, `The point is in the ${nm[Q]} quadrant: sine is ${s > 0 ? 'positive' : 'negative'} and cosine is ${c > 0 ? 'positive' : 'negative'}. And always sin² + cos² = 1.`) : t('النقطة على أحد المحورين. ودائمًا sin² + cos² = 1.', 'The point is on an axis. And always sin² + cos² = 1.'), run(S) { res(S, `(cos, sin) = (${sg(c)}, ${sg(s)})`, 0, .5, 3, .1, .4); } }]; } };

  SIMS['space'] = { title: () => t('نقطة في الفضاء', 'A point in space'), params: [['a', 3, 0, 5], ['b', 4, 0, 5], ['c', 2, 0, 5]], steps(p) { const { a, b, c } = p, s = .62, O = [-1.4, .1, 1.2], at = (x, y, z) => [O[0] + y * s, O[1] + z * s, O[2] - x * s + 0], L = 5.6; return [
    { say: () => t('في الفضاء ثلاثة محاور متعامدة: x وy على الأرض، وz إلى أعلى.', 'Space has three perpendicular axes: x and y on the floor and z upwards.'), run(S) { S.frame(9, 1.1, .5); S.az = -.55; [[L, 0, 0, 0xc8362a, 'x'], [0, L, 0, 0x3a78b8, 'y'], [0, 0, L, 0xe0a92c, 'z']].forEach(([x, y, z, col, n]) => { bar3(S, at(0, 0, 0), at(x, y, z), col, .035); const q = at(x * 1.07, y * 1.07, z * 1.07); tag(S, n, ...q, .34); }); for (let i = 1; i <= 5; i++) [[i, 0, 0], [0, i, 0], [0, 0, i]].forEach(v => add(S, bead(0xffffff, .05), ...at(...v))); } },
    { say: () => t(`نتحرك ${a} على x، ثم ${b} موازيًا لـ y، ثم نرتفع ${c}.`, `Go ${a} along x, then ${b} parallel to y, then up ${c}.`), run(S) { if (a) bar3(S, at(0, 0, 0), at(a, 0, 0), 0xc8362a, .06, 0); if (b) bar3(S, at(a, 0, 0), at(a, b, 0), 0x3a78b8, .06, .4); if (c) bar3(S, at(a, b, 0), at(a, b, c), 0xe0a92c, .06, .8); add(S, bead(0x4d9150, .16), ...at(a, b, c), 1.2); } },
    { say: () => t(`النقطة هي (${a}، ${b}، ${c})، وبعدها عن الأصل √(${a}² + ${b}² + ${c}²) ≈ ${fx(Math.hypot(a, b, c))}.`, `The point is (${a}, ${b}, ${c}), and its distance from the origin is √(${a}² + ${b}² + ${c}²) ≈ ${fx(Math.hypot(a, b, c))}.`), run(S) { if (a || b || c) bar3(S, at(0, 0, 0), at(a, b, c), 0x4d9150, .05, 0); const q = at(a, b, c); res(S, `(${a}, ${b}, ${c})`, q[0], q[1] + .6, q[2], .3, .42); } }]; } };

  // spin a flat shape about an upright axis: a triangle gives a cone (k = 0), a curve gives a vase (k = 1)
  SIMS['revolve'] = { title: () => p1(), params: noP, extra: { k: 0 }, steps(p) { const N = 24, pr = p.k ? Array.from({ length: 25 }, (_, i) => [.75 + .55 * Math.sin(i / 24 * Math.PI * 1.55 + .35), i / 24 * 2.6]) : [[1.4, 0], [0, 2.6]], prof = [[0, 0], ...pr, [0, 2.6]].map(q => new THREE.Vector2(...q)); let W = []; return [
    { say: () => p.k ? t('منطقة مستوية بين منحنى ومحور.', 'A flat region between a curve and an axis.') : t('مثلث قائم الزاوية مثبت على عصا من أحد ضلعي القائمة.', 'A right triangle fixed to a stick along one side of its right angle.'), run(S) { S.frame(7.6, 1.2, .45); const sh = new THREE.Shape(prof), m = new THREE.Mesh(new THREE.ShapeGeometry(sh), new THREE.MeshPhysicalMaterial({ color: 0xc8362a, roughness: .5, side: THREE.DoubleSide })); m.name = 'flat'; add(S, m, 0, .05, 0); bar3(S, [0, 0, 0], [0, 3.2, 0], 0xb98a3c, .04); } },
    { say: () => t('ندير الشكل حول العصا دورة كاملة.', 'Turn it about the stick through a full turn.'), run(S) { for (let i = 0; i < N; i++) { const m = new THREE.Mesh(new THREE.LatheGeometry(prof, 3, i * Math.PI * 2 / N + Math.PI / 2, Math.PI * 2 / N), new THREE.MeshPhysicalMaterial({ color: 0xd08a3c, roughness: .45, clearcoat: .4, side: THREE.DoubleSide })); m.castShadow = true; add(S, m, 0, .05, 0); S.fade(m, 0, 0); S.fade(m, 1, .12, .2 + i * .09); W.push(m); } } },
    { say: () => p.k ? t('تكوّن مجسم دوراني. كل مقطع أفقي فيه دائرة، ولذلك مساحة المقطع π × (نصف القطر)²، وبجمع المقاطع الرقيقة نحصل على الحجم.', 'It makes a solid of revolution. Every horizontal slice is a circle with area π × radius², and adding up the thin slices gives the volume.') : t('تكوّن مخروط دائري قائم: ضلع القائمة الثاني صار نصف قطر القاعدة، والوتر صار الراسم.', 'It makes a right circular cone: the other side of the right angle is the radius of the base and the hypotenuse is the slant height.'), run(S) { if (p.k) { const o = new THREE.Mesh(new THREE.CylinderGeometry(1.33, 1.33, .06, 64), stone(0x3a78b8)); showLate(S, o, .1); o.position.y = 1.02; } else { tag(S, 'h', -.3, 1.5, .3, .36); tag(S, 'r', .75, .2, 1.3, .36); tag(S, 'l', 1.1, 1.6, .5, .36); } } }]; } };
  const p1 = () => t('مجسم من الدوران', 'A solid made by turning');

  SIMS['rice'] = { title: () => t('تجربة الأرز: الهرم والمنشور', 'The rice experiment: pyramid and prism'), params: noP, steps() { const w = 1.6, h = 2, st = []; let R, P; const X = 1.4;
    st.push({ say: () => t('هرم ومنشور لهما القاعدة نفسها والارتفاع نفسه. الهرم ممتلئ بالأرز.', 'A pyramid and a prism with the same base and the same height. The pyramid is full of rice.'), run(S) { S.frame(8.6, 1, .5); const g = new THREE.ConeGeometry(w / Math.SQRT2, h, 4); g.rotateY(Math.PI / 4); P = new THREE.Mesh(g, stone(0xe0a92c)); P.castShadow = true; add(S, P, -X, h / 2, 0); add(S, new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(w, h, w)), new THREE.LineBasicMaterial({ color: 0xffffff })), X, h / 2, 0); const b = slab(w, .04, w, 0x5f8fb0); add(S, b, X, .02, 0); R = slab(w * .97, 1, w * .97, 0xefe3c8); R.scale.y = .001; add(S, R, X, .04, 0); } });
    [1, 2, 3].forEach(k => st.push({ say: () => [t('نصبّ الأرز في المنشور: امتلأ ثلثه.', 'Pour the rice into the prism: one third is full.'), t('نملأ الهرم ونصبّه مرة ثانية: امتلأ الثلثان.', 'Fill the pyramid and pour again: two thirds are full.'), t('وفي المرة الثالثة امتلأ المنشور تمامًا. إذن حجم الهرم ثلث حجم المنشور.', 'The third time the prism is full. So the pyramid holds one third of the prism.')][k - 1], run(S) { S.move(P, X - 1.2, 3.4, 0, .6, 0, 0); S.to(P, 'rotation', new THREE.Euler(0, 0, -2), .5, .4); S.to(R, 'scale', new THREE.Vector3(1, h * k / 3, 1), .8, .9); S.to(R, 'position', new THREE.Vector3(X, .04 + h * k / 6, 0), .8, .9); S.to(P, 'rotation', new THREE.Euler(0, 0, 0), .5, 1.9); S.move(P, -X, h / 2, 0, .6, 2, 0); if (S.instant) { P.position.set(-X, h / 2, 0); P.rotation.set(0, 0, 0); } S.group.children.filter(o => o.userData.label).forEach(l => S.fade(l, 0, .1)); if (k < 3) tag(S, `${k}/3`, X, h + .5, 0, .42, 1.6); else res(S, 'V = ⅓ × B × h', 0, h + 1.1, 0, 1.7, .45); } })); return st; } };

  // an equation inside Arabic text is written from left to right
  const EQ = /(?:(?:sin|cos)[²]? |[(√|½⅓πxVA−])*[\d(√|½⅓πx](?:[\d\s+−×÷=≈<>()\/²³√|½⅓πx°%]|[.,](?=\d)| : |(?:sin|cos)[²]? )*[\d)²³|πx°%]|−\d+°?/g;

  // ---------- the player UI
  function open(key, opt = {}) {
    App.tell('part', 'sim');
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
    const p = { ...(sim.extra || {}) }; Object.keys(opt).forEach(k => { if (k !== 'lang' && isFinite(opt[k])) p[k] = +opt[k]; }); sim.params.forEach(([k, v]) => { p[k] = opt[k] != null && isFinite(opt[k]) ? +opt[k] : v; });
    let steps = [], cur = -1, voice = !window.Voice || window.Voice.enabled !== false;
    const say = txt => { $('.sim-cap p').textContent = rtl ? txt.replace(EQ, m => /[+×÷=≈<>\/:]|\d\s*−|−\d|\|/.test(m) ? '\u2066' + m + '\u2069' : m) : txt; try { if (voice && window.Voice && Voice.say) Voice.say(txt, LANG); else if (voice && window.AndroidTTS) AndroidTTS.speak(txt, LANG); } catch (e) {} };
    const dots = () => { const d = $('.sim-dots'); d.innerHTML = ''; steps.forEach((_, i) => { const s = document.createElement('i'); if (i <= cur) s.className = 'on'; d.appendChild(s); }); $('.sim-prev').disabled = cur <= 0; $('.sim-next').textContent = cur >= steps.length - 1 ? '↻ ' + t('من البداية', 'Again', 'Recommencer', 'Otra vez', 'De novo') : ((rtl ? '‹ ' : '') + t('التالي', 'Next', 'Suivant', 'Siguiente', 'Seguinte') + (rtl ? '' : ' ›')); };
    const go = k => { S.clear(); steps = sim.steps(p); k = Math.max(0, Math.min(steps.length - 1, k)); for (let i = 0; i <= k; i++) { S.instant = i < k; steps[i].run(S); } S.instant = false; cur = k; say(steps[k].say()); dots(); };
    const next = () => { if (cur >= steps.length - 1) return go(0); cur++; S.instant = false; steps[cur].run(S); say(steps[cur].say()); dots(); };
    $('.sim-next').onclick = next; $('.sim-prev').onclick = () => go(cur - 1); $('.sim-replay').onclick = () => go(cur);
    $('.sim-sp').onclick = () => { voice = !voice; $('.sim-sp').textContent = voice ? '🔊' : '🔇'; if (!voice && window.Voice && Voice.stop) Voice.stop(); };
    const close = () => { S.destroy(); ov.remove(); if (window.Voice && Voice.stop) try { Voice.stop(); } catch (e) {} };
    $('.sim-x').onclick = close;
    // numbers the student can change
    const pr = $('.sim-params'); pr.dir = 'ltr'; if (p.o) pr.style.flexDirection = 'row-reverse';
    sim.params.forEach(([k, v, lo, hi], pi) => { const f = document.createElement('input'); f.type = 'number'; f.inputMode = 'numeric'; f.min = lo; f.max = hi; f.value = p[k]; f.dir = 'ltr';
      f.onchange = () => { let x = Math.round(+f.value); if (!isFinite(x)) x = v; x = Math.max(lo, Math.min(hi, x)); f.value = x; p[k] = x; go(0); }; if (pi === 1 && sim.op) { const o = document.createElement('span'); o.className = 'sim-op'; o.textContent = sim.op; pr.appendChild(o); } pr.appendChild(f); });
    requestAnimationFrame(() => { S.size(); go(0); });
    return true;
  }
  window.MWSims = { open, has: k => !!SIMS[k], keys: () => Object.keys(SIMS), names: k => [...new Set([...SIMS[k].params.map(q => q[0]), ...Object.keys(SIMS[k].extra || {})])] };
})();
