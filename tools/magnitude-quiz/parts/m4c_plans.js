
/* =====================================================================
   THE PAPERS — ten a level. The ladder: Sweet and Mild keep the tool's
   model beside the question (Sweet stops it later, so more of the
   method shows); Medium asks in words and offers the model on request;
   Spicy has no model, and works backwards, in context and with spotted
   mistakes. Within a paper no two questions in a row are the same kind.
   ===================================================================== */
const PLANS = {
  sn:{
    sweet:[() => snPre("sweet"), () => snWrite("sweet", "big"), () => snWrite("sweet", "small"), () => snBack("sweet", false), () => snBack("sweet", true),
      () => snOrder("sweet", "big"), () => snMul("sweet", "mul"), () => snMul("sweet", "div"), () => snPreMean("sweet"), () => snCalc("sweet")],
    mild:[() => snPre("mild"), () => snWrite("mild", "big"), () => snWrite("mild", "prefix"), () => snBack("mild"), () => snCalc("mild"),
      () => snOrder("mild", "small"), () => snMul("mild", "tidy"), () => snMul("mild", "neg"), () => snPreMean("mild"), () => snMis("mild")],
    medium:[() => snPre("medium"), () => snWrite("medium", "prefix"), () => snWrite("medium", "small"), () => snBack("medium"), () => snOrder("medium", "mixed"),
      () => snMul("medium", "neg"), () => snMul("medium", "tidy"), () => snEst("medium"), () => snCmp("medium"), () => snMis("medium")],
    spicy:[() => snPre("spicy"), () => snWrite("spicy", "prefix"), () => snOrder("spicy", "ctx"), () => snMul("spicy", "neg"), () => snMul("spicy", "tidy"),
      () => snCtx("spicy"), () => snCtx("spicy"), () => snEst("spicy"), () => snCmp("spicy"), () => snMis("spicy")]
  },
  rsf:{
    sweet:[() => rdLevel("sweet", "whole"), () => rdLevel("sweet", "dp"), () => rdLevel("sweet", "nearest"), () => rdLevel("sweet", "half"), () => rdLevel("sweet", "ctx"),
      () => sfCount("sweet"), () => sfRound("sweet", "big"), () => sfRound("sweet", "small"), () => rdTrunc("sweet", false), () => rdLang("sweet")],
    mild:[() => rdLevel("mild", "whole"), () => rdLevel("mild", "dp"), () => rdLevel("mild", "carry"), () => rdLevel("mild", "half"), () => sfCount("mild"),
      () => sfRound("mild", "small"), () => sfRound("mild", "big"), () => sfUnits("mild"), () => rdTrunc("mild", true), () => rdMis("mild")],
    medium:[() => rdLevel("medium", "dp"), () => rdLevel("medium", "carry"), () => rdLevel("medium", "ctx"), () => sfCount("medium"), () => sfRound("medium", "zeros"),
      () => sfUnits("medium"), () => sfRound("medium", "small"), () => rdEarly("medium"), () => rdTrunc("medium", false), () => rdMis("medium")],
    spicy:[() => rdLevel("spicy", "carry"), () => sfRound("spicy", "zeros"), () => sfCount("spicy"), () => sfRound("spicy", "big"), () => sfRound("spicy", "small", true),
      () => rdEarly("spicy"), () => rdEarly("spicy"), () => rdTrunc("spicy", true), () => rdMis("spicy"), () => rdLevel("spicy", "dp")]
  },
  err:{
    sweet:[() => erPrec("sweet", "ruler"), () => erPrec("sweet", "cyl"), () => erPrec("sweet", "scale"), () => erPrec("sweet", "digital"), () => erRead("sweet", pick(["ruler", "thermo"])),
      () => erRead("sweet", pick(["cyl", "scale"])), () => erAbs("sweet", pick(["ruler", "cyl"])), () => erAbs("sweet", pick(["scale", "thermo"])), () => erLim("sweet", pick(["ruler", "cyl", "scale"])), () => erMore("sweet")],
    mild:[() => erPrec("mild", "thermo", true), () => erPrec("mild", pick(["ruler", "cyl", "scale"]), true), () => erPrec("mild", "digital"), () => erAbs("mild", pick(["ruler", "thermo", "cyl", "scale"])), () => erAbs("mild", "digital"),
      () => erLim("mild", pick(["ruler", "cyl"])), () => erLim("mild", pick(["thermo", "scale", "digital"])), () => erPct("mild", "given"), () => erPct("mild", "one"), () => erMis("mild")],
    medium:[() => erPrec("medium", pick(["ruler", "thermo", "cyl", "scale"]), true), () => erAbs("medium", pick(["ruler", "thermo", "cyl", "scale"]), true), () => erLim("medium", pick(["ruler", "cyl", "scale", "digital"]), true), () => erPct("medium", "given"), () => erPct("medium", "one"),
      () => erPct("medium", "given"), () => erCmp("medium"), () => erCmp("medium"), () => erBack("medium", "prec"), () => erMis("medium")],
    spicy:[() => erAbs("spicy", pick(["cyl", "scale", "digital"]), true), () => limGiven("spicy"), () => erPct("spicy", "given"), () => erPct("spicy", "one"), () => erPct("spicy", "given"),
      () => erCmp("spicy"), () => erCmp("spicy"), () => erBack("spicy", "meas"), () => erBack("spicy", "short"), () => erMis("spicy")]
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
function buildPaper(level){
  let items;
  if(CFG.scope === "mix"){
    const order = shuffle(["sn", "rsf", "err"]), take = {};
    order.forEach(k => { take[k] = shuffle(PLANS[k][level].slice()); });
    items = [];
    for(let i = 0; i < QUIZ_N; i++){ const k = order[i % 3]; items.push(take[k].pop()()); }
  } else items = shuffle(PLANS[CFG.scope][level].slice()).map(f => f());
  items = spread(items);
  if(level === "medium") items.forEach(it => { if(it.mq) it.gate = true; });
  return items;
}
