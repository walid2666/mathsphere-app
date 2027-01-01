// MathWorld: launch splash, the "who is studying?" picker (kids / students), a home screen per tier,
// the profile page, settings and themes. Loaded after app.js; extends window.App.
(function () {
  const App = window.App; if (!App) return;
  const $ = id => document.getElementById(id);
  const el = (tag, cls, txt) => { const n = document.createElement(tag); if (cls) n.className = cls; if (txt != null) n.textContent = txt; return n; };
  const btn = (cls, txt, on) => { const b = el('button', cls, txt); b.type = 'button'; if (on) b.onclick = on; return b; };
  const store = { get(k, d) { try { const v = localStorage.getItem('mwk.' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem('mwk.' + k, JSON.stringify(v)); } catch (e) {} } };
  // «جديد» badges (Walid 2026-12-16: clearly visible): shown for 30 days from first sight, gone once the feature is opened
  const NEWD = 30 * 864e5;
  window.MWNew = {
    on(k) { const o = store.get('new', {}); if (!o[k]) { o[k] = { t: Date.now() }; store.set('new', o); } return !o[k].seen && Date.now() - o[k].t < NEWD; },
    seen(k) { const o = store.get('new', {}); o[k] = Object.assign(o[k] || { t: Date.now() }, { seen: 1 }); store.set('new', o); },
    badge(k, txt) { if (!k || !this.on(k)) return document.createTextNode(''); const e = document.createElement('em'); e.className = 'mw-new'; e.textContent = txt || ({ ar: 'جديد', en: 'New', fr: 'Nouveau', es: 'Nuevo', pt: 'Novo' })[(window.App && App.lang) || 'ar'] || 'New'; return e; }
  };
  const T = (a, e, f, s, p) => { const l = App.lang; return l === 'ar' ? a : l === 'fr' ? (f ?? e) : l === 'es' ? (s ?? e) : l === 'pt' ? (p ?? e) : EnVar.fix(e); };
  const AVATARS = ['🦁', '🐯', '🐼', '🦊', '🐨', '🦉', '🐬', '🦄', '🐢', '🚀', '⭐', '⚽', '🎨', '🎧', '🧠', '📐'];
  // original 3D cartoon characters (www/avatars/<id>.svg, drawn by tools/avatars/gen.cjs): [id, gender b|g, minAge, maxAge, ar, en]
  const CAST = [["baby-bear", "b", 1, 4, "الدبدوب الصغير", "Little bear"], ["baby-bow", "g", 1, 4, "الأميرة الصغيرة", "Little sweetheart"], ["baby-curly", "b", 1, 4, "البطل الصغير", "Tiny champ"], ["astro-boy", "b", 5, 11, "رائد الفضاء", "Astronaut"], ["princess", "g", 5, 11, "الأميرة", "Princess"], ["footballer", "b", 5, 11, "لاعب الكرة", "Footballer"], ["scientist-girl", "g", 5, 11, "العالِمة الصغيرة", "Young scientist"], ["pirate", "b", 5, 11, "القرصان", "Pirate"], ["hero-girl", "g", 5, 11, "البطلة الخارقة", "Superhero"], ["ninja", "b", 5, 11, "النينجا", "Ninja"], ["artist-girl", "g", 5, 11, "الرسّامة", "Artist"], ["hijab-girl", "g", 5, 11, "المتفوقة", "Top of the class"], ["gamer", "b", 12, 17, "محترف الألعاب", "Gamer"], ["coder-girl", "g", 12, 17, "المبرمجة", "Coder"], ["grad-girl", "g", 12, 17, "الخرّيجة", "Graduate"], ["striker", "b", 12, 17, "الهدّاف", "Striker"], ["explorer", "b", 12, 17, "المستكشف", "Explorer"], ["astro-girl", "g", 12, 17, "عالمة الفلك", "Astronomer"], ["dad-glasses", "b", 18, 99, "الأب المعلّم", "Teacher dad"], ["mom-hijab", "g", 18, 99, "الأم", "Mum"], ["chef-mom", "g", 18, 99, "الطاهية", "Chef"], ["doctor-dad", "b", 18, 99, "الطبيب", "Doctor"]];
  const castFor = p => { const ag = +p.age || 8, gg = p.gender === 'girl' ? 'g' : p.gender === 'boy' ? 'b' : null; const sc = c => (ag >= c[2] && ag <= c[3] ? 0 : 2) + (gg && c[1] !== gg ? 1 : 0); return CAST.slice().sort((x, y) => sc(x) - sc(y)); };
  const COLORS = [['#ff7a59', '#c8463a'], ['#4facfe', '#2a62d6'], ['#43e97b', '#1f9d64'], ['#f6d365', '#e69a2e'], ['#a18cd1', '#6a4ab8'], ['#ff9a9e', '#d9577a'], ['#30cfd0', '#2b6f9e'], ['#c2e59c', '#64b3a4']];
  const ROLES = { student: ['طالب / طالبة', 'Student', 'Élève', 'Estudiante', 'Estudante'], relative: ['قريب / قريبة', 'Relative', 'Proche', 'Familiar', 'Familiar'], brother: ['أخ', 'Brother', 'Frère', 'Hermano', 'Irmão'], sister: ['أخت', 'Sister', 'Sœur', 'Hermana', 'Irmã'], mother: ['أم', 'Mother', 'Mère', 'Madre', 'Mãe'], father: ['أب', 'Father', 'Père', 'Padre', 'Pai'], other: ['غير ذلك', 'Other', 'Autre', 'Otro', 'Outro'] };
  const LI = () => ({ ar: 0, en: 1, fr: 2, es: 3, pt: 4 })[App.lang] ?? 1;
  const LANGS = [['ar', 'العربية'], ['en', 'English (UK)'], ['en-us', 'English (US)'], ['fr', 'Français'], ['es', 'Español'], ['pt', 'Português']];
  const THEMES = { emerald: ['ذهبي', 'Gold', '#07090d', '#d9b46a', 'Doré', 'Dorado', 'Dourado'], midnight: ['ليلي', 'Midnight', '#0b1220', '#5aa9ff', 'Nuit', 'Noche', 'Noite'], royal: ['ملكي', 'Royal', '#160f24', '#b48cff', 'Royal', 'Real', 'Real'], sunset: ['غروب', 'Sunset', '#1f1310', '#ff8a4c', 'Coucher de soleil', 'Atardecer', 'Pôr do sol'], light: ['فاتح', 'Light', '#f4f6fa', '#1c62bd', 'Clair', 'Claro', 'Claro'] };
  // fonts bundled offline (SIL OFL, Arabic + Latin incl. accents): [key, family, name ar, en, fr, es, pt]
  const FONTS = [['sys', 'system-ui', 'خط الجهاز', 'Device font', 'Police de l’appareil', 'Fuente del dispositivo', 'Tipo de letra do dispositivo'], ['cairo', 'Cairo', 'القاهرة (Cairo)', 'Cairo', 'Cairo', 'Cairo', 'Cairo'], ['tajawal', 'Tajawal', 'تجوال (Tajawal)', 'Tajawal', 'Tajawal', 'Tajawal', 'Tajawal'], ['plex', 'IBM Plex Sans Arabic', 'بلكس (IBM Plex)', 'IBM Plex', 'IBM Plex', 'IBM Plex', 'IBM Plex'], ['almarai', 'Almarai', 'المراعي (Almarai)', 'Almarai', 'Almarai', 'Almarai', 'Almarai'], ['amiri', 'Amiri', 'الأميري (Amiri)', 'Amiri', 'Amiri', 'Amiri', 'Amiri']];
  const SIZES = { s: [.9, 'صغير', 'Small', 'Petite', 'Pequeña', 'Pequeno'], m: [1, 'متوسط', 'Medium', 'Moyenne', 'Mediana', 'Médio'], l: [1.12, 'كبير', 'Large', 'Grande', 'Grande', 'Grande'], xl: [1.25, 'كبير جدًا', 'Extra large', 'Très grande', 'Muy grande', 'Muito grande'] };
  const S = { theme: 'emerald', sound: true, voice: true, big: false };
  Object.assign(S, store.get('settings', {}));
  const saveS = () => store.set('settings', S);
  if (!S.size) S.size = S.big ? 'l' : 'm'; if (!S.font) S.font = 'sys';
  const applyTheme = () => { document.body.dataset.theme = S.theme; document.body.dataset.font = S.font || 'sys'; document.body.classList.remove('big-text'); document.body.style.zoom = String((SIZES[S.size] || SIZES.m)[0]); const m = document.querySelector('meta[name=theme-color]'); if (m) m.content = THEMES[S.theme][2]; };
  applyTheme();
  // sound switches
  ['digit', 'count', 'op', 'clear', 'pick', 'thud', 'success', 'soft'].forEach(k => { const f = window.Sound && Sound[k]; if (f) Sound[k] = function (...a) { if (S.sound) return f.apply(this, a); }; });
  if (window.Voice) { const sp = Voice.speak; Voice.speak = function (...a) { if (S.voice) return sp.apply(this, a); }; }

  // thin line icons (no emoji): drawn in the accent colour
  const IC = {
    home: '<path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"/>', user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>', exam: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 8h6M9 12h6M9 16h3"/>', board: '<rect x="3" y="4" width="18" height="13" rx="1.5"/><path d="M8 21l4-4 4 4M7 13l3-4 3 3 4-5"/>',
    steps: '<path d="M4 20h4l10-10-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>',
    camera: '<path d="M4 8h3l1.6-2.4h6.8L17 8h3v11H4z"/><circle cx="12" cy="13.2" r="3.4"/>',
    check: '<rect x="4" y="3.5" width="16" height="17" rx="2.5"/><path d="M8 12.5l2.6 2.6L16.4 9"/>',
    history: '<path d="M4.5 12a7.5 7.5 0 1 0 2.2-5.3"/><path d="M4 4.5v3.6h3.6"/><path d="M12 8v4.4l3 1.8"/>',
    fx: '<path d="M10.5 4.5c-2 0-2.6 1.4-2.9 3.2L6 19.5"/><path d="M5 10h5.5"/><path d="M13 10l6 8M19 10l-6 8"/>',
    book: '<path d="M12 6.5C10 5 7 4.6 4 5v13.5c3-.4 6 0 8 1.5 2-1.5 5-1.9 8-1.5V5c-3-.4-6 0-8 1.5z"/><path d="M12 6.5V20"/>',
    target: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4.4"/><circle cx="12" cy="12" r="1"/>',
    timer: '<circle cx="12" cy="13" r="7.5"/><path d="M12 9v4l2.6 1.6M9.5 3h5"/>',
    pi: '<path d="M5 7.5h14M9 7.5V19M15 7.5v8.5c0 1.8.8 3 2.6 3"/>',
    cube: '<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z"/><path d="M4 7.5L12 12l8-4.5M12 12v9"/>',
    focus: '<path d="M6 3.5h12M6 20.5h12M7.5 3.5c0 4.5 9 4.5 9 8.5s-9 4-9 8.5M16.5 3.5c0 4.5-9 4.5-9 8.5s9 4 9 8.5"/>',
    chart: '<path d="M4 20h16"/><path d="M7 16.5V11M12 16.5V6.5M17 16.5v-3.5"/>',
    game: '<path d="M7 8h10a4 4 0 0 1 4 4l.6 4.2a2.2 2.2 0 0 1-3.9 1.6L15.6 15H8.4l-2.1 2.8a2.2 2.2 0 0 1-3.9-1.6L3 12a4 4 0 0 1 4-4z"/><path d="M7.5 10.5v3M6 12h3M15.5 11.5h.01M17.5 13h.01"/>',
    calc: '<rect x="5" y="3" width="14" height="18" rx="2.5"/><path d="M8 7h8M8.5 11.5h.01M12 11.5h.01M15.5 11.5h.01M8.5 15h.01M12 15h.01M15.5 15v2.5"/>',
    story: '<path d="M12 21V11"/><path d="M12 11c0-4 3-6.5 7-6.5 0 4-3 6.5-7 6.5zM12 13c0-3-2.4-5-5.5-5 0 3 2.4 5 5.5 5z"/><path d="M8 21h8"/>',
    apple: '<path d="M12 7.5c-1.5-1.2-5.5-1.6-6.5 2.4-.9 3.6 1.4 9.6 4.2 9.6 1 0 1.4-.6 2.3-.6s1.3.6 2.3.6c2.8 0 5.1-6 4.2-9.6-1-4-5-3.6-6.5-2.4z"/><path d="M12 7.5c0-2 1-3.5 3-4"/>',
    pizza: '<circle cx="12" cy="12" r="8"/><path d="M12 4v8l5.7 5.7M12 12l-6.9 4"/>',
    fire: '<path d="M12 21c-3.6 0-6-2.4-6-5.6 0-3.4 3-5 3.4-8.4 2.2 1.4 3 3.2 3 4.6 1.2-.6 1.8-1.8 1.8-3.2 2 1.6 3.8 4 3.8 7 0 3.2-2.4 5.6-6 5.6z"/>',
    swap: '<path d="M7 4L4 7l3 3M4 7h12M17 14l3 3-3 3M20 17H8"/>',
    gear: '<path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/>',
    pen: '<path d="M4 20h4l10-10-4-4L4 16z"/>',
    globe: '<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.6 2.6 2.6 14.4 0 17M12 3.5c-2.6 2.6-2.6 14.4 0 17"/>',
    lock: '<rect x="5" y="10.5" width="14" height="10" rx="2"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    arrow: '<path d="M14.5 6l-6 6 6 6"/>'
  };
  const icon = (k, cls) => { const sp = el('span', 'mw-svg' + (cls ? ' ' + cls : '')); sp.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[k] || ''}</svg>`; return sp; };
  App.mwIcon = icon;

  const isStudent = p => p.age >= 12;
  // 3D / camera views: never fail silently (no WebGL, blocked camera…): say so
  const openAR = sc => { const fail = () => App.toast(T('تعذّر فتح العرض ثلاثي الأبعاد على هذا الجهاز.', 'The 3D view could not open on this device.', "La vue 3D n'a pas pu s'ouvrir sur cet appareil.", 'No se pudo abrir la vista 3D en este dispositivo.', 'Não foi possível abrir a vista 3D neste dispositivo.')); try { if (!window.MWKAR) return fail(); Promise.resolve(MWKAR.open(sc)).then(() => { if (!window.AndroidAR && !document.querySelector('.ar-view')) fail(); }, () => { try { MWKAR.close(); } catch (e) {} fail(); }); } catch (e) { fail(); } };
  // the role shown under a name follows age and gender: under 12 a child (طفل/طفلة), 12+ a student (طالب/طالبة)
  const roleLabel = p => { const r = p.role || 'student', f = p.gender === 'girl'; if (r === 'student') return isStudent(p) ? T(f ? 'طالبة' : 'طالب', 'Student', f ? 'Élève' : 'Élève', f ? 'Estudiante' : 'Estudiante', f ? 'Estudante' : 'Estudante') : T(f ? 'طفلة' : 'طفل', 'Child', 'Enfant', f ? 'Niña' : 'Niño', f ? 'Criança' : 'Criança'); if (r === 'relative') return T(f ? 'قريبة' : 'قريب', 'Relative', 'Proche', f ? 'Familiar' : 'Familiar', 'Familiar'); return (ROLES[r] || ROLES.student)[LI()]; };
  const stats = p => { try { return Object.assign({ solved: 0, correct: 0, wrong: 0, xp: 0, days: {} }, JSON.parse(localStorage.getItem('mwk.stats.' + p.id)) || {}); } catch (e) { return { solved: 0, correct: 0, wrong: 0, xp: 0, days: {} }; } };
  const level = xp => Math.floor(Math.sqrt(xp / 40)) + 1;
  const streak = s => { const d = s.daily || {}; let n = 0; const x = new Date(); const k = y => y.toISOString().slice(0, 10); if (!(d[k(x)] || {}).done) x.setDate(x.getDate() - 1); for (;;) { if ((d[k(x)] || {}).done) { n++; x.setDate(x.getDate() - 1); } else break; } return n; };
  // every day with a solved problem or an answered question counts (s.days), not only the days whose daily challenge was finished; the run in a row stays alive until today ends
  const dayRun = s => { const d = s.days || {}, x = new Date(), k = () => x.toISOString().slice(0, 10), back = () => x.setDate(x.getDate() - 1); let n = 0; if (!d[k()]) back(); while (d[k()]) { n++; back(); } return n; };
  const nameOf = (p, i) => p.name || App.L[(isStudent(p) ? 'student' : 'child') + 'N' + (p.gender === 'girl' ? 'f' : '')].replace('{n}', (i == null ? App.profiles.indexOf(p) : i) + 1);
  const avatar = (p, size) => {
    const i = Math.max(0, App.profiles.indexOf(p)), c = COLORS[(p.color != null ? p.color : i) % COLORS.length];
    const a = el('span', 'mw-av' + (size ? ' ' + size : '')); a.style.setProperty('--av', c[0]); a.style.setProperty('--av2', c[1]);
    const ph = photoOf(p); if (ph) { a.classList.add('photo'); const im = el('img'); im.src = ph; im.alt = ''; a.appendChild(im); return a; }
    if (p.avatar && /^c:[a-z-]+$/.test(p.avatar)) { a.classList.add('photo', 'cast'); const im = el('img'); im.src = 'avatars/' + p.avatar.slice(2) + '.svg'; im.alt = ''; a.appendChild(im); return a; }
    const emoji = p.avatar && /\p{Extended_Pictographic}/u.test(p.avatar);
    a.classList.toggle('emoji', !!emoji); a.appendChild(el('i', '', emoji ? p.avatar : nameOf(p, i).charAt(0))); return a;
  };
  const saveProfiles = () => store.set('profiles', App.profiles);
  // real photo avatar: centre-cropped square, 256px JPEG, kept on this device only (mwk.photo.<pid>)
  const photoOf = p => { try { return p && p.id && localStorage.getItem('mwk.photo.' + p.id) || ''; } catch (e) { return ''; } };
  const pickPhoto = (p, cam, done) => {
    const inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'image/*'; if (cam && window.MWCam !== false) inp.setAttribute('capture', 'user');
    inp.onchange = () => { const f = inp.files && inp.files[0]; if (!f) return; const url = URL.createObjectURL(f), im = new Image();
      im.onload = () => { const w = im.naturalWidth, h = im.naturalHeight, s = Math.min(w, h), c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); g.imageSmoothingQuality = 'high';
        g.drawImage(im, (w - s) / 2, (h - s) * 0.3, s, s, 0, 0, 256, 256); URL.revokeObjectURL(url);
        let ok = true; try { localStorage.setItem('mwk.photo.' + p.id, c.toDataURL('image/jpeg', 0.85)); } catch (e) { ok = false; } done(ok); };
      im.onerror = () => URL.revokeObjectURL(url); im.src = url; };
    inp.click(); };
  // correct Arabic counting of years: سنة واحدة، سنتان، 3-10 سنوات، 11+ سنة
  const yrs = n => App.lang === 'ar' ? (n === 1 ? 'سنة واحدة' : n === 2 ? 'سنتان' : n + (n >= 3 && n <= 10 ? ' سنوات' : ' سنة')) : n + T('', ' yrs', ' ans', ' años', ' anos');
  const ageSelect = (cur, on) => { const sel = el('select', 'mw-select'); const o0 = new Option(T('اختر العمر', 'Choose the age', "Choisis l'âge", 'Elige la edad', 'Escolhe a idade'), ''); o0.disabled = true; sel.appendChild(o0);
    for (let a = 1; a <= 99; a++) sel.appendChild(new Option(yrs(a), String(a))); sel.value = cur != null ? String(cur) : ''; sel.onchange = () => { if (sel.value) on(+sel.value); }; return sel; };

  // ---------- country, year and school (v1.8)
  // curricula still being written show "قيد التنفيذ", finished ones a green "متاح" light; add a sys to the list below when its country is complete
  // curricula switched off for the time being: hidden everywhere, their files and the users' data stay (Walid 2026-12-27: IB until the IB
  // gives its written permission). To switch IB back on, empty this list and publish; holdPaused below then gives its users their year back.
  window.MWK_PAUSED = window.MWK_PAUSED || ['ib'];
  window.MWK_CUR_DONE = (window.MWK_CUR_DONE || ['gov', 'ib', 'sa', 'kw', 'ae', 'qa']).filter(s => !window.MWK_PAUSED.includes(s));
  // release build: curricula still being written are hidden (mwk.dev = true in localStorage shows them for testing)
  window.MWK_SHOWN = sys => !window.MWK_PAUSED.includes(sys) && ((window.MWK_CUR_DONE || ['gov']).includes(sys) || (() => { try { return localStorage.getItem('mwk.dev') === 'true'; } catch (e) { return false; } })());
  window.MWDevTag = l => ({ ar: 'قيد التطوير', en: 'Coming soon', fr: 'Bientôt', es: 'Próximamente', pt: 'Em breve' })[l] || 'In progress';
  window.MWLiveTag = l => ({ ar: 'متاح', en: 'Available', fr: 'Disponible', es: 'Disponible', pt: 'Disponível' })[l] || 'Available';
  // finished curricula: green blinking light + "Available"; others: "In progress"
  window.MWCurTag = (sys, l) => { const e = document.createElement('em'); if ((window.MWK_CUR_DONE || ['gov']).includes(sys)) { e.className = 'cur-live'; const d = document.createElement('i'); d.className = 'cur-dot'; e.append(d, document.createTextNode(window.MWLiveTag(l))); } else { e.className = 'cur-dev'; e.textContent = window.MWDevTag(l); } return e; };
  const devEl = (sys, l) => window.MWCurTag(sys, l);
  const COUNTRIES = [['eg', 'gov', '🇪🇬', 'مصر', 'Egypt', 'Égypte', 'Egipto'], ['sa', 'sa', '🇸🇦', 'السعودية', 'Saudi Arabia', 'Arabie saoudite', 'Arabia Saudí', 'Arábia Saudita'], ['kw', 'kw', '🇰🇼', 'الكويت', 'Kuwait', 'Koweït', 'Kuwait', 'Kuwait'], ['ae', 'ae', '🇦🇪', 'الإمارات', 'United Arab Emirates', 'Émirats arabes unis', 'Emiratos Árabes Unidos', 'Emirados Árabes Unidos'], ['qa', 'qa', '🇶🇦', 'قطر', 'Qatar', 'Qatar', 'Catar', 'Catar'], ['gb', 'igcse', '🇬🇧', 'بريطانيا', 'United Kingdom', 'Royaume-Uni', 'Reino Unido'], ['us', 'us', '🇺🇸', 'الولايات المتحدة', 'United States', 'États-Unis', 'Estados Unidos'], ['fr', 'fr', '🇫🇷', 'فرنسا', 'France', 'France', 'Francia'], ['es', 'es', '🇪🇸', 'إسبانيا', 'Spain', 'Espagne', 'España', 'Espanha'], ['pt', 'pt', '🇵🇹', 'البرتغال', 'Portugal', 'Portugal', 'Portugal', 'Portugal'], ['intl', 'ib', '🌐', 'دولي (IB)', 'International (IB)', 'International (IB)', 'Internacional (IB)', 'Internacional (IB)']].filter(c => !window.MWK_PAUSED.includes(c[1]));
  // each country offers Arabic and its own school language, both written the way that country writes them
  // English comes as two choices, British and American; the country's own variant is listed first
  const CLANG = { qa: [['ar', 'العربية'], ['en', 'English (UK)'], ['en-us', 'English (US)']], sa: [['ar', 'العربية'], ['en', 'English (UK)'], ['en-us', 'English (US)']], kw: [['ar', 'العربية'], ['en', 'English (UK)'], ['en-us', 'English (US)']], ae: [['ar', 'العربية'], ['en', 'English (UK)'], ['en-us', 'English (US)']], eg: [['ar', 'العربية'], ['en', 'English (UK)'], ['en-us', 'English (US)']], gb: [['ar', 'Arabic'], ['en', 'English (UK)'], ['en-us', 'English (US)']], us: [['ar', 'Arabic'], ['en-us', 'English (US)'], ['en', 'English (UK)']], intl: [['ar', 'Arabic'], ['en', 'English (UK)'], ['en-us', 'English (US)']], fr: [['ar', 'Arabe'], ['fr', 'Français']], es: [['ar', 'Árabe'], ['es', 'Español']], pt: [['ar', 'Árabe'], ['pt', 'Português']] };
  // Walid 2026-12-14: every country offers ALL app languages, each written in its own language
  const ALL_LANGS = [['ar', 'العربية'], ['en', 'English (UK)'], ['en-us', 'English (US)'], ['fr', 'Français'], ['es', 'Español'], ['pt', 'Português']];
  const langsFor = p => LANGS;
  // v is a language code, or 'en-us' for American English (stored as lang 'en' + enVar 'us')
  const setLang = (v, p) => { const ev = v === 'en-us' ? 'us' : v === 'en' ? 'gb' : null; if (ev) v = 'en'; if (p) { p.lang = v; if (ev) p.enVar = ev; saveProfiles(); } if (ev) EnVar.set(ev); App.lang = v; store.set('lang', v); App.applyLang(); };
  App.setLang = setLang;
  const langCode = () => App.lang === 'en' && EnVar.us ? 'en-us' : App.lang;
  // ---------- school years: every year of the country, from KG to the last secondary year (Walid 2026-12-24).
  // The advanced mode knows the upper years by number (grade 0..n); a KG/primary year is kept by its lesson-file key:
  // ck (+ ckn = its name) for sa/kw/ae/qa/ib, eg for Egypt. yset = the year was chosen by hand (kids otherwise follow their age).
  const C_OF = { sa: 'sa', kw: 'kw', ae: 'ae', qa: 'qa', ib: 'ib' };
  const isEgSys = s => ['gov', 'exp', 'azhar'].includes(s);
  // 'xe' = international education inside Egypt: adv.xs is the system (British, American...), ck the year and track, «gb.y10.cie-0580» (solver source: learn/intl-register.js)
  const hasYears = s => !!C_OF[s] || isEgSys(s) || s === 'xe';
  // a year stands once in the list: with the pupil's own track, or its first one
  const intlYears = a => { const L = []; MWIntl.all().filter(x => x.system.id === a.xs).forEach(x => {
    const ages = String(x.year.age || '').match(/\d+/g) || [0, 0], y = { key: x.id, year: x.year, name: x.year.name, stage: x.stage.name, lo: +ages[0], hi: +(ages[1] || ages[0]) }, i = L.findIndex(z => z.year === x.year);
    if (i < 0) L.push(y); else if (x.id === a.ck) L[i] = y; }); return L; };
  const EG_LOW = [['kg1', 'رياض الأطفال: المستوى الأول', 'KG 1', 4], ['kg2', 'رياض الأطفال: المستوى الثاني', 'KG 2', 5], ['p1', 'الصف الأول الابتدائي', 'Primary 1', 6], ['p2', 'الصف الثاني الابتدائي', 'Primary 2', 7], ['p3', 'الصف الثالث الابتدائي', 'Primary 3', 8], ['p4', 'الصف الرابع الابتدائي', 'Primary 4', 9], ['p5', 'الصف الخامس الابتدائي', 'Primary 5', 10], ['p6', 'الصف السادس الابتدائي', 'Primary 6', 11]];
  /* third secondary, literary section: the Statistics book is a year of its own (lessons and exams key sec3-stat) */
  const EG_STAT = ["sec3-stat", "الصف الثالث الثانوي (الإحصاء: القسم الأدبي)", "Sec 3 (Statistics, literary section)"];
  const EG_ST = { kg: { ar: 'رياض الأطفال', en: 'Kindergarten' }, p: { ar: 'المرحلة الابتدائية', en: 'Primary stage' }, prep: { ar: 'المرحلة الإعدادية', en: 'Preparatory stage' }, sec: { ar: 'المرحلة الثانوية', en: 'Secondary stage' } };
  // null while the country's year index is still loading
  const yearList = (sys, p) => {
    if (sys === 'xe') return intlYears(advOf(p));
    const G = Adv.CURR.gradesOf(sys);
    if (isEgSys(sys)) return EG_LOW.map(([k, ar, en, age]) => ({ key: k, name: { ar, en }, stage: EG_ST[k[0] === 'k' ? 'kg' : 'p'], lo: age, hi: age + 1 })).concat(G.map((g, i) => ({ grade: i, name: g, stage: EG_ST[i < 3 ? 'prep' : 'sec'], lo: 12 + i, hi: 13 + i })), [{ key: EG_STAT[0], g: 5, name: { ar: EG_STAT[1], en: EG_STAT[2] }, stage: EG_ST.sec, lo: 17, hi: 17 }]);
    const cc = C_OF[sys], I = cc && (window.MWK_LESSONS_C_INDEX || {})[cc];
    if (cc && !I) return null;
    if (!I) return G.map((g, i) => ({ grade: i, name: g, lo: 12 + i, hi: 13 + i }));
    const S = I.slice().sort((x, y) => (x.order || 0) - (y.order || 0)), f0 = S.find(e => Adv.cAY(e).length), fo = f0 ? f0.order || 0 : Infinity;
    const ages = e => { const m = /(\d+)\D+(\d+)/.exec((e && e.age) || ''); return m ? [+m[1], +m[2]] : [0, 0]; };
    return S.filter(e => !Adv.cAY(e).length && (e.order || 0) < fo).map(e => ({ key: e.key, name: e.name, stage: e.stage, lo: ages(e)[0], hi: ages(e)[1] }))
      .concat(G.map((g, i) => { const e = S.find(x => Adv.cAY(x).includes(i)); return { grade: i, name: g, stage: e && e.stage, lo: ages(e)[0], hi: ages(e)[1] }; }));
  };
  const yearOf = (p, sys, L) => {
    const a = advOf(p), low = (a.sys || sys) === sys || (isEgSys(sys) && isEgSys(a.sys)) ? (isEgSys(sys) ? a.eg : a.ck) : null;
    const k = low && L.find(y => y.key === low); if (k) return k;
    const byG = g => L.find(y => y.grade === g) || L[L.length - 1];
    if (isStudent(p) && sys !== 'xe') return byG(a.grade != null ? a.grade : Adv.CURR.ageToGrade(p.age));
    if (a.yset && a.grade != null) return byG(a.grade);
    const age = p.age || 8; return L.find(y => age >= y.lo && age < y.hi) || (!L.length ? null : age < L[0].lo ? L[0] : L[L.length - 1]);
  };
  // the profile's school year and stage as Arabic group names, for the statistics without names (usage.js)
  App.yearInfo = async p => {
    const a = advOf(p), c = COUNTRIES.find(x => x[0] === ccOf(p)) || COUNTRIES[0], sys = a.sys || c[1], cc = C_OF[sys];
    if (cc && !(window.MWK_LESSONS_C_INDEX || {})[cc]) await Adv.loadCIdx(cc);
    const L = yearList(sys, p), y = L && L.length && yearOf(p, sys, L); if (!y || !y.name) return null;
    const land = sys === 'xe' ? 'مصر (دولي)' : (COUNTRIES.find(x => x[1] === sys) || (isEgSys(sys) ? COUNTRIES[0] : c))[3];
    return { year: land + ' · ' + (y.name.ar || y.name.en), stage: (y.stage && (y.stage.ar || y.stage.en)) || '' };
  };
  const isLowYear = a => !!(a && (isEgSys(a.sys) ? a.eg === EG_STAT[0] || EG_LOW.some(e => e[0] === a.eg) : a.ck));
  // a KG/primary year: the tools whose questions are generated from upper-year topics are not offered (the year's lessons carry their own practice)
  const hideLow = on => { const p = App.profile, a = p && advOf(p); return !!(on && on.tab && a && isLowYear(a) && (['practice', 'cards', 'duel', 'daily', 'exam'].includes(on.tab) || (on.tab === 'plan' && !isEgSys(a.sys)))); };
  const yName = y => { const n = y.name || {}; return T(n.ar, n.en, n.fr || n.en, n.es || n.en, n.pt || n.en); };
  const pickYear = (p, sys, y, auto) => {
    const a = advOf(p), g0 = a.grade != null ? a.grade : 0, nm = { ar: y.name.ar, en: y.name.en };
    if (sys === 'xe') { const x = MWIntl.find(y.key); setAdv(p, { sys, xs: x.system.id, grade: g0, ck: y.key, ckn: MWIntl.label(x), eg: null, yset: 1 }); if (p === App.profile) spelling(p); }
    else if (y.key) setAdv(p, isEgSys(sys) ? { sys, grade: y.g != null ? y.g : g0, eg: y.key, ck: null, ckn: nm } : { sys, grade: g0, ck: y.key, ckn: nm, eg: null });
    else setAdv(p, Object.assign({ sys, grade: y.grade, ck: null, ckn: null }, auto ? {} : { yset: 1 }, a.eg === EG_STAT[0] || EG_LOW.some(e => e[0] === a.eg) ? { eg: null } : {}));
  };
  // the name of the profile's own year, for the home cards
  const yearLabel = a => { try {
    if (!a.sys || !window.Adv || !Adv.CURR) return '';
    const eg = isEgSys(a.sys) && EG_LOW.concat([EG_STAT]).find(e => e[0] === a.eg); if (eg) return T(eg[1], eg[2], eg[2], eg[2], eg[2]);
    if (a.ck && a.ckn && !isEgSys(a.sys)) return T(a.ckn.ar, a.ckn.en, a.ckn.en, a.ckn.en, a.ckn.en);
    const g = Adv.CURR.gradesOf(a.sys)[a.grade]; return g ? T(g.ar, g.en, g.fr, g.es, g.pt) : '';
  } catch (e) { return ''; } };
  // the year chooser (profile, new-profile form and first-run setup): the stages are raised blocks, two by two; tapping one shows its years as blocks in their place (Walid 2026-12-31: no drop-down rows)
  const STAGES = { 'رياض الأطفال': ['رياض الأطفال', 'Kindergarten', 'Maternelle', 'Infantil', 'Pré-escolar'], 'المرحلة الابتدائية': ['ابتدائي', 'Primary', 'Primaire', 'Primaria', 'Primário'], 'المرحلة الإعدادية': ['إعدادي', 'Preparatory', 'Préparatoire', 'Preparatoria', 'Preparatório'], 'المرحلة المتوسطة': ['متوسط', 'Intermediate', 'Intermédiaire', 'Intermedia', 'Intermédio'], 'المرحلة الثانوية': ['ثانوي', 'Secondary', 'Secondaire', 'Secundaria', 'Secundário'] };
  const stageName = g => { if (STAGES[g.k]) return T(...STAGES[g.k]); const c = v => String(v || g.k).split(/[:：]/)[0].trim(); return T(g.k, c(g.stage.en), c(g.stage.en), c(g.stage.en), c(g.stage.en)); };
  // inside its stage a year does not repeat the stage's name: «الصف الأول», not «الصف الأول الابتدائي»
  const shortYear = (y, g) => { if (!g.k) return yName(y); const n = yName(y).replace(/^(رياض الأطفال|Kindergarten)\s*[:：]\s*/, ''); return n.replace(/ (الابتدائي|الإعدادي|المتوسط|الثانوي)(?= |$)/, ''); };
  let yrsOpen = null, yrsBack = () => false, yrsPlay = () => {}; // the stage that is open now; a choice closes it and its block carries the year's name
  // the move between the stages and the years (Walid 2026-12-31: beautiful, not a sudden switch): the tapped block grows out of its place into the heading and the years follow one after another; the same backwards.
  // About a third of a second, once per tap; only transform and opacity move, and the height of the box so that the page below slides instead of jumping. old = { h, lay }: the height and the blocks that were there before.
  const yearsMove = (wrap, old, k, open) => {
    if (!old || !wrap.isConnected || !wrap.animate || document.hidden || matchMedia('(prefers-reduced-motion:reduce)').matches) return;
    const lay = old.lay, D = 340, ease = 'cubic-bezier(.25,.8,.3,1)', h1 = wrap.offsetHeight, R = e => e.getBoundingClientRect();
    const news = [...wrap.querySelectorAll('.mw-yrs-g>.mw-yb')]; wrap.appendChild(lay); wrap.style.overflow = 'hidden';
    const olds = [...lay.querySelectorAll('.mw-yrs-g>.mw-yb')], head = (open ? wrap : lay).querySelector('.mw-yrs-top'), block = (open ? olds : news).find(b => b.dataset.k === k);
    const done = () => { lay.remove(); wrap.style.overflow = ''; };
    if (!head || !block) return done();
    const bg = head.querySelector('i'), name = head.querySelector('b'), a = R(bg), b = R(block), n = R(name), m = R(block.querySelector('b'));
    const there = `translate(${b.left - a.left}px,${b.top - a.top}px) scale(${b.width / a.width},${b.height / a.height})`, nameThere = `translate(${(m.left + m.right - n.left - n.right) / 2}px,${(m.top + m.bottom - n.top - n.bottom) / 2}px)`;
    const go = (e, f, o) => e.animate(f, Object.assign({ duration: D, easing: ease, fill: 'both' }, o));
    const path = t => open ? [{ transform: t }, { transform: 'none' }] : [{ transform: 'none' }, { transform: t }], fade = (e, f) => go(e, f, { easing: 'linear' });
    go(bg, path(there)); go(name, path(nameThere));
    go(head.querySelector('button'), open ? [{ opacity: 0 }, { opacity: 1 }] : [{ opacity: 1 }, { opacity: 0 }], open ? { delay: 160, duration: 180 } : { duration: 100 });
    if (open) block.style.visibility = 'hidden'; else { fade(block, [{ opacity: 0 }, { opacity: 0, offset: .7 }, { opacity: 1 }]); [bg, name].forEach(e => fade(e, [{ opacity: 1 }, { opacity: 1, offset: .7 }, { opacity: 0 }])); }
    olds.forEach(e => { if (e !== block) go(e, [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'scale(.92)' }], { duration: 140 }); });
    const step = Math.min(30, 150 / news.length);
    news.forEach((e, i) => { if (e !== block) go(e, open ? [{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }] : [{ opacity: 0, transform: 'scale(.92)' }, { opacity: 1, transform: 'none' }], { delay: open ? 90 + i * step : 100, duration: 210, fill: 'backwards' }); });
    const w = wrap.animate([{ height: old.h + 'px' }, { height: h1 + 'px' }], { duration: D, easing: ease }); w.onfinish = w.oncancel = done;
  };
  const yearField = (p, sys, repaint) => {
    const yf = el('div', 'mw-field'); { const h = el('span', '', T('السنة الدراسية', 'School year', 'Classe', 'Curso', 'Ano')); if (window.MWNew) h.append(' ', MWNew.badge('yearstages')); yf.appendChild(h); }
    const L = yearList(sys, p);
    if (!L) { yf.appendChild(el('small', 'mw-hint', T('جارٍ التحميل…', 'Loading…', 'Chargement…', 'Cargando…', 'A carregar…'))); Adv.loadCIdx(C_OF[sys]).then(I => { if (I && yf.isConnected) repaint(); }); return yf; }
    if (!L.length) { yf.appendChild(el('small', 'mw-hint', T('هذا النظام غير متاح الآن. اختر نظامًا آخر.', 'This system is not available now. Choose another one.', "Ce système n'est pas disponible. Choisis-en un autre.", 'Este sistema no está disponible. Elige otro.', 'Este sistema não está disponível. Escolhe outro.'))); return yf; }
    const cur = yearOf(p, sys, L), wrap = el('div', 'mw-yrs'), at = p.id + '/' + sys, groups = [];
    L.forEach(y => { const k = y.stage ? String(y.stage.ar || y.stage.en).split(/[:：]/)[0].trim() : ''; let g = groups.find(x => x.k === k); if (!g) groups.push(g = { k, stage: y.stage, years: [] }); g.years.push(y); });
    const take = () => { const h = wrap.offsetHeight, top = wrap.getBoundingClientRect().top, f = wrap.querySelector('.mw-yrs-fx'); if (f) f.remove(); (wrap.getAnimations ? wrap.getAnimations() : []).forEach(x => x.cancel()); const lay = el('div', 'mw-yrs mw-yrs-fx'); lay.setAttribute('aria-hidden', 'true'); lay.append(...wrap.childNodes); return { h, lay, top }; };
    const yearBtn = (y, g) => {
      const b = btn('mw-yb' + (y === cur ? ' on' : ''), '', () => { window.MWNew && MWNew.seen('yearstages'); const old = take(); yrsOpen = null; pickYear(p, sys, y); repaint(); yrsPlay(old, g.k, false); });
      const t = el('b', '', shortYear(y, g)); t.dir = 'auto'; b.appendChild(t); b.setAttribute('aria-label', yName(y)); b.setAttribute('aria-pressed', String(y === cur)); if (y === cur) b.appendChild(el('i', 'mw-yb-ok', '✓'));
      return b;
    };
    if (groups.length < 2) { const grid = el('div', 'mw-yrs-g'); L.forEach(y => grid.appendChild(yearBtn(y, groups[0]))); wrap.appendChild(grid); yf.appendChild(wrap); return yf; }
    const draw = () => {
      wrap.textContent = ''; const g = yrsOpen && yrsOpen.at === at && groups.find(x => x.k === yrsOpen.k), grid = el('div', 'mw-yrs-g' + (g ? '' : ' st'));
      if (g) {
        const top = el('div', 'mw-yrs-top'); top.append(el('i'), el('b', '', stageName(g)));
        top.appendChild(btn('mw-yrs-back', T('كل المراحل', 'All stages', 'Tous les cycles', 'Todas las etapas', 'Todas as etapas'), () => yrsBack())); wrap.appendChild(top);
        g.years.forEach(y => grid.appendChild(yearBtn(y, g)));
      } else groups.forEach(x => {
        const mine = x.years.includes(cur), b = btn('mw-yb' + (mine ? ' on' : ''), '', () => { window.MWNew && MWNew.seen('yearstages'); const old = take(); yrsOpen = { at, k: x.k }; draw(); yearsMove(wrap, old, x.k, true); }); b.dataset.k = x.k;
        b.appendChild(el('b', '', stageName(x))); if (mine) { const c = el('small', '', shortYear(cur, x)); c.dir = 'auto'; b.append(c, el('i', 'mw-yb-ok', '✓')); }
        grid.appendChild(b);
      });
      wrap.appendChild(grid);
    };
    // the phone's Back button leaves the open stage first (App.navBack)
    yrsBack = () => { if (!wrap.isConnected || !wrap.offsetParent || !yrsOpen || yrsOpen.at !== at) return false; const old = take(), k = yrsOpen.k; yrsOpen = null; draw(); yearsMove(wrap, old, k, false); return true; };
    yrsPlay = (old, k, open) => { // the page was drawn again: the box stays where the finger left it, also when something above it changed its height
      if (!wrap.isConnected) return; const d = wrap.getBoundingClientRect().top - old.top; let sc = wrap.parentNode; while (sc && sc.nodeType === 1 && !(sc.scrollHeight > sc.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(sc).overflowY))) sc = sc.parentNode; if (sc && sc.nodeType === 1 && Math.abs(d) > 1) { sc.scrollTop += d; sc._y = sc.scrollTop; }
      yearsMove(wrap, old, k, open);
    };
    draw();
    yf.appendChild(wrap); return yf;
  };
  const advOf = p => { try { return JSON.parse(localStorage.getItem('mwk.adv.' + p.id)) || {}; } catch (e) { return {}; } };
  // country and school year of the open profile for the photo solver, as the lesson-file key: { c: 'sa', y: 'sec3' }. Nothing about the person.
  window.MWCur = () => { try {
    const p = App.profile, a = p && advOf(p); if (!a || !a.sys) return null;
    if (a.sys === 'xe') { const x = MWIntl.find(a.ck); return x ? { c: x.track.cur.c, y: x.track.cur.k, x: x.id } : null; }
    if (isEgSys(a.sys) || a.sys === 'lang') { const e = a.eg === EG_STAT[0] ? 'sec3-stat' : EG_LOW.some(x => x[0] === a.eg) ? a.eg : ['prep1', 'prep2', 'prep3', 'sec1', 'sec2', 'sec3'][a.grade]; return { c: 'eg', y: e || '' }; }
    const Y = { sa: 'm1 m2 m3 sec1 sec2 sec3', kw: 'g6 g7 g8 g9 g10 g11s g11a g12s g12a', ae: 'g6 g7 g8 g9g g9a g10g g10a g11g g11a g12g g12a', qa: 'g7 g8 g9 g10 g11s g11a g12s g12a' }[a.sys]; // the same order as Adv.CURR.gradesOf
    return Y ? { c: a.sys, y: a.ck || Y.split(' ')[a.grade] || '' } : null;
  } catch (e) { return null; } };
  const acYear = () => { const d = new Date(), y = d.getFullYear() - (d.getMonth() < 8 ? 1 : 0); return y + '/' + (y + 1); };
  // country/year chosen here also counts as the advanced mode's school info, so it is not asked again
  let advKept = true; // false when the phone refused to store the year or the school
  const setAdv = (p, o) => { const a0 = advOf(p), a = Object.assign({}, a0, o); const ch = k => k in o && (o[k] == null ? null : o[k]) !== (a0[k] == null ? null : a0[k]); const fam = ch('sys') && isEgSys(o.sys) && isEgSys(a0.sys);
    if (ch('grade') || (ch('sys') && !fam) || ch('ck') || ch('eg')) { if (!('eg' in o)) delete a.eg; if (!('ck' in o)) delete a.ck; if (!('ckn' in o)) delete a.ckn; if (!('xs' in o)) delete a.xs; delete a.egp; if (typeof advStash === 'object') Object.keys(advStash).forEach(k => delete advStash[k]); if (window.Adv) { Adv.cKey = null; Adv.cOpen = null; Adv.egKey = null; Adv.cExamSel = null; Adv.egExamSel = null; Adv.egTrack = null; Adv._xPlace = null; } }
    Object.keys(a).forEach(k => { if (a[k] === null) delete a[k]; }); /* a new year: the curriculum and exams follow it at once (no old year's track or page kept) */ if (a.sys) a.school = Object.assign({ year: acYear() }, a.school || {}, { type: a.sys, name: p.schoolName || (a.school && a.school.name) || '' }); advKept = false; localStorage.setItem('mwk.adv.' + p.id, JSON.stringify(a)); advKept = true; };
  const phoneCC = () => { let l = ''; try { l = (window.AndroidApp && AndroidApp.locale && AndroidApp.locale()) || ''; } catch (e) {} l = l || (navigator.languages && navigator.languages[0]) || navigator.language || ''; const m = /[-_]([A-Za-z]{2})\b/.exec(l); const r = m ? m[1].toLowerCase() : ''; return { eg: 'eg', sa: 'sa', kw: 'kw', ae: 'ae', qa: 'qa', gb: 'gb', uk: 'gb', us: 'us', fr: 'fr', es: 'es', pt: 'pt' }[r] || ''; };
  // a profile whose curriculum is switched off keeps its year in mwk.hold.<id> and moves to its country's own curriculum (or chooses one);
  // when the curriculum is back, the year returns by itself; a user who has another curriculum by then is asked on the home screen
  const HOLD = p => 'hold.' + p.id;
  const dropHold = p => { try { localStorage.removeItem('mwk.' + HOLD(p)); } catch (e) {} };
  const unhold = (p, h) => { store.set('adv.' + p.id, h.adv); if (h.cc) { p.cc = h.cc; p.country = h.country; } dropHold(p); };
  (function holdPaused() {
    let ch = false;
    (App.profiles || []).forEach(p => {
      const a = advOf(p), off = window.MWK_PAUSED.includes(a.sys) || (!a.sys && p.cc === 'intl' && window.MWK_PAUSED.includes('ib')), h = store.get(HOLD(p), null);
      if (off) {
        const c = COUNTRIES.find(x => x[0] === p.cc), sys = c ? c[1] : null, n = Object.assign({}, a);
        store.set(HOLD(p), { adv: a, cc: p.cc || null, country: p.country || '', sys });
        ['sys', 'grade', 'ck', 'ckn', 'xs', 'eg', 'egp', 'yset'].forEach(k => delete n[k]);
        if (sys) { n.sys = sys; n.grade = window.Adv && Adv.CURR ? Adv.CURR.ageToGrade(p.age) : 0; } else if (p.cc) { delete p.cc; delete p.country; ch = true; }
        if (n.school) { n.school = Object.assign({}, n.school); if (sys) n.school.type = sys; else delete n.school.type; }
        store.set('adv.' + p.id, n);
      } else if (h && h.adv && !window.MWK_PAUSED.includes(h.adv.sys || 'ib')) {
        if ((a.sys || null) === h.sys) { unhold(p, h); ch = true; } // another curriculum chosen meanwhile: holdNote asks
      }
    });
    if (ch) saveProfiles();
  })();
  // told once on the home screen, until closed or another curriculum is opened
  const holdNote = (p, body) => {
    const h = store.get(HOLD(p), null); if (!h) return;
    if (!window.MWK_PAUSED.includes(h.adv.sys || 'ib')) {
      const n = el('div', 'mw-hold'); n.setAttribute('role', 'status');
      n.append(el('b', '', T('عاد منهج IB', 'The IB curriculum is back', 'Le programme IB est de retour', 'El programa IB ha vuelto', 'O programa IB voltou')), el('p', '', T('هل تريد العودة إلى سنتك الدراسية السابقة فيه؟', 'Would you like to go back to your IB school year?', 'Veux-tu revenir à ton année IB ?', '¿Quieres volver a tu curso del IB?', 'Queres voltar ao teu ano do IB?')));
      const r = el('div', 'mw-hold-b'); r.append(btn('mw-btn', T('العودة إلى IB', 'Go back to IB', 'Revenir à l’IB', 'Volver al IB', 'Voltar ao IB'), () => { unhold(p, h); saveProfiles(); App.showHome(); }), btn('mw-btn ghost', T('البقاء هنا', 'Stay here', 'Rester ici', 'Quedarme aquí', 'Ficar aqui'), () => { dropHold(p); n.remove(); }));
      n.appendChild(r); body.appendChild(n); return;
    }
    if (h.seen) return;
    const seen = () => { h.seen = 1; store.set(HOLD(p), h); }, n = el('div', 'mw-hold'); n.setAttribute('role', 'status');
    n.append(el('b', '', T('منهج IB متوقف مؤقتًا', 'The IB curriculum is paused', 'Le programme IB est suspendu', 'El programa IB está en pausa', 'O programa IB está em pausa')),
      el('p', '', T('سنعيده عند اكتمال الإذن اللازم. سنتك الدراسية ودروسك المحفوظة باقية على هذا الجهاز. يمكنك الآن اختيار منهج آخر.', 'It will return once the necessary permission is in place. Your school year and saved lessons are kept on this device. You can choose another curriculum for now.', 'Il reviendra dès que l’autorisation nécessaire sera obtenue. Ton année et tes leçons enregistrées restent sur cet appareil. Tu peux choisir un autre programme en attendant.', 'Volverá cuando tengamos el permiso necesario. Tu curso y tus lecciones guardadas se conservan en este dispositivo. Mientras tanto, puedes elegir otro currículo.', 'Voltará quando tivermos a autorização necessária. O teu ano e as tuas lições guardadas ficam neste dispositivo. Entretanto, podes escolher outro currículo.')));
    const r = el('div', 'mw-hold-b'); r.append(btn('mw-btn', T('اختيار منهج آخر', 'Choose another curriculum', 'Choisir un autre programme', 'Elegir otro currículo', 'Escolher outro currículo'), () => { seen(); App.showProfile(); }), btn('mw-btn ghost', T('حسنًا', 'OK', 'OK', 'De acuerdo', 'OK'), () => { seen(); n.remove(); }));
    n.appendChild(r); body.appendChild(n);
  };
  const ccOf = p => p.cc || (advOf(p).sys === 'xe' && 'eg') || (COUNTRIES.find(c => c[1] === advOf(p).sys) || [])[0] || null;
  const fold = t => String(t || '').toLowerCase().normalize('NFD').replace(/[̀-ًͯ-ْـ]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/\s+/g, ' ').trim();
  const schoolsLoading = {}, schoolIndex = {};
  const loadSchools = cc => {
    window.MWK_SCHOOLS = window.MWK_SCHOOLS || {};
    if (window.MWK_SCHOOLS[cc] || schoolsLoading[cc]) return schoolsLoading[cc] || Promise.resolve();
    return (schoolsLoading[cc] = new Promise(res => { const sc = document.createElement('script'); sc.src = 'schools/' + cc + '.js'; sc.onload = sc.onerror = () => res(); document.head.appendChild(sc); }));
  };
  // a school entry may be a plain name or {name, ar, en, fr, es, city, type}
  const schName = x => typeof x === 'string' ? x : (x[App.lang] || x.name || x.n || x.en || x.ar || '');
  const schNames = x => typeof x === 'string' ? x : [x[App.lang], x.name, x.n, x.ar, x.en, x.fr, x.es, x.pt, x.alt].flat().filter(Boolean).join(' | ');
  const schAll = x => typeof x === 'string' ? x : [x.name, x.n, x.ar, x.en, x.fr, x.es, x.pt, x.city, x.region, x.alt].filter(Boolean).join(' | ');
  const CNAME = { eg: 'Egypt', sa: 'Saudi Arabia', gb: 'United Kingdom', us: 'United States', fr: 'France', es: 'Spain', pt: 'Portugal' };
  const schoolMapUrl = p => { if (!p || !p.schoolName) return null; if (typeof p.schoolLat === 'number') { const ll = p.schoolLat + ',' + p.schoolLon; if (window.AndroidApp && AndroidApp.openUrl) return 'geo:' + ll + '?z=18&q=' + ll + '(' + encodeURIComponent(String(p.schoolName).replace(/[()]/g, ' ')) + ')'; return 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(ll); } return 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent([p.schoolName, p.schoolCity || p.city, CNAME[p.cc] || ''].filter(Boolean).join(', ')); };
  const openOut = u => { try { if (window.AndroidApp && AndroidApp.openUrl) return AndroidApp.openUrl(u); } catch (e) {} const a = document.createElement('a'); a.href = u; a.target = '_blank'; a.rel = 'noopener'; document.body.appendChild(a); a.click(); a.remove(); };
  App.schoolMapUrl = schoolMapUrl;
  // the international schools inside Egypt (intl/eg-schools.js): those that the Egyptian list does not hold join it, and the chosen one names its systems
  const intlSchools = p => ccOf(p) === 'eg' && window.MWIntl && MWIntl.shown() ? MWIntl.schools().then(L => {
    if (L && !schoolIndex.intl) schoolIndex.intl = L.filter(x => !x.app).map(x => ({ name: x.name.ar || x.name.en, ar: x.name.ar, en: x.name.en, region: x.gov && x.gov.ar, region_en: x.gov && x.gov.en, city: x.city && x.city.ar, city_en: x.city && x.city.en }));
    return L || []; }) : Promise.resolve([]);
  const schoolsOf = cc => { const own = (window.MWK_SCHOOLS && window.MWK_SCHOOLS[cc]) || []; return cc === 'eg' && schoolIndex.intl ? own.concat(schoolIndex.intl) : own; };
  const schoolSystems = (p, host, repaint) => intlSchools(p).then(L => {
    host.textContent = ''; const q = fold(p.schoolName), X = q ? L.filter(z => [...(z.app || []), z.name.ar, z.name.en].some(n => n && fold(n) === q)) : []; // two schools may share a name in the list
    X.forEach(x => {
    x.systems.forEach(z => { const S = MWIntl.system(z.s); if (!S) return; const mine = advOf(p).sys === 'xe' && advOf(p).xs === z.s, row = el('div', 'mw-sch-x-s');
      row.append(el('b', '', [S.flag + ' ' + yName(S), X.length > 1 && x.gov ? yName({ name: x.gov }) : ''].filter(Boolean).join(' · '))); if (z.diff) row.append(el('small', '', yName({ name: z.diff })));
      if (z.boards) row.append(el('small', '', T('جهات يذكرها موقع المدرسة: ', 'Boards named by the school: ', "Organismes cités par l'école : ", 'Entidades que nombra el colegio: ', 'Entidades indicadas pela escola: ') + z.boards.join(' · ')));
      if (x.national && !mine) row.append(el('small', '', T('بالمدرسة قسم مصري أيضًا، فاختر المسار الذي تدرس فيه.', 'The school also has an Egyptian section, so choose the track you study in.', "L'école a aussi une section égyptienne : choisis ton parcours.", 'El colegio también tiene una sección egipcia: elige tu itinerario.', 'A escola também tem uma secção egípcia: escolhe o teu percurso.')));
      if (!mine && repaint) row.append(btn('mw-btn ghost', T('اختر هذا النظام', 'Choose this system', 'Choisir ce système', 'Elegir este sistema', 'Escolher este sistema'), e => { e.preventDefault(); useSystem(p, z.s); repaint(); })); host.append(row); }); });
  });
  const schoolPicker = (p, onPick, repaint) => {
    const w = el('label', 'mw-field mw-sch'); w.appendChild(el('span', '', '🏫 ' + T('المدرسة', 'School', 'École', 'Colegio', 'Escola')));
    const inp = el('input'); inp.type = 'text'; inp.value = p.schoolName || ''; inp.maxLength = 80; inp.autocomplete = 'off';
    inp.placeholder = T('اكتب أول حروف اسم مدرستك…', 'Type the first letters of your school…', 'Tape les premières lettres de ton école…', 'Escribe las primeras letras de tu colegio…', 'Escreve as primeiras letras da tua escola…');
    const list = el('div', 'mw-sch-list'); list.hidden = true; w.append(inp, list); const sysBox = el('div', 'mw-sch-intl'); if (p.schoolName) schoolSystems(p, sysBox, repaint); else intlSchools(p);
    // where a school is: governorate · district (from the data, else the nearest governorate capital by its coordinates)
    const GOV = [['القاهرة', 30.044, 31.236], ['الجيزة', 30.013, 31.209], ['الإسكندرية', 31.2, 29.92], ['القليوبية', 30.46, 31.18], ['الشرقية', 30.587, 31.502], ['الدقهلية', 31.04, 31.38], ['الغربية', 30.79, 31.0], ['المنوفية', 30.56, 31.01], ['البحيرة', 31.03, 30.47], ['كفر الشيخ', 31.11, 30.94], ['دمياط', 31.42, 31.81], ['بورسعيد', 31.26, 32.3], ['الإسماعيلية', 30.6, 32.27], ['السويس', 29.97, 32.53], ['الفيوم', 29.31, 30.84], ['بني سويف', 29.07, 31.1], ['المنيا', 28.11, 30.75], ['أسيوط', 27.18, 31.18], ['سوهاج', 26.56, 31.69], ['قنا', 26.16, 32.73], ['الأقصر', 25.69, 32.64], ['أسوان', 24.09, 32.9], ['البحر الأحمر', 27.26, 33.81], ['مطروح', 31.35, 27.24], ['شمال سيناء', 31.13, 33.8], ['جنوب سيناء', 27.91, 34.33], ['الوادي الجديد', 25.44, 30.55]];
    const govOf = x => { if (typeof x.lat !== 'number' || (p.cc && p.cc !== 'eg')) return ''; let best = null, bd = 1e9; GOV.forEach(g => { const d = (g[1] - x.lat) ** 2 + ((g[2] - x.lon) * Math.cos(x.lat * Math.PI / 180)) ** 2; if (d < bd) { bd = d; best = g[0]; } }); return Math.sqrt(bd) * 111 < 90 ? best : ''; };
    const schPlace = x => { const ar = App.lang === 'ar', reg = (ar ? x.region : x.region_en) || x.region || x.region_en, city = (ar ? x.city : x.city_en) || x.city || x.city_en; const gov = x.gov || reg || govOf(x); const dist = (ar ? x.district : x.district_en || x.district) || (city && city !== gov ? city : ''); const t = x.type && x.type !== 'مدرسة' && !(gov && dist) ? x.type : ''; return [gov, dist, t].filter(Boolean).join(' · ') || x.country || ''; };
    // many schools share a name: those of the student's own town come first
    const inTown = x => !!p.city && typeof x === 'object' && (x.city === p.city || x.region === p.city);
    const pick = (name, x) => { inp.value = name; p.schoolName = name; delete p.schoolLat; delete p.schoolLon; delete p.schoolCity; delete p.schoolApx; if (x && typeof x === 'object') { if (x.ap && typeof x.lat !== 'number') p.schoolApx = x.ap; if (x.city && !p.city) p.city = x.city; if (x.city) p.schoolCity = x.city; if (x.type) p.schoolType = x.type; if (typeof x.lat === 'number' && typeof x.lon === 'number') { p.schoolLat = x.lat; p.schoolLon = x.lon; } } mapB(); saveProfiles(); if (advOf(p).sys) setAdv(p, {}); list.hidden = true; schoolSystems(p, sysBox, repaint); onPick && onPick(); };
    const paint = () => {
      const cc = ccOf(p), typed = inp.value.slice(0, inp.selectionEnd > inp.selectionStart ? inp.selectionStart : inp.value.length), q = fold(typed); list.innerHTML = ''; let best = null;
      if (!q) { list.hidden = true; return; }
      { const x = btn('mw-sch-x', '✕ ' + T('إغلاق القائمة', 'Close the list', 'Fermer la liste', 'Cerrar la lista', 'Fechar a lista'), e => { e.preventDefault(); list.hidden = true; inp.blur(); }); x.onmousedown = e => e.preventDefault(); list.appendChild(x); }
      const all = schoolsOf(cc);
      const idx = schoolIndex[cc] && schoolIndex[cc].n === all.length ? schoolIndex[cc] : (schoolIndex[cc] = { n: all.length, nm: all.map(x => fold(schNames(x))), pl: all.map(x => fold(typeof x === 'object' ? [x.city, x.region, x.district].filter(Boolean).join(' ') : '')) });
      // rank: the shown name starts with the query, then any name, then a word in a name, then inside a name;
      // the city counts only for 3+ letters, so a short query never lists schools just because of their town
      const words = q.split(' ').filter(Boolean), hits = [];
      const wst = (f, wd) => (' ' + f).includes(' ' + wd) || (' ' + f).includes(' ال' + wd) || f.split(/[^\p{L}\p{N}]+/u).some(t => t.startsWith(wd) || (t.startsWith('ال') && t.slice(2).startsWith(wd)));
      for (let k = 0; k < all.length; k++) {
        const nm = idx.nm[k], pl = idx.pl[k], x = all[k], shown = fold(schName(x));
        let r = -1;
        if (shown.startsWith(q)) r = 0;
        else if (nm.split(' | ').some(n => n.startsWith(q))) r = 1;
        else if (words.every(wd => wst(nm, wd))) r = 2;
        else if (q.length >= 3 && words.every(wd => nm.includes(wd))) r = 3;
        else if (q.length >= 3 && words.every(wd => wst(nm, wd) || wst(pl, wd))) r = 4;
        if (r >= 0) hits.push([r, shown.length, x, inTown(x) ? 0 : 1]);
      }
      hits.sort((a, b) => a[0] - b[0] || a[3] - b[3] || a[1] - b[1]); if (hits[0] && hits[0][0] === 0) best = schName(hits[0][2]); hits.slice(0, 40).map(h => [h[0], h[2]]).forEach(([, x]) => { const b = btn('', schName(x), () => pick(schName(x), x)); const sub = typeof x === 'object' ? schPlace(x) : ''; if (sub) b.appendChild(el('small', '', sub)); list.appendChild(b); });
      if (!all.length) list.appendChild(el('div', 'mw-sch-note', T('القائمة الكاملة لمدارس هذه الدولة موجودة في التطبيق. اكتب اسم مدرستك هنا.', 'The full school list for this country is in the app. Type your school name here.', 'La liste complète des écoles de ce pays est dans l\'appli. Tape le nom de ton école ici.', 'La lista completa de colegios de este país está en la app. Escribe aquí el nombre de tu colegio.', 'A lista completa de escolas deste país está na app. Escreve aqui o nome da tua escola.')));
      const tt = typed.trim(); list.appendChild(btn('free', '✎ ' + T(`استخدم "${tt}"`, `Use "${tt}"`, `Utiliser « ${tt} »`, `Usar «${tt}»`, `Usar «${tt}»`), () => pick(tt)));
      list.hidden = false; fitList();
      return best;
    };
    const fitList = () => { const vv = window.visualViewport, h = vv ? vv.height + vv.offsetTop : innerHeight, b = inp.getBoundingClientRect().bottom; list.style.maxHeight = Math.max(120, Math.min(320, h - b - 12)) + 'px'; };
    const lift = () => { try { inp.scrollIntoView({ block: 'start', behavior: 'smooth' }); } catch (e) {} setTimeout(fitList, 350); };
    if (window.visualViewport) visualViewport.addEventListener('resize', () => { if (document.activeElement === inp) { lift(); } });
    inp.onfocus = () => { const cc = ccOf(p); setTimeout(lift, 300); if (cc) loadSchools(cc).then(paint); };
    // inline autocomplete: the best name that starts with what was typed fills the box, the added part stays selected
    // (typing goes on over it, Enter or Next accepts it, delete removes it)
    inp.oninput = e => {
      const del = e && /^delete/.test(e.inputType || ''); const best = paint(); const t = inp.value;
      if (del || !best || !t || best.length <= t.length || fold(best.slice(0, t.length)) !== fold(t)) return;
      inp.value = t + best.slice(t.length); try { inp.setSelectionRange(t.length, inp.value.length, 'backward'); } catch (er) {}
    };
    inp.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); const v = inp.value.trim(); if (!v) return; const all = schoolsOf(ccOf(p)); const same = all.filter(y => schName(y) === v), x = same.length < 2 ? same[0] : same.find(inTown); pick(v, x); inp.blur(); } };
    inp.onchange = () => { if (inp.value.trim() !== p.schoolName) { delete p.schoolLat; delete p.schoolLon; delete p.schoolCity; delete p.schoolApx; } p.schoolName = inp.value.trim(); saveProfiles(); mapB(); schoolSystems(p, sysBox, repaint); };
    inp.onblur = () => setTimeout(() => { list.hidden = true; }, 200);
    // "see your school on the map": Google Maps satellite at the school's spot, or a search by name when we have no spot
    // where the map opens when the school has no known spot: its city or governorate, else the country (web 247)
    const SA_CTR = { 'الرياض': [24.71, 46.68], 'مكة المكرمة': [21.42, 39.83], 'جدة': [21.54, 39.17], 'الطائف': [21.27, 40.42], 'المدينة المنورة': [24.47, 39.61], 'القصيم': [26.33, 43.97], 'الشرقية': [26.42, 50.09], 'الأحساء': [25.38, 49.59], 'عسير': [18.22, 42.5], 'تبوك': [28.38, 36.57], 'حائل': [27.52, 41.69], 'الحدود الشمالية': [30.98, 41.02], 'جازان': [16.89, 42.55], 'نجران': [17.49, 44.13], 'الباحة': [20.01, 41.47], 'الجوف': [29.97, 40.2] };
    const KW_CTR = { 'العاصمة': [29.37, 47.98], 'مدينة الكويت': [29.37, 47.98], 'حولي': [29.338, 48.028], 'السالمية': [29.333, 48.076], 'الفروانية': [29.278, 47.958], 'الأحمدي': [29.078, 48.085], 'الجهراء': [29.337, 47.658], 'مبارك الكبير': [29.2, 48.06] };
    const AE_CTR = { 'أبوظبي': [24.453, 54.377], 'العين': [24.215, 55.745], 'دبي': [25.205, 55.271], 'الشارقة': [25.346, 55.421], 'عجمان': [25.405, 55.513], 'أم القيوين': [25.565, 55.555], 'رأس الخيمة': [25.789, 55.943], 'الفجيرة': [25.129, 56.336] };
    const QA_CTR = { 'الدوحة': [25.286, 51.533], 'الريان': [25.292, 51.424], 'الوكرة': [25.171, 51.603], 'أم صلال': [25.415, 51.404], 'الخور والذخيرة': [25.684, 51.506], 'الشمال': [26.129, 51.201], 'الضعاين': [25.470, 51.470], 'الشيحانية': [25.371, 51.223] };
    // x.ap = [lat, lon, zoom?]: centre of the school's village or town, only where the map starts, never shown as the school's spot
    const mapCtr = () => { if (Array.isArray(p.schoolApx)) return p.schoolApx; const cc = ccOf(p), cy = p.schoolCity || p.city || ''; if (cc === 'sa') return SA_CTR[cy] || [24.71, 46.68]; if (cc === 'kw') { const z = KW_CTR[cy] || KW_CTR[p.region]; if (z) return z; const q = ((window.MWK_SCHOOLS || {}).kw || []).find(x => x && x.lat && (x.city === cy || x.region === cy)); return q ? [q.lat, q.lon] : [29.33, 47.98]; } if (cc === 'ae') { const z = AE_CTR[cy] || AE_CTR[p.region]; if (z) return z; const q = ((window.MWK_SCHOOLS || {}).ae || []).find(x => x && x.lat && (x.city === cy || x.region === cy)); return q ? [q.lat, q.lon] : [24.9, 55.1]; } if (cc === 'qa') { const z = QA_CTR[cy] || QA_CTR[p.region]; if (z) return z; const q = ((window.MWK_SCHOOLS || {}).qa || []).find(x => x && x.lat && (x.city === cy || x.region === cy)); return q ? [q.lat, q.lon] : [25.3, 51.45]; } if (cc === 'eg') { const g = GOV.find(x => x[0] === cy || x[0] === p.region); return g ? [g[1], g[2]] : [30.044, 31.236]; } return null; };
    const mb = btn('mw-map', '📍 ' + T('اعرض مدرستك على الخريطة', 'See your school on the map', 'Voir ton école sur la carte', 'Ver tu colegio en el mapa', 'Ver a tua escola no mapa'), e => { e.preventDefault(); if (window.MWMap) MWMap.open({ lat: p.schoolLat, lon: p.schoolLon, name: p.schoolName, sub: p.schoolCity || p.city || '', lang: App.lang, center: mapCtr(), cz: Array.isArray(p.schoolApx) ? p.schoolApx[2] || 15 : 0, onSet: (la, lo) => { p.schoolLat = +la.toFixed(6); p.schoolLon = +lo.toFixed(6); saveProfiles(); if (App.screen === 'profile') savedNote(p); } }); else { const u = schoolMapUrl(p); if (u) openOut(u); } });
    mb.appendChild(MWNew.badge('schoolpin')); mb.addEventListener('click', () => MWNew.seen('schoolpin'));
    function mapB() { mb.hidden = !p.schoolName; }
    w.append(mb, sysBox); mapB();
    return w;
  };
  // country chips + school year chips (students), saved to the profile and to the advanced mode
  // ---------- city: a list that follows the chosen country (built from that country's school list), searchable
  const cityIdx = {};
  const citiesOf = cc => { if (cityIdx[cc]) return cityIdx[cc]; const m = new Map();
    ((window.MWK_SCHOOLS || {})[cc] || []).forEach(x => { if (!x || typeof x === 'string' || !x.city) return; const ar = cc === 'eg' || cc === 'sa' || cc === 'kw' || cc === 'ae' || cc === 'qa' ? x.city : '', en = x.city_en || x.city, rg = cc === 'eg' || cc === 'sa' || cc === 'kw' || cc === 'ae' || cc === 'qa' ? (App.lang === 'ar' ? x.region : x.region_en || x.region) : x.region;
      const k = (ar || en) + '|' + (rg || ''); const o = m.get(k) || { ar, en, rg: rg || '', n: 0 }; o.n++; m.set(k, o); });
    return (cityIdx[cc] = [...m.values()].sort((a, b) => b.n - a.n)); };
  const cityName = c => App.lang === 'ar' && c.ar ? c.ar : c.en;
  const citySheet = (cc, on) => {
    const sheet = el('div', 'sv-sheet ms-lsheet mw-citysheet'), box = el('div', 'sv-sheet-box'); sheet.appendChild(box);
    sheet.onclick = e => { if (e.target === sheet) sheet.remove(); };
    const head = el('div', 'sv-sheet-head'); head.append(el('b', '', T('اختر المدينة', 'Choose the city', 'Choisis la ville', 'Elige la ciudad', 'Escolhe a cidade')), btn('sv-x', '✕', () => sheet.remove())); box.appendChild(head);
    const q = el('input', 'mw-city-q'); q.type = 'search'; q.placeholder = '🔎 ' + T('ابحث عن مدينتك', 'Search your city', 'Cherche ta ville', 'Busca tu ciudad', 'Procura a tua cidade'); box.appendChild(q);
    const list = el('div', 'mw-city-list'); box.appendChild(list); document.body.appendChild(sheet);
    const fold = t => (t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي');
    const draw = () => { list.innerHTML = ''; const t = fold(q.value.trim()), all = citiesOf(cc);
      const hit = t ? all.filter(c => [c.ar, c.en, c.rg].some(v => fold(v).includes(t))).sort((a, b) => (fold(cityName(b)).startsWith(t) - fold(cityName(a)).startsWith(t)) || b.n - a.n) : all;
      hit.slice(0, 150).forEach(c => { const b = btn('mw-city-o', '', () => { sheet.remove(); on(cityName(c), c); }); b.append(el('b', '', cityName(c)), el('small', '', c.rg || '')); list.appendChild(b); });
      if (t) { const b = btn('mw-city-o free', '', () => { sheet.remove(); on(q.value.trim()); }); b.append(el('b', '', '✎ ' + T('استخدم', 'Use', 'Utiliser', 'Usar', 'Usar') + ' «' + q.value.trim() + '»')); list.appendChild(b); }
      if (!all.length) list.appendChild(el('p', 'mw-hint', T('جارٍ تحميل المدن…', 'Loading cities…', 'Chargement des villes…', 'Cargando ciudades…', 'A carregar cidades…'))); };
    q.oninput = draw; draw(); if (!citiesOf(cc).length) loadSchools(cc).then(() => { delete cityIdx[cc]; draw(); });
  };
  const cityField = (o, save) => { const w = el('div', 'mw-field'); w.appendChild(el('span', '', T('المدينة', 'City', 'Ville', 'Ciudad', 'Cidade'))); const cc = ccOf(o);
    const b = btn('mw-select mw-city-b', o.city || (cc ? T('اختر المدينة', 'Choose the city', 'Choisis la ville', 'Elige la ciudad', 'Escolhe a cidade') : T('اختر منهج الدولة أولًا', 'Choose the country first', "Choisis d'abord le pays", 'Elige primero el país', 'Escolhe primeiro o país')), () => { if (cc) citySheet(cc, (v, c) => { o.city = v; if (c && c.rg) o.region = c.rg; save(); }); });
    if (!o.city) b.classList.add('empty'); b.disabled = !cc; w.appendChild(b); return w; };
  // Egypt has two sections: government schools (the Egyptian curriculum), and the international systems taught inside Egypt (shown once one of them has reviewed lessons)
  const choice = (title, cls, list, badge) => { const f = el('div', 'mw-field'), h = el('span', '', title), g = el('div', cls); if (badge) h.append(' ', MWNew.badge(badge)); list.forEach(([name, on, pick, note]) => { const b = btn(on ? 'on' : '', '', pick), t = el('b', '', name); t.dir = 'auto'; b.appendChild(t); if (note) b.appendChild(el('small', '', note)); b.setAttribute('aria-pressed', String(!!on)); g.appendChild(b); }); f.append(h, g); return f; };
  const useSystem = (p, xs) => { MWNew.seen('intl'); const a = { xs }, L = intlYears(a), age = p.age || 8; pickYear(p, 'xe', L.find(y => age >= y.lo && age < y.hi) || (age < L[0].lo ? L[0] : L[L.length - 1])); };
  const intlFields = (p, repaint) => {
    const a = advOf(p), intl = a.sys === 'xe', S = MWIntl.systems();
    const [eg, xe] = Adv.xSections(); // named in the solver source: learn/intl-view.js
    const F = [choice(T('المدرسة حكومية أم دولية؟', 'Government or international school?', 'École publique ou internationale ?', '¿Colegio público o internacional?', 'Escola pública ou internacional?'), 'mw-seg wrap mw-long mw-two', [
      [eg.name, !intl, () => { if (intl) setAdv(p, { sys: 'gov', grade: Adv.CURR.ageToGrade(p.age), yset: null }); repaint(); }, eg.note],
      [xe.name, intl, () => { if (!intl) useSystem(p, S[0].id); repaint(); }, xe.note]], 'intl')];
    if (intl) F.push(choice(T('نظام التعليم', 'Education system', "Système d'enseignement", 'Sistema educativo', 'Sistema de ensino'), 'mw-seg wrap mw-long', S.map(s => [s.flag + ' ' + yName(s), s.id === a.xs, () => { if (s.id !== a.xs) useSystem(p, s.id); repaint(); }])));
    return F;
  };
  // a year with more than one track or certificate asks for it too
  const trackField = (p, repaint) => {
    const x = MWIntl.find(advOf(p).ck), L = x ? MWIntl.all().filter(z => z.year === x.year) : []; if (L.length < 2) return [];
    return [choice(T('المسار أو الشهادة', 'Track or certificate', 'Filière ou diplôme', 'Itinerario o título', 'Percurso ou certificado'), 'mw-seg wrap mw-long', L.map(z => [yName(z.track), z === x || z.id === x.id, () => { pickYear(p, 'xe', { key: z.id, name: z.year.name }); repaint(); }]))];
  };
  const placeBlock = (p, repaint) => {
    const box = el('div', 'mw-form');
    if (!p.cc) { const rc = phoneCC(); const c0 = COUNTRIES.find(c => c[0] === rc); if (c0 && !advOf(p).sys) { p.cc = rc; p.country = T(c0[3], c0[4], c0[5], c0[6], c0[7]); saveProfiles(); } }
    const cf = el('div', 'mw-field'); cf.appendChild(el('span', '', T('منهج أي دولة؟', "Which country's curriculum?", 'Programme de quel pays ?', '¿Currículo de qué país?', 'Currículo de que país?')));
    // Walid 2026-12-21: countries as side-by-side tiles; countries not released yet are shown too, marked «قيد التطوير», and cannot be chosen
    const cs = el('div', 'mw-seg wrap mw-ccgrid'); const cc = ccOf(p);
    COUNTRIES.slice().sort((x, y) => (window.MWK_SHOWN(y[1]) || cc === y[0]) - (window.MWK_SHOWN(x[1]) || cc === x[0])).forEach(([id, sys, flag, ar, en, fr, es, pt]) => { if (!window.MWK_SHOWN(sys) && cc !== id) { const sb = btn('mw-cct soon', ''); sb.disabled = true; sb.append(el('span', 'mw-ccf', flag), el('b', '', T(ar, en, fr, es, pt)), devEl(sys, App.lang)); cs.appendChild(sb); return; } const cb = cs.appendChild(btn('mw-cct' + (cc === id ? ' on' : ''), '', () => {
      if (id === 'sa') MWNew.seen('sa'); if (id === 'kw') MWNew.seen('kw'); if (id === 'ae') MWNew.seen('ae'); if (id === 'qa') MWNew.seen('qa'); p.cc = id; p.country = T(ar, en, fr, es, pt); if (p.cc !== cc) { delete p.schoolName; delete p.city; delete p.region; } saveProfiles();
      const a = advOf(p); const keep = a.sys === sys || (sys === 'gov' && ['gov', 'exp', 'azhar', 'xe'].includes(a.sys));
      if (keep && a.sys === 'xe') return repaint();
      setAdv(p, { sys: keep ? a.sys : sys, grade: keep && a.grade != null ? a.grade : (window.Adv && Adv.CURR ? Adv.CURR.ageToGrade(p.age) : 0) });
      repaint();
    })); cb.append(el('span', 'mw-ccf', flag), el('b', '', T(ar, en, fr, es, pt))); const dv = devEl(sys, App.lang); if (dv) cb.appendChild(dv); if (id === 'sa' || id === 'kw' || id === 'ae' || id === 'qa') cb.appendChild(MWNew.badge(id)); });
    cf.appendChild(cs); box.appendChild(cf);
    { const lf = el('div', 'mw-field'); lf.appendChild(el('span', '', T('لغة التطبيق', 'App language', 'Langue de l\'appli', 'Idioma de la app', 'Idioma da app'))); const ls = el('div', 'mw-seg wrap'); ALL_LANGS.forEach(([v, l]) => ls.appendChild(btn(langCode() === v ? 'on' : '', l, () => { setLang(v, p); repaint(); }))); lf.appendChild(ls); box.appendChild(lf); }
    if (cc === 'eg' && window.MWIntl && MWIntl.shown()) box.append(...intlFields(p, repaint));
    if (isStudent(p) && cc && window.Adv && Adv.CURR) {
      const a = advOf(p), sys = a.sys || (COUNTRIES.find(c => c[0] === cc) || [])[1] || 'gov';
      if (cc === 'eg' && sys !== 'xe') {
        const tf = el('div', 'mw-field'); tf.appendChild(el('span', '', T('نوع المدرسة', 'School type', 'Type d\'école', 'Tipo de colegio', 'Tipo de escola')));
        const ts = el('div', 'mw-seg wrap'); [['gov', 'حكومي عربي', 'Government (Arabic)'], ['exp', 'تجريبي / لغات', 'Experimental / Language'], ['azhar', 'أزهري', 'Al-Azhar'], ['igcse', 'دولي بريطاني', 'British (IGCSE)'], ['us', 'دولي أمريكي', 'American'], ['ib', 'IB', 'IB']].filter(([k]) => ['gov', 'exp', 'azhar'].includes(k) || window.MWK_SHOWN(k) || k === sys).forEach(([k, ar, en]) => ts.appendChild(btn(sys === k ? 'on' : '', T(ar, en), () => { setAdv(p, { sys: k, grade: a.grade != null ? a.grade : Adv.CURR.ageToGrade(p.age) }); repaint(); })));
        tf.appendChild(ts); box.appendChild(tf);
      }
    }
    if (cc && window.Adv && Adv.CURR) { const sys = advOf(p).sys || (COUNTRIES.find(c => c[0] === cc) || [])[1] || 'gov'; box.appendChild(yearField(p, sys, repaint)); if (sys === 'xe') box.append(...trackField(p, repaint)); }
    if (cc) box.appendChild(schoolPicker(p, null, repaint));
    else { const w = el('div', 'mw-field mw-sch off'); w.append(el('span', '', '🏫 ' + T('المدرسة', 'School', 'École', 'Colegio', 'Escola')), el('small', 'mw-hint', T('اختر الدولة أولًا في الأعلى، ثم اكتب اسم مدرستك.', 'Pick your country above first, then type your school.', 'Choisis d\'abord ton pays, puis tape ton école.', 'Elige primero tu país y luego escribe tu colegio.', 'Escolhe primeiro o teu país e depois escreve a tua escola.'))); box.appendChild(w); }
    return box;
  };
  const schoolOf = p => { try { const a = JSON.parse(localStorage.getItem('mwk.adv.' + p.id)) || {}; return a.school || p.school || null; } catch (e) { return p.school || null; } };

  // ---------- screens we add
  const appRoot = $('app');
  const mkScreen = id => { const s = el('section', 'screen hidden mw-screen'); s.id = 'screen-' + id; appRoot.appendChild(s); return s; };
  const home = mkScreen('home'), prof = mkScreen('profile'), sett = mkScreen('settings');

  // ---------- 1. splash: real-time gold and glass solids lit by a photographed sky, then the wordmark
  const splash = el('div', 'mw-splash');
  splash.innerHTML = '<div class="mw-splash-3d"></div><div class="mw-splash-in"><div class="mw-word">Math<span>Sphere</span></div><p></p><div class="mw-bar"><i></i></div></div>';
  splash.querySelector('p').textContent = 'Solve Anything · ' + T('أي مسألة، خطوة بخطوة', 'step by step', 'étape par étape', 'paso a paso', 'passo a passo');
  document.body.appendChild(splash);
  { const boot = document.getElementById('mw-boot'); if (boot) setTimeout(() => boot.remove(), 60); }
  const season0 = window.MWSeason && MWSeason.current();
  let splash3d = null; if (!season0) { try { splash3d = window.MWHero && MWHero(splash.querySelector('.mw-splash-3d'), 'splash'); } catch (e) {} }
  if (season0) { splash.classList.add('season'); const st = el('div', 'ms-stage'); st.append(el('i', 'ms-thread'), MWSeason.ornament(140)); splash.querySelector('.mw-splash-3d').appendChild(st); splash.querySelector('.mw-splash-in').insertBefore(el('div', 'ms-hello', MWSeason.text(season0.hello)), splash.querySelector('.mw-bar')); }
  else if (!splash3d) splash.classList.add('flat');
  // it leaves with one of six effects (splash-exit.js), or with the plain fade when they can't run
  { const gone = () => { if (splash3d) splash3d.stop(); splash.remove(); }, fade = () => { splash.classList.add('out'); setTimeout(gone, 700); };
    if (window.SplashExit) setTimeout(() => SplashExit.prepare(), 1300);
    setTimeout(() => { if (window.SplashExit) SplashExit.run(splash, splash3d).then(ok => ok ? gone() : fade(), fade); else fade(); }, 2300); }

  // tapping a filled text field (school, name, city...) selects all of it, so typing replaces it at once (Walid)
  document.addEventListener('focusin', e => {
    const t = e.target; if (!t || t.tagName !== 'INPUT' || !/^(text|search|)$/.test(t.type || '') || !t.value || t.dataset.noSel) return;
    const all = () => { try { t.setSelectionRange(0, t.value.length); } catch (er) { t.select(); } };
    setTimeout(all, 0); setTimeout(all, 120);
    const up = () => { setTimeout(all, 10); t.removeEventListener('pointerup', up); t.removeEventListener('touchend', up); };
    t.addEventListener('pointerup', up); t.addEventListener('touchend', up); setTimeout(() => { t.removeEventListener('pointerup', up); t.removeEventListener('touchend', up); }, 600);
  });
  // back from Maps or another app (APK calls this from onResume): repaint the same page, never reload it
  window.mwResume = function () { const b = document.body; b.style.transform = 'translateZ(0)'; requestAnimationFrame(() => requestAnimationFrame(() => { b.style.transform = ''; window.dispatchEvent(new Event('resize')); })); return true; };
  // ---------- 2. who is studying?
  App.renderProfiles = function () {
    const scr = $('screen-profiles'), L = this.L; scr.classList.add('mw-picker'); scr.classList.toggle('editing', !!this.editing);
    let wrap = scr.querySelector('.mw-pick'); if (!wrap) { const old = scr.querySelector('.age-wrap'); if (old) old.classList.add('hidden'); wrap = el('div', 'mw-pick'); scr.appendChild(wrap); }
    if (this._pick3d) { this._pick3d.stop(); this._pick3d = null; }
    wrap.innerHTML = '';
    const top = el('div', 'mw-pick-top');
    const word = el('div', 'mw-word sm'); word.innerHTML = 'Math<span>Sphere</span>';
    const tools = el('div', 'mw-pick-tools');
    const lang = btn('mw-chip', langCode() === 'en-us' ? 'US' : ({ ar: 'ع', en: 'EN', fr: 'FR', es: 'ES', pt: 'PT' })[App.lang] || 'EN', () => this.langSheet(true));
    const man = btn('mw-chip' + (this.editing ? ' on' : ''), this.editing ? '✓ ' + T('خروج', 'Exit', 'Quitter', 'Salir', 'Sair') : '', () => { if (this.editing) { this.editing = false; this.renderProfiles(); } else this.openGate(() => { this.editing = true; this.renderProfiles(); }); }); if (!this.editing) { man.appendChild(icon('pen')); man.title = T('إدارة (للأهل فقط)', 'Manage (parents only)', 'Gérer (réservé aux parents)', 'Gestionar (solo para padres)', 'Gerir (só para os pais)'); man.appendChild(el('small', 'mw-po', T('إدارة', 'Manage', 'Gérer', 'Gestionar', 'Gerir'))); }
    const gear = btn('mw-chip', '', () => this.openGate(() => App.showSettings(true))); gear.appendChild(icon('gear')); gear.appendChild(el('small', 'mw-po', T('الإعدادات', 'Settings', 'Réglages', 'Ajustes', 'Definições')));
    tools.append(lang, man, gear); top.append(word, tools); wrap.appendChild(top);
    const ssn = window.MWSeason && MWSeason.current(); if (ssn && ssn.garland) wrap.insertBefore(MWSeason.garland(), top);
    const hero = el('div', 'mw-hero');
    hero.append(el('small', '', greet() + (ssn ? T('، و', ' · ', ' · ', ' · ', ' · ') + MWSeason.text(ssn.hello) : '')), el('h1', '', T('مَن سيذاكر اليوم؟', "Who's studying today?", "Qui étudie aujourd'hui ?", "¿Quién estudia hoy?", "Quem estuda hoje?")));
    wrap.appendChild(hero);
    if (this.editing) {
      const en = el('div', 'mw-edit-box');
      en.appendChild(el('p', 'mw-edit-note', '✎ ' + T('وضع الإدارة: اضغط على أي ملف شخصي لتعديله أو حذفه.', 'Manage mode: tap a profile to edit or delete it.', 'Mode gestion : touche un profil pour le modifier ou le supprimer.', 'Modo gestión: toca un perfil para editarlo o borrarlo.', 'Modo gestão: toca num perfil para o editar ou apagar.')));
      en.appendChild(btn('mw-btn mw-edit-exit', '✓ ' + T('الخروج من وضع الإدارة', 'Exit manage mode', 'Quitter le mode gestion', 'Salir del modo gestión', 'Sair do modo gestão'), () => { this.editing = false; this.renderProfiles(); }));
      wrap.appendChild(en);
    }
    // one list for everybody, KG to secondary (Walid 2026-12-24: the separate kids panel had no use); a kid still opens the kids' home by age
    // students: a dark panel with a live gold solid
    const sp = el('section', 'mw-world stu');
    const art = el('div', 'mw-world-art'); sp.appendChild(art); if (ssn) { sp.classList.add('ms-snowy'); sp.appendChild(MWSeason.pine()); }
    const sh = el('div', 'mw-world-h'); sh.append(el('small', '', T('من رياض الأطفال إلى الثانوي', 'Kindergarten to secondary', 'De la maternelle au lycée', 'De infantil a Bachillerato', 'Do pré-escolar ao secundário') + (window.MWK_SHOWN('ib') ? ' · IB' : '')), el('h2', '', T('الدارسون', 'Learners', 'Apprenants', 'Alumnos', 'Alunos')), el('p', '', T('كل واحد يفتح على سنته الدراسية مباشرةً', 'Everyone opens straight on their own school year', 'Chacun arrive directement sur son année scolaire', 'Cada uno entra directamente en su curso', 'Cada um entra diretamente no seu ano escolar'))); if (window.MWNew) sh.querySelector('h2').append(' ', MWNew.badge('week7'));
    sp.appendChild(sh);
    const list = el('div', 'mw-prows');
    App.profiles.forEach(p => {
      const i = App.profiles.indexOf(p), s = stats(p), sc = schoolOf(p), r = btn('mw-prow');
      r.appendChild(avatar(p));
      const info = el('div', 'mw-prow-i'); info.append(el('b', '', nameOf(p, i)), el('small', '', isStudent(p) ? [sc && sc.name, yrs(p.age)].filter(Boolean).join(' · ') : (p.age > 10 ? L.ageN11 : L.ageN).replace('{n}', p.age)));
      r.appendChild(info);
      const lv = el('span', 'mw-lv'); lv.append(el('small', '', T('مستوى', 'Lv', 'Niv', 'Niv', 'Nv')), el('b', '', String(level(s.xp)))); r.appendChild(lv);
      r.appendChild(this.editing ? icon('pen', 'mw-prow-go') : icon('arrow', 'mw-prow-go'));
      // the last 7 days under each name (Walid 2026-12-26: the screen looked half empty): a dot per day, filled when something was solved; today is ringed
      // web 458 (Walid 2026-12-30 did not understand the single letters): a title, the count of the 7 days, and under each circle the day's name; the circle holds that day's problems
      { const wk = el('div', 'mw-wk'), top = el('div', 'mw-wk-h'), dots = el('div', 'mw-wk-d'), WD = T('أحد اثنين ثلاثاء أربعاء خميس جمعة سبت', 'Sun Mon Tue Wed Thu Fri Sat', 'dim. lun. mar. mer. jeu. ven. sam.', 'dom lun mar mié jue vie sáb', 'dom seg ter qua qui sex sáb').split(' '); let n = 0, dn = 0;
        for (let k = 6; k >= 0; k--) { const d = new Date(Date.now() - k * 864e5), c = +(s.days || {})[d.toISOString().slice(0, 10)] || 0, day = el('div', (c ? 'on' : '') + (k ? '' : ' td')); n += c; if (c) dn++; day.append(Object.assign(el('span', '', c ? c > 99 ? '99+' : String(c) : '–'), { dir: 'ltr' }), el('small', '', k ? WD[d.getUTCDay()] : T('اليوم', 'Today', 'auj.', 'hoy', 'hoje'))); dots.appendChild(day); }
        const cnt = App.lang === 'ar' ? (n === 0 ? 'لا مسائل بعد' : n === 1 ? 'مسألة واحدة' : n === 2 ? 'مسألتان' : n + (n <= 10 ? ' مسائل' : ' مسألة')) : n + T('', n === 1 ? ' problem' : ' problems', n > 1 ? ' problèmes' : ' problème', n === 1 ? ' problema' : ' problemas', n === 1 ? ' problema' : ' problemas');
        top.append(el('span', '', T('المسائل المحلولة في آخر 7 أيام', 'Solved in the last 7 days', 'Résolus ces 7 derniers jours', 'Resueltos en los últimos 7 días', 'Resolvidos nos últimos 7 dias')), el('b', '', cnt));
        wk.append(top, dots); wk.setAttribute('aria-label', T('آخر 7 أيام: أيام المذاكرة ' + dn + '، ' + cnt, 'Last 7 days: ' + dn + ' study days, ' + cnt, '7 derniers jours : ' + dn + ' jours de travail, ' + cnt, 'Últimos 7 días: ' + dn + ' días de estudio, ' + cnt, 'Últimos 7 dias: ' + dn + ' dias de estudo, ' + cnt)); dots.setAttribute('aria-hidden', 'true'); r.appendChild(wk); }
      r.onclick = () => { window.Sound && Sound.unlock(); window.MWNew && MWNew.seen('week7'); if (this.editing) this.openForm(p); else this.usePlayer(p); };
      list.appendChild(r);
    });
    const addS = btn('mw-prow add', '', () => { this.addFor = null; this.openForm(null); }); addS.append(icon('plus', 'mw-add-ic'), el('b', '', T('إضافة ملف شخصي', 'Add a profile', 'Ajouter un profil', 'Añadir un perfil', 'Adicionar um perfil'))); list.appendChild(addS);
    sp.appendChild(list); wrap.appendChild(sp);
    const foot = el('p', 'mw-foot'); foot.append(icon('lock'), document.createTextNode(T('الملفات الشخصية محفوظة على هذا الجهاز فقط', 'Profiles are kept on this device only', 'Les profils restent sur cet appareil', 'Los perfiles se quedan en este dispositivo', 'Os perfis ficam neste dispositivo'))); wrap.appendChild(foot);
    setTimeout(() => { try { if (this._pick3d) this._pick3d.stop(); this._pick3d = window.MWHero && MWHero(art, 'student'); } catch (e) {} if (!this._pick3d) sp.classList.add('flat');
      const ab = wrap.querySelector('.mw-abacus'); if (ab) { try { if (this._kid3d) this._kid3d.stop(); this._kid3d = window.MWHero && MWHero(ab, 'abacus'); if (this._kid3d) ab.classList.add('live'); } catch (e) {} } }, 60);
  };
  // open the age grid on the right range when adding from a section
  // ---------- one clear profile form: names, role, age, gender, country, language, school, family, teacher, city
  App.openForm = function (p, from) {
    const isNew = !p, d = this._pd = this._pd && this._pd._for === (p || null) && this._pd._keep ? this._pd : Object.assign({ id: 'p' + Date.now(), gender: null, age: null, role: 'student' }, p ? JSON.parse(JSON.stringify(p)) : {}, { _for: p || null });
    d._keep0 = d._keep; d._keep = false; if (isNew && this.addFor && d.age == null) d.age = this.addFor === 'student' ? 12 : 7; this.addFor = null; this._pfFrom = from || this._pfFrom || 'picker';
    const scr = $('screen-pform') || mkScreen('pform'); const oldBody = scr.querySelector('.mw-body'), keepY = d._keep0 ? [scr.scrollTop, oldBody ? oldBody.scrollTop : 0, window.scrollY] : null; scr.innerHTML = ''; scr.className = 'screen mw-screen';
    const back = () => { this._pd = null; if (!isNew && this._pfFrom === 'profile') return this.showProfile(); if (this.profiles.length) this.showProfiles(); else this.openForm(null); };
    const head = el('header', 'mw-head'); head.append(btn('mw-ic' + (this.profiles.length ? '' : ' ghost'), App.lang === 'ar' ? '›' : '‹', () => this.profiles.length && (App.navBack() || back())), el('b', 'mw-title', isNew ? T('ملف شخصي جديد', 'New profile', 'Nouveau profil', 'Nuevo perfil', 'Novo perfil') : T('تعديل الملف الشخصي', 'Edit profile', 'Modifier le profil', 'Editar perfil', 'Editar perfil')), btn('mw-ic', '🌐', () => this.langSheet(true))); scr.appendChild(head);
    const body = el('main', 'mw-body'); scr.appendChild(body);
    const repaint = () => { d._keep = true; this.openForm(p); };
    const sec = t => { body.appendChild(el('h3', 'mw-h', t)); const f = el('div', 'mw-form'); body.appendChild(f); return f; };
    const field = (f, label, key, ph, req) => { const w = el('label', 'mw-field'); w.appendChild(el('span', '', label + (req ? ' *' : ''))); const inp = el('input'); inp.type = 'text'; inp.value = d[key] || ''; inp.placeholder = ph || ''; inp.maxLength = 40; inp.oninput = () => { d[key] = inp.value.trim(); if (key === 'name') ok(); }; w.appendChild(inp); f.appendChild(w); return inp; };
    const seg = (f, label, items, key, req, wrap) => { const w = el('div', 'mw-field'); w.appendChild(el('span', '', label + (req ? ' *' : ''))); const sg = el('div', 'mw-seg' + (wrap ? ' wrap' : '')); items.forEach(([v, l]) => sg.appendChild(btn(d[key] === v ? 'on' : '', l, () => { d[key] = v; repaint(); }))); w.appendChild(sg); f.appendChild(w); };
    if (!this.profiles.length) { const lf = el('div', 'mw-field'); lf.appendChild(el('span', '', '🌐 ' + T('لغة التطبيق', 'App language', "Langue de l'appli", 'Idioma de la app', 'Idioma da app'))); const ls = el('div', 'mw-seg wrap'); ALL_LANGS.forEach(([v, l]) => ls.appendChild(btn(langCode() === v ? 'on' : '', l, () => { d._keep = true; setLang(v); }))); lf.appendChild(ls); body.appendChild(lf); }
    let f = sec('👤 ' + T('البيانات الأساسية', 'Basics', 'Informations', 'Datos básicos', 'Dados básicos'));
    field(f, T('الاسم الأول', 'First name', 'Prénom', 'Nombre', 'Nome próprio'), 'name', T('مثلًا: يوسف', 'e.g. Adam', 'ex. Adam', 'p. ej. Adam', 'ex. Adam'), true);
    field(f, T('اسم العائلة', 'Last name', 'Nom de famille', 'Apellidos', 'Apelido'), 'last', '');
    seg(f, T('هذا المستخدم', 'This user is', 'Cet utilisateur est', 'Este usuario es', 'Este utilizador é'), Object.keys(ROLES).map(r => [r, ROLES[r][LI()]]), 'role', false, true);
    { const w = el('div', 'mw-field'); w.appendChild(el('span', '', T('العمر', 'Age', 'Âge', 'Edad', 'Idade') + ' *')); w.appendChild(ageSelect(d.age, a => { d.age = a; repaint(); })); f.appendChild(w); }
    seg(f, T('الجنس', 'Gender', 'Genre', 'Sexo', 'Sexo'), [['boy', T('ذكر', 'Male', 'Garçon', 'Chico', 'Rapaz')], ['girl', T('أنثى', 'Female', 'Fille', 'Chica', 'Rapariga')]], 'gender', true);
    body.appendChild(el('h3', 'mw-h', '🏫 ' + T('منهج الدولة واللغة والمدرسة', 'Country curriculum, language and school', 'Programme du pays, langue et école', 'Currículo del país, idioma y colegio', 'Currículo do país, idioma e escola')));
    if (d.age != null) body.appendChild(placeBlock(d, repaint)); else body.appendChild(el('p', 'mw-hint', T('اختر العمر أولًا، ثم الدولة والمدرسة.', 'Pick the age first, then the country and school.', "Choisis d'abord l'âge, puis le pays et l'école.", 'Elige primero la edad y luego el país y el colegio.', 'Escolhe primeiro a idade e depois o país e a escola.')));
    f = sec('👪 ' + T('العائلة والمدرسة', 'Family and school', 'Famille et école', 'Familia y colegio', 'Família e escola'));
    field(f, T('اسم الأب', "Father's name", 'Nom du père', 'Nombre del padre', 'Nome do pai'), 'father');
    field(f, T('اسم الأم', "Mother's name", 'Nom de la mère', 'Nombre de la madre', 'Nome da mãe'), 'mother');
    field(f, T('رقم واتساب ولي الأمر (لإرسال التقرير الأسبوعي)', "Parent's WhatsApp number (for the weekly report)", 'WhatsApp du parent (rapport hebdomadaire)', 'WhatsApp del padre o la madre (informe semanal)', 'WhatsApp do encarregado (relatório semanal)'), 'parentPhone', '+20 10 1234 5678'); { const pi = f.lastChild && f.lastChild.querySelector('input'); if (pi) { pi.type = 'tel'; pi.dir = 'ltr'; pi.inputMode = 'tel'; } }
    { // Walid 2026-12-21: up to 5 maths teachers, each with the subject he teaches, chosen from the subjects of the student's own year
      const a = advOf(d), sy = a.sys === 'exp' || a.sys === 'azhar' || a.sys === 'nat' ? 'gov' : a.sys;
      const key = sy === 'gov' ? (a.eg && /^(kg|p\d)/.test(a.eg) ? a.eg : ['prep1', 'prep2', 'prep3', 'sec1', 'sec2', 'sec3'][a.grade] || a.eg || '') : '';
      const SUBJ = /^(kg|p\d)/.test(key) ? [['الرياضيات', 'Mathematics']]
        : /^prep/.test(key) ? [['الجبر والإحصاء', 'Algebra and statistics'], ['الهندسة', 'Geometry']]
        : key === 'sec1' ? [['الجبر والمصفوفات', 'Algebra and matrices'], ['حساب المثلثات', 'Trigonometry'], ['الهندسة التحليلية', 'Analytic geometry'], ['الهندسة (التشابه والتناسب)', 'Geometry (similarity)']]
        : key === 'sec2' ? [['الجبر والدوال', 'Algebra and functions'], ['حساب المثلثات', 'Trigonometry'], ['التفاضل والتكامل', 'Calculus'], ['الاستاتيكا', 'Statics'], ['الديناميكا', 'Dynamics'], ['الهندسة والقياس', 'Geometry and measurement']]
        : key === 'sec3' ? [['الجبر والهندسة الفراغية', 'Algebra and solid geometry'], ['التفاضل والتكامل', 'Calculus'], ['الاستاتيكا', 'Statics'], ['الديناميكا', 'Dynamics'], ['الإحصاء', 'Statistics']]
        : [['الرياضيات', 'Mathematics'], ['الجبر', 'Algebra'], ['الهندسة', 'Geometry'], ['حساب المثلثات', 'Trigonometry'], ['الإحصاء والاحتمال', 'Statistics and probability'], ['التفاضل والتكامل', 'Calculus']];
      if (!Array.isArray(d.teachers)) d.teachers = d.teacher ? [{ n: d.teacher, s: SUBJ.length === 1 ? SUBJ[0][0] : '' }] : [{ n: '', s: SUBJ.length === 1 ? SUBJ[0][0] : '' }];
      if (!d.teachers.length) d.teachers.push({ n: '', s: '' });
      const sync = () => { const t0 = d.teachers.find(t => t.n); d.teacher = t0 ? t0.n : ''; };
      const w = el('div', 'mw-field mw-teach'); w.appendChild(el('span', '', T('معلّمو الرياضيات', 'Maths teachers', 'Professeurs de maths', 'Profesores de matemáticas', 'Professores de matemática')));
      d.teachers.forEach((t, i) => {
        const row = el('div', 'mw-trow');
        const inp = el('input'); inp.type = 'text'; inp.maxLength = 40; inp.value = t.n || ''; inp.placeholder = T('اسم المعلّم', "Teacher's name", 'Nom du professeur', 'Nombre del profesor', 'Nome do professor'); inp.oninput = () => { t.n = inp.value.trim(); sync(); };
        const sel = el('select', 'mw-select mw-tsub'); const o0 = new Option(T('المادة', 'Subject', 'Matière', 'Materia', 'Disciplina'), ''); o0.disabled = true; sel.appendChild(o0);
        SUBJ.forEach(([ar, en]) => sel.appendChild(new Option(T(ar, en), ar))); if (t.s && !SUBJ.some(x => x[0] === t.s)) sel.appendChild(new Option(t.s, t.s)); sel.value = t.s || ''; sel.onchange = () => { t.s = sel.value; };
        row.append(inp, sel);
        if (d.teachers.length > 1) row.appendChild(btn('mw-tdel', '✕', () => { d.teachers.splice(i, 1); sync(); repaint(); }));
        w.appendChild(row);
      });
      if (d.teachers.length < 5) w.appendChild(btn('mw-tadd', '＋ ' + T('إضافة معلّم', 'Add a teacher', 'Ajouter un professeur', 'Añadir profesor', 'Adicionar professor'), () => { d.teachers.push({ n: '', s: '' }); repaint(); }));
      if (!a.sys) w.appendChild(el('small', 'mw-hint', T('اختر الدولة والسنة الدراسية أولًا لتظهر مواد سنتك.', 'Choose the country and school year first to see your subjects.', "Choisis d'abord le pays et l'année.", 'Elige primero el país y el curso.', 'Escolhe primeiro o país e o ano.')));
      f.appendChild(w);
    }
    f.appendChild(cityField(d, repaint));
    // a new profile shows the same short form as the first one: the family details are optional and folded away
    if (isNew) { const more = el('details', 'mw-more'); const h = f.previousElementSibling; more.appendChild(el('summary', '', '＋ ' + T('بيانات إضافية (اختيارية)', 'More details (optional)', 'Plus de détails (facultatif)', 'Más datos (opcional)', 'Mais dados (opcional)'))); if (d._more) more.open = true; more.ontoggle = () => { d._more = more.open; }; body.insertBefore(more, h); more.append(h, f); }
    const save = btn('mw-btn mw-save', '✓ ' + T('حفظ', 'Save', 'Enregistrer', 'Guardar', 'Guardar'), () => {
      if (save.disabled || save.classList.contains('saved')) return; save.classList.add('saved'); save.textContent = '✓ ' + T('تم الحفظ', 'Saved', 'Enregistré', 'Guardado', 'Guardado'); window.Sound && Sound.success && Sound.success(); setTimeout(doSave, 750); });
    const doSave = () => { const q = Object.assign({}, d); delete q._for; delete q._keep; delete q._keep0; delete q._more; q.name = (q.name || '').slice(0, 24); if (ccOf(q)) q.placed = 1; if (!q.lang) q.lang = App.lang;
      let target = p; if (target) { Object.keys(target).forEach(k => delete target[k]); Object.assign(target, q); } else { target = q; this.profiles.push(target); }
      saveProfiles(); this._pd = null;
      if (isNew) return this.usePlayer(target); if (this._pfFrom === 'profile') { this.profile = target; return this.showProfile(); } this.showProfiles();
    };
    const ok = () => { save.disabled = !(d.name && d.age != null && d.gender); };
    body.appendChild(save); ok();
    body.appendChild(el('p', 'mw-foot', T('* مطلوب. تبقى هذه البيانات على الجهاز فقط 🔒', '* required. This information stays on this device only 🔒', '* obligatoire. Tout reste sur cet appareil 🔒', '* obligatorio. Todo se queda en este dispositivo 🔒', '* obrigatório. Tudo fica neste dispositivo 🔒')));
    if (!isNew) body.appendChild(btn('mw-btn danger', '🗑 ' + T('حذف هذا الملف الشخصي', 'Delete this profile', 'Supprimer ce profil', 'Borrar este perfil', 'Apagar este perfil'), e => { const b = e.currentTarget; if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = '⚠ ' + T('اضغط مرة أخرى للتأكيد: سيُحذف الملف الشخصي', 'Tap again to confirm: this profile will be deleted', 'Touche encore pour confirmer : ce profil sera supprimé', 'Toca otra vez para confirmar: se borrará este perfil', 'Toca novamente para confirmar: este perfil será apagado'); return; } this.profiles = this.profiles.filter(x => x !== p); if (this.profile === p) this.profile = null; saveProfiles(); this._pd = null; this.showProfiles(); }));
    this.show('pform'); if (keepY) { scr.scrollTop = keepY[0]; body.scrollTop = keepY[1]; window.scrollTo(0, keepY[2]); } else { scr.scrollTop = 0; window.scrollTo(0, 0); }
  };

  // American or British English: what the profile picked, else the way of the pupil's own international system, also for English solutions in an Arabic app
  const spelling = p => { const school = (window.MWCur() || {}).c, intl = /^(us|cie|edx)$/.test(school); if (p.lang === 'en' || intl) EnVar.set(p.enVar || (school === 'us' ? 'us' : EnVar.of(p))); };
  // ---------- 3. after picking: the home screen of the tier
  App.usePlayer = function (p) { this.tell('switch', p); takePlayer.call(this, p); this.tell('player', p); };
  function takePlayer(p) {
    this.profile = p; this.age = p.age; window.Sound && Sound.digit(p.age % 10); this.resetCalc && this.resetCalc();
    const was = EnVar.us; spelling(p); const evCh = p.lang === 'en' && was !== EnVar.us;
    if ((p.lang && p.lang !== App.lang) || evCh) { App.lang = p.lang || App.lang; store.set('lang', App.lang); App.putWords(); }
    if (!p.placed) return this.showPlace();
    this.showHome();
  }
  App.showHome = function () {
    const p = this.profile; if (!p) return this.showProfiles();
    home.innerHTML = ''; home.className = 'screen mw-screen ' + (isStudent(p) ? 'stu' : 'kid');
    const s = stats(p), lv = level(s.xp), st = streak(s), i = App.profiles.indexOf(p), sc = schoolOf(p);
    const head = el('header', 'mw-head');
    const who = btn('mw-who', '', () => this.showProfile()); who.appendChild(avatar(p, 'sm'));
    const wt = el('div', ''); wt.append(el('small', '', greet()), el('b', '', nameOf(p, i)), el('em', 'mw-who-l', '👤 ' + T('الملف الشخصي', 'Profile', 'Profil', 'Perfil', 'Perfil') + ' ›')); who.appendChild(wt);
    const sw = btn('mw-ic', '', () => this.showProfiles()); sw.appendChild(icon('swap')); const ge = btn('mw-ic mw-gear', '', () => this.showSettings()); ge.appendChild(icon('gear')); head.append(who); if (window.MWSearch) head.appendChild(MWSearch.button()); head.append(sw, ge);
    home.appendChild(head);
    const ssn = window.MWSeason && MWSeason.current(); if (ssn && ssn.garland) home.insertBefore(MWSeason.garland(), head); if (ssn && ssn.garland && MWSeason.trees) home.appendChild(MWSeason.trees());
    const body = el('main', 'mw-body'); home.appendChild(body); holdNote(p, body);
    if (window.MWSearch) { // 🔍 one search for the whole app (Walid 2026-12-16): a big field at the top of Home
      const sb = btn('mw-gsbar', '', () => MWSearch.open('')); const si = MWSearch.button(); si.className = 'mw-gsbar-ic'; si.onclick = null; si.tabIndex = -1;
      sb.append(si, el('span', 'mw-gsbar-t', isStudent(p) ? T('ابحث عن درس، أو قانون، أو أداة، أو لعبة…', 'Search a lesson, a rule, a tool, a game…', 'Cherche une leçon, un outil, un jeu…', 'Busca una lección, una herramienta, un juego…', 'Pesquisa uma lição, ferramenta, jogo…') : T('ابحث عن أداة أو لعبة…', 'Search a tool or a game…', 'Cherche un outil ou un jeu…', 'Busca una herramienta o un juego…', 'Pesquisa uma ferramenta ou jogo…')), MWNew.badge('gsearch'));
      body.appendChild(sb);
    }
    const schB = btn('mw-schchip' + (p.schoolName ? '' : ' empty'), '🏫 ' + (p.schoolName || T('اختر مدرستك', 'Choose your school', 'Choisis ton école', 'Elige tu colegio', 'Escolhe a tua escola')), () => { this.showProfile(); setTimeout(() => { const h = $('mw-school-sec'); if (h) h.scrollIntoView({ block: 'start' }); }, 60); }); body.appendChild(schB);
    const go = fn => () => { window.Sound && Sound.unlock(); fn(); };
    const adv = (tab, after) => { const f = go(() => { App.homeReturn = true; Adv.open(tab); if (after) after(); }); f.tab = tab; return f; };
    const solver = (photo) => go(() => { App.solverReturn = 'home'; App.openSolver(''); if (photo && window.Solver) Solver.pickPhoto(); });
    { // the star of the app (Walid): photograph any problem → step-by-step solution
      const snap = btn('mw-snap', '', solver(true)); const ic = el('span', 'mw-snap-ic'); ic.appendChild(icon('camera'));
      const tx = el('div', 'mw-snap-t'); const ai = el('em', 'mw-ai'); ai.append(el('i', '', '✨ ' + T('AI', 'AI', 'IA', 'IA', 'IA'))); tx.append(ai, el('b', '', T('صوّر المسألة', 'Snap a problem', 'Photographie un problème', 'Fotografía un problema', 'Fotografa um problema')), el('small', '', T('واحصل على الحل خطوة بخطوة', 'Get the step-by-step solution', 'Obtiens la solution étape par étape', 'Obtén la solución paso a paso', 'Obtém a resolução passo a passo')));
      snap.append(ic, tx); body.appendChild(snap);
      // two clear ways to give a problem without a camera: type it, or write it on the whiteboard
      const duo = el('div', 'mw-duo');
      const w1 = btn('mw-duo-b', '', solver(false)); w1.append(icon('steps', 'mw-duo-ic'), el('b', '', T('اكتب المسألة', 'Type a problem', 'Écris un problème', 'Escribe un problema', 'Escreve um problema')), el('small', '', T('بلوحة المفاتيح', 'With the keyboard', 'Au clavier', 'Con el teclado', 'Com o teclado')));
      const w2 = btn('mw-duo-b', '', go(() => { App.solverReturn = 'home'; App.openSolver(''); Solver.openBoard(); })); w2.append(icon('board', 'mw-duo-ic'), el('b', '', T('السبورة', 'Whiteboard', 'Tableau', 'Pizarra', 'Quadro')), el('small', '', T('اكتب بإصبعك أو بالقلم', 'Finger or pen', 'Doigt ou stylet', 'Dedo o lápiz', 'Dedo ou caneta')));
      duo.append(w1, w2); body.appendChild(duo);
    }
    if (isStudent(p)) {
      { // 🧰 tools (Walid 2026-12-16): calculators, ruler, converters and more, one tap from Home
        const tl = btn('mw-cur mw-tools', '', go(() => window.MWTools && MWTools.open())); const ti = el('span', 'mw-cur-ic'); ti.appendChild(icon('calc'));
        const tt = el('div', 'mw-cur-t'); tt.append(el('b', '', T('الأدوات', 'Tools', 'Outils', 'Herramientas', 'Ferramentas')), MWNew.badge('tools'), el('small', '', T('3 آلات حاسبة، ومسطرة ومنقلة، وتحويل العملات والوحدات، ورسم الدوال', '3 calculators, ruler, protractor, currency and unit converters, graphs', '3 calculatrices, règle, rapporteur, devises, unités, graphes', '3 calculadoras, regla, transportador, divisas, unidades, gráficas', '3 calculadoras, régua, transferidor, moedas, unidades, gráficos')));
        tl.append(ti, tt, el('span', 'mw-cur-go', App.lang === 'ar' ? '‹' : '›')); body.appendChild(tl);
      }
      { // 🎮 break time (Walid 2026-12-16): games, 20 minutes a day per profile
        const gm = btn('mw-cur mw-games', '', go(() => window.MWGames && MWGames.open())); const gi = el('span', 'mw-cur-ic', '🎮');
        const gl = window.MWGames ? Math.ceil(MWGames.left() / 60) : 20, gla = gl <= 0 ? 'انتهى وقت اليوم' : 'متبقٍّ اليوم ' + (gl === 1 ? 'دقيقة واحدة' : gl === 2 ? 'دقيقتان' : gl <= 10 ? gl + ' دقائق' : gl + ' دقيقةً');
        const gt = el('div', 'mw-cur-t'); gt.append(el('b', '', T('استراحة', 'Break time', 'Pause', 'Descanso', 'Pausa')), MWNew.badge(['games', 'g_chess', 'g_ls'].find(k => MWNew.on(k))), el('small', '', T('الشطرنج بقطع منحوتة واقعية، وإكس أو، وأربعة في صف، والداما، وليدو، والسلّم والثعبان بالأبعاد الثلاثية، وألغاز رياضية · ' + gla, '3D Chess with sculpted pieces, X-O, Four in a row, Draughts, Ludo, Snakes and ladders and maths puzzles · ' + gl + ' min left today', 'Jeux 3D et énigmes · ' + gl + ' min', 'Juegos 3D y acertijos · ' + gl + ' min', 'Jogos 3D e enigmas · ' + gl + ' min')));
        gm.append(gi, gt, el('span', 'mw-cur-go', App.lang === 'ar' ? '‹' : '›')); body.appendChild(gm);
      }
      { // the curriculum (Walid 2026-12-21): two blocks side by side: his own year (highlighted) + every year of his registered country
        const a0 = advOf(p), own = a0.sys ? (['exp', 'azhar', 'nat'].includes(a0.sys) ? 'gov' : a0.sys) : null;
        const CN = { xe: ['المدارس الدولية في مصر', 'international schools in Egypt', 'les écoles internationales en Égypte', 'los colegios internacionales en Egipto', 'as escolas internacionais no Egito'], gov: ['مصر', 'Egypt', 'Égypte', 'Egipto', 'Egito'], sa: ['السعودية', 'Saudi Arabia', 'Arabie saoudite', 'Arabia Saudí', 'Arábia Saudita'], kw: ['الكويت', 'Kuwait', 'Koweït', 'Kuwait', 'Kuwait'], ae: ['الإمارات', 'the UAE', 'Émirats arabes unis', 'Emiratos Árabes Unidos', 'Emirados Árabes Unidos'], qa: ['قطر', 'Qatar', 'Qatar', 'Catar', 'Catar'], ib: ['IB', 'IB', 'IB', 'IB', 'IB'], igcse: ['بريطانيا', 'the UK', 'Royaume-Uni', 'Reino Unido', 'Reino Unido'], us: ['الولايات المتحدة', 'the USA', 'États-Unis', 'EE. UU.', 'EUA'], fr: ['فرنسا', 'France', 'France', 'Francia', 'França'], es: ['إسبانيا', 'Spain', 'Espagne', 'España', 'Espanha'], pt: ['البرتغال', 'Portugal', 'Portugal', 'Portugal', 'Portugal'] }[own];
        const gname = yearLabel(a0);
        const openCur = mode => go(() => { App.homeReturn = true; Adv.curMode = mode; Adv.egKey = null; Adv.cOpen = null; Adv.cKey = null; if (mode === 'all') MWNew.seen('allyrs'); Adv.open('learn'); });
        if (CN && gname) {
          body.appendChild(el('h3', 'mw-cur2-h', T('المناهج', 'Curricula', 'Programmes', 'Temarios', 'Programas')));
          const two = el('div', 'mw-cur2');
          const c1 = btn('mw-cur mw-cur-sm', '', openCur('mine')); const i1 = el('span', 'mw-cur-ic'); i1.appendChild(icon('book'));
          const t1 = el('div', 'mw-cur-t'); t1.append(el('em', '', '★ ' + T('سنتك الدراسية', 'Your school year', 'Ton année', 'Tu curso', 'O teu ano')), el('b', '', gname), el('small', '', T('كل المواد والوحدات والدروس', 'Every subject, unit and lesson', 'Matières, unités et leçons', 'Materias, unidades y lecciones', 'Disciplinas, unidades e lições')));
          c1.append(i1, t1); two.appendChild(c1);
          const c2 = btn('mw-cur mw-cur-sm mw-cur-all', '', openCur('all')); const i2 = el('span', 'mw-cur-ic', '📚');
          const t2 = el('div', 'mw-cur-t'); t2.append(MWNew.badge('allyrs'), el('b', '', T('كل مناهج ' + CN[0], 'All of ' + CN[1], 'Tout ' + CN[2], 'Todo ' + CN[3], 'Tudo ' + CN[4])), el('small', '', T('جميع السنوات الدراسية، من أولها إلى آخرها', 'Every school year, first to last', 'Toutes les années', 'Todos los cursos', 'Todos os anos')));
          c2.append(i2, t2); two.appendChild(c2); body.appendChild(two);
        } else {
          const cur = btn('mw-cur', '', openCur('mine')); const ci = el('span', 'mw-cur-ic'); ci.appendChild(icon('book'));
          const ct = el('div', 'mw-cur-t'); ct.append(el('b', '', T('المناهج', 'Curricula', 'Programmes', 'Temarios', 'Programas')), el('small', '', T('اختر منهج دولتك وسنتك الدراسية', 'Choose your country and school year', 'Choisis ton pays et ton année', 'Elige tu país y tu curso', 'Escolhe o teu país e o teu ano')));
          cur.append(ci, ct, el('span', 'mw-cur-go', App.lang === 'ar' ? '‹' : '›')); body.appendChild(cur);
        }
      }
      { // the exams: model exams and mock exams, as clear as the curriculum card
        const ex = btn('mw-cur mw-exm', '', adv('exam')); const xi = el('span', 'mw-cur-ic'); xi.appendChild(icon('exam'));
        const xt = el('div', 'mw-cur-t'); xt.append(el('b', '', T('الامتحانات', 'Exams', 'Examens', 'Exámenes', 'Exames')), el('small', '', T('نماذج امتحانات وامتحان تجريبي بالوقت', 'Model papers and timed mock exams', 'Sujets types et examens blancs chronométrés', 'Modelos de examen y simulacros con tiempo', 'Modelos de exame e simulados com tempo')));
        ex.append(xi, xt, el('span', 'mw-cur-go', App.lang === 'ar' ? '‹' : '›')); body.appendChild(ex);
      }
      { // Walid 2026-12-16: the new study helpers, one tap from Home
        const qs = el('div', 'mw-quick');
        [['📲', T('تقرير ولي الأمر', 'Parent report', 'Rapport parent', 'Informe padres', 'Relatório pais'), () => { App.homeReturn = true; Adv.open('me'); setTimeout(() => Adv.sendParent(), 60); }, 'report'],
         ['📕', T('بنك أخطائي', 'Mistakes bank', 'Mes erreurs', 'Mis errores', 'Os meus erros'), adv('mist'), 'mist'],
         ['🗓', T('خطة المذاكرة', 'Study plan', 'Plan', 'Plan', 'Plano'), adv('plan'), 'plan'],
         ['⚔️', T('المبارزة', 'Duel', 'Duel', 'Duelo', 'Duelo'), adv('duel'), 'duel']].filter(x => !hideLow(x[2])).forEach(([ic, t, on, k]) => { const b = btn('mw-qb', '', go(() => { MWNew.seen(k); on(); })); b.append(el('span', '', ic), el('b', '', t), MWNew.badge(k)); qs.appendChild(b); });
        body.appendChild(qs);
      }
      { // weekly reminder: the report goes to the parent's WhatsApp once a week
        let last = null; try { last = localStorage.getItem('mwk.repsent.' + p.id); } catch (e) {}
        const due = p.parentPhone && (!last || (Date.now() - new Date(last + 'T12:00').getTime()) / 864e5 >= 7);
        if (due) { const r = btn('mw-repdue', '', go(() => { App.homeReturn = true; Adv.open('me'); setTimeout(() => Adv.report(), 60); })); r.append(el('b', '', '📲 ' + T('حان موعد تقرير الأسبوع', "This week's report is ready", 'Le rapport de la semaine est prêt', 'El informe de la semana está listo', 'O relatório da semana está pronto')), el('small', '', T('أرسله إلى ولي الأمر على واتساب', 'Send it to the parent on WhatsApp', 'Envoie-le au parent sur WhatsApp', 'Envíalo a los padres por WhatsApp', 'Envia-o ao encarregado pelo WhatsApp'))); body.appendChild(r); }
      }
      const hero = el('div', 'mw-stat');
      const ring = el('div', 'mw-ring'); const lo = 40 * (lv - 1) ** 2, hi = 40 * lv ** 2; ring.style.setProperty('--p', Math.round((s.xp - lo) / (hi - lo) * 100)); ring.append(el('b', '', String(lv)), el('small', '', T('مستوى', 'level', 'niveau', 'nivel', 'nível')));
      const meta = el('div', 'mw-stat-m');
      meta.append(el('b', '', yearLabel(advOf(p)) || nameOf(p, i)), el('small', '', `${s.xp} XP · ${s.solved} ${T('مسألة', 'problems', 'problèmes', 'problemas', 'problemas')}${s.correct + s.wrong ? ' · ' + Math.round(s.correct / (s.correct + s.wrong) * 100) + '% ' + T('دقة', 'accuracy', 'précision', 'precisión', 'precisão') : ''}`));
      const dc = btn('mw-daily', '', adv('daily')); const done = ((s.daily || {})[new Date().toISOString().slice(0, 10)] || {}).done;
      const fl = el('span', 'mw-fire'); fl.append(icon('fire'), document.createTextNode(String(st))); dc.append(fl, el('b', '', done ? T('أنهيت تحدي اليوم ✓', "Today's challenge complete ✓", "Défi du jour terminé ✓", "Reto de hoy completado ✓", "Desafio de hoje concluído ✓") : T('تحدي اليوم: 3 مسائل', "Today's challenge: 3 problems", "Défi du jour : 3 problèmes", "Reto de hoy: 3 problemas", "Desafio de hoje: 3 problemas")));
      const art = el('div', 'mw-stat-art'); const lowY = isLowYear(advOf(p)); /* a KG/primary year: the daily challenge is built from upper-year topics, so it is not offered */ hero.append(art, ring, meta); if (!lowY) hero.appendChild(dc); body.appendChild(hero);
      if (this._home3d) { try { this._home3d.stop(); } catch (e) {} this._home3d = null; }
      if (ssn && ssn.ornament) { hero.classList.add('ms-snowy'); art.appendChild(MWSeason.ornament(50)); } else art.appendChild(el('i', 'mw-orb'));
      if (ssn && ssn.chal && !lowY) { // 12 problems in 12 days: one day counts when that day's challenge is done
        const from = MWSeason.startOf(ssn), days = Object.keys(s.daily || {}).filter(k => (s.daily[k] || {}).done && new Date(k + 'T12:00') >= from).length;
        const ch = btn('ms-chal', '', adv('daily')); ch.append(el('b', '', MWSeason.text(ssn.chal)), el('span', '', Math.min(days, 12) + '/12')); hero.appendChild(ch);
      }
      body.appendChild(el('h3', 'mw-h', T('أدوات أخرى', 'More tools', 'Autres outils', 'Más herramientas', 'Mais ferramentas')));
      tiles(body, [
        ['steps', T('الحل بالخطوات', 'Step-by-step', 'Étape par étape', 'Paso a paso', 'Passo a passo'), T('اكتب أي مسألة', 'Type any problem', 'Écris n\'importe quel problème', 'Escribe cualquier problema', 'Escreve qualquer problema'), solver(false), 'a'],
        ['check', T('صحّح واجبي', 'Check my homework', 'Corriger mes devoirs', 'Corregir mis deberes', 'Corrigir os trabalhos de casa'), T('الصواب والخطأ في كل مسألة', 'Right or wrong for each problem', 'Juste ou faux pour chaque problème', 'Bien o mal en cada problema', 'Certo ou errado em cada problema'), adv('homework', () => Adv.homeworkPick()), 'c'],
        ['history', T('السجل', 'History', 'Historique', 'Historial', 'Histórico'), T('كل المسائل السابقة', 'All past problems', 'Tous les anciens problèmes', 'Todos los problemas anteriores', 'Todos os problemas anteriores'), go(() => { App.solverReturn = 'home'; App.openSolver(''); Solver.showHistory(); }), 'd']]);
      body.appendChild(el('h3', 'mw-h', T('ذاكِر وتمرّن', 'Study', 'Étudier', 'Estudiar', 'Estudar')));
      tiles(body, [
        ['target', T('تمرّن', 'Practice', 'Exercices', 'Práctica', 'Praticar'), T('مسائل على نمط الامتحان', 'Exam-style problems', 'Problèmes type examen', 'Problemas tipo examen', 'Problemas tipo exame'), adv('practice'), 'g'],
        ['timer', T('امتحان تجريبي', 'Mock exam', 'Examen blanc', 'Simulacro de examen', 'Exame simulado'), T('10 أسئلة في 20 دقيقة', '10 questions, 20 min', '10 questions, 20 min', '10 preguntas, 20 min', '10 perguntas, 20 min'), adv('exam'), 'h'],
        ['pi', T('القوانين', 'Formulas', 'Formules', 'Fórmulas', 'Fórmulas'), T('بطاقات المراجعة', 'Flashcards', 'Fiches', 'Tarjetas', 'Cartões'), adv('cards'), 'i'],
        ['cube', T('الواقع المعزز', 'AR', 'RA', 'RA', 'RA'), T('المجسمات أمامك', 'Solids in your room', 'Les solides dans ta chambre', 'Los cuerpos en tu habitación', 'Sólidos no teu quarto'), go(() => openAR({ kind: 'solid' })), 'j'],
        ['focus', T('وضع التركيز', 'Focus mode', 'Mode concentration', 'Modo concentración', 'Modo foco'), T('مؤقّت المذاكرة', 'Study timer', 'Minuteur d\'étude', 'Temporizador de estudio', 'Temporizador de estudo'), adv('practice', () => Adv.focusMenu()), 'k'],
        ['chart', T('مستواي', 'My progress', 'Mes progrès', 'Mi progreso', 'O meu progresso'), T('نقاطك وترتيبك', 'XP and ranking', 'XP et classement', 'XP y clasificación', 'XP e classificação'), adv('me'), 'l'],
        ['history', T('بنك أخطائي', 'Mistakes bank', 'Banque d\'erreurs', 'Banco de errores', 'Banco de erros'), T('أخطاؤك حتى تتقنها', 'Your mistakes until mastered', 'Tes erreurs jusqu\'à maîtrise', 'Tus errores hasta dominarlos', 'Os teus erros até dominares'), adv('mist'), 'c'],
        ['timer', T('خطة المذاكرة', 'Study plan', 'Plan de révision', 'Plan de estudio', 'Plano de estudo'), T('الدروس موزّعة حتى الامتحان', 'Lessons spread to the exam', 'Leçons réparties jusqu\'à l\'examen', 'Lecciones repartidas hasta el examen', 'Lições distribuídas até ao exame'), adv('plan'), 'd'],
        ['target', T('المبارزة', 'Duel', 'Duel', 'Duelo', 'Duelo'), T('تحدَّ صديقك على واتساب', 'Challenge a friend on WhatsApp', 'Défie un ami sur WhatsApp', 'Reta a un amigo por WhatsApp', 'Desafia um amigo no WhatsApp'), adv('duel'), 'e']]);
    } else {
      const hero = el('div', 'mw-kid-hero'); hero.append(el('small', '', T(`${s.solved} مسألة محلولة`, `${s.solved} problems solved`, `${s.solved} problèmes résolus`, `${s.solved} problemas resueltos`, `${s.solved} problemas resolvidos`)), el('b', '', T(`هيا نتعلّم يا ${nameOf(p, i)}`, `Let's learn, ${nameOf(p, i)}`, `Apprenons, ${nameOf(p, i)}`, `Vamos a aprender, ${nameOf(p, i)}`, `Vamos aprender, ${nameOf(p, i)}`)));
      body.appendChild(hero);
      tiles(body, [
        ['book', T('دروسي', 'My lessons', 'Mes leçons', 'Mis lecciones', 'As minhas lições'), (ccOf(p) === 'eg' && advOf(p).sys !== 'xe' ? T('من KG إلى السنة 6', 'KG to Year 6', 'De la maternelle à la 6e', 'De infantil a 6.º', 'Do pré-escolar ao 6.º ano') : C_OF[advOf(p).sys] || advOf(p).sys === 'xe' ? (advOf(p).ck && yearLabel(advOf(p))) || T('دروس سنتك الدراسية', 'Your school year\'s lessons', 'Les leçons de ton année', 'Las lecciones de tu curso', 'As lições do teu ano') : T('من السنة 1 إلى 6', 'Years 1 to 6', 'Du CP au CM2 et 6e', 'De 1º a 6º', 'Do 1.º ao 6.º ano')), go(() => App.kidLearn()), 'f', true],
        ['story', T('الحكايات', 'Stories', 'Histoires', 'Historias', 'Histórias'), T('شاهد الحساب يحدث أمامك', 'Watch the maths happen', 'Regarde les maths se passer', 'Mira cómo ocurren las mates', 'Vê a matemática acontecer'), go(() => { const x = 1 + ((Math.random() * 5) | 0), y = 1 + ((Math.random() * 4) | 0); App.openFarm('+', x, y); }), 'g', true],
        ['apple', T('عدّ التفاح', 'Count apples', 'Compter les pommes', 'Contar manzanas', 'Contar maçãs'), T('بالكاميرا أمامك', 'With the camera', 'Avec la caméra', 'Con la cámara', 'Com a câmara'), go(() => openAR({ kind: 'apples' })), 'c', true],
        ['pizza', T('الكسور', 'Fractions', 'Fractions', 'Fracciones', 'Frações'), T('بيتزا مقسّمة', 'Pizza slices', 'Parts de pizza', 'Porciones de pizza', 'Fatias de pizza'), go(() => openAR({ kind: 'pizza' })), 'b', true],
        ['calc', T('الأدوات', 'Tools', 'Outils', 'Herramientas', 'Ferramentas'), T('آلة حاسبة ومسطرة وجدول الضرب', 'Calculator, ruler, times tables', 'Calculatrice, règle, tables', 'Calculadora, regla, tablas', 'Calculadora, régua, tabuada'), go(() => window.MWTools && MWTools.open()), 'a', true, 'tools'],
        ['game', T('استراحة', 'Break time', 'Pause', 'Descanso', 'Pausa'), T('ألعاب وألغاز، عشرون دقيقة في اليوم', 'Games and puzzles, 20 minutes a day', 'Jeux, 20 min par jour', 'Juegos, 20 min al día', 'Jogos, 20 min por dia'), go(() => window.MWGames && MWGames.open()), 'b', true, 'games'],
        ['steps', T('الحل بالخطوات', 'Step-by-step', 'Étape par étape', 'Paso a paso', 'Passo a passo'), T('اكتب المسألة', 'Type a problem', 'Écris un problème', 'Escribe un problema', 'Escreve um problema'), solver(false), 'e', true],
        ['history', T('السجل', 'History', 'Historique', 'Historial', 'Histórico'), T('المسائل السابقة', 'Past problems', 'Anciens problèmes', 'Problemas anteriores', 'Problemas anteriores'), go(() => { App.solverReturn = 'home'; App.openSolver(''); Solver.showHistory(); }), 'd', true]]);
    }
    this.show('home');
  };

  // kids' «دروسي»: Egypt KG/primary = the kids' lesson pages; countries with full curricula (and a kid placed in an upper year) = the curriculum screen on the profile's own year
  App.kidLearn = function () {
    const p = this.profile; if (!p) return; const a = advOf(p), cc = ccOf(p), sys = a.sys || (COUNTRIES.find(c => c[0] === cc) || COUNTRIES[0])[1];
    if (!window.Adv || !Adv.CURR || !hasYears(sys)) return this.kidLessons();
    const run = () => {
      const L = yearList(sys, p); if (!L || !L.length) return this.kidLessons(); const y = yearOf(p, sys, L);
      if (isEgSys(sys) && y.key) return this.kidLessons(/^kg/.test(y.key) ? y.key : +y.key.slice(1));
      const c = advOf(p); if (!c.school || c.sys !== sys || (y.key ? c.ck !== y.key : (c.ck || c.grade !== y.grade))) pickYear(p, sys, y, true);
      App.homeReturn = true; if (this.screen === 'adv') stashAdv(); Adv.curMode = 'mine'; Adv.egKey = null; Adv.cOpen = null; Adv.cKey = null; Adv.browse = null; Adv.browseGrade = null; openAdvGroup('learn', 'learn');
    };
    if (C_OF[sys] && !(window.MWK_LESSONS_C_INDEX || {})[C_OF[sys]]) Adv.loadCIdx(C_OF[sys]).then(run); else run();
  };
  // ---------- kids: primary lessons (years 1-6) from lessons/<sys>.js, with the 3D sims
  App.kidLessons = function (year, id) { kidPage.call(this, year, id); this.tell('kidLessons', year, id); };
  function kidPage(year, id) {
    const p = this.profile || {}, sys = (COUNTRIES.find(c => c[0] === ccOf(p)) || COUNTRIES[0])[1];
    let ov = document.querySelector('.kl-ov'); if (!ov) { ov = el('div', 'kl-ov'); document.body.appendChild(ov); }
    { const ob = ov.querySelector('.kl-body'); App._klY = App._klY || {}; if (ob && !App._klIn) App._klY[String(App._klYear)] = ob.scrollTop; App._klIn = !!id; }
    ov.dir = App.lang === 'ar' ? 'rtl' : 'ltr'; ov.innerHTML = '';
    const close = () => ov.remove();
    const head = el('header', 'mw-head'); head.append(btn('mw-ic', App.lang === 'ar' ? '›' : '‹', () => id ? App.kidLessons(year) : close()), el('b', 'mw-title', T('دروسي', 'My lessons', 'Mes leçons', 'Mis lecciones', 'As minhas lições')), el('span', 'mw-ic ghost', '')); ov.appendChild(head);
    const body = el('div', 'kl-body'); ov.appendChild(body);
    year = year || (ccOf(p) === 'eg' && (p.age || 8) <= 5 ? ((p.age || 8) <= 4 ? 'kg1' : 'kg2') : Math.max(1, Math.min(6, (p.age || 8) - 5)));
    body.appendChild(el('p', 'kl-load', '…'));
    if (ccOf(p) === 'eg') { kidPageEg(ov, body, close, year, id); if (id) App.tell('kidLesson', body, year, id); return; }
    window.Adv.loadLessons(sys).then(D => {
      body.innerHTML = '';
      const P = (D && D.primary) || {};
      if (!Object.keys(P).length) { body.appendChild(el('p', 'kl-load', T('دروس بلدك قيد الإعداد.', 'Lessons for your country are on the way.', 'Les leçons de ton pays arrivent bientôt.', 'Las lecciones de tu país llegan pronto.', 'As lições do teu país estão a chegar.'))); return; }
      const cur = { gov: 'ar', fr: 'fr', es: 'es', pt: 'pt' }[sys] || 'en', X = o => window.Adv.lessonText(o, cur);
      if (id && P[year] && P[year][id]) {
        const L = P[year][id], box = el('div', 'kl-lesson'); body.appendChild(box);
        const h = el('h2', 'kl-h', X(L.title)); h.dir = 'auto'; box.appendChild(h);
        const ctx = Object.create(window.Adv);
        ctx.simOk = k => !!(window.MWSims && MWSims.has(k));
        ctx.openSim = k => window.MWSims && MWSims.open(k, { lang: window.Adv.lang4() });
        ctx.steps = q => { close(); App.solverReturn = 'home'; if (window.MWDay) MWDay.free(q); App.openSolver(q); };
        window.Adv.richLesson.call(ctx, L, sys, box);
        body.scrollTop = 0; return;
      }
      const yr = el('div', 'mw-seg wrap kl-years'); Object.keys(P).sort().forEach(y => yr.appendChild(btn(+y === +year ? 'on' : '', T('سنة ', 'Year ', 'Année ', 'Año ', 'Ano ') + y, () => App.kidLessons(+y))));
      body.appendChild(yr);
      const list = el('div', 'kl-list');
      Object.entries(P[year] || {}).forEach(([k, L], i) => { const b = btn('kl-item', '', () => App.kidLessons(year, k)); const n = el('span', 'kl-n', String(i + 1)); const t = el('b', '', X(L.title)); t.dir = 'auto'; const sims = (L.sections || []).some(s => s.sim && window.MWSims && MWSims.has(s.sim)); b.append(n, t); if (sims) b.appendChild(el('small', '', '🧊 3D')); list.appendChild(b); });
      body.appendChild(list); App._klYear = year; { const y = (App._klY || {})[String(year)]; if (y) setTimeout(() => { body.scrollTop = y; }, 0); }
    });
  };
  // Egyptian kids: the ministry primary book (lessons/eg/p<year>.js): terms → units → lessons, with the 3D sims
  function kidPageEg(ov, body, close, year, id) {
    const A = window.Adv, first = A.lang4() === 'en' ? 'en' : 'ar';
    const X = o => { const k = A._lsLang; A._lsLang = first; const t = A.lessonText(o, first); A._lsLang = k; return t; };
    const head = ov.querySelector('.mw-head .mw-ic'); if (head) head.onclick = () => id ? App.kidLessons(year) : close();
    const key = /^kg/.test(year) ? year : 'p' + year;
    A.loadEg(key).then(D => {
      if (!body.isConnected) return; body.innerHTML = '';
      const yr = el('div', 'mw-seg wrap kl-years'); ['kg1', 'kg2', 1, 2, 3, 4, 5, 6].forEach(y => yr.appendChild(btn(String(y) === String(year) ? 'on' : '', /^kg/.test(y) ? 'KG ' + y.slice(2) : T('سنة ', 'Year ', 'Année ', 'Año ', 'Ano ') + y, () => App.kidLessons(y))));
      if (!D || !Array.isArray(D.terms)) { body.appendChild(yr); body.appendChild(el('p', 'kl-load', T('دروس هذه السنة قيد الإعداد.', 'Lessons for this year are on the way.', 'Bientôt.', 'Pronto.', 'Em breve.'))); return; }
      if (id) {
        const [ti, ui, li] = String(id).split('-').map(Number), U = D.terms[ti] && D.terms[ti].units[ui], L = U && U.lessons[li];
        if (L) {
          const box = el('div', 'kl-lesson'); body.appendChild(box);
          const cr = el('small', 'kl-crumb', [X(U.name), L.no].filter(Boolean).join(' · ')); cr.dir = 'auto'; box.appendChild(cr);
          const h = el('h2', 'kl-h', X(L.title)); h.dir = 'auto'; box.appendChild(h);
          const ctx = Object.create(A);
          ctx.simOk = k => !!(window.MWSims && MWSims.has(k));
          ctx.openSim = k => window.MWSims && MWSims.open(k, { lang: A.lang4() });
          ctx.steps = q => { close(); App.solverReturn = 'home'; if (window.MWDay) MWDay.free(q); App.openSolver(q); };
          A._lsLang = first; try { A.richLesson.call(ctx, L, 'gov', box); } finally { A._lsLang = null; }
          body.scrollTop = 0; return;
        }
      }
      body.appendChild(yr);
      D.terms.forEach((t, ti) => {
        const tb = el('details', 'kl-term'); tb.open = ti === 0;
        const ts = el('summary'); const tl = el('b', '', X(t.name) || T('الفصل الدراسي ' + (ti + 1), 'Term ' + (ti + 1), 'Term ' + (ti + 1), 'Term ' + (ti + 1), 'Term ' + (ti + 1))); tl.dir = 'auto'; ts.appendChild(tl); tb.appendChild(ts);
        (t.units || []).forEach((u, ui) => {
          const uh = el('h4', 'kl-unit', X(u.name) || (T('الوحدة ', 'Unit ', 'Unité ', 'Unidad ', 'Unidade ') + (u.no || ui + 1))); uh.dir = 'auto'; tb.appendChild(uh);
          const list = el('div', 'kl-list'); tb.appendChild(list);
          (u.lessons || []).forEach((L, li) => {
            const b = btn('kl-item', '', () => App.kidLessons(year, ti + '-' + ui + '-' + li));
            const n = el('span', 'kl-n', String(L.no || li + 1)); n.dir = 'ltr'; const tt = el('b', '', X(L.title)); tt.dir = 'auto';
            const sims = (L.sections || []).some(s => s.sim && window.MWSims && MWSims.has(s.sim));
            b.append(n, tt); if (sims) b.appendChild(el('small', '', '🧊 3D')); list.appendChild(b);
          });
        });
        body.appendChild(tb);
      });
      App._klYear = year; { const y = (App._klY || {})[String(year)]; if (y) [0, 60, 250].forEach(t => setTimeout(() => { body.scrollTop = y; }, t)); }
    });
  };
  function greet() { const h = new Date().getHours(); return h < 12 ? T('صباح الخير', 'Good morning', 'Bonjour', 'Buenos días', 'Bom dia') : h < 18 ? T('أهلًا بك', 'Hello', 'Salut', 'Hola', 'Olá') : T('مساء الخير', 'Good evening', 'Bonsoir', 'Buenas noches', 'Boa noite'); }
  function tiles(host, list) {
    const g = el('div', 'mw-tiles' + (list[0] && list[0][5] ? ' big' : ''));
    list.filter(x => !hideLow(x[3])).forEach(([ic, t, sub, on, tone, big, k]) => { const b = btn('mw-tile t-' + tone, '', e => { if (k) MWNew.seen(k); on(e); }); b.append(icon(ic, 'mw-tile-ic'), el('b', '', t), el('small', '', sub), MWNew.badge(k)); g.appendChild(b); });
    host.appendChild(g);
  }

  // one step back everywhere (Walid 2026-12-15): a real history of the screens he visited. Opening a screen that is already in it cuts the history back to it, so a save or "home" never leaves loops behind.
  const advStash = {}; let advCur = null, lastAdvG = null;
  const advGroup = t => t === 'learn' ? 'learn' : t === 'exam' ? 'exam' : 'more';
  App.nav = [];
  const navPush = ent => { if (App._navBusy) return; if (ent.key === 'profiles') { App.nav = []; return; } /* the profile picker is the start: Back there leaves the app */
    const N = App.nav; let top = N[N.length - 1];
    if (top && top.key === ent.key) { N[N.length - 1] = ent; return; }
    while (top && (top.key === 'form' || top.key === 'place')) { N.pop(); top = N[N.length - 1]; } /* never step back into a form that was already saved or left */
    if (top && top.key === ent.key) { N[N.length - 1] = ent; return; }
    { const i = N.findIndex(e => e.key === ent.key); if (i >= 0) { N.length = i; } } /* a screen already in the history cuts it back there: no home → lessons → home → lessons loops */
    N.push(ent); if (N.length > 40) N.shift(); };
  if (window.Adv) Adv.on('open', function (t) { delete advStash[advGroup(t || this.tab)]; navPush({ key: 'adv:' + advGroup(this.tab), tab: this.tab }); });
  App.navBack = function () {
    if (yrsBack()) return true; // an open school stage goes back to the four stages first
    if (this.nav.length < 2) return false;
    this.nav.pop(); const p = this.nav[this.nav.length - 1]; this._navBusy = true;
    try {
      if (p.key === 'solver') { this.solverReturn = null; this.show('solver'); } // the same solution, as he left it
      else if (p.key.startsWith('adv:')) { const g = p.key.slice(4); if (this.screen === 'adv' && advGroup(Adv.tab) !== g) stashAdv(); if (this.screen === 'adv' && advGroup(Adv.tab) === g) {} else openAdvGroup(g, p.tab || g); }
      else this[p.fn].apply(this, p.args || []);
    } finally { this._navBusy = false; }
    return true;
  };
  // the phone's back button, one step at a time: what other files opened, windows over the page, the page itself, the history, then home and the list of names
  App.back = function () {
    for (const f of this._backs) { const r = f.call(this); if (r !== undefined) return r; }
    if (!$('gate').classList.contains('hidden')) { this.closeGate(); return true; }
    if (window.MWKAR && MWKAR.back()) return true;
    if (window.MWMap && MWMap.view) { MWMap.close(); return true; }
    if (window.Solver && Solver._board) { Solver._board.close(); return true; }
    { const so = document.querySelector('.sim-ov .sim-x'); if (so) { so.click(); return true; } const sh = document.querySelector('.sv-sheet'); if (sh) { sh.remove(); return true; } const kl = document.querySelector('.tl-ov') || document.querySelector('.kl-ov'); if (kl) { const b = kl.querySelector('.mw-head .mw-ic'); if (b) b.click(); else kl.remove(); return true; } }
    if (this.screen === 'farm') { this.closeFarm(); return true; }
    if (this.screen === 'adv') { if (Adv.modal && !Adv.modal.classList.contains('hidden')) { Adv.closeModal(); return true; } if (Adv.back && Adv.back()) return true; }
    if (this.navBack()) return true;
    const ret = this.solverReturn;
    switch (this.screen) { // nothing is left in the history
      case 'solver': this.solverReturn = null; if (ret === 'adv') Adv.open(); else if (this.profile) this.showHome(); else this.showProfiles(); return true;
      case 'profile': case 'settings': if (this.profile) this.showHome(); else this.showProfiles(); return true;
      case 'adv': case 'calc': this.showHome(); return true;
      case 'home': this.showProfiles(); return true;
      case 'age': if (this.profiles.length) { this.showProfiles(); return true; } return false;
      case 'profiles': if (this.editing) { this.editing = false; this.renderProfiles(); return true; } return false;
      default: return false;
    }
  };
  // ---------- bottom tab bar (Walid 2026-12-15): five clear tabs for a student; each tab returns to where he left it
  const tabbar = el('nav', 'mw-tabbar'); appRoot.appendChild(tabbar);
  const AF = ['tab', '_curArg', 'browse', 'browseGrade', 'showCountries', '_tabs', '_listY', '_egU', '_cU'];
  function stashAdv() { // keep the adv page exactly as it is: its nodes (with their handlers), its state, its scroll
    if (!window.Adv || !Adv.body || !Adv.body.childElementCount) return;
    const g = advGroup(Adv.tab), st = {}, y0 = Adv.body.scrollTop; AF.forEach(k => { st[k] = Adv[k]; });
    const fr = document.createDocumentFragment(); while (Adv.body.firstChild) fr.appendChild(Adv.body.firstChild);
    lastAdvG = g; advStash[g] = { fr, st, y: y0, cls: Adv.body.className, full: Adv.host.classList.contains('adv-full') }; advCur = null;
  }
  function openAdvGroup(g, tab) {
    const sv = advStash[g];
    if (!sv) { Adv.open(tab === 'more' ? 'practice' : tab); advCur = g; return; }
    delete advStash[g]; App.show('adv'); Adv.paintTop();
    Adv.body.innerHTML = ''; Adv.body.appendChild(sv.fr); Adv.body.className = sv.cls; Adv.host.classList.toggle('adv-full', sv.full);
    AF.forEach(k => { Adv[k] = sv.st[k]; }); [...Adv.nav.children].forEach(b => b.classList.toggle('on', b.dataset.tab === Adv.tab));
    [0, 60, 300].forEach(t => setTimeout(() => { Adv.body.scrollTop = sv.y; }, t)); advCur = g; navPush({ key: 'adv:' + g, tab: Adv.tab });
  }
  const homeY = {};
  const scrollOf = n => n ? (n.querySelector('.mw-body') || n) : null;
  App.on('leave', function (name) {
    const prev = this.screen; if (!prev || prev === name) return;
    const sc = scrollOf($('screen-' + prev)); if (sc) homeY[prev] = [sc.scrollTop, window.scrollY];
    if (prev === 'adv') stashAdv();
  });
  App.on('show', () => App.paintTabs());
  const restoreY = name => { const y = homeY[name]; if (!y) return; const sc = scrollOf($('screen-' + name)); [0, 80].forEach(t => setTimeout(() => { if (sc) sc.scrollTop = y[0]; window.scrollTo(0, y[1]); }, t)); };
  App.tabNow = function () {
    const s = this.screen;
    if (s === 'solver') return 'solve'; if (s === 'profile' || s === 'settings') return 'me';
    if (s === 'adv') { const g = advGroup(Adv.tab); return g === 'more' ? 'home' : g; }
    return 'home';
  };
  App.goTab = function (k) {
    window.Sound && Sound.unlock && Sound.unlock();
    const cur = this.tabNow(); if (k === cur && k !== 'home') return;
    if (k === 'home') { this.showHome(); restoreY('home'); }
    else if (k === 'solve') { this.solverReturn = null; if (!this._svOpened) { this._svOpened = true; this.openSolver(''); } else { this.show('solver'); navPush({ key: 'solver', fn: 'openSolver', args: [''] }); } }
    else if (k === 'learn' || k === 'exam') { if (this.profile && !isStudent(this.profile) && k === 'learn') return this.kidLearn(); App.homeReturn = true; if (this.screen === 'adv') stashAdv(); openAdvGroup(k, k); }
    else if (k === 'me') { this.showProfile(); restoreY('profile'); }
  };
  App.paintTabs = function () {
    const p = this.profile, on = !!p && ['home', 'solver', 'adv', 'profile', 'settings'].includes(this.screen);
    document.body.classList.toggle('mw-tabs', on); tabbar.classList.toggle('hidden', !on); if (!on) return;
    const stu = isStudent(p), cur = this.tabNow();
    const list = [['home', 'home', T('الرئيسية', 'Home', 'Accueil', 'Inicio', 'Início')], ['solve', 'steps', T('حلّ مسألة', 'Solve', 'Résoudre', 'Resolver', 'Resolver')],
      ['learn', 'book', stu ? T('المنهج', 'Curriculum', 'Programme', 'Temario', 'Programa') : T('دروسي', 'Lessons', 'Leçons', 'Lecciones', 'Lições')]]
      .concat(stu ? [['exam', 'exam', T('الامتحانات', 'Exams', 'Examens', 'Exámenes', 'Exames')]] : []).concat([['me', 'user', T('حسابي', 'Me', 'Moi', 'Yo', 'Eu')]]);
    tabbar.innerHTML = '';
    list.forEach(([k, ic, lb]) => { const b = btn('mw-tab' + (k === cur ? ' on' : ''), '', () => App.goTab(k)); b.append(icon(ic, 'mw-tab-ic'), el('span', 'mw-tab-l', lb)); tabbar.appendChild(b); });
  };
  if (window.Adv) Adv.on('go', () => { if (App.screen === 'adv') App.paintTabs(); });
  // the phone keyboard needs the room: the bar hides while typing
  document.addEventListener('focusin', e => { if (/^(INPUT|TEXTAREA)$/.test(e.target.tagName)) document.body.classList.add('mw-typing'); });
  document.addEventListener('focusout', () => setTimeout(() => { const a = document.activeElement; if (!a || !/^(INPUT|TEXTAREA)$/.test(a.tagName)) document.body.classList.remove('mw-typing'); }, 80));
  window.appBack = () => App.back();
  const sb = $('settings-btn'); if (sb) { sb.onclick = () => App.showHome(); sb.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>'; }

  // ---------- 4. profile page
  // the page has no save button: every choice says «تم الحفظ» (Walid 2026-12-31; opening a stage is no choice), after reading it back from the phone's storage
  let noteEl = null, noteT = 0;
  const savedNote = (p, ok) => {
    if (ok !== false) try { const kept = (JSON.parse(localStorage.getItem('mwk.profiles')) || []).find(x => x.id === p.id); ok = advKept && JSON.stringify(kept) === JSON.stringify(p); } catch (e) { ok = false; }
    if (!noteEl) { noteEl = el('div', 'mw-saved'); noteEl.setAttribute('role', 'status'); document.body.appendChild(noteEl); }
    noteEl.textContent = ok ? '✓ ' + T('تم الحفظ', 'Saved', 'Enregistré', 'Guardado', 'Guardado') : '⚠ ' + T('تعذّر الحفظ: ذاكرة الهاتف ممتلئة', 'Not saved: the phone storage is full', 'Non enregistré : mémoire pleine', 'No se guardó: memoria llena', 'Não guardado: memória cheia');
    noteEl.classList.toggle('bad', !ok); noteEl.classList.remove('on'); void noteEl.offsetWidth; noteEl.classList.add('on');
    clearTimeout(noteT); noteT = setTimeout(() => noteEl.classList.remove('on'), ok ? 1600 : 4000);
  };
  { const PICK = '.mw-cast,.mw-emo,.mw-col,.mw-cct,.mw-yrs-g:not(.st) .mw-yb,.mw-seg button,.mw-sch-list button:not(.mw-sch-x)', later = () => { const p = App.profile; setTimeout(() => p && savedNote(p), 0); };
    prof.addEventListener('click', e => { const b = e.target.closest && e.target.closest(PICK); if (b && !b.disabled) later(); }, true);
    prof.addEventListener('change', later, true); }
  App.showProfile = function () {
    const p = this.profile; if (!p) return; const i = App.profiles.indexOf(p), s = stats(p), stu = isStudent(p);
    // a re-render of the same profile keeps the scroll position (Walid: choosing a chip must never jump to the top)
    const ob = prof.querySelector('.mw-body'), keepY = ob && this._profPid === p.id && !prof.classList.contains('hidden') ? ob.scrollTop : 0; this._profPid = p.id;
    prof.innerHTML = ''; prof.className = 'screen mw-screen';
    const head = el('header', 'mw-head'); head.append(btn('mw-ic', App.lang === 'ar' ? '›' : '‹', () => App.navBack() || this.showHome()), el('b', 'mw-title', T('الملف الشخصي', 'Profile', 'Profil', 'Perfil', 'Perfil')), btn('mw-ic mw-gear', '', () => this.showSettings())); head.lastChild.appendChild(icon('gear')); if (window.MWSearch) head.insertBefore(MWSearch.button(), head.lastChild); head.lastChild.setAttribute('aria-label', T('الإعدادات', 'Settings', 'Réglages', 'Ajustes', 'Definições')); prof.appendChild(head);
    const body = el('main', 'mw-body'); prof.appendChild(body); if (keepY) { const rs = () => { body.scrollTop = body._y != null ? body._y : keepY; }; requestAnimationFrame(rs); setTimeout(rs, 60); }
    const top = el('div', 'mw-prof-top'); top.appendChild(avatar(p, 'xl')); top.append(el('h2', '', nameOf(p, i)), el('small', '', [roleLabel(p), yrs(p.age)].join(' · '))); body.appendChild(top);
    body.appendChild(btn('mw-btn', '✎ ' + T('تعديل كل البيانات', 'Edit all details', 'Modifier toutes les infos', 'Editar todos los datos', 'Editar todos os dados'), () => this.openForm(p, 'profile')));
    if (stu && window.Adv) { // shortcuts (Walid 2026-12-16: he looked for the new features here)
      const goA = (tab, after) => { const f = () => { App.homeReturn = true; Adv.open(tab); if (after) setTimeout(after, 60); }; f.tab = tab; return f; };
      body.appendChild(el('h3', 'mw-h', T('أدواتي', 'My tools', 'Mes outils', 'Mis herramientas', 'As minhas ferramentas')));
      const qs = el('div', 'mw-quick six');
      [['🧰', T('الأدوات', 'Tools', 'Outils', 'Herramientas', 'Ferramentas'), () => window.MWTools && MWTools.open()],
       ['🎮', T('استراحة', 'Break time', 'Pause', 'Descanso', 'Pausa'), () => window.MWGames && MWGames.open()],
       ['📲', T('تقرير ولي الأمر', 'Parent report', 'Rapport parent', 'Informe padres', 'Relatório pais'), goA('me', () => Adv.sendParent())],
       ['📕', T('بنك أخطائي', 'Mistakes bank', 'Mes erreurs', 'Mis errores', 'Os meus erros'), goA('mist')],
       ['🗓', T('خطة المذاكرة', 'Study plan', 'Plan', 'Plan', 'Plano'), goA('plan')],
       ['⚔️', T('المبارزة', 'Duel', 'Duel', 'Duelo', 'Duelo'), goA('duel')],
       ['🔥', T('تحدي اليوم', "Today's challenge", 'Défi du jour', 'Reto de hoy', 'Desafio de hoje'), goA('daily')]].filter(x => !hideLow(x[2])).forEach(([ic, t, on, k]) => { const b = btn('mw-qb', '', () => { if (k) MWNew.seen(k); on(); }); b.append(el('span', '', ic), el('b', '', t), MWNew.badge(k)); qs.appendChild(b); });
      body.appendChild(qs);
    }
    // avatar & colour
    body.appendChild(el('h3', 'mw-h', T('الصورة واللون', 'Picture and colour', 'Image et couleur', 'Imagen y color', 'Imagem e cor')));
    const phr = el('div', 'mw-photo-row'); const redo = ok => { this.showProfile(); savedNote(p, ok !== false); };
    phr.append(btn('mw-btn mw-ph', '🖼️ ' + T('صورة من المعرض', 'Photo from gallery', 'Photo de la galerie', 'Foto de la galería', 'Foto da galeria'), () => pickPhoto(p, false, redo)), btn('mw-btn mw-ph', '📷 ' + T('التقاط صورة', 'Take a photo', 'Prendre une photo', 'Hacer una foto', 'Tirar uma foto'), () => pickPhoto(p, true, redo)));
    if (photoOf(p)) phr.appendChild(btn('mw-btn ghost mw-ph', '✕ ' + T('إزالة الصورة', 'Remove photo', 'Retirer la photo', 'Quitar la foto', 'Remover a foto'), () => { try { localStorage.removeItem('mwk.photo.' + p.id); } catch (e) {} redo(); }));
    body.appendChild(phr); const look = el('div', 'mw-look'); look.style.setProperty('--pc', COLORS[(p.color != null ? p.color : i) % COLORS.length][0]); body.appendChild(look); look.appendChild(el('small', 'mw-look-l', T('أو اختر شخصية:', 'Or pick a character:', 'Ou choisis un personnage :', 'O elige un personaje:', 'Ou escolhe uma personagem:')));
    const av = el('div', 'mw-castrow'); castFor(p).forEach(c => { const k = 'c:' + c[0]; const b = btn('mw-cast' + (p.avatar === k ? ' on' : ''), '', () => { p.avatar = k; try { localStorage.removeItem('mwk.photo.' + p.id); } catch (e) {} saveProfiles(); this.showProfile(); }); const im = el('img'); im.src = 'avatars/' + c[0] + '.svg'; im.alt = T(c[4], c[5], c[5], c[5], c[5]); im.loading = 'lazy'; b.title = im.alt; b.appendChild(im); av.appendChild(b); }); av.appendChild(btn('mw-emo' + (!p.avatar ? ' on' : ''), nameOf(p, i).charAt(0), () => { delete p.avatar; try { localStorage.removeItem('mwk.photo.' + p.id); } catch (e) {} saveProfiles(); this.showProfile(); })); look.appendChild(av);
    look.appendChild(el('small', 'mw-look-l', T('لون الإطار حول صورتك:', 'Colour of the ring around your picture:', 'Couleur du cercle autour de ton image :', 'Color del aro de tu imagen:', 'Cor do aro à volta da tua imagem:')));
    const cr = el('div', 'mw-colrow'); COLORS.forEach((c, k) => { const b = btn('mw-col' + ((p.color != null ? p.color : i % COLORS.length) === k ? ' on' : ''), '', () => { p.color = k; saveProfiles(); this.showProfile(); }); b.style.background = `linear-gradient(145deg, ${c[0]}, ${c[1]})`; b.setAttribute('aria-label', T('اللون', 'Colour', 'Couleur', 'Color', 'Cor') + ' ' + (k + 1)); cr.appendChild(b); }); look.appendChild(cr);
    // numbers
    { const tried = s.correct + s.wrong, days = Object.keys(s.days || {}).filter(d => s.days[d]).length, run = dayRun(s);
      const kp = el('div', 'mw-kpis'); [[level(s.xp), T('المستوى', 'Level', 'Niveau', 'Nivel', 'Nível')], [s.solved, T('مسألة محلولة', 'Solved', 'Résolus', 'Resueltos', 'Resolvidos')], [tried ? s.correct + '/' + tried : '–', T('إجابة صحيحة', 'Right answers', 'Réponses justes', 'Aciertos', 'Certas')], [days, T('🔥 أيام نشاط', '🔥 Active days', '🔥 Jours actifs', '🔥 Días activos', '🔥 Dias ativos')]].forEach(([v, l]) => { const k = el('div', 'mw-kpi'), n = el('b', '', String(v)); n.dir = 'ltr'; k.append(n, el('small', '', l)); kp.appendChild(k); }); body.appendChild(kp);
      const arD = n => n === 2 ? 'يومان متتاليان' : n <= 10 ? n + ' أيام متتالية' : n + ' يومًا متتاليًا';
      const note = [tried ? '' : T('تُحسب الإجابات الصحيحة عندما تجيب بنفسك في التمارين.', 'Right answers count when you answer practice questions yourself.', 'Les réponses justes comptent quand tu réponds toi-même aux exercices.', 'Los aciertos cuentan cuando respondes tú en los ejercicios.', 'As respostas certas contam quando respondes tu nos exercícios.'), run > 1 ? T('نشاطك الآن: ' + arD(run) + '.', run + ' days in a row now.', run + ' jours de suite en ce moment.', run + ' días seguidos ahora.', run + ' dias seguidos agora.') : ''].filter(Boolean).join(' ');
      if (note) body.appendChild(el('small', 'mw-kpi-note', note)); }
    const schH = el('h3', 'mw-h', '🏫 ' + T('منهج الدولة والمدرسة', 'Country curriculum and school', 'Programme du pays et école', 'Currículo del país y colegio', 'Currículo do país e escola')); schH.id = 'mw-school-sec'; body.appendChild(schH);
    body.appendChild(placeBlock(p, () => this.showProfile()));
    // details form
    body.appendChild(el('h3', 'mw-h', T('البيانات', 'Details', 'Détails', 'Datos', 'Dados')));
    const form = el('div', 'mw-form');
    const field = (label, key, ph, type) => { const w = el('label', 'mw-field'); w.appendChild(el('span', '', label)); const inp = el('input'); inp.type = type || 'text'; inp.value = p[key] || ''; inp.placeholder = ph || ''; inp.maxLength = 40; inp.oninput = inp.onchange = () => { p[key] = inp.value.trim(); if (key === 'teacher' && Array.isArray(p.teachers)) { if (p.teachers[0]) p.teachers[0].n = p[key]; else p.teachers.push({ n: p[key], s: '' }); } saveProfiles(); }; w.appendChild(inp); form.appendChild(w); return inp; };
    field(T('الاسم', 'Name', 'Nom', 'Nombre', 'Nome'), 'name', T('اسم المستخدم', 'Name', 'Nom', 'Nombre', 'Nome'));
    const rl = el('div', 'mw-field'); rl.appendChild(el('span', '', T('هذا المستخدم', 'This user is', 'Cet utilisateur est', 'Este usuario es', 'Este utilizador é'))); const rs = el('div', 'mw-seg'); Object.keys(ROLES).forEach(r => rs.appendChild(btn((p.role || 'student') === r ? 'on' : '', ROLES[r][LI()], () => { p.role = r; saveProfiles(); this.showProfile(); }))); rl.appendChild(rs); form.appendChild(rl);
    const ag = el('div', 'mw-field'); ag.appendChild(el('span', '', T('العمر', 'Age', 'Âge', 'Edad', 'Idade'))); ag.appendChild(ageSelect(p.age, a => { p.age = a; App.age = a; saveProfiles(); this.showProfile(); })); form.appendChild(ag);
    const gd = el('div', 'mw-field'); gd.appendChild(el('span', '', T('الجنس', 'Gender', 'Genre', 'Sexo', 'Sexo'))); const gs = el('div', 'mw-seg'); [['boy', T('ذكر', 'Boy', 'Garçon', 'Niño', 'Menino')], ['girl', T('أنثى', 'Girl', 'Fille', 'Niña', 'Menina')]].forEach(([g, l]) => gs.appendChild(btn(p.gender === g ? 'on' : '', l, () => { p.gender = g; saveProfiles(); this.showProfile(); }))); gd.appendChild(gs); form.appendChild(gd);
    field(T('اسم الأب', "Father's name", "Nom du père", "Nombre del padre", "Nome do pai"), 'father');
    field(T('اسم الأم', "Mother's name", "Nom de la mère", "Nombre de la madre", "Nome da mãe"), 'mother');
    field(T('رقم واتساب ولي الأمر (لإرسال التقرير الأسبوعي)', "Parent's WhatsApp number (for the weekly report)", 'WhatsApp du parent (rapport hebdomadaire)', 'WhatsApp del padre o la madre (informe semanal)', 'WhatsApp do encarregado (relatório semanal)'), 'parentPhone', '+20 10 1234 5678', 'tel');
    field(T('اسم معلّم الرياضيات', 'Maths teacher', 'Professeur de maths', 'Profesor de matemáticas', 'Professor de matemática'), 'teacher');
    form.appendChild(cityField(p, () => { saveProfiles(); this.showProfile(); savedNote(p); }));
    body.appendChild(form);
    if (stu) {
      const sc = schoolOf(p);
      const row = el('div', 'mw-row'); row.append(el('span', '', '🏫 ' + (sc ? [sc.name, sc.year].filter(Boolean).join(' · ') : T('نوع المدرسة والسنة الدراسية', 'School type and year', 'Type d\'école et classe', 'Tipo de colegio y curso', 'Tipo de escola e ano'))), btn('mw-chip', T('تعديل', 'Edit', 'Modifier', 'Editar', 'Editar'), () => { App.homeReturn = true; Adv.open('learn'); setTimeout(() => Adv.schoolSetup(() => Adv.go('learn')), 80); }));
      body.appendChild(row);
    }
    body.appendChild(el('p', 'mw-foot', T('تبقى هذه البيانات على الجهاز فقط، ولا يراها أحد غيركم 🔒', 'This stays on this device only 🔒', 'Cela reste uniquement sur cet appareil 🔒', 'Esto se queda solo en este dispositivo 🔒', 'Isto fica só neste dispositivo 🔒')));
    body.appendChild(btn('mw-btn ghost', '⇄ ' + T('تبديل الملف الشخصي', 'Switch profile', 'Changer de profil', 'Cambiar de perfil', 'Mudar de perfil'), () => this.showProfiles()));
    this.show('profile');
  };

  // first time a profile is used: country, then school type and year (students), then school, then home
  App.showPlace = function () {
    const p = this.profile; if (!p) return;
    const scr = $('screen-place') || mkScreen('place');
    scr.innerHTML = ''; const body = el('div', 'mw-body'); scr.appendChild(body);
    body.appendChild(el('h2', 'mw-place-h', T(`أهلًا ${p.name || ''}! أين تدرس؟`, `Welcome ${p.name || ''}! Where do you study?`, `Bienvenue ${p.name || ''} ! Où étudies-tu ?`, `¡Hola ${p.name || ''}! ¿Dónde estudias?`, `Olá ${p.name || ''}! Onde estudas?`)));
    body.appendChild(el('p', 'mw-place-sub', isStudent(p) || true ? T('اختر دولتك وسنتك الدراسية ومدرستك، وسيفتح لك التطبيق منهجك مباشرةً.', 'Choose your country, school year and school, and the app will open your curriculum straight away.', 'Choisis ton pays, ta classe et ton école : l\'appli ouvrira ton programme.', 'Elige tu país, tu curso y tu colegio, y la app abrirá tu temario.', 'Escolhe o teu país, o teu ano e a tua escola, e a app abre o teu programa.') : T('اختر الدولة، والمدرسة إن أردت.', 'Pick your country, and your school if you like.', 'Choisis ton pays, et ton école si tu veux.', 'Elige tu país y, si quieres, tu colegio.', 'Escolhe o teu país e, se quiseres, a tua escola.')));
    body.appendChild(placeBlock(p, () => this.showPlace()));
    const go = btn('mw-btn', T('لنبدأ ›', 'Let\'s start ›', 'C\'est parti ›', 'Empezar ›', 'Começar ›'), () => { p.placed = 1; saveProfiles(); this.showHome(); });
    if (!ccOf(p)) go.disabled = true;
    body.append(go, btn('mw-btn ghost', T('لاحقًا', 'Later', 'Plus tard', 'Más tarde', 'Mais tarde'), () => { p.placed = 1; saveProfiles(); this.showHome(); }));
    this.show('place');
  };
  // keep the school name typed in the profile and the advanced mode's school in step
  const syncSchool = () => { const p = App.profile; if (!p || !p.schoolName) return; try { const k = 'mwk.adv.' + p.id, a = JSON.parse(localStorage.getItem(k)) || {}; if (a.school) { a.school.name = p.schoolName; localStorage.setItem(k, JSON.stringify(a)); } } catch (e) {} };
  document.addEventListener('change', e => { if (e.target.closest && e.target.closest('#screen-profile')) syncSchool(); });

  // ---------- language chooser (Arabic, English, French, Spanish)
  App.langSheet = function (any) {
    const sheet = el('div', 'sv-sheet ms-lsheet'), box = el('div', 'sv-sheet-box'); sheet.appendChild(box);
    sheet.onclick = e => { if (e.target === sheet) sheet.remove(); };
    const head = el('div', 'sv-sheet-head'); head.append(el('b', '', T('اختر اللغة', 'Choose a language', 'Choisir la langue', 'Elegir idioma', 'Escolher idioma'))); const x = btn('sv-x', '✕', () => sheet.remove()); head.appendChild(x); box.appendChild(head);
    const all = el('div', 'sv-sheet-all');
    (any ? LANGS : langsFor(App.profile)).forEach(([v, l]) => all.appendChild(btn('ms-lang' + (langCode() === v ? ' on' : ''), l, () => { sheet.remove(); setLang(v, any ? null : App.profile); })));
    box.appendChild(all); document.body.appendChild(sheet);
  };
  // ---------- 5. settings + themes
  // privacy policy: the same page that is published on the web for Google Play (www/privacy.html), shown inside the app
  const openDoc = (file, title) => {
    const ov = el('div', 'kl-ov mw-priv'); const head = el('header', 'mw-head'); head.append(btn('mw-ic', App.lang === 'ar' ? '›' : '‹', () => ov.remove()), el('b', 'mw-title', title));
    const fr = el('iframe', 'mw-priv-f'); fr.src = file + '#' + (App.lang === 'ar' ? 'ar' : 'en'); ov.append(head, fr); document.body.appendChild(ov);
  };
  App.openPrivacy = () => openDoc('privacy.html', T('سياسة الخصوصية', 'Privacy policy', 'Politique de confidentialité', 'Política de privacidad', 'Política de privacidade'));
  App.openTerms = () => openDoc('terms.html', T('الشروط والأحكام', 'Terms and conditions', 'Conditions d’utilisation', 'Términos y condiciones', 'Termos e condições'));
  App.showSettings = function (fromPicker) {
    const osb = sett.querySelector('.mw-body'), keepS = osb && !sett.classList.contains('hidden') ? osb.scrollTop : 0;
    sett.innerHTML = ''; sett.className = 'screen mw-screen';
    const head = el('header', 'mw-head'); head.append(btn('mw-ic', App.lang === 'ar' ? '›' : '‹', () => App.navBack() || (fromPicker || !this.profile ? this.showProfiles() : this.showHome())), el('b', 'mw-title', T('الإعدادات', 'Settings', 'Réglages', 'Ajustes', 'Definições')), el('span', 'mw-ic ghost', '')); sett.appendChild(head);
    const body = el('main', 'mw-body'); sett.appendChild(body); if (keepS) { const rs = () => { body.scrollTop = keepS; }; requestAnimationFrame(rs); setTimeout(rs, 60); }
    const group = title => { body.appendChild(el('h3', 'mw-h', title)); const g = el('div', 'mw-group'); body.appendChild(g); return g; };
    const row = (g, label, ctl) => { const r = el('div', 'mw-set'); r.append(el('span', '', label), ctl); g.appendChild(r); };
    const seg = (items, cur, on) => { const s = el('div', 'mw-seg'); items.forEach(([v, l]) => s.appendChild(btn(v === cur ? 'on' : '', l, () => { on(v); this.showSettings(fromPicker); }))); return s; };
    const sw = (val, on) => { const b = btn('mw-switch' + (val ? ' on' : ''), '', () => { on(!val); this.showSettings(fromPicker); }); b.appendChild(el('i')); return b; };
    let g = group(T('المظهر', 'Look', 'Apparence', 'Aspecto', 'Aspeto'));
    // live preview: theme, font and size apply at once to the whole app, starting with this card
    const pv = el('div', 'mw-preview'); pv.append(el('small', '', T('معاينة', 'Preview', 'Aperçu', 'Vista previa', 'Pré-visualização')), el('b', '', (window.MWPhoto && MWPhoto() ? T('صوّر المسألة، واحصل على الحل خطوة بخطوة', 'Snap a problem and get the step-by-step solution', 'Photographie un problème et obtiens la solution étape par étape', 'Fotografía un problema y obtén la solución paso a paso', 'Fotografa um problema e obtém a solução passo a passo') : T('اكتب المسألة، واحصل على الحل خطوة بخطوة', 'Type a problem and get the step-by-step solution', 'Écris un problème et obtiens la solution étape par étape', 'Escribe un problema y obtén la solución paso a paso', 'Escreve um problema e obtém a solução passo a passo'))), el('p', '', T('حلّ المعادلة: ', 'Solve: ', 'Résous : ', 'Resuelve: ', 'Resolve: ')), el('span', 'pv-btn', T('ابدأ', 'Start', 'Commencer', 'Empezar', 'Começar'))); pv.querySelector('p').appendChild((() => { const m = el('span', 'pv-m', 'x² + 5x + 6 = 0  ⇒  x = −2 ,  −3'); m.dir = 'ltr'; m.style.unicodeBidi = 'isolate'; m.style.display = 'inline-block'; return m; })()); g.appendChild(pv);
    g.appendChild(el('small', 'mw-set-l', T('الثيم', 'Theme', 'Thème', 'Tema', 'Tema')));
    const th = el('div', 'mw-themes'); Object.entries(THEMES).forEach(([k, v]) => { const b = btn('mw-theme' + (S.theme === k ? ' on' : ''), '', () => { S.theme = k; saveS(); applyTheme(); this.showSettings(fromPicker); }); const sw2 = el('span', 'mw-sw'); sw2.style.background = `linear-gradient(135deg, ${v[2]} 55%, ${v[3]} 55%)`; b.append(sw2, el('small', '', T(v[0], v[1], v[4], v[5], v[6]))); th.appendChild(b); }); g.appendChild(th);
    g.appendChild(el('small', 'mw-set-l', T('نوع الخط', 'Font', 'Police', 'Fuente', 'Tipo de letra')));
    const fg = el('div', 'mw-fonts'); FONTS.forEach(f => { const b = btn('mw-font' + ((S.font || 'sys') === f[0] ? ' on' : ''), '', () => { S.font = f[0]; saveS(); applyTheme(); this.showSettings(fromPicker); }); b.style.setProperty('--ff', f[1] === 'system-ui' ? 'system-ui' : `'${f[1]}'`); b.style.fontFamily = b.style.getPropertyValue('--ff'); b.append(el('b', '', T('أبجد هوز', 'Abc 123', 'Élève ça', 'Año ñ', 'Ação ã')), el('small', '', T(f[2], f[3], f[4], f[5], f[6]))); fg.appendChild(b); }); g.appendChild(fg);
    row(g, T('حجم الخط', 'Text size', 'Taille du texte', 'Tamaño del texto', 'Tamanho do texto'), seg(Object.keys(SIZES).map(k => [k, T(SIZES[k][1], SIZES[k][2], SIZES[k][3], SIZES[k][4], SIZES[k][5])]), S.size || 'm', v => { S.size = v; saveS(); applyTheme(); }));
    if (window.MWSeason) { // seasonal decorations turn on by themselves (Christmas 20 Dec to 7 Jan); this switch hides them
      row(g, T('زينة المواسم والأعياد', 'Seasonal decorations', 'Décorations de saison', 'Decoración de temporada', 'Decorações sazonais'), sw(!MWSeason.off(), v => MWSeason.setOff(!v)));
      g.appendChild(el('small', 'mw-set-n', T('تظهر الزينة تلقائيًّا في مواسم الأعياد، وتختفي وحدها بعد انتهائها.', 'Decorations appear by themselves during the holidays and disappear when they end.', 'Les décorations apparaissent d’elles-mêmes pendant les fêtes et disparaissent ensuite.', 'La decoración aparece sola durante las fiestas y desaparece al terminar.', 'As decorações aparecem sozinhas nas festas e desaparecem quando terminam.')));
    }
    row(g, T('اللغة', 'Language', 'Langue', 'Idioma', 'Idioma'), seg(langsFor(this.profile), langCode(), v => setLang(v, this.profile)));
    g = group(T('الحل بالخطوات', 'Solutions', 'Solutions', 'Soluciones', 'Soluções'));
    const hs = !window.Solver ? 'clear' : !Solver.hand ? 'print' : Solver.handStyle;
    row(g, T('شكل عرض الحل', 'Solution display style', 'Affichage de la solution', 'Aspecto de la solución', 'Aspeto da resolução'), seg([['print', T('مطبوع', 'Print', 'Imprimée', 'Impresa', 'Impresso')], ['clear', T('خط اليد', 'Hand', 'Manuscrite', 'A mano', 'À mão')], ['naskh', T('خط النسخ', 'Naskh', 'Naskh', 'Naskh', 'Naskh')]], hs, v => { if (!window.Solver) return; Solver.hand = v !== 'print'; if (v !== 'print') Solver.handStyle = v; Solver.save('hand', Solver.hand); Solver.save('handStyle', Solver.handStyle); Solver.paintOpts && Solver.paintOpts(); }));
    row(g, T('لغة الحل', 'Solution language', 'Langue des solutions', 'Idioma de las soluciones', 'Idioma das soluções'), seg(langsFor(this.profile), (s => s === 'en' && EnVar.us ? 'en-us' : s)((window.Solver && Solver.solLang) || App.lang), v => { if (!window.Solver) return; if (v === 'en-us' || v === 'en') { EnVar.set(v === 'en-us' ? 'us' : 'gb'); if (this.profile) { this.profile.enVar = EnVar.us ? 'us' : 'gb'; saveProfiles(); } v = 'en'; } Solver.solLang = v; Solver.save('solLang', v); Solver.paintOpts && Solver.paintOpts(); }));
    g = group(T('الصوت', 'Sound', 'Son', 'Sonido', 'Som'));
    row(g, T('أصوات الأزرار والنغمات', 'Button sounds and notes', 'Sons des boutons et notes', 'Sonidos de botones y notas', 'Sons dos botões e notas'), sw(S.sound, v => { S.sound = v; saveS(); }));
    row(g, '📳 ' + T('الاهتزاز (النرد والعملة والألعاب)', 'Vibration (dice, coin, games)', 'Vibration (dés, pièce, jeux)', 'Vibración (dados, moneda, juegos)', 'Vibração (dados, moeda, jogos)'), sw(S.vibe !== false, v => { S.vibe = v; saveS(); if (v && window.MWBuzz) MWBuzz(40); }));
    { // 1.9.206: test button and a plain status, so a missing vibration can be traced (Walid felt none on 1.9.203)
      const H = window.AndroidHaptic, inf = H && H.info ? (() => { try { return H.info(); } catch (e) { return 'error'; } })() : '';
      const msg = !H ? T('هذه النسخة من التطبيق لا تدعم الاهتزاز. حدِّث التطبيق إلى 1.9.206 أو أحدث.', 'This app version has no vibration. Update the app to 1.9.206 or later.')
        : !H.info ? T('نسخة قديمة من التطبيق: حدِّثها إلى 1.9.206 ليصبح الاهتزاز أقوى.', 'Old app version: update to 1.9.206 for stronger vibration.')
        : inf === 'none' ? T('هذا الهاتف لا يحتوي على محرّك اهتزاز.', 'This phone has no vibration motor.') : T('الاهتزاز جاهز. اضغط «جرّب» لتتأكد.', 'Vibration is ready. Tap “Test” to check.');
      const tb = btn('mw-btn sm', '📳 ' + T('جرّب الاهتزاز', 'Test vibration', 'Tester', 'Probar', 'Testar'), () => { if (H) { try { H.vibrate('300,150,300'); } catch (e) {} } else if (navigator.vibrate) navigator.vibrate([300, 150, 300]); });
      const r = el('div', 'mw-set mw-vibrow'); r.append(el('small', 'mw-vibnote', msg), tb); g.appendChild(r);
    }
    row(g, T('صوت الراوي', 'Narrator voice', 'Voix du narrateur', 'Voz del narrador', 'Voz do narrador'), sw(S.voice, v => { S.voice = v; saveS(); if (!v && window.Voice) Voice.stop(); }));
    // the speaking teacher: gender, age, voice, speed, preview
    if (window.Voice && Voice.cfg) {
      const TT = (...a) => MWTeach(T(...a)); g = group('🎓 ' + TT('المعلّم المتحدّث', 'Speaking teacher', 'Professeur qui parle', 'Profesor que habla', 'Professor que fala'));
      const vc = Voice.cfg(), lg = App.lang === 'ar' ? 'ar' : String(App.lang || 'en').slice(0, 2), fem = vc.g !== 'm';
      row(g, T('المعلّم أو المعلّمة', 'Teacher', 'Professeur ou professeure', 'Profesor o profesora', 'Professor ou professora'), seg([['m', T('معلّم', 'Male', 'Professeur', 'Profesor', 'Professor')], ['f', T('معلّمة', 'Female', 'Professeure', 'Profesora', 'Professora')]], fem ? 'f' : 'm', v => Voice.setCfg({ g: v })));
      row(g, T('العمر', 'Age', 'Âge', 'Edad', 'Idade'), seg([['young', fem ? T('شابّة', 'Young', 'Jeune', 'Joven', 'Jovem') : T('شابّ', 'Young', 'Jeune', 'Joven', 'Jovem')], ['old', fem ? T('كبيرة السن', 'Older', 'Plus âgée', 'Mayor', 'Mais velha') : T('كبير السن', 'Older', 'Plus âgé', 'Mayor', 'Mais velho')]], vc.age === 'old' ? 'old' : 'young', v => Voice.setCfg({ age: v })));
      // voices of this phone for the app language
      g.appendChild(el('small', 'mw-set-l', T('الصوت', 'Voice', 'Voix', 'Voz', 'Voz')));
      const vbox = el('div', 'mw-seg wrap mw-voices'); g.appendChild(vbox); vbox.appendChild(el('small', 'mw-set-n', T('جارٍ البحث عن الأصوات…', 'Looking for voices…', 'Recherche des voix…', 'Buscando voces…', 'A procurar vozes…')));
      const pickV = id => { const c = Voice.cfg(); c.v = Object.assign({}, c.v || {}); if (id) c.v[lg] = id; else delete c.v[lg]; Voice.setCfg({ v: c.v }); };
      Voice.list(lg).then(L => {
        if (!vbox.isConnected) return; vbox.innerHTML = '';
        const mine = L.filter(v => !v.g || v.g === (fem ? 'f' : 'm')), cur = (vc.v || {})[lg] || '';
        const all = [['', T('تلقائي', 'Automatic', 'Automatique', 'Automático', 'Automático')]].concat(mine.slice(0, 8).map((v, k) => [v.id, T('صوت ' + (k + 1), 'Voice ' + (k + 1), 'Voix ' + (k + 1), 'Voz ' + (k + 1), 'Voz ' + (k + 1))]));
        all.forEach(([id, l]) => { const b = btn(id === cur ? 'on' : '', l, () => { pickV(id); vbox.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); Voice.raw(TT('مرحبًا، أنا معلّمك.', 'Hello, I am your teacher.', 'Bonjour, je suis ton professeur.', 'Hola, soy tu profesor.', 'Olá, sou o teu professor.'), lg); }); vbox.appendChild(b); });
        if (!mine.length && vbox.parentNode) vbox.parentNode.insertBefore(el('small', 'mw-set-n', T('لا توجد أصوات إضافية لهذه اللغة على هذا الجهاز، فسيُستخدم الصوت الافتراضي. يمكنك تنزيل أصوات من إعدادات الهاتف: تحويل النص إلى كلام.', 'This phone has no extra voices for this language, so the default voice is used. You can download voices in the phone settings: Text-to-speech.', 'Ce téléphone n’a pas d’autres voix pour cette langue : la voix par défaut est utilisée. Tu peux en télécharger dans les réglages du téléphone : Synthèse vocale.', 'Este teléfono no tiene más voces para este idioma, así que se usa la voz predeterminada. Puedes descargar voces en los ajustes del teléfono: Texto a voz.', 'Este telemóvel não tem outras vozes para esta língua, por isso é usada a voz predefinida. Podes descarregar vozes nas definições do telemóvel: Texto para voz.')), vbox.nextSibling);
      });
      // speed slider
      const sr = el('div', 'mw-set mw-rate'); const rl = el('span', '', T('سرعة الكلام', 'Speaking speed', 'Vitesse de parole', 'Velocidad del habla', 'Velocidade da fala')); const rv = el('b', 'mw-rate-v', '×' + (+vc.rate || 1).toFixed(1));
      const rg = el('input'); rg.type = 'range'; rg.min = '0.6'; rg.max = '1.5'; rg.step = '0.1'; rg.value = String(+vc.rate || 1); rg.className = 'mw-range';
      rg.oninput = () => { rv.textContent = '×' + (+rg.value).toFixed(1); }; rg.onchange = () => { Voice.setCfg({ rate: +rg.value }); };
      const rlab = el('div', 'mw-rate-l'); rlab.append(el('small', '', T('أبطأ', 'Slower', 'Plus lent', 'Más lento', 'Mais lento')), el('small', '', T('أسرع', 'Faster', 'Plus rapide', 'Más rápido', 'Mais rápido')));
      sr.append(rl, rv, rg, rlab); g.appendChild(sr);
      g.appendChild(btn('mw-btn', '▶ ' + TT('استمع إلى المعلّم', 'Hear the teacher', 'Écouter le professeur', 'Escuchar al profesor', 'Ouvir o professor'), () => Voice.raw(TT('لنحلّ المعادلة معًا: س تربيع زائد خمسة س زائد ستة يساوي صفرًا.', "Let's solve it together: x squared plus five x plus six equals zero.", 'Résolvons ensemble : x au carré plus cinq x plus six égale zéro.', 'Resolvámosla juntos: x al cuadrado más cinco x más seis igual a cero.', 'Vamos resolver juntos: x ao quadrado mais cinco x mais seis igual a zero.'), lg)));
    }
    g = group(T('🔒 للأهل فقط', '🔒 Parents only', '🔒 Réservé aux parents', '🔒 Solo para padres', '🔒 Só para os pais'));
    const gate = fn => () => App.openGate(fn);
    if (window.MWSeason) { // parents: see a season's look now, whatever the date
      const pv = MWSeason.preview();
      g.appendChild(btn('mw-btn', pv ? '✓ ' + T('إيقاف معاينة ثيم الأعياد', 'Stop the holiday theme preview', 'Arrêter l’aperçu du thème des fêtes', 'Detener la vista previa del tema festivo', 'Parar a pré-visualização do tema festivo') : '🎄 ' + T('معاينة ثيم الأعياد الآن', 'Preview the holiday theme now', 'Voir le thème des fêtes maintenant', 'Ver ahora el tema festivo', 'Ver agora o tema festivo'), pv ? () => { MWSeason.setPreview(null); this.showSettings(fromPicker); } : gate(() => { MWSeason.setPreview('xmas'); this.showSettings(fromPicker); })));
    }
    g.appendChild(btn('mw-btn', '👥 ' + T('إدارة الملفات الشخصية', 'Manage profiles', 'Gérer les profils', 'Gestionar perfiles', 'Gerir perfis'), gate(() => { this.editing = true; this.renderProfiles(); this.show('profiles'); })));
    if (this.profile && window.Adv) g.appendChild(btn('mw-btn', '📊 ' + T('التقرير الأسبوعي', 'Weekly report', 'Rapport hebdomadaire', 'Informe semanal', 'Relatório semanal'), gate(() => { App.homeReturn = true; Adv.open('me'); setTimeout(() => Adv.report(), 60); })));
    if (this.profile) g.appendChild(btn('mw-btn danger', '🗑 ' + T('حذف سجل المسائل لهذا الملف الشخصي', "Clear this profile's history", "Effacer l'historique de ce profil", "Borrar el historial de este perfil", "Apagar o histórico deste perfil"), gate(() => { localStorage.removeItem('mwk.hist.' + this.profile.id); this.toast(T('تم الحذف ✓', 'Cleared ✓', 'Effacé ✓', 'Borrado ✓', 'Apagado ✓')); })));
    { let armed = false; const ew = btn('mw-btn danger', '', () => { if (!armed) return App.openGate(() => { armed = true; ew.textContent = '⚠ ' + T('اضغط مرة أخرى للتأكيد: سيُحذف كل شيء', 'Tap again to confirm: everything will be erased', 'Touche encore pour confirmer : tout sera effacé', 'Toca otra vez para confirmar: se borrará todo', 'Toca novamente para confirmar: tudo será apagado'); }); Object.keys(localStorage).filter(k => k.indexOf('mwk.') === 0 && k !== 'mwk.wipe').forEach(k => localStorage.removeItem(k)); location.reload(); }); ew.textContent = '🧹 ' + T('احذف كل البيانات وابدأ من جديد', 'Erase all data and start again', 'Tout effacer et recommencer', 'Borrar todos los datos y empezar de cero', 'Apagar todos os dados e começar de novo'); g.appendChild(ew); }
    g = group(T('عن التطبيق', 'About', 'À propos', 'Acerca de', 'Sobre'));
    { // version + live updates (APK): app version, content version, check button and its status
      const A = window.AndroidApp, has = !!(A && A.updateStatus);
      const ver = el('div', 'mw-ver');
      const line = (k, v) => { const r = el('div', 'mw-ver-r'); r.append(el('span', '', k), el('b', '', v)); r.querySelector('b').dir = 'ltr'; ver.appendChild(r); };
      let appV = '', webV = ''; try { appV = A ? A.version() : ''; webV = A && A.webVersion ? String(A.webVersion()) : ''; } catch (e) {}
      const vs = Array.from(document.scripts).map(x => (x.src.match(/[?&]v=(\d+)/) || [])[1]).find(Boolean) || '';
      line(T('إصدار التطبيق', 'App version', 'Version de l’application', 'Versión de la aplicación', 'Versão da aplicação'), appV || '—');
      line(T('إصدار المحتوى', 'Content version', 'Version du contenu', 'Versión del contenido', 'Versão do conteúdo'), webV || vs || '—');
      g.appendChild(ver);
      if (has) {
        const st = el('p', 'mw-upd-st'); const go = btn('mw-btn', '🔄 ' + T('التحقق من التحديثات', 'Check for updates', 'Rechercher des mises à jour', 'Buscar actualizaciones', 'Procurar atualizações'), () => { try { A.checkUpdate(); } catch (e) {} paint(); });
        const now = btn('mw-btn gold', '✨ ' + T('تحديث الآن', 'Update now', 'Mettre à jour', 'Actualizar', 'Atualizar'), () => { try { A.applyUpdate(); } catch (e) {} }); now.style.display = 'none';
        const inst = btn('mw-btn gold', '⬇ ' + T('تنزيل النسخة الجديدة وتثبيتها', 'Download and install the new version', 'Télécharger et installer la nouvelle version', 'Descargar e instalar la nueva versión', 'Transferir e instalar a nova versão'), () => { try { A.installUpdate(); } catch (e) {} }); inst.style.display = 'none';
        const paint = () => {
          if (!st.isConnected && st._t) { clearInterval(st._t); return; }
          let s = ''; try { s = A.updateStatus() || ''; } catch (e) {}
          const [k, v] = [s.split(':')[0], s.slice(s.indexOf(':') + 1)];
          st.textContent = k === 'checking' ? T('جارٍ البحث عن تحديث…', 'Checking for updates…', 'Recherche…', 'Buscando…', 'A procurar…')
            : k === 'down' ? T('جارٍ تنزيل التحديث… ', 'Downloading the update… ', 'Téléchargement… ', 'Descargando… ', 'A transferir… ') + v
            : k === 'ready' ? T('التحديث جاهز (المحتوى ' + v + ')', 'Update ready (content ' + v + ')', 'Mise à jour prête (' + v + ')', 'Actualización lista (' + v + ')', 'Atualização pronta (' + v + ')')
            : k === 'apk' ? T('توجد نسخة جديدة من التطبيق: ' + v, 'A new app version is available: ' + v, 'Nouvelle version : ' + v, 'Nueva versión: ' + v, 'Nova versão: ' + v)
            : k === 'latest' ? '✓ ' + T('لديك أحدث نسخة', 'You have the latest version', 'Vous avez la dernière version', 'Tienes la última versión', 'Tens a versão mais recente')
            : k === 'error' ? T('تعذّر الاتصال بخادم التحديثات: ', 'Could not reach the update server: ', 'Serveur de mises à jour injoignable : ', 'No se pudo contactar con el servidor: ', 'Não foi possível contactar o servidor: ') + v
            : '';
          now.style.display = k === 'ready' ? '' : 'none'; inst.style.display = k === 'apk' ? '' : 'none';
        };
        g.append(go, st, now, inst); paint(); st._t = setInterval(paint, 800);
      }
    }
    g.appendChild(el('p', 'mw-about', T('MathSphere\nالملفات الشخصية والسجل والتقدّم محفوظة على هذا الجهاز فقط. صورة المسألة أو نصّها يُرسَل إلى خادمنا فقط عند طلب الحلّ بالذكاء الاصطناعي، ولا يُحفَظ. وعند تقييم حلّ يصلنا فقط الرقم ونص المسألة وحلّها، والملاحظة والاسم الأول إن كُتبا. نعدّ استخدام التطبيق بلا أسماء: السنة الدراسية، والمنطقة تقريبًا، والأقسام المفتوحة. ويمكن إيقاف ذلك من الإعدادات. لا إعلانات.', 'MathSphere\nProfiles, history and progress stay on this device. A problem photo or text is sent to our server only when you ask for an AI solution, and is not stored. When a solution is rated, we receive only the number, the problem’s text and its solution, plus the note and first name if they are written. We count how the app is used, without names: school year, approximate region and the sections opened. This can be turned off in Settings. No ads.', 'MathSphere\nProfils, historique et progrès restent sur cet appareil. La photo ou le texte d’un problème n’est envoyé à notre serveur que pour une solution par IA, sans être conservé. Quand une solution est notée, nous recevons seulement la note, le texte du problème et sa solution, ainsi que la remarque et le prénom s’ils sont écrits. Nous comptons l’utilisation de l’application sans noms : classe, région approximative et parties ouvertes. Cela se désactive dans les réglages. Pas de publicité.', 'MathSphere\nPerfiles, historial y progreso se quedan en este dispositivo. La foto o el texto de un problema solo se envía a nuestro servidor al pedir una solución con IA, y no se guarda. Al puntuar una solución solo recibimos el número, el texto del problema y su solución, además de la nota y el nombre de pila si se escriben. Contamos el uso de la aplicación sin nombres: curso, región aproximada y secciones abiertas. Se puede desactivar en los ajustes. Sin anuncios.', 'MathSphere\nPerfis, histórico e progresso ficam neste dispositivo. A foto ou o texto de um problema só é enviado ao nosso servidor ao pedir uma solução com IA, e não é guardado. Ao avaliar uma resolução recebemos apenas o número, o texto do problema e a resolução, e a nota e o primeiro nome se forem escritos. Contamos a utilização da aplicação sem nomes: ano escolar, região aproximada e secções abertas. Pode desativar-se nas definições. Sem anúncios.')));
    g.appendChild(btn('mw-btn', '🔒 ' + T('سياسة الخصوصية', 'Privacy policy', 'Politique de confidentialité', 'Política de privacidad', 'Política de privacidade'), () => App.openPrivacy()));
    { const tb = btn('mw-btn', '📜 ' + T('الشروط والأحكام', 'Terms and conditions', 'Conditions d’utilisation', 'Términos y condiciones', 'Termos e condições') + ' ', () => { MWNew.seen('terms'); App.openTerms(); }); tb.appendChild(MWNew.badge('terms')); g.appendChild(tb); }
    if (window.MWTerms && MWTerms.newsOn()) { const nb = btn('mw-btn', '✉️ ' + T('النشرة البريدية', 'Newsletter', 'Lettre d’information', 'Boletín por correo', 'Newsletter') + ' ', () => { MWNew.seen('news'); MWTerms.news(); }); nb.appendChild(MWNew.badge('news')); g.appendChild(nb); }
    this.show('settings');
  };

  // every page that is opened goes into the one-step back history, and is told to the files that add something to it
  [['showHome', 'home'], ['showProfile', 'profile'], ['showSettings', 'settings'], ['showProfiles', 'profiles'], ['openForm', 'form'], ['showPlace', 'place'], ['openSolver', 'solver'], ['showCalc', 'calc']].forEach(([fn, key]) => {
    const draw = App[fn]; App[fn] = function (...a) { const r = draw.apply(this, a); navPush({ key, fn, args: a }); this.tell(key, ...a); return r; };
  });
  // first paint with the new picker
  if (App.screen === 'profiles') App.renderProfiles();
  // first run: the same profile form as "add a profile" (not the old age grid)
  if (App.screen === 'age' && !App.profiles.length) App.openForm(null);
})();
