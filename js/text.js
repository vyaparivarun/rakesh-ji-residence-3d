/* Canvas-text helpers: sprites (always face camera) and flat labels (lie on floor, for plans). */
(function () {
  const T = THREE;
  const FONT = 'Figtree, "Segoe UI", system-ui, sans-serif';
  function canvasText(lines, o = {}) {
    const W = o.w || 512, Hh = o.h || 160, c = document.createElement('canvas'); c.width = W; c.height = Hh;
    const x = c.getContext('2d');
    if (o.bg) {
      x.fillStyle = o.bg; x.strokeStyle = o.border || 'rgba(0,0,0,.18)'; x.lineWidth = 4;
      const r = o.round != null ? o.round : 26; x.beginPath();
      if (o.circle) x.arc(W / 2, Hh / 2, Math.min(W, Hh) / 2 - 4, 0, 7); else if (x.roundRect) x.roundRect(4, 4, W - 8, Hh - 8, r); else x.rect(4, 4, W - 8, Hh - 8);
      x.fill(); if (o.border !== 'none') x.stroke();
    }
    x.fillStyle = o.color || '#10131a'; x.textAlign = o.align || 'center'; x.textBaseline = 'middle';
    const n = lines.length, lh = Hh / (n + .4);
    lines.forEach((l, i) => {
      const s = typeof l === 'string' ? { t: l } : l;
      let fs = s.size || (i ? Hh * .26 : Hh * .38);
      x.font = `${s.wt || (i ? 600 : 800)} ${fs}px ${FONT}`;
      while (x.measureText(s.t).width > W - (o.circle ? 24 : 40) && fs > 10) { fs -= 2; x.font = `${s.wt || (i ? 600 : 800)} ${fs}px ${FONT}`; }
      if (s.color) x.fillStyle = s.color;
      x.fillText(s.t, o.align === 'left' ? 20 : W / 2, n === 1 ? Hh / 2 + 2 : lh * (i + .7) + 4);
      x.fillStyle = o.color || '#10131a';
    });
    const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = 8; return t;
  }
  H.canvasText = canvasText;
  // sprite label. width in world units; height follows canvas aspect.
  H.sprite = function (lines, x, y, z, w = 5, o = {}) {
    const W = o.w || 512, Hh = o.h || (Array.isArray(lines) && lines.length > 1 ? 180 : 120);
    const sp = new T.Sprite(new T.SpriteMaterial({ map: canvasText(Array.isArray(lines) ? lines : [lines], Object.assign({ bg: 'rgba(255,255,255,.92)' }, o, { w: W, h: Hh })), depthTest: o.depthTest === true, transparent: true }));
    sp.scale.set(w, w * Hh / W, 1); sp.position.set(x, y, z); sp.renderOrder = 20; return sp;
  };
  // flat label lying on XZ plane, readable from the Top view (screen-up = -z). rot=Math.PI/2 makes it read bottom-to-top.
  H.flat = function (text, x, y, z, w, o = {}) {
    const W = o.w || 512, Hh = o.h || 128;
    const m = new T.Mesh(new T.PlaneGeometry(w, w * Hh / W), new T.MeshBasicMaterial({ map: canvasText([{ t: text, size: o.size || Hh * .62, wt: o.wt || 700 }], Object.assign({}, o, { w: W, h: Hh })), transparent: true, depthWrite: false }));
    m.rotation.x = -Math.PI / 2; m.rotation.z = o.rot || 0; m.position.set(x, y, z); m.renderOrder = 15; return m;
  };
})();
