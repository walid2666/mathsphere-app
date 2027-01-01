/* Drawn maths for AI solutions: stacked fractions, a root whose bar covers its number, raised and lowered text, vectors.
   A problem written in Arabic symbols (س، جتا، ٣٢١) is laid out from right to left, exactly as on the exam paper; a problem in
   Latin letters keeps running from left to right. One reader (parse) feeds the screen (dom) and the pages for PDF, Word and
   sharing (lines, draw). Must parse on Chromium 80. */
(function () {
  'use strict';
  const AR = '\u0621-\u064A\u066E-\u06D3\u0640', DG = '0-9\u0660-\u0669', MK = '\u0300-\u036f\u20d0-\u20ff', HK = '\u064B-\u0652\u0670';
  const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻⁽⁾ⁿˣ', SUPT = '0123456789+−()nx', SUB = '₀₁₂₃₄₅₆₇₈₉₊₋ₙ', SUBT = '0123456789+−n';
  const VF = { '½': '1/2', '⅓': '1/3', '⅔': '2/3', '¼': '1/4', '¾': '3/4', '⅕': '1/5', '⅖': '2/5', '⅗': '3/5', '⅘': '4/5', '⅙': '1/6', '⅚': '5/6', '⅛': '1/8', '⅜': '3/8', '⅝': '5/8', '⅞': '7/8' };
  const FN = /^(جا|جتا|ظا|قا|قتا|ظتا|لو|نه[ـ]*ا|sin|cos|tan|sec|csc|cot|log|ln|lim|exp)$/;
  const UN = /^(م|كم|سم|مم|جم|كجم|نيوتن|جول|m|km|cm|mm|kg|g|N|J)$/, UD = /^(ث|ثانية|ساعة|دقيقة|س|لتر|سم|م|s|h|min|L|m|cm)$/;
  // the marks inside a number written in ٠-٩: ٫ for the decimal point, ٬ between thousands. Digits are never moved. "١,٢٥٠" alone could be either, so its mark stays as written
  const num = t => String(t).replace(/([([{⟨]\s*[−-]?)?([٠-٩]+(?:[.,][٠-٩]+)+)/g, (m, a, n) => {
    const p = n.split(/[.,]/), dot = n.lastIndexOf('.'), com = (n.match(/,/g) || []).length, dots = (n.match(/\./g) || []).length, th = p[0].length < 4 && p[0][0] !== '٠' && n.split('.')[0].split(',').slice(1).every(g => g.length === 3);
    if (dots > 1 || dots && com && (n.lastIndexOf(',') > dot || !th) || com > 1 && !th) return m; // a list, or not a number we know
    if (com === 1 && !dots && th) return m;
    return (a || '') + (com > 1 || com && dots ? n.replace(/,/g, '٬') : n.replace(/,/g, '٫')).replace(/\./g, '٫'); });
  const ad = s => num(String(s).replace(/[0-9]/g, d => '٠١٢٣٤٥٦٧٨٩'[d]).replace(/%/g, '٪'));
  const nobr = s => String(s || '').replace(/(^|[\s(])(?:[أابجده]|جـ|هـ|[a-eA-E])\s?\)/g, '$1 ').replace(/https?:\S+/g, '');

  // is this problem written in Arabic symbols?
  const LET = new RegExp('(^|[^' + AR + HK + '])(جا|جتا|ظا|قا|قتا|ظتا|لو|نه[ـ]*ا|[' + AR + ']ـ?)(?=[\\s' + DG + '²³⁴^_()=+−×،,.⃗′″]|$)');
  // The letters of the MATHS decide direction and digits, not the words around it: x, y, e → left to right with 0-9 (Saudi, Kuwaiti, UAE secondary books, language schools); س، ص → right to left
  const itemNo = s => s.replace(/(^|[\s:؛،.])\(?[0-9٠-٩]{1,2}\s?\)(?=\s)/g, '$1 ').replace(/(السؤال|المطلوب|سؤال|مسألة|تمرين|مثال)\s*[0-9٠-٩]+/g, '$1').replace(/[\[(]\s*[0-9٠-٩]+\s*(درج|نقاط|نقط|علام)[^\])]*[\])]/g, ' ');
  const cnt = (s, re) => (s.match(re) || []).length;
  function latin(t) { // more Latin maths than Arabic maths in this text?
    const s = itemNo(nobr(t)).replace(/([0-9٠-٩]\s?)(?:km|cm|mm|kg|m|g|s|h|N|J|L|m\/s|km\/h|كم|سم|مم|م|جم|كجم|ث|س|م\/ث|كم\/س)(?![A-Za-z\u0621-\u064A(=])(?!\s?[=+−-])/g, '$1');
    const l = cnt(s, /[A-Za-z]+/g); if (!l) return false;
    return l > cnt(s.replace(/(^|\s)و(?=\s)/g, ' '), new RegExp(LET.source, 'g'));
  }
  function rtl(p) { const s = itemNo(nobr(p)); if (latin(p)) return false; if (/[٠-٩]/.test(s)) return true; return /[\u0621-\u064A]/.test(s) && !/[A-Za-z]/.test(s) && LET.test(s.replace(/(^|\s)و(?=\s)/g, ' ')); }

  // a problem in words only ("أوجد مساحة المربع") says nothing about the notation: then its solution decides
  const every = e => (e.steps || []).concat(...(e.cases || []).map(c => c.steps || [])); // the steps before the cases and those of every case
  const extra = (e, f) => { const g = (o, L) => o && L.forEach(k => { if (typeof o[k] === 'string') o[k] = f(o[k]); }); const row = r => { g(r, ['n', 'v']); (r.rows || []).forEach(q => g(q, ['n', 'v'])); }; g(e.warn, ['t', 'a']); g(e, ['base']); (e.cases || []).forEach(c => { g(c, ['title', 'say', 'note']); (c.res || []).forEach(row); }); (e.items || []).forEach(row); };
  const uw = t => t.split('\n').some(x => !/[A-Za-z]/.test(x) && /[0-9٠-٩][^\n]*[=≈]\s*[−-]?[0-9٠-٩][0-9٠-٩.,٫٬\s\/½¼¾]*[\u0621-\u064A][\u0621-\u0652]+[^=≈\n]*$/.test(x)); // a sum that ends in a number and its unit in words
  function rtlOf(e) {
    const p = nobr(e.problem || e.q); if (rtl(p)) return true; if (!/[\u0621-\u064A]/.test(p)) return false;
    const m = every(e).map(x => x.m || '').concat(e.answer || '').join(' '); return !/[A-Za-z]/.test(m.replace(/(sin|cos|tan|sec|csc|cot|ln|log|lim)/g, '')) && (!/[A-Za-z]/.test(p) && rtl(m) || uw(m)); // sums with units in words (3 × 15 = 45 مترًا) are read from the right, like those with م or سم
  }
  const indOf = e => { const p = itemNo(nobr(e.problem || e.q)); return /[٠-٩]/.test(p) || !/[0-9]/.test(p) && /[٠-٩]/.test(every(e).map(x => x.m || '').join('')); };
  // a sheet with Latin maths and 0-9 whose questions are only NUMBERED ١) ٢) ٣): one kind of digits everywhere, 0-9
  function west(e) {
    const p = String(e.problem || e.q || ''); if (!latin(p) || /[٠-٩]/.test(itemNo(nobr(p)))) return;
    const f = t => t.replace(/(\d|[٠-٩])[,٫](?=[٠-٩]{1,2}(?![٠-٩]))/g, (m, a, i, z) => /[(\[{]\s*[−-]?[٠-٩]+$/.test(z.slice(0, i + 1)) && m[1] === ',' ? m : a + '.').replace(/٫/g, '.').replace(/٬/g, ',').replace(/٪/g, '%').replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d));
    ['problem', 'q', 'answer', 'given', 'required', 'construction'].forEach(k => { if (typeof e[k] === 'string') e[k] = f(e[k]); }); every(e).forEach(x => { if (x.t) x.t = f(x.t); if (x.m) x.m = f(x.m); }); extra(e, f);
  }
  // ---------- reader: text → nodes. k: t text · s space · f fraction · r root · u raised/lowered · g brackets · o arrow or bar over · l limit
  const RT = new RegExp('^[' + AR + ']+[' + AR + HK + MK + ']*'), RL = new RegExp('^[A-Za-z\u0370-\u03ff][' + MK + ']*(?:[A-Za-z][' + MK + ']*)*'), RN = new RegExp('^[' + DG + ']+(?::\u2060[' + DG + ']{2}|[.٫,٬،][' + DG + ']+)*'); // 12:47 on a clock (marked in clock) is one number, a ratio 2:10 is not
  // ٩,٨ and ٩٫٨ and ١٬٢٥٠ are ONE number and are never turned round; (2,5) and {1,2,3} are lists: a space after the comma keeps their items apart
  const TH = new RegExp('^[' + DG + ']{1,3}(?:[,٬][' + DG + ']{3})+(?:[.٫][' + DG + ']+)?$'), CM = new RegExp('([([{⟨]\\s*[−-]?)?([' + DG + ']+(?:[,،][' + DG + ']+)+)(?=(\\s*[)\\]}⟩])?)', 'g');
  const commas = t => t.replace(CM, (m, a, n, b, i, z) => { const k = n.split(/[,،]/).length - 1, list = !TH.test(n) && (k > 1 || a && b && !/^[0٠],/.test(n) && (/،/.test(n) || /^[0-9]/.test(n) && !/[√∛∜^_×÷+−*/-]\s*$/.test(z.slice(0, i)) && !/^\s*[²³^×÷*/]/.test(z.slice(i + m.length + b.length)))); return (a || '') + (list ? n.replace(/[,،]/g, '$& ') : num(n)); });
  let ind = false; // ٣٢١ digits, also in the small raised and lowered numbers
  const FNB = /^(جا|جتا|ظا|قا|قتا|ظتا|لو|sin|cos|tan|sec|csc|cot|log|ln)(_[^\s_^/]+|\^[^\s_^/(]+|[²³])? (?=\S)/;
  const sgf = t => window.MWTx && MWTx.segs ? MWTx.segs(t, (n, b, d) => (/[ \u00a0△∠Δ|]/.test(n) ? '(' + n + ')' : n) + '/' + (/[ \u00a0△∠Δ|]/.test(d) ? '(' + d + ')' : d)) : t; // a segment stays whole above or below the bar
  const UW = /^(?:سم|مم|كم|دسم|م|نيوتن|داين|جم|كجم|ث|cm|mm|km|m|N|kg|g|s)[²³]?(?![\u0621-\u0652A-Za-z])/;
  // «د⃡هـ⃡»: the sign of a line on each letter is the sign over both; the letters of the page have no picture for it
  const over2 = t => /\u20e1/.test(t) ? t.replace(/([\u0621-\u064A]ـ?|[A-Z])\u20e1(ـ?)[\s\u00a0]?([\u0621-\u064A]ـ?|[A-Z])\u20e1(ـ?)/g, (m, a, b, c, d) => a + b + (/[A-Z]/.test(a) ? '' : ' ') + c + d + '↔').replace(/(?<![A-Za-z\u0621-\u0652ـ])([\u0621-\u064A]ـ?|[A-Z])[\s\u00a0]?([\u0621-\u064A]ـ?|[A-Z])\u20e1(ـ?)/g, (m, a, b, c) => a + (/[A-Z]/.test(a) ? '' : ' ') + b + c + '↔').replace(/\u20e1/g, '') : t;
  const LINE = /^(?:((?:[\u0621-\u064A]ـ?\s?){2}|[A-Z]{2})(?<!\s)\s?↔|([\u0621-\u064A]ـ?\ue000[\u0621-\u064A]ـ?)\u20d7)/;
  function parse(src) {
    const aq = /[٠-٩]/.test(src) || !/[0-9A-Za-z]/.test(src) && /(^|[^\u0621-\u0652])[\u0621-\u064A](?![\u0621-\u0652])/.test(src); // ½ beside ك ع² is ١/٢
    let s = commas(sgf(over2(String(src)))).replace(/[½⅓⅔¼¾⅕⅖⅗⅘⅙⅚⅛⅜⅝⅞]/g, (c, i, z) => (new RegExp('[' + DG + ']').test(z[i - 1] || '') ? ' ' : '') + (aq ? VF[c].replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]) : VF[c]))
      .replace(/(^|[^\u0621-\u064A])([دء])\s([سصعن])\s?\/\s?\2\s([سصعن])(?![\u0621-\u064A])/g, '$1$2$3/$2$4') /* د ص/د س is one fraction */.replace(/[\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g, '').replace(/([\u0621-\u064A]ـ?)\u00a0(?=[\u0621-\u064A]ـ?\u20d7)/g, '$1\ue000').replace(/\u00a0/g, ' ')
      .replace(/(^|[^\u0621-\u064A])([دقرو])\s?\/\/\s?(?=\()/g, '$1$2″').replace(/(^|[^\u0621-\u064A])د\s?\/\s?(?=\([^()]{1,3}\))/g, '$1د′').replace(/(^|[^\u0621-\u064A])د\/\//g, '$1د″')
      .replace(/(^|[^\u0621-\u064A\u0640\u064B-\u0652_^])([ثحعكجف])(?=[0-9٠-٩]{1,2}(?![0-9٠-٩]))/g, '$1$2_') // ث١ is ث with a small lowered ١
      .replace(/\s+(?=°)/g, '').replace(/-/g, '−').replace(/'/g, '′').replace(/′′/g, '″');
    s = s.replace(/(°\s?[0-9٠-٩]{1,2}\s?)(?:'|’)(\s?[0-9٠-٩]{1,2}(?:[.٫][0-9٠-٩]+)?\s?)(?:''|"|”)/g, '$1′$2″').replace(/(°\s?[0-9٠-٩]{1,2}(?:[.٫][0-9٠-٩]+)?\s?)(?:'|’)(?!['’])/g, '$1′'); // minutes and seconds have their own signs
    s = s.replace(/(^|[^\u0621-\u064A\u0640\u064B-\u0652_^0-9٠-٩\s]\s*|[^\u0621-\u064A\u0640\u064B-\u0652_^0-9٠-٩]\s?)([رقنمطشلضت])(?=[1-9١-٩](?![0-9٠-٩.,٫²³]))/g, (m, a, b, at, z) => b === 'م' && /[0-9٠-٩]\s*$/.test(z.slice(0, at) + a) ? m : a + b + '_') // ر١ is ر with a small lowered ١, never ر × ١
      .replace(/(^|[^\u0621-\u064A])((?:سم|مم|كم|دسم)|(?<=[0-9٠-٩)]\s?)م)\^?([23٢٣])(?![0-9٠-٩])/g, (m, a, u, d) => a + u + (/[2٢]/.test(d) ? '²' : '³')).replace(/([0-9٠-٩])(?=(?:سم|مم|كم|نيوتن|داين|ث\.كجم|cm|mm|km)(?![\u0621-\u064AA-Za-z]))/g, '$1 '); // ٥سم → ٥ سم, سم٢ → سم²
    let i = 0; const D = ind ? ad : x => x;
    const close = (a, o, c) => { let n = 0; for (let j = a; j < s.length; j++) { if (s[j] === o) n++; else if (s[j] === c && !--n) return j; } return -1; };
    const sub = t => { const S = s, I = i; const r = parse(t); s = S; i = I; return r; };
    const strip = l => l.length === 1 && l[0].k === 'g' && !l[0].o ? l[0].x : l;
    function arg() { // what stands after ^ _ √
      const c = s[i];
      if (c === '(' || c === '{') { const e = close(i, c, c === '(' ? ')' : '}'); if (e > 0) { const r = sub(s.slice(i + 1, e)); i = e + 1; return r; } }
      const sg = c === '−' || c === '+' ? (i++, c) : '', m = RN.exec(s.slice(i)) || /^[∞π]/.exec(s.slice(i)) || RL.exec(s.slice(i)) || RT.exec(s.slice(i));
      if (!m) return sg ? [{ k: 't', t: sg }] : [];
      i += m[0].length; const r = letters(m[0]); return sg ? [{ k: 't', t: sg }].concat(r) : r;
    }
    function letters(w) {
      if (!new RegExp('[' + MK + ']').test(w)) return [{ k: 't', t: w }];
      const out = []; const re = new RegExp('([^' + MK + ']*)([^' + MK + '])([' + MK + ']+)|([^' + MK + ']+)', 'g'); let m;
      while ((m = re.exec(w))) { if (m[4]) { out.push({ k: 't', t: m[4] }); continue; } if (/[\u20d6\u20d7\u0304\u0305]/.test(m[3])) out.push({ k: 'o', bar: !/[\u20d6\u20d7]/.test(m[3]), x: [{ k: 't', t: m[1] + m[2] }] }); else out.push({ k: 't', t: m[0] }); }
      return out;
    }
    function one() { // one thing with its raised and lowered marks
      const c = s[i], r = s.slice(i), i0 = i; let n, m;
      if ((m = LINE.exec(r)) && !/[A-Za-z\u0621-\u0652ـ]$/.test(s.slice(0, i))) { i += m[0].length; return [{ k: 'o', lr: m[1] ? 1 : 0, x: [{ k: 't', t: (m[1] || m[2]).replace(/[\s\ue000]+/g, '\u00a0') }] }]; } // «أ جـ↔» is the line through two points, «ب أ⃗» (hard space) the vector between them: the sign stands over both
      if (/[√∛∜]/.test(c)) { i++; while (s[i] === ' ') i++; n = [{ k: 'r', c, x: arg() }]; }
      else if ((m = /^(lim|نه[ـ]*ا)\s?_?([({])/.exec(r)) && (() => { const a = i + m[0].length - 1, e = close(a, m[2], m[2] === '(' ? ')' : '}'); return e > 0 && /[→←]/.test(s.slice(a, e)); })()) { const a = i + m[0].length - 1, e = close(a, m[2], m[2] === '(' ? ')' : '}'); n = [{ k: 'l', t: m[1], x: sub(s.slice(a + 1, e)) }]; i = e + 1; }
      else if (c === '^' && (m = /^\^(\([^()]*\)|[^\s()^_]{1,3}?)\s?(?=(ق|ل|C|P)\s?_)/.exec(r))) { // combinations and permutations: one unit
        const w = m[2], h = m[1][0] === '(' ? sub(m[1].slice(1, -1)) : [{ k: 't', t: m[1] }]; i += m[0].length + 1; while (s[i] === ' ') i++; n = [{ k: 'u', u: h, l: null, pre: 1 }, { k: 't', t: w }];
      }
      else if ((c === '[' || c === '|') && (() => { const e = c === '[' ? close(i, '[', ']') : s.indexOf('|', i + 1); return e > 0 && /[;؛]/.test(s.slice(i, e)); })()) { // [٢ ، ١ ؛ ٣ ، ٤] is a matrix, |…| a determinant
        const e = c === '[' ? close(i, '[', ']') : s.indexOf('|', i + 1);
        n = [{ k: 'm', d: c === '|', x: s.slice(i + 1, e).split(/[;؛]/).map(q => { const o = ['']; let z = 0; for (const h of q.trim()) { if (h === '(') z++; if (h === ')') z--; if (!z && /[،,]/.test(h)) o.push(''); else o[o.length - 1] += h; } return (o.length < 2 ? q.trim().split(/\s+/) : o).map(y => sub(y.trim())); }) }]; i = e + 1;
      }
      else if (c === '|' && (() => { const e = s.indexOf('|', i + 1), q = s.slice(i + 1, e); return e > i + 1 && !/^\s|\s$|[=≤≥<>]/.test(q) && !/[|)\]]/.test(s[i - 1] || ''); })()) { const e = s.indexOf('|', i + 1); n = [{ k: 'g', o: '|', c: '|', x: sub(s.slice(i + 1, e)) }]; i = e + 1; } // |٤ − نق| is one thing, also over a fraction bar
      else if (c === '(') { const e = close(i, '(', ')'); if (e < 0) { i++; n = [{ k: 't', t: c }]; } else { n = [{ k: 'g', x: sub(s.slice(i + 1, e)) }]; i = e + 1; } }
      else if ((m = RN.exec(r))) { n = [{ k: 't', t: m[0], n: 1 }]; i += m[0].length; }
      else if ((m = RL.exec(r) || RT.exec(r))) { n = letters(m[0]); i += m[0].length; }
      else if (SUP.indexOf(c) >= 0 || SUB.indexOf(c) >= 0 || c === '^' || c === '_') n = [];
      else { const e = /^[\ud800-\udbff][\udc00-\udfff]/.test(r) ? r.slice(0, 2) : c; i += e.length; n = [{ k: 't', t: e, p: 1 }]; } // an emoji is two units, never half of one
      let up = '', lo = '', u = null, l = null;
      for (;;) {
        const h = s[i]; if (!h) break;
        if (SUP.indexOf(h) >= 0) { up += SUPT[SUP.indexOf(h)]; i++; continue; }
        if (SUB.indexOf(h) >= 0) { lo += SUBT[SUB.indexOf(h)]; i++; continue; }
        if (h === '^' && !u) { i++; u = arg(); continue; }
        if (h === '_' && !l) { i++; l = arg(); continue; }
        if (h === '′' || h === '″') { n.push({ k: 't', t: h }); i++; continue; }
        break;
      }
      if (up) u = [{ k: 't', t: D(up) }]; if (lo) l = [{ k: 't', t: D(lo) }];
      if (c === '∑' && l) n = [{ k: 'l', t: c, x: l, up: u }];
      else if (u || l) n.push({ k: 'u', u, l });
      else if (n.length === 1 && n[0].k === 'g' && !n[0].o && n[0].x.length === 1 && n[0].x[0].k === 'f') { // (١/٢)س needs no brackets; د(١/٢) and ٣(١/٢) do
        const b = s.slice(0, i0).replace(/\s+$/, ''); if (!b || /[=+−×÷∴∵⇒،,:<>≤≥[]$/.test(b)) n = n[0].x;
      }
      return n;
    }
    const bad = l => !l.length || l.some(n => n.k === 't' && (n.p && !/[|∞°!%٪]/.test(n.t) || new RegExp('^[' + AR + HK + ']{3,}$|^[A-Za-z]{3,}$').test(n.t) && !FN.test(n.t)));
    const txt = l => l.map(n => n.k === 'm' ? '[' : n.t || (n.x ? txt(n.x) : '')).join('');
    const out = []; let run = [];
    const flush = () => { for (const n of run) out.push(n); run = []; };
    while (i < s.length) {
      if (/\s/.test(s[i])) { const j = i; while (/\s/.test(s[i] || '')) i++; if (s[i] === '/' && s[i + 1] !== '/' && !bad(run)) continue; const g = /[°′]$/.test(s.slice(0, j)) && /^[0-9٠-٩]+(?:[.٫][0-9٠-٩]+)?\s?[′″]/.test(s.slice(i)) || /[0-9٠-٩]$/.test(s.slice(0, j)) && UW.test(s.slice(i)); flush(); out.push(g ? { k: 's', g: 1 } : { k: 's' }); continue; } // ٥٨° ٢٥′ and ٧ سم never part at the end of a line
      if (s[i] === '/' && !bad(run)) {
        // a sign or a bracket before the numerator is not part of it
        const save = i; i++; while (s[i] === ' ') i++;
        // جتا س/جا س is (جتا س)/(جا س); جتا π/٣ is جتا(π/٣); جتا س/٢ could be either, so it stays on one line as written
        const L0 = out.length, sp1 = L0 && out[L0 - 1].k === 's' ? 1 : 0, u1 = sp1 && (out[L0 - 2] || {}).k === 'u' ? 1 : 0, f0 = out[L0 - 1 - sp1 - u1], fn = sp1 && f0 && f0.k === 't' && FN.test(f0.t), fd = FNB.exec(s.slice(i));
        if (fn && fd) run = out.splice(L0 - 2 - u1).concat(run);
        else if (fn && !(/π|°/.test(txt(run)) || run.every(n => n.n) && /^[٠-٩0-9]/.test(s.slice(i)))) { i = save + 1; run.push({ k: 't', t: '/', p: 1 }); flush(); continue; }
        const BB = run.length === 1 && run[0].k === 'g', sg = s[i] === '−' ? (i++, [{ k: 't', t: '−', p: 1 }]) : []; let d = [];
        if (fd) { d = one(); while (s[i] === ' ') i++; d.push({ k: 's' }); if (s[i] === '−') { i++; d.push({ k: 't', t: '−' }); } }
        while (i < s.length && !/[\s/]/.test(s[i])) { if (!fd && d.length && (BB && d.length === 1 && d[0].k === 'g' && /[(A-Za-z\u0621-\u064Aπθ√]/.test(s[i]) || s[i] === '(' && d.every(q => q.n || q.k === 't' && /^[0-9٠-٩.٫]+$/.test(q.t)))) break; /* (1)/(2)(10) and 1/2(10) are one half times ten */ const at = i, n = one(); if (bad(n) || n[0].t === '|' && d.length && !d.some(q => q.t === '|')) { i = at; break; } d = d.concat(n); }
        if (!d.length || UN.test(txt(run)) && !(/^(?:م|m)$/.test(txt(run)) && /^س/.test(txt(d)) && !/[0-9٠-٩]\s*$/.test(s.slice(0, save).replace(/\s*(?:م|m)$/, ''))) && UD.test(txt(d).replace(/[²³]/g, ''))) { i = save + 1; run.push({ k: 't', t: '/', p: 1 }); flush(); continue; }
        run = [{ k: 'f', n: strip(run), d: strip(sg.concat(d)) }]; continue;
      }
      const at = i, n = one(); if (i === at) { i++; continue; }
      if (bad(n)) { flush(); for (const q of n) out.push(q); } else run = run.concat(n);
    }
    flush(); return seg(out);
  }
  // أ̅ ب̅ is one bar over the whole segment, not two short ones
  const seg = l => { const b = n => n && n.k === 'o' && n.bar && n.x.length === 1 && n.x[0].k === 't' && /^([\u0621-\u064A]ـ?|[A-Z])$/.test(n.x[0].t);
    for (let j = 0; j < l.length; j++) while (b(l[j]) || l[j].seg) { const q = l[j + 1] && l[j + 1].k === 's' ? 2 : 1; if (!b(l[j + q]) || (l[j].seg || 0) > 1) break; l[j] = { k: 'o', bar: true, seg: (l[j].seg || 1) + 1, x: l[j].x.concat(q > 1 ? { k: 's' } : [], l[j + q].x) }; l.splice(j + 1, q); }
    return l; };
  const tall = l => l.some(n => n.k === 'i' && (n.u || n.l) || n.k === 'f' || n.k === 'l' || n.k === 'm' || n.k === 'r' && tall(n.x) || n.k === 'g' && tall(n.x) || n.k === 'o' && tall(n.x));
  const len = l => l.reduce((a, n) => a + (n.k === 'm' ? n.x[0].reduce((b, y) => b + len(y) + 1, 0) : n.t ? n.t.length : n.x ? len(n.x) + 2 : n.k === 'f' ? Math.max(len(n.n), len(n.d)) : 1), 0);
  // what stays together: everything between two spaces, and a sign with the number after it
  const SMALL = /^(?:في|فى|من|عن|على|إلى|الى|أن|إن|ان|أو|او|ثم|مع|هو|هي|ما|لا|لم|لن|قد|كل|أي|اي|بل|كم|إذا|إذن|بعد|قبل|بين|تحت|فوق|عند|حيث|كما|لكن|له|لها|به|بها|نصف|ربع|ثلث|رسم|طول|سم|كم|مم|هذا)$/; // words, not names of points: «و هـ على» is «و هـ» and then a word
  function words(l) { const o = [[]]; l.forEach(n => { if (n.k === 's' && !n.g) { if (o[o.length - 1].length) o.push([]); } else o[o.length - 1].push(n); }); if (!o[o.length - 1].length) o.pop();
    for (let j = o.length - 2; j >= 0; j--) if (o[j].length === 1 && /^[=≈≠<>≤≥+−×÷∴∵]$/.test(o[j][0].t || '')) o.splice(j, 2, o[j].concat({ k: 's' }, o[j + 1]));
    const lt = q => q.filter(n => n.k !== 's').length < 5 && q.every(n => n.k === 't' && !n.p && /^[A-Za-z\u0370-\u03ff\u0621-\u0652]{1,4}$/.test(n.t) && n.t.replace(/[ـ\u064B-\u0652]/g, '').length < 4 && !SMALL.test(n.t) || n.k === 'o' || n.k === 'u' || n.k === 's'), en1 = q => { let i = q.length; while (i && q[i - 1].k !== 's') i--; return q.slice(i); };
    for (let j = o.length - 2; j >= 0; j--) if (lt(o[j + 1]) && lt(en1(o[j]))) o.splice(j, 2, o[j].concat({ k: 's' }, o[j + 1])); return o; }

  // ---------- the parts of one line: prose and maths. In Latin notation the app's own splitter finds the maths inside Arabic prose
  const wa = t => t.replace(/(^|[\s،,؛(])و(?=[−-]?[0-9A-Za-z√])/g, '$1و '); // «و26 < 27»: the joined و took the number out of its formula and the rest was read backwards
  function parts(t, r) {
    t = String(t); if (!r && uw(t)) r = true; if (r && latin(t)) r = false; // one line of Latin maths inside an Arabic solution
    if (r || !/[\u0621-\u064A]/.test(t) || !window.MWSeg) return [{ r: !!r, l: parse(t) }];
    const Q = MWSeg(wa(t)).map(q => ({ ltr: q.ltr, s: q.s })); Q.forEach((q, i) => { const m = q.ltr && Q[i + 1] && !Q[i + 1].ltr && /^([^]*\S)\s*(⟹|⇒|→)\s*$/.exec(q.s); if (m) { q.s = m[1]; Q[i + 1].s = ' ' + (m[2] === '→' ? '←' : '⟸') + ' ' + Q[i + 1].s.replace(/^\s+/, ''); } }); // the arrow between a formula and Arabic words points the way the line is read
    return Q.map(q => q.ltr ? { r: false, l: parse(q.s), in: 1 } : { raw: q.s });
  }
  // «أ)» names a choice only outside brackets: in «جتا(∠أ و ب) = (و ب)/(و أ)» the letters are points
  const within = (z, i) => { let d = 0; for (const c of z.slice(z.lastIndexOf('\n', i - 1) + 1, i)) d = c === '(' ? d + 1 : c === ')' && d ? d - 1 : d; return d > 0; };
  const choice = (z, l) => [...z.matchAll(new RegExp('(?:^|\\s)\\(?[' + l + ']\\)\\s', 'g'))].some(m => !within(z, m.index + 1));
  // a problem with choices: every choice on its own line
  const rows = t => String(t == null ? '' : t).replace(/^المطلوب:\s*(?=المعطيات)/, '').replace(/\s*\n\s*/g, '\n').replace(/[ \t]*[،,؛;]?[ \t]+(?=\(?[2-9٢-٩]\)\s)/g, (m, i, z) => /^\s*∴?\s*\(?[1١]\)\s/.test(z) ? '\n' : m).replace(/[ \t]*[.،,؛;]?[ \t]+(?=(?:و)?(?:المطلوب|Part|Partie|Parte)\s?[2-9٢-٩]\s?[:：])/g, (m, i, z) => /(?:المطلوب|Part|Partie|Parte)\s?[1١]\s?[:：]/.test(z.slice(0, i)) ? '\n' : m).replace(/(?<!الاختيار|Choice|Choix|Opción|Alternativa)[ \t؛;]+(?=\(?(?:أ|ا|ب|ج|جـ|د|هـ|[a-eA-E])\)\s)/g, (m, i, z) => !within(z, i) && choice(z, 'أاaA') && choice(z, 'بbB') ? '\n' : m).split('\n').filter(x => x.trim());

  // what the offline solver writes on one line of a keyboard: (a) ÷ (b) is a fraction, ∫ [0 , 1] has limits, and values far apart are separate results
  const sm = (t, m) => /^[−-]?[0-9]+$/.test(t) ? t.replace(/./g, h => m[/[0-9]/.test(h) ? h : 10]) : null;
  // the final answer: every result on its own line under the part it answers, what it is said in words, and a condition as a separate note
  // «المطلوب الأول» in an Arabic solution, "Part 1" in an English one: the headings speak the language of the solution, whatever letters its maths uses
  const NTH = ['', 'الأول', 'الثاني', 'الثالث', 'الرابع', 'الخامس', 'السادس', 'السابع', 'الثامن', 'التاسع', 'العاشر', 'الحادي عشر', 'الثاني عشر', 'الثالث عشر', 'الرابع عشر', 'الخامس عشر', 'السادس عشر', 'السابع عشر', 'الثامن عشر', 'التاسع عشر', 'العشرون'], PW = { en: 'Part ', fr: 'Partie ', es: 'Parte ', pt: 'Parte ' };
  const HD = /^\s*(المطلوب|Part|Partie|Parte|Apartado)\s+\(?([0-9٠-٩]{1,2}|[أ-ي]ـ?|[a-hA-H])\)?(?=\s*(?:[:：]|$)|\s+(?:وفق|by the)\s)/;
  const say = x => (x.steps || []).concat(...(x.cases || []).map(c => c.steps || [])).map(q => q.t || '').join(' ');
  const inAr = e => { const w = say(e); return /[\u0621-\u064A]{3,}/.test(w) || !/[A-Za-zÀ-ÿ]{4,}/.test(w) && /[\u0621-\u064A]{3,}/.test(e.problem || e.q || ''); };
  const nth = (no, ar) => { const d = +String(no).replace(/[٠-٩]/g, h => '٠١٢٣٤٥٦٧٨٩'.indexOf(h)); return ar ? 'المطلوب ' + (NTH[d] || no) : (PW[S && S.sl()] || PW.en) + (d || no); };
  const head = (t, ar) => String(t).replace(HD, (m, w, no) => ar || w === 'المطلوب' ? nth(no, ar) : m);
  // one sign or one word for a reason, never «∵ لأن»
  const once = t => String(t).replace(/∵\s*(?=(?:لأن|بما أن|حيث|because|since|puisque|parce que|car|porque|ya que|pois|já que)(?![\u0621-\u064Aa-z]))/gi, '').replace(/(^|\s)(لأن|بما أن|because|since|puisque|car|porque|ya que|pois)\s*:?\s*∵\s*/gi, '$1$2 ').replace(/∴\s*(?=(?:إذن|therefore|hence|donc|por tanto|portanto)(?![\u0621-\u064Aa-z]))/gi, '');
  const RQ = /^(?:المطلوب|Part|Partie|Apartado|Parte) (?:\S{1,3}|ال[\u0621-\u064A]+(?: عشر)?):$/, ST = /^(?!.*=)(?:و?بال[^:]*|ومنها|إذن|أي أن|بأخذ [^:]*|بقسمة [^:]*|بضرب [^:]*|بجمع [^:]*|بطرح [^:]*|بتربيع [^:]*|Substitut[^:]*|So|Hence|Therefore|Simplif[^:]*):$/, LB = /^(?:قياس الزاوية|طول القطعة|نصف القطر|Angle|Length|Radius): /, note = x => (x.match(/[\u0621-\u064A]{3,}|[A-Za-z]{3,}/g) || []).length > 3;
  const outer = (t, f) => { let z = 0, o = ['']; for (let i = 0; i < t.length; i++) { const h = t[i]; if (/[([{]/.test(h)) z++; if (/[)\]}]/.test(h)) z = Math.max(0, z - 1); if (!z && f(t, i)) { o.push(''); continue; } o[o.length - 1] += h; } return o.map(x => x.trim()).filter(Boolean); };
  function answers(t, inA) {
    const ar = !!inA || /[\u0621-\u064A]/.test(t), N = [];
    const name = x => { const q = x.replace(/\s/g, ' '); return /^ق\s?\(\s?∠/.test(q) || /^ق\s?\([\u0621-\u064Aـ ]{3,}\)\s?[=≈≃].*°/.test(q) ? 'قياس الزاوية: ' + x : /^نق\s?[=≈≃]/.test(q) ? 'نصف القطر: ' + x : /^(?:[\u0621-\u064A]ـ?\u0305? ){1}[\u0621-\u064A]ـ?\u0305?\s?[=≈≃].*(?:سم|مم|كم|\sم|وحدة)(?:\s|$)/.test(q) ? 'طول القطعة: ' + x : ar ? x : /^(?:m\s?)?∠/.test(q) ? 'Angle: ' + x : /^[A-Z]{2}\s?[=≈].*(?:cm|mm|km|\sm)\b/.test(q) ? 'Length: ' + x : x; };
    const src = rows(t), many = src.length > 1;
    src.forEach(l => {
      const m = /^\s*(\(?(?:[0-9٠-٩]{1,2}|[أ-ي]ـ?|[a-e])\))\s+(?=\S)/.exec(l), no = m && m[1].replace(/[()]/g, ''); let b = m ? l.slice(m[0].length) : l; const I = [], notes = [];
      if (/(?:^|\s)(?:أو|or)\s/.test(b) && !/[،,؛;]\s/.test(b)) { N.push(l); return; }
      outer(b, (z, i) => /[،,؛;]/.test(z[i]) && /\s|^$/.test(z[i + 1] || '') || z[i] === '\n').forEach(p => { p = p.replace(/^و\s?(?=[^=≈]{1,14}[=≈])/, x => /^و\s/.test(x) && !/^و [\u0621-\u064A]ـ?\s?[=≈≃]/.test(p) ? '' : x);
        const c = /^([^]*\S)\s*(\([^()]*(?:\([^()]*\)[^()]*)*\))\s*[.؛]?$/.exec(p); let k = null; if (c && note(c[2])) { p = c[1]; k = c[2]; }
        const eq = /[=≈≃]/.test(p), last = I[I.length - 1]; if (eq && note(p.split(/[=≈≃]/)[0]) && last) notes.push('(' + p + ')'); else if (!last || eq && /[=≈≃]/.test(last) || /^[\u0621-\u064A]{4,}\s/.test(p) && /[0-9٠-٩√(]/.test(p) && /^[\u0621-\u064A]{4,}\s/.test(I[0])) I.push(p); else if (!eq && note(p) && last) notes.push('(' + p + ')'); else I[I.length - 1] += (ar ? ' ، ' : / , /.test(t) ? ' , ' : ', ') + p; if (k) notes.push(k); });
      if (I.length > 1 && m) { N.push(nth(no, ar) + ':'); I.forEach(x => N.push(name(x))); } else if (I.length > 1) I.forEach(x => N.push(name(x))); else N.push((m ? m[0] : '') + (I[0] || b).replace(/^/, '') ); N.push(...notes);
    });
    if (N.some(x => RQ.test(x))) for (let i = 0; i < N.length; i++) { const m = /^\(?([0-9٠-٩]{1,2}|[أ-ي]ـ?|[a-e])\)\s+(?=\S)/.exec(N[i]); if (m) N.splice(i, 1, nth(m[1], ar) + ':', name(N[i].slice(m[0].length))); } // one question under a heading: all of them
    void many; return N.map(x => x.replace(/[\s،,؛;]+$/, '')).join('\n');
  }
  // lines that were cut in the middle of a sentence or a relation (a variable, an = sign or a limit alone on its line) are joined; the breaks meant by the sheet or the solution stay
  // «ABCD: AB = 6 ، AD = 4 ؛ EFGH: EF = 7 ، EH = 3»: what is said about each thing stands on its own line
  const each1 = t => String(t).split('\n').map(l => { const bar = l.includes('|'), sep = bar ? /\s*[؛;]\s+/ : / [؛;] /; if (!sep.test(l)) { const c = l.split(/\s*[,،]\s+/); return c.length > 1 && c.length < 10 && !/[\[\]{}|]/.test(l) && c.every(q => /=/.test(q) && (q.match(/\(/g) || []).length === (q.match(/\)/g) || []).length) && c.some(q => /=[^=]+=/.test(q)) ? (c.length < 6 ? c : c.reduce((o, q) => { const two = q => /=[^=]+=/.test(q), z = o[o.length - 1]; if (z && !two(q) && !two(z) && !/[،,] /.test(z)) o[o.length - 1] = z + (/،/.test(l) ? ' ، ' : ', ') + q; else o.push(q); return o; }, [])).join('\n') : l; } if (!bar && l.length < 45 || /[\[\]{}]/.test(l)) return l; const p = l.split(sep); if (bar && p.some(q => (q.match(/\|/g) || []).length % 2)) return l; return p.length < 5 && p.every(q => /[=∥⊥<>≤≥≈]/.test(q) && (q.match(/\(/g) || []).length === (q.match(/\)/g) || []).length) ? p.join('\n') : l; }).join('\n');
  function mend(t, m) {
    t = String(t == null ? '' : t); if (!/\n/.test(t)) return t;
    const L = t.split('\n').map(x => x.trim()).filter(Boolean), O = [], mark = x => /^(?:\(?(?:[0-9٠-٩]{1,2}|[أ-ي]ـ?|[a-eivx]{1,3})\s?[).\-–]\s*\S|[•●▪◦*∴∵⟹⟸⇒⇐△∠]|[−–-]\s+\S|(?:المطلوب|المعطيات|البرهان|العمل|أوجد|احسب|أثبت|برهن|Find|Prove|Given|Required|Part)(?![\u0621-\u064A]))/.test(x);
    const REL0 = /^[=≈≃≅≠<>≤≥∈∥⊥,،؛;:.)\]}]/, END = /(?:[=≈≃≅≠<>≤≥∈+−×÷*(\[،]|(?:^|\s)(?:من|إلى|في|على|عند|عن|أن|هو|هي|حيث|و|أو|بين|to|from|at|of|and|the|is|where))$/, one = x => /^[−-]?(?:[A-Za-zα-ωπ]|[\u0621-\u064A]ـ?|[0-9٠-٩]+(?:[.٫][0-9٠-٩]+)?)[²³′]?[.،,]?$/.test(x);
    L.forEach(x => { const p = O[O.length - 1]; if (p == null || mark(x)) return void O.push(x);
      const words = /[\u0621-\u064A]{3,}|[A-Za-z]{4,}/.test(p), j = REL0.test(x) || END.test(p) || /^\S$/.test(p) && !m || one(x) && (words || !m) || one(p) && words !== true && /^[=≈<>≤≥]/.test(x);
      if (j) O[O.length - 1] = p + (/^[,؛;:.)\]}]/.test(x) ? '' : ' ') + x; else if (!m && one((p.match(/\S+$/) || [''])[0]) && !/[.؟!:]$/.test(p) && REL0.test(x)) O[O.length - 1] = p + ' ' + x; else O.push(x); });
    return O.join('\n');
  }
  // the tangent and the normal: an element each, with its name, slope and equation
  const TN = /^(?:(?:و\s?)?معادلة\s+)?(المماس|العمودي(?:\s+على\s+المماس)?|الناظم)\s*(?:هي\s*)?[:：]?\s*(?=\S*\s*[^:]*=)(.+)$/, TE = /^(?:(?:the\s+)?equation of\s+)?(?:the\s+)?(tangent|normal)(?:\s+line)?\s*(?:is\s*)?[:：]?\s*(?=[^:]*=)(.+)$/i;
  function items(e, base) {
    const t = String(base || e.answer || ''), ar = /[\u0621-\u064A]/.test(t); if (!base && !(/المماس/.test(t) && /العمودي|الناظم/.test(t) || /tangent/i.test(t) && /normal/i.test(t))) return null;
    const L = answers(t).split('\n'), hit = L.map(x => TN.exec(x) || TE.exec(x)); if (!base && hit.filter(Boolean).length < 2) return null;
    const slope = k => { const re = k ? /ميل\s+(?:العمودي|الناظم)|slope of (?:the )?normal/i : /ميل\s+المماس|slope of (?:the )?tangent/i, no = k ? /$^/ : /العمودي|normal/i; let v = ''; every(e).forEach(x => { const a = String(x.t || ''), b = String(x.m || '').split('\n').filter(z => z.trim()).pop() || ''; if (v || !re.test(a + ' ' + b) || no.test(a)) return; const q = (/=/.test(b) ? b : a).split('=').pop().trim(); if (/[0-9٠-٩]/.test(q) && q.length < 24 && !/[≈<>]/.test(q)) v = q; }); return v; };
    const O = []; let h = '', cur = null; L.forEach((x, i) => { if (RQ.test(x)) { h = x.replace(/:$/, ''); cur = null; return; }
      if (hit[i]) { const nm = hit[i][1].replace(/^./, c => c.toUpperCase()), k = /العمودي|الناظم|normal/i.test(nm), s = slope(k); cur = null; O.push({ n: (h ? h + ': ' : '') + nm, rows: (s ? [{ n: ar ? 'الميل' : 'Slope', v: s }] : []).concat({ n: ar ? 'المعادلة' : 'Equation', v: hit[i][2].trim() }) }); return; }
      const q = LB.exec(x), r = q ? { n: q[0].replace(/:\s*$/, ''), v: x.slice(q[0].length) } : { n: '', v: x }; if (!cur) O.push(cur = { n: h, rows: [] }); cur.rows.push(r); });
    return O;
  }
  // Walid 2026-12-30: a box with one point in it hid the other results of the problem. The named results stand in for the answer only when every value of the answer is among them
  const VAL = t => String(t).replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/٫/g, '.').replace(/،/g, ',').split(/[=≈≃:]/).pop().replace(/[\u0621-\u064A]{2,}|[A-Za-zÀ-ÿ]{3,}/g, ' ').trim().replace(/^[A-Z\u0621-\u064A]ـ?['′]?\s?(?=\()/, '').replace(/[\s()[\]{}\u200e\u200f\u2066-\u2069]|[.؟]$/g, '').replace(/^[±−+-]/, '');
  function covers(I, t) {
    const have = new Set(); I.forEach(x => (x.rows || [x]).forEach(r => have.add(VAL(r.v))));
    return outer(String(t).replace(/(^|\n|[؛;]\s)\s*\(?[0-9٠-٩]{1,2}\s?[).\-–]\)?(?=\s)/g, '$1'), (z, i) => /[\n؛;]/.test(z[i]) || /[،,]/.test(z[i]) && /\s/.test(z[i + 1] || '')).every(p => { const v = VAL(p); return !v || have.has(v); });
  }
  const mended = new WeakSet();
  // signs that the solver left out or added: a pair of points worked out as a vector («ب أ = أ − ب», «ب أ = (٢ ، −٢ ، ٠)») is a vector everywhere in the solution and carries its arrow; the differential «ء» carries no vowel
  function signs(e) {
    if (!Array.isArray(e.steps)) return; const P = '[\u0621-\u064A]ـ?', B = '(?<![A-Za-z\u0621-\u0652ـ])', E = '(?![A-Za-z\u0621-\u0652ـ\u0300-\u036f\u20d0-\u20ff])', V = new Set(), all = e.steps.map(x => x.m || '').join('\n'); let m;
    for (const Q of ['(' + P + ')\\s?(' + P + ')', '([A-Z])([A-Z])']) { let re = new RegExp(B + Q + '\\s*=\\s*(?:\\2\\s*[−-]\\s*\\1' + E + '|\\([^()،,]{1,12}\\s*[،,]\\s*[^()]{1,24}\\))', 'g'); while ((m = re.exec(all))) V.add(m[1] + '|' + m[2]); }
    const vowel = t => t.replace(/(^|[^\u0621-\u0652ـ])ء[\u064B-\u0650\u0652]/g, '$1ء'), fix = t => { t = vowel(String(t)); V.forEach(k => { const [a, b] = k.split('|'), ar = /[\u0621-\u064A]/.test(a); t = t.replace(new RegExp('((?:طول|القطعة|المستقيم|الضلع|segment|line|side|length)\\s+(?:of\\s+)?)?' + B + a + (ar ? '\\s?' : '') + b + E + '(?!\\s?↔)', 'g'), (z, w) => w ? z : a + (ar ? '\u00a0' : '') + b + '\u20d7'); }); return t; };
    e.steps.forEach(x => { if (x.t) x.t = fix(x.t); if (x.m) x.m = fix(x.m); }); (e.items || []).forEach(i => (i.rows || [i]).forEach(r => { if (r.v) r.v = fix(r.v); })); if (e.answer) e.answer = fix(e.answer); if (e.problem) e.problem = vowel(e.problem);
  }
  // a solution saved before web 519: a value that rests on an assumption stood in the answer box. It moves, with the steps that use it, into a card of its own; the answer is that the data do not fix it (the server does the same: apart() in worker.js)
  const UND = { ar: ['لا يمكن تحديد إجابة واحدة من المعطيات المتاحة', 'المعلومة الناقصة', 'بفرض أن ', 'هذا الافتراض غير مذكور في المسألة، ولا تصح النتيجة إلا إذا تحقق.', 'حل افتراضي مشروط'], en: ['No single answer can be determined from the given data', 'Missing information', 'If we assume: ', 'The problem does not state this assumption; the result is right only if it is true.', 'Conditional solution on an assumption'], fr: ['Les données ne permettent pas de déterminer une seule réponse', 'Information manquante', 'En supposant : ', 'L’énoncé ne donne pas cette hypothèse ; le résultat n’est juste que si elle est vraie.', 'Solution hypothétique, sous condition'], es: ['Los datos no permiten determinar una única respuesta', 'Dato que falta', 'Suponiendo: ', 'El enunciado no da este supuesto; el resultado solo vale si se cumple.', 'Solución hipotética condicionada'], pt: ['Os dados não permitem determinar uma única resposta', 'Dado em falta', 'Supondo: ', 'O enunciado não dá esta suposição; o resultado só é válido se ela se verificar.', 'Solução hipotética condicionada'] };
  const ASSUME = /بفرض|بافتراض|نفترض|افترضنا|افتراض|نفرض أن|باعتبار|على اعتبار|\bassum|\bsuppos|\bhypoth|\bsupon|\bsupond|\bsupost/i, IFS = /^\s*(?:إذا|لو |بفرض|بافتراض|عندما|if\b|assuming|suppos|si\b|se\b|en supposant|supon|supond|when\b)/i;
  function apart(e) {
    if (!e.warn || e.warn.k !== 'missing' || e.cases && e.cases.length || !e.items || !e.items.some(i => (i.rows || []).some(r => r.s === 'if')) || !Array.isArray(e.steps)) return e;
    const say = [e.warn.t].concat(e.steps.map(x => x.t)).join(' '), U = UND[/[\u0621-\u064A]/.test(say) ? 'ar' : /[ãõ]|\bnão\b|\bdados?\b/i.test(say) ? 'pt' : /[¿¡ñ]|\bdatos?\b|\blos\b/i.test(say) ? 'es' : /[èêàçœ]|\bles?\b|\bdonnées?\b/i.test(say) ? 'fr' : 'en'], gone = String(e.warn.t).trim().replace(/[.\s]+$/, ''), by = new Map(), keep = [];
    const I = e.items.map(i => { const R = [], L = i.rows || []; for (let k = 0; k < L.length; k++) { const c = L[k + 1]; if (!L[k].s && c && c.s === 'if') { const n = L[k].n || i.n; by.set(c.v, (by.get(c.v) || []).concat({ n, v: L[k].v })); R.push({ n: L[k].n, v: U[0], s: 'lack' }, { n: U[1], v: gone, s: 'lack' }); k++; } else { if (!L[k].s) keep.push(L[k].v); R.push(L[k]); } } return Object.assign({}, i, { rows: R }); });
    if (!by.size) return e; const end = v => String(v).split(/[=≈≃]/).pop().replace(/\s/g, ''), last = Math.max(-1, ...keep.map(v => e.steps.findIndex(x => end(x.m) === end(v)))), use = e.steps.findIndex((x, i) => i > last && ASSUME.test(x.t + ' ' + x.m)), from = use < 0 ? last + 1 : use;
    const C = [...by].map(([c, res], i) => ({ title: IFS.test(c) ? c : U[2] + c, k: 'if', steps: i ? [] : e.steps.slice(from), res, say: '', note: U[3] })), flat = I.map(i => i.rows.map(r => (r.n ? r.n + ': ' : '') + r.v).join('. ')).join('\n');
    return Object.assign({}, e, { items: I, all: 1, base: flat, cases: C, steps: e.steps.slice(0, from), warn: Object.assign({}, e.warn, { a: '' }), answer: [flat].concat(C.map(c => U[4] + ' (' + c.title + '): ' + c.res.map(r => (r.n ? r.n + ': ' : '') + r.v).join(' ؛ ') + '. ' + c.note)).join('\n') });
  }
  // the answer as every view shows it: all components in their order, the letter of a choice apart from the number of the question (final() in server/plan.js)
  const ends = new WeakMap();
  const gapped = new WeakMap();
  function prep(e0) { let e = prep0(e0); if (e && e.items && e.warn && window.MWPlan && MWPlan.oneGap) { const I = MWPlan.oneGap(e.items); if (I !== e.items) { if (!gapped.has(e)) gapped.set(e, Object.assign({}, e, { items: I })); e = gapped.get(e); } } if (!e || !window.MWPlan || !e.photo || e.multi || e.proof || !Array.isArray(e.steps)) return e; let f = ends.get(e); if (!f) { try { f = MWPlan.final(e, inAr(e) ? 'ar' : S ? S.sl() : 'en'); } catch (x) { f = e; } ends.set(e, f); ends.set(f, f); if (f !== e) mended.add(f); } return f; }
  function prep0(e) { // saved solutions too
    if (!e || !e.photo || e.multi) return e;
    { const a = apart(e); if (a !== e) e = a; }
    if (!mended.has(e)) { mended.add(e); if (e.problem && indOf(e)) e.problem = e.problem.replace(/^(\s*\(?)([0-9]{1,2})(?=\s?[).-])/gm, (m, a, d) => a + ad(d)); ['problem', 'given', 'required', 'construction'].forEach(k => { if (e[k]) e[k] = mend(e[k]).replace(/(طول\s+(?:القطعة\s+(?:المستقيمة\s+)?)?)([\u0621-\u064A]ـ?)\s?([\u0621-\u064A]ـ?)\s?↔/g, '$1$2\u0305 $3\u0305'); }); /* a line has no length: the sheet has a segment there */ signs(e); if (e.answer) e.answer = mend(e.answer, 1); every(e).forEach(x => { if (x.t) x.t = mend(x.t); if (x.m) x.m = each1(mend(x.m, 1)); }); extra(e, t => mend(t)); if (Array.isArray(e.steps)) { const ar = inAr(e); every(e).forEach(x => { if (x.t) x.t = once(head(x.t, ar)); if (x.m) x.m = once(x.m); }); (e.items || []).forEach(x => { if (x.n) x.n = head(x.n, ar); }); (e.cases || []).forEach(c => { if (c.title) c.title = head(c.title, ar); }); } }
    { const t = e.cases ? e.base : e.answer; if (e.items && !e.all && t && !covers(e.items, t)) { e = Object.assign({}, e); delete e.items; mended.add(e); } }
    if (e.items || e.cases && !e.base || e.proof || !Array.isArray(e.steps)) return e;
    const I = items(e, e.cases && e.base); if (!I) return e; const c = Object.assign({}, e, { items: I }); mended.add(c); return c;
  }
  // short steps that only carry out the one before («بالتعويض») join it: the reason stays, as a small heading over its line
  function steps(e) {
    e = prep(e);
    if (!e || !e.photo || e.proof || e.multi || !Array.isArray(e.steps) || e._sj || every(e).some(x => /(?:ال)?خطوة|\bstep\b/i.test((x.t || '') + (x.m || '')))) return e;
    const join = L => { const O = []; let n = 0; L.forEach(x => { const p = O[O.length - 1], t = String(x.t || '').trim().replace(/[:.،]+$/, ''), m = String(x.m || ''), W = t.split(/\s+/).length;
      const ok = p && t && m && p.t && p.m && W <= 4 && t.length < 28 && /^(?:و?بال|ومنها|إذن|أي أن|بأخذ|بقسمة|بضرب|بجمع|بطرح|بتربيع|Substitut|So$|Hence|Therefore|Simplif)/.test(t) && !/[=∵∴∠△:]/.test(t) && !/\n/.test(m) && m.length < 60 && n < 2 && p.m.split('\n').length < 5 && !x.h;
      if (ok) { n++; O[O.length - 1] = Object.assign({}, p, { m: p.m + '\n' + t + ':\n' + m }); } else { n = 0; O.push(x); } }); return O; };
    const O = join(e.steps), C = e.cases && e.cases.map(c => Object.assign({}, c, { steps: join(c.steps || []) }));
    return Object.assign({}, e, { steps: O, _sj: 1 }, C ? { cases: C } : {});
  }
  // text for copying and sharing: no layout there, so each formula carries its own direction: x maths is isolated from left to right, and ٣/٤ keeps its numerator first in right-to-left reading
  function copy(t, mx, k) {
    t = String(t == null ? '' : t); if (k === 'ans') t = answers(t, mx && mx.ar); if (mx && mx.eng) t = pre(t, 1); if (window.MWTx && MWTx.segs) t = MWTx.segs(t, (n, b, d) => n + ' / ' + d); if (!window.MWTx || !/[\u0621-\u064A٠-٩]/.test(t) && !(S && S.sl() === 'ar')) return k === 'ans' && /\n/.test(t) ? '\n' + t : t;
    t = t.split('\n').map(q => { try { return MWTx.split(q, { ar: true, arn: !!(mx && mx.r) || !!(mx && mx.ind) || uw(q) }).map(p => p.s != null ? p.s : p.r ? p.m.replace(/([0-9٠-٩)])([/:])(?=[(0-9٠-٩])/g, '$1\u200F$2\u200F') : /^[0-9.]+$/.test(p.m) ? p.m : '\u2066' + p.m + '\u2069').join('').replace(/\u2060/g, ''); } catch (e) { return q; } }).join('\n');
    return k === 'ans' && /\n/.test(t) ? '\n' + t : t;
  }
  const G1 = '\\((?:[^()]|\\((?:[^()]|\\([^()]*\\))*\\))*\\)', DV = new RegExp('((?:[0-9٠-٩]*[A-Za-z]?' + G1 + '[²³]?)+)\\s*÷\\s*((?:[0-9٠-٩]*(?:[A-Za-z\u0621-\u064A]ـ?)?' + G1 + '[²³]?)+|√?[0-9٠-٩A-Za-z\u0621-\u064Aπ²³]+)', 'g');
  const one = x => { const m = /^\(([^]*)\)$/.exec(x); if (!m) return false; let d = 0; for (const h of m[1]) { if (h === '(') d++; if (h === ')' && --d < 0) return false; } return true; };
  const HX = /(^|[^0-9٠-٩A-Za-z.٫)\]²³^\s]\s?|[A-Za-zء-ي]\s)([0-9٠-٩]+(?:[.٫][0-9٠-٩]+)?)\s?[/÷]\s?([0-9٠-٩]+)(?![0-9٠-٩.٫])(?=[a-zπسصع√(])(?!(?:cm|mm|km|kg|m|g)(?![a-z]))/g; // 1/2x in a typed problem is worked out as (1/2) x: it is drawn that way
  const pre = (t, cp) => { t = String(t == null ? '' : t).replace(/[ \u00a0]{3,}(?=\([1-9]\)\s*(?:\n|$))/g, ' … ').replace(/^([0-9٠-٩]+\) )?∴$/, (m, a) => (a || '') + (S && S.sl() === 'ar' ? 'إذن' : 'So')).replace(HX, '$1($2/$3)'); if (t.indexOf('÷') >= 0) t = t.replace(DV, (m, a, b) => (one(a) ? a : '(' + a + ')') + '/' + (/[(]/.test(b) && !one(b) || cp && /[0-9٠-٩][^0-9٠-٩²³(]/.test(b) ? '(' + b + ')' : b));
    t = t.replace(/∫\s*\[\s*([^,،\[\]]+?)\s*[,،]\s*([^\[\]]+?)\s*\]\s*/g, (m, a, b) => { const l = cp && sm(a, '₀₁₂₃₄₅₆₇₈₉₋'), u = cp && sm(b, '⁰¹²³⁴⁵⁶⁷⁸⁹⁻'); return l && u ? '∫' + l + u + ' ' : cp ? m : '∫_{' + a + '}^{' + b + '} '; }); t = t.replace(/ ،[ \u00a0]{2,}(?=\S+\s*[=≈])/g, '\n'); return /[=≈<>≤≥][^]*\S[ \u00a0]{3,}\S[^]*[=≈<>≤≥]/.test(t) ? t.replace(/\s*[،,]?[ \u00a0]{3,}(?!\([1-9]\)\s*(?:\n|$))/g, '\n') : t; };

  // ---------- screen
  const el = (c, t) => { const e = document.createElement('span'); e.className = c; if (t != null) e.textContent = t; return e; };
  // brackets that grow with what they hold, drawn as lines so that the stroke keeps its width; o is the sign as written, the page's direction turns it round
  const BK = { '(': 'M8 1C1 14 1 86 8 99', ')': 'M2 1C9 14 9 86 2 99', '[': 'M8 1H3V99H8', ']': 'M2 1H7V99H2', '{': 'M9 1C3 1 6 14 5 34C5 46 4 50 1 50C4 50 5 54 5 66C6 86 3 99 9 99', '}': 'M1 1C7 1 4 14 5 34C5 46 6 50 9 50C6 50 5 54 5 66C4 86 7 99 1 99', '|': 'M5 1V99', '‖': 'M3 1V99M7 1V99' };
  function brk(o) { if (!BK[o]) return null; const e = el('mx-b' + (/[{}]/.test(o) ? ' cu' : '')); e.innerHTML = '<svg viewBox="0 0 10 100" preserveAspectRatio="none" aria-hidden="true"><path d="' + BK[o] + '" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" vector-effect="non-scaling-stroke"/></svg>'; e.setAttribute('data-c', o); return e; }
  const ints = l => { const o = []; l.forEach(n => { ['x', 'n', 'd'].forEach(k => { if (n.k !== 'm' && Array.isArray(n[k])) n[k] = ints(n[k]); }); const p = o[o.length - 1]; if (n.k === 'u' && p && p.k === 't' && p.t === '∫') o[o.length - 1] = { k: 'i', u: n.u, l: n.l }; else o.push(n); if (n.k === 'g' && (n.o || '(') === '(' && (n.c || ')') === ')') { const at = []; n.x.forEach((q, i) => { if (q.k === 't' && /^[,،]$/.test(q.t)) at.push(i); }); const cl = l => l.filter((q, i, a) => q.k !== 's' || i && i < a.length - 1); if (at.length === 1) { const a = cl(n.x.slice(0, at[0])), b = cl(n.x.slice(at[0] + 1)); if (a.length && b.length) n.pt = [a, b]; } } }); return o; }; // (a ، b) is an ordered pair: two values of their own, the first one always read first
  function put(l, box, r) {
    l.forEach(n => {
      let e;
      if (n.k === 's') { if (n.h) box.appendChild(el('mx-h')); else box.appendChild(document.createTextNode(n.g ? '\u00a0' : ' ')); return; }
      if (n.k === 't') e = r && /^[\u0621-\u064A\u064B-\u0652\u0640]+$/.test(n.t) ? document.createTextNode(n.t) : el(n.t === '°' ? 'mx-a dg' : r && /^[∑Σ∫]$/.test(n.t) ? 'mx-a mir' : 'mx-a', n.t);
      else if (n.k === 'f') { e = el('mx-f'); const a = el(''), b = el(''); put(n.n, a, r); put(n.d, b, r); e.append(a, b); }
      else if (n.k === 'r') { e = el('mx-r' + (tall(n.x) ? ' tl' : '')); const a = el(''); put(n.x, a, r); if (n.ix) { const x = el('mx-x'); put(n.ix, x, r); e.append(x); } else if (n.c !== '√') e.append(el('mx-x', n.c === '∛' ? (ind ? '٣' : '3') : ind ? '٤' : '4')); const q = el('mx-i'); q.innerHTML = '<svg viewBox="0 0 10 20" preserveAspectRatio="none" aria-hidden="true"><path d="M.6 11.2 2.6 10 5.4 17 9.6.7" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" vector-effect="non-scaling-stroke"/></svg>'; e.append(q, a); e.setAttribute('role', 'img'); e.setAttribute('aria-label', '√ ' + a.textContent); }
      else if (n.k === 'u') { e = el('mx-u' + (n.u && n.l ? ' two' : n.u ? ' up' : ' lo') + (n.u && n.u.some(q => q.k === 'f') ? ' fr' : '')); if (n.u) { const a = el('a'); put(n.u, a, r); e.append(a); } if (n.l) { const b = el('b'); put(n.l, b, r); e.append(b); } }
      else if (n.k === 'o') { e = el('mx-o' + (n.lr ? ' lr' : n.hat ? ' hat ovl' : n.arc ? ' arc ovl' : n.bar ? ' ovl' : '')); put(n.x, e, r); if (n.lr) e.append(document.createElement('i')); if (n.seg && /[A-Z]/.test(n.x[0].t)) e.dir = 'ltr'; }
      else if (n.k === 'i') { e = el('mx-int'); const a = el('mx-is', '∫'); e.append(a); if (n.u || n.l) { const b = el('mx-il'), x = el(''), y = el(''); if (n.u) put(n.u, x, r); if (n.l) put(n.l, y, r); b.append(x, y); e.append(b); } }
      else if (n.k === 'l') { e = el('mx-l' + (n.t === '∑' ? ' sum' : '')); const a = el('', n.t), b = el('b'); put(n.x, b, r); if (n.up) { const u = el('b'); put(n.up, u, r); e.append(u); } e.append(a, b); }
      else if (n.k === 'm') { e = el('mx-m' + (n.d ? ' det' : n.cs ? ' cs' : '')); if (n.cs) e.append(brk('{')); e.style.gridTemplateColumns = 'repeat(' + Math.max(...n.x.map(q => q.length)) + ',auto)'; n.x.forEach(q => q.forEach(y => { const a = el(''); put(y, a, r); e.append(a); })); }
      else { e = el('mx-g' + (tall(n.x) ? ' tl' : '') + (len(n.x) > 26 ? ' br' : '')); const a = el(''); if (n.pt) { a.className = 'mx-pt'; a.dir = r ? 'rtl' : 'ltr'; n.pt.forEach((q, i) => { const b = el('mx-co'); b.dir = a.dir; put(q, b, r); if (i) { a.append(el('mx-a', r ? '،' : ','), document.createTextNode('\u00a0')); if (r) a.insertBefore(document.createTextNode('\u00a0'), a.childNodes[1]); } a.append(b); }); } else put(n.x, a, r); const o = n.o || '(', c = n.c || ')', big = tall(n.x) && len(n.x) <= 26; e.append(big && brk(o) || el('mx-p', o), a, big && brk(c) || el('mx-p', c)); }
      box.appendChild(e);
    });
  }
  let cur = null, hold = null; // the result that is being drawn: { r: right to left }
  function dom(e, t) {
    const now = cur || (window.App && App.screen === 'solver' ? hold : null); if (!now) return false; t = String(t == null ? '' : t); if (!t) return false;
    const r = now.r; ind = now.ind; e.textContent = ''; e.classList.add('mx');
    const big = /(?:^|\s)ans(?:\s|$)/.test(e.className) || e.classList.contains('big') && !hold, tt = e.matches('.sv-tt,.sv-t,.hl.t,.l9') || !!hold && e.classList.contains('big'), O = { sol: 1, nm: tt || !now.r && 0 };
    if (big) t = answers(now.eng ? pre(t) : t, now.ar);
    const L = big ? t.split('\n') : rows(now.eng ? pre(t) : t); L.forEach((x, i) => {
      const h = el(L.length > 1 ? 'mx-row' : 'mx-one'); e.appendChild(h);
      if (big && RQ.test(x)) h.classList.add('mx-rq'); else if (big && /^\(.*\)$/.test(x) && note(x)) h.classList.add('mx-nt'); else if (!big && !tt && x.length < 32 && ST.test(x)) { h.classList.add('mx-st'); e.classList.add('st'); }
      if (big) { const q = LB.exec(x); if (q) { const b = el('mx-lb', q[0].trim()); h.appendChild(b); h.appendChild(document.createTextNode(' ')); x = x.slice(q[0].length); } }
      const P = parts(x, r); P.forEach(p => { if (p.l) p.l = ints(p.l); }); const R = r || /[\u0621-\u064A]/.test(t); let last = null;
      if (R && P.length === 1 && P[0].raw == null && !P[0].r) P[0].in = 1; // a line of Latin maths on an Arabic card is one left-to-right block
      P.forEach(p => { if (p.raw != null) { const q = last && (/^(?:[،,.؛;:؟!)]+| [،؛])/.exec(p.raw) || last.textContent.length < 24 && /^ (?:سم|مم|كم|م|سنتيمتر|متر|درجة|وحدة|جم|كجم|ل)[²³]?(?![\u0621-\u064A])(?: ?[،؛])?/.exec(p.raw)); /* a number keeps its unit */ if (q) { const k = el('mx-k'); h.replaceChild(k, last); k.append(last, q[0]); p.raw = p.raw.slice(q[0].length); } last = null; return h.appendChild(document.createTextNode(p.raw)); } const w = p.in ? el('mx-in') : h; if (p.in) { w.dir = 'ltr'; h.appendChild(w); last = w; }
        if (window.MWTx && MWTx.lay) { let b = w; if (w === h) { b = el('mx-in'); b.dir = p.r ? 'rtl' : 'ltr'; h.appendChild(b); } let l = p.l; while (l.length && l[0].k === 's') l = l.slice(1); const g = l.length < p.l.length; if (g) h.insertBefore(document.createTextNode(' '), b); MWTx.lay(l, b, p.r, ind, O); if (p.in && P.length > 1 && b.textContent.length < 24 && !b.querySelector('.mx-f,.mx-r')) b.classList.add('mx-1'); /* ∠E = ∠H = 90° among other words is one thing */ if (O.nm && p.in && !b.classList.contains('pr') && /[△∠]|[A-Z]{2}/.test(b.textContent)) b.classList.add('nm'); return; }
        words(p.l).forEach((g, j) => { if (j) w.appendChild(document.createTextNode(' ')); const b = g.length > 1 ? el('mx-w') : w; put(g, b, p.r); if (b !== w) w.appendChild(b); }); });
    });
    e.dir = r || /[\u0621-\u064A]/.test(t) ? 'rtl' : 'ltr'; if (window.MWTx && MWTx.glue) [...e.children].forEach(MWTx.glue); if (window.MWTx && MWTx.chain) MWTx.chain(e); return true;
  }

  // ---------- pages: boxes { w, a: above the line, d: below it, draw(x, y) } measured and drawn on the canvas
  let c = null; // the page being drawn on: a new page may start between measuring and drawing
  function boxes(font) {
    const fs = +(/([\d.]+)px/.exec(font) || [0, 36])[1], F = z => font.replace(/[\d.]+px/, z.toFixed(1) + 'px');
    const T = (t, z, r, o) => { o = o || {}; c.font = F(z); const w = c.measureText(t).width; return { w, a: z * .78, d: z * .24, draw(x, y) { c.save(); c.font = F(z); c.textAlign = 'left'; c.direction = r ? 'rtl' : 'ltr'; c.translate(x, y - (o.up || 0)); if (o.flip) { c.translate(w, 0); c.scale(-1, 1); } if (o.sy) { c.translate(0, o.oy); c.scale(1, o.sy); } c.fillText(t, 0, 0); c.restore(); } }; };
    const ln = (x1, y1, x2, y2, z) => { c.save(); c.strokeStyle = c.fillStyle; c.lineWidth = Math.max(1.4, z * .055); c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); c.restore(); };
    function seq(l, z, r) {
      const B = []; l.forEach((n, i) => { const b = node(n, z, r); if (n.k === 't' && /^[=≈≠<>≤≥+×÷∪∩→←⇒⇐]$/.test(n.t) && l[i - 1] && l[i - 1].k !== 's') { b.pl = b.pr = 0; } B.push(b); });
      const w = B.reduce((s, b) => s + b.w, 0);
      return { w, a: Math.max(z * .78, ...B.map(b => b.a)), d: Math.max(z * .24, ...B.map(b => b.d)), draw(x, y) { let p = r ? x + w : x; B.forEach(b => { if (r) { p -= b.w; b.draw(p, y); } else { b.draw(p, y); p += b.w; } }); } };
    }
    function node(n, z, r) {
      if (n.k === 's') return { w: z * .28, a: 0, d: 0, draw() {} };
      if (n.k === 't') return T(n.t, z, r, { flip: r && /^[∫∑Σ]$/.test(n.t) });
      const ax = z * .3; // height of the fraction bar above the line
      if (n.k === 'f') { const q = Math.max(z * .84, fs * .5), A = seq(n.n, q, r), D = seq(n.d, q, r), g = z * .1, w = Math.max(A.w, D.w) + z * .3; return { w: w + z * .16, a: ax + g + A.d + A.a, d: g + D.a + D.d - ax, draw(x, y) { x += z * .08; ln(x, y - ax, x + w, y - ax, z); A.draw(x + (w - A.w) / 2, y - ax - g - A.d); D.draw(x + (w - D.w) / 2, y - ax + g + D.a); } }; }
      if (n.k === 'r') {
        const X = seq(n.x, z, r), k = z * .52, tp = X.a + z * .12, w = k + X.w + z * .1, ix = n.c === '√' ? null : T(r ? (n.c === '∛' ? '٣' : '٤') : (n.c === '∛' ? '3' : '4'), z * .5, r);
        return { w: w + z * .06, a: tp + z * .06, d: X.d, draw(x, y) { const m = v => r ? x + w - v : x + v; c.save(); c.strokeStyle = c.fillStyle; c.lineWidth = Math.max(1.6, z * .06); c.lineJoin = 'round'; c.beginPath(); c.moveTo(m(z * .04), y - z * .28); c.lineTo(m(z * .16), y - z * .36); c.lineTo(m(z * .3), y + X.d * .7); c.lineTo(m(k - z * .04), y - tp); c.lineTo(m(w), y - tp); c.stroke(); c.restore(); X.draw(r ? x + w - k - X.w : x + k, y); if (ix) ix.draw(r ? x + w - ix.w : x, y - z * .5); } };
      }
      if (n.k === 'u') { const q = z * .66, U = n.u && seq(n.u, q, r), L = n.l && seq(n.l, q, r), w = Math.max(U ? U.w : 0, L ? L.w : 0) + z * .06; return { w, a: U ? z * .4 + U.a : 0, d: L ? z * .18 + L.d : 0, draw(x, y) { if (U) U.draw(r ? x + w - U.w : x, y - z * .4); if (L) L.draw(r ? x + w - L.w : x, y + z * .2); } }; }
      if (n.k === 'o') { const X = seq(n.x, z, r), h = z * (n.x.some(y => /[أآإ]/.test(y.t || '')) ? 1.14 : .92); return { w: X.w, a: h + z * .14, d: X.d, draw(x, y) { X.draw(x, y); ln(x, y - h, x + X.w, y - h, z); if (!n.bar) { const t = r ? x : x + X.w, s = r ? 1 : -1; ln(t, y - h, t + s * z * .14, y - h - z * .1, z); ln(t, y - h, t + s * z * .14, y - h + z * .1, z); if (n.lr) { const q = r ? x + X.w : x; ln(q, y - h, q - s * z * .14, y - h - z * .1, z); ln(q, y - h, q - s * z * .14, y - h + z * .1, z); } } } }; }
      if (n.k === 'l') { const g = n.t === '∑' ? 1.35 : 1, A = T(n.t, z * g, r, { flip: r && g > 1 }), X = seq(n.x, z * .6, r), U = n.up ? seq(n.up, z * .6, r) : null, w = Math.max(A.w, X.w, U ? U.w : 0) + z * .1; return { w, a: A.a + (U ? U.a + U.d + z * .1 : 0), d: z * .3 + X.a + X.d, draw(x, y) { A.draw(x + (w - A.w) / 2, y); X.draw(x + (w - X.w) / 2, y + z * .3 + X.a); if (U) U.draw(x + (w - U.w) / 2, y - A.a - U.d - z * .06); } }; }
      if (n.k === 'm') {
        const M = n.x.map(q => q.map(y => seq(y, z * .92, r))), C = Math.max(...M.map(q => q.length)), W = [], g = z * .5, H = M.map(q => ({ a: Math.max(...q.map(b => b.a)), d: Math.max(...q.map(b => b.d)) })), gy = z * .16, pd = z * .26;
        for (let k = 0; k < C; k++) W.push(Math.max(...M.map(q => q[k] ? q[k].w : 0))); const h = H.reduce((t, q) => t + q.a + q.d, 0) + gy * (M.length - 1), w = W.reduce((t, v) => t + v, 0) + g * (C - 1) + pd * 2, tp = ax + h / 2;
        return { w: w + z * .16, a: tp + z * .06, d: h - tp + z * .06, draw(x, y) {
          x += z * .08; const t0 = y - tp - z * .04, b0 = y - tp + h + z * .04, e = n.d ? 0 : z * .14; ln(x, t0, x, b0, z); ln(x + w, t0, x + w, b0, z); if (e) { ln(x, t0, x + e, t0, z); ln(x, b0, x + e, b0, z); ln(x + w, t0, x + w - e, t0, z); ln(x + w, b0, x + w - e, b0, z); }
          let Y = y - tp; M.forEach((q, i) => { Y += H[i].a; let p = pd; q.forEach((b, k) => { const cx = p + (W[k] - b.w) / 2; b.draw(r ? x + w - cx - b.w : x + cx, Y); p += W[k] + g; }); Y += H[i].d + gy; });
        } };
      }
      if (n.k === 'i') { const g = 1.7, A = T('∫', z * g, r, { flip: r }), U = n.u && seq(n.u, z * .64, r), L = n.l && seq(n.l, z * .64, r), gu = z * .14, q = Math.max(U ? U.w + gu : 0, L ? L.w : 0), dn = z * .3; return { w: A.w + q + z * .12, a: z * 1.12 + (U ? U.a * .4 : 0), d: z * .62 + (L ? L.d : 0), draw(x, y) { const X = (o, w) => r ? x + z * .12 + q + A.w - o - w : x + o; A.draw(X(0, A.w), y + dn); if (U) U.draw(X(A.w + gu, U.w), y - z * .66); if (L) L.draw(X(A.w, L.w), y + z * .62); } }; }
      const X = seq(n.x, z, r), big = tall(n.x), sy = big ? (X.a + X.d) / (z * 1.02) : 1, oy = big ? X.d - z * .24 * sy : 0, P = T(n.o || '(', z, r, big ? { sy, oy } : null), Q = T(n.c || ')', z, r, big ? { sy, oy } : null);
      return { w: X.w + P.w + Q.w, a: X.a, d: X.d, draw(x, y) { (r ? Q : P).draw(x, y); X.draw(x + (r ? Q.w : P.w), y); (r ? P : Q).draw(x + X.w + (r ? Q.w : P.w), y); } };
    }
    return { seq, T, fs };
  }
  // words in brackets wrap like the rest of the sentence (the screen does the same in mathfmt.js): as one piece a long note was pressed into the line in smaller letters
  const open = l => l.reduce((o, n) => o.concat(n.k === 'g' && !n.pt && !n.o && n.x.filter(q => q.k === 't' && /^[\u0621-\u0652]{3,}$|^[A-Za-zÀ-ÿ]{4,}$/.test(q.t) && !FN.test(q.t)).length > 1 ? [{ k: 't', t: '(' }, ...open(n.x), { k: 't', t: ')' }] : [n]), []);
  // the block b (its text and its notation b.mx) → drawn rows no wider than max; null = the old way of drawing is enough
  function lines(ctx, b, max) {
    if (!b.mx || !b.t) return null;
    ind = b.mx.ind; c = ctx; let setHd = -1; const F0 = c.font, M0 = boxes(F0), small = k => boxes(F0.replace(/([\d.]+)px/, (m, v) => (v * k).toFixed(1) + 'px')), out = []; let M = M0; const gap = M0.fs * .28;
    const MX = max; (b.k === 't' ? String(b.mx.eng ? pre(b.t) : b.t).split('\n').filter(x => x.trim()) : b.raw ? String(b.t).split('\n') : b.k === 'ans' ? answers(b.mx.eng ? pre(b.t) : b.t, b.mx.ar).split('\n') : rows(b.mx.eng ? pre(b.t) : b.t)).reduce((l, t, i, A) => { if (b.k !== 'ans') return l.concat(t); const re = /^([^:=≈]{4,}:) +(.*[=≈].*)$/, far = x => re.test(x) && c.measureText(x.replace(/\)\/\(/g, '')).width > max * .92, q = A.some(far) && re.exec(t); return l.concat(q ? [q[1], q[2]] : [t]); }, []) /* one name too long for its value to stand beside it: every value of the box stands under its name */.forEach(t => {
      max = MX; ind = b.mx.ind && !(b.mx.r && latin(t)); const an = b.k === 'ans'; M = an && (RQ.test(t) || b.raw && /^[^=]{2,40}:$/.test(t)) ? small(1.0001) : an && /^\(.*\)$/.test(t) && note(t) ? small(1) : b.k === 'm' && t.length < 32 && ST.test(t) ? small(1.0001) : M0;
      let lb = an && (LB.exec(t) || b.raw && /^[^0-9٠-٩=:()_]{2,24}: (?=\S)/.exec(t)); if (lb) t = t.slice(lb[0].length);
      const P = parts(t, b.mx.r); P.forEach(p => { if (p.l) p.l = open(ints(p.l)); }); let R = /[\u0621-\u064A]/.test(t) || P.some(q => q.r); const N1 = out.length;
      if (lb && !R && /[\u0621-\u064A]/.test(lb[0])) { // an Arabic name and a value in x, y: the name on the right, the value after it; a value too long for the rest of the line stands below
        const n = small(1).T(lb[0].trim(), M0.fs, true); if (P.length === 1 && P[0].l && M.seq(P[0].l, M.fs, false).w + n.w + gap <= max) { R = true; P[0].in = 1; } else { out.push(Object.assign(line([{ b: n }], n.w, true, gap), { rq: 1 })); lb = null; }
      }
      const W = []; // units: { box, glue: no space before }
      if (lb) W.push({ b: small(1).T(lb[0].trim(), M0.fs, /[\u0621-\u064A]/.test(lb[0])), sp: false, lb: 1 });
      P.forEach(p => {
        if (p.raw != null) { let sp = !!lb && W.length === 1; p.raw.split(/(\s+)/).forEach(x => { if (!x) return; if (/^\s+$/.test(x)) sp = true; else if (/^[،,.؛;:]$/.test(x) && W.length && sp) { const u = W[W.length - 1], m = M.T(x, M.fs, true); W[W.length - 1] = { b: line([u, { b: m, sp: true }], u.b.w + gap * .6 + m.w, true, gap * .6), sp: u.sp, lb: u.lb, ci: 1 }; sp = false; } else { W.push({ b: M.T(x, M.fs, true), sp, ci: /^\S{1,5}[،,]$/.test(x) }); sp = false; } }); W.sp = sp; return; }
        const g = words(p.l); if (!g.length) return;
        if (p.in) { // a short run of maths stays whole, from left to right
          const whole = M.seq(p.l.filter((n, i, a) => n.k !== 's' || i && i < a.length - 1), M.fs, false);
          if (whole.w <= max) { W.push({ b: whole, sp: W.sp !== false || p.l[0].k === 's' }); W.sp = undefined; return; }
        }
        g.forEach((x, i) => { W.push({ b: M.seq(x, M.fs, p.r), sp: i > 0 || W.sp !== false, L: !!p.in, cm: /^[,،;؛:]$/.test((x[x.length - 1] || {}).t || ''), q: /^[=≈]/.test((x.find(n => n.k !== 's') || {}).t || ''), n1: x.filter(n => n.k !== 's').length === 1, th: /^[∴∵⟹⟸⇒⇐]$/.test((x.find(n => n.k !== 's') || {}).t || ''), rl: /^[=≈<>≤≥]$/.test((x.find(n => n.k !== 's') || {}).t || ''), od: /^[<>≤≥]$/.test((x.find(n => n.k !== 's') || {}).t || ''), pm: /^[+−]$/.test((x.find(n => n.k !== 's') || {}).t || '') }); }); W.sp = undefined;
      });
      if (P.some(q => q.raw != null && /[\u0621-\u064A]{3,}|[A-Za-z]{4,}/.test(q.raw)) || P.some(q => q.l && q.l.some(n => n.k === 't' && /^[\u0621-\u064A]{4,}$/.test(n.t)))) for (let i = 1; i < W.length; i++) { // «س = ٢» inside a sentence is one piece
        const a = W[i - 1], q = W[i], one = q.n1, z = one ? W[i + 1] : q; if (!q.rl || !z || !z.sp || !q.sp || a.L || z.L || a.b.w > max * .2 || z.b.w > max * .25) continue; const l = one ? [a, q, z] : [a, q], w = l.reduce((t, u, k) => t + (k ? gap : 0) + u.b.w, 0); W.splice(i - 1, l.length, { b: line(l, w, R, gap), sp: a.sp, cm: z.cm }); i--;
      }
      for (let i = 1; i < W.length - 1; i++) { // a < x < b is one thing: never cut inside
        if (!W[i].od || W[i - 1].L || W[i - 1].lb) continue; let z = i, n = 0; while (z < W.length && W[z].od && !W[z].L) { n++; z += W[z].n1 ? 2 : 1; } z = Math.min(z, W.length) - 1; if (n < 2) continue; const l = W.slice(i - 1, z + 1), w = l.reduce((t, u, k) => t + (k && u.sp ? gap : 0) + u.b.w, 0); if (w <= max) W.splice(i - 1, l.length, { b: line(l, w, R, gap), sp: l[0].sp, cm: l[l.length - 1].cm });
      }
      for (let i = 1; i < W.length; i++) { const u = W[i], a = W[i - 1]; if (u.n1 && u.cm && u.sp && u.b.w < M.fs * .45 && !a.L) { W.splice(i - 1, 2, { b: line([a, u], a.b.w + gap + u.b.w, R, gap), sp: a.sp, cm: 1 }); i--; } } // a comma never starts a line
      { // the same places to break as on the screen (hold in mathfmt.js)
        const join = (a, z) => { if (z <= a) return; const l = W.slice(a, z + 1), w = l.reduce((t, u, k) => t + (k && u.sp ? gap : 0) + u.b.w, 0); if (w > max * .8 || l.some(u => u.L || u.q || u.lb)) return; W.splice(a, z - a + 1, { b: line(l, w, R, gap), sp: l[0].sp, cm: l[l.length - 1].cm }); };
        const it = u => u && (u.cm || u.ci) && u.b.w < 4 * M.fs, e = W.length - 1;
        if (e > 3 && !it(W[e - 1]) && W[e].b.w + W[e - 1].b.w < 9 * M.fs && !/[=≈]/.test(t)) join(e - 1, e);
        for (let i = W.length - 2; i >= 0; i--) { if (!it(W[i]) || !W[i + 1] || W[i + 1].b.w > 4 * M.fs || !W[i + 1].sp) continue; let a = i; while (a > 0 && it(W[a - 1])) a--; const z = i + 1, n = z - a + 1; if (n <= 4 && !W.slice(a, z + 1).some(u => u.rl)) join(a, z); else if (n > 2 && z === e) join(z - 1, z); i = a; }
      }
      const N0 = out.length; if (b.k === 'm' && M !== M0) setHd = N0;
      const Q = [[]]; W.forEach(u => { if (u.q && Q[Q.length - 1].length) Q.push([]); Q[Q.length - 1].push(u); });
      if (Q.length > 1 && !W.some((u, i) => u.L || u.cm || i && u.th) && (b.k === 'm' || an) && P.filter(q => q.raw == null).length === 1 && !P.some(q => q.raw != null && /[\u0621-\u064A]{3,}/.test(q.raw))) { // law, substitution, result: one under the other, their = signs in one column
        const wd = l => l.reduce((t, q, i) => t + (i && q.sp ? gap : 0) + q.b.w, 0), a = wd(Q[0]), S = Q.slice(1).map(wd), all = a + S.reduce((x, y) => x + y + gap, 0);
        if (all > max || Q.length > 2 && S.some(x => x > 5.2 * M.fs)) { let off = a + gap; if (a > max * .4 || off + Math.max(...S) > max) off = M.fs * 1.1; const hang = off + M.fs * .9; let fresh = off === a + gap;
          if (!fresh) out.push(line(Q[0], a, R, gap));
          Q.slice(1).forEach((q, i) => { let r = [], w = 0, o = off, first = true; const end = () => { if (!r.length) return; if (fresh) { out.push(line(Q[0].concat(r), a + gap + w, R, gap)); fresh = false; } else out.push(line(r, w, R, gap, o)); r = []; w = 0; o = hang; first = false; };
            q.forEach((u, j) => { const v = (r.length && u.sp ? gap : 0) + u.b.w; if (r.length && u.sp && o + w + v > max) { let k = 0; r.forEach((y, n) => { if (n && y.pm) k = n; }); const T = !u.pm && k ? r.slice(k) : []; if (T.length) { r = r.slice(0, k); w = wd(r); } end(); r = T; w = wd(T) + (T.length ? gap : 0) + u.b.w; } else w += v; r.push(u); }); end(); });
          return; } }
      if (W.length > 4 && W.slice(0, -1).every(u => u.cm)) { // a list on several lines: lines of about the same length
        const fit = m => { let n = 1, x = 0; W.forEach((u, i) => { const v = (x && u.sp ? gap : 0) + u.b.w; if (x && x + v > m) { n++; x = u.b.w; } else x += v; }); return n; }; const n = fit(max); if (n > 1) { let m = max; while (m > max * .4 && fit(m - M.fs * .4) === n) m -= M.fs * .4; max = m; }
      }
      const O0 = out.length; let row = [], w = 0; const end = () => { if (row.length) out.push(line(row, w, R, gap)); row = []; w = 0; };
      W.forEach(u => { const add = (row.length && u.sp ? gap : 0) + u.b.w; if (row.length && u.sp && w + add > max) { let k = 0; row.forEach((q, i) => { if (q.cm) k = i + 1; }); const wd = l => l.reduce((t, q, i) => t + (i && q.sp ? gap : 0) + q.b.w, 0), T = u.q && k && k < row.length ? row.slice(k) : []; if (T.length && wd(T) < max * .3) { row = row.slice(0, k); w = wd(row); end(); row = T; w = wd(T) + gap + u.b.w; } else { end(); w = u.b.w; } } /* «د هـ» goes down with its «= ٢ سم» */ else w += add; row.push(u); }); end();
      if (an && t.length < 60 && /:$/.test(t) && !/=/.test(t)) out.slice(N1).forEach((L, i) => { L.rq = 1; if (!i) L.nm = t; }); // the name of a part stays with its results
      // no single short thing (60°) and no bare result (= 13 N) alone on the last line: what stands before it comes along
      if (out.length > O0 + 1) { const Z = out[out.length - 1], Y = out[out.length - 2]; const lone = Z.U[0].q && Z.U.length < 4 && Z.w < max * .3 && Y.U.length > 1 && Y.U[Y.U.length - 1].q && Y.U[Y.U.length - 1].b.w + gap + Z.w < max; if (lone || Z.U.length === 1 && Z.w < MX * .12 && Y.U.length > 3) { const u = Y.U[Y.U.length - 1], y = Y.U.slice(0, -1), wd = l => l.reduce((t, q, i) => t + (i && q.sp ? gap : 0) + q.b.w, 0); Z.U[0].sp = true; const z = [u, ...Z.U]; out.splice(-2, 2, line(y, wd(y), R, gap), line(z, wd(z), R, gap)); } }
    });
    max = MX; out.forEach(L => { if (L.w > max) L.k = max / L.w; });
    if (setHd >= 0 && out[setHd] && setHd === out.length - 1) out[setHd].hd = 1; // a small heading stays with its line
    return out.length ? out : null;
  }
  function line(row, w, R, gap, off) {
    off = off || 0;
    const U0 = row.slice();
    if (R) for (let i = 0; i < row.length; i++) { // Latin words inside an Arabic line keep their own order
      let j = i; while (row[j] && row[j].L) j++; if (j - i < 2) { if (j > i) i = j - 1; continue; }
      const q = row.slice(i, j), sp = q.map(u => u.sp); row.splice(i, j - i, ...q.reverse().map((u, k, a) => ({ b: u.b, sp: k ? sp[a.length - k] : sp[0] }))); i = j - 1;
    }
    return { U: U0, w: w + off, a: Math.max(...row.map(u => u.b.a)), d: Math.max(...row.map(u => u.b.d)), k: 1, draw(x, y) { let p = R ? x + w : x + off; row.forEach((u, i) => { const g = i && u.sp ? gap : 0; if (R) { p -= g + u.b.w; u.b.draw(p, y); } else { p += g; u.b.draw(p, y); p += u.b.w; } }); } };
  }
  // the same block as separate written lines, for files whose text can be edited (svoffice.js): { t, name, R, hd, P: [{ raw } | { r, l, in }] }
  function read(b) {
    if (!b.mx || !b.t) return null; const o = ind, an = b.k === 'ans', src = b.mx.eng ? pre(b.t) : b.t;
    try {
      ind = b.mx.ind;
      return (b.k === 't' ? String(src).split('\n').filter(x => x.trim()) : b.raw ? String(b.t).split('\n') : an ? answers(src, b.mx.ar).split('\n') : rows(src)).map(t => {
        ind = b.mx.ind && !(b.mx.r && latin(t)); const hd = an && (RQ.test(t) || b.raw && /^[^=]{2,40}:$/.test(t)) || b.k === 'm' && t.length < 32 && ST.test(t), lb = an && (LB.exec(t) || b.raw && /^[^0-9٠-٩=:()_]{2,40}: (?=\S)/.exec(t));
        const v = lb ? t.slice(lb[0].length) : t, P = parts(v, b.mx.r); P.forEach(p => { if (p.l) p.l = ints(p.l); });
        return { t: v, name: lb ? lb[0].trim() : '', R: /[\u0621-\u064A]/.test(v) || P.some(q => q.r), hd, nt: an && /^\(.*\)$/.test(v) && note(v), P };
      });
    } finally { ind = o; }
  }
  // draws one row with its start (right edge in Arabic) at x
  function draw(ctx, L, x, y, right) { c = ctx; c.save(); c.translate(right ? x - L.w * L.k : x, y); if (L.k !== 1) c.scale(L.k, L.k); L.draw(0, 0); c.restore(); }

  // ---------- the answer as it arrives: digits like the question's, no leftover sin/cos
  const LF = { sin: 'جا', cos: 'جتا', tan: 'ظا', sec: 'قا', csc: 'قتا', cot: 'ظتا', ln: 'لو_هـ', log: 'لو', lim: 'نهـا' };
  const LT = { x: 'س', y: 'ص', z: 'ع', n: 'ن', r: 'ر', 'θ': 'هـ' };
  const prime = t => t.replace(/([\u0621-\u064A]ـ?\u0305)(?=[\u0621-\u064A]ـ?\u0305)/g, '$1 ').replace(/([\u0621-\u064A]ـ?)\/\/\//g, '$1‴').replace(/([\u0621-\u064A]ـ?)\/\//g, '$1″').replace(/(^|[\s(\[{=+−×÷∴∵⟹،,-])([دقرهوت]ـ?)\/(?=\s?\(\s*[−-]?(?:[\u0621-\u064A]ـ?|[0-9٠-٩.٫]{1,5})\s*\))/g, '$1$2′'); // د/(س) is the derivative; ٩س/(١٦ص) is a fraction
  // a page just read: the reader sometimes writes 48 for a printed ٤٨, but it also says which digits the page has
  function page(L, dg) {
    L = (Array.isArray(L) ? L : []).filter(a => a && a.text);
    // the shape that the photo shows (a round cake, a square one), kept for the drawing: the words of the problem often leave it open
    try { const o = JSON.parse(localStorage.getItem('mwk.shapes')) || {}, kq = t => window.MWKidAsk ? MWKidAsk.shapeKey(t) : ''; L.forEach(a => { const k = kq(a.text); if (!k) return; delete o[k]; if (/^(?:round|rect|square)$/.test(a.shape)) o[k] = a.shape; }); const q = Object.keys(o); while (q.length > 60) delete o[q.shift()]; localStorage.setItem('mwk.shapes', JSON.stringify(o)); } catch (x) { }
    const all = L.map(a => a.text).join(' '), on = dg || dg == null && /[٠-٩]/.test(all);
    L.forEach(a => { const s = String(a.text); if (/[\u0621-\u064A]/.test(s) && !/[A-Za-z]/.test(nobr(s))) { a.text = prime(s); if (on) { a.text = ad(a.text); a.label = ad(a.label || ''); } else a.text = num(a.text); } });
  }
  // an Arabic sheet is answered in Arabic and an English one in English; the language buttons above the answer still translate it
  function lang(L, own) {
    const s = L.map(a => a.text || '').join(' '), a = (s.match(/[\u0621-\u064A]{3,}/g) || []).length, b = (s.replace(/(sin|cos|tan|log|lim)/g, '').match(/[A-Za-zÀ-ÿ]{3,}/g) || []).length;
    return a > b ? 'ar' : b && own === 'ar' ? 'en' : own;
  }
  // the app's own engine may only solve or correct a bare sum or equation: choices, words and Arabic symbols it can misread
  const plain = t => { t = String(t || '').trim(); return !/\n/.test(t) && rows(t).length < 2 && !rtl(t) && t.length < 90 && (t.replace(/(sin|cos|tan|log|lim)/g, '').match(/[\u0621-\u064AA-Za-z]{3,}/g) || []).length < 4; };
  function fix(h) {
    if (h && h.answer) h.answer = String(h.answer).replace(/\s*[∎■]\s*$/, ''); // the end-of-proof square means nothing to a student
    if (!h || !h.steps) return; west(h); if (!rtlOf(h)) return; const ind = indOf(h);
    const own = !/[A-Za-zθ]/.test(nobr(h.problem));
    const ta = every(h).some(x => /(?:^|[^\u0621-\u064A])ط(?![\u0621-\u064A])/.test(x.m || '')); // π or ط is the solution's own choice (Kuwait prints π); one solution never mixes the two
    const par = /(^|\s)\/\/(?=\s)/.test(h.problem) && !/∥/.test(h.problem);
    const f = t => { t = prime(String(t || '')); if (par) t = t.replace(/\s*∥\s*/g, ' // '); if (own) t = t.replace(/(^|[^A-Za-z\\])([xyznrθ])(?![A-Za-z′])/g, (m, a, l) => a + LT[l]); if (own && ta && !/π/.test(h.problem)) t = t.replace(/π/g, 'ط'); t = t.replace(/ أ،(?= [س-ي] =)/g, ' أو'); t = t.replace(/(^|[^A-Za-z])(sin|cos|tan|sec|csc|cot|ln|log|lim)(?![A-Za-z])/g, (m, a, w) => a + LF[w]); return ind ? ad(t) : num(t); };
    h.problem = num(h.problem);
    ['answer', 'given', 'required', 'construction'].forEach(k => { if (h[k]) h[k] = f(h[k]); }); every(h).forEach(x => { x.t = f(x.t); x.m = f(x.m); }); extra(h, f);
  }
  // the time on a clock (12:47) is never turned round, unlike a ratio (2:10)
  function clock(e) {
    if (!e || e._ck) return; e._ck = 1; if (!/الساعة\s*(?:هي\s*)?[0-9٠-٩]{1,2}:[0-5٠-٥][0-9٠-٩]/.test([e.problem || e.q, e.answer].concat(every(e).map(x => (x.t || '') + ' ' + (x.m || ''))).join(' '))) return;
    const tm = t => t.replace(/(^|[^0-9٠-٩:])([0-9٠-٩]{1,2}):(?=[0-5٠-٥][0-9٠-٩](?![0-9٠-٩]))/g, '$1$2:\u2060');
    ['problem', 'q', 'answer', 'given', 'required', 'construction'].forEach(k => { if (typeof e[k] === 'string') e[k] = tm(e[k]); }); every(e).forEach(x => { if (x.t) x.t = tm(x.t); if (x.m) x.m = tm(x.m); }); extra(e, tm);
  }
  function marks(e) { clock(e); if (!e || e._num) return; e._num = 1; ['problem', 'q', 'answer', 'given', 'required', 'construction'].forEach(k => { if (typeof e[k] === 'string') e[k] = num(e[k]); }); every(e).forEach(x => { if (x.t) x.t = num(x.t); if (x.m) x.m = num(x.m); }); extra(e, num); west(e); }
  const of = e => { const o = of0(e); if (o) o.ar = !!(e._arx || e._ar) || inAr(e); return o; }, of0 = e => e && e._arx ? { ind: !!e._arx.d, r: true, eng: 1 } : e && e._ar && window.MWNt && !e.error && S && S.sl() === 'ar' ? { ind: !!e._ar.d, r: true, eng: 1 } : e && e.photo && (marks(e), 1) && Array.isArray(e.steps) && !(e.check === 'engine' || e.check === 'fixed') ? { ind: indOf(e), r: rtlOf(e) && /[\u0621-\u064A]/.test(every(e).map(x => x.m + x.t).join('')) } : e && Array.isArray(e.steps) && !e.error ? { ind: false, r: false, eng: 1 } : null;
  const ord = a => cur && cur.r && cur.ind ? ad(a) : String(a); // step numbers in the solution's own digits
  // the step numbers of one sheet are written with one kind of digits, those of the sheet: never ١٢٣ in one question and 123 in the next
  const arno = e => { const M = window.Solver && Solver.last && Solver.last.multi; if (!(M && e && e.photo && M.length > 1 && M.some(x => x === e || x.problem === e.problem || x.label === e.label))) return arno1(e); if (kindOf.L !== M) { kindOf.L = M; const t = M.map(x => x.problem || '').join('\n'), a = (t.match(/[٠-٩]/g) || []).length, b = (itemNo(nobr(t)).match(/[0-9]/g) || []).length; kindOf.v = a + b ? a >= b && a > 0 : arno1(M[0]); } return kindOf.v; }, kindOf = {};
  const arno1 = e => e && (e._arx || e._ar) ? !!(e._arx || e._ar).d : !(e && e.photo && Array.isArray(e.steps)) ? /[٠-٩]/.test(e ? e.answer + every(e).map(x => x.m).join('') : '') : indOf(e) || !/[0-9]/.test(itemNo(nobr(e.problem || '')));
  // a steep curve (a fifth power, an exponential) would squash everything near the marked points flat: then the graph shows what happens there
  window.MWYR = (c, p, v, x) => { let a = 0, b = 0; (p.length ? p : [0]).forEach(q => { for (let i = -10; i <= 10; i++) c.forEach(A => { const y = A.fx(q + i / 10); if (isFinite(y)) { a = Math.min(a, y); b = Math.max(b, y); } }); }); return b - a > 0 && x - v > 60 * (b - a) ? [a - (b - a) * .35, b + (b - a) * .35] : null; };
  window.MWMx = { put(l, box, r, i) { const o = ind; ind = !!i; try { put(l, box, r); } finally { ind = o; } }, num, ord, arno, latin, dom, lines, covers, draw, fix, copy, page, lang, plain, of, parse, rtl, rows, answers, steps, whole: prep, show(n, t, e) { const old = cur; cur = of(e); n.classList.add('sv-tt'); try { return dom(n, t); } finally { cur = old; } }, mend, read };
  const S = window.Solver;
  if (S) ['_render', 'renderHints'].forEach(k => { const f = S[k]; if (f) S[k] = function (e) { e = k === '_render' ? steps(e) : prep(e); arguments[0] = e; const old = cur; cur = of(e); hold = k === 'renderHints' ? cur : null; try { return f.apply(this, arguments); } finally { cur = old; } }; });
  // a question that mixes Arabic words with x, y maths is unreadable in a plain text box: once solved it is shown typeset; a tap goes back to writing
  if (S && S.wipeSee) {
    let q = null; const off = () => { if (q) { q.remove(); q = null; S.input.classList.remove('sv-hid'); } };
    const on = () => { const t = S.input, v = t && t.value.trim(); off(); if (!v || !t.parentNode || document.activeElement === t || !/[\u0621-\u064A]{3,}/.test(v) || !latin(v) || !/[=^/+*−-]/.test(v)) return;
      q = el('sv-qv'); q.dir = 'rtl'; q._v = t.value; const c0 = cur; cur = { ind: false, r: false, eng: 1 }; try { window.MWQ.br(v).split('\n').forEach(x => { const d = document.createElement('div'); q.appendChild(d); if (!dom(d, x)) d.textContent = x; }); } finally { cur = c0; }
      q.onclick = () => { off(); t.focus(); }; t.parentNode.insertBefore(q, t); t.classList.add('sv-hid'); };
    const w0 = S.wipeSee, k0 = S.key, r0 = S.run; S.wipeSee = function () { if (q && q._v !== this.input.value) off(); return w0.apply(this, arguments); };
    if (k0) S.key = function () { off(); return k0.apply(this, arguments); };
    S.run = function () { off(); const r = r0.apply(this, arguments); setTimeout(on, 0); return r; };
    document.addEventListener('focusin', e => { if (q && e.target === S.input) off(); });
  }
})();
