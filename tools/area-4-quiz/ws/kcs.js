  /* =====================================================================
     KITES AND COMPOSITE SHAPES (tools/area-4-quiz/ws/kcs.js): the
     sections and their questions. Kites, rhombuses and trapeziums (A to
     H): half of its box, the same area in a different shape, areas, which
     lengths, which way, one to draw, a missing length. Shapes made of
     shapes (I to S): how did they see it, cuts to draw, the same shape cut
     two ways, a sum to draw the cut for, lengths that aren’t written, join,
     take away, move, jobs, backwards, counted twice. A, G, J, K, L, S and U
     are on centimetre squares at their TRUE SIZE. Any cut that works is
     right: the key shows one way.
     ===================================================================== */
  const { CS:HDCS } = HDE, cmL = v => NLab(v);
  const GN = 7, GM = 6, AK = v => `${nLen(v)}\u00a0cm²`, K0 = (n, m, inner) => () => TS(gridC(n, m, inner)), Lk = (p, q, o) => Object.assign({ p, q, c:KOK, w:4 }, o || {}), SHAPE = (P, f) => ({ pts:P, w:4, f:f || "rgba(17,24,39,.09)" }), CUTK = c => Lk(c[0], c[1], { d:"9 7", w:5 });
  /* pieces, their sum, and what they come to */
  const pcs = (P, C) => cutAll(P, C).map(p => fmP(p)), sumK = F => plusQ(F.map(exU)), eqK = F => `${sumK(F)} <wbr>${SUM_(`= ${nLen(arT(F))}`)}`, TWOL = (a, va, b, vb, key) => ANU(a, va, "cm²", key) + ANU(b, vb, "cm²", key);

  /* ---------- A: half of its box ---------- */
  const KTA = [[[6, 4, 2], [4, 6, 4], [6, 5, 3], [4, 5, 3], [6, 6, 4], [4, 4, 1]], [[6, 4, 2], [5, 4, 2], [3, 6, 4], [5, 6, 3], [6, 5, 1], [7, 4, 3], [3, 4, 2], [7, 6, 4]], [[6, 4, 2.5, 20], [5, 6, 4, -25], [7, 4, 2, 65], [4.5, 6, 4, 30], [6, 5, 3.5, -40], [5, 3, 1.5, 15]], [[6, 5, 2, 2], [7, 4, 1, 3], [6, 6, 4, 2], [5, 6, 1, 4], [7, 5, 3, 2], [6, 4, 1, 1]]];
  function wBoxK(level, i, o, used){
    const li = li_(level), z = uq(used, () => pick(KTA[li]), y => "A" + y);
    if(li === 2){ const [x, y, cy, r] = z, P = KIT(x, y, cy), b = { S:SCM, rot:r, mx:10, my:10, aria:"A kite at its true size" }; return PRQ("ka" + z, { cc:"wsTrue", ask:"Draw both diagonals, and measure them. What is the area of this kite?", fig:() => TS(SHP(P, b)), figKey:() => TS(SHP(P, Object.assign({}, b, { fs:22, dg:[cmL(x), cmL(y)] }))), steps:(L, key) => row(WD0("Diagonals:"), key ? GU(`${cmL(x)} and ${cmL(y)}`) : `<span class="nwf">${LNF("xs")}<span class="wd">and</span>${LNF("xs")}<span class="wd tl">cm</span></span>`) + ANU("Area:", x * y / 2, "cm²", key), why:`Your lengths may be 1\u00a0mm out. The kite is half of the box round its diagonals: ${SUM_(`½ × ${nLen(x)} × ${nLen(y)} = ${nLen(x * y / 2)}`)}.` }); }
    const P = li === 3 ? [[z[3], 0], [z[0], z[2]], [z[3], z[1]], [0, z[2]]] : KIT(z[0], z[1], z[2]), [x, y] = z, bx = [{ pts:bxQ(0, 0, x, y), c:KOK, w:4, d:"9 7" }], rh = li < 2 && near(z[2] * 2, y), nm = rh && x !== y ? "rhombus" : "kite";
    if(li === 3) return PRQ("ka" + z, { cc:"wsTrue", ask:"This isn’t a kite. Draw its diagonals, and the box round it. Is its area still half of the box? How do you know?", fig:K0(GN, GM, [SHAPE(P)]), figKey:K0(GN, GM, [SHAPE(P)].concat(bx, [Lk(P[0], P[2]), Lk(P[1], P[3])])), steps:(L, key) => (key ? "" : wls(2)) + ANU("Area:", x * y / 2, "cm²", key), why:`Yes. Its diagonals meet at a right angle, and they cut the box into four rectangles. The shape has half of each one: ${SUM_(`½ × ${x} × ${y} = ${nLen(x * y / 2)}`)}.` });
    return PRQ("ka" + z, { cc:"wsTrue", ask:`Draw a rectangle round this ${nm}, so that it touches all four corners of the ${nm}. How many squares are in each one?`, fig:K0(GN, GM, [SHAPE(P)]), figKey:K0(GN, GM, [SHAPE(P)].concat(bx)), steps:(L, key) => TWOL("The rectangle:", x * y, `The ${nm}:`, x * y / 2, key) + (li && !key ? `<div class="ind wt0">Why is it half?</div>` + wls(1) : ""), why:`The corners of the rectangle turn in and cover the ${nm}. So the ${nm} is half of it: ${SUM_(`½ × ${x} × ${y} = ${nLen(x * y / 2)}`)}.` });
  }
  /* ---------- B: the same area, a different shape · C: kites and rhombuses · D: trapeziums ---------- */
  const wSameK = oneA({ sweet:[ktRect], mild:[ktRect], medium:[ktShrink, asR(ktRect, "mild")], spicy:[asR(ktShrink, "medium"), asR(ktSame, "medium")] }, "B");
  const wAreaK = oneA({ sweet:[ktBox, ktArea], mild:[ktArea], medium:[ktArea], spicy:[ktCut, ktSquare, ktPast] }, "C"), wTrapK = oneA({ sweet:[ktTurn, ktTrap], mild:[ktTrap, ktMid], medium:[ktTrap, asR(ktMid, "mild")], spicy:[asR(ktTrap, "medium"), ktBed] }, "D");
  /* ---------- E: which lengths? · F: which way? ---------- */
  const wLensK = oneA({ sweet:[ktDiag], mild:[ktPick], medium:[ktPick], spicy:[ktPick] }, "E"), wWayK = oneA({ sweet:[ktSort], mild:[ktSort, ktFor], medium:[asR(ktSort, "mild"), asR(ktFor, "mild")], spicy:[asR(ktFor, "mild"), asR(ktSort, "mild")] }, "F");
  /* ---------- G: draw one with this area ---------- */
  function wDrawK(level, i, o, used){
    const li = li_(level), Z = [
      [["k", 6, "kite", [4, 3, 2]], ["k", 12, "kite", [6, 4, 3]], ["k", 8, "kite", [4, 4, 3]], ["k", 10, "kite", [4, 5, 4]], ["k", 15, "kite", [6, 5, 4]]],
      [["k", 8, "rhombus", [4, 4, 2]], ["k", 12, "rhombus", [6, 4, 2]], ["z", 15, "trapezium", [4, 6, 3, 1]], ["z", 12, "trapezium", [2, 6, 3, 1]], ["k", 9, "kite", [6, 3, 1]], ["z", 10, "trapezium", [3, 7, 2, 1]]],
      [["z", 14, "trapezium that has a right angle", [3, 4, 4, 0]], ["z", 16, "trapezium that has a right angle", [3, 5, 4, 0]], ["z", 15, "trapezium that has a right angle", [4, 6, 3, 0]], ["k", 10.5, "kite", [7, 3, 1]], ["k", 7.5, "kite", [5, 3, 1]]],
      [["2", 12, "kite and a trapezium", [6, 4, 3], [3, 5, 3]], ["2", 9, "kite and a trapezium", [6, 3, 2], [2, 4, 3]], ["2", 8, "kite and a trapezium", [4, 4, 3], [3, 5, 2]], ["2", 6, "kite and a trapezium", [4, 3, 2], [2, 4, 2]]]][li];
    const [t, A, nm, v, w] = uq(used, () => pick(Z), z => "G" + z[1] + z[2]), n = li === 3 ? 15 : GN, sol = t === "k" ? [KG(KIT(...v))] : t === "z" ? [KG(TRZ(...v))] : [KG(KIT(...v)), KG(TRZ(...w, 1).map(p => [p[0] + 8, p[1]]))];
    return PRQ("gd" + A + nm, { full:li === 3, cc:"wsTrue" + (li === 3 ? " wsWide" : ""), ask:`Draw a ${nm}${li === 3 ? " that each have" : / that has /.test(nm) ? " and" : " with"} an area of ${AK(A)}.${li === 0 ? " Think about its box first." : ""}`, fig:K0(n, GM), figKey:K0(n, GM, sol), steps:() => NIL, why:t === "k" ? `One way is shown: ${SUM_(`½ × ${v[0]} × ${v[1]} = ${nLen(A)}`)}. Any ${nm} is right if its two diagonals multiply to ${nLen(2 * A)}.` : t === "z" ? `One way is shown: ${SUM_(`½ × (${v[0]} + ${v[1]}) × ${v[2]} = ${nLen(A)}`)}. Its middle width × its height has to be ${nLen(A)}.` : `One way is shown: ${SUM_(`½ × ${v[0]} × ${v[1]}`)} and ${SUM_(`½ × (${w[0]} + ${w[1]}) × ${w[2]}`)} are both ${nLen(A)}.` });
  }
  /* ---------- H: a length is missing ---------- */
  const wMissK = oneA({ sweet:[asR(ktMissD, "medium")], mild:[asR(ktMissD, "medium"), asR(ktTop, "medium")], medium:[ktMissD, ktTop, ktSame, ktBoth], spicy:[ktMissD, ktTop, ktBoth] }, "H");

  /* ---------- I: how did they see it? ---------- */
  const wSeeK = oneA({ sweet:[csSum, csName, csWork], mild:[asR(csSum, "mild"), asR(csWork, "mild"), csName], medium:[asR(csWork, "mild"), asR(csSum, "mild")], spicy:[csSums, asR(csWork, "mild")] }, "I", it => it.key === "work" ? { full:true } : it.key === "sums" ? { full:true, steps:(L, key) => `<div class="ptAns ind ring rgR"><span class="rgC">${it.steps[0].L.map(z => `<span class="cw${key && z.ok ? " hitC" : ""}">${z.h}</span>`).join("")}</span></div>` } : {});
  /* ---------- shapes that fit on the squares, and cuts that work ---------- */
  const SQK = [
    [ // rectangles only
      [[[0, 0], [6, 0], [6, 2], [3, 2], [3, 5], [0, 5]], [[[0, 2], [3, 2]]], [[[3, 0], [3, 2]]]], [[[0, 0], [7, 0], [7, 3], [5, 3], [5, 6], [0, 6]], [[[0, 3], [5, 3]]], [[[5, 0], [5, 3]]]], [[[2, 0], [4, 0], [4, 4], [6, 4], [6, 6], [0, 6], [0, 4], [2, 4]], [[[2, 4], [4, 4]]], [[[2, 4], [2, 6]], [[4, 4], [4, 6]]]], [[[0, 0], [6, 0], [6, 5], [4, 5], [4, 2], [2, 2], [2, 5], [0, 5]], [[[2, 0], [2, 2]], [[4, 0], [4, 2]]], [[[0, 2], [2, 2]], [[4, 2], [6, 2]]]], [[[0, 0], [7, 0], [7, 2], [5, 2], [5, 4], [2, 4], [2, 2], [0, 2]], [[[2, 2], [5, 2]]], [[[2, 0], [2, 2]], [[5, 0], [5, 2]]]], [[[0, 0], [5, 0], [5, 6], [3, 6], [3, 4], [0, 4]], [[[3, 4], [5, 4]]], [[[3, 0], [3, 4]]]]],
    [ // a triangle, a trapezium or a parallelogram as well
      [[[0, 0], [6, 0], [6, 3], [3, 6], [0, 3]], [[[0, 3], [6, 3]]], [[[3, 0], [3, 6]]]], [[[0, 0], [4, 0], [7, 2], [4, 4], [0, 4]], [[[4, 0], [4, 4]]], [[[0, 2], [7, 2]]]], [[[0, 0], [6, 0], [6, 3], [4, 6], [0, 6]], [[[0, 3], [6, 3]]], [[[4, 0], [4, 6]]]], [[[1, 0], [5, 0], [6, 3], [6, 5], [0, 5], [0, 3]], [[[0, 3], [6, 3]]], [[[1, 0], [1, 5]], [[5, 0], [5, 5]]]], [[[0, 0], [5, 0], [7, 3], [7, 6], [2, 6], [2, 3]], [[[2, 3], [7, 3]]], [[[2, 0], [2, 3]], [[5, 0], [5, 6]]]], [[[0, 0], [7, 0], [5, 3], [5, 5], [2, 5], [2, 3]], [[[2, 3], [5, 3]]], [[[2, 0], [2, 3]], [[5, 0], [5, 3]]]]],
    [ // it takes some thinking
      [[[0, 3], [3, 0], [7, 3], [7, 6], [3, 6]], [[[3, 0], [3, 6]]], [[[0, 3], [7, 3]]]], [[[0, 2], [2, 0], [5, 0], [7, 2], [5, 6], [2, 6]], [[[0, 2], [7, 2]]], [[[2, 0], [2, 6]], [[5, 0], [5, 6]]]], [[[0, 0], [4, 1], [7, 0], [7, 5], [0, 5]], [[[4, 1], [4, 5]]], null], [[[0, 1], [4, 0], [4, 2], [7, 2], [4, 6], [0, 5]], [[[4, 2], [4, 6]]], null], [[[0, 0], [5, 0], [7, 4], [5, 6], [0, 4]], [[[0, 4], [7, 4]]], [[[5, 0], [5, 6]]]], [[[3, 0], [6, 3], [6, 6], [0, 6], [0, 3]], [[[0, 3], [6, 3]]], [[[3, 0], [3, 6]]]]],
    [ // no side is level or straight up
      [[[0, 2], [4, 0], [7, 2], [3, 6]], [[[0, 2], [7, 2]]], null], [[[1, 0], [6, 2], [1, 6], [0, 3]], [[[1, 0], [1, 6]]], null], [[[2, 0], [7, 3], [4, 6], [0, 3]], [[[0, 3], [7, 3]]], null], [[[3, 0], [7, 1], [3, 5], [0, 4]], [[[3, 0], [3, 5]]], null], [[[0, 1], [5, 0], [7, 5], [5, 6]], [[[5, 0], [5, 6]]], null], [[[1, 0], [6, 4], [3, 6], [0, 4]], [[[0, 4], [6, 4]]], null]]];
  /* one of these, turned over one of four ways. A shape comes back in another section only when there are no new ones left */
  function shpU(used, T, k, f){
    const z = (() => { for(let t = 0; t < 600; t++){ const q = pick(T), s = JSON.stringify(q[0]); if(used.has(k + s) || t < 400 && used.has("SQ" + s)) continue; used.add(k + s); used.add("SQ" + s); return q; } throw OUTQ; })(), b = bbP(z[0]), fx = half(), fy = half(), m = p => [fx ? b[2] - p[0] : p[0], fy ? b[3] - p[1] : p[1]], P = z[0].map(m); if(f) f(m);
    return [fx !== fy ? P.reverse() : P].concat(z.slice(1).map(C => C && C.map(c => c.map(m))));
  }
  /* ---------- J: draw your cuts ---------- */
  function wCutK(level, i, o, used){
    const li = li_(level), [P, C] = shpU(used, SQK[li], "J"), F = pcs(P, C);
    return PRQ("ct" + JSON.stringify(P), { cc:"wsTrue", ask:["Cut this shape into rectangles. Draw your cuts with a ruler. Then write a sum for its area.", "Cut this shape into pieces that you know a formula for. Draw your cuts, and write a sum.", "Draw cuts until you know a formula for <b>every</b> piece. Then find the area.", "None of the sides of this shape is level or straight up. Draw <b>one</b> cut that makes two triangles you can measure."][li], fig:K0(GN, GM, [SHAPE(P)]), figKey:K0(GN, GM, [SHAPE(P)].concat(C.map(CUTK))),
      steps:(L, key) => key ? ANS("One way:", eqK(F), key) : (li < 2 ? `<div class="ind wt0">My sum:</div>` : "") + wls(1) + ANU("Area:", 0, "cm²", key), why:`Any cut that works is right, and the area is always ${AK(arT(F))}.` });
  }
  /* ---------- K: cut it two ways ---------- */
  function wTwoK(level, i, o, used){
    const li = li_(level), T = li < 2 ? SQK[li] : li === 2 ? SQK[2].filter(z => z[2]) : SQK[0].concat(SQK[1].slice(2, 4)), [P, C, D] = shpU(used, T, "K"), F = pcs(P, C), G = D && pcs(P, D), away = li === 3, b = bbP(P), X = r6(b[2] - b[0]), Y = r6(b[3] - b[1]), A = arT(F);
    const two = (a, c) => `<div class="twoG">${[a, c].map((z, j) => `<span>${TS(gridC(GN, GM, z))}<i>${j ? "Another way" : "One way"}</i></span>`).join("")}</div>`, bx = { pts:bxQ(b[0], b[1], X, Y), c:KOK, w:4, d:"9 7" };
    return PRQ("k2" + JSON.stringify(P), { full:true, cc:"wsWide wsTwo", ask:away ? "Find the area in two ways. In the first picture, cut the shape and join the pieces. In the second one, draw the box round it and take away what is missing." : "Here is the same shape twice. Cut it in two different ways. Write a sum for each one.", fig:() => two([SHAPE(P)], [SHAPE(P)]), figKey:() => two([SHAPE(P)].concat(C.map(CUTK)), [SHAPE(P)].concat(away ? [bx] : D.map(CUTK))),
      steps:(L, key) => PLK("One way:", eqK(F), key) + PLK(away ? "Taking away:" : "Another way:", (away ? `${SUM_(`${X} × ${Y}`)} <wbr>${SUM_(`− ${nLen(r6(X * Y - A))}`)} <wbr>${SUM_(`= ${nLen(A)}`)}` : eqK(G)), key) + (away || key ? "" : `<div class="ind wt0">What do you notice about the two areas? Why does that have to happen?</div>` + wls(1)), why:away ? `The box is ${SUM_(`${X} × ${Y} = ${nLen(X * Y)}`)}, and ${AK(X * Y - A)} of it is missing. Both ways have to give ${AK(A)}.` : `Both are ${AK(A)}. It is one shape, so it has one area, however you cut it.` });
  }
  /* ---------- L: here is the sum. Draw the cut ---------- */
  const AWK = [[[[0, 0], [7, 0], [7, 3], [4, 3], [4, 5], [0, 5]], "7 × 5 − 3 × 2", [4, 3, 3, 2]], [[[0, 0], [6, 0], [6, 6], [4, 6], [4, 3], [2, 3], [2, 6], [0, 6]], "6 × 6 − 2 × 3", [2, 3, 2, 3]], [[[0, 0], [7, 0], [7, 4], [5, 4], [5, 6], [0, 6]], "7 × 6 − 2 × 2", [5, 4, 2, 2]], [[[1, 0], [7, 0], [7, 5], [1, 5], [1, 3], [3, 3], [3, 2], [1, 2]], "6 × 5 − 2 × 1", [1, 2, 2, 1]], [[[0, 2], [2, 2], [2, 0], [6, 0], [6, 6], [0, 6]], "6 × 6 − 2 × 2", [0, 0, 2, 2]]];
  function wSumK(level, i, o, used){
    const li = li_(level); if(li === 3 && i % 2 === 0){ const [P, s, w] = uq(used, () => pick(AWK), z => "L" + z[1]), W = bxQ(...w); return PRQ("lw" + s, { cc:"wsTrue", ask:`Someone works out the area of this shape with ${SUM_(s)}. Draw what they saw.`, fig:K0(GN, GM, [SHAPE(P)]), figKey:K0(GN, GM, [SHAPE(P), { pts:W, c:KOK, w:4, d:"9 7", f:"rgba(21,128,61,.12)" }]), steps:() => NIL, why:`They saw a box, ${SUM_(s.split(" − ")[0])}, with a piece missing: ${SUM_(s.split(" − ")[1])}.` }); }
    const T = li === 0 ? SQK[0] : li === 1 ? SQK[1] : SQK[2].concat(SQK[1].slice(3)), z0 = shpU(used, T, "L"), P = z0[0], C = half() && z0[2] ? z0[2] : z0[1], F = pcs(P, C);
    return PRQ("ls" + JSON.stringify([P, C]), { cc:"wsTrue", ask:`Someone works out the area of this shape with ${sumK(F)}. Draw their cut${C.length > 1 ? "s" : ""}.`, fig:K0(GN, GM, [SHAPE(P)]), figKey:K0(GN, GM, [SHAPE(P)].concat(C.map(CUTK))), steps:() => NIL, why:`Each part of the sum is one piece: ${F.map(f => `${aP(f.nm)}, ${SUM_(exU(f))}`).join("; ")}.` });
  }
  /* ---------- M: lengths that aren’t written ---------- */
  const STR = [[3, 4, 2], [4, 3, 2], [3, 5, 3], [5, 2, 2], [4, 5, 3], [3, 6, 4]];   // steps, how long each one is, how high
  function wLenK(level, i, o, used){
    const li = li_(level); if(li < 2) return wLenQ(level, i, o, used);
    if(li === 3 && i % 2 === 0){ const [n, a, b] = uq(used, () => pick(STR), z => "M" + z), W = n * a, H = n * b, P = [[0, 0], [W, 0]]; for(let k = 0; k < n; k++) P.push([W - k * a, (k + 1) * b], [W - (k + 1) * a, (k + 1) * b]); const Q = P.filter((p, k) => !(p[0] === 0 && p[1] === H && k < P.length - 1 && P[k + 1][0] === 0)), A = a * b * n * (n + 1) / 2; return PRQ("st" + [n, a, b], { ask:`These stairs have ${wordN(n)} steps, all the same size. How long and how high is each step? What is the area of the side of the stairs?`, fig:() => picS(PCV(CMP({ it:[{ P:Q, f:"g" }], ln:[{ p:[0, 0], q:[W, 0], w:U1(W * 10, "cm"), n:[0, -1], sw:0 }, { p:[0, 0], q:[0, H], w:U1(H * 10, "cm"), n:[-1, 0], sw:0 }], W:330, H:190, aria:`Stairs with ${n} steps. They are ${W * 10} cm along the bottom and ${H * 10} cm high` })), .172, HALFW), steps:(L, key) => row(WD0("Each step:"), key ? GU(`${U1(a * 10, "cm")} long and ${U1(b * 10, "cm")} high`) : `<span class="nwf">${LNF("xs")}<span class="wd">by</span>${LNF("xs")}<span class="wd tl">cm</span></span>`) + (key ? "" : wls(1)) + ANU("Area:", A * 100, "cm²", key, "m"), why:`${SUM_(`${W * 10} ÷ ${n} = ${a * 10}`)} and ${SUM_(`${H * 10} ÷ ${n} = ${b * 10}`)}. There are ${n * (n + 1) / 2} rectangles that are ${a * 10} by ${b * 10}: ${upTo(n).map(k => k + 1).join(" + ")} in the rows.` }); }
    const b = uq(used, () => pick(ELS), z => "M" + z), [W, H, w, h] = b, Z = csV({ P:EL_(b), lab:[0, 1, 4, 5, 3, 2], T:[] }), z = Object.assign({}, Z, { S:Z.S.slice(0, 4) }), A = W * H - w * h;
    return PRQ("ml" + b, { ask:"Write the two lengths that are missing on the picture. Then find the area.", fig:() => picS(PCV(csPic(z, { H:230, aria:"An L shape. Four of its six lengths are written on it" })), .172, HALFW), figKey:() => picS(PCV(csPic(Z, { H:230, aria:"The same L shape, with all six lengths" })), .172, HALFW), steps:(L, key) => row(WD0("The missing lengths:"), key ? GU(`${cmL(w)} and ${cmL(h)}`) : `<span class="nwf">${LNF("xs")}<span class="wd">and</span>${LNF("xs")}<span class="wd tl">cm</span></span>`) + (key ? "" : wls(1)) + ANU("Area:", A, "cm²", key), why:`Look along the same direction: ${SUM_(`${W} − ${W - w} = ${w}`)} and ${SUM_(`${H} − ${H - h} = ${h}`)}. Then ${SUM_(`${W} × ${H} − ${w} × ${h} = ${A}`)}.` });
  }
  const wLenQ = oneA({ sweet:[csLen], mild:[csLen], medium:[csLen], spicy:[csLen] }, "M");
  /* ---------- N: join the pieces ---------- */
  function csPadP(level){ const k = pick(level === "medium" ? [1, 1, .5] : [1, 2, .5]), un = k === 2 ? "cm" : pick(["cm", "m"]), z = csV(pick(HDCS.c2.concat(level === "medium" ? HDCS.c1 : [])), { k, un }), F = csF(z, z.T[0]), A = arT(F); if(F.some(f => !f.ok)) return null; return NUMQ(hdA(level, "c2", othD("c2"), { cat:"cs-join", key:"pad", sig:"pp" + JSON.stringify(z.P), q:"What is the area of this shape? Draw a cut on it first.", pic:csPic(z, { aria:"A shape with its lengths written on it" }), why:() => `One way is ${sumH(F)} = ${nLen(A)}\u00a0${un}².` }), [AF(A, [], un)]); }
  const wJoinK = oneA({ sweet:[csArea, csFront], mild:[csFront, csLean], medium:[csDec, csPadP], spicy:[csWords, csPadP] }, "N");
  /* ---------- O: take a piece away ---------- */
  function wAwayK(level, i, o, used){
    if(li_(level)) return wAwayQ(level, i, o, used);
    const [P, s, w] = uq(used, () => pick(AWK), z => "O" + z[1]), b = bbP(P), X = b[2] - b[0], Y = b[3] - b[1], c = w[2] * w[3], W = { pts:bxQ(b[0], b[1], X, Y), c:KOK, w:4, d:"9 7" }; return PRQ("ow" + s, { cc:"wsTrue", ask:"Draw the rectangle that this shape was cut from. How many squares were in it, and how many are missing?", fig:K0(GN, GM, [SHAPE(P)]), figKey:K0(GN, GM, [SHAPE(P), W]), steps:(L, key) => TWOL("The rectangle:", X * Y, "The missing piece:", c, key) + ANU("What is left:", X * Y - c, "cm²", key), why:`${SUM_(s)} is ${SUM_(`${X * Y} − ${c} = ${X * Y - c}`)}.` });
  }
  const wAwayQ = oneA({ sweet:[csTake], mild:[csTake, csWall], medium:[csBanner, csWall, csTake], spicy:[csLand, csBanner] }, "O");
  /* ---------- P: move a piece ---------- */
  const wMoveK = oneA({ sweet:[csMove], mild:[csArrow, asR(csMove, "mild"), csUse], medium:[csLawn, csArrow], spicy:[csLawn, csArrow] }, "P");
  /* ---------- Q: jobs ---------- */
  const JBK = [
    ["A garden bed is made of two rectangles, 4\u00a0m by 2\u00a0m and 3\u00a0m by 2\u00a0m. One bag of mulch covers 2\u00a0m². How many bags fill the bed?", "7 bags", `${SUM_("8 + 6 = 14")}\u00a0m², and ${SUM_("14 ÷ 2 = 7")}.`],
    ["An L-shaped mat is cut into a 60\u00a0cm by 50\u00a0cm piece and a 40\u00a0cm by 20\u00a0cm piece. What is the area of the mat?", "3800\u00a0cm²", `${SUM_("3000 + 800 = 3800")}.`],
    ["A kite needs two sticks, 60\u00a0cm and 40\u00a0cm long, for its diagonals. How much paper covers the kite?", "1200\u00a0cm²", `${SUM_("½ × 60 × 40 = 1200")}.`],
    ["A path is a parallelogram, 2\u00a0m along the kerb and 5\u00a0m straight across. Beside it is a square with sides of 2\u00a0m. How much concrete is that altogether, in m²?", "14\u00a0m²", `${SUM_("2 × 5 = 10")} and ${SUM_("2 × 2 = 4")}.`],
    ["The end of a barn is a rectangle, 8\u00a0m by 3\u00a0m, with a triangle on top that is 2\u00a0m high. One tin of paint covers 16\u00a0m². How many tins do you need?", "2 tins", `${SUM_("24 + 8 = 32")}\u00a0m², and ${SUM_("32 ÷ 16 = 2")}.`],
    ["A stage is a trapezium. It is 6\u00a0m along the front, 10\u00a0m along the back and 4\u00a0m deep. How many square metres of carpet cover it?", "32\u00a0m²", `Its middle width is 8\u00a0m, and ${SUM_("8 × 4 = 32")}.`],
    ["A flag is 90\u00a0cm by 60\u00a0cm. A rhombus with diagonals of 30\u00a0cm and 40\u00a0cm is printed on it. How much of the flag isn’t printed?", "4800\u00a0cm²", `${SUM_("5400 − 600 = 4800")}.`],
    ["A noticeboard is 120\u00a0cm by 80\u00a0cm. Two posters, each 40\u00a0cm by 30\u00a0cm, are pinned on it with no overlap. How much of the board can you still see?", "7200\u00a0cm²", `${SUM_("9600 − 2400 = 7200")}.`]];
  const wJobQ_ = oneA({ sweet:[csFront], mild:[csWall], medium:[csPark, csCost], spicy:[csPool, ktBed, csCost] }, "Q");
  function wJobK(level, i, o, used){ const li = li_(level); if(li > 1) return wJobQ_(level, i, o, used); const z = uq(used, () => pick(li ? JBK.slice(2) : JBK.slice(0, 6)), y => "Q" + y[0]); return PRQ("jk" + z[0], { ask:z[0], steps:(L, key) => (key ? "" : `<div class="drawBox sb ind" style="height:calc(20mm * var(--fs))"></div>` + wls(1)) + ANS("Answer:", z[1], key), why:z[2] }); }
  /* ---------- R: work backwards ---------- */
  function wBackK(level, i, o, used){
    const li = li_(level); if(li > 1) return wBackQ(level, i, o, used);
    const z = uq(used, () => { const q = csV(pick(HDCS.c1.filter(y => y.T.some(C => C.length === 1)))), C = pick(q.T.filter(y => y.length === 1)); return { q, C }; }, y => "R" + pcs(y.q.P, y.C).map(f => f.L.join()).join("|")), F = pcs(z.q.P, z.C), A = arT(F), [fa, fb] = F, side = fb.L[0], hid = fb.L[1];
    if(li === 0) return PRQ("rb" + JSON.stringify([z.q.P, z.C]), { ask:`This whole shape has an area of ${AK(A)}. Piece\u00a0A is ${AK(fa.A)}. What is the area of piece\u00a0B?`, fig:() => picS(PCV(csPic(z.q, { cuts:z.C, let_:true, ln:[], H:170, W:300, aria:"A shape cut into two pieces, A and B" })), .172, HALFW), steps:(L, key) => (key ? "" : wls(1)) + ANU("Piece B:", fb.A, "cm²", key), why:`${SUM_(`${A} − ${fa.A} = ${fb.A}`)}.` });
    return PRQ("rb" + JSON.stringify([z.q.P, z.C]), { ask:`This whole shape has an area of ${AK(A)}. Piece\u00a0A is ${AK(fa.A)}. Piece\u00a0B is ${cmL(side)} along one side. How long is its other side?`, fig:() => picS(PCV(csPic(z.q, { cuts:z.C, let_:true, ln:[], H:170, W:300, aria:"A shape cut into two pieces, A and B" })), .172, HALFW), steps:(L, key) => (key ? "" : wls(2)) + ANU("Its other side:", hid, "cm", key), why:`Piece B is ${SUM_(`${A} − ${fa.A} = ${fb.A}`)}\u00a0cm², and ${SUM_(`${fb.A} ÷ ${side} = ${hid}`)}.` });
  }
  const wBackQ = oneA({ sweet:[csBack], mild:[csBack], medium:[csBack], spicy:[csBack, asR(csBack, "medium")] }, "R");
  /* ---------- S: counted twice ---------- */
  const CRS = [[[0, 2, 7, 2], [2, 0, 2, 6]], [[0, 1, 6, 3], [3, 0, 2, 5]], [[0, 3, 7, 1], [4, 0, 2, 6]], [[1, 2, 6, 2], [2, 0, 3, 5]], [[0, 0, 5, 3], [3, 1, 4, 4]], [[0, 1, 4, 5], [2, 0, 5, 3]], [[0, 2, 5, 4], [3, 0, 4, 4]]];
  function wOverK(level, i, o, used){
    const li = li_(level); if(li > 1) return wOverQ(level, i, o, used);
    const [a, b] = uq(used, () => pick(li ? CRS.slice(3) : CRS.slice(0, 5)), z => "S" + z), x0 = Math.max(a[0], b[0]), y0 = Math.max(a[1], b[1]), x1 = Math.min(a[0] + a[2], b[0] + b[2]), y1 = Math.min(a[1] + a[3], b[1] + b[3]), v = (x1 - x0) * (y1 - y0), sa = a[2] * a[3], sb = b[2] * b[3], G = [{ pts:bxQ(...a), w:4, f:"rgba(17,24,39,.08)" }, { pts:bxQ(...b), w:4, f:"rgba(17,24,39,.08)" }];
    return PRQ("ov" + a + b, { cc:"wsTrue", ask:"Two rectangles overlap. How many squares are in each one? How many squares do they cover together?", fig:K0(GN, GM, G), figKey:K0(GN, GM, G.concat([KG(bxQ(x0, y0, x1 - x0, y1 - y0), "rgba(21,128,61,.28)")])), steps:(L, key) => row(WD0("The rectangles:"), key ? GU(`${AK(sa)} and ${AK(sb)}`) : `<span class="nwf">${LNF("xs")}<span class="wd">and</span>${LNF("xs")}<span class="wd tl">cm²</span></span>`) + TWOL("In both of them:", v, "Covered:", sa + sb - v, key), why:`${SUM_(`${sa} + ${sb} = ${sa + sb}`)} counts the overlap twice, so take it away once: ${SUM_(`${sa + sb} − ${v} = ${sa + sb - v}`)}.` });
  }
  const wOverQ = oneA({ sweet:[csTwice], mild:[csTwice], medium:[asR(csTwice, "spicy")], spicy:[csTwice, csQuarter] }, "S");

  /* ---------- T: spot the mistake · U: make one to fit ---------- */
  const wMisK = oneA({ sweet:[ktMis, csMis], mild:[ktMis, csMis], medium:[ktMis, csMis], spicy:[ktMis, csMis, ktAsn, csAsn] }, "T", { full:true });
  const MKG = [[[10, [[0, 0], [4, 0], [4, 2], [2, 2], [2, 3], [0, 3]]], [12, [[0, 0], [4, 0], [4, 2], [2, 2], [2, 4], [0, 4]]], [14, [[0, 0], [5, 0], [5, 2], [2, 2], [2, 4], [0, 4]]], [16, [[0, 0], [5, 0], [5, 2], [3, 2], [3, 4], [0, 4]]], [18, [[0, 0], [6, 0], [6, 2], [3, 2], [3, 4], [0, 4]]]], [[12, [[0, 0], [4, 0], [4, 2], [2, 4], [0, 2]]], [20, [[0, 0], [4, 0], [4, 4], [2, 6], [0, 4]]], [21, [[0, 0], [6, 0], [6, 2], [3, 5], [0, 2]]], [16, [[0, 0], [4, 0], [4, 3], [2, 5], [0, 3]]]]];
  function wMakeK(level, i, o, used){
    const li = li_(level); if(li > 1) return wMakeQ(level, i, o, used);
    const [A, P] = uq(used, () => pick(MKG[li].slice()), z => "U" + z[0]), h = P[2][1], F = pcs(P, li ? [[[0, h], [P[1][0], h]]] : [[[0, h], [P[3][0], h]]]);
    return PRQ("mk" + li + A, { cc:"wsTrue", ask:li ? `Draw a shape made of a rectangle and a triangle, with an area of ${AK(A)}. Show where they join.` : `Draw a shape made of two rectangles, with an area of ${AK(A)}. It can’t be a rectangle itself. Show where they join.`, fig:K0(GN, GM), figKey:K0(GN, GM, [KG(P), CUTK(li ? [[0, h], [P[1][0], h]] : [[0, h], [P[3][0], h]])]), steps:(L, key) => ANS("My sum:", key ? `one way: ${eqK(F)}` : "", key), why:"" });
  }
  const wMakeQ = oneA({ sweet:[csMake], mild:[csMake], medium:[asR(csMake, "spicy"), asR(ktMake, "spicy")], spicy:[ktMake, csMake] }, "U", it => { const s = it.steps[0], k = it.key; return { steps:(L, key) => (key ? "" : wls(2)) + (k === "makek" ? row(WD0("Diagonals:"), key ? GU(`one way: ${cmL(s.solV[0])} and ${cmL(s.solV[1])}`) : `<span class="nwf">${LNF("s")}<span class="wd">and</span>${LNF("s")}</span>`) : k === "make" ? row(WD0("The piece:"), key ? GU(`one way: ${cmL(s.solV[0])} by ${cmL(s.solV[1])}`) : `<span class="nwf">${LNF("s")}<span class="wd">by</span>${LNF("s")}</span>`) : row(WD0("Top and bottom:"), key ? GU(`one way: ${cmL(s.solV[0])} and ${cmL(s.solV[1])}`) : `<span class="nwf">${LNF("s")}<span class="wd">and</span>${LNF("s")}</span>`)), why:XU(s.why()) }; });
  /* ---------- V: fluency ---------- */
  function wFluK(level, i, o, used){
    const li = li_(level), S = uq(used, () => { const L = []; let t = 0; while(L.length < 8 && t++ < 160){ const k = L.length % 2 ? "z" : pick(["kite", "rhombus"]), m = li < 2 ? 1 : .5, a = r6(rnd(2, li < 2 ? 10 : 24) * m), b = r6(rnd(3, li < 2 ? 12 : 30) * m), h = rnd(2, li < 2 ? 6 : 12); if(k === "z" ? a >= b || (li < 2 && (a + b) % 2) || !isInt((a + b) * h) : a === b || li < 2 && a * b % 2 || !isInt(a * b)) continue; if(L.some(y => y[0] === k && y[1] === a && y[2] === b)) continue; L.push([k, a, b, h]); } return L.length === 8 ? L : null; }, z => "V" + JSON.stringify(z));
    return PRQ("fu" + JSON.stringify(S), { full:true, cc:"wsFlu", ask:"What is the area of each shape?", steps:(L, key) => PARTS(S.map(([k, a, b, h]) => k === "z" ? [`Trapezium: ${nLen(a)} and ${cmL(b)}, height ${cmL(h)}`, AK((a + b) / 2 * h), "m"] : [`${cap(k)}: diagonals ${nLen(a)} and ${cmL(b)}`, AK(a * b / 2), "m"]), key, true), why:"A kite or a rhombus is half of the box round its diagonals. A trapezium is its middle width × its height." });
  }

  /* ---------- the page ---------- */
  const TYPES = [
    T_("A", "#7c3aed", "#f5f3ff", 2, "Half of its box", "Kites on centimetre squares, with a rectangle to draw round them.", "a 6 by 4 box: 24 cm², so the kite is 12 cm²", "What would you see if you folded the corners in?", SAFE(wBoxK), { max:6 }),
    T_("B", "#0f766e", "#f0fdfa", 2, "The same area, a different shape", "Rectangles that match, and a top that shrinks.", "a kite 8 by 6 is a 4 by 6 rectangle", "Where could the pieces go?", SAFE(wSameK), { max:8 }),
    T_("C", "#1d4ed8", "#eff6ff", 2, "Kites and rhombuses", "Areas from the two diagonals.", "½ × 8 × 6 = 24", "Think about the box round it.", SAFE(wAreaK), { max:10 }),
    T_("D", "#be185d", "#fdf2f8", 2, "Trapeziums", "The width halfway up, and the area.", "halfway between 4 and 10 is 7", "How wide is it in the middle?", SAFE(wTrapK), { max:10 }),
    T_("E", "#0369a1", "#f0f9ff", 2, "Which lengths do you need?", "From Mild, there are lengths that you don’t need.", "the diagonals, and not the sides", "Which lengths belong to the box?", SAFE(wLensK), { max:8 }),
    T_("F", "#b45309", "#fffbeb", 1, "Which way will you use?", "Half of a rectangle, or all of it? And what is the other length for?", "½ × 8 × 6, or 8 × 6", "Does it fill the rectangle, or half of it?", SAFE(wWayK), { max:6 }),
    T_("G", "#15803d", "#f0fdf4", 2, "Draw one with this area", "Kites, rhombuses and trapeziums on centimetre squares.", "a kite with an area of 12 cm²", "Start with its box, or its middle width.", SAFE(wDrawK), { max:4 }),
    T_("H", "#9a3412", "#fff7ed", 2, "A length is missing", "The area is given. Find a diagonal, a top or a height.", "½ × 6 × ? = 12", "How big is the whole box?", SAFE(wMissK), { max:10 }),
    T_("I", "#4338ca", "#eef2ff", 1, "How did they see it?", "Match a sum with a cut, name the pieces, and find every cut that works.", "5 × 2 + 4 × 6", "Each part of the sum is one piece.", SAFE(wSeeK), { max:8 }),
    T_("J", "#6d28d9", "#faf5ff", 2, "Draw your cuts", "Shapes on centimetre squares. Any cut that works is right.", "a cut that makes two rectangles", "Do you know a formula for every piece?", SAFE(wCutK), { max:6 }),
    T_("K", "#0e7490", "#ecfeff", 1, "Cut it two ways", "The same shape twice, with a different cut in each.", "two cuts, two sums, one area", "Can you see it another way?", SAFE(wTwoK), { max:3 }),
    T_("L", "#1e40af", "#eff6ff", 2, "Here is the sum. Draw the cut", "Work out what somebody saw.", "6 × 3 + ½ × 6 × 3", "Find a piece for each part of the sum.", SAFE(wSumK), { max:6 }),
    T_("M", "#a16207", "#fefce8", 2, "Lengths that aren’t written", "Find them from the lengths that are.", "10 − 4 = 6", "Look along the same direction.", SAFE(wLenK), { max:8 }),
    T_("N", "#166534", "#f0fdf4", 2, "Join the pieces", "Areas of shapes made of rectangles, triangles, trapeziums and parallelograms.", "wall + roof", "What can you see in it?", SAFE(wJoinK), { max:10 }),
    T_("O", "#b91c1c", "#fef2f2", 2, "Take a piece away", "Missing corners, doors, windows and a kite on a banner.", "11 × 7 − 3 × 4", "What was it cut from?", SAFE(wAwayK), { max:8 }),
    T_("P", "#7c2d12", "#fff7ed", 2, "Move a piece", "A bump that fills a gap, arrows, and paths across a lawn.", "slide the point into the notch", "Where could that piece go?", SAFE(wMoveK), { max:8 }),
    T_("Q", "#a16207", "#fefce8", 2, "Jobs", "Mulch, paint, carpet, parking bays and a path round a pool.", "36 m² at $12 for each square metre", "What is the area for?", SAFE(wJobK), { max:8 }),
    T_("R", "#86198f", "#fdf4ff", 2, "Work backwards", "The area is given. Find a piece, or a length.", "69 − 54 = 15, so it is 5 cm", "Which part do you know?", SAFE(wBackK), { max:8 }),
    T_("S", "#0f766e", "#f0fdfa", 2, "Counted twice", "Rectangles, ribbons and cards that overlap.", "add them, then take the overlap away once", "Which part did you count two times?", SAFE(wOverK), { max:6 }),
    T_("T", "#b91c1c", "#fef2f2", 1, "Spot the mistake", "Somebody’s reasoning to put right. At Spicy: always, sometimes or never.", "“The roof is 7 m high”", "What went wrong?", SAFE(wMisK), { max:8 }),
    T_("U", "#334155", "#f8fafc", 2, "Make one to fit", "Shapes and lengths to choose, with more than one answer.", "two rectangles that make 14 cm²", "Start with what it has to have.", SAFE(wMakeK), { max:5 }),
    T_("V", "#475569", "#f8fafc", 1, "Fluency: areas", "Eight kites, rhombuses and trapeziums.", "½ × 8 × 5 = 20", "Quick ones.", SAFE(wFluK), { max:6, off:true, tag:"extra", tagCls:"extra" })
  ];
  function example(o){
    OPTS = o; const S = "ABCDEFGHIJKLMNOPQRSTU".split("").filter(onT); if(!S.length) return ""; const u = S.some(k => "ABCDEFGH".includes(k)), h = S.some(k => "IJKLMNOPQRS".includes(k));
    const E1 = exS(picS(PCV(SHP(KIT(9, 6, 4), { W:230, H:150, dg:["9\u00a0cm", "6\u00a0cm"], aria:"A kite with diagonals of 9 cm and 6 cm" })), .15, 40), "what is the area of this kite?", [["Its box", SUM_("9 × 6 = 54"), "as wide and as tall as the diagonals"], ["The kite", SUM_("½ × 54 = 27"), "the corners of the box fold in and cover it"], ["The area", "27\u00a0cm²", "the sides don’t matter"]]);
    const E2 = exS(picS(PCV(CMP({ it:[{ P:[[0, 0], [8, 0], [8, 3], [0, 3]], f:"a", t:"A" }, { P:[[0, 3], [8, 3], [4, 6]], f:"b", t:"B" }], cl:[[[0, 3], [8, 3]]], ln:[{ p:[0, 0], q:[8, 0], w:"8\u00a0cm", n:[0, -1], sw:0 }, { p:[0, 0], q:[0, 3], w:"3\u00a0cm", n:[-1, 0], sw:0 }, { p:[8, 0], q:[8, 6], w:"6\u00a0cm", dm:[1, 0], sw:0 }], W:270, H:165, aria:"A rectangle with a triangle on top, cut into two pieces" })), .15, 46), "what is the area of this shape?", [["Cut it", "a rectangle and a triangle", "you know a formula for both"], ["A", SUM_("8 × 3 = 24"), ""], ["B", SUM_("½ × 8 × 3 = 12"), "it is 6 − 3 = 3\u00a0cm high"], ["Join them", SUM_("24 + 12 = 36"), "36\u00a0cm²"]]);
    return u && h ? `<div class="ex2">${E1}${E2}</div>` : u ? E1 : E2;
  }
  startPage({ title:"Kites and Composite Shapes", paper:"Kites and Composite Shapes", code:() => "Stage 4 · MA4‑ARE‑C‑01",
    types:TYPES, levels:LV_(["shapes on squares, cuts that make rectangles, and only the lengths that you need", "triangles and trapeziums as pieces, a length that you don’t need, and pieces taken away", "cuts that take some thinking, costs, and working backwards", "shapes with no level side, parts counted twice, and “explain it”"]), example,
    yourTurn:ytR([["AC", "Draw any kite. Cut it out, and cut out its box. How can you cover the kite with the corners that are left over?"], ["BD", "Fold a paper trapezium in half, so that its top meets its bottom. What does the fold show you?"], ["EF", "Write down every length on one of these shapes. Which of them did you use? What are the others for?"], ["GH", "How many different kites can you draw with an area of 12\u00a0cm²? How do you know when to stop?"], ["IJKL", "Draw a shape for a friend to cut. Can they find a way that you didn’t?"], ["M", "What is the smallest number of lengths that you need for an L shape?"], ["NO", "Find a wall, a door or a window. Sketch it, and mark only the lengths that you need for its area."], ["P", "Draw a shape that turns into a rectangle when you move one piece."], ["Q", "What at home is priced by the square metre? Who works out how much to buy?"], ["RS", "Draw two shapes that overlap. How would you explain to somebody why you can’t just add them?"], ["T", "Write a mistake that somebody could make here. What would you say to them?"]], ["Which question made you think the most? Why?", "Write a question like one of these for a friend, and its answer."]),
    api:{ gridC, SHP, CMP, SQK, AWK, CRS, MKG, pcs, cutAll } });
