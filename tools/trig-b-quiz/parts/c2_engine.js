/* @@ENGINE-NAMES@@ */
const LU = ENG.lul, WW = ENG.wwb;
const { toDMS, nearestMin, angS, angV, vs, fx, ap4, calcShow, numKeys, angKeys, RAT, NAME, FN, INV, sinD, cosD, tanD, atanD, otherRole, ratioFor, isInt,
  niceIn, fromAngle, fromSides, roundAng, QROLE, QW, LOOKW, CTX2I } = LU;
const { tb, compOf, compS, fromComp, backB, vecOf, QUART, eqT2C, eqC2T, n360, offAxis, AB, TRIPLES, DIRW } = WW;
const r10 = x => Math.round(x * 1e9) / 1e9;
const rd = (x, dp) => { const f = Math.pow(10, dp); return Math.round(x * f + (x >= 0 ? 1e-9 : -1e-9)) / f; };
/* a number as written: no trailing zeros, a real minus */
const V = x => String(r10(x)).replace("-", "−");
const MINUS = "−";
const UNIT = u => u ? `<span class="unitS">${u}</span>` : "";
const lc = s => s.charAt(0).toLowerCase() + s.slice(1);
const distinct = a => { const seen = new Set(); return a.filter(x => { const k = String(x).replace(/<[^>]+>/g, ""); if(seen.has(k)) return false; seen.add(k); return true; }); };
const NAMESP = ["Sam", "Mia", "Leo", "Ava", "Kai", "Zara", "Noah", "Isla", "Ravi", "Hana", "Tom", "Lily", "Jack", "Priya"];
/* maths as HTML: x and θ in italics, a fraction */
const XV = `<i class="mv cUnk">x</i>`, TH = `<i class="mv">θ</i>`;
const FRH = (n, d) => `<span class="fr"><span class="fn">${n}</span><span class="fd">${d}</span></span>`;
const M = s => `<span class="eq">${s}</span>`;
const FNW = { sin:"sine", cos:"cosine", tan:"tangent" };
const ratioWords = fn => `${NAME[RAT[fn][0]]} ÷ ${NAME[RAT[fn][1]]}`;
/* a bearing in its colours: true purple, compass teal */
const TBH = b => `<span class="cTru">${tb(b)}</span>`, CBH = b => `<span class="cCmp">${compS(b)}</span>`;
const dpWords = dp => dp === 0 ? "to the nearest whole number" : dp === 1 ? "to 1 decimal place" : "to 2 decimal places";
