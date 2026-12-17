const TR = ENG.tr;
const { makeQ, derive, okQ, CTX, CTXI, corners, ORIS, orient, fromAngle, fromSides, oneTri, toDMS, nearestMin, angS, angV, roundAng, vs, fx, ap4, calcShow,
  numKeys, angKeys, TRIPLE, LETTERS, RAT, NAME, ROLES, FN, INV, sinD, cosD, tanD, otherRole, ratioFor, ROLEOF, isInt, keysHTML, qSig } = TR;
const r10 = x => Math.round(x * 1e9) / 1e9;
const rd = (x, dp) => { const f = Math.pow(10, dp); return Math.round(x * f + (x >= 0 ? 1e-9 : -1e-9)) / f; };
/* a number as written: no trailing zeros, a real minus */
const V = x => String(r10(x)).replace("-", "−");
const MINUS = "−";
const UNIT = u => u ? `<span class="unitS">${u}</span>` : "";
const lc = s => s.charAt(0).toLowerCase() + s.slice(1);
const distinct = a => { const seen = new Set(); return a.filter(x => { const k = String(x).replace(/<[^>]+>/g, ""); if(seen.has(k)) return false; seen.add(k); return true; }); };
const NAMESP = ["Sam", "Mia", "Leo", "Ava", "Kai", "Zara", "Noah", "Isla", "Ravi", "Hana", "Tom", "Lily", "Jack", "Priya"];
/* maths as HTML: x and θ in italics, a fraction, a ratio of two sides */
const XV = `<i class="mv cUnk">x</i>`, TH = `<i class="mv">θ</i>`, AL = `<i class="mv">α</i>`;
const FRH = (n, d) => `<span class="fr"><span class="fn">${n}</span><span class="fd">${d}</span></span>`;
const M = s => `<span class="eq">${s}</span>`;
const RCLS = { hyp:"cHyp", opp:"cOpp", adj:"cAdj" };
const RN = r => `<span class="${RCLS[r]}">${NAME[r]}</span>`;
const FNW = { sin:"sine", cos:"cosine", tan:"tangent" };
/* the sides of a ratio: sin = opposite ÷ hypotenuse … */
const ratioWords = fn => `${NAME[RAT[fn][0]]} ÷ ${NAME[RAT[fn][1]]}`;
/* which ratio uses these two sides */
const fnOf = (a, b) => ratioFor(a, b);
/* the geometry of a role, seen from the angle at A or at B (the tool's convention: the right angle at C) */
const GEO_OF = { A:{ hyp:"AB", opp:"BC", adj:"AC" }, B:{ hyp:"AB", opp:"AC", adj:"BC" } };
const ROLE_AT = (mark, g) => ROLEOF[mark][g];
/* how long each side of the tool's triangle is (opp, adj, hyp from the angle at A) */
const lenOf = (T, g) => g === "AB" ? T.hyp : g === "BC" ? T.opp : T.adj;
/* angles: { d, m } as words and maths */
