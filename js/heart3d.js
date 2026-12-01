/**
 * 4-МОДУЛЬ: Three.js (WebGL) негізіндегі шынайы мүсінделген 3D жүрек моделі
 * Параметриялық деформацияланған миокард (жүрек ұшы + қарыншааралық жүлге),
 * жүрекше құлақшалары, қолқа доғасы тармақтары, өкпе сабауы, 4 өкпе венасы,
 * тәждік тамырлар торы және тіндік микро-рельеф (bump map).
 */
(function () {
  const container = document.getElementById('heart3dContainer');
  const pinsOverlay = document.getElementById('pins3dOverlay');
  const markerListEl = document.getElementById('marker3dList');
  const markerTitleEl = document.getElementById('marker3dTitle');
  const markerBadgeEl = document.getElementById('marker3dBadge');
  const markerDescEl = document.getElementById('marker3dDesc');

  const btnAutoRotate = document.getElementById('btn3dAutoRotate');
  const btnWireframe = document.getElementById('btn3dWireframe');
  const btnTogglePins = document.getElementById('btn3dTogglePins');
  const btnZoomIn = document.getElementById('btn3dZoomIn');
  const btnZoomOut = document.getElementById('btn3dZoomOut');
  const btnReset = document.getElementById('btn3dReset');

  if (!container) return;

  const MARKERS_3D = [
    {
      id: 'aorta3d',
      label: 'Қолқа доғасы',
      fullTitle: 'Қолқа доғасы (Arcus aortae)',
      blood: 'arterial',
      badge: 'Артериялық қан (O₂)',
      pos: { x: 0.34, y: 1.78, z: 0.12 },
      targetRotY: -0.24,
      desc: 'Сол қарыншадан шығып, жоғары доға жасайтын ең ірі артерия. Доғаның үстіңгі жиегінен бас пен жоғарғы аяқтарға баратын үш ірі магистраль (иық-бас сабауы, сол ұйқы және сол бұғанаасты артериялары) тарайды.'
    },
    {
      id: 'pulm3d',
      label: 'Өкпе сабауы',
      fullTitle: 'Өкпе артериясы (Truncus pulmonalis)',
      blood: 'venous',
      badge: 'Веналық қан (CO₂)',
      pos: { x: -0.26, y: 1.24, z: 0.56 },
      targetRotY: 0.32,
      desc: 'Оң қарыншаның артериялық конусынан шығып, қолқа доғасының астында оң және сол өкпе артерияларына тармақталатын кіші шеңбердің бастапқы тамыры.'
    },
    {
      id: 'svc3d',
      label: 'Жоғарғы қуыс вена',
      fullTitle: 'Жоғарғы қуыс вена (Vena cava superior)',
      blood: 'venous',
      badge: 'Веналық қан (CO₂)',
      pos: { x: -1.04, y: 1.50, z: -0.14 },
      targetRotY: 0.68,
      desc: 'Оң және сол иық-бас веналарының қосылуынан түзіліп, бас пен жоғарғы дене бөлігінен веналық қанды оң жүрекшеге тікелей құятын ірі тамыр.'
    },
    {
      id: 'ra3d',
      label: 'Оң жүрекше',
      fullTitle: 'Оң жүрекше және құлақшасы (Atrium dextrum)',
      blood: 'venous',
      badge: 'Веналық қан (CO₂)',
      pos: { x: -1.04, y: 0.58, z: 0.36 },
      targetRotY: 0.62,
      desc: 'Қуыс веналардан қан қабылдайтын оң жақ жоғарғы камера. Оң құлақша қолқа түбірін қаусырып жатады, ал қабырғасында табиғи ырғақ жүргізуші — синустық түйін орналасқан.'
    },
    {
      id: 'rv3d',
      label: 'Оң қарынша',
      fullTitle: 'Оң қарынша (Ventriculus dexter)',
      blood: 'venous',
      badge: 'Веналық қан (CO₂)',
      pos: { x: -0.42, y: -0.48, z: 0.88 },
      targetRotY: 0.25,
      desc: 'Жүректің алдыңғы-оң бөлігін құрайтын камера. Қабырғасы сол қарыншаға қарағанда жұқа, веналық қанды кіші шеңбер бойынша өкпеге айдайды.'
    },
    {
      id: 'lv3d',
      label: 'Сол қарынша (Ұшы)',
      fullTitle: 'Сол қарынша және жүрек ұшы (Apex cordis)',
      blood: 'arterial',
      badge: 'Артериялық қан (O₂)',
      pos: { x: 0.66, y: -0.92, z: 0.56 },
      targetRotY: -0.45,
      desc: 'Қалың конус пішінді бұлшықетті камера, жүрек ұшын (apex cordis) түзеді. Жиырылу кезінде бұралу (торсия) қозғалысын жасап, қанды қолқаға 120 мм с.б. қысыммен лақтырады.'
    },
    {
      id: 'coronary3d',
      label: 'Тәждік тамырлар',
      fullTitle: 'Тәждік (коронарлық) артериялар торы',
      blood: 'arterial',
      badge: 'Миокардты қоректендіру (O₂)',
      pos: { x: 0.08, y: -0.18, z: 0.98 },
      targetRotY: 0.02,
      desc: 'Алдыңғы қарыншааралық жүлге бойымен өтіп, жүрек бұлшықетінің өзін оттегімен және қоректік заттармен үздіксіз қамтамасыз ететін меншікті тамырлар жүйесі.'
    }
  ];

  let activeMarkerId = 'aorta3d';
  let autoRotate = true;
  let wireframeMode = false;
  let showPins = true;

  let rotY = -0.24;
  let rotX = 0.14;
  let targetZoom = 6.2;
  let currentZoom = 6.2;
  let isDragging = false;
  let prevMouse = { x: 0, y: 0 };

  function renderSidebarMarkers() {
    if (!markerListEl) return;
    markerListEl.innerHTML = MARKERS_3D.map((m) => `
      <button type="button" class="marker3d-btn ${m.id === activeMarkerId ? 'active' : ''}" data-mid="${m.id}">
        <span>${m.label}</span>
        <span>→</span>
      </button>
    `).join('');

    markerListEl.querySelectorAll('.marker3d-btn').forEach((btn) => {
      btn.addEventListener('click', () => selectMarker(btn.dataset.mid, true));
    });
  }

  function renderPinElements() {
    if (!pinsOverlay) return;
    pinsOverlay.innerHTML = MARKERS_3D.map((m) => `
      <button type="button" class="pin3d ${m.id === activeMarkerId ? 'active' : ''}" id="pin_${m.id}" data-mid="${m.id}">
        <span class="pin3d-dot"></span>
        <span>${m.label}</span>
      </button>
    `).join('');

    pinsOverlay.querySelectorAll('.pin3d').forEach((pin) => {
      pin.addEventListener('click', (e) => {
        e.stopPropagation();
        selectMarker(pin.dataset.mid, true);
      });
    });
  }

  function selectMarker(id, focusAngle) {
    const m = MARKERS_3D.find((item) => item.id === id);
    if (!m) return;
    activeMarkerId = id;
    if (markerTitleEl) markerTitleEl.textContent = m.fullTitle;
    if (markerDescEl) markerDescEl.textContent = m.desc;
    if (markerBadgeEl) {
      markerBadgeEl.textContent = m.badge;
      markerBadgeEl.className = 'blood-type-badge ' + (m.blood === 'arterial' ? 'arterial' : 'venous');
    }
    if (focusAngle) {
      rotY = m.targetRotY;
      rotX = 0.12;
      autoRotate = false;
      if (btnAutoRotate) btnAutoRotate.classList.remove('active');
    }
    renderSidebarMarkers();
    pinsOverlay.querySelectorAll('.pin3d').forEach((p) => {
      p.classList.toggle('active', p.dataset.mid === id);
    });
  }

  container.addEventListener('pointerdown', (e) => {
    if (e.target.closest('.pin3d')) return;
    isDragging = true;
    prevMouse = { x: e.clientX, y: e.clientY };
  });

  window.addEventListener('pointermove', (e) => {
    if (!isDragging) return;
    const dx = e.clientX - prevMouse.x;
    const dy = e.clientY - prevMouse.y;
    prevMouse = { x: e.clientX, y: e.clientY };
    rotY += dx * 0.009;
    rotX = Math.max(-1.1, Math.min(1.1, rotX + dy * 0.008));
  });

  window.addEventListener('pointerup', () => { isDragging = false; });

  container.addEventListener('wheel', (e) => {
    e.preventDefault();
    targetZoom = Math.max(3.8, Math.min(9.5, targetZoom + e.deltaY * 0.004));
  }, { passive: false });

  if (btnAutoRotate) {
    btnAutoRotate.addEventListener('click', () => {
      autoRotate = !autoRotate;
      btnAutoRotate.classList.toggle('active', autoRotate);
    });
  }
  if (btnTogglePins) {
    btnTogglePins.classList.toggle('active', showPins);
    btnTogglePins.addEventListener('click', () => {
      showPins = !showPins;
      btnTogglePins.classList.toggle('active', showPins);
      if (pinsOverlay) pinsOverlay.style.display = showPins ? 'block' : 'none';
    });
  }
  if (btnZoomIn) {
    btnZoomIn.addEventListener('click', () => { targetZoom = Math.max(3.8, targetZoom - 0.8); });
  }
  if (btnZoomOut) {
    btnZoomOut.addEventListener('click', () => { targetZoom = Math.min(9.5, targetZoom + 0.8); });
  }
  if (btnReset) {
    btnReset.addEventListener('click', () => {
      rotX = 0.14;
      rotY = -0.24;
      targetZoom = 6.2;
      autoRotate = true;
      if (btnAutoRotate) btnAutoRotate.classList.add('active');
    });
  }

  renderSidebarMarkers();
  renderPinElements();

  // Миокард тініне органикалық бұлшықет талшықтарының bump-картасын генерациялау
  function createMyocardBumpTexture(THREE) {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const g = c.getContext('2d');
    g.fillStyle = '#808080';
    g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 160; i++) {
      g.strokeStyle = i % 2 === 0 ? 'rgba(255,255,255,0.14)' : 'rgba(0,0,0,0.14)';
      g.lineWidth = 1.5;
      g.beginPath();
      const y = (i / 160) * 256;
      g.moveTo(0, y);
      g.bezierCurveTo(85, y + Math.sin(i * 0.4) * 8, 170, y - Math.cos(i * 0.4) * 8, 256, y);
      g.stroke();
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(2, 2);
    return tex;
  }

  // ================= THREE.JS МҮСІНДЕЛГЕН ЖҮРЕК =================
  function initThreeHeart() {
    const THREE = window.THREE;
    const w = container.clientWidth || 680;
    const h = container.clientHeight || 470;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, w / h, 0.1, 100);
    camera.position.set(0, 0.25, currentZoom);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(w, h);
    container.insertBefore(renderer.domElement, pinsOverlay);

    // Медициналық студиялық жарықтандыру
    scene.add(new THREE.AmbientLight(0xfff1f2, 0.52));

    const keyLight = new THREE.DirectionalLight(0xffffff, 1.15);
    keyLight.position.set(4.5, 6.5, 6.5);
    scene.add(keyLight);

    const rimBlue = new THREE.PointLight(0x60a5fa, 0.9, 18);
    rimBlue.position.set(-5.2, 2.2, -3.5);
    scene.add(rimBlue);

    const rimRed = new THREE.PointLight(0xfb7185, 0.72, 16);
    rimRed.position.set(4.0, -4.5, 3.2);
    scene.add(rimRed);

    const heartGroup = new THREE.Group();
    scene.add(heartGroup);

    const bumpTex = createMyocardBumpTexture(THREE);
    const allMaterials = [];

    function makeTissueMat(hex, shininess, useBump) {
      const m = new THREE.MeshPhongMaterial({
        color: hex,
        shininess: shininess || 68,
        specular: 0xffe4e6,
        bumpMap: useBump ? bumpTex : null,
        bumpScale: useBump ? 0.035 : 0,
        wireframe: wireframeMode
      });
      allMaterials.push(m);
      return m;
    }

    const matMyocard = makeTissueMat(0xc81e46, 72, true);
    const matSulcusFat = makeTissueMat(0xfde047, 30, false);
    const matRightAtrium = makeTissueMat(0x2563eb, 58, true);
    const matLeftAtrium = makeTissueMat(0xe11d48, 60, true);
    const matAorta = makeTissueMat(0xf43f5e, 82, false);
    const matVena = makeTissueMat(0x1d4ed8, 65, false);
    const matPulmVein = makeTissueMat(0xfb7185, 70, false);
    const matCoronary = makeTissueMat(0xbe123c, 90, false);
    const matCoronaryVein = makeTissueMat(0x3b82f6, 75, false);

    // 1. МҮСІНДЕЛГЕН ҚАРЫНШАЛАР МАССАСЫ (Конустық Apex Cordis + Қарыншааралық жүлге + Асимметрия)
    function deformVentriclePoint(x, y, z) {
      const normY = (y + 1.12) / 2.24; // 0 (ұшы) .. 1 (жоғарғы негізі)
      const taper = 0.26 + 0.80 * Math.pow(normY, 0.56);
      let nx = x * taper * 1.06;
      let nz = z * taper * 0.85;
      const ny = y * 1.28;

      // Анатомиялық қисаю: жүрек ұшы сол-төмен-алға бағытталған (+X, +Z)
      const apexShift = Math.pow(Math.max(0, 1 - normY), 1.45);
      nx += apexShift * 0.62;
      nz += apexShift * 0.22;

      if (nz < -0.2) nz *= 0.86;
      if (nx < 0 && nz > 0) nz += 0.08 * Math.sin(normY * Math.PI);

      // Алдыңғы қарыншааралық жүлге (Interventricular sulcus)
      const sulcusCenter = -0.14 + apexShift * 0.36;
      const distSulcus = Math.abs(nx - sulcusCenter);
      if (nz > 0 && distSulcus < 0.24) {
        const groove = (1 - distSulcus / 0.24) * 0.085 * Math.sin(normY * Math.PI);
        nz -= groove;
      }
      return { x: nx, y: ny, z: nz };
    }

    // Беткей бойынша кез келген бұрыштағы нақты (x, y, z) нүктесін есептеу (тәждік тамырларды мінсіз жабыстыру үшін)
    function sampleVentricleSurface(phi, theta, radialOffset) {
      const r = 1.12;
      const sx = r * Math.sin(phi) * Math.cos(theta);
      const sy = r * Math.cos(phi);
      const sz = r * Math.sin(phi) * Math.sin(theta);
      const d = deformVentriclePoint(sx, sy, sz);
      const off = radialOffset || 0;
      const len = Math.sqrt(d.x * d.x + d.z * d.z) || 1;
      return new THREE.Vector3(
        d.x + (d.x / len) * off + 0.02,
        d.y - 0.32,
        d.z + (d.z / len) * off + 0.04
      );
    }

    const ventGeo = new THREE.SphereGeometry(1.12, 60, 52);
    const posAttr = ventGeo.attributes.position;
    for (let i = 0; i < posAttr.count; i++) {
      const d = deformVentriclePoint(posAttr.getX(i), posAttr.getY(i), posAttr.getZ(i));
      posAttr.setXYZ(i, d.x, d.y, d.z);
    }
    ventGeo.computeVertexNormals();

    const ventriclesMesh = new THREE.Mesh(ventGeo, matMyocard);
    ventriclesMesh.position.set(0.02, -0.32, 0.04);

    // 2. ЖҮРЕКШЕЛЕР ЖӘНЕ ОРГАНИКАЛЫҚ ЖҮРЕКШЕ ҚҰЛАҚШАЛАРЫ (Auricles)
    const atriaGroup = new THREE.Group();

    const raGeo = new THREE.SphereGeometry(0.58, 32, 26);
    raGeo.scale(1.02, 0.86, 0.92);
    const raMesh = new THREE.Mesh(raGeo, matRightAtrium);
    raMesh.position.set(-0.74, 0.56, 0.04);
    atriaGroup.add(raMesh);

    const rAuricleGeo = new THREE.SphereGeometry(0.32, 24, 18);
    rAuricleGeo.scale(1.25, 0.65, 0.52);
    const rAuricle = new THREE.Mesh(rAuricleGeo, matRightAtrium);
    rAuricle.position.set(-0.56, 0.72, 0.44);
    rAuricle.rotation.set(0.25, 0.35, -0.52);
    atriaGroup.add(rAuricle);

    const laGeo = new THREE.SphereGeometry(0.54, 32, 26);
    laGeo.scale(1.06, 0.84, 0.88);
    const laMesh = new THREE.Mesh(laGeo, matLeftAtrium);
    laMesh.position.set(0.56, 0.62, -0.20);
    atriaGroup.add(laMesh);

    const lAuricleGeo = new THREE.SphereGeometry(0.28, 24, 18);
    lAuricleGeo.scale(1.3, 0.62, 0.48);
    const lAuricle = new THREE.Mesh(lAuricleGeo, matLeftAtrium);
    lAuricle.position.set(0.58, 0.72, 0.34);
    lAuricle.rotation.set(0.28, -0.35, 0.48);
    atriaGroup.add(lAuricle);

    const ventriclesGroup = new THREE.Group();
    ventriclesGroup.add(ventriclesMesh);

    // 3. ҚАРЫНШАЛАР БЕТКЕЙІНЕ ДӘЛ ЖАБЫСҚАН ТӘЖДІК АРТЕРИЯЛАР МЕН ВЕНАЛАР
    const ladCurve = new THREE.CatmullRomCurve3([
      sampleVentricleSurface(0.68, 1.65, 0.018),
      sampleVentricleSurface(1.02, 1.56, 0.022),
      sampleVentricleSurface(1.42, 1.48, 0.022),
      sampleVentricleSurface(1.88, 1.42, 0.020),
      sampleVentricleSurface(2.38, 1.38, 0.016)
    ]);
    ventriclesGroup.add(new THREE.Mesh(new THREE.TubeGeometry(ladCurve, 36, 0.036, 10, false), matCoronary));

    // Диагональды тармақтар (сол қарынша бетіне тарайды)
    const diag1 = new THREE.CatmullRomCurve3([
      sampleVentricleSurface(1.16, 1.52, 0.02),
      sampleVentricleSurface(1.34, 1.08, 0.02),
      sampleVentricleSurface(1.56, 0.62, 0.016)
    ]);
    const diag2 = new THREE.CatmullRomCurve3([
      sampleVentricleSurface(1.58, 1.46, 0.02),
      sampleVentricleSurface(1.80, 1.02, 0.018)
    ]);
    ventriclesGroup.add(new THREE.Mesh(new THREE.TubeGeometry(diag1, 18, 0.022, 8, false), matCoronary));
    ventriclesGroup.add(new THREE.Mesh(new THREE.TubeGeometry(diag2, 14, 0.018, 8, false), matCoronary));

    // Жүректің үлкен венасы (LAD жанымен көтеріліп, сол жүрекше астына иіледі)
    const gcvCurve = new THREE.CatmullRomCurve3([
      sampleVentricleSurface(2.08, 1.34, 0.018),
      sampleVentricleSurface(1.52, 1.40, 0.022),
      sampleVentricleSurface(1.04, 1.48, 0.022),
      sampleVentricleSurface(0.76, 1.02, 0.022),
      sampleVentricleSurface(0.74, 0.15, 0.020)
    ]);
    ventriclesGroup.add(new THREE.Mesh(new THREE.TubeGeometry(gcvCurve, 30, 0.022, 8, false), matCoronaryVein));

    // Оң тәждік артерия (оң жүлге бойымен оң жиекке айналады)
    const rcaCurve = new THREE.CatmullRomCurve3([
      sampleVentricleSurface(0.70, 1.82, 0.018),
      sampleVentricleSurface(0.95, 2.38, 0.022),
      sampleVentricleSurface(1.36, 2.86, 0.020),
      sampleVentricleSurface(1.85, 3.28, 0.016)
    ]);
    ventriclesGroup.add(new THREE.Mesh(new THREE.TubeGeometry(rcaCurve, 28, 0.032, 10, false), matCoronary));

    // Жүлге бойындағы эпикардтық май жолағы (нақты беткейге жабысқан)
    const sulcusFatCurve = new THREE.CatmullRomCurve3([
      sampleVentricleSurface(0.84, 1.60, 0.004),
      sampleVentricleSurface(1.42, 1.48, 0.004),
      sampleVentricleSurface(2.04, 1.40, 0.004)
    ]);
    ventriclesGroup.add(new THREE.Mesh(new THREE.TubeGeometry(sulcusFatCurve, 22, 0.044, 8, false), matSulcusFat));

    heartGroup.add(ventriclesGroup);
    heartGroup.add(atriaGroup);

    // 4. ҚОЛҚА ДОҒАСЫ (АОРТА) + 3 МАГИСТРАЛЬДЫ ТАРМАҚ + ТӨМЕНГІ ҚОЛҚА
    const aortaGroup = new THREE.Group();
    const aortaCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.10, 0.38, 0.04),
      new THREE.Vector3(0.16, 1.32, 0.14),
      new THREE.Vector3(0.42, 1.78, -0.04),
      new THREE.Vector3(0.68, 1.48, -0.42),
      new THREE.Vector3(0.54, 0.45, -0.68),
      new THREE.Vector3(0.42, -1.62, -0.64)
    ]);
    aortaGroup.add(new THREE.Mesh(new THREE.TubeGeometry(aortaCurve, 56, 0.25, 22, false), matAorta));

    // Қолқа доғасының 3 жоғарғы тармағы
    const archBranches = [
      [new THREE.Vector3(0.18, 1.66, 0.06), new THREE.Vector3(0.05, 2.24, 0.08)],
      [new THREE.Vector3(0.36, 1.78, -0.02), new THREE.Vector3(0.32, 2.34, -0.04)],
      [new THREE.Vector3(0.54, 1.72, -0.14), new THREE.Vector3(0.62, 2.26, -0.18)]
    ];
    archBranches.forEach(([pStart, pEnd]) => {
      const bCurve = new THREE.CatmullRomCurve3([pStart, pEnd]);
      aortaGroup.add(new THREE.Mesh(new THREE.TubeGeometry(bCurve, 12, 0.082, 14, false), matAorta));
    });
    heartGroup.add(aortaGroup);

    // 5. ӨКПЕ САБАУЫ (Артериялық конустан шығып, Т-тәрізді екі өкпеге тармақталады)
    const pulmGroup = new THREE.Group();
    const pulmCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.24, 0.22, 0.46),
      new THREE.Vector3(-0.22, 0.96, 0.50),
      new THREE.Vector3(-0.04, 1.32, 0.22)
    ]);
    pulmGroup.add(new THREE.Mesh(new THREE.TubeGeometry(pulmCurve, 30, 0.22, 20, false), matVena));

    const pulmLeft = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.05, 1.30, 0.22),
      new THREE.Vector3(0.48, 1.26, 0.04),
      new THREE.Vector3(1.06, 1.18, -0.10)
    ]);
    const pulmRight = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.05, 1.30, 0.22),
      new THREE.Vector3(-0.56, 1.24, 0.08),
      new THREE.Vector3(-1.12, 1.16, -0.05)
    ]);
    pulmGroup.add(new THREE.Mesh(new THREE.TubeGeometry(pulmLeft, 20, 0.145, 16, false), matVena));
    pulmGroup.add(new THREE.Mesh(new THREE.TubeGeometry(pulmRight, 20, 0.145, 16, false), matVena));
    heartGroup.add(pulmGroup);

    // 6. ЖОҒАРҒЫ ЖӘНЕ ТӨМЕНГІ ҚУЫС ВЕНАЛАР + ИЫҚ-БАС ТАРМАҚТАРЫ
    const svcCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.88, 0.72, -0.06),
      new THREE.Vector3(-0.96, 1.56, -0.10),
      new THREE.Vector3(-1.02, 2.02, -0.12)
    ]);
    heartGroup.add(new THREE.Mesh(new THREE.TubeGeometry(svcCurve, 20, 0.20, 18, false), matVena));

    // Оң және сол иық-бас веналары
    const rBrach = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-1.00, 1.92, -0.12),
      new THREE.Vector3(-1.26, 2.34, -0.08)
    ]);
    const lBrach = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-1.00, 1.92, -0.12),
      new THREE.Vector3(-0.56, 2.26, -0.05)
    ]);
    heartGroup.add(new THREE.Mesh(new THREE.TubeGeometry(rBrach, 12, 0.12, 14, false), matVena));
    heartGroup.add(new THREE.Mesh(new THREE.TubeGeometry(lBrach, 12, 0.11, 14, false), matVena));

    const ivcCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.78, 0.25, -0.22),
      new THREE.Vector3(-0.82, -1.25, -0.26)
    ]);
    heartGroup.add(new THREE.Mesh(new THREE.TubeGeometry(ivcCurve, 18, 0.21, 18, false), matVena));

    // 7. 4 ӨКПЕ ВЕНАСЫ (артқы жақтан сол жүрекшеге кіреді)
    const pvSpecs = [
      [new THREE.Vector3(0.84, 0.78, -0.28), new THREE.Vector3(1.38, 0.92, -0.32)],
      [new THREE.Vector3(0.84, 0.50, -0.30), new THREE.Vector3(1.36, 0.56, -0.34)],
      [new THREE.Vector3(0.24, 0.76, -0.44), new THREE.Vector3(-0.44, 0.88, -0.48)],
      [new THREE.Vector3(0.24, 0.50, -0.46), new THREE.Vector3(-0.42, 0.56, -0.50)]
    ];
    pvSpecs.forEach(([a, b]) => {
      const c = new THREE.CatmullRomCurve3([a, b]);
      heartGroup.add(new THREE.Mesh(new THREE.TubeGeometry(c, 12, 0.105, 14, false), matPulmVein));
    });

    if (btnWireframe) {
      btnWireframe.addEventListener('click', () => {
        wireframeMode = !wireframeMode;
        btnWireframe.classList.toggle('active', wireframeMode);
        allMaterials.forEach((m) => { m.wireframe = wireframeMode; });
      });
    }

    window.addEventListener('resize', () => {
      const nw = container.clientWidth || 680;
      const nh = container.clientHeight || 470;
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    });

    const tempVec = new THREE.Vector3();

    function animate3D() {
      if (autoRotate && !isDragging) {
        rotY += 0.0042;
      }
      currentZoom += (targetZoom - currentZoom) * 0.1;
      camera.position.z = currentZoom;

      heartGroup.rotation.y = rotY;
      heartGroup.rotation.x = rotX;

      const vSq = window.CardioState ? window.CardioState.ventContraction : 0;
      const aSq = window.CardioState ? window.CardioState.atrialContraction : 0;

      // Қарыншалардың физиологиялық бұрала жиырылуы (торсия) + негізгі тамырлардың серпілуі
      ventriclesGroup.scale.set(1 - vSq * 0.075, 1 - vSq * 0.055, 1 - vSq * 0.075);
      ventriclesGroup.rotation.y = vSq * 0.055;
      atriaGroup.scale.set(1 - aSq * 0.085, 1 - aSq * 0.085, 1 - aSq * 0.085);
      aortaGroup.scale.set(1 + vSq * 0.032, 1 + vSq * 0.015, 1 + vSq * 0.032);
      pulmGroup.scale.set(1 + vSq * 0.028, 1 + vSq * 0.012, 1 + vSq * 0.028);

      renderer.render(scene, camera);

      if (showPins && pinsOverlay) {
        const cw = container.clientWidth;
        const ch = container.clientHeight;
        MARKERS_3D.forEach((m) => {
          const pinEl = document.getElementById(`pin_${m.id}`);
          if (!pinEl) return;
          tempVec.set(m.pos.x, m.pos.y, m.pos.z);
          tempVec.applyEuler(heartGroup.rotation);
          const behind = tempVec.z < -0.58;
          tempVec.project(camera);

          const sx = (tempVec.x * 0.5 + 0.5) * cw;
          const sy = (-tempVec.y * 0.5 + 0.5) * ch;
          pinEl.style.left = `${sx.toFixed(1)}px`;
          pinEl.style.top = `${sy.toFixed(1)}px`;
          pinEl.style.opacity = behind ? '0.28' : '1';
        });
      }

      requestAnimationFrame(animate3D);
    }

    animate3D();
  }

  // ================= РЕЗЕРВТІК 3D CANVAS МҮСІНДЕГІШ (Егер WebGL/Three.js жүктелмесе) =================
  function initFallbackCanvas3D() {
    const canvas = document.createElement('canvas');
    canvas.width = 680;
    canvas.height = 470;
    container.insertBefore(canvas, pinsOverlay);
    const ctx = canvas.getContext('2d');

    if (btnWireframe) {
      btnWireframe.addEventListener('click', () => {
        wireframeMode = !wireframeMode;
        btnWireframe.classList.toggle('active', wireframeMode);
      });
    }

    function project3D(x, y, z, cw, ch) {
      const cy = Math.cos(rotY), sy = Math.sin(rotY);
      const x1 = x * cy + z * sy;
      const z1 = -x * sy + z * cy;
      const cx = Math.cos(rotX), sx = Math.sin(rotX);
      const y2 = y * cx - z1 * sx;
      const z2 = y * sx + z1 * cx;
      const fov = 520 / (currentZoom + z2 * 0.45);
      return { sx: cw / 2 + x1 * fov, sy: ch / 2 - y2 * fov, z: z2, scale: fov };
    }

    // Жүректің 3D нүктелік/көлемдік каркасы (қарыншалар, жүрекшелер, қолқа, өкпе сабауы, қуыс вена)
    const nodes = [];
    for (let v = 0; v <= 10; v++) {
      const ny = v / 10;
      const y = -1.55 + ny * 2.15;
      const rad = 0.22 + 0.85 * Math.pow(ny, 0.58);
      const shiftX = Math.pow(1 - ny, 1.4) * 0.58;
      for (let u = 0; u < 14; u++) {
        const ang = (u / 14) * Math.PI * 2;
        nodes.push({
          x: Math.cos(ang) * rad + shiftX,
          y,
          z: Math.sin(ang) * rad * 0.8,
          r: 0.24,
          color: Math.cos(ang) > -0.1 ? '#E11D48' : '#BE123C'
        });
      }
    }
    // Қолқа доғасы + өкпе сабауы + қуыс вена нүктелері
    for (let i = 0; i <= 10; i++) {
      const t = i / 10;
      const a = t * Math.PI;
      nodes.push({ x: 0.18 + t * 0.45, y: 0.55 + Math.sin(a) * 1.25, z: -0.15 * t, r: 0.25, color: '#F43F5E' });
      nodes.push({ x: -0.22 + t * 0.25, y: 0.35 + t * 1.05, z: 0.48 - t * 0.28, r: 0.21, color: '#2563EB' });
      nodes.push({ x: -0.92, y: 0.65 + t * 1.35, z: -0.08, r: 0.20, color: '#1D4ED8' });
    }

    function loopFallback() {
      if (autoRotate && !isDragging) rotY += 0.005;
      currentZoom += (targetZoom - currentZoom) * 0.1;

      const cw = canvas.width;
      const ch = canvas.height;
      ctx.clearRect(0, 0, cw, ch);

      const pulse = 1 - (window.CardioState ? window.CardioState.ventContraction * 0.06 : 0);
      const projected = nodes.map((s) => {
        const p = project3D(s.x * pulse, s.y * pulse, s.z * pulse, cw, ch);
        return { ...s, ...p };
      }).sort((a, b) => a.z - b.z);

      projected.forEach((p) => {
        const rad = p.r * p.scale * 0.85;
        ctx.beginPath();
        ctx.arc(p.sx, p.sy, Math.max(3, rad), 0, Math.PI * 2);
        if (wireframeMode) {
          ctx.strokeStyle = p.color;
          ctx.lineWidth = 1.5;
          ctx.stroke();
        } else {
          ctx.fillStyle = p.color;
          ctx.fill();
        }
      });

      if (showPins && pinsOverlay) {
        const domW = container.clientWidth || cw;
        const domH = container.clientHeight || ch;
        MARKERS_3D.forEach((m) => {
          const pinEl = document.getElementById(`pin_${m.id}`);
          if (!pinEl) return;
          const pr = project3D(m.pos.x, m.pos.y, m.pos.z, domW, domH);
          pinEl.style.left = `${pr.sx.toFixed(1)}px`;
          pinEl.style.top = `${pr.sy.toFixed(1)}px`;
          pinEl.style.opacity = pr.z < -0.5 ? '0.3' : '1';
        });
      }
      requestAnimationFrame(loopFallback);
    }
    loopFallback();
  }

  window.addEventListener('DOMContentLoaded', () => {
    if (window.THREE) initThreeHeart();
    else initFallbackCanvas3D();
  });

  if (document.readyState === 'complete' || document.readyState === 'interactive') {
    setTimeout(() => {
      if (!container.querySelector('canvas')) {
        if (window.THREE) initThreeHeart();
        else initFallbackCanvas3D();
      }
    }, 60);
  }
})();
