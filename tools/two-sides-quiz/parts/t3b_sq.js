
/* =====================================================================
   SQUARES AND CUBES
   ===================================================================== */
const SQ_PERF = [4, 9, 16, 25, 36, 49, 64, 81, 100], SQ_PERF_S = [4, 9, 16, 25, 36, 49];
const SQ_SURD = [2, 3, 5, 6, 7, 10, 11, 13, 15, 17, 19, 21], SQ_SIMP = [8, 12, 18, 20, 24, 27, 28, 32, 45, 48, 50];
const CU_PERF = [8, 27, 64, 125, 1000, -8, -27, -64, -125, -1, 1], CU_PERF_S = [8, 27, -8, -27, 1, -1];
const CU_NON = [2, 3, 4, 5, 6, 7, 9, 10, 12, 15, 20, 25, 30, 50, 100, -2, -5, -10, -20], CU_SIMP = [16, 24, 54, 40, -16, -24, 81];
const nz = a => a.filter(v => v !== 0);
const tOf = rt => rt === "perf" ? pick(SQ_PERF) : rt === "perfS" ? pick(SQ_PERF_S) : rt === "surd" ? pick(SQ_SURD) : rt === "simp" ? pick(SQ_SIMP) : rt === "zero" ? 0 : rt === "neg" ? -pick([1, 2, 3, 4, 5, 9]) : pick(SQ_PERF);
const ctOf = rt => rt === "perf" ? pick(CU_PERF) : rt === "perfS" ? pick(CU_PERF_S) : rt === "simp" ? pick(CU_SIMP) : pick(CU_NON);
/* x² forms: sq x² = t · asq ax² = at · sqc x² + c = k · asqc ax² + c = k · hsq (x − h)² = t · ahsq a(x − h)² + c = k */
function sqBuild(form, rt){
  const t = tOf(rt);
  const a = /^a/.test(form) ? pick([2, 3, 4, 5]) : 1;
  const h = /h/.test(form) ? pick(nz([-5, -4, -3, -2, -1, 1, 2, 3, 4, 5])) : 0;
  const c = /c$/.test(form) || form === "ahsq" ? pick(nz([-9, -7, -5, -3, -2, 2, 3, 4, 5, 6, 8, 11])) : 0;
  if(a * t + c > 200 || a * t + c < -60) return null;
  return powQ1(2, a, h, c, t, form);
}
function cuBuild(form, rt){
  const t = ctOf(rt);
  const a = /^a/.test(form) ? pick([2, 3, 4, 5]) : 1;
  const h = /h/.test(form) ? pick(nz([-4, -3, -2, -1, 1, 2, 3, 4])) : 0;
  const c = /c$/.test(form) ? pick(nz([-9, -6, -4, -3, 2, 3, 5, 7, 10])) : 0;
  if(Math.abs(a * t + c) > 600) return null;
  return powQ1(3, a, h, c, t, form);
}
const sqQ = (form, rt) => fresh(() => sqBuild(form, rt), qKeyOf);
const cuQ = (form, rt) => fresh(() => cuBuild(form, rt), qKeyOf);
/* the model: the question's own board at Sweet (stopped before they meet), else a worked example on other numbers */
function powModel(it, lv, q, make){
  if(LVI[lv] === 0) return withModel(it, q, "answer", "graph");
  return withModel(it, q, "last", "work", { example:exampleOf(make, q), start:"solve" });
}
/* the slips a student makes, as the answers they give */
function sqSlips(p){
  const a = p.a, h = p.h, c = p.c, k = p.k, out = [];
  const pm = v => v >= 0 ? [Math.sqrt(v), -Math.sqrt(v)] : null;
  const X2 = `${LV("x")}<sup>2</sup>`;
  if(a !== 1 && c === 0 && h === 0){ const v = pm(k); if(v) out.push({ vals:v, msg:`Divide both sides by ${a} first: ${a}${X2} = ${k} means ${X2} = ${k} ÷ ${a}.` }); }
  if(c !== 0){
    const v1 = pm(a === 1 ? k : k / a); if(v1 && h === 0) out.push({ vals:v1, msg:`Undo the ${c > 0 ? "+ " + c : "− " + -c} first: ${c > 0 ? "take " + c + " from" : "add " + -c + " to"} both sides, then take the square root.` });
    const v2 = pm((k + c) / a); if(v2 && h === 0) out.push({ vals:v2, msg:`To undo ${c > 0 ? "+ " + c : "− " + -c}, ${c > 0 ? "take it away" : "add it"}: ${c > 0 ? "−" : "+"} on both sides, not ${c > 0 ? "+" : "−"}.` });
    const v3 = pm(k / a - c); if(v3 && a !== 1 && h === 0) out.push({ vals:v3, msg:`Undo the ${c > 0 ? "+" : "−"} ${Math.abs(c)} before dividing by ${a}: the last thing done to x² is undone first.` });
  }
  if(h !== 0){
    const t = (k - c) / a;
    if(t >= 0){ const r = Math.sqrt(t); out.push({ vals:[r, -r], msg:`That's what x ${h > 0 ? "−" : "+"} ${Math.abs(h)} equals. Now ${h > 0 ? "add " + h + " to" : "take " + -h + " from"} both sides.` }); out.push({ vals:[-h + r, -h - r], msg:`To undo x ${h > 0 ? "−" : "+"} ${Math.abs(h)}, ${h > 0 ? "add" : "take away"} ${Math.abs(h)}: the answers are ${numH(Q(h))} ± ${Number.isInteger(r) ? r : rootH(t, 2)}.` }); }
  }
  return out;
}
function setFor(q, mode, lv){
  const A = powAns(q.p), p = q.p, two = p.n === 2;
  const r = two && A.tI != null && A.tI >= 0 ? rootH(A.tI, 2) : "";
  return setF(A.xs, { mode, slips:two ? sqSlips(p) : [],
    oneMsg:two ? (qz(A.h) ? `${r} and −${r} both square to ${A.tI}: a square root gives ±, two answers.` : `${xhH(toQ(p.h))} could be ${r} or −${r}: both square to ${A.tI}. Two answers.`) : "",
    extraMsg:two ? "" : `A cube root has just one answer: only one number cubes to ${numH(A.t)}${qv(A.t) < 0 ? " (a negative cube root)" : ""}, so no ±.`,
    noneMsg:two ? `No number squared is negative, so this has no solution.` : `Every number has exactly one cube root, so there is one answer.`,
    p3:!two,
    negCube:!two && qv(A.t) < 0 });
}
const whyPow = (q, mode) => () => {
  const A = powAns(q.p);
  const d2 = mode === "dec2" ? A.xs.map(x => `${LV("x")} ≈ ${fix2(x)}`).join(` <span class="orW">or</span> `) : decList(A.xs);
  const ans = A.n === 0 ? "No solution: a square is never negative." : A.pm ? M(`${LV("x")} = ${A.pm}`) + ` (${d2})` : A.whole ? ansList(A.H) : ansList(A.H) + ` (${d2})`;
  return `${ans} ${solH(q._R)}`;
};
const ASK = { exact:"Solve. Give exact answers.", dec2:"Solve. Give each answer to 2 decimal places." };

/* read the answers off the graphs (Sweet) */
function sqRead(lv, n){
  const q = n === 3 ? cuQ("cube", "perfS") : sqQ("sq", "perfS"); if(!q) return null;
  const it = item({ cat:n === 3 ? "sq-cube" : "sq-square", q:`The graphs of ${M(`${LV("y")} = ${pwH(q.p)}`)} (blue) and ${M(`${LV("y")} = ${numH(Q(q.p.k))}`)} (green) are drawn. Use them to solve the equation.`,
    working:M(powC(q.p)), plane:planeOf(q), lines:[XS_ARE], fields:[setFor(q, "exact", lv)],
    why:() => `The graphs meet ${q.sol.n === 2 ? `twice, at ${ansList(powAns(q.p).H, "and")}: two answers, a number and its negative.` : `once, at ${ansList(powAns(q.p).H)}: one answer.`}` });
  return withModel(it, q, "answer", "graph");
}
/* solve a square or a cube */
function sqSolve(lv, form, rt, mode){
  const make = () => sqBuild(form, rt);
  const q = fresh(make, qKeyOf); if(!q) return null;
  const A = powAns(q.p);
  if(mode === "dec2" && A.whole) return null;
  const it = item({ cat:mode === "dec2" ? "sq-decimal" : "sq-square", q:A.n === 0 && LVI[lv] >= 1 ? ASK.exact.replace("Give exact answers.", "Give exact answers, or choose No solution.") : ASK[mode || "exact"], working:M(powC(q.p)),
    lines:[XS_ARE], fields:[setFor(q, mode || "exact", lv)], why:whyPow(q, mode) });
  return powModel(it, lv, q, make);
}
function cubeSolve(lv, form, rt, mode){
  const make = () => cuBuild(form, rt);
  const q = fresh(make, qKeyOf); if(!q) return null;
  const A = powAns(q.p);
  if(mode === "dec2" && A.whole) return null;
  const it = item({ cat:mode === "dec2" ? "sq-decimal" : "sq-cube", q:ASK[mode || "exact"], working:M(powC(q.p)), lines:[XS_ARE], fields:[setFor(q, mode || "exact", lv)], why:whyPow(q, mode) });
  return powModel(it, lv, q, make);
}
/* how many solutions: from the picture (Sweet), from the equation (Mild +) */
function sqHowManyPic(lv){
  const w = pick([2, 1, 0]), h = pick([0, 0, -2, -1, 1, 2, 3]), c = pick(nz([-6, -4, -3, -2, 1, 2, 3, 4]));
  const t = w === 2 ? pick([1, 4, 9]) : w === 1 ? 0 : -pick([2, 3, 4, 6]);
  const q = fresh(() => powQ1(2, 1, h, c, t, "pic"), qKeyOf); if(!q) return null;
  const it = item({ cat:"sq-howmany", q:`The graphs of both sides are drawn. How many solutions does the equation have?`, working:M(powC(q.p)), plane:planeOf(q),
    mc:mcFixed([[HOWQ[2], q.sol.n === 2], [HOWQ[1], q.sol.n === 1], [HOWQ[0], q.sol.n === 0]]), mcRow:true,
    why:why(q.sol.n === 2 ? `The flat line is above the parabola's lowest point, so they meet twice.` : q.sol.n === 1 ? `The flat line just touches the parabola at its lowest point: one solution.` : `The flat line is below the parabola's lowest point: they never meet. No solution.`) });
  return withModel(it, q, "answer", "graph");
}
function sqHowManyEq(lv){
  const w = pick(["two", "one", "none", "cube"]);
  const q = w === "cube" ? cuQ(pick(["cube", "cubec"]).replace("cubec", "acubec"), "perf") : sqQ(pick(["sqc", "sq", "asqc"]), w === "two" ? pick(["perf", "surd"]) : w === "one" ? "zero" : "neg");
  if(!q || (w === "cube" && qv(q.sol.t) >= 0 && Math.random() < .7)) return null;
  const R2 = `Two: ${LV("x")}² equals a positive number, which has two square roots`, R1 = `One: ${LV("x")}² equals 0, and only 0 squares to 0`,
    R0 = `None: ${LV("x")}² would have to be negative, and no square is negative`, RC = "One: every number has exactly one cube root, even a negative number";
  const right = q.p.n === 3 ? RC : q.sol.n === 2 ? R2 : q.sol.n === 1 ? R1 : R0;
  const it = item({ cat:"sq-howmany", q:`Without solving: how many solutions does this equation have?`, working:M(powC(q.p)),
    mc:mcOf(right, q.p.n === 3 ? [RC, R0, "Two: a cube root gives ±, like a square root", R1] : [R2, R1, R0, "Two: there is always a positive and a negative answer"]),
    why:why(q.p.n === 3 ? `Get ${LV("x")}³ on its own: ${LV("x")}³ = ${numH(q.sol.t)}. ${qv(q.sol.t) < 0 ? "A negative number cubed is negative, so there is a negative answer. " : ""}Every number has exactly one cube root: one solution.` : `Get ${LV("x")}² on its own: ${LV("x")}² = ${numH(q.sol.t)}. ${q.sol.n === 2 ? "A positive number has two square roots: two solutions." : q.sol.n === 1 ? "Only 0 squares to 0: one solution." : "No square is negative: no solution."}`) });
  return withModel(it, q, "last", "graph", { example:exampleOf(() => w === "cube" ? cuBuild("acubec", "perf") : sqBuild("sqc", pick(["perf", "zero", "neg"])), q) });
}
/* the first move: undo the last thing done to x */
function sqFirstMove(lv){
  const useH = Math.random() < .4;
  const q = useH ? fresh(() => { const h = pick(nz([-4, -3, -2, 2, 3, 4])), c = pick(nz([-7, -5, -3, 2, 4, 6, 9])); return powQ1(2, 1, h, c, pick([4, 9, 16, 25]), "hc"); }, qKeyOf) : sqQ("asqc", "perf");
  if(!q) return null;
  const p = q.p, c = p.c, h = p.h, a = p.a;
  const right = c > 0 ? `Take ${c} from both sides` : `Add ${-c} to both sides`;
  const wr = useH ? [`${h > 0 ? "Add" : "Take"} ${Math.abs(h)} ${h > 0 ? "to" : "from"} both sides`, "Square-root both sides", `${c > 0 ? "Add" : "Take"} ${Math.abs(c)} ${c > 0 ? "to" : "from"} both sides`]
    : [`Divide both sides by ${a}`, "Square-root both sides", `Take ${a} from both sides`];
  const it = item({ cat:"sq-moves", q:`What is the <b>first</b> move to solve this equation?`, working:M(powC(q.p)), mc:mcOf(right, wr),
    why:why(`Undo the last thing done to ${LV("x")} first. ${useH ? `${LV("x")} → take away ${h > 0 ? h : ""}${h < 0 ? "add " + -h : ""} → square → ${c > 0 ? "+ " + c : "− " + -c}` : `${LV("x")} → square → × ${a} → ${c > 0 ? "+ " + c : "− " + -c}`}: the ${c > 0 ? "+ " + c : "− " + -c} was last, so it goes first. The square root only works once the square is on its own.`) });
  return withModel(it, q, "last", "work", { start:"solve", example:exampleOf(() => useH ? powQ1(2, 1, pick([-3, 2, 4]), pick([-5, 3, 7]), pick([4, 9, 16]), "hc") : sqBuild("asqc", "perf"), q) });
}
/* spot the mistake */
const MIS = {
  pm:"Only one answer: the negative square root is missing",
  cpm:"A ± on a cube root: a cube has only one root",
  sum:"Square-rooted each part separately: the number has to be taken away first",
  div:"Multiplied when it should divide, to get the square on its own",
  hsg:"Undid the bracket the wrong way: x − h needs + h, not − h"
};
function sqMistake(lv){
  const kinds = LVI[lv] <= 1 ? ["pm", "cpm", "pm"] : ["sum", "pm", "cpm", "div", "hsg"];
  const k = pick(kinds);
  let q, lines;
  const L = (a, b) => `<div class="wkL nw">${a}<span class="op">=</span>${b}</div>`;
  if(k === "pm"){ q = Math.random() < .5 ? sqQ("sq", "perf") : sqQ("hsq", "perfS"); if(!q) return null; const p = q.p, r = Math.sqrt(q.sol.t.n / q.sol.t.d);
    lines = [L(pwH(p), numH(Q(p.k)))].concat(p.h ? [L(xhH(Q(p.h)), String(r)), L(LV("x"), numH(Q(p.h + r)))] : [L(LV("x"), String(r))]); }
  else if(k === "cpm"){ q = fresh(() => { const c = cuBuild("cube", "perf"); return c && Math.abs(c.p.k) >= 8 ? c : null; }, qKeyOf); if(!q) return null; const p = q.p, r = Math.round(Math.cbrt(p.k));
    lines = [L(pwH(p), numH(Q(p.k))), L(LV("x"), `±${Math.abs(r)}`)]; }
  else if(k === "sum"){ const [r, c] = pick([[4, 9], [3, 16], [8, 36], [6, 64], [12, 25]]), rc = Math.sqrt(c); q = fresh(() => powQ1(2, 1, 0, c, r * r, "sum"), qKeyOf); if(!q) return null;
    const k0 = q.p.k, s = Math.sqrt(k0);
    if(!Number.isInteger(s)) return null;
    lines = [L(pwH(q.p), numH(Q(k0))), L(`${LV("x")}<span class="op">+</span>${rc}`, `±${s}`), L(LV("x"), `${s - rc} <span class="orW">or</span> ${numH(Q(-s - rc))}`)]; }
  else if(k === "div"){ q = sqQ("asq", "perfS"); if(!q) return null; const p = q.p;
    lines = [L(pwH(p), numH(Q(p.k))), L(`${LV("x")}<sup>2</sup>`, numH(Q(p.k * p.a))), L(LV("x"), `±${dec2(Math.sqrt(p.k * p.a))}`)]; }
  else { q = sqQ("hsq", "perfS"); if(!q) return null; const p = q.p, r = Math.sqrt(qv(q.sol.t));
    lines = [L(pwH(p), numH(Q(p.k))), L(xhH(Q(p.h)), `±${r}`), L(LV("x"), `${numH(Q(-p.h + r))} <span class="orW">or</span> ${numH(Q(-p.h - r))}`)]; }
  const who = pick(["Sam", "Ava", "Leo", "Mia", "Kai", "Zoe", "Noah", "Ella"]);
  const it = item({ cat:"sq-mistake", q:`${who} solved this equation. What went wrong?`, working:`<div class="stWork"><div class="who">${who}'s working:</div>${lines.join("")}</div>`,
    mc:mcOf(MIS[k], Object.keys(MIS).filter(x => x !== k).map(x => MIS[x])),
    why:() => `${MIS[k]}. The right answer: ${powAns(q.p).pm ? M(`${LV("x")} = ${powAns(q.p).pm}`) : ansList(powAns(q.p).H)}. ${solH(q._R)}` });
  const EXM = { pm:() => sqBuild(pick(["sq", "hsq"]), "perfS"), cpm:() => cuBuild("cube", "perf"), sum:() => sqBuild("sqc", "perf"), div:() => sqBuild("asq", "perfS"), hsg:() => sqBuild("hsq", "perfS") };
  return withModel(it, q, "last", "work", { example:exampleOf(EXM[k], q), start:"solve" });
}
/* why a cube always has an answer */
function cubeWhy(lv){
  const t = pick([10, 20, 30, 50, 64, 27, 8]), cube = isCube(t);
  const RT = "A negative number cubed is negative, but every number squared is positive or 0";
  const it = item({ cat:"sq-howmany", q:`${M(`${LV("x")}<sup>3</sup> = −${t}`)} has a solution, but ${M(`${LV("x")}<sup>2</sup> = −${t}`)} has none. Why?`,
    mc:mcOf(RT, [`${t} is not a perfect ${cube ? "square" : "cube"}`, `${LV("x")}<sup>2</sup> = −${t} does have one: ${LV("x")} = −${RAD(String(t))}`, "A cube root gives ±, so one of the two answers must work"]),
    why:why(`(−${cube ? Math.round(Math.cbrt(t)) : RAD(String(t), 3)})<sup>3</sup> = −${t}, so ${LV("x")}³ = −${t} has exactly one answer. But a square is never negative (a negative times a negative is positive), so no ${LV("x")} squares to −${t}.`) });
  return it;
}
/* the number that gives exactly one, or none */
function sqKOne(lv){
  const v = pick(["one", "none", "zero"]);
  if(v === "one"){ const h = pick(nz([-4, -3, -2, 2, 3, 5])), c = pick(nz([-6, -3, 2, 4, 7])), p = { n:2, a:1, h, c, k:0 };
    return item({ cat:"sq-howmany", q:`This equation has <b>exactly one</b> solution. What is ${LV("k")}?`, working:M(eqC(pwH(p), "=", LV("k"))), lines:[`${LV("k")} = @F0@`],
      fields:[num(Q(c), { slips:[{ v:Q(0), msg:`${pwH({ n:2, a:1, h, c:0 })} = 0 has one solution, but the + ${c > 0 ? c : "(" + c + ")"} is still on the left.` }, { v:Q(-c), msg:"Check the sign: move the number across." }] })],
      why:why(`One solution when the flat line touches the parabola's lowest point, (${numH(Q(h))}, ${numH(Q(c))}): ${LV("k")} = ${c}. Then ${pwH({ n:2, a:1, h, c:0 })} = 0, and only 0 squares to 0.`) }); }
  if(v === "none"){ const c = pick([3, 5, 6, 8, 10, 12]), p = { n:2, a:1, h:0, c, k:0 };
    return item({ cat:"sq-howmany", q:`This equation has <b>no</b> solution. What is the largest whole number ${LV("k")} could be?`, working:M(eqC(pwH(p), "=", LV("k"))), lines:[`${LV("k")} = @F0@`],
      fields:[num(Q(c - 1), { slips:[{ v:Q(c), msg:`When ${LV("k")} = ${c}, ${LV("x")}² = 0: that has one solution (${LV("x")} = 0).` }] })],
      why:why(`${LV("x")}² = ${LV("k")} − ${c} has no solution when ${LV("k")} − ${c} is negative, so ${LV("k")} < ${c}: the largest whole number is ${c - 1}.`) }); }
  const a = pick([2, 3, 5]), h = pick(nz([-4, -2, 1, 3, 6])), p = { n:2, a, h, c:0, k:0 };
  return item({ cat:"sq-howmany", q:`This equation has <b>exactly one</b> solution. What is ${LV("k")}?`, working:M(eqC(pwH(p), "=", LV("k"))), lines:[`${LV("k")} = @F0@`],
    fields:[num(Q(0), { slips:[{ v:Q(h), msg:`That's the solution, ${LV("x")} = ${h}. The question asks for ${LV("k")}.` }] })],
    why:why(`A square is 0 only when the bracket is 0, and that happens once. Any other ${LV("k")} gives two solutions or none. So ${LV("k")} = 0 (and then ${LV("x")} = ${h}).`) });
}
/* complete the square (tab 4's solving) */
function sqComplete(lv, kinds){
  const make = () => { S.set.ans = "neg"; const q = makeQ(4, pick(kinds || ["two", "surd"])); if(!q) return null; q._R = derive(q); return q._R ? q : null; };
  const q = fresh(make, qKeyOf); if(!q) return null;
  const xs = roots4(q), tI = qv(q.qq), H = q.H, whole = isSq(tI);
  const xsH = whole ? xs.map(x => numH(Q(Math.round(x)))) : [];
  const it = item({ cat:"sq-complete", q:`Solve by completing the square. Give exact answers.`, working:M(quadC(q.p)), lines:[XS_ARE],
    fields:[setF(xs, { oneMsg:`${qz(H) ? LV("x") : "(" + xhH(H) + ")"}² = ${numH(q.qq)} has two square roots: ±.` })],
    why:() => `${whole ? ansList(xsH) : M(`${LV("x")} = ${numH(H)}<span class="op">±</span>${rootH(tI, 2)}`)}. ${solH(q._R)}` });
  return withModel(it, q, "last", "work", { example:exampleOf(make, q), start:"solve" });
}
