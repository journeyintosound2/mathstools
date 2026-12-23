  /* =====================================================================
     CIRCLE PROOFS — the paper's sections
     (tools/circle-c-quiz/ws/proofs.js). The proofs, the reasons, what to
     draw in and the flawed proofs are the teaching tool's own data; the
     number questions are the makers of the Which Theorem? quiz.
     What should I draw in? (A), put the lines in order (B), prove the
     theorem (C), use the theorems to prove something new (D), which
     theorem? one step (E) and several (F), with a number, then with x (G),
     find the flaw (H), may a proof use it? (I), know the theorems (J).
     In C and D the frame fades: gaps and a bank, more gaps, every second
     part, then blank lines and nothing drawn in.
     ===================================================================== */
  const PSZ = { W:430, H:300 }, Mv = s => `<span class="mv">${s}</span>`;
  /* a figure with exactly what is asked for on it: { d, dm, on, cur, opt, lit } */
  function picW(mq, R, st, o){
    ENG.pic.reset();
    return picP("pic", mq, R, "given", Object.assign({ maskV:{} }, PSZ, o || {}, { ready:() => {
      const T = K4.ST; T.length = 0; T.push({ id:"card", w:[] }, Object.assign({ on:[], d:0, dm:0 }, st || {}, { id:"given", t:"", tip:"", dur:1, w:[], side:null }));
      Object.keys(K4.IDX).forEach(k => delete K4.IDX[k]); K4.IDX.card = 0; K4.IDX.given = 1; } }));
  }
  const askP = (R, instr) => `<div class="tkP"><b>Given:</b> ${T1(R.given)}</div><div class="tkP"><b>Prove:</b> ${T1(dotS1(R.prove))}</div>${instr ? `<div class="tkI">${instr}</div>` : ""}`;
  const whyL = l => l.by[0].r ? RT(l.by[0].r, l.by[0].p) : rowNote(l);
  const solP = (X, o) => `<div class="kP">${X.ids.map((id, i) => { const l = X.w.by[id]; return `<div class="kL"><span class="kn">${i + 1}</span><span class="pfS">${S1(l.s)}</span><span class="why">(${whyL(l)})</span></div>`; }).join("")}</div>`;
  const drawSay = w => /^Nothing to draw/.test(w.say) ? "" : T1(K4.PLN(w.say));
  const otherWay = X => X.P.way.length > 1 && !X.P.rid ? `There is another proof: ${lc(X.P.way[X.w === X.P.way[0] ? 1 : 0].name).replace(/^o (in|out)side/, "with O $1side")}.` : "";
  /* a proof that isn't on this paper yet: the worked example's counts as used */
  /* where a list starts on this paper: somewhere else each time */
  const from = (used, id, L) => { const k = "s" + id; if(used[k] == null) used[k] = rnd(0, 99); return (used[k] + nth(used, id)) % L.length; };
  const nextOf = (used, id, pre, L, more) => { const c = from(used, id, L); return L.slice(c).concat(L, more || []).find(x => !used.has(pre + x)) || L[c]; };
  function pickP(used, sec, level, LISTS){
    const L = LISTS[level], c = from(used, sec + level, L), skip = OPTS.exOn && !LISTS.rid ? ["perp"] : [], all = L.concat(...["sweet", "mild", "medium", "spicy"].map(k => LISTS[k]));
    const base = s => s.split(":")[0], k = L.slice(c % L.length).concat(all).find(x => !skip.includes(base(x)) && !used.has("P:" + base(x))) || L.filter(x => !skip.includes(base(x)))[c % L.length] || L[0];
    used.add("P:" + base(k)); return proofOf(level, k);
  }
  /* a gap as words for the paper */
  const GP = w => `<span class="gp${w ? " " + w : ""}"></span>`;
  const rowP = (n, s, r, cls) => `<div class="pfL${cls ? " " + cls : ""}"><span class="pfN">${n}</span>${s}${r}</div>`;
  const RB = w => `<span class="pfB">(<span class="ln rs"></span>)</span>`, RT_ = l => `<span class="pfT">(${whyL(l)})</span>`;

  /* ---------- A: what should I draw in? ---------- */
  const DLV = { sweet:["perp", "tanEq", "same", "cen"], mild:["cen", "chP", "altS", "cyc", "secP"], medium:["altS", "tou", "comC", "tanP", "cyc"], spicy:["bisTan", "coll", "par2", "altS", "tou"] };
  function wDraw(level, i, o, used){
    const L = DLV[level].filter(k => DRAWK[k] != null), c = from(used, "A" + level, L), all = L.slice(c % L.length).concat(L, Object.keys(DRAWK)), k = all.find(x => !used.has("D:" + x)) || L[c % L.length]; used.add("D:" + k);
    const mq = K4.drawQ(DRAWK[k]); if(level === "sweet") mq.z.rot = 0;
    const R = K4.derive(mq), D = R.D, O_ = shuffle(D.o.map((x, a) => ({ a, t:cap(x.t), v:x.v, say:x.say }))), good = O_.filter(x => x.v === "ok" || x.v === "also"), g = good.find(x => x.v === "ok"), let_ = x => MCLET[O_.indexOf(x)];
    return { it:{ q:"draw" + k + i }, full:true, side:true, cc:"wsPf", ask:L_ => askP(R, L_ <= 1 ? `Which line would help?${good.length > 1 ? " Two of these work." : ""} Circle a letter, then draw it on the figure.` : "Draw in what you need on the figure."),
      fig:() => picW(mq, R, {}), figKey:() => picW(mq, R, { opt:g.a }),
      ans:L_ => (L_ <= 1 ? mcHTML({ opts:O_.map(x => ({ h:`<span>${T1(x.t)}</span>` })) }) : PLINE("I drew")) + PLINE("What does it give you?") + wls(L_ >= 2 ? 2 : 1),
      key:good.map(x => `<div class="solL">${LVI[level] <= 1 && OPTS.space !== "lines" ? `<b>${let_(x)}</b>&ensp;` : ""}${T1(x.t)}${x.v === "also" ? " (this works too)" : ""}</div>`).join(""), why:T1(g.say) };
  }
  /* ---------- B: put the lines in order ---------- */
  const OLV = { sweet:["equal", "tanEq", "semi", "same", "tou"], mild:["mid", "chP", "ext", "cyc:1", "secP"], medium:["cen", "tanP", "altS:1", "semi:1", "cyc"], spicy:["altS", "comC", "cen:1", "tanP", "mid"] };
  function wOrder(level, i, o, used){
    const X = pickP(used, "B", level, OLV), w = X.w, L = X.ids.map(id => w.by[id]), n = L.length, nX = { sweet:0, mild:0, medium:1, spicy:1 }[level];
    /* the lines, mixed: never in the right order, and the false one never last */
    let M; for(let t = 0; t < 20; t++){ M = shuffle(L.map(l => ({ l })).concat(shuffle(w.X.slice()).slice(0, nX).map(x => ({ x })))); if(!M[M.length - 1].x && !(M[0].l === L[0]) && M.some((m, a) => m.l && m.l !== L[a])) break; }
    const need = l => l.by.slice().sort((a, b) => a.need.length - b.need.length)[0].need, pos = Object.fromEntries(X.ids.map((id, a) => [id, a + 1]));
    /* a line may go anywhere after the lines it uses */
    const free = L.map((l, a) => ({ n:a + 1, need:need(l).map(q => pos[q]) })).filter(z => z.need.length && !(z.need.length === 1 && z.need[0] === z.n - 1));
    const noR = L_ => L_ >= 3;
    const body = key => `<div class="pfP ord">${M.map(m => { const r = m.l; return `<div class="pfL"><span class="bx o">${key ? (r ? `<b class="dA">${pos[r.id]}</b>` : `<b class="dA">✗</b>`) : ""}</span><span class="pfS">${S1(r ? r.s : m.x.s)}</span>@@${r ? r.id : "x"}@@</div>`; }).join("")}</div>`;
    const fill = (h, L_, key) => h.replace(/@@(\w+)@@/g, (m, id) => { const l = id === "x" ? null : w.by[id]; return !l ? (noR(L_) ? (key ? `<span class="pfT k">(not true)</span>` : RB()) : `<span class="pfT">${key ? "(not true)" : `(${level === "medium" ? "?" : ""})`}</span>`.replace("(?)", "")) : noR(L_) ? (key ? `<span class="pfT k">(${whyL(l)})</span>` : RB()) : RT_(l); });
    return { it:{ q:"ord" + X.k + w.say }, full:true, side:true, cc:"wsPf", ask:L_ => askP(X.R, `${drawSay(w) ? drawSay(w) + " " : ""}Here is the proof, mixed up. Number the lines 1 to ${n}.${nX ? " One line isn’t true: put a cross next to it." : ""}${noR(L_) ? " Then write the reason for each line." : ""}`),
      fig:() => picW(X.mq, X.R, { d:1, dm:1 }), figKey:() => picW(X.mq, X.R, { d:1, dm:1, on:X.ids }), body:L_ => fill(body(false), L_, false), bodyKey:fill(body(true), LVI[level], true), ans:() => "",
      key:"", why:`${free.length ? `Other orders are right if every line comes after the lines it uses: ${free.map(z => `line ${z.n} uses ${K4.listAnd(z.need.slice().sort().map(String))}`).join("; ")}.` : "This is the only order that works."}${nX ? ` The false line: ${T1(M.find(m => m.x).x.why)}` : ""}` };
  }
  /* ---------- C and D: write the proof. The frame fades ---------- */
  const CLV = { sweet:["same", "tanEq", "tou", "equal", "perp", "ext"], mild:["chP", "mid", "cen", "cyc", "secP", "altS:1"], medium:["tanP", "altS", "cyc:1", "semi:1", "cen", "secP"], spicy:["altS", "cen", "comC", "tanP", "cyc", "mid"] };
  const RLV = { sweet:["parCh", "bisCh", "coll"], mild:["tanPar", "comTan", "bisCh", "parCh"], medium:["tan2", "par2", "quad4", "tanPar"], spicy:["ptpc", "bisTan", "tan2", "quad4", "par2"], rid:true };
  function wProve(sec, LISTS){ return (level, i, o, used) => {
    const X = pickP(used, sec, level, LISTS), w = X.w, L = X.ids.map(id => w.by[id]), n = L.length;
    /* which parts are left out: s = a gap in the line, r = the reason */
    const plan = lv0 => {
      const G = L.map((l, a) => ({ l, a, g:l.by[0].r === "com" || l.by[0].r === "given" ? null : sGap(X, l), hasR:!!l.by[0].r }));
      const rs = shuffle(G.filter(z => z.hasR && z.l.by[0].r !== "way").map(z => z.a)), ss = shuffle(G.filter(z => z.g).map(z => z.a));
      const nr = lv0 === 0 ? Math.max(2, Math.ceil(rs.length / 2)) : Math.max(2, rs.length - 1), ns = lv0 === 0 ? 1 : 2, R0 = rs.slice(0, nr), S0 = ss.filter(a => lv0 > 0 || !R0.includes(a)).concat(ss).slice(0, ns);
      return G.map(z => ({ l:z.l, g:S0.includes(z.a) ? z.g : null, r:R0.includes(z.a) }));
    };
    const plans = {}, planAt = L_ => plans[L_] || (plans[L_] = plan(L_));
    const bank = L_ => {
      const Pn = planAt(L_), rr = [...new Set(Pn.filter(z => z.r).map(z => r0(z.l)))], conf = shuffle([...new Set(rr.flatMap(k => K4.CONF[k] || []))]).filter(k => A_RS[k] && k !== "look" && k !== "way" && !rr.includes(k) && !L.some(l => l.by.some(b => b.r === k))).slice(0, 2);
      return bankHTML(shuffle(rr.concat(conf)).map(RSN), "Reasons:");
    };
    const row = (z, a, L_) => {
      const l = z.l, say = rowNote(l), s = z.g ? `<span class="pfS">${S1p(z.g[0])}${GP(/[△]|×/.test(z.g[1]) ? "m" : "s")}${S1p(z.g[2])}</span>` : `<span class="pfS">${S1(l.s)}</span>`;
      return rowP(a + 1, s, z.r ? RB() : `<span class="pfT">(${whyL(l)})</span>`);
    };
    const half = a => a % 2 === 0;      /* every second part: the line, then the reason */
    const frame = L_ => {
      if(L_ >= 3) return PLINE("Draw in, and let") + `<div class="pfP">${Array.from({ length:n + 1 }, (_, a) => rowP(a + 1, `<span class="ln st"></span>`, RB())).join("")}</div>`;
      if(L_ === 2) return `<div class="pfP">${L.map((l, a) => l.by[0].r ? half(a) || a === n - 1 ? rowP(a + 1, `<span class="pfS">${S1(l.s)}</span>`, RB()) : rowP(a + 1, `<span class="ln st"></span>`, RT_(l)) : rowP(a + 1, a === n - 1 || half(a) ? `<span class="pfS">${S1(l.s)}</span>` : `<span class="ln st"></span>`, RT_(l))).join("")}</div>`;
      return bank(L_) + `<div class="pfP">${planAt(L_).map((z, a) => row(z, a, L_)).join("")}</div>`;
    };
    const instr = L_ => `${L_ < 3 && drawSay(w) ? drawSay(w) + " " : ""}${L_ >= 3 ? "Write the proof. Draw in what you need, and give a reason for every line." : L_ === 2 ? "Complete the proof: write the missing lines and the missing reasons." : "Fill the gaps in the proof."}`;
    return { it:{ q:"prf" + X.k + w.say }, full:true, side:true, cc:"wsPf", ask:L_ => askP(X.R, instr(L_)), fig:L_ => picW(X.mq, X.R, L_ >= 3 ? {} : { d:1, dm:1 }), figKey:() => picW(X.mq, X.R, { d:1, dm:1, on:X.ids }), ans:frame,
      key:(drawSay(w) ? `<div class="solL"><span class="why">${drawSay(w)}</span></div>` : "") + solP(X), why:[otherWay(X), LVI[level] >= 3 || OPTS.space === "lines" ? "Another order, or another proof, can be right too: every line needs a reason, and it can use only the lines above it and theorems already proved." : ""].filter(Boolean).join(" ") };
  }; }
  const S1p = s => { const t = s.trim(); return !t ? "" : /[=≡~∥×]$/.test(t) ? `${K4.MH(t.slice(0, -1).trim())} <span class="opP">${t.slice(-1)}</span> ` : ` ${K4.MH(t.replace(/^= /, "= "))}`; };

  /* ---------- E: which theorem? one step ---------- */
  const ELV = { sweet:["cen", "perp", "tDia", "same", "tanEq", "semi", "cyc", "altS", "chP", "tTanQ"], mild:["cyc", "tanP", "tTan", "ext", "comC", "secP", "tCenX", "altS", "mid", "tArc"], medium:["tQuad", "secP", "altS", "tCyc", "ext", "tanP", "tou", "tPerp"], spicy:["tQuad", "tanP", "tCenX", "secP", "altS", "tTan", "chP", "tou"] };
  function wOne(level, i, o, used){
    const k = nextOf(used, "E" + level, "k:th-", ELV[level]), it = freshIt(used, () => oneStep(level, k)) || oneStep(level, k);
    const s = it.steps[0], M = set => { const m = it.model(set); return m[m.length - 1]; }, none = s.ok === "none", nm = NAMEQ(s.nm);
    return { it, cc:"", ask:paperText(it.q), fig:() => picW(it.mq, it.R, it.model(false)[1]), figKey:() => picW(it.mq, it.R, M(true)),
      ans:L => (L <= 1 ? `<div class="thC ind"><span class="wt">Circle the theorem that tells us:</span>${s.ths.map(k => `<span class="cw th">${RSN(k)}</span>`).join("")}<span class="cw th nn">none of these: we can’t tell</span></div>` : PLINE("Theorem:")) + `<div class="mrow vl ind"><span class="chN">${nm}</span><span>=</span>${L <= 1 ? BX("w") : `<span class="ln sh"></span>`}<span class="wd">${s.unit}</span></div>` + (L >= 2 ? `<div class="hintP ind">If we can’t tell, say why.</div>` : ""),
      key:none ? K4.NB(K4.MH2(s.ansT)) : `${nm} = ${s.ans}${s.unit === "°" ? "°" : " cm"} <span class="why">(${RSN(s.ok)})</span>`, why:s.whyT.replace(/ × /g, "&nbsp;×&nbsp;") };
  }
  /* ---------- F: several steps, a reason for each ---------- */
  const FLV = { sweet:["cenCyc", "sameTri", "equalCen", "altCen"], mild:["perpPyth", "extIso", "altCen", "tanPyth", "cenCyc"], medium:["semiSame", "twoTanAlt", "tanSecTwo", "tanRad", "diaChords", "tanDia", "secTan"], spicy:["tanQuad", "twoCirc", "tanSecAng", "touTan", "semiCyc", "comPyth", "tanPerpD", "semiAlt"] };
  function wMany(level, i, o, used){
    const k = nextOf(used, "F" + level, "k:ch-", FLV[level]), it = freshIt(used, () => multi(level, k)), s = it.steps[0], M = () => { const m = it.model(true); return m[m.length - 1]; };
    return { it, full:true, side:true, cc:"chain", ask:`${it.q.replace(/<span class="qSm">.*$/, "")} ${s.rows.some(r => r.draw) ? "Draw in what you need, then give a reason for every step." : "Give a reason for every step."}`, fig:() => picW(it.mq, it.R, it.model(false)[1]), figKey:() => picW(it.mq, it.R, M()), ans:L => chainP(it, L), key:s.why(), why:"" };
  }
  /* ---------- G: with a number, then with x ---------- */
  const GLV = { sweet:["parCh", "cen", "tanPar"], mild:["altS:1", "bisCh", "cen", "tanPar"], medium:["tan2", "altS", "cen:1", "bisTan"], spicy:["ptpc", "par2", "tan2", "altS:1"] };
  function wNumX(level, i, o, used){
    const sp = nextOf(used, "G" + level, "G:", GLV[level], shuffle(Object.values(GLV).flat())); used.add("G:" + sp);
    const X = proofOf(level, sp), w = X.w, LT_ = w.let || X.P.let, v0 = K4.letV(LT_, ptsOf(X)), v = Object.fromEntries(Object.keys(v0).map(k => [k, Math.round(v0[k])])), ks = Object.keys(LT_);
    const rows = ks.map(k => ({ n:"∠" + LT_[k], e:k, r:null, first:true })).concat(X.ids.map(id => w.by[id]).map(l => { const m = l.s.match(/^((?:reflex )?∠[A-Z]{3}) = (?:\{([^}]+)\}|(90°))(?: = .*)?$/); return m ? { n:m[1], e:m[2] || null, d:m[3], r:l } : null; }).filter(Boolean));
    const nm = s => K4.MH(s), num = z => z.d || V(K4.exV(z.e, v)) + "°", gen = z => z.d || K4.MH(`{${z.e}}`), last = rows.length - 1, own = LVI[level] === 3, res = LVI[level] >= 2;
    const lets = K4.listAnd(ks.map(k => `<span class="mv">${k}</span>`)), hd = own ? `With my own ${ks.length > 1 ? "numbers" : "number"}` : `When ${ks.map(k => `<span class="mv">${k}</span> = ${v[k]}°`).join(", ")}`;
    const showG = z => z.first || (LVI[level] === 0 && rows.indexOf(z) < last - 1);
    const cell = (h, on, key) => `<td>${on ? h : key ? `<b class="dA">${h}</b>` : ""}</td>`;
    const tbl = key => `<table class="tblP numX ind"><tr><th>Angle</th><th>${hd}</th><th>For any ${lets}</th>${res ? "<th>Reason</th>" : ""}</tr>${rows.map(z => `<tr><td class="an">${nm(z.n)}</td>${own ? `<td>${z.d && key ? `<b class="dA">${z.d}</b>` : ""}</td>` : cell(num(z), z.first, key)}${cell(gen(z), showG(z), key)}${res ? `<td class="rs">${z.first ? "chosen" : key ? `<b class="dA">${whyL(z.r)}</b>` : ""}</td>` : ""}</tr>`).join("")}</table>`;
    return { it:{ q:"nx" + sp }, full:true, side:true, cc:"wsNumX", ask:`<div class="tkP"><b>Given:</b> ${T1(X.R.given)}</div><div class="tkI">${drawSay(w) ? drawSay(w) + " " : ""}${own ? `Choose ${ks.length > 1 ? "your own numbers" : "your own number"} for ${lets}, and find every angle. Then` : "Find every angle with the numbers. Then"} do the same with ${lets}.</div>`,
      fig:() => picW(X.mq, X.R, { d:1, dm:1 }), figKey:() => picW(X.mq, X.R, { d:1, dm:1, on:X.ids }), body:() => tbl(false), bodyKey:tbl(true),
      ans:() => PLINE(res ? "What does the third column prove?" : "What does the last column prove?") + wls(1), key:`${T1(dotS1(X.R.prove))} It is true for every ${lets}, because no number was chosen.`, why:own ? "The second column depends on the numbers chosen: put them into the third column to check it." : `One set of numbers is an example. The ${res ? "third" : "last"} column is the proof.` };
  }
  /* ---------- H: find the flaw ---------- */
  function wFlaw(level, i, o, used){
    const pool = K4.FLAW.filter(f => f.lv === LVI[level] + 1), c = nth(used, "H" + level), f = shuffle(pool).find(x => !used.has("F:" + x.i)) || pool[c % pool.length]; used.add("F:" + f.i);
    const mq = K4.flawQ(f.i), R = K4.derive(mq), bad = R.bad, kd = Object.fromEntries(FKIND)[fKind(f)], one = l => `${S1(l.s)}${l.r ? ` <span class="why">(${RT(l.r, l.p)})</span>` : ""}`;
    const fx = R.ch.map(n => [n, R.good[n - 1]]).filter(x => x[1]), KS = level === "sweet" ? FKIND.slice(0, 3) : FKIND;
    return { it:{ q:"flaw" + f.i }, full:true, side:true, cc:"wsPf", ask:askP(R, `${R.say && !/^Nothing/.test(R.say) ? T1(K4.PLN(R.say)) + " " : ""}One line of this proof has a flaw.${level === "spicy" ? "" : " The lines after it may be wrong too."}`),
      fig:() => picW(mq, R, { d:1, dm:1 }), body:() => `<div class="pfP rd">${bad.map((l, a) => rowP(a + 1, `<span class="pfS">${S1(l.s)}</span>`, l.r ? `<span class="pfT">(${RT(l.r, l.p)})</span>` : "")).join("")}</div>`,
      ans:L => PLINE("The first line that goes wrong is line") + (L <= 1 ? `<div class="kinds ind"><span class="wt">Circle what is wrong with it:</span>${KS.map(x => `<span class="cw th">${x[1].replace(/\.$/, "")}</span>`).join("")}</div>` + PLINE("Put it right:") : PLINE("What is wrong with it?") + wls(1) + PLINE("Put it right:") + wls(level === "spicy" ? 1 : 0)),
      key:`Line ${f.at}. ${kd}`, why:`${T1(f.why)} ${f.lv === 4 ? `Use a proof that doesn’t need ${TN[f.k] ? "the theorem we are proving" : "it"}${PRO_SAY(f)}` : f.fxT ? T1(f.fxT) : fx.length ? `Put right: ${fx.map(([n, l]) => `line ${n}: ${one(l)}`).join("; ")}.` : ""}` };
  }
  const PRO_SAY = f => { const w = K4.PRO[f.k] && K4.PRO[f.k].way[0]; if(w && f.fig && f.fig !== w.fig) return w.name ? `, for example the one ${lc(w.name)}.` : "."; return w && drawSay(w) ? `: ${lc(drawSay(w)).replace(/\.$/, "")}, for example.` : "."; };
  /* ---------- I: may a proof use this theorem? ---------- */
  function wUse(level, i, o, used){
    const deps = K4.TH.filter(t => t.use.length), n = level === "spicy" ? 5 : 4, pairs = [], key = [];
    K4.TH.forEach(a => K4.TH.forEach(b => { if(a.k === b.k) return; const cir = K4.restsOn(b.k, a.k); if(cir) pairs.push([a.k, b.k, false, cir]); else if(b.use.length && a.n > b.n && a.use.length) pairs.push([a.k, b.k, true, null]); }));
    const no = shuffle(pairs.filter(p => !p[2] && (level !== "mild" || p[3].length === 2))), yes = shuffle(pairs.filter(p => p[2])), k = Math.ceil(n / 2), Q_ = shuffle(no.slice(0, k).concat(yes.slice(0, n - k)));
    const nme = q => cap(TN[q].replace(/^the /, ""));
    const chain = c => c.slice(0, -1).map((a, j) => `${lc(nme(a))}: our proof uses ${TN[c[j + 1]]}`).join("; ");
    return { it:{ q:"use" + i + Q_.map(q => q.slice(0, 2).join()).join() }, full:true, cc:"wsUse", ask:"A proof can use only theorems that were proved first, <b>without</b> the one we are proving. Use the table to decide: may the proof use it?",
      body:() => `<table class="tblP useT ind"><tr><th>Our proof of …</th><th>uses …</th></tr>${deps.map(t => `<tr><td>${nme(t.k)}</td><td>${K4.listAnd(t.use.map(u => TN[u]))}</td></tr>`).join("")}<tr><td colspan="2" class="nt">The others use only facts about radii, tangents and triangles.</td></tr></table>`,
      ans:() => `<div class="usQ ind">${Q_.map((q, j) => `<div class="usR"><span class="dL">${"abcde"[j]})</span><span class="usT">To prove the theorem about <b>${TN[q[0]]}</b>, may we use the one about <b>${TN[q[1]]}</b>?</span><span class="cw">yes</span><span class="cw">no</span></div>`).join("")}</div>` + PLINE("Choose one “no”. Why not?") + wls(1),
      key:Q_.map((q, j) => `<div class="solL"><span class="why">${"abcde"[j]})</span> ${q[2] ? "yes" : "no"}${q[2] ? "" : ` <span class="why">(${chain(q[3])})</span>`}</div>`).join(""), why:"Where the answer is no, the proof would go round in a circle: it would rest on itself. (These are the proofs in Prove It in Circles. With a different proof the answer can change.)" };
  }
  /* ---------- J: know the theorems ---------- */
  const CLOZE = { perp:"The perpendicular from the centre to a chord [[bisects]] the chord.", mid:"The line from the centre to the midpoint of a chord is [[perpendicular]] to the chord.", equal:"Equal chords subtend equal angles at the [[centre]].", cen:"The angle at the centre is [[twice]] the angle at the circumference standing on the same arc.", semi:"An angle in a semicircle is a [[right angle]].", same:"Angles at the circumference standing on the same arc are [[equal]].", cyc:"Opposite angles of a cyclic quadrilateral add to [[180°]].", ext:"An exterior angle of a cyclic quadrilateral is equal to the interior angle at the [[opposite]] corner.",
    tanEq:"The two tangents to a circle from an external point are [[equal]].", altS:"The angle between a tangent and a chord at the point of contact is equal to the angle in the [[alternate]] segment.", comC:"When two circles cross, the line of centres [[bisects]] the common chord at right angles.", tou:"When two circles touch, their centres and the point of contact are in a [[straight line]].", chP:"When two chords cross, the [[products]] of their parts are equal.", secP:"For two secants from an external point, the outside part times the [[whole length]] is the same.", tanP:"The [[square]] of the tangent is equal to the outside part of the secant times its whole length." };
  /* a theorem as one small figure: what is given, and what it says */
  const TFMK = { semi:"r:ACB", cen:"a:AOB=2x a:ACB=x", equal:"t1:AB,CD a:AOB=x a:COD=x", same:"a:ACB=x a:ADB=x", cyc:"a:BAD=x a:BCD=y", ext:"a:ABC=x a:ADE=x", tanEq:"t1:PA,PB", altS:"a:TAB=x a:ACB=x", perp:"r:OMB t1:AM,MB", mid:"r:OMB t1:AM,MB", comC:"r:OMA t1:AM,MB", tou:"", chP:"", secP:"", tanP:"" };
  function thFig(k, size){ const mq = K4.proofQ(k, 0, true); mq.z.rot = 0; const R = K4.derive(mq); 
    const t = { id:"t", s:"", by:[{ r:"", need:[], p:{} }], mk:TFMK[k], grn:false }; return picW(mq, Object.assign({}, R, { w:Object.assign({}, R.w, { L:R.w.L.concat([t]), by:Object.assign({}, R.w.by, { t }) }) }), { on:["t"], d:k === "equal" ? 1 : 0 }, size); }
  const TORD = K4.TH.map(t => t.k);
  function wKnow(level, i, o, used){
    const L = LVI[level], c = from(used, "J", [1, 2, 3]);
    if(L <= 1){ const n = 5, S_ = TORD.slice((c * n) % 15, (c * n) % 15 + n), one = (k, key) => T1(CLOZE[k]).replace(/\[\[(.*?)\]\]/g, (m, a) => key ? `<b class="dA">${a}</b>` : `<span class="ln in"></span>`);
      const body = key => `<div class="fGrid one ind">${S_.map((k, j) => `<div class="fPart cz"><span class="dL">${"abcde"[j]})</span><span class="cT">${one(k, key)}</span></div>`).join("")}</div>`;
      return { it:{ q:"kn" + c }, full:true, cc:"wsKnow", ask:"Complete each theorem.", body:() => body(false), bodyKey:body(true), ans:() => "", key:"" }; }
    const L2 = shuffle(TORD).filter(k => !used.has("T:" + k)).concat(TORD), k = L2[0]; used.add("T:" + k);
    return { it:{ q:"knf" + k + i }, cc:"", ask:"Write the theorem that this figure shows, in words.", fig:() => thFig(k), ans:() => PLINE("") + wls(2), key:T1(K4.THK[k].full), why:"" };
  }

  const span9 = q => isFull(q) ? 9 : 1;
  const TYPES = [
    { k:"A", col:"#0d9488", bg:"#f0fdfa", n:2, title:"What should I draw in?", desc:"The hardest step of many proofs: the extra line. Choose from three at Sweet and Mild and draw it on the figure; from Medium nothing to choose from. Then say what the line gives.",
      ex:() => `tangents from P: draw the radii`, head:() => "What should I draw in?", cols:() => 1, span:span9, make:mk(wDraw), card },
    { k:"B", col:"#1d4ed8", bg:"#eff6ff", n:1, title:"Put the lines in order", desc:"A whole proof, mixed up. From Medium one line isn’t true; at Spicy the reasons are missing too. The key says which other orders are right.",
      ex:() => `which lines does this one use?`, head:() => "Put the lines of the proof in order.", cols:() => 1, span:span9, make:mk(wOrder), card },
    { k:"C", col:"#6d28d9", bg:"#f5f3ff", n:2, title:"Prove the theorem", desc:"The fifteen circle theorems. The frame fades: a few gaps and a bank of reasons, more gaps, every second line or reason missing, then blank lines and nothing drawn in.",
      ex:() => `OA = OC (equal radii)`, head:() => "Prove the theorem.", cols:() => 1, span:span9, make:mk(wProve("C", CLV)), card },
    { k:"D", col:"#7c3aed", bg:"#faf5ff", n:1, title:"Use the theorems to prove something new", desc:"Parallel chords, a tangent and an isosceles triangle, a quadrilateral round a circle, two circles with a common chord. The frame fades in the same way.",
      ex:() => `AB ∥ DC: prove that PA = PB`, head:() => "Use the theorems to prove something new.", cols:() => 1, span:span9, make:mk(wProve("D", RLV)), card },
    { k:"E", col:"#0f766e", bg:"#ecfdf5", n:4, title:"Which theorem? One step", desc:"All fifteen theorems mixed: choose the theorem, then find the angle or the length. In some no theorem fits, and the answer is “we can’t tell”.",
      ex:() => `∠AOB = 130°: ∠ACB = 65°`, head:() => "Which theorem? Find the angle or the length.", cols:two, span:span9, make:mk(wOne), card },
    { k:"F", col:"#a16207", bg:"#fefce8", n:2, title:"Several steps, a reason for each", desc:"Two theorems, then three or more. Boxes and a bank of reasons at Sweet and Mild, each step named at Medium, lines at Spicy, with a line to draw in.",
      ex:() => `90° in a semicircle, then the same arc`, head:() => "Work one step at a time, with a reason for each.", cols:two, span:span9, make:mk(wMany), card },
    { k:"G", col:"#db2777", bg:"#fdf2f8", n:1, title:"With a number, then with x", desc:"Find every angle with numbers, then with x: the same steps, and now it is a proof. From Medium the reasons too; at Spicy the numbers are the student’s own.",
      ex:() => `<span>35°, 70° … ${Mv("x")}, 2${Mv("x")}</span>`, head:() => "From one example to a proof.", cols:() => 1, span:span9, make:mk(wNumX), card },
    { k:"H", col:"#dc2626", bg:"#fef2f2", n:1, title:"Find the flaw", desc:"Sweet: a wrong reason. Mild: a line that isn’t true. Medium: a line we can’t say yet. Spicy: a circular argument, where every line is true. Then put it right.",
      ex:() => `SSS, but where is the third side?`, head:() => "Find the flaw in the proof.", cols:() => 1, span:span9, make:mk(wFlaw), card },
    { k:"I", col:"#475569", bg:"#f8fafc", n:1, max:3, off:true, tag:"extra", tagCls:"extra", na:o => o.levels.every(l => l === "sweet"), naWhy:"Not at Sweet on its own", title:"May the proof use it?", desc:"Which theorems rest on which: a proof can’t use a theorem that needs the one we are proving. From Mild.",
      ex:() => `the exterior angle rests on opposite angles`, head:() => "May the proof use this theorem?", cols:() => 1, span:span9, make:mk((l, i, o, u) => wUse(l === "sweet" ? "mild" : l, i, o, u)), card },
    { k:"J", col:"#334155", bg:"#f1f5f9", n:2, max:15, off:true, tag:"extra", tagCls:"extra", title:"Know the theorems", desc:"Complete the words of each theorem at Sweet and Mild; write the theorem that a figure shows from Medium. The list of theorems isn’t printed with this section.",
      ex:() => `equal chords: equal angles at the ____`, head:() => "Know the theorems.", cols:two, span:span9, make:mk(wKnow), card }
  ];
  const onT = k => { const e = document.getElementById("k" + k), n = document.getElementById("n" + k); return !!(e && e.checked && +n.value > 0); };
  /* the list of theorems: at Sweet and Mild as it comes, or always, or never; with a figure for each if there is room for it */
  const listOn = o => { const v = o.list; return !onT("J") && (v === "always" || v === "figs" || (v === "fade" && o.levels.some(l => l === "sweet" || l === "mild"))); };
  const thListH = o => { const f = o.list === "figs";
    return `<div class="thL${f ? " figs" : ""}"><div class="exHead">The circle theorems</div><div class="thG">${K4.TH.map(t => `<div class="thI">${f ? `<span class="thF">${thFig(t.k, { W:300, H:210, u:15.5, maxW:27 })}</span>` : ""}<span class="thT"><b>${t.n}</b><span>${T1(t.full)}</span></span></div>`).join("")}</div></div>`; };
  function example(o){
    OPTS = o;
    const ex = !o.exOn ? "" : (() => {
      const strip = (fig, head, rows, foot) => `<div class="exStrip">${fig.replace(/width="([\d.]+)mm" height="([\d.]+)mm"/, (m, a, b) => `width="${(a * .82).toFixed(1)}mm" height="${(b * .82).toFixed(1)}mm"`)}<div class="exBody"><div class="exHead">Worked example — <span style="text-transform:none;letter-spacing:0">${head}</span></div>${rows.map((r, i) => `<div class="exLine"><span class="k">${i + 1}</span><span>${r[0]}</span>${r[1] ? `<span class="w"> (${r[1]})</span>` : ""}</div>`).join("")}${foot ? `<div class="exFt">${foot}</div>` : ""}</div></div>`;
      if(["A", "B", "C", "D", "G", "H", "I"].some(onT) || !["E", "F"].some(onT)){
        const mq = K4.proofQ("perp", 0, true), R = K4.derive(mq), X = { w:R.w, ids:K4.restOf(R.w, []) };
        return strip(picW(mq, R, { d:1, on:X.ids }, { W:380, H:280 }), T1("O is the centre, and OM is perpendicular to the chord AB. Prove that AM = MB. Join OA and OB."), X.ids.map(id => { const l = R.w.by[id]; return [S1(l.s), whyL(l)]; }), "Every line has a reason. It can use the lines above it, and theorems that are proved already.");
      }
      const it = multi("medium", "semiSame");
      return strip(picW(it.mq, it.R, it.model(false)[1], { W:380, H:280 }), it.q.replace(/<span class="qSm">.*$/, ""), it.R.w.L.map(l => [K4.MH(l.s), l.by[0].r ? RT(l.by[0].r, l.by[0].p) : ""]), "");
    })();
    return `<div class="p1top">${listOn(o) ? thListH(o) : ""}${ex}</div>`;
  }
  startPage({ title:"Circle Proofs", paper:"Circle Proofs", code:"Stage 5 · MA5-CIR-P-01",
    types:TYPES, levels:LV_(["a few gaps, a bank of reasons", "more gaps, a bank of reasons", "every second part missing, no bank", "blank lines, and what to draw in"]), example,
    readOpts:o => { o.list = document.getElementById("listSel").value; o.exOn = o.example; o.example = o.exOn || listOn(o); return o; }, redraw:["listSel"], reset:() => { document.getElementById("listSel").value = "fade"; },
    yourTurn:n => [
      "Draw a circle and a triangle whose three corners are on it. Measure the three angles between each side and the tangent at one of its ends. Which angles are equal? Which theorem says so?",
      "Choose one of the fifteen theorems. Draw its figure from memory, say what is given and what to prove, and write the proof without looking back.",
      "Write a proof with one flaw in it. Swap with a partner: who finds the first line that goes wrong?",
      "Draw a cyclic quadrilateral with its diagonals. Mark one angle x. Mark every other angle that is equal to it, and say why.",
      "Two circles cross at A and B. Draw the figure, join everything you can, and write down three things that you can prove.",
      "Which theorem do you think is the most useful? Name two others that are proved with it."
    ][n % 6],
    api:{ picW, proofOf, multi, oneStep, K4, listOn } });
