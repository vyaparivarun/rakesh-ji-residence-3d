/* Services: electrical, water supply, drainage, rain water. Indicative layouts. */
(function () {
  const T = THREE, Y = H.levelY, WH = H.dim.WH, RY = H.dim.RY;
  const L = H.mep = { elec: new T.Group(), water: new T.Group(), drain: new T.Group(), rain: new T.Group() };
  Object.values(L).forEach(g => { g.visible = false; H.scene.add(g); });
  const mk = (c, e = .45) => new T.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: e, roughness: .5 });
  const m = { cond: mk('#ff8f00'), light: mk('#ffd600', .9), sock: mk('#fafafa', .2), pow: mk('#e53935'), ac: mk('#1e88e5'), tv: mk('#8e24aa'),
    sw: mk('#43a047'), db: mk('#37474f', .2), earth: mk('#2e7d32'), cold: mk('#1976d2'), hot: mk('#e53935'), rise: mk('#2e7d32'),
    soil: mk('#6d4c41', .25), waste: mk('#a1887f', .3), cham: mk('#4e342e', .2), rain: mk('#00acc1'), tank: mk('#455a64', .2) };
  H.mepMats = Object.values(m);

  const up = new T.Vector3(0, 1, 0);
  function seg(g, a, b, r, mm) {
    const A = new T.Vector3(...a), B = new T.Vector3(...b), len = A.distanceTo(B); if (len < 1e-3) return;
    const c = new T.Mesh(new T.CylinderGeometry(r, r, len, 10), mm);
    c.position.copy(A).add(B).multiplyScalar(.5); c.quaternion.setFromUnitVectors(up, B.clone().sub(A).normalize()); g.add(c);
  }
  function run(g, pts, r, mm) {
    for (let i = 0; i < pts.length - 1; i++) seg(g, pts[i], pts[i + 1], r, mm);
    pts.slice(1, -1).forEach(p => { const s = new T.Mesh(new T.SphereGeometry(r * 1.2, 10, 8), mm); s.position.set(...p); g.add(s); });
  }
  function pt(g, x, y, z, mm, s = .38) { const b = new T.Mesh(new T.BoxGeometry(s, s, s), mm); b.position.set(x, y, z); g.add(b); }
  function ball(g, x, y, z, mm, r = .32) { const b = new T.Mesh(new T.SphereGeometry(r, 14, 10), mm); b.position.set(x, y, z); g.add(b); }
  function chamber(g, x, z, mm = m.cham, s = 1.4) { H.box(g, x - s / 2, -1.8, z - s / 2, x + s / 2, .06, z + s / 2, mm); }
  const lab = (g, t, x, y, z, w = 6) => g.add(H.sprite(t, x, y, z, w));

  /* ---------- Electrical ---------- */
  const E = L.elec;
  const lights = [[6, 8.6], [12.4, 7.3], [8.3, 12.6], [9.2, 21.4], [3.6, 24.6], [3.2, 19.2], [13.7, 28.8]];
  const fans = [[6, 5.2], [10, 15.8], [9.2, 24]];
  // [x, z, height above floor, kind]
  const pts = [[3.2, .85, 1.2, 's'], [8.9, .85, 1.2, 's'], [13.8, .85, 1.2, 's'], [6.1, 10.25, 1.2, 's'], [12.8, .85, 7.6, 'ac'],
    [6.25, 14.6, 1.5, 's'], [6.25, 15.1, 1.5, 'tv'], [6.25, 16.4, 7.6, 'ac'], [14.2, 12.3, 1.2, 's'], [11.75, 21.6, 1.2, 's'],
    [5.75, 21.3, 4.5, 'p'], [.8, 22.2, 4, 'p'], [.8, 26.8, 4, 'p'], [3.5, 29.2, 4.5, 'p'], [1.5, 24, 7.2, 'p'],
    [12.6, 4.45, 7.6, 'p'], [10.65, 5.9, 4.2, 's'], [14.2, 7.7, 7.2, 's'], [5.2, 29.2, 7.6, 's'], [11.9, 28.0, 1.2, 's']];
  const sbs = [[6.55, 10.27], [6.22, 17.05], [5.77, 23.25], [13.4, 10.73], [11.6, 28.0]];
  const km = { s: m.sock, p: m.pow, ac: m.ac, tv: m.tv };
  [0, 1, 2].forEach(i => {
    const y = Y(i), cy = y + WH - .3, db = [6.68, y + 5.8, 21.45];
    pt(E, ...db, m.db, .7);
    run(E, [db, [6.68, cy, 21.45]], .07, m.cond);
    const home = (x, z) => run(E, [[6.68, cy, 21.45], [6.68, cy, z], [x, cy, z]], .06, m.cond);
    lights.forEach(([x, z]) => { ball(E, x, cy - .1, z, m.light); home(x, z); });
    fans.forEach(([x, z]) => { ball(E, x, cy - .1, z, m.light, .22); pt(E, x, cy - .6, z, m.light, .25); home(x, z); });
    pts.forEach(([x, z, h, k]) => { pt(E, x, y + h, z, km[k], .42); home(x, z); run(E, [[x, cy, z], [x, y + h, z]], .05, m.cond); });
    sbs.forEach(([x, z]) => { pt(E, x, y + 4, z, m.sw, .5); run(E, [[x, cy, z], [x, y + 4, z]], .05, m.cond); });
  });
  // meter + sub-main riser
  pt(E, 11.75, Y(0) + 5, 28.1, m.db, 1.1);
  run(E, [[11.75, Y(0) + 5, 28.1], [11.75, Y(0) + WH - .6, 28.1], [6.9, Y(0) + WH - .6, 28.1], [6.9, Y(0) + WH - .6, 21.45], [6.9, Y(2) + 5.8, 21.45]], .12, m.pow);
  run(E, [[6.9, Y(2) + 5.8, 21.45], [6.9, RY + 6, 21.45]], .07, m.cond);
  ball(E, 7.1, RY + 7.6, 18.6, m.light);
  [[13.6, 29], [17.2, 12]].forEach(([x, z]) => { H.cyl(E, x, -.4, z, .45, .45, .5, m.earth); });
  run(E, [[13.6, .1, 29], [11.75, .1, 29], [11.75, Y(0) + 5, 28.4]], .05, m.earth);
  lab(E, ['Meter + main switch', 'GF porch'], 11.75, 9.4, 33, 6.5);
  lab(E, ['DB on every floor', '8-way MCB + RCCB'], 6.7, Y(1) + 7.2, 34, 6.5);
  lab(E, 'Earth pits ×2', 15.5, 3.2, 33, 4.8);
  lab(E, ['Conduits in slab', '25 mm PVC'], 4, Y(2) + WH + 2.5, 34, 6);
  lab(E, 'AC outdoor units', 18.5, Y(1) + 2, 12, 5.2);

  /* ---------- Water supply ---------- */
  const W = L.water;
  H.box(W, 9.4, -4, 28.3, 12.1, Y(0) - .05, 29.5, m.tank);         // sump
  pt(W, 11.6, Y(0) + .4, 28.7, m.tank, .8);                         // pump
  run(W, [[10.75, -1, 44], [10.75, -1, 29.6], [10.75, -.4, 29.2]], .1, m.rise);  // municipal
  run(W, [[11.6, Y(0) + .6, 28.7], [12.85, Y(0) + .6, 28.7], [12.85, Y(0) + .6, 28.25], [12.85, RY + .6, 28.25], [7.25, RY + .6, 28.25], [7.25, RY + .6, 14.0], [7.25, RY + 13.8, 14.0], [3.2, RY + 13.8, 14.0], [3.2, RY + 13.2, 14.0]], .11, m.rise);
  // down-takes from tank
  run(W, [[5.1, RY + 9.4, 14.8], [6.85, RY + 9.4, 14.8], [6.85, RY + .35, 14.8], [14.4, RY + .35, 14.8], [14.4, RY + .35, 5.9], [15.25, RY + .35, 5.9], [15.25, Y(0) + 3, 5.9]], .12, m.cold);
  run(W, [[6.85, RY + .35, 14.8], [6.85, RY + .35, 29.3], [5, RY + .35, 29.3], [5, RY + .35, 30.55], [5, Y(0) + 3.6, 30.55]], .12, m.cold);
  [0, 1, 2].forEach(i => {
    const y = Y(i);
    run(W, [[15.25, y + 3, 5.9], [14.1, y + 3, 5.9], [14.1, y + 3, 9.1], [13.95, y + 2.9, 9.1]], .07, m.cold);
    run(W, [[14.1, y + 3, 5.9], [14.1, y + 3, 4.75], [11.3, y + 3, 4.75], [11.3, y + 2.7, 4.75]], .07, m.cold);
    run(W, [[13.75, y + 3, 4.75], [13.75, y + 4.3, 4.75]], .06, m.cold);
    run(W, [[12.6, y + 3, 4.75], [12.6, y + 6, 4.75]], .06, m.cold);
    run(W, [[12.95, y + 6.6, 4.62], [13.6, y + 6.6, 4.62], [13.6, y + 4.3, 4.62]], .06, m.hot);
    run(W, [[12.25, y + 6.6, 4.62], [11.15, y + 6.6, 4.62], [11.15, y + 2.75, 4.62]], .06, m.hot);
    run(W, [[5, y + 3.6, 30.55], [5, y + 3.6, 29.0], [3.7, y + 3.6, 29.0], [3.7, y + 3.2, 29.0]], .07, m.cold);
    if (i) run(W, [[5, y + 2.6, 30.55], [7.4, y + 2.6, 30.55], [7.4, y + 2.6, 29.8]], .05, m.cold);
  });
  lab(W, ['Overhead tank', '1,000 L'], 3.2, RY + 17.5, 14.5, 5.2);
  lab(W, ['Underground sump 2,000 L', '+ 0.5 HP pump'], 10.8, 6, 36, 7);
  lab(W, ['Toilet riser', '1″ CPVC'], 19, Y(1) + 3, 5.9, 5);
  lab(W, ['Kitchen riser', '1″ CPVC'], 4, Y(2) + 5, 34, 5);
  lab(W, 'Municipal supply', 10.8, 2, 45, 5.5);
  lab(W, 'Hot water from geyser', 19, Y(2) + 6.6, 3.5, 6.2);

  /* ---------- Drainage ---------- */
  const D = L.drain;
  run(D, [[15.3, -1.3, 9.3], [15.3, RY + 6.5, 9.3]], .2, m.soil);
  H.cyl(D, 15.3, RY + 6.5, 9.3, .35, .2, .6, m.soil);
  run(D, [[4.0, -1.3, 30.6], [4.0, RY + 6, 30.6]], .16, m.waste);
  H.cyl(D, 4, RY + 6, 30.6, .3, .16, .5, m.waste);
  [0, 1, 2].forEach(i => {
    const y = Y(i), d = y - .75;
    run(D, [[13.6, y + .5, 9.1], [13.6, d, 9.1], [15.3, d, 9.1]], .15, m.soil);
    run(D, [[11.2, y + 2.3, 4.8], [11.2, d, 4.8], [12.4, d, 4.8], [12.4, d, 9.3], [13.6, d, 9.3]], .1, m.waste);
    H.cyl(D, 12.4, y, 7, .3, .3, .06, m.cham);
    run(D, [[12.4, y, 7], [12.4, d, 7]], .08, m.waste);
    run(D, [[3.6, y + 2.4, 28.6], [3.6, d, 28.6], [4, d, 28.6], [4, d, 30.6]], .1, m.waste);
  });
  run(D, [[15.3, -1.3, 9.3], [16.6, -1.3, 9.3], [16.6, -1.5, 22], [16.6, -1.6, 36]], .22, m.soil);
  run(D, [[4, -1.3, 30.6], [4, -1.4, 31.8], [4, -1.5, 36], [16.6, -1.6, 36]], .16, m.waste);
  chamber(D, 16.6, 9.3); chamber(D, 16.6, 22); chamber(D, 4, 31.8, m.cham, 1.2); H.cyl(D, 16.6, -2, 36, 1.2, 1.2, 2.1, m.cham);
  lab(D, ['Soil & vent pipe 4″', 'vent above terrace'], 19.5, RY + 5, 9.3, 6.5);
  lab(D, ['Kitchen waste stack 3″'], 4, RY + 8.5, 33, 6);
  lab(D, 'Inspection chambers', 20.5, 2.5, 16, 5.5);
  lab(D, 'Gully trap', 4, 2.4, 34.5, 3.8);
  lab(D, 'To municipal sewer', 16.6, 3, 40, 5.5);

  /* ---------- Rain water ---------- */
  const R = L.rain;
  [[.9, .9], [29.4, 29.4]].forEach(([z]) => {
    run(R, [[14.6, RY + .2, z], [15.55, RY + .2, z], [15.55, .3, z], [16.1, .1, z]], .17, m.rain);
  });
  [1, 2].forEach(i => run(R, [[14.9, Y(i) + .1, 29.0], [15.55, Y(i) + .1, 29.0]], .08, m.rain));
  H.box(R, 15.4, -.4, -12, 16.0, .05, 31, m.cham);
  [[11, 6, 0], [11, 24, Math.PI]].forEach(([x, z, r]) => R.add(H.flat('slope 1:100 →', x, RY + .1, z, 6, { color: '#006064', rot: r - Math.PI / 2 })));
  lab(R, ['Rain water pipe 4″', 'rear corner'], 19.5, RY - 4, .9, 6);
  lab(R, ['Rain water pipe 4″', 'front corner'], 19.5, RY - 4, 29.4, 6);
  lab(R, 'Gali drain', 19.5, 1.6, -6, 4.2);

  H.legend = {
    elec: [['#ffd600', 'Light / fan point'], ['#fafafa', '6 A socket'], ['#e53935', '16 A power / sub-main'], ['#1e88e5', 'AC point'], ['#8e24aa', 'TV / data'], ['#43a047', 'Switch board'], ['#37474f', 'Meter / DB'], ['#ff8f00', 'Conduit']],
    water: [['#2e7d32', 'Pump to tank (rising main)'], ['#1976d2', 'Cold water'], ['#e53935', 'Hot water'], ['#455a64', 'Sump, pump, tank']],
    drain: [['#6d4c41', 'Soil pipe (WC) 4″'], ['#a1887f', 'Waste pipe (basin, sink, floor trap)'], ['#4e342e', 'Chambers, traps']],
    rain: [['#00acc1', 'Rain water pipe 4″'], ['#4e342e', 'Gali drain']],
    struct: [['#c0392b', 'Columns 9″×12″'], ['#e67e22', 'Beams 9″×15″'], ['#7f8c8d', 'Footings ~4′×4′']]
  };
})();
