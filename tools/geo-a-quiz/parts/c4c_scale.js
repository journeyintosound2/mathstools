
/* =====================================================================
   SCALE DRAWINGS (scope scale) — tab 5 of the tool: the tool's plans (a
   backyard, a unit, a national park), what a scale means, measuring a
   plan with a ruler you drag, plan → real, real → plan, finding the
   scale, choosing a scale that fits a page, and areas from a plan
   ===================================================================== */
const PLAN_BY = { sweet:["yard", "house"], mild:["yard", "house", "map"], medium:["yard", "house", "map"], spicy:["yard", "house", "map"] };
const RULER0 = { x:.4, y:-1.95, a:0 };
/* a plan question: { pid, n, e, L, cm, rt, one } (no diagonal sides, and lengths long enough to measure) */
function gen5(level, o){
  o = o || {};
  for(let t = 0; t < 200; t++){
    const pid = o.pid || pick(o.pids || PLAN_BY[level]), P = PLANS[pid], n = o.n || pick(P.scales);
    const es = P.edges.filter(e => !e.diag && (o.minL == null || Math.hypot(e.b[0] - e.a[0], e.b[1] - e.a[1]) >= o.minL));
    const e = pick(es); if(!e) continue;
    const q = { tab:5, kind:o.kind || "real", plan:pid, n, edge:e.k }, R = derive(q);
    if(!isInt(R.L * 10) || !isInt(Math.round(R.rt.v * 1e6) / 1e4)) continue;   /* the real length exact to 2 decimal places (4.375 m would print as 4.38) */
    if(level === "sweet" && !isInt(R.rt.v)) continue;
    /* past Sweet, 1 : 100 is too easy a question (the number stays the same): it stays for measuring */
    if(level !== "sweet" && n === 100 && !o.any100) continue;
    if(o.test && !o.test(R)) continue;
    return { q, R, P, pid, n, e:R.e, L:R.L, cm:R.cm, rt:R.rt, one:realText(n, P.u) };
  }
  const q = DEFQ[5](), R = derive(q);
  return { q, R, P:R.plan, pid:"yard", n:R.n, e:R.e, L:R.L, cm:R.cm, rt:R.rt, one:realText(R.n, R.plan.u) };
}
const model5 = (g, kind, stop) => ({ mq:Object.assign({}, g.q, { kind }), R:derive(Object.assign({}, g.q, { kind })), set:ssSet(5, { t5q:kind, t5plan:g.pid }), stop, view:"Scale drawings", key:"g5:" + g.pid + g.n + g.e.k + kind });
const barLabOf = g => i => realText(i * g.n, g.P.u).t;
const planPic = (g, o) => GF.plan(Object.assign({ plan:g.P, n:g.n, scale:true, bar:true, scaleText:ratioText(g.n), barLab:barLabOf(g), s:34 }, o || {})).svg;
const toU = (cm, u) => u === "km" ? `${vs(cm)} cm ÷ 100 ÷ 1000 = ${vs(cm / 100000)} km` : u === "m" ? `${vs(cm)} cm ÷ 100 = ${vs(cm / 100)} m` : `${vs(cm)} cm`;
/* the usual slips going from centimetres to the real unit */
function unitSlips(cm, rt){
  const out = [], nud = [];
  if(rt.u === "m"){ nud.push({ x:cm, msg:`That's ${vs(cm)} centimetres. The question asks for metres: ${vs(cm)} ÷ 100.` }); out.push({ x:cm / 10, msg:`There are 100 cm in a metre, not 10: ${vs(cm)} ÷ 100.` }); out.push({ x:cm / 1000, msg:`There are 100 cm in a metre: ${vs(cm)} ÷ 100.` }); }
  if(rt.u === "km"){ nud.push({ x:cm, msg:`That's ${vs(cm)} centimetres. The question asks for kilometres: ÷ 100 to metres, then ÷ 1000 to kilometres.` }); nud.push({ x:cm / 100, msg:`That's ${vs(cm / 100)} metres. Change it to kilometres: ÷ 1000.` }); out.push({ x:cm / 1000, msg:`From centimetres to kilometres is ÷ 100 (to metres) then ÷ 1000: ÷ 100 000 altogether.` }); out.push({ x:cm / 10000, msg:`From centimetres to kilometres is ÷ 100 000 (100 cm in a metre, 1000 m in a kilometre).` }); }
  return { out, nud };
}

/* what does 1 : n mean? */
function dMeans(level){
  const g = gen5(level), n = g.n, one = g.one, P = g.P;
  const wrongs = P.u === "km" ? [`1 cm on the map is ${vs(n)} km in real life`, `${vs(n)} cm on the map is 1 cm in real life`, `The park is ${vs(n)} cm across`]
    : [`1 cm on the plan is ${vs(n)} m in real life`, `${vs(n)} cm on the plan is 1 cm in real life`, `The ${P.name} is ${vs(n)} cm long`];
  const w = P.u === "km" ? "map" : "plan";
  return MC(Object.assign(model5(g, "real", "plan"), { cat:"sd-mean", q:`A ${P.name} is drawn to a scale of <b>${ratioText(n)}</b>. What does that mean?`,
    opts:[`1 cm on the ${w} is ${vs(n)} cm (${one.t}) in real life`].concat(wrongs), two:true,
    why:() => `A scale compares a length on the ${w} with the real length, in the SAME units: 1 cm on the ${w} stands for ${vs(n)} cm in real life, which is ${one.t}. Everything is ${vs(n)} times as long in real life.` }));
}
/* read the scale bar */
function dBar(level){
  const g = gen5(level, { pids:level === "sweet" ? ["yard", "house"] : PLAN_BY[level] }), one = g.one, n = g.n;
  const pic = planPic(g, { scale:false });
  /* no model: its board writes the scale beside the bar */
  if(level === "sweet") return ONE({ cat:"sd-bar", q:`Each part of the scale bar under the plan is 1 cm long. How far in real life does 1 cm on the plan stand for?`, pic, ans:one.v, unit:one.u,
    slips:[{ x:one.v * 2, msg:`Read the first mark after 0: that's 1 cm on the bar.` }], nudges:[{ x:n, msg:`That's ${vs(n)} centimetres. The bar is labelled in ${one.u === "km" ? "kilometres" : "metres"}.` }],
    why:() => `The first part of the bar, 1 cm long, reaches ${one.t}. So 1 cm on the plan stands for ${one.t} in real life.` });
  return ONE({ cat:"sd-bar", q:`Each part of the scale bar is 1 cm long. Write the scale of this ${g.P.u === "km" ? "map" : "plan"} as a ratio.`, pic, ans:n, pre:"1 :", int:true,
    slips:[{ x:one.v, msg:`That compares centimetres with ${one.u === "km" ? "kilometres" : "metres"}. A scale uses the same units on both sides: change ${one.t} to centimetres.` }],
    why:() => `1 cm on the bar stands for ${one.t} = ${vs(n)} cm. Same units on both sides: the scale is ${ratioText(n)}.` });
}
/* measure with the ruler, then the real length (Sweet and Mild) */
function dMeasure(level){
  const g = gen5(level, { pids:level === "sweet" ? ["yard", "house"] : ["yard", "house", "map"], minL:1.5, any100:true }), L = g.L, n = g.n, rt = g.rt, P = g.P;
  const conv = m => realText(m * n, P.u).v;
  const us = unitSlips(L * n, rt);
  const w = P.u === "km" ? "map" : "plan";
  /* the plan is the workspace: it gets the whole card (no model beside; the reason comes with the answer) */
  const it = MULTI({ cat:"sd-measure",
    q:`Drag the ruler onto the ${w} and measure <b>${g.e.name}</b> (the pink line). The scale is ${ratioText(n)}. How long is it in real life?`,
    ans:[L, rt.v], labs:[`On the ${w}`, "In real life"], units:["cm", rt.u], tol:[.2, null],   /* Jeff (19 Dec): within 2 mm */
    slips:[[{ x:L + 1, msg:`Put the 0 of the ruler (not its end) at one end of the pink line.` }, { x:L - 1, msg:`Put the 0 of the ruler at one end of the pink line, and read the mark at the other end.` }], us.out],
    nudges:[[], us.nud], chk:[null, (x, vals) => {
      const m = vals[0];
      if(m != null && Math.abs(m - L) <= .2 + 1e-9 && Math.abs(x - conv(m)) <= 1e-6 * Math.max(1, x)) return true;
      return null;
    }],
    why:() => `Measured: ${vs(L)} cm. ${ratioText(n)} means 1 cm on the ${w} stands for ${vs(n)} cm in real life, so ${vs(L)} × ${vs(n)} = ${vs(L * n)} cm` + (rt.u === "cm" ? "." : ` and ${toU(L * n, rt.u)}.`) });
  it.ruler = { pid:g.pid, n, e:g.e, r:Object.assign({}, RULER0), bar:barLabOf(g) };
  return it;
}
/* plan → real, the length given */
function dReal(level){
  /* not 1, 2 or 3 cm: the scale bar's marks would say the answer */
  const g = gen5(level, { test:R => level === "spicy" || ![1, 2, 3].includes(R.L) }), L = g.L, n = g.n, rt = g.rt, P = g.P, w = P.u === "km" ? "map" : "plan", us = unitSlips(g.cm, rt);
  return ONE(Object.assign(model5(g, "real", "measure"), { cat:"sd-real",
    q:`On a ${w} drawn to a scale of ${ratioText(n)}, ${g.e.name} is ${vs(L)} cm long. How long is it in real life?`,
    pic:level === "spicy" ? "" : planPic(g, { edge:g.e, lenLabel:`${vs(L)} cm` }), ans:rt.v, unit:rt.u,
    slips:us.out.concat([{ x:L / n, msg:`You divided. Real life is BIGGER than the ${w}: multiply by ${vs(n)}.` }, { x:rt.v * 10, msg:`Check the units: ${vs(g.cm)} cm ÷ ${rt.u === "km" ? "100 000" : "100"}.` }]), nudges:us.nud,
    why:() => `${vs(L)} cm × ${vs(n)} = ${vs(g.cm)} cm in real life` + (rt.u === "cm" ? "." : `, and ${toU(g.cm, rt.u)}.`) }));
}
/* real → plan */
function dDrawn(level){
  const g = gen5(level, { pids:level === "mild" ? ["yard", "house"] : PLAN_BY[level] }), L = g.L, n = g.n, rt = g.rt, P = g.P, w = P.u === "km" ? "map" : "plan";
  const nud = rt.u === "cm" ? [] : [{ x:rt.v / n, msg:`That's in ${rt.u === "km" ? "kilometres" : "metres"}: ${rt.t} ÷ ${vs(n)}. The ${w} is measured in centimetres, so change ${rt.t} to centimetres first.` }];
  return ONE(Object.assign(model5(g, "drawn", "scale"), { cat:"sd-drawn",
    q:`In real life, ${g.e.name} is ${rt.t}. How long should it be drawn on a ${w} with a scale of ${ratioText(n)}?`,
    pic:level === "medium" ? planPic(g, { edge:g.e, lenLabel:"? cm" }) : "", ans:L, unit:"cm",
    slips:[{ x:g.cm * n, msg:`You multiplied. The ${w} is SMALLER than real life: divide by ${vs(n)}.` }, { x:rt.v * n, msg:`The ${w} is smaller than real life: change ${rt.t} to centimetres, then divide by ${vs(n)}.` }], nudges:nud,
    why:() => `Same units first: ${rt.t} = ${vs(g.cm)} cm. Then real → ${w} is ÷ ${vs(n)}: ${vs(g.cm)} ÷ ${vs(n)} = ${vs(L)} cm.` }));
}
/* find the scale */
function dScale(level){
  const g = gen5(level, { pids:level === "medium" ? ["yard", "house"] : PLAN_BY[level] }), L = g.L, n = g.n, rt = g.rt, P = g.P, w = P.u === "km" ? "map" : "plan";
  return ONE(Object.assign(model5(g, "scale", "same"), { cat:"sd-scale",
    q:`On a ${w}, ${g.e.name} is drawn ${vs(L)} cm long. In real life it is ${rt.t}. What is the scale of the ${w}?`,
    pic:level === "medium" ? planPic(g, { edge:g.e, lenLabel:`${vs(L)} cm`, scale:false, bar:false }) : "", ans:n, pre:"1 :", int:true,
    slips:[{ x:rt.v / L, msg:`That compares centimetres with ${rt.u === "km" ? "kilometres" : "metres"}. Change ${rt.t} to centimetres first.` }, { x:g.cm, msg:`Divide both numbers by ${vs(L)}, so the first number is 1: ${vs(g.cm)} ÷ ${vs(L)}.` }],
    why:() => `Same units: ${rt.t} = ${vs(g.cm)} cm. ${w} : real = ${vs(L)} : ${vs(g.cm)}. Divide both by ${vs(L)}: 1 : ${vs(n)}.` }));
}
/* 1 cm stands for … → a ratio */
function dUnits(level){
  const opts = level === "sweet" ? [[100, "1 m"], [200, "2 m"], [500, "5 m"]] : level === "mild" ? [[250, "2.5 m"], [50, "50 cm"], [1000, "10 m"], [25000, "250 m"]] : [[25000, "250 m"], [50000, "500 m"], [100000, "1 km"], [200000, "2 km"], [125, "1.25 m"]];
  const [n, t] = pick(opts), raw = parseFloat(t);
  return ONE({ cat:"sd-units", q:`On a plan, 1 cm stands for <b>${t}</b> in real life. Write the scale as a ratio.`, ans:n, pre:"1 :", int:true,
    slips:[{ x:raw, msg:`A scale uses the same units on both sides. Change ${t} to centimetres.` }, { x:n / 10, msg:`Check the change to centimetres: 1 m = 100 cm${/km/.test(t) ? " and 1 km = 100 000 cm" : ""}.` }],
    why:() => `${t} = ${vs(n)} cm, so 1 cm on the plan stands for ${vs(n)} cm in real life: ${ratioText(n)}.` });
}
/* which scale makes the biggest drawing? */
function dWhich(level){
  const set = pick([[50, 100, 200, 500], [100, 250, 500, 1000], [1000, 2500, 5000, 10000]]), big = Math.random() < .6;
  const ans = big ? set[0] : set[set.length - 1];
  return MC({ cat:"sd-which", q:`The same netball court is drawn four times, at these scales. Which drawing is the <b>${big ? "biggest" : "smallest"}</b>?`,
    opts:[ratioText(ans)].concat(set.filter(x => x !== ans).map(ratioText)), row:true,
    why:() => `At 1 : n, every centimetre on the page stands for n cm. The bigger n is, the more each centimetre stands for, so the SMALLER the drawing. ${ratioText(ans)} has the ${big ? "smallest" : "biggest"} number, so it is the ${big ? "biggest" : "smallest"} drawing.` });
}
/* choose a scale so it fits the page (the tool's own question) */
function dChoose(level){
  let q = null;
  for(let t = 0; t < 40 && !q; t++){ const c = makeQ5({ t5q:"choose" }); if(c && c.kind === "choose") q = c; }
  if(!q) return dScale(level);
  const R = derive(q), o = R.obj, pg = R.page, n = R.ans, p = R.prev;
  const sc = [20, 25, 50, 75, 100, 125, 150, 200, 250, 500], i = sc.indexOf(n);
  const later = sc.slice(i + 1, i + 3);
  const dW = m => vs(rx(o.W * 100 / m)), dH = m => vs(rx(o.H * 100 / m));
  return MC({ mq:q, R, set:ssSet(5, { t5q:"choose" }), stop:"page", view:"Choose a scale", key:"g5c:" + o.name + n, cat:"sd-choose",
    q:`A plan of ${o.name}, ${vs(o.W)} m by ${vs(o.H)} m, must fit in a space ${vs(pg.w)} cm by ${vs(pg.h)} cm on the page. Which scale gives the <b>biggest</b> drawing that fits?`,
    opts:[ratioText(n), ratioText(p)].concat(later.map(ratioText)), whys:[null, `At ${ratioText(p)} it would be ${dW(p)} cm by ${dH(p)} cm: too big for the space.`].concat(later.map(m => `At ${ratioText(m)} it fits (${dW(m)} cm by ${dH(m)} cm), but ${ratioText(n)} fits too and is bigger.`)),
    row:true, why:() => `${vs(o.W)} m = ${vs(o.W * 100)} cm. At ${ratioText(p)}: ${dW(p)} cm by ${dH(p)} cm, too big. At ${ratioText(n)}: ${dW(n)} cm by ${dH(n)} cm, which fits. A bigger number would make it smaller still.` });
}
/* an area from a plan */
function dArea(level){
  for(let t = 0; t < 60; t++){
    const pid = pick(["yard", "house"]), P = PLANS[pid], it = pick(P.items.filter(x => x.t === "rect" && x.lab)), n = pick(P.scales);
    const a = it.w, b = it.h, A = a * n / 100, B = b * n / 100, ans = rx(A * B);
    if(!isInt(ans * 100) || A === B || [a, b, n, A, B].some(v => Math.abs(v - ans) < 1e-9)) continue;
    return ONE({ cat:"sd-area", q:`On a plan drawn to a scale of ${ratioText(n)}, the ${it.lab} is a rectangle ${vs(a)} cm by ${vs(b)} cm. What is the real area of the ${it.lab}?`,
      ans, unit:"m²",
      slips:[{ x:rx(a * b * n / 10000), msg:`That multiplies the area by ${vs(n)} once. Every LENGTH is × ${vs(n)}: find the real length and width first, then multiply them.` }, { x:rx(2 * (A + B)), msg:`That's the perimeter. Area = length × width.` },
        { x:rx(a * b * n * n), msg:`That's in square centimetres. Change the real lengths to metres first: ${vs(a * n)} cm = ${vs(A)} m.` }],
      why:() => `Real length: ${vs(a)} × ${vs(n)} = ${vs(a * n)} cm = ${vs(A)} m. Real width: ${vs(b)} × ${vs(n)} = ${vs(b * n)} cm = ${vs(B)} m. Area = ${vs(A)} × ${vs(B)} = ${vs(ans)} m². (Not ${vs(a * b)} × ${vs(n)}: the area is × ${vs(n)}², because both lengths are × ${vs(n)}.)` });
  }
  return dReal(level);
}
/* spot the mistake */
function dMis(level){
  const nm = pick(NAMESP), kind = pick(["units", "way", "ratio"]);
  if(kind === "units"){
    const n = pick([200, 250, 500]), L = rnd(3, 9), cm = L * n;
    return MC({ cat:"sd-mis", q:`On a plan drawn to a scale of ${ratioText(n)}, a wall is ${L} cm long. ${nm} says the real wall is ${L} × ${n} = ${vs(cm)} m long. What went wrong?`,
      opts:[`${vs(cm)} is in centimetres: the wall is ${vs(cm)} cm = ${vs(cm / 100)} m`, `${nm} should have divided: ${L} ÷ ${n}`, `Nothing: the wall is ${vs(cm)} m`, `The scale means 1 cm stands for ${n} m`], two:true,
      why:() => `1 : ${n} uses the same units on both sides, so ${L} cm on the plan is ${vs(cm)} CENTIMETRES in real life: ${vs(cm)} ÷ 100 = ${vs(cm / 100)} m.` });
  }
  if(kind === "way"){
    const n = pick([50, 100, 200]), m = rnd(2, 8) * (n === 50 ? 1 : 2), cm = m * 100, L = cm / n;
    if(!isInt(L * 10)) return dMis(level);
    return MC({ cat:"sd-mis", q:`A real bench is ${m} m long. ${nm} wants to draw it on a plan with a scale of ${ratioText(n)} and works out ${vs(cm)} × ${n} = ${vs(cm * n)} cm. What went wrong?`,
      opts:[`From real life to the plan, divide: ${vs(cm)} ÷ ${n} = ${vs(L)} cm`, `${nm} should have used ${m} × ${n} = ${vs(m * n)} cm`, `Nothing: the drawing is ${vs(cm * n)} cm`, `${nm} should have added ${n}`], two:true,
      why:() => `A plan is SMALLER than real life. ${m} m = ${vs(cm)} cm, and ${vs(cm)} ÷ ${n} = ${vs(L)} cm on the plan.` });
  }
  const L = pick([2, 4, 5]), m = L * pick([2, 3, 5]), cm = m * 100, n = cm / L;
  return MC({ cat:"sd-mis", q:`On a plan, ${/^(8|11|18)\b/.test(String(m)) ? "an" : "a"} ${m} m fence is drawn ${L} cm long. ${nm} says the scale is ${L} : ${m}, which is 1 : ${vs(m / L)}. What went wrong?`,
    opts:[`The units aren't the same: ${m} m = ${vs(cm)} cm, so the scale is 1 : ${vs(n)}`, `It should be ${m} : ${L}`, `Nothing: the scale is 1 : ${vs(m / L)}`, `The scale should be ${L} × ${m}`], two:true,
    why:() => `A scale compares lengths in the same units. ${m} m = ${vs(cm)} cm, so plan : real = ${L} : ${vs(cm)} = 1 : ${vs(n)}.` });
}
