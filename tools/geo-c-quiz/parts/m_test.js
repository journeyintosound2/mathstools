/* =====================================================================
   TESTS FOR QUADRILATERALS (the tool's tabs 3 and 4). A test is a
   converse: if a quadrilateral has these, is it ALWAYS that shape?
   Sweet and Mild: drag the shape (held to the test's conditions) to try
   to break it, then say whether it is always that shape or which shape
   shows it isn't (the live name keeps the new shape's name hidden until
   checked). Medium and Spicy: the same judgement without the drag, the
   written congruence proof of a true test (tapping the figure), the
   reasons in a test's proof, and naming a shape from what we know.
   ===================================================================== */
/* For each test: shapes that can NEVER have its conditions without being the shape it names (so "it can be one of
   those that isn't …" is false). Checked by the solver in the harness. A rhombus is a kite, a parallelogram and a
   trapezium, so a rhombus-shaped counterexample makes all three possible: they are never offered then. */
const T_NEVER = {
  parSides:["kite", "isosceles trapezium", "trapezium"], oneEqOnePar:["kite", "rhombus"], parOnePair:["kite", "isosceles trapezium", "trapezium"],
  parDiag:["kite", "isosceles trapezium", "trapezium"], eqDiag:["rhombus", "parallelogram"], rect3:["kite", "trapezium", "rhombus"],
  parRight:["rhombus", "kite", "trapezium"], parDiagEq:["rhombus", "kite", "trapezium"], allAng:["rhombus", "kite"],
  parAdj:["rectangle", "kite", "trapezium"], adjPairs:["rectangle", "parallelogram"], parPerp:["rectangle", "kite", "trapezium"],
  perpDiag:["rectangle", "parallelogram"], rhomRight:["kite", "parallelogram", "rectangle"], allSides:["rectangle"],
  isoConv:["right-angled triangle", "obtuse-angled triangle", "acute-angled triangle"]
};
/* the most a test's conditions make sure of (a false test is sure of less than it claims) */
const T_IMPL = { parSides:"parallelogram", oneEqOnePar:"trapezium", parOnePair:"parallelogram", parDiag:"parallelogram", eqDiag:"quadrilateral",
  rect3:"rectangle", parRight:"rectangle", parDiagEq:"rectangle", allAng:"rectangle", parAdj:"rhombus", adjPairs:"kite", parPerp:"rhombus",
  perpDiag:"quadrilateral", rhomRight:"square", allSides:"rhombus" };
const anW = w => (/^[aeiou]/i.test(w) ? "an " : "a ") + w;
const testOfD = id => DPT().TESTS5.find(T => T.id === id);
const ifText = T => DPT().B(T.tri ? "two angles of a triangle are equal" : T.if);
function ttBreak(level, truth){
  const D = DPT(), drag = level === "sweet" || level === "mild";
  const pool = D.TESTS5.filter(T => (truth == null || T.truth === truth) && (level !== "sweet" || !T.tri));
  const T = pick(pool), then = D.NAME[T.then] || T.then, an = anW(then);
  const src = dSrc({ tab:3, test:T }, { pf:T.truth ? D.testProof(T.id) : null });
  src.P = src.pf ? D.congProblem(src.pf) : null;
  const no = (T_NEVER[T.id] || []).map(x => `No: it can be ${anW(x)} that isn't ${an}`);
  const opts = T.truth ? [`Yes: it is always ${an}`].concat(shuffle(no).slice(0, 3)) : [`No: it can be ${T.ce.nm} that isn't ${an}`, `Yes: it is always ${an}`].concat(shuffle(no).slice(0, 2));
  const q = `${T.tri ? "If two angles of a triangle are equal" : `A quadrilateral: if ${ifText(T)}`}, is it always ${an}?${drag ? " Drag the corners to try to break it (the marks stay true)." : ""}`;
  const it = MC(Object.assign(src, { cat:"tt-break", view:drag ? "Tests: try to break it" : "Tests: try to break it", stop:drag ? "break" : "marks", start:drag ? "break" : "marks",
    q, pic:drag ? "" : ePic("dpt", src, "card", { aria:"The shape, with the test's conditions marked" }), same:!drag,
    work:drag, keepLive:drag ? ["break"] : [],
    opts, mask:{ v:{ stat:"" } }, tipSwap:[["Watch the name and the tree.", "Does it stay " + an + "?"]], noTree:true,
    why:() => T.truth ? `It is a test: however the corners move, it stays ${an}, and the proof shows it is true for every one.` : `Not a test: ${T.ce.nm}. ${T.ce.why} One counterexample is enough.` }));
  return it;
}
/* which of these is enough to be sure? */
const SURE = ["parallelogram", "rectangle", "rhombus", "square"];
function ttWhich(level){
  const D = DPT(), x = pick(SURE), an = anD(x);
  const quadT = D.TESTS5.filter(T => !T.tri);
  const enough = quadT.filter(T => D.ancestors(T_IMPL[T.id]).has(x) && T.then === x && T.truth);
  const notE = quadT.filter(T => !D.ancestors(T_IMPL[T.id]).has(x));
  if(!enough.length || notE.length < 3) return null;
  const r = pick(enough);
  /* the distractors: the false tests for this shape first (the ones that look enough), then others */
  const near = shuffle(notE.filter(T => T.then === x)), far = shuffle(notE.filter(T => T.then !== x));
  const w = near.concat(far).slice(0, 3);
  const said = T => cap(ifText(T).replace(/^it is /, "it is "));
  return MC({ cat:"tt-which", q:`Which of these is enough to be sure a quadrilateral is ${an}?`,
    opts:[said(r)].concat(w.map(said)),
    whys:[null].concat(w.map(T => T.truth ? `That makes it ${anD(T.then)}, but not always ${an}.` : `Not enough: it can be ${T.ce.nm}.`)),
    why:() => `${testSentenceD(r)} It is a test: it was proved with congruent triangles.`, key:"which:" + x + r.id });
}
const testSentenceD = T => { try{ return DPT().B(DPT().testSentence(T)); } catch(e){ return `If ${ifText(T)}, it is ${anD(T.then)}.`; } };
/* the reason for a step of a test's proof */
const TPROOF_LV = { mild:["parSides", "parOnePair", "parDiag", "parRight", "rect3"], medium:["parSides", "parOnePair", "parDiag", "rect3", "parRight", "parDiagEq", "parAdj", "parPerp", "rhomRight", "isoConv"] };
function testSrc(id){
  const D = DPT(), T = testOfD(id), pf = D.testProof(id), P = pf ? D.congProblem(pf) : null;
  const src = dSrc({ tab:3, test:T }, { pf, P });
  src.pic = ePic("dpt", src, "given", { aria:"The figure for the proof" });
  return { T, pf, P, src };
}
function ttReason(level){
  const D = DPT(), id = pick(TPROOF_LV[level] || TPROOF_LV.medium);
  const { T, pf, P, src } = testSrc(id);
  if(!P) return null;
  src.cat = "tt-reason";
  return proofReason(level, src, pf, P, `<div class="qGiven"><b>Proving:</b> ${testSentenceD(T)}</div>`, "Tests: prove a test");
}
function ttWrite(level){
  const D = DPT(), id = pick(TPROOF_LV.medium.filter(x => level === "spicy" || x !== "isoConv"));
  const { T, pf, P, src } = testSrc(id);
  if(!P) return null;
  const cons = pf.cons && pf.cons.h ? ` ${D.B(pf.cons.h)}.` : "";
  return PROOF(Object.assign(src, { same:true, cat:"tt-write", view:"Tests: tap the figure to write", bmode:"click",
    q:`<div class="qGiven"><b>Proving:</b> ${testSentenceD(T)}</div>We are told ${D.B(pf.given[0]).replace(/^./, c => c.toLowerCase())}.${cons} First, prove that ${D.nameHTML(P.T1s, P.T2s, "≡")}.`,
    why:() => `One way to write it:${proofRowsD(P)}` }));
}
/* name the shape: the most special name we can be sure of */
function ttName(level){
  const D = DPT(), w = pick(D.WGEN.filter(x => level !== "sweet" || ["w2", "w3", "w6"].includes(x.id)));
  const U = { kind:"name", id:w.id, pts:w.pts(), c:w.c, ans:w.ans, words:w.words, chain:w.chain };
  const src = dSrc({ tab:4, use:U });
  const less = [...D.ancestors(w.ans)].filter(a => a !== w.ans && QUADS.includes(a));
  const more = descOf(w.ans).filter(a => QUADS.includes(a));
  const other = QUADS.filter(a => a !== w.ans && !less.includes(a) && !more.includes(a));
  const w3 = shuffle(less).slice(0, 1).concat(shuffle(more).slice(0, 1), shuffle(other)).slice(0, 3);
  if(w3.length < 3) return null;
  return MC(Object.assign(src, { cat:"tt-name", view:"Tests: name the shape", stop:"given", start:"card",
    q:`${D.B(w.words)} What is the most special name we can be sure of for ${D.PT("ABCD")}?`,
    pic:ePic("dpt", src, "card", { aria:"The quadrilateral, with what we know marked" }), same:true,
    opts:[cap(D.NAME[w.ans])].concat(w3.map(a => cap(D.NAME[a]))),
    whys:[null].concat(w3.map(a => less.includes(a) ? `It is ${anD(a)}, but we can say more: it is ${anD(w.ans)}.` : more.includes(a) ? `We can't be sure of that: nothing tells us it is ${anD(a)}.` : `Not from what we know.`)),
    why:() => w.chain.map(c => `${D.PT("ABCD")} is ${anD(c.cls)} (${D.B(RS_DPT(c.r))})`).join(", so ") + "." }));
}
