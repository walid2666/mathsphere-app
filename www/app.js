// MathWorld Kids – app shell: child profiles (who is playing?), neutral age picker, calculator, parent gate, navigation.
(function () {
  const $ = id => document.getElementById(id);
  const store = {
    get(k, d) { try { const v = localStorage.getItem('mwk.' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem('mwk.' + k, JSON.stringify(v)); } catch (e) {} }
  };

  // Age → world. Only the Farm world is built in this prototype.
  function worldFor(age) {
    if (age <= 7) return 'farm';
    if (age <= 9) return 'ocean';
    if (age <= 12) return 'lab';
    return 'space';
  }
  const KEYS_BY_WORLD = {
    farm: ['+', '−'],
    ocean: ['+', '−', '×', '÷'],
    lab: ['+', '−', '×', '÷', '√', 'x²', '%', '.'],
    space: ['+', '−', '×', '÷', '√', 'x²', '%', '.']
  };

  // before any profile exists the app speaks the phone's own language (ar/en/fr/es/pt, else English)
  const sysLang = () => { let l = ''; try { l = (window.AndroidApp && AndroidApp.locale && AndroidApp.locale()) || ''; } catch (e) {} l = (l || (navigator.languages && navigator.languages[0]) || navigator.language || 'en').slice(0, 2).toLowerCase(); return ['ar', 'en', 'fr', 'es', 'pt'].includes(l) ? l : 'en'; };
  const App = {
    lang: store.get('lang', null) || sysLang(),
    age: null,
    profile: null,
    profiles: store.get('profiles', null),
    screen: 'profiles',
    get L() { const L = I18N[this.lang]; return this.lang === 'en' && window.EnVar ? EnVar.obj(L) : L; },

    init() {
      this.buildAgeGrid();
      this.buildKeypad();
      this.applyLang();
      $('lang-btn').onclick = () => { const LS = ['ar', 'en', 'fr', 'es', 'pt']; this.lang = LS[(LS.indexOf(this.lang) + 1) % 5]; store.set('lang', this.lang); this.applyLang(); Sound.op(); };
      $('age-ok').onclick = () => this.saveProfile();
      $('form-back').onclick = () => this.showProfiles();
      $('p-delete').onclick = () => this.deleteProfile();
      $('p-gender').querySelectorAll('button').forEach(b => b.onclick = () => { this.pendingGender = b.dataset.g; this.paintForm(); Sound.op(); });
      $('p-name').addEventListener('keydown', e => { if (e.key === 'Enter') e.target.blur(); });
      $('edit-btn').onclick = () => {
        if (this.editing) { this.editing = false; this.renderProfiles(); return; }
        this.openGate(() => { this.editing = true; this.renderProfiles(); });
      };
      $('settings-btn').onclick = () => this.showProfiles();
      $('gate-cancel').onclick = () => this.closeGate();
      $('demo-btn').onclick = () => { Sound.unlock(); this.demoToggle = !this.demoToggle; const x = 1 + ((Math.random() * 5) | 0), y = 1 + ((Math.random() * 4) | 0); this.openFarm(this.demoToggle ? '+' : '−', this.demoToggle ? x : x + y, y); };
      $('farm-back').onclick = () => this.closeFarm();
      $('farm-replay').onclick = () => this.openFarm(this.lastSim.op, this.lastSim.a, this.lastSim.b);
      $('sim-btn').onclick = () => { if (this.simArgs) this.openFarm(...this.simArgs); else if (this.solveArgs) this.openSolver(this.solveArgs); };
      $('solver-btn').onclick = () => { Sound.unlock(); this.openSolver(this.lastExpr || ''); };
      if (window.Solver) Solver.mount($('screen-solver'), () => this.lang, () => { if (this.navBack()) return; const r = this.solverReturn; this.solverReturn = null; if (r === 'adv') Adv.open(); else if (r === 'home' || this.profile) this.showHome(); else this.showProfiles(); });
      $('adv-btn').onclick = () => { Sound.unlock(); Adv.open(); };
      if ($('ar-btn')) $('ar-btn').onclick = () => window.MWKAR && MWKAR.open({ kind: 'apples' });
      document.addEventListener('keydown', e => {
        if (this.screen !== 'calc') return;
        const map = { '+': '+', '-': '−', '*': '×', '/': '÷', 'Enter': '=', '=': '=', 'Backspace': '⌫', 'Escape': 'C', '.': '.' };
        const k = /^[0-9]$/.test(e.key) ? e.key : map[e.key];
        if (k) { const b = this.keyEls[k]; if (b && !b.classList.contains('off')) { b.classList.add('down'); setTimeout(() => b.classList.remove('down'), 90); this.press(k); } }
      });
      // migrate the single saved age of older versions into a first profile
      if (!this.profiles) {
        const old = store.get('age', null);
        this.profiles = old != null ? [{ id: 'p1', name: '', age: old, gender: 'boy' }] : [];
        store.set('profiles', this.profiles);
      }
      this.showProfiles(); // every launch starts with "who is playing?"
    },

    // ---------------- profiles
    showProfiles() {
      this.editing = false;
      if (!this.profiles.length) return this.openForm(null);
      this.renderProfiles(); this.show('profiles');
    },
    renderProfiles() {
      const g = $('profile-grid'), L = this.L;
      $('screen-profiles').classList.toggle('editing', !!this.editing);
      $('edit-btn').classList.toggle('on', !!this.editing);
      $('edit-btn').textContent = this.editing ? L.done : L.edit;
      const cols = ['#c8553d', '#2f7ad0', '#3c8a4a', '#a8541e', '#7a4aa8', '#c0901a'];
      g.innerHTML = '';
      this.profiles.forEach((p, i) => {
        const b = document.createElement('button');
        b.type = 'button'; b.className = 'pcard';
        const nm = p.name || L[(p.age >= 12 ? 'student' : 'child') + 'N' + (p.gender === 'girl' ? 'f' : '')].replace('{n}', i + 1);
        b.innerHTML = '<span class="av"></span><span class="nm"></span><span class="ag"></span><span class="pen" aria-hidden="true">✎</span>';
        const av = b.querySelector('.av'); av.style.background = cols[i % cols.length]; av.textContent = nm.charAt(0);
        b.querySelector('.nm').textContent = nm;
        b.querySelector('.ag').textContent = (p.age > 10 ? L.ageN11 : L.ageN).replace('{n}', p.age);
        b.onclick = () => { Sound.unlock(); if (this.editing) this.openForm(p); else this.usePlayer(p); };
        g.appendChild(b);
      });
      const add = document.createElement('button');
      add.type = 'button'; add.className = 'pcard add';
      add.innerHTML = '<span class="plus">+</span><span class="nm"></span>';
      add.querySelector('.nm').textContent = L.addChild;
      add.onclick = () => this.openForm(null);
      g.appendChild(add);
    },
    usePlayer(p) {
      this.profile = p; this.age = p.age;
      Sound.digit(p.age % 10);
      this.resetCalc();
      if (this.showHome) this.showHome(); else if (window.Adv) Adv.open('learn');
    },
    openForm(p) {
      this.formFor = p;
      this.pendingAge = p ? p.age : null; this.pendingGender = p ? p.gender : null;
      $('p-name').value = p ? p.name : '';
      $('form-title').textContent = p ? this.L.editChild : this.L.newChild;
      $('p-delete').classList.toggle('hidden', !p);
      $('form-back').classList.toggle('hidden', !this.profiles.length);
      { const fl = $('form-lang'); fl.classList.toggle('hidden', !!this.profiles.length); fl.querySelector('b').textContent = { ar: 'العربية', en: 'English', fr: 'Français', es: 'Español', pt: 'Português' }[this.lang]; fl.onclick = () => this.langSheet && this.langSheet(true); }
      this.paintForm(); this.show('age');
    },
    paintForm() {
      $('p-gender').querySelectorAll('button').forEach(b => b.classList.toggle('sel', b.dataset.g === this.pendingGender));
      document.querySelectorAll('.age-cell').forEach(c => c.classList.toggle('sel', +c.dataset.age === this.pendingAge));
      $('age-ok').disabled = this.pendingAge == null;
      const q = document.querySelector('#screen-age .age-q');
      q.textContent = this.pendingGender === 'girl' ? this.L.ageQf : this.L.ageQ;
    },
    saveProfile() {
      if (this.pendingAge == null) return;
      Sound.unlock();
      const name = $('p-name').value.trim().slice(0, 16), gender = this.pendingGender || 'boy';
      let p = this.formFor;
      if (p) Object.assign(p, { name, age: this.pendingAge, gender });
      else { p = { id: 'p' + Date.now(), name, age: this.pendingAge, gender }; this.profiles.push(p); }
      store.set('profiles', this.profiles);
      Sound.success();
      if (this.formFor) this.showProfiles(); else this.usePlayer(p);
    },
    deleteProfile() {
      const p = this.formFor; if (!p) return;
      this.profiles = this.profiles.filter(x => x !== p);
      store.set('profiles', this.profiles);
      this.showProfiles();
    },

    // another language: the words of the page, then the page itself is drawn again
    applyLang() {
      this.putWords();
      if (this.screen === 'home') this.showHome();
      if (this.screen === 'settings') this.showSettings();
      if (this.screen === 'profile') this.showProfile();
      if (this.screen === 'pform' && this._pd) { this._pd._keep = true; this.openForm(this._pd._for); }
      this.tell('language');
    },
    putWords() {
      const ar = this.lang === 'ar';
      document.documentElement.lang = this.lang; document.documentElement.dir = ar ? 'rtl' : 'ltr';
      $('lang-btn').textContent = { ar: 'EN', en: 'FR', fr: 'ES', es: 'PT', pt: 'عربي' }[this.lang] || 'EN';
      document.querySelectorAll('[data-t]').forEach(n => { n.textContent = this.L[n.dataset.t]; });
      Voice.lang = this.lang;
      if (this.age != null) this.updateWorldChip();
      if (window.Solver && Solver.host) Solver.applyLang();
      if (this.screen === 'adv' && window.Adv) Adv.open();
      if (this.screen === 'profiles' && this.profiles) this.renderProfiles();
      if (this.screen === 'age') { this.paintForm(); const fl = $('form-lang'); if (fl) fl.querySelector('b').textContent = { ar: 'العربية', en: 'English', fr: 'Français', es: 'Español', pt: 'Português' }[this.lang]; }
    },

    // ---------------- what other files add to the app, without wrapping its functions: App.on('home', function () { … })
    //   leave (the next screen) · show (the screen) · any page: home, profile, settings, profiles, form, place, solver, calc (it has just been drawn)
    //   language · switch (another pupil is about to come) · player (the pupil) · kidLessons (year, lesson) · kidLesson (body, year, lesson) · part ('tools', which one)
    ...window.MWEvents(),
    // App.onBack(f): the phone's back button asks the newest first; f gives true (I closed something), false (leave the app) or nothing (not mine)
    _backs: [],
    onBack(f) { this._backs.unshift(f); },
    show(name) {
      this.tell('leave', name);
      ['profiles', 'age', 'calc', 'farm', 'solver', 'adv', 'home', 'profile', 'settings', 'place', 'pform'].forEach(s => { const n = $('screen-' + s); if (n) n.classList.toggle('hidden', s !== name); });
      this.screen = name;
      this.tell('show', name);
    },

    toast(msg) {
      const t = $('toast'); t.textContent = msg; t.classList.toggle('up', this.screen === 'adv'); t.classList.remove('hidden'); // above the answer buttons of a lesson
      clearTimeout(this._toastT); this._toastT = setTimeout(() => t.classList.add('hidden'), 2200);
    },

    // ---------------- age screen (neutral: nothing pre-selected, no hints about the "right" age)
    buildAgeGrid() {
      const g = $('age-grid');
      for (let a = 4; a <= 16; a++) {
        const b = document.createElement('button');
        b.type = 'button'; b.className = 'age-cell'; b.textContent = a === 16 ? '16+' : a; b.dataset.age = a;
        b.onclick = () => { this.pendingAge = a; this.paintForm(); Sound.digit(a % 10); };
        g.appendChild(b);
      }
    },

    // ---------------- calculator
    buildKeypad() {
      const layout = [
        ['C', 'fn'], ['⌫', 'fn'], ['√', 'op'], ['÷', 'op'],
        ['7'], ['8'], ['9'], ['×', 'op'],
        ['4'], ['5'], ['6'], ['−', 'op'],
        ['1'], ['2'], ['3'], ['+', 'op'],
        ['x²', 'op'], ['0'], ['.', 'fn'], ['=', 'eq']
      ];
      const pad = $('keypad'); this.keyEls = {};
      layout.forEach(([k, cls]) => {
        const b = document.createElement('button');
        b.type = 'button'; b.className = 'key' + (cls ? ' ' + cls : ''); b.textContent = k;
        b.setAttribute('aria-label', k);
        b.addEventListener('pointerdown', e => { e.preventDefault(); Sound.unlock(); this.press(k); });
        pad.appendChild(b); this.keyEls[k] = b;
      });
      this.resetCalc();
    },
    updateWorldChip() {
      const w = worldFor(this.age);
      const nm = this.profile && this.profile.name ? this.profile.name.replace(/[<>&"]/g, '') + ' · ' : '';
      $('world-chip').innerHTML = nm + this.L.worldChip.replace('{w}', '<b>' + this.L.worlds[w] + '</b>').replace('{age}', this.age);
      const allowed = KEYS_BY_WORLD[w];
      if (!this.keyEls) return;
      ['+', '−', '×', '÷', '√', 'x²', '%', '.'].forEach(k => { if (this.keyEls[k]) this.keyEls[k].classList.toggle('off', !allowed.includes(k)); });
    },
    showCalc() { this.updateWorldChip(); this.show('calc'); },

    resetCalc() { this.acc = null; this.op = null; this.cur = ''; this.done = false; this.render('', '0'); this.hideSim(); },
    fmt(n) {
      if (!isFinite(n)) return '—';
      const r = Math.round(n * 1e9) / 1e9;
      let s = String(r);
      if (s.length > 12) s = r.toPrecision(9).replace(/\.?0+(e|$)/, '$1');
      return s;
    },
    render(expr, val) {
      $('expr').textContent = expr; const r = $('result'); r.textContent = val;
      r.classList.toggle('small', String(val).length > 9);
    },
    compute(a, op, b) {
      switch (op) { case '+': return a + b; case '−': return a - b; case '×': return a * b; case '÷': return b === 0 ? NaN : a / b; }
      return b;
    },
    playNumber(str) { // each digit of the answer plays its note
      [...String(str)].filter(c => /[0-9]/.test(c)).slice(0, 8).forEach((d, i) => setTimeout(() => Sound.digit(d), 140 * i));
    },
    press(k) {
      this.hideSim();
      const val = () => this.cur === '' ? (this.acc == null ? 0 : this.acc) : parseFloat(this.cur);
      if (/^[0-9]$/.test(k)) {
        if (this.done) { this.acc = null; this.op = null; this.cur = ''; this.done = false; }
        if (this.cur.replace('.', '').length >= 12) return;
        this.cur = this.cur === '0' ? k : this.cur + k;
        Sound.digit(k);
        this.render(this.exprText(), this.cur);
        return;
      }
      switch (k) {
        case '.':
          if (this.done) { this.acc = null; this.op = null; this.cur = ''; this.done = false; }
          if (!this.cur.includes('.')) this.cur = (this.cur || '0') + '.';
          Sound.op(); this.render(this.exprText(), this.cur); return;
        case 'C': Sound.clear(); this.resetCalc(); return;
        case '⌫':
          Sound.clear();
          if (this.done) { this.resetCalc(); return; }
          this.cur = this.cur.slice(0, -1);
          this.render(this.exprText(), this.cur || (this.acc != null ? this.fmt(this.acc) : '0')); return;
        case '+': case '−': case '×': case '÷': {
          Sound.op();
          if (this.done) { this.acc = parseFloat(this.cur); this.cur = ''; this.done = false; }
          else if (this.cur !== '') {
            const v = parseFloat(this.cur);
            this.acc = this.acc == null || this.op == null ? v : this.compute(this.acc, this.op, v);
            this.cur = '';
          } else if (this.acc == null) this.acc = 0;
          if (this.acc !== this.acc) { this.toast(this.L.divZero); this.resetCalc(); return; }
          this.op = k;
          this.render(this.exprText(), this.fmt(this.acc)); return;
        }
        case '√': case 'x²': case '%': {
          const v = val();
          const r = k === '√' ? Math.sqrt(v) : k === 'x²' ? v * v : v / 100;
          const label = k === '√' ? `√(${this.fmt(v)})` : k === 'x²' ? `${this.fmt(v)}²` : `${this.fmt(v)}%`;
          this.cur = this.fmt(r);
          if (this.done || this.op == null) { this.acc = null; this.op = null; this.done = true; this.render(label + ' =', this.cur); this.playNumber(this.cur); this.offerSolver(label); }
          else this.render(this.exprText(), this.cur);
          Sound.op(); return;
        }
        case '=': {
          if (this.op == null || this.cur === '') { Sound.op(); return; }
          const a = this.acc, b = parseFloat(this.cur), op = this.op;
          if (op === '÷' && b === 0) { this.toast(this.L.divZero); Sound.soft(); return; }
          const r = this.compute(a, op, b);
          this.render(`${this.fmt(a)} ${op} ${this.fmt(b)} =`, this.fmt(r));
          this.playNumber(this.fmt(r));
          this.acc = null; this.op = null; this.cur = this.fmt(r); this.done = true;
          this.offerSim(op, a, b);
          return;
        }
      }
    },
    exprText() { return this.op ? `${this.fmt(this.acc)} ${this.op}` : ''; },

    offerSolver(expr) {
      const btn = $('sim-btn'); this.simArgs = null; this.solveArgs = expr; this.lastExpr = expr;
      btn.classList.remove('hidden', 'muted'); btn.textContent = '✎  ' + this.L.seeSteps;
    },
    offerSim(op, a, b) {
      const btn = $('sim-btn'), L = this.L;
      this.simArgs = null; this.solveArgs = null;
      const expr = `${this.fmt(a)} ${op} ${this.fmt(b)}`; this.lastExpr = expr;
      const ints = Number.isInteger(a) && Number.isInteger(b) && a >= 0 && b >= 0;
      if (!ints) return this.offerSolver(expr);
      btn.classList.remove('hidden', 'muted');
      const big = op === '×' ? (a > 10 || b > 10) : op === '÷' ? (a > 60 || b > 10 || b === 0) : (a > 999 || b > 999);
      if (big || (op === '−' && b > a)) return this.offerSolver(expr);
      if (op === '−' && b > a) { btn.textContent = L.simNeg; btn.classList.add('muted'); return; }
      const w = worldFor(this.age);
      btn.textContent = '▶  ' + L.simGo;
      this.simArgs = [op, a, b];
    },
    openSolver(prefill) { this._svOpened = true; window.MWNt && window.MWNt.solver(); this.show('solver'); Solver.open(prefill); },
    hideSim() { $('sim-btn').classList.add('hidden'); },

    // ---------------- farm
    openFarm(op, a, b) {
      this.tell('part', 'story');
      this.lastSim = { op, a, b };
      this.show('farm');
      $('narrator-text').textContent = '';
      requestAnimationFrame(() => World.start($('scene-host'), op, a, b, this.L, this.age || 6, this.forceTheme, this.profile));
    },
    closeFarm() { World.stop(); $('choices').classList.add('hidden'); if (this.showHome && this.profile) this.showHome(); else this.showProfiles(); },

    // ---------------- parent gate (changing age / settings)
    openGate(onOk) {
      // the answer is typed, not picked: guessing does not work, and two-digit products are beyond a young child
      const x = 12 + ((Math.random() * 8) | 0), y = 6 + ((Math.random() * 4) | 0), ans = x * y;
      $('gate-q').textContent = `${x} × ${y} = ?`;
      const box = $('gate-answers'); box.innerHTML = '';
      const i = document.createElement('input'), b = document.createElement('button');
      i.type = 'text'; i.inputMode = 'numeric'; i.maxLength = 5; i.autocomplete = 'off'; i.className = 'gate-in'; i.setAttribute('aria-label', $('gate-q').textContent);
      b.type = 'button'; b.textContent = '✓'; b.setAttribute('aria-label', 'OK');
      const go = () => {
        const v = i.value.replace(/[٠-٩]/g, c => '٠١٢٣٤٥٦٧٨٩'.indexOf(c)).trim(); if (!v) return i.focus();
        this.closeGate();
        if (+v === ans) { if (onOk) onOk(); } else this.toast(this.L.gateWrong);
      };
      b.onclick = go; i.onkeydown = e => { if (e.key === 'Enter') go(); };
      box.append(i, b);
      $('gate').classList.remove('hidden'); try { i.focus(); } catch (e) {}
    },
    closeGate() { $('gate').classList.add('hidden'); }
  };

  window.App = App;
  window.appBack = () => App.back(); // the phone's back button, called from MainActivity; true = handled (App.back is in home.js)
  App.lastSim = { op: '+', a: 2, b: 2 };
  // solving from a photo needs a server: its buttons, tour steps and hints stay away until there is one (window.MWK_API), then return by themselves
  window.MWPhoto = () => !!(window.MWK_API || window.claude);
  const markPhoto = () => document.documentElement.classList.toggle('mw-nophoto', !MWPhoto());
  markPhoto(); App.on('show', markPhoto);
  App.init();
})();
