  /* =====================================================================
     MEAN, MEDIAN, MODE AND RANGE: the paper's sections
     (tools/data-analysis-quiz/ws/mmr.js). The order of What's Typical?:
     share it out (A), line them up (B), stack them (C), end to end (D),
     all four (E); then where it balances (F), build it (G), a missing
     value (H), what it tells us (I), the mistake (J), digital tools (K).
     ===================================================================== */
  const gW = w => w * Math.min(1.08, SPC());
  const lv3 = level => LVI[level];
  const rowT = (h, L, c) => `<tr><th>${h}</th>${L.map(x => `<td class="${c || "v"}">${x}</td>`).join("")}</tr>`;
  /* ---------- A: the mean ---------- */
  function wMean(level, i, o, used){
    const li = lv3(level), n = nth(used, "A" + level);
    if(li <= 1){
      const q = freshQ(used, "A", () => wtMk(1, li === 0 ? "whole" : ["zero", "part"][n % 2], x => x.v.length <= 5)), R = ENG.wt.derive(q), c = R.c, z = R.v.indexOf(0);
      return { it:{ q:"mean" + q.v.join() + q.ctx }, ask:`${curlyP(R.title)}. ${li === 0 ? "Share the cubes out until every tower is the same height. What is the mean?" : "What is the mean?"}`, fig:() => picP("wt", q, R, gW(72), { at:"data", t:1, W:320, H:R.v.length > 4 ? 270 : 230 }), figKey:() => picP("wt", q, R, gW(72), { at:"mean", t:1, W:320, H:R.v.length > 4 ? 270 : 230 }),
        ans:L => L === 0 ? eqL("total", "#", "", "how many", "#") + eqL("mean =", "#", "÷", "#", "=", "#") : L === 1 ? eqL("mean =", "#", "÷", "#", "=", "#") : PLINE("Mean:") + wls(1), key:`${R.sum} ÷ ${R.n} = ${V(R.mean)} ${c.of}`, why:`${sumH(R.v)}.${z >= 0 ? ` ${R.labs[z]} has none, but still counts.`.replace(/(Game \d|Mon|Tue|Wed|Thu|Fri|Sat) has none, but still counts/, "$1 has none, but it still counts") : ""}` };
    }
    if(li === 2 && n % 2 === 0){
      const q = freshQ(used, "Al", () => wtMk(4, "list", x => x.v.length <= 10)), R = ENG.wt.derive(q);
      return { it:{ q:"meanl" + q.v.join() }, ask:`${curlyP(R.title)}. What is the mean?`, body:() => listT(R.v.map(V)), ans:() => PLINE("Total:") + PLINE("Mean:"), key:`${V(R.sum)} ÷ ${R.n} = ${V(R.mean)}${unitOf(R.c) ? " " + unitOf(R.c) : ""}`, why:`The ${R.n} values add to ${V(R.sum)}.` };
    }
    const q = freshQ(used, "At", () => wtMk(4, "col", x => x.v.length >= 11 && statsOf(x.v).lo > 0)), R = ENG.wt.derive(q), c = R.c, F = R.xs.map(x => R.tally.get(x) || 0), tab = key => `<div class="tabW"><table class="dTab">${rowT(c.x, R.xs.map(V), "")}${rowT(`Number of ${c.who}`, F)}${li === 2 ? rowT("Multiply them", R.xs.map((x, j) => key ? `<span class="kA">${V(x * F[j])}</span>` : ""), "mt0") : ""}</table></div>`;
    return { it:{ q:"meant" + q.v.join() }, ask:`${curlyP(c.title)}. What is the mean?`, body:() => tab(false), bodyKey:tab(true), ans:L => li === 2 && L < 3 ? eqL("total", "##", "", "how many", "##") + PLINE("Mean:") : PLINE("Mean:") + wls(1), key:`${V(R.sum)} ÷ ${R.n} = ${V(R.mean)}`, why:li === 2 ? "" : `${R.xs.filter((x, j) => F[j]).map(x => `${R.tally.get(x)} × ${V(x)}`).join(" + ")} = ${V(R.sum)}, and there are ${R.n} values.` };
  }
  /* ---------- B: the median ---------- */
  function wMed(level, i, o, used){
    const li = lv3(level), n = nth(used, "B" + level);
    if(li <= 1){
      const q = freshQ(used, "B", () => wtMk(2, li === 0 ? "odd" : "even", x => x.v.length <= (li ? 8 : 7))), R = ENG.wt.derive(q), a = R.s[R.h - 1], b = R.s[R.h];
      return { it:{ q:"med" + q.v.join() }, ask:`${curlyP(R.title)}. Put them in order, then find the median.`, body:() => listT(R.v.map(V)), ans:L => (L <= 1 ? `<div class="ptAns ind"><span class="wt">In order:</span>${cells(R.n)}</div>` : PLINE("In order:")) + PLINE("Median:"), key:`${V(R.med)}${unitOf(R.c) ? " " + unitOf(R.c) : ""}`, why:`In order: ${R.s.map(V).join(", ")}. ${R.odd ? `The middle one is ${V(R.med)}.` : `Halfway between ${V(a)} and ${V(b)}.`}` };
    }
    const kind = li === 2 ? ["stem", "dot"][n % 2] : ["table", "stem"][n % 2], tb = kind === "table", q = freshQ(used, "Bg", () => wtMk(4, tb ? "col" : kind, x => li < 3 || x.v.length % 2 === 0)), R = ENG.wt.derive(q);
    return Object.assign({ it:{ q:"medg" + q.v.join() }, ask:tb ? `${curlyP(R.c.title)}. What is the median?` : "What is the median?", ans:() => PLINE("How many values?") + PLINE("Median:"), key:`${V(R.med)}${unitOf(R.c) ? " " + unitOf(R.c) : ""}`, why:R.items.med.why }, tb ? { body:() => tableOf(R) } : { fig:() => picP("wt", q, R, gW(74)) });
  }
  /* ---------- C: the mode ---------- */
  function wMode(level, i, o, used){
    const li = lv3(level), n = nth(used, "C" + level), kd = [["one", "two"], ["two", "none", "one"], ["many", "two", "none"], ["many", "none", "two"]][li], q = freshQ(used, "C", () => wtMk(3, kd[n % kd.length], x => kd[n % kd.length] !== "none" || new Set(x.v).size === x.v.length)), R = ENG.wt.derive(q), k = R.modes.length, pic = li === 0 || li === 2, W4 = ["uniform", "unimodal", "bimodal", "multimodal"], H4 = ["no mode", "one mode", "two modes", "more than two"];
    return Object.assign({ it:{ q:"mode" + q.v.join() }, ask:`${curlyP(R.title)}. ${k === 1 && li === 0 ? "What is the mode?" : "Find every mode. If there isn’t one, say so."}`, ans:L => PLINE(L <= 1 ? "Mode or modes:" : "Modes:") + (L === 0 ? `<div class="ptAns ind cw0"><span class="wt">Circle one:</span> ${W4.map((w, j) => `<span class="cw">${w} (${H4[j]})</span>`).join(" ")}</div>` : L <= 2 ? circ(W4) : PLINE("What do we call data like this?")), key:`${k ? andN(R.modes) : "no mode"}; ${W4[Math.min(k, 3)]}`, why:k ? `${andN(R.modes)} ${k > 1 ? "each turn" : "turns"} up ${R.top} times.` : "Every value turns up once, so none of them is more common than the others." },
      pic ? { fig:() => picP("wt", q, R, gW(74), { at:"stack", t:1, W:400, H:240 }) } : { body:() => listT((li === 1 ? R.s : R.v).map(V)) });
  }
  /* ---------- D: the range ---------- */
  function wRange(level, i, o, used){
    const li = lv3(level);
    if(li === 3){
      const c = freshQ(used, "Dr", () => { const x = pick(ENG.wt.LIN); return { ctx:x.id, c:x }; }).c, r = rnd(7, 18), lo = rnd(c.lo, c.hi - r), hi = lo + r, up = nth(used, "Dr") % 2 === 0, n = rnd(6, 9);
      return { it:{ q:"rr" + lo + r + c.id }, ask:`${curlyP(c.t(n))}. The range is ${r}${c.u ? " " + c.u : ""}, and the ${up ? "lowest" : "highest"} value is ${up ? lo : hi}${c.u ? " " + c.u : ""}. What is the ${up ? "highest" : "lowest"} value?`, ans:() => PLINE("Answer:") + PLINE("How do you know?"), key:`${up ? hi : lo}${c.u ? " " + c.u : ""}`, why:up ? `${lo} + ${r} = ${hi}. The ends are ${r} apart.` : `${hi} ${MINUS} ${r} = ${lo}. The ends are ${r} apart.` };
    }
    const g = li > 0, kind = g ? nxt(used, "D" + level, li === 1 ? ["dot", "col"] : ["stem", "col"]) : null, q = freshQ(used, "D" + (g ? "g" : ""), () => g ? wtMk(4, kind) : wtMk(2, pick(["odd", "even"]), x => x.v.length <= 7)), R = ENG.wt.derive(q);
    return Object.assign({ it:{ q:"rng" + q.v.join() }, ask:g ? "What is the range?" : `${curlyP(R.title)}. What is the range?`, ans:L => L <= 1 ? eqL("highest", "#", MINUS, "lowest", "#", "=", "#") : PLINE("Range:"), key:`${V(R.hi)} ${MINUS} ${V(R.lo)} = ${V(R.range)}${unitOf(R.c) ? " " + unitOf(R.c) : ""}`, why:g && kind === "col" ? "Use the numbers along the bottom, not the heights." : "" }, g ? { fig:() => picP("wt", q, R, gW(74)) } : { body:() => listT(R.v.map(V)) });
  }
  /* ---------- E: all four ---------- */
  function wFour(level, i, o, used){
    const li = lv3(level), kind = nxt(used, "E" + level, [["list", "dot"], ["dot", "list"], ["stem", "col", "dot"], ["table", "stem"]][li]), tb = kind === "table", q = freshQ(used, "E", () => wtMk(4, tb ? "col" : kind, x => ENG.wt.modesOf(x.v).length === 1 && (li > 1 || (x.v.length === 10 || kind !== "list")))), R = ENG.wt.derive(q), I = R.items, u = unitOf(R.c) ? " " + unitOf(R.c) : "", K4 = [["mode", V(R.modes[0])], ["range", V(R.range)], ["median", V(R.med)], ["mean", V(R.mean)]];
    const T4 = key => `<table class="tblP kT four"><tr><th>How many</th>${K4.map(x => `<th>${cap(x[0])}</th>`).join("")}</tr><tr><td>${key ? `<span class="kA">${R.n}</span>` : ""}</td>${K4.map(x => `<td>${key ? `<span class="kA">${x[1]}${u}</span>` : ""}</td>`).join("")}</tr></table>`, D = kind === "list" ? listT(R.s.map(V)) : tb ? tableOf(R) : "";
    const fig = kind === "list" || tb ? null : () => picP("wt", q, R, gW(80));
    return Object.assign({ it:{ q:"four" + q.v.join() }, full:!!fig, side:!!fig, cc:"wsR", ask:fig ? "Find how many values there are, then all four measures." : `${curlyP(R.title)}${kind === "list" ? ", in order" : ""}. Find all four measures.`, body:() => D + T4(false) + (fig ? `<div class="wl"></div><div class="wl"></div>` : ""), bodyKey:D + T4(true), ans:() => "", key:"", why:`Median: ${lc(I.med.why)} Mean: ${V(R.sum)} ÷ ${R.n} = ${V(R.mean)}.` }, fig ? { fig } : {});
  }
  /* ---------- F: where does it balance? ---------- */
  function wBal(level, i, o, used){
    const li = lv3(level), q = freshQ(used, "F", () => wtMk(1, li < 2 ? "whole" : "part", x => { const s = statsOf(x.v); return x.v.length <= 6 && (li === 0 || Math.abs(s.mean - s.med) >= .8); })), R = ENG.wt.derive(q), c = R.c, d = { k:"bal", what:"mean", v:R.v, lo:0, hi:10, x:`${cap(c.of)} (each dot is one ${c.each})`, ans:R.mean, ansT:V(R.mean), W:420 };
    return { it:{ q:"bal" + q.v.join() }, ask:`${curlyP(R.title)}. Draw a triangle under the ruler where you think it would balance. Then find the mean to check.`, fig:() => dzP(d, gW(80)), figKey:() => dzK(d, gW(80)), ans:L => L <= 1 ? eqL("mean =", "#", "÷", "#", "=", "#") : PLINE("Mean:") + PLINE("How close was your triangle?"), key:`${R.sum} ÷ ${R.n} = ${V(R.mean)}`, why:"The distances to the mean are the same on each side." };
  }
  /* ---------- G: build it ---------- */
  function wBuild(level, i, o, used){
    const li = lv3(level), it = freshIt(used, () => { const x = tBuild(level); if(x) x.key = "tu" + x.steps[0].dz.clues.map(c => c.t).join(); return x; }); if(!it) return null; const s = it.steps[0], d = Object.assign({}, s.dz, { W:400, H:122, bare:true, x:"Mark out of 10" }), N = ENG.wt.solutions(it.m1.mq.cl).length, all = ENG.wt.solutions(it.m1.mq.cl), oth = all.filter(x => x.join() !== d.sol.join()), two2 = li >= 2 && N > 1, C = d.clues.map(c => `<span class="cw">${c.t}</span>`).join(" ");
    const line = (sol, key) => `<div class="figRow ind">${dzP(d, gW(75), key ? { ok:true } : {}, key ? sol : [])}</div>`;
    return { it, ask:`Five students did a quiz out of 10. Draw five dots for marks that fit ${d.clues.length === 2 ? "both clues" : "all the clues"}.`, body:() => `<div class="ptAns ind cw0">${C}</div>${line(null, false)}${two2 ? `<div class="ptAns ind"><span class="wt">Now a different set that fits:</span></div>${line(null, false)}` : ""}`, bodyKey:`<div class="ptAns ind cw0">${C}</div>${line(d.sol, true)}${two2 ? line(oth[oth.length >> 1], true) : ""}`, ans:() => "", key:"", why:N > 1 ? `${N} different sets of marks fit, so check by working out each clue. One way: ${d.sol.join(", ")}.` : `Only one set fits: ${d.sol.join(", ")}.` };
  }
  /* ---------- H: a missing value ---------- */
  function wMiss(level, i, o, used){
    const li = lv3(level);
    if(li <= 1){
      const q = freshQ(used, "H", () => wtMk(5, "miss", x => x.v.length <= 5 && x.v[x.hide] >= 2 && (li > 0 || x.v.length === 4))), R = ENG.wt.derive(q), c = R.c, w = whoT(R.labs[R.hide]), d = { k:"tw", v:R.v, labs:R.labs, miss:R.hide, ans:R.miss, top:Math.max(9, R.hi), W:330, H:210 };
      return { it:{ q:"miss" + q.v.join() }, ask:`${curlyP(c.title)}. The mean is <b>${V(R.mean)}</b>. How many for ${w}? Draw the missing tower.`, fig:() => dzP(d, gW(58)), figKey:() => dzK(d, gW(58)), ans:L => L === 0 ? eqL(`total for all ${R.n}:`, "#") + eqL("the ones we can see:", "#") + eqL(cap(w) + ":", "#") : L === 1 ? eqL("#", "×", "#", "=", "#") + eqL("#", MINUS, "#", "=", "#") : PLINE(cap(w) + ":") + wls(1), key:`${R.miss}`, why:`${R.n} × ${V(R.mean)} = ${R.sum}, and ${R.sum} ${MINUS} ${R.have} = ${R.miss}.` };
    }
    const it = freshIt(used, () => tMiss(level)); if(!it) return null; const s = it.steps[0];
    return { it, ask:it.q, ans:() => PLINE("Answer:") + wls(1), key:`${V(s.rows[0].ans)}`, why:s.why() };
  }
  /* ---------- I: what does it tell us? ---------- */
  function wSay(level, i, o, used){
    const it = freshIt(used, () => tSay(level)); if(!it) return null; const s = it.steps[0], a = s.opts.findIndex(x => x.ok);
    return { it, ask:it.q, ans:L => L <= 1 ? mcHTML(s) + `<div class="circ ind">Circle the letter.</div>` : PLINE("It tells us that") + wls(1), key:(LVI[level] <= 1 ? `<b>${MCLET[a]}</b>&ensp;` : "") + s.opts[a].h, why:"" };
  }
  /* ---------- J: find the mistake ---------- */
  function wErr(level, i, o, used){
    const it = freshIt(used, () => tErr(level)); if(!it) return null; const s = it.steps[0], a = s.opts.find(x => x.ok);
    return { it, ask:it.q.replace("What went wrong?", "What went wrong? Put it right."), ans:L => PLINE("The mistake:") + wls(L >= 1 ? 1 : 0) + PLINE("It should be"), key:a.h + ".", why:s.why() };
  }
  /* ---------- K: a calculator or a spreadsheet ---------- */
  function wDig(level, i, o, used){
    const li = lv3(level), q = freshQ(used, "K", () => wtMk(4, "list", x => li < 2 || x.v.length >= 9)), R = ENG.wt.derive(q), un = unitOf(R.c) ? " " + unitOf(R.c) : "", M3 = [["n", V(R.n)], ["Σx", V(R.sum)], ["x̄", V(R.mean)], ["min", V(R.lo)], ["median", V(R.med)], ["max", V(R.hi)]];
    if(li <= 1) return { it:{ q:"dig" + q.v.join() }, ask:`${curlyP(R.title)}. A calculator’s statistics mode shows this. Write the three measures.`, body:() => scrH(M3), ans:() => eqL("mean", "##") + eqL("median", "##") + eqL("range", "##"), key:`mean ${V(R.mean)}${un}, median ${V(R.med)}${un}, range ${V(R.range)}${un}`, why:`x̄ is the mean. The range is max ${MINUS} min: ${V(R.hi)} ${MINUS} ${V(R.lo)}.` };
    return { it:{ q:"dig" + q.v.join() }, ask:`${curlyP(R.title)}. Type these into the statistics mode of a calculator, or into cells A1 to A${R.n} of a spreadsheet.`, body:() => listT(R.v.map(V)), ans:L => `<table class="tblP kT dg"><tr>${["n", "x̄", "min", "median", "max", "range"].map(h => `<th>${h}</th>`).join("")}</tr><tr>${"<td></td>".repeat(6)}</tr></table>` + PLINE("The spreadsheet formula for the mean:") + (L >= 3 ? PLINE("The formula for the range:") : ""), key:`n = ${R.n}, x̄ = ${V(R.mean)}, min ${V(R.lo)}, median ${V(R.med)}, max ${V(R.hi)}, range ${V(R.range)}`, why:`<code>=AVERAGE(A1:A${R.n})</code>${li >= 3 ? ` and <code>=MAX(A1:A${R.n})-MIN(A1:A${R.n})</code>` : ""}. The mode is ${ENG.wt.modesT(R.modes)}: check it by putting the values in order.` };
  }
  const TYPES = [
    T_("A", "#c2410c", "#fff7ed", 2, "The mean: share it out", "Sweet: towers of cubes and a frame for each step. Mild: a zero, or a mean that isn’t whole. Medium: a list, then a frequency table with a row to help. Spicy: a frequency table on its own.", `5 + 2 + 8 + 3 + 2 = 20, and 20 ÷ 5 = 4`, "Find the mean.", wMean),
    T_("B", "#15803d", "#f0fdf4", 2, "The median: put them in order", "Sweet: an odd number of values. Mild: two in the middle. Medium: dot plots and stem-and-leaf plots. Spicy: frequency tables.", `4, 9, 12, 17, 31: the middle one is 12`, "Put them in order and find the median.", wMed),
    T_("C", "#0f766e", "#f0fdfa", 2, "The mode: how many are there?", "None, one, two or many, and the word for it: uniform, unimodal, bimodal, multimodal.", `3 and 7 turn up the most: bimodal`, "Find the mode, if there is one.", wMode),
    T_("D", "#7c3aed", "#faf5ff", 2, "The range: end to end", "One number, not two. From a list, then from graphs. Spicy: work back to a missing end.", `31 ${MINUS} 4 = 27`, "Find the range.", wRange),
    T_("E", "#1d4ed8", "#eff6ff", 2, "All four measures", "From a list, a dot plot, a column graph, a stem-and-leaf plot or a frequency table, with a table to fill in.", `mode 7, range 8, median 6, mean 5.5`, "Find all four measures.", wFour),
    T_("F", "#b45309", "#fffbeb", 2, "Where does it balance?", "Draw the balance point by eye, then find the mean to check.", `the mean is the balance point`, "Where does it balance?", wBal),
    T_("G", "#be185d", "#fdf2f8", 2, "Build data that fit the clues", "Draw five dots on a number line. From Medium: find two different sets. Usually many answers are right.", `median 5 and range 6: 2, 4, 5, 7, 8`, "Build data that fit the clues.", wBuild),
    T_("H", "#0369a1", "#f0f9ff", 2, "A missing value", "The mean gives the total. Sweet and Mild: draw the missing tower. Spicy: one more value moves the mean.", `mean 4 for 5 friends: 20 altogether`, "Find the missing value.", wMiss),
    T_("I", "#334155", "#f8fafc", 2, "What does it tell us?", "A measure in context. Choose the sentence that fits; from Medium, write it.", `a range of 9: the highest is 9 more than the lowest`, "What does it tell us?", wSay),
    T_("J", "#dc2626", "#fef2f2", 2, "Find the mistake", "Somebody’s working: not in order, the frequency given as the mode, a zero left out, dividing by the number of columns.", `“the range is 4 to 31”: it should be 27`, "Find the mistake and put it right.", wErr),
    T_("K", "#0d9488", "#f0fdfa", 1, "Use a calculator or a spreadsheet", "Sweet and Mild: read a calculator’s screen. From Medium: type the data in, and write the spreadsheet formula.", `x̄ is the mean`, "Use digital tools.", wDig, { max:4, tag:"calculator", tagCls:"extra" })
  ];
  function example(o){
    OPTS = o; const q = { tab:4, kind:"dot", ctx:"quiz", v:[3, 5, 5, 6, 8, 9], seed:3 }, W0 = t => `<span class="w">${t}</span>`;
    return `<div class="exStrip">${picP("wt", q, ENG.wt.derive(q), 52, { t:1, W:320, H:190, u:13 })}<div class="exBody"><div class="exHead">Worked example — <span style="text-transform:none;letter-spacing:0">the scores 3, 5, 5, 6, 8 and 9 on a quiz out of 10</span></div>${[["mean", "3 + 5 + 5 + 6 + 8 + 9 = 36, and 36 ÷ 6 = 6", "share it out"], ["median", "halfway between 5 and 6: 5.5", "the middle, in order"], ["mode", "5", "it turns up the most"], ["range", `9 ${MINUS} 3 = 6`, "from end to end"]].map(r => `<div class="exLine"><span class="k">${r[0]}</span><span>${r[1]}</span>${W0(" (" + r[2] + ")")}</div>`).join("")}</div></div>`;
  }
  startPage({ title:"Mean, Median, Mode and Range", paper:"Mean, Median, Mode and Range", code:"Stage 4 · MA4-DAT-C-02",
    types:TYPES, levels:LV_(["towers and short lists, no calculator", "zeros, decimals, two in the middle", "graphs, longer lists, clues", "frequency tables, one more value"]), example,
    yourTurn:turns([
      ["AF", "Ask five people how many letters are in their first name. Work out the mean. Is it a number anybody has?"],
      ["BCD", "Write seven numbers with a median of 10, a mode of 8 and a range of 9. Swap with a partner and check."],
      ["GH", "Write four clues for five numbers of your own. Can a partner find a set that fits?"],
      ["CE", "Write a set of eight numbers that is bimodal. What is its median?"],
      ["IJ", "Write a wrong answer for a question on this page. Can a partner find your mistake?"],
      ["AEK", "Which of the four measures would change if every value went up by 2? Try it."]
    ]),
    api:{ ePic, dzSVG, dzAns, dzP, dzK, dzGeo, statsOf } });
