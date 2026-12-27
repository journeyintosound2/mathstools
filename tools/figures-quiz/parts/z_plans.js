/* =====================================================================
   THE PAPERS — ten makers a level. The levels change HOW YOU KNOW. Sweet:
   see it. Mild: count it, check it. Medium: say why first. Spicy: make
   one, or explain one.
   ===================================================================== */
const PLANS_Q = {}, or2 = (...F0) => level => { for(const f of shuffle(F0)){ const z = f(level); if(z) return z; } return null; };
if(typeof trOpp === "function") PLANS_Q.tr = {
  sweet:[trOpp, trMarks, trAng, trLooks, trPull, trSides, trEq, trCtx, trLong, or2(trSort, trMis)],
  mild:[trMark, trOpp, trBoth, trMust, trPull, trWhich, trSort, or2(trEq, trLong), trCtx, trMis],
  medium:[trMark, trMust, trPoss, trThird, trBoth, trPull, trCan, trOrder, trWords, trMis],
  spicy:[trPull, trDots, trAsn, trIso2, trSettle, trCan, trMust, trMark, trDots, trMis]
};
if(typeof quName === "function") PLANS_Q.qu = {
  sweet:[quRound, quTap, quName, quCvx, quFact, quPull, quIsa, quMark, quRow, or2(quCtx, quMis)],
  mild:[quRound, quCvx, quName, quMark, quClue, quPull, quFacts, quIsa, or2(quRow, quStick), or2(quMis, quCtx)],
  medium:[quRound, quClue, quMark, quAsn, quStick, quPull, quTwo, quRow, quCtx, quMis],
  spicy:[quSettle, quCounter, quPull, quClue, quEvery, quAsn, quCount, quMark, quTwo, quMis]
};
if(typeof fdTri === "function") PLANS_Q.fd = {
  sweet:[fdTorn, fdTri, fdIso, fdExt, fdPar, fdQuad, fdSpe, fdEqu, fdSid, or2(fdCanB, fdMis)],
  mild:[fdTri, fdIso, fdEnough, fdExt, fdProof, fdKit, fdSid, fdKeep, fdCanB, or2(fdMis, fdTwoA)],
  medium:[fdTwoA, fdExtW, fdTwoB, fdThrA, fdKeep, fdProofX, fdDart, or2(fdThrB, fdBack), or2(fdEnough, fdBack), or2(fdMis, fdAsn)],
  spicy:[fdAlgB, fdFlawA, fdThrB, fdWho, fdAlgA, fdAsn, fdIso2, or2(fdWays, fdCross), fdFlawB, or2(fdThrA, fdDart)]
};
if(typeof mxPerim === "function") PLANS_Q.mx = { sweet:[mxPerim, mxPlane, mxChance], mild:[mxPlane, mxPerim, mxChance], medium:[mxRatio, mxPlane, mxPerim, mxMean], spicy:[mxPerim, mxRatio, mxMean, mxPlane] };
/* the mixed quiz: which paper each question comes from (mx: only here) */
const MIXPAT = { sweet:["tr", "fd", "qu", "mx", "fd", "tr", "qu", "fd", "mx", "qu"], mild:["qu", "fd", "tr", "mx", "fd", "qu", "tr", "fd", "mx", "tr"], medium:["fd", "tr", "qu", "mx", "fd", "qu", "tr", "mx", "fd", "qu"], spicy:["fd", "qu", "tr", "mx", "fd", "tr", "qu", "mx", "fd", "qu"] };
