  /* =====================================================================
     POWERS AND PRIME FACTORS (tools/indices-quiz/ws/pws.js): the sections
     and their questions. Powers (A to H): what an index says, writing a
     power, working it out, squares and cubes, powers of 10, what comes
     first, comparing, missing numbers. Prime factors (I to N): tests,
     primes, factor trees, reading what goes in, square and cube numbers.
     R is a page of cards to cut out and match. The quizzes' own questions
     come through ratios-quiz's ws/rcom.js.
     ===================================================================== */
  const INKX = "#111827", GRX = "#e5e7eb", GN = v => gK(typeof v === "number" ? nS(v) : v), XF = (b, n) => xs(Array(n).fill(b)), XU = s => String(s || "").replace(/\bType a\b/g, "Write a").replace(/\bType (the|two|an)\b/g, "Write $1").replace(/\bChoose (<b>every<\/b>|every) (card|digit|number)\b/g, (m, a, b) => `Put a ring round ${a} ${b}`);
  /* black and white paints every circle black, so pictures use ellipses. A question from the quizzes, with its choices to ring and its words for a pencil */
  const paperX = f => l => { const it = f(l); if(!it) return it; it.q = XU(it.q); return it; }, oneX = (L, k, o) => oneR(Object.fromEntries(Object.entries(L).map(([l, F]) => [l, F.map(paperX)])), k, o);
  /* a power with a box for its base and a box for its index */
  const PWX = (b, n, key) => key ? GN(pwQ(b, n)) : `<span class="pwX"><span class="bx n1"></span><span class="bx up"></span></span>`, IXX = (b, n, key) => key ? GN(pwQ(b, n)) : `<span class="pwX"><span class="pwN">${b}</span><span class="bx up"></span></span>`;
  /* 3 → □ → □, each arrow × 3 */
  const CHN = (b, n, key) => `<div class="stp ind chn">${upTo(n).map(i => i ? `<span class="chA"><i>× ${b}</i>→</span>${key ? GN(pwV(b, i + 1)) : `<span class="bx ch${n > 5 ? " s" : ""}"></span>`}` : `<span class="chN">${b}</span>`).join("")}</div>`;
  const TX = (heads, rows, key, cls) => TQF(heads, rows, key, "pxT " + (cls || ""));
  const SQC = n => n === 2 ? "squared" : n === 3 ? "cubed" : "", sayP = (b, n) => SQC(n) ? `${b} ${SQC(n)}` : `${b} to the power of ${n}`;

  /* ---------- A: the table: base, index, in full, in words ---------- */
  function wSayX(level, i, o, used){
    const li = li_(level), R = uq(used, () => { const S = shuffle(li === 0 ? [[5, 3], [2, 4], [7, 2], [4, 3], [3, 4], [6, 2], [9, 2], [3, 5], [8, 3]] : li === 1 ? [[7, 4], [2, 6], [9, 3], [10, 5], [5, 4], [12, 2], [6, 3], [8, 5]] : li === 2 ? [[11, 3], [2, 7], [15, 2], [6, 5], [20, 3], [3, 6], [12, 4], [9, 5]] : [[13, 4], [25, 3], [2, 8], [100, 2], [7, 6], [30, 3], [16, 4]]), T = []; for(const z of S){ if(!T.some(y => y[0] === z[0] || y[1] === z[1] && li < 2)) T.push(z); if(T.length === 4) break; } return T.length < 4 ? null : T; }, z => "A" + JSON.stringify(z));
    /* what is given in each row: p the power, f in full, b the base and the index, w the words */
    const g = [["p", "p", "f", "p"], ["p", "f", "p", "b"], ["f", "b", "w", "p"], ["w", "f", "b", "w"]][li], a = (h, on) => on ? h : { a:h };
    return PRQ("sy" + JSON.stringify(R), { full:true, cc:"wsWide", ask:"Fill in the table.", steps:(L, key) => TX(["Power", "Base", "Index", "Written in full", "In words"], R.map(([b, n], j) => [a(pwQ(b, n), g[j] === "p"), a(String(b), g[j] === "b"), a(String(n), g[j] === "b"), a(XF(b, n), g[j] === "f"), a(sayP(b, n), g[j] === "w")]), key, "say"), why:"The index counts how many of the base are multiplied." });
  }
  /* ---------- B: write it as a power ---------- */
  function wWriteX(level, i, o, used){
    const li = li_(level), one = () => { if(li < 2) return [[pick(li ? [7, 9, 10, 12, 11, 6] : [2, 3, 4, 5, 6, 8]), rnd(2, li ? 6 : 5)]]; const B = shuffle([2, 3, 5, 7, 11]), k = li === 2 ? 2 : 3; return B.slice(0, k).sort((x, y) => x - y).map(b => [b, rnd(1, k === 2 ? 4 : 3)]); }, nice = E => sumL(E.map(z => z[1])) < 7 && (li < 2 || E.some(z => z[1] > 1));
    const S = uq(used, () => { const Z = []; let t = 0; while(Z.length < 4 && t++ < 90){ const E = one(); if(nice(E) && !Z.some(y => JSON.stringify(y) === JSON.stringify(E) || li < 2 && y[0][0] === E[0][0])) Z.push(E); } return Z.length < 4 ? null : Z; }, z => "B" + JSON.stringify(z)), M = S.map(E => { const L = E.flatMap(([b, n]) => Array(n).fill(b)); return li > 2 ? until(() => shuffle(L), y => y.join() !== L.join()) || L : L; });
    return PRQ("wr" + JSON.stringify(S), { full:true, cc:"wsLong", ask:li < 2 ? "Write each one as a power." : "Write each one in index notation. Use each base once.", steps:(L, key) => PARTS(S.map((E, j) => [`${xs(M[j])} =`, li < 2 && L <= 1 && !key ? "" : Hq(ixS(E)), "m"]), key).replace(/<span class="ln sh m"><\/span>/g, li < 2 && L <= 1 ? PWX(0, 0) : '<span class="ln sh m"></span>'), why:"" });
  }
  /* ---------- C: work it out ---------- */
  const PWX_ = [[[2, 3], [3, 3], [2, 4], [5, 2], [4, 3], [2, 5], [6, 2], [3, 4], [8, 2], [5, 3], [7, 2], [9, 2]], [[2, 6], [3, 4], [5, 3], [10, 4], [2, 5], [4, 4], [6, 3], [12, 2], [11, 2], [3, 5], [4, 3], [10, 3]], [[2, 7], [5, 4], [3, 5], [7, 3], [15, 2], [2, 8], [6, 4], [9, 3], [20, 3], [8, 3], [4, 5], [13, 2]], [[2, 10], [3, 6], [12, 3], [5, 5], [7, 4], [30, 3], [25, 2], [2, 9], [6, 5], [11, 3], [50, 3], [4, 6]]];
  function wValX(level, i, o, used){
    const [b, n] = uq(used, () => pick(PWX_[li_(level)]), z => "C" + z), v = pwV(b, n);
    return PRQ("vl" + b + "|" + n, { ask:`Work out ${pwQ(b, n)}.`, steps:(L, key) => (L >= 3 ? key ? "" : wls(2) : `<div class="stp ind">${WD0("In full:")}${L === 0 && !key ? `<span class="nwf">${XF(b, n)}</span>` : key ? GN(XF(b, n)) : LNF("wm")}</div>`) + (L <= 1 ? CHN(b, n, key) : "") + (L === 2 && !key ? wls(1) : "") + row(`<span class="nwf">${pwQ(b, n)} = ${key ? GN(v) : LNF("s")}</span>`), why:"" });
  }
  /* ---------- D: square numbers and cube numbers ---------- */
  const sqG = n => { const s = 26, W = n * s + 4; let d = ""; for(let k = 0; k <= n; k++) d += `M2 ${2 + k * s}H${2 + n * s}M${2 + k * s} 2V${2 + n * s}`; return `<svg class="pcPic fqP inkI" viewBox="0 0 ${W} ${W}" role="img" aria-label="A square made of small squares, ${n} in each row"><path d="${d}" stroke="${INKX}" stroke-width="1.7" fill="none"/></svg>`; };
  const cuG = n => { const s = 27, q = 12, S = n * s, Q = n * q, W = S + Q + 4, X = (x, z) => 2 + x * s + z * q, Y = (y, z) => 2 + Q + y * s - z * q; let d = ""; for(let k = 0; k <= n; k++){ d += `M${X(0, 0)} ${Y(k, 0)}H${X(n, 0)}M${X(k, 0)} ${Y(0, 0)}V${Y(n, 0)}M${X(0, k)} ${Y(0, k)}H${X(n, k)}M${X(k, 0)} ${Y(0, 0)}L${X(k, n)} ${Y(0, n)}M${X(n, k)} ${Y(0, k)}V${Y(n, k)}M${X(n, 0)} ${Y(k, 0)}L${X(n, n)} ${Y(k, n)}`; } return `<svg class="pcPic fqP inkI" viewBox="0 0 ${W} ${W}" role="img" aria-label="A cube made of small cubes, ${n} along each edge"><rect x="2" y="${2 + Q}" width="${S}" height="${S}" fill="#fff"/><path d="M2 ${2 + Q}L${2 + Q} 2H${W - 2}L${W - 2 - Q} ${2 + Q}Z" fill="${GRX}"/><path d="M${W - 2 - Q} ${2 + Q}L${W - 2} 2V${2 + S}L${W - 2 - Q} ${W - 2}Z" fill="#cbd5e1"/><path d="${d}" stroke="${INKX}" stroke-width="1.6" fill="none" stroke-linejoin="round"/></svg>`; };
  function wSqCu(level, i, o, used){
    const li = li_(level), sec = i % 2;
    if(li < 2){ const n = uq(used, () => sec ? rnd(2, li ? 5 : 4) : rnd(3, li ? 9 : 7), z => "D" + sec + z), P = () => picS(sec ? cuG(n) : sqG(n), .172, 42); return PRQ((sec ? "cu" : "sq") + n, { cc:"wsSolid", ask:sec ? "How many small cubes are in this cube? Write it as a power first." : "How many small squares are there? Write it as a power first.", fig:P, figKey:P, steps:(L, key) => `<div class="stp ind">${PWX(n, sec ? 3 : 2, key)}<span class="wt">=</span>${key ? GN(pwV(n, sec ? 3 : 2)) : LNF("s")}</div>` + (li ? `<div class="stp ind">${WD0("In words:")}${key ? GN(sayP(n, sec ? 3 : 2)) : LNF("w")}</div>` : ""), why:sec ? `${n} layers of ${n} rows of ${n}.` : `${n} rows of ${n}.` }); }
    if(li === 2){ const z = uq(used, () => { const S = shuffle(upTo(15).map(k => k + 1).filter(k => k > 5)), C = shuffle([3, 4, 5, 6, 10]); return [[S[0], 2], [C[0], 3], [S[1], 2], [C[1], 3]]; }, y => "D" + JSON.stringify(y)); return PRQ("dd" + JSON.stringify(z), { full:true, cc:"wsLong", ask:"Work these out.", steps:(L, key) => PARTS(z.map(([b, n], j) => [j < 2 ? `${sayP(b, n)} =` : `${pwQ(b, n)} =`, nS(pwV(b, n)), "m"]), key), why:"" }); }
    const z = uq(used, () => { const a = rnd(11, 19), c = rnd(4, 9), lo = a * a - rnd(4, 2 * a - 4), hi = a * a + rnd(4, 2 * a - 2), L = c ** 3 - rnd(5, 40), H = c ** 3 + rnd(5, 50); return { a, c, lo, hi, L, H }; }, y => "D" + y.a + y.c), one = (x, y, p) => upTo(60).filter(k => k ** p > x && k ** p < y).length === 1; if(!one(z.lo, z.hi, 2) || !one(z.L, z.H, 3)) return wSqCu(level, i, o, used);
    return PRQ("db" + JSON.stringify(z), { full:true, cc:"wsLong", ask:"Find each number.", steps:(L, key) => PARTS([[`The square number between ${z.lo} and ${z.hi}`, `${z.a * z.a} = ${pwQ(z.a, 2)}`, "m"], [`The cube number between ${z.L} and ${z.H}`, `${z.c ** 3} = ${pwQ(z.c, 3)}`, "m"]], key, true), why:"" });
  }
  /* ---------- E: powers of 10 ---------- */
  function wTenX(level, i, o, used){
    const li = li_(level), wd = n => TENW[n] || "", a = (h, on) => on ? h : { a:h };
    if(li < 2 && i % 2 === 0){ const R = uq(used, () => { const N = shuffle([2, 3, 4, 5, 6]).slice(0, 4), G = shuffle(["p", "f", "v", "w"]); return N.map((n, j) => [n, li ? G[j] : ["p", "p", "v", "f"][j]]).filter(z => z[1] !== "f" || z[0] < 6); }, z => "E" + JSON.stringify(z)); return PRQ("tn" + JSON.stringify(R), { full:true, cc:"wsWide", ask:"Fill in the table.", steps:(L, key) => TX(["Power", "Written in full", "Number", "In words"], R.map(([n, g]) => [a(pwQ(10, n), g === "p"), a(XF(10, n), g === "f"), a(nS(pwV(10, n)), g === "v"), a(wd(n), g === "w")]), key, "ten"), why:"The index is the number of zeros after the 1." }); }
    const Z = uq(used, () => { const D = shuffle([2, 3, 4, 5, 6, 7, 8, 9]), N = shuffle(li < 2 ? [2, 3, 4, 5] : [3, 4, 5, 6]); return li === 3 ? [[25, N[0], 0], [12, N[1], 1], [D[0], N[2], 1], [D[1] * 10 + D[2], N[3] - 1, 0]] : [[D[0], N[0], 0], [D[1], N[1], 0], [D[2], N[2], li > 1 ? 1 : 0], [D[3], N[3], li > 1 ? 1 : 0]]; }, z => "E" + JSON.stringify(z));
    return PRQ("ta" + JSON.stringify(Z), { full:li > 1, cc:li > 1 ? "wsLong" : "", ask:li > 1 ? "Write the number, or the missing index." : "Write each one as a number.", steps:(L, key) => `<div class="fGrid ind">${Z.map(([d, n, r], j) => `<div class="fPart"><span class="dL">${"abcd"[j]}</span><span class="fQ">${r ? `${nS(d * pwV(10, n))} = ${d} ×` : Hq(`${d} × 10^${n}`) + " ="}</span>${r ? IXX(10, n, key) : key ? `<span class="dA">${nS(d * pwV(10, n))}</span>` : '<span class="ln sh m"></span>'}</div>`).join("")}</div>`, why:"The index belongs only to the 10." });
  }
  /* ---------- F: what comes first? ---------- */
  function wOrdX(level, i, o, used){
    const li = li_(level); if(li === 3 && i % 3 === 2) return rq(used, [paperX(pwBr)], level, "F"); let last = null; const q = rq(used, [paperX(l => (last = pwOrd(l)))], level, "F"), s = last && last.steps[0]; if(!q) return q; const P = [...String(last.q).matchAll(/<span class="pB">(\d+)<\/span><sup class="pI">(\d+)<\/sup>/g)].map(m => [+m[1], +m[2]]).filter((z, j, L) => L.findIndex(y => y.join() === z.join()) === j), br = /\(/.test(plainT(last.q));
    q.steps = (L, key) => (L === 0 && !br ? P.map(([b, n]) => row(WD0("The power first:"), `<span class="nwf">${pwQ(b, n)} = ${key ? GN(pwV(b, n)) : LNF("xs")}</span>`)).join("") + (key ? "" : wls(1)) : key ? "" : wls(L <= 1 ? 2 : 3)) + ANS("Answer:", nS(s.fields[0].ans), key); return q;
  }
  /* ---------- G: compare · H: missing numbers ---------- */
  /* the cards to put in order stand before the lines for working */
  const ordX = f => (...a) => { const q = f(...a), g = q && q.steps; if(g) q.steps = (L, key) => g(L, key).replace(/^(<div class="say ind">(?:<div class="wl"><\/div>)+<\/div>)(<div class="rBank ind">.*?<\/div>)/, "$2$1"); return q; };
  const wCmpX = ordX(oneX({ sweet:[pwCmp, asR(pwMany, "mild")], mild:[pwCmp, pwMany], medium:[pwOrder, pwMany, asR(pwCmp, "mild")], spicy:[pwOrder, asR(pwMany, "medium")] }, "G"));
  function wMissX(level, i, o, used){
    const li = li_(level);     if(i % 2){ return rq(used, [paperX(pwNext)], level, "H"); }
    const Z = uq(used, () => { const S = shuffle(PWX_[li].concat(li > 2 ? PWX_[2] : [])).filter(z => pwV(...z) < 2000 && ![[2, 4], [4, 2]].some(y => y.join() === z.join())), k = [0, 1, 0, 1]; return S.slice(0, 4).map((z, j) => [z[0], z[1], k[j]]); }, z => "H" + JSON.stringify(z));
    return PRQ("ms" + JSON.stringify(Z), { ask:"Write each missing number.", steps:(L, key) => `<div class="fGrid ind">${Z.map(([b, n, w], j) => `<div class="fPart"><span class="dL">${"abcd"[j]}</span>${key ? GN(pwQ(b, n)) : w ? `<span class="pwX"><span class="bx n1"></span><span class="pwU">${n}</span></span>` : IXX(b, n)}<span class="fQ">= ${nS(pwV(b, n))}</span></div>`).join("")}</div>`, why:"" });
  }

  /* ---------- I: which numbers go in? ---------- */
  const dvs = [[2, 5, 10], [2, 3, 4, 5, 10], [2, 3, 4, 5, 6, 10], [2, 3, 4, 5, 6, 10]];
  function wDivX(level, i, o, used){
    const li = li_(level), D = dvs[li], N = uq(used, () => { const L = []; let t = 0; const one = () => li === 0 ? pick([rnd(12, 98) * 10, rnd(21, 98) * 5, rnd(101, 989), rnd(51, 480) * 2]) : li === 1 ? rnd(102, 996) : li === 2 ? rnd(1002, 9990) : rnd(10002, 99990), n = li ? 5 : 4; while(L.length < n && t++ < 400){ const v = one(), k = D.filter(d => v % d === 0).length; if(!L.includes(v) && (L.length < n - 1 ? k > 0 : true) && (li === 0 || k < D.length)) L.push(v); } return L.length === n && D.every(d => L.some(v => v % d === 0) && L.some(v => v % d)) ? L : null; }, z => "I" + z);
    return PRQ("dv" + N, { full:true, cc:"wsWide", ask:`Tick every number that goes in exactly. Use the tests${li < 2 ? "" : ", and don’t divide"}.`, steps:(L, key) => TX([""].concat(D.map(String)), N.map(v => [nS(v)].concat(D.map(d => ({ a:v % d ? "–" : "✓" })))), key, "div") + (li > 1 ? `<div class="stp ind">${WD0(li > 2 ? `Write a ${"five"}-digit number that all six go into:` : "Write a number that all six go into:")}${key ? GN(li > 2 ? "one way: 12 000" : "one way: 60") : LNF("s")}</div>` : ""), why:li > 1 ? "All six go in when 3, 4 and 5 do: any number in the 60 times table." : "" });
  }
  /* ---------- J: how do you know? ---------- */
  const wWhyX = oneX({ sweet:[pfWhy], mild:[pfWhy, asR(pfGap, "medium")], medium:[pfGap, asR(pfWhy, "mild")], spicy:[pfGap] }, "J");
  /* ---------- K: prime, or two numbers multiplied? ---------- */
  function wPrimeX(level, i, o, used){
    const li = li_(level), pr = upTo(180).filter(isPr), pool = li === 0 ? [2, 29, 9, 15, 21, 25, 27, 14] : li === 1 ? [49, 33, 35, 39, 45, 26, 51] : li === 2 ? [51, 57, 87, 91, 77, 69, 63, 93, 81] : [119, 133, 143, 111, 117, 123, 129, 141, 159, 161, 169, 153], PL = pr.filter(p => li === 0 ? p < 30 : li === 1 ? p > 10 && p < 50 : li === 2 ? p > 40 && p < 100 : p > 100 && p < 170);
    const S = uq(used, () => { const fresh = (L, n) => { const N = shuffle(L), A = N.filter(v => !used.has("Kn" + v)); return A.concat(N.filter(v => !A.includes(v))).slice(0, n); }; return shuffle(fresh(PL, 3).concat(fresh(pool.filter(v => !isPr(v)), 3))); }, z => "K" + z.slice().sort((a, b) => a - b)), _ = S.forEach(v => used.add("Kn" + v)), f = v => isPr(v) ? "prime" : ((p => `${p[0]} × ${p[1]}`)(prsQ(v)[0]));
    return PRQ("pr" + S, { full:li > 1, cc:li > 1 ? "wsLong" : "", ask:"Which are prime? Write “prime”, or write the number as two smaller numbers multiplied.", steps:(L, key) => PARTS(S.map(v => [String(v), f(v), "m"]), key), why:S.some(v => !isPr(v) && prsQ(v).length > 1) ? "There can be other ways to break up a number that isn’t prime." : "" });
  }

  /* ---------- L: factor trees ---------- */
  function treeP(T, o){
    o = o || {}; const L = trLay(T), cw = 66, rh = 62, r = 25, W = Math.max(L.n * cw, 130), H = L.h * rh + 2 * r + 6, P = z => [z._x * cw + (W - L.n * cw) / 2, z._d * rh + r + 3];
    return `<svg class="pcPic fqP inkI" viewBox="0 0 ${f1n(W)} ${H}" role="img" aria-label="A factor tree for ${T.v}${o.q ? ", with some of the numbers missing" : ""}">${L.E.map(([a, b]) => { const p = P(a), q = P(b); return `<path d="M${f1n(p[0])} ${f1n(p[1])}L${f1n(q[0])} ${f1n(q[1])}" stroke="#64748b" stroke-width="2"/>`; }).join("")}${L.N.map(({ t }) => { const [x, y] = P(t), hid = o.q && o.q.includes(t.id), end = !t.c, f = String(t.v).length > 3 ? 17 : 21; return `<ellipse cx="${f1n(x)}" cy="${f1n(y)}" rx="${r}" ry="${r}" fill="#fff" stroke="${INKX}" stroke-width="${end ? 2.8 : 1.6}"/>${hid && !o.key ? "" : `<text x="${f1n(x)}" y="${f1n(y + f * .34)}" font-size="${f}" text-anchor="middle" fill="${hid || o.all && t.id !== "r" ? KOK : INKX}">${t.v}</text>`}`; }).join("")}</svg>`;
  }
  const TRX = [[12, 18, 20, 24, 28, 30, 36, 40, 42, 45, 50, 54, 60, 63, 66, 70], [48, 56, 72, 75, 80, 84, 90, 96, 98, 100, 108, 120, 126, 132, 140, 150], [144, 162, 168, 176, 180, 196, 200, 216, 225, 240, 252, 264, 270, 280, 294, 300], [324, 360, 392, 396, 420, 432, 450, 500, 504, 540, 588, 600, 630, 675, 720, 756, 792, 900]];
  function wTreeX(level, i, o, used){
    const li = li_(level), N = uq(used, () => pick(TRX[li]), z => "L" + z), pr = prsQ(N), p = pick(pr.slice(-2)), T = trAll(p.every(isPr) ? TRN(N) : { v:N, id:"r", c:[TRN(p[0], "r0"), TRN(p[1], "r1")] }), all = []; (function go(t){ if(t.id !== "r") all.push(t); if(t.c) t.c.forEach(go); })(T);
    /* Sweet: the first number of each pair is there. Mild: only the first split is there. */
    const hid = li === 0 ? all.filter(t => t.id.endsWith("1")).map(t => t.id) : all.filter(t => t.id.length > 2).map(t => t.id), q = hid.length ? hid : all.map(t => t.id), E = xpo(N), fr = L => L <= 1;
    const box = `<div class="drawBox sb ind" style="height:calc(${li > 2 ? 52 : 44}mm * var(--fs))"></div>`;
    return PRQ("tr" + N, { cc:"wsTree", ask:li < 2 ? `Finish the factor tree for ${nS(N)}. Then write ${nS(N)} in index form.` : `Draw a factor tree for ${nS(N)}. Then write ${nS(N)} in index form.`, fig:L => fr(L) || li < 2 ? picS(treeP(T, { q }), .172, HALFW) : box, figKey:L => fr(L) || li < 2 ? picS(treeP(T, { q, key:true }), .172, HALFW) : picS(treeP(T, { all:true }), .155, 62),
      steps:(L, key) => `<div class="stp ind"><span class="nwf">${nS(N)} = ${key ? GN(IXH(E)) : L === 0 ? E.map(([p]) => IXX(p, 1)).join('<span class="wt">×</span>') : LNF("wm")}</span></div>`, why:li > 1 ? "This is one tree. Every tree ends with the same primes." : "" });
  }
  /* ---------- M: read the prime factors ---------- */
  const wReadX = oneX({ sweet:[pfRead, pfBack], mild:[pfRead, pfBack], medium:[pfRead, asR(pfBack, "mild")], spicy:[pfRead] }, "M");
  /* ---------- N: square numbers and cube numbers ---------- */
  const wSqPf = oneX({ sweet:[pfSq], mild:[pfSq], medium:[pfSq], spicy:[pfSq] }, "N");
  /* ---------- O: spot the mistake · P: make one ---------- */
  const wMisX = oneX({ sweet:[pwMis, pfMis], mild:[pwMis, pfMis], medium:[pwMis, pfMis], spicy:[pwMis, pfMis, pwAsn, pfAsn] }, "O", { full:true });
  function wMakeX(level, i, o, used){
    const li = li_(level), H = (sig, ask, h, why, n) => PRQ(sig, { full:true, ask, steps:(L, key) => (key ? "" : wls(n || 1)) + ANS("Answer:", h, key), why });
    const F = [() => { const [a, b] = uq(used, () => pick([[5, 2], [3, 2], [2, 5], [2, 3], [3, 5], [4, 5]]), z => "P1" + z), v = upTo(990).find(k => k > 100 && k % a === 0 && k % b); return H("mk" + a + b, `Write a three-digit number that ${a} goes into, but ${b} doesn’t.`, `one way: ${v}`, `Check: ${a} goes into ${v}, and ${b} doesn’t.`); },
      () => { const v = uq(used, () => pick([16, 64, 81, 256, 625, 729]), z => "P2" + z), W = upTo(30).flatMap(b => upTo(11).filter(n => n > 1 && b > 1 && pwV(b, n) === v).map(n => [b, n])); return H("mv" + v, `Write ${v} as a power in two different ways. Each index must be 2 or more.`, W.map(z => pwQ(...z)).join(" and "), `Each one is worth ${v}.`); },
      () => { const [a, b] = uq(used, () => pick([[2, 3], [2, 5], [3, 5], [2, 7]]), z => "P3" + z), v = a * a * b, w = a * b * b; return H("mp" + a + b, `Write two different numbers whose only prime factors are ${a} and ${b}. Write each one in index form as well.`, `one way: ${v} = ${IXH(v)} and ${w} = ${IXH(w)}`, "", 2); }];
    if(li < 2) return F[i % 3](); return i % 2 ? F[i % 4 === 1 ? 2 : 1]() : rq(used, [paperX(pfMake), paperX(asR(pfMake, "medium"))], level, "P", { full:true, n:2 });
  }
  /* ---------- Q: fluency ---------- */
  function wFluX(level, i, o, used){
    const li = li_(level), S = uq(used, () => shuffle(li < 2 ? PWX_[li] : PWX_[1].concat(PWX_[2])).slice(0, 8), z => "Q" + JSON.stringify(z)); return PRQ("fl" + JSON.stringify(S), { full:true, cc:"wsFlu", ask:"Work these out.", steps:(L, key) => PARTS(S.map(([b, n]) => [`${pwQ(b, n)} =`, nS(pwV(b, n)), "m"]), key), why:"" });
  }
  /* ---------- R: cards to cut out and match ---------- */
  function wCardsX(level, i, o, used){
    const S = shuffle([[2, 3], [3, 2], [2, 5], [5, 2]]), ord = () => shuffle([0, 1, 2, 3]), B = ord(), C = ord(), D = ord(), card1 = (n, h, c) => `<span class="cuC cdS pxC ${c || ""}"><b class="cdN">${n}</b>${h}</span>`, big = h => `<span class="cdE">${h}</span>`;
    const pic = ([b, n]) => { const v = pwV(b, n), per = b === 2 ? n === 3 ? 4 : 8 : b, rows = v / per, s = 17; let h = ""; upTo(rows).forEach(y => upTo(per).forEach(x => { h += `<ellipse cx="${10 + x * s}" cy="${10 + y * s}" rx="6.4" ry="6.4" fill="#fff" stroke="${INKX}" stroke-width="1.7"/>`; })); return picS(`<svg class="pcPic fqP inkI" viewBox="0 0 ${per * s + 4} ${rows * s + 4}" role="img" aria-label="${v} dots">${h}</svg>`, .172, 30); };
    const G = `<div class="cuG cdG">${[0, 1, 2, 3].map(r => card1(r + 1, big(pwQ(...S[r]))) + card1("ABCD"[r], big(XF(...S[B[r]]))) + card1("PQRS"[r], big(nS(pwV(...S[C[r]])))) + card1("WXYZ"[r], pic(S[D[r]]))).join("")}</div>`;
    return PRQ("cards" + S.join() + B + C + D, { full:true, cc:"wsCut", ask:"Cut out the cards and shuffle them. Match each power with how it is written in full, what it is worth and its dots. Two pairs of powers use the same two numbers. Why aren’t they worth the same?", fig:() => G, figKey:() => "", steps:(L, key) => key ? S.map((z, r) => row(gK(`${r + 1}: ${"ABCD"[B.indexOf(r)]}, ${"PQRS"[C.indexOf(r)]}, ${"WXYZ"[D.indexOf(r)]}`), WD0(`${pwQ(...z)} = ${nS(pwV(...z))}`))).join("") : `<div class="stp ind">${WD0("They aren’t worth the same because")}</div>` + wls(1), why:"The base is the number that is multiplied, and the index counts how many of them there are. Swap them and you multiply different numbers." });
  }

  /* ---------- the page ---------- */
  const TYPES = [
    T_("A", "#1d4ed8", "#eff6ff", 1, "What does an index say?", "A table: base, index, written in full, in words.", "4³ is 4 × 4 × 4: “4 cubed”", "What is multiplied, and how many of them?", SAFE(wSayX), { max:6 }),
    T_("B", "#6d28d9", "#faf5ff", 2, "Write it as a power", "Four products to write in index notation.", "5 × 5 × 5 = 5³", "Count the numbers, not the × signs.", SAFE(wWriteX), { max:12 }),
    T_("C", "#0f766e", "#f0fdfa", 2, "Work it out", "In full, then one step at a time.", "2⁴: 2, 4, 8, 16", "Multiply, again and again.", SAFE(wValX), { max:12 }),
    T_("D", "#b45309", "#fffbeb", 2, "Square numbers and cube numbers", "Squares and cubes to count. Then without the picture.", "4 rows of 4: 4² = 16", "Why do we say “squared” and “cubed”?", SAFE(wSqCu), { max:8 }),
    T_("E", "#be185d", "#fdf2f8", 1, "Powers of 10", "A table, then numbers such as 7 × 10⁴.", "10⁴ = 10 000: four zeros", "What does the index tell you?", SAFE(wTenX), { max:6 }),
    T_("F", "#0369a1", "#f0f9ff", 2, "What comes first?", "Powers with +, −, × and brackets.", "2 × 3² = 2 × 9 = 18", "What does the index belong to?", SAFE(wOrdX), { max:12 }),
    T_("G", "#a16207", "#fefce8", 2, "Larger, smaller or the same?", "Compare powers, put them in order, find the ones that match.", "2⁵ = 32 and 5² = 25", "Work them out if you aren’t sure.", SAFE(wCmpX), { max:8 }),
    T_("H", "#15803d", "#f0fdf4", 2, "Missing numbers", "Find the base or the index, and use one power to find the next.", "2 to what power is 32?", "Multiply until you get there.", SAFE(wMissX), { max:8 }),
    T_("I", "#7c2d12", "#fff7ed", 1, "Which numbers go in?", "A table to tick, with the tests for 2, 3, 4, 5, 6 and 10.", "372: 3 + 7 + 2 = 12, so 3 goes in", "Which digits do you need to look at?", SAFE(wDivX), { max:5 }),
    T_("J", "#7c3aed", "#f5f3ff", 2, "How do you know?", "Choose the reason, or find the missing digit.", "4 goes into 316, because 4 goes into 16", "Say why, without dividing.", SAFE(wWhyX), { max:10 }),
    T_("K", "#4338ca", "#eef2ff", 2, "Prime, or not?", "Six numbers. Break up the ones that aren’t prime.", "51 = 3 × 17, so it isn’t prime", "Try 2, 3, 5, 7 and 11.", SAFE(wPrimeX), { max:6 }),
    T_("L", "#0e7490", "#ecfeff", 2, "Factor trees", "Finish a tree, or draw one. Then write the number in index form.", "60 = 2² × 3 × 5", "Stop when every end is prime.", SAFE(wTreeX), { max:12 }),
    T_("M", "#1e40af", "#eff6ff", 2, "Use the prime factors", "What goes into a number, read from its prime factors.", "60 = 2² × 3 × 5, so 12 goes in", "Are they all there?", SAFE(wReadX), { max:12 }),
    T_("N", "#166534", "#f0fdf4", 2, "Is it a square number?", "Share the prime factors into equal groups.", "2² × 3²: 6 and 6, so 6²", "Can they be shared equally?", SAFE(wSqPf), { max:8 }),
    T_("O", "#b91c1c", "#fef2f2", 1, "Spot the mistake", "Somebody’s reasoning to put right. At Spicy: always, sometimes or never.", "“3⁴ is 12”", "What went wrong?", SAFE(wMisX), { max:10 }),
    T_("P", "#334155", "#f8fafc", 1, "Make one to fit", "Numbers to find, with more than one answer.", "3 goes in, 5 doesn’t", "Start with what it has to have.", SAFE(wMakeX), { max:5 }),
    T_("Q", "#475569", "#f8fafc", 1, "Fluency: powers", "Eight powers to work out.", "3⁴ = 81", "Quick ones.", SAFE(wFluX), { max:8, off:true, tag:"extra", tagCls:"extra" }),
    T_("R", "#334155", "#f8fafc", 1, "Cards to cut out and match", "A page to do: four powers, written in full, worked out and in dots.", "2³ or 3²?", "What is the same? What is different?", SAFE(wCardsX), { max:1, off:true, tag:"scissors", tagCls:"extra" })
  ];
  function example(o){
    OPTS = o; const S = "ABCDEFGHIJKLMNOPQ".split("").filter(onT); if(!S.length) return ""; const pw = S.some(k => "ABCDEFGHQ".includes(k)), pf = S.some(k => "IJKLMN".includes(k)), A = [["Say it", "five 2s, multiplied", "2 is the base, 5 is the index"], ["In full", XF(2, 5), ""], ["Work it out", Hq("2, 4, 8, 16, 32"), "multiply by 2 each time"], ["Answer", Hq("2^5 = 32"), "not 2 × 5, which is 10"]];
    const T = trAll({ v:60, id:"r", c:[TRN(6, "r0"), TRN(10, "r1")] }), B = [["Break it up", Hq("60 = 6 × 10"), "any two numbers will do"], ["Keep going", `${Hq("6 = 2 × 3")}, ${Hq("10 = 2 × 5")}`, "stop when every end is prime"], ["Index form", Hq("60 = 2^2 × 3 × 5"), "two 2s, one 3, one 5"]];
    if(pf && !pw) return exS(picS(treeP(T), .13, 46), "write 60 as a product of its prime factors", B); const E1 = exS("", `work out ${pwQ(2, 5)}`, A); return pf ? `<div class="ex2">${E1}${exS(picS(treeP(T), .13, 46), "write 60 as a product of its prime factors", B)}</div>` : E1;
  }
  startPage({ title:"Powers and Prime Factors", paper:"Powers and Prime Factors", code:() => "Stage 4 · MA4‑IND‑C‑01",
    types:TYPES, levels:LV_(["powers written in full for you, trees with some of the numbers in", "the same frames, with less filled in", "write it in full, and draw the tree yourself", "larger numbers, blank lines, and “explain it”"]), example,
    yourTurn:ytR([["AB", `Write ${pwQ(6, 4)} in three different ways.`], ["C", `A friend says ${pwQ(3, 4)} is 12. What would you draw or write to show them?`], ["D", "How many small squares do you add to go from a 5 by 5 square to a 6 by 6 square? Try the next one."], ["E", "Write three things in the world that you would count with a power of 10."], ["F", `Put brackets in ${Hq("2 + 3 × 4^2")} to make it as large as you can.`], ["GH", "Find two different powers that are worth the same."], ["IJ", "Write a four-digit number that 2, 3, 4, 5, 6 and 10 all go into. How did you know?"], ["K", "Is there a prime number that ends in 5? Is there another one?"], ["L", "Draw three different factor trees for 72. What is the same at the end?"], ["MN", `A number is ${Hq("2^3 × 3^2")}. Write everything you can say about it without working it out.`], ["O", "Write a mistake that somebody could make here. What would you say to them?"]], ["Which question made you think the most? Why?", "Write a question like one of these for a friend, and its answer."]),
    api:{ treeP, sqG, cuG } });
