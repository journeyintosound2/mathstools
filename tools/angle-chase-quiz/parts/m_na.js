/* =====================================================================
   NAMING AND ANGLES AT A POINT — the tool's tabs 1, 2 and 3: name an
   angle with three letters (choose the name at Sweet, write it from
   Mild), what the marks say, angles that make a right angle, a straight
   line or a full turn, lines that cross, and lines that only look as if
   they do.
   ===================================================================== */
const NAME3 = ["fig", "corner", "trace", "back"];
const V1 = "Name it", V2 = "Angles at a point", V3 = "Lines that cross";
/* ---------- names ---------- */
const nameFigs = level => lvAt(level, [["rays", "cross", "tri"], ["par", "cross", "tri", "rays"], ["par", "par", "rays", "cross"], ["par", "rays", "cross"]]);
const cornerWhy = R => `The middle letter is the corner. ${AN(R.nm)} has its corner at ${PTS(R.nm[1])}, and its arms go out to ${PTS(R.nm[0])} and ${PTS(R.nm[2])}.`;
function aFind(level){
  const figs = nameFigs(level), q = tryQ(() => AC.make1("find"), q => figs.includes(q.fig) && q.show.length === 4); if(!q) return null;
  const R = AC.derive(q), whys = q.show.map((c, i) => { if(i + 1 === R.num) return null; const n = AC.nameOf(R.fig.cand[c]); return `Angle ${i + 1} is ${AN(n)}${n[1] !== R.nm[1] ? `: its corner is at ${PTS(n[1])}` : ""}.`; });
  const tapG = E0 => E0.G.hits.slice().sort((a, b) => a.v - b.v).map(h => ({ V:h.V, a0:h.a0, t:h.t, r:h.rr, hr:h.r }));
  return MC({ cat:"an-find", mq:q, R, same:true, start:"fig", stop:"corner", view:V1, only:NAME3, tapG, key:"find" + q.fig,
    q:`Which angle is ${AN(R.nm)}? Click it, or choose its number.`, pic:ePic(q, R, "card", { H:290, over:E0 => tapSVG(tapG(E0), null, E0.G.u) }), opts:["1", "2", "3", "4"], right:R.num - 1, whys, keep:true, row:true, why:() => cornerWhy(R) });
}
/* a shaded angle to name: from four names at Sweet, written from Mild */
function nameQ1(level, ok){
  const figs = nameFigs(level); return tryQ(() => AC.make1("name"), q => {
    if(!figs.includes(q.fig)) return false; const R = AC.derive(q); if(ok && !ok(R, q)) return false;
    /* from Medium the angle has others inside it or beside it, so the corner's letter alone won't do */
    return LVN[level] < 2 || !R.one;
  });
}
function aName(level){
  const q = nameQ1(level); if(!q) return null;
  const R = AC.derive(q), pic = ePic(q, R, "card", { H:290 });
  if(level === "sweet") return MC({ cat:"an-name", mq:q, R, same:true, start:"fig", stop:"corner", view:V1, only:NAME3, key:"name" + q.fig, pic, q:"Which name fits the shaded angle?", opts:[R.nm].concat(R.opts.filter(o => o !== R.nm)).map(o => AN(o)), row:true,
    whys:[null].concat(R.opts.filter(o => o !== R.nm).map(o => o[1] !== R.nm[1] ? `${AN(o)} has its corner at ${PTS(o[1])}. The shaded angle’s corner is at ${PTS(R.nm[1])}.` : `${AN(o)} has the right corner, but its arms go to ${PTS(o[0])} and ${PTS(o[2])}.`)), why:() => cornerWhy(R) });
  return NAMEIT({ cat:"an-name", mq:q, R, same:true, start:"fig", stop:"corner", view:V1, only:NAME3, key:"name" + q.fig, pic, q:"Name the shaded angle with three letters.", fig:R.fig, nm:R.nm, one:R.one,
    why:() => `${cornerWhy(R)} ${AN(R.other)} is the same angle.` });
}
/* is one letter enough? */
function aOne(level){
  const yes = Math.random() < .5, q = tryQ(() => AC.make1("name"), q => AC.derive(q).one === yes && (yes ? q.fig === "tri" : q.fig !== "rays" || LVN[level] < 2)); if(!q) return null;
  const R = AC.derive(q), v = R.nm[1];
  return MC({ cat:"an-one", mq:q, R, same:true, start:"fig", stop:"corner", view:V1, only:["fig", "corner", "one"], key:"one", pic:ePic(q, R, "card", { H:290 }), q:`Could we just call the shaded angle ${AN(v)}?`,
    opts:yes ? [`Yes: only one angle has its corner at ${PTS(v)}`, `No: more than one angle has its corner at ${PTS(v)}`, "No: an angle’s name always needs three letters"] : [`No: more than one angle has its corner at ${PTS(v)}`, `Yes: ${PTS(v)} is its corner`, `Yes: only one angle has its corner at ${PTS(v)}`],
    whys:yes ? [null, `Look at ${PTS(v)} again.`, "One letter will do when there is only one angle at that corner."] : [null, `${PTS(v)} is its corner, but it is the corner of other angles too.`, `Look at ${PTS(v)} again.`],
    why:() => yes ? `There is only one angle at ${PTS(v)}, so ${AN(v)} says which angle we mean.` : `There is more than one angle at ${PTS(v)}, so ${AN(v)} doesn’t say which one we mean. ${AN(R.nm)} does.` });
}
/* what the marks say */
function aMarks(level){
  const par = Math.random() < .5, q = tryQ(() => AC.make1("name"), q => par ? q.fig === "par" : q.fig === "cross" && q.e); if(!q) return null;
  const R = AC.derive(q), say = early(level), w = (s, t) => `<span class="nw">${s}</span>${say ? ` (${t})` : ""}`, scn = { skip:["T", "TL"] };
  return MC({ cat:"an-marks", mq:q, R, same:true, start:"fig", stop:"fig", only:["fig", "marks"], key:"marks" + (par ? "p" : "r"), pic:ePic(q, R, "card", { H:290, scn }), scn, view:V1, q:"What do the marks on this figure tell us?", two:!say,
    opts:par ? [w("AB ∥ CD", "AB is parallel to CD"), w("AB = CD", "AB and CD are the same length"), w("AB ⊥ CD", "AB is perpendicular to CD"), w("EF ∥ AB", "EF is parallel to AB")]
      : [w("OE ⊥ AB", "OE is perpendicular to AB"), w("OE ∥ AB", "OE is parallel to AB"), w("OE = AB", "OE and AB are the same length"), w("CD ⊥ AB", "CD is perpendicular to AB")],
    whys:par ? [null, "Equal lengths are marked with small dashes across the lines, not with arrowheads.", "⊥ means at right angles. A small square marks a right angle.", "The arrowheads are on AB and CD, not on EF."] : [null, "Arrowheads mark parallel lines. This is a small square.", "Equal lengths are marked with small dashes across the lines.", "The small square is between OE and AB, not at CD."],
    why:() => par ? `Matching arrowheads mean the lines are parallel: ${NB("AB ∥ CD")}.` : `The small square marks a right angle between OE and AB: ${NB("OE ⊥ AB")}.` });
}

/* ---------- angles at a point ---------- */
const GSAY = R => { const L = R.L; return R.kind === "line" ? `${L[0]}O${L[L.length - 1]} is a straight line. ` : R.kind === "right" ? `${AN(L[0] + "O" + L[L.length - 1])} is a right angle. ` : ""; };
const TMAKE = { right:"A right angle, 90°", line:"A straight line, 180°", turn:"A full turn, 360°" };
/* what do they make together? */
function pMake(level){
  const kind = pick(["right", "line", "line", "turn"]), q = tryQ(() => AC.make2(kind), q => q.x.length === 1 && q.parts.length >= (kind === "right" ? 2 : 3)); if(!q) return null;
  const R = AC.derive(q), k = Object.keys(TMAKE);
  return MC({ cat:"an-make", mq:q, R, same:true, start:"fig", stop:"turn", scn:{ skip:["totL"] }, view:V2, only:["fig", "turn"], key:"make", pic:ePic(q, R, "card", { H:280 }), q:"Put together, what do the marked angles make?", opts:k.map(z => TMAKE[z]), right:k.indexOf(kind), keep:true, why:() => A_RS[R.r].full });
}
/* round a point, do some of the angles make a straight line on their own? Then that reason would work too */
const halfTurn = q => { const p = q.parts, n = p.length; for(let i = 0; i < n; i++){ let s = 0; for(let j = 0; j < n - 1; j++){ s += p[(i + j) % n]; if(Math.abs(s - 180) < 4) return true; } } return false; };
/* find x: a value and its reason */
function pMiss(level, kind0, two){
  const kind = kind0 || pick(["line", "turn", "right"]), n0 = { right:[2, 2, 3, 3], line:[2, 3, 3, 3], turn:[3, 3, 4, 4] }[kind][LVN[level]], eq = !!two;
  const q = tryQ(() => AC.make2(kind), q => q.x.length === (eq ? 2 : 1) && (q.parts.length === n0 || (eq && q.parts.length >= 3) || (level === "mild" && kind === "turn" && q.parts.length === 2)) && (level !== "sweet" || q.parts.every(mult5)) && !(kind === "turn" && halfTurn(q)), 6000); if(!q) return null;
  const R = AC.derive(q), T = R.total, r = R.r, ks = R.ks, terms = R.parts.map((p, i) => R.x.includes(i) ? AC.LV("x", "cUnk") : AC.DG(p)).join(" + ");
  const slips = eq ? [{ x:T - ks, msg:`That is both of the angles marked ${LT("x")} together. Share it equally.` }, { x:ks / 2, msg:`Take the angles you know away from ${T}° first. Then share what is left.` }] : [];
  const reflex = kind === "turn" && R.n === 2;
  return CH({ cat:eq ? "an-two" : "an-miss", level, noPar:true, mq:q, R, maskV:{ x:"x" }, start:"fig", stop:"turn", scn:{ skip:["totL"] }, view:V2, key:"miss" + kind + (eq ? 2 : ""), pic:ePic(q, R, "card", { H:280 }),
    q:`${GSAY(R)}${eq ? `The two angles marked ${LT("x")} are equal. ` : ""}Find ${LT("x")}${reflex && R.val > 180 ? ", the bigger angle" : ""}.`,
    rows:[{ name:"x", ans:R.val, r, used:eq ? null : R.known, slips }], why:() => eq ? [`${terms} = ${T}°${WHYQ(A_RS[r].w())}`, `2${AC.LV("x")} = ${T}° − ${AC.DG(ks)} = ${AC.DG(T - ks)}`, `${AC.LV("x")} = ${AC.DG(R.val)}`]
      : [`${terms} = ${T}°${WHYQ(A_RS[r].w())}`, `${AC.LV("x")} = ${T}° − ${AC.DG(ks)} = ${AC.DG(R.val)}`] });
}
/* complementary and supplementary, in words */
function pComp(level){
  const c = Math.random() < .5, T = c ? 90 : 180; let a; do { a = rnd(12, T - 12); if(level === "sweet") a = Math.round(a / 5) * 5; } while(a === T / 2 || (level !== "sweet" && a % 10 === 0));
  const w = c ? "complementary" : "supplementary", n = c ? "complement" : "supplement", ask = Math.random() < .5;
  return CH({ cat:"an-comp", level, noPar:true, key:"comp", q:ask ? `${LT("x")} and ${a}° are ${w} angles. Find ${LT("x")}.` : `${LT("x")} is the ${n} of ${a}°. Find ${LT("x")}.`, rows:[{ name:"x", ans:T - a, r:c ? "comp" : "supp", used:[a] }],
    why:() => [LINE("x", `${T}° − ${a}°`, T - a, `${w} angles`)] });
}
function pSort(level){
  const mk = T => { let a; do { a = rnd(14, T - 14); } while(Math.abs(a - T / 2) < 3); return [a, T - a]; };
  const c = mk(90), s = mk(180), odd = pick([[() => { const a = rnd(35, 80); return [a, 100 - a > 5 ? 100 - a : 110 - a]; }], [() => { const a = rnd(60, 150); return [a, 200 - a]; }], [() => { const a = rnd(110, 200); return [a, 360 - a]; }]])[0]();
  const c2 = mk(90), s2 = mk(180), row = ([a, b]) => `${a}° and ${b}°`, rows = [[row(c), "c"], [row(s), "s"], [row(odd), "n"], pick([[row(c2), "c"], [row(s2), "s"]])];
  if(new Set(rows.map(r => r[0])).size < 4) return null;
  return SORTQ({ cat:"an-sort", key:"sort", q:"Complementary, supplementary or neither? Choose for each pair.", what:"pair", nudge:"Add each pair.", why:() => `Complementary angles add to 90°: ${row(c)}. Supplementary angles add to 180°: ${row(s)}. ${cap(row(odd))} add to ${odd[0] + odd[1]}°, so they are neither.` }, rows, [["c", "Complementary"], ["s", "Supplementary"], ["n", "Neither"]]);
}

/* ---------- lines that cross ---------- */
const crossQ = (level, i) => tryQ(() => AC.make3("cross"), q => (level !== "sweet" || mult5(q.g)) && (i == null || q.i === i));
/* click the angle that is vertically opposite */
function vTap(level){
  const q = crossQ(level); if(!q) return null;
  q.h = rnd(-14, 14); const R = AC.derive(q), order = shuffle([1, 2, 3]), names = ["y", "x", "z"];          /* going round from the given angle: y, x, z */
  const at = j => order[(j - q.i + 4) % 4 - 1], num = { y:at((q.i + 1) % 4), x:at((q.i + 2) % 4), z:at((q.i + 3) % 4) };
  const scn = { skip:["s*L"], say:{}, col:{} }; for(let j = 0; j < 4; j++){ scn.say["s" + j + "L"] = ""; if(j !== q.i) scn.col["s" + j] = { c:"#94a3b8", fillA:"rgba(148,163,184,.12)" }; }
  scn.skip = [];
  const tapG = E0 => names.map(n => { const h = E0.G.hits.find(z => z.v === n); return { V:h.V, a0:h.a0, t:h.t, r:h.rr, hr:h.r, n:num[n], id:num[n] }; }).sort((a, b) => a.id - b.id);
  return MC({ cat:"an-vert", mq:q, R, same:true, start:"fig", stop:"fig", scn, view:V3, only:["fig", "half"], tapG, key:"vtap", q:"AB and CD are straight lines. Which angle is <b>vertically opposite</b> the blue angle? Click it, or choose its number.",
    pic:ePic(q, R, "card", { H:280, scn, over:E0 => tapSVG(tapG(E0), null, E0.G.u) }), opts:["1", "2", "3"], right:num.x - 1, keep:true, row:true,
    whys:[1, 2, 3].map(n => n === num.x ? null : `Angle ${n} is beside the blue angle: together they make a straight line.`), why:() => "Vertically opposite angles are opposite each other where two straight lines cross. They share only the corner." });
}
/* one angle given: find the others, n of them */
function vVert(level, n){
  const q = crossQ(level); if(!q) return null;
  const R = AC.derive(q), g = R.val, s = R.sup, only = n === 1 && Math.random() < .4;
  const X = { key:"x", name:"x", ans:g, r:"vert", used:[g] }, Y = { key:"y", name:"y", ans:s, r:"line", used:[g] }, Z = { key:"z", name:"z", ans:s, r:"vert", used:[s], avoid:["line", "point"] };
  const rows = only ? [Y] : [X, Y, Z].slice(0, n), W = { x:LINE("x", "", g, "vertically opposite angles"), y:LINE("y", `180° − ${g}°`, s, "angles on a straight line"), z:LINE("z", "", s, "vertically opposite angles") };
  const names = rows.map(r => LT(r.name));
  /* only the letters the question asks for are on the figure */
  const say = {}; ["x", "y", "z"].forEach(k => { if(!rows.some(r => r.name === k)) say["s" + R.idx[k] + "L"] = ""; });
  const col = {}; ["x", "y", "z"].forEach(k => { if(!rows.some(r => r.name === k)) col["s" + R.idx[k]] = { c:"#cbd5e1", fillA:"rgba(255,255,255,0)" }; });
  const scn = { say, col }, only2 = only ? ["fig", "y"] : ["fig", "half"].concat(n > 1 ? ["why", "y"] : [], n > 2 ? ["z"] : []);
  return CH({ cat:"an-cross", level, noPar:true, mq:q, R, maskV:{ x:"x", y:"y", z:"z" }, scn, scn2:scn, only:only2, start:"fig", stop:only ? "fig" : "half", view:V3, key:"cross" + n, pic:ePic(q, R, "card", { H:280, scn }), q:`AB and CD are straight lines that cross. Find ${andJ(names)}.`, rows, why:() => rows.map(r => W[r.name]) });
}
/* the sum of two vertically opposite angles is given (Spicy) */
function vSum(level){
  const q = crossQ(level, 0); if(!q) return null;
  const R = AC.derive(q), g = R.val, s = R.sup, scn = { say:{ s0L:"", s1L:"", s2L:"", s3L:"" }, col:{} }; [0, 1, 2, 3].forEach(i => { scn.col["s" + i] = i % 2 ? { c:"#cbd5e1", fillA:"rgba(255,255,255,0)" } : { c:"#2563eb", fillA:"rgba(37,99,235,.16)" }; });
  return CH({ cat:"an-cross", level, noPar:true, mq:q, R, scn, only:["fig", "half", "y"], start:"fig", stop:"fig", view:V3, key:"vsum", pic:ePic(q, R, "card", { H:280, scn }), q:`AB and CD are straight lines that cross. The two shaded angles add to ${2 * g}°. Find the size of one shaded angle, then the size of one of the other two.`,
    rows:[{ key:"a", name:"one shaded angle", ans:g, r:"vert", slips:[{ x:2 * g, msg:"That is both of them together. They are equal, so share it between the two." }, { x:180 - g, msg:"The two shaded angles are equal, and together they are the total you are given." }, { x:180 - 2 * g, msg:"The two shaded angles are equal: share their total between the two." }], hint:"The two shaded angles are opposite each other, so how do their sizes compare?" },
      { key:"b", name:"one of the others", ans:s, r:"line", used:[g] }], why:() => [`${AC.DG(2 * g)} ÷ 2 = ${AC.DG(g)}${WHYQ("vertically opposite angles")}`, `180° − ${AC.DG(g)} = ${AC.DG(s)}${WHYQ("angles on a straight line")}`] });
}
/* four arms, but one "line" bends */
function vBent(level){
  const q = tryQ(() => AC.make3("bent"), q => Math.abs(q.d) <= (level === "spicy" ? 16 : 22) && Math.abs(q.d) >= 12); if(!q) return null;
  const R = AC.derive(q);
  return CH({ cat:"an-bent", level, noPar:true, mq:q, R, maskV:{ x:"x" }, start:"fig", stop:"ext", view:V3, key:"bent", pic:ePic(q, R, "card", { H:280 }), q:`AB is a straight line. Find ${LT("x")}.`,
    stepT:{ ext:["Is it a straight line?", "AB is a straight line. Is DOC? Carry DO on past O and see."] },
    rows:[{ name:"x", ans:R.x, r:"line", used:[R.w], slips:[{ x:R.g, msg:`${LT("x")} looks as if it is vertically opposite ${R.g}°, but DOC isn’t a straight line: it bends at O.` }] }],
    why:() => [`${AC.LV("x", "cUnk")} + ${AC.DG(R.w)} = 180°${WHYQ("angles on a straight line")}`, `${AC.LV("x")} = 180° − ${AC.DG(R.w)} = ${AC.DG(R.x)}`] });
}

/* ---------- in context: sketch it first ---------- */
function kCtx(level, i0){
  const K = [
    () => { const a = rnd(96, 134); return { q:`A laptop sits on a table. Its screen is open at ${a}° to the keyboard. What is the angle between the back of the screen and the table behind it?`, ans:180 - a, r:"line", u:[a], w:"the angle", l:`180° − ${a}°` }; },
    () => { let a, b, c; do { a = rnd(4, 9) * 10; b = rnd(8, 19) * 5; c = rnd(8, 21) * 5; } while(360 - a - b - c < 40 || new Set([a, b, c]).size < 3); return { q:`A pizza is cut from its centre. Slices of ${a}°, ${b}° and ${c}° have been eaten. What is the angle of the part that is left?`, ans:360 - a - b - c, r:"point", u:[a, b, c], w:"the angle", l:`360° − ${a}° − ${b}° − ${c}°` }; },
    () => { const a = rnd(24, 68); return { q:`Two straight blades cross at the screw of a pair of scissors. The blades are open at ${a}°. What is the angle between the two handles?`, ans:a, r:"vert", u:[a], w:"the angle", l:"" }; },
    () => { const a = rnd(23, 67); return { q:`A door is hinged in the corner of a room, where two walls meet at a right angle. The door is ${a}° from one wall. What is its angle to the other wall?`, ans:90 - a, r:"right", u:[a], w:"the angle", l:`90° − ${a}°` }; },
    () => { let a; do { a = rnd(48, 132); } while(Math.abs(a - 90) < 9); return { q:`Two straight roads cross. The angle at one corner is ${a}°. What is the angle at the corner next to it?`, ans:180 - a, r:"line", u:[a], w:"the angle", l:`180° − ${a}°` }; },
    () => { let a, b; do { a = rnd(105, 140); b = rnd(100, 145); } while(a === b || 360 - a - b < 85); return { q:`Three blades of a wind turbine meet at the centre. A child’s drawing shows two of the angles between them as ${a}° and ${b}°. What is the third angle?`, ans:360 - a - b, r:"point", u:[a, b], w:"the angle", l:`360° − ${a}° − ${b}°` }; }
  ];
  const i = i0 == null ? rnd(0, K.length - 1) : i0, z = K[i]();
  return CH({ cat:"an-ctx", level, noPar:true, key:"ctx" + i, q:`${z.q} Sketch it first.`, tail:" Give the reason too.", rows:[{ key:"a", name:z.w, ans:z.ans, r:z.r, used:z.u }], why:() => [`${z.l ? z.l.replace(/(\d+)°/g, (m, d) => AC.DG(+d)) + " = " : ""}${AC.DG(z.ans)}${WHYQ(A_RS[z.r].w())}`] });
}

/* ---------- spot the mistake ---------- */
const CLAIM = (who, t) => `<span class="claim">${who} says: “${t}”</span>`;
function aMis(level, k0){
  const who = pick(NAMESP), kinds = lvAt(level, [["name", "beside", "total"], ["name", "beside", "total", "comp"], ["beside", "bent", "comp", "one"], ["bent", "one", "beside", "part"]]), k = k0 || pick(kinds), base = { cat:"an-mis", key:"mis" + k };
  if(k === "name"){
    const q = nameQ1("mild"); if(!q) return null; const R = AC.derive(q), n = R.nm, bad = n[1] + n[0] + n[2];
    return MC(Object.assign(base, { mq:q, R, same:true, start:"fig", stop:"fig", only:NAME3, view:V1, pic:ePic(q, R, "card", { H:280 }), q:`${CLAIM(who, `The shaded angle is ${AN(bad)}.`)}What should ${who} change?`,
      opts:[`Put the corner’s letter in the middle: ${AN(n)}`, "Nothing: the letters can go in any order", "Put the letters in alphabetical order", "Use one letter: angles never need three"], whys:[null, `The middle letter is the corner. ${AN(bad)} would have its corner at ${PTS(bad[1])}.`, "The order comes from the figure, not from the alphabet.", "One letter works only when there is one angle at that corner."], why:() => cornerWhy(R) }));
  }
  if(k === "beside"){
    const q = crossQ(level), R = q && AC.derive(q); if(!R) return null; const g = R.val, scn = { say:{ ["s" + R.idx.x + "L"]:"", ["s" + R.idx.z + "L"]:"" }, col:{ ["s" + R.idx.x]:{ c:"#cbd5e1", fillA:"rgba(255,255,255,0)" }, ["s" + R.idx.z]:{ c:"#cbd5e1", fillA:"rgba(255,255,255,0)" } } };
    return MC(Object.assign(base, { mq:q, R, same:true, start:"fig", stop:"fig", scn, scn2:scn, only:["fig", "y"], view:V3, pic:ePic(q, R, "card", { H:280, scn }), q:`${CLAIM(who, `${LT("y")} = ${g}°, because vertically opposite angles are equal.`)}What went wrong?`,
      opts:[`${LT("y")} is beside ${g}°, not opposite it: ${LT("y")} = ${180 - g}°`, "Nothing: all angles where lines cross are equal", `Vertically opposite angles add to 90°: ${LT("y")} = ${g < 90 ? 90 - g : g - 90}°`, `Vertically opposite angles add to 360°: ${LT("y")} = ${360 - g}°`],
      whys:[null, "Only the opposite ones are equal. The ones beside each other add to 180°.", "Vertically opposite angles are equal.", "Vertically opposite angles are equal."], why:() => `${LT("y")} and ${g}° are side by side on a straight line, so they add to 180°.` }));
  }
  if(k === "total" || k === "part"){
    const q = tryQ(() => AC.make2("line"), q => q.parts.length === 3 && q.x.length === 1 && (level !== "sweet" || q.parts.every(mult5)) && 180 - q.parts.filter((p, i) => i !== q.x[0])[0] !== q.parts[q.x[0]]); if(!q) return null;
    const R = AC.derive(q), [a, b] = R.known, bad = k === "total" ? 360 - R.ks : 180 - a;
    return MC(Object.assign(base, { mq:q, R, same:true, start:"fig", stop:"fig", view:V2, pic:ePic(q, R, "card", { H:280 }), q:`${CLAIM(who, `${LT("x")} = ${k === "total" ? 360 : 180}° − ${k === "total" ? R.ks : a}° = ${bad}°.`)}What went wrong?`,
      opts:k === "total" ? [`The angles make a straight line, so they add to 180°: ${LT("x")} = ${R.val}°`, "Nothing: angles at a point add to 360°", `The angles make a right angle, so they add to 90°`, `${LT("x")} should be ${R.ks}°, the total of the other two`] : [`${b}° has to be taken away as well: ${LT("x")} = ${R.val}°`, "Nothing: angles on a straight line add to 180°", `They should add to 360°: ${LT("x")} = ${360 - R.ks}°`, `${LT("x")} should be ${R.ks}°, the total of the other two`],
      whys:k === "total" ? [null, "360° is a full turn. These angles are all on one side of a straight line.", "A right angle is only half of a straight line.", "The three angles together make the straight line."] : [null, `All three angles together make 180°, not just ${LT("x")} and ${a}°.`, "360° is a full turn. These are on one side of a straight line.", "The three angles together make the straight line."], why:() => `${R.parts.map((p, i) => R.x.includes(i) ? LT("x") : p + "°").join(" + ")} = 180° (angles on a straight line).` }));
  }
  if(k === "comp"){
    let a; do { a = rnd(18, 72); } while(a === 45);
    return MC(Object.assign(base, { q:`${CLAIM(who, `The complement of ${a}° is ${180 - a}°.`)}What went wrong?`, opts:[`That is the supplement. The complement is ${90 - a}°`, "Nothing: they add to 180°", `The complement is ${360 - a}°`, `The complement is ${a}°: they are equal`], whys:[null, "Complementary angles add to 90°.", "Complementary angles add to 90°, not 360°.", "Complementary angles add to 90°. They aren’t equal unless both are 45°."], why:() => "Complementary angles add to 90°. Supplementary angles add to 180°." }));
  }
  if(k === "bent"){
    const q = tryQ(() => AC.make3("bent"), q => Math.abs(q.d) <= 20); if(!q) return null; const R = AC.derive(q);
    return MC(Object.assign(base, { mq:q, R, same:true, start:"fig", stop:"fig", view:V3, pic:ePic(q, R, "card", { H:280 }), q:`AB is a straight line.${CLAIM(who, `${LT("x")} = ${R.g}°, because vertically opposite angles are equal.`)}What went wrong?`,
      opts:[`DOC isn’t a straight line, so they aren’t vertically opposite: ${LT("x")} = ${R.x}°`, "Nothing: they are opposite each other, so they are equal", `Vertically opposite angles add to 180°: ${LT("x")} = ${180 - R.g}°`, `${LT("x")} should be ${R.w}°, the angle beside it`],
      whys:[null, "Being opposite isn’t enough: both lines have to be straight.", "Vertically opposite angles are equal. But are these vertically opposite?", `${LT("x")} and ${R.w}° are on a straight line. They add to 180°.`], why:() => `${LT("x")} and ${R.w}° are on the straight line AB, so ${NB(`x = 180° − ${R.w}°`).replace("x", LT("x"))} = ${R.x}°.` }));
  }
  /* one letter where three are needed */
  const q = nameQ1("medium"); if(!q) return null; const R = AC.derive(q), v = R.nm[1];
  return MC(Object.assign(base, { mq:q, R, same:true, start:"fig", stop:"fig", only:["fig", "corner", "one"], view:V1, pic:ePic(q, R, "card", { H:280 }), q:`${CLAIM(who, `The shaded angle is ${AN(v)}.`)}Why isn’t that enough?`,
    opts:[`More than one angle has its corner at ${PTS(v)}`, `${PTS(v)} isn’t the corner of the shaded angle`, "An angle’s name always needs three letters", "It needs its size in degrees as well"], whys:[null, `${PTS(v)} is its corner. But look at what else is there.`, "One letter is enough when there is only one angle at that corner.", "A name doesn’t need a size."], why:() => `${AN(v)} could be any of the angles at ${PTS(v)}. ${AN(R.nm)} says which one.` }));
}
