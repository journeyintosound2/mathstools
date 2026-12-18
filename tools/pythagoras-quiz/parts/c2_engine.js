const SQ = ENG.sq;
const { makeQ, derive, okQ, CTX4, CTXI, CTX5, triads, PRIM, hypOf, triPts, orient, perigal, rootOf, between, calcShow, numKeys, vs, fx, sqv, rx, r1, r2,
  isInt, gcd, dec1, inR, prob6Text, keysHTML, keysText, ORIG, qSig } = SQ;
const r10 = x => Math.round(x * 1e9) / 1e9;
const rd = (x, dp) => { const f = Math.pow(10, dp); return Math.round(x * f + (x >= 0 ? 1e-9 : -1e-9)) / f; };
/* a number as written: no trailing zeros, a real minus */
const V = x => String(r10(x)).replace("-", "−");
const MINUS = "−";
const UNIT = u => u ? `<span class="unitS">${u}</span>` : "";
const lc = s => s.charAt(0).toLowerCase() + s.slice(1);
const distinct = a => { const seen = new Set(); return a.filter(x => { const k = String(x).replace(/<[^>]+>/g, ""); if(seen.has(k)) return false; seen.add(k); return true; }); };
const NAMESP = ["Sam", "Mia", "Leo", "Ava", "Kai", "Zara", "Noah", "Isla", "Ravi", "Hana", "Tom", "Lily", "Jack", "Priya"];
/* maths as HTML: x in italics, a square, a square root drawn with a bar */
const XV = `<i class="mv cUnk">x</i>`;
const LT = (l, cls) => `<i class="mv${cls ? " " + cls : ""}">${l}</i>`;
const SQH = (v, cls) => `<span class="${cls || ""}">${v}²</span>`;
const RT = n => `<span class="rt"><span class="rtS">√</span><span class="rtN">${n}</span></span>`;
const M = s => `<span class="eq">${s}</span>`;
/* the side colours of the tool: a blue, b orange, c purple */
const CA = s => `<span class="cA">${s}</span>`, CB = s => `<span class="cB">${s}</span>`, CC = s => `<span class="cC">${s}</span>`;
const ULAB = (v, u) => `${vs(v)}${u ? " " + u : ""}`;
