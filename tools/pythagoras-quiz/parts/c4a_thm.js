/* =====================================================================
   THE HYPOTENUSE AND THE THEOREM — "identify and define Pythagoras'
   theorem": the hypotenuse is opposite the right angle and the longest
   side; the squares on the sides; the theorem in symbols (for any
   letters) and in words. The models: the tool's tab 1 on another
   triangle, tab 2 (the squares, counted) and tab 3 (cut and move) on
   this one. At Sweet and Mild the proof is a puzzle on the card.
   ===================================================================== */
const HYPWHY = `The <b class="cC">hypotenuse</b> is the side opposite the right angle (it doesn't touch the little square). It is always the longest side.`;
/* the triangle of a squares question: a (blue) up, b (orange) along, as the tool's tab 2 draws it */
const tri2 = (a, b, ori) => PY.rt(b, a, ori);
/* ---------- click the hypotenuse, or name it ---------- */
function hHyp(level){
  const t = pick(level === "sweet" ? SMALLT.slice(0, 4) : SMALLT), sw = Math.random() < .5, a = sw ? t[1] : t[0], b = sw ? t[0] : t[1];
  if(level === "sweet" || level === "mild"){
    const ori = oriFor(level), P = tri2(a, b, ori);
    const labs = level === "sweet" ? { AB:{ t:t[2] + " cm" }, BC:{ t:a + " cm" }, CA:{ t:b + " cm" } } : {};
    const tri = { P, ra:"C", labs, aria:"A right-angled triangle: click a side" };
    return PICK(Object.assign({ cat:"py-hyp", q:level === "sweet" ? "Click the hypotenuse." : "The triangle is turned round. Click the hypotenuse.", tri, ans:"AB", why:() => HYPWHY }, hypModel(t)));
  }
  if(level === "medium"){
    const L = lettersOf(), P = tri2(a, b, oriFor("mild"));
    const opts = [sideNm(L, "AB"), sideNm(L, "BC"), sideNm(L, "CA"), "It has no hypotenuse"];
    return MC(Object.assign({ cat:"py-hyp", q:`Which side of triangle ${L.A}${L.B}${L.C} is the hypotenuse?`, pic:PY.tri({ P, ra:"C", L, aria:`Triangle ${L.A}${L.B}${L.C} with a right angle at ${L.C}` }),
      opts, row:true, keep:false, why:() => `The right angle is at ${L.C}. The hypotenuse is the side opposite it, the side that doesn't touch ${L.C}: <b>${opts[0]}</b>.` }, hypModel(t)));
  }
  /* Spicy: words only */
  const L = pick(LETTERS).split(""), [X, Y, Z] = L, kind = pick(["right", "angles", "none"]);
  const nm = (p, q) => [p, q].sort().join("");
  if(kind === "right"){
    const r = pick([X, Y, Z]), o2 = L.filter(c => c !== r);
    const opts = [nm(o2[0], o2[1]), nm(r, o2[0]), nm(r, o2[1]), "It has no hypotenuse"];
    return MC({ cat:"py-hyp", q:`In triangle ${X}${Y}${Z}, ∠${r} = 90°. Which side is the hypotenuse?`, opts, row:true,
      why:() => `The hypotenuse is opposite the right angle at ${r}: the side that doesn't touch ${r}, which is <b>${opts[0]}</b>.` });
  }
  if(kind === "angles"){
    const p = rnd(22, 68), q = 90 - p;
    const opts = [nm(X, Y), nm(Y, Z), nm(X, Z), "It has no hypotenuse"];
    return MC({ cat:"py-hyp", q:`In triangle ${X}${Y}${Z}, ∠${X} = ${p}° and ∠${Y} = ${q}°. Which side is the hypotenuse?`, opts, row:true,
      why:() => `The angles add to 180°, so ∠${Z} = 180° − ${p}° − ${q}° = 90°. The hypotenuse is opposite ∠${Z}: <b>${opts[0]}</b>.` });
  }
  let p, q; do { p = rnd(35, 75); q = rnd(35, 75); } while(p + q === 90 || 180 - p - q < 20 || 180 - p - q === 90);
  const opts = ["It has no hypotenuse", nm(X, Y), nm(Y, Z), nm(X, Z)];
  return MC({ cat:"py-hyp", q:`In triangle ${X}${Y}${Z}, ∠${X} = ${p}° and ∠${Y} = ${q}°. Which side is the hypotenuse?`, opts, row:true,
    why:() => `∠${Z} = 180° − ${p}° − ${q}° = ${180 - p - q}°. No angle is 90°, so the triangle isn't right-angled and has <b>no hypotenuse</b>.` });
}
/* ---------- the longest side ---------- */
function hLong(level){
  if(level === "sweet") return MC(Object.assign({ cat:"py-long", q:"Which side of a right-angled triangle is always the longest?",
    opts:["The hypotenuse, opposite the right angle", "The side along the bottom", "A side that touches the right angle", "The side that goes straight up"], two:true, why:() => HYPWHY }, hypModel()));
  if(level === "mild") return MC(Object.assign({ cat:"py-long", q:"Why is the hypotenuse always the longest side of a right-angled triangle?",
    opts:["It is opposite the biggest angle, the right angle", "It is always the sloping side", "It touches the right angle", "It is always at the bottom"], two:true,
    why:() => "The angles of a triangle add to 180°. The right angle takes 90°, so each other angle is less than 90°. The biggest angle faces the longest side, so the side facing the right angle (the hypotenuse) is the longest." }, hypModel()));
  if(level === "medium"){
    const t = pick(SMALLT.slice(1)), s = shuffle(t.slice()), u = pick(["cm", "m", "mm"]);
    return MC(Object.assign({ cat:"py-long", q:`A right-angled triangle has sides of ${s.map(v => v + " " + u).join(", ").replace(/, ([^,]*)$/, " and $1")}. Which side is the hypotenuse?`,
      opts:[`${t[2]} ${u}`, `${t[0]} ${u}`, `${t[1]} ${u}`, "You can't tell without a picture"], row:true, keep:false,
      why:() => `The hypotenuse is the longest side: <b>${t[2]} ${u}</b>. (It's opposite the right angle.)` }, hypModel(t)));
  }
  const k = pick([8, 10, 12, 15]);
  return MC({ cat:"py-long", q:`The hypotenuse of a right-angled triangle is ${XV} cm long, and another side is ${k} cm. Which must be true?`,
    opts:[`${XV} &gt; ${k}`, `${XV} &lt; ${k}`, `${XV} = ${k}`, `${XV} could be more or less than ${k}`], row:true,
    why:() => `The hypotenuse is the longest side, so it's longer than any other side: ${XV} &gt; ${k}. (Its square is ${k}² plus another square, so it is more than ${k}².)` });
}
/* ---------- the squares on the sides: areas ---------- */
const SQT = [[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17], [9, 12, 15], [7, 24, 25], [12, 16, 20], [20, 21, 29]];
function hSq(level){
  /* at Medium the side lengths are written beside the sides: no needle-thin triangles (7, 24, 25), or the numbers have no room */
  const t = pick(level === "sweet" ? SQT.slice(0, 4) : level === "medium" ? SQT.filter(u => u[0] / u[1] >= .35) : SQT), sw = Math.random() < .5;
  let a = sw ? t[1] : t[0], b = sw ? t[0] : t[1], c = t[2];
  const ori = level === "sweet" ? ORIG : oriFor("mild");
  /* which square is unknown: the hypotenuse's at Sweet, either at Mild and above */
  const unk = level === "sweet" ? "c" : pick(["c", "c", "a", "b"]);
  if(level === "medium" && Math.random() < .5){
    /* whole sides that aren't a triad: the hypotenuse's square is still a whole number */
    do { a = rnd(3, 9); b = rnd(3, 11); } while(a === b || rootOf(a * a + b * b) != null || Math.min(a, b) / Math.max(a, b) < .35);
    c = Math.sqrt(a * a + b * b);
  }
  const A2 = a * a, B2 = b * b, C2 = rx(a * a + b * b), area = { a:A2, b:B2, c:C2 }[unk];
  const K = { a:"BC", b:"CA", c:"AB" };
  const slipsArea = unk === "c" ? [{ x:Math.abs(A2 - B2), msg:"You took one square from the other. The square on the hypotenuse is the biggest of the three: it's the other two <b>added</b>." }]
    : [{ x:C2 + (unk === "a" ? B2 : A2), msg:"You added. The square on the hypotenuse is the biggest: the square you want is the hypotenuse's square <b>take away</b> the other one." }];
  const why = () => unk === "c" ? `The two smaller squares together make the square on the hypotenuse: ${A2} + ${B2} = <b>${vs(C2)}</b>.`
    : `The square on the hypotenuse is the other two added together, so the missing square is ${vs(C2)} − ${unk === "a" ? B2 : A2} = <b>${area}</b>.`;
  const mdl = sqModel(a, b, unk === "c" ? ["c", "c2"] : [unk, unk + "2"], unk === "c" ? "count" : "squares");
  mdl.hideNums = [area, unk === "c" ? (isInt(c) ? c : null) : (unk === "a" ? a : b)]; mdl.key = "sq:" + [a, b].sort((x, y) => x - y).join(",");
  if(level === "sweet" || level === "mild"){
    const sq = { BC:{ t:unk === "a" ? "?" : String(A2), k:unk === "a" ? "u" : "a" }, CA:{ t:unk === "b" ? "?" : String(B2), k:unk === "b" ? "u" : "b" }, AB:{ t:unk === "c" ? "?" : vs(C2), k:unk === "c" ? "u" : "c" } };
    const pic = PY.sqs({ P:tri2(a, b, ori), ra:"C", sq, aria:"A right-angled triangle with a square on each side and two of the areas written in them" });
    return ONE(Object.assign({ cat:"py-sq", q:`A square is drawn on each side of a right-angled triangle. Two of the areas are shown, in square units. What is the area of the square marked with a ?`,
      pic, ans:area, int:true, slips:slipsArea, pre:"Area =", post:"square units", why }, mdl));
  }
  if(level === "medium"){
    /* the sides are given: square them first */
    const side = { BC:unk === "a" ? null : { t:vs(a), c:"a" }, CA:unk === "b" ? null : { t:vs(b), c:"b" }, AB:unk === "c" ? null : { t:vs(c), c:"c" } };
    const sq = { BC:{ t:unk === "a" ? "?" : "", k:unk === "a" ? "u" : "a" }, CA:{ t:unk === "b" ? "?" : "", k:unk === "b" ? "u" : "b" }, AB:{ t:unk === "c" ? "?" : "", k:unk === "c" ? "u" : "c" } };
    if(unk !== "c" && !isInt(c)) return hSq(level);
    const pic = PY.sqs({ P:tri2(a, b, ori), ra:"C", sq, side, aria:"A right-angled triangle with a square on each side; two side lengths are given" });
    const sl = slipsArea.concat(unk === "c" ? [{ x:(a + b) * (a + b), msg:`Square each side first, then add: ${a}² + ${b}², not (${a} + ${b})².` }, { x:2 * a + 2 * b, msg:`${a}² means ${a} × ${a}, not ${a} × 2.` }] : [{ x:(c - (unk === "a" ? b : a)) ** 2, msg:"Square each side first, then take away." }]);
    return ONE(Object.assign({ cat:"py-sq", q:`The side lengths are in cm. What is the area of the square marked with a ?`, pic, ans:area, int:true, slips:sl, pre:"Area =", post:"cm²",
      why:() => `Square each side: ${unk !== "a" ? `${a}² = ${A2}` : ""}${unk === "c" ? ", " : ""}${unk !== "b" ? `${b}² = ${B2}` : ""}${unk !== "c" ? `, ${vs(c)}² = ${vs(C2)}` : ""}. ` + why() }, mdl));
  }
  /* Spicy: the areas are given; how long is a side? */
  const sq = { BC:{ t:unk === "a" ? "" : String(A2), k:"a" }, CA:{ t:unk === "b" ? "" : String(B2), k:"b" }, AB:{ t:unk === "c" ? "" : vs(C2), k:"c" } };
  const side = { BC:unk === "a" ? { t:"x", c:"u" } : null, CA:unk === "b" ? { t:"x", c:"u" } : null, AB:unk === "c" ? { t:"x", c:"u" } : null };
  const len = { a, b, c }[unk];
  if(!isInt(len)) return hSq(level);
  const pic = PY.sqs({ P:tri2(a, b, ori), ra:"C", sq, side, aria:"A right-angled triangle with a square on each side; two areas are given and a side x is marked" });
  return ONE({ cat:"py-sq", q:`Two of the squares' areas are shown, in cm². How long is the side marked ${XV}?`, pic, ans:len, int:true, pre:`${XV} =`, post:"cm",
    slips:[{ x:area, msg:`That's the area of the square on ${XV}. Its side is the square root: ${XV} = √${area}.` }, { x:Math.sqrt(unk === "c" ? Math.abs(A2 - B2) : C2 + (unk === "a" ? B2 : A2)), msg:unk === "c" ? "Add the two smaller squares: the hypotenuse's square is the biggest." : "Take the square away from the hypotenuse's square, don't add." }],
    why:() => why() + ` Its side is the square root: ${XV} = √${area} = <b>${len}</b> cm.` });
}
/* ---------- the tilted square on a grid ---------- */
function hGrid(level){
  /* Sweet: every corner triangle a whole number (a × b even) */
  const pairs = level === "sweet" ? [[1, 2], [2, 1], [2, 3], [3, 2], [1, 4], [4, 1]] : level === "mild" ? [[1, 4], [4, 1], [2, 4], [3, 4], [4, 3], [2, 5]] : [[3, 5], [5, 3], [4, 5], [2, 6], [5, 4], [3, 6], [1, 6]];
  const [a, b] = pick(pairs), s = a + b, C2 = a * a + b * b, tri = a * b / 2;
  const pic = PY.grid({ a, b, t:"?", aria:`A tilted square on a grid inside a ${s} by ${s} square` });
  const why = () => `The big square is ${s} × ${s} = ${s * s}. Each corner triangle is half of a ${a} by ${b} rectangle: ½ × ${a} × ${b} = ${vs(tri)}. So the tilted square is ${s * s} − 4 × ${vs(tri)} = <b>${C2}</b>. (And ${a}² + ${b}² = ${a * a} + ${b * b} = ${C2}: it's the square on the hypotenuse of each corner triangle.)`;
  const mdl = sqModel(a, b, ["c", "c2"], "count"); mdl.hideNums = [C2, rootOf(C2)]; mdl.key = "g:" + [a, b].sort().join(",");
  const slips = [{ x:s * s - tri, msg:"There are <b>four</b> corner triangles to take away, not one." }, { x:s * s - 4 * a * b, msg:`Each corner triangle is <b>half</b> of a ${a} by ${b} rectangle: ½ × ${a} × ${b}.` }, { x:s * s, msg:"That's the big square. Take the four corner triangles away." }];
  if(level === "sweet" || level === "mild")
    return MULTI(Object.assign({ cat:"py-grid", q:`A square is drawn tilted on a grid of unit squares, inside a ${s} by ${s} square. Find its area: the big square, take away the four corner triangles.`, pic,
      ans:[s * s, tri, C2], labs:["The big square:", "Each corner triangle:", "The tilted square:"], units:["square units", "square units", "square units"],
      slips:[[{ x:2 * s, msg:`The big square is ${s} rows of ${s}: ${s} × ${s}.` }], [{ x:a * b, msg:"A triangle is half of the rectangle around it." }], slips], why }, mdl));
  return ONE(Object.assign({ cat:"py-grid", q:`A square is drawn tilted on a grid of unit squares. What is its area?`, pic, ans:C2, int:true, slips, pre:"Area =", post:"square units", why }, mdl));
}
/* ---------- cut and move: the puzzle (Sweet and Mild) ---------- */
const PUZT = [[3, 4], [4, 3], [2, 5], [5, 2], [3, 6], [6, 3], [4, 7], [2, 3], [3, 5], [4, 6], [5, 7]];
function hPuz(level, kind){
  const [a, b] = pick(PUZT), A2 = a * a, B2 = b * b;
  kind = kind || (Math.random() < .6 ? "num" : "mc");
  const mdl = cutModel(a, b, "apart"); mdl.hideNums = [A2 + B2];
  const qPuz = `Drag the pieces into the purple square, the square on the hypotenuse. Each piece slides without turning.`;
  let it;
  if(kind === "num") it = ONE(Object.assign({ cat:"py-puz", q:`The pieces fill the square on the hypotenuse exactly. The two smaller squares have areas ${A2} and ${B2}. What is the area of the square on the hypotenuse?`,
    ans:A2 + B2, int:true, pre:"Area =", post:"square units", slips:[{ x:Math.abs(A2 - B2), msg:"The pieces of BOTH smaller squares fill it: add the two areas." }, { x:a + b, msg:"Add the areas of the two squares, not the sides." }],
    why:() => `The pieces of the two smaller squares fill the square on the hypotenuse with no gaps and no overlaps, so its area is ${A2} + ${B2} = <b>${A2 + B2}</b>.` }, mdl));
  else it = MC(Object.assign({ cat:"py-puz", q:`The pieces fill the square on the hypotenuse exactly, with no gaps and no overlaps. What does that show?`,
    opts:["The two smaller squares together make the square on the hypotenuse", "The square on the hypotenuse is bigger than the other two together", "The hypotenuse is as long as the other two sides together", "The three squares have the same area"], two:true,
    why:() => "The pieces of the two smaller squares fill the square on the hypotenuse exactly, so its area is the other two areas added: c² = a² + b². That is Pythagoras' theorem." }, mdl));
  it.qPuz = qPuz; it.puzLabels = { a:String(A2), b:String(B2), c:"?", cU:true };
  return withPuz(it, a, b);
}
/* ---------- the theorem in symbols ---------- */
const VARS = [["a", "b", "c"], ["p", "q", "r"], ["x", "y", "z"], ["d", "e", "f"], ["m", "n", "k"], ["s", "t", "u"]];
function hRule(level){
  const t = pick(SMALLT), a = t[0], b = t[1];
  const other = { mq:{ tab:2, a:3, b:4 }, R:derive({ tab:2, a:3, b:4 }), set:sqSet(2), stop:"last", view:"Squares on the sides (another triangle)" };
  if(level === "sweet" || level === "mild"){
    const vs3 = level === "sweet" ? ["a", "b", "c"] : shuffle(pick(VARS.slice(1)));
    const [la, lb, lc] = vs3, P = tri2(a, b, level === "sweet" ? ORIG : oriFor("mild"));
    const labs = { BC:{ t:la, c:"a" }, CA:{ t:lb, c:"b" }, AB:{ t:lc, c:"c" } };
    const I = l => LT(l);
    const opts = [`${I(lc)}² = ${I(la)}² + ${I(lb)}²`, `${I(la)}² = ${I(lb)}² + ${I(lc)}²`, `${I(lc)} = ${I(la)} + ${I(lb)}`, `${I(lc)}² = ${I(la)}² − ${I(lb)}²`].map(M);
    return MC(Object.assign({ cat:"py-rule", q:"Which equation is Pythagoras' theorem for this triangle?", pic:PY.tri({ P, ra:"C", labs, aria:"A right-angled triangle with its sides named by letters" }), opts, two:true,
      why:() => `${I(lc)} is the hypotenuse (opposite the right angle), so its square is the other two squares added: ${M(`${I(lc)}² = ${I(la)}² + ${I(lb)}²`)}.` }, other));
  }
  const L = lettersOf();
  const H = sideNm(L, "AB"), S1 = sideNm(L, "BC"), S2 = sideNm(L, "CA");
  if(level === "medium"){
    const P = tri2(a, b, oriFor("mild"));
    const opts = [`${H}² = ${S1}² + ${S2}²`, `${S1}² = ${H}² + ${S2}²`, `${S2}² = ${S1}² + ${H}²`, `${H} = ${S1} + ${S2}`].map(M);
    return MC(Object.assign({ cat:"py-rule", q:`Which equation is true for triangle ${L.A}${L.B}${L.C}?`, pic:PY.tri({ P, ra:"C", L, aria:`Triangle ${L.A}${L.B}${L.C} with a right angle at ${L.C}` }), opts, two:true,
      why:() => `The right angle is at ${L.C}, so the hypotenuse is ${H}, the side opposite it: ${M(`${H}² = ${S1}² + ${S2}²`)}.` }, other));
  }
  /* Spicy: words only, and the true one may be the theorem rearranged */
  const re = Math.random() < .6;
  const opts = (re ? [`${S1}² = ${H}² − ${S2}²`, `${H}² = ${S1}² − ${S2}²`, `${S1}² = ${H}² + ${S2}²`, `${H} = ${S1} + ${S2}`] : [`${H}² = ${S1}² + ${S2}²`, `${S1}² = ${H}² + ${S2}²`, `${H}² = ${S1}² − ${S2}²`, `${S2} = ${H} − ${S1}`]).map(M);
  return MC({ cat:"py-rule", q:`In triangle ${L.A}${L.B}${L.C}, ∠${L.C} = 90°. Which equation is true?`, opts, two:true,
    why:() => `The hypotenuse is ${H}, opposite the right angle at ${L.C}, so ${M(`${H}² = ${S1}² + ${S2}²`)}.` + (re ? ` Take ${S2}² from both sides: ${M(`${S1}² = ${H}² − ${S2}²`)}.` : "") });
}
/* ---------- the theorem in words ---------- */
function hWords(level){
  const other = cutModel(3, 4, "last", true);
  if(level === "sweet") return MC(Object.assign({ cat:"py-words", q:"Pythagoras' theorem: in a right-angled triangle, the square on the ______ equals the sum of the squares on the other two sides. Which word goes in the gap?",
    opts:["hypotenuse", "shortest side", "side at the bottom", "side next to the right angle"], two:true, why:() => "The square on the <b>hypotenuse</b> (the longest side, opposite the right angle) equals the sum of the squares on the other two sides." }, other));
  if(level === "mild") return MC(Object.assign({ cat:"py-words", q:"Which sentence is Pythagoras' theorem?",
    opts:["In a right-angled triangle, the square on the hypotenuse equals the sum of the squares on the other two sides.", "In a right-angled triangle, the hypotenuse equals the sum of the other two sides.",
      "In a right-angled triangle, the square on the hypotenuse equals the difference of the squares on the other two sides.", "In any triangle, the square on the longest side equals the sum of the squares on the other two sides."], two:false,
    why:() => "It is about the <b>squares</b> on the sides, it only works for a <b>right-angled</b> triangle, and the hypotenuse's square is the other two <b>added</b>." }, other));
  return MC(Object.assign({ cat:"py-words", q:"Which of these is true for every right-angled triangle?",
    opts:["The square on the longest side has the same area as the other two squares together", "The longest side is as long as the other two sides together", "The two shorter sides are the same length", "The square on the hypotenuse is twice the square on a shorter side"], two:false,
    why:() => "The longest side is the hypotenuse; the square on it has the same area as the two smaller squares together. That's Pythagoras' theorem in words." }, other));
}
/* ---------- spot the mistake ---------- */
function hMis(level){
  const n = pick(NAMESP), other = cutModel(3, 4, "last", true);
  const kinds = level === "sweet" || level === "mild" ? ["add", "hyp", "sq", "root"] : ["add", "hyp", "sq", "root", "nora"];
  const k = pick(kinds), t = pick(SMALLT.slice(0, 5)), [a, b, c] = t;
  if(k === "add") return MC(Object.assign({ cat:"py-tmis", q:`${n} says: “The two shorter sides are ${a} cm and ${b} cm, so the hypotenuse is ${a} + ${b} = ${a + b} cm.” What went wrong?`,
    opts:[`${n} added the sides. Add their squares: ${a}² + ${b}² = ${c * c}, so the hypotenuse is √${c * c} = ${c} cm.`, `${n} should have taken ${a} from ${b}.`, `Nothing: the hypotenuse is ${a + b} cm.`, `${n} should have multiplied: ${a} × ${b}.`], two:false,
    why:() => `Pythagoras adds the <b>squares</b> of the sides, not the sides: ${a}² + ${b}² = ${a * a} + ${b * b} = ${c * c}, and √${c * c} = ${c}.` }, other));
  if(k === "hyp") return MC(Object.assign({ cat:"py-tmis", q:`A right-angled triangle has sides ${a}, ${b} and ${c}. ${n} writes ${M(`${b}² = ${a}² + ${c}²`)}. What went wrong?`,
    opts:[`${b} isn't the hypotenuse: ${c} is the longest side, so ${M(`${c}² = ${a}² + ${b}²`)}.`, `${n} should have used ${M(`${a}² = ${b}² + ${c}²`)}.`, `Nothing: any side can go on its own.`, `${n} should have added the sides, not their squares.`], two:false,
    why:() => `The hypotenuse goes on its own: it's the longest side, ${c}, so ${M(`${c}² = ${a}² + ${b}²`)} (${c * c} = ${a * a} + ${b * b}).` }, other));
  if(k === "sq") return MC(Object.assign({ cat:"py-tmis", q:`${n} works out the square on a side of ${a} cm as ${a}² = ${2 * a}. What went wrong?`,
    opts:[`${a}² means ${a} × ${a} = ${a * a}, not ${a} × 2.`, `${a}² means ${a} + ${a} = ${2 * a}: nothing is wrong.`, `${a}² means ${a} × 10.`, `${n} should have halved ${a}.`], two:false,
    why:() => `Squaring means multiplying a number by itself: ${a}² = ${a} × ${a} = ${a * a}. It's the area of a square with side ${a}.` }, other));
  if(k === "root") return MC(Object.assign({ cat:"py-tmis", q:`${n} finds the hypotenuse of a triangle with shorter sides ${a} and ${b}: “${a}² + ${b}² = ${a * a} + ${b * b} = ${c * c}, so the hypotenuse is ${c * c}.” What went wrong?`,
    opts:[`${c * c} is the area of the square on the hypotenuse. Its side is √${c * c} = ${c}.`, `${n} should have taken ${a * a} from ${b * b}.`, `Nothing: the hypotenuse is ${c * c}.`, `${n} should have halved ${c * c}.`], two:false,
    why:() => `${c * c} is the hypotenuse <b>squared</b>. Undo the square: the hypotenuse is √${c * c} = ${c}.` }, other));
  const s = pick([[5, 6, 7], [4, 6, 8], [6, 7, 9], [3, 5, 6]]);
  return MC({ cat:"py-tmis", q:`A triangle has sides ${s[0]} cm, ${s[1]} cm and ${s[2]} cm, and no right angle. ${n} uses Pythagoras: ${s[2]}² = ${s[0]}² + ${s[1]}², so ${s[2] * s[2]} = ${s[0] * s[0] + s[1] * s[1]}. What went wrong?`,
    opts:["Pythagoras' theorem only works for a right-angled triangle.", `${n} should have used ${s[0]}² = ${s[1]}² + ${s[2]}².`, `${n} squared the sides instead of doubling them.`, "Nothing: it works for every triangle."], two:false,
    why:() => `The theorem is about right-angled triangles. Here ${s[2] * s[2]} isn't ${s[0] * s[0] + s[1] * s[1]}, which shows the triangle has no right angle.` });
}
/* ---------- in context: which length is the hypotenuse, which equation (Medium and Spicy) ---------- */
function hCtx(level){
  const g4 = gen4({ side:"mix", num:"triad", ctx:"ctx", dp:1 }), R = g4.R, c = R.ctx, T = R.T;
  const nm = { c:{ ladder:"the ladder", ramp:"the ramp", kite:"the string", tv:"the diagonal", gate:"the brace" }[c.id], h:{ ladder:"the distance from the wall to the foot", ramp:"the distance along the ground", kite:"the distance along the ground", tv:"the width", gate:"the width" }[c.id], v:{ ladder:"the height up the wall", ramp:"the height it rises", kite:"the height of the kite", tv:"the height", gate:"the height" }[c.id] };
  const text = `${c.intro} ${R.known.map(r => c.fact[r](vs(T[r]))).join(" ")}`;
  if(level === "medium" && Math.random() < .5){
    return MC(Object.assign({ cat:"py-cthm", q:`${text} Which length is the hypotenuse of the right-angled triangle?`, opts:[cap(nm.c), cap(nm.h), cap(nm.v), "There isn't one"], two:true, ctx:"c:" + c.id,
      why:() => `The right angle is between ${nm.h} and ${nm.v}, so the hypotenuse, opposite it, is <b>${nm.c}</b>.` }, model4(g4, "sketch")));
  }
  const u = R.u, K = r => r === R.unk ? XV : vs(T[r]);
  const right = R.unk === "c" ? `${K("c")}² = ${K("h")}² + ${K("v")}²` : `${K("c")}² = ${K("h")}² + ${K("v")}²`;
  const k2 = R.unk === "c" ? null : R.known[1];
  const opts = [M(right), M(R.unk === "c" ? `${K("h")}² = ${XV}² + ${K("v")}²` : `${XV}² = ${vs(T.c)}² + ${vs(T[k2])}²`), M(R.unk === "c" ? `${XV} = ${K("h")} + ${K("v")}` : `${XV} = ${vs(T.c)} − ${vs(T[k2])}`),
    M(R.unk === "c" ? `${XV}² = ${K("h")}² − ${K("v")}²` : `${vs(T[k2])}² = ${XV}² + ${vs(T.c)}²`)];
  return MC(Object.assign({ cat:"py-cthm", q:`${text} ${XV} ${u} is ${nm[R.unk]}. Which equation is true?`, opts, two:true, ctx:"c:" + c.id,
    why:() => `The hypotenuse is ${nm.c} (opposite the right angle), so its square is the other two squares added: ${M(right)}.` }, model4(g4, "sketch")));
}
