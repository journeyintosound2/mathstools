
/* =====================================================================
   THE PAPERS — ten a level. The ladder: Sweet and Mild keep the tool's
   model beside the question; Medium works in words and judges, with the
   model on request; Spicy has no model, and works backwards, follows a
   line far outside the data, and spots mistakes. Within a paper no two
   questions in a row are the same kind.
   ===================================================================== */
const PLANS = {
  vc:{
    sweet:[() => vcOne("sweet", "one"), () => vcOne("sweet", "two"), () => vcAcross("sweet"), () => vcAcross("sweet"), () => vcGraph("sweet"),
      () => vcDot("sweet"), () => vcDot("sweet"), () => vcAssoc("sweet"), () => vcThird("sweet"), () => vcTends("sweet")],
    mild:[() => vcOne("mild", "grp"), () => vcOne("mild"), () => vcAcross("mild", "dep"), () => vcAcross("mild"), () => vcGraph("mild", "grp"),
      () => vcDot("mild"), () => vcAssoc("mild"), () => vcThird("mild"), () => vcSent("mild"), () => vcDesign("mild")],
    medium:[() => vcOne("medium", "grp"), () => vcAcross("medium", "why"), () => vcGraph("medium"), () => vcDot("medium", true), () => vcThird("medium"),
      () => vcSent("medium"), () => vcDesign("medium"), () => vcTest("medium"), () => vcMis("medium", pick(["cause", "grp"])), () => vcTends("medium")],
    spicy:[() => vcMis("spicy", "cause"), () => vcMis("spicy", "axes"), () => vcTest("spicy"), () => vcSent("spicy"), () => vcDesign("spicy"),
      () => vcAcross("spicy", "why"), () => vcThirdNew("spicy"), () => vcThirdNew("spicy"), () => vcGraph("spicy", "grp"), () => vcDot("spicy", true)]
  },
  sl:{
    sweet:[() => slPlot("sweet"), () => slPlot("sweet"), () => slRead("sweet"), () => slAxes("sweet"), () => slBest("sweet"),
      () => slBest("sweet"), () => slWhy("sweet"), () => slCount("sweet"), () => slDraw("sweet"), () => slOut("sweet")],
    mild:[() => slPlot("mild"), () => slRead("mild"), () => slAxes("mild", "zig"), () => slBest("mild"), () => slWhy("mild"),
      () => slBal("mild"), () => slDraw("mild"), () => slDraw("mild"), () => slOut("mild"), () => slOutLine("mild")],
    medium:[() => slPlot("medium"), () => slBestPics("medium"), () => slWhy("medium"), () => slBal("medium"), () => slDraw("medium"),
      () => slDraw("medium"), () => slOut("medium"), () => slOutLine("medium"), () => slOutKeep("medium"), () => slMean("medium")],
    spicy:[() => slPlot("spicy"), () => slDraw("spicy"), () => slDraw("medium"), () => slBestPics("spicy"), () => slWhy("spicy"),
      () => slOutLine("spicy"), () => slOutKeep("spicy"), () => slMean("spicy"), () => slAxes("spicy"), () => slBal("spicy")]
  },
  dp:{
    sweet:[() => dpDir("sweet"), () => dpDir("sweet"), () => dpStr("sweet"), () => dpStr("sweet"), () => dpForm("sweet"),
      () => dpMatch("sweet"), () => dpPred("sweet"), () => dpPred("sweet"), () => dpInEx("sweet"), () => dpDesc("sweet")],
    mild:[() => dpDesc("mild"), () => dpDesc("mild"), () => dpStr("mild"), () => dpForm("mild"), () => dpMatch("mild"),
      () => dpSteep("mild"), () => dpPred("mild"), () => dpBack("mild"), () => dpOutside("mild"), () => dpInEx("mild")],
    medium:[() => dpDesc("medium", "out"), () => dpDesc("medium"), () => dpSteep("medium"), () => dpMatch("medium"), () => dpPred("medium"),
      () => dpBack("medium"), () => dpOutside("medium"), () => dpSure("medium"), () => dpWhy("medium"), () => dpMis("medium")],
    spicy:[() => dpDesc("spicy", pick(["curve", "out"])), () => dpPred("spicy", "weak"), () => dpBack("spicy"), () => dpImp("spicy"), () => dpSure("spicy"),
      () => dpWhy("spicy"), () => dpWhy("spicy"), () => dpMis("spicy", "steep"), () => dpMis("spicy", "extra"), () => dpSteep("spicy")]
  }
};
/* no two of a kind in a row, if it can be helped */
function spread(items){
  const out = [], left = items.slice();
  while(left.length){
    const prev = out.length ? out[out.length - 1].cat : null;
    let i = left.findIndex(x => x.cat !== prev);
    if(i < 0) i = 0;
    out.push(left.splice(i, 1)[0]);
  }
  return out;
}
/* the same data never twice on a paper */
const sigOf = it => String(it.q).replace(/<[^>]+>/g, "").slice(0, 160) + "|" + (it.mq ? JSON.stringify(it.mq.P || it.mq.qs || "").slice(0, 120) : String(it.pic).length);
function buildPaper(level){
  let makers;
  if(CFG.scope === "mix"){
    const order = shuffle(["vc", "sl", "dp"]), take = {};
    order.forEach(k => { take[k] = shuffle(PLANS[k][level].slice()); });
    makers = [];
    for(let i = 0; i < QUIZ_N; i++){ const k = order[i % 3]; makers.push(take[k].pop()); }
  } else makers = shuffle(PLANS[CFG.scope][level].slice());
  const seen = new Set(), ctxs = new Set(), items = [];
  /* a story (ice creams and sunburn) is told once a paper if it can be: a second question on it gives the first away */
  const ctxOf = it => it && it.R && it.R.c ? it.R.c.xs + "|" + it.R.c.ys : "";
  /* a maker that can't find data this time (rare) is tried again, then swapped for another of the same paper's */
  const tryMake = (f, fresh) => { for(let t = 0; t < (fresh ? 12 : 8); t++){ try{ const it = f(); if(it && !seen.has(sigOf(it)) && !(fresh && ctxOf(it) && ctxs.has(ctxOf(it)))) return it; } catch(e){ if(window.__DQB_DEBUG__) console.error(e); } } return null; };
  makers.forEach((f, i) => {
    let it = tryMake(f, true) || tryMake(f, false);
    for(let j = 1; !it && j < makers.length; j++) it = tryMake(makers[(i + j) % makers.length], false);
    seen.add(sigOf(it)); if(ctxOf(it)) ctxs.add(ctxOf(it)); items.push(it);
  });
  const out = spread(items);
  if(level === "medium") out.forEach(it => { if(it.mq) it.gate = true; });
  return out;
}
