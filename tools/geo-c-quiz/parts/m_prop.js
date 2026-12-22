/* =====================================================================
   PROPERTIES OF TRIANGLES AND QUADRILATERALS (the tool's tabs 1, 2, 4):
   which is the definition (the least we need to say), always, sometimes
   or never, which property every one of a shape has, where it sits in
   the family tree, the reason for a step of a property's proof, write
   the congruence part of the proof (bank at Sweet and Mild, tapping the
   figure from Medium), and use what's proven to find an angle or a
   length with a reason for every step.
   ===================================================================== */
const DEF_LV = { sweet:["rectangle", "rhombus", "parallelogram", "isosceles", "square"], mild:["rectangle", "rhombus", "parallelogram", "isosceles", "square", "kite", "equilateral", "trapezium"] };
function ptDef(level){
  const D = DPT(), nm = pick(DEF_LV[level] || DEF_LV.mild);
  const src = dSrc({ tab:1, shape:nm });
  const st = stepsOf(src, { pred:true }).find(s => s.id === "pick");
  if(!st || !st.ch || st.ch.length < 3) return null;
  const right = st.ch.find(c => c.ok), wrong = st.ch.filter(c => !c.ok).slice(0, 3);
  return MC(Object.assign(src, { cat:"pt-def", view:"Definitions: what is a definition?", stop:"all", start:"card",
    q:`Which of these is the definition of ${anD(nm)}: the least we need to say to be sure it is ${anD(nm)}?`,
    pic:shapePic(nm), same:true,
    opts:[right.h].concat(wrong.map(c => c.h)),
    why:() => `${cap(anD(nm))} is ${D.SH[nm].defT}. That is enough to identify it. Everything else true of every ${D.NAME[nm]} is a property: it follows from the definition, and needs a proof.` }));
}

/* ---------- always, sometimes or never ---------- */
const NEVER_S = [
  ["A parallelogram has exactly one pair of parallel sides.", "Both pairs of opposite sides of a parallelogram are parallel: that is its definition."],
  ["The diagonals of a rectangle are different lengths.", "The diagonals of a rectangle are always equal (a property, proved with congruent triangles)."],
  ["The diagonals of a rhombus meet at an angle that is not 90°.", "The diagonals of a rhombus are always perpendicular."],
  ["An equilateral triangle has a right angle.", "Each angle of an equilateral triangle is 60°."],
  ["The base angles of an isosceles triangle are different sizes.", "The base angles of an isosceles triangle are always equal."],
  ["A trapezium has no parallel sides.", "A trapezium has at least one pair of opposite sides parallel: that is its definition."],
  ["The opposite angles of a parallelogram are different sizes.", "The opposite angles of a parallelogram are always equal."],
  ["A square has two different lengths of side.", "All the sides of a square are equal: it is a rhombus."]
];
function asnPool(level){
  const D = DPT(), out = [];
  /* is every X a Y? always if Y is above X in the tree; sometimes if a shape below both is both */
  const shapes = level === "sweet" ? ["square", "rectangle", "rhombus", "parallelogram", "kite"] : QUADS.concat(["isosceles", "equilateral"]);
  shapes.forEach(x => shapes.forEach(y => {
    if(x === y || D.treeOf(x) !== D.treeOf(y) || y === "quadrilateral") return;
    const always = D.ancestors(x).has(y);
    const some = always || descOf(x).concat([x]).some(d => D.ancestors(d).has(y));
    const ans = always ? 0 : some ? 1 : 2;
    const below = descOf(x).filter(d => D.ancestors(d).has(y));
    out.push({ t:`${cap(anD(x))} is ${anD(y)}.`, ans, kind:"tree",
      why:ans === 0 ? `Every ${D.NAME[x]} is ${anD(y)}: in the family tree, ${D.NAME[y]} is above ${D.NAME[x]}.` : ans === 1 ? `Only some: ${below.length ? anD(mostGeneral(below)) : `${anD(x)} that is also ${anD(y)}`} is both, but not every ${D.NAME[x]} is ${anD(y)}.` : `Never.` });
  }));
  if(level !== "sweet"){
    ["parallelogram", "rectangle", "rhombus", "square", "kite", "trapezium"].forEach(nm => ["oppS", "oppA", "oppP", "bis", "eqD", "perp", "bisAng"].forEach(k => {
      const tr = propTruth(nm, k);
      if(tr === "never") return;
      const some = descOf(nm).filter(d => propTruth(d, k) === "always");
      out.push({ t:propSent(nm, k), ans:tr === "always" ? 0 : 1, kind:"prop",
        why:tr === "always" ? `It is a property of every ${D.NAME[nm]}: it can be proved from the definition.` : `Only sometimes: it is true when the ${D.NAME[nm]} is ${some.length ? anD(mostGeneral(some)) : "a special one"}, but not for every ${D.NAME[nm]}.` });
    }));
    NEVER_S.forEach(([t, w]) => out.push({ t, ans:2, kind:"never", why:`Never. ${w}` }));
  }
  return out;
}
function ptAsn(level, want){
  const pool = asnPool(level);
  const wantAns = want != null ? want : level === "sweet" ? pick([0, 0, 1, 1]) : pick([0, 1, 1, 2]);
  const c = pick(pool.filter(x => x.ans === wantAns)) || pick(pool);
  return MC({ cat:"pt-asn", keep:true, row:true, q:`Always, sometimes or never? ${c.t}`, opts:["Always", "Sometimes", "Never"], right:c.ans, why:() => c.why, key:"asn:" + c.t });
}

/* ---------- which property does every one have? ---------- */
const HAS_LV = { sweet:["parallelogram", "rectangle"], mild:["parallelogram", "rectangle", "kite", "trapezium"] };
function ptHas(level){
  const D = DPT(), nm = pick(HAS_LV[level] || HAS_LV.mild);
  const DEFK = { parallelogram:["oppP"], trapezium:[] };
  const keys = ["oppS", "oppA", "oppP", "bis", "eqD", "perp", "bisAng", "bisR"].filter(k => nm !== "trapezium" || k !== "oppP").concat(nm === "trapezium" ? ["coInt"] : []).filter(k => !(DEFK[nm] || []).includes(k));
  const always = keys.filter(k => propTruth(nm, k) === "always"), some = keys.filter(k => propTruth(nm, k) === "sometimes");
  if(!always.length || some.length < 3) return null;
  const r = pick(always), w = shuffle(some).slice(0, 3);
  return MC({ cat:"pt-has", q:`Which of these is true of <b>every</b> ${D.NAME[nm]}?`, pic:shapePic(nm),
    opts:[cap(D.PROP[r].t)].concat(w.map(k => cap(D.PROP[k].t))),
    whys:[null].concat(w.map(k => { const ds = descOf(nm).filter(x => propTruth(x, k) === "always"); return `Only sometimes${ds.length ? `: when it is ${anD(mostGeneral(ds))}` : ""}.`; })),
    why:() => `Every ${D.NAME[nm]}: ${D.PROP[r].t}. It is a property, proved from the definition (${D.SH[nm].defT}).` });
}

/* ---------- the family tree ---------- */
function ptTree(level){
  const D = DPT();
  if(Math.random() < .5){
    /* every X is also a … */
    const nm = pick(["rectangle", "rhombus", "parallelogram"]);
    const up = [...D.ancestors(nm)].filter(a => a !== nm && a !== "quadrilateral"), no = QUADS.filter(a => a !== nm && !D.ancestors(nm).has(a));
    if(!up.length || no.length < 2) return null;
    const r = pick(up), w = shuffle(no).slice(0, 3);
    return MC(Object.assign(dSrc({ tab:1, shape:nm }), { cat:"pt-tree", view:"Definitions: the family tree", stop:"all", start:"card",
      q:`Every ${D.NAME[nm]} is also …`, pic:shapePic(nm), same:true,
      opts:[anD(r)].concat(w.map(anD)),
      whys:[null].concat(w.map(a => `Not every ${D.NAME[nm]}: only some ${D.NAME[nm]}s are ${anD(a)}.`)),
      why:() => `${cap(anD(nm))} is ${D.SH[nm].defT}, so it is ${anD(r)}: in the family tree, ${D.NAME[r]} is above ${D.NAME[nm]}.` }));
  }
  /* which of these is always a Y? */
  const y = pick(["parallelogram", "rectangle", "rhombus", "kite"]);
  const down = descOf(y).filter(d => QUADS.includes(d)), no = QUADS.filter(a => a !== y && !D.ancestors(a).has(y));
  if(!down.length || no.length < 2) return null;
  const r = pick(down), w = shuffle(no).slice(0, 3);
  return MC({ cat:"pt-tree", q:`Which of these is <b>always</b> ${anD(y)}?`,
    opts:[cap(anD(r))].concat(w.map(a => cap(anD(a)))),
    whys:[null].concat(w.map(a => `Only some ${D.NAME[a]}s are ${anD(y)}.`)),
    why:() => `Every ${D.NAME[r]} is ${anD(y)}: in the family tree, ${D.NAME[y]} is above ${D.NAME[r]}.`, key:"tree:" + y + r });
}

/* ---------- the reason for a step of a property's proof ---------- */
const PROP_LV = { sweet:["isoBase", "paraSides", "rectDiag", "rhomDiag"], mild:["isoBase", "equi60", "paraSides", "paraDiag", "rectDiag", "rhomDiag", "kiteDiag"] };
function propSrc(id){
  const D = DPT(), pf = D.propProof(id), P = D.congProblem(pf);
  const src = dSrc({ tab:2, prop:id }, { pf, P });
  src.pic = ePic("dpt", src, "given", { aria:"The figure for the proof" });
  return { pf, P, src, title:(D.PROPS.find(p => p.id === id) || {}).t || "" };
}
function ptReason(level){
  const id = pick(PROP_LV[level] || PROP_LV.mild.concat(["rectPar", "rhomPar"]));
  const { pf, P, src, title } = propSrc(id);
  if(!P) return null;
  src.cat = "pt-reason";
  return proofReason(level, src, pf, P, `<div class="qGiven"><b>Proving:</b> ${title.charAt(0).toLowerCase() + title.slice(1)}.</div>`, "Definitions: prove a property");
}
function ptWrite(level){
  const D = DPT(), bmode = level === "sweet" || level === "mild" ? "bank" : "click";
  const id = pick(PROP_LV[level] || PROP_LV.mild.concat(["rectPar", "rhomPar"]));
  const { pf, P, src, title } = propSrc(id);
  if(!P) return null;
  const cons = pf.cons && pf.cons.h ? ` ${D.B(pf.cons.h)}.` : "";
  return PROOF(Object.assign(src, { same:true, cat:"pt-write", view:bmode === "click" ? "Definitions: tap the figure to write" : "Definitions: write the proof", bmode,
    q:`<div class="qGiven"><b>Proving:</b> ${title.charAt(0).toLowerCase() + title.slice(1)}.</div>${pf.given.map(g => D.B(g)).join(". ")}.${cons} First, prove that ${D.nameHTML(P.T1s, P.T2s, "≡")}.`,
    why:() => `One way to write it:${proofRowsD(P)}` }));
}
/* ---------- use what's proven: find the angles and lengths, a reason for every step ---------- */
const USE_LV = { sweet:["uParaAng", "uIso", "uRectDiag", "uTrap"], mild:["uParaAng", "uIso", "uRectDiag", "uTrap", "uKite", "uRhomb"] };
function ptUse(level){
  const D = DPT(), names = USE_LV[level] || D.UGEN.map(g => g.name);
  const g = D.UGEN.find(f => f.name === pick(names)) || pick(D.UGEN);
  const U = g(), rows = chainRows(U.chain);
  if(!rows.length || rows.length > 3) return null;
  const src = dSrc({ tab:4, use:U });
  return CHAIN(Object.assign(src, { cat:"pt-use", view:"Definitions: use what's proven", stop:"given", start:"card", rsT:k => cap(D.B(RS_DPT(k))),
    q:`${D.B(U.words)} Find ${andJ(rows.map(r => NAMEQ(r.name)))}, with the reason for each step.`,
    pic:ePic("dpt", src, "card", { aria:"The figure, with the angles and lengths we know" }), same:true,
    rows, why:() => U.chain.filter(c => !c.sent).map(c => `${D.B(c.h)}${c.r ? ` (${D.B(D.RSN[c.r].w(c.p || {}))})` : c.rr ? ` (${c.rr.join("; ")})` : ""}`).join("; ") + "." }));
}
