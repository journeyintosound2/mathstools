
/* =====================================================================
   CHOOSE A METHOD (tab 4: MA5-EQU-P-02)
   ===================================================================== */
const plainQ = q => !q.ctx && !q.red && q.p.k === 0;
/* b² − 4ac */
function cDisc(lv){
  const q = toolQ(4, pick(["fac", "surd", "none", "one"]), q => plainQ(q) && q.std.a > 0 && (LVI[lv] ? true : q.std.a === 1) && Math.abs(q.D) <= 120); if(!q) return null;
  const P = q.std, b = P.b, a = P.a, c = P.c;
  const it = item({ cat:"cm-test", q:`Work out ${LV("b")}<sup>2</sup> − 4${LV("a")}${LV("c")} for this equation.`, working:M(eqOf(q)),
    lines:[`${LV("b")}<sup>2</sup> − 4${LV("a")}${LV("c")} = @F0@`],
    fields:[num(Q(q.D), { slips:[{ v:Q(b * b + 4 * a * c), msg:`Watch the sign: − 4 × ${pN(a)} × ${pN(c)} is ${mN(-4 * a * c)}.` }, { v:Q(-b * b - 4 * a * c), msg:`${pN(b)}<sup>2</sup> is positive: a square is never negative.` }, { v:Q(2 * b - 4 * a * c), msg:`${LV("b")}<sup>2</sup> is ${pN(b)} × ${pN(b)}, not 2 × ${pN(b)}.` }] })],
    why:why(`${LV("a")} = ${mN(a)}, ${LV("b")} = ${mN(b)}, ${LV("c")} = ${mN(c)}: ${pN(b)}<sup>2</sup> − 4 × ${pN(a)} × ${pN(c)} = ${b * b} ${-4 * a * c < 0 ? "−" : "+"} ${Math.abs(4 * a * c)} = ${mN(q.D)}. ${q.D < 0 ? "Negative: no answer." : q.D === 0 ? "0: one answer." : isSq(q.D) ? "A square number: it factorises." : "Positive, not a square: two answers with surds."}`) });
  doneQ();
  return withModel(it, q, "before:disc", { view:"work" });
}
/* how many answers? */
const HOW = { 2:"Two answers: b² − 4ac is positive", 1:"One answer: b² − 4ac is 0", 0:"No answer: b² − 4ac is negative" };
function cHowMany(lv){
  const want = pick([2, 2, 1, 0]);
  const q = toolQ(4, want === 2 ? ["fac", "surd"] : want === 1 ? "one" : "none", q => plainQ(q) && (LVI[lv] ? true : q.std.a === 1)); if(!q) return null;
  const it = item({ cat:"cm-test", q:`Without solving: how many answers does this equation have?`, working:M(eqOf(q)),
    mc:mcFixed([[HOW[2], q.nSol === 2], [HOW[1], q.nSol === 1], [HOW[0], q.nSol === 0]]),
    why:why(`${LV("b")}<sup>2</sup> − 4${LV("a")}${LV("c")} = ${pN(q.std.b)}<sup>2</sup> − 4 × ${pN(q.std.a)} × ${pN(q.std.c)} = ${mN(q.D)}. ${q.nSol === 2 ? "Positive: the parabola crosses the x-axis twice." : q.nSol === 1 ? "0: the parabola just touches the x-axis." : "Negative: there is no square root, and the parabola never meets the x-axis."}`) });
  doneQ();
  return withModel(it, q, "before:disc", { view:"work" });
}
/* which method? */
const METH = { F:`Factorise: ${"b² − 4ac"} is a square number`, C:"Complete the square: a = 1 and b is even", Q:"The formula: it doesn't factorise with whole numbers", G:"Draw a graph: it gives the exact answers" };
function cMethod(lv){
  const want = pick(["F", "C", "Q"]);
  const q = toolQ(4, want === "F" ? "fac" : "surd", q => plainQ(q) && q.std.a > 0 && bestDoor(q) === want && (want !== "Q" || q.std.a > 1 || q.std.b % 2)); if(!q) return null;
  const it = item({ cat:"cm-method", q:`Which method is quickest for this equation?`, working:M(eqOf(q)),
    mc:mcFixed(["F", "C", "Q", "G"].map(k => [METH[k], k === want])), mcGrid:true,
    why:why(`${LV("b")}<sup>2</sup> − 4${LV("a")}${LV("c")} = ${mN(q.D)}${isSq(q.D) ? `, a square number (${Math.sqrt(q.D)}²), so it factorises` : ": not a square, so it won't factorise with whole numbers"}. ${want === "C" ? `${LV("a")} = 1 and ${LV("b")} = ${mN(q.std.b)} is even, so completing the square is quick.` : want === "Q" ? "The formula works for every quadratic." : ""} (A graph can only estimate.)`) });
  doneQ();
  return withModel(it, q, "before:door", { view:"work" });
}
/* a, b and c, once one side is 0 */
function cABC(lv){
  const q = toolQ(4, ["fac", "surd"], q => plainQ(q) && q.std.a > 0 && q.std.b && q.std.c); if(!q) return null;
  const P = q.std, t = pick([0, 1, 2]);
  const Lp = t === 0 ? { a:P.a, b:P.b, c:0 } : t === 1 ? { a:P.a, b:0, c:0 } : { a:P.a, b:0, c:P.c }, Rp = pAdd(Lp, P, -1);
  const it = item({ cat:"cm-test", q:`Write the equation as ${LV("a")}${LV("x")}<sup>2</sup> + ${LV("b")}${LV("x")} + ${LV("c")} = 0. What are ${LV("a")}, ${LV("b")} and ${LV("c")}?`,
    working:M(eqC(polyH(Lp), polyH(Rp))), lines:[`@F0@`], fields:[abcF(P.a, P.b, P.c)],
    why:why(`Make one side 0: ${M(`${polyH(P)} = 0`)}. So ${LV("a")} = ${mN(P.a)}, ${LV("b")} = ${mN(P.b)}, ${LV("c")} = ${mN(P.c)}. (Moving a term across changes its sign.)`) });
  doneQ();
  return it;
}
/* solve: a chosen method (F, C, Q, or best) and a form (exact or dec2) */
const ASKM = { F:"Solve by factorising.", C:"Solve by completing the square.", Q:"Solve with the quadratic formula.", best:"Solve. Choose a method." };
function cSolve(lv, kinds, door, mode, ok){
  const q = toolQ(4, kinds, q => !q.red && (!ok || ok(q)), door); if(!q) return null;
  const A = ansOf(q);
  const ask = ASKM[door || "best"] + (A.none ? "" : mode === "dec2" ? " Give each answer to 2 decimal places." : A.exact ? " Give every answer." : " Give exact answers.");
  const f = zSet(q, { mode:mode || "exact", noneMsg:`${LV("b")}<sup>2</sup> − 4${LV("a")}${LV("c")} = ${mN(q.D)}: there is no answer.` });
  if(q.fac) f.slips = zpSlips(q.fac.top, q.fac.left);
  if(q.nSol === 2 && !q.sq){ const P = q.std; f.slips = (f.slips || []).concat([
    { vals:[(P.b - Math.sqrt(q.D)) / (2 * P.a), (P.b + Math.sqrt(q.D)) / (2 * P.a)], msg:`The formula starts with −${LV("b")}: the opposite of ${mN(P.b)} is ${mN(-P.b)}.` },
    { vals:[-P.b - Math.sqrt(q.D) / (2 * P.a), -P.b + Math.sqrt(q.D) / (2 * P.a)], msg:`Divide the whole top by 2${LV("a")}, not just the square root.` }]); }
  if(q.nSol === 1) f.extraMsg = `${LV("b")}<sup>2</sup> − 4${LV("a")}${LV("c")} = 0, so there is only one answer.`;
  const it = item({ cat:A.none ? "cm-none" : door === "Q" ? "cm-formula" : door === "C" ? "cm-square" : door === "F" ? "cm-factor" : "cm-choose", q:ask, working:M(eqOf(q)), lines:[XS_ARE], fields:[f],
    why:zWhy(q, `${q.D < 0 ? "" : `${LV("b")}<sup>2</sup> − 4${LV("a")}${LV("c")} = ${mN(q.D)}.`}`) });
  doneQ();
  return withModel(it, q, "answer");
}
/* the formula with whole-number answers (Sweet): it works even when it factorises */
const cFormWhole = lv => cSolve(lv, "fac", "Q", "exact", q => q.std.a === 1 && plainQ(q));
/* a formula or a story */
function cForm(lv, fid){
  const q = toolQ(4, "form", q => q.ctx && (!fid || q.ctx.s === fid)); if(!q) return null;
  const F = FORMS.find(z => z.id === q.ctx.s), o = q.ctx.o, A = ansOf(q);
  let it;
  if(q.ctx.s === "ball"){
    it = item({ cat:"cm-form", story:F.text(o), q:`Solve. Give every time that fits.`, lines:[XS_ARE], vx:"t",
      fields:[setF(A.xs, { oneMsg:`The ball is ${o.h} m high twice: once on the way up and once on the way down.` })],
      why:why(`${M(`${polyH(P1Of(q))} = ${o.h}`)}, so ${M(`${polyH(q.std)} = 0`)}, ${M(`${prodH(q.fac.top, q.fac.left)} = 0`)}: ${LV("t")} = ${o.t1} or ${LV("t")} = ${o.t2}. Both fit: up, then down.`) });
  } else {
    const w = A.xs.find(x => x > 0), bad = A.xs.find(x => x < 0);
    it = item({ cat:"cm-form", story:F.text(o), q:`Let the path be ${LV("x")} m wide. Write an equation, solve it, and give the width.`, lines:[`width = @F0@ m`],
      fields:[num(qOf(w), { slips:bad != null ? [{ v:qOf(bad), msg:"That's the other answer of the equation, but a width can't be negative." }] : [] })],
      why:why(`The whole area take away the lawn: ${M(`(${o.L0} + 2${LV("x")})(${o.W0} + 2${LV("x")}) − ${o.L0 * o.W0} = ${o.A}`)}, so ${M(`${polyH(P1Of(q))} = ${o.A}`)}, then ${M(`${polyH(q.std)} = 0`)}. The answers are ${numH(qOf(w))} and ${numH(qOf(bad))}; a width can't be negative, so the path is ${numH(qOf(w))} m wide.`) });
  }
  doneQ();
  return withModel(it, q, "answer");
}
/* reducible to a quadratic */
function cRed(lv){
  const q = toolQ(4, "red"); if(!q) return null;
  const u1 = Math.round(q.xs4[2] * q.xs4[2]), u2 = Math.round(q.xs4[3] * q.xs4[3]), r1 = Math.round(q.xs4[2]), r2 = Math.round(q.xs4[3]);
  const it = item({ cat:"cm-reduce", q:`Solve. Give every answer.${LVI[lv] <= 2 ? ` (Let ${LV("u")} = ${LV("x")}<sup>2</sup>.)` : ""}`, working:M(eqOf(q)), lines:[XS_ARE],
    fields:[setF(q.xs4, { slips:[{ vals:[r1, r2], msg:`Each ${LV("x")}<sup>2</sup> = ${LV("u")} has two answers: ${LV("x")} = ±${RAD(LV("u"))}.` }, { vals:[u1, u2], msg:`Those are the values of ${LV("u")} = ${LV("x")}<sup>2</sup>. Now solve ${LV("x")}<sup>2</sup> = ${u1} and ${LV("x")}<sup>2</sup> = ${u2}.` }],
      oneMsg:`There are four answers: ${LV("x")}<sup>2</sup> = ${u1} and ${LV("x")}<sup>2</sup> = ${u2} each give two.` })],
    why:why(`Let ${LV("u")} = ${LV("x")}<sup>2</sup>: ${M(`${LV("u")}<sup>2</sup> − ${-q.u.b}${LV("u")} + ${q.u.c} = 0`)}, ${M(`(${LV("u")} − ${u1})(${LV("u")} − ${u2}) = 0`)}, so ${LV("u")} = ${u1} or ${u2}. Then ${LV("x")} = ±${r1} or ±${r2}: four answers. ${solH(q._R)}`) });
  doneQ();
  return withModel(it, q, "answer");
}
/* the k for exactly one answer */
function cK(lv){
  if(Math.random() < .5){
    const h = pick([-6, -5, -4, -3, -2, 2, 3, 4, 5, 6]), b = 2 * h;
    return item({ cat:"cm-test", q:`For which value of ${LV("k")} does this equation have <b>exactly one</b> answer?`, working:M(eqC(`${LV("x")}<sup>2</sup><span class="op">${b < 0 ? "−" : "+"}</span>${Math.abs(b)}${LV("x")}<span class="op">+</span>${LV("k")}`, "0")),
      lines:[`${LV("k")} = @F0@`], fields:[num(Q(h * h), { slips:[{ v:Q(b * b), msg:`One answer: ${LV("b")}<sup>2</sup> − 4${LV("a")}${LV("c")} = 0, so ${b * b} − 4${LV("k")} = 0. Divide by 4.` }, { v:Q(Math.abs(h)), msg:`Square it: (${LV("x")} ${h < 0 ? "−" : "+"} ${Math.abs(h)})<sup>2</sup> expands to …` }] })],
      why:why(`One answer when ${LV("b")}<sup>2</sup> − 4${LV("a")}${LV("c")} = 0: ${b * b} − 4${LV("k")} = 0, so ${LV("k")} = ${h * h}. Then the left side is ${M(`(${fH({ a:1, b:h })})<sup>2</sup>`)}.`) });
  }
  const r = pick([2, 3, 4, 5, 6]), a = pick([1, 1, 4, 9]), sa = Math.sqrt(a), c = r * r;
  return item({ cat:"cm-test", q:`This equation has <b>exactly one</b> answer, and ${LV("k")} is positive. What is ${LV("k")}?`,
    working:M(eqC(`${a === 1 ? "" : a}${LV("x")}<sup>2</sup><span class="op">+</span>${LV("k")}${LV("x")}<span class="op">+</span>${c}`, "0")),
    lines:[`${LV("k")} = @F0@`], fields:[num(Q(2 * sa * r), { slips:[{ v:Q(4 * a * c), msg:`${LV("b")}<sup>2</sup> = 4${LV("a")}${LV("c")} = ${4 * a * c}: now take the square root.` }, { v:Q(sa * r), msg:`(${sa === 1 ? "" : sa}${LV("x")} + ${r})<sup>2</sup> has a middle term of 2 × ${sa === 1 ? "" : sa + " × "}${r}.` }] })],
    why:why(`One answer: ${LV("k")}<sup>2</sup> − 4 × ${a} × ${c} = 0, so ${LV("k")}<sup>2</sup> = ${4 * a * c} and ${LV("k")} = ${2 * sa * r} (positive). The left side is ${M(`(${sa === 1 ? "" : sa}${LV("x")} + ${r})<sup>2</sup>`)}.`) });
}
/* spot the mistake in the formula */
function cMistakeF(lv){
  const q = toolQ(4, "surd", q => plainQ(q) && q.std.a > 0 && q.std.b !== 0 && Math.abs(q.std.b) <= 9); if(!q) return null;
  const P = q.std, a = P.a, b = P.b, D = q.D, who = pick(["Ava", "Leo", "Mia", "Kai", "Zoe", "Sam", "Noah"]);
  const types = a > 1 ? ["sign", "half", "twoa"] : ["sign", "half"], type = pick(types);
  const top = (bb) => `${mN(bb)}<span class="op">±</span>${RAD(String(D))}`;
  const line = type === "sign" ? FR(top(b), String(2 * a)) : type === "half" ? `${mN(-b)}<span class="op">±</span>${FR(RAD(String(D)), String(2 * a))}` : FR(top(-b), "2");
  const T = { sign:`It should start with −${LV("b")} = ${mN(-b)}: the opposite of ${LV("b")}`, half:`The whole top should be divided by 2${LV("a")}, not just the square root`,
    twoa:`The bottom should be 2${LV("a")} = ${2 * a}, not 2` };
  const wr = Object.keys(T).filter(k => k !== type && (k !== "twoa" || a > 1)).map(k => T[k]);
  const it = item({ cat:"cm-mistake", q:`${who} used the quadratic formula on this equation and wrote the line below. What went wrong?`,
    working:M(eqOf(q)) + `<div class="stWork"><div class="who">${who}'s working:</div><div class="wkL bad">${LV("x")}<span class="op">=</span>${line}</div></div>`,
    mc:mcOf(T[type], wr.concat([`Nothing: ${who}'s line is right`])),
    why:why(`${LV("a")} = ${mN(a)}, ${LV("b")} = ${mN(b)}, ${LV("c")} = ${mN(P.c)}, ${LV("b")}<sup>2</sup> − 4${LV("a")}${LV("c")} = ${D}: ${M(`${LV("x")} = ${FR(top(-b), String(2 * a))}`)}${formulaAns(P).h !== FR(top(-b), String(2 * a)) ? `, which simplifies to ${M(`${LV("x")} = ${formulaAns(P).h}`)}` : ""}.`) });
  doneQ();
  return it;
}
