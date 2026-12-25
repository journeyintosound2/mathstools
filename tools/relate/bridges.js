  /* ================= relate/bridges.js: maps that turn into networks (the Networks series) =================
     After net.js. A map is drawn on a sheet W across and H down (100 by 62 for all of these). Land (or a room) shrinks to a dot and a bridge (or a door) becomes a line, as m goes from 0 (the map) to 1 (the network).
       MAPS[key] = { k:"br" bridges or "rm" rooms and doors, nm its name, land:[{ n the letter, w what it is in words, p the corners, at where the letter stands on the map, dot where its vertex goes }],
                     br:[[a, b, x1, y1, x2, y2, bend?], …] each bridge: the two pieces of land it joins, and its two ends on the map }
       mapN(M)      its network ({ n, E }) · mapF(box) the sheet on the board · dotP(F, M) the vertices on the board
       landP(F, M, i, m) the outline of a piece of land part of the way · brP(F, M, i, m) the 25 points of a bridge part of the way
       mapS(sp, key, F, M, m, o)   o: used Map(bridge → its place in the walk) · hot(i) a bridge to pick out, hv(v) a vertex · nums how many bridges are numbered (0 to 1), vnums the same for the land · o opacity · names false: no letters
       walkerS(sp, key, F, M, w, t, m)  the walker: w = { at, used, mv:{ e, from } }, t how far across (0 to 1)
     Königsberg is a sketch, not to scale: the island had five bridges, and the other three places three each.
     ================= */
  const smoothP = (P, n) => { for(let k = 0; k < n; k++){ const Q_ = []; P.forEach((p, i) => { const q = P[(i + 1) % P.length]; Q_.push(lerp2(p, q, .25), lerp2(p, q, .75)); }); P = Q_; } return P; };
  const NL = 60, sideP = P => P.flatMap((p, i) => [...Array(NL / P.length).keys()].map(t => lerp2(p, P[(i + 1) % P.length], t * P.length / NL)));   // a room keeps its corners
  function evenP(P){ const L = P.map((p, i) => dist(p, P[(i + 1) % P.length])), T = L.reduce((a, b) => a + b, 0), out = []; let i = 0, s = 0; for(let k = 0; k < NL; k++){ const d = k / NL * T; while(s + L[i] < d){ s += L[i]; i++; } out.push(lerp2(P[i], P[(i + 1) % P.length], (d - s) / L[i])); } return out; }
  const N_BANK = y => [[0, 0], [100, 0], [100, y - 2], [84, y - 1.5], [68, y + .6], [50, y - .4], [32, y + .8], [16, y - .6], [0, y + .4]], S_BANK = y => N_BANK(62 - y).map(([a, b]) => [a, 62 - b]).reverse();
  const isle = (x, y, a, b) => ringP(14, 0).map(([p, q], i) => [x + (p - .5) * 2 * a * (1 + (i % 3 - 1) * .035), y + (q - .5) * 2 * b * (1 + ((i + 1) % 3 - 1) * .05)]);
  const box4 = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
  const MAPS = {
    kon:{ k:"br", nm:"Königsberg", land:[
        { n:"A", w:"the island", p:isle(37, 31, 17, 8.4), at:[37, 31], dot:[36, 31] },
        { n:"B", w:"the north side", p:N_BANK(14), at:[14, 6.8], dot:[36, 5] },
        { n:"C", w:"the south side", p:S_BANK(48), at:[14, 55.6], dot:[36, 57] },
        { n:"D", w:"the east side", p:[[62, 31], [66, 25.5], [76, 22.5], [88, 21.5], [100, 20], [100, 42], [88, 40.5], [76, 39.5], [66, 36.5]], at:[90, 31], dot:[84, 31] }],
      br:[[0, 1, 29, 24.6, 29, 12.6], [0, 1, 45, 24.6, 45, 11.8], [0, 2, 45, 37.4, 45, 50.2], [0, 2, 29, 37.4, 29, 49.4], [0, 3, 52.6, 31, 64.4, 31], [1, 3, 78, 10.8, 78, 23.8], [2, 3, 78, 51.2, 78, 38.2]] },
    one:{ k:"br", nm:"One island", land:[
        { n:"A", w:"the north side", p:N_BANK(14), at:[12, 6.8], dot:[46, 5] },
        { n:"B", w:"the island", p:isle(40, 31, 19, 8.4), at:[40, 31], dot:[30, 31] },
        { n:"C", w:"the south side", p:S_BANK(48), at:[12, 55.6], dot:[46, 57] }],
      br:[[0, 1, 49, 11.6, 49, 24.8], [0, 1, 32, 12.8, 32, 24.6], [1, 2, 40, 37.4, 40, 50], [0, 2, 80, 10.8, 80, 51.2, -.2]] },
    two:{ k:"br", nm:"Two islands", land:[
        { n:"A", w:"the north side", p:N_BANK(14), at:[50, 5.6], dot:[50, 4] },
        { n:"B", w:"the west island", p:isle(27, 31, 15, 8), at:[27, 31], dot:[16, 31] },
        { n:"C", w:"the east island", p:isle(72, 31, 15, 8), at:[72, 31], dot:[84, 31] },
        { n:"D", w:"the south side", p:S_BANK(48), at:[50, 57], dot:[50, 58] }],
      br:[[0, 1, 24, 12.8, 24, 24.6], [0, 2, 75, 10.8, 75, 24.8], [1, 2, 41, 31, 58, 31], [1, 3, 30, 37.6, 30, 50], [2, 3, 69, 37.6, 69, 50.8]] },
    three:{ k:"br", nm:"Three islands", land:[
        { n:"A", w:"the north side", p:N_BANK(13), at:[33, 5], dot:[50, 3] },
        { n:"B", w:"the west island", p:isle(18, 31, 11.5, 7.6), at:[18, 31], dot:[12, 31] },
        { n:"C", w:"the middle island", p:isle(50, 31, 11.5, 7.6), at:[50, 31], dot:[50, 31] },
        { n:"D", w:"the east island", p:isle(82, 31, 11.5, 7.6), at:[82, 31], dot:[88, 31] },
        { n:"E", w:"the south side", p:S_BANK(49), at:[66, 57.4], dot:[50, 59] }],
      br:[[0, 1, 18, 11.4, 18, 25], [0, 2, 50, 11.4, 50, 25], [0, 3, 82, 9.8, 82, 25], [1, 2, 28.4, 31, 39.6, 31], [2, 3, 60.4, 31, 71.6, 31], [1, 4, 18, 37, 18, 50.6], [2, 4, 50, 37, 50, 50.6], [3, 4, 82, 37, 82, 52.2]] },
    house:{ k:"rm", nm:"Four rooms", land:[
        { n:"A", w:"room A", p:box4(26, 5, 60, 30), at:[43, 17], dot:[40, 8] },
        { n:"B", w:"room B", p:box4(60, 5, 96, 30), at:[79, 17], dot:[84, 8] },
        { n:"C", w:"room C", p:box4(26, 30, 60, 57), at:[43, 45], dot:[40, 54] },
        { n:"D", w:"room D", p:box4(60, 30, 96, 57), at:[79, 45], dot:[84, 54] },
        { n:"E", w:"outside", p:isle(9.5, 31, 8.5, 9), at:[9.5, 31], dot:[8, 31], out:true }],
      br:[[0, 1, 56.6, 17, 63.4, 17], [0, 2, 43, 26.6, 43, 33.4], [1, 3, 79, 26.6, 79, 33.4], [2, 3, 56.6, 45, 63.4, 45], [4, 0, 22, 17, 29.4, 17], [4, 2, 22, 45, 29.4, 45]] },
    house5:{ k:"rm", nm:"Five rooms", land:[
        { n:"A", w:"room A", p:box4(26, 5, 50, 30), at:[38, 17], dot:[34, 8] },
        { n:"B", w:"room B", p:box4(50, 5, 74, 30), at:[62, 17], dot:[60, 14] },
        { n:"C", w:"room C", p:box4(74, 5, 97, 30), at:[86, 17], dot:[90, 8] },
        { n:"D", w:"room D", p:box4(26, 30, 62, 57), at:[44, 45], dot:[44, 53] },
        { n:"E", w:"room E", p:box4(62, 30, 97, 57), at:[80, 45], dot:[84, 53] },
        { n:"F", w:"outside", p:isle(9.5, 31, 8.5, 9), at:[9.5, 31], dot:[8, 34], out:true }],
      br:[[0, 1, 46.6, 17, 53.4, 17], [1, 2, 70.6, 17, 77.4, 17], [0, 3, 38, 26.6, 38, 33.4], [1, 3, 56, 26.6, 56, 33.4], [2, 4, 86, 26.6, 86, 33.4], [3, 4, 58.6, 45, 65.4, 45], [5, 0, 22, 17, 29.4, 17], [5, 3, 22, 45, 29.4, 45]] }
  };
  Object.values(MAPS).forEach(M => { M.land.forEach(l => { l.o = M.k === "br" ? evenP(smoothP(l.p, 2)) : l.out ? evenP(l.p) : sideP(l.p); const c = l.c = [l.o.reduce((s, p) => s + p[0], 0) / NL, l.o.reduce((s, p) => s + p[1], 0) / NL]; l.ang = l.o.map(p => Math.atan2(p[1] - c[1], p[0] - c[0])); }); });
  const mapN = M => ({ n:M.land.length, E:M.br.map(b => [b[0], b[1]].concat(b[6] != null ? [b[6]] : [])) });
  const mapF = b => { const s = Math.min(b.w / 100, b.h / 62), x = b.x + (b.w - 100 * s) / 2, y = b.y + (b.h - 62 * s) / 2; return { x, y, s, R:x + 100 * s, B:y + 62 * s, P:p => [x + p[0] * s, y + p[1] * s] }; };
  const dotR = F => Math.max(vR(), Math.min(G.u * 1.15, F.s * 4));
  /* the vertices keep clear of the edge of the sheet */
  const dotP = (F, M) => { const g = dotR(F) * 1.25; return M.land.map(l => { const p = F.P(l.dot); return [clamp(p[0], F.x + g, F.R - g), clamp(p[1], F.y + g, F.B - g)]; }); };
  const landP = (F, M, i, m) => { const l = M.land[i], d = dotP(F, M)[i], r = dotR(F); return l.o.map((p, k) => { const a = F.P(p); return m <= 0 ? a : lerp2(a, [d[0] + r * Math.cos(l.ang[k]), d[1] + r * Math.sin(l.ang[k])], m); }); };
  const atL = (F, M, i, m) => lerp2(F.P(M.land[i].at), dotP(F, M)[i], m);
  const brP = (F, M, i, m) => { const b = M.br[i], a = F.P([b[2], b[3]]), c = F.P([b[4], b[5]]), E = m > 0 ? edgeP(mapN(M), dotP(F, M), i, { gap:F.s * 9 }) : null; return [...Array(NSEG + 1).keys()].map(t => { const p = lerp2(a, c, t / NSEG); return E ? lerp2(p, E[t], m) : p; }); };
  const HOUSE = "M0 6V2.600L3 0l3 2.600V6z", TREE = "M2.500 0a2.500 2.500 0 0 1 .5 4.900V6.500h-1V4.900A2.500 2.500 0 0 1 2.500 0z";
  /* things on the land that the network leaves out */
  const DECO = { kon:[["h", 60, 3], ["h", 67, 4], ["t", 90, 3], ["t", 22, 3], ["h", 60, 53], ["t", 68, 54], ["h", 92, 54], ["h", 22, 53.500], ["t", 93, 26], ["h", 74, 27.500], ["h", 24, 28], ["t", 47.500, 32.500]], one:[["h", 62, 3], ["t", 70, 4], ["h", 92, 3], ["h", 62, 53], ["t", 70, 54], ["h", 24, 53], ["t", 26, 28], ["h", 52, 28]], two:[["h", 34, 3], ["t", 62, 3], ["h", 90, 3], ["h", 10, 53], ["t", 88, 54], ["h", 16, 28], ["t", 80, 28]], three:[["h", 62, 2.500], ["t", 94, 2], ["h", 6, 53], ["t", 34, 54], ["h", 92, 54], ["t", 10, 28]], house:[], house5:[] };
  const mix2 = (a, b, t) => mixC(a, b, clamp(t, 0, 1));
  function mapS(sp, key, F, M, m, o){
    o = o || {}; const u = G.u, op = o.o == null ? 1 : o.o, rm = M.k === "rm", mp = 1 - seg(m, 0, .8), ST_ = Object.keys(MAPS).find(k => MAPS[k] === M), N = mapN(M); if(op <= .003) return;
    if(mp > .003){
      const w = F.R - F.x, h = F.B - F.y, wave = rm ? "" : [[20, 19], [60, 18], [92, 14.500], [60, 45], [8, 31], [97, 47.500], [20, 44]].map(p => { const q = F.P(p), a = F.s * 1.5; return `M${f1(q[0] - 2 * a)} ${f1(q[1])}q${f1(a)} ${f1(-a)} ${f1(2 * a)} 0t${f1(2 * a)} 0`; }).join("");
      sp.push(rawS(key + "bg", `<clipPath id="${key}cp"><rect x="${f1(F.x)}" y="${f1(F.y)}" width="${f1(w)}" height="${f1(h)}" rx="${f1(u * .8)}"/></clipPath><rect x="${f1(F.x)}" y="${f1(F.y)}" width="${f1(w)}" height="${f1(h)}" rx="${f1(u * .8)}" fill="${rm ? "#eef6ea" : "#cfe8f7"}"/><path d="${wave}" fill="none" stroke="#93c5e8" stroke-width="${f1(F.s * .5)}" stroke-linecap="round"/>`, { z:0, o:op * mp }));
    }
    M.land.forEach((l, i) => {
      const hot = o.hv && o.hv(i), room = rm && !l.out, fill = mix2(room ? "#fffaf0" : "#d9eac8", "#ffffff", seg(m, .5, 1)), c = hot ? COL.step : mix2(room ? "#475569" : "#9dbf82", COL.tealD, seg(m, .5, 1));
      sp.push(pgS(key + "l" + i, landP(F, M, i, m), { fill, c, sw:lerp(room ? Math.max(3, F.s * .9) : 1.6, Math.max(2, u * .15), seg(m, .4, 1)) * (hot ? 1.7 : 1), o:op, z:m > .5 ? 3 : 0, clip:true }));
    });
    if(mp > .003) (DECO[ST_] || []).forEach(([t, x, y], i) => { const p = F.P([x, y]), s = F.s * .92; sp.push(rawS(key + "d" + i, `<path transform="translate(${f1(p[0])} ${f1(p[1])}) scale(${s.toFixed(3)})" d="${t === "h" ? HOUSE : TREE}" fill="${t === "h" ? "#e7a977" : "#7fb069"}"/>`, { z:1, o:op * (1 - seg(m, 0, .3)) })); });
    M.br.forEach((b, i) => {
      const pts = brP(F, M, i, m), n = o.used ? o.used.get(i) : null, hot = o.hot && o.hot(i), c = n != null || hot ? COL.step : mix2("#7c4a21", COL.line, m), w0 = Math.max(u * .85, F.s * (rm ? 4.4 : 3.6)), w1 = Math.max(2.6, u * .19) * (n != null || hot ? 1.8 : 1);
      sp.push(plS(key + "b" + i, pts, c, { sw:lerp(w0, w1, seg(m, .1, 1)), z:m > .5 ? 1 : 2, o:op, soft:true, cap:m < .5 ? "butt" : "round" }));
      if(m < .97) sp.push(plS(key + "k" + i, m < .05 ? partP(pts, .03, .97) : pts, n != null || hot ? "#ffd8a8" : "#f0d9b5", { sw:lerp(w0 * .62, 1, seg(m, .1, .9)), z:m > .5 ? 1 : 2, o:op * (1 - seg(m, .4, .9)), soft:true, cap:"butt" }));
      const nn = o.nums != null ? seg(o.nums * M.br.length, i, i + .7) : n != null && o.order !== false ? 1 : 0;
      if(nn > .003){ const p = midP(pts), r = u * .66; sp.push({ t:"cir", k:key + "o" + i, x:p[0], y:p[1], r, c:"#fff", fill:COL.step, sw:1.6, o:op * nn, z:4 }, txS(key + "q" + i, p[0], p[1] + u * .28, String(o.nums != null ? i + 1 : n), { fs:u * .82, cls:"ui", c:"#fff", fix:true, halo:false, own:true, z:4, o:op * nn })); }
    });
    if(o.names !== false) M.land.forEach((l, i) => { const p = atL(F, M, i, m), r = dotR(F), out = l.out && m < .5; sp.push(txS(key + "t" + i, p[0], p[1] + r * .4, l.n, { fs:r * 1.16, cls:"ui", c:COL.ink, fix:true, halo:m < .5, z:4, o:op, own:true })); if(out) sp.push(txS(key + "u" + i, p[0], F.P([0, 46.500])[1], "outside", { fs:u * .8, cls:"ui", c:COL.muted, fix:true, z:4, o:op * (1 - seg(m, 0, .4)), own:true })); });
    if(o.vnums != null) M.land.forEach((l, i) => { const f = seg(o.vnums * M.land.length, i, i + .7), p = atL(F, M, i, m), r = dotR(F), d = r * 1.15; if(f > .003) sp.push({ t:"cir", k:key + "y" + i, x:p[0] + d, y:p[1] - d, r:u * .62, c:"#fff", fill:COL.step, sw:1.6, o:op * f, z:4 }, txS(key + "z" + i, p[0] + d, p[1] - d + u * .27, String(i + 1), { fs:u * .78, cls:"ui", c:"#fff", fix:true, halo:false, own:true, z:4, o:op * f })); });
  }
  function walkerS(sp, key, F, M, w, t, m, o){
    if(!w || w.at == null) return; const u = G.u, r = dotR(F); let p = atL(F, M, w.at, m); if(m < .5) p = [p[0] + r * 1.7, p[1]]; else p = [p[0], p[1] - r * .2];
    if(w.mv && t < 1){ const b = M.br[w.mv.e], L = brP(F, M, w.mv.e, m), P = b[0] === w.mv.from ? L : L.slice().reverse(); let q = atL(F, M, w.mv.from, m); if(m < .5) q = [q[0] + r * 1.7, q[1]]; const e = ease(t), n = P.length - 1; if(e < .22) p = lerp2(q, P[0], e / .22); else if(e < .78){ const x = (e - .22) / .56 * n, i = Math.min(n - 1, Math.floor(x)); p = lerp2(P[i], P[i + 1], x - i); } else p = lerp2(P[n], p, (e - .78) / .22); }
    const s = u * .085; sp.push(rawS(key, `<g transform="translate(${f1(p[0])} ${f1(p[1] - u * .1)}) scale(${s.toFixed(3)})"><path d="M0 14C-9 2-11-3-11-8a11 11 0 0 1 22 0C11-3 9 2 0 14z" fill="${COL.times}" stroke="#fff" stroke-width="2"/><circle cx="0" cy="-10.500" r="3.200" fill="#fff"/><path d="M-5.200-1.500a5.200 4.600 0 0 1 10.400 0z" fill="#fff"/></g>`, { z:4, o:(o && o.o) == null ? 1 : o.o }));
  }
