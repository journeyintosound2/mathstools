/* =====================================================================
   THE PAPERS — ten makers a level. Sweet: whole numbers, things to tap,
   and "3 and a bit". Mild: one decimal place, and steps and two corners.
   Medium: notches, exact lengths, letters, and going back. Spicy: two
   things at once, and what is always true. The model is beside the
   question at Sweet and Mild; at Medium and Spicy a student asks for it.
   ===================================================================== */
const PLANS_Q = {
  cm:typeof CM_PLAN === "undefined" ? null : CM_PLAN(),
  cp:typeof CP_PLAN === "undefined" ? null : CP_PLAN(),
  ae:typeof AE_PLAN === "undefined" ? null : AE_PLAN(),
  mx:typeof MX_PLAN === "undefined" ? null : MX_PLAN()
};
/* Mixed: the whole outcome */
const MIXPAT = { sweet:["cm", "cp", "ae", "cm", "cp", "ae", "mx", "cp", "ae", "mx"], mild:["cm", "cp", "ae", "mx", "cp", "ae", "cm", "mx", "ae", "mx"], medium:["mx", "cm", "cp", "ae", "mx", "cp", "ae", "mx", "ae", "mx"], spicy:["cm", "ae", "mx", "cp", "ae", "mx", "cp", "ae", "mx", "mx"] };
