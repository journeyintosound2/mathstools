
/* =====================================================================
   NON-MONIC (tab 3, and tab 1's factors with a number in front of x: MA5-EQU-P-02)
   ===================================================================== */
const fracR = q => q.roots.some(r => r.d !== 1);
/* a product = 0, with a number in front of x in a factor: the answer can be a fraction */
function nSolveProd(lv, kinds){
  tryOn(lv);
  const q = toolQ(1, kinds || ["lin"], q => !q.k && smallR(q, 8) && (LVI[lv] ? true : q.roots.every(r => qv(r) >= 0) || q.kind === "lin")); if(!q) return null;
  const f = [q.f1, q.f2].find(f => f.a !== 1 && f.b) || q.f1;
  const it = item({ cat:"nm-product", q:`Solve. Give every answer.`, working:M(eqOf(q)), lines:[XS_ARE], fields:[zSet(q)],
    why:zWhy(q, f.a !== 1 && f.b ? `${fH(f)} = 0 means ${f.a}${LV("x")} = ${mN(-f.b)}, so ${LV("x")} = ${numH(fRoot(f))}: divide by ${f.a} as well.` : `A product is 0 only if a factor is 0.`) });
  doneQ();
  return withModel(it, q, "answer");
}
/* is x = a (a fraction) an answer? The slip: the number in the bracket, not divided */
function nIsSol(lv){
  tryOn(lv);
  const q = toolQ(1, "lin", q => !q.k && smallR(q, 8)); if(!q) return null;
  const f = [q.f1, q.f2].find(f => f.a !== 1) || q.f1, right = fRoot(f);
  const w = pick(["right", "nodiv", "sign"]);
  const a = w === "right" ? right : w === "nodiv" ? Q(-f.b) : qng(right);
  const ok = qeq(a, right) || q.roots.some(r => qeq(r, a));
  const v1 = qa(qm(Q(q.f1.a), a), Q(q.f1.b)), v2 = qa(qm(Q(q.f2.a), a), Q(q.f2.b));
  const it = item({ cat:"nm-product", q:`Is ${M(`${LV("x")} = ${numH(a)}`)} a solution of this equation?`, working:M(eqOf(q)), lines:[`@F0@`], fields:[yn(ok ? "yes" : "no")],
    why:why(`Put ${LV("x")} = ${numH(a)} in: the brackets are ${par(v1)} and ${par(v2)}, and the product is ${numH(qm(v1, v2))}. ${ok ? "It's 0: yes." : `Not 0: no. ${fH(f)} = 0 when ${LV("x")} = ${numH(right)}.`}`) });
  doneQ();
  return withModel(it, q, "answer");
}
/* the first move: divide every term, or × (−1) */
function nFirstMove(lv, type){
  if(type === "neg"){
    const q = toolQ(3, "neg", q => smallR(q, 8)); if(!q) return null;
    const R = `Multiply both sides by −1, so the ${LV("x")}<sup>2</sup> term is positive`;
    const it = item({ cat:"nm-first", q:`What is a good first move to solve this equation?`, working:M(eqOf(q)),
      mc:mcOf(R, [`Take ${LV("x")}<sup>2</sup> from both sides`, `Divide only the −${LV("x")}<sup>2</sup> by −1`, `Take the square root of both sides`]),
      why:why(`× (−1) on both sides: every sign changes, and 0 × (−1) is still 0. ${M(`${polyH(q.std)} = 0`)} is easier to factorise: ${M(`${prodH(q.g1, q.g2)} = 0`)}.`) });
    doneQ();
    return withModel(it, q, "before:move");
  }
  const q = toolQ(3, "div", q => smallR(q, 8)); if(!q) return null;
  const d = q.div, L = q.L;
  const R = `Divide every term by ${d}`;
  const it = item({ cat:"nm-first", q:`What is a good first move to solve this equation?`, working:M(eqOf(q)),
    mc:mcOf(R, [`Divide only the ${M(polyH({ a:L.a, b:0, c:0 }))} by ${d}`, `${L.c > 0 ? "Take" : "Add"} ${Math.abs(L.c)} ${L.c > 0 ? "from" : "to"} both sides`, `Take the square root of both sides`]),
    why:why(`Every term divides by ${d}, and 0 ÷ ${d} is still 0: ${M(`${polyH(q.std)} = 0`)}. Smaller numbers, the same answers. Dividing only one term would change the equation.`) });
  doneQ();
  return withModel(it, q, "before:move");
}
/* a × c, then two numbers */
function nAC(lv){
  const q = toolQ(3, "nm", q => q.std.c !== 0 && q.div === 1 && q.std.a > 1 && Math.abs(q.std.a * q.std.c) <= (LVI[lv] ? 60 : 36) && !q.fac.one); if(!q) return null;
  const P = q.std, N = P.a * P.c, m = q.fac.m, n = q.fac.n;
  const it = item({ cat:"nm-split", q:LVI[lv] ? `To factorise ${M(polyH(P))} with the area model: find two numbers that multiply to ${LV("a")} × ${LV("c")} and add to ${LV("b")}.`
      : `To factorise ${M(polyH(P))} with the area model: ${LV("a")} × ${LV("c")} = ${P.a} × ${pN(P.c)} = ${mN(N)}. Find two numbers that <b>multiply to ${mN(N)}</b> and <b>add to ${mN(P.b)}</b>.`,
    lines:[`@F0@`], fields:[prF(m, n, { c:N, b:P.b, ac:LVI[lv] ? [P.a, P.c] : null })],
    why:why(`${P.a} × ${pN(P.c)} = ${mN(N)}, and ${pN(m)} × ${pN(n)} = ${mN(N)}, ${pN(m)} + ${pN(n)} = ${mN(P.b)}. They split the middle: ${M(polyH({ a:P.a, b:m, c:0 }) + `<span class="op">${n < 0 ? "−" : "+"}</span>${Math.abs(n) === 1 ? "" : Math.abs(n)}${LV("x")}<span class="op">${P.c < 0 ? "−" : "+"}</span>${Math.abs(P.c)}`)}, and ${M(`${polyH(P)} = ${prodH(q.g1, q.g2)}`)}.`) });
  doneQ();
  return withModel(it, q, "before:split|sides");
}
/* factorise a non-monic quadratic (typed) */
function nFactor(lv){
  const q = toolQ(3, "nm", q => q.std.c !== 0 && q.div === 1 && q.std.a > 1 && (LVI[lv] >= 2 ? q.std.b < 0 || q.std.c < 0 : true) && Math.abs(q.std.a * q.std.c) <= 72); if(!q) return null;
  const P = q.std;
  const it = item({ cat:"nm-factor", q:`Factorise.`, working:M(polyH(P)), lines:[`@F0@`], fields:[fxF([P.c, P.b, P.a])],
    why:why(`${LV("a")} × ${LV("c")} = ${mN(P.a * P.c)}: two numbers that multiply to ${mN(P.a * P.c)} and add to ${mN(P.b)} are ${mN(q.fac.m)} and ${mN(q.fac.n)}. Split the middle and read the sides: ${M(`${polyH(P)} = ${prodH(q.g1, q.g2)}`)}. Expand it to check.`) });
  doneQ();
  return withModel(it, q, "before:split|sides");
}
/* factorise fully: the common factor first */
function nCommon(lv){
  const q = toolQ(3, pick(["div", "div", "cfx"]), q => q.div > 1 && smallR(q, 8)); if(!q) return null;
  const L = q.L, d = q.div;
  const ans = `${d}${prodH(q.g1, q.g2)}`;
  const it = item({ cat:"nm-factor", q:`Factorise fully.`, working:M(polyH(L)), lines:[`@F0@`], fields:[fxF([L.c, L.b, L.a], { full:d })],
    why:why(`Every term divides by ${d}: ${M(`${polyH(L)} = ${d}(${polyH(q.std)})`)}. Then factorise the bracket: ${M(`${polyH(L)} = ${ans}`)}.`) });
  doneQ();
  return withModel(it, q, "before:split|sides");
}
/* solve: tab 3 */
function nSolve(lv, kinds){
  const q = toolQ(3, kinds || ["nm"], q => smallR(q, 8) && (LVI[lv] >= 2 || q.std.a !== 1 || q.kind !== "nm")); if(!q) return null;
  const moved = !pZero(q.R);
  const steps = [moved ? `make one side 0 (${M(`${polyH(q.std0)} = 0`)})` : "", q.div !== 1 ? (q.div === -1 ? "× (−1) on both sides" : `÷ ${q.div} on both sides`) : "", `factorise: ${M(`${prodH(q.g1, q.g2)} = 0`)}`].filter(Boolean);
  const it = item({ cat:moved ? "nm-zero" : "nm-solve", q:`Solve. Give every answer.`, working:M(eqOf(q)), lines:[XS_ARE], fields:[zSet(q)],
    why:zWhy(q, `${cap(listAnd(steps))}.`) });
  doneQ();
  return withModel(it, q, "answer");
}
/* spot the mistake */
function nMistake(lv){
  const who = pick(["Sam", "Ava", "Leo", "Mia", "Kai", "Zoe", "Noah", "Ella"]);
  const type = pick(LVI[lv] >= 2 ? ["nodiv", "one", "zero"] : ["nodiv", "one"]);
  let lines = [], q = null, right = "", fix = "";
  const L = (a, b, bad) => `<div class="wkL${bad ? " bad" : ""}">${a}<span class="op">=</span>${b}</div>`;
  if(type === "nodiv"){
    q = toolQ(3, "nm", q => q.div === 1 && q.std.a > 1 && smallR(q, 8) && [q.g1, q.g2].some(f => f.a > 1 && f.b % f.a !== 0)); if(!q) return null;
    const f = [q.g1, q.g2].find(f => f.a > 1), g = f === q.g1 ? q.g2 : q.g1;
    lines = [L(polyH(q.std), "0"), L(prodH(q.g1, q.g2), "0"), L(LV("x"), `${mN(-f.b)} <span class="orW">or</span> ${LV("x")} = ${numH(fRoot(g))}`, true)];
    right = `${fH(f)} = 0 means ${f.a}${LV("x")} = ${mN(-f.b)}: ${who} forgot to divide by ${f.a}`;
    fix = `${fH(f)} = 0 gives ${LV("x")} = ${numH(fRoot(f))}. The answers are ${ansList(q.roots.map(r => numH(r)))}.`;
  } else if(type === "one"){
    q = toolQ(3, "div", q => q.div > 1 && smallR(q, 8)); if(!q) return null;
    const d = q.div, Lq = q.L;
    lines = [L(polyH(Lq), "0"), L(polyH({ a:Lq.a / d, b:Lq.b, c:Lq.c }), "0", true)];
    right = `${who} divided only the first term by ${d}: every term has to be divided`;
    fix = `÷ ${d}: ${M(`${polyH(q.std)} = 0`)}, so ${M(`${prodH(q.g1, q.g2)} = 0`)}: ${ansList(q.roots.map(r => numH(r)))}.`;
  } else {
    const d = pick([2, 3, 4, 5]), b = pick([-6, -5, -4, -3, 2, 3, 4, 5, 6, 7]);
    lines = [L(`${d}${LV("x")}<sup>2</sup>`, `${mN(d * b)}${LV("x")}`), L(LV("x"), mN(b), true)];
    right = `${who} divided both sides by ${d}${LV("x")}, and lost the answer ${LV("x")} = 0`;
    fix = `Make one side 0: ${M(`${polyH({ a:d, b:-d * b, c:0 })} = 0`)}, so ${M(`${d}${LV("x")}(${fH({ a:1, b:-b })}) = 0`)}: ${LV("x")} = 0 or ${LV("x")} = ${mN(b)}.`;
  }
  const wrongs = { nodiv:`In a bracket like 2${LV("x")} + 1 = 0, ${who} forgot to divide by the number in front of ${LV("x")}`, one:`${who} should have divided every term, not just the first`, zero:`${who} lost the answer ${LV("x")} = 0 by dividing by ${LV("x")}` };
  const opts = Object.keys(wrongs).filter(k => k !== type).map(k => wrongs[k]).slice(0, 2).concat([`Nothing: ${who}'s working is right`]);
  const it = item({ cat:"nm-mistake", q:`Here is ${who}'s working. What went wrong?`, working:`<div class="stWork"><div class="who">${who}'s working:</div>${lines.join("")}</div>`,
    mc:mcOf(cap(right), opts), why:why(fix) });
  doneQ();
  return it;
}
