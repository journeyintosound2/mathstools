  /* =====================================================================
     MULTIPLYING AND DIVIDING INTEGERS (tools/integers-quiz/ws/mdi.js): the
     sections and their questions. Multiplying and dividing first, then
     brackets and stories.
     ===================================================================== */
  /* ---------- A: groups of a negative number ---------- */
  function wGrp(level, i, o, used){
    const li = li_(level); if(li >= 2){ if(i % 2) return iq(used, li > 2 ? [asI(mdRat, "medium"), asI(mdGrp, "medium")] : [asI(mdGrp, "medium"), asI(mdRat, "medium")], level, "A");
      const [m, n, t] = uq(used, () => { const m = rnd(li > 2 ? 6 : 3, 9), n = rnd(li > 2 ? 21 : 11, li > 2 ? 79 : 29), t = Math.floor(n / 10) * 10; return n - t > 1 && n - t !== m ? [m, n, t] : null; }, z => "A" + z.join()), r = n - t;
      return PIN("sp" + m + "|" + n, { ask:`Split ${IN(-n)} into ${IN(-t)} and ${IN(-r)}, to work out ${mH(m, -n)}.`, steps:(L, key) => row(`<span class="nwf">${mT(m, -t)} = ${DFR(vs(-m * t), key)}</span>`) + row(`<span class="nwf">${mT(m, -r)} = ${DFR(vs(-m * r), key)}</span>`) + row(`<span class="nwf">so ${mT(m, -n)} = ${DFR(vs(-m * n), key)}</span>`), why:"" }); }
    if(i % 3 === 2) return iq(used, [mdArr, asI(mdSay, "mild")], level, "A");
    const [m, n] = uq(used, () => { const m = rnd(2, li ? 6 : 4), n = rnd(2, li ? 6 : 5); return m !== n && m * n <= (li ? 24 : 16) ? [m, n] : null; }, z => "A" + z.join()), w = winI([-m * n], 13), hops = upTo(m).map(j => [-n * j, -n * (j + 1), vs(-n), COLI.neg, 0]);
    return PIN("gr" + m + "|" + n, { ask:`Draw ${m} jumps of ${IN(-n)}, starting at 0.`, fig:() => ARWL(hops, w, false), figKey:() => ARWL(hops, w, true), steps:(L, key) => (L === 0 ? row(`<span class="nwf">${key ? gK(bkH(EX(upTo(m).map(() => -n), upTo(m - 1).map(() => "+")))) : LNF("w")}</span>`) : "") + row(`<span class="nwf">${mT(m, -n)} = ${DFR(vs(-m * n), key)}</span>`), why:"" });
  }
  /* ---------- B: the opposite of groups ---------- */
  function wOpp(level, i, o, used){
    const li = li_(level); if(li === 3) return iq(used, [mdZer, asI(mdWhy, "medium")], level, "B"); if(i % 2) return iq(used, { sweet:[mdSay, mdNeg], mild:[mdNeg], medium:[mdWhy] }[level], level, "B");
    const n = uq(used, () => pick([-1, -1, 1]) * rnd(li ? 3 : 2, li > 1 ? 12 : li ? 9 : 5), z => "B" + z), R = [3, 2, 1, 0, -1, -2, -3], give = li > 1 ? 1 : 3;
    return PIN("pt" + n, { ask:"Follow the pattern down the table.", steps:(L, key) => ROWS(["", "Answer"], R.map((m, j) => [mH(m, n), j < give ? vs(m * n) : { a:m ? vs(m * n) : "0" }]), key, "ptT") + (key ? row(WD0("Each time it goes"), gK(`${n < 0 ? "up" : "down"} ${absI(n)}`)) : PLINE("Each time it goes")), why:"" });
  }
  /* ---------- C: multiplication grids ---------- */
  function wGrid(level, i, o, used){
    const li = li_(level), hard = li >= 2, z = uq(used, () => { const f = (n, a) => some(n, -a, a, L => L.every(v => absI(v) > 1) && new Set(L.map(absI)).size === n && L.filter(v => v < 0).length >= 2 && L.some(v => v > 0)), T = f(5, li ? 12 : 6), S1 = f(3, li ? 9 : 5); return T && S1 ? { T, S:S1 } : null; }, y => "C" + y.T + "|" + y.S), { T, S:S1 } = z;
    if(!hard) return PIN("gd" + T + S1, { full:true, ask:"Multiply the number at the side by the number at the top.", steps:(L, key) => ROWS(["×", ...T.map(vs)], S1.map(s => [vs(s), ...T.map(t => ({ a:vs(s * t) }))]), key, "mgT"), why:"" });
    /* the headers are missing: enough is printed to find each one in turn */
    const g = [[0, 0], [1, 0], [2, 1], [0, 1], [1, 2], [2, 3], [0, 4]], on = (r, c) => g.some(x => x[0] === r && x[1] === c);
    return PIN("gx" + T + S1, { full:true, ask:"Each number inside is the one at the side times the one at the top. Fill in everything that is missing.", steps:(L, key) => `<table class="tblP ind frT mgT"><tr><th class="tq">×</th>${T.map((t, j) => `<th>${j ? key ? gK(vs(t)) : "" : vs(t)}</th>`).join("")}</tr>${S1.map((s, r) => `<tr><td class="tq">${key ? gK(vs(s)) : ""}</td>${T.map((t, c) => `<td>${on(r, c) ? vs(s * t) : key ? gK(vs(s * t)) : ""}</td>`).join("")}</tr>`).join("")}</table>`, why:"Divide a number inside by the header you know." });
  }
  /* ---------- D: divide by undoing a multiplication ---------- */
  function wDiv(level, i, o, used){
    const li = li_(level); if(i % 2) return iq(used, { sweet:[mdDiv, mdAsk], mild:[mdAsk, mdDiv], medium:[mdDiv], spicy:[asI(mdDiv, "medium")] }[level], level, "D");
    const mx = [6, 9, 12, 25][li], R = uq(used, () => { const L = upTo(4).map(j => { const m = nz(-mx, mx), n = nz(-9, 9); return absI(m) > 1 && absI(n) > 1 && absI(m) !== absI(n) && (m < 0 || n < 0) ? [m, n] : null; }); return L.every(Boolean) && L.some(z => z[0] < 0 && z[1] < 0) && new Set(L.map(z => absI(z[0] * z[1]))).size === 4 ? L : null; }, L => "D" + L.join("|"));
    return PIN("fm" + R.join("|"), { full:true, ask:li ? "Fill in the product. Then use it for the two divisions." : "Use each multiplication to work out the two divisions.", steps:(L, key) => ROWS(["Multiply", "Then divide", "And divide"], R.map(([m, n]) => { const p = m * n, f = (h, v) => `${h.replace(/<\/span>$/, "")} = ${key ? gK(vs(v)) : ""}</span>`; return [li ? f(mH(m, n), p) : mH(m, n, p), li ? key ? f(dH(p, m), n) : `<span class="dvB">${" ".repeat(1)}÷ ${nB(m)} =</span>` : f(dH(p, m), n), li ? key ? f(dH(p, n), m) : `<span class="dvB">${" ".repeat(1)}÷ ${nB(n)} =</span>` : f(dH(p, n), m)]; }), key, "fmT"), why:"Dividing undoes multiplying." });
  }
  /* ---------- E: the sign first ---------- */
  function wSgn(level, i, o, used){
    const li = li_(level); if(li === 3 && i % 2) return iq(used, [mdMany, mdLett], level, "E");
    const R = uq(used, () => { const f = n => until(() => upTo(n).map(() => pick([-1, -1, 1]) * rnd(n > 3 ? 1 : 2, n > 3 ? 4 : li ? 6 : 9)), L => L.some(v => v < 0) && absI(prodL(L)) <= 120 && L.filter(v => absI(v) === 1).length < 2 && !(n === 2 && absI(L[0]) === absI(L[1]))); const K = [[2, 2, 2, 2, 2], [2, 3, 3, 3, 3], [3, 3, 4, 4, 4], [4, 4, 4, 5, 5]][li].map(f); return [2, 3].includes(K.filter(L => sgnL(L) < 0).length) ? K : null; }, L => "E" + L.join("|"));
    return PIN("ch" + R.join("|"), { full:true, ask:"Decide the sign first. Then work out the size.", steps:(L, key) => ROWS(["", "How many are negative?", "Positive or negative?", "Answer"], R.map(L1 => [chH(L1), { a:L1.filter(v => v < 0).length }, { a:cap(sgW(prodL(L1))) }, { a:vs(prodL(L1)) }]), key, "chT"), why:"Every negative number turns it round once. An even number of turns ends on the positive side." });
  }
  /* ---------- F: missing numbers · G: rates · H: two minus signs ---------- */
  const wMissM = oneI({ sweet:[asI(mdMiss, "mild")], mild:[mdMiss], medium:[mdMiss, asI(mdPyr, "spicy")], spicy:[mdPyr, mdMiss, mdPairs] }, "F");
  const wRate = oneI({ sweet:[mdRat], mild:[mdRat], medium:[asI(mdRat, "medium"), mdRate2], spicy:[mdRate2] }, "G", { full:true });
  const wTwoM = oneI({ sweet:[mdSort], mild:[asI(mdSrt, "medium"), mdSort], medium:[mdSrt, mdSame], spicy:[mdLett, asI(mdSame, "medium")] }, "H");
  /* ---------- I: what comes first? ---------- */
  const wFirst = oneI({ sweet:[boFirst, boVal], mild:[boVal, boFirst], medium:[boVal], spicy:[boVal, boMissN] }, "I");
  /* ---------- J: brackets ---------- */
  const wBrk = oneI({ sweet:[boTwo, boPut, boNeed], mild:[boPut, boNeed, boTwo], medium:[boPut, boNeed], spicy:[boPut, boGreat] }, "J");
  /* ---------- K: the fraction bar ---------- */
  const wBar = oneI({ sweet:[boBar, boLine], mild:[boBar, boLine], medium:[boRow, boBar], spicy:[boRev, asI(boBar, "medium"), boRow] }, "K");
  /* ---------- L: one line for a story ---------- */
  const wSto = oneI({ sweet:[boSto], mild:[boSto], medium:[boSto, boMean, boWrite], spicy:[boFit, boWrite, asI(boMean, "medium")] }, "L", { full:true });
  /* ---------- M: estimate, then the calculator ---------- */
  const wCal = oneI({ sweet:[boRough], mild:[boRough, boKeys], medium:[mdCalc, boCal], spicy:[boCal, boSlp] }, "M", { full:true });
  /* ---------- N: spot the mistake · O: always, sometimes, never · P: make one · Q: in other topics ---------- */
  const wMisM = oneI({ sweet:[boMis, asI(mdMis, "mild")], mild:[mdMis, boMis], medium:[mdMis, boMis], spicy:[mdMis, boMis] }, "N", { full:true });
  const wAsnM = (level, i, o, used) => iq(used, [asI(mdAsn, "spicy"), asI(boAsn, "spicy")], level, "O", { full:true });
  const wMakeM = (level, i, o, used) => iq(used, [asI(mdMake, "spicy"), asI(boMakeN, "spicy"), asI(mdCards, "spicy")], level, "P", { full:true });
  const wTop = oneI({ sweet:[mxPln, mxSeq], mild:[mxSub, mxPln, mxRule, asI(mxMean, "mild")], medium:[mxSub, mxPln, mxMoney, mxEqn], spicy:[mxEqn, mxSub, mxRule, mxMean] }, "Q", { full:true });
  /* ---------- R: fluency ---------- */
  function wFluM(level, i, o, used){
    const m = [6, 9, 12, 12][li_(level)], z = uq(used, () => { const L = upTo(12).map(() => rnd(2, m)); return L[0] !== L[1] && L[2] !== L[3] && L[4] !== L[5] && L[6] !== L[7] && L[9] * L[10] !== L[8] ? L : null; }, y => "R" + y.join()), [a, b, c, d, e, f, g, h, j, k, l, p] = z, e_ = h1 => h1.replace(/<\/span>$/, " =</span>"), li = li_(level);
    const Q = [[e_(mH(-a, b)), vs(-a * b)], [e_(mH(-c, -d)), vs(c * d)], [e_(dH(-e * f, f)), vs(-e)], [e_(dH(-g * h, -h)), vs(g)], [`${bkH(EX([j, -k, l], ["+", "*"]))} =`, vs(j - k * l)], [`${bkH(EX([j, -k - j, l], ["+", "*"], [[0, 1]]))} =`, vs(-k * l)], li ? [e_(chH([-2, -p, -3])), vs(-6 * p)] : [e_(mH(p, -p)), vs(-p * p)], [`<span class="nw eqn">? ${BK["*"]} ${nB(-l)} = ${vs(l * p)}</span>`, vs(-p)]];
    return PIN("fl" + z.join(), { full:true, cc:"wsFlu", ask:"Quick ones.", steps:(L, key) => PARTS(Q, key), why:"" });
  }

  /* ---------- the page ---------- */
  const TYPES = [
    T_("A", "#1d4ed8", "#eff6ff", 2, "Groups of a negative number", "Jumps to draw, and tiles. Larger numbers are split into two parts.", "4 × (−3) is 4 groups of −3: −12", "How many groups?", SAFE(wGrp), { max:15 }),
    T_("B", "#6d28d9", "#faf5ff", 2, "The opposite of groups", "Follow a pattern past zero, and say why the sign changes.", "(−3) × (−4) is the opposite of 3 groups of −4: 12", "What does the first minus say?", SAFE(wOpp), { max:12 }),
    T_("C", "#c2410c", "#fff7ed", 1, "Multiplication grids", "A grid to fill in. From Medium, most of the headers are missing too.", "side × top", "The sign, then the size.", SAFE(wGrid), { max:6 }),
    T_("D", "#0f766e", "#f0fdfa", 1, "Divide: undo a multiplication", "One multiplication gives two divisions.", "(−3) × (−4) = 12, so 12 ÷ (−3) = −4", "What times it makes it?", SAFE(wDiv), { max:12 }),
    T_("E", "#0369a1", "#f0f9ff", 1, "The sign first", "Two to five factors: how many of them are negative?", "(−2) × 3 × (−5): two turns, so it is positive", "How many turns?", SAFE(wSgn), { max:8 }),
    T_("F", "#4338ca", "#eef2ff", 2, "Missing numbers", "A gap in a × or ÷ sentence, and walls of products.", "? × (−6) = 42", "Undo it.", SAFE(wMissM), { max:16 }),
    T_("G", "#b45309", "#fffbeb", 1, "Rates: from now, and ago", "Going up or down evenly, before now and after.", "falling 3 each hour, 4 hours ago: (−4) × (−3) = 12", "Which sign says ago?", SAFE(wRate), { max:12 }),
    T_("H", "#dc2626", "#fef2f2", 1, "Two minus signs", "When is it positive? It depends on what each sign is doing.", "−3 − 4 = −7, but (−3) × (−4) = 12", "What is each sign doing?", SAFE(wTwoM), { max:8 }),
    T_("I", "#15803d", "#f0fdf4", 2, "What comes first?", "A multiplication or a division is one amount. Work it out before you add.", "−6 + 4 × (−2) = −6 + (−8) = −14", "Which part is one amount?", SAFE(wFirst), { max:20 }),
    T_("J", "#be185d", "#fdf2f8", 2, "Where do the brackets go?", "With and without, needed or not, and brackets to put in.", "(2 + 3) × (−4) = −20", "What has to come first?", SAFE(wBrk), { max:18 }),
    T_("K", "#7c3aed", "#f5f3ff", 2, "The fraction bar", "It holds the top together, and the bottom too. Then write it on one line.", "(−10 + 4) ÷ 2 = −3", "What does the bar do?", SAFE(wBar), { max:16 }),
    T_("L", "#7c2d12", "#fff7ed", 1, "One line for a story", "What happens once, and what happens every time? The mean as well.", "$20, then $6 less each day: 20 + 5 × (−6)", "Once, or every time?", SAFE(wSto), { max:12 }),
    T_("M", "#0e7490", "#ecfeff", 1, "Estimate, then calculate", "The sign and the size first. With a calculator from Medium.", "about (−80 + 20) ÷ (−4) = 15", "About how much?", SAFE(wCal), { max:12 }),
    T_("N", "#b91c1c", "#fef2f2", 1, "Spot the mistake", "Somebody’s reasoning to put right.", "“we multiply before we divide”", "What went wrong?", SAFE(wMisM), { max:8 }),
    T_("O", "#1e40af", "#eff6ff", 1, "Always, sometimes or never?", "Statements to test with integers of your own.", "“A product is greater than its first number”: sometimes", "Can you find one that breaks it?", SAFE(wAsnM), { max:4, na:LO, naWhy:"Medium and Spicy" }),
    T_("P", "#a16207", "#fefce8", 1, "Make one to fit", "The answer is given. Find integers, signs and brackets that make it.", "a product of −24 and a sum of 5", "Try, then change one.", SAFE(wMakeM), { max:6, na:LO, naWhy:"Medium and Spicy" }),
    T_("Q", "#166534", "#f0fdf4", 1, "In other topics", "Substituting, points on the number plane, rules, equations, profit and loss.", "a = −3: 5 − 2a = 11", "The same four operations.", SAFE(wTop), { max:12 }),
    T_("R", "#475569", "#f8fafc", 1, "Fluency", "Eight quick ones from the whole topic.", "(−7) × (−6) = 42", "Quick ones.", SAFE(wFluM), { max:12, off:true, tag:"extra", tagCls:"extra" })
  ];
  function example(o){
    OPTS = o; if(!"ABCDEFGHIJKLMNOPQR".split("").some(onT)) return "";
    if("IJKLM".split("").some(onT) && !"ABCDEFGH".split("").some(onT)) return exS("", "5 − (−3 + 9) ÷ 2", [["Brackets", "−3 + 9 = 6", "they say what comes first"], ["One amount", "6 ÷ 2 = 3", "a division, so before the −"], ["So", "5 − 3 = 2", ""], ["Without them", "5 − (−3) + 9 ÷ 2 = 12.5", "a different answer"]]);
    return exS(ARWL([[0, -4, vs(-4), "#fdba74", 0], [-4, -8, vs(-4), "#fdba74", 0], [-8, -12, vs(-4), "#fdba74", 0], [0, 4, "4", COLI.pos, 0], [4, 8, "4", COLI.pos, 0], [8, 12, "4", COLI.pos, 0]], [-13, 13], true).replace(/width="[\d.]+mm" height="[\d.]+mm"/, 'width="86mm" height="16.500mm"'), "(−3) × (−4)", [["It says", "the opposite of 3 groups of −4", ""], ["3 groups", "3 × (−4) = −12", ""], ["The opposite", "12", "the other side of zero"], ["So", "(−3) × (−4) = 12", ""]]);
  }
  startPage({ title:"Multiplying and Dividing Integers", paper:"Multiplying and Dividing Integers", code:() => "Stage 4 · MA4\u2011INT\u2011C\u201101",
    types:TYPES, levels:LV_(["jumps, patterns and tables, and one thing first", "both signs, three factors, and which brackets are needed", "larger numbers, reasons, and brackets to put in", "work backwards, two pairs of brackets, and explain"]), example,
    yourTurn:ytQ([["AB", "Explain (−5) × (−2) to a friend with a number line. Don’t say “two negatives make a positive”."], ["C", "Make a 2 by 2 multiplication grid with −24 in it twice."], ["D", "Write three different divisions with an answer of −6."], ["EF", "Write four integers with a product of −36."], ["G", "Write a story for (−4) × (−3), and say what each number means."], ["H", "Write a sentence with two minus signs that is negative, and one that is positive."], ["IJ", "Use 2, −3 and 5 once each. How many different answers can you make?"], ["K", "Write a fraction with an integer sum on the top that is worth −4."], ["L", "Write a story that needs brackets, and the same story without them."], ["MN", "How can an estimate tell you that somebody left out the brackets on a calculator?"]], ["Which question did you check in a second way? Say how.", "Write a question like one of these for a friend, and its answer."]),
    api:{} });
