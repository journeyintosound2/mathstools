
/* =====================================================================
   THE PAPERS — ten a level. The ladder: Sweet and Mild keep the tool's
   model beside the question; Medium reads graphs and works in words,
   with the model on request; Spicy has no model, and works backwards,
   judges what a display can and can't say, and spots mistakes. Within a
   paper no two questions in a row are the same kind.
   ===================================================================== */
const PLANS = {
  sd:{
    sweet:[() => sdMean("sweet"), () => sdMean("sweet"), () => sdMore("sweet", "spread"), () => sdMore("sweet", "cons"), () => sdZero(),
      () => sdChange("sweet", "add"), () => sdChange("sweet", "dbl"), () => sdCalc("sweet", "dot"), () => sdCalc("sweet", "list"), () => sdCmp("sweet", "cons")],
    mild:[() => sdMean("mild"), () => sdCalc("mild", "exact"), () => sdCalc("mild", "any"), () => sdMore("mild", "sd"), () => sdChange("mild", pick(["far", "sub"])),
      () => sdCmp("mild", "cons"), () => sdCmp("mild", "sent"), () => sdInside("mild"), () => sdMis("mild"), () => sdChange("mild", "num")],
    medium:[() => sdCalc("medium", "dot"), () => sdCalc("medium", "freq"), () => sdCalcMode("medium"), () => sdInside("medium"), () => sdInside("medium"),
      () => sdCmp("medium", "sent"), () => sdChange("medium", pick(["num", "mid"])), () => sdMis("medium"), () => sdMis("medium"), () => sdBack("medium", "one")],
    spicy:[() => sdCalc("spicy", "freq"), () => sdBack("spicy", "one"), () => sdBack("spicy", "add"), () => sdMost(), () => sdMost(),
      () => sdChange("spicy", "two"), () => sdInside("spicy"), () => sdMis("spicy"), () => sdCmp("spicy", "sent"), () => sdCalcMode("spicy")]
  },
  qb:{
    sweet:[() => qbMed("sweet", "list"), () => qbMed("sweet", "dot"), () => qbSpread("sweet", "range"), () => qbQuart("sweet"), () => qbQuarter("sweet", pick(["box", "abmed"])),
      () => qbQuarter("sweet", pick(["blq1", "abq3"])), () => qbRead("sweet", "med"), () => qbRead("sweet", pick(["q1", "q3", "max"])), () => qbDraw("sweet", "five"), () => qbDraw("sweet", "five")],
    mild:[() => qbMed("mild", "list"), () => qbQuart("mild"), () => qbSpread("mild", "iqr"), () => qbDraw("mild", "list"), () => qbQuarter("mild", pick(["abq1", "blq3", "mid"])),
      () => qbRead("mild", "iqr"), () => qbOut("mild", "far"), () => qbShape("mild", "dot"), () => qbGraph("mild", "dot", "med"), () => qbQuart("mild")],
    medium:[() => qbGraph("medium", "stem", pick(["q1", "q3"])), () => qbGraph("medium", "hist", "med"), () => qbGraph("medium", "dot", "iqr"), () => qbDraw("medium", "dot"), () => qbQuarter("medium", pick(["mid", "abq1", "blq3"])),
      () => qbOut("medium", "mid"), () => qbShape("medium", "box"), () => qbMis("medium"), () => qbGroup("medium", "med"), () => qbRead("medium", "range")],
    spicy:[() => qbGraph("spicy", "stem", "iqr"), () => qbDraw("spicy", "stem"), () => qbGroup("spicy", pick(["q1", "q3"])), () => qbGroup("spicy", "med"), () => qbFence("spicy", "num"),
      () => qbFence("spicy", "mc"), () => qbHide("spicy"), () => qbMis("spicy"), () => qbMis("spicy"), () => qbQuarterBack("spicy")]
  },
  cmp:{
    sweet:[() => cmTyp("sweet"), () => cmTyp("sweet"), () => cmCons("sweet"), () => cmCons("sweet"), () => cmRead("sweet", "diff"),
      () => cmRead("sweet", "iqr"), () => cmOvl("sweet"), () => cmSent("sweet"), () => cmTfc("sweet", "T"), () => cmTfc("sweet", "F")],
    mild:[() => cmTyp("mild"), () => cmCons("mild"), () => cmOvl("mild"), () => cmOvl("mild"), () => cmSent("mild"),
      () => cmTfc("mild"), () => cmTfc("mild", "C"), () => cmTail("mild"), () => cmThree("mild"), () => cmRead("mild", "diff")],
    medium:[() => cmOvl("medium"), () => cmSent("medium"), () => cmTfc("medium"), () => cmTfc("medium", "C"), () => cmMeas("medium"),
      () => cmMeas("medium"), () => cmTail("medium"), () => cmThree("medium"), () => cmReal("medium"), () => cmRead("medium", "iqr")],
    spicy:[() => cmTfc("spicy"), () => cmTfc("spicy", "C"), () => cmTfc("spicy"), () => cmReal("spicy"), () => cmReal("spicy"),
      () => cmDec("spicy"), () => cmDec("spicy"), () => cmMeas("spicy"), () => cmOvl("spicy"), () => cmSent("spicy")]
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
const sigOf = it => it.pic ? it.pic.replace(/<[^>]+>/g, "").slice(0, 200) : it.q;
function buildPaper(level){
  let makers;
  if(CFG.scope === "mix"){
    const order = shuffle(["sd", "qb", "cmp"]), take = {};
    order.forEach(k => { take[k] = shuffle(PLANS[k][level].slice()); });
    makers = [];
    for(let i = 0; i < QUIZ_N; i++){ const k = order[i % 3]; makers.push(take[k].pop()); }
  } else makers = shuffle(PLANS[CFG.scope][level].slice());
  const seen = new Set(), items = [];
  /* a maker that can't find data this time (rare) is tried again, then swapped for another of the same paper's */
  const tryMake = f => { for(let t = 0; t < 8; t++){ try{ const it = f(); if(it && !seen.has(sigOf(it))) return it; } catch(e){} } return null; };
  makers.forEach((f, i) => {
    let it = tryMake(f);
    for(let j = 1; !it && j < makers.length; j++) it = tryMake(makers[(i + j) % makers.length]);
    seen.add(sigOf(it)); items.push(it);
  });
  const out = spread(items);
  if(level === "medium") out.forEach(it => { if(it.mq) it.gate = true; });
  return out;
}
