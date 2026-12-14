
/* ---------------- SUBSTITUTION (tab 3) ---------------- */
/* the equation in one letter after putting one equation into the other (as the tool does it) */
function substOf(q){
  const sp = subPlan(q); if(!sp) return null;
  let e1 = q.e1, e2 = q.e2, intoI, fromE, fromI;
  const l = sp.l, ov = other(l);
  if(sp.k === "subj"){ const P = subjectPath(sp.from === 1 ? q.e1 : q.e2, l); if(sp.from === 1) e1 = P.e; else e2 = P.e; fromI = sp.from; intoI = sp.from === 1 ? 2 : 1; fromE = P.e; }
  else if(sp.k === "into"){ fromI = sp.from; intoI = sp.from === 1 ? 2 : 1; fromE = sp.from === 1 ? q.e1 : q.e2; }
  if(sp.k === "same") return { eq:{ L:toOne(e1.R), R:toOne(e2.R) }, ov, l, k:"same" };
  const into = intoI === 1 ? e1 : e2;
  return { eq:subInto(into, l, { terms:toOne(fromE.R) }), ov, l, k:sp.k, intoI, fromI, fromE, into, subj:sp.k === "subj" };
}
const oneH = (eq, v) => { FMT.v = v; return M(`${sideH(eq.L)}<span class="op">=</span>${sideH(eq.R)}`); };
const mapB = (ts, f) => ts.flatMap(t => t.t === "b" ? f(t) : [cloneT(t)]);
const bNoBr = t => [{ t:t.in[0].t, c:qm(t.in[0].c, t.k) }].concat(t.in.slice(1).map(cloneT));          /* the bracket left out: only the first term multiplied */
const bSign = t => t.in.map(u => ({ t:u.t, c:u.t === "n" ? qng(qm(u.c, t.k)) : qm(u.c, t.k) }));          /* every term multiplied, the number's sign slipped */
const bOK = t => t.in.map(u => ({ t:u.t, c:qm(u.c, t.k) }));
const hasBr = eq => eq.L.concat(eq.R).some(t => t.t === "b");
const brOf = eq => eq.L.concat(eq.R).find(t => t.t === "b");
const sideMapE = (eq, f) => ({ L:mapB(eq.L, f), R:mapB(eq.R, f) });
const oneVal = eq => solveSet(eq).x;

function subQ(lv, kinds, ok){
  const want = lv === "medium" ? q => negAns(q) || Math.random() < .3 : lv === "spicy" ? q => fracAns(q) || Math.random() < .35 : null;
  return toolQ(3, kinds, ANS[lv], q => tameQ(lv)(q) && !!substOf(q) && (!want || want(q)) && (!ok || ok(q)));
}
/* which equation in one letter comes next? */
function sWhichEq(lv, kind){
  const q = subQ(lv, kind, q => { const s = substOf(q); return s && !s.subj && (s.k === "same" ? s.eq.L.length === 2 && s.eq.R.length === 2 : hasBr(s.eq)); });
  if(!q) return null;
  const s = substOf(q), v = s.ov, right = oneH(s.eq, v);
  let wr = [];
  if(s.k === "same"){
    const r1 = s.eq.L, r2 = s.eq.R, dropX = r2.filter(t => t.t !== "x"), dropN = r1.filter(t => t.t !== "n");
    const flip = r2.map(t => t.t === "x" ? { t:"x", c:qng(t.c) } : cloneT(t));
    wr = [dropX.length ? { L:r1, R:dropX } : null, dropN.length ? { L:dropN, R:r2 } : null, { L:r1, R:flip }].filter(Boolean).map(e => oneH(e, v));
  } else {
    wr = [sideMapE(s.eq, bNoBr), sideMapE(s.eq, bSign), { L:toOne(s.fromE.R), R:s.into.R.map(t => t.v === "n" ? N(t.c) : X(t.c)) }].map(e => oneH(e, v));
  }
  const opts = mcOf(right, wr);
  if(opts.length < 3) return null;
  const how = s.k === "same" ? `Both equations say what ${LV(s.l)} is, so the two right sides are equal.` : `${TAG[s.fromI]} says what ${LV(s.l)} is. Put all of it, in brackets, in place of ${LV(s.l)} in ${TAG[s.intoI]}.`;
  const it = item({ cat:"sl-sub", q:s.k === "same" ? `Both equations say what ${LV(s.l)} is. Which equation in ${LV(v)} comes next?` : `Put ${TAG[s.fromI]} into ${TAG[s.intoI]}. Which equation in ${LV(v)} do you get?`,
    working:pairH(q.e1, q.e2), mc:opts, mcMath:true, why:why(`${how} ${right}`) });
  return withModel(it, q, "lines", "work");
}
/* solve the pair by substitution */
function sSolve(lv, kinds, o){
  o = o || {};
  const q = subQ(lv, kinds, o.ok); if(!q) return null;
  const it = ptItem({ cat:"sl-solve", q:o.ask || `Solve by substitution.`, working:pairH(q.e1, q.e2), X:q.X, Y:q.Y, e1:q.e1, e2:q.e2, sq:q,
    whyIt:it => `${ansXY(q.X, q.Y)}${it.mq ? "" : solOf(it)}` });
  return withModel(it, q, lv === "sweet" ? "reveal" : "method", "work");
}
/* one letter is found: find the other */
function sOther(lv, kinds){
  const q = subQ(lv, kinds, q => !qeq(q.X, q.Y)); if(!q) return null;
  const s = substOf(q), first = s.ov, want = s.l, fv = first === "x" ? q.X : q.Y, wv = want === "x" ? q.X : q.Y;
  const useI = s.k === "same" ? 1 : s.fromI;
  const it = item({ cat:"sl-other", q:`Solving gave ${M(`${LV(first)} = ${numH(fv)}`)}. Find ${LV(want)}.`, working:pairH(q.e1, q.e2),
    lines:[`${LV(want)} = @F0@`], fields:[num(wv, { slips:[{ v:fv, msg:`That's ${LV(first)}. Put ${LV(first)} = ${numH(fv)} into one of the equations and find ${LV(want)}.` }] })],
    why:why(`Put ${LV(first)} = ${numH(fv)} into ${TAG[useI]}: ${chkH(useI === 1 ? q.e1 : q.e2, q.X, q.Y).h.replace(/ <b class="okM">✓<\/b>/, "")}, so ${LV(want)} = ${numH(wv)}.`) });
  return withModel(it, q, "before:find", "work");
}
/* still true? */
function sCheck(lv, kinds){
  const q = subQ(lv, kinds || ["yy", "into"]); if(!q) return null;
  const right = Math.random() < .45;
  let X0 = q.X, Y0 = q.Y;
  if(!right){
    const ye = [q.e1, q.e2].find(e => e.f === "y");
    if(ye){ X0 = qa(q.X, Q(pick([-2, -1, 1, 2]))); Y0 = qOf(yAt(ye, qv(X0))); } else { X0 = q.Y; Y0 = q.X; if(qeq(X0, Y0)) Y0 = qa(Y0, ONE); }
  }
  const c1 = chkH(q.e1, X0, Y0), c2 = chkH(q.e2, X0, Y0), ok = c1.ok && c2.ok;
  return item({ cat:"sl-check", q:`Is ${M(`${LV("x")} = ${numH(X0)}, ${LV("y")} = ${numH(Y0)}`)} the solution of both?`, working:pairH(q.e1, q.e2),
    lines:[`@F0@`], fields:[yn(ok ? "yes" : "no")],
    why:why(`Put the numbers into both: ${TAG[1]} ${c1.h}; ${TAG[2]} ${c2.h}. ${ok ? "Both true: it is the solution." : (c1.ok || c2.ok) ? `It makes only one of them true: that point is on one line but not where they cross.` : "Neither is true."}`) });
}
/* which first step? */
function sWhichLetter(lv){
  const q = subQ(lv, ["into", "brk", "subj"]); if(!q) return null;
  const sp = subPlan(q), l = sp.l, ov = other(l);
  const put = (f, i, ll) => `Put ${TAG[f]} into ${TAG[i]}, in place of ${LV(ll)}`;
  const right = sp.k === "subj" ? `Make ${LV(l)} the subject of ${TAG[sp.from]} first` : put(sp.from, sp.from === 1 ? 2 : 1, l);
  const wr = sp.k === "subj" ? [`Put ${TAG[sp.from]} into ${TAG[sp.from === 1 ? 2 : 1]}, in place of ${LV(l)}`, `Make ${LV(ov)} the subject of ${TAG[sp.from === 1 ? 2 : 1]} first`, "Add the two equations"]
    : [put(sp.from, sp.from === 1 ? 2 : 1, ov), put(sp.from === 1 ? 2 : 1, sp.from, l), "Add the two equations"];
  const it = item({ cat:"sl-sub", q:`To solve by substitution, what is the best first step?`, working:pairH(q.e1, q.e2), mc:mcOf(right, wr),
    why:why(sp.k === "subj" ? `Neither equation has a letter on its own yet. ${TAG[sp.from]} has 1${LV(l)}, so it is quick to make ${LV(l)} the subject; then put it into the other.` : `${TAG[sp.from]} says what ${LV(l)} is (${LV(l)} on its own), so put it into the other equation in place of ${LV(l)}.`) });
  return withModel(it, q, "lines", "work");
}
/* spot the mistake: the bracket */
function sMistake(lv){
  const neg = lv === "medium" || lv === "spicy";
  const q = subQ(lv === "spicy" ? "medium" : lv, ["into", "brk"], q => { const s = substOf(q); if(!s || !hasBr(s.eq)) return false; const b = brOf(s.eq); return b.in.length === 2 && b.in.some(u => u.t === "n") && (neg ? qv(b.k) < 0 : qv(b.k) > 1) && b.in.every(u => !qz(u.c)); });
  if(!q) return null;
  const s = substOf(q), v = s.ov, b = brOf(s.eq), bad = sideMapE(s.eq, neg ? bSign : bNoBr);
  FMT.v = v;
  const P = pathOf(bad), last = P.lines[P.lines.length - 1];
  const who = pick(["Sam", "Ava", "Leo", "Mia", "Kai", "Zoe"]);
  const lines = [bad, P.lines.length > 2 ? P.lines[1] : null, last].filter(Boolean);
  const work = `<div class="stWork"><div class="who">${who} put ${TAG[s.fromI]} into ${TAG[s.intoI]}:</div>${lines.map(e => `<div class="wkL">${oneH(e, v)}</div>`).join("")}</div>`;
  const k = b.k, inn = b.in, i2 = inn.find(u => u.t === "n");
  FMT.v = v;
  const right = neg ? `The sign is wrong: ${numH(k)} × ${inH(i2.c)} = ${numH(qm(k, i2.c))}` : `The bracket was left out: ${numH(k)} must multiply ${sideH([inn[1]])} too, not just ${sideH([inn[0]])}`;
  const it = item({ cat:"sl-mistake", q:`${who}'s answer doesn't make both equations true. What went wrong?`, working:pairH(q.e1, q.e2, { small:true }) + work,
    mc:mcOf(right, [`The ${LV(v)}-terms were collected wrongly`, `${LV(s.l)} should have been put into the other equation`, "Nothing: the working is right"]),
    why:why(`${right}. The right line is ${oneH(s.eq, v)}.`) });
  return withModel(it, q, "lines", "work");
}
/* make y the subject (typed) */
function sSubject(lv){
  const q = subQ(lv === "spicy" ? "medium" : lv, ["subj"]); if(!q) return null;
  const sp = subPlan(q), e = sp.from === 1 ? q.e1 : q.e2, P = subjectPath(e, sp.l);
  const ex = subQ(lv === "spicy" ? "medium" : lv, ["subj"]);
  const it = item({ cat:"sl-subject", q:`Make ${LV(sp.l)} the subject of this equation.`, working:M(e2H(e)),
    lines:[`@F0@`], fields:[{ t:"eq2", target:P.e, form:sp.l }],
    why:why(`Get ${LV(sp.l)} on its own: ${P.moves.map(m => itH(move2T(m))).join(", then ")} on both sides. ${M(e2H(P.e))}`) });
  return ex ? withModel(it, ex, "subj", "work", { example:true, lock:true }) : it;
}
/* no solution or infinitely many, by substitution */
function sNone(lv){
  const k = pick(["none", "all"]);
  const q = fresh(() => {
    const m = pick([-3, -2, 2, 3]), b = rnd(-5, 7), s = pick([2, 3]), d = k === "none" ? pick([-6, -4, -3, 3, 5, 7]) : 0;
    const qq = { tab:3, kind:"into", e1:yF(m, b), e2:sF(-m * s, s, s * b + d), none:k === "none", all:k === "all" };
    if(!okQ2(qq)) return null; qq._R = derive(qq); return qq._R ? qq : null;
  }, pairKey);
  if(!q) return null;
  const it = item({ cat:"sl-howmany", q:`Solve by substitution. What happens?`, working:pairH(q.e1, q.e2),
    mc:mcOf(k === "none" ? "Every x cancels and what is left is false: no solution" : "Every x cancels and what is left is always true: infinitely many solutions",
      [k === "none" ? "Every x cancels and what is left is always true: infinitely many solutions" : "Every x cancels and what is left is false: no solution", `One solution: ${LV("x")} = 0`, "One solution, but it is a fraction"]),
    why:why(`Put ${TAG[1]} into ${TAG[2]}: the ${LV("x")}-terms cancel. ${k === "none" ? "What is left is a false statement, so no pair works: the lines are parallel." : "What is left is always true: the two equations are the same line."}`) });
  return withModel(it, q, "lines", "work");
}
/* find the missing number from where they cross */
function sK(lv){
  return fresh(() => {
    const X0 = pick([-3, -2, 2, 3, 4]), m = pick([-2, -1, 1, 2, 3]), b = rnd(-5, 6), c = rnd(-6, 6), Y0 = m * X0 + b;
    if((Y0 - c) % X0) return null;
    const kk = (Y0 - c) / X0; if(kk === m || !kk || Math.abs(kk) > 9) return null;
    const ys = yF(m, b);
    return item({ cat:"sl-k", q:`These lines cross where ${M(`${LV("x")} = ${X0 < 0 ? "−" + -X0 : X0}`)}. What is ${LV("k")}?`,
      working:`<div class="pairEq"><span class="tg t1">①</span><span class="L e1">${LV("y")}</span><span class="E">=</span><span class="R e1">${side2H(ys.R)}</span><span class="tg t2">②</span><span class="L e2">${LV("y")}</span><span class="E">=</span><span class="R e2">${LV("k")}${LV("x")}${c ? `<span class="op">${c < 0 ? "−" : "+"}</span>${Math.abs(c)}` : ""}</span></div>`,
      lines:[`${LV("k")} = @F0@`], fields:[num(Q(kk), { slips:[{ v:Q(Y0), msg:`That's the ${LV("y")}-value where they cross. Put it into ${TAG[2]} to find ${LV("k")}.` }] })],
      why:why(`At ${LV("x")} = ${X0}, ${TAG[1]} gives ${LV("y")} = ${Y0}. The point is on ${TAG[2]} too: ${Y0} = ${LV("k")} × ${inH(Q(X0))} ${c < 0 ? "−" : "+"} ${Math.abs(c)}, so ${LV("k")} = ${kk}.`) });
  }, x => "k" + x.q);
}
