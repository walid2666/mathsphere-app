// Lesson files (MWExp): PDF, Word and PowerPoint made from the lesson exactly as the app draws it: pictures, figures, activities, matrices, fractions and roots.
// Loaded on the first export. The lesson is laid out once in a hidden light-coloured frame and drawn to page canvases; Word and PowerPoint keep plain text as text
// and take a picture of the lines that hold drawn mathematics. If anything here fails, solver.js falls back to its own text-only files.
(function () {
  const W = 744, PAD = 45, CW = W - 2 * PAD, PH = 1052, TOP = 40, BOT = 46, SC = 1240 / W, LRI = /[\u2066-\u2069]/;
  const get = (u, type) => new Promise((ok, no) => { const x = new XMLHttpRequest(); x.open('GET', u); x.responseType = type; x.onload = () => x.response && (x.status === 200 || x.status === 0) ? ok(x.response) : no(Error(u)); x.onerror = () => no(Error(u)); x.send(); });
  const b64 = b => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = no; r.readAsDataURL(b); });
  const wait = ms => new Promise(r => setTimeout(r, ms)), AR = /[\u0621-\u064A]/;
  const CSS = `html,body{position:static!important;height:auto!important;margin:0!important;overflow:visible!important;background:#fff!important}
body #screen-adv{position:static!important;display:block!important;height:auto!important;padding:0!important;overflow:visible!important;background:#fff!important;--a-bg:#fff;--a-panel:#f5f8fc;--a-card:#f7f9fc;--a-line:#d5dce6;--a-ink:#1b2433;--a-mut:#566072;--a-acc:#b8863b;--a-acc2:#7a5a1e;--a-ok:#1f8f55;--mw-acc:#b8863b;--mw-ink:#1b2433;--mw-mut:#566072}
#screen-adv .ls{width:${CW}px;margin:0;padding:0;max-width:none;background:#fff}
#screen-adv *{animation:none!important;transition:none!important;backdrop-filter:none!important}
#screen-adv .ls-p{opacity:1}#screen-adv .ls-kind{color:#2f5f9e;background:#eef4fc;border-color:#c5d6ec}#screen-adv .ls-kind.f{color:#7a5a1e;background:#fbf3df;border-color:#e3cf9f}#screen-adv .ls-kind.ex{color:#1f7a49;background:#eaf7f0;border-color:#b5dcc7}#screen-adv .la-kind{color:#9a4d10;background:#fdf1e6;border-color:#eec9a8}
#screen-adv .ls-steps li::before{color:#fff;background:#b8863b}#screen-adv .la-photo .la-pic svg,#screen-adv .la-lab svg,#screen-adv .la-pic svg{max-width:400px}
#screen-adv .xt{margin:0 0 4px;text-align:center;font:700 27px/1.5 system-ui,sans-serif;color:#7a5a1e}#screen-adv .xs{margin:0 0 14px;text-align:center;font-size:13px;color:#777}
#screen-adv .ls[dir=rtl] .ls-a,#screen-adv .ls[dir=rtl] .formula{text-align:right!important}#screen-adv .ls[dir=rtl] .formula{border-left:0!important;border-right:4px solid #b8863b!important;border-radius:10px!important}
#screen-adv .ls-pq{align-items:baseline;margin:6px 0}#screen-adv .xa{font-weight:700;font-size:14.5px;color:#1f7a49;unicode-bidi:isolate}#screen-adv .ls-pq .xa span{flex:none;min-width:0;font:inherit}#screen-adv .ls-pq .xa .arn-fr{font-size:.86em;line-height:1.35}#screen-adv .ls-pq .xa .arn-lm small{font-size:.68em}`;
  const WORDCSS = '#screen-adv .ls-sec,#screen-adv .ls-ex,#screen-adv .ls-goals,#screen-adv .ls-mist,#screen-adv .ls-sum,#screen-adv .ls-pq,#screen-adv .la,#screen-adv .ls-fig,#screen-adv .formula{background:#fff!important;border-color:transparent!important}';

  // the lesson as the app draws it, without the parts that only work on a screen
  async function source(A, m) {
    const c = A._lsCur, L = c.L, en = m.lang !== 'ar', T = (a, e) => en ? e : a, live = document.querySelectorAll('.ls .la').length, scr = document.getElementById('screen-adv') || document.body;
    const host = document.createElement('div'); host.className = 'ls'; host.style.cssText = `position:absolute;left:-9999px;top:0;width:${CW}px;visibility:hidden;pointer-events:none`; scr.appendChild(host);
    const old = A._lsLang; A._lsLang = m.lang;
    try {
      const pr = (L.practice || []).filter(x => x && typeof x.q === 'string' && !x.k).slice(0, 12);
      A.richLesson(Object.assign({}, L, { practice: pr }), A._lsSys, host);
      for (let i = 0; i < 30 && host.querySelectorAll('.la').length < live; i++) await wait(50);
      for (let b, i = 0; (b = host.querySelector('.ls-more')) && i < 5; i++) b.dispatchEvent(new MouseEvent('click'));
      host.querySelectorAll('.ls-pq').forEach(q => { const b = q.querySelector('button'); if (b) { b.dispatchEvent(new MouseEvent('click')); const a = document.createElement('div'); a.className = 'xa'; a.dir = b.dir || 'auto'; a.append(...b.childNodes); if (a.firstChild && a.firstChild.nodeType === 3) a.firstChild.data = a.firstChild.data.replace(/^= /, ''); a.prepend(T('الإجابة: ', 'Answer: ')); if (!en) a.dir = 'rtl'; b.replaceWith(a); } });
      // a question in words does not show the engine's own expression beside it: that would give the method away
      const flat = t => String(t || '').replace(/[^\p{L}\p{N}]/gu, ''), said = new Set(pr.filter(x => x.t && !/=/.test(x.q)).map(x => flat(A.lessonText(x.t, m.lang)))); host.querySelectorAll('.ls-pq').forEach(q => { const t = q.querySelector('.ls-pt'), e = q.querySelector(':scope>span'); if (t && e && said.has(flat(t.textContent.replace(/^[\s\u2066-\u2069]*\d+[\s\u2066-\u2069]*\)/, '')))) e.remove(); });
      host.querySelectorAll('.la').forEach(a => {
        const live = a.querySelector('.la-sl,.la-row,.la-go,.hd'); if (!live && !a.querySelector('.la-mx')) return;
        if (a.querySelector('.la-row')) a.querySelectorAll('.la-pic').forEach(n => n.remove());
        a.querySelectorAll('.la-sl,.la-row,.la-go,.la-msg,.la-ask,.hd circle[fill=transparent]').forEach(n => n.remove());
        const s = a.querySelector('.la-say'); if (s) s.textContent = T('هذا نشاط تفاعلي: افتح الدرس داخل التطبيق وجرّبه بنفسك.', 'This is an interactive activity: open the lesson in the app and try it yourself.');
      });
      if (!en && +L.arn === 1) host.querySelectorAll('.ls-kind').forEach(n => { n.textContent = n.textContent.replace(/[0-9]/g, d => '٠١٢٣٤٥٦٧٨٩'[d]); });
      host.querySelectorAll('button:not(.la-card):not(.la-m button),.mw-new,.adv-note,.ls-q-hide,.ls-plv,.la-slot:empty,script').forEach(n => n.remove());
      const N = (m.blocks.filter(b => b.k === 'list').pop() || {}); if (/🗒/.test(N.kind || '')) { const d = document.createElement('div'), h = document.createElement('b'); d.className = 'ls-sum'; h.textContent = N.kind; d.append(h, ...N.items.map(t => Object.assign(document.createElement('p'), { textContent: t, dir: 'auto' }))); host.appendChild(d); }
      const t = Object.assign(document.createElement('h1'), { className: 'xt', textContent: m.title }), s = Object.assign(document.createElement('p'), { className: 'xs', textContent: m.sub || '' }); host.prepend(t, s);
      host.dir = m.rtl ? 'rtl' : 'ltr'; host.removeAttribute('style'); return host.outerHTML;
    } finally { A._lsLang = old; host.remove(); }
  }

  const ATOMS = '.xt,.xs,.ls-goals>b,.ls-goals li,.ls-kind:not(.ex):not(.la-kind),.ls-h,.ls-p,.formula,.ls-exq,.ls-steps>li,.ls-a,.ls-mist>*,.ls-sum>*,.adv-h,.ls-pq,.la,.ls-fig', KEEP = '.ls-kind,.ls-h,.adv-h,.ls-goals>b,.ls-mist>b,.ls-sum>b,.ls-exq,.xt,.xs';

  async function layout(A, m, plain) {
    const html = await source(A, m), css = await get('style.css', 'text'), fr = document.createElement('iframe');
    fr.style.cssText = `position:absolute;left:-9999px;top:0;width:${CW}px;height:1000px;border:0;visibility:hidden`; document.body.appendChild(fr);
    try {
      const d = fr.contentDocument; d.open(); d.write('<!DOCTYPE html><html><head></head><body data-theme="light"><div id="screen-adv"></div></body></html>'); d.close();
      const st = d.createElement('style'); st.textContent = css; d.head.appendChild(st); d.getElementById('screen-adv').innerHTML = html;
      // only the rules this lesson uses go into the drawing
      const used = []; [...st.sheet.cssRules].forEach(r => { if (r.type !== 1) return; try { if (r.selectorText.split(/,(?![^(]*\))/).some(s => d.querySelector(s.replace(/::?(before|after|marker|placeholder)/g, '').replace(/:(hover|active|focus[-a-z]*)/g, '') || '*'))) used.push(r.cssText); } catch (e) { /* a selector this browser does not know */ } });
      let sym = ''; try { const u = await b64(await get('fonts/mwsym.woff2', 'blob')); sym = '@font-face{font-family:MWSym;src:url(' + u + ') format("woff2")}@font-face{font-family:MWDec;src:url(' + u + ') format("woff2");font-weight:100 900;unicode-range:U+066B}\n'; } catch (e) { /* the phone's own signs */ }
      const style = sym + used.join('\n').replace(/url\((?!["']?data:)[^)]*\)/g, 'none') + CSS + (plain ? WORDCSS : ''); st.textContent = style;
      const pics = {}; await Promise.all([...d.querySelectorAll('image,img')].map(async n => { const k = n.tagName === 'IMG' ? 'src' : 'href', u = n.getAttribute(k); if (!u || /^data:/.test(u)) return; try { pics[u] = pics[u] || get(u, 'blob').then(b64); n.setAttribute(k, (await pics[u]).replace(/^data:[^;,]*/, 'data:image/' + (/\.(png|jpe?g|svg)$/.test(u) ? { png: 'png', jpg: 'jpeg', jpeg: 'jpeg', svg: 'svg+xml' }[u.split('.').pop()] : 'webp'))); } catch (e) { const f = n.closest('.la'); f && f.remove(); } }));
      if (d.fonts && d.fonts.ready) await d.fonts.ready; await wait(30);
      const ls = d.querySelector('.ls'), at = [...ls.querySelectorAll(ATOMS)].filter(n => !n.parentElement.closest('.la,.ls-fig,.ls-pq,.ls-exq')).map(n => { const r = n.getBoundingClientRect(); return { n, y: r.top, b: r.bottom, keep: n.matches(KEEP) || n.matches('.ls-steps>li:last-child') && !!n.parentElement.nextElementSibling }; }).filter(a => a.b - a.y > 1).sort((a, b) => a.y - b.y), H = ls.getBoundingClientRect().bottom + 6;
      // the first line of a card is cut above the card's border
      at.forEach((a, i) => { a.c = a.y - 5; for (let q = a.n.parentElement; q && q !== ls; q = q.parentElement) { const y = q.getBoundingClientRect().top; if (!i || at[i - 1].y < y - 1) a.c = Math.min(a.c, y - 5); } });
      // pages end between two lines of the lesson, never inside one, and a heading stays with what follows it
      const PG = plain ? 2 * PH : PH, cap = PG - TOP - BOT, cuts = [0]; for (;;) { const s = cuts[cuts.length - 1]; if (H - s <= cap) break; let c = s + cap; for (let i = at.length - 1; i > 0; i--) { const a = at[i]; if (a.y > s + cap || a.y <= s + 40) continue; if (!at[i - 1].keep && at.every(o => o === a || o.y >= a.y - 1 || o.b <= a.y + 1)) { const over = at.slice(i).some(o => o.b > s + cap); if (over) { let j = i; while (j < at.length && at[j].b <= s + cap) j++; let k = Math.min(j, at.length - 1); while (k > 1 && (at[k - 1].keep || at.some(o => o !== at[k] && o.y < at[k].y - 1 && o.b > at[k].y + 1))) k--; c = at[k].c > s + 40 ? at[k].c : s + cap; } break; } } cuts.push(c); }
      cuts.push(H);
      const X = new XMLSerializer(), all = [...ls.querySelectorAll('image,img')].map(n => { const r = n.getBoundingClientRect(); return [n, n.tagName === 'IMG' ? 'src' : 'href', r.top, r.bottom]; });
      const page = async i => {
        const a = cuts[i], z = cuts[i + 1], keep = all.map(q => { const v = q[0].getAttribute(q[1]); if (q[3] < a || q[2] > z) q[0].removeAttribute(q[1]); return v; }), x = X.serializeToString(ls); all.forEach((q, j) => q[0].setAttribute(q[1], keep[j]));
        const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${CW * SC}" height="${(z - a) * SC}" viewBox="0 0 ${CW} ${z - a}"><foreignObject x="0" y="${-a}" width="${CW}" height="${H + 20}"><body xmlns="http://www.w3.org/1999/xhtml" data-theme="light"><style>${style.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</style><div id="screen-adv">${x}</div></body></foreignObject></svg>`;
        const im = new Image(); im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg); await im.decode();
        const cv = document.createElement('canvas'); cv.width = 1240; cv.height = Math.round(PG * SC); const g = cv.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, cv.width, cv.height); g.drawImage(im, PAD * SC, TOP * SC, CW * SC, (z - a) * SC);
        g.fillStyle = '#b8863b'; g.fillRect(0, 0, 1240, 12); g.font = '400 20px system-ui,sans-serif'; g.fillStyle = '#888'; g.textAlign = 'center'; g.direction = 'ltr'; g.fillText('MathSphere · ' + (i + 1), 620, cv.height - 26); return cv;
      };
      const pages = []; for (let i = 0; i < cuts.length - 1; i++) pages.push(await page(i));
      at.forEach(a => { a.p = Math.max(0, cuts.findIndex((c, i) => a.y >= c - 1 && a.y < cuts[i + 1] - 1)); a.r = a.n.getBoundingClientRect(); });
      // part of a page as a picture; x, y, w, h in lesson pixels
      const crop = (p, x, y, w, h, jpg) => { const cv = document.createElement('canvas'), X0 = Math.max(0, Math.floor((PAD + x) * SC)), Y0 = Math.max(13, Math.floor((TOP + y - cuts[p]) * SC)); cv.width = Math.min(1240 - X0, Math.ceil(w * SC)); cv.height = Math.min(pages[p].height - Y0, Math.ceil(h * SC)); cv.getContext('2d').drawImage(pages[p], -X0, -Y0); return { d: cv.toDataURL(jpg ? 'image/jpeg' : 'image/png', .9), w, h: cv.height / SC, jpg }; };
      return { pages, at, crop, done: () => fr.remove() };
    } catch (e) { fr.remove(); throw e; }
  }

  // drawn mathematics cannot be written as plain text
  const drawn = n => !!n.querySelector('.mx-f,.mx-r,.mx-m,.mx-l,.mx-int,.mx-o,.mx-u.two,svg,img,table') || n.matches('.la,.ls-fig');
  // text of an element as pieces, each with its direction
  const pieces = n => { const w = n.ownerDocument.createTreeWalker(n, 4), o = []; for (let t; (t = w.nextNode());) { const e = t.parentElement, q = e.closest('[dir]'), up = e.closest('sup,.mx-u>.a') ? 'superscript' : e.closest('sub,.mx-u>.b') ? 'subscript' : '', base = n.contains(q) && (q.getAttribute('dir') === 'ltr' || q.getAttribute('dir') === 'auto' && !AR.test(q.textContent)); let l = 0; t.data.split(/([\u2066-\u2069])/).forEach(s => { if (/^[\u2066\u2067\u2068]$/.test(s)) l = s === '\u2066' ? 1 : 2; else if (s === '\u2069') l = 0; else if (s) o.push({ t: s.replace(/\u200c/g, ''), ltr: l === 1 || !l && base, up }); }); if (e !== n && e.matches('.ls-why')) o.push({ t: n.closest('.ls').dir === 'rtl' ? '\u200F   \u200F' : '   ' }); } return o; };
  const text = n => pieces(n).map(p => p.ltr ? '\u200E' + p.t + '\u200E' : p.t).join('').trim();

  async function docx(A, m) {
    const Y = await layout(A, m, true), { zip, enc } = A.xpKit(), esc = s => String(s).replace(/[&<>"]/g, o => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[o]).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, ''), media = [];
    const para = (inner, o) => `<w:p><w:pPr>${o.keep ? '<w:keepNext/>' : ''}${o.shade ? `<w:shd w:val="clear" w:color="auto" w:fill="${o.shade}"/>` : ''}${m.rtl ? '<w:bidi/>' : ''}<w:spacing w:before="${o.before || 0}" w:after="${o.after == null ? 100 : o.after}"/>${o.ind ? `<w:ind w:start="${o.ind}"/>` : ''}${o.center ? '<w:jc w:val="center"/>' : ''}</w:pPr>${inner}</w:p>`;
    const run = (p, o) => { const r = m.rtl && !p.ltr, z = (o.sz || 12) * 2, t = p.ltr && m.rtl ? '\u200E' + p.t + '\u200E' : p.t; return `<w:r><w:rPr><w:rFonts w:ascii="Arial" w:hAnsi="Arial" w:cs="Arial"/>${o.b ? '<w:b/><w:bCs/>' : ''}<w:color w:val="${o.color || '1D1D1F'}"/><w:sz w:val="${z}"/><w:szCs w:val="${z}"/>${p.up ? `<w:vertAlign w:val="${p.up}"/>` : ''}${r ? '<w:rtl/>' : ''}</w:rPr><w:t xml:space="preserve">${esc(t)}</w:t></w:r>`; };
    const pic = (c, alt) => { const i = media.push(c), cx = Math.round(c.w * .75 * 12700 * .98), cy = Math.round(c.h * .75 * 12700 * .98); return `<w:r><w:drawing><wp:inline distT="0" distB="0" distL="0" distR="0"><wp:extent cx="${cx}" cy="${cy}"/><wp:docPr id="${i}" name="p${i}" descr="${esc(alt).slice(0, 250)}"/><a:graphic xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:nvPicPr><pic:cNvPr id="${i}" name="p${i}"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="m${i}"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${cx}" cy="${cy}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r>`; };
    let body = '', step = 0;
    try {
      Y.at.forEach(a => {
        const n = a.n, is = s => n.matches(s); if (is('.ls-kind:not(.f)')) return; if (is('.ls-exq')) step = 0; if (is('.ls-steps>li')) step++;
        if (is('.la,.ls-fig')) { const v = n.querySelector('svg'), lab = n.matches('.la-lab,.la-gallery,.la-fold,.la-sweep,.la-slices') || !v, r = (lab ? n : v).getBoundingClientRect(); body += para(pic(Y.crop(a.p, r.left, r.top, r.width, r.height, !lab), n.textContent.replace(/\s+/g, ' ')), { center: 1, keep: !lab, before: 60 }); if (!lab) { const c = n.querySelector('.la-cap,figcaption'); if (c && c.textContent.trim()) body += para(pieces(c).map(p => run(p, { sz: 10, color: '566072' })).join(''), { center: 1, after: 160 }); } return; }
        const o = is('.xt') ? { sz: 22, b: 1, center: 1, color: '7A5A1E', after: 40 } : is('.xs') ? { sz: 10, center: 1, color: '777777', after: 200 } : is('.ls-h,.adv-h') ? { sz: 16, b: 1, color: '8A6420', keep: 1, before: 200 } : is('.ls-kind') ? { sz: 10, b: 1, color: '8A6420', keep: 1, after: 40 } : is('b') ? { sz: 13, b: 1, color: '8A6420', keep: 1, before: 160, after: 60 } : is('.formula') ? { sz: 13, b: 1, shade: drawn(n) ? '' : 'FBF3DF' } : is('.ls-exq') ? { b: 1, keep: 1 } : is('.ls-steps>li') ? { ind: 300, after: 50 } : is('.ls-a') ? { b: 1, color: '1F8F55' } : is('li') ? { ind: 200, after: 40 } : {};
        const small = is('.ls-exq') && n.querySelector('small'); if (small) { body += para(pieces(small).map(p => run(p, { sz: 10, color: '1F8F55', b: 1 })).join(''), { keep: 1, before: 120, after: 40 }); }
        const list = is('.ls-pq') ? [...n.children] : [small ? n.querySelector('b') : n];
        list.forEach((e, i) => { if (!e || !e.textContent.trim()) return; const q = is('.ls-pq') ? i ? { color: '1F8F55', after: 120, ind: 300 } : { b: 1, after: 40 } : o; if (drawn(e)) { const r = e.getBoundingClientRect(), g = e.ownerDocument.createRange(); g.selectNodeContents(e); const s = g.getBoundingClientRect(), li = is('.ls-steps>li'), x0 = Math.max(0, Math.min(s.left, r.left < s.left && !li ? s.left : s.left) - (li ? 34 : 6)), x1 = Math.min(CW, s.right + (li ? 34 : 6)); body += para(pic(Y.crop(a.p, x0, r.top - 1, x1 - x0, r.height + 2), e.textContent), { ...q, ind: 0 }); } else { const ps = pieces(e); if (is('.ls-kind')) ps.forEach(p => { p.t = p.t.replace(/[\u{1F000}-\u{1FAFF}\u2600-\u27bf\ufe0f]\s*/gu, ''); }); if (is('.ls-steps>li')) ps.unshift({ t: step + ') ' }); else if (n.tagName === 'LI') ps.unshift({ t: '• ' }); body += para(ps.map(p => run(p, q)).join(''), q); } });
      });
    } finally { Y.done(); }
    const bin = u => Uint8Array.from(atob(u.split(',')[1]), c => c.charCodeAt(0)), R = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships', H = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>', P = 'http://schemas.openxmlformats.org/package/2006/';
    const doc = `${H}<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="${R}" xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing"><w:body>${body}<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1000" w:right="1000" w:bottom="1000" w:left="1000" w:header="567" w:footer="567" w:gutter="0"/>${m.rtl ? '<w:bidi/>' : ''}</w:sectPr></w:body></w:document>`;
    return new Blob([zip([{ name: '[Content_Types].xml', data: enc(`${H}<Types xmlns="${P}content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="png" ContentType="image/png"/><Default Extension="jpeg" ContentType="image/jpeg"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>`) },
      { name: '_rels/.rels', data: enc(`${H}<Relationships xmlns="${P}relationships"><Relationship Id="rId1" Type="${R}/officeDocument" Target="word/document.xml"/></Relationships>`) }, { name: 'word/document.xml', data: enc(doc) },
      { name: 'word/_rels/document.xml.rels', data: enc(`${H}<Relationships xmlns="${P}relationships">${media.map((c, i) => `<Relationship Id="m${i + 1}" Type="${R}/image" Target="media/p${i + 1}.${c.jpg ? 'jpeg' : 'png'}"/>`).join('')}</Relationships>`) }, ...media.map((c, i) => ({ name: `word/media/p${i + 1}.${c.jpg ? 'jpeg' : 'png'}`, data: bin(c.d) }))])], { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' });
  }

  async function pptx(A, m) {
    await A.loadPptx(); const Y = await layout(A, m, true), S = new window.PptxGenJS(); S.layout = 'LAYOUT_WIDE'; S.rtlMode = !!m.rtl;
    const th = A.pptTheme; let k; A.pptTheme = () => ({ BG: 'FFFFFF', BG2: 'F5F8FC', ACC: 'B8863B', INK: '1B2433', MUT: '566072', ACCI: 'FFFFFF', OK: '1F7A49', CARD: 'FBF3DF', LINE: 'E3CF9F' }); try { k = A.pptKit(S, !!m.rtl); } finally { A.pptTheme = th; }
    const out = [], full = 12.1, u = full / CW, tall = 6.1 / u, box = { x: .6, y: 1.75 };
    let head = '', chip = '', G = [];
    // the words already carry their directions: no second pass over them
    const put = (s, t, o) => s.addText((Array.isArray(t) ? t : [t]).map((x, i, l) => ({ text: x, options: { breakLine: i < l.length - 1, rtlMode: !!m.rtl, align: o.align || k.base.align } })), { ...k.base, fit: 'shrink', ...o }), top = (s, h) => h && put(s, h, { x: .6, y: 1.02, w: 12.1, h: .7, fontSize: 28, bold: true, valign: 'middle' });
    const lines = g => g.map(a => (a.n.matches('.ls-steps>li') ? a.i + ') ' : a.n.tagName === 'LI' ? '• ' : '') + text(a.n));
    const flush = () => {
      if (!G.length) return; const g = G, h = head, c = chip; G = [];
      out.push(s => { k.chip(s, c); top(s, h); if (g.some(a => drawn(a.n) || a.n.matches('.formula,.ls-pq,.ls-exq,.ls-a,.ls-steps>li'))) { const y = g[0].y - 3, b = g[g.length - 1].b + 3, p = Y.crop(g[0].p, 0, y, CW, b - y), H = (b - y) * u, f = Math.min(1, 5.1 / H); s.addImage({ data: p.d, x: box.x + full * (1 - f) / 2, y: box.y, w: full * f, h: H * f, altText: g.map(a => a.n.textContent).join(' ').replace(/[<>&"]/g, ' ').slice(0, 250) }); } else put(s, lines(g), { x: .8, y: 1.9, w: 11.7, h: 5, fontSize: 24, paraSpaceAfter: 12, lineSpacingMultiple: 1.15 }); });
    };
    const add = a => { if (G.length && (G[0].p !== a.p || a.b - G[0].y > tall)) { const last = G[G.length - 1]; if (last.n.matches('.ls-exq') && G.length > 1) { G.pop(); flush(); if (last.p === a.p) G.push(last); } else flush(); } G.push(a); };
    let st = 0; const KIND = { p: m.L.exp, f: m.L.rule };
    Y.at.forEach(a => {
      const n = a.n, is = s => n.matches(s); if (is('.xt,.xs')) return;
      if (is('.ls-h,.adv-h')) { flush(); head = text(n); chip = is('.adv-h') ? m.rtl ? 'تمارين' : 'Exercises' : KIND.p; if (is('.adv-h')) head = head.replace(/^\P{L}+/u, ''); return; }
      if (is('.ls-goals>b,.ls-mist>b,.ls-sum>b')) { flush(); head = n.textContent; chip = 'MathSphere'; return; }
      if (is('.ls-kind')) { if (is('.f')) { flush(); chip = KIND.f; } return; }
      if (is('.la,.ls-fig')) {
        flush(); const v = n.querySelector('svg'), photo = v && n.matches('.la-photo,.ls-fig'), r = (photo ? v : n).getBoundingClientRect(), cap = photo && n.querySelector('.la-cap,figcaption'), h = head;
        const c = Y.crop(a.p, r.left, r.top, r.width, r.height, photo), hi = photo ? 4.2 : 5.1, f = Math.min(9 / r.width, hi / r.height), w = r.width * f; out.push(s => { k.chip(s, photo ? m.rtl ? 'رسم' : 'Picture' : m.rtl ? 'نشاط' : 'Activity'); top(s, h); s.addImage({ data: c.d, x: (13.33 - w) / 2, y: box.y, w, h: r.height * f, altText: n.textContent.replace(/[<>&"]/g, ' ').slice(0, 250) }); if (cap && cap.textContent.trim()) put(s, text(cap), { align: 'center', valign: 'middle', x: 1, y: 6.02, w: 11.33, h: .9, fontSize: 18, color: k.C.MUT }); }); return;
      }
      if (is('.ls-exq')) { flush(); st = 0; chip = m.L.ex; } if (is('.ls-steps>li')) a.i = ++st; if (is('.formula') && chip !== KIND.f) chip = KIND.f;
      add(a);
    });
    flush(); Y.done(); k.cover(m.title, m.sub || ''); out.forEach((f, i) => { const s = S.addSlide(); k.frame(s, i, out.length); f(s); }); return S.write({ outputType: 'blob' });
  }

  async function pdf(A, m) { const Y = await layout(A, m); Y.done(); return A.xpKit().pdf(Y.pages); }
  window.MWExp = { make: (A, kind, m) => ({ pdf, docx, pptx })[kind](A, m) };
})();
