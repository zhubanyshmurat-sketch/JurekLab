/**
 * 3-МОДУЛЬ: Үлкен және кіші қан айналым шеңберлерінің шынайы анатомиялық симуляциясы
 * Адам сұлбасы аясында: Ми (жоғарғы капилляр торы), Оң және Сол өкпе (кеңірдек, бронхтар, альвеола торы),
 * Орталық соғып тұрған 4-камералы анатомиялық жүрек және Ішкі мүшелер/бұлшықет капилляр торы.
 */
(function () {
  const canvas = document.getElementById('circulationCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  const playPauseBtn = document.getElementById('circPlayPauseBtn');
  const speedSlider = document.getElementById('circSpeedSlider');
  const pulmCard = document.getElementById('pulmonaryInfoCard');
  const systCard = document.getElementById('systemicInfoCard');

  let filterMode = 'all'; // 'all' | 'systemic' | 'pulmonary'
  let running = true;
  let speedMult = 1.0;
  let lastT = performance.now();

  const VENOUS_RGB = [37, 99, 235];
  const ARTERIAL_RGB = [225, 29, 72];

  function lerpColor(c1, c2, t) {
    const k = Math.max(0, Math.min(1, t));
    const r = Math.round(c1[0] + (c2[0] - c1[0]) * k);
    const g = Math.round(c1[1] + (c2[1] - c1[1]) * k);
    const b = Math.round(c1[2] + (c2[2] - c1[2]) * k);
    return `rgb(${r}, ${g}, ${b})`;
  }

  function cubicBezier(p0, p1, p2, p3, t) {
    const u = 1 - t;
    const tt = t * t;
    const uu = u * u;
    const uuu = uu * u;
    const ttt = tt * t;
    return {
      x: uuu * p0.x + 3 * uu * t * p1.x + 3 * u * tt * p2.x + ttt * p3.x,
      y: uuu * p0.y + 3 * uu * t * p1.y + 3 * u * tt * p2.y + ttt * p3.y
    };
  }

  function evalMultiCurve(segments, progress) {
    const total = segments.length;
    const scaled = (progress % 1) * total;
    const idx = Math.min(total - 1, Math.floor(scaled));
    const localT = scaled - idx;
    const seg = segments[idx];
    const pt = cubicBezier(seg.p0, seg.p1, seg.p2, seg.p3, localT);
    const ptAhead = cubicBezier(seg.p0, seg.p1, seg.p2, seg.p3, Math.min(1, localT + 0.02));
    const angle = Math.atan2(ptAhead.y - pt.y, ptAhead.x - pt.x);
    const oxy = seg.cStart + (seg.cEnd - seg.cStart) * localT;
    return { x: pt.x, y: pt.y, angle, oxy };
  }

  // ===== АНАТОМИЯЛЫҚ ТРАЕКТОРИЯЛАР (820 x 580) =====
  // Орталық жүрек координатасы шамамен (410, 296)
  // Оң қарынша шығысы: (392, 315) | Оң жүрекше кірісі: (368, 266)
  // Сол қарынша шығысы: (432, 318) | Сол жүрекше кірісі: (450, 266)

  // 1А. Кіші шеңбер — Сол жақ (оң өкпе) ілмегі
  const PULM_RIGHT_LUNG = [
    { p0: { x: 394, y: 312 }, p1: { x: 382, y: 240 }, p2: { x: 320, y: 190 }, p3: { x: 256, y: 196 }, cStart: 0, cEnd: 0 },
    { p0: { x: 256, y: 196 }, p1: { x: 184, y: 204 }, p2: { x: 174, y: 266 }, p3: { x: 256, y: 274 }, cStart: 0, cEnd: 1 },
    { p0: { x: 256, y: 274 }, p1: { x: 324, y: 278 }, p2: { x: 392, y: 254 }, p3: { x: 446, y: 264 }, cStart: 1, cEnd: 1 }
  ];

  // 1Ә. Кіші шеңбер — Оң жақ (сол өкпе) ілмегі
  const PULM_LEFT_LUNG = [
    { p0: { x: 396, y: 312 }, p1: { x: 404, y: 224 }, p2: { x: 486, y: 190 }, p3: { x: 564, y: 196 }, cStart: 0, cEnd: 0 },
    { p0: { x: 564, y: 196 }, p1: { x: 638, y: 204 }, p2: { x: 644, y: 266 }, p3: { x: 564, y: 274 }, cStart: 0, cEnd: 1 },
    { p0: { x: 564, y: 274 }, p1: { x: 512, y: 276 }, p2: { x: 480, y: 266 }, p3: { x: 450, y: 266 }, cStart: 1, cEnd: 1 }
  ];

  // 2А. Үлкен шеңбер — Жоғарғы тармақ (Сол қарынша -> Қолқа -> Ұйқы артериясы -> Ми капиллярлары -> Жоғарғы қуыс вена -> Оң жүрекше)
  const SYST_BRAIN = [
    { p0: { x: 428, y: 314 }, p1: { x: 442, y: 210 }, p2: { x: 472, y: 144 }, p3: { x: 454, y: 74 }, cStart: 1, cEnd: 1 },
    { p0: { x: 454, y: 74 }, p1: { x: 444, y: 36 }, p2: { x: 376, y: 36 }, p3: { x: 364, y: 74 }, cStart: 1, cEnd: 0 },
    { p0: { x: 364, y: 74 }, p1: { x: 350, y: 136 }, p2: { x: 362, y: 208 }, p3: { x: 368, y: 262 }, cStart: 0, cEnd: 0 }
  ];

  // 2Ә. Үлкен шеңбер — Төменгі тармақ (Сол қарынша -> Қолқа доғасы -> Кеуде/Іш қолқасы -> Ішкі мүшелер мен бұлшықет капилляр торы -> Төменгі қуыс вена -> Оң жүрекше)
  const SYST_BODY_RIGHT = [
    { p0: { x: 428, y: 316 }, p1: { x: 458, y: 204 }, p2: { x: 520, y: 298 }, p3: { x: 530, y: 442 }, cStart: 1, cEnd: 1 },
    { p0: { x: 530, y: 442 }, p1: { x: 540, y: 526 }, p2: { x: 280, y: 526 }, p3: { x: 290, y: 442 }, cStart: 1, cEnd: 0 },
    { p0: { x: 290, y: 442 }, p1: { x: 300, y: 362 }, p2: { x: 348, y: 316 }, p3: { x: 368, y: 274 }, cStart: 0, cEnd: 0 }
  ];

  // 2Б. Үлкен шеңбер — Бүйрек/бауыр деңгейіндегі орталық мүшелік тармақ
  const SYST_ORGANS_MID = [
    { p0: { x: 428, y: 316 }, p1: { x: 454, y: 222 }, p2: { x: 492, y: 352 }, p3: { x: 484, y: 432 }, cStart: 1, cEnd: 1 },
    { p0: { x: 484, y: 432 }, p1: { x: 450, y: 472 }, p2: { x: 370, y: 472 }, p3: { x: 336, y: 432 }, cStart: 1, cEnd: 0 },
    { p0: { x: 336, y: 432 }, p1: { x: 330, y: 372 }, p2: { x: 352, y: 318 }, p3: { x: 368, y: 274 }, cStart: 0, cEnd: 0 }
  ];

  // Эритроцит бөлшектері
  const particles = [];
  for (let i = 0; i < 14; i++) particles.push({ circuit: 'pulmonary', path: PULM_RIGHT_LUNG, t: i / 14, speed: 0.14 });
  for (let i = 0; i < 14; i++) particles.push({ circuit: 'pulmonary', path: PULM_LEFT_LUNG, t: (i + 0.5) / 14, speed: 0.14 });
  for (let i = 0; i < 16; i++) particles.push({ circuit: 'systemic', path: SYST_BRAIN, t: i / 16, speed: 0.125 });
  for (let i = 0; i < 24; i++) particles.push({ circuit: 'systemic', path: SYST_BODY_RIGHT, t: i / 24, speed: 0.095 });
  for (let i = 0; i < 14; i++) particles.push({ circuit: 'systemic', path: SYST_ORGANS_MID, t: (i + 0.3) / 14, speed: 0.115 });

  // Адам денесінің нәзік анатомиялық сұлбасы (фон)
  function drawHumanSilhouette() {
    ctx.save();
    ctx.fillStyle = 'rgba(226, 232, 240, 0.35)';
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.38)';
    ctx.lineWidth = 2;

    // Бас пен мойын
    ctx.beginPath();
    ctx.ellipse(410, 72, 54, 60, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Иық пен кеуде/іш контуры
    ctx.beginPath();
    ctx.moveTo(372, 126);
    ctx.quadraticCurveTo(366, 146, 260, 154);
    ctx.quadraticCurveTo(132, 165, 118, 250);
    ctx.lineTo(132, 490);
    ctx.quadraticCurveTo(160, 558, 410, 562);
    ctx.quadraticCurveTo(660, 558, 688, 490);
    ctx.lineTo(702, 250);
    ctx.quadraticCurveTo(688, 165, 560, 154);
    ctx.quadraticCurveTo(454, 146, 448, 126);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // Анатомиялық Ми (бас ішінде)
  function drawBrainOrgan(alpha) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(410, 62);

    // Ми сыңарлары (бүйірлік қатпарларымен)
    const grad = ctx.createRadialGradient(-8, -10, 6, 0, 0, 48);
    grad.addColorStop(0, '#FFE4E6');
    grad.addColorStop(1, '#FDA4AF');
    ctx.fillStyle = grad;
    ctx.strokeStyle = '#BE123C';
    ctx.lineWidth = 1.8;

    ctx.beginPath();
    ctx.ellipse(-18, 0, 22, 28, -0.15, 0, Math.PI * 2);
    ctx.ellipse(18, 0, 22, 28, 0.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Ми қыртысының иірімдері (гирустар)
    ctx.strokeStyle = '#E11D48';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-28, -10); ctx.quadraticCurveTo(-18, -2, -10, -14);
    ctx.moveTo(-26, 8); ctx.quadraticCurveTo(-16, 16, -8, 6);
    ctx.moveTo(10, -14); ctx.quadraticCurveTo(20, -2, 28, -10);
    ctx.moveTo(8, 6); ctx.quadraticCurveTo(18, 16, 26, 8);
    ctx.stroke();

    ctx.fillStyle = '#0F172A';
    ctx.font = '700 11.5px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Ми капиллярлары (O₂ → CO₂)', 0, -37);
    ctx.restore();
  }

  // Анатомиялық Өкпе (Кеңірдек, бронхтар, бөліктер, альвеола торы)
  function drawLungsOrgan(alpha) {
    ctx.save();
    ctx.globalAlpha = alpha;

    // Кеңірдек және бас бронхтар
    ctx.strokeStyle = '#94A3B8';
    ctx.lineWidth = 10;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(410, 128);
    ctx.lineTo(410, 186);
    ctx.lineTo(318, 222);
    ctx.moveTo(410, 186);
    ctx.lineTo(502, 222);
    ctx.stroke();

    // Кеңірдек сақиналары
    ctx.strokeStyle = '#E2E8F0';
    ctx.lineWidth = 2;
    for (let y = 136; y <= 178; y += 8) {
      ctx.beginPath();
      ctx.moveTo(405, y);
      ctx.lineTo(415, y);
      ctx.stroke();
    }

    // Оң өкпе (көрерменнің сол жағы — 3 бөлікті)
    const lungGradL = ctx.createLinearGradient(160, 165, 310, 315);
    lungGradL.addColorStop(0, 'rgba(254, 205, 211, 0.86)');
    lungGradL.addColorStop(1, 'rgba(251, 113, 133, 0.45)');
    ctx.fillStyle = lungGradL;
    ctx.strokeStyle = '#FB7185';
    ctx.lineWidth = 2.2;

    ctx.beginPath();
    ctx.moveTo(296, 174);
    ctx.bezierCurveTo(232, 152, 168, 202, 164, 286);
    ctx.bezierCurveTo(162, 326, 224, 332, 294, 316);
    ctx.bezierCurveTo(324, 308, 324, 198, 296, 174);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Сол өкпе (көрерменнің оң жағы — жүрек ойығы бар)
    ctx.beginPath();
    ctx.moveTo(524, 174);
    ctx.bezierCurveTo(588, 152, 652, 202, 656, 286);
    ctx.bezierCurveTo(658, 326, 596, 332, 526, 316);
    ctx.bezierCurveTo(494, 304, 496, 204, 524, 174);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Өкпе бөліктерінің жүлгелері + альвеолалық капилляр торы
    ctx.strokeStyle = 'rgba(225, 29, 72, 0.35)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    // Сол жақтағы өкпе бөлінуі және бронх тармақтары
    ctx.moveTo(180, 250); ctx.quadraticCurveTo(240, 240, 295, 265);
    ctx.moveTo(295, 222); ctx.lineTo(240, 212); ctx.moveTo(295, 222); ctx.lineTo(232, 252);
    // Оң жақтағы өкпе бөлінуі
    ctx.moveTo(640, 252); ctx.quadraticCurveTo(580, 242, 525, 268);
    ctx.moveTo(525, 222); ctx.lineTo(580, 212); ctx.moveTo(525, 222); ctx.lineTo(588, 252);
    ctx.stroke();

    // Альвеола көпіршіктерінің кластері
    [
      [218, 212], [238, 202], [212, 248], [244, 246],
      [602, 212], [582, 202], [608, 248], [576, 246]
    ].forEach(([ax, ay]) => {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
      ctx.strokeStyle = '#38BDF8';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.arc(ax, ay, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    });

    ctx.fillStyle = '#0F172A';
    ctx.font = '700 11.5px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Оң өкпе (CO₂ → O₂)', 236, 158);
    ctx.fillText('Сол өкпе (CO₂ → O₂)', 584, 158);
    ctx.restore();
  }

  // Төменгі мүшелер (Бауыр, Бүйректер және Микроциркуляторлық капилляр торы)
  function drawSystemicOrgans(alpha) {
    ctx.save();
    ctx.globalAlpha = alpha;

    // 1. Бауыр сұлбасы (анатомиялық оң жақ - көрерменнің сол жағында)
    ctx.fillStyle = 'rgba(190, 18, 60, 0.18)';
    ctx.strokeStyle = '#BE123C';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(276, 392);
    ctx.bezierCurveTo(276, 372, 344, 368, 372, 386);
    ctx.bezierCurveTo(356, 410, 294, 422, 276, 392);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // 2. Бүйректер (бұршақ пішінді қос мүше)
    ctx.fillStyle = 'rgba(225, 29, 72, 0.22)';
    ctx.beginPath();
    ctx.ellipse(362, 434, 16, 24, -0.18, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(458, 434, 16, 24, 0.18, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();

    // 3. Дене тіндерінің тармақталған капилляр торы (артериола -> тор -> венула)
    for (let i = -2; i <= 2; i++) {
      const yOff = 496 + i * 10;
      const g = ctx.createLinearGradient(512, yOff, 308, yOff);
      g.addColorStop(0, '#E11D48');
      g.addColorStop(0.5, '#9333EA');
      g.addColorStop(1, '#2563EB');
      ctx.strokeStyle = g;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(514, 470);
      ctx.bezierCurveTo(476, yOff, 344, yOff, 306, 470);
      ctx.stroke();
    }

    ctx.fillStyle = '#0F172A';
    ctx.font = '700 11px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Бауыр', 318, 372);
    ctx.fillText('Бүйректер', 410, 438);
    ctx.fillText('Тіндер мен бұлшықет капилляр торы (O₂ беріледі → CO₂ түзіледі)', 410, 544);
    ctx.restore();
  }

  // Орталық шынайы 4-камералы анатомиялық жүрек
  function drawAnatomicalCentralHeart() {
    ctx.save();
    const vBeat = window.CardioState ? window.CardioState.ventContraction : 0;
    const aBeat = window.CardioState ? window.CardioState.atrialContraction : 0;

    ctx.translate(410, 296);
    const s = 1 - vBeat * 0.055;
    ctx.scale(s, s);
    ctx.rotate(-vBeat * 0.03);

    // Жоғарғы және төменгі қуыс веналар
    ctx.fillStyle = '#1D4ED8';
    ctx.strokeStyle = '#1E3A8A';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-42, -32); ctx.lineTo(-42, -62); ctx.lineTo(-28, -62); ctx.lineTo(-28, -32);
    ctx.closePath();
    ctx.fill(); ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(-38, 36); ctx.lineTo(-38, 66); ctx.lineTo(-24, 66); ctx.lineTo(-24, 36);
    ctx.closePath();
    ctx.fill(); ctx.stroke();

    // Қолқа доғасы + 3 жоғарғы тармақ
    ctx.fillStyle = '#E11D48';
    ctx.strokeStyle = '#881337';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-12, -56); ctx.lineTo(-16, -74); ctx.lineTo(-8, -76); ctx.lineTo(-4, -57);
    ctx.moveTo(4, -60); ctx.lineTo(4, -79); ctx.lineTo(12, -79); ctx.lineTo(12, -60);
    ctx.moveTo(20, -56); ctx.lineTo(26, -73); ctx.lineTo(34, -70); ctx.lineTo(27, -53);
    ctx.fill(); ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(-8, -20);
    ctx.bezierCurveTo(-12, -74, 42, -76, 44, -26);
    ctx.lineTo(27, -26);
    ctx.bezierCurveTo(25, -54, 4, -54, 8, -20);
    ctx.closePath();
    ctx.fill(); ctx.stroke();

    // Сыртқы анатомиялық жүрек пішіні (ұшы сол-төмен қисайған)
    const heartGrad = ctx.createLinearGradient(-56, -46, 58, 68);
    heartGrad.addColorStop(0, '#FB7185');
    heartGrad.addColorStop(0.55, '#E11D48');
    heartGrad.addColorStop(1, '#881337');

    ctx.fillStyle = heartGrad;
    ctx.strokeStyle = '#70102A';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-54, -36);
    ctx.bezierCurveTo(-72, -10, -64, 34, -18, 56);
    ctx.bezierCurveTo(18, 72, 48, 66, 56, 36);
    ctx.bezierCurveTo(68, -4, 62, -38, 34, -46);
    ctx.bezierCurveTo(12, -52, -36, -54, -54, -36);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Ішкі 4 камера
    const aScale = 1 - aBeat * 0.1;
    ctx.save();
    ctx.scale(aScale, aScale);
    ctx.fillStyle = '#1D4ED8';
    ctx.beginPath();
    ctx.moveTo(-48, -32);
    ctx.bezierCurveTo(-58, -16, -54, -2, -34, -2);
    ctx.lineTo(-10, -4);
    ctx.bezierCurveTo(-10, -24, -24, -38, -48, -32);
    ctx.fill();

    ctx.fillStyle = '#E11D48';
    ctx.beginPath();
    ctx.moveTo(12, -32);
    ctx.bezierCurveTo(32, -40, 54, -26, 48, -4);
    ctx.lineTo(14, -4);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Оң қарынша + конустық шығаберіс
    ctx.fillStyle = '#1E3A8A';
    ctx.beginPath();
    ctx.moveTo(-46, 4);
    ctx.bezierCurveTo(-48, 28, -22, 48, 4, 52);
    ctx.lineTo(-2, 4);
    ctx.lineTo(-6, -18);
    ctx.lineTo(-22, -16);
    ctx.closePath();
    ctx.fill();

    // Сол қарынша
    ctx.fillStyle = '#9F1239';
    ctx.beginPath();
    ctx.moveTo(10, 4);
    ctx.lineTo(18, 54);
    ctx.bezierCurveTo(44, 52, 52, 26, 44, 4);
    ctx.closePath();
    ctx.fill();

    // Өкпе сабауы (оң қарыншадан шығып, Т-тәрізді екі жаққа тармақталады)
    ctx.fillStyle = '#2563EB';
    ctx.strokeStyle = '#1E3A8A';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-22, -16);
    ctx.bezierCurveTo(-24, -52, -4, -60, 34, -56);
    ctx.lineTo(34, -43);
    ctx.bezierCurveTo(4, -46, -8, -40, -8, -16);
    ctx.closePath();
    ctx.fill(); ctx.stroke();

    // Хордалар мен қақпақша жиектері
    ctx.strokeStyle = 'rgba(255,255,255,0.8)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-44, 2); ctx.lineTo(-14, 2);
    ctx.moveTo(14, 2); ctx.lineTo(42, 2);
    ctx.stroke();

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '700 9px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Оң ЖШ', -30, -14);
    ctx.fillText('Сол ЖШ', 30, -14);
    ctx.fillText('Оң ҚШ', -22, 27);
    ctx.fillText('Сол ҚШ', 28, 29);

    ctx.restore();
  }

  function strokeCircuitTube(segments, alpha, widthBase) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.lineCap = 'round';
    for (let s = 0; s < segments.length; s++) {
      const seg = segments[s];
      const steps = 26;
      for (let i = 0; i < steps; i++) {
        const t1 = i / steps;
        const t2 = (i + 1) / steps;
        const p1 = cubicBezier(seg.p0, seg.p1, seg.p2, seg.p3, t1);
        const p2 = cubicBezier(seg.p0, seg.p1, seg.p2, seg.p3, t2);
        const oxy = seg.cStart + (seg.cEnd - seg.cStart) * ((t1 + t2) * 0.5);

        ctx.beginPath();
        ctx.moveTo(p1.x, p1.y);
        ctx.lineTo(p2.x, p2.y);
        ctx.lineWidth = widthBase + 4;
        ctx.strokeStyle = lerpColor([147, 197, 253], [253, 164, 175], oxy);
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(p1.x, p1.y);
        ctx.lineTo(p2.x, p2.y);
        ctx.lineWidth = widthBase;
        ctx.strokeStyle = lerpColor([219, 234, 254], [255, 228, 230], oxy);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  function renderCirculation(now) {
    const dt = Math.min(0.05, (now - lastT) / 1000);
    lastT = now;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#F8FAFC';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    drawHumanSilhouette();

    const pulmAlpha = filterMode === 'systemic' ? 0.16 : 1.0;
    const sysAlpha = filterMode === 'pulmonary' ? 0.16 : 1.0;

    // Алдымен мүшелер мен тамырлар
    drawBrainOrgan(sysAlpha);
    drawLungsOrgan(pulmAlpha);
    drawSystemicOrgans(sysAlpha);

    strokeCircuitTube(SYST_BRAIN, sysAlpha, 8);
    strokeCircuitTube(SYST_ORGANS_MID, sysAlpha, 8);
    strokeCircuitTube(SYST_BODY_RIGHT, sysAlpha, 11);
    strokeCircuitTube(PULM_RIGHT_LUNG, pulmAlpha, 9);
    strokeCircuitTube(PULM_LEFT_LUNG, pulmAlpha, 9);

    // Эритроциттер қозғалысы (тамыр бағыты бойынша бұрылған екі жағы ойыс дискілер)
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      if (running) {
        p.t = (p.t + dt * p.speed * speedMult) % 1.0;
      }

      const active =
        filterMode === 'all' ||
        (filterMode === 'pulmonary' && p.circuit === 'pulmonary') ||
        (filterMode === 'systemic' && p.circuit === 'systemic');

      const pos = evalMultiCurve(p.path, p.t);
      ctx.save();
      ctx.globalAlpha = active ? 1.0 : 0.12;
      ctx.translate(pos.x, pos.y);
      ctx.rotate(pos.angle);

      const cellColor = lerpColor(VENOUS_RGB, ARTERIAL_RGB, pos.oxy);
      ctx.fillStyle = cellColor;
      ctx.beginPath();
      ctx.ellipse(0, 0, active ? 6.6 : 4.5, active ? 4.4 : 3.2, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = 'rgba(255,255,255,0.42)';
      ctx.beginPath();
      ctx.ellipse(0, 0, 2.8, 1.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Орталық анатомиялық жүрек ең үстіңгі қабатта соғады
    drawAnatomicalCentralHeart();

    // Магистральды тамыр жазулары
    ctx.save();
    ctx.font = '700 11px Inter, sans-serif';
    ctx.globalAlpha = pulmAlpha;
    ctx.fillStyle = '#1D4ED8';
    ctx.fillText('Өкпе артериясы', 268, 186);
    ctx.fillStyle = '#E11D48';
    ctx.fillText('Өкпе веналары', 494, 294);

    ctx.globalAlpha = sysAlpha;
    ctx.fillStyle = '#E11D48';
    ctx.fillText('Қолқа (Аорта)', 542, 374);
    ctx.fillStyle = '#1D4ED8';
    ctx.fillText('Төменгі қуыс вена', 176, 374);
    ctx.restore();

    requestAnimationFrame(renderCirculation);
  }

  document.querySelectorAll('[data-circuit]').forEach((btn) => {
    btn.addEventListener('click', () => {
      filterMode = btn.getAttribute('data-circuit');
      document.querySelectorAll('[data-circuit]').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');

      if (pulmCard) pulmCard.style.opacity = filterMode === 'systemic' ? '0.48' : '1';
      if (systCard) systCard.style.opacity = filterMode === 'pulmonary' ? '0.48' : '1';
    });
  });

  if (playPauseBtn) {
    playPauseBtn.addEventListener('click', () => {
      running = !running;
      playPauseBtn.textContent = running ? 'Пауза' : 'Іске қосу';
    });
  }

  if (speedSlider) {
    speedSlider.addEventListener('input', (e) => {
      speedMult = Number(e.target.value);
    });
  }

  requestAnimationFrame(renderCirculation);
})();
