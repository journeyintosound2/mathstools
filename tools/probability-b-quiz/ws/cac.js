  /* =====================================================================
     CONDITIONS AND CLAIMS (tools/probability-b-quiz/ws/cac.js): the
     sections and their questions. Given = only these count now; the same
     two things the other way round; what a clue changes; and claims, with
     the reason written as a sentence. Every claim is made up, and none of
     them is here unless its verdict can’t be argued with.
     ===================================================================== */
  const NOTG = { A:"a", a:"A", B:"b", b:"B" }, hats = R => R.A.lab + R.B.lab;
  /* ---------- A: who is still in? ---------- */
  function wStill(level, i, o, used){
    const li = li_(level); if(i % 3 === 2) return PQ1(used, [gvWho], level, "A", { full:true });
    const z = uq(used, () => { const R = crw(level), g = pick(li ? ["A", "B", "a", "b"] : ["A", "B"]); return { R, g }; }, y => "A" + y.g + hats(y.R)), { R, g } = z, T = GRP[g], tab = i % 2 === 1, G = tab ? tabPk(tabR(R, null, { noTot:true })) : vennPk(vnR(R)), sol = tab ? G.C.map((c, k) => T.includes(cOf(c.i, c.j)) ? k : -1).filter(k => k >= 0) : T, x = /[Aa]/.test(g) ? half() ? "B" : "b" : half() ? "A" : "a", k = hitN(R, g, x);
    return DRQ("si" + g + hats(R) + R.N, { ask:`One ${R.one} was picked in secret. All you know is that they <b>${R.say[g]}</b>. Shade everyone who is <b>still in</b>.`, steps:(L, key) => pkP({ G, sol }, key) + NBL("How many are still in?", R.V[g], key) + (li ? NBL(`Of those, how many ${R.say[x]}?`, k, key) : ""), why:`Only the ${R.V[g]} who ${R.say[g]} count now: ${NW(T.map(c => R.n[c]).join(" + "))} = ${R.V[g]}.` });
  }
  /* ---------- B: a chance when we know something ---------- */
  function wGiven(level, i, o, used){
    const li = li_(level); if(li && i % 4 === 3) return PQ1(used, [gvNum], level, "B");
    const z = uq(used, () => { const R = li === 3 ? crwP() : crw(level), [g, x] = pick(li === 0 ? GX.slice(0, 2) : li === 1 ? GX.slice(0, 4) : GX); return { R, g, x }; }, y => "B" + y.g + y.x + hats(y.R)), { R, g, x } = z, k = hitN(R, g, x), d = R.V[g], f = FMS[level][i % FMS[level].length], u = PCF(R);
    return DRQ("gv" + g + x + hats(R) + R.N, { ask:askG(givQ(R, g, x, f)), fig:() => i % 2 ? picS(tabQ(tabR(R)), .2) : picS(vennQ(vnR(R)), .185), steps:(L, key) => (li < 2 ? NBL("How many are still in?", d, key) : "") + (li === 0 ? NBL(`Of those, how many ${R.say[x]}?`, k, key) : "") + CHB("The chance:", k, d, L, key) + (li === 2 ? CHB("Before you knew anything, it was:", R.V[x], R.N, L, key) : li === 3 ? CHB("The other way round, it is:", k, R.V[x], L, key) : ""), why:`Only the ${u(d)} who ${R.say[g]} count now. Of those, ${u(k)} ${R.say[x]}.${li === 3 ? ` The other way round looks at the ${u(R.V[x])} who ${R.say[x]}.` : ""}` });
  }
  /* ---------- C: the same two things, turned round ---------- */
  function wRound(level, i, o, used){
    const li = li_(level); if(li >= 2 && i % 3 === 2) return PQ1(used, [gvMake], level, "C");
    const R = uq(used, () => { const R = li === 3 ? crwP() : crw(level); return R.a !== R.b && R.m !== R.a && R.m !== R.b ? R : null; }, y => "C" + hats(y) + y.N), f = FMS[level][i % FMS[level].length], u = PCF(R), big = R.b < R.a ? 0 : 1, sm = big ? R.a : R.b, bg = big ? R.b : R.a, RS = `the same ${u(R.m)} are a bigger share of a smaller group: ${u(sm)}, not ${u(bg)}`;
    return DRQ("rd" + hats(R) + R.N, { ask:"The same two things, the other way round. Write both chances.", fig:() => i % 2 ? picS(tabQ(tabR(R)), .2) : picS(vennQ(vnR(R)), .185), steps:(L, key) => CHB(givQ(R, "B", "A", f) + ":", R.m, R.b, L, key) + CHB(givQ(R, "A", "B", f) + ":", R.m, R.a, L, key) + RING("The bigger one is", ["the first", "the second"], big, key) + (L < 2 ? SNT_("because", RS, key, 1) : QL("Why is it bigger?", cap(RS), key) + (key ? "" : wls(1))), why:"" });
  }
  /* ---------- D: say it another way ---------- */
  const FRM = (R, g, x, f, key) => { const P = R.fair || R.P ? "people" : "students", w = v => key ? `<b class="gK wdK">${v}</b>` : `<span class="gpW"></span>`, a = R.one, s = R.say, t = R.say1; return { of:`Of the ${P} who ${w(s[g])}, the fraction who ${w(s[x])}`, given:`The chance that a ${a} ${w(t[x])}, given that they ${w(s[g])}`, if:`If a ${a} ${w(t[g])}, then the chance that they ${w(s[x])}`, know:`Knowing that a ${a} ${w(t[g])}, the chance that they ${w(s[x])}` }[f]; };
  const FWD = { of:"of the", given:"given that", if:"if … then", know:"knowing that" };
  function wWords(level, i, o, used){
    const li = li_(level); if(i % 3 === 1) return PQ1(used, [gvSame], level, "D", { full:true });
    const z = uq(used, () => { const R = crw(level), [g, x] = pick(li < 2 ? GX.slice(0, 2) : GX), F = shuffle(["of", "given", "if", "know"]).slice(0, 3); return { R, g, x, F }; }, y => "D" + y.g + y.x + hats(y.R)), { R, g, x, F } = z, T = v => key => key ? row(`<b class="gK wdK">${v}</b>`) : wls(1);
    return DRQ("wd" + g + x + hats(R) + F, { full:true, ask:`<span class="claim">${givQ(R, g, x, F[0])}</span>Say it another way. It has to mean the same.`, steps:(L, key) => [F[1], F[2]].map(f => li < 2 ? `<div class="frmL ind">${FRM(R, g, x, f, key)}</div>` : `<div class="prfH ind">Use the words <b>${FWD[f]}</b>.</div>` + T(givQ(R, g, x, f))(key)).join("") + (li >= 2 ? `<div class="prfH ind">Now turn it round, so that somebody else is still in.</div>` + T(givQ(R, x, g, F[1]))(key) : ""), why:li < 2 ? `Every one of them looks at the ones who ${R.say[g]}.` : `The first two look at the ones who ${R.say[g]}, as it does. Turned round, it looks at the ones who ${R.say[x]}.` });
  }
  /* ---------- E: if, then, turned round ---------- */
  function wIf(level, i, o, used){
    const li = li_(level), z = uq(used, () => pick(IFT.filter(t => li === 0 ? t[5] === 1 : li === 1 ? t[5] <= 2 : li === 2 ? t[5] === 2 || t[5] === 3 && half() : t[5] >= 2)), y => "E" + y[0]), T = turnW(z[0], z[1]), YN = ["always true", "not always true"], turned = `If ${T[0]}, then ${T[1]}.`;
    return DRQ("if" + stripT(z[0]), { full:true, ask:`<span class="claim">If ${z[0]}, then ${z[1]}.</span>`, steps:(L, key) => RING("This is", YN, z[2] ? 0 : 1, key) + (li === 0 ? `<div class="prfH ind">Turned round: <b>${turned}</b></div>` : key ? row(WD0("Turned round:"), `<b class="gK wdK">${turned}</b>`) : PLINE("Turned round: if")) + RING("This is", YN, z[3] ? 0 : 1, key) + QL(L === 0 ? "Not always true? Write an example that breaks it. Always true? Say why." : "Write an example that breaks each one that isn’t always true, or say why there isn’t one.", z[4], key) + (key || L < 2 ? "" : wls(1)), why:"" });
  }
  /* ---------- F: does knowing change the chance? ---------- */
  function wHelp(level, i, o, used){
    const li = li_(level); if(li && i % 3 === 2) return PQ1(used, [gvMk], level, "F");
    const z = uq(used, () => { const yes = i % 2 === 1 ? !used.has("Fy") : half(); return { yes, R:indC(level, yes) }; }, y => "F" + hats(y.R) + y.R.N + y.R.m), { yes, R } = z, d = R.m / R.b - R.a / R.N, k = yes ? 1 : d > 0 ? 0 : 2; if(yes) used.add("Fy"); else used.delete("Fy");
    return DRQ("in" + hats(R) + R.N + "." + R.m, { ask:`Somebody is picked. Then you find out that they <b>${R.say.B}</b>. Does that change the chance that they <b>${R.say.A}</b>?`, fig:() => picS(tabQ(tabR(R)), .2), steps:(L, key) => CHB("Before:", R.a, R.N, L, key) + CHB("After:", R.m, R.b, L, key) + RING("So the chance", ["goes up", "stays the same", "goes down"], k, key) + (li < 2 ? RING("The two are", ["independent", "dependent"], yes ? 0 : 1, key) : QL("Are the two independent? Say how you know.", yes ? "Yes: the share is the same with the clue and without it" : `No: the clue moves the chance from ${pc0(R.a / R.N)} to ${pc0(R.m / R.b)}`, key)), why:yes ? "It is the same share of a smaller group." : li >= 2 ? "" : `${cap(pc0(R.a / R.N))} before, and ${pc0(R.m / R.b)} after.` });
  }
  const pc0 = v => abtP(v);
  /* ---------- G: percentages ---------- */
  const wPct = (level, i, o, used) => PQ1(used, level === "sweet" ? [gvNum] : [gvPct], level, "G");
  /* ---------- H: from a table to a tree ---------- */
  function wTree(level, i, o, used){
    const li = li_(level); if(li === 3) return wBack(level, used);
    const R = uq(used, () => crw(level), y => "H" + hats(y) + y.N), bx = v => ({ bx:v }), sA = R.A.sh, sB = R.B.sh, V2 = [[R.n[3], R.a], [R.n[1], R.a], [R.n[2], R.V.a], [R.n[0], R.V.a]], V1 = [[R.a, R.N], [R.V.a, R.N]], ch = [V1.map(v => li >= 2 ? bx(v) : fnZ(v)), V2.map((v, k) => li === 0 && k % 2 ? fnZ(v) : bx(v))];
    const pic = key => `<div class="two2">${picS(tabQ(tabR(R)), .19, 72)}${picS(trP({ br:[2, 2], node:(k, q) => k ? [q % 2 ? "No" : sB, q % 2 ? KGRY : KB] : [q ? "No" : sA, q ? KGRY : KA], ch, W:430, gap:92 }, key), .2, 92)}</div>`;
    return DRQ("tr" + hats(R) + R.N, { full:true, cc:"wsTw", ask:`The first branches ask <b>${R.A.lab.toLowerCase()}?</b> The second branches ask <b>${R.B.lab.toLowerCase()}?</b> Use the table to fill in the tree.`, fig:() => pic(false), figKey:() => pic(true), steps:(L, key) => li === 0 ? NBL("The top two second branches are out of", R.a, key, `people, not ${R.N}`) : QL(`Why aren’t the second branches out of ${R.N}?`, `Each one is about the people on that branch only: ${R.a} on the top one, and ${R.V.a} on the bottom one`, key) + (li >= 2 ? CHB("Multiply along the top branch:", R.m, R.N, L, key) + QL("Where is that chance in the table?", `The yes and yes box out of everyone: ${R.m} of ${R.N}`, key) : ""), why:`Each second branch is a chance given the first. Of the ${R.a} who ${R.say.A}, ${R.n[3]} ${R.say.B}.` });
  }
  /* the other way: the tree is printed, and the table is worked out from it */
  function wBack(level, used){
    const F = [[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [2, 5], [3, 5], [1, 5], [4, 5]], R = uq(used, () => { const N = pick([40, 60, 72, 80, 90, 100, 120]), [p, q, t] = upTo(3).map(() => pick(F)), a = N * p[0] / p[1], m = a * q[0] / q[1], c = (N - a) * t[0] / t[1]; if(![a, m, c].every(v => isInt(r6(v))) || q === t || a === m + c || m < 4 || c < 4 || a - m < 4 || N - a - c < 4) return null; return crowdR({ th:THS("medium"), N, a, b:m + c, m }); }, y => "H" + hats(y) + y.N + y.n), sm = (k, n) => { const v = rat(k, n); return fnZ([v.n, v.d]); }, sA = R.A.sh, sB = R.B.sh, ch = [[sm(R.a, R.N), sm(R.V.a, R.N)], [sm(R.n[3], R.a), sm(R.n[1], R.a), sm(R.n[2], R.V.a), sm(R.n[0], R.V.a)]];
    const pic = key => `<div class="two2">${picS(trP({ br:[2, 2], node:(k, q) => k ? [q % 2 ? "No" : sB, q % 2 ? KGRY : KB] : [q ? "No" : sA, q ? KGRY : KA], ch, W:430, gap:72 }, key), .2, 88)}${tbP(tabR(R, bxs(R, ["3", "2", "1", "0", "A", "a", "B", "b"])), key, { k:.21, mx:84 })}</div>`;
    return DRQ("bk" + hats(R) + R.N + "." + Object.values(R.n), { full:true, cc:"wsTw", ask:`This tree is about ${R.N} ${nPp(R)}. The first branches ask <b>${R.A.lab.toLowerCase()}?</b> The second branches ask <b>${R.B.lab.toLowerCase()}?</b> Use it to fill in the table.`, fig:() => pic(false), figKey:() => pic(true), steps:(L, key) => CHB(givQ(R, "B", "A", "given") + ":", R.m, R.b, L, key) + QL("Why can’t you read that chance off the tree?", `The tree splits people by ‘${R.A.lab}’ first. This one starts from the ${R.b} who ${R.say.B}, and they are on two different branches`, key) + (key ? "" : wls(1)), why:`${NW(`${FR(rat(R.a, R.N).n, rat(R.a, R.N).d)} of ${R.N}`)} is ${R.a}. Then ${NW(`${FR(rat(R.m, R.a).n, rat(R.m, R.a).d)} of ${R.a}`)} is ${R.m}.` });
  }
  /* ---------- I: a small share of a big group ---------- */
  function wFalse(level, i, o, used){
    const li = li_(level), z = uq2(used, () => { const z = spm(level); return z.x + z.y < z.N * .9 ? z : null; }, y => "I" + y.k, y => "I" + y.s + "." + y.f + "." + y.g), c = SPX[z.k], t = z.x + z.y, B = li < 2 ? [[0, 0], [0, 1], [0, 2]] : [[2, 0], [2, 1], [0, 0], [0, 1], [0, 2], [1, 0], [1, 1], [1, 2]], T0 = spT(z), T = spT(z, (a, b) => B.some(q => q[0] === a && q[1] === b) ? { bx:vs(T0.V[a][b]) } : undefined), pic = key => tbP(T, key, { k:.2, mx:92 });
    return DRQ("fa" + z.k + z.s + "." + z.f + "." + z.g, { full:true, ask:`${spW(z)} Fill in the table.`, fig:() => pic(false), figKey:() => pic(true), steps:(L, key) => `<div class="prfH ind">${c.q}</div>` + CHB("", z.x, t, L, key) + (li < 2 ? RING(`Most of the ${c.all} in the top row:`, [c.A.toLowerCase(), c.nA.toLowerCase()], z.x > z.y ? 0 : 1, key) : QL(`Why isn’t the answer ${z.f}%?`, `That is turned round: ${c.f(z.f)}. Here only the ${t} in the top row count`, key) + (key ? "" : wls(1))), why:`Only the ${t} in the top row count now, and ${z.x} of them are ‘${c.A}’: ${abtP(z.x / t)}.` });
  }
  /* ---------- J: is the claim valid? ---------- */
  const SRC = { say:"Somebody says", ad:"An ad", news:"A headline", msg:"A message" }, clmH = c => `<span class="claim"><span class="clS">${SRC[c.s]}</span>“${c.t}”</span>`, VW = ["valid", "not valid", "we can’t tell"], LVC = { sweet:["a"], mild:["a", "b"], medium:["b", "c"], spicy:["c", "b"] };
  const clQ = (used, level, sig, ok) => { const D = l => DECK.filter(c => c.l === l && ok(c)), P = i => LVC[level].flatMap(D); let L = P(0).filter(c => !used.has("cl" + c.id)); if(!L.length) L = P(0).filter(c => !used.has(sig + c.id)); if(!L.length) throw OUTQ; const own = L.filter(c => c.l === (level === "mild" ? "b" : LVC[level][0])), last = used.has(sig + "v") ? "v" : used.has(sig + "n") ? "n" : used.has(sig + "c") ? "c" : "", Q = own.length && (level === "mild" || level === "spicy") ? own : L, M = Q.filter(c => c.v !== last), c = pick(M.length ? M : Q); ["v", "n", "c"].forEach(q => used.delete(sig + q)); used.add(sig + c.v); used.add("cl" + c.id); used.add(sig + c.id); return c; };
  function wClaim(level, i, o, used){
    const li = li_(level), c = clQ(used, level, "J", () => true), k = ["v", "n", "c"].indexOf(c.v);
    return DRQ("cl" + c.id, { full:true, cc:"wsClm", ask:clmH(c), steps:(L, key) => (key ? "" : L === 0 ? `<div class="thk ind"><b>Think:</b> ${c.h}</div>` : "") + RING("The claim is:", VW, k, key) + (L < 2 ? SNT_(k === 2 && key ? "" : "because", c.y, key, 1) : `<div class="prfH ind">${li === 3 ? "Give your reason. Use a number, or an example that would show it." : "Give your reason in a sentence or two."}</div>` + (key ? row(`<b class="gK wdK">${c.y}</b>`) : wls(li === 3 ? 3 : 2))), why:"" });
  }
  /* ---------- K: what else do we need to know? ---------- */
  function wNeed(level, i, o, used){
    const li = li_(level); if(li === 0) return PQ1(used, [gvMiss], level, "K", { full:true });
    const z = uq(used, () => pick(MISS), y => "K" + y[0]);
    return DRQ("nd" + z[0], { full:true, cc:"wsClm", ask:`<span class="claim">${z[0]}</span>`, steps:(L, key) => QL("What do you need to know before you can compare?", z[1], key) + QL(li === 1 ? "What number would show that nothing was going on?" : "Make up a number for it, and say what that would mean.", z[3], key) + (key || li < 2 ? "" : wls(1)), why:"" });
  }
  /* ---------- L: mend the claim. The start is printed at Sweet and Mild ---------- */
  const MEND = {
    a1:["I’ve flipped three heads in a row. The chance that the next one is tails is", "still ½."], a2:["There are 100 tickets in the raffle, and I have one. My chance of winning is", "1 in 100."], a4:["8 out of 10 winners wore a Lucky Duck cap. To see if it helps, we need to know", "how many of everyone wore one."], a6:["There are red counters and blue counters in this bag. The chance of red is ½ if", "there are the same number of each colour."], a7:["Nine of the ten people we asked", "in the queue for the big wheel love it."], a9:["There are 1,000 tickets and 20 prizes. I have one ticket, so my chance of winning is", "20 in 1,000, which is 1 in 50."], a10:["Half of our lucky dips have a toy inside. Buy two, and the chance of at least one toy is", "¾."], a12:["This spinner is half red and half blue. It has landed on red four times. The chance of red next is", "still ½."],
    b2:["The chance of a six is 1 in 6. If I roll a die six times, I", "could still miss every time, but at least one six is more likely than not."], b3:["Two coins land as two heads, two tails or one of each. The chances are", "¼, ¼ and ½."], b5:["The forecast said a 70% chance of rain, and it stayed dry.", "One day can’t tell us if 70% was right."], b6:["A gold ticket doubles your chance of winning. If your chance was 1%, now it is", "2%."], b7:["6 out of 10 late students came by bus. To see if the bus makes people late, we need to know", "how many of everyone come by bus."], b8:["Every multiple of 10 is even, but", "not every even number is a multiple of 10."], b10:["Each shot has a 40% chance. With two shots, the chance of getting at least one in is", "64%, if the first shot doesn’t change the second."], b11:["Three of the four people", "we asked chose Fizzy Frog over water."], b12:["Five of us each take an envelope, and only one has a prize. My chance is", "1 in 5, the same as everyone else’s."],
    c1:["7 out of 10 people hurt at the skate park wore a helmet. To see if helmets help, we need to know", "how many of everyone wore one."], c2:["Flipping H H H H H H is", "just as likely as flipping H T T H T H, in that order."], c4:["Two sixes in a row is a 1 in 36 chance. I’ve just rolled a six, so the chance of another one is", "1 in 6."], c6:["The chance of a prize was 10%. It has gone up by 50%, so now it’s", "15%."], c7:["One ticket can’t win first prize and second prize. So the two are", "mutually exclusive, and they are dependent."], c9:["90% of spam says FREE. This email says FREE, so", "it could be spam, but we can’t say how likely that is yet."], c12:["Five of the first six players won.", "That is too few players to say what most people will do."], c13:["7 out of 10 winners came back for another go. To see if winning makes people come back, we need to know", "how many of the others came back too."]
  };
  function wMend(level, i, o, used){
    const li = li_(level), c = clQ(used, level, "L", c => !!MEND[c.id]), [st, en] = MEND[c.id];
    return DRQ("mn" + c.id, { full:true, cc:"wsClm", ask:`${clmH(c)}${c.v === "n" ? "This claim isn’t valid." : "We can’t tell if this is right."} Write it again, so that it is right.`, steps:(L, key) => key ? row(`<b class="gK wdK">${st} ${en}</b>`) : li < 2 ? `<div class="frmL ind">${st}</div>` + wls(1) : wls(li === 3 ? 2 : 2), why:c.y });
  }
  /* ---------- M, N: mistakes · always, sometimes, never ---------- */
  const wMis = (level, i, o, used) => PQ1(used, [gvMis], level, "M", { full:true });
  const wAsn = (level, i, o, used) => PQR(used, [gvAsn], lwL(level), "N", { full:true });
  /* ---------- O: a claim of your own ---------- */
  function wOwn(level, i, o, used){
    if(used.has("O")) return null; used.add("O"); const Q = (h, n) => `<div class="prfH ind">${h}</div>${wls(n)}`;
    return DRQ("own", { full:true, cc:"wsStr", ask:"Find a claim with a chance or a percentage in it: in an ad, a headline, a game or a video. Leave out anybody you know.", steps:(L, key) => key ? row(`<b class="gK wdK">Answers will be different. Look for the group that was counted, a second group to compare it with, and a reason that matches the verdict.</b>`) : Q("Copy the claim. Where did you find it?", 2) + Q("Who made it? What would they like you to do?", 1) + Q("Who or what was counted, and how many?", 1) + Q("What is it a share of? Is that the group you care about?", 1) + Q("What else would you need to know?", 1) + RING("The claim is:", VW, 0, false) + Q("Give your reason.", 3) + Q("Write a claim about the same thing that you could back up.", 2), why:"" });
  }
  /* ---------- P: fluency ---------- */
  function wFlu(level, i, o, used){
    const [A, k] = uq(used, () => { const A = pick([10, 12, 15, 20, 24, 30, 40]), k = rnd(2, A - 2); return rat(k, A).d <= 10 ? [A, k] : null; }, y => "P" + y), fr = (t, L) => { let M = L.filter(v => !used.has(t + v)); if(!M.length){ L.forEach(v => used.delete(t + v)); M = L; } const v = pick(M); used.add(t + v); return v; }, g = fr("Pg", [20, 40, 60, 80]), p = fr("Pp", [10, 20, 25, 50, 75]), h = fr("Ph", [[.5, .2], [.4, .1], [.5, .1], [.8, .2], [.6, .3], [.5, .4], [.8, .4]]), e = fr("Pe", [[10, 20, 5], [12, 36, 5], [14, 30, 6], [18, 40, 7], [9, 25, 4], [22, 50, 8], [16, 60, 12]]), d = fr("Pd", [["2", "even", 1, 3], ["6", "more than 4", 1, 2], ["5", "odd", 1, 3], ["4", "more than 3", 1, 3]]), w = fr("Pw", [.3, .4, .7, .6, .1, .8]);
    const Q = [[`${k} of the ${A} people in hats have a balloon. Given a hat, the chance of a balloon?`, cntF(k, A)], [`Of ${g} people in hats, ${p}% have a balloon. How many is that?`, vs(g * p / 100)], [`A die shows a number that is ${d[1]}. Given that, the chance of a ${d[0]}?`, FR(d[2], d[3])], ["A and B are mutually exclusive. Given B, the chance of A?", "0"], [`A and B are independent, and the chance of A is ${w}. Given B, the chance of A?`, String(w)], [`Hat: ${h[0]}. Hat and balloon: ${h[1]}. Given a hat, the chance of a balloon?`, vs(r6(h[1] / h[0]))], [`Given B, the chance of A is ${w}. Given B, the chance of ‘not A’?`, vs(r6(1 - w))], [`${e[0]} of the ${e[1]} people here have a hat, and ${e[2]} of those have a balloon. Given a hat, how many are still in?`, String(e[0])]];
    return DRQ("fl" + A + "." + k, { full:true, cc:"wsFlu", ask:"Quick ones.", steps:(L, key) => PARTS(Q, key), why:"" });
  }

  /* ---------- the page ---------- */
  const TYPES = [
    T_("A", "#1d4ed8", "#eff6ff", 2, "Who is still in?", "Shade the people a clue leaves in, and find the group in a sentence.", "they have a hat: 9 + 5 are still in", "Everyone else has stepped back.", SAFE(wStill), { max:16 }),
    T_("B", "#0369a1", "#f0f9ff", 2, "A chance when you know something", "How many are left, then how many of those.", "5 of the 11 with a balloon", "Who is still in?", SAFE(wGiven), { max:16 }),
    T_("C", "#6d28d9", "#faf5ff", 2, "Turned round", "The same two things, the other way round. Which is bigger, and why?", "5 out of 11, and 5 out of 14", "The same people on top, out of a different group.", SAFE(wRound), { max:14 }),
    T_("D", "#4338ca", "#eef2ff", 1, "Say it another way", "Given, if, of and knowing that: four ways to say the same thing.", "“If they have a hat, then the chance…”", "Different words, and the same people still in.", SAFE(wWords), { max:9 }),
    T_("E", "#a21caf", "#fdf4ff", 1, "If … then, turned round", "Is it always true? Is it still true when you turn it round?", "every square is a rectangle, but …", "One example that breaks it is enough.", SAFE(wIf), { max:5 }),
    T_("F", "#0f766e", "#f0fdfa", 2, "Does knowing change it?", "The chance before a clue and after it: independent or not?", "12 of 30, then 4 of 10", "Compare the two shares.", SAFE(wHelp), { max:14 }),
    T_("G", "#be185d", "#fdf2f8", 2, "Percentages of a group", "A share of a share, and back again.", "20% both ÷ 50% with a hat = 40%", "Try it with 100 people.", SAFE(wPct), { max:12 }),
    T_("H", "#15803d", "#f0fdf4", 1, "From a table to a tree", "The second branches are chances given the first.", "of the 14 with a hat, 5 have a balloon", "Who is on this branch?", SAFE(wTree), { max:6 }),
    T_("I", "#c2410c", "#fff7ed", 1, "False alarms", "Fill in a table, then ask what the alarm really tells you.", "90 of the 180 that say FREE are spam", "Count both kinds in the top row.", SAFE(wFalse), { max:6 }),
    T_("J", "#b45309", "#fffbeb", 1, "Is the claim valid?", "Valid, not valid or can’t tell, with the reason in a sentence.", "“8 out of 10 winners wore a cap!”", "Valid, not valid, or do we need to know more?", SAFE(wClaim), { max:12 }),
    T_("K", "#334155", "#f8fafc", 1, "What else do we need to know?", "The number that is missing from a claim.", "how many of everyone wore a cap", "Compare it with what?", SAFE(wNeed), { max:6 }),
    T_("L", "#0e7490", "#ecfeff", 1, "Mend the claim", "Write it again, so that it is right.", "“… so my chance is 1 in 100”", "Keep the facts. Change what doesn’t follow.", SAFE(wMend), { max:8 }),
    T_("M", "#dc2626", "#fef2f2", 1, "Spot the mistake", "Somebody’s reasoning to put right.", "“5 of the 30 have both, so it is 5 out of 30”", "What went wrong?", SAFE(wMis), { max:8 }),
    T_("N", "#1e40af", "#eff6ff", 1, "Always, sometimes or never?", "Statements about conditions to test.", "“The chance goes up when we find something out”", "Can you find one that breaks it?", SAFE(wAsn), { max:3 }),
    T_("O", "#0f766e", "#f0fdfa", 1, "A claim of your own", "A page to do: find one, and judge it.", "in an ad, a headline or a game", "Who was counted?", SAFE(wOwn), { max:1, off:true, tag:"project", tagCls:"extra" }),
    T_("P", "#475569", "#f8fafc", 1, "Fluency", "Eight quick ones from the whole topic.", "5 of the 11 with a balloon", "Quick ones.", SAFE(wFlu), { max:12, off:true, tag:"extra", tagCls:"extra" })
  ];
  const EXR = crowdR({ th:["hat", "bal"], N:30, a:14, b:11, m:5 });
  function example(o){
    OPTS = o; if(!"ABCDEFGHIJKLMN".split("").some(onT)) return "";
    if("ABCDEFGHI".split("").some(onT)) return exS(picS(tabQ(tabR(EXR)), .165, 62), "given that they have a balloon, what is the chance of a hat?", [["Still in", "11", "the people with a balloon"], ["Of those", "5", "have a hat"], ["So", FR(5, 11), "not out of 30, and not out of 14"], ["Turned round", FR(5, 14), "given a hat, the chance of a balloon"]]);
    return exS("", "“6 of the 10 winners chose red. Red is lucky!”", [["It says", "6 of the 10 winners", "that is a share of the winners"], ["We don’t know", "how many of everyone chose red", "it could be 6 in 10 too"], ["So", "we can’t tell", "because we can’t compare the winners with everyone"]]);
  }
  startPage({ title:"Conditions and Claims", paper:"Conditions and Claims", code:() => "Stage 5 · MA5\u2011PRO\u2011P\u201101",
    types:TYPES, levels:LV_(["small crowds, with sentences to finish", "more groups, and ‘not’", "reasons in your own words", "percentages, and claims to mend"]), example,
    yourTurn:turnOn([["AB", "Write a clue that leaves nobody in."], ["C", "Make a crowd where the two chances are the same both ways round."], ["D", "Write a sentence with ‘given that’ about people in your class."], ["E", "Write an ‘if … then’ sentence that is true both ways round."], ["F", "Describe a clue that tells you nothing about the weather tomorrow."], ["GH", "Draw a tree diagram for a crowd of your own."], ["I", "Change one number so that most of the alarms are real."], ["JKL", "Write a claim that sounds right and isn’t. Swap it with a friend."]], ["Which question did you check in a second way? Say how.", "Write a question like one of these for a friend, and its answer."]),
    api:{} });
