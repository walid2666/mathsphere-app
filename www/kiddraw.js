/* Pictures for the children's explanations (Walid, 2026-12-31). Every picture is worked out from the numbers of the problem, never drawn by hand
   and never chosen for decoration: five cubes are five <rect class="u">, so a test can count them (data-k says what a part is).
   window.MWKidDraw.make(ctx) → the drawing functions. ctx: { ar: Arabic digits, w: words of the page's language }. Everything is plain SVG text, no timers. */
(function () {
  'use strict';
  const C = { a: '#2f7df6', b: '#f08a24', c: '#8e5bd0', d: '#e0528d', e: '#19a3a3', r: '#2c9f5b', x: '#d63a3a', ink: '#22304a', soft: '#c9d3e3', pale: '#eef3fb' };
  const PAL = [C.a, C.b, C.c, C.d, C.e];
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const dig = n => String(Math.abs(n)).split('').reverse().map(Number); // ones first

  // things a problem may talk about: [words, picture, its own colour]. A thing that is not here gets cubes, never another thing.
  const B = '(?:^|[\\s(«"،,.])(?:وال|بال|كال|فال|لل|ال|و|ب|ل|ف)?', E = '(?=$|[\\s)»"،,.؟?!:؛])';
  const ar = w => new RegExp(B + '(?:' + w + ')' + E), en = w => new RegExp('\\b(?:' + w + ')\\b', 'i');
  const THINGS = [
    ['crayons', ar('[أا]لوان|[أا]قلام\\s+(?:ال)?تلوين|[أا]لوان\\s+خشبية'), en('crayons?|colou?rs|colou?red pencils|coloring set')],
    ['book', ar('قص[ةه]|قصتان|قصتين|قصص|كتاب[ًا]*|كتابان|كتابين|كتب|مجل[ةه]'), en('story ?books?|stor(?:y|ies)|books?|livres?|libros?|livros?')],
    ['📓', ar('كراس[ةه]|كراسات|كراريس|دفتر[ًا]*|دفاتر|كشكول[ًا]*|كشاكيل'), en('notebooks?|copybooks?|cahiers?|cuadernos?|cadernos?')],
    ['✏️', ar('قلم[ًا]*|قلمان|قلمين|[أا]قلام'), en('pencils?|pens?|crayon à papier|lápices|lápiz|lápis')],
    ['📏', ar('مسطر[ةه]|مساطر'), en('rulers?')],
    ['🎒', ar('حقيب[ةه]|حقائب|شنط[ةه]'), en('school ?bags?|backpacks?|bags?')],
    ['🍎', ar('تفاح|تفاح[ةه]|تفاحتان|تفاحتين|تفاحات'), en('apples?|pommes?|manzanas?|maçãs?'), ['red']],
    ['🍊', ar('برتقال|برتقال[ةه]|برتقالات|برتقالتان|برتقالتين'), en('oranges?|naranjas?|laranjas?'), ['orange']],
    ['🍌', ar('موز|موز[ةه]|موزات|موزتان|موزتين'), en('bananas?|bananes?|plátanos?'), ['yellow']],
    ['🍓', ar('فراول[ةه]|فراولات'), en('strawberr(?:y|ies)|fraises?|fresas?|morangos?'), ['red']],
    ['🍋', ar('ليمون|ليمون[ةه]|ليمونات'), en('lemons?|citrons?|limones|limón|limões|limão'), ['yellow']],
    ['🍅', ar('طماطم|بندور[ةه]|حب[ةه]\\s+طماطم'), en('tomato(?:es)?|tomates?'), ['red']],
    ['🥕', ar('جزر|جزر[ةه]|جزرات'), en('carrots?'), ['orange']],
    ['ball', ar('كر[ةه]|كرات|كرتان|كرتين|بلي[ةه]|بليات'), en('balls?|marbles?|balles?|ballons?|pelotas?|bolas?'), '*'],
    ['cube', ar('مكعب[ًا]*|مكعبات|مكعبان|مكعبين'), en('cubes?|cubos?|blocks?'), '*'],
    ['star', ar('نجم[ةه]|نجوم|نجمتان|نجمتين|نجمات'), en('stars?|étoiles?|estrellas?|estrelas?'), '*'],
    ['balloon', ar('بالون[ًا]*|بالون[ةه]|بالونات|بالونان|بالونين'), en('balloons?|globos?|balões|balão'), '*'],
    ['🌸', ar('زهر[ةه]|زهرات|زهور|[أا]زهار|ورد|ورد[ةه]|وردات|ورود'), en('flowers?|fleurs?|flor(?:es)?|roses?'), ['pink']],
    ['🚗', ar('سيار[ةه]|سيارات|سيارتان|سيارتين'), en('cars?|voitures?|coches?|carros?'), ['red']],
    ['🚌', ar('حافل[ةه]|حافلات|[أا]وتوبيس[ًا]*|[أا]وتوبيسات|باص[ًا]*|باصات'), en('bus(?:es)?|autobus(?:es)?')],
    ['🐦', ar('عصفور[ًا]*|عصافير|عصفوران|عصفورين|طائر[ًا]*|طيور'), en('birds?|oiseaux?|pájaros?|pássaros?')],
    ['🐟', ar('سمك[ةه]|سمكات|[أا]سماك|سمكتان|سمكتين|سمك'), en('fish(?:es)?|poissons?|peces|pez|peixes?')],
    ['🐈', ar('قط[ةه]?|قطط|قطتان|قطتين'), en('cats?|chats?|gatos?')],
    ['🐇', ar('[أا]رنب[ًا]*|[أا]رانب|[أا]رنبان|[أا]رنبين'), en('rabbits?|lapins?|conejos?|coelhos?')],
    ['🐔', ar('دجاج[ةه]|دجاجات|دجاج'), en('hens?|chickens?|poules?|gallinas?|galinhas?')],
    ['🥚', ar('بيض|بيض[ةه]|بيضات|بيضتان|بيضتين'), en('eggs?|œufs?|huevos?|ovos?')],
    ['🍪', ar('بسكويت|بسكويت[ةه]|كعك[ةه]\\s+صغير[ةه]'), en('cookies?|biscuits?|galletas?|bolachas?')],
    ['🍬', ar('حلوى|قطع[ةه]?\\s+(?:ال)?حلوى|حلويات|بونبون'), en('sweets?|cand(?:y|ies)|bonbons?|caramelos?|rebuçados?')],
    ['🍰', ar('كعك[ةه]|كعكات|تورت[ةه]'), en('cakes?|gâteaux?|pasteles?|bolos?')],
    ['pizza', ar('بيتزا'), en('pizzas?')],
    ['🥛', ar('حليب|لبن'), en('milk|lait|leche|leite')],
    ['🌳', ar('شجر[ةه]|شجرات|[أا]شجار|شجرتان|شجرتين'), en('trees?|arbres?|árbol(?:es)?|árvores?')],
    ['👕', ar('قميص[ًا]*|قمصان|قميصان|قميصين'), en('(?:t-)?shirts?|chemises?|camisas?|camisetas?')],
    ['👟', ar('حذاء[ً]*|[أا]حذي[ةه]'), en('shoes?|chaussures?|zapatos?|sapatos?')],
    ['🧸', ar('دب\\s+لعب[ةه]|دبدوب[ًا]*|دباديب'), en('teddy bears?|teddies')],
    ['🧒', ar('طفل[ًا]*|[أا]طفال|تلميذ[ًا]*|تلاميذ|طالب[ًا]*|طلاب|تلميذ[ةه]|تلميذات|طلب[ةه]'), en('child(?:ren)?|kids?|pupils?|students?|enfants?|élèves?|niños?|alumnos?|crianças?|alunos?')]
  ];
  const COL = [['red', '[أا]حمر|حمراء|حمر|red|rouges?|roj[ao]s?|vermelh[ao]s?', '#d93636'], ['blue', '[أا]زرق|زرقاء|زرق|blue|bleue?s?|azul(?:es)?|azuis', '#2f6fe0'], ['green', '[أا]خضر|خضراء|خضر|green|verte?s?|verdes?', '#2e9d4f'], ['yellow', '[أا]صفر|صفراء|صفر(?=\\s+اللون)|yellow|jaunes?|amarill[ao]s?|amarel[ao]s?', '#f0c419'], ['gray', 'رمادي[ةه]?|gr[ae]y|gris(?:es)?', '#98a1ae'], ['orange', 'برتقالي[ةه]?|orange(?=\\s+\\w)|anaranjad[ao]s?|cor de laranja', '#ef8a1d'], ['pink', 'وردي[ةه]?|pink|roses|rosas?', '#ee7fb0'], ['white', '[أا]بيض|بيضاء|white|blanche?s?|blanc[ao]s?|branc[ao]s?', '#ffffff'], ['black', '[أا]سود|سوداء|سود|black|noire?s?|negr[ao]s?|pret[ao]s?', '#333333'], ['brown', 'بني[ةه]?|brown', '#8a5a33'], ['purple', 'بنفسجي[ةه]?|purple|violette?s?|morad[ao]s?|rox[ao]s?', '#8250c4']];
  // the one colour named in a piece of text: its name, or '' for none or several
  const hues = t => COL.filter(x => new RegExp('(?:^|[^\\u0621-\\u064Aa-z])(?:[وفبل]|[وفب]?ال|لل)?(?:' + x[1].replace('|صفر(?=\\s+اللون)', '').replace('orange(?=\\s+\\w)', 'orange') + ')(?![\\u0621-\\u064Aa-z])', 'i').test(' ' + String(t || '').replace(/[a-z]+/gi, w => ' ' + w + ' '))).map(x => x[0]), hue = t => { const l = hues(t); return l.length === 1 ? l[0] : ''; }, hex = k => { const c = COL.find(x => x[0] === k); return c ? c[2] : ''; };
  // what a problem says about painted fractions: "1/3 الشكل باللون الأحمر" → of(1/3) = 'red'; on = parts are coloured or shaded in it, so that the rest stays white (Walid 2026-12-31 21:42)
  function paint(raw) { const t = String(raw || '').replace(/[\u064B-\u0652]/g, ''), l = []; t.replace(/(\d+)\s*\/\s*(\d+)([^\d.؛;؟?!\n]*)/g, (m, a, b, c) => { const k = hue(c); if (k && +b) l.push([a / b, k]); return m; }); const on = /(?:^|[^\u0621-\u064A])[وف]?(?:[يتن]?(?:لوّ?ن|ظلل|طل[ىي])(?:ت|وا|نا)?|(?:ال)?(?:ملون|مظلل)[ةه]?|تلوين|تظليل)(?![\u0621-\u064A])|\b(?:colou?r(?:s|ed)?|shaded?|shades|paint(?:s|ed)?|unshaded|colori[ée]\w*|coloread\w*|pintad\w*|sombread\w*)\b/i.test(t), all = hues(t), nums = [], W2 = '(?:\\s+(?!(?:و|ثم|من|في|and|of|in)(?![\\u0621-\\u064Aa-z]))[\\u0621-\\u064Aa-z]+){1,5}'; t.replace(new RegExp('(\\d+)(?!\\s*[/.\\d])(' + W2 + ')', 'gi'), (m, a, w) => { const k = hue(w.split(/\s(?=و)/)[0]); if (k) nums.push([+a, k]); return m; }); t.replace(/(?:^|[^\u0621-\u064A])و?(?:جز[أا]|جزء|مثلث|مربع|مستطيل|قسم|قطاع|خانت)(?:ين|ان)((?:\s+[\u0621-\u064A]+){1,4})/g, (m, w) => { const k = hue(w.split(/\s(?=و)/)[0]); if (k) nums.push([2, k]); return m; }); t.replace(/([\u0621-\u064Aa-z]+)\)?\s*[:=]\s*(\d+)(?!\s*[/.\d])/gi, (m, w, a) => { const k = hue(w); if (k) nums.push([+a, k]); return m; }); if (on && !l.length && all.length === 1) t.replace(/(\d+)\s*\/\s*(\d+)/g, (m, a, b) => { if (+b) l.push([a / b, all[0]]); return m; });
    const one = q => q.length && q.every(x => x[1] === q[0][1]) ? q[0][1] : ''; return { on, l, nums, all, un: /غير\s+(?:ال)?(?:ملو|مظل)|(?:بدون|دون|بلا)\s+(?:تلوين|تظليل|لون)|unshaded|uncolou?red|unpainted|not (?:shaded|colou?red|painted)/i.test(t), of: v => one(l.filter(x => Math.abs(x[0] - v) < 1e-9)) || (on && !l.length && all.length === 1 ? all[0] : ''), num: v => one(nums.filter(x => x[0] === v)) }; }
  // the thing named in a piece of text, with its colour: { k, col } or null when no fitting picture exists
  function thing(text) {
    const t = ' ' + String(text || '') + ' '; let best = null;
    for (const [k, a, e, own] of THINGS) for (const re of [a, e]) { const m = re.exec(t); if (m && (!best || m.index < best.i || m.index === best.i && m[0].length > best.n)) best = { k, i: m.index, n: m[0].length, own, w: m[0].trim() }; }
    if (!best) return null;
    const after = t.slice(best.i + best.n, best.i + best.n + 22), c = COL.find(x => new RegExp('(?:^|\\s)(?:ال)?(?:' + x[1] + ')(?=$|[\\s،,.؟?])', 'i').test(after) || /^[\x20-\x7f]*$/.test(best.w) && new RegExp('\\b(?:' + x[1] + ')\\s*$', 'i').test(t.slice(0, best.i)));
    if (c && best.k === '🍎' && c[0] === 'green') return { k: '🍏', w: best.w };
    if (c && best.own !== '*' && !(best.own || []).includes(c[0])) return null; // the picture would show another colour than the text
    return { k: best.k, col: c && c[2], w: best.w };
  }

  function make(ctx) {
    const AR = !!ctx.ar, W = ctx.w || {}, ctx_dec = ctx.dec ? ',' : '٫';
    const N = n => { let s = typeof n === 'number' ? String(Math.abs(n - +n.toFixed(6)) < 1e-9 ? +n.toFixed(6) : +n.toFixed(4)) : String(n); s = s.replace(/-/g, '−'); return AR ? s.replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]).replace(/\./g, ctx_dec) : s; };
    const svg = (w, h, body, cls, label) => `<svg class="kd-svg ${cls || ''}" viewBox="0 0 ${+w.toFixed(1)} ${+h.toFixed(1)}" style="--w:${Math.round(w)}px" direction="ltr" role="img"${label ? ` aria-label="${esc(label)}"` : ' aria-hidden="true"'}>${body}</svg>`;
    const tx = (x, y, s, size, o) => { o = o || {}; return `<text x="${+x.toFixed(1)}" y="${+y.toFixed(1)}" font-size="${size}" font-weight="${o.b || 700}" text-anchor="${o.a || 'middle'}" fill="${o.f || C.ink}"${o.c ? ` class="${o.c}"` : ''}>${esc(s)}</text>`; };
    const cross = (x, y, w, h) => `<path class="xx" d="M${x + 1} ${y + 1}L${x + w - 1} ${y + h - 1}M${x + w - 1} ${y + 1}L${x + 1} ${y + h - 1}" stroke="${C.x}" stroke-width="2.6" stroke-linecap="round"/>`;
    const D = { N, C, PAL, thing, esc, svg, tx, cross };

    /* ---- one thing, size s, at x y (top left) ---- */
    D.one = (it, x, y, s) => {
      const k = it && it.k || 'cube', c = it && it.col || (k === 'star' ? '#f5b820' : k === 'balloon' ? '#e0528d' : k === 'ball' ? '#2f7df6' : it && it.c || C.a), e = '#0003';
      if (k === 'cube') return `<g class="u"><rect x="${x + s * .08}" y="${y + s * .08}" width="${s * .84}" height="${s * .84}" rx="${s * .14}" fill="${c}" stroke="${e}" stroke-width="1"/><rect x="${x + s * .18}" y="${y + s * .17}" width="${s * .4}" height="${s * .12}" rx="${s * .06}" fill="#fff" opacity=".45"/></g>`;
      if (k === 'ball') return `<g class="u"><circle cx="${x + s / 2}" cy="${y + s / 2}" r="${s * .43}" fill="${c}" stroke="#0004" stroke-width="1"/><ellipse cx="${x + s * .37}" cy="${y + s * .33}" rx="${s * .12}" ry="${s * .08}" fill="#fff" opacity=".6"/></g>`;
      if (k === 'star') { const p = []; for (let i = 0; i < 10; i++) { const r = (i % 2 ? .2 : .47) * s, t = -Math.PI / 2 + i * Math.PI / 5; p.push((x + s / 2 + r * Math.cos(t)).toFixed(1) + ',' + (y + s * .52 + r * Math.sin(t)).toFixed(1)); } return `<polygon class="u" points="${p.join(' ')}" fill="${c}" stroke="#0003" stroke-width="1" stroke-linejoin="round"/>`; }
      if (k === 'balloon') return `<g class="u"><path d="M${x + s / 2} ${y + s * .72}q${-s * .08} ${s * .14} 0 ${s * .26}" stroke="#667" fill="none" stroke-width="1.2"/><ellipse cx="${x + s / 2}" cy="${y + s * .38}" rx="${s * .29}" ry="${s * .36}" fill="${c}" stroke="#0003"/><ellipse cx="${x + s * .4}" cy="${y + s * .24}" rx="${s * .06}" ry="${s * .1}" fill="#fff" opacity=".55"/></g>`;
      if (k === 'pizza') return `<g class="u"><circle cx="${x + s / 2}" cy="${y + s / 2}" r="${s * .46}" fill="#c98436"/><circle cx="${x + s / 2}" cy="${y + s / 2}" r="${s * .38}" fill="#f7cf5e"/><circle cx="${x + s * .37}" cy="${y + s * .4}" r="${s * .07}" fill="#c8402f"/><circle cx="${x + s * .62}" cy="${y + s * .42}" r="${s * .07}" fill="#c8402f"/><circle cx="${x + s * .5}" cy="${y + s * .66}" r="${s * .07}" fill="#c8402f"/></g>`;
      if (k === 'crayons') { const u = s / 60, cs = ['#d93636', '#f0c419', '#2e9d4f', '#2f6fe0', '#8250c4']; return `<g class="u" transform="translate(${x} ${y}) scale(${u})">${cs.map((q, i) => `<path d="M${11 + i * 8} 26V13l3-7 3 7v13z" fill="${q}" stroke="#0004" stroke-width=".8"/>`).join('')}<path d="M7 22h46v32a3 3 0 0 1-3 3H10a3 3 0 0 1-3-3z" fill="#ffd257" stroke="#b98a14" stroke-width="1.2"/><path d="M7 45h46v6H7z" fill="#e9574b"/>${cs.map((q, i) => `<circle cx="${14 + i * 8}" cy="34" r="3" fill="${q}"/>`).join('')}</g>`; }
      if (k === 'book') { const u = s / 60; return `<g class="u" transform="translate(${x} ${y}) scale(${u})"><path d="M12 6h36a3 3 0 0 1 3 3v43H15a5 5 0 0 1-5-5V8a2 2 0 0 1 2-2z" fill="#2f8f83" stroke="#1d5f57" stroke-width="1.2"/><path d="M15 47h36v7H15a3.5 3.5 0 0 1 0-7z" fill="#fff" stroke="#1d5f57" stroke-width="1.2"/><path d="M16 6v41" stroke="#1d5f57" stroke-width="1.2"/><rect x="21" y="13" width="25" height="24" rx="2" fill="#fdf1d0"/><path d="M33.500 16l2.400 5 5.400.7-4 3.700 1 5.400-4.800-2.700-4.800 2.700 1-5.400-4-3.700 5.400-.7z" fill="#f5b820"/></g>`; }
      return `<text class="u" x="${x + s / 2}" y="${y + s * .84}" font-size="${s * .82}" text-anchor="middle">${k}</text>`;
    };
    D.icon = (it, s) => svg(s, s, D.one(it, 0, 0, s), 'ic');

    /* ---- counting: rows of things. list = [{ n, it, c, x: how many are taken away }], five in a row so that the eye counts easily ---- */
    const PQ = ctx.ask ? paint(ctx.ask) : null;
    D.things = (list, o) => {
      if (PQ && PQ.nums.length) list = list.map(g => { const h = !(g.it && (g.it.col || !/^(?:ball|balloon|cube)$/.test(g.it.k))) && PQ.num(g.n); return h ? Object.assign({}, g, { c: hex(h) }, g.it ? { it: Object.assign({}, g.it, { col: hex(h) }) } : {}) : g; }); // «3 parts green»: the blocks are green too
      o = o || {}; const s = o.s || (list.reduce((t, g) => t + g.n, 0) > 12 ? 34 : 46), per = 5, gap = 22; let x = 0, H = 0, body = '', id = 0;
      list.forEach(g => {
        const cols = Math.min(per, g.n || 1), rows = Math.ceil((g.n || 1) / per); H = Math.max(H, rows * s);
        for (let i = 0; i < g.n; i++) { const X = x + (i % per) * s, Y = Math.floor(i / per) * s, off = i >= g.n - (g.x || 0); body += `<g class="tap${off ? ' off' : ''}" data-i="${id++}" data-v="1">${D.one(Object.assign({ c: g.c }, g.it), X, Y, s)}${off ? cross(X + 3, Y + 3, s - 6, s - 6) : ''}<g class="cn"></g></g>`; }
        x += cols * s + gap;
      });
      return svg(Math.max(s, x - gap), H + 4, body, 'things', o.label);
    };

    /* ---- hundreds, tens, ones. z = { h, t, o }, each a list [[how many, colour, how many of them taken away]]; box: frame round the first ten cubes ---- */
    D.blocks = (z, o) => {
      o = o || {}; const u = 13, H = 10 * u, sum = l => (l || []).reduce((t, g) => t + g[0], 0); let x = 0, body = '', id = 0; const top = o.heads ? 24 : 2, gapZ = 26;
      const rect = (X, Y, w, h, c) => `<rect x="${X.toFixed(1)}" y="${Y}" width="${w}" height="${h}" rx="2" fill="${c}" stroke="#fff" stroke-width="1"/>`;
      const zone = (key, list, w, draw, head) => {
        const n = sum(list); if (!n && !(o.heads && o.show && o.show.includes(key))) return; const x0 = x, cols = Math.max(1, w(Math.max(n, 1))); let i = 0;
        (list || []).forEach(([m, c, q]) => { for (let j = 0; j < m; j++, i++) { const off = j >= m - (q || 0); body += draw(x0, i, c, off, id++); } });
        if (o.heads) body += `<rect x="${x0 - 5}" y="0" width="${Math.max(cols, 58) + 10}" height="${top + H + 6}" rx="8" fill="${o.on === key ? '#fff3cf' : 'none'}" stroke="${o.on === key ? '#e2b33b' : C.soft}" stroke-width="1.4"/>`.replace('<rect', '<rect class="zn"') + tx(x0 + Math.max(cols, 58) / 2, 17, head, 14);
        x += Math.max(cols, o.heads ? 58 : 0) + gapZ;
      };
      zone('h', z.h, n => { const p = Math.ceil(n / 2); return n > 3 ? p * (5 * u + 5) : n * (H + 5); }, (x0, i, c, off, k) => {
        const n = sum(z.h), sm = n > 3, U = sm ? u / 2 - .3 : u, S = 10 * U, X = x0 + (sm ? (i >> 1) * (5 * u + 5) : i * (H + 5)), Y = top + (sm ? (i % 2) * (5 * u + 3) : 0); let g = `<rect x="${X.toFixed(1)}" y="${Y.toFixed(1)}" width="${S.toFixed(1)}" height="${S.toFixed(1)}" rx="3" fill="${c}"/>`;
        let p = ''; for (let a = 1; a < 10; a++) p += `M${(X + a * U).toFixed(1)} ${Y.toFixed(1)}v${S.toFixed(1)}M${X.toFixed(1)} ${(Y + a * U).toFixed(1)}h${S.toFixed(1)}`; g += `<path d="${p}" stroke="#fff" stroke-width=".9" opacity=".8"/>`;
        return `<g class="tap k-h${off ? ' off' : ''}" data-i="${k}" data-v="100">${g}${off ? cross(X, Y, S, S) : ''}<g class="cn"></g></g>`;
      }, W.h);
      zone('t', z.t, n => n * (u + 5) + Math.floor((n - 1) / 5) * 6, (x0, i, c, off, k) => { const X = x0 + i * (u + 5) + Math.floor(i / 5) * 6; let g = ''; for (let a = 0; a < 10; a++) g += rect(X, top + a * u, u, u, c); return `<g class="tap k-t${off ? ' off' : ''}" data-i="${k}" data-v="10">${g}${off ? cross(X - 1, top, u + 2, H) : ''}<g class="cn"></g></g>`; }, W.t);
      const q = 24, oh = 5; const at0 = i => [Math.floor(i / oh) * (q + 2), (i % oh) * (q + 1.4)];
      const x1 = x; zone('o', z.o, n => Math.ceil(n / oh) * (q + 2), (x0, i, c, off, k) => { const [a, b] = at0(i); return `<g class="tap k-o${off ? ' off' : ''}" data-i="${k}" data-v="1">${rect(x0 + a, top + b, q, q, c)}${off ? cross(x0 + a, top + b, q, q) : ''}<g class="cn"></g></g>`; }, W.o);
      if (o.box && sum(z.o) >= 10) body += `<rect class="ten" x="${x1 - 3}" y="${top - 2}" width="${2 * (q + 2) + 3}" height="${oh * (q + 1.4) + 3}" rx="6" fill="none" stroke="${C.r}" stroke-width="3.4" stroke-dasharray="7 4"/>`;
      // frames stand behind the blocks
      const fr = []; body = body.replace(/<rect class="zn"[^>]*\/>/g, m => { fr.push(m); return ''; });
      const w = Math.max(30, x - gapZ) + (o.heads ? 12 : 4);
      return `<svg class="kd-svg blocks" viewBox="${o.heads ? -6 : -2} ${o.heads ? -1 : 0} ${w.toFixed(1)} ${top + H + (o.heads ? 8 : 4)}" style="--w:${Math.round(w * 1.15)}px" direction="ltr" role="img"${o.label ? ` aria-label="${esc(o.label)}"` : ''}>${fr.join('')}${body}</svg>`;
    };
    D.num = (n, c) => { const d = dig(n); return { h: [[(d[2] || 0) + 10 * (d[3] || 0), c]], t: [[d[1] || 0, c]], o: [[d[0], c]] }; };

    /* ---- column sum. list of numbers, op, k = how many columns are finished (from the ones). Handles decimals. ---- */
    D.vert = (list, op, k, o) => {
      o = o || {}; const dp = Math.max(...list.map(v => (String(+(+v).toFixed(6)).split('.')[1] || '').length)), F = Math.pow(10, dp), L = list.map(v => Math.round(v * F));
      const R = op === '+' ? L.reduce((a, b) => a + b, 0) : L[0] - L[1], n = Math.max(...L.concat(R).map(v => String(v).length), dp + 1), cw = 34, rh = 40, up = 30, w = (n + 1) * cw + (dp ? 12 : 0) + 8, H = up + L.length * rh + 14 + rh;
      const X = i => w - 4 - cw / 2 - i * cw - (dp && i >= dp ? 12 : 0), a = L.map(dig), all = k == null || k >= n; let s = ''; if (k == null) k = n;
      const show = (v, i) => i < String(v).length || dp && i <= dp;
      for (let i = 0; i < n; i++) if (i === k - 1 && !o.done) s += `<rect x="${X(i) - cw / 2 + 1}" y="${up - 26}" width="${cw - 2}" height="${H - up + 24}" rx="8" fill="#fff3cf"/>`;
      L.forEach((v, r) => { for (let i = 0; i < n; i++) if (show(v, i)) s += tx(X(i), up + r * rh + 30, N(a[r][i] || 0), 30, { f: op === '-' && r === 1 ? C.x : [C.a, C.b, C.c, C.d, C.e][r % 5] }); });
      s += tx(14, up + (L.length - 1) * rh + 28, op === '+' ? '+' : '−', 30) + `<path d="M4 ${up + L.length * rh + 4}H${w - 2}" stroke="${C.ink}" stroke-width="2.6" stroke-linecap="round"/>`;
      if (dp) for (let r = 0; r <= L.length; r++) if (r < L.length || k > dp) s += tx(X(dp) + cw / 2 + 6, up + r * rh + 30 + (r === L.length ? 14 : 0), AR ? ctx_dec : '.', 28);
      if (op === '+') { let c = 0; for (let i = 0; i < n; i++) { const t = a.reduce((q, d) => q + (d[i] || 0), c); c = Math.floor(t / 10); if (c && i < k && i + 1 < n) s += `<circle cx="${X(i + 1)}" cy="${up - 13}" r="11" fill="#e8f6ed" stroke="${C.r}"/>` + tx(X(i + 1), up - 7, N(c), 16, { f: C.r, c: 'carry' }); } }
      else { const t = []; for (let i = 0; i < n; i++) t[i] = a[0][i] || 0; const ch = {}; for (let i = 0; i < k; i++) if (t[i] < (a[1][i] || 0)) { let j = i + 1; while (j < n && t[j] === 0) j++; t[j]--; ch[j] = 1; for (let q = j - 1; q > i; q--) { t[q] = 9; ch[q] = 1; } t[i] += 10; ch[i] = 1; }
        for (const i in ch) s += `<path class="bor" d="M${X(+i) - 11} ${up + 31}L${X(+i) + 11} ${up + 6}" stroke="${C.x}" stroke-width="2.4"/>` + tx(X(+i), up - 6, N(t[i]), 17, { f: C.r, c: 'carry' }); }
      const rd = dig(R); for (let i = 0; i < k; i++) if (show(R, i)) s += tx(X(i), up + L.length * rh + 38, o.hide ? AR ? '؟' : '?' : N(rd[i] || 0), 31, { f: C.r, c: 'res' });
      return svg(w, H, s, 'vert', o.label);
    };
    D.regroup = (a, b) => { // the digits of a after opening tens and hundreds, ones first
      const A = dig(a), B1 = dig(b), t = A.slice(); let any = false; for (let i = 0; i < t.length; i++) if (t[i] < (B1[i] || 0)) { any = true; let j = i + 1; while (t[j] === 0) j++; t[j]--; for (let q = j - 1; q > i; q--) t[q] = 9; t[i] += 10; } return { t, any };
    };

    /* ---- number line, always from left to right as in the books of the five countries. jumps [[d, text]] ---- */
    D.line = (from, jumps, o) => {
      o = o || {}; const pts = [from]; jumps.forEach(j => pts.push(+(pts[pts.length - 1] + j[0]).toFixed(6))); const lo = Math.min(...pts), hi = Math.max(...pts), w = 340, y = 92, x0 = 26, x1 = w - 26; let X, s = '';
      const full = Number.isInteger(from) && hi <= 20 && lo >= 0 && jumps.every(j => Number.isInteger(j[0]));
      if (full) { const a = hi - lo > 10 || lo < 3 ? 0 : lo - 2, b = Math.min(20, Math.max(hi + 1, a + 8)); X = v => x0 + (v - a) * (x1 - x0) / (b - a); for (let v = a; v <= b; v++) s += `<path d="M${X(v).toFixed(1)} ${y - 6}v12" stroke="${C.ink}" stroke-width="2"/>` + (pts.includes(v) || o.hide && v > hi ? '' : tx(X(v), y + 24, N(v), b - a > 14 ? 11 : 14, { f: '#5b6b86', b: 600 })); }
      else { const ds = jumps.map(j => Math.abs(j[0])), m = Math.max(...ds), wt = ds.map(d => Math.max(d / m, Math.min(.42, 1.6 / ds.length))), T = wt.reduce((a, b) => a + b, 0), up = jumps[0] && jumps[0][0] < 0; const pos = [up ? x1 - 8 : x0 + 8]; wt.forEach(q => pos.push(pos[pos.length - 1] + (up ? -1 : 1) * q / T * (x1 - x0 - 16))); X = v => pos[pts.indexOf(v)]; }
      s = `<path d="M8 ${y}H${w - 8}M${w - 15} ${y - 5}l7 5-7 5" stroke="${C.ink}" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>` + s;
      const few = jumps.length <= 12;
      jumps.forEach((j, i) => { const a = X(pts[i]), b = X(pts[i + 1]), h = Math.min(46, 20 + Math.abs(b - a) * .35), c = j[2] || (j[0] < 0 ? C.x : C.b), dir = b > a ? 1 : -1; s += `<g class="jump"><path d="M${a.toFixed(1)} ${y - 7}Q${((a + b) / 2).toFixed(1)} ${(y - 7 - 2 * h).toFixed(1)} ${b.toFixed(1)} ${y - 7}" fill="none" stroke="${c}" stroke-width="3"/><path d="M${(b - dir * 9).toFixed(1)} ${y - 15}L${b.toFixed(1)} ${y - 6}L${(b + dir * 1.5).toFixed(1)} ${y - 18}" fill="none" stroke="${c}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>` + (few && Math.abs(b - a) > 17 ? tx((a + b) / 2, y - 13 - h, j[1] != null ? j[1] : (AR ? N(Math.abs(j[0])) + (j[0] < 0 ? '−' : '+') : (j[0] < 0 ? '−' : '+') + N(Math.abs(j[0]))), 16, { f: c }) : '') + '</g>'; });
      pts.forEach((v, i) => { const end = i === pts.length - 1; s += `<circle cx="${X(v).toFixed(1)}" cy="${y}" r="${end ? 7 : 5}" fill="${end ? C.r : C.a}"/>` + tx(X(v), y + 27, end && o.hide ? AR ? '؟' : '?' : N(v), pts.length > 7 && !full ? 14 : end ? 20 : 17, { f: end ? C.r : C.ink, c: end ? 'end' : '' }); });
      return svg(w, 126, s, 'line', o.label);
    };

    /* ---- the square of a hundred: parts [[n, colour]] fill it row by row, the first x of the last are crossed ---- */
    D.grid = (parts, o) => {
      const s = 24; let id = 0, b = ''; const all = []; parts.forEach(([n, c, x]) => { for (let i = 0; i < n; i++) all.push([c, x]); });
      const N0 = all.length <= 20 ? 20 : all.length <= 50 ? 50 : 100; for (let i = 0; i < N0; i++) { const X = (i % 10) * s, Y = Math.floor(i / 10) * s, q = all[i]; b += `<g class="tap${q ? ' f' : ''}" data-i="${id++}" data-v="1"><rect x="${X + 1}" y="${Y + 1}" width="${s - 2}" height="${s - 2}" rx="4" fill="${q ? q[0] : '#fff'}" stroke="${q ? '#0002' : C.soft}"/>${q && q[1] ? cross(X + 4, Y + 4, s - 8, s - 8) : ''}</g>`; }
      return svg(240, N0 / 10 * s, b, 'grid', o && o.label);
    };

    /* ---- the whole and its parts as bars; v null = what we look for ---- */
    D.bars = (whole, parts) => { [whole].concat(parts).forEach(p => { if (p.t != null && !p.q && String(p.t) === N(p.v)) p.t = ''; });
      const w = 340, sum = parts.reduce((t, p) => t + p.v, 0), min = Math.min(74, 150 / parts.length), free = w - 4 - min * parts.length, W1 = parts.map(p => min + free * p.v / sum); let x = 2, s = '';
      const word = (v, q) => q ? AR ? '؟' : '?' : N(v), lab = (X, y, t, wd) => { const m = Math.floor(wd / 7.6), z = String(t || ''); return z ? tx(X, y, z.length > m ? z.slice(0, m - 1) + '…' : z, 13, { b: 600, f: '#fff' }) : ''; };
      s += `<rect x="2" y="2" width="${w - 4}" height="46" rx="8" fill="${whole.q ? '#fff' : C.ink}" stroke="${C.ink}" stroke-width="2"${whole.q ? ' stroke-dasharray="6 4"' : ''}/>` + tx(w / 2, whole.t ? 22 : 32, word(whole.v, whole.q), 20, { f: whole.q ? C.x : '#fff' }) + (whole.t ? tx(w / 2, 40, whole.t, 13, { b: 600, f: whole.q ? C.ink : '#fff' }) : '');
      parts.forEach((p, i) => { const c = p.c || PAL[i % 5]; s += `<rect class="part" data-v="${p.v}" x="${x.toFixed(1)}" y="54" width="${(W1[i] - 2).toFixed(1)}" height="50" rx="8" fill="${p.q ? '#fff' : c}" stroke="${c}" stroke-width="2"${p.q ? ' stroke-dasharray="6 4"' : ''}/>` + tx(x + W1[i] / 2 - 1, p.t ? 76 : 86, word(p.v, p.q), Math.max(9, Math.min(20, Math.round((W1[i] - 4) / (.62 * word(p.v, p.q).length)))), { f: p.q ? C.x : '#fff' }) + (p.q ? p.t ? tx(x + W1[i] / 2 - 1, 95, p.t, 13, { b: 600 }) : '' : lab(x + W1[i] / 2 - 1, 95, p.t, W1[i])); x += W1[i]; });
      return svg(w, 108, s, 'bars');
    };

    /* ---- money: the notes and coins that exist in the country, largest first ---- */
    const CASH = {
      eg: [[200, '#9a8a4a'], [100, '#7d5a96'], [50, '#a8593f'], [20, '#4d8a57'], [10, '#c98a3b'], [5, '#4a86a8'], [1, '#b99a4d', 1]],
      sa: [[500, '#5a7fb5'], [100, '#b5524e'], [50, '#4f9162'], [10, '#a5825a'], [5, '#8a6aa8'], [2, '#b9a05a', 1], [1, '#a9b0b8', 1]],
      kw: [[20, '#4a6fa5'], [10, '#a8593f'], [5, '#8a5a96'], [1, '#6a8a5a']],
      ae: [[500, '#5a7fb5'], [200, '#a5825a'], [100, '#b5524e'], [50, '#7d5a96'], [20, '#4a86a8'], [10, '#4d8a57'], [5, '#b07a45'], [1, '#a9b0b8', 1]],
      qa: [[500, '#5a7fb5'], [200, '#a5825a'], [100, '#4a86a8'], [50, '#a8593f'], [10, '#4d8a57'], [5, '#8a6aa8'], [1, '#7a8a9a']]
    };
    D.cash = (n, cc) => { if (!CASH[cc] || !Number.isInteger(n) || n < 1) return null; const out = []; for (const [v, c, coin] of CASH[cc]) while (n >= v) { out.push([v, c, coin]); n -= v; if (out.length > 14) return null; } return out; };
    D.note = (v, c, coin, unit, x) => coin
      ? `<svg class="kd-svg coin${x ? ' off' : ''}" data-v="${v}" viewBox="0 0 46 46" style="--w:46px" direction="ltr"><circle cx="23" cy="23" r="21.500" fill="${c}" stroke="#0004" stroke-width="1.5"/><circle cx="23" cy="23" r="17.500" fill="none" stroke="#fff" opacity=".7"/>${tx(23, 26, N(v), 18, { f: '#fff' })}${tx(23, 36, unit, 8.5, { f: '#fff' })}${x ? cross(4, 4, 38, 38) : ''}</svg>`
      : `<svg class="kd-svg note${x ? ' off' : ''}" data-v="${v}" viewBox="0 0 92 46" style="--w:92px" direction="ltr"><rect x="1" y="1" width="90" height="44" rx="5" fill="${c}" stroke="#0004" stroke-width="1.500"/><rect x="5" y="5" width="82" height="36" rx="3" fill="none" stroke="#fff" opacity=".6"/><circle cx="46" cy="23" r="15" fill="#fff" opacity=".22"/>${tx(46, 28, N(v), 19, { f: '#fff' })}${tx(46, 39, unit, 9, { f: '#fff' })}${tx(15, 17, N(v), 10, { f: '#fff' })}${tx(77, 37, N(v), 10, { f: '#fff' })}${x ? cross(6, 6, 80, 34) : ''}</svg>`;
    D.money = (n, cc, unit) => { const l = D.cash(n, cc); return l && `<div class="kd-cash" dir="ltr">${l.map(([v, c, k]) => D.note(v, c, k, unit)).join('')}</div>`; };

    /* ---- equal groups, rows and columns, sharing ---- */
    const plate = (n, it, c, s) => { const p = n > 4 ? Math.ceil(Math.sqrt(n)) : Math.min(n, 2) || 1, r = Math.ceil(n / p) || 1, w = Math.max(p, r) * s + 18; let b = `<rect x="1" y="1" width="${w - 2}" height="${w - 2}" rx="${w * .3}" fill="#fff" stroke="${c}" stroke-width="2.4"/>`; for (let i = 0; i < n; i++) b += D.one(Object.assign({ c }, it), 9 + (Math.max(p, r) - p) * s / 2 + (i % p) * s, 9 + (Math.max(p, r) - r) * s / 2 + Math.floor(i / p) * s, s); return svg(w, w, b, 'plate'); };
    D.groups = (k, n, it, upto) => { const s = n > 6 ? 19 : 26; let h = ''; for (let i = 0; i < k; i++) h += `<span class="grp${upto != null && i >= upto ? ' wait' : ''}">${plate(n, it, PAL[i % 5], s)}${upto != null && i < upto ? `<b>${N(n * (i + 1))}</b>` : ''}</span>`; return `<div class="kd-groups" dir="${AR ? 'rtl' : 'ltr'}">${h}</div>`; };
    D.array = (r, c, it) => { const s = Math.min(34, 300 / Math.max(c, 5)); let b = ''; for (let i = 0; i < r; i++) { for (let j = 0; j < c; j++) b += D.one(Object.assign({ c: PAL[i % 5] }, it), 26 + j * s, 24 + i * s, s); b += tx(12, 24 + i * s + s * .68, N(i + 1), 14, { f: '#5b6b86' }); } for (let j = 0; j < c; j++) b += tx(26 + j * s + s / 2, 16, N(j + 1), 14, { f: '#5b6b86' }); return svg(30 + c * s, 28 + r * s, b, 'array'); };
    // a rectangle cut into parts: rows [[height label, height]], cols the same; each cell shows its product
    D.area = (rows, cols, upto) => { const w = 300, m1 = cols.length > 3 ? w / (cols.length + .7) : 96, cw = cols.length > 1 ? cols.map((q, i) => i ? m1 : w - m1 * (cols.length - 1)) : [w], rh = rows.map(() => 58); let y = 26, b = '', n = 0; cols.forEach((q, j) => { const x = 40 + cw.slice(0, j).reduce((a, v) => a + v, 0); b += tx(x + cw[j] / 2, 18, N(q), 18, { f: C.a }); }); rows.forEach((r, i) => { b += tx(18, y + rh[i] / 2 + 6, N(r), Math.min(18, Math.floor(35 / (.6 * N(r).length))), { f: C.b }); cols.forEach((q, j) => { const x = 40 + cw.slice(0, j).reduce((a, v) => a + v, 0), on = upto == null || n < upto; b += `<rect class="cell" x="${x}" y="${y}" width="${cw[j] - 3}" height="${rh[i] - 3}" rx="6" fill="${['#dbe9ff', '#ffe8cf', '#ece0fa', '#dff3e6', '#fde0ec', '#dcf3f3'][n % 6]}" stroke="#8fa3c4"/>` + tx(x + cw[j] / 2, y + rh[i] / 2 + 6, on ? N(r * q) : AR ? '؟' : '?', Math.min(20, Math.floor((cw[j] - 8) / (.6 * N(r * q).length))), { f: on ? C.r : C.x }); n++; }); y += rh[i]; }); return svg(40 + w, y + 2, b, 'area'); };

    /* ---- fractions: n of d equal parts are coloured, m more in a second colour, x of them crossed ---- */
    D.pie = (n, d, o) => { o = o || {}; const r = 62, c = 66; let b = `<circle cx="${c}" cy="${c}" r="${r}" fill="${o.pizza ? '#c98436' : '#fff'}" stroke="${C.ink}" stroke-width="2"/>`; for (let i = 0; i < d; i++) { const a = -Math.PI / 2 + i * 2 * Math.PI / d, e = a + 2 * Math.PI / d, on = i < n ? o.c || (o.m ? C.a : C.b) : i < n + (o.m || 0) ? o.c2 || C.b : o.pizza ? '#fbe6a8' : '#fff', R = o.pizza ? r - 6 : r; b += (d === 1 ? `<circle class="pc${i < n + (o.m || 0) ? ' on' : ''}" cx="${c}" cy="${c}" r="${R}" fill="${on}"/>` : `<path class="pc${i < n + (o.m || 0) ? ' on' : ''}" d="M${c} ${c}L${(c + R * Math.cos(a)).toFixed(2)} ${(c + R * Math.sin(a)).toFixed(2)}A${R} ${R} 0 ${d === 1 ? 1 : 0} 1 ${(c + R * Math.cos(e)).toFixed(2)} ${(c + R * Math.sin(e)).toFixed(2)}Z" fill="${on}" stroke="${C.ink}" stroke-width="1.6"/>`); if (o.x && i >= n - o.x && i < n) { const g = (a + e) / 2, X = c + R * .6 * Math.cos(g), Y = c + R * .6 * Math.sin(g); b += cross(X - 9, Y - 9, 18, 18); } if (o.each != null) { const g = (a + e) / 2, q = d < 3 ? .5 : .68, t = N(o.each), z = Math.min(16, 2 * q * r * Math.sin(Math.min(Math.PI / 2, Math.PI / d)) / (String(t).length * .62)); if (z >= 8) b += tx(c + (d === 1 ? 0 : q * r) * Math.cos(g), c + (d === 1 ? 0 : q * r) * Math.sin(g) + z * .35, t, z, { f: i < n ? '#fff' : C.ink }); } } return svg(132, 132, b, 'pie'); };
    // the thing of the problem decides the shape: a round one stays round in every way of solving, a long or rectangular one is never a circle
    D.fit = text => { const T = window.MWPlan && MWPlan.thing(String(text || '')); if (!T || T.two) return D; const pie = D.pie, strip = D.strip; if (T.form === 'disc') D.strip = (n, d, o) => d <= 24 ? pie(n, d, o) : strip(n, d, o); else if (T.w) D.pie = (n, d, o) => strip(n, d, Object.assign({}, o, { pizza: 0 })); D.round = T.form === 'disc'; return D; };
    D.strip = (n, d, o) => { o = o || {}; const w = 320, q = w / d; let b = ''; for (let i = 0; i < d; i++) b += `<rect class="pc${i < n + (o.m || 0) ? ' on' : ''}" x="${(2 + i * q).toFixed(2)}" y="2" width="${q.toFixed(2)}" height="44" fill="${i < n ? o.c || (o.m ? C.a : C.b) : i < n + (o.m || 0) ? o.c2 || C.b : '#fff'}" stroke="${C.ink}" stroke-width="1.6"/>` + (o.each != null && q > 26 ? tx(2 + i * q + q / 2, 31, N(o.each), q > 40 ? 17 : 13, { f: i < n ? '#fff' : C.ink }) : '') + (o.x && i >= n - o.x && i < n ? cross(2 + i * q + q / 2 - 9, 14, 18, 18) : ''); return svg(w + 4, 48, b, 'strip'); };

    /* ---- shapes: numbered sides and corners ---- */
    const poly = (n, r, a0) => Array.from({ length: n }, (_, i) => [80 + r * Math.cos(a0 + i * 2 * Math.PI / n), 76 + r * Math.sin(a0 + i * 2 * Math.PI / n)]);
    const SH = { triangle: [[80, 16], [146, 130], [14, 130]], square: [[24, 20], [136, 20], [136, 132], [24, 132]], rectangle: [[8, 34], [152, 34], [152, 118], [8, 118]], pentagon: poly(5, 62, -Math.PI / 2), hexagon: poly(6, 62, 0), octagon: poly(8, 62, Math.PI / 8), rhombus: [[80, 12], [142, 76], [80, 140], [18, 76]], parallelogram: [[44, 34], [154, 34], [116, 118], [6, 118]], trapezoid: [[48, 34], [112, 34], [150, 118], [10, 118]] };
    D.sides = k => SH[k] ? SH[k].length : k === 'circle' ? 0 : null;
    D.shape = (k, o) => {
      o = o || {}; if (k === 'circle') return svg(160, 152, `<circle cx="80" cy="76" r="62" fill="#dbe9ff" stroke="${C.a}" stroke-width="4"/>`, 'shape'); const p = SH[k]; if (!p) return null;
      const cx = p.reduce((s, q) => s + q[0], 0) / p.length, cy = p.reduce((s, q) => s + q[1], 0) / p.length; let b = `<polygon points="${p.map(q => q.map(v => v.toFixed(1)).join(',')).join(' ')}" fill="#dbe9ff"/>`;
      p.forEach((q, i) => { const z = p[(i + 1) % p.length]; b += `<path class="side" d="M${q[0].toFixed(1)} ${q[1].toFixed(1)}L${z[0].toFixed(1)} ${z[1].toFixed(1)}" stroke="${o.sides === false ? C.a : PAL[i % 5]}" stroke-width="5" stroke-linecap="round"/>`; });
      if (o.n === 'side') p.forEach((q, i) => { const z = p[(i + 1) % p.length], mx = (q[0] + z[0]) / 2, my = (q[1] + z[1]) / 2; b += tx(mx + (cx - mx) * .24, my + (cy - my) * .24 + 6, N(i + 1), 17); });
      if (o.n === 'corner') p.forEach((q, i) => { b += `<circle class="corner" cx="${q[0].toFixed(1)}" cy="${q[1].toFixed(1)}" r="7" fill="${C.x}"/>` + tx(q[0] + (cx - q[0]) * .3, q[1] + (cy - q[1]) * .3 + 6, N(i + 1), 17); });
      return `<svg class="kd-svg shape" viewBox="-6 0 172 152" style="--w:200px" direction="ltr" aria-hidden="true">${b}</svg>`;
    };
    // a rectangle l by w (whole units up to 12) with its measures; cells = show the unit squares
    D.rect = (l, w, u, cells) => { const lab = (N(w) + ' ' + u).length * 9 + 10, x = Math.max(52, lab), s = Math.min(Math.min(220, 286 - x) / l, 150 / w), W1 = l * s, H = w * s, y = 8; let b = `<rect x="${x}" y="${y}" width="${W1}" height="${H}" fill="#dbe9ff" stroke="${C.a}" stroke-width="4"/>`; if (cells) for (let i = 0; i < w; i++) for (let j = 0; j < l; j++) b += `<rect class="sq" x="${(x + j * s).toFixed(1)}" y="${(y + i * s).toFixed(1)}" width="${s.toFixed(1)}" height="${s.toFixed(1)}" fill="${i % 2 ? '#ffe8cf' : '#dbe9ff'}" stroke="#7f97bd"/>`; b += tx(x + W1 / 2, y + H + 24, N(l) + ' ' + u, 17, { f: C.a }) + tx(x - 6, y + H / 2 + 6, N(w) + ' ' + u, 17, { a: 'end', f: C.b }); return svg(x + W1 + 14, y + H + 32, b, 'rect'); };

    /* ---- measuring ---- */
    D.ruler = (cm, u) => { const n = Math.max(6, Math.ceil(cm) + 1), s = Math.min(34, 330 / n), w = n * s + 24; let b = `<rect x="12" y="6" width="${cm * s}" height="13" rx="3" fill="${C.b}" class="len"/><rect x="2" y="24" width="${w - 4}" height="44" rx="5" fill="#ffe08a" stroke="#c79a2b"/>`; for (let i = 0; i <= n; i++) { b += `<path d="M${12 + i * s} 24v13" stroke="${C.ink}" stroke-width="1.6"/>` + (n <= 16 || i % 5 === 0 ? tx(12 + i * s, 53, N(i), 13) : ''); if (i < n && s > 18) b += `<path d="M${12 + (i + .5) * s} 24v8" stroke="${C.ink}"/>`; } b += `<path d="M${12 + cm * s} 4V40" stroke="${C.x}" stroke-width="2" stroke-dasharray="4 3"/>`; return svg(w, 72, b, 'ruler', N(cm) + ' ' + u); };
    D.clock = (h, m) => { const c = 75; let b = `<circle cx="${c}" cy="${c}" r="70" fill="#fff" stroke="${C.ink}" stroke-width="5"/>`; for (let i = 1; i <= 60; i++) { const a = i * Math.PI / 30, r = i % 5 ? 63 : 60; b += `<path d="M${(c + 66 * Math.sin(a)).toFixed(1)} ${(c - 66 * Math.cos(a)).toFixed(1)}L${(c + r * Math.sin(a)).toFixed(1)} ${(c - r * Math.cos(a)).toFixed(1)}" stroke="${C.ink}" stroke-width="${i % 5 ? 1 : 2.2}"/>`; } for (let i = 1; i <= 12; i++) { const a = i * Math.PI / 6; b += tx(c + 49 * Math.sin(a), c - 49 * Math.cos(a) + 6, N(i), 16); } const H = (h % 12 + m / 60) * Math.PI / 6, M = m * Math.PI / 30, hand = (a, l, w, col, k) => `<path class="${k}" d="M${c} ${c}L${(c + l * Math.sin(a)).toFixed(1)} ${(c - l * Math.cos(a)).toFixed(1)}" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/>`; b += hand(H, 30, 7, C.b, 'hh') + hand(M, 50, 4.5, C.a, 'mh') + `<circle cx="${c}" cy="${c}" r="5" fill="${C.ink}"/>`; return svg(150, 150, b, 'clock', N(h) + ':' + N(String(m).padStart(2, '0'))); };
    const nice = v => [1, 2, 5, 10, 20, 50, 100, 200, 500, 1000].find(q => v / q <= 10) || Math.ceil(v / 10);
    D.scale = (v, u) => { const st = nice(v), n = Math.max(5, Math.ceil(v / st) + 1), mx = n * st, c = 85; let b = `<path d="M22 22h126l-12 14H34z" fill="#9fb0c9"/><rect x="28" y="36" width="114" height="108" rx="14" fill="#5f7aa8"/><circle cx="${c}" cy="90" r="47" fill="#fff" stroke="${C.ink}" stroke-width="2"/>`; for (let i = 0; i <= n; i++) { const a = (-135 + 270 * i / n) * Math.PI / 180; b += `<path d="M${(c + 45 * Math.sin(a)).toFixed(1)} ${(90 - 45 * Math.cos(a)).toFixed(1)}L${(c + 39 * Math.sin(a)).toFixed(1)} ${(90 - 39 * Math.cos(a)).toFixed(1)}" stroke="${C.ink}" stroke-width="2"/>` + tx(c + 29 * Math.sin(a), 94 - 29 * Math.cos(a), N(i * st), mx > 99 ? 9 : 11); } const a = (-135 + 270 * v / mx) * Math.PI / 180; b += `<path class="needle" d="M${c} 90L${(c + 40 * Math.sin(a)).toFixed(1)} ${(90 - 40 * Math.cos(a)).toFixed(1)}" stroke="${C.x}" stroke-width="3.4" stroke-linecap="round"/><circle cx="${c}" cy="90" r="4" fill="${C.x}"/>` + tx(c, 128, u, 11); return svg(170, 150, b, 'scale', N(v) + ' ' + u); };
    D.jug = (v, u) => { const st = nice(v), n = Math.max(4, Math.ceil(v / st) + 1), mx = n * st, y0 = 134, hh = 112, Y = q => y0 - hh * q / mx; let b = `<rect class="water" x="30" y="${Y(v).toFixed(1)}" width="74" height="${(y0 - Y(v)).toFixed(1)}" fill="#6db7ee"/><path d="M28 12v120a8 8 0 0 0 8 8h62a8 8 0 0 0 8-8V12" fill="none" stroke="${C.ink}" stroke-width="3.4" stroke-linecap="round"/><path d="M106 40h14a10 10 0 0 1 10 10v36a10 10 0 0 1-10 10h-14" fill="none" stroke="${C.ink}" stroke-width="3.4"/>`; for (let i = 1; i < n; i++) b += `<path d="M31 ${Y(i * st).toFixed(1)}h15" stroke="${C.ink}" stroke-width="2"/>` + tx(62, Y(i * st) + 5, N(i * st), 13); return svg(136, 146, b, 'jug', N(v) + ' ' + u); };

    /* ---- data ---- */
    D.table = (rows, key) => `<table class="kd-tab" dir="${ctx.rtl ? 'rtl' : 'ltr'}">${rows.map(r => `<tr><th>${esc(r.t)}</th><td>${key ? `<span class="kd-row" data-n="${r.n}">${Array.from({ length: r.n }, () => D.icon(r.it || { k: 'ball', c: C.a }, 24)).join('')}</span>` : ''}</td><td><b>${N(r.n)}</b></td></tr>`).join('')}</table>`;
    D.chart = rows => { const mx = Math.max(...rows.map(r => r.n)), st = nice(mx), n = Math.ceil(mx / st), hh = 150, w = 330, x0 = 34, bw = (w - x0 - 6) / rows.length, Y = v => 14 + hh - hh * v / (n * st); let b = ''; for (let i = 0; i <= n; i++) b += `<path d="M${x0} ${Y(i * st).toFixed(1)}H${w}" stroke="${C.soft}"/>` + tx(x0 - 6, Y(i * st) + 5, N(i * st), 12, { a: 'end', b: 600 }); rows.forEach((r, i) => { const x = x0 + (ctx.rtl ? rows.length - 1 - i : i) * bw + bw * .18; b += `<rect class="bar" data-v="${r.n}" x="${x.toFixed(1)}" y="${Y(r.n).toFixed(1)}" width="${(bw * .64).toFixed(1)}" height="${(Y(0) - Y(r.n)).toFixed(1)}" rx="4" fill="${PAL[i % 5]}"/>` + tx(x + bw * .32, Y(r.n) - 4, N(r.n), 14) + tx(x + bw * .32, Y(0) + 18, r.t, rows.length > 5 ? 10 : 12, { b: 600 }); }); return svg(w, hh + 40, b, 'chart'); };
    return D.fit(ctx && ctx.ask);
  }
  window.MWKidDraw = { make, thing, C, PAL, hue, hues, hex, paint };
})();
