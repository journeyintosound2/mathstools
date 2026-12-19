
/* =====================================================================
   SCALE FACTOR AND MISSING SIDES (scope side) — tab 4 of the tool: two
   similar figures (triangles, quadrilaterals, circles) and contexts
   (shadows, nested and crossed triangles, a ramp, a photo)
   ===================================================================== */
const K4SET = { sweet:"whole", mild:"dec", medium:"mix", spicy:"mix" };
/* o: { fig:"tri"|"quad"|"circ"|"mix", ctx:"no"|"ctx", kind (a context), k:"whole"|"dec"|"frac"|"mix", unk:"big"|"small"|"mix", ori:false (the same way round), test(q, R) } */
function gen4(level, o){
  o = o || {};
  const set = { t4fig:o.fig || "tri", t4ctx:o.ctx || "no", t4k:o.k || K4SET[level], t4unk:o.unk || "mix" };
  for(let t = 0; t < 300; t++){
    let q;
    if(o.kind){ const k = SS.k4For(set); q = ctxQ(o.kind, k); }
    else q = makeQ4(set);
    if(!q || q.tab !== 4) continue;
    if(o.kind && q.kind !== o.kind) continue;
    if(!o.kind && o.ctx === "no" && q.kind !== "fig" && q.kind !== "circ") continue;
    if(o.fig === "circ" && q.kind !== "circ") continue;
    if(o.ori === false && q.ori && (q.ori.r || q.ori.m)) q.ori = ORIG;
    const R = derive(q);
    if(R.ans == null || !isFinite(R.ans) || R.ans <= 0) continue;
    if(level === "sweet" && R.kind === "fig" && !isInt(R.ans)) continue;
    /* nested and crossed triangles that read well at the size of a card: not a sliver, the small one not tiny */
    if(q.kind === "nest" && (q.k.v > 2.5 || q.ab / q.bc < .6 || q.ab / q.bc > 1.7)) continue;
    if(q.kind === "cross" && (q.k.v > 2.5 || q.ac < 3 || q.ac / q.ab < .6 || q.ac / q.ab > 1.7)) continue;
    if(o.test && !o.test(q, R)) continue;
    return { q, R };
  }
  const q = DEFQ[4](); return { q, R:derive(q) };
}
const step1Of = R => R.kind === "fig" ? "fig" : R.kind === "circ" ? "two" : "sketch";
const pic4 = (g, H) => ePic(g.q, ssSet(4, { t4fig:g.q.kind === "circ" ? "circ" : "tri" }), step1Of(g.R), { W:480, H:H || 280, u:16, aria:"Two similar figures with the side x to find" });
const model4 = (g, stop, o) => Object.assign({ mq:g.q, R:g.R, set:ssSet(4, { t4fig:g.q.kind === "circ" ? "circ" : "tri" }), stop:stop || "match", start:step1Of(g.R), same:true, view:g.R.kind === "fig" ? "Find a side" : g.R.kind === "circ" ? "Two circles" : "Find a side: " + (CTXN[g.R.kind] || "in context").toLowerCase(),
  maskV:["ans"], hideNums:[g.R.ansT], key:"g4:" + JSON.stringify(g.q).slice(0, 160), ctx:g.R.kind !== "fig" && g.R.kind !== "circ" ? g.R.kind : "" }, o || {});
const uOf = R => R.u ? " " + R.u : "";
const isBig = R => (R.unkIn === 2) === (R.k.v > 1);
/* the usual slips when finding x */
function slips4(R){
  const k = R.k.v, known = R.known, out = [];
  if(R.mis && R.mis.kind === "add") out.push({ x:R.mis.wrong, msg:`You ${R.mis.wrong > known ? "added" : "took away"} the difference (${vs(Math.abs(R.mis.d))}). Similar figures MULTIPLY every side by the scale factor: adding the same amount changes the shape.` });
  if(R.mis && R.mis.kind === "part") out.push({ x:R.mis.wrong, msg:`You used DB as the big triangle's side. DB is only part of it: the big triangle's side is AB = AD + DB.` });
  if(R.unkIn === 2) out.push({ x:known / k, msg:`You divided. x is on the second figure, so it is the first figure's side × k: ${vs(known)} × ${kPlain(R.k)}.` });
  else out.push({ x:known * k, msg:`You multiplied. x is on the first figure, so go back: ÷ k. ${vs(known)} ÷ ${kPlain(R.k)}.` });
  return out;
}
const kOf = R => `k = ${vs(R.p2)} ÷ ${vs(R.p1)} = ${kPlain(R.k)}`;
const xWhy = R => `The matching sides we know both of are ${vs(R.p1)} and ${vs(R.p2)}, so ${kOf(R)}. ` + (R.unkIn === 2
  ? `x is on the second figure: x = ${vs(R.known)} × ${kPlain(R.k)} = ${R.ansT}${uOf(R)}.`
  : `x is on the first figure, so divide: x = ${vs(R.known)} ÷ ${kPlain(R.k)} = ${R.ansT}${uOf(R)}.`);
const figWord = R => R.kind === "photo" ? "rectangles" : R.F1 && R.F1.pts.length === 4 ? "quadrilaterals" : "triangles";
/* is x more or less than the side it matches? */
function kDir(level){
  const g = gen4(level, { ori:level === "sweet" ? false : undefined }), R = g.R, big = R.ans > R.known;
  return MC(Object.assign(model4(g, "match"), { cat:"sk-dir", q:`The two ${figWord(R)} are similar. Without working it out: is ${XV} more or less than ${vs(R.known)}${uOf(R)}?`, pic:pic4(g),
    opts:big ? [`More: ${XV} is on the bigger figure`, `Less: ${XV} is on the smaller figure`] : [`Less: ${XV} is on the smaller figure`, `More: ${XV} is on the bigger figure`], keep:true,
    why:() => `x matches ${vs(R.known)}, and x is on the ${big ? "bigger" : "smaller"} figure, so x is ${big ? "more" : "less"} than ${vs(R.known)}. (It is ${R.ansT}${uOf(R)}.)` }));
}
/* the scale factor from a pair of matching sides */
function kK(level){
  const g = gen4(level, { ori:level === "sweet" ? false : undefined, k:level === "spicy" ? "frac" : undefined }), R = g.R;
  return ONE(Object.assign(model4(g, "match", { maskV:["ans"] }), { cat:"sk-k", q:`The two ${figWord(R)} are similar. What is the scale factor from the first figure to the second?`, pic:pic4(g),
    ans:R.k.v, frac:true, kf:R.k, pre:`${KV} =`,
    slips:[{ x:R.p1 / R.p2, msg:`That's the scale factor from the second figure back to the first. From the first to the second: second ÷ first = ${vs(R.p2)} ÷ ${vs(R.p1)}.` },
      { x:Math.abs(R.p2 - R.p1), msg:`That's the difference between the sides. The scale factor is how many TIMES as long: ${vs(R.p2)} ÷ ${vs(R.p1)}.` }],
    why:() => `Use a pair of matching sides we know both of: ${kOf(R)}.` + (R.k.v < 1 ? " Less than 1: the second figure is a reduction." : "") }));
}
/* find x (Sweet: the scale factor first, then x) */
function kX(level, o){
  o = o || {};
  const g = gen4(level, { ori:level === "sweet" ? false : undefined, unk:o.unk, fig:o.fig || (LVN[level] >= 2 && Math.random() < .35 ? "quad" : "tri") }), R = g.R;
  const q = `The two ${figWord(R)} are similar. Find ${XV}.`;
  if(o.frame){
    return MULTI(Object.assign(model4(g, "match", { maskV:["ans"] }), { cat:R.unkIn === 2 ? "sk-xbig" : "sk-xsmall", q:q + ` Find the scale factor first.`, pic:pic4(g),
      ans:[R.k.v, R.ans], labs:[`${KV} =`, `${XV} =`], units:["", R.u], frac:[true, false], kf:[R.k, null], noSwap:true,
      slips:[[{ x:R.p1 / R.p2, msg:`The scale factor goes from the first figure to the second: ${vs(R.p2)} ÷ ${vs(R.p1)}.` }], slips4(R)], why:() => xWhy(R) }));
  }
  return ONE(Object.assign(model4(g, "k"), { cat:R.unkIn === 2 ? "sk-xbig" : "sk-xsmall", q, pic:pic4(g), ans:R.ans, unit:R.u, pre:`${XV} =`, slips:slips4(R), why:() => xWhy(R) }));
}
/* which calculation finds x? */
function kWhich(level){
  const g = gen4(level, { ori:level === "sweet" ? false : undefined }), R = g.R, kp = kPlain(R.k), kn = R.known;
  const right = R.unkIn === 2 ? `${vs(kn)} × ${kp}` : `${vs(kn)} ÷ ${kp}`, other = R.unkIn === 2 ? `${vs(kn)} ÷ ${kp}` : `${vs(kn)} × ${kp}`;
  const d = Math.abs(R.p2 - R.p1), add = `${vs(kn)} ${R.ans > kn ? "+" : "−"} ${vs(d)}`;
  const opts = distinct([right, other, add, `${vs(kn)} × ${kp} × ${kp}`]);
  return MC(Object.assign(model4(g, "match"), { cat:"sk-which", q:`The two ${figWord(R)} are similar, and the scale factor from the first to the second is ${KS(R.k)}. Which calculation finds ${XV}?`, pic:pic4(g),
    opts:opts.map(M), two:true, why:() => (R.unkIn === 2 ? `x is on the second figure: the first figure's side × k.` : `x is on the first figure: go back, ÷ k.`) + ` x = ${right} = ${R.ansT}${uOf(R)}.` }));
}
/* a context: shadows, a photo, nested and crossed triangles, a ramp */
const CTX_BY = { sweet:["photo", "shadow"], mild:["photo", "shadow", "nest"], medium:["nest", "cross", "ramp", "shadow"], spicy:["nest", "cross", "ramp", "shadow", "photo"] };
const CTXQ = {
  shadow:R => R.unkIn === 2 && R.oth === 2 ? `A stick ${vs(R.F1.vals[2])} m tall casts a shadow ${vs(R.F1.vals[0])} m long. At the same time a tree casts a shadow ${vs(R.F2.vals[0])} m long. How tall is the tree?`
    : `A stick ${vs(R.F1.vals[2])} m tall casts a shadow ${vs(R.F1.vals[0])} m long. At the same time a tree ${vs(R.F2.vals[2])} m tall casts a shadow. How long is the tree's shadow?`,
  photo:R => `A photo ${vs(R.F1.vals[0])} cm wide and ${vs(R.F1.vals[1])} cm tall is enlarged to ${vs(R.F2.vals[0])} cm wide. How tall is the enlargement?`,
  nest:R => `DE is parallel to BC. Find ${XV}.`,
  cross:R => `AB is parallel to DE. Find ${XV}.`,
  ramp:R => `A ramp rises ${vs(R.F1.vals[1])} m over a run of ${vs(R.F1.vals[0])} m. A support stands straight up ${vs(R.F2.vals[0])} m from the bottom of the ramp. How tall is the support?`
};
function kCtx(level, kind){
  kind = kind || pick(CTX_BY[level]);
  const g = gen4(level, { kind, k:level === "sweet" ? "whole" : level === "mild" ? "dec" : "mix" }), R = g.R;
  if(!R.F1) return kX(level);
  const stop = "match";
  const sl = slips4(R);
  return ONE(Object.assign(model4(g, stop), { cat:"sk-ctx", q:CTXQ[R.kind](R), pic:pic4(g, 300), ans:R.ans, unit:R.u, pre:R.kind === "nest" || R.kind === "cross" ? `${XV} =` : "", slips:sl,
    why:() => ({ shadow:"The sun's rays are parallel and both stand straight up, so the triangles are similar. ", photo:"An enlargement is similar to the original. ",
      nest:"△ADE and △ABC share the angle at A, and DE ∥ BC gives equal corresponding angles: they are similar. Use the whole side AB = AD + DB. ",
      cross:"The angles at C are vertically opposite and AB ∥ DE gives equal alternate angles: the triangles are similar. ",
      ramp:"The support and the ramp's high end both stand straight up, and they share the angle at the bottom: the triangles are similar. " }[R.kind] || "") + xWhy(R) }));
}
/* circles: every length × k */
function kCirc(level){
  const g = gen4(level, { fig:"circ", test:(q, R) => (level === "mild" ? q.ask === "d" : true) && (level === "mild" ? isInt(q.k.v * 2) : true) }), R = g.R, c = R.ask === "C";
  const what = c ? "circumference" : "diameter", from = R.giv === 1 ? "small" : "big", to = R.giv === 1 ? "big" : "small";
  const op = R.giv === 1 ? "×" : "÷";
  return ONE(Object.assign(model4(g, "k"), { cat:"sk-circ",
    q:`A small circle has radius ${vs(R.r1)} cm and a big circle has radius ${vs(R.r2)} cm. The ${from} circle's ${what} is ${vs(R.gv)} cm. Use the scale factor to find the ${to} circle's ${what}${c ? " (to 1 decimal place)" : ""}.`,
    pic:pic4(g), ans:R.ans, unit:"cm", dp:c ? 1 : null, tol:c ? .1 : null,
    slips:[{ x:R.giv === 1 ? R.gv / R.k.v : R.gv * R.k.v, msg:`The scale factor goes from the small circle to the big one: ${vs(R.r2)} ÷ ${vs(R.r1)} = ${kPlain(R.k)}. Going ${R.giv === 1 ? "up to the big one, multiply" : "back to the small one, divide"}.` },
      { x:R.giv === 1 ? R.r2 : R.r1, msg:`That's the radius. The question asks for the ${what}.` }],
    why:() => `All circles are similar. k = ${vs(R.r2)} ÷ ${vs(R.r1)} = ${kPlain(R.k)}, and every length (radius, diameter, circumference) is × k. ${vs(R.gv)} ${op} ${kPlain(R.k)} = ${R.ansT} cm.` }));
}
/* work backwards: from the image to the original, with no picture */
function kBack(level){
  const k = pick(level === "spicy" ? [RAT(5, 2), RAT(3, 2), RAT(4, 3), RAT(2, 3)] : [RAT(3), RAT(5, 2), RAT(3, 2)]);
  const s1 = rnd(2, 9) * k.d, s2 = s1 * k.v;
  if(!isInt(s2 * 10) || s1 === s2) return kBack(level);
  const nm = pick(["A logo", "A design", "A map", "A poster", "A tile pattern"]);
  return ONE({ cat:"sk-back", q:`${nm} is ${k.v > 1 ? "enlarged" : "reduced"} with a scale factor of ${KS(k)}. A side of the new figure is ${vs(s2)} cm. How long is the matching side of the original?`,
    ans:s1, unit:"cm",
    slips:[{ x:s2 * k.v, msg:`That multiplies again. Going back from the new figure to the original, divide by the scale factor: ${vs(s2)} ÷ ${kPlain(k)}.` }, { x:s2 - k.v, msg:`Divide by the scale factor, don't take it away.` }],
    why:() => `new = original × ${kPlain(k)}, so original = new ÷ ${kPlain(k)} = ${vs(s2)} ÷ ${kPlain(k)} = ${vs(s1)} cm.` });
}
/* spot the mistake */
function kMis(level){
  const nm = pick(NAMESP);
  if(LVN[level] >= 2 && Math.random() < .5){
    const g = gen4(level, { kind:"nest", k:"mix" }), R = g.R, q = g.q;
    if(R.mis && R.mis.kind === "part" && R.mis.wrong > 0){
      return MC({ cat:"sk-mis", q:`DE is parallel to BC. ${nm} worked out k = DB ÷ AD = ${vs(q.db)} ÷ ${vs(q.ad)}, so ${XV} = ${vs(q.de)} × ${kPlain(R.mis.wrongK)} = ${vs(R.mis.wrong)}. What went wrong?`, pic:pic4(g, 300),
        opts:[`The big triangle's side is AB = AD + DB = ${vs(q.ab)}, not DB: k = ${vs(q.ab)} ÷ ${vs(q.ad)}`, `Nothing: ${XV} = ${vs(R.mis.wrong)}`, `${XV} should be ${vs(q.de)} + ${vs(q.db)}`, `k should be AD ÷ DB`], two:true,
        why:() => `The two similar triangles are △ADE and △ABC: the big one's side is the whole of AB = ${vs(q.ab)}. k = ${vs(q.ab)} ÷ ${vs(q.ad)} = ${kPlain(R.k)}, so x = ${vs(q.de)} × ${kPlain(R.k)} = ${R.ansT}.` });
    }
  }
  const g = gen4(level === "sweet" ? "mild" : level, { ori:false, unk:"big", test:(q, R) => R.mis && R.mis.kind === "add" && R.mis.wrong > 0 && R.unkIn === 2 }), R = g.R, m = R.mis;
  return MC({ cat:"sk-mis", q:`The two ${figWord(R)} are similar. ${nm} said: "${vs(R.p1)} went up by ${vs(Math.abs(m.d))} to ${vs(R.p2)}, so ${XV} = ${vs(R.known)} + ${vs(Math.abs(m.d))} = ${vs(m.wrong)}." What went wrong?`, pic:pic4(g),
    opts:[`Similar figures multiply, they don't add: k = ${vs(R.p2)} ÷ ${vs(R.p1)} = ${kPlain(R.k)}, so ${XV} = ${vs(R.known)} × ${kPlain(R.k)}`, `Nothing: ${XV} = ${vs(m.wrong)}`, `${XV} should be ${vs(R.known)} − ${vs(Math.abs(m.d))}`, `${XV} should be ${vs(R.known)} × ${vs(Math.abs(m.d))}`], two:true,
    why:() => `Adding the same amount to every side changes the shape. ${kOf(R)}, so x = ${vs(R.known)} × ${kPlain(R.k)} = ${R.ansT}${uOf(R)}.` });
}
