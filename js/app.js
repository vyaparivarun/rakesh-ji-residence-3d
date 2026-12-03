/* App: renderer, cameras, modes and UI. */
(function () {
  const T = THREE, S = H.scene, $ = s => document.querySelector(s), RY = H.dim.RY, WH = H.dim.WH;
  const cv = $('#c');
  const R = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, preserveDrawingBuffer: true });
  R.setPixelRatio(Math.min(devicePixelRatio, 2));
  R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap;
  R.outputEncoding = T.sRGBEncoding; R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = 1.0;
  R.localClippingEnabled = true;
  S.fog = new T.Fog(0xe6ebe8, 260, 600);

  /* lights */
  const hemi = new T.HemisphereLight(0xf2f6ff, 0x8a7d68, .62); S.add(hemi);
  const sun = new T.DirectionalLight(0xfff2dc, 1.05); sun.position.set(60, 95, 55); sun.target.position.set(7.5, 0, 15);
  sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -55, right: 55, top: 55, bottom: -55, near: 10, far: 280 });
  sun.shadow.bias = -.0006; sun.shadow.normalBias = .03; S.add(sun, sun.target);
  const fill = new T.DirectionalLight(0xdfe8ff, .3); fill.position.set(-60, 40, -30); S.add(fill);
  const inner = new T.PointLight(0xfff1d6, 0, 22, 1.6); S.add(inner);

  /* cameras */
  const persp = new T.PerspectiveCamera(40, 1, .5, 1500);
  const ortho = new T.OrthographicCamera(-1, 1, 1, -1, -500, 1500);
  const orthoTop = new T.OrthographicCamera(-1, 1, 1, -1, -500, 1500); orthoTop.up.set(0, 0, -1);
  const ctlP = new T.OrbitControls(persp, cv), ctlO = new T.OrbitControls(ortho, cv), ctlT = new T.OrbitControls(orthoTop, cv);
  ctlT.enableRotate = false; ctlT.screenSpacePanning = true;
  [ctlP, ctlO, ctlT].forEach(c => { c.enableDamping = true; c.dampingFactor = .08; c.enabled = false; });
  let cam = persp, ctl = ctlP, need = { w: 30, h: 48 };
  function fitOrtho(c) { const a = innerWidth / innerHeight, h = Math.max(need.h, need.w / a); Object.assign(c, { left: -h * a / 2, right: h * a / 2, top: h / 2, bottom: -h / 2, zoom: 1 }); c.updateProjectionMatrix(); }

  /* scene switches */
  const clipPlane = new T.Plane(new T.Vector3(-1, 0, 0), 8.6);
  const bmats = H.bldMats.concat(H.structMats);
  bmats.forEach(m => { m.userData.o = { t: m.transparent, op: m.opacity, dw: m.depthWrite }; });
  function setClip(on) { bmats.forEach(m => { m.clippingPlanes = on ? [clipPlane] : []; m.side = on ? T.DoubleSide : T.FrontSide; m.needsUpdate = true; }); }
  function setXray(on) {
    H.bldMats.forEach(m => { const o = m.userData.o; m.transparent = on || o.t; m.opacity = on ? Math.min(o.op, .13) : o.op; m.depthWrite = on ? false : o.dw; m.needsUpdate = true; });
    const g = H.siteMat.ground; g.transparent = on; g.opacity = on ? .45 : 1; g.depthWrite = !on; g.needsUpdate = true;
    [H.siteMat.road, H.siteMat.gali].forEach(m => { m.transparent = on; m.opacity = on ? .55 : 1; m.depthWrite = !on; m.needsUpdate = true; });
  }
  function setCut(k) { // k: 0..2 cut that floor; 3 = whole
    H.lv.forEach((L, i) => { L.g.visible = i <= k; L.ceil.visible = i < k; });
    H.roof.visible = k >= 3;
  }

  /* ---------- content of each tab ---------- */
  const LVN = H.levels;
  const VIEWS = {
    iso: { cam: 'p', pos: [58, 46, 74], tg: [7.5, 14, 15], sheet: 'A-001', t: '3D view', d: 'Drag to turn the house, pinch or scroll to zoom. Tap "Spin" to see it from every side.' },
    entrance: { cam: 'p', pos: [17.5, 6.2, 43], tg: [10.4, 5.2, 28.5], fov: 48, sheet: 'A-003', t: 'Main entrance', d: 'Stone-clad gate pillars with lamps, MS double gate, steps from the road, porch and the teak main door with safety grill.' },
    street: { cam: 'p', pos: [2, 5.6, 54], tg: [9, 15, 20], fov: 62, sheet: 'A-002', t: 'Street view from the road', d: 'What you see standing on the road at eye level (5′-6″).' },
    front: { cam: 'o', pos: [7.5, 18, 300], tg: [7.5, 18, 15], w: 34, h: 54, sheet: 'A-201', t: 'Front elevation · road side (west)', d: 'The face of the house seen straight on from the road.' },
    left: { cam: 'o', pos: [-300, 18, 15], tg: [7.5, 18, 15], w: 44, h: 54, sheet: 'A-202', t: 'Left elevation · other plot side (north)', d: 'This wall is shared with the neighbour, so it has no windows.' },
    right: { cam: 'o', pos: [300, 18, 15], tg: [7.5, 18, 15], w: 46, h: 54, sheet: 'A-203', t: 'Right elevation · gali side (south)', d: 'Bedroom, toilet and drawing room windows, AC units and the balcony face the gali.' },
    rear: { cam: 'o', pos: [7.5, 18, -300], tg: [7.5, 18, 15], w: 34, h: 54, sheet: 'A-204', t: 'Rear elevation (east)', d: 'The back of the house with the bedroom windows.' },
    top: { cam: 't', pos: [7.5, 300, 17], tg: [7.5, 0, 17], w: 26, h: 46, sheet: 'A-100', t: 'Roof plan · view from above', d: 'Terrace, stair cabin and water tank. Road at the bottom, gali on the right.' },
    section: { cam: 'o', pos: [300, 18, 15], tg: [8.6, 18, 15], w: 46, h: 54, sheet: 'A-301', t: 'Section A–A', d: 'The house cut in half like a cake: all three floors, the stair, slabs and levels at once.' }
  };
  const ROOMS = [
    ['Drawing', [11.4, 20.2], [6.5, -1, 13.8]], ['Dining', [7.0, 26.6], [10.5, 0, 21.5]], ['Kitchen', [5.0, 21.2], [1.5, -.4, 28]],
    ['Bedroom', [9.2, 9.7], [4, -.3, 2]], ['Toilet', [11.6, 9.9], [13.2, -.4, 5]], ['Stairs', [2.0, 19.6], [2, 3.2, 13]],
    ['Balcony', [13.7, 21.6], [13.2, -.6, 30]]
  ];
  const LAYERS = {
    elec: { n: 'Electrical', sheet: 'E-101', d: 'Light and fan points, sockets, switch boards, DB on each floor, meter and earthing. Walls are see-through.' },
    water: { n: 'Water supply', sheet: 'P-101', d: 'Road connection → sump → pump → overhead tank → two risers → toilet and kitchen. Blue cold, red hot.' },
    drain: { n: 'Drainage', sheet: 'P-201', d: 'WC, basin, sink and floor-trap pipes into the soil and waste stacks, chambers in the gali, then the municipal sewer.' },
    rain: { n: 'Rain water', sheet: 'P-301', d: 'Terrace slopes to two 4″ pipes on the gali side corners; balconies drain into the front pipe.' },
    struct: { n: 'Structure', sheet: 'S-101', d: '12 RCC columns on footings, beams at every floor and the balcony cantilevers. Indicative sizes.' }
  };
  const st = { tab: 'outside', view: 'iso', spin: false, lv: 1, fmode: 'plan', ilv: 1, room: 'Drawing', layer: 'elec' };

  function sub() {
    const b = (key, label, on, extra = '') => `<button data-k="${key}" aria-pressed="${on}" ${extra}>${label}</button>`;
    if (st.tab === 'outside') return Object.entries({ iso: '3D', entrance: 'Entrance', street: 'Street view', front: 'Front', left: 'Left', right: 'Right', rear: 'Rear', top: 'Top', section: 'Section' })
      .map(([k, l]) => b('view:' + k, l, st.view === k)).join('') + `<span class="sep"></span>` + b('spin', 'Spin 360°', st.spin, st.view !== 'iso' ? 'disabled' : '');
    if (st.tab === 'floors') return LVN.map((l, i) => b('lv:' + i, l.short === 'Terrace' ? 'Terrace' : l.name, st.lv === i)).join('') + `<span class="sep"></span>` + b('fmode:plan', 'Plan', st.fmode === 'plan') + b('fmode:3d', '3D', st.fmode === '3d');
    if (st.tab === 'inside') return LVN.slice(0, 3).map((l, i) => b('ilv:' + i, l.short, st.ilv === i)).join('') + `<span class="sep"></span>` +
      ROOMS.map(([n]) => b('room:' + n, n === 'Balcony' && st.ilv === 0 ? 'Porch' : n, st.room === n)).join('') + b('room:Terrace', 'Terrace', st.room === 'Terrace');
    if (st.tab === 'services') return Object.entries(LAYERS).map(([k, v]) => b('layer:' + k, v.n, st.layer === k)).join('');
    return '';
  }

  function caption(sheet, t, d) { $('#capS').textContent = sheet; $('#capT').textContent = t; $('#capD').textContent = d; $('#tbDrw').textContent = t; $('#tbSh').textContent = sheet; }

  function useCam(kind, pos, tg, o = {}) {
    ctl.enabled = false; ctl.autoRotate = false;
    if (kind === 'p') { cam = persp; ctl = ctlP; } else if (kind === 't') { cam = orthoTop; ctl = ctlT; } else { cam = ortho; ctl = ctlO; }
    need = { w: o.w || 30, h: o.h || 48 };
    cam.position.set(...pos); ctl.target.set(...tg);
    if (cam === persp) {
      persp.fov = o.fov || (innerWidth < innerHeight ? 58 : 40); persp.near = o.walk ? .1 : .5; persp.aspect = innerWidth / innerHeight; persp.updateProjectionMatrix();
      Object.assign(ctlP, o.walk ? { enableZoom: false, enablePan: false, rotateSpeed: -.35, minPolarAngle: .35, maxPolarAngle: 2.6, minDistance: 0, maxDistance: Infinity }
        : { enableZoom: true, enablePan: true, rotateSpeed: 1, minPolarAngle: 0, maxPolarAngle: Math.PI / 2 - .03, minDistance: 6, maxDistance: 320 });
    } else fitOrtho(cam);
    ctl.enabled = true; ctl.update();
  }

  function apply() {
    // reset
    setClip(false); setXray(false); setCut(3);
    H.plans.forEach(p => p.visible = false); H.levelMarks.visible = false; H.struct.visible = false;
    Object.values(H.mep).forEach(g => g.visible = false);
    H.nbrs.visible = false; H.siteWords.visible = true; inner.intensity = 0; sun.castShadow = true;
    let ortho = false, legend = null, north = false;

    if (st.tab === 'outside') {
      const V = VIEWS[st.view];
      useCam(V.cam, V.pos, V.tg, V);
      ortho = V.cam !== 'p'; north = V.cam === 't';
      H.nbrs.visible = st.view === 'iso' || st.view === 'street' || st.view === 'entrance';
      if (st.view === 'section') { setClip(true); }
      if (['front', 'left', 'right', 'rear', 'section'].includes(st.view)) { H.levelMarks.visible = true; H.placeLevelLabels(st.view); }
      ctlP.autoRotate = st.view === 'iso' && st.spin; ctlP.autoRotateSpeed = 1.6;
      caption(V.sheet, V.t, V.d);
    } else if (st.tab === 'floors') {
      const k = st.lv, L = LVN[k], y = L.y;
      setCut(k);
      if (st.fmode === 'plan') { H.plans[k].visible = true; ortho = true; north = true; useCam('t', [6.5, 300, 18.6], [6.5, 0, 18.6], { w: 30, h: 53 }); }
      else { H.nbrs.visible = true; useCam('p', [44, y + 42, 58], [7.5, y, 15]); }
      caption(L.sheet, L.name + (st.fmode === 'plan' ? ' plan' : ' · 3D cut-away'), k < 3 ? 'Roof removed so you can see every room. Sizes as per drawing. Tags: D door, SD sliding door, W window, V ventilator.' : 'Open terrace with 3′-6″ parapet, stair cabin and 1,000 L water tank.');
    } else if (st.tab === 'inside') {
      H.nbrs.visible = true; sun.castShadow = true;
      let eye, look, name = st.room;
      if (st.room === 'Terrace') { eye = [12, RY + 5.3, 4]; look = [3, RY + 7.5, 22]; }
      else {
        const r = ROOMS.find(r => r[0] === st.room) || ROOMS[0], y = LVN[st.ilv].y;
        eye = [r[1][0], y + 5.3, r[1][1]]; look = [r[2][0], y + 5.3 + r[2][1], r[2][2]];
        if (st.room === 'Balcony' && st.ilv === 0) name = 'Porch';
      }
      const d = new T.Vector3(...look).sub(new T.Vector3(...eye)).normalize().multiplyScalar(.6);
      inner.position.set(eye[0], eye[1] + 2, eye[2]); inner.intensity = .55;
      useCam('p', eye, [eye[0] + d.x, eye[1] + d.y, eye[2] + d.z], { walk: true, fov: 72 });
      caption('I-' + (st.room === 'Terrace' ? 4 : st.ilv + 1) + '0' + (ROOMS.findIndex(r => r[0] === st.room) + 1), st.room === 'Terrace' ? 'Inside · Terrace' : `Inside · ${LVN[st.ilv].name} · ${name}`, 'Drag to look around, like standing in the room at eye level. Pick another room below.');
    } else if (st.tab === 'services') {
      const Ly = LAYERS[st.layer];
      setXray(true);
      if (st.layer === 'struct') H.struct.visible = true; else H.mep[st.layer].visible = true;
      legend = H.legend[st.layer];
      useCam('p', st.layer === 'drain' || st.layer === 'water' ? [66, 34, 70] : [60, 40, 66], [8, st.layer === 'struct' ? 12 : 16, 15]);
      caption(Ly.sheet, Ly.n + ' layout', Ly.d);
    }
    $('#north').hidden = !north;
    $('#tblock').hidden = !ortho;
    const lg = $('#legend'); lg.hidden = !legend;
    if (legend) lg.innerHTML = legend.map(([c, t]) => `<div><i style="background:${c}"></i>${t}</div>`).join('');
    $('#sub').innerHTML = sub(); $('#sub').hidden = st.tab === 'details';
    document.querySelectorAll('#tabs button').forEach(b => b.setAttribute('aria-current', b.dataset.tab === st.tab ? 'page' : 'false'));
    try { history.replaceState(null, '', '#' + st.tab); } catch (e) { }
  }

  /* ---------- events ---------- */
  $('#tabs').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.tab === 'details') { openDetails(); return; }
    st.tab = b.dataset.tab; closeDetails(); apply();
  });
  $('#sub').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b || b.disabled) return;
    const [k, v] = b.dataset.k.split(':');
    if (k === 'spin') { st.spin = !st.spin; }
    else if (k === 'view') st.view = v; else if (k === 'lv') st.lv = +v; else if (k === 'fmode') st.fmode = v;
    else if (k === 'ilv') { st.ilv = +v; if (st.room === 'Terrace') st.room = 'Drawing'; } else if (k === 'room') st.room = v; else if (k === 'layer') st.layer = v;
    apply();
  });
  function openDetails() { $('#details').hidden = false; document.body.classList.add('det'); $('#details').focus(); document.querySelector('#tabs [data-tab=details]').setAttribute('aria-current', 'page'); }
  function closeDetails() { $('#details').hidden = true; document.body.classList.remove('det'); document.querySelector('#tabs [data-tab=details]').setAttribute('aria-current', 'false'); }
  $('#detClose').addEventListener('click', () => { closeDetails(); apply(); });
  $('#help').addEventListener('click', () => $('#helpdlg').hidden = false);
  $('#helpOk').addEventListener('click', () => { $('#helpdlg').hidden = true; try { localStorage.setItem('rk-help', '1'); } catch (e) { } });
  addEventListener('keydown', e => { if (e.key === 'Escape') { $('#helpdlg').hidden = true; if (!$('#details').hidden) { closeDetails(); apply(); } } });
  addEventListener('resize', () => { R.setSize(innerWidth, innerHeight, false); persp.aspect = innerWidth / innerHeight; persp.updateProjectionMatrix(); if (cam !== persp) fitOrtho(cam); });

  /* start */
  R.setSize(innerWidth, innerHeight, false);
  const h0 = (location.hash || '').slice(1); if (['outside', 'floors', 'inside', 'services'].includes(h0)) st.tab = h0;
  apply();
  if (h0 === 'details') openDetails();
  let seen = null; try { seen = localStorage.getItem('rk-help'); } catch (e) { }
  if (!seen && !navigator.webdriver) $('#helpdlg').hidden = false;
  (function loop() { requestAnimationFrame(loop); ctl.update(); R.render(S, cam); })();
  window.__app = { st, apply, openDetails, closeDetails };
})();
