
/* =====================================================================
   CHANGE THE SUBJECT (the tool's tab 5): the same moves, with letters.
   The formulas come from the tool's own LITS (each with a set of numbers
   that keeps it true). A typed formula is marked by its value at several
   sets of numbers, so any correct way of writing it is accepted.
   ===================================================================== */
const fmt5 = q => { FMT.v = q.s; FMT.dec = !!q.dec; };
const sbjH = s => `<i class="lv sbj">${s}</i>`;
const ctxH5 = (c, s) => String(c || "").replace(/\{([A-Za-z])\}/g, (m, l) => l === s ? sbjH(l) : LV(l));
const ctxP = q => q.ctx ? `<p class="ctxLine">${cap(ctxH5(q.ctx, q.s))}.</p>` : "";
const fH = (e, s) => M(litEq(e, s));
const pqH = v => lnumH(v.q, v.pk, LOs(""));
/* the numbers, every letter but the subject: "v = 23, u = 5 and a = 6" */
function envSay(q, env){
  const ls = lletters(q.eq.L, lletters(q.eq.R)).filter(l => l !== q.s).sort();
  return listAnd(ls.map(l => M(`${LV(l)} = ${pqH(env[l])}`)));
}
const T5 = (kind, ok) => fresh(() => {
  const k = Array.isArray(kind) ? pick(kind) : kind, q = makeLit(k);
  if(!q || !q.env || q.env[q.s].pk) return null;
  fmt5(q);
  if(ok && !ok(q)) return null;
  return q;
}, q => "l" + q.id + "|" + q.s);
const plan5 = q => { fmt5(q); return litDerive(q).plan; };
const ans5 = P => P.lines[P.lines.length - 1].R;
/* the sets of numbers a typed formula is marked at: the question's own, more from its maker, and a few made up */
function envsOf(q, P){
  const out = [fl(q.env)], rows = litRows(q, 4) || [];
  rows.forEach(r => out.push(fl(r)));
  const ls = lletters(q.eq.L, lletters(q.eq.R)).filter(l => l !== q.s), A = ans5(P);
  for(let k = 0; k < 3; k++){
    const env = {}; ls.forEach(l => { env[l] = pqF(q.env[l]) * (.85 + Math.random() * .3); });
    env[q.s] = lfloat(A, env);
    if(isFinite(env[q.s])) out.push(env);
  }
  return out;
}
const near = (a, b) => isFinite(a) && isFinite(b) && Math.abs(a - b) <= 1e-6 * (1 + Math.abs(a) + Math.abs(b));
/* the tempting slips, each with its own message */
function litSlips(q, P){
  const s = q.s, out = [];
  litMisAll(q, P).forEach(t => {
    if(t.kind === "one") out.push({ e:t.end.R, msg:`Only one term was divided by ${MX(lH(t.mv.e, LOs("")))}. Divide the <b>whole</b> side: put brackets round it.` });
    else if(t.kind === "sign") out.push({ e:t.end.R, msg:`${MX(lH(t.mv.e, LOs("")))} moved across without being taken away. Do the same to both sides: take it away from the other side too.` });
  });
  return out;
}
/* a formula typed */
function litF(q, P){ return { t:"lit", s:q.s, pos:!!q.pos, ans:ans5(P), letters:lletters(q.eq.L, lletters(q.eq.R)), envs:envsOf(q, P), slips:litSlips(q, P) }; }
function csWhy(q, P, extra){
  fmt5(q);
  const s = q.s;
  return `Undo what was done to ${sbjH(s)}, last thing first, doing the same to both sides:<div class="sol">${litGrid(P.lines, P.moves, s, { small:true })}</div>${M(sbjH(s) + " = " + lH(ans5(P), LOs(s)))}.${extra ? " " + extra : ""}`;
}

/* ---- make it the subject (type the formula) ---- */
function gCsSolve(lv, q){
  if(!q) return null;
  const P = plan5(q), s = q.s;
  const it = item({ cat:"cs-solve", q:`${ctxP(q)}Make ${sbjH(s)} the subject.`, working:BIG(litEq(q.eq, s)), lines:[`${M(sbjH(s))}${EQ}@F0@`],
    fields:[litF(q, P)], why:why(csWhy(q, P)) });
  return withModel(it, q, lv === "sweet" ? "ans" : "first");
}
/* ---- with numbers, then with letters (the twin) ---- */
function gCsTwin(lv, q){
  if(!q) return null;
  const P = plan5(q), s = q.s, R = litDerive(q), tw = R.plan.twin;
  if(!tw) return null;
  const v = q.env[s];
  const it = item({ cat:"cs-twin", q:`${ctxP(q)}The same formula twice: once with numbers in, once with letters. Find ${sbjH(s)} in both.`,
    lines:[`<span class="whenL">With numbers</span>${fH(tw[0], s)}<span class="whenL">so</span>${M(sbjH(s))}${EQ}@F0@`, `<span class="whenL">With letters</span>${fH(q.eq, s)}<span class="whenL">so</span>${M(sbjH(s))}${EQ}@F1@`],
    fields:[num(v.q), litF(q, P)],
    why:why(`The same moves both times. With numbers each side can be worked out:<div class="sol">${litGrid(tw, P.moves, s, { small:true, twin:true })}</div>With letters they can't, so they stay as they are:<div class="sol">${litGrid(P.lines, P.moves, s, { small:true })}</div>${M(sbjH(s) + " = " + pqH(v))} and ${M(sbjH(s) + " = " + lH(ans5(P), LOs(s)))}.`) });
  return withModel(it, q, lv === "sweet" ? "ans" : "first");
}
/* ---- the first move (multiple choice); the build's undo arrows wait until it is checked ---- */
const invMove = mv => mv.k === "lsub" ? { k:"lsub", e:mv.e, g:-mv.g } : mv.k === "lmul" ? { k:"ldiv", e:mv.e } : mv.k === "ldiv" ? { k:"lmul", e:mv.e } : mv.k === "lsq" ? { k:"lrt" } : mv.k === "lrt" ? { k:"lsq" } : null;
function gCsMove(lv, q){
  if(!q) return null;
  const P = plan5(q), s = q.s, mv = P.moves[0];
  if(!mv || lisRewrite(mv)) return null;
  fmt5(q);
  const say = m => lmoveSay(m), right = say(mv), wr = [];
  P.moves.slice(1).forEach(m => { if(!lisRewrite(m)) wr.push(say(m)); });
  const inv = invMove(mv); if(inv) wr.push(say(inv));
  /* another letter in the formula, taken away or divided by */
  const side = lhas(P.lines[0].L, s) ? "L" : "R", S0 = P.lines[0][side];
  lletters(S0).filter(l => l !== s).forEach(l => wr.push(say({ k:"ldiv", e:Lv(l) }), say({ k:"lsub", e:Lv(l), g:1 })));
  wr.push(say({ k:mv.k === "lsq" ? "lrt" : "lsq" }));
  if(mv.e) wr.push(say({ k:"lsub", e:mv.e, g:1 }), say({ k:"ldiv", e:mv.e }), say({ k:"lmul", e:mv.e }));
  if(mv.k === "lrt" || mv.k === "lsq") wr.push(say({ k:"ldiv", e:Ln(2) }), say({ k:"lmul", e:Ln(2) }));
  const C = litChain(P, s), ops = C ? C.stages.slice(1).map(st => MX(lbuildH(st.mv))) : [];
  const build = C ? `Start with ${sbjH(s)} and follow the formula: ${ops.join(", then ")}. ` : "";
  const it = item({ cat:"cs-move", q:`${ctxP(q)}To make ${sbjH(s)} the subject, what is the <b>first</b> move?`, working:BIG(litEq(q.eq, s)), mc:mcOf(right, shuffle(wr)),
    why:why(`${build}Undo the last thing done to ${sbjH(s)} first: ${right.charAt(0).toLowerCase() + right.slice(1)}.${csWhy(q, P).replace(/^Undo what was done[^:]*:/, "")}`) });
  it.hideUndo = true;
  it.mask = { tip:{ build:`Start with ${sbjH(s)} and follow the formula, one thing at a time. To get ${sbjH(s)} on its own, undo them in reverse order. What was done to ${sbjH(s)} last?` } };
  return withModel(it, q, { before:0 });
}
/* ---- the next line (multiple choice) ---- */
function gCsNext(lv, q){
  if(!q) return null;
  const P = plan5(q), s = q.s;
  const j = P.moves.findIndex(m => !lisRewrite(m)); if(j < 0) return null;
  const mv = P.moves[j], Lj = P.lines[j], Lk = P.lines[j + 1];
  const sd = lhas(Lk.L, s) ? "L" : "R", od = sd === "L" ? "R" : "L";
  const cands = [];
  litMisAll(q, P).filter(t => t.j === j).forEach(t => cands.push(t.line));
  const one = Object.assign({}, Lk); one[od] = Lj[od]; cands.push(one);                       /* the move done to one side only */
  const inv = invMove(mv);
  if(inv){ const w = Object.assign({}, Lk); w[od] = lapply(Lj, inv, s)[od]; cands.push(w); }    /* the opposite move on the other side */
  const h = e => M(litEq(e, s)), right = h(Lk);
  const it = item({ cat:"cs-next", q:`${lmoveSay(mv)}. Which line comes next?`, working:BIG(litEq(Lj, s)), mc:mcOf(right, shuffle(cands.map(h))), mcMath:true,
    why:why(`${lmoveSay(mv)}, to the <b>whole</b> of each side: ${MX(litEq(Lj, s))} becomes ${MX(litEq(Lk, s))}.`) });
  if(it.steps[0].opts.length < 3) return null;
  return withModel(it, q, { before:j });
}
/* ---- formula first: change the subject, then put the numbers in ---- */
function gCsUse(lv, q){
  if(!q) return null;
  const P = plan5(q), s = q.s, v = q.env[s], A = ans5(P);
  const sub = MX(sbjH(s) + " = " + lH(A, LOs(s)) + " = " + lH(A, LO({ env:q.env, s })) + " = " + pqH(v));
  const it = item({ cat:"cs-use", q:`${ctxP(q)}Make ${sbjH(s)} the subject of ${fH(q.eq, s)}. Then use your formula to find ${sbjH(s)} when ${envSay(q, q.env)}.`,
    lines:[`${M(sbjH(s))}${EQ}@F0@`, `<span class="whenL">So, with those numbers,</span>${M(sbjH(s))}${EQ}@F1@`],
    fields:[litF(q, P), num(v.q)], why:why(csWhy(q, P, `Put the numbers in: ${sub}.`)) });
  return withModel(it, q, lv === "sweet" ? "ans" : "first");
}
/* ---- check someone's formula with numbers ---- */
function gCsCheck(lv, q){
  if(!q) return null;
  const P = plan5(q), s = q.s, A = ans5(P), name = who();
  const mis = litMisAll(q, P).map(t => ({ E:t.end.R, v:lval(t.end.R, q.env) })).filter(m => m.v && !m.v.pk && readable(m.v) && m.v.q.d <= 6);
  const right = !mis.length || Math.random() < .4, pickd = right ? { E:A, v:q.env[s] } : pick(mis);
  const E = pickd.E, gv = pickd.v;
  const it = item({ cat:"cs-check", q:`${name} made ${sbjH(s)} the subject of ${fH(q.eq, s)} and got ${M(sbjH(s) + " = " + lH(E, LOs(s)))}. Check it with numbers that make the first formula true: ${envSay(q, q.env)} and ${M(sbjH(s) + " = " + pqH(q.env[s]))}.`,
    lines:[`<span class="whenL">${name}'s formula gives</span>${M(sbjH(s))}${EQ}@F0@`, `<span class="whenL">So is ${name}'s formula right?</span>@F1@`],
    fields:[num(gv.q), { t:"yn", ans:right ? "yes" : "no" }],
    why:why(`Put the numbers into ${name}'s formula: ${MX(sbjH(s) + " = " + lH(E, LO({ env:q.env, s })) + " = " + pqH(gv))}. ` +
      (right ? `That is ${M(sbjH(s) + " = " + pqH(q.env[s]))}, as it should be: the formula keeps it true.` : `But ${sbjH(s)} should be ${MX(pqH(q.env[s]))}, so the formula is wrong. It should be ${M(sbjH(s) + " = " + lH(A, LOs(s)))}.`)) });
  return withModel(it, q, "ans");
}
/* ---- spot the mistake: which line? ---- */
function gCsMistake(lv, q){
  if(!q) return null;
  const P = plan5(q), s = q.s, L = P.lines, Mv = P.moves;
  const tries = litMisAll(q, P).filter(t => t.kind === "one" || t.kind === "sign");
  if(!tries.length) return null;
  const t = pick(tries), j = t.j, lines = L.slice(0, j + 1).concat([t.line]), moves = Mv.slice(0, j + 1);
  let c = t.line;
  for(let k = j + 1; k < Mv.length; k++){ c = lapply(c, Mv[k], s); lines.push(c); moves.push(Mv[k]); }
  const end = lines[lines.length - 1]; if(!(end.L.t === "v" && end.L.s === s)) return null;
  const bad = j + 1, n = lines.length, name = who();
  let opts = []; for(let i = 1; i < n; i++) opts.push([`Line ${i + 1}`, i === bad]);
  if(opts.length > 4){ const lo = clamp(bad - 1 - Math.floor(Math.random() * 3), 1, n - 4); opts = opts.slice(lo - 1, lo + 3); }
  const say = t.kind === "one" ? `only one term was divided by ${MX(lH(t.mv.e, LOs("")))}: the whole side must be divided` : `${MX(lH(t.mv.e, LOs("")))} moved across without being taken away`;
  const it = item({ cat:"cs-mistake", q:`${name} made ${sbjH(s)} the subject of ${fH(q.eq, s)} and got ${M(sbjH(s) + " = " + lH(end.R, LOs(s)))}. Which line has the mistake?`,
    working:`<div class="wgridWrap">${litGrid(lines, moves, s, { num:true })}</div>`, mc:mcFixed(opts), mcRow:true,
    why:why(`Line ${bad + 1}: ${say}. Check with numbers: ${envSay(q, q.env)} give ${MX(sbjH(s) + " = " + fx2s(lfloat(end.R, fl(q.env))))}, but ${sbjH(s)} should be ${MX(pqH(q.env[s]))}.${csWhy(q, P).replace(/^Undo what was done[^:]*:/, " The working should go:")}`) });
  return withModel(it, q, { before:j });
}
const fx2s = v => Math.abs(v - Math.round(v)) < 1e-9 ? String(Math.round(v)).replace("-", "−") : "≈ " + (+v.toFixed(2)).toString().replace("-", "−");
/* the ten questions for a level (Change the subject) */
PLANS.subject = {
  sweet:[lv => gCsMove(lv, T5("one")), lv => gCsTwin(lv, T5("one")), lv => gCsSolve(lv, T5("one")), lv => gCsMove(lv, T5("two")), lv => gCsNext(lv, T5("two")),
    lv => gCsTwin(lv, T5("two")), lv => gCsSolve(lv, T5("two")), lv => gCsUse(lv, T5("one")), lv => gCsSolve(lv, T5(["one", "two"])), lv => gCsCheck(lv, T5(["one", "two"]))],
  mild:[lv => gCsMove(lv, T5("frac")), lv => gCsSolve(lv, T5("frac")), lv => gCsNext(lv, T5(["two", "frac"])), lv => gCsSolve(lv, T5("two")), lv => gCsUse(lv, T5("frac")),
    lv => gCsMistake(lv, T5(["two", "frac"])), lv => gCsSolve(lv, T5("frac")), lv => gCsTwin(lv, T5("frac")), lv => gCsCheck(lv, T5(["two", "frac"])), lv => gCsSolve(lv, T5(["one", "two"]))],
  medium:[lv => gCsSolve(lv, T5("pow")), lv => gCsMove(lv, T5("pow")), lv => gCsSolve(lv, T5("frac")), lv => gCsMistake(lv, T5(["pow", "two", "frac"])), lv => gCsUse(lv, T5("pow")),
    lv => gCsSolve(lv, T5("twice")), lv => gCsCheck(lv, T5(["frac", "two", "pow"])), lv => gCsNext(lv, T5("pow")), lv => gCsSolve(lv, T5("two")), lv => gCsMistake(lv, T5(["frac", "two"]))],
  spicy:[lv => gCsSolve(lv, T5("pow")), lv => gCsSolve(lv, T5("twice")), lv => gCsMistake(lv, T5(["pow", "frac", "two"])), lv => gCsUse(lv, T5("pow")), lv => gCsSolve(lv, T5("frac")),
    lv => gCsCheck(lv, T5(["pow", "frac"])), lv => gCsNext(lv, T5("twice")), lv => gCsSolve(lv, T5(["twice", "pow"])), lv => gCsMistake(lv, T5(["two", "frac", "pow"])), lv => gCsUse(lv, T5(["twice", "frac"]))]
};
