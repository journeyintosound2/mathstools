  /* =====================================================================
     RATIOS WITH BARS (tools/ratios-quiz/ws/rwb.js): the sections and their
     questions. Comparing first (A to F), then problems on the bars (G to
     K), then where they turn up (L to N). This page was the Stacked Bar
     Model generator: share a total, one share known, the difference known,
     draw the bars yourself and use it are H, I, J, K and N.
     ===================================================================== */
  const RP2 = ["blue counters", "red counters"];
  /* ---------- A: write a ratio, and draw it ---------- */
  function wRead(level, i, o, used){
    const li = li_(level); if(li === 0 ? i % 3 !== 2 : i % 2 === 0) return rq(used, { sweet:[csRead, csWords], mild:[csWords, asR(csRead, "sweet")], medium:[csWords], spicy:[asR(csWords, "medium"), asR(csPaint, "medium")] }[level], level, "A");
    const K = pick([["goats", "sheep"], ["red beads", "blue beads"], ["juniors", "seniors"], ["cement", "sand"], ["cats", "dogs"], ["oil", "vinegar"]]), three = li === 3, V = uq(used, () => { const V = upTo(three ? 3 : 2).map(() => rnd(1, li ? 7 : 5)); return hcfL(V) === 1 && new Set(V).size === V.length ? V : null; }, z => "A" + z.join()), N = three ? ["cement", "sand", "gravel"] : K, Nm = N.map(cap);
    return PRQ("dr" + V + N, { ask:`The ratio of ${N.join(" to ")} is ${RT(...V)}. Draw a bar for each one, with every box the same size.`, steps:(L, key) => key ? "" : DRB(three ? 27 : 21), figKey:() => BARP(V, { n:Nm }), why:li ? `There are ${sumR(V)} boxes altogether.` : "" });
  }
  /* ---------- B: how many more, or how many times? ---------- */
  function wTimes(level, i, o, used){
    const li = li_(level); if(li === 3) return rq(used, [csGrow, asR(csOver, "spicy")], level, "B", { full:true }); if(i % 3 === 2) return rq(used, [asR(csSort, "mild"), asR(csMatch, "sweet")], level, "B");
    const C = pick([["Cat", "Dog", "kg", "heavy", "heavier"], ["Small tank", "Big tank", "L", "much water", "water"], ["Ben", "Ava", "$", "much", "money"], ["Blue rope", "Red rope", "m", "long", "longer"], ["Ad", "Film", "min", "long", "longer"]]), z = uq(used, () => { const a = rnd(2, li ? 12 : 6), b = li === 0 ? a * rnd(2, 5) : a * pick([1.5, 2.5, 3, 4, 1.25, 6]); return isInt(b) && b <= 60 && b !== 2 * a ? [a, b] : null; }, y => "B" + y.join()), [a, b] = z, u = C[2], r = r6(b / a);
    return PRQ("ti" + z + C[0], { ask:`${C[0]}: ${aR(a, u)}. ${C[1]}: ${aR(b, u)}. Compare them in two ways.`, steps:(L, key) => row(WD0("How much more?"), `<span class="nwf">${nbH(aR(b, u) + " − " + aR(a, u))} = ${LBX(aR(b - a, u), key)}</span>`) + row(WD0("How many times?"), `<span class="nwf">${nbH(vs(b) + " ÷ " + vs(a))} = ${LBX(nbI(tmR(b, a)), key)}</span>`) + (L >= 1 || key ? row(WD0(C[0] === "Ben" ? "Ratio of Ben to Ava" : `Ratio of ${C[0].toLowerCase()} to ${C[1].toLowerCase()}`), RBX(simR(z), key)) : ""), why:isInt(r) ? "" : `${vs(b)} ÷ ${vs(a)} = ${vs(r)}. The smaller one fits more than once, but not twice.`.replace("more than once, but not twice", `${Math.floor(r)} times, and part of it again`).replace("fits 1 times", "fits once") });
  }
  /* ---------- C: the same ratio ---------- */
  function wSame(level, i, o, used){
    const li = li_(level); if(i % 2) return rq(used, { sweet:[csSame, csPaint], mild:[csSame, csMiss], medium:[csMiss, csPaint, asR(csSame, "mild")], spicy:[csMiss, csPaint] }[level], level, "C");
    const V = uq(used, () => { const V = li === 3 ? pick([[1.5, 2], [2.5, 4], [0.5, 3], [1, 2.5], [1.2, 2], [3, 4.5]]) : [rnd(1, li ? 7 : 4), rnd(2, li ? 9 : 5)]; return li === 3 || hcfL(V) === 1 && V[0] !== V[1] ? V : null; }, z => "C" + z.join()), M = li === 3 ? [1, 2, 4, 6, 10] : li === 2 ? [2, 3, 5, 8, 12] : li ? [1, 2, 4, 5, 10] : [1, 2, 3, 5, 10], give = li === 2 ? [[1, 1], [1, 0], [0, 1], [1, 0], [0, 1]] : li ? [[1, 1], [1, 0], [0, 1], [1, 0], [0, 1]] : [[1, 1], [1, 1], [1, 0], [0, 1], [1, 0]], N = pick([["Blue", "Yellow"], ["Cordial", "Water"], ["Oil", "Vinegar"], ["Cement", "Sand"]]);
    return PRQ("tb" + V + li, { full:true, ask:`Every column is the same ratio of ${N[0].toLowerCase()} to ${N[1].toLowerCase()}. Fill in the table.`, steps:(L, key) => TBi([0, 1].map(j => ({ h:N[j], v:M.map(m => r6(V[j] * m)), b:give.map(g => !g[j]) })), key, "rtTb") + (key ? row(WD0("What do you do to both numbers in a column?"), gK("Multiply them by the same number.")) : li === 1 ? PLINE("What do you do to both numbers in a column?") : ""), why:"" });
  }
  /* ---------- D: simplest form, by joining boxes ---------- */
  function joinP(V, g, key){
    const mx = Math.max(...V), k = Math.min(46, 400 / mx), h = 34; let s = ""; V.forEach((v, r) => { const y = 8 + r * (h + 22); for(let j = 0; j < v; j++) s += `<rect x="${f1n(10 + j * k + .8)}" y="${y}" width="${f1n(k - 1.6)}" height="${h}" rx="3" fill="#fff" stroke="#64748b" stroke-width="1.6"/>`; if(key) for(let j = 0; j < v / g; j++) s += `<rect x="${f1n(10 + j * g * k - 1)}" y="${y - 4}" width="${f1n(g * k + 2 - 3)}" height="${h + 8}" rx="6" fill="none" stroke="${KOK}" stroke-width="3.4"/>`; });
    return picS(svgQ(mx * k + 20, V.length * (h + 22) - 6, s, "barP", `Bars of ${V.join(" and ")} boxes`), .172, 90);
  }
  function wSimp(level, i, o, used){
    const li = li_(level); if(li === 3) return rq(used, [csUnit, csSimp], level, "D"); if(li === 2) return rq(used, [csUnit, csSimp, asR(csSimp, "mild")], level, "D"); if(i % 2) return rq(used, [csSimp], level, "D");
    const V = uq(used, () => { const s = [rnd(1, 4), rnd(1, 5)], g = rnd(2, li ? 5 : 3), V = s.map(v => v * g); return hcfL(s) === 1 && s[0] !== s[1] && Math.max(...V) <= (li ? 16 : 12) && Math.max(...V) >= 6 ? V : null; }, z => "D" + z.join()), g = hcfL(V), s = simR(V);
    return PRQ("jn" + V, { full:Math.max(...V) > 12, ask:"Join the boxes into bigger boxes, all the same size, as big as you can. Then write the ratio in simplest form.", fig:() => joinP(V, g, false), figKey:() => joinP(V, g, true), steps:(L, key) => (L === 0 ? row(WD0("Boxes in each group:"), LBX(g, key, "xs")) : "") + row(`<span class="nwf">${RT(...V)} =</span>`, RBX(s, key)), why:`${g} goes into both numbers, and nothing bigger does.` });
  }
  /* ---------- E: a part of what? ---------- */
  function wPart(level, i, o, used){
    const li = li_(level); if(i % 2 || li === 3) return rq(used, { sweet:[csPart], mild:[csPart, csOf], medium:[csBack, csOf], spicy:[csOver, csBack] }[level], level, "E", li ? null : { fig:"" });
    const K = pick([["goats", "sheep", "animals"], ["blue marbles", "red marbles", "marbles"], ["juniors", "seniors", "members"], ["guppies", "tetras", "fish"]]), V = uq(used, () => { const V = [rnd(1, li ? 6 : 4), rnd(1, li ? 6 : 4)]; return hcfL(V) === 1 && V[0] !== V[1] && sumR(V) <= (li ? 9 : 6) ? V : null; }, z => "E" + z.join()), B = sumR(V);
    return PRQ("pt" + V + K, { ask:`The ratio of ${K[0]} to ${K[1]} is ${RT(...V)}.`, fig:() => picS(wholeQ(V, { C:[HATB, INKB], n:[K[0].split(" ")[0], K[1].split(" ")[0]].map(cap) }), .172, HALFW), steps:(L, key) => row(WD0("Boxes altogether:"), LBX(B, key, "xs")) + row(FBX(key, V[0], B), WD0(`of the ${K[2]} are ${K[0]}.`)) + row(FBX(key, V[1], B), WD0(`of the ${K[2]} are ${K[1]}.`)) + (li ? row(WD0(cap(K[0]) + " are"), FBX(key, V[0], V[1]), WD0(`of the number of ${K[1]}.`)) : ""), why:"" });
  }
  /* ---------- F: which mix is stronger? ---------- */
  function wMix(level, i, o, used){
    const li = li_(level); if(i % 2 || li >= 2) return rq(used, { sweet:[asR(csStrong, "mild")], mild:[csStrong], medium:[csStrong], spicy:[csOrd, asR(csStrong, "medium"), asR(csOrd, "spicy")] }[level], level, "F", { full:li >= 2 || null });
    const z = uq(used, () => { const a = rnd(1, 4), b = rnd(2, 6), m = rnd(2, 4), d = b * m, c = a * m + pick([-1, 1, -2, 2]); return b > a && c > 0 && c !== a && c < d && hcfL([a, b]) === 1 && hcfL([c, d]) === 1 ? [a, b, c, d, m] : null; }, y => "F" + y.join()), [a, b, c, d, m] = z, A1 = a * m > c;
    return PRQ("mx" + z, { full:true, ask:`Jug A has ${pl_(a, "cup")} of cordial with ${b} of water. Jug B has ${pl_(c, "cup")} of cordial with ${d} of water. Which is stronger?`, steps:(L, key) => ROWT(["", "Cordial", "Water"], [["Jug A", a, b], [`Jug A, ${m} times as much of each`, { a:a * m }, { a:b * m }], ["Jug B", c, d]], key, "jgT") + row(WD0("Now the water is the same, so"), key ? gK(`Jug ${A1 ? "A" : "B"}`) : LNF("s"), WD0("is stronger.")), why:"" });
  }
  /* ---------- G: where does the amount go? ---------- */
  const pn = R => R.T.n;
  function wPlace(level, i, o, used){
    const li = li_(level); if(i % 2) return rq(used, [asR(rpStory, level), asR(rpSort, li < 2 ? "medium" : level)], level, "G", { full:true });
    const q = uq(used, () => { const z = levR(WB, 3, li === 0 ? "sweet" : li === 1 ? "mild" : "med", (y, R) => y.kind === "know" && R.V.length === (li < 2 ? 2 : 3) && Math.max(...R.V) <= 7); if(!z) return null; return half(.35) ? Object.assign({}, z, { pl:"all", N:R_(z).tot }) : z; }, z => "G" + [z.c, z.V.join(), z.pl, z.N].join()), R0 = R_(Object.assign({}, q, q.pl === "all" ? { pl:"p0", N:R_(q).am ? q.N : q.N } : {})), T = R0.T, Ah = aR(q.N, R0.u), n = nP(q.V, q.pl), z1 = r6(q.N / n);
    return PRQ("pl" + q.c + q.V + q.pl + q.N, { full:wideV(q.V), ask:`${T.intro} ${sayP(T, q.pl, Ah, q.ls)} Draw a bracket for the ${Ah}, and write it there.`, fig:() => BARP(q.V, { n:T.n, sideR:true, up:46, w:wideV(q.V) ? wF() : HALFW }), figKey:() => BARP(q.V, { n:T.n, sideR:true, up:46, brk:[[q.pl, aP(q.N, R0.u), KOK]], w:wideV(q.V) ? wF() : HALFW }), steps:(L, key) => row(WD0("It goes with"), LBX(n, key, "xs"), WD0(n === 1 && key ? "box, so one box is" : "boxes, so one box is"), LBX(aR(z1, R0.u), key, "s")), why:"" });
  }
  /* ---------- H to K: the bars, with an amount ---------- */
  const inB = R => i => aP(R.z, "") , fullB = R => ({ n:pn(R), brk:[[R.pl, aP(R.N, R.u), KOK]], inb:() => R.u === "$" ? aP(R.z, "$") : vs(R.z), sideR:true });
  function barCard(q, sig, o){
    o = o || {}; const R = R_(q), T = R.T, B = R.B, full = wideV(R.V) || R.V.length > 2, w = full ? wF() : HALFW, li = LVI[o.level], all = R.pl === "all", D = all ? "" : R.pl[0] === "g" ? "difference" : "part";
    const sums = key => R.V.map((v, i) => row(WD0(getL(T, i) + ":"), `<span class="nwf">${key ? gK(v === 1 ? aR(R.am[i], R.u) : `${vs(v)} × ${aR(R.z, R.u)} = ${aR(R.am[i], R.u)}`) : `${LNF("xs")} × ${LNF("xs")} = ${LNF("s")}`}</span>`)).join("");
    const short = key => row(...R.V.map((v, i) => `<span class="nwf"><span class="wt">${getL(T, i)}:</span> ${key ? gK(aR(R.am[i], R.u)) : R.u === "$" ? `$${LNF("s")}` : LNF("s")}</span>`));
    return PRQ(sig + q.c + q.V + q.pl + q.N, { full, ask:`${R.txt} ${o.ask || (all ? "Find each amount." : "Find each amount, and the total.")}`,
      fig:o.own ? "" : L => L >= 2 ? "" : BARP(R.V, Object.assign({ n:T.n, w, sideR:true }, L === 0 ? { brk:[[R.pl, aP(R.N, R.u), "#334155"]] } : { up:46 })), figKey:() => BARP(R.V, Object.assign(fullB(R), { w })),
      steps:(L, key) => { const u0 = q.u0 ? row(WD0(`${aR(q.N, q.u0)} in ${uW(q.u, 2)}:`), LBX(aR(R.N, R.u), key, "s")) : "", one = row(WD0("One box:"), `<span class="nwf">${key ? gK(R.k === 1 ? aR(R.z, R.u) : `${aR(R.N, R.u)} ÷ ${R.k} = ${aR(R.z, R.u)}`) : L <= 1 && !o.own ? `${LNF("s")} ÷ ${LNF("xs")} = ${LNF("s")}` : LNF("w")}</span>`), tot = all ? L === 0 || o.chk ? row(WD0("Check. They add up to"), LBX(aR(R.N, R.u), key, "s")) : "" : row(WD0("Total:"), LBX(aR(R.tot, R.u), key, "s"));
        return (key ? "" : o.own || L >= 2 ? DRB((R.V.length > 2 ? 28 : 22) + (o.own ? 2 : 0)) : "") + u0 + one + (L <= 1 && !o.own || key ? sums(key) : short(key)) + tot; },
      why:all ? "" : cap(isP(T, R.pl, aR(R.N, R.u))) + "." });
  }
  const askQ = (used, sig, tab, lev, ok) => uq(used, () => levR(WB, tab, lev, ok), z => sig + [z.c, z.V.join(), z.pl, z.N].join());
  const wLev = l => ["sweet", "mild", "med", "med"][li_(l)];
  function wShare(level, i, o, used){
    const li = li_(level); if(li && i % 4 === 3) return rq(used, [asR(rpCheck, "mild")], level, "H", { full:true }); if(li >= 2 && i % 4 === 1) return barCard(askQ(used, "H", 2, "med", z => z.kind === "share" && !!z.u0), "H", { level });
    return barCard(askQ(used, "H", 2, wLev(level), (z, R) => z.kind === "share" && !z.u0 && z.V.length === (li >= 2 ? 3 : 2)), "H", { level });
  }
  const knowQ = pg => (level, i, o, used, sig) => { const li = li_(level); return barCard(askQ(used, sig, 3, pg === "g" && !li ? "mild" : wLev(level), (z, R) => z.kind === "know" && z.pl[0] === pg && (li ? li > 1 || z.V.length === 2 : Math.max(...z.V) < 6 && z.V.length === 2)), sig, { level }); };
  const kP = knowQ("p"), kG = knowQ("g");
  const wOneS = (level, i, o, used) => li_(level) === 3 && i % 2 ? rq(used, [asR(rpFrac, "spicy")], level, "I", { full:true, n:2 }) : kP(level, i, o, used, "I");
  const wDiff = (level, i, o, used) => kG(level, i, o, used, "J");
  function wOwn(level, i, o, used){
    const li = li_(level), k = ["share", "p", "g"][i % 3], q = askQ(used, "K", k === "share" ? 2 : 3, k === "g" && !li ? "mild" : wLev(level), (z, R) => (k === "share" ? z.kind === "share" && !z.u0 : z.kind === "know" && z.pl[0] === k) && (li < 2 ? z.V.length === 2 && (li || Math.max(...z.V) < 6) : li === 3 ? z.V.length === 3 : true));
    return barCard(q, "K", { level, own:true, ask:k === "share" ? "Draw the bars, then find each amount." : "Draw the bars, then find each amount and the total." });
  }
  /* ---------- L: mixes and changes ---------- */
  function wChg(level, i, o, used){
    const li = li_(level); if(li >= 2) return rq(used, li === 2 ? [rpMost, rpJoin, asR(rpTab, "mild"), asR(rpMore, "mild")] : [rpBef, asR(rpJoin, "medium"), asR(rpMost, "medium")], level, "L", { full:true, n:2 }); if(i % 2) return rq(used, [asR(rpTab, "mild")], level, "L", { full:true });
    const q = uq(used, () => levR(WB, 4, level, (z, R) => z.kind === "more" && isInt(R.z) && Math.max(...R.V) <= 7), z => "L" + [z.c, z.a, z.b, z.x, z.y].join()), R = R_(q), { C, V, H, s, o:o1, z, nd, d } = R, W = C.w, u = C.u, f = wideV(V), w = f ? wF() : HALFW;
    return PRQ("mo" + [q.c, q.a, q.b, q.x, q.y], { full:f, ask:`${R.txt} You keep all of the ${W[s]}.`, fig:() => BARP(V, { n:W.map(cap), w }), figKey:() => BARP(V, { n:W.map(cap), w, inb:() => vs(z) }), steps:(L, key) => row(WD0(`${aR(H[s], u)} of ${W[s]} fills`), LBX(V[s], key, "xs"), WD0(V[s] === 1 && key ? "box, so one box is" : "boxes, so one box is"), LBX(aR(z, u), key, "s")) + row(WD0(`${cap(W[o1])} needed:`), LBX(aR(nd, u), key, "s")) + row(WD0(`You have ${aR(H[o1], u)}, so add`), LBX(aR(d, u), key, "s")), why:"" });
  }
  /* ---------- M: scales, on one line ---------- */
  function wScale(level, i, o, used){
    const li = li_(level); if(li === 3) return rq(used, [rpScale, asR(rpScale, "medium")], level, "M", { full:i % 2 === 0 || null, n:1 });
    const q = uq(used, () => levR(WB, 5, wLev(level), (z, R) => (z.kind === "out" || z.kind === "in" && li > 0) && !z.md && z.m > 1), z => "M" + [z.kind, z.c, z.j, z.s, z.m].join()), R = R_(q), C = R.C, out = q.kind === "out", D = cap(C.d), rl = R.rT, one = R.u1 === "cm" ? aR(q.s, "cm") : R.oT, f = Math.min(.34, Math.max(.24, 1 / q.m));
    return PRQ("sc" + [q.kind, q.c, q.j, q.s, q.m], { full:true, ask:`${R.txt} ${out ? `How long is ${R.o} really?` : `How long is it on the ${C.d}?`}`, fig:L => L >= 2 ? "" : LINP([[f, aP(1, "cm"), { a:plainT(one) }], [.94, out ? aP(q.m, "cm") : { a:aP(q.m, "cm") }, out ? { a:plainT(rl) } : plainT(rl)]], { n:[D, "Real"], w:wF() }, false), figKey:() => LINP([[f, aP(1, "cm"), { a:plainT(one) }], [.94, out ? aP(q.m, "cm") : { a:aP(q.m, "cm") }, out ? { a:plainT(rl) } : plainT(rl)]], { n:[D, "Real"], w:wF() }, true),
      steps:(L, key) => row(WD0(`1 cm on the ${C.d} is`), LBX(aR(q.s, "cm"), key, "s"), WD0("really.")) + (R.u1 === "cm" ? "" : row(WD0("That is"), LBX(R.oT, key, "s"), WD0(`for every centimetre on the ${C.d}.`))) + (key ? "" : L >= 2 ? wls(1) : "") + row(WD0(out ? `${cap(R.o)} is really` : `On the ${C.d} it is`), LBX(out ? rl : aR(q.m, "cm"), key, "s")), why:out ? `${vs(q.m)} × ${one} = ${rl}.`.replace(/= (.*)\.$/, (m, a) => { const t = lenT(R.real, R.u1); return t === a ? m : `= ${t} = ${a}.`; }) : `Divide the real length by ${one}.` });
  }
  /* ---------- N: use it ---------- */
  const wUse = oneR({ sweet:[asR(rpHid, "spicy"), asR(rpPay, "spicy")], mild:[asR(rpHid, "spicy"), asR(rpPay, "spicy")], medium:[asR(rpHid, "spicy"), asR(rpPay, "spicy")], spicy:[rpHid, rpPay, rpFrac] }, "N", { full:true, n:2 });
  /* ---------- O: spot the mistake · P: make one, always sometimes never ---------- */
  const wMisR = oneR({ sweet:[csMis, rpMis], mild:[rpMis, csMis], medium:[rpMis, csMis], spicy:[rpMis, csMis] }, "O", { full:true });
  const wMakeR = (level, i, o, used) => rq(used, li_(level) === 3 ? [csAsn, rpMake, csMake] : [asR(csMake, "medium"), asR(rpMake, "spicy"), asR(csMake, "spicy")], level, "P", { full:true });
  /* ---------- Q: fluency ---------- */
  function wFluR(level, i, o, used){
    const li = li_(level), z = uq(used, () => { const p = () => { const s = [rnd(1, 6), rnd(1, 7)]; return hcfL(s) === 1 && s[0] !== s[1] ? s : null; }, S = upTo(4).map(() => until(p, Boolean)); return new Set(S.map(String)).size === 4 && S.every(Boolean) ? { S, g:[rnd(2, 5), rnd(3, 9), rnd(2, 6), rnd(3, li > 1 ? 12 : 8)], k:[rnd(2, 6), rnd(2, 9)] } : null; }, y => "Q" + JSON.stringify(y)), { S, g, k } = z, [a, b, c, d] = S, t3 = li > 1 ? [rnd(2, 5), rnd(2, 5), 1] : null;
    const Q = [[`${RT(...a.map(v => v * g[0]))} in simplest form`, RT(...a)], [`${RT(...b.map(v => v * g[1]))} in simplest form`, RT(...b)], [`<span class="nw">${RT(...c)} = ${vs(c[0] * k[0])} : ?</span>`, vs(c[1] * k[0])], [`<span class="nw">${RT(...d)} = ? : ${vs(d[1] * k[1])}</span>`, vs(d[0] * k[1])], [`Share ${aR(sumR(a) * g[2], "$")} in the ratio ${RT(...a)}`, `${aR(a[0] * g[2], "$")} and ${aR(a[1] * g[2], "$")}`, "w"], [`In ${RT(...b)}, the first one is ${vs(b[0] * g[3])}. The other one?`, vs(b[1] * g[3])], [`In ${RT(...c)}, the first one is what fraction of the whole?`, fr2(c[0], sumR(c))], [t3 ? `Share ${aR(sumR(t3) * g[0] * 2, "$")} in the ratio ${RT(...t3)}` : `How many boxes altogether for ${RT(...d)}?`, t3 ? t3.map(v => aR(v * g[0] * 2, "$")).join(", ") : String(sumR(d)), t3 ? "w" : ""]];
    return PRQ("fl" + JSON.stringify(z), { full:true, cc:"wsFlu", ask:"Quick ones.", steps:(L, key) => PARTS(Q, key), why:"" });
  }

  /* ---------- the page ---------- */
  const TYPES = [
    T_("A", "#1d4ed8", "#eff6ff", 2, "Write it, draw it", "A ratio in the order of the words, and a bar for each part.", "3 cats and 5 dogs: cats to dogs is 3 : 5", "Which one comes first?", SAFE(wRead), { max:15 }),
    T_("B", "#c2410c", "#fff7ed", 2, "How many more, or how many times?", "Two ways to compare the same two amounts.", "12 is 8 more than 4, and 3 times as much", "Subtract, or divide?", SAFE(wTimes), { max:12 }),
    T_("C", "#0f766e", "#f0fdfa", 2, "The same ratio", "Tables, boxes to colour, and missing numbers.", "2 : 3 = 4 : 6 = 20 : 30", "What do you multiply both by?", SAFE(wSame), { max:12 }),
    T_("D", "#6d28d9", "#faf5ff", 2, "Simplest form", "Join the boxes. From Medium: different units, decimals and fractions.", "6 : 9 = 2 : 3", "What goes into both?", SAFE(wSimp), { max:18 }),
    T_("E", "#0369a1", "#f0f9ff", 2, "A part of what?", "A part of the whole, or a part of the other part.", "2 : 3 means 2 fifths of the whole", "How many boxes altogether?", SAFE(wPart), { max:14 }),
    T_("F", "#be185d", "#fdf2f8", 1, "Which mix is stronger?", "Make the water the same, then compare the cordial.", "1 : 2 = 4 : 8, and that is stronger than 3 : 8", "Is the water the same?", SAFE(wMix), { max:10 }),
    T_("G", "#7c3aed", "#f5f3ff", 2, "Where does the amount go?", "All of the boxes, one bar, or the difference? Draw the bracket first.", "$24 more goes with the extra boxes", "What is the amount for?", SAFE(wPlace), { max:14 }),
    T_("H", "#15803d", "#f0fdf4", 2, "Share an amount", "The amount goes with all of the boxes. Three shares from Medium.", "$60 in the ratio 2 : 3: one box is $12", "How many boxes altogether?", SAFE(wShare), { max:14 }),
    T_("I", "#b45309", "#fffbeb", 2, "One part is known", "The amount goes with one of the bars.", "2 : 3, and the second is $60: one box is $20", "Whose boxes are they?", SAFE(wOneS), { max:14 }),
    T_("J", "#4338ca", "#eef2ff", 2, "The difference is known", "The amount goes with the extra boxes.", "2 : 5, and one is 36 more: one box is 12", "How many extra boxes?", SAFE(wDiff), { max:14 }),
    T_("K", "#0e7490", "#ecfeff", 2, "Draw the bars yourself", "All three kinds, mixed up, with no bars printed.", "read, draw, one box, answer", "Draw it first.", SAFE(wOwn), { max:12 }),
    T_("L", "#a16207", "#fefce8", 1, "Mixes, and ratios that change", "How much to add, a table of batches, what runs out first, before and after.", "8 L of blue in 2 : 3 needs 12 L of yellow", "What is one box worth now?", SAFE(wChg), { max:12 }),
    T_("M", "#1e40af", "#eff6ff", 1, "Scales on plans and maps", "One line, with the drawing above it and the real length below.", "1 : 200, so 1 cm is 2 m", "What does 1 cm stand for?", SAFE(wScale), { max:12 }),
    T_("N", "#166534", "#f0fdf4", 1, "In other places", "Angles, a perimeter, the hours in a day, a prize: find the total or the ratio first.", "angles in a triangle, 2 : 3 : 4: one box is 20°", "What is there to share?", SAFE(wUse), { max:8 }),
    T_("O", "#b91c1c", "#fef2f2", 1, "Spot the mistake", "Somebody’s reasoning to put right.", "“6 : 8 is the same as 4 : 6, because I took 2 from each”", "What went wrong?", SAFE(wMisR), { max:8 }),
    T_("P", "#7c2d12", "#fff7ed", 1, "Make one to fit", "Write a ratio, a mix or a total that works. At Spicy: always, sometimes or never?", "the same as 3 : 4, with both numbers more than 40", "Try, then test it.", SAFE(wMakeR), { max:6, na:LO, naWhy:"Medium and Spicy" }),
    T_("Q", "#475569", "#f8fafc", 1, "Fluency", "Eight quick ones from the whole topic.", "12 : 18 = 2 : 3", "Quick ones.", SAFE(wFluR), { max:12, off:true, tag:"extra", tagCls:"extra" })
  ];
  function example(o){
    OPTS = o; const S = "ABCDEFGHIJKLMNOPQ".split(""); if(!S.some(onT)) return "";
    if(!"GHIJKN".split("").some(onT) && "ABCDEF".split("").some(onT)) return exS(joinP([6, 9], 3, true).replace(/width="[\d.]+mm" height="([\d.]+)mm"/, 'width="62mm" height="17mm"'), "6 : 9 in simplest form", [["Join", "3 boxes into each big box", "3 goes into 6 and into 9"], ["Count", "2 big boxes and 3 big boxes", ""], ["So", RTq(6, 9) + " = " + RTq(2, 3), "nothing goes into both 2 and 3"]]);
    return exS(BARP([2, 3], { n:["Mia", "Zoe"], brk:[["all", "$60", KOK]], inb:() => "$12", w:HALFW }), `share $60 in the ratio ${RT(2, 3)}`, [["Where?", "$60 is for both of them", "all 5 boxes"], ["One box", "$60 ÷ 5 = $12", ""], ["Mia", "2 × $12 = $24", ""], ["Zoe", "3 × $12 = $36", ""], ["Check", "$24 + $36 = $60", ""]]);
  }
  startPage({ title:"Ratios with Bars", paper:"Ratios with Bars", code:() => "Stage 4 · MA4\u2011RAT\u2011C\u201101",
    types:TYPES, levels:LV_(["the bars and the bracket are drawn", "the bars are drawn, and you put the amount on them", "draw the bars; three shares, and different units", "fractions, before and after, and find what is missing first"]), example,
    yourTurn:ytR([["A", "Write a sentence about your class that has a ratio in it. Draw the bars."], ["B", "One plant grew from 10 cm to 20 cm, and another from 50 cm to 60 cm. Which grew more? Write two answers and a reason for each."], ["CD", `Write five ratios that are the same as ${RT(4, 6)}. Which one is in simplest form?`], ["E", `The ratio is ${RT(2, 3)}. Write two different fractions about it, and say what each one is a part of.`], ["F", "Write two cordial mixes that taste the same, and one that is a little stronger."], ["GHIJK", `Write three stories for the bars ${RT(2, 5)} and the number 70: one for the total, one for a part, and one for the difference.`], ["L", `A mix is ${RT(1, 4)}. You add one more cup of each. Is it stronger or weaker? Say how you know.`], ["M", "Choose a scale for a plan of your classroom that fits on this page. Say why it fits."], ["N", "Write a ratio problem about time that doesn’t say the total."], ["O", "Write a mistake that somebody could make with a ratio, and what you would say to them."]], ["Which question did you check in a second way? Say how.", "Write a question like one of these for a friend, and its answer."]),
    api:{} });
