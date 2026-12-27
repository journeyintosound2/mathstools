  /* ================= chance/decks.js: cards to sort, and the rules they can be sorted by (the Probability series; Venn diagrams) =================
     After relate/util, bits, stage, steps, parts, tri and four, and chance/chance.js.
       TOPICS [[id, name] …] fm factors and multiples · pp primes and powers · fd fractions and decimals · qu quadrilaterals · gr lines and parabolas · ex expressions
       cards      IT(topic, key) one card { k its key, h its words for the board, nm its name as HTML, … } · itN(n) a whole number · deckOf(topic, [from, to] or a list of keys) a list of cards (all of the topic’s own when nothing is said) · DOM(topic) every card the rules are checked against, when a claim is about all of them
       rules      RU(id) → { id, lab the words on a circle, vp “is even”, vn “isn’t even”, pp “are even”, t(card) does it fit?, y(card), n(card) why it does, or why it doesn’t } · whyR(r, card) the reason either way · labH(r) the words as HTML
                  ids: m:3 multiple of 3 · f:24 factor of 24 · g:10 greater than · l:10 less than · even odd prime sq cube p2 d:3 (exactly 3 factors) · and the named ones below for each of the other topics
       codeOf(rules, card) which region: 1 for the first circle + 2 for the second + 4 for the third · relOf(a, b, topic) "x" they overlap, "apart", "ab" a is inside b, "ba", "same"
       drawing    sizeC(card, o) → { w, h } in units of the text · faceC(card, fs, o) the card’s words or picture, with its middle at (0, 0) · svgC(card) one on its own, for a choice
     Quadrilateral names are inclusive (a square is a rectangle; a trapezium has at least one pair of parallel sides). 1 is a power of 2 (2⁰).
     ================= */
  const TOPICS = [["fm", "Factors and multiples"], ["pp", "Primes and powers"], ["fd", "Fractions and decimals"], ["qu", "Quadrilaterals"], ["gr", "Lines and parabolas"], ["ex", "Expressions"]];
  const THING = { fm:["number", "numbers"], pp:["number", "numbers"], fd:["number", "numbers"], qu:["shape", "shapes"], gr:["graph", "graphs"], ex:["expression", "expressions"] };
  /* board words → HTML: ~x~ a pronumeral, ^{2} an index */
  const cdH = s => String(s).replace(/\^\{([^}]*)\}/g, (m, a) => `<sup>${a}</sup>`).replace(/~([^~]*)~-axis/g, (m, a) => `<span class="nw"><i class="lv">${a}</i>‑axis</span>`).replace(/~([^~]*)~/g, (m, a) => `<i class="lv">${a}</i>`);
  const divs = n => { const o = []; for(let i = 1; i <= n; i++) if(n % i === 0) o.push(i); return o; }, isPr = n => n > 1 && divs(n).length === 2, rtI = (n, p) => Math.round(Math.pow(n, 1 / p)), isPw = (n, p) => Math.pow(rtI(n, p), p) === n, sup = n => `<sup>${n}</sup>`, tms = (a, b) => `${a} × ${b}`;

  /* ---------------- the cards ---------------- */
  const itN = n => ({ k:String(n), tp:"n", v:n, h:vs(n), nm:vs(n) });
  /* fractions, decimals and percentages: the way it is written, and its exact value */
  const itF = k => { const p = k.endsWith("%"), f = k.includes("/"), z = p ? rat(+k.slice(0, -1), 100) : f ? rat(...k.split("/").map(Number)) : rat(+k, 1), [a, b] = f ? k.split("/") : []; return { k, tp:"f", n:z.n, d:z.d, v:z.n / z.d, a, b, h:f ? "" : k, nm:f ? FR(a, b) : k }; };
  /* quadrilaterals: a shape turned a little, its facts, and a letter for a name */
  const QSH = {
    P:[() => sqQ(3), 0], Q:[() => reQ(4.6, 2.4), 0], R:[() => reQ(2.2, 4), 24], S:[() => rhQ(3.1, 58), 0], T:[() => kiQ(1.35, 2.3, 2.3), 0], U:[() => paQ(4.2, 2.5, 60), 0], V:[() => paQ(3.4, 2.4, 118), 12], W:[() => kiQ(1.6, 2.9, 1.2), 0],
    X:[() => trQ(4.8, 2.4, 2.4, 1.2), 0], Y:[() => trQ(4.4, 2.3, 2.7, 0), 0], Z:[() => trQ(4.8, 1.9, 2.4, 1.9), 0], K:[() => mid0([[0, 0], [4.4, .5], [3.6, 3.2], [.7, 2.5]]), 0], L:[() => mid0([[0, 0], [3.9, 0], [4.5, 2.4], [0, 3.3]]), 0], M:[() => sqQ(2.7), 45], N:[() => kiQ(2, 4, 1), 0], J:[() => trQ(4.4, 2.4, 3.4, 1), 0], G:[() => kiQ(2, 2.9, 1.1), 0], H:[() => QD(1.1, 1.5, 2.3, 2.5, 90, 24), 0]
  };
  const QIT = new Map(), QFX = P => { const f = fxQ(P), nm = namesQ(P), iso = f.par.some((p, i) => p) && !f.both && f.deq; return Object.assign(f, { nm, sl:nm.includes("rectangle") || nm.includes("kite") || iso, sr:f.both, nra:f.ra.filter(Boolean).length }); };
  const itQ = k => { let z = QIT.get(k); if(!z){ const [f, d] = QSH[k], P0 = f(), P = turnQ(P0, d); z = { k, tp:"q", P, fx:QFX(P0), h:k, nm:`shape ${k}` }; QIT.set(k, z); } return z; };
  /* graphs: “l m c” a line, “v x” an upright line, “p a b c” a parabola */
  const itG = k => { const [t, ...z] = k.split(" "), n = z.map(Number); if(t === "l") return { k, tp:"g", s:"l", m:n[0], c:n[1], f:x => n[0] * x + n[1], h:eqL(n[0], n[1]) }; if(t === "v") return { k, tp:"g", s:"v", x:n[0], h:`~x~ = ${vs(n[0])}` }; return { k, tp:"g", s:"p", a:n[0], b:n[1], c:n[2], f:x => n[0] * x * x + n[1] * x + n[2], h:`~y~ = ${polyC([n[0], n[1], n[2]])}` }; };
  const cfC = (a, v, first) => { const s = a < 0 ? (first ? MINUS : ` ${MINUS} `) : first ? "" : " + ", b = Math.abs(a), F = { .5:"½", 1.5:"1½" }[b]; return s + (v && b === 1 ? "" : F || vs(b)) + v; };
  const polyC = A => { const V = ["~x~^{2}", "~x~", ""].slice(3 - A.length); let s = ""; A.forEach((a, i) => { if(a) s += cfC(a, V[i], !s); }); return s || "0"; }, eqL = (m, c) => `~y~ = ${polyC([m, c])}`;
  /* expressions: the way it is written, and [x², x, number] when it is expanded */
  const EXS = { "2x+6":[0, 2, 6], "2(x+3)":[0, 2, 6], "x²+3x":[1, 3, 0], "x(x+3)":[1, 3, 0], "5x":[0, 5, 0], "4x":[0, 4, 0], "6x−2":[0, 6, -2], "x²+6":[1, 0, 6], "3x+4":[0, 3, 4], "x+8":[0, 1, 8], "x+3":[0, 1, 3], "2x²+4x":[2, 4, 0], "2x²+2":[2, 0, 2], "x²":[1, 0, 0], "3x²":[3, 0, 0], "x²+x":[1, 1, 0], "4x+2":[0, 4, 2], "3x+9":[0, 3, 9], "x²−9":[1, 0, -9], "x(x−1)":[1, -1, 0], "7x−4":[0, 7, -4], "4(x−1)":[0, 4, -4], "3x":[0, 3, 0], "x²−x+2":[1, -1, 2], "(x+1)²":[1, 2, 1], "x²−4":[1, 0, -4], "8x−6":[0, 8, -6], "x²+2x":[1, 2, 0], "8x+4":[0, 8, 4], "12x":[0, 12, 0], "5x−10":[0, 5, -10], "x²+x+4":[1, 1, 4], "4x²+8":[4, 0, 8], "x−2":[0, 1, -2], "7":[0, 0, 7] };
  const itE = k => { const A = EXS[k]; return { k, tp:"e", A, at:x => A[0] * x * x + A[1] * x + A[2], h:k.replace(/x/g, "~x~").replace(/²/g, "^{2}").replace(/([+−])/g, " $1 ") }; };
  const itP = A => ({ k:"·" + A, tp:"e", A, at:x => A[0] * x * x + A[1] * x + A[2], h:polyC(A) });
  const nameIt = z => { if(z.nm == null) z.nm = `<span class="nw">${cdH(z.h)}</span>`; return z; };
  const IT = (tp, k) => { const z = tp === "fd" ? itF(k) : tp === "qu" ? itQ(k) : tp === "gr" ? itG(k) : tp === "ex" ? itE(k) : itN(+k); return nameIt(z); };
  const DECK = {
    fd:["1/2", "0.2", "3/4", "1/3", "5/4", "0.6", "2/3", "0.9", "1/8", "150%", "5/6", "1.1", "4/3", "1/4"],
    qu:["P", "Q", "R", "S", "T", "U", "V", "W", "X", "Y", "Z", "K", "L", "N"],
    gr:["l 2 3", "l 2 0", "l -1 3", "l 1 0", "p 1 0 0", "p 1 0 3", "p -1 0 3", "l 0 3", "v 2", "p 1 -2 0", "p 1 0 -4", "l -3 0", "l 2 -1", "p -1 2 0"],
    ex:["2x+6", "5x", "x²+6", "4x", "x²+3x", "3x+4", "6x−2", "2x²+2", "x+8", "3x²", "2x²+4x", "x+3", "x²−9", "7x−4"]
  };
  const deckOf = (tp, d) => Array.isArray(d) && d.length === 2 && typeof d[0] === "number" ? [...Array(d[1] - d[0] + 1).keys()].map(i => IT(tp, d[0] + i)) : (d || DECK[tp]).map(k => IT(tp, k));
  /* what “every number” or “every shape” is checked against */
  const DOMS = {};
  function DOM(tp){
    const z = tp === "pp" ? "fm" : tp; if(DOMS[z]) return DOMS[z]; let L = [];
    if(z === "fm") for(let i = 1; i <= 3000; i++) L.push(itN(i));
    if(z === "fd") for(let d = 1; d <= 40; d++) for(let n = 1; n <= 3 * d; n++) if(gcd(n, d) === 1) L.push(itF(d === 1 ? String(n) : n + "/" + d));
    if(z === "qu") L = Object.keys(QSH).map(itQ).concat([trQ(4, 2, 3, 1), trQ(4, 2, 3, .5), QD(1, 2, 2, 1, 70, 0), QD(1, 1, 2, 1.4, 90, 0), QD(1.6, 1, 1.6, 2, 70, 0), QD(1, 1.5, 2, 1.5, 80, 0), QD(1, 1, 2, 2, 60, 0), QD(1, 1, 2, 2, 90, 0), QD(1, 1.4, 2, 2.8, 90, 0), QD(1, 1, 1, 2, 90, 0), QD(1, Math.SQRT2, 2, Math.SQRT2, 90, 0), mid0([[0, 0], [4, 0], [3.4, 2], [0, 2.6]]), QD(1, 1.7, 2, 1.3, 77, 0)].map((P, i) => ({ k:"q" + i, tp:"q", P, fx:QFX(P) })));
    if(z === "gr"){ for(const m of [-3, -2, -1, -.5, 0, .5, 1, 2, 3]) for(let c = -4; c <= 4; c++) L.push(itG(`l ${m} ${c}`)); for(let x = -3; x <= 3; x++) L.push(itG(`v ${x}`)); for(const a of [-2, -1, 1, 2, 3]) for(let b = -5; b <= 5; b++) for(let c = -5; c <= 5; c++) L.push(itG(`p ${a} ${b} ${c}`)); }
    if(z === "ex") for(let a = -3; a <= 3; a++) for(let b = -9; b <= 9; b++) for(let c = -9; c <= 14; c++) if(a || b || c) L.push(itP([a, b, c]));
    return DOMS[z] = L.map(nameIt);
  }

  /* ---------------- the rules ---------------- */
  const PC = x => x.tp === "f", dec = x => vs(x.v, 6), stopsD = x => ends10(x), recD = x => { let r = x.n % x.d, s = Math.floor(x.n / x.d) + "."; for(let i = 0; i < 3; i++){ r *= 10; s += Math.floor(r / x.d); r %= x.d; } return s + "…"; }, dcF = x => stopsD(x) ? dec(x) : recD(x);
  const asD = x => x.k === dec(x) ? "" : `${x.nm} = ${dcF(x)}`, cmpF = (v, w) => x => { const a = asD(x), c = x.v > v ? "more than" : x.v < v ? "less than" : "equal to"; return a ? `${a}, ${c} ${w}` : `${x.nm} is ${c} ${w}`; };
  const partF = (d, one, many) => x => { const q = x.v * d; return isInt(r6(q)) ? `${x.nm} is ${vs(q)} ${q === 1 ? one : many}` : `${x.nm} × ${d} = ${stopsD(rat(x.n * d, x.d)) ? vs(q, 4) : dcF({ n:x.n * d / gcd(x.n * d, x.d), d:x.d / gcd(x.n * d, x.d), v:q })}, not a whole number`; };
  const hasQ = n => x => x.fx.nm.includes(n), subX = (x, v) => { const y = x.f(v); return `when ~x~ = ${vs(v)}, ~y~ = ${vs(y)}`; };
  const thru = (a, b) => x => x.s === "v" ? x.x === a : Math.abs(x.f(a) - b) < 1e-9, thruY = (a, b) => x => cdH(x.s === "v" ? x.x === a ? `every point on ~x~ = ${vs(a)} is allowed, so (${vs(a)}, ${vs(b)}) is on it` : `it only goes through points with ~x~ = ${vs(x.x)}` : subX(x, a));
  const rtsG = x => { if(x.s === "v") return 1; if(x.s === "l") return x.m ? 1 : x.c ? 0 : Infinity; const D = x.b * x.b - 4 * x.a * x.c; return D > 0 ? 2 : D === 0 ? 1 : 0; };
  const subE = (x, v) => { const y = x.at(v); return cdH(`when ~x~ = ${vs(v)}, it is ${vs(y)}`); }, gcA = A => A.reduce((a, b) => gcd(a, b), 0), dv = (A, k) => cdH(`${k === "x" ? "~x~" : k}(${polyC(k === "x" ? [A[0], A[1]] : A.map(v => v / k))})`);
  const RUL = {
    even:{ lab:"Even", vp:"is even", vn:"isn’t even", pp:"are even", t:x => x.v % 2 === 0, y:x => `${x.nm} = ${tms(2, vs(x.v / 2))}`, n:x => `${x.nm} is odd` },
    odd:{ lab:"Odd", vp:"is odd", vn:"isn’t odd", pp:"are odd", t:x => x.v % 2 === 1, y:x => `${x.nm} ÷ 2 leaves 1 over`, n:x => `${x.nm} is even` },
    prime:{ lab:"Prime", vp:"is prime", vn:"isn’t prime", pp:"are prime", t:x => isPr(x.v), y:x => `${x.nm} has exactly two factors, 1 and ${x.nm}`, n:x => x.v === 1 ? "1 has only one factor" : `${x.nm} = ${tms(divs(x.v)[1], vs(x.v / divs(x.v)[1]))}` },
    sq:{ lab:"Square number", vp:"is a square number", vn:"isn’t a square number", pp:"are square numbers", t:x => isPw(x.v, 2), y:x => `${x.nm} = ${tms(rtI(x.v, 2), rtI(x.v, 2))}`, n:x => { const r = Math.floor(Math.sqrt(x.v)); return `${x.nm} is between ${tms(r, r)} and ${tms(r + 1, r + 1)}`; } },
    cube:{ lab:"Cube number", vp:"is a cube number", vn:"isn’t a cube number", pp:"are cube numbers", t:x => isPw(x.v, 3), y:x => `${x.nm} = ${rtI(x.v, 3)}${sup(3)}`, n:x => { const r = Math.floor(Math.cbrt(x.v) + 1e-9); return `${x.nm} is between ${r}${sup(3)} and ${r + 1}${sup(3)}`; } },
    p2:{ lab:"Power of 2", vp:"is a power of 2", vn:"isn’t a power of 2", pp:"are powers of 2", t:x => Number.isInteger(Math.log2(x.v)), y:x => `${x.nm} = 2${sup(Math.log2(x.v))}`, n:x => { let v = x.v; while(v % 2 === 0) v /= 2; return `${divs(v)[1]} is a factor of ${x.nm}`; } },
    m:k => ({ lab:`Multiple of ${k}`, vp:`is a multiple of ${k}`, vn:`isn’t a multiple of ${k}`, pp:`are multiples of ${k}`, t:x => x.v % k === 0, y:x => `${x.nm} = ${tms(k, vs(x.v / k))}`, n:x => x.v < k ? `${x.nm} is less than ${k}` : `${x.nm} ÷ ${k} leaves ${x.v % k} over` }),
    f:k => ({ lab:`Factor of ${k}`, vp:`is a factor of ${k}`, vn:`isn’t a factor of ${k}`, pp:`are factors of ${k}`, t:x => k % x.v === 0, y:x => `${k} = ${tms(x.nm, k / x.v)}`, n:x => x.v > k ? `${x.nm} is bigger than ${k}` : `${k} ÷ ${x.nm} leaves ${k % x.v} over` }),
    d:k => ({ lab:`Exactly ${k} factors`, vp:`has exactly ${k} factors`, vn:`doesn’t have exactly ${k} factors`, pp:`have exactly ${k} factors`, t:x => divs(x.v).length === k, y:x => `${x.nm} has the factors ${listAnd(divs(x.v))}`, n:x => { const D = divs(x.v); return D.length === 1 ? "1 has only one factor" : `${x.nm} has ${D.length} factors: ${listAnd(D)}`; } }),
    g:k => ({ lab:`Greater than ${k}`, vp:`is greater than ${k}`, vn:`isn’t greater than ${k}`, pp:`are greater than ${k}`, t:x => x.v > k, y:x => `${x.nm} &gt; ${k}`, n:x => x.v === k ? `${k} isn’t greater than itself` : `${x.nm} &lt; ${k}` }),
    l:k => ({ lab:`Less than ${k}`, vp:`is less than ${k}`, vn:`isn’t less than ${k}`, pp:`are less than ${k}`, t:x => x.v < k, y:x => `${x.nm} &lt; ${k}`, n:x => x.v === k ? `${k} isn’t less than itself` : `${x.nm} &gt; ${k}` }),
    /* fractions, decimals and percentages */
    gh:{ lab:"Greater than ½", vp:"is greater than ½", vn:"isn’t greater than ½", pp:"are greater than ½", t:x => 2 * x.n > x.d, y:cmpF(.5, "0.5"), n:cmpF(.5, "0.5") },
    l1:{ lab:"Less than 1", vp:"is less than 1", vn:"isn’t less than 1", pp:"are less than 1", t:x => x.n < x.d, y:cmpF(1, "1"), n:cmpF(1, "1") },
    g1:{ lab:"Greater than 1", vp:"is greater than 1", vn:"isn’t greater than 1", pp:"are greater than 1", t:x => x.n > x.d, y:cmpF(1, "1"), n:cmpF(1, "1") },
    st:{ lab:"Its decimal stops", vp:"has a decimal that stops", vn:"has a decimal that goes on forever", pp:"have decimals that stop", t:stopsD, y:x => asD(x) || `${x.nm} has ${x.k.split(".")[1].length} decimal place${x.k.split(".")[1].length === 1 ? "" : "s"}`, n:x => `${x.nm} = ${recD(x)}, and it never stops` },
    q4:{ lab:"Whole number of quarters", vp:"is a whole number of quarters", vn:"isn’t a whole number of quarters", pp:"are a whole number of quarters", t:x => 4 % x.d === 0, y:partF(4, "quarter", "quarters"), n:partF(4) },
    t10:{ lab:"Whole number of tenths", vp:"is a whole number of tenths", vn:"isn’t a whole number of tenths", pp:"are a whole number of tenths", t:x => 10 % x.d === 0, y:partF(10, "tenth", "tenths"), n:partF(10) },
    s6:{ lab:"Whole number of sixths", vp:"is a whole number of sixths", vn:"isn’t a whole number of sixths", pp:"are a whole number of sixths", t:x => 6 % x.d === 0, y:partF(6, "sixth", "sixths"), n:partF(6) },
    bt:{ lab:"Between ¼ and ¾", vp:"is between ¼ and ¾", vn:"isn’t between ¼ and ¾", pp:"are between ¼ and ¾", t:x => 4 * x.n > x.d && 4 * x.n < 3 * x.d, y:x => `${asD(x) || x.nm}, between 0.25 and 0.75`.replace(/^([^=]*), between/, "$1 is between"), n:x => x.v === .25 || x.v === .75 ? `${x.nm} is on the end, not between` : cmpF(x.v < .5 ? .25 : .75, x.v < .5 ? "0.25" : "0.75")(x) },
    /* quadrilaterals */
    a4:{ lab:"4 right angles", vp:"has 4 right angles", vn:"doesn’t have 4 right angles", pp:"have 4 right angles", t:x => x.fx.nra === 4, y:() => "all four corners are marked as right angles", n:x => x.fx.nra ? `only ${wN(x.fx.nra)} of its corners ${x.fx.nra === 1 ? "is a right angle" : "are right angles"}` : "none of its corners is a right angle" },
    ra:{ lab:"A right angle", vp:"has a right angle", vn:"has no right angles", pp:"have a right angle", t:x => x.fx.nra > 0, y:x => x.fx.nra === 4 ? "all four corners are right angles" : `${wN(x.fx.nra)} of its corners ${x.fx.nra === 1 ? "is a right angle" : "are right angles"}`, n:() => "none of its corners is a right angle" },
    s4:{ lab:"4 equal sides", vp:"has 4 equal sides", vn:"doesn’t have 4 equal sides", pp:"have 4 equal sides", t:x => x.fx.all, y:() => "all four sides have the same tick mark", n:() => "its four sides aren’t all equal" },
    n1:{ lab:"Parallel sides", vp:"has a pair of parallel sides", vn:"has no parallel sides", pp:"have a pair of parallel sides", t:x => x.fx.par.some(Boolean), y:x => x.fx.both ? "both pairs of opposite sides are parallel" : "the arrows show one pair of parallel sides", n:() => "no two of its sides are parallel" },
    n0:{ lab:"No parallel sides", vp:"has no parallel sides", vn:"has parallel sides", pp:"have no parallel sides", t:x => !x.fx.par.some(Boolean), y:() => "no two of its sides are parallel", n:x => x.fx.both ? "both pairs of opposite sides are parallel" : "the arrows show one pair of parallel sides" },
    n2:{ lab:"2 pairs of parallel sides", vp:"has 2 pairs of parallel sides", vn:"doesn’t have 2 pairs of parallel sides", pp:"have 2 pairs of parallel sides", t:x => x.fx.both, y:() => "both pairs of opposite sides are parallel", n:x => x.fx.par.some(Boolean) ? "only one pair of its sides is parallel" : "no two of its sides are parallel" },
    sl:{ lab:"Line symmetry", vp:"has line symmetry", vn:"has no line symmetry", pp:"have line symmetry", t:x => x.fx.sl, y:() => "you can fold it so that the halves match", n:() => "no fold makes the halves match" },
    sr:{ lab:"Rotational symmetry", vp:"has rotational symmetry", vn:"has no rotational symmetry", pp:"have rotational symmetry", t:x => x.fx.sr, y:() => "it looks the same after half a turn", n:() => "it only looks the same after a full turn" },
    dq:{ lab:"Equal diagonals", vp:"has equal diagonals", vn:"doesn’t have equal diagonals", pp:"have equal diagonals", t:x => x.fx.deq, y:() => "its diagonals are the same length", n:() => "one diagonal is longer than the other" },
    dp:{ flat:true, lab:"Diagonals at right angles", vp:"has diagonals that cross at right angles", vn:"has diagonals that don’t cross at right angles", pp:"have diagonals that cross at right angles", t:x => x.fx.dpp, y:() => "its diagonals cross at right angles", n:() => "its diagonals don’t cross at right angles" },
    sqr:{ lab:"Square", vp:"is a square", vn:"isn’t a square", pp:"are squares", t:hasQ("square"), y:() => "4 equal sides and 4 right angles", n:x => x.fx.all ? "its corners aren’t right angles" : "its sides aren’t all equal" },
    rec:{ lab:"Rectangle", vp:"is a rectangle", vn:"isn’t a rectangle", pp:"are rectangles", t:hasQ("rectangle"), y:() => "it has 4 right angles", n:x => x.fx.nra ? `only ${wN(x.fx.nra)} of its corners ${x.fx.nra === 1 ? "is a right angle" : "are right angles"}` : "none of its corners is a right angle" },
    rho:{ lab:"Rhombus", vp:"is a rhombus", vn:"isn’t a rhombus", pp:"are rhombuses", t:hasQ("rhombus"), y:() => "it has 4 equal sides", n:() => "its four sides aren’t all equal" },
    par:{ lab:"Parallelogram", vp:"is a parallelogram", vn:"isn’t a parallelogram", pp:"are parallelograms", t:hasQ("parallelogram"), y:() => "both pairs of opposite sides are parallel", n:x => x.fx.par.some(Boolean) ? "only one pair of its sides is parallel" : "no two of its sides are parallel" },
    kit:{ lab:"Kite", vp:"is a kite", vn:"isn’t a kite", pp:"are kites", t:hasQ("kite"), y:() => "it has two pairs of equal sides next to each other", n:() => "it doesn’t have two pairs of equal sides next to each other" },
    tra:{ lab:"Trapezium", vp:"is a trapezium", vn:"isn’t a trapezium", pp:"are trapeziums", t:hasQ("trapezium"), y:x => x.fx.both ? "it has at least one pair of parallel sides (it has two)" : "it has a pair of parallel sides", n:() => "no two of its sides are parallel" },
    /* graphs */
    ln:{ lab:"Straight line", vp:"is a straight line", vn:"isn’t a straight line", pp:"are straight lines", t:x => x.s !== "p", y:x => cdH(x.s === "v" ? "it is a vertical line" : "there is no ~x~^{2} in it"), n:() => cdH("the ~x~^{2} bends it into a parabola") },
    pb:{ lab:"Parabola", vp:"is a parabola", vn:"isn’t a parabola", pp:"are parabolas", t:x => x.s === "p", y:() => cdH("the ~x~^{2} bends it into a parabola"), n:x => cdH(x.s === "v" ? "it is a vertical line" : "there is no ~x~^{2}, so it is straight") },
    o0:{ lab:"Through (0, 0)", vp:"passes through (0, 0)", vn:"doesn’t pass through (0, 0)", pp:"pass through (0, 0)", t:thru(0, 0), y:thruY(0, 0), n:thruY(0, 0) },
    y3:{ lab:"Through (0, 3)", vp:"passes through (0, 3)", vn:"doesn’t pass through (0, 3)", pp:"pass through (0, 3)", t:thru(0, 3), y:thruY(0, 3), n:thruY(0, 3) },
    p11:{ lab:"Through (1, 1)", vp:"passes through (1, 1)", vn:"doesn’t pass through (1, 1)", pp:"pass through (1, 1)", t:thru(1, 1), y:thruY(1, 1), n:thruY(1, 1) },
    gp:{ lab:"Positive gradient", vp:"is a line with a positive gradient", vn:"isn’t a line with a positive gradient", pp:"are lines with a positive gradient", t:x => x.s === "l" && x.m > 0, y:x => `its gradient is ${vs(x.m)}`, n:x => x.s === "p" ? "the gradient of a parabola keeps changing" : x.s === "v" ? "a vertical line has no gradient" : `its gradient is ${vs(x.m)}` },
    gn:{ lab:"Negative gradient", vp:"is a line with a negative gradient", vn:"isn’t a line with a negative gradient", pp:"are lines with a negative gradient", t:x => x.s === "l" && x.m < 0, y:x => `its gradient is ${vs(x.m)}`, n:x => x.s === "p" ? "the gradient of a parabola keeps changing" : x.s === "v" ? "a vertical line has no gradient" : `its gradient is ${vs(x.m)}` },
    g2:{ lab:"Gradient of 2", vp:"is a line with a gradient of 2", vn:"isn’t a line with a gradient of 2", pp:"are lines with a gradient of 2", t:x => x.s === "l" && x.m === 2, y:() => "it goes up 2 for every 1 across", n:x => x.s === "p" ? "the gradient of a parabola keeps changing" : x.s === "v" ? "a vertical line has no gradient" : `its gradient is ${vs(x.m)}` },
    up:{ lab:"Parabola that opens up", vp:"is a parabola that opens up", vn:"isn’t a parabola that opens up", pp:"are parabolas that open up", t:x => x.s === "p" && x.a > 0, y:x => cdH(`the coefficient of ~x~^{2} is ${vs(x.a)}, and that is positive`), n:x => x.s === "p" ? cdH(`the coefficient of ~x~^{2} is ${vs(x.a)}, so it opens down`) : "it is a straight line" },
    x2:{ lab:"~x~-axis twice", vp:"crosses the <i class=\"lv\">x</i>‑axis twice", vn:"doesn’t cross the <i class=\"lv\">x</i>‑axis twice", pp:"cross the <i class=\"lv\">x</i>‑axis twice", t:x => rtsG(x) === 2, y:x => { const D = Math.sqrt(x.b * x.b - 4 * x.a * x.c), r = [(-x.b - D) / 2 / x.a, (-x.b + D) / 2 / x.a].sort((a, b) => a - b); return cdH(`~y~ = 0 at ~x~ = ${vs(r[0])} and ~x~ = ${vs(r[1])}`); }, n:x => { const r = rtsG(x); return cdH(r === Infinity ? "it lies along the ~x~-axis" : r === 1 ? x.s === "p" ? "it touches the ~x~-axis once" : "a straight line can cross the ~x~-axis only once" : "it never reaches the ~x~-axis"); } },
    sy:{ lab:"Symmetrical about the ~y~-axis", vp:"is symmetrical about the <i class=\"lv\">y</i>‑axis", vn:"isn’t symmetrical about the <i class=\"lv\">y</i>‑axis", pp:"are symmetrical about the <i class=\"lv\">y</i>‑axis", t:x => x.s === "p" ? x.b === 0 : x.s === "l" ? x.m === 0 : x.x === 0, y:() => cdH("the two sides of the ~y~-axis match"), n:() => cdH("the two sides of the ~y~-axis don’t match") },
    /* expressions */
    e10:{ lab:"10 when ~x~ = 2", vp:"is 10 when <i class=\"lv\">x</i> = 2", vn:"isn’t 10 when <i class=\"lv\">x</i> = 2", pp:"are 10 when <i class=\"lv\">x</i> = 2", t:x => x.at(2) === 10, y:x => subE(x, 2), n:x => subE(x, 2) },
    e0:{ lab:"0 when ~x~ = 0", vp:"is 0 when <i class=\"lv\">x</i> = 0", vn:"isn’t 0 when <i class=\"lv\">x</i> = 0", pp:"are 0 when <i class=\"lv\">x</i> = 0", t:x => x.A[2] === 0, y:x => subE(x, 0), n:x => subE(x, 0) },
    e3:{ lab:`0 when ~x~ = ${MINUS}3`, vp:`is 0 when <i class="lv">x</i> = ${MINUS}3`, vn:`isn’t 0 when <i class="lv">x</i> = ${MINUS}3`, pp:`are 0 when <i class="lv">x</i> = ${MINUS}3`, t:x => x.at(-3) === 0, y:x => subE(x, -3), n:x => subE(x, -3) },
    fx:{ lab:"~x~ is a factor", vp:"has <i class=\"lv\">x</i> as a factor", vn:"doesn’t have <i class=\"lv\">x</i> as a factor", pp:"have <i class=\"lv\">x</i> as a factor", t:x => x.A[2] === 0, y:x => x.A[0] ? `it is ${dv(x.A, "x")}` : cdH(`it is ${tms(vs(x.A[1]), "~x~")}`), n:x => cdH(`the ${vs(Math.abs(x.A[2]))} has no ~x~ in it`) },
    f2:{ lab:"2 is a factor", vp:"has 2 as a factor", vn:"doesn’t have 2 as a factor", pp:"have 2 as a factor", t:x => x.A.every(a => a % 2 === 0), y:x => `it is ${dv(x.A, 2)}`, n:x => { const V = ["~x~^{2}", "~x~", ""], i = x.A.findIndex(a => a % 2); return cdH(V[i] ? `the number of ${i ? "~x~s" : "~x~^{2}s"} is ${vs(x.A[i])}, and that is odd` : `the number at the end is ${vs(Math.abs(x.A[2]))}, and that is odd`); } },
    f4:{ lab:"4 is a factor", vp:"has 4 as a factor", vn:"doesn’t have 4 as a factor", pp:"have 4 as a factor", t:x => x.A.every(a => a % 4 === 0), y:x => `it is ${dv(x.A, 4)}`, n:x => { const i = x.A.findIndex(a => a % 4), V = ["~x~^{2}s", "~x~s", ""][i]; return cdH(V ? `4 doesn’t divide evenly into its ${vs(Math.abs(x.A[i]))} ${Math.abs(x.A[i]) === 1 ? V.replace(/s$/, "") : V}` : `4 doesn’t divide evenly into the ${vs(Math.abs(x.A[2]))} at the end`); } },
    z2:{ lab:"0 when ~x~ = 2", vp:"is 0 when <i class=\"lv\">x</i> = 2", vn:"isn’t 0 when <i class=\"lv\">x</i> = 2", pp:"are 0 when <i class=\"lv\">x</i> = 2", t:x => x.at(2) === 0, y:x => subE(x, 2), n:x => subE(x, 2) },
    qd:{ lab:"Quadratic", vp:"is quadratic", vn:"isn’t quadratic", pp:"are quadratic", t:x => x.A[0] !== 0, y:() => cdH("its highest power of ~x~ is ~x~^{2}"), n:() => cdH("there is no ~x~^{2} in it") },
    li:{ lab:"Linear", vp:"is linear", vn:"isn’t linear", pp:"are linear", t:x => x.A[0] === 0 && x.A[1] !== 0, y:() => cdH("its highest power of ~x~ is ~x~"), n:x => cdH(x.A[0] ? "it has an ~x~^{2} in it" : "it has no ~x~ in it") },
    ev:{ lab:"Even for every whole ~x~", vp:"is even for every whole number <i class=\"lv\">x</i>", vn:"isn’t even for every whole number <i class=\"lv\">x</i>", pp:"are even for every whole number <i class=\"lv\">x</i>", t:x => x.at(0) % 2 === 0 && x.at(1) % 2 === 0, y:x => x.A.every(a => a % 2 === 0) ? `it is ${dv(x.A, 2)}` : cdH("the odd parts always add up to an even number"), n:x => subE(x, x.at(1) % 2 ? 1 : 0) }
  };
  const RUC = new Map(), RU = id => { let r = RUC.get(id); if(!r){ const [a, k] = id.split(":"), z = k ? RUL[a](+k) : RUL[a]; r = Object.assign({ id }, z); RUC.set(id, r); } return r; };
  const whyR = (r, x) => r.t(x) ? r.y(x) : r.n(x), labH = r => cdH(r.lab), codeOf = (L, x) => L.reduce((a, r, i) => a + (r.t(x) ? 1 << i : 0), 0);
  /* which regions can be filled at all, checked against every card of the topic */
  const CAN = new Map(), canFill = (L, tp) => { const key = tp + L.map(r => r.id); let s = CAN.get(key); if(!s){ s = new Map(); DOM(tp).forEach(x => { const c = codeOf(L, x); if(!s.has(c)) s.set(c, x); }); CAN.set(key, s); } return s; };
  const relOf = (a, b, tp) => { const s = canFill([a, b], tp); return !s.has(3) ? "apart" : !s.has(1) && !s.has(2) ? "same" : !s.has(1) ? "ab" : !s.has(2) ? "ba" : "x"; };

  /* ---------------- drawing a card ---------------- */
  /* the marks that say what is true of a quadrilateral: equal sides, parallel sides and right angles */
  function mkQ(x, dg){
    const f = x.fx, t = [0, 0, 0, 0], ar = [0, 0, 0, 0]; let n = 0; if(f.all) t.fill(1); else for(let i = 0; i < 4; i++) if(!t[i]) for(let j = i + 1; j < 4; j++) if(same2(f.len[i], f.len[j])){ if(!t[i]) t[i] = ++n; t[j] = t[i]; }
    if(f.par[0]) ar[0] = ar[2] = 1; if(f.par[1]) ar[1] = ar[3] = f.par[0] ? 2 : 1; const o = { t, ar, box:f.ra.map((r, i) => r ? i : -1).filter(i => i >= 0), fill:"#eef2ff" };
    if(dg) Object.assign(o, { dg:[1, 1], db:f.dpp, dt:(h => h ? [1, f.deq ? 1 : 2, f.bis[0] ? 1 : 0, f.bis[1] ? f.deq ? 1 : 2 : 0].map((v, i) => f.bis[0] && f.bis[1] ? v : 0) : null)(f.half) }); return o;
  }
  const THQ = new Map(), inQ = (x, dg) => { const key = x.k + (dg ? "d" : ""); let s = THQ.get(key); if(!s){ s = thumbQ(x.P, mkQ(x, dg), .12).replace(/^<svg[^>]*>|<\/svg>$/g, ""); THQ.set(key, s); } return s; };
  /* a small graph on its axes, 9 squares across */
  function miniG(x, s){
    const R = 4.6, k = s / (2 * R), X = v => v * k, Y = v => -v * k, id = `<path d="M${f1(-s / 2)} 0H${f1(s / 2)}M0 ${f1(-s / 2)}V${f1(s / 2)}" stroke="#94a3b8" stroke-width="1.3"/>`; let g = ""; for(let i = -4; i <= 4; i++) if(i) g += `M${f1(X(i))} ${f1(-s / 2)}V${f1(s / 2)}M${f1(-s / 2)} ${f1(Y(i))}H${f1(s / 2)}`;
    let d = ""; if(x.s === "v") d = `M${f1(X(x.x))} ${f1(-s / 2)}V${f1(s / 2)}`; else { const P = []; for(let v = -R; v <= R + 1e-9; v += .05){ const y = x.f(v); P.push(Math.abs(y) <= R ? [X(v), Y(y)] : null); } let on = false; P.forEach(p => { if(!p){ on = false; return; } d += `${on ? "L" : "M"}${p[0].toFixed(1)} ${p[1].toFixed(1)}`; on = true; }); }
    return `<rect x="${f1(-s / 2)}" y="${f1(-s / 2)}" width="${f1(s)}" height="${f1(s)}" fill="#fff"/><path d="${g}" stroke="#e8edf4" stroke-width="1"/>${id}<path d="${d}" fill="none" stroke="#7c3aed" stroke-width="${f1(Math.max(2.2, s * .035))}" stroke-linecap="round" stroke-linejoin="round"/>`;
  }
  /* o.pic: a graph is drawn, with its equation under it · o.dg: the diagonals of a quadrilateral */
  function sizeC(x, o){ o = o || {}; if(x.tp === "n") return { w:Math.max(2, txW(x.h, 1.25) + .8), h:2 }; if(x.tp === "f") return x.b ? { w:2.1, h:2.6 } : { w:txW(x.h, 1.15) + .8, h:2.1 }; if(x.tp === "q") return { w:4.5, h:3.5 }; if(x.tp === "g" && o.pic) return { w:Math.max(4.8, txW(x.h, 1.06) + .4), h:5.8 }; return { w:txW(x.h, 1.12) + 1, h:2.05 }; }
  function faceC(x, u, o){
    o = o || {}; const T = (s, y, fs, cls, c) => oneText(0, y, s, fs, "middle", cls || "mt", c || COL.ink, 1, false);
    if(x.tp === "n") return T(x.h, u * .44, u * 1.25);
    if(x.tp === "f"){ if(!x.b) return T(x.h, u * .4, u * 1.15); const w = u * .62; return `${T(x.a, -u * .26, u * 1.02)}<line x1="${f1(-w)}" x2="${f1(w)}" y1="0" y2="0" stroke="${COL.ink}" stroke-width="${f1(Math.max(1.6, u * .1))}" stroke-linecap="round"/>${T(x.b, u * .98, u * 1.02)}`; }
    if(x.tp === "q"){ const k = u * 3.9 / 150; return `<g transform="scale(${k.toFixed(4)}) translate(-75 -56)">${inQ(x, o.dg)}</g>${oneText(-u * 1.88, -u * .92, x.k, u * .86, "middle", "ui", COL.muted, 1, false)}`; }
    if(x.tp === "g" && o.pic) return `<g transform="translate(0 ${f1(-u * .55)})">${miniG(x, u * 4.1)}</g>${T(x.h, u * 2.46, u * 1.06)}`;
    return T(x.h, u * .39, u * 1.12);
  }
  const svgC = (x, o) => { const s = sizeC(x, o), u = 20; return `<svg viewBox="${f1(-s.w * u / 2)} ${f1(-s.h * u / 2)} ${f1(s.w * u)} ${f1(s.h * u)}" class="cdSv" aria-hidden="true">${faceC(x, u, o)}</svg>`; };
