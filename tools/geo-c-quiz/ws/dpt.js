  /* =====================================================================
     DEFINITIONS, PROPERTIES AND TESTS — the paper's sections
     (tools/geo-c-quiz/ws/dpt.js). The order is the teaching tool's tabs:
     which is the definition (A), the family tree to fill in (B), always,
     sometimes or never (C), prove a property (D), is it a test? (E),
     prove a test (F), use what's proven (G), name the shape (H), spot the
     mistake (I, off) and fluency (J, off). The definitions are the
     inclusive ones (a square is a rectangle and a rhombus, a rhombus is a
     kite and a parallelogram, a parallelogram is a trapezium).
     ===================================================================== */
  RSN = k => cap(DPT().B(RS_DPT(k)));
  const NMs = nm => DPT().NAME[nm] || nm;
  const circW = ws => ws.map(w => `<span class="cw">${w}</span>`).join(`<span class="cwo">or</span>`);
  /* ---------- A: which is the definition? (written from Medium) ---------- */
  function wDef(level, i, o, used){
    const it = freshIt(used, () => ptDef(level === "spicy" || level === "medium" ? "mild" : level));
    if(!it) return null;
    const nm = it.mq && it.mq.shape, D = DPT(), L = LVI[level];
    if(L >= 2 && nm){
      return { it, side:true, ask:`Write the definition of ${anD(nm)}: the least we need to say to be sure it is ${anD(nm)}. Then name one property of every ${NMs(nm)} (true of every one, but not part of the definition).`,
        fig:mmPic(it.pic, PIC() * .8, 36), ans:() => PLINE(`${cap(anD(nm))} is`) + PLINE("A property:"),
        key:`${cap(anD(nm))} is <b>${D.SH[nm].defT}</b>.`, why:`A property: ${andJ((D.SH[nm].props || []).slice(0, 2).map(k => D.PROP[k] ? D.PROP[k].t : "").filter(Boolean))} (each needs a proof).` };
    }
    return fromItem(it, { maxH:34 }, level);
  }
  /* ---------- B: the family tree, to fill in ---------- */
  const TREE_N = ["quadrilateral", "trapezium", "kite", "parallelogram", "rectangle", "rhombus", "square"];
  function treeSVG(fill, key){
    const T = DPT().TREE.quad, W = 120, H = 92, bw = 30, bh = 9.5;
    const P = nm => { const n = T.nodes[nm]; return [8 + n[0] * (W - 16), 6 + n[1] * (H - 12)]; };
    let s = `<svg class="pcPic treeP" viewBox="0 0 ${W} ${H}" width="${W}mm" height="${H}mm" role="img" aria-label="The family tree of quadrilaterals">`;
    T.edges.forEach(([a, b]) => { const p = P(a), q = P(b); s += `<line x1="${p[0]}" y1="${p[1] + bh / 2}" x2="${q[0]}" y2="${q[1] - bh / 2}" stroke="#64748b" stroke-width=".5" marker-end="url(#trA)"/>`; });
    s += `<defs><marker id="trA" viewBox="0 0 6 6" refX="5.5" refY="3" markerWidth="3.2" markerHeight="3.2" orient="auto"><path d="M0,0 L6,3 L0,6 z" fill="#64748b"/></marker></defs>`;
    TREE_N.forEach(nm => {
      const p = P(nm), shown = fill.includes(nm) || key;
      s += `<rect x="${(p[0] - bw / 2).toFixed(1)}" y="${(p[1] - bh / 2).toFixed(1)}" width="${bw}" height="${bh}" rx="2" fill="#fff" stroke="${shown && !fill.includes(nm) ? "#15803d" : "#334155"}" stroke-width=".45"/>`;
      if(shown) s += `<text class="ui" x="${p[0]}" y="${(p[1] + 1.4).toFixed(1)}" text-anchor="middle" font-size="3.9" fill="${fill.includes(nm) ? "#111827" : "#15803d"}">${cap(T.nodes[nm][2].toLowerCase())}</text>`;
    });
    return s + `</svg>`;
  }
  function wTree(level, i, o, used){
    const L = LVI[level], D = DPT();
    const fill = L === 0 ? ["quadrilateral", "parallelogram", "square"] : L === 1 ? ["quadrilateral", "square"] : ["quadrilateral"];
    const left = TREE_N.filter(x => !fill.includes(x));
    const bank = L <= 1 ? `<div class="rBank ind"><span class="rbH">Word bank:</span> ${shuffle(left).map(x => `<span class="rbI">${cap(NMs(x))}</span>`).join("")}</div>` : "";
    /* two questions the tree answers */
    const Qs = shuffle([["square", "rhombus"], ["rhombus", "kite"], ["rectangle", "trapezium"], ["square", "kite"], ["rhombus", "rectangle"], ["kite", "parallelogram"], ["parallelogram", "rhombus"], ["trapezium", "parallelogram"]]).slice(0, L >= 2 ? 3 : 2);
    const yes = ([x, y]) => D.ancestors(x).has(y);
    const qRow = (q, key) => `<div class="ptAns ind"><span class="wt">Is every ${NMs(q[0])} ${anD(q[1])}?</span> ${key ? `<b>${yes(q) ? "Yes" : "No"}</b>${yes(q) ? `: ${NMs(q[1])} is above ${NMs(q[0])}.` : `: some ${NMs(q[0])}s are not.`}` : circW(["Yes", "No"])}</div>`;
    return { it:{ q:"tree" + i + Qs.join() }, side:true, full:true, cc:"wsTree",
      ask:`Fill in the family tree of quadrilaterals. An arrow goes from a shape to a special kind of it (every square is a rhombus, so an arrow goes from rhombus to square).`,
      fig:treeSVG(fill, false), figKey:treeSVG(fill, true),
      body:bank, bodyKey:"", ans:() => Qs.map(q => qRow(q)).join("") + (L >= 2 ? PLINE("Why is a rhombus a kite?") : ""),
      key:Qs.map(q => qRow(q, true)).join(""), why:L >= 2 ? `A rhombus has all sides equal, so it has two pairs of adjacent sides equal: it fits the definition of a kite.` : "" };
  }
  /* ---------- C: always, sometimes or never ---------- */
  function wAsn(level, i, o, used){
    const L = LVI[level], n = L === 0 ? 4 : 5;
    const pool = shuffle(asnPool(level)), pickd = [], seen = new Set();
    const want = L === 0 ? [0, 1, 0, 1] : [0, 1, 2, 1, 0];
    want.forEach(a => { const c = pool.find(x => x.ans === a && !seen.has(x.t) && !used.has("C" + x.t)) || pool.find(x => !seen.has(x.t)); if(c){ seen.add(c.t); used.add("C" + c.t); pickd.push(c); } });
    const AN = ["Always", "Sometimes", "Never"];
    const row = (c, j, key) => `<tr><td class="tq">${"abcdef"[j]}) ${c.t}</td><td class="ta">${key ? `<b>${AN[c.ans]}</b>` : `<span class="asn">A&ensp;S&ensp;N</span>`}</td>${L >= 2 ? `<td class="tw">${key ? c.why : ""}</td>` : ""}</tr>`;
    const tbl = key => `<table class="tblP asnT ind"><tr><th>Statement</th><th>Circle: always, sometimes or never</th>${L >= 2 ? "<th>Why (a sketch may help)</th>" : ""}</tr>${pickd.map((c, j) => row(c, j, key)).join("")}</table>`;
    return { it:{ q:"asn" + pickd.map(c => c.t).join() }, side:false, full:true, ask:`Always, sometimes or never? Circle A, S or N.${L >= 2 ? " Then say why." : ""}`,
      fig:"", body:tbl(false), bodyKey:tbl(true), ans:() => "", key:"", why:L < 2 ? pickd.map((c, j) => `${"abcdef"[j]}) ${c.why}`).join(" ") : "" };
  }
  /* ---------- D: prove a property; F: prove a test ---------- */
  function proofCard(level, src, pf, P, proving, given, finishAt){
    const D = DPT(), L = LVI[level];
    const cons = pf.cons && pf.cons.h ? ` ${D.B(pf.cons.h)}.` : "";
    const finish = L >= finishAt && (pf.chain || []).some(c => c.r);
    const ask = `<div class="qGiven"><b>Proving:</b> ${proving}</div>${given}${cons} First, prove that ${D.nameHTML(P.T1s, P.T2s, "≡")}.${finish ? " Then finish the proof, with a reason for every step." : ""}`;
    const extraR = shuffle(["looks", "vert", "alt", "com", "iso"].filter(k => !P.facts.some(f => f.r === k))).slice(0, 2).map(RSN);
    const pic = pf.cons ? (ePic("dpt", src, "cons", { aria:"The figure for the proof, with the line we draw" }) || src.pic) : src.pic;
    return { it:{ q:ask }, side:true, cc:"wsProof", ask, fig:mmPic(pic, PIC(), 50),
      ans:Lx => proofFrame(D, P, Lx, { extraR }) + (finish ? `<div class="hintP ind">Then:</div>` + wls(Lx >= 3 ? 3 : 2) : ""),
      key:proofRowsD(P) + (finish ? `<div class="keyAns chainK">${chainKey(D, pf)}</div>` : ""), why:"" };
  }
  function wProp(level, i, o, used){
    for(let t = 0; t < 12; t++){
      const id = pick(PROP_LV[level] || PROP_LV.mild.concat(["rectPar", "rhomPar"]));
      if(used.has("D" + id) && t < 8) continue;
      const { pf, P, src, title } = propSrc(id); if(!P) continue;
      used.add("D" + id);
      return proofCard(level, src, pf, P, `${title.charAt(0).toLowerCase() + title.slice(1)}.`, `${pf.given.map(g => DPT().B(g)).join(". ")}.`, 1);
    }
    return null;
  }
  function wTproof(level, i, o, used){
    for(let t = 0; t < 12; t++){
      const id = pick(TPROOF_LV.medium.filter(x => level === "spicy" || x !== "isoConv"));
      if(used.has("F" + id) && t < 8) continue;
      const { T, pf, P, src } = testSrc(id); if(!P) continue;
      used.add("F" + id);
      return proofCard(level, src, pf, P, testSentenceD(T), `We are told ${DPT().B(pf.given[0]).replace(/^./, c => c.toLowerCase())}.`, 1);
    }
    return null;
  }
  /* ---------- E: is it a test? (true, or sketch a shape that breaks it) ---------- */
  function wIsTest(level, i, o, used){
    const D = DPT(), L = LVI[level];
    const pool = D.TESTS5.filter(T => (L >= 1 || !T.tri) && !used.has("E" + T.id));
    const want = i % 2 === 0 ? false : true;
    const T = pick(pool.filter(x => x.truth === want)) || pick(pool);
    if(!T) return null;
    used.add("E" + T.id);
    const then = NMs(T.then), an = anW(then);
    const src = dSrc({ tab:3, test:T }, { pf:T.truth ? D.testProof(T.id) : null });
    src.P = src.pf ? D.congProblem(src.pf) : null;
    const pic = ePic("dpt", src, "card", { aria:"The shape, with the test's conditions marked" });
    const ask = `${T.tri ? "A triangle has two angles equal" : `A quadrilateral: ${ifText(T)}`}. Is it always ${an}? If not, sketch one that isn't, and name it.`;
    return { it:{ q:"E" + T.id }, side:true, ask, fig:L <= 1 ? mmPic(pic, PIC() * .8, 36) : "",
      ans:() => `<div class="ptAns ind"><span class="wt">Always ${an}?</span> ${circW(["Yes: a test", "No"])}</div><div class="drawBox ind sk"></div>` + PLINE("If not, it is"),
      key:T.truth ? `<b>Yes: it is a test.</b> However the corners move, it stays ${an}.` : `<b>No.</b> It can be ${T.ce.nm}.`,
      why:T.truth ? `It can be proved with congruent triangles, so it is true for every one.` : `${T.ce.why} One counterexample is enough to show it is not a test.` };
  }
  /* ---------- G: use what's proven ---------- */
  function wUse(level, i, o, used){
    const it = freshIt(used, () => ptUse(level));
    return fromItem(it, { maxH:44 }, level);
  }
  /* ---------- H: name the shape (written from Medium) ---------- */
  function wName(level, i, o, used){
    const it = freshIt(used, () => ttName(level));
    return fromItem(it, { writeAt:2, writeW:"It is a", why:LVI[level] >= 2, maxH:40 }, level);
  }
  /* ---------- I: spot the mistake ---------- */
  function wMis(level, i, o, used){
    const pool = shuffle(asnPool(level === "sweet" ? "mild" : level).filter(c => c.ans > 0 && !used.has("I" + c.t)));
    const c = pool[0]; if(!c) return null;
    used.add("I" + c.t);
    const who = pick(["Sam", "Mia", "Leo", "Ava", "Kai", "Zara", "Noah", "Isla", "Ravi", "Hana"]);
    const said = c.t.replace(/^(.)/, m => m.toLowerCase()).replace(/\.$/, "");
    const claim = c.kind === "tree" ? `Every ${said.replace(/^an? /, "")}` : said.replace(/^in /, "In ");
    return { it:{ q:"I" + c.t }, side:false, ask:`${who} says: “${cap(claim)}.” Explain why ${who} is wrong. A sketch may help.`,
      fig:"", ans:() => `<div class="drawBox ind sk"></div>` + wls(2), key:c.ans === 1 ? "Only sometimes." : "Never.", why:c.why };
  }
  /* ---------- J: fluency: the definitions ---------- */
  const DEF_J = ["trapezium", "parallelogram", "rectangle", "rhombus", "square", "kite", "isosceles", "equilateral"];
  function wFlu(level, i){
    const D = DPT(), parts = shuffle(DEF_J).slice(0, 6);
    const lead = nm => nm === "isosceles" || nm === "equilateral" ? `${cap(anD(nm))} triangle is` : `${cap(anD(nm))} is`;
    const row = (nm, j, key) => `<div class="fPart"><span class="dL">${"abcdef"[j]})</span><span class="fQ">${lead(nm)}</span>${key ? `<b class="dA">${D.SH[nm].defT}</b>` : `<span class="ln"></span>`}</div>`;
    return { it:{ q:"fluJ" + i + parts.join() }, cc:"drl", side:false, ask:"Write each definition: the least we need to say.",
      fig:"", body:`<div class="fGrid one ind">${parts.map((p, j) => row(p, j)).join("")}</div>`, bodyKey:`<div class="fGrid one ind">${parts.map((p, j) => row(p, j, true)).join("")}</div>`, ans:() => "", key:"", why:"" };
  }
  const TYPES = [
    { k:"A", col:"#0d9488", bg:"#f0fdfa", n:2, title:"Which is the definition?",
      desc:"A definition is the least we need to say to be sure of a shape. Circle it at Sweet and Mild; write it, and a property, from Medium.",
      ex:() => `a rhombus: a quadrilateral with all sides equal`, head:() => "Which is the definition?", cols:two, make:mk(wDef), card },
    { k:"B", col:"#0f766e", bg:"#ecfeff", n:1, title:"The family tree",
      desc:"The family tree of quadrilaterals to fill in (a word bank at Sweet and Mild, fewer boxes filled as the level rises), then questions it answers: is every square a rhombus? is every rhombus a kite?",
      ex:() => `square below rectangle and rhombus`, head:() => "Fill in the family tree.", cols:() => 1, span:() => 9, make:mk(wTree), card },
    { k:"C", col:"#047857", bg:"#ecfdf5", n:1, title:"Always, sometimes or never",
      desc:"Statements about the shapes and their properties to judge: always, sometimes or never (with why from Medium).",
      ex:() => `a rectangle is a square: sometimes`, head:() => "Always, sometimes or never?", cols:() => 1, span:() => 9, make:mk(wAsn), card },
    { k:"D", col:"#0369a1", bg:"#f0f9ff", n:1, title:"Prove a property",
      desc:"Isosceles base angles, the parallelogram's sides, angles and diagonals, the rectangle's and rhombus's diagonals, the kite: the congruence part in the NSW layout (frames fading Sweet to Spicy), then the rest of the proof from Mild.",
      ex:() => `△ABM ≡ △ADM (SSS), so the diagonals are perpendicular`, head:() => "Prove the property.", cols:() => 1, span:() => 9, make:mk(wProp), card },
    { k:"E", col:"#7c3aed", bg:"#faf5ff", n:2, title:"Is it a test?",
      desc:"A test is a converse: if a quadrilateral has these, is it always that shape? True, or sketch a shape that breaks it and name it (equal diagonals make a rectangle? no: an isosceles trapezium).",
      ex:() => `diagonals equal → rectangle? No: an isosceles trapezium`, head:() => "Is it always that shape?", cols:two, make:mk(wIsTest), card },
    { k:"F", col:"#9333ea", bg:"#faf5ff", n:1, title:"Prove a test",
      desc:"Prove a true test with congruent triangles: both pairs of opposite sides equal make a parallelogram, the diagonals bisecting each other, a parallelogram with a right angle or equal diagonals, a rhombus from a parallelogram.",
      ex:() => `AM = CM, BM = DM: △AMB ≡ △CMD (SAS)`, head:() => "Prove the test.", cols:() => 1, span:() => 9, make:mk(wTproof), card },
    { k:"G", col:"#db2777", bg:"#fdf2f8", n:2, title:"Use what's proven",
      desc:"Find angles and lengths in parallelograms, rectangles, rhombuses, kites, trapeziums and isosceles triangles, with the reason for every step (a reason bank at Sweet and Mild).",
      ex:() => `∠C = 70° (opposite angles of a parallelogram are equal)`, head:() => "Find each one, with a reason.", cols:two, make:mk(wUse), card },
    { k:"H", col:"#be123c", bg:"#fff1f2", n:2, title:"Name the shape",
      desc:"What we know about a quadrilateral (its sides, angles or diagonals): the most special name we can be sure of. Circled at Sweet and Mild; written with the reason from Medium.",
      ex:() => `diagonals bisect each other and are equal: a rectangle`, head:() => "Name the shape.", cols:two, make:mk(wName), card },
    { k:"I", col:"#dc2626", bg:"#fef2f2", n:2, off:true, tag:"extra", tagCls:"extra", title:"Spot the mistake",
      desc:"A claim about the shapes that is only sometimes true, or never: explain why it is wrong (a sketch may help).",
      ex:() => `"every rhombus is a square": only sometimes`, head:() => "Explain the mistake.", cols:two, make:mk(wMis), card },
    { k:"J", col:"#334155", bg:"#f8fafc", n:1, off:true, tag:"extra", tagCls:"extra", title:"Fluency",
      desc:"Six definitions to write, the least we need to say.",
      ex:() => `a kite: two pairs of adjacent sides equal`, head:() => "Write the definitions.", cols:() => 1, make:mk(wFlu), card }
  ];
  function example(){
    const W = t => `<span class="w">${t}</span>`;
    return `<div class="exStrip"><div class="exBody"><div class="exHead">Worked example — <span style="text-transform:none;letter-spacing:0">a rhombus.</span></div>`
      + `<div class="exLine"><span class="k">DEFINITION</span>${W("A rhombus is ")}<span class="nw">a quadrilateral with all sides equal</span>${W(": the least we need to say.")}</div>`
      + `<div class="exLine"><span class="k">PROPERTY</span>${W("Its diagonals are perpendicular and bisect its angles: true of every rhombus, proved with congruent triangles.")}</div>`
      + `<div class="exLine"><span class="k">TEST</span>${W("If a parallelogram has two adjacent sides equal, it is a rhombus: a converse, also proved.")}</div></div></div>`;
  }
  startPage({ title:"Definitions, Properties and Tests", paper:"Definitions, Properties and Tests", code:"Stage 5 · MA5-GEO-P-02",
    types:TYPES, levels:LV_(["one shape at a time, word and reason banks, frames", "always, sometimes or never, the diagonals, half-written lines", "tests to judge, counterexamples, chains of reasons", "no frames, name the shape, a reason for every step"]), example,
    yourTurn:n => [
      `Write a statement about quadrilaterals that is sometimes true. Sketch one shape where it is true and one where it isn't.`,
      `Equal diagonals do not make a rectangle. Sketch a quadrilateral with equal diagonals that is not a rectangle, and name it.`,
      `Why is a square a rhombus, but a rhombus not always a square? Use the definitions.`,
      `Write a test for a rectangle, and explain why it is enough to be sure.`,
      `Choose a property of a kite and write how you would prove it.`
    ][n % 5],
    api:{ wDef, wTree, wAsn, wProp, wIsTest, wTproof, wUse, wName, wMis, wFlu, treeSVG } });
