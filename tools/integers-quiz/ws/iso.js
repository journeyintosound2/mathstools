  /* =====================================================================
     INTEGERS: SIZE, ORDER AND STORIES (tools/integers-quiz/ws/iso.js): the
     sections and their questions, and a strip to fold at zero.
     ===================================================================== */
  /* ---------- A: words, pictures and integers ---------- */
  const SAY1 = (v, used) => { const L = shuffle(SAYS).filter(z => (z[1] < 0) === (v < 0)); for(const [c, s, f, lo, hi] of L){ const n = absI(v); if(n >= lo && n <= hi) return f(n, pick(PEOPLE)); } return null; };
  function wWords(level, i, o, used){
    const li = li_(level); if(li === 0 && i % 2 === 0) return iq(used, [soRead], level, "A", { full:false });
    const z = uq(used, () => { const V = until(() => some(li ? 6 : 5, li ? -20 : -9, li ? 20 : 9, L => new Set(L.map(absI)).size === L.length && L.filter(v => v < 0).length >= 3 && L.some(v => v > 0) && !L.includes(0))); const W = V.map(v => SAY1(v)); return W.every(Boolean) && new Set(W.map(w => w.replace(/\d+/, ""))).size >= V.length - 1 ? { V, W } : null; }, y => "A" + y.V.join()), { V, W } = z, back = li === 3 || li === 2 && i % 2 === 1;
    return PIN("wd" + V.join(), { full:true, ask:back ? "Write a situation for each integer. Use a different one each time: temperature, sea level, a lift, money, golf, lift-off." : "Write each one as an integer. Then write the integer on the other side of zero, the same distance away.", steps:(L, key) => back ? ROWS(["Integer", "A situation"], V.map((v, j) => [vs(v), { a:nbI(W[j]) }]), key, "sitT") : ROWS(["", "Integer", "Its opposite"], V.map((v, j) => [W[j], { a:vs(v) }, { a:vs(-v) }]), key, "wdT"), why:back ? "There are many answers. One is shown for each." : "" });
  }
  /* ---------- B: on a number line ---------- */
  const wLine = (level, i, o, used) => iq(used, { sweet:[soPut, soArrow, soOpp], mild:[soArrow, soPut, soGap], medium:[soPut, soArrow, soHalf], spicy:[soHalf, asI(soPut, "medium"), asI(soArrow, "medium")] }[level], level, "B");
  /* ---------- C: greater, and further from zero ---------- */
  function wCmp(level, i, o, used){
    const li = li_(level); if(i % 2 && li) return iq(used, { mild:[soFar], medium:[soWhy, soOwe], spicy:[soOwe, asI(soWhy, "medium")] }[level], level, "C");
    const P = uq(used, () => { const L = until(() => upTo(5).map(() => pairI(level)), L => new Set(L.map(z => z.join())).size === 5 && [2, 3].includes(L.filter(z => z[0] < z[1]).length) && L.filter(z => z[0] < 0 && z[1] < 0).length >= 2); return L; }, L => "C" + L.join("|"));
    return PIN("cm" + P.join("|"), { full:true, ask:"Write &lt; or &gt; in each box. Then say which one is further from zero.", steps:(L, key) => ROWS(["", "Further from zero"], P.map(([a, b]) => [`<span class="nw">${vs(a)} ${key ? gK(a < b ? "&lt;" : "&gt;") : BX("n1")} ${vs(b)}</span>`, { a:vs(absI(a) > absI(b) ? a : b) }]), key, "cmT"), why:"The one further to the right is greater. For two negative integers, that is the one closer to zero." });
  }
  /* ---------- D: in order · E: every integer that fits ---------- */
  const wOrd = oneI({ sweet:[soOrd], mild:[soOrd], medium:[soTable, soOrd], spicy:[soFix, soOrd] }, "D");
  const wFit = oneI({ sweet:[soPick], mild:[soPick, soMake], medium:[soPick, soSix], spicy:[soPick, soClue, soMake, soCount, soApart] }, "E");
  /* ---------- F: what is each sign doing? ---------- */
  function wSign(level, i, o, used){
    const li = li_(level); if(i % 2 || li === 3) return iq(used, li === 3 ? [ssLett] : [asI(ssRead, li ? "mild" : "sweet")], level, "F");
    const S0 = uq(used, () => { const L = until(() => { const f = pick([[-1, "-", -1], [1, "-", -1], [-1, "+", -1], [-1, "-", 1], [1, "+", -1]]), a = rnd(2, 9), b = rnd(2, 9); return a !== b ? { a:f[0] * a, op:f[1], b:f[2] * b } : null; }); return L; }, q => "F" + asT_(q));
    const L0 = shuffle([[-1, "-", -1], [1, "-", -1], [-1, "+", 1], [-1, "+", -1]]).slice(0, 3).map(f => ({ a:f[0] * rnd(2, 9), op:f[1], b:f[2] * rnd(2, 9) })), Q = [S0, ...L0.filter(q => asT_(q) !== asT_(S0))].slice(0, 4);
    return PIN("sg" + Q.map(asT_).join(), { full:true, ask:"Write each one in words, as you would read it aloud.", steps:(L, key) => ROWS(["", "In words"], [["8 − (−3)", "8 subtract negative 3"], ...Q.map(q => [sH(q.a, q.op, q.b), { a:cap(readW(q)) }])], key, "sayT"), why:"A sign between two numbers says add or subtract. A minus that belongs to a number says negative." });
  }
  /* one of the makers, but only with this sign in the middle */
  const opO = (f, op, l) => () => { for(let t = 0; t < 40; t++){ const it = f(l), k = it && (it.sig || "").match(/\d([+-])/); if(k && k[1] === op) return it; } return null; };
  /* ---------- G: put a number in ---------- */
  function wPutIn(level, i, o, used){
    const li = li_(level); if(li >= 2) return iq(used, li === 2 ? [opO(ssBig, "+", "medium"), asI(ssThree, "medium")] : [ssThree], level, "G"); if(i % 3 === 2) return iq(used, [ssTiles, opO(ssEnd, "+", level)], level, "G");
    const N = li ? 9 : 6, [a, b] = uq(used, () => { const a = nz(-N, N), b = nz(-N, N); return absI(a) !== absI(b) && (a < 0 || b < 0) && absI(a) > 1 && absI(a + b) <= 13 ? [a, b] : null; }, z => "G" + z.join()), v = a + b, w = winI([a, v], 13), hops = [[0, a, vs(a), a < 0 ? COLI.neg : COLI.pos], [a, v, vs(b), b < 0 ? COLI.neg : COLI.pos]];
    return PIN("ad" + [a, b].join(), { ask:`<span class="nw">${sH(a, "+", b)}</span> Draw an arrow for each number. The second one starts where the first one ends.`, fig:() => ARWL(hops, w, false), figKey:() => ARWL(hops, w, true), steps:(L, key) => row(`<span class="nwf">${sH(a, "+", b)} = ${DFR(vs(v), key)}</span>`), why:"" });
  }
  /* ---------- H: take a number out ---------- */
  function wTakeOut(level, i, o, used){
    const li = li_(level); if(li >= 2) return iq(used, li === 2 ? [opO(ssBig, "-", "medium"), asI(ssPatt, "mild")] : [opO(ssBig, "-", "medium"), ssCards], level, "H"); if(i % 3 === 2) return iq(used, li ? [ssPatt, ssPairs] : [asI(ssPairs, "mild"), asI(ssPatt, "mild")], level, "H");
    const [a, b] = uq(used, () => { const a = nz(-6, 6), b = nz(-6, 6); return absI(a) !== absI(b) && (b < 0 || a < 0) && absI(a - b) <= 9 && absI(a) > 1 && (li || absI(a) + absI(b) <= 9) ? [a, b] : null; }, z => "H" + z.join()), v = a - b, have = sgI(a) === sgI(b) ? absI(a) : 0, zp = Math.max(0, absI(b) - have), p = (a > 0 ? a : 0) + zp, n = (a < 0 ? -a : 0) + zp;
    return PIN("sb" + [a, b].join(), { ask:`<span class="nw">${sH(a, "-", b)}</span> Cross out the tiles that you take out. If there aren’t enough, draw some zero pairs first.`, fig:() => picS(tilesQ(a > 0 ? a : 0, a < 0 ? -a : 0), .16), figKey:() => picS(tilesQ(p, n, { x:absI(b), xp:b > 0 }), .16), steps:(L, key) => row(`<span class="nwf">${sH(a, "-", b)} = ${DFR(vs(v), key)}</span>`), why:zp ? `${cap(pl_(zp, "zero pair"))} ${isA(zp)} drawn in first. ` + howAS(a, "-", b) : howAS(a, "-", b) });
  }
  /* ---------- I: the same or different ---------- */
  const wSame = oneI({ sweet:[ssSame, ssUpDown], mild:[ssSame, ssUpDown], medium:[asI(ssSame, "mild"), ssUpDown], spicy:[asI(ssSame, "mild")] }, "I");
  /* ---------- J: missing numbers, bricks and squares ---------- */
  const wMiss = oneI({ sweet:[asI(ssMiss, "mild")], mild:[ssMiss], medium:[ssPyr, ssMiss], spicy:[ssMagic, ssPyr, asI(ssMiss, "medium")] }, "J");
  /* ---------- K: the start, the change and the end ---------- */
  function wStory(level, i, o, used){
    const li = li_(level); if(i % 2) return iq(used, { sweet:[ssStory], mild:[ssStory], medium:[ssStart, ssBuild], spicy:[ssStart, ssWhich, ssBuild] }[level], level, "K", li < 2 ? {} : { full:true });
    const C = { temp:["Temperature (°C)", d => `${d > 0 ? "rises" : "falls"} ${absI(d)}`], sea:["Height (m)", d => `goes ${d > 0 ? "up" : "down"} ${absI(d)}`], bank:["Balance ($)", d => d > 0 ? `earns $${d}` : `spends $${-d}`], lift:["Floor", d => `goes ${d > 0 ? "up" : "down"} ${absI(d)}`] };
    const R = uq(used, () => { const K = ["temp", "sea", "bank", "lift"], M = li === 0 ? ["e", "e", "e", "e"] : li === 1 ? ["e", "e", "d", "d"] : li === 2 ? ["e", "d", "s", "d"] : ["s", "d", "s", "s"], m = shuffle(M), L = K.map((c, j) => until(() => { const mx = c === "lift" ? 9 : li > 1 ? 30 : 12, s = nz(-mx, mx), d = nz(-mx, mx), e = s + d; return e && absI(e) <= mx && absI(d) > 1 && (s < 0 || e < 0) && s !== d && absI(s) !== absI(e) && (c !== "lift" || e >= -6 && s >= -6) ? { c, s, d, e, m:m[j] } : null; })); return L; }, L => "K" + L.map(z => [z.s, z.d]).join("|"));
    return PIN("st" + R.map(z => [z.s, z.d, z.m]).join("|"), { full:true, ask:"Each row is a story: a start, a change and an end. Fill in what is missing, and write the number sentence.", steps:(L, key) => ROWS(["", "Start", "What happens", "End", "Number sentence"], R.map(z => [C[z.c][0], z.m === "s" ? { a:vs(z.s) } : vs(z.s), z.m === "d" ? { a:C[z.c][1](z.d) } : C[z.c][1](z.d), z.m === "e" ? { a:vs(z.e) } : vs(z.e), { a:sH(z.s, z.d > 0 ? "+" : "-", absI(z.d), z.e) }]), key, "stT"), why:li ? "To find the start, go back the other way. The change is the end less the start." : "" });
  }
  /* ---------- L: tables and balances ---------- */
  const wTab = oneI({ sweet:[mxRange, asI(ssTab, "mild")], mild:[ssTab, mxRange, asI(mxMoney, "mild")], medium:[ssBank, mxMoney], spicy:[asI(ssBank, "medium"), asI(mxMoney, "medium")] }, "L", { full:true });
  /* ---------- M: spot the mistake · N: always, sometimes, never · O: make one to fit ---------- */
  const wMis = oneI({ sweet:[ssMis, asI(soMis, "mild")], mild:[soMis, ssMis], medium:[ssMis, soMis], spicy:[ssMis, asI(soMis, "medium")] }, "M", { full:true });
  const wAsn = (level, i, o, used) => iq(used, [asI(soAsn, "spicy"), asI(ssAsn, level), asI(soPq, "spicy")], level, "N", { full:true });
  const wMake = (level, i, o, used) => iq(used, [asI(ssMake, "spicy"), asI(soMake, "spicy"), asI(ssCards, "spicy")], level, "O", { full:true });
  /* ---------- P: a strip to fold at zero ---------- */
  function strip(n){ const u = 39, W = (2 * n + 1) * u + 24, X = v => 12 + (v + n + .5) * u; let s = `<rect x="2" y="2" width="${W - 4}" height="66" rx="4" fill="#fff" stroke="${COLI.ink}" stroke-width="2" stroke-dasharray="9 6"/>` + lnG(12, 26, W - 12, 26, COLI.line, 2.6); for(let v = -n; v <= n; v++) s += lnG(X(v), v ? 18 : 10, X(v), v ? 34 : 42, v ? COLI.line : COLI.ink, v ? 2.4 : 4) + txG(X(v), 58, vs(v), 19, v < 0 ? COLI.neg : v ? COLI.pos : COLI.ink); return svgQ(W, 70, s, "stripP", `A number line strip from ${-n} to ${n}`); }
  function wStrip(level, i, o, used){
    if(used.has("strip")) return null; used.add("strip"); const T = [[4, -4, 8], [-7, 7, 14], [9, -9, 18]], F0 = [[-2, 6], [-9, 3], [-10, -2], [-1, 9]];
    return PIN("strip", { full:true, cc:"wsStr", ask:"Cut out the strips. Fold one of them exactly at 0, with the numbers on the outside, and hold it up to the light.", fig:() => `<div class="strR">${picS(strip(10), .2, 176)}${picS(strip(10), .2, 176)}</div>`, steps:(L, key) => `<div class="strG"><div>${ROWS(["Number", "It lands on", "How far apart?"], T.map(z => [vs(z[0]), { a:vs(z[1]) }, { a:z[2] }]), key, "even")}</div><div>${ROWS(["Fold so these meet", "Where is the fold?"], F0.map(z => [`<span class="nw">${vs(z[0])} and ${vs(z[1])}</span>`, { a:vs((z[0] + z[1]) / 2) }]), key, "even")}</div></div>` + QL("What do two numbers that land on each other have in common? What is different?", "The same distance from zero, on different sides", key) + QL("−8 is less than 3. Which one is further from the fold at 0? How do you know?", "−8: it is 8 from the fold, and 3 is only 3 from it", key) + QL("How can you work out where the fold goes, without the strip?", "Find how far apart they are, and go half of that from one of them", key), why:"" });
  }
  /* ---------- Q: fluency ---------- */
  function wFlu(level, i, o, used){
    const m = [8, 12, 30, 60][li_(level)], z = uq(used, () => { const L = upTo(8).map(() => nz(-m, m)); return L.every(v => absI(v) > 1) && new Set(L.slice(0, 2).map(absI)).size === 2 && absI(L[2]) !== absI(L[3]) && absI(L[4]) !== absI(L[5]) && absI(L[6]) !== absI(L[7]) ? L.map(absI) : null; }, y => "Q" + y.join()), [a, b, c, d, e, f, g, h] = z;
    const Q = [[sH(-a, "+", b) + " =", vs(b - a)], [sH(c, "-", c + d) + " =", vs(-d)], [sH(-e, "-", f) + " =", vs(-e - f)], [sH(g, "-", -h) + " =", vs(g + h)], [sH(-d, "+", -a) + " =", vs(-d - a)], [sH(-b, "-", -g) + " =", vs(g - b)], [`The greater one: ${vs(-e)} or ${vs(-f)}`, vs(Math.max(-e, -f))], [`From ${tmpI(-c)} up to ${tmpI(h)}`, degI(c + h)]];
    return PIN("fl" + z.join(), { full:true, cc:"wsFlu", ask:"Quick ones.", steps:(L, key) => PARTS(Q, key), why:"" });
  }

  /* ---------- the page ---------- */
  const TYPES = [
    T_("A", "#1d4ed8", "#eff6ff", 2, "Words, pictures and integers", "Which side of zero, and how far? At Spicy, write the situations.", "6 m below sea level is −6", "Which side of zero?", SAFE(wWords), { max:12 }),
    T_("B", "#0369a1", "#f0f9ff", 2, "On a number line", "Mark integers, read a scale, and find what is halfway.", "each space is 5, so 3 to the left is −15", "How much is each space?", SAFE(wLine), { max:16 }),
    T_("C", "#6d28d9", "#faf5ff", 1, "Greater, or further from zero?", "Two different questions about the same pair.", "−8 < −3, but −8 is further from zero", "Two questions, not one.", SAFE(wCmp), { max:12 }),
    T_("D", "#0f766e", "#f0fdfa", 2, "In order", "From least to greatest, with a table and somebody’s mistake.", "−15 < −7 < −1 < 11", "The least comes first.", SAFE(wOrd), { max:12 }),
    T_("E", "#a21caf", "#fdf4ff", 2, "Every integer that fits", "Clues with none left out.", "greater than −5, and negative: −4, −3, −2, −1", "Is that all of them?", SAFE(wFit), { max:16 }),
    T_("F", "#be185d", "#fdf2f8", 1, "What is each sign doing?", "Read it aloud: negative, add or subtract.", "−5 − (−3) is “negative 5 subtract negative 3”", "How do we read it?", SAFE(wSign), { max:8 }),
    T_("G", "#c2410c", "#fff7ed", 2, "Put a number in", "Arrows to draw on a number line, then larger numbers.", "−4 + 7: 4 to the left, then 7 to the right", "Which way does each arrow go?", SAFE(wPutIn), { max:18 }),
    T_("H", "#15803d", "#f0fdf4", 2, "Take a number out", "Tiles to cross out, with zero pairs when they are needed, then patterns and larger numbers.", "2 − (−3): put in 3 zero pairs, take out the three −1s", "What is left?", SAFE(wTakeOut), { max:18 }),
    T_("I", "#0e7490", "#ecfeff", 1, "The same or different?", "Taking a number out, or putting its opposite in.", "8 − (−2) is the same as 8 + 2", "Which ones match?", SAFE(wSame), { max:8 }),
    T_("J", "#4338ca", "#eef2ff", 2, "Missing numbers", "A gap in a number sentence, brick walls, and a square where every line matches.", "−4 + ? = −12", "What was there before?", SAFE(wMiss), { max:16 }),
    T_("K", "#b45309", "#fffbeb", 2, "Stories: start, change, end", "One of the three is missing. Write the number sentence as well.", "−3°C, rises 8: −3 + 8 = 5", "What is missing?", SAFE(wStory), { max:12 }),
    T_("L", "#7c2d12", "#fff7ed", 1, "Tables and balances", "Temperatures for a week, a bank balance, profit and loss.", "$14 less a $30 bill is −$16", "Up or down?", SAFE(wTab), { max:8 }),
    T_("M", "#dc2626", "#fef2f2", 1, "Spot the mistake", "Somebody’s reasoning to put right.", "“−5 − 7 = 12, because two minus signs make a plus”", "What went wrong?", SAFE(wMis), { max:8 }),
    T_("N", "#1e40af", "#eff6ff", 1, "Always, sometimes or never?", "Statements to test with integers of your own.", "“A sum is greater than both numbers”: sometimes", "Can you find one that breaks it?", SAFE(wAsn), { max:4, na:LO, naWhy:"Medium and Spicy" }),
    T_("O", "#a16207", "#fefce8", 1, "Make one to fit", "The answer is given. Find integers that make it.", "two integers with a sum of −4 that are 10 apart", "Try, then change one.", SAFE(wMake), { max:6, na:LO, naWhy:"Medium and Spicy" }),
    T_("P", "#334155", "#f8fafc", 1, "A strip to fold at zero", "A page to do: fold a number line at 0 and see which numbers land on each other. Then fold it somewhere else.", "fold so that −2 meets 6: the fold is at 2", "Fold it at zero.", SAFE(wStrip), { max:1, off:true, tag:"scissors", tagCls:"extra" }),
    T_("Q", "#475569", "#f8fafc", 1, "Fluency", "Eight quick ones from the whole topic.", "−7 + 12 = 5", "Quick ones.", SAFE(wFlu), { max:12, off:true, tag:"extra", tagCls:"extra" })
  ];
  function example(o){
    OPTS = o; if(!"ABCDEFGHIJKLMNOQ".split("").some(onT)) return "";
    if("ABCDE".split("").some(onT)) return exS(picS(lineI_({ a:-10, b:10, st:1, nb:5, at:[[-8, vs(-8), COLI.neg], [-3, vs(-3), COLI.ok]] }), .15), `which is greater, ${vs(-8)} or ${vs(-3)}?`, [["Which side?", "both are below zero", ""], ["How far?", "−8 is 8 from zero, −3 is 3 from zero", "so −8 is further"], ["So", "−8 &lt; −3", "−3 is further to the right"]]);
    return exS(picS(tilesQ(5, 3, { x:3 }), .15), "2 − (−3)", [["Read it", "“2 subtract negative 3”", "take out three tiles worth −1"], ["Not enough", "put in 3 zero pairs", "they are worth 0"], ["Take out", "three −1s", "five 1s are left"], ["So", "2 − (−3) = 5", "the same as 2 + 3"]]);
  }
  startPage({ title:"Integers: Size, Order and Stories", paper:"Integers: Size, Order and Stories", code:() => "Stage 4 · MA4\u2011INT\u2011C\u201101",
    types:TYPES, levels:LV_(["small numbers, with lines and tiles to draw on", "scales, zero pairs, and tables to fill in", "larger numbers, and say why", "work back to the start, and make your own"]), example,
    yourTurn:ytQ([["A", "Find three negative numbers in the news, on an app or at home. What does each one mean?"], ["B", "Draw a number line with only 0 and one other number on it. Ask a friend where −15 goes."], ["CD", "Write two integers so that the greater one is closer to zero."], ["E", "Write two clues that only −6 and −7 fit."], ["FI", "Write three sums that all make −4. Use a different sign in the middle in at least one of them."], ["GH", "Write a subtraction with an answer that is greater than the number you started with."], ["J", "Make a brick wall with −10 at the top."], ["KL", "Write a story for −5 − (−9), and work it out."], ["MN", "What would you say to someone who thinks two minus signs always make a plus?"]], ["Which picture helped you more, the arrows or the tiles? Say why.", "Write a question like one of these for a friend, and its answer."]),
    api:{} });
