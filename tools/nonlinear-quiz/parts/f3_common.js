/* =====================================================================
   WHAT THE FIVE PAPERS SHARE: the words for the three relationships, the
   lines of a form, a table of values, and the tools' boards for a list
   ===================================================================== */
const SAMEW = { lin:"The step", quad:"The change in the step", exp:"The multiplier", none:"None of these" }, KINDS3 = [["lin", "Linear"], ["quad", "Quadratic"], ["exp", "Exponential"]];
const samW = k => lc(SAMEW[k]);
const AQ = (mq, o) => Object.assign({ eng:"am", mq }, o), GQ = (mq, o) => Object.assign({ eng:"gs", mq }, o), OQ = (mq, o) => Object.assign({ eng:"ob", mq }, o);
/* the lines of a form */
const rowKind = (ans, whys, o) => Object.assign({ lab:"So the relationship is", opts:(o && o.none ? KINDS3.concat([["none", "None of these"]]) : KINDS3), ans, whys:whys || {} }, o || {});
const rowSame = (ans, whys, o) => Object.assign({ lab:"What stays the same?", opts:["lin", "quad", "exp"].concat(o && o.none ? ["none"] : []).map(k => [k, k === "none" ? "None" : cap(SAMEW[k].replace("The ", ""))]), ans, whys:whys || {} }, o || {});
/* a choice in a form, the right one first: [words, why not] */
const rowPick = (lab, list, keep) => { const L = list.map((z, i) => [String.fromCharCode(97 + i), z[0], z[1]]); return { lab, opts:(keep ? L.slice().sort((a, b) => keep.indexOf(a[0]) - keep.indexOf(b[0])) : shuffle(L)).map(z => [z[0], z[1]]), ans:"a", whys:Object.fromEntries(L.map(z => [z[0], z[2] || null])) }; };
const BEC = (list, lab) => rowPick(lab || "Because", list);
const rowNum = (lab, ans, o, r) => Object.assign({ lab, field:F(ans, Object.assign({ al:plainT(lab) }, o || {})) }, r || {});
/* "what stays the same" and "what is it" have to agree */
const agree = (a, b) => p => p[a] && p[b] && p[a] !== p[b] && p[a] !== "none" && p[b] !== "none" ? `When ${samW(p[a])} stays the same, the relationship is ${KIND[p[a]]}.` : "";
/* ---------- a table of values ---------- */
const tabQ = (xs, ys, o) => { o = o || {}; const f = o.f || (v => typeof v === "number" ? ansH(v) : v); return `<table class="tq"><tr><th>${o.hx || X_}</th>${xs.map(x => `<td>${typeof x === "number" ? vs(x) : x}</td>`).join("")}</tr><tr><th>${o.hy || Y_}</th>${ys.map(y => `<td>${f(y)}</td>`).join("")}</tr></table>`; };
const xsOf = (n, x0) => Array.from({ length:n }, (_, i) => (x0 || 0) + i), ysOf = (R, xs) => xs.map(x => val(R, x));
/* a list of numbers on the board of Add or Multiply?: the bars; then the steps and the multipliers, with only the first one worked out until the check */
const Q1 = Object.fromEntries([1, 2, 3, 4, 5, 6].flatMap(i => [["cs" + i, "?"], ["cm" + i, "?"]]));
const LST = (ys, x0, o, id) => AQ({ tab:2, kind:"list", id:id || null, ys:ys.slice(), x0:x0 || 0 }, Object.assign({ start:"bars", stop:"div", only:["bars", "take", "div"], only2:["bars", "take", "div", "kind"].concat(o && o.next ? ["nextv"] : [], o && o.rule ? ["rule"] : []), view:"The list as bars", scn:{ say:Q1 }, stepT:{ bars:["A bar for each number", "Each bar is as tall as its number."], take:["Take away", "Find the step from each number to the next. The first one is done."], div:["Divide", "Divide each number by the one before it. The first one is done."] } }, o || {}));
/* what it says about a list of numbers */
const sayList = (k, ys) => { const s = stepsL(ys), m = multsL(ys); return k === "lin" ? `The step is ${NW(sgn(s[0]))} every time.` : k === "exp" ? `The multiplier is ${NW("× " + nmH(r10(m[0])))} every time.` : `The steps are ${listS(s.slice(0, 4))}. Each one is ${nmH(Math.abs(r6(s[1] - s[0])))} ${s[1] > s[0] ? "more" : "less"} than the one before.`; };
/* why each of the other two isn't it */
const notList = (k, ys) => { const s = stepsL(ys), m = multsL(ys), a = m[0] == null ? 1 : 0, w = {}; if(k !== "lin") w.lin = `The steps are ${listS(s.slice(0, 3))}. They are not all the same.`; if(k !== "exp" && m.length > a + 1) w.exp = `Divide: ${NW(`${nmH(ys[a + 1])} ÷ ${nmH(ys[a])}`)} is ${m[a] < 10 && !isInt(m[a] * 100) ? "about " : ""}${vs(m[a], 2)}, but ${NW(`${nmH(ys[a + 2])} ÷ ${nmH(ys[a + 1])}`)} is ${isInt(m[a + 1] * 100) ? "" : "about "}${vs(m[a + 1], 2)}.`; if(k !== "quad") w.quad = k === "lin" ? `The step never changes here, so the change is 0. It is the step itself that stays the same.` : `The steps are ${listS(s.slice(0, 4))}. They don’t change by the same amount each time.`; return w; };
/* the number that is always the same: what is it, and its slips */
function rowAlways(k, ys, lab){
  const s = stepsL(ys), m = multsL(ys), v = k === "lin" ? s[0] : k === "exp" ? r10(m[m.length - 1]) : r6(s[1] - s[0]), sl = k === "lin" ? [[ys[0], "That is the first number. How much is added or taken away each time?"]] : k === "exp" ? [[s[0], `That is the first step. Divide: ${nmH(ys[1])} ÷ ${nmH(ys[0])}.`], [1 / v, "Turn the division round: each number ÷ the one before it."]] : [[s[0], "That is the first step. How much more is each step than the last one?"], [s[1], "That is a step. How much more is it than the step before?"]];
  return rowNum(lab || "It is always", v, { frac:v % 1 !== 0, neg:v < 0, slips:slipL(v, sl), nudges:v < 0 ? [{ x:-v, msg:"The right size. These numbers go down, so it needs a minus sign." }] : [] }, { pre:p => (p[0] || "") === "exp" ? "×" : "" });
}
/* ---------- a list for a level: linear, quadratic or exponential, from its rule ---------- */
function listFor(k, level){
  const e = early(level), L = level;
  if(k === "lin"){ const m = L === "sweet" ? pick([3, 4, 5, 6, 7]) : pick([4, 6, 7, 9, -3, -4, -6]), c = m < 0 ? -m * 5 + pick([1, 2, 5, 8]) : pick(L === "sweet" ? [2, 3, 5, 8, 10] : [1, 5, 8, 11, 20]); return LIN(m, c); }
  if(k === "quad") return L === "sweet" ? QUA(1, 0) : L === "mild" ? QUA(pick([1, 2, 1]), pick([0, 1, 3, 5])) : QUA(pick([1, 2, 3, -1]), pick([2, 4, 5]));
  return L === "sweet" ? EXP(2, pick([1, 3, 5])) : L === "mild" ? pick([EXP(3, pick([1, 2])), EXP(2, pick([3, 5, 7])), EXP(.5, pick([64, 80, 96]))]) : pick([EXP(3, pick([2, 5])), EXP(1.5, pick([16, 32, 64])), EXP(.5, pick([48, 80, 160])), EXP(1.1, 1000, true), EXP(1 / 3, pick([81, 162]))]);
}
const listYs = (R, n) => { const x0 = R.t === "quad" && !R.c && R.k > 0 ? 1 : 0; if(R.t === "quad" && R.k < 0) R = QUA(R.k, 30); const xs = xsOf(n || 5, x0); return { R, xs, ys:ysOf(R, xs), x0 }; };
/* a grid whose graph is only for reading: the window for a first quadrant graph */
const yTick = m => { const p = Math.pow(10, Math.floor(Math.log10(m / 5))); return [1, 2, 5, 10].map(z => z * p).find(z => m / z <= 9) || p * 10; };
/* a person who says something */
const SAYS = (who, h) => `${who} says: “${h}”`;
const UND = "a, b, c, d".split(", ");
