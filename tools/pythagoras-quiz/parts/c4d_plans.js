/* =====================================================================
   THE PAPERS — ten a level, in the order of the lesson. The ladder:
   Sweet and Mild keep the tool's model beside the question (and the
   proof as a puzzle on the card); Medium the model on request; Spicy has
   no model. Word problems run through all four pages at Medium and Spicy.
   The theorem: click the hypotenuse, the squares' areas, the puzzle, the
   theorem in symbols and words (Sweet) → turned triangles, a shorter
   square, the tilted square (Mild) → letters, side lengths to square,
   contexts (Medium) → words only, sides from areas, rearranged (Spicy).
   Find a side: triads with a frame (Sweet) → whole sides, 1 decimal
   place, a shorter side, between which whole numbers (Mild) → decimals,
   exact square roots, contexts, problems (Medium) → two steps, problems,
   mistakes (Spicy).
   Right-angled?: which side, square and compare, triads (Sweet) →
   unordered, multiples, complete a triad (Mild) → decimals, acute and
   obtuse, which angle, contexts (Medium) → all of these (Spicy).
   Within a paper no two questions in a row are the same kind.
   ===================================================================== */
const PLANS = {
  thm:{
    sweet:[() => hHyp("sweet"), () => hSq("sweet"), () => hPuz("sweet", "num"), () => hLong("sweet"), () => hHyp("sweet"),
      () => hSq("sweet"), () => hRule("sweet"), () => hGrid("sweet"), () => hWords("sweet"), () => hPuz("sweet", "mc")],
    mild:[() => hHyp("mild"), () => hSq("mild"), () => hPuz("mild", "num"), () => hRule("mild"), () => hGrid("mild"),
      () => hLong("mild"), () => hSq("mild"), () => hWords("mild"), () => hHyp("mild"), () => hMis("mild")],
    medium:[() => hHyp("medium"), () => hSq("medium"), () => hRule("medium"), () => hGrid("medium"), () => hCtx("medium"),
      () => hSq("medium"), () => hLong("medium"), () => hMis("medium"), () => hRule("medium"), () => hCtx("medium")],
    spicy:[() => hHyp("spicy"), () => hSq("spicy"), () => hRule("spicy"), () => hCtx("spicy"), () => hLong("spicy"),
      () => hMis("spicy"), () => hSq("spicy"), () => hCtx("spicy"), () => hHyp("spicy"), () => hRule("spicy")]
  },
  side:{
    sweet:[() => fWhich("sweet"), () => fHyp("sweet", { frame:true }), () => fShort("sweet", { frame:true }), () => fHyp("sweet"), () => fShort("sweet"),
      () => fWhich("sweet"), () => fHyp("sweet"), () => fShort("sweet", { frame:true }), () => fHyp("sweet", { frame:true }), () => fShort("sweet")],
    mild:[() => fHyp("mild"), () => fShort("mild"), () => fBetween("mild"), () => fWhich("mild"), () => fHyp("mild", { num:"triad" }),
      () => fCtx("mild"), () => fShort("mild"), () => fHyp("mild"), () => fMis("mild"), () => fShort("mild", { num:"triad" })],
    medium:[() => fHyp("medium"), () => fShort("medium"), () => fExact("medium"), () => fCtx("medium"), () => fBetween("medium"),
      () => fProb("medium"), () => fExact("medium"), () => fWhich("medium"), () => fMis("medium"), () => fCtx("medium")],
    spicy:[() => fShort("spicy"), () => fExact("spicy"), () => fCtx("spicy"), () => fProb("spicy"), () => fHyp("spicy"),
      () => fMis("spicy"), () => fProb("spicy"), () => fExact("spicy"), () => fCtx("spicy"), () => fProb("spicy")]
  },
  conv:{
    sweet:[() => cLong("sweet"), () => cSq("sweet"), () => cTest("sweet"), () => cTriad("sweet"), () => cSq("sweet"),
      () => cTest("sweet"), () => cLong("sweet"), () => cTriad("sweet"), () => cTest("sweet"), () => cSq("sweet")],
    mild:[() => cSq("mild"), () => cTest("mild"), () => cTriad("mild"), () => cComplete("mild"), () => cLong("mild"),
      () => cTest("mild"), () => cTriad("mild"), () => cMis("mild"), () => cComplete("mild"), () => cTest("mild")],
    medium:[() => cTest("medium"), () => cKind("medium"), () => cAngle("medium"), () => cTriad("medium"), () => cCtx("medium"),
      () => cComplete("medium"), () => cKind("medium"), () => cMis("medium"), () => cCtx("medium"), () => cTest("medium")],
    spicy:[() => cKind("spicy"), () => cAngle("spicy"), () => cCtx("spicy"), () => cTriad("spicy"), () => cComplete("spicy"),
      () => cMis("spicy"), () => cCtx("spicy"), () => cKind("spicy"), () => cTest("spicy"), () => cAngle("spicy")]
  }
};
/* no two of a kind in a row, if it can be helped */
function spread(items){
  const out = [], left = items.slice();
  while(left.length){
    const prev = out.length ? out[out.length - 1].cat : null;
    /* the commonest kind still to place that isn't the one just placed, so no kind is left over at the end */
    const cnt = {}; left.forEach(x => { cnt[x.cat] = (cnt[x.cat] || 0) + 1; });
    let i = -1;
    left.forEach((x, j) => { if(x.cat !== prev && (i < 0 || cnt[x.cat] > cnt[left[i].cat])) i = j; });
    if(i < 0) i = 0;
    out.push(left.splice(i, 1)[0]);
  }
  return out;
}
/* the same question never twice on a paper, and a story told once if it can be */
const sigOf = it => String(it.q).replace(/<[^>]+>/g, "").slice(0, 180) + "|" + it.steps[0].t + "|" + (it.steps[0].opts ? it.steps[0].opts.map(o => o.h).join("/").slice(0, 120) : "")
  + "|" + (it.steps[0].tri ? JSON.stringify(it.steps[0].tri.P) : "") + "|" + String(it.pic).length + "|" + (it.puz ? it.puz.a + "," + it.puz.b : "");
const MIXPAT = ["thm", "side", "conv", "side", "thm", "conv", "side", "thm", "side", "conv"];
function buildPaper(level){
  let makers;
  if(CFG.scope === "mix"){
    const take = {};
    ["thm", "side", "conv"].forEach(k => { take[k] = PLANS[k][level].slice(); });
    makers = MIXPAT.map(k => take[k].splice(rnd(0, take[k].length - 1), 1)[0]);
  } else makers = PLANS[CFG.scope][level].slice();
  const seen = new Set(), ctxs = new Set(), keys = new Set(), items = [];
  /* the same triangle (or the same numbers) is used once a paper if it can be */
  const tryMake = (f, fresh) => { for(let t = 0; t < (fresh ? 16 : 8); t++){ try{ const it = f(); if(it && !seen.has(sigOf(it)) && !(fresh && it.ctx && ctxs.has(it.ctx)) && !(fresh && it.key && keys.has(it.key))) return it; } catch(e){ if(window.__PYQ_DEBUG__) console.error(e); } } return null; };
  makers.forEach((f, i) => {
    let it = tryMake(f, true) || tryMake(f, false);
    for(let j = 1; !it && j < makers.length; j++) it = tryMake(makers[(i + j) % makers.length], false);
    seen.add(sigOf(it)); if(it.ctx) ctxs.add(it.ctx); if(it.key) keys.add(it.key); items.push(it);
  });
  const out = spread(items);
  if(level === "medium") out.forEach(it => { if(it.mq) it.gate = true; });
  return out;
}
