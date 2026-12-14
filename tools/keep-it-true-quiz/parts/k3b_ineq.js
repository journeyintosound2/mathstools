
/* =====================================================================
   INEQUALITIES (the tool's tab 4): the same moves, a run of answers.
   × or ÷ by a negative turns the sign round. The model's truth line waits
   until the question is checked (it would show the answer).
   ===================================================================== */
const T4 = (lv, kind, ok, ans) => fresh(() => {
  const kk = Array.isArray(kind) ? pick(kind) : kind;
  const q = makeQ(genSet({ ans:ans || ANS[lv] }), 4, kk);
  if(q.kind !== kk || !okQ(q).ok) return null;
  const R = derive(q); if(!R.x0) return null;
  if(lv === "sweet" && !tame(q)) return null;
  if(lv === "mild" && maxNum(q) > 99) return null;
  if(ok && !ok(q, R)) return null;
  return q;
}, q => "i" + qText(q));
const flipAt = q => pathOf(q.eq, null).moves.findIndex(isFlip);
const hasFlip = q => flipAt(q) >= 0;
const noFlip = q => !hasFlip(q);
const hasSwap = q => pathOf(q.eq, null).moves.some(m => m.k === "swap");
const intAns = (q, R) => isInt(R.x0);
const ineqAns = q => { fmt(q); const st = solveSet(q.eq); return { x:st.x, rel:st.rel }; };
const relT = r => RELS[r];
const relSay = { lt:"less than", le:"less than or equal to", gt:"more than", ge:"more than or equal to" };
const isLT = r => r === "lt" || r === "le";
const strict = r => r === "lt" || r === "gt";
const ansIq = (q, a) => M(`${xL(q)} ${RELH[a.rel]} ${numH(a.x)}`);
const runSay = (q, a) => `${ansIq(q, a)}: every number ${isLT(a.rel) ? "below" : "above"} ${MX(numH(a.x))}${strict(a.rel) ? ` (not ${MX(numH(a.x))} itself)` : `, and ${MX(numH(a.x))} itself`}.`;
/* the model for an inequality: the truth line and the test step's numbers wait until it is checked */
function iqModel(it, q, stop){
  withModel(it, q, stop);
  if(it.mq) it.mask = { tip:{ test:"Try numbers in it: some make it true and some don't. Not one answer this time: a whole run of numbers works. Solving finds where the run starts." } };
  return it;
}
function iqWhy(q, extra){
  fmt(q);
  const a = ineqAns(q), fl = hasFlip(q);
  const sw = hasSwap(q) ? ` Swapping the sides turns the sign round too: ${MX(numH(a.x) + " " + RELH[FLIPR[a.rel]] + " " + xL(q))} is the same as ${ansIq(q, a)}.` : "";
  return `Do the same to both sides each time${fl ? `, and turn the sign round when you multiply or divide by a negative` : ""}:${solHTML(q)}${runSay(q, a)}${sw}${extra ? " " + extra : ""}`;
}
/* the answer: x, a sign (four buttons) and a number */
const sgnF = (ans, flip, swap) => ({ t:"sgn", ans, flip:!!flip, swap:!!swap });
function gIqSolve(lv, q){
  if(!q) return null;
  fmt(q);
  const a = ineqAns(q);
  const it = item({ cat:"iq-solve", q:`Solve.`, working:BIG(eqH(q.eq)), lines:[`${M(xL(q))}@F0@@F1@`],
    fields:[sgnF(a.rel, hasFlip(q), hasSwap(q)), num(a.x, { slips:slipsOf(q) })], why:why(iqWhy(q)) });
  return iqModel(it, q, lv === "sweet" ? "ans" : "first");
}
/* does the sign turn round? the line before, the move, and the sign to fill in */
function gIqFlip(lv, q, wantFlip){
  if(!q) return null;
  fmt(q);
  const P = pathOf(q.eq, null);
  let j = P.moves.findIndex(m => (m.k === "mul" || m.k === "div") && isFlip(m) === wantFlip);
  if(j < 0) j = P.moves.findIndex(m => m.k === "mul" || m.k === "div");
  if(j < 0) return null;
  const mv = P.moves[j], Lj = P.lines[j], Lk = P.lines[j + 1], fl = isFlip(mv), pill = pillH(mv);
  const grid = `<div class="wgrid ans"><div class="cL">${sideH(Lj.L)}</div><div class="cE">${relH(Lj)}</div><div class="cR">${sideH(Lj.R)}</div>`
    + `<div class="cL mvR">${pill}</div><div class="cE mvR"></div><div class="cR mvR">${pill}</div>`
    + `<div class="cL">${sideH(Lk.L)}</div><div class="cE">@F0@</div><div class="cR">${sideH(Lk.R)}</div></div>`;
  const it = item({ cat:"iq-flip", q:`${moveSay(mv)}. Which sign goes in the box?`, lines:[grid], fields:[sgnF(Lk.rel, fl)],
    why:why(fl ? `${moveSay(mv)}: ${mv.k === "div" ? "dividing" : "multiplying"} by a negative turns the sign round, so ${MX(relH(Lj))} becomes ${MX(relH(Lk))}: ${MX(eqH(Lk))}.`
      : `${moveSay(mv)}: ${MX(numH(mv.v))} is positive, so the sign stays the same: ${MX(eqH(Lk))}. Only × or ÷ by a negative turns it round.`) });
  return iqModel(it, q, { before:j });
}
/* put a number in: is it in the answer? */
function gIqTest(lv, q, boundary){
  if(!q) return null;
  fmt(q);
  const a = ineqAns(q), b = a.x;
  const near = [-3, -2, -1, 1, 2, 3].map(d => qa(b, Q(d))).filter(isInt);
  let v = boundary && isInt(b) ? b : pick(near.length ? near : [qa(b, ONE)]);
  if(!isInt(v)) v = Q(Math.round(qv(v)));
  const l = valAt(q.eq.L, v), r = valAt(q.eq.R, v), yes = relHolds(l, q.eq.rel, r), x = xL(q);
  const lx = lin(q.eq.L).a.n !== 0, rx = lin(q.eq.R).a.n !== 0;
  const say = s => lin(s).a.n !== 0 ? MX(subSideH(s, v) + " = " + numH(valAt(s, v))) : MX(numH(valAt(s, v)));
  return item({ cat:"iq-test", q:`Does ${xIs(q, v)} make it true? Put ${xIs(q, v)} into both sides.`, working:BIG(eqH(q.eq)),
    lines:[`<span class="whenL">Left side</span>@F0@`, `<span class="whenL">Right side</span>@F1@`, `<span class="whenL">So is it true?</span>@F2@`],
    fields:[num(l, { side:true }), num(r, { side:true }), { t:"yn", ans:yes ? "yes" : "no" }],
    why:why(`${say(q.eq.L)} and ${say(q.eq.R)}. ${MX(numH(l) + " " + relH(q.eq) + " " + numH(r))} is ${yes ? "true" : "false"}, so ${xIs(q, v)} ${yes ? "is" : "isn't"} in the answer.${qeq(v, b) ? (strict(a.rel) ? ` The two sides are equal: < and > don't include it.` : ` The two sides are equal: ≤ and ≥ include it.`) : ""} The answer is ${runSay(q, a)}`) });
}
/* which of these numbers makes it true (or doesn't) */
function gIqWhich(lv, q, not){
  if(!q) return null;
  fmt(q);
  const a = ineqAns(q), b = Math.round(qv(a.x)), x = xL(q);
  const ins = [], outs = [];
  for(let d = -6; d <= 6; d++){ const v = Q(b + d); (trueAt(q.eq, v) ? ins : outs).push(v); }
  if(!ins.length || outs.length < 3) return null;
  const right = not ? pick(outs) : pick(ins), wrongs = shuffle((not ? ins : outs).slice()).slice(0, 3);
  if(wrongs.length < 3) return null;
  const h = v => M(`${xL(q)} = ${numH(v)}`);
  const it = item({ cat:"iq-which", q:not ? `Which of these does <b>not</b> make it true?` : `Which of these makes it true?`, working:BIG(eqH(q.eq)),
    mc:mcOf(h(right), wrongs.map(h)), mcRow:true, mcMath:true,
    why:why(`Solve it first: the answer is ${runSay(q, a)} ${xIs(q, right)} ${not ? "is outside it" : "is in it"}: put it in and ${MX(numH(valAt(q.eq.L, right)) + " " + relH(q.eq) + " " + numH(valAt(q.eq.R, right)))} is ${trueAt(q.eq, right) ? "true" : "false"}.`) });
  return iqModel(it, q, "ans");
}
/* the largest (or smallest) whole number that makes it true */
function gIqWhole(lv, q){
  if(!q) return null;
  fmt(q);
  const a = ineqAns(q), b = a.x, lt = isLT(a.rel);
  let w;
  if(lt) w = isInt(b) ? (strict(a.rel) ? b.n - 1 : b.n) : Math.floor(qv(b));
  else w = isInt(b) ? (strict(a.rel) ? b.n + 1 : b.n) : Math.ceil(qv(b));
  const slips = [];
  if(isInt(b) && strict(a.rel)) slips.push({ v:b, msg:`${ansIq(q, a)}: ${MX(numH(b))} itself doesn't make it true (< and > don't include the boundary).` });
  const it = item({ cat:"iq-whole", q:`What is the <b>${lt ? "largest" : "smallest"}</b> whole number that makes it true?`, working:BIG(eqH(q.eq)), lines:[`${M(xL(q))}${EQ}@F0@`],
    fields:[num(Q(w), { int:true, slips })],
    why:why(`Solve it: ${runSay(q, a)} The ${lt ? "largest" : "smallest"} whole number in that run is ${MX(String(w).replace("-", "−"))}.${solHTML(q)}`) });
  return iqModel(it, q, "ans");
}
/* a number line: read it (multiple choice) or draw it (the circle, open or closed, and the arrow) */
function nlRange(b){ const lo = b - rnd(3, 7); return { lo, hi:lo + 10 }; }
function nlPic(b, rel, lo, hi){
  const W = 440, H = 70, n = hi - lo, X = k => 22 + (k - lo) * (W - 44) / n, y = 30, xb = X(b), lt = isLT(rel);
  let s = `<svg class="nlPic" viewBox="0 0 ${W} ${H}" role="img" aria-label="A number line"><line x1="8" y1="${y}" x2="${W - 8}" y2="${y}" stroke="#334155" stroke-width="2"/>`;
  for(let k = lo; k <= hi; k++) s += `<line x1="${X(k)}" y1="${y - 6}" x2="${X(k)}" y2="${y + 6}" stroke="#334155" stroke-width="1.6"/><text x="${X(k)}" y="${y + 28}" text-anchor="middle" font-size="17" fill="#475569" style="font-family:var(--mathFont)">${k < 0 ? "−" + -k : k}</text>`;
  const x1 = lt ? 10 : W - 10;
  s += `<line x1="${xb}" y1="${y}" x2="${x1 + (lt ? 8 : -8)}" y2="${y}" stroke="#16a34a" stroke-width="5"/><path d="M${x1} ${y}l${lt ? 12 : -12} -8v16z" fill="#16a34a"/>`;
  s += `<circle cx="${xb}" cy="${y}" r="8" fill="${strict(rel) ? "#fff" : "#16a34a"}" stroke="#16a34a" stroke-width="3"/></svg>`;
  return s;
}
function gIqRead(lv){
  const b = rnd(-5, 8), rel = pick(["lt", "le", "gt", "ge"]), { lo, hi } = nlRange(b);
  FMT.v = "x"; FMT.dec = false;
  const h = r => M(`${LV("x")} ${RELH[r]} ${String(b).replace("-", "−")}`);
  const it = item({ cat:"iq-graph", q:`Which inequality does this number line show?`, working:`<div class="nlBox">${nlPic(b, rel, lo, hi)}</div>`,
    mc:mcOf(h(rel), ["lt", "le", "gt", "ge"].filter(r => r !== rel).map(h)), mcRow:true, mcMath:true,
    why:why(`The circle is at ${MX(String(b).replace("-", "−"))}. It is ${strict(rel) ? "open, so " + MX(String(b).replace("-", "−")) + " itself isn't included: < or >" : "filled in, so " + MX(String(b).replace("-", "−")) + " itself is included: ≤ or ≥"}. The arrow goes ${isLT(rel) ? "left, to the smaller numbers" : "right, to the bigger numbers"}: ${h(rel)}.`) });
  return it;
}
function gIqDraw(lv, q, given){
  let a, head, tail = "";
  if(given){
    a = { x:Q(rnd(-4, 8)), rel:pick(["lt", "le", "gt", "ge"]) }; FMT.v = "x"; FMT.dec = false;
    head = `Show ${M(`${LV("x")} ${RELH[a.rel]} ${numH(a.x)}`)} on the number line.`;
  } else {
    if(!q) return null;
    fmt(q); a = ineqAns(q);
    if(!isInt(a.x)) return null;
    head = `Solve it, then show the answer on the number line.`;
    tail = solHTML(q);
  }
  const b = a.x.n, { lo, hi } = nlRange(b);
  const it = item({ cat:"iq-graph", q:head, working:given ? "" : BIG(eqH(q.eq)), lines:[`<div class="nlField">@F0@</div>`],
    fields:[{ t:"nl", k:b, c:strict(a.rel) ? "open" : "closed", d:isLT(a.rel) ? "L" : "R", lo, hi, rel:a.rel }],
    why:why(`${given ? "" : "The answer is " + runSay({ v:"x" }, a) + tail}A circle at ${MX(numH(a.x))}, ${strict(a.rel) ? "open (" + MX(numH(a.x)) + " isn't included)" : "filled in (" + MX(numH(a.x)) + " is included)"}, and the arrow ${isLT(a.rel) ? "to the left" : "to the right"}:<div class="nlBox">${nlPic(b, a.rel, lo, hi)}</div>`) });
  return given ? it : iqModel(it, q, "ans");
}
/* the sign kept after × or ÷ by a negative: which line is wrong? */
function iqKept(q){
  fmt(q);
  const P = pathOf(q.eq, null), j = P.moves.findIndex(isFlip);
  if(j < 0) return null;
  const right = P.lines[j + 1], wrong = { L:right.L.map(cloneT), R:right.R.map(cloneT), rel:P.lines[j].rel }, W = pathOf(wrong, null);
  if(!W.ok) return null;
  return { j, lines:P.lines.slice(0, j + 1).concat(W.lines), moves:P.moves.slice(0, j + 1).concat(W.moves), bad:j + 1, wa:solveSet(wrong) };
}
function gIqMistake(lv, q){
  if(!q) return null;
  const m = iqKept(q); if(!m) return null;
  fmt(q);
  const n = m.lines.length, name = who(), a = ineqAns(q);
  let opts = []; for(let i = 1; i < n; i++) opts.push([`Line ${i + 1}`, i === m.bad]);
  if(opts.length > 4){ const lo = clamp(m.bad - 1 - Math.floor(Math.random() * 3), 1, n - 4); opts = opts.slice(lo - 1, lo + 3); }
  if(opts.length < 4) opts.push([`No line: it is right`, false]);
  const mv = m.moves[m.j];
  const it = item({ cat:"iq-mistake", q:`${name} solved ${M(eqH(q.eq))} and got ${ansIq(q, m.wa)}. Which line has the mistake?`,
    working:workGrid(m.lines, m.moves, { num:true }), mc:mcFixed(opts), mcRow:true,
    why:why(`Line ${m.bad + 1}: ${moveSay(mv)}, ${mv.k === "div" ? "dividing" : "multiplying"} by a negative, but the sign was kept. It turns round. The working should go:${solHTML(q)}${runSay(q, a)}`) });
  return iqModel(it, q, { before:m.j });
}
/* two ways: one turns the sign round, one never needs to */
function gIqPaths(lv, q){
  if(!q) return null;
  fmt(q);
  const R = derive(q); if(!R.alt || hasFlip(q) === R.alt.path.moves.some(isFlip)) return null;
  fmt(q);
  const [na, nb] = [who(), who()], a = ineqAns(q);
  let PA = R.plan, PB = R.alt.path, real = null;
  if(Math.random() < .45){
    const side = PA.moves.some(isFlip) ? "A" : "B", P0 = side === "A" ? PA : PB, j = P0.moves.findIndex(isFlip);
    const right = P0.lines[j + 1], wrong = { L:right.L.map(cloneT), R:right.R.map(cloneT), rel:P0.lines[j].rel }, W = pathOf(wrong, null);
    if(W.ok){ const sp = { lines:P0.lines.slice(0, j + 1).concat(W.lines), moves:P0.moves.slice(0, j + 1).concat(W.moves) }; if(side === "A") PA = sp; else PB = sp; real = side; }
  }
  const col = (nm, P) => `<div class="pathCol"><div class="pathWho">${nm}</div>${workGrid(P.lines, P.moves, { small:true })}</div>`;
  const opts = [[`Both of them`, !real], [`Only ${na}`, real === "B"], [`Only ${nb}`, real === "A"], [`Neither of them`, false]];
  const it = item({ cat:"iq-paths", q:`${na} and ${nb} both solved ${M(eqH(q.eq))}. Who is right?`, working:`<div class="paths">${col(na, PA)}${col(nb, PB)}</div>`, mc:mcFixed(opts), mcRow:true,
    why:why(real ? `Only ${real === "A" ? nb : na}. ${real === "A" ? na : nb} divided (or multiplied) by a negative and kept the sign: it turns round. Both ways should give ${ansIq(q, a)}.`
      : `Both. One way divides by a negative and turns the sign round; the other moves the ${xL(q)}-term so it stays positive and never needs to. The same run of numbers: ${ansIq(q, a)}.`) });
  return it;
}
/* the ten questions for a level (Inequalities) */
PLANS.ineq = {
  sweet:[lv => gIqRead(lv), lv => gIqSolve(lv, T4(lv, "two", noFlip)), lv => gIqTest(lv, T4(lv, "two", noFlip)), lv => gIqDraw(lv, null, true), lv => gIqSolve(lv, T4(lv, "both", noFlip)),
    lv => gIqFlip(lv, T4(lv, "neg", hasFlip), true), lv => gIqSolve(lv, T4(lv, "neg", hasFlip)), lv => gIqWhich(lv, T4(lv, "two", noFlip)), lv => gIqDraw(lv, T4(lv, "two", (q, R) => noFlip(q) && intAns(q, R))), lv => gIqWhole(lv, T4(lv, "two", noFlip))],
  mild:[lv => gIqFlip(lv, T4(lv, "neg", hasFlip), true), lv => gIqSolve(lv, T4(lv, "brk")), lv => gIqWhich(lv, T4(lv, "neg"), true), lv => gIqDraw(lv, T4(lv, "neg", intAns)), lv => gIqSolve(lv, T4(lv, "neg", hasFlip)),
    lv => gIqFlip(lv, T4(lv, ["two", "brk"], q => noFlip(q) && pathOf(q.eq, null).moves.some(m => m.k === "div" || m.k === "mul")), false), lv => gIqTest(lv, T4(lv, "neg", intAns), true), lv => gIqMistake(lv, T4(lv, "neg", hasFlip)), lv => gIqSolve(lv, T4(lv, "both")), lv => gIqWhole(lv, T4(lv, "neg", hasFlip))],
  medium:[lv => gIqSolve(lv, T4(lv, "both")), lv => gIqSolve(lv, T4(lv, "brk", hasFlip)), lv => gIqMistake(lv, T4(lv, ["neg", "brk", "both"], q => hasFlip(q) && nMoves(q) >= 3)), lv => gIqDraw(lv, T4(lv, ["both", "brk"], intAns)), lv => gIqPaths(lv, T4(lv, "both", (q, R) => !!R.alt)),
    lv => gIqWhole(lv, T4(lv, ["both", "brk"])), lv => gIqSolve(lv, T4(lv, "frac")), lv => gIqWhich(lv, T4(lv, "both"), true), lv => gIqFlip(lv, T4(lv, "brk", hasFlip), true), lv => gIqTest(lv, T4(lv, "frac", intAns))],
  spicy:[lv => gIqSolve(lv, T4(lv, "frac")), lv => gIqSolve(lv, T4(lv, "both", hasFlip)), lv => gIqMistake(lv, T4(lv, ["both", "brk"], q => hasFlip(q) && nMoves(q) >= 3)), lv => gIqPaths(lv, T4(lv, "both", (q, R) => !!R.alt)), lv => gIqWhole(lv, T4(lv, "frac")),
    lv => gIqDraw(lv, T4(lv, "frac", intAns)), lv => gIqSolve(lv, T4(lv, "brk")), lv => gIqWhich(lv, T4(lv, "frac")), lv => gIqSolve(lv, T4(lv, "two", (q, R) => !isInt(R.x0), "frac")), lv => gIqTest(lv, T4(lv, "both", intAns))]
};
