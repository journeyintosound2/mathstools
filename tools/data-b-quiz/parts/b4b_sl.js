
/* =====================================================================
   SCATTER PLOTS AND LINES OF BEST FIT (the tool's tabs 2 and 3: plot it,
   the line of best fit, outliers)
   ===================================================================== */
const ptN = p => `(${V(p[0])}, ${V(p[1])})`;
/* n pairs spread across the range, on the grid's crossings */
function plotSet(n, test, lv){
  for(let t = 0; t < 60; t++){
    const g = gen(2, "table", (q, R) => R.c.str[0] !== "none", { size:"few" }); if(!g) continue;
    const S2 = g.q.P.slice().sort((a, b) => a[0] - b[0]);
    const pickN = S2.length <= n ? S2 : Array.from({ length:n }, (v, i) => S2[Math.round(i * (S2.length - 1) / (n - 1))]);
    const og = onGrid(shuffle(pickN), { lv }); if(!og || og.P.length !== n) continue;
    const q = Object.assign({}, g.q, { P:og.P }), R = TV.derive(q);
    if(["x0", "x1", "xs", "y0", "y1", "ys"].some(k => Math.abs(R.fr[k] - og.fr[k]) > 1e-9)) continue;
    if(test && !test(R)) continue;
    return { q, R, mx:og.mx, my:og.my };
  }
  return null;
}
function slPlot(L){
  const n = { sweet:4, mild:5, medium:6, spicy:7 }[L];
  const want = L === "sweet" ? R => R.fr.x0 === 0 && R.fr.y0 === 0 : L === "medium" || L === "spicy" ? R => R.fr.x0 > 0 || R.fr.y0 > 0 : null;
  const D = plotSet(n, want, L) || plotSet(n, null, L); if(!D) return null;
  const { q, R } = D, c = R.c, P = R.P, given = L === "sweet" ? [0] : [];
  const brk = R.fr.x0 > 0 || R.fr.y0 > 0;
  return PLOT({ cat:"bv-plot", mq:q, R, set:tvSet(2), stop:"first", P, given, fr:R.fr, xn:XN(c), yn:YN(c), mx:D.mx, my:D.my, readout:L === "sweet" || L === "mild",
    pic:PX.table(c, P, { hi:L === "sweet" ? P[0] : null }),
    q:`${ctxLine(R)} Plot ${given.length ? "the other" : "the"} ${wordN(n - given.length)} pairs from the table on the grid.${given.length ? " The first pair is plotted for you." : ""}${brk && L !== "sweet" ? " A zigzag shows a scale that doesn't start at 0." : ""}`,
    why:() => `Each pair is one dot: find the ${c.xs} across, then go up to the ${c.ys}. ${P.filter((p, i) => !given.includes(i)).map(ptN).join(", ")}.` });
}
function slRead(L){
  const D = gridSet(null, null, L); if(!D) return null;
  const { q, R } = D, c = R.c, P = R.P;
  const cand = P.map((p, i) => i).filter(i => i > 0);
  const i = pick(cand), [x, y] = P[i], askY = Math.random() < .55, ans = askY ? y : x;
  return ONE({ cat:"bv-read", mq:q, R, set:tvSet(2), stop:"last", pic:scat(R, { ring:{ i, c:"#db2777" }, mx:D.mx, my:D.my, fine:true }),
    q:`${ctxLine(R)} Read the <b>${askY ? c.ys : c.xs}</b> of the ringed ${c.who} from the graph.`, ans, tol:(askY ? D.my : D.mx) * .5, unit:askY ? c.yu : c.xu,
    slips:[{ x:askY ? x : y, msg:`That is the ${askY ? c.xs : c.ys}: the ${askY ? `${c.ys} is read up the vertical axis` : `${c.xs} is read along the horizontal axis`}.` }],
    why:() => `${askY ? "Go across from the dot to the vertical axis" : "Go down from the dot to the horizontal axis"}: <b>${uin(c, askY ? "y" : "x", ans)}</b>.` });
}
function slAxes(L, mode){
  if(mode === "zig"){
    const g = gen(2, "table", (q, R) => R.fr.y0 > 0 || R.fr.x0 > 0); if(!g) return null;
    const { R } = g, c = R.c, onY = R.fr.y0 > 0 && (R.fr.x0 === 0 || Math.random() < .5), st = onY ? R.fr.y0 : R.fr.x0;
    return MC({ cat:"bv-axes", pic:scat(R), q:`${ctxLine(R)} Why is there a zigzag on the ${onY ? "vertical" : "horizontal"} axis?`,
      opts:[`The scale doesn't start at 0: the gap from 0 to ${V(st)} has been left out`, "There is an outlier on that axis", "Some of the data is missing", "The scale goes up in uneven steps"], two:true,
      why:() => `The ${onY ? c.ys : c.xs} values are all well above 0, so the scale starts at <b>${V(st)}</b>. The zigzag shows the gap; starting at 0 would squash the dots into one corner.` });
  }
  const g = gen(2, "table", (q, R) => R.c.str[0] !== "none"); if(!g) return null;
  const { R } = g, c = R.c, fr = R.fr, onX = Math.random() < .5;
  const a0 = onX ? fr.x0 : fr.y0, a1 = onX ? fr.x1 : fr.y1, st = onX ? fr.xs : fr.ys, lo = onX ? R.xlo : R.ylo, hi = onX ? R.xhi : R.yhi, u = onX ? c.xu : c.yu, nm = onX ? c.xs : c.ys;
  const S = (a, b, s, z) => `${V(a)} to ${V(b)}, in steps of ${V(s)}${z ? ", with a zigzag" : ""}`;
  const opts = [S(a0, a1, st, a0 > 0)];
  /* a start above the smallest value, or an end below the largest: they leave a value off */
  const above = r10(Math.floor(lo / st + 1 + 1e-9) * st), below = r10(Math.ceil(hi / st - 1 - 1e-9) * st);
  opts.push(a0 > 0 ? S(0, a1, st, false) : S(above, a1, st, true));
  opts.push(S(a0, a1, r10(st / 10), a0 > 0));
  opts.push(S(a0, below, st, a0 > 0));
  if(distinct(opts).length < 4) return null;
  return MC({ cat:"bv-axes", q:`${ctxLine(R)} The ${nm} values go from ${uin(c, onX ? "x" : "y", lo)} to ${uin(c, onX ? "x" : "y", hi)}. Which scale is best for the <b>${onX ? "horizontal" : "vertical"}</b> axis?`, opts, two:true,
    why:() => `The scale must cover every value (${V(lo)} to ${V(hi)}) in about 5 to 10 equal steps: <b>${opts[0]}</b>.` + (a0 > 0 ? ` Starting at 0 would squash the dots into a corner, so it starts at ${V(a0)} with a zigzag to show the gap.` : "") });
}
/* the lines on a picture: the tool's candidates (tab 3), lettered */
const candPic = (R, o) => {
  const x0 = R.xlo - R.xr * .04, x1 = R.xhi + R.xr * .04, lines = [], paths = [];
  R.cands.forEach((cd, j) => {
    if(cd.path) paths.push({ pts:cd.path, c:COLC[j], lab:cd.letter, w:2.4 });
    else lines.push({ m:cd.L.m, b:cd.L.b, xa:cd.k === "zero" ? 0 : x0, xb:x1, c:COLC[j], lab:cd.letter, w:2.6 });
  });
  return scat(R, Object.assign({ lines, paths }, o || {}));
};
function slBest(L){
  const g = gen(3, "draw"); if(!g) return null;
  const { q, R } = g, good = R.cands.find(cd => cd.k === "good");
  return MC({ cat:"bv-best", mq:q, R, set:tvSet(3), stop:"plots", pic:candPic(R),
    q:`${ctxLine(R)} Which is the best line of best fit: A, B or C?`, opts:R.cands.map(cd => "Line " + cd.letter), right:R.cands.indexOf(good), keep:true, row:true,
    why:() => `<b>${good.letter}</b> follows the trend through the middle: about as many points above it as below. ` + R.cands.filter(cd => cd !== good).map(cd => `${cd.letter}: ${CANDW[cd.k]}`).join(" ") });
}
/* the lines in a 0 to 10 square, for a small picture */
const toMini = (R, L) => { const dx = R.fr.x1 - R.fr.x0, dy = R.fr.y1 - R.fr.y0; return { m:L.m * dx / dy, b:(L.m * R.fr.x0 + L.b - R.fr.y0) * 10 / dy }; };
const miniP = R => R.P.map(([x, y]) => [(x - R.fr.x0) / (R.fr.x1 - R.fr.x0) * 10, (y - R.fr.y0) / (R.fr.y1 - R.fr.y0) * 10]);
const WRONG = { high:"it sits above most of the points", low:"it sits below most of the points", steep:"it is too steep", flat:"it is too flat", ends:"it only joins the first and last points" };
function slBestPics(L){
  const g = gen(3, "draw", (q, R) => R.str === "strong" || R.str === "moderate"); if(!g) return null;
  const { q, R } = g, ks = shuffle(["high", "low", "steep", "flat", "ends"].filter(k => lineGapR(wrongLine(R, k), R) > .15)).slice(0, 3);
  if(ks.length < 3) return null;
  const MP = miniP(R), all = ["good"].concat(ks);
  const opts = all.map(k => PX.mini(MP, { line:toMini(R, k === "good" ? R.L : wrongLine(R, k)), aria:"a scatter plot with a line" }));
  const it = MC({ cat:"bv-best", mq:q, R, set:tvSet(3), stop:"plots", q:`${ctxLine(R)} Which picture shows the best line of best fit?`, opts, pics:true,
    why:() => `The best line follows the trend through the middle, with about as many points above it as below. In the others, ${ks.map(k => WRONG[k]).join("; ")}.` });
  return it;
}
const WHYS = { join:"It joins the dots: it should be one straight line", ends:"It just joins the first and last points", high:"Most of the points are below it", low:"Most of the points are above it", steep:"It is too steep for the trend", flat:"It is too flat for the trend" };
const WHYW = { join:CANDW.join, ends:CANDW.ends, high:CANDW.high, low:"It has about the right slope, but it sits below most of the points: they should be balanced above and below.", steep:CANDW.steep, flat:"It goes through the middle, but it is too flat: on the left most points are below it, on the right most are above (or the other way round)." };
function slWhy(L){
  const g = gen(3, "draw", (q, R) => R.str === "strong" || R.str === "moderate"); if(!g) return null;
  const { q, R } = g;
  const ks = ["join", "ends", "high", "low", "steep", "flat"].filter(k => k === "join" || lineGapR(wrongLine(R, k), R) > .15);
  const k = pick(ks);
  const x0 = R.xlo - R.xr * .04, x1 = R.xhi + R.xr * .04;
  const pic = k === "join" ? scat(R, { paths:[{ pts:R.P.slice().sort((a, b) => a[0] - b[0]), c:"#db2777", w:2.6 }] }) : scat(R, { lines:[{ m:wrongLine(R, k).m, b:wrongLine(R, k).b, xa:x0, xb:x1, c:"#db2777", w:3 }] });
  const clash = { ends:["steep", "flat"], high:["low"], low:["high"], steep:["flat", "ends"], flat:["steep", "ends"], join:[] }[k];
  const others = shuffle(Object.keys(WHYS).filter(j => j !== k && !clash.includes(j))).slice(0, 3);
  return MC({ cat:"bv-why", mq:q, R, set:tvSet(3), stop:"plots", pic, q:`${ctxLine(R)} Someone drew this as a line of best fit. What is wrong with it?`,
    opts:[WHYS[k]].concat(others.map(j => WHYS[j])), two:true, why:() => WHYW[k] });
}
/* a line, and no point sitting on it */
function lineClear(R, Lx){ return R.P.every(([x, y]) => Math.abs(y - yOn(Lx, x)) > R.yr * .025); }
function slCount(L){
  for(let t = 0; t < 30; t++){
    const g = gen(3, "draw", (q, R) => R.n <= 10 && (R.str === "strong" || R.str === "moderate")); if(!g) continue;
    const { q, R } = g, k = pick(["good", "high", "low"]), Lx = k === "good" ? R.L : wrongLine(R, k);
    if(!lineClear(R, Lx)) continue;
    const ab = aboveBelow(R.P, Lx), x0 = R.xlo - R.xr * .04, x1 = R.xhi + R.xr * .04;
    return ONE({ cat:"bv-bal", mq:q, R, set:tvSet(3), stop:"plots", pic:scat(R, { lines:[{ m:Lx.m, b:Lx.b, xa:x0, xb:x1, c:"#db2777", w:3 }] }),
      q:`${ctxLine(R)} How many points are <b>above</b> the line?`, ans:ab.a, int:true, slips:[{ x:ab.b, msg:"That's the number below the line." }],
      why:() => `${ab.a} above and ${ab.b} below.` + (Math.abs(ab.a - ab.b) <= 2 ? " About balanced: a good line of best fit." : ` Not balanced: a line of best fit would move ${ab.a > ab.b ? "up" : "down"}.`) });
  }
  return null;
}
function slBal(L){
  for(let t = 0; t < 30; t++){
    const g = gen(3, "draw", (q, R) => R.str === "strong" || R.str === "moderate"); if(!g) continue;
    const { q, R } = g, k = pick(["good", "high", "low", "steep"]), Lx = k === "good" ? R.L : wrongLine(R, k);
    if(!lineClear(R, Lx) || (k !== "good" && lineGapR(Lx, R) < .15)) continue;
    const ab = aboveBelow(R.P, Lx), x0 = R.xlo - R.xr * .04, x1 = R.xhi + R.xr * .04;
    if(k === "good" && Math.abs(ab.a - ab.b) > 2) continue;
    if(k === "steep" && Math.abs(ab.a - ab.b) > 3) continue;
    if((k === "high" && ab.a > ab.b - 3) || (k === "low" && ab.b > ab.a - 3)) continue;
    const opts = ["Yes: it is balanced and follows the trend", "No: most points are below it; move it down", "No: most points are above it; move it up", "No: balanced, but too steep for the trend"];
    return MC({ cat:"bv-bal", mq:q, R, set:tvSet(3), stop:"plots", pic:scat(R, { lines:[{ m:Lx.m, b:Lx.b, xa:x0, xb:x1, c:"#db2777", w:3 }] }),
      q:`${ctxLine(R)} This line has ${ab.a} ${ab.a === 1 ? "point" : "points"} above it and ${ab.b} below. Is it a good line of best fit?`, opts, right:{ good:0, high:1, low:2, steep:3 }[k], keep:true, two:true,
      why:() => ({ good:"The points are balanced above and below, and the line follows the trend: a good line of best fit.", high:"Most points are below it: move it down until they balance.",
        low:"Most points are above it: move it up until they balance.", steep:"Balanced is not enough: on the left most points are above it and on the right most are below. Make it less steep so it follows the trend." })[k] });
  }
  return null;
}
function slDraw(L){
  let g;
  if(L === "spicy") g = gen(5, "weak", (q, R) => R.out < 0) || gen(3, "draw");
  else g = gen(3, "draw", (q, R) => L === "medium" ? R.str !== "weak" : R.str === "strong");
  if(!g) return null;
  const { q, R } = g, c = R.c, fr = R.fr;
  const xa = r10(fr.x0 + (fr.x1 - fr.x0) * .12), xb = r10(fr.x0 + (fr.x1 - fr.x0) * .88);
  const mq = q.tab === 3 ? q : null;
  return LINE({ cat:"bv-draw", mq, R:mq ? R : null, set:tvSet(3), stop:"plots", P:R.P, fr, xn:XN(c), yn:YN(c), xa, xb, best:R.L, count:L === "sweet" || L === "mild", my0:R.L.my, c,
    q:`${ctxLine(R)} Draw a line of best fit by eye: move the line until it follows the trend through the middle of the points.`,
    why:() => `A line of best fit follows the trend through the middle of the points: about as many above it as below, and close to them all the way along.` });
}
function slOut(L){
  const g = gen(3, "outlier"); if(!g) return null;
  const { q, R } = g, c = R.c, o = R.P[R.out];
  return PICK({ cat:"bv-out", mq:q, R, set:tvSet(3), stop:"plots", P:R.P, fr:R.fr, xn:XN(c), yn:YN(c), ans:R.out,
    q:`${ctxLine(R)} One point doesn't fit the pattern of the others: it is an <b>outlier</b>. Click it.`,
    why:() => `<b>${ptN(o)}</b> is far from the pattern of the rest: the others follow a line, and it sits well ${o[1] > yOn(R.Lwo, o[0]) ? "above" : "below"} it.` });
}
function slOutLine(L){
  for(let t = 0; t < 20; t++){
    const g = gen(3, "outlier"); if(!g) continue;
    const { q, R } = g, W = eyeLine(R.P), Wo = R.Lwo;
    if(lineGapR(W, Object.assign({}, R, { L:Wo })) < .06) continue;
    const withFirst = Math.random() < .5, x0 = R.xlo - R.xr * .04, x1 = R.xhi + R.xr * .04;
    const A = withFirst ? W : Wo, B = withFirst ? Wo : W;
    return MC({ cat:"bv-outline", mq:q, R, set:tvSet(3), stop:"out",
      pic:scat(R, { ring:{ i:R.out, c:"#db2777" }, lines:[{ m:A.m, b:A.b, xa:x0, xb:x1, c:COLC[0], lab:"A", w:2.6 }, { m:B.m, b:B.b, xa:x0, xb:x1, c:COLC[1], lab:"B", w:2.6 }] }),
      q:`${ctxLine(R)} The ringed point is an outlier. Two lines of best fit were drawn: one using every point, and one leaving the outlier out. Which line used every point, <b>including</b> the outlier?`,
      opts:["Line A", "Line B"], right:withFirst ? 0 : 1, keep:true, row:true,
      why:() => `An outlier pulls a line of best fit towards it. Line <b>${withFirst ? "A" : "B"}</b> is pulled towards the ringed point; the other follows the rest of the points closely.` });
  }
  return null;
}
function slOutKeep(L){
  const g = gen(3, "outlier"); if(!g) return null;
  const { q, R } = g;
  return MC({ cat:"bv-outline", mq:q, R, set:tvSet(3), stop:"without", pic:scat(R, { ring:{ i:R.out, c:"#db2777" } }),
    q:`${ctxLine(R)} The ringed point is an outlier. Should it be left out when the line of best fit is drawn?`,
    opts:["Only if it is a mistake (measured or written down wrong); if it is real, keep it and say that it is there", "Yes, always: it spoils the line", "No: a line of best fit must go through every point", "Yes, but only if it is the biggest value"], two:true,
    why:() => `Leave an outlier out only if it is a <b>mistake</b>. If it is real, it is part of the data: keep it, and say that it pulls the line towards it.` });
}
function slMean(L){
  for(let t = 0; t < 20; t++){
    const D = plotSet(rnd(5, 6), R => R.P.every(p => Number.isInteger(p[0]) && Number.isInteger(p[1]))); if(!D) continue;
    const { R } = D, c = R.c, P = R.P, n = P.length;
    const mx = P.reduce((s, p) => s + p[0], 0) / n, my = P.reduce((s, p) => s + p[1], 0) / n;
    const q3 = Object.assign({}, D.q, { tab:3, kind:"draw" }), R3 = TV.derive(q3);
    const med = a => { const s = a.slice().sort((x, y) => x - y), k = s.length; return k % 2 ? s[(k - 1) / 2] : (s[k / 2 - 1] + s[k / 2]) / 2; };
    return TWO({ cat:"bv-mean", mq:q3, R:R3, set:tvSet(3, { mean:true }), stop:"good", pic:PX.table(c, P),
      q:`${ctxLine(R)} A good line of best fit passes close to the <b>mean point</b>: the mean of each variable. Work out the mean point, to 1 decimal place.`,
      labs:[`mean ${c.xs} =`, `mean ${c.ys} =`], ans:[rd(mx, 1), rd(my, 1)], dp:1,
      slips:[[{ x:rd(med(P.map(p => p[0])), 1), msg:"That's the median. The mean is the total divided by how many." }], [{ x:rd(med(P.map(p => p[1])), 1), msg:"That's the median. The mean is the total divided by how many." }]],
      why:() => `Mean ${c.xs}: ${P.map(p => V(p[0])).join(" + ")} = ${V(P.reduce((s, p) => s + p[0], 0))}, ÷ ${n} ≈ <b>${V(rd(mx, 1))}</b>. Mean ${c.ys}: ${V(P.reduce((s, p) => s + p[1], 0))} ÷ ${n} ≈ <b>${V(rd(my, 1))}</b>.` });
  }
  return null;
}
