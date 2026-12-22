/* =====================================================================
   CONGRUENCE AND SIMILARITY PROOFS (Prove It's figures, facts, proofs,
   flaws and checker). The ladder: Sweet congruent triangles that sit
   apart or share a side; Mild a common side, vertically opposite angles,
   AAA for similar triangles; Medium overlapping and nested triangles,
   parallel lines, then what?; Spicy similarity with a length to find,
   and flaws that hide in the order of the lines.
   Proofs are written with Prove It's own builder: lines chosen from a
   bank at Sweet and Mild, written by tapping the figure at Medium and
   Spicy (Jeff, 20 Dec 2026). Line order matters only for SAS.
   ===================================================================== */
const PRV = () => ENG.prv;
const NAMES_C = ["Sam", "Mia", "Leo", "Ava", "Kai", "Zara", "Noah", "Isla", "Ravi", "Hana", "Tom", "Lily", "Jack", "Priya"];
/* the problem for a level: which kind of triangles, and how they sit */
function prvProblem(level, tab, o){
  o = o || {};
  const V = PRV();
  const relOf = () => o.rel || (level === "sweet" ? "cong" : level === "mild" ? (Math.random() < .3 ? "sim" : "cong") : pick(["cong", "cong", "sim"]));
  const layOf = () => o.lay || (level === "sweet" ? pick(["apart", "common", "common"]) : level === "mild" ? pick(["common", "cross", "apart"]) : pick(["common", "cross", "overlap", "overlap"]));
  for(let t = 0; t < 24; t++){
    const P = V.makeProblem({ rel:relOf(), lay:layOf() }, tab);
    if(!o.ok || o.ok(P)) return P;
  }
  for(let t = 0; t < 30; t++){ const P = V.makeProblem({ rel:o.rel || "mix", lay:"mix" }, tab); if(!o.ok || o.ok(P)) return P; }
  return null;
}
const prvSrc = (P, tab, o) => Object.assign({ eng:"prv", mq:{ tab }, P, who:pick(NAMES_C) }, o || {});
const prvPic = (P, tab, flaw) => ePic("prv", { mq:{ tab }, P, flaw:flaw || null }, "card", { aria:"The figure, with what we are told marked on it" });
const givenLine = P => P.words ? `<div class="qGiven"><b>Given:</b> ${PRV().B(P.words)}</div>` : "";
/* a proof as written: In △… and △…, the lines, the last line */
function proofRows(P, lines, c, o){
  o = o || {};
  const V = PRV(), num = i => o.num ? `<span class="pfN">${i}</span>` : "";
  let h = `<div class="wl inL">${V.inHTML(P)}</div>`;
  lines.forEach((L, i) => { h += `<div class="wl${o.bad === i ? " badL" : ""}">${num(i + 1)}${o.blank === i ? `<span class="pfS">${V.stmtHTML(P, L)}</span><span class="pfR qMiss">( ? )</span>` : V.lineHTML(P, L)}</div>`; });
  if(c) h += `<div class="wl${o.bad === "c" ? " badL" : ""}">${num(lines.length + 1)}${o.hideC ? `<span class="pfS">∴ ?</span>` : V.conclHTML(c)}</div>`;
  return `<div class="pfBox">${h}</div>`;
}
const modelProof = P => proofRows(P, P.facts, { t1:P.T1s, t2:P.T2s, sym:P.sym, test:P.test });
const RS_PRV = k => PRV().RSN[k] ? PRV().RSN[k].t : k;
/* four reasons: the right one and the ones it is most often confused with */
function reasonOpts(r){
  const V = PRV(), near = (V.RCONF[r] || []).filter(x => x !== r);
  const rest = shuffle(V.R_CHIPS.filter(x => x !== r && !near.includes(x) && x !== "comA"));
  return [r].concat(near.slice(0, 2), rest).slice(0, 4);
}

/* ---------- find the two triangles ---------- */
function cpPair(level){
  const V = PRV(), P = prvProblem(level, 1, { lay:level === "sweet" ? "common" : null, ok:P => P.lay !== "apart" && P.goal });
  if(!P) return null;
  const g = P.goal;
  const want = g === "find" ? `We want ${XV}, the length of ${V.PT(P.xs)}.` : `We want to prove ${V.stmtHTML(P, g)}.`;
  const ch = V.pairChoices(P);
  if(ch.length < 3) return null;
  return MC(Object.assign(prvSrc(P, 1, { stop:"look", start:"look" }), {
    cat:"cp-pair", view:"Prove It: find the two triangles",
    q:`${givenLine(P)}${want} Which two triangles should we prove ${P.rel === "cong" ? "congruent" : "similar"}?`,
    pic:prvPic(P, 1), same:true,
    opts:[`${V.TRI(P.T1s)} and ${V.TRI(P.T2s)}`].concat(ch.filter(c => !c.ok).slice(0, 3).map(c => `${V.TRI(c.t[0])} and ${V.TRI(c.t[1])}`)),
    why:() => `${V.TRI(P.T1s)} and ${V.TRI(P.T2s)}: ${g === "find" ? `${XV} is a side of one, and its matching side is in the other.` : `${V.partName(P, V.goalParts(P)[0])} is in one and ${V.partName(P, V.goalParts(P)[1] || V.goalParts(P)[0])} in the other, as matching parts.`}`
  }));
}

/* ---------- what do we know? why is this fact true? ---------- */
function cpFact(level){
  const V = PRV();
  const want = level === "sweet" ? ["com", "given", "vert"] : ["com", "vert", "alt", "corr", "iso", "comA", "tri"];
  const P = prvProblem(level, 2, { ok:P => P.facts.some(L => L.r && want.includes(L.r)) });
  if(!P) return null;
  const idx = P.facts.map((L, i) => i).filter(i => P.facts[i].r && want.includes(P.facts[i].r));
  const i = idx.find(j => P.facts[j].r !== "given") != null && Math.random() < .8 ? pick(idx.filter(j => P.facts[j].r !== "given")) : pick(idx);
  const L = P.facts[i];
  const opts = reasonOpts(L.r);
  return MC(Object.assign(prvSrc(P, 2, { stop:i ? "f" + (i - 1) : "look", start:"look" }), {
    cat:"cp-fact", view:"Prove It: what do we know?",
    q:`${givenLine(P)}${V.inHTML(P)}: ${L.k === "com" || L.k === "comA" ? `why can we write “${V.stmtHTML(P, L)}”` : `why is ${V.stmtHTML(P, L)}`}?`,
    pic:prvPic(P, 2), same:true,
    opts:opts.map(k => cap(RS_PRV(k))),
    why:() => V.B(V.whyText(P, L, i))
  }));
}

/* ---------- which test do these facts make? ---------- */
function cpTest(level, rel){
  const V = PRV();
  const P = prvProblem(level, 2, { rel:rel || (level === "sweet" ? "cong" : null) });
  if(!P) return null;
  const all = P.rel === "cong" ? ["SSS", "SAS", "AAS", "RHS", "AAA"] : ["AAA", "SSS", "SAS", "RHS", "AAS"];
  const others = shuffle(all.filter(t => t !== P.test));
  /* AAA is the trap for congruent triangles, AAS (not a test) for similar ones: always among the choices from Mild */
  const trap = P.rel === "cong" ? "AAA" : "AAS";
  const pickO = level === "sweet" ? others.filter(t => t !== trap).slice(0, 3) : [trap].concat(others.filter(t => t !== trap)).slice(0, 3);
  const n = P.facts.length;
  return MC(Object.assign(prvSrc(P, 2, { stop:"f" + (n - 1), start:"look" }), {
    cat:"cp-test", view:"Prove It: what do we know?", row:true,
    q:`${givenLine(P)}These are the facts:${proofRows(P, P.facts, null)}Which test do they make, to prove ${V.nameHTML(P.T1s, P.T2s, P.sym)}?`,
    pic:prvPic(P, 2), same:true,
    opts:[P.test].concat(pickO),
    whys:[null].concat(pickO.map(t => t === "AAA" && P.rel === "cong" ? "AAA is not a test for congruent triangles: the same shape can come in any size." : t === "AAS" && P.rel === "sim" ? "AAS is not one of the tests for similar triangles: two pairs of equal angles already make AAA." : null)),
    why:() => `That makes ${P.test}: ${V.testWords(P)}.${P.test === "SAS" ? ` The angle is the one between the two ${P.rel === "cong" ? "sides" : "pairs of sides"}.` : ""}`
  }));
}

/* ---------- the statement, in matching order ---------- */
function cpStmt(level){
  const V = PRV();
  const P = prvProblem(level, 1, { ok:P => P.lay !== "apart" || level !== "sweet" });
  if(!P) return null;
  const src = prvSrc(P, 1, { stop:"lift", start:"look" });
  const why = () => `Match the corners by the marks: ${P.T1.map((v, i) => `${V.PT(v)} with ${V.PT(P.T2[i])}`).join(", ")}. So ${V.nameHTML(P.T1s, P.T2s, P.sym)}.`;
  if(level === "sweet"){
    const ch = V.orderChoices(P);
    return MC(Object.assign(src, { cat:"cp-stmt", view:"Prove It: match the corners",
      q:`${givenLine(P)}${V.TRI(P.T1s)} and the other triangle are ${P.rel === "cong" ? "congruent" : "similar"}. Which statement has the corners in matching order?`,
      pic:prvPic(P, 1), same:true,
      opts:[V.nameHTML(P.T1s, P.T2s, P.sym)].concat(ch.filter(c => !c.ok).slice(0, 3).map(c => V.nameHTML(P.T1s, c.t2, P.sym))), why }));
  }
  return STMT(Object.assign(src, { cat:"cp-stmt", view:"Prove It: match the corners",
    q:`${givenLine(P)}${V.TRI(P.T1s)} is ${P.rel === "cong" ? "congruent" : "similar"} to the triangle with corners ${andJ(shuffle(P.T2).map(l => V.PT(l)))}. Write the statement with the corners in matching order.`,
    pic:prvPic(P, 1), same:true, first:P.T1s, sym:P.sym, letters:shuffle(P.T2), ans:P.T2.slice(), why }));
}

/* ---------- a missing reason ---------- */
function cpMiss(level){
  const V = PRV();
  const P = prvProblem(level, 3, { ok:P => P.facts.some(L => L.r && L.r !== "given") });
  if(!P) return null;
  const idx = P.facts.map((L, i) => i).filter(i => P.facts[i].r && P.facts[i].r !== "given");
  const i = pick(idx), L = P.facts[i];
  const who = pick(NAMES_C);
  return MC(Object.assign(prvSrc(P, 3, { who, stop:i ? "l" + (i - 1) : "in", start:"in" }), {
    cat:"cp-miss", view:"Prove It: write the proof",
    q:`${givenLine(P)}${who} is proving ${V.nameHTML(P.T1s, P.T2s, P.sym)}. One reason is missing.${proofRows(P, P.facts, { t1:P.T1s, t2:P.T2s, sym:P.sym, test:P.test }, { blank:i })}What goes in the gap?`,
    pic:prvPic(P, 3), same:true,
    opts:reasonOpts(L.r).map(k => cap(RS_PRV(k))),
    why:() => V.B(V.whyText(P, L, i))
  }));
}

/* ---------- write the proof (the tool's builder: a bank of lines, or tap the figure) ---------- */
function cpWrite(level){
  const V = PRV();
  const bmode = level === "sweet" || level === "mild" ? "bank" : "click";
  const P = prvProblem(level, 3, { ok:P => P.facts.length >= 3 && (level !== "sweet" || P.lay !== "overlap") });
  if(!P) return null;
  return PROOF(Object.assign(prvSrc(P, 3), {
    cat:"cp-write", view:bmode === "click" ? "Prove It: tap the figure to write" : "Prove It: write the proof", bmode,
    q:`${givenLine(P)}Prove that ${V.nameHTML(P.T1s, P.T2s, P.sym)}.`,
    pic:prvPic(P, 3), same:true,
    why:() => `One way to write it:${modelProof(P)}`
  }));
}

/* ---------- then what? from ≡ to a matching part ---------- */
function cpThen(level){
  const V = PRV();
  const P = prvProblem(level, 4, { rel:"cong", ok:P => P.goal && P.goal !== "find" && P.goal.r });
  if(!P) return null;
  const g = P.goal, proved = `${V.nameHTML(P.T1s, P.T2s, P.sym)} (${P.test})`;
  const src = prvSrc(P, 4, { stop:"proof", start:"proof" });
  if(level === "mild" || level === "sweet"){
    const right = g.r, opts = [right, "given", g.k === "eqS" ? "com" : "vert", "looks"].filter((x, i, a) => a.indexOf(x) === i);
    return MC(Object.assign(src, { cat:"cp-then", view:"Prove It: then what?",
      q:`${givenLine(P)}We have proved ${proved}. So ${V.stmtHTML(P, g)}. Why?`,
      pic:prvPic(P, 4), same:true,
      opts:opts.map(k => cap(RS_PRV(k))),
      why:() => `${V.partName(P, V.goalParts(P)[0])} and ${V.partName(P, V.goalParts(P)[1])} are matching ${g.k === "eqS" ? "sides" : "angles"}: they are in the same place in the two congruent triangles.` }));
  }
  /* which equal pair follows: the matching sides (or angles), not any two that look alike */
  const F = P.F, seg = (t, i) => V.tSide(t, i), ang = (t, i) => t[(i + 2) % 3] + t[i] + t[(i + 1) % 3];
  const sides = g.k === "eqS";
  const pr = (a, b) => sides ? `${V.PT(a)} = ${V.PT(b)}` : `${V.ANG(V.angNm(F, a))} = ${V.ANG(V.angNm(F, b))}`;
  const val = x => sides ? V.fLen(F, x) : V.fAng(F, x);
  const right = [0, 1, 2].map(i => sides ? [seg(P.T1s, i), seg(P.T2s, i)] : [ang(P.T1s, i), ang(P.T2s, i)]).filter(([a, b]) => V.sk(a) !== V.sk(b));
  const wrong = [];
  [0, 1, 2].forEach(i => [0, 1, 2].forEach(j => { if(i === j) return; const a = sides ? seg(P.T1s, i) : ang(P.T1s, i), b = sides ? seg(P.T2s, j) : ang(P.T2s, j);
    if(V.sk(a) !== V.sk(b) && Math.abs(val(a) - val(b)) > .05 * Math.max(val(a), val(b))) wrong.push([a, b]); }));
  if(!right.length || wrong.length < 3) return null;
  const r0 = pick(right);
  return MC(Object.assign(src, { cat:"cp-then", view:"Prove It: then what?",
    q:`${givenLine(P)}We have proved ${proved}. Which of these must be true, because they are matching ${sides ? "sides" : "angles"} of the congruent triangles?`,
    pic:prvPic(P, 4), same:true,
    opts:[pr(r0[0], r0[1])].concat(shuffle(wrong).slice(0, 3).map(([a, b]) => pr(a, b))),
    why:() => `In ${V.nameHTML(P.T1s, P.T2s, P.sym)} the corners match in order (${P.T1.map((v, i) => `${V.PT(v)} with ${V.PT(P.T2[i])}`).join(", ")}), so ${pr(r0[0], r0[1])}: matching ${sides ? "sides" : "angles"} of congruent triangles.` }));
}

/* ---------- similar triangles: prove, then find x ---------- */
function cpFind(level){
  const V = PRV();
  const P = prvProblem(level, 4, { rel:"sim", ok:P => P.goal === "find" && isFinite(P.xv) && (level !== "medium" || P.lay !== "overlap" || Math.random() < .6) });
  if(!P) return null;
  return ONE(Object.assign(prvSrc(P, 4, { stop:"match", start:"proof" }), {
    cat:"cp-find", view:"Prove It: then what?",
    q:`${givenLine(P)}${V.nameHTML(P.T1s, P.T2s, P.sym)} (${P.test}). Find ${XV}.`,
    pic:prvPic(P, 4), same:true,
    ans:P.xv, dp:null, pre:`${XV} =`,
    why:() => P.then.map(t => V.B(V.RH(t.h))).join("; ") + "."
  }));
}

/* ---------- spot the flaw ---------- */
const FLAW_LV = { mild:["looks", "reason", "test"], medium:["looks", "reason", "test", "order", "assume", "sasOrder"], spicy:["order", "assume", "sasOrder", "test", "reason"] };
function cpFlaw(level){
  const V = PRV();
  for(let t = 0; t < 20; t++){
    const P = prvProblem(level, 5); if(!P) continue;
    const kinds = shuffle(V.flawKinds(P).filter(k => (FLAW_LV[level] || FLAW_LV.mild).includes(k)));
    for(const k of kinds){
      const f = V.makeFlaw(P, k); if(!f) continue;
      const n = f.lines.length; if(n + 1 > 5) continue;
      const badNo = f.bad === "c" ? n + 1 : f.bad + 1;
      const who = pick(NAMES_C);
      const opts = [...Array(n + 1)].map((_, i) => `Line ${i + 1}`);
      return MC(Object.assign(prvSrc(P, 5, { flaw:f, who, stop:"read", start:"read" }), {
        cat:"cp-flaw", view:"Prove It: spot the flaw", row:true, keep:true,
        q:`${givenLine(P)}${who} proved that ${V.nameHTML(P.T1s, P.T2s, P.sym)}. One line is wrong.${proofRows(P, f.lines, f.c, { num:true })}Which line?`,
        pic:prvPic(P, 5, f), same:true,
        opts, right:badNo - 1,
        why:() => `Line ${badNo}: ${V.B(f.why)}`
      }));
    }
  }
  return null;
}
