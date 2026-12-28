/* =====================================================================
   THE PAPERS — ten makers a level. Sweet: see it, and count. Mild: write
   it as a fraction. Medium: decimals and percentages, and what is
   missing. Spicy: work backwards, make one, and say what is always true.
   ===================================================================== */
const or2 = (f, g) => Object.assign(level => (half() ? f(level) || g(level) : g(level) || f(level)), { two:[f, g] });
const PLANS_Q = {
  ss:typeof ssTapS === "undefined" ? null : {
    sweet:[ssTapS, ssIn, ssThing, ssMost, ssWord, ssP, ssHow, ssPeg, or2(ssOrd, ssCant), ssMis],
    mild:[ssTapS, ssP, ssEq, ssPeg, ssThing, ssIn, ssMake, or2(ssList, ssHow), ssTar, or2(ssMis, ssLuck)],
    medium:[ssForm, ssTapS, ssEq, ssPeg, ssThing, ssCant, ssMake, ssSame, ssTar, or2(ssMis, ssBack)],
    spicy:[ssMake, ssTapS, ssBack, ssPeg, ssAsn, ssIn, ssTar, ssOrd, ssHow, or2(ssMis, ssSame)] },
  so:typeof SO_PLAN === "undefined" ? null : SO_PLAN(),
  ce:typeof CE_PLAN === "undefined" ? null : CE_PLAN(),
  eo:typeof EO_PLAN === "undefined" ? null : EO_PLAN(),
  mx:typeof MX_PLAN === "undefined" ? null : MX_PLAN()
};
/* Mixed: the whole outcome */
const MIXPAT = { sweet:["ss", "so", "ce", "eo", "ss", "ce", "eo", "so", "mx", "ss"], mild:["ss", "so", "ce", "eo", "mx", "ss", "ce", "so", "eo", "mx"], medium:["so", "ce", "eo", "mx", "ss", "so", "ce", "eo", "mx", "ss"], spicy:["ce", "so", "eo", "mx", "ss", "mx", "ce", "eo", "so", "mx"] };
