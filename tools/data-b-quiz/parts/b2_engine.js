
/* =====================================================================
   THE TEACHING TOOL'S ENGINE (copied and wrapped by build.py)
   ===================================================================== */
/*@ENGINES@*/
/*@PICS@*/
const TV = ENG.tv;
const { vs, unitIn, XN, YN, fitOf, eyeLine, yOn, aboveBelow, lineThrough, frameOf, niceRead, BV, BVI, CZ, CZI, QB, GDESC, CANDW, CANDT, strengthOf, outlierOf } = TV;
const r10 = x => Math.round(x * 1e9) / 1e9;
const rd = (x, dp) => { const f = Math.pow(10, dp); return Math.round(x * f + (x >= 0 ? 1e-9 : -1e-9)) / f; };
const V = x => vs(x);
const MINUS = "−";
const UNIT = u => u ? `<span class="unitS">${u}</span>` : "";
/* a value with its unit, as the tool writes it: 160 cm, $20, 38°C, 72% */
const uin = (c, which, v) => unitIn(which === "x" ? c.xu : c.yu, v);
/* the unit after an answer box ($ goes in front, so it is left off: the box says "$") */
const unitAfter = u => !u ? "" : u === "$" ? "" : u === "$ thousand" ? "thousand dollars" : u === "°C" ? "°C" : u;
const unitBefore = u => u === "$" || u === "$ thousand" ? "$" : "";
const POSS = n => n + (/s$/i.test(n) ? "'" : "'s");
const lc = s => s.charAt(0).toLowerCase() + s.slice(1);
const distinct = a => { const seen = new Set(); return a.filter(x => { const k = String(x).replace(/<[^>]+>/g, ""); if(seen.has(k)) return false; seen.add(k); return true; }); };
const NAMES = ["Sam", "Mia", "Leo", "Ava", "Kai", "Zara", "Noah", "Isla", "Ravi", "Hana", "Tom", "Lily"];
