/* MathSphere 🎮 «استراحة»: Ludo + Snakes and Ladders (Walid 2026-12-20, web 232).
   Plugs into the games corner of solver.js through MWGames._h (helpers exposed by the games module).
   Both games: 3D board, real 3D die, vs computer or two players on one phone, inside the 20 min/day limit. */
(function () {
  'use strict';
  const G = window.MWGames;
  if (!G || !G._h) return;
  const { Qi, Ji, am, ln, Tt, Ce, Fe, Uo, Dl, Pt, Pr, gO, help, Ia } = G._h;
  const sleep = ms => new Promise(r => setTimeout(r, ms));

  /* ---------- small styles for the roll button ---------- */
  if (!document.getElementById('gm-ls-css')) {
    const st = document.createElement('style'); st.id = 'gm-ls-css';
    st.textContent = '.gm-roll{text-align:center!important;font-size:18px!important;height:54px!important;margin-top:10px!important;background:linear-gradient(135deg,#d9b46a,#a9803a)!important;color:#141008!important;border:0!important;font-weight:900!important}' +
      '.gm-tile{position:relative}.gm-3d{position:relative}.gm-dv{position:absolute;top:12px;inset-inline-start:50%;transform:translateX(-50%) scale(.6);opacity:0;pointer-events:none;z-index:3;background:rgba(10,10,14,.78);color:#ffd98a;border:2px solid #d9b46a;border-radius:18px;padding:6px 18px;font:900 26px system-ui;box-shadow:0 8px 24px rgba(0,0,0,.5);transition:transform .25s,opacity .25s;white-space:nowrap}[dir=rtl] .gm-dv{transform:translateX(50%) scale(.6)}.gm-dv.on{opacity:1;transform:translateX(-50%) scale(1)}[dir=rtl] .gm-dv.on{transform:translateX(50%) scale(1)}.gm-dv small{display:block;font:700 13px system-ui;color:#fff;text-align:center}.gm-roll[disabled]{opacity:.45;filter:grayscale(.6)}.gm-cfg.nolv .gm-seg:nth-child(2){display:none!important}';
    document.head.appendChild(st);
  }

  /* ---------- shared 3D bits ---------- */
  function tex(T, w, h, draw) {
    const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t;
  }
  function grain(g, w, h, a) { // fine paper/print grain so boards don't look flat
    const d = g.getImageData(0, 0, w, h), p = d.data;
    for (let i = 0; i < p.length; i += 4) { const n = (Math.random() - .5) * a; p[i] += n; p[i + 1] += n; p[i + 2] += n; }
    g.putImageData(d, 0, 0);
  }
  function roundBox(T, s, r) { // box with rounded edges and corners (normals point out of the rounding)
    const g = new T.BoxGeometry(s, s, s, 10, 10, 10), p = g.attributes.position, n = g.attributes.normal, v = new T.Vector3(), c = new T.Vector3(), h = s / 2 - r;
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i); c.set(Math.max(-h, Math.min(h, v.x)), Math.max(-h, Math.min(h, v.y)), Math.max(-h, Math.min(h, v.z)));
      const d = v.clone().sub(c).normalize(); p.setXYZ(i, c.x + d.x * r, c.y + d.y * r, c.z + d.z * r); n.setXYZ(i, d.x, d.y, d.z);
    }
    return g;
  }
  function makeDie(T, s) {
    const mats = [1, 6, 2, 5, 3, 4].map(v => { const tx = gO(T, v); return new T.MeshPhysicalMaterial({ map: tx, bumpMap: tx, bumpScale: 3, roughness: .22, clearcoat: 1, clearcoatRoughness: .08, sheen: .3, sheenColor: new T.Color(0xffffff) }); });
    const m = new T.Mesh(roundBox(T, s, s * .16), mats); m.castShadow = true; m.receiveShadow = true; return m;
  }
  /* depth: crisp soft shadows, rim light, and a camera that leans with the phone (gyro) or a finger drag, so the board pops out of the screen */
  // battery: these per-frame helpers alone do not keep the 3D board drawing; it rests when nobody touches or tilts the phone
  function ambFrame(a, f) { f._amb = 1; a.onFrame(f); }
  function popOut(a, t, look, k) {
    const T = a.THREE, cam = a.cam, r = a.r, el = r.domElement, L = new T.Vector3(...look);
    r.toneMappingExposure = 1.12; r.shadowMap.type = T.PCFSoftShadowMap;
    a.scene.traverse(o => { if (o.isDirectionalLight) { o.intensity = 2.7; o.position.set(5, 15, 10); o.shadow.mapSize.set(window.MWLow ? 1024 : 2048, window.MWLow ? 1024 : 2048); o.shadow.bias = -.0004; o.shadow.normalBias = .025; o.shadow.radius = 6; Object.assign(o.shadow.camera, { left: -11, right: 11, top: 11, bottom: -11 }); o.shadow.camera.updateProjectionMatrix(); } });
    const rim = new T.DirectionalLight(0xcfe0ff, 1.1); rim.position.set(-9, 7, -11); a.scene.add(rim);
    const warm = new T.PointLight(0xffd9a0, 18, 30, 2); warm.position.set(0, 7, 6); a.scene.add(warm);
    const clamp = (x, lo, hi) => Math.max(lo, Math.min(hi, x));
    let last = null, base = new T.Vector3(), yaw = 0, pitch = 0, ty = 0, tp = 0, gx = null, gy = null, drag = null, gyro = 0;
    const dn = e => { drag = [e.clientX, e.clientY, ty, tp]; }, mv = e => { if (!drag) return; ty = clamp(drag[2] - (e.clientX - drag[0]) * .005, -.5, .5); tp = clamp(drag[3] + (e.clientY - drag[1]) * .003, -.16, .2); }, up = () => { drag = null; };
    el.addEventListener('pointerdown', dn); el.addEventListener('pointermove', mv); addEventListener('pointerup', up); addEventListener('pointercancel', up);
    const ori = e => { if (e.gamma == null || drag) return; if (gx == null) { gx = e.gamma; gy = e.beta; } gx += (e.gamma - gx) * .004; gy += (e.beta - gy) * .004; gyro = 1; ty = clamp(-(e.gamma - gx) * .014, -.4, .4); tp = clamp((e.beta - gy) * .009, -.15, .18); };
    addEventListener('deviceorientation', ori);
    t.stop(() => { removeEventListener('deviceorientation', ori); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); });
    const v = new T.Vector3(), ax = new T.Vector3(), Y = new T.Vector3(0, 1, 0);
    ambFrame(a, now => {
      if (!last || !cam.position.equals(last)) base.copy(cam.position);
      const idle = drag || gyro ? 0 : Math.sin(now * .00035) * .045;
      yaw += (ty + idle - yaw) * .07; pitch += (tp - pitch) * .07;
      v.copy(base).sub(L).applyAxisAngle(Y, yaw); ax.crossVectors(Y, v).normalize(); v.applyAxisAngle(ax, -pitch);
      cam.position.copy(L).add(v); cam.lookAt(L); last = cam.position.clone();
    });
  }
  function faceQ(T, v) { // quaternion that puts face v on top (+y); materials: +x1 −x6 +y2 −y5 +z3 −z4
    const H = Math.PI / 2, e = { 1: [0, 0, H], 6: [0, 0, -H], 2: [0, 0, 0], 5: [Math.PI, 0, 0], 3: [-H, 0, 0], 4: [H, 0, 0] }[v];
    return new T.Quaternion().setFromEuler(new T.Euler(e[0], e[1], e[2]));
  }
  function dieRoller(a, T, die, y0) {
    let st = null;
    ambFrame(a, now => {
      if (!st) return;
      const k = Math.min(1, (now - st.t0) / st.ms);
      if (k < .75) {
        die.rotation.x += st.sx; die.rotation.y += st.sy; die.rotation.z += st.sz;
        die.position.y = y0 + Math.abs(Math.sin(k / .75 * Math.PI * 2)) * 1.1 * (1 - k);
      } else { die.position.y = y0; die.quaternion.slerp(st.q, .28); }
      if (k >= 1) { die.quaternion.copy(st.q); const r = st.res; st = null; Uo(.7, 420); r(); }
    });
    return v => new Promise(res => {
      const qy = new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), (Math.random() - .5) * .9);
      window.MWAct = performance.now(); st = { t0: performance.now(), ms: 950, sx: .22 + Math.random() * .2, sy: .18 + Math.random() * .2, sz: .14 + Math.random() * .2, q: qy.multiply(faceQ(T, v)), res };
      Uo(.4, 300);
    });
  }
  let GOLD = null;
  function dieBadge(host) { // big result chip over the board, so every roll visibly does something
    const d = Ce('div', 'gm-dv'); host.appendChild(d); let tm = 0;
    return (n, note) => { d.innerHTML = ''; d.append(document.createTextNode('🎲 ' + n)); if (note) d.appendChild(Ce('small', '', note)); d.classList.add('on'); clearTimeout(tm); tm = setTimeout(() => d.classList.remove('on'), 2200); };
  }
  function pawn(T, mat) {
    const pts = [[0, 0], [.36, 0], [.385, .02], [.39, .06], [.37, .1], [.31, .13], [.27, .17], [.235, .26], [.19, .38], [.155, .48], [.14, .53], [.2, .56], [.235, .59], [.225, .63], [.15, .66], [.1, .69], [0, .7]].map(([x, y]) => new T.Vector2(x, y));
    const g = new T.Group();
    g.add(new T.Mesh(new T.LatheGeometry(pts, 64), mat));
    const h = new T.Mesh(new T.SphereGeometry(.19, 48, 32), mat); h.position.y = .86; g.add(h);
    GOLD = GOLD || new T.MeshStandardMaterial({ color: 0xd9b46a, metalness: 1, roughness: .18 });
    const band = new T.Mesh(new T.TorusGeometry(.36, .028, 14, 64), GOLD); band.rotation.x = Math.PI / 2; band.position.y = .075; g.add(band);
    const collar = new T.Mesh(new T.TorusGeometry(.215, .022, 12, 48), GOLD); collar.rotation.x = Math.PI / 2; collar.position.y = .595; g.add(collar);
    return ln(g);
  }
  const gem = (T, c) => new T.MeshPhysicalMaterial({ color: c, roughness: .07, metalness: 0, clearcoat: 1, clearcoatRoughness: .04, sheen: .4, sheenColor: new T.Color(c).offsetHSL(0, 0, .25), specularIntensity: 1 });
  function glowRing(T, M) {
    const r = new T.Mesh(new T.TorusGeometry(.42, .055, 12, 48), M.glow); r.rotation.x = Math.PI / 2; r.visible = false; return r;
  }
  function frame(T, scene, M, w, top) { // gold rails around a square board of width w
    const h = w / 2 + .1;
    [[0, h, w + .4, .2], [0, -h, w + .4, .2], [h, 0, .2, w], [-h, 0, .2, w]].forEach(([x, z, sx, sz]) => {
      const b = ln(new T.Mesh(new T.BoxGeometry(sx, .5, sz), M.gold)); b.position.set(x, top / 2 + .05, z); scene.add(b);
    });
  }
  const yellowMat = T => gem(T, 0xe8b417);

  /* =====================================================================
     LUDO: 15×15 board, two players on opposite corners (red vs yellow)
     ===================================================================== */
  const TR = [];
  (function () {
    const seg = (c, r, dc, dr, n) => { for (let i = 0; i < n; i++) TR.push([c + dc * i, r + dr * i]); };
    seg(1, 6, 1, 0, 5); seg(6, 5, 0, -1, 6); seg(7, 0, 0, 0, 1); seg(8, 0, 0, 1, 6); seg(9, 6, 1, 0, 6); seg(14, 7, 0, 0, 1);
    seg(14, 8, -1, 0, 6); seg(8, 9, 0, 1, 6); seg(7, 14, 0, 0, 1); seg(6, 14, 0, -1, 6); seg(5, 8, -1, 0, 6); seg(0, 7, 0, 0, 1); seg(0, 6, 0, 0, 1);
  })();
  const SAFE = new Set([0, 8, 13, 21, 26, 34, 39, 47]);
  const LC = { // all four colours are painted; red and yellow play
    red: { c: '#b8322a', d: '#7d1d17', start: 0, base: [0, 0], home: [[1, 7], [2, 7], [3, 7], [4, 7], [5, 7]], tri: [6.55, 7.5] },
    green: { c: '#1f7f47', d: '#11502b', start: 13, base: [9, 0], home: [[7, 1], [7, 2], [7, 3], [7, 4], [7, 5]] },
    yellow: { c: '#d9a514', d: '#94700a', start: 26, base: [9, 9], home: [[13, 7], [12, 7], [11, 7], [10, 7], [9, 7]], tri: [8.45, 7.5] },
    blue: { c: '#2361ad', d: '#153d70', start: 39, base: [0, 9], home: [[7, 13], [7, 12], [7, 11], [7, 10], [7, 9]] }
  };
  const SPOT = [[2, 2], [4, 2], [2, 4], [4, 4]];

  function ludoTexture(T) {
    return tex(T, 1500, 1500, (g, S) => {
      const u = S / 15;
      g.fillStyle = '#efe7d6'; g.fillRect(0, 0, S, S);
      const cell = (c, r, fill) => { g.fillStyle = fill; g.fillRect(c * u, r * u, u, u); g.strokeStyle = 'rgba(70,58,40,.55)'; g.lineWidth = 2.5; g.strokeRect(c * u, r * u, u, u); };
      const star = (c, r, col) => {
        const cx = (c + .5) * u, cy = (r + .5) * u, R = u * .34, rr = R * .45; g.beginPath();
        for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? rr : R; g.lineTo(cx + Math.cos(a) * q, cy + Math.sin(a) * q); }
        g.closePath(); g.fillStyle = col; g.fill();
      };
      TR.forEach(([c, r]) => cell(c, r, '#fbf8f0'));
      Object.values(LC).forEach(o => {
        o.home.forEach(([c, r]) => cell(c, r, o.c));
        const [sc, sr] = TR[o.start]; cell(sc, sr, o.c); star(sc, sr, 'rgba(255,255,255,.85)');
        const [bx, by] = o.base, grd = g.createLinearGradient(bx * u, by * u, (bx + 6) * u, (by + 6) * u);
        grd.addColorStop(0, o.c); grd.addColorStop(1, o.d);
        g.fillStyle = grd; g.fillRect(bx * u, by * u, 6 * u, 6 * u);
        g.strokeStyle = 'rgba(40,30,20,.6)'; g.lineWidth = 3; g.strokeRect(bx * u, by * u, 6 * u, 6 * u);
        g.fillStyle = '#f7f2e6'; g.beginPath(); g.roundRect((bx + .8) * u, (by + .8) * u, 4.4 * u, 4.4 * u, u * .5); g.fill();
        SPOT.forEach(([x, y]) => {
          g.beginPath(); g.arc((bx + x) * u, (by + y) * u, u * .58, 0, 7); g.fillStyle = o.c; g.fill();
          g.lineWidth = 5; g.strokeStyle = o.d; g.stroke();
          g.beginPath(); g.arc((bx + x - .12) * u, (by + y - .14) * u, u * .2, 0, 7); g.fillStyle = 'rgba(255,255,255,.22)'; g.fill();
        });
      });
      [8, 21, 34, 47].forEach(i => star(TR[i][0], TR[i][1], '#8f8573'));
      const cx = 7.5 * u, tri = (pts, col) => { g.beginPath(); pts.forEach(([x, y]) => g.lineTo(x * u, y * u)); g.lineTo(cx, cx); g.closePath(); g.fillStyle = col; g.fill(); g.strokeStyle = 'rgba(40,30,20,.5)'; g.lineWidth = 2; g.stroke(); };
      tri([[6, 6], [6, 9]], LC.red.c); tri([[6, 6], [9, 6]], LC.green.c); tri([[9, 6], [9, 9]], LC.yellow.c); tri([[6, 9], [9, 9]], LC.blue.c);
      grain(g, S, S, 10);
    });
  }

  function runLudo(e, t) {
    try { window.MWNew && MWNew.seen('g_ludo'); } catch (_) {}
    const sc = Qi(e), cfg = Ji(e, 'ludo', () => { sc.reset(); games = 0; names(); newGame(); });
    const a = am(e, t, { cam: [0, 13.2, 11.6], look: [0, 0, .9], fitW: 15.4, fov: 44 });
    if (!a) return;
    const { THREE: T, scene, M } = a, TOP = .7;
    popOut(a, t, [0, 0, .9]);
    const lt = ludoTexture(T);
    const board = new T.Mesh(new T.BoxGeometry(15, TOP, 15), [M.ebony, M.ebony, new T.MeshPhysicalMaterial({ map: lt, bumpMap: lt, bumpScale: 2.2, roughness: .38, clearcoat: .55, clearcoatRoughness: .25 }), M.ebony, M.ebony, M.ebony]);
    board.position.y = TOP / 2; ln(board); scene.add(board); frame(T, scene, M, 15, TOP);
    Object.values(LC).forEach(o => { // raised lacquered walls around each home yard, and wells for the pieces
      const wm = new T.MeshPhysicalMaterial({ color: o.d, roughness: .25, clearcoat: 1, clearcoatRoughness: .1 }), [bx, by] = o.base;
      [[3, .12, 6, .24], [3, 5.88, 6, .24], [.12, 3, .24, 6], [5.88, 3, .24, 6]].forEach(([x, z, sx, sz]) => { const w = ln(new T.Mesh(new T.BoxGeometry(sx, .22, sz), wm)); w.position.set(bx + x - 7.5, TOP + .11, by + z - 7.5); scene.add(w); });
      SPOT.forEach(([x, z]) => { const ring = ln(new T.Mesh(new T.TorusGeometry(.56, .07, 14, 48), wm)); ring.rotation.x = Math.PI / 2; ring.position.set(bx + x - 7.5, TOP + .02, by + z - 7.5); scene.add(ring); });
    });
    const P0 = { ...LC.red, mat: gem(T, 0xb3160f) }, P1 = { ...LC.yellow, mat: yellowMat(T) }, PL = [P0, P1];
    const toks = PL.map((p, pi) => [0, 1, 2, 3].map(k => {
      const m = pawn(T, p.mat); m.scale.setScalar(1.12); m.userData.pick = { pl: pi, k };
      const hit = new T.Mesh(new T.CylinderGeometry(.55, .55, 1.6, 12), new T.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })); hit.position.y = .7; hit.castShadow = hit.receiveShadow = false; m.add(hit); scene.add(m); a.pickables.push(m);
      const ring = glowRing(T, M); scene.add(ring); return { m, ring };
    }));
    const die = makeDie(T, 1.25); die.position.set(0, TOP + .63, 0); scene.add(die);
    die.userData.pick = { die: 1 }; a.pickables.push(die);
    const rollDie = dieRoller(a, T, die, TOP + .63), showD = dieBadge(a.host);
    ambFrame(a, now => toks.forEach(r => r.forEach(({ ring, m }) => {
      if (!ring.visible) return; const s = 1 + Math.sin(now * .008) * .12; ring.scale.set(s, s, s); ring.position.set(m.position.x, TOP + .03, m.position.z);
    })));

    let P, cur, busy, wait, over, six, tries = 0, games = 0, gid = 0;
    const W = (u, v) => [u - 7.5, TOP, v - 7.5];
    const sq = (pl, p) => p < 0 ? null : p <= 50 ? 't' + (PL[pl].start + p) % 52 : p <= 55 ? 'h' + pl + p : 'f' + pl;
    function spot(pl, k, p) {
      const o = PL[pl];
      if (p < 0) return [o.base[0] + SPOT[k][0], o.base[1] + SPOT[k][1]];
      if (p <= 50) { const [c, r] = TR[(o.start + p) % 52]; return [c + .5, r + .5]; }
      if (p <= 55) { const [c, r] = o.home[p - 51]; return [c + .5, r + .5]; }
      return [o.tri[0], o.tri[1] - .75 + k * .5];
    }
    function target(pl, k) { // spread pieces that share a square
      const p = P[pl][k], [u, v] = spot(pl, k, p);
      if (p < 0 || p === 56) return W(u, v);
      const key = sq(pl, p), same = [];
      P.forEach((arr, i) => arr.forEach((q, j) => { if (sq(i, q) === key) same.push(i * 4 + j); }));
      if (same.length < 2) return W(u, v);
      const n = same.indexOf(pl * 4 + k), ang = n / same.length * Math.PI * 2;
      return W(u + Math.cos(ang) * .24, v + Math.sin(ang) * .24);
    }
    const settle = () => Promise.all(PL.map((_, i) => [0, 1, 2, 3].map(k => {
      const m = toks[i][k].m, to = target(i, k);
      return m.position.distanceTo(new T.Vector3(...to)) > .01 ? a.tween(m, to, 220) : null;
    })).flat());
    const rings = list => toks.forEach((r, i) => r.forEach(({ ring }, k) => { ring.visible = !!(list && list.some(o => o.pl === i && o.k === k)); }));
    const isCpu = () => cfg.mode === 'cpu' && cur === 1;
    const rollBtn = Tt('mw-btn gm-roll', '🎲 ' + Fe('ارمِ النرد', 'Roll the die'), () => roll());
    e.appendChild(rollBtn);
    e.appendChild(Tt('mw-btn gm-again', '↻ ' + Fe('جولة جديدة', 'New round'), () => newGame()));
    function names() { const n = Pr(cfg); sc.names(n[0], n[1], P0.c, P1.c); }
    function turnMsg() {
      sc.turn(cur); const n = Pr(cfg);
      sc.msg(isCpu() ? Fe('الحاسوب يرمي النرد…', 'The computer is rolling…') : cfg.mode === 'cpu' ? Fe('دورك: ارمِ النرد', 'Your turn: roll the die') : Fe('دور ', 'Turn: ') + n[cur]);
      rollBtn.disabled = isCpu(); rollBtn.textContent = '🎲 ' + Fe('ارمِ النرد', 'Roll the die');
    }
    function newGame() {
      gid++; tries = 0; P = [[-1, -1, -1, -1], [-1, -1, -1, -1]]; cur = games++ % 2; busy = false; wait = null; over = false; six = 0;
      rings(null);
      PL.forEach((_, i) => [0, 1, 2, 3].forEach(k => toks[i][k].m.position.set(...target(i, k))));
      turnMsg(); if (isCpu()) setTimeout(() => t.alive() && roll(true), 800);
    }
    const canMove = (pl, k, d) => { const p = P[pl][k]; return p < 0 ? d === 6 : p + d <= 56; };
    const absOf = (pl, p) => p >= 0 && p <= 50 ? (PL[pl].start + p) % 52 : -1;
    function victims(pl, k, d) { // opponent pieces that would be sent home
      const p = P[pl][k], np = p < 0 ? 0 : p + d, sq = absOf(pl, np);
      if (sq < 0 || SAFE.has(sq)) return [];
      const o = 1 - pl, out = [];
      P[o].forEach((q, j) => { if (absOf(o, q) === sq) out.push(j); });
      return out;
    }
    function danger(pl, sqAbs) { // how many opponent pieces sit 1..6 squares behind this square
      if (sqAbs < 0 || SAFE.has(sqAbs)) return 0;
      const o = 1 - pl; let n = 0;
      P[o].forEach(q => { const s = absOf(o, q); if (s < 0) return; const dist = (sqAbs - s + 52) % 52; if (dist >= 1 && dist <= 6) n++; });
      return n;
    }
    function cpuPick(opts, d) {
      if (cfg.lv === 'easy' && Math.random() < .5) return opts[Pt(opts.length)];
      let best = null, bs = -1e9;
      opts.forEach(o => {
        const p = P[1][o.k], np = p < 0 ? 0 : p + d; let s = np * .3;
        if (np === 56) s += 100;
        s += victims(1, o.k, d).length * (80 + 0);
        if (p < 0) s += 60;
        if (p <= 50 && np > 50) s += 40;
        const ns = absOf(1, np);
        if (ns >= 0 && SAFE.has(ns)) s += 22;
        if (cfg.lv === 'hard') { s -= danger(1, ns) * 45; s += danger(1, absOf(1, p)) * 30; }
        else if (cfg.lv === 'mid') s -= danger(1, ns) * 20;
        s += Math.random() * 3;
        if (s > bs) { bs = s; best = o; }
      });
      return best;
    }
    async function roll(auto) {
      if (busy || over || wait || !t.alive()) return;
      if (isCpu() && !auto) return;
      busy = true; rollBtn.disabled = true; const g = gid, ok = () => t.alive() && g === gid;
      const d = 1 + Pt(6); await rollDie(d); if (!ok()) return;
      six = d === 6 ? six + 1 : 0;
      if (six === 3) { six = 0; sc.msg(Fe('ثلاث ستّات متتالية: ينتقل الدور', 'Three sixes in a row: turn passes')); await sleep(1100); return ok() && next(false); }
      const opts = [0, 1, 2, 3].filter(k => canMove(cur, k, d)).map(k => ({ pl: cur, k }));
      const who = isCpu() ? Fe('الحاسوب حصل على ', 'Computer rolled ') : Fe('حصلتَ على ', 'You rolled ');
      if (!opts.length) {
        const allHome = P[cur].every(p => p < 0 || p === 56);
        tries++; const left = allHome ? 3 - tries : 0; // all pieces at home: three tries to get a 6
        const note = allHome ? (left > 0 ? Fe('يلزم 6 لإخراج قطعة من البيت. ' + (left === 1 ? 'بقيت محاولة واحدة' : 'بقيت محاولتان'), 'You need a 6 to leave home. ' + left + ' more ' + (left === 1 ? 'try' : 'tries')) : Fe('لم يظهر 6: ينتقل الدور', 'No 6: turn passes')) : Fe('لا توجد حركة متاحة', 'No move possible');
        showD(d, note); sc.msg(who + d + ': ' + note); await sleep(1300); if (!ok()) return;
        if (left > 0) { busy = false; if (isCpu()) setTimeout(() => ok() && roll(true), 500); else rollBtn.disabled = false; return; }
        return next(false);
      }
      tries = 0; showD(d, d === 6 ? Fe('رمية إضافية بعد الحركة', 'Extra roll after the move') : '');
      const sameP = opts.every(o => P[cur][o.k] === P[cur][opts[0].k]);
      if (opts.length === 1 || sameP) { await sleep(300); return ok() && doMove(opts[0].k, d); }
      if (isCpu()) { await sleep(500); return ok() && doMove(cpuPick(opts, d).k, d); }
      sc.msg(who + d + Fe(': المس قطعة مضيئة لتحريكها', ': tap a glowing piece'));
      wait = { d, opts }; rings(opts); rollBtn.textContent = '👆 ' + Fe('المس قطعة مضيئة على اللوح', 'Tap a glowing piece');
    }
    async function doMove(k, d) {
      wait = null; rings(null); const g = gid, ok = () => t.alive() && g === gid;
      const pl = cur, m = toks[pl][k].m, caps = victims(pl, k, d);
      if (P[pl][k] < 0) { P[pl][k] = 0; await a.tween(m, target(pl, k), 380, { arc: 1 }); Uo(.6, 700); }
      else for (let i = 0; i < d; i++) { P[pl][k]++; const [u, v] = spot(pl, k, P[pl][k]); await a.tween(m, W(u, v), 170, { arc: .55 }); Uo(.35, 520 + i * 40); if (!ok()) return; }
      if (caps.length) {
        const o = 1 - pl;
        for (const j of caps) { P[o][j] = -1; await a.tween(toks[o][j].m, target(o, j), 650, { arc: 2.2 }); }
        Uo(1, 260); sc.msg(Fe('أُعيدت قطعة الخصم إلى بيتها!', 'Rival piece sent home!'));
      }
      await settle(); if (!ok()) return;
      const fin = P[pl][k] === 56;
      if (fin) Uo(.8, 1100);
      if (P[pl].every(p => p === 56)) {
        over = true; busy = false; sc.win(pl); const n = Pr(cfg);
        sc.msg(cfg.mode === 'cpu' ? (pl === 0 ? Fe('🎉 فزتَ!', '🎉 You won!') : Fe('فاز الحاسوب، حاول مرة أخرى', 'The computer won. Try again')) : '🎉 ' + Fe('فاز ', 'Winner: ') + n[pl], 'win');
        Dl(); rollBtn.disabled = true; return;
      }
      if (caps.length) await sleep(650);
      if (ok()) next(d === 6 || caps.length > 0 || fin);
    }
    function next(again) {
      busy = false; if (!t.alive()) return;
      if (!again) { cur = 1 - cur; six = 0; } tries = 0;
      turnMsg();
      if (again && !isCpu()) sc.msg(Fe('لك رمية أخرى!', 'Roll again!'));
      if (isCpu()) { const g = gid; setTimeout(() => t.alive() && g === gid && roll(true), 750); }
    }
    a.onTap(pk => {
      if (!pk) return;
      if (over) return;
      if (pk.die) return roll();
      if (wait && pk.pl === cur && !isCpu() && wait.opts.some(o => o.k === pk.k)) doMove(pk.k, wait.d);
    });
    names(); newGame();
  }

  /* =====================================================================
     SNAKES AND LADDERS: 10×10, squares 1..100
     ===================================================================== */
  const LAD = { 3: 22, 8: 30, 28: 55, 51: 72, 63: 81, 71: 92 };
  const SNK = { 17: 4, 48: 26, 62: 43, 88: 52, 95: 75, 99: 78 };
  const SKIN = [['#12825a', '#064a31'], ['#b01c34', '#5c0a1c'], ['#2256b8', '#0c2a62'], ['#7442ad', '#38195c']]; // jewel tones with a gold lattice
  const XY = n => { const r = Math.floor((n - 1) / 10); let c = (n - 1) % 10; if (r % 2) c = 9 - c; return [c - 4.5, 4.5 - r]; };

  function snakeBoardTexture(T) { // premium dark lacquer + gold, matching the app
    return tex(T, 1400, 1400, (g, S) => {
      const u = S / 10;
      for (let n = 1; n <= 100; n++) {
        const [x, z] = XY(n), c = x + 4.5, r = z + 4.5, odd = (Math.round(c) + Math.round(r)) % 2;
        const grd = g.createLinearGradient(c * u, r * u, (c + 1) * u, (r + 1) * u);
        if (n === 100 || n === 1) { grd.addColorStop(0, '#e9c97f'); grd.addColorStop(1, '#a8803a'); }
        else if (odd) { grd.addColorStop(0, '#1c2029'); grd.addColorStop(1, '#14171e'); }
        else { grd.addColorStop(0, '#272c37'); grd.addColorStop(1, '#1e222b'); }
        g.fillStyle = grd; g.fillRect(c * u, r * u, u, u);
        g.strokeStyle = 'rgba(217,180,106,.55)'; g.lineWidth = 3; g.strokeRect(c * u + 1.5, r * u + 1.5, u - 3, u - 3);
        g.fillStyle = n === 100 || n === 1 ? '#1a1408' : '#e8cf96'; g.font = '800 ' + Math.round(u * (n === 100 ? .4 : .34)) + 'px system-ui, Arial, sans-serif';
        g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(n), (c + .5) * u, (r + .5) * u);
      }
      g.strokeStyle = '#d9b46a'; g.lineWidth = 10; g.strokeRect(5, 5, S - 10, S - 10);
      grain(g, S, S, 6);
    });
  }
  function skinTexture(T, col) {
    const t = tex(T, 256, 128, (g, w, h) => {
      const grd = g.createLinearGradient(0, 0, 0, h); grd.addColorStop(0, col[1]); grd.addColorStop(.5, col[0]); grd.addColorStop(1, col[1]);
      g.fillStyle = grd; g.fillRect(0, 0, w, h);
      g.strokeStyle = 'rgba(233,201,127,.75)'; g.lineWidth = 2.2; // fine gold diamond lattice
      for (let x = -h; x < w + h; x += 32) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x + h, h); g.stroke(); g.beginPath(); g.moveTo(x + h, 0); g.lineTo(x, h); g.stroke(); }
    });
    t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(7, 1); return t;
  }
  function buildSnake(T, scene, from, to, col, y) {
    const [x0, z0] = XY(from), [x1, z1] = XY(to), A = new T.Vector3(x0, y, z0), B = new T.Vector3(x1, y, z1);
    const dir = B.clone().sub(A), L = dir.length(), side = new T.Vector3(-dir.z, 0, dir.x).normalize(), pts = [];
    const waves = Math.max(1.5, Math.round(L / 2.2)), amp = Math.min(.55, .2 + L * .06);
    for (let i = 0; i <= 20; i++) { const k = i / 20, w = Math.sin(k * Math.PI * waves) * amp * Math.sin(Math.PI * Math.min(1, k * 1.15)), lift = .32 * Math.max(0, 1 - k * 5) + .06 * Math.abs(Math.cos(k * Math.PI * waves)) * (1 - k); pts.push(A.clone().addScaledVector(dir, k).addScaledVector(side, w).add(new T.Vector3(0, lift, 0))); }
    const curve = new T.CatmullRomCurve3(pts), TS = 160, RS = 16, R = .2;
    const geo = new T.TubeGeometry(curve, TS, R, RS, false), pos = geo.attributes.position, c = new T.Vector3(), v = new T.Vector3();
    for (let i = 0; i <= TS; i++) {
      const k = i / TS; curve.getPointAt(k, c);
      const f = k < .05 ? .72 + k / .05 * .28 : k > .55 ? Math.max(.12, 1 - (k - .55) / .45 * .88) : 1;
      for (let j = 0; j <= RS; j++) { const idx = i * (RS + 1) + j; v.fromBufferAttribute(pos, idx).sub(c).multiplyScalar(f); v.y *= .8; pos.setXYZ(idx, c.x + v.x, c.y + v.y, c.z + v.z); }
    }
    geo.computeVertexNormals();
    const sk = skinTexture(T, col), mat = new T.MeshPhysicalMaterial({ map: sk, roughness: .16, metalness: .1, clearcoat: 1, clearcoatRoughness: .05 });
    const g = new T.Group(), body = new T.Mesh(geo, mat); g.add(body);
    const head = new T.Mesh(new T.SphereGeometry(1, 28, 18), mat); head.scale.set(.31, .18, .4);
    const tan = curve.getTangentAt(0).negate(); head.position.copy(A).addScaledVector(tan, .14); head.position.y += .02;
    head.lookAt(head.position.clone().add(tan)); g.add(head);
    const eyeM = new T.MeshStandardMaterial({ color: 0xe9c97f, metalness: 1, roughness: .15 }), sideH = new T.Vector3(-tan.z, 0, tan.x).normalize();
    [-1, 1].forEach(s => { const eye = new T.Mesh(new T.SphereGeometry(.045, 14, 10), eyeM); eye.position.copy(head.position).addScaledVector(sideH, s * .12).addScaledVector(tan, .1); eye.position.y += .09; g.add(eye); });
    ln(g); scene.add(g);
    return curve;
  }
  function buildLadder(T, scene, from, to, y) {
    const [x0, z0] = XY(from), [x1, z1] = XY(to), A = new T.Vector3(x0, y, z0), B = new T.Vector3(x1, y, z1);
    const dir = B.clone().sub(A), L = dir.length(), n = dir.clone().normalize(), side = new T.Vector3(-n.z, 0, n.x), g = new T.Group();
    const wood = new T.MeshStandardMaterial({ color: 0xd9b46a, metalness: 1, roughness: .2 }), up = new T.Vector3(0, 1, 0);
    const rod = (p, q, r, mat) => { const d = q.clone().sub(p), m = new T.Mesh(new T.CylinderGeometry(r, r, d.length(), 12), mat); m.position.copy(p).add(q).multiplyScalar(.5); m.quaternion.setFromUnitVectors(up, d.normalize()); g.add(m); };
    const a0 = A.clone().addScaledVector(n, -.25), b0 = B.clone().addScaledVector(n, .25); a0.y += .22; b0.y += .22;
    [a0, b0].forEach(q => [-1, 1].forEach(s => { const top = q.clone().addScaledVector(side, s * .24); rod(top, top.clone().setY(y - .06), .04, wood); }));
    [-1, 1].forEach(s => rod(a0.clone().addScaledVector(side, s * .24), b0.clone().addScaledVector(side, s * .24), .045, wood));
    for (let d = .2; d < L + .3; d += .5) { const p = a0.clone().addScaledVector(n, d); rod(p.clone().addScaledVector(side, -.24), p.clone().addScaledVector(side, .24), .026, wood); }
    ln(g); scene.add(g);
  }

  function runSnake(e, t) {
    try { window.MWNew && MWNew.seen('g_snake'); } catch (_) {}
    const sc = Qi(e), cfg = Ji(e, 'snake', () => { sc.reset(); games = 0; names(); newGame(); });
    const cfgEl = e.querySelector('.gm-cfg'); cfgEl && cfgEl.classList.add('nolv'); // the computer only rolls: no levels
    const a = am(e, t, { cam: [0, 10.6, 9.6], look: [0, 0, 1], fitW: 11, fov: 44 });
    if (!a) return;
    const { THREE: T, scene, M } = a, TOP = .6;
    popOut(a, t, [0, 0, 1]);
    const st = snakeBoardTexture(T);
    const board = new T.Mesh(new T.BoxGeometry(10, TOP, 10), [M.ebony, M.ebony, new T.MeshPhysicalMaterial({ map: st, bumpMap: st, bumpScale: .8, roughness: .3, clearcoat: .9, clearcoatRoughness: .12 }), M.ebony, M.ebony, M.ebony]);
    board.position.y = TOP / 2; ln(board); scene.add(board); frame(T, scene, M, 10, TOP);
    Object.keys(LAD).forEach(k => buildLadder(T, scene, +k, LAD[k], TOP + .07));
    const curves = {}; Object.keys(SNK).forEach((k, i) => { curves[k] = buildSnake(T, scene, +k, SNK[k], SKIN[i % SKIN.length], TOP + .13); });
    const mats = [gem(T, 0xb3160f), gem(T, 0x1b55b8)], cols = ['#b3261e', '#1f5fbf'];
    const pw = mats.map(m => { const p = pawn(T, m); p.scale.setScalar(.95); scene.add(p); return p; });
    const die = makeDie(T, 1.05); die.position.set(.6, .53, 6.1); scene.add(die); die.userData.pick = { die: 1 }; a.pickables.push(die);
    const rollDie = dieRoller(a, T, die, .53), showD = dieBadge(a.host);
    let pos, cur, busy, over, games = 0, gid = 0;
    const H = TOP + .05; // pawns stand on top of snakes and ladders
    function place(i) {
      const p = pos[i]; if (p === 0) return [-3.2 + (i ? .38 : -.38), .02, 5.8];
      const [x, z] = XY(p), sh = pos[0] === pos[1] ? (i ? .2 : -.2) : 0; return [x + sh, H, z + sh * .5];
    }
    const isCpu = () => cfg.mode === 'cpu' && cur === 1;
    const rollBtn = Tt('mw-btn gm-roll', '🎲 ' + Fe('ارمِ النرد', 'Roll the die'), () => roll());
    e.appendChild(rollBtn);
    e.appendChild(Tt('mw-btn gm-again', '↻ ' + Fe('جولة جديدة', 'New round'), () => newGame()));
    function names() { const n = Pr(cfg); sc.names(n[0], n[1], cols[0], cols[1]); }
    function turnMsg() {
      sc.turn(cur); const n = Pr(cfg);
      sc.msg(isCpu() ? Fe('الحاسوب يرمي النرد…', 'The computer is rolling…') : cfg.mode === 'cpu' ? Fe('دورك: ارمِ النرد', 'Your turn: roll the die') : Fe('دور ', 'Turn: ') + n[cur]);
      rollBtn.disabled = isCpu();
    }
    function newGame() {
      gid++; pos = [0, 0]; cur = games++ % 2; busy = false; over = false;
      pw.forEach((p, i) => p.position.set(...place(i)));
      turnMsg(); if (isCpu()) setTimeout(() => t.alive() && roll(true), 800);
    }
    async function roll(auto) {
      if (busy || over || !t.alive()) return;
      if (isCpu() && !auto) return;
      busy = true; rollBtn.disabled = true; const g = gid, ok = () => t.alive() && g === gid;
      const d = 1 + Pt(6); await rollDie(d); if (!ok()) return;
      const i = cur, p = pw[i]; showD(d, pos[i] + d <= 100 ? Fe('إلى المربع ', 'to square ') + (pos[i] + d) : '');
      if (pos[i] + d > 100) { sc.msg(Fe('تحتاج إلى ', 'You need exactly ') + (100 - pos[i]) + Fe(' بالضبط للوصول إلى 100', ' to reach 100')); await sleep(1100); return ok() && next(); }
      for (let s = 0; s < d; s++) { pos[i]++; const [x, z] = XY(pos[i]); await a.tween(p, [x, H, z], 190, { arc: .6 }); Uo(.35, 500 + s * 45); if (!ok()) return; }
      const at = pos[i];
      if (LAD[at]) {
        sc.msg(Fe('رائع! سُلّم يرفعك إلى المربع ', 'Great! A ladder lifts you to ') + LAD[at], 'win');
        Uo(.8, 900); pos[i] = LAD[at]; const [x, z] = XY(pos[i]);
        await a.tween(p, [x, H, z], 1000, { arc: 1.1 }); await sleep(500);
      } else if (SNK[at]) {
        sc.msg(Fe('للأسف! ثعبان يُنزلك إلى المربع ', 'Oh no! A snake takes you down to ') + SNK[at], 'draw');
        Uo(1, 180); const c = curves[at];
        for (let k = 1; k <= 18; k++) { const q = c.getPointAt(k / 18); await a.tween(p, [q.x, q.y + .12, q.z], 55); if (!ok()) return; }
        pos[i] = SNK[at]; await sleep(450);
      }
      await Promise.all(pw.map((m, j) => a.tween(m, place(j), 200))); if (!ok()) return;
      if (pos[i] === 100) {
        over = true; busy = false; sc.win(i); const n = Pr(cfg);
        sc.msg(cfg.mode === 'cpu' ? (i === 0 ? Fe('🎉 فزتَ!', '🎉 You won!') : Fe('فاز الحاسوب، حاول مرة أخرى', 'The computer won. Try again')) : '🎉 ' + Fe('فاز ', 'Winner: ') + n[i], 'win');
        Dl(); return;
      }
      next();
    }
    function next() {
      busy = false; if (!t.alive()) return;
      cur = 1 - cur; turnMsg();
      if (isCpu()) { const g = gid; setTimeout(() => t.alive() && g === gid && roll(true), 750); }
    }
    a.onTap(pk => { if (pk && pk.die) roll(); });
    names(); newGame();
  }

  G._ls = { popOut, ambFrame }; // shared with games-chess.js
  /* ---------- register ---------- */
  help.ludo = {
    ar: ['لكل لاعب أربع قطع في بيته. اضغط «ارمِ النرد» أو المس النرد.', 'تخرج القطعة من البيت إلى خانة البداية عند الحصول على 6 فقط، ومع كل 6 رمية إضافية.', 'المس القطعة المضيئة لتحريكها بعدد نقاط النرد. إذا وقفتَ على قطعة خصمك أعدتها إلى بيتها، إلا في خانات النجمة وخانات البداية فهي آمنة.', 'أوصل قطعك الأربع إلى المثلث في وسط اللوح بالعدد المضبوط لتفوز.'],
    en: ['Each player has four pieces at home. Tap “Roll the die” or the die itself.', 'A piece leaves home only on a 6, and every 6 gives another roll.', 'Tap a glowing piece to move it. Land on a rival piece to send it home, except on star and start squares, which are safe.', 'Bring all four pieces to the triangle in the centre with an exact roll to win.']
  };
  help.snake = {
    ar: ['يرمي كل لاعب النرد في دوره، فتتقدم قطعته بعدد النقاط.', 'إذا وقفتَ عند أسفل سُلّم صعدتَ إلى أعلاه، وإذا وقفتَ على رأس ثعبان نزلتَ إلى ذيله.', 'يفوز أول من يصل إلى المربع 100 بالعدد المضبوط، فإن زاد العدد على 100 بقيت قطعتك مكانها.'],
    en: ['Players take turns to roll; your piece moves forward by the number rolled.', 'Land at the foot of a ladder to climb it; land on a snake’s head to slide down to its tail.', 'The first to reach square 100 with an exact roll wins; if the roll is too big, you stay where you are.']
  };
  Ia('ludo', '🎲', 'ليدو', 'Ludo', 'أوصل قطعك الأربع إلى الوسط', 'Race four pieces home', runLudo);
  Ia('snake', '🐍', 'السلّم والثعبان', 'Snakes and ladders', 'اصعد السلالم واحذر الثعابين', 'Climb ladders, dodge snakes', runSnake);
  G.G.ludo.nw = 'g_ludo'; G.G.snake.nw = 'g_snake';
})();
