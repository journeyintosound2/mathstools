  /* ================= relate/shapes.js: triangles and quadrilaterals on the plane, and what proves them (shared by the Linear and Non-linear series) =================
     After util.js and bits.js. Nothing here draws. A shape is { A:[x, y], B, C } or { A, B, C, D }, its corners in order round it.
     Everything is exact: gradients are fractions, lengths are compared as their squares.
       grad(P, Q) the gradient, or { up:true } for an upright interval · sameG, perpG two gradients · d2(P, Q) the length squared · midP(P, Q)
       A measurement is a word: "gAB" the gradient of AB, "lAB" its length, "mAC" the midpoint of AC.   MEAS(shape) all of them · readM(id) → { t, s }
       factsOf(shape, [measurements]) what they tell us, true or not: { k, t, a, b, v, by }
            k: par parallel · eq opposite sides equal · ad sides that meet equal · ra a right angle at v (by "g" gradients, by "p" Pythagoras) · dp diagonals perpendicular · de diagonals equal · bis diagonals with the same midpoint
       infer(shape, [measurements]) → { yes, no, why, F }: the names those facts prove, the names they rule out, and the rule used for each. Only tests that are taught: see WHY
       trueNames(shape) the names it really has, from all its measurements · special(names) the most special one · nameWord
       fewest(shape, test, from) the smallest sets of measurements that pass a test(infer), starting from a set (or from nothing)
       goodQ(shape) corners in order, no corner bent inwards, no corner too sharp */
  const gradP = (P, Q) => { const a = r6(Q[0] - P[0]), b = r6(Q[1] - P[1]); return a === 0 ? { up:true } : rat(b, a); };
  const sameG = (a, b) => a.up || b.up ? !!(a.up && b.up) : a.n === b.n && a.d === b.d, perpG = (a, b) => a.up ? !b.up && b.n === 0 : b.up ? a.n === 0 : a.n * b.n === -a.d * b.d;
  const d2 = (P, Q) => r6((Q[0] - P[0]) * (Q[0] - P[0]) + (Q[1] - P[1]) * (Q[1] - P[1])), midP = (P, Q) => [r6((P[0] + Q[0]) / 2), r6((P[1] + Q[1]) / 2)];
  const cross3 = (P, Q, R) => (Q[0] - P[0]) * (R[1] - P[1]) - (Q[1] - P[1]) * (R[0] - P[0]);
  const isQ = z => !!z.D, SIDES = z => isQ(z) ? ["AB", "BC", "DC", "AD"] : ["AB", "BC", "AC"], INTS = z => isQ(z) ? ["AB", "BC", "DC", "AD", "AC", "BD"] : ["AB", "BC", "AC"];
  const MEAS = z => INTS(z).map(s => "g" + s).concat(INTS(z).map(s => "l" + s), isQ(z) ? ["mAC", "mBD"] : []), readM = id => ({ t:id[0], s:id.slice(1) });
  const endsOf = (z, s) => [z[s[0]], z[s[1]]], gOf = (z, s) => gradP(...endsOf(z, s)), lOf = (z, s) => d2(...endsOf(z, s)), mOf = (z, s) => midP(...endsOf(z, s));
  /* the two sides at each corner, and the interval across from it */
  const CORNER = z => isQ(z) ? { A:["AB", "AD", "BD"], B:["AB", "BC", "AC"], C:["BC", "DC", "BD"], D:["DC", "AD", "AC"] } : { A:["AB", "AC", "BC"], B:["AB", "BC", "AC"], C:["BC", "AC", "AB"] };
  const NAMEQ = ["square", "rectangle", "rhombus", "parallelogram", "kite", "trapezium"], NAMET = ["equilateral", "isosceles", "right"];
  function factsOf(z, E){
    const has = id => E.includes(id), F = [], q = isQ(z), both = (t, a, b) => has(t + a) && has(t + b), K = CORNER(z), g = s => gOf(z, s), l = s => lOf(z, s);
    const pairs = q ? [["AB", "DC"], ["AD", "BC"]] : [], adj = q ? [["AB", "BC"], ["BC", "DC"], ["DC", "AD"], ["AB", "AD"]] : [["AB", "BC"], ["BC", "AC"], ["AB", "AC"]];
    pairs.forEach(([a, b]) => { if(both("g", a, b)) F.push({ k:"par", a, b, t:sameG(g(a), g(b)) }); });
    Object.keys(K).forEach(v => { const [a, b, c] = K[v]; if(both("g", a, b)) F.push({ k:"ra", v, a, b, by:"g", t:perpG(g(a), g(b)) }); else if(both("l", a, b) && has("l" + c)) F.push({ k:"ra", v, a, b, c, by:"p", t:Math.abs(l(a) + l(b) - l(c)) < 1e-9 }); });
    pairs.forEach(([a, b]) => { if(both("l", a, b)) F.push({ k:"eq", a, b, t:l(a) === l(b) }); });
    adj.forEach(([a, b]) => { if(both("l", a, b)) F.push({ k:"ad", a, b, t:l(a) === l(b) }); });
    if(q){ if(both("m", "AC", "BD")) F.push({ k:"bis", a:"AC", b:"BD", t:mOf(z, "AC")[0] === mOf(z, "BD")[0] && mOf(z, "AC")[1] === mOf(z, "BD")[1] }); if(both("l", "AC", "BD")) F.push({ k:"de", a:"AC", b:"BD", t:l("AC") === l("BD") }); if(both("g", "AC", "BD")) F.push({ k:"dp", a:"AC", b:"BD", t:perpG(g("AC"), g("BD")) }); }
    return F;
  }
  /* why each name is proved (yes) or ruled out (no), in the words of the tests */
  const WHY = {
    par2:"both pairs of opposite sides are parallel", eq2:"both pairs of opposite sides are equal", one:"one pair of opposite sides is equal and parallel", bis:"the diagonals have the same midpoint", ra3:"it has at least three right angles",
    pra:"it is a parallelogram with a right angle", pde:"it is a parallelogram with equal diagonals", e4:"all four sides are equal", pad:"it is a parallelogram with two equal sides that meet", pdp:"it is a parallelogram with perpendicular diagonals", both:"it is both a rectangle and a rhombus",
    k2:"two pairs of sides that meet are equal", rk:"every rhombus is a kite", p1:"one pair of opposite sides is parallel", ptr:"every parallelogram is a trapezium", iso:"two of its sides are equal", eq3:"all three sides are equal", ra:"it has a right angle",
    npar:"opposite sides aren’t parallel", neq:"opposite sides aren’t equal", nbis:"the diagonals don’t have the same midpoint", nra:"it has a corner that isn’t a right angle", nde:"the diagonals aren’t equal", nad:"the sides aren’t all equal", ndp:"the diagonals aren’t perpendicular", n4:"neither pair of opposite sides is parallel", nk:"its equal sides don’t meet in pairs", niso:"all three sides are different", neq3:"the sides aren’t all equal", nra3:"none of its corners is a right angle"
  };
  function infer(z, E){
    const F = factsOf(z, E), yes = {}, no = {}, f = (k, t) => F.filter(x => x.k === k && x.t === t), Y = (n, w) => { if(!yes[n]) yes[n] = w; }, N = (n, w) => { if(!no[n]) no[n] = w; };
    if(!isQ(z)){
      const ad = f("ad", true), nad = f("ad", false), ra = f("ra", true), nra = f("ra", false); if(ad.length) Y("isosceles", "iso"); if(ad.length > 1){ Y("isosceles", "iso"); Y("equilateral", "eq3"); } if(ra.length) Y("right", "ra");
      if(nad.length) N("equilateral", "neq3"); if(nad.length === 3) N("isosceles", "niso"); if(nra.length === 3) N("right", "nra3"); return { yes, no, F };
    }
    const p1 = (k, a) => F.some(x => x.k === k && x.a === a && x.t), P = f("par", true), Q = f("eq", true), ad = (a, b) => F.some(x => x.k === "ad" && x.a === a && x.b === b && x.t), nad = (a, b) => F.some(x => x.k === "ad" && x.a === a && x.b === b && !x.t), ra = f("ra", true);
    if(P.length) Y("trapezium", "p1");
    if(P.length === 2) Y("parallelogram", "par2"); if(Q.length === 2) Y("parallelogram", "eq2"); if(["AB", "AD"].some(a => p1("par", a) && p1("eq", a))) Y("parallelogram", "one"); if(f("bis", true).length) Y("parallelogram", "bis");
    const e4 = Q.length === 2 && f("ad", true).length >= 1 || f("ad", true).length >= 3; if(e4) Y("rhombus", "e4"); if(ra.length >= 3) Y("rectangle", "ra3");
    if(ad("AB", "AD") && ad("BC", "DC") || ad("AB", "BC") && ad("DC", "AD")) Y("kite", "k2");
    for(let i = 0; i < 3; i++){
      if(yes.rhombus || yes.rectangle) Y("parallelogram", yes.rhombus ? "eq2" : "par2");
      if(yes.parallelogram){ Y("trapezium", "ptr"); if(ra.length) Y("rectangle", "pra"); if(f("de", true).length) Y("rectangle", "pde"); if(f("ad", true).length) Y("rhombus", "pad"); if(f("dp", true).length) Y("rhombus", "pdp"); }
      if(yes.rhombus) Y("kite", "rk"); if(yes.rhombus && yes.rectangle) Y("square", "both");
    }
    if(f("par", false).length === 2) N("trapezium", "n4");
    if(f("par", false).length) N("parallelogram", "npar"); if(f("eq", false).length) N("parallelogram", "neq"); if(f("bis", false).length) N("parallelogram", "nbis");
    if(f("ra", false).length) N("rectangle", "nra"); if(f("de", false).length) N("rectangle", "nde"); if(f("ad", false).length) N("rhombus", "nad"); if(f("dp", false).length){ N("rhombus", "ndp"); N("kite", "ndp"); }
    if((nad("AB", "AD") || nad("BC", "DC")) && (nad("AB", "BC") || nad("DC", "AD"))) N("kite", "nk"); if(yes.parallelogram && no.rhombus) N("kite", "nad"); if(yes.kite && no.rhombus) N("parallelogram", "nad");
    if(no.trapezium) N("parallelogram", "npar"); if(no.parallelogram){ N("rectangle", no.parallelogram); N("rhombus", no.parallelogram); } if(no.rectangle) N("square", no.rectangle); if(no.rhombus) N("square", no.rhombus);
    return { yes, no, F };
  }
  const ALLM = z => MEAS(z), trueNames = z => Object.keys(infer(z, ALLM(z)).yes), special = L => NAMEQ.concat(NAMET).find(n => L.includes(n)) || "";
  /* the names still possible that say more than n does */
  const BELOW = { "":["trapezium", "kite", "parallelogram", "rectangle", "rhombus", "square"], trapezium:["parallelogram", "rectangle", "rhombus", "square"], kite:["rhombus", "square"], parallelogram:["rectangle", "rhombus", "square"], rectangle:["square"], rhombus:["square"], square:[] };
  function subsetsOf(L, n, f){ const go = (i, S) => { if(S.length === n) return f(S); for(let j = i; j <= L.length - (n - S.length); j++) if(go(j + 1, S.concat([L[j]]))) return true; return false; }; return go(0, []); }
  function fewest(z, test, from, max){
    from = from || []; const L = MEAS(z).filter(m => !from.includes(m)); if(test(infer(z, from))) return { n:0, sets:[[]] };
    for(let n = 1; n <= (max || 6); n++){ const sets = []; subsetsOf(L, n, S => { if(test(infer(z, from.concat(S)))) sets.push(S); return false; }); if(sets.length) return { n, sets }; }
    return { n:0, sets:[] };
  }
  const angAt = (z, v) => { const K = CORNER(z)[v], P = z[v], o = s => z[s[0] === v ? s[1] : s[0]], a = o(K[0]), b = o(K[1]); return Math.acos(clamp(((a[0] - P[0]) * (b[0] - P[0]) + (a[1] - P[1]) * (b[1] - P[1])) / Math.sqrt(d2(P, a) * d2(P, b)), -1, 1)) * 180 / Math.PI; };
  /* the corners go round in order, anticlockwise; every corner turns the same way and none is too sharp */
  function goodQ(z, lo){ const c = isQ(z) ? [z.A, z.B, z.C, z.D] : [z.A, z.B, z.C], n = c.length; if(!c.every((p, i) => cross3(p, c[(i + 1) % n], c[(i + 2) % n]) > 1e-9)) return false; return Object.keys(CORNER(z)).every(v => { const a = angAt(z, v); return a >= (lo || 0) && a <= 180 - (isQ(z) ? (lo || 0) * .8 : 0); }); }
