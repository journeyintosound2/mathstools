  /* =====================================================================
     SQUARES AND SQUARE ROOTS ON DOT PAPER (tools/pythagoras-quiz/ws/sdp.js):
     the sections and their questions. How big is a square, then back from
     the area to the side.
     ===================================================================== */
  /* ---------- A: how big is it? ---------- */
  const wBig = (level, i, o, used) => PQ1(used, { sweet:[saArea, saHalf, saArea], mild:[saArea], medium:[saArea], spicy:[saArea] }[level], level, "A", { n:li_(level) ? 1 : 0 });
  /* ---------- B: cut off the corners ---------- */
  function wCut(level, i, o, used){
    const li = li_(level), [a, b] = uq(used, () => pick([[[1, 1], [2, 1], [1, 2]], [[2, 1], [3, 1], [3, 2], [1, 3]], [[4, 1], [3, 2], [4, 2], [2, 3]], [[4, 3], [5, 2], [5, 1], [3, 4], [5, 3]]][li]), y => "B" + y), n = a + b, A = a * a + b * b, t = a * b / 2, box = { box:[Math.floor((Math.max(6, n + 2) - n) / 2), 0, n], cor:1 };
    return DRQ("ct" + [a, b], { ask:`The dots are 1 cm apart. ${li < 2 ? "Take the four corners off the upright square, to find the tilted one." : "Draw an upright square round the tilted one, and take off its corners. How big is the tilted square?"}`, fig:() => picS(dotP(a, b, li < 2 ? box : {}), .2, 76), figKey:() => picS(dotP(a, b, box), .2, 76), steps:(L, key) => L < 2 || key ? NBL("The upright square:", nP(n * n), key, "cm²") + (L === 0 ? NBL("One corner:", nP(t), key, "cm²") : "") + NBL("All four corners:", nP(4 * t), key, "cm²") + NBL("The tilted square:", nP(A), key, "cm²") : wls(L === 2 ? 2 : 3) + NBL("The tilted square:", nP(A), key, "cm²"), why:`Each corner is half of a ${a} by ${b} rectangle.` });
  }
  /* ---------- C: draw the square ---------- */
  const DRA = [[[2, 0], [3, 0], [1, 1], [2, 2]], [[2, 1], [3, 1], [2, 2], [1, 1]], [[3, 2], [4, 1], [3, 1], [4, 2]], [[3, 2], [4, 1], [4, 2], [5, 1], [3, 3]]];
  function wDraw(level, i, o, used){
    const li = li_(level), [a, b] = uq(used, () => pick(DRA[li]), y => "C" + y), A = a * a + b * b, n = 6, off = [Math.floor((n - a - b) / 2) + b, Math.floor((n - a - b) / 2)], S = PY.sqPts({ p:off, v:[a, b] }), rt = li === 3;
    return DRQ("dr" + A, { ask:rt ? `Draw a square with sides of exactly ${rC(A)}. The dots are 1 cm apart.` : `Draw a square with an area of ${A_(A)}. The dots are 1 cm apart.`, fig:() => trueS(dotG(n, n)), figKey:() => trueS(dotG(n, n, P => plyS(P, S, COLF.ok, "#dcfce7") + okA(P, S, `${A} cm²`))), steps:(L, key) => rt ? NBL("Its area:", A, key, "cm²") : L >= 1 ? NBL("Its side is exactly:", isRt(A) ? nP(rt_(A)) : rH(A), key, "cm") : NBL("How do you know? Count:", b ? a === 1 ? "4 halves" : "4 whole squares and 8 halves" : `${a} rows of ${a}`, key), why:b ? `Each side goes ${a} across and ${b} up, then turns.` : "" });
  }
  /* ---------- D: a line to build on ---------- */
  function wLineS(level, i, o, used){
    const li = li_(level), [a, b] = uq(used, () => pick([[[1, 1], [2, 0], [2, 2], [3, 0]], [[2, 1], [1, 2], [3, 1], [2, 2]], [[3, 2], [2, 3], [4, 1], [1, 4]], [[3, 2], [4, 2], [2, 4], [1, 4], [4, 1]]][li]), y => "D" + y), A = a * a + b * b, nx = 6, y0 = Math.floor((nx - a - b) / 2), x0 = y0 + b, p = [x0, y0], S = PY.sqPts({ p, v:[a, b] });
    const seg = P => { const u = P(p), v = P([x0 + a, y0 + b]); return `<path d="M${u.map(f1n)}L${v.map(f1n)}" stroke="#1d4ed8" stroke-width="4.6" stroke-linecap="round"/>`; };
    return DRQ("ln" + [a, b], { ask:"Draw a square on this line. The dots are 1 cm apart. How long is the line?", fig:() => trueS(dotG(nx, nx, seg)), figKey:() => trueS(dotG(nx, nx, P => plyS(P, S, COLF.ok, "#dcfce7") + seg(P) + okA(P, S, `${A} cm²`))), steps:(L, key) => NBL("The square’s area:", A, key, "cm²") + (L >= 1 || isRt(A) ? NBL("So the line is exactly:", isRt(A) ? nP(rt_(A)) : rH(A), key, "cm") : NBL("The line is between", `${flr(A)} cm and ${flr(A) + 1} cm`, key)), why:isRt(A) ? "" : `${RAD(A)} is about ${d1(Math.sqrt(A))}: check with a ruler.` });
  }
  /* ---------- E: from the area to the side ---------- */
  const wSide = (level, i, o, used) => i % 3 === 2 && li_(level) < 2 ? PQ1(used, [saWhole], level, "E") : PQ1(used, [saSide], level, "E", { n:li_(level) === 2 ? 1 : 0 });
  /* ---------- F: between two whole numbers ---------- */
  const wBtw = (level, i, o, used) => PQ1(used, { sweet:[l => saBet("mild")], mild:[saBet], medium:[saBet], spicy:[saClose, saBet] }[level], level === "spicy" && i % 2 ? "medium" : level, "F", { n:li_(level) ? 1 : 0 });
  /* ---------- G, H: roots on a line · in order ---------- */
  const wRl = (level, i, o, used) => PQ1(used, [saLine], lwL(level) === "spicy" ? "medium" : lwL(level), "G", { full:true });
  const wRo = (level, i, o, used) => PQ1(used, [saOrd], lwL(level), "H", { full:true });
  /* ---------- I: twice as long, twice as big · growing ---------- */
  const wTwice = (level, i, o, used) => PQ1(used, { sweet:[saDbl, saTwo], mild:[saDbl, saNext], medium:[saDbl, saNext], spicy:[saDbl] }[level], level, "I", { n:li_(level) ? 1 : 0 });
  /* ---------- J: which areas can be made? ---------- */
  const wCan = (level, i, o, used) => i % 2 ? PQ1(used, [saPat], li_(level) === 3 ? "spicy" : "medium", "J") : PQ1(used, [saCan], "spicy", "J", { full:true });
  /* ---------- K, L: mistakes · always, sometimes, never ---------- */
  const wMis = (level, i, o, used) => PQ1(used, [saMis], level, "K", { full:true });
  const wAsn = (level, i, o, used) => PQR(used, [saTrue], li_(level) === 3 ? "spicy" : "medium", "L", { full:true });
  /* ---------- M: every square on a five by five board ---------- */
  const EIGHT = [[1, 0], [1, 1], [2, 0], [2, 1], [2, 2], [3, 0], [3, 1], [4, 0]];
  function wEvery(){
    const mini = z => { const u = 30, W = 4 * u + 20, P = p => [10 + p[0] * u, W - 10 - p[1] * u]; let s = ""; if(z){ const n = z[0] + z[1], k = Math.floor((4 - n) / 2), S = PY.sqPts({ p:[k + z[1], k], v:z }), A = z[0] ** 2 + z[1] ** 2; s = plyS(P, S, COLF.ok, "#dcfce7", 2.6) + (A < 5 ? "" : okA(P, S, String(A), 20)); } for(let i = 0; i < 5; i++) for(let j = 0; j < 5; j++){ const [x, y] = P([i, j]); s += `<ellipse cx="${x}" cy="${y}" rx="2.8" ry="2.8" fill="#475569"/>`; } return picS(svgQ(W, W, top_(s), "dotP", "Five rows of five dots"), .225, 60); };
    const grid = key => `<div class="dots9">${upTo(9).map(j => { const z = key ? EIGHT[j] : null; return `<div>${mini(z)}<div>Area: ${key ? z ? `<b class="gK">${z[0] ** 2 + z[1] ** 2}</b> cm²` : "–" : `<span class="ln"></span> cm²`}</div></div>`; }).join("")}</div>`;
    return DRQ("ev", { full:true, cc:"wsPg", ask:"<b>Every size of square.</b> Each board has five rows of five dots. Call each gap between dots 1 cm (this page is drawn smaller). Draw a square with a different <b>area</b> on each board. Its corners must be on dots, and it may be tilted. (There may be more boards than you need.)", steps:(L, key) => grid(key) + QL("How many different sizes are there?", "Eight: 1, 2, 4, 5, 8, 9, 10 and 16 cm²", key) + QL("How do you know that you have them all?", "Try every way to go across and up: 1 and 0, 1 and 1, 2 and 0, 2 and 1 … as long as across and up together are no more than 4", key) + QL("Which sizes have a side that isn’t a whole number of centimetres?", `2, 5, 8 and 10 cm². Their sides are ${[2, 5, 8, 10].map(v => RAD(v)).join(", ")} cm`, key), why:"" });
  }
  /* ---------- N: across and up ---------- */
  function wAcr(){
    const T = key => `<table class="auG"><tr><th>up ↓ · across →</th>${upTo(6).map(a => `<th>${a}</th>`).join("")}</tr>${upTo(6).map(b => `<tr><th>${b}</th>${upTo(6).map(a => `<td class="g">${key || a === 2 && b === 1 ? a || b ? a * a + b * b : "–" : ""}</td>`).join("")}</tr>`).join("")}</table>`, IN = v => upTo(6).some(a => upTo(6).some(b => a * a + b * b === v)), NO = upTo(20).map(k => k + 1).filter(v => !IN(v));
    return DRQ("ac", { full:true, cc:"wsPg", ask:"<b>Across and up.</b> A line on dot paper goes some dots across and some dots up, and a square is drawn on it. Fill in the area of each square. One is done: 2 across and 1 up makes 5 cm². Draw the first few on dot paper to check.", steps:(L, key) => T(key) + QL("What is the quick way to fill in a box, without drawing?", "Multiply each number by itself, and join the two areas", key) + QL("Which numbers from 1 to 20 are never in the table?", NO.join(", "), key) + QL("25 is in the table four times. What is the same about those four squares, and what is different?", "All four are 25 cm², with sides of 5 cm. Two are upright (5 and 0), and two are tilted (3 and 4)", key) + QL("Choose an area that is in the table. How long is the side of its square, exactly?", "The square root of the area: for 13 cm² it is " + rC(13), key), why:"" });
  }
  /* ---------- O: two squares into one, to cut out ---------- */
  function wTwo(){
    const s = 6 * CM, sq = (x, y) => `<rect x="${x}" y="${y}" width="${s}" height="${s}" fill="#fff" stroke="#111827" stroke-width="2.4"/><path d="M${x} ${y}L${x + s} ${y + s}" stroke="#111827" stroke-width="2.2" stroke-dasharray="9 6"/>` + txG(x + s * .3, y + s * .74, "18 cm²", 20, COLF.mut) + txG(x + s * .7, y + s * .32, "18 cm²", 20, COLF.mut), h = Math.sqrt(72) * CM;
    const fig = () => trueS(svgQ(2 * s + 70, s + 12, sq(6, 6) + sq(s + 60, 6), "cutP", "Two squares, 6 cm by 6 cm, each cut from corner to corner")), figK = () => picS(svgQ(h + 12, h + 12, `<rect x="6" y="6" width="${f1n(h)}" height="${f1n(h)}" fill="#dcfce7" stroke="${COLF.ok}" stroke-width="3"/><path d="M6 6L${f1n(6 + h)} ${f1n(6 + h)}M${f1n(6 + h)} 6L6 ${f1n(6 + h)}" stroke="${COLF.ok}" stroke-width="2.4"/>` + okT(6 + h / 2, 34 + h * .06, "18 cm²", 20) + okT(6 + h / 2, h * .93, "18 cm²", 20) + okT(6 + h * .16, 12 + h / 2, "18 cm²", 20) + okT(6 + h * .85, 12 + h / 2, "18 cm²", 20), "cutP", "The four pieces make one square"), .16, 60);
    return DRQ("two", { full:true, cc:"wsPg", ask:"<b>Two squares into one.</b> Each square is 6 cm by 6 cm. Cut out both, and cut along the dashed lines. Make <b>one</b> big square with the four pieces: no gaps, and nothing left over. Glue it in your book.", fig, figKey:figK, steps:(L, key) => NBL("How big is one small square?", "36", key, "cm²") + NBL("How big is the big square?", "72", key, "cm²") + QL("Is the big square’s side twice as long as a small one’s? How can you tell?", "No. A side of 12 cm would make 144 cm², which is four small squares and not two", key) + NBL("Measure the side of the big square:", "about 8.5", key, "cm") + NBL("How long is it exactly?", rH(72), key, "cm") + QL("Now cut two squares of a different size of your own. Does it always work?", "Yes: each cut makes two equal halves, and the four long sides are the sides of the new square", key), why:"" });
  }
  /* ---------- P: dot paper ---------- */
  const wDots = PAGE("P", () => DRQ("dp", { full:true, cc:"wsPg", ask:"Centimetre dot paper. (Print at 100%, and check: the dots should be 1 cm apart.)", fig:() => trueS(dotG(16, 21)), figKey:() => "", steps:(L, key) => key ? row(`<b class="gK wdK">Nothing to mark on this page.</b>`) : " ", why:"" }));
  /* ---------- Q: fluency ---------- */
  function wFlu(level, i, o, used){
    const li = li_(level), one = (k, L) => uq(used, () => pick(L), y => "S" + k + y), R = L => L.map(v => [v, v * v]), s1 = one("a", li ? [7, 8, 9, 11, 12, 13, 15] : [3, 4, 5, 6, 7, 8, 9, 10]), s2 = one("b", li ? [6, 9, 10, 11, 12, 14, 20] : [2, 4, 5, 6, 7, 8, 9]), bt = one("c", [5, 8, 12, 20, 30, 40, 50, 60, 70, 90]), [p, q] = one("d", [[1, 2], [3, 1], [2, 3], [4, 1], [2, 4], [3, 3], [5, 1]]), db = one("e", [3, 4, 5, 6, 7, 9, 10]), sw = one("f", [10, 13, 17, 19, 26, 34, 41]), dc = one("g", [[.5, .25], [1.5, 2.25], [.3, .09], [2.5, 6.25], [.8, .64], [1.2, 1.44]]), tw = one("h", [8, 18, 32, 50, 72, 98]); void R;
    const Q = [[`${nw_(`${s1} × ${s1}`)}`, s1 * s1], [nw_(RAD(s2 * s2)), s2], [`${nw_(RAD(bt))} is between…`, `${flr(bt)} and ${flr(bt) + 1}`], [`A line goes ${p} across and ${q} up. The square on it?`, A_(p * p + q * q)], [`A square’s side goes from ${db} cm to ${2 * db} cm. How many times as big?`, 4], [`A square of ${A_(sw)}. Its side, exactly?`, rC(sw)], li ? [`A square of ${A_(dc[1])}. Its side?`, Lc(dc[0])] : [`A square with sides of ${Lc(s1)}. Its area?`, A_(s1 * s1)], [`Two squares of ${A_(tw / 2)} make one. Its area?`, A_(tw)]];
    return DRQ("fl" + [s1, s2, bt, p, q, db, sw, dc, tw], { full:true, cc:"wsFlu", ask:"Quick ones.", steps:(L, key) => PARTS(Q, key), why:"" });
  }

  /* ---------- the page ---------- */
  const TYPES = [
    T_("A", "#6d28d9", "#f5f3ff", 2, "How big is the square?", "Count, then upright and tilted squares on dots.", "4 halves make 2 cm²", "How many small squares fill it?", SAFE(wBig), { max:12 }),
    T_("B", "#0369a1", "#f0f9ff", 2, "Cut off the corners", "An upright square, less four corners.", "9 − 4 = 5 cm²", "Each corner is half of a rectangle.", SAFE(wCut), { max:10 }),
    T_("C", "#15803d", "#f0fdf4", 2, "Draw the square", "On dots at true size, from its area.", "draw 10 cm²", "Same steps on every side: across, then up.", SAFE(wDraw), { max:8 }),
    T_("D", "#1d4ed8", "#eff6ff", 2, "How long is the line?", "Draw a square on it, and go back to its side.", "a line 2 across and 1 up", "A slanted line is the side of a square.", SAFE(wLineS), { max:8 }),
    T_("E", "#be185d", "#fdf2f8", 2, "From the area to the side", "Whole sides, then root signs and decimals.", "36 cm²: 6 cm", "Which number times itself?", SAFE(wSide), { max:14 }),
    T_("F", "#c2410c", "#fff7ed", 2, "Between two whole numbers", "Too small, too big, and closer.", `${RAD(30)}: between 5 and 6`, "One square is too small, and the next is too big.", SAFE(wBtw), { max:12 }),
    T_("G", "#0f766e", "#f0fdfa", 1, "Roots on a number line", "Mark each side where it goes.", `${RAD(17)}, just past 4`, "Between which two whole numbers?", SAFE(wRl), { max:6 }),
    T_("H", "#0e7490", "#ecfeff", 1, "Put them in order", "Roots, whole numbers and decimals.", `3, ${RAD(11)}, 4`, "Compare the areas.", SAFE(wRo), { max:6 }),
    T_("I", "#b45309", "#fffbeb", 2, "Twice as long, twice as big", "What happens to the area when a side grows.", "twice as long: 4 of them", "Picture the small squares inside.", SAFE(wTwice), { max:10 }),
    T_("J", "#4338ca", "#eef2ff", 1, "Which areas can you make?", "Across and up, joined.", "13 cm²: 3 across, 2 up", "Look for two square numbers.", SAFE(wCan), { max:8 }),
    T_("K", "#dc2626", "#fef2f2", 1, "Spot the mistake", "Somebody’s work to put right.", "“144 cm², so 72 cm”", "What went wrong?", SAFE(wMis), { max:9 }),
    T_("L", "#0f766e", "#f0fdfa", 1, "Always, sometimes or never?", "Statements to test with small squares.", "“Half of the area gives the side”", "Can you find one that breaks it?", SAFE(wAsn), { max:4 }),
    T_("M", "#7c3aed", "#f5f3ff", 1, "Every size of square", "Five by five dots: how many different squares?", "an investigation", "Be sure that you have them all.", SAFE(PAGE("M", wEvery)), { max:1, off:true, tag:"page", tagCls:"extra" }),
    T_("N", "#1e40af", "#eff6ff", 1, "Across and up", "A table of areas, and the pattern in it.", "2 across, 1 up: 5", "What is the quick way?", SAFE(PAGE("N", wAcr)), { max:1, off:true, tag:"page", tagCls:"extra" }),
    T_("O", "#a21caf", "#fdf4ff", 1, "Two squares into one", "Four pieces to cut out and move.", "36 + 36 = 72 cm²", "Nothing added, nothing left over.", SAFE(PAGE("O", wTwo)), { max:1, off:true, tag:"scissors", tagCls:"extra" }),
    T_("P", "#475569", "#f8fafc", 1, "Centimetre dot paper", "A page of dots, 1 cm apart.", "print at 100%", "For your own squares.", SAFE(wDots), { max:1, off:true, tag:"page", tagCls:"extra" }),
    T_("Q", "#475569", "#f8fafc", 1, "Fluency", "Eight quick ones from the whole page.", `${RAD(49)} = 7`, "Quick ones.", SAFE(wFlu), { max:6, off:true, tag:"extra", tagCls:"extra" })
  ];
  function example(o){
    OPTS = o; const any = s => s.split("").some(onT); if(!any("ABCDEFGHIJKL")) return "";
    if(!any("ABCD") && any("EFGH")) return exS(picS(sqrP(5, "30 cm²", "?"), .15, 50), "a square has an area of 30 cm². How long is its side?", [["Too small", "5 × 5 = 25", "a side of 5 cm isn’t enough"], ["Too big", "6 × 6 = 36", "a side of 6 cm is too much"], ["Exactly", rC(30), "between 5 cm and 6 cm, about 5.5 cm"]]);
    return exS(picS(dotP(2, 1, { box:[1, 0, 3], cor:1 }), .15, 50), "how big is the tilted square?", [["The upright square", "3 × 3 = 9 cm²", "round the outside"], ["The corners", "4 × 1 = 4 cm²", "each is half of a 2 by 1 rectangle"], ["What is left", "9 − 4 = 5 cm²", `so each side is ${rC(5)}`]]);
  }
  startPage({ title:"Squares and Square Roots on Dot Paper", paper:"Squares and Square Roots on Dot Paper", code:o => "Stage 4 · " + (codesOf(o, { A:() => "MA4\u2011PYT\u2011C\u201101", B:() => "MA4\u2011PYT\u2011C\u201101", C:() => "MA4\u2011PYT\u2011C\u201101", D:() => ["MA4\u2011PYT\u2011C\u201101", "MA4\u2011IND\u2011C\u201101"], E:() => "MA4\u2011IND\u2011C\u201101", F:() => "MA4\u2011IND\u2011C\u201101", G:() => "MA4\u2011IND\u2011C\u201101", H:() => "MA4\u2011IND\u2011C\u201101" }).reverse().join(", ") || "MA4\u2011PYT\u2011C\u201101"),
    types:TYPES, levels:LV_(["upright squares, and halves to count", "tilted squares, and between two whole numbers", "exact roots, and decimals", "sides given as roots, and work backwards"]), example,
    yourTurn:turnOn([["AB", "Draw a tilted square of your own on dots, and find its area in two ways."], ["C", "Which square was the hardest to draw? What helped?"], ["D", "Draw a slanted line on dots. Guess how long it is, and then find out."], ["EF", "Write an area whose side is between 11 and 12 cm. How do you know?"], ["GH", "Write a root that goes between 7 and 7.5, and show why."], ["I", "What happens to the area when a side is 5 times as long? Draw it."], ["J", "Find an area that you can make in two different ways."]], ["Which question did you check in a second way? Say how.", "Write a question like one of these for a friend, and its answer."]),
    api:{} });
