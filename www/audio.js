// Sound: every digit is a musical note (C major, 0 = C4 ... 9 = E5), soft marimba-like synth.
// Voice: native Android TextToSpeech through the JS bridge when inside the app, Web Speech in a browser.
(function () {
  let ctx = null, master = null;
  const NOTES = [261.63, 293.66, 329.63, 349.23, 392.0, 440.0, 493.88, 523.25, 587.33, 659.25];

  function ac() {
    if (!ctx) {
      const C = window.AudioContext || window.webkitAudioContext;
      if (!C) return null;
      ctx = new C();
      master = ctx.createGain();
      master.gain.value = 0.55;
      // gentle room: short feedback delay
      const delay = ctx.createDelay(); delay.delayTime.value = 0.11;
      const fb = ctx.createGain(); fb.gain.value = 0.22;
      const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2400;
      master.connect(ctx.destination);
      master.connect(delay); delay.connect(lp); lp.connect(fb); fb.connect(delay); lp.connect(ctx.destination);
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  function tone(freq, when, dur, vol, type) {
    const c = ac(); if (!c) return;
    const t = c.currentTime + (when || 0);
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol || 0.5, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t + (dur || 0.6));
    g.connect(master);
    // fundamental + wooden overtone (marimba-ish 4x partial)
    [[1, type || 'sine', 1], [4.0, 'sine', 0.18], [2.0, 'triangle', 0.12]].forEach(([m, ty, v]) => {
      const o = c.createOscillator(); o.type = ty; o.frequency.value = freq * m;
      const og = c.createGain(); og.gain.value = v;
      if (m === 4) { og.gain.setValueAtTime(v, t); og.gain.exponentialRampToValueAtTime(0.0001, t + 0.12); }
      o.connect(og); og.connect(g); o.start(t); o.stop(t + (dur || 0.6) + 0.05);
    });
  }

  const Sound = {
    unlock() { ac(); },
    digit(d) { d = Math.abs(parseInt(d, 10)) % 10; tone(NOTES[d], 0, 0.55, 0.45); },
    count(n) { // counting apples: 1..10 climbs the scale
      const i = Math.max(0, Math.min(NOTES.length - 1, n));
      tone(NOTES[i], 0, 0.5, 0.42);
    },
    op() { tone(196.0, 0, 0.25, 0.25, 'triangle'); },
    clear() { tone(220, 0, 0.12, 0.2, 'triangle'); tone(174.6, 0.07, 0.18, 0.18, 'triangle'); },
    pick() { // little "pluck" of a stem + soft thud
      const c = ac(); if (!c) return;
      const t = c.currentTime, o = c.createOscillator(), g = c.createGain();
      o.type = 'sine'; o.frequency.setValueAtTime(900, t); o.frequency.exponentialRampToValueAtTime(260, t + 0.09);
      g.gain.setValueAtTime(0.25, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.12);
      o.connect(g); g.connect(master); o.start(t); o.stop(t + 0.14);
    },
    thud() {
      const c = ac(); if (!c) return;
      const t = c.currentTime, o = c.createOscillator(), g = c.createGain();
      o.type = 'sine'; o.frequency.setValueAtTime(160, t); o.frequency.exponentialRampToValueAtTime(60, t + 0.15);
      g.gain.setValueAtTime(0.5, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.2);
      o.connect(g); g.connect(master); o.start(t); o.stop(t + 0.22);
    },
    success() { [0, 2, 4, 7].forEach((d, i) => tone(NOTES[d] * (d === 7 ? 1 : 1), i * 0.11, 0.9, 0.38)); tone(NOTES[9], 0.48, 1.2, 0.3); },
    soft() { tone(NOTES[2], 0, 0.3, 0.2); tone(NOTES[1], 0.12, 0.4, 0.18); }
  };

  // ---------- narrator / teacher voice ----------
  // Teacher settings (Settings → the speaking teacher): gender, age, voice per language, speed.
  // Android: AndroidTTS.voices(locale) + speakWith(text, locale, voice, rate, pitch); browser: Web Speech.
  const LOCS = { ar: 'ar-EG', en: 'en-GB', fr: 'fr-FR', es: 'es-ES', pt: 'pt-PT' };
  const FEM = /female|woman|fem|hoda|salma|zeina|laila|layla|mariam|amira|samantha|victoria|karen|serena|tessa|fiona|moira|kate|susan|hazel|zira|amelie|audrey|marie|julie|monica|paulina|helena|laura|joana|luciana|catarina|ines|google .*(fr|es|pt|en).*$/i;
  const MAL = /\bmale\b|\bman\b|maged|naayf|tarik|hamed|daniel|alex|fred|thomas|jorge|diego|juan|carlos|paul|david|mark|george|james|rishi|nicolas|henri|duarte|cristiano/i;
  const Voice = {
    lang: 'ar', enabled: true,
    cfg() { try { return Object.assign({ g: 'f', age: 'young', v: {}, rate: 1 }, JSON.parse(localStorage.getItem('mwk.tvoice')) || {}); } catch (e) { return { g: 'f', age: 'young', v: {}, rate: 1 }; } },
    setCfg(o) { const c = Object.assign(this.cfg(), o); try { localStorage.setItem('mwk.tvoice', JSON.stringify(c)); } catch (e) {} return c; },
    // pitch and pace from the teacher's gender and age
    tune(c) { c = c || this.cfg(); const pitch = { f: { young: 1.18, old: 0.98 }, m: { young: 0.92, old: 0.78 } }[c.g === 'm' ? 'm' : 'f'][c.age === 'old' ? 'old' : 'young']; return { pitch, rate: Math.max(0.5, Math.min(1.6, (+c.rate || 1) * (c.age === 'old' ? 0.92 : 1) * 0.95)) }; },
    base(l) { return String(l || this.lang || 'ar').slice(0, 2); },
    // voices this device really has for a language, best first; gender guessed from the name where possible
    list(l) {
      const lg = this.base(l);
      try { if (window.AndroidTTS && AndroidTTS.voices) { const a = JSON.parse(AndroidTTS.voices(LOCS[lg] || lg) || '[]'); return Promise.resolve(a.sort((x, y) => (x.net - y.net) || (y.q - x.q)).map(v => ({ id: v.n, g: FEM.test(v.n) ? 'f' : MAL.test(v.n) ? 'm' : '' }))); } } catch (e) {}
      if (!('speechSynthesis' in window)) return Promise.resolve([]);
      const get = () => speechSynthesis.getVoices().filter(v => v.lang && v.lang.toLowerCase().startsWith(lg)).map(v => ({ id: v.name, g: FEM.test(v.name) ? 'f' : MAL.test(v.name) ? 'm' : '' }));
      const now = get(); if (now.length) return Promise.resolve(now);
      return new Promise(res => { let done = false; const fin = () => { if (!done) { done = true; res(get()); } }; speechSynthesis.onvoiceschanged = fin; setTimeout(fin, 900); });
    },
    speak(text, l) {
      if (!text) return; const lg = this.base(l), locale = LOCS[lg] || 'en-GB', c = this.cfg(), t = this.tune(c), vname = (c.v || {})[lg] || '';
      try {
        if (window.AndroidTTS && AndroidTTS.speakWith) { AndroidTTS.speakWith(String(text), locale, vname, t.rate, t.pitch); return; }
        if (window.AndroidTTS && AndroidTTS.speak) { AndroidTTS.speak(String(text), locale); return; }
      } catch (e) {}
      if ('speechSynthesis' in window) {
        speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(String(text)); u.lang = locale; u.rate = t.rate; u.pitch = t.pitch;
        const vs = speechSynthesis.getVoices().filter(v => v.lang && v.lang.toLowerCase().startsWith(lg));
        const v = vs.find(x => x.name === vname) || vs.find(x => (c.g === 'm' ? MAL : FEM).test(x.name)) || vs[0];
        if (v) u.voice = v;
        speechSynthesis.speak(u);
      }
    },
    say(text, l) { this.speak(text, l); },
    stop() {
      try { if (window.AndroidTTS && window.AndroidTTS.stop) { window.AndroidTTS.stop(); return; } } catch (e) {}
      if ('speechSynthesis' in window) speechSynthesis.cancel();
    }
  };

  // every line the teacher says or shows follows the chosen teacher's gender (Walid: «أنا معلّمتك»)
  const FEMF = [
    [/المعلّم يحتاج/g, 'المعلّمة تحتاج'], [/معلّمك/g, 'معلّمتك'], [/المعلّم المتحدّث/g, 'المعلّمة المتحدّثة'], [/المعلّم(?!ة)/g, 'المعلّمة'],
    [/Le prof a besoin/g, 'La prof a besoin'], [/au prof\b/g, 'à la prof'], [/ton professeur/g, 'ta professeure'], [/le professeur/g, 'la professeure'], [/Professeur qui parle/g, 'Professeure qui parle'], [/\bProf\b/g, 'Prof'],
    [/El profe necesita/g, 'La profe necesita'], [/al profe\b/g, 'a la profe'], [/tu profesor\b/g, 'tu profesora'], [/al profesor\b/g, 'a la profesora'], [/Profesor que habla/g, 'Profesora que habla'], [/\bProfe\b/g, 'Profe'],
    [/O professor precisa/g, 'A professora precisa'], [/ao professor\b/g, 'à professora'], [/o teu professor/g, 'a tua professora'], [/Professor que fala/g, 'Professora que fala'], [/\bo professor\b/g, 'a professora'], [/^Professor$/g, 'Professora']
  ];
  window.MWTeach = t => { t = String(t == null ? '' : t); if (Voice.cfg().g === 'm') return t; FEMF.forEach(([r, f]) => { t = t.replace(r, f); }); return t; };
  Voice.raw = Voice.speak; // ignores the narrator on/off switch (teacher preview, voice tutor)
  window.Sound = Sound; window.Voice = Voice;
})();
