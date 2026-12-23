/* =====================================================================
   PARALLEL LINES — the tool's tabs 4 and 5: name a pair of angles, click
   the partner of an angle, find x with a reason (or say that it can't be
   found, because nothing says the lines are parallel), all of the angles
   from one of them, are the lines parallel?, what would make them
   parallel, and which two of three lines are.
   ===================================================================== */
const V4 = "A line across two lines", V5 = "Are they parallel?";
const PSAYQ = { corr:"Corresponding angles sit in the same position at the two crossings.", alt:"Alternate angles are between the two lines, on opposite sides of the transversal (the line that crosses them).", coint:"Co-interior angles are between the two lines, on the same side of the transversal (the line that crosses them).", vert:"Vertically opposite angles are opposite each other where two straight lines cross." };
const PN = k => AC.PNM[k];
const pairT = ["corr", "alt", "coint"];
/* a question of the tool's tab 4 */
function q4(level, pair, no){
  const p = pair || pick(pairT);
  return tryQ(() => { const q = AC.make4(p, false); if(level === "sweet") q.g = Math.round(q.g / 5) * 5; q.h = level === "sweet" ? 0 : turnBy(level); q.no = !!no; q.tl = no ? pick([-1, 1]) * rnd(3, 7) : 0; return q; }, q => Math.abs(q.g - 90) >= 8);
}
const NOSIZE = { say:{ gL:"", xL:"" } };
/* name the pair: it has that name whether or not the lines are parallel */
function tName(level, pair){
  const no = level !== "sweet" && Math.random() < .5, q = q4(level, pair, no); if(!q) return null;
  const R = AC.derive(q), rest = shuffle(pairT.filter(p => p !== q.pair)), nm = k => k === "vert" ? "Vertically opposite angles" : cap(PN(k)) + " angles";
  const opts = [q.pair].concat(rest, ["vert"]);
  return MC({ cat:"al-name", mq:q, R, same:true, start:"fig", stop:"where", scn:NOSIZE, scn2:NOSIZE, only:["fig", "where"], view:V4, key:"pn" + q.pair, pic:ePic(q, R, "card", { H:290, scn:NOSIZE }), q:"What do we call the two shaded angles?", opts:opts.map(nm), two:true,
    whys:opts.map((k, i) => i ? PSAYQ[k] : null), why:() => PSAYQ[q.pair] });
}
/* click the partner of the blue angle: one of the other seven */
function tTap(level, pair){
  const q = q4(level, pair, level !== "sweet" && Math.random() < .35); if(!q) return null;
  const R = AC.derive(q), scn = { skip:["x", "xL"], say:{ gL:"" } }, me = (R.top ? "p" : "q") + R.sg, want = (R.top ? "q" : "p") + R.sx, keys = ["p", "q"].flatMap(k => SECS.map(s => k + s)).filter(k => k !== me);
  const tapG = E0 => eightOf(E0).filter(z => z.k !== me).map((z, i) => Object.assign(z, { n:i + 1 }));
  const nameL = k => { const par = linkOf(me, k, true)[0]; return par === "vert" ? "vertically opposite the blue angle" : par === "line" ? "beside the blue angle, on a straight line" : par ? `${PN(par)} to the blue angle` : null; };
  return MC({ cat:"al-tap", mq:q, R, same:true, start:"fig", stop:"fig", scn, scn2:NOSIZE, only:["fig", "where"], view:V4, tapG, key:"tap" + q.pair, pic:ePic(q, R, "card", { H:300, scn, over:E0 => tapSVG(tapG(E0), null, E0.G.u) }),
    stepT:early(level) ? { fig:["What to look for", PSAYQ[q.pair]] } : null,
    q:`Which angle is <b>${PN(q.pair)}</b> to the blue angle? Click it, or choose its number.`, opts:keys.map((k, i) => String(i + 1)), right:keys.indexOf(want), keep:true, row:true,
    whys:keys.map((k, i) => { if(k === want) return null; const n = nameL(k); return n ? `Angle ${i + 1} is ${n}.` : `Angle ${i + 1} doesn’t make one of these pairs with the blue angle.`; }), why:() => PSAYQ[q.pair] });
}
const NOPAR = p => `Nothing on the figure says that ${PARAB}, so ${p === "coint" ? "the co-interior angles might not add to 180°" : `the ${PN(p)} angles might not be equal`}. ${LT("x")} can’t be found.`;
/* find x. no: true = the lines aren't marked parallel; null = by chance */
function tX(level, pair, no){
  const none = level === "sweet" ? false : no == null ? Math.random() < .25 : no, q = q4(level, pair, none); if(!q) return null;
  const R = AC.derive(q), p = q.pair, x = R.val;
  return CH({ cat:none ? "al-no" : "al-" + p, level, mq:q, R, maskV:{ x:"x" }, start:"fig", stop:level === "sweet" ? "move" : "where", view:V4, key:"x" + (none ? "n" : p), pic:ePic(q, R, "card", { H:290 }),
    q:level === "sweet" ? `${NB(PARAB)}. Find ${LT("x")}.` : `EF crosses AB and CD. Find ${LT("x")}, if you can.`, tail:level === "sweet" ? " Give the reason too." : "",
    rows:[{ name:"x", ans:x, r:p, p:{ par:PARAB }, used:[q.g] }], cant:level === "sweet" ? null : { no:none, why:none ? NOPAR(p) : `It can be found: the matching arrowheads say that ${NB(PARAB)}.` },
    why:() => none ? ["AB and CD aren’t marked parallel."] : p === "coint" ? [`${AC.LV("x", "cUnk")} + ${AC.DG(q.g)} = 180°${WHYQ(AC.reasonText(p, { par:PARAB }))}`, `${AC.LV("x")} = 180° − ${AC.DG(q.g)} = ${AC.DG(x)}`] : [LINE("x", "", x, AC.reasonText(p, { par:PARAB }))] });
}
/* the same idea as a choice, the first time it comes up */
function tCan(level){
  const q = q4(level, pick(pairT), true); if(!q) return null; const R = AC.derive(q), g = q.g, s = 180 - g;
  const eqP = q.pair !== "coint";
  return MC({ cat:"al-no", mq:q, R, same:true, start:"fig", stop:"where", view:V4, key:"can", pic:ePic(q, R, "card", { H:290 }), q:`Can you find ${LT("x")}?`,
    opts:[`No: nothing says that ${NB(PARAB)}`, `Yes: ${LT("x")} = ${eqP ? g : s}°`, `Yes: ${LT("x")} = ${eqP ? s : g}°`, "No: it has to be measured"],
    whys:[null, `That would be right if ${NB(PARAB)}. Look for the arrowheads.`, "Look for the arrowheads on the lines first.", "On parallel lines it could be worked out. So what is missing here?"], why:() => NOPAR(q.pair) });
}
/* one angle, and others from it. n: how many */
function tAll(level, n){
  const T = crossT(level, 48, 132), all = ["p", "q"].flatMap(k => SECS.map(s => k + s)), g = pick(all); let left = shuffle(all.filter(k => k !== g)); const known = [{ k:"g", s:g }], secs = { g:{ s:g, show:"given" } }, chain = [];
  const size = s => AC.sizeAt(s.slice(1), 0, T), gv = size(g);
  for(let i = 0; i < n; i++){
    const nm = "xyz"[i];
    /* the first is at the same crossing or straight across; from Medium, the last needs an angle found on the way */
    const direct = s => linkOf(g, s, true).length > 0, later = i === n - 1 && n > 2 && level !== "sweet";
    let s = left.find(z => later ? !direct(z) && known.slice(1).some(k => linkOf(k.s, z, true).length) : direct(z) && (i === 0 ? z[0] === g[0] : z[0] !== g[0])) || left.find(z => direct(z)); if(!s) return null;
    const src = known.find(k => linkOf(k.s, s, true).length && (!later || k.k !== "g")) || known.find(k => linkOf(k.s, s, true).length), r = linkOf(src.s, s, true)[0], v = size(s), sv = size(src.s), sup = r === "line" || r === "coint";
    /* any other reason that is true for this angle, from any angle known by now, isn't offered */
    const avoid = [...new Set(known.flatMap(k => linkOf(k.s, s, true)))].filter(z => z !== r);
    secs[nm] = { s, show:"x", name:nm }; chain.push({ k:nm, name:nm, expr:sup ? `180° − ${sv}°` : "", val:v, r, p:{ par:PARAB }, uses:[src.k], avoid }); known.push({ k:nm, s }); left = left.filter(z => z !== s);
  }
  /* never the same size every time */
  if(chain.every(c => c.val === gv) || (n > 2 && chain.every(c => c.val !== gv))) return null;
  const names = chain.map(c => c.name), { mq, R } = own6(transFig(T, secs), chain, { words:`${PARAB}, and EF crosses them.`, ask:`Find ${andJ(names)}.`, find:names }, { rot:turnBy(level), sig:g + T });
  return CHAINQ({ cat:"al-all", mq, R, level, key:"all", view:"One angle tells them all", H:300 });
}
/* are they parallel? The reason is part of the answer */
function tPar(level, pair){
  const p = pair || pick(pairT), q = tryQ(() => AC.make5(), q => q.pair === p && (level !== "sweet" || mult5(q.a)) && Math.abs(q.a - 90) >= 8 && (Math.abs(q.b - 90) >= 4)); if(!q) return null;
  if(level === "sweet" && !(q.b === (p === "coint" ? 180 - q.a : q.a))) q.b = (p === "coint" ? 180 - q.a : q.a) + pick([-5, 5]);
  q.h = level === "sweet" ? 0 : turnBy(level);
  const R = AC.derive(q), nm = PN(p), co = p === "coint", oth = p === "corr" ? "alternate" : "corresponding";
  const opts = R.yes ? co ? ["Yes: the co-interior angles add to 180°", "No: the co-interior angles aren’t equal", `Yes: the ${oth} angles add to 180°`] : [`Yes: the ${nm} angles are equal`, `No: ${nm} angles have to add to 180°`, `Yes: the co-interior angles are equal`]
    : co ? [`No: the co-interior angles add to ${R.sum}°, not 180°`, "Yes: they look parallel", `No: the co-interior angles aren’t equal`] : [`No: the ${nm} angles aren’t equal`, "Yes: they look parallel", `No: the ${nm} angles don’t add to 180°`];
  opts.push("We can’t tell: there are no arrowheads");
  return MC({ cat:"al-par", mq:q, R, same:true, start:"fig", stop:"where", view:V5, key:"par" + p, pic:ePic(q, R, "card", { H:290 }), q:`Is AB parallel to CD?`, opts,
    whys:[null, R.yes ? co ? "Co-interior angles on parallel lines don’t have to be equal. What do they have to do?" : `On parallel lines ${nm} angles are equal. Only co-interior angles add to 180°.` : "Don’t trust your eyes: use the angles.",
      R.yes ? `Look again at where the two angles are: they are ${nm} angles.` : co ? "They don’t have to be equal. Co-interior angles on parallel lines add to 180°." : `${cap(nm)} angles don’t add to 180° on parallel lines: they are equal.`, "The two angles are enough to decide."],
    why:() => R.yes ? `${co ? `${R.a}° + ${R.b}° = 180°, so the co-interior angles add to 180°` : `The ${nm} angles are both ${R.a}°`}. So ${NB(PARAB)}.` : `${co ? `${R.a}° + ${R.b}° = ${R.sum}°, and co-interior angles on parallel lines add to 180°` : `${R.a}° and ${R.b}° aren’t equal, and ${nm} angles on parallel lines are`}. So AB and CD aren’t parallel.` });
}
/* what would make them parallel? */
function tMake(level){
  const p = pick(pairT), pr = pick(AC.PAIRS[p]), top = Math.random() < .5, T = crossT(level), sg = (top ? "p" : "q") + pr[top ? 0 : 1], sx = (top ? "q" : "p") + pr[top ? 1 : 0], size = s => AC.sizeAt(s.slice(1), 0, T), g = size(sg), x = size(sx);
  const { mq, R } = own6(transFig(T, { g:{ s:sg, show:"given" }, x:{ s:sx, show:"x", name:"x" } }, { par:false }), [{ k:"x", name:"x", expr:p === "coint" ? `180° − ${g}°` : "", val:x, r:p, p:{ par:PARAB }, uses:["g"] }],
    { words:"", ask:"What size must x be to make AB parallel to CD?", find:["x"] }, { rot:turnBy(level), sig:sg + T });
  return CHAINQ({ cat:"al-make", mq, R, level, key:"make", view:V5, H:300 });
}
/* three lines and a line across: which two are parallel? */
function tWhich(level){
  const names = ["AB", "CD", "EF"], a0 = crossT("mild", 52, 128), co = Math.random() < .5, off = () => pick([-1, 1]) * rnd(4, 8); if(Math.abs(a0 - 90) < 14) return null;
  const want = pick([0, 1, 2, 0, 1, 2, 3]); let v;
  if(want === 3){ const d = rnd(4, 7), e = rnd(4, 7); v = shuffle([a0, a0 + d, a0 - e]); } else { const o = a0 + off(); v = want === 0 ? [a0, a0, o] : want === 1 ? [o, a0, a0] : [a0, o, a0]; }
  const T = a0, hs = v.map(x => T - x), gap = 2.9, cs = [1, 0, -1].map(k => AC.at([0, 0], T, k * gap)), L = 4.6, pts = {}, N = [["A", "B", "P"], ["C", "D", "Q"], ["E", "F", "R"]];
  N.forEach(([a, b, c], i) => { pts[a] = AC.at(cs[i], hs[i] + 180, L); pts[b] = AC.at(cs[i], hs[i], L); pts[c] = cs[i]; }); pts.G = AC.at(cs[0], T, 1.9); pts.H = AC.at(cs[2], T, -1.9);
  /* the top angle is below its line, the other two are above theirs */
  const ang = { a:co ? { v:"P", a:"Q", b:"B", val:180 - v[0], show:"given" } : { v:"P", a:"A", b:"Q", val:v[0], show:"given" }, b:{ v:"Q", a:"D", b:"P", val:v[1], show:"given" }, c:{ v:"R", a:"F", b:"Q", val:v[2], show:"given" } };
  const { mq, R } = own6({ pts, lab:["A", "B", "C", "D", "E", "F", "G", "H"], lines:[["A", "P", "B"], ["C", "Q", "D"], ["E", "R", "F"], ["G", "P", "Q", "R", "H"]], ang }, [], { ask:"", find:[] }, { rot:level === "spicy" ? pick([0, 0, 8, -8]) : 0 });
  const opts = ["AB ∥ CD", "CD ∥ EF", "AB ∥ EF"].map(NB).concat(["None of them"]), ta = ang.a.val, tb = v[1], tc = v[2], sameTB = co ? "co-interior" : "alternate";
  const why = () => `AB and CD: ${sameTB} angles, ${co ? `${ta}° + ${tb}° = ${ta + tb}°` : `${ta}° and ${tb}°`}. CD and EF: corresponding angles, ${tb}° and ${tc}°. AB and EF: ${sameTB} angles, ${co ? `${ta}° + ${tc}° = ${ta + tc}°` : `${ta}° and ${tc}°`}. ${want === 3 ? "None of the pairs fits." : `So ${opts[want]}.`}`;
  return MC({ cat:"al-which", key:"which", mq, R, same:true, start:"given", stop:"given", stepT:{ given:["Three lines", "Use the angles, not your eyes."] }, view:V5, pic:ePic(mq, R, "given", { W:460, H:380, u:13 }), q:"Which two of the lines AB, CD and EF are parallel?", opts, right:want, keep:true, two:true, why });
}
/* how many of the eight angles are the same size? */
function tCount(level){
  const q = q4(level, pick(pairT), false); if(!q) return null; const R = AC.derive(q), scn = { skip:["x", "xL"] }, g = q.g;
  return MC({ cat:"al-count", mq:q, R, same:true, start:"fig", stop:"fig", scn, scn2:scn, only:["fig"], view:V4, key:"count", pic:ePic(q, R, "card", { H:290, scn }), q:`${NB(PARAB)}. Eight angles are made where EF crosses them. How many of the eight are ${g}°?`, opts:["4", "2", "1", "8"], row:true,
    whys:[null, `There are two at each crossing: ${g}° and the one opposite it. Now count both crossings.`, `There is another one at the same crossing, vertically opposite. And what about the other crossing?`, `The ones beside it are 180° − ${g}° = ${180 - g}°.`], why:() => `At each crossing two angles are ${g}° (vertically opposite) and two are ${180 - g}°. The lines are parallel, so both crossings are the same: 4 of each.` });
}
function tSort(level){
  const rows = [["Corresponding angles", "e"], ["Alternate angles", "e"], ["Co-interior angles", "s"], ["Vertically opposite angles", "e"]];
  return SORTQ({ cat:"al-sort", key:"tsort", q:`${NB(PARAB)}, and a line crosses both. What is true for each pair?`, what:"pair", nudge:"Picture each pair on the figure.", why:() => "On parallel lines corresponding angles are equal, alternate angles are equal, and co-interior angles add to 180°. Vertically opposite angles are always equal." }, rows, [["e", "Equal"], ["s", "Add to 180°"]]);
}
/* spot the mistake */
function tMis(level, k0){
  const who = pick(NAMESP), k = k0 || pick(lvAt(level, [["co", "sup"], ["co", "sup", "nm"], ["nm", "nopar", "co"], ["nm", "nopar", "nopar", "sup"]]));
  const pair = k === "co" ? "coint" : k === "sup" ? pick(["alt", "corr"]) : k === "nm" ? pick(["alt", "corr"]) : pick(pairT), q = q4(level, pair, k === "nopar"); if(!q) return null;
  const R = AC.derive(q), g = q.g, s = 180 - g, x = LT("x"), other = pair === "alt" ? "corresponding" : "alternate", base = { cat:"al-mis", mq:q, R, same:true, start:"fig", stop:"fig", view:V4, key:"tmis" + k, pic:ePic(q, R, "card", { H:280 }) };
  if(k === "co") return MC(Object.assign(base, { q:`${CLAIM(who, `${x} = ${g}°, because co-interior angles on parallel lines are equal.`)}What went wrong?`, opts:[`Co-interior angles add to 180°: ${x} = ${s}°`, "Nothing: they are equal on parallel lines", `They are alternate angles, so ${x} = ${g}°`, `Co-interior angles add to 90°: ${x} = ${Math.abs(90 - g)}°`],
    whys:[null, "Slide one along to the other: they sit side by side on a straight line.", "Alternate angles are on opposite sides of the transversal. Are these?", "Side by side they make a straight line, not a right angle."], why:() => PSAYQ.coint + " On parallel lines they add to 180°." }));
  if(k === "sup") return MC(Object.assign(base, { q:`${CLAIM(who, `${x} = 180° − ${g}° = ${s}°, because ${PN(pair)} angles add to 180°.`)}What went wrong?`, opts:[`${cap(PN(pair))} angles are equal: ${x} = ${g}°`, `Nothing: ${PN(pair)} angles add to 180°`, `They add to 360°: ${x} = ${360 - g}°`, `${x} can’t be found from ${g}°`],
    whys:[null, "Only co-interior angles add to 180°.", `${cap(PN(pair))} angles on parallel lines are equal.`, "The arrowheads say that the lines are parallel, so it can be found."], why:() => `${PSAYQ[pair]} On parallel lines they are equal.` }));
  if(k === "nm") return MC(Object.assign(base, { q:`${CLAIM(who, `${x} = ${g}°, because ${other} angles on parallel lines are equal.`)}Is ${who} right?`, opts:[`The size is right, but they are ${PN(pair)} angles`, "Yes: the size and the reason are both right", `No: ${x} = ${s}°, because they add to 180°`, `No: ${x} can’t be found`],
    whys:[null, "Look at where the two angles are.", "These two are equal. Slide or turn one onto the other.", "The arrowheads say that the lines are parallel."], why:() => `${PSAYQ[pair]} On parallel lines they are equal, so ${NB(`x = ${g}°`).replace("x", x)}.` }));
  const claim = pair === "coint" ? `${x} = ${s}°, because co-interior angles add to 180°.` : `${x} = ${g}°, because ${PN(pair)} angles are equal.`;
  return MC(Object.assign(base, { q:`${CLAIM(who, claim)}What is wrong with that?`, opts:[`Nothing says that ${NB(PARAB)}, so ${x} can’t be found`, `They aren’t ${PN(pair)} angles`, pair === "coint" ? `Co-interior angles are equal: ${x} = ${g}°` : `${cap(PN(pair))} angles add to 180°: ${x} = ${s}°`, "Nothing: the size and the reason are right"],
    whys:[null, `They are ${PN(pair)} angles. But is that enough?`, "Look for the arrowheads first.", "Look for the arrowheads on the lines."], why:() => NOPAR(pair) }));
}
