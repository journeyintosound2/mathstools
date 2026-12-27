/* =====================================================================
   ORDER OF OPERATIONS (bo) — a multiplication or a division is one
   amount, brackets say what to do first, and a fraction bar holds the
   top together. Brackets to put in (every placement that works is
   right), one line for a story, and the calculator. From Where Do the
   Brackets Go? NESA dot points 11 to 13.
   ===================================================================== */
const { derive:drB, slipsV, barWrong, styAlts, barH, lineOf, slpE, slpV, partE, firstW, notW, lvlE } = WD;
const ofE = q => EX(q.N, q.O, q.B), H1 = E => RH(E), HV = E => bkH(E, bkV(E)), whyE = E => `${RH(E)} ${workH(E)}.`, sgE = E => sgI(bkNum(bkV(E))), slipE = (E, n) => slipsV(E, n || 5).filter(z => isInt(z[0])), PHq = (E, i, j) => bkH(partE(E, i, j));
const levB = (tab, level, ok) => levI(WD, tab, level, ok);
/* the rows that a story doesn’t say, each with its reason */
const styA = (q, R) => styAlts(q, R).map(([E, h]) => [E, nbI(h).replace(/^That has (.*) only once\.$/, "There, $1 happens only once.")]);
const okTwo = q => q.kind === "two";
/* why the first part comes first, as a sentence */
const whyF = E => { const w = firstW(E, lvlE(E)[0]); return w === "the brackets say so." ? "The brackets come first." : cap(w); };
/* the first part to do, and the others that somebody might choose */
const firstRow = E => { const t = lvlE(E)[0], L = [[PHq(E, t.i, t.j)]]; for(let s = 0; s < E.N.length - 1; s++){ if(s === t.i) continue; if(lvlE(E).some(x => x.i === s && x.j === s + 1)) continue; const F = { N:E.N.slice(s, s + 2), O:[E.O[s]], B:[] }; L.push([bkH(F), notW(E, s)]); } return rowPick("What do we do first?", L.slice(0, 3)); };

function boFirst(level){
  const q = levB(1, level === "medium" ? "mild" : level, z => okTwo(z) && z.O.some(o => "*/".includes(o)) && lvlE(EX(z.N, z.O)).length === 1), E = EX(q.N, q.O);
  return FORMQ({ cat:"bo-first", key:"first", q:`<span class="bigE">${RH(E)}</span>`, ...wdQ(q, { after:true, land:"v0" }), sig:bkT(E), why:() => `${whyF(E)} ${whyE(E)}` }, [firstRow(E), rowF("The answer", Fi(bkV(E), slipE(E)))]);
}
function boTwo(level){
  const q = levB(1, level, okTwo), R = drB(q);
  return FORMQ({ cat:"bo-first", key:"two", q:"The same numbers, with and without brackets.", ...wdQ(q, { after:true, land:"v1" }), sig:bkT(R.E1), why:() => `${whyE(R.E0)} With the brackets: ${whyE(R.E1)}` }, [rowF(RH(R.E0), Fi(R.X0, slipE(R.E0)), { full:true }), rowF(RH(R.E1), Fi(R.X1, slipE(R.E1)), { full:true })]);
}
/* a longer row to work out: 4 numbers, or 3 */
const rowE = (n, B, o) => until(() => { const O = upTo(n - 1).map(() => pick(o.ops || ["+", "-", "*", "*"])), N = upTo(n).map(() => nz(-9, 9)); if(half(.35)){ const k = rnd(0, n - 2); O[k] = "/"; N[k] = nz(-6, 6) * N[k + 1]; } return EX(N, O, B); }, E => { const v = bkV(E), A = E.N.map(absI), J = bkJoins(E); return isInt(v) && v && absI(v) <= (o.mx || 60) && A.every(a => a > 1 && a < 37) && new Set(A).size === n && E.N.filter(x => x < 0).length >= 1 && E.N.filter(x => x < 0).length <= 2 && J.every(t => isInt(t.v) && t.v && absI(t.v) < 100) && new Set(E.O).size > 1 && E.O.some(x => "*/".includes(x)) && (!E.B.length || E.B.every((b, m) => bkNeed(E, m) && !bkEq(bkV(EX(E.N, E.O, E.B.filter((c, i) => i !== m))), v))) && slipE(E).length > 1; });
function boVal(level){
  const E = level === "sweet" ? rowE(3, [], { mx:40 }) : level === "mild" ? rowE(4, pick([[], [[0, 1]], [[1, 2]], [[2, 3]]]), {}) : level === "medium" ? rowE(4, pick([[[0, 1], [0, 2]], [[1, 2], [1, 3]], [[2, 3], [1, 3]], [[1, 2], [0, 2]]]), { mx:90 }) : rowE(5, pick([[[0, 1], [3, 4]], [[1, 2], [3, 4]], [[1, 3]], [[2, 3], [1, 3]]]), { mx:120 }); if(!E) return null;
  return NUMQ({ cat:"bo-first", key:"val" + E.N.length + (E.B.length || ""), q:E.B.length > 1 && E.B[0][0] !== undefined && E.B.some(b => E.B.some(c => c !== b && c[0] <= b[0] && c[1] >= b[1])) ? "What is the answer? Start with the inside brackets." : "What is the answer?", calc:false, sig:bkT(E), why:() => `${whyF(E)} ${whyE(E)}` }, [Fi(bkV(E), slipE(E))], `${RH(E)} = @0@`);
}

/* ---------- where do the brackets go? ---------- */
function boPut(level){
  let E, t, sol, q = null, mx = 1;
  if(level === "sweet" || level === "mild" && half(.3)){ q = levB(1, level, z => okTwo(z) && absI(drB(z).X1) < 60); const R = drB(q); E = R.E0; t = R.X1; sol = [q.b]; }
  else { q = levB(1, level === "spicy" ? "spicy" : "medium", z => z.kind === "tar" && z.sol.length === (level === "spicy" ? 2 : 1)); if(!q) return null; E = EX(q.N, q.O); t = q.t; sol = q.sol; mx = level === "spicy" ? 2 : 1; }
  const v0 = bkV(E); return BRKQ({ cat:"bo-put", key:"put" + E.N.length + mx, q:`Put brackets in, to make ${IN(t)}.${mx > 1 ? " You may need two pairs." : ""}`, ...(level === "sweet" ? wdQ(q, { after:true, land:"v1" }) : {}), why:() => `Without brackets it makes ${IN(v0)}. ${RH(EX(E.N, E.O, sol))} ${workH(EX(E.N, E.O, sol))}.` }, { E, mx, sol, chk:(B, F, v) => bkEq(v, t) ? true : `${bkH(F, v)}.` });
}
function boGreat(level){
  const big = half(.6), Z = until(() => { const E = rowE(4, [], { mx:80 }); if(!E) return null; const P = bkPlaces(4, 1).map(B => [B, bkV(EX(E.N, E.O, B))]); if(!P.every(z => isInt(z[1]))) return null; P.sort((a, b) => big ? b[1] - a[1] : a[1] - b[1]); return P[0][0].length && P[0][1] !== P[1][1] && absI(P[0][1]) < 150 ? { E, B:P[0][0], v:P[0][1] } : null; }); if(!Z) return null;
  return BRKQ({ cat:"bo-put", key:"great", q:`Put in <b>one</b> pair of brackets, to make the ${big ? "greatest" : "least"} number you can.`, sig:bkT(Z.E) + big, why:() => `${RH(EX(Z.E.N, Z.E.O, Z.B))} ${workH(EX(Z.E.N, Z.E.O, Z.B))}.` }, { E:Z.E, mx:1, sol:Z.B, chk:(B, F, v) => bkEq(v, Z.v) ? true : `${bkH(F, v)}. There is a ${big ? "greater" : "lesser"} one.` });
}
function boNeed(level){
  const n = level === "sweet" ? 3 : 4, mk = need => until(() => { const E = rowE0(n); if(!E) return null; const B = pick(bkPlaces(n, 1).filter(b => b.length)); return EX(E.N, E.O, B); }, E => { const v = bkV(E), w = bkV(EX(E.N, E.O)); return isInt(v) && isInt(w) && bkNeed(E, 0) === need && bkEq(v, w) !== need && absI(v) < 200 && !(E.B[0][1] - E.B[0][0] > 1 && level === "sweet"); });
  const k = pick([[true, true, false], [true, false, false], level === "sweet" ? [true, true, false] : [true, false, true]]), L = shuffle(k.map(mk)); if(L.some(z => !z)) return null;
  return SORTQ({ cat:"bo-need", key:"need", keep:true, sig:L.map(bkT).join("|"), q:"Do the brackets change the answer, or could you leave them out?", nudge:"What would you do first if the brackets weren’t there?", why:() => L.map(E => { const w = bkV(EX(E.N, E.O)), v = bkV(E); return bkEq(w, v) ? `${RH(E)} makes ${IN(v)} with the brackets, and without them as well.` : `${bkH(E, v)}, but without the brackets it makes ${IN(w)}.`; }).join(" ") }, L.map(E => [RH(E), bkNeed(E, 0) ? "y" : "n"]), [["y", "They change it"], ["n", "Leave them out"]]);
}
const rowE0 = n => { const O = upTo(n - 1).map(() => pick(["+", "-", "*", "+", "-"])), N = upTo(n).map(() => nz(-8, 9)), A = N.map(absI); return A.includes(1) || new Set(A).size < n || N.filter(v => v < 0).length > 1 || !O.some(o => o !== "*") ? null : EX(N, O); };

/* ---------- the fraction bar ---------- */
const barL = (level, ok) => levB(2, level, z => z.kind === "bar" && (!ok || ok(z)));
const whyB = (q, R) => { const p = (T, w) => T.N.length > 1 ? `The ${w} is ${bkH(T, bkV(T))}. ` : ""; return `${p(q.T, "top")}${p(q.D, "bottom")}${sH(bkNum(R.t), "/", bkNum(R.d), bkNum(R.f))}.${q.pre ? ` Then ${sH(q.pre[0], q.pre[1], bkNum(R.f), bkNum(R.X))}.` : ""}`; };
const slipB = (q, R) => [...barWrong(q, R).map(([E, h]) => [bkNum(bkV(E)), h]), ...slipE(R.E), [R.t && bkNum(R.t), "That is only the top. Now divide it."]].filter(z => isInt(z[0]) && !bkEq(z[0], R.X));
function boBar(level){
  const q = level === "spicy" ? barL("spicy") : level === "medium" ? levI(WD, 2, "spicy", z => z.kind === "bar" && !!z.pre) : barL(level), R = drB(q);
  return NUMQ({ cat:"bo-bar", key:"bar" + (q.pre ? "p" : q.D.N.length), q:"What is the answer?", ...wdQ(Object.assign({}, q, { wr:false }), lowL(level) ? { start:"say", stop:"say", help:["say"], land:"ans" } : { after:true, land:"ans" }), calc:false, sig:bkT(R.E), why:() => whyB(q, R) }, [Fi(bkNum(R.X), slipB(q, R))], `${barH(q)} = @0@`);
}
function boLine(level){
  const q = barL(level === "sweet" ? "sweet" : "mild"), R = drB(q);
  return CH({ cat:"bo-bar", key:"line", q:`Which one is the same as ${barH(q)}?`, ...wdQ(q, { after:true, land:"lin" }), sig:bkT(R.E), why:() => `The bar holds the ${q.T.N.length > 1 ? q.D.N.length > 1 ? "top together, and it holds the bottom" : "top" : "bottom"} together. On one line, brackets have to do that: ${RH(R.E)}.` }, [[RH(R.E)], ...barWrong(q, R).map(([E, h]) => [RH(E), h])]);
}
const mset = N => N.slice().sort((a, b) => a - b).join();
function boRow(level){
  const q = level === "spicy" ? levI(WD, 2, "spicy", z => z.kind === "bar" && !!z.pre) : barL("medium"), R = drB(q), K = [...new Set(R.E.N)].sort((a, b) => a - b);
  return ROWQ({ cat:"bo-bar", key:"row", q:`Write ${barH(q)} on one line. Use ÷, and put in the brackets that it needs.`, ...wdQ(q, { after:true, land:"ans" }), why:() => `The bar holds the ${q.T.N.length > 1 ? q.D.N.length > 1 ? "top together, and it holds the bottom" : "top" : "bottom"} together: ${RH(R.E)}.` },
    { sol:R.E, keys:K, chk:(E, v) => { if(mset(E.N) !== mset(R.E.N)) return { nudge:"Use the same numbers that are in the fraction, with their signs." }; if(!E.O.includes("/")) return { nudge:"Use ÷ for the fraction bar." }; return bkEq(v, R.X) ? true : `${bkH(E, v)}, but the fraction makes ${bkVH(R.X)}.`; } });
}
function boRev(level){
  const q = levB(2, "spicy", z => z.kind === "rev"), R = drB(q), [a, b, c] = q.E.N, o = q.E.O[0], one = v => EX([v], []), F2 = (T, D, pre) => frcH(T, D, pre), ab = EX([a, b], [o]);
  const L = q.f === 0 ? [[F2(ab, one(c))], [F2(one(b), one(c), [a, o]), `There only ${IN(b)} is divided.`], [F2(one(c), ab), "That is upside down."]] : q.f === 1 ? [[F2(one(b), one(c), [a, o])], [F2(ab, one(c)), "There the whole top is divided. That needs brackets on one line."], [F2(one(c), one(b), [a, o]), "That is upside down."]] : [[F2(one(a), EX([b, c], ["*"]))], [F2(EX([a, c], ["*"]), one(b)), `There ${IN(a)} is multiplied by ${IN(c)}. We divide by all of ${sH(b, "*", c)}.`], [F2(EX([b, c], ["*"]), one(a)), "That is upside down."]];
  return CH({ cat:"bo-bar", key:"rev", q:`Which fraction is the same as ${RH(q.E)}?`, ...wdQ(q, { after:true, land:"ans" }), sig:bkT(q.E), why:() => q.f === 0 ? `The brackets hold ${bkH(ab)} together, so all of it goes on the top.` : q.f === 1 ? `There are no brackets, so only ${IN(b)} is divided by ${IN(c)}.` : `The brackets hold ${sH(b, "*", c)} together, so all of it goes under the bar.` }, L);
}

/* ---------- one line for a story ---------- */
const styL = (level, f) => levI(WD, 3, level, z => z.kind === "sty" && f.includes(z.f) && styAlts(z, drB(z)).slice(0, 2).every(a => !bkEq(bkV(a[0]), drB(z).X)));
const styU = (q, R) => { const u = q.f === "evr" ? "The change" : q.f === "avg" ? "The mean" : "The answer", s = { temp:" (°C)", bank:" ($)", sea:" (m)", lift:"", game:" (points)" }[q.c]; return u + s; };
function boSto(level){
  const f = { sweet:["onc"], mild:["evr"], medium:["mix"], spicy:["mix"] }[level], q = styL(level === "spicy" ? "med" : level, f); if(!q) return null; const R = drB(q), A = styA(q, R);
  return FORMQ({ cat:"bo-sto", key:"sto" + q.f, q:nbI(`${R.say} ${R.ask}`), ...wdQ(q, { after:true, land:"val" }), sig:bkT(R.E) + q.c, why:() => `${cap(nbI(styW(q, R)))}: ${whyE(R.E)}` }, [rowPick("Which one says it?", [[RH(R.E)], ...A.slice(0, 2).map(([E, h]) => [RH(E), h])]), rowF(styU(q, R), Fi(bkNum(R.X), [...A.map(([E, h]) => [bkNum(bkV(E)), h]), ...slipE(R.E, 3)].filter(z => isInt(z[0]) && z[0] !== R.X)))]);
}
const stIs = R => /points/.test(R.W.st) ? "are" : "is";
const styW = (q, R) => q.f === "onc" ? `${R.W.ev} happens ${q.n} times, and ${R.W.st} ${stIs(R)} there only once` : q.f === "evr" ? `the brackets hold what happens every ${R.W.tm}` : q.f === "mix" ? `the brackets hold what happens every ${R.W.tm}, and ${R.W.st} ${stIs(R)} there only once` : "the brackets hold the total, and then it is shared out";
function boMean(level){
  const q = styL("med", ["avg"]); if(!q) return null; const R = drB(q), A = styA(q, R), k = q.L.length, tot = q.L.reduce((a, b) => a + b, 0);
  return FORMQ({ cat:"bo-sto", key:"mean", q:nbI(`${R.say} ${R.ask}`), ...wdQ(q, { after:true, land:"val" }), sig:q.L.join(), why:() => `The total is ${IN(tot)}, and there are ${wordN(k)} numbers: ${sH(tot, "/", k, tot / k)}.` }, [rowPick("Which one says it?", [[RH(R.E)], ...A.slice(0, 2).map(([E, h]) => [RH(E), h])]), rowF(styU(q, R), Fi(tot / k, [[tot, "That is the total. Share it out equally."], [-tot / k, "Which side of zero is the total?"], [bkV(A[0][0]), A[0][1]]].filter(z => isInt(z[0]))))]);
}
function boWrite(level){
  const q = styL(level === "spicy" ? "med" : pick(["mild", "med", "sweet"]), level === "spicy" ? ["mix"] : ["evr", "onc", "mix"]); if(!q) return null; const R = drB(q), A = styA(q, R), S0 = q.f === "onc" ? [q.s, q.n, q.r] : q.f === "evr" ? [q.a, q.b, q.n] : [q.s, q.n, q.a, q.b], ab = new Set(S0.map(absI)), K = [...new Set(q.f === "onc" ? [q.s, q.n, q.r, absI(q.r)] : S0)].sort((a, b) => a - b);
  return ROWQ({ cat:"bo-sto", key:"write" + q.f, q:nbI(`${R.say} ${R.ask}`) + " Write it on one line. Don’t work it out.", ...wdQ(q, { after:true, land:"val" }), sig:bkT(R.E) + q.c, why:() => `${cap(nbI(styW(q, R)))}: ${RH(R.E)}, which is ${bkVH(R.X)}.` },
    { sol:R.E, keys:K, chk:(E, v) => { const M = new Set(E.N.map(absI)); if(E.N.length < 2) return { nudge:"That is only one number. Write what happens as well." }; if([...M].some(x => !ab.has(x))) return { nudge:`Use the numbers in the story: ${listAnd([...ab].map(x => vs(x)))}.` }; const a = A.find(z => bkEq(bkV(z[0]), v)); if(bkEq(v, R.X)) return M.size === ab.size ? true : { nudge:`Use all of the numbers in the story: ${listAnd([...ab].map(x => vs(x)))}.` }; return `${bkH(E, v)}. ${a ? a[1] : "What happens once, and what happens every time?"}`; } });
}
function boFit(level){
  const q = levB(3, "spicy", z => z.kind === "fit"), R = drB(q), ev = q.f === "evr", ch = [[nbI(ev ? R.F.e : R.F.o)], [nbI(ev ? R.F.o : R.F.e), `That is ${RH(ev ? R.Eo : R.Ee)}.`], [nbI(R.F.p), `That is ${RH(R.Ep)}: everything happens once.`]];
  return CH({ cat:"bo-sto", key:"fit" + q.f, q:`Which story goes with ${RH(R.E)}?`, ...wdQ(q, { after:true, land:"wch" }), sig:bkT(R.E) + q.c, why:() => ev ? `The brackets hold what happens every time, and it happens ${q.n} times.` : `Without brackets, only ${sH(q.b, "*", q.n)} happens again and again. The ${q.a} is there once.` }, ch);
}

/* ---------- estimate, and the calculator ---------- */
function boRough(level){
  const q = levB(4, "sweet", z => z.kind === "cal" && z.form === "m"), R = drB(q), r = R.r, E = R.E;
  return FORMQ({ cat:"bo-cal", key:"rough", q:`Don’t work it out exactly: ${RH(E)}`, ...wdQ(q, { after:true, land:"rg" }), sig:bkT(E), why:() => `The brackets make about ${bkVH(bkV(partE(R.RE, 0, 1)))}. So it is about ${bkH(R.RE, r)}.` }, [rowSg("The answer is", bkNum(R.X), "Do the brackets first. Which side of zero are they?"), rowPick("About how much is it?", [[IN(r)], [IN(-r), "Check the sign of each part."], [IN(r * 10), "Count the zeros again."], [IN(bkNum(bkV(EX(q.R, q.O)))), "That is without the brackets."]].slice(0, 3))]);
}
function boCal(level){
  const q = levB(4, level === "spicy" ? "med" : level === "medium" ? "med" : "mild", z => z.kind === "cal" && z.form !== "m" && (level !== "spicy" || z.form === "d")), R = drB(q), E = R.E, r = R.r;
  return FORMQ({ cat:"bo-cal", key:"cal" + q.form, q:`Estimate first, then use the calculator: ${R.h}`, calc:true, keys:keysS(E), ...wdQ(q, { after:true, land:"rg" }), sig:bkT(E), why:() => `It is about ${R.rh} = ${IN(r)}. The keys need the brackets that the bar stands for: ${RH(E)} = ${IN(R.X)}.` }, [rowPick("About how much is it?", [[IN(r)], [IN(-r), "Check the sign of the top, and then of the bottom."], [IN(r * 10), "Count the zeros again."]]), rowF("The exact answer", Fi(R.X, [[-R.X, "Check each (−)."], [bkNum(R.t2), "That is only the top. Now divide it."], [isInt(bkNum(bkV(R.E0))) ? bkV(R.E0) : null, "That is without brackets round the top."]]))]);
}
function boKeys(level){
  const q = levB(4, "mild", z => z.kind === "cal" && z.form === "b"), R = drB(q), E = R.E, i = q.N[0] < 0 ? 0 : 2, W = { N:q.N.map((v, j) => j === i ? -v : v), O:q.O, B:q.B }; if(q.N[i] > 0) return null;
  return CH({ cat:"bo-cal", key:"keys", q:`Which keys work out ${R.h}?`, ...wdQ(q, { after:true, land:"ky" }), sig:bkT(E), why:() => `The bar holds the top together, so the keys need brackets round it. The (−) key makes a number negative.` }, [[keysH_(E)], [keysH_(EX(q.N, q.O)), `With no brackets, only ${IN(q.N[1])} is divided by ${IN(q.N[2])}.`], [keysH_(W), `There is no (−) in front of ${absI(q.N[i])}.`]]);
}
function boSlp(level){
  const q = levB(4, "spicy", z => z.kind === "slp"), R = drB(q), bad = slpV(q, q.s), i = q.N[0] < 0 ? 0 : 2, O2 = q.s === "no" ? "ng" : "no", t = R.X;
  return FORMQ({ cat:"bo-cal", key:"slp", q:`Someone worked out ${R.h} on a calculator. It says ${IN(bad)}.`, calc:true, keys:keysS(R.E), ...wdQ(q, { after:true, land:"ky" }), sig:bkT(R.E) + q.s, why:() => `${q.s === "no" ? `With no brackets, only ${IN(q.N[1])} is divided: ${bkH(slpE(q, "no"), bad)}.` : `Without the (−) in front of ${absI(q.N[i])}, it is ${bkH(slpE(q, "ng"), bad)}.`} It should be ${bkH(R.E, t)}.` },
    [rowPick("What did they leave out?", [[q.s === "no" ? "the brackets" : `the (−) in front of ${absI(q.N[i])}`], [O2 === "no" ? "the brackets" : `the (−) in front of ${absI(q.N[i])}`, `That would make ${bkVH(slpV(q, O2))}.`], ["nothing: it is right", "Estimate it. Can that be right?"]]), rowF("What should it say?", Fi(t, [[bad, "That is what it says now."], [-t, "Check each (−)."], [slpV(q, O2), "Check the brackets, and every (−)."]]))]);
}

/* ---------- make a number, and find one ---------- */
function boMakeN(level){
  const Z = until(() => { const n = 3, E = rowE(n, pick([[], [[0, 1]], [[1, 2]]]), { mx:60 }); return E; }, E => absI(bkV(E)) > 9 && !E.N.includes(bkV(E))); if(!Z) return null; const t = bkV(Z), K = Z.N.slice().sort((a, b) => a - b);
  return ROWQ({ cat:"bo-make", key:"make", q:`Use ${listAnd(K.map(IN))} <b>once each</b>, to make ${IN(t)}. You can use +, −, ×, ÷ and brackets.`, sig:K.join() + t, why:() => `${bkH(Z, t)}. There may be other ways.` }, { sol:Z, keys:K, chk:(E, v) => mset(E.N) !== mset(K) ? { nudge:`Use each of the numbers once: ${listAnd(K.map(IN))}.` } : bkEq(v, t) ? true : `${bkH(E, v)}.` });
}
function boMissN(level){
  const f = rnd(0, 3), Z = until(() => { const a = nz(-12, 12), b = pick([-6, -5, -4, -3, -2, 2, 3, 4, 5, 6]), x = nz(-9, 9), v = f === 0 ? a + b * x : f === 1 ? (a + x) * b : f === 2 ? a - b * x : (x + a) / b; return { a, b, x, v }; }, z => isInt(z.v) && z.v && absI(z.x) > 1 && absI(z.a) > 1 && new Set([z.a, z.b, z.x, z.v].map(absI)).size === 4 && absI(z.v) < 70 && [z.a, z.b, z.v].some(v => v < 0) && (f !== 1 && f !== 3 || z.a + z.x)), { a, b, x, v } = Z, X = "@0@";
  const tpl = f === 0 ? `${vs(a)} + ${nB(b)} × ${X} = ${vs(v)}` : f === 1 ? `(${vs(a)} + ${X}) × ${nB(b)} = ${vs(v)}` : f === 2 ? `${vs(a)} ${MINUS} ${nB(b)} × ${X} = ${vs(v)}` : `(${X} + ${nB(a)}) ÷ ${nB(b)} = ${vs(v)}`, sol = f === 0 ? EX([a, b, x], ["+", "*"]) : f === 1 ? EX([a, x, b], ["+", "*"], [[0, 1]]) : f === 2 ? EX([a, b, x], ["-", "*"]) : EX([x, a, b], ["+", "/"], [[0, 1]]);
  const w = f === 0 ? `${sH(b, "*", x)} has to make ${sH(v, "-", a, v - a)}. Then ${sH(v - a, "/", b, x)}.` : f === 1 ? `The brackets have to make ${sH(v, "/", b, v / b)}. Then ${sH(v / b, "-", a, x)}.` : f === 2 ? `${sH(b, "*", x)} has to make ${sH(a, "-", v, a - v)}. Then ${sH(a - v, "/", b, x)}.` : `The brackets have to make ${sH(v, "*", b, v * b)}. Then ${sH(v * b, "-", a, x)}.`;
  return NUMQ({ cat:"bo-make", key:"miss" + f, q:"What is the missing number?", calc:false, sig:bkT(sol), why:() => `Work backwards. ${w} Check: ${bkH(sol, v)}.` }, [Fi(x, [[-x, "Put it in, and check the sign."], [f === 0 ? v - a : f === 1 ? v / b : f === 2 ? a - v : v * b, f % 2 ? "That is what the brackets make. Go one step further back." : `That is what ${IN(b)} times the number has to make. Go one step further back.`]])], `<span class="nw eqn">${tpl}</span>`);
}

/* ---------- is it right? ---------- */
const boMis = misQ("bo-mis", {
  left:() => { const [a, b, c] = until(() => [-rnd(2, 9), rnd(2, 6), -rnd(2, 5)], z => new Set(z.map(absI)).size === 3 && z[0] + z[1] && z[0] + z[1] * z[2]), E = EX([a, b, c], ["+", "*"]), F = EX([a, b, c], ["+", "*"], [[0, 1]]); return { q:`${bkH(E, bkV(F))}, because we go from left to right.`, L:[[`${sH(b, "*", c)} is one amount, so it comes before the adding`], [`${sH(a, "+", b)} isn’t ${IN(a + b)}`, "It is. But it isn’t the first part to do."], ["Nothing. We always go from left to right", "Only when the signs are all + and −, or all × and ÷."]], w:whyE(E), o:wdQ({ kind:"two", N:[a, b, c], O:["+", "*"], b:[0, 1] }, { after:true, land:"v0" }) }; },
  bar:() => { const [a, b, c] = until(() => { const c = rnd(2, 5), b = c * rnd(2, 5), a = -c * rnd(2, 9); return [a, b, c]; }, z => new Set(z.map(absI)).size === 3 && z[0] + z[1]), T = EX([a, b], ["+"]), D = EX([c], []); return { q:`${frcH(T, D)} = ${IN(a + b / c)}, because ${sH(b, "/", c, b / c)} and ${sH(a, "+", b / c, a + b / c)}.`, L:[["The bar holds the top together, so all of it is divided"], [`${sH(b, "/", c)} isn’t ${b / c}`, `It is. But the bar goes under ${IN(a)} as well.`], ["The top has to be divided by itself", "The top is divided by the bottom."]], w:`The top is ${sH(a, "+", b, a + b)}. ${sH(a + b, "/", c, (a + b) / c)}.`, o:wdQ({ kind:"bar", T, D, wr:false, pre:null }, { after:true, land:"ans" }) }; },
  add:() => { const [a, b, c] = until(() => [rnd(3, 9), rnd(4, 12), rnd(2, 6)], z => new Set(z).size === 3 && z[0] - z[1] + z[2]), E = EX([a, b, c], ["-", "+"]), F = EX([a, b, c], ["-", "+"], [[1, 2]]); return { q:`${bkH(E, bkV(F))}, because we add before we subtract.`, L:[["With + and −, we go from left to right"], [`${sH(b, "+", c)} isn’t ${b + c}`, "It is. But it isn’t the first part to do."], ["We subtract before we add, every time", `Not every time. In ${sH(2, "+", 5)} − 3 the adding comes first, because it is on the left.`]], w:whyE(E), o:wdQ({ kind:"two", N:[a, b, c], O:["-", "+"], b:[1, 2] }, { after:true, land:"v0" }) }; },
  mul:() => { const [a, b, c] = until(() => { const b = rnd(2, 4), c = rnd(2, 4), k = rnd(1, 3); return [-b * c * k, b, c]; }, z => new Set(z.map(absI)).size === 3), E = EX([a, b, c], ["/", "*"]), F = EX([a, b, c], ["/", "*"], [[1, 2]]); return { q:`${bkH(E, bkV(F))}, because we multiply before we divide.`, L:[["With × and ÷, we go from left to right"], [`${sH(b, "*", c)} isn’t ${b * c}`, "It is. But it isn’t the first part to do."], ["We divide before we multiply, every time", "Not every time. We do the one on the left first."]], w:whyE(E), o:wdQ({ kind:"two", N:[a, b, c], O:["/", "*"], b:[1, 2] }, { after:true, land:"v0" }) }; },
  off:() => { const [a, b, c] = until(() => [rnd(3, 12), rnd(4, 12), rnd(2, 6)], z => new Set(z).size === 3 && z[0] - z[1] - z[2] && z[0] - z[1] + z[2]), E = EX([a, b, c], ["-", "-"], [[1, 2]]), F = EX([a, b, c], ["-", "-"]); return { q:`${RH(E)} is the same as ${RH(F)}. The brackets make no difference.`, L:[[`The brackets take ${b} less ${c} away, not ${b} and then ${c} as well`], ["You have to do the first subtraction first", "Not here: the brackets say what comes first."], ["Brackets always change the answer", `Not always: ${RH(EX([a, b, c], ["+", "+"], [[1, 2]]))} doesn’t need them.`]], w:`${bkH(E, bkV(E))}, but ${bkH(F, bkV(F))}.`, o:wdQ({ kind:"two", N:[a, b, c], O:["-", "-"], b:[1, 2] }, { after:true, land:"v1" }) }; },
  mean:() => { const L = until(() => [-rnd(2, 9), rnd(2, 7), -rnd(3, 9)], z => { const t = z.reduce((a, b) => a + b, 0); return t && t % 3 === 0 && z[2] % 3 === 0 && new Set(z.map(absI)).size === 3; }), t = L.reduce((a, b) => a + b, 0), E = EX(L.concat(3), ["+", "+", "/"]); return { q:`The mean of ${listAnd(L.map(IN))} is ${RH(E)} = ${IN(bkV(E))}.`, L:[[`Without brackets, only ${IN(L[2])} is divided by 3`], ["We should divide by 2", "There are three numbers."], ["The mean can’t be negative", "It can. It is somewhere between the least number and the greatest."]], w:`${RH(EX(L.concat(3), ["+", "+", "/"], [[0, 2]]))}: the total is ${IN(t)}, and ${sH(t, "/", 3, t / 3)}.` }; }
}, { sweet:["left", "bar"], mild:["add", "mul", "left", "bar"], medium:["off", "mean", "mul", "add"], spicy:["off", "mean"] });
const AL = ['<i class="lv">a</i>', '<i class="lv">b</i>', '<i class="lv">c</i>'], lE = t => `<span class="nw">${t.replace(/[abc]/g, m => AL["abc".indexOf(m)]).replace(/-/g, MINUS)}</span>`;
const ASB = [["Putting brackets in changes the answer.", "s", "It does when it changes which part comes first."], [`Brackets round a multiplication, such as ${RH(EX([5, 2, 3], ["+", "*"], [[1, 2]]))}, can be left out when the rest is adding.`, "a", "The multiplication is one amount already."], ["We have to add before we subtract.", "n", "With + and −, we go from left to right."], ["We have to multiply before we divide.", "n", "With × and ÷, we go from left to right."], [`${lE("a - (b - c)")} is the same as ${lE("a - b + c")}.`, "a", "It takes away too much, so the extra goes back on."], [`${lE("a - (b + c)")} is the same as ${lE("a - b + c")}.`, "s", `Only when ${lE("c")} is 0.`], [`${lE("a + (b - c)")} is the same as ${lE("a + b - c")}.`, "a", "The same amounts go in and come out."], [`${lE("(a + b) × c")} is the same as ${lE("a + b × c")}.`, "s", `Only when ${lE("c")} is 1, or ${lE("a")} is 0.`], ["In a fraction with a sum on the top, only the last number is divided.", "n", "The bar holds all of the top together."], ["A row with only + and − is done from left to right.", "a", "There is no part that is one amount already."], ["Brackets round only one number, such as (−3), change the answer.", "n", "They only show which number the minus belongs to."]];
const boAsn = level => asnQ({ cat:"bo-mis", key:"asn", q:"Is each one always true, sometimes true or never true?" }, ASB, 4);
