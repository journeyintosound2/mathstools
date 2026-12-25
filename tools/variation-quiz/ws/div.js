  /* =====================================================================
     DIRECT AND INVERSE VARIATION — the paper's sections (tools/
     variation-quiz/ws/div.js). Double one: what happens to the other (A)?
     Test every pair in a table (B). Sort: direct, inverse or neither, and
     the reason (C). The same relationship in words, with ∝, as an equation
     and as a graph (D). Find k, then use it (E). A table and its graph on a
     printed grid (F). k from a graph (G). Work backwards (H). By what
     factor (I)? With a square (J). A mistake (K). Fluency (L).
     ===================================================================== */
  const TEAv = "#0f766e", BLUv = "#0369a1", colV = R => R.p < 0 ? BLUv : TEAv, FN = v => kN(v), axV = x => EQ0(`${X_} = ${kN(x)}`), ayV = y => EQ0(`${Y_} = ${kN(y)}`);
  /* a story that hasn't been on this paper yet, with this kind */
  const stU = (used, id, inv, ok) => uniq(used, () => stW((z, n, w) => (inv == null || !!z.inv === inv) && (!ok || ok(w))), w => id + w.id) || uniq(used, () => stW((z, n, w) => (inv == null || !!z.inv === inv) && (!ok || ok(w))), w => id + [w.id, w.x0, w.y0, w.x1]);
  /* a grid for paper: sq mm for each square; the words along the axes come from the story */
  const plP = (w, X, Y, fine) => { const p = plV(w, X, Y); if(fine){ const xg = stepG(X, 12), yg = stepG(Y, 12); Object.assign(p, { xg, yg, win:[0, Math.ceil(X / xg - 1e-9) * xg, 0, Math.ceil(Y / yg - 1e-9) * yg] }); } return Object.assign(p, { sq:20, sqy:20, fs:w ? 9 : 10 }); }, GV = (pl, layers, mm) => mmW(picV(pl, layers || []), mm / 20 * DK());
  const DOT = (p, c, o) => PTV(p, c, o || {});
  /* a small graph with a letter: which kind is it? */
  const MINI = { dir:"M10 58L70 12", inv:"M14 9C16 38 28 50 72 55", start:"M10 42L70 14", down:"M10 12L62 58", up:"M10 58C38 56 58 40 68 9" };
  const miniP = (t, l) => `<span class="mnP"><b>${l}</b><svg viewBox="0 0 80 66" width="${(23 * DK()).toFixed(1)}mm" height="${(19 * DK()).toFixed(1)}mm" aria-hidden="true"><path d="M10 4V58H76" fill="none" stroke="#475569" stroke-width="1.6"/><path d="${MINI[t]}" fill="none" stroke="#0f172a" stroke-width="2.6" stroke-linecap="round"/></svg></span>`;
  const xnL = nmX, ynL = nmY, sameW = w => w.inv ? `${cap(xnL(w))} × ${ynL(w)}` : `${cap(ynL(w))} ÷ ${xnL(w)}`;

  /* ---------- A: change one ---------- */
  const CHG = { 2:["is doubled", "it is doubled", "it is halved"], .5:["is halved", "it is halved", "it is doubled"] }, chW = m => CHG[m] ? CHG[m][0] : m < 1 ? `is divided by ${vs(1 / m)}` : `is multiplied by ${vs(m)}`, chA = (m, inv) => CHG[m] ? CHG[m][inv ? 2 : 1] : (m < 1) === !inv ? `it is divided by\u00a0${vs(m < 1 ? 1 / m : m)}` : `it is multiplied by\u00a0${vs(m < 1 ? 1 / m : m)}`;
  /* the one with the tidiest new numbers */
  const newN = (li, R) => { const S = R.map(z => { const [w, m] = z, a = li < 3 || !w.inv ? w.x0 * m : w.x0 / m, b = w.inv ? w.k / a : w.k * a; return [z, (Number.isInteger(r6(a)) ? 0 : isR2(a) ? 1 : 5) + (Number.isInteger(r6(b)) ? 0 : isR2(b) ? 1 : 5)]; }); return S.sort((p, q) => p[1] - q[1])[0][0]; };
  function wDbl(level, i, o, used){
    const li = LVI[level], ks = shuffle([true, false, true, false]), M = li === 0 ? [2, 2, 2, 2] : li === 1 ? shuffle([2, .5, 3, 2]) : li === 2 ? shuffle([3, .5, 10, .2]) : shuffle([1.5, .25, 2.5, 3]), R = [], sig = [];
    for(let t = 0; t < 4; t++){ const m = M[t], w = stU(used, "A", ks[t], w => (li > 0 || !["volt", "gear"].includes(w.id)) && (!w.dots || Number.isInteger(li < 3 ? w.x0 * m : w.inv ? w.x0 / m : w.x0 * m))) || stU(used, "A2", ks[t], w => !w.dots && w.id !== "gear"); if(!w) return null; R.push([w, m]); sig.push(w.id + m); }
    return drawnQ("dbl" + sig, { full:true, cc:"wsVar", ask:li < 3 ? "What happens to the other amount? Is it direct variation or inverse variation?" : "What has to happen to the first amount? Is it direct variation or inverse variation?", steps:(L_, key) => TQ(["What we know", li < 3 ? "A change" : "What we want", li < 3 ? "What happens to the other" : "What has to happen", "Direct or inverse?"], R.map(([w, m]) => [w.say, li < 3 ? `The ${w.xn} ${chW(m)}. The ${w.yn}:` : `The ${w.yn} ${chW(m)}. The ${w.xn}:`, { a:chA(m, w.inv) }, { a:w.inv ? "inverse" : "direct" }]), key, "varT") + PLK(`Choose one of them. Work out the new numbers${li === 3 ? "" : ", and check"}:`, (([w, m]) => { const a = li < 3 ? w.x0 * m : w.inv ? w.x0 / m : w.x0 * m, b = w.inv ? w.k / a : w.k * a; return `such as ${xnL(w)}: ${FN(a)}, ${ynL(w)}: ${(w.$ ? money : FN)(b)}`; })(newN(li, R)), key), why:"Direct variation: multiply one, and the other is multiplied by the same number. Inverse variation: multiply one, and the other is divided by the same number." });
  }

  /* ---------- B: test a table ---------- */
  function wTab(level, i, o, used){
    const li = LVI[level], n = nth(used, "B" + li); let w = null, G;
    if(li < 2){ const id = uniq(used, () => pick(li ? ["taxi", "age", "candle", "song", "fruit", "walk"] : ["fruit", "pump", "cake", "walk"]), z => "Bs" + z); if(id){ w = T4N.find(z => z.id === id); G = { kd:w.kd, xs:w.xs, ys:w.xs.map(w.v), k:w.k, ws:w.why }; } }
    if(!G) G = uniq(used, () => genT((li === 0 ? ["dir", "inv"] : li === 1 ? ["dir", "inv", "start"] : li === 2 ? ["start", "inv", "dir", "sum", "add"] : ["two", "sq", "inv", "two", "dir", "start"])[n % (li === 0 ? 2 : li === 1 ? 3 : li === 2 ? 5 : 6)]), g => "Bg" + [g.xs, g.ys]); if(!G) return null;
    const { xs, ys, kd } = G, m = w && w.$ ? money : FN, two = li === 0;
    return drawnQ("tab" + [xs, ys], { cc:"wsVar", ask:`${w ? `${w.say} ` : ""}Test every pair.${ys.some((y, j) => !isR2(y / xs[j])) ? " Round to 2 decimal places if you need to." : ""}`, steps:(L_, key) => TBi([{ h:w ? w.xt : X_, v:xs }, { h:w ? w.yt : Y_, v:ys.map(m) }, { h:DIVH, v:ys.map((y, j) => isR2(y / xs[j]) ? vs(y / xs[j]) : q2V(y / xs[j])), b:true }, { h:MULH, v:ys.map((y, j) => FN(y * xs[j])), b:true }], key, "bldT") + RING("The same for every pair:", [DIVH, MULH].concat(two ? [] : ["neither of them"]), kd === "dir" ? 0 : kd === "inv" ? 1 : 2, key) + RING("So it is", ["direct", "inverse"].concat(two ? [] : ["neither"]), kd === "dir" ? 0 : kd === "inv" ? 1 : 2, key) + (kd === "no" ? PLK("How do you know?", li === 3 && G.t === "two" ? "one of the products is different" : "both change from pair to pair", key) : PLK("Its equation:", vrH(VR(kd === "dir" ? 1 : -1, G.k)), key)), why:kd === "no" ? G.ws : `${kd === "dir" ? DIVH : MULH} is always ${FN(G.k)}, so ${EQ0(`${K_} = ${FN(G.k)}`)}.` });
  }

  /* ---------- C: sort them ---------- */
  function wSrt(level, i, o, used){
    const li = LVI[level], cnt = [[3, 3, 0], [2, 2, 2], [2, 2, 2], [1, 2, 3]][li], P = { dir:li < 2 ? LINES.dir.slice(0, 6) : LINES.dir, inv:LINES.inv, no:li === 1 ? LINES.no.slice(0, 5) : LINES.no }, R = [];
    for(const [k, c] of [["dir", cnt[0]], ["inv", cnt[1]], ["no", cnt[2]]]) for(let t = 0; t < c; t++){ const z = uniq(used, () => pick(P[k]), z => "C" + z[0]); if(!z) return null; R.push([z[0], k, z[1]]); }
    const S = shuffle(R);
    return drawnQ("srt" + S.map(z => z[0].slice(0, 14)), { full:true, cc:"wsVar", ask:li ? "Is it direct variation, inverse variation, or neither? Give a reason." : "Is it direct variation or inverse variation? Give a reason.", steps:(L_, key) => sortT(S, li ? [["dir", "direct"], ["inv", "inverse"], ["no", "neither"]] : [["dir", "direct"], ["inv", "inverse"]], key, "The two amounts", "Because", L_), why:`Double the first one. If the second one doubles too, it is direct. If it halves, it is inverse. ${li ? "“One goes up and the other goes down” isn’t enough on its own." : ""}` });
  }

  /* ---------- D: words, symbols, an equation, a graph ---------- */
  /* letters that go with each kind: cost and number, time and speed, area and radius, brightness and distance */
  const LETS = { 1:[["C", "n"], ["d", "t"], ["m", "V"], ["F", "a"], ["E", "h"]], "-1":[["T", "s"], ["P", "V"], ["I", "R"], ["b", "h"], ["f", "L"]] };
  const pW = (p, X, Y, i) => `${Y} ${SAYW[p][i]} ${X}`;
  /* one pair of values for each, at Spicy: [x, y] */
  const FPR = { 1:[[3, 12], [4, 10], [5, 15], [6, 9], [2, 14], [8, 12]], "-1":[[3, 8], [4, 5], [6, 3], [2, 9], [5, 8], [4, 2.5]] };
  function wFrm(level, i, o, used){
    const li = LVI[level], sp = li === 3, ps = shuffle([1, -1]).concat(shuffle([1, -1]), li === 0 || sp ? [] : pick([1, -1])), rows = [], g = shuffle(li < 2 ? ["dir", "inv", "start"] : ["dir", "inv", "up", "start"]), gl = p => "ABCD"[g.indexOf(p === 1 ? "dir" : "inv")];
    const off = rnd(0, 2), got = [], prs = [], wd = { 1:shuffle([0, 1, 2]), "-1":shuffle([0, 1, 2]) }, ct = { 1:0, "-1":0 };
    const Ls = ps.map(p => { const c = pick(LETS[p].filter(z => !got.includes(z.join()))); got.push(c.join()); return c; });
    ps.forEach((p, j) => { const [a, b] = li === 0 && j < 2 ? ["y", "x"] : Ls[j], X = LV(b), Y = LV(a), w = pW(p, X, Y, wd[p][ct[p]++ % 3]);
      if(sp){ const P = pick(FPR[p].filter(z => !prs.includes(z))), k = p === 1 ? P[1] / P[0] : P[0] * P[1]; prs.push(P); rows.push([w, `${EQ0(`${X} = ${FN(P[0])}`)}, ${EQ0(`${Y} = ${FN(P[1])}`)}`, { a:FN(k) }, { a:vrH(VR(p, k), X, Y) }, { a:gl(p) }]); return; }
      const giv = li < 2 ? (j + off) % 3 : [0, 2, 0, 1, 0][(j + off) % 5], c = [w, propH(p, X, Y), vrG(p, X, Y)]; rows.push(c.map((h, q) => q === giv ? h : { a:q === 0 ? pW(p, X, Y, 0) : h }).concat({ a:gl(p) })); });
    const sig = "frm" + ps + Ls.join() + off + prs.join(); if(used.has(sig)) return null; used.add(sig);
    return drawnQ(sig, { full:true, cc:"wsVar", ask:sp ? `Find ${K_}, the constant of variation, for each one. Write its equation, and choose the shape of its graph.` : `The same relationship, four ways. ${K_} is the constant of variation. Fill in the gaps, and choose a graph.`, body:() => `<div class="mnR">${g.map((t, j) => miniP(t, "ABCD"[j])).join("")}</div>`, steps:(L_, key) => TQ(sp ? ["In words", "One pair of values", K_, "Equation", "Graph"] : ["In words", "In symbols", "Equation", "Graph"], rows, key, "varT frmT" + (sp ? " frm5" : "")) + PLK(`Which ${li < 2 ? "graph is" : "graphs are"} left over? Why ${li < 2 ? "isn’t it" : "aren’t they"} either kind?`, li < 2 ? `${"ABCD"[g.indexOf("start")]}: it doesn’t start at 0, so doubling one doesn’t double the other` : `${["start", "up"].map(t => "ABCD"[g.indexOf(t)]).sort().join(" and ")}: one doesn’t start at 0, and the other isn’t straight`, key), why:sp ? `Direct: divide to find ${K_}. Inverse: multiply.` : `Direct: “varies directly as”, “is directly proportional to” and “is proportional to” all mean the same. Inverse: “varies inversely as”, “is inversely proportional to” and “is proportional to the reciprocal of”.` });
  }

  /* ---------- E: find k, then use it ---------- */
  function wFnd(level, i, o, used){
    const li = LVI[level], n = nth(used, "E" + li), inv = n % 2 === (li % 2 ? 1 : 0);
    if(li >= 2 && n % 3 === 2){ const z = uniq(used, () => PSET(level, inv), z => "Ea" + z + inv); if(z){ const [a, b, x] = z, k = inv ? a * b : b / a, y = inv ? k / x : k * x, R = VR(inv ? -1 : 1, k); return drawnQ("fa" + z + inv, { cc:"wsVar", ask:`${pW(R.p, X_, Y_, (n / 3 | 0) % 3)}, and ${ayV(b)} when ${axV(a)}. Find ${K_}, the constant of variation, and then ${Y_} when ${axV(x)}.`, steps:(L_, key) => PLK(`${K_} =`, `${inv ? `${vs(a)} × ${vs(b)}` : `${vs(b)} ÷ ${vs(a)}`} = ${FN(k)}`, key) + PLK("Equation:", vrH(R), key) + PLK(`When ${axV(x)}, ${Y_} =`, FN(y), key), why:inv ? `${MULH} is always ${FN(k)}.` : `${DIVH} is always ${FN(k)}.` }); } }
    const w = stU(used, "E", inv, w => li > 0 ? true : Number.isInteger(w.k) && Number.isInteger(w.y1) && !["volt", "gear", "map"].includes(w.id)); if(!w) return null; const S = KSAY[w.id], U = S.U(w.x1), st = (L, v, key) => LBX(key, "", `<span class="wdS">${L[0]}</span>`, B_(FN(v)), `<span class="wdS">${L[1]}</span>`);
    return drawnQ("fk" + [w.id, w.x0, w.y0, w.x1], { cc:"wsVar", ask:`${w.say} ${w.f(w.x1)}`, steps:(L_, key) => RING("The two amounts vary", ["directly", "inversely"], w.inv ? 1 : 0, key) + (L_ < 2 ? st(S.K, w.k, key) + st(U, w.y1, key) : L_ === 2 ? PLK(`What stays the same, and what is it?`, `${sameW(w)} = ${FN(w.k)}`, key) + PLK("So the answer is", `${(w.$ ? money : FN)(w.y1)}${w.$ ? "" : ` ${U[1]}`}`, key) : (key ? PLK("Answer:", `${(w.$ ? money : FN)(w.y1)}${w.$ ? "" : ` ${U[1]}`}`, key) : wls(2) + PLINE("Answer:"))), why:`${kWork(w)}: ${lc1(w.km(w.k))} Then ${uWork(w)}.` });
  }

  /* ---------- F: a table and its graph ---------- */
  function wGra(level, i, o, used){
    const li = LVI[level], n = nth(used, "F" + li), inv = n % 2 === (li % 2 ? 0 : 1);
    if(li === 3){
      const z = uniq(used, () => pick([[12, 3], [36, 1], [16, 1], [18, 2], [24, 1.5], [8, 2], [9, 1], [32, 2]]), z => "Fx" + z); if(!z) return null; const [k, m] = z, x = Math.sqrt(k / m), y = m * x, X = Math.max(8, x * 2), Y = Math.max(10, y * 2), L = [1, 2, 3, 4, 5, 6, 8, 9, 10, 12].filter(d => isR2(k / d) && k / d <= Y && d <= X).slice(0, 6), pl = plP(null, X, Y, true), mm = X > 9 ? 4.9 : 5.8;
      return drawnQ("fx" + z, { full:true, side:true, cc:"wsVar wsPl", ask:`Draw ${vrH(INVV(k))} and ${vrH(DIRV(m))} on the same grid.`, fig:() => GV(pl, [], mm), figKey:() => GV(pl, [{ fn:q => k / q, c:BLUv }, { fn:q => m * q, c:TEAv }, DOT([x, y], GRN)], mm), steps:(L_, key) => TBi([{ h:X_, v:L }, { h:vrH(INVV(k)), v:L.map(d => FN(k / d)), b:true }, { h:vrH(DIRV(m)), v:L.map(d => FN(m * d)), b:true }], key, "bldT bldN") + PLK("Where do they cross?", PTH([x, y]), key) + PLK(`Which one is higher when ${X_} is bigger than that?`, "the direct variation", key) + PLK("How can you find that point from the equations?", `${NW(`${FN(m)} × ${X_} × ${X_} = ${k}`)}, so ${X_} × ${X_} is ${FN(k / m)}`.replace("1 × ", ""), key), why:`Where they cross, both equations have the same ${Y_}: ${NW(`${k} ÷ ${FN(x)} = ${FN(m)} × ${FN(x)} = ${FN(y)}`)}.` });
    }
    const w = stU(used, "F", inv, w => { const K = w.k; return !["gear", "step", "volt"].includes(w.id) && (inv ? K <= 400 : true) && (li > 0 || Number.isInteger(K)); }); if(!w) return null;
    const K = w.k, y = x => inv ? K / x : K * x, tr = w.id === "train", X = inv ? (tr ? [40, 50, 60, 80, 100, 120].concat(w.x0).filter((x, j, a) => a.indexOf(x) === j).sort((a, b) => a - b).filter(x => isR2(y(x) * 10)) : [1, 2, 3, 4, 5, 6, 8, 9, 10, 12, 15].concat(w.x0).filter((x, j, a) => a.indexOf(x) === j).sort((a, b) => a - b).filter(x => isR2(y(x) * 5) && (li > 0 || Number.isInteger(y(x))))) : [0, 1, 2, 3, 4, 5, 6, 8, 10], xs0 = inv ? X.filter(x => tr || x >= (K > 60 ? 2 : 1)) : X, near = xs0.filter(x => x === w.x0 || x <= w.x0 * 2.6), xs = near.length > 6 ? near.filter((x, j) => x === w.x0 || j % Math.ceil(near.length / 5) === 0) : near, mX = Math.max(...xs), mY = Math.max(...xs.map(y)), pl = plP(w, mX * 1.05, mY * 1.05, true), Rk = VR(inv ? -1 : 1, K), dots = xs.map(x => [x, r6(y(x))]); if(xs.length < 4) return null;
    const xm = xs.find(x => xs.includes(x * 2)) || xs[1];
    return drawnQ("gr" + [w.id, w.x0, w.y0], { full:true, side:true, cc:"wsVar wsPl", ask:`${w.say} Finish the table, then draw the graph.`, fig:() => GV(pl, [], 5.8), figKey:() => GV(pl, curV(q => vrV(Rk, q), w, pl.win, inv ? BLUv : TEAv).concat({ dots, c:inv ? BLUv : TEAv, r:3.4 }), 5.8), steps:(L_, key) => TBi([{ h:w.xt, v:xs }, { h:w.yt, v:xs.map(x => FN(y(x))), b:xs.map(x => x !== w.x0) }], key, "bldT bldN") + RING("The graph is", ["a straight line from (0, 0)", "a curve that never touches the axes"], inv ? 1 : 0, key) + PLK(li === 0 ? "What stays the same?" : `Write its equation, with ${X_} across and ${Y_} up:`, li === 0 ? `${sameW(w)}, always ${w.$ ? "$" : ""}${FN(K)}` : vrH(Rk), key) + (li === 2 && !w.dots ? PLK(`From the graph: about how much is the ${w.yn} for ${w.X(r6((xs[1] + xs[2]) / 2))}?`, `about ${w.$ ? "$" : ""}${vs(y((xs[1] + xs[2]) / 2), y(xs[2]) > 40 ? 0 : 1)}`, key) : ""), why:`${w.dots ? `Only whole numbers make sense for the ${w.xn}, so the graph is really the dots. A dotted line helps you to see the pattern. ` : ""}${inv ? `Every point has the same product, ${FN(K)}.` : `The gradient is ${FN(K)}: ${lc1(w.km(K))}`}` });
  }

  /* ---------- G: k from a graph ---------- */
  function wKgr(level, i, o, used){
    const li = LVI[level], n = nth(used, "G" + li), inv = n % 2 === 1;
    if(li === 3){ const z = uniq(used, () => { const I = Math.random() < .5, [a, b] = pick(I ? [[12, 24], [8, 24], [6, 18], [12, 36]] : [[.5, 2], [1, 3], [.5, 1.5], [1, 2.5]]); return Math.random() < .5 ? [I, a, b] : [I, b, a]; }, z => "Gt" + z); if(!z) return null; const [I, kA, kB] = z, at = I ? { 12:[4, 3], 24:[4, 6], 8:[2, 4], 6:[2, 3], 18:[3, 6], 36:[6, 6] } : { .5:[6, 3], 2:[3, 6], 1:[5, 5], 3:[2, 6], 1.5:[4, 6], 2.5:[2, 5] }, pl = plP(null, 9, 9), big = kA > kB ? "A" : "B", LY = [["A", kA, PUR], ["B", kB, ORA]].flatMap(([t, k, c]) => [{ fn:x => I ? k / x : k * x, c }, DOT(at[k], c, { t }) ]);
      return drawnQ("gt" + z, { cc:"wsVar", ask:`A and B are both ${I ? "inverse" : "direct"} variations.`, fig:() => GV(pl, LY, 5.2), steps:(L_, key) => PLK(`A: ${K_} =`, FN(kA), key) + PLK(`B: ${K_} =`, FN(kB), key) + PLK(`What does a bigger ${K_} do to the graph?`, I ? "the curve is further from the axes" : "the line is steeper", key), why:`Use the marked point on each: ${I ? MULH : DIVH}.` }); }
    const z = uniq(used, () => pick(inv ? [[2, 6, 4], [3, 4, 6], [2, 9, 3], [4, 5, 10], [3, 8, 12], [4, 6, 8], [5, 6, 15], [6, 5, 20]] : li === 0 ? [[2, 6, 10], [4, 8, 9], [3, 9, 7], [2, 8, 6], [5, 10, 12], [3, 12, 5], [4, 12, 20], [6, 6, 15]] : [[2, 5, 6], [4, 6, 20], [6, 9, 40], [5, 8, 12], [4, 3, 24], [8, 10, 60], [6, 15, 8], [8, 6, 20]]), z => "Gg" + inv + z); if(!z) return null; const [a, b, x] = z, k = inv ? a * b : b / a, y = inv ? k / x : k * x, R = VR(inv ? -1 : 1, k), pl = plP(null, a * 2.2, b * 1.8);
    return drawnQ("gg" + inv + z, { cc:"wsVar", ask:li === 0 ? `This graph is ${inv ? "an inverse" : "a direct"} variation.` : "This graph is a direct or an inverse variation.", fig:() => GV(pl, [{ fn:q => vrV(R, q), c:"#334155" }, DOT([a, b], ORA, { at:inv ? null : "b" })], 5.2), steps:(L_, key) => (li === 0 ? "" : RING("It is", ["direct", "inverse"], inv ? 1 : 0, key)) + (L_ < 2 ? LBX(key, "From the marked point:", `${K_} = ${key || L_ > 0 ? "" : inv ? `${a} × ${b} =` : `${b} ÷ ${a} =`}`, B_(FN(k))) : PLK(`${K_} =`, FN(k), key)) + PLK("Equation:", vrH(R), key) + PLK(`When ${axV(x)}, ${Y_} =`, FN(y), key), why:`${NW(inv ? `${a} × ${b} = ${FN(k)}` : `${b} ÷ ${a} = ${FN(k)}`)}${inv ? "" : ", which is also the gradient"}. Then ${NW(inv ? `${FN(k)} ÷ ${x} = ${FN(y)}` : `${FN(k)} × ${x} = ${FN(y)}`)}.` });
  }

  /* ---------- H: work backwards ---------- */
  function wBac(level, i, o, used){
    const li = LVI[level], n = nth(used, "H" + li), inv = n % 2 === 0;
    if(li === 3 && n % 2 === 0){ const z = uniq(used, () => pick(LEAVE), z => "Hl" + z); if(z){ const L = leaveW(z); return drawnQ("hl" + z, { cc:"wsVar", ask:L.say, steps:(L_, key) => PLK("The whole job, in hours of work:", NW(`${L.p} × ${L.h} = ${L.tot}`), key) + PLK(`Done after ${L.t} ${L.t === 1 ? "hour" : "hours"}, and still to do:`, `${L.p * L.t}, and ${NW(`${L.tot} − ${L.p * L.t} = ${L.left}`)}`, key) + PLK("So it takes", NW(`${L.left} ÷ ${L.q} = ${FN(L.ans)} hours`), key, "more"), why:`The hours of work don’t change. ${cap(wordN(L.q))} ${L.who} share what is left.` }); } }
    const w = stU(used, "H", inv, w => li > 0 ? true : Number.isInteger(w.k) && !["volt", "gear", "map"].includes(w.id)); if(!w) return null; const u = BACKU[w.id][1], KB = B_(FN(w.k), String(w.k).length > 3 ? "n2" : null);
    return drawnQ("hb" + [w.id, w.x0, w.y0, w.x1], { cc:"wsVar", ask:`${w.say} ${w.g(w.y1)}`, steps:(L_, key) => L_ < 2 ? LBX(key, `${sameW(w)} is always${w.$ ? " $" : ""}`, KB) + (w.inv ? LBX(key, "So:", `? × ${FN(w.y1)} =`, KB) : LBX(key, "So:", KB, `× ? = ${FN(w.y1)}`)) + LBX(key, "Answer:", B_(FN(w.x1)), `<span class="wdS">${u}</span>`) : key ? PLK("Answer:", `${FN(w.x1)} ${u}`, key) : wls(2) + PLINE("Answer:", u), why:w.inv ? `${kWork(w)}, and ${NW(`${FN(w.k)} ÷ ${FN(w.y1)} = ${FN(w.x1)}`)}.` : `${kWork(w)}, and ${NW(`${FN(w.y1)} ÷ ${FN(w.k)} = ${FN(w.x1)}`)}.` });
  }

  /* ---------- I: by what factor? ---------- */
  function wFac(level, i, o, used){
    const li = LVI[level], ps = shuffle(li === 0 ? [1, -1, 1, -1] : [1, -1, 1, -1, -1]), M = shuffle(li === 0 ? [2, 3, .5, 2, 4] : li === 1 ? [3, .5, 10, 4, .2] : li === 2 ? [1.5, .5, 5, .1, 3] : [2, 3, .5, 1.5, 10]);
    /* at Spicy, percentages: [the multiplier, what happens to x, the same in an inverse variation] */
    const PC = { "-1":shuffle([[1.25, "goes up by 25%", "goes down by 20%"], [.8, "goes down by 20%", "goes up by 25%"], [.5, "goes down by 50%", "doubles, so it goes up by 100%"]]), 1:shuffle([[1.25, "goes up by 25%", "goes up by 25%"], [.7, "goes down by 30%", "goes down by 30%"]]) };
    const rows = ps.map((p, j) => { const m = M[j], f = Math.pow(m, p), pc = li === 3 && PC[p].length ? PC[p].shift() : null; if(pc) return [propH(p), `${X_} ${pc[1]}`, { a:`${Y_} ${pc[2]}` }]; const D = f < 1, v = D ? r6(1 / f) : f; return [propH(p), `${X_} ${chW(m)}`, { a:`${Y_} is ${CHG[f] ? CHG[f][0].slice(3) : `${D ? "divided" : "multiplied"} by ${FN(v)}`}` }]; });
    const sig = "fac" + rows.map(r => stripT(r[0] + r[1])); if(used.has(sig)) return null; used.add(sig);
    return drawnQ(sig, { full:true, cc:"wsVar", ask:`What happens to ${Y_}? You don’t need to know ${K_}.`, steps:(L_, key) => TQ(["Relationship", `What happens to ${X_}`, `What happens to ${Y_}`], rows, key, "varT facT") + (li === 3 ? PLK(`In an inverse variation, why isn’t “up by 25%” matched by “down by 25%”?`, NW(`1 ÷ 1.25 = 0.8, not 0.75`), key) : PLK(`Try one of them with ${EQ0(`${K_} = 12`)} and ${EQ0(`${X_} = 2`)} to check.`, `such as ${propH(-1)}: from ${NW("12 ÷ 2 = 6")} to ${NW("12 ÷ 4 = 3")} when ${X_} is doubled`, key)), why:`Direct: ${Y_} changes by the same multiplier. Inverse: divide by it instead.` });
  }

  /* ---------- J: with a square. An extension: it is not in NESA's dot points for MA5-RAT-P-01 ---------- */
  const SQS = [
    { id:"fall", p:2, q:(a, b, x) => `The distance a stone falls varies directly as the square of the time. It falls ${b} m in the first ${a === 1 ? "second" : `${a} seconds`}. How far does it fall in the first ${x} seconds?`, N:[[2, 20, 3], [2, 20, 5], [1, 5, 4], [3, 45, 2]], u:["", "m"], X:"time", Y:"distance" },
    { id:"brake", p:2, q:(a, b, x) => `On one road, the braking distance of a car varies directly as the square of its speed. At ${a} km/h it is ${b} m. What is it at ${x} km/h?`, N:[[40, 10, 80], [30, 6, 60], [50, 16, 100], [40, 10, 60]], u:["", "m"], X:"speed", Y:"braking distance" },
    { id:"paver", p:2, q:(a, b, x) => `The mass of a square paver varies directly as the square of its width, if the thickness is the same. One that is ${a} cm wide has a mass of ${b} kg. What is the mass of one that is ${x} cm wide?`, N:[[20, 3, 40], [30, 9, 40], [20, 4, 50], [40, 12, 60]], u:["", "kg"], X:"width", Y:"mass" },
    { id:"light", p:-2, q:(a, b, x) => `The brightness of a lamp varies inversely as the square of the distance from it. At ${a} m the reading is ${b} units. What is it at ${x} m?`, N:[[2, 36, 3], [1, 100, 5], [2, 90, 6], [3, 40, 6], [4, 25, 2]], u:["", "units"], X:"distance", Y:"reading" }
  ];
  function wSqr(level, i, o, used){
    const li = LVI[level], z = uniq(used, () => { const S = pick(SQS), q = pick(S.N.filter(q => li < 2 ? Number.isInteger(q[2] / q[0]) || Number.isInteger(q[0] / q[2]) : true)); return q ? { S, q } : null; }, z => "J" + z.S.id + z.q); if(!z) return null; const { S, q:[a, b, x] } = z, p = S.p, k = b / Math.pow(a, p), y = r6(k * Math.pow(x, p)), D = x < a, m = D ? a / x : x / a, inv = p < 0, mul = inv === D;
    return drawnQ("sq" + S.id + z.q, { cc:"wsVar", ask:S.q(a, b, x), steps:(L_, key) => L_ < 2 ? PLK(`What happens to the ${S.X}?`, `it is ${D ? "divided" : "multiplied"} by ${FN(m)}`, key) + PLK(`So the ${S.Y} is ${mul ? "multiplied" : "divided"} by`, NW(`${FN(m)} × ${FN(m)} = ${FN(m * m)}`), key) + PLK("Answer:", `${FN(y)} ${S.u[1]}`, key, S.u[1]) : key ? PLK("Answer:", `${FN(y)} ${S.u[1]}`, key) : wls(2) + PLINE("Answer:", S.u[1]), why:`${NW(`${vs(b)} ${mul ? "×" : "÷"} ${FN(m * m)} = ${FN(y)}`)}.` });
  }

  /* ---------- K: spot the mistake ---------- */
  function wMisV(level, i, o, used){ const n = nth(used, "K"), it = freshIt(used, () => (n % 2 ? fkMis : kdMis)(level)); return it ? MIS(it, level) : null; }

  /* ---------- L: fluency ---------- */
  function wFluV(level, i, o, used){
    const li = LVI[level], k1 = pick(li < 2 ? [3, 4, 5, 6] : [1.5, 2.5, 3.5]), k2 = pick([24, 36, 48]), x1 = pick([4, 6, 8]), x2 = pick([3, 4, 6, 8]), [a, b] = pick([[4, 12], [5, 20], [3, 21], [6, 30]]), [c, d] = pick([[3, 8], [4, 7], [5, 9], [6, 4]]), y0 = pick([12, 20, 30, 40]), y1 = pick([12, 24, 36]), q = pick([3, 4, 5, 10]), y2 = pick([60, 120, 180]), x3 = pick([2, 4, 6]);
    const parts = [[`${vrH(DIRV(k1))}, ${axV(x1)}: ${Y_} =`, FN(k1 * x1), "xs"], [`${vrH(INVV(k2))}, ${axV(x2)}: ${Y_} =`, FN(k2 / x2), "xs"], [`${propH(1)}, and ${ayV(b)} when ${axV(a)}: ${K_} =`, FN(b / a), "xs"], [`${propH(-1)}, and ${ayV(d)} when ${axV(c)}: ${K_} =`, FN(c * d), "xs"], [`${propH(1)}, and ${ayV(y0)}. Double ${X_}: ${Y_} =`, FN(2 * y0), "xs"], [`${propH(-1)}, and ${ayV(y1)}. Double ${X_}: ${Y_} =`, FN(y1 / 2), "xs"], [`${vrH(DIRV(k1))}, ${ayV(k1 * x3)}: ${X_} =`, FN(x3), "xs"], li < 2 ? [`${vrH(INVV(k2))}, ${ayV(k2 / x3)}: ${X_} =`, FN(x3), "xs"] : [`${propH(-1)}, and ${ayV(y2)}. ${X_} is multiplied by ${q}: ${Y_} =`, FN(y2 / q), "xs"]];
    return drawnQ("flu" + [k1, k2, x1, x2, a, c, y0, y1, q, y2, x3], { full:true, cc:"wsFlu wsVar", ask:"Quick ones.", steps:(L_, key) => PARTS(parts, key), why:"" });
  }

  /* ---------- the page ---------- */
  const TYPES = [
    T_("A", "#0f766e", "#f0fdfa", 1, "Change one", "Four stories: double one amount. What happens to the other? At Spicy, start from what you want.", "twice the taps, half the time", "What happens to the other one?", wDbl, { max:4 }),
    T_("B", "#1d4ed8", "#eff6ff", 2, "Test a table", "Work out y ÷ x and x × y for every pair. One pair is never enough.", "24, 24, 24, 21: neither", "Is it the same for every pair?", wTab, { max:8 }),
    T_("C", "#6d28d9", "#faf5ff", 1, "Direct, inverse or neither?", "Six pairs of amounts to sort, with a reason for each one.", "a candle burning down: neither", "Sort them, and say why.", wSrt, { max:2 }),
    T_("D", "#a21caf", "#fdf4ff", 1, "Four ways to say it", "In NESA’s words, with ∝, as an equation and as a graph: one is given, find the others. At Spicy, find the constant of variation too.", "T is proportional to the reciprocal of s: T = k/s", "The same relationship, four ways.", wFrm, { max:4 }),
    T_("E", "#c2410c", "#fff7ed", 4, "Find k, then use it", "A story and one pair of numbers. Find what stays the same, then another value.", "3 painters, 8 hours: 24 hours of work", "What stays the same?", wFnd, { max:12 }),
    T_("F", "#15803d", "#f0fdf4", 2, "A table and its graph", "Finish the table, then draw the graph on a printed grid. At Spicy, two graphs that cross.", "y = 12/x and y = 3x meet at (2, 6)", "Plot the points, then join them.", wGra, { max:6 }),
    T_("G", "#0369a1", "#f0f9ff", 2, "k from a graph", "One marked point gives k, the equation, and values that are off the graph.", "(4, 6) on a curve: k = 24", "One point is enough.", wKgr, { max:8 }),
    T_("H", "#b45309", "#fffbeb", 2, "Work backwards", "The other amount is known this time. At Spicy, some people leave before the job is finished.", "How many painters for 4 hours?", "Start from what stays the same.", wBac, { max:10 }),
    T_("I", "#be185d", "#fdf2f8", 1, "By what factor?", "No numbers for y, and no k. Only what happens to x. At Spicy, percentages.", "y ∝ 1/x: x up by 25%, y down by 20%", "You don’t need k.", wFac, { off:true, mix:true, max:4 }),
    T_("J", "#0e7490", "#ecfeff", 2, "Extension: with a square", "Beyond the syllabus dot points for this outcome. Falling, braking, light and pavers: one amount varies as the square of the other.", "3 times as far away: a ninth as bright", "Use the multiplier twice.", wSqr, { off:true, max:8 }),
    T_("K", "#dc2626", "#fef2f2", 2, "Spot the mistake", "Someone’s working to put right: adding instead of multiplying, the wrong kind, k upside down.", "“twice the taps, twice the time”", "Find it, and say what to do instead.", wMisV, { max:8 }),
    T_("L", "#334155", "#f8fafc", 1, "Fluency", "Eight quick ones: find y, find x, find k, double x.", "y = 24/x, x = 6: y = 4", "Quick ones.", wFluV, { off:true, max:4 })
  ];
  function exampleV(){
    const g = onlyOf("FG", "FG")(TYPES), pl = plP(null, 8, 12);
    if(g) return exStrip(GV(pl, [{ fn:x => 24 / x, c:BLUv }, DOT([3, 8], ORA)], 4.2), `This curve is an inverse variation`, [["The point", `(3, 8)`, "read it from the grid"], ["What stays the same", `3 × 8 = 24`, `so ${EQ0(`${K_} = 24`)}`], ["Equation", vrH(INVV(24)), `the same as ${EQ0(`${X_} × ${Y_} = 24`)}`], ["Use it", `24 ÷ 6 = 4`, `when ${axV(6)}, ${ayV(4)}`]]);
    return exStrip("", "3 painters take 8 hours to paint a hall. How long would 4 painters take?", [["Which kind?", "inverse", "twice as many painters would take half the time"], ["What stays the same", "3 × 8 = 24", "painters × hours: one painter alone would take 24 hours"], ["Use it", "24 ÷ 4 = 6", "4 painters would take 6 hours"], ["Check", "4 × 6 = 24", "the same as before"]]);
  }
  startPage({ title:"Direct and Inverse Variation", paper:"Direct and Inverse Variation", code:() => "Stage 5 · MA5\u2011RAT\u2011P\u201101 (Path)",
    types:TYPES, levels:LV_(["two kinds only, whole numbers, and a box for each step", "some are neither, and both kinds are mixed", "tables with no story, and less help", "near misses, any multiplier, and jobs that change part way"]), example:exampleV,
    yourTurn:n => { const P = [["ACE", "Write a story of your own for y = 60/x. What does the 60 mean in it?"], ["AEH", "Write a story of your own for y = 2.5x. What does the 2.5 mean in it?"], ["BC", "Make a table with four pairs that looks like inverse variation at first, but isn’t."], ["D", "Write three sentences about y = 3x. Use different words each time, and make them all mean the same thing."], ["DG", "Draw y = 2x and y = 2/x on one set of axes. What is the same about them? What is different?"], ["FG", "How many points with whole-number coordinates are on y = 36/x? List them."], ["CK", "“The more you study, the fewer mistakes you make, so it is inverse variation.” What would have to be true?"], ["J", "A photo is made 10% wider and 10% taller. By what percentage does its area go up?"], ["H", "5 people take 6 hours. How many people would be needed to finish in 1 hour? Would that really work?"]], Q = P.filter(p => [...p[0]].some(onT)); return Q.length ? Q[n % Q.length][1] : P[0][1]; },
    api:{ SG, T:{} } });
