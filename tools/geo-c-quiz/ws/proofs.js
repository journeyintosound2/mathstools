  /* =====================================================================
     CONGRUENCE AND SIMILARITY PROOFS — the paper's sections
     (tools/geo-c-quiz/ws/proofs.js). The order is the teaching tool's
     tabs (Prove It): find the two triangles (A), what do we know? (B),
     which test? (C), write the proof (D), then what? (E), similar
     triangles: prove, then find a length (F), spot the flaw (G) and
     fluency (H, off). The congruence tests are SSS, SAS, AAS and RHS; the
     similarity tests AAA, SSS, SAS and RHS (NESA's names).
     ===================================================================== */
  RSN = k => RS_PRV(k);
  const PV = () => ENG.prv;
  /* a reason name to sit beside the right ones in a bank: the ones it is most often confused with */
  const nearR = P => { const V = PV(), out = new Set(); P.facts.forEach(f => (V.RCONF[f.r] || []).forEach(x => out.add(x))); P.facts.forEach(f => out.delete(f.r)); out.delete("comA");
    const fill = shuffle(["vert", "alt", "corr", "iso", "com", "given"].filter(x => !P.facts.some(f => f.r === x)));
    return ["looks"].concat(shuffle([...out]), fill).filter((x, i, a) => x && a.indexOf(x) === i).slice(0, 4).map(RS_PRV); };
  const proofKey = P => modelProof(P);
  /* ---------- A: find the two triangles ---------- */
  function wPair(level, i, o, used){
    const it = freshIt(used, () => cpPair(level));
    return fromItem(it, {}, level);
  }
  /* ---------- B: what do we know? why is this true? (written from Medium) ---------- */
  function wFact(level, i, o, used){
    const it = freshIt(used, () => cpFact(level));
    return fromItem(it, { writeAt:2, writeW:"Reason:" }, level);
  }
  /* ---------- C: which test? ---------- */
  function wTest(level, i, o, used){
    const rel = level === "sweet" ? "cong" : i % 2 ? "sim" : "cong";
    const it = freshIt(used, () => cpTest(level, rel));
    return fromItem(it, { writeAt:3, writeW:"Test:", why:LVI[level] >= 2 }, level);
  }
  /* ---------- D: write the proof (the frame fades) ---------- */
  function wWrite(level, i, o, used){
    let P = null;
    for(let t = 0; t < 20 && !P; t++){
      const Q = prvProblem(level, 3, { rel:level === "sweet" ? "cong" : null, ok:Q => Q.facts.length >= 3 && (level !== "sweet" || Q.lay !== "overlap") });
      if(Q && !used.has("D" + Q.T1s + Q.T2s + Q.test)){ P = Q; used.add("D" + Q.T1s + Q.T2s + Q.test); }
    }
    if(!P) return null;
    const V = PV();
    const ask = `${givenLine(P)}Prove that ${V.nameHTML(P.T1s, P.T2s, P.sym)}.`;
    return { it:{ q:ask }, side:true, cc:"wsProof", ask, fig:mmPic(prvPic(P, 3), PIC(), 50), ans:L => proofFrame(V, P, L, { extraR:nearR(P) }),
      key:proofKey(P), why:`${P.test}: ${V.testWords(P)}.` };
  }
  /* ---------- E: then what? ---------- */
  function wThen(level, i, o, used){
    const it = freshIt(used, () => cpThen(level));
    return fromItem(it, { why:LVI[level] >= 2 }, level);
  }
  /* ---------- F: similar triangles: prove, then find x ---------- */
  function wFind(level, i, o, used){
    let P = null;
    for(let t = 0; t < 30 && !P; t++){
      const Q = prvProblem(level, 4, { rel:"sim", ok:Q => Q.goal === "find" && isFinite(Q.xv) && Q.facts.length >= 2 });
      if(Q && !used.has("F" + Q.T1s + Q.T2s + Q.xv)){ P = Q; used.add("F" + Q.T1s + Q.T2s + Q.xv); }
    }
    if(!P) return null;
    const V = PV();
    const ask = `${givenLine(P)}Prove that ${V.nameHTML(P.T1s, P.T2s, P.sym)}, then find ${XV}.`;
    const then = P.then.map(t => V.B(V.RH(t.h))).join("; ");
    return { it:{ q:ask }, side:true, cc:"wsProof", ask, fig:mmPic(prvPic(P, 4), PIC(), 50),
      ans:L => proofFrame(V, P, L, { extraR:nearR(P) }) + (L <= 1 ? `<div class="hintP ind">The matching sides are in the same ratio: use the scale factor.</div>` : "") + (L >= 2 ? wls(2) : wls(1)) + PLINE(`${XV} =`),
      key:proofKey(P) + `<div class="keyAns">${XV} = <b>${vsN(P.xv)}</b></div>`, why:"Then: " + then + "." };
  }
  /* ---------- G: spot the flaw ---------- */
  function wFlaw(level, i, o, used){
    const it = freshIt(used, () => cpFlaw(level === "sweet" ? "mild" : level));
    if(!it) return null;
    const s = it.steps[0], bad = s.opts.findIndex(x => x.ok);
    return fromItem(it, { ask:it.q.replace(/Which line\?$/, "Which line is wrong? Fix it."),
      ans:L => `<div class="ptAns ind"><span class="wt">The wrong line:</span> Line ${BX("s")}</div>` + PLINE("Fix it:") + (L >= 2 ? wls(1) : ""),
      key:`<b>${s.opts[bad].h}</b>` }, level);
  }
  /* ---------- H: fluency: which test? ---------- */
  const FLU = [
    ["Congruent", "three pairs of matching sides are equal", "SSS"],
    ["Congruent", "two pairs of sides are equal, and the angle between them", "SAS"],
    ["Congruent", "two pairs of angles are equal, and a pair of matching sides", "AAS"],
    ["Congruent", "both have a right angle, the hypotenuses are equal, and another pair of sides", "RHS"],
    ["Congruent", "all three pairs of angles are equal", "not a test (any size)"],
    ["Congruent", "two pairs of sides are equal, and an angle that is not between them", "not a test"],
    ["Similar", "all three pairs of angles are equal", "AAA"],
    ["Similar", "three pairs of matching sides are in the same ratio", "SSS"],
    ["Similar", "two pairs of sides are in the same ratio, and the angle between them is equal", "SAS"],
    ["Similar", "both have a right angle, and the hypotenuses and another pair of sides are in the same ratio", "RHS"]
  ];
  function wFlu(level, i){
    const L = LVI[level];
    let parts = shuffle(FLU.filter(f => L >= 2 || !/^not/.test(f[2]))).slice(0, 6);
    if(L >= 2 && !parts.some(p => /^not/.test(p[2]))){ parts[5] = pick(FLU.filter(f => /^not/.test(f[2]))); }
    const row = (p, j, key) => `<div class="fPart"><span class="dL">${"abcdef"[j]})</span><span class="fQ"><b>${p[0]}?</b> ${p[1]}</span>${key ? `<b class="dA">${p[2]}</b>` : `<span class="ln sh"></span>`}</div>`;
    return { it:{ q:"flu" + i + parts.map(p => p[2]).join() }, cc:"drl", side:false, ask:"Which test? (Or is it not enough?)",
      fig:"", body:`<div class="fGrid ind">${parts.map((p, j) => row(p, j)).join("")}</div>`, bodyKey:`<div class="fGrid ind">${parts.map((p, j) => row(p, j, true)).join("")}</div>`, ans:() => "", key:"", why:"" };
  }
  const TYPES = [
    { k:"A", col:"#0d9488", bg:"#f0fdfa", n:2, title:"Find the two triangles",
      desc:"What we are told, and what we want to prove (or the length we want): which two triangles should we prove congruent or similar? Overlapping triangles from Mild.",
      ex:() => `We want AB = DC: △ABC and △DCB`, head:() => "Which two triangles?", cols:two, make:mk(wPair), card },
    { k:"B", col:"#0f766e", bg:"#ecfeff", n:2, title:"What do we know? Why?",
      desc:"A fact from the figure and its reason: given, a common side, vertically opposite angles, alternate or corresponding angles, base angles of an isosceles triangle. Circle the reason at Sweet and Mild; write it from Medium.",
      ex:() => `AC = AC: a common side`, head:() => "Why is this true?", cols:two, make:mk(wFact), card },
    { k:"C", col:"#047857", bg:"#ecfdf5", n:2, title:"Which test?",
      desc:"The facts of a proof: which test do they make? Congruent: SSS, SAS, AAS, RHS (AAA is the trap from Mild). Similar: AAA, SSS, SAS, RHS. Why from Medium; the test written at Spicy.",
      ex:() => `two sides and the angle between them: SAS`, head:() => "Which test do the facts make?", cols:two, make:mk(wTest), card },
    { k:"D", col:"#0369a1", bg:"#f0f9ff", n:2, title:"Write the proof",
      desc:"The proof in the NSW layout. Sweet: the statements printed and a bank of reasons. Mild: each line half written. Medium: numbered lines with the first and last started. Spicy: ruled lines.",
      ex:() => `In △ABC and △ADC: … ∴ △ABC ≡ △ADC (SSS)`, head:() => "Write the proof.", cols:() => 1, span:() => 9, make:mk(wWrite), card },
    { k:"E", col:"#7c3aed", bg:"#faf5ff", n:2, title:"Then what?",
      desc:"Once two triangles are proved congruent, their matching sides and angles are equal: why (Sweet and Mild), and which pair must be equal (Medium and Spicy).",
      ex:() => `△ABC ≡ △DEF, so AB = DE: matching sides`, head:() => "Then what?", cols:two, make:mk(wThen), card },
    { k:"F", col:"#db2777", bg:"#fdf2f8", n:1, title:"Similar triangles: prove, then find x",
      desc:"Prove two triangles similar (AAA, SSS, SAS, RHS), then use the scale factor to find a length.",
      ex:() => `△ABC ||| △ADE (AAA); x = 6 × 1.5 = 9`, head:() => "Prove it, then find x.", cols:() => 1, span:() => 9, make:mk(wFind), card },
    { k:"G", col:"#dc2626", bg:"#fef2f2", n:2, title:"Spot the flaw",
      desc:"A proof with one wrong line: a reason that only looks right, the wrong test, corners out of order, the angle not between the sides (SAS), or what was to be proved used as a reason. Which line? Fix it.",
      ex:() => `Line 3: "it looks equal" is not a reason`, head:() => "Which line is wrong? Fix it.", cols:two, make:mk(wFlaw), card },
    { k:"H", col:"#334155", bg:"#f8fafc", n:1, off:true, tag:"extra", tagCls:"extra", title:"Fluency",
      desc:"Six quick ones: the facts in words, and the test they make (or not enough, from Medium).",
      ex:() => `congruent, three pairs of sides: SSS`, head:() => "Which test?", cols:() => 1, make:mk(wFlu), card }
  ];
  function example(){
    const W = t => `<span class="w">${t}</span>`;
    return `<div class="exStrip"><div class="exBody"><div class="exHead">Worked example — <span style="text-transform:none;letter-spacing:0">ABCD is a kite with AB = AD and CB = CD. Prove that △ABC ≡ △ADC.</span></div>`
      + `<div class="exLine"><span class="k">NAME THEM</span><span class="nw">In △ABC and △ADC</span></div>`
      + `<div class="exLine"><span class="k">ONE A LINE</span><span class="nw">AB = AD</span>${W(" (given)")}&emsp;<span class="nw">CB = CD</span>${W(" (given)")}&emsp;<span class="nw">AC is common</span>${W(" (common side)")}</div>`
      + `<div class="exLine"><span class="k">THE LAST LINE</span><span class="nw">∴ △ABC ≡ △ADC</span>${W(" (SSS): the corners in matching order, A with A, B with D, C with C.")}</div></div></div>`;
  }
  startPage({ title:"Congruence and Similarity Proofs", paper:"Congruence and Similarity Proofs", code:"Stage 5 · MA5-GEO-P-02",
    types:TYPES, levels:LV_(["congruent triangles, statements printed, a reason bank", "a common side, vertically opposite angles, half-written lines", "overlapping triangles, parallel lines, numbered lines", "no frame, similar triangles and a length, flaws"]), example,
    yourTurn:n => [
      `Draw two triangles that share a side, mark what you would need to know to prove them congruent, and write the proof.`,
      `Why is AAA a test for similar triangles but not for congruent triangles? Explain with a sketch.`,
      `Make up a "spot the flaw" proof for a partner, with one wrong line, and write the answer.`,
      `In SAS the angle must be between the two sides. Draw two triangles that show why (two sides and an angle not between them).`,
      `Write a proof that uses vertically opposite angles, then one that uses alternate angles.`
    ][n % 5],
    api:{ wPair, wFact, wTest, wWrite, wThen, wFind, wFlaw, wFlu } });
