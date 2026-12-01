/**
 * 5-МОДУЛЬ: Қан тамырларының (Артерия / Вена / Капилляр) егжей-тегжейлі гистологиясы мен ағыс симуляциясы
 * және Қанның құрамы (Плазма 55%, Эритроциттер, Лейкоциттер, Тромбоциттер)
 */
(function () {
  // ================= 5А: ҚАН ТАМЫРЛАРЫН САЛЫСТЫРУ =================
  const VESSEL_DATA = {
    artery: {
      title: 'Артерия (Arteria)',
      summary: 'Қанды жүректен мүшелер мен ұлпаларға жоғары қысыммен жеткізетін қалың әрі серпімді қабырғалы тамырлар. Ортаңғы бірыңғай салалы бұлшықет пен эластин талшықтары жүрек соққысының қысымына төтеп береді.',
      flowLabel: 'Бойлық қима: Жоғары қысымды пульстік ламинарлы артериялық ағыс',
      speedBadge: '0.3 – 0.5 м/с',
      outerText: 'Қалың, тығыз дәнекер тін (коллаген)',
      outerPct: 78,
      midText: 'Өте қалың бұлшықет + серпімді талшықтар',
      midPct: 96,
      innerText: 'Эндотелий + толқынды серпімді жарғақ',
      innerPct: 40,
      pressure: '100 – 120 мм с.б.',
      valves: 'Болмайды',
      feature: 'Пульс толқынын өткізеді'
    },
    vein: {
      title: 'Вена (Vena)',
      summary: 'Қанды мүшелер мен ұлпалардан жүрекке қарай төмен қысыммен қайтаратын тамырлар. Бұлшықет қабаты жұқа, қуысы кең, ал ішкі қабатында қанның кері ағуына жол бермейтін жарты ай қалташа қақпақшалары болады.',
      flowLabel: 'Бойлық қима: Бір бағытты қалташа қақпақшалары бар веналық ағыс',
      speedBadge: '0.1 – 0.2 м/с',
      outerText: 'Орташа дәнекер қабат (Адвентиция)',
      outerPct: 62,
      midText: 'Жұқа бұлшықет қабаты',
      midPct: 38,
      innerText: 'Эндотелий + жарты ай қақпақшалары',
      innerPct: 55,
      pressure: '5 – 15 мм с.б.',
      valves: 'Қалташа қақпақшалары бар',
      feature: 'Қан қорын жинақтай алады'
    },
    capillary: {
      title: 'Капилляр (Vas capillare)',
      summary: 'Артериолалар мен венулаларды жалғайтын ең жіңішке микроскопиялық тамырлар (диаметрі 5–10 мкм). Қабырғасы тек бір қабат эндотелий жасушаларынан тұрады, сол арқылы қан мен ұлпа арасында O₂, CO₂ және қоректік заттар алмасады.',
      flowLabel: 'Бойлық қима: Бір қатарлы баяу ағыс және O₂/CO₂ диффузиясы',
      speedBadge: '0.0005 м/с',
      outerText: 'Жоқ (тек жұқа базальды мембрана)',
      outerPct: 6,
      midText: 'Жоқ (бұлшықет қабаты болмайды)',
      midPct: 4,
      innerText: '1 қабатты жалпақ эндотелий жасушалары',
      innerPct: 92,
      pressure: '20 – 30 мм с.б.',
      valves: 'Болмайды',
      feature: 'Тікелей газ және зат алмасу'
    }
  };

  let currentVessel = 'artery';
  const crossSvgEl = document.getElementById('vesselCrossSvg');
  const flowCanvas = document.getElementById('vesselFlowCanvas');

  function makeWavyPath(cx, cy, r, waves, amp) {
    let d = '';
    const steps = waves * 4;
    for (let i = 0; i <= steps; i++) {
      const a = (i / steps) * Math.PI * 2;
      const rad = r + Math.sin(a * waves) * amp;
      const x = cx + Math.cos(a) * rad;
      const y = cy + Math.sin(a) * rad;
      d += (i === 0 ? 'M' : 'L') + x.toFixed(1) + ' ' + y.toFixed(1) + ' ';
    }
    return d + 'Z';
  }

  function renderVesselCrossSVG(type) {
    if (!crossSvgEl) return;
    if (type === 'artery') {
      const wavyLumen = makeWavyPath(112, 95, 31, 14, 2.4);
      const muscleDots = Array.from({ length: 12 }, (_, i) => {
        const a = (i / 12) * Math.PI * 2;
        const x = 112 + Math.cos(a) * 49;
        const y = 95 + Math.sin(a) * 49;
        const deg = (a * 180) / Math.PI + 90;
        return `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="8" ry="2.2" transform="rotate(${deg.toFixed(0)} ${x.toFixed(1)} ${y.toFixed(1)})" fill="#881337" opacity="0.55"/>`;
      }).join('');

      crossSvgEl.innerHTML = `
        <svg viewBox="0 0 390 190" width="100%" height="190" aria-label="Артерияның гистологиялық көлденең қимасы">
          <defs>
            <radialGradient id="artMedia" cx="50%" cy="50%" r="55%">
              <stop offset="45%" stop-color="#FB7185"/>
              <stop offset="100%" stop-color="#BE123C"/>
            </radialGradient>
          </defs>
          <!-- Сыртқы адвентиция -->
          <circle cx="112" cy="95" r="80" fill="#CBD5E1" stroke="#64748B" stroke-width="2" stroke-dasharray="6 2"/>
          <!-- Ортаңғы бұлшықет қабаты + жасуша ядролары -->
          <circle cx="112" cy="95" r="65" fill="url(#artMedia)" stroke="#9F1239" stroke-width="2"/>
          ${muscleDots}
          <!-- Толқынды ішкі серпімді мембрана + эндотелий -->
          <path d="${wavyLumen}" fill="#FFF1F2" stroke="#F43F5E" stroke-width="3.2"/>
          <!-- Қуыс ішіндегі эритроциттер -->
          <ellipse cx="104" cy="88" rx="8" ry="5.5" transform="rotate(-15 104 88)" fill="#E11D48"/>
          <ellipse cx="122" cy="100" rx="8" ry="5.5" transform="rotate(20 122 100)" fill="#E11D48"/>
          <ellipse cx="110" cy="106" rx="7" ry="4.5" fill="#FB7185"/>

          <line x1="184" y1="48" x2="216" y2="48" stroke="#475569" stroke-width="1.5"/>
          <text x="222" y="52" font-size="11.5" font-weight="700" fill="#0F172A">Адвентиция (дәнекер тін)</text>

          <line x1="168" y1="95" x2="216" y2="95" stroke="#BE123C" stroke-width="1.8"/>
          <text x="222" y="99" font-size="11.5" font-weight="700" fill="#E11D48">Қалың бұлшықет + эластин</text>

          <line x1="142" y1="110" x2="216" y2="142" stroke="#9F1239" stroke-width="1.5"/>
          <text x="222" y="146" font-size="11.5" font-weight="700" fill="#475569">Толқынды эндотелий (тар қуыс)</text>
        </svg>
      `;
    } else if (type === 'vein') {
      crossSvgEl.innerHTML = `
        <svg viewBox="0 0 390 190" width="100%" height="190" aria-label="Венаның гистологиялық көлденең қимасы">
          <!-- Вена сәл сопақша кең қуысты болады -->
          <ellipse cx="112" cy="95" rx="84" ry="68" fill="#CBD5E1" stroke="#64748B" stroke-width="2"/>
          <ellipse cx="112" cy="95" rx="72" ry="57" fill="#3B82F6" opacity="0.72" stroke="#1D4ED8" stroke-width="2"/>
          <ellipse cx="112" cy="95" rx="60" ry="46" fill="#EFF6FF" stroke="#1E40AF" stroke-width="2.4"/>
          <!-- Ішкі жарты ай қалташа қақпақшалары -->
          <path d="M58 84 Q102 98 108 106 Q86 112 58 84 Z" fill="#93C5FD" stroke="#1D4ED8" stroke-width="2"/>
          <path d="M166 84 Q122 98 116 106 Q138 112 166 84 Z" fill="#93C5FD" stroke="#1D4ED8" stroke-width="2"/>
          <ellipse cx="94" cy="76" rx="7.5" ry="5" fill="#2563EB"/>
          <ellipse cx="128" cy="116" rx="7.5" ry="5" fill="#2563EB"/>

          <line x1="186" y1="50" x2="216" y2="50" stroke="#475569" stroke-width="1.5"/>
          <text x="222" y="54" font-size="11.5" font-weight="700" fill="#0F172A">Сыртқы дәнекер қабат</text>

          <line x1="178" y1="95" x2="216" y2="95" stroke="#2563EB" stroke-width="1.8"/>
          <text x="222" y="99" font-size="11.5" font-weight="700" fill="#2563EB">Жұқа бұлшықет қабаты</text>

          <line x1="142" y1="100" x2="216" y2="142" stroke="#1E40AF" stroke-width="1.5"/>
          <text x="222" y="146" font-size="11.5" font-weight="700" fill="#1E40AF">Кең қуыс + қалташа қақпақша</text>
        </svg>
      `;
    } else {
      crossSvgEl.innerHTML = `
        <svg viewBox="0 0 390 190" width="100%" height="190" aria-label="Капиллярдың гистологиялық қимасы">
          <!-- Базальды мембрана -->
          <circle cx="112" cy="95" r="50" fill="none" stroke="#94A3B8" stroke-width="3" stroke-dasharray="5 3"/>
          <!-- 1 қабатты эндотелий жасушасы + жалпақ ядролар -->
          <circle cx="112" cy="95" r="44" fill="#FFF1F2" stroke="#E11D48" stroke-width="6"/>
          <ellipse cx="112" cy="51" rx="12" ry="4.5" fill="#881337"/>
          <ellipse cx="152" cy="112" rx="4.5" ry="12" transform="rotate(24 152 112)" fill="#881337"/>
          <ellipse cx="72" cy="112" rx="4.5" ry="12" transform="rotate(-24 72 112)" fill="#881337"/>
          <!-- Саңылау арқылы иіліп өтетін эритроцит -->
          <path d="M84 95 C84 74, 136 74, 140 95 C136 116, 84 116, 84 95 Z" fill="#E11D48"/>
          <ellipse cx="106" cy="95" rx="12" ry="7" fill="#9F1239" opacity="0.55"/>

          <line x1="158" y1="68" x2="212" y2="56" stroke="#881337" stroke-width="1.6"/>
          <text x="218" y="60" font-size="11.5" font-weight="700" fill="#0F172A">1 қабат эндотелий + ядросы</text>

          <line x1="142" y1="95" x2="212" y2="98" stroke="#E11D48" stroke-width="1.6"/>
          <text x="218" y="102" font-size="11.5" font-weight="700" fill="#E11D48">Эритроцит иіліп жеке өтеді</text>

          <text x="218" y="142" font-size="11.5" font-weight="700" fill="#2563EB">Саңылау арқылы O₂/CO₂ алмасуы</text>
        </svg>
      `;
    }
  }

  function updateVesselSpecs(type) {
    const d = VESSEL_DATA[type];
    if (!d) return;
    currentVessel = type;

    const setTxt = (id, val) => {
      const el = document.getElementById(id);
      if (el) el.textContent = val;
    };
    setTxt('vesselTitle', d.title);
    setTxt('vesselSummary', d.summary);
    setTxt('vesselFlowLabel', d.flowLabel);
    setTxt('vesselSpeedBadge', d.speedBadge);
    setTxt('layerOuterVal', d.outerText);
    setTxt('layerMidVal', d.midText);
    setTxt('layerInnerVal', d.innerText);
    setTxt('vesselPressureVal', d.pressure);
    setTxt('vesselValvesVal', d.valves);
    setTxt('vesselFeatureVal', d.feature);

    const bOut = document.getElementById('barOuter');
    const bMid = document.getElementById('barMid');
    const bIn = document.getElementById('barInner');
    if (bOut) bOut.style.width = `${d.outerPct}%`;
    if (bMid) bMid.style.width = `${d.midPct}%`;
    if (bIn) bIn.style.width = `${d.innerPct}%`;

    renderVesselCrossSVG(type);
  }

  document.querySelectorAll('.vessel-tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.vessel-tab').forEach((t) => t.classList.remove('active'));
      tab.classList.add('active');
      updateVesselSpecs(tab.dataset.vessel);
    });
  });

  // Бойлық тамыр ішіндегі қан жасушаларының физиологиялық анимациясы
  if (flowCanvas) {
    const fCtx = flowCanvas.getContext('2d');
    const cells = Array.from({ length: 22 }, (_, i) => ({
      x: (i / 22) * 520,
      yOff: Math.sin(i * 2.1) * 0.72,
      rot: i * 0.4
    }));

    let vTime = 0;
    function drawRbc(x, y, rx, ry, angle, color, innerColor) {
      fCtx.save();
      fCtx.translate(x, y);
      fCtx.rotate(angle);
      fCtx.fillStyle = color;
      fCtx.beginPath();
      fCtx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
      fCtx.fill();
      fCtx.fillStyle = innerColor;
      fCtx.beginPath();
      fCtx.ellipse(0, 0, rx * 0.45, ry * 0.45, 0, 0, Math.PI * 2);
      fCtx.fill();
      fCtx.restore();
    }

    function renderVesselFlow() {
      vTime += 0.035;
      const w = flowCanvas.width;
      const h = flowCanvas.height;
      fCtx.clearRect(0, 0, w, h);
      fCtx.fillStyle = '#F8FAFC';
      fCtx.fillRect(0, 0, w, h);

      if (currentVessel === 'artery') {
        const beatPulse = window.CardioState ? window.CardioState.ventContraction : Math.max(0, Math.sin(vTime * 3));
        const expand = beatPulse * 5;
        const topWall = 28 - expand;
        const botWall = h - 28 + expand;

        // Адвентиция + Қалың бұлшықет қабырғасы + Эндотелий
        fCtx.fillStyle = '#CBD5E1';
        fCtx.fillRect(0, topWall - 24, w, 6);
        fCtx.fillRect(0, botWall + 18, w, 6);
        fCtx.fillStyle = '#FB7185';
        fCtx.fillRect(0, topWall - 18, w, 18);
        fCtx.fillRect(0, botWall, w, 18);
        fCtx.fillStyle = '#FFF1F2';
        fCtx.fillRect(0, topWall, w, botWall - topWall);

        // Ламинарлы параболалық профиль: ортада жылдамырақ, қабырға жанында баяуырақ
        cells.forEach((c) => {
          const radialFactor = 1 - Math.abs(c.yOff) * 0.42;
          const speed = (3.4 + beatPulse * 4.5) * radialFactor;
          c.x = (c.x + speed) % (w + 30);
          const cy = h / 2 + c.yOff * 26;
          drawRbc(c.x - 15, cy, 9.5, 6, c.yOff * 0.25, '#E11D48', '#9F1239');
        });
      } else if (currentVessel === 'vein') {
        const topWall = 20;
        const botWall = h - 20;

        fCtx.fillStyle = '#CBD5E1';
        fCtx.fillRect(0, topWall - 12, w, 4);
        fCtx.fillRect(0, botWall + 8, w, 4);
        fCtx.fillStyle = '#60A5FA';
        fCtx.fillRect(0, topWall - 8, w, 8);
        fCtx.fillRect(0, botWall, w, 8);
        fCtx.fillStyle = '#EFF6FF';
        fCtx.fillRect(0, topWall, w, botWall - topWall);

        // Вена қақпақшалары (екі жармалы қалташалар)
        const valvePhase = (Math.sin(vTime * 2.1) + 1) * 0.5;
        const tipGap = 4 + valvePhase * 22;
        [165, 355].forEach((vx) => {
          fCtx.fillStyle = 'rgba(147, 197, 253, 0.55)';
          fCtx.strokeStyle = '#1D4ED8';
          fCtx.lineWidth = 3.5;
          fCtx.lineCap = 'round';
          // Жоғарғы жарма
          fCtx.beginPath();
          fCtx.moveTo(vx, topWall);
          fCtx.quadraticCurveTo(vx + 22, h / 2 - tipGap - 4, vx + 34, h / 2 - tipGap);
          fCtx.stroke();
          // Төменгі жарма
          fCtx.beginPath();
          fCtx.moveTo(vx, botWall);
          fCtx.quadraticCurveTo(vx + 22, h / 2 + tipGap + 4, vx + 34, h / 2 + tipGap);
          fCtx.stroke();
        });

        const speed = 0.8 + valvePhase * 2.2;
        cells.forEach((c) => {
          c.x = (c.x + speed) % (w + 30);
          // Қақпақша арқылы өткенде ортасына қарай жинақталады
          const cy = h / 2 + c.yOff * (12 + valvePhase * 18);
          drawRbc(c.x - 15, cy, 8.5, 5.8, Math.sin(vTime + c.rot) * 0.15, '#2563EB', '#1E3A8A');
        });
      } else {
        // Капилляр: ұлпа жасушалары + 1 қабат эндотелий ядролары + парашют пішінді деформацияланған эритроциттер
        const topWall = 52;
        const botWall = h - 52;

        // Ұлпа жасушалары (екі жағында)
        for (let cx = 24; cx < w; cx += 62) {
          [18, h - 22].forEach((cy) => {
            fCtx.fillStyle = '#E2E8F0';
            fCtx.strokeStyle = '#CBD5E1';
            fCtx.lineWidth = 1.5;
            fCtx.beginPath();
            fCtx.roundRect(cx - 24, cy - 14, 54, 28, 8);
            fCtx.fill();
            fCtx.stroke();
            fCtx.fillStyle = '#94A3B8';
            fCtx.beginPath();
            fCtx.arc(cx, cy, 5, 0, Math.PI * 2);
            fCtx.fill();
          });
        }

        // 1 қабатты эндотелий жасушалары мен сопақша ядролары
        fCtx.fillStyle = '#FFF1F2';
        fCtx.fillRect(0, topWall, w, botWall - topWall);
        fCtx.strokeStyle = '#E11D48';
        fCtx.lineWidth = 3;
        fCtx.beginPath();
        fCtx.moveTo(0, topWall); fCtx.lineTo(w, topWall);
        fCtx.moveTo(0, botWall); fCtx.lineTo(w, botWall);
        fCtx.stroke();

        for (let ex = 40; ex < w; ex += 95) {
          fCtx.fillStyle = '#9F1239';
          fCtx.beginPath();
          fCtx.ellipse(ex, topWall, 9, 3, 0, 0, Math.PI * 2);
          fCtx.ellipse(ex + 45, botWall, 9, 3, 0, 0, Math.PI * 2);
          fCtx.fill();
        }

        // Бір қатарлы баяу эритроциттер (O2 -> CO2 ауысуы)
        cells.slice(0, 8).forEach((c, idx) => {
          c.x = (c.x + 0.62) % (w + 40);
          const ratio = Math.max(0, Math.min(1, c.x / w));
          const r = Math.round(225 + (37 - 225) * ratio);
          const g = Math.round(29 + (99 - 29) * ratio);
          const b = Math.round(72 + (235 - 72) * ratio);
          drawRbc(c.x - 16, h / 2, 12.5, 9, 0, `rgb(${r},${g},${b})`, 'rgba(255,255,255,0.28)');

          // O2 (қызыл) ұлпаға, CO2 (көк) капиллярға диффузиясы
          if (idx % 2 === 0 && c.x > 50 && c.x < w - 50) {
            const dy = (vTime * 16 + idx * 9) % 24;
            fCtx.fillStyle = ratio < 0.55 ? '#E11D48' : '#2563EB';
            fCtx.beginPath();
            fCtx.arc(c.x, ratio < 0.55 ? topWall - dy : botWall + 24 - dy, 3, 0, Math.PI * 2);
            fCtx.fill();
          }
        });
      }

      requestAnimationFrame(renderVesselFlow);
    }
    renderVesselFlow();
  }

  updateVesselSpecs('artery');

  // ================= 5Ә: ҚАННЫҢ ҚҰРАМЫ ИНФОГРАФИКАСЫ =================
  const BLOOD_COMPONENTS = {
    plasma: {
      title: 'Қан плазмасы (55%)',
      norm: '90–92% су • 7–8% нәруыз',
      desc: 'Қанның сарғыш түсті мөлдір сұйық жасушааралық заты. Құрамында су, альбуминдер, глобулиндер, фибриноген (қан ұю нәруызы), глюкоза (~0.1%), аминқышқылдары, липидтер, гормондар және 0.9% минералды тұздар болады.',
      facts: [
        '<strong>Фибриногенсіз плазма:</strong> Қан сарысуы (сыворотка) деп аталады.',
        '<strong>Тұрақты pH деңгейі:</strong> Әлсіз сілтілі орта — pH 7.36–7.42.',
        '<strong>Қызметі:</strong> Қоректік заттар мен метаболиттерді тасымалдау, жылу реттеу және осмостық қысымды ұстап тұру.'
      ],
      svg: `
        <svg viewBox="0 0 200 200" width="190" height="190">
          <circle cx="100" cy="100" r="92" fill="#FEF9C3"/>
          <circle cx="62" cy="70" r="15" fill="#FDE047" stroke="#CA8A04" stroke-width="2"/>
          <text x="62" y="74" text-anchor="middle" font-size="9.5" font-weight="800" fill="#713F12">H₂O</text>
          <circle cx="132" cy="66" r="19" fill="#FACC15" stroke="#CA8A04" stroke-width="2"/>
          <text x="132" y="70" text-anchor="middle" font-size="8.5" font-weight="800" fill="#713F12">Альбумин</text>
          <circle cx="76" cy="128" r="20" fill="#FDE047" stroke="#CA8A04" stroke-width="2"/>
          <text x="76" y="131" text-anchor="middle" font-size="8" font-weight="800" fill="#713F12">Фибриноген</text>
          <circle cx="136" cy="128" r="16" fill="#FEF08A" stroke="#CA8A04" stroke-width="2"/>
          <text x="136" y="131" text-anchor="middle" font-size="8.5" font-weight="800" fill="#713F12">Глюкоза</text>
        </svg>
      `
    },
    erythrocytes: {
      title: 'Эритроциттер — Қызыл қан жасушалары (~44%)',
      norm: '1 мм³ қанда: 4.5 – 5.0 млн',
      desc: 'Жетілген күйінде ядросы жоқ, екі жағы ойыс диск пішінді қызыл жасушалар. Бұл пішін газ диффузиясы бетінің ауданын 1.5 есе арттырады. Ішінде құрамында темір (Fe²⁺) атомы бар тыныс алу пигменті — гемоглобин болады.',
      facts: [
        '<strong>Түзілу орны:</strong> Жалпақ сүйектердің қызыл кемігінде түзіледі.',
        '<strong>Тіршілік ұзақтығы:</strong> Орта есеппен 120 күн (көкбауыр мен бауырда ыдырайды).',
        '<strong>Қызметі:</strong> Өкпеден ұлпаларға оттегіні (оксигемоглобин түрінде) және кері қарай CO₂ тасымалдайды.'
      ],
      svg: `
        <svg viewBox="0 0 200 200" width="190" height="190">
          <defs>
            <radialGradient id="rbc3d" cx="38%" cy="35%" r="65%">
              <stop offset="0%" stop-color="#FB7185"/>
              <stop offset="55%" stop-color="#E11D48"/>
              <stop offset="100%" stop-color="#881337"/>
            </radialGradient>
          </defs>
          <circle cx="100" cy="100" r="92" fill="#FFF1F2"/>
          <g transform="translate(68, 72) rotate(-18)">
            <ellipse cx="0" cy="0" rx="34" ry="25" fill="url(#rbc3d)"/>
            <ellipse cx="0" cy="0" rx="16" ry="10" fill="#881337" opacity="0.62"/>
          </g>
          <g transform="translate(132, 92) rotate(24)">
            <ellipse cx="0" cy="0" rx="31" ry="23" fill="url(#rbc3d)"/>
            <ellipse cx="0" cy="0" rx="14" ry="9" fill="#881337" opacity="0.62"/>
          </g>
          <g transform="translate(88, 138) rotate(8)">
            <ellipse cx="0" cy="0" rx="32" ry="22" fill="url(#rbc3d)"/>
            <ellipse cx="0" cy="0" rx="15" ry="9" fill="#881337" opacity="0.58"/>
          </g>
        </svg>
      `
    },
    leukocytes: {
      title: 'Лейкоциттер — Ақ қан жасушалары (<1%)',
      norm: '1 мм³ қанда: 4 000 – 9 000',
      desc: 'Ядросы бар, түссіз және амеба тәрізді белсенді қозғала алатын иммундық жүйе жасушалары. Олар капилляр қабырғасынан өтіп, бөгде бактериялар мен вирустарды жояды (И.И. Мечников ашқан фагоцитоз құбылысы).',
      facts: [
        '<strong>Негізгі түрлері:</strong> Нейтрофилдер, лимфоциттер (Т және В), моноциттер, эозинофилдер, базофилдер.',
        '<strong>Тіршілік ұзақтығы:</strong> Бірнеше тәуліктен бірнеше жылға дейін (жады лимфоциттері).',
        '<strong>Қызметі:</strong> Жасушалық (фагоцитоз) және гуморальдық (антиденелер түзу) иммунитетті қамтамасыз етеді.'
      ],
      svg: `
        <svg viewBox="0 0 200 200" width="190" height="190">
          <circle cx="100" cy="100" r="92" fill="#EFF6FF"/>
          <circle cx="76" cy="82" r="35" fill="#DBEAFE" stroke="#2563EB" stroke-width="2.5"/>
          <circle cx="66" cy="76" r="9" fill="#1E40AF"/>
          <circle cx="85" cy="72" r="8.5" fill="#1E40AF"/>
          <circle cx="76" cy="94" r="9" fill="#1E40AF"/>
          <path d="M66 76 L85 72 L76 94" stroke="#1E40AF" stroke-width="3.2" fill="none"/>
          <circle cx="136" cy="128" r="27" fill="#E0E7FF" stroke="#4338CA" stroke-width="2.5"/>
          <circle cx="136" cy="128" r="19" fill="#3730A3"/>
        </svg>
      `
    },
    thrombocytes: {
      title: 'Тромбоциттер — Қан пластинкалары (<1%)',
      norm: '1 мм³ қанда: 180 000 – 320 000',
      desc: 'Сүйек кемігінің ірі жасушаларынан (мегакариоциттерден) бөлініп шығатын ядросыз, ұсақ денешіктер (2–4 мкм). Қан тамыры зақымдалғанда жарылып, қанның ұю реакцияларын іске қосады.',
      facts: [
        '<strong>Коагуляция механизмі:</strong> Протромбин → Тромбин → еритін Фибриногенді ерімейтін Фибрин жіпшелеріне айналдырады (Ca²⁺ иондары мен К дәрумені қатысады).',
        '<strong>Тіршілік ұзақтығы:</strong> 7 – 10 тәулік.',
        '<strong>Қызметі:</strong> Тромб (қан ұйығын) түзіп, қан кетуді тоқтату.'
      ],
      svg: `
        <svg viewBox="0 0 200 200" width="190" height="190">
          <circle cx="100" cy="100" r="92" fill="#F8FAFC"/>
          <path d="M35 70 L165 130 M45 135 L160 65 M95 32 L108 168 M32 102 L168 98" stroke="#F59E0B" stroke-width="2.5" opacity="0.75"/>
          <polygon points="72,62 80,74 94,76 82,85 85,98 72,90 59,98 62,85 50,76 64,74" fill="#7C3AED"/>
          <polygon points="128,96 135,107 148,109 137,117 140,129 128,122 116,129 119,117 108,109 121,107" fill="#6D28D9"/>
          <polygon points="96,132 102,141 112,143 104,150 106,160 96,154 86,160 88,150 80,143 90,141" fill="#8B5CF6"/>
        </svg>
      `
    }
  };

  function selectBloodComponent(key) {
    const item = BLOOD_COMPONENTS[key];
    if (!item) return;

    document.querySelectorAll('.b-pill').forEach((b) => {
      b.classList.toggle('active', b.dataset.blood === key);
    });
    document.querySelectorAll('.tube-layer').forEach((l) => {
      const match =
        l.dataset.blood === key ||
        (key === 'thrombocytes' && l.dataset.blood === 'leukocytes');
      l.classList.toggle('active', match);
    });

    const microEl = document.getElementById('bloodMicroscopeSvg');
    const titleEl = document.getElementById('bloodCompTitle');
    const normEl = document.getElementById('bloodNormBadge');
    const descEl = document.getElementById('bloodCompDesc');
    const factsEl = document.getElementById('bloodFactsList');

    if (microEl) microEl.innerHTML = item.svg;
    if (titleEl) titleEl.textContent = item.title;
    if (normEl) normEl.textContent = item.norm;
    if (descEl) descEl.textContent = item.desc;
    if (factsEl) factsEl.innerHTML = item.facts.map((f) => `<li>${f}</li>`).join('');
  }

  document.querySelectorAll('[data-blood]').forEach((el) => {
    el.addEventListener('click', () => selectBloodComponent(el.dataset.blood));
  });

  selectBloodComponent('plasma');
})();
