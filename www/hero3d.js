// Small real-time 3D "hero" for the splash, the picker and the home screen: polished gold and glass solids lit by a
// real photographed sky (env/park_1k.jpg). Falls back to nothing (the CSS behind it still looks fine) without WebGL.
(function () {
  // a neutral photo-studio light box (softboxes on a dark cyclorama), like a product shot: gold reads as gold
  function env(renderer, done) {
    const THREE = window.THREE; let envTex;
    {
      const sc = new THREE.Scene();
      const dg = new THREE.SphereGeometry(30, 32, 16), col = [], pos = dg.attributes.position, top = new THREE.Color(0x9a958c), bot = new THREE.Color(0x151517), c = new THREE.Color();
      for (let i = 0; i < pos.count; i++) { const t = (pos.getY(i) / 30 + 1) / 2; c.copy(bot).lerp(top, Math.pow(t, 1.4)); col.push(c.r, c.g, c.b); }
      dg.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
      sc.add(new THREE.Mesh(dg, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide })));
      const box = (w, h, x, y, z, c, k) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); sc.add(m); };
      box(6, 3, 0, 7, 2, 0xffffff, 3.2);      // top softbox
      box(3, 6, 7, 1, 3, 0xfff1dc, 2.4);      // warm key, right
      box(2, 5, -7, 0, 2, 0xdfe9ff, 1.4);     // cool fill, left
      box(8, 1, 0, -2, -7, 0xffffff, 1.0);    // rim strip behind
      box(10, 4, 0, -6, 0, 0x2a2622, 1);      // floor bounce
      box(7, 4, 0, 2, 9, 0xfff4e2, 2.2);      // big front softbox behind the camera
      box(3, 3, -5, 5, 6, 0xffffff, 2);
      const pm = new THREE.PMREMGenerator(renderer); envTex = pm.fromScene(sc, .02).texture; pm.dispose();
      sc.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); });
    }
    done(envTex);
  }
  // kind: 'splash' (big gold dodecahedron + glass sphere + chrome ring), 'student' (gold torus knot), 'orbit' (small set)
  window.MWHero = function (host, kind) {
    const THREE = window.THREE; if (!THREE || window.MWLow) return null; // weak phone: the CSS art behind it stays
    let renderer;
    try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' }); } catch (e) { return null; }
    if (!renderer.getContext()) return null;
    renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
    renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05; renderer.outputColorSpace = THREE.SRGBColorSpace;
    const cv = renderer.domElement; cv.className = 'mw-hero3d'; host.appendChild(cv);
    const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(32, 1, .1, 50); cam.position.set(0, 0, 7.5);
    const gold = new THREE.MeshPhysicalMaterial({ color: 0xe9c27a, metalness: 1, roughness: .16, clearcoat: .6, clearcoatRoughness: .1 });
    const chrome = new THREE.MeshPhysicalMaterial({ color: 0xdfe6ee, metalness: 1, roughness: .07 });
    const glass = new THREE.MeshPhysicalMaterial({ color: 0xffffff, metalness: 0, roughness: .03, transmission: 1, thickness: 1.4, ior: 1.52, clearcoat: 1, iridescence: .35, iridescenceIOR: 1.3, attenuationColor: new THREE.Color(0xd9e6ff), attenuationDistance: 2.5 });
    const key = new THREE.DirectionalLight(0xfff1d6, 1.4); key.position.set(3, 4, 5); scene.add(key);
    scene.add(new THREE.AmbientLight(0xffffff, .15));
    const group = new THREE.Group(); scene.add(group);
    const parts = []; let abacus = null, baseRot = [0, 0];
    const add = (geo, mat, x, y, z, s, spin) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.scale.setScalar(s); m.userData.spin = spin; m.userData.y0 = y; group.add(m); parts.push(m); return m; };
    if (kind === 'student') {
      add(new THREE.TorusKnotGeometry(1, .32, 220, 32, 2, 3), gold, 0, 0, 0, 1.15, [.25, .35]); // alone: small extras were cut at the box edge
    } else if (kind === 'abacus') {
      // a real abacus: dark bronze frame, chrome rods, gold and silver beads that slide and knock into each other
      const frameM = new THREE.MeshPhysicalMaterial({ color: 0x6b4a1f, metalness: .85, roughness: .32, clearcoat: .5 });
      const bar = (w, h, d, x, y) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), frameM); m.position.set(x, y, 0); m.userData.spin = [0, 0]; m.userData.fixed = 1; group.add(m); parts.push(m); };
      bar(5.0, .26, .5, 0, 1.72); bar(5.0, .26, .5, 0, -1.72); bar(.28, 3.7, .5, -2.4, 0); bar(.28, 3.7, .5, 2.4, 0);
      const prof = []; for (let i = 0; i <= 16; i++) { const a = -Math.PI / 2 + Math.PI * i / 16; prof.push(new THREE.Vector2(Math.max(.02, Math.cos(a) * .36 * (.55 + .45 * Math.cos(a))), Math.sin(a) * .25)); }
      const beadG = new THREE.LatheGeometry(prof, 40); beadG.rotateZ(Math.PI / 2);
      const rodG = new THREE.CylinderGeometry(.045, .045, 4.6, 16); rodG.rotateZ(Math.PI / 2);
      const N = 6, GAP = .5, L = -2.0, R = 2.0; abacus = [];
      [1.05, 0, -1.05].forEach((y, r) => { const rod = new THREE.Mesh(rodG, chrome); rod.position.y = y; rod.userData.fixed = 1; rod.userData.spin = [0, 0]; group.add(rod); parts.push(rod);
        const beads = []; for (let i = 0; i < N; i++) { const m = new THREE.Mesh(beadG, r === 1 ? chrome : gold); m.position.y = y; m.userData.fixed = 1; m.userData.spin = [0, 0]; group.add(m); parts.push(m); beads.push({ m, x: 0, v: 0 }); }
        abacus.push({ beads, k: r + 1 }); });
      abacus.target = (row, i) => i < row.k ? L + i * GAP : R - (N - 1 - i) * GAP;
      abacus.forEach(row => row.beads.forEach((b, i) => { b.x = abacus.target(row, i); b.m.position.x = b.x; }));
      group.rotation.set(-.18, .42, 0); baseRot = [-.18, .42];
    } else if (kind === 'orbit') {
      add(new THREE.DodecahedronGeometry(1, 0), gold, 0, 0, 0, 1.1, [.3, .4]);
      add(new THREE.SphereGeometry(1, 48, 32), glass, 1.6, .9, .6, .45, [0, 0]);
      add(new THREE.TorusGeometry(1, .08, 24, 120), chrome, 0, 0, 0, 2.0, [.12, .05]);
    } else {
      add(new THREE.DodecahedronGeometry(1, 0), gold, 0, .05, 0, 1.2, [.28, .4]);
      add(new THREE.TorusGeometry(1, .06, 24, 160), chrome, 0, .05, 0, 2.05, [.1, .04]);
      add(new THREE.SphereGeometry(1, 64, 40), glass, 1.55, 1.05, 1, .5, [0, 0]);
      add(new THREE.OctahedronGeometry(1, 0), glass, -1.7, -1.0, .6, .42, [.5, .3]);
      add(new THREE.SphereGeometry(1, 48, 32), gold, -1.3, 1.35, -.8, .18, [0, 0]);
    }
    parts.forEach(m => m.material.envMapIntensity = 1.25);
    env(renderer, t => { scene.environment = t; });
    const reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    let w = 0, h = 0, alive = true, t0 = performance.now(), tx = 0, ty = 0;
    const size = () => { const r = host.getBoundingClientRect(); if (r.width && (r.width !== w || r.height !== h)) { w = r.width; h = r.height; renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); const R = kind === 'splash' ? 2.75 : kind === 'abacus' ? 3.0 : 0, tn = Math.tan(cam.fov * Math.PI / 360); cam.position.z = Math.max(kind === 'student' ? 7 : 7.5, R / (tn * cam.aspect)); } };
    const move = e => { const p = e.touches ? e.touches[0] : e; tx = (p.clientX / innerWidth - .5) * .5; ty = (p.clientY / innerHeight - .5) * .3; };
    addEventListener('pointermove', move, { passive: true });
    const loop = () => {
      if (!alive) return;
      if (!cv.isConnected) { stop(); return; }
      if (!cv.offsetParent || document.hidden) { setTimeout(loop, 500); return; } // hidden screen: check twice a second, draw nothing
      requestAnimationFrame(loop);
      size();
      const t = (performance.now() - t0) / 1000;
      if (abacus) { // every 1.3 s one bead slides over and knocks into its neighbours; a full rod slides back
        const dt = Math.min(.05, t - (abacus.t || t)); abacus.t = t;
        if (!reduce && t - (abacus.last || 0) > 1.3) { abacus.last = t; const row = abacus[abacus.turn = ((abacus.turn || 0) + 1) % 3]; row.k = row.k >= row.beads.length ? 0 : row.k + 1; }
        abacus.forEach(row => row.beads.forEach((b, i) => { const tg = abacus.target(row, i); b.v += (tg - b.x) * 140 * dt; b.v *= Math.pow(.0009, dt); b.x += b.v * dt; b.m.position.x = b.x; }));
        abacus.forEach(row => { for (let i = 1; i < row.beads.length; i++) { const a = row.beads[i - 1], c = row.beads[i]; if (c.x - a.x < .495) { const mid = (a.x + c.x) / 2, va = a.v; a.x = mid - .25; c.x = mid + .25; a.v = c.v * .6; c.v = va * .6; a.m.position.x = a.x; c.m.position.x = c.x; } } });
      } else parts.forEach((m, i) => { const s = m.userData.spin; m.rotation.x = t * s[0]; m.rotation.y = t * s[1]; if (i) m.position.y = m.userData.y0 + Math.sin(t * .9 + i) * .08; });
      group.rotation.y += (baseRot[1] + tx - group.rotation.y) * .04; group.rotation.x += (baseRot[0] + ty - group.rotation.x) * .04;
      renderer.render(scene, cam);
    };
    const stop = () => { alive = false; removeEventListener('pointermove', move); parts.forEach(m => m.geometry.dispose()); [gold, chrome, glass].forEach(m => m.dispose()); group.traverse(o => o.material && o.material.dispose && o.material.dispose()); renderer.dispose(); try { renderer.forceContextLoss(); } catch (e) {} cv.remove(); };
    requestAnimationFrame(loop);
    return { stop, canvas: cv, hold: () => { alive = false; }, draw: () => renderer.render(scene, cam) }; // hold + draw: the splash exit takes a picture of it
  };
})();
