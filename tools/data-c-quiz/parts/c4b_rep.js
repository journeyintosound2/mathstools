
/* =====================================================================
   SURVEYS AND REPORTS — the words of a question, who didn't answer,
   reading a report against the checklist, misleading graphs, headlines,
   and decisions made with data (governments and companies).
   ===================================================================== */
const WKIND = { lead:"A leading question", load:"Loaded words", dbl:"Two questions in one", opts:"Missing choices", fair:"A fair question" };
const CONCW = { lead:"A leading question pushes people towards one answer.", load:"Loaded words make one answer sound bad (or good) before anyone answers.",
  dbl:"Two questions in one: a yes or a no can't tell you which part people meant.", opts:"With no way to say no, every answer looks like support." };
/* the wording as the survey asks it (choices included) */
function wordingOf(c, kd){
  if(kd === "fair") return `${qt(c.q)}`;
  if(kd === "opts") return `${qt(c.opts.ask)} <span class="qChoices">Choices: ${c.opts.c.join(" · ")}</span>`;
  return qt(plainW(c[kd]));
}
function wordQ(kd, n){ return gen(4, kd, null, { n:n || 40 }); }
/* ---------- what's wrong with the question? ---------- */
function repWord(level){
  const cat = "dc-word";
  if(level === "sweet"){
    const kd = pick(["lead", "load", "fair"]), c = pick(CTX);
    const g = kd === "fair" ? null : wordQ(kd), cc = g ? g.R.c : c;
    const push = kd === "lead" ? 0 : kd === "load" ? 1 : 2;
    return MC({ cat, mq:g ? g.q : null, R:g ? g.R : null, set:ssSet(4), stop:"read", ctx:cc.id + kd,
      q:`A survey asks: ${wordingOf(cc, kd)} Is this a fair question?`,
      opts:["No: it pushes people towards yes", "No: it pushes people towards no", "Yes: it is fair"], right:push, keep:true,
      why:() => kd === "fair" ? "It asks about one thing, with no words that push either way." : `${CONCW[kd]} ${kd === "lead" ? WRONG.lead[1](marksOf(cc.lead), cc) : WRONG.load[1](marksOf(cc.load), cc)}` });
  }
  const pool = level === "mild" ? ["lead", "load", "dbl", "opts"] : level === "medium" ? ["dbl", "opts", "lead", "load"] : ["lead", "load", "dbl", "opts", "fair"];
  const kd = level === "medium" ? pick(["dbl", "opts"]) : pick(pool), c = pick(CTX);
  const g = kd === "fair" ? null : wordQ(kd), cc = g ? g.R.c : c;
  const others = pickN(["lead", "load", "dbl", "opts", "fair"].filter(x => x !== kd), 3);
  const why = () => kd === "fair" ? "A fair question: it asks about one thing, gives every answer a fair chance, and has no words that push." : `${WKIND[kd]}. ${WRONG[kd][1](marksOf(kd === "opts" ? "" : cc[kd]), cc)}`;
  return MC({ cat, mq:g ? g.q : null, R:g ? g.R : null, set:ssSet(4), stop:"read", ctx:cc.id + kd,
    q:`A survey asks: ${wordingOf(cc, kd)} What, if anything, is wrong with it?`, opts:[WKIND[kd]].concat(others.map(x => WKIND[x])), two:true, why });
}
/* ---------- which words push? ---------- */
function repWords(level){
  const kd = pick(["lead", "load"]), g = wordQ(kd); if(!g) return null;
  const c = g.R.c, mk = marksOf(c[kd]), right = mk[0];
  const plain = plainW(c[kd]);
  /* plain parts of the question, not inside a marked phrase */
  const cand = [c.short.replace(/^(a|an|the) /, ""), "the council", TOWN, "Should", "the library", "the beach", "weekends", "the main street", "the pool"]
    .filter(w => plain.toLowerCase().includes(w.toLowerCase()) && !mk.some(m => m.toLowerCase().includes(w.toLowerCase()) || w.toLowerCase().includes(m.toLowerCase())));
  const wrong = distinct(cand).slice(0, level === "sweet" ? 2 : 3);
  if(wrong.length < 2) return null;
  return MC({ cat:"dc-words", mq:g.q, R:g.R, set:ssSet(4), stop:"read", ctx:c.id + kd,
    q:`A survey asks: ${qt(plain)} Which words push people towards an answer?`, opts:[qt(right)].concat(wrong.map(w => qt(w))), row:false,
    why:() => `${qt(right)}${mk.length > 1 ? ` (and ${mk.slice(1).map(qt).join(", ")})` : ""}: ${lc(CONCW[kd])}` });
}
/* ---------- how much did the words change? ---------- */
function repWpc(level){
  const kd = pick(["lead", "load", "dbl"]), n = level === "medium" ? pick([40, 80]) : 40, g = wordQ(kd, n); if(!g) return null;
  const R = g.R, c = R.c, d = r10(Math.abs(R.bpc - R.fpc));
  return ONE({ cat:"dc-wpc", mq:g.q, R, set:ssSet(4), stop:"fair", ctx:c.id + kd,
    q:`The same ${n} people, chosen at random. Asked ${qt(c.q)}, <b>${R.fy}</b> said yes. Asked ${qt(plainW(c[kd]))}, <b>${R.by}</b> said yes. How many percentage points apart are the two results?`,
    ans:d, dp:2, post:"percentage points", slips:[{ x:Math.abs(R.by - R.fy), msg:`That's how many more (or fewer) people. As percentage points: compare ${R.by} ÷ ${n} and ${R.fy} ÷ ${n} as percentages.` }],
    why:() => `${R.by} of ${n} = ${pcS(R.bpc)}; ${R.fy} of ${n} = ${pcS(R.fpc)}; ${V(Math.max(R.bpc, R.fpc))} − ${V(Math.min(R.bpc, R.fpc))} = ${V(d)}. The same people: only the words changed.` });
}
/* ---------- which question is fair? ---------- */
function repFairQ(level){
  const c = pick(CTX), opts = [qt(c.q), qt(plainW(c.lead)), qt(plainW(c.load)), qt(plainW(c.dbl))];
  return MC({ cat:"dc-fairq", ctx:c.id + "fq", q:`The council wants to know what people think about ${c.short}. Which is the fairest question to ask?`, opts,
    why:() => `${qt(c.q)}: one thing, no words that push. The others: a leading question, loaded words, and two questions in one.` });
}
/* ---------- who didn't answer? ---------- */
function repNr(level){
  const g = gen(4, "nr"); if(!g) return null;
  const R = g.R, c = R.c, NR = R.NR, r = NR.rep.length, y = R.ry, p = R.rpc, base = { mq:g.q, R, set:ssSet(4), stop:"reply", ctx:c.id + "nr" };
  const intro = `The council posts a survey about ${c.short} to 100 people chosen at random. <b>${r}</b> send it back, and <b>${y}</b> of them say yes.`;
  if(level === "sweet") return ONE(Object.assign(base, { cat:"dc-nr", mask:{ v:{ rp:"?" }, strip:{ rep:"?" } },
    q:`${intro} What percentage of the replies said yes? (to one decimal place)`, ans:rd(p, 1), dp:1, post:"%", slips:pcSlips(y, r, [{ x:y, msg:`${y} of the 100 sent: but only ${r} replied. Use the replies: ${y} ÷ ${r} × 100.` }]),
    why:() => `${y} ÷ ${r} × 100 ≈ ${V(rd(p, 1))}%.` }));
  if(level === "mild") return MC(Object.assign(base, { cat:"dc-nr", q:`${intro} That is ${pc1(p)} of the replies. Can the council say about ${Math.round(p)}% of the town says yes?`,
    opts:[`No: the ${r} who replied may not be like the ${100 - r} who didn't`, "Yes: the 100 were chosen at random", `Yes: ${r} replies is plenty`],
    why:() => `No. The 100 were chosen fairly, but the ones who reply are often the ones who feel strongly. If everyone had replied, ${R.ay} of the 100 would have said yes: ${pcS(R.apc)}.` }));
  const lo = y, hi = y + (100 - r);
  if(level === "medium"){
    const which = pick(["no", "yes"]);
    return ONE(Object.assign(base, { cat:"dc-nrb", q:`${intro} If all ${100 - r} who didn't reply would have said <b>${which}</b>, what percentage of the 100 would have said yes?`,
      ans:which === "no" ? lo : hi, int:true, post:"%", slips:[{ x:rd(p, 1), msg:"That's the percentage of the replies. Work it out of all 100." }, { x:which === "no" ? hi : lo, msg:`That's if they had all said ${which === "no" ? "yes" : "no"}.` }],
      why:() => which === "no" ? `${y} yes out of 100: ${lo}%.` : `${y} + ${100 - r} = ${hi} yes out of 100: ${hi}%.` }));
  }
  return MULTI(Object.assign(base, { cat:"dc-nrb", q:`${intro} The other ${100 - r} could have said anything. Out of all 100, what are the lowest and highest possible percentages saying yes?`,
    labs:["Lowest:", "Highest:"], ans:[lo, hi], int:true, units:["%", "%"], slips:[[{ x:rd(p, 1), msg:"That's the replies only." }], [{ x:rd(p, 1), msg:"That's the replies only." }]],
    why:() => `Lowest: all ${100 - r} say no, so ${y} of 100 = ${lo}%. Highest: all ${100 - r} say yes, so ${y} + ${100 - r} = ${hi}%. With so many missing, the true answer could be anywhere from ${lo}% to ${hi}%.` }));
}
/* ---------- a report against the checklist ---------- */
const CHKQ = {
  who:{ q:"Who was asked (or counted)? Are they the people the report is about?", o:["No: they aren't like the people the report is about", "Yes: they are the people (or things) the report is about", "The report doesn't say"] },
  many:{ q:"How many? Is it enough to rely on?", o:["No: too few to rely on", "Enough (though more can't fix a biased way of choosing)", "The report doesn't say"] },
  how:{ q:"How were they chosen?", o:["In a biased way", "Fairly, or every one was counted", "The report doesn't say"] },
  ask:{ q:"What exactly was asked?", o:["A question that pushes one way", "A fair question", "Can't tell, or no question was asked"] },
  paid:{ q:"Who paid for it?", o:["Someone who gains from the result", "No one who gains from the result", "The report doesn't say"] },
  graph:{ q:"Does the graph mislead?", o:["Yes: it makes the difference look bigger", "No: it is drawn fairly"] },
  head:{ q:"Does the headline match the numbers?", o:["No: it says more than the numbers show", "Yes: it matches the numbers"] }
};
const VIDX = { bad:0, ok:1, unk:2 };
function repCheck(level){
  const key = pick(Object.keys(REPORTS)), rp = REPORTS[key], g = gen(5, key); if(!g) return null;
  const keys = Object.keys(CHKQ).filter(k => rp.check[k] && (level !== "sweet" || rp.check[k][0] !== "unk")), k = pick(keys), v = rp.check[k][0];
  const Q0 = CHKQ[k];
  if(VIDX[v] >= Q0.o.length) return null;
  return MC({ cat:"dc-check", mq:g.q, R:g.R, set:ssSet(5), stop:"rep", pic:PC.report(rp, { same:true }), ctx:"rep" + key + k,
    q:`Read the report. <b>${Q0.q}</b>`, opts:Q0.o, right:VIDX[v], keep:true, why:() => rp.check[k][1] });
}
/* ---------- the biggest problem ---------- */
function repFlaw(level){
  const key = pick(Object.keys(REPORTS)), rp = REPORTS[key], g = gen(5, key); if(!g) return null;
  const others = pickN(FLAWS.filter(f => f !== rp.flaw), level === "mild" ? 2 : 3);
  return MC({ cat:"dc-flaw", mq:g.q, R:g.R, set:ssSet(5), stop:"rep", pic:PC.report(rp, { same:true }), ctx:"rep" + key,
    q:`Read the report. What is its biggest problem?`, opts:[cap(rp.flaw)].concat(others.map(cap)), why:() => `${cap(rp.flaw)}. ${rp.fix.note}` });
}
/* ---------- a fairer headline ---------- */
const HEADX = {
  poll:["Wattleford backs the skate park", "Most of the town wants the skate park scrapped"],
  axis:["Burglaries double in a year", "Burglaries fall in Wattleford"],
  pict:["Fish catch four times bigger this year", "Fish catch stays the same at the wharf"],
  head:["Nearly everyone wants a free bus", "Town says no to a free bus"],
  paid:["Dogs prefer Chompy Chow, study finds", "Every dog loves Chompy Chow"]
};
function repHead(level){
  const key = pick(Object.keys(REPORTS)), rp = REPORTS[key], g = gen(5, key); if(!g) return null;
  const opts = distinct([rp.fix.head, rp.head.replace(/!$/, "")].concat(HEADX[key])).slice(0, level === "mild" ? 3 : 4);
  return MC({ cat:"dc-head", mq:g.q, R:g.R, set:ssSet(5), stop:"rep", pic:PC.report(rp, { same:true }), ctx:"rep" + key,
    q:`Read the report. Which is the fairest headline for it?`, opts, why:() => `${qt(rp.fix.head)}. ${rp.fix.note}` });
}
/* ---------- a graph's scale that doesn't start at 0 ---------- */
const AXCTX = [["Visitors to the museum", "visitors", ["2024", "2025"]], ["Phones sold", "phones sold", ["March", "April"]], ["Students at the school", "students", ["2025", "2026"]], ["Cars through the toll gate (thousands)", "thousand cars", ["Before", "After"]]];
function repAxis(level){
  const cat = "dc-axis";
  if(level === "sweet" || level === "mild"){
    const rp = REPORTS.axis, gr = rp.graph, g = gen(5, "axis"); if(!g) return null;
    const a = gr.vals[0], b = gr.vals[1], y0 = gr.y0, t = r10((b - y0) / (a - y0));
    return ONE({ cat, mq:g.q, R:g.R, set:ssSet(5), stop:"rep", pic:PC.report(rp, { same:true }), ctx:"axis",
      q:`The graph's scale starts at ${y0}, not 0. The bars show ${a} and ${b} burglaries. How many times as tall as the ${gr.cats[0]} bar does the ${gr.cats[1]} bar look?`,
      ans:t, dp:2, post:"times", slips:[{ x:r10(b / a), msg:`That's how many times as big the numbers really are. On this graph the bars start at ${y0}: their heights are ${b - y0} and ${a - y0}.` }],
      why:() => `From ${y0}, the bars are ${b - y0} and ${a - y0} tall: ${b - y0} ÷ ${a - y0} = ${V(t)} times as tall. The numbers only went from ${a} to ${b}.` });
  }
  for(let tt = 0; tt < 200; tt++){
    const C = pick(AXCTX), y0 = pick([100, 200, 400, 500, 1000]), step = pick([5, 10, 20, 25]), da = pick([1, 2, 3, 4]), times = pick([2, 3, 4, 5]);
    const a = y0 + da * step, b = y0 + da * step * times;
    if(b > y0 * 1.5) continue;
    const pc = r10((b - a) / a * 100), pcr = rd(pc, 1);
    const gr = { type:"bar", cats:C[2], vals:[a, b], unit:C[1], y0 };
    const pic = PC.graph(gr, { title:C[0] });
    const base = { cat, pic, ctx:"axis" + C[1], q:`${C[0]}: ${a} in ${C[2][0]}, ${b} in ${C[2][1]}. The graph's scale starts at ${y0}.` };
    if(level === "medium") return ONE(Object.assign(base, { q:base.q + ` How many times as tall as the ${C[2][0]} bar does the ${C[2][1]} bar look?`, ans:times, dp:2, post:"times",
      slips:[{ x:r10(b / a), msg:`That's how much bigger the numbers really are. From ${y0}, the bars are ${b - y0} and ${a - y0} tall.` }],
      why:() => `From ${y0}: ${b - y0} ÷ ${a - y0} = ${times} times as tall. The real increase is only ${b - a}, or ${V(pcr)}%.` }));
    return MULTI(Object.assign(base, { q:base.q + ` How many times as tall does the ${C[2][1]} bar look, and what is the real percentage increase? (one decimal place)`,
      labs:["Looks:", "Real increase:"], ans:[times, pcr], dp:1, units:["times as tall", "%"],
      why:() => `Looks: (${b} − ${y0}) ÷ (${a} − ${y0}) = ${times} times as tall. Really: (${b} − ${a}) ÷ ${a} × 100 ≈ ${V(pcr)}%.` }));
  }
  return null;
}
/* ---------- a picture graph that grows in both directions ---------- */
function repPict(level){
  const cat = "dc-pict";
  if(level === "sweet" || level === "mild"){
    const rp = REPORTS.pict, g = gen(5, "pict"); if(!g) return null;
    return ONE({ cat, mq:g.q, R:g.R, set:ssSet(5), stop:"rep", pic:PC.report(rp, { same:true }), ctx:"pict",
      q:`The catch went from 10 to 20 tonnes, so the second fish is drawn twice as tall <b>and</b> twice as wide. How many times as big does the second fish look?`,
      ans:4, int:true, post:"times", slips:[{ x:2, msg:"The catch doubled, but the fish is twice as tall AND twice as wide: what does that do to its area?" }],
      why:() => `2 × 2 = 4: twice as tall and twice as wide covers four times the area, so it looks four times as big. The catch only doubled.` });
  }
  const k = level === "medium" ? pick([3, 1.5]) : pick([2.5, 3, 4]), thing = pick(["house prices", "the number of cars", "the price of a coffee", "the town's population"]);
  return ONE({ cat, ctx:"pict" + k, q:`A picture graph shows ${thing} going up ${V(k)} times. The second picture is drawn ${V(k)} times as tall <b>and</b> ${V(k)} times as wide as the first. How many times as big does it look?`,
    ans:r10(k * k), dp:2, post:"times", slips:[{ x:k, msg:`That's how much it really went up. The picture is ${V(k)} times as tall AND as wide: multiply.` }],
    why:() => `${V(k)} × ${V(k)} = ${V(r10(k * k))}: the picture's area grows ${V(r10(k * k))} times, so it looks ${V(r10(k * k))} times as big, but ${thing} only went up ${V(k)} times.` });
}
/* ---------- a headline and its numbers ---------- */
function repHeadNum(level){
  const cat = "dc-headn", topic = pick(["a free weekend bus", "later library hours", "a heated pool", "two-hour parking", "a skate park"]);
  if(level === "spicy"){
    const n = pick([400, 600, 1000]), moe = { 400:5, 600:4, 1000:3 }[n], p = pick([51, 52, 53]);
    return MC({ cat, ctx:"hn" + p, q:`A random sample of ${thou(n)} residents: ${p}% want ${topic}. A random sample this size is usually within about ${moe} percentage points of the whole town. The headline says <b>“MOST of the town wants ${topic}!”</b> Is that fair?`,
      opts:[`No: the town could be anywhere from about ${p - moe}% to ${p + moe}%, so it might not be most`, `Yes: ${p}% is more than half`, `Yes: ${thou(n)} people is a big sample`, "No: the sample should have been 10,000 people"],
      why:() => `No. ${p}% ± ${moe} is about ${p - moe}% to ${p + moe}%: the town could be under half. Say “Town split” instead.` });
  }
  const close = Math.random() < .5, p = close ? pick([51, 52, 53]) : pick([72, 76, 80]);
  const g = close && p === 52 && topic === "a free weekend bus" && level === "sweet" ? gen(5, "head") : null;
  return MC({ cat, mq:g ? g.q : null, R:g ? g.R : null, set:ssSet(5), stop:"rep", pic:g ? PC.report(REPORTS.head, { same:true }) : "", ctx:"hn" + p,
    q:`A random sample of 200 residents: <b>${p}%</b> want ${topic}. The headline says <b>“MOST of the town wants ${topic}!”</b> Does the headline match the numbers?`,
    opts:close ? [`Not really: ${p}% is only just over half, and a sample can be a few points out`, `Yes: ${p}% is more than half`] : [`Yes: ${p}% is well over half`, `No: you can never say “most” from a sample`],
    keep:true, why:() => close ? `${p}% is only just over half, and a random sample of 200 can easily be a few percentage points out: the town could be split.` : `${p}% is well over half: even a few points either way, it is still most of the town.` });
}
/* ---------- deciding with data ---------- */
const DLAB = { cross:"The crossing", insure:"The insurer", rain:"The fete", recall:"The recall" };
function repDec(level, which){
  const cat = "dc-dec";
  if(level === "sweet"){
    const D = DECIDE.rain, g = gen(5, "decide", null, { dec:"rain" }); if(!g) return null;
    return ONE({ cat, mq:g.q, R:g.R, set:ssSet(5), stop:"data", pic:PC.table(D.cols, D.rows, { same:true, ask:D.ask }), ctx:"dec-rain",
      q:`A 70% chance of rain on the day of the fete. Staying outdoors, the school loses $1,000 if it rains (and nothing if it's fine). What is the expected cost of staying outdoors?`,
      ans:700, int:true, unit:"$", slips:[{ x:1000, msg:"That's the cost if it rains. It only rains about 7 times in 10: 0.7 × $1,000." }, { x:300, msg:"That's the hall. Work out the outdoors cost: 0.7 × $1,000." }],
      why:() => `0.7 × $1,000 = $700: on days like this it rains about 7 times in 10. That's more than the $300 hall, so hire the hall.` });
  }
  if(level === "mild"){
    const D = DECIDE.cross, g = gen(5, "decide", null, { dec:"cross" }); if(!g) return null;
    const r = pick([0, 1, 2]), crashes = [12, 7, 5][r], cars = [12, 3.5, 2][r], ans = [1, 2, 2.5][r];
    return ONE({ cat, mq:g.q, R:g.R, set:ssSet(5), stop:"data", pic:PC.table(D.cols, D.rows, { same:true, ask:D.ask }), ctx:"dec-cross",
      q:`${D.rows[r][0]}: ${crashes} crashes in 5 years, with ${D.rows[r][2]} cars a day. How many crashes is that for every 1,000 cars a day?`,
      ans, dp:2, post:"crashes", slips:[{ x:crashes, msg:`That's the count. Share it by the thousands of cars: ${crashes} ÷ ${V(cars)}.` }],
      why:() => `${crashes} ÷ ${V(cars)} = ${V(ans)}. Main Street has the most crashes but also the most cars; per 1,000 cars, Beach Road (2.5) is the most dangerous.` });
  }
  const kind = which || (level === "medium" ? "insure" : pick(["recall", "cross", "insure"]));
  if(kind === "insure"){
    const r = pick([4, 6, 8, 12, 15, 18, 20]), amt = pick([2000, 2500, 3000, 4000, 5000, 6000]), ans = r10(r / 100 * amt), grp = pick(["drivers aged 17 to 24", "drivers aged 60 and over", "new drivers"]);
    return ONE({ cat, ctx:"ins" + r + amt, q:`An insurer's records: out of every 100 ${grp}, ${r} make a claim each year, and the average claim is $${thou(amt)}. What is the expected cost of claims for each driver each year?`,
      ans, int:true, unit:"$", slips:[{ x:amt, msg:`That's one claim. Only ${r} in 100 drivers claim: ${r10(r / 100)} × $${thou(amt)}.` }, { x:r10(r * amt), msg:`That's for all 100 drivers. Share it among the 100.` }],
      why:() => `${r10(r / 100)} × $${thou(amt)} = $${thou(ans)} a year for each driver, just to cover the claims. The insurer adds its own costs on top.` });
  }
  if(kind === "recall"){
    const batch = pick([10000, 12000, 20000, 24000, 30000]), tested = pick([40, 50, 60, 80]), fail = pick([1, 2, 3, 4]), est = r10(fail / tested * batch);
    if(!Number.isInteger(est)) return repDec(level, "insure");
    const item = pick(["phone chargers", "bike helmets", "smoke alarms", "car seats"]);
    return ONE({ cat, ctx:"rec" + batch + tested + fail, q:`A company made ${thou(batch)} ${item}. It tested ${tested} of them at random, and ${fail} failed the safety test. Estimate how many in the whole batch would fail.`,
      ans:est, int:true, post:item, slips:[{ x:fail, msg:`That's the sample. ${fail} of ${tested} is ${V(rd(fail / tested * 100, 2))}%: find that share of ${thou(batch)}.` }],
      why:() => `${fail} of ${tested} = ${V(rd(fail / tested * 100, 2))}%, and ${V(rd(fail / tested * 100, 2))}% of ${thou(batch)} ≈ ${thou(est)}. A small sample wobbles, so the real number could be quite different: for safety, a recall (or a much bigger test) is the careful choice.` });
  }
  /* cross, with new numbers: which road has the most crashes for each 1,000 cars a day? */
  for(let t = 0; t < 100; t++){
    const rows = ["A: High Street", "B: River Road", "C: Park Lane"].map(nm => { const cars = pick([2, 3, 4, 5, 6, 8, 10, 12]), rate = pick([.5, 1, 1.5, 2, 2.5, 3]); return { nm, cars, cr:r10(cars * rate), rate }; });
    const rates = rows.map(x => x.rate), mx = Math.max(...rates);
    if(rates.filter(r => r === mx).length > 1) continue;
    const crs = rows.map(x => x.cr), mostCount = crs.indexOf(Math.max(...crs)), best = rates.indexOf(mx);
    if(mostCount === best || !rows.every(x => Number.isInteger(x.cr))) continue;
    return MC({ cat, ctx:"cr" + rows.map(x => x.cr).join(), pic:PC.table(["Road", "Crashes in 5 years", "Cars a day"], rows.map(x => [x.nm, String(x.cr), thou(x.cars * 1000)])),
      q:`A council can afford one new crossing. Which road has the most crashes for every 1,000 cars a day?`, opts:rows.map(x => x.nm), right:best, keep:true,
      why:() => rows.map(x => `${x.nm.slice(0, 1)}: ${x.cr} ÷ ${x.cars} = ${V(x.rate)}`).join("; ") + `. ${rows[best].nm.slice(3)} is the most dangerous for each car, even though ${rows[mostCount].nm.slice(3)} has the most crashes.` });
  }
  return null;
}
/* ---------- spot the mistake ---------- */
const REPMIS = [
  { who:"Sam", say:"The online poll had 312 votes, so it shows what the town thinks.", ok:"The voters chose themselves: a big number can't fix a self-selected sample.",
    w:["Nothing: 312 votes is plenty.", "It needed 1,000 votes.", "Online polls are always fair."] },
  { who:"Mia", say:"The 2025 bar is three times as tall, so burglaries tripled.", ok:"The scale starts at 50: the numbers only went from 52 to 56.",
    w:["Nothing: taller bars mean more.", "Burglaries went up four times.", "The bars should be wider."] },
  { who:"Leo", say:"The test was paid for by the company, but numbers don't lie.", ok:"Who paid matters: the company chose how to test and what to report.",
    w:["Nothing: numbers can't be biased.", "The test should have used 9 dogs.", "Companies must never run tests."] },
  { who:"Ava", say:"Only 30 of the 100 sent the survey back, but they were chosen at random, so the result is fair.", ok:"The 30 who replied may not be like the 70 who didn't: non-response can bias it.",
    w:["Nothing: random means fair.", "30 replies is too many.", "It should have been posted to 30 people."] },
  { who:"Kai", say:"52% said yes in our sample, so most of the town wants it.", ok:"52% is only just over half, and a sample can be a few points out: the town could be split.",
    w:["Nothing: 52% is more than half.", "It needed 100% to say “most”.", "Samples always undercount."] },
  { who:"Zara", say:"The fish is twice as tall, so the picture shows the catch doubled, fair and square.", ok:"It is also twice as wide, so it looks four times as big.",
    w:["Nothing: twice as tall is double.", "The fish should be three times as tall.", "Pictures can't mislead."] }
];
function repMis(level){
  const s = pick(REPMIS);
  return MC({ cat:"dc-rmis", ctx:"rmis" + s.who, q:`${s.who} says: “${s.say}” What is wrong with this?`, opts:[s.ok].concat(pickN(s.w, level === "spicy" ? 3 : 2)), why:() => s.ok });
}
