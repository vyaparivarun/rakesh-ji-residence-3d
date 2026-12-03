/* Architectural annotation: wall poché, dimension chains, grid bubbles, door/window tags,
   room labels, section line, drawing titles, level markers for elevations. */
(function () {
  const T = THREE, S = H.scene, Y = H.levelY, WH = H.dim.WH, RY = H.dim.RY;
  const ink = new T.MeshBasicMaterial({ color: '#1d2228' });
  const poche = new T.MeshBasicMaterial({ color: '#2b2f36' });
  const gridM = new T.MeshBasicMaterial({ color: '#0b4f8a', transparent: true, opacity: .35, depthWrite: false });
  const red = new T.MeshBasicMaterial({ color: '#c62828' });
  H.annMats = [ink, poche, gridM, red];

  const fmt = v => { let i = Math.round(v * 12), f = Math.floor(i / 12), n = i - f * 12; return `${f}′-${n}″`; };
  H.fmt = fmt;
  const bx = (g, x1, y1, z1, x2, y2, z2, m) => { const b = H.box(g, x1, y1, z1, x2, y2, z2, m); b.renderOrder = 12; return b; };

  // site words painted on ground
  const words = new T.Group(); S.add(words); H.siteWords = words;
  words.add(H.flat('ROAD', 7.5, .07, 47, 22, { color: '#ffffff', size: 92 }));
  words.add(H.flat('GALI', 21.2, .07, 12, 20, { color: '#3e3a35', rot: Math.PI / 2, size: 92 }));
  words.add(H.flat('OTHER PLOT', -9.5, .07, 15, 24, { color: '#5b5346', rot: Math.PI / 2, size: 80, w: 768 }));

  function dim(g, axis, a, b, off, y, text) {
    const t = .05, k = .45;
    if (axis === 'x') {
      bx(g, a, y, off - t, b, y + .02, off + t, ink);
      [a, b].forEach(p => { const s = bx(g, p - .04, y, off - k, p + .04, y + .02, off + k, ink); s.rotation.y = Math.PI / 4; });
      g.add(H.flat(text || fmt(b - a), (a + b) / 2, y + .03, off - .75, Math.min(3.4, (b - a) * .9), { size: 70, color: '#1d2228' }));
    } else {
      bx(g, off - t, y, a, off + t, y + .02, b, ink);
      [a, b].forEach(p => { const s = bx(g, off - k, y, p - .04, off + k, y + .02, p + .04, ink); s.rotation.y = Math.PI / 4; });
      g.add(H.flat(text || fmt(b - a), off - .75, y + .03, (a + b) / 2, Math.min(3.4, (b - a) * .9), { size: 70, color: '#1d2228', rot: Math.PI / 2 }));
    }
  }
  function chain(g, axis, stops, off, y) { for (let i = 0; i < stops.length - 1; i++) dim(g, axis, stops[i], stops[i + 1], off, y); }
  function bubble(g, t, x, y, z) { g.add(H.flat(t, x, y, z, 1.5, { w: 128, h: 128, bg: '#ffffff', circle: true, border: '#0b4f8a', size: 70, color: '#0b4f8a' })); }

  const gridX = [['A', .375], ['B', 6.1], ['C', 12.2], ['D', 14.625]];
  const gridZ = [['1', .5], ['2', 10.5], ['3', 20.4], ['4', 27.6], ['5', 29.8]];
  const roomLab = (gf) => [['BEDROOM', '12′-0″ × 11′-0″', 6, 5.2], ['TOILET', '5′-0″ × 6′-8″', 12.4, 7.3], ['STAIRS', '5′-6″ × 11′-0″', 3.3, 15.2],
    ['DRAWING / DINING', '11′-6″ × 18′-0″', 9.6, 18.8], ['KITCHEN', '5′-7″ × 9′-8″', 3.3, 24.4], [gf ? 'PORCH' : 'BALCONY', '3′-0″ wide', 10.3, 28.9]];

  H.plans = [];
  H.levels.forEach((lv, k) => {
    const g = new T.Group(); g.visible = false; S.add(g); H.plans.push(g);
    const y = k < 3 ? Y(k) + WH + .05 : RY + 13.8;
    // poché
    if (k < 3) H.caps.filter(c => c.lv === k).forEach(c => bx(g, c.x1, y - .03, c.z1, c.x2, y, c.z2, poche));
    // grid
    gridX.forEach(([n, x]) => { bx(g, x - .03, y + .01, -5.4, x + .03, y + .02, 33.6, gridM); bubble(g, n, x, y + .05, -6.3); });
    gridZ.forEach(([n, z]) => { bx(g, -5.4, y + .01, z - .03, 19.2, y + .02, z + .03, gridM); bubble(g, n, -6.3, y + .05, z); });
    // dimensions
    chain(g, 'x', [0, 6.2, 10.4, 15], -2, y); dim(g, 'x', 0, 15, -3.9, y, '15′-0″');
    chain(g, 'z', [0, 10.5, 20.3, 30], -2, y); dim(g, 'z', 0, 30, -3.9, y, '30′-0″');
    chain(g, 'z', [0, 4.2, 10.5, 21, 30], 17.4, y);
    chain(g, 'x', [0, 6.55, 12.55, 15], 32.2, y);
    // section line A-A
    for (let z = -4.6; z < 34; z += 1.6) bx(g, 8.55, y + .02, z, 8.65, y + .03, z + .9, red);
    [[-5.4], [34.4]].forEach(([z]) => { g.add(H.flat('A', 8.6, y + .05, z, 1.5, { w: 128, h: 128, bg: '#ffffff', circle: true, border: '#c62828', color: '#c62828', size: 70 })); g.add(H.flat('◀', 7.2, y + .05, z, 1.2, { w: 128, h: 128, color: '#c62828', size: 90 })); });
    // title under plan
    g.add(H.flat(lv.name.toUpperCase() + ' PLAN', 7.5, y + .05, 36.3, 13, { w: 1024, h: 110, size: 74, wt: 800 }));
    g.add(H.flat(`${lv.sheet}  ·  FFL +${fmt(k < 3 ? Y(k) : RY)}  ·  Scale NTS`, 7.5, y + .05, 37.8, 11, { w: 1024, h: 90, size: 50, wt: 600, color: '#4a5260' }));
    if (k < 3) {
      roomLab(k === 0).forEach(([n, s, x, z]) => {
        g.add(H.flat(n, x, y + .06, z - .45, Math.min(5.4, n.length * .5 + 1.2), { w: 640, h: 110, size: 74, wt: 800, bg: 'rgba(255,255,255,.88)', border: 'none', round: 18 }));
        g.add(H.flat(s, x, y + .06, z + .55, 3.6, { w: 512, h: 100, size: 62, wt: 600, color: '#3a4250', bg: 'rgba(255,255,255,.88)', border: 'none', round: 18 }));
      });
      g.add(H.flat('UP ↑', 2.0, y + .06, 18.6, 1.8, { w: 256, h: 110, size: 70, color: '#0b4f8a' }));
    } else {
      [['STAIR CABIN (MUMTY)', 3.3, 21.6, 5.6], ['OHT 1,000 L', 3.3, 17.1, 3.8], ['OPEN TERRACE', 10.6, 14.5, 5], ['3′-6″ PARAPET', 10.6, 1.6, 4.4], ['slope 1:100 to RWP', 10.6, 25, 5.4]].forEach(([n, x, z, w]) =>
        g.add(H.flat(n, x, y + .06, z, w, { w: 768, h: 120, size: 70, wt: 800, bg: 'rgba(255,255,255,.88)', border: 'none', round: 18 })));
    }
    H.tags.filter(t => t.lv === k).forEach(t => g.add(H.flat(t.tag, t.x, y + .07, t.z, 1.25, { w: 200, h: 110, bg: '#fffbe6', border: '#b7791f', round: 50, size: 58, color: '#7a4b00' })));
  });

  /* level markers for elevations / section */
  const marks = H.levelMarks = new T.Group(); marks.visible = false; S.add(marks);
  const LVLS = [['Road / GL', 0, '±0′-0″'], ['Plinth / GF', 1.5, '+1′-6″'], ['First floor', 11.5, '+11′-6″'], ['Second floor', 21.5, '+21′-6″'], ['Terrace', 31.5, '+31′-6″'], ['Parapet', 35, '+35′-0″'], ['Stair cabin top', 40.5, '+40′-6″']];
  const dashM = new T.LineDashedMaterial({ color: '#0b4f8a', dashSize: .8, gapSize: .5, transparent: true, opacity: .8 });
  const sprites = [];
  LVLS.forEach(([n, y, v]) => {
    const pts = [[-1.5, -1.5], [16.8, -1.5], [16.8, 31.8], [-1.5, 31.8], [-1.5, -1.5]].map(([x, z]) => new T.Vector3(x, y, z));
    const ln = new T.Line(new T.BufferGeometry().setFromPoints(pts), dashM); ln.computeLineDistances(); marks.add(ln);
    const sp = H.sprite([{ t: '▽ ' + v, color: '#0b4f8a' }, { t: n }], 0, y === 0 ? -1.6 : y + 1.3, 0, 6.4, { w: 460, h: 150, bg: 'rgba(255,255,255,.9)', border: 'none' });
    marks.add(sp); sprites.push(sp);
  });
  H.placeLevelLabels = function (view) {
    const p = { front: [-6, 31], left: [0, -6], right: [15.3, 36.5], rear: [21, 0], section: [8.6, 35.5] }[view] || [-5, 31];
    sprites.forEach(s => { s.position.x = p[0]; s.position.z = p[1]; });
  };
})();
