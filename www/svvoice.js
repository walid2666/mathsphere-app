// «🔊 اشرح لي» (Walid 2026-12-21): the whole solution is read in one go, no «التالي» per step.
// A slim player bar sits at the very bottom; the paper stays fully visible.
// Controls: ↺ from the start, ⏮ previous step, ⏯ pause / play, ⏭ next step, 🎓 ask the teacher, ✕ close.
// Android TTS has no "finished" callback, so step positions there are estimated from text length and speed.
(function () {
  const S = window.Solver; if (!S) return;
  const TX = {
    ar: { step: 'الخطوة {i} من {n}', ans: 'الإجابة', ansSay: 'الإجابة: ', done: 'انتهى الشرح', play: 'تشغيل', pause: 'إيقاف مؤقت', prev: 'الخطوة السابقة', next: 'الخطوة التالية', again: 'من البداية', ask: 'اسأل المعلّمة', close: 'إغلاق' },
    en: { step: 'Step {i} of {n}', ans: 'The answer', ansSay: 'The answer: ', done: 'Finished', play: 'Play', pause: 'Pause', prev: 'Previous step', next: 'Next step', again: 'From the start', ask: 'Ask the teacher', close: 'Close' },
    fr: { step: 'Étape {i} sur {n}', ans: 'La réponse', ansSay: 'La réponse : ', done: 'Terminé', play: 'Lecture', pause: 'Pause', prev: 'Étape précédente', next: 'Étape suivante', again: 'Depuis le début', ask: 'Demander au prof', close: 'Fermer' },
    es: { step: 'Paso {i} de {n}', ans: 'La respuesta', ansSay: 'La respuesta: ', done: 'Terminado', play: 'Reproducir', pause: 'Pausa', prev: 'Paso anterior', next: 'Paso siguiente', again: 'Desde el principio', ask: 'Preguntar al profe', close: 'Cerrar' },
    pt: { step: 'Passo {i} de {n}', ans: 'A resposta', ansSay: 'A resposta: ', done: 'Terminado', play: 'Reproduzir', pause: 'Pausa', prev: 'Passo anterior', next: 'Passo seguinte', again: 'Desde o início', ask: 'Perguntar ao professor', close: 'Fechar' }
  };
  const LOC = { ar: 'ar-EG', en: 'en-GB', fr: 'fr-FR', es: 'es-ES', pt: 'pt-PT' };
  const teach = t => (window.MWTeach || (x => x))(t);
  let P = null;

  function segments(sv, lg, tx) {
    const n = sv.stepList().length, out = [];
    for (let i = 0; i < n; i++) out.push({ say: sv.explainStep(i, lg).speak.replace(/[⟶⟵⇒⇐→←]/g, '، '), lbl: tx.step.replace('{i}', i + 1).replace('{n}', n) });
    const a = String(sv.last.multi ? '' : sv.last.answer || '');
    if (a) out.push({ say: tx.ansSay + sv.speakMath(a, lg) + '.', lbl: tx.ans });
    return out.filter(s => s.say && s.say.trim());
  }
  // rough speaking time of a text on Android (no end callback there)
  const est = (t, lg) => {
    let rate = 1; try { rate = Voice.tune().rate || 1; } catch (e) {}
    const cps = (lg === 'ar' ? 12.5 : 14) * rate;
    return (String(t).length / cps + 0.45 + (String(t).match(/[.,:؛،]/g) || []).length * 0.18) * 1000;
  };
  const stopAll = () => { try { window.Voice && Voice.stop && Voice.stop(); } catch (e) {} try { window.speechSynthesis && speechSynthesis.cancel(); } catch (e) {} };

  function close() {
    if (!P) return; const p = P; P = null;
    p.gen++; p.timers.forEach(clearTimeout); clearInterval(p.watch); stopAll();
    document.removeEventListener('visibilitychange', p.onVis);
    p.bar.remove(); p.sp.remove(); document.body.classList.remove('sv-vplay');
  }
  function render() {
    if (!P) return; const p = P, s = p.segs[Math.min(p.idx, p.segs.length - 1)];
    p.lbl.textContent = p.finished ? p.tx.done : (s ? s.lbl : '');
    p.pp.textContent = p.playing ? '⏸' : (p.finished ? '↻' : '▶');
    p.pp.setAttribute('aria-label', p.playing ? p.tx.pause : p.tx.play);
    p.fill.style.width = (p.finished ? 100 : Math.round(100 * p.idx / Math.max(1, p.segs.length))) + '%';
    p.prev.disabled = p.idx <= 0 && !p.finished; p.next.disabled = p.idx >= p.segs.length - 1 || p.finished;
  }
  function halt() { const p = P; p.gen++; p.timers.forEach(clearTimeout); p.timers = []; stopAll(); p.playing = false; }
  function finish() { P.playing = false; P.finished = true; P.idx = 0; render(); }
  function play(i) {
    const p = P; if (!p) return; halt();
    p.idx = Math.max(0, Math.min(p.segs.length - 1, i)); p.playing = true; p.finished = false; render(); run(p.gen);
  }
  function run(g) {
    const p = P; if (!p || g !== p.gen || !p.playing) return;
    if (p.idx >= p.segs.length) return finish();
    const android = window.AndroidTTS && (AndroidTTS.speakWith || AndroidTTS.speak);
    if (!android && window.speechSynthesis && window.SpeechSynthesisUtterance) {
      // browser: one utterance per step, chained on «end», so positions are exact
      const u = new SpeechSynthesisUtterance(p.segs[p.idx].say), lg = p.lg;
      u.lang = LOC[lg] || 'en-GB';
      try { const c = Voice.cfg(), t = Voice.tune(c); u.rate = t.rate; u.pitch = t.pitch; const vs = speechSynthesis.getVoices().filter(v => v.lang && v.lang.toLowerCase().startsWith(lg)); const v = vs.find(x => x.name === (c.v || {})[lg]) || vs[0]; if (v) u.voice = v; } catch (e) {}
      const nx = () => { if (!P || g !== P.gen) return; P.idx++; render(); run(g); };
      u.onend = nx; u.onerror = e => { if (e && (e.error === 'interrupted' || e.error === 'canceled')) return; nx(); };
      speechSynthesis.speak(u);
      return;
    }
    if (!android && !window.Voice) { S.say(p.segs.slice(p.idx).map(s => s.say).join(' '), p.lg); return finish(); }
    // Android: send as many whole steps as fit in one TTS call (limit ~4000 chars) and move the marker by time
    let text = '', end = p.idx, t = 0;
    while (end < p.segs.length && (text.length + p.segs[end].say.length < 3800 || end === p.idx)) { text += (text ? ' ' : '') + p.segs[end].say; end++; }
    Voice.raw(text.slice(0, 3900), p.lg);
    for (let k = p.idx; k < end; k++) {
      t += est(p.segs[k].say, p.lg);
      const last = k === end - 1;
      p.timers.push(setTimeout(() => { if (!P || g !== P.gen) return; P.idx = k + 1; if (last) run(g); else render(); }, t));
    }
  }

  S.openVoice = function () {
    if (!this.last) return;
    close(); const old = document.querySelector('.sv-sheet.tutor'); if (old) old.remove();
    const lg = String(this.sl ? this.sl() : 'ar').slice(0, 2), tx = TX[lg] || TX.en;
    const segs = segments(this, lg, tx); if (!segs.length) return;
    const mk = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
    const bar = mk('div', 'sv-vbar'); bar.dir = lg === 'ar' ? 'rtl' : 'ltr';
    const track = mk('div', 'sv-vtrack'), fill = mk('i'); track.appendChild(fill);
    const lbl = mk('span', 'sv-vlbl');
    const b = (txt, cls, aria, fn) => { const x = mk('button', 'sv-vb ' + cls, txt); x.type = 'button'; x.setAttribute('aria-label', aria); x.title = aria; x.onclick = e => { e.stopPropagation(); fn(); }; return x; };
    const ctl = mk('div', 'sv-vctl'); ctl.dir = 'ltr';
    const again = b('↺', 'again', tx.again, () => play(0));
    const prev = b('⏮', 'prev', tx.prev, () => play(P.finished ? P.segs.length - 1 : P.idx - 1));
    const pp = b('⏸', 'pp', tx.pause, () => { if (P.playing) { halt(); render(); } else play(P.finished ? 0 : P.idx); });
    const next = b('⏭', 'next', tx.next, () => play(P.idx + 1));
    const ask = b('🎓', 'ask', teach(tx.ask), () => { close(); S.openTutor(); });
    const x = b('✕', 'x', tx.close, close);
    ctl.append(again, prev, pp, next);
    const row = mk('div', 'sv-vrow'); row.append(x, lbl, ctl, ask);
    bar.append(track, row);
    document.body.appendChild(bar); document.body.classList.add('sv-vplay');
    // the bar covers the tab bar while it is open; a spacer under the paper keeps its last line reachable
    const tb = document.querySelector('.mw-tabbar'), th = tb ? tb.getBoundingClientRect().height : 0;
    if (th > bar.offsetHeight) bar.style.minHeight = th + 'px';
    if (tb && tb.offsetWidth) bar.style.maxWidth = tb.offsetWidth + 'px';
    const sp = mk('div', 'sv-vspace'); sp.style.height = (Math.max(th, bar.offsetHeight) + 16) + 'px';
    if (this.mainOut) this.mainOut.appendChild(sp);
    const owner = this.last;
    P = { bar, sp, lbl, pp, prev, next, fill, segs, lg, tx, idx: 0, playing: false, finished: false, gen: 0, timers: [],
      watch: setInterval(() => { if (!P) return; if (S.last !== owner || !document.body.contains(S.mainOut || document.body)) close(); }, 1200),
      onVis: () => { if (document.hidden && P && P.playing) { halt(); render(); } } };
    document.addEventListener('visibilitychange', P.onVis);
    play(0);
  };
  S.closeVoice = close;
  S.voiceOpen = () => !!P;
  // back button closes the player first (one step back)
  const hook = () => { const A = window.App; if (!A || !A.back || A.back._sv) return; const ob = A.back; A.back = function () { if (P) { close(); return true; } return ob.apply(this, arguments); }; A.back._sv = 1; };
  if (document.readyState === 'complete') hook(); else window.addEventListener('load', hook);
})();
