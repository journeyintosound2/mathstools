/* =====================================================================
   THE PAPERS — ten a level.
   Which Theorem?: Sweet, one step in the usual position and two where no
     theorem fits; Mild, turned, more to choose from, three with two
     steps; Medium, two or three steps with one list of reasons; Spicy,
     three steps or more, two circles, and a line to draw in.
   Circle Proofs: Sweet, what to draw in, which line comes next, a few
     gaps; Mild, more gaps; Medium, write the proof; Spicy, longer proofs,
     what to draw in first, a circular argument.
   No theorem is used twice in a paper if it can be helped.
   ===================================================================== */
const PLANS_Q = {};
/* nothing to ask for here: tapping a choice, or a line, shows it on the figure */
FREE_CATS.add("pf-draw"); FREE_CATS.add("pf-flaw");
const ONEOF = (L, f) => lv0 => f(lv0, pick(L));
if(CFG.scope === "wt"){
  const one = L => ONEOF(L, oneStep), trap = lv0 => oneStep(lv0, pick(TRAPLV[lv0])), two = L => ONEOF(L, multi);
  PLANS_Q.wt = {
    sweet:[one(["cen", "semi"]), one(["perp", "mid"]), one(["same", "cyc"]), trap, one(["tanEq", "tanR"]), one(["semi", "cen", "equal"]), trap, one(["cyc", "same", "ext"]), one(["chP", "secP", "tanP"]), one(["altS"])],
    mild:[one(["same", "cyc", "cen"]), one(["tanP", "secP"]), trap, two(["cenCyc", "sameTri", "equalCen"]), one(["ext", "altS"]), one(["comC", "tou"]), two(["altCen", "extIso"]), trap, one(["mid", "perp", "tanR"]), two(["perpPyth", "tanPyth"])],
    medium:[two(["semiSame", "midCen"]), two(["twoTanAlt", "tanRad"]), trap, two(["diaChords", "tanSecTwo", "secTan"]), two(["cenCyc", "altCen"]), two(["semiAlt", "tanDia"]), two(["extIso", "sameTri", "equalCen"]), two(["tanSecTwo", "secTan"]), two(["tanRad", "twoTanAlt"]), two(["midCen", "semiSame"])],
    spicy:[two(["tanQuad"]), two(["twoCirc"]), two(["tanSecAng"]), two(["touTan"]), trap, two(["semiCyc"]), two(["comPyth"]), two(["tanPerpD"]), two(["semiAlt", "tanDia"]), two(["twoTanAlt", "semiSame", "midCen"])]
  };
} else {
  const SG_ = ["perp", "equal", "tanEq", "same", "semi", "ext", "tou", "mid"], MG = ["mid", "cyc", "semi:1", "cen", "chP", "secP", "tanP", "altS:1", "comC", "parCh", "bisCh", "tanPar", "cyc:1"];
  const MB_ = ["perp", "equal", "same", "tanEq", "ext", "cyc", "tou", "chP", "coll", "parCh", "bisCh", "tanPar", "semi"], SB = ["cen", "altS", "altS:1", "tanP", "secP", "tan2", "bisTan", "ptpc", "par2", "comTan", "semi:1", "cyc:1", "comC", "cen:1", "mid", "quad4"];
  const gap = L => lv0 => pGap(lv0, L), nxt = L => lv0 => pNext(lv0, L), bld = L => lv0 => pBuild(lv0, L);
  PLANS_Q.pf = {
    sweet:[pDraw, gap(SG_), nxt(SG_), gap(SG_), pDraw, gap(SG_), nxt(SG_), gap(SG_), gap(SG_), gap(SG_)],
    mild:[pDraw, gap(MG), nxt(MG), gap(MG), gap(MG), pDraw, gap(MG), nxt(MG), gap(MG), gap(MG)],
    medium:[bld(["perp", "equal", "tanEq", "same"]), pDraw, bld(["ext", "semi", "tou"]), pFlaw, bld(["cyc", "same", "coll"]), nxt(MB_.concat(["secP", "tanP"])), bld(["parCh", "bisCh", "tanPar"]), pDraw, bld(["chP", "tou", "tanEq"]), nxt(MB_)],
    spicy:[bld(["tanP", "secP", "semi:1", "cyc:1"]), pDraw, bld(["tan2", "ptpc", "quad4"]), pFlaw, bld(["par2", "comTan"]), nxt(SB), bld(["altS", "altS:1", "bisTan"]), pUse, bld(["cen", "comC", "mid", "cen:1"]), nxt(SB)]
  };
}
/* every page here is one paper: nothing is mixed from others */
const MIXPAT = [];
