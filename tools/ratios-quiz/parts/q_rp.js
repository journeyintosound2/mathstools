/* =====================================================================
   RATIO PROBLEMS (rp) — which boxes does the amount go with, what is one
   box worth, and then everything else: share an amount, one part or the
   difference is known, mixes, changes and scales. From What Is One Box
   Worth? NESA dot points 4 to 6. (This page was the Stacked Bar Model
   quiz: its three kinds of question are still here.)
   ===================================================================== */
const { talk, plL, nP, hiV, sayP, isP, CP, CG, MX, C5, lenT } = WB;
const cutD = t => String(t).replace(/\.(<\/span>)?$/, "$1"), nmO = (T, i) => T.people ? T.n[i] : T.w[i], cw = z => cap(plainT(z));
/* what one box is worth, in words · what the usual slips give for a part: the other parts, one box, the wrong boxes */
const oneW = R => R.k === 1 ? `It goes with 1 box, so one box is ${aR(R.z, R.u)}.` : `It goes with ${R.k} boxes, so one box is ${aR(R.N, R.u)} ÷ ${R.k} = ${aR(R.z, R.u)}.`;
const getW = (R, i) => R.V[i] === 1 ? `${cap(nmO(R.T, i))}: ${aR(R.am[i], R.u)}` : `${cap(nmO(R.T, i))}: ${R.V[i]} × ${aR(R.z, R.u)} = ${aR(R.am[i], R.u)}`;
const whyR = R => `${cap(isP(R.T, R.pl, aR(R.N, R.u)))}. ${oneW(R)} ${R.V.map((v, i) => getW(R, i)).join(". ")}.`;
const slipZ = R => { const L = [], B = R.B; if(R.pl !== "all") L.push([R.N / B, `That shares it between all ${B} boxes. It only goes with ${R.k}.`]); R.V.forEach((v, i) => { if("p" + i !== R.pl && v > 1 && v !== R.k) L.push([R.N / v, `That shares it between ${v} boxes. It goes with ${bx_(R.k)}.`]); }); L.push([R.N, `That is ${R.k === 1 ? "right only if it goes with 1 box" : `all ${R.k} boxes together`}.`]); return L.filter(z => !near(z[0], R.z)); };
const slipN = (R, i) => { const L = R.V.map((v, j) => j === i ? null : [R.am[j], `That is ${R.T.people ? R.T.n[j] : `the ${R.T.w[j]}`}.`]); L.push([R.z, "That is one box."], [R.tot, "That is everything together."]); if(R.pl !== "all"){ const z = R.N / R.B; L.push([z * R.V[i], `${cap(isP(R.T, R.pl, aR(R.N, R.u)))}, so it only goes with ${bx_(R.k)}.`]); } else R.V.forEach((v, j) => { if(v > 1) L.push([R.N / v, `Share it between all ${R.B} boxes, not ${v}.`]); }); if(R.pl[0] === "g") L.push([R.N, "That is only the difference."]); return L.filter(z => z && !near(z[0], R.am[i])); };
const lowQ = l => l === "sweet" || l === "mild", R_ = q => WB.derive(q), unitQ = R => R.u === "°" ? "°" : R.u;
/* a row that asks for an amount in this question */
const rowR = (R, lab, i) => rowA(lab, R.am[i], unitQ(R), slipN(R, i)), rowZ = R => rowA("One box is worth", R.z, unitQ(R), slipZ(R)), rowT = R => rowA(R.T.people ? "Altogether" : "All together", R.tot, unitQ(R), [[R.N, R.pl === "all" ? "" : "That is what you were told: it isn’t everything."], [Math.max(...R.am), "That is just the longest bar."]]);
const getL = (T, i) => T.people ? `${T.n[i]} ${T.all("").includes("pay") ? "pays" : "gets"}` : cw(T.w[i]);

/* ---------- where does the amount go? ---------- */
function rpPlace(level){
  const three = level === "medium", q = levR(WB, 3, level === "sweet" ? "sweet" : level === "mild" ? "mild" : "med", (z, R) => z.kind === "know" && R.V.length === (three ? 3 : 2) && Math.max(...R.V) <= 7 && chW(aP(z.N, R.u), 20) < 74); if(!q) return null;
  const all = half(level === "sweet" ? .4 : .28), q2 = all ? Object.assign({}, q, { pl:"all" }) : q, R0 = R_(q), T = R0.T, V = q.V, N = all ? R0.tot : q.N, A = aP(N, R0.u), Ah = aR(N, R0.u), S_ = `${T.intro} ${sayP(T, q2.pl, Ah, q.ls)}`; if(chW(A, 20) > 78) return null;
  const n = nP(V, q2.pl); return BDQ({ cat:"rp-where", key:"place", q:`${S_} Where does the ${Ah} go?`, sig:[q.c, V.join(), q2.pl, N].join(), why:() => `${cap(isP(T, q2.pl, Ah))}, so it goes with ${q2.pl === "all" ? `all ${n} boxes` : bx_(n)}. One box is worth ${aR(r6(N / n), R0.u)}.` }, { mode:"place", V, T, A, sol:q2.pl, whyP:p => `That would mean “${cutD(sayP(T, p, Ah, 0))}”.` });
}
/* which story fits the picture? */
function rpStory(level){
  const sp = level === "spicy", q = levR(WB, 1, "spicy", (z, R) => z.V.length === (sp ? 3 : 2) && Math.max(...z.V) <= 7 && (level !== "sweet" || z.pl[0] !== "g" || half(.3)) && isInt(z.N)); if(!q) return null; const R = R_(q), T = R.T, A = aR(q.N, R.u), P = shuffle(plL(q.V).filter(p => p !== q.pl && nP(q.V, p) !== R.k)).sort((a, b) => (b === "all") - (a === "all")).slice(0, 2);
  return CH({ cat:"rp-where", key:"story", q:`Which story fits the picture?`, pic:barsQ(q.V, { n:T.n, C:T.C, brk:[[q.pl, aP(q.N, R.u)]] }), sig:[q.c, q.V.join(), q.pl, q.N].join(), why:() => `${cap(isP(T, q.pl, A))}.` }, [[sayP(T, q.pl, A, 0)], ...P.map(p => [sayP(T, p, A, 0), `Then the ${A} would go with ${bx_(nP(q.V, p))}.`])], 3);
}
/* the same amount in three stories: how many boxes share it? */
function rpSort(level){
  const q = levR(WB, 1, level === "spicy" ? "med" : "mild", (z, R) => z.kind === "same" && z.L.length >= 3 && new Set(z.L.map(p => nP(z.V, p))).size === z.L.length && (level !== "spicy" || z.V.length > 2)); if(!q) return null; const R = R_(q), T = R.T, S_ = R.S.slice(0, 3), A = aR(q.N, R.u), K = S_.map(s => s.n).sort((a, b) => a - b);
  return SORTQ({ cat:"rp-where", key:"sort", q:`${T.intro} How many boxes does the ${A} go with in each story?`, ...wbQ(q, { after:true, land:"big" }), sig:[q.c, q.V.join(), q.N, S_.map(s => s.p).join()].join("|"), nudge:"Is it for everything, just one bar, or the difference?", why:() => S_.map(s => `“${cutD(s.s)}”: ${bx_(s.n)}, so one box is ${aR(s.z, R.u)}.`).join(" ") }, S_.map(s => [s.s, String(s.n)]), K.map(k => [String(k), k === 1 ? "1 box" : `${k} boxes`]));
}

/* ---------- share an amount ---------- */
/* the amount is put where it goes at Sweet and Mild. At Medium the bars are bare, and “Stuck?” puts it there and sets up one box; at Spicy the steps come after checking */
const mdS = (q, o, l) => wbQ(q, Object.assign(l === "medium" || l === "spicy" ? { start:"put", stop:"box", land:"ans" } : { start:"put", stop:"put", help:["put"], land:"ans" }, o || {}));
function rpShare(level){
  const q = levR(WB, 2, level === "medium" ? "med" : level, (z, R) => z.kind === "share" && !z.u0 && (level !== "medium" || z.V.length === 3)); if(!q) return null; const R = R_(q), T = R.T, o = { cat:"rp-share", key:"share", q:R.txt, ...mdS(q, null, level), sig:[q.c, q.V.join(), q.N].join(), why:() => whyR(R) };
  if(level === "sweet") return FORMQ(Object.assign(o, { q:`${R.txt} ${T.qi(q.i)}` }), [rowZ(R), rowR(R, getL(T, q.i), q.i)]);
  if(level === "mild") return FORMQ(Object.assign(o, { q:`${R.txt} Find each amount.` }), R.V.map((v, i) => rowR(R, getL(T, i), i)));
  return FORMQ(Object.assign(o, { q:`${R.txt} Find each amount.`, calc:!isInt(R.z) }), R.V.map((v, i) => rowR(R, getL(T, i), i)));
}
/* a smaller unit first */
function rpUnit(level){
  const q = levR(WB, 2, "med", (z, R) => z.kind === "share" && !!z.u0); if(!q) return null; const R = R_(q), T = R.T, f = UN[q.u0][1] / UN[q.u][1];
  return FORMQ({ cat:"rp-share", key:"unit", q:`${R.txt} ${T.qi(q.i)} Give your answer in ${uW(q.u, 2)}.`, ...mdS(q, null, level), sig:[q.c, q.V.join(), q.N].join(), why:() => `${aR(q.N, q.u0)} is ${aR(R.N, R.u)}. ${whyR(R)}` }, [rowF(`${aR(q.N, q.u0)} in ${uW(q.u, 2)}`, Fa(R.N, R.u, [[q.N * (f === 60 ? 100 : f / 10), f === 60 ? "There are 60 minutes in an hour, not 100." : `There are ${vs(f)} ${uW(q.u, 2)} in ${aR(1, q.u0)}.`], [q.N * f * 10, `There are ${vs(f)} ${uW(q.u, 2)} in ${aR(1, q.u0)}.`]])), rowR(R, getL(T, q.i), q.i)]);
}
/* is it a fair share? the total, and the ratio */
function rpCheck(level){
  const q = levR(WB, 2, level === "sweet" ? "sweet" : "mild", (z, R) => z.kind === "share" && R.B > 3); if(!q) return null; const R = R_(q), T = R.T, k = pick(["ratio", "total", "ok", "ratio"]), V = q.V, am = R.am.slice(); if(k === "ratio"){ const W = V[0] > 1 ? [V[0] - 1, V[1] + 1] : [V[0] + 1, V[1] - 1]; if(W.some(v => v < 1) || W[0] === W[1] && half(.6)) return null; am[0] = W[0] * R.z; am[1] = W[1] * R.z; } if(k === "total"){ const m = R.z > 4 && isInt(R.z / 2) ? R.z / 2 : R.z * 2; am[0] = V[0] * m; am[1] = V[1] * m; }
  const add = r6(am[0] + am[1]), okT = near(add, R.N), okR = eqR(am, V), s = simR(am.map(v => Math.round(v * 100)));
  return FORMQ({ cat:"rp-share", key:"check", q:`${R.txt} ${CLAIM(pick(PEOPLE.filter(p => !(T.n || []).includes(p))), `${T.people ? `${T.n[0]} ${T.all("").includes("pay") ? "pays" : "gets"} ${aR(am[0], R.u)} and ${T.n[1]} ${T.all("").includes("pay") ? "pays" : "gets"} ${aR(am[1], R.u)}` : `${aR(am[0], R.u)} ${R.u ? "of " : ""}${T.w[0]} and ${aR(am[1], R.u)} ${R.u ? "of " : ""}${T.w[1]}`}.`)}Check two things.`, ...mdS(q, { after:true }), sig:[q.c, V.join(), q.N, k].join(), why:() => `${aR(am[0], R.u)} + ${aR(am[1], R.u)} = ${aR(add, R.u)}, and ${RT(...am)} is ${RT(...s)}. ${k === "ok" ? "Both are right." : `One box is ${aR(R.z, R.u)}, so it should be ${aR(R.am[0], R.u)} and ${aR(R.am[1], R.u)}.`}` },
    [rowYN(`Do they add up to ${aR(R.N, R.u)}?`, okT, `${aR(am[0], R.u)} + ${aR(am[1], R.u)} = ${aR(add, R.u)}.`), rowYN(`Are they in the ratio ${RT(...V)}?`, okR, `${RT(...am)} is ${RT(...s)}.`), rowYN("Is it right?", okT && okR, "It has to pass both checks.")]);
}

/* ---------- one part, or the difference, is known ---------- */
function rpKnow(level, gap){
  const pg = gap ? "g" : "p", q = withSet("wb", { know:gap ? "gap" : "part" }, () => levR(WB, 3, level === "spicy" ? "med" : level === "medium" ? "med" : level, (z, R) => z.kind === "know" && z.pl[0] === pg && (level === "sweet" || level === "mild" ? z.V.length === 2 : gap ? true : z.V.length === 3))); if(!q) return null;
  const R = R_(q), T = R.T, two = R.V.length === 2, o = { cat:gap ? "rp-gap" : "rp-part", key:gap ? "gap" : "part", q:R.txt, ...mdS(q, { land:"tot" }, level), sig:[q.c, q.V.join(), q.pl, q.N].join(), why:() => `${whyR(R)} Altogether: ${R.B} × ${aR(R.z, R.u)} = ${aR(R.tot, R.u)}.` };
  if(level === "sweet") return FORMQ(Object.assign(o, { q:`${R.txt} ${T.qi(q.i)}` }), [rowZ(R), rowR(R, getL(T, q.i), q.i)]);
  if(level === "mild") return FORMQ(Object.assign(o, { q:`${R.txt} ${gap ? "Find each amount." : `${T.qi(q.i)} ${T.qt}`}` }), gap ? R.V.map((v, i) => rowR(R, getL(T, i), i)) : [rowR(R, getL(T, q.i), q.i), rowT(R)]);
  return FORMQ(Object.assign(o, { q:`${R.txt} ${T.qi(q.i)} ${T.qt}` }), [rowR(R, getL(T, q.i), q.i), rowT(R)]);
}
const rpGap = level => rpKnow(level, true);
/* “1½ times as much”: the ratio first */
function rpFrac(level){
  const q = levR(WB, 3, "spicy", (z, R) => z.kind === "frac"); if(!q) return null; const R = R_(q), T = R.T, V = R.V;
  return FORMQ({ cat:q.pl[0] === "g" ? "rp-gap" : "rp-part", key:"frac", q:`${R.txt} ${T.qi(q.i)}`, ...wbQ(q, { start:"rat", stop:"rat", land:"ans" }), sig:[q.c, V.join(), q.pl, q.N].join(), why:() => `${R.kH} means ${RT(...V)}. ${whyR(R)}` }, [rowPick(`The ratio of ${nmO(T, 0)} to ${nmO(T, 1)}`, [[RT(...V)], [RT(...RV(V)), "That is the other way round. Which one is more?"], [RT(V[0], V[0] + V[1]), "That compares the first one with both together."]]), rowR(R, getL(T, q.i), q.i)]);
}

/* ---------- the total, or the ratio, has to be found first ---------- */
const hidN = t => /angle/i.test(t) ? cap(t) : /sleep|wake/i.test(t) ? `the hours ${lc(t)}` : `the ${lc(t)}`;
function rpHid(level){
  const q = levR(WB, 2, "spicy", z => z.kind === "hid" || z.kind === "per"); if(!q) return null; const R = R_(q), H = R.H, per = q.kind === "per", u = R.u, i = q.i;
  return FORMQ({ cat:"rp-share", key:"hid" + q.kind, q:`${R.txt} ${H.qi(i)}`, ...wbQ(q, { start:"tot0", stop:"tot0", land:"ans" }), sig:[q.h || "per", R.V.join(), R.N].join(), why:() => `${cap(H.yes)} So one box is ${aR(R.N, u)} ÷ ${R.B} = ${aR(R.z, u)}, and ${R.V[i]} × ${aR(R.z, u)} = ${aR(R.am[i], u)}.` },
    [rowF(H.qa.replace(/<\/?b>/g, ""), Fa(R.N, u, H.bad.map(b => [b[0], b[1]]))), rowF(cap(hidN(R.n[i]).replace("the ", "")), Fa(R.am[i], u, [...R.am.map((a, j) => j === i ? null : [a, `That is ${hidN(R.n[j])}.`]), [R.z, "That is one box."], per ? [q.N * R.V[i] / R.B, "The perimeter has two lengths and two widths. Halve it first."] : null]))]);
}
function rpPay(level){
  const q = levR(WB, 2, "spicy", z => z.kind === "pay"); if(!q) return null; const R = R_(q), T = R.T, V = R.V;
  return FORMQ({ cat:"rp-share", key:"pay", q:`${R.txt} How much does each of them get?`, ...wbQ(q, { start:"rat", stop:"rat", land:"ans" }), sig:[q.a, q.b, q.N].join(), why:() => `${RT(q.a, q.b)} is ${RT(...V)}. ${whyR(R)}` }, R.V.map((v, i) => rowA(`${T.n[i]} gets`, R.am[i], "$", [[R.am[1 - i], `That is ${T.n[1 - i]}.`], [q.N / 2, "They didn’t put in the same amount, so it isn’t shared equally."], [[q.a, q.b][i] * q.N / 10, ""], [R.z, "That is one box."]].filter(z => z[1]))));
}
/* make a total that works */
function rpMake(level){
  const V = pick([[2, 3, 5], [1, 2, 4], [3, 4, 5], [2, 5], [3, 7], [4, 5]]), B = sumR(V), lo = Math.min(...V), n = pick([10, 12, 15, 20]), k = Math.floor(n / lo) + 1, sol = B * k;
  return MAKEQ({ cat:"rp-share", key:"make", q:`An amount of money is shared in the ratio ${RT(...V)}. Everyone gets a whole number of dollars, and the <b>smallest</b> share is more than $${n}. Write a total that works.`, sig:V.join() + n, why:() => `There are ${B} boxes, so the total is a multiple of ${B}. The smallest share is ${lo} ${lo === 1 ? "box" : "boxes"}. With $${k} in every box, it is $${lo * k}, and the total is $${sol}.` }, [F(sol, { al:"The total" })], "$ @0@", X => { const t = X[0]; if(!(t > 0)) return { nudge:"Use a number bigger than 0." }; if(t % B) return `$${vs(t)} ÷ ${B} isn’t a whole number of dollars.`; return t / B * lo > n ? true : `Then the smallest share is only $${vs(t / B * lo)}.`; }, [sol]);
}

/* ---------- mixes and changes ---------- */
function rpMore(level){
  const q = levR(WB, 4, level, (z, R) => z.kind === "more" && isInt(R.z)); if(!q) return null; const R = R_(q), { C, V, H, s, o, z, nd, d } = R, W = C.w, dif = H[s] - (V[s] - V[o]), u = C.u;
  return FORMQ({ cat:"rp-mix", key:"more", q:`${R.txt} You keep all of the ${W[s]}. How much ${W[o]} goes with it, and how much more is that?`, ...wbQ(q, { start:"bx", stop:"bx", land:"add" }), sig:[q.c, q.a, q.b, q.x, q.y].join(), why:() => `${aR(H[s], u)} of ${W[s]} is ${bx_(V[s])}, so one box is ${aR(z, u)}. The ${W[o]} needs ${bx_(V[o])}: ${aR(nd, u)}. You have ${aR(H[o], u)}, so you need ${aR(d, u)} more.` },
    [rowA(`${cap(W[o])} needed altogether`, nd, u, [dif > 0 ? [dif, "That keeps the difference the same. A ratio needs the same number of boxes."] : null, [H[s], `Then there would be the same amount of each.`], [z, "That is one box."]]), rowA(`More ${W[o]} to add`, d, u, [[nd, "Take away what you have already."], [nd + H[o], "Take away what you have already."]])]);
}
function rpMost(level){
  const q = levR(WB, 4, "med", (z, R) => z.kind === "most" && isInt(R.z)); if(!q) return null; const R = R_(q), { C, V, H, X, s, o, z, tot, left, us } = R, W = C.w, u = C.u;
  return FORMQ({ cat:"rp-mix", key:"most", q:`${R.txt} You make as much as you can.`, ...wbQ(q, { after:true, land:"left" }), sig:[q.c, q.a, q.b, q.x, q.y].join(), why:() => `The ${W[0]} would fill boxes of ${aR(X[0], u)}, and the ${W[1]} boxes of ${aR(X[1], u)}. The ${W[s]} runs out first, so every box is ${aR(z, u)}: ${R.B} × ${aR(z, u)} = ${aR(tot, u)}. ${aR(left, u)} of ${W[o]} is left.` },
    [rowOrd("Which one runs out first?", [[`the ${W[0]}`, `Work out how much is in one box for each of them. The smaller one runs out first.`], [`the ${W[1]}`, `Work out how much is in one box for each of them. The smaller one runs out first.`]], s), rowA("How much can you make?", tot, u, [[H[0] + H[1], "That uses all of both, and then it isn’t the right ratio."], [R.B * R.zo, `There isn’t enough ${W[s]} for that.`], [us[0], "That is only one of them."], [us[1], "That is only one of them."]])]);
}
/* a table of batches */
function rpTab(level){
  const C = pick([["cordial", "water", "cups", 1], ["cement", "sand", "buckets", 1], ["blue", "yellow", "L", 0], ["oil", "vinegar", "mL", 0]]), V = pick([[1, 4], [2, 3], [1, 5], [2, 5], [3, 4], [1, 3]].filter(v => !C[3] || v[0] < v[1])), B = sumR(V), u = C[2], ml = u === "mL" ? 10 : 1, m = pick([3, 4, 5]), n = until(() => pick([6, 7, 8, 9, 10]), z => z !== m), W = V.map(v => v * ml);
  return FORMQ({ cat:"rp-mix", key:"tab", q:`This is a mix of ${C[0]} and ${C[1]}, ${RT(...V)}. What are A and B?`, pic:tabH([cap(C[0]), cap(C[1]), "Total"].map(t => `${t} (${u})`), [[`<b class="thN">${vs(W[0])}</b>`, W[1], B * ml], [`<b class="thN">${vs(W[0] * m)}</b>`, "A", "&nbsp;"], ["&nbsp;", "&nbsp;", vs(B * ml * n)].map((c, i) => i ? c : "B")].map(r => r.map(c => c === "A" || c === "B" ? `<b class="qmL">${c}</b>` : c)), "rtT"), sig:[V.join(), m, n, C[0]].join(), why:() => `${vs(W[0])} × ${m} = ${vs(W[0] * m)}, so A is ${vs(W[1])} × ${m} = ${vs(W[1] * m)}. In the last row, ${vs(B * ml)} × ${n} = ${vs(B * ml * n)}, so B is ${vs(W[0])} × ${n} = ${vs(W[0] * n)}.` },
    [rowA("A =", W[1] * m, u, [[W[1] + W[0] * m - W[0], "Multiply every number in the row by the same number. Don’t add."], [W[1] * n, "That is for the last row."]]), rowA("B =", W[0] * n, u, [[W[1] * n, `That is the ${C[1]}.`], [B * ml * n - B * ml + W[0], "Multiply every number in the row by the same number. Don’t add."], [B * ml * n / V[0], `Share the total between all ${B} parts.`]])]);
}
function rpJoin(level){
  const q = levR(WB, 4, "med", z => z.kind === "join"); if(!q) return null; const R = R_(q), { V, W, s, w, z, x, e, now } = R;
  return RATQ({ cat:"rp-chg", key:"join", q:`${R.txt} What is ${rTo([w[0], w[1]])} now, in simplest form?`, ...wbQ(q, { start:"box", stop:"box", land:"rat" }), sig:[q.c, V.join(), q.e, q.z].join(), why:() => `One box is ${R.N} ÷ ${R.B} = ${z}, so there were ${R.am[0]} ${w[0]} and ${R.am[1]} ${w[1]}. Now there are ${now[0]} ${w[0]}, so it is ${RT(...now)} = ${RT(...s)}.` }, s, { simp:true, slips:[[[V[0] + x, V[1]], `${x} more ${w[0]} isn’t ${x} more boxes. One box is ${z}.`], [V, `That is the ratio before the ${w[0]} went up.`], [[now[0], R.N + x], `That compares the ${w[0]} with everything.`]].filter(k => !eqR(k[0], s)) });
}
function rpBef(level){
  const q = levR(WB, 4, "spicy", z => z.kind === "bef"); if(!q) return null; const R = R_(q), { V0, W0, V, W, z, x, first, oth, w, e } = R;
  return FORMQ({ cat:"rp-chg", key:"bef", q:`${R.txt} How many of each were there at first?`, ...wbQ(q, { start:"same", stop:"same", land:"fst" }), sig:[q.c, q.a, q.b, q.p, q.q, q.z].join(), why:() => `The ${w[1]} didn’t change, so give them the same number of boxes. That is ${RT(...V)} before and ${RT(...W)} after. The ${x} extra ${w[0]} are ${bx_(e)}, so one box is ${z}. At first there were ${V[0]} × ${z} = ${first} ${w[0]} and ${V[1]} × ${z} = ${oth} ${w[1]}.` },
    [rowF(cw(w[0]) + " at first", Fr_(first, [[first + x, "That is how many there are after."], [x, "That is how many came."], [oth, `That is the ${w[1]}.`]])), rowF(cw(w[1]), Fr_(oth, [[first, `That is the ${w[0]}.`], [first + x, `That is the ${w[0]} after.`]]))]);
}

/* ---------- scales ---------- */
const U5 = { cm:"cm", m:"m", km:"km" };
function rpScale(level){
  if(level === "spicy"){ const q = levR(WB, 5, "spicy", (z, R) => z.kind === "find"); if(!q) return null; const R = R_(q), C = R.C, u = R.u1;
    return FORMQ({ cat:"rp-scl", key:"find", q:`${R.txt} What is the scale of the ${C.d}?`, ...wbQ(q, { start:"one", stop:"one", land:"sc" }), calc:true, sig:[q.c, q.j, q.s, q.m].join(), why:() => `${lenT(R.real, u)} ÷ ${vs(q.m)} = ${R.oT}, so 1 cm goes with ${R.oT}. That is ${aR(q.s, "cm")}, so the scale is ${R.sT}.` }, [rowF(`1 cm on the ${C.d} is`, Fa(R.one, u, [[WBin(R.real, u) * q.m, `1 cm is less than ${vs(q.m)} cm, so divide.`]])), rowF(`The scale is 1 :`, Fr_(q.s, [[R.one, "Both sides of a scale have the same unit. Change it to centimetres."], [q.s / 10, `1 ${u} is ${vs(u === "km" ? 100000 : 100)} cm.`], [q.s * 10, `1 ${u} is ${vs(u === "km" ? 100000 : 100)} cm.`], [q.s / 100, `1 ${u} is ${vs(u === "km" ? 100000 : 100)} cm.`]]))]); }
  const q = levR(WB, 5, level === "medium" ? "med" : level, (z, R) => (z.kind === "out" || z.kind === "in" && level !== "sweet") && !z.md); if(!q) return null; const R = R_(q), C = R.C, out = q.kind === "out", u = out ? R.uR : "cm", ans = out ? WBin(R.real, u) : q.m, ul = { cm:"centimetres", m:"metres", km:"kilometres" }[u];
  const o = { cat:"rp-scl", key:out ? "out" : "in", q:`${R.txt} ${out ? `How long is ${R.o} really, in ${ul}?` : `How long is ${C.md ? "the model" : `it on the ${C.d}`}, in centimetres?`}`, ...wbQ(q, { start:"many", stop:R.u1 === "cm" ? "many" : "unit", help:["many"], land:"far" }), calc:level === "medium", sig:[q.kind, q.c, q.j, q.s, q.m].join(), why:() => `1 cm goes with ${aR(q.s, "cm")}${R.u1 === "cm" ? "" : `, which is ${R.oT}`}. ${out ? `${vs(q.m)} × ${R.oT} = ${lenT(R.real, R.u1)}${R.u1 === R.uR ? "" : ` = ${R.rT}`}.` : `${R.rT} ${R.u1 === R.uR ? "" : `is ${lenT(R.real, R.u1)}, and that `}÷ ${R.oT} = ${vs(q.m)}, so it is ${vs(q.m)} cm.`}` };
  const f = u === "km" ? 100000 : u === "m" ? 100 : 1, F1 = Fa(ans, u, out ? [[q.m * q.s, u === "cm" ? "" : `That is in centimetres. There are ${vs(f)} cm in 1 ${u}.`], [ans * 10, `Check how many centimetres are in 1 ${u}.`], [ans / 10, `Check how many centimetres are in 1 ${u}.`], u === "km" ? [ans * 1000, "That is in metres."] : null] : [[ans * 10, "Check the units again."], [ans / 10, "Check the units again."], [ans * 100, "Check the units again."]]);
  if(level === "medium") return NUMQ(o, [F1]);
  return FORMQ(o, [rowOrd(`What does ${R.sH} mean?`, [[`1 cm on the ${C.d} is ${aR(q.s, "cm")} really`, ""], [`1 cm on the ${C.d} is ${aR(q.s, "m")} really`, "Both sides of a scale have the same unit."]].map((z, i) => [z[0], z[1] || "Both sides of a scale have the same unit."]), 0), rowF(out ? `${cap(R.o)} is really` : C.md ? "The model is" : `On the ${C.d} it is`, F1)]);
}
const WBin = (cm, u) => r6(cm / ({ cm:1, m:100, km:100000 }[u]));

/* ---------- somebody says something that isn’t right ---------- */
const rpMis = misQ("rp-mis", {
  bars:l => { const [a, b, n] = pick([[2, 3, 60], [2, 3, 30], [3, 5, 120], [1, 3, 24]]), B = a + b; return { q:`Mia and Zoe share $${n} in the ratio ${RT(a, b)}. One box is $${n} ÷ ${b} = $${n / b}.`, L:[[`Both of them share it, so there are ${B} boxes`], ["They should multiply", "Then one box would be worth more than the total."], [`They should divide by ${a}`, `Mia isn’t the only one who gets some.`], ["They should divide by 2, because there are two people", "They don’t get the same amount."]], w:`$${n} ÷ ${B} = $${n / B} in one box. Mia gets $${a * n / B} and Zoe gets $${b * n / B}.` }; },
  part:l => { const [a, b, n] = pick([[2, 3, 30], [3, 5, 60], [2, 3, 60], [1, 4, 40]]), B = a + b; return { q:`Mia and Zoe share some money in the ratio ${RT(a, b)}. Zoe gets $${n}. One box is $${n} ÷ ${B} = ${aR(n / B, "$")}.`, L:[[`The $${n} is just Zoe’s, so it goes with ${b} boxes`], [`They should divide by ${a}`, "Those are Mia’s boxes."], ["They should multiply", `Then one box would be worth more than $${n}.`], [`There aren’t ${B} boxes`, `There are, but the $${n} doesn’t go with all of them.`]], w:`$${n} ÷ ${b} = $${n / b} in one box, so Mia gets $${a * n / b}, and there was $${B * n / b} altogether.` }; },
  gap:l => { const [a, b, n] = pick([[2, 5, 36], [3, 5, 40], [1, 4, 60], [2, 5, 60]]), d = b - a; return { q:`The ratio of goats to sheep on a farm is ${RT(a, b)}. There are ${n} more sheep than goats, so one box is ${n} ÷ ${b} = ${vs(n / b)}.`, L:[[`${n} is the difference, so it goes with ${d} boxes`], [`They should divide by ${a + b}`, "That would be for all of the animals."], ["They should add", "You have to share the difference between its boxes."], [`There aren’t ${b} boxes of sheep`, `There are, but ${n} isn’t all of the sheep.`]], w:`${b} − ${a} = ${d}, and ${n} ÷ ${d} = ${n / d} in one box. So there are ${a * n / d} goats and ${b * n / d} sheep.` }; },
  mix:l => { const [a, b, k] = pick([[2, 3, 4], [1, 4, 3], [2, 5, 3], [3, 4, 4]]), x = a * k, y = b * k, w = x + b - a; return { q:`The mix is ${RT(a, b)}, blue to yellow. I have ${x} L of blue, so I need ${w} L of yellow, because it is ${b - a} more.`, L:[["A ratio isn’t about how many more"], ["They need less yellow than blue", `In ${RT(a, b)} there is more yellow.`], ["They need the same amount of each", "Then it would be 1 : 1."], ["They can’t work it out without the total", "One of the amounts is enough."]], w:`${x} L is ${bx_(a)}, so one box is ${k} L. The yellow is ${b} × ${k} = ${y} L.` }; },
  scl:l => { const [s, m] = pick([[100, 6], [200, 8], [500, 4]]), r = s * m / 100; return { q:`The scale is ${RT(1, s)} and the room is ${m} cm long on the plan, so it is really ${vs(s * m)} m long.`, L:[["Both sides of a scale have the same unit, so that is centimetres"], ["They should divide", "The real room is longer than the drawing."], ["They should add", "The real room is a number of <b>times</b> as long."], ["You can’t tell without the width", "The length on the plan is enough."]], w:`${m} × ${s} = ${vs(s * m)} <b>cm</b>, which is ${vs(r)} m.` }; },
  eq:l => { const [a, b, n] = pick([[2, 3, 60], [1, 4, 100], [3, 5, 80]]), B = a + b, W = b > a + 1 ? [a + 1, b - 1] : [a - 1, b + 1], z = n / B; return { q:`Share $${n} in the ratio ${RT(a, b)}. I got $${W[0] * z} and $${W[1] * z}, and that adds up to $${n}, so it is right.`, L:[["It adds up, but the ratio is wrong"], ["It doesn’t add up", `$${W[0] * z} + $${W[1] * z} = $${n}.`], ["The bigger share should come first", "The order is right."], ["You can’t check it", "You can: check the total and the ratio."]], w:`$${W[0] * z} : $${W[1] * z} is ${RT(...simR(W))}. One box is $${n} ÷ ${B} = $${z}, so the shares are $${a * z} and $${b * z}.` }; },
  add:l => ({ q:`The ratio of juniors to seniors in a club is ${RT(2, 3)}. Then 5 juniors and 5 seniors join, so it is still ${RT(2, 3)}.`, L:[["The same number of each only keeps the ratio when it was 1 : 1"], ["The ratio can’t change", "It changes whenever the two numbers aren’t multiplied by the same number."], ["More juniors joined", "The same number of each joined."], ["There are fewer seniors now", "5 more seniors joined."]], w:`With 20 juniors and 30 seniors it was ${RT(2, 3)}. With 25 and 35 it is ${RT(5, 7)}.` })
}, { sweet:["bars", "part"], mild:["bars", "part", "gap", "eq"], medium:["gap", "mix", "scl", "eq"], spicy:["add", "gap", "mix", "scl"] });
