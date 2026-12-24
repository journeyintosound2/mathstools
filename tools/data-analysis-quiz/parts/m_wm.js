/* =====================================================================
   WHAT MOVES?   the tool: ENG.wm
   Outliers, clusters and gaps, and what they do to the mean, median, mode
   and range. Before checking, the model is this question's own data
   before anything changes, or a worked example with other data.
   ===================================================================== */
const wmMk = (f, kind, ok) => trying(() => ENG.wm[f](kind), ok, 200) || ENG.wm[f](kind);
const wmEx = (f, kind, only, no, ok) => model("wm", wmMk(f, kind, x => x.ctx !== no && (!ok || ok(x))), only, { view:"Worked example", ex:true });
const wmOwn = (q, only, o) => model("wm", q, only, Object.assign({ view:"This question" }, o || {}));
/* the title is in the question, so the picture is only the ruler and its dots */
const wmPic = (q, at, o) => ePic("wm", q, null, at || "data", Object.assign({ stepId:at || "data", W:PH() ? 380 : 440, H:240, u:PH() ? 12.5 : 14, pad:5, scn:{ skip:["gT", "gS"] } }, o || {}));
const SM = { see:["data", "clus", "gap", "out"], why:["data", "clus", "gap", "out", "why"], fin:["data", "clus", "gap", "out", "why", "do"], grp:["data", "before", "join", "mean", "med", "rest", "both"], far:["data", "before", "join", "mean", "med", "rest", "both"], use:["data", "look", "say"] };
const UDS = [["up", "▲ Up"], ["same", "Same"], ["down", "▼ Down"]];
const wmVals = L => sortA(L).map(V).join(", ");

/* ---------- what stands out: tap it ---------- */
function mSee(lv, w){
  const n = lvN(lv); w = w || pick(n === 0 ? ["out", "gap"] : ["out", "gap", "gap2"]);
  const q = w === "gap2" ? wmMk("makeSee", "two") : wmMk("makeSee", "out"), R = ENG.wm.derive(q), D = [...new Set(R.s)];
  if(w === "out"){
    const labs = D.map(V), right = [D.indexOf(R.out)], over = E1 => { const g = E1.G.bg, H = Math.max(...[...stackOf(R.v).values()]) * 2.1 * g.r + 14; return tapSVG(D.map((x, i) => ({ id:i, x:g.X(x) - Math.max(g.slot / 2, 9), y:g.y0 - H, w:Math.max(g.slot, 18), h:H + g.ph })), [], null, labs); };
    return item("wm-see", `${R.title}. Tap the value that looks like an <b>outlier</b>.`, Object.assign(tapS(right, () => `${ENG.wm.uv(R.c, R.out)} is ${V(R.away)} away from the next value. All the others are close together, from ${V(R.grp[0].lo)} to ${V(R.grp[0].hi)}.`), { bad:a => `${labs[a[0]]} has other values close to it. An outlier is far from all the rest.` }), { pic:wmPic(q, "data", { over }), tapN:D.length, labs, m0:wmEx("makeSee", "out", SM.see, q.ctx), m1:wmOwn(q, SM.fin), key:"ms" + q.ctx });
  }
  /* the whole line, a part at a time: each run of values, and each space with no values in it */
  const P = []; let run = [D[0], D[0]]; D.slice(1).forEach((x, k) => { if(x - D[k] > R.st + 1e-9){ P.push({ a:run[0], b:run[1], in:true }, { a:D[k], b:x }); run = [x, x]; } else run[1] = x; }); P.push({ a:run[0], b:run[1], in:true });
  const labs = P.map(p => p.a === p.b ? V(p.a) : `${V(p.a)} to ${V(p.b)}`), right = [P.findIndex(p => !p.in && p.a === R.gap.a && p.b === R.gap.b)];
  const over = E1 => { const g = E1.G.bg, H = Math.max(...[...stackOf(R.v).values()]) * 2.1 * g.r + 14; return tapSVG(P.map((p, i) => { const x0 = g.X(p.a) + (p.in ? -1 : 1) * g.r, x1 = g.X(p.b) + (p.in ? 1 : -1) * g.r; return { id:i, x:x0, y:g.y0 - H, w:x1 - x0, h:H }; }), [], null, labs); };
  return item("wm-see", `${R.title}. Tap the biggest <b>gap</b>.`, Object.assign(tapS(right, () => `There are no values between ${V(R.gap.a)} and ${V(R.gap.b)}. ${R.grp.length > 1 ? "That leaves two clusters, with a gap between them." : `The values from ${V(R.grp[0].lo)} to ${V(R.grp[0].hi)} are close together: that is a cluster.`}`), { bad:a => P[a[0]].in ? "There are values there. A gap is a part of the line with no values in it." : `There is a space from ${labs[a[0]]}, but there is a bigger one.` }), { pic:wmPic(q, "data", { over }), tapN:P.length, labs, m0:wmEx("makeSee", R.grp.length > 1 ? "two" : "out", ["data", "clus", "gap"], q.ctx), m1:wmOwn(q, ["data", "clus", "gap"]), key:"mg" + q.ctx });
}
/* cluster, gap, outlier: which is which */
function mName(lv){
  const q = wmMk("makeSee", "out"), R = ENG.wm.derive(q), g = R.grp[0], rows = shuffle([{ h:`${V(g.lo)} to ${V(g.hi)}, where there are ${g.n} values`, a:"c" }, { h:`${V(R.gap.a)} to ${V(R.gap.b)}, where there are no values`, a:"g" }, { h:`${V(R.out)}, on its own`, a:"o" }]);
  return item("wm-name", `${R.title}. What do we call each part of these data?`, cfS(rows, [["c", "Cluster"], ["g", "Gap"], ["o", "Outlier"]], () => "A cluster is a group of values close together. A gap is a part with no values in it. An outlier is a value far from all the others.", { nudge:"Each word is used once." }), { pic:wmPic(q), m0:wmEx("makeSee", "out", SM.see, q.ctx), m1:wmOwn(q, SM.see), key:"mn" + q.ctx, wide:true });
}
/* is there an outlier? with the reason */
function mIs(lv){
  const kind = pick(["out", "two", "two", "plain"]), q = wmMk("makeSee", kind), R = ENG.wm.derive(q), is = kind === "out";
  const Rs = shuffle([["One value is far from all the others", "out"], ["There are two groups, and every value has others close to it", "two"], ["All the values are close together, with no big gap", "plain"]]);
  const A = [opt("Yes", is, "Look at the values around it. Is any one value on its own, far from all the rest?"), opt("No", !is, `Look at ${R.out == null ? "" : V(R.out)}. It is a long way from every other value.`)];
  return item("wm-is", `${R.title}. Is there an outlier?`, twoS(A, () => ({ ask:"How do you know?", opts:Rs.map(([h, k]) => opt(h, k === kind, { out:"No value is on its own like that here.", two:"Look at the whole line. Are there two groups?", plain:"Look for a big part of the line with no values in it." }[k])) }), () => kind === "out" ? `${ENG.wm.uv(R.c, R.out)} is on its own, ${V(R.away)} away from the next value.` : kind === "two" ? `One group goes from ${V(R.grp[0].lo)} to ${V(R.grp[0].hi)}, and the other from ${V(R.grp[1].lo)} to ${V(R.grp[1].hi)}. No value is on its own, so there is no outlier.` : `The values go from ${V(R.lo)} to ${V(R.hi)}, and each one has others close to it.`, { row:true }), { pic:wmPic(q), m0:wmEx("makeSee", kind === "out" ? "two" : "out", ["data", "clus", "gap", "out"], q.ctx), m1:wmOwn(q, ["data", "clus", "none", "gap", "out", "why"]), key:"mi" + q.ctx, wide:true });
}
/* a reason that fits */
function mWhy(lv){
  const n = lvN(lv), q = wmMk("makeSee", n === 0 ? "out" : pick(["out", "two"])), R = ENG.wm.derive(q);
  return item("wm-why", `${R.title}. ${R.out != null ? `Most of the values are from ${V(R.grp[0].lo)} to ${V(R.grp[0].hi)}, but one is ${ENG.wm.uv(R.c, R.out)}. Which reason could explain that?` : "The values are in two groups, with a big gap between them. Which reason could explain that?"}`, mcS(R.why.map(([h, w]) => opt(h, w === 1, w === 1 ? "" : w)), () => `It is only an idea until we check. ${R.out != null ? R.ev : ""}`),
    { pic:wmPic(q), m0:wmEx("makeSee", q.kind, SM.see, q.ctx), m1:wmOwn(q, SM.why), key:"my" + q.ctx });
}
/* keep it, fix it or take it out: and why */
const DOA = { keep:["Keep it", "It is a real value, even though it is far from the rest"], fix:["Fix it", "It is a mistake, and we know the right value"], drop:["Take it out, and say so", "It doesn’t belong to the group we are asking about"] };
function mDo(lv){
  const n = lvN(lv), q = wmMk("makeSee", "out"), R = ENG.wm.derive(q), c = R.c, a = c.act, K = ["keep", "fix", "drop"], Rs = shuffle(K.map(k => [DOA[k][1], k]).concat(n >= 1 ? [["It changes the mean too much", "x"]] : []));
  const BADA = { keep:() => a === "fix" ? "We checked, and it isn’t the real value." : `We checked: ${c.doT}`, fix:() => a === "keep" ? "There is nothing to fix. We checked, and the value is right." : "There is no right value to put in its place.", drop:() => a === "keep" ? "It is real, and it belongs in these data. Being far from the rest is not a reason to take a value out." : "We know what it should be, so we can fix it and keep the value." };
  return item("wm-do", `${R.title}. One value, ${V(R.out)}, is far from the rest. ${R.ev} What should we do with it?`, twoS(K.map(k => opt(DOA[k][0], k === a, k === a ? "" : BADA[k]())), i => ({ ask:"Why?", opts:Rs.map(([h, k]) => opt(h, k === K[i], k === "x" ? "That is not a reason. If a value is real, we keep it, whatever it does to the mean." : "That reason goes with a different choice.")) }), () => `${a === "keep" ? "Some values really are far from the rest. We keep it, and we tell people it is there." : a === "fix" ? `The right value is ${V(R.fixV)}, so we put that in.` : `${c.doT} We say that we took it out, and why.`}`, { row:true }), { pic:wmPic(q), m0:wmEx("makeSee", "out", SM.fin, q.ctx, x => ENG.wm.derive(x).c.act !== a), m1:wmOwn(q, SM.fin), key:"mo" + q.ctx, wide:true });
}

/* ---------- up, down or the same ---------- */
function mMove(lv, w){
  const n = lvN(lv); w = w || (n <= 1 ? "far" : pick(["grp", "grp", "far"]));
  const kind = w === "far" ? pick(["high", "high", "low"]) : pick(n >= 3 ? ["remHi", "remLo", "addLo", "remLo"] : ["addHi", "addLo", "remHi"]), q = wmMk(w === "far" ? "makeFar" : "makeGroup", kind, x => { const M = ENG.wm.derive(x).M; return M.mode.d !== "chg"; }), R = ENG.wm.derive(q), M = R.M, ks = n === 0 ? ["mean", "mode", "range"] : ["mean", "med", "mode", "range"];
  const WHY = { mean:`The mean goes ${M.mean.d}, from ${nsV(M.mean.a)} to ${nsV(M.mean.b)}.`, med:M.med.d === "same" ? `The median is still ${V(M.med.b)}: the values in the middle are equal.` : `The median goes ${M.med.d}, from ${V(M.med.a)} to ${V(M.med.b)}.`, mode:M.mode.d === "same" ? `${V(M.mode.b[0])} still turns up the most, so the mode is the same.` : `Now ${V(M.mode.b[0])} turns up the most, so the mode goes ${M.mode.d}.`, range:M.range.d === "same" ? "The two ends haven’t moved, so the range is the same." : `The range goes ${M.range.d}, from ${V(M.range.a)} to ${V(M.range.b)}.` };
  const ex = w === "far" ? "" : ` ${cap(R.joins ? "They are" : "They were")} ${andN(R.ch)}.`;
  return item("wm-move", `${R.title}. ${R.story}${ex} What happens to each measure?`, cfS(ks.map(k => ({ h:cap(MNAME[k]), a:M[k].d })), UDS, () => ks.map(k => WHY[k]).join(" "), { nudge:w === "far" ? "The mean uses every value, the median uses the middle, the mode uses the tallest stack, and the range uses the two ends." : "Find the new middle by counting in from the end.", arrows:true }),
    { pic:wmPic(q), m0:n <= 1 ? wmEx("makeFar", kind, SM.far, q.ctx) : wmEx("makeGroup", /^rem/.test(kind) ? "addHi" : pick(["remHi", "addHi"]), SM.grp, q.ctx), m1:wmOwn(q, w === "far" ? SM.far : SM.grp), key:"mm" + kind + q.ctx });
}
/* which will move further, and why */
function mPull(lv){
  const q = wmMk("makeFar", pick(["high", "low"]), x => { const M = ENG.wm.derive(x).M; return M.mean.by > M.med.by + .3; }), R = ENG.wm.derive(q), M = R.M, Rs = shuffle([["It uses the size of every value, so one far value pulls it", "mean"], ["It only depends on which value is in the middle", "med"], ["It uses only the highest and lowest values", "x"]]);
  return item("wm-pull", `${R.title}. ${R.story} Which will move further, the mean or the median?`, twoS([opt("The mean", true), opt("The median", false, `The new value adds one more to the line, so the middle moves only half a place along.`)], i => ({ ask:"Why?", opts:Rs.map(([h, k]) => opt(h, k === (i ? "med" : "mean"), k === "x" ? ISA_R : "That is true of the other one.")) }), () => `The mean goes from ${nsV(M.mean.a)} to ${nsV(M.mean.b)}. The median ${M.med.d === "same" ? `is still ${V(M.med.b)}` : `goes from ${V(M.med.a)} to ${V(M.med.b)}`}. One value far from the rest pulls the mean, but usually moves the median only a little.`, { row:true }),
    { pic:wmPic(q), m0:wmEx("makeFar", q.kind, SM.far, q.ctx), m1:wmOwn(q, SM.far), key:"mp" + q.ctx, wide:true });
}
const ISA_R = "That is how the range works.";
/* what if it were even further away? */
function mMore(lv){
  const q = wmMk("makeFar", pick(["high", "low"])), R = ENG.wm.derive(q), M = R.M2, L = [["Only the mean and the range", true], ["All four of them", false, "The median depends on the order, and the mode depends on which value turns up the most. Neither of those has changed."], ["Only the median", false, "The new value is still at the end of the line, so the middle is in the same place."], ["None of them", false, `The total is ${R.high ? "bigger" : "smaller"}, so the mean has to move.`]];
  return item("wm-more", `${R.title}. ${R.story} What if that value were ${V(R.far2)}, not ${V(R.far)}? Which measures would be different?`, mcS(L.map(x => opt(...x)), () => `The mean goes from ${nsV(M.mean.a)} to ${nsV(M.mean.b)}, and the range from ${V(M.range.a)} to ${V(M.range.b)}. The order hasn’t changed, so the median is still ${V(M.med.b)}.`), { pic:wmPic(q, "both"), m0:wmEx("makeFar", q.kind, SM.far.concat("more"), q.ctx), m1:wmOwn(q, ["both", "more"]), key:"mr" + q.ctx, wide:true, sideBy:true });
}

/* ---------- the new measures ---------- */
function mNew(lv){
  const n = lvN(lv), w = n <= 1 ? "far" : n === 2 ? pick(["far", "grp"]) : "grp", kind = w === "far" ? pick(["high", "low"]) : pick(n >= 3 ? ["remHi", "remLo"] : ["addHi", "addLo"]), q = wmMk(w === "far" ? "makeFar" : "makeGroup", kind, x => n > 1 || x.v.length === 9), R = ENG.wm.derive(q), M = R.M, A = R.A, B = R.B, un = unitP(R.c), ks = n === 0 ? ["range", "med"] : n === 1 ? ["mean", "range"] : ["mean", "med", "range"];
  const SL = { mean:[[B.mean, "That is the mean before the change."], [rd1(A.sum / B.n), `There are ${A.n} values now, not ${B.n}.`], [A.med, ISA.med], [R.far == null ? null : r10((B.mean + R.far) / 2), "Add every value again, or start from the old total. Don’t go halfway between the old mean and the new value."]], med:[[B.med, `That is the median before the change. Now there are ${A.n} values.`], [A.mean, ISA.mean]], range:[[B.range, "That is the range before the change. Look at the two ends again."], [A.hi, "That is the highest value. Take away the lowest."]] };
  return item("wm-new", `${R.title}: ${wmVals(R.v)}.<br>${R.story}${w === "far" ? "" : ` ${R.joins ? "They are" : "They were"} ${andN(R.ch)}.`}${ks.includes("mean") ? ` Before, the ${B.n} values added to ${V(B.sum)}.` : ""} What ${ks.length === 1 ? "is the new measure" : "are the new measures"}?`, numS(ks.map(k => ({ lab:`New ${MNAME[k]}`, unit:un, ans:A[k], slips:slipsOf(SL[k]) })), () => ks.map(k => k === "mean" ? `Mean: ${V(B.sum)} ${R.joins ? "+" : MINUS} ${R.ch ? (R.ch.length > 1 ? `(${R.ch.map(V).join(" + ")})` : V(R.ch[0])) : V(R.far)} = ${V(A.sum)}, and ${V(A.sum)} ÷ ${A.n} = ${V(A.mean)}.` : k === "med" ? `Median: there are ${A.n} values now, so the middle is ${A.n % 2 ? `the ${ordK((A.n + 1) / 2)}` : `halfway between the ${ordK(A.n / 2)} and the ${ordK(A.n / 2 + 1)}`}: ${V(A.med)}.` : `Range: ${V(A.hi)} ${MINUS} ${V(A.lo)} = ${V(A.range)}.`).join(" ")),
    { m0:wmEx(w === "far" ? "makeFar" : "makeGroup", kind, ["before", "join", "mean", "med", "rest"], q.ctx), m1:wmOwn(q, w === "far" ? SM.far : SM.grp), key:"mw" + q.ctx, calc:n > 1 });
}
const unitP = c => c.pre ? "" : c.u || "";

/* ---------- which measure would you use, and why ---------- */
function mUse(lv){
  const n = lvN(lv), kind = pick([["cat", "most", "far"], ["far", "most", "cat", "far"], ["far", "total", "most", "bal"], ["total", "far", "bal", "most"]][n]), q = wmMk("makeUse", kind), R = ENG.wm.derive(q), c = R.c, K = ["mean", "med", "mode"], G = R.args.map(([h, ok, k]) => ({ k, r:cap(h.slice(h.indexOf("because ") + 8)), ok:ok === 1, w:ok === 1 ? "" : ok })), Rs = shuffle(G.map(g => g));
  const nums = R.cats ? "" : `<span class="mbar">mean <b>${ENG.wm.uv(c, R.mean)}</b></span><span class="mbar md">median <b>${ENG.wm.uv(c, R.med)}</b></span><span class="mbar mo">mode <b>${ENG.wm.uv(c, R.modes[0])}</b></span>`;
  return item("wm-use", `${R.title}. ${R.need} Which measure would you use?${n <= 1 && nums ? `<span class="mbars">${nums}</span>` : ""}`, twoS(K.map(k => { const g = G.find(x => x.k === k); return opt(`The ${MNAME[k]}`, g.ok, g.w); }), i => ({ ask:"Why?", opts:Rs.map(g => opt(g.r, g.k === K[i], "That is a reason for a different measure.")) }), () => ENG.wm.sayT(R), { row:true }), { pic:wmPic(q), m0:wmEx("makeUse", kind === "bal" ? "far" : kind, SM.use, q.ctx), m1:wmOwn(q, SM.use), key:"mu" + q.ctx, wide:true });
}

/* ---------- add a value, and move only what you are asked to ---------- */
const GOL = {
  mUp:["The mean goes up", M => M.mean.d === "up", (M, s) => `Yours ${M.mean.d === "same" ? "leaves the mean where it was" : "moves the mean down"}. Only values above ${nsV(M.mean.a)} pull it up.`],
  mDn:["The mean goes down", M => M.mean.d === "down", (M, s) => `Yours ${M.mean.d === "same" ? "leaves the mean where it was" : "moves the mean up"}. Only values below ${nsV(M.mean.a)} pull it down.`],
  mEq:["The mean stays the same", M => M.mean.d === "same", M => `The mean was ${nsV(M.mean.a)} and now it is ${nsV(M.mean.b)}. What you add has to balance at ${nsV(M.mean.a)}.`],
  rUp:["The range gets bigger", M => M.range.d === "up", M => `The range is still ${V(M.range.b)}. It changes only when an end moves.`],
  rEq:["The range stays the same", M => M.range.d === "same", M => `The range was ${V(M.range.a)} and now it is ${V(M.range.b)}. Stay between the two ends.`],
  dEq:["The median stays the same", M => M.med.d === "same", M => `The median was ${V(M.med.a)} and now it is ${V(M.med.b)}. Count in from the end again, with yours in the line.`],
  dUp:["The median goes up", M => M.med.d === "up", M => `The median was ${V(M.med.a)} and now it is ${V(M.med.b)}. It goes up when more values join above it.`]
};
const ft = (w, m) => m.d === "same" ? `the ${w} stays at ${nsV(m.b)}` : `the ${w} goes from ${nsV(m.a)} to ${nsV(m.b)}`;
function mAdd(lv){
  const n = lvN(lv), sets = [[["mUp"], ["rUp"], ["mDn"]], [["mUp", "rEq"], ["mDn", "rEq"], ["rUp", "mUp"]], [["mUp", "dEq"], ["dUp", "rEq"], ["mEq"]], [["mUp", "dEq", "rEq"], ["mEq", "rUp"], ["mDn", "dEq"], ["dUp", "rEq", "mUp"]]][n], G = pick(sets), max = n === 0 ? 1 : 2, two = G.includes("mEq");
  const q = trying(() => { const x = ENG.wm.makeFar("high"); return x; }, x => { const s = statsOf(x.v); return Number.isInteger(s.mean) || !two; }, 300), v = q.v, B = statsOf(v), lo = Math.max(0, B.lo - 3), hi = B.hi + 4, R0 = ENG.wm.derive(q), mv = L => ENG.wm.moves(B, statsOf(v.concat(L))), fits = L => G.every(k => GOL[k][1](mv(L))) && (!two || L.length === 2);
  const xs = Array.from({ length:hi - lo + 1 }, (_, i) => lo + i), S1 = two ? [] : xs.filter(x => fits([x])).map(x => [x]), S2 = max > 1 ? [].concat(...xs.map((x, i) => xs.slice(i).filter(y => fits([x, y])).map(y => [x, y]))) : [], all = S1.concat(S2); if(!all.length || (S1.length === xs.length)) return null; const sol = pick(S1.length ? S1 : S2);
  const cl = G.map(k => ({ t:GOL[k][0], ok:a => GOL[k][1](mv(a)), fix:a => GOL[k][2](mv(a), a) })), d = { k:"bd", lo, hi, fixed:v, max, n:two ? 2 : 0, x:R0.c.title, clues:cl, sol }, M = mv(sol);
  return item("wm-add", `${two ? "Add two values" : max > 1 ? "Add one or two values" : "Add one value"} so that:`, dzS(d, () => `Adding ${andN(sol)} works: ${ft("mean", M.mean)}, ${ft("median", M.med)} and ${ft("range", M.range)}.${all.length > 1 ? " There are other ways." : ""}`), { m0:wmOwn(q, ["data", "before"], { view:"Before you add" }), m1:wmOwn(q, ["data", "before"], { view:"Before you add" }), key:"ma" + G.join(), wide:true, clued:true });
}

/* ---------- before and after: what happened? ---------- */
function mBack(lv){
  const w = pick(["far", "far", "grp"]), kind = w === "far" ? pick(["high", "low"]) : pick(["remHi", "remLo"]), q = wmMk(w === "far" ? "makeFar" : "makeGroup", kind, x => { const M = ENG.wm.derive(x).M; return M.range.d !== "same" && M.range.by >= 1; }), R = ENG.wm.derive(q), M = R.M, B = R.B, A = R.A, hi = R.high;
  const T = { hi:"One value far above the rest joined", lo:"One value far below the rest joined", mid:"One value in the middle joined", rHi:"The highest values left", rLo:"The lowest values left" }, right = w === "far" ? (hi ? "hi" : "lo") : kind === "remHi" ? "rHi" : "rLo";
  const BAD = { hi:`A value far above would pull the mean up${M.range.d === "down" ? " and make the range bigger" : ""}.`, lo:`A value far below would pull the mean down${M.range.d === "down" ? " and make the range bigger" : ""}.`, mid:"A value in the middle wouldn’t change the range.", rHi:"If the highest values left, the mean would go down and the range would get smaller.", rLo:"If the lowest values left, the mean would go up and the range would get smaller." };
  const opp = { hi:["lo", "mid", "rLo"], lo:["hi", "mid", "rHi"], rHi:["rLo", "hi", "mid"], rLo:["rHi", "lo", "mid"] }[right];
  const row = (h, f) => `<tr><th>${h}</th>${["mean", "med", "range"].map(k => `<td class="v">${nsV(f[k])}</td>`).join("")}</tr>`;
  return item("wm-back", `${R.title}. The data changed. Here are three measures before and after. What happened?<div class="tabW"><table class="dTab"><tr><th></th><td><b>Mean</b></td><td><b>Median</b></td><td><b>Range</b></td></tr>${row("Before", B)}${row("After", A)}</table></div>`, mcS([opt(T[right], true)].concat(opp.map(k => opt(T[k], false, BAD[k]))), () => `The mean went ${M.mean.d} and the range ${M.range.d === "up" ? "got bigger" : "got smaller"}. ${w === "far" ? `One value of ${V(R.far)} joined, a long way from the rest.` : `The ${hi ? "highest" : "lowest"} values, ${andN(R.ch)}, left.`}`), { m0:wmEx("makeGroup", "addHi", ["before", "join", "mean", "med", "rest", "both"], q.ctx), m1:wmOwn(q, SM.far), key:"mb" + right });
}
