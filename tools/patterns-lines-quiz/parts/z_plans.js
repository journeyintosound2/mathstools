/* =====================================================================
   THE PAPERS — ten makers a level. Sweet: whole numbers, one step at a
   time, with the model beside the question. Mild: halves, tables that
   start at 1, going down. Medium: tenths, below zero, equations to write
   and graphs to draw. Spicy: gaps in tables, work backwards, two ideas at
   once. At Medium and Spicy a student asks for the model.
   ===================================================================== */
const PLANS_Q = {
  pt:typeof PT_PLAN === "undefined" ? null : PT_PLAN(),
  pr:typeof PR_PLAN === "undefined" ? null : PR_PLAN(),
  fw:typeof FW_PLAN === "undefined" ? null : FW_PLAN(),
  ls:typeof LS_PLAN === "undefined" ? null : LS_PLAN(),
  mx:typeof MX_PLAN === "undefined" ? null : MX_PLAN()
};
/* Mixed: the whole outcome */
const MIXPAT = { sweet:["pr", "pt", "fw", "ls", "pr", "fw", "ls", "pt", "fw", "ls"], mild:["pr", "fw", "pt", "ls", "mx", "fw", "ls", "pr", "mx", "ls"], medium:["fw", "pr", "ls", "mx", "pt", "ls", "fw", "mx", "ls", "mx"], spicy:["fw", "ls", "mx", "pr", "ls", "mx", "fw", "pt", "mx", "mx"] };
