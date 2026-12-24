  /* =====================================================================
     EQUATIONS OF LINES — the paper's sections (tools/linear-path-quiz/ws/
     eol.js). A photo with no start given (A); from any point, and from two
     (B, C); read a form, change it (D, E); intercepts, and drawing (F, G);
     the same line or not (H); parallel, perpendicular, and why (I, J); find
     k (K); a mistake (L); fluency (M).
     ===================================================================== */
  const AXx = `${X_}\u2011axis`, AXy = `${Y_}\u2011axis`, INw = p => p.every(v => isInt(v)), W6 = [-6, 6, -6, 6];
  /* y − □ = □(x − □) */
  const PGX = (L, P, key, lab) => LBX(key, lab || "From the point:", `${Y_} −`, B_(nP(P[1])), "=", B_(rH(L.m)), `(${X_} −`, B_(nP(P[0])), ")");
  const yUn = s => s.y.$ ? "$" : s.y.s || s.y.u, uV = (s, v) => s.y.$ ? `$${vs(v)}` : `${vs(v)}${/^%/.test(s.y.s || "") ? "" : "\u00a0"}${s.y.s || s.y.u}`, letS = s => `Let ${X_} be the ${s.x.n === "time" ? `time in ${s.x.u}` : s.x.n === "distance" ? "distance in kilometres" : `${s.x.n} in kilometres`}, and ${Y_} the ${s.y.$ ? "cost in dollars" : `${s.y.n}${s.y.s === "%" ? " as a percentage" : ` in ${s.y.u}`}`}.`;

  /* ---------- A: one photo, no start ---------- */
  let PH0 = 0;
  function wPhoto(level, i, o, used){
    const li = LVI[level], j = nth(used, "A"); if(!j) PH0 = rnd(0, 5); if(j >= 6) return null; const ph = AF.PHOTO[(PH0 + j) % AF.PHOTO.length], s = ph.s, D = pick(li === 3 ? ph.two : ph.one), [m, c, x] = D, f = v => m * v + c, y = f(x), dn = m < 0, L = AF.LN(m, c), hx = cap(s.x.u), hy = `${cap(s.y.n)} (${yUn(s)})`;
    if(li === 3){ const X = D[3], A = [x, y], B = [X, f(X)]; return drawnQ("ph2" + ph.id, { full:true, cc:"wsEq", ask:`${ph.see2(x, y, X, f(X))} ${letS(s)}`, steps:(L_, key) => PLK("Two points:", `${PTH(A)} and ${PTH(B)}`, key) + PLK("The gradient, with its units:", `${workG(A, B)}: ${m < 0 ? "down" : "up"} ${uV(s, Math.abs(m))} for each ${s.x.one}`, key) + PLK("The equation, from either point:", `${PG(L.m, A)}, or ${PG(L.m, B)}`, key) + PLK("Tidied up:", eqA(L), key) + PLK(ph.ask0, uV(s, c), key), why:`Either point gives the same line. Check with the one you didn’t use: ${NW(`${m < 0 ? "−" : ""}${Math.abs(m)} × ${X} + ${c} = ${f(X)}`)}. Nobody saw the start, and nobody needed to.` }); }
    const end = dn ? Math.floor(c / -m) : 99, hi = Math.min(x + 3, end, 8), xs = rngI(0, Math.max(hi, x + 1)), to = [x + 2, x + 3, x + 4].filter(v => f(v) >= 0), T = to[to.length - 1] || x + 1, when = [x + 1, x + 2].filter(v => f(v) >= 0).pop() || x + 1;
    return drawnQ("ph1" + ph.id, { full:true, cc:"wsEq", ask:`${ph.see(Math.abs(m), x, y)}${li ? ` ${letS(s)}` : ""}`, steps:(L_, key) => (li === 0 ? TBi([{ h:hx, v:xs }, { h:hy, v:xs.map(f), b:xs.map(v => v !== x) }], key) + PLK(`What do you do to go one ${s.x.one} on? One ${s.x.one} back?`, dn ? `take away ${-m}; add ${-m}` : `add ${m}; take away ${m}`, key) + PLK(ph.ask0, uV(s, c), key) :
      li === 1 ? PGX(L, [x, y], key, "Start from what you know:") + PLK(`At ${EQ0(`${X_} = ${T}`)}, how many ${s.x.u} on is it? What is ${Y_}?`, `${T - x} on: ${NW(`${y} ${dn ? "−" : "+"} ${T - x} × ${Math.abs(m)} = ${f(T)}`)}`, key) + PLK(ph.ask0, uV(s, c), key) :
      PLK("The equation, from what you know:", PG(L.m, [x, y]), key) + PLK("Tidied up:", eqA(L), key) + PLK(ph.ask0, uV(s, c), key) + PLK(ph.id === "tank" ? `After how many days are there ${uV(s, f(when))} left?` : s.x.n === "time" ? `After how many ${s.x.u} is it ${uV(s, f(when))}?` : ph.id === "taxi" ? `How many kilometres can you go for ${uV(s, f(when))}?` : `How many kilometres up is it ${uV(s, f(when))}?`, EQ0(`${X_} = ${when}`), key)),
      why:`Go on, or back, from the one you know: ${NW(`${y} ${dn ? "+" : "−"} ${x} × ${Math.abs(m)} = ${c}`)} at the start. ${li ? `The change in ${Y_} is ${rH(L.m)} times the change in ${X_}, and that is the whole equation.` : `It ${dn ? "drops" : "goes up"} by the same amount every ${s.x.one}, whichever one you start from.`}` });
  }
  const rngI = (a, b) => { const L = []; for(let v = a; v <= b; v++) L.push(v); return L; };

  /* ---------- B: from a point and a gradient ---------- */
  function wPt(level, i, o, used){
    const li = LVI[level], q = uniq(used, () => afQ(1, "pt", AF.makePt, level, q => Math.abs(q.m.v) !== 1 && (li || q.m.n > 0) && (li !== 2 || q.m.d > 1) && (li < 1 || inR(q.P))), z => "pt" + z.P + "m" + z.m.v); if(!q) return null; const P = q.P, L = AF.thruL(q.m, P), win = li ? W6 : [0, 8, 0, 9], g = AF.genOf(L);
    return drawnQ("wpt" + P + q.m.v, { cc:"wsPl wsEq", ask:`A line goes through ${PNH("P", P)} with a gradient of ${rH(q.m)}. Write its equation${li < 2 ? ", and draw it" : ""}.`, fig:li < 2 ? () => GD(win, [dotsL([P], ["P"])], 4.6) : "", figKey:li < 2 ? () => GD(win, [{ L, c:PLN.green, sw:2.8 }, dotsL([P], ["P"])], 4.6) : null,
      steps:(L_, key) => (L_ <= 1 ? PGX(L, P, key) : PLK("From the point:", PG(L.m, P), key)) + (L_ === 0 ? LBX(key, "Expand:", `${Y_} −`, B_(P[1]), "=", B_(rH(L.m)), `${X_} −`, B_(r6(L.m.v * P[0]))) : "") + PLK(`In the form ${FNAME.gi}:`, eqA(L), key) + (li === 3 ? PLK("In general form:", AF.genH(g), key) : ""),
      why:`${NW(`${Y_} − ${nP(P[1])}`)} is how far up it is from P, and ${NW(`${X_} − ${nP(P[0])}`)} is how far across. Check: at ${EQ0(`${X_} = ${vs(P[0])}`)}, ${NW(`${Y_} = ${vs(P[1])}`)}.` });
  }

  /* ---------- C: through two points ---------- */
  function wTwoP(level, i, o, used){
    const li = LVI[level], q = uniq(used, () => afQ(2, "two", AF.makeTwo, level, q => { const g = AF.rat(q.B[1] - q.A[1], q.B[0] - q.A[0]); return q.B[1] !== q.A[1] && (li !== 2 || g.d > 1) && Math.abs(g.v) !== 1 && inR(q.A) && inR(q.B); }), z => "tw" + z.A + "|" + z.B); if(!q) return null; const { A, B } = q, L = AF.derive(q).L, m = L.m, win = winF([A, B], { q1:li === 0, pad:1, min:[9, 9] }), dx = B[0] - A[0], dy = B[1] - A[1];
    return drawnQ("wtw" + A + B, { full:true, side:li < 2, cc:"wsPl wsEq", ask:`What is the equation of the line through ${ABw(A, B)}?`, fig:li < 2 ? () => GD(win, [dotsL([A, B], ["A", "B"])], 4.8) : "", figKey:li < 2 ? () => GD(win, [{ L, c:PLN.green, sw:2.6 }, dotsL([A, B], ["A", "B"])], 4.8) : null,
      steps:(L_, key) => (L_ <= 1 ? row(W_("The gradient:"), `<span class="nwf mth">${M_} = ${FBX(key, [B[1], A[1]], [B[0], A[0]])} = ${key ? gK(m.d === dx || dx < 0 && -dx === m.d ? rH(m) : `${FR(vs(dy), vs(dx))} = ${rH(m)}`) : `<span class="ln sh xs"></span>`}</span>`) + PGX(L, A, key, "From A:") + PGX(L, B, key, "From B:") : PLK("The gradient:", workG(A, B), key) + PLK("From A:", PG(m, A), key) + PLK("From B:", PG(m, B), key)) + PLK(`Tidy up both. Do they agree?`, `yes: ${eqA(L)}`, key) + (li === 3 ? PLK("In general form:", AF.genH(AF.genOf(L)), key) : ""),
      why:`The gradient comes first. After that either point will do: they are both on the line, so both equations are the same line.` });
  }

  /* ---------- D: read it ---------- */
  function wReadF(level, i, o, used){
    const li = LVI[level], rows = [], had = [], one = (f, lv, ok) => uniq(used, () => { const q = afQ(1, "pt", AF.makePt, lv, q => Math.abs(q.m.v) !== 1 && (Math.random() < .08 || !had.includes(q.m.v)) && (!ok || ok(q))); return q && Object.assign({ f, L:AF.thruL(q.m, q.P) }, q); }, z => "rd" + f + z.P + z.m.v);
    const plan = [["pg", "pg", "gi", "pg"], ["pg", "pg", "lev", "gi", "pg"], ["pg", "pg", "up", "gi", "pg"], ["pg", "gen", "up", "gen", "pg"]][li];
    for(const f of plan){
      if(f === "lev" || f === "up"){ const v = pick([-5, -4, -3, -2, 2, 3, 4, 5]); rows.push([EQ0(`${f === "up" ? X_ : Y_} = ${vs(v)}`), { a:`any with ${EQ0(`${f === "up" ? X_ : Y_} = ${vs(v)}`)}` }, { a:f === "up" ? "undefined" : "0" }]); continue; }
      const z = one(f, f === "pg" && li >= 2 ? "medium" : li ? "mild" : "sweet", q => f !== "pg" || li < 2 || q.m.d > 1 || Math.random() < .3); if(!z) return null; had.push(z.m.v); const E2 = AF.easyOf({ f:"gen", L:z.L, P:null }) || [z.P];
      rows.push([f === "pg" ? PG(z.m, z.P) : f === "gi" ? eqA(z.L) : AF.genH(AF.genOf(z.L)), { a:f === "pg" ? PTH(z.P) : f === "gi" ? PTH([0, z.L.c.v]) : `such as ${PTH(E2[0])}` }, { a:rH(z.m) }]); }
    return drawnQ("read" + rows.map(r => stripT(r[0])).join(), { cc:"wsEqs", ask:"Read each line without changing it.", steps:(L_, key) => TQ(["Equation", "A point on it", "Gradient"], rows, key, "rdT"), why:`${FNAME.pg} takes away the coordinates of the point, so ${EQ0(`(${X_} − 3)`)} means ${EQ0(`${X_} = 3`)}, and ${EQ0(`(${X_} + 3)`)} means ${EQ0(`${X_} = −3`)}.${li === 3 ? ` In general form, cover up one term to find a point, and get ${Y_} on its own to see the gradient.` : ""}` });
  }

  /* ---------- E: one line, three forms ---------- */
  function wForms(level, i, o, used){
    const li = LVI[level], n = 3, Z = []; for(let k = 0; k < n; k++){ const z = uniq(used, () => afQ(1, "pt", AF.makePt, ["sweet", "mild", "medium", "medium"][li], q => Math.abs(q.m.v) !== 1 && (li < 2 || q.m.d > 1 || k === 1) && (Math.random() < .05 || !Z.some(w => w.m.v === q.m.v)) && AF.genOf(AF.thruL(q.m, q.P)).c), z => "fo" + z.P + z.m.v); if(!z) return null; Z.push(Object.assign({ L:AF.thruL(z.m, z.P) }, z)); }
    const gv = li === 0 ? ["pg", "pg", "gi"] : li === 3 ? ["gen", "gen", "pg"] : ["pg", "gi", "gen"], cell = (z, f) => f === "pg" ? PG(z.m, z.P) : f === "gi" ? eqA(z.L) : AF.genH(AF.genOf(z.L)), cols = li === 0 ? ["pg", "gi"] : ["pg", "gi", "gen"];
    return drawnQ("forms" + Z.map(z => z.P + "," + z.m.v).join(), { full:true, cc:"wsEqs", ask:`Each row is one line, written in ${li ? "three" : "two"} ways. Fill in what is missing.`, steps:(L_, key) => TQ(["A point on it"].concat(cols.map(f => FNAME[f])), Z.map((z, k) => [PTH(z.P)].concat(cols.map(f => f === gv[k] ? cell(z, f) : { a:cell(z, f) }))), key, "foT") + (li >= 1 ? PLK(`Which form shows the gradient at a glance? Which one doesn’t?`, `the first two show it; general form doesn’t, until ${Y_} is on its own`, key) : ""),
      why:Z.map((z, k) => gv[k] === "pg" ? AF.tidyRows(z.m, z.P).join(" → ") : gv[k] === "gen" ? AF.fromGenRows(AF.genOf(z.L)).join(" → ") : li ? AF.toGenRows(z.L).join(" → ") : `From ${PTH(z.P)}: ${PG(z.m, z.P)}`).join(".<br>") + (li ? ". Any multiple of a general form is the same line." : ".") });
  }

  /* ---------- F: where does it cross? ---------- */
  function wInt(level, i, o, used){
    const li = LVI[level];
    if(li === 0){ const Q = AF.MIX.flatMap(z => z.T.filter(T => T % z.a === 0 && T % z.b === 0 && T / z.b <= 15 && T / z.a <= 15).map(T => [z, T])), q = uniq(used, () => pick(Q), q => "mix" + q[0].id); if(!q) return null; const [z, T] = q, xi = T / z.a, yi = T / z.b, g = { a:z.a, b:z.b, c:-T }, L = AF.lineOf(g), all = rngI(1, xi - 1).map(x => [x, (T - z.a * x) / z.b]).filter(INw), win = [0, Math.max(xi, 6) + 1, 0, Math.max(yi, 6) + 1], mm = Math.min(5.2, 66 / win[1], 66 / win[3]);
      return drawnQ("mx" + z.id + T, { full:true, side:true, cc:"wsPl wsEq", ask:`${z.say(T)} Let ${X_} be the number of ${z.x.n} and ${Y_} the number of ${z.y.n}: ${AF.genH(g, { eq:true })}. Draw the line.`, fig:() => GD(win, [], mm, { xt:cap(z.x.n), yt:cap(z.y.n) }), figKey:() => GD(win, [{ L, c:PLN.green, sw:2.6 }, { dots:[[xi, 0], [0, yi]], c:PLN.green, r:4.4 }, { dots:all, c:PLN.green, r:3 }], mm, { xt:cap(z.x.n), yt:cap(z.y.n) }),
        steps:(L_, key) => LBX(key, `No ${z.y.n}, so ${EQ0(`${Y_} = 0`)}:`, `${z.a === 1 ? "" : z.a}${X_} =`, B_(T), `, ${X_} =`, B_(xi)) + LBX(key, `No ${z.x.n}, so ${EQ0(`${X_} = 0`)}:`, `${z.b === 1 ? "" : z.b}${Y_} =`, B_(T), `, ${Y_} =`, B_(yi)) + PLK(`Mark both points, and rule the line. ${all.length > 1 ? "Two more pairs that work:" : all.length ? "One more pair that works:" : "Do any other whole numbers work?"}`, all.length ? all.slice(0, 3).map(PTH).join(", ") : "no: only these two", key) + PLK(`One more of the ${z.x.n}: what happens to the ${z.y.n}?`, `${rH(AF.rat(z.a, z.b))} ${z.a / z.b === 1 ? "fewer" : "fewer"}, so the gradient is ${rH(AF.rat(-z.a, z.b))}`, key), why:`Neither number is a start. On each axis one of them is 0, so that term disappears, and what is left is easy to solve.` }); }
    const f = li === 1 ? "gen" : li === 2 ? pick(["pg", "gen"]) : pick(["pg", "gen"]), q = uniq(used, () => { const z = f === "gen" ? { L:AF.lineOf(AF.makeGen(LVA[level]).g) } : (p => ({ L:AF.thruL(p.m, p.P), P:p.P }))(AF.makePt(li === 2 ? "b" : "d")); z.xi = AF.xIntOf(z.L); z.yi = z.L.c; return Math.abs(z.L.m.v) !== 1 && Math.abs(z.xi.v) <= 6 && Math.abs(z.yi.v) <= 6 && z.xi.n && z.yi.n && (li < 3 ? z.xi.d === 1 && z.yi.d <= (li === 1 ? 1 : 2) : z.xi.d <= 2 && z.yi.d <= 2 && z.xi.d + z.yi.d > 2) ? z : null; }, z => "in" + f + stripT(eqA(z.L))); if(!q) return null;
    const L = q.L, g = AF.genOf(L), e = f === "gen" ? AF.genH(g) : PG(L.m, q.P), pt = [[q.xi.v, 0], [0, q.yi.v]], XI = EQ0(`(${rH(q.xi)}, 0)`), YI = EQ0(`(0, ${rH(q.yi)})`);
    return drawnQ("int" + stripT(e), { cc:"wsPl wsEq", ask:`Where does ${e} cross each axis? Draw it.`, fig:() => GD(W6, [], 4.7), figKey:() => GD(W6, [{ L, c:PLN.green, sw:2.8 }, { dots:pt, c:PLN.green, r:4.4 }], 4.7),
      steps:(L_, key) => PLK(`On the ${AXx}, ${EQ0(`${Y_} = 0`)}:`, f === "gen" ? `${NW(`${AF.sumH([[g.a, "x"], [g.c, ""]])} = 0`)}, so ${XI}` : XI, key) + PLK(`On the ${AXy}, ${EQ0(`${X_} = 0`)}:`, f === "gen" ? `${NW(`${AF.sumH([[g.b, "y"], [g.c, ""]])} = 0`)}, so ${YI}` : YI, key) + (li === 2 ? PLK("Its gradient, from the two points:", rH(L.m), key) : ""),
      why:f === "gen" ? `Cover up the term that is 0. The last number, ${vs(g.c)}, isn’t an intercept itself.` : `Put ${EQ0(`${Y_} = 0`)} and solve for ${X_}, then put ${EQ0(`${X_} = 0`)}. It tidies up to ${eqA(L)}.` });
  }

  /* ---------- G: draw it from any form ---------- */
  function wDrawF(level, i, o, used){
    const li = LVI[level], f0 = [["gi", "pg"], ["gen", "pg"], ["gen", "pg", "gi"], ["gen", "gen", "pg"]][li], q = uniq(used, () => { const z = afQ(4, "draw", AF.makeDraw, level, q => f0.includes(q.f) && (li || q.f !== "pg" || q.P[0] > 0 && q.P[1] > 0) && Math.abs(q.L.m.v) !== 1 && (li !== 2 || q.L.m.d > 1) && AF.easyOf(q).every(p => Math.abs(p[0]) <= 6 && Math.abs(p[1]) <= 6)); if(!z) return null; z.t3 = AF.gridOf(z.L, 6, 6).filter(p => !AF.easyOf(z).some(r => eqPt(p, r)))[0]; return z.t3 || li === 3 ? z : null; }, z => "dr" + stripT(AF.formH(z.f, z.L, z.P))); if(!q) return null; const L = q.L, e = AF.formH(q.f, L, q.P), E2 = AF.easyOf(q);
    return drawnQ("draw" + stripT(e), { cc:"wsPl wsEq", ask:`Draw ${e}.`, fig:() => GD(W6, [], 4.7), figKey:() => GD(W6, [{ L, c:PLN.green, sw:2.8 }, { dots:E2.concat(q.t3 ? [q.t3] : []), c:PLN.green, r:4.2 }], 4.7),
      steps:(L_, key) => row(W_("Two points on it:"), key ? gK(E2.map(PTH).join(" and ")) : `<span class="nw">${PBL}</span> <span class="wd">and</span> <span class="nw">${PBL}</span>`) + (q.t3 ? PTL_("A third one, to check:", q.t3, key) : ""),
      why:q.f === "gen" ? `Cover up a term to find a point on an axis, or try small numbers until both sides are whole.` : q.f === "pg" ? `${PTH(E2[0])} is there in the equation. Then ${vs(L.m.d)} across and ${vs(Math.abs(L.m.n))} ${upD(L.m.n)}.` : `Start at ${PTH([0, L.c.v])}, then ${vs(L.m.d)} across and ${vs(Math.abs(L.m.n))} ${upD(L.m.n)}.` });
  }

  /* ---------- H: the same line or not? ---------- */
  function wSame(level, i, o, used){
    const li = LVI[level], q = uniq(used, () => { const z = AF.makeCoats(LVA[li === 2 ? "mild" : level]); return z && Math.abs(z.L.m.v) !== 1 && Math.abs(z.P[0]) > 0 ? z : null; }, z => "co" + stripT(eqA(z.L))); if(!q) return null; const L = q.L, P = q.P, g = AF.genOf(L), P2 = AF.gridOf(L, 8, 8).filter(p => p[0] && p[1] && !eqPt(p, P) && Math.abs(p[0]) !== Math.abs(p[1])), gs = AF.scaleG(g, pick([2, 3])), ng = AF.scaleG(g, -1);
    const good = shuffle([PG(L.m, P), AF.genH(g), AF.genH(gs), P2.length ? PG(L.m, P2[0]) : null, li >= 2 ? AF.genH(ng) : null].filter(Boolean)).slice(0, 3).map(h => [h, "y", eqA(L)]), bad = shuffle([[AF.genH({ a:g.a, b:-g.b, c:g.c }), { a:g.a, b:-g.b, c:g.c }], [PG(L.m, [-P[0], P[1]]), AF.genOf(AF.thruL(L.m, [-P[0], P[1]]))], [AF.genH({ a:gs.a, b:gs.b, c:g.c }), { a:gs.a, b:gs.b, c:g.c }]].filter(z => !AF.sameL(AF.lineOf(z[1]), L))).slice(0, 2).map(z => [z[0], "n", eqA(AF.lineOf(z[1]))]), R = shuffle(good.concat(bad));
    return drawnQ("same" + stripT(eqA(L)), { full:true, cc:"wsEqs", ask:`Which of these are the line ${eqA(L)}?`, steps:(L_, key) => sortT(R, [["y", "the same line"], ["n", "another line"]], key, "Equation", "What it tidies up to", L_), why:"One line has many equations. Put each one in the same form, and then compare." });
  }

  /* ---------- I: parallel, perpendicular or neither ---------- */
  function wSayP(level, i, o, used){
    const li = LVI[level], z = uniq(used, () => { const q = AF.makeSay(LVA[level]); return q && q.t !== "lu" && Math.abs(q.A.L.m.v) !== 1 && (li || q.A.f !== "gen" && q.B.f !== "gen") ? q : null; }, q => "sy" + stripT(AF.formH(q.A.f, q.A.L, q.A.P) + AF.formH(q.B.f, q.B.L, q.B.P))); if(!z) return null; const A = z.A.L, B = z.B.L, ok = AF.relOf(A, B), e = w => AF.formH(w.f, w.L, w.P), p = AF.mulR(A.m, B.m), pr = NW(`${rH(A.m)} × ${nPr(B.m)} = ${rH(p)}`), W = ["parallel", "perpendicular", "neither"].concat(li ? ["the same line"] : []), k = { par:0, perp:1, no:2, same:3 }[ok];
    const bec = ok === "par" ? "the gradients are equal, and the lines start at different heights" : ok === "perp" ? `the gradients multiply to −1: ${pr}` : ok === "same" ? `both tidy up to ${eqA(A)}` : `they aren’t equal, and ${pr}, not −1`;
    return drawnQ("say" + stripT(e(z.A) + e(z.B)), { cc:"wsEq", ask:`Line 1: ${e(z.A)}<br>Line 2: ${e(z.B)}`, steps:(L_, key) => LBX(key, "Gradients:", `${M_}<sub>1</sub> =`, B_(rH(A.m)), `, ${M_}<sub>2</sub> =`, B_(rH(B.m))) + RING("They are", W, k, key) + PLK("because", bec, key) + (L_ >= 1 && !key ? wls(1) : ""), why:ok === "no" && near0(Math.abs(p.v), 1) === false ? "Looking isn’t enough: only the numbers can settle it." : ok === "perp" ? "A quarter turn swaps the rise and the run and changes one sign, so the product is always −1." : ok === "same" ? "Equal gradients and one point in common: one line, written in two ways." : "" });
  }

  /* ---------- J: the line through P ---------- */
  function wThru(level, i, o, used){
    const li = LVI[level], q = uniq(used, () => { const z = AF.makeFind(LVA[level]); return z && Math.abs(z.A.L.m.v) !== 1 && (li || z.A.L.m.n > 0) && inR(z.P) ? z : null; }, z => "th" + z.rel + z.P + stripT(eqA(z.A.L))); if(!q) return null; const A = q.A.L, P = q.P, w = q.rel === "par" ? A.m : AF.perpR(A.m), L = AF.thruL(w, P), rw = q.rel === "par" ? "parallel" : "perpendicular", win = li ? W6 : [-6, 6, -6, 6];
    return drawnQ("thru" + q.rel + P + stripT(eqA(A)), { cc:"wsPl wsEq", ask:`Find the line through ${PNH("P", P)} that is <b>${rw}</b> to ${AF.formH(q.A.f, A, q.A.P)}.`, fig:li < 2 ? () => GD(win, [{ L:A, c:"#0f766e", sw:2.6 }, dotsL([P], ["P"], "#c2410c")], 4.6) : "", figKey:li < 2 ? () => GD(win, [{ L:A, c:"#0f766e", sw:2.6 }, { L, c:PLN.green, sw:2.8, dash:"7 4" }, dotsL([P], ["P"], "#c2410c")], 4.6) : null,
      steps:(L_, key) => (L_ <= 1 ? LBX(key, "Gradients:", `<span class="wd">given line</span>`, B_(rH(A.m)), `<span class="wd">new line</span>`, B_(rH(w))) + PGX(L, P, key, "From P:") : PLK("Gradient of the given line, then of the new one:", `${rH(A.m)}, ${rH(w)}`, key) + PLK("From P:", PG(w, P), key)) + PLK("Tidied up:", eqA(L), key) + (li === 3 ? PLK("In general form:", AF.genH(AF.genOf(L)), key) : ""),
      why:q.rel === "par" ? `Parallel lines have the same gradient. The point decides which one of them it is.` : `Upside down, with the other sign: ${NW(`${rH(A.m)} × ${nPr(w)} = −1`)}.` });
  }

  /* ---------- K: find k ---------- */
  function wKk(level, i, o, used){ const it = freshIt(used, () => i % 2 ? fmUnk(level) : spK(level)); return it ? fromNum(it, { fig:"", n:2 }) : null; }

  /* ---------- L: spot the mistake ---------- */
  function wMisE(level, i, o, used){ const P = onT("I") || onT("J"), it = freshIt(used, () => { if(P && LVI[level] && i % 2){ const z = spMis(level); return z && /misneg|misl2/.test(z.key) ? z : null; } return fmMis(level); }); return it ? MIS(it, level) : null; }

  /* ---------- M: fluency ---------- */
  function wFluE(level, i, o, used){
    const lv = level, li = LVI[level], a = afQ(1, "pt", AF.makePt, lv, q => Math.abs(q.m.v) !== 1), b = afQ(1, "pt", AF.makePt, lv, q => Math.abs(q.m.v) !== 1), G = tryQ(() => AF.makeGen(li < 2 ? "a" : "b"), z => AF.xIntOf(AF.lineOf(z.g)).d === 1 && AF.lineOf(z.g).c.d === 1), g = G.g, L = AF.lineOf(g), T = afQ(2, "two", AF.makeTwo, lv, q => q.B[1] !== q.A[1]);
    const parts = [[`Gradient through ${PTH(T.A)} and ${PTH(T.B)}`, rH(gradQ(T.A, T.B)), "xs"], [`Through ${PTH(a.P)}, gradient ${rH(a.m)}`, PG(a.m, a.P), "w"], [`A point on ${PG(b.m, b.P)}`, PTH(b.P)], [`${AF.genH(g)}: the ${X_}-intercept`, vs(AF.xIntOf(L).v), "xs"], [`${AF.genH(g)}: the gradient`, rH(L.m), "xs"], [`The gradient of a line perpendicular to ${eqA(AF.thruL(a.m, a.P))}`, rH(AF.perpR(a.m)), "xs"]];
    return drawnQ("flu" + a.P + b.P + JSON.stringify(g), { full:true, cc:"wsFlu", ask:"Quick ones.", steps:(L_, key) => PARTS(parts, key), why:"" });
  }

  /* ---------- the page ---------- */
  const TYPES = [
    T_("A", "#b45309", "#fffbeb", 1, "One photo", "A candle, a taxi, a tank: you know one moment, and nobody saw the start. Go on from there, or go back. Spicy has two photos.", "14 cm after 3 hours, 2 cm an hour", "Nobody saw the start.", wPhoto, { max:6 }),
    T_("B", "#0f766e", "#f0fdfa", 2, "From any point", "A point and a gradient: put them into y − y₁ = m(x − x₁), tidy it up, and draw it.", "(3, 2), gradient 2: y − 2 = 2(x − 3)", "Any point will do.", wPt, { max:6 }),
    T_("C", "#0369a1", "#f0f9ff", 1, "Through two points", "The gradient first, then the equation from A, and again from B. They agree.", "(1, 3) and (4, 9): y = 2x + 1", "Which point will you use?", wTwoP, { max:4 }),
    T_("D", "#6d28d9", "#faf5ff", 1, "Read it", "A point and the gradient, straight from the equation. Upright and level lines as well, and general form at Spicy.", "y + 1 = 3(x − 2): (2, −1), gradient 3", "Don’t change it. Read it.", wReadF, { max:4 }),
    T_("E", "#be185d", "#fdf2f8", 1, "One line, three forms", "A table: each row is one line, written in every form. Fill in the ones that are missing.", "y = 2x − 3 is 2x − y − 3 = 0", "The same line in other words.", wForms, { max:3 }),
    T_("F", "#1d4ed8", "#eff6ff", 1, "Where does it cross?", "Spend exactly $24 on pies and drinks: all pies, or all drinks? Then both intercepts from any form, and draw the line.", "3x + 2y = 24 crosses at (8, 0) and (0, 12)", "Make one of them zero.", wInt, { max:6 }),
    T_("G", "#0e7490", "#ecfeff", 2, "Draw it, from any form", "Two easy points, a third to check, then rule the line.", "2x + 3y − 6 = 0: (3, 0) and (0, 2)", "Which points are easy to find?", wDrawF, { max:8 }),
    T_("H", "#a21caf", "#fdf4ff", 1, "The same line, or not?", "Five equations: which ones are y = 2x − 3 in another form?", "4x − 2y − 6 = 0 is the same line", "Is it really a different line?", wSame, { off:true, mix:true, max:3 }),
    T_("I", "#15803d", "#f0fdf4", 2, "Parallel, perpendicular or neither?", "Two lines in different forms. Find both gradients, decide, and say why.", "y = 2x + 1 and x + 2y = 6", "Say what you think. Then prove it.", wSayP, { max:6 }),
    T_("J", "#c2410c", "#fff7ed", 2, "Through a point, parallel or perpendicular", "The line is drawn at Sweet and Mild: draw the new one, and find its equation.", "through (4, 1), perpendicular to y = 2x", "The gradient, then the point.", wThru, { max:6 }),
    T_("K", "#334155", "#f8fafc", 1, "Find k", "A number is missing from an equation or from a point. What does it have to be?", "kx + 2y − 6 = 0 goes through (2, 0)", "What has to be true?", wKk, { off:true, max:6 }),
    T_("L", "#dc2626", "#fef2f2", 2, "Spot the mistake", "Someone’s working to put right: a lost sign, a point used as a start, a term not multiplied.", "“through (3, 7), gradient 2, so y = 2x + 7”", "What went wrong?", wMisE, { max:6 }),
    T_("M", "#a16207", "#fefce8", 1, "Fluency", "Six quick ones: a gradient, an equation, a point, an intercept, a perpendicular.", "perpendicular to y = 3x: −⅓", "Quick ones.", wFluE, { max:6, off:true, tag:"extra", tagCls:"extra" })
  ];
  const onlyP = onlyOf("IJKLM", "IJ");
  function example(o){
    OPTS = o;
    if(onlyP(TYPES)){ const A = AF.LN(2, -3), P = [4, 1], L = AF.thruL(AF.perpR(A.m), P); return exStrip(GD([-2, 7, -4, 5], [{ L:A, c:"#0f766e", sw:2.6 }, { L, c:PLN.green, sw:2.8 }, dotsL([P], ["P"], "#c2410c")], 5.2), `the line through ${PNH("P", P)}, perpendicular to ${eqA(A)}`, [["Given line", `${M_} = 2`, "read from its equation"], ["Perpendicular", `${M_} = ${rH(L.m)}`, `upside down, and the other sign: ${NW(`2 × ${nPr(L.m)} = −1`)}`], ["From P", PG(L.m, P), "the point decides which line it is"], ["Tidied up", eqA(L), `check: at ${NW(`${X_} = 4`)}, ${NW(`${Y_} = 1`)}`]]); }
    const P = [3, 2], L = AF.thruL(AF.toR(2), P); return exStrip(GD([-1, 7, -5, 6], [{ L, c:PLN.green, sw:2.8 }, { poly:[P, [5, 2], [5, 6]], open:true, c:"#94a3b8", sw:2, dash:"5 4" }, dotsL([P], ["P"])], 4.8), `the line through ${PNH("P", P)} with a gradient of 2`, [["From P to anywhere", `${Y_} − 2 = 2(${X_} − 3)`, "the change up is twice the change across"], ["Expand", `${Y_} − 2 = 2${X_} − 6`, "both terms in the brackets"], [`${Y_} on its own`, eqA(L), "add 2 to both sides"], ["In general form", AF.genH(AF.genOf(L)), "everything on one side"]]);
  }
  startPage({ title:"Equations of Lines", paper:"Equations of Lines", code:() => "Stage 5 · MA5\u2011LIN\u2011P\u201101 (Path)",
    types:TYPES, levels:LV_(["whole numbers, and a box for each one", "negative numbers, and general form", "fractions, and less help", "work backwards, and every form"]), example,
    yourTurn:n => { const P = [["ABC", "Choose a point that isn’t on an axis, and a gradient. Write the line in every form you know."], ["BE", `Write three different equations of the same line. Swap with a partner: can they prove that it is one line?`], ["FG", "Write an equation in general form that crosses the axes at (4, 0) and (0, −6). Write another one."], ["IJ", "Four lines make a rectangle, and none of them is level. Write their equations."], ["A", "Make up a photo of your own: something that changes at a steady rate. What do you know, and what can you work out?"], ["D", "Write an equation that shows the point (−2, 5) as soon as you look at it."], ["J", "How many lines through (1, 1) are perpendicular to y = 3x? How many lines are perpendicular to it altogether?"], ["FE", "Which form would you choose to draw a line quickly? Does it depend on the line?"], ["C", "Two people find the line through the same two points. One starts from A and the other from B. What will be different, and what will be the same?"], ["IK", "A line is perpendicular to itself after a quarter turn. Use that to explain why the gradients multiply to −1."]], Q = P.filter(p => [...p[0]].some(onT)); return Q.length ? Q[n % Q.length][1] : P[0][1]; },
    api:{ AF, T:{} } });
