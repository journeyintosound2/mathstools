  /* =====================================================================
     ANGLES AND PARALLEL LINES — the paper's sections
     (tools/angle-chase-quiz/ws/angles.js). The order is the teaching
     tool's tabs: name it (A), angles at a point (B), lines that cross
     (C), name the pair (D), trace and test (E, hands-on), find x (F), one
     angle tells them all (G), are they parallel? (H), reason it out (I),
     with an equation (J, Spicy only), which line has the mistake? (K).
     Then in context (L) and fluency (M).
     ===================================================================== */
  /* which of a section's kinds comes next at this level (each section keeps count) */
  const nth = (used, k) => { const id = "n:" + k; let c = 0; while(used.has(id + c)) c++; used.add(id + c); return c; };
  const Mv = s => `<i class="mv">${s}</i>`;
  const span9 = q => isFull(q) ? 9 : 1;
  const nxt = (used, key, list) => list[nth(used, key) % list.length];
  /* a section of values with reasons */
  const PLAN_W = {
    B:{ sweet:[l => pMiss(l, "line"), l => pMiss(l, "right"), l => pMiss(l, "turn")], mild:[l => pMiss(l, "line"), l => pMiss(l, "turn"), l => pMiss(l, "right"), l => pComp(l)], medium:[l => pMiss(l, "line", true), l => pMiss(l, "turn"), l => pMiss(l, "right")], spicy:[l => pMiss(l, "turn", true), l => pMiss(l, "line", true), l => pMiss(l, "turn")] },
    C:{ sweet:[l => vVert(l, 1)], mild:[l => vVert(l, 2), l => vVert(l, 1)], medium:[l => vVert(l, 3), l => vBent(l)], spicy:[l => vBent(l), l => vSum(l), l => vVert(l, 3)] },
    F:{ sweet:[l => tX(l, "corr"), l => tX(l, "alt"), l => tX(l, "coint")], mild:[l => tX(l, "alt", false), l => tX(l, null, true), l => tX(l, "coint", false), l => tX(l, "corr", false)], medium:[l => tX(l, "coint", false), l => tX(l, null, true), l => tX(l, "corr", false), l => tX(l, "alt", false)], spicy:[l => tX(l, null, true), l => tX(l, "coint", false), l => tX(l, "alt", false)] },
    G:{ sweet:[l => tAll(l, 2)], mild:[l => tAll(l, 2)], medium:[l => tAll(l, 3)], spicy:[l => tAll(l, 3)] },
    I:{ sweet:[l => rFam(l, "two"), l => rFam(l, "perp"), l => rFam(l, "pgram"), l => rFam(l, "three"), l => rFam(l, "bis")], mild:[l => rFam(l, "two"), l => rFam(l, "trap"), l => rFam(l, "fan"), l => rFam(l, "bis"), l => rFam(l, "perp")], medium:[l => rFam(l, "fan"), l => rFam(l, "bend"), l => rFam(l, "trap"), l => rFam(l, "mid"), l => rFam(l, "two")], spicy:[l => rFam(l, "bend"), l => rFam(l, "out"), l => rFam(l, "fan"), l => rFam(l, "mid")] }
  };
  const wFind = sec => (level, i, o, used) => { const P = PLAN_W[sec][level], it = freshIt(used, () => nxt(new Set(used), sec + level, P)(level)); if(!it) return null; nth(used, sec + level); return fromFind(it); };
  /* ---------- A: name it ---------- */
  const SHADE0 = { skip:["T", "TL"] };
  function wName(level, i, o, used){
    const k = nxt(used, "A" + level, lvAt(level, [["name", "shade"], ["name", "shade", "one"], ["name", "shade", "one", "marks"], ["shade", "name", "marks", "one"]]));
    if(k === "one"){ const it = freshIt(used, () => aOne(level)); if(!it) return null; const v = it.R.nm[1]; return fromMC(it, { ask:`Could we just call the shaded angle ${AN(v)}?`, ans:L => `<div class="ptAns ind"><span class="wt">Circle one:</span> <span class="cw">yes</span> <span class="cw">no</span></div>` + PLINE("Why?") + (L >= 2 ? PLINE("Its name with three letters:") : ""), key:it.R.one ? "yes" : "no", whyKey:it.steps[0].why() + (it.R.one ? "" : "") }); }
    if(k === "marks"){ const it = freshIt(used, () => aMarks(level)); if(!it) return null; const par = it.key === "marksp"; return fromMC(it, { ask:"What do the marks on this figure tell us? Write it with a symbol, then in words.", ans:() => PLINE("With a symbol:") + PLINE("In words:"), key:par ? `${NB("AB ∥ CD")}; AB is parallel to CD` : `${NB("OE ⊥ AB")}; OE is perpendicular to AB`, whyKey:it.steps[0].why() }); }
    const it = freshIt(used, () => aName(level === "sweet" ? "mild" : level)); if(!it) return null; const R = it.R, nm = R.nm;
    if(k === "name") return { it, ask:"Write two names for the shaded angle, with three letters each.", fig:() => figOf(it), ans:() => `<div class="ptAns ind"><span class="nw">${AN("")}${BX("w3")}</span> <span class="wt">or</span> <span class="nw">${AN("")}${BX("w3")}</span></div>`, key:`${AN(nm)} or ${AN(R.other)}`, why:`The corner’s letter, ${PTS(nm[1])}, goes in the middle.` };
    return { it, ask:`Shade ${AN(nm)} on the figure.`, fig:() => picP(it.mq, R, "card", { scn:SHADE0 }), figKey:() => figOf(it), ans:L => PLINE("Another name for it:"), key:`${AN(R.other)}, shaded on the figure`, why:`The middle letter is the corner: ${PTS(nm[1])}. The arms go out to ${PTS(nm[0])} and ${PTS(nm[2])}.` };
  }
  /* ---------- D: name the pair ---------- */
  const NAMED = { corr:"corresponding", alt:"alternate", coint:"co-interior" };
  /* the eight angles, numbered: a random order is harder to read, so they go round each crossing */
  function eightFig(q, R){ return picP(q, R, "card", { scn:{ skip:["g", "gL", "x", "xL"] }, W:460, H:320, maxW:74, over:E0 => tapSVG(eightOf(E0).map((z, i) => Object.assign(z, { n:i + 1, bd:z.r * .62 })), null, E0.G.u) }); }
  function wPair(level, i, o, used){
    const k = nxt(used, "D" + level, lvAt(level, [["name", "shade", "name"], ["shade", "name", "eight"], ["eight", "shade", "name"], ["eight", "shade"]]));
    if(k === "eight"){
      const q = q4(level, "corr", Math.random() < .4), R = AC.derive(q), ks = ["p", "q"].flatMap(z => SECS.map(s => z + s)), no = z => ks.indexOf(z) + 1, prs = p => AC.PAIRS[p].map(([a, b]) => `${no("p" + a)} and ${no("q" + b)}`);
      const T = [["corresponding", prs("corr"), 4], ["alternate", prs("alt"), 2], ["co-interior", prs("coint"), 2], ["vertically opposite", ["p", "q"].flatMap(z => [`${no(z + "UR")} and ${no(z + "LL")}`, `${no(z + "UL")} and ${no(z + "LR")}`]), 4]];
      const gap = n => Array.from({ length:n }, () => `<span class="nw prG">${BX("n1")} and ${BX("n1")}</span>`).join(" "), tbl = key => `<table class="tblP pairT ind">${T.map(r => `<tr><td class="tn">${r[0]}</td><td class="tp">${key ? r[1].join(", ") : gap(r[2])}</td></tr>`).join("")}</table>`;
      return { it:{ q:"eight" + R.T + R.hA }, full:true, side:true, cc:"wsEight", ask:"EF crosses AB and CD. Find every pair of each kind.", fig:() => eightFig(q, R), body:() => tbl(false), bodyKey:tbl(true), ans:() => "", key:"", why:q.no ? "The pairs have these names whether or not the lines are parallel." : "Corresponding: same position. Alternate and co-interior: both between the lines." };
    }
    const it = freshIt(used, () => k === "name" ? tName(level) : tTap(level)); if(!it) return null; const p = it.mq.pair;
    if(k === "name") return fromMC(it, { ask:"What do we call the two shaded angles?", ans:L => (L <= 1 ? bankHTML(once(it, "bk", () => shuffle(["corresponding", "alternate", "co-interior", "vertically opposite"])), "Choose from:") : "") + PLINE("They are", "angles.") + (L >= 2 ? PLINE("How do you know?") : ""), key:`${NAMED[p]} angles`, whyKey:PSAYQ[p] });
    return { it, ask:`Shade the angle that is <b>${NAMED[p]}</b> to the shaded angle.`, fig:() => picP(it.mq, it.R, "card", { scn:it.scn }), figKey:() => picP(it.mq, it.R, "card", { scn:NOSIZE }), ans:L => L >= 2 ? PLINE("How did you find it?") : "", key:"shaded pink on the figure", why:PSAYQ[p] };
  }
  /* ---------- E: trace and test ----------
     Two figures: in the first the lines are parallel, in the second they aren't (and only the angles say so). Angle a is traced, then slid
     along EF to b, given half a turn onto c, and slid beside d. */
  function traceFig(T, tilt, side, k){
    const L = side === "L", S = L ? { a:"pLL", b:"qLL", c:"qUR", d:"qUL" } : { a:"pLR", b:"qLR", c:"qUL", d:"qUR" }, secs = {}; Object.keys(S).forEach(z => { secs[z] = { s:S[z], show:z === "a" ? "given" : "x", name:z }; });
    const f = transFig(T, secs, { par:!tilt, hC:tilt }); f.lab = ["A", "B", "C", "D", "E", "F", "P", "Q"];
    const { mq, R } = own6(f, [], { ask:"", find:[] });
    return { fig:() => picP(mq, R, "given", { W:470, H:400, u:16, maxW:84, k:k || 1.12, scn:{ say:{ gaL:"a" } } }), size:Object.assign({}, ...Object.keys(S).map(z => ({ [z]:R.fig.ang[z].val }))) };
  }
  function wTrace(level, i, o, used){
    let T; do { T = crossT("mild", 52, 128); } while(Math.abs(T - 90) < 16); const side = pick(["L", "R"]), tilt = pick([-1, 1]) * rnd(8, 10), F = traceFig(T, 0, side), H = traceFig(T, tilt, side), a = F.size, b = H.size, li = LVI[level], names = li === 0;
    const rows = [["a", "b", "corresponding", "Slide it along EF until its corner is on Q."], ["a", "c", "alternate", "Turn it half a turn (upside down). Put its corner on Q."], ["a", "d", "co-interior", `Corner on Q, arm P${side === "L" ? "A" : "B"} along Q${side === "L" ? "C" : "D"}, so that it sits beside ${Mv("d")}. Do they make a straight line?`]];
    const circ = (ok, key, co) => co ? `<span class="cw${key && ok ? " hitC" : ""}">a straight line</span><span class="cw${key && !ok ? " hitC" : ""}">not straight</span>` : `<span class="cw${key && ok ? " hitC" : ""}">fits exactly</span><span class="cw${key && !ok ? " hitC" : ""}">doesn’t fit</span>`;
    const tbl = key => `<table class="tblP trT ind"><tr><th>Test angle ${Mv("a")} with</th><th>Move the tracing</th><th>Figure 1: AB ∥ CD</th><th>Figure 2: no arrowheads</th></tr>${rows.map(([x, y, nm, mv], j) => `<tr><td class="tn"><b>${y}</b>, its ${names ? nm : key ? `<b class="gK">${nm}</b>` : `<span class="ln in"></span>`} angle</td><td class="tm">${mv}</td><td>${circ(true, key, j === 2)}</td><td>${circ(false, key, j === 2)}</td></tr>`).join("")}</table>`;
    const G = (w, key, n) => key ? `<b class="gK">${w}</b>` : `<span class="gp ${n || "m"}"></span>`;
    const end = key => `<div class="trEnd ind"><div>When the two lines are parallel, corresponding angles are ${G("equal", key)}, alternate angles are ${G("equal", key)}, and co-interior angles add to ${G("180°", key, "s")}.</div><div>When the two lines aren’t parallel, ${key ? `<b class="gK">none of these is true</b>` : `<span class="gp l"></span>`}.</div></div>`;
    const more = li < 2 ? () => "" : key => `<div class="trEnd ind">Now measure with a protractor. ${["Figure 1", "Figure 2"].map((t, j) => `${t}: ${["a", "b", "c", "d"].map(z => `${Mv(z)} = ${key ? `<b class="gK">${(j ? b : a)[z]}°</b>` : `<span class="gp s"></span>`}`).join(" &ensp;")}`).join("<br>")}</div>`;
    const why = li < 3 ? "" : PLINE("Why does sliding work in Figure 1, but not in Figure 2?") + wls(1);
    return { it:{ q:"trace" + T + side + tilt }, full:true, cc:"wsTrace", ask:`You need tracing paper (or baking paper) and a pencil. Lay the paper on <b>Figure 1</b> and trace angle ${Mv("a")}: its corner and both of its arms, right to the ends. Move the tracing to test each angle in the table. Then do it all again with <b>Figure 2</b>.`,
      fig:() => `<div class="twoT"><div><div class="figT">Figure 1</div>${F.fig()}</div><div><div class="figT">Figure 2</div>${H.fig()}</div></div>`, body:() => tbl(false) + more(false) + end(false) + why, bodyKey:tbl(true) + more(true) + end(true), ans:() => "", key:"",
      why:`Figure 1: ${Mv("a")}, ${Mv("b")} and ${Mv("c")} are ${a.a}° and ${Mv("d")} is ${a.d}°. Figure 2: ${Mv("a")} is ${b.a}°, ${Mv("b")} and ${Mv("c")} are ${b.b}° and ${Mv("d")} is ${b.d}°. Allow a degree or two for the tracing.${li === 3 ? " Parallel lines cross EF at the same angle, so sliding one crossing along EF puts it exactly on top of the other. In Figure 2 the lines cross EF at different angles." : ""}` };
  }
  /* ---------- H: are they parallel? ---------- */
  function wPar(level, i, o, used){
    const k = nxt(used, "H" + level, lvAt(level, [["par"], ["par"], ["par", "make", "which"], ["which", "make", "par"]]));
    if(k === "make") return fromFind(freshIt(used, () => tMake(level)));
    if(k === "which"){
      const it = freshIt(used, () => tWhich(level)); if(!it) return null; const w = it.steps[0].opts.findIndex(x => x.ok);
      return fromMC(it, { ask:"Which two of the lines AB, CD and EF are parallel? Or are none of them?", fig:() => picP(it.mq, it.R, "given", { W:440, H:380, u:14 }), ans:() => PLINE("Parallel:") + PLINE("Because") + wls(1), key:w === 3 ? "none of them" : it.steps[0].opts[w].h, whyKey:it.steps[0].why() });
    }
    const it = freshIt(used, () => tPar(level)); if(!it) return null;
    return fromMC(it, { ask:"Is AB parallel to CD? Use the angles, not your eyes.", ans:L => `<div class="ptAns ind"><span class="wt">Circle one:</span> <span class="cw">yes</span> <span class="cw">no</span></div>` + (L <= 1 ? PLINE("because the", "angles") + PLINE("") : PLINE("Because") + wls(L >= 3 ? 1 : 0)), key:it.R.yes ? "yes" : "no", whyKey:it.steps[0].why() });
  }
  /* ---------- J: with an equation (Spicy only) ---------- */
  function wEqn(level, i, o, used){
    const it = freshIt(used, () => rEqn("spicy", nxt(new Set(used), "J", ["eqa", "eqc", "eqv", "eql"]))); if(!it) return null; nth(used, "J"); const g = it.steps[0].rows[2].name;
    return Object.assign(fromFind(it, { full:false, ans:() => PLINE("Equation:") + PLINE("Reason:") + wls(2) + PLINE(`${LT("x")} =`) + PLINE(`${g} =`, "°") }), { level:"spicy" });
  }
  /* ---------- K: which line has the mistake? ---------- */
  function wFlaw(level, i, o, used){
    const it = freshIt(used, () => rFlaw(level)); if(!it) return null; const s = it.steps[0], n = s.opts.length - 1, bad = s.opts.findIndex(x => x.ok);
    const work = `<div class="claim work ind">${s.opts.slice(0, n).map((x, j) => `<div class="cl"><span class="clN">${j + 1}</span> ${x.h}</div>`).join("")}</div>`;
    const right = bad === n ? null : it.key.startsWith("flawnopar") ? null : linesOf(it.R).filter(h => /=/.test(h))[bad];
    return { it, full:false, cc:"wsFlaw", ask:paperText(it.q).replace(/Which line of (\w+)’s working has a mistake\?/, "Is there a mistake in $1’s working? Which line?"), fig:() => figOf(it), body:work, ans:L => PLINE("Mistake in line (or none):") + PLINE("What is wrong?") + (L >= 1 ? wls(1) : "") + PLINE("It should be"), key:bad === n ? "There is no mistake." : `line ${bad + 1}`, why:s.why() + (right ? ` <span class="nw">${right}</span>` : "") };
  }
  /* ---------- L: in context ---------- */
  function wCtx(level, i, o, used){
    const it = freshIt(used, () => kCtx(level, nxt(new Set(used), "L", [0, 1, 2, 3, 4, 5]))); if(!it) return null; nth(used, "L");
    return fromFind(it, { ask:`${it.q.replace(/ Sketch it first\..*$/, "")} Sketch it, then give the reason.`, fig:() => `<div class="drawBox sk"></div>`, figKey:() => "", full:false });
  }
  /* ---------- M: fluency ---------- */
  function wFlu(level, i, o, used){
    const L = LVI[level], r5 = v => L === 0 ? Math.round(v / 5) * 5 : v, mk = [
      () => { const v = r5(rnd(12, 78)); return [`the complement of ${v}°`, 90 - v + "°"]; },
      () => { const v = r5(rnd(22, 158)); return [`the supplement of ${v}°`, 180 - v + "°"]; },
      () => { const v = r5(rnd(22, 158)); return [`vertically opposite ${v}°`, v + "°"]; },
      () => { const v = r5(rnd(42, 138)); return [`parallel lines, corresponding to ${v}°`, v + "°"]; },
      () => { const v = r5(rnd(42, 138)); return [`parallel lines, co-interior with ${v}°`, 180 - v + "°"]; },
      () => { const v = r5(rnd(42, 138)); return [`parallel lines, alternate to ${v}°`, v + "°"]; },
      () => { const a = r5(rnd(80, 150)), b = r5(rnd(60, 130)); return [`angles at a point: ${a}°, ${b}° and the third`, 360 - a - b + "°"]; },
      () => { const v = 2 * rnd(15, 70); return [`a straight line: ${v}° and two equal angles, each`, (180 - v) / 2 + "°"]; },
      () => { const v = 2 * rnd(50, 140); return [`a full turn: ${v}° and two equal angles, each`, (360 - v) / 2 + "°"]; }
    ];
    const parts = shuffle(mk.slice(0, L >= 2 ? 9 : L === 1 ? 8 : 7)).slice(0, 6).map(f => f()), row = (p, j, key) => `<div class="fPart"><span class="dL">${"abcdef"[j]})</span><span class="fQ">${p[0]}</span>${key ? `<b class="dA">${p[1]}</b>` : `<span class="ln sh"></span>`}</div>`;
    return { it:{ q:"flu" + parts.join() }, full:true, cc:"drl", ask:"Quick ones: just the angle.", fig:"", body:() => `<div class="fGrid ind">${parts.map((p, j) => row(p, j)).join("")}</div>`, bodyKey:`<div class="fGrid ind">${parts.map((p, j) => row(p, j, true)).join("")}</div>`, ans:() => "", key:"", why:"" };
  }
  const T_ = (k, col, bg, n, title, desc, ex, head, make, x) => Object.assign({ k, col, bg, n, title, desc, ex:() => ex, head:() => head, cols:two, span:span9, make:mk(make), card }, x || {});
  const noSpicy = o => !o.levels.some(l => l === "spicy");
  const TYPES = [
    T_("A", "#1d4ed8", "#eff6ff", 2, "Name the angle", "Write the names of a shaded angle with three letters, or shade an angle from its name. Is one letter enough? From Medium: what the marks for parallel and perpendicular lines say.", `corner Q, arms to P and R: ∠PQR or ∠RQP`, "Name the angle.", wName),
    T_("B", "#0369a1", "#f0f9ff", 2, "Angles at a point", "Angles that make a right angle, a straight line or a full turn. Complements and supplements from Mild, two equal angles from Medium. A reason for every answer.", `x + 65° = 180° (angles on a straight line)`, "Angles at a point.", wFind("B")),
    T_("C", "#6d28d9", "#f5f3ff", 2, "Lines that cross", "Vertically opposite angles, and the angles beside them. From Medium: four arms that only look like two straight lines. Spicy: the sum of the two opposite angles is given.", `x = 48° (vertically opposite angles)`, "Lines that cross.", wFind("C")),
    T_("D", "#7c3aed", "#faf5ff", 2, "Name the pair", "Corresponding, alternate or co-interior? Name a shaded pair, or shade the partner of an angle. From Mild: eight numbered angles, and every pair of each kind to find.", `between the lines, opposite sides: alternate`, "Name the pair.", wPair),
    T_("E", "#0d9488", "#f0fdfa", 1, "Trace and test (hands-on)", "Trace one angle, then slide it and turn it onto the others. Figure 1 has parallel lines; in Figure 2 they aren’t parallel, though only the angles give it away. You need tracing paper or baking paper. Measuring from Medium.", `slide a onto b: does it fit?`, "Trace an angle, then test the others.", wTrace, { max:2, off:true, tag:"tracing paper", tagCls:"extra" }),
    T_("F", "#be185d", "#fdf2f8", 2, "Parallel lines: find x", "One step and its reason. From Mild, “if you can”: sometimes nothing says that the lines are parallel, so x can’t be found.", `x = 180° − 70° = 110° (co-interior angles, AB ∥ CD)`, "Parallel lines: find x.", wFind("F")),
    T_("G", "#a21caf", "#fdf4ff", 1, "One angle tells them all", "One angle is given where a line crosses parallel lines. Find two or three others, with a reason for each.", `x = 65°, y = 115°, z = 65°`, "One angle tells them all.", wFind("G")),
    T_("H", "#b45309", "#fffbeb", 2, "Are they parallel?", "Decide from two angles, not by eye. From Medium: what would make the lines parallel, and which two of three lines are.", `64° and 71°: not equal, so not parallel`, "Are the lines parallel?", wPar),
    T_("I", "#15803d", "#f0fdf4", 2, "Reason it out", "Two and three steps, with a reason for every step: lines at right angles, two transversals, a parallelogram, a trapezium, and a bend between parallel lines from Medium.", `∠BOD = 40° (vertically opposite angles), x = 50°`, "Reason it out, with a reason for every step.", wFind("I")),
    T_("J", "#0f766e", "#f0fdfa", 2, "With an equation", "Angles written with x: write the equation and its reason, solve it, then give the size of the angle. Spicy only.", `(3x + 10)° + 80° = 180°: x = 30`, "Write an equation, then solve it.", wEqn, { na:noSpicy, naWhy:"Tick Spicy for this section" }),
    T_("K", "#dc2626", "#fef2f2", 2, "Which line has the mistake?", "Someone’s working to check: a wrong reason, equal instead of 180°, or parallel lines that were never marked. Some have no mistake.", `x = 70° (co-interior angles): they add to 180°`, "Is there a mistake?", wFlaw),
    T_("L", "#a16207", "#fefce8", 2, "In context", "A laptop screen, a pizza, scissors, a door in a corner, two roads, a wind turbine. A box to sketch in, then the angle and its reason.", `180° − 112° = 68°`, "In context: sketch it first.", wCtx, { off:true }),
    T_("M", "#334155", "#f8fafc", 1, "Fluency", "Six quick ones in words, with no figure: sketch one if it helps.", `the complement of 35°: 55°`, "Quick ones.", wFlu, { max:6, off:true, tag:"extra", tagCls:"extra" })
  ];
  function example(o){
    OPTS = o;
    const W = t => `<span class="w">${t}</span>`, T = 65, { mq, R } = own6(transFig(T, { g:{ s:"pUR", show:"given" }, m:{ s:"qUR", show:"find", name:"∠DQP" }, x:{ s:"qUL", show:"x", name:"x" } }), [], { ask:"", find:[] }); R.fig.lab = ["A", "B", "C", "D", "E", "F", "P", "Q"];
    return `<div class="exStrip">${picP(mq, R, "given", { W:360, H:250, k:.82, maskV:{ x:"x" } })}<div class="exBody"><div class="exHead">Worked example — <span style="text-transform:none;letter-spacing:0">AB ∥ CD. Find ${Mv("x")}, one step at a time, with a reason for each.</span></div>${[["1", "∠DQP = 65°", "corresponding angles, AB ∥ CD"], ["2", `${Mv("x")} = 180° − 65° = 115°`, "angles on a straight line"]].map(r => `<div class="exLine"><span class="k">${r[0]}</span><span class="nw">${r[1]}</span>${W(" (" + r[2] + ")")}</div>`).join("")}</div></div>`;
  }
  startPage({ title:"Angles and Parallel Lines", paper:"Angles and Parallel Lines", code:"Stage 4 · MA4-ANG-C-01",
    types:TYPES, levels:LV_(["multiples of 5, one or two steps, a bank of reasons", "turned a little, “if you can”, a bank of reasons", "turned further, three steps, reasons written", "a bend, equations, lines only"]), example,
    yourTurn:n => [
      "Draw two parallel lines and a line across them. Measure one angle. Work out the other seven, with a reason for each, then check with a protractor.",
      "Find a pair of parallel lines in the room with something crossing them. Sketch it, and mark a pair of alternate angles.",
      "Make up a question where the answer is 73° and it takes two steps. Solve it, with a reason for each step.",
      "Draw four arms that look like two crossing lines but aren’t. How can someone find out without a ruler?",
      "Draw two lines that look parallel but aren’t. Mark two angles that prove it.",
      "Letters like Z, F and C are sometimes used to remember the pairs of angles. Draw each one on parallel lines. When does a letter not work?"
    ][n % 6],
    api:{ PLAN_W, more:{ J:() => rEqn("spicy", nxt(new Set(), "J", ["eqa", "eqc", "eqv", "eql"])), K:l => rFlaw(l) }, ePic, picP, figOf, figDone, wTrace, linesOf, AC } });
