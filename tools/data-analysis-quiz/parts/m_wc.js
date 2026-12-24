/* =====================================================================
   WHAT CAN WE CONCLUDE?   the tool: ENG.wc
   Shape, two sets of data side by side, census and sample, and what a
   report does and doesn't tell us. A choice needs its reason, and true,
   false or can't tell needs its evidence.
   ===================================================================== */
const wcMk = (f, a, ok, b) => trying(() => ENG.wc[f](a, b), ok, 120) || ENG.wc[f](a, b);
const wcEx = (f, a, only, no, b, ok) => model("wc", wcMk(f, a, x => x.ctx !== no && (!ok || ok(x)), b), only, { view:"Worked example", ex:true });
const wcOwn = (q, only, o) => model("wc", q, only, Object.assign({ view:"This question" }, o || {}));
const wcPic = (q, at, o) => ePic("wc", q, null, at || "data", Object.assign({ stepId:at || "data", W:PH() ? 390 : 440, H:PH() ? 260 : 280, u:PH() ? 12.5 : 14, pad:5 }, o || {}));
const SCH = ["sym", "pos", "neg"], SCN = { sym:"Symmetrical", pos:"Positively skewed", neg:"Negatively skewed" };
const SCR = { sym:"The two sides are about the same", pos:"There is a tail of larger values, on the right", neg:"There is a tail of smaller values, on the left" };
const SC = { shape:["data", "fold", "turn", "shape"], pair:["data", "centre", "spread", "four"], sch:["school", "census", "sample", "gather", "who"], rep:["data", "s0", "s1", "s2"] };
const SHWHY = { sym:"The two sides match, or nearly match, and there is no long tail on one side.", pos:"The tail stretches out to the right, towards the larger values, so it is positively skewed. A shape is named for its tail, not for its tall part.", neg:"The tail stretches out to the left, towards the smaller values, so it is negatively skewed. A shape is named for its tail, not for its tall part." };

/* ---------- shape ---------- */
function cShape(lv){
  const n = lvN(lv), k = pick(SCH), disp = ["dot", pick(["dot", "col"]), pick(["col", "stem"]), "stem"][n], q = wcMk("makeShape", k, null, disp), R = ENG.wc.derive(q), Rs = shuffle(SCH);
  return item("wc-shape", `What shape are these data${n >= 2 ? "" : ", roughly"}?`, twoS(SCH.map(s => opt(SCN[s], s === k, k === "sym" ? "Neither side has a long tail." : s === "sym" ? "Look again: one side has a long, low tail." : "The tail goes the other way. Follow the long, low part, not the tall part.")), i => ({ ask:"How do you know?", opts:Rs.map(s => opt(disp === "stem" ? SCR[s].replace(", on the right", "").replace(", on the left", "") : SCR[s], s === SCH[i], "That reason goes with a different shape.")) }), () => (disp === "stem" ? "Turn it on its side, so the small stems are on the left. " : "") + SHWHY[k], { row:true, names:true }),
    { pic:wcPic(q), m0:wcEx("makeShape", pick(SCH.filter(x => x !== k)), SC.shape, q.ctx, disp), m1:wcOwn(q, SC.shape.concat("why")), key:"cs" + k, wide:true, sideBy:true });
}
/* three small graphs: which one? */
function cWhich(lv){
  const k = pick(SCH), O = shuffle(SCH).map(s => ({ s, q:wcMk("makeShape", s, null, "dot") })), W = { sym:"symmetrical", pos:"positively skewed", neg:"negatively skewed" };
  return item("wc-which", `Which graph is <b>${W[k]}</b>?`, mcS(O.map(o => opt(ePic("wc", o.q, null, "data", { stepId:"data", W:400, H:215, u:12.5, pad:3, scn:{ skip:["gT", "gX", "gS"] }, aria:`A dot plot that is ${o.s === k ? "one of the three" : "another shape"}` }), o.s === k, `This one is ${W[o.s]}. ${o.s === "sym" ? "Its two sides nearly match." : `Its tail goes to the ${o.s === "pos" ? "right" : "left"}.`}`)), () => SHWHY[k], { keep:true, pics:true }),
    { m0:wcEx("makeShape", pick(SCH.filter(x => x !== k)), SC.shape, null, "dot"), m1:wcOwn(O.find(o => o.s === k).q, SC.shape), key:"cw" + k, wide:true });
}
/* a reason that fits the shape */
function cWhy(lv){
  const n = lvN(lv), q = wcMk("makeShape", pick(SCH), null, n < 2 ? pick(["dot", "col"]) : pick(["stem", "dot"])), R = ENG.wc.derive(q);
  return item("wc-why", `These data are ${{ sym:"symmetrical", pos:"positively skewed", neg:"negatively skewed" }[R.shape]}. Which reason fits?`, mcS(R.why.map(([h, w]) => opt(h, w === 1, w === 1 ? "" : w)), () => SHWHY[R.shape]), { pic:wcPic(q), m0:wcEx("makeShape", R.shape, SC.shape.concat("why"), q.ctx, "dot"), m1:wcOwn(q, SC.shape.concat("why")), key:"cy" + q.ctx });
}

/* ---------- compare two ---------- */
const pairH = R => `<div class="tabW"><table class="dTab"><tr><th></th><td><b>Median</b></td><td><b>Range</b></td></tr>${R.P.map((p, i) => `<tr><th>${R.names[i]}</th><td class="v">${V(p.med)}</td><td class="v">${V(p.range)}</td></tr>`).join("")}</table></div>`;
function cComp(lv){
  const n = lvN(lv), kind = pick(["centre", "spread", "both"]), q = wcMk("makePair", kind, null, n < 2 ? "dot" : pick(["dot", "stem"])), R = ENG.wc.derive(q), c = R.c, [a, b] = R.names, [P, Q] = R.P;
  const mT = `The medians are ${V(P.med)} and ${V(Q.med)}`, rT = `The ranges are ${V(P.range)} and ${V(Q.range)}`, mW = R.hiC < 0 ? `${mT}. That is about the same.` : `${mT}. That is a real difference on this scale.`, rW = R.wide < 0 ? `${rT}. That is about the same.` : `${rT}. The bigger range is more spread out.`;
  const r1 = [opt(c.cmp(a, b), R.hiC === 0, mW), opt(c.cmp(b, a), R.hiC === 1, mW), opt(c.same(a, b), R.hiC < 0, mW)], r2 = [opt(c.vary(a, b), R.wide === 0, rW), opt(c.vary(b, a), R.wide === 1, rW), opt("They vary by about the same amount", R.wide < 0, rW)];
  return item("wc-comp", `Compare them. Choose one sentence about the <b>centre</b> and one about the <b>spread</b>.`, gpS([{ pre:"Centre", opts:r1 }, { pre:"Spread", opts:r2 }], () => `${ENG.wc.centreT(R)} ${ENG.wc.spreadT(R)}`, { stack:true }), { pic:wcPic(q), m0:wcEx("makePair", pick(["centre", "spread", "both"]), SC.pair, q.ctx, q.disp), m1:wcOwn(q, SC.pair.concat("say")), key:"cc" + q.ctx, wide:true, sideBy:true });
}
function cMeas(lv){
  const n = lvN(lv), q = wcMk("makePair", pick(["centre", "spread", "both"]), null, n >= 3 ? "stem" : "dot"), R = ENG.wc.derive(q), [P, Q] = R.P, N = R.names, un = R.c.u;
  const row = (p, nm) => [{ lab:`${nm}: median`, unit:un, ans:p.med, slips:slipsOf([[p.mean, "That is the mean. The median is halfway between the 5th and the 6th values."], [p.s[4], `There are 10 values, so go halfway between the 5th and the 6th: ${V(p.s[4])} and ${V(p.s[5])}.`], [p.s[5], `There are 10 values, so go halfway between the 5th and the 6th: ${V(p.s[4])} and ${V(p.s[5])}.`]].filter(x => x[0] !== p.med)) }, { lab:`${nm}: range`, unit:un, ans:p.range, slips:slipsOf([[p.hi, "That is the highest value. Take away the lowest."]]) }];
  return item("wc-meas", "Find the median and the range of each one. There are 10 values in each.", numS(row(P, N[0]).concat(row(Q, N[1])), () => `${N[0]}: the 5th and 6th values are ${V(P.s[4])} and ${V(P.s[5])}, so the median is ${V(P.med)}. The range is ${V(P.hi)} ${MINUS} ${V(P.lo)} = ${V(P.range)}. ${N[1]}: the 5th and 6th are ${V(Q.s[4])} and ${V(Q.s[5])}, so the median is ${V(Q.med)}. The range is ${V(Q.hi)} ${MINUS} ${V(Q.lo)} = ${V(Q.range)}.`), { pic:wcPic(q), m0:wcEx("makePair", "both", ["data", "centre", "spread"], q.ctx, q.disp), m1:wcOwn(q, SC.pair), key:"cm" + q.ctx, calc:n > 1, grid:true, wide:true, sideBy:true });
}
/* which would you choose, and why. When both centre and spread differ there are two good arguments */
function cPick(lv){
  const n = lvN(lv), kind = n === 0 ? pick(["centre", "spread"]) : n >= 3 ? pick(["both", "both", "spread"]) : pick(["centre", "spread", "both"]), q = wcMk("makePair", kind, null, n < 2 ? "dot" : pick(["dot", "stem"])), R = ENG.wc.derive(q), c = R.c, N = R.names, [P, Q] = R.P, good = R.args.filter(x => x[1] === 1).map(x => x[0]);
  const nmT = i => c.id === "ride" ? `the ${lc1K(N[i])}` : N[i];
  const Rs = shuffle([[cap(c.gw), "g"], [cap(c.sw), "s"], ["It has the best single result", "b"]]), okP = (i, r) => r === "g" ? good.includes(`${N[i]}, because ${c.gw}`) : r === "s" ? good.includes(`${N[i]}, because ${c.sw}`) : false;
  const A = N.map((nm, i) => opt(nm, ["g", "s"].some(r => okP(i, r)), kind === "centre" ? `They vary by about the same amount, so look at the medians: ${V(P.med)} and ${V(Q.med)}.` : `The medians are about the same, so look at the ranges: ${V(P.range)} and ${V(Q.range)}.`));
  const wrongR = (i, r) => r === "b" ? "One result doesn’t tell us what usually happens." : r === "g" ? `The medians are ${V(P.med)} and ${V(Q.med)}, so that isn’t true of ${nmT(i)}.` : `The ranges are ${V(P.range)} and ${V(Q.range)}, so that isn’t true of ${nmT(i)}.`;
  return item("wc-pick", `${c.need}${n <= 1 ? pairH(R) : ""}`, twoS(A, i => ({ ask:"Why?", opts:Rs.map(([h, r]) => opt(h, okP(i, r), wrongR(i, r))) }), () => `${kind === "both" ? `There are two good arguments: ${good.map(g => g.replace(/^(.*?), because/, "<b>$1</b>, because")).join("; or ")}. It depends on what matters more.` : `${good[0].replace(/^(.*?), because/, "<b>$1</b>, because")}. ${kind === "centre" ? `The spreads are about the same (${V(P.range)} and ${V(Q.range)}), so the centre decides it.` : `The centres are about the same (${V(P.med)} and ${V(Q.med)}), so the spread decides it.`}`}`, { row:true, mustMatch:true }),
    { pic:wcPic(q), m0:wcEx("makePair", kind, SC.pair, q.ctx, q.disp), m1:wcOwn(q, SC.pair.concat("say")), key:"cp" + q.ctx + kind, wide:true, sideBy:true });
}

/* ---------- census or sample ---------- */
const RSN = [["The group is small, so it is easy to ask everyone", "small"], ["Every single answer matters, so nobody can be left out", "every"], ["The group is far too big to reach everyone", "big"], ["Testing uses things up, so there would be none left", "used"]];
const csK = t => /batteries|bottles/.test(t) ? "used" : /Sydney|fish/.test(t) ? "big" : /allergy/.test(t) ? "every" : /pizzas/.test(t) ? "small" : /seats/.test(t) ? "every" : "small";
const mSch = no => { const q = wcMk("makeSchool", null, x => x.ctx !== no); return model("wc", q, SC.sch, { view:"A made-up school" }); };
function cCs(lv, w){
  const n = lvN(lv), id = (w || (n === 0 ? "id" : "use")) === "id", E0 = ENG.wc, B = id ? E0.CSI.filter(x => !/\?$/.test(x.t)) : E0.CS, r = Math.random() < .5 ? 2 : 1, cen = shuffle(B.filter(x => x.a === "census")).slice(0, r), sam = shuffle(B.filter(x => x.a === "sample")).slice(0, 4 - r), L = shuffle(cen.concat(sam)).slice(0, 4);
  return item("wc-cs", id ? "Is each one a census or a sample?" : "Would you use a census or a sample for each of these?", cfS(L.map(x => ({ h:x.t, a:x.a, x })), [["census", "Census"], ["sample", "Sample"]], () => L.map(x => `<span class="sL"><b>${cap(x.a)}</b>: ${x.why}</span>`).join(""), { nudge:id ? "Who do they want to know about? Was everyone in that group asked?" : "How big is the group? Does every answer matter? Does testing use things up?" }), { m0:mSch(), m1:mSch(), key:"cu" + (id ? "i" : "u"), wide:true });
}
function cCsWhy(lv){
  const x = pick(ENG.wc.CS), k = csK(x.t), Rs = shuffle(RSN.filter(r => k === "small" || k === "every" ? r[1] !== (k === "small" ? "every" : "small") : true));
  return item("wc-cswhy", `We want to know: <b>${x.t}</b> Would you use a census or a sample?`, twoS([opt("Census", x.a === "census", x.why), opt("Sample", x.a === "sample", x.why)], i => ({ ask:"Why?", opts:Rs.map(([h, r]) => opt(h, r === k && (i === 0) === (x.a === "census"), "That is a good reason for something else, but it doesn’t fit this one.")) }), () => x.why, { row:true }), { m0:mSch(), m1:mSch(), key:"cq" + x.t });
}
/* the population and the sample */
const POPB = [
  ["A council wants to know what the people in a town think of a new park. It asks 200 of the 9000 people who live there.", "All 9000 people in the town", "The 200 people who were asked", "The new park", "The park is what they are asked about."],
  ["A scientist wants to know about the frogs in a swamp. She catches and measures 30 of them.", "All the frogs in the swamp", "The 30 frogs she measured", "The lengths of the frogs", "The lengths are the data."],
  ["A school has 600 students. The canteen asks 50 of them what they like to eat.", "All 600 students at the school", "The 50 students who were asked", "The food they like", "The food is what they are asked about."],
  ["A factory makes 5000 torches in a week. It tests 20 of them to see how long they run.", "All 5000 torches made that week", "The 20 torches that were tested", "The hours they ran", "The hours are the data."],
  ["A farmer wants to know how big his apples are. He picks 40 apples from the orchard and weighs them.", "All the apples in the orchard", "The 40 apples he weighed", "The weights of the apples", "The weights are the data."]
];
function cPop(lv){
  const x = pick(POPB), rows = shuffle([{ h:x[1], a:"p" }, { h:x[2], a:"s" }, { h:x[3], a:"d" }]);
  return item("wc-pop", `${x[0]} Which is the population, and which is the sample?`, cfS(rows, [["p", "Population"], ["s", "Sample"], ["d", "Neither"]], () => `The population is the whole group we want to know about: ${lc1K(x[1])}. The sample is the part that was asked or measured: ${lc1K(x[2])}. ${x[4]}`, { nudge:"The population is the whole group they want to know about." }), { m0:mSch(), m1:mSch(), key:"co" + x[1], wide:true });
}
/* an estimate for the whole group */
function cEst(lv){
  const n = lvN(lv), q = wcMk("makeReport", "cat", x => { const R = ENG.wc.derive(x); return R.samp && (n > 1 || R.k <= 12); }), R = ENG.wc.derive(q), c = R.c, o = R.f.map((x, i) => i).sort((a, b) => R.f[b] - R.f[a]), i = n === 0 ? o[0] : pick(o.slice(0, 3)), f = R.f[i], nm = c.cats[i].toLowerCase(), ans = f * R.k;
  return item("wc-est", `${R.n} of the ${V(R.N)} students in a school were picked at random and asked: “${c.title}” How many of the <b>whole school</b> would you expect to choose ${nm}?`, numS([{ lab:"About", unit:"students", ans, slips:slipsOf([[f, `That is how many chose ${nm} in the sample. The school is ${V(R.N)} ÷ ${R.n} = ${V(R.k)} times as big.`], [R.N / 4, "They were not all chosen equally often. Use the graph."], [r10(R.N / f), `The school is ${V(R.k)} times as big as the sample, so multiply ${f} by ${V(R.k)}.`], [R.N - R.n + f, "The rest of the school wouldn’t all choose the same thing."]]) }],
    () => `The school is ${V(R.N)} ÷ ${R.n} = ${V(R.k)} times as big as the sample, and ${f} × ${V(R.k)} = ${V(ans)}. It is only an estimate: a different sample would give a slightly different answer.`), { pic:wcPic(q), m0:wcEx("makeReport", "cat", SC.rep, q.ctx, null, x => ENG.wc.derive(x).st.some(s => /good estimate/.test(s.t))), m1:wcOwn(q, ["data"]), key:"ce" + q.ctx, calc:n > 1 });
}
/* one of these samples was not picked fairly */
function cBias(lv){
  const n = lvN(lv), q = wcMk("makeSchool", null, x => { const R = ENG.wc.derive(x), S = [0, 1, 2].map(k => ENG.wc.smMean(R, k)); return S.every(m => Math.abs(m - R.mean) <= R.tol + 1e-9) && new Set(S).size === 3; }), R = ENG.wc.derive(q), c = R.c, at = rnd(0, 3), S3 = [0, 1, 2].map(k => ENG.wc.smMean(R, k)); S3.splice(at, 0, R.gm); const L = "ABCD", dir = R.gm > R.mean ? "higher" : "lower";
  const Rs = shuffle([[`They are not a fair mix: ${lc1K(c.who)}`, 1], ["Ten people are never enough for a sample", "The other three samples are also ten people, and they are close."], ["The mean of a sample is always exactly the true mean", "The other three aren’t exact either. They are close."]]);
  return item("wc-bias", `${c.title}, at a made-up school of 120. The true mean is <b>${nsV(R.mean)}</b>. Four samples of 10 were taken. Three were picked at random. One was ${c.id === "far" ? c.grp : `just ${c.grp}`}. Which one?<div class="tabW"><table class="dTab"><tr><th>Sample</th>${[...L].map(x => `<td><b>${x}</b></td>`).join("")}</tr><tr><th>Mean</th>${S3.map(m => `<td class="v">${m.toFixed(1)}</td>`).join("")}</tr></table></div>`, twoS(S3.map((m, i) => opt(L[i], i === at, `Its mean, ${m.toFixed(1)}, is close to the true mean.`)), () => ({ ask:"Why is its mean so far out?", opts:Rs.map(([h, w]) => opt(h, w === 1, w === 1 ? "" : w)) }), () => `The mean of sample ${L[at]} is much ${dir} than the true mean. ${c.who} A sample has to be picked fairly, so that everyone has the same chance.`, { row:true }), { m0:mSch(q.ctx), m1:model("wc", q, SC.sch, { view:"This school" }), key:"cb" + q.ctx });
}
/* what can a sample tell us? */
function cSmp(lv){
  const q = wcMk("makeSchool", null, x => { const R = ENG.wc.derive(x), G = ENG.wc.smStats(R, 20); return G.near >= 13 && G.lo < R.mean && G.hi > R.mean; }), R = ENG.wc.derive(q), G = ENG.wc.smStats(R, 20), c = R.c;
  return item("wc-smp", `${c.title}, at a made-up school of 120. The class took 20 samples of 10 and marked the mean of each one. What do they show?`, mcS([opt("Most samples give a good estimate of the true mean, but not the exact answer", true), opt("The samples are wrong, because they are not all the same", false, "Different people are picked each time, so the means move about. That is not a mistake."), opt("A sample tells us nothing about the whole school", false, `${G.near} of the 20 are within ${V(R.tol)} of the true mean. That is a useful estimate.`), opt("Every sample gives the true mean exactly", false, `They go from ${nsV(G.lo)} to ${nsV(G.hi)}, and the true mean is ${nsV(R.mean)}.`)], () => `The means go from ${nsV(G.lo)} to ${nsV(G.hi)}, and ${G.near} of the 20 are within ${V(R.tol)} of the true mean, ${nsV(R.mean)}.`), { pic:wcPic(q, "gather", { H:330, scn:{ skip:["gT", "gS", "ppl"] } }), m0:mSch(q.ctx), m1:model("wc", q, SC.sch, { view:"This school" }), key:"cz" + q.ctx, wide:true, sideBy:true });
}

/* ---------- true, false or can't tell, with the evidence ---------- */
const reportH = R => `<span class="howL">${R.how}</span>`;
function cTfc(lv, v0){
  const n = lvN(lv), kind = n === 0 ? "cat" : pick(["cat", "num"]), q = wcMk("makeReport", kind), R = ENG.wc.derive(q), v = v0 || pick(n === 0 ? ["T", "F", "C"] : ["T", "F", "C", "C"]), s = R.st.find(x => x.a === v), D = ["T", "F", "C"], W = ["True", "False", "Can’t tell"], Rs = shuffle(R.st.map(x => [x.ev, x.a]).concat([["It sounds likely", "x"]]));
  const BA = { T:"The data do show this.", F:"The data show that this isn’t so.", C:"Look at what was asked or measured. Do these data tell us that?" };
  return item("wc-tfc", `${reportH(R)}<span class="claim">${s.t}</span>`, twoS(D.map((d, i) => opt(W[i], d === v, BA[v])), i => ({ ask:"What is the evidence?", opts:Rs.map(([h, a]) => opt(h, a === v && D[i] === v, a === "x" ? "That is a feeling, not evidence. Use the data." : "That is true, but it is about something else.")) }), () => s.ev, { row:true, ev:true }), { pic:wcPic(q), m0:wcEx("makeReport", kind, SC.rep, q.ctx), m1:wcOwn(q, SC.rep), key:"ct" + q.ctx + v, wide:true, sideBy:true });
}
/* the decision, a part at a time */
function cDec(lv){
  const n = lvN(lv), q = wcMk("makeReport", n === 0 ? "cat" : pick(["cat", "num"])), R = ENG.wc.derive(q);
  return item("wc-dec", `${reportH(R)} ${R.need} Build the decision.`, gpS(R.dec.map((d, i) => ({ pre:["We should", "because", "How sure?"][i], opts:d.ord.map(j => opt(d.L[j][0], d.L[j][1] === 1, d.L[j][1] === 1 ? "" : d.L[j][1])) })), () => ENG.wc.decT(R, [0, 0, 0]), { stack:true }), { pic:wcPic(q), m0:wcEx("makeReport", q.kind, SC.rep.concat("dec"), q.ctx), m1:wcOwn(q, SC.rep.concat("dec")), key:"cd" + q.ctx, wide:true, sideBy:true });
}
