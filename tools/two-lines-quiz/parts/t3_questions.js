
/* =====================================================================
   THE QUESTIONS
   Equation pairs come from the tool's own maker (makeQ1 + okQ2), so the
   board can always draw them, with a filter for the level; a few are built
   here (find k, the same line, no solution by substitution). Every item is
   one question and one answer.
   ===================================================================== */
let USED = new Set();
const LVI = { sweet:0, mild:1, medium:2, spicy:3 };
const ANS = { sweet:"pos", mild:"pos", medium:"neg", spicy:"frac" };
function fresh(make, keyOf){
  for(let t = 0; t < 500; t++){ const x = make(); if(x == null) continue; const k = keyOf(x); if(USED.has(k)) continue; USED.add(k); return x; }
  for(let t = 0; t < 80; t++){ const x = make(); if(x != null) return x; }
  return null;
}
const pairKey = q => (q.tab || 0) + ":" + eq2T(q.e1) + "|" + eq2T(q.e2);
/* the largest number written in a pair of equations */
const bigOf = q => Math.max(...[q.e1, q.e2].flatMap(e => e.L.concat(e.R)).map(t => Math.abs(qv(t.c))));
const coefMax = q => Math.max(...[q.e1, q.e2].flatMap(e => e.L.concat(e.R)).filter(t => t.v !== "n").map(t => Math.abs(qv(t.c))));
/* a question from the tool's maker: tab, kind, answers (pos | neg | frac), and a filter */
function toolQ(tab, kind, ans, ok){
  return fresh(() => {
    S.set.ans = ans;
    const k = Array.isArray(kind) ? pick(kind) : kind;
    const q = makeQ1(tab, k);
    if(!q || !okQ2(q)) return null;
    if(ok && !ok(q)) return null;
    const R = derive(q);
    if(!R) return null;
    q._R = R;
    return q;
  }, pairKey);
}
/* Sweet and Mild keep the numbers friendly */
const tameQ = lv => q => lv === "sweet" ? coefMax(q) <= 5 && bigOf(q) <= 30 : lv === "mild" ? coefMax(q) <= 6 && bigOf(q) <= 45 : bigOf(q) <= 70;
const negAns = q => q.X && (qv(q.X) < 0 || qv(q.Y) < 0);
const fracAns = q => q.X && (q.X.d > 1 || q.Y.d > 1);

/* ---- one question = one item ---- */
function item(o){
  let base = 0;
  (o.fields || []).forEach(f => { if(f.slips) f.slips = f.slips.filter(x => x.v && !qeq(x.v, f.ans)); f.base = base; base += 1; if(f.t === "cp") f.plane = o.plane; });
  const s = { t:o.mc ? "mc" : "fields", fields:o.fields || [], opts:o.mc || null, cat:o.cat, why:o.why,
    vals:[], first:null, last:false, marks:null, nudges:0, nudgeText:null, sel:null, fixText:null, skipped:false };
  const it = Object.assign({ settled:false, correct:false, mStep:1, seen:false, lines:[], modelOpen:false, modelUsed:false, mq:null, view:null }, o, { steps:[s] });
  if(o.whyIt) s.why = () => o.whyIt(it);
  return it;
}
const why = h => () => h;
/* the model for a question, where it stops before the answer is checked, and which view it opens on */
function withModel(it, mq, stop, view, o){
  if(!mq) return it;
  if(!mq._R) mq._R = derive(mq);
  if(!mq._R) return it;
  o = o || {};
  const lock = o.lock != null ? o.lock : (mq.tab === 3 || (mq.tab === 4 && !mq.rec) || mq.tab === 5);
  return Object.assign(it, { mq, R:mq._R, stop:stop || "last", view:view || (lock ? "work" : "graph"), lockGraph:lock, example:!!o.example });
}
function mcOf(right, wrongs, n){
  const seen = new Set([right]), opts = [{ h:right, ok:true }];
  wrongs.forEach(w => { if(w && opts.length < (n || 4) && !seen.has(w)){ seen.add(w); opts.push({ h:w, ok:false }); } });
  return shuffle(opts);
}
const mcFixed = opts => opts.map(([h, ok]) => ({ h, ok:!!ok }));
const num = (ans, o) => Object.assign({ t:"num", ans, slips:[] }, o || {});
const yn = ans => ({ t:"yn", ans });
const PT_LINE = (lx, ly) => `<span class="ptIn">${lx || LV("x")} = @F0@</span><span class="ptIn">${ly || LV("y")} = @F1@</span>`;
/* a pair to find: x = □, y = □, with the usual slips named */
function ptItem(o){
  return item(Object.assign({ lines:[PT_LINE(o.lx, o.ly)], fields:[num(o.X), num(o.Y)], pair:{ X:o.X, Y:o.Y, e1:o.e1, e2:o.e2, lx:o.lx, ly:o.ly } }, o));
}
/* the working that solves it, all at once, for the feedback */
function solOf(it){ if(!it.SR) it.SR = it.R || (it.sq ? derive(it.sq) : null); return it.SR ? solH(it.SR) : ""; }
function solH(R){
  const rows = R.WR.filter(r => !r.alt && r.t !== "story" && r.t !== "htab" && (r.pg || 0) === 0 && !(r.t === "note" && /meth/.test(r.cls || "")));
  return `<div class="wg solWg">${rows.map(r => rowHTML(Object.assign({}, r, { s:0, dl:0 }))).join("")}</div>`;
}
const ansXY = (X, Y) => `${LV("x")} = ${numH(X)} and ${LV("y")} = ${numH(Y)}: the point ${ptH(X, Y)}.`;

/* ---------------- GRAPHICALLY (tabs 1 and 2) ---------------- */
const tryXOf = q => { const X = qv(q.X); return q.xs.find(x => x !== X && x >= 1 && x !== X + 1) ?? q.xs[1]; };
const P = (x, y) => ptH(Q(x), Q(y));
function t1Q(lv){ return toolQ(1, lv === "sweet" ? pick(["sum", "twox"]) : pick(["sum", "twox", "yform"]), "pos"); }
/* which pair makes ① true */
function gPairs(lv){
  const q = t1Q(lv); if(!q) return null;
  const e = q.e1, tx = tryXOf(q), y1 = x => yAt(e, x);
  const xs = q.xs.filter(x => x !== tx && x !== tx + 1);
  const x0 = pick(xs), y0 = y1(x0);
  const on = (x, y) => Math.abs(y1(x) - y) < 1e-9;
  const wr = [[x0, y0 + 1], [x0 + 1, y0], [y0, x0], [x0, y0 - 1], [x0 + 2, y0 + 1]].filter(p => !on(p[0], p[1])).map(p => M(P(p[0], p[1])));
  const it = item({ cat:"sl-pairs", q:`Which pair makes this equation true?`, working:M(e2H(e)), mc:mcOf(M(P(x0, y0)), wr), mcRow:true, mcMath:true,
    why:why(`Put ${LV("x")} = ${x0} in: ${LV("y")} must be ${y0} to make it true, so ${P(x0, y0)} works. ${chkH(e, Q(x0), Q(y0)).h}`) });
  return withModel(it, q, "miss", "graph");
}
/* complete a pair: when x = 4, y = ? */
function gTable(lv){
  const q = t1Q(lv); if(!q) return null;
  const e = q.e1, tx = tryXOf(q), x0 = pick(q.xs.filter(x => x !== tx && x !== tx + 1 && x > 0)), y0 = yAt(e, x0);
  const it = item({ cat:"sl-pairs", q:`When ${LV("x")} = ${x0}, what must ${LV("y")} be to make this true?`, working:M(e2H(e)),
    lines:[`${LV("y")} = @F0@`], fields:[num(Q(y0), { int:true })],
    why:why(`Put ${LV("x")} = ${x0} in and find the ${LV("y")} that makes it true: ${chkH(e, Q(x0), Q(y0)).h}`) });
  return withModel(it, q, "try", "graph");
}
/* is this point on the line? */
function gOnLine(lv){
  const q = t1Q(lv); if(!q) return null;
  const e = q.e1, tx = tryXOf(q), x0 = pick(q.xs.filter(x => x !== tx && x !== tx + 1)), on = Math.random() < .5;
  const y0 = yAt(e, x0) + (on ? 0 : pick([-2, -1, 1, 2]));
  const it = item({ cat:"sl-pairs", q:`Is the point ${M(P(x0, y0))} on the line of this equation?`, working:M(e2H(e)), lines:[`@F0@`], fields:[yn(on ? "yes" : "no")],
    why:why(`A point is on the line when it makes the equation true. ${chkH(e, Q(x0), Q(y0)).h}`) });
  return withModel(it, q, "miss", "graph");
}
/* the pair that makes both true, from a table */
function tableH(q){
  const r = (lab, f, cls) => `<tr class="${cls || ""}"><th>${lab}</th>${q.xs.map(x => `<td>${f(x)}</td>`).join("")}</tr>`;
  return `<table class="tvals">${r(LV("x"), x => x)}${r(`${LV("y")} <small>${TAG[1]}</small>`, x => numH(Q(yAt(q.e1, x))), "e1")}${r(`${LV("y")} <small>${TAG[2]}</small>`, x => numH(Q(yAt(q.e2, x))), "e2")}</table>`;
}
function gBothTable(lv){
  const q = t1Q(lv); if(!q) return null;
  const it = ptItem({ cat:"sl-graph", q:`The table gives pairs that make each equation true. Which pair makes <b>both</b> true?`, working:pairH(q.e1, q.e2) + tableH(q),
    X:q.X, Y:q.Y, e1:q.e1, e2:q.e2, why:why(`Only ${LV("x")} = ${numH(q.X)} gives the same ${LV("y")} in both rows: ${ansXY(q.X, q.Y)}`) });
  return withModel(it, q, "line", "graph");
}
/* the plane in the card: where do they cross? */
function t2Q(lv, kinds){ return toolQ(2, kinds || ["y", "s", "one"], lv === "sweet" || lv === "mild" ? "pos" : "neg", q => !q.X || (Math.abs(qv(q.X)) <= 6 && Math.abs(qv(q.Y)) <= 7)); }
/* the card's plane: the tool's view, with room round the crossing so it never sits on the edge */
function planeOf(q, o){
  const V = Object.assign({}, q._R.ST[0].view);
  if(q.X && !(o && o.view)){ const X = qv(q.X), Y = qv(q.Y); V.x0 = Math.min(V.x0, X - 2); V.x1 = Math.max(V.x1, X + 2); V.y0 = Math.min(V.y0, Y - 2); V.y1 = Math.max(V.y1, Y + 2); }
  return Object.assign({ lines:[{ e:q.e1, col:"e1", tag:1 }, { e:q.e2, col:"e2", tag:2 }], view:V }, o || {});
}
function gRead(lv){
  const q = t2Q(lv); if(!q) return null;
  const it = item({ cat:"sl-graph", q:`The graphs of ${TAG[1]} and ${TAG[2]} are drawn. <b>Click the point</b> that makes both equations true.`, working:pairH(q.e1, q.e2, { small:true }),
    plane:planeOf(q), lines:[`@F0@`], fields:[{ t:"cp", ans:{ x:qv(q.X), y:qv(q.Y) }, test:(x, y) => Math.abs(x - qv(q.X)) < 1e-6 && Math.abs(y - qv(q.Y)) < 1e-6,
      hint:(x, y) => at2(q.e1, Q(x), Q(y)) ? `That point is on ${TAG[1]} but not on ${TAG[2]}.` : at2(q.e2, Q(x), Q(y)) ? `That point is on ${TAG[2]} but not on ${TAG[1]}.` : "" }],
    why:why(`The lines cross at ${ptH(q.X, q.Y)}: it is on both lines, so it makes both equations true.`) });
  return withModel(it, q, "nth:draw:2", "graph");
}
function gClickOn1(lv){
  const q = t2Q(lv, ["y", "one"]); if(!q) return null;
  const it = item({ cat:"sl-pairs", q:`Click a point that makes ${TAG[1]} true but <b>not</b> ${TAG[2]}.`, working:pairH(q.e1, q.e2, { small:true }),
    plane:planeOf(q), lines:[`@F0@`], fields:[{ t:"cp", any:true, test:(x, y) => at2(q.e1, Q(x), Q(y)) && !at2(q.e2, Q(x), Q(y)),
      hint:(x, y) => at2(q.e1, Q(x), Q(y)) && at2(q.e2, Q(x), Q(y)) ? `That point is on both lines: it makes both true.` : !at2(q.e1, Q(x), Q(y)) ? `That point isn't on ${TAG[1]}: put it in and ${TAG[1]} isn't true.` : "" }],
    why:why(`Any point on line ${TAG[1]} except where it crosses ${TAG[2]}: on the line means the pair makes ${TAG[1]} true.`) });
  return withModel(it, q, "nth:draw:2", "graph");
}
/* where a line crosses an axis (the model draws ① from the axes; you do ②) */
function gIntercepts(lv){
  const q = toolQ(2, "s", lv === "medium" || lv === "spicy" ? "neg" : "pos", q => { const r = abc(q.e2); return !qz(r.a) && !qz(r.b) && isInt(qdv(r.c, r.a)) && isInt(qdv(r.c, r.b)) && !qz(r.c); });
  if(!q) return null;
  const r = abc(q.e2), onX = Math.random() < .5, ans = onX ? qdv(r.c, r.a) : qdv(r.c, r.b);
  const ax = onX ? "x" : "y", zero = onX ? "y" : "x";
  const it = item({ cat:"sl-intercepts", q:`Where does ${TAG[2]} cross the ${LV(ax)}-axis?`, working:pairH(q.e1, q.e2), hintText:`The model draws ${TAG[1]} from where it crosses the axes. Do the same for ${TAG[2]}.`,
    lines:[`${LV(ax)} = @F0@`], fields:[num(ans, { slips:[{ v:onX ? qdv(r.c, r.b) : qdv(r.c, r.a), msg:`That's where it crosses the other axis. On the ${LV(ax)}-axis, ${LV(zero)} = 0.` }] })],
    why:why(`On the ${LV(ax)}-axis ${LV(zero)} = 0: put ${LV(zero)} = 0 into ${TAG[2]} and solve. ${LV(ax)} = ${numH(ans)}.`) });
  return withModel(it, q, "nth:draw:1", "graph", { lock:false, demo:true });
}
const HOW = { one:"One pair: one solution", none:"No pairs: no solution", all:"Infinitely many pairs" };
function gHowManyPic(lv){
  const k = pick(["none", "all", "one"]);
  const q = k === "one" ? t2Q(lv) : toolQ(2, k, "pos");
  if(!q) return null;
  const right = k === "one" ? HOW.one : k === "none" ? HOW.none : HOW.all;
  const it = item({ cat:"sl-howmany", q:`How many pairs ${M(`(${LV("x")}, ${LV("y")})`)} make both equations true?`, working:pairH(q.e1, q.e2, { small:true }), plane:planeOf(q),
    mc:mcFixed([[HOW.one, k === "one"], [HOW.none, k === "none"], [HOW.all, k === "all"]]),
    why:why(k === "one" ? `The lines cross once, at ${ptH(q.X, q.Y)}: one solution.` : k === "none" ? `The lines are parallel (the same steepness), so they never cross: no pair makes both true.` : `The two equations draw the same line, so every point on it makes both true: infinitely many.`) });
  return withModel(it, q, "nth:draw:2", "graph");
}
function gHowManyEq(lv){
  const k = pick(["none", "all", "one", lv === "spicy" ? "all" : "none"]);
  let q;
  if(k === "one") q = t2Q(lv, ["y", "one"]);
  else if(lv === "spicy"){
    q = fresh(() => { const a = rnd(1, 4), b = pick([-3, -2, -1, 1, 2, 3, 4]), c = rnd(-9, 12), s = pick([2, 3]); if(gcd(a, Math.abs(b)) !== 1 || !c) return null;
      const c2 = k === "all" ? c * s : c * s + pick([-5, -3, 2, 4, 7]); const qq = { tab:2, kind:k, e1:sF(a, b, c), e2:sF(a * s, b * s, c2), none:k === "none", all:k === "all" }; if(!okQ2(qq)) return null; qq._R = derive(qq); return qq._R ? qq : null; }, pairKey);
  } else q = toolQ(2, k, "pos");
  if(!q) return null;
  const right = k === "one" ? "One: the lines have different gradients, so they cross once" : k === "none" ? "None: the lines are parallel (the same gradient, different intercepts)" : "Infinitely many: the two equations are the same line";
  const it = item({ cat:"sl-howmany", q:`Without solving: how many pairs ${M(`(${LV("x")}, ${LV("y")})`)} make both true?`, working:pairH(q.e1, q.e2),
    mc:mcOf(right, ["One: the lines have different gradients, so they cross once", "None: the lines are parallel (the same gradient, different intercepts)", "Infinitely many: the two equations are the same line", "Two: there are two equations"]),
    why:why(k === "one" ? `Different gradients: the lines cross once.` : k === "none" ? `Write each as ${LV("y")} = …: the same gradient but different ${LV("y")}-intercepts, so the lines are parallel and never meet.` : `${TAG[2]} is ${TAG[1]} multiplied through (or rearranged): the same line, so every point on it works.`) });
  return withModel(it, q, "nth:draw:1", "graph");
}
/* estimate where they cross */
function estQ(){ return toolQ(2, "est", "neg"); }
function gEstimate(lv){
  const q = estQ(); if(!q) return null;
  const X = qv(q.X), Y = qv(q.Y);
  const V = { x0:Math.floor(X) - 1, x1:Math.floor(X) + 2, y0:Math.floor(Y) - 1, y1:Math.floor(Y) + 2, fine:true };
  const tol = .3;
  const it = item({ cat:"sl-estimate", q:`The lines cross between grid points. <b>Estimate</b> the point, to one decimal place.`, working:pairH(q.e1, q.e2, { small:true }),
    plane:planeOf(q, { view:V, minor:.2 }), lines:[PT_LINE()], fields:[num(q.X, { tol, est:true }), num(q.Y, { tol, est:true })],
    why:why(`The crossing is about ${M(`(${(Math.round(X * 10) / 10)}, ${(Math.round(Y * 10) / 10)})`.replace(/-/g, "−"))}. Exactly, it is ${ptH(q.X, q.Y)}.`) });
  return withModel(it, q, "nth:draw:2", "graph");
}
function gEstExact(lv){
  const q = estQ(); if(!q) return null;
  const it = ptItem({ cat:"sl-estimate", q:`The graph shows where the lines cross, roughly. Find the point <b>exactly</b> (fractions, not decimals).`, working:pairH(q.e1, q.e2, { small:true }),
    plane:planeOf(q), X:q.X, Y:q.Y, e1:q.e1, e2:q.e2, sq:q,
    why:() => `Both say what ${LV("y")} is: make them equal and solve. ${ansXY(q.X, q.Y)}` });
  return it;
}
/* find the missing number */
function gKParallel(lv){
  if(Math.random() < .5){
    const m = pick([-3, -2, 2, 3, 4]), k1 = rnd(-6, 8), k2 = k1 + pick([-5, -3, 2, 4, 6]);
    const e1 = yF(m, k1), e2 = { L:[T2("y", 1)], R:nz2([{ v:"k", c:ONE }, T2("n", k2)]) };
    return item({ cat:"sl-k", q:`These two equations have <b>no solution</b>. What is ${LV("k")}?`, working:`<div class="pairEq"><span class="tg t1">①</span><span class="L e1">${side2H(e1.L)}</span><span class="E">=</span><span class="R e1">${side2H(e1.R)}</span><span class="tg t2">②</span><span class="L e2">${LV("y")}</span><span class="E">=</span><span class="R e2">${LV("k")}${LV("x")}<span class="op">${k2 < 0 ? "−" : "+"}</span>${Math.abs(k2)}</span></div>`,
      lines:[`${LV("k")} = @F0@`], fields:[num(Q(m), { slips:[{ v:Q(k1), msg:`No solution means parallel lines: the same gradient, not the same intercept.` }, { v:Q(-m), msg:"Parallel lines have the same gradient, not the opposite one." }] })],
      why:why(`No solution means the lines are parallel: the same gradient. ${TAG[1]} has gradient ${m}, so ${LV("k")} = ${m}.`) });
  }
  const a = rnd(1, 4), b = pick([1, 2, 3, 5]), s = pick([2, 3]), c1 = rnd(-6, 9), c2 = c1 * s + pick([-4, -1, 3, 5]);
  if(gcd(a, b) !== 1) return null;
  return item({ cat:"sl-k", q:`These two equations have <b>no solution</b>. What is ${LV("k")}?`,
    working:`<div class="pairEq"><span class="tg t1">①</span><span class="L e1">${a === 1 ? "" : a}${LV("x")}<span class="op">+</span>${LV("k")}${LV("y")}</span><span class="E">=</span><span class="R e1">${numH(Q(c1))}</span><span class="tg t2">②</span><span class="L e2">${side2H(sF(a * s, b * s, 0).L)}</span><span class="E">=</span><span class="R e2">${numH(Q(c2))}</span></div>`,
    lines:[`${LV("k")} = @F0@`], fields:[num(Q(b), { slips:[{ v:Q(b * s), msg:`That makes ${TAG[1]} × 1 match, but ${TAG[2]} is ${TAG[1]} × ${s}: divide.` }] })],
    why:why(`Parallel lines: ${TAG[2]}'s ${LV("x")}- and ${LV("y")}-terms are ${TAG[1]}'s times ${s}. ${a * s} = ${a} × ${s}, so ${b * s} = ${LV("k")} × ${s}: ${LV("k")} = ${b}. (The numbers on the right don't match, so they never meet.)`) });
}
function gCSame(lv){
  const a = rnd(1, 4), b = pick([-3, -2, -1, 1, 2, 3]), c = rnd(-8, 12), s = pick([2, 3, 4]);
  if(gcd(a, Math.abs(b)) !== 1 || !c) return null;
  const e1 = sF(a, b, c);
  return item({ cat:"sl-k", q:`These two equations have <b>infinitely many</b> solutions. What is ${LV("c")}?`,
    working:`<div class="pairEq"><span class="tg t1">①</span><span class="L e1">${side2H(e1.L)}</span><span class="E">=</span><span class="R e1">${numH(Q(c))}</span><span class="tg t2">②</span><span class="L e2">${side2H(sF(a * s, b * s, 0).L)}</span><span class="E">=</span><span class="R e2">${LV("c")}</span></div>`,
    lines:[`${LV("c")} = @F0@`], fields:[num(Q(c * s), { slips:[{ v:Q(c), msg:`Every term of ${TAG[2]} is ${s} times ${TAG[1]}'s: the right side too.` }] })],
    why:why(`Infinitely many means the same line: ${TAG[2]} is ${TAG[1]} × ${s}, every term. So ${LV("c")} = ${numH(Q(c))} × ${s} = ${c * s}.`) });
}
function gMissing(lv){
  const q = t2Q(lv === "spicy" ? "medium" : lv, ["one"]); if(!q) return null;
  const ye = q.e1.f === "y" ? q.e1 : q.e2, se = ye === q.e1 ? q.e2 : q.e1;
  const r = abc(ye), m = qdv(qng(r.a), r.b), b = qdv(r.c, r.b);
  return item({ cat:"sl-k", q:`These lines cross at ${M(ptH(q.X, q.Y))}. What is ${LV("b")}?`,
    working:`<div class="pairEq"><span class="tg t1">①</span><span class="L e1">${LV("y")}</span><span class="E">=</span><span class="R e1">${qeq(m, ONE) ? "" : qeq(m, Q(-1)) ? "−" : numH(m)}${LV("x")}<span class="op">+</span>${LV("b")}</span><span class="tg t2">②</span><span class="L e2">${side2H(se.L)}</span><span class="E">=</span><span class="R e2">${side2H(se.R)}</span></div>`,
    lines:[`${LV("b")} = @F0@`], fields:[num(b)],
    why:why(`The point is on ${TAG[1]}: put ${LV("x")} = ${numH(q.X)}, ${LV("y")} = ${numH(q.Y)} in. ${numH(q.Y)} = ${numH(m)} × ${inH(q.X)} + ${LV("b")}, so ${LV("b")} = ${numH(b)}.`) });
}
