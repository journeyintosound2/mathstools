/* =====================================================================
   TRIGONOMETRY IN 3D — "solve 3-dimensional problems involving
   right-angled triangles". The solids and the towers are the Inside the
   Box tool's own (its contexts, its lengths, its keys). The model: the
   tool's tab 2 (two steps), tab 3 (angles in 3D) or tab 4 (towers and
   bearings) for THIS question, stopping before the answer, whose figures
   read "?". At Sweet and Mild a question starts with finding the
   triangle: click its three corners (s.pick), with the model held at the
   solid until the triangle is found.
   ===================================================================== */
const KVAL = { boxD:R => R.AG, pyrH:R => R.VO, pyrE:R => R.VB, tentD:R => R.AF, boxA:R => R.th, pyrA:R => R.thE, pyrF:R => R.thF, tentA:R => R.thR };
const SOLW = { box:"box", pyr:"pyramid", tent:"tent" };
/* a solid question from the tool: o = { kind, dp, ar, nice (whole-number corner to corner), not:[ctx ids] } */
function genT(o){
  const tab = /A$|F$/.test(o.kind) ? 3 : 2, set = useSet(IB, ibSet(tab, { dp:o.dp || 1, ar:o.ar || "deg", p2:tab === 2 ? o.kind : "mix", p3:tab === 3 ? o.kind : "mix" }));
  for(let t = 0; t < 300; t++){
    let q;
    if(o.nice && o.kind === "boxD"){ const ci = rnd(0, IB.CTXBOX.length - 1); q = { tab:2, kind:"boxD", c:ci, d:IB.dimsFor("box", IB.CTXBOX[ci], true) }; }
    else q = IB.makeQ(tab, set);
    if(!q || q.kind !== o.kind || !IB.okQ(q).ok) continue;
    const R = IB.derive(q), v = KVAL[o.kind](R);
    if(o.nice && !isInt(R.AG)) continue;
    if(o.not && o.not.includes(R.c.id + q.kind)) continue;
    if(tab === 3 ? (o.ar === "min" ? edgyMin(v) : edgy(v, 0)) : edgy(v, o.dp || 1)) continue;
    return { q, R, set };
  }
  return null;
}
const evalTri3 = (R, tri) => { const keep = IB.S.R; IB.S.R = R; try{ return IB.evalTri(tri); } finally { IB.S.R = keep; } };
const triKey = tri => tri.slice().sort().join("");
/* the triangle to find, for each kind: the one the tool lifts out (tri, ra), what makes another right triangle fine (hyp) or not, and the words */
const PICKS = {
  boxD:{ tri:["A", "C", "G"], ra:"C", hyp:["A", "G"], what:"has AG as its hypotenuse", hint:"AG must be its hypotenuse" },
  boxA:{ tri:["A", "C", "G"], ra:"C", only:true, what:"has the angle θ in it", hint:"θ must be one of its angles: it is at A, between AG and the floor" },
  pyrH:{ tri:["V", "O", "B"], ra:"O", only:true, what:"has the height VO as a side and the sloping edge VB as its hypotenuse", hint:"it needs the height VO and the sloping edge VB" },
  pyrE:{ tri:["V", "M", "B"], ra:"M", hyp:["V", "B"], what:"has the sloping edge VB as its hypotenuse", hint:"VB must be its hypotenuse" },
  pyrA:{ tri:["V", "O", "A"], ra:"O", only:true, what:"has the angle θ in it", hint:"θ must be one of its angles: it is at A, between VA and the base" },
  pyrF:{ tri:["V", "O", "M"], ra:"O", only:true, what:"has the angle θ in it", hint:"θ must be one of its angles: it is at M, between VM and OM" },
  tentD:{ tri:["A", "C", "F"], ra:"C", hyp:["A", "F"], what:"has AF as its hypotenuse", hint:"AF must be its hypotenuse" },
  tentA:{ tri:["A", "M", "C"], ra:"M", only:true, what:"has the angle θ in it", hint:"θ must be one of its angles: it is at A, between AC and the floor" },
  first:{ box:{ tri:["A", "B", "C"], ra:"B", hyp:["A", "C"], what:"has AC as its hypotenuse", hint:"AC must be its hypotenuse" },
          pyr:{ tri:["A", "B", "C"], ra:"B", hyp:["A", "C"], what:"has AC as its hypotenuse", hint:"AC must be its hypotenuse" },
          tent:{ tri:["A", "M", "C"], ra:"M", hyp:["A", "C"], what:"has AC as its hypotenuse", hint:"AC must be its hypotenuse" } }
};
/* is this the triangle? { ok, ra, msg } (a right triangle that isn't the one we need is named and refused with the reason) */
function judgePick(R, spec, tri){
  const r = evalTri3(R, tri), first = String(r.msg).split(" Check:")[0];
  if(!r.right) return { ok:false, msg:r.msg };
  const ok = spec.only ? triKey(tri) === triKey(spec.tri) : spec.hyp.every(p => tri.includes(p)) && !spec.hyp.includes(r.ra);
  if(ok) return { ok:true, ra:r.ra, msg:`Yes. ${first}` };
  return { ok:false, msg:`${first} But it isn't the one we need here: ${spec.hint}.` };
}
const pickOf = (R, spec) => ({ spec, R, picked:[], done:false, first:null, tries:0, msg:"", tri:null, ra:null,
  ask:`First, find the triangle: click the three corners of the right triangle that ${spec.what}.` });
/* the words of the question */
function solidWords(R, kind, o){
  o = o || {};
  const d = R.d, U = v => `${vs(v)} ${R.u}`, c = R.c, nm = cap(c.nm);
  if(R.solK === "box"){
    const s = `${nm} is ${U(d.l)} long, ${U(d.w)} wide and ${U(d.h)} tall.`;
    if(o.first) return `${s} Find AC², the square of the diagonal across the floor. Keep it exact: no rounding.`;
    return kind === "boxD" ? `${s} How long is the line AG, from corner A to the opposite corner G?` : `${s} What angle θ does the line AG make with the floor ABCD?`;
  }
  if(R.solK === "pyr"){
    if(kind === "pyrH") return `${nm} has a square base ABCD ${U(d.s)} wide, and each sloping edge, such as VB, is ${U(d.e)} long. V is straight above O, the centre of the base. How tall is it: how long is VO?`;
    const s = `${nm} has a square base ABCD ${U(d.s)} wide and is ${U(d.h)} tall: V is straight above O, the centre of the base.`;
    if(o.first) return `${s} Find AC², the square of the diagonal of the base. Keep it exact.`;
    return kind === "pyrE" ? `${s} How long is each sloping edge, such as VB?` : kind === "pyrA" ? `${s} What angle θ does a sloping edge, VA, make with the base?`
      : `${s} M is the middle of BC. At what angle θ does the face VBC slope up from the base?`;
  }
  const s = kind === "tentA" && !o.first ? `${nm} is ${U(d.w)} wide across the front (AB) and ${U(d.h)} tall (MC, where M is the middle of AB).`
    : `${nm} is ${U(d.w)} wide across the front (AB), ${U(d.h)} tall (MC, where M is the middle of AB) and ${U(d.L)} long (BE).`;
  if(o.first) return `${s} Find AC², the square of the sloping edge at the front. Keep it exact.`;
  return kind === "tentD" ? `${s} How long is the line AF across the sloping roof, from corner A to the far end of the ridge, F?` : `${s} At what angle θ does the roof slope up from the floor?`;
}
/* the working, in words */
const sq = v => `${vs(v)}²`, ex = v => vs(Math.round(v * 1e4) / 1e4);
function tdWhy(R, kind, dp, ar){
  const d = R.d, u = R.u ? " " + R.u : "", A = x => ar === "min" ? `${angS(nearestMin(x))}` : `${Math.round(x)}°`;
  const fin = (x, w) => w === "ang" ? `${fx(x, 2)}°, which is ${A(x)} ${ar === "min" ? "to the nearest minute" : "to the nearest degree"}` : `${fx(x, dp)}${u}`;
  if(kind === "boxD") return `On the floor, triangle ABC has its right angle at B: AC² = ${sq(d.l)} + ${sq(d.w)} = ${ex(R.AC2)} (keep it exact). Triangle ACG stands up on AC with its right angle at C, because CG stands straight up: AG² = AC² + CG² = ${ex(R.AC2)} + ${sq(d.h)} = ${ex(R.AG2)}, so AG = √${ex(R.AG2)} ≈ ${fin(R.AG)}.`;
  if(kind === "boxA") return `First AC, across the floor: AC² = ${sq(d.l)} + ${sq(d.w)} = ${ex(R.AC2)}. In triangle ACG the right angle is at C, and θ is at A: CG (${vs(d.h)}${u}) is opposite and AC is adjacent, so tan θ = ${vs(d.h)} ÷ √${ex(R.AC2)} and θ ≈ ${fin(R.th, "ang")}.`;
  if(kind === "pyrH") return `O is the middle of the base, so OB is half the diagonal: OB² = ${sq(d.s / 2)} + ${sq(d.s / 2)} = ${ex(R.OA2)}. Triangle VOB has its right angle at O (VO stands straight up): VO² = VB² − OB² = ${sq(d.e)} − ${ex(R.OA2)} = ${ex(R.VO2)}, so VO ≈ ${fin(R.VO)}.`;
  if(kind === "pyrE") return `On the face VBC, M is the middle of BC. Triangle VOM (right angle at O): VM² = ${sq(d.h)} + ${sq(d.s / 2)} = ${ex(R.VM2)}. Triangle VMB (right angle at M): VB² = VM² + MB² = ${ex(R.VM2)} + ${sq(d.s / 2)} = ${ex(R.VB2)}, so VB ≈ ${fin(R.VB)}. (Or straight down the middle: VB² = VO² + OB² = ${sq(d.h)} + ${ex(R.OA2)}, the same.)`;
  if(kind === "pyrA") return `OA is half the diagonal of the base: OA² = ${sq(d.s / 2)} + ${sq(d.s / 2)} = ${ex(R.OA2)}. Triangle VOA has its right angle at O: tan θ = VO ÷ OA = ${vs(d.h)} ÷ √${ex(R.OA2)}, so θ ≈ ${fin(R.thE, "ang")}.`;
  if(kind === "pyrF") return `A face is measured at right angles to the edge it meets: from M, the middle of BC. OM is half the side, ${vs(d.s / 2)}${u}. Triangle VOM has its right angle at O: tan θ = ${vs(d.h)} ÷ ${vs(d.s / 2)}, so θ ≈ ${fin(R.thF, "ang")}.`;
  if(kind === "tentD") return `At the front, triangle AMC has its right angle at M: AC² = ${sq(d.w / 2)} + ${sq(d.h)} = ${ex(R.AC2)} (keep it exact). The ridge CF runs straight back, at right angles to the front, so triangle ACF has its right angle at C: AF² = AC² + CF² = ${ex(R.AC2)} + ${sq(d.L)} = ${ex(R.AF2)}, so AF ≈ ${fin(R.AF)}.`;
  return `The roof is measured at right angles to the floor's edge, at the front: triangle AMC has its right angle at M, with AM half the width, ${vs(d.w / 2)}${u}. tan θ = MC ÷ AM = ${vs(d.h)} ÷ ${vs(d.w / 2)}, so θ ≈ ${fin(R.thR, "ang")}.`;
}
function tdSlips(R, kind, dp){
  const d = R.d, S = [], N = [];
  const early = (x, w) => N.push({ x, msg:EARLYMSG(w) });
  if(kind === "boxD"){
    S.push({ x:R.AC, msg:"That's AC, the diagonal of the floor: the first triangle. AG is the hypotenuse of the triangle that stands up on AC." });
    S.push({ x:Math.sqrt(d.l * d.l + d.h * d.h), msg:"That's the diagonal of the front face. AG goes through the middle of the box: it needs all three lengths." });
    S.push({ x:d.l + d.w + d.h, msg:"Lengths don't add like that: Pythagoras adds the SQUARES." });
    S.push({ x:Math.sqrt(d.l + d.w + d.h), msg:"Square each length before you add them." });
    early(Math.sqrt(Math.pow(rd(R.AC, 1), 2) + d.h * d.h), "AC");
  } else if(kind === "pyrH"){
    S.push({ x:Math.sqrt(d.e * d.e - d.s * d.s / 4), msg:"That uses half the side. From O the edge VB reaches B, a corner: OB is half the DIAGONAL of the base, not half the side." });
    S.push({ x:Math.sqrt(d.e * d.e + R.OA2), msg:"VB is the hypotenuse, the longest side: take OB² away from VB², don't add it." });
    S.push({ x:Math.sqrt(d.e * d.e - d.s * d.s), msg:"That takes away the whole side. OB is half the diagonal of the base." });
    early(Math.sqrt(d.e * d.e - Math.pow(rd(Math.sqrt(R.OA2), 1), 2)), "OB");
  } else if(kind === "pyrE"){
    S.push({ x:R.VM, msg:"That's VM, the height of the face (the slant height), from the middle of BC. The edge VB goes on to the corner B: one more triangle." });
    S.push({ x:Math.sqrt(d.h * d.h + d.s * d.s), msg:"From O to a corner is half the diagonal of the base, not the whole side." });
    S.push({ x:d.h + d.s / 2, msg:"Lengths don't add like that: Pythagoras adds the SQUARES." });
    early(Math.sqrt(Math.pow(rd(R.VM, 1), 2) + d.s * d.s / 4), "VM");
  } else if(kind === "tentD"){
    S.push({ x:R.AC, msg:"That's AC, the sloping edge at the front: the first triangle. AF is the hypotenuse of the triangle on the roof, ACF." });
    S.push({ x:Math.sqrt(d.w * d.w + d.L * d.L), msg:"That's the diagonal of the floor. AF climbs the roof: use AC (up the front) and CF (along the ridge)." });
    S.push({ x:Math.sqrt(d.h * d.h + d.L * d.L), msg:"That uses the height MC, but AF starts at the corner A: the front edge AC is the side to use." });
    early(Math.sqrt(Math.pow(rd(R.AC, 1), 2) + d.L * d.L), "AC");
  } else {
    const th = KVAL[kind](R), opp = { boxA:d.h, pyrA:d.h, pyrF:d.h, tentA:d.h }[kind];
    const adj = { boxA:Math.sqrt(R.AC2 || 0), pyrA:Math.sqrt(R.OA2 || 0), pyrF:d.s / 2, tentA:d.w / 2 }[kind];
    S.push({ x:90 - th, msg:"That's the angle with the vertical (90° − θ). An angle with the floor is measured from the floor." });
    if(kind === "boxA") S.push({ x:atanD(d.h / d.l), msg:"That uses the edge AB. The floor under AG is the diagonal AC: AG's shadow on the floor." }, { x:atanD(d.h / d.w), msg:"That uses an edge of the floor. The floor under AG is the diagonal AC: its shadow." });
    if(kind === "pyrA") S.push({ x:atanD(d.h / (d.s / 2)), msg:"That uses half the side (OM): that's the angle of a face. An edge VA meets the base at A, so use OA, half the diagonal." });
    if(kind === "pyrF") S.push({ x:atanD(d.h / Math.sqrt(R.OA2)), msg:"That uses OA, half the diagonal: that's the angle of an edge. A face is measured at right angles to its edge, from M." });
    if(kind === "tentA") S.push({ x:atanD(d.h / d.w), msg:"That uses the whole width. The top of the roof is above M, the middle: AM is half the width." });
    S.push({ x:atanD(adj / opp), msg:"That's tan⁻¹ upside down: from θ the height is opposite and the floor line is adjacent." });
    N.push({ x:Math.atan(opp / adj), msg:RADMSG });
  }
  return { slips:S, nudges:N };
}
/* the model: the tool's board for THIS question; held at the solid until the triangle is found */
const modelTD = (g, level, stop) => ({ eng:"itb", mq:g.q, R:g.R, set:Object.assign({}, g.set, { pred:false, find:false, obj:true }), stop,
  maskV:["ans", "c", "c1", "c2", "c3", "c4"], view:/A$|F$/.test(g.q.kind) ? "Angles in 3D: find the triangle, lift it out" : "Two steps: find the triangle, lift it out", ctx:g.R.c.id + g.q.kind });
/* ---------- a length in two steps, or an angle with the floor ---------- */
function tdSolid(level, o){
  const L = LVI_[level], kind = o.kind, ang = /A$|F$/.test(kind), dp = o.dp || 1, ar = o.ar || "deg";
  const g = genT({ kind, dp, ar, nice:o.nice, not:o.not }); if(!g) return null;
  const R = g.R, sl = tdSlips(R, kind, dp), picking = L <= 1;
  const spec = PICKS[kind], lab = PC.solidLabels(R, {});
  const solidO = { R, view:"fr", lab:lab.lab, lines:lab.lines, arc:lab.arc, aria:`A ${SOLW[R.solK]} with its corners lettered` };
  const q = solidWords(R, kind) + (ang ? ` Give the angle ${ar === "min" ? "to the nearest minute" : "to the nearest degree"}.` : ` Give your answer ${dpWords(dp)}.`);
  /* the calculator step would show the answer's decimals: Sweet stops just before it, Mild after the first triangle */
  const stop = L === 0 ? (ang ? "lift" : "up") : L === 1 ? ["floor", "first", "target"] : "target";
  const base = Object.assign({ cat:ang ? "td-ang" : "td-two", q, solidO, slips:sl.slips, nudges:sl.nudges, why:() => tdWhy(R, kind, dp, ar),
    pick:picking ? pickOf(R, spec) : null, pickStop:picking ? "solid" : null, sk:L === 3 ? sketchOf(solidSkOpts(R, kind)) : null }, L === 3 ? {} : modelTD(g, level, stop));
  if(ang && ar === "min") return DMS(Object.assign(base, { v:KVAL[kind](R), pre:"θ ≈" }));
  if(ang) return ONE(Object.assign(base, { ans:Math.round(KVAL[kind](R)), dp:0, unit:"°", pre:"θ ≈" }));
  return ONE(Object.assign(base, { ans:rd(KVAL[kind](R), dp), dp, unit:R.u, pre:{ boxD:"AG ≈", pyrH:"VO ≈", pyrE:"VB ≈", tentD:"AF ≈" }[kind] }));
}
/* ---------- the first length squared, kept exact ---------- */
function tdFirst(level, o){
  const L = LVI_[level], kind = o.kind;
  const g = genT({ kind, dp:1 }); if(!g) return null;
  const R = g.R, d = R.d, sol = R.solK, v = sol === "pyr" ? 2 * d.s * d.s : R.AC2;
  const lab = PC.solidLabels(R, { first:true });
  const solidO = { R, view:"fr", lab:lab.lab, lines:lab.lines, aria:`A ${SOLW[sol]} with its corners lettered` };
  const parts = sol === "box" ? [d.l, d.w] : sol === "pyr" ? [d.s, d.s] : [d.w / 2, d.h];
  const slips = [{ x:parts[0] + parts[1], msg:"Pythagoras adds the SQUARES of the two shorter sides." }, { x:Math.sqrt(v), msg:`That's AC. The question asks for AC²: ${ex(v)}, kept exact.` }];
  if(sol === "tent") slips.push({ x:d.w * d.w + d.h * d.h, msg:"From A to M is half the width, not the whole width." });
  const why = () => sol === "tent" ? `Triangle AMC at the front has its right angle at M (MC stands straight up), with AM half the width: AC² = ${sq(d.w / 2)} + ${sq(d.h)} = ${ex(v)}. Leave it as AC² = ${ex(v)}: the next triangle needs AC², so there is nothing to round.`
    : `Triangle ABC on the ${sol === "box" ? "floor" : "base"} has its right angle at B: AC² = ${sq(parts[0])} + ${sq(parts[1])} = ${ex(v)}. Leave it as AC² = ${ex(v)}: the next triangle needs AC², so there is nothing to round.`;
  return ONE(Object.assign({ cat:"td-first", q:solidWords(R, kind, { first:true }), solidO, ans:v, dp:null, int:isInt(v), unit:R.u ? R.u + "²" : "", pre:"AC² =", slips, nudges:[], why,
    pick:L <= 1 ? pickOf(R, PICKS.first[sol]) : null, pickStop:L <= 1 ? "solid" : null }, modelTD(g, level, "target")));
}
/* ---------- Spicy: sketch it first (Jeff, 18 Dec 2026: "pick the matching sketch from four, as in Trig B"). The words come first; four
   sketches of the same solid (or tower) are offered, one matching the words and three with a real slip each (a length on the wrong
   edge, the line to find drawn to the wrong corner, an angle measured from the vertical or from an edge, east and west swapped).
   Choosing the right one puts it on the card and opens the answer box; a wrong one is named with the reason. Recorded (td-sketch);
   the question's mark is the answer's. ---------- */
const SKFL = { c:PC.COL.flr, w:2.4, dash:"6 4" }, SKUP = { c:PC.COL.ink, w:1.8, dash:"7 5" }, SKIN = { c:PC.COL.ink, w:2.6 };
function solidSketches(R, kind){
  const d = R.d, U = v => `${vs(v)} ${R.u}`, Un = v => `${vs(v)}\u00a0${R.u}`, nm = R.c.nm;
  const L = (a, b, t, o) => Object.assign({ a, b, t }, o || {}), ln = (a, b, o) => Object.assign({ a, b }, o || {});
  const right = PC.solidLabels(R, {});
  const sk = (lab, lines, arc, msg) => ({ o:{ lab, lines, arc:arc || null }, msg });
  let bad = [];
  if(R.solK === "box"){
    const labs = [L("A", "B", U(d.l)), L("B", "C", U(d.w)), L("C", "G", U(d.h))];
    const swapWH = d.w !== d.h ? [L("A", "B", U(d.l)), L("B", "C", U(d.h)), L("C", "G", U(d.w))] : null;
    const swapLH = d.l !== d.h ? [L("A", "B", U(d.h)), L("B", "C", U(d.w)), L("C", "G", U(d.l))] : null;
    const swapMsg = `That writes the lengths on the wrong edges: ${nm} is ${Un(d.h)} TALL, so ${Un(d.h)} goes on an upright edge (CG).`;
    if(kind === "boxD"){
      bad = [sk(labs, [ln("A", "F")], null, "That line is AF, across the front face. AG goes from A to the opposite corner G, through the middle of the box."),
        sk(labs, [ln("A", "C")], null, "That line is AC, across the floor. G is at the top, above C: AG climbs through the box."),
        sk(labs, [ln("A", "H")], null, "That line is AH, across the side face. AG goes from A to the opposite corner G, through the middle of the box.")];
      if(swapWH) bad[2] = sk(swapWH, [ln("A", "G")], null, swapMsg);
    } else {
      const lines = [ln("A", "G", SKIN), ln("A", "C", SKFL)];
      bad = [sk(labs, lines, { v:"G", p:"C", q:"A" }, "That angle is at G, between AG and the upright edge GC: measured from the vertical. The angle with the floor is at A, between AG and the floor line AC."),
        sk(labs, [ln("A", "G", SKIN)], { v:"A", p:"B", q:"G" }, "That's the angle between AG and the edge AB. The floor under AG is the diagonal AC (AG's shadow): the angle with the floor is between AG and AC.")];
      const sw = swapLH || swapWH; if(sw) bad.push(sk(sw, lines, { v:"A", p:"C", q:"G" }, swapMsg));
      else bad.push(sk(labs, [ln("A", "G", SKIN), ln("A", "D", SKFL)], { v:"A", p:"D", q:"G" }, "That's the angle between AG and the edge AD. The floor under AG is the diagonal AC: the angle with the floor is between AG and AC."));
    }
  } else if(R.solK === "pyr"){
    const sLab = L("A", "B", U(d.s)), diag = [L("A", "C", U(d.s), { at:.62 })], diagMsg = `That writes the width on the diagonal AC. The base is a square ${Un(d.s)} wide: that's its SIDE, AB.`;
    if(kind === "pyrH"){
      const tg = ln("V", "O", { dash:"7 5" });
      bad = [sk([sLab, L("V", "M", U(d.e), { at:.55 })], [tg, ln("V", "M", SKIN)], null, "That writes the sloping edge on VM, the slant height of the face (from the middle of BC). The EDGE VB runs to the corner B."),
        sk([L("V", "B", U(d.e), { at:.42 })].concat(diag), [tg, ln("A", "C", SKFL)], null, diagMsg),
        sk([sLab, L("V", "O", U(d.e), { in:true, at:.58 })], [ln("V", "O", SKUP), ln("V", "B")], null, "That gives the height and asks for the edge. The words give the sloping edge VB and ask for the height VO.")];
    } else {
      const hLab = L("V", "O", U(d.h), { in:true, at:.58 });
      if(kind === "pyrE") bad = [sk([sLab, hLab], [ln("V", "O", SKUP), ln("V", "M")], null, "That line is VM, the slant height of the face. The sloping EDGE VB goes on to the corner B."),
        sk([hLab].concat(diag), [ln("V", "O", SKUP), ln("V", "B"), ln("A", "C", SKFL)], null, diagMsg),
        sk([sLab, L("V", "B", U(d.h), { at:.42 })], [ln("V", "O", { dash:"7 5" })], null, "That gives the edge and asks for the height. The words give the height VO and ask for the edge VB.")];
      else if(kind === "pyrA") bad = [sk([sLab, hLab], [ln("V", "O", SKUP), ln("V", "A", SKIN), ln("O", "A", SKFL)], { v:"V", p:"O", q:"A" }, "That angle is at the top, between VA and the upright VO: measured from the vertical. The angle with the base is at A, between VA and OA (VA's shadow)."),
        sk([sLab, hLab], [ln("V", "O", SKUP), ln("V", "M", SKIN), ln("O", "M", SKFL)], { v:"M", p:"O", q:"V" }, "That's the angle of the FACE VBC, at M. The words ask for the angle of the sloping edge VA, at A."),
        sk([sLab, hLab], [ln("V", "O", SKUP), ln("V", "A", SKIN)], { v:"A", p:"B", q:"V" }, "That's the angle between VA and the edge AB. The base under VA is OA (its shadow): the angle with the base is between VA and OA.")];
      else bad = [sk([sLab, hLab], [ln("V", "O", SKUP), ln("V", "M", SKIN), ln("O", "M", SKFL)], { v:"V", p:"O", q:"M" }, "That angle is at the top, from the upright VO: measured from the vertical. The face slopes up from the base at M, between OM and VM."),
        sk([sLab, hLab], [ln("V", "O", SKUP), ln("V", "A", SKIN), ln("O", "A", SKFL)], { v:"A", p:"O", q:"V" }, "That's the angle of the sloping EDGE VA. A face is measured at right angles to its bottom edge BC: at M, between OM and VM."),
        sk([sLab, hLab], [ln("V", "O", SKUP), ln("V", "M", SKIN)], { v:"M", p:"B", q:"V" }, "That's the angle between VM and MB, along the bottom edge of the face. The slope is measured at right angles to BC: between OM and VM.")];
    }
  } else {
    const wLab = L("A", "B", U(d.w), { at:.24 }), hLab = L("M", "C", U(d.h), { in:true, at:.3 });
    if(kind === "tentD"){
      const labs = [wLab, hLab, L("B", "E", U(d.L))];
      bad = [sk(labs, [ln("M", "C", SKUP), ln("A", "E")], null, "That line is AE, across the floor. F is the far end of the ridge, at the top: AF climbs across the roof."),
        sk(labs, [ln("M", "C", SKUP), ln("A", "C")], null, "That line is AC, the sloping edge at the front. AF goes on along the roof to the far end of the ridge, F."),
        d.h !== d.L ? sk([wLab, L("M", "C", U(d.L), { in:true, at:.3 }), L("B", "E", U(d.h))], [ln("M", "C", SKUP), ln("A", "F")], null, `That swaps the height and the length: ${nm} is ${Un(d.h)} tall (MC) and ${Un(d.L)} long (BE).`)
          : sk(labs, [ln("M", "C", SKUP), ln("A", "D")], null, "That line is AD, along the floor's edge. F is the far end of the ridge, at the top: AF climbs across the roof.")];
    } else {
      bad = [sk([wLab, hLab], [ln("M", "C", SKUP), ln("A", "M", SKFL)], { v:"C", p:"M", q:"A" }, "That angle is at the top, between the roof and the upright MC: measured from the vertical. The roof slopes up from the floor at A, between AM and AC."),
        sk([wLab, hLab], [ln("M", "C", SKUP)], { v:"A", p:"D", q:"C" }, "That's the angle between AC and AD, the floor's edge running back. The slope is measured straight across the front: between AM and AC."),
        sk([L("A", "M", U(d.w), { at:.5 }), hLab], [ln("M", "C", SKUP), ln("A", "M", SKFL)], { v:"A", p:"M", q:"C" }, `That writes the whole width on AM. ${cap(nm)} is ${Un(d.w)} wide across AB, so AM is only half of it.`)];
    }
  }
  const rightO = { lab:right.lab, lines:right.lines, arc:right.arc };
  return [{ o:rightO, ok:true }].concat(bad.slice(0, 3).map(b => Object.assign(b, { ok:false })));
}
/* the four as pictures: the right one first (they are shuffled when the item is made) */
function solidSkOpts(R, kind){
  return solidSketches(R, kind).map(x => ({ ok:x.ok, msg:x.msg || "", h:PC.solid({ R, view:"fr", lab:x.o.lab, lines:x.o.lines, arc:x.o.arc, W:300, H:205, fs:14, pad:26, aria:"A sketch" }) }));
}
function towerSkOpts(R, ask){
  const d = R.d, walk = R.kind === "walk", view = PC.towerView(R), P1 = R.P1[0], P2 = R.P2[0];
  const pic = o => PC.tower(Object.assign({ R, ask, W:300, H:205, fs:13, east:true, view }, o));
  const out = [{ ok:true, h:pic({}) }];
  out.push({ ok:false, h:pic({ mirror:true }), msg:walk ? "That walk goes west: the words say due east. Use the arrows N and E." : `That puts ${P2} on the ${d.dir > 0 ? "west" : "east"} side of the foot: the words say due ${d.dir > 0 ? "east" : "west"}. Use the arrows N and E.` });
  out.push({ ok:false, h:pic({ top:true }), msg:"Those angles are drawn at the top of the tower, from the vertical. An angle of elevation is at the person, up from the flat ground." });
  if(walk) out.push({ ok:false, h:pic({ swap:true }), msg:`That swaps the distances: ${P1} starts ${vs(d.d1)} m from the foot and then walks ${vs(d.d2)} m.` });
  else out.push({ ok:false, h:pic({ swap:true }), msg:`That gives each person the other's angle: ${P1} sees the top at ${d.a1}° and ${P2} at ${d.a2}°.` });
  return out;
}
const sketchOf = opts => ({ opts:shuffle(opts), first:null, done:false, tries:0, bad:[], msg:"",
  ask:"First, sketch it: which sketch matches the words? Click it." });
/* ---------- towers on flat ground: two observers, or a walk ---------- */
function genTower(o){
  const set = useSet(IB, ibSet(4, { dp:o.dp || 1, ar:o.ar || "deg", p4:o.kind }));
  for(let t = 0; t < 300; t++){ const q = IB.makeQ(4, set); if(q && q.kind === o.kind && IB.okQ(q).ok){ const R = IB.derive(q); if(o.test && !o.test(R)) continue; return { q, R, set }; } }
  return null;
}
function tdTower(level, o){
  const L = LVI_[level], dp = o.dp || 1, ar = o.ar || "deg", ask = o.ask;
  const kind = ask === "beta" || ask === "bearW" ? "walk" : ask === "h" ? pick(["se", "walk"]) : "se";
  const g = genTower({ kind, dp, ar, test:R => ask === "beta" ? !(ar === "min" ? edgyMin(R.beta) : edgy(R.beta, 0)) : ask === "h" ? !edgy(R.h, dp) : true }); if(!g) return null;
  const R = g.R, d = R.d, c = R.c, P1 = R.P1[0], P2 = R.P2[0], he = R.P1[1];
  const head = `${P1} stands ${vs(d.d1)} m due south of the foot of ${c.nm} and sees the top at an angle of elevation of ${d.a1}°.`;
  const sees2 = kind === "se" ? ` ${P2} stands due ${d.dir > 0 ? "east" : "west"} of the foot and sees the top at an angle of elevation of ${d.a2}°.` : "";
  const walk = kind === "walk" ? ` ${cap(he)} then walks ${vs(d.d2)} m due east.` : "";
  const hW = `h = ${vs(d.d1)} × tan ${d.a1}° ≈ ${fx(R.h, 2)} m`;
  const mod = stop => L >= 2 && L <= 2 ? { eng:"itb", mq:g.q, R, set:Object.assign({}, g.set, { pred:false }), stop, maskV:["ans", "c", "c1", "c2", "c3", "c4", "h", "bf", "ab", "be", "br"], view:"Towers: two right triangles and a plan", ctx:c.id + kind }
    : L <= 1 ? { eng:"itb", mq:g.q, R, set:Object.assign({}, g.set, { pred:false }), stop, maskV:["ans", "c", "c1", "h"], view:"Towers: the first right triangle", ctx:c.id + kind }
    : { ctx:c.id + kind, sk:sketchOf(towerSkOpts(R, ask)), pic:PC.tower({ R, ask, east:true }) };
  if(ask === "h") return ONE(Object.assign({ cat:"td-tower", q:`${head} How tall is ${c.the}? Give your answer ${dpWords(dp)}.`, ans:rd(R.h, dp), dp, unit:"m", pre:"height ≈",
    slips:[{ x:d.d1 / tanD(d.a1), msg:`You divided. The height is opposite the ${d.a1}° angle and ${vs(d.d1)} m is adjacent: tan ${d.a1}° = h ÷ ${vs(d.d1)}, so multiply.` },
      { x:d.d1 * tanD(90 - d.a1), msg:"That uses the angle from the vertical. The angle of elevation is measured from the ground." }],
    nudges:[{ x:d.d1 * Math.tan(d.a1 / R2D), msg:RADMSG }], why:() => `The tower stands straight up, so the right angle is at its foot: ${hW}.` }, mod("model")));
  if(ask === "ab") return ONE(Object.assign({ cat:"td-tower", q:`${head}${sees2} How far apart are ${P1} and ${P2}? Give your answer ${dpWords(dp)}.`, ans:rd(R.AB, dp), dp, unit:"m", pre:"distance ≈",
    slips:[{ x:d.d1 + R.BF, msg:`${P1} is south of the foot and ${P2} is ${d.dir > 0 ? "east" : "west"}: the right angle is at the foot, so use Pythagoras, not the sum.` },
      { x:R.BF, msg:`That's how far ${P2} is from the foot. Now the triangle on the ground: its right angle is at the foot.` }, { x:R.h, msg:"That's the height of the tower: the first triangle. Keep going." }],
    nudges:[{ x:Math.hypot(d.d1, rd(R.h, 1) / tanD(d.a2)), msg:EARLYMSG("the height") }],
    why:() => `First the height, from ${P1}: ${hW}. From ${P2}: the distance to the foot is h ÷ tan ${d.a2}° ≈ ${fx(R.BF, 2)} m. On the ground, south and ${d.dir > 0 ? "east" : "west"} meet at a right angle at the foot: AB = √(${vs(d.d1)}² + ${fx(R.BF, 2)}²) ≈ ${fx(R.AB, dp)} m.` }, mod("ground")));
  if(ask === "beta"){
    const base = { cat:"td-tower", q:`${head}${walk} From there, what is the angle of elevation of the top? Give it ${ar === "min" ? "to the nearest minute" : "to the nearest degree"}.`,
      slips:[{ x:atanD(R.h / d.d2), msg:`That uses the walk (${vs(d.d2)} m). The new distance to the foot is the hypotenuse of the triangle on the ground: √(${vs(d.d1)}² + ${vs(d.d2)}²).` },
        { x:atanD(R.h / (d.d1 + d.d2)), msg:"South and then east meet at a right angle: the new distance is found with Pythagoras, not by adding." }, { x:90 - R.beta, msg:"That's the angle from the vertical. An angle of elevation is measured from the ground." }],
      nudges:[{ x:Math.atan(R.h / R.BF), msg:RADMSG }],
      why:() => `The height: ${hW}. On the ground the walk east is at right angles to the line south, so the new distance to the foot is √(${vs(d.d1)}² + ${vs(d.d2)}²) ≈ ${fx(R.BF, 2)} m. Then tan β = h ÷ ${fx(R.BF, 2)}, so β ≈ ${ar === "min" ? angS(nearestMin(R.beta)) : Math.round(R.beta) + "°"}.` };
    Object.assign(base, mod("triB"));
    if(ar === "min") return DMS(Object.assign(base, { v:R.beta, pre:"angle ≈" }));
    return ONE(Object.assign(base, { ans:Math.round(R.beta), dp:0, unit:"°", pre:"angle ≈" }));
  }
  /* the bearing: of P2 from P1, or of the tower from where P1 walked to */
  const bear = Math.round(R.bear), phi = kind === "se" ? R.phi : R.psi;
  const q = kind === "se" ? `${head}${sees2} What is the bearing of ${P2} from ${P1}, to the nearest degree?` : `${head}${walk} What is the bearing of the tower from where ${he} is now, to the nearest degree?`;
  const why = kind === "se" ? `First the height (${hW}), then ${P2}'s distance from the foot, h ÷ tan ${d.a2}° ≈ ${fx(R.BF, 2)} m. From ${P1}, north points at the foot, and ${P2} is ${d.dir > 0 ? "east" : "west"} of it: tan φ = ${fx(R.BF, 2)} ÷ ${vs(d.d1)}, φ ≈ ${fx(R.phi, 1)}°, so the bearing is ${d.dir > 0 ? `${tb(bear)} (φ clockwise from north)` : `360° − φ ≈ ${tb(bear)}`}.`
    : `${cap(he)} is ${vs(d.d1)} m south and ${vs(d.d2)} m east of the foot, so the tower is north and west of ${R.P1[2]}: tan φ = ${vs(d.d2)} ÷ ${vs(d.d1)}, φ ≈ ${fx(R.psi, 1)}° west of north. The bearing is 360° − φ ≈ ${tb(bear)}.`;
  const slips = [{ x:90 - phi, msg:"That's the angle from east or west. A true bearing is measured clockwise from north." }];
  if(kind === "se" && d.dir > 0) slips.push({ x:360 - phi, msg:`${P2} is east of the foot: turn clockwise from north, φ, not 360° − φ.` });
  if(kind === "se" && d.dir < 0) slips.push({ x:phi, msg:`${P2} is west of the foot: turning clockwise from north to the west takes 360° − φ.` });
  if(kind === "walk") slips.push({ x:phi, msg:"The tower is to the north-west: clockwise from north that's 360° − φ." }, { x:180 - phi, msg:"Stand where you are and face north: the tower is ahead and to the left." });
  return ONE(Object.assign({ cat:"td-tower", q, ans:bear, dp:0, unit:"°", pre:"bearing ≈", slips, nudges:[], why:() => why }, mod("bear")));
}
/* ---------- spot the mistake ---------- */
function tdMis(level){
  const kind = pick(["boxD", "boxA", "pyrE", "pyrH", "tentD", "pyrA"]), g = genT({ kind, dp:1 }); if(!g) return null;
  const R = g.R, d = R.d, who = pick(NAMESP), u = R.u ? "\u00a0" + R.u : "", ang = /A$/.test(kind);
  let work, right, wrong;
  const W = { short:"Stopped after the first triangle", add:"Added the lengths, not their squares", half:"Used half the side, not half the diagonal", edge:"Used an edge, not the line on the floor",
    vert:"Measured θ from the vertical, not the floor", early:"Rounded the first length too early", face:"Used a face's slant height, not the edge", whole:"Used the whole width, not half of it" };
  if(kind === "boxD"){ right = pick(["short", "add"]); work = right === "short" ? `AC² = ${sq(d.l)} + ${sq(d.w)} = ${ex(R.AC2)}, so AG = √${ex(R.AC2)} ≈ ${fx(R.AC, 1)}${u}` : `AG = ${vs(d.l)} + ${vs(d.w)} + ${vs(d.h)} = ${vs(d.l + d.w + d.h)}${u}`; wrong = ["edge", "vert", "half"]; }
  else if(kind === "boxA"){ right = pick(["edge", "vert"]); const v = right === "edge" ? atanD(d.h / d.l) : 90 - R.th; work = right === "edge" ? `tan θ = ${vs(d.h)} ÷ ${vs(d.l)}, so θ ≈ ${fx(v, 1)}°` : `AC² = ${ex(R.AC2)}; tan θ = √${ex(R.AC2)} ÷ ${vs(d.h)}, so θ ≈ ${fx(v, 1)}°`; wrong = ["short", "add", "half"]; }
  else if(kind === "pyrE"){ right = "face"; work = `VM² = ${sq(d.h)} + ${sq(d.s / 2)} = ${ex(R.VM2)}, so the edge VB = √${ex(R.VM2)} ≈ ${fx(R.VM, 1)}${u}`; wrong = ["half", "add", "edge"]; }
  else if(kind === "pyrH"){ right = "half"; work = `VO² = ${sq(d.e)} − ${sq(d.s / 2)} = ${ex(d.e * d.e - d.s * d.s / 4)}, so VO ≈ ${fx(Math.sqrt(d.e * d.e - d.s * d.s / 4), 1)}${u}`; wrong = ["face", "short", "vert"]; }
  else if(kind === "tentD"){ right = "short"; work = `AC² = ${sq(d.w / 2)} + ${sq(d.h)} = ${ex(R.AC2)}, so AF = √${ex(R.AC2)} ≈ ${fx(R.AC, 1)}${u}`; wrong = ["whole", "add", "edge"]; }
  else { right = "edge"; work = `tan θ = ${vs(d.h)} ÷ ${vs(d.s / 2)}, so θ ≈ ${fx(atanD(d.h / (d.s / 2)), 1)}°`; wrong = ["vert", "face", "short"]; }
  const opts = [W[right]].concat(wrong.map(k => W[k]));
  const lab = PC.solidLabels(R);
  /* the explanation names what went wrong, then gives the one line that puts it right (the full working is in the model) */
  const deg = x => `${fx(x, 1)}°, so θ ≈ ${Math.round(x)}°`;
  const FIX = {
    boxD:() => right === "short" ? `AC is only the diagonal of the floor. AG is the hypotenuse of triangle ACG, standing up on AC: AG² = AC² + CG² = ${ex(R.AC2)} + ${sq(d.h)} = ${ex(R.AG2)}, so AG ≈ ${fx(R.AG, 1)}${u}.`
      : `Pythagoras adds the squares: AG² = ${sq(d.l)} + ${sq(d.w)} + ${sq(d.h)} = ${ex(R.AG2)}, so AG ≈ ${fx(R.AG, 1)}${u}.`,
    boxA:() => right === "edge" ? `θ is measured to the line on the floor under AG, which is AC, not the edge AB: tan θ = ${vs(d.h)} ÷ √${ex(R.AC2)} ≈ ${deg(R.th)}.`
      : `√${ex(R.AC2)} ÷ ${vs(d.h)} is the tangent of the angle at G, with the vertical. At A: tan θ = ${vs(d.h)} ÷ √${ex(R.AC2)} ≈ ${deg(R.th)}.`,
    pyrE:() => `VM goes up the middle of a face: it is the slant height. The edge VB is the hypotenuse of triangle VMB: VB² = VM² + MB² = ${ex(R.VM2)} + ${sq(d.s / 2)} = ${ex(R.VB2)}, so VB ≈ ${fx(R.VB, 1)}${u}.`,
    pyrH:() => `B is a corner, so OB is half the DIAGONAL: OB² = ${sq(d.s / 2)} + ${sq(d.s / 2)} = ${ex(R.OA2)}. Then VO² = ${sq(d.e)} − ${ex(R.OA2)} = ${ex(R.VO2)}, so VO ≈ ${fx(R.VO, 1)}${u}.`,
    tentD:() => `AC only gets up the front of the tent. AF is the hypotenuse of triangle ACF, along the roof: AF² = AC² + CF² = ${ex(R.AC2)} + ${sq(d.L)} = ${ex(R.AF2)}, so AF ≈ ${fx(R.AF, 1)}${u}.`,
    pyrA:() => `VA meets the base at A, so θ is in triangle VOA, with OA, half the diagonal (OA² = ${ex(R.OA2)}), not OM: tan θ = ${vs(d.h)} ÷ √${ex(R.OA2)} ≈ ${deg(R.thE)}.`
  };
  const why = () => FIX[kind]();
  const what = { boxD:"the length AG, corner to corner", boxA:"the angle θ that AG makes with the floor", pyrE:"the sloping edge VB", pyrH:"the height VO", tentD:"the length AF across the roof", pyrA:"the angle θ that the edge VA makes with the base" }[kind];
  return MC(Object.assign({ cat:"td-mis", q:`${who} found ${what} of ${R.c.the} in the picture. ${who}'s working:<span class="wk">${work}</span>What went wrong?`,
    solidO:{ R, view:"fr", lab:lab.lab, lines:lab.lines, arc:lab.arc }, opts, two:true, why }, level === "medium" ? modelTD(g, level, ang ? "lift" : "up") : { ctx:R.c.id + kind }));
}
