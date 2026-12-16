
/* =====================================================================
   COMPARING DATASETS (Tool 3: parallel box plots, mean or median, what
   can we say?)
   ===================================================================== */
const cmSet = tab => ({ tab, kind1:"mix", kind2:"mix", kind3:"mix", size:"few", pred:false, shape:true, overlap:true, sent:false, decide:false, msd:false, real:true });
const cmBoxes = (R, o) => PX.boxes(R.G.map((D, i) => ({ name:R.names[i], F:D.F, data:D.a })), Object.assign({ unit:R.u, fine:true, aria:"box plots on one scale" }, o || {}));
const cmDots = R => PX.dots(R.G.map((D, i) => ({ name:R.names[i], data:D.a })), { unit:R.u, aria:"dot plots on one scale" });
const cmIntro = (q, R) => q.groups.some(g => g.length !== q.groups[0].length)
  ? cap(R.c.d) + ` (${R.G.map((D, i) => `${D.n} for ${R.names[i]}`).join(", ")}).`
  : cap(R.c.t(q.groups[0].length, R.g).replace(/\.$/, "")) + ".";
const goodW = c => c.dir === "low" ? c.loA : c.hiA;
const higherW = c => c.hiA;
/* whole-number five numbers, so they can be read off the scale */
const tidyG = R => R.G.every(D => tidyF(D.F));
const POSS = n => n.endsWith("s") ? n + "'" : n + "'s";
function cmTyp(L){
  const q = gen(CM, 1, pick(["centre", "tradeoff"]), (q, R) => R.typ >= 0 && tidyG(R) && R.c.dir, { size:"few" });
  const R = CM.derive(q), c = R.c, N = R.names, t = R.typ;
  return MC({ cat:"cm-typ", eng:"cmp", mq:q, set:cmSet(1), stop:"boxes", maskV:["med0", "med1", "iqr0", "iqr1"],
    q:`${cmIntro(q, R)} ${c.ask}`, pic:cmBoxes(R), opts:[N[t], N[1 - t], "They are about the same"], row:true,
    why:() => `Compare the medians (the lines in the boxes): ${N[0]} ${V(R.G[0].md)}, ${N[1]} ${V(R.G[1].md)}${UNS(R.u)}. Typically, ${POSS(N[t])} ${c.nn} are ${goodW(c)}: <b>${N[t]}</b>.` });
}
function cmCons(L){
  const q = gen(CM, 1, pick(["spread", "tradeoff"]), (q, R) => R.cons >= 0 && R.g === 2 && tidyG(R), { size:"few" });
  const R = CM.derive(q), c = R.c, N = R.names, k = R.cons;
  return MC({ cat:"cm-cons", eng:"cmp", mq:q, set:cmSet(1), stop:"centre", maskV:["iqr0", "iqr1"],
    q:`${cmIntro(q, R)} Which is more consistent?`, pic:cmBoxes(R), opts:[N[k], N[1 - k], "They are equally consistent"], row:true,
    why:() => `Compare the boxes: the IQR is the width of the middle half. ${N[0]}: ${V(R.G[0].iqr)}, ${N[1]}: ${V(R.G[1].iqr)}${UNS(R.u)}. The narrower box is more consistent: <b>${N[k]}</b>.` });
}
function cmRead(L, what){
  const q = gen(CM, 1, what === "iqr" ? pick(["centre", "tradeoff", "spread"]) : pick(["centre", "tradeoff"]), (q, R) => R.g === 2 && tidyG(R) && (what === "iqr" ? R.G[0].iqr !== R.G[1].iqr : Math.abs(R.G[0].md - R.G[1].md) >= 2), { size:"few" });
  const R = CM.derive(q), N = R.names, u = R.u, [A, B] = R.G;
  if(what === "iqr"){ const i = rnd(0, 1), D = R.G[i];
    return ONE({ cat:"cm-read", eng:"cmp", mq:q, set:cmSet(1), stop:"boxes", maskV:["iqr" + i], hideNums:[D.iqr], q:`${cmIntro(q, R)} What is the interquartile range for ${N[i]}?`, pic:cmBoxes(R),
      pre:"IQR = ", ans:D.iqr, unit:u, slips:[{ x:D.rg, msg:"That's the range. The IQR is the width of the box: Q₃ − Q₁." }, { x:R.G[1 - i].iqr, msg:`That's ${POSS(N[1 - i])} IQR. Read ${POSS(N[i])} box.` }].filter(s => Math.abs(s.x - D.iqr) > 1e-9),
      why:() => `${POSS(N[i])} box goes from Q₁ = ${V(D.q1)} to Q₃ = ${V(D.q3)}: IQR = <b>${V(D.iqr)}</b>${UNS(u)}.` }); }
  const d = Math.abs(A.md - B.md);
  return ONE({ cat:"cm-read", eng:"cmp", mq:q, set:cmSet(1), stop:"boxes", maskV:["med0", "med1"], hideNums:[d], q:`${cmIntro(q, R)} How much higher is ${A.md > B.md ? POSS(N[0]) : POSS(N[1])} median than ${A.md > B.md ? POSS(N[1]) : POSS(N[0])}?`, pic:cmBoxes(R),
    ans:d, unit:u, slips:[{ x:Math.abs(A.m - B.m), msg:"Use the medians, the lines inside the boxes." }, { x:Math.abs(A.max - B.max), msg:"That compares the maximums. Use the medians, the lines inside the boxes." }].filter(s => Math.abs(s.x - d) > .05),
    why:() => `The medians are ${V(A.md)} (${N[0]}) and ${V(B.md)} (${N[1]}): ${V(Math.max(A.md, B.md))} − ${V(Math.min(A.md, B.md))} = <b>${V(d)}</b>${UNS(u)}.` });
}
/* where one group's median sits in the other group's box plot: which quarter */
function cmOvl(L){
  const q = gen(CM, 1, pick(["centre", "tradeoff"]), (q, R) => { if(R.g !== 2 || R.typ < 0 || !R.c.dir || !tidyG(R)) return false; const o = R.ovl; if(!o) return false;
    const D = R.G[o.i], v = o.v; return ["min", "q1", "med", "q3", "max"].every(k => Math.abs(D[k] - v) >= .5); }, { size:"few" });
  const R = CM.derive(q), c = R.c, N = R.names, O = R.ovl, D = R.G[O.i], v = O.v, word = O.low ? c.loA : c.hiA;
  const kk = O.sec;
  return MC({ cat:"cm-ovl", eng:"cmp", mq:q, set:cmSet(1), stop:"spread",
    q:`${cmIntro(q, R)} ${POSS(N[O.j])} median is ${V(v)}${UNS(R.u)}. About what percentage of ${POSS(N[O.i])} ${c.nn} were ${word} than ${V(v)}?`, pic:cmBoxes(R),
    opts:PCT, right:kk, keep:true, two:true,
    why:() => `${V(v)} is ${placeWords(D, v)} in ${POSS(N[O.i])} box plot. Each section holds a quarter of the values, so <b>${PCT[kk]}</b> of ${POSS(N[O.i])} ${c.nn} were ${word}. (The dots: ${O.cnt} of ${O.n}.)` });
}
function placeWords(D, v){ return v > D.q3 ? `above Q₃ (${V(D.q3)})` : v > D.med ? `between the median (${V(D.med)}) and Q₃ (${V(D.q3)})` : v > D.q1 ? `between Q₁ (${V(D.q1)}) and the median (${V(D.med)})` : `below Q₁ (${V(D.q1)})`; }
function cmSent(L){
  const q = gen(CM, 1, "tradeoff", (q, R) => R.c.dir && R.typ >= 0 && R.cons >= 0 && R.typ !== R.cons && R.g === 2 && tidyG(R), { size:"few" });
  const R = CM.derive(q), c = R.c, N = R.names, t = R.typ, k = R.cons;
  const S = (a, b) => `Typically, ${POSS(N[a])} ${c.nn} were ${goodW(c)}, but ${N[b]} was more consistent.`;
  return MC({ cat:"cm-sent", eng:"cmp", mq:q, set:cmSet(1), stop:"boxes", maskV:["med0", "med1", "iqr0", "iqr1"],
    q:`${cmIntro(q, R)} Which sentence compares them correctly?`, pic:cmBoxes(R), opts:[S(t, k), S(k, t), `Typically, ${POSS(N[t])} ${c.nn} were ${goodW(c)}, and ${N[t]} was more consistent too.`, `${N[k]} was better, because its box is smaller.`],
    why:() => `The medians: ${N[0]} ${V(R.G[0].md)}, ${N[1]} ${V(R.G[1].md)}, so typically ${POSS(N[t])} ${c.nn} were ${goodW(c)}. The boxes (IQRs): ${N[0]} ${V(R.G[0].iqr)}, ${N[1]} ${V(R.G[1].iqr)}, so ${N[k]} was more consistent. <b>${S(t, k)}</b>` });
}
function cmMeas(L){
  const kind = Math.random() < .6 ? "disagree" : "agree";
  const q = gen(CM, 2, kind, null, { size:"few" }), R = CM.derive(q), c = R.c, N = R.names;
  const right = R.disagree ? `The medians and IQRs: ${N[R.tail]} has a tail` : "The means and standard deviations: both are roughly symmetric";
  const opts = R.disagree ? [right, "The means and standard deviations: they use every value", "The ranges: they show the whole spread", "The maximums"]
    : [right, `The medians and IQRs: ${N[0]} has a tail`, "The ranges: they show the whole spread", "The maximums"];
  return MC({ cat:"cm-meas", eng:"cmp", mq:q, set:cmSet(2), stop:"plots", maskV:["mean0", "mean1", "med0", "med1"],
    q:`${cmIntro(q, R)} Which statistics should be used to compare them?`, pic:cmDots(R), opts, two:true,
    why:() => R.disagree ? `${N[R.tail]} has a few values far out in a tail: they pull its mean (and σ) a long way, but its median stays with the middle values. For skewed data compare the <b>medians and IQRs</b>.`
      : `Both dot plots are roughly symmetric with no far values, so the mean and the median are close together. The <b>means and standard deviations</b> use every value.` });
}
function cmTail(L){
  const q = gen(CM, 2, "disagree", (q, R) => R.tail >= 0, { size:"few" }), R = CM.derive(q), N = R.names, D = R.G[R.tail];
  return MC({ cat:"cm-tail", eng:"cmp", mq:q, set:cmSet(2), stop:"plots", maskV:["mean0", "mean1", "med0", "med1"],
    q:`${cmIntro(q, R)} For ${N[R.tail]}, which is larger: the mean or the median?`, pic:cmDots(R), opts:["The mean", "The median", "They are equal"], keep:true, row:true,
    why:() => `${N[R.tail]} has a tail of ${R.u ? "larger" : "large"} values on the right. They pull the mean towards the tail (mean ≈ ${VD(D.m, 1)}), while the median stays with the middle values (${V(D.md)}): <b>the mean</b> is larger.` });
}
function cmThree(L){
  const what = pick(["med", "iqr"]);
  const q = gen(CM, 1, "three", (q, R) => tidyG(R) && (what === "med" || R.cons >= 0), { size:"few" }), R = CM.derive(q), c = R.c, N = R.names;
  const vals = R.G.map(D => what === "med" ? D.md : D.iqr), top = vals.indexOf(Math.max(...vals));
  const sorted = vals.slice().sort((a, b) => b - a);
  if(sorted[0] - sorted[1] < 1) return cmThree(L);
  return MC({ cat:"cm-three", eng:"cmp", mq:q, set:cmSet(1), stop:"boxes", maskV:["med0", "med1", "med2", "iqr0", "iqr1", "iqr2"],
    q:`${cmIntro(q, R)} Which has the ${what === "med" ? "highest median" : "largest interquartile range (the least consistent)"}?`, pic:cmBoxes(R), opts:N.slice(), right:top, keep:true, row:true,
    why:() => what === "med" ? `The medians: ${N.map((n, i) => `${n} ${V(R.G[i].md)}`).join(", ")}. <b>${N[top]}</b>.` : `The IQRs (the widths of the boxes): ${N.map((n, i) => `${n} ${V(R.G[i].iqr)}`).join(", ")}. <b>${N[top]}</b> has the widest box.` });
}
/* True / False / Can't tell from the box plots (Tool 3's own statements) */
function cmTfc(L, want){
  const q = gen(CM, 3, pick(["clear", "overlap"]), (q, R) => tidyG(R) && R.st.some(s => !want || s.a === want), { size:"few" });
  const R = CM.derive(q), s = pick(R.st.filter(x => !want || x.a === want));
  return TFC({ cat:"cm-tfc", eng:"cmp", mq:q, set:cmSet(3), stop:"plots", a:s.a,
    q:`${cmIntro(q, R)} Using only the box plots: is this statement true, false, or can't you tell?<div class="stmt">${s.s}</div>`, pic:cmBoxes(R),
    why:() => `<b>${{ T:"True", F:"False", C:"Can't tell" }[s.a]}.</b> ${s.why}${s.dots ? ` The dots: ${s.dots}` : ""}` });
}
function cmReal(L){
  const kind = Math.random() < .5 ? "clear" : "overlap";
  const q = gen(CM, 3, kind, (q, R) => tidyG(R), { size:"few" }), R = CM.derive(q), c = R.c, N = R.names, [A, B] = R.G, hi = A.md > B.md ? 0 : 1, lo = 1 - hi;
  const clear = R.real.clear;
  const opts = clear ? [`Yes: ${POSS(N[hi])} median is outside ${POSS(N[lo])} box`, `Not sure: the boxes overlap`, `Yes: ${POSS(N[hi])} maximum is higher`, `No: they have the same number of values`]
    : [`Not sure: each median is inside the other's box`, `Yes: ${POSS(N[hi])} median is higher`, `Yes: ${POSS(N[hi])} maximum is higher`, `No: the medians are different`];
  return MC({ cat:"cm-real", eng:"cmp", mq:q, set:cmSet(3), stop:"plots",
    q:`${cmIntro(q, R)} Is there good evidence that ${POSS(N[hi])} ${c.nn} really tend to be ${higherW(c)} than ${POSS(N[lo])}?`, pic:cmBoxes(R), opts, two:true,
    why:() => clear ? `${POSS(N[hi])} median (${V(R.G[hi].md)}) is outside ${POSS(N[lo])} box (${V(R.G[lo].q1)} to ${V(R.G[lo].q3)}). With samples this size that is good evidence of a real difference: <b>yes</b>.`
      : `Each median is inside the other's box: ${N[0]} ${V(A.md)} (box of ${N[1]}: ${V(B.q1)} to ${V(B.q3)}), ${N[1]} ${V(B.md)} (box of ${N[0]}: ${V(A.q1)} to ${V(A.q3)}). Another sample could easily put them the other way round: <b>not sure</b>.` });
}
function cmDec(L){
  const q = gen(CM, 1, "tradeoff", (q, R) => { if(!R.dec || R.dec.w !== -2 || !tidyG(R)) return false; const w = R.G.map(D => R.c.dir === "low" ? D.max : D.min); return Math.abs(w[0] - w[1]) >= 2; }, { size:"few" }), R = CM.derive(q), c = R.c, N = R.names, Dc = R.dec;
  const safeQ = Math.random() < .55;
  const worst = R.G.map(D => c.dir === "low" ? D.max : D.min);
  if(safeQ){
    const lim = c.dir === "low" ? worst[Dc.safe] + (worst[1 - Dc.safe] - worst[Dc.safe] > 2 ? 1 : 0) : worst[Dc.safe] - (worst[Dc.safe] - worst[1 - Dc.safe] > 2 ? 1 : 0);
    const need = c.dir === "low" ? `no more than ${V(lim)}${UNS(R.u)}` : `at least ${V(lim)}${UNS(R.u)}`;
    return MC({ cat:"cm-dec", eng:"cmp", mq:q, set:cmSet(1), stop:"boxes", q:`${cmIntro(q, R)} Someone needs every ${c.m} to be ${need}. Which should they choose?`, pic:cmBoxes(R),
      opts:[N[Dc.safe], N[1 - Dc.safe], "Either: their medians are close"], row:true,
      why:() => `Look at the whiskers' ends, the worst values: ${N[Dc.safe]} ${c.dir === "low" ? "never more than" : "never less than"} ${V(worst[Dc.safe])}, ${N[1 - Dc.safe]} ${c.dir === "low" ? "up to" : "as low as"} ${V(worst[1 - Dc.safe])}${UNS(R.u)}. For that need: <b>${N[Dc.safe]}</b>, even though ${N[Dc.t]} is better typically.` });
  }
  return MC({ cat:"cm-dec", eng:"cmp", mq:q, set:cmSet(1), stop:"boxes", q:`${cmIntro(q, R)} Which one would most likely give ${c.goal} on a typical occasion?`, pic:cmBoxes(R),
    opts:[N[Dc.t], N[1 - Dc.t], "Neither: you can't tell from box plots"], row:true,
    why:() => `On a typical occasion, compare the medians: ${N[0]} ${V(R.G[0].md)}, ${N[1]} ${V(R.G[1].md)}${UNS(R.u)}. <b>${N[Dc.t]}</b>. (${N[Dc.k]} is more consistent, which matters to someone who can't afford a bad one.)` });
}
