  /* =====================================================================
     ANGLES AND SIDES WITH REASONS (tools/figures-quiz/ws/asr.js): the
     sections and their questions. The reasons are in a bank at Sweet and
     Mild, and written from Medium.
     ===================================================================== */
  const upL = (l, m) => LVI[l] < LVI[m] ? m : l, dnL = (l, m) => LVI[l] > LVI[m] ? m : l;
  /* ---------- A: the corners torn off, and could these be its angles? ---------- */
  const wTear = (level, i, o, used) => gq(used, { sweet:[fdTorn, fdCanB], mild:[fdTorn, fdCanB], medium:[fdCanB, fdTorn], spicy:[l => fdCanB("medium"), fdCross] }[level], level, "A");
  /* ---------- B: finish the proof ---------- */
  const wProof = (level, i, o, used) => gq(used, LVI[level] >= 2 ? [fdProofX, l => fdProof("medium")] : [l => fdProof("mild"), l => fdProofX("medium")], level, "B", { full:true });
  /* ---------- C: triangles, one step · D: the angle outside · E: quadrilaterals · F: special ones ---------- */
  const one = (L, k) => (level, i, o, used) => gq(used, L[level], level, k), sm = f => l => f(dnL(l, "mild"));
  const wTri = one({ sweet:[fdTri, fdIso, fdEqu], mild:[fdIso, fdTri], medium:[sm(fdIso), sm(fdTri), sm(fdEqu)], spicy:[fdIso2, sm(fdIso), sm(fdTri)] }, "C");
  const wOut = one({ sweet:[fdExt], mild:[fdExt, fdExtW], medium:[fdExtW, fdBack], spicy:[fdBack, fdExtW] }, "D");
  const wQuad = one({ sweet:[fdQuad], mild:[fdQuad], medium:[sm(fdQuad), fdDart], spicy:[fdDart, fdCross] }, "E");
  const wSpec = one({ sweet:[fdPar, fdSpe], mild:[fdPar, fdSpe, fdKit], medium:[sm(fdSpe), sm(fdPar), sm(fdSid)], spicy:[sm(fdSpe), sm(fdKit), sm(fdSid)] }, "F");
  /* ---------- G: two steps · H: three steps ---------- */
  const wTwoS = one({ sweet:[l => fdTwoA("mild")], mild:[fdTwoA], medium:[fdTwoA, fdTwoB], spicy:[l => fdTwoB("medium"), l => fdTwoA("medium")] }, "G");
  const wThrS = one({ sweet:[l => fdThrA("medium")], mild:[l => fdThrA("medium")], medium:[fdThrA, fdThrB], spicy:[l => fdThrB("medium"), l => fdThrA("medium")] }, "H");
  /* ---------- I: is there enough? · J: x in the angles · K: which line goes wrong · L: two ways, and what is a proof ---------- */
  const wEn = one({ sweet:[l => fdEnough("mild")], mild:[fdEnough, fdKeep], medium:[fdEnough, fdKeep], spicy:[l => fdEnough("medium"), l => fdKeep("medium")] }, "I");
  const wAlg = (level, i, o, used) => { const q = gq(used, [fdAlgA, fdAlgB], "spicy", "J"); if(q) q.level = "spicy"; return q; };
  const wFlaw = (level, i, o, used) => gq(used, { sweet:[fdMis], mild:[fdMis], medium:[l => fdFlaw("medium"), fdMis], spicy:[fdFlawB, fdFlawA] }[level], level, "K", { full:true });
  const wWays = (level, i, o, used) => gq(used, { sweet:[l => fdWho("mild")], mild:[fdWho], medium:[fdWho], spicy:[fdWays, fdWho] }[level], level, "L", { full:true });
  const wAsn = (level, i, o, used) => gq(used, [fdAsn], upL(level, "mild"), "M", { full:true });
  const wMix = one({ sweet:[l => mxRatio("medium")], mild:[l => mxRatio("medium")], medium:[mxRatio, mxMean], spicy:[mxRatio, mxMean] }, "N");
  /* ---------- O: fluency ---------- */
  function wFlu(level, i, o, used){
    const li = li_(level), S5 = li ? 1 : 5, r5 = (a, b) => S5 * rnd(Math.ceil(a / S5), Math.floor(b / S5)), a = r5(35, 75), b = r5(40, 80), t = 2 * r5(16, 50), e = r5(50, 72), p = r5(50, 85), q = [r5(70, 110), r5(75, 115), r5(60, 100)], L = 2 * rnd(4, 12), n = tl3(level), m = tl4(level), dg = v => dgN(v);
    const POOL = [[`Two angles of a triangle are ${dg(a)} and ${dg(b)}. The third is`, dg(180 - a - b)], [`Three angles of a quadrilateral are ${q.map(dg).join(", ")}. The fourth is`, dg(360 - q[0] - q[1] - q[2])], [`Each base angle, when the angle between the equal sides is ${dg(t)}`, dg((180 - t) / 2)], [`The angle between the equal sides, when each base angle is ${dg(e)}`, dg(180 - 2 * e)], [`The exterior angle, when the two far angles are ${dg(a)} and ${dg(b)}`, dg(a + b)], [`In parallelogram ${nwm(m)}, ${an1(m[0])} = ${dg(p)}. ${an1(m[2])} is`, dg(p)], [`In parallelogram ${nwm(m)}, ${an1(m[0])} = ${dg(p)}. ${an1(m[1])} is`, dg(180 - p)], [`In rectangle ${nwm(m)}, ${nwm(m[0] + m[2])} = ${cmN(L)}. ${nwm(m[1] + m[3])} is`, cmN(L)]].concat(li ? [[`In rhombus ${nwm(m)}, the diagonals cross at`, "90°"], [`The diagonals of a parallelogram cross at M, and ${nwm(`${m[0]}M = ${L / 2} cm`)}. ${nwm(m[0] + m[2])} is`, cmN(L)], [`The exterior angle of an equilateral triangle`, "120°"]] : []);
    const Q = uq(used, () => shuffle(POOL).slice(0, 8), y => "O" + a + b + t + e + p + q.join() + y.length);
    if(180 - a - b < 20 || 360 - q[0] - q[1] - q[2] < 40 || 360 - q[0] - q[1] - q[2] > 140) return wFlu(level, i, o, used);
    return PIN("fl" + [a, b, t, e, p, q].join(), { full:true, cc:"wsFlu", ask:"Quick ones.", steps:(L0, key) => PARTS(Q.map(z => [z[0] + (/ (is|at)$/.test(stripT(z[0])) ? "" : ":"), z[1]]), key, true), why:"" });
  }

  /* ---------- the page ---------- */
  const LOS = o => !(o.levels || []).some(l => LVI[l] >= 3), LO2 = o => !(o.levels || []).some(l => LVI[l] >= 1), TYPES = [
    T_("A", "#1d4ed8", "#eff6ff", 2, "The corners, torn off", "Three corners make a straight line, and four go all the way round. Could these be the angles?", "65°, 45° and 70° make 180°", "Put the points together.", SAFE(wTear), { max:16 }),
    T_("B", "#6d28d9", "#faf5ff", 1, "Finish the proof", "Why the angles of a triangle add to 180°, and why the angle outside is the two far ones.", "a line through C, parallel to AB", "Why does each line follow?", SAFE(wProof), { max:4 }),
    T_("C", "#0f766e", "#f0fdfa", 2, "Triangles", "A size and its reason: angle sum, isosceles and equilateral triangles.", "x = 180° − 70° − 60° = 50° (angle sum of △ABC)", "What do the marks say?", SAFE(wTri), { max:24 }),
    T_("D", "#c2410c", "#fff7ed", 2, "The angle outside", "The exterior angle of a triangle, and back to an angle inside.", "x = 50° + 65° = 115° (exterior angle of △ABC)", "Which two are far away?", SAFE(wOut), { max:16 }),
    T_("E", "#0369a1", "#f0f9ff", 2, "Quadrilaterals", "The four angles add to 360°, even when one corner points in.", "x = 360° − 95° − 80° − 110° = 75°", "Two triangles.", SAFE(wQuad), { max:16 }),
    T_("F", "#be185d", "#fdf2f8", 2, "Parallelograms, rhombuses and kites", "Angles, sides and diagonals of the special quadrilaterals.", "x = 118° (opposite angles of parallelogram ABCD)", "Which property?", SAFE(wSpec), { max:24 }),
    T_("G", "#15803d", "#f0fdf4", 2, "Two steps", "Two lines of working, with a reason for each.", "find ∠B first, then x", "What can you find first?", SAFE(wTwoS), { max:16 }),
    T_("H", "#4338ca", "#eef2ff", 1, "Three steps", "Three lines of working, with a reason for each.", "straight line, then isosceles, then angle sum", "One line at a time.", SAFE(wThrS), { max:12, na:LO, naWhy:"Medium and Spicy" }),
    T_("I", "#a21caf", "#fdf4ff", 1, "Is there enough?", "Can x be worked out from what is marked? What must stay true?", "it looks isosceles, but nothing is marked", "Marks, not looks.", SAFE(wEn), { max:12, na:LO2, naWhy:"Mild and up" }),
    T_("J", "#7c3aed", "#f5f3ff", 1, "Angles with x in them", "Write an equation from the property, then solve it.", "x + 2x + 60 = 180", "Which property gives the equation?", SAFE(wAlg), { max:10, na:LOS, naWhy:"Spicy" }),
    T_("K", "#dc2626", "#fef2f2", 1, "Which line goes wrong?", "Mistakes to find, and to put right.", "“the equal angles are at the bottom”", "Check every reason.", SAFE(wFlaw), { max:8 }),
    T_("L", "#0e7490", "#ecfeff", 1, "Is it a proof? Two ways", "A proof, or only an example? At Spicy, find x in two different ways.", "measuring three triangles isn’t a proof", "Does it work for every one?", SAFE(wWays), { max:6, na:LO2, naWhy:"Mild and up" }),
    T_("M", "#1e40af", "#eff6ff", 1, "Always, sometimes or never?", "Statements about angles to test with a sketch.", "“A triangle has two obtuse angles”: never", "Try a thin one and a wide one.", SAFE(wAsn), { max:6 }),
    T_("N", "#b45309", "#fffbeb", 2, "In other topics", "Angles in a ratio, and the mean and median of angles.", "angles in the ratio 1 : 2 : 3 are 30°, 60° and 90°", "What do they add to?", SAFE(wMix), { max:12, na:LO, naWhy:"Medium and Spicy" }),
    T_("O", "#475569", "#f8fafc", 1, "Fluency", "Eight quick ones. Say the reason to yourself each time.", "the third angle of 50°, 60°: 70°", "Quick ones.", SAFE(wFlu), { max:12, off:true, tag:"extra", tagCls:"extra" })
  ];
  function example(o){
    OPTS = o; if(!"ABCDEFGHIJKLMN".split("").some(onT)) return "";
    const quad = "EF".split("").some(onT) && !"CDGH".split("").some(onT);
    if(quad) return exG(picS(figOf(quaFig(paQ(6.8, 4.2, 68), { n:"ABCD", ar:[1, 2, 1, 2], al:["68°", "", "x", ""] }), { W:300, H:200 }), .17), "how big is x, and why?", [["Marks", "two pairs of parallel sides", "so ABCD is a parallelogram"], ["Which fact?", "x is opposite ∠A", "opposite angles are equal"], ["So", nwm("x = 68°"), "(opposite angles of parallelogram ABCD)"]]);
    return exG(picS(figOf(triFig(triA([40, 70, 70], 0), { n:"ABC", t:[0, 1, 1], al:["x", "70°", ""] }), { W:240, H:220 }), .17), "find x. Give a reason for every line.", [["Marks", nwm("AB = AC"), "so the angles opposite them are equal"], ["1", nwm("∠C = 70°"), "(base angles of isosceles △ABC)"], ["2", nwm("x = 180° − 70° − 70° = 40°"), "(angle sum of △ABC)"], ["Check", nwm("40° + 70° + 70° = 180°"), ""]]);
  }
  startPage({ title:"Angles and Sides with Reasons", paper:"Angles and Sides with Reasons", code:() => "Stage 4 · MA4\u2011GEO\u2011C\u201101",
    types:TYPES, levels:LV_(["one step, multiples of 5, reasons in a bank", "one or two steps, and is there enough?", "two or three steps, reasons written", "x in the angles, two ways, and what a proof is"]), example,
    yourTurn:ytQ([["AC", "Draw a triangle with a ruler and measure its three angles. How close to 180° did you get, and why isn’t it exact?"], ["B", "Explain to a friend why measuring a hundred triangles isn’t a proof."], ["D", "Draw a triangle with an exterior angle of 110°. Can you make a different one?"], ["E", "Draw a quadrilateral with three angles of 80°. What is the fourth?"], ["F", "Draw a parallelogram and give the size of one angle. Ask a friend for the other three."], ["GH", "Write a question that takes two steps, and the reasons for both."], ["I", "Draw a figure where x can’t be worked out. What one mark would be enough?"], ["J", "Write three angles with x in them that make a right-angled triangle."], ["KL", "Write a proof with one wrong line for a friend to find."]], ["Which reason did you use the most? Write it in your own words.", "Write a question like one of these for a friend, and its answer."]),
    api:{} });
