  /* ================= relate/rates.js: rates on a double number line (the Ratios and Rates series) =================
     After stage.js, bits.js, steps.js, parts.js, pct.js, stack.js, worth.js and dnl.js. In a rate the TOP line is the amount and the BOTTOM line is what it is measured for, so 80 km/h is the km line over the h line.
       amounts    A_(v, u) an amount as text, AH as HTML (1 page, 1 bus, 12 m²) · cntR(u) is it something that is counted? · oneW(u) "1 h" · unW(u, n) the unit in words · smU(v, u) the same amount in a smaller unit when it is less than 1 (0.4 kg → 400 g) · renU(v, u, w) in another unit of the same kind
       RC         the things that rates are about: { t title · a, b the units · n the names of the lines · s(A, B) the story · qa(B), qb(A) the two questions · r usual rates · B usual amounts of the bottom one · x true when both unit rates mean something }
       rates      rS(r, a, b) 80 km/h as HTML · rP(r, a, b) 80 km per hour
       tabR(names, cols, o)   a ratio table with its rows in the order of the lines; a column is [top, bottom], null is a “?”
       rateS(sp, b, M)        the picture. M = { n names, win what the bottom line goes up to, tk ticks [{ v, ta, tb, o, oa, ob }], pts pairs [{ k key, v, ta, tb, ca, cb, oa, ob, o, tie, sa, sb (the old name, small) }], jm the same jump on both lines [{ v0, v1, w, t, c, lift }], ac across [{ v, w, o, dn, c }], top, bot, h } → D
                              v is always an amount on the bottom line, so a pair can’t be drawn in two different places. (Only a pair that doesn’t belong has a vt, where its top mark is: it leans)
       acrS(sp, key, D, f, words, o)   an arrow from one line to the other
     ================= */
  const CNT = new Set(["words", "pages", "beats", "students", "teachers", "buses", "tickets", "people", "goals", "games", "photos", "rolls", "bowls", "pens", "days", "weeks", "points", "eggs", "packs"]), cntR = u => CNT.has(u);
  const SGL = { buses:"bus", people:"person", "m²":"m²", "km²":"km²", MB:"MB" }, sgU = u => SGL[u] || (cntR(u) ? u.replace(/s$/, "") : u);
  const A_ = (v, u) => u === "$" ? money(v) : u === "c" ? `${vs(v, 2)}c` : `${vs(v, 4)}\u00a0${v === 1 ? sgU(u) : u}`, AH = (v, u) => `<span class="nw">${A_(v, u)}</span>`;
  const UWR = Object.assign({}, UW, { "m²":"square metres", "km²":"square kilometres", MB:"megabytes" }), unW = (u, n) => { const w = UWR[u] || u; return n === 1 ? SGL[u] && cntR(u) ? SGL[u] : w.replace(/s$/, "") : w; }, oneW = u => A_(1, u);
  const renU = (v, u, w) => r6(v * UN[u][1] / UN[w][1]);
  const SMU = { kg:"g", L:"mL", km:"m", m:"cm", h:"min", min:"s" }, smU = (v, u) => v < 1 && SMU[u] ? [renU(v, u, SMU[u]), SMU[u]] : [v, u];
  const rTx = (r, a, b) => cntR(b) ? `${A_(r, a)} per\u00a0${sgU(b)}` : a === "$" || a === "c" ? `${A_(r, a)}/${b}` : cntR(a) ? `${vs(r, 4)}\u00a0${r === 1 ? sgU(a) : a}/${b}` : `${vs(r, 4)}\u00a0${a}/${b}`, rS = (r, a, b) => `<span class="nw">${rTx(r, a, b)}</span>`, rP = (r, a, b) => `${AH(r, a)} per ${unW(b, 1)}`;
  const RC = {
    car:{ t:"A car trip", a:"km", b:"h", n:["Distance", "Time"], s:(A, B) => `At a steady speed, a car travels ${A} in ${B}.`, qa:B => `How far does it travel in ${B}?`, qb:A => `How long does it take to travel ${A}?`, r:[60, 70, 75, 80, 90, 95, 100, 110], B:[2, 3, 4, 5], what:"speed" },
    train:{ t:"A train trip", a:"km", b:"h", n:["Distance", "Time"], s:(A, B) => `At a steady speed, a train travels ${A} in ${B}.`, qa:B => `How far does it travel in ${B}?`, qb:A => `How long does it take to travel ${A}?`, r:[90, 100, 120, 140, 150], B:[2, 3, 4, 5], what:"speed" },
    bike:{ t:"A bike ride", a:"km", b:"h", n:["Distance", "Time"], s:(A, B) => `At a steady speed, Zoe rides ${A} in ${B}.`, qa:B => `How far does she ride in ${B}?`, qb:A => `How long does it take her to ride ${A}?`, r:[12, 14, 15, 16, 18, 20, 24], B:[2, 3, 4], what:"speed" },
    jog:{ t:"A steady jog", a:"km", b:"min", n:["Distance", "Time"], s:(A, B) => `At a steady speed, Ava jogs ${A} in ${B}.`, qa:B => `How far does she jog in ${B}?`, qb:A => `How long does she take to jog ${A}?`, r:[], B:[], x:1, what:"speed" },
    run:{ t:"A runner", a:"m", b:"s", n:["Distance", "Time"], s:(A, B) => `At a steady speed, a runner covers ${A} in ${B}.`, qa:B => `How far does the runner go in ${B}?`, qb:A => `How long does the runner take to go ${A}?`, r:[4, 5, 6, 7, 8], B:[5, 8, 10, 12], what:"speed" },
    apple:{ t:"Apples", a:"$", b:"kg", n:["Cost", "Mass"], s:(A, B) => `${B} of apples costs ${A}.`, qa:B => `How much does ${B} cost?`, qb:A => `How many kilograms can you buy for ${A}?`, r:[2.5, 3, 3.5, 4, 4.5, 5, 6], B:[2, 3, 4, 5, 6], x:1, what:"price" },
    juice:{ t:"Orange juice", a:"$", b:"L", n:["Cost", "Volume"], s:(A, B) => `${B} of juice costs ${A}.`, qa:B => `How much does ${B} cost?`, qb:A => `How many litres can you buy for ${A}?`, r:[1.5, 2, 2.5, 3, 3.5, 4], B:[2, 3, 4, 5, 6], x:1, what:"price" },
    rope:{ t:"Rope", a:"$", b:"m", n:["Cost", "Length"], s:(A, B) => `${B} of rope costs ${A}.`, qa:B => `How much does ${B} cost?`, qb:A => `How many metres can you buy for ${A}?`, r:[1.5, 2, 2.5, 3, 4, 5], B:[2, 3, 4, 5, 6, 8], x:1, what:"price" },
    pay:{ t:"A weekend job", a:"$", b:"h", n:["Pay", "Time"], s:(A, B) => `Leo is paid ${A} for ${B} of work.`, qa:B => `How much is he paid for ${B}?`, qb:A => `How many hours does he work to earn ${A}?`, r:[18, 20, 22, 24, 25, 26], B:[2, 3, 4, 5], what:"pay" },
    tap:{ t:"A garden tap", a:"L", b:"min", n:["Water", "Time"], s:(A, B) => `A tap fills ${A} in ${B}.`, qa:B => `How much water does it give in ${B}?`, qb:A => `How long does it take to give ${A}?`, r:[6, 8, 9, 10, 12, 14, 15, 18], B:[2, 3, 4, 5], what:"flow" },
    jug:{ t:"Filling jugs", a:"L", b:"s", n:["Water", "Time"], s:(A, B) => `A tap fills ${A} in ${B}.`, qa:B => `How much water does it give in ${B}?`, qb:A => `How long does it take to give ${A}?`, r:[], B:[], x:1, what:"flow" },
    type:{ t:"Typing", a:"words", b:"min", n:["Words", "Time"], s:(A, B) => `Ivy types ${A} in ${B}.`, qa:B => `How many words does she type in ${B}?`, qb:A => `How long does she take to type ${A}?`, r:[30, 35, 40, 45, 50, 60], B:[2, 3, 4, 5], what:"rate" },
    print:{ t:"A printer", a:"pages", b:"min", n:["Pages", "Time"], s:(A, B) => `A printer prints ${A} in ${B}.`, qa:B => `How many pages does it print in ${B}?`, qb:A => `How long does it take to print ${A}?`, r:[12, 15, 18, 20, 24], B:[2, 3, 4, 5], what:"rate" },
    heart:{ t:"A heartbeat", a:"beats", b:"min", n:["Beats", "Time"], s:(A, B) => `A heart beats ${A.replace(/(\u00a0| )beats?/, "")} times in ${B}.`, qa:B => `How many times does it beat in ${B}?`, qb:A => `How long does it take to beat ${A.replace(/(\u00a0| )beats?/, "")} times?`, r:[60, 64, 70, 72, 75, 80, 90], B:[2, 3, 4, 5], what:"rate" },
    paint:{ t:"Painting a fence", a:"m²", b:"L", n:["Area", "Paint"], s:(A, B) => `${B} of paint covers ${A}.`, qa:B => `What area does ${B} cover?`, qb:A => `How much paint covers ${A}?`, r:[10, 12, 14, 15, 16], B:[2, 3, 4, 5, 6], what:"rate" },
    down:{ t:"A download", a:"MB", b:"s", n:["Data", "Time"], s:(A, B) => `A phone downloads ${A} in ${B}.`, qa:B => `How much does it download in ${B}?`, qb:A => `How long does it take to download ${A}?`, r:[5, 8, 12, 15, 20, 25], B:[4, 5, 6, 8, 10], what:"speed" },
    bus:{ t:"School buses", a:"students", b:"buses", n:["Students", "Buses"], s:(A, B) => `${B} carry ${A}, with the same number on each bus.`, qa:B => `How many students do ${B} carry?`, qb:A => `How many buses carry ${A}?`, r:[40, 42, 45, 48, 50], B:[2, 3, 4, 5], what:"rate" },
    tick:{ t:"Movie tickets", a:"$", b:"tickets", n:["Cost", "Tickets"], s:(A, B) => `${B} cost ${A}.`, qa:B => `How much do ${B} cost?`, qb:A => `How many tickets can you buy for ${A}?`, r:[8, 9, 11, 12, 14, 15], B:[2, 3, 4, 5, 6], what:"price" },
    roll:{ t:"Bread rolls", a:"$", b:"rolls", n:["Cost", "Rolls"], s:(A, B) => `${B} cost ${A}.`, qa:B => `How much do ${B} cost?`, qb:A => `How many rolls can you buy for ${A}?`, r:[], B:[], what:"price" },
    own:{ t:"Your own", a:"$", b:"kg", n:["Top", "Bottom"], s:(A, B) => `${A} goes with ${B}.`, qa:B => `What goes with ${B}?`, qb:A => `What goes with ${A}?`, r:[], B:[], what:"rate" }
  };

  /* ---------------- a ratio table ---------------- */
  /* cols = [[top, bottom, words over it], …]; top and bottom are HTML, null is not known yet */
  const tabR = (names, cols) => `<table class="rt2">${cols.some(c => c[2]) ? `<tr class="op"><th></th>${cols.map(c => `<td>${c[2] || ""}</td>`).join("")}</tr>` : ""}${[0, 1].map(i => `<tr class="r${i}"><th>${names[i]}</th>${cols.map(c => `<td${c[3] ? ` class="${c[3] === "bad" ? "bad" : "hot"}"` : ""}>${c[i] == null ? "?" : c[i]}</td>`).join("")}</tr>`).join("")}</table>`;

  /* ---------------- the picture ---------------- */
  function acrS(sp, key, D, f, words, o){
    o = o || {}; const u = G.u, op = o.o == null ? 1 : o.o; if(op < .01) return; const c = o.c || COL.step, x = D.X(f), y0 = o.dn ? D.yT + u * .7 : D.yB - u * .7, y1 = o.dn ? D.yB - u * .55 : D.yT + u * .55, d = o.dn ? 1 : -1, fs = u * 1.12, w = txW(words, fs, "ui") + u * .7, h = fs * 1.4, ym = (D.yT + D.yB) / 2, rc = G.rc, left = o.left || x + w + u * .7 > (rc ? rc.x1 : G.W) - 2, t = o.t == null ? 1 : o.t, ye = lerp(y0, y1, t);
    sp.push(rawS(key, `<path d="M${f1(x)} ${f1(y0)}V${f1(ye)}" stroke="${c}" stroke-width="3.2" fill="none"/>${t > .85 ? `<path d="M${f1(x - u * .34)} ${f1(ye - d * u * .5)}L${f1(x)} ${f1(ye)}L${f1(x + u * .34)} ${f1(ye - d * u * .5)}" stroke="${c}" stroke-width="3.2" fill="none" stroke-linejoin="round" stroke-linecap="round"/>` : ""}`, { z:2, o:op }));
    if(t < .4) return; const xc = left ? x - u * .55 - w / 2 : x + u * .55 + w / 2, oo = op * seg(t, .4, .9); sp.push(rawS(key + "p", `<rect x="${f1(xc - w / 2)}" y="${f1(ym - h / 2)}" width="${f1(w)}" height="${f1(h)}" rx="${f1(h * .3)}" fill="#fff7ed" stroke="${c}" stroke-width="2"/>`, { z:3, o:oo })); sp.push(txS(key + "t", xc, ym + fs * .36, words, { fs, c, cls:"ui", fix:true, own:true, halo:false, z:3, o:oo }));
  }
  const fadeF = f => 1 - seg(f, 1.005, 1.05);
  function rateS(sp, b, M){
    const u = G.u, D = dnlF(b, M.n, { top:M.top == null ? 5.7 : M.top, bot:M.bot == null ? 5.9 : M.bot, h:M.h || 6.2, r:M.r }), W = M.win, t = [[0, M.z0 || "0"]], bt = [[0, "0"]], tie = [];
    (M.tk || []).forEach(k => { const f = k.v / W, o = (k.o == null ? 1 : k.o) * fadeF(f); if(f > 1.05 || o < .01) return; t.push([f, "", COL.muted, o]); bt.push([f, "", COL.muted, o]); if(k.ta && k.oa !== 0) t.push([f, k.ta, COL.muted, o * (k.oa == null ? 1 : k.oa)]); if(k.tb && k.ob !== 0) bt.push([f, k.tb, COL.muted, o * (k.ob == null ? 1 : k.ob)]); });
    (M.pts || []).forEach(p => { const f = p.v / W, o = (p.o == null ? 1 : p.o) * fadeF(f); if(f > 1.05 || o < .01) return; const oa = o * (p.oa == null ? 1 : p.oa), ob = o * (p.ob == null ? 1 : p.ob); const ft = p.vt == null ? f : p.vt / W; if(p.ta) t.push([ft, p.ta, p.ca || CB.b.c, oa, p.k]); if(p.tb) bt.push([f, p.tb, p.cb || CB.d.c, ob, p.k]); if(p.tie !== 0){ const o1 = Math.min(1, p.tie || Math.max(oa, ob)); if(Math.abs(ft - f) < 1e-6) tie.push([f, p.ct || COL.soft, o1]); else sp.push(rawS(`dl_${p.k}`, `<line x1="${f1(D.X(ft))}" y1="${f1(D.yT)}" x2="${f1(D.X(f))}" y2="${f1(D.yB)}" stroke="${p.ct || COL.unk}" stroke-width="3"/>`, { z:0, o:o1 })); } });
    dnlS(sp, "d", D, { t, b:bt, names:M.n, nc:[CB.b.i, CB.d.i], tie });
    /* the old names of a mark, small, on the inside of the lines, where the jumps don't go */
    (M.pts || []).forEach(p => { const f = p.v / W, x = D.X(f), fs = u * .92, rc = G.rc, put = (s, o, y, k) => { if(!s || o < .01 || f > 1.05) return; const w = txW(s, fs, "ui"), l = x - u * .6 - w < rc.x0; capS(sp, `d${p.k}${k}old`, x + (l ? u * .6 : -u * .6), y, s, { fs, a:l ? "start" : "end", c:COL.muted, o:o * fadeF(f) }); }; put(p.sa, p.osa == null ? 1 : p.osa, D.yT + u * 1.45, "a"); put(p.sb, p.osb == null ? 1 : p.osb, D.yB - u * .8, "b"); });
    (M.jm || []).forEach((j, i) => jmpS(sp, `j${j.k || i}`, D, j.v0 / W, j.v1 / W, j.w, { t:j.t, c:j.c, only:j.only, o:j.o == null ? 1 : j.o, lift:j.lift || Math.min(2.1, 1 + Math.abs(j.v1 - j.v0) / W * 2) }));
    (M.ac || []).forEach((a, i) => { if(a.v / W <= 1.02) acrS(sp, `ac${a.k || i}`, D, a.v / W, a.w, a); });
    return D;
  }
