
/* ---------------- ELIMINATION (tab 4) ---------------- */
function elimQ(lv, kinds, ok){
  const want = lv === "medium" ? q => negAns(q) || Math.random() < .3 : lv === "spicy" ? q => fracAns(q) || Math.random() < .3 : null;
  const gentle = q => lv !== "sweet" || [q.e1, q.e2].flatMap(e => e.L).filter(t => t.v !== "n" && qv(t.c) < 0).length <= 1;
  return toolQ(4, kinds, ANS[lv], q => (q.none || q.all || tameQ(lv)(q)) && gentle(q) && (q.none || q.all || !!elimPlan(q)) && (!want || q.none || q.all || want(q)) && (!ok || ok(q)));
}
/* the receipts: a bar model, then letters */
function receiptsH(r){
  const it = r.it, nm = (n, s) => `${n} ${n === 1 ? it[s] : it[s + 1]}`;
  const one = (i, b, c) => `<div class="rcpt r${i}"><div class="rcH">Receipt ${TAG[i]}</div><div class="rcL"><span>${nm(r.a, 0)}</span></div><div class="rcL"><span>${nm(b, 2)}</span></div><div class="rcT"><span>Total</span><b>$${c}</b></div></div>`;
  return `<div class="rcpts">${one(1, r.b1, r.c1)}${one(2, r.b2, r.c2)}</div>`;
}
function eReceipt(lv, which){
  const q = toolQ(4, "rec", "pos", q => q.rec.b1 - q.rec.b2 <= (lv === "sweet" ? 2 : 3)); if(!q) return null;
  const r = q.rec, it0 = r.it, askY = which === "Y" || (which == null && Math.random() < .5), dd = r.b1 - r.b2;
  const ans = askY ? Q(r.Y) : Q(r.X);
  const it = item({ cat:"sl-receipts", q:`Every ${it0[0]} costs the same, and so does every ${it0[2]}. How much is one ${askY ? it0[2] : it0[0]}?`, working:receiptsH(r),
    lines:[`<span class="wordLab">one ${askY ? it0[2] : it0[0]}</span> = $@F0@`], fields:[num(ans, { slips:askY ? [{ v:Q(r.c1 - r.c2), msg:`$${r.c1 - r.c2} is the cost of the extra ${nm2(dd, it0)}. Share it between them.` }] : [{ v:Q(r.Y), msg:`That's one ${it0[2]}. Now find one ${it0[0]}.` }] })],
    why:why(`Both receipts have the same ${it0[1]}, so the difference, $${r.c1} − $${r.c2} = $${r.c1 - r.c2}, is the extra ${nm2(dd, it0)}: one ${it0[2]} is $${r.Y}.${askY ? "" : ` Then receipt ${TAG[2]}: ${r.a === 1 ? `the ${it0[0]}` : `${r.a} ${it0[1]}`} cost $${r.c2} − $${r.Y * r.b2} = $${r.c2 - r.Y * r.b2}, so one ${it0[0]} is $${r.X}.`}`) });
  const stop = askY ? (lv === "sweet" && dd > 1 ? "diff" : "bars") : (lv === "sweet" ? "one" : "diff");
  return withModel(it, q, stop, "graph", { lock:false });
}
const nm2 = (n, it) => n === 1 ? it[2] : `${n} ${it[3]}`;
/* add or take away? */
function eAddTake(lv, kind){
  const q = elimQ(lv, kind || ["sub", "add"], q => { const p = elimPlan(q); return p && p.m1 === 1 && p.m2 === 1; }); if(!q) return null;
  const pl = elimPlan(q), take = pl.op === "−";
  const T = "Take one from the other", A = "Add them";
  const it = item({ cat:"sl-elim", q:`Which gets rid of a letter in <b>one</b> step?`, working:pairH(q.e1, q.e2),
    mc:mcFixed([[T, take], [A, !take], ["Multiply one of them by 2 first", false], ["Neither: no letter can go", false]]),
    why:why(take ? `Both have the same ${LV(pl.l)}-term, so taking one equation from the other leaves no ${LV(pl.l)}.` : `The ${LV(pl.l)}-terms are opposites (one +, one −), so adding the equations leaves no ${LV(pl.l)}.`) });
  return withModel(it, q, "lines", "work");
}
/* the result of ① − ② (or ① + ②) */
function combOf(q){
  const pl = elimPlan(q); if(!pl || pl.m1 !== 1 || pl.m2 !== 1) return null;
  const keep = other(pl.l), op = pl.op;
  let first = q.e1, second = q.e2, fi = 1, si = 2;
  const R0 = combE(q.e1, q.e2, op), kc = keep === "x" ? R0.a : R0.b;
  if(op === "−" && qv(kc) < 0){ first = q.e2; second = q.e1; fi = 2; si = 1; }
  return { pl, keep, op, first, second, fi, si, R:combE(first, second, op), W:combE(first, second, op === "−" ? "+" : "−") };
}
const resH = (a, b, c) => M(e2H({ L:nz2([T2("x", a), T2("y", b)]), R:[T2("n", c)] }));
function eResult(lv, kind){
  const q = elimQ(lv, kind || ["sub", "add"], q => !!combOf(q)); if(!q) return null;
  const C = combOf(q), R = C.R, W = C.W, label = `${TAG[C.fi]} ${C.op} ${TAG[C.si]}`;
  const right = resH(R.a, R.b, R.c);
  const wr = [resH(W.a, W.b, W.c), resH(R.a, R.b, W.c), resH(C.keep === "x" ? W.a : R.a, C.keep === "y" ? W.b : R.b, R.c)];
  const opts = mcOf(right, wr); if(opts.length < 3) return null;
  const it = item({ cat:"sl-elim", q:`What do you get from ${M(label)}?`, working:pairH(q.e1, q.e2), mc:opts, mcMath:true,
    why:why(`${C.op === "−" ? "Take" : "Add"} each column: the ${LV(C.pl.l)}-terms ${C.op === "−" ? "match, so they take away to 0" : "are opposites, so they add to 0"}, and ${C.op === "−" ? "take away" : "add"} the ${LV(C.keep)}-terms and the numbers too: ${right}.`) });
  return withModel(it, q, "lines", "work");
}
/* solve by elimination */
function eSolve(lv, kinds){
  const q = elimQ(lv, kinds); if(!q) return null;
  const it = ptItem({ cat:"sl-solve", q:`Solve by elimination.`, working:pairH(q.e1, q.e2), X:q.X, Y:q.Y, e1:q.e1, e2:q.e2, sq:q,
    whyIt:it => `${ansXY(q.X, q.Y)}${it.mq ? "" : solOf(it)}` });
  return withModel(it, q, lv === "sweet" ? "reveal" : "method", "work");
}
/* multiply first: by what? */
function scaleOne(q){ const pl = elimPlan(q); return pl && ((pl.m1 > 1) !== (pl.m2 > 1)) ? pl : null; }
function eScaleBy(lv){
  const q = elimQ(lv, "scale1", q => !!scaleOne(q)); if(!q) return null;
  const pl = scaleOne(q), i = pl.m1 > 1 ? 1 : 2, m = pl.m1 > 1 ? pl.m1 : pl.m2;
  const it = item({ cat:"sl-scale", q:`To make the ${LV(pl.l)}-terms match, what do you multiply ${TAG[i]} by?`, working:pairH(q.e1, q.e2),
    lines:[`${TAG[i]} × @F0@`], fields:[num(Q(m), { int:true })],
    why:why(`${TAG[i === 1 ? 2 : 1]} has ${Math.abs(qv((i === 1 ? abc(q.e2) : abc(q.e1))[pl.l === "x" ? "a" : "b"]))}${LV(pl.l)}; multiply every term of ${TAG[i]} by ${m} and its ${LV(pl.l)}-term matches.`) });
  return withModel(it, q, "lines", "work");
}
function eScaledEq(lv){
  const q = elimQ(lv, "scale1", q => !!scaleOne(q)); if(!q) return null;
  const pl = scaleOne(q), i = pl.m1 > 1 ? 1 : 2, m = pl.m1 > 1 ? pl.m1 : pl.m2, e = i === 1 ? q.e1 : q.e2, r = abc(e);
  const MQ2 = Q(m), x = qm(r.a, MQ2), y = qm(r.b, MQ2), c = qm(r.c, MQ2);
  const right = resH(x, y, c), lt = pl.l;
  const wr = [resH(x, y, r.c), lt === "x" ? resH(x, r.b, c) : resH(r.a, y, c), lt === "x" ? resH(x, r.b, r.c) : resH(r.a, y, r.c)];
  const opts = mcOf(right, wr); if(opts.length < 3) return null;
  const it = item({ cat:"sl-scale", q:`What is ${M(`${TAG[i]} × ${m}`)}?`, working:pairH(q.e1, q.e2), mc:opts, mcMath:true,
    why:why(`Multiply <b>every</b> term by ${m}, on both sides, so the equation stays true: ${right}.`) });
  return withModel(it, q, "lines", "work");
}
/* spot the mistake */
function eMistake(lv, type){
  type = type || (lv === "mild" ? pick(["onlyLeft", "sameSign"]) : pick(["onlyLeft", "subSign", "sameSign"]));
  const who = pick(["Sam", "Ava", "Leo", "Mia", "Kai", "Zoe", "Noah", "Grace"]);
  let q, work, right, whyT;
  if(type === "onlyLeft"){
    q = elimQ(lv === "spicy" ? "medium" : lv, "scale1", q => !!scaleOne(q)); if(!q) return null;
    const pl = scaleOne(q), i = pl.m1 > 1 ? 1 : 2, m = pl.m1 > 1 ? pl.m1 : pl.m2, r = abc(i === 1 ? q.e1 : q.e2);
    work = `<div class="stWork"><div class="who">${who} wrote:</div><div class="wkL">${M(`${TAG[i]} × ${m}:&ensp;`)}${resH(qm(r.a, Q(m)), qm(r.b, Q(m)), r.c)}</div></div>`;
    right = `Only the left side was multiplied: ${numH(r.c)} must be × ${m} too`;
    whyT = `Multiplying keeps an equation true only if <b>both</b> sides are multiplied: ${resH(qm(r.a, Q(m)), qm(r.b, Q(m)), qm(r.c, Q(m)))}.`;
  } else if(type === "subSign"){
    q = elimQ(lv === "spicy" ? "medium" : lv, "sub", q => { const C = combOf(q); if(!C || C.op !== "−") return false; const kt = C.keep === "x" ? "a" : "b"; return qv(abc(C.second)[kt]) < 0; }); if(!q) return null;
    const C = combOf(q), kt = C.keep === "x" ? "a" : "b", A = abc(C.first), Bq = abc(C.second);
    const badK = qs(A[kt], qab(Bq[kt]));                     /* took away 2y instead of −2y */
    const bad = C.keep === "x" ? resH(badK, ZERO, C.R.c) : resH(ZERO, badK, C.R.c);
    work = `<div class="stWork"><div class="who">${who} worked out ${M(`${TAG[C.fi]} − ${TAG[C.si]}`)}:</div><div class="wkL">${bad}</div></div>`;
    right = `Taking away ${numH(Bq[kt])}${LV(C.keep)} is the same as adding ${numH(qab(Bq[kt]))}${LV(C.keep)}`;
    whyT = `${numH(A[kt])}${LV(C.keep)} − (${numH(Bq[kt])}${LV(C.keep)}) = ${numH(C.R[kt === "a" ? "a" : "b"])}${LV(C.keep)}, not ${numH(badK)}${LV(C.keep)}. The right line is ${resH(C.R.a, C.R.b, C.R.c)}.`;
  } else {
    q = elimQ(lv === "spicy" ? "medium" : lv, "sub", q => { const C = combOf(q); return C && C.op === "−"; }); if(!q) return null;
    const C = combOf(q);
    work = `<div class="stWork"><div class="who">${who} worked out ${M(`${TAG[1]} + ${TAG[2]}`)}:</div><div class="wkL">${resH(combE(q.e1, q.e2, "+").a, combE(q.e1, q.e2, "+").b, combE(q.e1, q.e2, "+").c)}</div><div class="who">and is stuck: there are still two letters.</div></div>`;
    right = `The ${LV(C.pl.l)}-terms are the same, so take one from the other instead of adding`;
    whyT = `Adding only gets rid of a letter when its terms are opposites. Here the ${LV(C.pl.l)}-terms match, so take one equation from the other: ${resH(C.R.a, C.R.b, C.R.c)}.`;
  }
  const others = ["Only the left side was multiplied: the right side must be multiplied too", "Taking away a negative is the same as adding", "The letters should be added first, then the numbers", "Nothing: the working is right"];
  const wr = others.filter(o => o.split(":")[0] !== right.split(":")[0]).slice(0, 3);
  const it = item({ cat:"sl-mistake", q:`What went wrong?`, working:pairH(q.e1, q.e2, { small:true }) + work, mc:mcOf(right, wr), why:why(whyT) });
  return withModel(it, q, "lines", "work");
}
/* parallel or the same line */
function eSpecial(lv){
  const q = elimQ(lv, "special"); if(!q) return null;
  const k = q.none ? "none" : "all";
  const it = item({ cat:"sl-howmany", q:`Solve by elimination. What happens?`, working:pairH(q.e1, q.e2),
    mc:mcFixed([["Both letters go and 0 = a number that isn't 0: no solution", k === "none"], ["Both letters go and 0 = 0: infinitely many solutions", k === "all"], [`One solution: ${LV("x")} = 0, ${LV("y")} = 0`, false], ["One solution, with fractions", false]]),
    why:why(k === "none" ? `${TAG[2]}'s letter terms are ${TAG[1]}'s multiplied, but not its number: make them match and take away, and every letter goes, leaving 0 = a number that isn't 0. Never true: parallel lines.` : `${TAG[2]} is ${TAG[1]} multiplied through: make them match and take away, and everything goes: 0 = 0, always true. The same line.`) });
  return withModel(it, q, "lines", "work");
}
/* why it works */
function eWhy(lv){
  const q = elimQ("medium", ["sub", "add"]); if(!q) return null;
  const C = combOf(q) || { op:"−", fi:1, si:2 };
  return item({ cat:"sl-why", q:`Why does the answer to ${M(`${TAG[C.fi]} ${C.op} ${TAG[C.si]}`)} also solve the pair?`, working:pairH(q.e1, q.e2),
    mc:mcOf(`At the solution both are true, so equal things are ${C.op === "−" ? "taken from" : "added to"} equal things: the new line goes through the same point`,
      ["Taking away always makes the numbers smaller", `Because ${LV("x")} and ${LV("y")} are always equal`, "It only works when the answer is a whole number"]),
    why:why(`At the point that solves both, each side of ${TAG[1]} is equal and each side of ${TAG[2]} is equal. ${C.op === "−" ? "Taking equal things from equal things" : "Adding equal things to equal things"} keeps them equal, so the new equation is true at that same point: its line passes through where ${TAG[1]} and ${TAG[2]} cross.`) });
}
