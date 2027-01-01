/* MathSphere 🎮 «استراحة»: Chess with sculpted figurative pieces (Walid 2026-12-21, web 252).
   King with crown and sceptre, queen in a gown, a real elephant for the bishop (الفيل), a rearing horse for the knight,
   a castle tower for the rook and a soldier with shield and spear for the pawn. Models: models/chess.js (loaded on first open).
   Full rules (castling, en passant, promotion, check, mate, stalemate, 50 moves, threefold repetition, dead positions),
   vs computer easy / medium / hard (search runs in a Web Worker so the screen never freezes) or two players on one phone.
   Battery: the stage only draws while something moves or the phone is touched/tilted (see solver.js stage + index.html governor). */
(function () {
  'use strict';
  const G = window.MWGames;
  if (!G || !G._h) return;
  const { Qi, Ji, am, ln, Tt, Ce, Fe, Uo, Dl, Pt, Pr, help, Ia } = G._h;
  const LS = G._ls || {};

  /* =====================================================================
     ENGINE (pure, no DOM). Also runs inside a Worker: ENG(self).
     Board: 64 squares, index = rank * 8 + file, rank 0 = White's first rank.
     Pieces: 'PNBRQK' white, 'pnbrqk' black, '' empty.
     ===================================================================== */
  function ENG(W) {
    const isW = c => c < 'a';
    const VAL = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 0 };
    const T = {
      p: [0, 0, 0, 0, 0, 0, 0, 0, 50, 50, 50, 50, 50, 50, 50, 50, 10, 10, 20, 30, 30, 20, 10, 10, 5, 5, 10, 25, 25, 10, 5, 5, 0, 0, 0, 20, 20, 0, 0, 0, 5, -5, -10, 0, 0, -10, -5, 5, 5, 10, 10, -20, -20, 10, 10, 5, 0, 0, 0, 0, 0, 0, 0, 0],
      n: [-50, -40, -30, -30, -30, -30, -40, -50, -40, -20, 0, 0, 0, 0, -20, -40, -30, 0, 10, 15, 15, 10, 0, -30, -30, 5, 15, 20, 20, 15, 5, -30, -30, 0, 15, 20, 20, 15, 0, -30, -30, 5, 10, 15, 15, 10, 5, -30, -40, -20, 0, 5, 5, 0, -20, -40, -50, -40, -30, -30, -30, -30, -40, -50],
      b: [-20, -10, -10, -10, -10, -10, -10, -20, -10, 0, 0, 0, 0, 0, 0, -10, -10, 0, 5, 10, 10, 5, 0, -10, -10, 5, 5, 10, 10, 5, 5, -10, -10, 0, 10, 10, 10, 10, 0, -10, -10, 10, 10, 10, 10, 10, 10, -10, -10, 5, 0, 0, 0, 0, 5, -10, -20, -10, -10, -10, -10, -10, -10, -20],
      r: [0, 0, 0, 0, 0, 0, 0, 0, 5, 10, 10, 10, 10, 10, 10, 5, -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5, 0, 0, 0, 5, 5, 0, 0, 0],
      q: [-20, -10, -10, -5, -5, -10, -10, -20, -10, 0, 0, 0, 0, 0, 0, -10, -10, 0, 5, 5, 5, 5, 0, -10, -5, 0, 5, 5, 5, 5, 0, -5, 0, 0, 5, 5, 5, 5, 0, -5, -10, 5, 5, 5, 5, 5, 0, -10, -10, 0, 5, 0, 0, 0, 0, -10, -20, -10, -10, -5, -5, -10, -10, -20],
      k: [-30, -40, -40, -50, -50, -40, -40, -30, -30, -40, -40, -50, -50, -40, -40, -30, -30, -40, -40, -50, -50, -40, -40, -30, -30, -40, -40, -50, -50, -40, -40, -30, -20, -30, -30, -40, -40, -30, -30, -20, -10, -20, -20, -20, -20, -20, -20, -10, 20, 20, 0, 0, 0, 0, 20, 20, 20, 30, 10, 0, 0, 10, 30, 20],
      e: [-50, -40, -30, -20, -20, -30, -40, -50, -30, -20, -10, 0, 0, -10, -20, -30, -30, -10, 20, 30, 30, 20, -10, -30, -30, -10, 30, 40, 40, 30, -10, -30, -30, -10, 30, 40, 40, 30, -10, -30, -30, -10, 20, 30, 30, 20, -10, -30, -30, -30, 0, 0, 0, 0, -30, -30, -50, -30, -30, -30, -30, -30, -30, -50]
    };
    const ND = [[1, 2], [2, 1], [2, -1], [1, -2], [-1, -2], [-2, -1], [-2, 1], [-1, 2]];
    const KD = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]];
    const BD = [[1, 1], [1, -1], [-1, 1], [-1, -1]], RD = [[1, 0], [-1, 0], [0, 1], [0, -1]];

    function start() {
      const b = Array(64).fill(''), back = 'RNBQKBNR';
      for (let f = 0; f < 8; f++) { b[f] = back[f]; b[8 + f] = 'P'; b[48 + f] = 'p'; b[56 + f] = back[f].toLowerCase(); }
      return { b, w: true, c: 15, ep: -1, h: 0, k: [4, 60] };
    }
    const clone = s => ({ b: s.b.slice(), w: s.w, c: s.c, ep: s.ep, h: s.h, k: s.k.slice() });

    function attacked(s, sq, byW) { // is square sq attacked by side byW?
      const b = s.b, r = sq >> 3, f = sq & 7;
      const P = byW ? 'P' : 'p', N = byW ? 'N' : 'n', B = byW ? 'B' : 'b', R = byW ? 'R' : 'r', Q = byW ? 'Q' : 'q', K = byW ? 'K' : 'k';
      const pr = byW ? r - 1 : r + 1;
      if (pr >= 0 && pr < 8) { if (f > 0 && b[pr * 8 + f - 1] === P) return true; if (f < 7 && b[pr * 8 + f + 1] === P) return true; }
      for (const [df, dr] of ND) { const ff = f + df, rr = r + dr; if (ff >= 0 && ff < 8 && rr >= 0 && rr < 8 && b[rr * 8 + ff] === N) return true; }
      for (const [df, dr] of KD) { const ff = f + df, rr = r + dr; if (ff >= 0 && ff < 8 && rr >= 0 && rr < 8 && b[rr * 8 + ff] === K) return true; }
      for (const [df, dr] of BD) { let ff = f + df, rr = r + dr; while (ff >= 0 && ff < 8 && rr >= 0 && rr < 8) { const c = b[rr * 8 + ff]; if (c) { if (c === B || c === Q) return true; break; } ff += df; rr += dr; } }
      for (const [df, dr] of RD) { let ff = f + df, rr = r + dr; while (ff >= 0 && ff < 8 && rr >= 0 && rr < 8) { const c = b[rr * 8 + ff]; if (c) { if (c === R || c === Q) return true; break; } ff += df; rr += dr; } }
      return false;
    }
    const inCheck = (s, white) => attacked(s, s.k[white ? 0 : 1], !white);

    function pseudo(s, capsOnly) {
      const b = s.b, w = s.w, out = [];
      const own = c => c && isW(c) === w, foe = c => c && isW(c) !== w;
      const add = (f, t, pc, extra) => {
        const m = { f, t, pc, cap: b[t] || '' };
        if (extra) Object.assign(m, extra);
        if (pc.toLowerCase() === 'p' && ((t >> 3) === 7 || (t >> 3) === 0)) {
          for (const p of 'qrbn') out.push(Object.assign({}, m, { pr: w ? p.toUpperCase() : p }));
        } else out.push(m);
      };
      for (let sq = 0; sq < 64; sq++) {
        const pc = b[sq]; if (!own(pc)) continue;
        const r = sq >> 3, f = sq & 7, k = pc.toLowerCase();
        if (k === 'p') {
          const d = w ? 8 : -8, r0 = w ? 1 : 6, t = sq + d;
          if (!capsOnly && t >= 0 && t < 64 && !b[t]) {
            add(sq, t, pc);
            if (r === r0 && !b[t + d]) add(sq, t + d, pc, { dbl: 1 });
          } else if (capsOnly && t >= 0 && t < 64 && !b[t] && ((t >> 3) === 7 || (t >> 3) === 0)) add(sq, t, pc);
          for (const df of [-1, 1]) {
            const ff = f + df; if (ff < 0 || ff > 7) continue;
            const tt = t + df; if (tt < 0 || tt > 63) continue;
            if (foe(b[tt])) add(sq, tt, pc);
            else if (tt === s.ep) out.push({ f: sq, t: tt, pc, cap: w ? 'p' : 'P', ep: 1 });
          }
        } else if (k === 'n' || k === 'k') {
          for (const [df, dr] of (k === 'n' ? ND : KD)) {
            const ff = f + df, rr = r + dr; if (ff < 0 || ff > 7 || rr < 0 || rr > 7) continue;
            const t = rr * 8 + ff; if (own(b[t])) continue; if (capsOnly && !b[t]) continue;
            add(sq, t, pc);
          }
          if (k === 'k' && !capsOnly) { // castling: rights, empty squares, king not in / through / into check
            const base = w ? 0 : 56, kb = w ? 1 : 4, qb = w ? 2 : 8;
            if (sq === base + 4) {
              if ((s.c & kb) && !b[base + 5] && !b[base + 6] && b[base + 7] === (w ? 'R' : 'r') && !attacked(s, base + 4, !w) && !attacked(s, base + 5, !w) && !attacked(s, base + 6, !w)) out.push({ f: sq, t: base + 6, pc, cap: '', cs: [base + 7, base + 5] });
              if ((s.c & qb) && !b[base + 3] && !b[base + 2] && !b[base + 1] && b[base] === (w ? 'R' : 'r') && !attacked(s, base + 4, !w) && !attacked(s, base + 3, !w) && !attacked(s, base + 2, !w)) out.push({ f: sq, t: base + 2, pc, cap: '', cs: [base, base + 3] });
            }
          }
        } else {
          const dirs = k === 'b' ? BD : k === 'r' ? RD : BD.concat(RD);
          for (const [df, dr] of dirs) {
            let ff = f + df, rr = r + dr;
            while (ff >= 0 && ff < 8 && rr >= 0 && rr < 8) {
              const t = rr * 8 + ff, c = b[t];
              if (own(c)) break;
              if (c || !capsOnly) add(sq, t, pc);
              if (c) break;
              ff += df; rr += dr;
            }
          }
        }
      }
      return out;
    }
    function make(s, m) {
      const b = s.b, u = { c: s.c, ep: s.ep, h: s.h, k: s.k.slice() };
      b[m.t] = m.pr || m.pc; b[m.f] = '';
      if (m.ep) b[m.t + (s.w ? -8 : 8)] = '';
      if (m.cs) { b[m.cs[1]] = b[m.cs[0]]; b[m.cs[0]] = ''; }
      const k = m.pc.toLowerCase();
      if (k === 'k') { s.k[s.w ? 0 : 1] = m.t; s.c &= s.w ? ~3 : ~12; }
      if (m.f === 0 || m.t === 0) s.c &= ~2; if (m.f === 7 || m.t === 7) s.c &= ~1;
      if (m.f === 56 || m.t === 56) s.c &= ~8; if (m.f === 63 || m.t === 63) s.c &= ~4;
      s.ep = m.dbl ? (m.f + m.t) >> 1 : -1;
      s.h = (k === 'p' || m.cap) ? 0 : s.h + 1;
      s.w = !s.w;
      return u;
    }
    function unmake(s, m, u) {
      const b = s.b; s.w = !s.w;
      b[m.f] = m.pc; b[m.t] = m.ep ? '' : m.cap;
      if (m.ep) b[m.t + (s.w ? -8 : 8)] = m.cap;
      if (m.cs) { b[m.cs[0]] = b[m.cs[1]]; b[m.cs[1]] = ''; }
      s.c = u.c; s.ep = u.ep; s.h = u.h; s.k = u.k;
    }
    function legal(s) {
      const w = s.w;
      return pseudo(s).filter(m => { const u = make(s, m), ok = !inCheck(s, w); unmake(s, m, u); return ok; });
    }
    function evaluate(s) { // centipawns, + = good for White
      const b = s.b; let e = 0, qs = 0, minor = 0;
      for (let i = 0; i < 64; i++) { const c = b[i]; if (c === 'q' || c === 'Q') qs++; else if (c && 'nbrNBR'.indexOf(c) >= 0) minor++; }
      const end = qs === 0 || (qs <= 2 && minor <= 2);
      for (let i = 0; i < 64; i++) {
        const c = b[i]; if (!c) continue;
        const w = isW(c), k = c.toLowerCase(), r = i >> 3, f = i & 7, idx = w ? (7 - r) * 8 + f : r * 8 + f;
        const v = VAL[k] + (k === 'k' ? (end ? T.e : T.k)[idx] : T[k][idx]);
        e += w ? v : -v;
      }
      return e;
    }
    const ORD = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 10 };
    const score = m => (m.cap ? 100 * ORD[m.cap.toLowerCase()] - ORD[m.pc.toLowerCase()] : 0) + (m.pr ? 800 : 0);
    let nodes = 0, stopAt = 0, aborted = false;
    function qs(s, a, bt, ply) {
      if ((++nodes & 1023) === 0 && Date.now() > stopAt) aborted = true;
      if (aborted) return 0;
      const sp = s.w ? evaluate(s) : -evaluate(s);
      if (sp >= bt) return bt; if (sp > a) a = sp;
      if (ply > 8) return a;
      const ms = pseudo(s, true).sort((x, y) => score(y) - score(x)), w = s.w;
      for (const m of ms) {
        const u = make(s, m);
        if (inCheck(s, w)) { unmake(s, m, u); continue; }
        const v = -qs(s, -bt, -a, ply + 1); unmake(s, m, u);
        if (aborted) return 0;
        if (v >= bt) return bt; if (v > a) a = v;
      }
      return a;
    }
    function nega(s, d, a, bt, ply) {
      if ((++nodes & 1023) === 0 && Date.now() > stopAt) aborted = true;
      if (aborted) return 0;
      if (s.h >= 100) return 0;
      if (d <= 0) return qs(s, a, bt, 0);
      const ms = pseudo(s).sort((x, y) => score(y) - score(x)), w = s.w; let any = false;
      for (const m of ms) {
        const u = make(s, m);
        if (inCheck(s, w)) { unmake(s, m, u); continue; }
        any = true;
        const v = -nega(s, d - 1, -bt, -a, ply + 1); unmake(s, m, u);
        if (aborted) return 0;
        if (v >= bt) return bt; if (v > a) a = v;
      }
      if (!any) return inCheck(s, w) ? -100000 + ply : 0;
      return a;
    }
    function best(s0, lv) { // lv: easy | mid | hard | hint
      const s = clone(s0), ms = legal(s);
      if (!ms.length) return null;
      if (lv === 'easy' && Math.random() < 0.3) return ms[Math.floor(Math.random() * ms.length)];
      const maxD = lv === 'easy' ? 1 : lv === 'mid' ? 2 : lv === 'hint' ? 3 : 5, budget = lv === 'hard' ? 1600 : 900;
      stopAt = Date.now() + budget; aborted = false; nodes = 0;
      let order = ms.map(m => ({ m, v: 0 })), done = null;
      const win = lv === 'easy' ? 150 : lv === 'mid' ? 25 : 1;
      for (let d = 1; d <= maxD; d++) {
        let al = -1e9; const res = [];
        for (const o of order) {
          const u = make(s, o.m); const v = -nega(s, d - 1, -1e9, -(al - win), 1); unmake(s, o.m, u);
          if (aborted) break;
          res.push({ m: o.m, v }); if (v > al) al = v;
        }
        if (aborted) { if (!done) done = res.length ? res : order; break; }
        done = res; order = res.slice().sort((x, y) => y.v - x.v);
      }
      done.sort((x, y) => y.v - x.v);
      const top = done[0].v, slack = lv === 'easy' ? 150 : lv === 'mid' ? 25 : 0;
      const pool = done.filter(o => o.v > top - slack || o.v === top);
      return pool[Math.floor(Math.random() * pool.length)].m;
    }
    const api = { start, clone, legal, make, unmake, inCheck, attacked, best, evaluate };
    if (W) W.onmessage = e => { const d = e.data; let m = null; try { m = best(d.s, d.lv); } catch (err) { m = null; } W.postMessage({ id: d.id, m }); };
    return api;
  }
  const E = ENG(null);

  /* =====================================================================
     3D SET
     ===================================================================== */
  let GEO = null;
  function loadModels() {
    if (window.MWK_CHESS) return Promise.resolve();
    return new Promise((ok, no) => {
      const s = document.createElement('script'); s.src = 'models/chess.js?v=252';
      s.onload = () => ok(); s.onerror = no; document.head.appendChild(s);
    });
  }
  function decode(T, e) {
    const bin = str => { const s = atob(str), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return u.buffer; };
    const p = new Int16Array(bin(e[0])), idx = new Uint16Array(bin(e[1])), f = new Float32Array(p.length), uv = new Float32Array(p.length / 3 * 2);
    for (let i = 0; i < p.length; i++) f[i] = p[i] / 20000;
    for (let i = 0, j = 0; i < p.length; i += 3, j += 2) { uv[j] = Math.atan2(f[i], f[i + 2]) / (Math.PI * 2) + .5; uv[j + 1] = f[i + 1] * 1.6; }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.BufferAttribute(f, 3)); g.setAttribute('uv', new T.BufferAttribute(uv, 2));
    g.setIndex(new T.BufferAttribute(idx, 1)); g.computeVertexNormals(); g.computeBoundingSphere();
    return g;
  }
  function geos(T) {
    if (GEO) return GEO;
    GEO = {};
    Object.keys(window.MWK_CHESS).forEach(k => { const d = MWK_CHESS[k]; GEO[k] = { b: decode(T, d.b), a: d.a ? decode(T, d.a) : null }; });
    const prof = [[0, 0], [.236, 0], [.244, .008], [.246, .028], [.236, .04], [.214, .048], [.2, .058], [.186, .066], [.17, .07], [0, .07]];
    GEO.ped = new T.LatheGeometry(prof.map(([x, y]) => new T.Vector2(x, y)), 48);
    GEO.ring = new T.TorusGeometry(.243, .008, 8, 48); GEO.ring.rotateX(Math.PI / 2); GEO.ring.translate(0, .03, 0);
    return GEO;
  }
  function canvasTex(T, w, h, draw, rep) {
    const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8;
    if (rep) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rep[0], rep[1]); }
    return t;
  }
  function marble(T, base, vein, alpha) { // soft stone veins, so the figures read as carved marble / polished obsidian
    return canvasTex(T, 512, 512, (g, w, h) => {
      g.fillStyle = base; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 14; i++) {
        g.strokeStyle = vein; g.globalAlpha = alpha * (.35 + Math.random() * .65); g.lineWidth = .6 + Math.random() * 2.2;
        let x = Math.random() * w, y = 0; g.beginPath(); g.moveTo(x, y);
        while (y < h) { x += (Math.random() - .5) * 46; y += 10 + Math.random() * 22; g.lineTo(x, y); }
        g.stroke();
      }
      g.globalAlpha = 1;
    }, [2, 1]);
  }
  function setMats(T) {
    return {
      w: new T.MeshPhysicalMaterial({ map: marble(T, '#f1e9dc', '#9b8c78', .32), roughness: .3, clearcoat: .75, clearcoatRoughness: .18, sheen: .25, sheenColor: new T.Color(0xfff4e0) }),
      b: new T.MeshPhysicalMaterial({ map: marble(T, '#1b191d', '#6d6570', .45), roughness: .26, metalness: .05, clearcoat: 1, clearcoatRoughness: .1 }),
      g: new T.MeshStandardMaterial({ color: 0xd9b46a, metalness: 1, roughness: .2 })
    };
  }
  function boardTexture(T) { // walnut frame with gold inlay and coordinates; maple and walnut squares with real grain
    const n = window.MWLow ? 1024 : 2048;
    return canvasTex(T, n, n, (g, S) => {
      const fr = S * .65 / 9.3, u = (S - 2 * fr) / 8;
      const grainFill = (x, y, w, h, c0, c1, lines, dark) => {
        const gr = g.createLinearGradient(x, y, x + w, y + h); gr.addColorStop(0, c0); gr.addColorStop(1, c1); g.fillStyle = gr; g.fillRect(x, y, w, h);
        g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
        for (let i = 0; i < lines; i++) {
          g.strokeStyle = dark ? `rgba(20,10,4,${.12 + Math.random() * .2})` : `rgba(140,96,48,${.06 + Math.random() * .12})`;
          g.lineWidth = .8 + Math.random() * 2.4; const yy = y + Math.random() * h; g.beginPath(); g.moveTo(x, yy);
          g.bezierCurveTo(x + w / 3, yy + (Math.random() - .5) * h * .12, x + w * 2 / 3, yy + (Math.random() - .5) * h * .12, x + w, yy + (Math.random() - .5) * h * .08); g.stroke();
        }
        g.restore();
      };
      grainFill(0, 0, S, S, '#3a2414', '#24150b', 160, 1);
      for (let r = 0; r < 8; r++) for (let f = 0; f < 8; f++) {
        const light = (r + f) % 2 === 0, x = fr + f * u, y = fr + r * u;
        if (light) grainFill(x, y, u, u, '#ecd7ad', '#dcc193', 16, 0); else grainFill(x, y, u, u, '#6b4125', '#4f2e18', 16, 1);
      }
      g.strokeStyle = '#d9b46a'; g.lineWidth = 7; g.strokeRect(fr - 7, fr - 7, 8 * u + 14, 8 * u + 14);
      g.lineWidth = 3; g.strokeRect(fr - 20, fr - 20, 8 * u + 40, 8 * u + 40);
      g.strokeRect(10, 10, S - 20, S - 20);
      g.fillStyle = '#d9b46a'; g.font = '700 ' + Math.round(fr * .42) + 'px Georgia, serif'; g.lineWidth = Math.max(2, S / 600); g.textAlign = 'center'; g.textBaseline = 'middle';
      for (let i = 0; i < 8; i++) {
        const L = 'abcdefgh'[i], N = String(8 - i), c = fr + (i + .5) * u;
        g.fillText(L, c, S - fr / 2); g.fillText(N, fr / 2, c);
        g.save(); g.translate(c, fr / 2); g.rotate(Math.PI); g.fillText(L, 0, 0); g.restore();
        g.save(); g.translate(S - fr / 2, c); g.rotate(Math.PI); g.fillText(N, 0, 0); g.restore();
      }
    });
  }

  /* ---------- small styles ---------- */
  if (!document.getElementById('gm-ch-css')) {
    const st = document.createElement('style'); st.id = 'gm-ch-css';
    st.textContent = '.gm-chrow{display:flex;gap:8px;margin-top:10px}.gm-chrow .mw-btn{flex:1;margin:0!important;height:48px!important;font-size:15px!important;text-align:center!important;justify-content:center}' +
      '.gm-chrow .mw-btn[disabled]{opacity:.45;filter:grayscale(.6)}' +
      '.gm-load{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;color:#e8cf96;font:700 16px system-ui;pointer-events:none}' +
      '.gm-promo{position:absolute;inset:0;background:rgba(8,8,12,.62);display:flex;align-items:center;justify-content:center;z-index:4;border-radius:20px}' +
      '.gm-promo>div{background:#17161b;border:2px solid #d9b46a;border-radius:18px;padding:14px;max-width:92%;box-shadow:0 10px 30px rgba(0,0,0,.6)}' +
      '.gm-promo b{display:block;color:#ffd98a;text-align:center;font:800 16px system-ui;margin-bottom:10px}' +
      '.gm-promo .gm-pg{display:grid;grid-template-columns:1fr 1fr;gap:8px}.gm-promo button{height:56px;border-radius:14px;border:1px solid #d9b46a;background:linear-gradient(135deg,#2a2620,#1a1814);color:#f3e2b8;font:800 16px system-ui}' +
      '.gm-promo button span{font-size:24px;margin-inline-end:6px}';
    document.head.appendChild(st);
  }

  const NAME = {
    k: () => Fe('الملك', 'King'), q: () => Fe('الملكة (الوزير)', 'Queen'), r: () => Fe('القلعة', 'Rook'),
    b: () => Fe('الفيل', 'Bishop (elephant)'), n: () => Fe('الحصان', 'Knight'), p: () => Fe('الجندي', 'Pawn')
  };
  const sleep = ms => new Promise(r => setTimeout(r, ms));

  /* =====================================================================
     GAME
     ===================================================================== */
  function runChess(e, t) {
    try { window.MWNew && MWNew.seen('g_chess'); } catch (_) {}
    const sc = Qi(e), cfg = Ji(e, 'chess', () => { sc.reset(); names(); newGame(); });
    const a = am(e, t, { cam: [0, 8.0, 7.2], look: [0, 0, .6], fitW: 8.9, fov: 40 });
    if (!a) return;
    const { THREE: T, scene, M } = a, TOP = .34, SC = 1.5;
    const load = Ce('div', 'gm-load', Fe('جارٍ تجهيز القطع…', 'Setting up the pieces…')); a.host.appendChild(load);
    if (LS.popOut) LS.popOut(a, t, [0, 0, .6]);
    const amb = (f) => { f._amb = 1; a.onFrame(f); };

    // board
    const bt = boardTexture(T);
    const wal = new T.MeshPhysicalMaterial({ color: 0x2c1a0e, roughness: .35, clearcoat: .8, clearcoatRoughness: .2 });
    const top = new T.MeshPhysicalMaterial({ map: bt, bumpMap: bt, bumpScale: .6, roughness: .32, clearcoat: .9, clearcoatRoughness: .12 });
    const board = new T.Mesh(new T.BoxGeometry(9.3, TOP, 9.3), [wal, wal, top, wal, wal, wal]);
    board.position.y = TOP / 2; board.receiveShadow = true; board.castShadow = true; board.userData.pick = { board: 1 }; scene.add(board); a.pickables.push(board);
    const lip = ln(new T.Mesh(new T.BoxGeometry(9.5, .12, 9.5), M.gold)); lip.position.y = .06; scene.add(lip);

    // overlays: last move, targets, selection, check
    const ovl = (col, op) => new T.MeshBasicMaterial({ color: col, transparent: true, opacity: op, depthWrite: false, toneMapped: false });
    const lastM = ovl(0xffc35a, .32), dotM = ovl(0x6fe3a0, .85), capM = ovl(0xff7a5a, .9), selM = ovl(0xffd98a, .9), chkM = ovl(0xff2a2a, .75);
    const sq3 = i => new T.Vector3(((i & 7) - 3.5), TOP, (3.5 - (i >> 3)));
    const lastSq = [0, 1].map(() => { const m = new T.Mesh(new T.PlaneGeometry(.98, .98), lastM); m.rotation.x = -Math.PI / 2; m.visible = false; scene.add(m); return m; });
    const dots = [], dotG = new T.CircleGeometry(.15, 32), ringG = new T.RingGeometry(.4, .47, 48);
    function marks(list) {
      dots.forEach(d => d.visible = false);
      list.forEach((m, i) => {
        let d = dots[i]; if (!d) { d = new T.Mesh(dotG, dotM); d.rotation.x = -Math.PI / 2; scene.add(d); dots.push(d); }
        d.geometry = m.cap ? ringG : dotG; d.material = m.cap ? capM : dotM;
        d.position.copy(sq3(m.t)); d.position.y += .012; d.visible = true;
      });
    }
    const selRing = new T.Mesh(ringG, selM); selRing.rotation.x = -Math.PI / 2; selRing.visible = false; scene.add(selRing);
    const chk = new T.Mesh(new T.CircleGeometry(.46, 40), chkM); chk.rotation.x = -Math.PI / 2; chk.visible = false; scene.add(chk);
    amb(now => { if (chk.visible) chkM.opacity = .5 + Math.sin(now * .006) * .25; });

    let MAT = null, ready = false;
    const hitG = new T.CylinderGeometry(.4, .4, 1.3, 10), hitM = new T.MeshBasicMaterial({ colorWrite: false, depthWrite: false });
    function makePiece(c) {
      const k = c.toLowerCase(), w = c < 'a', g = new T.Group(), Gm = GEO[k], mat = w ? MAT.w : MAT.b;
      g.add(new T.Mesh(GEO.ped, mat), new T.Mesh(GEO.ring, MAT.g));
      const fig = new T.Mesh(Gm.b, mat); fig.position.y = .07; g.add(fig);
      if (Gm.a) { const ac = new T.Mesh(Gm.a, MAT.g); ac.position.y = .07; g.add(ac); }
      ln(g); g.scale.setScalar(SC);
      const hit = new T.Mesh(hitG, hitM); hit.position.y = .55; hit.castShadow = hit.receiveShadow = false; g.add(hit); g.userData.hit = hit;
      g.userData.c = c; return g;
    }
    // state
    let S, mesh = {}, hist = [], keys = {}, sel = -1, legalNow = [], busy = false, over = false, games = 0, gid = 0, lastMv = null, capW = [], capB = [];
    let worker = null, wid = 0, wcb = {};
    try {
      worker = new Worker(URL.createObjectURL(new Blob(['(' + ENG.toString() + ')(self);'], { type: 'text/javascript' })));
      worker.onmessage = ev => { const f = wcb[ev.data.id]; delete wcb[ev.data.id]; f && f(ev.data.m); };
      worker.onerror = () => { worker = null; };
    } catch (_) { worker = null; }
    t.stop(() => { try { worker && worker.terminate(); } catch (_) {} worker = null; });
    function think(s, lv) {
      return new Promise(res => {
        if (worker) { const id = ++wid; wcb[id] = res; worker.postMessage({ id, s: E.clone(s), lv }); setTimeout(() => { if (wcb[id]) { delete wcb[id]; res(E.best(s, lv)); } }, 6000); }
        else setTimeout(() => res(E.best(s, lv)), 30);
      });
    }

    const key = s => s.b.join(',') + (s.w ? 'w' : 'b') + s.c + ':' + s.ep;
    const isCpu = () => cfg.mode === 'cpu' && !S.w;
    function names() { const n = Pr(cfg); sc.names(n[0], n[1], '#f1ead8', '#2a2a30'); }
    const posOf = (i, lift) => { const v = sq3(i); return [v.x, TOP + (lift || 0), v.z]; };
    function trayPos(white, n) { // captured pieces line up in front of and behind the board, where the camera sees them
      const side = white ? -1 : 1, row = Math.floor(n / 8), col = n % 8;
      return [(col - 3.5) * .95 + row * .45, .02, side * (5.35 + row * .5)];
    }
    function turn(m, i) { // figures face the opponent, turned a little towards the centre so the viewer sees their faces and profiles
      const w = m.userData.c < 'a', left = (i & 7) < 4;
      m.rotation.y = w ? Math.PI + (left ? -1 : 1) * .95 : (left ? 1 : -1) * .45;
    }
    function rebuild() { // place every piece from the state (new game, undo)
      Object.values(mesh).forEach(m => scene.remove(m)); scene.children.filter(o => o.userData.dead).forEach(o => scene.remove(o));
      mesh = {}; a.pickables.length = 0; a.pickables.push(board);
      for (let i = 0; i < 64; i++) if (S.b[i]) { const m = makePiece(S.b[i]); turn(m, i); m.position.set(...posOf(i)); m.userData.pick = { sq: i }; scene.add(m); mesh[i] = m; }
      [[capW, true], [capB, false]].forEach(([arr, wSide]) => arr.forEach((c, n) => { const m = makePiece(c); m.scale.setScalar(SC * .62); m.position.set(...trayPos(wSide, n)); m.userData.dead = 1; scene.add(m); }));
      picks();
    }
    function picks() { a.pickables.length = 0; a.pickables.push(board); Object.values(mesh).forEach(m => a.pickables.push(m.userData.hit)); }
    function showLast() {
      lastSq.forEach((m, i) => { if (!lastMv) { m.visible = false; return; } m.visible = true; m.position.copy(sq3(i ? lastMv.t : lastMv.f)); m.position.y += .006; });
      chk.visible = !over && E.inCheck(S, S.w);
      if (chk.visible) { chk.position.copy(sq3(S.k[S.w ? 0 : 1])); chk.position.y += .009; }
    }
    function deselect(moving) { // a piece that is about to move must not get a second, competing tween back to its square
      if (sel >= 0 && mesh[sel] && sel !== moving) a.tween(mesh[sel], posOf(sel), 160);
      sel = -1; selRing.visible = false; marks([]);
    }
    function status() {
      const n = Pr(cfg); sc.turn(S.w ? 0 : 1);
      const ms = E.legal(S), chkd = E.inCheck(S, S.w), who = S.w ? 0 : 1;
      if (!ms.length) {
        over = true;
        if (chkd) {
          const win = 1 - who; sc.win(win);
          sc.msg(cfg.mode === 'cpu' ? (win === 0 ? Fe('🎉 كِش مات! فزتَ', '🎉 Checkmate! You won') : Fe('كِش مات! فاز الحاسوب، حاول مرة أخرى', 'Checkmate! The computer won. Try again')) : '🎉 ' + Fe('كِش مات! فاز ', 'Checkmate! Winner: ') + n[win], 'win');
          Dl();
        } else sc.msg(Fe('تعادل: لا توجد نقلة قانونية والملك غير مهدَّد', 'Draw by stalemate'), 'draw');
        showLast(); return false;
      }
      const draw = S.h >= 100 ? Fe('تعادل: خمسون نقلة بلا أسر ولا تحريك جندي', 'Draw: fifty moves without a capture or pawn move')
        : (keys[key(S)] || 0) >= 3 ? Fe('تعادل: تكرّر الوضع نفسه ثلاث مرات', 'Draw by threefold repetition')
          : deadPos() ? Fe('تعادل: القطع الباقية لا تكفي لإماتة الملك', 'Draw: not enough pieces to checkmate') : '';
      if (draw) { over = true; sc.msg(draw, 'draw'); showLast(); return false; }
      sc.msg((chkd ? Fe('كِش! ', 'Check! ') : '') + (isCpu() ? Fe('الحاسوب يفكّر…', 'The computer is thinking…') : cfg.mode === 'cpu' ? Fe('دورك: المس قطعة من قطعك البيضاء', 'Your turn: tap one of your white pieces') : Fe('دور ', 'Turn: ') + n[who] + (S.w ? Fe(' (الأبيض)', ' (white)') : Fe(' (الأسود)', ' (black)'))), chkd ? 'draw' : '');
      showLast(); return true;
    }
    function deadPos() {
      const rest = []; S.b.forEach((c, i) => { if (c && c.toLowerCase() !== 'k') rest.push([c.toLowerCase(), i]); });
      if (!rest.length) return true;
      if (rest.length === 1 && (rest[0][0] === 'n' || rest[0][0] === 'b')) return true;
      if (rest.every(r => r[0] === 'b')) { const col = r => ((r[1] >> 3) + (r[1] & 7)) % 2; return rest.every(r => col(r) === col(rest[0])); }
      return false;
    }
    function newGame() {
      gid++; S = E.start(); hist = []; keys = {}; keys[key(S)] = 1; sel = -1; busy = false; over = false; lastMv = null; capW = []; capB = []; games++;
      if (!ready) return;
      deselect(); rebuild(); status(); btns();
      if (isCpu()) cpu();
    }
    function askPromo() {
      return new Promise(res => {
        const ov = Ce('div', 'gm-promo'), box = Ce('div'), grid = Ce('div', 'gm-pg');
        box.appendChild(Ce('b', '', Fe('وصل الجندي إلى آخر صف: اختر القطعة الجديدة', 'Your pawn reached the last rank: choose a piece')));
        [['q', '👑'], ['r', '🏰'], ['b', '🐘'], ['n', '🐎']].forEach(([k, ic]) => { const b = Tt('', '', () => { ov.remove(); res(k); }); b.append(Ce('span', '', ic), document.createTextNode(NAME[k]())); grid.appendChild(b); });
        box.appendChild(grid); ov.appendChild(box); a.host.appendChild(ov);
        t.stop(() => ov.remove());
      });
    }
    async function animate(m) {
      const g = gid, ok = () => t.alive() && g === gid, mv = mesh[m.f], k = m.pc.toLowerCase();
      window.MWAct = performance.now();
      const vicSq = m.ep ? m.t + (S.w ? -8 : 8) : m.cap ? m.t : -1, vic = vicSq >= 0 ? mesh[vicSq] : null;
      delete mesh[m.f]; if (vic) delete mesh[vicSq];
      mv.userData.pick = { sq: m.t }; mesh[m.t] = mv;
      const dist = Math.hypot((m.f & 7) - (m.t & 7), (m.f >> 3) - (m.t >> 3));
      const p1 = a.tween(mv, posOf(m.t), k === 'n' ? 520 : 260 + dist * 60, { arc: k === 'n' ? 1.25 : .28 });
      if (m.cs) { const r = mesh[m.cs[0]]; delete mesh[m.cs[0]]; mesh[m.cs[1]] = r; r.userData.pick = { sq: m.cs[1] }; a.tween(r, posOf(m.cs[1]), 420, { arc: .9, delay: 120 }); }
      if (vic) {
        const white = vic.userData.c < 'a', arr = white ? capW : capB; arr.push(vic.userData.c);
        vic.userData.pick = null; vic.userData.dead = 1;
        const at = trayPos(white, arr.length - 1);
        setTimeout(() => { if (!ok()) return; Uo(1, 260); a.tween(vic, at, 620, { arc: 2 }); vic.scale.setScalar(SC * .62); }, k === 'n' ? 380 : 180);
      }
      await p1; if (!ok()) return false;
      Uo(.7, 820);
      if (m.pr) { // swap the pawn for the chosen figure
        scene.remove(mv); const nm = makePiece(m.pr); turn(nm, m.t); nm.position.set(...posOf(m.t, .6)); nm.userData.pick = { sq: m.t }; scene.add(nm); mesh[m.t] = nm;
        await a.tween(nm, posOf(m.t), 320, { bounce: .12 }); Dl();
      }
      picks();
      return ok();
    }
    async function play(m) {
      busy = true; deselect(m.f);
      hist.push({ s: E.clone(S), keys: Object.assign({}, keys), lastMv, capW: capW.slice(), capB: capB.slice() });
      const live = await animate(m); if (!live) return;
      E.make(S, m); lastMv = m; const k2 = key(S); keys[k2] = (keys[k2] || 0) + 1;
      busy = false; btns();
      if (status() && isCpu()) cpu();
      else if (E.inCheck(S, S.w) && !over) Uo(.9, 1400);
    }
    async function cpu() {
      if (!isCpu() || over) return;
      busy = true; btns(); const g = gid;
      const [m] = await Promise.all([think(S, cfg.lv || 'mid'), sleep(450)]);
      if (!t.alive() || g !== gid) return;
      if (!m) { busy = false; status(); return; }
      const real = E.legal(S).find(x => x.f === m.f && x.t === m.t && (x.pr || '') === (m.pr || ''));
      if (!real) { busy = false; return; }
      await play(real);
    }
    a.onTap(async (pk, hit) => {
      if (!ready || busy || over || !pk || isCpu()) return;
      // the square under the finger on the board plane; tall figures in front must not steal taps meant for the square behind them
      let flat = -1;
      if (hit) {
        const o = a.cam.position, d = hit.point.clone().sub(o), k = (TOP - o.y) / d.y;
        if (k > 0) { const x = o.x + d.x * k, z = o.z + d.z * k, f = Math.floor(x + 4), r = Math.floor(4 - z); if (f >= 0 && f < 8 && r >= 0 && r < 8) flat = r * 8 + f; }
      }
      const good = q => q >= 0 && ((sel >= 0 && legalNow.some(m => m.f === sel && m.t === q)) || (S.b[q] && (S.b[q] < 'a') === S.w));
      let sq = pk.board ? flat : pk.sq;
      if (flat >= 0 && flat !== sq && good(flat) && !(sq != null && sel >= 0 && legalNow.some(m => m.f === sel && m.t === sq) && !good(flat))) sq = flat;
      if (sq == null || sq < 0) return deselect();
      if (sel >= 0) {
        const opts = legalNow.filter(m => m.f === sel && m.t === sq);
        if (opts.length) {
          let m = opts[0];
          if (opts.length > 1) { busy = true; const k = await askPromo(); busy = false; m = opts.find(o => o.pr.toLowerCase() === k) || opts[0]; }
          return play(m);
        }
      }
      const c = S.b[sq];
      if (c && (c < 'a') === S.w) {
        if (sel === sq) return deselect();
        deselect(); sel = sq; legalNow = E.legal(S);
        const mine = legalNow.filter(m => m.f === sq);
        a.tween(mesh[sq], posOf(sq, .32), 180); Uo(.3, 640);
        selRing.position.copy(sq3(sq)); selRing.position.y += .014; selRing.visible = true;
        const seen = {}; marks(mine.filter(m => !seen[m.t] && (seen[m.t] = 1)));
        if (!mine.length) sc.msg(Fe('هذه القطعة لا تستطيع الحركة الآن', 'This piece cannot move right now'));
        else sc.msg(NAME[c.toLowerCase()]() + Fe(': المس خانة مضيئة', ': tap a glowing square'));
      } else deselect();
    });

    // buttons: new game, undo, hint
    const row = Ce('div', 'gm-chrow');
    const bNew = Tt('mw-btn gm-again', '↻ ' + Fe('جولة جديدة', 'New game'), () => newGame());
    const bUndo = Tt('mw-btn gm-again', '↶ ' + Fe('تراجع', 'Undo'), () => undo());
    const bHint = Tt('mw-btn gm-again', '💡 ' + Fe('تلميح', 'Hint'), () => hint());
    row.append(bNew, bUndo, bHint); e.appendChild(row);
    function btns() { bUndo.disabled = busy || !hist.length; bHint.disabled = busy || over || isCpu(); }
    function undo() {
      if (busy || !hist.length) return;
      let h = hist.pop(); if (cfg.mode === 'cpu' && !h.s.w && hist.length) h = hist.pop(); // take back your move and the computer's reply
      gid++; S = h.s; keys = h.keys; lastMv = h.lastMv; capW = h.capW; capB = h.capB; over = false; sel = -1;
      deselect(); rebuild(); status(); btns(); Uo(.4, 520);
      if (isCpu()) cpu();
    }
    async function hint() {
      if (busy || over || isCpu()) return;
      busy = true; btns(); sc.msg(Fe('جاري البحث عن نقلة جيدة…', 'Looking for a good move…'));
      const g = gid, m = await think(S, 'hint'); busy = false; btns();
      if (!m || g !== gid || !t.alive()) return;
      deselect(); sel = m.f; legalNow = E.legal(S);
      a.tween(mesh[m.f], posOf(m.f, .32), 180);
      selRing.position.copy(sq3(m.f)); selRing.position.y += .014; selRing.visible = true;
      marks([{ t: m.t, cap: m.cap }]);
      sc.msg('💡 ' + NAME[m.pc.toLowerCase()]() + Fe(' إلى الخانة ', ' to ') + 'abcdefgh'[m.t & 7] + ((m.t >> 3) + 1));
    }

    names(); S = E.start(); btns();
    loadModels().then(() => {
      if (!t.alive()) return;
      geos(T); MAT = MAT || setMats(T); ready = true; load.remove(); games = 0; newGame();
    }).catch(() => { load.textContent = Fe('تعذّر تحميل القطع', 'Could not load the pieces'); });
  }

  /* ---------- register ---------- */
  help.chess = {
    ar: ['المس قطعة من قطعك فترتفع وتظهر الخانات المسموحة، ثم المس الخانة المضيئة.',
      'الملك خانة واحدة في أي اتجاه، والملكة (الوزير) أي مسافة في كل الاتجاهات، والقلعة أفقيًّا ورأسيًّا، والفيل قطريًّا، والحصان على شكل حرف L ويقفز فوق القطع، والجندي يتقدم خانة (أو خانتين في أول حركة) ويأسر قطريًّا.',
      'التبييت، والأخذ في المرور، وترقية الجندي عند الصف الأخير: كلها مسموحة كما في القواعد الرسمية.',
      'كِش: ملكك مهدَّد فاحمِه. كِش مات: لا مفرّ للملك فتنتهي الجولة. والتعادل إذا لم توجد نقلة قانونية والملك آمن، أو تكرّر الوضع ثلاث مرات.',
      '«تراجع» يلغي آخر نقلة، و«تلميح» يقترح نقلة جيدة. حرّك الهاتف أو اسحب بإصبعك لترى القطع من زاوية أخرى.'],
    en: ['Tap one of your pieces: it lifts and shows where it can go. Then tap a glowing square.',
      'King: one square any way. Queen: any distance in any direction. Rook: straight. Bishop (the elephant): diagonal. Knight (the horse): an L shape, jumping over pieces. Pawn: one step forward (two on its first move), captures diagonally.',
      'Castling, en passant and pawn promotion on the last rank all work as in the official rules.',
      'Check: your king is attacked, protect it. Checkmate: no escape, the game ends. Draw: no legal move while safe, or the same position three times.',
      'Undo takes back your last move; Hint suggests a good one. Tilt the phone or drag to see the pieces from another angle.']
  };
  Ia('chess', '♟️', 'الشطرنج', 'Chess', 'ملك وملكة وفيل وحصان منحوتة بواقعية', 'Sculpted king, queen, elephant and horse', runChess);
  G.G.chess.nw = 'g_chess';
})();
