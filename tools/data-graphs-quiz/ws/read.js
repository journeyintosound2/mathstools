  /* =====================================================================
     READING AND QUESTIONING GRAPHS: the paper's sections
     (tools/data-graphs-quiz/ws/read.js). The order of the third data
     tool: read it (A), true, false or can't tell (B), what comes next (C),
     how far to trust it (D), is it fair (E), how big it looks (F), a fair
     headline (G), draw it again fairly (H), and questions of your own (I).
     ===================================================================== */
  const LETS = "abcdef", gW = w => w * Math.min(1.08, SPC());
  const lineQ = (h, key, n) => `<div class="rdQ"><div class="rdA">${h}</div>${key != null ? `<div class="kA">${key}</div>` : `<div class="wl"></div>`.repeat(n || 1)}</div>`;
  /* one graph of a kind, with the statements and questions about it */
  function dataG(k, tab, ok){ const E0 = ENG.gs; for(let t = 0; t < 60; t++){ const g = E0.makeG(k); if(!g) continue; const q = Object.assign({ tab }, g, { seed:E0.newSeed() }); if(!E0.okQ(q).ok) continue; const R = E0.derive(q); if(!ok || ok(R, q)) return { q, R }; } return null; }
  const KW = { sweet:["col", "dot", "pict", "line"], mild:["line", "pie", "stem", "col", "bar", "pict", "hist", "dot"], medium:["hist", "pie", "stem", "line", "bar", "pict", "dot", "col"], spicy:["bar", "hist", "stem", "pie", "line", "dot", "pict", "col"] };
  /* ---------- A: read it ---------- */
  function wRead(level, i, o, used){
    const D = dataG(nxt(used, "A" + level, KW[level]), 1); if(!D) return null; const { q, R } = D, I = R.items, L0 = level === "sweet" ? ["unit", "read", "two"] : ["unit", "read", "two", "all"], T = level === "sweet" || level === "mild" ? null : (() => { const L = ENG.gs.tapItems(R, ENG.gs.rng(q.seed)); return L.length ? L[L.length - 1] : null; })();
    const fix = h => curlyP(h);
    const rows = key => L0.map((k, j) => lineQ(`<span class="dL">${LETS[j]})</span> ${fix(I[k].ask)}`, key ? fix(String(I[k].opts[0][0])) : null)).join("");
    return { it:{ q:"read" + q.kind + q.ctx + JSON.stringify(q.f || q.v) }, full:true, side:true, cc:"wsR", ask:"Read the title and the labels first. Then answer the questions.", fig:() => gsP(q, R, gW(88)), body:() => rows(false), bodyKey:rows(true), ans:() => "", key:"", why:curlyP(I.two.why) + (L0.includes("all") ? " " + curlyP(I.all.why) : "") };
  }
  /* ---------- B: true, false or can't tell ---------- */
  function wTfc(level, i, o, used){
    const li = LVI[level], D = dataG(nxt(used, "B" + level, KW[level].slice().reverse()), 2, R => R.st.length === 3); if(!D) return null; const { q, R } = D, S0 = ENG.gs.statements(R, ENG.gs.rng(q.seed + 9)), st = R.st.slice(); if(li >= 2){ const m = S0.filter(s => !st.some(x => x.t === s.t) && s.ev.length < R.n); const x = pick(m.length ? m : S0); if(!st.some(y => y.t === x.t)) st.push(x); }
    const V = { T:"true", F:"false", C:"can’t tell" }, row = (s, j, key) => `<div class="rdQ"><div class="rdA"><span class="dL">${LETS[j]})</span> ${curlyP(s.t)}</div>${key ? `<div class="kA">${V[s.v]}. <span class="kw">${curlyP(s.why)}</span></div>` : `<div class="tfc">${["true", "false", "can’t tell"].map(x => `<span class="cw">${x}</span>`).join("")}<span class="wd">${j === 0 || li < 1 ? "Evidence:" : ""}</span><span class="ln"></span></div>`}</div>`;
    return { it:{ q:"tfc" + q.kind + q.ctx + JSON.stringify(q.f || q.v) }, full:true, side:true, cc:"wsR", ask:"True, false, or can’t we tell from this graph? Circle one, then write the evidence. If we can’t tell, write what we would need to know.", fig:() => gsP(q, R, gW(84)), body:() => st.map((s, j) => row(s, j, false)).join(""), bodyKey:st.map((s, j) => row(s, j, true)).join(""), ans:() => "", key:"", why:"" };
  }
  /* ---------- C: what comes next? ---------- */
  const PNAME = { steady:"steady change", level:"levelling off", cycle:"repeating", none:"no clear pattern" };
  function wNext(level, i, o, used){
    const li = LVI[level], k = nxt(used, "C" + level, [["steady", "cycle"], ["steady", "cycle", "level"], ["level", "none", "cycle", "steady"], ["none", "level", "cycle", "steady"]][li]), q = trying(() => patQ(k), x => x.ctx !== "die" && !used.has("C:" + x.ctx), 60) || patQ(k), P = patD(q), c = P.c, E0 = ENG.gs; used.add("C:" + q.ctx);
    const pre = c.pre || "", u = c.u || "";
    return { it:{ q:"next" + q.ctx + q.f.join() }, ask:`${curlyP(c.t)} What do you expect ${P.at === "next" ? "next" : P.at}?`, fig:() => gsP(q, P.R, gW(80)), figKey:() => gsP(q, P.R, gW(80), { stepId:"rng" }), ans:L => circ(["steady", "levelling off", "repeating", "no pattern"], "The pattern:") + `<div class="ptAns ind"><span class="wt">Between ${pre}</span>${BX("w")}<span class="wt">and ${pre}</span>${BX("w")}<span class="wt">${u}</span></div>` + PLINE("Because") + (L >= 1 ? wls(1) : ""), key:`${PNAME[k]}; about ${E0.span3(c, P.s.lo, P.s.hi)}`, why:curlyP(P.how) };
  }
  /* ---------- D: how far can we trust it? ---------- */
  function wFar(level, i, o, used){
    const li = LVI[level], k = nxt(used, "D" + level, ["steady", "cycle", "level", "none"]), q = trying(() => patQ(k), x => !used.has("D:" + x.ctx) && !used.has("C:" + x.ctx), 40) || patQ(k), R = ENG.gs.derive(q), c = R.c; used.add("D:" + q.ctx); const O = shuffle(c.far.map(x => opt(curlyP(x[0]), x[1] === 1))), a = O.findIndex(x => x.ok);
    return { it:{ q:"far" + q.ctx + q.f.join() }, ask:`${curlyP(c.t)} ${curlyP(c.farQ)}`, fig:() => gsP(q, R, gW(80)), ans:L => L <= 1 ? mcHTML({ opts:O }) + `<div class="circ ind">Circle the letter.</div>` + (L >= 1 ? PLINE("Why?") : "") : PLINE("I think") + wls(1) + PLINE("because"), key:(li <= 1 ? `<b>${MCLET[a]}</b>&ensp;` : "") + O[a].h, why:curlyP(c.farT) };
  }
  /* ---------- E: is it fair? ---------- */
  function wFair(level, i, o, used){
    const E0 = ENG.gs, n = nth(used, "E" + level), it = freshIt(used, () => { for(let t = 0; t < 30; t++){ const x = gFair(level); const f = x.steps[0].opts[0].ok; if(f === (n % 3 === 1)) return x; } return gFair(level); }); if(!it) return null; const s = it.steps[0], fair = s.opts[0].ok, m = it.m0;
    const R = s.B(fair ? 0 : 1).opts, B = shuffle(E0.TK.filter(k => k !== m.R.kind)).slice(0, 2).map(k => E0.TRICK[k].n).concat(fair ? FAIRR[m.R.kind] : E0.TRICK[m.R.kind].n, fair ? [] : "The scale is fair, and so is the picture");
    return { it, ask:"Is this graph fair, or could it mislead us?", fig:() => gsP(m.mq, m.R, gW(80), { stepId:fair ? "fair" : null, scn:it.scn }), ans:L => circ(["fair", "misleading"]) + (L <= 1 ? bankHTML(once(it, "bk", () => shuffle(B)), "Choose from:") : "") + PLINE("Because") + wls(1), key:fair ? "fair" : "misleading", why:curlyP(fair ? FAIRR[m.R.kind] + "." : `${E0.TRICK[m.R.kind].n}. ${E0.TRT[m.R.kind](m.R.c)}`) };
  }
  /* ---------- F: how big does it look? ---------- */
  function wSize(level, i, o, used){
    const it = freshIt(used, () => gSize(level)); if(!it) return null; const s = it.steps[0], m = it.m0;
    return { it, ask:it.q.replace("How much bigger does it look, and what do the numbers say?", "How big does it look? What do the numbers say?"), fig:() => gsP(m.mq, m.R, gW(80)), ans:L => s.rows.map(r => `<div class="ptAns ind"><span class="wt">${r.lab}</span>${BX("w")}<span class="wt">${r.unit}</span></div>`).join("") + (L >= 2 ? PLINE("What makes it look that way?") : ""), key:s.rows.map(r => `${r.lab} ${dzNum(r.ans)} ${r.unit}`).join("; "), why:curlyP(ENG.gs.TRT[m.R.kind](m.R.c)) };
  }
  /* ---------- G: a fair headline ---------- */
  function wHead(level, i, o, used){
    const it = freshIt(used, () => gHead(level)); if(!it) return null; const s = it.steps[0], m = it.m0, a = s.opts.findIndex(x => x.ok), t = it.q.search(/<div class="tabW">/);
    return { it, full:m.R.c.f.length > 8, ask:L => L <= 1 ? it.q : it.q.replace("Which headline do the numbers support?", "Write a headline that the numbers support."), fig:() => gsP(m.mq, m.R, gW(80)), ans:L => L <= 1 ? mcHTML(s) + `<div class="circ ind">Circle the letter.</div>` : PLINE("My headline:") + wls(1) + PLINE("It is fair because"), key:LVI[level] <= 1 ? `<b>${MCLET[a]}</b>&ensp;${s.opts[a].h}` : `For example: ${s.opts[a].h}`, why:s.why() };
  }
  /* ---------- H: draw it again, fairly ---------- */
  function wRedraw(level, i, o, used){
    const E0 = ENG.gs, F0 = E0.FAIR.filter(c => c.k === "zero" || c.k === "scale" || c.k === "squash"), F = F0.filter(c => !used.has("H:" + c.id)), li = LVI[level], c = pick(F.length ? F : F0), q = { tab:4, kind:c.k, ctx:c.id }, R = E0.derive(q); used.add("H:" + c.id);
    const top = c.k === "zero" ? c.top : c.k === "squash" ? c.top0 : c.tk[c.tk.length - 1], step = c.k === "zero" ? c.step0 : c.k === "squash" ? c.step0 : E0.niceScale(top, 6).step, small = c.k === "squash" ? step / 5 : step / (step === 50 || step === 20 || step === 1 ? 5 : 4);
    const d = { k:c.k === "squash" ? "line" : "col", cats:c.cats || c.labs, f:c.f, step, top, snap:small, x:c.x, y:c.y, title:c.fair[0], W:430, H:310, small }, f = L => [{}, { nums:"two" }, { noNums:true, noTitle:true, wl:true }, { noNums:true, noNames:true, noTitle:true, wl:true }][L];
    const vals = freqT(c.x, c.cats || c.labs, c.y, c.f.map(v => c.pre ? c.pre + v.toFixed(2) : V(v)));
    return { it:{ q:"redraw" + c.id }, full:true, cc:"wsH2", ask:L => `${curlyP(c.t)} Draw the graph again so that it is fair${L < 2 ? ": the axes are ready" : ", and write a fair headline as the title"}.`, fig:"", body:() => vals, ans:L => `<div class="twoG ind"><div>${gsP(q, R, gW(80))}</div><div>${dzP(d, gW(86), f(L))}</div></div>` + PLINE("What changed, now that it is fair?"), key:`<div class="twoG"><div>${gsP(q, R, gW(80))}</div><div>${dzK(d, gW(86))}</div></div>`, why:`${curlyP(E0.TRICK[c.k].fix)}. ${curlyP(E0.FXT[c.k](c))}` };
  }
  /* ---------- I: ask your own questions ---------- */
  function wOwn(level, i, o, used){
    const D = dataG(nxt(used, "I" + level, KW[level].slice(1)), 1); if(!D) return null; const { q, R } = D, S0 = ENG.gs.statements(R, ENG.gs.rng(q.seed)), C = S0.find(s => s.v === "C"), J = ["One value on the graph answers it", "You need two values to answer it", "This graph can’t answer it"], kA = [R.items.read.ask, R.items.two.ask, `“${curlyP(C.t)}” Is that true? We would need to know ${C.need}.`];
    return { it:{ q:"own" + q.kind + q.ctx + JSON.stringify(q.f || q.v) }, full:true, side:true, cc:"wsR", ask:"Write three questions about this graph. Then swap with a partner and answer theirs.", fig:() => gsP(q, R, gW(84)), body:() => J.map((h, j) => lineQ(`<span class="dL">${LETS[j]})</span> ${h}:`, null, level === "sweet" || level === "mild" ? 2 : 2)).join(""), bodyKey:J.map((h, j) => lineQ(`<span class="dL">${LETS[j]})</span> ${h}. For example:`, curlyP(kA[j]))).join(""), ans:() => "", key:"", why:"" };
  }
  const TYPES = [
    T_("A", "#1d4ed8", "#eff6ff", 2, "Read the graph", "Eight kinds of graph in turn. First what one gap, symbol, dot or leaf stands for, then one value, two values, and the whole graph.", `7 is halfway between 6 and 8`, "Read the graph.", wRead),
    T_("B", "#7c3aed", "#faf5ff", 2, "True, false, or can’t tell?", "Three statements about one graph, four from Medium, each with its evidence. Can’t tell means the graph doesn’t show it: write what we would need to know.", `“the tennis players are good at it”: can’t tell`, "True, false, or can’t tell? Give the evidence.", wTfc),
    T_("C", "#0f766e", "#f0fdfa", 2, "What comes next?", "Name the pattern, then give a sensible range for the next reading, with a reason. Some have no pattern.", `about 60 to 65, if it keeps going up by 4 to 9`, "What comes next?", wNext),
    T_("D", "#0369a1", "#f0f9ff", 2, "How far can we trust it?", "The same patterns, followed much further. When does the pattern have to stop?", `a battery can’t go below 0%`, "How far can we trust the pattern?", wFar),
    T_("E", "#dc2626", "#fef2f2", 2, "Is it fair?", "Fair and misleading graphs mixed. Circle one and say why. A bank of reasons at Sweet and Mild.", `the axis starts at 180, not 0`, "Fair or misleading?", wFair),
    T_("F", "#c2410c", "#fff7ed", 2, "How big does it look?", "How many times as big it looks, and what the numbers say.", `looks 4 times as tall; really 12 points more`, "How big does it look?", wSize, { max:4 }),
    T_("G", "#be185d", "#fdf2f8", 2, "A headline the numbers support", "The headline goes too far. Choose a fair one; from Medium, write your own.", `“Gold leads by 9 points”`, "A fair headline.", wHead),
    T_("H", "#15803d", "#f0fdf4", 1, "Draw it again, fairly", "A misleading graph beside axes to draw it on again. The axes fade from Sweet to Spicy.", `start the axis at 0`, "Draw it again, fairly.", wRedraw, { max:3 }),
    T_("I", "#334155", "#f8fafc", 1, "Ask your own questions", "Three questions to write about one graph: one it answers with one value, one that needs two, and one it can’t answer.", `“Why did Friday have the most?”`, "Write your own questions.", wOwn, { max:3, off:true, tag:"extra", tagCls:"extra" })
  ];
  function example(o){
    OPTS = o; const q = { tab:2, kind:"col", ctx:"travel", f:[9, 5, 6, 2, 3], seed:11 }, R = ENG.gs.derive(q), W0 = t => `<span class="w">${t}</span>`;
    return `<div class="exStrip">${gsP(q, R, 54, { W:360, H:240, u:12.5 })}<div class="exBody"><div class="exHead">Worked example — <span style="text-transform:none;letter-spacing:0">true, false, or can’t we tell?</span></div>${[["true", "Bus is the most common way.", "9 students, the most"], ["false", "More students walk than come by car.", "5 walk, 6 come by car"], ["can’t tell", "The walkers live close to school.", "how far away do they live?"]].map(r => `<div class="exLine"><span class="k">${r[0]}</span><span>${r[1]}</span>${W0(" (" + r[2] + ")")}</div>`).join("")}</div></div>`;
  }
  startPage({ title:"Reading and Questioning Graphs", paper:"Reading and Questioning Graphs", code:"Stage 4 · MA4-DAT-C-01",
    types:TYPES, levels:LV_(["four kinds of graph, clear evidence", "all eight kinds, patterns", "harder statements, reasons written", "statements that sound true, no patterns"]), example,
    yourTurn:turns([
      ["AI", "Find a graph online or in a newspaper. Write one thing it shows and one thing it can’t tell us."],
      ["EFGH", "Draw an unfair graph of your own marks. Then draw it fairly. What did you change?"],
      ["B", "Write three statements about any graph on this page: one true, one false, and one we can’t tell."],
      ["C", "Measure your pulse every minute for five minutes after running on the spot. Predict the next reading first."],
      ["EG", "Write a headline that goes too far for a graph on this page. Swap with a partner and fix each other’s."],
      ["CD", "Which would you trust further into the future: the tides, or your savings? Say why."]
    ]),
    api:{ ePic, dzSVG, dzAns, gsP, dataG } });
