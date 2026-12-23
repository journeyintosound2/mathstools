/* =====================================================================
   MIXED (scope mix) — both papers in turn, with questions that ask first
   "cover or fill?": an area or a volume, and in which unit; the same can
   or box, covered or filled (the unit isn't given, and the model waits,
   because it would say which one it is); and surface areas from Unroll It
   and Open It Out (the Area A quizzes' own question makers).
   ===================================================================== */
const NEEDC = { sweet:["fish", "tank", "trough", "pool"], mild:["pool", "feed", "shed", "skip", "tank"], medium:["steps", "pipe", "skip", "shed", "feed"], spicy:["pipe", "stand", "cheese", "steps"] };
function xNeed(level){
  const c = pick(NEEDC[level]), q = lCtx(c); if(!q) return null; const R = LB.derive(q), u = R.u, C = R.C, j = pick(C.cf), f = j[1] === "f", job = lc(j[0]);
  return MC(lModel(q, R, "cover", "cover", { cat:"vx-need", key:"need" + c + j[1], after:true, only:["cover"], view:"Cover or fill?", two:true, q:`This is ${THING[c]}. The question is about <b>${job}</b>. Do you work out an area or a volume, and in which unit?`, pic:lPic(q, null, { scn:{ skip:["L*"] } }),
    opts:[`An area, in ${u}²`, `A volume, in ${u}³`, `An area, in ${u}³`, `A volume, in ${u}²`], right:f ? 1 : 0, keep:true, whys:[f ? "It takes up space: it fills, it doesn’t cover." : null, f ? null : "It goes over a surface: it covers, it doesn’t fill.", `${u}³ counts cubes, so it is never an area.`, `${u}² counts squares, so it is never a volume.`], why:() => f ? `${cap(job)}: it fills a space, so it is a volume, in ${u}³.` : `${cap(job)}: it covers a surface, so it is an area, in ${u}².` }));
}
const JOBS = {
  can:{ c:["How much metal does it take to make this closed can, with no overlaps?", "How much paint covers this closed drum all over? Find what has to be covered.", "This closed cylinder is wrapped in plastic all over. How much plastic is that, with no overlaps?"], f:["How much soup fits inside this can?", "How much sand fills this drum to the top?", "How much space is there inside this container?"] },
  box:{ c:["How much cardboard does it take to make this closed box, with no overlaps?", "This block is painted all over. How much has to be covered?", "How much paper wraps this parcel, with no overlaps?"], f:["How much sand fits inside this box?", "How much space does this parcel take up?", "How much wood is this solid block made from?"] }
};
function xBoth(level, k0, j0){
  const k = k0 || pick(level === "sweet" ? ["box", "can"] : ["can", "can", "box"]), j = j0 || pick(["c", "f"]), text = pick(JOBS[k][j]) + " Decide first: does it cover, or fill?";
  if(k === "box"){
    const s = oSolid(level === "sweet" ? "sweet" : "mild", ["box"]); if(!s) return null; const w = s.p.w, d = s.d, h = s.p.h, u = "cm", ql = { tab:1, b:"rect", p:{ w, d }, h, giv:"r", u }; if(!LB.okQ(ql).ok) return null; const Rl = LB.derive(ql), qo = { tab:4, s, nt:[2, 0, 0], u, py:false }, Ro = OI.derive(qo), V0 = w * d * h, S0 = Ro.sa, n = vsL; if(Math.abs(V0 - S0) < 1e-6) return null;
    const o = { cat:"vx-both", key:"both" + k + j, after:true, unit:"", pre:"Answer =", hint:"Type the number. You can leave the unit off.", ans:j === "c" ? S0 : V0, dp:null, q:text, pic:lPic(ql), slips:[j === "c" ? { x:V0, msg:"That is what fills it. This job covers it." } : { x:S0, msg:"That is what covers it. This job fills it." }, { x:S0 / 2, msg:"Opposite faces match: there are two of each." }],
      why:() => j === "c" ? `It covers, so it is an area. ${oWork(Ro)}` : `It fills, so it is a volume. ${lWork(ql, Rl)}` };
    return ONE(j === "c" ? oModel(qo, Ro, "<ans", "solid", o) : lModel(ql, Rl, "<ans", "solid", o));
  }
  const qu = uQ(2, level, { u:"cm", set:{ s2:"closed" }, ok:x => x.ty === "closed" }); if(!qu) return null; const ql = { tab:1, b:"circ", p:{ r:qu.s.r }, h:qu.s.h, giv:qu.giv, u:qu.u }; if(!LB.okQ(ql).ok) return null;
  const Ru = UR.derive(qu), Rl = LB.derive(ql), e = j === "c" ? Ru.tot : Rl.V, o = { cat:"vx-both", key:"both" + k + j, level, after:true, e, unit:"", unitW:j === "c" ? uU(Ru) : lU(Rl), pre:"Answer =", q:text, pic:lPic(ql), slips:[j === "c" ? { e:Rl.V, msg:"That is what fills it. This job covers it." } : { e:Ru.tot, msg:"That is what covers it. This job fills it." }].concat((j === "c" ? uSlips(qu, Ru) : lSlips(ql, Rl))),
    why:() => j === "c" ? `It covers, so it is an area. ${uWork(qu, Ru)}` : `It fills, so it is a volume. ${lWork(ql, Rl)}`, exact0:true };
  if(Math.abs(exV(Rl.V) - exV(Ru.tot)) < .2) return null;
  return AREA(j === "c" ? uModel(qu, Ru, "<ans", "solid", o) : lModel(ql, Rl, "<ans", "solid", o));
}
/* surface areas, from the Area A quizzes */
const xArea = level => pick(level === "sweet" ? [() => nSA("sweet"), () => ySA("sweet", "closed"), () => yCtx("sweet"), () => nCtx("sweet")] : level === "mild" ? [() => nSA("mild"), () => ySA("mild"), () => yCtx("mild"), () => nCtx("mild")] : level === "medium" ? [() => yJoin("medium"), () => ySA("medium"), () => yCtx("medium"), () => nCtx("medium")] : [() => yJoin("spicy"), () => yHole("spicy"), () => yCtx("spicy"), () => nCtx("spicy")])();
