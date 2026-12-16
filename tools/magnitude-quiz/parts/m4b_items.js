
/* =====================================================================
   ROUNDING AND SIGNIFICANT FIGURES
   ===================================================================== */
const rsSet = q => ({ tab:q.tab, kind1:"mix", kind2:"mix", kind3:"mix", pred:false, half:true, dist:true, digit:true, mis:false });
const lvlT = k => RS.levelText(k);
const fx = (x, dp) => fixStr(x, Math.max(0, dp));
function rdLevel(L, kind){
  const q = gen(RS, 1, kind, (q, R) => {
    if(kind === "whole") return L === "sweet" ? q.k <= 2 : q.k >= 2;
    if(kind === "dp") return L === "sweet" ? q.k === -1 : L === "mild" ? q.k === -2 : q.k <= -2;
    return true;
  });
  const R = RS.derive(q), c = R.c, dp = R.dp;
  const slips = [];
  if(R.up) slips.push({ x:R.lo, msg:`That is cutting the digits off (truncating). ${dS(q.x)} is past halfway, so it is nearer ${fx(R.hi, dp)}.` });
  else slips.push({ x:R.hi, msg:`${dS(q.x)} hasn't reached halfway (${dS(R.mid)}), so it is nearer ${fx(R.lo, dp)}.` });
  const other = roundAt(q.x, q.k + (q.k >= 0 ? 1 : 1));
  if(!sameD(other, R.r)) slips.push({ x:other, msg:`That is rounded to ${lvlT(q.k + 1)}: the question asks for ${lvlT(q.k)}.` });
  const ask = c ? `${c.t} Round it ${c.ask}.` : `Round ${NUMH(q.x)} to ${lvlT(q.k)}.`;
  return ONE({ cat:kind === "carry" ? "rd-carry" : kind === "half" ? "rd-half" : "rd-level", eng:"rsf", mq:q, stop:L === "sweet" ? "half" : "zoom", set:rsSet(q),
    q:ask, ans:R.r, form:{ dp }, unit:c ? c.u : "", pre:"≈ ",
    slips, why:() => `${dS(q.x)} is between ${fx(R.lo, dp)} and ${fx(R.hi, dp)}; halfway is ${dS(R.mid)}. ${R.half ? "Exactly halfway rounds up" : `It is nearer ${fx(R.r, dp)}`}: ${dS(q.x)} ≈ <b>${R.rs}</b>${R.carry && dp > 0 ? ` (the 0 at the end shows the level of accuracy)` : ""}.` });
}
function rdLang(L){
  const q = gen(RS, 1, "whole", q => q.k >= 1 && q.k <= 3);
  const R = RS.derive(q);
  const near = k => `To ${lvlT(k)}`;
  return MC({ cat:"rd-lang", q:`${NUMH(q.x)} ≈ ${NUMH(R.rs)}. What level of accuracy was it rounded to?`, opts:[near(q.k), near(q.k - 1), near(q.k + 1), "To 1 decimal place"],
    why:() => `${NUMH(R.rs)} ends on ${lvlT(q.k).replace("the nearest ", "a ")}: it was rounded to <b>${lvlT(q.k)}</b>. ≈ means "approximately equal to".` });
}
const sfHas = (I, c) => I.cat.includes(c);
function sfCount(L){
  const q = gen(RS, 2, "count", (q, R) => {
    const I = R.info; if(I.maybe) return false;
    if(L === "sweet") return (sfHas(I, "lead") || sfHas(I, "in")) && !sfHas(I, "trailD");
    if(L === "mild") return sfHas(I, "trailD");
    return ["lead", "in", "trailD"].filter(c => sfHas(I, c)).length >= 2;
  });
  const R = RS.derive(q), I = R.info, n = I.sure;
  const all = I.ch.filter(c => c !== ".").length, noTrail = I.cat.filter(c => c === "sig" || c === "in").length, noIn = I.cat.filter(c => c === "sig" || c === "trailD").length;
  const slips = [];
  if(all !== n) slips.push({ x:D(String(all)), msg:"That counts every digit. The zeros in front only show where the point is: they aren't significant." });
  if(noTrail !== n) slips.push({ x:D(String(noTrail)), msg:"A 0 at the end, after the point, is significant: it says how precisely it was measured." });
  if(noIn !== n) slips.push({ x:D(String(noIn)), msg:"A 0 between digits that aren't 0 is significant." });
  const stops = ["lead", "in", "trailD"].filter(c => sfHas(I, c));
  return ONE({ cat:"sf-count", eng:"rsf", mq:q, stop:L === "sweet" && stops.length ? stops : "strip", set:rsSet(q),
    q:`How many significant figures does ${NUMH(I.s)} have?`, kind:"int", ans:D(String(n)), slips,
    why:() => `Start at the first digit that isn't 0${sfHas(I, "lead") ? " (the zeros in front aren't significant)" : ""}${sfHas(I, "in") ? "; zeros in between count" : ""}${sfHas(I, "trailD") ? "; zeros at the end after the point count" : ""}: <b>${wordN(n)}</b>.` });
}
function sfRound(L, kind, toSci){
  const q = gen(RS, 2, kind, q => L === "sweet" ? q.n <= 2 : L === "mild" ? q.n === 2 : q.n >= 2);
  const R = RS.derive(q), n = q.n, slips = [];
  if(lead(q.x) < 0){ const w = roundAt(q.x, -n); if(!sameD(w, R.r) && !isZ(w)) slips.push({ x:w, msg:"The zeros in front aren't significant: start counting at the first digit that isn't 0." }); }
  if(R.k > 0){ const w = D(R.r.d.padEnd(n, "0")); if(!sameD(w, R.r)) slips.push({ x:w, msg:`That is just the significant figures, and it loses the size: keep the zeros that hold the places (${R.rs}).` }); }
  if(R.up){ const t = truncAt(q.x, R.k); slips.push({ x:t, msg:"That is cutting the digits off (truncating), not rounding: check the next digit." }); }
  const sfs = `${wordN(n)} significant figure${n === 1 ? "" : "s"}`;
  if(toSci) return ONE({ cat:"sf-round", q:`Round ${NUMH(q.x)} to ${sfs}, and write the answer in scientific notation.`, kind:"sci", ans:R.r, sf:n, slips,
    why:() => `${dS(q.x)} ≈ ${R.rs} (${sfs}) = <b>${SCIH(fx(frontOf(R.r), n - 1), lead(R.r))}</b>.` });
  return ONE({ cat:"sf-round", eng:"rsf", mq:q, stop:L === "sweet" ? "nth" : "count", set:rsSet(q), q:`Round ${NUMH(q.x)} to ${sfs}.`, ans:R.r, form:{ dp:R.dp }, pre:"≈ ", slips,
    why:() => `The ${["", "first", "second", "third", "fourth"][n] || n + "th"} significant figure is in the ${RS.PLACES[R.k]} place, so round to ${R.place}: ${dS(q.x)} ≈ <b>${R.rs}</b>.` });
}
function sfUnits(L){
  const q = gen(RS, 2, "units");
  const R = RS.derive(q), U = R.U, s = R.strs, mm = R.vals[2];
  const digits = dP(mm).replace(/\D/g, "").replace(/^0+/, "").length;
  return ONE({ cat:"sf-units", eng:"rsf", mq:q, stop:"three", set:rsSet(q), q:`${NUMH(s[0])}${UNS(U[0])} = ${NUMH(s[1])}${UNS(U[1])} = ${NUMH(s[2])}${UNS(U[2])}. How many significant figures does this measurement have?`,
    kind:"int", ans:D(String(R.n)), slips:digits !== R.n ? [{ x:D(String(digits)), msg:`The zeros in ${dS(mm)} ${U[2]} only show where the point is: they change with the unit.` }] : [],
    why:() => `The same digits (${q.v.d.split("").join(", ")}) hold the measurement in all three units: <b>${wordN(R.n)}</b>. The zeros only show where the point is.` });
}
function rdTrunc(L, round){
  const q = gen(RS, 3, "trunc");
  const R = RS.derive(q), dp = -q.k;
  return ONE({ cat:"rd-trunc", eng:"rsf", mq:q, stop:"zoom", set:rsSet(q),
    q:`${round ? "Round" : "Truncate"} ${NUMH(q.x)} to ${lvlT(q.k)}.`, ans:round ? R.r : R.tr, form:{ dp }, pre:round ? "≈ " : "",
    slips:[{ x:round ? R.tr : R.r, msg:round ? "That is truncating (cutting off): rounding goes to the nearer mark." : "That is rounding: truncating just cuts the digits off after the level of accuracy." }],
    why:() => `Truncating keeps the digits up to ${lvlT(q.k)}: ${R.trs}. Rounding goes to the nearer mark: ${R.rs}. ${round ? `<b>${R.rs}</b>` : `<b>${R.trs}</b>`}.` });
}
function rdEarly(L){
  const q = gen(RS, 3, "early", (q, R) => !sameD(R.endAns, R.earlyAns));
  const R = RS.derive(q), c = R.c, f = c.first, money = !!c.second.money;
  const ask = q.gen ? c.t : `${c.t} Keep every digit until the end, and give the answer to ${money ? "the nearest cent" : lvlT(c.k)}.`;
  return ONE({ cat:"rd-early", eng:"rsf", mq:q, stop:"full", set:rsSet(q), q:ask + (q.gen ? " Keep every digit until the end." : ""),
    ans:R.endAns, form:{ dp:R.dp }, pre:money ? "$" : "", unit:money ? "" : (c.second.u || ""),
    slips:[{ x:R.earlyAns, msg:`That is what rounding the ${f.name} early gives (${R.e1s}). Keep every digit until the end, and round only the answer.` }],
    why:() => `Keep every digit: ${f.pi ? "π" : f.ex} ${f.approx || f.pi ? "≈" : "="} ${R.v1s}${f.approx ? "…" : ""}, then the answer ${dS(R.full)}${f.approx ? "…" : ""} ≈ <b>${money ? "$" : ""}${fx(R.endAns, R.dp)}</b>. Rounding early gives ${money ? "$" : ""}${fx(R.earlyAns, R.dp)}.` });
}
function rdMis(L){
  const kind = pick(L === "sweet" ? ["trunc", "stages"] : ["stages", "zeros", "trail", "trunc"]);
  if(kind === "stages"){
    const a = rnd(1, 9), b = rnd(0, 8), c = rnd(5, 9), x = D(`${a}.${b}4${c}`);
    return MC({ cat:"rd-mis", q:`Sam rounded ${NUMH(x)} to 1 decimal place like this: ${NUMH(x)} ≈ ${a}.${b}5 ≈ ${a}.${b + 1}. What went wrong?`,
      opts:[`He rounded twice. Round once, from the original: the digit after the tenths is 4, so ${NUMH(x)} ≈ ${a}.${b}.`, `Nothing: it is right.`, `He should stop at ${a}.${b}5.`, `He should round up to ${a + 1}.0.`],
      why:() => `Rounding in stages can push it over halfway. ${NUMH(x)} is between ${a}.${b} and ${a}.${b + 1}, before halfway (${a}.${b}5): <b>${NUMH(x)} ≈ ${a}.${b}</b>.` });
  }
  if(kind === "zeros"){
    const d1 = rnd(1, 8), d2 = rnd(1, 9), d3 = rnd(1, 9), x = D(`0.0${d1}${d2}${d3}`), r = roundAt(x, -3), w = roundAt(x, -2);
    return MC({ cat:"rd-mis", q:`Mia rounded ${NUMH(x)} to 2 significant figures and got ${NUMH(fx(w, 2))}. What went wrong?`,
      opts:[`The zero in front isn't significant: start at the ${d1}. To 2 significant figures it is ${NUMH(fx(r, 3))}.`, `Nothing: it is right.`, `It should be ${NUMH(fx(roundAt(x, -1), 1))}.`, `She should have written ${NUMH(String(d1) + String(d2))}.`],
      why:() => `The first significant figure is the ${d1}, the second is the ${d2}: <b>${NUMH(x)} ≈ ${NUMH(fx(r, 3))}</b>.` });
  }
  if(kind === "trail"){
    const a = rnd(1, 9), b = rnd(1, 9), u = pick(["m", "kg", "L"]);
    return MC({ cat:"rd-mis", q:`Leo says ${NUMH(`${a}.${b}0`)} ${u} has 2 significant figures, because a 0 at the end doesn't count. Is he right?`,
      opts:[`No: a 0 at the end, after the point, is significant. It has 3 significant figures: it was measured to 2 decimal places.`, `Yes: zeros at the end never count.`, `No: it has 4 significant figures.`, `Yes: ${a}.${b}0 is the same as ${a}.${b}.`],
      why:() => `${a}.${b}0 is equal to ${a}.${b} in value, but the 0 shows it was measured to the nearest hundredth: <b>3 significant figures</b>.` });
  }
  const a = rnd(1, 9), b = rnd(1, 8), c = rnd(5, 9), x = D(`${a}.${b}${c}`);
  return MC({ cat:"rd-mis", q:`Ali rounded ${NUMH(x)} to 1 decimal place and got ${a}.${b}. What went wrong?`,
    opts:[`He cut the digits off (truncated). ${NUMH(x)} is past halfway, so it rounds to ${a}.${b + 1}.`, `Nothing: it is right.`, `It should be ${a}.${b}${c}0.`, `It should be ${a + 1}.`],
    why:() => `The digit after the tenths is ${c}, 5 or more: <b>${NUMH(x)} ≈ ${a}.${b + 1}</b>.` });
}

/* =====================================================================
   ABSOLUTE AND PERCENTAGE ERROR
   ===================================================================== */
const erSet = q => ({ tab:q.tab, kind1:"mix", kind2:"mix", kind3:"mix", count:true, tryit:true, lim:true, mis:false });
const noun = I => I.short.replace(/^(a|an) /, "");
const rd = (q, I) => `${NUMH(q.r)}${UNS(I.u)}`;
const numbered = I => `${cap(I.short)} is numbered every ${I.lab} ${I.u}, with ${wordN(I.div)} equal spaces between the numbers.`;
function erPrec(L, kind, words){
  const q = gen(ER, 1, kind), R = ER.derive(q), I = R.I, slips = [];
  if(I.type !== "digital") slips.push({ x:D(I.lab), msg:"That is the gap between the numbered marks: count the spaces between them, and share it out." });
  slips.push({ x:R.a, msg:"That is half a division (the absolute error): the precision is the whole smallest division." });
  if(I.type === "digital") slips.push({ x:D("1"), msg:"Look at the place of the last digit on the display." });
  const ask = I.type === "digital" ? `${cap(I.name)} shows ${CALCH(fixStr(q.r, I.dp, false))} ${I.u}. What is its precision?`
    : words ? `${numbered(I)} What is its precision (its smallest division)?` : `What is the precision of the ${noun(I)} in the model (its smallest division)?`;
  return ONE({ cat:"er-prec", eng:"err", mq:q, stop:I.type === "digital" ? "display" : L === "sweet" ? "count" : "zoom", set:erSet(q), q:ask, ans:R.p, unit:I.u, slips,
    why:() => I.type === "digital" ? `The last digit is in the ${R.p.d === "1" && R.p.e < 0 ? ER.PLACES[R.p.e] : "ones"} place, so the display goes up in steps of <b>${NUMH(R.p)} ${I.u}</b>.`
      : `The numbers go up in ${I.lab} ${I.u}, with ${wordN(I.div)} spaces between them: ${I.lab} ÷ ${I.div} = <b>${NUMH(R.p)} ${I.u}</b>.` });
}
function erRead(L, kind){
  const q = gen(ER, 1, kind, (q, R) => !sameD(q.r, R.labA) && !sameD(q.r, R.labB)), R = ER.derive(q), I = R.I;
  return ONE({ cat:"er-read", eng:"err", mq:q, stop:"prec", set:erSet(q), q:`What does the ${noun(I)} in the model read, to the nearest mark?`, ans:q.r, unit:I.u,
    slips:[{ x:R.labA, msg:"That is the numbered mark below: count the small divisions past it." }, { x:R.labB, msg:"That is the numbered mark above: count the small divisions." }],
    why:() => `It is ${wordN(Math.round(toF(subD(q.r, R.labA)) / toF(R.p)))} division${Math.round(toF(subD(q.r, R.labA)) / toF(R.p)) === 1 ? "" : "s"} of ${NUMH(R.p)} ${I.u} past ${NUMH(R.labA)}: <b>${NUMH(q.r)} ${I.u}</b>.` });
}
function erAbs(L, kind, words){
  const q = gen(ER, 2, kind), R = ER.derive(q), I = R.I;
  const ask = I.type === "digital" ? `${cap(I.name)} shows ${CALCH(fixStr(q.r, I.dp, false))} ${I.u}. What is the absolute error of this reading?`
    : words ? `${cap(I.name)} reads ${rd(q, I)}. What is the absolute error?` : `The ${noun(I)} in the model reads ${rd(q, I)}. What is the absolute error of this reading?`;
  return ONE({ cat:"er-abs", eng:"err", mq:q, stop:["where", "try"], set:erSet(q), q:ask, ans:R.a, unit:I.u,
    slips:[{ x:R.p, msg:"That is a whole division (the precision). The true value is at most half a division from the reading." }],
    why:() => `The precision is ${NUMH(R.p)} ${I.u}, and the true value is within half a division either side: ½ × ${NUMH(R.p)} = <b>${NUMH(R.a)} ${I.u}</b>.` });
}
function erLim(L, kind, words){
  const q = gen(ER, 2, kind), R = ER.derive(q), I = R.I;
  const ask = I.type === "digital" ? `${cap(I.name)} shows ${CALCH(fixStr(q.r, I.dp, false))} ${I.u}. Between which two values is the true value?`
    : words ? `${cap(I.name)} reads ${rd(q, I)}. Between which two values is the true value?` : `The ${noun(I)} in the model reads ${rd(q, I)}. Between which two values is the true value?`;
  return TWO({ cat:"er-lim", eng:"err", mq:q, stop:"abs", set:erSet(q), q:ask, ans:[R.lo, R.hi], unit:I.u,
    slips:[[{ x:subD(q.r, R.p), msg:"That is a whole division away: the true value is within half a division." }], [{ x:addD(q.r, R.p), msg:"That is a whole division away: the true value is within half a division." }]],
    why:() => `Absolute error = ½ × ${NUMH(R.p)} = ${NUMH(R.a)} ${I.u}, so ${NUMH(q.r)} ± ${NUMH(R.a)}: between <b>${NUMH(R.lo)}</b> and <b>${NUMH(R.hi)} ${I.u}</b>.` });
}
function limGiven(L){
  const q = gen(ER, 3, "given"), R = ER.derive(q), g = R.g;
  return TWO({ cat:"er-lim", q:`${g.what} is ${NUMH(q.r)}${UNS(g.u)}, measured to the nearest ${NUMH(q.p)}${UNS(g.u)}. Between which two values is the true ${g.what.replace(/^A /, "").toLowerCase()}?`, ans:[R.lo, R.hi], unit:g.u,
    slips:[[{ x:subD(q.r, q.p), msg:"That is a whole step away: the true value is within half of it." }], [{ x:addD(q.r, q.p), msg:"That is a whole step away: the true value is within half of it." }]],
    why:() => `Absolute error = ½ × ${NUMH(q.p)} = ${NUMH(R.a)} ${g.u}: between <b>${NUMH(R.lo)}</b> and <b>${NUMH(R.hi)} ${g.u}</b>.` });
}
const pctAsk = P => P.exact ? "" : isZ(roundAt(P.x, -2)) ? " Give it to 2 significant figures." : " Give it to 2 decimal places.";
function erPct(L, kind){
  const q = gen(ER, 3, kind, (q, R) => (L === "mild" ? R.pct.exact : true) && !isZ(R.pct.v));
  const R = ER.derive(q), P = R.pct;
  let ask, u;
  if(kind === "given"){ const g = R.g; u = g.u; ask = `${g.what} is ${NUMH(q.r)}${UNS(u)}, measured to the nearest ${NUMH(q.p)}${UNS(u)}. What is the percentage error?`; }
  else { const I = R.I; u = I.u; ask = `${cap(I.name)} measures ${/^(the|a|an|some) /.test(q.thing) ? q.thing : "the " + q.thing} as ${NUMH(q.r)}${UNS(u)}. What is the percentage error?`; }
  const slips = [{ x:divD(mulD(R.p, D("100")), q.r, 14).x, msg:"That uses the whole precision. The absolute error is half of it." },
    { x:divD(mulD(q.r, D("100")), R.a, 14).x, msg:"That divides the wrong way: the error is a small part of the measurement, so divide the error by the measurement." },
    { x:divD(R.a, q.r, 14).x, msg:"Nearly: multiply by 100 to make it a percentage." }];
  return ONE({ cat:"er-pct", eng:"err", mq:q, stop:"zoom", set:erSet(q), q:ask + pctAsk(P), kind:"pct", ans:P.x, pct:P, unit:"%", slips,
    why:() => `Absolute error = ½ × ${NUMH(R.p)} = ${NUMH(R.a)} ${u}. Percentage error = ${NUMH(R.a)} ÷ ${NUMH(q.r)} × 100% ${P.exact ? "=" : "≈"} <b>${P.s}%</b>.` });
}
function erCmp(L){
  const q = gen(ER, 3, "compare", (q, R) => R.A.pct.s !== R.B.pct.s), R = ER.derive(q), c = R.c;
  const A = `the ${c.a.name.replace(/^the /, "")}`, B = `the ${c.b.name.replace(/^the /, "")}`;
  const same = !c.a.p && !c.b.p;
  const good = R.better === "A" ? A : B, bad = R.better === "A" ? B : A;
  return MC({ cat:"er-cmp", eng:"err", mq:q, stop:"whole", set:erSet(q),
    q:`${c.t} ${cap(A)}: ${NUMH(R.A.r)}${UNS(c.u)}. ${cap(B)}: ${NUMH(R.B.r)}${UNS(c.u)}. Which measurement is more accurate?`,
    opts:[cap(good), cap(bad), same ? "They are equally accurate: the absolute error is the same" : "They are equally accurate: both are to the nearest mark"],
    why:() => `Percentage errors: ${A} ${R.A.pct.exact ? "" : "≈ "}${R.A.pct.s}%, ${B} ${R.B.pct.exact ? "" : "≈ "}${R.B.pct.s}%. The smaller percentage error is more accurate: <b>${good}</b>.${same ? " The same absolute error is a smaller part of a bigger measurement." : ""}` });
}
function erMore(L){
  const [a, b] = pick([["k5", "k20"], ["mm", "half"], ["c2", "c10"], ["t1", "t2"], ["c10", "jug"]]), A = ER.INST[a], B = ER.INST[b];
  const p = I => ER.precOf(I);
  return MC({ cat:"er-more", q:`Which is more precise: ${A.name}, or ${B.name}?`, opts:[cap(A.name), cap(B.name), "Both are equally precise"],
    why:() => `The smaller the smallest division, the more precise: ${NUMH(p(A))} ${A.u} is smaller than ${NUMH(p(B))} ${B.u}, so <b>${A.name}</b> is more precise.` });
}
function erBack(L, v){
  v = v || pick(["prec", "meas", "short"]);
  if(v === "prec"){
    const [u, ps] = pick([["m", ["0.1", "0.01"]], ["kg", ["0.1", "0.5"]], ["L", ["0.05", "0.1"]], ["s", ["0.01", "0.1"]]]), p = D(pick(ps)), a = mulD(p, D("0.5"));
    const r = mulD(p, D(String(rnd(25, 180))));
    return ONE({ cat:"er-back", q:`A measurement is written as ${NUMH(r)}${UNS(u)} ± ${NUMH(a)}${UNS(u)}. What is the precision of the instrument that measured it?`, ans:p, unit:u,
      slips:[{ x:a, msg:"That is the absolute error. The precision is the whole division: twice the absolute error." }],
      why:() => `± ${NUMH(a)} is the absolute error, half the precision: precision = 2 × ${NUMH(a)} = <b>${NUMH(p)} ${u}</b>.` });
  }
  if(v === "meas"){
    for(let t = 0; t < 60; t++){
      const a = D(pick(["0.5", "0.05", "5", "0.25", "0.1", "2.5"])), pc = D(pick(["1", "2", "4", "5", "10", "0.5", "2.5", "0.2"]));
      const r = divD(mulD(a, D("100")), pc, 10);
      if(!r.exact || sigs(r.x) > 3 || toF(r.x) > 5000) continue;
      const u = pick(["kg", "m", "L"]);
      return ONE({ cat:"er-back", q:`A measurement has an absolute error of ${NUMH(a)}${UNS(u)} and a percentage error of ${NUMH(pc)}%. What was the measurement?`, ans:r.x, unit:u,
        slips:[{ x:divD(mulD(a, pc), D("100"), 10).x, msg:"Work backwards: the absolute error is the percentage error of the measurement, so measurement = error ÷ percentage × 100." }],
        why:() => `${NUMH(a)} is ${NUMH(pc)}% of the measurement, so 1% is ${NUMH(divD(a, pc, 10).x)} and 100% is <b>${NUMH(r.x)} ${u}</b>.` });
    }
  }
  const [lbl, p, u] = pick([["a ruler marked in millimetres", "1", "mm"], ["a kitchen scale marked every 5 g", "5", "g"], ["a measuring cylinder marked every 2 mL", "2", "mL"], ["a stopwatch that shows hundredths of a second", "0.01", "s"]]);
  const pc = D(pick(["1", "2", "0.5"])), a = mulD(D(p), D("0.5")), r = divD(mulD(a, D("100")), pc, 10).x;
  return ONE({ cat:"er-back", q:`You measure with ${lbl}. What is the smallest measurement that would have a percentage error of ${NUMH(pc)}% or less?`, ans:r, unit:u,
    slips:[{ x:divD(mulD(D(p), D("100")), pc, 10).x, msg:"The absolute error is half the precision: use that, not the whole division." }],
    why:() => `Absolute error = ½ × ${p} = ${NUMH(a)} ${u}. ${NUMH(a)} is ${NUMH(pc)}% of the measurement when the measurement is ${NUMH(a)} ÷ ${NUMH(pc)} × 100 = <b>${NUMH(r)} ${u}</b>; anything longer has a smaller percentage error.` });
}
function erMis(L){
  const kind = pick(L === "sweet" || L === "mild" ? ["half", "gap"] : ["half", "gap", "div", "pct"]);
  if(kind === "half"){
    const I = ER.INST[pick(["jug", "c2", "k20", "bath", "t2"])], p = ER.precOf(I);
    return MC({ cat:"er-mis", q:`Ella says the absolute error of ${I.name} is ${NUMH(p)} ${I.u}. Is she right?`,
      opts:[`No: the absolute error is half the precision, ${NUMH(mulD(p, D("0.5")))} ${I.u}.`, `Yes: the absolute error is the smallest division.`, `No: it is twice the precision, ${NUMH(mulD(p, D("2")))} ${I.u}.`, `No: it is the gap between the numbered marks.`],
      why:() => `The true value is within half a division of the reading: <b>${NUMH(mulD(p, D("0.5")))} ${I.u}</b>.` });
  }
  if(kind === "gap"){
    const I = ER.INST[pick(["mm", "k5", "c10", "t1", "metre"])], p = ER.precOf(I);
    return MC({ cat:"er-mis", q:`${cap(I.short)} is numbered every ${I.lab} ${I.u}, with ${wordN(I.div)} spaces between the numbers. Noah says its precision is ${I.lab} ${I.u}. Is he right?`,
      opts:[`No: the precision is the smallest division, ${I.lab} ÷ ${I.div} = ${NUMH(p)} ${I.u}.`, `Yes: the numbers go up in ${I.lab} ${I.u}.`, `No: it is ${I.lab} × ${I.div} = ${NUMH(mulD(D(I.lab), D(String(I.div))))} ${I.u}.`, `No: it is half of ${I.lab} ${I.u}.`],
      why:() => `The precision is the smallest division, not the gap between the numbers: <b>${NUMH(p)} ${I.u}</b>.` });
  }
  const q = gen(ER, 3, "given", (q, R) => !isZ(R.pct.v)), R = ER.derive(q), u = R.g.u;
  if(kind === "div"){
    const w = divD(mulD(q.r, D("100")), R.a, 6).x;
    return MC({ cat:"er-mis", q:`${NUMH(q.r)} ${u} is measured to the nearest ${NUMH(q.p)} ${u}. Kai works out the percentage error as ${NUMH(q.r)} ÷ ${NUMH(R.a)} × 100% = ${NUMH(roundSig(w, 4))}%. What went wrong?`,
      opts:[`He divided the wrong way: it is ${NUMH(R.a)} ÷ ${NUMH(q.r)} × 100% ${R.pct.exact ? "=" : "≈"} ${R.pct.s}%.`, `He should have used ${NUMH(q.p)}, not ${NUMH(R.a)}.`, `He should not multiply by 100.`, `Nothing: it is right.`],
      why:() => `The error is a small part of the measurement, so the percentage error is small: ${NUMH(R.a)} ÷ ${NUMH(q.r)} × 100% ${R.pct.exact ? "=" : "≈"} <b>${R.pct.s}%</b>.` });
  }
  const w = pctOf2(q.p, q.r);
  return MC({ cat:"er-mis", q:`${NUMH(q.r)} ${u} is measured to the nearest ${NUMH(q.p)} ${u}. Zoe works out the percentage error as ${NUMH(q.p)} ÷ ${NUMH(q.r)} × 100% ${w.exact ? "=" : "≈"} ${w.s}%. What went wrong?`,
    opts:[`She used the precision. The absolute error is half of it, ${NUMH(R.a)} ${u}: ${R.pct.exact ? "" : "about "}${R.pct.s}%.`, `She divided the wrong way.`, `She should divide by 100, not multiply.`, `Nothing: it is right.`],
    why:() => `Absolute error = ½ × ${NUMH(q.p)} = ${NUMH(R.a)} ${u}; percentage error = ${NUMH(R.a)} ÷ ${NUMH(q.r)} × 100% ${R.pct.exact ? "=" : "≈"} <b>${R.pct.s}%</b>.` });
}
const pctOf2 = (a, r) => ER.pctOf(a, r);
