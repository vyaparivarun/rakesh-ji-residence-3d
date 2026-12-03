/* Building geometry. 1 unit = 1 ft. x: north 0 -> south 15. z: rear/east 0 -> road/west 30. y up. */
(function () {
  const T = THREE;
  const PL = 1.5, FH = 10, WH = 9.5, RY = PL + 3 * FH;
  H.dim = { PL, FH, WH, RY };
  H.levelY = i => PL + i * FH;

  const M = (c, o = {}) => new T.MeshStandardMaterial(Object.assign({ color: c, roughness: .85, metalness: 0 }, o));
  const mat = H.mat = {
    ext: M('#eadcc3'), intw: M('#f3f0e9'), slab: M('#efebe2'), clad: M('#8b7766', { roughness: .95 }),
    plinth: M('#9a8f80'), terrace: M('#b8916d'), floor: M('#e6dfd2', { roughness: .55 }), bal: M('#b9a58f'),
    wet: M('#cfd6d8'), stair: M('#c9c3b8', { roughness: .5 }),
    wood: M('#7f5233', { roughness: .7 }), woodL: M('#b98b5e'), glass: M('#8fb8cc', { transparent: true, opacity: .42, roughness: .1, metalness: .2 }),
    rail: M('#2b2f35', { metalness: .6, roughness: .4 }), white: M('#ffffff', { roughness: .3 }), fab: M('#cfc7ba'),
    sofa: M('#5d6c7a'), granite: M('#2a2a2c', { roughness: .3 }), steel: M('#b8bec4', { metalness: .7, roughness: .3 }),
    tank: M('#22272b'), pot: M('#a5583a'), leaf: M('#4f7d3a'), rug: M('#a8644a'), tv: M('#111111', { roughness: .2 }),
    lamp: M('#fff6d8', { emissive: '#ffe9a8', emissiveIntensity: .9 }), dark: M('#3b3f45'), curtain: M('#c7a46a'),
    stone: M('#6f6963', { roughness: .95 }), teak: M('#5e3519', { roughness: .55 }), sheet: M('#25282c', { metalness: .5, roughness: .45 }),
    gold: M('#c9a24a', { metalness: .8, roughness: .35 }), slat: M('#9c6a3c', { roughness: .6 }), marble: M('#f1eee8', { roughness: .25 })
  };
  H.siteMat = {
    road: M('#4a4d52', { roughness: 1 }), gali: M('#a9a49b', { roughness: 1 }), ground: M('#c7bfa8', { roughness: 1 }),
    nbr: M('#d4cdc0', { transparent: true, opacity: .55 }), mark: new T.MeshBasicMaterial({ color: '#f4f4f0' })
  };
  H.bldMats = Object.values(mat);

  const S = H.scene = new T.Scene();

  function box(g, x1, y1, z1, x2, y2, z2, m) {
    const w = x2 - x1, h = y2 - y1, d = z2 - z1; if (w <= 0 || h <= 0 || d <= 0) return null;
    const me = new T.Mesh(new T.BoxGeometry(w, h, d), m);
    me.position.set(x1 + w / 2, y1 + h / 2, z1 + d / 2);
    g.add(me); return me;
  }
  function cyl(g, x, y, z, r1, r2, h, m, seg = 20) { const me = new T.Mesh(new T.CylinderGeometry(r1, r2, h, seg), m); me.position.set(x, y + h / 2, z); g.add(me); return me; }
  H.box = box; H.cyl = cyl;

  H.tags = [];   // door/window tags for plans {lv, tag, x, z}
  H.caps = [];   // wall footprints for plan poché {lv, x1,z1,x2,z2}

  // axis 'x': wall runs along x from a..b, thickness c1..c2 in z. axis 'z': runs along z, thickness in x.
  function wall(g, lv, axis, a, b, c1, c2, y0, h, ops = [], m = mat.ext) {
    const B = (p, q, ya, yb, mm = m, k1 = c1, k2 = c2) => axis === 'x' ? box(g, p, ya, k1, q, yb, k2, mm) : box(g, k1, ya, p, k2, yb, q, mm);
    const cap = (p, q) => { if (lv == null || q <= p) return; H.caps.push(axis === 'x' ? { lv, x1: p, z1: c1, x2: q, z2: c2 } : { lv, x1: c1, z1: p, x2: c2, z2: q }); };
    let cur = a; const mid = (c1 + c2) / 2;
    ops.slice().sort((u, v) => u.a - v.a).forEach(o => {
      if (o.a > cur) { B(cur, o.a, y0, y0 + h); cap(cur, o.a); }
      if (o.s > 0) B(o.a, o.b, y0, y0 + o.s);
      B(o.a, o.b, y0 + o.t, y0 + h);
      if (o.k === 'win' || o.k === 'glass') {
        B(o.a, o.b, y0 + o.s, y0 + o.t, mat.glass, mid - .04, mid + .04);
        B(o.a, o.a + .12, y0 + o.s, y0 + o.t, mat.rail, mid - .08, mid + .08);
        B(o.b - .12, o.b, y0 + o.s, y0 + o.t, mat.rail, mid - .08, mid + .08);
        const mm = (o.a + o.b) / 2; B(mm - .05, mm + .05, y0 + o.s, y0 + o.t, mat.rail, mid - .08, mid + .08);
        B(o.a, o.b, y0 + o.s, y0 + o.s + .12, mat.rail, mid - .08, mid + .08); B(o.a, o.b, y0 + o.t - .12, y0 + o.t, mat.rail, mid - .08, mid + .08);
      }
      if (o.k === 'shut') { B(o.a, o.b, y0, y0 + o.t, mat.wood, mid - .1, mid + .1); }
      if (o.k === 'grill') { for (let p = o.a + .15; p < o.b; p += .4) B(p, p + .07, y0, y0 + o.t, mat.rail, mid - .05, mid + .05); }
      if (o.k === 'door') {
        const w = o.b - o.a, sw = o.sw || 1, e = sw > 0 ? c2 : c1, hx = o.hinge === 'b' ? o.b - .15 : o.a;
        if (axis === 'x') box(g, hx, y0, Math.min(e, e + sw * w), hx + .15, y0 + o.t - .05, Math.max(e, e + sw * w), mat.woodL);
        else box(g, Math.min(e, e + sw * w), y0, hx, Math.max(e, e + sw * w), y0 + o.t - .05, hx + .15, mat.woodL);
      }
      if (o.ch) { const d = o.ch, e = d > 0 ? c2 : c1, f = e + d * 1.6; B(o.a - .6, o.b + .6, y0 + o.t, y0 + o.t + .25, mat.slab, Math.min(e, f), Math.max(e, f)); }
      if (o.tag && lv != null) {
        const c = (o.a + o.b) / 2, off = mid + (o.tside || 1) * 1.1;
        H.tags.push(axis === 'x' ? { lv, tag: o.tag, x: c, z: off } : { lv, tag: o.tag, x: off, z: c });
      }
      cur = o.b;
    });
    if (cur < b) { B(cur, b, y0, y0 + h); cap(cur, b); }
  }
  H.wall = wall;

  function plant(g, x, y, z, s = 1) { cyl(g, x, y, z, .55 * s, .4 * s, 1.1 * s, mat.pot); const l = new T.Mesh(new T.IcosahedronGeometry(1.05 * s, 1), mat.leaf); l.position.set(x, y + 2 * s, z); g.add(l); }
  function fan(g, x, y, z) {
    cyl(g, x, y - .9, z, .05, .05, .9, mat.dark, 8); cyl(g, x, y - 1.2, z, .35, .35, .3, mat.white, 16);
    for (let k = 0; k < 3; k++) { const b = new T.Mesh(new T.BoxGeometry(1.9, .04, .35), mat.white); const a = k * 2.094; b.position.set(x + Math.cos(a) * 1.15, y - 1.05, z + Math.sin(a) * 1.15); b.rotation.y = -a; g.add(b); }
  }
  function lamp(g, x, y, z, r = .55) { cyl(g, x, y - .12, z, r, r, .12, mat.lamp, 24); }
  function sb(g, x1, z1, x2, z2, y) { box(g, x1, y + 3.7, z1, x2, y + 4.4, z2, mat.white); }

  /* ---------- site ---------- */
  const site = H.site = new T.Group(); S.add(site);
  box(site, -160, -1, -160, 180, 0, 190, H.siteMat.ground).name = 'ground';
  box(site, -160, -.95, 30.3, 180, .02, 58, H.siteMat.road);
  for (let x = -150; x < 175; x += 10) box(site, x, .02, 43.8, x + 5, .05, 44.2, H.siteMat.mark);
  box(site, 15.3, -.95, -160, 27, .03, 30.3, H.siteMat.gali);
  box(site, -160, .03, 30.3, 180, .25, 31.3, mat.plinth); // footpath kerb
  const nbrs = H.nbrs = new T.Group(); S.add(nbrs);
  box(nbrs, -15.5, 0, 0, -.05, 30.5, 30, H.siteMat.nbr); box(nbrs, 0, 0, -30, 15.3, 21.5, -.05, H.siteMat.nbr);
  box(nbrs, 27, 0, 0, 42, 21.5, 30, H.siteMat.nbr); box(nbrs, -15.5, 0, -30, -.05, 21.5, -.05, H.siteMat.nbr);
  box(nbrs, 27, 0, -30, 42, 31, -.05, H.siteMat.nbr);

  /* ---------- building ---------- */
  const bld = H.bld = new T.Group(); S.add(bld);
  const base = new T.Group(); bld.add(base); H.base = base;
  box(base, 0, 0, 0, 15.3, PL, 30.3, mat.plinth);
  // entrance steps from road (3 risers of 6")
  box(base, 7.6, 0, 30.3, 14.25, 1.0, 30.95, mat.stair); box(base, 7.6, 0, 30.95, 14.25, .5, 31.6, mat.stair);
  H.levels.forEach(l => l.g = null);
  const LV = H.lv = [];

  function stairs(g, y0, top = true) {
    const xa = .75, xm = 3.27, xb = 5.8;
    for (let i = 0; i < 10; i++) { const t = y0 + (i + 1) * .5, z2 = 17 - i * .4; box(g, xa, Math.max(y0, t - 1.3), z2 - .4, xm - .02, t, z2, mat.stair); }
    box(g, xa, y0 + 4.5, 10.7, xb, y0 + 5, 13, mat.stair);
    for (let i = 0; i < 9; i++) { const t = y0 + 5 + (i + 1) * .5, z1 = 13 + i * .444; box(g, xm + .02, Math.max(y0 + 4.5, t - 1.3), z1, xb, t, z1 + .444, mat.stair); }
    box(g, xm - .06, y0 + .5, 16.9, xm + .06, y0 + 8.7, 17.02, mat.rail);
    const r1 = new T.Mesh(new T.BoxGeometry(.1, .1, 6.4), mat.rail); r1.position.set(xm - .1, y0 + 2.5 + 3, 15); r1.rotation.x = Math.atan2(5, 4); g.add(r1);
    const r2 = r1.clone(); r2.position.set(xm + .1, y0 + 8, 15); r2.rotation.x = -Math.atan2(5, 4); g.add(r2);
    lamp(g, 3.2, y0 + WH, 19.2, .4);
  }
  function slabWithHole(g, y, m) {
    const X2 = 15.3, Z2 = 30.3;
    box(g, 0, y, 0, X2, y + .5, 10.7, m); box(g, 0, y, 17, X2, y + .5, Z2, m);
    box(g, 0, y, 10.7, .75, y + .5, 17, m); box(g, 5.8, y, 10.7, X2, y + .5, 17, m);
  }
  function interiors(g, y, gf) {
    // bedroom
    box(g, .75, y, .75, 2.6, y + 7, 10.25, mat.wood); box(g, 2.58, y + 3.4, 1, 2.62, y + 3.5, 10, mat.steel);
    box(g, 3.5, y, .8, 8.6, y + 1.3, 7.4, mat.wood); box(g, 3.6, y + 1.3, 1.1, 8.5, y + 2, 7.3, mat.white);
    box(g, 3.5, y, .75, 8.6, y + 3.6, 1.05, mat.wood);
    box(g, 4, y + 2, 1.3, 5.8, y + 2.4, 2.5, mat.fab); box(g, 6.3, y + 2, 1.3, 8.1, y + 2.4, 2.5, mat.fab);
    box(g, 3.6, y + 2, 4.6, 8.5, y + 2.15, 7.3, mat.rug);
    box(g, 8.9, y, .8, 10, y + 1.8, 2.1, mat.woodL); box(g, 11, y, .8, 13.6, y + 2.6, 2.2, mat.woodL); box(g, 11.6, y + 3.2, .78, 13, y + 6.2, .85, mat.glass);
    box(g, 9.5, y + 7.2, .75, 12.6, y + 8.2, 1.5, mat.white);                 // bedroom AC indoor unit
    box(g, 14.15, y + 1, .8, 14.25, y + 7.6, 1.5, mat.curtain); box(g, 14.15, y + 1, 3.5, 14.25, y + 7.6, 4.1, mat.curtain);
    fan(g, 6, y + WH, 5.2); lamp(g, 6, y + WH, 8.6); sb(g, 6.3, 10.25, 6.85, 10.3, y);
    // toilet
    box(g, 10.6, y + .01, 4.4, 14.25, y + .05, 10.3, mat.wet);
    box(g, 13, y, 8.4, 14.2, y + 1.4, 9.8, mat.white); box(g, 13.8, y + 1.4, 8.5, 14.2, y + 3, 9.7, mat.white);
    box(g, 10.6, y + 2.5, 4.45, 11.9, y + 3, 5.4, mat.white); box(g, 10.62, y + 3.6, 4.45, 10.7, y + 5.6, 5.6, mat.glass);
    box(g, 13.2, y + 1, 4.45, 13.25, y + 7.5, 6.2, mat.glass);
    cyl(g, 12.6, y + 6, 4.9, .45, .45, 1.4, mat.white, 16);                       // geyser
    cyl(g, 13.75, y + 6.6, 5.0, .25, .25, .05, mat.steel, 12);                    // shower head
    lamp(g, 12.4, y + WH, 7.3, .4);
    // drawing room
    box(g, 12.2, y, 12.6, 14.2, y + 1.5, 19.8, mat.sofa); box(g, 13.6, y + 1.5, 12.6, 14.2, y + 3, 19.8, mat.sofa);
    box(g, 12.2, y + 1.5, 12.6, 13.6, y + 2.3, 13.1, mat.sofa); box(g, 12.2, y + 1.5, 19.3, 13.6, y + 2.3, 19.8, mat.sofa);
    box(g, 9.6, y, 14.4, 11.2, y + 1.4, 18, mat.woodL); box(g, 7.5, y + .01, 12.2, 11.8, y + .04, 20.2, mat.rug);
    box(g, 6.2, y, 12.2, 7.6, y + 1.7, 17.6, mat.wood); box(g, 6.2, y + 3, 13.3, 6.3, y + 6, 16.5, mat.tv);
    box(g, 6.2, y + 7.3, 13, 6.9, y + 8.3, 16, mat.white);                       // drawing AC
    box(g, 14.15, y + 1, 11.6, 14.25, y + 7.6, 12.7, mat.curtain); box(g, 14.15, y + 1, 18.3, 14.25, y + 7.6, 19.4, mat.curtain);
    plant(g, 7, y, 19.7, .7);
    fan(g, 10, y + WH, 15.8); lamp(g, 8.3, y + WH, 12.6); sb(g, 6.2, 16.8, 6.25, 17.3, y);
    // dining
    box(g, 7.8, y + 2.45, 22.4, 10.6, y + 2.65, 25.4, mat.woodL); cyl(g, 9.2, y, 23.9, .35, .5, 2.45, mat.wood);
    [[9.2, 21.7, 0, -1], [9.2, 26.1, 0, 1], [6.9, 23.9, -1, 0], [11.5, 23.9, 1, 0]].forEach(([cx, cz, bx, bz]) => {
      box(g, cx - .75, y, cz - .75, cx + .75, y + 1.5, cz + .75, mat.wood);
      if (bz) box(g, cx - .75, y + 1.5, bz > 0 ? cz + .6 : cz - .75, cx + .75, y + 3.4, bz > 0 ? cz + .75 : cz - .6, mat.wood);
      else box(g, bx > 0 ? cx + .6 : cx - .75, y + 1.5, cz - .75, bx > 0 ? cx + .75 : cx - .6, y + 3.4, cz + .75, mat.wood);
    });
    fan(g, 9.2, y + WH, 24); lamp(g, 9.2, y + WH, 21.4, .45);
    box(g, 6.55, y + 5, 21, 6.8, y + 6.6, 21.9, mat.dark);                       // DB
    // kitchen
    box(g, .75, y, 20.5, 2.75, y + 2.8, 29.25, mat.wood); box(g, .75, y + 2.8, 20.5, 2.85, y + 2.95, 29.25, mat.granite);
    box(g, 2.75, y, 27.25, 5.8, y + 2.8, 29.25, mat.wood); box(g, 2.75, y + 2.8, 27.15, 5.8, y + 2.95, 29.25, mat.granite);
    box(g, .95, y + 2.95, 23, 2.5, y + 3.05, 25, mat.steel); box(g, 3, y + 2.6, 27.6, 4.4, y + 2.96, 28.8, mat.steel);
    box(g, .75, y + 5.6, 23, 2.4, y + 6.4, 25, mat.dark); box(g, 1.3, y + 6.4, 23.6, 1.9, y + WH, 24.4, mat.dark);   // chimney
    box(g, .75, y + 5, 25.2, 1.9, y + 7.5, 29.25, mat.woodL); box(g, .75, y + 5, 20.5, 1.9, y + 7.5, 22.8, mat.woodL);
    box(g, 4.3, y, 20.6, 5.7, y + 6, 22, mat.white);                             // fridge
    cyl(g, 5.2, y + 7.2, 29.1, .5, .5, .15, mat.dark, 16).rotation.x = Math.PI / 2;
    lamp(g, 3.6, y + WH, 24.6); sb(g, 5.75, 23, 5.8, 23.5, y);
    // balcony / porch
    if (!gf) { plant(g, 14.2, y, 28.8, .8); plant(g, 8, y, 29, .6); lamp(g, 13.7, y + WH, 28.8, .35); box(g, 7.2, y, 28.4, 8.6, y + 1.5, 29.6, mat.woodL); }
    else { plant(g, 13.9, y, 22.5, .8); lamp(g, 10, y + WH, 28.9, .35); box(g, 6.55, y + 4, 27.95, 6.85, y + 6, 29.1, mat.dark); }
    // AC outdoor units on gali wall
    box(g, 15.05, y + .4, 4.3, 16.15, y + 2.4, 6.4, mat.white); box(g, 15.05, y + .4, 19.0, 16.15, y + 2.4, 20.9, mat.white);
  }
  /* Indian-style entrance: stone-clad pillars with lamps, double-leaf MS gate, teak main door with safety grill */
  function pillar(g, x1, x2, y) {
    box(g, x1, y, 29.25, x2, y + 6.2, 30.3, mat.stone);
    box(g, x1 - .12, y + 6.2, 29.13, x2 + .12, y + 6.5, 30.42, mat.marble);
    box(g, x1 + .22, y + 6.5, 29.47, x2 - .22, y + 6.62, 30.08, mat.sheet);
    box(g, x1 + .3, y + 6.62, 29.55, x2 - .3, y + 7.3, 30.0, mat.lamp);
    box(g, x1 + .22, y + 7.3, 29.47, x2 - .22, y + 7.42, 30.08, mat.sheet);
    for (let h = 1.2; h < 6.1; h += .9) box(g, x1 - .02, y + h, 29.23, x2 + .02, y + h + .05, 30.32, mat.sheet);   // stone joints
  }
  function leaf(g, xa, xb, y, handleAt) {
    const z1 = 29.68, z2 = 29.86, F = (a, b, c, d) => box(g, a, b, z1, c, d, z2, mat.sheet);
    F(xa, y + .15, xa + .15, y + 5.6); F(xb - .15, y + .15, xb, y + 5.6);
    [.15, 2.2, 4.4, 5.45].forEach(h => F(xa, y + h, xb, y + h + .15));
    box(g, xa + .15, y + .3, z1 + .05, xb - .15, y + 2.2, z2 - .05, mat.sheet);   // solid lower sheet
    box(g, xa + .3, y + .5, z2 - .03, xb - .3, y + 2.0, z2, mat.slat);             // wood-finish inlay panel
    for (let h = y + 2.5; h < y + 4.35; h += .3) box(g, xa + .15, h, z1 + .02, xb - .15, h + .18, z2 - .02, mat.slat);
    for (let x = xa + .4; x < xb - .25; x += .36) {
      box(g, x, y + 4.55, z1 + .05, x + .06, y + 5.45, z2 - .05, mat.sheet);
      const b = new T.Mesh(new T.SphereGeometry(.08, 10, 8), mat.gold); b.position.set(x + .03, y + 5.72, (z1 + z2) / 2); g.add(b);
    }
    box(g, handleAt - .05, y + 2.9, z2, handleAt + .05, y + 3.9, z2 + .12, mat.gold);
  }
  function entrance(g, y) {
    pillar(g, 6.55, 7.6, y); pillar(g, 14.25, 15.3, y);
    leaf(g, 7.62, 10.9, y, 10.75); leaf(g, 10.95, 14.23, y, 11.1);
    box(g, 7.6, y - .04, 29.7, 14.25, y + .03, 29.84, mat.rail);                    // gate track
    // nameplate on right pillar
    const np = new T.Mesh(new T.PlaneGeometry(.9, .45), new T.MeshBasicMaterial({ map: H.canvasText([{ t: 'RAKESH JI', size: 70, color: '#c9a24a' }], { w: 400, h: 200, bg: '#1d1f22', border: '#c9a24a', round: 10 }) }));
    np.position.set(14.775, y + 4.6, 30.31); g.add(np);
    // gali-side boundary: 3' wall + grill to 5'-6"
    box(g, 14.6, y, 21, 15.3, y + 3, 29.25, mat.ext); box(g, 14.5, y + 3, 20.9, 15.4, y + 3.18, 29.25, mat.marble);
    for (let z = 21.3; z < 29.2; z += .4) box(g, 14.92, y + 3.18, z, 14.99, y + 5.5, z + .07, mat.rail);
    box(g, 14.88, y + 5.4, 21, 15.03, y + 5.55, 29.25, mat.rail);
    // stone cladding around main door
    box(g, 6.55, y, 27.95, 7.45, y + WH, 28.05, mat.stone); box(g, 11.55, y, 27.95, 12.55, y + WH, 28.05, mat.stone);
    box(g, 7.45, y + 7.95, 27.95, 11.55, y + WH, 28.05, mat.stone);
    for (let h = 1; h < WH; h += .9) { box(g, 6.55, y + h, 28.05, 7.45, y + h + .05, 28.08, mat.sheet); box(g, 11.55, y + h, 28.05, 12.55, y + h + .05, 28.08, mat.sheet); }
    // teak frame (chaukhat) and door leaf with brass details
    box(g, 7.45, y, 27.1, 7.8, y + 7.95, 28.15, mat.teak); box(g, 11.2, y, 27.1, 11.55, y + 7.95, 28.15, mat.teak);
    box(g, 7.45, y + 7.6, 27.1, 11.55, y + 7.95, 28.15, mat.teak);
    box(g, 7.8, y, 27.48, 11.2, y + 7.6, 27.62, mat.teak);
    [1.4, 3.9, 6.3].forEach(h => box(g, 8.1, y + h, 27.62, 10.9, y + h + .09, 27.66, mat.gold));
    box(g, 9.45, y + .6, 27.62, 9.55, y + 7.1, 27.66, mat.slat);
    box(g, 10.75, y + 3.3, 27.62, 10.85, y + 4.3, 27.74, mat.gold);
    box(g, 7.8, y, 27.95, 11.2, y + .08, 28.7, mat.marble);                         // marble threshold
    // MS safety grill door in front
    const gz1 = 28.05, gz2 = 28.13, G = (a, b, c, d, m = mat.sheet) => box(g, a, b, gz1, c, d, gz2, m);
    G(7.8, y + .05, 7.92, y + 7.55); G(11.08, y + .05, 11.2, y + 7.55); G(7.8, y + 7.43, 11.2, y + 7.55); G(7.8, y + .05, 11.2, y + .17);
    [1.3, 2.8, 5.0, 6.3].forEach(h => G(7.8, y + h, 11.2, y + h + .08));
    for (let x = 8.2; x < 11.0; x += .42) G(x, y + .17, x + .05, y + 7.43);
    [8.35, 9.1, 9.85, 10.6].forEach(x => { const d = new T.Mesh(new T.BoxGeometry(.45, .45, .06), mat.gold); d.position.set(x, y + 3.9, (gz1 + gz2) / 2); d.rotation.z = Math.PI / 4; g.add(d); });
    // wall light and door bell
    box(g, 11.85, y + 6.6, 28.05, 12.25, y + 7.4, 28.3, mat.lamp); box(g, 11.8, y + 7.4, 28.05, 12.3, y + 7.5, 28.35, mat.sheet);
    box(g, 11.8, y + 4.1, 28.05, 11.98, y + 4.4, 28.1, mat.white);
  }
  function floorFinish(g, y) {
    box(g, .75, y - .02, .75, 14.25, y + .01, 29.25, mat.floor);
    box(g, 6.55, y - .01, 27.95, 15.3, y + .02, 30.3, mat.bal); box(g, 12.55, y - .01, 21, 15.3, y + .02, 30.3, mat.bal);
  }
  function railings(g, y) {
    box(g, 6.55, y, 29.85, 15.3, y + .6, 30.3, mat.ext); box(g, 14.85, y, 21, 15.3, y + .6, 30.3, mat.ext);
    box(g, 6.55, y + 3.4, 29.95, 15.3, y + 3.55, 30.2, mat.rail); box(g, 14.95, y + 3.4, 21, 15.2, y + 3.55, 30.3, mat.rail);
    for (let x = 6.9; x < 15.2; x += .42) box(g, x, y + .6, 30.03, x + .07, y + 3.4, 30.1, mat.rail);
    for (let z = 21.3; z < 30.1; z += .42) box(g, 15.04, y + .6, z, 15.11, y + 3.4, z + .07, mat.rail);
  }
  function buildLevel(i) {
    const g = new T.Group(), ceil = new T.Group(); bld.add(g); g.add(ceil);
    const y = H.levelY(i), gf = i === 0, h = WH;
    floorFinish(g, y);
    wall(g, i, 'z', 0, 30.3, 0, .75, y, h);                                                    // north, shared with other plot
    wall(g, i, 'x', .75, 14.25, 0, .75, y, h, [{ a: 4.4, b: 7.4, s: 3.5, t: 7, k: 'win', ch: -1, tag: 'W2', tside: -1 }]);
    wall(g, i, 'z', 0, 21, 14.25, 15, y, h, [{ a: 1.3, b: 3.7, s: 3, t: 7, k: 'win', ch: 1, tag: 'W1' }, { a: 6.8, b: 8.6, s: 5.5, t: 7, k: 'win', tag: 'V1' }, { a: 12.4, b: 18.6, s: 3, t: 7, k: 'win', ch: 1, tag: 'W3' }]);
    wall(g, i, 'x', 11.8, 15, 20.25, 21, y, h);
    wall(g, i, 'z', 21, 27.95, 11.8, 12.55, y, h, [{ a: 22.4, b: 25.8, s: 0, t: 7.2, k: gf ? 'grill' : 'glass', tag: gf ? null : 'SD2' }]);
    wall(g, i, 'x', 6.55, 12.55, 27.2, 27.95, y, h, [gf ? { a: 7.8, b: 11.2, s: 0, t: 7.6, tag: 'MD' } : { a: 7, b: 11.2, s: 0, t: 7.2, k: 'glass', tag: 'SD1' }]);
    wall(g, i, 'x', 0, 6.55, 29.25, 30.3, y, h, [{ a: 1.7, b: 4.7, s: 3.5, t: 6.8, k: 'win', ch: 1, tag: 'W4', tside: -1.6 }], mat.clad);
    wall(g, i, 'z', 20.5, 29.25, 5.8, 6.55, y, h, [{ a: 23.8, b: 26.3, s: 0, t: 7, tag: 'A1' }]);
    wall(g, i, 'x', .75, 14.25, 10.3, 10.7, y, h, [{ a: 7, b: 9.8, s: 0, t: 7, k: 'door', sw: -1, tag: 'D2', tside: 2 }, { a: 10.7, b: 12.9, s: 0, t: 7, k: 'door', sw: -1, tag: 'D3', tside: 2 }], mat.intw);
    wall(g, i, 'z', 4.4, 10.3, 10.2, 10.6, y, h, [], mat.intw);
    wall(g, i, 'x', 10.2, 14.25, 4, 4.4, y, h, [], mat.intw);
    wall(g, i, 'z', 10.7, 20.1, 5.8, 6.2, y, h, [{ a: 17.4, b: 19.9, s: 0, t: 7, k: 'door', sw: -1, hinge: 'b', tag: 'D1' }], mat.intw);
    wall(g, i, 'x', .75, 6.55, 20.1, 20.5, y, h, [], mat.intw);
    stairs(g, y);
    interiors(g, y, gf);
    if (gf) {
      entrance(g, y);
      H.tags.push({ lv: 0, tag: 'G1', x: 10.9, z: 31.4 });
      box(g, 9.4, y - .02, 28.3, 12.1, y + .04, 29.5, mat.dark);                // sump cover
    } else railings(g, y);
    slabWithHole(ceil, y + WH, i === 2 ? mat.terrace : mat.slab);
    LV.push({ g, ceil, y });
  }
  [0, 1, 2].forEach(buildLevel);

  // terrace
  const roof = H.roof = new T.Group(); bld.add(roof);
  [[0, 0, .6, 30.3], [0, 0, 15.3, .6], [14.7, 0, 15.3, 30.3], [0, 29.7, 15.3, 30.3]].forEach(([x1, z1, x2, z2]) => {
    box(roof, x1, RY, z1, x2, RY + 3.5, z2, mat.ext); box(roof, x1 - .1, RY + 3.5, z1 - .1, x2 + .1, RY + 3.7, z2 + .1, mat.slab);
  });
  wall(roof, 3, 'z', 10.3, 20.5, 0, .75, RY, 8.5, [], mat.clad);
  wall(roof, 3, 'x', .75, 6.55, 10.3, 10.7, RY, 8.5, [], mat.clad);
  wall(roof, 3, 'x', .75, 6.55, 20.1, 20.5, RY, 8.5, [{ a: 2, b: 4, s: 4.5, t: 6.5, k: 'win', tag: 'V2', tside: 1.4 }], mat.clad);
  wall(roof, 3, 'z', 10.7, 20.1, 5.8, 6.55, RY, 8.5, [{ a: 17.4, b: 19.9, s: 0, t: 7, k: 'shut', tag: 'TD', tside: 1.4 }], mat.clad);
  [[.6, .6, 14.7, 10.3], [6.55, 10.3, 14.7, 29.7], [.6, 20.5, 6.55, 29.7]].forEach(([a, b, c, d]) => box(roof, a, RY, b, c, RY + .03, d, mat.terrace));
  box(roof, -.3, RY + 8.5, 10, 6.85, RY + 9, 20.8, mat.slab);
  cyl(roof, 3.2, RY + 9, 14.5, 2, 2, 4.2, mat.tank, 28); cyl(roof, 3.2, RY + 13.2, 14.5, .6, .6, .4, mat.tank);
  plant(roof, 13.6, RY, 2.2, .8); plant(roof, 13.6, RY, 27.5, .8);
  lamp(roof, 7.1, RY + 7.6, 18.6, .3);

  /* ---------- structure (columns, beams, footings) ---------- */
  const st = H.struct = new T.Group(); S.add(st); st.visible = false;
  const smat = M('#c0392b', { roughness: .6 }), bmat = M('#e67e22', { roughness: .6 }), fmat = M('#7f8c8d');
  H.structMats = [smat, bmat, fmat];
  const cols = H.columns = [[.375, .5], [14.625, .5], [.375, 10.5], [6, 10.5], [14.625, 10.5], [.375, 20.3], [6.2, 20.3], [14.625, 20.6], [12.2, 20.6], [.375, 29.8], [6.2, 29.8], [12.2, 27.6]];
  cols.forEach(([x, z]) => {
    box(st, x - 2, -5, z - 2, x + 2, -4, z + 2, fmat);
    box(st, x - .38, -4, z - .5, x + .38, RY, z + .5, smat);
  });
  const beams = [['x', .5, 0, 15], ['x', 10.5, 0, 15], ['x', 20.4, 0, 15], ['x', 29.8, 0, 6.2], ['x', 27.6, 6.2, 12.2], ['z', .375, 0, 30], ['z', 6.1, 10.5, 29.8], ['z', 14.625, 0, 20.6], ['z', 12.2, 20.6, 27.6]];
  [PL - 1].concat([0, 1, 2].map(i => H.levelY(i) + WH - 1.0)).forEach(by => {
    beams.forEach(([ax, c, a, b]) => ax === 'x' ? box(st, a, by, c - .38, b, by + 1.0, c + .38, bmat) : box(st, c - .38, by, a, c + .38, by + 1.0, b, bmat));
  });
  // balcony cantilevers
  [1, 2, 3].forEach(i => { const y = H.levelY(i) - .5; box(st, 12.2, y - .8, 27.6, 15.3, y, 28.1, bmat); box(st, 12.2, y - .8, 20.4, 15.3, y, 20.9, bmat); });

  /* ---------- merge static meshes per material for speed ---------- */
  H.bake = function (group) {
    const byMat = new Map(), drop = [];
    group.updateMatrixWorld(true);
    const inv = new T.Matrix4().copy(group.matrixWorld).invert();
    group.children.forEach(c => {
      if (!c.isMesh || c.userData.keep) return;
      const g = c.geometry.clone().applyMatrix4(new T.Matrix4().multiplyMatrices(inv, c.matrixWorld));
      const ng = g.index ? g.toNonIndexed() : g;
      if (!byMat.has(c.material)) byMat.set(c.material, []);
      byMat.get(c.material).push(ng); drop.push(c);
    });
    drop.forEach(c => { group.remove(c); c.geometry.dispose(); });
    byMat.forEach((list, m) => {
      const merged = T.BufferGeometryUtils.mergeBufferGeometries(list, false);
      const me = new T.Mesh(merged, m);
      me.castShadow = !m.transparent; me.receiveShadow = true; group.add(me);
    });
  };
  [site, nbrs, base, roof, st].forEach(H.bake);
  LV.forEach(l => { H.bake(l.g); H.bake(l.ceil); });
  site.children.forEach(c => { c.castShadow = false; });
})();
