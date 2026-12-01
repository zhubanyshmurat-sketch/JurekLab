/**
 * 6-МОДУЛЬ: Аурулар және алдын алу инфографикасы, 3 кіріктірілген оқу бейнеплеері
 * және ISO/IEC 18004 стандарты бойынша таза SVG QR-код генераторы
 */
(function () {
  // ================= 6А: АУРУЛАР ЖӘНЕ АЛДЫН АЛУ =================
  const DISEASES = [
    {
      id: 'hypertension',
      name: 'Гипертония',
      category: 'Қан тамырлары тонусының бұзылысы',
      title: 'Артериялық гипертония (Жоғары қан қысымы)',
      lead: 'Артериялық қан қысымының тыныштық күйде тұрақты түрде 140/90 мм с.б. және одан жоғары деңгейге көтерілуімен сипатталатын ең кең таралған жүрек-қан тамырлары ауруы.',
      symptoms: [
        'Шүйде (желке) тұсының сыздап ауыруы және бас айналуы;',
        'Құлақтың шуылдауы, көз алдында қара ноқаттардың («шіркейлердің») көрінуі;',
        'Жүрек қағысының жиілеуі (тахикардия) және ентігу;',
        'Тез шаршағыштық, беттің қызаруы және тершеңдік.'
      ],
      causes: [
        'Ас тұзын (натрийді) шамадан тыс тұтыну (тәулігіне 5 грамнан артық);',
        'Созылмалы психоэмоционалдық күйзеліс (стресс) және ұйқы тапшылығы;',
        'Гиподинамия (қозғалыс аздығы) және артық дене салмағы;',
        'Тұқым қуалаушылық бейімділік, темекі шегу (никотин тамырды тарылтады).'
      ],
      prevention: [
        'Қан қысымын тонометрмен жүйелі түрде бақылау (қалыпты норма: ~120/80 мм с.б.);',
        'Тұзды және қаныққан майларды шектеу, калий мен магнийге бай тағамдарды жеу;',
        'Күн сайын кемінде 30–40 минут таза ауада серуендеу немесе аэробты жаттығу жасау;',
        'Зиянды әдеттерден бас тарту және еңбек пен демалыс режимін сақтау.'
      ],
      svg: `
        <svg viewBox="0 0 280 210" width="100%" height="200">
          <rect x="24" y="20" width="232" height="170" rx="18" fill="#0F172A"/>
          <text x="44" y="48" fill="#94A3B8" font-size="11" font-weight="700">ТОНОМЕТР КӨРСЕТКІШІ</text>
          <text x="44" y="96" fill="#FB7185" font-size="36" font-family="monospace" font-weight="800">165 / 102</text>
          <text x="206" y="94" fill="#94A3B8" font-size="11">мм с.б.</text>
          <rect x="44" y="116" width="192" height="10" rx="5" fill="#1E293B"/>
          <rect x="44" y="116" width="166" height="10" rx="5" fill="#E11D48"/>
          <text x="44" y="152" fill="#E2E8F0" font-size="11.5" font-weight="600">Қалыпты норма: 120 / 80 мм с.б.</text>
          <text x="44" y="172" fill="#FDA4AF" font-size="11">Артериолалардың тарылуы (спазм)</text>
        </svg>
      `
    },
    {
      id: 'infarction',
      name: 'Инфаркт',
      category: 'Жедел коронарлық жеткіліксіздік',
      title: 'Миокард инфарктісі',
      lead: 'Жүрек бұлшықетін қоректендіретін тәждік (коронарлық) артерияның тромбпен немесе атеросклероздық түйіншекпен бітелуі салдарынан миокард аймағының оттегісіз қалып жансыздануы (некрозы).',
      symptoms: [
        'Төс сүйегінің артында 15–20 минуттан ұзаққа созылатын қатты қысып, күйдіріп ауырсыну;',
        'Ауырсынудың сол қолға, сол жауырынға, мойынға немесе төменгі жаққа берілуі;',
        'Суық тер басу, терінің бозаруы, ауа жетпеу сезімі;',
        'Қан қысымының күрт ауытқуы және жүрек ырғағының бұзылуы (аритмия).'
      ],
      causes: [
        'Тәждік артерия ішіндегі холестеринді түйіншектің жарылып, тромб түзілуі;',
        'Емделмеген артериялық гипертония және қант диабеті;',
        'Никотин мен алкоголь әсерінен коронарлық тамырлардың кенеттен түйілуі;',
        'Шамадан тыс физикалық немесе жүйкелік зорығу.'
      ],
      prevention: [
        'Қандағы холестерин мен глюкоза деңгейін жылына 1 рет зертханалық тексеру;',
        'Кардиожаттығулар арқылы миокардтың коллатеральды қан айналымын шынықтыру;',
        'Темекі шегуді толық тоқтату (инфаркт қаупін 2 есе төмендетеді);',
        'Алғашқы белгілер байқалғанда дереу «103» жедел жәрдем қызметін шақыру.'
      ],
      svg: `
        <svg viewBox="0 0 280 210" width="100%" height="200">
          <!-- Қолқа доғасы + өкпе сабауы -->
          <path d="M138 66 C136 32, 166 30, 168 58 L154 60 C152 44, 146 44, 148 66 Z" fill="#F43F5E"/>
          <path d="M118 68 C118 42, 134 38, 146 42 L144 52 C132 50, 128 54, 128 68 Z" fill="#3B82F6"/>
          <!-- Анатомиялық жүрек пішіні -->
          <path d="M88 68 C68 88, 70 144, 138 182 C164 196, 184 190, 192 164 C204 128, 206 86, 182 64 C164 48, 110 48, 88 68 Z"
                fill="#FB7185" stroke="#9F1239" stroke-width="2.4"/>
          <!-- Тәждік артерия және бұтақтары -->
          <path d="M132 68 Q138 106 164 156" fill="none" stroke="#BE123C" stroke-width="4.5" stroke-linecap="round"/>
          <path d="M137 98 Q158 106 174 118" fill="none" stroke="#BE123C" stroke-width="2.5" stroke-linecap="round"/>
          <!-- Тромб бітелуі -->
          <circle cx="144" cy="112" r="8" fill="#0F172A" stroke="#FEF08A" stroke-width="2.2"/>
          <!-- Ишемия/некроз ошағы -->
          <path d="M148 124 C172 122, 186 146, 174 170 C156 178, 138 158, 148 124 Z" fill="#334155" opacity="0.78"/>
          <text x="140" y="22" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0F172A">Тәждік артерия тромбозы</text>
          <text x="140" y="203" text-anchor="middle" font-size="10.5" font-weight="700" fill="#BE123C">Қарайған аймақ — O₂ жетпеген миокард</text>
        </svg>
      `
    },
    {
      id: 'atherosclerosis',
      name: 'Атеросклероз',
      category: 'Липидтік алмасу және тамыр патологиясы',
      title: 'Атеросклероз',
      lead: 'Артериялардың ішкі қабырғасына (интимаға) төмен тығыздықтағы липопротеидтердің (холестериннің) жиналып, дәнекер тіннің өсуінен тамыр қуысының тарылуы және серпімділігінің жоғалуы.',
      symptoms: [
        'Аяқ-қолдың тоңазуы, жүргенде балтыр бұлшықеттерінің ауырсынуы;',
        'Есте сақтау мен зейін қою қабілетінің төмендеуі (ми тамырлары зақымдалғанда);',
        'Физикалық жүктеме кезінде кеуде қуысының қысылуы (стенокардия);',
        'Бастапқы кезеңде ұзақ жылдар бойы ешқандай белгісіз дамиды.'
      ],
      causes: [
        'Трансмайларға, жануар майларына және жылдам көмірсуларға бай тамақтану;',
        'Қандағы «зиянды» холестериннің (ТТЛП / LDL) жоғарылауы;',
        'Қозғалыссыз өмір салты, семіздік және эндотелийдің никотинмен зақымдануы;',
        'Жас ұлғаюы және зат алмасу бұзылыстары.'
      ],
      prevention: [
        'Рационға Омега-3 май қышқылдарын (балық, жаңғақ, зәйтүн майы) және көкөніс талшықтарын қосу;',
        'Дене салмағының индексін қалыпты деңгейде (18.5–24.9) ұстау;',
        'Тұрақты дене белсенділігі арқылы «пайдалы» холестерин (ЖТЛП / HDL) деңгейін арттыру;',
        'Фаст-фуд пен маргаринді өнімдерді шектеу.'
      ],
      svg: `
        <svg viewBox="0 0 280 210" width="100%" height="200">
          <rect x="20" y="54" width="240" height="96" rx="14" fill="#FDA4AF" stroke="#BE123C" stroke-width="2"/>
          <rect x="20" y="68" width="240" height="68" fill="#FFF1F2"/>
          <!-- Холестеринді түйіншектер (бляшкалар) -->
          <path d="M75 68 Q140 108 205 68 Z" fill="#FACC15" stroke="#CA8A04" stroke-width="2"/>
          <path d="M85 136 Q142 98 198 136 Z" fill="#FACC15" stroke="#CA8A04" stroke-width="2"/>
          <!-- Тарылған ағын -->
          <circle cx="52" cy="102" r="7" fill="#E11D48"/>
          <circle cx="140" cy="102" r="5.5" fill="#E11D48"/>
          <circle cx="226" cy="102" r="7" fill="#E11D48"/>
          <text x="140" y="34" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0F172A">Холестеринді түйіншек (бляшка)</text>
          <text x="140" y="178" text-anchor="middle" font-size="11" font-weight="700" fill="#B45309">Тамыр саңылауы 65%-ға тарылған</text>
        </svg>
      `
    },
    {
      id: 'stroke',
      name: 'Инсульт',
      category: 'Ми қан айналымының жедел бұзылуы',
      title: 'Инсульт (Ишемиялық және геморрагиялық)',
      lead: 'Ми қан тамырының бітелуінен (ишемиялық инсульт) немесе жоғары қысым әсерінен жарылып қан құйылуынан (геморрагиялық инсульт) ми нейрондарының жедел зақымдануы.',
      symptoms: [
        'Бет мимикасының асимметриясы (күлгенде езудің бір жағы төмен түсуі);',
        'Бір жақ қолдың немесе аяқтың кенеттен әлсіреуі, жансыздануы;',
        'Сөйлеудің бұзылуы, сөздерді түсініксіз айту (FAST / СОКҚЫ тесті);',
        'Кенеттен тепе-теңдіктің жоғалуы, көрудің нашарлауы және қатты бас ауруы.'
      ],
      causes: [
        'Бақылаусыз артериялық гипертония (гипертониялық криз);',
        'Ұйқы және ми артерияларының церебральды атеросклерозы;',
        'Жүрекшелер фибрилляциясы кезінде түзілген тромбтың миға өтуі;',
        'Қан тамыры қабырғасының туа біткен әлсіздігі (аневризма).'
      ],
      prevention: [
        'Артериялық қан қысымын қатаң бақылауда ұстау;',
        'Алғашқы «алтын 4,5 сағат» ішінде шұғыл медициналық көмек көрсету;',
        'Тұз бен қант мөлшерін азайту, зиянды әдеттерден бас тарту;',
        'Ми қан айналымын жақсартатын гимнастика мен белсенді демалыс.'
      ],
      svg: `
        <svg viewBox="0 0 280 210" width="100%" height="200">
          <!-- Ми сұлбасы -->
          <ellipse cx="140" cy="98" rx="76" ry="56" fill="#FCE7F3" stroke="#DB2777" stroke-width="2.5"/>
          <path d="M140 42 L140 154" stroke="#DB2777" stroke-width="2" stroke-dasharray="4 3"/>
          <path d="M92 84 Q112 66 130 86 M152 78 Q174 62 192 84 M96 116 Q116 132 132 114" fill="none" stroke="#F472B6" stroke-width="2.5"/>
          <!-- Зақымдану ошағы -->
          <circle cx="174" cy="88" r="20" fill="#E11D48" opacity="0.45"/>
          <circle cx="174" cy="88" r="8" fill="#BE123C"/>
          <text x="140" y="26" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0F172A">Ми қан айналымының бұзылуы</text>
          <text x="140" y="182" text-anchor="middle" font-size="11" font-weight="700" fill="#E11D48">FAST белгісі: Бет • Қол • Сөйлеу • Уақыт</text>
        </svg>
      `
    },
    {
      id: 'anemia',
      name: 'Анемия (Қаназдық)',
      category: 'Гематологиялық тапшылық синдромы',
      title: 'Темір тапшылықты анемия (Қаназдық)',
      lead: 'Қан көлемінің бірлігінде эритроциттер санының және/немесе тыныс алу пигменті — гемоглобин концентрациясының төмендеуі, бұл ұлпалардың оттегі ашығуына (гипоксияға) әкеледі.',
      symptoms: [
        'Тері мен шырышты қабықтардың бозаруы, әлсіздік және ұйқышылдық;',
        'Шамалы жүктеме кезінде бас айналу, ентігу және жүрек соғысының жиілеуі;',
        'Шаштың түсуі, тырнақтың сынғыштығы және зейіннің нашарлауы;',
        'Аяқ-қолдың үнемі салқындап жүруі.'
      ],
      causes: [
        'Тағам құрамында темір (Fe), В12 дәрумені және фолий қышқылының жетіспеушілігі;',
        'Созылмалы немесе жедел қан жоғалту;',
        'Асқазан-ішек жолында темірдің сіңірілуінің бұзылуы;',
        'Жасөспірімдік қарқынды өсу кезеңінде темірге сұраныстың артуы.'
      ],
      prevention: [
        'Темірге бай өнімдерді тұтыну (қызыл ет, бауыр, қарақұмық, бұршақ дақылдары, шпинат, алма);',
        'Темірдің сіңуін күшейтетін С дәруменіне бай жеміс-жидектерді қатар қабылдау;',
        'Тамақ ішкеннен кейін бірден қою шай немесе кофе ішпеу (таниндер темір сіңуін тежейді);',
        'Жалпы қан талдауын (гемоглобин нормасы: 120–160 г/л) тексертіп тұру.'
      ],
      svg: `
        <svg viewBox="0 0 280 210" width="100%" height="200">
          <!-- Салыстыру: Қалыпты vs Анемия -->
          <circle cx="80" cy="98" r="52" fill="#FFF1F2" stroke="#E11D48" stroke-width="2"/>
          <circle cx="62" cy="82" r="10" fill="#E11D48"/><circle cx="96" cy="78" r="10" fill="#E11D48"/>
          <circle cx="78" cy="102" r="10" fill="#E11D48"/><circle cx="60" cy="116" r="10" fill="#E11D48"/>
          <circle cx="98" cy="114" r="10" fill="#E11D48"/><circle cx="82" cy="68" r="9" fill="#FB7185"/>
          <text x="80" y="168" text-anchor="middle" font-size="11" font-weight="700" fill="#059669">Қалыпты (Hb 140 г/л)</text>

          <circle cx="200" cy="98" r="52" fill="#F8FAFC" stroke="#94A3B8" stroke-width="2"/>
          <circle cx="184" cy="86" r="8.5" fill="#FDA4AF"/>
          <circle cx="216" cy="108" r="8.5" fill="#FDA4AF"/>
          <circle cx="194" cy="118" r="8" fill="#FECDD3"/>
          <text x="200" y="168" text-anchor="middle" font-size="11" font-weight="700" fill="#E11D48">Анемия (Hb &lt; 105 г/л)</text>
          <text x="140" y="28" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0F172A">Эритроциттер мен гемоглобин тығыздығы</text>
        </svg>
      `
    }
  ];

  let activeDiseaseId = 'hypertension';
  let activeScpTab = 'symptoms';

  const diseaseTabsEl = document.getElementById('diseaseTabs');
  const diseaseVisualEl = document.getElementById('diseaseVisualSvg');
  const diseaseCatEl = document.getElementById('diseaseCategoryTag');
  const diseaseTitleEl = document.getElementById('diseaseTitle');
  const diseaseLeadEl = document.getElementById('diseaseLead');
  const diseaseScpEl = document.getElementById('diseaseScpContent');

  function renderDiseasesUI() {
    if (diseaseTabsEl) {
      diseaseTabsEl.innerHTML = DISEASES.map((d) => `
        <button type="button" class="disease-pill ${d.id === activeDiseaseId ? 'active' : ''}" data-did="${d.id}">
          ${d.name}
        </button>
      `).join('');

      diseaseTabsEl.querySelectorAll('.disease-pill').forEach((btn) => {
        btn.addEventListener('click', () => {
          activeDiseaseId = btn.dataset.did;
          renderDiseasesUI();
        });
      });
    }

    const cur = DISEASES.find((d) => d.id === activeDiseaseId);
    if (!cur) return;

    if (diseaseVisualEl) diseaseVisualEl.innerHTML = cur.svg;
    if (diseaseCatEl) diseaseCatEl.textContent = cur.category;
    if (diseaseTitleEl) diseaseTitleEl.textContent = cur.title;
    if (diseaseLeadEl) diseaseLeadEl.textContent = cur.lead;

    const list = cur[activeScpTab] || [];
    if (diseaseScpEl) {
      diseaseScpEl.innerHTML = `<ul>${list.map((item) => `<li>${item}</li>`).join('')}</ul>`;
    }
  }

  document.querySelectorAll('.scp-tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      activeScpTab = tab.dataset.scp;
      document.querySelectorAll('.scp-tab').forEach((t) => t.classList.remove('active'));
      tab.classList.add('active');
      renderDiseasesUI();
    });
  });

  renderDiseasesUI();

  // ================= 6Б: 3 КІРІКТІРІЛГЕН ИНТЕРАКТИВТІ БЕЙНЕПЛЕЕР =================
  const EDU_VIDEOS = [
    {
      id: 'vid1',
      title: '1-бейнедәріс: Жүрек автоматизмі және өткізгіш жүйесі',
      desc: 'Синоатриалды (СА) түйіннен басталатын электрлік импульстің атриовентрикулярлы түйін мен Пуркинье талшықтары арқылы таралуы.',
      duration: 24,
      captions: [
        '00:00 — Оң жүрекшедегі синустық түйін өздігінен электрлік импульс генерациялайды.',
        '00:08 — Импульс жүрекшелерді жиырып, атриовентрикулярлы түйінде 0.1 с кідіреді.',
        '00:16 — Гис шоғыры мен Пуркинье талшықтары арқылы екі қарынша бір мезгілде жиырылады.'
      ],
      mode: 'conduction'
    },
    {
      id: 'vid2',
      title: '2-бейнедәріс: Альвеола мен капиллярдағы газ алмасу',
      desc: 'Парциалды қысым айырмашылығы арқылы өкпе көпіршіктерінде оттегінің гемоглобинмен байланысуы және CO₂ шығарылуы.',
      duration: 24,
      captions: [
        '00:00 — Веналық қан өкпе капиллярына CO₂-нің жоғары парциалды қысымымен келеді.',
        '00:08 — Диффузия заңымен CO₂ альвеола қуысына өтіп, тыныс шығарумен сыртқа кетеді.',
        '00:16 — Оттегі молекулалары эритроцитке еніп, оксигемоглобин (HbO₂) түзеді.'
      ],
      mode: 'alveoli'
    },
    {
      id: 'vid3',
      title: '3-бейнедәріс: Гемостаз — қанның ұю каскады',
      desc: 'Тамыр қабырғасы зақымдалған сәтте тромбоциттердің белсендірілуі және фибрин торының түзілу механизмі.',
      duration: 24,
      captions: [
        '00:00 — Тамыр жарақаттанғанда тромбоциттер зақымдалған жиекке жабысады.',
        '00:08 — Протромбин Ca²⁺ иондары қатысында белсенді тромбин ферментіне айналады.',
        '00:16 — Еритін фибриноген ерімейтін фибрин жіпшелеріне айналып, қан кетуді тоқтатады.'
      ],
      mode: 'clotting'
    }
  ];

  const videoGridEl = document.getElementById('videoPlayersGrid');
  const videoStates = [];

  if (videoGridEl) {
    videoGridEl.innerHTML = EDU_VIDEOS.map((v, idx) => `
      <div class="glass-card edu-video-card">
        <div class="video-screen">
          <canvas id="vCanvas_${idx}" width="380" height="238"></canvas>
          <div class="video-subtitle-bar" id="vSub_${idx}">${v.captions[0]}</div>
        </div>
        <div class="video-controls">
          <button type="button" class="vid-play-btn" id="vPlay_${idx}" aria-label="Ойнату">▶</button>
          <input type="range" class="vid-progress" id="vProg_${idx}" min="0" max="${v.duration}" step="0.1" value="0"/>
          <span class="vid-time" id="vTime_${idx}">00:00 / 00:${v.duration}</span>
        </div>
        <h4>${v.title}</h4>
        <p>${v.desc}</p>
      </div>
    `).join('');

    EDU_VIDEOS.forEach((v, idx) => {
      const canvas = document.getElementById(`vCanvas_${idx}`);
      const subEl = document.getElementById(`vSub_${idx}`);
      const playBtn = document.getElementById(`vPlay_${idx}`);
      const progInput = document.getElementById(`vProg_${idx}`);
      const timeEl = document.getElementById(`vTime_${idx}`);

      const st = {
        info: v,
        canvas,
        ctx: canvas.getContext('2d'),
        subEl,
        playBtn,
        progInput,
        timeEl,
        playing: idx === 0, // Бірінші плеер үлгі ретінде бірден ақырын ойнап тұрады
        time: 0
      };
      if (st.playing && playBtn) playBtn.textContent = '❚❚';
      videoStates.push(st);

      playBtn.addEventListener('click', () => {
        st.playing = !st.playing;
        playBtn.textContent = st.playing ? '❚❚' : '▶';
      });
      progInput.addEventListener('input', (e) => {
        st.time = Number(e.target.value);
      });
    });

    let lastVidFrame = performance.now();
    function renderVideos(now) {
      const dt = Math.min(0.05, (now - lastVidFrame) / 1000);
      lastVidFrame = now;

      videoStates.forEach((st) => {
        if (st.playing) {
          st.time = (st.time + dt) % st.info.duration;
          st.progInput.value = st.time.toFixed(1);
        }
        const sec = Math.floor(st.time);
        st.timeEl.textContent = `00:${String(sec).padStart(2, '0')} / 00:${st.info.duration}`;

        const capIdx = Math.min(2, Math.floor((st.time / st.info.duration) * 3));
        st.subEl.textContent = st.info.captions[capIdx];

        drawVideoFrame(st.ctx, st.canvas.width, st.canvas.height, st.info.mode, st.time);
      });

      requestAnimationFrame(renderVideos);
    }

    function drawVideoFrame(ctx, w, h, mode, t) {
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = '#0F172A';
      ctx.fillRect(0, 0, w, h);

      if (mode === 'conduction') {
        const beatCycle = (t % 1.8) / 1.8;
        const s = 1 - (beatCycle > 0.35 && beatCycle < 0.72 ? Math.sin(((beatCycle - 0.35) / 0.37) * Math.PI) * 0.06 : 0);

        ctx.save();
        ctx.translate(w / 2, h / 2 - 12);
        ctx.scale(s, s);

        // Қолқа доғасы мен өкпе сабауы
        ctx.fillStyle = 'rgba(225, 29, 72, 0.55)';
        ctx.beginPath();
        ctx.moveTo(-6, -34); ctx.bezierCurveTo(-10, -82, 34, -84, 36, -36);
        ctx.lineTo(20, -36); ctx.bezierCurveTo(18, -62, 2, -62, 6, -34);
        ctx.fill();

        ctx.fillStyle = 'rgba(37, 99, 235, 0.55)';
        ctx.beginPath();
        ctx.moveTo(-24, -30); ctx.bezierCurveTo(-24, -64, 0, -72, 16, -70);
        ctx.lineTo(16, -56); ctx.bezierCurveTo(0, -58, -10, -52, -10, -30);
        ctx.fill();

        // Анатомиялық жүрек пішіні
        ctx.fillStyle = 'rgba(190, 18, 60, 0.28)';
        ctx.strokeStyle = '#FB7185';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(-58, -36);
        ctx.bezierCurveTo(-76, -8, -64, 38, -16, 62);
        ctx.bezierCurveTo(22, 78, 52, 70, 58, 34);
        ctx.bezierCurveTo(68, -6, 62, -40, 32, -48);
        ctx.bezierCurveTo(8, -54, -38, -54, -58, -36);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Өткізгіш жүйе: СА түйін -> Аралық жолдар -> АВ түйін -> Гис шоғыры -> Пуркинье талшықтары
        ctx.strokeStyle = 'rgba(250, 204, 21, 0.55)';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(-42, -26);
        ctx.quadraticCurveTo(-22, -18, -12, -2);
        ctx.lineTo(4, 16);
        ctx.lineTo(10, 52);
        ctx.moveTo(4, 16);
        ctx.lineTo(-28, 38);
        ctx.quadraticCurveTo(-48, 28, -52, 4);
        ctx.moveTo(10, 52);
        ctx.quadraticCurveTo(42, 54, 48, 12);
        ctx.stroke();

        // Түйіндердің реттік жарқырауы
        const saLit = beatCycle < 0.28;
        const avLit = beatCycle >= 0.24 && beatCycle < 0.48;
        const purkLit = beatCycle >= 0.44 && beatCycle < 0.85;

        ctx.fillStyle = saLit ? '#FEF08A' : '#CA8A04';
        ctx.beginPath(); ctx.arc(-42, -26, saLit ? 8 : 5, 0, Math.PI * 2); ctx.fill();

        ctx.fillStyle = avLit ? '#FEF08A' : '#CA8A04';
        ctx.beginPath(); ctx.arc(-12, -2, avLit ? 7.5 : 4.5, 0, Math.PI * 2); ctx.fill();

        if (purkLit) {
          ctx.strokeStyle = '#FEF08A';
          ctx.lineWidth = 3.5;
          ctx.beginPath();
          ctx.moveTo(-12, -2); ctx.lineTo(4, 16); ctx.lineTo(10, 52);
          ctx.moveTo(4, 16); ctx.lineTo(-28, 38);
          ctx.moveTo(10, 52); ctx.quadraticCurveTo(42, 54, 48, 12);
          ctx.stroke();
        }
        ctx.restore();

        ctx.fillStyle = '#FDE047';
        ctx.font = '700 10.5px Inter, sans-serif';
        ctx.fillText('СА түйін → АВ түйін → Гис шоғыры', 18, 26);
      } else if (mode === 'alveoli') {
        // Альвеолалық қапшық (жүзім тәрізді көпіршіктер шоғыры)
        const breathe = Math.sin(t * 2.2) * 3;
        ctx.fillStyle = 'rgba(56, 189, 248, 0.16)';
        ctx.strokeStyle = '#38BDF8';
        ctx.lineWidth = 2;

        // Бронхиола мойыны
        ctx.beginPath();
        ctx.moveTo(w / 2 - 14, 10);
        ctx.lineTo(w / 2 - 14, 42);
        ctx.lineTo(w / 2 + 14, 42);
        ctx.lineTo(w / 2 + 14, 10);
        ctx.fill(); ctx.stroke();

        // Альвеола шоғыры
        const sacs = [
          [w / 2 - 36, 74, 26 + breathe * 0.5],
          [w / 2 + 36, 74, 26 + breathe * 0.5],
          [w / 2, 68, 30 + breathe * 0.6],
          [w / 2 - 22, 100, 24 + breathe * 0.5],
          [w / 2 + 22, 100, 24 + breathe * 0.5]
        ];
        sacs.forEach(([sx, sy, sr]) => {
          ctx.beginPath();
          ctx.arc(sx, sy, sr, 0, Math.PI * 2);
          ctx.fill(); ctx.stroke();
        });

        ctx.fillStyle = '#E0F2FE';
        ctx.font = '700 11px Inter, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('Альвеола (O₂)', w / 2, 76);
        ctx.textAlign = 'left';

        // Альвеоланы орап өтетін иілген капилляр
        ctx.strokeStyle = 'rgba(244, 63, 94, 0.55)';
        ctx.lineWidth = 24;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(28, 152);
        ctx.bezierCurveTo(115, 162, 150, 128, 190, 128);
        ctx.bezierCurveTo(230, 128, 265, 162, w - 28, 152);
        ctx.stroke();

        for (let i = 0; i < 7; i++) {
          const k = ((t * 0.18 + i / 7) % 1);
          const u = 1 - k;
          const p0 = { x: 28, y: 152 }, p1 = { x: 135, y: 158 }, p2 = { x: 245, y: 118 }, p3 = { x: w - 28, y: 152 };
          const rx = u * u * u * p0.x + 3 * u * u * k * p1.x + 3 * u * k * k * p2.x + k * k * k * p3.x;
          const ry = u * u * u * p0.y + 3 * u * u * k * p1.y + 3 * u * k * k * p2.y + k * k * k * p3.y;

          const r = Math.round(37 + (225 - 37) * k);
          const g = Math.round(99 + (29 - 99) * k);
          const b = Math.round(235 + (72 - 235) * k);
          ctx.fillStyle = `rgb(${r},${g},${b})`;
          ctx.beginPath();
          ctx.ellipse(rx, ry, 10, 6.5, 0, 0, Math.PI * 2);
          ctx.fill();
        }
      } else {
        // Зақымдалған қан тамыры + жыртылған эндотелий + тромбоцит тығыны + фибрин торы
        ctx.fillStyle = 'rgba(225, 29, 72, 0.16)';
        ctx.fillRect(20, 74, w - 40, 82);

        // Тамыр қабырғасы (жоғарғы жағы жарақаттанған)
        ctx.fillStyle = '#FB7185';
        ctx.fillRect(20, 64, 126, 12);
        ctx.fillRect(234, 64, w - 254, 12);
        ctx.fillRect(20, 154, w - 40, 12);

        const meshProgress = Math.min(1, (t % 8) / 5);
        // Жарақат аймағындағы тромбоциттер агрегациясы
        ctx.fillStyle = '#A78BFA';
        for (let i = 0; i < 9; i++) {
          const px = 152 + (i % 5) * 18;
          const py = 72 + Math.floor(i / 5) * 14 + Math.sin(t * 4 + i) * 2.5;
          ctx.beginPath();
          ctx.arc(px, py, 6, 0, Math.PI * 2);
          ctx.fill();
        }

        // Көлденең және қиғаш фибрин жіпшелері
        ctx.strokeStyle = '#FBBF24';
        ctx.lineWidth = 2.2;
        const lines = Math.floor(meshProgress * 10) + 1;
        for (let i = 0; i < lines; i++) {
          ctx.beginPath();
          ctx.moveTo(146 + i * 8, 66);
          ctx.lineTo(234 - i * 8, 98);
          ctx.stroke();
        }

        // Торға түскен эритроциттер
        ctx.fillStyle = '#E11D48';
        [168, 192, 212].forEach((ex, i) => {
          ctx.beginPath();
          ctx.ellipse(ex, 84 + (i % 2) * 10, 8, 5.5, 0.3 * i, 0, Math.PI * 2);
          ctx.fill();
        });

        ctx.fillStyle = '#FDE68A';
        ctx.font = '700 11px Inter, sans-serif';
        ctx.fillText('Фибрин торы + Тромбоцит тығыны', 20, 28);
      }
    }

    requestAnimationFrame(renderVideos);
  }

  // ================= 6В: НАҚТЫ СКАНЕРЛЕНЕТІН SVG QR-КОД ГЕНЕРАТОРЫ =================
  // ISO/IEC 18004 QR Version 4-L (33x33 матрица, 80 дерек байты + 20 Reed-Solomon EC байты)
  function generateQrSvg(text) {
    const bytes = Array.from(new TextEncoder().encode(text));
    const size = 33; // Version 4
    const dataCap = 80;
    const ecLen = 20;

    // 1. Битовый ағын құру (Byte mode = 0100)
    const bits = [];
    const pushBits = (val, len) => {
      for (let i = len - 1; i >= 0; i--) bits.push((val >> i) & 1);
    };
    pushBits(0b0100, 4);
    pushBits(bytes.length, 8);
    bytes.forEach((b) => pushBits(b, 8));
    pushBits(0, Math.min(4, dataCap * 8 - bits.length));
    while (bits.length % 8 !== 0) bits.push(0);

    const dataWords = [];
    for (let i = 0; i < bits.length; i += 8) {
      let byte = 0;
      for (let b = 0; b < 8; b++) byte = (byte << 1) | bits[i + b];
      dataWords.push(byte);
    }
    const padBytes = [0xEC, 0x11];
    let pIdx = 0;
    while (dataWords.length < dataCap) {
      dataWords.push(padBytes[pIdx % 2]);
      pIdx++;
    }

    // 2. GF(256) Reed-Solomon қате түзету кодтары (примитивті полином 0x11D)
    const gfExp = new Uint8Array(512);
    const gfLog = new Uint8Array(256);
    let x = 1;
    for (let i = 0; i < 255; i++) {
      gfExp[i] = x;
      gfExp[i + 255] = x;
      gfLog[x] = i;
      x <<= 1;
      if (x & 0x100) x ^= 0x11d;
    }
    const gfMul = (a, b) => (a === 0 || b === 0 ? 0 : gfExp[gfLog[a] + gfLog[b]]);

    let gen = [1];
    for (let i = 0; i < ecLen; i++) {
      const next = new Array(gen.length + 1).fill(0);
      const root = gfExp[i];
      for (let j = 0; j < gen.length; j++) {
        next[j] ^= gen[j];
        next[j + 1] ^= gfMul(gen[j], root);
      }
      gen = next;
    }

    const msg = dataWords.concat(new Array(ecLen).fill(0));
    for (let i = 0; i < dataWords.length; i++) {
      const coef = msg[i];
      if (coef !== 0) {
        for (let j = 1; j < gen.length; j++) {
          msg[i + j] ^= gfMul(gen[j], coef);
        }
      }
    }
    const allWords = dataWords.concat(msg.slice(dataWords.length));

    // 3. 33x33 матрицасын толтыру
    const mat = Array.from({ length: size }, () => new Array(size).fill(null));
    const isFunc = Array.from({ length: size }, () => new Array(size).fill(false));

    const setMod = (r, c, dark) => {
      if (r >= 0 && r < size && c >= 0 && c < size) {
        mat[r][c] = dark;
        isFunc[r][c] = true;
      }
    };

    const drawFinder = (tr, tc) => {
      for (let dr = -1; dr <= 7; dr++) {
        for (let dc = -1; dc <= 7; dc++) {
          const r = tr + dr, c = tc + dc;
          if (r < 0 || r >= size || c < 0 || c >= size) continue;
          const inOuter = dr >= 0 && dr <= 6 && dc >= 0 && dc <= 6;
          const onRing = dr === 0 || dr === 6 || dc === 0 || dc === 6;
          const inCenter = dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4;
          setMod(r, c, inOuter && (onRing || inCenter));
        }
      }
    };

    drawFinder(0, 0);
    drawFinder(0, size - 7);
    drawFinder(size - 7, 0);

    // Alignment pattern (26, 26)
    for (let dr = -2; dr <= 2; dr++) {
      for (let dc = -2; dc <= 2; dc++) {
        setMod(26 + dr, 26 + dc, Math.max(Math.abs(dr), Math.abs(dc)) !== 1);
      }
    }

    // Timing patterns
    for (let i = 8; i < size - 8; i++) {
      if (!isFunc[6][i]) setMod(6, i, i % 2 === 0);
      if (!isFunc[i][6]) setMod(i, 6, i % 2 === 0);
    }

    // Format резерв орындары + қара модуль
    for (let i = 0; i <= 8; i++) {
      if (!isFunc[8][i]) setMod(8, i, false);
      if (!isFunc[i][8]) setMod(i, 8, false);
    }
    for (let i = 0; i < 8; i++) {
      if (!isFunc[8][size - 1 - i]) setMod(8, size - 1 - i, false);
      if (!isFunc[size - 1 - i][8]) setMod(size - 1 - i, 8, false);
    }
    setMod(size - 8, 8, true);

    // Зигзаг бойынша дерек биттерін орналастыру
    const fullBits = [];
    allWords.forEach((w) => {
      for (let b = 7; b >= 0; b--) fullBits.push((w >> b) & 1);
    });
    while (fullBits.length < 807) fullBits.push(0);

    let bitIdx = 0;
    let upward = true;
    for (let right = size - 1; right >= 1; right -= 2) {
      if (right === 6) right = 5;
      for (let vert = 0; vert < size; vert++) {
        const r = upward ? size - 1 - vert : vert;
        for (let j = 0; j < 2; j++) {
          const c = right - j;
          if (!isFunc[r][c]) {
            const bit = bitIdx < fullBits.length ? fullBits[bitIdx++] === 1 : false;
            // Mask 0: (r + c) % 2 === 0
            mat[r][c] = ((r + c) % 2 === 0) ? !bit : bit;
          }
        }
      }
      upward = !upward;
    }

    // Format биті: Level L (01) + Mask 000 => 01000 => BCH(15,5) ^ 0x5412 = 0x77C4
    const fmtBits = 0x77c4;
    const getFmt = (i) => ((fmtBits >> i) & 1) === 1;

    for (let i = 0; i <= 5; i++) mat[8][i] = getFmt(14 - i);
    mat[8][7] = getFmt(8);
    mat[8][8] = getFmt(7);
    mat[7][8] = getFmt(6);
    for (let i = 0; i <= 5; i++) mat[5 - i][8] = getFmt(5 - i);

    for (let i = 0; i < 8; i++) mat[8][size - 1 - i] = getFmt(i);
    for (let i = 0; i < 7; i++) mat[size - 7 + i][8] = getFmt(14 - i);

    let rects = '';
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        if (mat[r][c]) {
          rects += `<rect x="${c + 2}" y="${r + 2}" width="1" height="1" fill="#0F172A"/>`;
        }
      }
    }
    return `<svg viewBox="0 0 ${size + 4} ${size + 4}" shape-rendering="crispEdges" role="img" aria-label="QR код">${rects}</svg>`;
  }

  const QR_RESOURCES = [
    {
      title: '3D Интерактивті Анатомиялық Атлас',
      desc: 'BioDigital Human платформасындағы жүрек пен тәждік тамырлардың толық 3D моделі.',
      url: 'https://human.biodigital.com',
      linkText: '3D атласты ашу →'
    },
    {
      title: 'Ғылыми бейнедәрістер жинағы',
      desc: 'Khan Academy кардиология және қан айналым физиологиясы бойынша академиялық сабақтар.',
      url: 'https://www.khanacademy.org/science/health-and-medicine/circulatory-system',
      linkText: 'Бейнежинаққа өту →'
    },
    {
      title: 'ДДСҰ (WHO) Жүрек саулығы қоры',
      desc: 'Дүниежүзілік денсаулық сақтау ұйымының жүрек-қан тамырлары профилактикасы материалдары.',
      url: 'https://www.who.int/health-topics/cardiovascular-diseases',
      linkText: 'Ғылыми ресурсқа өту →'
    }
  ];

  const qrGridEl = document.getElementById('qrCardsGrid');
  if (qrGridEl) {
    qrGridEl.innerHTML = QR_RESOURCES.map((q) => `
      <div class="glass-card qr-card">
        <div class="qr-svg-box">${generateQrSvg(q.url)}</div>
        <div class="qr-meta">
          <h4>${q.title}</h4>
          <p>${q.desc}</p>
          <a href="${q.url}" target="_blank" rel="noopener noreferrer" class="qr-link">${q.linkText}</a>
        </div>
      </div>
    `).join('');
  }
})();
