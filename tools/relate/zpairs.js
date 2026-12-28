  /* ================= relate/zpairs.js: adding and subtracting integers as arrows on a flat line, and as tiles under the steps they match (the Integers series) =================
     After ints.js. One tile is one step of the line, and sits right under it: 1s in the top row, −1s in the bottom row. A 1 over a −1 is a zero pair, and on the line it is one step there and one step back.
       numbers    sgZ(v) its sign · colS(v) blue above zero, orange below, or the colours the teacher chose (tilecol.js) · filS(v) the same, pale · tkS(v) a tile and its number · opZ(q) q.a + q.b or q.a − q.b · shortZ(q) how many zero pairs a subtraction needs, haveZ(q) how many tiles of the right kind are there already · spanZ(q) every place the arrows go
       the room   roomZ(b, r, o) the frame (a lineI) with rows of arrows over the line and tiles under it: o = { arr, til, rows, top, bot }. F.ay(row) and F.ty(row) are the heights of an arrow and of a row of tiles
       pieces     tilesI(sp, key, F, from, to, sign, o) a run of tiles, laid from one number towards another: part how much of it, gh from 0 (there) to 1 (taken out: only a dashed edge), dx, dy, seam a line between runs · ringsI round zero pairs ·
                  arrZ an arrow in a row above the line · turnZ an arrow that turns round on its tail · rowT(sp, key, x, y, [[words, colour, opacity] …], fs) one line of maths, each part with its own colour
       the whole  duoS(sp, F, q, P) a sum at any moment. P = { a1, b1 how much of each number is in, ring zero pairs marked, zp zero pairs put in, tk taken out, fin the answer, arr, til, cap words under the tiles } */
  const TS0 = [{ c:COL.start, f:"#dbeafe", t:COL.start, s:"#dbeafe" }, { c:COL.step, f:"#ffedd5", t:COL.step, s:"#ffedd5" }], tkS = v => typeof tileOf === "function" ? tileOf(v) : TS0[v < 0 ? 1 : 0];   // tilecol.js: the teacher’s colours
  const sgZ = v => v < 0 ? -1 : v > 0 ? 1 : 0, colS = v => tkS(v).c, filS = v => tkS(v).s;
  const opZ = q => q.op === "+" ? q.a + q.b : q.a - q.b, haveZ = q => sgZ(q.a) === sgZ(q.b) ? absI(q.a) : 0, shortZ = q => Math.max(0, absI(q.b) - haveZ(q));
  /* a subtraction that is short: the zero pairs go from a to here and back */
  const farZ = q => { const s = sgZ(q.b), n = shortZ(q); return haveZ(q) ? q.a + s * n : q.a - s * n; };
  const spanZ = q => { const P = [0, q.a, opZ(q)]; if(q.op === "-"){ if(shortZ(q)) P.push(farZ(q)); P.push(q.a + q.b); } return [Math.min(...P), Math.max(...P)]; };
  function winZ(lo, hi, least){ const n = hi - lo, p = Math.max(1, Math.round(n * .05)); lo -= p; hi += p; const m = least || 10; while(hi - lo < m) hi - 0 <= 0 - lo ? hi++ : lo--; return [lo, hi]; }
  function roomZ(b, r, o){
    o = o || {}; const u = G.u, s0 = Math.max(60, b.w - u * 3) / (r[1] - r[0]), th = o.til === false ? 0 : clamp(s0 * .92, u * 1.05, u * 1.95), g = u * .3, rows = o.arr === false ? 0 : o.rows || 2, top = o.top == null ? u * 2.7 : o.top, bot = o.bot || 0, up0 = rows ? u * 1.1 + rows * u * 2.05 : u * 1, dn = th ? u * 2.35 + th * 2 + g + u * 1.5 : u * 2.2, T = top + up0 + dn + bot, k = T > b.h && rows ? clamp((b.h - top - dn - bot - u * 1.1) / (rows * u * 2.05), .6, 1) : 1, up = rows ? u * 1.1 + rows * u * 2.05 * k : up0, free = Math.max(0, b.h - top - up - dn - bot), y = b.y + top + up + free * .5;
    const F = lineI(b, r, 1, { fy:(y - b.y) / b.h }); return Object.assign(F, { th, tg:g, k, ay:row => -(u * 1.35 + row * u * 2.05 * k), ty:row => u * 2.35 + row * (th + g), top:b.y + top * .5 + free * .22 });
  }
  function tilesI(sp, key, F, a, z, s, o){
    o = o || {}; const n = absI(z - a), part = o.part == null ? 1 : o.part, op = o.o == null ? 1 : o.o, gh = o.gh || 0; if(n < 1e-6 || part <= .005 || op <= .01 || !F.th) return;
    const d = sgZ(z - a), row = o.row == null ? s > 0 ? 0 : 1 : o.row, h = F.th, y = F.Z[1] + F.ty(row) + (o.dy || 0), c = colS(s), f = tkS(s).f, tc = tkS(s).t, big = F.s >= 17, each = F.s >= 9, X = v => F.Z[0] + v * F.s + (o.dx || 0); let a1 = "", a2 = "", tx = "";
    const box = (x0, w, oq) => { const i = Math.min(1.6, w * .07); a1 += `<rect class="tz" x="${f1(x0 + i)}" y="${f1(y)}" width="${f1(Math.max(.5, w - 2 * i))}" height="${f1(h)}" rx="${f1(Math.min(h, w) * .2)}"${oq < 1 ? ` opacity="${oq.toFixed(2)}"` : ""}/>`; };
    if(each) for(let i = 0; i < Math.round(n); i++){ const t = clamp(part * n - i, 0, 1); if(t <= 0) break; const L = Math.min(a + d * i, a + d * (i + 1)); box(X(L), F.s, t); if(big && t > .5) tx += `<text class="mt" x="${f1(X(L + .5))}" y="${f1(y + h * .5 + Math.min(h * .5, F.s * .46) * .34)}" font-size="${f1(Math.min(h * .5, F.s * .46))}" text-anchor="middle" fill="${tc}">${s < 0 ? MINUS + "1" : "1"}</text>`; }
    else box(X(Math.min(a, a + d * n * part)), n * part * F.s, 1);
    a2 = a1;
    sp.push(rawS(key, `${gh < 1 ? `<g fill="${f}" stroke="${c}" stroke-width="${each ? 1.7 : 2.2}" opacity="${(1 - gh).toFixed(3)}">${a1}</g><g opacity="${(1 - gh).toFixed(3)}">${tx}</g>` : ""}${gh > 0 ? `<g fill="none" stroke="${c}" stroke-width="1.4" stroke-dasharray="3 3" opacity="${(gh * .55).toFixed(3)}">${a2}</g>` : ""}`, { z:2, o:op }));
    if(!each && gh < .5 && n * part * F.s > G.u * 1.6) sp.push(txS(key + "n", X(a + d * n * part / 2), y + h * .5 + G.u * .36, vs(s * Math.round(n * part)), { fs:G.u * 1.02, c:tc, halo:false, fix:true, own:true, z:3, o:op * (1 - gh * 2) }));
  }
  function ringsI(sp, key, F, a, z, o){
    o = o || {}; const op = o.o == null ? 1 : o.o, n = Math.round(absI(z - a)); if(!n || op <= .01 || !F.th) return; const u = G.u, y0 = F.Z[1] + F.ty(0) - u * .22, h = 2 * F.th + F.tg + u * .44, lo = Math.min(a, z), one = F.s >= 14; let d = "";
    for(let i = 0; i < (one ? n : 1); i++){ const x = F.Z[0] + (lo + i) * F.s, w = one ? F.s : n * F.s, g = one ? Math.min(1.2, w * .04) : -2; d += `<rect class="rz" x="${f1(x + g)}" y="${f1(y0)}" width="${f1(w - 2 * g)}" height="${f1(h)}" rx="${f1(Math.min(w * .3, u * .5))}"/>`; }
    sp.push(rawS(key, `<g fill="#ccfbf1" stroke="${COL.tealD}" stroke-width="2.2">${d}</g>`, { z:1, o:op }));
    if(o.cap){ const fs = u * .98, w = txW(o.cap, fs, "ui"), x = clamp(F.Z[0] + (lo + n / 2) * F.s, F.box.x + w / 2 + 2, F.box.x + F.box.w - w / 2 - 2); sp.push(txS(key + "t", x, y0 + h + u * 1.12, o.cap, { fs, c:COL.tealD, cls:"ui", fix:true, own:true, o:op })); }
  }
  /* from x0 to x1 in a row above the line */
  function arrZ(sp, key, F, x0, x1, row, c, o){
    o = o || {}; const part = o.part == null ? 1 : o.part, op = o.o == null ? 1 : o.o; if(x0 === x1 || part <= .01 || op <= .01) return; const u = G.u, off = typeof row === "number" ? F.ay(row) : row[0], x = lerp(x0, x1, part), a = F.P(x0, off), z = F.P(x, off);
    if(o.drop !== false) sp.push(lnS(key + "d", F.P(x, off), F.P(x, -u * .3), "#94a3b8", { sw:1.6, dash:"2 4", z:1, o:op * .8 }));
    sp.push(linS(key, a, z, c, { sw:o.sw || Math.max(3.2, u * .24), h0:false, dash:o.dash, z:2, o:op }), dotS(key + "o", a, c, u * .2, { z:2, o:op }));
    if(o.lab){ const fs = o.fs || u * 1.05, w = txW(o.lab, fs), m = clamp((a[0] + z[0]) / 2, F.box.x + w / 2, F.box.x + F.box.w - w / 2); sp.push(txS(key + "t", m, a[1] - u * .42, o.lab, { fs, c, fix:true, own:true, z:3, o:op * (o.lo == null ? 1 : o.lo) })); }
  }
  /* an arrow of v that stands at x turns round on its tail: t from 0 (v) to 1 (−v) */
  function turnZ(sp, key, F, x, v, t, row, o){
    o = o || {}; const u = G.u, off = F.ay(row), A = Math.PI * t, w = absI(v) * F.s, h = Math.min(w, o.room || u * 5), a = F.P(x, off), z = [a[0] + sgZ(v) * w * Math.cos(A), a[1] - h * Math.sin(A)], c = mixC(colS(v), colS(-v), seg(t, .35, .65)), P = []; for(let i = 0; i <= 24; i++){ const B = A * i / 24; P.push([a[0] + sgZ(v) * w * Math.cos(B), a[1] - h * Math.sin(B)]); }
    if(t > .02) sp.push(plS(key + "p", P, "#94a3b8", { sw:2, dash:"3 6", z:1, soft:true, o:.8 })); sp.push(linS(key, a, z, c, { sw:Math.max(3.2, u * .24), h0:false, z:3 }), dotS(key + "o", a, c, u * .24, { z:3 }));
    return { a, z, c };
  }
  function rowT(sp, key, x, y, L, fs, o){
    o = o || {}; const g = fs * .26, W = L.map(z => txW(z[0], fs, z[3])), w = W.reduce((a, v) => a + v, 0) + g * (L.length - 1); let at = x - w / 2; const B = [];
    L.forEach((z, i) => { const c = at + W[i] / 2; if((z[2] == null ? 1 : z[2]) > .01) sp.push(txS(key + i, c, y, z[0], { fs, c:z[1] || COL.ink, cls:z[3], fix:true, own:true, z:3, o:(z[2] == null ? 1 : z[2]) * (o.o == null ? 1 : o.o) })); B.push({ x:c, y, w:W[i] }); at += W[i] + g; }); return B;
  }

  /* ---------------- a sum at any moment ---------------- */
  function duoS(sp, F, q, P){
    const u = G.u, { a, b, op } = q, r = opZ(q), s1 = sgZ(a), s2 = sgZ(b), A = P.arr !== false, T = P.til !== false, f = P.fin || 0, a1 = P.a1 == null ? 1 : P.a1, b1 = P.b1 || 0, zp = P.zp || 0, tk = P.tk || 0, rg = P.ring || 0, dim = 1 - .62 * f, K = P.key || "";
    /* two runs end to end, that go in one after the other */
    const run2 = (key, x0, xm, x1, s, part, g0, g1, o) => { const n0 = absI(xm - x0), n1 = absI(x1 - xm), t = part * (n0 + n1); if(n0) tilesI(sp, K + key + "0", F, x0, xm, s, Object.assign({ part:clamp(t / n0, 0, 1), gh:g0 }, o)); if(n1) tilesI(sp, K + key + "1", F, xm, x1, s, Object.assign({ part:clamp((t - n0) / n1, 0, 1), gh:g1 }, o)); };
    if(op === "+"){
      const p = s1 * s2 < 0 ? Math.min(absI(a), absI(b)) : 0;
      if(T){ if(p) ringsI(sp, K + "rg", F, a, a - s1 * p, { o:rg * (1 - f * .75), cap:P.cap === false ? "" : `${p} zero ${p === 1 ? "pair" : "pairs"}` }); run2("ta", 0, a - s1 * p, a, s1, a1, 0, f); run2("tb", a, a + s2 * p, a + b, s2, b1, f, 0); }
      if(A){ arrZ(sp, K + "aa", F, 0, a, 0, colS(a), { part:a1, lab:vs(a), lo:seg(a1, .6, 1), o:dim }); arrZ(sp, K + "ab", F, a, a + b, 1, colS(b), { part:b1, lab:vs(b), lo:seg(b1, .6, 1), o:dim }); }
    } else {
      const n = shortZ(q), hv = haveZ(q), m = farZ(q);
      if(!n){
        if(T){ run2("ta", 0, r, a, s1, a1, 0, tk); if(P.mark && r !== a) markI(sp, K + "mk", F, r, a, s1, P.mark * (1 - tk)); }
        if(A){ arrZ(sp, K + "aa", F, 0, tk > 0 ? lerp(a, r, tk) : a, 0, colS(a), { part:a1, lab:tk < .5 ? vs(a) : r ? vs(r) : "", lo:tk > 0 ? absI(tk - .5) * 2 : seg(a1, .6, 1), o:r === 0 && tk > .9 ? 0 : 1 }); if(tk > 0) arrZ(sp, K + "at", F, r, a, 1, colS(b), { dash:"6 5", lab:P.out || "", o:tk * .75, drop:false }); }
      } else {
        const stay = -s2, go = hv ? 1 : 0, sl = go ? seg(tk, .45, 1) : 0, gt = go ? seg(tk, 0, .5) : tk, o1 = seg(zp, 0, .5), o2 = seg(zp, .5, 1);
        if(T){
          if(zp > 0) ringsI(sp, K + "rg", F, a, m, { o:seg(zp, .7, 1) * (1 - seg(tk, 0, .3)), cap:P.cap === false ? "" : `${n} zero ${n === 1 ? "pair" : "pairs"}` });
          if(a) tilesI(sp, K + "ta", F, 0, a, s1, { part:a1, gh:go ? gt : 0 });
          if(P.mark && hv) markI(sp, K + "mk", F, 0, a, s1, P.mark * (1 - gt));
          tilesI(sp, K + "to", F, a, m, go ? s2 : stay, { part:o1, gh:go ? gt : 0 });
          tilesI(sp, K + "tk", F, m, a, go ? stay : s2, { part:o2, gh:go ? 0 : gt, dx:-m * F.s * sl });
        }
        if(A){
          if(a) arrZ(sp, K + "aa", F, 0, a, 0, colS(a), { part:a1, lab:vs(a), lo:seg(a1, .6, 1) * (go ? 1 - gt * .4 : 1), dash:go && gt > .5 ? "6 5" : "", o:go ? 1 - gt * .55 : 1 });
          arrZ(sp, K + "ao", F, a, m, 1, colS(go ? s2 : stay), { part:o1, lab:vs((go ? s2 : stay) * n), lo:seg(o1, .6, 1), dash:go && gt > .5 ? "6 5" : "", o:go ? 1 - gt * .55 : 1 });
          const d = -m * sl; arrZ(sp, K + "ak", F, m + d, a + d, [lerp(F.ay(2), F.ay(0), sl)], colS(go ? stay : s2), { part:o2, lab:vs((go ? stay : s2) * n), lo:seg(o2, .6, 1), dash:!go && gt > .5 ? "6 5" : "", o:go ? 1 : 1 - gt * .55 });
        }
      }
    }
    if(f > 0){ if(r) sp.push(linS(K + "rs", F.P(0), F.P(r * f), COL.ans, { sw:Math.max(5, u * .34), h0:false, z:3 })); sp.push(dotS(K + "rd", F.P(r * f), COL.ans, u * .36, { z:4, o:seg(f, .3, .8) })); const h = vs(r), fs = u * 1.28, p = sideI(F, r, h, fs, u * .72); sp.push(txS(K + "rn", p[0], p[1], h, { fs, c:COL.ans, bg:"#dcfce7", bc:COL.ans, fix:true, own:true, z:4, o:seg(f, .6, 1) })); }
  }
  /* the tiles that could be taken out, marked */
  function markI(sp, key, F, a, z, s, op){ if(op <= .01 || !F.th || a === z) return; const u = G.u, lo = Math.min(a, z), y = F.Z[1] + F.ty(s > 0 ? 0 : 1); sp.push(rawS(key, `<rect x="${f1(F.Z[0] + lo * F.s - 2)}" y="${f1(y - 3)}" width="${f1(absI(z - a) * F.s + 4)}" height="${f1(F.th + 6)}" rx="${f1(u * .4)}" fill="none" stroke="${COL.live}" stroke-width="3" stroke-dasharray="7 5"/>`, { z:3, o:op })); }
