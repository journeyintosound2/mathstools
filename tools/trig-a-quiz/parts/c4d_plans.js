/* =====================================================================
   THE PAPERS — ten a level, in the order of the lesson. The ladder:
   Sweet and Mild keep the tool's model beside the question; Medium the
   model on request; Spicy has no model.
   Name the sides: the usual way round with θ at Sweet; any orientation
   and the other angle at Mild; the triangle's letters and Pythagoras at
   Medium; words only, one ratio from another, two angles at Spicy.
   Find a side: the unknown on top at Sweet (with a frame twice); then
   underneath, then degrees and minutes; two sides and mistakes at Spicy.
   Find an angle: nearest degree at Sweet and Mild; minutes from Mild;
   the other angle and mistakes at Medium and Spicy.
   Within a paper no two questions in a row are the same kind.
   ===================================================================== */
const FNS = ["sin", "cos", "tan"];
const PLANS = {
  ns:{
    sweet:[() => nsName("sweet"), () => nsSide("sweet"), () => nsName("sweet"), () => nsSide("sweet"), () => nsWhich("sweet"),
      () => nsRatio("sweet"), () => nsWhich("sweet"), () => nsRatio("sweet"), () => nsSame("sweet"), () => nsVal("sweet")],
    mild:[() => nsName("mild"), () => nsSide("mild"), () => nsRatio("mild"), () => nsName("mild"), () => nsRatio("mild"),
      () => nsWhich("mild"), () => nsSame("mild"), () => nsVal("mild"), () => nsMis("mild"), () => nsWhich("mild")],
    medium:[() => nsName("medium"), () => nsSide("medium"), () => nsRatio("medium"), () => nsWhich("medium"), () => nsRatio("medium"),
      () => nsVal("medium"), () => nsSame("medium"), () => nsSide("medium"), () => nsMis("medium"), () => nsVal("medium", "scale")],
    spicy:[() => nsName("spicy"), () => nsSide("spicy"), () => nsRatio("spicy"), () => nsWhich("spicy"), () => nsRatio("spicy"),
      () => nsVal("spicy"), () => nsSame("spicy"), () => nsMis("spicy"), () => nsVal("spicy"), () => nsMis("spicy")]
  },
  side:{
    sweet:[() => sEq("sweet"), () => sFrame("sweet"), () => sTop("sweet", { fn:"sin" }), () => sTop("sweet", { fn:"cos" }), () => sCtx("sweet"),
      () => sTop("sweet", { fn:"tan" }), () => sFrame("sweet"), () => sTop("sweet"), () => sCtx("sweet"), () => sTop("sweet")],
    mild:[() => sEq("mild"), () => sTop("mild", { dp:1 }), () => sBot("mild", { dp:1, fn:"sin" }), () => sTop("mild", { dp:2 }), () => sBot("mild", { dp:1, fn:"cos" }),
      () => sCtx("mild", { dp:1 }), () => sBot("mild", { dp:2, fn:"tan" }), () => sMin("mild"), () => sCtx("mild", { dp:2 }), () => sBot("mild", { dp:1 })],
    medium:[() => sBot("medium", { dp:2 }), () => sTop("medium", { dp:2 }), () => sBot("medium", { dp:2 }), () => sCtx("medium", { dp:1 }), () => sMin("medium"),
      () => sEq("medium"), () => sBot("medium", { dp:2 }), () => sCtx("medium", { dp:2 }), () => sMin("medium"), () => sMis("medium")],
    spicy:[() => sBot("spicy", { dp:2 }), () => sCtx("spicy", { dp:1 }), () => sMin("spicy"), () => sTwo("spicy"), () => sCtx("spicy", { dp:2, ang:"min" }),
      () => sMis("spicy"), () => sBot("spicy", { dp:2 }), () => sMin("spicy"), () => sCtx("spicy", { dp:2 }), () => sMis("spicy")]
  },
  ang:{
    sweet:[() => aInv("sweet"), () => aTwo("sweet", { fn:"sin" }), () => aInv("sweet"), () => aTwo("sweet", { fn:"cos" }), () => aCtx("sweet"),
      () => aTwo("sweet", { fn:"tan" }), () => aInv("sweet"), () => aTwo("sweet"), () => aCtx("sweet"), () => aTwo("sweet")],
    mild:[() => aInv("mild"), () => aTwo("mild"), () => aDms("mild"), () => aTwo("mild"), () => aMin("mild"),
      () => aCtx("mild"), () => aDms("mild"), () => aMin("mild"), () => aCtx("mild"), () => aTwo("mild")],
    medium:[() => aInv("medium"), () => aMin("medium"), () => aDms("medium"), () => aCtx("medium"), () => aMin("medium"),
      () => aOther("medium"), () => aCtx("medium"), () => aDms("medium"), () => aMin("medium"), () => aMis("medium")],
    spicy:[() => aMin("spicy"), () => aCtx("spicy"), () => aDms("spicy"), () => aMin("spicy"), () => aCtx("spicy"),
      () => aOther("spicy"), () => aMis("spicy"), () => aCtx("spicy"), () => aInv("spicy"), () => aMis("spicy")]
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
const sigOf = it => String(it.q).replace(/<[^>]+>/g, "").slice(0, 180) + "|" + it.steps[0].t + "|" + (it.steps[0].opts ? it.steps[0].opts.map(o => o.h).join("/").slice(0, 120) : "")
  + "|" + (it.steps[0].tri ? JSON.stringify([it.steps[0].tri.opp, it.steps[0].tri.adj, it.steps[0].tri.ori]) : "") + "|" + String(it.pic).length;
const MIXPAT = ["ns", "side", "ang", "side", "ang", "ns", "side", "ang", "ns", "side"];
function buildPaper(level){
  let makers;
  if(CFG.scope === "mix"){
    const take = {};
    ["ns", "side", "ang"].forEach(k => { take[k] = PLANS[k][level].slice(); });
    makers = MIXPAT.map(k => take[k].splice(rnd(0, take[k].length - 1), 1)[0]);
  } else makers = PLANS[CFG.scope][level].slice();
  const seen = new Set(), ctxs = new Set(), items = [];
  const tryMake = (f, fresh) => { for(let t = 0; t < (fresh ? 14 : 8); t++){ try{ const it = f(); if(it && !seen.has(sigOf(it)) && !(fresh && it.ctx && ctxs.has(it.ctx))) return it; } catch(e){ if(window.__TRQ_DEBUG__) console.error(e); } } return null; };
  makers.forEach((f, i) => {
    let it = tryMake(f, true) || tryMake(f, false);
    for(let j = 1; !it && j < makers.length; j++) it = tryMake(makers[(i + j) % makers.length], false);
    seen.add(sigOf(it)); if(it.ctx) ctxs.add(it.ctx); items.push(it);
  });
  const out = spread(items);
  if(level === "medium") out.forEach(it => { if(it.mq) it.gate = true; });
  return out;
}
