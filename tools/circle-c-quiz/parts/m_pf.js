/* =====================================================================
   CIRCLE PROOFS — what to draw in, which line comes next, a proof with
   gaps, a whole proof to write, a proof with a flaw, and what a proof
   may use. The proofs, their reasons and the lines that aren’t true are
   the teaching tool's own data (PRO, DRAW, FLAW).
   ===================================================================== */
const S1 = (s, v) => K4.PARTS(s, v);                                  /* a statement */
const T1 = s => K4.NB(K4.MH2(s));                                     /* a sentence with maths in it */
const RT = (r, p) => K4.NB(whyW(r, p));
const lineP = l => `${S1(l.s)}${l.by[0].r ? ` <span class="why">(${RT(l.by[0].r, l.by[0].p)})</span>` : ""}`;
const dotS1 = s => /[.?!]$/.test(s) ? s : s + ".";
const thOf = k => K4.THK[k];
/* a theorem in a sentence: "the theorem about …" */
const TN = { perp:"the perpendicular from the centre", mid:"the line from the centre to the midpoint of a chord", equal:"equal chords", cen:"the angle at the centre", semi:"the angle in a semicircle", same:"angles standing on the same arc", cyc:"opposite angles of a cyclic quadrilateral", ext:"the exterior angle of a cyclic quadrilateral",
  tanEq:"the two tangents from a point", altS:"the angle in the alternate segment", comC:"two circles that cross", tou:"circles that touch", chP:"two chords that cross", secP:"two secants", tanP:"a tangent and a secant" };
/* the task: what is given, what to prove, and the lines that are drawn in */
const taskOf = (R, instr, say) => `<span class="tk"><b>Given:</b> ${T1(R.given)}</span><span class="tk"><b>Prove:</b> ${T1(dotS1(R.prove))}</span>${say && !/^Nothing to draw/.test(say) ? `<span class="tk sy">${T1(K4.PLN(say))}</span>` : ""}<span class="qSm">${instr}</span>`;
/* a proof from the tool: "semi:1" = the second way */
function proofOf(level, spec){
  const [k, w0] = spec.split(":"), w = +w0 || 0, mq = K4.proofQ(k, w), z = mq.z;
  if(level === "sweet") z.rot = 0;
  const R = K4.derive(mq); return { k, w:R.w, P:R.P, R, mq, ids:K4.restOf(R.w, []) };
}
const freshSpec = L => pick(L);
/* the lines of a figure that are drawn, by name */
const segsOf = X => distinct(X.R.F.segs.concat(X.w.dseg).map(([a, b]) => a + b));
const ptsOf = X => K4.figPts(X.R.F, X.mq.z);
/* never true, or so nearly true that it would look true, on this figure */
const okWrong = (X, s) => { const P = ptsOf(X); return !K4.looksTrue(s, P, K4.letV(X.w.let || X.P.let, P)); };
/* why this reason doesn't fit this line (the tool's own answers) */
function whyNot(P, w, L, r, have){
  const c = K4.checkWhy(P, w, L, r, have); if(c.ok) return "";
  const cha = c.chain && c.chain.slice(0, -1).map((a, i) => `we proved the theorem about ${TN[a]} with the one about ${TN[c.chain[i + 1]]}`);
  return c.k === "early" ? `For that reason we first need ${K4.listAnd(c.miss.map(m => T1(w.by[m].s)))}.`
    : c.k === "loop" ? `That goes round in a circle: ${K4.listAnd(cha)}, the one we are proving here.`
    : c.k === "self" ? "That is what we are proving, so we can’t use it." : `“${cap(A_RS[r].t)}” doesn’t fit here: ${USEIT[r]}.`;
}
/* the reason to ask for: a line that repeats a step has the reason of that step, not "in the same way" */
const r0 = L => (L.by.find(b => b.r !== "way") || L.by[0]).r;
/* wrong reasons for a line: tempting, and really wrong. A later theorem would go round in a circle */
function wrongR(X, L, n, loop){
  const right = L.by.map(b => b.r), th = X.P.th && K4.THK[X.P.th], okR = k => A_RS[k] && k !== "look" && k !== "way" && !right.includes(k) && !(th && K4.THK[k] && K4.THK[k].n > th.n);
  const out = distinct(L.by.flatMap(b => K4.CONF[b.r] || []).concat(["given", "same", "iso", "line", "rad"])).filter(okR).slice(0, n);
  if(loop && th){ const later = K4.TH.filter(t => !out.includes(t.k) && (t.k === th.k || K4.restsOn(t.k, th.k))); if(later.length && out.length) out[out.length - 1] = pick(later.slice(0, 2)).k; }
  return out;
}

/* ---------- a gap in a statement: [before, what goes there, after, what doesn't] ---------- */
const permT = t => { const [a, b, c] = t.slice(1); return shuffle([a + c + b, b + a + c, c + b + a, b + c + a]).map(x => "△" + x); };
function sGap(X, L){
  const s = L.s; let m;
  const segs = segsOf(X), angs = distinct(X.w.L.concat(X.w.X).flatMap(l => l.s.match(/∠[A-Z]{3}/g) || [])), test = (pre, post) => W => W.filter(x => x && okWrong(X, pre + x + post));
  const rev = a => a.split("").reverse().join("");
  if((m = s.match(/^(△[A-Z]{3} [≡~] )(△[A-Z]{3})$/))) return [m[1], m[2], "", permT(m[2])];
  if((m = s.match(/^([A-Z]{2} ∥ )([A-Z]{2})$/))) return [m[1], m[2], "", shuffle(segs.filter(x => x !== m[2] && x !== rev(m[2]) && !m[1].includes(x)))];
  if((m = s.match(/^(∠[A-Z]{3} = )2 × (∠[A-Z]{3})$/))) return [m[1], "2 × " + m[2], "", [m[2], "½ × " + m[2]]];
  if((m = s.match(/^([A-Z]{2}\/[A-Z]{2} = )([A-Z]{2})\/([A-Z]{2})$/))){ const [a, b] = [m[2], m[3]]; return [m[1], `${a}/${b}`, "", [`${b}/${a}`, ...X.w.X.length ? [] : [], X.k === "tanP" ? "PB/PT" : "AB/CD"].filter((x, i, A) => A.indexOf(x) === i)]; }
  if((m = s.match(/^(P[A-Z] × P[A-Z] = )(P[A-Z]) × (P[A-Z])$/))) return [m[1], `${m[2]} × ${m[3]}`, "", [`${m[2]} × ${m[2][1]}${m[3][1]}`, `${m[2]} + ${m[3]}`]];
  if((m = s.match(/^(P[A-Z]² = )(P[A-Z]) × (P[A-Z])$/))) return [m[1], `${m[2]} × ${m[3]}`, "", [`${m[2]} × ${m[2][1]}${m[3][1]}`, `${m[2]} + ${m[3]}`]];
  if((m = s.match(/^(.+ = )(\{[^}]+\})$/)) && !/ = .* = /.test(s)){
    const pool = ["{x}", "{90-x}", "{180-x}", "{2x}", "{180-2x}"].concat(/y/.test(X.w.say) ? ["{y}", "{2y}", "{x+y}", "{2x+2y}"] : []);
    return [m[1], m[2], "", test(m[1], "")(shuffle(pool.filter(x => x !== m[2])))];
  }
  if((m = s.match(/^(.+ = )(90°|180°|360°)$/)) && !/ = .* = /.test(s)) return [m[1], m[2], "", ["90°", "180°", "360°", "60°"].filter(x => x !== m[2])];
  if((m = s.match(/^(∠[A-Z]{3} = )(∠[A-Z]{3})( = 90°)?$/))) return [m[1], m[2], m[3] || "", test(m[1], "")(shuffle(angs.filter(x => x !== m[2] && !m[1].includes(x))))];
  if((m = s.match(/^([A-Z]{2} = )([A-Z]{2})$/))) return [m[1], m[2], "", test(m[1], "")(shuffle(segs.filter(x => x !== m[2] && x !== rev(m[2]) && !m[1].includes(x) && !m[1].includes(rev(x)))))];
  return null;
}
function pGap(level, set){
  const X = proofOf(level, freshSpec(set)), n = level === "sweet" ? 2 : 3, L = X.ids.map(id => X.w.by[id]);
  const canS = L.map((l, i) => { const g = l.by[0].r === "com" ? null : sGap(X, l); return g && g[3].length >= 2 ? [i, g] : null; }).filter(Boolean), canR = L.map((l, i) => l.by[0].r && l.by[0].r !== "way" ? i : -1).filter(i => i >= 0);
  if(!canS.length || canR.length < 1) return null;
  const wantS = Math.min(level === "sweet" ? 1 : 2, canS.length), wantR = Math.min(level === "sweet" ? 2 : 3, canR.length);
  const S0 = shuffle(canS).slice(0, wantS).sort((a, b) => a[0] - b[0]), sl = S0.map(x => x[0]);
  let R0 = shuffle(canR.filter(i => !sl.includes(i))).slice(0, wantR); if(R0.length < wantR) R0 = R0.concat(shuffle(canR.filter(i => sl.includes(i))).slice(0, level === "sweet" ? 1 : wantR - R0.length)); R0.sort((a, b) => a - b);
  const slots = []; let loopAt = level === "mild" && X.P.th ? pick(R0) : -1;
  L.forEach((l, i) => {
    const g = S0.find(x => x[0] === i);
    if(g) slots.push({ i, k:"S", pre:g[1][0], right:g[1][1], post:g[1][2], opts:shuffle([g[1][1]].concat(g[1][3].slice(0, n))) });
    if(R0.includes(i)) slots.push({ i, k:"R", right:l.by[0].r, oks:l.by.filter(b => b.need.every(q => X.ids.includes(q))).map(b => b.r), opts:shuffle([l.by[0].r].concat(wrongR(X, l, n, i === loopAt))) });
  });
  const s = stepOf("pf-gap", "gap", { X, L, slots, fill:slots.map(() => null), act:0, litable:true });
  return proofItem(X, s, { cat:"pf-gap", key:"pf-" + X.k, q:taskOf(X.R, "Fill the gaps in the proof.", X.w.say) });
}
function proofItem(X, s, o){
  const it = itemOf(Object.assign({ eng:"pic", mq:X.mq, R:X.R, stop:"last", start:"given", same:true }, o), [], s);
  it.X = X; it.model = set => proofSteps(it, set); it.pic = picFor(it); return it;
}

/* ---------- which line comes next? ---------- */
function pNext(level, set){
  const X = proofOf(level, freshSpec(set)), ids = X.ids, hard = level === "medium" || level === "spicy";
  const at = shuffle(ids.map((id, i) => i).filter(i => i < ids.length - (ids.length > 3 ? 1 : 0) && i >= (hard ? 1 : 0)));
  for(const j of at){
    const have = ids.slice(0, j), next = ids.slice(j).filter(id => K4.canSay(X.w, X.w.by[id], have).ok), right = X.w.by[next[0]];
    const early = shuffle(ids.slice(j).filter(id => !K4.canSay(X.w, X.w.by[id], have).ok)).map(id => { const L = X.w.by[id], c = K4.canSay(X.w, L, have); return { h:S1(L.s), id, why:id === X.w.goal ? `That is what we want to prove. First we need ${K4.listAnd(c.miss.map(m => T1(X.w.by[m].s)))}.` : `Not yet. First we need to know that ${K4.listAnd(c.miss.map(m => T1(X.w.by[m].s)))}.` }; });
    const bad = shuffle(X.w.X.map((x, i) => ({ h:S1(x.s), id:"x" + i, why:`That isn’t always true. ${T1(x.why)}` })));
    /* a line that isn’t written yet but could be is not offered: only one answer is right */
    const opts = [{ h:S1(right.s), id:right.id, ok:true }].concat(bad.slice(0, early.length ? 1 : 2), early.slice(0, 2)).slice(0, 4); if(opts.length < 3 || (hard && !r0(right))) continue;
    const s = stepOf("pf-next", "pick", { X, have, opts:shuffle(opts), sel:null, sel2:null, right, litable:true, rs:hard ? inOrd(distinct([r0(right)].concat(wrongR(X, right, 3, !!X.P.th)))) : null, oks:right.by.filter(b => b.need.every(q => have.includes(q))).map(b => b.r) });
    const so = have.length ? `<ol class="pfL done">${have.map((id, i) => `<li class="pfRow" data-lit="${id}"><span class="pfN">${i + 1}</span><span class="pfS">${lineP(X.w.by[id])}</span></li>`).join("")}</ol>` : "";
    return proofItem(X, s, { cat:"pf-next", key:"pf-" + X.k, q:taskOf(X.R, have.length ? "The proof so far:" : "Which line can we write first?", X.w.say) + so + (have.length ? `<span class="qSm">Which line can we write next?</span>` : "") });
  }
  return null;
}

/* ---------- write the whole proof ---------- */
const DRAWK = {}; K4.DRAW.forEach((d, i) => { DRAWK[d.k] = i; });
function pBuild(level, set){
  const X = proofOf(level, freshSpec(set)), w = X.w, spicy = level === "spicy", all = w.L.filter(l => spicy || !l.opt);
  const bank = shuffle(all.map(l => ({ id:l.id, h:S1(l.s) })).concat(w.X.map((x, i) => ({ id:"x" + i, h:S1(x.s), x }))));
  /* one list of reasons for the whole proof: the ones it needs, tempting ones, and a theorem that would go round in a circle */
  const need = distinct(all.flatMap(l => l.by.map(b => b.r)).filter(r => r && r !== "way")), th = X.P.th && K4.THK[X.P.th], N = Math.max(spicy ? 8 : 6, need.length + 2);
  const okR = k => A_RS[k] && !need.includes(k) && k !== "look" && k !== "way" && !(th && K4.THK[k] && K4.THK[k].n > th.n);
  const more = distinct(shuffle(need.flatMap(k => (K4.CONF[k] || []).slice(0, 3)))).filter(okR), loops = th ? K4.TH.filter(t => t.k !== th.k && K4.restsOn(t.k, th.k)).map(t => t.k) : [];
  let pool = need.concat(more.slice(0, Math.max(1, N - need.length - (loops.length ? 1 : 0)))); if(loops.length) pool.push(loops[0]); pool = inOrd(distinct(pool));
  /* at Spicy the line to draw in is chosen first, where the tool has a choice for it */
  const D = spicy && DRAWK[X.k] != null && w === X.P.way[0] && w.dseg.length ? K4.DRAW[DRAWK[X.k]] : null, dopts = D ? shuffle(D.o.map((o, i) => ({ i, t:cap(o.t), v:o.v, say:o.say }))) : null;
  const s = stepOf("pf-write", "build", { X, bank, pool, rows:[], act:null, dopts, dsel:null, litable:true });
  return proofItem(X, s, { cat:"pf-write", key:"pf-" + X.k, q:taskOf(X.R, dopts ? "Choose what to draw in, and check it. Then write the proof: tap a line, and choose its reason. Some of the lines aren’t true." : "Write the proof: tap a line to add it, and choose its reason. Some of the lines aren’t true.", dopts ? "" : w.say) });
}

/* ---------- what should I draw in? ---------- */
function pDraw(level, i){
  const pool = K4.DRAW.map((d, j) => j).filter(j => level === "sweet" ? ["perp", "cen", "tanEq", "same", "chP"].includes(K4.DRAW[j].k) : level === "mild" ? !["bisTan", "par2", "coll"].includes(K4.DRAW[j].k) : level === "medium" ? !["perp", "tanEq"].includes(K4.DRAW[j].k) : ["altS", "tou", "coll", "par2", "bisTan", "tanP", "cyc", "comC"].includes(K4.DRAW[j].k));
  const j = pick(pool), mq = K4.drawQ(j); if(level === "sweet") mq.z.rot = 0;
  const R = K4.derive(mq), D = R.D, oks = D.o.filter(o => o.v === "ok" || o.v === "also");
  /* while it is only being tried, a line is drawn without what it gives */
  const R1 = Object.assign({}, R, { D:Object.assign({}, D, { o:D.o.map(o => Object.assign({}, o, { mk:"" })) }) });
  const it = MC({ cat:"pf-draw", eng:"pic", mq, R:R1, q:taskOf(R, `Which line would help?${oks.length > 1 ? " Two of these work: choose one." : ""}`), opts:D.o.map(o => `<span>${T1(cap(o.t))}</span>`), whys:D.o.map(o => T1(o.say)), ids:D.o.map((o, a) => a), stop:"last", start:"given", same:true, key:"dr-" + D.k,
    why:() => { const s = it.steps[0], c = s.sel == null ? null : D.o[s.opts[s.sel].id], g = c && (c.v === "ok" || c.v === "also") ? c : oks[0]; return `${c === g ? "" : `Draw in ${T1(g.t)}. `}${T1(g.say)}`; } });
  it.steps[0].opts.forEach(o => { const v = D.o[o.id].v; o.ok = v === "ok" || v === "also"; if(v === "loop") o.why = `We can’t use that one. ${o.why}`; });
  it.onPick = (q, a) => { q.trying = q.steps[0].opts[a].id; paintModel(); repic(q); };
  it.model = set => {
    const st = [{ id:"card" }, { id:set ? "given" : "try", t:"What we know", tip:set ? "What do we know, and what do we want to prove?" : "Which facts could we use if there were one more line? Tap a choice to see it on the figure.", dur:600, w:[] }];
    it.R = set ? R : R1;
    if(set){ const s = it.steps[0], c = s.sel != null ? s.opts[s.sel].id : null, bad = c != null && !(D.o[c].v === "ok" || D.o[c].v === "also"), g = c != null && !bad ? c : D.o.indexOf(oks[0]);
      if(bad) st.push({ id:"yours", t:"The line you chose", tip:T1(D.o[c].say), dur:1000, opt:c, w:[] });
      st.push({ id:"right", t:"A line that helps", tip:`${T1(cap(D.o[g].t))}: ${T1(D.o[g].say)}`, dur:1200, opt:g, w:[] });
      if(oks.length > 1){ const h = D.o.findIndex((o, a) => a !== g && (o.v === "ok" || o.v === "also")); st.push({ id:"also", t:"This works too", tip:`${T1(cap(D.o[h].t))}: ${T1(D.o[h].say)}`, dur:1200, opt:h, w:[] }); }
      const hb = K4.HAB.find(h => h[0] === D.h); if(hb) st[st.length - 1].tip += ` <b>${hb[1]}</b> ${hb[2]}`; }
    return st;
  };
  it.pic = picFor(it);
  return it;
}

/* ---------- spot the flaw ---------- */
const FKIND = [["r", "The line is true, but its reason doesn’t fit."], ["n", "The line isn’t always true."], ["y", "The line is true, but we can’t say it yet: something it needs is missing."], ["c", "It uses what we are trying to prove, so it goes round in a circle."]];
const fKind = f => f.lv === 1 ? "r" : f.lv === 2 ? "n" : f.lv === 4 ? "c" : ["perp", "tanEq"].includes(f.k) ? "y" : "n";
function pFlaw(level){
  const pool = K4.FLAW.filter(f => level === "medium" ? f.lv < 4 : f.lv === 4 || f.lv === 3), f = pick(pool), mq = K4.flawQ(f.i), R = K4.derive(mq), bad = R.bad;
  const s = stepOf("pf-flaw", "pick", { flaw:f, R, opts:bad.map((l, i) => ({ h:`${S1(l.s)}${l.r ? ` <span class="why">(${RT(l.r, l.p)})</span>` : ""}`, ok:i === f.at - 1, id:i + 1 })), keepOrder:true, nums:true, sel:null, sel2:null, rs:FKIND.map(x => x[0]), rsT:Object.fromEntries(FKIND), oks:[fKind(f)], litable:true, ask2:"What is wrong with it?" });
  const it = itemOf({ cat:"pf-flaw", eng:"pic", mq, R, stop:"last", start:"given", same:true, key:"fl-" + f.k, q:taskOf(R, "One line of this proof has a flaw. Which line goes wrong first? Tap it.", R.say) }, [], s);
  it.model = set => {
    const st = [{ id:"card", w:[] }, { id:"read", t:"Read the proof", tip:"Is each line true? Does its reason fit? Do we know it yet? Tap a line to see it on the figure.", dur:600, d:1, dm:1, w:[] }];
    if(set){ K4.buildSteps(); const src = {}; K4.ST.forEach(x => { src[x.id] = x; });
      st[1].id = "read"; st[1].tip = "Tap a line to see it on the figure.";
      st.push(Object.assign({}, src.why, { t:`The flaw is in line ${f.at}`, tip:T1(f.why), side:null }));
      if(src.loop) st.push(Object.assign({}, src.loop, { side:null }));
      const fx = R.ch.map(i => R.good[i - 1]).filter(Boolean), one = l => `${S1(l.s)}${l.r ? ` (${RT(l.r, l.p)})` : ""}`;
      st.push(Object.assign({}, src.fix, { side:null, tip:f.lv === 4 ? src.fix.tip : f.fxT ? T1(f.fxT) : fx.length ? `${fx.length > 1 ? "Change these lines" : "Change the line"}: ${fx.map(one).join("; ")}.` : src.fix.tip })); }
    return st;
  };
  s.start = "read"; it.start = "read"; it.pic = picFor(it);
  return it;
}

/* ---------- may a proof use this theorem? ---------- */
function pUse(){
  const who = pick(NAMESP), circ = Math.random() < .5, tn = k => `<b>${TN[k]}</b>`;
  let k, y, ch;
  if(circ){ const L = []; K4.TH.forEach(a => K4.TH.forEach(b => { const c = a !== b && K4.restsOn(a.k, b.k); if(c && c.length >= 2) L.push([b.k, a.k, c]); })); [k, y, ch] = pick(L); }
  else { const L = K4.TH.filter(t => t.use.length).flatMap(t => t.use.map(u => [t.k, u])); [k, y] = pick(L); ch = [y]; let u = y; while(K4.THK[u].use.length){ u = K4.THK[u].use[0]; ch.push(u); } }
  /* how we proved it: down to what we want to prove, or down to the facts we start with */
  const says = ch.slice(0, -1).map((a, i) => `our proof of ${i ? "that one" : "that theorem"} uses the one about ${tn(ch[i + 1])}`).concat(circ ? [] : [`our proof of ${ch.length > 1 ? "that one" : "that theorem"} uses only facts about radii and triangles`]);
  const opts = circ ? ["No: that would go round in a circle", "Yes: we have proved that theorem already", "Yes: every theorem here is true", "No: a proof can’t use another theorem"] : ["Yes: nothing in those proofs uses what we want to prove", "No: a proof can’t use another theorem", "No: that would go round in a circle", "Yes: we can use any theorem that is true"];
  return MC({ cat:"pf-use", q:`We want to prove this theorem: <span class="claim">${T1(K4.THK[k].full)}</span>${who} wants to use the theorem about ${tn(y)}. ${cap(K4.listAnd(says))}. May ${who} use it?`, opts, key:"us-" + k, why:() => circ ? "Follow the proofs back: they lead to the theorem we want to prove. So this proof would rest on itself, and it would prove nothing." : "Follow the proofs back: they never need the theorem we want to prove, so nothing goes round in a circle. (Being true isn’t enough. It has to be proved first, without this theorem.)" });
}
