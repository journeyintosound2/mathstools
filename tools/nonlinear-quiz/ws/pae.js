  /* =====================================================================
     PARABOLAS AND EXPONENTIALS — the paper's sections (tools/
     nonlinear-quiz/ws/pae.js). A square that grows and the parabola it
     makes (A to D), its equation (E, F) and its work (G); an exponential
     graph, its mirror image and its equation (H, I, J), doubling and
     halving (K); a line and a curve (L); a parabola from folds (M); a
     mistake (N); fluency (O).
     ===================================================================== */
  const byLv = (level, L) => L[LVI[level]], CU = ["Concave up", "Concave down"], AX = `${X_}\u2011axis`, AY = `${Y_}\u2011axis`, ptT = (x, y) => NW(`(${nmH(x)}, ${ansH(y)})`), rng = (a, b, s) => { const o = []; for(let v = a; v <= b + 1e-9; v += s || 1) o.push(r6(v)); return o; };
  /* a plane that holds these values: friendly rows, 0 always on it */
  function planeFor(xs, vals, o){
    const lo = Math.min(0, ...vals), hi = Math.max(1, ...vals), g = hi - lo, yg = g <= 14 ? 1 : g <= 28 ? 2 : g <= 70 ? 5 : 10, ye = yg === 1 && g > 9 ? 2 : 1, M = yg * ye, y0 = Math.floor(lo / M + 1e-9) * M, y1 = Math.ceil(hi / M - 1e-9) * M;
    return Object.assign({ win:[xs[0], xs[xs.length - 1], y0, y1], yg, ye, sq:xs.length > 7 ? 30 : 34, sqy:Math.max(15, Math.min(24, 300 / ((y1 - y0) / yg))), fs:11, aria:"A grid for a graph" }, o || {});
  }
  const dots = (xs, f, c) => xs.map(x => [x, f(x), "", c || PLN.green]), inWin = (w, P) => P.filter(p => p[1] >= w.win[2] - 1e-9 && p[1] <= w.win[3] + 1e-9);
  const BASE = { R:QUA(1, 0), c:"#64748b", sw:2.2, dash:"7 4" };

  /* ---------- A: grow a square ---------- */
  function sqFig(n, key, extra){
    const u = 20, N = n + 2, W = (N + (extra ? 1 : 0)) * u; let h = "", d = "";
    for(let a = 0; a <= W / u; a++) d += `M${a * u} 0V${N * u}`; for(let a = 0; a <= N; a++) d += `M0 ${a * u}H${W}`; h += `<path d="${d}" fill="none" stroke="#94a3b8" stroke-width="1" stroke-dasharray="1.5 3.5"/>`;
    const t = (x, y, f, s) => `<rect x="${x * u + .9}" y="${(N - 1 - y) * u + .9}" width="${u - 1.8}" height="${u - 1.8}" rx="2.5" fill="${f}" stroke="${s}" stroke-width="1.3"/>`;
    for(let y = 0; y < n; y++) for(let x = 0; x < n; x++) h += t(x, y, "#99f6e4", "#0f766e");
    if(key) for(let i = 0; i <= n; i++){ h += t(n, i, i === n ? "#fdba74" : "#bbf7d0", i === n ? "#c2410c" : "#15803d"); if(i < n) h += t(i, n, "#bbf7d0", "#15803d"); }
    if(extra) for(let i = 0; i < extra; i++) h += t(N, i, "#c4b5fd", "#6d28d9");
    return mmW(`<svg class="pcPic tileP" viewBox="-1 -1 ${W + 2} ${N * u + 2}" role="img" aria-label="A square of tiles, ${n} wide, on a grid">${h}</svg>`, 6.2 / u * DK(), 52);
  }
  function wGrow(level, i, o, used){
    const li = LVI[level], [n, a, b] = uniq(used, () => pick(byLv(level, [[[3, 10], [4, 12], [2, 10], [5, 15]], [[3, 10, 2], [4, 12, 3], [2, 20, 1], [3, 15, 4]], [[4, 20], [3, 30], [5, 50], [4, 40]], [[3, 40], [4, 20], [5, 60], [3, 30]]])), z => "A" + level + z);
    if(li < 2){ const c = b || 0, xs = [1, 2, 3, 4, 5], ys = xs.map(x => x * x + c), st = ["", ...stepsL(ys)];
      return drawnQ("grow" + [n, a, c], { full:true, side:true, cc:"wsPl", ask:`This square is ${n} tiles wide.${c ? ` There ${c === 1 ? "is always 1 extra tile" : `are always ${wordN(c)} extra tiles`} beside it.` : ""} Draw the border that makes it ${n + 1} wide. Then fill in the table.`, fig:() => sqFig(n, false, c), figKey:() => sqFig(n, true, c),
        steps:(L, key) => TBi([{ h:"wide", v:xs }, { h:"tiles", v:ys, b:[L > 0, L > 0, true, true, true] }, { h:"new tiles", v:st.map(v => v === "" ? "" : sgn(v)), b:st.map((v, j) => j > (L === 0 ? 1 : 0)) }], key) + (c ? PLK(`What ${c === 1 ? "does the extra tile" : "do the extra tiles"} do to the new tiles?`, `nothing: ${c === 1 ? "it is" : "they are"} there every time`, key) : row(W_("The border is"), BLN(n, key), W_("up the side,"), BLN(n, key), W_("along the top, and"), BLN(1, key), W_("in the corner."))) + PLK(`From ${a} wide to ${a + 1} wide, how many new tiles?`, NW(`${a} + ${a} + 1 = ${2 * a + 1}`), key),
        why:`The new tiles go up by 2 each time: one more up the side, and one more along the top. That is why ${eqR(QUA(1, c))} gets steeper and steeper.` }); }
    const A2 = a * a, up = A2 + 2 * a + 1, dn = A2 - 2 * a + 1;
    return drawnQ("grow2" + [n, a, li], { full:true, side:true, cc:"wsPl", ask:`Draw the border that makes this square ${n + 1} wide. Then use borders to find squares without a calculator.`, fig:() => sqFig(n, false), figKey:() => sqFig(n, true),
      steps:(L, key) => PLK(`From ${a} wide to ${a + 1} wide, the border is:`, NW(`${a} + ${a} + 1 = ${2 * a + 1}`), key) + PLK(NW(`${a}<sup>2</sup> = ${vs(A2)}, so ${a + 1}<sup>2</sup> =`), NW(`${vs(A2)} + ${2 * a + 1} = ${vs(up)}`), key) + PLK(NW(`${a - 1}<sup>2</sup> =`), NW(`${vs(A2)} − ${2 * a - 1} = ${vs(dn)}`), key) + (L === 2 ? PLK(`From ${LV("n")} wide to ${NW(`${LV("n")} + 1`)} wide, the border is:`, NW(`2${LV("n")} + 1`), key) : PLK(`Halfway between ${vs(A2)} and ${vs(up)}:`, vs((A2 + up) / 2), key) + PLK(NW(`${a}.5<sup>2</sup> =`), `${NW(`${vs(r6((a + .5) * (a + .5)))}`)}, which is less`, key)),
      why:li === 2 ? "The border is always one side, then the other side, and 1 in the corner. Going back takes the last border off again." : `The graph of ${QE(1, 0)} sags below a straight line between two of its points. That is why ${NW(`${a}.5<sup>2</sup>`)} is a quarter less than halfway.` });
  }
  const BLN = (v, key) => key ? gK(vs(v)) : `<span class="ln sh"></span>`;

  /* ---------- B: plot a parabola ---------- */
  const PBK = [[[1, 0, 3], [1, 1, 3], [2, 0, 2], [1, 2, 3]], [[1, -4, 3], [1, -1, 3], [1, -3, 3], [2, -2, 2], [1, 3, 3]], [[-1, 4, 3], [-1, 9, 3], [-1, 0, 3], [-2, 8, 2], [-1, 1, 3]], [[.5, -2, 4], [2, -8, 3], [-.5, 8, 4], [-2, 8, 3], [.5, -4.5, 4]]];
  function wPlotP(level, i, o, used){
    const li = LVI[level], [k, c, m] = nxt(used, "B" + level, PBK[li]), R = QUA(k, c), xs = rng(-m, m), ys = xs.map(x => val(R, x)), w = planeFor(xs, ys), r = k * c < 0 ? Math.sqrt(-c / k) : c === 0 ? 0 : null, two = !(k === 1 && c === 0) && li < 2;
    return drawnQ("plot" + [k, c], { full:true, side:true, cc:"wsPl", ask:`Fill in the table for ${eqR(R)}. Plot the points and join them with a smooth curve.`, fig:() => CP(w, 8, [], "", 66), figKey:() => CP(Object.assign({}, w, { pts:dots(xs, x => val(R, x)) }), 8, [{ R, c:PLN.green, sw:2.6 }], "", 66),
      steps:(L, key) => TBi([{ h:X_, v:xs }].concat(two ? [{ h:X2, v:xs.map(x => x * x), b:true }] : []).concat([{ h:Y_, v:ys, b:xs.map(x => !(L === 0 && (x === 0 || x === 1))) }]), key, "plT") + PLK("Its vertex, where it turns:", ptT(0, c), key) + PLK("Its axis of symmetry, the fold line:", EQN(`${X_} = 0`), key) + RING("It is", CU, k > 0 ? 0 : 1, key) + (li >= 1 ? PLK(`Where it crosses the ${AX}:`, r == null ? "nowhere" : r === 0 ? "at 0, where it turns" : isInt(r) ? `${NW(`${X_} = −${r}`)} and ${NW(`${X_} = ${r}`)}` : `near ${NW(`${X_} = −${vs(rd(r, 1))}`)} and ${NW(`${X_} = ${vs(rd(r, 1))}`)}`, key) : ""),
      why:`A negative number squared is positive: ${NW(`${pr(`−${m}`)}<sup>2</sup> = ${m * m}`)}, the same as ${NW(`${m}<sup>2</sup>`)}. So the two sides match.${r != null && r > 0 && li >= 1 && !isInt(r) ? ` It crosses the ${AX} where ${NW(`${X2} = ${ansH(-c / k)}`)}.` : ""}` });
  }

  /* ---------- C: stretch and flip ---------- */
  const STK = [[[2, 2, [-3, 3, 0, 9]], [3, 2, [-3, 3, 0, 12]]], [[.5, 4, [-4, 4, 0, 10]], [.25, 4, [-4, 4, 0, 10]], [2, 2, [-3, 3, 0, 9]]], [[-1, 3, [-3, 3, -10, 6]], [-2, 2, [-3, 3, -8, 6]], [-.5, 4, [-4, 4, -8, 6]]], [[-.25, 4, [-4, 4, -4, 6]], [1.5, 2, [-3, 3, 0, 9]], [-1.5, 2, [-3, 3, -6, 6]], [-3, 2, [-3, 3, -12, 4]]]];
  function wStretch(level, i, o, used){
    const li = LVI[level], [k, m, win] = nxt(used, "C" + level, STK[li]), R = QUA(k, 0), xs = rng(-m, m), n = win[3] - win[2], w = { win, sq:34, sqy:Math.max(15, Math.min(24, 290 / n)), ye:n > 9 ? 2 : 1, fs:11, aria:"The graph of y = x squared" }, a = Math.abs(k), F0 = Object.assign({}, BASE, { h:"" });
    return drawnQ("str" + k, { full:true, side:true, cc:"wsPl", ask:`The dashed graph is ${QE(1, 0)}. Fill in the table, then draw ${eqR(R)} on the same grid.`, fig:() => CP(w, 8, [F0], "", 66), figKey:() => CP(Object.assign({}, w, { pts:inWin(w, dots(xs, x => val(R, x))) }), 8, [F0, { R, c:PLN.green, sw:2.6 }], "", 66),
      steps:(L, key) => TBi([{ h:X_, v:xs }, { h:X2, v:xs.map(x => x * x), b:L >= 2 }, { h:EQN(rhsH(R)), v:xs.map(x => k * x * x), b:xs.map(x => !(L === 0 && x === 1)) }], key, "plT") + PLK("Every height is multiplied by:", nmH(k), key) + (a === 1 ? "" : RING(`Next to ${QE(1, 0)} it is`, ["narrower", "wider"], a > 1 ? 0 : 1, key)) + (k < 0 ? RING("It is", CU, 1, key) : "") + PLK("Which point doesn’t move?", "(0, 0)", key),
      why:`${NW(`${nmH(k)} × 0 = 0`)}, so the vertex stays where it is.${a > 1 ? " The other heights get further from 0, so it looks narrower." : a < 1 ? " The other heights get closer to 0, so it looks wider." : ""}${k < 0 ? ` A number less than 0 turns every height over: a mirror image in the ${AX}.` : ""}` });
  }

  /* ---------- D: lift it ---------- */
  const LFT = [[[1, 2], [1, 3], [1, 1]], [[1, -4], [1, -1], [1, -2], [1, 4]], [[-1, 4], [-1, 1], [-1, -2], [-1, 5]], [[1, -4, 3, 5], [1, 3, 2, 7], [-1, 6, 2, 2], [1, -6, 3, 3]]];
  function wLift(level, i, o, used){
    const li = LVI[level], [k, c, px, py] = nxt(used, "D" + level, LFT[li]), R = QUA(k, c), y0 = k > 0 ? Math.min(-1, c - 1) : Math.min(-6, c - 5), y1 = k > 0 ? Math.max(9, 9 + Math.min(0, c)) : Math.max(2, c + 1), Y0 = Math.floor(y0 / 2) * 2, Y1 = Math.ceil(y1 / 2) * 2, w = { win:[-4, 4, Y0, Y1], ye:2, sq:32, sqy:Math.max(15, Math.min(22, 290 / (Y1 - Y0))), fs:11, aria:"A parabola to move" }, B = Object.assign({}, BASE, { R:QUA(k, 0) }), xs = rng(-3, 3), r = k * c < 0 ? Math.sqrt(-c / k) : null, d = Math.abs(c);
    return drawnQ("lift" + [k, c, px || ""], { full:true, side:true, cc:"wsPl", ask:px ? `A parabola ${EQN(`${Y_} = ${k < 0 ? MINUS : ""}${X2} + ${LV("c")}`)} goes through ${ptT(px, py)}. Find ${LV("c")}. Then draw it. The dashed graph is ${QE(k, 0)}.` : `The dashed graph is ${QE(k, 0)}. Move every point to draw ${eqR(R)}.`, fig:() => CP(w, 7.6, [B], "", 66), figKey:() => CP(Object.assign({}, w, { pts:inWin(w, dots(xs, x => val(R, x))) }), 7.6, [B, { R, c:PLN.green, sw:2.6 }], "", 66),
      steps:(L, key) => (px ? PLK(`At ${NW(`${X_} = ${px}`)}:`, NW(`${k < 0 ? MINUS : ""}${px * px} + ${LV("c")} = ${nmH(py)}, so ${LV("c")} = ${nmH(c)}`), key) : "") + PLK("Every point moves:", `${d} ${c > 0 ? "up" : "down"}`, key) + PLK("Its vertex:", ptT(0, c), key) + (L >= 1 ? PLK(`Where it crosses the ${AX}:`, r == null ? "nowhere" : isInt(r) ? `${NW(`${X_} = −${r}`)} and ${NW(`${X_} = ${r}`)}` : `near ${NW(`${X_} = −${vs(rd(r, 1))}`)} and ${NW(`${X_} = ${vs(rd(r, 1))}`)}`, key) : "") + PLK(`How far apart are the two graphs at ${NW(`${X_} = 100`)}?`, `still ${d}`, key),
      why:`${NW(`${k < 0 ? MINUS : ""}${X2}`)} and then ${NW(`${c < 0 ? MINUS : "+"} ${d}`)}: every height changes by the same amount. The graphs look closer at the sides because they are so steep there. Straight up and down they are always ${d} apart.${r != null && !isInt(r) ? ` It crosses the ${AX} where ${NW(`${X2} = ${d}`)}.` : ""}` });
  }

  /* ---------- E: read the parabolas ---------- */
  const RDP = [[[[1, 0], [1, 3], [1, -2]], [[1, 1], [1, 4], [1, -3]], [[1, 2], [1, -1], [1, -4]]], [[[1, -4], [-1, 4], [1, 2]], [[-1, 1], [1, 3], [-1, 6]], [[1, -1], [-1, -2], [-1, 5]]], [[[2, 0], [.5, 0], [-1, 0]], [[3, 0], [.25, 0], [-.5, 0]], [[2, 1], [-2, 0], [.5, 3]]], [[[2, -3], [-.5, 5], [.25, 1]], [[-2, 6], [.5, -4], [1.5, 1]], [[3, -5], [-.25, 4], [-1.5, 0]]]];
  function wReadP(level, i, o, used){
    const li = LVI[level], S = nxt(used, "E" + level, RDP[li]), w = { win:[-4, 4, -6, 8], ye:2, sq:34, sqy:20, fs:11, aria:"Three parabolas on one grid" }, C3 = [PLN.teal, PLN.purple, PLN.orange], lst = li === 0 ? shuffle(S.map(([k, c]) => QE(k, c)).concat([QE(1, S[1][1] + 1)])) : null;
    /* a letter at the vertex side: beside the curve, 1 across, where it is clear of the others */
    const G = S.map(([k, c], j) => ({ R:QUA(k, c), c:C3[j], sw:2.6, dash:CDASH[j] })), g = planeGeo(w), used2 = [], lab = S.map(([k, c], j) => { const f = x => k * x * x + c; let best = null; for(const x of [0, 1.2, -1.2, 1.7, -1.7, 2.2, -2.2, .7, -.7, 2.8, -2.8]){ const y = f(x), up = k > 0 ? 1 : -1; for(const s of [-1, 1]){ const X = g.X(x) + (x > 0 ? 13 : x < 0 ? -13 : 0) * (s === -1 ? 1 : -1), Y = g.Y(y) + (x === 0 ? s * up * -15 : 4); if(Y < 20 || Y > g.H - 12) continue; const dst = Math.min(...S.flatMap(([a, b]) => rng(-4, 4, .1).map(t => Math.hypot(g.X(t) - X, g.Y(a * t * t + b) - (Y - 4)))), ...used2.map(p => Math.hypot(p[0] - X, p[1] - Y) / 1.6), Math.abs(X - g.X(0)) + 3, Math.abs(Y - 5 - g.Y(0)) - 9); if(!best || dst > best[2]) best = [X, Y, dst]; } } used2.push(best); return `<text x="${best[0].toFixed(1)}" y="${best[1].toFixed(1)}" font-size="15" font-weight="900" text-anchor="middle" class="halo ui" fill="${C3[j]}">${"ABC"[j]}</text>`; }).join("");
    return drawnQ("readp" + S.join(";"), { full:true, side:true, cc:"wsPl", ask:`Write the equation of each parabola.${lst ? " One of the equations in the list is not used." : ""}`, fig:() => CP(w, 8, G, lab, 70),
      steps:(L, key) => (lst ? `<div class="stp ind eqList">${lst.join("")}</div>` : "") + S.map(([k, c], j) => PLK(`${"ABC"[j]}:`, QE(k, c), key)).join("") + (L >= 1 && L < 3 ? PLK("How did you find the number in front?", li === 1 ? "it opens up for +, down for −" : "from the vertex, 1 across: how far up or down?", key) : ""),
      why:`${li < 2 ? `The number on the end is where it crosses the ${AY}: ${S.map(([k, c], j) => `${"ABC"[j]} at ${nmH(c)}`).join(", ")}.${li === 1 ? ` Concave down has a minus in front of ${X2}.` : ""}` : `Start at the vertex and go 1 across: ${S.map(([k, c], j) => `${"ABC"[j]} goes ${k > 0 ? "up" : "down"} ${nmH(Math.abs(k))}`).join(", ")}. That is the number in front of ${X2}.`}` });
  }

  /* ---------- F: what can you tell from the equation? ---------- */
  const TLL = [[[1, 3], [1, 0], [-1, 0], [1, -4], [-1, 2], [1, 1], [1, -1], [-1, 4]], [[2, 0], [-1, 9], [1, -9], [-1, -1], [3, 2], [-2, 0], [1, -5], [-1, 6]], [[.5, -8], [-2, 5], [3, 0], [-.5, -1], [2, -8], [-3, 12], [.25, 4], [-1, -7]], [[-.5, 8], [3, -12], [2, 7], [-4, 0], [-2, -3], [5, -5], [.5, 0], [-1, 100]]];
  function wTell(level, i, o, used){
    const li = LVI[level], R = uniq(used, () => shuffle(TLL[li]).slice(0, 4).sort((a, b) => .5 - Math.random()), z => "F" + level + z.map(String).sort().join("|")), flip = li === 3, eq = ([k, c], j) => flip && j % 2 && c ? EQN(`${Y_} = ${nmH(c)} ${k < 0 ? MINUS : "+"} ${Math.abs(k) === 1 ? "" : nmH(Math.abs(k))}${X2}`) : QE(k, c), nx = ([k, c]) => c === 0 ? 1 : k * c < 0 ? 2 : 0;
    return drawnQ("tell" + R.map(String).sort().join("|"), { full:true, cc:"wsTell", ask:"Don’t draw them. What can you tell from each equation?", fig:"",
      steps:(L, key) => `<table class="tblP sortT ftT ind"><tr><th class="tq">Equation</th><th>It is</th><th>Vertex</th><th>Times it crosses the ${AX}</th>${li === 3 ? "<th>Where?</th>" : ""}</tr>${R.map((z, j) => `<tr><td class="tq">${eq(z, j)}</td><td class="tc">${CW(CU, key ? (z[0] > 0 ? 0 : 1) : -1)}</td><td class="vx">${key ? gK(ptT(0, z[1])) : ""}</td><td class="tc">${CW(["0", "1", "2"], key ? nx(z) : -1)}</td>${li === 3 ? `<td class="vx wd">${key ? gK(nx(z) === 0 ? "nowhere" : z[1] === 0 ? NW(`${X_} = 0`) : NW(`${X_} = ±${ansH(Math.sqrt(-z[1] / z[0]))}`)) : ""}</td>` : ""}</tr>`).join("")}</table>`,
      why:`The sign in front of ${X2} says which way it opens. The number on its own is the height of the vertex. From there, does it open towards the ${AX} or away from it?` });
  }

  /* ---------- G: parabolas at work ---------- */
  const WRK = {
    brake:{ ask:() => `On a dry road a car needs about ${EQN(`${Y_} = 0.0064${X2}`)} metres to stop once the brakes are on, at ${X_} km/h. Fill in the table and draw the graph.`, xs:[0, 25, 50, 75, 100], R:Object.assign(QUA(.0064, 0), { dec:true }), h:["km/h", "metres"], w:{ win:[0, 100, 0, 70], xg:25, yg:10, sq:58, sqy:26, fs:11, xt:"speed (km/h)", yt:"braking distance (m)", aria:"Braking distance against speed" }, qs:[["From 25 to 50 km/h, how many times as far?", "4 times: 4 m and 16 m"], ["At 100 km/h, how many times as far as at 50?", "4 times: 64 m and 16 m"], ["And at 3 times the speed?", "9 times as far"]], w1:"Twice the speed, squared: 2 × 2 = 4 times the distance. This is after the brakes are on. A driver also needs time to react." },
    ball:{ ask:() => `A ball is dropped from a tower. After ${X_} seconds it has fallen about ${EQN(`${Y_} = 5${X2}`)} metres. Fill in the table and draw the graph.`, xs:[0, 1, 2, 3, 4], R:QUA(5, 0), h:["seconds", "metres"], w:{ win:[0, 4, 0, 80], yg:10, sq:52, sqy:23, fs:11, xt:"time (s)", yt:"distance fallen (m)", aria:"Distance fallen against time" }, qs:[["How far does it fall in the first second? In the fourth?", "5 m, then 80 − 45 = 35 m"], ["In twice the time, how many times as far?", "4 times"], ["How long does it take to fall 125 m?", NW(`${X2} = 25, so 5 seconds`)]], w1:"It gets faster all the time, so each second it falls 10 m more than in the second before." },
    arch:{ ask:() => `A tunnel is a parabola: ${EQN(`${Y_} = 8 − ${FR(1, 2)}${X2}`)}. ${X_} is measured from the middle of the road, and all the lengths are in metres. Fill in the table and draw the tunnel.`, xs:[-4, -3, -2, -1, 0, 1, 2, 3, 4], R:QUA(-.5, 8), h:[X_, Y_], w:{ win:[-4, 4, 0, 8], sq:33, sqy:26, fs:11, aria:"A grid for the tunnel" }, qs:[["How high is it in the middle? How wide on the ground?", "8 m high, 8 m wide"], ["A truck is 4 m wide and 5 m high. Can it drive down the middle?", `yes: at ${NW(`${X_} = 2`)} the tunnel is 6 m high`], ["A load is 6 m wide and 4 m high. Can it?", `no: at ${NW(`${X_} = 3`)} it is only 3.5 m high`]], w1:"Half of the truck is on each side of the middle. So look at the height above the edge of the truck, not in the middle." },
    fence:{ ask:() => `A rectangle has 20 m of fence around it. One side is ${EQN(`5 + ${X_}`)} metres and the other is ${EQN(`5 − ${X_}`)}. Fill in the table and draw the graph of the area.`, xs:[0, 1, 2, 3, 4, 5], R:QUA(-1, 25), h:[X_, "area (m²)"], sides:true, w:{ win:[0, 5, 0, 25], yg:5, sq:44, sqy:30, fs:11, xt:"x (m)", yt:"area (m²)", aria:"Area against x" }, qs:[["Which rectangle has the biggest area?", "the square: 5 m by 5 m"], ["The equation of the graph:", EQN(`${Y_} = 25 − ${X2}`)], ["What does the 25 tell you? And the point (5, 0)?", "the biggest area; no rectangle is left"]], w1:`Each time, ${X2} is lost: ${NW(`6 × 4 = 25 − 1`)}, ${NW(`7 × 3 = 25 − 4`)}, ${NW(`8 × 2 = 25 − 9`)}.` },
    jet:{ ask:() => `Water from a fountain follows ${EQN(`${Y_} = 9 − ${X2}`)}. ${X_} is measured from under its highest point, and all the lengths are in metres. Fill in the table and draw the water.`, xs:[-3, -2, -1, 0, 1, 2, 3], R:QUA(-1, 9), h:[X_, Y_], w:{ win:[-3, 3, 0, 9], sq:40, sqy:24, fs:11, aria:"A grid for the water" }, qs:[["How high does the water go?", "9 m"], ["How far from where it starts does it land?", `from ${NW(`${X_} = −3`)} to ${NW(`${X_} = 3`)}: 6 m`], [`A statue at ${NW(`${X_} = 2`)} is 4 m high. Does it get wet?`, "no: the water is 5 m high there"]], w1:`The ${AX} is the ground. The water starts and lands where ${NW(`9 − ${X2} = 0`)}.` }
  };
  function wWork(level, i, o, used){
    const li = LVI[level], id = nxt(used, "G" + level, byLv(level, [["ball", "brake"], ["brake", "ball", "jet"], ["arch", "jet", "brake"], ["fence", "arch"]])), Z = WRK[id], ys = Z.xs.map(x => r6(val(Z.R, x)));
    return drawnQ("work" + id, { full:true, side:true, cc:"wsPl", ask:Z.ask(), fig:() => CP(Z.w, Z.w.sq * .235, [], "", 62), figKey:() => CP(Object.assign({}, Z.w, { pts:Z.xs.map((x, j) => [x, ys[j], "", PLN.green]) }), Z.w.sq * .235, [{ R:Z.R, c:PLN.green, sw:2.6 }], "", 62),
      steps:(L, key) => TBi([{ h:Z.h[0], v:Z.xs }].concat(Z.sides ? [{ h:"sides", v:Z.xs.map(x => NW(`${5 + x} × ${5 - x}`)), b:Z.xs.map((x, j) => j > 1) }] : []).concat([{ h:Z.h[1], v:ys, b:Z.xs.map((x, j) => !(L === 0 && j < 2)) }]), key, "plT") + Z.qs.slice(0, L === 0 ? 2 : 3).map(([q, a]) => PLK(q, a, key)).join(""), why:Z.w1 });
  }

  /* ---------- H: plot an exponential ---------- */
  const PXP = [[[2, 1, 0, 4], [3, 1, 0, 3], [2, 1, -1, 3]], [[2, 1, -3, 3], [3, 1, -2, 2], [2, 2, -2, 3]], [[.5, 1, -3, 3], [1 / 3, 1, -2, 2], [2, 3, -2, 2], [.5, 2, -3, 3]], [[.5, 8, -1, 4], [3, 2, -2, 2], [1.5, 4, -2, 3], [.5, 6, -1, 4]]];
  function wPlotE(level, i, o, used){
    const li = LVI[level], [a, c, x0, x1] = nxt(used, "H" + level, PXP[li]), R = EXP(a, c), xs = rng(x0, x1), ys = xs.map(x => val(R, x)), w = planeFor(xs, ys, { sq:34 }), dn = a < 1;
    return drawnQ("plote" + [a, c, x0], { full:true, side:true, cc:"wsPl", ask:`Fill in the table for ${eqR(R)}. Plot the points and join them with a smooth curve.`, fig:() => CP(w, 8.2, [], "", 66), figKey:() => CP(Object.assign({}, w, { pts:dots(xs, x => val(R, x)) }), 8.2, [{ R, c:PLN.green, sw:2.6 }], "", 66),
      steps:(L, key) => TBi([{ h:X_, v:xs }, { h:Y_, v:ys, b:xs.map(x => !(L === 0 && (x === 0 || x === 1)) && !(L === 1 && x === 0)) }], key, "plT") + PLK("One step to the right multiplies the height by:", nmH(a), key) + PLK(`Where it crosses the ${AY}:`, ptT(0, c), key) + (x0 < 0 ? PLK(`One step to the left ${dn ? "multiplies" : "divides"} it by:`, nmH(dn ? 1 / a : a), key) : "") + (li >= 1 ? PLK("Its asymptote:", EQN(`${Y_} = 0`), key) : "") + PLK(x0 === 0 ? `How high is it at ${NW(`${X_} = 10`)}?` : `Does it ever get to 0?`, x0 === 0 ? NW(`${nmH(a)}<sup>10</sup> = ${vs(Math.pow(a, 10))}`) : dn ? `no: ${nmH(a)} of something is still something` : "no: dividing never gives 0", key),
      why:`${NW(`${nmH(a)}<sup>0</sup> = 1`)}${c === 1 ? "" : `, so at ${NW(`${X_} = 0`)} the height is ${ansH(c)}`}.${x0 < 0 ? ` To the left it goes on ${dn ? "getting bigger" : "getting smaller"}: ${NW(`${dn ? pr(nmH(a)) : nmH(a)}<sup>−1</sup> = ${nmH(1 / a)}`)}${c === 1 ? "" : `, and ${NW(`${ansH(c)} × ${nmH(1 / a)} = ${ansH(c / a)}`)}`}.` : " Every step to the right is bigger than the one before."}` });
  }

  /* ---------- I: mirror images ---------- */
  const MIR = [[[2, 3], [3, 2]], [[2, 3], [3, 2]], [[2, 3], [3, 2], [4, 2]], [[1.5, 3], [2.5, 2], [5, 1]]];
  function wMirror(level, i, o, used){
    const li = LVI[level], [a, m] = nxt(used, "I" + level, MIR[li]), xs = rng(-m, m), T1 = xs.map(x => Math.pow(a, x)), T2 = xs.map(x => Math.pow(a, -x)), R1 = EXP(a, 1), R2 = EXP(1 / a, 1), w = planeFor(xs, T1, { sq:34 }), h2 = a === 1.5 ? pr(FR(2, 3)) : a === 2.5 ? "0.4" : pr(FR(1, a)), y2 = EQN(`${Y_} = ${h2}<sup>${X_}</sup>`), C1 = { R:R1, c:PLN.teal, sw:2.6 }, C2_ = { R:R2, c:PLN.green, sw:2.6, dash:"8 5" };
    return drawnQ("mir" + a, { full:true, side:true, cc:"wsPl", ask:`The graph is ${YE(a)}. Fill in both rows. Then draw ${y2} on the same grid.`, fig:() => CP(w, 8.2, [C1], "", 66), figKey:() => CP(Object.assign({}, w, { pts:dots(xs, x => Math.pow(a, -x)) }), 8.2, [C1, C2_], "", 66),
      steps:(L, key) => TBi([{ h:X_, v:xs }, { h:YE(a), v:T1, b:L >= 1 }, { h:y2, v:T2, b:xs.map(x => !(L === 0 && x === 0)) }], key, "plT mirT") + PLK("What is the same about the two rows?", "the same numbers, back to front", key) + PLK("Which line is the mirror?", `the ${AY}: ${EQN(`${X_} = 0`)}`, key) + (L >= 1 ? PLK(`Another way to write ${y2}:`, EQN(`${Y_} = ${nmH(a, a % 1 !== 0)}<sup>−${X_}</sup>`), key) : "") + (L >= 2 ? PLK("Do the two graphs ever meet?", "once, at (0, 1)", key) : ""),
      why:`${NW(`${h2} = ${nmH(a, a % 1 !== 0)}<sup>−1</sup>`)}. So multiplying by ${h2} is one step to the left on ${YE(a)}.` });
  }

  /* ---------- J: read the exponentials ---------- */
  const RDE = [[[2, 1, [0, 1, 2, 3]], [3, 1, [0, 1, 2]], [2, 3, [0, 1, 2]], [3, 2, [0, 1]]], [[2, 5, [0, 1]], [.5, 8, [0, 1, 2, 3]], [3, 2, [0, 1]], [.5, 12, [0, 1, 2]]], [[1.5, 4, [0, 1, 2]], [.5, 14, [0, 1]], [2, .5, [0, 1, 2, 3]], [1 / 3, 9, [0, 1, 2]]], [[2, 3, [0, 2]], [3, 1, [0, 2]], [.5, 12, [0, 2]], [2, 2, [1, 3]]]];
  function wReadE(level, i, o, used){
    const li = LVI[level], [a, c, P] = nxt(used, "J" + level, RDE[li]), R = EXP(a, c), xm = Math.max(2, P[P.length - 1] + 1), dn = a < 1, top = Math.max(...P.map(x => val(R, x))), y1 = Math.max(6, Math.ceil(top * 1.12)), yg = y1 > 14 ? 2 : 1, Y1 = Math.ceil(y1 / yg) * yg, w = { win:[0, xm, 0, Y1], yg, sq:xm === 2 ? 74 : xm === 3 ? 54 : 42, sqy:Math.min(23, 230 / (Y1 / yg)), fs:11, aria:"An exponential graph", pts:P.map(x => [x, val(R, x), `(${x}, ${vs(val(R, x))})`, PLN.ink, 8, dn ? -5 : 13]) }, gap = P[1] - P[0], q = val(R, P[1]) / val(R, P[0]);
    return drawnQ("reade" + [a, c, P], { side:true, full:li === 3, cc:li === 3 ? "wsPl" : "", ask:"This graph is exponential. Write its equation.", fig:() => CP(w, w.sq * .23, [{ R, c:PLN.purple, sw:2.7 }], "", 52),
      steps:(L, key) => (gap === 1 ? PLK(`At ${NW(`${X_} = 0`)} its height is:`, ansH(c), key) + PLK("One step right, it is:", ansH(val(R, 1)), key) + PLK("So the multiplier is:", NW(`${ansH(val(R, 1))} ÷ ${ansH(c)} = ${nmH(a)}`), key) : PLK(`From ${ptT(P[0], val(R, P[0]))} to ${ptT(P[1], val(R, P[1]))}, it is multiplied by:`, NW(`${ansH(val(R, P[1]))} ÷ ${ansH(val(R, P[0]))} = ${nmH(q)}`), key) + PLK("That is two steps. One step multiplies by:", `${nmH(a)}, because ${NW(`${nmH(a)} × ${nmH(a)} = ${nmH(q)}`)}`, key) + (P[0] ? PLK(`So at ${NW(`${X_} = 0`)} it is:`, NW(`${ansH(val(R, 1))} ÷ ${nmH(a)} = ${ansH(c)}`), key) : "")) + (key ? row(gK(eqR(R))) : PLINE(`${Y_} =`)),
      why:`The number in front is the height at ${NW(`${X_} = 0`)}. The base is the multiplier for 1 across.${c === 1 ? ` Here it starts at 1, so there is nothing to write in front: ${NW(`1 × ${nmH(a)}<sup>${X_}</sup>`)}.` : ""}${gap === 2 ? " Two equal steps multiply twice, so don’t halve the number." : ""}` });
  }

  /* ---------- K: doubling and halving ---------- */
  const DHV = {
    bug:{ ask:"There are 5 bacteria in a dish. The number doubles every 20 minutes. Fill in the table and draw the graph.", c:5, a:2, T:20, u:"minutes", yh:"bacteria", n:4, w:{ yg:10, ym:80, yt:"bacteria" }, qs:[["How many times as many after 1 hour?", "8: 2 × 2 × 2"], ["When were there 20?", "after 40 minutes"]], why:"1 hour is 3 lots of 20 minutes, so it doubles 3 times." },
    pond:{ ask:"Lilies cover 1 m² of a pond. They cover twice as much every week. Fill in the table and draw the graph.", c:1, a:2, T:1, u:"weeks", yh:"m²", n:5, w:{ yg:4, ym:32, yt:"covered (m²)" }, qs:[["The pond is 64 m². When is it covered?", "after 6 weeks"], ["When is half of it covered?", "after 5 weeks, one week before"]], why:"It doubles, so one week before the end it is half covered." },
    med:{ ask:"A patient has 160 mg of a medicine. Half of what is left is used up every 4 hours. Fill in the table and draw the graph.", c:160, a:.5, T:4, u:"hours", yh:"mg", n:4, w:{ yg:20, ym:160, yt:"medicine (mg)" }, qs:[["When is there 40 mg left?", "after 8 hours"], ["How much is used in the first 4 hours? In the next 4?", "80 mg, then 40 mg"], ["Is it ever all gone, on this graph?", "no: half of something is left"]], why:"It loses less each time, because half of less is less. In real life it does run out in the end: there is only a whole number of molecules." },
    iod:{ ask:"Hospitals use iodine\u2011131, which is radioactive. Half of it is gone after about 8 days. A sample starts with 400 mg. Fill in the table and draw the graph.", c:400, a:.5, T:8, u:"days", yh:"mg", n:4, w:{ yg:50, ym:400, yt:"iodine left (mg)" }, qs:[["From your graph, about how much is left after 12 days?", "about 140 mg"], ["What part of it is left after 24 days?", `${FR(1, 8)}, which is 50 mg`], ["Its multiplier for 8 days:", nmH(.5)]], why:"12 days is halfway between 200 mg and 100 mg, but there is less than 150 mg left: the curve sags below the straight line between them." },
    car:{ ask:"Living things have carbon\u201114 in them. After they die, half of it is gone after about 5700 years. Fill in the table for a bone, in percentages, and draw the graph.", c:100, a:.5, T:5700, u:"years", yh:"% left", n:4, w:{ yg:10, ym:100, yt:"carbon\u201114 left (%)" }, qs:[["A bone has 25% left. About how old is it?", "11 400 years: two halvings"], ["Another has 60% left. Use your graph.", "about 4200 years"], [`One more has ${FR(1, 32)} left. How old is it?`, `${NW("5 × 5700 = 28 500")} years`]], why:`${FR(1, 32)} is five halvings: ${NW("½ × ½ × ½ × ½ × ½")}. Each one takes about 5700 years.` }
  };
  function wDouble(level, i, o, used){
    const li = LVI[level], id = nxt(used, "K" + level, byLv(level, [["bug", "pond"], ["med", "pond", "bug"], ["iod", "med"], ["car", "iod"]])), Z = DHV[id], ns = xsOf(Z.n + 1), xs = ns.map(n => n * Z.T), ys = ns.map(n => Z.c * Math.pow(Z.a, n)), R = EXP(Z.a, Z.c), w = { win:[0, Z.n, 0, Z.w.ym], yg:Z.w.yg, ye:Z.w.ym / Z.w.yg > 8 ? 2 : 1, sq:52, sqy:22, fs:11, xf:v => vs(v * Z.T), xt:Z.u, yt:Z.w.yt, aria:"A grid for the graph" };
    return drawnQ("dbl" + id, { full:true, side:true, cc:"wsPl", ask:Z.ask, fig:() => CP(w, 12.4, [], "", 68), figKey:() => CP(Object.assign({}, w, { pts:ns.map((n, j) => [n, ys[j], "", PLN.green]) }), 12.4, [{ R, c:PLN.green, sw:2.6 }], "", 68),
      steps:(L, key) => TBi([{ h:Z.u, v:xs.map(v => vs(v)) }, { h:Z.yh, v:ys.map(v => vs(v)), b:ns.map(n => n > (L === 0 ? 1 : 0)) }], key, "plT") + Z.qs.slice(0, L === 0 ? 2 : 3).map(([q, a]) => PLK(q, a, key)).join(""), why:Z.why });
  }

  /* ---------- L: where a line meets a curve ---------- */
  const MET = [
    [{ C:QUA(1, 0), L:LIN(0, 4), xs:[-3, 3], ans:[[-2, 4], [2, 4]], q:`So ${EQN(`${X2} = 4`)} when:`, a:`${NW(`${X_} = −2`)} and ${NW(`${X_} = 2`)}`, w:"Two different numbers have a square of 4: one on each side of 0." }, { C:QUA(1, 0), L:LIN(0, 9), xs:[-3, 3], ans:[[-3, 9], [3, 9]], q:`So ${EQN(`${X2} = 9`)} when:`, a:`${NW(`${X_} = −3`)} and ${NW(`${X_} = 3`)}`, w:"Two different numbers have a square of 9: one on each side of 0." }, { C:EXP(2, 1), L:LIN(0, 8), xs:[0, 4], ans:[[3, 8]], q:`So ${EQN(`2<sup>${X_}</sup> = 8`)} when:`, a:NW(`${X_} = 3`), w:"The curve goes up all the time, so it is 8 only once." }],
    [{ C:QUA(1, 0), L:LIN(1, 2), xs:[-3, 3], ans:[[-1, 1], [2, 4]], q:`So ${EQN(`${X2} = ${X_} + 2`)} when:`, a:`${NW(`${X_} = −1`)} and ${NW(`${X_} = 2`)}`, w:`Check: ${NW("(−1)<sup>2</sup> = 1")} and ${NW("−1 + 2 = 1")}.` }, { C:EXP(2, 1), L:LIN(1, 1), xs:[-2, 3], ans:[[0, 1], [1, 2]], q:`So ${EQN(`2<sup>${X_}</sup> = ${X_} + 1`)} when:`, a:`${NW(`${X_} = 0`)} and ${NW(`${X_} = 1`)}`, w:`Check: ${NW("2<sup>0</sup> = 1")} and ${NW("0 + 1 = 1")}.` }, { C:QUA(1, 0), L:LIN(2, 3), xs:[-3, 3], ans:[[-1, 1], [3, 9]], q:`So ${EQN(`${X2} = 2${X_} + 3`)} when:`, a:`${NW(`${X_} = −1`)} and ${NW(`${X_} = 3`)}`, w:`Check: ${NW("3<sup>2</sup> = 9")} and ${NW("2 × 3 + 3 = 9")}.` }],
    [{ C:QUA(-1, 6), L:LIN(1, 0), xs:[-3, 3], ans:[[-3, -3], [2, 2]], q:`So ${EQN(`6 − ${X2} = ${X_}`)} when:`, a:`${NW(`${X_} = −3`)} and ${NW(`${X_} = 2`)}`, w:`Check: ${NW("6 − 2<sup>2</sup> = 2")}.` }, { C:QUA(1, 1), L:LIN(2, 0), xs:[-2, 3], ans:[[1, 2]], q:`So ${EQN(`${X2} + 1 = 2${X_}`)} when:`, a:NW(`${X_} = 1`), w:"The line only touches the parabola: they meet once." }, { C:EXP(.5, 4), L:LIN(1, 1), xs:[-1, 4], ans:[[1, 2]], q:`So ${EQN(`4 × ${pr(FR(1, 2))}<sup>${X_}</sup> = ${X_} + 1`)} when:`, a:NW(`${X_} = 1`), w:"One goes up and the other goes down, so they can only meet once." }],
    [{ C:QUA(1, 0), D:EXP(2, 1), xs:[-2, 4], ans:[[2, 4], [4, 16]], q:`They meet once more. Between which two whole numbers?`, a:"−1 and 0, near −0.77", w:`At −1 the parabola is at 1 and ${EQN(`2<sup>${X_}</sup>`)} is at ½. At 0 it is the other way: 0 and 1. So they cross in between.` }, { C:QUA(1, -4), L:LIN(1, 2), xs:[-3, 3], ans:[[-2, 0], [3, 5]], q:`So ${EQN(`${X2} − 4 = ${X_} + 2`)} when:`, a:`${NW(`${X_} = −2`)} and ${NW(`${X_} = 3`)}`, w:`Check: ${NW("3<sup>2</sup> − 4 = 5")} and ${NW("3 + 2 = 5")}.` }, { C:QUA(1, 2), L:LIN(1, 0), xs:[-3, 3], ans:[], q:"What does that tell you?", a:`${EQN(`${X2} + 2 = ${X_}`)} has no solution`, w:`The parabola is above the line everywhere: ${X2} + 2 is always more than ${X_}.` }]
  ];
  function wMeet(level, i, o, used){
    const li = LVI[level], Z = nxt(used, "L" + level, MET[li]), S = Z.L || Z.D, xs = rng(Z.xs[0], Z.xs[1]), v1 = xs.map(x => val(Z.C, x)), v2 = xs.map(x => val(S, x)), w = planeFor(xs, v1.concat(v2), { sq:34 }), C1 = { R:Z.C, c:PLN.teal, sw:2.6 };
    return drawnQ("meet" + JSON.stringify([Z.C, S]), { full:true, side:true, cc:"wsPl", ask:`The graph is ${eqR(Z.C)}. Fill in the table, and draw ${eqR(S)} on the same grid. Where do they meet?`, fig:() => CP(w, 8.2, [C1], "", 66), figKey:() => CP(Object.assign({}, w, { pts:Z.ans.map(([x, y]) => [x, y, "", PLN.green]) }), 8.2, [C1, { R:S, c:PLN.green, sw:2.6, dash:Z.D ? "8 5" : "" }], "", 66),
      steps:(L, key) => TBi([{ h:X_, v:xs }, { h:eqR(S), v:v2, b:xs.map((x, j) => !(L === 0 && j < 2)) }], key, "plT") + PLK("They meet at:", Z.ans.length ? Z.ans.map(p => ptT(...p)).join(" and ") : "they don’t meet", key) + PLK(Z.q, Z.a, key), why:`Where they meet, both equations give the same height. ${Z.w}` });
  }

  /* ---------- M: fold a parabola ---------- */
  function foldFig(key){
    const u = 28, W = 17, X = x => (x + 8.5) * u, Y = y => (9.4 - y) * u, F = [0, 1]; let h = "", crease = "", d = "";   /* 1 square = 1 cm · the edge is y = −1, the dot F is (0, 1) */
    for(let x = -8; x <= 8; x++){ if(key){ /* the fold that puts (x, −1) on F: the line of points the same distance from both */ const mx = x / 2, my = 0; if(x === 0) crease += `M${X(-8.5)} ${Y(0)}H${X(8.5)}`; else { const m = x / 2, at = q => m * (q - mx) + my; let P = [[-8.5, at(-8.5)], [8.5, at(8.5)]]; const cut = (p, q) => { const lim = (p[1] < -1) ? -1 : p[1] > 9 ? 9 : null; return lim == null ? p : [mx + (lim - my) / m, lim]; }; P = [cut(P[0], P[1]), cut(P[1], P[0])]; crease += `M${X(P[0][0]).toFixed(1)} ${Y(P[0][1]).toFixed(1)}L${X(P[1][0]).toFixed(1)} ${Y(P[1][1]).toFixed(1)}`; } }
      h += `<circle cx="${X(x)}" cy="${Y(-1) - 5}" r="3.4" fill="#111827"/>`; }
    if(key){ h = `<path d="${crease}" fill="none" stroke="#94a3b8" stroke-width="1.1"/>` + h; for(let i = 0; i <= 80; i++){ const x = -6 + i * .15; d += `${i ? "L" : "M"}${X(x).toFixed(1)} ${Y(x * x / 4).toFixed(1)}`; } h += `<path d="${d}" fill="none" stroke="#15803d" stroke-width="3"/>`; }
    h += `<rect x="1" y="${Y(9)}" width="${W * u - 2}" height="${10 * u}" fill="none" stroke="#94a3b8" stroke-width="1"/><path d="M0 ${Y(-1)}H${W * u}" stroke="#111827" stroke-width="2" stroke-dasharray="9 5" fill="none"/><text class="ui" x="${W * u - 4}" y="${Y(-1) + 17}" font-size="11" text-anchor="end" fill="#475569">cut or fold back here: this is the edge</text><circle cx="${X(0)}" cy="${Y(1)}" r="4.6" fill="#dc2626"/><text class="ui halo" x="${X(0) + 9}" y="${Y(1) - 5}" font-size="16" font-weight="900" fill="#dc2626">F</text>`;
    return mmW(`<svg class="pcPic foldP" viewBox="0 0 ${W * u} ${11.1 * u}" role="img" aria-label="A strip with a dot F, 2 cm above its bottom edge, and dots along the edge every centimetre">${h}</svg>`, 10 / u);
  }
  function wFold(level, i, o, used){
    return drawnQ("fold", { full:true, cc:"wsFold", ask:"<b>No graph, no equation: only folds.</b> Do it in pairs, one sheet each.", fig:"",
      steps:(L, key) => row(`<span class="wt nrm"><b>1.</b> Cut along the dashed line, or fold the paper back there, so that the dots are on the edge. <b>2.</b> Bend the edge up until one of the dots is exactly on F. Hold it to a window if you can’t see F. Make a sharp crease, and open it. <b>3.</b> Do that for every dot. <b>4.</b> Draw the curve that the creases go round.</span>`) + PLK("What shape is it?", "a parabola", key) + PLK("How far is its lowest point from the edge? From F?", "1 cm from both", key) + PLK("Choose another point on the curve. Measure to F, and straight down to the edge.", "always the same distance", key) + PLK(`With the lowest point at (0, 0), check that ${EQN(`${Y_} = ${FR(1, 4)}${X2}`)} fits at ${NW(`${X_} = 4`)}:`, NW("¼ × 16 = 4"), key) + `<div class="foldW">${foldFig(key)}</div>`,
      why:"Each crease is the fold that puts a dot on F, so every point on it is as far from the dot as it is from F. That is why the curve is always as far from F as it is from the edge. A satellite dish uses this: everything that comes straight in meets at F." });
  }

  /* ---------- N: spot the mistake ---------- */
  function wMisP(level, i, o, used){
    const li = LVI[level], lv = level === "sweet" ? "mild" : level, it = freshIt(used, () => nth(used, "N" + level) % 2 ? eMis(lv) : pMis(lv)); if(!it) return null; const s = it.steps[0], ok = s.opts.find(z => z.ok).h, sigK = it.cat + it.key;
    return li <= 1 ? Object.assign(fromMC(it, {}), { sigK }) : { sigK, it, ask:it.q, fig:"", ans:() => wls(2), key:`<span class="kw">${ok}</span>`, why:s.why() };
  }

  /* ---------- O: fluency ---------- */
  function wFluP(level, i, o, used){
    const li = LVI[level], K = () => pick(byLv(level, [[1], [1, 2, -1], [2, -1, .5, 3], [-2, .5, -.5, 3]])), C = () => pick(byLv(level, [[0, 1, 2, 3, 5], [-4, 3, -1, 6], [-9, 5, 8, -2], [-8, 12, -3, 7]]));
    const mk = [
      () => { const k = K(), c = C(), x = pick(li === 0 ? [2, 3, 4, 5] : [-2, -4, 2, -6]); return [`${QE(k, c)}: ${NW(`${X_} = ${nmH(x)}`)}`, NW(`${Y_} = ${ansH(k * x * x + c)}`)]; },
      () => { const k = K(), c = C(), x = pick([-1, -3, -2]); return [`${QE(k, c)}: ${NW(`${X_} = ${nmH(x)}`)}`, NW(`${Y_} = ${ansH(k * x * x + c)}`)]; },
      () => { const k = K(), c = pick([1, 4, -5, -2]); return [`The vertex of ${QE(k, c)}`, ptT(0, c)]; },
      () => { const k = pick([1, -1, 2, -3]), c = pick([4, -6, 7]); return [`Concave up or down: ${QE(k, c)}?`, k > 0 ? "up" : "down"]; },
      () => { const k = pick([1, -1]), c = pick([4, -9, 1, -5]); return [`How often does ${QE(k, c)} cross the ${AX}?`, k * c < 0 ? "twice" : "never"]; },
      () => { const a = pick(li < 2 ? [2, 3] : [2, 3, 4, 5]), n = pick(li === 0 ? [2, 3, 4] : [-1, -2, 0, -3]); return [`${YE(a)}: ${NW(`${X_} = ${nmH(n)}`)}`, NW(`${Y_} = ${nmH(Math.pow(a, n))}`)]; },
      () => { const a = pick([2, 3, 5, 10]); return [`${NW(`${a}<sup>0</sup>`)}`, "1"]; },
      () => { const R = EXP(pick(li < 2 ? [2, 3] : [2, 1.5, .5]), pick([3, 4, 5, 10])); return [`Where does ${eqR(R)} start, at ${NW(`${X_} = 0`)}?`, ansH(R.c)]; },
      () => { const c = pick([40, 80, 160]), n = pick([2, 3]); return [`${c} mg, halved ${n === 2 ? "twice" : "three times"}`, `${vs(c / Math.pow(2, n))} mg`]; },
      () => { const n = pick([4, 9, 25, 36]); return [`Both solutions of ${EQN(`${X2} = ${n}`)}`, NW(`${X_} = ±${Math.sqrt(n)}`)]; }
    ].slice(li === 0 ? 0 : 0);
    const parts = []; const S0 = new Set(); shuffle(mk).forEach(f => { if(parts.length >= 6) return; const p = f(); if(S0.has(p[0])) return; S0.add(p[0]); parts.push(p); });
    return drawnQ("flu" + parts.join(), { full:true, cc:"drl", ask:"Quick ones: just the answer.", fig:"", steps:(L, key) => `<div class="fGrid ind">${parts.map((p, j) => `<div class="fPart"><span class="dL">${"abcdef"[j]})</span><span class="fQ">${p[0]}</span>${key ? `<b class="dA">${p[1]}</b>` : `<span class="ln sh"></span>`}</div>`).join("")}</div>`, why:"" });
  }

  /* ---------- the page ---------- */
  const T_ = (k, col, bg, n, title, desc, ex, head, make, x) => Object.assign({ k, col, bg, n, title, desc, ex:() => ex, head:() => head, cols:two, span:span9, make:onceOnly(k, make), card }, x || {});
  const TYPES = [
    T_("A", "#0f766e", "#f0fdfa", 1, "Grow a square", "A square of tiles gets a border: how many new ones? That is why a parabola gets steeper. From Medium, squares without a calculator.", `20² = 400, so 21² = 400 + 41`, "How many new tiles?", wGrow, { max:4 }),
    T_("B", "#0369a1", "#f0f9ff", 1, "Plot a parabola", "A table with negative numbers, points and a smooth curve. Then its vertex, its axis of symmetry and which way it opens.", `y = x² − 4: 5, 0, −3, −4, −3, 0, 5`, "Table, points, curve.", wPlotP, { max:4 }),
    T_("C", "#6d28d9", "#faf5ff", 1, "Stretch and flip", "y = x² is drawn already. Multiply every height to draw y = 2x², ½x² or −x² on the same grid.", `y = ½x²: every height is halved, so it is wider`, "Multiply every height.", wStretch, { max:4 }),
    T_("D", "#1d4ed8", "#eff6ff", 1, "Lift it", "Move every point of y = x² or y = −x² up or down. Spicy finds the number from one point first.", `y = x² − 4: 4 down, so it crosses at −2 and 2`, "Add to every height.", wLift, { off:true, mix:true, max:4 }),
    T_("E", "#be185d", "#fdf2f8", 1, "Read the parabolas", "Three parabolas on one grid. Write their equations: where is the vertex, and how far up is it 1 across?", `vertex (0, 3), and 1 across it goes up 2: y = 2x² + 3`, "From the graph to the equation.", wReadP, { max:4 }),
    T_("F", "#a21caf", "#fdf4ff", 1, "Without drawing it", "Four equations: concave up or down, the vertex, and how often each one crosses the x-axis.", `y = −x² + 9: concave down, (0, 9), twice`, "From the equation to the graph.", wTell, { max:4 }),
    T_("G", "#b45309", "#fffbeb", 1, "Parabolas at work", "Braking distances, a falling ball, a fountain, a tunnel with a truck in it, the biggest rectangle for a fence.", `twice as fast needs 4 times the distance`, "Parabolas at work.", wWork, { max:4 }),
    T_("H", "#7c3aed", "#f5f3ff", 1, "Plot an exponential", "A table from left to right of 0, points and a smooth curve. Then its start, its multiplier and its asymptote.", `y = 2ˣ: ¼, ½, 1, 2, 4, 8`, "Table, points, curve.", wPlotE, { max:4 }),
    T_("I", "#0e7490", "#ecfeff", 1, "Mirror images", "y = 2ˣ is drawn already. Fill in y = (½)ˣ, draw it, and find the mirror.", `(½)ˣ and 2⁻ˣ: the same graph`, "The same numbers, back to front.", wMirror, { off:true, mix:true, max:4 }),
    T_("J", "#9333ea", "#faf5ff", 2, "Read the exponentials", "An exponential graph with points marked: find the start and the multiplier, and write the equation. Spicy has points two steps apart.", `(0, 3) and (1, 6): y = 3 × 2ˣ`, "Start and multiplier.", wReadE, { max:4 }),
    T_("K", "#c2410c", "#fff7ed", 1, "Doubling and halving", "Bacteria, a pond, a medicine, iodine-131, carbon-14: fill in the table, draw the graph and read it.", `400 mg, 200 mg, 100 mg: half every 8 days`, "The same time, the same multiplier.", wDouble, { max:4 }),
    T_("L", "#15803d", "#f0fdf4", 1, "A line meets a curve", "One graph is drawn already. Draw the other one and read off where they meet: the solutions of an equation.", `y = x² and y = x + 2 meet at −1 and 2`, "Where do they meet?", wMeet, { off:true, mix:true, max:4 }),
    T_("M", "#334155", "#f8fafc", 1, "Fold a parabola", "A hands-on page: fold the edge of the paper onto a dot, again and again. The creases go round a parabola.", `17 folds, one curve`, "Hands-on: fold a parabola.", wFold, { max:1, off:true, tag:"hands-on", tagCls:"extra" }),
    T_("N", "#dc2626", "#fef2f2", 2, "Spot the mistake", "Someone’s claim to put right, about parabolas and about exponential graphs.", `“(−3)² is −9”`, "What would you say?", wMisP, { max:6 }),
    T_("O", "#a16207", "#fefce8", 1, "Fluency", "Six quick ones: a height, a vertex, which way it opens, a power, a start, a halving.", `y = x² − 4 at x = −3: y = 5`, "Quick ones.", wFluP, { max:6, off:true, tag:"extra", tagCls:"extra" })
  ];
  const onlyT = ks => { const on = TYPES.map(T => T.k).filter(onT); return on.length > 0 && on.every(k => ks.includes(k)); };
  const exStrip = (fig, head, rows) => `<div class="exStrip">${fig}<div class="exBody"><div class="exHead">Worked example — <span style="text-transform:none;letter-spacing:0">${head}</span></div>${rows.map(([a, m, w]) => `<div class="exLine"><span class="k wk">${a}</span><span class="nw">${NW(m)}</span><span class="w">&ensp;${w}</span></div>`).join("")}</div></div>`;
  function example(o){
    OPTS = o;
    if(onlyT("HIJK")){ const xs = [-1, 0, 1, 2, 3], w = { win:[-1, 3, 0, 8], sq:32, sqy:16, fs:11, ye:2, aria:"y = 2 to the power of x" };
      return exStrip(CP(Object.assign({}, w, { pts:dots(xs, x => Math.pow(2, x), PLN.ink) }), 7.4, [{ R:EXP(2, 1), c:PLN.purple, sw:2.6 }]), `the graph of ${YE(2)}`, [["Start at 0", NW("2<sup>0</sup> = 1"), "so it goes through (0, 1)"], ["To the right", "1, 2, 4, 8", "each step multiplies by 2"], ["To the left", `1, ${FR(1, 2)}, ${FR(1, 4)}`, "each step divides by 2, and never gets to 0"], ["The asymptote", EQN(`${Y_} = 0`), `it gets closer and closer to the ${AX}`]]); }
    const xs = rng(-3, 3), w = { win:[-3, 3, -4, 6], ye:2, sq:28, sqy:13.4, fs:11, aria:"y = x squared minus 4" }, R = QUA(1, -4);
    return exStrip(CP(Object.assign({}, w, { pts:dots(xs, x => x * x - 4, PLN.ink) }), 6.6, [{ R, c:PLN.teal, sw:2.6 }]), `the graph of ${eqR(R)}`, [["Square first", NW("(−3)<sup>2</sup> = 9, 9 − 4 = 5"), "a negative number squared is positive"], ["Both sides", "5, 0, −3, −4, −3, 0, 5", `the same on the left and on the right of ${NW(`${X_} = 0`)}`], ["Vertex", "(0, −4)", "it turns here, and it is concave up"], [`On the ${AX}`, NW(`${X_} = −2, ${X_} = 2`), `where ${NW(`${X2} = 4`)}`]]);
  }
  startPage({ title:"Parabolas and Exponentials", paper:"Parabolas and Exponentials", code:o => { const c1 = () => "MA5-NLI-C-01", c2 = () => "MA5-NLI-C-02", both = () => ["MA5-NLI-C-01", "MA5-NLI-C-02"], c = codesOf(o, { A:c2, B:c2, C:both, D:both, E:c1, F:c1, G:c2, H:c2, I:both, J:c1, K:c2, L:both, M:c2, N:both, O:both }); return `Stage 5 · ${c.join(", ").replace(/-/g, "\u2011")}`; },
    types:TYPES, levels:LV_([`y = x² and y = 2ˣ, tables that are started`, "moved up and down, negative values of x", "turned over, fractions, less help", "both at once, and working backwards"]), example,
    yourTurn:n => { const P = [
      ["BCD", "Draw a parabola that is wider than y = x² and has its vertex at (0, 3). What is its equation?"],
      ["AB", "How many tiles make a square 100 wide into a square 101 wide? Say how you know."],
      ["EF", "Write three equations of parabolas that never cross the x-axis."],
      ["G", "Find an arch or a jet of water in a photo or near you. Is it a parabola? How could you check?"],
      ["HIJ", "Write the equations of two exponential graphs that go through (0, 5): one that goes up, and one that goes down."],
      ["HK", "Something starts at 100 and halves again and again. How many halvings until it is less than 1?"],
      ["L", "Draw a line that meets y = x² once, a line that meets it twice, and a line that never meets it."],
      ["BCDEF", "One side of a parabola goes through (3, 14), and its vertex is (0, 5). Draw it, and find its equation."],
      ["IJ", "Why does y = 1ˣ look different from every other graph of this kind?"],
      ["KL", "Which is bigger when x is 20, x² or 2ˣ? About how many times as big?"]
    ], Q = P.filter(p => [...p[0]].some(onT)); return Q.length ? Q[n % Q.length][1] : P[0][1]; },
    api:{ AM, GS } });
