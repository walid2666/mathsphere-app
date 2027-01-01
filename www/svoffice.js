/* The solution as a Word file the student can type in, and as a PowerPoint file (Walid, 2026-12-31).
   Word: real text and Word's own equations, never pictures of the page; the student's photo comes first.
   PowerPoint: photo and problem, the steps on cards in two columns with one text size, the answer. Words are text, formulas are drawn by svmath.js, so that they look the same in every viewer.
   Both read the same list of lines as the PDF (Qa in solver.js) and the same parsed formulas as the screen (MWMx.read). Loaded with the page, works only when a file is asked for. Must parse on Chromium 80. */
(function () {
  'use strict';
  const LG = ['ar', 'en', 'fr', 'es', 'pt'], pick = (l, a) => a[Math.max(0, LG.indexOf(l))] || a[1];
  const AR = /[\u0621-\u064A\u0660-\u0669]/, RLM = '\u200F', LRM = '\u200E', OPS = /^[=≈≃≅≠≡<>≤≥+−±∓×÷·∈∉⊂⊆∪∩→←⇒⇐⟹⟸⇔∥⊥∴∵∼:/]$/, FN = /^(?:sinh?|cosh?|tanh?|sec|csc|cot|log|ln|lim|exp|max|min|mod|gcd|lcm)$/;
  const MIR = { '<': '>', '>': '<', '≤': '≥', '≥': '≤', '(': ')', ')': '(', '[': ']', ']': '[', '{': '}', '}': '{', '∈': '∋', '⊂': '⊃', '⊃': '⊂', '⊆': '⊇', '⊇': '⊆', '⟨': '⟩', '⟩': '⟨' }, mir = t => t.length === 1 && MIR[t] || t;
  const esc = s => String(s).replace(/[&<>"]/g, o => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[o]).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\ufffe\uffff]/g, '');
  const readLines = b => { let L = null; try { L = window.MWMx && MWMx.read && MWMx.read(b); } catch (e) { } return L || String(b.t || '').split('\n').filter(x => x.trim()).map(t => ({ t, name: '', R: AR.test(t), P: [{ raw: t }] })); };
  const cut = t => { const m = /^([^:：\n]{2,24})[:：]\s*([^]*)$/.exec(String(t || '')); return m ? [m[1].trim(), m[2].replace(/^\n+/, '')] : ['', String(t || '')]; }; // «المسألة: …»
  const stepNo = t => { const m = /^([0-9٠-٩]+)\)\s+([^]*)$/.exec(String(t)); return m ? [m[1], m[2]] : ['', String(t)]; };

  // ---------- the list of lines → sections, the same for both files
  function sections(items, lang) {
    const O = [], fin = window.MWFinal ? MWFinal(lang) : ''; let title = '', cur = null, blk = null;
    const open = (k, o) => { cur = Object.assign({ k, title }, o); O.push(cur); blk = null; return cur; };
    items.forEach(b => {
      if (b.k === 'gap') { cur = null; return; }
      if (b.k === 'title') { title = b.t; cur = null; return; }
      if (b.k === 'head') { (cur && cur.k === 'problem' ? cur : open('problem', { heads: [] })).heads.push(b); return; }
      if (b.k === 'warn') { open('warn', { b }); return; }
      if (b.k === 'graph') { open('graph', { g: b.g }); return; }
      if (b.k === 'sec') { if (b.t !== fin) open('steps', { h: b.t, b, tone: b.cs, blocks: [] }); else cur = null; return; }
      if (b.k === 'ans' && b.all) { title = ''; open('ans', { h: b.l, boxes: [b] }); return; }
      if (b.k === 'ans' || b.k === 'qed') { (cur && cur.k === 'ans' ? cur : open('ans', { boxes: [] })).boxes.push(b); return; }
      if (!cur || cur.k !== 'steps') open('steps', { h: window.MWQ ? MWQ.names(lang)[2] : '', blocks: [] });
      if (b.k === 't') { const [no, t] = stepNo(b.t); cur.blocks.push(blk = { no, h: Object.assign({}, b, { t }), m: [] }); }
      else if (b.k === 'why') { if (!blk) cur.blocks.push(blk = { no: '', m: [] }); blk.why = b; blk = null; }
      else { if (!blk) cur.blocks.push(blk = { no: '', m: [] }); blk.m.push(b); }
    });
    return O.filter(s => s.k !== 'steps' || s.blocks.length);
  }

  // ---------- pictures: the photo of the problem, the graph
  async function photo(max) {
    try {
      const src = window.MWShot && MWShot.src; if (!src) return null;
      const im = new Image(); im.src = src; await im.decode(); const k = Math.min(1, max / Math.max(im.naturalWidth, im.naturalHeight)), c = document.createElement('canvas');
      c.width = Math.max(1, Math.round(im.naturalWidth * k)); c.height = Math.max(1, Math.round(im.naturalHeight * k)); const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(im, 0, 0, c.width, c.height);
      return { d: c.toDataURL('image/jpeg', .85), w: c.width, h: c.height, ext: 'jpeg' };
    } catch (e) { return null; }
  }
  function graph(g) {
    try {
      const c = document.createElement('canvas'), W = 1200, H = 744; c.width = W; c.height = H + 70; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, W, H + 70);
      const A = MWFix.draw(x, 0, 0, W, H, g, true, false); x.direction = 'ltr'; x.textAlign = 'left'; x.font = '600 30px Roboto, Arial, sans-serif'; let e = 10;
      (g.fns || []).forEach((f, i) => { x.fillStyle = A[i % 3]; x.fillRect(e, H + 38, 46, 7); x.fillText(f.label, e + 58, H + 50); e += 90 + x.measureText(f.label).width; });
      return { d: c.toDataURL('image/png'), w: W, h: H + 70, ext: 'png' };
    } catch (e) { return null; }
  }
  const TXT = { made: ['الحل خطوة بخطوة', 'Step-by-step solution', 'Solution étape par étape', 'Solución paso a paso', 'Resolução passo a passo'], prob: ['المسألة', 'Problem', 'Énoncé', 'Enunciado', 'Enunciado'], shot: ['صورة المسألة الأصلية', 'Photo of the original problem', 'Photo de l’énoncé original', 'Foto del enunciado original', 'Fotografia do enunciado original'], graph: ['التمثيل البياني', 'Graph', 'Graphique', 'Gráfica', 'Gráfico'], more: ['تابع', 'continued', 'suite', 'continuación', 'continuação'],
    hint: ['للكتابة داخل ملف Word: إذا فُتح للقراءة فقط فاختر «حفظ نسخة»، أو افتحه من مجلد التنزيلات/MathSphere.', 'To type in the Word file: if it opens as read-only, choose “Save a copy”, or open it from Downloads/MathSphere.', 'Pour écrire dans le fichier Word : s’il s’ouvre en lecture seule, choisis « Enregistrer une copie » ou ouvre-le depuis Téléchargements/MathSphere.', 'Para escribir en el archivo de Word: si se abre como solo lectura, elige «Guardar una copia» o ábrelo desde Descargas/MathSphere.', 'Para escrever no ficheiro Word: se abrir só para leitura, escolhe «Guardar uma cópia» ou abre-o em Transferências/MathSphere.'] };

  // ---------- what can be written as plain text on one line. null: it needs a real equation
  const flat = l => l.every(n => n.k === 't' && !/^[∫∑∏]$/.test(n.t) || n.k === 's');
  const plainAt = (l, i) => { const n = l[i]; if (n.k === 's') return true; if (n.k === 't') return !/^[∫∑∏]$/.test(n.t); if (n.k === 'u') return !(n.u && n.l) && flat(n.u || n.l); if (n.k === 'g') return n.x.every((q, j) => plainAt(n.x, j)); return false; };
  // an equation takes its raised marks with it; so does a plain base whose marks are not plain
  function pieces(l) { const o = []; let i = 0; while (i < l.length) { let j = i + 1; while (l[j] && l[j].k === 'u' && !l[j].pre) j++; if (l[i].k === 'u' && l[i].pre && l[j]) { j++; while (l[j] && l[j].k === 'u' && !l[j].pre) j++; } const q = l.slice(i, j), ok = q.every((n, k) => plainAt(q, k)); const p = o[o.length - 1]; if (ok && p && p.ok) p.l = p.l.concat(q); else o.push({ ok, l: q }); i = j; } return o; }
  // plain nodes → [text, raised, lowered]
  function spell(l, up) { const o = [], add = (t, u) => { const p = o[o.length - 1]; if (p && p.u === u) p.t += t; else o.push({ t, u }); }; l.forEach(n => { if (n.k === 's') add(n.g ? '\u00a0' : ' ', up || ''); else if (n.k === 't') add(n.t, up || ''); else if (n.k === 'g') { add(n.o || '(', up || ''); spell(n.x, up).forEach(q => add(q.t, q.u)); add(n.c || ')', up || ''); } else spell(n.u || n.l, n.u ? 'sup' : 'sub').forEach(q => add(q.t, q.u)); }); return o; }

  // =====================================================================  WORD
  const FT = 'Arial', INK = '1B2433', NAVY = '22304F', GOLD = '8A6420';
  const rpr = o => `<w:rPr>${o.st ? `<w:rStyle w:val="${o.st}"/>` : ''}<w:rFonts w:ascii="${o.f || FT}" w:hAnsi="${o.f || FT}" w:cs="${FT}"/>${o.b ? '<w:b/><w:bCs/>' : ''}<w:color w:val="${o.c || INK}"/><w:sz w:val="${o.z || 26}"/><w:szCs w:val="${o.z || 26}"/>${o.u ? `<w:vertAlign w:val="${o.u === 'sup' ? 'superscript' : 'subscript'}"/>` : ''}${o.rtl ? '<w:rtl/>' : ''}</w:rPr>`;
  const run = (t, o) => t ? `<w:r>${rpr(o)}<w:t xml:space="preserve">${esc(t)}</w:t></w:r>` : '';
  // text of a right-to-left line: 0-9 and Latin words keep their own direction in runs of their own; the signs between them belong to the line
  function rtlRuns(t, o) {
    let out = ''; const re = /[A-Za-zÀ-ÿ0-9%]+(?:[.,'’](?=[A-Za-zÀ-ÿ0-9])[A-Za-zÀ-ÿ0-9%]+|[ \u00a0-](?=[A-Za-zÀ-ÿ])[A-Za-zÀ-ÿ0-9%]+)*/g; let i = 0, m;
    const r = s => { if (s) out += run(s.replace(/([٠-٩])([/:,.])(?=[٠-٩])/g, `$1${RLM}$2${RLM}`), Object.assign({}, o, { rtl: 1 })); };
    while ((m = re.exec(t))) { r(t.slice(i, m.index)); out += run(m[0], o); i = m.index + m[0].length; } r(t.slice(i)); return out;
  }
  const words = (t, R, o) => R ? rtlRuns(t, o) : run(t, o);

  // ---------- Word equations. Word lays out every equation from left to right, so one written in Arabic symbols is stored from its left end: read from the right it is what the book prints
  const mr = (t, o, plain) => { const nor = o.r && !plain, sty = nor ? '<m:nor/>' : o.r || plain || !/^[A-Za-z\u0370-\u03ff]$/.test(t) ? '<m:sty m:val="p"/>' : ''; return `<m:r>${sty ? `<m:rPr>${sty}</m:rPr>` : ''}<w:rPr><w:rFonts w:ascii="${nor ? FT : 'Cambria Math'}" w:hAnsi="${nor ? FT : 'Cambria Math'}" w:cs="${nor ? FT : 'Cambria Math'}"/><w:color w:val="${o.c || INK}"/><w:sz w:val="${o.z || 26}"/><w:szCs w:val="${o.z || 26}"/></w:rPr><m:t xml:space="preserve">${esc(t)}</m:t></m:r>`; };
  const ctl = '<m:ctrlPr><w:rPr><w:rFonts w:ascii="Cambria Math" w:hAnsi="Cambria Math"/></w:rPr></m:ctrlPr>';
  function om(l, o) {
    const r = o.r, O = [], E = q => om(q, Object.assign({}, o, { inl: 0 })), hair = () => mr('\u200A', o, 1), op = n => n && n.k === 't' && (OPS.test(n.t) || /^[،,؛;]$/.test(n.t));
    const box = (n, a) => { // one node, without its raised and lowered marks
      if (n.k === 't') return op(n) ? mr(r ? mir(n.t) : n.t, o, 1) : mr(r ? mir(n.t) : n.t, o);
      if (n.k === 'f') { const s = o.inl ? '<m:argPr><m:argSz m:val="1"/></m:argPr>' : ''; return `<m:f><m:fPr><m:type m:val="bar"/>${ctl}</m:fPr><m:num>${s}${E(n.n)}</m:num><m:den>${s}${E(n.d)}</m:den></m:f>`; }
      if (n.k === 'r') { const d = n.c === '√' ? '' : n.c === '∛' ? r ? '٣' : '3' : r ? '٤' : '4'; return `<m:rad><m:radPr>${d ? '' : '<m:degHide m:val="1"/>'}${ctl}</m:radPr><m:deg>${d ? mr(d, o) : ''}</m:deg><m:e>${E(n.x)}</m:e></m:rad>`; }
      if (n.k === 'g') { let a = n.o || '(', b = n.c || ')'; if (r) [a, b] = [mir(b), mir(a)]; return `<m:d><m:dPr><m:begChr m:val="${esc(a)}"/><m:endChr m:val="${esc(b)}"/>${ctl}</m:dPr><m:e>${E(n.x)}</m:e></m:d>`; }
      if (n.k === 'o') return n.bar ? `<m:bar><m:barPr><m:pos m:val="top"/>${ctl}</m:barPr><m:e>${E(n.x)}</m:e></m:bar>` : `<m:acc><m:accPr><m:chr m:val="${n.lr ? '\u20E1' : r ? '\u20D6' : '\u20D7'}"/>${ctl}</m:accPr><m:e>${E(n.x)}</m:e></m:acc>`;
      if (n.k === 'm') { const C = Math.max(...n.x.map(q => q.length)), M = `<m:m><m:mPr><m:mcs><m:mc><m:mcPr><m:count m:val="${C}"/><m:mcJc m:val="center"/></m:mcPr></m:mc></m:mcs>${ctl}</m:mPr>${n.x.map(q => { const w = q.slice(); while (w.length < C) w.push([]); if (r) w.reverse(); return `<m:mr>${w.map(y => `<m:e>${E(y)}</m:e>`).join('')}</m:mr>`; }).join('')}</m:m>`, b = n.d ? ['|', '|'] : ['[', ']']; return `<m:d><m:dPr><m:begChr m:val="${b[0]}"/><m:endChr m:val="${b[1]}"/>${ctl}</m:dPr><m:e>${M}</m:e></m:d>`; }
      if (n.k === 'l') { const base = mr(n.t, o); if (n.t === '∑' && !r) return a(n); const low = `<m:limLow><m:limLowPr>${ctl}</m:limLowPr><m:e>${base}</m:e><m:lim>${E(n.x)}</m:lim></m:limLow>`; return n.up ? `<m:limUpp><m:limUppPr>${ctl}</m:limUppPr><m:e>${low}</m:e><m:lim>${E(n.up)}</m:lim></m:limUpp>` : low; }
      if (n.k === 'i') return r ? mark(mr('∫', o, 1), n) : a(n);
      if (n.k === 'u') return mark(mr('\u200B', o, 1), n);
      return '';
    };
    // raised and lowered marks: after their base, which in an equation stored from its left end is before it
    const mark = (b, u) => { const U = u.u && E(u.u), L = u.l && E(u.l), left = !!r !== !!u.pre; if (left) return `<m:sPre><m:sPrePr>${ctl}</m:sPrePr><m:sub>${L || ''}</m:sub><m:sup>${U || ''}</m:sup><m:e>${b}</m:e></m:sPre>`.replace('<m:sub></m:sub>', `<m:sub>${mr('\u200B', o, 1)}</m:sub>`).replace('<m:sup></m:sup>', `<m:sup>${mr('\u200B', o, 1)}</m:sup>`);
      return U && L ? `<m:sSubSup><m:sSubSupPr>${ctl}</m:sSubSupPr><m:e>${b}</m:e><m:sub>${L}</m:sub><m:sup>${U}</m:sup></m:sSubSup>` : U ? `<m:sSup><m:sSupPr>${ctl}</m:sSupPr><m:e>${b}</m:e><m:sup>${U}</m:sup></m:sSup>` : `<m:sSub><m:sSubPr>${ctl}</m:sSubPr><m:e>${b}</m:e><m:sub>${L}</m:sub></m:sSub>`; };
    for (let i = 0; i < l.length; i++) {
      const n = l[i];
      if (n.k === 's') { const a = l[i - 1], z = l[i + 1]; if (a && z && !op(a) && !op(z)) O.push(mr(n.g ? '\u00a0' : '\u2005', o, 1)); continue; }
      let pre = null, q = n; if (n.k === 'u' && n.pre && l[i + 1] && l[i + 1].k !== 's') { pre = n; q = l[++i]; }
      // ∫ and ∑ hold what stands after them, up to the next relation
      const big = m => { let j = i + 1, z = 0; while (l[j] && !(l[j].k === 't' && /^[=≈≠<>≤≥⇒⟹]$/.test(l[j].t))) { j++; z++; } const body = l.slice(i + 1, j); if (!body.some(n => n.k !== 's')) return mr(m.k === 'l' ? '∑' : m.t || '∫', o, 1); /* nothing after the sign: no empty box */ i = j - 1; const S = m.k === 'l' ? m.x : m.l, U = m.k === 'l' ? m.up : m.u; return `<m:nary><m:naryPr><m:chr m:val="${m.k === 'l' ? '∑' : m.t || '∫'}"/><m:limLoc m:val="${m.k === 'l' ? 'undOvr' : 'subSup'}"/>${S ? '' : '<m:subHide m:val="1"/>'}${U ? '' : '<m:supHide m:val="1"/>'}${ctl}</m:naryPr><m:sub>${S ? E(S) : ''}</m:sub><m:sup>${U ? E(U) : ''}</m:sup><m:e>${E(body)}</m:e></m:nary>`; };
      let x = !r && q.k === 't' && /^[∫∑∏]$/.test(q.t) ? big(q) : box(q, big);
      while (l[i + 1] && l[i + 1].k === 'u' && !l[i + 1].pre) x = mark(x, l[++i]);
      if (pre) x = mark(x, pre); O.push(x);
    }
    return r ? O.reverse().join(hair()) : O.join('');
  }
  const omath = (l, o) => { while (l.length && l[0].k === 's') l = l.slice(1); while (l.length && l[l.length - 1].k === 's') l = l.slice(0, -1); return l.length ? `<m:oMath>${om(l, o)}</m:oMath>` : ''; };
  const wordy = l => l.some(n => n.k === 't' && (/^[A-Za-zÀ-ÿ]{3,}$/.test(n.t) && !FN.test(n.t) || /^[\u0621-\u064A]{4,}$/.test(n.t)));

  // one line of the solution → the inside of a paragraph and its direction
  function wline(L, ar, o) {
    const one = L.P.length === 1 && L.P[0].l && !L.name ? L.P[0] : null;
    if (one && !one.r && !wordy(one.l) && one.l.some(n => n.k !== 's')) { const x = omath(one.l, Object.assign({}, o, { r: 0 })); return { x: `<m:oMathPara><m:oMathParaPr><m:jc m:val="${ar ? 'right' : 'left'}"/></m:oMathParaPr>${x}</m:oMathPara>`, rtl: false, jc: ar ? 'right' : '' }; }
    const R = L.R || AR.test(L.name); let x = '', iso = false; // iso: the last piece runs from left to right; a mark of the line's direction must follow it
    const put = (s, ltr) => { if (!s) return; if (R && iso) x += run(RLM, Object.assign({}, o, { rtl: 1 })); x += s; iso = ltr; };
    const text = t => { if (t) put(words(t, R, o), R && /[A-Za-z0-9%]$/.test(t)); };
    if (L.name) { x += words(L.name + ' ', R, Object.assign({}, o, { b: 1 })); }
    let sp = true;
    L.P.forEach(p => {
      if (p.raw != null) { text(p.raw); sp = /\s$/.test(p.raw); return; }
      if (!p.l.length) return; if (!sp && p.l[0].k !== 's') sp = /[(«"]$/.test(x.replace(/<[^>]*>/g, '')) || !L.P.some(q => q.raw != null); if (p.l[0].k === 's' && !sp || !sp) text(' ');
      if ((p.in || R && !p.r) && !wordy(p.l)) put(omath(p.l, Object.assign({}, o, { r: 0, inl: 1 })), true);
      else if (R && !p.r && flat(p.l)) { let q = run(LRM, o); spell(p.l).forEach(w => { q += run(w.t, Object.assign({}, o, { u: w.u })); }); put(q + run(LRM, o), true); } // Latin words and signs inside a right-to-left line keep their own order
      else pieces(p.l).forEach(q => { if (!q.ok) return put(omath(q.l, Object.assign({}, o, { r: p.r && R ? 1 : 0, inl: 1 })), true); spell(q.l).forEach(w => { const oo = Object.assign({}, o, { u: w.u }); put(words(w.t, R, oo), R && /[A-Za-z0-9%]$/.test(w.t)); }); });
      sp = p.l[p.l.length - 1].k === 's'; if (sp) text(' ');
    });
    return { x, rtl: R, jc: ar && !R ? 'right' : '' };
  }
  const para = (q, o) => { o = o || {}; return `<w:p><w:pPr>${o.style ? `<w:pStyle w:val="${o.style}"/>` : ''}${o.keep ? '<w:keepNext/>' : ''}${o.style || o.keep || o.ind ? '<w:keepLines/>' : ''}<w:widowControl/>${o.line ? `<w:pBdr><w:bottom w:val="single" w:sz="8" w:space="4" w:color="${o.line}"/></w:pBdr>` : ''}<w:bidi w:val="${q.rtl ? 1 : 0}"/><w:spacing w:before="${o.before || 0}" w:after="${o.after == null ? 80 : o.after}" w:line="276" w:lineRule="auto"/>${o.ind ? q.rtl ? `<w:ind w:start="${o.ind}"/>` : `<w:ind w:${q.jc === 'right' ? 'right' : 'left'}="${o.ind}"/>` : ''}${o.center ? '<w:jc w:val="center"/>' : q.jc ? `<w:jc w:val="${q.jc}"/>` : ''}</w:pPr>${q.x}</w:p>`; };
  const TONE = { ok: ['FFF8E1', 'D9A300', '7A4B00'], none: ['FDECEA', 'D32F2F', '8C1D18'], if: ['FFF8E1', 'D9A300', '7A4B00'], warn: ['FFF0E6', 'E65100', 'A63A00'], hyp: ['EEF4FC', '3F6FB0', '24528F'] };
  function trs(inner, T) {
    const P = inner.split(/(?=<w:p><w:pPr>)/), txt = q => q.replace(/<[^>]+>/g, '').trim(), cell = (x, o, mar) => `<w:tr><w:trPr><w:cantSplit/>${o || ''}</w:trPr><w:tc><w:tcPr><w:tcW w:w="5000" w:type="pct"/><w:shd w:val="clear" w:color="auto" w:fill="${T[0]}"/>${mar || ''}</w:tcPr>${x}</w:tc></w:tr>`, mar = (t, b) => `<w:tcMar>${t ? '' : '<w:top w:w="0" w:type="dxa"/>'}${b ? '' : '<w:bottom w:w="0" w:type="dxa"/>'}</w:tcMar>`;
    if (P.length <= 18) return cell(inner);
    // a long box: one table row for each part, so that a page ends between two parts; the first row, the name of the box, is said again on every page
    const L = P.slice(1), head = L.map(q => /<w:keepNext\/>/.test(q) || /^[^=:]{2,26}:/.test(txt(q))), named = head.some(Boolean), G = [];
    L.forEach((q, i) => { const g = G[G.length - 1]; if (!g || g.length > 11 || (named ? head[i] && !(g.length === 1 && head[i - 1]) : g.length > 2)) G.push([q]); else g.push(q); });
    return cell(P[0], '<w:tblHeader/>', mar(1, 0)) + G.map((g, i) => cell(g.join('').replace(/<w:keepNext\/>/g, ''), '', mar(0, i === G.length - 1))).join(''); // keepNext in a row would hold the whole table together
  }
  const frame = (inner, T, ar) => `<w:tbl><w:tblPr>${ar ? '<w:bidiVisual/>' : ''}<w:tblW w:w="5000" w:type="pct"/><w:tblBorders>${['top', 'left', 'bottom', 'right'].map(s => `<w:${s} w:val="single" w:sz="12" w:space="0" w:color="${T[1]}"/>`).join('')}</w:tblBorders><w:tblCellMar><w:top w:w="100" w:type="dxa"/><w:left w:w="180" w:type="dxa"/><w:bottom w:w="100" w:type="dxa"/><w:right w:w="180" w:type="dxa"/></w:tblCellMar></w:tblPr><w:tblGrid><w:gridCol w:w="9800"/></w:tblGrid>${trs(inner, T)}</w:tbl>`;

  async function docx(items, lang, name) {
    const ar = lang === 'ar', A = window.Adv.xpKit(), zip = A.zip, enc = A.enc, media = [], S = sections(items, lang); let body = '';
    const txt = (t, o, p) => { body += para({ x: words(t, ar, o || {}), rtl: ar }, p); };
    const pic = (c, mw, mh, alt) => { const i = media.push(c), k = Math.min(mw / c.w, mh / c.h), cx = Math.round(c.w * k * 360000), cy = Math.round(c.h * k * 360000); return `<w:r><w:drawing><wp:inline distT="0" distB="0" distL="0" distR="0"><wp:extent cx="${cx}" cy="${cy}"/><wp:docPr id="${i}" name="p${i}" descr="${esc(alt)}"/><a:graphic xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:nvPicPr><pic:cNvPr id="${i}" name="p${i}"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="m${i}"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${cx}" cy="${cy}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r>`; };
    const thin = keep => `<w:p><w:pPr>${keep ? '<w:keepNext/>' : ''}<w:spacing w:before="0" w:after="0" w:line="120" w:lineRule="exact"/><w:rPr><w:sz w:val="8"/><w:szCs w:val="8"/></w:rPr></w:pPr></w:p>`;
    // a step stays on one page with its text, formulas and drawing; a short last step goes with the answer box
    const tie = (xml, ans) => { const P = xml.split(/(?=<w:p><w:pPr>)/), all = ans && P.length < 6 && !/<w:drawing>/.test(xml); return P.map((q, i) => i < P.length - 1 || all ? q.replace(/^<w:p><w:pPr>(?!<w:keepNext)/, '<w:p><w:pPr><w:keepNext/>') : q).join(''); };
    const lines = (b, o, p) => { let x = ''; readLines(b).forEach(L => { x += para(wline(L, ar, Object.assign({}, o, L.hd ? { b: 1, c: GOLD } : L.nt ? { c: '566072' } : {})), Object.assign({}, p, L.hd ? { keep: 1 } : {})); }); return x; };
    const head = t => txt(t, { b: 1, z: 30, c: GOLD }, { style: 'Heading1', keep: 1, before: 240, after: 100, line: 'E3CF9F' });
    txt(pick(lang, TXT.made), { b: 1, z: 40, c: NAVY }, { style: 'Title', after: 40 }); txt(name || 'MathSphere', { z: 20, c: '7A8496' }, { after: 160 });
    const shot = await photo(1600); if (shot) body += para({ x: pic(shot, 17, 11, pick(lang, TXT.shot)), rtl: ar }, { center: 1, after: 120 });
    let title = '';
    const near = i => (S[i] || {}).k === 'ans' || (S[i] || {}).k === 'warn' && (S[i + 1] || {}).k === 'ans'; // a note about the drawing stands with the answer
    S.forEach((s, si) => {
      if (s.title && s.title !== title) { title = s.title; txt(title, { b: 1, z: 34, c: NAVY }, { style: 'Heading1', keep: 1, before: 360, after: 80 }); }
      if (s.k === 'problem') s.heads.forEach(b => { const [h, t] = cut(b.t); if (h) head(h); body += lines(Object.assign({}, b, { t }), {}, {}); });
      else if (s.k === 'warn') {
        const inner = para({ x: words('⚠ ' + s.b.l, ar, { b: 1, c: TONE.warn[2] }), rtl: ar }, { keep: 1 }) + lines(Object.assign({}, s.b, { k: 't' }), {}, {});
        // before the answer: framed paragraphs, which Word and LibreOffice keep with the step above and the answer below (a table they do not)
        if (si && near(si)) body += inner.replace(/<w:p><w:pPr>(?:<w:keepNext\/>)?(?:<w:keepLines\/>)?<w:widowControl\/>/g, `<w:p><w:pPr><w:keepNext/><w:keepLines/><w:widowControl/><w:pBdr>${['top', 'left', 'bottom', 'right'].map(q => `<w:${q} w:val="single" w:sz="12" w:space="6" w:color="${TONE.warn[1]}"/>`).join('')}</w:pBdr><w:shd w:val="clear" w:color="auto" w:fill="${TONE.warn[0]}"/>`).replace(/<w:jc /g, '<w:ind w:left="140" w:right="140"/><w:jc ').replace(/(<w:spacing [^>]*\/>)(?=<\/w:pPr>)/g, '$1<w:ind w:left="140" w:right="140"/>') + thin(1);
        else body += frame(inner, TONE.warn, ar) + thin();
      }
      else if (s.k === 'graph') { const g = graph(s.g); if (g) { head(pick(lang, TXT.graph)); body += para({ x: pic(g, 15, 10, pick(lang, TXT.graph)), rtl: ar }, { center: 1 }); } }
      else if (s.k === 'ans') s.boxes.forEach(b => { const T = TONE[b.tone] || TONE.ok; if (b.k === 'qed') return void (body += lines(b, { b: 1, c: T[2] }, { before: 120 })); body += thin(1) + frame(para({ x: words(b.l || '', ar, { b: 1, z: 28, c: T[2] }), rtl: ar }, { keep: 1 }) + lines(b, {}, {}), T, ar); });
      else { head(s.h); s.blocks.forEach((k, bi) => { const old = body; body = '';
        if (k.h) { const L = readLines(k.h); L.forEach((l, i) => { const q = wline(l, ar, { b: 1, c: NAVY }), no = i ? '' : k.no ? words(k.no + ') ', q.rtl || /^<m:oMathPara>/.test(q.x) && ar, { b: 1, c: GOLD }) : ''; if (/^<m:oMathPara>/.test(q.x)) { q.x = q.x.replace(/<m:oMathPara>.*?<\/m:oMathParaPr>|<\/m:oMathPara>/g, ''); q.rtl = ar; q.jc = ''; } body += para({ x: no + q.x, rtl: q.rtl, jc: q.jc }, { keep: k.m.length ? 1 : 0, before: i ? 0 : 160 }); }); }
        k.m.forEach(b => { const g = window.MWKidStep && MWKidStep.picture(b.t); if (g) { if (g.say) txt(g.say, { c: '176B36' }, { ind: 420, keep: 1 }); body += para({ x: pic(g, 11, 8.5, g.say || pick(lang, TXT.graph)), rtl: ar }, { center: 1, after: 120 }); return; } body += lines(b, {}, { ind: 420 }); }); if (k.why) body += lines(Object.assign({}, k.why, { k: 't' }), { c: '566072' }, { ind: 420, after: 120 }); body = old + tie(body, bi === s.blocks.length - 1 && near(si + 1)); }); }
    });
    // Word wants a paragraph after a table: a line of one point, or an empty page follows when the box fills its page. Enter there goes back to normal writing
    body += /<\/w:tbl>$/.test(body) ? `<w:p><w:pPr><w:pStyle w:val="Tail"/>${ar ? '<w:bidi/>' : ''}</w:pPr></w:p>` : para({ x: '', rtl: ar }, { after: 0 });
    const O = 'http://schemas.openxmlformats.org/officeDocument/2006/', H = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>', P = 'http://schemas.openxmlformats.org/package/2006/', W = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"', CT = 'application/vnd.openxmlformats-officedocument.wordprocessingml.', loc = pick(lang, ['ar-EG', 'en-US', 'fr-FR', 'es-ES', 'pt-PT']);
    const st = (id, nm, z, x) => `<w:style w:type="paragraph" w:styleId="${id}"><w:name w:val="${nm}"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:qFormat/><w:pPr>${x}</w:pPr><w:rPr><w:b/><w:bCs/><w:sz w:val="${z}"/><w:szCs w:val="${z}"/></w:rPr></w:style>`;
    const files = {
      '[Content_Types].xml': `${H}<Types xmlns="${P}content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="png" ContentType="image/png"/><Default Extension="jpeg" ContentType="image/jpeg"/><Override PartName="/word/document.xml" ContentType="${CT}document.main+xml"/><Override PartName="/word/styles.xml" ContentType="${CT}styles+xml"/><Override PartName="/word/settings.xml" ContentType="${CT}settings+xml"/></Types>`,
      '_rels/.rels': `${H}<Relationships xmlns="${P}relationships"><Relationship Id="rId1" Type="${O}relationships/officeDocument" Target="word/document.xml"/></Relationships>`,
      'word/document.xml': `${H}<w:document ${W} xmlns:m="${O}math" xmlns:r="${O}relationships" xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing"><w:body>${body}<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="850" w:right="1050" w:bottom="850" w:left="1050" w:header="567" w:footer="567" w:gutter="0"/>${ar ? '<w:bidi/>' : ''}</w:sectPr></w:body></w:document>`,
      'word/styles.xml': `${H}<w:styles ${W}><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="${FT}" w:hAnsi="${FT}" w:eastAsia="${FT}" w:cs="${FT}"/><w:sz w:val="26"/><w:szCs w:val="26"/><w:lang w:val="${ar ? 'en-US' : loc}" w:bidi="ar-EG"/></w:rPr></w:rPrDefault><w:pPrDefault/></w:docDefaults><w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/><w:qFormat/><w:pPr>${ar ? '<w:bidi/>' : ''}</w:pPr></w:style>${st('Title', 'Title', 40, '')}${st('Heading1', 'heading 1', 30, '<w:keepNext/><w:outlineLvl w:val="0"/>')}<w:style w:type="paragraph" w:styleId="Tail"><w:name w:val="Tail"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:pPr><w:spacing w:before="0" w:after="0" w:line="20" w:lineRule="exact"/></w:pPr><w:rPr><w:sz w:val="2"/><w:szCs w:val="2"/></w:rPr></w:style></w:styles>`,
      'word/settings.xml': `${H}<w:settings ${W} xmlns:m="${O}math"><w:compat><w:compatSetting w:name="compatibilityMode" w:uri="http://schemas.microsoft.com/office/word" w:val="15"/></w:compat><m:mathPr><m:mathFont m:val="Cambria Math"/><m:dispDef/></m:mathPr><w:themeFontLang w:val="en-US" w:bidi="ar-EG"/></w:settings>`,
      'word/_rels/document.xml.rels': `${H}<Relationships xmlns="${P}relationships"><Relationship Id="s1" Type="${O}relationships/styles" Target="styles.xml"/><Relationship Id="s2" Type="${O}relationships/settings" Target="settings.xml"/>${media.map((c, i) => `<Relationship Id="m${i + 1}" Type="${O}relationships/image" Target="media/p${i + 1}.${c.ext}"/>`).join('')}</Relationships>`
    };
    return new Blob([zip(Object.keys(files).map(k => ({ name: k, data: enc(files[k]) })).concat(media.map((c, i) => ({ name: `word/media/p${i + 1}.${c.ext}`, data: Uint8Array.from(atob(c.d.split(',')[1]), h => h.charCodeAt(0)) }))))], { type: CT + 'document' });
  }

  // =====================================================================  POWERPOINT
  const PPI = 200, PF = 'MWDec, "Segoe UI", "Noto Naskh Arabic", Roboto, Arial, sans-serif', X0 = .6, FW = 12.13, Y0 = 1.35, FH = 5.4, GAP = .33, SZ = 20;
  let mc = null; const ctx = () => mc || (mc = document.createElement('canvas').getContext('2d'));
  const px = pt => pt / 72 * PPI;
  // a formula drawn once, in the size it is shown
  function drawn(b, w, o, ar) {
    const x = ctx(); x.font = `${o.b ? 700 : o.say ? 400 : 600} ${px(o.z)}px ${PF}`; let L = null; try { L = MWMx.lines(x, b, w * PPI); } catch (e) { } if (!L) return null;
    const g = px(o.z) * .36, W = Math.ceil(Math.max(...L.map(q => q.w * q.k))) + 8, H = Math.ceil(L.reduce((t, q) => t + (q.a + q.d) * q.k + g, 0)), c = document.createElement('canvas'), y = c.getContext('2d'); c.width = W; c.height = H; y.font = x.font; y.fillStyle = '#' + o.c; y.textBaseline = 'alphabetic'; let t = g / 2;
    L.forEach(q => { t += q.a * q.k; MWMx.draw(y, q, ar ? W - 4 : 4, t, ar); t += q.d * q.k + g; });
    return { img: c.toDataURL('image/png'), w: W / PPI, h: H / PPI, alt: String(b.t).replace(/[<>&"]/g, ' ').slice(0, 250) };
  }
  // words stay text; a line whose maths cannot be written on one line of text is drawn
  function written(b, w, o, ar) {
    const E = [], A = readLines(b); if (A.some(L => L.P.some(p => p.l && !p.l.every((n, i) => plainAt(p.l, i))))) { const d = drawn(b, w, Object.assign({ say: 1 }, o), ar); if (d) return [d]; } // one line that has to be drawn: the whole paragraph is, so that it stays in one writing
    A.forEach(L => {
      const R = L.R || AR.test(L.name), runs = []; if (L.name) runs.push({ t: L.name + ' ' });
      L.P.forEach(p => { if (p.raw != null) return void runs.push({ t: p.raw }); const q = spell(p.l); if (R && !p.r && q.length) { q[0].t = q[0].t.replace(/^\s*/, h => h + LRM); q[q.length - 1].t = q[q.length - 1].t.replace(/\s*$/, h => LRM + h); } else if (R) q.forEach(z => { z.t = z.t.replace(/[=≈<>≤≥+−×÷/:]/g, h => RLM + h + RLM); }); runs.push(...q); });
      const x = ctx(); x.font = `${o.b ? 700 : 400} ${px(o.z)}px Arial, ${PF}`; let n = 1, cw = 0; const sp = x.measureText(' ').width, max = w * PPI * (AR.test(L.t) ? .72 : .88); // the viewer's own Arabic font may be wider than the one measured here
      runs.map(q => q.t).join('').split(/\s+/).forEach(v => { const k = x.measureText(v).width; if (cw && cw + sp + k > max) { n++; cw = k; } else cw += (cw ? sp : 0) + k; });
      E.push({ runs, R, o, h: n * o.z / 72 * 1.45, w });
    }); return E;
  }
  const C = { bg: 'FFFFFF', ink: INK, navy: NAVY, gold: 'B8863B', card: 'F8F6F0', line: 'E6DCC3', mut: '6B7588' };

  async function pptx(items, lang, name, png) {
    await window.Adv.loadPptx(); if (document.fonts) try { await document.fonts.load('600 40px MWDec', '\u066B'); } catch (e) { }
    const ar = lang === 'ar', al = ar ? 'right' : 'left', P = new window.PptxGenJS(), SL = [], S = sections(items, lang); P.layout = 'LAYOUT_WIDE'; P.rtlMode = ar; P.title = pick(lang, TXT.made);
    const base = { fontFace: FT, rtlMode: ar, align: al, margin: 0, valign: 'middle', color: C.ink, lang: pick(lang, ['ar-EG', 'en-US', 'fr-FR', 'es-ES', 'pt-PT']) };
    const slide = (t, tone) => { const s = { t, tone, d: [] }; SL.push(s); return s; };
    const put = (s, e, x, y, w) => { if (e.img) s.addImage({ data: e.img, x: ar ? x + w - e.w : x, y, w: e.w, h: e.h, altText: e.alt }); else s.addText(e.runs.map(q => ({ text: q.t, options: Object.assign({ rtlMode: !!e.R, align: al }, q.u ? { superscript: q.u === 'sup', subscript: q.u === 'sub' } : {}) })), Object.assign({}, base, { rtlMode: !!e.R, align: al, x, y, w, h: e.h, fontSize: e.o.z, bold: !!e.o.b, color: e.o.c, valign: 'top', lineSpacingMultiple: 1.05 })); };
    // a card: a number, a heading, lines. Everything in it is measured before it is placed
    const card = (b, w) => { const pad = .2, nw = b.no ? .62 : 0, iw = w - 2 * pad, E = []; if (b.h) (b.h.k ? written(b.h, iw - nw, { z: SZ, b: 1, c: b.hc || C.navy }, ar) : written({ t: b.h.t }, iw - nw, { z: SZ, b: 1, c: b.hc || C.navy }, ar)).forEach(e => E.push(Object.assign(e, { in: nw, hd: 1 })));
      b.m.forEach(q => { (q.say ? written(q.b, iw - nw, { z: q.z || SZ, b: q.bold, c: q.c || C.ink }, ar) : [drawn(q.b, iw - nw, { z: q.z || SZ, c: q.c || C.ink }, ar)]).filter(Boolean).forEach(e => E.push(Object.assign(e, { in: nw, nm: q.nm }))); }); return { b, E, w, pad, h: E.reduce((t, e) => t + e.h + .07, 0) + 2 * pad - .07 }; };
    // a card taller than the room goes on in another one; its heading is not left alone
    const split = (k, room) => { const O = []; let q = null; k.E.forEach(e => { if (!q || q.h + e.h + .07 > room && !(q.E.length === 1 && q.E[0].hd)) { const up = []; if (q) while (q.E.length > 1 && q.E[q.E.length - 1].nm) { const u = q.E.pop(); q.h -= u.h + .07; up.unshift(u); } /* a name goes with its value */ q = { b: O.length ? Object.assign({}, k.b, { no: '' }) : k.b, E: [], w: k.w, pad: k.pad, h: 2 * k.pad - .07 }; O.push(q); up.forEach(u => { q.E.push(u); q.h += u.h + .07; }); } q.E.push(e); q.h += e.h + .07; }); return O; };
    const show = (s, k, x, y) => { const T = k.b.tone; s.addShape('roundRect', { x, y, w: k.w, h: k.h, fill: { color: T ? T[0] : C.card }, line: { color: T ? T[1] : C.line, width: T ? 1.5 : 1 }, rectRadius: .09 });
      if (k.b.no) s.addText(k.b.no, Object.assign({}, base, { shape: 'ellipse', rtlMode: false, align: 'center', x: ar ? x + k.w - k.pad - .46 : x + k.pad, y: y + k.pad - .02, w: .46, h: .46, fontSize: 16, bold: true, color: 'FFFFFF', fill: { color: C.gold } }));
      let t = y + k.pad; k.E.forEach(e => { put(s, e, ar ? x + k.pad : x + k.pad + e.in, t, k.w - 2 * k.pad - e.in); t += e.h + .07; }); };
    // cards go down the first column, then the second; the columns are made about equally long
    const flow = (t, B, y0, h0, tone) => {
      const full = B.length < 3 && B.map(b => card(b, FW)); if (full && full.reduce((q, k) => q + k.h + .16, -.16) <= h0) { const s = slide(t, tone); s.d.push(p => { let y = y0; full.forEach(k => { show(p, k, X0, y); y += k.h + .16; }); }); return s; }
      const w = (FW - GAP) / 2, K = [].concat(...B.map(b => split(card(b, w), h0))), lay = cap => { const o = [[]]; let y = 0; K.forEach(k => { if (y && y + k.h > cap) { o.push([]); y = 0; } o[o.length - 1].push(k); y += k.h + .16; }); return o; };
      const n = lay(h0).length, m = Math.max(2, n + n % 2); let lo = Math.max(...K.map(k => k.h)), hi = h0; for (let i = 0; i < 14; i++) { const q = (lo + hi) / 2; if (lay(q).length <= m) hi = q; else lo = q; }
      const cols = lay(hi); let s0 = null; for (let i = 0; i < cols.length; i += 2) { const s = slide(t, tone), pr = [cols[i], cols[i + 1]]; s0 = s0 || s; s.d.push(p => pr.forEach((q, j) => { let y = y0; (q || []).forEach(k => { show(p, k, (ar ? !j : j) ? X0 + w + GAP : X0, y); y += k.h + .16; }); })); } return s0; };
    const shot = await photo(1800); let used = false; S.forEach((s, i) => { const p = S[i - 1]; if (s.k === 'warn' && p && p.k === 'problem') p.warn = s.b; else if (s.k === 'warn' && S[i + 1] && S[i + 1].k === 'ans') S[i + 1].note = s.b; });
    const fin = window.MWFinal ? MWFinal(lang) : '', acard = (b, lab) => { const T = TONE[b.tone] || TONE.ok, m = []; if (b.k === 'qed') m.push({ b: Object.assign({}, b, { k: 't' }), say: 1, bold: 1, z: 24 }); else readLines(b).forEach(L => { const one = t => Object.assign({}, b, { k: 'm', raw: 1, t }), v = /[=≈<>≤≥√0-9٠-٩]/.test(L.t); if (L.name && v) m.push({ b: one(L.name), say: 1, bold: 1, c: T[2], nm: 1 }); m.push(L.hd || L.nt || !v ? { b: one((v || !L.name ? '' : L.name + ' ') + L.t), say: 1, bold: L.hd, nm: L.hd || /:$/.test(L.t), c: L.hd || /:$/.test(L.t) ? T[2] : C.ink } : { b: one(L.t), z: 24 }); }); return { h: lab && b.l ? { t: b.l } : null, hc: T[2], tone: T, m }; };
    const one = B => { const w = (FW - GAP) / 2; let n = 1, y = 0; [].concat(...B.map(b => split(card(b, w), FH))).forEach(k => { if (y && y + k.h > FH) { n++; y = 0; } y += k.h + .16; }); return n < 3; };
    const wcard = b => ({ h: { t: '⚠ ' + b.l }, hc: TONE.warn[2], tone: TONE.warn, m: [{ b: Object.assign({}, b, { k: 't' }), say: 1 }] });
    S.forEach(s => {
      const pt = s.title ? s.title + ' · ' : '';
      if (s.k === 'problem') {
        const T = s.title || pick(lang, TXT.prob), B = s.heads.map(b => { const [h, t] = cut(b.t); return { h: h && h !== T && { t: h }, hc: C.gold, m: t ? [{ b: Object.assign({}, b, { t, k: 't' }), say: 1 }] : [] }; }).concat(s.warn ? [wcard(s.warn)] : []);
        if (shot && !used) { used = true; const a = shot.w / shot.h, pic = (p, x, y, w, h) => { const k = Math.min(w / shot.w, h / shot.h), W = shot.w * k, H = shot.h * k; p.addImage({ data: shot.d, x: x + (w - W) / 2, y: y + (h - H) / 2, w: W, h: H, altText: pick(lang, TXT.shot) }); };
          // the original sheet first: above the text when it is wide, beside it when it is not, on a slide of its own when the text is long
          if (a > 1.5) { const K = B.map(b => card(b, FW)), H = K.reduce((q, k) => q + k.h + .16, -.16), r = FH - H - .2; if (r > 2.4) { slide(T).d.push(p => { pic(p, X0, Y0, FW, r); let y = Y0 + r + .2; K.forEach(k => { show(p, k, X0, y); y += k.h + .16; }); }); return; } }
          else { const w = 6.3, K = B.map(b => card(b, w)), H = K.reduce((q, k) => q + k.h + .16, -.16); if (H <= FH) { slide(T).d.push(p => { const pw = FW - w - GAP; pic(p, ar ? X0 : X0 + w + GAP, Y0, pw, FH); let y = Y0; K.forEach(k => { show(p, k, ar ? X0 + pw + GAP : X0, y); y += k.h + .16; }); }); return; } }
          slide(pick(lang, TXT.shot)).d.push(p => pic(p, X0, Y0, FW, FH)); }
        flow(T, B, Y0, FH);
      } else if (s.k === 'warn') { const i = S.indexOf(s); if ((!i || !S[i - 1].warn) && !(S[i + 1] && S[i + 1].note)) flow(pt + s.b.l, [wcard(s.b)], Y0, FH); }
      else if (s.k === 'graph') { const g = graph(s.g); if (g) slide(pt + pick(lang, TXT.graph)).d.push(p => { const k = Math.min(FW / g.w, FH / g.h); p.addImage({ data: g.d, x: X0 + (FW - g.w * k) / 2, y: Y0, w: g.w * k, h: g.h * k, altText: pick(lang, TXT.graph) }); }); }
      else if (s.k === 'ans') { if (!s.done) flow(pt + (s.h || fin), (s.note ? [wcard(s.note)] : []).concat(s.boxes.map(b => acard(b, s.boxes.length > 1 || s.note))), Y0, FH); }
      else { const B = s.blocks.map(k => ({ no: k.no, h: k.h, m: [].concat(...k.m.map(b => readLines(b).map(L => L.hd ? { b: Object.assign({}, b, { raw: 1, t: L.t }), say: 1, c: C.gold, bold: 1 } : { b: Object.assign({}, b, { raw: 1, t: L.t }) }))).concat(k.why ? [{ b: Object.assign({}, k.why, { k: 't' }), say: 1, c: C.mut }] : []) })), n1 = S[S.indexOf(s) + 1], nx = n1 && n1.k === 'warn' ? S[S.indexOf(s) + 2] : n1, J = nx && nx.k === 'ans' && !nx.h && !s.tone && B.concat(nx.note ? [wcard(nx.note)] : [], nx.boxes.map(b => acard(b, true)));
        // a short solution keeps its answer on the same slide
        if (J && one(J)) { nx.done = 1; flow(pt + s.h, J, Y0, FH); } else flow(pt + s.h, B, Y0, FH); }
    });
    if (png && !S.some(s => s.k === 'graph')) slide(pick(lang, TXT.graph)).d.push(p => p.addImage({ data: png, x: 2.4, y: Y0, w: 8.5, h: FH, sizing: { type: 'contain', w: 8.5, h: FH } }));
    const ind = ar && items.some(b => b.mx && b.mx.ind), num = t => ind ? String(t).replace(/[0-9]/g, d => '٠١٢٣٤٥٦٧٨٩'[d]) : String(t);
    SL.forEach((s, i) => { const p = P.addSlide(), same = SL.filter(q => q.t === s.t), k = same.indexOf(s); p.background = { color: C.bg };
      p.addShape('rect', { x: 0, y: 0, w: 13.333, h: .12, fill: { color: C.navy } }); p.addText([{ text: s.t + (k ? ` (${pick(lang, TXT.more)})` : ''), options: { rtlMode: ar, align: al } }], Object.assign({}, base, { x: X0, y: .36, w: FW, h: .62, fontSize: 28, bold: true, color: C.navy })); p.addShape('rect', { x: ar ? X0 + FW - 1.3 : X0, y: 1.04, w: 1.3, h: .05, fill: { color: C.gold } });
      p.addText(name || 'MathSphere', Object.assign({}, base, { rtlMode: false, align: ar ? 'left' : 'right', x: ar ? X0 : X0 + FW - 7, y: 6.98, w: 7, h: .3, fontSize: 11, color: C.mut })); p.addText(num(i + 1) + ' / ' + num(SL.length), Object.assign({}, base, { rtlMode: ind, align: al, x: ar ? X0 + FW - 2 : X0, y: 6.98, w: 2, h: .3, fontSize: 11, color: C.mut })); s.d.forEach(f => f(p)); });
    return P.write({ outputType: 'blob' });
  }
  // under the buttons of the export sheet: how to get past "read-only", and the mark of a new thing on the two buttons
  function note(l, box) {
    const p = document.createElement('p'); p.className = 'sv-note'; p.textContent = pick(l, TXT.hint);
    if (window.MWNew) [...box.querySelectorAll('.pbtn-exp')].forEach(b => { const k = /PowerPoint/.test(b.textContent) ? 'solpptx' : /Word|وورد/.test(b.textContent) ? 'solword' : ''; if (!k) return; b.append(' ', MWNew.badge(k)); b.addEventListener('click', () => { MWNew.seen(k); b.querySelectorAll('.mw-new').forEach(n => n.remove()); }); });
    return p;
  }
  window.MWOffice = { docx, pptx, note };
})();
