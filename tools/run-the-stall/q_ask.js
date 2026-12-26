/* =====================================================================
   RUN THE STALL: the questions. Each is made from the student's own stall and their own results.
     askOf(id, D) → { id, skill, kind, q, ans, tol, unit, slips:[[value, words]], why }      kind: "num" a number, "money", "chance" (fraction, decimal or percentage), "mc"
     id: r what the test goes say · a, b the chances · c what a go costs · p the profit · l luck or a good price
   D is one day: { L level, d 0 to 2, P its plan, s the stall, F, T the 100 test goes, ten the first ten, friend, price, today, many }
   ===================================================================== */
const SKILLS = {
  "rs-results":"Use results to predict", "rs-share":"Both: a share of a share", "rs-remember":"Kept, not put back: the second chance changes", "rs-groups":"Put the groups together",
  "rs-none":"At least one: who is left?", "rs-design":"Build a stall to fit a rule", "rs-cost":"What a go costs on average", "rs-profit":"Predict the profit", "rs-luck":"Is it luck or the price?", "rs-better":"Find a better price"
};
const NBSP = "\u00a0", nw = s => `<span class="nw">${s}</span>`, B = s => `<b>${s}</b>`;
const pctOf = v => { const x = v * 100; return (isWhole(x * 100) ? vs(Math.round(x * 100) / 100, 2) : vs(Math.round(x * 10) / 10, 1)) + "%"; }, isWhole = v => Math.abs(v - Math.round(v)) < 1e-9;
const eqOr = v => isWhole(v * 10000) ? "=" : "≈";
const M = v => money(Math.round(v * 100) / 100);
/* what a branch says: throws in tenths, counters and parts as they are counted, never cancelled */
function rawOf(s){
  if(s.kind === "throw") return { p1:[s.p[0], 10], y:[s.p[1], 10], n:[s.p[1], 10] };
  if(s.kind === "bag"){ const T = s.g + s.w; return s.keep ? { p1:[s.g, T], y:[s.g - 1, T - 1], n:[s.g, T - 1] } : { p1:[s.g, T], y:[s.g, T], n:[s.g, T] }; }
  if(s.kind === "spin3") return { p1:[s.a.g, s.a.n], y:[s.a.g, s.a.n], n:[s.a.g, s.a.n] };
  return { p1:[s.a.g, s.a.n], y:[s.b.g, s.b.n], n:[s.b.g, s.b.n] };
}
const noOf = a => [a[1] - a[0], a[1]];
/* a branch in words: Sweet "4 in 10", a throw as a percentage, anything else as a fraction */
const brT = (s, a, L) => L === "sweet" ? `${a[0]} in ${a[1]}` : s.kind === "throw" ? a[0] * 10 + "%" : a;
const brH = (s, a, L) => { const t = brT(s, a, L); return Array.isArray(t) ? FR(a[0], a[1]) : nw(t); };
const YN = s => s.kind === "throw" ? ["in", "out"] : ["green", "white"];
const endName = (s, e) => { const w = YN(s), a = w[e[0] === "Y" ? 0 : 1], b = w[e[1] === "Y" ? 0 : 1]; return s.kind === "throw" && a === b ? "both " + a : a + ", " + b; };
const chanceW = q => { const v = q.v; return isWhole(v * 10000) ? pctOf(v) : `${FR(q.n, q.d)} (${pctOf(v)})`; };
const PLAYW = { throw:"throw", bag:"take", spin:"spin" };

/* a number of people is whole: 28.5 → "28.5, so 28 or 29" */
const whole = x => isWhole(x) ? vs(x) : isWhole(x * 2) ? `${vs(x, 1)}, so ${Math.floor(x)} or ${Math.ceil(x)} people` : `${vs(x, 1)}, so about ${Math.round(x)} people`;
function askR(D){
  const s = D.s, w = winT(s, D.T), sk = "rs-results", w100 = `In your 100 test goes, ${B(w)} won${s.small ? " the big prize" : ""}.`;
  const pre = N => ({ id:"r", skill:sk, kind:"num", unit:"people", q:`${w100} If ${B(N)} people play, about how many will win?`, ans:w * N / 100, tol:isWhole(w * N / 100) ? .01 : .51,
    slips:[[w, `That is how many won in 100 goes. This time ${N} people play.`], [N - w * N / 100, "Those are the people who don’t win."], [w + N - 100, N === 50 ? "Work with shares: 50 is half of 100." : `Work with shares, not extra people: ${N} is ${vs(N / 100)} times 100.`]],
    why:N === 50 ? `${w} in every 100 won. 50 people is half of 100, so about half of ${w}: ${whole(w / 2)}.` : `${w} in every 100 won. ${N} people is ${vs(N / 100)} × 100, so about ${vs(N / 100)} × ${w} = ${whole(w * N / 100)}.` });
  if(D.d === 1){
    if(D.L === "sweet"){
      const t = D.ten; return { id:"r", skill:sk, kind:"mc", q:`In your first 10 goes, ${B(t)} won. In all 100 goes, ${B(w)} won. Which should you plan with?`,
        opts:[["a", `All 100 goes: about ${w} in every 100 win.`], ["b", `The first 10 goes: about ${t} in every 10 win.`], ["c", "Either one. Results are just luck."]], ok:"a",
        slips:[["b", "Ten goes is not many. A bit of luck changes them a lot."], ["c", "Any one go is luck, but many goes together settle down."]], why:"More goes give a better guide. Ten goes can be a long way out by luck." };
    }
    const f = D.friend, pool = (w + f.w) / (100 + f.n), mean = (w / 100 + f.w / f.n) / 2;
    return { id:"r", skill:sk, kind:"mc", q:`You did 100 goes and ${B(w)} won. A friend did ${f.n} goes and ${B(f.w)} won. Which is the best estimate of the chance of a win?`,
      opts:[["a", `${pctOf(f.w / f.n)}: use the friend’s results`], ["b", `${pctOf(mean)}: halfway between the two percentages`], ["c", `${pctOf(pool)}: ${w + f.w} wins in ${100 + f.n} goes`]], ok:"c",
      slips:[["a", `The friend did only ${f.n} goes, so luck matters more in them.`], ["b", `That counts the friend’s ${f.n} goes as much as your 100.`]], why:`Put all the goes together: ${w} + ${f.w} = ${w + f.w} wins in ${100 + f.n} goes. Every go counts the same.` };
  }
  if(D.L === "spicy" && D.d === 0){
    const K = 12, a = K / w * 100; return { id:"r", skill:sk, kind:"num", unit:"goes", q:`${w100} You have ${B(K)} big prizes. About how many goes until they are all gone?`, ans:a, tol:Math.max(1, a * .02),
      slips:[[K * w / 100, `That is how many prizes ${K} people would win. You need the number of goes that gives ${K} wins.`], [K * w, `${w} in every 100 win. How many hundreds of goes make ${K} wins?`]], why:`100 goes ÷ ${w} wins is about ${vs(Math.round(1e4 / w) / 100, 2)} goes for each win. ${K} × ${vs(Math.round(1e4 / w) / 100, 2)} = ${vs(K * Math.round(1e4 / w) / 100, 2)}, so about ${Math.round(a)} goes.` };
  }
  return pre({ sweet:[200, 0, 50], mild:[300, 0, 50], medium:[350, 0, 60], spicy:[0, 0, 350] }[D.L][D.d]);
}

/* ---------------- the chances: a comes first, b is the one the day is about ---------------- */
function askA(D){
  const s = D.s, L = D.L, r = rawOf(s), E = ends(s), z = stagesOf(s), C = crowdOf(s), W = YN(s);
  if(s.kind === "throw"){
    const p1 = z.p1.v, p2 = z.y.v, m = (LINES.find(x => x.p === s.p[0]) || {}).m;
    if(L === "sweet") return { id:"a", skill:"rs-share", kind:"num", unit:"people", q:`Send 100 people to your stall. From the ${m} m line, ${B(s.p[0] + " in every 10")} throws go in. How many of the 100 get the ${B("first")} ball in?`, ans:p1 * 100, tol:.01,
      slips:[[s.p[0], `That is ${s.p[0]} in every 10. There are ten 10s in 100.`], [100 - p1 * 100, "Those are the people who miss."]], why:`${s.p[0]} in every 10 is ${s.p[0]} × 10 = ${p1 * 100} in every 100.` };
    if(L === "mild") return { id:"a", skill:"rs-share", kind:"chance", q:`What is the chance that someone gets the first ball ${B("in")} and then ${B("misses")}?`, ans:E.YN,
      slips:[[qn(z.y), `${pctOf(1 - p2)} is the chance of a miss on one throw. Only ${pctOf(p1)} of the people get the first one in.`], [E.YY, "That is both in."], [qp(z.p1, qn(z.y)), "Adding doesn’t work here. The second throw is a share of the people who got the first one in."]],
      why:`${pctOf(p1)} get the first one in, and ${pctOf(1 - p2)} ${B("of those")} miss the second: ${vs(p1)} × ${vs(1 - p2)} = ${vs(E.YN.v, 4)}, which is ${pctOf(E.YN.v)}. A share of a share.` };
    if(L === "medium") return { id:"a", skill:"rs-groups", kind:"chance", q:`So close! What is the chance that someone gets ${B("exactly one")} ball in?`, ans:chanceOne(s),
      slips:[[E.YN, "That is in, then out. What about out, then in?"], [E.NY, "That is out, then in. What about in, then out?"], [qp(z.p1, z.y), "Adding the two chances counts the people who got both in, twice."], [E.YY, "That is both in."], [qn(E.NN), "That also counts the people who got both in."]],
      why:`In, then out: ${vs(p1)} × ${vs(1 - p2)} = ${vs(E.YN.v, 4)}. Out, then in: ${vs(1 - p1)} × ${vs(p2)} = ${vs(E.NY.v, 4)}. Put the groups together: ${vs(chanceOne(s).v, 4)}, which is ${pctOf(chanceOne(s).v)}.` };
    return { id:"a", skill:"rs-share", kind:"chance", q:`Both balls in wins the big prize. What is the chance?`, ans:E.YY,
      slips:[[qp(z.p1, z.y), "Adding doesn’t work here: only the people with the first one in can get both."], [chanceOne(s), "That is exactly one in."]], why:`${pctOf(p2)} of the ${pctOf(p1)}: ${vs(p1)} × ${vs(p2)} = ${vs(E.YY.v, 4)}, which is ${pctOf(E.YY.v)}.` };
  }
  if(s.kind === "bag"){
    const T = s.g + s.w;
    if(L === "sweet") return { id:"a", skill:"rs-share", kind:"num", unit:"people", q:`${B(s.g + " of the " + T)} counters are green. Send 100 people to your stall. How many take a green one ${B("first")}?`, ans:z.p1.v * C, tol:.01,
      slips:[[s.g, `That is ${s.g} in every ${T} people. There are ${100 / T} lots of ${T} in 100.`], [C - z.p1.v * C, "Those are the people who take a white one."]], why:`${s.g} in every ${T} is ${s.g} × ${100 / T} = ${z.p1.v * C} in every 100.` };
    return { id:"a", skill:"rs-remember", kind:"chance", q:`Someone takes a green counter first and ${B("keeps it")}. What is the chance that their second counter is green too?`, ans:z.y,
      slips:[[z.p1, `That was the chance for the first counter. One green counter is not in the bag now.`], [rat(s.g - 1, T), `There is one counter fewer in the bag as well: ${T - 1}, not ${T}.`], [rat(s.g, T - 1), "The one they kept was green, so there is one green fewer too."]],
      why:`${s.g - 1} green ${s.g === 2 ? "one is" : "ones are"} left in ${T - 1} counters: ${FR(s.g - 1, T - 1)}. The bag remembers.` };
  }
  if(s.kind === "spin3"){
    const q = qn(z.p1); return { id:"a", skill:"rs-none", kind:"chance", q:`Who is left? What is the chance of ${B("no green")} in three spins?`, ans:E.none,
      slips:[[q, "That is no green on one spin."], [qx(q, q), "That is two spins. There are three."], [rat(3 * q.n, q.d), "Multiply: each spin only looks at the people with no win yet."], [E.any, "That is at least one green."]],
      why:`${FR(q.n, q.d)} get white each time, so ${FR(q.n, q.d)} × ${FR(q.n, q.d)} × ${FR(q.n, q.d)} = ${FR(E.none.n, E.none.d)}, about ${pctOf(E.none.v)}.` };
  }
  const n1 = noOf(r.p1), n2 = noOf(r.y);
  if(L === "sweet"){ const k = E.NN.v * C, f = C * (1 - z.p1.v); return { id:"a", skill:"rs-none", kind:"num", unit:"people", q:`${B(f)} of the 100 people get white on spinner 1. They get a second chance. How many of those ${f} get white on spinner 2 ${B("as well")}?`, ans:k, tol:.01,
    slips:[[f - k, "Those are the ones who get green the second time."], [f, `${n2[0]} in every ${n2[1]} of them get white again, not all of them.`], [n2[0] / n2[1] * 100, `Only ${f} people spin again, not 100.`]], why:`${n2[0]} in every ${n2[1]} parts are white, and ${n2[0]} in every ${n2[1]} of ${f} people is ${k}.` }; }
  return { id:"a", skill:"rs-none", kind:"chance", q:`Who is left? What is the chance that someone gets ${B("no green")} at all?`, ans:E.NN,
    slips:[[qn(z.p1), "That is no green on spinner 1. They still have another spin."], [qn(z.y), "That is no green on spinner 2 only."], [qp(qn(z.p1), qn(z.y)), "Adding doesn’t work here: only the people with white the first time can have no green at all."], [chance(s), "That is at least one green."]],
    why:`White, then white: ${FR(...n1)} × ${FR(...n2)} ${eqOr(E.NN.v)} ${pctOf(E.NN.v)}. A share of a share.` };
}
function askB(D){
  const s = D.s, L = D.L, r = rawOf(s), E = ends(s), z = stagesOf(s), C = crowdOf(s), c = chance(s);
  if(s.kind === "throw"){
    const p1 = z.p1.v, p2 = z.y.v, f = p1 * 100;
    if(L === "sweet") return { id:"b", skill:"rs-share", kind:"num", unit:"people", q:`How many of those ${B(f)} get the ${B("second")} ball in as well?`, ans:E.YY.v * 100, tol:.01,
      slips:[[f, `Not all of them. ${s.p[1]} in every 10 of the ${f} do.`], [p2 * 100, `Only ${f} people are left to throw for two, not 100.`], [f - E.YY.v * 100, "Those are the ones who miss the second time."], [p1 * 100 + p2 * 100, "Both is fewer people than one, not more."]],
      why:`${s.p[1]} in every 10 of ${f}: ${f / 10} × ${s.p[1]} = ${E.YY.v * 100}. A share of a share.` };
    if(L === "spicy") return { id:"b", skill:"rs-groups", kind:"chance", q:`Exactly one ball in wins the ${M(s.small)} prize. What is the chance?`, ans:chanceOne(s),
      slips:[[E.YN, "That is in, then out. What about out, then in?"], [E.NY, "That is out, then in. What about in, then out?"], [qn(E.NN), "That is at least one in. The people with both get the big prize."], [qp(z.p1, z.y), "Adding the two chances counts the people who got both in, twice."]],
      why:`In, then out: ${vs(E.YN.v, 4)}. Out, then in: ${vs(E.NY.v, 4)}. Put the groups together: ${pctOf(chanceOne(s).v)}.` };
    return { id:"b", skill:"rs-share", kind:"chance", q:`What is the chance of getting ${B("both")} balls in?`, ans:E.YY,
      slips:[[qp(z.p1, z.y), "Adding doesn’t work here. Both is harder than one, so the chance must be smaller."], [z.p1, "That is just the first ball."], [chanceOne(s), "That is exactly one in."], [rat(z.p1.n * z.y.d + z.y.n * z.p1.d, 2 * z.p1.d * z.y.d), "Both is harder than one, so the chance must be smaller than either."]],
      why:`${pctOf(p2)} of the ${pctOf(p1)}: ${vs(p1)} × ${vs(p2)} = ${vs(E.YY.v, 4)}, which is ${pctOf(E.YY.v)}. A share of a share.` };
  }
  if(s.kind === "bag"){
    const T = s.g + s.w, back = qx(z.p1, z.p1);
    if(L === "sweet"){ const f = z.p1.v * C; return { id:"b", skill:"rs-remember", kind:"num", unit:"people", q:`Each of those ${B(f)} people ${B("keeps")} the green counter. How many of them take green again?`, ans:E.YY.v * C, tol:.01,
      slips:[[back.v * C, `That uses ${s.g} in ${T} again. One green counter is not in the bag now, so it is ${s.g - 1} in ${T - 1}.`], [f - E.YY.v * C, "Those are the ones who take white."], [f, "Not all of them. Look at what is left in the bag."]],
      why:`${s.g - 1} of the ${T - 1} counters left are green. ${s.g - 1} in every ${T - 1} of ${f} is ${E.YY.v * C}. The bag remembers.` }; }
    if(L === "spicy") return { id:"b", skill:"rs-remember", kind:"chance", q:`Somebody asks: what if people ${B("put the first counter back")}? What would the chance of two greens be then?`, ans:back,
      slips:[[E.YY, "That is the chance when the first one is kept."], [z.p1, "That is one green counter. They take two."], [rat(2 * s.g, T), "Multiply: it is a share of a share."]],
      why:`The bag is the same both times: ${FR(s.g, T)} × ${FR(s.g, T)} = ${FR(back.n, back.d)}, ${isWhole(back.v * 10000) ? "" : "about "}${pctOf(back.v)}. That is more than ${pctOf(E.YY.v)}, so more people would win.` };
    if(s.win === "match"){ const m = qp(E.YY, E.NN); return { id:"b", skill:"rs-groups", kind:"chance", q:`Two counters that ${B("match")} win. What is the chance?`, ans:m,
      slips:[[E.YY, "That is two greens. Two whites match as well."], [E.NN, "That is two whites. Two greens match as well."], [qp(qx(z.p1, z.p1), qx(qn(z.p1), qn(z.p1))), "That is the chance if the first one goes back in the bag."], [qn(m), "That is the chance that they don’t match."]],
      why:`Green, green: ${FR(...r.p1)} × ${s.g > 1 ? FR(...r.y) : 0}. White, white: ${FR(...noOf(r.p1))} × ${s.w > 1 ? FR(...noOf(r.n)) : 0}. Put the groups together: ${FR(m.n, m.d)}, ${isWhole(m.v * 10000) ? "" : "about "}${pctOf(m.v)}.` }; }
    return { id:"b", skill:"rs-share", kind:"chance", q:`What is the chance of ${B("two greens")}?`, ans:E.YY,
      slips:[[back, "That is the chance if the first one goes back in the bag."], [z.y, "That is only the people who already have one green."], [z.p1, "That is just the first counter."], [qp(z.p1, z.y), "Adding doesn’t work here. Two greens is harder than one, so the chance must be smaller."]],
      why:`${FR(...r.p1)} × ${FR(...r.y)} = ${FR(E.YY.n, E.YY.d)} = ${pctOf(E.YY.v)}. A share of a share.` };
  }
  if(L === "sweet"){ const k = E.NN.v * C, y1 = z.p1.v * C, y2 = z.y.v * C; return { id:"b", skill:"rs-none", kind:"num", unit:"people", q:`${B("At least one green")} wins. ${k} of the 100 people have no green. How many win?`, ans:C - k, tol:.01,
    slips:[[k, "Those are the people who don’t win."], [y1 + y2, `Some people get green on both, and that counts them twice.`], [E.YY.v * C, "That is green on both. One green is enough."], [y1, "That is green on spinner 1 only. The second spinner helps too."]], why:`Take the people with no win from everyone: 100 − ${k} = ${C - k}.` }; }
  const none = s.kind === "spin3" ? E.none : E.NN, add = s.kind === "spin3" ? rat(3 * z.p1.n, z.p1.d) : qp(z.p1, z.y);
  return { id:"b", skill:"rs-none", kind:"chance", q:`So what is the chance of ${B("at least one")} green?`, ans:c,
    slips:[[none, "That is the chance of no win."], [add, "Adding counts the people with more than one green too many times."]].concat(s.kind === "spin3" ? [] : [[E.YY, "That is green on both. One green is enough."], [chanceOne(s), "That is exactly one green. Two greens win as well."]]),
    why:`Everyone except the people with no green: 1 − ${FR(none.n, none.d)} = ${FR(c.n, c.d)}, ${isWhole(c.v * 10000) ? "" : "about "}${pctOf(c.v)}.` };
}

/* ---------------- the money ---------------- */
function askC(D){
  const s = D.s, L = D.L, c = chance(s).v, w = goCost(s), k = Math.round(c * 100);
  if(L === "sweet") return { id:"c", skill:"rs-cost", kind:"money", q:`${B(k)} of the 100 people win a ${B(M(s.prize))} prize. What do the prizes cost altogether?`, ans:k * s.prize, tol:.01,
    slips:[[100 * s.prize, "Not everyone wins a prize."], [k + s.prize, "Each winner gets one prize, so multiply."]], why:`${k} × ${M(s.prize)} = ${M(k * s.prize)} for 100 goes. Shared over 100 goes, that is ${M(w)} a go.` };
  if(L === "spicy" && D.P.tg){ const g = D.P.cost; return { id:"c", skill:"rs-cost", kind:"money", q:`You want a go to cost you ${B(M(g))} in prizes, on average. What should the prize be worth?`, ans:s.prize, tol:.01,
    slips:[[g * c, `If the prize was ${M(g)}, a go would cost less than that, because most people don’t win.`], [g, "Only some of the people win, so the prize can be worth more than that."], [g / (1 - c), "That uses the chance of not winning."]], why:`${FR(D.P.tg[0], D.P.tg[1])} of the prize is ${M(g)}, so the prize is ${M(g)} ÷ ${FR(D.P.tg[0], D.P.tg[1])} = ${M(s.prize)}.` }; }
  if(s.small){ const o = chanceOne(s).v; return { id:"c", skill:"rs-cost", kind:"money", q:`${B(pctOf(c))} win ${M(s.prize)} and ${B(pctOf(o))} win ${M(s.small)}. On average, what does one go cost you in prizes?`, ans:w, tol:.006,
    slips:[[c * s.prize, "That is the big prizes. Now add the small ones."], [o * s.small, "That is the small prizes. Now add the big ones."], [w * 100, "That is for 100 goes. Share it over the 100."], [(c + o) * (s.prize + s.small), "Work out each prize with its own chance, then add."]],
    why:`${vs(c, 4)} × ${M(s.prize)} = ${M(c * s.prize)} and ${vs(o, 4)} × ${M(s.small)} = ${M(o * s.small)}. Together: ${M(w)} a go.` }; }
  const ex = isWhole(w * 100), q = chance(s); return { id:"c", skill:"rs-cost", kind:"money", q:`The chance of a win is ${B(isWhole(q.v * 10000) ? pctOf(q.v) : nw(q.n + "/" + q.d))} and the prize costs you ${B(M(s.prize))}. On average, what does one go cost you in prizes?${ex ? "" : " Round to the nearest cent."}`, ans:w, tol:ex ? .006 : .06,
    slips:[[s.prize, "That is what one winner costs you. Not every go wins a prize."], [w * 100, "That is for 100 goes. Share it over the 100."], [c * 100, "That is how many win in 100 goes. What do their prizes cost?"], [(1 - c) * s.prize, "That uses the chance of not winning."]],
    why:isWhole(c * 100) ? `In 100 goes, about ${vs(c * 100)} win ${M(s.prize)}: ${M(c * 100 * s.prize)}. Shared over 100 goes, that is ${M(w)} a go.` : `On average each go wins ${FR(q.n, q.d)} of a prize: ${FR(q.n, q.d)} × ${M(s.prize)} is ${ex ? "" : "about "}${M(w)}.` };
}
/* what each go leaves, as the page writes it (to the cent) */
const leaves = D => dayLeft(D.s, D.price);
function askP(D){
  const w = goCost(D.s), g = leaves(D), pr = M(D.price);
  if(D.L === "spicy" && D.d !== 1){ const G0 = D.d ? 100 : 150, a = Math.ceil(G0 / g - 1e-9); return { id:"p", skill:"rs-profit", kind:"num", unit:"goes", q:`At ${B(pr)} a go, how many goes would you need before you expect ${B(M(G0))} to be left for the school?`, ans:a, tol:Math.max(.3, a * .015), lo:a - .999,
    slips:[[G0 / D.price, "That counts all the takings. Some of it pays for the prizes."], [G0 / w, "Divide by what each go leaves, not by what it costs."]], why:`Each go leaves ${pr} − ${M(w)} = ${M(g)}. ${M(G0)} ÷ ${M(g)} = ${vs(G0 / g, 1)}, so about ${a} goes.` }; }
  const n = { sweet:50, mild:60, medium:80, spicy:75 }[D.L], a = n * (D.price - w);
  return { id:"p", skill:"rs-profit", kind:"money", q:`Say ${B(n)} people play at ${B(pr)} a go. About how much is left for the school after the prizes?`, ans:a, tol:Math.max(1, Math.abs(a) * .012, n * .0051),
    slips:[[n * D.price, "That is the takings. Take out what the prizes cost."], [n * w, "That is what the prizes cost. How much is left?"], [g, `That is one go. ${n} people play.`]], why:`Each go leaves ${pr} − ${M(w)} = ${M(g)}. ${n} × ${M(g)} = ${M(Math.round(n * g * 100) / 100)}.` };
}
function askL(D){
  const t = D.today.profit, m = D.many, avg = Math.round(m.avg), P = M(D.price);
  if(D.d === 0){ const k = t < m.lo ? "a" : t > m.hi ? "c" : "b"; return { id:"l", skill:"rs-luck", kind:"mc", q:`Today the stall ${t < 0 ? "lost" : "made"} ${B(M(Math.abs(t)))}. What does the picture say about today?`,
    opts:[["a", "An unlucky day: most days make more."], ["b", "An ordinary day: it is where most days land."], ["c", "A lucky day: most days make less."]], ok:k,
    slips:[["a", `Find ${M(t)} on the picture. ${k === "b" ? "It is inside the band where 8 days in 10 land." : "It is past the right-hand end of the band."}`], ["b", `Find ${M(t)} on the picture. It is outside the band where 8 days in 10 land.`], ["c", `Find ${M(t)} on the picture. ${k === "b" ? "It is inside the band where 8 days in 10 land." : "It is before the left-hand end of the band."}`]],
    why:`${M(t)} is ${k === "b" ? "inside" : k === "a" ? "below" : "above"} the band where 8 days in 10 land. Judge the price by the average (${M(avg)}), not by one day.` }; }
  if(D.d === 1){ const up = t >= avg; return { id:"l", skill:"rs-luck", kind:"mc", q:`Today the stall ${t < 0 ? "lost" : "made"} ${B(M(Math.abs(t)))}. If you keep the price at ${P}, what is the best prediction for tomorrow?`,
    opts:[["a", `About ${M(avg)}, the average day`], ["b", `${t < 0 ? `Lose about ${M(-t)}` : `About ${M(t)}`}, the same as today`], ["c", up ? `Less than usual, because today was good` : `More than usual, because you are due a good day`]], ok:"a",
    slips:[["b", "One day has luck in it. A thousand days are a better guide."], ["c", "Tomorrow doesn’t know what happened today."]], why:`Tomorrow doesn’t remember today. The best guide is what happens on average: ${M(avg)}.` }; }
  return { id:"l", skill:"rs-luck", kind:"mc", q:`Tomorrow you try a new price, and the stall makes ${B("$20 more")} than today. Does that prove the new price is better?`,
    opts:[["a", "Yes. It made more money."], ["b", "No. One day can be lucky, so compare many days of each price."], ["c", "No. The price makes no difference, it is all luck."]], ok:"b",
    slips:[["a", "Look at how much the 1,000 days change from day to day, with the same price every day."], ["c", "One day is mostly luck, but over many days the price decides."]], why:"Days with the same price are already very different from each other. Compare 1,000 days of each." };
}
const ASK = { r:askR, a:askA, b:askB, c:askC, p:askP, l:askL };
function askOf(id, D){ const q = ASK[id](D); q.slips = (q.slips || []).filter(x => x && !same(q, x[0], q.ans)); return q; }
const valOf = a => a && typeof a === "object" ? a.v : a;
function same(q, a, b){ if(q.kind === "mc") return a === (q.ok || b); const x = valOf(a), y = valOf(b); return Math.abs(x - y) < (q.kind === "chance" ? .0006 : .006); }

/* ---------------- reading what was typed ----------------  → { v, form, read } or { err } */
function readAns(q, raw){
  let t = String(raw || "").trim().toLowerCase().replace(/[\u2212\u2013]/g, "-").replace(/,/g, "").replace(/\s+/g, " ");
  if(!t) return { err:"Type your answer first." };
  if(q.kind === "chance"){
    let m = t.match(/^(\d+) ?(?:\/|out of|in every|in|of) ?(\d+)$/);
    if(m){ if(+m[2] === 0) return { err:"The bottom number can’t be 0." }; const v = m[1] / m[2]; return v > 1 ? { err:"A chance can’t be more than 1." } : { v, form:"f", n:+m[1], d:+m[2] }; }
    m = t.match(/^(\d*\.?\d+|\d+\.) ?(%|percent|per cent)?$/); if(!m) return { err:"Type a fraction like 3/10, a decimal like 0.3 or a percentage like 30%." };
    let v = +m[1]; if(m[2] || v > 1){ if(v > 100) return { err:"A chance can’t be more than 100%." }; return { v:v / 100, form:"p", read:m[2] ? "" : vs(v, 4) + "%" }; } return { v, form:"d" };
  }
  t = t.replace(/^\$ ?/, "").replace(/^-\$ ?/, "-").replace(/ ?(people|goes|dollars|each|a go)$/, "");
  if(!/^-?(\d+\.?\d*|\.\d+)$/.test(t)) return { err:q.kind === "money" ? "Type the dollars as a number, like 3.20." : "Type a number." };
  return { v:+t };
}
/* → { ok } or { ok:false, say } */
function markAns(q, a){
  if(q.kind === "mc"){ if(a === q.ok) return { ok:true }; const s = q.slips.find(x => x[0] === a); return { ok:false, say:s ? s[1] : "" }; }
  const y = valOf(q.ans), tol = q.kind === "chance" ? (isWhole(y * 1000) ? .0006 : .0051) : q.tol;
  if(Math.abs(a.v - y) <= tol + 1e-9 || q.lo != null && a.v >= q.lo && a.v <= y + tol) return { ok:true, near:Math.abs(a.v - y) > .0001 };
  let best = null; q.slips.forEach(x => { const d = Math.min(Math.abs(a.v - valOf(x[0])), a.read ? Math.abs(a.v * 100 - valOf(x[0])) : 9), t = q.kind === "chance" ? .0051 : Math.max(.011, q.kind === "money" ? .011 : .011); if(d <= t && (!best || d < best.d)) best = { d, say:x[1] }; });
  return { ok:false, say:best ? best.say : "", over:a.v > y };
}
const ansT = q => q.kind === "mc" ? "" : q.kind === "chance" ? (isWhole(q.ans.v * 10000) ? pctOf(q.ans.v) : `${FR(q.ans.n, q.ans.d)} (about ${pctOf(q.ans.v)})`) : q.kind === "money" ? M(q.ans) : `${isWhole(q.ans) ? "" : "about "}${vs(Math.round(q.ans))} ${q.unit || ""}`;
