
/* =====================================================================
   THE THREE TEACHING TOOLS' ENGINES (copied and wrapped by build.py)
   ===================================================================== */
/*@ENGINES@*/
/*@PICS@*/
/* the statistics, from the tools (all three carry the same maths section) */
const SD = ENG.sd, QB = ENG.qb, CM = ENG.cmp;
const { sum, sortN, mean, median, quartiles, sdPop, isInt, vs, show, posOf, fences, shapeOf, skewOf, SHAPE } = QB;
const sdSamp = SD.sdSamp;
const r10 = x => Math.round(x * 1e9) / 1e9;
const rd = (x, dp) => { const f = Math.pow(10, dp); return Math.round(x * f + (x >= 0 ? 1e-9 : -1e-9)) / f; };
/* a value as the card writes it: vs (whole numbers plain, otherwise 1 or 2 decimal places, real minus) */
const V = x => vs(x);
/* a value to dp places, without trailing zeros when it is exact */
const VD = (x, dp) => show(x, dp).s;
const MINUS = "−";
const UNIT = u => u ? `<span class="unitS">${u}</span>` : "";
const UNS = u => u ? ` <span class="unitI">${u}</span>` : "";
const uw = (x, u) => u ? `${x} ${u}` : `${x}`;
const ORD = n => { const s = ["th", "st", "nd", "rd"], v = n % 100; return n + (s[(v - 20) % 10] || s[v] || s[0]); };
const listOf = a => `<span class="dList">${a.map(V).join(", ")}</span>`;
/* five numbers with the median left out of both halves (the series' method), and with it left in (another method) */
const FIVE = a => quartiles(a);
function fiveIn(a){ const s = sortN(a), n = s.length, h = Math.ceil(n / 2); return { min:s[0], q1:median(s.slice(0, h)), med:median(s), q3:median(s.slice(n - h)), max:s[n - 1] }; }
const sameF = (F, G) => ["min", "q1", "med", "q3", "max"].every(k => Math.abs(F[k] - G[k]) < 1e-9);
/* the methods agree for this data (so a student with another calculator isn't marked wrong) */
const methodsAgree = a => a.length % 2 === 0 || sameF(FIVE(a), fiveIn(a));
