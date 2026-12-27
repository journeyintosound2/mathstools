/* =====================================================================
   VENN DIAGRAMS AND SETS (vn) — one place for everything: a card stands
   in exactly one region, and the whole circle counts, overlap and all.
   The rules review other maths: factors, primes, shapes, expressions.
   ===================================================================== */
const LVA = { sweet:"a", mild:"b", medium:"b", spicy:"c" }, { RU, IT, deckOf, relOf, codeOf, whyR, cdH, svgC, canFill, divs, THING } = VD;
const labS = r => String(r.lab).replace(/~([^~]*)~/g, '<tspan font-style="italic">$1</tspan>').replace(/\^\{2\}/g, "²"), labQ = r => `‘${cdH(r.lab)}’`, itS = x => cdH(x.h), fitsW = (r, x) => `${cap(x.nm)} ${r.t(x) ? r.vp : r.vn}: ${whyR(r, x)}.`;
/* pairs of rules the class meets in the tool, with their cards */
const vdL = (tab, tp, l) => VD["Q" + tab][tp][l].map(z => Object.assign({ tp }, z)), vdAny = (tps, l) => { const tp = pick(tps), ls = l === "b" ? ["a", "b", "b"] : [l]; return pick([2, 4].flatMap(t => ls.flatMap(k => vdL(t, tp, k)))); };
const RPN = {
  sweet:[["even", "m:3"], ["even", "m:5"], ["m:3", "g:10"], ["odd", "g:10"], ["f:12", "even"], ["m:5", "g:8"], ["even", "l:10"], ["odd", "m:3"], ["f:20", "even"], ["m:4", "g:9"]],
  mild:[["prime", "odd"], ["sq", "even"], ["f:24", "m:4"], ["m:3", "m:4"], ["f:18", "even"], ["prime", "l:14"], ["sq", "odd"], ["f:30", "m:3"], ["f:30", "prime"], ["m:3", "f:24"]],
  medium:[["m:4", "m:6"], ["sq", "m:3"], ["f:36", "sq"], ["f:42", "prime"], ["d:3", "odd"], ["m:6", "f:48"], ["m:5", "sq"], ["f:40", "m:4"], ["prime", "g:20"]],
  spicy:[["d:3", "even"], ["p2", "sq"], ["cube", "even"], ["d:4", "odd"], ["cube", "sq"], ["d:4", "even"], ["p2", "f:48"], ["sq", "f:36"], ["m:6", "m:9"]]
}, TOPN = { sweet:20, mild:30, medium:48, spicy:64 };
const mixN = L => L.slice().sort((a, b) => a.v - b.v);
/* whole numbers that show every region: at least one in each */
function cardsN(level, o){
  o = o || {}; for(let i = 0; i < 300; i++){ const [a, b] = shuffle(pick(RPN[level])).map(RU), N = TOPN[level], G = [[], [], [], []]; upTo(N).forEach(k => { const x = IT("fm", k + 1); G[codeOf([a, b], x)].push(x); }); if(G.some(g => !g.length)) continue; const L = G.map((g, c) => shuffle(g).slice(0, Math.min(g.length, c === 3 ? rnd(1, 3) : rnd(1, 3)))), n = L.flat().length; if(n < (o.lo || 7) || n > (o.hi || 9)) continue; return { a, b, G:L, all:mixN(L.flat()), tp:"fm", ids:[a.id, b.id] }; } return cardsN(level === "spicy" ? "medium" : "mild", o);
}
const vdM = (z, d, o) => vdQ({ tab:4, tp:z.tp || "fm", a:z.ids[0], b:z.ids[1], d, p:"or" }, o), GDUM = { q:"", L:[["a", "Yes: "], ["b", ""], ["c", ""]] };
const REGN = ["neither circle", "blue only", "orange only", "both circles"];
/* ---------- where does it go? ---------- */
function vnPlace(level){
  const tps = { sweet:["fm", "pp", "qu"], mild:["fm", "pp", "qu", "ex", "fd"], medium:["qu", "ex", "gr", "fd", "pp"], spicy:["qu", "ex", "gr", "pp"] }[level], z = vdAny(tps, LVA[level]), a = RU(z.a), b = RU(z.b), D = deckOf(z.tp, z.d); let x = pick(D); if(half()) x = pick(D.filter(t => codeOf([a, b], t) === 3)) || x; const c = codeOf([a, b], x), pc = x.tp === "q" || x.tp === "g", num = !pc;
  return PKQ({ cat:"vn-place", key:"pl" + z.tp, q:`Where does ${num ? `<b>${x.nm}</b>` : pc && x.tp === "g" ? `the graph of <b>${x.nm}</b>` : "this shape"} go? Tap the region.`, pic:pc ? `<span class="oneC">${svgC(x, { pic:true })}</span>` : "", why:() => `${fitsW(a, x)} ${fitsW(b, x)} So it goes in ${REGN[c] === "both circles" ? "both circles: the overlap" : REGN[c] === "neither circle" ? "neither circle: outside" : REGN[c]}.` },
    { G:vennPk({ labs:[labS(a), labS(b)] }), sol:[c], what:["region", "regions"], how:"Tap one region. Outside is a region too.", chk:on => on.length > 1 ? { nudge:"It can only be in one region. Choose one." } : on[0] === c ? true : ((on[0] ^ c) & 1) ? `Look at ${labQ(a)} again.` : `Look at ${labQ(b)} again.` });
}
/* ---------- sort a few ---------- */
function vnSort(level){
  const z = cardsN(level, { lo:4, hi:9 }), n = level === "sweet" ? 3 : 4, L = shuffle(z.G.map(g => g[0])).slice(0, n), LB = [["1", "Blue only"], ["2", "Orange only"], ["3", "Both"], ["0", "Neither"]];
  return SORTQ({ cat:"vn-place", key:"sort", q:`Where does each number go?`, pic:vennQ({ labs:[labS(z.a), labS(z.b)], sm:true, r:62, W:360 }), nudge:"Test each number twice: once for blue, once for orange.", why:() => L.map(x => `${x.nm} ${z.a.t(x) ? z.a.vp : z.a.vn} and ${z.b.t(x) ? z.b.vp : z.b.vn}.`).join(" ") }, L.map(x => [`<b>${x.nm}</b>`, String(codeOf([z.a, z.b], x))]), LB);
}
/* ---------- the whole circle ---------- */
function vnWhole(level){
  const z = cardsN(level, { lo:7, hi:9 }), w = pick(level === "sweet" ? ["A", "B", "AnB"] : ["A", "B", "AuB", "~A", "~B"]), T = SETR[w], N = z.all, C = N.map(x => codeOf([z.a, z.b], x)), sol = C.map((c, i) => T.includes(c) ? i : -1).filter(i => i >= 0), W = { A:"in the blue circle", B:"in the orange circle", AnB:"in both circles", AuB:"in at least one circle", "~A":"outside the blue circle", "~B":"outside the orange circle" }[w];
  return PKQ({ cat:"vn-region", key:"wh" + w, q:`Tap every number that is <b>${W}</b>.`, pic:vennQ({ labs:[labS(z.a), labS(z.b)], els:Object.fromEntries(z.G.map((g, i) => [i, g.map(x => x.k)])) }), why:() => `${w === "A" || w === "B" ? "The overlap is part of the circle, so its numbers count too. " : w === "~A" || w === "~B" ? `Outside the ${w === "~A" ? "blue" : "orange"} circle means ${w === "~A" ? "orange" : "blue"} only, and neither. ` : ""}They are ${listAnd(sol.map(i => N[i].k))}.` },
    { G:rowPk(N.map(x => x.k), { w:44, h:42, per:N.length > 7 ? Math.ceil(N.length / 2) : N.length }), sol, what:["number", "numbers"], how:"Tap the numbers.", chk:onlyC(sol, ["number", "numbers"], "", w === "A" || w === "B" ? "Is the overlap part of the circle?" : "") });
}
/* ---------- how many? ---------- */
const slipsR = (R, id, o) => ["A", "B", "a", "b", "3", "1", "2", "0", "N"].map(k => [R.V[k], k === "N" ? "That is everybody." : `That is ${R.P ? "the percentage" : "how many"} who ${R.say[k]}.`]).filter((z, i, L) => L[i][0] !== R.V[id]).concat(o && o.sum === false ? [] : [[R.a + R.b, "That counts the people in both twice."]]);
const hmS = (R, id) => `${R.hm} <b>${R.say[id]}</b>?`, SUMR = { A:[1, 3], B:[2, 3], a:[2, 0], b:[1, 0], or:[1, 3, 2], x:[1, 2] }, sumW = (R, id) => `${NW(sumL(SUMR[id].map(c => vs(R.n[c]))))} = ${PCF(R)(R.V[id])}`;
function vnCount(level){
  const R = level === "spicy" || level === "medium" && half() ? crwP() : crw(level), id = pick(level === "sweet" ? ["A", "B", "3", "1", "2"] : level === "mild" ? ["A", "B", "a", "b", "or"] : ["a", "b", "or", "x"]);
  return NUMQ({ cat:"vn-region", key:"cnt" + id, q:hmS(R, id), pic:vennQ(vnR(R)), why:() => SUMR[id] ? `${sumW(R, id)}. ${/^[AB]$/.test(id) ? "The overlap is part of the circle." : id === "x" ? "Leave out the overlap." : id === "or" ? "Everything inside the circles." : "Everything outside that circle."}` : `Read one region: ${PCF(R)(R.V[id])}.` },
    [Fn(R.V[id], R.P ? { unit:"%" } : {}, slipsR(R, id))], "@0@");
}
/* ---------- fill it in ---------- */
function vnFill(level){
  const R = level === "spicy" ? crwP() : crw(level), bx = level === "sweet" ? [1, 2] : level === "mild" ? [1, 2, 0] : [3, 1, 2, 0], hid = level === "spicy", val = Object.fromEntries([0, 1, 2, 3].map(c => [c, bx.includes(c) ? { box:1 } : PCF(R)(R.n[c])])), P = vnOv(vnR(R, val), "A Venn diagram to fill in"), m = P.F.mid;
  const W = { 1:"That circle, but not the overlap", 2:"That circle, but not the overlap", 3:"Both", 0:"Neither" }, th = hid ? `${PCF(R)(R.a)} ${R.say.A}, ${PCF(R)(R.b)} ${R.say.B}, and ${PCF(R)(R.n[0])} ${R.say[0]}.` : `${R.N} ${R.ppl}: ${R.a} ${R.say.A}, ${R.b} ${R.say.B}, and ${R.m} ${R.say[3]}.`;
  return OVQ({ cat:"vn-fill", key:"fill", q:`${th} Fill in the Venn diagram.`, ...spQ(mqR(R, { tab:1 }), { after:hid, start:"both", stop:"both", only:["both", "left"], land:"left" }), calc:R.P || level === "medium", why:() => hid ? `${NW(`100 − ${R.n[0]}`)} = ${100 - R.n[0]} are inside the circles, but ${NW(`${R.a} + ${R.b}`)} = ${R.a + R.b}. So ${R.m} were counted twice: that is the overlap. Then ${NW(`${R.a} − ${R.m}`)} = ${R.n[1]} and ${NW(`${R.b} − ${R.m}`)} = ${R.n[2]}.` : `Start in the middle: ${R.m}. ${NW(`${R.a} − ${R.m}`)} = ${R.n[1]}, and ${NW(`${R.b} − ${R.m}`)} = ${R.n[2]}.${bx.includes(0) ? ` Then ${NW(`${R.N} − ${R.n[1] + R.n[2] + R.m}`)} = ${R.n[0]} are outside.` : ""}` },
    bx.map(c => Fn(R.n[c], { al:W[c], w:"sm" }, (c === 1 || c === 2 ? [[c === 1 ? R.a : R.b, "That is the whole circle. Take away the overlap."]] : c === 0 ? [[R.N - R.a - R.b, "The people in both have been taken away twice."], [R.n[3], "Those are the ones in both."]] : [[Math.abs(R.a - R.b), "Compare the two circles together with the number of people inside them."]]).concat(slipsR(R, c, { sum:false })))), P, bx.map(c => m[c]));
}
/* ---------- which picture tells the truth? ---------- */
const RELC = { x:[[56, 58, 38], [104, 58, 38]], apart:[[42, 58, 33], [118, 58, 33]], ab:[[88, 62, 22], [80, 56, 46]], ba:[[80, 56, 46], [88, 62, 22]] }, RELN = { x:"They overlap", apart:"They are apart", ab:"Blue is inside orange", ba:"Orange is inside blue" };
const relM = k => ({ svg:svgQ(160, 116, `<rect x="3" y="3" width="154" height="110" rx="9" fill="#fff" stroke="${COLF.line}" stroke-width="2"/>` + RELC[k].map(([x, y, r], i) => [`<circle cx="${x}" cy="${y}" r="${r}" fill="${[KA, KB][i][0]}" fill-opacity=".14" stroke="${[KA, KB][i][0]}" stroke-width="3"/>`, r]).sort((a, b) => b[1] - a[1]).map(z => z[0]).join(""), "relP", RELN[k]), name:RELN[k] });
const HAS_ = { have:"has", make:"makes", work:"works" };
/* the reason in the deck answers a question. Here the question is turned into what it asks about, and the reason follows it */
const saidQ = q => { let m, t = q.replace(/\?$/, "").replace(/^Why /, "");
  if(m = /^can’t (.+?) (be|have) (.+)$/.exec(t)) t = `${m[1]} can’t ${m[2]} ${m[3]}`;
  else if(m = /^must (.+) be (.+)$/.exec(t)) t = `${m[1]} must be ${m[2]}`;
  else if(m = /^is (.+?) (never|always|also|less|a (?=factor of 3|factor of 7|kite)) ?(.+)$/.exec(t)) t = `${m[1]} is ${m[2].trim()} ${m[3]}`;
  else if(m = /^does (.+?) (also have|have|make|work) (.+)$/.exec(t)) t = `${m[1]} ${m[2] === "also have" ? "also has" : HAS_[m[2]]} ${m[3]}`;
  else t = t.replace(/^do /, "");
  return cap(t); };
const whyRel = y => `${saidQ(y.q)}. ${y.L[0][0].replace(/^Then (\S+) would/, "If it were, $1 would").replace(/^It is made only/, "A power of 2 is made only")}${/^(Or|Whatever) /.test(noYes(y.L[0][1])) ? ", " + noYes(y.L[0][1]).replace(/^./, c => c.toLowerCase()) : ". " + noYes(y.L[0][1])}`;
function vnPic(level){
  const tp = pick({ sweet:["fm", "pp", "qu"], mild:["fm", "pp", "qu", "ex"], medium:["fd", "qu", "gr", "ex", "fm"], spicy:["qu", "gr", "ex", "pp", "fd"] }[level]), z = pick(VD.Q3[tp][LVA[level]]), a = RU(z.a), b = RU(z.b), k = relOf(a, b, tp), S = canFill([a, b], tp), ex = c => S.get(c), T = THING[tp][1]; if(k === "same") return null;
  const no = { x:{ 1:`Nothing can be in blue only.`, 2:`Nothing can be in orange only.`, 3:"Nothing can be in both circles." }, need:{ x:[1, 2, 3], apart:[1, 2], ab:[2, 3], ba:[1, 3] } }, whyN = w => { const miss = [1, 2, 3].find(c => ex(c) && !no.need[w].includes(c)), ext = [1, 2, 3].find(c => !ex(c) && no.need[w].includes(c)); return miss ? `Where would ${tp === "qu" ? "a " + ex(miss).fx.nm[0] : ex(miss).nm} go? It fits ${miss === 3 ? "both rules" : miss === 1 ? "blue, but not orange" : "orange, but not blue"}.` : no.x[ext]; }, exW = c => tp === "qu" ? an1(ex(c).fx.nm[0]) : ex(c).nm;
  return MC({ cat:"vn-pic", key:"rel" + k + tp, q:`Blue is ${labQ(a)}. Orange is ${labQ(b)}. Which picture is right for <b>every</b> ${THING[tp][0]}?`, gph:true, two:true, opts:[k].concat(["x", "apart", "ab", "ba"].filter(w => w !== k)).map(relM), whys:[null].concat(["x", "apart", "ab", "ba"].filter(w => w !== k).map(whyN)), ...vdQ(Object.assign({ tab:3, tp, l:LVA[level] }, z), { after:true, only:["sure", "why", "turn"], start:"sure", land:"why" }), why:() => k === "x" ? `${cap(exW(3))} fits both, ${exW(1)} fits blue only, and ${exW(2)} fits orange only. So the circles overlap.` : whyRel(z.y) });
}
const an1 = t => `${/^[aeiou]/.test(t) ? "an" : "a"} ${t}`;
/* ---------- in symbols ---------- */
const SYML = { sweet:["AnB", "AuB"], mild:["AnB", "AuB", "~A"], medium:["AuB", "~A", "~B", "An~B", "~AnB", "~(AuB)"], spicy:["~(AuB)", "~(AnB)", "~AnB", "An~B", "~Au~B", "~An~B"] };
const SYMW = `<span class="symK">∩ and · ∪ or · ′ not</span>`;
function vnTapS(level){
  const w = pick(SYML[level]), T = SETR[w], low = lowL(level);
  return PKQ({ cat:"vn-sym", key:"ts" + w, q:`Tap every region that belongs to <b>${setW(w)}</b>.${low ? SYMW : ""}`, why:() => `${setW(w)} means ${SETT[w]}.${w === "~Au~B" ? " Only the overlap is left out." : w === "~An~B" ? " That is outside both circles." : ""}` },
    { G:vennPk({ labs:["A", "B"], big:true }), sol:T, what:["region", "regions"], how:"Tap the regions. There are four.", chk:onlyC(T, ["region", "regions"], w.includes("u") ? "∪ means in A or in B, or in both." : w.includes("n") ? "∩ means in A and in B, both at once." : "", w === "~A" || w === "~B" ? "Outside is a region too." : "") });
}
function vnSym(level){
  const w = pick(SYML[level]), T = SETR[w], B = Object.keys(SETR).filter(k => !sameL(SETR[k], T) && (level === "sweet" ? !k.includes("~") : true)), near = shuffle(B).sort((x, y) => Math.abs(SETR[x].length - T.length) - Math.abs(SETR[y].length - T.length)), L = []; near.forEach(k => { if(L.length < 3 && !L.some(j => sameL(SETR[j], SETR[k]))) L.push(k); });
  return CH({ cat:"vn-sym", key:"sy" + w, q:"Which one is shaded?", pic:vennQ({ labs:["A", "B"], big:true, shade:T }, "A Venn diagram with some of its regions shaded"), row:true, why:() => `The shaded part is ${SETT[w]}: ${setW(w)}.` }, [[setW(w)]].concat(L.map(k => [setW(k), `That is everything ${SETT[k]}.`])), 4);
}
/* ---------- sets of numbers ---------- */
function vnList(level){
  const z = cardsN(level, { lo:4, hi:9 }), N = level === "sweet" ? 10 : level === "mild" ? 12 : 15, w = pick(level === "mild" ? ["AnB", "AuB", "~A"] : ["AuB", "An~B", "~AnB", "~(AuB)", "~B"]), T = SETR[w], C = upTo(N).map(i => codeOf([z.a, z.b], IT("fm", i + 1))), sol = C.map((c, i) => T.includes(c) ? i : -1).filter(i => i >= 0); if(sol.length < 2 || sol.length > 10 || !C.includes(3)) return null;
  return PKQ({ cat:"vn-sym", key:"ls" + w, q:`Use the numbers 1 to ${N}. A is the set of numbers that ${z.a.pp}. B is the set of numbers that ${z.b.pp}. Tap every number in <b>${setW(w)}</b>.${level === "mild" ? SYMW : ""}`, why:() => `A = ${setB(C.map((c, i) => c & 1 ? i + 1 : 0).filter(Boolean))}, and B = ${setB(C.map((c, i) => c & 2 ? i + 1 : 0).filter(Boolean))}. ${setW(w)} = ${setB(sol.map(i => i + 1))}.` },
    { G:rowPk(upTo(N).map(i => i + 1), { w:44, h:42, per:N === 15 ? 5 : N === 12 ? 6 : 5 }), sol, what:["number", "numbers"], how:"Tap the numbers.", chk:onlyC(sol, ["number", "numbers"]) });
}
const WRD = ["BANANA", "COFFEE", "KANGAROO", "PARRAMATTA", "PROBABILITY", "STATISTICS", "CHOCOLATE", "BALLOON", "WOOLLOOMOOLOO", "TASMANIA", "POPCORN"], WR2 = [["BONDI", "BEACH"], ["VENN", "TABLE"], ["TREE", "TABLE"], ["EMU", "MAGPIE"], ["PERTH", "HOBART"], ["DARWIN", "CAIRNS"], ["WAGGA", "MUDGEE"], ["RATIO", "TRIAL"], ["KOALA", "ALPACA"], ["SYDNEY", "DUBBO"]], uniqL = t => [...new Set(t)];
function vnWord(level){
  if(level === "mild" || level === "sweet"){ const t = pick(WRD), L = uniqL(t); return NUMQ({ cat:"vn-sym", key:"wd1", q:`A set lists each thing once. How many letters are in the set of letters in the word <b class="wrdS">${t}</b>?`, why:() => `Each letter is listed once: ${setB(L)}. That is ${L.length}.` }, [Fn(L.length, { int:true }, [[t.length, "That counts a letter each time it is written. In a set, each one counts once."]])], "@0@"); }
  const [p, q] = shuffle(pick(WR2)), A = uniqL(p), B = uniqL(q), I = A.filter(x => B.includes(x)), U = uniqL(p + q), w = pick(["u", "u", "n"]), k = w === "u" ? U : I;
  return NUMQ({ cat:"vn-sym", key:"wd2" + w, q:`A is the set of letters in <b class="wrdS">${p}</b>. B is the set of letters in <b class="wrdS">${q}</b>. How many letters are in <b>${setW(w === "u" ? "AuB" : "AnB")}</b>?`, why:() => `A = ${setB(A)}, B = ${setB(B)}. ${setW(w === "u" ? "AuB" : "AnB")} = ${setB(k)}: ${k.length}.` }, [Fn(k.length, { int:true }, [[p.length + q.length, "That counts every letter, even the ones that are repeated."], [A.length + B.length, "The letters in both words have been counted twice."], w === "u" ? [I.length, "That is A ∩ B: in both words."] : [U.length, "That is A ∪ B: in either word."]])], "@0@");
}
/* ---------- counted twice ---------- */
function vnUn(level){
  const R = crw(level), rev = !lowL(level) && half(), w = rev ? "m" : level === "mild" || level === "sweet" ? "or" : pick(["or", "0"]), or = R.V.or;
  const q = rev ? `${R.a} ${R.ppl} ${R.say.A}, and ${R.b} ${R.say.B}. Altogether, ${or} different ${R.ppl} said yes to at least one of the two. How many said yes to <b>both</b>?` : `Of ${R.N} ${R.ppl}, ${R.a} ${R.say.A}, ${R.b} ${R.say.B}, and ${R.m} said yes to both. How many said yes to <b>${w === "or" ? "at least one" : "neither"}</b>?`;
  return NUMQ({ cat:"vn-fill", key:"un" + w, q, ...(rev ? {} : spQ(mqR(R, { tab:1 }), { start:"both", stop:"both", only:["both", "left"], land:"left" })), why:() => rev ? `${NW(`${R.a} + ${R.b}`)} = ${R.a + R.b}, which is ${R.a + R.b - or} more than ${or}. Those ${R.m} were counted twice, so they are in both.` : `${NW(`${R.a} + ${R.b}`)} counts the ${R.m} in both twice: ${NW(`${R.a} + ${R.b} − ${R.m}`)} = ${or}.${w === "0" ? ` So ${NW(`${R.N} − ${or}`)} = ${R.n[0]} said yes to neither.` : ""}` },
    [Fn(w === "or" ? or : w === "0" ? R.n[0] : R.m, {}, [[R.a + R.b, "That counts the people in both twice."], [R.V.x, "That leaves out the people in both."], w === "0" ? [or, "That is at least one. Now take it from everyone."] : 0, w === "0" && R.N - R.a - R.b > 0 ? [R.N - R.a - R.b, "The people in both have been taken away twice."] : 0, [R.a + R.b + R.m, "The people in both are already in each number. Take them away once."]])], "@0@");
}
/* ---------- the chance ---------- */
function vnCh(level){
  const as = level === "medium" ? pick(["f", "p"]) : "f", R = as === "p" ? crowdR(Object.assign({ th:THS(level) }, mkC(40, 40, 2, { min:1 }))) : crw(level), id = pick(level === "sweet" ? ["A", "B", "3", "1"] : level === "mild" ? ["A", "b", "or", "2"] : ["or", "x", "a", "0"]), k = R.V[id], p = rat(k, R.N);
  return NUMQ({ cat:"vn-chance", key:"ch" + id, q:`One ${R.one} is picked at random from all ${R.N}. What is the chance that they <b>${R.say[id]}</b>?`, pic:vennQ(vnR(R)), calc:as === "p", why:() => `${SUMR[id] ? `${sumW(R, id)} of` : `${k} of`} the ${R.N} ${R.ppl}: ${cntF(k, R.N)}${as === "p" ? ` = ${pcT(p)}` : ""}.` },
    [chF(p, as, slipsR(R, id).filter(z => z[0] !== R.N && z[0] < R.N).map(z => [rat(z[0], R.N), z[1]]).concat(k < R.N - k ? [[rat(k, R.N - k), `Out of everyone: all ${R.N}, not just the others.`]] : [], [[rat(k, Math.max(k + 1, R.V.or)), `Out of everyone: the ${R.n[0]} outside the circles are here too.`]]))], "@0@");
}
/* ---------- guess the rule ---------- */
const RALL = { sweet:["even", "odd", "m:3", "m:5", "m:4", "g:10", "l:10", "f:12", "f:20"], mild:["even", "odd", "prime", "sq", "m:3", "m:4", "f:24", "f:18", "f:30", "l:14"], medium:["prime", "sq", "m:4", "m:6", "m:3", "f:36", "f:48", "d:3", "odd", "even", "m:5"], spicy:["sq", "cube", "p2", "d:3", "d:4", "even", "odd", "m:6", "m:9", "f:48", "f:36"] };
function vnGuess(level){
  const z = cardsN(level, { lo:7, hi:9 }), B = half(), r = B ? z.b : z.a, bit = B ? 2 : 1, bad = s => z.all.find(x => s.t(x) !== r.t(x)), L = shuffle(RALL[level].map(RU).filter(s => s.id !== r.id && bad(s))).sort((s, t) => z.all.filter(x => s.t(x) !== r.t(x)).length - z.all.filter(x => t.t(x) !== r.t(x)).length).slice(0, 3); if(L.length < 3) return null;
  const labs = B ? [labS(z.a), "?"] : ["?", labS(z.b)];
  return CH({ cat:"vn-rule", key:"gr", q:`What could the rule be for the <b>${B ? "orange" : "blue"}</b> circle?`, pic:vennQ({ labs, els:Object.fromEntries(z.G.map((g, i) => [i, g.map(x => x.k)])) }), row:true, why:() => `${cap(cdH(r.lab))} fits every number inside, and none of the numbers outside.` }, [[cdH(r.lab)]].concat(L.map(s => { const x = bad(s); return [cdH(s.lab), `${x.nm} is ${r.t(x) ? "inside" : "outside"}, but it ${s.t(x) ? s.vp : s.vn}.`]; })), 4); void bit;
}
/* ---------- three circles ---------- */
const TRI3 = { medium:[["even", "m:3", "g:10"], ["odd", "m:3", "l:20"], ["even", "m:5", "g:15"], ["f:24", "even", "g:3"], ["prime", "odd", "l:15"]], spicy:[["even", "sq", "g:20"], ["m:3", "sq", "even"], ["f:36", "sq", "even"], ["odd", "d:4", "g:20"], ["f:48", "m:4", "sq"]] };
function vnTri(level){
  const L = shuffle(pick(TRI3[level === "spicy" ? "spicy" : "medium"])).map(RU), N = level === "spicy" ? 50 : 30, G = {}; upTo(N).forEach(i => { const x = IT("fm", i + 1), c = codeOf(L, x); (G[c] = G[c] || []).push(x); }); const c = +pick(Object.keys(G).filter(k => +k !== 0 || half())), x = pick(G[c]);
  return PKQ({ cat:"vn-place", key:"tri", q:`Three rules, three circles. Where does <b>${x.nm}</b> go? Tap the region.`, why:() => L.map(r => fitsW(r, x)).join(" ") }, { G:vennPk({ labs:L.map(labS), W:410 }), sol:[c], what:["region", "regions"], how:"Tap one of the eight regions.", big:1, chk:on => on.length > 1 ? { nudge:"It can only be in one region. Choose one." } : on[0] === c ? true : `Look at ${labQ(L[[0, 1, 2].find(i => (on[0] ^ c) >> i & 1)])} again.` });
}
/* ---------- find one that fits ---------- */
function vnMake(level){
  const [a, b] = shuffle(pick(RPN[level])).map(RU), N = TOPN[level], G = [[], [], [], []]; upTo(N).forEach(i => { const x = IT("fm", i + 1); G[codeOf([a, b], x)].push(x); }); const bx = level === "sweet" ? [pick([1, 2, 3])] : level === "mild" ? shuffle([1, 2, 3]).slice(0, 2) : [1, 3, 2]; if(bx.some(c => !G[c].length)) return null;
  const P = vnOv({ labs:[labS(a), labS(b)] }, "A Venn diagram to fill in"), m = P.F.mid, val = r => Number.isInteger(r.x) && r.x >= 1 && r.x <= 2000;
  const it = OVQ({ cat:"vn-make", key:"mk" + bx.length, q:`Find ${bx.length === 1 ? "a whole number that belongs" : `${wordN(bx.length)} whole numbers that belong`} in the ${bx.length === 1 ? "box" : "boxes"}.`, calc:false, why:() => `These work: ${listAnd(bx.map(c => `${G[c][0].nm} in ${c === 3 ? "the overlap" : REGN[c]}`))}.` }, bx.map(c => Fn(G[c][0].v, { al:c === 3 ? "A number for the overlap" : `A number for ${REGN[c]}`, int:true })), P, bx.map(c => m[c]));
  it.steps[0].chk = V => { if(V.some(r => !val(r))) return "Use whole numbers from 1 up."; for(let i = 0; i < V.length; i++){ const x = IT("fm", V[i].x), c = codeOf([a, b], x); if(c !== bx[i]){ const r = (c ^ bx[i]) & 1 ? a : b; return `${x.nm} ${r.t(x) ? r.vp : r.vn}, so it belongs in ${REGN[c]}.`; } } return true; }; return it;
}
/* ---------- the fewest and the most ---------- */
function vnLeast(level){
  const R = level === "medium" && half() ? crwP({ over:true }) : crw(level, { k:{ over:true } }), lo = R.lo, hi = R.hi, u = R.P ? "%" : "";
  return FORMQ({ cat:"vn-least", key:"lm", q:`Of ${R.P ? "everyone here" : `${R.N} ${R.ppl}`}, ${PCF(R)(R.a)} ${R.say.A} and ${PCF(R)(R.b)} ${R.say.B}. We don’t know who said yes to both.`, ...spQ(mqR(R, { tab:1 }), { after:true, start:"twice", stop:"twice", only:["twice", "least", "most"], land:"most" }), calc:R.P, why:() => `${NW(`${R.a} + ${R.b}`)} = ${R.a + R.b}, which is ${lo} more than ${R.N}. So at least ${lo}${u} said yes to both. The most is ${hi}${u}: the smaller circle, all inside the bigger one.` },
    [rowF("The fewest in both", Fn(lo, R.P ? { unit:"%" } : {}, [[0, `Then there would be ${R.a + R.b}${u}, and there ${R.P ? "is only 100%" : `are only ${R.N}`}.`], [hi, "That is the most."], [R.N - R.a, "Add the two numbers. How far past everyone do they go?"], [R.N - R.b, "Add the two numbers. How far past everyone do they go?"]])), rowF("The most in both", Fn(hi, R.P ? { unit:"%" } : {}, [[Math.max(R.a, R.b), `Only ${hi}${u} ${R.a < R.b ? R.say.A : R.say.B}.`], [R.N, "Both can’t be more than either one."], [lo, "That is the fewest."]]))]);
}
/* ---------- what went wrong? ---------- */
const VNM = {
  whole:l => { const R = crw(l); return { q:`“${R.n[1]} ${R.say.A}.”`, pic:vennQ(vnR(R)), L:[["The overlap is part of the circle"], ["The people outside should count too", `They don’t: they ${R.say[0]}.`], ["The number in the overlap is wrong", "Nothing says so. Look at what was left out."]], w:`Everyone in the blue circle counts: ${sumW(R, "A")}.` }; },
  sum:l => { const R = crw(l); return { q:`“${R.a} ${R.say.A} and ${R.b} ${R.say.B}, so that is ${R.a + R.b} people.”`, L:[["Some people might be in both, and they were counted twice"], ["The two numbers should be multiplied", "That is for one thing and then another."], ["You can only add people who are in both", "It is the other way round: those are the ones to watch."]], w:`Take away the ones in both, so that everyone is counted once.` }; },
  trouble:l => { const x = pick([["12", "Even", "Multiple of 3"], ["15", "Multiple of 3", "Multiple of 5"], ["20", "Multiple of 4", "Multiple of 5"]]); return { q:`“${x[0]} fits both rules, so I wrote it twice: once in ‘${x[1]}’ only, and once in ‘${x[2]}’ only.”`, L:[["It goes once, in the overlap"], ["It should go outside both circles", "Outside is for numbers that fit neither rule."], [`It only fits ‘${x[1]}’`, "It fits both rules. Test it."]], w:"The overlap is for things that fit both rules. Everything is written once." }; },
  empty:l => { const p = pick([["prime", "Prime", "Multiple of 4", "every multiple of 4 has 2 as a factor"], ["odd", "Odd", "Multiple of 6", "every multiple of 6 is even"]]); return { q:`“I tried ten numbers for ‘${p[1]}’ and ‘${p[2]}’. None went in the overlap, and that proves it is always empty.”`, L:[["Ten numbers can’t prove it: it needs a reason"], ["The overlap is never empty", "Sometimes it is. Then the two rules are mutually exclusive."], ["Ten is enough, but not nine", "However many you try, there are more."]], w:`It is always empty, and here is the reason: ${p[3]}.` }; },
  un:l => ({ q:`“${setW("AuB")} is only the overlap.”`, L:[["∪ is everything in A or in B, or in both"], ["∪ is everything outside the circles", "That is the complement of A ∪ B."], ["∪ is A without the overlap", `That is ${setW("An~B")}.`]], w:`The overlap is ${setW("AnB")}: in A and in B.` }),
  comp:l => ({ q:`“${setW("~A")} is the part of B that isn’t in A.”`, L:[["It leaves out everything that is in neither circle"], ["It should leave out the outside", "Outside is not in A, so it belongs."], ["It should include the overlap", "The overlap is in A."]], w:`${setW("~A")} is everything that isn’t in A: B only, and outside both circles.` })
};
const vnMis = misQ("vn-mis", VNM, { sweet:["whole", "trouble"], mild:["whole", "sum", "trouble"], medium:["sum", "empty", "un", "comp"], spicy:["empty", "comp", "un"] });
const VNA = [
  ["Something in the overlap fits both rules.", "a", "That is what the overlap is for."], ["Something outside both circles fits one of the rules.", "n", "Outside is for things that fit neither."], ["The overlap has fewer things in it than either whole circle.", "s", "If blue is inside orange, the overlap is all of blue."], ["The two circles of a Venn diagram overlap.", "s", "They are apart when nothing can fit both rules."], ["The number in A ∪ B is the number in A plus the number in B.", "s", "Only when nothing is in both."],
  ["Everything in A ∩ B is also in A.", "a", "It is in A and in B."], ["The number in A and the number not in A add to everybody.", "a", "Everyone is in one of them, and nobody is in both."], ["There are more things in A ∩ B than in A ∪ B.", "n", "Everything in A ∩ B is in A ∪ B too."], ["If blue is inside orange, there is something in blue only.", "n", "All of blue is in orange."], ["A square goes in the overlap of ‘Rectangle’ and ‘Rhombus’.", "a", "It has 4 right angles and 4 equal sides."]
];
const vnAsn = level => asnQ({ cat:"vn-mis", key:"asn", q:"Is each one always true, sometimes true or never true?", nudge:"Sketch two circles, and try some numbers." }, VNA, 3);
