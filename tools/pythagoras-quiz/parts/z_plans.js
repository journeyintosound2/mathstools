/* =====================================================================
   THE PAPERS — ten makers a level. Sweet: squares you can count, and
   triads. Mild: roots between two whole numbers, and turned triangles.
   Medium: letters, decimals and stories. Spicy: work backwards, two steps,
   and what is always true. The squares are beside the question at Sweet
   and Mild; at Medium and Spicy a student asks for them.
   ===================================================================== */
const or2 = (f, g) => Object.assign(level => (half() ? f(level) || g(level) : g(level) || f(level)), { two:[f, g] });
const PLANS_Q = {
  sa:typeof SA_PLAN === "undefined" ? null : SA_PLAN(),
  th:typeof TH_PLAN === "undefined" ? null : TH_PLAN(),
  fs:typeof FS_PLAN === "undefined" ? null : FS_PLAN(),
  ra:typeof RA_PLAN === "undefined" ? null : RA_PLAN(),
  mx:typeof MX_PLAN === "undefined" ? null : MX_PLAN()
};
/* Mixed: the whole outcome */
const MIXPAT = { sweet:["sa", "th", "fs", "ra", "sa", "th", "fs", "ra", "mx", "fs"], mild:["sa", "th", "fs", "ra", "mx", "sa", "th", "fs", "ra", "mx"], medium:["fs", "th", "ra", "mx", "sa", "fs", "ra", "mx", "th", "mx"], spicy:["fs", "ra", "mx", "sa", "th", "mx", "ra", "fs", "mx", "mx"] };
