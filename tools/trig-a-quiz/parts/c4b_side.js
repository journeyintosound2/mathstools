/* =====================================================================
   FIND A SIDE — "find unknown sides (the angle may be in degrees and
   minutes)" and practical problems. The model: the tool's tab 4 for THIS
   triangle (sketch, name the sides, the 1-triangle scaled, the equation,
   the calculator's keys), stopping before the answer, whose figures read
   "?" until the question is checked.
   ===================================================================== */
const dpWords = dp => dp === 1 ? "to 1 decimal place" : dp === 2 ? "to 2 decimal places" : "to the nearest whole number";
/* the model's stop: Sweet shows the calculator's keys, Mild and Medium the equation */
const stop4 = level => level === "sweet" ? "calc" : "eq";
const model4 = (g4, level, stop) => ({ mq:g4.q, R:g4.R, set:g4.set, stop:stop || stop4(level), maskV:["x", "cres"], view:g4.R.c ? "Sketch it, then scale the 1-triangle" : "Scale the 1-triangle" });
/* the working, in words */
function sideWhy(R, dp){
  const A = angS(R.a), fnA = `${R.fn} ${A}`, kv = vs(R.kv), u = R.u ? " " + R.u : "", xr = fx(R.x, dp);
  const named = `From the ${A} angle, ${kv}${u} is the ${NAME[R.known]} and ${R.c ? "the side you want" : "x"} is the ${NAME[R.want]}: ${ratioWords(R.fn)} is ${R.fn}. `;
  return named + (R.mode === "mul" ? `${fnA} = x ÷ ${kv}, so x = ${kv} × ${fnA} ≈ ${xr}${u}.` : `${fnA} = ${kv} ÷ x, so x = ${kv} ÷ ${fnA} ≈ ${xr}${u}.`);
}
const sideQ = (R, dp) => R.c ? `${R.c.intro[R.known](vs(R.kv))} ${R.c.angle(angS(R.a))} ${R.c.ask[R.want]} Give your answer ${dpWords(dp)}.` : `Find ${XV}. Give your answer ${dpWords(dp)}.`;
/* one side to find: o = { unk, ctx, ang, turn, dp, cat } */
function sideItem(level, o){
  const dp = o.dp || 1, g4 = gen4({ unk:o.unk, ctx:o.ctx, ang:o.ang, turn:o.turn, dp, fn:o.fn, small:level === "sweet" });
  const R = g4.R, sl = sideSlips(R);
  const cat = o.cat || (o.ang === "min" ? "tr-smin" : R.c ? "tr-sctx" : R.mode === "mul" ? "tr-top" : "tr-bot");
  return ONE(Object.assign({ cat, q:sideQ(R, dp), pic:R.c ? "" : pic4(R), ans:rd(R.x, dp), dp, unit:R.u, pre:R.c ? "" : `${XV} ≈`, slips:sl.slips, nudges:sl.nudges,
    why:() => sideWhy(R, dp) }, model4(g4, level)));
}
function sTop(level, o){ return sideItem(level, Object.assign({ unk:"top", ctx:"no", turn:level !== "sweet" }, o || {})); }
function sBot(level, o){ return sideItem(level, Object.assign({ unk:"bot", ctx:"no", turn:level !== "sweet" }, o || {})); }
function sCtx(level, o){ return sideItem(level, Object.assign({ unk:level === "sweet" ? "top" : "mix", ctx:"ctx" }, o || {})); }
function sMin(level, o){ return sideItem(level, Object.assign({ unk:level === "mild" ? "top" : "mix", ctx:level === "spicy" ? "mix" : "no", ang:"min", turn:true, dp:level === "mild" ? 1 : 2 }, o || {})); }
/* Sweet: a frame — first the number that multiplies, then the answer */
function sFrame(level){
  const g4 = gen4({ unk:"top", ctx:"no", dp:1, small:true }), R = g4.R, A = angS(R.a), sl = sideSlips(R);
  return MULTI(Object.assign({ cat:"tr-top", q:`Find ${XV}. Fill in the equation, then give ${XV} to 1 decimal place.`, pic:pic4(R), ans:[R.kv, rd(R.x, 1)], dp:[null, 1],
    labs:[`${XV} =`, `${XV} ≈`], units:[`× ${R.fn} ${A}`, R.u], slips:[[{ x:R.T[R.third], msg:`That's the side you don't need. From the ${A} angle, the side you know is the ${NAME[R.known]}.` }], sl.slips], nudges:[[], sl.nudges],
    why:() => sideWhy(R, 1) }, model4(g4, level)));
}
/* which equation finds x? */
function sEq(level){
  const g4 = gen4({ unk:level === "sweet" ? "top" : "mix", ctx:"no", turn:level !== "sweet", dp:1 }), R = g4.R, A = angS(R.a), kv = vs(R.kv), fn = R.fn;
  const E = (op, f) => M(`<i>x</i> = ${op === "×" ? `${kv} × ${f} ${A}` : op === "÷" ? `${kv} ÷ ${f} ${A}` : `${f} ${A} ÷ ${kv}`}`);
  const others = ["sin", "cos", "tan"].filter(g => g !== fn);
  const right = E(R.mode === "mul" ? "×" : "÷", fn);
  const opts = distinct([right, E(R.mode === "mul" ? "÷" : "×", fn), E("/", fn), E(R.mode === "mul" ? "×" : "÷", others[0]), E(R.mode === "mul" ? "×" : "÷", others[1])]).slice(0, 4);
  return MC(Object.assign({ cat:"tr-eq", q:`Which equation finds ${XV}?`, pic:pic4(R), opts, two:true,
    why:() => sideWhy(R, 1) }, model4(g4, level, "name")));
}
/* two sides from one angle and one side */
function sTwo(level){
  const g4 = gen4({ unk:"mix", ctx:"no", turn:true, dp:1, test:(q, R) => R.T[R.third] > .5 && Math.abs(R.T[R.third] - R.x) > .3 }), R = g4.R, A = angS(R.a);
  const y = R.T[R.third], G = { hyp:"AB", opp:"BC", adj:"AC" }, labs = {};
  labs[G[R.known]] = { t:sideLabT(R.kv, R.u) }; labs[G[R.want]] = { t:"x", c:PC.COL.unk }; labs[G[R.third]] = { t:"y", c:PC.COL.unk };
  const sl = sideSlips(R);
  const fy = ratioFor(R.known, R.third), ky = R.third === RAT[fy][0] ? "mul" : "div";
  return MULTI({ cat:"tr-two", q:`Find ${XV} and <i class="mv cUnk">y</i>, each to 1 decimal place.`, pic:PC.tri({ opp:R.T.opp, adj:R.T.adj, ori:R.ori, mark:"A", angLab:A, labs }), ans:[rd(R.x, 1), rd(y, 1)], dp:1,
    labs:[`${XV} ≈`, `<i class="mv cUnk">y</i> ≈`], units:[R.u, R.u], slips:[sl.slips, [{ x:R.x, msg:"That's x." }]], nudges:[sl.nudges, []],
    why:() => sideWhy(R, 1) + ` For y, the ${NAME[R.third]}: ${ratioWords(fy)} is ${fy}, so y = ${vs(R.kv)} ${ky === "mul" ? "×" : "÷"} ${fy} ${A} ≈ ${fx(y, 1)}${R.u ? " " + R.u : ""}. (Or Pythagoras with x.)` });
}
/* spot the mistake: someone's working, with one slip */
function sMis(level){
  const g4 = gen4({ unk:"mix", ctx:level === "spicy" ? "mix" : "no", turn:true, dp:1, ang:level === "spicy" && Math.random() < .3 ? "min" : "deg" }), R = g4.R, A = angS(R.a), kv = vs(R.kv), fn = R.fn, who = pick(NAMESP);
  const kinds = ["ratio", "op", "upside", "rad"].concat(R.a.m ? ["min", "min"] : []);
  const kind = pick(kinds), mul = R.mode === "mul", u = R.u ? " " + R.u : "";
  const other = pick(["sin", "cos", "tan"].filter(g => g !== fn));
  let work, right, wrongs;
  const ok = `${mul ? `${kv} × ${fn} ${A}` : `${kv} ÷ ${fn} ${A}`}`;
  if(kind === "ratio"){
    const v = mul ? R.kv * FN[other](R.av) : R.kv / FN[other](R.av);
    work = `${other} ${A} = … so x = ${mul ? `${kv} × ${other} ${A}` : `${kv} ÷ ${other} ${A}`} ≈ ${fx(v, 1)}${u}`;
    right = `${who} used ${other}. From the ${A} angle the two sides are the ${NAME[R.known]} and the ${NAME[R.want]}, so it's ${fn}: x = ${ok} ≈ ${fx(R.x, 1)}${u}.`;
  } else if(kind === "op"){
    const v = mul ? R.kv / R.fv : R.kv * R.fv;
    work = `${fn} ${A} = ${mul ? `x ÷ ${kv}` : `${kv} ÷ x`}, so x = ${mul ? `${kv} ÷ ${fn} ${A}` : `${kv} × ${fn} ${A}`} ≈ ${fx(v, 1)}${u}`;
    right = mul ? `x is on top, so ${who} should multiply both sides by ${kv}: x = ${ok} ≈ ${fx(R.x, 1)}${u}.` : `x is underneath: multiply both sides by x, then divide by ${fn} ${A}: x = ${ok} ≈ ${fx(R.x, 1)}${u}.`;
  } else if(kind === "upside"){
    const v = R.fv / R.kv;
    work = `x = ${fn} ${A} ÷ ${kv} ≈ ${fx(v, 3)}${u}`;
    right = `${who} wrote the ratio upside down. x = ${ok} ≈ ${fx(R.x, 1)}${u}. (A side of ${fx(v, 3)}${u} is far too small for this triangle.)`;
  } else if(kind === "rad"){
    const rv = radV[fn](R.av), v = mul ? R.kv * rv : R.kv / rv;
    work = `x = ${ok} ≈ ${fx(v, 1)}${u}`;
    right = `The working is right, but the calculator was in radians. In degrees, x = ${ok} ≈ ${fx(R.x, 1)}${u}.`;
  } else {
    const ad = R.a.d + R.a.m / 100, v = mul ? R.kv * FN[fn](ad) : R.kv / FN[fn](ad);
    work = `x = ${mul ? `${kv} × ${fn} ${R.a.d}.${String(R.a.m).padStart(2, "0")}°` : `${kv} ÷ ${fn} ${R.a.d}.${String(R.a.m).padStart(2, "0")}°`} ≈ ${fx(v, 1)}${u}`;
    right = `${A} isn't ${R.a.d}.${String(R.a.m).padStart(2, "0")}°: ${R.a.m} minutes is ${R.a.m}/60 of a degree. With the °′″ key, x = ${ok} ≈ ${fx(R.x, 1)}${u}.`;
  }
  wrongs = {
    ratio:"The ratio: the sides here need a different one", op:"Multiplying where it should divide (or the other way round)", upside:"The ratio is upside down",
    rad:"The calculator was in radians, not degrees", min:"The minutes were typed as a decimal"
  };
  const opts = [wrongs[kind]].concat(shuffle(Object.keys(wrongs).filter(k => k !== kind && (k !== "min" || R.a.m))).slice(0, 3).map(k => wrongs[k]));
  return MC(Object.assign({ cat:"tr-smis", q:`${who} found ${R.c ? "the answer" : XV} like this: <span class="wk">${work}</span>. What went wrong?` + (R.c ? ` <span class="qCtx">(${R.c.intro[R.known](vs(R.kv))} ${R.c.angle(A)} ${R.c.ask[R.want]})</span>` : ""),
    pic:R.c ? "" : pic4(R), opts, why:() => right }, level === "medium" ? model4(g4, level, "eq") : {}));
}
