/* =====================================================================
   QUESTIONS — the figures come from the teaching tool's own makers, or
   are built in the same format, with a chain of reasoning: each link has
   a value, a reason and the angles it uses. So the question, the answer,
   the working and the model can't disagree.

   An item: { cat, mq (the tool's question, or null), R (its figure and
   chain), stop (the last model step before checking), start (the step it
   opens on), maskV (values hidden until checked), scn (changes to the
   picture until then), scn2 (and after), only (the model's only steps), q, pic, steps:[one] }. A step is
     chain  a value and a reason for every row (the usual question); cant:
            it can also be answered "x can't be found",
     mc     a choice (words, lines of working, or angles to click),
     name   an angle's name to write with three letters,
     cf     several things to sort, a button for each row.
   ===================================================================== */
const stepOf = (cat, t, extra) => Object.assign({ t, cat, vals:[], first:null, last:false, marks:null, nudges:0, nudgeText:null, fixText:null, skipped:false, sel:null }, extra);
function itemOf(o, step){
  return { cat:o.cat, eng:o.mq ? "ach" : null, mq:o.mq || null, R:o.R || null, stop:o.stop, start:o.start || null, maskV:o.maskV || null, scn:o.scn || null, q:NB(o.q), pic:o.pic || "", steps:[step],
    view:o.view || "", key:o.key || "", same:!!o.same, after:!!o.after, tapG:o.tapG || null, stepT:o.stepT || null, aux:!!o.aux, sideBy:!!o.sideBy, only:o.only || null, scn2:o.scn2 || null, paper:o.paper || null };
}
const LVN = { sweet:0, mild:1, medium:2, spicy:3 };
const lvAt = (level, a) => a[LVN[level]];
const early = level => LVN[level] <= 1;
/* a choice: the right one first, shuffled (keep: in the order given). lines: the choices are lines of someone's working */
function MC(o){
  const raw = o.opts.map((h, i) => ({ h, ok:o.right != null ? i === o.right : i === 0, why:(o.whys || [])[i] || null }));
  const opts = o.keep ? raw : shuffle(raw);
  const it = itemOf(o, stepOf(o.cat, "mc", { opts, why:o.why, lines:!!o.lines }));
  const longest = Math.max(...opts.map(x => String(x.h).replace(/<[^>]+>/g, "").length));
  it.mcRow = !!o.row && longest <= 24; it.mcTwo = !!o.two;
  return it;
}
/* several things to sort. labs: [key, words] for each button; rows: [words, right key] */
const SORTQ = (o, rows, labs) => itemOf(Object.assign({}, o), stepOf(o.cat, "cf", { rows:(o.keep ? rows : shuffle(rows)).map(([h, a]) => ({ h, a })), labs, picks:{}, what:o.what || "row", nudge:o.nudge || "", why:o.why }));
/* a name to write: fig: the figure (its points), nm: the shaded angle's own name */
const NAMEIT = o => itemOf(o, stepOf(o.cat, "name", { fig:o.fig, nm:o.nm, one:o.one, val:"", why:o.why }));

/* ---------------- the reasons ---------------- */
const A_RS = Object.assign({}, AC.RS, {
  comp:{ t:"complementary angles add to 90°", full:"Complementary angles add to 90°.", w:() => "complementary angles" },
  supp:{ t:"supplementary angles add to 180°", full:"Supplementary angles add to 180°.", w:() => "supplementary angles" }
});
/* the wrong reasons to offer for each one */
const QCONF = Object.assign({}, AC.CONF, { comp:["supp", "point", "vert"], supp:["comp", "point", "vert"] });
/* as it reads on a button: a reason about parallel lines says so */
const PARR = { alt:1, corr:1, coint:1 };
const RSN = k => A_RS[k] ? A_RS[k].t + (PARR[k] ? ", parallel lines" : "") : k;
const RSS = k => A_RS[k] ? A_RS[k].t : k;
/* what each reason is for: said when it is chosen and doesn't fit */
const USEIT = {
  right:"it is for angles that make up a right angle",
  line:"it is for angles side by side along a straight line",
  point:"it is for all the angles round one point",
  vert:"it is for two angles opposite each other where two straight lines cross",
  alt:"it is for two angles between parallel lines, on opposite sides of the transversal",
  corr:"it is for two angles in the same position where a transversal crosses parallel lines",
  coint:"it is for two angles between parallel lines, on the same side of the transversal",
  adj:"it is for two angles side by side that make one bigger angle",
  comp:"complementary angles make a right angle",
  supp:"supplementary angles make a straight line"
};
/* the reasons fall into these groups in the results */
const RCAT = { right:"ag-right", line:"ag-line", point:"ag-point", vert:"ag-vert", alt:"ag-alt", corr:"ag-corr", coint:"ag-coint", adj:"ag-oth", comp:"ag-oth", supp:"ag-oth" };
const rcat = k => RCAT[k] || "ag-oth";
const NOPT = { sweet:2, mild:3, medium:4, spicy:4 };
/* the choices for one step: the right one, and wrong ones that aren't also right (avoid) */
/* noPar: there are no parallel lines in the figure, so a reason about them isn't worth offering */
function reasonOpts(rk, avoid, level, noPar){
  const bad = avoid || [], no = bad.concat(noPar ? Object.keys(PARR) : []), ok = k => k !== rk && !no.includes(k) && A_RS[k];
  const near = QCONF[rk].filter(ok), rest = shuffle(["line", "vert", "point", "right"]).filter(k => ok(k) && !near.includes(k)).concat(["adj", "alt", "corr"].filter(k => k !== rk && !bad.includes(k) && !near.includes(k)));
  return shuffle([rk].concat(level === "sweet" ? shuffle(near.slice(0, 2)) : near, rest).slice(0, NOPT[level]));
}

/* ---------------- words ---------------- */
/* a pronumeral in a sentence is italic */
const itX = s => String(s).replace(/(^|[^A-Za-z&;#<\/"=-])([xyz])(?![A-Za-z;>"=])/g, '$1<i class="mv">$2</i>').replace(/(\d)([xyz])(?![A-Za-z])/g, '$1<i class="mv">$2</i>');
const wq = s => NB(itX(s));
/* the working, one line for each step, the reason in brackets */
const solHTML = L => `<div class="sol">${L.map(h => `<div class="solL">${h}</div>`).join("")}</div>`;
const WHYQ = t => ` <span class="why">(${t})</span>`;
/* a line of working: name = expression = value (reason) */
const LINE = (name, expr, val, why) => `${AC.NAMEH(name)} = ${expr ? expr.replace(/(\d+(?:\.\d+)?)°/g, (m, d) => AC.DG(+d)) + " = " : ""}${AC.DG(val)}${why ? WHYQ(why) : ""}`;
const PARAB = "AB ∥ CD";
const cl = k => k === "corr" || k === "alt" || k === "coint";
/* the working of one of the tool's chains */
function linesOf(R){
  if(R.eqn){ const c = R.chain[0], E0 = R.eqn; return [`${AC.ALG(E0.eq)}${WHYQ(AC.reasonText(c.r, c.p))}`].concat(E0.steps.map(s => AC.ALG(s.h))); }
  const L = []; R.chain.forEach(c => { if(c.pre) L.push(c.pre.replace(/(^|[^A-Za-z])x(?![A-Za-z])/g, (m, a) => a + AC.LV("x"))); L.push(AC.chainLine(c)); }); return L;
}

/* ---------------- slips: a wrong angle that comes from a known mistake ----------------
   u: the angles the step uses; v: the answer */
const EQUALS = { vert:"Vertically opposite angles are equal: they don’t add to 180°.", alt:"Alternate angles on parallel lines are equal: they don’t add to 180°.", corr:"Corresponding angles on parallel lines are equal: they don’t add to 180°." };
function slipsFor(r, u, v){
  const out = [], add = (x, msg) => { if(x != null && isFinite(x) && x > 0 && Math.abs(x - v) > .03) out.push({ x, msg }); }, s = u.reduce((a, b) => a + b, 0), one = u.length === 1;
  if(EQUALS[r]){ add(180 - u[0], EQUALS[r]); add(90 - u[0], `${cap(EQUALS[r].split(":")[0])}.`); add(360 - u[0], `${cap(EQUALS[r].split(":")[0])}.`); }
  if(r === "coint"){ add(u[0], "Co-interior angles aren’t equal: on parallel lines they add to 180°."); add(90 - u[0], "Co-interior angles on parallel lines add to 180°, not 90°."); add(360 - u[0], "Co-interior angles on parallel lines add to 180°, not 360°."); }
  if(r === "line"){ if(one) add(u[0], "Angles side by side on a straight line aren’t equal unless both are 90°: they add to 180°."); add(360 - s, "360° is a full turn. Angles on a straight line add to 180°."); add(90 - s, "90° is a right angle. Angles on a straight line add to 180°."); }
  if(r === "right"){ add(180 - s, "180° is a straight line. These angles make a right angle, so they add to 90°."); if(one) add(u[0], "The two angles aren’t equal unless both are 45°: they add to 90°."); add(360 - s, "These angles make a right angle, so they add to 90°."); }
  if(r === "point"){ add(180 - s, "180° is only half a turn. Angles at a point add to 360°."); add(90 - s, "Angles at a point add to 360°."); if(one) add(u[0], "Angles at a point add to 360°."); }
  if(r === "adj" && u.length === 2){ add(Math.abs(u[0] - u[1]), "Put the two angles together: add them."); add(180 - s, "This angle is made of the other two, so add them."); add(360 - s, "This angle is made of the other two, so add them."); u.forEach(x => add(x, "That is only one part. This angle is made of two: add them.")); }
  if(["line", "right", "point"].includes(r) && !one){ const T = { line:180, right:90, point:360 }[r]; add(s, `That is the total of the angles you know. Take it away from ${T}°.`); u.forEach(x => add(T - x, `Take away all of the angles you know from ${T}°, not just one of them.`)); }
  if(r === "comp"){ add(180 - u[0], "That is the supplement. Complementary angles add to 90°."); add(u[0], "Complementary angles add to 90°: they aren’t equal unless both are 45°."); }
  if(r === "supp"){ add(90 - u[0], "That is the complement. Supplementary angles add to 180°."); add(u[0], "Supplementary angles add to 180°: they aren’t equal unless both are 90°."); add(360 - u[0], "Supplementary angles add to 180°, not 360°."); }
  return out;
}
/* ---------- a question to think about at each step ----------
   The model says it before checking; it is also the hint for a value that is wrong and isn't a known slip. */
const PARQ = p => `${p && p.par || "The lines are parallel"}, and another line crosses both. Where are the two angles? Between the lines, or not? The same side of the transversal, or opposite sides?`;
const HINTS = {
  vert:() => "Two straight lines cross here. Which angle is exactly opposite this one?",
  line:() => "Which angles sit side by side along a straight line, and what do they add to?",
  right:() => "Look at the right angle. Which angles make it up, and what do they add to?",
  point:() => "Turn through all of the angles round the point. How many degrees is that?",
  alt:PARQ, corr:PARQ, coint:PARQ,
  adj:() => "This angle is made of two smaller ones. Do you know them both?",
  comp:() => "What do two complementary angles add to?", supp:() => "What do two supplementary angles add to?"
};
const hintFor = c => HINTS[c.r] ? HINTS[c.r](c.p) : "What do you know now?";

/* ---------------- a value and a reason for every step ----------------
   o.rows: [{ key, name ("x", "∠BOD"), ans, unit, r, p, used:[angles], avoid, slips, hint, pre, st, eq… }]; o.why: the working (lines)
   o.cant: { no:true (it can't be found), why } = the second way to answer */
function CH(o){
  const level = o.level;
  const rows = o.rows.map(r => {
    if(r.eq) return Object.assign({ opts:reasonOpts(r.r, r.avoid, level, o.noPar) }, r);
    return { key:r.key || r.name, name:r.name, unit:r.unit == null ? "°" : r.unit, ans:r.ans, dp:null, r:r.r || null, p:r.p, st:!!r.st, pre:r.pre || "", hint:r.hint || (r.r ? hintFor(r) : ""),
      opts:r.r ? reasonOpts(r.r, r.avoid, level, o.noPar) : null, slips:(r.slips || []).concat(r.r && r.used ? slipsFor(r.r, r.used, r.ans) : []).filter(s => s.x > 0 && Math.abs(s.x - r.ans) > .03) };
  });
  const nR = rows.filter(r => !r.eq).length;
  const it = itemOf(Object.assign({ same:!!o.mq }, o, { q:o.q + (o.tail != null ? o.tail : nR > 1 ? " Work one step at a time, with a reason for each." : " Give the reason too.") }),
    stepOf(o.cat, "chain", { rows, vals:rows.map(() => ""), rsel:rows.map(() => null), esel:rows.map(() => null), emarks:null, efirst:null, vmarks:null, rmarks:null, rfirst:null, level, cant:o.cant || null, cantOn:false, why:() => solHTML(o.why()) }));
  it.lines = o.why; return it;
}
/* one of the tool's chains (tab 6), as a question. o: { cat, mq, R, level, q0 (words in front), aux } */
function CHAINQ(o){
  const R = o.R, ang = R.fig.ang, val = k => ang[k] ? ang[k].val : null, maskV = {};
  Object.keys(ang).forEach(k => { const A = ang[k]; if(A.show !== "given") maskV[k] = A.show === "x" ? A.name : "?"; });
  const rows = R.chain.map(c => {
    const u = c.uses.map(val), sl = [];
    /* two equal angles beside a known one: half of what is left */
    if(c.also){ sl.push({ x:180 - u[0], msg:"That is both of the equal angles together. Share it between the two." }, { x:u[0], msg:"The two angles marked x are equal to each other, not to the angle you know." }, { x:(360 - u[0]) / 2, msg:"Angles on a straight line add to 180°." }, { x:u[0] / 2, msg:"Take the angle you know away from 180° first. Then share what is left." }); }
    return { key:c.k, name:c.name, ans:c.val, r:c.r, p:c.p, used:c.also ? null : u, avoid:c.avoid, slips:sl, pre:c.pre && !c.also ? wq(c.pre) : "" };
  });
  const last = R.chain.length - 1;
  const it = CH({ cat:o.cat, level:o.level, noPar:!R.chain.some(c => cl(c.r)), mq:o.mq, R, rows, maskV, start:"given", stop:"s" + last, view:o.view || "Reason it out", key:o.key || R.fam, aux:o.aux, scn:o.scn,
    q:(o.q0 || "") + wq(`${R.words} ${R.ask}`), tail:o.tail, pic:ePic(o.mq, R, "given", { maskV, aux:o.aux, H:o.H || 285, scn:o.scn }), why:() => linesOf(R) });
  it.chainR = R;
  return it;
}
/* a figure of our own in the tool's tab 6 format */
function own6(fig, chain, o, q){
  const mq = Object.assign({ tab:6, fam:"own", m:false, rot:0 }, q || {});
  const f = Object.assign({ par:[], tick:[], ra:[], ang:{}, lab:Object.keys(fig.pts) }, fig); AC.pose(f, mq);
  const R = Object.assign({ tab:6, fam:"own", fig:f, chain, words:"", ask:"Find x.", find:["x"] }, o || {});
  return { mq, R };
}
/* ---------- angles to click: the same on the card and on the board ----------
   tapG(E): [{ V, a0, t, r, n (the number in a badge, if the tool hasn't drawn one) }] */
const dS = a => [Math.cos(a * Math.PI / 180), -Math.sin(a * Math.PI / 180)];
function secPath(V, a0, t, r){ const p = dS(a0), q = dS(a0 + t), f = v => v.toFixed(1); return `M${f(V[0])} ${f(V[1])}L${f(V[0] + p[0] * r)} ${f(V[1] + p[1] * r)}A${f(r)} ${f(r)} 0 ${t > 180 ? 1 : 0} 0 ${f(V[0] + q[0] * r)} ${f(V[1] + q[1] * r)}Z`; }
function tapSVG(L, sel, u){
  return L.map((s, i) => [s, i]).sort((a, b) => b[0].t - a[0].t).map(([s, i]) => {
    const m = dS(s.a0 + s.t / 2), d = s.bd || s.r * .62, b = [s.V[0] + m[0] * d, s.V[1] + m[1] * d], rr = u * .74;
    return `<g class="tapSec${sel === i ? " on" : ""}" data-tap="${i}"><path class="hit" d="${secPath(s.V, s.a0, s.t, s.hr || s.r * 1.35)}"/><path class="see" d="${secPath(s.V, s.a0, s.t, s.r)}"/>${s.n ? `<circle class="bd" cx="${b[0].toFixed(1)}" cy="${b[1].toFixed(1)}" r="${rr.toFixed(1)}"/><text class="bdT" x="${b[0].toFixed(1)}" y="${(b[1] + rr * .4).toFixed(1)}" font-size="${(rr * 1.2).toFixed(1)}" text-anchor="middle">${s.n}</text>` : ""}</g>`; }).join("");
}
/* the four angles at each crossing of the tool's tab 4 or 5 figure, in order round P then round Q */
const SECS = ["UR", "UL", "LL", "LR"];
function eightOf(E0){ const L = E0.G.lv, R = E0.S.R, u = E0.G.u, r = Math.min(u * 3.1, E0.dist(L.P, L.Q) * .42), out = [];
  [["p", L.P, R.hA], ["q", L.Q, R.hC]].forEach(([k, V, h]) => SECS.forEach(s => { const [a0, t] = E0.secOf(s, h, R.T); out.push({ k:k + s, V, a0, t, r }); })); return out; }
