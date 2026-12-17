/* =====================================================================
   FIND AN ANGLE — "find an angle from one of its ratios using digital
   tools" and "find unknown angles, including in degrees and minutes".
   The model: the tool's tab 5 for THIS triangle (sketch, name the sides,
   shrink it so the bottom side is 1, turn a 1-triangle until its ratio
   is right, then sin⁻¹, cos⁻¹ or tan⁻¹), stopping before the angle,
   whose figures read "?" until the question is checked.
   ===================================================================== */
const stop5 = level => level === "sweet" ? "inv" : "sweep";
const model5 = (g5, level, stop) => ({ mq:g5.q, R:g5.R, set:g5.set, stop:stop || stop5(level), maskV:["ans", "a1", "sw", "rA", "dms"], view:g5.R.c ? "Sketch it, then undo the ratio" : "Undo the ratio" });
const ZW = "\u200b";
function angWhy(R, how){
  const fn = R.fn, vt = vs(R.vt), vb = vs(R.vb), rA = roundAng(R.ans, how);
  return `From θ, ${vt} is the ${NAME[R.top]} and ${vb} is the ${NAME[R.bot]}: ${ratioWords(fn)} is ${fn}. ${fn} θ = ${vt} ÷ ${vb}, so θ = ${fn}⁻¹(${vt} ÷ ${vb}) = ${calcShow(R.ans)}°…` +
    (how === "min" ? ` = ${R.dmsS}, so θ ≈ ${rA.s} to the nearest minute.` : `, so θ ≈ ${rA.s}.`);
}
const angQ = (R, how) => R.c ? `${R.c.intro[R.k[0].r](vs(R.k[0].v))} ${R.c.fact[R.k[1].r](vs(R.k[1].v))} ${R.c.askA} Give the angle ${how === "min" ? "to the nearest minute" : "to the nearest degree"}.`
  : `Find the angle θ ${how === "min" ? "to the nearest minute" : "to the nearest degree"}.`;
/* two sides to an angle: o = { ctx, ar, turn, cat } */
function angItem(level, o){
  const how = o.ar || "deg", g5 = gen5({ ctx:o.ctx || "no", ar:how, turn:o.turn, fn:o.fn }), R = g5.R, sl = angSlips(R);
  const cat = o.cat || (R.c ? "tr-actx" : how === "min" ? "tr-amin" : "tr-ang");
  const base = Object.assign({ cat, q:angQ(R, how), pic:R.c ? "" : pic5(R), why:() => angWhy(R, how) }, model5(g5, level));
  if(how === "min") return DMS(Object.assign(base, { v:R.ans, pre:"θ ≈", slips:sl.slips, nudges:sl.nudges }));
  return ONE(Object.assign(base, { ans:Math.round(R.ans), dp:0, unit:"°", pre:"θ ≈", slips:sl.slips, nudges:sl.nudges }));
}
function aTwo(level, o){ return angItem(level, Object.assign({ ctx:"no", turn:level !== "sweet" }, o || {})); }
function aCtx(level, o){ return angItem(level, Object.assign({ ctx:"ctx", ar:level === "medium" || level === "spicy" ? "min" : "deg" }, o || {})); }
function aMin(level, o){ return angItem(level, Object.assign({ ctx:level === "spicy" ? "mix" : "no", ar:"min", turn:true }, o || {})); }
/* from a ratio's value to the angle */
function aInv(level){
  let fn, r, how = level === "medium" || level === "spicy" ? "min" : "deg";
  if(level === "sweet" && Math.random() < .5){ [fn, r] = pick([["sin", .5], ["cos", .5], ["tan", 1], ["sin", .8], ["tan", .75], ["cos", .6]]); }
  else {
    for(let t = 0; t < 80; t++){
      fn = pick(["sin", "cos", "tan"]);
      r = fn === "tan" ? rd(.2 + Math.random() * 2.8, 2) : rd(.12 + Math.random() * .82, level === "sweet" ? 1 : 2);
      const a = INV[fn](r);
      if(a < 8 || a > 82 || (how === "min" ? edgyMin(a) : edgy(a, 0))) continue;
      break;
    }
  }
  const [tp, bt] = RAT[fn], vb = 10, vt = rd(r * 10, 4);
  const q5 = { tab:5, fn, ctx:null, k:[{ r:tp, v:vt }, { r:bt, v:vb }], ori:ORIS[0], u:ZW };
  const R = derive(q5), sl = angSlips(R), th = R.ans;
  const g5 = { q:q5, R, set:trSet(5, { ar:how }) };
  const base = Object.assign({ cat:"tr-inv", q:`${fn} θ = ${V(r)}. Find the acute angle θ ${how === "min" ? "to the nearest minute" : "to the nearest degree"}.`,
    why:() => `θ = ${fn}⁻¹(${V(r)}) = ${calcShow(th)}°…` + (how === "min" ? ` = ${R.dmsS}, so θ ≈ ${roundAng(th, "min").s}.` : `, so θ ≈ ${Math.round(th)}°.`) + ` On the calculator: SHIFT ${fn} ${V(r)} =.` },
    model5(g5, level), { view:"A 1-triangle with this ratio" });
  const slips = sl.slips.filter(s => !/upside down/.test(s.msg)).concat([{ x:FN[fn](r), msg:`That's ${fn} ${V(r)}°, not ${fn}⁻¹(${V(r)}). Press SHIFT first for ${fn}⁻¹.` }]);
  if(how === "min") return DMS(Object.assign(base, { v:th, pre:"θ ≈", slips, nudges:sl.nudges }));
  return ONE(Object.assign(base, { ans:Math.round(th), dp:0, unit:"°", pre:"θ ≈", slips, nudges:sl.nudges }));
}
/* degrees and minutes */
const DMSFR = [[.1, 6], [.2, 12], [.25, 15], [.3, 18], [.4, 24], [.5, 30], [.6, 36], [.7, 42], [.75, 45], [.8, 48], [.9, 54], [.35, 21], [.45, 27], [.55, 33], [.65, 39], [.85, 51], [.05, 3], [.15, 9]];
function aDms(level){
  const d = rnd(12, 78);
  if(level === "sweet" || level === "mild"){
    const [f, m] = pick(level === "sweet" ? DMSFR.slice(0, 11) : DMSFR), v = d + f;
    return DMS({ cat:"tr-dms", q:`Write ${V(v)}° in degrees and minutes.`, v, pre:`${V(v)}° =`,
      slips:[{ x:d + Math.round(f * 100) / 60, msg:`${V(v)}° isn't ${d}°${Math.round(f * 100)}′: the decimal is a part of a degree, and a degree has 60 minutes.` }],
      why:() => `${V(v)}° is ${d}° and ${V(f)} of a degree. ${V(f)} × 60 = ${m} minutes, so ${V(v)}° = ${d}°${m}′.` });
  }
  if(level === "medium"){
    if(Math.random() < .5){
      const m = pick([15, 30, 45, 12, 24, 36, 48, 6, 54, 21, 39]), v = d + m / 60;
      return ONE({ cat:"tr-dms", q:`Write ${d}°${m}′ in degrees, as a decimal (to 2 decimal places if it doesn't stop).`, ans:rd(v, 2), dp:2, unit:"°", pre:`${d}°${m}′ =`,
        slips:[{ x:d + m / 100, msg:`${m} minutes is ${m}/60 of a degree, not 0.${String(m).padStart(2, "0")}.` }],
        why:() => `${m}′ = ${m} ÷ 60 = ${V(rd(m / 60, 4))} of a degree, so ${d}°${m}′ = ${V(rd(v, 4))}°.` });
    }
    const v = rd(d + .02 + Math.random() * .96, 2);
    if(edgyMin(v)) return aDms(level);
    return DMS({ cat:"tr-dms", q:`Write ${V(v)}° to the nearest minute.`, v, pre:`${V(v)}° ≈`,
      slips:[{ x:d + Math.floor((v - d) * 60) / 60, msg:`Round the minutes: ${V(rd((v - d) * 60, 1))}′ is nearer ${nearestMin(v).m}′.` }],
      why:() => `${V(rd(v - d, 2))} × 60 = ${V(rd((v - d) * 60, 2))} minutes, which rounds to ${nearestMin(v).m}′. So ${V(v)}° ≈ ${angS(nearestMin(v))}.` });
  }
  /* Spicy: which is bigger? */
  const m = pick([10, 20, 40, 50, 15, 45, 30, 12, 24]), dec = d + m / 100, mv = d + m / 60;
  const big = mv > dec ? `${d}°${m}′` : `${V(dec)}°`;
  return MC({ cat:"tr-dms", q:`Which angle is bigger: ${V(dec)}° or ${d}°${m}′?`, opts:[big, mv > dec ? `${V(dec)}°` : `${d}°${m}′`, "They are equal"], keep:false, row:true,
    why:() => `${d}°${m}′ = ${d} + ${m}/60 = ${V(rd(mv, 3))}°, so ${big} is bigger. ${m} minutes is not 0.${String(m).padStart(2, "0")} of a degree.` });
}
/* the other acute angle */
function aOther(level){
  const g5 = gen5({ ctx:"no", ar:"min", turn:true }), R = g5.R, th = nearestMin(R.ans), tv = angV(th), ov = 90 - tv;
  return DMS({ cat:"tr-other", q:`In this triangle θ ≈ ${angS(th)}. What is the other acute angle, to the nearest minute?`, pic:pic5(R, { mark2:{ at:"B", lab:"?", col:PC.COL.muted } }), v:ov, pre:"other angle ≈",
    slips:[{ x:90 - th.d - th.m / 100, msg:`90° − ${angS(th)}: 90° is 89°60′. Take ${th.m}′ from 60′.` }, { x:180 - tv, msg:"The angles of a triangle add to 180°, but one is the right angle (90°): the other two add to 90°." }],
    why:() => `The angles add to 180° and one is 90°, so the two acute angles add to 90°: 90° − ${angS(th)} = 89°60′ − ${angS(th)} = ${angS(nearestMin(ov))}.` });
}
/* spot the mistake */
function aMis(level){
  const g5 = gen5({ ctx:"no", ar:"min", turn:true }), R = g5.R, who = pick(NAMESP), fn = R.fn, vt = vs(R.vt), vb = vs(R.vb), th = R.ans;
  const others = ["sin", "cos", "tan"].filter(g => g !== fn && (g === "tan" || R.rv <= 1)), other = pick(others);
  const kinds = (others.length ? ["ratio"] : []).concat(["rad", "dec", "early"], fn === "tan" ? ["upside"] : []);
  const kind = pick(kinds);
  let work, right;
  const dms = roundAng(th, "min").s;
  if(kind === "ratio"){ const v = INV[other](R.rv); work = `θ = ${other}⁻¹(${vt} ÷ ${vb}) ≈ ${fx(v, 2)}°`; right = `${who} used ${other}⁻¹. ${vt} is the ${NAME[R.top]} and ${vb} the ${NAME[R.bot]}, so it's ${fn}: θ ≈ ${dms}.`; }
  else if(kind === "rad"){ const v = fn === "tan" ? Math.atan(R.rv) : fn === "sin" ? Math.asin(R.rv) : Math.acos(R.rv); work = `θ = ${fn}⁻¹(${vt} ÷ ${vb}) ≈ ${fx(v, 4)}`; right = `The calculator was in radians. In degrees θ ≈ ${dms}.`; }
  else if(kind === "dec"){ const d = Math.floor(th), dp2 = Math.round((th - d) * 100); work = `θ = ${fn}⁻¹(${vt} ÷ ${vb}) ≈ ${d}.${String(dp2).padStart(2, "0")}° = ${d}°${dp2}′`; right = `0.${String(dp2).padStart(2, "0")} of a degree isn't ${dp2} minutes: it's 0.${String(dp2).padStart(2, "0")} × 60 ≈ ${Math.round((th - d) * 60)}′. θ ≈ ${dms}.`; }
  else if(kind === "early"){ const rr = rd(R.rv, 1), v = INV[fn](rr); work = `${vt} ÷ ${vb} ≈ ${V(rr)}, θ = ${fn}⁻¹(${V(rr)}) ≈ ${roundAng(v, "min").s}`; right = `${who} rounded ${vt} ÷ ${vb} to ${V(rr)} first. With the full value (${ap4(R.rv)}…) θ ≈ ${dms}.`; }
  else { const v = INV.tan(R.vb / R.vt); work = `θ = tan⁻¹(${vb} ÷ ${vt}) ≈ ${roundAng(v, "min").s}`; right = `The ratio is upside down: tan θ = opposite ÷ adjacent = ${vt} ÷ ${vb}. That gave the other angle. θ ≈ ${dms}.`; }
  const W = { ratio:"The wrong ratio (the wrong inverse key)", rad:"The calculator was in radians", dec:"Decimal degrees written as minutes", early:"Rounding too early", upside:"The ratio upside down" };
  const opts = [W[kind]].concat(shuffle(Object.keys(W).filter(k => k !== kind && (k !== "upside" || fn === "tan"))).slice(0, 3).map(k => W[k]));
  return MC(Object.assign({ cat:"tr-amis", q:`${who} found θ like this: <span class="wk">${work}</span>. What went wrong?`, pic:pic5(R), opts, why:() => right }, level === "medium" ? model5(g5, level, "sweep") : {}));
}
