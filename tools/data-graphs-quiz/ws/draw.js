  /* =====================================================================
     CLASSIFYING AND DRAWING DATA: the paper's sections
     (tools/data-graphs-quiz/ws/draw.js). The order of the first two data
     tools: the variable and its kind (A, B), what each kind can do (C),
     the question that gives the data (D), which graph (E); then the graphs
     to draw, each on axes that fade from Sweet to Spicy (F to J), a graph
     to check (K), and a full page to plan an infographic (L).
     ===================================================================== */
  const TICK = on => `<span class="tk${on ? " on" : ""}">${on ? "✓" : ""}</span>`;
  const KS4 = ["dis", "con", "ord", "nom"], kindW = k => KNL[k] + (k === "nom" || k === "ord" ? " (categorical)" : " (numerical)");
  /* ---------- A: the variable and its kind ---------- */
  function wVar(level, i, o, used){
    const li = LVI[level], cols = li === 0 ? [["n", "Numerical"], ["c", "Categorical"]] : KS4.map(k => [k, KN[k]]), C = []; if(i === 0) kdUsed = new Set();
    const ks = li === 0 ? shuffle(["dis", "con", "nom", "ord", pick(["dis", "nom"])]) : shuffle(KS4.concat(pick(KS4), li >= 2 ? pick(["nom", "con"]) : []));
    ks.forEach((k, j) => { const c = kdCard(k, li < 2 ? false : li === 2 ? j < 2 ? true : false : j < 4 ? true : null, C.map(x => x.id)) || kdCard(k, null, C.map(x => x.id)); C.push(c); });
    const giveV = li === 0, is = (c, k) => k === c.k || (k === "n" && kdNum(c)) || (k === "c" && !kdNum(c));
    const tbl = key => `<table class="tblP kT"><tr><th class="l">The question asked</th><th class="l">The variable</th>${cols.map(x => `<th>${x[1]}</th>`).join("")}</tr>${C.map((c, j) => `<tr><td class="l">${c.q}</td><td class="l">${giveV || j === 0 ? c.v : key ? `<b class="kA">${c.v}</b>` : ""}</td>${cols.map(x => `<td>${key ? (is(c, x[0]) ? `<b class="kA">✓</b>` : "") : ""}</td>`).join("")}</tr>`).join("")}</table>`;
    return { it:{ q:"var" + C.map(c => c.id).join() }, full:true, ask:giveV ? "Would an average of the answers mean something? Tick numerical or categorical." : "Write the variable, then tick the kind of data. The first variable is done for you.", body:() => tbl(false), bodyKey:tbl(true), ans:() => "", key:"", why:C.filter(c => c.tr).map(c => `<b>${c.v}</b>: ${!kdNum(c) && c.r1 ? c.r1 : c.r2}`).join(" ") };
  }
  /* ---------- B: what kind, and why? ---------- */
  function wKind(level, i, o, used){
    const it = freshIt(used, () => kKind(level, level === "sweet" && i % 2 === 1)); if(!it) return null; const s = it.steps[0], a = s.opts.findIndex(x => x.ok), R = s.B(a).opts;
    return { it, ask:"What kind of data are these, and how do you know?", fig:"", body:() => it.q.slice(it.q.indexOf('<div class="kCard">')), ans:L => circ(s.opts.map(x => x.h)) + (L <= 1 ? bankHTML(R.map(x => x.h), "Reasons to choose from:") + PLINE("Reason:") + wls(1) : PLINE("Reason:") + wls(1)), key:s.opts[a].h, why:s.why() };
  }
  /* ---------- C: one topic, four kinds of data ---------- */
  function wFour(level, i, o, used){
    const T0 = ENG.kd.TOPICS.filter(t => !used.has("C:" + t.id)), t = pick(T0.length ? T0 : ENG.kd.TOPICS), li = LVI[level]; used.add("C:" + t.id);
    const O = shuffle(["nom", "ord", "dis", "con"]), show = li === 0, H = ["Count them", "Put in order", "Find an average", "A value in between"];
    const an = k => t[k][1].map(v => V2(v) + (typeof v === "number" && t[k][2] ? t[k][2] : "")).join(", "), Y = k => { const n = ["nom", "ord", "dis", "con"].indexOf(k); return [true, n >= 1, n >= 2, n >= 3]; };
    const tbl = key => `<table class="tblP kT"><tr><th class="l">The question, and five answers</th><th>Kind of data</th>${H.map(x => `<th class="nr">${x}</th>`).join("")}</tr>${O.map(k => `<tr><td class="l"><b>${t[k][0]}</b><br><span class="sm">${an(k)}</span></td><td>${show ? KNL[k] : key ? `<b class="kA">${KNL[k]}</b>` : ""}</td>${Y(k).map(y => `<td>${key ? (y ? `<b class="kA">✓</b>` : "✗") : ""}</td>`).join("")}</tr>`).join("")}</table>`;
    return { it:{ q:"four" + t.id }, full:true, ask:`The topic is <b>${lc1K(t.t)}</b>. ${show ? "What can we do with each set of answers? Put ✓ or ✗ in every box." : "Name the kind of data each question gives. Then put ✓ or ✗ to show what we can do with the answers."}`, body:() => tbl(false) + (li >= 2 ? PLINE("What do you notice about the ticks?") : ""), bodyKey:tbl(true), ans:() => "", key:"", why:"Each kind can do what the one before it can, and one thing more: nominal, ordinal, discrete, continuous." };
  }
  /* ---------- D: ask for the data you want ---------- */
  function wAsk(level, i, o, used){
    const li = LVI[level];
    if(li <= 1){ const it = freshIt(used, () => kAsk(level)); if(!it) return null; const s = it.steps[0], a = s.opts.findIndex(x => x.ok); return { it, ask:it.q, fig:"", ans:() => mcHTML(s) + PLINE("Letter:"), key:`<b>${MCLET[a]}</b>&ensp;${s.opts[a].h}`, why:s.why() }; }
    const F = ENG.kd.TOPICS.filter(t => !used.has("D:" + t.id)), t = pick(F.length ? F : ENG.kd.TOPICS), ks = shuffle(KS4).slice(0, 2); used.add("D:" + t.id);
    return { it:{ q:"ask" + t.id }, ask:`You are collecting data about <b>${lc1K(t.t)}</b>. Write a question that gives <b>${KNL[ks[0]]}</b> data, and one that gives <b>${KNL[ks[1]]}</b> data.`, ans:() => ks.map(k => `<div class="mrow ind"><span class="wd">${cap(KNL[k])}:</span><span class="ln"></span></div>` + wls(1)).join(""), key:`For example: ${ks.map(k => `${KNL[k]}, “${t[k][0]}”`).join("; ")}`, why:ks.map(k => `${cap(KNL[k])}: ${KSAY[k]}.`).join(" ") };
  }
  /* ---------- E: which graph, and why? ---------- */
  function wGraph(level, i, o, used){
    const it = freshIt(used, () => kGraph(level)); if(!it) return null; const s = it.steps[0], G = s.opts, d = ENG.kd.DATI[it.m1.mq.ctx], good = G.filter(x => x.ok);
    const R = s.B(0).opts.map(x => x.h);
    return { it, full:G.length > 3 && it.q.includes("lst"), ask:it.q.replace("Choose a graph, then the reason that goes with it.", "Circle a graph, then say why."), fig:"", ans:L => circ(G.map(x => x.h), "Graph:") + (L <= 1 ? bankHTML(R, "Reasons to choose from:") : "") + PLINE("Because") + (L >= 1 ? wls(1) : ""), key:good.map(x => x.h).join(" or "), why:good.map(x => `<b>${x.h}</b>: ${x.why}`).join(" ") };
  }
  /* ---------- the graphs to draw: what is left for the student ---------- */
  const FADE = L => [{}, { nums:"two" }, { noNums:true, noNames:true, noTitle:true, wl:true }, { noNums:true, noNames:true, noTitle:true, noCats:true, noEdges:true, wl:true }][L];
  const SAYD = (g, L) => [`Draw the ${g}.`, `Finish the numbers on the scale, then draw the ${g}.`, `Draw a ${g}. Write the scale, the labels and a title.`, `Draw a ${g}, with everything a graph needs.`][L];
  const tabOf = it => { const a = it.q.search(/<div class="(tabW|lst)">/); return a < 0 ? "" : it.q.slice(a); };
  /* the data first, then the axes under them */
  const drawQ = (tab, f, k) => ({ fig:"", body:L => tab + `<div class="figRow">${f(L)}</div>`, bodyKey:tab + `<div class="figRow">${k()}</div>`, ans:() => "" });
  function noSm(d){ const x = Object.assign({}, d); if(x.small === undefined || x.small === false) delete x.small; return x; }
  /* ---------- F: column graphs and pictograms ---------- */
  function wCol(level, i, o, used){
    const pict = nth(used, "F") % 2 === 1, it = freshIt(used, () => (pict ? bPict : bCol)(level === "medium" && !pict ? "mild" : level)); if(!it) return null; const s = it.steps[0], w = 75;
    if(pict){ const d = Object.assign({}, s.dz, { W:400, H:64 + s.dz.f.length * 44 });
      return { it, ask:L => L >= 2 ? `Draw a pictogram. Choose a key that works, and use a simple shape for the symbol.` : `Draw the pictogram. One symbol stands for ${d.K} ${d.of}. A simple shape will do.`, ...drawQ(tabOf(it), L => dzP(L >= 2 ? Object.assign({}, d, { noKey:true }) : d, w, { slots:L === 0, noTitle:L >= 2, wl:true }), () => dzK(d, w)), ans:L => L >= 2 ? PLINE("One symbol stands for") : "", key:`Key: one symbol stands for ${d.K} ${d.of}`, why:s.why() + " Another key can work as well, if every row uses whole symbols and halves." }; }
    const d = noSm(Object.assign({}, s.dz, { W:400, H:300 }));
    return { it, ask:L => SAYD("column graph", L), ...drawQ(tabOf(it), L => dzP(d, w, FADE(L)), () => dzK(d, w)), key:"", why:`The scale starts at 0 and goes up in equal steps. The columns are the same width, with equal gaps.` };
  }
  /* ---------- G: dot plots and stem-and-leaf plots ---------- */
  const stemP = (d, L, key) => `<div class="stP"><div class="stT">${L < 2 || key ? d.title : `<span class="sm">Title:</span><span class="ln"></span>`}</div>${d.rows.map((r, j) => `<div class="stR"><span class="stS">${L < 2 || key ? d.lo + j : ""}</span><span class="stL">${key ? `<b class="kA">${r.join("&ensp;")}</b>` : ""}</span></div>`).join("")}<div class="stK">${L < 2 || key ? "Key: " + d.key : `<span class="sm">Key:</span><span class="ln"></span>`}</div></div>`;
  function wDot(level, i, o, used){
    const stem = nth(used, "G") % 2 === 1, it = freshIt(used, () => (stem ? bStem : bDot)(stem && level === "sweet" ? "mild" : level)); if(!it) return null; const s = it.steps[0], w = 75, lead = curlyP(it.q.split(". ")[0]);
    if(stem) return { it, ask:L => `${lead}. ${L < 2 ? "Write the leaves in order." : "Draw a stem-and-leaf plot, with the leaves in order, a title and a key."}`, fig:"", body:L => tabOf(it) + stemP(s.dz, L, false), bodyKey:tabOf(it) + stemP(s.dz, 0, true), ans:() => "", key:"", why:s.why() };
    const d = Object.assign({}, s.dz, { W:400, H:210 });
    return { it, ask:L => `${lead}. ${L === 0 ? "Draw a dot for each value." : L === 1 ? "Finish the numbers on the line, then draw the dot plot." : "Draw a dot plot. Write the numbers, a label and a title."}`, ...drawQ(tabOf(it), L => dzP(d, w, L === 0 ? {} : L === 1 ? { nums:"two" } : { noNums:true, noNames:true, noTitle:true, wl:true }), () => dzK(d, w)), key:"", why:s.why() };
  }
  /* ---------- H: histograms, and the polygon from Medium ---------- */
  function wHist(level, i, o, used){
    const li = LVI[level], it = freshIt(used, () => li >= 2 ? bHist(level, true) : bHist(level)); if(!it) return null; const s = it.steps[0], poly = li >= 2, d0 = Object.assign({}, s.dz, { W:430, H:300, k:poly ? "poly" : "hist" }), d = noSm(d0), lead = curlyP(it.q.split(/, in order\. |\. /)[0]), w = 98 * Math.min(1.05, SPC());
    const V0 = it.m1.mq.v.slice().sort((a, b) => a - b), tbl = key => `<table class="tblP kT cl"><tr><th>Class</th><th>Tally</th><th>Frequency</th></tr>${d.f.map((f, j) => `<tr><td>${clsN(d.ed[j], d.ed[j + 1])}</td><td>${key ? tally(f) : ""}</td><td>${key ? `<b class="kA">${f}</b>` : ""}</td></tr>`).join("")}</table>`;
    const given = `<table class="tblP kT cl"><tr><th>Class</th><th>Frequency</th></tr>${d.f.map((f, j) => `<tr><td>${clsN(d.ed[j], d.ed[j + 1])}</td><td><b>${f}</b></td></tr>`).join("")}</table>`;
    const F = L => { const f = Object.assign({}, FADE(L), { noCols:true }); if(L === 2) f.noNames = false; return f; };
    return { it, full:true, side:true, cc:"wsH", ask:L => `${lead}${poly ? ". Count the values in each class. Then draw the histogram, and its frequency polygon in another colour." : `. ${L === 0 ? "Draw the histogram." : "Finish the scale, then draw the histogram."}`}`, body:() => (poly ? listT(V0) + tbl(false) : given), bodyKey:poly ? tbl(true) : given, fig:L => dzP(d, w, F(L)), figKey:() => dzK(d, w), ans:() => "", key:"", why:`The columns touch, because the classes have no gaps between them.${poly ? " Each point of the polygon is above the middle of a class, and the line comes down to 0 half a class past each end." : ""}` };
  }
  /* ---------- I: line graphs ---------- */
  function wLine(level, i, o, used){
    const it = freshIt(used, () => bLine(level)); if(!it) return null; const s = it.steps[0], d = Object.assign({}, s.dz, { W:620, H:300 }), w = 150 * Math.min(1.1, SPC()), miss = d.f.indexOf(null), lead = curlyP(it.q.split(/ Plot each/)[0]);
    return { it, full:true, cc:"wsL", ask:L => `${lead} ${miss >= 0 ? "One reading is missing. " : ""}${SAYD("line graph", L)}`, body:() => tabOf(it), bodyKey:tabOf(it), fig:"", ans:L => `<div class="figRow ind">${dzP(d, w, FADE(L))}</div>` + (miss >= 0 ? PLINE("What can you say about the missing reading?") : ""), key:`<div class="figRow">${dzK(d, w)}</div>`, why:s.why() };
  }
  /* ---------- J: divided bars and sector graphs, at their true size ---------- */
  function wShare(level, i, o, used){
    const bar = nth(used, "J") % 2 === 0, it = freshIt(used, () => (bar ? bBar : bPie)(level)); if(!it) return null; const s = it.steps[0], d0 = s.dz, m = ENG.bg.derive(it.m1.mq), c = m.c, U = bar ? " cm" : "°", tot = bar ? d0.cm : 360, one = dzNum(rd(tot / d0.N, 2)), val = v => dzNum(rd(v * tot / d0.N, 2));
    const d = Object.assign({}, d0, bar ? { W:540, H:86, by:10 } : { W:300, H:272, cy:136 }), w = bar ? d.cm * 10 * 540 / 500 : 300 * 30 / 124, F = v => c.money ? "$" + v : v + (c.un || "");
    const tbl = (key, L) => `<table class="tblP kT cl"><tr><th class="l">${c.x}</th>${d.cats.map(x => `<td><b>${x}</b></td>`).join("")}<th>Total</th></tr><tr><th class="l">${c.money ? "Cost" : c.un ? "Area" : cap(c.of)}</th>${d.f.map(x => `<td>${F(x)}</td>`).join("")}<td>${F(d.N)}</td></tr><tr><th class="l">${bar ? "Length" : "Angle"}</th>${d.f.map((x, j) => `<td>${key ? `<b class="kA">${val(x)}${U}</b>` : L === 0 && j === 0 ? val(x) + U : ""}</td>`).join("")}<td>${key ? `<b class="kA">${tot}${U}</b>` : L <= 1 ? tot + U : ""}</td></tr></table>`;
    const oneL = (key, L) => key ? `<div class="keyAns ind">Each ${c.one}: ${tot}${U} ÷ ${d.N} = ${one}${U}</div>` : L === 0 ? `<div class="hintP ind">Each ${c.one} gets ${tot}${U} ÷ ${d.N} = ${one}${U}.</div>` : L === 1 ? `<div class="ptAns ind"><span class="wt">Each ${c.one} gets ${tot}${U} ÷</span>${BX("w")}<span>=</span>${BX("w")}<span class="wd">${U}</span></div>` : PLINE(`Each ${c.one} gets`, U);
    const pic = () => `<div class="figRow ind sh">${bar ? dzP(d, w, { noTitle:true }) : dzP(d, w, { noTitle:true })}</div>`;
    return { it, full:true, cc:"wsJ", ask:L => bar ? `Complete the table. Then draw the divided bar graph with a ruler: the bar is ${d.cm} cm long.${L >= 2 ? " Give it a title." : ""}` : `Complete the table. Then draw the sector graph with a protractor, starting from the line.${L >= 2 ? " Give it a title." : ""}`, body:L => tbl(false, L) + oneL(false, L), bodyKey:tbl(true) + oneL(true), fig:"", ans:pic, key:`<div class="figRow sh">${dzP(d, w, { key:true, show:true, noTitle:true }, dzAns(d))}</div>`, why:bar ? "The parts touch, and together they make the whole bar." : "The angles add to 360°." };
  }
  /* ---------- K: check a graph ---------- */
  function wCheck(level, i, o, used){
    const li = LVI[level], k = nxt(used, "K" + level, [["flaw", "miss", "scale"], ["flaw", "scale", "miss"], ["edge", "flaw", "scale"], ["flaw", "edge", "scale"]][li]);
    const it = freshIt(used, () => k === "miss" ? bMiss(level) : k === "scale" ? bScale(level) : k === "edge" ? bEdge(level) : bFlaw(level)); if(!it) return null; const s = it.steps[0], a = s.opts.findIndex(x => x.ok), pic = it.pic ? mmW(it.pic, 75) : "";
    const short = k === "flaw" && s.opts.length <= 5 && s.opts.every(x => stripT(x.h).length < 14);
    return { it, ask:it.q, fig:() => pic, ans:L => (short ? circ(s.opts.map(x => x.h)) : L >= 3 && k !== "scale" && k !== "edge" ? "" : mcHTML(s) + (L < 2 ? `<div class="circ ind">Circle the letter.</div>` : "")) + (L >= 1 ? PLINE(L >= 3 && !short && k !== "scale" && k !== "edge" ? "What is wrong?" : "How do you know?") : ""), key:(short ? "" : `<b>${MCLET[a]}</b>&ensp;`) + s.opts[a].h, why:s.why() };
  }
  /* ---------- L: plan an infographic (a full page) ---------- */
  function wPlan(level, i, o, used){
    const li = LVI[level], F = ENG.bg.STORY.filter(s => !used.has("L:" + s.id)), s = pick(F.length ? F : ENG.bg.STORY), own1 = li === 3; used.add("L:" + s.id);
    const row = (n, h, inner) => `<div class="plB"><div class="plH"><span class="plN">${n}</span>${h}</div>${inner}</div>`, LN = k => `<div class="wl"></div>`.repeat(k);
    const data = own1 ? `<div class="hintP">Use data your group has collected, or data from a source you can name. Say how many, who and when.</div><table class="tblP kT plT">${[0, 1].map(() => `<tr>${"<td></td>".repeat(7)}</tr>`).join("")}</table>` : `<div class="plD">${curlyP(s.ask)}${s.num ? listT(s.v) : freqT(s.x, (s.pre ? s.cats.map(c => s.pre + c) : s.cats), s.y, s.f)}</div>`;
    const Ck = ["The headline is true for these data", "The graph suits the kind of data", "The scale starts at 0, or there is a key", "Every axis or part has a label", "The source is there, with how many", "It would be fair to somebody who disagrees"];
    const ok = s.heads.find(h => h[0] === "ok"), nu = s.nums.find(h => h[0] === "ok"), g = s.graphs.find(x => x[1] === "best");
    const page = `<div class="plan">${row(1, "Who is it for, and what do they need to know?", own1 ? LN(2) : `<div class="plD">${curlyP(s.brief)}</div>` + (li >= 1 ? LN(1) : ""))}${row(2, "The data", data)}<div class="plTwo">${row(3, "The headline: what the data show, in one line", (li === 0 ? `<div class="hintP">“${s.heads.find(h => h[0] === "vague")[1]}” is only a topic. Say what the data show.</div>` : "") + LN(1)).replace('class="plB"', 'class="plB w2"')}${row(4, "The small print: source, how many", LN(1))}</div><div class="plTwo">${row(5, "One number to make big", `<div class="plBig"></div>`)}${row(6, "Which graph, and why?", (li <= 1 ? circ(shuffle(s.graphs.map(x => x[2])), "") : "") + LN(li <= 1 ? 1 : 2)).replace('class="plB"', 'class="plB w2"')}</div>${row(7, "Sketch it: headline, big number, graph, labels", `<div class="plSk"></div>`)}${row(8, "Check it", `<div class="plC">${Ck.map(x => `<div>${TICK(false)}<span>${x}</span></div>`).join("")}</div>`)}</div>`;
    const kH = own1 ? "" : `<div class="keyAns">One way to do it</div><div class="plKey"><div><b>Headline</b> “${ok[1]}” <span class="sm">${ok[2]}</span></div><div><b>Big number</b> ${nu[1]} ${nu[2]}</div><div><b>Graph</b> ${g[2]}. <span class="sm">${g[3]}</span></div><div><b>Not</b> “${s.heads.find(h => h[0] === "no")[1]}”: ${s.heads.find(h => h[0] === "no")[2]}</div><div><b>Source</b> ${s.src} (made-up data)</div></div>`;
    return { it:{ q:"plan" + s.id + own1 }, full:true, cc:"wsPlan", ask:own1 ? "Plan an infographic for data of your own." : "Plan an infographic for these data.", fig:"", body:() => page, bodyKey:own1 ? "" : kH.replace(/^<div class="keyAns">/, '<div class="keyAns">').replace('class="plKey"', 'class="plKey"'), ans:() => "", key:own1 ? "Check it against the six points on the page." : "", why:"" };
  }
  const TYPES = [
    T_("A", "#1d4ed8", "#eff6ff", 1, "Name the variable, tick the kind", "Survey questions in a table. Sweet: numerical or categorical. From Mild: write the variable and tick discrete, continuous, ordinal or nominal. From Medium: the ones that fool people, such as postcodes and places in a race.", `How long did you sleep? → hours of sleep, continuous`, "Name the variable and its kind.", wVar, { max:3 }),
    T_("B", "#0369a1", "#f0f9ff", 2, "What kind, and why?", "Five answers to a question: circle the kind of data and give the reason. A bank of reasons at Sweet and Mild.", `S, M, L, XL: ordinal, because the names have an order`, "What kind of data, and why?", wKind),
    T_("C", "#6d28d9", "#f5f3ff", 1, "One topic, four kinds of data", "The same topic asked about four ways. Tick what makes sense for each: count, put in order, average, find a value in between.", `nominal data can be counted, but not averaged`, "One topic, four kinds of data.", wFour, { max:3 }),
    T_("D", "#7c3aed", "#faf5ff", 2, "Ask for the data you want", "Choose the survey question that gives a kind of data. From Medium: write your own questions.", `ordinal: how well did you sleep? badly, OK, well`, "Which question gives the data?", wAsk),
    T_("E", "#be185d", "#fdf2f8", 2, "Which graph, and why?", "A dataset and something we want to know. Circle a graph that answers it and give the reason. Often more than one is right.", `temperature through the day: a line graph, to see the change`, "Which graph, and why?", wGraph),
    T_("F", "#c2410c", "#fff7ed", 2, "Draw a column graph or a pictogram", "Turn about. Sweet: only the drawing. Mild: finish the scale. Medium: write the scale, labels and title. Spicy: a grid and nothing else.", `8 is halfway between the lines for 6 and 10`, "Draw the graph.", wCol),
    T_("G", "#b45309", "#fffbeb", 2, "Draw a dot plot or a stem-and-leaf plot", "Turn about, from a list of values. A value that comes up twice gets two dots, or two leaves.", `4 | 1 3 3 7 : 41, 43, 43, 47`, "Draw a plot that keeps every value.", wDot),
    T_("H", "#0f766e", "#f0fdfa", 1, "Draw a histogram", "Sweet and Mild: from a table of classes. From Medium: tally the values into classes first, then draw the histogram and its frequency polygon.", `150 goes in the class 150 to &lt;160`, "Draw the histogram.", wHist, { max:3 }),
    T_("I", "#0d9488", "#f0fdfa", 1, "Draw a line graph", "Readings over time. From Medium one reading is missing: it keeps its place, but has no point.", `equal times, equal spaces`, "Draw the line graph.", wLine, { max:3 }),
    T_("J", "#15803d", "#f0fdf4", 1, "Draw a divided bar or a sector graph", "Turn about: find the lengths or the angles, then draw with a ruler or a protractor. The bar and the circle print at their true size.", `24 students: each gets 360° ÷ 24 = 15°`, "Share out the whole.", wShare, { max:4, tag:"ruler, protractor", tagCls:"extra" }),
    T_("K", "#dc2626", "#fef2f2", 2, "Check the graph", "What is missing, which part is drawn wrongly, which scale or key works, and which class a value on an edge goes in.", `the scale goes 0, 5, 20: the steps aren’t equal`, "Check the graph.", wCheck),
    T_("L", "#334155", "#f8fafc", 1, "Plan an infographic (a full page)", "The last page, if you want it: who it is for, the headline, one big number, the graph and why, a sketch, the source and six checks. The data are given up to Medium; at Spicy the group brings its own.", `“Only 1 in 8 of our class rides to school”`, "Plan an infographic.", wPlan, { max:2, off:true, tag:"full page", tagCls:"extra" })
  ];
  function example(o){
    OPTS = o; const W0 = t => `<span class="w">${t}</span>`, d = { k:"col", cats:["Bus", "Car", "Walk", "Bike"], f:[9, 7, 5, 3], step:2, top:10, snap:1, x:"Way of travelling", y:"Number of students", title:"How our class gets to school", W:360, H:240 };
    return `<div class="exStrip">${dzP(d, 58, { vals:true }, d.f)}<div class="exBody"><div class="exHead">Worked example — <span style="text-transform:none;letter-spacing:0">24 students were asked how they get to school. Which way is most common?</span></div>${[["variable", "way of travelling", ""], ["kind", "nominal", "names, and none comes before another"], ["graph", "column graph", "the heights are easy to compare"], ["draw", "scale from 0 in equal steps, labels, title, source", ""]].map(r => `<div class="exLine"><span class="k">${r[0]}</span><span>${r[1]}</span>${r[2] ? W0(" (" + r[2] + ")") : ""}</div>`).join("")}</div></div>`;
  }
  startPage({ title:"Classifying and Drawing Data", paper:"Classifying and Drawing Data", code:"Stage 4 · MA4-DAT-C-01",
    types:TYPES, levels:LV_(["two kinds, axes ready", "four kinds, finish the scale", "tricky ones, your own scale and labels", "a blank grid, raw values"]), example,
    yourTurn:turns([
      ["ABCD", "Write four survey questions about your favourite game: one for each kind of data."],
      ["AE", "Find a graph on a cereal box, in a newspaper or in an app. What is the variable, and what kind of data is it?"],
      ["G", "Ask ten people how many screens are in their home. Draw a dot plot of the answers."],
      ["I", "Write down the temperature every hour for one school day, then draw a line graph."],
      ["ABC", "Your shoe size, your postcode, your height, your place in a race: which one makes sense to average? Why?"],
      ["FGHIJK", "Draw a graph with one mistake in it. Swap with a partner and find each other’s mistake."]
    ]),
    api:{ ePic, dzSVG, dzAns, dzP, dzK, dzGeo } });
