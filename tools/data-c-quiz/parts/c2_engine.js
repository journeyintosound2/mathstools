
/* =====================================================================
   THE TEACHING TOOL'S ENGINE (copied and wrapped by build.py)
   ===================================================================== */
/*@ENGINES@*/
/*@PICS@*/
const SS = ENG.ss;
const { pct, pcS, pc1, ptsS, thou, CTX, ctxOf, plainW, marksOf, says, countYes, townTruth, METH, METHS, allocate, sampleOf, sims, mid90, ageMix,
  SITS, NAMES, CHECK, REPORTS, FLAWS, DECIDE, makeTown, NPOP, AGEW, AGEL, SUBS, TOWN, graphSVG, WRONG } = SS;
const r10 = x => Math.round(x * 1e9) / 1e9;
const rd = (x, dp) => { const f = Math.pow(10, dp); return Math.round(x * f + (x >= 0 ? 1e-9 : -1e-9)) / f; };
/* a number as written: no trailing zeros, a real minus */
const V = x => String(r10(x)).replace("-", "−");
const MINUS = "−";
const UNIT = u => u ? `<span class="unitS">${u}</span>` : "";
const unitAfter = u => !u ? "" : u === "$" ? "" : u;
const unitBefore = u => u === "$" ? "$" : "";
const lc = s => s.charAt(0).toLowerCase() + s.slice(1);
const distinct = a => { const seen = new Set(); return a.filter(x => { const k = String(x).replace(/<[^>]+>/g, ""); if(seen.has(k)) return false; seen.add(k); return true; }); };
const NAMESP = ["Sam", "Mia", "Leo", "Ava", "Kai", "Zara", "Noah", "Isla", "Ravi", "Hana", "Tom", "Lily"];
const qt = s => `“${s}”`;
