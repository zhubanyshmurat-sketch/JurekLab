/**
 * 7-МОДУЛЬ: 5 интерактивті білім беру тренажері және 10 сұрақтық қорытынды мультимедиалық тест
 */
window.AppProgress = {
  completedTasks: new Set(),
  quizCompleted: false,
  quizScore: 0,
  markTaskDone(taskNum) {
    this.completedTasks.add(taskNum);
    const tab = document.querySelector(`.task-tab[data-task="${taskNum}"]`);
    if (tab) tab.classList.add('done');
    this.refreshHeader();
  },
  markQuizDone(score) {
    this.quizCompleted = true;
    this.quizScore = score;
    this.refreshHeader();
  },
  refreshHeader() {
    const el = document.getElementById('globalProgressText');
    if (!el) return;
    const totalDone = this.completedTasks.size + (this.quizCompleted ? 1 : 0);
    const suffix = this.quizCompleted ? ` • Тест: ${this.quizScore}/10` : '';
    el.textContent = `Нәтиже: ${totalDone} / 6${suffix}`;
  }
};

(function () {
  // Тапсырма қойындыларын ауыстыру
  document.querySelectorAll('.task-tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      const num = tab.dataset.task;
      document.querySelectorAll('.task-tab').forEach((t) => t.classList.remove('active'));
      tab.classList.add('active');
      document.querySelectorAll('.task-pane').forEach((p) => p.classList.remove('active'));
      const pane = document.getElementById(`taskPane${num}`);
      if (pane) pane.classList.add('active');
    });
  });

  function shuffleArray(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  // ================= 1-ТАПСЫРМА: ҚАННЫҢ ҚОЗҒАЛУ ЖОЛЫН РЕТІМЕН ОРНАЛАСТЫР =================
  const CORRECT_BLOOD_PATH = [
    { id: 's1', text: 'Оң қарыншадан веналық қанның айдалуы' },
    { id: 's2', text: 'Өкпе артериясы (өкпе сабауы) арқылы өкпеге бағытталуы' },
    { id: 's3', text: 'Өкпе альвеолалары капиллярларындағы газ алмасу (CO₂ → O₂)' },
    { id: 's4', text: '4 өкпе венасы арқылы артериялық қанның сол жүрекшеге құйылуы' },
    { id: 's5', text: 'Қос жақтаулы (митральды) қақпақша арқылы сол қарыншаға өтуі' },
    { id: 's6', text: 'Қолқа (аорта) және артериялар арқылы барлық мүшелерге таралуы' },
    { id: 's7', text: 'Қуыс веналар арқылы веналық қанның оң жүрекшеге оралуы' }
  ];

  let currentOrder = shuffleArray(CORRECT_BLOOD_PATH);
  let dragSrcIdx = null;

  function initTask1() {
    const pane = document.getElementById('taskPane1');
    if (!pane) return;

    function render() {
      pane.innerHTML = `
        <div class="task-header-block">
          <div>
            <h3>1-тапсырма. Қанның қозғалу жолын дұрыс ретпен орналастыр</h3>
            <p>Оң қарыншадан басталып, кіші және үлкен шеңберлер арқылы оң жүрекшеге қайта оралатын реттілікті сүйреп (Drag &amp; Drop) немесе бағдаршалармен жинаңыз.</p>
          </div>
          <div style="display:flex; gap:8px;">
            <button type="button" class="btn btn-sm btn-outline" id="t1ShuffleBtn">Араластыру</button>
            <button type="button" class="btn btn-sm btn-arterial" id="t1CheckBtn">Жауапты тексеру</button>
          </div>
        </div>
        <div class="order-list" id="t1OrderList">
          ${currentOrder.map((item, idx) => `
            <div class="order-item" draggable="true" data-idx="${idx}" data-id="${item.id}">
              <div class="order-left">
                <span class="order-idx">${idx + 1}</span>
                <span>${item.text}</span>
              </div>
              <div class="order-move-btns">
                <button type="button" class="move-btn" data-dir="-1" data-idx="${idx}" title="Жоғары көтеру">↑</button>
                <button type="button" class="move-btn" data-dir="1" data-idx="${idx}" title="Төмен түсіру">↓</button>
              </div>
            </div>
          `).join('')}
        </div>
        <div id="t1Feedback"></div>
      `;

      // Бағдарша батырмалары
      pane.querySelectorAll('.move-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          const i = Number(btn.dataset.idx);
          const dir = Number(btn.dataset.dir);
          const target = i + dir;
          if (target < 0 || target >= currentOrder.length) return;
          [currentOrder[i], currentOrder[target]] = [currentOrder[target], currentOrder[i]];
          render();
        });
      });

      // Drag & Drop оқиғалары
      pane.querySelectorAll('.order-item').forEach((row) => {
        row.addEventListener('dragstart', () => {
          dragSrcIdx = Number(row.dataset.idx);
          row.classList.add('dragging');
        });
        row.addEventListener('dragend', () => row.classList.remove('dragging'));
        row.addEventListener('dragover', (e) => e.preventDefault());
        row.addEventListener('drop', (e) => {
          e.preventDefault();
          const dropIdx = Number(row.dataset.idx);
          if (dragSrcIdx === null || dragSrcIdx === dropIdx) return;
          const moved = currentOrder.splice(dragSrcIdx, 1)[0];
          currentOrder.splice(dropIdx, 0, moved);
          dragSrcIdx = null;
          render();
        });
      });

      document.getElementById('t1ShuffleBtn').addEventListener('click', () => {
        currentOrder = shuffleArray(CORRECT_BLOOD_PATH);
        render();
      });

      document.getElementById('t1CheckBtn').addEventListener('click', () => {
        let correctCount = 0;
        const rows = pane.querySelectorAll('.order-item');
        rows.forEach((row, idx) => {
          const isOk = currentOrder[idx].id === CORRECT_BLOOD_PATH[idx].id;
          row.classList.remove('correct-pos', 'wrong-pos');
          row.classList.add(isOk ? 'correct-pos' : 'wrong-pos');
          if (isOk) correctCount++;
        });
        const fb = document.getElementById('t1Feedback');
        if (correctCount === CORRECT_BLOOD_PATH.length) {
          fb.innerHTML = `<div class="feedback-banner ok">Тамаша! Барлық 7 кезең анатомиялық дұрыс ретпен орналастырылды.</div>`;
          window.HeartAudio.playFeedback(true);
          window.AppProgress.markTaskDone(1);
        } else {
          fb.innerHTML = `<div class="feedback-banner err">Дұрыс орында тұрған қадамдар: ${correctCount} / ${CORRECT_BLOOD_PATH.length}. Қызылмен белгіленген қатарлардың ретін түзетіңіз.</div>`;
          window.HeartAudio.playFeedback(false);
        }
      });
    }

    render();
  }

  // ================= 2-ТАПСЫРМА: МҮШЕ МЕН ҚЫЗМЕТІН СӘЙКЕСТЕНДІР =================
  const MATCH_PAIRS = [
    { id: 'm1', term: 'Сол қарынша', def: 'Артериялық қанды қолқаға жоғары қысыммен (120 мм с.б.) айдайды' },
    { id: 'm2', term: 'Эритроциттер', def: 'Гемоглобин арқылы оттегі мен көмірқышқыл газын тасымалдайды' },
    { id: 'm3', term: 'Тромбоциттер', def: 'Тамыр зақымдалғанда фибрин ұйығын түзіп, қан кетуді тоқтатады' },
    { id: 'm4', term: 'Веналық қалташа қақпақшалар', def: 'Төмен қысымды веналарда қанның кері ағуына кедергі жасайды' },
    { id: 'm5', term: 'Капиллярлар', def: 'Бір қабатты эндотелий арқылы қан мен ұлпа арасында зат алмастырады' },
    { id: 'm6', term: 'Лейкоциттер', def: 'Фагоцитоз және антидене түзу арқылы ағзаны инфекциядан қорғайды' }
  ];

  function initTask2() {
    const pane = document.getElementById('taskPane2');
    if (!pane) return;

    let rightDefs = shuffleArray(MATCH_PAIRS);
    let selectedLeft = null;
    const solvedIds = new Set();

    function render(feedbackMsg, isError) {
      pane.innerHTML = `
        <div class="task-header-block">
          <div>
            <h3>2-тапсырма. Құрылым мен оның қызметін сәйкестендір</h3>
            <p>Алдымен сол жақ бағандағы анатомиялық құрылымды, содан кейін оң жақтағы сәйкес қызметті басыңыз.</p>
          </div>
          <button type="button" class="btn btn-sm btn-outline" id="t2ResetBtn">Қайта бастау</button>
        </div>
        <div class="match-columns">
          <div class="match-col">
            ${MATCH_PAIRS.map((p) => {
              const cls = solvedIds.has(p.id) ? 'paired-ok' : (selectedLeft === p.id ? 'selected' : '');
              return `<button type="button" class="match-card ${cls}" data-left="${p.id}" ${solvedIds.has(p.id) ? 'disabled' : ''}>
                <strong>${p.term}</strong>
                <span>${solvedIds.has(p.id) ? '✓' : '→'}</span>
              </button>`;
            }).join('')}
          </div>
          <div class="match-col">
            ${rightDefs.map((d) => {
              const cls = solvedIds.has(d.id) ? 'paired-ok' : '';
              return `<button type="button" class="match-card ${cls}" data-right="${d.id}" ${solvedIds.has(d.id) ? 'disabled' : ''}>
                <span>${d.def}</span>
              </button>`;
            }).join('')}
          </div>
        </div>
        <div id="t2Feedback">
          ${feedbackMsg ? `<div class="feedback-banner ${isError ? 'err' : 'ok'}">${feedbackMsg}</div>` : ''}
        </div>
      `;

      pane.querySelectorAll('[data-left]').forEach((btn) => {
        btn.addEventListener('click', () => {
          selectedLeft = btn.dataset.left;
          render();
        });
      });

      pane.querySelectorAll('[data-right]').forEach((btn) => {
        btn.addEventListener('click', () => {
          if (!selectedLeft) {
            render('Алдымен сол жақ бағаннан мүшені немесе қан жасушасын таңдаңыз.', true);
            return;
          }
          const rightId = btn.dataset.right;
          if (selectedLeft === rightId) {
            solvedIds.add(rightId);
            selectedLeft = null;
            window.HeartAudio.playFeedback(true);
            if (solvedIds.size === MATCH_PAIRS.length) {
              window.AppProgress.markTaskDone(2);
              render('Керемет! Барлық 6 жұп қатесіз сәйкестендірілді!', false);
            } else {
              render(`Дұрыс жұп табылды (${solvedIds.size} / ${MATCH_PAIRS.length}). Жалғастырыңыз!`, false);
            }
          } else {
            window.HeartAudio.playFeedback(false);
            render('Сәйкес емес! Бұл құрылымның физиологиялық қызметін мұқият қайта қараңыз.', true);
          }
        });
      });

      document.getElementById('t2ResetBtn').addEventListener('click', () => {
        solvedIds.clear();
        selectedLeft = null;
        rightDefs = shuffleArray(MATCH_PAIRS);
        render();
      });
    }

    render();
  }

  // ================= 3-ТАПСЫРМА: ЖҮРЕК БӨЛІКТЕРІН СХЕМАДАН ТАП =================
  const FINDER_QUESTIONS = [
    {
      target: 'lv',
      clue: 'Үлкен қан айналым шеңберін бастайтын, миокард қабырғасы ең қалың (11–15 мм) камераны схемадан көрсетіңіз.'
    },
    {
      target: 'ra',
      clue: 'Жоғарғы және төменгі қуыс веналардан веналық қанды қабылдайтын және синустық түйін орналасқан камераны табыңыз.'
    },
    {
      target: 'pa',
      clue: 'Артерия деп аталса да, ішімен өкпеге қарай көмірқышқыл газына бай веналық қан ағатын тамырды таңдаңыз.'
    },
    {
      target: 'la',
      clue: 'Кіші шеңбер аяқталып, 4 өкпе венасынан оттегіге бай артериялық қан құйылатын камераны басыңыз.'
    },
    {
      target: 'aorta',
      clue: 'Сол қарыншадан шығып, доға жасап бүкіл денеге артериялық қан тарататын ең ірі тамырды көрсетіңіз.'
    }
  ];

  function initTask3() {
    const pane = document.getElementById('taskPane3');
    if (!pane) return;

    let stepIdx = 0;
    let feedbackHtml = '';

    const ZONES = [
      { id: 'ra', cx: 228, cy: 210, label: 'А' },
      { id: 'rv', cx: 264, cy: 318, label: 'Ә' },
      { id: 'la', cx: 394, cy: 206, label: 'Б' },
      { id: 'lv', cx: 382, cy: 334, label: 'В' },
      { id: 'pa', cx: 282, cy: 148, label: 'Г' },
      { id: 'aorta', cx: 344, cy: 108, label: 'Ғ' }
    ];

    function render() {
      const done = stepIdx >= FINDER_QUESTIONS.length;
      const curQ = FINDER_QUESTIONS[Math.min(stepIdx, FINDER_QUESTIONS.length - 1)];

      pane.innerHTML = `
        <div class="task-header-block">
          <div>
            <h3>3-тапсырма. Сипаттама бойынша жүрек бөлігін схемадан тап</h3>
            <p>Сипаттаманы оқып, мылқау анатомиялық схемадағы сәйкес әріптік нүктені басыңыз.</p>
          </div>
          <span class="mono-badge">Кезең: ${Math.min(stepIdx + 1, FINDER_QUESTIONS.length)} / ${FINDER_QUESTIONS.length}</span>
        </div>

        <div class="finder-grid">
          <div style="background:#FFFFFF; border:1px solid var(--border-subtle); border-radius:16px; padding:12px;">
            <svg viewBox="140 20 375 445" width="100%" height="auto">
              <!-- Қуыс веналар -->
              <path d="M214 64 C216 96, 218 138, 222 184 L256 184 C254 138, 252 96, 254 64 Z" fill="#60A5FA" stroke="#1E3A8A" stroke-width="1.5"/>
              <path d="M216 68 C210 52, 198 42, 186 38 L198 28 C214 35, 226 48, 234 66 Z M252 68 C258 52, 266 42, 276 38 L266 28 C252 35, 242 48, 234 66 Z" fill="#60A5FA"/>
              <path d="M218 320 C216 368, 215 415, 214 454 C226 460, 242 460, 252 454 C252 415, 252 368, 250 320 Z" fill="#60A5FA" stroke="#1E3A8A" stroke-width="1.5"/>
              <!-- Қолқа доғасы + 3 тармақ -->
              <path d="M308 100 C306 76, 300 58, 294 46 L310 42 C317 56, 322 76, 324 98 Z M332 95 C332 72, 331 54, 330 40 L345 40 C346 54, 347 72, 347 95 Z M356 102 C360 80, 366 62, 374 48 L388 53 C380 68, 375 84, 370 106 Z" fill="#FB7185" stroke="#881337" stroke-width="1.1"/>
              <path d="M294 218 C288 158, 286 92, 340 92 C394 92, 404 136, 396 184 L366 182 C370 144, 362 124, 340 124 C320 124, 322 162, 328 218 Z" fill="#FB7185" stroke="#881337" stroke-width="1.8"/>
              <!-- Өкпе веналары -->
              <path d="M416 174 C442 168, 466 162, 488 156 L492 172 C470 178, 444 184, 418 190 Z M420 202 C446 200, 470 198, 494 196 L495 212 C472 214, 448 216, 420 218 Z" fill="#FB7185" stroke="#881337" stroke-width="1.2"/>
              <!-- Сыртқы миокард денесі -->
              <path d="M204 176 C176 208, 174 268, 198 320 C222 374, 294 424, 382 446 C418 455, 444 438, 452 400 C466 334, 464 252, 434 192 C412 152, 376 154, 348 168 C314 148, 236 144, 204 176 Z"
                    fill="#FFE4E6" stroke="#E11D48" stroke-width="2.4"/>
              <!-- 4 Камера -->
              <path d="M210 178 C190 198, 192 238, 222 250 L272 246 C276 210, 266 178, 236 172 Z" fill="#DBEAFE" stroke="#2563EB" stroke-width="1.6"/>
              <path d="M360 184 C384 166, 426 178, 426 222 C424 240, 404 246, 366 242 Z" fill="#FFE4E6" stroke="#E11D48" stroke-width="1.6"/>
              <path d="M214 260 C206 306, 236 356, 314 388 C320 354, 316 294, 304 248 L294 208 L266 212 L268 258 Z" fill="#BFDBFE" stroke="#1D4ED8" stroke-width="1.6"/>
              <path d="M326 222 C328 242, 336 254, 340 278 C342 332, 356 392, 394 402 C416 404, 424 354, 412 256 L362 254 L344 220 Z" fill="#FECDD3" stroke="#BE123C" stroke-width="1.6"/>
              <!-- Өкпе артериясы -->
              <path d="M264 134 C236 130, 206 126, 178 122 L174 142 C202 146, 232 150, 264 152 Z" fill="#3B82F6" stroke="#1E3A8A" stroke-width="1.4"/>
              <path d="M266 212 C264 166, 266 124, 314 118 C348 114, 384 118, 412 122 L408 144 C382 140, 348 138, 322 142 C298 145, 296 174, 298 210 Z" fill="#3B82F6" stroke="#1E3A8A" stroke-width="1.8"/>

              ${ZONES.map((z) => `
                <g class="anat-hotspot" data-zone="${z.id}" style="cursor:pointer;">
                  <circle cx="${z.cx}" cy="${z.cy}" r="16" fill="#0F172A" stroke="#FFFFFF" stroke-width="2.5"/>
                  <text x="${z.cx}" y="${z.cy + 5}" text-anchor="middle" fill="#FFFFFF" font-size="13" font-weight="800">${z.label}</text>
                </g>
              `).join('')}
            </svg>
          </div>

          <div class="finder-prompt-box">
            ${done ? `
              <h4 style="margin:0 0 8px; color:var(--emerald); font-size:1.2rem;">Барлық 5 анатомиялық нысан дәл табылды!</h4>
              <p style="margin:0 0 16px; color:var(--text-secondary);">Сіз жүрек камералары мен магистральды тамырлардың топографиясын өте жақсы меңгердіңіз.</p>
              <button type="button" class="btn btn-sm btn-outline" id="t3RestartBtn">Қайта орындау</button>
            ` : `
              <span class="section-eyebrow">Ізделетін бөлік №${stepIdx + 1}</span>
              <p style="font-size:1.02rem; font-weight:700; margin:8px 0 12px;">${curQ.clue}</p>
              <p style="font-size:0.84rem; color:var(--text-muted); margin:0;">Сол жақтағы схемадан А, Ә, Б, В, Г немесе Ғ нүктесін басыңыз.</p>
            `}
            ${feedbackHtml}
          </div>
        </div>
      `;

      if (!done) {
        pane.querySelectorAll('[data-zone]').forEach((node) => {
          node.addEventListener('click', () => {
            const picked = node.getAttribute('data-zone');
            if (picked === curQ.target) {
              stepIdx++;
              window.HeartAudio.playFeedback(true);
              if (stepIdx >= FINDER_QUESTIONS.length) {
                window.AppProgress.markTaskDone(3);
                feedbackHtml = '';
              } else {
                feedbackHtml = `<div class="feedback-banner ok">Дұрыс таптыңыз! Келесі сипаттамаға назар аударыңыз.</div>`;
              }
            } else {
              window.HeartAudio.playFeedback(false);
              feedbackHtml = `<div class="feedback-banner err">Қате аймақ! Қан түрі мен камера қабырғасының ерекшелігін еске түсіріңіз.</div>`;
            }
            render();
          });
        });
      } else {
        const restartBtn = document.getElementById('t3RestartBtn');
        if (restartBtn) {
          restartBtn.addEventListener('click', () => {
            stepIdx = 0;
            feedbackHtml = '';
            render();
          });
        }
      }
    }

    render();
  }

  // ================= 4-ТАПСЫРМА: СИТУАЦИЯЛЫҚ КЛИНИКАЛЫҚ ЕСЕП =================
  const CASE_QUESTIONS = [
    {
      id: 'cq1',
      q: '1. Пациент Ә-нің тонометріндегі «160 / 100 мм с.б.» көрсеткішіндегі 160 және 100 сандары жүрек циклінің қай фазаларын білдіреді?',
      options: [
        '160 — систолалық (қарынша жиырылуы), 100 — диастолалық (босаңсу) қысым',
        '160 — веналық қысым, 100 — капиллярлық қысым',
        '160 — пульс жиілігі, 100 — гемоглобин деңгейі'
      ],
      correct: 0
    },
    {
      id: 'cq2',
      q: '2. Пациент А (120/80 мм с.б.) мен Пациент Ә (160/100 мм с.б.) көрсеткіштерін салыстырғанда Пациент Ә-де қандай жағдай байқалады?',
      options: [
        'Физиологиялық гипотония және брадикардия',
        'Артериялық гипертензия (гипертония) және тахикардия (пульс 98/мин)',
        'Толық қалыпты физиологиялық тыныштық нормасы'
      ],
      correct: 1
    },
    {
      id: 'cq3',
      q: '3. Пациент Ә-нің пульстік қысымы (систолалық пен диастолалық қысым айырмасы) қаншаға тең және қандай алдын алу шарасы дұрыс?',
      options: [
        'Пульстік қысым = 60 мм с.б.; тұзды шектеу, дәрігер бақылауы және зиянды әдеттен бас тарту',
        'Пульстік қысым = 260 мм с.б.; тұзды тағам мен қою кофені көбейту',
        'Пульстік қысым = 20 мм с.б.; ешқандай шара қажет емес'
      ],
      correct: 0
    }
  ];

  function initTask4() {
    const pane = document.getElementById('taskPane4');
    if (!pane) return;

    const answers = {};

    function render(feedbackHtml) {
      pane.innerHTML = `
        <div class="task-header-block">
          <div>
            <h3>4-тапсырма. Ситуациялық есеп: Пульс пен артериялық қысымды талдау</h3>
            <p>Екі пациенттің тыныштық күйдегі тонометр көрсеткіштерін салыстырып, 3 клиникалық сұраққа жауап беріңіз.</p>
          </div>
          <button type="button" class="btn btn-sm btn-arterial" id="t4CheckBtn">Талдауды тексеру</button>
        </div>

        <div class="patients-compare-grid">
          <div class="patient-card">
            <span class="badge badge-neutral">Пациент А • 22 жас (Тыныштық күй)</span>
            <p style="margin:8px 0; font-size:0.86rem; color:var(--text-secondary);">Шағымы жоқ, тыныс алуы бірқалыпты.</p>
            <div class="tonometer-display">
              <div>
                <div style="font-size:0.7rem; color:#94A3B8;">АҚ (SYS / DIA)</div>
                <div class="tono-bp" style="color:#34D399;">120 / 80 <small style="font-size:0.75rem;">мм с.б.</small></div>
              </div>
              <div style="text-align:right;">
                <div style="font-size:0.7rem; color:#94A3B8;">ПУЛЬС</div>
                <div style="font-size:1.15rem; font-weight:700;">♥ 72 /мин</div>
              </div>
            </div>
          </div>

          <div class="patient-card">
            <span class="badge badge-arterial">Пациент Ә • 48 жас (Тыныштық күй)</span>
            <p style="margin:8px 0; font-size:0.86rem; color:var(--text-secondary);">Желке тұсының ауырсынуына және құлақ шуылына шағымданады.</p>
            <div class="tonometer-display">
              <div>
                <div style="font-size:0.7rem; color:#94A3B8;">АҚ (SYS / DIA)</div>
                <div class="tono-bp" style="color:#FB7185;">160 / 100 <small style="font-size:0.75rem;">мм с.б.</small></div>
              </div>
              <div style="text-align:right;">
                <div style="font-size:0.7rem; color:#94A3B8;">ПУЛЬС</div>
                <div style="font-size:1.15rem; font-weight:700; color:#FDA4AF;">♥ 98 /мин</div>
              </div>
            </div>
          </div>
        </div>

        <div class="case-questions">
          ${CASE_QUESTIONS.map((cq) => `
            <div class="case-q-box">
              <strong>${cq.q}</strong>
              <div class="case-options">
                ${cq.options.map((opt, oIdx) => `
                  <button type="button" class="case-opt-btn ${answers[cq.id] === oIdx ? 'selected' : ''}" data-qid="${cq.id}" data-oidx="${oIdx}">
                    ${opt}
                  </button>
                `).join('')}
              </div>
            </div>
          `).join('')}
        </div>
        <div id="t4Feedback">${feedbackHtml || ''}</div>
      `;

      pane.querySelectorAll('.case-opt-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          answers[btn.dataset.qid] = Number(btn.dataset.oidx);
          render();
        });
      });

      document.getElementById('t4CheckBtn').addEventListener('click', () => {
        let right = 0;
        CASE_QUESTIONS.forEach((cq) => {
          if (answers[cq.id] === cq.correct) right++;
        });
        if (right === CASE_QUESTIONS.length) {
          window.HeartAudio.playFeedback(true);
          window.AppProgress.markTaskDone(4);
          render(`<div class="feedback-banner ok">Клиникалық талдау 100% дұрыс (3/3)! Қалыпты АҚ 120/80 мм с.б. (пульстік қысым 40 мм с.б.), ал 160/100 мм с.б. — артериялық гипертензия белгісі.</div>`);
        } else {
          window.HeartAudio.playFeedback(false);
          render(`<div class="feedback-banner err">Дұрыс жауаптар: ${right} / 3. Екі пациенттің систолалық/диастолалық көрсеткіштерін мұқият салыстырыңыз.</div>`);
        }
      });
    }

    render();
  }

  // ================= 5-ТАПСЫРМА: АРТЫҒЫН ТАП (ЛОГИКАЛЫҚ СҰРЫПТАУ) =================
  const ODD_SETS = [
    {
      id: 'o1',
      topic: '1-қатар: Қанның формалы элементтері',
      words: ['Эритроциттер', 'Лейкоциттер', 'Тромбоциттер', 'Нефрондар'],
      oddIdx: 3,
      reason: 'Нефрон — бүйректің құрылымдық-қызметтік бірлігі, ал қалған үшеуі — қанның формалы элементтері.'
    },
    {
      id: 'o2',
      topic: '2-қатар: Жүрек қақпақшалары',
      words: ['Үш жақтаулы қақпақша', 'Митральды қақпақша', 'Жарты ай тәрізді қақпақша', 'Альвеола'],
      oddIdx: 3,
      reason: 'Альвеола — өкпе көпіршігі, ал қалғандары — жүректің қанды бір бағытта өткізетін қақпақшалары.'
    },
    {
      id: 'o3',
      topic: '3-қатар: Артериялық қан ағатын бөлімдер',
      words: ['Сол жүрекше', 'Сол қарынша', 'Қолқа (Аорта)', 'Өкпе артериясы'],
      oddIdx: 3,
      reason: 'Өкпе артериясымен көмірқышқыл газына бай ВЕНАЛЫҚ қан ағады, ал қалған үшеуінде — артериялық қан.'
    },
    {
      id: 'o4',
      topic: '4-қатар: Қан ұюына (коагуляцияға) қатысушылар',
      words: ['Фибриноген', 'Тромбоциттер', 'Кальций иондары (Ca²⁺)', 'Инсулин'],
      oddIdx: 3,
      reason: 'Инсулин — қандағы глюкозаны реттейтін ұйқы безінің гормоны, қан ұюына тікелей қатыспайды.'
    }
  ];

  function initTask5() {
    const pane = document.getElementById('taskPane5');
    if (!pane) return;

    const picked = {};

    function render() {
      let correctTotal = 0;
      ODD_SETS.forEach((s) => {
        if (picked[s.id] === s.oddIdx) correctTotal++;
      });
      if (correctTotal === ODD_SETS.length) {
        window.AppProgress.markTaskDone(5);
      }

      pane.innerHTML = `
        <div class="task-header-block">
          <div>
            <h3>5-тапсырма. «Артығын тап» логикалық тренажері</h3>
            <p>Әр төрттіктен мағынасы бойынша басқаларға қосылмайтын бір артық терминді тауып басыңыз.</p>
          </div>
          <span class="mono-badge">Табылғаны: ${correctTotal} / ${ODD_SETS.length}</span>
        </div>

        <div class="odd-sets-grid">
          ${ODD_SETS.map((s) => {
            const userChoice = picked[s.id];
            const solved = userChoice === s.oddIdx;
            return `
              <div class="odd-set-card">
                <strong>${s.topic}</strong>
                <div class="odd-words">
                  ${s.words.map((w, wIdx) => {
                    let cls = '';
                    if (userChoice === wIdx) cls = wIdx === s.oddIdx ? 'correct' : 'wrong';
                    return `<button type="button" class="odd-btn ${cls}" data-sid="${s.id}" data-widx="${wIdx}">${w}</button>`;
                  }).join('')}
                </div>
                ${userChoice !== undefined ? `
                  <div style="font-size:0.8rem; color:${solved ? '#065F46' : '#9F1239'}; font-weight:600;">
                    ${solved ? `✓ Дұрыс! ${s.reason}` : '✗ Қате! Тағы бір рет логикалық байланысты тексеріңіз.'}
                  </div>
                ` : ''}
              </div>
            `;
          }).join('')}
        </div>
      `;

      pane.querySelectorAll('.odd-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          const sid = btn.dataset.sid;
          const widx = Number(btn.dataset.widx);
          picked[sid] = widx;
          const setObj = ODD_SETS.find((x) => x.id === sid);
          window.HeartAudio.playFeedback(setObj && setObj.oddIdx === widx);
          render();
        });
      });
    }

    render();
  }

  initTask1();
  initTask2();
  initTask3();
  initTask4();
  initTask5();

  // ================= ҚОРЫТЫНДЫ МУЛЬТИМЕДИАЛЫҚ ТЕСТ (10 СҰРАҚ) =================
  const QUIZ_QUESTIONS = [
    {
      q: '1. Үлкен қан айналым шеңбері жүректің қай бөлімінен басталып, қай бөлімінде аяқталады?',
      opts: [
        'Оң қарыншадан басталып, сол жүрекшеде аяқталады',
        'Сол қарыншадан басталып, оң жүрекшеде аяқталады',
        'Сол жүрекшеден басталып, оң қарыншада аяқталады',
        'Оң жүрекшеден басталып, сол қарыншада аяқталады'
      ],
      ans: 1,
      exp: 'Үлкен шеңбер сол қарыншадан қолқа арқылы басталып, бүкіл денені аралап, жоғарғы және төменгі қуыс веналар арқылы оң жүрекшеде аяқталады.'
    },
    {
      q: '2. Оң жүрекше мен оң қарыншаның арасында қандай қақпақша орналасқан?',
      opts: [
        'Қос жақтаулы (митральды) қақпақша',
        'Қолқаның жарты ай тәрізді қақпақшасы',
        'Үш жақтаулы (трикуспидальды) қақпақша',
        'Веналық қалташа қақпақша'
      ],
      ans: 2,
      exp: 'Жүректің оң жақ бөлігінде жүрекше мен қарынша арасында үш жақтаулы, ал сол жағында қос жақтаулы (митральды) қақпақша орналасады.'
    },
    {
      q: '3. Адам ағзасындағы қай артерия тамырының ішімен ВЕНАЛЫҚ (CO₂-ге бай) қан ағады?',
      opts: [
        'Ұйқы артериясы',
        'Қолқа (Аорта)',
        'Тәждік (коронарлық) артерия',
        'Өкпе артериясы (өкпе сабауы)'
      ],
      ans: 3,
      exp: 'Өкпе артериясы оң қарыншадан шығып, веналық қанды өкпеге газ алмасу үшін апарады.'
    },
    {
      q: '4. Тыныштық күйдегі (75 соққы/мин) жүрек циклінің жалпы ұзақтығы ~0,8 секунд болса, оның қанша уақыты қарыншалар систоласына тиесілі?',
      opts: [
        '0,1 секунд',
        '0,3 секунд',
        '0,4 секунд',
        '0,8 секунд'
      ],
      ans: 1,
      exp: 'Классикалық жүрек циклі (0,8 с): жүрекшелер систоласы — 0,1 с, қарыншалар систоласы — 0,3 с, жалпы диастола (үзіліс) — 0,4 с.'
    },
    {
      q: '5. Центрифугаланған қан көлемінің шамамен 55%-ын құрайтын сұйық жасушааралық бөлігі қалай аталады?',
      opts: [
        'Қан плазмасы',
        'Лимфа сұйықтығы',
        'Гемоглобин',
        'Эритроциттық масса'
      ],
      ans: 0,
      exp: 'Қанның 55%-ын сарғыш түсті плазма, ал 45%-ын формалы элементтер (эритроциттер, лейкоциттер, тромбоциттер) құрайды.'
    },
    {
      q: '6. Қан ағысының жылдамдығы қай тамырларда ең баяу (0,0005 – 0,001 м/с) болады және оның биологиялық маңызы неде?',
      opts: [
        'Қолқада — жоғары қысымды ұстау үшін',
        'Қуыс веналарда — қақпақшалар жабылуы үшін',
        'Капиллярларда — O₂, CO₂ және қоректік заттар толық алмасып үлгеруі үшін',
        'Өкпе веналарында — сол жүрекшені қорғау үшін'
      ],
      ans: 2,
      exp: 'Капиллярлардың жалпы жиынтық арнасы өте кең болғандықтан ағыс күрт баяулайды, бұл газ бен қоректік заттар диффузиясына мүмкіндік береді.'
    },
    {
      q: '7. Жетілген эритроциттердің пішіні мен ядролық ерекшелігін көрсетіңіз:',
      opts: [
        'Шар тәрізді, ірі сегменттелген ядросы бар',
        'Ядросыз, екі жағы ойыс диск тәрізді, құрамында гемоглобині бар',
        'Жұлдызша тәрізді, фибрин жіпшелерін бөледі',
        'Ұршық тәрізді, жиырылғыш миофибриллалары бар'
      ],
      ans: 1,
      exp: 'Ядроның болмауы және екі жағы ойыс диск пішіні эритроциттің оттегіні көбірек сыйдырып, жылдам газ алмастыруына бейімделген.'
    },
    {
      q: '8. Жүрек аускультациясы (тыңдау) кезінде естілетін І тон («ЛУБ») қандай процестен пайда болады?',
      opts: [
        'Қарыншалар систоласының басында жақтаулы (үш және қос жақтаулы) қақпақшалардың жабылуынан',
        'Диастола кезінде қуыс веналардың созылуынан',
        'Қолқа мен өкпе артериясының жарты ай тәрізді қақпақшаларының жабылуынан',
        'Қанның капиллярлар арқылы өту үйкелісінен'
      ],
      ans: 0,
      exp: 'І тон — атриовентрикулярлы (жақтаулы) қақпақшалардың жабылуы мен миокардтың жиырылу тербелісі, ал ІІ тон — жарты ай қақпақшаларының жабылуы.'
    },
    {
      q: '9. Жүрек бұлшықетін қоректендіретін тәждік (коронарлық) артерияның тромбпен бітеліп, миокард тінінің некрозға ұшырауы қалай аталады?',
      opts: [
        'Темір тапшылықты анемия',
        'Веналардың варикозды кеңеюі',
        'Миокард инфарктісі',
        'Брадикардия'
      ],
      ans: 2,
      exp: 'Тәждік артерия бітелгенде жүрек бұлшықетінің тиісті бөлігі оттегісіз қалып, миокард инфарктісі дамиды.'
    },
    {
      q: '10. Егер адамда лейкоциттердің қызметі күрт төмендесе, ең алдымен қандай функция бұзылады?',
      opts: [
        'Оттегіні өкпеден тіндерге тасымалдау',
        'Ағзаның бактериялар мен вирустарға қарсы иммундық қорғанысы',
        'Жарақат кезінде қанның ұю жылдамдығы',
        'Жүрек автоматизмінің ырғағы'
      ],
      ans: 1,
      exp: 'Лейкоциттер фагоцитоз және антидене синтезі арқылы ағзаның иммундық қорғанысын жүзеге асырады.'
    }
  ];

  const quizEl = document.getElementById('quizContainer');
  if (!quizEl) return;

  let quizState = 'intro'; // 'intro' | 'active' | 'result'
  let qIndex = 0;
  let userAnswers = new Array(QUIZ_QUESTIONS.length).fill(null);
  let remainingSec = 300; // 5 минут
  let timerId = null;

  function formatSec(s) {
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
  }

  function startQuiz() {
    quizState = 'active';
    qIndex = 0;
    userAnswers = new Array(QUIZ_QUESTIONS.length).fill(null);
    remainingSec = 300;
    if (timerId) clearInterval(timerId);
    timerId = setInterval(() => {
      remainingSec--;
      const timerBadge = document.getElementById('quizLiveTimer');
      if (timerBadge) timerBadge.textContent = `⏱ ${formatSec(Math.max(0, remainingSec))}`;
      if (remainingSec <= 0) {
        finishQuiz();
      }
    }, 1000);
    renderQuiz();
  }

  function finishQuiz() {
    if (timerId) {
      clearInterval(timerId);
      timerId = null;
    }
    quizState = 'result';
    let score = 0;
    QUIZ_QUESTIONS.forEach((item, idx) => {
      if (userAnswers[idx] === item.ans) score++;
    });
    window.AppProgress.markQuizDone(score);
    window.HeartAudio.playFeedback(score >= 7);
    renderQuiz();
  }

  function renderQuiz() {
    if (quizState === 'intro') {
      quizEl.innerHTML = `
        <div style="text-align:center; padding: 18px 12px;">
          <span class="badge badge-arterial" style="margin-bottom:12px;">10 сұрақ • Уақыт лимиті: 05:00 минут</span>
          <h3 style="font-size:1.5rem; margin:0 0 10px;">Біліміңізді қорытынды тест арқылы тексеріңіз</h3>
          <p style="max-width:620px; margin:0 auto 22px; color:var(--text-secondary);">
            Тест сұрақтары жүрек анатомиясын, жүрек циклін, үлкен және кіші қан айналым шеңберлерін, қан тамырларын, қан құрамын және аурулар профилактикасын толық қамтиды.
          </p>
          <button type="button" class="btn btn-sound" id="startQuizBtn">Тестті бастау</button>
        </div>
      `;
      document.getElementById('startQuizBtn').addEventListener('click', startQuiz);
      return;
    }

    if (quizState === 'active') {
      const item = QUIZ_QUESTIONS[qIndex];
      const pct = ((qIndex + 1) / QUIZ_QUESTIONS.length) * 100;
      const letters = ['A', 'B', 'C', 'D'];

      quizEl.innerHTML = `
        <div class="quiz-top-hud">
          <span class="mono-badge">Сұрақ: ${qIndex + 1} / ${QUIZ_QUESTIONS.length}</span>
          <span class="quiz-timer" id="quizLiveTimer">⏱ ${formatSec(remainingSec)}</span>
        </div>
        <div class="quiz-progress-track">
          <div class="quiz-progress-fill" style="width:${pct}%"></div>
        </div>
        <h3 class="quiz-question-title">${item.q}</h3>
        <div class="quiz-options-list">
          ${item.opts.map((opt, idx) => `
            <button type="button" class="quiz-option-btn ${userAnswers[qIndex] === idx ? 'selected' : ''}" data-opt="${idx}">
              <span class="opt-letter">${letters[idx]}</span>
              <span>${opt}</span>
            </button>
          `).join('')}
        </div>
        <div style="display:flex; justify-content:space-between; align-items:center; gap:12px;">
          <button type="button" class="btn btn-outline" id="quizPrevBtn" ${qIndex === 0 ? 'disabled' : ''}>← Алдыңғы</button>
          <div style="display:flex; gap:10px;">
            ${qIndex < QUIZ_QUESTIONS.length - 1
              ? `<button type="button" class="btn btn-primary" id="quizNextBtn">Келесі сұрақ →</button>`
              : `<button type="button" class="btn btn-arterial" id="quizFinishBtn">Тестті аяқтау және нәтижені көру</button>`
            }
          </div>
        </div>
      `;

      quizEl.querySelectorAll('.quiz-option-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          userAnswers[qIndex] = Number(btn.dataset.opt);
          renderQuiz();
        });
      });

      const prevBtn = document.getElementById('quizPrevBtn');
      const nextBtn = document.getElementById('quizNextBtn');
      const finBtn = document.getElementById('quizFinishBtn');

      if (prevBtn) prevBtn.addEventListener('click', () => { if (qIndex > 0) { qIndex--; renderQuiz(); } });
      if (nextBtn) nextBtn.addEventListener('click', () => { if (qIndex < QUIZ_QUESTIONS.length - 1) { qIndex++; renderQuiz(); } });
      if (finBtn) finBtn.addEventListener('click', finishQuiz);
      return;
    }

    // Нәтиже және қатемен жұмыс экраны
    let score = 0;
    QUIZ_QUESTIONS.forEach((item, idx) => {
      if (userAnswers[idx] === item.ans) score++;
    });
    const pct = Math.round((score / QUIZ_QUESTIONS.length) * 100);
    const spentSec = 300 - Math.max(0, remainingSec);

    let levelTitle = 'Қосымша қайталау қажет';
    if (score >= 9) levelTitle = 'Үздік нәтиже! Академиялық деңгей';
    else if (score >= 7) levelTitle = 'Жақсы нәтиже! Негізгі материал меңгерілді';
    else if (score >= 5) levelTitle = 'Қанағаттанарлық деңгей';

    quizEl.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:16px; padding-bottom:18px; border-bottom:1px solid var(--border-subtle);">
        <div>
          <span class="section-eyebrow">${levelTitle}</span>
          <h3 style="font-size:1.65rem; margin:4px 0;">Сіздің ұпайыңыз: ${score} / ${QUIZ_QUESTIONS.length} (${pct}%)</h3>
          <p style="margin:0; color:var(--text-secondary); font-size:0.9rem;">Жұмсалған уақыт: ${formatSec(spentSec)}</p>
        </div>
        <button type="button" class="btn btn-arterial" id="retryQuizBtn">Тестті қайта тапсыру</button>
      </div>

      <h4 style="margin:20px 0 8px; font-size:1.1rem;">Қатемен жұмыс және ғылыми түсіндірме:</h4>
      <div class="quiz-review-list">
        ${QUIZ_QUESTIONS.map((item, idx) => {
          const u = userAnswers[idx];
          const ok = u === item.ans;
          const userTxt = u !== null ? item.opts[u] : 'Жауап таңдалмады';
          return `
            <div class="review-item ${ok ? 'rev-ok' : 'rev-err'}">
              <div style="font-weight:700; margin-bottom:6px;">${item.q}</div>
              <div style="font-size:0.86rem; margin-bottom:4px;">
                <strong>Сіздің жауабыңыз:</strong>
                <span style="color:${ok ? 'var(--emerald)' : 'var(--arterial)'}; font-weight:700;">${userTxt} ${ok ? '✓' : '✗'}</span>
              </div>
              ${!ok ? `<div style="font-size:0.86rem; margin-bottom:4px;"><strong>Дұрыс жауап:</strong> <span style="color:var(--emerald); font-weight:700;">${item.opts[item.ans]}</span></div>` : ''}
              <div style="font-size:0.83rem; color:var(--text-secondary); margin-top:4px;"><em>Түсіндірме:</em> ${item.exp}</div>
            </div>
          `;
        }).join('')}
      </div>
    `;

    document.getElementById('retryQuizBtn').addEventListener('click', startQuiz);
  }

  renderQuiz();
})();
