/* =====================================================================
   PARTS AND PERCENTAGES (pp) — a percentage, a fraction or a decimal of
   an amount; one amount as a percentage of another, in the same units
   first; what 100% is; comparing, swapping, a percentage of a part.
   From tabs 1 and 2 of 100% of What? NESA dot points 32, 34, 37 and 39.
   ===================================================================== */
const ofLev = (level, ok) => pwLev(2, level, (q, R) => q.kind === "of" && !(cnt(R.u) && R.v < 2) && (!ok || ok(q, R)));
const partLev = (level, ok) => pwLev(1, level, (q, R) => q.kind === "part" && (!ok || ok(q, R)));
/* the usual wrong amounts for p% of A */
const slipOf = (p, A, u) => { const v = A * p / 100; return [[p, u === "$" ? `${pT(p)} isn’t $${vs(p)}. It is ${vs(p)} out of every 100.` : `${pT(p)} is ${vs(p)} out of every 100, not ${vs(p)}.`], [A - v, "That is what is left. Find the part that the question asks for."], [A / p, `That is ${vs(A)} ÷ ${vs(p)}. How many lots of ${pT(p)} make 100%?`], [v * 10, "Ten times too big. Start from 10%."], [v / 10, "Ten times too small. Start from 10%."], [A * p, "Per cent means out of 100, so divide by 100 as well."]].filter(z => z[0] !== v); };
const slipPc = (a, b) => [[100 - a / b * 100, "That is the other part."], [a, "That is the amount. Per cent means out of 100."], [b / a * 100, "The whole goes on the bottom: the part ÷ the whole."], [a / (a + b) * 100, "The part is already inside the whole. Don’t add them."], [a / b * 10, "Ten times too small. Multiply by 100."]];

/* ---------- Sweet ---------- */
/* what is 100% here? (the tool's own question) */
function ppWhole(level){
  const ov = level === "spicy" || level === "mild" && Math.random() < .35, q = ov ? partLev("spicy", (q, R) => R.over) : Math.random() < .3 && level !== "sweet" ? pwLev(1, "med", q => q.kind === "mix") : partLev(level === "sweet" ? "sweet" : "mild"), R = pwR(q), s = askOf(q, "whole");
  return fromAsk({ cat:"pp-whole", key:"whole" + (R.over ? "O" : q.kind), q:`${R.txt} ${R.C.ask}<br><b>First: what is 100% here?</b>`, ...pwQ(q, { after:true, land:"pct" }), why:() => q.kind === "mix" ? `${cap(R.C.w)}: ${vs(R.A)} + ${vs(R.O)} = ${amH(R.B, R.u)}. That is 100%.` : R.over ? `It is compared with ${R.C.w}, so ${R.bH} is 100%. Now it is more than 100%.` : `The ${R.aH} ${cnt(R.ua) && q.a !== 1 ? "are" : "is"} part of ${R.bH}, so ${R.bH} is 100%.` }, s);
}
/* so many lots of 10% */
function ppTens(level){
  const c = pick(["bike", "pay", "camp", "ride", "tank", "fence"]), C = CT2[c], A = own1(C.A.concat([30, 50, 70]), a => a % 10 === 0), p = own1([20, 30, 40, 60, 70, 80, 90]), q = { kind:"of", c, p:`${p}%`, A }, R = pwR(q);
  return NUMQ({ cat:"pp-of", key:"tens", q:`${R.txt} ${C.ask}`, pic:ofP(p, A, R.u, { cuts:10, q:"v" }), ...pwQ(q, { start:"one", stop:"one", help:["one"], land:"sum" }), calc:false, why:() => howOf(p, A, R.u) }, [amF(R.v, R.u, [[A / 10, `That is 10%. ${pT(p)} is ${p / 10} lots of it.`]].concat(slipOf(p, A, R.u)))], tplA(R.u));
}
/* shade it: the bar is an amount */
function ppShade(level){
  const [d, W] = pick(level === "sweet" ? [[10, [20, 40, 50, 60, 80]], [5, [20, 30, 40, 60]], [4, [20, 40, 60, 80]], [10, [30, 70, 90, 120]]] : [[20, [40, 60, 80, 120]], [8, [40, 80, 24, 56]], [20, [100, 20, 200]]]), A = pick(W), one = 100 / d, k = d === 4 ? pick([1, 3]) : d === 8 ? pick([1, 3, 5, 7]) : own1([...Array(d - 1).keys()].map(i => i + 1), i => i !== d / 2 && (d !== 20 || i % 2)), p = k * one, v = A * p / 100;
  return BDQ({ cat:"pp-of", key:"shade", q:`The whole bar is <b>$${A}</b>. It is cut into ${d} equal parts. Shade <b>${pT(p)}</b> of it.`, why:() => `Each part is ${n_(`100% ÷ ${d}`)} = ${pT(one)}, so ${pT(p)} is ${k === 1 ? "1 part" : `${k} parts`}. That is ${amH(v, "$")} of the ${amH(A, "$")}.` }, { mode:"bar", d, sol:[...Array(k).keys()], chk:n => n === k || `You shaded ${n === 1 ? "1 part" : `${n} parts`}. Each part is ${pT(one)}, so that is ${pT(n * one)}.` });
}
/* one amount as a percentage of another */
function ppPart(level){
  const q = partLev(level, (q, R) => !R.over && !R.dif && isInt(R.p)), R = pwR(q);
  return NUMQ({ cat:"pp-part", key:"part", q:`${R.txt} ${R.C.ask}`, pic:ofP(R.p, R.B, R.u, { q:"p" }), ...pwQ(q, { start:"whole", stop:"frac", help:level === "sweet" ? ["whole", "frac"] : ["whole"], land:"pct" }), calc:false, why:() => howPc(R.A, R.B) }, [pcF(R.p, slipPc(R.A, R.B))], "@0@");
}
/* a fraction or a decimal of an amount */
function ppFrac(level){
  const q = ofLev(level, (q, R) => R.fd && R.n > 1 || level !== "sweet" && !R.pc && !R.fd && isInt(r6(R.v * 100))), R = pwR(q), one = q.A / R.d, u = R.u, w = R.fd;
  const S = w ? [[one, `That is one of the ${R.d} equal parts. Now find ${R.n} of them.`], [q.A / R.n, R.P.k === "f" ? `The bottom number says how many equal parts: ${R.d}.` : "0.1 is one of 10 equal parts."], [q.A - R.v, "That is what is left."], [q.A * R.d / R.n, `That is more than all of it. ${R.PH} is less than 1.`]] : [[R.v * 10, "Ten times too big. Estimate first."], [R.v / 10, "Ten times too small. Estimate first."], [q.A - R.v, "That is what is left."]];
  return NUMQ({ cat:"pp-frac", key:"frac" + R.P.k, q:`${R.txt} ${R.C.ask}`, ...pwQ(q, w ? { start:"one", stop:"one", help:lowL(level) ? ["one"] : null, land:"all" } : { start:"pc", stop:"one", help:lowL(level) ? ["pc"] : null, land:"sum" }), calc:level === "medium" && !w, why:() => w ? `${R.P.k === "f" ? FR(1, R.d) : "0.1"} of ${R.AH} is ${n_(`${vs(q.A)} ÷ ${R.d}`)} = ${amH(one, u)}. ${R.PH} is ${R.n} of those: ${R.vH}.` : `${R.PH} is ${pT(R.p)}. ${howOf(R.p, q.A, u)}` }, [amF(R.v, u, S)], tplA(u));
}
/* a half, a quarter or a tenth: the same size, said three ways */
function ppSame(level){
  const T = [["h", ["50% of it", "0.5 of it", `${FR(1, 2)} of it`, "it ÷ 2"]], ["q", ["25% of it", "0.25 of it", `${FR(1, 4)} of it`, "it ÷ 4"]], ["t", ["10% of it", "0.1 of it", `${FR(1, 10)} of it`, "it ÷ 10"]]], L = shuffle([[0, 0], [1, 0], [2, 0]].map(([i]) => { const z = pick(T[i][1]); return [z, T[i][0]]; }).concat([(() => { const i = pick([1, 2]); return null; })()]).filter(Boolean)), more = shuffle(T.flatMap(([k, W]) => W.map(w => [w, k])).filter(z => !L.some(y => y[0] === z[0]))).slice(0, 2);
  return SORTQ({ cat:"pp-frac", key:"same", q:"Some of these are other ways to say the same amount. Which size is each one?", nudge:"25% is 25 out of 100, and 0.25 is 25 hundredths.", why:() => `A half is 50% and 0.5. A quarter is 25% and 0.25. A tenth is 10% and 0.1.` }, L.concat(more), [["h", "A half"], ["q", "A quarter"], ["t", "A tenth"]]);
}
/* drag the end of the blue */
function ppDrag(level){
  const lo = level === "sweet", A = pick(lo ? [50, 60, 80, 40, 90, 120, 200] : [40, 60, 80, 200, 50, 120]), p = lo ? pick([20, 30, 40, 60, 70, 80, 90]) : pick([15, 35, 65, 85, 45, 5, 95, 12]), v = A * p / 100;
  return ENDQ({ cat:"pp-of", key:"drag", q:`The whole bar is <b>${amT(A, "$")}</b>. Drag the end of the blue so that it shows <b>${pT(p)}</b> of it.${lo ? "" : " Close is good enough."}`, why:() => `${howOf(p, A, "$")}` }, { u:A / 100, max:100, v0:0, sol:p, tol:lo ? 0 : 3, snap:lo ? 10 : 0, say:"Drag the end of the blue.",
    chk:x => lo ? `That is ${abP(x)}. Each part is 10%.` : `That is about ${abP(x)}. ${x > p ? "Too much." : "Not enough."}`,
    mk:(x, st) => [[{ segs:[[0, A, "w"], [0, A * x / 100, st === "ok" ? "ok" : st === "bad" ? "bad" : "p"]], cuts:lo ? [A / 10, A] : null, at:[[A, amT(A, "$")]].concat(st === "ok" ? [[v, amT(v, "$"), COLF.ok]] : []) }], { max:A * 1.02, h:58, rul:st === "ok" ? { W:A, marks:[[p, pT(p), COLF.ok]] } : null }] });
}
/* 50%, 25%, 20%, 10%: in the head */
function ppEasy(level){
  const p = pick([50, 25, 20, 10]), c = pick(["bike", "pay", "camp", "ride", "tank", "fence"]), A = own1(CT2[c].A, a => isInt(a * p / 100)), q = { kind:"of", c, p:`${p}%`, A }, R = pwR(q), m = 100 / p;
  return NUMQ({ cat:"pp-of", key:"easy", q:`${R.txt} ${R.C.ask}`, pic:ofP(p, A, R.u, { cuts:p, q:"v" }), ...pwQ(q, { after:true, land:"one" }), same:false, calc:false, why:() => howOf(p, A, R.u) }, [amF(R.v, R.u, [[A / p, `That is ${A} ÷ ${p}. But ${m} lots of ${p}% make 100%, so divide by ${m}.`]].concat(slipOf(p, A, R.u)))], tplA(R.u));
}
/* read it from the ruler */
function ppRead(level){
  const p = pick([25, 75, 20, 40, 60, 80, 30, 70, 90]), A = own1([40, 60, 80, 120, 160, 200, 240, 300, 400], a => isInt(a * p / 100)), u = pick(["$", "L", "km", "g"]), v = A * p / 100, g = p % 25 === 0 ? 25 : p % 20 === 0 ? 20 : 10;
  return NUMQ({ cat:"pp-of", key:"read", q:"How much is the blue part?", pic:pctP([{ segs:[[0, A, "w"], [0, v, "p"]], cuts:[A * g / 100, A], at:[[v, "?", PINK], [A, amT(A, u)]] }], { max:A, rul:{ W:A, every:g === 25 ? 25 : g, tick:g === 25 ? 25 : 10 } }), calc:false, why:() => `The blue goes to ${pT(p)}. ${howOf(p, A, u)}` }, [amF(v, u, [[A * g / 100, `That is one part, which is ${g}%.`]].concat(slipOf(p, A, u)))], tplA(u));
}
/* the rest of it */
function ppLeft(level){
  const Z = pick([["seats", (p, A) => `A bus has ${A} seats. ${p} of them are taken.`, "aren’t taken"], ["students", (p, A) => `${A} students go to camp. ${p} of them are new.`, "aren’t new"], ["books", (p, A) => `A shelf has ${A} books. ${p} of them are novels.`, "aren’t novels"], ["trees", (p, A) => `A park has ${A} trees. ${p} of them are gum trees.`, "aren’t gum trees"]]), lo = level === "sweet", p = pick(lo ? [10, 25, 20, 40, 60, 75, 30] : [35, 45, 15, 65, 85, 55]), A = own1(lo ? [20, 40, 60, 80] : [40, 60, 80, 120, 200], a => isInt(a * p / 100)), r = 100 - p, v = A * r / 100;
  return FORMQ({ cat:"pp-part", key:"left", q:Z[1](pT(p), A), pic:pctP([{ segs:[[0, A * p / 100, "p"], [A * p / 100, A, "w"]], cuts:lo && p % 25 ? [A / 10, A] : lo ? [A / 4, A] : null, at:[[A, amT(A, Z[0])]] }], { max:A, rul:{ W:A, marks:[[p, pT(p), COLF.a]] } }), why:() => `All of them is 100%, so ${n_(`100% − ${pT(p)}`)} = ${pT(r)} ${Z[2]}. ${howOf(r, A, Z[0])}` },
    [rowPc(`What percentage ${Z[2]}?`, r, [[p, `That is the percentage that ${Z[2].replace("aren’t", "are")}.`]]), rowA(`How many ${Z[2]}?`, v, Z[0], [[A - v, `That is how many ${Z[2].replace("aren’t", "are")}.`], [r, "That is the percentage, not how many there are."]])]);
}

/* ---------- Mild ---------- */
/* from 10% to others */
function ppBuild(level){
  const A = pick(level === "mild" ? [40, 60, 80, 120, 200] : [90, 140, 160, 220, 240, 320]), a = A / 10, B = level === "mild" ? [[5, "half of 10%"], [pick([30, 40, 70]), ""], [pick([15, 35, 45, 65]), ""]] : [[1, ""], [pick([12, 21, 31, 11]), ""], [pick([2.5, 7.5, 12.5, 17.5]), ""]];
  return FORMQ({ cat:"pp-of", key:"build", q:`${n_(`10% of $${A} is ${amT(a, "$")}.`)} Use that to find these.`, pic:pctP([{ segs:[[0, A, "w"], [0, a, "p"]], cuts:[a, A], at:[[a, amT(a, "$"), COLF.a], [A, amT(A, "$")]] }], { max:A, rul:{ W:A, marks:[[10, "10%", COLF.a]] } }), calc:false, why:() => B.map(([p]) => p === 5 ? `5% is half of 10%: ${amH(A * .05, "$")}.` : p === 1 ? `1% is a tenth of 10%: ${amH(A / 100, "$")}.` : planP(p).length === 1 ? `${pT(p)} is ${p / 10} lots of 10%: ${amH(A * p / 100, "$")}.` : `${pT(p)} is ${listAnd(planP(p).map(([b, n]) => pT(b * n)))}: ${planP(p).map(([b, n]) => amT(A * b * n / 100, "$")).join(" + ")} = ${amH(A * p / 100, "$")}.`).join(" ") },
    B.map(([p]) => rowA(`${pT(p)} of $${A}`, A * p / 100, "$", [[p, `${pT(p)} isn’t $${vs(p)} here. Use the ${amT(a, "$")}.`], p === 5 ? [a * 2, "5% is less than 10%, so it is less money."] : null, [A * p / 1000, "Ten times too small."], [a * p, `That is ${vs(p)} lots of 10%.`], p > 10 && p % 10 ? [A * Math.floor(p / 10) / 10, `That is only ${Math.floor(p / 10) * 10}%.`] : null])));
}
/* different units */
function ppUnit(level){
  const q = partLev(level, (q, R) => R.dif && !R.over && isInt(r6(R.p * 10))), R = pwR(q), un = uW(R.u, 2), f = R.f, W = q.b, wr = f === 60 ? W * 100 : f === 24 ? W * 12 : W * f / 10;
  return FORMQ({ cat:"pp-unit", key:"unit" + q.c, q:R.txt, ...pwQ(q, { after:true, land:"pct" }), calc:level === "medium", why:() => `The same units first: ${amH(q.b, R.ub)} is ${amH(R.B, R.u)}. Then ${howPc(R.A, R.B)}` },
    [rowF(`${cap(R.C.w)}, in ${un}`, Fn(R.B, { unit:R.u }, [[wr, f === 60 ? "There are 60 minutes in an hour, not 100." : f === 24 ? "A day has 24 hours." : `There are ${vs(f)} ${un} in 1 ${uW(R.ub, 1)}.`], [W * 10, `There are ${vs(f)} ${un} in 1 ${uW(R.ub, 1)}.`], [W, `That is in ${uW(R.ub, 2)}. Change it to ${un}.`]])), rowPc(R.C.ask, R.p, [[q.a / q.b * 100, `That is ${vs(q.a)} ÷ ${vs(q.b)}, but the units don’t match.`], [q.a / q.b, `The units don’t match yet.`]].concat(slipPc(R.A, R.B)))]);
}
/* a percentage that has to be built */
function ppOf(level){
  const q = ofLev(level, (q, R) => R.pc && !R.sg && !R.odd), R = pwR(q);
  return NUMQ({ cat:"pp-of", key:"of", q:`${R.txt} ${R.C.ask}`, ...pwQ(q, { start:"one", stop:"build", help:["one"], land:"sum" }), calc:false, why:() => howOf(R.p, q.A, R.u) }, [amF(R.v, R.u, slipOf(R.p, q.A, R.u))], tplA(R.u));
}
/* one calculation: which one? */
function ppCalcW(level){
  const q = ofLev(level, (q, R) => R.pc && R.p !== 1 && R.p >= 5), R = pwR(q), s = askOf(q, "mul"); if(!s) return null;
  return fromAsk({ cat:"pp-way", key:"calcW", q:`${R.txt} ${R.C.ask} Which <b>one</b> calculation gives the answer?`, ...pwQ(q, { after:true, land:"mul" }), why:() => `${pT(R.p)} is ${vs(R.p, 2)} out of 100, which is ${mT(R.p)}. So it is ${n_(`${mT(R.p)} × ${vs(q.A)}`)} = ${R.vH}.` }, s);
}
/* a fraction as a percentage, then the amount */
function ppThree(level){
  const [n, d] = pick(level === "mild" ? [[3, 5], [2, 5], [3, 4], [7, 10], [4, 5], [3, 10], [9, 10]] : [[7, 20], [3, 8], [11, 20], [5, 8], [17, 20], [9, 25], [13, 50]]), A = own1([40, 60, 80, 120, 200, 160, 300], a => isInt(a * n / d)), p = n / d * 100, v = A * n / d, u = pick(["$", "L", "g"]), F0 = FR(n, d), ex = isInt(p);
  return FORMQ({ cat:"pp-frac", key:"three", q:`Write ${F0} in two other ways. Then find ${F0} of ${amT(A, u)}.`, calc:false, why:() => `${ex && d < 100 ? `${F0} = ${FR(n * 100 / d, 100)}, which is ${vs(p / 100)} and ${pT(p)}` : `${n_(`${n} ÷ ${d}`)} = ${vs(p / 100, 3)}, which is ${pT(p)}`}. One ${FR(1, d)} of ${amH(A, u)} is ${amH(A / d, u)}, so ${F0} of it is ${amH(v, u)}.` },
    [rowF("As a decimal", Fn(p / 100, {}, [[+`0.${n}${d}`, "The digits of the fraction aren’t the decimal. How many hundredths is it?"], [p, "That is the percentage. A fraction less than 1 is a decimal less than 1."], [n / 10, `${FR(n, d)} isn’t ${n} tenths.`]])), rowPc("As a percentage", p, [[+`${n}${d}`, "The digits of the fraction aren’t the percentage. Cut 100% into parts."], [n * 10, "How big is one part? 100% ÷ " + d + "."]]), rowA(`${F0} of ${amT(A, u)}`, v, u, [[A / d, `That is one part. Now find ${n} of them.`], [A - v, "That is what is left."], [A / n, `Divide by the bottom number, ${d}.`], [p, "That is the percentage."]])]);
}
const PPMIS = {
  dol:level => { const p = pick([20, 30, 15, 40]), A = own1([40, 60, 80, 120, 200, 50], a => a * p / 100 !== p && isInt(a * p / 100)); return { q:`${pT(p)} of $${A} is $${p}.`, L:[[`${pT(p)} is ${p} out of every $100, and this is $${A}`], [`It should be $${A} − $${p}`, "That treats the percentage as dollars too."], [`It should be $${A} ÷ ${p}`, `That is ${amH(A / p, "$")}, which isn’t ${pT(p)} either.`]], w:`${howOf(p, A, "$")} A percentage is a part of an amount, not an amount of money.` }; },
  dot:level => { const p = pick([5, 8, 4, 6]), A = pick([200, 300, 400]); return { q:`${p}% of $${A} is ${n_(`0.${p} × ${A}`)} = ${amT(A * p / 10, "$")}.`, L:[[`${p}% is 0.0${p}, not 0.${p}`], [`It should be ${n_(`${p} × ${A}`)}`, `That is ${p} lots of all of it.`], [`You can’t use a decimal for a percentage`, "You can. It is the quickest way."]], w:`0.${p} is ${p * 10}%. ${p}% is ${p} hundredths: ${n_(`0.0${p} × ${A}`)} = ${amH(A * p / 100, "$")}.` }; },
  div:level => { const p = pick([20, 25, 5]), A = own1([200, 400, 600, 100], a => isInt(a * p / 100)); return { q:`10% is ÷ 10, so ${p}% is ÷ ${p}.`, L:[[`${100 / p} lots of ${p}% make 100%, so ${p}% is ÷ ${100 / p}`], ["10% is not ÷ 10", "That part is right: 10 lots of 10% make 100%."], [`${p}% is ÷ 100`, "That is 1%."]], w:`10% works because 10 × 10% is 100%. ${100 / p} × ${p}% is 100%, so ${p}% of $${A} is ${n_(`${A} ÷ ${100 / p}`)} = ${amH(A * p / 100, "$")}.` }; },
  part:level => { const [a, b] = pick([[8, 12], [6, 14], [3, 9], [4, 16], [12, 8]]), r = a + b, x = a / b * 100; if(!isInt(r6(x * 10)) && x !== 200 / 3) return null; return { q:`There are ${a} red marbles and ${b} blue ones, so ${FR(a, b)} of them are red. That is ${pX(x) ? "" : "about "}${pT(x)}.`, L:[[`The whole is all ${r} marbles, not the ${b} blue ones`], [`It should be ${FR(b, a)}`, "That compares blue with red."], [`It should be ${FR(b, r)}`, "That is the fraction that is blue."]], w:`${a} + ${b} = ${r} marbles altogether. ${howPc(a, r)}` }; },
  unit:level => { const [a, b, z] = pick([[30, 2, 25], [45, 3, 25], [15, 1.5, 100 / 6], [90, 2, 75], [60, 4, 25]]); if(!isInt(z)) return null; return { q:`${a} minutes of a ${vs(b)} hour film is ${FR(a, b * 100)}.`, L:[[`${vs(b)} hours is ${b * 60} minutes, not ${b * 100}`], [`It should be ${FR(b, a)}`, `That puts hours over minutes, and it is upside down.`], ["Minutes and hours can’t be compared", "They can, once they are both in minutes."]], w:`${vs(b)} × 60 = ${b * 60} minutes. ${howPc(a, b * 60)}` }; },
  comp:level => { const [p, A, r, B] = pick([[60, 20, 25, 80], [50, 30, 20, 100], [40, 50, 15, 200], [75, 40, 40, 100]]); return { q:`${pT(p)} of $${A} is more than ${pT(r)} of $${B}, because ${pT(p)} is more than ${pT(r)}.`, L:[["The two percentages are of different amounts"], [`${pT(p)} isn’t more than ${pT(r)}`, "It is. But a percentage of what?"], ["Percentages can’t be compared", "They can, when they are of the same amount."]], w:`${pT(p)} of $${A} is ${amH(A * p / 100, "$")}, and ${pT(r)} of $${B} is ${amH(B * r / 100, "$")}.` }; },
  avg:level => { const [p, a, r, b] = pick([[50, 10, 90, 40], [40, 10, 80, 50], [90, 10, 50, 50], [60, 20, 90, 80], [100, 10, 60, 50]]), t = a * p / 100 + b * r / 100, n = a + b; return { q:`I got ${pT(p)} in a quiz out of ${a}, and ${pT(r)} in a test out of ${b}. So I got ${pT((p + r) / 2)} of all the marks.`, L:[["The test has more marks, so it counts for more"], [`It should be ${pT(p + r)}`, "Percentages of different amounts can’t be added."], [`${pT((p + r) / 2)} isn’t half-way between ${pT(p)} and ${pT(r)}`, "It is. But the two weren’t out of the same number of marks."]], w:`${pT(p)} of ${a} is ${vs(a * p / 100)}, and ${pT(r)} of ${b} is ${vs(b * r / 100)}. That is ${vs(t)} out of ${n}. ${howPc(t, n)}` }; },
  pop:level => { const [p, r] = pick([[50, 20], [60, 10], [40, 30], [80, 5]]); return { q:`${pT(p)} of the students play sport, and ${pT(r)} <b>of those</b> play tennis. So ${pT(p + r)} of the students play sport or tennis.`, L:[[`The tennis players are already in the ${pT(p)}`], [`It should be ${pT(p - r)}`, "Nobody is taken away."], [`It should be ${n_(`${p} × ${r}`)} per cent`, "That is far more than 100%."]], w:`Try 100 students: ${p} play sport, and ${pT(r)} of those ${p} is ${vs(p * r / 100)}. They are part of the ${p}, so it is still ${pT(p)}.` }; }
};
const ppMis = misQ("pp-mis", PPMIS, { mild:["dol", "dot", "div", "part", "unit"], medium:["dot", "div", "part", "unit", "comp"], spicy:["comp", "pop", "avg", "pop", "avg"] });

/* ---------- Medium ---------- */
function ppCmp(level){
  const q = pwLev(2, level, q => q.kind === "cmp"), R = pwR(q), T = (p, A) => n_(`${pT(p)} of $${vs(A)}`), W = { a:0, b:1, s:2 }[R.s], say = `${T(q.p, q.A)} is ${amH(R.v, "$")}, and ${T(q.r, q.B)} is ${amH(R.w, "$")}.`;
  return FORMQ({ cat:"pp-cmp", key:"cmp", q:`${T(q.p, q.A)}, or ${T(q.r, q.B)}?`, ...pwQ(q, { after:true, land:"res" }), calc:false, why:() => `${say} ${R.s === "s" ? "They are the same amount." : (q.p > q.r) === (R.s === "a") ? "" : "The smaller percentage is more money here, because it is of a bigger amount."}` },
    [rowA(T(q.p, q.A), R.v, "$", slipOf(q.p, q.A, "$").slice(0, 3)), rowA(T(q.r, q.B), R.w, "$", slipOf(q.r, q.B, "$").slice(0, 3)), rowOrd("Which is more money?", [[T(q.p, q.A), say], [T(q.r, q.B), say], ["the same", say]], W)]);
}
/* two parts, and no whole */
function ppMix(level){
  const q = pwLev(1, level, (q, R) => q.kind === "mix" && isInt(r6(R.p * 10))), R = pwR(q), C = R.C;
  return FORMQ({ cat:"pp-whole", key:"mix", q:R.txt, ...pwQ(q, { after:true, land:"pct" }), calc:false, why:() => `The whole is ${C.w}: ${vs(R.A)} + ${vs(R.O)} = ${vs(R.B)}. ${howPc(R.A, R.B)}` },
    [rowA("How much is 100%?", R.B, R.u, [[R.O, `That is only the ${C.b}. What is the ${C.a} part of?`], [R.A, `That is the part. What is it part of?`]]), rowPc(C.ask, R.p, [[R.A / R.O * 100, `That is ${C.a} out of ${C.b}. The whole is ${vs(R.B)}.`], [100 - R.p, `That is the other one.`], [R.A, "That is how many. Per cent means out of 100."]])]);
}
/* turn it round */
function ppSwap(level){
  const [p, A, w] = pick(level === "medium" ? [[36, 25, "a quarter of 36"], [12, 50, "half of 12"], [28, 25, "a quarter of 28"], [64, 25, "a quarter of 64"], [18, 50, "half of 18"], [44, 25, "a quarter of 44"], [35, 20, "a fifth of 35"], [45, 20, "a fifth of 45"], [68, 50, "half of 68"], [84, 25, "a quarter of 84"]] : [[24, 75, "three quarters of 24"], [16, 75, "three quarters of 16"], [32, 12.5, "an eighth of 32"], [88, 12.5, "an eighth of 88"], [2.4, 50, "half of 2.4"], [48, 2.5, "a quarter of 4.8"], [36, 75, "three quarters of 36"]]), v = p * A / 100;
  return NUMQ({ cat:"pp-cmp", key:"swap", q:`What is <b>${n_(`${pT(p)} of ${vs(A)}`)}</b>? Look for an easier way before you start.`, calc:false, why:() => `${n_(`${pT(p)} of ${vs(A)}`)} is the same as ${n_(`${pT(A)} of ${vs(p)}`)}, because both are ${n_(`${vs(p)} × ${vs(A)} ÷ 100`)}. ${pT(A)} of ${vs(p)} is ${w}: ${vs(v)}.` }, [Fn(v, {}, [[p, `That is ${pT(p)} of 100.`], [A - v, "That is what is left."], [v * 10, `Ten times too big. It is only part of ${vs(A)}.`], [v / 10, "Ten times too small."], [p * A, "Divide by 100 as well."]])], "@0@");
}
/* with the calculator: say which calculation, then press it */
const KEYQ = (...L) => L.join(" ");
function ppCalcP(level){
  const C = pick([["$", (p, A) => `A shop takes ${p} off a ${A} tablet.`, "How much is taken off?", [245, 319, 268, 435, 529]], ["$", (p, A) => `Ava saves ${p} of the ${A} she earns.`, "How much does she save?", [386, 412.5, 274, 193.5]], ["kg", (p, A) => `${p} of a ${A} load of soil is sand.`, "How much is sand?", [640, 385, 1250, 720]], ["L", (p, A) => `A ${A} water tank is ${p} full.`, "How much water is in it?", [1450, 860, 2350, 1750]]]), A = pick(C[3]), p = pick(level === "medium" ? [17, 23, 38, 8, 6, 34, 47, 9] : [12.5, 3.5, 17.5, 6.25, 7.5, 4.2]), v = A * p / 100, u = C[0], X = (m, a) => n_(`${m} × ${vs(a)}`), V = amX(v, u) ? v : rd(v, 2), ex = amX(v, u) && isInt(r6(v * 100));
  return FORMQ({ cat:"pp-way", key:"calcP", calc:true, keys:`${p / 100}*${A}=`, q:`${C[1](pT(p), amT(A, u))} ${C[2]}${ex ? "" : u === "$" ? " Round to the nearest cent." : " Round to 2 decimal places."}`, ...pwQ({ kind:"of", c:u === "L" ? "tank" : "own", p:`${p}%`, A, u }, { after:true, land:"mul" }), why:() => `${pT(p)} is ${mT(p)}, so it is ${X(mT(p), A)} ${ex ? "=" : "≈"} ${amH(ex ? v : rd(v, 2), u)}. Check: 10% is ${amL(A / 10, u)}.` },
    [rowPick("What do you press?", [[X(mT(p), A)], [X(mT(p * 10), A), `${mT(p * 10)} is ${pT(p * 10)}.`], [X(vs(p, 2), A), `That is ${vs(p, 2)} lots of all of it.`]]), rowA("The answer", ex ? v : rd(v, 2), u, [[v * 10, "Ten times too big. 10% of it is " + amT(A / 10, u) + "."], [v * 100, `That is ${vs(p, 2)} lots of all of it.`], [A - v, "That is what is left."], [A / p, "That is dividing. Multiply by the decimal."]], ex ? {} : { dp:2 })]);
}
function ppPartC(level){
  const C = pick([[(a, b) => `${a} of the ${b} seats in a theatre are sold.`, "What percentage are sold?", [64, 85, 96, 120, 145, 230, 88]], [(a, b) => `Leo gets ${a} out of ${b} in a test.`, "What percentage is that?", [45, 65, 35, 72, 58]], [(a, b) => `${a} of the ${b} students in a year group walk to school.`, "What percentage walk?", [112, 134, 146, 87, 158]]]), b = pick(C[2]), a = Math.round(b * pick([.27, .34, .41, .58, .63, .72, .81, .19])), p = a / b * 100; if(isInt(r6(p * 10)) || Math.abs(p * 10 % 1 - .5) < .03) return null;
  return NUMQ({ cat:"pp-part", key:"partC", calc:true, keys:`${a}/${b}*100=`, q:`${C[0](a, b)} ${C[1]} Round to 1 decimal place.`, pic:ofP(p, b, "", { q:"p" }), why:() => `${CALP(a, b)}. Check: half of ${b} is ${vs(b / 2)}, and ${a} is ${a > b / 2 ? "more" : "less"} than that.` }, [pcF(rd(p, 1), slipPc(a, b), { dp:1 })], "@0@");
}
/* the same part of another whole */
function ppScale(level){
  const [a, b] = pick([[12, 30], [15, 50], [18, 60], [6, 40], [24, 80], [9, 20], [16, 40], [21, 60]]), p = a / b * 100, two = b * 2, hf = b / 2, L = [two, a <= hf ? hf : b * 4];
  return FORMQ({ cat:"pp-whole", key:"scale", q:`${n_(`$${a} is ${pT(p)} of $${b}.`)} Keep the $${a}, and change the whole. What percentage is it now?`, pic:pctP([{ segs:[[0, b, "w"], [0, a, "p"]], at:[[a, amT(a, "$"), COLF.a], [b, amT(b, "$")]] }], { max:b, rul:{ W:b, marks:[[p, pT(p), COLF.a]] } }), calc:false, why:() => `Twice the whole, so the same $${a} is half as much of it: ${pT(p / 2)}. ${L[1] === hf ? `Half the whole, so it is twice as much of it: ${pT(p * 2)}.` : `Four times the whole, so it is a quarter as much of it: ${pT(p / 4)}.`}` },
    L.map(w => rowPc(`$${a} out of $${w}`, a / w * 100, [[p, "The money is the same, but 100% has changed."], [w === two ? p * 2 : p / 2, w === two ? "The whole is bigger, so the same part is less of it." : "The whole is smaller, so the same part is more of it."], [a, "That is the dollars. Per cent means out of 100."]])));
}
/* a percentage of a part */
function ppPofP(level){
  const [p, r] = pick([[60, 25], [50, 30], [40, 50], [80, 25], [60, 50], [40, 25], [70, 20], [50, 24], [80, 15], [90, 10]]), v = p * r / 100, Z = pick([["students", "of the students in a school play a sport", "play netball", "play a sport"], ["books", "of the books in a library are novels", "are mysteries", "are novels"], ["cars", "of the cars in a car park are white", "are electric", "are white"], ["songs", "of the songs on a playlist are new", "are Australian", "are new"]]), both = Z[0] === "cars" ? "are white and electric" : Z[0] === "songs" ? "are new and Australian" : Z[2];
  return NUMQ({ cat:"pp-cmp", key:"pofp", q:`${pT(p)} ${Z[1]}. ${pT(r)} <b>of those</b> ${Z[2]}. What percentage of <b>all</b> the ${Z[0]} ${both}?`, pic:pctP([{ segs:[[0, 100, "w"], [0, p, "p"], [0, v, "u"]] }], { max:100, h:56, rul:{ W:100, marks:[[p, pT(p), COLF.a], [v, "?", PINK]] } }), calc:false, why:() => `Think of 100 ${Z[0]}. ${p} of them ${Z[3]}, and ${pT(r)} of ${p} is ${vs(v)}. So it is ${pT(v)} of all the ${Z[0]}.` }, [pcF(v, [[r, `That is ${pT(r)} of the ones that ${Z[3]}. The question asks about all of them.`], [p + r, `They are part of the ${pT(p)}, so don’t add.`], [p - r, `Find ${pT(r)} <b>of</b> ${pT(p)}.`], [p - v, `That is the rest of the ones that ${Z[3]}.`]])], "@0@");
}
/* which pieces, then the amount */
function ppPlan(level){
  const q = ofLev("medium", (q, R) => R.pc && !R.odd && R.pl.length > 1), R = pwR(q), s = askOf(q, "build"); if(!s) return null; const O = s.ask.opts.map(z => [cap(String(z[1])), s.ask.why[z[0]]]), ok = s.ask.opts.findIndex(z => String(z[0]) === String(s.ask.ok)), L = [O[ok]].concat(O.filter((z, i) => i !== ok)).slice(0, 3).map((z, i) => i ? z : [z[0]]);
  return FORMQ({ cat:"pp-way", key:"plan", q:`${R.txt} ${R.C.ask}`, ...pwQ(q, { after:true, land:"sum" }), calc:false, why:() => howOf(R.p, q.A, R.u) }, [rowPick(`What makes ${pT(R.p)}?`, L), rowA("The answer", R.v, R.u, slipOf(R.p, q.A, R.u))]);
}

/* ---------- Spicy ---------- */
function ppOver(level){
  const q = partLev("spicy", (q, R) => R.over && isInt(r6(R.p * 10))), R = pwR(q);
  return NUMQ({ cat:"pp-part", key:"over", calc:true, keys:`${R.A}/${R.B}*100=`, q:`${R.txt} ${R.C.ask}`, ...pwQ(q, { start:"whole", stop:"whole", after:true, land:"pct" }), why:() => `${R.dif ? `The same units first: ${amH(R.A, R.u)} and ${amH(R.B, R.u)}. ` : ""}100% is ${R.C.w}, ${amH(R.B, R.u)}. ${howPc(R.A, R.B)} It is more than 100%, because it is more than what it is compared with.` },
    [pcF(R.p, [[R.p - 100, "That is only how much <b>more</b> it is. What percentage is all of it?"], [R.B / R.A * 100, `100% is ${R.C.w}. That is the other way round.`], [q.a / q.b * 100, "The units don’t match yet."], [q.b / q.a * 100, "The units don’t match yet."], [R.A, "That is the amount. Per cent means out of 100."]])], "@0@");
}
function ppMakeP(level){
  const T = pick([12, 18, 24, 15, 36, 9, 21]);
  return MAKEQ({ cat:"pp-make", key:"makeP", q:`Find a percentage and an amount that make <b>$${T}</b>. The percentage has to be less than 100, and not 50 or 10. There is more than one right answer.`, calc:true, why:() => `Choose the percentage first. ${n_(`25% of $${T * 4} is $${T}`)}, and ${n_(`20% of $${T * 5} is $${T}`)}. ${n_(`30% of ${amT(rd(T / .3, 2), "$")}`)} ${isInt(r6(T / .3)) ? "works too." : "is close, but not exact."}` }, [F(25, { al:"The percentage" }), F(T * 4, { al:"The amount in dollars" })], `@0@% of $@1@ = $${T}`, ([p, a]) => {
    const v = p.x * a.x / 100; if(p.x <= 0 || a.x <= 0) return { nudge:"Use numbers bigger than 0." }; const ok = Math.abs(v - T) < 1e-6; if(ok && (p.x >= 100 || p.x === 50 || p.x === 10)) return { nudge:`That does make $${T}. Now use a percentage less than 100 that isn’t 50 or 10.` };
    return ok || (Math.abs(v - T) < .006 * T ? { nudge:"Very close. Choose numbers that make it exactly." } : `${pT(p.x)} of ${amT(a.x, "$")} is ${amT(rd(v, 2), "$")}.`); });
}
function ppRest(level){
  const [p, r] = pick([[40, 25], [30, 50], [20, 25], [60, 50], [50, 20], [25, 20], [40, 50], [20, 75]]), l = 100 - p, e = l * r / 100, z = l - e, Z = pick([["pizza", "is eaten.", "Then you eat"], ["phone battery", "is used in the morning.", "Then a game uses"], ["bag of soil", "goes on the garden.", "Then Mia uses"], ["tank of water", "is used on Monday.", "On Tuesday, Sam uses"]]);
  return FORMQ({ cat:"pp-cmp", key:"rest", q:`${pT(p)} of a ${Z[0]} ${Z[1]} ${Z[2]} ${pT(r)} <b>of what is left</b>. Write each one as a percentage of the <b>whole</b> ${Z[0]}.`, pic:pctP([{ segs:[[0, p, "n"], [p, 100, "p"]], in:[[0, p, "gone", "#64748b"], [p, 100, "left", "#1e3a8a"]] }], { max:100, h:52, rul:{ W:100, marks:[[p, pT(p), COLF.mut]] } }), calc:false, why:() => `${pT(l)} is left. ${pT(r)} of ${pT(l)} is ${pT(e)} of the whole. So ${n_(`${pT(l)} − ${pT(e)}`)} = ${pT(z)} is left now.` },
    [rowPc("Left after the first part", l, [[p, "That is the part that is gone."]]), rowPc("The second part", e, [[r, `That is ${pT(r)} of what was left, not of the whole.`], [z, "That is what is left at the end."]]), rowPc("Left at the end", z, [[100 - p - r, `That takes ${pT(r)} of the whole. It is ${pT(r)} of what was left.`], [e, "That is the second part."]])]);
}
const ASNP = [
  ["50% of an amount is more than 25% of the same amount.", "a", "50% is twice as much as 25% of the same amount."], [`${n_("30% of 80")} is the same as ${n_("80% of 30")}. Any two numbers can be swapped like this.`, "a", "30% of 80 and 80% of 30 are both 30 × 80 ÷ 100."], ["10% of an amount is the same as that amount ÷ 10.", "a", "10 lots of 10% make 100%, so 10% is ÷ 10."], ["If 35% of something is gone, 65% of it is left.", "a", "All of it is 100%, and 100% − 35% = 65%."],
  ["50% of one amount is more than 25% of another amount.", "s", "50% of $10 is less than 25% of $100, but 50% of $100 is more."], ["20% of an amount is $20.", "s", "20% of an amount is $20 only when the amount is $100."], ["A percentage is less than 100.", "s", "A part of one whole is less than 100%, but a plant can grow to 120% of its old height."], ["10% of an amount is a whole number of dollars.", "s", "10% of $60 is $6, but 10% of $45 is $4.50."],
  ["5% of an amount is the same as that amount ÷ 5.", "n", "20 lots of 5% make 100%, so 5% is ÷ 20."], ["25% of an amount (more than $0) is more than the amount.", "n", "25% of an amount is only a quarter of it."], ["60% of the class are girls, and 60% are boys.", "n", "60% and 60% is more than the whole class."], ["0.5% of an amount (more than $0) is half of it.", "n", "Half is 50%, and 0.5% is only half of 1%."]
];
const ppAsn = level => asnQ({ cat:"pp-mis", key:"asn", q:"Is each one always true, sometimes true or never true?" }, ASNP, 3);
/* cards in order: words on them */
const crd = (h, v) => ({ k:"t", t:h, q:v });
function ppOrd(level){
  const G = [[() => { const p = pick([30, 40, 60, 70]), A = pick([90, 60, 50, 80]); return crd(n_(`${p}% of ${A}`), rat(p * A, 100)); }], [() => { const [n, d] = pick([[2, 5], [3, 4], [2, 3], [3, 5]]), A = pick([60, 45, 80, 120, 75].filter(a => a % d === 0)); return crd(`<span class="nw">${FR(n, d)}\u00a0of ${A}</span>`, rat(n * A, d)); }], [() => { const t = pick([45, 15, 25, 35]), A = pick([80, 200, 60, 120]); return crd(n_(`0.${t} of ${A}`), rat(t * A, 100)); }], [() => { const p = pick([5, 8, 2.5]), A = pick([400, 200, 600]); return crd(n_(`${p}% of ${A}`), rat(Math.round(p * 10) * A, 1000)); }]];
  let L; for(let i = 0; i < 300; i++){ L = G.map(g => g[0]()); const V = L.map(z => z.q.v).sort((a, b) => a - b); if(V.every((v, j) => !j || v - V[j - 1] >= 2)) break; L = null; } if(!L) return null; const S = L.slice().sort((a, b) => a.q.v - b.q.v);
  return BDQ({ cat:"pp-cmp", key:"ord", q:"Put these amounts in order. Click the <b>smallest</b> first.", why:() => S.map(z => `${z.t} is ${vs(z.q.v)}`).join(", ").replace(/, ([^,]*)$/, ", and $1") + "." }, { mode:"ord", L:shuffle(L) });
}
/* two labels, two wholes */
function ppLabel(level){
  for(let i = 0; i < 300; i++){ const Z = pick([["Fruit bar", "Muesli bar", "sugar", "g", [32, 38, 45, 52]], ["Orange drink", "Berry drink", "juice", "mL", [260, 330, 420, 480]], ["Small cake", "Big cake", "sugar", "g", [120, 180, 240, 350]]]), [m, n] = shuffle(Z[4]).slice(0, 2), a = Math.round(m * rnd(14, 46) / 100), b = Math.round(n * rnd(14, 46) / 100), p = a / m * 100, r = b / n * 100, B = x => Math.abs(x * 10 % 1 - .5) < .05; if(Math.sign(a - b) === Math.sign(p - r) || Math.abs(p - r) < 2 || B(p) || B(r) || isInt(r6(p * 10)) || isInt(r6(r * 10)) || a === b) continue; const w = p > r ? 0 : 1;
    return FORMQ({ cat:"pp-part", key:"label", calc:true, keys:`${a}/${m}*100=`, q:`${Z[0]}: ${a}\u00a0${Z[3]} of ${Z[2]} in ${m}\u00a0${Z[3]}. ${Z[1]}: ${b}\u00a0${Z[3]} of ${Z[2]} in ${n}\u00a0${Z[3]}. Which one has the greater percentage of ${Z[2]}? Round to 1 decimal place.`, why:() => `${Z[0]}: ${CALP(a, m)}. ${Z[1]}: ${CALP(b, n)}. The ${Z[w].toLowerCase()} has less ${Z[2]}, but it is a bigger part of it.` },
      [rowPc(`${Z[0]}: ${Z[2]}`, rd(p, 1), slipPc(a, m), { dp:1 }), rowPc(`${Z[1]}: ${Z[2]}`, rd(r, 1), slipPc(b, n), { dp:1 }), rowPick(`The greater percentage of ${Z[2]}`, [[Z[w].toLowerCase()], [Z[1 - w].toLowerCase(), `It has more ${Z[3] === "g" ? "grams" : "millilitres"} of ${Z[2]}, but compare the percentages.`]])]); } return null;
}
/* how many more? */
function ppAdd(level){
  const [a, b, t] = pick([[6, 14, 50], [4, 16, 50], [5, 15, 50], [8, 12, 60], [6, 9, 70], [3, 9, 50], [2, 8, 60], [10, 15, 50], [4, 6, 80]]), x = b * t / (100 - t) - a, N = a + b, Z = pick([["bag", "red", "blue", "marbles"], ["box", "gold", "silver", "beads"], ["jar", "green", "yellow", "counters"]]); if(!isInt(r6(x)) || x < 1) return null;
  return NUMQ({ cat:"pp-make", key:"add", calc:true, q:`A ${Z[0]} has ${a} ${Z[1]} and ${b} ${Z[2]} ${Z[3]}. How many <b>${Z[1]}</b> ones do you add so that <b>${pT(t)}</b> of them are ${Z[1]}?`, pic:pctP([{ segs:[[0, a, "ok"], [a, N, "p"]], in:[[0, a, `${a} ${Z[1]}`, "#14532d"], [a, N, `${b} ${Z[2]}`, "#1e3a8a"]] }], { max:N, h:46, rul:{ W:N, marks:[[a / N * 100, pT(a / N * 100), COLF.ok]] } }), why:() => `The ${b} ${Z[2]} ones don’t change. At the end they are ${pT(100 - t)}, so 100% is ${n_(`${b} ÷ ${mT(100 - t)}`)} = ${vs(b * 100 / (100 - t))}. Then ${vs(b * 100 / (100 - t))} − ${b} = ${vs(a + x)} are ${Z[1]}, which is ${vs(x)} more.` },
    [Fn(r6(x), {}, [[N * t / 100 - a, `That works if the total stays at ${N}. But adding ${Z[1]} ones makes the total bigger too.`], [a + x, `That is how many ${Z[1]} ones there are at the end.`], [N * t / 100, `That is ${pT(t)} of ${N}. But the total changes.`], [t - a / N * 100, "That is the change in the percentage."]])], "@0@");
}
/* which one isn't the same? */
function ppOdd(level){
  const [p, A] = pick([[35, 60], [15, 80], [45, 20], [12, 50], [65, 40], [85, 20], [5, 60]]), v = p * A / 100, X = n_;
  return CH({ cat:"pp-way", key:"odd", q:`Which one is <b>not</b> the same as ${X(`${p}% of ${A}`)}?`, why:() => `${X(`${p}% of ${A}`)} is ${vs(v)}. ${X(`${A} ÷ ${p}`)} shares ${A} into ${p} equal parts, and that is ${isInt(r6(A / p * 100)) ? "" : "about "}${vs(rd(A / p, 2))}.` }, [[X(`${A} ÷ ${p}`)], [X(`${A}% of ${p}`), "You can always swap the two numbers."], [X(`${mT(p)} × ${A}`), `${p}% is ${mT(p)}, so that is the same.`], [X(`${A} ÷ 100 × ${p}`), `That is 1%, then ${p} lots of it.`]], 4);
}
function ppUnitC(level){
  const [h, m, g] = pick([[2, 5, 48], [1, 50, 35], [2, 20, 90], [1, 35, 40], [2, 45, 65], [3, 10, 75]]), N = h * 60 + m, p = g / N * 100; if(Math.abs(p * 10 % 1 - .5) < .05) return null;
  return FORMQ({ cat:"pp-unit", key:"unitC", calc:true, keys:`${g}/${N}*100=`, q:`A train trip takes ${h}\u00a0h ${m}\u00a0min. You have been on it for ${g} minutes. What percentage of the trip is that? Round to 1 decimal place.`, why:() => `${h} × 60 + ${m} = ${N} minutes. ${CALP(g, N)}.` },
    [rowF("The whole trip, in minutes", Fn(N, { unit:"min" }, [[h * 100 + m, "There are 60 minutes in an hour, not 100."], [(h + m / 100) * 60, `${m} minutes isn’t 0.${String(m).padStart(2, "0")} of an hour.`], [h * 60, `And ${m} minutes more.`]])), rowPc("The percentage", rd(p, 1), [[g / (h * 100 + m) * 100, "There are 60 minutes in an hour, not 100."], [100 - p, "That is what is left of the trip."], [N / g * 100, "The part goes on top."]], { dp:1 })]);
}
