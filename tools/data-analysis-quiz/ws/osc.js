  /* =====================================================================
     OUTLIERS, SHAPE AND CONCLUSIONS: the paper's sections
     (tools/data-analysis-quiz/ws/osc.js). The order of the two tools:
     what stands out (A), keep it or not (B), up, down or the same (C),
     before and after (D), which measure (E), shape (F), compare two (G),
     census or sample (H), estimate (I), true, false or can't tell and the
     decision (J), and the class's own samples from a school of 120 (K).
     ===================================================================== */
  const LETS = "abcdef", gW = w => w * Math.min(1.08, SPC());
  const uvM = (c, x) => curlyP(ENG.wm.uv(c, x));
  const TICKP = on => `<span class="tk${on ? " on" : ""}">${on ? "✓" : ""}</span>`;
  /* ---------- A: what stands out? ---------- */
  function wSee(level, i, o, used){
    const li = LVI[level], kind = nxt(used, "A" + level, [["out", "two"], ["two", "out"], ["out", "plain", "two"], ["plain", "two", "out"]][li]), q = freshQ(used, "A", () => wmMk("makeSee", kind)), R = ENG.wm.derive(q), g = R.grp, out = R.out != null;
    return { it:{ q:"see" + q.ctx + q.v.join() }, ask:`${curlyP(R.title)}. Draw a bracket under each cluster. Shade the biggest gap, if there is one. Circle any outlier.`, fig:() => picP("wm", q, R, gW(82), { at:"data", t:1, W:440, H:220 }), figKey:() => picP("wm", q, R, gW(82), { at:kind === "out" ? "out" : kind === "two" ? "gap" : "none", t:1, W:440, H:230 }),
      ans:L => L <= 1 ? PLINE("Clusters, from … to …:") + PLINE("Biggest gap, from … to …:") + PLINE("Outlier, or “none”:") : PLINE("What I can see:") + wls(1) + (L >= 3 ? PLINE("How I know:") : ""), key:`${g.length > 1 ? `two clusters, ${V(g[0].lo)} to ${V(g[0].hi)} and ${V(g[1].lo)} to ${V(g[1].hi)}` : `one cluster, ${V(g[0].lo)} to ${V(g[0].hi)}`}; ${R.gap ? `a gap from ${V(R.gap.a)} to ${V(R.gap.b)}` : "no big gap"}; ${out ? `outlier ${V(R.out)}` : "no outlier"}`, why:kind === "two" ? "Every value has others close to it, so none of them is an outlier." : kind === "plain" ? "The values are all close together." : "" };
  }
  /* ---------- B: why, and what to do ---------- */
  function wDo(level, i, o, used){
    const li = LVI[level], act = nxt(used, "B" + level, shuffle(["keep", "fix", "drop"])), q = freshQ(used, "B", () => wmMk("makeSee", "out", x => ENG.wm.derive(x).c.act === act)), R = ENG.wm.derive(q), O = shuffle(R.why.map(([h, w]) => opt(curlyP(h), w === 1))), a = O.findIndex(x => x.ok);
    return { it:{ q:"do" + q.ctx + q.v.join() }, ask:`${curlyP(R.title)}. Most are from ${V(R.grp[0].lo)} to ${V(R.grp[0].hi)}, but one is ${uvM(R.c, R.out)}. ${li <= 1 ? "Which reason could explain that?" : "Write a reason that could explain that."}`, ans:L => (L <= 1 ? mcHTML({ opts:O }) : PLINE("It could be because") + wls(1)) + `<div class="ind evP">${curlyP(R.ev)}</div>` + circ(["keep it", "fix it", "take it out"], "What should we do?") + PLINE("Because") + (L >= 2 ? wls(1) : ""), key:`${li <= 1 ? `<b>${MCLET[a]}</b>&ensp;` : ""}${O[a].h}. Then ${act === "drop" ? "take it out, and say so" : act + " it"}.`, why:act === "keep" ? "It is a real value. Being far from the rest is no reason to take it out." : act === "fix" ? `The right value is ${V(R.fixV)}.` : curlyP(R.c.doT) };
  }
  /* ---------- C: up, down or the same? ---------- */
  const chQ = (used, level, sec) => { const li = LVI[level], far = li <= 1 || (li === 2 && nth(used, sec + "f" + level) % 2 === 1), kind = nxt(used, sec + level + far, far ? ["high", "low"] : li === 2 ? ["addHi", "addLo"] : ["remHi", "addLo", "remLo"]); const q = freshQ(used, "CD", () => wmMk(far ? "makeFar" : "makeGroup", kind, x => ENG.wm.derive(x).M.mode.d !== "chg")); return { q, R:ENG.wm.derive(q), far }; };
  const storyP = (R, far) => `${curlyP(R.title)}. ${curlyP(R.story)}${far ? "" : ` ${R.joins ? "They are" : "They were"} ${andN(R.ch)}.`}`, ARW = { up:"up", same:"same", down:"down" };
  function wMove(level, i, o, used){
    const { q, R, far } = chQ(used, level, "C"), M = R.M, ks = LVI[level] === 0 ? ["mean", "mode", "range"] : ["mean", "med", "mode", "range"];
    const tab = key => `<table class="tblP kT mv">${ks.map(k => `<tr><td class="l">${cap(MNAME[k])}</td>${["up", "same", "down"].map(d => `<td><span class="cw${key && M[k].d === d ? " hit" : ""}">${d === "up" ? "▲ up" : d === "down" ? "▼ down" : "same"}</span></td>`).join("")}</tr>`).join("")}</table>`;
    return { it:{ q:"move" + q.ctx + q.v.join() }, ask:`${storyP(R, far)} What happens to each measure? Circle one in each row.`, fig:() => picP("wm", q, R, gW(82), { at:"data", t:1, W:440, H:215 }), body:() => tab(false), bodyKey:tab(true), ans:L => L >= 1 ? PLINE("Which was the hardest to decide, and why?") : "", key:"", why:`Mean ${nsV(M.mean.a)} to ${nsV(M.mean.b)}. ${M.med.d === "same" ? `Median still ${V(M.med.b)}.` : `Median ${V(M.med.a)} to ${V(M.med.b)}.`} ${M.mode.d === "same" ? `Mode still ${V(M.mode.b[0])}.` : `Mode ${V(M.mode.a[0])} to ${V(M.mode.b[0])}.`} ${M.range.d === "same" ? `Range still ${V(M.range.b)}.` : `Range ${V(M.range.a)} to ${V(M.range.b)}.`}` };
  }
  /* ---------- D: before and after ---------- */
  function wTab(level, i, o, used){
    const li = LVI[level], { q, R, far } = chQ(used, level, "D"), M = R.M, B = R.B, A = R.A, K3 = [["Mean", M.mean, nsV], ["Median", M.med, V], ["Range", M.range, V]];
    const tab = (key, L) => `<table class="tblP kT ba"><tr><th></th><th>Before</th><th>After</th><th>Moved by</th></tr>${K3.map(([h, m, f]) => `<tr><td class="l">${h}</td><td>${L <= 1 && !key ? f(m.a) : key ? `<span class="kA">${f(m.a)}</span>` : ""}</td><td>${key ? `<span class="kA">${f(m.b)}</span>` : ""}</td><td>${key ? `<span class="kA">${f(m.by)}</span>` : ""}</td></tr>`).join("")}</table>`;
    return { it:{ q:"tab" + q.ctx + q.v.join() }, ask:`${storyP(R, far)} Finish the table.`, body:L => listT(sortA(R.v).map(V)) + (li <= 1 ? `<div class="hintP">Before, the ${B.n} values add to ${V(B.sum)}.</div>` : "") + tab(false, typeof L === "number" ? L : li), bodyKey:listT(sortA(R.v).map(V)) + tab(true, 0), ans:L => PLINE(far ? "Which measure of centre moved further? Why?" : "What do you notice?") + wls(L >= 1 ? 1 : 0), key:"", why:`Mean: ${V(A.sum)} ÷ ${A.n} = ${nsV(A.mean)}. ${far ? "One value far from the rest pulls the mean, but usually moves the median only a little." : "Several values moved at one end, so the mean moves, and the median usually moves the same way."}` };
  }
  /* ---------- E: which would you use? ---------- */
  function wUse(level, i, o, used){
    const li = LVI[level], kind = nxt(used, "E" + level, [["cat", "far"], ["far", "most"], ["total", "far", "most"], ["bal", "total", "far"]][li]), q = freshQ(used, "E", () => wmMk("makeUse", kind)), R = ENG.wm.derive(q), c = R.c, good = R.args.filter(x => x[1] === 1), RB = R.args.map(x => curlyP(cap(x[0].slice(x[0].indexOf("because ") + 8))));
    const ms = R.cats ? "" : `<div class="ptAns ind"><span class="wt">mean ${uvM(c, R.mean)}</span><span class="wt">median ${uvM(c, R.med)}</span><span class="wt">mode ${uvM(c, R.modes[0])}</span></div>`;
    return { it:{ q:"use" + q.ctx + q.v.join() }, ask:`${curlyP(R.title)}. ${curlyP(c.need)} Which measure would you use, and why?`, fig:() => picP("wm", q, R, gW(80), { at:"data", t:1, W:440, H:215 }), body:() => ms, ans:L => circ(["mean", "median", "mode"], "Use the") + (L <= 1 ? bankHTML(once({}, "b", () => shuffle(RB))) : "") + PLINE("Because") + wls(1), key:good.map(x => ({ mean:"the mean", med:"the median", mode:"the mode" })[x[2]]).join(" or "), why:curlyP(ENG.wm.sayT(R)) };
  }
  /* ---------- F: shape ---------- */
  function wShape(level, i, o, used){
    const li = LVI[level], k = nxt(used, "F", shuffle(SCH)), disp = nxt(used, "Fd" + level, [["dot"], ["dot", "col"], ["col", "stem"], ["stem", "dot"]][li]), q = freshQ(used, "F" + disp, () => wcMk("makeShape", k, null, disp)), R = ENG.wc.derive(q);
    return { it:{ q:"shape" + q.ctx + q.v.join() }, ask:disp === "stem" ? "Turn the page on its side to see the shape. What shape is it?" : "Draw a smooth outline over the graph. If there is a tail, put an arrow along it. What shape is it?", fig:() => picP("wc", q, R, gW(78), { at:"data", W:430, H:disp === "stem" ? 270 : 240 }), figKey:() => picP("wc", q, R, gW(78), { at:"shape", W:430, H:disp === "stem" ? 270 : 240 }),
      ans:L => (L <= 2 ? circ(["symmetrical", "positively skewed", "negatively skewed"]) : PLINE("Shape:")) + PLINE("How do you know?") + (L >= 2 ? PLINE("Why might it have that shape?") + wls(1) : ""), key:{ sym:"symmetrical (roughly)", pos:"positively skewed", neg:"negatively skewed" }[k], why:`${SCR[k].replace(", on the right", "").replace(", on the left", "")}. ${li >= 2 ? curlyP(R.why[0][0]) + "." : ""}` };
  }
  /* ---------- G: compare two ---------- */
  function wComp(level, i, o, used){
    const li = LVI[level], kind = nxt(used, "G" + level, [["centre", "spread"], ["spread", "centre"], ["both", "centre"], ["both", "both"]][li]), disp = li < 2 ? "dot" : li === 2 ? nxt(used, "Gd", ["dot", "stem"]) : "stem", q = freshQ(used, "G" + disp, () => wcMk("makePair", kind, null, disp)), R = ENG.wc.derive(q), c = R.c, good = R.args.filter(x => x[1] === 1).map(x => curlyP(x[0]));
    const tab = key => `<table class="tblP kT cp"><tr><th></th><th>Median</th><th>Range</th></tr>${R.P.map((p, j) => `<tr><td class="l">${R.names[j]}</td><td>${key ? `<span class="kA">${V(p.med)}</span>` : ""}</td><td>${key ? `<span class="kA">${V(p.range)}</span>` : ""}</td></tr>`).join("")}</table>`;
    return { it:{ q:"comp" + q.ctx + q.a.join() }, full:true, side:true, cc:"wsR", ask:`${curlyP(R.title)}. There are 10 values in each. Find the medians and the ranges, then compare.`, fig:() => picP("wc", q, R, gW(86), { at:"data", W:440, H:disp === "stem" ? 290 : 270 }), body:L => tab(false) + (L <= 1 ? circ([R.names[0], R.names[1], "about the same"], "Higher centre:") + circ([R.names[0], R.names[1], "about the same"], "More spread out:") : PLINE("The centres:") + PLINE("The spreads:")) + `<div class="ptAns ind"><span class="wt">${curlyP(c.need)}</span></div>` + PLINE("I would choose") + PLINE("because"), bodyKey:tab(true) + `<div class="kA">${good.join(". Or ")}.</div>`, ans:() => "", key:"", why:`${curlyP(ENG.wc.centreT(R))} ${curlyP(ENG.wc.spreadT(R))}` };
  }
  /* ---------- H: census or sample? ---------- */
  function wCs(level, i, o, used){
    const li = LVI[level], id = li === 0, B = id ? ENG.wc.CSI.filter(x => !/\?$/.test(x.t)) : ENG.wc.CS, key0 = "H" + (id ? "i" : "u"), av = B.filter(x => !used.has(key0 + x.t)), P = av.length >= 4 ? av : B, cen = shuffle(P.filter(x => x.a === "census")).slice(0, 2), L4 = shuffle(cen.concat(shuffle(P.filter(x => x.a === "sample")).slice(0, 4 - cen.length))); L4.forEach(x => used.add(key0 + x.t));
    const T4 = key => `<table class="tblP kT cs"><tr><th></th><th>Census</th><th>Sample</th><th class="l">${id ? "How do you know?" : "Why?"}</th></tr>${L4.map(x => `<tr><td class="l">${curlyP(x.t)}</td><td>${TICKP(key && x.a === "census")}</td><td>${TICKP(key && x.a === "sample")}</td><td class="l wy">${key ? `<span class="kw">${curlyP(x.why)}</span>` : ""}</td></tr>`).join("")}</table>`;
    return { it:{ q:"cs" + L4.map(x => x.t).join() }, full:true, ask:id ? "Is each one a census or a sample? Tick one and say how you know." : "Would you use a census or a sample? Tick one and say why.", body:L => (L <= 1 && !id ? bankHTML(once({}, "b", () => shuffle(["the group is small", "every answer matters", "the group is too big", "testing uses them up"])), "Reasons to use:") : "") + T4(false), bodyKey:T4(true), ans:() => "", key:"", why:"" };
  }
  /* ---------- I: estimate from a sample ---------- */
  function wEst(level, i, o, used){
    const li = LVI[level], q = freshQ(used, "I", () => wcMk("makeReport", "cat", x => { const R = ENG.wc.derive(x); return R.samp && (li > 1 || R.k <= 12); })), R = ENG.wc.derive(q), c = R.c, od = R.f.map((x, j) => j).sort((a, b) => R.f[b] - R.f[a]), j0 = li <= 1 ? od[0] : od[1], nm = c.cats[j0].toLowerCase(), f = R.f[j0], ans = f * R.k;
    return { it:{ q:"est" + q.ctx + q.f.join() }, ask:`${R.n} of the ${V(R.N)} students in a school were picked at random and asked this. About how many of the whole school would choose ${nm}?`, fig:() => picP("wc", q, R, gW(74), { at:"data", W:420, H:240 }), ans:L => (L === 0 ? eqL("The school is", "#", "÷", "#", "=", "#", "times as big.") + eqL("Estimate:", "#", "×", "#", "=", "##") : L === 1 ? eqL("Estimate:", "##", "×", "#", "=", "##") : PLINE("Estimate:") + wls(1)) + PLINE("Is that exact? Why, or why not?"), key:`about ${V(ans)}`, why:`${V(R.N)} ÷ ${R.n} = ${V(R.k)}, and ${f} × ${V(R.k)} = ${V(ans)}. It isn’t exact: it comes from a sample, and a different sample would give a slightly different answer.` };
  }
  /* ---------- J: true, false or can't tell, then decide ---------- */
  function wRep(level, i, o, used){
    const li = LVI[level], kind = nxt(used, "J" + level, li === 0 ? ["cat"] : ["num", "cat"]), q = freshQ(used, "J", () => wcMk("makeReport", kind)), R = ENG.wc.derive(q), W3 = { T:"true", F:"false", C:"can’t tell" }, D = ENG.wc.decT(R, [0, 0, 0]);
    const row = (s, j, key) => `<div class="rdQ"><div class="rdA"><span class="dL">${LETS[j]})</span> ${curlyP(s.t)}</div>${key ? `<div class="kA">${W3[s.a]}. <span class="kw">${curlyP(s.ev)}</span></div>` : `<div class="tfc">${["true", "false", "can’t tell"].map(x => `<span class="cw">${x}</span>`).join("")}<span class="wd">${j === 0 ? "Evidence:" : ""}</span><span class="ln"></span></div>`}</div>`;
    const dec = L => `<div class="rdQ"><div class="rdA"><span class="dL">d)</span> ${curlyP(R.need)} ${L === 0 ? "" : "Write your decision, your reason, and how sure you are."}</div></div>` + (L === 0 ? PLINE("We should") + PLINE("because") + PLINE("How sure are we?") : wls(3));
    return { it:{ q:"rep" + q.ctx + (q.f || q.v).join() }, full:true, side:true, cc:"wsR", ask:`${curlyP(R.how)} True, false, or can’t we tell from these data? Circle one and write the evidence.`, fig:() => picP("wc", q, R, gW(82), { at:"data", W:430, H:270 }), body:L => R.st.map((s, j) => row(s, j, false)).join("") + dec(L), bodyKey:R.st.map((s, j) => row(s, j, true)).join("") + `<div class="rdQ"><div class="rdA"><span class="dL">d)</span> ${curlyP(R.need)}</div><div class="kA">${curlyP(D)}</div></div>`, ans:() => "", key:"", why:"" };
  }
  /* ---------- K: take your own sample (two pages, the same data) ---------- */
  let SCHOOL = null;
  function newSchool(){
    const q = ENG.wc.makeSchool(), R = ENG.wc.derive(q), rows = Array.from({ length:30 }, () => { const I = Array.from({ length:120 }, (_, j) => j), out = []; for(let k = 0; k < 10; k++) out.push(I.splice(Math.floor(Math.random() * I.length), 1)[0]); return out.sort((a, b) => a - b); });
    return { q, R, rows, ms:rows.map(r => Math.round(r.reduce((s, j) => s + R.v[j], 0) / 10 * 10) / 10) };
  }
  function axisOf(X, key){
    const R = X.R, all = X.ms.concat([R.mean, R.gm]), a = Math.floor(Math.min(...all)), b = Math.ceil(Math.max(...all)), W = 680, H = 205, x0 = 22, x1 = W - 22, y0 = H - 38, s = (x1 - x0) / (b - a), r = Math.min(4.2, s * .1 * .47), PX = v => x0 + (v - a) * s; let h = dzL(x0 - 8, y0, x1 + 8, y0, DZINK, 2);
    for(let k = 0; k <= (b - a) * 10; k++){ const x = x0 + k * s / 10; h += dzL(x, y0, x, y0 + (k % 10 === 0 ? 9 : k % 5 === 0 ? 7 : 4), DZINK, k % 10 ? .8 : 1.6); if(k % 10 === 0) h += dzT(x, y0 + 23, a + k / 10, { fs:13.5 }); }
    h += dzT(W / 2, H - 2, `Mean of a sample of 10 (${R.c.u})`, { fs:12, c:"#334155" });
    if(key){ const m = {}; X.ms.forEach(v => { m[v] = (m[v] || 0) + 1; h += dzC(PX(v), y0 - 5 - r - (m[v] - 1) * r * 2.15, r, DZB); }); [[R.mean, "census mean " + nsV(R.mean), "#c2410c"], [R.gm, "shaded ten " + nsV(R.gm), "#be185d"]].forEach(([v, t, c], j) => { h += dzL(PX(v), 26 + (j ? 0 : 0), PX(v), y0, c, 2, ' stroke-dasharray="6 4"') + dzT(clamp(PX(v), 70, W - 70), 18, t, { c, fs:13, w:850 }); }); }
    return `<svg class="dz" viewBox="0 0 ${W} ${H}">${h}</svg>`;
  }
  function wOwnS(level, i, o, used){
    if(i === 0 || !SCHOOL) SCHOOL = newSchool(); const X = SCHOOL, R = X.R, c = R.c, sq = c.id === "far" ? "the last ten off the long bus trip" : c.grp, G = new Set(R.grp);
    if(i % 2 === 0){
      const cell = j => `<td class="${G.has(j) ? "sh" : ""}"><i>${j + 1}</i><b>${R.v[j]}</b></td>`, sch = `<table class="sch120">${Array.from({ length:8 }, (_, r) => `<tr>${Array.from({ length:15 }, (_, k) => cell(r * 15 + k)).join("")}</tr>`).join("")}</table>`;
      const half = a => `<table class="rnd">${X.rows.slice(a, a + 15).map((r, j) => `<tr><th>${a + j + 1}</th>${r.map(z => `<td>${z + 1}</td>`).join("")}</tr>`).join("")}</table>`, halfK = a => `<table class="rnd k">${X.rows.slice(a, a + 10).map((r, j) => `<tr><th>${a + j + 1}</th><td><span class="kA">${X.ms[a + j].toFixed(1)}</span></td></tr>`).join("")}</table>`;
      return { it:{ q:"school1" + X.q.seed }, full:true, cc:"wsS", ask:`Here is a made-up school of 120 students. The large number is <b>${lc1K(curlyP(c.title))}</b>. The small one is the student’s number.`, body:() => sch + `<div class="hintP sn">The shaded students are ${curlyP(sq)}. Leave them for question d.</div><div class="stepsP"><span><b>1</b> Find your row below: use your place on the roll.</span><span><b>2</b> Its ten numbers are your ten students. They were picked at random.</span><span><b>3</b> Find each one in the school, and copy the large number onto the next page.</span></div><div class="rndW">${half(0)}${half(15)}</div>`, bodyKey:`<div class="keyAns">The mean of each row’s ten students</div><div class="rndW">${halfK(0)}${halfK(10)}${halfK(20)}</div>`, ans:() => "", key:"", why:`The mean of all 120 (the census) is ${nsV(R.mean)} ${c.u}.` };
    }
    const Q4 = [["Look at the class’s dot plot. Where do most of the means gather?", `Close to the true mean, ${nsV(R.mean)}, on both sides of it.`], ["Your teacher has the mean of all 120 students: a census. Mark it on the dot plot. How far is your mean from it?", `The census mean is ${nsV(R.mean)}. The rows’ means go from ${Math.min(...X.ms).toFixed(1)} to ${Math.max(...X.ms).toFixed(1)}.`], [`Now find the mean of the ten shaded students, ${curlyP(sq)}. Why isn’t that a fair sample?`, `Their mean is ${nsV(R.gm)}. ${curlyP(c.who)} They are not a fair mix of the school.`], ["“Our sample gave a different answer, so somebody must have made a mistake.” What would you say?", "Different students are picked each time, so the means move about. A sample gives an estimate, not the exact answer."]];
    const qs = key => Q4.map((x, j) => `<div class="rdQ"><div class="rdA"><span class="dL">${"bcde"[j]})</span> ${x[0]}</div>${key ? `<div class="kA">${x[1]}</div>` : `<div class="wl"></div><div class="wl"></div>`}</div>`).join("");
    return { it:{ q:"school2" + X.q.seed }, full:true, cc:"wsS", ask:"Find the mean of your sample, then put it on the class’s dot plot with everybody else’s.", body:() => `<div class="rdA"><span class="dL">a)</span> My ten numbers:</div><div class="ptAns ind">${cells(10)}</div>` + eqL("total", "##", "", "mean = total ÷ 10 =", "##") + `<div class="cl30">${axisOf(X, false)}</div>` + qs(false), bodyKey:`<div class="cl30">${axisOf(X, true)}</div>` + qs(true), ans:() => "", key:"", why:"" };
  }
  const TYPES = [
    T_("A", "#1d4ed8", "#eff6ff", 2, "What stands out?", "Clusters, gaps and outliers on a dot plot, judged by eye. Some have two clusters and no outlier, and from Medium some have nothing that stands out.", `a cluster from 6 to 12, a gap, and an outlier at 28`, "What stands out?", wSee),
    T_("B", "#db2777", "#fdf2f8", 2, "Keep it, fix it or take it out", "A reason that could explain an outlier, then what to do once it has been checked. Real values stay.", `27 hours of sleep: a typing mistake, so fix it`, "Why is it there, and what should we do?", wDo),
    T_("C", "#c2410c", "#fff7ed", 2, "Up, down or the same?", "Sweet and Mild: one value far from the rest joins. From Medium: several values join or leave at one end. Predict each measure.", `one large value joins: the mean goes up`, "Up, down or the same?", wMove),
    T_("D", "#ea580c", "#fff7ed", 2, "Before and after", "The mean, median and range before and after, and how far each one moved.", `the mean moved by 2, the median by 0.5`, "Find the measures before and after.", wTab),
    T_("E", "#15803d", "#f0fdf4", 2, "Which measure would you use?", "A question that needs an answer: choose the mean, the median or the mode, and say why. A bank of reasons at Sweet and Mild.", `one shoe size to order: the mode`, "Which measure, and why?", wUse),
    T_("F", "#6d28d9", "#f5f3ff", 2, "What shape?", "Draw the outline, mark the tail, name the shape: symmetrical, positively skewed or negatively skewed. Stem-and-leaf plots are turned on their side.", `a tail of larger values: positively skewed`, "What shape is it?", wShape),
    T_("G", "#0369a1", "#f0f9ff", 1, "Compare two", "Two dot plots on one scale, or a back-to-back stem-and-leaf plot. The medians, the ranges, then a decision. At Spicy there are two good arguments.", `Bus 40 is usually later, but more reliable`, "Compare the centre and the spread.", wComp, { max:4 }),
    T_("H", "#0f766e", "#f0fdfa", 1, "Census or sample?", "Four situations in a table. Sweet: which one was it? From Mild: which one would you use, and why?", `testing batteries: a sample`, "Census or sample?", wCs, { max:4 }),
    T_("I", "#0d9488", "#f0fdfa", 2, "Estimate from a sample", "Scale a sample up to the whole school, and say why it isn’t exact.", `12 of 40, in a school of 480: about 144`, "Estimate for the whole school.", wEst),
    T_("J", "#dc2626", "#fef2f2", 1, "True, false, or can’t tell? Then decide", "A short report with three statements, each with its evidence, then a decision in a sentence with how sure we are.", `“they will buy it every day”: can’t tell`, "What can we conclude?", wRep, { max:4 }),
    T_("K", "#334155", "#f8fafc", 2, "Take your own sample (two pages)", "The last two pages: a made-up school of 120, and thirty rows of random numbers, one for each student in your class. Everyone finds the mean of their own ten, and the class plots them all. Keep “how many” at 2: the second page goes with the first.", `30 samples gather around the true mean`, "Take your own sample.", wOwnS, { max:2, tag:"class activity", tagCls:"extra" })
  ];
  function example(o){
    OPTS = o; const q = { tab:3, kind:"high", ctx:"reads", v:[2, 3, 3, 4, 5, 6, 8, 8, 6], far:25, far2:30 }, R = ENG.wm.derive(q), M = R.M, W0 = t => `<span class="w">${t}</span>`;
    return `<div class="exStrip">${picP("wm", q, R, 62, { at:"join", t:1, W:360, H:190, u:11.5 })}<div class="exBody"><div class="exHead">Worked example — <span style="text-transform:none;letter-spacing:0">nine students read 2 to 8 books. Then Tui joins, who has read 25.</span></div>${[["mean", `${nsV(M.mean.a)} to ${nsV(M.mean.b)}`, "it uses every value, so 25 pulls it up"], ["median", `${V(M.med.a)} to ${V(M.med.b)}`, "the middle moves half a place"], ["range", `${V(M.range.a)} to ${V(M.range.b)}`, "one end has moved a long way"], ["typical?", "use the median", "it is still in among the others"]].map(r => `<div class="exLine"><span class="k">${r[0]}</span><span>${r[1]}</span>${W0(" (" + r[2] + ")")}</div>`).join("")}</div></div>`;
  }
  startPage({ title:"Outliers, Shape and Conclusions", paper:"Outliers, Shape and Conclusions", code:"Stage 4 · MA4-DAT-C-02",
    types:TYPES, levels:LV_(["dot plots, choices to circle", "all four measures, a bank of reasons", "several values move, more kinds of graph", "two good arguments, statements that sound true"]), example,
    yourTurn:turns([
      ["AB", "Make up ten values with one outlier. Write a reason why it could be there."],
      ["CD", "Write six numbers. Add one more so that the mean goes up but the range stays the same."],
      ["EF", "Think of something at school that would be negatively skewed. Sketch its shape."],
      ["G", "Time ten goes at two different tasks. Which one are you more consistent at?"],
      ["HIJK", "Find a headline that says what “people think”. How many people were asked, and how were they picked?"],
      ["CDE", "When would you want to know the mean, even though there is an outlier?"]
    ]),
    api:{ ePic, dzSVG, newSchool, get SCHOOL(){ return SCHOOL; } } });
