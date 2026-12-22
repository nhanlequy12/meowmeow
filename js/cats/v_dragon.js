"use strict";
(()=>{
  const {P, FT, U: {hex}} = CatKit;
  const JADE = {
    scale: hex('#3ab0a0'), edge: hex('#1f7a70'), light: hex('#8cead5'),
    horn: hex('#3ab0a0'), hornEdge: hex('#1f7a70'), hornLight: hex('#b8f4df')
  };
  const GOLD = {
    scale: hex('#f2c230'), edge: hex('#c97a1a'), light: hex('#ffe88a'),
    horn: hex('#fbe8ee'), hornEdge: hex('#ac657c'), hornLight: hex('#fff9f7')
  };

  const palette = s => s.ct === 'dgGold' ? GOLD : JADE;
  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

  function drawHorn(G, x, y, tipX, tipY, colors) {
    const bendX = (2 * x + tipX) / 3;
    const bendY = (y + tipY) / 2;
    const L = G.layer();
    L.poly([[x - 3, y - 1], [bendX - 2, bendY], [tipX, tipY],
      [tipX + 2, tipY + 4], [bendX + 3, bendY + 1], [x + 3, y - 2], [x + 2, y + 2]], colors.horn);
    L.line(tipX, tipY, tipX + 1, tipY + 3, colors.hornLight, 1);
    L.stamp({behind: true, outline: colors.hornEdge});
  }

  function drawHorns(G, colors) {
    const {crown, earF, earN, earL, earR} = G.A;
    const left = G.side ? earF : earL;
    const right = G.side ? earN : earR;
    const x = clamp(crown[0], left[0] + 6, right[0] - 6);
    const y = crown[1] + 2;
    const tipY = Math.max(2, Math.min(left[1], right[1]) - 4);
    drawHorn(G, x - 4, y - 2, x - 8, tipY + (G.side ? 1 : 0), colors);
    drawHorn(G, x + 5, y, x + (G.side ? 1 : 8), tipY, colors);
  }

  function drawTuft(G, colors) {
    const tip = G.A.tailTip;
    const base = G.side ? G.A.tailBase : G.A.tail;
    const dx = tip[0] - base[0], dy = tip[1] - base[1];
    const length = Math.hypot(dx, dy) || 1;
    const tx = dx / length, ty = dy / length;
    const point = (along, across) => [
      clamp(tip[0] + along * tx - across * ty, 2, G.W - 3),
      clamp(tip[1] + along * ty + across * tx, 2, 75)
    ];
    const L = G.layer();
    L.poly([point(-3, -2), point(1, -4), point(6, -5), point(5, -2),
      point(11, 0), point(6, 2), point(7, 4), point(2, 4), point(-3, 2)], colors.scale);
    const [x, y] = point(-1, 0), [endX, endY] = point(8, 0);
    L.line(x, y, endX, endY, colors.light, 1);
    L.stamp({outline: colors.edge});
  }

  function drawWhiskers(G, colors) {
    const {nose, cheek} = G.A;
    const previous = G.lag(2).nose;
    const swayX = clamp(previous[0] - nose[0], -4, 4);
    const swayY = clamp(previous[1] - nose[1], -5, 5);
    const paths = G.side
      ? [
        [[nose[0] - 1, nose[1] + 4], [nose[0] + 4, nose[1] + 7],
          [nose[0] + 5, nose[1] + 13], [nose[0] + 2, nose[1] + 18], [nose[0] - 4, nose[1] + 19]],
        [[cheek[0] + 7, nose[1] + 6], [cheek[0] + 1, nose[1] + 7],
          [cheek[0] - 7, nose[1] + 13], [cheek[0] - 15, nose[1] + 15], [cheek[0] - 21, nose[1] + 11]]
      ]
      : [-1, 1].map(dir => [[nose[0] + 6 * dir, nose[1] + 5],
        [nose[0] + 11 * dir, nose[1] + 6], [nose[0] + 17 * dir, nose[1] + 12],
        [nose[0] + 23 * dir, nose[1] + 13], [nose[0] + 27 * dir, nose[1] + 9]]);
    const L = G.layer();
    for (const points of paths) {
      let [x, y] = points[0];
      for (let i = 1; i < points.length; i++) {
        // Gốc râu bám mõm, độ trễ tăng dần về chóp.
        const weight = i / (points.length - 1);
        const nextX = clamp(points[i][0] + swayX * weight, 1, G.W - 2);
        const nextY = clamp(points[i][1] + swayY * weight, 1, 75);
        L.line(x, y + 1, nextX, nextY + 1, colors.edge, 1);
        L.line(x, y, nextX, nextY, colors.scale, 1);
        x = nextX;
        y = nextY;
      }
    }
    L.stamp({outline: false, clip: (x, y) => y <= 77});
  }

  CatKit.costume('v_dragon', {
    paint(c, s) {
      if (c.kind !== 'fur' || c.part !== P.BODY || c.feat === FT.CHEST) return;
      const A = c.A0;
      const offset = c.side ? c.u - A.tailBase[0] : c.u - A.body[0];
      const limit = c.side ? A.back[1] + 5 : A.neck[1] + 9;
      if (c.side ? c.u < A.hip[0] - 3 || c.u > A.neck[0] + 4 : offset >= -6) return;
      const tooth = Math.abs(((offset % 8 + 8) % 8) - 4);
      const depth = limit - c.v - tooth;
      if (depth < 0) return;
      // Tọa độ nghỉ giữ dải vảy bám lưng theo từng bước.
      const colors = palette(s);
      c.lv = 0;
      if (depth === 0 || (tooth === 4 && depth < 5)) return colors.edge;
      return depth === 2 ? colors.light : colors.scale;
    },
    draw(G, s) {
      const colors = palette(s);
      drawHorns(G, colors);
      drawTuft(G, colors);
      drawWhiskers(G, colors);
    }
  });
})();
