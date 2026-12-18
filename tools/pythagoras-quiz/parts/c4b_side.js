/* =====================================================================
   FIND A SIDE — "find the length of an unknown side, exactly or as a
   decimal approximation" and practical problems. The model: the tool's
   tab 4 for THIS triangle (which side is the hypotenuse, the squares,
   add or take away, undo the square, the calculator), stopping before
   the answer, whose figures read "?" until the question is checked; for
   problems, its tab 6 (the problem drawn).
   Jeff (18 Dec 2026): non-whole answers are decimals at Sweet and Mild
   (Year 8); exact answers (√41) are asked for, and accepted, from Medium.
   ===================================================================== */
/* the question words: the triangle (or the context) and how to give the answer */
function sideQ(R, dp, exact){
  const how = R.ex != null ? "" : exact ? " Give the exact value." : ` Give your answer ${dpWords(dp)}.`;
  if(R.ctx){ const c = R.ctx; return `${c.intro} ${R.known.map(r => c.fact[r](vs(R.T[r]))).join(" ")} ${c.ask[R.unk]}${how}`; }
  return `Find ${XV}.${how}`;
}
/* one side to find: o = { side, num, ctx, turn, dp, exact, cat, frame, max } */
function sideItem(level, o){
  const dp = o.dp || 1;
  const g4 = gen4({ side:o.side, num:o.num, ctx:o.ctx || "no", turn:o.turn, dp, exact:o.exact, max:o.max, min:o.min, test:o.test });
  if(!g4) return null;
  const R = g4.R, u = R.u, hyp = R.unk === "c";
  const cat = o.cat || (R.ctx ? "py-fctx" : o.exact ? "py-exact" : hyp ? "py-fhyp" : "py-fshort");
  const pic = R.ctx && o.ctxPic !== true ? "" : pic4(R);
  const stop = o.stop || (level === "sweet" ? "squares" : level === "mild" ? (R.ex == null ? "calc" : "addtake") : "squares");
  const mdl = model4(g4, stop, { ctx:R.ctx ? "c:" + R.ctx.id : "" });
  const why = () => sideWhy(R, dp) + (R.ex == null && o.exact ? ` The exact value is √${vs(R.n)}.` : "");
  if(o.exact){
    return SURD(Object.assign({ cat, q:sideQ(R, dp, true), pic, n:R.n, unit:u, pre:R.ctx ? "" : `${XV} =`,
      slips:[{ x:R.n, msg:`That's ${XV}². Undo the square: ${XV} = √${vs(R.n)}.` }].concat(sideSlips(R).filter(s => Math.abs(s.x - R.n) > 1e-9)), why }, mdl));
  }
  if(o.frame && R.ex != null){
    /* Sweet: the frame — x² first, then x */
    const k = R.known, sq = hyp ? `${vs(R.T.h)}² + ${vs(R.T.v)}²` : `${vs(R.T.c)}² − ${vs(R.T[k[1]])}²`;
    return MULTI(Object.assign({ cat, q:`Find ${XV}. Fill in ${XV}² first, then ${XV}.`, pic, ans:[R.n, R.ex], dp:[null, null],
      labs:[`${XV}² = ${sq} =`, `${XV} =`], units:["", u],
      slips:[[{ x:hyp ? Math.abs(sqv(R.T.h) - sqv(R.T.v)) : sqv(R.T.c) + sqv(R.T[k[1]]), msg:hyp ? "Add the two squares." : "Take the smaller square away from the bigger one." }], sideSlips(R)], why }, mdl));
  }
  const ans = R.ex != null ? R.ex : rd(R.x, dp);
  const slips = sideSlips(R).concat(R.ex == null ? [cutMsg(R.x, dp)] : []);
  const nudges = R.ex == null ? [] : [];
  return ONE(Object.assign({ cat, q:sideQ(R, dp, false), pic, ans, dp:R.ex != null ? null : dp, unit:u, pre:R.ctx ? "" : (R.ex != null ? `${XV} =` : `${XV} ≈`), slips, nudges, rootN:R.n, why }, mdl));
}
function fHyp(level, o){ return sideItem(level, Object.assign({ side:"hyp", num:{ sweet:"triad", mild:"whole", medium:"dec", spicy:"dec" }[level], turn:level !== "sweet", dp:level === "medium" || level === "spicy" ? pick([1, 2]) : 1, max:level === "sweet" ? 30 : null }, o || {})); }
function fShort(level, o){ return sideItem(level, Object.assign({ side:"short", num:{ sweet:"triad", mild:"whole", medium:"dec", spicy:"dec" }[level], turn:level !== "sweet", dp:level === "medium" || level === "spicy" ? pick([1, 2]) : 1, max:level === "sweet" ? 30 : null }, o || {})); }
function fExact(level, o){ return sideItem(level, Object.assign({ side:pick(["hyp", "short"]), num:"whole", turn:true, exact:true, max:30, cat:"py-exact" }, o || {})); }
function fCtx(level, o){ return sideItem(level, Object.assign({ side:"mix", num:level === "mild" ? pick(["triad", "whole"]) : pick(["triad", "dec", "dec"]), ctx:"ctx", dp:level === "spicy" ? 2 : 1 }, o || {})); }
/* ---------- between which whole numbers? ---------- */
function fBetween(level){
  const g4 = gen4({ side:pick(["hyp", "short"]), num:"whole", turn:level !== "mild", dp:1, max:20, test:(q, R) => R.n < 400 && R.n > 10 });
  const R = g4.R, bw = between(R.n), hyp = R.unk === "c";
  const sq = hyp ? `${vs(R.T.h)}² + ${vs(R.T.v)}²` : `${vs(R.T.c)}² − ${vs(R.T[R.known[1]])}²`;
  const mdl = model4(g4, "addtake"); mdl.hideNums = [bw.lo, bw.hi];
  const fs = [{ t:"int", base:0, ans:bw.lo, dp:null, int:true, slips:[{ x:R.n, msg:`${vs(R.n)} is ${XV}². Which square numbers is it between?` }], nudges:[] }, { t:"int", base:1, ans:bw.hi, dp:null, int:true, slips:[], nudges:[] }];
  const line = `<span class="ansW">${XV} is between</span> @F0@ <span class="ansW">and</span> @F1@`;
  const it = itemOf(Object.assign({ cat:"py-btw", q:`Without a calculator: ${XV}² = ${sq} = ${vs(R.n)}. Between which two whole numbers is ${XV}?`, pic:pic4(R) }, mdl), [line],
    stepOf("py-btw", "fields", { fields:fs, noSwap:true, why:() => `${vs(R.n)} is between the square numbers ${bw.lo2} = ${bw.lo}² and ${bw.hi2} = ${bw.hi}², so ${XV} = √${vs(R.n)} is between <b>${bw.lo}</b> and <b>${bw.hi}</b> (√${vs(R.n)} ≈ ${fx(R.x, 2)}).` }));
  it.plines = [line];
  return it;
}
/* ---------- which equation finds x? ---------- */
function fWhich(level){
  const g4 = gen4({ side:pick(["hyp", "short"]), num:level === "sweet" ? "triad" : pick(["triad", "whole"]), turn:level !== "sweet", dp:1, max:30 });
  const R = g4.R, T = R.T, hyp = R.unk === "c";
  let opts;
  if(hyp) opts = [`${XV}² = ${vs(T.h)}² + ${vs(T.v)}²`, `${XV}² = ${vs(Math.max(T.h, T.v))}² − ${vs(Math.min(T.h, T.v))}²`, `${XV} = ${vs(T.h)} + ${vs(T.v)}`, `${vs(Math.max(T.h, T.v))}² = ${XV}² + ${vs(Math.min(T.h, T.v))}²`];
  else { const k = T[R.known[1]]; opts = [`${XV}² = ${vs(T.c)}² − ${vs(k)}²`, `${XV}² = ${vs(T.c)}² + ${vs(k)}²`, `${XV} = ${vs(T.c)} − ${vs(k)}`, `${vs(T.c)}² = ${XV}² − ${vs(k)}²`]; }
  return MC(Object.assign({ cat:"py-which", q:`Which equation finds ${XV}?`, pic:pic4(R), opts:opts.map(M), two:true,
    why:() => sideWhy(R, 1) }, model4(g4, "which")));
}
/* ---------- problems: draw the right-angled triangle first (tab 6, two dimensions) ---------- */
function fProb(level){
  const set = sqSet(6, { prob:"2d", num:level === "spicy" ? pick(["whole", "dec", "triad"]) : pick(["triad", "whole"]), dp:level === "spicy" ? 2 : 1 });
  for(let t = 0; t < 200; t++){
    const q = makeQ(6, set);
    if(!q || q.p === "box") continue;
    if(q.p === "grid" && level === "medium" && Math.random() < .5) continue;
    const R = derive(q), t1 = R.tris[0], dp = set.dp;
    const x = t1.ex != null ? t1.ex : rd(t1.x, dp);
    if(t1.ex == null && (edgy(t1.x, dp) || edgy(t1.x, 1))) continue;
    const mdl = { mq:q, R, set, stop:"py1", maskV:["cres", "t1", "fin"], hideNums:[t1.ex, t1.ex == null ? fx(t1.x, dp) : null], view:"The problem, drawn" };
    const howA = t1.ex != null ? "" : ` Give your answer ${dpWords(dp)}.`, text = prob6Text(R).replace(/<[^>]+>/g, "");
    const base = { cat:"py-prob", q:text + howA, ctx:"p:" + q.p };
    if(q.p === "park"){
      const fin = rd(q.l + q.w - x, dp), d = x;
      return ONE(Object.assign(base, { ans:fin, dp:t1.ex != null ? null : dp, unit:"m", pre:"It is about", post:"m shorter",
        slips:[{ x:d, msg:`That's the walk straight across. How much <b>shorter</b> is it than ${q.l} + ${q.w} = ${q.l + q.w} m?` }, { x:q.l + q.w, msg:"That's the walk along the two edges." }],
        why:() => `The walk across is the hypotenuse: √(${q.l}² + ${q.w}²) = √${vs(t1.n)} ${t1.ex != null ? "=" : "≈"} ${vs(d)} m. Along the edges: ${q.l + q.w} m. So it is ${q.l + q.w} − ${vs(d)} = <b>${vs(fin)} m</b> shorter.` }, mdl));
    }
    if(q.p === "tent"){
      return ONE(Object.assign(base, { ans:x, dp:t1.ex != null ? null : dp, unit:"m", pre:t1.ex != null ? "Height =" : "Height ≈",
        slips:[{ x:Math.sqrt(sqv(q.s) - sqv(q.w)), msg:`The height splits the base in half: use ${vs(q.w)} ÷ 2 = ${vs(R.half)} m, not the whole base.` }, { x:Math.sqrt(sqv(q.s) + sqv(R.half)), msg:"The sloping side is the hypotenuse: take the square away." }, { x:t1.n, msg:"That's the height squared. Take the square root." }],
        why:() => `The height cuts the front into two right-angled triangles, each with base ${vs(q.w)} ÷ 2 = ${vs(R.half)} m and hypotenuse ${vs(q.s)} m. Height² = ${vs(q.s)}² − ${vs(R.half)}² = ${vs(t1.n)}, so the height ${t1.ex != null ? "=" : "≈"} <b>${vs(x)} m</b>.` }, mdl));
    }
    if(q.p === "grid"){
      return ONE(Object.assign(base, { ans:x, dp:t1.ex != null ? null : dp, unit:"km", pre:t1.ex != null ? "Distance =" : "Distance ≈",
        slips:[{ x:R.dx + R.dy, msg:"That's going across and then up. In a straight line, it's the hypotenuse." }, { x:t1.n, msg:"That's the distance squared. Take the square root." }],
        why:() => `Across ${R.dx} km and up ${R.dy} km make a right-angled triangle; the straight line is its hypotenuse: √(${R.dx}² + ${R.dy}²) = √${vs(t1.n)} ${t1.ex != null ? "=" : "≈"} <b>${vs(x)} km</b>.` }, mdl));
    }
    if(q.p === "fence"){
      const per = rd(q.a + q.b + x, dp);
      return ONE(Object.assign(base, { ans:per, dp:t1.ex != null ? null : dp, unit:"m", pre:"Edging ≈", post:"m",
        slips:[{ x, msg:"That's the third side. The edging goes all the way round: add the three sides." }, { x:q.a + q.b, msg:"Add the third side, the hypotenuse, too." }],
        why:() => `The third side is the hypotenuse: √(${vs(q.a)}² + ${vs(q.b)}²) = √${vs(t1.n)} ${t1.ex != null ? "=" : "≈"} ${vs(x)} m. All the way round: ${vs(q.a)} + ${vs(q.b)} + ${vs(x)} = <b>${vs(per)} m</b>.` }, mdl));
    }
    if(q.p === "fit"){
      const dg = t1.ex != null ? vs(t1.ex) : fx(t1.x, 1);
      return MC(Object.assign(base, { q:text, opts:R.fits ? [`Yes: the diagonal is ${t1.ex != null ? "" : "about "}${dg} cm, longer than ${q.L} cm`, `No: ${q.L} cm is longer than ${q.l} cm`, `No: the diagonal is ${q.l + q.w} cm`, `Yes: ${q.L} cm is less than ${q.l + q.w} cm`]
        : [`No: the diagonal is ${t1.ex != null ? "only " : "only about "}${dg} cm`, `Yes: ${q.L} cm is less than ${q.l + q.w} cm`, `Yes: it fits along the longer side`, `Yes: the diagonal is ${q.l + q.w} cm`], two:true,
        why:() => `The longest straight line on the bottom is its diagonal: √(${q.l}² + ${q.w}²) = √${vs(t1.n)} ${t1.ex != null ? "=" : "≈"} ${dg} cm. ${q.L} cm is ${R.fits ? "less, so it fits (along the diagonal)" : "more, so it won't fit"}.` }, mdl, { stop:"py1" }));
    }
  }
  return fCtx(level);
}
/* ---------- spot the mistake ---------- */
function fMis(level){
  const g4 = gen4({ side:pick(["hyp", "short"]), num:pick(["triad", "whole"]), turn:true, dp:1, max:30 }), R = g4.R, T = R.T, hyp = R.unk === "c", n = pick(NAMESP);
  const k2 = hyp ? null : T[R.known[1]];
  const kind = pick(["op", "root", "sides", "dbl"]);
  const good = R.ex != null ? vs(R.ex) : fx(R.x, 1);
  let work, right, opts;
  if(kind === "op"){
    const wn = hyp ? Math.abs(sqv(T.h) - sqv(T.v)) : sqv(T.c) + sqv(k2);
    work = hyp ? `${XV}² = ${vs(Math.max(T.h, T.v))}² − ${vs(Math.min(T.h, T.v))}² = ${vs(wn)}, so ${XV} ≈ ${fx(Math.sqrt(wn), 1)}` : `${XV}² = ${vs(T.c)}² + ${vs(k2)}² = ${vs(wn)}, so ${XV} ≈ ${fx(Math.sqrt(wn), 1)}`;
    right = hyp ? `${XV} is the hypotenuse: the squares should be added.` : `${XV} is a shorter side: one square should be taken away.`;
  } else if(kind === "root"){
    work = hyp ? `${XV}² = ${vs(T.h)}² + ${vs(T.v)}² = ${vs(R.n)}, so ${XV} = ${vs(R.n)}` : `${XV}² = ${vs(T.c)}² − ${vs(k2)}² = ${vs(R.n)}, so ${XV} = ${vs(R.n)}`;
    right = `${vs(R.n)} is ${XV}², not ${XV}: the square root is missing.`;
  } else if(kind === "sides"){
    work = hyp ? `${XV} = ${vs(T.h)} + ${vs(T.v)} = ${vs(T.h + T.v)}` : `${XV} = ${vs(T.c)} − ${vs(k2)} = ${vs(rx(T.c - k2))}`;
    right = `The sides were ${hyp ? "added" : "taken away"}, not their squares.`;
  } else {
    const p = hyp ? T.h : T.c, q = hyp ? T.v : k2;
    work = hyp ? `${XV}² = ${vs(p)}² + ${vs(q)}² = ${vs(2 * p)} + ${vs(2 * q)} = ${vs(2 * p + 2 * q)}` : `${XV}² = ${vs(p)}² − ${vs(q)}² = ${vs(2 * p)} − ${vs(2 * q)} = ${vs(2 * p - 2 * q)}`;
    right = `Squaring isn't doubling: ${vs(p)}² = ${vs(sqv(p))}, not ${vs(2 * p)}.`;
  }
  const PO = { op:hyp ? `${XV} is the hypotenuse: the squares should be added.` : `${XV} is a shorter side: one square should be taken away.`, root:"The square root is missing.",
    sides:"The sides were used, not their squares.", dbl:"Squaring was done as doubling.", round:"It should be rounded to a whole number.",
    wrongop:hyp ? `${XV} is a shorter side: one square should be taken away.` : `${XV} is the hypotenuse: the squares should be added.` };
  opts = [right].concat(shuffle(["root", "sides", "dbl", "round", "wrongop"].filter(k => k !== kind && !(kind === "op" && k === "wrongop")).map(k => PO[k])).slice(0, 3));
  return MC(Object.assign({ cat:"py-fmis", q:`${n} found ${XV} like this: <span class="wk">${work}</span> What went wrong?`, pic:pic4(R), opts, two:false,
    why:() => right + " " + sideWhy(R, 1) }, model4(g4, "which")));
}
