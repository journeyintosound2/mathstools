
/* =====================================================================
   SAMPLES AND SAMPLING — census or sample, the population and the sample,
   the percentage in a sample and what it says about the town, the five
   ways to choose, systematic and stratified samples, sample size and bias.
   ===================================================================== */
const pickN = (a, n) => shuffle(a).slice(0, n);
const CEN_A = { census:"A census", sample:"A sample" };
const CEN_GEN = { census:"Asking everyone is always more accurate, so a census is always best.", sample:"A sample is always quicker, so a sample is always best." };
/* the tool's "which" question, with five worked situations that are not the ones asked about */
function whichQ(not, nameIx){
  const q = SS.makeQ(1, "which", {});
  q.sits = shuffle(SITS.map((_, i) => i).filter(i => !not.includes(i))).slice(0, 5);
  if(nameIx != null) q.name = nameIx;
  return { q, R:SS.derive(q) };
}
/* ---------- census or sample? ---------- */
function samCen(level){
  const cat = "dc-cen";
  if(level === "sweet" || level === "mild"){
    const si = Math.floor(Math.random() * SITS.length), s = SITS[si], m = whichQ([si]);
    const opp = s.a === "census" ? "sample" : "census";
    const base = { cat, mq:m.q, R:m.R, set:ssSet(1), stop:"check", ctx:"sit" + si };
    if(level === "sweet") return MC(Object.assign(base, { q:`${s.t} Should this be a <b>census</b> (ask or check every one) or a <b>sample</b> (just some)?`,
      opts:[CEN_A.census, CEN_A.sample], right:s.a === "census" ? 0 : 1, keep:true, row:true, why:() => `${CEN_A[s.a]}. ${s.why}` }));
    const other = SITS.filter((x, j) => j !== si && x.a === opp && x.why !== s.why);
    return MC(Object.assign(base, { q:`${s.t} Which is the best reason?`,
      opts:[`${CEN_A[s.a]}: ${lc(s.why)}`, `${CEN_A[opp]}: ${lc(CEN_GEN[opp])}`, `${CEN_A[opp]}: ${lc(pick(other).why)}`], why:() => `${CEN_A[s.a]}. ${s.why}` }));
  }
  /* Medium and Spicy: which one of three (or four) should be the other kind? */
  const want = pick(["census", "sample"]), k = level === "spicy" ? 4 : 3;
  const ri = pick(SITS.map((x, j) => j).filter(j => SITS[j].a === want)), rest = pickN(SITS.map((x, j) => j).filter(j => SITS[j].a !== want), k - 1);
  const m = whichQ([ri].concat(rest));
  return MC({ cat, mq:m.q, R:m.R, set:ssSet(1), stop:"check", ctx:"sit" + ri,
    q:`Which of these should be a <b>${want}</b>${want === "census" ? " (ask or check every one)" : " (just some)"}?`, opts:[SITS[ri].t].concat(rest.map(j => SITS[j].t)),
    why:() => `${SITS[ri].t.replace(/\.$/, "")}: ${lc(SITS[ri].why)} The others are ${want === "census" ? "samples" : "censuses"}.` });
}
/* ---------- the population and the sample ---------- */
function samPop(level){
  const cat = "dc-pop", ni = Math.floor(Math.random() * NAMES.length), nm = NAMES[ni], m = whichQ([], ni);
  const base = { cat, mq:m.q, R:m.R, set:ssSet(1), start:"name", stop:"name", ctx:"name" + ni };
  const why = () => `The population is everyone (or everything) the question is about: ${nm.pop}. The sample is the ones actually asked or measured: ${nm.smp}.`;
  if(level === "sweet") return MC(Object.assign(base, { q:`${nm.t} What is the <b>population</b>?`, opts:[cap(nm.pop), cap(nm.smp), cap(nm.other)], why }));
  if(level === "mild") return MC(Object.assign(base, { q:`${nm.t} What is the <b>sample</b>?`, opts:[cap(nm.smp), cap(nm.pop), cap(nm.other)], why }));
  const opts = shuffle([nm.pop, nm.smp, nm.other]);
  return GAPS(Object.assign(base, { q:`${nm.t} Choose a word for each gap.`, tpl:"The population is @G0@. The sample is @G1@.",
    gaps:[{ opts, ok:nm.pop }, { opts, ok:nm.smp }], why }));
}
/* ---------- the percentage of a sample ---------- */
const sizeFor = level => level === "sweet" ? pick([20, 40]) : level === "mild" ? 40 : 80;
function samPc(level){
  const n = sizeFor(level), g = gen(1, "town", (q, R) => R.y > 2 && R.y < n - 2, { n });
  if(!g) return null;
  const { q, R } = g, c = R.c, y = R.y, p = R.pc;
  return ONE({ cat:"dc-pc", mq:q, R, set:ssSet(1), stop:"sample", mask:{ v:{ sp:"?" }, strip:{ smp:"?" } }, ctx:c.id,
    q:`The council asks ${qt(c.q)} A random sample of ${n} people: <b>${y}</b> say yes. What percentage of the sample said yes?`,
    ans:p, dp:2, post:"%", slips:pcSlips(y, n), why:() => `${y} ÷ ${n} × 100 = ${V(p)}%.` });
}
/* ---------- from the sample to the town ---------- */
function samScale(level){
  const n = level === "mild" ? 40 : level === "medium" ? pick([20, 80]) : 80, g = gen(1, "town", (q, R) => R.y > 2 && R.y < n - 2, { n });
  if(!g) return null;
  const { q, R } = g, c = R.c, y = R.y, p = R.pc, est = r10(y * NPOP / n);
  return ONE({ cat:"dc-scale", mq:q, R, set:ssSet(1), stop:"sample", mask:{ v:{ ty:"?", tp:"?" }, strip:{ cen:"?", town:"?" } }, ctx:c.id,
    q:`A random sample of ${n} of the ${NPOP} people in ${TOWN}: <b>${y}</b> say yes to ${c.short}. Estimate how many of the ${NPOP} would say yes.`,
    ans:est, int:true, post:"people", slips:[{ x:p, msg:`That's the percentage of the sample. Now find ${pcS(p)} of ${NPOP}.` }, { x:y, msg:`That's the sample. Scale it up to all ${NPOP}.` }],
    why:() => `${y} of ${n} is ${pcS(p)}, and ${pcS(p)} of ${NPOP} is ${est} (or ${y} × ${NPOP / n}). A census found ${R.tr.y}: an estimate is close, not exact.` });
}
/* ---------- how close was the sample? ---------- */
function samClose(level){
  const g = gen(1, "town", (q, R) => Math.abs(R.pc - R.tr.pc) >= .5, { n:40 });
  if(!g) return null;
  const { q, R } = g, c = R.c, d = r10(Math.abs(R.pc - R.tr.pc));
  return ONE({ cat:"dc-close", mq:q, R, set:ssSet(1), stop:"sample", ctx:c.id,
    q:`About ${c.short}: a census of all ${NPOP} people found <b>${pcS(R.tr.pc)}</b> say yes. A random sample of 40 found <b>${pcS(R.pc)}</b>. How many percentage points apart are they?`,
    ans:d, dp:2, post:"percentage points", why:() => `${V(Math.max(R.pc, R.tr.pc))} − ${V(Math.min(R.pc, R.tr.pc))} = ${V(d)} percentage points: close, for a tenth of the work.` });
}
/* ---------- which way of choosing? (descriptions, made up) ---------- */
const MDESC = {
  random:["A computer picks 50 student ID numbers at random from the school's 1,200.", "The names of all 300 club members go in a hat, and 30 are drawn out.",
    "Each of the 2,000 households is numbered, and a random number generator picks 100 of them.", "A teacher numbers the 28 students in her class and rolls dice to choose 6."],
  system:["Every 10th name on the school roll is chosen, starting from the 4th.", "A factory tests every 50th bottle that comes off the line, from a random start.",
    "A librarian checks every 25th book in the catalogue, starting at book 9.", "A council takes every 20th house on its list of houses, from house 13."],
  strat:["A school picks 10 students at random from each of its six year groups, which are all the same size.", "A council works out each suburb's share of the town, then picks that many people at random from each suburb.",
    "A gym picks members at random from its morning, afternoon and evening groups, in proportion to the size of each group.", "A club picks juniors and seniors at random, in proportion to how many of each it has."],
  conv:["A student asks the first 30 people she meets at the bus stop.", "A reporter asks people in the shopping centre on a Tuesday morning.",
    "A teacher asks the students who sit in the front two rows.", "A council officer asks people walking past the town hall at lunchtime."],
  self:["A radio station asks listeners to phone in and vote.", "A website puts up a poll that anyone can answer.",
    "A council leaves feedback forms at the library for anyone to fill in.", "A TV show asks viewers to text YES or NO."]
};
const MSAMPLE = { random:"A simple random sample", system:"A systematic sample", strat:"A stratified sample", conv:"A convenience sample", self:"A self-selected sample" };
const MWHY = {
  random:"Everyone has the same chance of being chosen, like names from a hat.", system:"Every kth one from a list (or a line), starting at a random place.",
  strat:"The population is split into groups, and each group gets its share, chosen at random inside the group.",
  conv:"The people who are easiest to reach: whoever is there.", self:"The people who choose to answer: usually the ones who feel strongly."
};
function samMeth(level){
  const pool = level === "sweet" ? ["random", "conv", "self"] : METHS;
  const m = pick(pool), d = pick(MDESC[m]), others = pickN(pool.filter(x => x !== m), level === "sweet" ? 2 : 3);
  return MC({ cat:"dc-meth", q:`${d} What kind of sample is this?`, opts:[MSAMPLE[m]].concat(others.map(x => MSAMPLE[x])), two:level !== "sweet",
    why:() => `${MSAMPLE[m]}: ${lc(MWHY[m])}`, ctx:"desc" + m });
}
/* ---------- fair or biased? ---------- */
const FAIRR = {
  random:"Fair: everyone has the same chance of being chosen.", system:"Fair: it goes right through the list, so everyone has the same chance (unless the list has a pattern).",
  strat:"Fair: every group gets its share, chosen at random.", conv:"Biased: the people easiest to reach aren't like everyone else.", self:"Biased: the people who choose to answer usually feel strongly."
};
function samFair(level){
  const pool = level === "sweet" ? ["random", "conv", "self"] : METHS, m = pick(pool), d = pick(MDESC[m]), fair = METH[m].fair;
  if(level === "sweet") return MC({ cat:"dc-fair", q:`${d} Is this way of choosing likely to be fair, or biased?`, opts:["Likely to be fair", "Likely to be biased"], right:fair ? 0 : 1, keep:true, row:true,
    why:() => FAIRR[m], ctx:"fair" + m });
  const wrong = fair ? ["Biased: it doesn't ask everyone.", "Biased: the sample is too small to be fair.", "Fair: it doesn't matter how they are chosen, only how many."]
    : ["Fair: anyone could have been chosen.", "Fair: enough people answered.", "Biased: it doesn't ask everyone."];
  return MC({ cat:"dc-fair", q:`${d} Is this likely to be fair? Why?`, opts:[FAIRR[m]].concat(pickN(wrong, 3)), two:false, why:() => FAIRR[m], ctx:"fair" + m });
}
/* ---------- systematic: every kth ---------- */
function samSys(level){
  const cat = "dc-sys";
  if(level === "sweet" || level === "mild"){
    const n = level === "sweet" ? pick([40, 80]) : 40, g = gen(2, "system", null, { n });
    if(!g) return null;
    const { q, R } = g, Q = R.S, k = Q.k;
    if(level === "sweet") return ONE({ cat, mq:q, R, set:ssSet(2), stop:"list", ctx:"sys" + n,
      q:`The council's list has all ${NPOP} people, numbered 1 to ${NPOP}. It wants a systematic sample of ${n}. It should take every ___th person. What number goes in the gap?`,
      ans:k, int:true, slips:[{ x:n, msg:"That's how many people. Share the list out: 400 ÷ the number of people." }], why:() => `${NPOP} ÷ ${n} = ${k}: every ${k}th person, right through the list.` });
    const j = pick([4, 5, 6]), ans = Q.start + (j - 1) * k;
    return ONE({ cat, mq:q, R, set:ssSet(2), stop:"every", ctx:"sys" + n,
      q:`A systematic sample of ${n} from the council's list of ${NPOP}: every ${k}th person, starting at number <b>${Q.start}</b>. What is the number of the ${["", "first", "second", "third", "fourth", "fifth", "sixth"][j]} person chosen?`,
      ans, int:true, slips:[{ x:Q.start + j * k, msg:`Count the start as the first person: ${Q.start} is the first.` }],
      why:() => `${Array.from({ length:j }, (_, i) => Q.start + i * k).join(", ")}: add ${k} each time.` });
  }
  /* Medium and Spicy: other lists */
  const L = pick([[600, 30], [900, 45], [1200, 40], [750, 25], [480, 24], [1500, 60]]), k = L[0] / L[1], s = 1 + Math.floor(Math.random() * k), j = level === "spicy" ? pick([10, 12, 20]) : 3;
  if(level === "medium" && Math.random() < .5) return ONE({ cat, q:`A school wants a systematic sample of ${L[1]} of its ${thou(L[0])} students from the roll. Every how many-th student should it take?`,
    ans:k, int:true, slips:[{ x:L[1], msg:"That's how many students. Share the roll out: students ÷ sample size." }], why:() => `${thou(L[0])} ÷ ${L[1]} = ${k}: every ${k}th student, from a random start between 1 and ${k}.` });
  const ord = j === 3 ? "third" : `${j}th`, ans = s + (j - 1) * k;
  return ONE({ cat, q:`A systematic sample of ${L[1]} from a list of ${thou(L[0])}: every ${k}th, starting at number <b>${s}</b>. What is the number of the ${ord} one chosen?`,
    ans, int:true, slips:[{ x:s + j * k, msg:`Count the start as the first: ${s} is the first one chosen.` }, { x:j * k, msg:`Start at ${s}, not at 0.` }],
    why:() => `${s} + ${j - 1} × ${k} = ${ans}: the first is ${s}, and each one after it is ${k} further on.` });
}
/* a list with a pattern (Spicy) */
const SYSPAT = [
  { t:"A block of flats lists its 200 flats floor by floor, 4 flats on each floor, and the 4th flat on every floor is the big corner flat. A survey takes every 4th flat, starting at flat 4.",
    ok:"Every flat it chooses is a big corner flat: the list has a pattern every 4th place.", w:["Every 4th is too few flats.", "It should have started at flat 1.", "Nothing: a systematic sample is always fair."] },
  { t:"A factory machine has 6 moulds, and the bottles come off the line in order 1 to 6, over and over. Quality control tests every 6th bottle.",
    ok:"Every bottle tested comes from the same mould, so a fault in the other five would be missed.", w:["Every 6th bottle is too many to test.", "It should test every bottle.", "Nothing: every bottle had the same chance."] },
  { t:"A street lists its houses in order, and every 10th house is on a corner, next to a busy road. A survey about traffic noise asks every 10th house, starting at a corner.",
    ok:"It only asks the corner houses on the busy road: the list repeats every 10th place.", w:["It should ask every 5th house.", "Corner houses are easier to reach.", "Nothing: it goes right down the street."] }
];
function samSysPat(level){
  const s = pick(SYSPAT);
  return MC({ cat:"dc-sys", q:`${s.t} What is the problem?`, opts:[s.ok].concat(s.w), why:() => `${s.ok} A systematic sample is fair unless the list has a pattern that repeats every kth place.`, ctx:"pat" + SYSPAT.indexOf(s) });
}
/* ---------- stratified: each group's share ---------- */
function samStrat(level){
  const cat = "dc-strat";
  if(level === "mild" || level === "medium"){
    const n = 40, g = gen(2, "strat", (q, R) => { const A = R.S.alloc; return A.raw.every((v, a) => Math.round(v) === A.out[a] && Math.abs(v - Math.round(v)) < .4) && (level === "mild" || A.raw.some(v => Math.abs(v - Math.round(v)) > .05)); }, { n });
    if(!g) return null;
    const { q, R } = g, T = R.T, A = R.S.alloc, ages = T.ages;
    const intro = `${TOWN}'s ${NPOP} people by age: ${AGEW[0]}: <b>${ages[0]}</b>, ${AGEW[1]}: <b>${ages[1]}</b>, 60 and over: <b>${ages[2]}</b>. A stratified sample of ${n}, by age group.`;
    if(level === "mild"){
      const a = Math.floor(Math.random() * 3);
      return ONE({ cat, mq:q, R, set:ssSet(2), stop:"ages", ctx:"strat",
        q:`${intro} How many people aged ${AGEL[a]} should be in the sample? (to the nearest whole number)`, ans:A.out[a], int:true, post:"people",
        slips:[{ x:Math.round(n / 3), msg:"Not the same number from each group: each group gets its share, in proportion to its size." }, { x:ages[a], msg:`That's the whole group. Its share of ${n}: ${n} × ${ages[a]} ÷ ${NPOP}.` }],
        why:() => `${n} × ${ages[a]} ÷ ${NPOP} = ${V(rd(A.raw[a], 2))}, about ${A.out[a]}. Each group gets its share of the ${n}.` });
    }
    return MULTI({ cat, mq:q, R, set:ssSet(2), stop:"ages", ctx:"strat", sum:n,
      q:`${intro} How many from each age group? (whole numbers that add up to ${n})`, labs:AGEW.map(w => w + ":"), ans:A.out, int:true, rows:false,
      slips:A.out.map(() => [{ x:Math.round(n / 3), msg:"Not the same number from each group: each group gets its share, in proportion to its size." }]),
      why:() => `Each group's share: ${n} × (group ÷ ${NPOP}) = ${A.raw.map(v => V(rd(v, 2))).join(", ")}, so ${A.out.join(", ")} (they add to ${n}).` });
  }
  /* Spicy: a school's year groups, four of them */
  for(let t = 0; t < 200; t++){
    const N = pick([480, 600, 720, 800]), n = pick([30, 40, 50]), sz = [0, 0, 0, 0];
    let left = N; for(let i = 0; i < 3; i++){ sz[i] = Math.round(N / 4 * (.8 + Math.random() * .4)); left -= sz[i]; } sz[3] = left;
    if(sz.some(v => v < N / 6)) continue;
    const A = allocate(n, sz);
    if(A.raw.every(v => Math.abs(v - Math.round(v)) < 1e-9)) continue;
    if(A.out.some((v, i) => v !== Math.round(A.raw[i]))) continue;
    const yrs = ["Year 7", "Year 8", "Year 9", "Year 10"];
    return MULTI({ cat, sum:n, ctx:"stratS", q:`A school has ${yrs.map((y, i) => `${y}: <b>${sz[i]}</b>`).join(", ")} (${thou(N)} students). It wants a stratified sample of ${n} by year group. How many from each year? (whole numbers that add up to ${n})`,
      labs:yrs.map(y => y + ":"), ans:A.out, int:true, rows:false, slips:A.out.map(() => [{ x:Math.round(n / 4), msg:"Not the same number from each year: each year gets its share, in proportion to its size." }]),
      why:() => `${n} × (year ÷ ${thou(N)}): ${A.raw.map(v => V(rd(v, 2))).join(", ")}, so ${A.out.join(", ")} (they add to ${n}).` });
  }
  return null;
}
/* ---------- how many? 100 surveys of each size ---------- */
const NEUTRAL_TIPS = { s10:"One survey of 10 random people is one dot. Then 99 more surveys of 10.", s40:"100 surveys of 40 random people: one dot each.", s160:"100 surveys of 160 random people: one dot each." };
function samSize(level){
  const g = gen(3, "random"); if(!g) return null;
  const { q, R } = g;
  if(level === "sweet") return MC({ cat:"dc-size", mq:q, R, set:ssSet(3), stop:"s160", mask:{ tip:NEUTRAL_TIPS }, pic:PC.dots(R, { same:true }), ctx:"size",
    q:`100 surveys of each size, every one chosen at random from ${TOWN}. Each dot is one survey's percentage. Which size gives answers closest together?`,
    opts:["Samples of 10", "Samples of 40", "Samples of 160", "All about the same"], right:2, keep:true, two:true,
    why:() => `Samples of 160: the bigger the sample, the less the answers wobble. (Four times as many people roughly halves the spread.)` });
  /* Mild: which row is which? */
  const ord = shuffle([0, 1, 2]), j = pick([0, 2]), lab = ["A", "B", "C"];
  return MC({ cat:"dc-size", pic:PC.dots(R, { order:ord, labels:lab }), ctx:"size",
    q:`These dot plots show 100 random surveys of 10, of 40 and of 160 people, in a jumbled order. Which one shows the surveys of <b>${R.sizes[j]}</b> people?`,
    opts:lab.map(l => `Dot plot ${l}`), right:ord.indexOf(j), keep:true, row:true,
    why:() => `Dot plot ${lab[ord.indexOf(j)]}: ${j === 0 ? "surveys of 10 wobble the most, so their dots are the most spread out" : "surveys of 160 wobble the least, so their dots are the closest together"}.` });
}
function samWidth(level){
  const g = gen(3, "random"); if(!g) return null;
  /* the widths come from the bounds as printed (to one decimal place), so the student's subtraction is the answer */
  const { q, R } = g, M = R.m90, w = M.map(([a, b]) => r10(rd(b, 1) - rd(a, 1)));
  if(level === "spicy"){
    return MC({ cat:"dc-width", ctx:"width", q:`In ${TOWN}, the middle 90 of 100 random surveys of 40 people was about ${V(Math.round(w[1]))} percentage points wide; for surveys of 160, about ${V(Math.round(w[2]))} points wide. About how many people would each survey need for the middle 90 to be about ${V(Math.round(w[2] / 2))} points wide?`,
      opts:["640", "320", "2,560", "1,000"], why:() => `Four times as many people roughly halves the spread: 40 → 160 halved it, so 160 × 4 = 640 halves it again.` });
  }
  return MULTI({ cat:"dc-width", mq:q, R, set:ssSet(3), stop:"spread", ctx:"width", pic:PC.dots(R, { same:true, m90:true }),
    q:`100 random surveys of 40 people: the middle 90 runs from <b>${pc1(M[1][0])}</b> to <b>${pc1(M[1][1])}</b>. Of 160 people: from <b>${pc1(M[2][0])}</b> to <b>${pc1(M[2][1])}</b>. How wide is each, in percentage points?`,
    labs:["Surveys of 40:", "Surveys of 160:"], ans:[rd(w[1], 1), rd(w[2], 1)], dp:1, units:["points", "points"],
    why:() => `${pc1(M[1][1])} − ${pc1(M[1][0])} = ${V(rd(w[1], 1))} and ${pc1(M[2][1])} − ${pc1(M[2][0])} = ${V(rd(w[2], 1))}: four times as many people, about half the width.` });
}
/* ---------- a biased sample against the town ---------- */
function samBias(level){
  const m = pick(["conv", "self"]), g = gen(2, m, (q, R) => Math.abs(R.off) >= 15, { n:40 });
  if(!g) return null;
  const { q, R } = g, c = R.c, off = R.off, where = m === "conv" ? c.site.t : c.poll.t;
  const intro = `About ${c.short}: ${METH[m].t}, ${m === "conv" ? "asked" : "answered by the first 40 people to reply to"} ${where}. <b>${pcS(R.pc)}</b> said yes. A census of the whole town found <b>${pcS(R.tr.pc)}</b>.`;
  const base = { mq:q, R, set:ssSet(2), stop:"ask", ctx:c.id + m };
  if(level === "sweet") return MC(Object.assign(base, { cat:"dc-bias", q:`${intro} Was the sample's answer too high, too low, or about right?`,
    opts:["Too high", "Too low", "About right"], right:off > 0 ? 0 : 1, keep:true, row:true, why:() => `Too ${off > 0 ? "high" : "low"}, by ${ptsS(off)} percentage points. ${cap(MWHY[m])}` }));
  return ONE(Object.assign(base, { cat:"dc-bias", q:`${intro} By how many percentage points was the sample too ${off > 0 ? "high" : "low"}?`, ans:r10(Math.abs(off)), dp:2, post:"percentage points",
    why:() => `${V(Math.max(R.pc, R.tr.pc))} − ${V(Math.min(R.pc, R.tr.pc))} = ${ptsS(off)}. ${cap(MWHY[m])}` }));
}
/* which way will a biased sample go? (from who is reached) */
function samDir(level){
  const m = level === "spicy" ? pick(["conv", "self"]) : "conv", g = gen(2, m, (q, R) => Math.abs(R.off) >= 15, { n:40 });
  if(!g) return null;
  const { q, R } = g, c = R.c, hi = R.off > 0;
  const who = m === "conv" ? `the people found ${c.site.t}` : `the people who choose to answer ${c.poll.t}`;
  const q0 = m === "conv" ? `The council wants to know what ${TOWN} thinks about ${c.short}. Its surveyor asks the first 40 people ${c.site.t}.`
    : `The council wants to know what ${TOWN} thinks about ${c.short}. It uses the first 40 replies to ${c.poll.t}.`;
  const why = () => m === "conv" ? `Too ${hi ? "high" : "low"} (${pcS(R.pc)} against the town's ${pcS(R.tr.pc)}): ${who} are not like the whole town, and they are ${hi ? "more" : "less"} likely to want ${c.short}.`
    : `Too ${hi ? "high" : "low"} (${pcS(R.pc)} against the town's ${pcS(R.tr.pc)}): people ${c.poll.keen === "yes" ? "for" : "against"} it are far more likely to bother answering.`;
  return MC({ cat:"dc-dir", mq:q, R, set:ssSet(2), stop:m === "conv" ? "pickC" : "pickP", ctx:c.id + m,
    q:`${q0} Will the sample's answer be too high, too low, or about right?`,
    opts:[`Too high: ${who} are more likely to want it`, `Too low: ${who} are less likely to want it`, "About right: 40 people is enough"], right:hi ? 0 : 1, keep:true, why });
}
/* ---------- does a bigger biased sample fix it? ---------- */
function samBigger(level){
  const m = pick(["conv", "self"]), g = gen(3, m); if(!g) return null;
  const { q, R } = g, c = R.c, where = m === "conv" ? c.site.short : c.poll.short;
  return MC({ cat:"dc-bigger", mq:q, R, set:ssSet(3), stop:"truth", mask:{ tip:NEUTRAL_TIPS }, ctx:c.id + m,
    q:`A ${m === "conv" ? "convenience" : "self-selected"} sample from ${where} was far from the town's answer. Would asking 160 people there, instead of 40, fix the problem?`,
    opts:["No: a bigger sample chosen the same way is still biased", "Yes: more people always gives a better answer", "Yes: 160 is enough to be fair"],
    why:() => `No. A bigger sample wobbles less, but a biased way of choosing is pushed the same way however many are asked: bias moves the target; a small sample wobbles.` });
}
/* ---------- spot the mistake ---------- */
const SAMMIS = [
  { who:"Mia", say:"My survey asked 500 people outside the gym, so it must be accurate.", ok:"Gym-goers aren't like everyone: a big sample from one place is still biased.",
    w:["500 is too few to be accurate.", "Nothing: 500 people is plenty.", "She should have asked 1,000 people outside the gym."] },
  { who:"Leo", say:"A census is always better than a sample.", ok:"A census can be impossible, too slow or too costly, and testing everything can destroy it.",
    w:["Nothing: a census is always better.", "A sample is always better than a census.", "A census only works with fewer than 100 people."] },
  { who:"Ava", say:"A random sample of 40 found 55%, so exactly 55% of the town agrees.", ok:"A sample gives an estimate: another random sample would give a slightly different answer.",
    w:["Nothing: a random sample gives the exact answer.", "40 is too many for a sample.", "She should round 55% to 50%."] },
  { who:"Kai", say:"Taking every 10th person on a list isn't random, so a systematic sample is always biased.", ok:"It goes right through the list, so it is fair unless the list has a pattern every 10th place.",
    w:["Nothing: it is always biased.", "Every 5th person would make it fair.", "Systematic samples must start at person 1."] },
  { who:"Zara", say:"To be fair, a stratified sample takes the same number from each group.", ok:"Each group gets its share in proportion to its size, so a big group gets more.",
    w:["Nothing: the same number from each group is fair.", "A stratified sample only takes one group.", "Each group should give 10 people."] },
  { who:"Noah", say:"The survey was random, so it doesn't matter that only 20 of the 100 people sent it back.", ok:"The 20 who replied may not be like the 80 who didn't: non-response can bias a random sample.",
    w:["Nothing: it was random, so it is fair.", "20 replies is always enough.", "The survey should have gone to 200 people."] }
];
function samMis(level){
  const s = pick(SAMMIS);
  return MC({ cat:"dc-mis", ctx:"mis" + s.who, q:`${s.who} says: “${s.say}” What is wrong with this?`, opts:[s.ok].concat(pickN(s.w, level === "spicy" ? 3 : 2)), why:() => s.ok });
}
/* ---------- the best way to choose ---------- */
const BEST = [
  { t:"A school wants 60 students' views, with every year group represented in proportion to its size.", m:"strat" },
  { t:"A council has a numbered list of all 8,000 ratepayers. It wants a fair sample that it can pick quickly by working down the list.", m:"system" },
  { t:"A club wants 20 of its 250 members, each with exactly the same chance of being chosen, and has their names in a spreadsheet.", m:"random" },
  { t:"A town's opinions differ a lot between suburbs. The council wants each suburb represented by its share of the people.", m:"strat" }
];
function samBest(level){
  const b = pick(BEST), others = pickN(METHS.filter(x => x !== b.m && !(b.m === "random" && x === "system") && !(b.m === "system" && x === "random")), 3);
  return MC({ cat:"dc-best", ctx:"best" + BEST.indexOf(b), q:`${b.t} Which way of choosing fits best?`, opts:[MSAMPLE[b.m]].concat(others.map(x => MSAMPLE[x])), two:true,
    why:() => `${MSAMPLE[b.m]}: ${lc(MWHY[b.m])}` });
}
