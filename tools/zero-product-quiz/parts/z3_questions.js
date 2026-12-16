
/* =====================================================================
   THE QUESTIONS
   Every equation comes from the tool's own makers (makeQ), so the board can
   always draw it, with a filter for the level. Every item is one question and
   one answer.
   ===================================================================== */
let USED = new Set();
const LVI = { sweet:0, mild:1, medium:2, spicy:3 };
function fresh(make, keyOf){
  for(let t = 0; t < 400; t++){ let x = null; try { x = make(); } catch(e){ x = null; } if(x == null) continue; const k = keyOf(x); if(USED.has(k)) continue; USED.add(k); return x; }
  for(let t = 0; t < 60; t++){ let x = null; try { x = make(); } catch(e){ x = null; } if(x != null) return x; }
  return null;
}
const qKeyOf = q => q.tab + ":" + qSig(q);
/* a question from the tool's maker: tab, kind(s), a filter, and the method (tab 4) the model should use */
function toolQ(tab, kind, ok, door){
  return fresh(() => {
    S.door = door || "best"; VX = "x";
    const q = makeQ(tab, Array.isArray(kind) ? pick(kind) : kind);
    if(!q || (ok && !ok(q))) return null;
    const R = derive(q); if(!R) return null;
    q._R = R; q._door = S.door;
    return q;
  }, qKeyOf);
}
const doneQ = () => { S.door = "best"; VX = "x"; S.set.tryv = false; };
/* tab 1 at Sweet and Mild: the model tries some values of x first (most x give an area that isn't 0) */
const tryOn = lv => { S.set.tryv = LVI[lv] <= 1; };

/* ---- one question = one item ---- */
const SLOTS = { pr:2, abc:3 };
function item(o){
  let base = 0;
  (o.fields || []).forEach(f => { f.base = base; base += SLOTS[f.t] || 1; if(f.t === "cp") f.plane = o.plane; });
  const s = { t:o.mc ? "mc" : "fields", fields:o.fields || [], opts:o.mc || null, cat:o.cat, why:o.why,
    vals:[], first:null, last:false, marks:null, nudges:0, nudgeText:null, sel:null, fixText:null, skipped:false };
  const it = Object.assign({ settled:false, correct:false, mStep:1, seen:false, lines:[], modelOpen:false, modelUsed:false, mq:null, view:null, vx:VX }, o, { steps:[s] });
  return it;
}
const why = h => () => h;
/* the model: the question's own board, stopped (before checking) at stop; the first view; graphOpen when the graph is in the card anyway */
function withModel(it, q, stop, o){
  o = o || {};
  if(!q) return it;
  if(!q._R){ S.door = q._door || "best"; q._R = derive(q); S.door = "best"; }
  if(!q._R) return it;
  const hasA = q._R.ST.some(s => s.ar);
  return Object.assign(it, { mq:q, _q:q, R:q._R, door:q._door || "best", stop:stop || "answer", view:o.view || (hasA ? "area" : "work"), hasArea:hasA,
    lockGraph:!o.graphOpen, mStep0:1, mStep:1, vx:q.vx || "x" });
}
function mcOf(right, wrongs, n){
  const seen = new Set([right]), opts = [{ h:right, ok:true }];
  wrongs.forEach(w => { if(w && opts.length < (n || 4) && !seen.has(w)){ seen.add(w); opts.push({ h:w, ok:false }); } });
  return shuffle(opts);
}
const mcFixed = opts => opts.map(([h, ok]) => ({ h, ok:!!ok }));
const num = (ans, o) => Object.assign({ t:"num", ans, slips:[] }, o || {});
const yn = ans => ({ t:"yn", ans });
const setF = (xs, o) => Object.assign({ t:"set", ans:xs, mode:"exact", slips:[] }, o || {});
const prF = (u, v, o) => Object.assign({ t:"pr", ans:[u, v] }, o || {});
const fxF = (poly, o) => Object.assign({ t:"fx", poly }, o || {});
const eqfF = (poly, o) => Object.assign({ t:"eqf", poly }, o || {});
const abcF = (a, b, c, o) => Object.assign({ t:"abc", ans:[a, b, c] }, o || {});
const XS_ARE = `@F0@`;

/* ---- the maths in the card ---- */
const M = h => `<span class="nw">${h}</span>`;
const eqC = (L, R) => `<span class="eqC"><span class="sL">${L}</span><span class="op">=</span><span class="sR">${R}</span></span>`;
const P1Of = q => ({ a:q.p.a, b:q.p.b, c:q.p.c });
function eqOf(q){
  if(q.tab === 1) return eqC(prodH(q.f1, q.f2), numH(Q(q.k)));
  if(q.tab === 4){
    if(q.red) return eqC(`${LV("x")}<sup>4</sup><span class="op">${q.u.b < 0 ? "−" : "+"}</span>${Math.abs(q.u.b)}${LV("x")}<sup>2</sup><span class="op">+</span>${q.u.c}`, "0");
    return eqC(polyH(P1Of(q)), numH(Q(q.p.k)));
  }
  return eqC(polyH(q.L), polyH(q.R));
}
const mN = v => v < 0 ? "−" + Math.abs(v) : String(v);
const pN = v => v < 0 ? `(−${Math.abs(v)})` : String(v);
/* the answers of a question: numbers (to mark) and HTML (to show) */
function ansOf(q){
  if(q.tab !== 4) return { xs:q.roots.map(qv), H:q.roots.map(r => numH(r)), exact:true };
  if(q.red) return { xs:q.xs4.slice(), H:q.xs4.map(v => numH(Q(v))), exact:true };
  if(!q.nSol) return { xs:[], H:[], none:true, exact:true };
  const fa = formulaAns(q.std);
  if(fa.exact) return { xs:fa.xs.map(qv), H:fa.xs.map(r => numH(r)), exact:true };
  return { xs:fa.xs.slice().sort((u, v) => u - v), H:[fa.h], pm:true, exact:false };
}
const ansList = (H, v) => H.length ? H.map(s => `${LV(v || "x")} = ${s}`).join(` <span class="orW">or</span> `) : "no answer";
const fix2 = v => (Math.round(v * 100) / 100 < 0 ? "−" : "") + Math.abs(Math.round(v * 100) / 100).toFixed(2);
/* the working that solves it, for the feedback at Spicy (no model): the tool's own rows */
function solH(R){
  if(!R || (typeof QZ !== "undefined" && QZ.levelKey !== "spicy")) return "";
  const rows = R.WR.filter(r => r.t !== "story" && r.t !== "htab" && r.t !== "ans" && !(r.t === "note" && /spec|pairs|alt/.test(r.cls || "")));
  return `<div class="wg solWg">${rows.map(r => rowHTML(Object.assign({}, r, { s:0, dl:0, sR:r.sR == null ? null : 0 }))).join("")}</div>`;
}
/* the slips: the answers a student gives when a sign is not changed, or a factor's number is not divided */
function zpSlips(g1, g2){
  const fs = sameF(g1, g2) ? [g1] : [g1, g2], out = [];
  const r = f => qv(fRoot(f));
  const sgn = f => f.b ? f.b / f.a : null, nod = f => f.a !== 1 && f.b ? -f.b : null;
  const msgS = f => `Look at the signs: ${fH(f)} = 0 when ${LV("x")} = ${numH(fRoot(f))}. The sign changes when the number moves across.`;
  const msgD = f => `${fH(f)} = 0 means ${f.a}${LV("x")} = ${mN(-f.b)}: divide by ${f.a} too, so ${LV("x")} = ${numH(fRoot(f))}.`;
  const add = (vals, msg) => { if(vals.some(v => v == null)) return; out.push({ vals, msg }); };
  if(fs.length === 1){ const f = fs[0]; add([sgn(f)], msgS(f)); add([nod(f)], msgD(f)); return out; }
  const [a, b] = fs;
  add([sgn(a), sgn(b)], msgS(a.b ? a : b)); add([sgn(a), r(b)], msgS(a)); add([r(a), sgn(b)], msgS(b));
  add([nod(a), r(b)], msgD(a)); add([r(a), nod(b)], msgD(b)); add([nod(a), nod(b)], msgD(a.a !== 1 ? a : b));
  return out;
}
/* the field for "every answer" of a question, with the slips that question invites */
function zSet(q, o){
  o = o || {};
  const A = ansOf(q), g1 = q.g1, g2 = q.g2;
  const has0 = A.xs.some(x => Math.abs(x) < 1e-9);
  const sl = g1 && g2 ? zpSlips(g1, g2) : [];
  if(q.tab === 1 && q.k){ const a1 = (q.k - q.f1.b) / q.f1.a, a2 = (q.k - q.f2.b) / q.f2.a;
    sl.push({ vals:[a1, a2], msg:`Only 0 works like that: if ${fH(q.f1)} = ${mN(q.k)}, the other bracket would have to be 1 for the product to be ${mN(q.k)}. Make the right side 0 first, then factorise.` }); }
  const dots = q.tab === 2 && q.kind === "dots";
  return setF(A.xs, Object.assign({ slips:sl,
    oneMsg:has0 ? `${LV("x")} = 0 is an answer too: ${LV("x")} is a factor, and it can be 0. (Never divide by ${LV("x")}: it loses this answer.)`
      : dots ? `Two numbers square to ${q.std ? -q.std.c : ""}: a positive one and a negative one.` : "One of the answers is missing: a product is 0 if EITHER factor is 0.",
    extraMsg:`Both brackets are the same, so there is only one answer.`,
    noneMsg:"There is no answer: the parabola never meets the x-axis." }, o));
}
const zWhy = (q, extra) => () => { const A = ansOf(q); return `${A.none ? "No answer." : (A.pm ? M(`${LV(q.vx || "x")} = ${A.H[0]}`) + ` (about ${A.xs.map(fix2).join(" and ")})` : ansList(A.H, q.vx)) + "."} ${extra || ""} ${solH(q._R)}`; };

/* ---- a graph in the card (the left side, once it is = 0): read where it meets the x-axis ---- */
const STEPS_N = [1, 2, 5, 10, 20, 25, 50, 100, 200];
function planeOf(P, xs, o){
  o = o || {};
  const h = -P.b / (2 * P.a);
  let x0 = Math.floor(Math.min(0, h - 3, ...xs.map(x => x - 1.5))), x1 = Math.ceil(Math.max(0, h + 3, ...xs.map(x => x + 1.5)));
  while(x1 - x0 < 8){ x0--; if(x1 - x0 < 8) x1++; }
  const ys = [0, pVal(P, h)];
  for(let i = 0; i <= 40; i++) ys.push(pVal(P, x0 + (x1 - x0) * i / 40));
  let lo = Math.min(...ys), hi = Math.max(...ys);
  const span = Math.max(Math.abs(pVal(P, h)) * 2.2, 6);
  if(P.a > 0) hi = Math.min(hi, Math.max(0, pVal(P, h)) + span); else lo = Math.max(lo, Math.min(0, pVal(P, h)) - span);
  const pad = Math.max(1, (hi - lo) * .08);
  return Object.assign({ curves:[{ s:fnS(fnPoly(P)), col:"e1", lab:polyH(P) }], view:{ x0, x1, y0:Math.floor(lo - pad), y1:Math.ceil(hi + pad) } }, o);
}

/* =====================================================================
   ZERO PRODUCT AND MONIC (tabs 1 and 2: MA5-EQU-P-01)
   ===================================================================== */
const posR = q => q.roots.every(r => qv(r) > 0);
const smallR = (q, m) => q.roots.every(r => Math.abs(qv(r)) <= (m || 9));
const SIGN = { sweet:posR, mild:q => true, medium:q => q.roots.some(r => qv(r) < 0), spicy:q => true };
/* a product of factors = 0: solve */
function zSolveProd(lv, kinds){
  tryOn(lv);
  const q = toolQ(1, kinds || ["two"], q => !q.k && (LVI[lv] ? true : posR(q) || q.roots.some(r => qv(r) === 0)) && smallR(q)); if(!q) return null;
  const sq = sameF(q.f1, q.f2);
  const it = item({ cat:"zp-product", q:`Solve. ${sq ? "" : "Give every answer."}`, working:M(eqOf(q)), lines:[XS_ARE], fields:[zSet(q)],
    why:zWhy(q, sq ? `Both brackets are ${fH(q.f1)}, so there is one answer.` : `A product is 0 only if a factor is 0: ${fH(q.f1)} = 0 or ${fH(q.f2)} = 0.`) });
  doneQ();
  return withModel(it, q, "answer");
}
/* is x = a an answer? (the slip: the number in the bracket, with its sign) */
function zIsSol(lv, trap){
  tryOn(lv);
  const q = trap ? toolQ(1, "trap", q => smallR(q)) : toolQ(1, ["two", "x"], q => !q.k && (LVI[lv] ? true : posR(q) || q.roots.some(r => qv(r) === 0)));
  if(!q) return null;
  let a, ok;
  if(trap){ const bad = (q.k - q.f1.b) / q.f1.a; a = Math.random() < .6 ? bad : qv(pick(q.roots)); ok = q.roots.some(r => Math.abs(qv(r) - a) < 1e-9); }
  else { const f = pick([q.f1, q.f2].filter(f => f.b)); const right = qv(fRoot(f)); ok = Math.random() < .5; a = ok ? right : -right; if(!ok && Math.abs(a - right) < 1e-9) ok = true; }
  const f1v = q.f1.a * a + q.f1.b, f2v = q.f2.a * a + q.f2.b;
  const it = item({ cat:"zp-product", q:`Is ${M(`${LV("x")} = ${mN(a)}`)} a solution of this equation?`, working:M(eqOf(q)), lines:[`@F0@`], fields:[yn(ok ? "yes" : "no")],
    why:why(`Put ${LV("x")} = ${mN(a)} in: ${pN(f1v)} × ${pN(f2v)} = ${mN(f1v * f2v)}${ok ? `, which is ${mN(q.k)}. Yes.` : `, not ${mN(q.k)}. No.`}${trap && !ok ? ` (Making ${fH(q.f1)} = ${mN(q.k)} doesn't make the product ${mN(q.k)}: only 0 works like that.)` : !ok ? ` ${fH(pick([q.f1, q.f2].filter(f => f.b)))} = 0 needs the opposite sign.` : ""}`) });
  doneQ();
  return withModel(it, q, "answer");
}
/* two numbers that multiply to c and add to b (the middle of the area model) */
function zPair(lv){
  const q = toolQ(2, "two", q => q.std.c !== 0 && (LVI[lv] ? true : q.std.c > 0) && Math.abs(q.std.c) <= (LVI[lv] ? 48 : 30)); if(!q) return null;
  const P = q.std, [m, n] = q.fac.n != null ? [q.fac.m, q.fac.n] : [0, 0];
  const it = item({ cat:"zp-factor", q:`To factorise ${M(polyH(P))}: find two numbers that <b>multiply to ${mN(P.c)}</b> and <b>add to ${mN(P.b)}</b>.`,
    lines:[`@F0@`], fields:[prF(m, n, { c:P.c, b:P.b })],
    why:why(`${pN(m)} × ${pN(n)} = ${mN(P.c)} and ${pN(m)} + ${pN(n)} = ${mN(P.b)}. So ${polyH(P)} = ${prodH(q.g1, q.g2)}.`) });
  doneQ();
  return withModel(it, q, "before:split|sides");
}
/* factorise (typed) */
function zFactor(lv){
  const q = toolQ(2, LVI[lv] >= 2 ? ["two", "two", "dots", "cf"] : ["two", "two", "sq"], q => q.std.c !== 0 && (LVI[lv] >= 2 ? q.roots.some(r => qv(r) < 0) : true)); if(!q) return null;
  const P = q.std;
  const it = item({ cat:"zp-factor", q:`Factorise.`, working:M(polyH(P)), lines:[`@F0@`], fields:[fxF([P.c, P.b, P.a])],
    why:why(`${P.c ? `Two numbers that multiply to ${mN(P.c)} and add to ${mN(P.b)}: ${mN(q.fac.m)} and ${mN(q.fac.n)}.` : `${LV("x")} is in every term.`} ${M(`${polyH(P)} = ${prodH(q.g1, q.g2)}`)}. Expand it to check.`) });
  doneQ();
  return withModel(it, q, "before:split|sides");
}
/* factorise first, then solve */
function zSolveTri(lv, kinds){
  const sign = SIGN[lv];
  const q = toolQ(2, kinds || ["two"], q => !q.ctx && sign(q) && smallR(q)); if(!q) return null;
  const R0 = q.R, moved = !pZero(R0);
  const it = item({ cat:moved ? "zp-zero" : "zp-solve", q:moved && LVI[lv] <= 1 ? "Solve. Make one side 0 first." : "Solve. Give every answer.",
    working:M(eqOf(q)), lines:[XS_ARE], fields:[zSet(q)],
    why:zWhy(q, `${moved ? `Make one side 0: ${polyH(q.std0)} = 0. ` : ""}${M(`${prodH(q.g1, q.g2)} = 0`)}, so ${q.roots.length === 1 ? `${fH(q.g1)} = 0` : `${fH(q.g1)} = 0 or ${fH(q.g2)} = 0`}.`) });
  doneQ();
  return withModel(it, q, "answer");
}
/* read the answers off the graph of the left side */
function zRead(lv){
  const q = toolQ(2, "two", q => posR(q) && smallR(q, 6) && Math.abs(q.std.c) <= 20); if(!q) return null;
  const P = q.std, xs = q.roots.map(qv);
  const it = item({ cat:"zp-solve", q:`The graph of ${M(`${LV("y")} = ${polyH(P)}`)} is drawn. Use it to solve the equation.`, working:M(eqOf(q)), plane:planeOf(P, xs),
    lines:[XS_ARE], fields:[zSet(q, { oneMsg:"The graph meets the x-axis twice: there are two answers." })],
    why:why(`The graph meets the ${LV("x")}-axis (where ${LV("y")} = 0) at ${ansList(q.roots.map(r => numH(r)))}. Check: ${M(`${polyH(P)} = ${prodH(q.g1, q.g2)}`)}.`) });
  it.ringPts = xs.map(x => ({ x, y:0 }));
  doneQ();
  return withModel(it, q, "answer", { graphOpen:true, view:"graph" });
}
/* a product = a number that isn't 0 */
function zTrap(lv){
  const q = toolQ(1, "trap", q => smallR(q) && Math.abs(q.k) <= (LVI[lv] >= 3 ? 30 : 20)); if(!q) return null;
  const it = item({ cat:"zp-zero", q:`Solve. Give every answer.`, working:M(eqOf(q)), lines:[XS_ARE], fields:[zSet(q)],
    why:zWhy(q, `The right side isn't 0, so expand and make one side 0 first: ${M(`${polyH(q.std)} = 0`)}, then ${M(`${prodH(q.g1, q.g2)} = 0`)}.`) });
  doneQ();
  return withModel(it, q, "answer");
}
/* spot the mistake: ? × ? = 8 */
function zTrapMC(lv){
  const q = toolQ(1, "trap", q => smallR(q) && Math.abs(q.k) <= 20); if(!q) return null;
  const who = pick(["Kai", "Ava", "Leo", "Mia", "Zoe", "Sam"]);
  const a1 = (q.k - q.f1.b) / q.f1.a, a2 = (q.k - q.f2.b) / q.f2.a;
  const R = `Only 0 works like that: make the right side 0 first, then factorise`;
  const it = item({ cat:"zp-mistake", q:`${who} solved this equation by writing ${M(`${fH(q.f1)} = ${mN(q.k)}`)} or ${M(`${fH(q.f2)} = ${mN(q.k)}`)}, so ${M(`${LV("x")} = ${mN(a1)}`)} or ${M(`${LV("x")} = ${mN(a2)}`)}. What went wrong?`,
    working:M(eqOf(q)), mc:mcOf(R, [`Nothing: ${who}'s answers are right`, `${who} should have divided both sides by ${mN(q.k)} first`, `Only one bracket can equal ${mN(q.k)}, so there is one answer`]),
    why:why(`Try ${who}'s ${LV("x")} = ${mN(a1)}: ${pN(q.f1.a * a1 + q.f1.b)} × ${pN(q.f2.a * a1 + q.f2.b)} = ${mN((q.f1.a * a1 + q.f1.b) * (q.f2.a * a1 + q.f2.b))}, not ${mN(q.k)}. ${mN(q.k)} can be made in many ways, but 0 only by a 0. ${M(`${polyH(q.std)} = 0`)} gives ${ansList(q.roots.map(r => numH(r)))}.`) });
  doneQ();
  return it;
}
/* spot the mistake: ÷ x */
function zDivMC(lv){
  const b = pick([-7, -6, -5, -4, -3, 2, 3, 4, 5, 6, 7, 8]), k = Math.random() < .5 ? 1 : pick([2, 3]);
  const who = pick(["Mia", "Leo", "Ava", "Kai", "Noah", "Ella"]);
  const L = `${k === 1 ? "" : k}${LV("x")}<sup>2</sup>`, Rr = `${mN(k * b)}${LV("x")}`;
  const R = `${who} lost the answer ${LV("x")} = 0: never divide by something that could be 0`;
  const it = item({ cat:"zp-mistake", q:`${who} solved ${M(`${L} = ${Rr}`)} by dividing both sides by ${k === 1 ? LV("x") : k + LV("x")}, and got ${M(`${LV("x")} = ${mN(b)}`)}. What went wrong?`,
    mc:mcOf(R, [`Nothing: ${LV("x")} = ${mN(b)} is the only answer`, `${who} should take the square root of both sides`, `${who} should have divided by ${mN(k * b)} instead`]),
    why:why(`Make one side 0: ${M(`${polyH({ a:k, b:-k * b, c:0 })} = 0`)}, so ${M(`${k === 1 ? "" : k}${LV("x")}(${LV("x")}<span class="op">${b < 0 ? "+" : "−"}</span>${Math.abs(b)}) = 0`)}: ${LV("x")} = 0 or ${LV("x")} = ${mN(b)}. Dividing by ${LV("x")} loses ${LV("x")} = 0, because you can't divide by 0.`) });
  return it;
}
/* the first move */
function zFirstMove(lv){
  const q = toolQ(2, "moved", q => q.R.c && !q.R.a && !q.R.b && q.L.b && !q.L.c); if(!q) return null;
  const c = q.R.c;
  const R = `${c > 0 ? "Take" : "Add"} ${Math.abs(c)} ${c > 0 ? "from" : "to"} both sides, so one side is 0`;
  const it = item({ cat:"zp-zero", q:`What is the best first move to solve this equation?`, working:M(eqOf(q)),
    mc:mcOf(R, [`Factorise: ${M(`${LV("x")}(${fH({ a:1, b:q.L.b })}) = ${mN(c)}`)}, so ${LV("x")} = ${mN(c)} or ${M(`${fH({ a:1, b:q.L.b })} = ${mN(c)}`)}`, `Divide both sides by ${LV("x")}`, `Take the square root of both sides`]),
    why:why(`The zero product only works when one side is 0. ${M(`${polyH(q.std)} = 0`)}, then ${M(`${prodH(q.g1, q.g2)} = 0`)}: ${ansList(q.roots.map(r => numH(r)))}.`) });
  doneQ();
  return withModel(it, q, "before:move");
}
/* word problems: does it fit? */
function zWord(lv, sid){
  const q = toolQ(2, "word", q => q.ctx && (!sid || q.ctx.s === sid)); if(!q) return null;
  const st = STORIES.find(z => z.id === q.ctx.s), o = q.ctx.o;
  let it;
  if(q.ctx.s === "rect"){
    const w = qv(q.keep[0]), bad = q.roots.map(qv).find(x => x < 0);
    it = item({ cat:"zp-word", story:st.text(o), q:`${st.let(o)} Write an equation, solve it, and give the width.`, lines:[`width = @F0@ m`],
      fields:[num(Q(w), { int:true, slips:bad != null ? [{ v:Q(bad), msg:`That's the other answer of the equation, but a width can't be negative.` }, { v:Q(-bad), msg:`Check: ${-bad} × ${-bad + o.d} isn't ${o.area}.` }] : [] })],
      why:why(`${M(`${LV("x")}(${LV("x")} + ${o.d}) = ${o.area}`)}, so ${M(`${polyH(q.std)} = 0`)}, ${M(`${prodH(q.g1, q.g2)} = 0`)}: ${LV("x")} = ${w} or ${LV("x")} = ${mN(bad)}. A width can't be negative, so the width is ${w} m. Check: ${st.chk(o, w)} ✓`) });
  } else {
    const ks = q.keep.map(qv);
    it = item({ cat:"zp-word", story:st.text(o), q:`${st.let(o)} Solve, then give <b>every</b> value the smaller number could have.`, lines:[XS_ARE],
      fields:[setF(ks, { oneMsg:`Negative numbers can multiply to ${o.pr} too: there are two answers.` })],
      why:why(`${M(`${LV("x")}(${LV("x")} + 1) = ${o.pr}`)}, so ${M(`${polyH(q.std)} = 0`)}, ${M(`${prodH(q.g1, q.g2)} = 0`)}. Both fit: ${ks.map(x => st.ans(o, x)).join(", or ")}.`) });
  }
  doneQ();
  return withModel(it, q, "answer");
}
/* an equation with given answers */
function zFromAns(lv, nm){
  let f1, f2;
  if(nm){ const a = pick([2, 3, 5]); let b; do { b = rnd(-7, 7); } while(!b || b % a === 0); f1 = { a, b }; f2 = { a:1, b:rnd(-6, 6) || 2 }; }
  else if(Math.random() < .2){ f1 = f2 = { a:1, b:pick([-6, -5, -4, -3, 3, 4, 5]) }; }
  else { const r1 = rnd(-7, 8) || 3; let r2; do { r2 = rnd(-7, 8); } while(!r2 || r2 === r1); f1 = { a:1, b:-r1 }; f2 = { a:1, b:-r2 }; }
  const P = fMul(f1, f2), rs = (sameF(f1, f2) ? [fRoot(f1)] : [fRoot(f1), fRoot(f2)]).sort((u, v) => qv(u) - qv(v));
  const one = rs.length === 1;
  const it = item({ cat:nm ? "nm-back" : "zp-back", q:`Write a quadratic equation whose ${one ? "only answer is" : "answers are"} ${rs.map(r => M(`${LV("x")} = ${numH(r)}`)).join(" and ")}.${nm ? " Use whole numbers." : ""}`,
    lines:[`@F0@`], fields:[eqfF([P.c, P.b, P.a], { roots:rs.map(qv) })],
    why:why(`Work backwards: ${rs.map(r => `${LV("x")} = ${numH(r)}`).join(" and ")} come from ${M(`${prodH(f1, f2)} = 0`)}${one ? " (the same bracket twice)" : ""}. Expanded: ${M(`${polyH(P)} = 0`)}. Any number times this works too.`) });
  return it;
}
/* the c for one answer */
function zOneC(lv){
  const h = pick([-6, -5, -4, -3, 3, 4, 5, 6, 7]), b = 2 * h;
  const it = item({ cat:"zp-back", q:`For which value of ${LV("c")} does this equation have <b>exactly one</b> answer?`,
    working:M(eqC(`${LV("x")}<sup>2</sup><span class="op">${b < 0 ? "−" : "+"}</span>${Math.abs(b)}${LV("x")}<span class="op">+</span>${LV("c")}`, "0")),
    lines:[`${LV("c")} = @F0@`], fields:[num(Q(h * h), { slips:[{ v:Q(Math.abs(h)), msg:`One answer means a perfect square: (${LV("x")} ${h < 0 ? "−" : "+"} ${Math.abs(h)})². What does that expand to?` }, { v:Q(b * b), msg:`Half of ${mN(b)}, then square it.` }] })],
    why:why(`One answer means both brackets are the same: ${M(`(${fH({ a:1, b:h })})<sup>2</sup> = ${polyH({ a:1, b, c:h * h })}`)}. So ${LV("c")} = ${h * h}. (Or: ${LV("b")}<sup>2</sup> − 4${LV("a")}${LV("c")} = 0.)`) });
  return it;
}
