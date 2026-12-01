/**
 * 1-МОДУЛЬ: Жүрек циклінің медициналық-анатомиялық симуляциясы + ЭКГ + Өткізгіш жүйе
 * 2-МОДУЛЬ: Жүректің интерактивті анатомиялық картасы (10 кликабельді аймақ)
 */
window.CardioState = {
  bpm: 72,
  cycleProgress: 0,
  phaseIndex: 0,
  ventContraction: 0,
  atrialContraction: 0
};

(function () {
  // ================= 1-МОДУЛЬ: ЖҮРЕК ЦИКЛІ =================
  const stageEl = document.getElementById('heartCycleStage');
  const ecgCanvas = document.getElementById('ecgCanvas');
  const bpmSlider = document.getElementById('bpmSlider');
  const bpmReadout = document.getElementById('bpmReadout');
  const bpmBadge = document.getElementById('bpmBadge');
  const cycleDurationReadout = document.getElementById('cycleDurationReadout');
  const bpEstimateReadout = document.getElementById('bpEstimateReadout');
  const toggleAudioBtn = document.getElementById('toggleAudioBtn');
  const audioBtnLabel = document.getElementById('audioBtnLabel');
  const cyclePlayPauseBtn = document.getElementById('cyclePlayPauseBtn');
  const slowMoToggle = document.getElementById('slowMoToggle');
  const ecgWaveReadout = document.getElementById('ecgWaveReadout');

  const currentPhaseIndexEl = document.getElementById('currentPhaseIndex');
  const heartToneBadgeEl = document.getElementById('heartToneBadge');
  const currentPhaseTitleEl = document.getElementById('currentPhaseTitle');
  const currentPhaseDescEl = document.getElementById('currentPhaseDesc');
  const timePhase0El = document.getElementById('timePhase0');
  const timePhase1El = document.getElementById('timePhase1');
  const timePhase2El = document.getElementById('timePhase2');

  const stateTricuspidEl = document.getElementById('stateTricuspid');
  const stateMitralEl = document.getElementById('stateMitral');
  const stateSemilunarEl = document.getElementById('stateSemilunar');

  let bpm = 72;
  let isPlaying = true;
  let slowMo = false;
  let cyclePos = 0; // 0.0 -> 1.0
  let lastFrameTime = performance.now();
  let s1PlayedInCycle = false;
  let s2PlayedInCycle = false;

  const ecgSamples = new Array(220).fill(0);

  const PHASES_DATA = [
    {
      step: '1-кезең / 3 • Систола I',
      tone: 'ЭКГ: P тісшесі • СА түйін импульсі',
      title: 'Жүрекшелердің систоласы',
      desc: 'Синустық түйіннен таралған электр импульсі жүрекшелерді жиырады. Үш жақтаулы және митральды қақпақшалар толық ашылып, қан қарыншаларға белсенді айдалады.'
    },
    {
      step: '2-кезең / 3 • Систола II',
      tone: 'І тон («ЛУБ») • Жақтаулы жабылды',
      title: 'Қарыншалардың систоласы',
      desc: 'Қалың миокард күшпен жиырылады, хордалар керіліп жақтаулы қақпақшаларды жабады (І тон). Жарты ай тәрізді қақпақшалар ашылып, қан қолқа мен өкпе сабауына серпіледі.'
    },
    {
      step: '3-кезең / 3 • Жалпы үзіліс',
      tone: 'ІІ тон («ДУБ») • Жарты ай жабылды',
      title: 'Жалпы диастола (босаңсу)',
      desc: 'Қан қысымы төмендеп, жарты ай тәрізді қақпақшалар жабылады (ІІ тон). Жүрек бұлшықеті тынығып, қуыс веналар мен өкпе веналарынан қан камераларға еркін толады.'
    }
  ];

  // Медициналық атлас деңгейіндегі анатомиялық жүрек қимасы (viewBox 640x490)
  // Шығаберіс арналары (RV -> Өкпе сабауы, LV -> Қолқа) үздіксіз жалғасады;
  // барлық жазулар шеткі жиекке жіңішке нұсқағыш сызықтармен шығарылған.
  function buildHeartCycleSVG() {
    if (!stageEl) return;
    stageEl.innerHTML = `
      <svg viewBox="0 0 640 490" role="img" aria-label="Адам жүрегінің анатомиялық қимасы">
        <defs>
          <!-- Бұлшықет кесіндісіне арналған микро-талшықты текстура -->
          <pattern id="muscleGrain" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(28)">
            <line x1="0" y1="0" x2="0" y2="10" stroke="#9F1239" stroke-width="1.2" opacity="0.16"/>
            <line x1="5" y1="0" x2="5" y2="10" stroke="#FFE4E6" stroke-width="0.9" opacity="0.14"/>
          </pattern>

          <!-- Сыртқы миокард және эпикард -->
          <linearGradient id="epicardGrad" x1="18%" y1="8%" x2="82%" y2="94%">
            <stop offset="0%" stop-color="#E11D48"/>
            <stop offset="45%" stop-color="#BE123C"/>
            <stop offset="85%" stop-color="#9F1239"/>
            <stop offset="100%" stop-color="#70102A"/>
          </linearGradient>

          <!-- Кесілген миокард қабырғасы -->
          <linearGradient id="myoWallGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#FB7185"/>
            <stop offset="50%" stop-color="#F43F5E"/>
            <stop offset="100%" stop-color="#BE123C"/>
          </linearGradient>

          <!-- Веналық қан тамырлары (көлемді цилиндр) -->
          <linearGradient id="venaVesselGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stop-color="#1E3A8A"/>
            <stop offset="32%" stop-color="#3B82F6"/>
            <stop offset="68%" stop-color="#2563EB"/>
            <stop offset="100%" stop-color="#172554"/>
          </linearGradient>
          <linearGradient id="pulmTrunkGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stop-color="#3B82F6"/>
            <stop offset="52%" stop-color="#2563EB"/>
            <stop offset="100%" stop-color="#1E3A8A"/>
          </linearGradient>

          <!-- Артериялық тамырлар (қолқа және өкпе веналары) -->
          <linearGradient id="aortaVesselGrad" x1="0%" y1="0%" x2="100%" y2="20%">
            <stop offset="0%" stop-color="#9F1239"/>
            <stop offset="35%" stop-color="#FB7185"/>
            <stop offset="70%" stop-color="#E11D48"/>
            <stop offset="100%" stop-color="#881337"/>
          </linearGradient>
          <linearGradient id="pulmVeinGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stop-color="#FB7185"/>
            <stop offset="55%" stop-color="#E11D48"/>
            <stop offset="100%" stop-color="#9F1239"/>
          </linearGradient>

          <!-- Камера қуыстарының терең қан реңктері -->
          <radialGradient id="raCavity" cx="46%" cy="46%" r="62%">
            <stop offset="0%" stop-color="#2563EB"/>
            <stop offset="68%" stop-color="#1D4ED8"/>
            <stop offset="100%" stop-color="#172554"/>
          </radialGradient>
          <radialGradient id="rvCavity" cx="50%" cy="42%" r="68%">
            <stop offset="0%" stop-color="#1D4ED8"/>
            <stop offset="70%" stop-color="#1E3A8A"/>
            <stop offset="100%" stop-color="#0F172A"/>
          </radialGradient>
          <radialGradient id="laCavity" cx="50%" cy="46%" r="62%">
            <stop offset="0%" stop-color="#E11D48"/>
            <stop offset="70%" stop-color="#9F1239"/>
            <stop offset="100%" stop-color="#4C0519"/>
          </radialGradient>
          <radialGradient id="lvCavity" cx="48%" cy="44%" r="68%">
            <stop offset="0%" stop-color="#BE123C"/>
            <stop offset="68%" stop-color="#881337"/>
            <stop offset="100%" stop-color="#3B0414"/>
          </radialGradient>

          <!-- Дәнекер тінді қақпақша жақтаулары -->
          <linearGradient id="valveLeafletGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stop-color="#FFFFFF"/>
            <stop offset="70%" stop-color="#F1F5F9"/>
            <stop offset="100%" stop-color="#CBD5E1"/>
          </linearGradient>

          <filter id="heartDepthShadow" x="-12%" y="-12%" width="124%" height="128%">
            <feDropShadow dx="0" dy="10" stdDeviation="11" flood-color="#0F172A" flood-opacity="0.18"/>
          </filter>
          <filter id="nodeGlow" x="-80%" y="-80%" width="260%" height="260%">
            <feGaussianBlur stdDeviation="3.5" result="blur"/>
            <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
          </filter>
        </defs>

        <!-- Жоғарғы бөлік белгілері (тамырлармен соқтығыспайтын таза жиекте) -->
        <rect x="14" y="8" width="214" height="24" rx="12" fill="#EFF6FF" stroke="#BFDBFE"/>
        <text x="121" y="24" text-anchor="middle" fill="#1D4ED8" font-size="11" font-weight="800">ОҢ ЖАҚ БӨЛІК • Веналық (CO₂)</text>

        <rect x="406" y="8" width="220" height="24" rx="12" fill="#FFF1F2" stroke="#FECDD3"/>
        <text x="516" y="24" text-anchor="middle" fill="#BE123C" font-size="11" font-weight="800">СОЛ ЖАҚ БӨЛІК • Артериялық (O₂)</text>

        <g filter="url(#heartDepthShadow)">
          <!-- 1-ҚАБАТ: АРТҚЫ ТАМЫРЛАР (Төменгі қолқа, Жоғарғы/Төменгі қуыс вена, Өкпе веналары) -->
          <!-- Кеуде қолқасы (жүрек артынан төмен түседі) -->
          <path d="M316 200 C320 280, 318 370, 314 456 C326 462, 342 462, 352 456 C356 370, 356 280, 352 200 Z"
                fill="url(#aortaVesselGrad)" opacity="0.92"/>
          <ellipse cx="333" cy="456" rx="19" ry="5.5" fill="#4C0519"/>

          <!-- Жоғарғы қуыс вена (иық-бас тармақтарымен табиғи иілген) -->
          <path d="M214 64 C216 96, 218 138, 222 184 L256 184 C254 138, 252 96, 254 64 Z"
                fill="url(#venaVesselGrad)" stroke="#1E3A8A" stroke-width="1.4"/>
          <path d="M216 68 C210 52, 198 42, 186 38 L198 28 C214 35, 226 48, 234 66 Z" fill="url(#venaVesselGrad)"/>
          <path d="M252 68 C258 52, 266 42, 276 38 L266 28 C252 35, 242 48, 234 66 Z" fill="url(#venaVesselGrad)"/>
          <ellipse cx="192" cy="33" rx="8" ry="4" transform="rotate(-38 192 33)" fill="#0F172A"/>
          <ellipse cx="271" cy="33" rx="7.5" ry="4" transform="rotate(38 271 33)" fill="#0F172A"/>

          <!-- Төменгі қуыс вена -->
          <path d="M218 320 C216 368, 215 415, 214 454 C226 460, 242 460, 252 454 C252 415, 252 368, 250 320 Z"
                fill="url(#venaVesselGrad)" stroke="#1E3A8A" stroke-width="1.4"/>
          <ellipse cx="233" cy="454" rx="19" ry="5.5" fill="#0F172A"/>

          <!-- Оң жақ өкпе веналары (жүректің артқы жағынан сол жүрекшеге қарай өтеді) -->
          <path d="M168 176 C188 180, 206 186, 222 190 L220 205 C204 201, 186 196, 166 192 Z" fill="url(#pulmVeinGrad)"/>
          <path d="M162 204 C184 206, 204 210, 220 212 L218 226 C202 224, 182 220, 160 218 Z" fill="url(#pulmVeinGrad)"/>
          <ellipse cx="167" cy="184" rx="4" ry="8" transform="rotate(10 167 184)" fill="#4C0519"/>
          <ellipse cx="161" cy="211" rx="4" ry="7.5" transform="rotate(6 161 211)" fill="#4C0519"/>

          <!-- Сол жақ өкпе веналары (иіліп сол жүрекшеге кіреді) -->
          <path d="M416 174 C442 168, 466 162, 488 156 L492 172 C470 178, 444 184, 418 190 Z"
                fill="url(#pulmVeinGrad)" stroke="#881337" stroke-width="1.2"/>
          <path d="M420 202 C446 200, 470 198, 494 196 L495 212 C472 214, 448 216, 420 218 Z"
                fill="url(#pulmVeinGrad)" stroke="#881337" stroke-width="1.2"/>
          <ellipse cx="490" cy="164" rx="4" ry="8" transform="rotate(-14 490 164)" fill="#4C0519"/>
          <ellipse cx="494" cy="204" rx="4" ry="8" transform="rotate(-4 494 204)" fill="#4C0519"/>

          <!-- 2-ҚАБАТ: ЖҮРЕК ДЕНЕСІ ЖӘНЕ ШЫҒАБЕРІС МАГИСТРАЛЬДАРЫ -->
          <g id="svgMyocardGroup" style="transform-origin: 325px 295px;">
            <!-- ҚОЛҚА ДОҒАСЫ + 3 МАГИСТРАЛЬДЫ ТАРМАҚ (иілген органикалық пішін) -->
            <g id="svgAortaGroup" style="transform-origin: 335px 170px;">
              <!-- Иық-бас сабауы, сол ұйқы, сол бұғанаасты артериялары -->
              <path d="M308 100 C306 76, 300 58, 294 46 L310 42 C317 56, 322 76, 324 98 Z"
                    fill="url(#aortaVesselGrad)" stroke="#881337" stroke-width="1.1"/>
              <path d="M332 95 C332 72, 331 54, 330 40 L345 40 C346 54, 347 72, 347 95 Z"
                    fill="url(#aortaVesselGrad)" stroke="#881337" stroke-width="1.1"/>
              <path d="M356 102 C360 80, 366 62, 374 48 L388 53 C380 68, 375 84, 370 106 Z"
                    fill="url(#aortaVesselGrad)" stroke="#881337" stroke-width="1.1"/>
              <ellipse cx="302" cy="44" rx="8" ry="3.5" transform="rotate(-15 302 44)" fill="#4C0519"/>
              <ellipse cx="337.5" cy="40" rx="7.5" ry="3.2" fill="#4C0519"/>
              <ellipse cx="381" cy="50.5" rx="7.5" ry="3.5" transform="rotate(20 381 50.5)" fill="#4C0519"/>

              <!-- Қолқаның жоғарлаған бөлігі мен доғасы -->
              <path d="M294 218 C288 158, 286 92, 340 92 C394 92, 404 136, 396 184 L366 182 C370 144, 362 124, 340 124 C320 124, 322 162, 328 218 Z"
                    fill="url(#aortaVesselGrad)" stroke="#881337" stroke-width="1.8"/>
            </g>

            <!-- СЫРТҚЫ ЭПИКАРД ЖӘНЕ МИОКАРД КОНТУРЫ (Нағыз жүректің асимметриялы анатомиялық силуэті) -->
            <path d="M204 176
                     C176 208, 174 268, 198 320
                     C222 374, 294 424, 382 446
                     C418 455, 444 438, 452 400
                     C466 334, 464 252, 434 192
                     C412 152, 376 154, 348 168
                     C314 148, 236 144, 204 176 Z"
                  fill="url(#epicardGrad)" stroke="#70102A" stroke-width="2.4"/>

            <!-- Кесілген бұлшықет қабырғасы + талшықты текстура -->
            <path d="M208 180
                     C184 210, 182 266, 205 316
                     C228 366, 296 414, 378 435
                     C410 443, 434 428, 441 394
                     C454 330, 452 254, 424 198
                     C404 162, 374 164, 348 176
                     C314 158, 240 154, 208 180 Z"
                  fill="url(#myoWallGrad)"/>
            <path d="M208 180
                     C184 210, 182 266, 205 316
                     C228 366, 296 414, 378 435
                     C410 443, 434 428, 441 394
                     C454 330, 452 254, 424 198
                     C404 162, 374 164, 348 176
                     C314 158, 240 154, 208 180 Z"
                  fill="url(#muscleGrain)"/>

            <!-- 4 КАМЕРА ЖӘНЕ ҮЗДІКСІЗ ШЫҒАБЕРІС АРНАЛАРЫ -->
            <!-- А. Оң жүрекше (ішінде жоғарғы/төменгі вена саңылаулары және тарақша бұлшықеттер) -->
            <g id="svgRightAtrium" style="transform-origin: 232px 214px;">
              <path d="M210 178 C190 198, 192 238, 222 250 L272 246 C276 210, 266 178, 236 172 Z"
                    fill="url(#raCavity)" stroke="#93C5FD" stroke-width="1.3"/>
              <!-- Тәждік синус және қуыс вена саңылаулары -->
              <ellipse cx="238" cy="182" rx="12" ry="5" fill="#0F172A" opacity="0.62"/>
              <ellipse cx="232" cy="242" rx="10" ry="4" fill="#0F172A" opacity="0.52"/>
              <circle cx="254" cy="224" r="4.5" fill="#0F172A" opacity="0.65"/>
            </g>

            <!-- Ә. Сол жүрекше (өкпе веналарының саңылауларымен) -->
            <g id="svgLeftAtrium" style="transform-origin: 396px 206px;">
              <path d="M360 184 C384 166, 426 178, 426 222 C424 240, 404 246, 366 242 Z"
                    fill="url(#laCavity)" stroke="#FDA4AF" stroke-width="1.3"/>
              <circle cx="410" cy="196" r="4.5" fill="#3B0414" opacity="0.7"/>
              <circle cx="412" cy="215" r="4.5" fill="#3B0414" opacity="0.7"/>
            </g>

            <!-- Б. Сол қарынша + Қолқаға үздіксіз шығаберіс арнасы (LVOT) -->
            <g id="svgLeftVentricle" style="transform-origin: 374px 322px;">
              <path d="M326 222 C328 242, 336 254, 340 278 C342 332, 356 392, 394 402 C416 404, 424 354, 412 256 L362 254 L344 220 Z"
                    fill="url(#lvCavity)" stroke="#FDA4AF" stroke-width="1.5"/>
              <!-- Сол қарынша қабырғасындағы трабекулалар мен бүртікше бұлшықеттері -->
              <path d="M348 340 C354 318, 368 320, 372 356 L354 380 Z" fill="#FB7185" opacity="0.82"/>
              <path d="M388 378 C392 328, 404 328, 410 364 Z" fill="#FB7185" opacity="0.86"/>
              <path d="M406 276 Q398 294 410 310 M408 316 Q400 332 408 348" fill="none" stroke="#FDA4AF" stroke-width="2" opacity="0.45"/>
            </g>

            <!-- В. Оң қарынша + Өкпе сабауына үздіксіз конустық шығаберіс (Infundibulum) -->
            <g id="svgRightVentricle" style="transform-origin: 262px 318px;">
              <path d="M214 260 C206 306, 236 356, 314 388 C320 354, 316 294, 304 248 L294 208 L266 212 L268 258 Z"
                    fill="url(#rvCavity)" stroke="#93C5FD" stroke-width="1.4"/>
              <!-- Оң қарыншаның трабекулалары мен бүртікше бұлшықеті -->
              <path d="M220 318 C228 302, 240 306, 244 334 L228 344 Z" fill="#FB7185" opacity="0.78"/>
              <path d="M268 358 C274 334, 286 336, 290 366 Z" fill="#FB7185" opacity="0.82"/>
              <path d="M214 278 Q226 286 216 300 M236 346 Q252 342 260 362" fill="none" stroke="#93C5FD" stroke-width="1.8" opacity="0.38"/>
            </g>

            <!-- Қолқаның жарты ай тәрізді қақпақшасы (LVOT пен Қолқа шекарасында орналасқан!) -->
            <g id="valveAortaL" style="transform-origin: 318px 220px;">
              <path d="M318 220 Q328 214 336 220 Q328 226 318 220 Z" fill="#FEF08A" stroke="#D97706" stroke-width="1"/>
            </g>
            <g id="valveAortaR" style="transform-origin: 350px 220px;">
              <path d="M350 220 Q340 214 336 220 Q342 226 350 220 Z" fill="#FEF08A" stroke="#D97706" stroke-width="1"/>
            </g>

            <!-- ӨКПЕ АРТЕРИЯСЫ / ӨКПЕ САБАУЫ (Оң қарынша конусынан шығып, қолқа алдынан айқасып екі өкпеге айырылады) -->
            <g id="svgPulmTrunkGroup" style="transform-origin: 280px 185px;">
              <!-- Сол жақ (оң өкпеге) артқы тармақ -->
              <path d="M264 134 C236 130, 206 126, 178 122 L174 142 C202 146, 232 150, 264 152 Z"
                    fill="url(#pulmTrunkGrad)" stroke="#1E3A8A" stroke-width="1.4"/>
              <ellipse cx="176" cy="132" rx="4" ry="10" transform="rotate(8 176 132)" fill="#0F172A"/>

              <!-- Негізгі өкпе сабауы + оң тармақ (сол өкпеге) -->
              <path d="M266 212 C264 166, 266 124, 314 118 C348 114, 384 118, 412 122 L408 144 C382 140, 348 138, 322 142 C298 145, 296 174, 298 210 Z"
                    fill="url(#pulmTrunkGrad)" stroke="#1E3A8A" stroke-width="1.8"/>
              <ellipse cx="410" cy="133" rx="4.5" ry="11" transform="rotate(8 410 133)" fill="#0F172A"/>
            </g>

            <!-- Өкпе артериясының жарты ай тәрізді қақпақшасы (оң қарынша мен өкпе сабауының түйісуінде) -->
            <g id="valvePulmL" style="transform-origin: 266px 212px;">
              <path d="M266 212 Q274 206 282 212 Q274 218 266 212 Z" fill="#FEF08A" stroke="#D97706" stroke-width="1"/>
            </g>
            <g id="valvePulmR" style="transform-origin: 298px 212px;">
              <path d="M298 212 Q290 206 282 212 Q290 218 298 212 Z" fill="#FEF08A" stroke="#D97706" stroke-width="1"/>
            </g>

            <!-- ҚАРЫНШААРАЛЫҚ ҚАЛЫҢ ПЕРДЕ -->
            <path d="M304 248 C314 246, 326 248, 336 254 C342 326, 356 388, 380 416 C354 408, 332 398, 314 388 C318 344, 312 292, 304 248 Z"
                  fill="url(#myoWallGrad)" stroke="#9F1239" stroke-width="1.3"/>

            <!-- ӨТКІЗГІШ ЖҮЙЕ (СА түйін, АВ түйін, Гис шоғыры, Пуркинье талшықтары) -->
            <g id="conductionSystemGroup" opacity="0.45">
              <circle id="saNodeGlow" cx="212" cy="186" r="5" fill="#FDE047" filter="url(#nodeGlow)"/>
              <path d="M212 186 Q240 202 268 242" fill="none" stroke="#FEF08A" stroke-width="1.8" stroke-dasharray="3.5 3"/>
              <circle id="avNodeGlow" cx="270" cy="244" r="4.5" fill="#FDE047" filter="url(#nodeGlow)"/>
              <path d="M270 244 L318 262 L328 374 M318 262 L292 362 M328 374 Q366 408 408 408 Q434 374 434 294"
                    fill="none" stroke="#FDE047" stroke-width="2" stroke-linecap="round"/>
            </g>

            <!-- СІҢІРЛІ ЖІПШЕЛЕР (CHORDAE TENDINEAE) ЖӘНЕ ЖАҚТАУЛЫ ҚАҚПАҚШАЛАР -->
            <g id="chordaeTri" stroke="#E2E8F0" stroke-width="1.15" opacity="0.86">
              <line x1="234" y1="258" x2="232" y2="310"/>
              <line x1="244" y1="260" x2="236" y2="312"/>
              <line x1="256" y1="260" x2="278" y2="338"/>
              <line x1="266" y1="258" x2="282" y2="340"/>
            </g>
            <g id="valveTriLeft" style="transform-origin: 218px 250px;">
              <path d="M218 250 Q234 246 248 255 Q234 261 218 254 Z" fill="url(#valveLeafletGrad)" stroke="#94A3B8" stroke-width="1"/>
            </g>
            <g id="valveTriRight" style="transform-origin: 274px 249px;">
              <path d="M274 249 Q260 246 248 255 Q261 261 274 254 Z" fill="url(#valveLeafletGrad)" stroke="#94A3B8" stroke-width="1"/>
            </g>

            <g id="chordaeMit" stroke="#F1F5F9" stroke-width="1.2" opacity="0.88">
              <line x1="376" y1="258" x2="360" y2="324"/>
              <line x1="384" y1="260" x2="364" y2="326"/>
              <line x1="398" y1="260" x2="398" y2="332"/>
              <line x1="406" y1="258" x2="402" y2="334"/>
            </g>
            <g id="valveMitLeft" style="transform-origin: 362px 250px;">
              <path d="M362 250 Q376 246 390 255 Q376 261 362 254 Z" fill="url(#valveLeafletGrad)" stroke="#94A3B8" stroke-width="1"/>
            </g>
            <g id="valveMitRight" style="transform-origin: 416px 250px;">
              <path d="M416 250 Q402 246 390 255 Q404 261 416 254 Z" fill="url(#valveLeafletGrad)" stroke="#94A3B8" stroke-width="1"/>
            </g>
          </g>

          <!-- Қозғалатын қан бөлшектері (Эритроциттер) -->
          <g id="intraHeartParticles"></g>
        </g>

        <!-- СЫРТҚЫ ТАЗА АНАТОМИЯЛЫҚ БЕЛГІЛЕР ЖӘНЕ НҰСҚАҒЫШ СЫЗЫҚТАР (0% ҚАБАТТАСУ) -->
        <g font-size="10.5" font-weight="700" font-family="Inter, sans-serif">
          <!-- Сол жақ жиек (Оң жүрек бөлігі) -->
          <line x1="146" y1="74" x2="216" y2="74" stroke="#2563EB" stroke-width="1.2" stroke-dasharray="2 2"/>
          <circle cx="216" cy="74" r="2.8" fill="#2563EB"/>
          <text x="140" y="78" text-anchor="end" fill="#1E40AF">Жоғарғы қуыс вена</text>

          <line x1="146" y1="204" x2="205" y2="204" stroke="#2563EB" stroke-width="1.2" stroke-dasharray="2 2"/>
          <circle cx="205" cy="204" r="2.8" fill="#2563EB"/>
          <text x="140" y="208" text-anchor="end" fill="#1E40AF">Оң жүрекше</text>

          <line x1="146" y1="254" x2="220" y2="254" stroke="#475569" stroke-width="1.2" stroke-dasharray="2 2"/>
          <circle cx="220" cy="254" r="2.8" fill="#475569"/>
          <text x="140" y="258" text-anchor="end" fill="#334155">Үш жақтаулы қақпақша</text>

          <line x1="146" y1="316" x2="222" y2="316" stroke="#2563EB" stroke-width="1.2" stroke-dasharray="2 2"/>
          <circle cx="222" cy="316" r="2.8" fill="#2563EB"/>
          <text x="140" y="320" text-anchor="end" fill="#1E40AF">Оң қарынша</text>

          <line x1="146" y1="412" x2="216" y2="412" stroke="#2563EB" stroke-width="1.2" stroke-dasharray="2 2"/>
          <circle cx="216" cy="412" r="2.8" fill="#2563EB"/>
          <text x="140" y="416" text-anchor="end" fill="#1E40AF">Төменгі қуыс вена</text>

          <!-- Оң жақ жиек (Сол жүрек бөлігі және магистральдар) -->
          <line x1="382" y1="98" x2="492" y2="78" stroke="#E11D48" stroke-width="1.2" stroke-dasharray="2 2"/>
          <circle cx="382" cy="98" r="2.8" fill="#E11D48"/>
          <text x="498" y="82" text-anchor="start" fill="#BE123C">Қолқа доғасы (Аорта)</text>

          <line x1="410" y1="133" x2="492" y2="124" stroke="#2563EB" stroke-width="1.2" stroke-dasharray="2 2"/>
          <circle cx="410" cy="133" r="2.8" fill="#2563EB"/>
          <text x="498" y="128" text-anchor="start" fill="#1E40AF">Өкпе артериясы</text>

          <line x1="484" y1="172" x2="492" y2="172" stroke="#E11D48" stroke-width="1.2" stroke-dasharray="2 2"/>
          <circle cx="484" cy="172" r="2.8" fill="#E11D48"/>
          <text x="498" y="176" text-anchor="start" fill="#BE123C">Өкпе веналары (4)</text>

          <line x1="416" y1="224" x2="492" y2="224" stroke="#E11D48" stroke-width="1.2" stroke-dasharray="2 2"/>
          <circle cx="416" cy="224" r="2.8" fill="#E11D48"/>
          <text x="498" y="228" text-anchor="start" fill="#BE123C">Сол жүрекше</text>

          <line x1="412" y1="256" x2="492" y2="272" stroke="#475569" stroke-width="1.2" stroke-dasharray="2 2"/>
          <circle cx="412" cy="256" r="2.8" fill="#475569"/>
          <text x="498" y="276" text-anchor="start" fill="#334155">Митральды қақпақша</text>

          <line x1="406" y1="334" x2="492" y2="334" stroke="#E11D48" stroke-width="1.2" stroke-dasharray="2 2"/>
          <circle cx="406" cy="334" r="2.8" fill="#E11D48"/>
          <text x="498" y="338" text-anchor="start" fill="#BE123C">Сол қарынша</text>

          <line x1="418" y1="432" x2="492" y2="432" stroke="#881337" stroke-width="1.2" stroke-dasharray="2 2"/>
          <circle cx="418" cy="432" r="2.8" fill="#881337"/>
          <text x="498" y="436" text-anchor="start" fill="#881337">Жүрек ұшы (Apex)</text>
        </g>
      </svg>
    `;
  }

  // Ішкі жүрек қан ағынының үздіксіз анатомиялық траекториялары (жаңа 640x490 координаталары бойынша)
  const flowDots = [
    { side: 'venous', offset: 0.0 },
    { side: 'venous', offset: 0.2 },
    { side: 'venous', offset: 0.4 },
    { side: 'venous', offset: 0.6 },
    { side: 'venous', offset: 0.8 },
    { side: 'arterial', offset: 0.1 },
    { side: 'arterial', offset: 0.3 },
    { side: 'arterial', offset: 0.5 },
    { side: 'arterial', offset: 0.7 },
    { side: 'arterial', offset: 0.9 }
  ];

  function qBez(p0, p1, p2, t) {
    const u = 1 - t;
    return {
      x: u * u * p0.x + 2 * u * t * p1.x + t * t * p2.x,
      y: u * u * p0.y + 2 * u * t * p1.y + t * t * p2.y
    };
  }

  function evalIntraPath(side, t) {
    if (side === 'venous') {
      if (t < 0.28) {
        // Жоғарғы қуыс вена -> Оң жүрекше
        return qBez({ x: 235, y: 74 }, { x: 236, y: 145 }, { x: 235, y: 212 }, t / 0.28);
      } else if (t < 0.60) {
        // Оң жүрекше -> Үш жақтаулы қақпақша -> Оң қарынша түбі
        return qBez({ x: 235, y: 212 }, { x: 248, y: 268 }, { x: 266, y: 332 }, (t - 0.28) / 0.32);
      } else {
        // Оң қарынша конусы -> Өкпе қақпақшасы -> Өкпе сабауы
        return qBez({ x: 266, y: 332 }, { x: 282, y: 215 }, { x: 345, y: 130 }, (t - 0.60) / 0.40);
      }
    } else {
      if (t < 0.26) {
        // Өкпе веналары -> Сол жүрекше
        return qBez({ x: 482, y: 168 }, { x: 436, y: 184 }, { x: 394, y: 212 }, t / 0.26);
      } else if (t < 0.58) {
        // Сол жүрекше -> Митральды қақпақша -> Сол қарынша
        return qBez({ x: 394, y: 212 }, { x: 386, y: 282 }, { x: 378, y: 344 }, (t - 0.26) / 0.32);
      } else {
        // Сол қарынша -> LVOT -> Қолқа қақпақшасы -> Қолқа доғасы
        return qBez({ x: 378, y: 344 }, { x: 314, y: 226 }, { x: 342, y: 108 }, (t - 0.58) / 0.42);
      }
    }
  }

  function computeEcgVoltage(p) {
    let v = 0;
    v += 0.22 * Math.exp(-Math.pow((p - 0.08) / 0.028, 2));
    v -= 0.16 * Math.exp(-Math.pow((p - 0.165) / 0.009, 2));
    v += 1.05 * Math.exp(-Math.pow((p - 0.185) / 0.011, 2));
    v -= 0.28 * Math.exp(-Math.pow((p - 0.208) / 0.010, 2));
    v += 0.34 * Math.exp(-Math.pow((p - 0.40) / 0.042, 2));
    return v;
  }

  function renderEcg() {
    if (!ecgCanvas) return;
    const ctx = ecgCanvas.getContext('2d');
    const w = ecgCanvas.width;
    const h = ecgCanvas.height;
    ctx.clearRect(0, 0, w, h);

    ctx.strokeStyle = 'rgba(148, 163, 184, 0.12)';
    ctx.lineWidth = 1;
    for (let x = 0; x < w; x += 20) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
    }
    for (let y = 0; y < h; y += 19) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
    }

    ctx.beginPath();
    ctx.strokeStyle = '#34D399';
    ctx.lineWidth = 2.4;
    const baseY = h * 0.68;
    const amp = h * 0.48;
    for (let i = 0; i < ecgSamples.length; i++) {
      const x = (i / (ecgSamples.length - 1)) * w;
      const y = baseY - ecgSamples[i] * amp;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    const lastY = baseY - ecgSamples[ecgSamples.length - 1] * amp;
    ctx.fillStyle = '#6EE7B7';
    ctx.beginPath();
    ctx.arc(w - 3, lastY, 4, 0, Math.PI * 2);
    ctx.fill();
  }

  function updateTelemetryUI() {
    const cycleSec = 60 / bpm;
    const atrialSec = Math.max(0.06, cycleSec * 0.14);
    const ventSec = Math.max(0.18, cycleSec * 0.36);
    const diastSec = Math.max(0.10, cycleSec - atrialSec - ventSec);

    const sysBp = Math.round(115 + (bpm - 65) * 0.36);
    const diaBp = Math.round(76 + (bpm - 65) * 0.12);

    if (bpmReadout) bpmReadout.textContent = String(bpm);
    if (bpmBadge) bpmBadge.textContent = `${bpm} соққы/мин`;
    if (cycleDurationReadout) cycleDurationReadout.textContent = cycleSec.toFixed(2);
    if (bpEstimateReadout) bpEstimateReadout.textContent = `${sysBp}/${diaBp}`;

    if (timePhase0El) timePhase0El.textContent = `${atrialSec.toFixed(2)} с`;
    if (timePhase1El) timePhase1El.textContent = `${ventSec.toFixed(2)} с`;
    if (timePhase2El) timePhase2El.textContent = `${diastSec.toFixed(2)} с`;
  }

  function setValveBadge(el, isOpen) {
    if (!el) return;
    el.textContent = isOpen ? 'Ашық' : 'Жабық';
    el.className = 'valve-state ' + (isOpen ? 'open' : 'closed');
  }

  function animateHeartCycle(now) {
    const dt = Math.min(0.05, (now - lastFrameTime) / 1000);
    lastFrameTime = now;

    if (isPlaying) {
      const cycleDuration = 60 / bpm;
      const speedFactor = slowMo ? 0.25 : 1.0;
      const prevPos = cyclePos;
      cyclePos = (cyclePos + (dt * speedFactor) / cycleDuration) % 1.0;

      if (cyclePos < prevPos) {
        s1PlayedInCycle = false;
        s2PlayedInCycle = false;
      }

      if (!s1PlayedInCycle && cyclePos >= 0.16) {
        s1PlayedInCycle = true;
        window.HeartAudio.playS1(Math.min(1.3, 0.85 + (bpm - 60) / 240));
      }
      if (!s2PlayedInCycle && cyclePos >= 0.52) {
        s2PlayedInCycle = true;
        window.HeartAudio.playS2(Math.min(1.25, 0.85 + (bpm - 60) / 260));
      }

      ecgSamples.push(computeEcgVoltage(cyclePos));
      ecgSamples.shift();
    }

    let phaseIdx = 2;
    let avOpen = true;
    let semiOpen = false;
    let atrialSqueeze = 0;
    let ventSqueeze = 0;

    if (cyclePos < 0.16) {
      phaseIdx = 0;
      avOpen = true;
      semiOpen = false;
      atrialSqueeze = Math.sin((cyclePos / 0.16) * Math.PI);
      if (ecgWaveReadout) ecgWaveReadout.textContent = 'P тісшесі • СА түйіннен жүрекшеге импульс';
    } else if (cyclePos < 0.52) {
      phaseIdx = 1;
      avOpen = false;
      semiOpen = true;
      ventSqueeze = Math.sin(((cyclePos - 0.16) / 0.36) * Math.PI);
      if (ecgWaveReadout) ecgWaveReadout.textContent = 'QRS–T кешені • Қарынша систоласы';
    } else {
      phaseIdx = 2;
      avOpen = cyclePos > 0.58;
      semiOpen = false;
      if (ecgWaveReadout) ecgWaveReadout.textContent = 'Изосызық • Жалпы диастола (тынығу)';
    }

    window.CardioState.bpm = bpm;
    window.CardioState.cycleProgress = cyclePos;
    window.CardioState.phaseIndex = phaseIdx;
    window.CardioState.ventContraction = ventSqueeze;
    window.CardioState.atrialContraction = atrialSqueeze;

    const ra = document.getElementById('svgRightAtrium');
    const la = document.getElementById('svgLeftAtrium');
    const rv = document.getElementById('svgRightVentricle');
    const lv = document.getElementById('svgLeftVentricle');
    const myo = document.getElementById('svgMyocardGroup');
    const aortaGrp = document.getElementById('svgAortaGroup');
    const pulmGrp = document.getElementById('svgPulmTrunkGroup');
    const condGrp = document.getElementById('conductionSystemGroup');

    if (ra && la && rv && lv && myo) {
      const aScale = 1 - atrialSqueeze * 0.13;
      const vScaleX = 1 - ventSqueeze * 0.13;
      const vScaleY = 1 - ventSqueeze * 0.085;
      ra.style.transform = `scale(${aScale.toFixed(3)})`;
      la.style.transform = `scale(${aScale.toFixed(3)})`;
      rv.style.transform = `scale(${vScaleX.toFixed(3)}, ${vScaleY.toFixed(3)})`;
      lv.style.transform = `scale(${vScaleX.toFixed(3)}, ${vScaleY.toFixed(3)})`;
      myo.style.transform = `scale(${(1 - ventSqueeze * 0.042).toFixed(3)}) rotate(${(-ventSqueeze * 2.0).toFixed(2)}deg)`;
    }

    if (aortaGrp && pulmGrp) {
      aortaGrp.style.transform = `scale(${(1 + ventSqueeze * 0.05).toFixed(3)})`;
      pulmGrp.style.transform = `scale(${(1 + ventSqueeze * 0.042).toFixed(3)})`;
    }

    if (condGrp) {
      const glowLevel = phaseIdx === 0 ? 0.55 + atrialSqueeze * 0.45 : (phaseIdx === 1 ? 0.42 + ventSqueeze * 0.58 : 0.22);
      condGrp.setAttribute('opacity', glowLevel.toFixed(2));
    }

    const avAngle = avOpen ? 46 : 2;
    const semiAngle = semiOpen ? -48 : 0;

    const vTriL = document.getElementById('valveTriLeft');
    const vTriR = document.getElementById('valveTriRight');
    const vMitL = document.getElementById('valveMitLeft');
    const vMitR = document.getElementById('valveMitRight');
    const vPulmL = document.getElementById('valvePulmL');
    const vPulmR = document.getElementById('valvePulmR');
    const vAorL = document.getElementById('valveAortaL');
    const vAorR = document.getElementById('valveAortaR');

    if (vTriL) vTriL.style.transform = `rotate(${avAngle}deg)`;
    if (vTriR) vTriR.style.transform = `rotate(${-avAngle}deg)`;
    if (vMitL) vMitL.style.transform = `rotate(${avAngle}deg)`;
    if (vMitR) vMitR.style.transform = `rotate(${-avAngle}deg)`;

    if (vPulmL) vPulmL.style.transform = `rotate(${semiAngle}deg)`;
    if (vPulmR) vPulmR.style.transform = `rotate(${-semiAngle}deg)`;
    if (vAorL) vAorL.style.transform = `rotate(${semiAngle}deg)`;
    if (vAorR) vAorR.style.transform = `rotate(${-semiAngle}deg)`;

    const particlesGroup = document.getElementById('intraHeartParticles');
    if (particlesGroup) {
      let dotsMarkup = '';
      for (let i = 0; i < flowDots.length; i++) {
        const d = flowDots[i];
        const t = (cyclePos + d.offset) % 1.0;
        const pt = evalIntraPath(d.side, t);
        const ptNext = evalIntraPath(d.side, Math.min(0.999, t + 0.02));
        const angDeg = (Math.atan2(ptNext.y - pt.y, ptNext.x - pt.x) * 180) / Math.PI;
        const fill = d.side === 'venous' ? '#60A5FA' : '#FB7185';
        const inner = d.side === 'venous' ? '#1E3A8A' : '#881337';
        const stroke = d.side === 'venous' ? '#DBEAFE' : '#FFE4E6';
        dotsMarkup += `
          <g transform="translate(${pt.x.toFixed(1)}, ${pt.y.toFixed(1)}) rotate(${angDeg.toFixed(0)})">
            <ellipse cx="0" cy="0" rx="6" ry="4" fill="${fill}" stroke="${stroke}" stroke-width="1"/>
            <ellipse cx="0" cy="0" rx="2.5" ry="1.4" fill="${inner}" opacity="0.72"/>
          </g>`;
      }
      particlesGroup.innerHTML = dotsMarkup;
    }

    const pInfo = PHASES_DATA[phaseIdx];
    if (currentPhaseIndexEl) currentPhaseIndexEl.textContent = pInfo.step;
    if (heartToneBadgeEl) heartToneBadgeEl.textContent = pInfo.tone;
    if (currentPhaseTitleEl) currentPhaseTitleEl.textContent = pInfo.title;
    if (currentPhaseDescEl) currentPhaseDescEl.textContent = pInfo.desc;

    document.querySelectorAll('#phaseTimeline .phase-seg').forEach((seg, idx) => {
      seg.classList.toggle('active', idx === phaseIdx);
    });

    setValveBadge(stateTricuspidEl, avOpen);
    setValveBadge(stateMitralEl, avOpen);
    setValveBadge(stateSemilunarEl, semiOpen);

    renderEcg();
    requestAnimationFrame(animateHeartCycle);
  }

  if (bpmSlider) {
    bpmSlider.addEventListener('input', (e) => {
      bpm = Number(e.target.value);
      document.querySelectorAll('.preset-chips .chip').forEach((c) => {
        c.classList.toggle('active', Number(c.dataset.bpm) === bpm);
      });
      updateTelemetryUI();
    });
  }

  document.querySelectorAll('.preset-chips .chip').forEach((chip) => {
    chip.addEventListener('click', () => {
      bpm = Number(chip.dataset.bpm);
      if (bpmSlider) bpmSlider.value = String(bpm);
      document.querySelectorAll('.preset-chips .chip').forEach((c) => c.classList.remove('active'));
      chip.classList.add('active');
      updateTelemetryUI();
    });
  });

  if (toggleAudioBtn) {
    toggleAudioBtn.addEventListener('click', () => {
      const on = window.HeartAudio.toggle();
      toggleAudioBtn.classList.toggle('playing', on);
      if (audioBtnLabel) {
        audioBtnLabel.textContent = on ? 'Жүрек дыбысы қосулы (Сөндіру)' : 'Жүрек соғысын тыңдау';
      }
    });
  }

  if (cyclePlayPauseBtn) {
    cyclePlayPauseBtn.addEventListener('click', () => {
      isPlaying = !isPlaying;
      cyclePlayPauseBtn.textContent = isPlaying ? 'Кідірту' : 'Жалғастыру';
    });
  }

  if (slowMoToggle) {
    slowMoToggle.addEventListener('change', (e) => {
      slowMo = e.target.checked;
    });
  }

  buildHeartCycleSVG();
  updateTelemetryUI();
  requestAnimationFrame(animateHeartCycle);

  // ================= 2-МОДУЛЬ: ИНТЕРАКТИВТІ АНАТОМИЯЛЫҚ СХЕМА =================
  const ANATOMY_ITEMS = [
    {
      id: 'right_atrium',
      num: 1,
      category: 'chambers',
      title: 'Оң жүрекше',
      latin: 'Atrium dextrum',
      blood: 'venous',
      bloodLabel: 'Веналық қан (CO₂-ге бай)',
      x: 228, y: 210,
      desc: 'Дененің барлық мүшелерінен жоғарғы және төменгі қуыс веналар арқылы келетін веналық қанды қабылдайтын камера. Оның қабырғасында жүрек ырғағын басқаратын синоатриалды түйін (табиғи пейсмейкер) орналасқан.',
      func: 'Веналық қанды қабылдап, үш жақтаулы қақпақша арқылы оң қарыншаға бағыттайды.',
      pressure: 'Қабырға қалыңдығы: 2–3 мм • Қысымы: 2–8 мм с.б.',
      flow: 'Қуыс веналар → Оң жүрекше → Үш жақтаулы қақпақша → Оң қарынша'
    },
    {
      id: 'right_ventricle',
      num: 2,
      category: 'chambers',
      title: 'Оң қарынша',
      latin: 'Ventriculus dexter',
      blood: 'venous',
      bloodLabel: 'Веналық қан (CO₂-ге бай)',
      x: 264, y: 318,
      desc: 'Кіші (өкпелік) қан айналым шеңберін бастайтын төменгі оң жақ камера. Қанды тек жақын орналасқан өкпеге айдайтындықтан, оның бұлшықет қабаты сол қарыншаға қарағанда 3 есе жұқа.',
      func: 'Веналық қанды өкпе артериясы арқылы өкпеге газ алмасу үшін айдайды.',
      pressure: 'Миокард қалыңдығы: 4–5 мм • Систолалық қысымы: ~25 мм с.б.',
      flow: 'Оң жүрекше → Оң қарынша → Өкпе артериясы → Өкпе капиллярлары'
    },
    {
      id: 'left_atrium',
      num: 3,
      category: 'chambers',
      title: 'Сол жүрекше',
      latin: 'Atrium sinistrum',
      blood: 'arterial',
      bloodLabel: 'Артериялық қан (O₂-ге бай)',
      x: 394, y: 206,
      desc: 'Өкпеде оттегімен байытылған таза артериялық қанды 4 өкпе венасы арқылы қабылдайтын жоғарғы сол жақ камера (кіші шеңбер осында аяқталады).',
      func: 'Өкпеден келген артериялық қанды жинап, сол қарыншаға өткізеді.',
      pressure: 'Қабырға қалыңдығы: ~3 мм • Қысымы: 6–12 мм с.б.',
      flow: '4 Өкпе венасы → Сол жүрекше → Митральды қақпақша → Сол қарынша'
    },
    {
      id: 'left_ventricle',
      num: 4,
      category: 'chambers',
      title: 'Сол қарынша',
      latin: 'Ventriculus sinister',
      blood: 'arterial',
      bloodLabel: 'Артериялық қан (O₂-ге бай)',
      x: 382, y: 334,
      desc: 'Жүректің ең қуатты әрі қабырғасы ең қалың камерасы. Үлкен қан айналым шеңберін бастап, қанды бүкіл ағзаға жоғары қысыммен айдап шығарады.',
      func: 'Артериялық қанды қолқаға (аортаға) жоғары қысыммен лақтыру.',
      pressure: 'Миокард қалыңдығы: 11–15 мм • Систолалық қысымы: ~120 мм с.б.',
      flow: 'Сол жүрекше → Сол қарынша → Қолқа қақпақшасы → Қолқа (Аорта)'
    },
    {
      id: 'aorta',
      num: 5,
      category: 'vessels',
      title: 'Қолқа (Аорта)',
      latin: 'Aorta (Arcus aortae)',
      blood: 'arterial',
      bloodLabel: 'Артериялық қан (O₂-ге бай)',
      x: 344, y: 108,
      desc: 'Адам ағзасындағы ең ірі артериялық тамыр (диаметрі ~2.5–3 см). Қабырғасы серпімді талшықтарға өте бай, бұл жүрек жиырылуы кезіндегі қысым толқынын жұмсартып, үздіксіз ағысты қамтамасыз етеді.',
      func: 'Сол қарыншадан шыққан артериялық қанды басқа, қол-аяққа және барлық ішкі мүшелерге таратады.',
      pressure: 'Диаметрі: 25–30 мм • Қысымы: 120/80 мм с.б.',
      flow: 'Сол қарынша → Қолқа → Артериялар → Мүшелер капиллярлары'
    },
    {
      id: 'pulmonary_artery',
      num: 6,
      category: 'vessels',
      title: 'Өкпе артериясы (Өкпе сабауы)',
      latin: 'Truncus pulmonalis',
      blood: 'venous',
      bloodLabel: 'Веналық қан (CO₂-ге бай — ерекше артерия!)',
      x: 282, y: 158,
      desc: 'Оң қарыншадан шығып, оң және сол өкпе артерияларына екіге тармақталатын ірі тамыр. Артерия деп аталғанымен (себебі жүректен шығады), ішімен веналық қан ағады!',
      func: 'Көмірқышқыл газына бай веналық қанды өкпе альвеолаларына жеткізу.',
      pressure: 'Қысымы: 25/10 мм с.б. • Кіші шеңбердің бастапқы тамыры',
      flow: 'Оң қарынша → Өкпе артериясы → Оң және сол өкпе'
    },
    {
      id: 'vena_cava',
      num: 7,
      category: 'vessels',
      title: 'Жоғарғы және төменгі қуыс веналар',
      latin: 'Vena cava superior et inferior',
      blood: 'venous',
      bloodLabel: 'Веналық қан (CO₂-ге бай)',
      x: 235, y: 112,
      desc: 'Үлкен қан айналым шеңберін аяқтайтын екі алып веналық магистраль: жоғарғы қуыс вена бас пен қолдардан, ал төменгі қуыс вена ішкі мүшелер мен аяқтардан веналық қанды жинайды.',
      func: 'Бүкіл денеден веналық қанды оң жүрекшеге қайтару.',
      pressure: 'Қысымы төмен: 2–5 мм с.б. • Диаметрі ~20–24 мм',
      flow: 'Мүшелер веналары → Қуыс веналар → Оң жүрекше'
    },
    {
      id: 'pulmonary_veins',
      num: 8,
      category: 'vessels',
      title: 'Өкпе веналары (4 тамыр)',
      latin: 'Venae pulmonales',
      blood: 'arterial',
      bloodLabel: 'Артериялық қан (O₂-ге бай — ерекше вена!)',
      x: 460, y: 178,
      desc: 'Оң және сол өкпеден екі-екіден шығып, сол жүрекшеге құятын төрт тамыр. Вена деп аталғанымен (себебі жүрекке қарай келеді), ішімен таза артериялық қан ағады.',
      func: 'Өкпеде оттегіге қаныққан қанды сол жүрекшеге жеткізу.',
      pressure: 'Қысымы: 8–10 мм с.б. • Кіші шеңбердің соңғы бөлімі',
      flow: 'Өкпе капиллярлары → 4 Өкпе венасы → Сол жүрекше'
    },
    {
      id: 'tricuspid_valve',
      num: 9,
      category: 'valves',
      title: 'Үш жақтаулы (трикуспидальды) қақпақша',
      latin: 'Valva atrioventricularis dextra',
      blood: 'venous',
      bloodLabel: 'Веналық қан ағынын реттейді',
      x: 248, y: 254,
      desc: 'Оң жүрекше мен оң қарынша арасында орналасқан үш дәнекер тінді жақтаушадан тұратын қақпақша. Сіңірлі жіпшелер (хордалар) оның жүрекшеге қарай қайырылып кетуіне жол бермейді.',
      func: 'Қарынша жиырылғанда қанның оң жүрекшеге кері өтуіне тосқауыл қояды.',
      pressure: 'І жүрек тонын («луб») түзуге қатысады',
      flow: 'Тек бір бағытта өткізеді: Оң жүрекше → Оң қарынша'
    },
    {
      id: 'mitral_semilunar',
      num: 10,
      category: 'valves',
      title: 'Қос жақтаулы (митральды) және жарты ай қақпақшалары',
      latin: 'Valva mitralis et valvae semilunares',
      blood: 'arterial',
      bloodLabel: 'Артериялық бір бағытты клапандар',
      x: 390, y: 254,
      desc: 'Сол жүрекше мен сол қарынша арасында қос жақтаулы (митральды) қақпақша, ал қолқа мен өкпе артериясының шығаберісінде 3 қалташалы жарты ай тәрізді қақпақшалар орналасқан.',
      func: 'Жоғары қысымды систола мен диастола кезінде қанның тек алға қарай қозғалуын қамтамасыз етеді.',
      pressure: 'Митральды — І тонды, жарты ай тәрізді — ІІ тонды түзеді',
      flow: 'Сол жүрекше → Сол қарынша → Қолқа (кері ағын болмайды)'
    }
  ];

  const anatMapEl = document.getElementById('anatomyMapContainer');
  const anatListEl = document.getElementById('anatomyQuickList');
  let selectedAnatId = 'right_atrium';
  let activeAnatFilter = 'all';

  function renderAnatomyMap() {
    if (!anatMapEl) return;
    const hotspotsSvg = ANATOMY_ITEMS.map((item) => {
      const hidden = activeAnatFilter !== 'all' && item.category !== activeAnatFilter;
      if (hidden) return '';
      const isSel = item.id === selectedAnatId;
      const color = item.blood === 'arterial' ? '#E11D48' : '#2563EB';
      return `
        <g class="anat-hotspot" data-id="${item.id}" tabindex="0" role="button" aria-label="${item.title}">
          ${isSel ? `<circle cx="${item.x}" cy="${item.y}" r="21" fill="${color}" opacity="0.25"/>` : ''}
          <circle cx="${item.x}" cy="${item.y}" r="${isSel ? 14.5 : 12}" fill="${color}" stroke="#FFFFFF" stroke-width="2.5"/>
          <text x="${item.x}" y="${item.y + 4}" text-anchor="middle" fill="#FFFFFF" font-size="11" font-weight="800">${item.num}</text>
        </g>
      `;
    }).join('');

    anatMapEl.innerHTML = `
      <svg viewBox="130 20 390 450" role="img" aria-label="Жүректің интерактивті анатомиялық картасы">
        <defs>
          <linearGradient id="anatMyoGrad" x1="18%" y1="8%" x2="82%" y2="94%">
            <stop offset="0%" stop-color="#FB7185"/>
            <stop offset="60%" stop-color="#F43F5E"/>
            <stop offset="100%" stop-color="#BE123C"/>
          </linearGradient>
          <linearGradient id="anatVenaGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stop-color="#1E3A8A"/>
            <stop offset="45%" stop-color="#3B82F6"/>
            <stop offset="100%" stop-color="#1D4ED8"/>
          </linearGradient>
          <linearGradient id="anatAortaGrad" x1="0%" y1="0%" x2="100%" y2="20%">
            <stop offset="0%" stop-color="#9F1239"/>
            <stop offset="45%" stop-color="#FB7185"/>
            <stop offset="100%" stop-color="#E11D48"/>
          </linearGradient>
        </defs>

        <!-- Қуыс веналар -->
        <g class="anat-zone ${selectedAnatId === 'vena_cava' ? 'selected' : ''}" data-id="vena_cava">
          <path d="M214 64 C216 96, 218 138, 222 184 L256 184 C254 138, 252 96, 254 64 Z" fill="url(#anatVenaGrad)" stroke="#1E3A8A" stroke-width="1.5"/>
          <path d="M216 68 C210 52, 198 42, 186 38 L198 28 C214 35, 226 48, 234 66 Z" fill="url(#anatVenaGrad)"/>
          <path d="M252 68 C258 52, 266 42, 276 38 L266 28 C252 35, 242 48, 234 66 Z" fill="url(#anatVenaGrad)"/>
          <path d="M218 320 C216 368, 215 415, 214 454 C226 460, 242 460, 252 454 C252 415, 252 368, 250 320 Z" fill="url(#anatVenaGrad)" stroke="#1E3A8A" stroke-width="1.5"/>
        </g>

        <!-- Қолқа доғасы + 3 тармақ + төменгі қолқа -->
        <g class="anat-zone ${selectedAnatId === 'aorta' ? 'selected' : ''}" data-id="aorta">
          <path d="M308 100 C306 76, 300 58, 294 46 L310 42 C317 56, 322 76, 324 98 Z M332 95 C332 72, 331 54, 330 40 L345 40 C346 54, 347 72, 347 95 Z M356 102 C360 80, 366 62, 374 48 L388 53 C380 68, 375 84, 370 106 Z" fill="url(#anatAortaGrad)" stroke="#881337" stroke-width="1.1"/>
          <path d="M294 218 C288 158, 286 92, 340 92 C394 92, 404 136, 396 184 L366 182 C370 144, 362 124, 340 124 C320 124, 322 162, 328 218 Z" fill="url(#anatAortaGrad)" stroke="#881337" stroke-width="1.8"/>
          <path d="M316 200 C320 280, 318 370, 314 456 C326 462, 342 462, 352 456 C356 370, 356 280, 352 200 Z" fill="url(#anatAortaGrad)" opacity="0.88"/>
        </g>

        <!-- Өкпе веналары -->
        <g class="anat-zone ${selectedAnatId === 'pulmonary_veins' ? 'selected' : ''}" data-id="pulmonary_veins">
          <path d="M416 174 C442 168, 466 162, 488 156 L492 172 C470 178, 444 184, 418 190 Z M420 202 C446 200, 470 198, 494 196 L495 212 C472 214, 448 216, 420 218 Z" fill="url(#anatAortaGrad)" stroke="#881337" stroke-width="1.3"/>
          <path d="M168 176 C188 180, 206 186, 222 190 L220 205 C204 201, 186 196, 166 192 Z M162 204 C184 206, 204 210, 220 212 L218 226 C202 224, 182 220, 160 218 Z" fill="url(#anatAortaGrad)" opacity="0.85"/>
        </g>

        <!-- Сыртқы миокард денесі -->
        <path d="M204 176 C176 208, 174 268, 198 320 C222 374, 294 424, 382 446 C418 455, 444 438, 452 400 C466 334, 464 252, 434 192 C412 152, 376 154, 348 168 C314 148, 236 144, 204 176 Z"
              fill="url(#anatMyoGrad)" stroke="#881337" stroke-width="2.4"/>

        <!-- 4 Камера -->
        <path class="anat-zone ${selectedAnatId === 'right_atrium' ? 'selected' : ''}" data-id="right_atrium"
              d="M210 178 C190 198, 192 238, 222 250 L272 246 C276 210, 266 178, 236 172 Z"
              fill="#2563EB" opacity="0.92" stroke="#1E3A8A" stroke-width="1.6"/>
        <path class="anat-zone ${selectedAnatId === 'left_atrium' ? 'selected' : ''}" data-id="left_atrium"
              d="M360 184 C384 166, 426 178, 426 222 C424 240, 404 246, 366 242 Z"
              fill="#E11D48" opacity="0.92" stroke="#881337" stroke-width="1.6"/>
        <path class="anat-zone ${selectedAnatId === 'right_ventricle' ? 'selected' : ''}" data-id="right_ventricle"
              d="M214 260 C206 306, 236 356, 314 388 C320 354, 316 294, 304 248 L294 208 L266 212 L268 258 Z"
              fill="#1D4ED8" opacity="0.92" stroke="#1E3A8A" stroke-width="1.6"/>
        <path class="anat-zone ${selectedAnatId === 'left_ventricle' ? 'selected' : ''}" data-id="left_ventricle"
              d="M326 222 C328 242, 336 254, 340 278 C342 332, 356 392, 394 402 C416 404, 424 354, 412 256 L362 254 L344 220 Z"
              fill="#BE123C" opacity="0.94" stroke="#881337" stroke-width="1.6"/>

        <!-- Өкпе артериясы (Оң қарынша конусынан шығып айқасады) -->
        <g class="anat-zone ${selectedAnatId === 'pulmonary_artery' ? 'selected' : ''}" data-id="pulmonary_artery">
          <path d="M264 134 C236 130, 206 126, 178 122 L174 142 C202 146, 232 150, 264 152 Z" fill="url(#anatVenaGrad)" stroke="#1E3A8A" stroke-width="1.4"/>
          <path d="M266 212 C264 166, 266 124, 314 118 C348 114, 384 118, 412 122 L408 144 C382 140, 348 138, 322 142 C298 145, 296 174, 298 210 Z" fill="url(#anatVenaGrad)" stroke="#1E3A8A" stroke-width="1.8"/>
        </g>

        <!-- Перде + хордалар -->
        <path d="M304 248 C314 246, 326 248, 336 254 C342 326, 356 388, 380 416 C354 408, 332 398, 314 388 C318 344, 312 292, 304 248 Z"
              fill="#E11D48" opacity="0.78"/>
        <g stroke="#F8FAFC" stroke-width="1.2" opacity="0.82">
          <line x1="234" y1="258" x2="232" y2="310"/>
          <line x1="260" y1="258" x2="280" y2="338"/>
          <line x1="376" y1="258" x2="360" y2="324"/>
          <line x1="402" y1="258" x2="398" y2="334"/>
        </g>

        <!-- Қақпақшалар -->
        <g class="anat-zone ${selectedAnatId === 'tricuspid_valve' ? 'selected' : ''}" data-id="tricuspid_valve">
          <path d="M218 250 Q234 246 248 255 Q234 261 218 254 Z M274 249 Q260 246 248 255 Q261 261 274 254 Z" fill="#FFFFFF" stroke="#94A3B8" stroke-width="1"/>
        </g>
        <g class="anat-zone ${selectedAnatId === 'mitral_semilunar' ? 'selected' : ''}" data-id="mitral_semilunar">
          <path d="M362 250 Q376 246 390 255 Q376 261 362 254 Z M416 250 Q402 246 390 255 Q404 261 416 254 Z" fill="#FFFFFF" stroke="#94A3B8" stroke-width="1"/>
          <path d="M318 220 Q328 214 336 220 Q328 226 318 220 Z M350 220 Q340 214 336 220 Q342 226 350 220 Z" fill="#FEF08A" stroke="#D97706" stroke-width="1"/>
        </g>

        <!-- Нөмірленген интерактивті маркерлер -->
        ${hotspotsSvg}
      </svg>
    `;

    anatMapEl.querySelectorAll('[data-id]').forEach((el) => {
      el.addEventListener('click', () => selectAnatomyItem(el.getAttribute('data-id')));
    });
  }

  function renderAnatomyQuickList() {
    if (!anatListEl) return;
    anatListEl.innerHTML = ANATOMY_ITEMS.map((item) => {
      const bg = item.blood === 'arterial' ? '#E11D48' : '#2563EB';
      const active = item.id === selectedAnatId ? 'active' : '';
      return `
        <button type="button" class="anat-list-btn ${active}" data-id="${item.id}">
          <span class="anat-num-badge" style="background:${bg}">${item.num}</span>
          <span>${item.title}</span>
        </button>
      `;
    }).join('');

    anatListEl.querySelectorAll('.anat-list-btn').forEach((btn) => {
      btn.addEventListener('click', () => selectAnatomyItem(btn.dataset.id));
    });
  }

  function selectAnatomyItem(id) {
    const item = ANATOMY_ITEMS.find((x) => x.id === id);
    if (!item) return;
    selectedAnatId = id;

    const badge = document.getElementById('anatBloodBadge');
    const latin = document.getElementById('anatLatin');
    const title = document.getElementById('anatTitle');
    const desc = document.getElementById('anatDescription');
    const func = document.getElementById('anatFunction');
    const press = document.getElementById('anatPressure');
    const flow = document.getElementById('anatFlowBox');

    if (badge) {
      badge.textContent = item.bloodLabel;
      badge.className = 'blood-type-badge ' + (item.blood === 'arterial' ? 'arterial' : 'venous');
    }
    if (latin) latin.textContent = item.latin;
    if (title) title.textContent = `${item.num}. ${item.title}`;
    if (desc) desc.textContent = item.desc;
    if (func) func.textContent = item.func;
    if (press) press.textContent = item.pressure;
    if (flow) flow.innerHTML = `<strong>Қан бағыты:</strong> ${item.flow}`;

    renderAnatomyMap();
    renderAnatomyQuickList();
  }

  document.querySelectorAll('[data-anat-filter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeAnatFilter = btn.getAttribute('data-anat-filter');
      document.querySelectorAll('[data-anat-filter]').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      renderAnatomyMap();
    });
  });

  selectAnatomyItem('right_atrium');
})();
