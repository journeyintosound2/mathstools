
/* =====================================================================
   VARIABLES AND CAUSE (the tool's tab 1: one variable or two, which goes
   across, an association that is not a cause)
   ===================================================================== */
const whoOf = o => o.ctx ? BVI[o.ctx] : null;
/* a sorting question for the model, and the bank's questions it does NOT use (so the model is a worked example, not the answer) */
function varsModel(){
  const g = gen(1, "vars"); if(!g) return null;
  const used = new Set(g.R.qs.map(o => o.q));
  return { g, pool:QB.filter(o => !used.has(o.q)) };
}
const ONE_OPTS = ["One numerical variable: one measurement of each", "One numerical variable, compared between groups", "Two numerical variables: a pair of measurements of each"];
function oneWhy(o){
  if(o.two){ const c = whoOf(o); return `Each ${c.who} gives a <b>pair</b> of measurements: ${lc(o.ind)} and ${lc(o.dep)}. That is two numerical variables, shown on a scatter plot.`; }
  if(o.grp) return `One measurement of each (${o.v}), compared across ${o.g}: that is still <b>one</b> numerical variable, shown as box plots side by side.`;
  return `One measurement of each: ${o.v}. That is <b>one</b> numerical variable, shown on a dot plot or histogram.`;
}
function vcOne(L, kind){
  const M = varsModel(); if(!M) return null;
  let pool = M.pool;
  if(L === "sweet") pool = pool.filter(o => !o.grp);
  if(kind) pool = pool.filter(o => kind === "two" ? o.two : kind === "grp" ? o.grp : !o.two && !o.grp);
  const o = pick(pool); if(!o) return null;
  const opts = L === "sweet" ? [ONE_OPTS[0], ONE_OPTS[2]] : ONE_OPTS.slice();
  const right = opts.indexOf(o.two ? ONE_OPTS[2] : o.grp ? ONE_OPTS[1] : ONE_OPTS[0]);
  return MC({ cat:"bv-one", mq:M.g.q, R:M.g.R, set:tvSet(1), stop:"check",
    q:`A class wants to answer this question: <span class="qQ">“${o.q}”</span> What data do they need?`, opts, right, keep:true, two:true,
    why:() => oneWhy(o) });
}
function vcAcross(L, mode){
  const M = varsModel(); if(!M) return null;
  const o = pick(M.pool.filter(x => x.two)); if(!o) return null;
  const nm = cap(o.ind), dm = cap(o.dep);
  const why = () => `<b>${nm}</b> goes across: it is the independent variable, the one that might explain or predict the other (${o.why}). ${dm} goes up: the dependent variable.`;
  if(mode === "dep") return MC({ cat:"bv-across", mq:M.g.q, R:M.g.R, set:tvSet(1), stop:"check2",
    q:`<span class="qQ">“${o.q}”</span> Which is the dependent variable: the one that goes <b>up</b> the vertical axis?`, opts:[dm, nm, "It doesn't matter which way round"], two:true,
    why:() => `<b>${dm}</b> goes up: it is the dependent variable, the one being explained or predicted. ${nm} goes across (${o.why}).` });
  if(mode === "why") return MC({ cat:"bv-across", mq:M.g.q, R:M.g.R, set:tvSet(1), stop:"check2",
    q:`<span class="qQ">“${o.q}”</span> Which variable should go across, on the horizontal axis, and why?`,
    opts:[`${nm}, because ${o.why}`, `${dm}, because it is the result we are interested in`, `${dm}, because its numbers are bigger`, "Either: it doesn't matter which way round"], two:true, why });
  return MC({ cat:"bv-across", mq:M.g.q, R:M.g.R, set:tvSet(1), stop:"check2",
    q:`<span class="qQ">“${o.q}”</span> Which variable goes <b>across</b>, on the horizontal axis?`, opts:L === "sweet" ? [nm, dm] : [nm, dm, "It doesn't matter which way round"], row:L === "sweet", two:L !== "sweet", why });
}
function vcGraph(L, kind){
  const M = varsModel(); if(!M) return null;
  let pool = M.pool;
  if(L === "sweet") pool = pool.filter(o => !o.grp);
  if(kind) pool = pool.filter(o => kind === "grp" ? o.grp : kind === "two" ? o.two : !o.two && !o.grp);
  const o = pick(pool); if(!o) return null;
  const opts = ["A scatter plot", "A dot plot or a histogram", "Box plots side by side, on one scale"];
  const right = o.two ? 0 : o.grp ? 2 : 1;
  return MC({ cat:"bv-graph", mq:M.g.q, R:M.g.R, set:tvSet(1), stop:"check",
    q:`<span class="qQ">“${o.q}”</span> Which graph would show the data for this question best?`, opts, right, keep:true, two:true,
    why:() => o.two ? `Each ${whoOf(o).who} gives a pair (${lc(o.ind)} and ${lc(o.dep)}): one dot each on <b>a scatter plot</b>.`
      : o.grp ? `One measurement (${o.v}) compared across ${o.g}: <b>box plots side by side</b> on one scale compare the groups' centres and spreads.`
      : `One measurement of each (${o.v}): <b>a dot plot or histogram</b> shows how it varies.` });
}
/* read a dot: data on the grid's crossings, so it reads exactly */
function gridSet(test, opt, lv){
  for(let t = 0; t < 80; t++){
    const g = gen(2, "table", (q, R) => R.c.str[0] !== "none" && (!test || test(q, R)), Object.assign({ size:"few" }, opt || {}));
    if(!g) continue;
    const og = onGrid(g.q.P, { lv }); if(!og || og.P.length < 5) continue;
    const q = Object.assign({}, g.q, { P:og.P }), R = TV.derive(q);
    if(["x0", "x1", "xs", "y0", "y1", "ys"].some(k => Math.abs(R.fr[k] - og.fr[k]) > 1e-9)) continue;
    return { q, R, mx:og.mx, my:og.my };
  }
  return null;
}
function vcDot(L, typed){
  const D = gridSet(null, null, L); if(!D) return null;
  const { q, R } = D, c = R.c, P = R.P;
  /* a dot near the middle, not the first (the model reads the first one as its example) */
  const order = P.map((p, i) => i).filter(i => i > 0).sort((a, b) => Math.abs(P[a][0] - (R.xlo + R.xhi) / 2) - Math.abs(P[b][0] - (R.xlo + R.xhi) / 2));
  const i = order[rnd(0, Math.min(2, order.length - 1))], [x, y] = P[i];
  const pic = scat(R, { ring:{ i, c:"#db2777" }, mx:D.mx, my:D.my, fine:true });
  const base = { cat:"bv-dot", mq:q, R, set:tvSet(2), stop:"last", pic };
  if(typed){
    const askY = Math.random() < .6, ans = askY ? y : x, other = askY ? x : y;
    return ONE(Object.assign(base, { q:`Each dot is one ${c.who}. Read the <b>${askY ? c.ys : c.xs}</b> of the ringed ${c.who} from the graph.`, ans, tol:(askY ? D.my : D.mx) * .5, unit:askY ? c.yu : c.xu,
      slips:[{ x:other, msg:`That is the ${askY ? c.xs : c.ys}. The ${askY ? `${c.ys} is read on the vertical axis: go across from the dot` : `${c.xs} is read on the horizontal axis: go down from the dot`}.` }],
      why:() => `Go ${askY ? "across from the dot to the vertical axis" : "down from the dot to the horizontal axis"}: the ${askY ? c.ys : c.xs} is <b>${uin(c, askY ? "y" : "x", ans)}</b>.` }));
  }
  const W2 = (a, b) => `${cap(c.xs)} ${uin(c, "x", a)}, ${c.ys} ${uin(c, "y", b)}`;
  const far = P.map((p, j) => j).filter(j => j !== i && Math.abs(P[j][0] - x) > R.xr * .3 && Math.abs(P[j][1] - y) > R.yr * .2);
  const yOff = P.map(p => p[1]).filter(v => Math.abs(v - y) >= D.my * 2);
  const opts = distinct([W2(x, y), W2(y, x), yOff.length ? W2(x, pick(yOff)) : W2(x, r10(y + D.my * 3)), far.length ? W2(...P[pick(far)]) : W2(r10(x + D.mx * 4), y)]);
  if(opts.length < 4) return null;
  return MC(Object.assign(base, { q:`Each dot is one ${c.who}. Which pair does the ringed dot show?`, opts, two:true,
    why:() => `Go down from the dot to read the ${c.xs} (across): ${uin(c, "x", x)}. Go across to read the ${c.ys} (up): ${uin(c, "y", y)}. So <b>${W2(x, y)}</b>.` }));
}
/* an association that is not a cause */
const THIRD_D = { sun:["the day of the week", "the price of an ice cream"], feet:["the colour of their shoes", "the month they were born"], fire:["the colour of the fire trucks", "the day of the week"], rain:["the price of an umbrella", "the time of day"] };
const causeQ = () => gen(1, "cause");
const causeIntro = R => `${ctxLine(R)} Each dot is one ${R.c.who}.`;
function vcAssoc(L){
  const g = causeQ(); if(!g) return null;
  const { q, R } = g, c = R.c;
  return MC({ cat:"bv-assoc", mq:q, R, set:tvSet(1), stop:"assoc", pic:scat(R),
    q:`${causeIntro(R)} <b>${c.ask}</b>`, opts:[`No: they are associated, but the ${c.zs} affects both`, "Yes: the points go up together, so one causes the other", "Yes: the association is strong", "No: there is no association"], two:true,
    why:() => `${c.no} The scatter plot shows a strong association, but an association is not a cause: a third variable, the <b>${c.zs}</b>, goes with both.` });
}
function vcThird(L){
  const g = causeQ(); if(!g) return null;
  const { q, R } = g, c = R.c, d = THIRD_D[c.id] || ["the day of the week", "the weather"];
  return MC({ cat:"bv-third", mq:q, R, set:tvSet(1), stop:"assoc", pic:scat(R),
    q:`${causeIntro(R)} The ${c.xs} and the ${c.ys} are associated. Which <b>third variable</b> could explain it?`, opts:[`The ${c.zs}`, cap(d[0]), cap(d[1]), `The ${c.xs}`], two:true,
    why:() => `${c.no} As the <b>${c.zs}</b> goes up, the ${c.xs} goes up and so does the ${c.ys}. (The ${c.xs} is one of the two variables, not a third.)` });
}
function vcSent(L){
  const g = causeQ(); if(!g) return null;
  const { q, R } = g, c = R.c, three = [c.zs, c.xs, c.ys].slice().sort();
  return GAPS({ cat:"bv-cause", mq:q, R, set:tvSet(1), stop:"assoc", pic:scat(R),
    q:`${causeIntro(R)} ${c.ask} Complete the sentence.`,
    tpl:`The ${c.xs} and the ${c.ys} are @G0@, but one @G1@ the other: the @G2@ affects both.`,
    gaps:[{ opts:["associated", "not associated"], ok:"associated" }, { opts:["causes", "doesn't cause"], ok:"doesn't cause" }, { opts:three, ok:c.zs }],
    why:() => `The ${c.xs} and the ${c.ys} are <b>associated</b>, but one <b>doesn't cause</b> the other: the <b>${c.zs}</b> affects both. ${c.no}` });
}
/* "tends to": an association, not a rule, and not a cause */
function vcTends(L){
  const g = gen(4, "one", (q, R) => R.form === "lin" && R.out < 0 && (R.str === "strong" || R.str === "moderate") && R.c.q); if(!g) return null;
  const { q, R } = g, c = R.c, up = R.dir === "pos", tw = up ? "increase" : "decrease", big = up ? "larger" : "smaller";
  return MC({ cat:"bv-tends", mq:q, R, set:tvSet(4), stop:"plots", pic:scat(R),
    q:`${ctxLine(R)} What does the scatter plot show?`,
    opts:[`As the ${c.xs} increases, the ${c.ys} tends to ${tw}`, `The ${c.xs} causes the ${c.ys} to ${tw}`, `Every ${c.who} with a larger ${c.xs} has a ${big} ${c.ys}`, `There is no association between them`], two:true,
    why:() => `The points go ${up ? "up" : "down"} from left to right, but not every one does: the ${c.ys} <b>tends to ${tw}</b>. A scatter plot shows an association; on its own it can't show that one causes the other.` });
}
function vcDesign(L){
  const M = varsModel(); if(!M) return null;
  const two = pick(M.pool.filter(o => o.two)), ones = shuffle(M.pool.filter(o => !o.two && (L !== "sweet" && L !== "mild" || !o.grp)));
  if(!two || ones.length < 3) return null;
  const others = L === "medium" || L === "spicy" ? [ones.find(o => o.grp) || ones[0]].concat(ones.filter(o => !o.grp).slice(0, 2)) : ones.slice(0, 3);
  const c = whoOf(two);
  return MC({ cat:"bv-design", mq:M.g.q, R:M.g.R, set:tvSet(1), stop:"check",
    q:`Which question needs <b>two</b> numerical variables (a pair of measurements of each person or thing)?`, opts:[two.q].concat(others.map(o => o.q)),
    why:() => `<b>“${two.q}”</b> needs a pair for each ${c.who}: ${lc(two.ind)} and ${lc(two.dep)}. The others measure one thing${others.some(o => o.grp) ? " (one of them compares groups, which is still one variable)" : ""}.` });
}
const TESTC = ["study", "sleep", "screen", "exer", "price"];
function vcTest(L){
  const c = BVI[pick(TESTC)];
  return MC({ cat:"bv-test",
    q:`A scatter plot shows that the ${c.xs} and the ${c.ys} are associated. How could you find out whether the ${c.xs} <b>causes</b> a change in the ${c.ys}?`,
    opts:[`An experiment: change the ${c.xs} on purpose, keep everything else the same, and compare the ${c.ys}`, "Collect more of the same data: a strong enough association proves a cause", "Draw a steeper line of best fit", "Ask people whether they think it is a cause"], two:true,
    why:() => `Data that was just collected can only show an association: something else could be behind it. To test a cause, <b>change one variable on purpose and keep everything else the same</b> (a fair test), then see whether the other changes.` });
}
/* spot the mistake */
function vcMis(L, kind){
  const nm = pick(NAMES);
  kind = kind || pick(["cause", "grp", "axes"]);
  if(kind === "cause"){
    const g = causeQ(); if(!g) return null;
    const { q, R } = g, c = R.c;
    return MC({ cat:"bv-mis", mq:q, R, set:tvSet(1), stop:"assoc", pic:scat(R),
      q:`${causeIntro(R)} ${nm} wrote: <span class="qQ">“This shows that the ${c.xs} makes the ${c.ys} go up.”</span> What is wrong?`,
      opts:[`It only shows an association: the ${c.zs} could make both go up`, "Nothing: the points go up together", "The association is negative, not positive", "There are too few points to show anything"], two:true,
      why:() => `The scatter plot shows that they are associated, not that one causes the other. ${c.no}` });
  }
  if(kind === "grp"){
    const o = pick(QB.filter(x => x.grp));
    return MC({ cat:"bv-mis",
      q:`${nm} plans to draw a scatter plot to answer <span class="qQ">“${o.q}”</span> What is wrong with the plan?`,
      opts:[`Only one numerical variable is measured (${o.v}), compared between groups: use box plots side by side`, "Nothing: a scatter plot can show any data", "The groups should go up the vertical axis", "A scatter plot needs at least 20 points"], two:true,
      why:() => `A scatter plot needs a pair of numbers for each person or thing. Here there is one measurement (${o.v}) compared across ${o.g}: <b>box plots side by side</b> on one scale.` });
  }
  const o = pick(QB.filter(x => x.two)), nmI = lc(o.ind), nmD = lc(o.dep);
  return MC({ cat:"bv-mis",
    q:`${nm} drew a scatter plot for <span class="qQ">“${o.q}”</span> with the ${nmD} across and the ${nmI} up. What should change, and why?`,
    opts:[`Swap them: the ${nmI} goes across, because ${o.why}`, "Nothing: the variable with the bigger numbers goes up", "Nothing: join the dots so the pattern is clearer", "Use a column graph instead"], two:true,
    why:() => `The independent variable (${nmI}) goes across and the dependent variable (${nmD}) goes up: ${o.why}.` });
}
/* a third variable in a story with no data */
const THIRDS = [
  { g:"pop", s:"In towns across Australia, the more libraries a town has, the more crimes are reported there.", z:"The number of people who live in the town", d:["The number of books borrowed", "How long the libraries are open", "The colour of the library cards"] },
  { g:"pop", s:"Towns with more churches also have more cafés.", z:"The number of people who live in the town", d:["The age of the churches", "The price of a coffee", "The size of the cafés"] },
  { g:"cold", s:"In the weeks when more heaters are sold, more people are off work with a cold.", z:"The cold winter weather", d:["The price of the heaters", "The number of heater shops", "How long a cold lasts"] },
  { g:"sun", s:"On days when the school shop sells more hats, more students go to the sick bay with sunburn.", z:"Hot, sunny weather", d:["The colour of the hats", "The price of the hats", "The day of the week"] },
  { g:"sun", s:"On summer days when more ice blocks are sold at the beach, more swimmers are rescued by the lifesavers.", z:"Hot weather: more people go to the beach and swim", d:["The flavour of the ice blocks", "The price of an ice block", "The colour of the lifesavers' flags"] },
  { g:"age", s:"Students in the primary school with longer arms tend to get higher scores in a times-tables test.", z:"Their age (older students have longer arms and know more tables)", d:["Their arm span", "The month the test was held", "Their shoe size"] },
  { g:"age", s:"In a primary school, students with bigger feet tend to have neater handwriting.", z:"Their age (older students have bigger feet and more practice at writing)", d:["The brand of their shoes", "The pen they write with", "The size of their desk"] },
  { g:"rain", s:"In the weeks when more umbrellas are sold, more car crashes are reported.", z:"Rainy weather", d:["The colour of the umbrellas", "The price of an umbrella", "The number of car parks"] }
];
/* two on one paper never share a third variable (two "the number of people in the town" in a row teach nothing new) */
let lastThirdG = "";
function vcThirdNew(L){
  const T = pick(THIRDS.filter(t => t.g !== lastThirdG)); lastThirdG = T.g;
  return MC({ cat:"bv-third", q:`${T.s} This is an association, not a cause. Which <b>third variable</b> could explain it?`, opts:[T.z].concat(T.d), two:true,
    why:() => `<b>${T.z}</b> goes with both: it makes both of them go up together. Neither one causes the other.` });
}
