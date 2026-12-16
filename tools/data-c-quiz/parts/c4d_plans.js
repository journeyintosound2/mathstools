
/* =====================================================================
   THE PAPERS — ten a level. The ladder: Sweet and Mild keep the tool's
   model beside the question; Medium judges and works with new numbers,
   the model on request; Spicy has no model, and works with bounds,
   rounding, patterns in a list and spotting mistakes. Within a paper no
   two questions in a row are the same kind.
   ===================================================================== */
const PLANS = {
  sam:{
    sweet:[() => samCen("sweet"), () => samPop("sweet"), () => samPc("sweet"), () => samMeth("sweet"), () => samFair("sweet"),
      () => samSys("sweet"), () => samSize("sweet"), () => samClose("sweet"), () => samBias("sweet"), () => samBigger("sweet")],
    mild:[() => samCen("mild"), () => samPop("mild"), () => samPc("mild"), () => samScale("mild"), () => samMeth("mild"),
      () => samSys("mild"), () => samStrat("mild"), () => samSize("mild"), () => samBias("mild"), () => samBigger("mild")],
    medium:[() => samCen("medium"), () => samPop("medium"), () => samScale("medium"), () => samStrat("medium"), () => samWidth("medium"),
      () => samDir("medium"), () => samFair("medium"), () => samMeth("medium"), () => samMis("medium"), () => samBest("medium")],
    spicy:[() => samStrat("spicy"), () => samSys("spicy"), () => samSysPat("spicy"), () => samWidth("spicy"), () => samDir("spicy"),
      () => samMis("spicy"), () => samMis("spicy"), () => samBest("spicy"), () => samCen("spicy"), () => samScale("spicy")]
  },
  rep:{
    sweet:[() => repWord("sweet"), () => repWord("sweet"), () => repWords("sweet"), () => repNr("sweet"), () => repCheck("sweet"),
      () => repCheck("sweet"), () => repPict("sweet"), () => repAxis("sweet"), () => repHeadNum("sweet"), () => repDec("sweet")],
    mild:[() => repWord("mild"), () => repWords("mild"), () => repWpc("mild"), () => repNr("mild"), () => repCheck("mild"),
      () => repFlaw("mild"), () => repHead("mild"), () => repAxis("mild"), () => repDec("mild"), () => repFairQ("mild")],
    medium:[() => repWord("medium"), () => repWpc("medium"), () => repNr("medium"), () => repFairQ("medium"), () => repCheck("medium"),
      () => repFlaw("medium"), () => repAxis("medium"), () => repPict("medium"), () => repDec("medium"), () => repMis("medium")],
    spicy:[() => repNr("spicy"), () => repAxis("spicy"), () => repDec("spicy", "recall"), () => repDec("spicy", "cross"), () => repHeadNum("spicy"),
      () => repMis("spicy"), () => repMis("spicy"), () => repFlaw("spicy"), () => repWord("spicy"), () => repHead("spicy")]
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
/* the same question never twice on a paper, and a story told once if it can be */
const sigOf = it => String(it.q).replace(/<[^>]+>/g, "").slice(0, 180) + "|" + it.steps[0].t + "|" + (it.steps[0].opts ? it.steps[0].opts.map(o => o.h).join("/").slice(0, 120) : "");
function buildPaper(level){
  let makers;
  if(CFG.scope === "mix"){
    const order = shuffle(["sam", "rep"]), take = {};
    order.forEach(k => { take[k] = shuffle(PLANS[k][level].slice()); });
    makers = [];
    for(let i = 0; i < QUIZ_N; i++){ const k = order[i % 2]; makers.push(take[k].pop()); }
  } else makers = shuffle(PLANS[CFG.scope][level].slice());
  const seen = new Set(), ctxs = new Set(), items = [];
  const tryMake = (f, fresh) => { for(let t = 0; t < (fresh ? 14 : 8); t++){ try{ const it = f(); if(it && !seen.has(sigOf(it)) && !(fresh && it.ctx && ctxs.has(it.ctx))) return it; } catch(e){ if(window.__DQC_DEBUG__) console.error(e); } } return null; };
  makers.forEach((f, i) => {
    let it = tryMake(f, true) || tryMake(f, false);
    for(let j = 1; !it && j < makers.length; j++) it = tryMake(makers[(i + j) % makers.length], false);
    seen.add(sigOf(it)); if(it.ctx) ctxs.add(it.ctx); items.push(it);
  });
  const out = spread(items);
  if(level === "medium") out.forEach(it => { if(it.mq) it.gate = true; });
  return out;
}
