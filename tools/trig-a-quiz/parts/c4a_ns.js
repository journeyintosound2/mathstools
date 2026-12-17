/* =====================================================================
   NAME THE SIDES AND RATIOS — the first dot point: label the hypotenuse,
   opposite and adjacent sides for a given angle in any orientation;
   sin, cos and tan and their notation; the same ratios in similar right
   triangles; approximate values from the calculator.
   The model: the tool's tab 2 (naming the sides) on ANOTHER triangle (a
   worked example beside the question), tab 1 (similar triangles) for the
   same triangle, tab 3 (the 1-triangle) for the same angle.
   ===================================================================== */
const NSFAM = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [6, 8, 10], [9, 12, 15], [20, 21, 29], [12, 16, 20]];
const FAMKEY = t => t[0] + "-" + t[1] + "-" + t[2];
/* a triangle to name: legs from a triple, an orientation, the angle at A or B, maybe letters */
function nsTri(level, o){
  o = o || {};
  const t = o.t || pick(level === "sweet" ? NSFAM.slice(0, 3) : NSFAM), flip = Math.random() < .5;
  const opp = flip ? t[1] : t[0], adj = flip ? t[0] : t[1];
  const ori = o.ori || (level === "sweet" ? pick(ORIS.slice(0, 4)) : pick(ORIS));
  const mark = o.mark || (level === "sweet" ? "A" : pick(["A", "B"]));
  const Ls = pick(LETTERS).split(""), sh = shuffle([0, 1, 2]);
  const L = { A:Ls[sh[0]], B:Ls[sh[1]], C:Ls[sh[2]] };
  /* the lengths seen from the marked angle */
  const len = { AB:t[2], BC:opp, AC:adj }, g = GEO_OF[mark];
  const r = { hyp:len[g.hyp], opp:len[g.opp], adj:len[g.adj] };
  return { t, opp, adj, ori, mark, L, len, r, g };
}
const sideName = (T, g) => T.L[g[0]] + T.L[g[1]];
/* the model: tab 2 of the tool on another triangle (another triple, other letters) */
function nsModel(T, stop){
  const others = [[3, 4, 5], [5, 12, 13], [8, 15, 17]].filter(t => FAMKEY(t) !== FAMKEY(T.t) && !(T.t[0] / T.t[2] === t[0] / t[2]));
  const t = pick(others.length ? others : [[3, 4, 5]]), Ls = pick(LETTERS.filter(l => !l.includes(T.L.A))).split("");
  const mq = { tab:2, fam:FAMKEY(t).replace(/-/g, ""), rise:t[0], run:t[1], slope:t[2], L:{ A:Ls[0], B:Ls[1], C:Ls[2] } };
  return { mq, R:derive(mq), set:trSet(2, { letters:true }), stop:stop || "last", view:"Naming the sides (another triangle)" };
}
const NAMEWHY = () => `The <b>hypotenuse</b> faces the right angle: it's the longest side. The <b>opposite</b> side is across from the angle (it doesn't touch it). The <b>adjacent</b> side is next to the angle and isn't the hypotenuse.`;
/* ---------- label every side ---------- */
function nsName(level){
  const T = nsTri(level);
  const lettersOn = level === "medium" || level === "spicy";
  const two = level === "spicy";
  const right = {}; ["AB", "BC", "AC"].forEach(g => { right[g] = ROLE_AT(T.mark, g); });
  const tri = { opp:T.opp, adj:T.adj, ori:T.ori, mark:T.mark, angLab:two ? "α" : "θ", angCol:PC.COL.ang, L:lettersOn ? T.L : null,
    mark2:two ? { at:T.mark === "A" ? "B" : "A", lab:"θ", col:PC.COL.muted } : null };
  const q = two ? `Two angles are marked. Click each side to name it from the angle <b>α</b> at ${T.L[T.mark]}: hypotenuse, opposite or adjacent.`
    : lettersOn ? `Click each side to name it from the angle θ at ${T.L[T.mark]}: hypotenuse, opposite or adjacent.`
    : `Click each side to name it from the angle θ: hypotenuse, opposite or adjacent.`;
  return LABEL(Object.assign({ cat:"tr-name", q, tri, right, why:() => NAMEWHY() + (two ? " From α the opposite and adjacent sides are the other way round to θ's." : "") }, nsModel(T)));
}
/* ---------- which side is it? ---------- */
function nsSide(level){
  const T = nsTri(level), role = pick(level === "sweet" ? ["hyp", "opp", "adj", "opp", "adj"] : ["opp", "adj", "opp", "adj", "hyp"]);
  const g = T.g[role], words = { hyp:"the hypotenuse", opp:"the side opposite θ", adj:"the side adjacent to θ" };
  if(level === "sweet" || level === "mild"){
    const tri = { opp:T.opp, adj:T.adj, ori:T.ori, mark:T.mark, angLab:"θ" };
    return PICK(Object.assign({ cat:"tr-side", q:`Click ${words[role]}.`, tri, ans:g, why:() => NAMEWHY() }, nsModel(T)));
  }
  /* with the triangle's letters: a picture at Medium, words only at Spicy */
  const at = T.L[T.mark], rt = T.L.C;
  const q = `In triangle ${T.L.A}${T.L.B}${T.L.C} the right angle is at ${rt}. Which side is ${role === "hyp" ? "the hypotenuse" : role === "opp" ? `opposite the angle at ${at}` : `adjacent to the angle at ${at}`}?`;
  const opts = [sideName(T, g)].concat(["AB", "BC", "AC"].filter(x => x !== g).map(x => sideName(T, x)));
  const pic = level === "medium" ? PC.tri({ opp:T.opp, adj:T.adj, ori:T.ori, mark:T.mark, angLab:"", L:T.L }) : "";
  return MC(Object.assign({ cat:"tr-side", q, pic, opts:opts.map(s => `<span class="eq it">${s}</span>`), row:true,
    why:() => `From the angle at ${at}: the hypotenuse ${sideName(T, T.g.hyp)} faces the right angle at ${rt}; ${sideName(T, T.g.opp)} is opposite ${at} (it doesn't touch ${at}); ${sideName(T, T.g.adj)} is adjacent (it touches ${at}).` + (level === "spicy" ? " A quick sketch helps." : "") },
    level === "medium" ? nsModel(T) : {}));
}
/* ---------- write a ratio ---------- */
const FN3 = ["sin", "cos", "tan"];
const fracWhy = (fn, n, d) => `${fn} = ${ratioWords(fn)} = ${n}/${d}.`;
function nsRatio(level){
  const fn = pick(FN3), T = nsTri(level), [tp, bt] = RAT[fn];
  const n = T.r[tp], d = T.r[bt];
  const wrong = FN3.filter(g => g !== fn).map(g => ({ n:T.r[RAT[g][0]], d:T.r[RAT[g][1]], msg:`That's ${g} (${ratioWords(g)}). ${fn} is ${ratioWords(fn)}.` }));
  const slips = [{ n:d, d:n, msg:`That's upside down: ${fn} is ${ratioWords(fn)}, so the ${NAME[tp]} goes on top.` }].concat(wrong);
  const L3 = { AB:{ t:String(T.len.AB) }, BC:{ t:String(T.len.BC) }, AC:{ t:String(T.len.AC) } };
  if(level === "sweet" || level === "mild"){
    const tri = { opp:T.opp, adj:T.adj, ori:T.ori, mark:T.mark, angLab:"θ", labs:L3 };
    return FRAC(Object.assign({ cat:"tr-ratio", q:`Write ${fn} θ as a fraction.`, pic:PC.tri(tri), n, d, pre:`${fn} ${TH} =`, slips,
      why:() => `From θ: the ${NAME[tp]} is ${n} and the ${NAME[bt]} is ${d}. ` + fracWhy(fn, n, d) }, nsModel(T)));
  }
  if(level === "medium"){
    if(Math.random() < .5){
      /* letters: which fraction is cos Q? */
      const at = T.L[T.mark], S2 = r => sideName(T, T.g[r]);
      const opts = [FRH(S2(tp), S2(bt))].concat(wrong.map((w, i) => { const g = FN3.filter(x => x !== fn)[i]; return FRH(S2(RAT[g][0]), S2(RAT[g][1])); }), [FRH(S2(bt), S2(tp))]);
      return MC(Object.assign({ cat:"tr-ratio", q:`Which of these is ${fn} ${at}?`, pic:PC.tri({ opp:T.opp, adj:T.adj, ori:T.ori, mark:T.mark, angLab:"", L:T.L }), opts:opts.map(h => `<span class="eq it">${h}</span>`), row:true,
        why:() => `From the angle at ${at}: ${fn} = ${ratioWords(fn)} = ${S2(tp)}/${S2(bt)}.` }, nsModel(T)));
    }
    /* two sides given: find the third by Pythagoras first */
    const hide = pick(["AB", "BC", "AC"]), labs = Object.assign({}, L3); labs[hide] = { t:"?", c:PC.COL.muted };
    return FRAC({ cat:"tr-ratio", q:`Write ${fn} θ as a fraction. You'll need the third side first.`, pic:PC.tri({ opp:T.opp, adj:T.adj, ori:T.ori, mark:T.mark, angLab:"θ", labs }), n, d, pre:`${fn} ${TH} =`, slips,
      why:() => `By Pythagoras the missing side is ${T.len[hide]} (${T.t[0]}² + ${T.t[1]}² = ${T.t[2]}²). From θ the ${NAME[tp]} is ${n} and the ${NAME[bt]} is ${d}: ` + fracWhy(fn, n, d) });
  }
  /* Spicy: one ratio from another, no picture */
  const t = pick(NSFAM.slice(0, 4).concat([[20, 21, 29]])), op = pick([0, 1]), R2 = { opp:t[op], adj:t[1 - op], hyp:t[2] };
  const given = pick(FN3.filter(g => g !== fn)), gn = R2[RAT[given][0]], gd = R2[RAT[given][1]];
  const an = R2[tp], ad = R2[bt];
  const sl2 = [{ n:ad, d:an, msg:`That's upside down: ${fn} is ${ratioWords(fn)}.` }].concat(FN3.filter(g => g !== fn).map(g => ({ n:R2[RAT[g][0]], d:R2[RAT[g][1]], msg:`That's ${g}, not ${fn}.` })));
  return FRAC({ cat:"tr-ratio", q:`θ is an acute angle in a right triangle, and ${given} θ = ${FRH(gn, gd)}. Write ${fn} θ as a fraction. (A sketch helps.)`, n:an, d:ad, pre:`${fn} ${TH} =`, slips:sl2,
    why:() => `Sketch it: ${given} θ = ${gn}/${gd} gives the ${NAME[RAT[given][0]]} ${gn} and the ${NAME[RAT[given][1]]} ${gd}. Pythagoras gives the third side (${t[0]}, ${t[1]}, ${t[2]}). Then ${fn} θ = ${ratioWords(fn)} = ${an}/${ad}.` });
}
/* ---------- which ratio uses these two sides? ---------- */
const FNOPTS = () => FN3.map(f => `<b class="fnB">${f}</b>`);
function nsWhich(level){
  if(level === "sweet"){
    const fn = pick(FN3), [tp, bt] = RAT[fn], form = Math.random() < .5;
    const q = form ? `Which ratio is ${NAME[tp]} ÷ ${NAME[bt]}?` : `Which ratio uses the ${NAME[tp]} side and the ${NAME[bt]}?`;
    const T = nsTri("sweet");
    return MC(Object.assign({ cat:"tr-which", q, opts:FNOPTS(), right:FN3.indexOf(fn), keep:true, row:true,
      why:() => `sin = opposite ÷ hypotenuse, cos = adjacent ÷ hypotenuse, tan = opposite ÷ adjacent. So it's ${fn}.` }, nsModel(T, "swap")));
  }
  if(level === "mild" || level === "medium"){
    const g4 = gen4({ ctx:level === "medium" ? "ctx" : "no", turn:level === "mild", dp:1 });
    const R = g4.R, fn = R.fn, A = angS(R.a);
    const q = R.c ? `${R.c.intro[R.known](vs(R.kv))} ${R.c.angle(A)} ${R.c.ask[R.want]} Which ratio connects what you know and what you want?`
      : `Which ratio connects the ${sideLabT(R.kv, R.u)} side and ${XV}?`;
    return MC({ cat:"tr-which", q, pic:R.c ? "" : pic4(R), opts:FNOPTS(), right:FN3.indexOf(fn), keep:true, row:true, mq:g4.q, R, set:g4.set, stop:"name", view:"Naming the sides from the angle",
      why:() => `From the ${A} angle, ${vs(R.kv)}${R.u ? " " + R.u : ""} is the ${NAME[R.known]} and ${R.c ? "the side you want" : "x"} is the ${NAME[R.want]}. ${cap(ratioWords(fn))} is ${fn}.` });
  }
  /* Spicy: letters only */
  const T = nsTri("spicy"), at = T.L[T.mark], fn = pick(FN3), [tp, bt] = RAT[fn], know = pick([tp, bt]), want = know === tp ? bt : tp;
  const S2 = r => sideName(T, T.g[r]);
  return MC({ cat:"tr-which", q:`In triangle ${T.L.A}${T.L.B}${T.L.C} the right angle is at ${T.L.C}. You know the angle at ${at} and the side ${S2(know)}, and you want ${S2(want)}. Which ratio?`,
    opts:FNOPTS(), right:FN3.indexOf(fn), keep:true, row:true,
    why:() => `From ${at}: ${S2("hyp")} is the hypotenuse (it faces the right angle at ${T.L.C}), ${S2("opp")} is opposite and ${S2("adj")} is adjacent. ${S2(know)} and ${S2(want)} are the ${NAME[know]} and the ${NAME[want]}: ${fn}.` });
}
/* ---------- the same angle, the same ratios ---------- */
function nsSame(level){
  const t = pick(level === "sweet" ? [[3, 4, 5], [5, 12, 13], [8, 15, 17]] : NSFAM.slice(0, 4)), steep = Math.random() < .4;
  const rise = steep ? t[1] : t[0], run = steep ? t[0] : t[1], slope = t[2];
  const mq = { tab:1, fam:FAMKEY(t).replace(/-/g, ""), rise, run, slope }, R = derive(mq);
  const model = { mq, R, set:trSet(1, { pred:false }), stop:"last", maskV:["r1", "r2", "r3"], view:"Similar right triangles" };
  const pic = PC.tri({ opp:rise, adj:run, mark:"A", angLab:"θ", labs:{ BC:{ t:"rise " + rise, c:PC.COL.opp }, AC:{ t:"run " + run, c:PC.COL.adj }, AB:{ t:String(slope) } } });
  if(level === "sweet" || level === "mild"){
    /* the model shows 2 and 3 times as big: the question asks about a size it doesn't show */
    const k = pick([4, 5, 10]), which = level === "sweet" ? "rr" : pick(["rs", "us"]);
    const top = which === "us" ? run : rise, bot = which === "rr" ? run : slope;
    const words = { rr:"rise ÷ run", rs:"rise ÷ sloping side", us:"run ÷ sloping side" }[which];
    model.stop = "why";
    return FRAC(Object.assign({ cat:"tr-same", q:`Every side of this right triangle is made ${k} times as long. What is ${words} for the bigger triangle? Write it as a fraction.`, pic, n:top, d:bot, pre:`${words} =`,
      slips:[{ n:bot, d:top, msg:"That's upside down." }],
      why:() => `The bigger triangle's sides are ${k * rise}, ${k * run} and ${k * slope}: ${words} = ${k * top}/${k * bot} = ${top}/${bot}, the same as the small triangle. Same angle, same shape, same ratios.` }, model));
  }
  if(level === "medium"){
    const fn = pick(FN3);
    return MC(Object.assign({ cat:"tr-same", q:`Why is ${fn} 40° the same number in every right triangle with a 40° angle, big or small?`,
      opts:["They are all the same shape (similar): every side is multiplied by the same scale factor, so dividing one side by another gives the same number.",
        "Because the hypotenuse is always 1 unit long.", "Because the sides of every right triangle are the same length.", `Because ${fn} only depends on one side.`],
      why:() => "Triangles with the same angles are similar: one is the other scaled. Dividing two sides cancels the scale factor, so the ratio depends only on the angle." }, model));
  }
  /* Spicy: a similar triangle's missing side from the ratio */
  const k = pick([2, 3, 4, 5]) + (Math.random() < .4 ? .5 : 0), H2 = slope * k, want = pick(["rise", "run"]);
  const ans = (want === "rise" ? rise : run) * k;
  return ONE({ cat:"tr-same", q:`A second right triangle has the same angle θ and a sloping side of ${V(H2)} cm. How long is its ${want}?`, pic, ans, dp:null, unit:"cm",
    slips:[{ x:want === "rise" ? run * k : rise * k, msg:`That's the ${want === "rise" ? "run" : "rise"}.` }, { x:(want === "rise" ? rise : run) + (H2 - slope), msg:"Adding doesn't keep the shape: similar triangles are scaled (multiplied)." }],
    why:() => `Same angle, same shape: ${want} ÷ sloping side = ${want === "rise" ? rise : run}/${slope} in both. So the ${want} = ${want === "rise" ? rise : run}/${slope} × ${V(H2)} = ${V(ans)} cm (every side × ${V(k)}).` });
}
/* ---------- values from the calculator ---------- */
function nsVal(level, kind){
  if(kind === "scale"){
    /* the 1-triangle scaled: the ratio's value is the side for a hypotenuse (or adjacent side) of 1 */
    const fn = pick(FN3), bot = RAT[fn][1], top = RAT[fn][0];
    const a = { d:rnd(20, 70), m:0 }, r = rd(FN[fn](angV(a)), 4), big = pick([5, 8, 12, 15, 20, 25]), ans = rd(r * big, 2);
    const mq = { tab:3, a, big };
    return ONE({ cat:"tr-val", q:`In a right triangle ${fn} θ ≈ ${V(r)}. The ${NAME[bot]} is ${big} cm. How long is the ${NAME[top]} side, to 2 decimal places?`, ans, dp:2, unit:"cm",
      slips:[{ x:big / r, msg:`You divided. ${fn} θ = ${NAME[top]} ÷ ${NAME[bot]}, so the ${NAME[top]} = ${V(r)} × ${big}.` }, { x:r, msg:`That's ${fn} θ itself: the side when the ${NAME[bot]} is 1. This ${NAME[bot]} is ${big}.` }],
      mq, R:derive(mq), set:trSet(3), stop:"tan", maskV:["s", "sc", "c", "t", "tc", "big"], view:"The 1-triangle",
      why:() => `${fn} θ ≈ ${V(r)} means the ${NAME[top]} is ${V(r)} for every 1 of the ${NAME[bot]} (the 1-triangle). This triangle is ${big} times as big: ${V(r)} × ${big} ≈ ${fx(r * big, 2)} cm.` });
  }
  if(level === "spicy"){
    if(Math.random() < .5){
      const a = rnd(10, 35), b = 90 - a + rnd(-3, 3), fn = pick(["sin", "tan", "cos"]);
      const big = fn === "cos" ? Math.min(a, b) : Math.max(a, b), small = fn === "cos" ? Math.max(a, b) : Math.min(a, b);
      return MC({ cat:"tr-val", q:`Without a calculator: which is bigger, ${fn} ${a}° or ${fn} ${b}°?`, opts:[`${fn} ${big}°`, `${fn} ${small}°`, "They are equal", "You can't tell without a calculator"], keep:false,
        why:() => fn === "cos" ? `In the 1-triangle (hypotenuse 1) the adjacent side is cos θ: it shrinks as the angle grows, so cos ${big}° is bigger.`
          : fn === "sin" ? `In the 1-triangle (hypotenuse 1) the opposite side is sin θ: it grows as the angle grows, so sin ${big}° is bigger.`
          : `With the adjacent side 1, the opposite side is tan θ: it grows as the angle grows, so tan ${big}° is bigger.` });
    }
    const fn = pick(["sin", "cos"]), v = pick([1.2, 1.5, 1.05, 2]);
    return MC({ cat:"tr-val", q:`Jo's calculator gives an error for ${fn}⁻¹(${v}). Why?`, opts:[`${fn} of an angle in a right triangle is never more than 1: the hypotenuse is the longest side.`, "The calculator is in radians.", `${v} is too small.`, "You must round it first."],
      why:() => `${fn} θ = ${ratioWords(fn)}, and the hypotenuse is the longest side, so the fraction is less than 1. No angle has ${fn} = ${v}.` });
  }
  const fn = pick(FN3);
  let a, dp = 4;
  if(level === "sweet"){
    if(Math.random() < .45){ const nice = pick([["sin", 30], ["cos", 60], ["tan", 45]]); a = { d:nice[1], m:0 }; dp = null; return valItem(nice[0], a, null, level); }
    a = { d:rnd(12, 78), m:0 }; dp = 2;
  } else if(level === "mild") a = { d:rnd(10, 80), m:0 };
  else a = { d:rnd(12, 76), m:rnd(1, 59) };
  return valItem(fn, a, dp, level);
}
function valItem(fn, a, dp, level){
  const av = angV(a), v = FN[fn](av), ans = dp == null ? rd(v, 4) : rd(v, dp);
  const nud = [{ x:radV[fn](av), msg:RADMSG }];
  const slips = FN3.filter(g => g !== fn).map(g => ({ x:FN[g](av), msg:`That's ${g} ${angS(a)}. Press the ${fn} key.` }));
  if(a.m) slips.push({ x:FN[fn](a.d + a.m / 100), msg:`${angS(a)} isn't ${a.d}.${String(a.m).padStart(2, "0")}°: use the °′″ key (${a.d} °′″ ${a.m} °′″).` });
  const keys = [fn, ...angKeys(a), "eq"];
  const mq = { tab:3, a, big:pick([5, 8, 10, 12]) };
  return ONE({ cat:"tr-val", q:`Use your calculator (in degrees). Find ${fn} ${angS(a)}${dp == null ? "." : ` to ${dp === 2 ? "2" : "4"} decimal places.`}`, ans, dp, pre:`${fn} ${angS(a)} ≈`, slips, nudges:nud,
    mq, R:derive(mq), set:trSet(3), stop:"last", maskV:["s", "sc", "c", "t", "tc", "big"], view:"The 1-triangle",
    why:() => `Press ${keys.map(k => /^\d$/.test(k) ? k : k === "eq" ? "=" : k === "dms" ? "°′″" : k).join(" ").replace(/(\d) (?=\d)/g, "$1")}: ${fn} ${angS(a)} = ${calcShow(v)}…, so about ${dp == null ? V(rd(v, 4)) : fx(v, dp)}.` });
}
/* ---------- spot the mistake ---------- */
function nsMis(level){
  const T = nsTri(level === "mild" ? "mild" : "spicy"), who = pick(NAMESP), kind = pick(["hypAdj", "rightAngle", "sinAdj", "upside", "otherAngle"]);
  const tri = { opp:T.opp, adj:T.adj, ori:T.ori, mark:T.mark, angLab:"θ", labs:{ AB:{ t:String(T.len.AB) }, BC:{ t:String(T.len.BC) }, AC:{ t:String(T.len.AC) } } };
  const r = T.r;
  let claim, right, others;
  if(kind === "hypAdj"){
    claim = `${who} says the hypotenuse is the adjacent side, because it's next to θ.`;
    right = "The hypotenuse is next to θ too, but it faces the right angle: it's always the hypotenuse. The adjacent side is the OTHER side next to θ.";
    others = ["Nothing: any side next to θ is adjacent.", "The adjacent side is the longest side.", "The hypotenuse is opposite θ."];
  } else if(kind === "rightAngle"){
    claim = `${who} named the opposite side as the one across from the right angle.`;
    right = "The side across from the right angle is the hypotenuse. The opposite side is across from θ, the angle you're working from.";
    others = ["Nothing: that's the opposite side.", "The opposite side is always the shortest side.", "It's the adjacent side."];
  } else if(kind === "sinAdj"){
    claim = `${who} wrote sin θ = ${r.adj}/${r.hyp}.`;
    right = `${r.adj}/${r.hyp} is adjacent ÷ hypotenuse, which is cos θ. sin θ = opposite ÷ hypotenuse = ${r.opp}/${r.hyp}.`;
    others = [`Nothing: sin θ = ${r.adj}/${r.hyp}.`, `It should be ${r.hyp}/${r.adj}.`, `sin θ = ${r.opp}/${r.adj}.`];
  } else if(kind === "upside"){
    claim = `${who} wrote tan θ = ${r.adj}/${r.opp}.`;
    right = `It's upside down: tan θ = opposite ÷ adjacent = ${r.opp}/${r.adj}.`;
    others = [`Nothing: tan θ = ${r.adj}/${r.opp}.`, `tan θ = ${r.opp}/${r.hyp}.`, `tan θ uses the hypotenuse.`];
  } else {
    claim = `${who} wrote cos θ = ${r.opp}/${r.hyp}, reading the sides from the other acute angle.`;
    right = `From θ the adjacent side is ${r.adj}, so cos θ = ${r.adj}/${r.hyp}. ${r.opp}/${r.hyp} is the cosine of the OTHER angle.`;
    others = [`Nothing: cos θ = ${r.opp}/${r.hyp}.`, `cos θ = ${r.hyp}/${r.opp}.`, `cos θ = ${r.opp}/${r.adj}.`];
  }
  return MC(Object.assign({ cat:"tr-nmis", q:`${claim} What's wrong?`, pic:PC.tri(tri), opts:[right].concat(others), two:false,
    why:() => right }, level === "mild" ? nsModel(T) : {}));
}
