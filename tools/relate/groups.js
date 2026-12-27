  /* ================= relate/groups.js: multiplying and dividing integers as groups, two ways at once (the Integers series) =================
     After zpairs.js. m groups of n are m arrows of n, end to end above a flat number line, and m trays of tiles under it. A minus sign on the m says the other way:
     the whole line of arrows turns round at zero, or m groups are taken out of zero pairs. Both end at the same place.
       trainZ(sp, key, F, m, n, o) m arrows of n end to end (m counts them, so it is never below zero): x0 where they start, part how many are there (0 to m), turn from 0 to 1 the whole line turning round at zero, gh(i) from 0 to 1 an arrow that has been taken out, cap words above them
       trayI(sp, key, F, m, n, o)  m groups of tiles of n in trays: x0, part, box how clearly the trays show, gh(i), cap words under them
       outT, outA                  k groups of n taken out of nothing, as tiles and as arrows: P = { zp the zero pairs go in, bx the trays, tk they are taken out }
       ansI                        the answer on the line */
  const grpW = k => k === 1 ? "group" : "groups";
  function trainZ(sp, key, F, m, n, o){
    o = o || {}; const u = G.u, part = o.part == null ? m : o.part, op = o.o == null ? 1 : o.o, t = o.turn || 0, x0 = o.x0 || 0; if(!n || part <= .01 || op <= .01) return;
    const off = F.ay(o.row || 0), W = absI(m * n) * F.s, h = Math.min(W, o.room || u * 4), A = Math.PI * t, c = t > 0 ? mixC(colS(n), colS(-n), seg(t, .35, .65)) : colS(n), z0 = F.P(0, off), fs = o.fs || u * 1.05;
    const P = x => t <= 0 ? F.P(x, off) : [z0[0] + x * F.s * Math.cos(A), z0[1] - absI(x * F.s) / W * h * Math.sin(A)], still = t <= 0 || t >= 1, lab = vs(t >= 1 ? -n : n), fit = absI(n) * F.s > txW(lab, fs) + u * .45;
    if(t > .02 && t < 1){ const Q = []; for(let i = 0; i <= 30; i++){ const B = A * i / 30; Q.push([z0[0] + m * n * F.s * Math.cos(B), z0[1] - h * Math.sin(B)]); } sp.push(plS(key + "p", Q, "#94a3b8", { sw:2, dash:"3 6", z:1, soft:true, o:.8 * op })); }
    for(let i = 0; i < m; i++){
      const p = clamp(part - i, 0, 1); if(p <= .01) break; const a = P(x0 + i * n), z = P(x0 + (i + p) * n), g = o.gh ? o.gh(i) : 0, oo = op * (1 - .6 * g) * (o.dim == null ? 1 : o.dim);
      sp.push(linS(key + i, a, z, c, { sw:Math.max(3.2, u * .24), h0:false, dash:g > .5 || o.dash ? "6 5" : "", z:t > 0 ? 3 : 2, o:oo }), dotS(key + "o" + i, a, c, u * .2, { z:t > 0 ? 3 : 2, o:oo }));
      if(fit && still && o.lab !== false) sp.push(txS(key + "t" + i, (a[0] + z[0]) / 2, a[1] - u * .42, lab, { fs, c, fix:true, own:true, z:3, o:oo * seg(p, .6, 1) }));
    }
    if(still && o.drop !== false){ const e = P(x0 + Math.min(part, m) * n); sp.push(lnS(key + "d", e, [e[0], F.Z[1] - u * .3], "#94a3b8", { sw:1.6, dash:"2 4", z:1, o:op * .8 })); }
    if(o.cap && still){ const e0 = P(x0)[0], e1 = P(x0 + m * n)[0], f = u * .98, w = txW(o.cap, f, "ui"), c0 = (e0 + e1) / 2, x = clamp(x0 ? c0 : c0 < z0[0] ? Math.min(c0, z0[0] - w / 2 - u * .5) : Math.max(c0, z0[0] + w / 2 + u * .5), F.box.x + w / 2 + 2, F.box.x + F.box.w - w / 2 - 2); sp.push(txS(key + "c", x, z0[1] - u * (fit ? 1.75 : .7), o.cap, { fs:f, c, cls:"ui", fix:true, own:true, z:3, o:op * (o.co == null ? 1 : o.co) })); }
  }
  function trayI(sp, key, F, m, n, o){
    o = o || {}; const u = G.u, part = o.part == null ? m : o.part, op = o.o == null ? 1 : o.o, x0 = o.x0 || 0, bx = o.box == null ? 1 : o.box, s = sgZ(n), row = o.row == null ? s > 0 ? 0 : 1 : o.row; if(!n || !F.th || part <= .01 || op <= .01) return;
    const y = F.Z[1] + F.ty(row), pd = u * .2; let live = 0;
    for(let i = 0; i < m; i++){
      const p = clamp(part - i, 0, 1), g = o.gh ? o.gh(i) : 0, a = x0 + i * n, z = a + n; if(p <= .005) break; tilesI(sp, key + i, F, a, z, s, { part:p, gh:g, row, o:op });
      const b = bx * seg(p, .5, 1) * (1 - g) * op; live = Math.max(live, bx * seg(p, .5, 1) * op); if(b > .01){ const gp = Math.min(2.4, absI(n) * F.s * .06), x = F.Z[0] + Math.min(a, z) * F.s + gp; sp.push(rawS(key + "b" + i, `<rect class="tray" x="${f1(x)}" y="${f1(y - pd)}" width="${f1(absI(n) * F.s - 2 * gp)}" height="${f1(F.th + 2 * pd)}" rx="${f1(Math.min(u * .5, absI(n) * F.s * .2))}" fill="none" stroke="${COL.live}" stroke-width="2.8"/>`, { z:3, o:b })); }
    }
    if(o.cap && live > .01){ const f = u * .98, w = txW(o.cap, f, "ui"), x = clamp(F.Z[0] + (x0 + m * n / 2) * F.s, F.box.x + w / 2 + 2, F.box.x + F.box.w - w / 2 - 2); sp.push(txS(key + "c", x, F.Z[1] + F.ty(1) + F.th + u * 1.45, o.cap, { fs:f, c:COL.live, cls:"ui", fix:true, own:true, o:live * (o.co == null ? 1 : o.co) })); }
  }
  /* k groups of n taken out of nothing: 1s one way and −1s back, then one kind goes out, a group at a time */
  const goneG = (tk, k) => i => ease(seg(tk * k - i, 0, 1));
  function outT(sp, F, k, n, P){
    const N = k * absI(n), far = -k * n, o1 = seg(P.zp, 0, .5), o2 = seg(P.zp, .5, 1), tk = P.tk || 0, bx = P.bx || 0; if(!F.th || !(P.zp > 0)) return;
    if(P.zp > .7) ringsI(sp, "gz", F, 0, far, { o:seg(P.zp, .7, 1) * (1 - bx), cap:`${N} zero ${N === 1 ? "pair" : "pairs"}` });
    tilesI(sp, "gs", F, 0, far, -sgZ(n), { part:o1 }); trayI(sp, "gk", F, k, n, { x0:far, part:o2 * k, box:bx, gh:goneG(tk, k), cap:`take out ${k} ${grpW(k)} of ${vs(n)}`, co:1 - seg(tk, .6, 1) * .35 });
  }
  function outA(sp, F, k, n, P, op){
    const far = -k * n, o1 = seg(P.zp, 0, .5), o2 = seg(P.zp, .5, 1); if(!(P.zp > 0)) return;
    arrZ(sp, "gas", F, 0, far, 0, colS(far), { part:o1, lab:vs(far), lo:seg(o1, .6, 1), o:op }); trainZ(sp, "gak", F, k, n, { x0:far, row:1, part:o2 * k, gh:goneG(P.tk || 0, k), drop:false, o:op });
  }
  function ansI(sp, key, F, r, f, o){
    if(f <= 0) return; const u = G.u; if(r) sp.push(linS(key + "s", F.P(0), F.P(r * f), COL.ans, { sw:Math.max(5, u * .34), h0:false, z:3 })); sp.push(dotS(key + "d", F.P(r * f), COL.ans, u * .36, { z:4, o:seg(f, .3, .8) }));
    const h = (o && o.lab) || vs(r), fs = u * 1.28, p = sideI(F, r, h, fs, u * .72); sp.push(txS(key + "n", p[0], p[1], h, { fs, c:COL.ans, bg:"#dcfce7", bc:COL.ans, fix:true, own:true, z:4, o:seg(f, .6, 1) }));
  }
