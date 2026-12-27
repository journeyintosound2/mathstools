  /* =====================================================================
     VENN DIAGRAMS AND TWO-WAY TABLES (tools/probability-b-quiz/ws/vtt.js):
     the sections and their questions. One place for everything; the whole
     circle counts; the same people in a new picture; and, or, not; and
     what is counted twice.
     ===================================================================== */
  /* ---------- A: sort into the circles ---------- */
  const NMAX = 6000, capR = r => { const [k, n] = String(r.id).split(":"); return k === "f" ? `a factor of ${n} can’t be more than ${n}` : k === "l" ? `it has to be less than ${n}` : ""; };
  const nextIn = (L, c, from) => { for(let k = from + 1; k <= NMAX; k++) if(codeOf(L, { v:k, k:String(k), nm:String(k) }) === c) return k; return null; };
  const SAFEn = (L, c, from) => { try{ return nextIn(L, c, from); } catch(e){ return undefined; } };
  const TRX = { medium:TRI3.medium.concat([["odd", "m:5", "l:30"], ["m:3", "m:4", "l:30"], ["f:36", "odd", "g:3"], ["sq", "odd", "g:10"], ["m:3", "even", "l:25"], ["f:30", "odd", "g:4"]]), spicy:TRI3.spicy.concat([["m:4", "m:6", "g:25"], ["f:60", "m:3", "even"], ["d:3", "odd", "g:10"], ["sq", "f:36", "m:3"], ["d:4", "even", "l:25"], ["m:6", "f:36", "g:10"], ["p2", "sq", "g:5"], ["d:4", "m:5", "odd"]]) };
  function sort3(level, i, used){
    const z = uq(used, () => { const ids = pick(TRX[level === "spicy" ? "spicy" : "medium"]), L = ids.map(RU), G = upTo(8).map(() => []); upTo(44).forEach(k => { const x = IT("fm", k + 1); G[codeOf(L, x)].push(x); }); if(G.filter(g => g.length).length < 6) return null; const E = G.map((g, c) => shuffle(g).slice(0, c === 0 ? 2 : [1, 2, 4].includes(c) ? rnd(1, 2) : 1)), all = E.flat(); if(all.length < 8 || all.length > 12) return null; const m = E[7].length ? E[7][0].v : 0, nx = SAFEn(L, 7, m); const w = shuffle([45, 48, 49, 50, 60, 64, 72, 81, 90, 100, 105]).find(k => k !== nx && codeOf(L, IT("fm", k)) !== 7); let oth = 0; for(let k = nextIn(L, 7, 0); k && !oth; k = nextIn(L, 7, k)) if(k !== nx && !all.some(x => x.v === k)) oth = k; return nx && w ? { ids, L, E, all:mixN(all), nx, w, oth } : null; }, y => "A3" + y.ids.slice().sort());
    const els = Object.fromEntries(z.E.map((g, c) => [c, g.map(x => x.k)])), Z = { labs:z.L.map(labS), W:420, fs:17 };
    return DRQ("s3" + z.all.map(x => x.k), { full:true, ask:`Three rules, three circles. Write each number in its region: <span class="nw">${z.all.map(x => x.k).join(", ")}</span>.`, fig:() => vnP(Z, false, { k:.235, mx:100 }), figKey:() => vnP(Object.assign({}, Z, { elK:els }), true, { k:.235, mx:100 }), steps:(L, key) => NBL("Another number that fits all three rules:", z.nx, key, key && z.oth ? "(there are others)" : "") + (i % 4 > 1 || i % 4 === 1 && li_(level) === 3 ? QL(`Where would ${z.w} go? Say it in words.`, cap(REG3(z.L.map(q => cdH(q.lab)))(codeOf(z.L, IT("fm", z.w)))), key) : QL("How many regions are there, counting outside? How do you know?", `8: each rule is a yes or a no, and ${NW("2 × 2 × 2 = 8")}`, key)), why:"" });
  }
  function wSort(level, i, o, used){
    const li = li_(level); if(li === 3 || li === 2 && i % 2) return sort3(level, i, used);
    const z = uq(used, () => cardsN(level, { lo:8, hi:11 }), y => "A" + y.ids.slice().sort()), E = z.G.map(g => g.map(x => x.k)), gv = li === 0 ? [[], [E[1][0]], [], [E[3][0]]] : [[], [], [], []], Z = { labs:[labS(z.a), labS(z.b)], W:410, els:Object.fromEntries(gv.map((g, c) => [c, g])) }, rest = E.map((g, c) => g.filter(x => !gv[c].includes(x))), m = Math.max(...z.G[3].map(x => x.v)), nx = SAFEn([z.a, z.b], 3, m), no = [z.a, z.b].map(capR).find(Boolean);
    return DRQ("so" + z.all.map(x => x.k), { ask:`Write each number in its region: <span class="nw">${mixN(z.G.flat()).map(x => x.k).filter(k => !gv.flat().includes(k)).join(", ")}</span>.${li ? "" : ` (${listAnd(gv.flat())} are in already.)`}`, fig:() => vnP(Z, false), figKey:() => vnP(Object.assign({}, Z, { elK:Object.fromEntries(rest.map((g, c) => [c, g])) }), true), steps:(L, key) => li === 0 ? NBL("How many numbers fit both rules?", E[3].length, key) : QL("Is there a bigger number that fits both rules? If there is, write one.", nx ? `Yes. ${nx} is one` : `No: ${no}`, key), why:"" });
  }
  /* ---------- B: find the rule, find a number ---------- */
  function wRule(level, i, o, used){
    const li = li_(level);
    if(i % 2){ const z = uq(used, () => { const [a, b] = shuffle(pick(RPN[level])).map(RU), G = [[], [], [], []]; upTo(120).forEach(k => { const x = IT("fm", k + 1); G[codeOf([a, b], x)].push(x.k); }); return G.some(g => g.length < 2) ? null : { a, b, G }; }, y => "B2" + [y.a.id, y.b.id].sort()), Z = { labs:[labS(z.a), labS(z.b)], W:410 }, K = z.G.map(g => g.slice(0, 2));
      return DRQ("fn" + z.a.id + z.b.id, { ask:`Write ${li ? "two whole numbers" : "a whole number"} of your own in each of the four regions.`, fig:() => vnP(Z, false), figKey:() => vnP(Object.assign({}, Z, { elK:Object.fromEntries(K.map((g, c) => [c, li ? g : g.slice(0, 1)])) }), true), steps:(L, key) => key ? row(`<b class="gK wdK">Answers will be different.</b>`) : " ", why:"Test each number twice, once for each rule." }); }
    if(li < 2) return PQ1(used, [vnGuess], level, "B");
    const it = uq(used, () => vnGuess(level), y => "B" + y.pic.length + y.steps[0].opts.map(z => z.h).sort()), a = it.steps[0].opts.find(z => z.ok).h;
    return DRQ("gs" + stripT(it.pic).slice(0, 90), { ask:"One rule is missing. What could it be?", fig:() => picS(it.pic, .185), steps:(L, key) => (key ? ANS("The rule could be:", a, key) : PLINE("The rule could be:")) + QL("Write a number that would test your rule.", `One that could go either way, such as ${tst(it)}`, key), why:"Another rule is right too, if it fits every number inside and none outside." });
  }
  const tst = it => { const used = new Set((it.pic.match(/>(\d+)</g) || []).map(x => +x.slice(1, -1))); for(const k of [9, 12, 15, 25, 27, 30, 49]) if(!used.has(k)) return k; return 60; };
  /* ---------- C: which picture tells the truth? ---------- */
  const relP2 = k => svgQ(160, 116, `<rect x="3" y="3" width="154" height="110" rx="9" fill="#fff" stroke="${COLF.line}" stroke-width="2"/>` + RELC[k].map(([x, y, r], i) => [`<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${[KA, KB][i][0]}" stroke-width="3"/>`, r]).sort((a, b) => b[1] - a[1]).map(z => z[0]).join("") + ({ x:[[42, 63], [118, 63]], apart:[[42, 64], [118, 64]], ab:[[88, 69], [47, 63]], ba:[[47, 63], [88, 69]] }[k]).map(([x, y], i) => txG(x, y, "PQ"[i], 18, [KA, KB][i][0])).join(""), "relP", RELN[k]);
  function wTruth(level, i, o, used){
    const it = uq(used, () => vnPic(level), y => "C" + stripT(y.q)), k = it.key.replace(/^rel/, "").slice(0, -2), O = ["x", "ab", "ba", "apart"], a = RU(it.mq.a), b = RU(it.mq.b), th = THING[it.mq.tp][0];
    return DRQ("tr" + stripT(it.q), { cc:"wsRel", ask:`P is ${labQ(a)}, and Q is ${labQ(b)}. Ring the picture that is right for <b>every</b> ${th}.`, steps:(L, key) => `<div class="rel4 ind">${O.map(w => `<span class="relB${key && w === k ? " hitR" : ""}">${picS(relP2(w), .1, 16)}</span>`).join("")}</div>` + QL(L === 0 ? "How do you know?" : k === "x" ? `Give ${th === "shape" ? "a shape" : /^[aeiou]/.test(th) ? `an ${th}` : `a ${th}`} for each of the three parts.` : "How can you be sure that no part is missing?", PQ_(it.steps[0].why()), key) + (key || L < 2 ? "" : wls(1)), why:"" });
  }
  /* ---------- D: read a Venn diagram ---------- */
  const RDV = [["3", "1", "A", "0"], ["B", "2", "or", "a"], ["or", "x", "b", "0"], ["or", "x", "a", "2"]], RDC = [["1", "3"], ["A", "2"], ["or", "x"], ["a", "or"]];
  const chLab = (R, id) => `One ${R.one} is picked at random. The chance that they ${R.say[id]}:`;
  function readW(level, i, used, sig, pic){
    const li = li_(level), R = uq(used, () => { const R = li === 3 ? crwP() : crw(level); return dif(Object.values(R.n)) ? R : null; }, y => sig + y.A.lab + y.B.lab + y.N + y.n), T = li === 3 ? pick(pctN) : 0, V = id => T ? r6(R.V[id] * T / 100) : R.V[id], c = RDC[li][i % 2];
    return DRQ(sig + R.A.lab + R.B.lab + Object.values(R.n), { ask:li === 3 ? `These are percentages of ${T} ${nPp(R)}. How many…` : `${CR_(R)} How many…`, fig:() => pic(R), steps:(L, key) => RDP(RDV[li].map(id => [`${R.say[id]}?`, vs(V(id))]), key) + CHB(chLab(R, c), T ? R.V[c] : R.V[c], T ? 100 : R.N, L, key), why:li === 3 ? `Find the percentage first. Then ${R.V.or}% of ${T} is ${vs(V("or"))}.` : `${R.V.A} ${R.say.A}: the whole circle or column, with the ${R.n[3]} who said yes to both.` });
  }
  const wReadV = (level, i, o, used) => readW(level, i, used, "D", R => picS(vennQ(vnR(R)), .185));
  /* ---------- E, F: fill it in · sets and their symbols ---------- */
  const wFillV = (level, i, o, used) => PQ1(used, { sweet:[vnFill, vnFill, vnUn], mild:[vnFill, vnUn], medium:[vnFill, vnUn], spicy:[vnFill, vnUn] }[level], level, "E");
  function wSets(level, i, o, used){
    const li = li_(level), k = i % 3; if(k === 0) return PQ1(used, [vnTapS], level, "F"); if(k === 2) return PQ1(used, [vnSym], level, "F");
    const N = [10, 12, 15, 15][li], z = uq(used, () => { const [a, b] = shuffle(pick(RPN[level === "spicy" ? "medium" : level])).map(RU), C = upTo(N).map(k => codeOf([a, b], IT("fm", k + 1))), c = [0, 1, 2, 3].map(q => C.filter(x => x === q).length); return c.some(x => !x) || c[1] + c[3] > 7 || c[2] + c[3] > 7 ? null : { a, b, C }; }, y => "F" + [y.a.id, y.b.id].sort()), W = [["A", "B", "AnB", "AuB"], ["AnB", "AuB", "~A"], ["AnB", "~B", "An~B", "~(AuB)"], ["~(AnB)", "~An~B", "~Au~B"]][li], L_ = w => setB(z.C.map((c, i) => SETR[w].includes(c) ? i + 1 : 0).filter(Boolean));
    return DRQ("st" + z.a.id + z.b.id, { ask:`Use the numbers 1 to ${N}. A is the set of numbers that ${z.a.pp}. B is the set of numbers that ${z.b.pp}. List each set.${li < 2 ? SYMW : ""}`, steps:(L, key) => W.map(w => `<div class="mrow ind stR2"><span class="wd">${setW(w)} =</span>${key ? gK(L_(w)) : `<span class="ln"></span>`}</div>`).join("") + (li === 3 ? QL("Two of these are the same set. Which two, and why?", `${setW("~(AnB)")} and ${setW("~Au~B")}: everything except the overlap`, key) : ""), why:"" });
  }
  /* ---------- G, H: read a two-way table · fill one in ---------- */
  function wReadT(level, i, o, used){
    const li = li_(level); if(li && i % 2){ const z = uq(used, () => t3R(level), y => "G3" + y.M), a = rnd(0, 1), j = rnd(0, 2), k = (j + 1) % 3, v = q => q ? z.p.nv : z.p.v, L_ = [[`${AGW[j]} and ${v(a)} ${z.p.o}?`, z.M[a][j]], [`${AGW[k]}?`, z.c[k]], [`${v(1 - a)} ${z.p.o}?`, z.r[1 - a]]], u = z.c[k] + z.r[1 - a] - z.M[1 - a][k]; if(li >= 2) L_.push([`${AGW[k]} or ${v(1 - a)} ${z.p.o}, or both?`, u]);
      return DRQ("t3" + z.M, { ask:`Here are ${z.N} people at the fair. How many…`, fig:() => picS(tabQ(t3Q(z)), .2), steps:(L, key) => RDP(L_, key) + CHB(`One of them is picked at random. The chance that they ${AGW[j]} and ${v(a)} ${z.p.o}:`, z.M[a][j], z.N, L, key), why:li >= 2 ? `${NW(`${z.c[k]} + ${z.r[1 - a]} − ${z.M[1 - a][k]}`)} = ${u}: the box where they cross would be counted twice.` : "One box for ‘and’, a total for one answer." }); }
    return readW(level, i, used, "G", R => picS(tabQ(tabR(R)), .2));
  }
  const wFillT = (level, i, o, used) => PQ1(used, { sweet:[twFill, twBuild, twPeople], mild:[twFill, twBuild, twClue], medium:[twFill, twBuild, twClue, twMake], spicy:[twFill, twClue, twMake, twBuild] }[level], level, "H");
  /* ---------- I: the same people, a new picture ---------- */
  function wSame(level, i, o, used){
    const li = li_(level), R = uq(used, () => { const R = li === 3 ? crwP() : crw(level); return dif(Object.values(R.n)) ? R : null; }, y => "I" + y.A.lab + y.B.lab + y.n), t2v = i % 2 === 0, two = li >= 2, vB = two ? shuffle(["3", "1", "2", "0"]).slice(0, 2) : t2v ? li ? ["3", "1", "2", "0"] : ["1", "2", "0"] : [], TB = two ? ["3", "1", "2", "0"].filter(c => !vB.includes(c)).concat(["A", "B", "a", "b"]) : t2v ? [] : li ? ["3", "1", "2", "0", "A", "B", "a", "b", "N"] : ["3", "1", "2", "0", "N"];
    const pic = key => `<div class="two2">${tbP(tabR(R, bxs(R, TB)), key, { k:.21, mx:84 })}${vnP(vnR(R, vnBx(R, vB)), key, { k:.2, mx:82 })}</div>`;
    return DRQ("sm" + R.A.lab + R.B.lab + Object.values(R.n), { full:true, cc:"wsTw", ask:two ? `The table and the Venn diagram show the same ${nPp(R)}. Each one has what the other is missing. Finish both.` : t2v ? `Put the same ${nPp(R)} in the Venn diagram.` : `Put the same ${nPp(R)} in the table.`, fig:() => pic(false), figKey:() => pic(true), steps:(L, key) => i % 3 === 1 || li === 3 ? QL(li === 3 && i % 2 === 0 ? "Which picture would you use to find the chance of ‘one or the other, but not both’? Say why." : `Find the total for ‘${R.A.lab}’ in the table. Where is it in the Venn diagram?`, li === 3 && i % 2 === 0 ? "Either is right with a reason: the Venn diagram shows the two parts next to each other" : "The whole circle: the part on its own and the overlap together", key) : " ", why:`Yes and yes (${PCF(R)(R.n[3])}) is the overlap, and no and no (${PCF(R)(R.n[0])}) is outside.` });
  }
  /* ---------- J: and, or, not ---------- */
  const wWords = (level, i, o, used) => PQ1(used, { sweet:[aoTap, aoUp, aoName], mild:[aoTap, aoOpp, aoName, aoUp], medium:[aoTap, aoOpp, aoName, aoLeast], spicy:[aoTap, aoOpp, aoLeast, aoName] }[level], level, "J");
  /* ---------- K: can they both happen? ---------- */
  const EX2 = [[
    ["Roll a die once: an even number, and", "a 3", "3 is odd"], ["Pick one day: a Saturday, and", "a Wednesday", "one day has one name"], ["Draw a ticket from 1 to 20: more than 15, and", "less than 10", "no number is both"], ["Take one counter from a bag: red, and", "blue", "each counter has one colour"]
  ], [
    ["Draw a ticket from 1 to 30: a multiple of 6, and", "odd", "every multiple of 6 is even"], ["Pick one shape: a triangle, and", "a shape with 4 sides", "a triangle has 3 sides"], ["Flip two coins: two heads, and", "at least one tail", "two heads leaves no tails"], ["Pick one person: under 12, and", "18 or over", "nobody is two ages at once"]
  ], [
    ["Draw a ticket from 1 to 30: a square number, and", "prime", "a square number has a factor in the middle, and 1 isn’t prime"], ["Roll two dice: a total of 3, and", "a double", "3 is 1 and 2, or 2 and 1"], ["Flip three coins: at least two heads, and", "at least two tails", "there are only three coins"], ["Draw a ticket from 1 to 40: a factor of 25, and", "even", "1, 5 and 25 are all odd"]
  ], [
    ["Draw a ticket from 1 to 50: exactly 3 factors, and", "a multiple of 6", "only 4, 9, 25 and 49 have exactly 3 factors"], ["Roll two dice: a product of 12, and", "a total of 9", "3 and 4 add to 7, and 2 and 6 add to 8"], ["Pick a whole number: it leaves 1 when it is divided by 4, and", "it is even", "one more than a multiple of 4 is odd"]
  ]];
  function wExcl(level, i, o, used){
    const li = li_(level); if(i % 2 === 0) return PQR(used, li < 2 ? [aoExc] : [aoCmp, aoExc], level, "K", { full:true });
    const L_ = shuffle(EX2[li]).filter(z => !used.has("K2" + z[0])).slice(0, li === 3 ? 2 : 2); if(!L_.length) throw OUTQ; L_.forEach(z => used.add("K2" + z[0]));
    return DRQ("ex" + L_.map(z => z[0]), { full:true, ask:"Finish each pair so that the two are <b>mutually exclusive</b>: they can never both happen at once.", steps:(L, key) => L_.map(([a, b, w]) => key ? row(`<span class="wd">${a}</span>`, `<b class="gK wdK">${b}</b>`) : `<div class="mrow ind"><span class="wd">${a}</span><span class="ln"></span></div>`).join("") + QL(`Now change the first pair so that both can happen.`, "Answers will be different", key), why:`Answers will be different. These work because ${L_.map(z => z[2]).join(", and ")}.` });
  }
  /* ---------- L: the chance of this or that ---------- */
  function wOr(level, i, o, used){
    const li = li_(level); if(i % 2 || li === 3 && i % 3) return PQ1(used, { sweet:[aoTix, aoJust], mild:[aoJust, aoTix, aoAdd], medium:[aoAdd, aoTix, aoMost], spicy:[aoAdd, aoMost, aoMake, aoTix] }[level], level, "L");
    const z = uq(used, () => tkP(level, (m, x, y, n) => m > 0 && x + y - m < n && x !== m && y !== m), y => "L" + [y.a, y.b].sort() + y.n), A = z.A.length, B = z.B.length, M = z.M.length, els = { 1:z.A.filter(v => !z.M.includes(v)), 2:z.B.filter(v => !z.M.includes(v)), 3:z.M }; void els;
    return DRQ("or" + z.a + z.b + z.n, { ask:`Tickets are numbered 1 to ${z.n}, and one is drawn. You win if it is <b>${RL[z.a].s} or ${RL[z.b].s}</b>.`, steps:(L, key) => (li < 2 ? NBL(`How many are ${plR(z.a)}?`, A, key) + NBL(`How many are ${plR(z.b)}?`, B, key) : "") + PLINEK("Tickets that fit both:", listAnd(z.M), key) + (L <= 1 ? SENP(`${WD0("Winners:")}&ensp;${[A, B].map(v => key ? gK(v) : BX("n1")).join(" + ")} − ${key ? gK(M) : BX("n1")} = ${key ? gK(z.u) : BX("n1")}`) : NBL("Tickets that win:", `${A} + ${B} − ${M} = ${z.u}`, key)) + CHB("Chance of a win:", z.u, z.n, L, key), why:`Take away the ${M} that ${M === 1 ? "was" : "were"} counted twice.` });
  }
  const PLINEK = (lab, a, key) => key ? row(`<span class="wt">${lab}</span>`, `<b class="gK wdK">${a}</b>`) : PLINE(lab);
  /* ---------- M: the fewest and the most ---------- */
  const wLeast = (level, i, o, used) => PQ1(used, [vnLeast, twLeast], lwL(level), "M");
  /* ---------- N, O: mistakes · always, sometimes, never ---------- */
  const wMis = (level, i, o, used) => PQ1(used, [vnMis, twWrong, aoMis, twMis], level, "N", { full:true });
  const wAsn = (level, i, o, used) => PQR(used, [vnAsn, twAsn, aoAsn], lwL(level), "O", { full:true });
  /* ---------- P: ask your own class ---------- */
  function wAskP(level, i, o, used){
    if(used.has("P")) return null; used.add("P"); const T_a = { R:["Yes to B", "No to B"], C:["Yes to A", "No to A"], v:() => null }, V_a = { labs:["A", "B"], big:true };
    return DRQ("ask", { full:true, cc:"wsStr", ask:"Ask two yes-or-no questions of at least 20 people. Choose questions that nobody minds answering.", steps:(L, key) => key ? row(`<b class="gK wdK">Answers will be different. Check that the four groups add to the number of people asked, that the table and the Venn diagram match, and that each chance after ‘if’ uses only that group.</b>`) : `<div class="p2L">${PLINE("Question A:")}${PLINE("Question B:")}</div><div class="prfH ind">Tally the four groups as people answer.</div><table class="tblP ind frT taT"><tr>${["Yes to both", "Only A", "Only B", "No to both"].map(t => `<th>${t}</th>`).join("")}</tr><tr>${"<td></td>".repeat(4)}</tr></table><div class="prfH ind">Show the same people in both pictures.</div><div class="two2">${tbP(T_a, false, { k:.21, mx:84 })}${vnP(V_a, false, { k:.2, mx:82 })}</div>` + PLINE("The chance that somebody picked from this class said yes to A or B, or both:") + PLINE("If somebody said yes to A, the chance that they said yes to B:") + QL("What surprised you? Would another class give the same answers? Say why.", "", false) + wls(2), why:"" });
  }
  /* ---------- Q: fluency ---------- */
  function wFlu(level, i, o, used){
    const li = li_(level), R = uq(used, () => { const R = crw(lwL(level) === "mild" ? "mild" : "medium"); return dif(Object.values(R.n)) ? R : null; }, y => "Q" + y.n + y.A.lab), [a, b] = uq(used, () => [pick([20, 35, 45, 60]), pick([10, 15, 25, 30])], y => "Qp" + y), P_ = v => li < 2 ? `${v}%` : vs(r6(v / 100)), m = b === 10 ? 5 : pick([5, 10]);
    const A = R.a, B = R.b, M = R.m, N = R.N, t = pick([[20, "a multiple of 6", 3], [20, "a square number", 4], [30, "a prime number", 10], [30, "a factor of 30", 8], [24, "a multiple of 5", 4]]);
    const Q = [[`${A} in one circle, ${M} of them in the overlap. In that part only?`, A - M], [`Circles of ${A} and ${B}, ${M} in both. In at least one?`, A + B - M], [`${N} people, ${A + B - M} in at least one circle. Outside?`, N - (A + B - M)], [`A row has ${R.n[3]} and ${R.n[2]}. Its total?`, R.n[3] + R.n[2]], [`A chance of ${P_(a)}. The chance of ‘not’?`, P_(100 - a)], [`Mutually exclusive: ${P_(a)} and ${P_(b)}. One or the other?`, P_(a + b)], [`${P_(a)}, ${P_(b)}, and both is ${P_(m)}. One or the other?`, P_(a + b - m)], [`Tickets 1 to ${t[0]}. The chance of ${t[1]}?`, cntF(t[2], t[0])]];
    return DRQ("fl" + R.n + a + b, { full:true, cc:"wsFlu", ask:"Quick ones.", steps:(L, key) => PARTS(Q, key), why:"" });
  }

  /* ---------- the page ---------- */
  const TYPES = [
    T_("A", "#1d4ed8", "#eff6ff", 2, "Sort into the circles", "Two rules and a list of numbers. Three circles from Medium.", "18 is even and a multiple of 3: the overlap", "Test each number twice.", SAFE(wSort), { max:8 }),
    T_("B", "#0369a1", "#f0f9ff", 2, "Find the rule, find a number", "A rule is missing, then the numbers are.", "16, 1 and 25: square numbers?", "One number that doesn’t fit is enough.", SAFE(wRule), { max:12 }),
    T_("C", "#0f766e", "#f0fdfa", 2, "Which picture tells the truth?", "Overlapping, apart, or one inside the other, and how you know.", "prime and odd: they overlap, and 2 is prime only", "Is any part always empty?", SAFE(wTruth), { max:9 }),
    T_("D", "#6d28d9", "#faf5ff", 2, "Read a Venn diagram", "How many, then the chance. Percentages at Spicy.", "10 + 13 can roll their tongue", "The whole circle counts, overlap and all.", SAFE(wReadV), { max:14 }),
    T_("E", "#c2410c", "#fff7ed", 2, "Fill in a Venn diagram", "From sentences. Start in the middle.", "26 and 43 with 16 in both", "Start with the people in both.", SAFE(wFillV), { max:14 }),
    T_("F", "#4338ca", "#eef2ff", 3, "Sets and their symbols", "∩, ∪ and ′: shade it, list it, name it.", "A ∩ B′: in A, but not in B", "∩ is and, ∪ is or, ′ is not.", SAFE(wSets), { max:9 }),
    T_("G", "#0e7490", "#ecfeff", 2, "Read a two-way table", "Boxes, totals and chances. Three columns from Mild.", "one box for ‘and’, a total for one answer", "Which box, or which total?", SAFE(wReadT), { max:14 }),
    T_("H", "#a21caf", "#fdf4ff", 2, "Fill in a two-way table", "Gaps, sentences, and which clue is worth having.", "row: 14 + ? = 44", "Find a line with one gap.", SAFE(wFillT), { max:14 }),
    T_("I", "#15803d", "#f0fdf4", 1, "The same people, a new picture", "Change a table into a Venn diagram, and back.", "yes and yes is the overlap", "Nobody moves. Only the picture changes.", SAFE(wSame), { max:8 }),
    T_("J", "#7c3aed", "#f5f3ff", 2, "And, or, not", "Who fits the words? At least and at most from Medium.", "‘or’: one, the other, or both", "Test one person from each group.", SAFE(wWords), { max:14 }),
    T_("K", "#be185d", "#fdf2f8", 1, "Can they both happen?", "Mutually exclusive or not, and pairs of your own.", "one die: a 2 and a 5", "Try to find one thing that is both.", SAFE(wExcl), { max:4 }),
    T_("L", "#b45309", "#fffbeb", 2, "The chance of this or that", "Add, then take away what was counted twice.", "10 + 6 − 4 = 12 winners", "Has anything been counted twice?", SAFE(wOr), { max:12 }),
    T_("M", "#334155", "#f8fafc", 1, "The fewest and the most", "What the totals alone can tell you.", "60 and 55 of 100: at least 15 in both", "Will they fit without an overlap?", SAFE(wLeast), { max:8 }),
    T_("N", "#dc2626", "#fef2f2", 1, "Spot the mistake", "Somebody’s work to put right.", "“18 and 17 had some, so that is 35 people”", "What went wrong?", SAFE(wMis), { max:10 }),
    T_("O", "#1e40af", "#eff6ff", 1, "Always, sometimes or never?", "Statements to test with small numbers.", "“A ∪ B has more things in it than A”", "Can you find one that breaks it?", SAFE(wAsn), { max:4 }),
    T_("P", "#0f766e", "#f0fdfa", 1, "Ask your own class", "A page to do: two questions, four groups, two pictures.", "a pet? a bike?", "Ask at least 20 people.", SAFE(wAskP), { max:1, off:true, tag:"project", tagCls:"extra" }),
    T_("Q", "#475569", "#f8fafc", 1, "Fluency", "Eight quick ones from the whole topic.", "26 + 43 − 16 = 53", "Quick ones.", SAFE(wFlu), { max:12, off:true, tag:"extra", tagCls:"extra" })
  ];
  const EXR = crowdR({ th:["hat", "bal"], N:30, a:14, b:11, m:5 });
  function example(o){
    OPTS = o; if(!"ABCDEFGHIJKLMNO".split("").some(onT)) return "";
    const venn = "CDEFMN".split("").some(onT), sort = "AB".split("").some(onT), tab = "GHI".split("").some(onT), or = "JKLO".split("").some(onT);
    if(tab && !venn && !sort) return exS(picS(tabQ(tabR(EXR)), .165, 62), "30 people: 14 have a hat, 11 a balloon, 5 both.", [["Put in", "5, 14, 11 and 30", "the numbers you are told"], ["A line with one gap", "14 − 5 = 9", "a hat, but no balloon"], ["Then", "30 − 14 = 16, 16 − 6 = 10", "every row and column adds up"]]);
    if(or && !venn && !sort && !tab) return exS("", "tickets 1 to 20. What is the chance of a multiple of 5 or an even number?", [["Even", "10 tickets", "2, 4, 6, … 20"], ["Multiple of 5", "4 tickets", "5, 10, 15, 20"], ["Both", "2 tickets", "10 and 20 have been counted twice"], ["So", `10 + 4 − 2 = 12, and ${cntF(12, 20)}`, ""]]);
    if(sort && !venn && !tab) return exS(picS(vennQ({ labs:["Even", "Multiple of 3"], els:{ 0:["7"], 1:["8"], 2:["15"], 3:["18"] }, W:380 }), .15, 56), "where do 7, 8, 15 and 18 go?", [["18", "even, and a multiple of 3", "the overlap"], ["8 and 15", "one rule each", "that circle only"], ["7", "neither rule", "outside, but still in the box"]]);
    return exS(picS(vennQ(vnR(EXR)), .15, 60), "30 people: 14 have a hat, 11 a balloon, 5 both.", [["Middle", "5", "start with both"], ["Hat only", "14 − 5 = 9", "the whole circle is 14"], ["Balloon only", "11 − 5 = 6", ""], ["Outside", "30 − 20 = 10", "9 + 5 + 6 = 20 are inside"]]);
  }
  startPage({ title:"Venn Diagrams and Two-way Tables", paper:"Venn Diagrams and Two-way Tables", code:() => "Stage 5 · MA5\u2011PRO\u2011P\u201101",
    types:TYPES, levels:LV_(["small crowds, and some done for you", "more to fill in, and ‘not’", "three circles, percentages and symbols", "work back, and explain"]), example,
    yourTurn:turnOn([["AB", "Choose two rules so that the overlap is always empty."], ["C", "Write two rules where one circle is inside the other."], ["DE", "Change one number in a Venn diagram so that nobody is outside."], ["F", "Shade a Venn diagram, then write its symbols."], ["GH", "Make a two-way table with two gaps that a friend can fill in, and one with two gaps that they can’t."], ["I", "Draw the picture that wasn’t used for one of these questions."], ["JK", "Write an announcement with ‘or’ that some people could read two ways."], ["L", "Choose two rules for tickets 1 to 20 so that every ticket wins."], ["M", "Write two percentages where at least half must have said yes to both."]], ["Which question did you check in a second way? Say how.", "Write a question like one of these for a friend, and its answer."]),
    api:{} });
