
/* =====================================================================
   DESCRIBE AND PREDICT (the tool's tabs 4 and 5: direction, strength
   and form; predicting from a line of best fit inside and outside the
   data)
   ===================================================================== */
const one4 = test => gen(4, "one", test);
const dirTxt = (R, c) => R.dir === "none" ? `As the ${c.xs} increases, the ${c.ys} doesn't tend to go up or down: <b>no association</b>.` : `As the ${c.xs} increases, the ${c.ys} tends to ${R.dir === "pos" ? "increase" : "decrease"}: <b>${DIRW[R.dir]}</b>.`;
const STRT = { strong:"The points are close to a line: <b>strong</b>.", moderate:"The points follow a line, but with some spread: <b>moderate</b>.", weak:"There is a pattern, but the points are loosely spread: <b>weak</b>.", none:"There is no pattern up or down: <b>no association</b>." };
function dpDir(L){
  const g = one4((q, R) => R.form === "lin" && R.out < 0 && (L === "sweet" ? R.str === "strong" : R.str !== "weak")); if(!g) return null;
  const { q, R } = g, c = R.c;
  return MC({ cat:"bv-dir", mq:q, R, set:tvSet(4), stop:"plots", pic:scat(R), q:`${ctxLine(R)} What is the direction of the association?`,
    opts:["Positive", "Negative", "No association"], right:{ pos:0, neg:1, none:2 }[R.dir], keep:true, row:true, why:() => dirTxt(R, c) });
}
function dpStr(L){
  const want = L === "sweet" ? ["strong", "weak"] : L === "mild" ? ["strong", "moderate", "weak"] : ["strong", "moderate", "weak", "none"];
  const s = pick(want);
  const g = one4((q, R) => R.form === "lin" && R.out < 0 && R.str === s); if(!g) return null;
  const { q, R } = g;
  /* Sweet only tells strong from weak (no "moderate" trap); Mild adds moderate; Medium and Spicy add no association */
  const opts = L === "sweet" ? ["Strong", "Weak"] : L === "mild" ? ["Strong", "Moderate", "Weak"] : ["Strong", "Moderate", "Weak", "No association"];
  return MC({ cat:"bv-str", mq:q, R, set:tvSet(4), stop:"dir", pic:scat(R), q:`${ctxLine(R)} How strong is the association?`,
    opts, right:L === "sweet" ? (R.str === "strong" ? 0 : 1) : { strong:0, moderate:1, weak:2, none:3 }[R.str], keep:true, row:true, why:() => STRT[R.str] + " Strength is how close the points are to a line." });
}
function dpForm(L){
  const curve = Math.random() < .5;
  const g = one4((q, R) => R.out < 0 && (curve ? R.form === "curve" : R.form === "lin" && R.str === "strong")); if(!g) return null;
  const { q, R } = g;
  return MC({ cat:"bv-form", mq:q, R, set:tvSet(4), stop:"dir", pic:scat(R), q:`${ctxLine(R)} Is the association linear or non-linear?`,
    opts:["Linear: the points follow a straight line", "Non-linear: the points follow a curve"], right:R.form === "curve" ? 1 : 0, keep:true, two:true,
    why:() => R.form === "curve" ? "The points bend: they follow a curve, not a straight line. <b>Non-linear</b>." : "The points follow a straight line. <b>Linear</b>." });
}
function dpDesc(L, extra){
  const sw = L === "sweet";
  const g = one4((q, R) => R.dir !== "none" && (!sw || R.str === "strong") && (extra === "out" ? R.out >= 0 : R.out < 0) && (extra === "curve" ? R.form === "curve" : L === "sweet" || L === "mild" ? R.form === "lin" : true)); if(!g) return null;
  const { q, R } = g, c = R.c;
  return GAPS({ cat:"bv-desc", mq:q, R, set:tvSet(4), stop:"plots", pic:scat(R),
    q:`${ctxLine(R)} Describe the association.${R.out >= 0 ? " One point is an outlier: describe the rest." : ""}`,
    tpl:`There is a @G0@ @G1@ @G2@ association between the ${c.xs} and the ${c.ys}.`,
    gaps:[{ opts:sw ? ["strong", "weak"] : ["strong", "moderate", "weak"], ok:R.str }, { opts:["positive", "negative"], ok:DIRW[R.dir] }, { opts:["linear", "non-linear"], ok:FORMW[R.form] }],
    why:() => `There is a <b>${R.str} ${DIRW[R.dir]} ${FORMW[R.form]}</b> association. ${dirTxt(R, c).replace(/<\/?b>/g, "")} ${STRT[R.str].replace(/<\/?b>/g, "")}` + (R.form === "curve" ? " The points follow a curve." : "") });
}
/* small scatter plots made to a description (the tool's gallery generator) */
const GW = d => d === "no" ? "no association" : d === "cu" ? "a non-linear association (a curve)" : `a ${GDESC[d]} association`;
function galMini(d, steep){ for(let t = 0; t < 8; t++){ const P = TV.galPoints(d, steep); if(P) return P; } return null; }
function dpMatch(L){
  const pool = L === "sweet" ? ["sp", "sn", "no"] : ["sp", "sn", "mp", "mn", "wp", "wn", "no", "cu"];
  const d = pick(pool);
  let others;
  if(L === "sweet") others = ["sp", "sn", "no", "cu"].filter(k => k !== d);
  else { const sameDir = ["sp", "mp", "wp", "sn", "mn", "wn"].filter(k => k !== d && d.length === 2 && k[1] === d[1]); others = shuffle(sameDir).slice(0, L === "mild" ? 1 : 2).concat(shuffle(pool.filter(k => k !== d && !sameDir.includes(k)))); }
  others = others.filter((k, i, a) => a.indexOf(k) === i).slice(0, 3);
  const all = [d].concat(others), Ps = all.map(k => galMini(k, Math.random() < .5 && k !== "no" && k !== "cu"));
  if(Ps.some(p => !p)) return null;
  const g = gen(4, "gallery");
  /* the model is six OTHER plots with their descriptions: worked examples to compare with, so it may run to the check */
  return MC({ cat:"bv-match", mq:g ? g.q : null, R:g ? g.R : null, set:tvSet(4), stop:"check", q:`Which scatter plot shows <b>${GW(d)}</b>?`,
    opts:Ps.map(P => PX.mini(P, { aria:"a small scatter plot" })), pics:true,
    why:() => `${cap(GW(d))}: ` + (d === "no" ? "the points don't go up or down." : d === "cu" ? "the points follow a curve." : `the points go ${d[1] === "p" ? "up" : "down"} from left to right, ${d[0] === "s" ? "close to a line" : d[0] === "m" ? "with some spread" : "loosely spread"}.`) });
}
/* steeper is not stronger */
function steepPair(){
  for(let t = 0; t < 30; t++){
    const sg = Math.random() < .5 ? "p" : "n", A = galMini("s" + sg, false), B = galMini(pick(["m", "w"]) + sg, true);
    if(!A || !B) continue;
    const fa = fitOf(A), fb = fitOf(B);
    if(Math.abs(fb.m) >= 2 * Math.abs(fa.m) && Math.abs(fa.r) >= Math.abs(fb.r) + .15) return { A, B, sg };
  }
  return null;
}
const twoMinis = (P1, P2) => `<div class="sxTwo"><figure>${PX.mini(P1, { aria:"scatter plot A" })}<figcaption>A</figcaption></figure><figure>${PX.mini(P2, { aria:"scatter plot B" })}<figcaption>B</figcaption></figure></div>`;
function dpSteep(L){
  const S2 = steepPair(); if(!S2) return null;
  const strongA = Math.random() < .5, P1 = strongA ? S2.A : S2.B, P2 = strongA ? S2.B : S2.A, sL = strongA ? "A" : "B", tL = strongA ? "B" : "A";
  const g = gen(4, "gallery");
  return MC({ cat:"bv-steep", mq:g ? g.q : null, R:g ? g.R : null, set:tvSet(4), stop:"plots", pic:twoMinis(P1, P2),
    q:`Which scatter plot shows the <b>stronger</b> association?`, opts:["Plot A", "Plot B", "Equally strong"], right:strongA ? 0 : 1, keep:true, row:true,
    why:() => `<b>${sL}</b>: its points are closer to a line. ${tL} is steeper, but steeper is not stronger: strength is how close the points are to a line, not how steep it is.` });
}
/* predicting from a line of best fit: the line on the picture is the tool's own */
const lineOn = (R, o) => { const x0 = R.xlo - R.xr * .04, x1 = R.xhi + R.xr * .04; return Object.assign({ m:R.L.m, b:R.L.b, xa:x0, xb:x1, c:"#c2410c", w:3 }, o || {}); };
const smallSq = (R, axis) => { const G = PX.geom({ fr:R.fr, xn:"x", yn:"y", fine:true }); return axis === "x" ? G.mx : G.my; };
/* a value on a line of the grid: Sweet reads at a labelled line or halfway, Mild at a small square */
const onStep = (v, st) => Math.abs(v / st - Math.round(v / st)) < 1e-9;
function dpPred(L, kind){
  const easy = L === "sweet" || L === "mild";
  const g = gen(5, kind || "inside", (q, R) => R.out < 0 && (!easy || (R.str !== "weak" && onStep(R.xin, L === "sweet" ? R.fr.xs / 2 : smallSq(R, "x"))))) || gen(5, kind || "inside", (q, R) => R.out < 0); if(!g) return null;
  const { q, R } = g, c = R.c, x = R.xin, y = yOn(R.L, x), ny = niceRead(y, R.fr.ys), tol = Math.max(smallSq(R, "y"), Math.abs(ny - y) + 1e-9);
  const nearP = R.P.slice().sort((a, b) => Math.abs(a[0] - x) - Math.abs(b[0] - x))[0];
  return ONE({ cat:"bv-pred", mq:q, R, set:tvSet(5), stop:"plots", pic:scat(R, { lines:[lineOn(R)], fine:true }),
    q:`${ctxLine(R)} Use the line of best fit to predict the ${c.ys} when the ${c.xs} is ${uin(c, "x", x)}.`, ans:y, tol, unit:c.yu, pre:"about ",
    slips:Math.abs(nearP[1] - y) > tol * 1.5 ? [{ x:nearP[1], msg:"That's the value of one dot. A prediction is read from the line." }] : [],
    why:() => `Go up from ${uin(c, "x", x)} to the line, then across: about <b>${uin(c, "y", ny)}</b> (within a small square is fine). It is inside the data: interpolation.` });
}
function dpBack(L){
  const easy = L === "sweet" || L === "mild";
  const g = gen(5, "back", (q, R) => R.out < 0 && (!easy || (R.str !== "weak" && onStep(R.ty, L === "sweet" ? R.fr.ys / 2 : smallSq(R, "y"))))) || gen(5, "back", (q, R) => R.out < 0); if(!g) return null;
  const { q, R } = g, c = R.c, nx = niceRead(R.tx, R.fr.xs), tol = Math.max(smallSq(R, "x"), Math.abs(nx - R.tx) + 1e-9);
  return ONE({ cat:"bv-back", mq:q, R, set:tvSet(5), stop:"plots", pic:scat(R, { lines:[lineOn(R)], fine:true }),
    q:`${ctxLine(R)} Use the line of best fit: when the ${c.ys} is ${uin(c, "y", R.ty)}, what is the ${c.xs}?`, ans:R.tx, tol, unit:c.xu, pre:"about ",
    slips:[{ x:R.ty, msg:`That's the ${c.ys} you were given. Go across from it to the line, then down to the ${c.xs}.` }],
    why:() => `Go across from ${uin(c, "y", R.ty)} to the line, then down: about <b>${uin(c, "x", nx)}</b>.` });
}
function dpInEx(L){
  const kind = pick(["inside", "outside"]);
  const g = gen(5, kind, (q, R) => R.out < 0); if(!g) return null;
  const { q, R } = g, c = R.c, ins = kind === "inside", x = ins ? R.xin : R.xfar;
  return MC({ cat:"bv-inex", mq:q, R, set:tvSet(5), stop:"plots", pic:scat(R, { lines:[lineOn(R)] }),
    q:`${ctxLine(R)} Using the line to predict the ${c.ys} when the ${c.xs} is ${uin(c, "x", x)} is…`,
    opts:["Interpolation: inside the data", "Extrapolation: outside the data"], right:ins ? 0 : 1, keep:true, two:true,
    why:() => `The data goes from ${uin(c, "x", R.xlo)} to ${uin(c, "x", R.xhi)}. ${uin(c, "x", x)} is ${ins ? "<b>inside</b> it: interpolation" : "<b>outside</b> it: extrapolation"}.` });
}
const fillLH = (s, R) => String(s || "").replace(/\{lo\}/g, V(R.xlo)).replace(/\{hi\}/g, V(R.xhi));
function dpOutside(L){
  const g = gen(5, "outside", (q, R) => R.out < 0 && R.c.far); if(!g) return null;
  const { q, R } = g, c = R.c;
  return MC({ cat:"bv-far", mq:q, R, set:tvSet(5), stop:"data", pic:scat(R, { lines:[lineOn(R)] }),
    q:`${ctxLine(R)} The line of best fit is used to predict the ${c.ys} when the ${c.xs} is ${uin(c, "x", R.xfar)}. How reliable is this prediction?`,
    opts:[`Not reliable: it is far outside the data (${uin(c, "x", R.xlo)} to ${uin(c, "x", R.xhi)})`, "Reliable: the line goes through the middle of the points", "Reliable: a line can be extended as far as we like", "Not reliable: the line has too many points above it"], two:true,
    why:() => `${fillLH(c.far.why, R)} Far outside the data a prediction is only a guess: extrapolation.` });
}
/* the line followed far outside the data, until it says something impossible */
function dpImp(L){
  for(let t = 0; t < 30; t++){
    const g = gen(5, "outside", (q, R) => R.out < 0 && R.c.far && ((R.c.cap != null && R.yfar > R.c.cap) || (R.c.floor != null && R.yfar < Math.max(0, R.c.floor)))); if(!g) continue;
    const { R } = g, c = R.c, toR = R.xfar > R.xhi, y = R.yfar, cap1 = c.cap != null && y > c.cap;
    const fr = frameOf(R.P, { xs:[R.xfar], ys:[y, cap1 ? c.cap : Math.max(0, c.floor)] });
    const x0 = R.xlo - R.xr * .04, x1 = R.xhi + R.xr * .04;
    const lim = cap1 ? `more than ${uin(c, "y", c.cap)}` : `below ${uin(c, "y", Math.max(0, c.floor))}`;
    const pic = PX.scatter({ P:R.P, fr, xn:XN(c), yn:YN(c), lines:[lineOn(R), { m:R.L.m, b:R.L.b, xa:toR ? x1 : R.xfar, xb:toR ? R.xfar : x0, c:"#c2410c", w:2.6, dash:"8 6" }], guides:[{ x:R.xfar, y, c:"#dc2626" }],
      vbands:[{ xa:R.xlo, xb:R.xhi, fill:"rgba(21,128,61,.08)", lab:"the data", lc:"#15803d" }] });
    const yv = niceRead(y, fr.ys);
    return MC({ cat:"bv-far", pic, q:`${ctxLine(R)} The line is followed out to where the ${c.xs} is ${uin(c, "x", R.xfar)}. There, the ${c.ys} on the line is about ${uin(c, "y", yv)}. What does this show?`,
      opts:[`The prediction is impossible (${lim}): the pattern doesn't carry on that far outside the data`, "The line of best fit was drawn wrongly", "There must be an outlier in the data", `The ${c.xs} causes the ${c.ys} to change`], two:true,
      why:() => `The ${c.ys} can't be ${lim}. ${fillLH(c.far.why, R)} Extrapolating far outside the data can give answers that are impossible.` });
  }
  return null;
}
function dpSure(L){
  if(Math.random() < .5){
    const g = gen(5, "inside", (q, R) => R.out < 0 && R.str === "strong" && R.xfar != null); if(!g) return null;
    const { q, R } = g, c = R.c;
    return MC({ cat:"bv-sure", mq:q, R, set:tvSet(5), stop:"plots", pic:scat(R, { lines:[lineOn(R)] }),
      q:`${ctxLine(R)} The line is used to make two predictions: one when the ${c.xs} is ${uin(c, "x", R.xin)}, and one when it is ${uin(c, "x", R.xfar)}. Which is more reliable?`,
      opts:[`The one for ${uin(c, "x", R.xin)}: it is inside the data`, `The one for ${uin(c, "x", R.xfar)}: it is further along the line`, "Both: they use the same line", "Neither: a line of best fit can't predict"], two:true,
      why:() => `${uin(c, "x", R.xin)} is inside the data (${uin(c, "x", R.xlo)} to ${uin(c, "x", R.xhi)}): interpolation, with points nearby. ${uin(c, "x", R.xfar)} is far outside it: the pattern may not carry on.` });
  }
  for(let t = 0; t < 20; t++){
    const A = galMini("s" + (Math.random() < .5 ? "p" : "n"), false), B = galMini("w" + (Math.random() < .5 ? "p" : "n"), false);
    if(!A || !B) continue;
    const firstStrong = Math.random() < .5, P1 = firstStrong ? A : B, P2 = firstStrong ? B : A;
    const pic = `<div class="sxTwo"><figure>${PX.mini(P1, { line:fitOf(P1) })}<figcaption>A</figcaption></figure><figure>${PX.mini(P2, { line:fitOf(P2) })}<figcaption>B</figcaption></figure></div>`;
    return MC({ cat:"bv-sure", pic, q:`Each scatter plot has a line of best fit. Which line would give the more reliable predictions?`,
      opts:["Plot A", "Plot B", "Equally reliable"], right:firstStrong ? 0 : 1, keep:true, row:true,
      why:() => `<b>${firstStrong ? "A" : "B"}</b>: its points are close to the line (a strong association), so a prediction is close to what really happens. With a weak association the points are spread far from the line, so a prediction is only rough.` });
  }
  return null;
}
const WHYR = { outside:"It is outside the data: the pattern may not carry on", weak:"The association is weak: the points are far from the line", curve:"The points bend: a straight line doesn't fit", out:"An outlier pulls the line away" };
function dpWhy(L){
  const kind = pick(["weak", "outside"]);
  const g = gen(5, kind, (q, R) => R.out < 0 && R.form === "lin" && (kind === "outside" ? R.str === "strong" : R.str === "weak")); if(!g) return null;
  const { q, R } = g, c = R.c, x = kind === "outside" ? R.xfar : R.xin;
  const right = kind === "outside" ? "outside" : "weak", others = ["outside", "weak", "curve", "out"].filter(k => k !== right);
  return MC({ cat:"bv-whyp", mq:q, R, set:tvSet(5), stop:"plots", pic:scat(R, { lines:[lineOn(R)] }),
    q:`${ctxLine(R)} The line is used to predict the ${c.ys} when the ${c.xs} is ${uin(c, "x", x)}. Which reason best explains why this prediction could be wrong?`,
    opts:[WHYR[right]].concat(others.map(k => WHYR[k])), two:true,
    why:() => right === "outside" ? `${uin(c, "x", x)} is outside the data (${uin(c, "x", R.xlo)} to ${uin(c, "x", R.xhi)}): the pattern may not carry on. (The points here are close to a straight line, with no outlier.)`
      : `The points are spread far from the line: a weak association, so the prediction is rough. (It is inside the data, the points don't bend, and there is no outlier.)` });
}
function dpMis(L, kind){
  const nm = pick(NAMES);
  kind = kind || pick(["steep", "extra", "cause"]);
  if(kind === "steep"){
    const S2 = steepPair(); if(!S2) return null;
    const strongA = Math.random() < .5, P1 = strongA ? S2.A : S2.B, P2 = strongA ? S2.B : S2.A, sL = strongA ? "A" : "B", tL = strongA ? "B" : "A";
    return MC({ cat:"bv-mis", pic:twoMinis(P1, P2), q:`${nm} says: <span class="qQ">“${tL} shows a stronger association than ${sL}, because it is steeper.”</span> What is wrong?`,
      opts:[`Strength is how close the points are to a line, not how steep it is: ${sL} is stronger`, "Nothing: a steeper pattern means a stronger association", "Nothing: they are both positive, so the steeper one wins", `${sL} has no association at all`], two:true,
      why:() => `${sL}'s points are closer to a line, so ${sL} is stronger. ${tL} is steeper, but steeper is not stronger.` });
  }
  if(kind === "extra"){
    const g = gen(5, "outside", (q, R) => R.out < 0 && R.str === "strong" && R.c.far); if(!g) return null;
    const { R } = g, c = R.c;
    return MC({ cat:"bv-mis", pic:scat(R, { lines:[lineOn(R)] }),
      q:`${ctxLine(R)} ${nm} used the line to predict the ${c.ys} when the ${c.xs} is ${uin(c, "x", R.xfar)}, and said: <span class="qQ">“The association is strong, so this prediction is reliable.”</span> What is wrong?`,
      opts:[`${uin(c, "x", R.xfar)} is far outside the data: the pattern may not carry on (extrapolation)`, "Nothing: a strong association always gives a reliable prediction", "The association is weak, not strong", "A line of best fit can only be used for values in the table"], two:true,
      why:() => `${fillLH(c.far.why, R)} A strong association inside the data says nothing about far outside it.` });
  }
  const g = one4((q, R) => R.form === "lin" && R.out < 0 && R.str === "strong" && R.c.q); if(!g) return null;
  const { R } = g, c = R.c;
  return MC({ cat:"bv-mis", pic:scat(R), q:`${ctxLine(R)} ${nm} says: <span class="qQ">“The association is strong, so the ${c.xs} must cause the change in the ${c.ys}.”</span> What is wrong?`,
    opts:["A strong association is not proof of a cause: something else could affect both", "Nothing: a strong association proves a cause", `The association is ${R.dir === "pos" ? "negative" : "positive"}, not ${DIRW[R.dir]}`, "The points should be joined first"], two:true,
    why:() => `A scatter plot shows an association, however strong. A cause needs more: an experiment that changes the ${c.xs} on purpose and keeps everything else the same.` });
}
