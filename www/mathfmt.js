/* One typesetter for every screen (MWTx): lessons, examples, practice, exams, answers, tools.
   Text → prose and mathematics. Prose is left to the browser. Every piece of mathematics is read into a tree and drawn by the
   shared drawing code (svmath.js) inside one element with its own fixed direction: Arabic symbols from right to left, Latin
   symbols from left to right. A number is always ONE isolated piece, so ٩٫٨ can never come out as ٨٫٩ whatever stands around it.
   Nothing is ever reversed by hand and the stored text is never changed. Must parse on Chromium 80. */
(function () {
  'use strict';
  const A = '\u0621-\u064A\u066E-\u06D3', H = '\u0640\u064B-\u0652\u0670', D = '0-9\u0660-\u0669', C = '\u0300-\u036f\u20d0-\u20ff';
  const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻⁽⁾ⁿˣʸʳᵏᵐᵗᵃᵇᶜᵘᵛʰ', SUPT = '0123456789+−()nxyrkmtabcuvh', SUPA = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9', '+', '−', '(', ')', 'ن', 'س', 'ص', 'ر', 'ك', 'م', 'مد'];
  const SUB = '₀₁₂₃₄₅₆₇₈₉₊₋ₙₐₓₖₘᵢᵣᵧᵤⱼ', SUBT = '0123456789+−naxkmiryuj';
  const FNL = 'sinh|cosh|tanh|sech|csch|coth|Var|Area|arcsin|arccos|arctan|sin|cos|tan|sec|csc|cot|log|ln|lim|exp|det|max|min', FNA = 'جتا|ظتا|قتا|جا|ظا|قا|لو';
  const FN = new RegExp('^(' + FNL + '|' + FNA + '|نه[ـ]*ا)$');
  const FNB = new RegExp('^(' + FNL + '|' + FNA + ')((?:_[^\\s_^/{]+|\\^[^\\s_^/({]+|[_^]\\{[^{}]*\\}|[⁰¹²³⁴-⁹⁻₀-₉])*)[ \u00a0](?=\\S)');
  const UL = 'km|m|cm|mm|dm|kg|g|mg|N|L|ml|mL|J|W|Pa|rad|rev|mol|mi|ft|in|h|hr|s|min|sec|gm|kgm|cm²|m²|km²|cm³|m³|mm²|mm³|QR|SR|KD|AED|EGP|SAR|bits?';
  const UA = 'م|كم|سم|مم|دسم|جم|كجم|ث\\.?كجم|ثقل|داين|نيوتن|جول|وات|واط|لتر|مل|ل|ث|ثانية|س|ساعة|د|دقيقة|يوم|رطل|جنيه|ريال|دينار|درهم|درجة';
  const NU = new RegExp('^(' + UL + '|' + UA + '|kN|MJ|kJ|kW|كيلومتر|متر|rad|mol|لترًا|جم\\.م|كجم\\.م)$'), DU = new RegExp('^(h|hr|s|min|sec|L|m|cm|cm³|m³|m²|cm²|mL|kg|g|N|ث|ثانية|س|ساعة|د|دقيقة|لتر|ل|م|سم|سم³|م³|سم²|م²|يوم|كجم|hour|day|week)$');
  const WU = /^(?:نيوتن|جول|وات|واط|لتر|ثانية|ساعة|دقيقة|يوم|رطل|جنيه|ريال|دينار|درهم|درجة)$/; // units that are whole words
  const UNIT = new RegExp('^(' + UL + '|' + UA + ')$');
  const AD = '٠١٢٣٤٥٦٧٨٩', VF = { '½': '12', '⅓': '13', '⅔': '23', '¼': '14', '¾': '34', '⅕': '15', '⅖': '25', '⅗': '35', '⅘': '45', '⅙': '16', '⅚': '56', '⅛': '18', '⅜': '38', '⅝': '58', '⅞': '78' };
  // digits, decimal point and thousands mark in Arabic form; the order of the characters never changes
  const ad = s => String(s).replace(/([0-9])\.(?=[0-9])/g, '$1٫').replace(/([0-9]),(?=[0-9]{3}(?![0-9]))/g, '$1٬').replace(/[0-9]/g, d => AD[d]).replace(/%/g, '٪');
  // a number written with ٠-٩ but with a Latin comma or full stop gets the Arabic decimal mark (٫), or the thousands mark (٬)
  function num(s) {
    if (!/[٠-٩]/.test(s)) return s;
    if (/^[٠-٩]{1,3}(?:,[٠-٩]{3})+$/.test(s) && !/^٠/.test(s)) return s.replace(/,/g, '٬');
    return s.replace(/([٠-٩])[.,](?=[٠-٩]{1,6}$)/, '$1٫');
  }
  const RN = new RegExp('^(?:[0-9]{1,3}(?:[\u202f\u2009][0-9]{3})+(?:\\.[0-9]+)?|[٠-٩]{1,3}(?:[\u202f\u2009\u00a0][٠-٩]{3}(?![٠-٩]))+(?:[.٫][٠-٩]+)?|[0-9]{1,3}(?:\u00a0[0-9]{3}(?![0-9]))+(?:\\.[0-9]+)?|[0-9]{1,3}(?:,[0-9]{3}(?![0-9]))+(?:\\.[0-9]+)?|[0-9]+(?:\\.[0-9]+)?|[٠-٩]+(?:[.٫,٬][٠-٩]+)*)');
  const RLA = new RegExp('^[A-Za-z\u0370-\u03ffℂℓℕℝℤŷȳÂ]'), RAR = new RegExp('^[' + A + '][' + A + H + ']*');
  const OPEN = '([{⟨⌊⌈⟦', CLOSE = ')]}⟩⌋⌉⟧';
  const LINK = /^(?:و|أو|عندما|حيث|إذا|بشرط|لكل|and|or|when|where|if|for)$/; // a word between two relations: a line may break before it
  const REL = /^[=≈≠<>≤≥≅≡∼→←↔⇒⇐⇔⟹⟸⟶⟵⟷⟺∈∉⊂⊄⊆∴∵:∥⊥∣]$/, BIN = /^[+−×÷±∓·∪∩∘∧∨⋅\-]$/, OPS = /^[=≈≠<>≤≥≅≡∼→←↔⇒⇐⇔⟹⟸⟶⟵⟷⟺∈∉⊂⊄⊆∴∵:∥⊥∣+−×÷±∓·∪∩∘∧∨⋅\-,،;؛]$/;
  const T = t => ({ k: 't', t }), S = g => g ? { k: 's', g: 1 } : { k: 's' };

  const RXC = {}, RX = (t, f) => { const k = (f || '') + t; return RXC[k] || (RXC[k] = new RegExp(t, f)); }; // built once each
  // ب د/د جـ is one segment over another, never ب × (د/د) × جـ: the letters of a segment, an angle or a triangle on both sides of the bar.
  // f gets the whole numerator, what was between, the whole denominator and gives back the text for this fraction
  const SL = '[\u0621-\u064A]ـ?[\u0304\u0305]?', SGF = new RegExp('(^|[^\u0621-\u0652])((?:[△∠Δ][ \u00a0]?)?)(' + SL + '(?:[ \u00a0]' + SL + '){0,2}[²³]?|[0-9٠-٩]+(?:[.٫,][0-9٠-٩]+)?)( ?\\/ ?)(?!\\/)((?:[△∠Δ][ \u00a0]?)?)(' + SL + '(?:[ \u00a0]' + SL + '){0,2}[²³]?(?![\u0621-\u0652²³(′″\\/])|(?=[0-9٠-٩]))', 'g');
  const SGO = /(?:[△∠Δ] ?(?:[A-Z]{1,3}|[\u0621-\u064A]ـ?|\([^()]{1,14}\))|\|[^|=+]{1,9}\|)/.source, SGP = new RegExp('(' + SGO + ')( ?\\/ ?)(' + SGO + ')(?![A-Za-z\u0621-\u064A])', 'g'); // ∠أ/∠ب, △ABC/△DEF, |أ ب|/|جـ د|
  const SGW = new RegExp('(?<![\u0621-\u0652])' + SL + '(?:\u00a0' + SL + '){1,2}(?=[²³]? ?\\/)|\\/ ?(?:[△∠Δ][ \u00a0]?)?' + SL + '(?:\u00a0' + SL + '){1,2}(?![\u0621-\u0652])', 'g');
  const segs = (t, f) => { t = String(t); if (t.indexOf('/') < 0) return t; t = t.replace(SGP, (m, n, b, d) => f(n, b, d, 1)); if (!/[\u0621-\u064A]ـ?[\u0305²³]?(?:[ \u00a0]| ?\/ ?[△∠Δ]?[ \u00a0]?[\u0621-\u064A]ـ?\u0305?[ \u00a0])/.test(t)) return t;
    return t.replace(SGF, (m, b, pn, n, sl, pd, d, at) => {
      let N = n.split(/[ \u00a0]/), D = d.split(/[ \u00a0]/), hd = '', tl = ''; const num = /^[0-9٠-٩]/.test(n), w = x => /^و\u0305?$/.test(x), cutN = k => { hd = N.slice(0, N.length - k).join(' ') + ' '; N = N.slice(-k); }, cutD = k => { tl = ' ' + D.slice(k).join(' '); D = D.slice(0, k); };
      if (!d) { if (num || N.length < 2) return m; if (N.length > 2 && w(N[0])) cutN(N.length - 1); else if (w(N[0]) && !pn && !/(^|[=+−×÷(])\s*$/.test(t.slice(0, at) + b)) return m; }
      else if (N.length > 1 && D.length > 1) { if (N.length > 2 && D.length > 2 && !pn && !pd && w(N[0]) && w(D[2])) { cutN(2); cutD(2); } if (N.length > D.length && !pn) cutN(D.length); if (D.length > N.length && !pd) cutD(N.length); }
      else if (N.length > 1) { /* ع م/ث is a speed */ if (!pn && /^م$/.test(N[N.length - 1]) && /^[ثسد][²]?$/.test(D[0])) return m; if (w(N[0]) && N.length > 2) cutN(N.length - 1); else if (w(N[0]) && !/(^|[=+−×÷(])\s*$/.test(t.slice(0, at) + b)) return m; }
      else if (D.length > 1) { if (w(D[1]) || !D.slice(0, 2).every(x => /^[أابجدهمن]/.test(x)) || !/[أبجه]/.test(D[0] + D[1]) || !num && !/^[أابجدهمنسصعقحلر]/.test(n)) return m; if (D.length > 2 && !pd) cutD(2); }
      else return m;
      return b + (hd && f ? hd : hd) + f(pn + N.join(' '), sl, pd + D.join(' ')) + tl; }); };
  // ---------- reader: one expression → nodes (see svmath.js for the kinds)
  // «د⃡هـ⃡»: the sign of a line on each letter is the sign over both; the letters of the page have no picture for it
  const over2 = t => /\u20e1/.test(t) ? t.replace(/([\u0621-\u064A]ـ?|[A-Z])\u20e1(ـ?)[\s\u00a0]?([\u0621-\u064A]ـ?|[A-Z])\u20e1(ـ?)/g, (m, a, b, c, d) => a + b + (/[A-Z]/.test(a) ? '' : ' ') + c + d + '↔').replace(/(?<![A-Za-z\u0621-\u0652ـ])([\u0621-\u064A]ـ?|[A-Z])[\s\u00a0]?([\u0621-\u064A]ـ?|[A-Z])\u20e1(ـ?)/g, (m, a, b, c) => a + (/[A-Z]/.test(a) ? '' : ' ') + b + c + '↔').replace(/\u20e1/g, '') : t;
  const LINE = /^((?:[\u0621-\u064A]ـ?\s?){2}|[A-Z]{2})(?<!\s)\s?↔/;
  function read(src, o) { // o.r: right to left, o.ind: ٣٢١ digits
    src = over2(String(src)).replace(/ ~ /g, ' ∼ ');
    const s = src, r = o.r; let i = 0;
    const dg = x => o.ind ? ad(x) : x, dg2 = x => dg(num(x)), one1 = x => ({ k: 't', t: x });
    const close = a => { let n = 0; for (let j = a; j < s.length; j++) { if (OPEN.indexOf(s[j]) >= 0) n++; else if (CLOSE.indexOf(s[j]) >= 0 && !--n) return j; } return -1; };
    const sub = t => read(t, o), strip = l => l.length === 1 && l[0].k === 'g' && l[0].o === '(' && !l[0].x.some(n => n.k === 't' && /^[,،]$/.test(n.t)) ? (l[0].x.b = 1, l[0].x) : l;
    const small = (t, up) => { const S0 = up ? SUP : SUB; let out = ''; for (const c of t) { const j = S0.indexOf(c); out += up && r && SUPA[j] || (up ? SUPT : SUBT)[j]; } return out; };
    // √ ^ _ take one thing: a bracket, a signed number, or one letter
    function arg(root) {
      while (root && /[ \u00a0]/.test(s[i] || '')) i++;
      const c = s[i];
      if (c === '(' || c === '{') { const e = close(i); if (e > 0) { const x = sub(s.slice(i + 1, e)); i = e + 1; if (c === '(') x.b = 1; return x; } }
      const out = []; if (/[−\-+]/.test(c || '')) { out.push(T(c === '+' ? '+' : '−')); i++; }
      const m = RN.exec(s.slice(i)); if (m) { i += m[0].length; out.push(T(dg2(m[0]))); return out; }
      if (root && /^[√∛∜]/.test(s.slice(i))) return out.concat(one());
      const l = RLA.exec(s.slice(i)) || RX('^[' + A + '][' + H + ']*').exec(s.slice(i)) || /^[∞□☐]/.exec(s.slice(i));
      if (l) { let t = l[0]; i += t.length; while (RX('[' + C + ']').test(s[i] || '')) t += s[i++]; out.push(...bars(t)); if (root) { let u = ''; while (/[²³]/.test(s[i] || '')) u += s[i++]; if (u) out.push({ k: 'u', u: [T(small(u, 1))], l: null }); let d = ''; while (SUB.indexOf(s[i] || ' ') >= 0) d += s[i++]; if (d) out.push({ k: 'u', u: null, l: [T(dg(small(d)))] }); } }
      return out;
    }
    // bars, arrows and arcs over letters
    function bars(w) {
      if (!RX('[' + C + ']').test(w)) return [T(w)];
      const ht = /^([\u0621-\u064A]ـ?)\u0302$/.exec(w); if (ht) return [{ k: 'o', hat: 1, x: [T(ht[1])] }]; // ص̂: most Arabic fonts put this mark in the wrong place
      const out = [], re = new RegExp('((?:[^' + C + '][\u0304\u0305\u033f])+)|([^' + C + '])\u0361([^' + C + '])|([^' + C + ']+)\u20d7|([^' + C + ']+(?:[' + C + ']+)?)|([' + C + ']+)', 'g'); let m;
      while ((m = re.exec(w))) {
        if (m[1]) out.push({ k: 'o', bar: 1, x: [T(m[1].replace(/[\u0304\u0305\u033f]/g, ''))] });
        else if (m[2]) out.push({ k: 'o', arc: 1, x: [T(m[2] + m[3])] });
        else if (m[4]) out.push({ k: 'o', x: [T(m[4])] });
        else out.push(T(m[5] || m[6]));
      }
      return out;
    }
    const cells = q => { const o2 = ['']; let z = 0; for (const h of q) { if (OPEN.indexOf(h) >= 0) z++; if (CLOSE.indexOf(h) >= 0) z--; if (!z && /[،,]/.test(h)) o2.push(''); else o2[o2.length - 1] += h; } return o2.map(y => y.replace(/^[ \u00a0]+|[ \u00a0]+$/g, '')); };
    const rowsOf = t => { const R = []; let z = 0, a = -1; for (let j = 0; j < t.length; j++) { if (t[j] === '[' && !z++) a = j + 1; else if (t[j] === ']' && !--z) R.push(t.slice(a, j)); else if (OPEN.indexOf(t[j]) >= 0 && t[j] !== '[') z++; else if (CLOSE.indexOf(t[j]) >= 0 && t[j] !== ']') z--; } return R; };
    const brace2 = () => { const v = []; while (s[i] === '{' && v.length < 2) { const e = close(i); if (e < 0) break; v.push(sub(s.slice(i + 1, e))); i = e + 1; } return v; };
    function one() {
      const c = s[i], z = s.slice(i); let n, m;
      if ((m = LINE.exec(z)) && !RX('[A-Za-z' + A + H + ']$').test(s.slice(0, i))) { i += m[0].length; return [{ k: 'o', lr: 1, x: [T(m[1].replace(/\s+/g, '\u00a0'))] }]; } // «أ جـ↔»: the line through two points, as in svmath.js
      if ((c === '^' || c === '_') && s[i + 1] === '{' || SUB.indexOf(c) >= 0) { // ^{n}C_{r}, ₅C₂ : marks before the letter
        const g = marks(); if (g.u || g.l) return [{ k: 'u', u: g.u, l: g.l, pre: 1 }]; i++; return [T(c)];
      }
      if (SUP.indexOf(c) >= 0) { // a raised mark with nothing before it: the index of a root, or ⁿC₂
        let u = ''; while (SUP.indexOf(s[i] || ' ') >= 0) u += s[i++];
        if (/^[√∛∜]/.test(s.slice(i))) { i++; const x = arg(1); n = [{ k: 'r', c: '√', ix: [T(dg(small(u, 1)))], x }]; }
        else n = [{ k: 'u', u: [T(dg(small(u, 1)))], l: null, pre: 1 }];
        if (n[0].k === 'u') return n;
      } else if (VF[c]) { i++; n = [{ k: 'f', n: [T(dg(VF[c][0]))], d: [T(dg(VF[c][1]))] }]; }
      else if (/[√∛∜]/.test(c)) { i++; n = [{ k: 'r', c, x: arg(1) }]; }
      else if ((m = /^(\[|\||\{)\s*\[/.exec(z)) && (m[1] !== '|' || /^\|\s*\[[^\]]*\]\s*[,،]\s*\[/.test(z))) { // [[..],[..]] matrix, |[..],[..]| determinant, {[..],[..]} rule by cases
        const e = m[1] === '|' ? (() => { let q = 0; for (let j = i + 1; j < s.length; j++) { if (OPEN.indexOf(s[j]) >= 0) q++; else if (CLOSE.indexOf(s[j]) >= 0) q--; else if (s[j] === '|' && !q) return j; } return -1; })() : close(i);
        const R = e > 0 && rowsOf(s.slice(i + 1, e)); if (R && R.length && !s.slice(i + 1, e).replace(/\[[^]*\]/, '').trim()) { n = [{ k: 'm', d: m[1] === '|', cs: m[1] === '{', x: R.map(q => cells(q).map(sub)) }]; i = e + 1; } else { i++; return [T(c)]; }
      }
      else if ((m = /^(lim|نه[ـ]*ا)[ \u00a0]?_?([({])/.exec(z)) && (() => { const a = i + m[0].length - 1, e = close(a); return e > 0 && (m[2] === '{' || /[→←]/.test(s.slice(a, e))); })()) { const a = i + m[0].length - 1, e = close(a); n = [{ k: 'l', t: m[1], x: sub(s.slice(a + 1, e)) }]; i = e + 1; return n; }
      else if (/[Σ∑∏]/.test(c)) { i++; const v = brace2(); let u = v[0] || null, l = v[1] || null; const g = marks(); u = u || g.u; l = l || g.l; return u || l ? [{ k: 'l', t: '∑' === c || c === 'Σ' ? '∑' : c, x: l || [], up: u }] : [{ k: 't', t: '∑', big: 1 }]; }
      else if (/[∫∮]/.test(c)) { i++; const v = brace2(); const g = marks(); return [{ k: 'i', u: v[0] || g.u, l: v[1] || g.l }]; }
      else if (OPEN.indexOf(c) >= 0 || c === ']' && /^\][^\[\]]*[,،][^\[\]]*[\[\]]/.test(z)) {
        const hf = c === ']' ? /^\][^\[\]]*[\[\]]/.exec(z) : c === '[' ? /^\[[^\[\]]*[,،][^\[\]]*\[/.exec(z) : null, e = hf ? i + hf[0].length - 1 : close(i); if (e < 0) { i++; return [T(c)]; }
        n = [{ k: 'g', o: c, c: s[e], x: sub(s.slice(i + 1, e)) }]; i = e + 1;
      }
      else if (/[|‖]/.test(c)) { const e = s.indexOf(c, i + 1), p = s[i - 1] || ' ', q = s.slice(i + 1, e); if (e > i + 1 && !/^[ \u00a0]*[A-Za-z]?[ \u00a0]*$|[ \u00a0]$/.test(q.length < 2 ? 'xx' : q) && /[\s=(\[{+−×÷<>≤≥,،\/\d٠-٩.\u00a0A-Za-z\u0621-\u064A)]/.test(p) && !/^[ \u00a0]/.test(q) && !/[=≤≥<>]/.test(q)) { n = [{ k: 'g', o: c, c, x: sub(q) }]; i = e + 1; } else { i++; return [T(c)]; } }
      else if ((m = RN.exec(z))) { i += m[0].length; if (/[\u0304\u0305]/.test(s[i] || '')) { let t = m[0], q = t.slice(-1); t = t.slice(0, -1); i++; while (/\d/.test(s[i] || '') && /[\u0304\u0305]/.test(s[i + 1] || '')) { q += s[i]; i += 2; } n = t ? [T(dg2(t))] : []; n.push({ k: 'o', bar: 1, x: [T(dg(q))] }); } else n = [T(dg2(m[0]))]; n[0].n = 1; }
      else if (RLA.test(z)) { m = RX('^(' + FNL + ')(?![A-Za-z\u0300-\u036f\u20d0-\u20ff])').exec(z) || RX('^(?:[A-Za-z\u0370-\u03ffℂℓℕℝℤŷȳÂ][' + C + ']*)+').exec(z); i += m[0].length; n = bars(m[0]); if (FN.test(m[0])) n[0].fn = 1; }
      else if ((m = RX('^[' + A + ']ـ?(?:\u00a0[' + A + ']ـ?){0,2}[₀-₉]?\u20d7').exec(z))) { i += m[0].length; let t = m[0].slice(0, -1), d = /[₀-₉]$/.exec(t); if (d) t = t.slice(0, -1); n = [{ k: 'o', x: [T(t)].concat(d ? { k: 'u', u: null, l: [T(dg(small(d[0])))] } : []) }]; }
      else if ((m = /^([\u0621-\u064A]ـ?)\u0302/.exec(z))) { i += m[0].length; n = [{ k: 'o', hat: 1, x: [T(m[1])] }]; }
      else if ((m = RX('^(?:[' + A + ']ـ?\u0305[ \u00a0]?)+').exec(z))) { i += m[0].replace(/[ \u00a0]$/, '').length; n = [{ k: 'o', bar: 1, x: [T(m[0].replace(/[\u0305 \u00a0]/g, '\u00a0').replace(/\u00a0+/g, '\u00a0').trim())] }]; }
      else if ((m = RAR.exec(z))) { i += m[0].length; n = [T(m[0])]; if (FN.test(m[0])) n[0].fn = 1; }
      else if ((m = /^(?:\.{2,}|…|_{2,})/.exec(z))) { i += m[0].length; return [T(m[0])]; }
      else if (c === '/' && s[i + 1] === '/') { i += 2; return [{ k: 't', t: '//', p: 1 }]; }
      else { const ch = String.fromCodePoint(s.codePointAt(i)); i += ch.length; let t = ch; while (/[\ufe0f\u200d]/.test(s[i] || '')) t += s[i++]; return [{ k: 't', t: t === '-' ? '−' : t, p: OPS.test(t) ? 1 : 0 }]; }
      const g = marks(n); if (g.u || g.l) n.push({ k: 'u', u: g.u, l: g.l }); return n;
    }
    function marks(n) { // raised and lowered marks, primes, degrees after a thing
      let u = null, l = null;
      for (;;) {
        const h = s[i]; if (!h) break;
        if (SUP.indexOf(h) >= 0) { let t = ''; while (SUP.indexOf(s[i] || ' ') >= 0) t += s[i++]; const x = [T(dg(small(t, 1)))]; if (u) { n && n.push({ k: 'u', u, l: null }); } u = x; continue; }
        if (SUB.indexOf(h) >= 0) { let t = ''; while (SUB.indexOf(s[i] || ' ') >= 0) t += s[i++]; l = (l || []).concat(T(dg(small(t)))); continue; }
        if (h === '^' && !u && i + 1 < s.length) { const j = i; i++; u = arg(); if (!u.length) { i = j; u = null; break; } continue; }
        if (h === '_' && !l && s[i + 1] !== '_') { const j = i; i++; l = arg(); if (!l.length) { i = j; l = null; break; } continue; }
        if (n && /[′″‴'’]/.test(h) && !(/[\d٠-٩]/.test(s[i - 1]) && /['’]/.test(h))) { n.push(T(/['’]/.test(h) ? '′' : h)); i++; continue; }
        if (n && /[°%٪!"]/.test(h) && !(h === '"' && !/[′'’]\s*[\d٠-٩]+$/.test(s.slice(0, i))) && !(h === '!' && s[i + 1] === '=')) { n.push(T(h === '%' && /[٠-٩]/.test(s[i - 1]) ? '٪' : h)); i++; continue; }
        break;
      }
      return { u, l };
    }
    const flat = l => l.map(n => n.k === 's' ? '' : n.t || (n.x && n.k !== 'm' ? flat(n.x) : n.k === 'u' ? '^' : '#')).join('');
    const isOp = n => n.length === 1 && n[0].k === 't' && (n[0].p || /^[,،;؛:∅]$/.test(n[0].t));
    const out = []; let run = [];
    const flush = () => { out.push(...run); run = []; };
    while (i < s.length) {
      const c = s[i];
      if (/\s/.test(c)) {
        let j = i; while (/\s/.test(s[j] || '')) j++;
        const gl = s.slice(i, j) === '\u00a0', nx = s[j], jn = nx && !OPS.test(nx) && nx !== '/';
        if (nx === '/' && s[j + 1] !== '/' && run.length) { i = j; continue; }
        if (gl && jn && run.length) { run.push(S(1)); i = j; continue; }
        flush(); out.push(S()); i = j; continue;
      }
      if (c === '/' && s[i + 1] !== '/' && run.length) {
        const save = i; i++; while (/\s/.test(s[i] || '')) i++;
        // sin x/cos x is (sin x)/(cos x); sin π/3 is sin (π/3); sin x/2 could be either, so it stays on one line as written
        const L = out.length, sp = L && out[L - 1].k === 's' ? 1 : 0, u1 = sp && (out[L - 2] || {}).k === 'u' ? 1 : 0, f0 = out[L - 1 - sp - u1], fn = sp && f0 && f0.fn, fd = FNB.exec(s.slice(i));
        const inline = () => { i = save + 1; run.push({ k: 't', t: '/', p: 1 }); flush(); };
        if (fn && fd) run = out.splice(L - 1 - sp - u1).concat(run);
        else if (fn && !(/[π°]/.test(flat(run)) || run.length === 1 && run[0].n)) { inline(); continue; }
        // the numerator: what is written against the bar. A whole number before a fraction (2 1/3) and a limit sign stay outside
        let k = 0; run.forEach((n, j) => { if (n.k === 'l' || n.k === 'i') k = j + 1; }); while (run[k] && run[k].k === 's') k++;
        const R = run.slice(k); let hd = run.slice(0, k);
        if (R.length >= 3 && R[R.length - 1].n && R[R.length - 2].k === 's' && R[R.length - 3].n) { hd = hd.concat(R.splice(0, R.length - 1)); hd[hd.length - 1] = { k: 's', h: 1 }; }
        if (!R.length) { inline(); continue; }
        const unit = flat(R.filter(n => n.k !== 'u')), u0 = R.length > 1 && R[0].n ? flat(R.slice(1).filter(n => n.k !== 'u')) : unit;
        const du = RX('^[A-Za-z' + A + ']+[²³]?').exec(s.slice(i)); if (du && NU.test(u0.replace(/^.*(?=جم\.م)/, '')) && DU.test(du[0]) && !(u0 === unit && /^[A-Za-z]$/.test(u0) && /^[A-Za-z]$/.test(du[0]) && !/^(m|N)$/.test(u0))) { inline(); continue; }
        const BB = R.length === 1 && R[0].k === 'g' && !hd.length; const d = []; const sg = s[i] === '−' || s[i] === '-' ? (i++, [T('−')]) : [];
        if (fd) { d.push(...one()); while (/\s/.test(s[i] || '')) i++; d.push(S()); if (s[i] === '−') { i++; d.push(T('−')); } }
        for (;;) {
          const h = s[i]; if (!h || h === '/' || h === ' ' || OPS.test(h) || h === '.' && !/[.]/.test(s[i + 1] || '') || (CLOSE.indexOf(h) >= 0 && h !== ']') || /[!?«»“”]/.test(h)) break;
          if (h === '|' && d.length && s.slice(0, i).split('|').length % 2 === 0) break;
          if (h === '\u00a0') { const w = s[i + 1]; if (!w || OPS.test(w) || w === '/' || d[d.length - 1].n || RX('[' + D + ']').test(w)) break; i++; d.push(S(1)); continue; }
          const at = i; d.push(...one()); if (i === at) { i++; break; }
          if (BB && d.length === 1 && d[0].k === 'g' && !/[²³¹⁰⁴-⁹⁻^_/!′']/.test(s[i] || '')) break; // (1)/(2)(10)(10): one half times what follows
        }
        if (!d.length) { if (sg.length) i--; inline(); continue; }
        if (!hd.length && R.length === 1 && R[0].n && d.length === 1 && d[0].n && out.length > 1 && out[L - 1].k === 's' && out[L - 2].n && !/[.٫]/.test(out[L - 2].t)) out[L - 1] = { k: 's', h: 1 };
        run = hd.concat({ k: 'f', n: strip(R), d: strip(sg.concat(d)) }); continue;
      }
      const at = i, n = one(); if (i === at) { i++; continue; }
      if (isOp(n)) { flush(); out.push(...n); } else run.push(...n);
    }
    flush(); return out;
  }
  // the tree back to one line of text (used by the tests, and to copy and share): the same signs in the same order
  function plain(l) {
    const P = (x) => { const t = plain(x), nb = x.length > 1 && x.some(n => n.k === 's' || n.k === 't' && (OPS.test(n.t) && n !== x[0])) || x.b; return nb ? '(' + t + ')' : t; };
    return l.map(n => n.k === 's' ? n.g || n.h ? '\u00a0' : ' ' : n.k === 't' ? n.t : n.k === 'f' ? P(n.n) + '/' + P(n.d) : n.k === 'r' ? (n.ix ? '[' + plain(n.ix) + ']' : '') + n.c + P(n.x)
      : n.k === 'u' ? (n.l ? '_' + P(n.l) : '') + (n.u ? '^' + P(n.u) : '') : n.k === 'o' ? plain(n.x) : n.k === 'g' ? n.o + plain(n.x) + n.c : n.k === 'l' ? n.t + (n.up ? '{' + plain(n.up) + '}' : '') + '{' + plain(n.x) + '}' : n.k === 'i' ? '∫' + (n.u ? '{' + plain(n.u) + '}' : '') + (n.l ? '{' + plain(n.l) + '}' : '')
      : n.k === 'm' ? (n.d ? '|' : n.cs ? '{' : '[') + n.x.map(q => '[' + q.map(plain).join(',') + ']').join(',') + (n.d ? '|' : n.cs ? '}' : ']') : '').join('');
  }

  // ---------- which parts of a text are mathematics
  const EM = '(?:[\u{1F000}-\u{1FAFF}\u2600-\u26ff\u2700-\u27bf\u2b00-\u2bff][\ufe0f\u200d]?)';
  const TOK = new RegExp('(\\s)|(' + RN.source.slice(1) + '(?:[\u0304\u0305]\\d?)*)|(' + EM + ')|([' + SUP + SUB + ']+)|((?:[A-Za-z\u0370-\u03ffℂℓℕℝℤŷȳÂ][' + C + ']*)+)|((?:[' + A + '][' + H + C + ']*)+)|(\\.{2,}|…|_{2,})|([\\s\\S])', 'gu');
  const EN2 = /^(d[xytuvrsnθ]|xyz|xy|ab|bc|ac|ax|bx|cx|ay|uv|yz|xz|nx|mx|rt|pq|gh|qr|ut|fg|gf|ad|cd|kx|bi|ai|yi|xi|di|ci)$/;
  const OPX = /^[½⅓⅔¼¾⅕-⅞=≈≠<>≤≥≅≡∼→←↔⇒⇐⇔⟹⟸⟶⟵⟷⟺∈∉⊂⊄⊆∴∵∥⊥∣+−×÷±∓·∪∩∘∧∨⋅\/^_√∛∜∫Σ∑∏∞∠∆△∅∀∂|‖°′″‴%٪□☐▢○*'’\-]$/;
  function tokens(s, ar, arn) {
    const PV = new Set(); if (s.indexOf('/') > 0 && /و/.test(s)) s.replace(SGW, (m, at) => { for (let q = 0; q < m.length; q++) if (m[q] === 'و') PV.add(at + q); return m; }); // و as a point: هـ و/و د
    const K = []; let m; TOK.lastIndex = 0;
    while ((m = TOK.exec(s))) K.push({ a: m.index, b: TOK.lastIndex, t: m[0], c: m[1] ? 'w' : m[2] ? 'n' : m[3] ? 'e' : m[4] ? 'u' : m[5] ? 'l' : m[6] ? 'r' : m[7] ? 'd' : OPEN.indexOf(m[8]) >= 0 ? 'o' : CLOSE.indexOf(m[8]) >= 0 ? 'c' : OPX.test(m[8]) ? 'x' : 'p' });
    const nb = (i, d) => { let j = i + d; while (K[j] && K[j].c === 'w') j += d; return K[j] || { c: '', t: '' }; };
    const fact = /[\dn)٠-٩ن]!\s*[=\/×÷)+−]|[=\/×(]\s*\(?[\w−٠-٩ن ]*[\dn)٠-٩ن]!/.test(s), isop = k => k.c === 'x' && !/^[½⅓⅔¼¾⅕-⅞°′″‴%٪'’]$/.test(k.t);
    K.forEach((k, i) => {
      const p = K[i - 1] || { c: 'w', t: ' ' }, q = K[i + 1] || { c: 'w', t: ' ' }, P = nb(i, -1), Q = nb(i, 1), touch = /[nuxoc]/.test(p.c) && !/['’]/.test(p.t) && p.t !== '-' || /[nux]/.test(q.c) && !/['’]/.test(q.t) && q.t !== '-' || q.c === 'o';
      if (k.c === 'n' || k.c === 'u' || k.c === 'd') k.m = 1;
      else if (k.c === 'x') k.m = /['’]/.test(k.t) ? p.c === 'n' && /°\s*\d+$/.test(s.slice(0, k.a)) ? 1 : p.c === 'l' && p.t.length < 2 && q.c !== 'l' ? 1 : 0 : k.t === '-' ? (p.c === 'w' && (q.c === 'n' || q.c === 'w' && (P.m || Q.c === 'n')) || p.c === 'n' && q.c === 'n' ? 1 : p.t === '(' || p.t === '[' || /[=,\/*+]/.test(p.t) ? 1 : p.m && (q.c === 'n' || q.c === 'l' && q.t.length === 1) && !(p.c === 'l' && p.t.length > 2) ? 1 : 0) : 1;
      else if (k.c === 'l') {
        const w = k.t.replace(RX('[' + C + ']', 'g'), '');
        if (FN.test(w) && !(w === 'exp' || w === 'min' || w === 'max' || w === 'sec' || w === 'log' || w === 'det') || w !== k.t) k.m = 1;
        else if (FN.test(w)) k.m = touch || (w === 'log' || w === 'det' || w === 'sec' && P.c !== 'n') && Q.m !== 0 && /[lnox]/.test(Q.c) && Q.t.length < 3 ? 1 : (w === 'min' || w === 'sec') && P.c === 'n' ? 1 : 0;
        else if (P.c === 'n' && UNIT.test(w) && !(w === 'in' && !ar)) k.m = 2;
        else if (w === 'a' && /^[ijk]$/.test(Q.t)) k.m = 1;
        else if (w.length === 1) k.m = /^[aAI]$/.test(w) && !ar ? touch || isop(P) || isop(Q) && Q.t !== '∠' && Q.t !== '△' || p.t === '(' ? 1 : 0 : 1;
        else if (/^[A-Z]{2,5}$/.test(w)) k.m = ar || touch || isop(P) || isop(Q) || w.length < 4 && /[AEIOU]/.test(w) === false ? 1 : 0;
        else if (w === 'by') k.m = p.c === 'n' || isop(P) && P.t !== '=' ? 1 : 0;
        else if (/^[a-zA-Z]{2,4}$/.test(w)) k.m = EN2.test(w) && (touch || isop(P) || isop(Q) || /^d[xyt]$/.test(w)) || touch && w.length < 4 && !/^(is|to|of|in|at|by|no|so|if|or|an|as|on|we|it|be|do|up|my|he|me|us|go|and|the|for|has|are|was|pm|am|th|st|nd|rd|not|but|its|one|two|how|all|out|per|ex|cm|km|kg|mm|ml)$/.test(w) && (p.c === 'n' || p.c === 'u' || q.c === 'u' || /[\^_\/|]/.test(p.t + q.t)) || /^(cm|km|kg|mm|mL|ml)$/.test(w) && (touch && p.c === 'n' || q.c === 'u') || ar && w.length < 3 && !/^(is|to|of|in|at|by|no|pm|am)$/.test(w) || /\u0370-\u03ff/.test(w) ? 1 : 0;
        else k.m = /[\u0370-\u03ff]/.test(w) && w.length < 7 ? 1 : 0;
      } else if (k.c === 'r') {
        const w = k.t.replace(RX('[\u064B-\u0652\u0670' + C + ']', 'g'), ''), one = /^[\u0621-\u064A]ـ*$/.test(w);
        if (RX('^(' + FNA + '|نهـ+ا)$').test(w)) k.m = Q.c && (w !== 'لو' && w !== 'قا' || /[nloux]/.test(Q.c) && Q.t !== '=' || Q.c === 'r' && Q.t.replace(/ـ/g, '').length === 1) ? 1 : 0;
        else if (/^ء(س|ص|ع|ن|م|ح|ل|ف|ر|ق|ز|نق|ى|ك|هـ|ت|ط)$/.test(w) || w === 'نق' || k.t !== w && /[\u20d7\u0305\u0304\u0302]/.test(k.t)) k.m = 1;
        else if (P.c === 'n' && UNIT.test(w) && !(one && w === 'و')) k.m = one && !/^[مثسلد]$/.test(w) ? 1 : 2;
        else if (P.t === '/' && DU.test(w) && K[i - 2] && /^(م|كم|سم|جم|كجم|لتر|نيوتن)$/.test(K[i - 2].t)) k.m = 2;
        else if (w === 'و' && ar && PV.has(k.a)) k.m = 1;
        else if (w === 'و' && ar && !arn) k.m = 0;
        else if (ar && !arn && /^[بلكف]ـ+$/.test(w) && q.c !== 'u' && !isop(P) && P.t !== '(' && (/[nloe]/.test(Q.c) && !/^[=<>≤≥≈≠]$/.test(Q.t) || /^[−√|±∠△∛∞∫∑Σ+]$/.test(Q.t))) k.m = 0; // «لـ sin 30°», «بـ x»: a word before the formula, not a letter of it
        else if (one) k.m = /^[وفبلك]$/.test(w) && q.c !== 'u' && !/[_^(]/.test(q.t) ? (w === 'و' && K[i - 1] && K[i + 1] && !(/^[=(+−×\/]$/.test(P.t) || /^[=)×\/]$/.test(Q.t)) ? 0 : isop(P) || isop(Q) || p.c === 'n' || p.t === '(' || p.t === '\u00a0' && P.m && w !== 'و' || q.t === '\u00a0' && w !== 'و' ? 1 : 0) : 1;
        else k.m = 0;
      } else if (k.c === 'e') k.m = isop(P) && P.t !== '•' || isop(Q) || p.c === 'e' && p.m ? 1 : 0;
      else if (k.t === '"') k.m = p.c === 'n' && /['’′]/.test((K[i - 2] || {}).t === ' ' ? (K[i - 3] || {}).t : (K[i - 2] || {}).t) ? 1 : 0;
      else if (k.c === 'p') k.m = k.t === '!' && fact && (p.c === 'n' || p.c === 'c' || p.c === 'l' && p.t.length < 2 || p.t === '!') && !/[lr]/.test(q.c) ? 1 : 0;
    });
    // units: the word before them must be a number that is mathematics too; min and sec are words in "5 min"
    // brackets: a pair is mathematics when all that is inside is; labels such as (1) (أ) 2) are not
    const st = []; K.forEach((k, i) => {
      if (k.j != null) return;
      if (k.t === ']' && !st.some(q => K[q].t === '[') || k.t === '[') { // ]a , b[ and ]a , b] : reversed brackets of open intervals
        let j = i + 1; while (K[j] && !/[\[\]]/.test(K[j].t) && K[j].c !== 'o' && j - i < 24) j++;
        if (K[j] && (k.t === ']' ? /^[\[\]]$/ : /^\[$/).test(K[j].t) && j - i > 3 && K.slice(i, j).some(x => /^[,،]$/.test(x.t))) { k.j = j; K[j].j = i; k.c = 'o'; K[j].c = 'c'; k.m = K[j].m = null; return; }
      }
      if (k.c === 'o') st.push(i); else if (k.c === 'c') { const j = st.pop(); if (j == null) { k.m = 0; return; } k.j = j; K[j].j = i; }
    });
    const ok = (a, b) => { let any = 0; for (let j = a; j < b; j++) { const k = K[j]; if (k.c === 'o' && k.j != null && k.j < b) { if (k.m == null) grp(j); if (!k.m) return 0; any = 1; j = k.j; continue; } if (k.c === 'w' || k.c === 'p' && /^[,،;؛:.!~&]$/.test(k.t) && !(k.t === '.' )) continue; if (!k.m) return 0; any = 1; } return any; };
    function grp(j) {
      const k = K[j], e = k.j, z = K[e], In = K.slice(j + 1, e).filter(x => x.c !== 'w'), p = K[j - 1], q = K[e + 1]; k.m = z.m = 0;
      if (In.length === 1 && k.t === '(' && p && p.c === 'w' && (K[j - 2] || {}).c === 'w' && /^([أاإبجدهو]ـ?|[a-eiv])$/.test(In[0].t)) return; // (ب) after a wide space: the next part of the answer
      if (In.length === 1 && k.t !== '{' && !(nb(j, -1).c === 'u' || FN.test(nb(j, -1).t)) && (!p || p.c === 'w') && (!q || q.c === 'w' || q.c === 'p') && (/^[أاإبجدهو]ـ?$/.test(In[0].t) || /^[a-eivxA-E]{1,3}$/.test(In[0].t) || In[0].c === 'n' && !(nb(j, -1).c === 'x' && isop(nb(j, -1))) && !(isop(nb(e, 1)) && !/[√−∛]/.test(nb(e, 1).t)))) return;
      for (let x = j + 1; x < e; x++) if (K[x].c === 'o' && K[x].m == null && K[x].j != null) grp(x);
      let v = ok(j + 1, e); if (!v && k.t === '(' && p && /^[\^_√∛∜]$/.test(p.t) && In.length < 5) v = 1; // e^(rx), √(npq)
      if (!v && k.t === '{' && (/^[\^_]$/.test(p && p.t || '') || /^(lim|نهـ+ا|Σ|∫)$/.test(p && p.t || ''))) v = 1; // marks written with braces are always mathematics
      if (!v && k.t === '[' && K[j + 1] && K[j + 1].t === '[' || !v && k.t === '{' && K[j + 1] && K[j + 1].t === '[') v = 2;
      if (v) { k.m = z.m = 1; if (v === 2 || !ok(j + 1, e)) for (let x = j + 1; x < e; x++) K[x].m = 1; }
    }
    K.forEach((k, j) => { if (k.c === 'o' && k.j != null && k.m == null) grp(j); else if (/[oc]/.test(k.c) && k.j == null) k.m = 0; });
    K.nb = nb; K.isop = isop; return K;
  }
  const hasA = /[\u0621-\u064A]/;
  // text → [{ s: prose }, { m: mathematics, r: right to left }]
  function split(s, o) {
    s = s.replace(/ ~ /g, ' ∼ '); // one sign for «is similar to» and «is distributed as», so that it is read as a relation
    if (o.ar) s = segs(s, (n, b, d) => n.replace(/ /g, '\u00a0') + b + d.replace(/ /g, '\u00a0')); // no-break spaces keep a segment in one piece
    const ar = o.ar, arn = o.arn, K = tokens(s, ar, arn), out = []; let i = 0, pr = '';
    const NAME = /(?:رمز|علام[ةات]+|[إا]شار[ةات]+|رموز|معنى|تعني|نكتب|نضع|أو|و|بين|من|إلى)\s*(?:[≤≥<>∈∉⊂⊄⊆∼≅≈]\s*(?:و|أو|،)?\s*)*[«(]?$/;
    const prose = t => { if (ar && !arn && /^[≤≥<>∈∉⊂⊄⊆∼≅≈]$/.test(t) && (!/\S/.test(pr.slice(-1)) || /[«(]/.test(pr.slice(-1))) && (NAME.test(pr) || /[«(]$/.test(pr))) { end(); out.push({ m: t, r: false }); return; } pr += t; }, end = () => { if (pr) out.push({ s: pr }); pr = ''; };
    const words = hasA.test(s) && K.some(k => k.c === 'r' && !k.m);
    if (ar) K.forEach((k, i) => { if (/^[∴∵]$/.test(k.t) && !(K[i - 1] && K.nb(i, -1).m)) k.m = 0; }); // «∴» belongs to the Arabic sentence, not to the formula after it
    while (i < K.length) {
      if (!K[i].m) { if (K[i].c === 'o' && 0) { } prose(K[i].t); i++; continue; }
      let j = i, last = i; // the longest stretch of mathematics from here
      while (j < K.length) {
        const k = K[j];
        if (k.c === 'w') { if (k.t === '\n') break; j++; continue; }
        if (k.c === 'o' && k.m && k.j != null) { j = k.j + 1; last = j; continue; }
        if (k.m) { j++; last = j; continue; }
        if (/^[:]$/.test(k.t) && K[j - 1] && K[j + 1] && j > i) { const p = K.nb(j, -1), q = K.nb(j, 1); if (ar && K[j - 1].c !== 'w' && K[j + 1].c === 'w' && hasA.test(s)) break; /* «العدد 7: 3 علامات»: a label and its value, not a ratio */ if (p.m && q.m && (p.c === 'n' && q.c === 'n' || K[j - 1].c === 'w' && K[j + 1].c === 'w' && K[j + 1].t !== '\n')) { j++; continue; } }
        if (!ar && 0) { }
        if (k.t === ',' && !arn && j > i && K[j + 1] && K.nb(j, 1).m && K.nb(j, -1).m && ar && K.nb(j, 1).a - k.a < 4) { j++; continue; } // a list in Latin notation keeps its own direction
        break;
      }
      let e = last; const tx = (a, b) => s.slice(K[a].a, K[b - 1].b);
      // in English one bare letter or number needs no typesetting; two neighbours with no sign between them ("x y is") stay together only when they are symbols
      let a = i;
      if (words) { // = and × between a word and a formula belong to the sentence
        while (a < e && (K[a].c === 'w' || K[a].c === 'x' && (REL.test(K[a].t) && !/[∥⊥]/.test('') || BIN.test(K[a].t) && K[a + 1] && K[a + 1].c === 'w'))) { prose(K[a].t); a++; }
        let z = e; while (z > a && (K[z - 1].c === 'w' || K[z - 1].c === 'x' && (REL.test(K[z - 1].t) || BIN.test(K[z - 1].t)))) z--;
        if (ar && !arn && z - a > 2 && WU.test(K[z - 1].t) && !(K[z] && K[z].t === '.' && K[z + 1] && K[z + 1].c === 'r') && K.slice(a, z - 1).some(k => k.c === 'l' || k.c === 'x' && REL.test(k.t)) && !K.slice(a, z - 1).some(k => k.c === 'r')) { z--; while (z > a && K[z - 1].c === 'w') z--; } // «إذن t = 2 ساعة»: the unit is a word of the sentence and stands after the formula, on its left
        if (a < z) { end(); push(a, z, tx(a, z)); } for (let q = z; q < e; q++) prose(K[q].t);
      } else { while (a < e && K[a].c === 'w') { prose(K[a].t); a++; } if (a < e) { end(); push(a, e, tx(a, e)); } }
      i = Math.max(e, i + 1);
    }
    end();
    function push(a, b, t) {
      const Q = K.slice(a, b), sym = Q.some(k => k.c === 'r' && k.m === 1), lat = Q.some(k => k.c === 'l' && k.m === 1 && /[A-Za-z]/.test(k.t) && !UNIT.test(k.t)) || Q.some(k => k.c === 'l' && k.m === 1 && /^[A-Za-z]$/.test(k.t));
      const op = Q.some(k => k.c === 'x' && (REL.test(k.t) || /^[+×÷±·∪∩]$/.test(k.t)));
      const r = ar && !arn && !lat && !op && Q.some(k => k.c === 'r') || ar && (arn ? !(lat && !sym) || !lat : sym && !lat);
      out.push({ m: t, r: !!r });
    }
    return out;
  }

  // ---------- on the screen
  const simple = /^(?:[0-9٠-٩]+(?:[.٫][0-9٠-٩]+)?|[A-Za-z\u0370-\u03ff]|[\u0621-\u064A]ـ?|[□☐]|\.{2,}|…)$/;
  const el = (c, t) => { const e = document.createElement('span'); e.className = c; if (t != null) e.textContent = t; return e; };
  const width = l => l.reduce((a, n) => a + (n.k === 's' ? 1 : n.k === 't' ? n.t.length : n.k === 'f' ? Math.max(width(n.n), width(n.d)) + 1 : n.k === 'u' ? Math.max(n.u ? width(n.u) : 0, n.l ? width(n.l) : 0) * .7 : n.k === 'm' ? n.x[0].reduce((b, y) => b + width(y) + 2, 2) : n.k === 'l' ? 4 : n.k === 'i' ? 2 : width(n.x || []) + 2), 0);
  // lines may break before = and its kind first, then before + and −; never inside a number, a bracket that fits, or between a value and its unit
  const SW = /^(?:في|عن|من|أن|إن|أو|لو|ما|لا|كل|أي|به|بـ|له|لـ|هو|هي|قد|ثم|رد|بل|لم|لن|إذ|مع)$/;
  // the name of a figure (△أ ب جـ, ∠د, أب, AB): it stands out from the words; a relation, a function or a single unknown does not
  const names = l => (l.length > 2 && l[l.length - 1].k === 't' && /^[,،؛:]$/.test(l[l.length - 1].t) && (l = l.slice(0, -1)), l.length && l[l.length - 1].k === 's' && (l = l.slice(0, -1)), true) && !l.some(n => n.k === 't' && (REL.test(n.t) || n.fn || /^[+−×÷±√∴∵0-9٠-٩]/.test(n.t)) || n.k === 'f' || n.k === 'r') && (l.some(n => n.k === 't' && /^[△∠Δ]$/.test(n.t) || n.k === 'o' && !n.hat) || l.filter(n => n.k === 't' && /^[\u0621-\u064A]ـ?$/.test(n.t)).length > 1 && !l.some(n => n.k === 't' && /^[,،()؛:]$/.test(n.t)) || l.some(n => n.k === 't' && /^[A-Z]{2,4}$/.test(n.t)));
  // where a line of a solution may break: a short list (13 ، 20 ، 22) stays whole, a long one never leaves its last number alone, and neither does a sentence its last word or its dots
  function hold(box) {
    const T = [[]]; [...box.childNodes].forEach(n => { if (n.nodeType === 3 && n.data === ' ') T.push([n]); else T[T.length - 1].push(n); });
    const tx = q => q.map(n => n.textContent).join('').trim(), join = (a, b) => { if (b <= a) return; const w = el('mx-w pr2'), l = [].concat(...T.slice(a, b + 1)), s = l[0].nodeType === 3 && l[0].data === ' ' ? l.shift() : null; if (!l.length) return; box.insertBefore(w, l[0]); w.append(...l); T.splice(a, b - a + 1, s ? [s, w] : [w]); };
    const L = T.map(tx), item = x => /^\S{1,6}(?:\s\S{1,3})?\s?[,،]$/.test(x), e = L.length - 1, len = (a, b) => L.slice(a, b + 1).join(' ').length;
    if (e > 3 && !item(L[e - 1])) { if (len(e - 1, e) < 26) join(e - 1, e); }
    for (let i = L.length - 2; i >= 0; i--) { if (!item(L[i]) || L[i + 1].length > 8) continue; let a = i; while (a > 0 && item(L[a - 1])) a--; const n = i + 1 - a + 1, z = i + 1; if (n <= 4 && len(a, z) < 24) join(a, z); else if (n > 2 && z === e) join(z - 1, z); i = a; }
  }
  function lay(nodes, box, r, ind, o) { // o (solution screen): { sol: law, substitution and result under one another, nothing made smaller · nm: names of angles, triangles and segments stand out from the words }
    const LONG = o && o.sol ? 13 : 26; if (o && o.sol) box.classList.add('sol');
    const P = l => { const f = document.createDocumentFragment(); window.MWMx.put(l, f, r, ind); return f; };
    const cut = (l, re) => { const o = [[]]; l.forEach((n, i) => { if (n.k === 't' && re.test(n.t) && l[i - 1] && l[i - 1].k === 's' && o[o.length - 1].some(q => q.k !== 's')) o.push([]); o[o.length - 1].push(n); }); return o; };
    const trim = l => { while (l.length && l[l.length - 1].k === 's') l = l.slice(0, -1); return l; };
    // a sentence with maths in it (a whole problem): it wraps like any text, all in one size; only the formulas inside it stay together
    const WD = l => l.some(n => n.k === 't' && !n.fn && (/^[\u0621-\u0652]{3,}$/.test(n.t) && !UNIT.test(n.t) || SW.test(n.t)));
    if (o && o.nm) nodes = nodes.reduce((l, n) => l.concat(n.k === 'g' && !n.pt && WD(n.x) ? [{ k: 't', t: n.o || '(' }, ...n.x, { k: 't', t: n.c || ')' }] : [n]), []); // words in brackets wrap like the rest of the sentence
    const G = [[]]; nodes.forEach(n => { if (n.k === 's' && !n.g) { if (G[G.length - 1].length) G.push([]); } else G[G.length - 1].push(n); }); if (!G[G.length - 1].length) G.pop();
    const pw = g => g.every(n => n.k === 't') && g.some(n => o && o.nm && SW.test(n.t) || (/^[\u0621-\u0652]{3,}$/.test(n.t) || /^[A-Za-zÀ-ÿ]?[a-zà-ÿ]{2,}$/.test(n.t)) && !n.fn && !UNIT.test(n.t) && !/^(?:جتا|ظتا|قتا|لو|نهـ?ا|sin|cos|tan|sec|csc|cot|log|ln|lim|max|min)$/.test(n.t));
    if (width(nodes) >= 26 && G.filter(pw).length > 2 || o && o.nm && G.some(pw)) {
      box.classList.add('li', 'pr'); let M = [], first = true, word = false; const sp = nb => { if (!first) box.appendChild(document.createTextNode(nb ? '\u00a0' : ' ')); first = false; };
      const put = () => { if (!M.length) return; const l = []; M.forEach((g, i) => { if (i) l.push({ k: 's' }); l.push(...g); }); M = []; const w = width(l), b = el('mx-in' + (w <= 24 ? ' mx-1' : '') + (o && o.nm && names(l) ? ' nm' : '')); b.dir = r ? 'rtl' : 'ltr'; sp(word && (w <= 4 || o && word === 2 && w < 18)); box.appendChild(b); if (w <= 24) b.appendChild(P(l)); else lay(l, b, r, ind, o && { sol: o.sol }); word = false; };
      G.forEach(g => { if (pw(g)) { put(); sp(); box.appendChild(P(g)); word = g.length === 1 && LINK.test(g[0].t) ? 2 : true; return; } M.push(g); if (/^[,،;؛]$/.test((g[g.length - 1] || {}).t || '')) put(); }); put(); if (o) hold(box); return;
    }
    // a list (a = 3 ، b = 4 ، c = 5): a line breaks between its items, not inside one
    const it = [[]]; nodes.forEach((n, i) => { if (n.k === 't' && /^[⟹⟸⟶⟵⇒⇐⇔⟺∴∵]$/.test(n.t) && it[it.length - 1].some(q => q.k === 't' && REL.test(q.t))) it.push([]); if (o && n.k === 't' && LINK.test(n.t) && nodes[i + 1] && nodes[i + 1].k === 's' && it[it.length - 1].some(q => q.k === 't' && REL.test(q.t) && !/^[∴∵]$/.test(q.t) /* «∴ ∠أ و ب = 60°»: و is a point there */) && nodes.slice(i).some(q => q.k === 't' && REL.test(q.t))) it.push([]); /* a = 1 و b = 1: two relations */ it[it.length - 1].push(n); if (n.k === 't' && /^[,،;؛]$/.test(n.t) && nodes[i + 1] && nodes[i + 1].k === 's') it.push([]); });
    if (it.length > 1 && (it.length > 2 && width(nodes) > 12 || it.some(g => g.some(n => n.k === 't' && REL.test(n.t))))) { box.classList.add('li'); it.forEach((g, i) => { while (g.length && g[0].k === 's') g = g.slice(1); if (!g.length) return; if (i) box.appendChild(document.createTextNode(' ')); const b = el('mx-in mx-it'); b.dir = r ? 'rtl' : 'ltr'; box.appendChild(b); lay(g, b, r, ind, o); }); if (o) hold(box); return; }
    const iv = o && o.sol && nodes.filter(n => n.k === 't' && /^[<>≤≥]$/.test(n.t)).length > 1 && !nodes.some(n => n.k === 't' && /^[=≈]$/.test(n.t)) && width(nodes) < 34; // a < x < b is one thing: never cut inside
    const big = iv ? [nodes] : cut(nodes, /^[=≈≠<>≤≥≅≡∼→←⇒⇐⇔⟹⟸⟷⟺∴∵]$/);
    big.forEach((g, i) => {
      g = trim(g); if (i) box.appendChild(document.createTextNode(' '));
      const w = el('mx-w'); box.appendChild(w);
      if (iv || width(g) < LONG) return w.appendChild(P(g));
      w.classList.add('br'); // too long for a phone: also before + − × and after a comma
      const TM = o && o.sol; const S = []; cut(g, TM ? /^[+−±∪∩]$/ : /^[+−±×÷·∪∩]$/).forEach(q => { let c = []; q.forEach(n => { c.push(n); if (n.k === 't' && /^[,،;؛]$/.test(n.t)) { S.push(c); c = []; } }); if (c.length) S.push(c); });
      if (TM && S.length > 4 && S.slice(0, -1).every(q => q.some(n => n.k === 't' && /^[,،;؛]$/.test(n.t)))) w.classList.add('ls'); // a list of numbers: its last one is never alone on a line
      if (TM) for (let j = 0; j < S.length; j++) { const d = l => l.reduce((t, n) => t + (n.k === 't' ? /^\[+$/.test(n.t) ? 1 : /^\]+$/.test(n.t) ? -1 : 0 : 0), 0); let e = j, t = d(S[j]); while (t > 0 && e + 1 < S.length) t += d(S[++e]); if (e > j && t === 0) { const y = S.slice(j, e + 1), q = [].concat(...y); q.pc = y; S.splice(j, e - j + 1, q); } } // [9x − 3x³] with its limits: one term, it breaks inside only when it is wider than the screen
      S.forEach((q, j) => { const pc = q.pc; q = q[0] && q[0].k === 's' ? q.slice(1) : q; q = trim(q); if (!q.length) return; if (j) w.appendChild(document.createTextNode(' ')); const u = el('mx-w'); const x = pc || (TM && width(q) > 18 ? cut(q, /^[×÷·]$/) : []); if (x.length > 1) { u.classList.add('br', 'tm'); x.forEach((y, v) => { y = trim(y[0] && y[0].k === 's' ? y.slice(1) : y); if (v) u.appendChild(document.createTextNode(' ')); const h = el('mx-w'); h.appendChild(P(y)); u.appendChild(h); }); } else u.appendChild(P(q)); if (width(q) > 30) { u.classList.add('br'); } w.appendChild(u); }); if (w.classList.contains('ls') && w.children.length > 4) { const z = w.lastChild, y = z.previousSibling.previousSibling, t = el('mx-w pr2'); w.insertBefore(t, y); t.append(y, t.nextSibling, z); }
    });
  }
  function math(t, r, ind) {
    const e = el('mx mx-in'); e.dir = r ? 'rtl' : 'ltr';
    if (simple.test(t)) { e.className = 'mx-in mx-1'; e.textContent = ind ? ad(num(t)) : num(t); return e; }
    const N = read(t, { r, ind }); if (window.MWTx && MWTx.log) MWTx.log.push([t, plain(N), r ? 1 : 0]);
    lay(N, e, r, ind); e.setAttribute('role', 'math'); e.setAttribute('aria-label', t.replace(/\u00a0/g, ' ')); return e;
  }
  const NEED = RX('[½⅓⅔¼¾⅕-⅞' + D + '=<>≤≥≈≠+−×÷\\/^_√∛∜∫Σ∑∞π°\u20d7\u0304\u0305\u0361|\\[\\]{}∈∉∪∩⊂∠△' + SUP + SUB + '\u2066-\u2069]');
  const SKIP = 'svg,script,style,textarea,input,select,.mx,.mx-in,.mw-raw,canvas,.ls-kind,.mw-new,.egx-time';
  function node(n, o) {
    if (!o.ar && /, |-axis/.test(n.data)) n.data = n.data.replace(/\(([−-]?[\w.]{1,5}), ([−-]?[\w.]{1,5})\)/g, '($1,\u00a0$2)').replace(/\b([xyz])-(?=ax[ie]s)/g, '$1\u2011'); // (h, k) and x-axis stay on one line
    const s0 = n.data; if (!NEED.test(s0) && !(o.ar && /[A-Za-z]/.test(s0)) || !s0.trim()) return;
    // marks that a text carries for a plain screen are read as hints (a run that must stay left to right) and not shown
    const s1 = s0.replace(/[\u200b\u200e\u200f\u2060\u202a-\u202e]/g, ''), f = document.createDocumentFragment(), L = [];
    let i = 0, buf = ''; const cut = () => { if (buf) L.push({ s: buf }); buf = ''; };
    while (i < s1.length) {
      const c = s1[i]; if (!/[\u2066\u2067\u2068]/.test(c)) { if (c !== '\u2069') buf += c; i++; continue; }
      let d = 0, j = i; for (; j < s1.length; j++) { if (/[\u2066-\u2068]/.test(s1[j])) d++; else if (s1[j] === '\u2069' && !--d) break; }
      const x = s1.slice(i + 1, j).replace(/[\u2066-\u2069]/g, ''); i = j + 1;
      if (c === '\u2066' && o.ar) { const K = tokens(x, true, o.arn), all = !K.some(k => !k.m && k.c !== 'w' && !/^[,،;؛:.~]$/.test(k.t)); const sg = K.some(k => k.c === 'r'), op = K.some(k => k.c === 'x' && (REL.test(k.t) || BIN.test(k.t)));
        if (all && !sg && (!o.arn || !op || /[A-Za-z]/.test(x)) && /[,،;؛:]|^[\d٠-٩□☐ ]+$|…|\.\./.test(x.trim())) { cut(); L.push({ m: x, f: 1 }); continue; }
        if (!all && !hasA.test(x) && /[=<>≤≥+×÷\/^_]/.test(x) && !/[A-Za-z]{4,}/.test(x)) { cut(); L.push({ m: x }); continue; }
        if (!all && !hasA.test(x)) { cut(); L.push({ b: x }); continue; } }
      buf += x;
    }
    cut(); const ind = o.arn && /[٠-٩]/.test(s1) || o.ind;
    let ls = null; const add = e => { f.appendChild(e); ls = e; };
    L.forEach((q, qi) => {
      if (q.m != null) { const lead = /^\s+/.exec(q.m), tr = /\s+$/.exec(q.m); if (lead) add(document.createTextNode(' ')); add(math(q.m.trim(), false, ind)); if (tr) add(document.createTextNode(' ')); return; }
      if (q.b != null) { const b = document.createElement('bdi'); b.dir = 'ltr'; b.textContent = q.b; add(b); return; }
      split(q.s, o).forEach(p => {
        if (p.m != null) return add(math(p.m, p.r, ind));
        const m = ls && ls.nodeType === 1 && /^[ \u00a0]?[.,،:؛;!؟?»”)\]]+(?!\S*[=≤≥<>])/.exec(p.s); // a full stop or a comma never starts a line
        if (m) { const w = el('mx-k'); ls.replaceWith(w); w.append(ls, m[0].replace(' ', '\u00a0')); ls = w; p = { s: p.s.slice(m[0].length) }; if (!p.s) return; }
        add(document.createTextNode(p.s));
      });
    });
    glue(f); if (f.childNodes.length === 1 && f.firstChild.nodeType === 3 && f.firstChild.data === s0) return;
    n.replaceWith(f);
  }
  // «فأوجد dy/dx»: a short formula that ends its sentence never stands on a line of its own, and «و» never ends a line before a formula
  function glue(f) {
    for (let e = f.firstChild; e; e = e.nextSibling) {
      const b = e.previousSibling, x = e.nextSibling; if (e.nodeType !== 1 || !b || b.nodeType !== 3 || !/^mx-/.test(e.className.replace(/^mx /, '')) || e.textContent.length > 12) continue;
      const k = e.classList.contains('mx-k'), end = !x || x.nodeType === 3 && /^\s*(?:[.,،:؛;؟?!)»]|\n|$)/.test(x.data), m = (end ? /(^|[\s(«])([^\s\d]{1,12} )$/ : /(^|[\s(«])(و |= )$/).exec(b.data); if (!m) continue;
      const w = k ? e : el('mx-k'); if (!k) { e.replaceWith(w); w.append(e); } b.data = b.data.slice(0, b.data.length - m[2].length); w.prepend(m[2]); e = w;
    }
  }
  // a formula a little too wide for its line is drawn slightly smaller; a longer chain is written as in the books: one step under the other,
  // the = signs in one column. All the formulas of a page are measured in one go
  const WIDE = '.mx-in:not(.mx-1)', room = e => { let p = e.parentElement; while (p.parentElement && /^inline$|contents/.test(getComputedStyle(p).display)) p = p.parentElement; const c = getComputedStyle(p); return (p.closest('.paper') ? .94 : 1) * p.clientWidth - parseFloat(c.paddingLeft) - parseFloat(c.paddingRight) || p.getBoundingClientRect().width; };
  // solution screen: a bracket wider than its line goes on to the next line before a + or −, in the same size
  function open(e) {
    const w = room(e), G = [...e.querySelectorAll('.mx-g')].filter(g => !g.closest('.mx-f,.mx-r,.mx-u') && g.getBoundingClientRect().width > w * .45 && /[+−]/.test(g.textContent)); let n = G.length;
    const nb = x => [...x.querySelectorAll('.mx-a')].forEach(a => { if (/^[+−×÷=≈]$/.test(a.textContent) && a.nextSibling && a.nextSibling.nodeType === 3 && !a.closest('.mx-f,.mx-r,.mx-u')) a.nextSibling.data = a.nextSibling.data.replace(/^\s/, '\u00a0'); });
    G.forEach(g => { g.classList.add('op'); const c = g.closest('.mx-w'); for (let q = c; q && q !== e; q = q.parentElement) if (q.classList.contains('mx-w')) q.classList.add('br'); if (c && c.parentElement.classList.contains('mx-w')) c.classList.add('tm'); nb(g); });
    const f = 2.3 * parseFloat(getComputedStyle(e).fontSize), C = [...e.querySelectorAll('.mx-w:not(.br)')]; (C.length ? C : [e]).forEach(c => { if (c.closest('.op') || c.getBoundingClientRect().width < w - f || !/\s/.test(c.textContent)) return; c.classList.add(c === e ? 'op' : 'br'); nb(c); n++; });
    return n > 0;
  }
  const said = e => [e.previousSibling, e.nextSibling].some(q => q && /[\u0621-\u064AA-Za-zÀ-ÿ]{2,}/.test(q.textContent || '')); // a formula inside a sentence is read with it: it stays on one line while there is room
  function align(L) {
    // a long bracket may break inside; before that it is tried whole and a little smaller
    const Q = L.filter(e => e.isConnected && !e.classList.contains('li') && !e.classList.contains('sol') && e.querySelector('.br')), RM = Q.map(room); Q.forEach(e => e.classList.add('fit')); // the room is taken first: a formula on one line would stretch its own card
    const lim = e => (e.textContent.match(/[,،]/g) || []).length > 3 ? .86 : .66; // a long list reads better on two lines than very small
    const K = Q.map((e, i) => { const z = e.offsetWidth / (e.getBoundingClientRect().width || 1) || 1, f = parseFloat(getComputedStyle(e).fontSize); return RM[i] / [...e.children].reduce((t, q) => t + Math.max(q.getBoundingClientRect().width * z, q.scrollWidth || 0), (e.children.length - 1) * .28 * f); });
    Q.forEach((e, i) => { if (K[i] < .999 && K[i] >= lim(e)) { e.style.fontSize = (K[i] * 98).toFixed(1) + '%'; e._ft = 1; } else if (K[i] < lim(e)) e.classList.remove('fit'); else e._ft = 1; }); L = L.filter(e => { const t = e._ft; e._ft = 0; return !t; });
    const D = L.map(e => {
      if (!e.isConnected || !e.firstElementChild || e.classList.contains('li')) return 0; const z = e.offsetWidth / (e.getBoundingClientRect().width || 1) || 1, r = e.dir === 'rtl', c = [...e.children].map(q => q.getBoundingClientRect()), W = c.map((q, i) => Math.max(q.width * z, e.children[i].scrollWidth || 0)), b = e.getBoundingClientRect(); if (!c[0].width) return 0;
      const bk = q => { const y = [...q.children].map(t => t.getBoundingClientRect()); return y.some((t, j) => j && (r ? t.right > y[j - 1].left + 4 : t.left < y[j - 1].right - 4)); }; // a part broken inside itself: its left side would stand beside its LAST line
      const wrap = c.some((q, i) => i && (r ? q.right > c[i - 1].left + 2 : q.left < c[i - 1].right - 2)) || e.classList.contains('sol') && c.length > 1 && [...e.children].some((q, i) => i && q.classList.contains('br') && bk(q)), over = c.some((q, i) => q.right > b.right + 2 || q.left < b.left - 2 || W[i] > q.width * z + 2); const so = e.previousSibling && e.previousSibling.nodeType === 3 && /^\s*∴\s*$/.test(e.previousSibling.data) && !e.previousSibling.previousSibling; const sol = e.classList.contains('sol'), law = sol && c.length > 2 && !said(e) && !(e.classList.contains('mx-it') && e.parentElement.querySelector(':scope>.mx-it~.mx-it')) /* one of several statements on a line: «م أ = م جـ = ٥ سم ، أ ب = ٨ سم» is read on, not set out as a calculation */ && (() => { const f = parseFloat(getComputedStyle(e).fontSize), X = [...e.children].slice(1).map(q => q.textContent.replace(/^[\s=≈≃≅]+/, '')), lt = x => /[A-Za-z\u0621-\u064A]/.test(x.replace(/نيوتن|سم|مم|كم|م(?![\u0621-\u064A])|جا|جتا|ظا|cm|mm|km|N|sin|cos|tan/g, '')); return W.slice(1).some(x => x > 5.2 * f) || lt(X[0]) && X.slice(1).some(x => !lt(x)) && W[1] > 2.4 * f; })(); if (!wrap && !over && !so && !law) return 0; // the law, the numbers put in and the result: one under the other
      const f = parseFloat(getComputedStyle(e).fontSize), w = room(e) - (so ? 1.2 * f : 0), all = W.reduce((t, q) => t + q, (c.length - 1) * .28 * f), k = w / all; if (so && !wrap && !over && !law && k >= 1) return 0; if (k > .8 && !sol && !e.querySelector('.br')) return { k: k * .985 };
      const m = Math.max(...W.slice(1).map((q, i) => e.children[i + 1].classList.contains('br') ? 1.1 * f + Math.max(0, ...[...e.children[i + 1].querySelectorAll(sol ? '.mx-w,.mx-f' : '.mx-w')].map(y => y.classList.contains('br') ? 0 : Math.max(y.getBoundingClientRect().width * z, y.scrollWidth || 0))) : q), 0), a = W[0], hg = a > w * .4 || a + m + .3 * f > w ? 1 : 0; if (so && !wrap && !over && !law) return 0; return { al: (wrap || law || sol && over) && c.length > 1, hg, k: Math.max(.46, Math.min(1, w * .985 / Math.max(a, m + (hg ? 1.1 : .3) * f + (hg ? 0 : a)))) };
    });
    L.forEach((e, i) => { const d = D[i]; if (!d) return; if (d.al) { const m = e.closest('.ls-why+.ls-m'); if (m) m.classList.add('own'); e.classList.add('al'); if (d.hg) e.classList.add('hg'); } else if (!e.querySelector('.br')) e.classList.add('fit'); if (d.k < .999 && !(e.classList.contains('sol') && open(e))) e.style.fontSize = (d.k * 100).toFixed(1) + '%'; });
  }
  let wait = null; const chain = root => { if (!root.querySelectorAll) return; const l = [...root.querySelectorAll(WIDE)].filter(e => !e.matches('.al,.fit')); if (!l.length) return; if (wait) return wait.push(...l); wait = l; requestAnimationFrame(flush); }, flush = () => { const q = wait; wait = null; if (q) try { align(q); } catch (e) { if (MWTx.err) MWTx.err.push(['align', e.stack]); } };
  const again = () => { const l = [...document.querySelectorAll(WIDE)].filter(e => e.offsetWidth); l.forEach(e => { e.classList.remove('al', 'hg', 'fit'); e.style.fontSize = ''; }); align(l); };
  let rs = 0, rw = window.innerWidth; window.addEventListener('resize', () => { if (window.innerWidth === rw) return; rw = window.innerWidth; clearTimeout(rs); rs = setTimeout(again, 250); });
  if (document.fonts && document.fonts.addEventListener) document.fonts.addEventListener('loadingdone', () => { clearTimeout(rs); rs = setTimeout(again, 60); }); // the handwriting font is wider than the one shown while it loads
  let ctx = { ar: false, arn: false };
  function run(root, o) {
    if (!root || !window.MWMx || !MWMx.put) return; if (root.nodeType === 3) return node(root, Object.assign({}, ctx, o)); if (root.nodeType !== 1 && root.nodeType !== 11) return;
    o = Object.assign({}, ctx, o); const w = document.createTreeWalker(root, 4), l = []; let n;
    while ((n = w.nextNode())) { const p = n.parentElement; if (p && !p.closest(SKIP) && !p.isContentEditable) l.push(n); }
    l.forEach(x => { try { node(x, o); } catch (e) { if (window.MWTx && MWTx.err) MWTx.err.push([x.data, e.stack]); } });
    if (o.ar && root.querySelectorAll) { // an Arabic page starts every line at the right, also a line that holds only a formula
      const fix = e => { if (e.closest('.mx,.mx-in,svg,.mw-raw,input,textarea') || e.tagName === 'BDI') return; const t = e.textContent; if (e.dir === 'auto' || e.dir === 'ltr' && (hasA.test(t) || e.querySelector('.mx-in') || e.matches('.mx-in *') || !/[A-Za-z]{3}/.test(t))) { e.dir = 'rtl'; if (e.style.textAlign) e.style.textAlign = ''; } };
      root.querySelectorAll('[dir=auto],[dir=ltr]').forEach(fix); if (root.nodeType === 1 && /^(auto|ltr)$/.test(root.dir)) fix(root);
    }
    if (root.querySelectorAll) { root.querySelectorAll('.ls-why+.ls-m').forEach(m => { if (m.previousSibling.querySelector && m.previousSibling.querySelector('.mx')) m.classList.add('own'); }); root.querySelectorAll('.ls-exq b').forEach(b => { if (/\n/.test(b.textContent)) b.classList.add('own'); }); chain(root); } // two formulas never stand side by side
  }
  // ---------- one entrance for lessons, examples, exercises, answers and exams: the older drawing calls all lead here
  const X = window.Adv;
  if (X && X.richLesson0) {
    const none = () => {}; window.MWArn = window.MWEx = window.MWPow = none; window.MWMat = root => run(root);
    X.arSup = none; X.bidiPass = root => run(root); X.arMath = (e, t) => { e.textContent = t == null ? '' : String(t); };
    const inAr = f => f({ ar: '1', en: '2' }) === '1';
    const nt = on => { if (window.MWNt) MWNt(on); };
    const card = (b, arn) => { if (arn) { b.classList.add('ls-arn'); b.querySelectorAll('.ls-kind').forEach(k => k.childNodes.forEach(t => { if (t.nodeType === 3 && /[0-9]/.test(t.data)) t.data = t.data.replace(/[0-9]/g, d => AD[d]); })); b.querySelectorAll('.ls-m,.formula,.ls-exq b,.ls-a,.egx-math,.egx-ot').forEach(c => { c.dir = 'rtl'; }); } };
    // the interactive activities write their own lines later, while the pupil plays: the same typesetter draws them
    let ob = null;
    const live = r => {
      if (ob) ob.disconnect(); ob = new MutationObserver(ms => { const S = new Set(); ms.forEach(m => m.addedNodes.forEach(n => { const t = n.nodeType === 3 ? n.parentElement : n.nodeType === 1 ? n : null; if (t && t.isConnected && t.closest('.la') && !t.closest(SKIP)) S.add(t); })); S.forEach(t => run(t)); if (S.size) ob.takeRecords(); });
      ob.observe(r, { childList: true, subtree: true });
    };
    X.richLesson = function (e, t, r) {
      window.MWLsCC = String(e && e.id || '').slice(0, 2);
      const ar = inAr(o => this.lessonText(o, 'ar')), arn = !!(ar && e && e.arn && e.arn !== 2); ctx = { ar, arn, ind: arn };
      try { return this.richLesson0(e, t, r); } finally { try { nt(arn); if (arn) r.querySelectorAll('.ls-sec,.ls-goals,.ls-mist,.ls-sum').forEach(b => card(b, 1)); run(r); live(r); } catch (z) { if (MWTx.err) MWTx.err.push(['lesson', z.stack]); } }
    };
    X.egxView = function () {
      try { return this.egxView0(); } finally {
        try { const ar = this.xl() === 'ar', arn = !!this._xA; ctx = { ar, arn, ind: arn }; if (this.egx) nt(arn); this._arn = arn; this.body.querySelectorAll('.egx-q,.egx-ns').forEach(q => { card(q, arn); run(q); }); } catch (z) { if (MWTx.err) MWTx.err.push(['exam', z.stack]); }
      }
    };
  }
  // the other screens (practice, homework, duels, cards, formula lists): their cards are typeset as they appear; only what is added is looked at
  const CARDS = '.p-q,.p-ask,.f-back,.f-front,.formula', tidy = n => { if (n.closest('.ls,.egx-q,.egx-ns') || n.querySelector('.mx')) return; const ar = !!(X && (X.lang4 ? X.lang4() === 'ar' : X.ar)), arn = hasA.test(n.textContent) && /[٠-٩]/.test(n.textContent) && !/[A-Za-z0-9]/.test(n.textContent); try { run(n, { ar, arn, ind: arn }); } catch (z) { if (MWTx.err) MWTx.err.push(['card', z.stack]); } };
  const app = document.getElementById('app') || document.body;
  if (app) new MutationObserver(L => { for (const m of L) for (const n of m.addedNodes) if (n.nodeType === 1) { if (n.matches(CARDS)) tidy(n); else if (n.firstElementChild) n.querySelectorAll(CARDS).forEach(tidy); } }).observe(app, { childList: true, subtree: true });
  window.MWTx = { segs, run, lay, glue, chain, flush, read, split, plain, math, num, ad, tokens, set: o => { ctx = Object.assign({}, o); }, get ctx() { return ctx; } };
})();
