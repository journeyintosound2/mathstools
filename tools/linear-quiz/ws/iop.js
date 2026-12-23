  /* =====================================================================
     INTERVALS ON THE PLANE — the paper's sections
     (tools/linear-quiz/ws/iop.js). The order is the teaching tool's: one
     right-angled triangle gives how steep (A, B, C), halfway (D), how far
     (E), then all three at once (F), working backwards (G), real slopes
     and maps (H), what changes (I), a mistake to find (J), the formulas
     (K, Spicy only: Path), measure a real slope (L, hands-on), fluency (M).
     ===================================================================== */
  const { intFacts } = OT;
  const d1T = (d, wh) => wh ? vs(d) : d.toFixed(1);
  const cornerOf = R => [R.N[0], R.L[1]];
  const upW = R => R.rise < 0 ? "down" : "up";
  /* AB on the plane; tri: the triangle under it; run/rise: words beside its sides; M */
  function ivFig(R, o){
    o = o || {}; const ps = [R.A, R.B].concat(o.pts || []), win = o.win || winOf(ps, o.min || [8, 6]), nx = win[1] - win[0], ny = win[3] - win[2], mm = Math.min(o.mm || 5.4, (o.maxW || 78) / (nx + 1), (o.maxH || 74) / ny), C = cornerOf(R), L = [], P = [], Lw = R.ln === "A" ? 1 : -1, up = R.rise > 0;
    if(o.tri && R.run && R.rise) L.push(SEG(R.L, C, PLN.orange, { sw:2.2, dash:o.tri === "d" ? "5 4" : "" }), SEG(C, R.N, PLN.orange, { sw:2.2, dash:o.tri === "d" ? "5 4" : "" }));
    if(!o.noAB) L.push(SEG(R.A, R.B, PLN.ink, { sw:2.8 }));
    if(o.lines) L.push(...o.lines);
    const lab = (p, n, c, left) => PTL(p, n, c, left ? -9 : 9, (left ? up : !up) ? 15 : -7);
    if(o.ends !== false){ P.push(lab(R.A, "A", PLN.blue, R.ln === "A" && R.run > 0)); P.push(lab(R.B, "B", PLN.teal, R.ln === "B" && R.run > 0)); }
    if(o.M) P.push(PTL(R.M, o.Mn || "M", PLN.green, up ? -9 : 9, -7));
    const g0 = { win, sq:20, fs:11, lines:L, pts:P.concat(o.more || []), aria:"The interval AB on the number plane" }, g = planeGeo(g0), T = (x, y, a, t) => `<text x="${g.X(x).toFixed(1)}" y="${g.Y(y).toFixed(1)}" font-size="13" class="halo" text-anchor="${a}" fill="${PLN.orange}">${t}</text>`;
    let inner = ""; if(o.say && R.run && R.rise){ const gx = 1 / g.xg; inner = T((R.L[0] + C[0]) / 2, C[1] + (up ? -.85 : .4), "middle", o.say[0]) + T(C[0] + .3, (C[1] + R.N[1]) / 2 - .2, "start", o.say[1]); }
    if(o.half) inner += [[(R.L[0] + C[0]) / 2, C[1]], [C[0], (C[1] + R.N[1]) / 2]].map(([x, y]) => `<circle cx="${g.X(x).toFixed(1)}" cy="${g.Y(y).toFixed(1)}" r="3.6" fill="${PLN.orange}"/>`).join("") + `<path d="M${g.X(R.M[0]).toFixed(1)} ${g.Y(C[1]).toFixed(1)}V${g.Y(R.M[1]).toFixed(1)}H${g.X(C[0]).toFixed(1)}" fill="none" stroke="${PLN.green}" stroke-width="1.4" stroke-dasharray="4 3"/>`;
    return PLP(g0, mm, inner);
  }
  /* an empty plane that would hold these points */
  const emptyFig = (ps, o) => { o = o || {}; const win = winOf(ps, o.min || [8, 6]); return PLP({ win, aria:"An empty number plane" }, Math.min(5.4, 78 / (win[1] - win[0] + 1), (o.maxH || 74) / (win[3] - win[2]))); };
  const ivIt = (used, f) => { const it = freshIt(used, f); return it ? { it, q:it.mq, R:intFacts(it.mq.A, it.mq.B) } : null; };
  const mEq = R => `${NW(`${M_} = ${FR(vs(R.rise), vs(R.run))}${R.m.d === R.run ? "" : ` = ${ratH(R.m)}`}`)}`;
  /* ---------- A: draw the triangle ---------- */
  function wTri(level, i, o, used){
    const z = ivIt(used, () => iGrad(level)); if(!z) return null; const { it, R } = z, li = LVI[level];
    return { it, ask:li === 0 ? "Read the triangle. What is the gradient of AB?" : li === 3 ? `A is ${NW(PT(R.A))} and B is ${NW(PT(R.B))}. Plot them, draw the triangle, and find the gradient of AB.` : "Draw the triangle under or over AB: across, then up or down. What is the gradient of AB?",
      fig:() => li === 3 ? emptyFig([R.A, R.B]) : ivFig(R, { tri:li === 0, say:li === 0 ? ["run", "rise"] : null }), figKey:() => ivFig(R, { tri:true, say:[`run ${vs(R.run)}`, `rise ${vs(R.rise)}`] }),
      steps:(L, key) => (L <= 2 ? row(BL("run", vs(R.run), key, "xs"), BL("rise", vs(R.rise), key, "xs")) : "") + row(`<span class="mpre">${M_} =</span>`, L <= 1 ? FRB(vs(R.rise), vs(R.run), key) + `<span class="mpre g">=</span>` + (key ? `<b class="gK">${ratH(R.m)}</b>` : `<span class="ln sh"></span>`) : key ? `<b class="gK">${FR(vs(R.rise), vs(R.run))}${R.m.d === R.run ? "" : ` = ${ratH(R.m)}`}</b>` : `<span class="ln"></span>`),
      why:`Reading from left to right, AB goes ${upW(R)}: ${ratT(absR(R.m))} ${upW(R)} for every 1 across.` };
  }
  /* ---------- B: five intervals ---------- */
  function wFive(level, i, o, used){
    const it = freshIt(used, () => { const q = withSet("ot", { quad:"all" }, () => Object.assign(OT.makeSort(), { tab:1 })); return { q:JSON.stringify(q.list), steps:[{}], mq:q }; }); if(!it) return null;
    const li = LVI[level], F5 = it.mq.list.map((x, j) => ({ n:"PQRST"[j], t:x.t, a:x.p, b:x.q, R:intFacts(x.p, x.q) })), ps = F5.flatMap(z => [z.a, z.b]), win = winOf(ps, [12, 10]);
    const W = { pos:"positive", neg:"negative", zero:"zero", und:"undefined" }, num = z => z.t === "und" ? "undefined" : z.t === "zero" ? "0" : ratH(z.R.m), run = z => Math.abs(z.R.run), rise = z => z.t === "und" ? Math.abs(z.R.h) : z.R.rise;
    const fig = () => PLP({ win, lines:F5.map(z => SEG(z.a, z.b, PLN.ink, { sw:3 })), aria:"Five intervals" }, 4.5, F5.map(z => { const g = planeGeo({ win, sq:20, fs:11 }), x = (z.a[0] + z.b[0]) / 2, y = (z.a[1] + z.b[1]) / 2, st = z.t === "und"; return `<text x="${(g.X(x) + (st ? 9 : z.t === "neg" ? 7 : z.t === "pos" ? -7 : 0)).toFixed(1)}" y="${(g.Y(y) - (st ? -5 : 7)).toFixed(1)}" font-size="15" class="halo" text-anchor="${st || z.t === "neg" ? "start" : z.t === "pos" ? "end" : "middle"}" fill="${PLN.teal}">${z.n}</text>`; }).join(""));
    const tbl = (L, key) => { const c = v => key ? `<b class="gK">${v}</b>` : ""; return L === 0 ? `<table class="tblP fiveT ind"><tr><th></th><th>From left to right it goes</th><th>So its gradient is</th></tr>${F5.map(z => `<tr><td class="tn">${z.n}</td><td>${CW(["up", "down", "level", "upright"], key ? ["pos", "neg", "zero", "und"].indexOf(z.t) : -1)}</td><td class="wide">${c(W[z.t])}</td></tr>`).join("")}</table>` : `<table class="tblP fiveT ind"><tr><th></th><th>run</th><th>rise</th><th>gradient</th></tr>${F5.map(z => `<tr><td class="tn">${z.n}</td><td class="mid">${c(vs(run(z)))}</td><td class="mid">${c(z.t === "und" ? vs(rise(z)) : vs(rise(z)))}</td><td class="mid">${c(num(z))}</td></tr>`).join("")}</table>`; };
    return { it, full:true, side:true, cc:"wsFive", ask:li === 0 ? "Read each interval from left to right, like a line of writing." : "Find the run, the rise and the gradient of each interval. Read from left to right.", fig, steps:(L, key) => tbl(L, key) + (L === 0 ? row(bankIn(["positive", "negative", "zero", "undefined"], key)) : key ? "" : PLINE("Why does one of them have no gradient?") + wls(1)), why:li === 0 ? "Up is positive, and down is negative. Level is zero: no rise. Upright is undefined: there is no run to divide by." : `The upright one has a run of 0, and we can’t divide by 0. The level one is different: its rise is 0, so its gradient is 0.` };
  }
  const bankIn = (list, key) => key ? "" : `<span class="wt">Words to use:</span>${list.map(t => `<span class="rbI">${t}</span>`).join("")}`;
  /* ---------- C: draw it ---------- */
  function wDraw(level, i, o, used){
    const G = { sweet:[[1, 1], [2, 1], [1, 2], [3, 1]], mild:[[-1, 1], [-2, 1], [3, 1], [-1, 2], [1, 3]], medium:[[2, 3], [-3, 2], [3, 4], [-2, 3], [3, 2]], spicy:[[-3, 4], [4, 3], [-4, 3], [0, 1], [5, 2], [-5, 2]] }[level], [n, d] = nxt(used, "C" + level, G), m = rat(n, d), k = Math.max(1, Math.floor(6 / Math.max(d, Math.abs(n) || 1))), A = [-2 - (d > 3 ? 1 : 0), n > 0 ? -3 : n < 0 ? 3 : pick([-2, 2])], w = [-6, 6, -6, 6], ln = LNW(m, A), L2 = clipLine(ln, w), li = LVI[level];
    const pt = j => [A[0] + d * j, A[1] + n * j], P2 = n ? pt(1) : [A[0] + 3, A[1]];
    return { it:{ q:"draw" + n + "/" + d + A, steps:[{}] }, ask:`Draw an interval from A with a gradient of ${ratH(m)}. Then draw a longer one, from A, with the same gradient.`, fig:() => PLP({ win:w, pts:[PTL(A, "A", PLN.blue, -9, n > 0 ? 15 : -7)] }, 5.2),
      figKey:() => PLP({ win:w, lines:[{ L:ln, c:PLN.green, sw:2, dash:"6 4" }].concat(n ? [SEG(A, [P2[0], A[1]], PLN.orange, { sw:2 }), SEG([P2[0], A[1]], P2, PLN.orange, { sw:2 })] : []), pts:[PTL(A, "A", PLN.blue, -9, n > 0 ? 15 : -7), PTL(P2, "", PLN.green)] }, 5.2),
      steps:(L, key) => (L === 0 ? row(`<span class="wt">From A, go</span>`, BL("", vs(d), key, "xs", "across and"), BL("", vs(Math.abs(n)), key, "xs", n < 0 ? "down" : "up")) : key ? "" : PLINE("What is the same about both?")), why:`${n ? `${vs(d)} across and ${vs(Math.abs(n))} ${n < 0 ? "down" : "up"}, then the same again.` : "A gradient of 0 is level: no rise at all."} Both intervals are on one line, so rise ÷ run is the same.${n ? "" : ""}` };
  }
  const LNW = (m, A) => ({ m, c:rat(A[1] * m.d - m.n * A[0], m.d) });
  /* ---------- D: halfway ---------- */
  const far = (lo, hi) => { const v = rnd(lo, hi); return Math.random() < .5 ? -v : v; };
  function wMid(level, i, o, used){
    const li = LVI[level];
    if(li === 3){ const z = tryQ(() => { const A = [far(3, 24), far(3, 24)], B = [far(3, 24), far(3, 24)]; return { A, B }; }, q => Math.abs(q.A[0] - q.B[0]) > 8 && Math.abs(q.A[1] - q.B[1]) > 6 && q.A[0] * q.B[0] < 0 && (q.A[0] + q.B[0]) % 2 !== 0 && !used.has("mid" + q.A + q.B)); used.add("mid" + z.A + z.B); const R = intFacts(z.A, z.B);
      return { it:{ q:"mid" + z.A + z.B, steps:[{}] }, ask:`A is ${NW(PT(R.A))} and B is ${NW(PT(R.B))}. What is the midpoint of AB?`, fig:"", ans:() => wls(2) + PLINE("M ="), key:NW(`M = ${PT(R.M)}`), why:`${X_}: ${meanT(R.A[0], R.B[0])}. ${Y_}: ${meanT(R.A[1], R.B[1])}.` }; }
    const z = ivIt(used, () => iMid(level)); if(!z) return null; const { it, R } = z, half = v => vs(r6(v / 2));
    const mean = (k, key) => row(`<span class="mpre">${k ? Y_ : X_}:</span>`, `<span class="mpre g">(</span>`, BB(vs(R.A[k]), key, "n1"), `<span class="mpre g">+</span>`, BB(neg(R.B[k]), key, "n1"), `<span class="mpre g">) ÷ 2 =</span>`, BB(vs(R.M[k]), key, "n1"));
    return { it, ask:li === 0 ? "Mark halfway along the run and halfway up the rise. Then mark M, the midpoint of AB." : "Mark M, the midpoint of AB. What are its coordinates?", fig:() => ivFig(R, { tri:li === 0 }), figKey:() => ivFig(R, { tri:true, half:true, M:true }),
      steps:(L, key) => (L === 0 ? row(BL("half the run", half(R.run), key, "xs"), BL("half the rise", half(R.rise), key, "xs")) : L <= 2 ? mean(0, key) + mean(1, key) : "") + row(`<span class="mpre">M = (</span>`, BB(vs(R.M[0]), key, "n1"), `<span class="mpre g">,</span>`, BB(vs(R.M[1]), key, "n1"), `<span class="mpre g">)</span>`),
      why:li === 0 ? `Start at ${R.ln}: ${vs(R.L[0])} + ${half(R.run)} = ${vs(R.M[0])} along, and ${vs(R.L[1])} ${R.rise < 0 ? "−" : "+"} ${half(R.h)} = ${vs(R.M[1])} up.` : "Halfway between two numbers is their mean." };
  }
  /* ---------- E: how far? ---------- */
  function wDist(level, i, o, used){
    const li = LVI[level];
    if(li === 3){ const z = tryQ(() => ({ A:[far(1, 12), far(1, 12)], B:[far(1, 12), far(1, 12)] }), q => { const w = Math.abs(q.A[0] - q.B[0]), h = Math.abs(q.A[1] - q.B[1]); return w > 3 && h > 3 && w !== h && w * w + h * h < 400 && !isInt(Math.sqrt(w * w + h * h)) && q.A[0] * q.B[0] < 0 && !used.has("d" + q.A + q.B); }); used.add("d" + z.A + z.B); const R = intFacts(z.A, z.B);
      return { it:{ q:"dist" + z.A + z.B, steps:[{}] }, ask:`How far is it from A${NW(PT(R.A))} to B${NW(PT(R.B))}? Give the exact distance, then one decimal place.`, fig:"", ans:() => wls(2) + row(BL("AB", "", false), `<span class="mpre g">≈</span>`, `<span class="ln sh"></span>`, `<span class="wd tl">units</span>`), key:NW(`AB = ${RAD(vs(R.d2))} ≈ ${rd(Math.sqrt(R.d2), 1).toFixed(1)} units`), why:`${vs(R.w)} across and ${vs(R.h)} ${upW(R)}: ${NW(`${SQ(vs(R.w))} + ${SQ(vs(R.h))} = ${vs(R.d2)}`)}.` }; }
    const z = ivIt(used, () => iDist(level, li === 2 ? "root" : "trip")); if(!z) return null; const { it, R } = z, wh = isInt(Math.sqrt(R.d2)), d = wh ? Math.sqrt(R.d2) : rd(Math.sqrt(R.d2), 1);
    return { it, ask:`How long is AB?${li === 0 ? " Square the run and the rise first." : li === 1 ? " Draw the triangle first." : " Give one decimal place."}`, fig:() => ivFig(R, { tri:li === 0, say:li === 0 ? [vs(R.w), vs(R.h)] : null }), figKey:() => ivFig(R, { tri:true, say:[vs(R.w), vs(R.h)] }),
      steps:(L, key) => (L <= 1 ? row(SQB(vs(R.w), key), `<span class="mpre g">+</span>`, SQB(vs(R.h), key), `<span class="mpre g">=</span>`, BB(vs(R.w ** 2), key, "n1"), `<span class="mpre g">+</span>`, BB(vs(R.h ** 2), key, "n1"), `<span class="mpre g">=</span>`, BB(vs(R.d2), key, "n1")) : key ? row(`<b class="gK">${NW(`${SQ(vs(R.w))} + ${SQ(vs(R.h))} = ${vs(R.d2)}`)}</b>`) : wls(1)) + row(`<span class="mpre">AB = ${key ? `<b class="gK">${RAD(vs(R.d2))}</b>` : RAD(BX("n1"))} ${wh ? "=" : "≈"}</span>`, key ? `<b class="gK">${d1T(d, wh)}</b>` : `<span class="ln sh"></span>`, `<span class="wd tl">units</span>`),
      why:li <= 1 ? "AB is the longest side of a right-angled triangle: Pythagoras’ theorem." : `${vs(R.w)} across and ${vs(R.h)} ${upW(R)}.` };
  }
  /* ---------- F: one triangle, three questions ---------- */
  function wOne(level, i, o, used){
    const li = LVI[level], z = ivIt(used, () => iGrad(level === "sweet" ? "sweet" : level)), T = tryQ(() => { const q = withSet("ot", { quad:li === 0 ? "first" : "all" }, () => OT.makeInt(li <= 1 ? { trip:true, sign:li === 0 ? "up" : "mix" } : { root:true })); return q; }, q => { const R = intFacts(q.A, q.B); return R.run && R.rise && (li === 0 ? R.run % 2 === 0 && R.h % 2 === 0 || R.run === 4 || R.run === 3 || R.run === 8 : true) && !used.has("one" + q.A + q.B); }); if(!T) return null; used.add("one" + T.A + T.B);
    const R = intFacts(T.A, T.B), wh = isInt(Math.sqrt(R.d2)), d = wh ? Math.sqrt(R.d2) : rd(Math.sqrt(R.d2), 1), Q = ["How steep is it?", "Where is halfway?", "How long is it?"], N = ["the gradient", "the midpoint, M", "the length of AB"];
    const cell = (L, key) => [key ? mEq(R) : L <= 1 ? `<span class="nwf">${M_} = ${FRB("", "", false)} = <span class="ln sh"></span></span>` : `<span class="nwf">${M_} = <span class="ln sh"></span></span>`, key ? NW(`M = ${PT(R.M)}`) : `<span class="nwf">M = ( ${BX("n1")} , ${BX("n1")} )</span>`, key ? NW(`AB = ${RAD(`${SQ(vs(R.w))} + ${SQ(vs(R.h))}`)} = ${RAD(vs(R.d2))} ${wh ? "=" : "≈"} ${d1T(d, wh)}`) : L <= 1 ? `<span class="nwf">AB = ${RAD(`${SQB("", false)} + ${SQB("", false)}`)} ${wh ? "=" : "≈"} <span class="ln sh"></span></span>` : `<span class="nwf">AB ${wh ? "=" : "≈"} <span class="ln sh"></span></span>`];
    return { it:{ q:"one" + T.A + T.B, steps:[{}] }, full:true, side:true, cc:"wsOne", ask:li === 3 ? `A is ${NW(PT(R.A))} and B is ${NW(PT(R.B))}. Plot them and draw <b>one</b> triangle. Use it to answer all three questions.` : `${li === 0 ? "Use the triangle" : "Draw <b>one</b> triangle. Use it"} to answer all three questions.`, fig:() => li === 3 ? emptyFig([R.A, R.B]) : ivFig(R, { tri:li === 0, maxW:66 }), figKey:() => ivFig(R, { tri:true, M:true, maxW:66, say:[`run ${vs(R.run)}`, `rise ${vs(R.rise)}`] }),
      steps:(L, key) => `<table class="tblP oneT ind">${cell(L, key).map((c, j) => `<tr><td class="tq"><b>${Q[j]}</b><span class="fnote">${N[j]}</span></td><td class="ta">${key ? `<b class="gK">${c}</b>` : c}</td></tr>`).join("")}</table>`, why:`One triangle, with a run of ${vs(R.run)} and a rise of ${vs(R.rise)}: divide for how steep, halve for halfway, and square and add for how far.` };
  }
  /* ---------- G: find the other end ---------- */
  function wBack(level, i, o, used){
    const it = freshIt(used, () => iBack(level)); if(!it) return null; const q = it.mq, A = q.A, M = q.M, B = it.steps[0].fields.map(f => f.ans), D = [r6(M[0] - A[0]), r6(M[1] - A[1])], R = intFacts(A, B), li = LVI[level], win = winOf([A, B, M], [10, 8]), sgn = R.rise > 0 === R.run > 0;
    const st = (d, a, b) => `${vs(Math.abs(d))} ${d < 0 ? b : a}`, L1 = A[0] < M[0], pl = (p, n, c, left) => PTL(p, n, c, left ? -9 : 9, (left ? R.rise > 0 : R.rise <= 0) ? 15 : -7), mm = Math.min(5.2, 78 / (win[1] - win[0] + 1), 70 / (win[3] - win[2]));
    return { it, ask:`M is the midpoint of AB. A is ${NW(PT(A))} and M is ${NW(PT(M))}. Where is B?${li < 3 ? " Mark it." : ""}`, fig:li === 3 ? "" : () => PLP({ win, lines:[SEG(A, M, PLN.ink)], pts:[pl(A, "A", PLN.blue, L1), PTL(M, "M", PLN.green, 9, R.rise > 0 ? 15 : -7)] }, mm), figKey:li === 3 ? null : () => PLP({ win, lines:[SEG(A, B, PLN.ink)], pts:[pl(A, "A", PLN.blue, L1), PTL(M, "M", PLN.green, 9, R.rise > 0 ? 15 : -7), pl(B, "B", PLN.teal, !L1)] }, mm),
      steps:(L, key) => (L <= 1 ? row(`<span class="wt">From A to M:</span>`, BL("", vs(Math.abs(D[0])), key, "xs", D[0] < 0 ? "left" : "right"), BL("", vs(Math.abs(D[1])), key, "xs", D[1] < 0 ? "down" : "up")) : key ? "" : wls(L >= 3 ? 2 : 1)) + row(`<span class="mpre">B = (</span>`, BB(vs(B[0]), key, "n1"), `<span class="mpre g">,</span>`, BB(vs(B[1]), key, "n1"), `<span class="mpre g">)</span>`),
      why:`From A to M is ${st(D[0], "right", "left")} and ${st(D[1], "up", "down")}. Go the same again, from M. Check: the mean of A and B is M.` };
  }
  /* ---------- H: real slopes and maps ---------- */
  function wReal(level, i, o, used){
    const k = nxt(used, "H" + level, { sweet:[iRamp2, iRoof, iCity, iMean], mild:[iRamp2, iCity, iRoof, iMean, iRampN], medium:[iRampN, iMap, iCity, iRamp2, iRoof], spicy:[iMap, iRampN, iWhich, iCity] }[level]), it = freshIt(used, () => k(level)); if(!it) return null; const s = it.steps[0];
    if(s.t === "num") return fromNum(it, { n:k === iCity ? 2 : 1 });
    if(k === iRamp2) return fromMC(it, { ask:"Every square is 1 metre. Which ramp is steeper, or are they just as steep?", ans:L => row(`<span class="wt">For every 1 m across, A goes up</span><span class="ln sh"></span><span class="wd tl">m</span>`) + row(`<span class="wt">and B goes up</span><span class="ln sh"></span><span class="wd tl">m</span>`) + PLINE("Steeper:"), key:s.opts.find(x => x.ok).h });
    if(k === iWhich) return fromMC(it, { ask:"Which point is closer to the origin, O, in a straight line? Or are they the same distance away?", ans:() => wls(2) + PLINE("Closer:"), key:s.opts.find(x => x.ok).h });
    return fromMC(it);
  }
  /* ---------- I: what changes? ---------- */
  function wDbl(level, i, o, used){
    const it = freshIt(used, () => iDbl(level)); if(!it) return null; const s = it.steps[0], ok = s.opts.find(x => x.ok);
    return fromMC(it, { fig:"", ans:L => mcHTML(s) + `<div class="circ ind">Circle the letter, then show why with a drawing or with numbers.</div><div class="drawBox sm"></div>`, whyKey:s.why() });
  }
  /* ---------- J: spot the mistake ---------- */
  function wMis(level, i, o, used){
    const it = freshIt(used, () => iMis(level === "sweet" ? "mild" : level)); if(!it) return null; const s = it.steps[0], ok = s.opts.find(x => x.ok);
    return { it, ask:it.q.replace(/ What is wrong with that\?$/, ""), cc:"wsFlaw", fig:() => it.mq && !it.after ? SCN(it, "plot") : it.pic ? mmW(it.pic, .19 * DK()) : "", ans:L => PLINE("What is wrong?") + wls(1) + PLINE("It should be"), key:`<span class="kw">${ok.h}</span>`, why:s.why() };
  }
  /* ---------- K: with the formulas (Path) ---------- */
  function wForm(level, i, o, used){
    const k = nxt(used, "K", ["sub", "unk", "sub", "coll", "shape", "unk"]);
    if(k === "sub"){ const w = nxt(used, "Ks", ["m", "M", "d"]), z = tryQ(() => ({ A:[far(1, 9), far(1, 9)], B:[far(1, 9), far(1, 9)] }), q => { const R = intFacts(q.A, q.B); return R.run > 3 && R.h > 2 && (w !== "m" || R.m.d > 1) && (q.A[0] < 0 || q.A[1] < 0) && (q.B[0] < 0 || q.B[1] < 0) && !used.has("f" + q.A + q.B); }); used.add("f" + z.A + z.B); const { A, B } = z, R = intFacts(A, B), S = (v, j) => `${LV(v)}<sub>${j}</sub>`, x1 = S("x", 1), x2 = S("x", 2), y1 = S("y", 1), y2 = S("y", 2);
      const T = { m:["the gradient of AB", `${M_} = ${FR(`${y2} − ${y1}`, `${x2} − ${x1}`)}`, `${M_} = ${FR(`${vs(B[1])} − ${neg(A[1])}`, `${vs(B[0])} − ${neg(A[0])}`)} = ${FR(vs(B[1] - A[1]), vs(B[0] - A[0]))}${(B[0] - A[0]) === R.m.d ? "" : ` = ${ratH(R.m)}`}`], M:["the midpoint of AB", `M = <span class="bigP">(</span>${FR(`${x1} + ${x2}`, "2")}, ${FR(`${y1} + ${y2}`, "2")}<span class="bigP">)</span>`, `M = <span class="bigP">(</span>${FR(`${vs(A[0])} + ${neg(B[0])}`, "2")}, ${FR(`${vs(A[1])} + ${neg(B[1])}`, "2")}<span class="bigP">)</span> = ${PT(R.M)}`], d:["the length of AB, to one decimal place", `${LV("d")} = ${RAD(`(${x2} − ${x1})<span class="sp">2</span> + (${y2} − ${y1})<span class="sp">2</span>`)}`, `${LV("d")} = ${RAD(`${SQ(`(${vs(B[0] - A[0])})`)} + ${SQ(`(${vs(B[1] - A[1])})`)}`)} = ${RAD(vs(R.d2))} ≈ ${rd(Math.sqrt(R.d2), 1).toFixed(1)}`] }[w];
      return { it:{ q:"form" + w + A + B, steps:[{}] }, level:"spicy", ask:`A is ${NW(PT(A))} and B is ${NW(PT(B))}. Use the formula to find ${T[0]}.`, fig:"", steps:(L, key) => row(`<span class="fmlP">${T[1]}</span>`) + (key ? "" : wls(2) + PLINE("Answer:")), key:NW(T[2]), why:"Take away a negative number by adding. Sketch the triangle to see whether the answer makes sense." }; }
    const it = freshIt(used, () => (k === "unk" ? iUnk : k === "coll" ? iColl : iShape)("spicy")); if(!it) return null;
    if(it.steps[0].t === "num") return Object.assign(fromNum(it, { n:2, fig:it.pic ? undefined : "" }), { level:"spicy" });
    const s = it.steps[0], ok = s.opts.find(x => x.ok);
    return Object.assign(fromMC(it, k === "coll" ? { ask:it.q.replace("are the three points in a straight line?", "are the three points in a straight line? Show how you know."), ans:() => wls(2) + CIRC(["yes", "no"]), key:ok.h } : { ask:"What kind of triangle is ABC: isosceles, equilateral or scalene? Work out the side lengths: don’t just look.", ans:() => wls(3) + PLINE("It is"), key:ok.h.split(":")[0].toLowerCase() }), { level:"spicy" });
  }
  /* ---------- L: measure a real slope (hands-on) ---------- */
  function wHands(level, i, o, used){
    const li = LVI[level], rows = ["a set of stairs (one step)", "a wheelchair ramp", li >= 1 ? "a ladder or a slide" : "a slide", "one of your own"];
    return { it:{ q:"hands" + level, steps:[{}] }, full:true, cc:"wsHands", ask:"You need a tape measure or a ruler. Find some real slopes at school or at home. Measure how far each one goes <b>up</b> and how far it goes <b>across</b>, in centimetres. Never climb to measure.",
      fig:"", steps:(L, key) => `<table class="tblP handT ind"><tr><th class="tq">Slope</th><th>rise (cm)</th><th>run (cm)</th><th>gradient = rise ÷ run</th><th>1 in …</th></tr>${rows.map(r => `<tr><td class="tq">${r}</td><td></td><td></td><td></td><td></td></tr>`).join("")}</table>` + (key ? "" : PLINE("Steepest to least steep:") + (L >= 1 ? PLINE("The Australian Standard says a long access ramp can be no steeper than 1 in 14. Is yours?").replace('class="mrow ind"', 'class="mrow ind lq"') : "") + (L >= 2 ? PLINE("Why does it not matter how many steps you measure?").replace('class="mrow ind"', 'class="mrow ind lq"') : "")),
      why:"Answers will be different for everyone. Check that the rise is divided by the run, and that both are in centimetres. “1 in …” is the run divided by the rise: a gradient of 0.1 is 1 in 10. A ramp of 1 in 14 has a gradient of about 0.07, so a bigger gradient than that is too steep. However many steps are measured, the rise and the run grow together, so the gradient stays the same." };
  }
  /* ---------- M: fluency ---------- */
  function wFlu(level, i, o, used){
    const L = LVI[level], nz = (a, b) => { let v; do v = rnd(a, b); while(!v); return v; }, mk = [
      () => { const u = nz(1, 6), r = nz(2, 6) * (L ? 1 : u); return [`gradient: rise ${u * (L ? 2 : 2)}, run ${r}`, ratH(rat(2 * u, r))]; },
      () => { const u = -nz(1, 6), r = nz(2, 5); return [`gradient: rise ${vs(L ? u : -u * r)}, run ${r}`, ratH(rat(L ? u : -u * r, r))]; },
      () => { const a = L ? rnd(-9, -1) : rnd(1, 6), b = a + 2 * rnd(2, 6) + (L >= 2 ? 1 : 0); return [`halfway between ${vs(a)} and ${vs(b)}`, vs((a + b) / 2)]; },
      () => { const a = [rnd(0, 5), rnd(0, 5)], b = [a[0] + 2 * rnd(1, 4), a[1] + 2 * rnd(1, 4)]; if(L){ a[0] -= 6; b[1] -= 8; } return [`the midpoint of ${NW(PT(a))} and ${NW(PT(b))}`, NW(PT([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]))]; },
      () => { const [a, b, c] = pick(L >= 2 ? [[5, 12, 13], [8, 15, 17], [9, 12, 15]] : [[3, 4, 5], [6, 8, 10], [5, 12, 13]]); return [`run ${a}, rise ${b}: the length`, String(c)]; },
      () => { const a = L ? -rnd(2, 7) : rnd(1, 4), b = rnd(5, 9), y = rnd(1, 6); return [`from ${NW(PT([a, y]))} to ${NW(PT([b, y]))}: the length`, vs(b - a)]; },
      () => { const y = rnd(1, 7); return [`${NW(PT([1, y]))} to ${NW(PT([6, y]))}: the gradient`, "0"]; },
      () => { const n = pick([10, 20, 5, 25]); return [`1 in ${n}, as a decimal gradient`, vs(1 / n, 3)]; },
      () => { const m = pick([2, 3, -2, 4]), k = rnd(3, 7); return [`a gradient of ${vs(m)}: ${k} across goes`, `${vs(Math.abs(m * k))} ${m < 0 ? "down" : "up"}`]; }
    ];
    const parts = shuffle(mk.slice(0, L === 0 ? 7 : 9)).slice(0, 6).map(f => f()), rw = (p, j, key) => `<div class="fPart"><span class="dL">${"abcdef"[j]})</span><span class="fQ">${p[0]}</span>${key ? `<b class="dA">${p[1]}</b>` : `<span class="ln sh"></span>`}</div>`;
    return { it:{ q:"flu" + parts.join(), steps:[{}] }, full:true, cc:"drl", ask:"Quick ones: just the answer.", fig:"", steps:(L, key) => `<div class="fGrid ind">${parts.map((p, j) => rw(p, j, key)).join("")}</div>`, why:"" };
  }
  const T_ = (k, col, bg, n, title, desc, ex, head, make, x) => Object.assign({ k, col, bg, n, title, desc, ex:() => ex, head:() => head, cols:two, span:span9, make:mk(make), card }, x || {});
  const noSpicy = o => !o.levels.some(l => l === "spicy");
  const TYPES = [
    T_("A", "#c2410c", "#fff7ed", 2, "Draw the triangle", "Run, rise and gradient. The triangle is printed at Sweet, drawn by the student from Mild, and from Spicy the points are plotted first.", `run 4, rise 3: gradient ¾`, "Draw the triangle: how steep?", wTri),
    T_("B", "#0f766e", "#f0fdfa", 1, "Five intervals", "Positive, negative, zero or undefined: up, down, level or upright. From Mild, the run, the rise and the gradient of each one.", `level: a gradient of 0`, "Five intervals, read from left to right.", wFive, { max:3 }),
    T_("C", "#1d4ed8", "#eff6ff", 2, "Draw it from its gradient", "Draw an interval from a point, then a longer one with the same gradient. What is the same about both?", `gradient −2: 1 across, 2 down`, "Draw an interval with this gradient.", wDraw),
    T_("D", "#15803d", "#f0fdf4", 2, "Halfway", "The midpoint: half the run and half the rise at Sweet, then the mean of the two ends. Spicy has large and negative numbers, and no picture.", `M = (4, 3)`, "Where is halfway?", wMid),
    T_("E", "#7c3aed", "#f5f3ff", 2, "How far?", "The length of an interval with Pythagoras’ theorem. Whole-number answers at Sweet and Mild, one decimal place at Medium, exact square roots at Spicy.", `AB = √25 = 5 units`, "How far from A to B?", wDist),
    T_("F", "#be185d", "#fdf2f8", 1, "One triangle, three questions", "One interval and one triangle, used for the gradient, the midpoint and the length together.", `how steep, where is halfway, how long`, "One triangle, three questions.", wOne, { max:6 }),
    T_("G", "#0369a1", "#f0f9ff", 2, "Find the other end", "One end and the midpoint are given. Take the same step again to find the other end.", `A to M: 3 right, 2 up; the same again to B`, "One end and the middle.", wBack),
    T_("H", "#b45309", "#fffbeb", 2, "Real slopes and maps", "Ramps, roofs, road signs, contour maps, and a drone that flies straight while a person walks along the streets.", `1 in 14: 14 across for every 1 up`, "Real slopes and maps.", wReal),
    T_("I", "#6d28d9", "#faf5ff", 2, "What changes?", "Double the run and the rise, move one end, or swap the run and the rise. What happens to the gradient, the length or the midpoint?", `both doubled: the gradient stays the same`, "What changes, and what stays the same?", wDbl, { off:true }),
    T_("J", "#dc2626", "#fef2f2", 2, "Spot the mistake", "Someone’s answer to put right: run ÷ rise, a missing minus sign, a gradient of 0 for an upright interval, half the run given as the midpoint.", `“7 across, 1 up, so the gradient is 7”`, "What is wrong, and what should it be?", wMis),
    T_("K", "#334155", "#f8fafc", 2, "With the formulas", "The gradient, midpoint and distance formulas, a missing coordinate, points in a straight line, and triangles and circles on the plane. Spicy only (Path content).", `d = √((x₂ − x₁)² + (y₂ − y₁)²)`, "Use the formulas.", wForm, { na:noSpicy, naWhy:"Tick Spicy for this section" }),
    T_("L", "#0d9488", "#f0fdfa", 1, "Measure a real slope (hands-on)", "Measure the rise and the run of real slopes, then compare them. You need a tape measure or a ruler.", `one step: 17 cm up, 28 cm across`, "Measure some real slopes.", wHands, { max:1, off:true, tag:"tape measure", tagCls:"extra" }),
    T_("M", "#a16207", "#fefce8", 1, "Fluency", "Six quick ones with no picture: gradients, midpoints and lengths.", `halfway between −3 and 5: 1`, "Quick ones.", wFlu, { max:6, off:true, tag:"extra", tagCls:"extra" })
  ];
  function example(o){
    OPTS = o; const R = intFacts([1, 1], [5, 4]), W = t => `<span class="w">${t}</span>`;
    return `<div class="exStrip">${ivFig(R, { tri:true, say:["run 4", "rise 3"], M:true, win:[0, 7, 0, 5], mm:4.6 })}<div class="exBody"><div class="exHead">Worked example — <span style="text-transform:none;letter-spacing:0">one triangle, three questions.</span></div>${[["How steep?", `${M_} = ${FR("rise", "run")} = ${FR("3", "4")}`, "3 up for every 4 across"], ["Halfway?", `M = (3, 2.5)`, "half the run and half the rise from A"], ["How far?", `AB = ${RAD(`${SQ("4")} + ${SQ("3")}`)} = ${RAD("25")} = 5`, "Pythagoras’ theorem"]].map(r => `<div class="exLine"><span class="k wk">${r[0]}</span><span class="nw">${r[1]}</span>${W("&ensp;" + r[2])}</div>`).join("")}</div></div>`;
  }
  startPage({ title:"Intervals on the Plane", paper:"Intervals on the Plane", code:o => `Stage 5 · ${("MA5-LIN-C-01" + (onT("K") && o.levels.includes("spicy") ? ", MA5-LIN-P-01" : "")).replace(/-/g, "\u2011")}`,
    types:TYPES, levels:LV_(["first quadrant, the triangle is drawn, boxes to fill", "all four quadrants, draw the triangle yourself", "fractions, one decimal place, working backwards", "no picture, exact lengths, the formulas"]), example,
    yourTurn:n => [
      "Draw an interval with a gradient of −½ and a length you can work out. Find its midpoint too.",
      "Draw a triangle on the plane. Join the midpoints of two of its sides. What do you notice about the gradient of that line, and its length?",
      "Mark two points that are exactly 5 units apart, but not level and not upright. How many different pairs like that can you find?",
      "Two intervals have the same length but different gradients. Draw a pair, and show how you know.",
      "Write a question where the midpoint is (2, −1). Swap with someone, and check each other’s answer.",
      "Draw your own roof from the end. What are the gradients of its two sides? What do you notice about them?"
    ][n % 6],
    api:{ ivFig, ePic, OT } });
