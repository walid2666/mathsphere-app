/* Web 438 (2026-12-29): faults of the app itself found by the full audit. Readable on purpose; loaded after home.js, it extends
   window.Adv / Solver / App / MWKAR instead of touching the big solver.js file. Must parse on Chromium 80. */
(function () {
  'use strict';
  const App = window.App, Adv = window.Adv; if (!App || !Adv) return;
  const el = (tag, cls, txt) => { const n = document.createElement(tag); if (cls) n.className = cls; if (txt != null) n.textContent = txt; return n; };
  const btn = (cls, txt, on) => { const b = el('button', cls, txt); b.type = 'button'; if (on) b.onclick = on; return b; };
  const LI = () => Math.max(0, ['ar', 'en', 'fr', 'es', 'pt'].indexOf(App.lang));
  const T = (...a) => { const i = LI(), s = a[i] == null ? a[1] : a[i]; return i === 1 && window.EnVar ? EnVar.fix(s) : s; };
  const get = (k, d) => { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } };
  const set = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };

  // ---------- 1. photo solving needs a server: its buttons, tour steps and hints stay away until there is one (window.MWK_API), then return by themselves
  const photo = window.MWPhoto = () => !!(window.MWK_API || window.claude);
  const mark = () => document.documentElement.classList.toggle('mw-nophoto', !photo()); mark();
  if (window.MWFix) { // the error text of the solver offered the photo as well
    const f0 = window.MWFix; const f = window.MWFix = function (...a) {
      const r = f0.apply(this, a);
      if (r && r.error && !photo()) r.error = String(r.error).replace('، أو صوّرها', '').replace(/, or take a photo| , ?ou prends une photo|, ou prends une photo| o haz una foto| ou tira uma foto/, '');
      return r;
    }; Object.assign(f, f0);
  }

  // ---------- 2. words: honest exam titles, short placeholders, exam screens in French, Spanish and Portuguese
  const NAMES = {
    'نماذج امتحانات الوزارة': ['نماذج امتحانات تدريبية', 'Practice model exams', 'Examens d’entraînement', 'Exámenes de práctica', 'Exames de treino'],
    'نماذج امتحانات على النمط الرسمي': ['نماذج امتحانات تدريبية', 'Practice model exams', 'Examens d’entraînement', 'Exámenes de práctica', 'Exames de treino'],
    'الحلول مفصولة بفاصلة: 2, 3': ['مثل: 2, 3', 'e.g. 2, 3', 'ex. 2 ; 3', 'p. ej. 2; 3', 'ex. 2; 3'],
    'الحلول مفصولة بفاصلة': ['مثل: 2, 3', 'e.g. 2, 3', 'ex. 2 ; 3', 'p. ej. 2; 3', 'ex. 2; 3']
  };
  const T0 = Adv.T; Adv.T = function (a, ...r) { const n = NAMES[a]; return n ? T(...n) : T0.call(this, a, ...r); };
  const NOTE = () => T('أسئلة من إعدادنا على نمط الامتحانات، وليست امتحانات رسمية صادرة عن الوزارة.', 'Questions written by us in the style of the exams. They are not official ministry papers.', 'Questions rédigées par nous dans le style des examens. Ce ne sont pas des sujets officiels.', 'Preguntas escritas por nosotros al estilo de los exámenes. No son exámenes oficiales.', 'Perguntas escritas por nós ao estilo dos exames. Não são exames oficiais.');
  ['egExamsBlock', 'cExamsBlock'].forEach(k => { const o = Adv[k]; if (!o) return; Adv[k] = function (host, ...r) { const x = o.call(this, host, ...r), b = host.querySelectorAll('.egx-block'), t = b.length && b[b.length - 1].querySelector('.adv-title'); if (t) { const at = t.closest('.egx-head') || t; at.after(el('p', 'adv-note egx-unoff', NOTE())); } return x; }; });

  // English text of the exam screens → [French, Spanish, Portuguese]; patterns carry the numbers
  const W = {
    'Calculator allowed': ['Calculatrice autorisée', 'Calculadora permitida', 'Calculadora permitida'], 'Unit tests:': ['Tests par unité :', 'Pruebas por unidad:', 'Testes por unidade:'], 'Unit ': ['Unité ', 'Unidad ', 'Unidade '],
    'Exam night': ['Veille de l’examen', 'La noche antes del examen', 'Véspera do exame'], '‹ Lessons': ['‹ Leçons', '‹ Lecciones', '‹ Lições'], '‹ Exams': ['‹ Examens', '‹ Exámenes', '‹ Exames'],
    'exam-night check': ['test de la veille', 'prueba de la noche antes', 'teste da véspera'], 'Time': ['Durée', 'Tiempo', 'Tempo'], 'Total': ['Total', 'Total', 'Total'], 'Calculator': ['Calculatrice', 'Calculadora', 'Calculadora'],
    'allowed': ['autorisée', 'permitida', 'permitida'], 'not allowed': ['non autorisée', 'no permitida', 'não permitida'], 'Unit': ['Unité', 'Unidad', 'Unidade'], 'Marks': ['Points', 'Puntos', 'Pontos'],
    'Multiple choice is marked automatically. Essay questions: solve them on paper; after you submit you see the model answer with its mark scheme and tick the steps you did.': ['Le QCM est corrigé automatiquement. Résous les questions rédigées sur une feuille ; après la remise, tu vois le corrigé avec le barème et tu coches les étapes réussies.', 'Las preguntas de opción múltiple se corrigen solas. Resuelve las de desarrollo en papel; al entregar verás la solución modelo con sus puntos y marcarás los pasos que hiciste.', 'As perguntas de escolha múltipla são corrigidas automaticamente. Resolve as de desenvolvimento no papel; depois de entregar vês a resolução modelo com a pontuação e assinalas os passos que fizeste.'],
    'Start the exam ⏱': ['Commencer l’examen ⏱', 'Empezar el examen ⏱', 'Começar o exame ⏱'], 'Write your answers on paper, then mark them step by step': ['Écris tes réponses sur une feuille, puis corrige-les étape par étape', 'Escribe tus respuestas en papel y corrígelas paso a paso', 'Escreve as respostas no papel e corrige-as passo a passo'],
    'Tick the steps you did': ['Coche les étapes réussies', 'Marca los pasos que hiciste', 'Assinala os passos que fizeste'], "Time's up": ['Temps écoulé', 'Se acabó el tiempo', 'O tempo acabou'], 'Not answered. ': ['Sans réponse. ', 'Sin responder. ', 'Sem resposta. '],
    'Scratch (optional): write your steps here or on paper': ['Brouillon (facultatif) : écris tes étapes ici ou sur une feuille', 'Borrador (opcional): escribe tus pasos aquí o en papel', 'Rascunho (opcional): escreve os passos aqui ou no papel'],
    'Model answer and mark scheme': ['Corrigé et barème', 'Solución modelo y puntuación', 'Resolução modelo e pontuação'], 'Answer: ': ['Réponse : ', 'Respuesta: ', 'Resposta: '], 'Your mark': ['Tes points', 'Tus puntos', 'Os teus pontos'], 'Hand in the paper': ['Rendre la copie', 'Entregar el examen', 'Entregar o exame'],
    'Work out my score': ['Calculer ma note', 'Calcular mi nota', 'Calcular a minha nota'], 'Review the lesson': ['Revoir la leçon', 'Repasar la lección', 'Rever a lição'], 'Result': ['Résultat', 'Resultado', 'Resultado'], 'Excellent': ['Excellent', 'Excelente', 'Excelente'], 'Very good': ['Très bien', 'Muy bien', 'Muito bem'],
    'Pass: review the marked lessons': ['Réussi : revois les leçons indiquées', 'Aprobado: repasa las lecciones marcadas', 'Aprovado: revê as lições assinaladas'], 'Needs revision': ['À réviser', 'Necesita repaso', 'Precisa de revisão'], 'Lessons to review': ['Leçons à revoir', 'Lecciones para repasar', 'Lições a rever'],
    'Term $1 · lesson ': ['Semestre $1 · leçon ', 'Trimestre $1 · lección ', 'Período $1 · lição '], 'See the marked paper': ['Voir la copie corrigée', 'Ver el examen corregido', 'Ver o exame corrigido'], 'Back to the lessons': ['Retour aux leçons', 'Volver a las lecciones', 'Voltar às lições'], 'Back to the models': ['Retour aux modèles', 'Volver a los modelos', 'Voltar aos modelos'],
    'Show the solution': ['Voir la solution', 'Ver la solución', 'Ver a resolução'], 'Hide': ['Masquer', 'Ocultar', 'Ocultar'], 'Quick final check': ['Dernier test rapide', 'Última prueba rápida', 'Último teste rápido'], 'Start': ['Commencer', 'Empezar', 'Começar'],
    'Formula sheet': ['Fiche de formules', 'Hoja de fórmulas', 'Folha de fórmulas'], 'Most expected question types': ['Types de questions les plus attendus', 'Tipos de pregunta más esperados', 'Tipos de pergunta mais esperados'], 'Common mark-losing mistakes': ['Erreurs qui font perdre des points', 'Errores que restan puntos', 'Erros que tiram pontos'], 'Tips for the exam hall': ['Conseils pour la salle d’examen', 'Consejos para el examen', 'Conselhos para o exame'],
    'Pure maths (science)': ['Maths pures (sciences)', 'Matemáticas puras (ciencias)', 'Matemática pura (ciências)'], 'General maths (arts)': ['Maths générales (lettres)', 'Matemáticas generales (letras)', 'Matemática geral (letras)'],
    'Tap again to leave: the exam is saved and its time keeps running': ['Touche encore pour quitter : l’examen est enregistré et le temps continue', 'Toca otra vez para salir: el examen se guarda y el tiempo sigue corriendo', 'Toca de novo para sair: o exame fica guardado e o tempo continua']
  };
  const P = [
    [/^([\d–]+) min$/, ['$1 min', '$1 min', '$1 min']], [/^([\d.]+) marks$/, ['$1 points', '$1 puntos', '$1 pontos']], [/^(\d+) models$/, ['$1 modèles', '$1 modelos', '$1 modelos']], [/^1 models$/, ['1 modèle', '1 modelo', '1 modelo']],
    [/^(\d+) of (\d+) done · average best (\d+)%$/, ['$1 sur $2 faits · meilleure moyenne $3 %', '$1 de $2 hechos · mejor media $3 %', '$1 de $2 feitos · melhor média $3 %']], [/^(\d+) models · start with model 1$/, ['$1 modèles · commence par le modèle 1', '$1 modelos · empieza por el modelo 1', '$1 modelos · começa pelo modelo 1']],
    [/^Model (\d+)$/, ['Modèle $1', 'Modelo $1', 'Modelo $1']], [/^Term (\d+)$/, ['Semestre $1', 'Trimestre $1', 'Período $1']], [/^(.+) · (\d+) min$/, null],
    [/^Multiple choice: (\d+) questions, ([\d.]+) marks? each$/, ['QCM : $1 questions, $2 point(s) chacune', 'Opción múltiple: $1 preguntas, $2 punto(s) cada una', 'Escolha múltipla: $1 perguntas, $2 ponto(s) cada']], [/^Essay: (\d+) questions, ([\d.]+) marks each$/, ['Rédaction : $1 questions, $2 point(s) chacune', 'Desarrollo: $1 preguntas, $2 punto(s) cada una', 'Desenvolvimento: $1 perguntas, $2 ponto(s) cada']],
    [/^Levels: understand (\d+)% · apply (\d+)% · problem solving (\d+)%$/, ['Niveaux : comprendre $1 % · appliquer $2 % · résoudre $3 %', 'Niveles: comprender $1 % · aplicar $2 % · resolver problemas $3 %', 'Níveis: compreender $1 % · aplicar $2 % · resolver problemas $3 %']],
    [/^(\d+)\/(\d+) MCQ answered$/, ['$1/$2 QCM faits', '$1/$2 de opción múltiple', '$1/$2 de escolha múltipla']], [/^\(([\d.]+) marks?\)$/, ['($1 pt)', '($1 pt)', '($1 pt)']], [/^(\d+) MCQ unanswered\. Tap again to hand in$/, ['$1 QCM sans réponse. Touche encore pour rendre', '$1 preguntas sin responder. Toca otra vez para entregar', '$1 perguntas sem resposta. Toca de novo para entregar']],
    [/^Time used: (.+)$/, ['Temps utilisé : $1', 'Tiempo usado: $1', 'Tempo usado: $1']], [/^(\d+) min · ([\d.]*) marks$/, ['$1 min · $2 points', '$1 min · $2 puntos', '$1 min · $2 pontos']]
  ];
  const say = Adv.xSay = (en, i) => { // i: 0 fr, 1 es, 2 pt
    if (W[en]) return W[en][i];
    let m = /^(\d+) min · ([\d.]*) marks$/.exec(en); if (m) return en.replace(P[P.length - 1][0], P[P.length - 1][1][i]);
    for (const [re, t] of P) if (re.test(en)) { if (t) return en.replace(re, t[i]); m = re.exec(en); return (W[m[1]] ? W[m[1]][i] : m[1]) + ' · ' + m[2] + ' min'; }
    return null;
  };
  const LEAVE = ['اضغط مرة أخرى للخروج (ستضيع إجاباتك)', 'اضغط مرة أخرى للخروج: الامتحان محفوظ، ووقته مستمر', 'Tap again to leave: the exam is saved and its time keeps running'];
  const xT0 = Adv.xT; Adv.xT = function (a, e) { if (a === LEAVE[0]) { a = LEAVE[1]; e = LEAVE[2]; } const i = LI(); if (i > 1) { const s = say(String(e), i - 2); if (s != null) return s; } return xT0.call(this, a, e); };

  // ---------- 3. a running exam survives closing the app
  const RK = () => 'mwk.egxrun.' + Adv.pid, QK = () => 'mwk.exrun.' + Adv.pid;
  const sig = E => { const s = JSON.stringify(E); let h = 0; for (let i = 0; i < s.length; i++) h = h * 31 + s.charCodeAt(i) | 0; return s.length + ':' + h; };
  const running = e => !!e && (e.phase === 'run' || e.phase === 'mark') && !e.saved;
  let saveT = 0;
  const save = () => { clearTimeout(saveT); const e = Adv.egx; if (running(e) && e.sg) { const o = Object.assign({}, e); delete o.sure; delete o.sureSubmit; set(RK(), o); } const x = Adv.ex; if (x && x.qs && !x.done) set(QK(), x); };
  const later = () => { clearTimeout(saveT); saveT = setTimeout(save, 250); };
  const drop = k => { try { localStorage.removeItem(k); } catch (e) {} };
  document.addEventListener('visibilitychange', () => { if (document.hidden) save(); });
  window.addEventListener('pagehide', save);
  const paper0 = Adv.egxPaper; Adv.egxPaper = function (e, t) {
    const n = this.egx; if (n && !n.sg) n.sg = sig(t); const r = paper0.call(this, e, t); save();
    if (!this.body._keep) { this.body._keep = 1; ['click', 'input', 'change'].forEach(ev => this.body.addEventListener(ev, () => { if (running(Adv.egx) || Adv.ex) later(); })); }
    return r;
  };
  const result0 = Adv.egxResult; Adv.egxResult = function (...a) { clearTimeout(saveT); drop(RK()); return result0.apply(this, a); };
  const cover0 = Adv.egxCoverView; Adv.egxCoverView = function (...a) { const n = this.egx, o = get(RK(), null), r = cover0.apply(this, a); if (o && o.key === n.key && o.pi === n.pi && o.ei === n.ei && o.unit === n.unit && !!o.quick === !!n.quick) card(this.body.querySelector('.egx-cover'), true); return r; };
  const fin0 = Adv.finishExam; Adv.finishExam = function (...a) { clearTimeout(saveT); const r = fin0.apply(this, a); drop(QK()); return r; };
  const mins = ms => { const m = Math.max(1, Math.round(ms / 6e4)); return T(m === 1 ? 'دقيقة واحدة' : m === 2 ? 'دقيقتان' : m <= 10 ? m + ' دقائق' : m + ' دقيقةً', m + ' min', m + ' min', m + ' min', m + ' min'); };
  function card(host, top) { // «أكمل الامتحان»
    const o = get(RK(), null), q = get(QK(), null); if (!host || !o && !(q && q.qs) || host.querySelector('.egx-resume')) return;
    const c = el('div', 'egx-resume'), left = (o || q).end - Date.now(), n = Object.keys(o ? o.ans || {} : (q.ans || []).filter(Boolean)).length;
    const h = el('b', '', '⏸ ' + T('لديك امتحان لم يكتمل', 'You have an unfinished exam', 'Tu as un examen inachevé', 'Tienes un examen sin terminar', 'Tens um exame por terminar')); h.append(' '); if (window.MWNew) h.append(MWNew.badge('exresume'));
    const st = o && o.phase === 'mark' ? T('سلّمت الورقة، وبقي أن تعلّم على خطواتك.', 'You handed it in; ticking your steps is left.', 'Copie rendue ; il reste à cocher tes étapes.', 'Ya lo entregaste; falta marcar tus pasos.', 'Já entregaste; falta assinalar os passos.')
      : left > 0 ? T('أجبت عن ' + (n === 1 ? 'سؤال واحد' : n === 2 ? 'سؤالين' : n >= 3 && n <= 10 ? n + ' أسئلة' : n + ' سؤالًا') + '، ومتبقٍّ ' + mins(left) + '.', n + ' answered, ' + mins(left) + ' left.', n + ' réponse(s), il reste ' + mins(left) + '.', n + ' respuesta(s), quedan ' + mins(left) + '.', n + ' resposta(s), faltam ' + mins(left) + '.')
      : T('انتهى وقته. افتحه لترى تصحيح ما أجبت عنه.', 'Its time is over. Open it to see your answers marked.', 'Le temps est écoulé. Ouvre-le pour voir la correction.', 'Se acabó el tiempo. Ábrelo para ver la corrección.', 'O tempo acabou. Abre-o para ver a correção.');
    const row = el('div', 'egx-resume-b'); let sure = false;
    row.append(btn('pbtn', '▶ ' + T('أكمل الامتحان', 'Continue the exam', 'Continuer l’examen', 'Continuar el examen', 'Continuar o exame'), () => { if (window.MWNew) MWNew.seen('exresume'); o ? resume(o) : (Adv.ex = q, Adv.go('exam')); }),
      btn('sbtn', T('احذفه', 'Delete it', 'Supprimer', 'Borrar', 'Apagar'), ev => { if (!sure) { sure = true; ev.target.textContent = T('اضغط مرة أخرى للحذف', 'Tap again to delete', 'Touche encore pour supprimer', 'Toca otra vez para borrar', 'Toca de novo para apagar'); return; } drop(o ? RK() : QK()); c.remove(); }));
    c.append(h, el('p', '', st), row); if (top) host.prepend(c); else host.insertBefore(c, host.firstChild);
  }
  function resume(o) {
    Adv.loadExams(o.key).then(() => {
      Adv.egx = o; let E = null; try { E = Adv.egxData().E; } catch (e) {}
      if (!E || sig(E) !== o.sg) { Adv.egx = null; drop(RK()); App.toast(T('تغيّر هذا النموذج في التحديث الأخير، فابدأه من جديد.', 'This model changed in the last update. Please start it again.', 'Ce modèle a changé avec la mise à jour. Recommence-le.', 'Este modelo cambió con la actualización. Empiézalo de nuevo.', 'Este modelo mudou com a atualização. Começa-o de novo.')); Adv.go('exam'); return; }
      if (o.phase === 'run' && o.end <= Date.now()) { o.phase = 'mark'; o.timeUp = true; o.used = o.end - o.start; }
      Adv.go('exam');
    });
  }
  const exam0 = Adv.exam; Adv.exam = function (...a) { const idle = !(this.egx && this.egxView) && (!this.ex || this.ex.done), r = exam0.apply(this, a); if (idle && !(this.ex && this.ex.done)) card(this.body); else if (this.ex && !this.ex.done && !this.egx) save(); return r; };
  // leaving a running paper by any other way (a tab, the back button) keeps it too: the state object stays, and is also on disk

  // ---------- 4. answers: every correct way of writing a number is accepted
  const UNIT = /^(-?[\d.√(][^A-Za-z\u0621-\u064A]*?)\s*(?:cm|mm|km|m|kg|g|mg|l|ml|h|min|s|°c|°|سم|مم|كم|م|كجم|جم|كغ|غ|لتر|مل|ساعة|ساعات|دقيقة|دقائق|ثانية|درجة|درجات|جنيه|ريال|درهم|دينار|وحدة|وحدات|units?)\s*(?:[²³]|\^?[23](?=\s*$))?\s*$/i;
  function forms(raw, list) {
    let s = String(raw == null ? '' : raw).replace(/[\u200e\u200f\u061c\u2066-\u2069]/g, '').replace(/[٠-٩]/g, c => '٠١٢٣٤٥٦٧٨٩'.indexOf(c)).replace(/[۰-۹]/g, c => '۰۱۲۳۴۵۶۷۸۹'.indexOf(c)).replace(/٫/g, '.').replace(/٬/g, '').replace(/[،]/g, ',').replace(/؛/g, ';').replace(/٪/g, '%').replace(/−/g, '-').trim();
    s = s.replace(/^\s*\{([^{}]*)\}\s*$/, '$1').replace(/^\s*(?:x\s*∈|س\s*∈)\s*\{([^{}]*)\}\s*$/i, '$1').replace(/(^|[;,\s])س\s*=/g, '$1x=');
    s = s.replace(/^\s*x\s*=\s*(-?[^;,]+?)\s+(?:أو|or|ou|o)\s+x\s*=/i, 'x=$1 ; x=').replace(/([\d)])\s*(?:\sو\s*|\sand\s|\sou\s|\set\s|\sy\s|\se\s|\sor\s|\sأو\s*)(?=[-√\d(x])/gi, '$1 ; ').replace(/\n+/g, ' ; ');
    const one = v => { v = v.trim(); const m = UNIT.exec(v); if (m) v = m[1]; return (window.MWNorm ? MWNorm(v) : v).replace(/^(-)\s*(\d+)\s+(\d+)\/(\d+)$/, (q, g, w, a, b) => '-' + (+w * +b + +a) + '/' + b); };
    if (!list) { // one number: a comma is a decimal point or groups thousands
      const x = s.replace(/^\s*x\s*=\s*/i, ''), out = [one(x)], u = (UNIT.exec(x) || [0, x])[1].trim();
      if (/^-?\d{1,3}(,\d{3})+(\.\d+)?$/.test(u)) out.push(u.replace(/,/g, '')); if (/^-?\d+,\d+$/.test(u)) out.push(u.replace(',', '.'));
      return out.filter((v, i) => v && !/,/.test(v.replace(/\([^()]*\)/g, '')) && out.indexOf(v) === i);
    }
    const join = a => a.map(one).filter(Boolean).join(',');
    if (/;/.test(s)) return [join(s.split(';'))];
    const out = [s.replace(/\s+/g, ' ').split(',').map(v => { v = v.trim(); const m = UNIT.exec(v); return m ? m[1] : v; }).map(v => /,/.test(v) ? v : one(v)).join(',')];
    if (/\d,\d/.test(s) && /,\s/.test(s)) out.push(join(s.split(/,\s+/))); // 0,5, 2
    if (/^-?\d+,\d+\s+-?\d+,\d+$/.test(s)) out.push(join(s.split(/\s+/)));
    return out;
  }
  const endless = v => { for (let k = 1, i = 0; i < 5; i++, k *= 10) if (Math.abs(v * k - Math.round(v * k)) < 1e-9 * Math.max(1, Math.abs(v * k))) return false; return true; };
  const rounded = (s, v) => { const m = /^-?\d*\.(\d{2,})$/.exec(s.trim()); if (!m || !endless(v)) return false; const k = Math.pow(10, m[1].length); return Math.abs(v) * k >= 1 && Math.abs(Math.round(Math.abs(v) * k) - Math.abs(+s) * k) < 1e-6 && Math.sign(+s) === Math.sign(v); };
  const g0 = Adv.grade1; Adv.grade1 = function (raw, q) {
    const list = Array.isArray(q.a); let seen = null;
    for (const f of forms(raw, list)) {
      let r = g0.call(this, f, q);
      if (r === true && !list && q.tol == null && Number.isInteger(q.a) && Math.abs(q.a) >= 100) { const v = this.parseAns(f); if (v && Math.abs(v[0] - q.a) > .01) r = false; } // 1000 is not 1001
      if (r === true) return true;
      if (list) { const p = f.split(','); if (p.length === q.a.length && q.a.some(endless)) { const w = [...q.a]; if (p.every(s => { const i = w.findIndex(v => rounded(s, v) || g0.call(this, s, { a: v, tol: q.tol }) === true); if (i < 0) return false; w.splice(i, 1); return true; })) return true; } }
      else if (typeof q.a === 'number' && rounded(f, q.a)) return true; // 0.33 for 1/3: correctly rounded to two places or more
      if (r === false) seen = false;
    }
    return seen;
  };

  // ---------- 5. AR: a safety screen every time, before the camera (Google Play Families policy)
  if (window.MWKAR && MWKAR.open) {
    const open0 = MWKAR.open; let ask = null;
    MWKAR.open = function (...a) {
      if (this.view) return open0.apply(this, a);
      return new Promise((ok, no) => {
        if (ask) ask.remove();
        const o = ask = el('div', 'ar-safe'), c = el('div', 'ar-safe-c'); o.dir = App.lang === 'ar' ? 'rtl' : 'ltr'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-modal', 'true');
        const h = el('b', '', '⚠ ' + T('قبل أن تبدأ', 'Before you start', 'Avant de commencer', 'Antes de empezar', 'Antes de começar')); h.id = 'ar-safe-t'; o.setAttribute('aria-labelledby', h.id);
        const ul = el('ul'); [
          T('استعمل هذا العرض مع أحد والديك أو مع شخص كبير.', 'Use this view with a parent or another adult.', 'Utilise cette vue avec un parent ou un adulte.', 'Usa esta vista con tu padre, tu madre u otro adulto.', 'Usa esta vista com o pai, a mãe ou outro adulto.'),
          T('انتبه لما حولك: قد تصطدم بالأثاث أو تتعثر وأنت تنظر إلى الشاشة.', 'Watch what is around you: you may bump into things or trip while looking at the screen.', 'Fais attention autour de toi : tu peux te cogner ou trébucher en regardant l’écran.', 'Atento a lo que te rodea: puedes chocar o tropezar mientras miras la pantalla.', 'Atenção ao que te rodeia: podes bater ou tropeçar enquanto olhas para o ecrã.'),
          T('قف أو اجلس في مكان آمن، بعيدًا عن السلالم والطريق.', 'Stand or sit in a safe place, away from stairs and roads.', 'Reste dans un endroit sûr, loin des escaliers et de la route.', 'Quédate en un lugar seguro, lejos de escaleras y calles.', 'Fica num lugar seguro, longe de escadas e da rua.')
        ].forEach(s => ul.appendChild(el('li', '', s)));
        const row = el('div', 'ar-safe-b'), end = () => { o.remove(); ask = null; };
        row.append(btn('pbtn', T('فهمت، ابدأ', 'I understand, start', 'J’ai compris, commencer', 'Entendido, empezar', 'Percebi, começar'), () => { end(); try { Promise.resolve(open0.apply(this, a)).then(ok, no); } catch (e) { no(e); } }), btn('sbtn', T('إلغاء', 'Cancel', 'Annuler', 'Cancelar', 'Cancelar'), end));
        c.append(h, ul, row); o.appendChild(c); document.body.appendChild(o); o.onclick = e => { if (e.target === o) end(); }; try { row.firstChild.focus({ preventScroll: true }); } catch (e) {}
      });
    };
    const back0 = App.back; App.back = function () { if (ask) { ask.remove(); ask = null; return true; } return back0.apply(this, arguments); };
  }

  // ---------- 6. names for the screen reader in the app language; the short message leaves the answer buttons free
  const LBL = { Back: ['رجوع', 'Back', 'Retour', 'Atrás', 'Voltar'], History: ['السجل', 'History', 'Historique', 'Historial', 'Histórico'] };
  const name = () => { const s = window.Solver; if (!s) return; [[s.backBtn, 'Back'], [s.histBtn, 'History']].forEach(([b, k]) => { if (b) b.setAttribute('aria-label', T(...LBL[k])); }); };
  const show0 = App.show; App.show = function (...a) { const r = show0.apply(this, a); name(); mark(); return r; }; name();
  const toast0 = App.toast; App.toast = function (...a) { const t = document.getElementById('toast'); if (t) t.classList.toggle('up', this.screen === 'adv'); return toast0.apply(this, a); };

  // ---------- 7. backup file for a new phone (parents): Settings
  const SKIP = /^mwk\.(wipe|new|low|spexit|dev|usage$|tl\.pxmm|repsent\.)/;
  const OK_KEY = k => /^mwk\.[\w.:-]{1,80}$/.test(k) && !SKIP.test(k);
  const Backup = window.MWBackup = {
    make() { const d = {}; Object.keys(localStorage).filter(OK_KEY).forEach(k => { d[k] = localStorage.getItem(k); }); return JSON.stringify({ app: 'MathSphere', kind: 'backup', v: 1, at: new Date().toISOString(), data: d }); },
    read(txt) { let o; try { o = JSON.parse(txt); } catch (e) { return null; } if (!o || o.app !== 'MathSphere' || o.kind !== 'backup' || !o.data || typeof o.data !== 'object') return null;
      const d = {}; for (const k in o.data) if (OK_KEY(k) && typeof o.data[k] === 'string') { try { JSON.parse(o.data[k]); } catch (e) { continue; } d[k] = o.data[k]; }
      let p = null; try { p = JSON.parse(d['mwk.profiles']); } catch (e) {} if (!Array.isArray(p) || !p.length || !p.every(x => x && typeof x.id === 'string' && /^[\w-]{1,60}$/.test(x.id))) return null;
      return { data: d, at: String(o.at || '').slice(0, 10), names: p.map(x => String(x.name || '').slice(0, 30)) }; },
    put(b) { const old = {}; Object.keys(localStorage).filter(OK_KEY).forEach(k => { old[k] = localStorage.getItem(k); });
      try { Object.keys(old).forEach(k => localStorage.removeItem(k)); Object.keys(b.data).forEach(k => localStorage.setItem(k, b.data[k])); return true; }
      catch (e) { try { Object.keys(localStorage).filter(OK_KEY).forEach(k => localStorage.removeItem(k)); Object.keys(old).forEach(k => localStorage.setItem(k, old[k])); } catch (x) {} return false; } }, // storage full: everything goes back as it was
    save() {
      const txt = this.make(), n = new Date(), nm = 'MathSphere-' + n.getFullYear() + '-' + String(n.getMonth() + 1).padStart(2, '0') + '-' + String(n.getDate()).padStart(2, '0') + '.json';
      if (window.AndroidShare && AndroidShare.shareFile) { const u = new TextEncoder().encode(txt); let s = ''; for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode.apply(null, u.subarray(i, i + 8192)); AndroidShare.shareFile(nm, btoa(s), ''); return; }
      const a = el('a'); a.href = URL.createObjectURL(new Blob([txt], { type: 'application/json' })); a.download = nm; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 4000);
    },
    can() { const A = window.AndroidApp; try { return !A || !A.versionCode || A.versionCode() >= 103; } catch (e) { return true; } } // older app versions can only pick pictures
  };
  const set0 = App.showSettings; App.showSettings = function (...a) {
    const r = set0.apply(this, a), body = document.querySelector('#screen-settings .mw-body'); if (!body || body.querySelector('.bk-row')) return r;
    const first = body.querySelector('.mw-btn.danger'), g = first && first.parentNode; if (!g) return r;
    const box = el('div', 'bk-row'), h = el('small', 'mw-set-l', T('نقل البيانات إلى هاتف آخر', 'Move the data to another phone', 'Transférer les données vers un autre téléphone', 'Pasar los datos a otro teléfono', 'Passar os dados para outro telemóvel')); h.append(' '); if (window.MWNew) h.append(MWNew.badge('backup'));
    const out = btn('mw-btn', '⬆ ' + T('احفظ نسخة احتياطية في ملف', 'Save a backup file', 'Enregistrer une sauvegarde', 'Guardar una copia de seguridad', 'Guardar uma cópia de segurança'), () => App.openGate(() => { if (window.MWNew) MWNew.seen('backup'); Backup.save(); }));
    const inp = el('input'); inp.type = 'file'; inp.accept = 'application/json,.json'; inp.hidden = true;
    const msg = el('p', 'adv-note bk-msg', T('في الملف أسماء المستخدمين وتقدمهم وسجل المسائل. احتفظ به عندك، ولا ترسله إلى أحد لا تعرفه.', 'The file holds the users’ names, progress and problem history. Keep it to yourself and do not send it to strangers.', 'Le fichier contient les noms, les progrès et l’historique. Garde-le pour toi et ne l’envoie pas à des inconnus.', 'El archivo contiene los nombres, el progreso y el historial. Guárdalo y no lo envíes a desconocidos.', 'O ficheiro tem os nomes, o progresso e o histórico. Guarda-o e não o envies a desconhecidos.'));
    const inb = btn('mw-btn', '⬇ ' + T('استعد نسخة من ملف', 'Restore from a file', 'Restaurer depuis un fichier', 'Restaurar desde un archivo', 'Restaurar a partir de um ficheiro'), () => { if (!Backup.can()) { msg.textContent = T('تحتاج الاستعادة إلى النسخة 1.9.209 من التطبيق أو أحدث. ثبّتها من «التحقق من التحديثات» في الأسفل.', 'Restoring needs app version 1.9.209 or newer. Install it from “Check for updates” below.', 'La restauration demande la version 1.9.209 ou plus récente. Installe-la avec « Rechercher des mises à jour ».', 'Para restaurar hace falta la versión 1.9.209 o posterior. Instálala con «Buscar actualizaciones».', 'Para restaurar é precisa a versão 1.9.209 ou mais recente. Instala-a em «Procurar atualizações».'); return; } App.openGate(() => inp.click()); });
    inp.onchange = () => { const f = inp.files && inp.files[0]; inp.value = ''; if (!f) return; if (f.size > 12e6) return bad(); f.text().then(t => { const b = Backup.read(t); if (!b) return bad(); confirm(b); }, bad); };
    const bad = () => { msg.textContent = T('هذا الملف ليس نسخة احتياطية من MathSphere، أو أنه تالف. لم يتغيّر شيء.', 'This file is not a MathSphere backup, or it is damaged. Nothing was changed.', 'Ce fichier n’est pas une sauvegarde MathSphere, ou il est abîmé. Rien n’a changé.', 'Este archivo no es una copia de MathSphere o está dañado. No se ha cambiado nada.', 'Este ficheiro não é uma cópia do MathSphere ou está danificado. Nada mudou.'); };
    const confirm = b => { const old = box.querySelector('.bk-ask'); if (old) old.remove(); const w = el('div', 'bk-ask'); w.append(el('p', '', T('نسخة ', 'Backup of ', 'Sauvegarde du ', 'Copia del ', 'Cópia de ') + b.at + ': ' + b.names.join('، ')), el('p', '', T('ستحل محل كل البيانات الموجودة الآن على هذا الهاتف.', 'It will replace all the data now on this phone.', 'Elle remplacera toutes les données de ce téléphone.', 'Sustituirá todos los datos de este teléfono.', 'Vai substituir todos os dados deste telemóvel.')),
      btn('mw-btn gold', T('استبدل البيانات الآن', 'Replace the data now', 'Remplacer maintenant', 'Sustituir ahora', 'Substituir agora'), () => { if (Backup.put(b)) location.reload(); else msg.textContent = T('لم تكفِ مساحة التخزين، فبقيت بياناتك كما هي.', 'There was not enough storage; your data is unchanged.', 'Espace insuffisant ; tes données sont inchangées.', 'No hay espacio suficiente; tus datos no han cambiado.', 'Sem espaço suficiente; os teus dados não mudaram.'); }), btn('mw-btn', T('إلغاء', 'Cancel', 'Annuler', 'Cancelar', 'Cancelar'), () => w.remove())); box.appendChild(w); try { w.scrollIntoView({ block: 'center' }); } catch (e) {} };
    box.append(h, out, inb, inp, msg); g.insertBefore(box, first); return r;
  };
})();
