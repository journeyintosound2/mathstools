/* =====================================================================
   SIGNS AND STORIES (ss) — what each + and − is doing, put a number in
   or take it out (arrows and zero pairs), and the number sentence that a
   story says, with the start, the change or the end missing. From What
   Is the Minus Doing? NESA dot points 5 to 7.
   ===================================================================== */
const { STO, WR, PR, hX, tX, vX, exH, readW, eqH:asH, senH:ssH, senL, senV, tmp, hgt, bal, flr } = WM;
const absS = (a, op, b) => op === "+" ? a + b : a - b;
/* how a sum goes, in words: put in is an arrow, take out is the arrow the other way */
const howAS = (a, op, b) => { const v = absS(a, op, b), d = v - a, z = `${IN(a)} and go ${absI(d)} to the ${d < 0 ? "left" : "right"}`; return op === "-" ? `Taking out ${IN(b)} does the same as putting in ${IN(-b)}. Start at ${z}: ${sH(a, op, b, v)}.` : `Start at ${z}: ${sH(a, op, b, v)}.`; };
const addM = (a, b, o) => wmQ({ kind:"add", a, op:"+", b }, Object.assign({ start:"one", stop:"two", land:"ans" }, o || {})), subM = (a, b, o) => wmQ({ kind:"sub", a, op:"-", b }, Object.assign({ start:"one", stop:"one", land:"trn" }, o || {}));
const asM = (a, op, b, o) => op === "+" ? addM(a, b, o) : subM(a, b, o);
const difA = (a, b) => absI(a) !== absI(b);

/* ---------- what is each sign doing? ---------- */
function ssSign(level){
  const F0 = level === "sweet" ? pick([[-1, "-", 1], [1, "+", -1], [-1, "+", 1]]) : pick([[-1, "-", -1], [1, "-", -1], [-1, "+", -1]]), [a, b] = until(() => [rnd(2, 9), rnd(2, 9)], z => z[0] !== z[1]), q = { kind:"sgn", a:F0[0] * a, op:F0[1], b:F0[2] * b }, L = [];
  if(q.a < 0) L.push([`The ${MINUS} in front of ${a}`, "N"]); L.push([`The ${q.op === "+" ? "+" : MINUS} in the middle`, q.op === "+" ? "A" : "S"]); if(q.b < 0) L.push([`The ${MINUS} in front of ${b}`, "N"]);
  const labs = [["N", "Negative"], ["S", "Subtract"], ["A", "Add"]];
  return SORTQ({ cat:"ss-sign", key:"sgn", keep:true, sig:asT_(q), q:`Look at ${sH(q.a, q.op, q.b)}. What does each sign say?`, ...wmQ(q, { after:true, land:"read" }), nudge:"Is the sign part of the number, or is it between two numbers?", why:() => `A sign between two numbers says add or subtract. A ${MINUS} that belongs to a number says which side of zero it is on. We read it “${readW(q)}”.` }, L, labs);
}
const asT_ = q => `${q.a}${q.op}${q.b}`;
function ssRead(level){
  const F0 = pick(level === "sweet" ? [[1, "+", -1], [-1, "-", 1], [-1, "+", 1]] : [[-1, "-", -1], [1, "-", -1], [-1, "+", -1]]), [a, b] = until(() => [rnd(2, 9), rnd(2, 9)], z => z[0] !== z[1]), q = { a:F0[0] * a, op:F0[1], b:F0[2] * b }, w = z => cap(readW(z)), o = [w(q), ...[{ a:q.a, op:q.op, b:-q.b }, { a:q.a, op:q.op === "+" ? "-" : "+", b:q.b }, { a:-q.a, op:q.op, b:q.b }].map(w)];
  if(half()) return CH({ cat:"ss-sign", key:"read", sig:asT_(q), q:`How do we read ${sH(q.a, q.op, q.b)}?`, ...wmQ(Object.assign({ kind:"sgn" }, q), { after:true, land:"read" }), why:() => `“${o[0]}.” The sign in the middle says ${q.op === "+" ? "add" : "subtract"}. A ${MINUS} in front of a number says negative.` }, [[o[0]], [o[1], `Look at the sign that belongs to ${b}.`], [o[2], `Look at the sign in the middle.`], [o[3], `Look at the sign that belongs to ${a}.`]], 4);
  return CH({ cat:"ss-sign", key:"hear", sig:asT_(q), q:`Someone reads out: “${readW(q)}”. What do you write?`, ...wmQ(Object.assign({ kind:"hear" }, q), { after:true, land:"tags" }), why:() => `${sH(q.a, q.op, q.b)}. “${q.op === "+" ? "Add" : "Subtract"}” is the sign in the middle.` }, [[sH(q.a, q.op, q.b)], [sH(q.a, q.op, -q.b), `They said ${sayN(q.b)}, not ${sayN(-q.b)}.`], [sH(q.a, q.op === "+" ? "-" : "+", q.b), `They said ${q.op === "+" ? "add" : "subtract"}.`], [sH(-q.a, q.op, q.b), `They said ${sayN(q.a)} at the start.`]], 4);
}
function ssUpDown(level){
  const n = rnd(2, 9), m = until(() => rnd(2, 9), x => x !== n), Z = [[`+ ${n}`, 1], [`${MINUS} ${n}`, -1], [`+ (${MINUS}${m})`, -1], [`${MINUS} (${MINUS}${m})`, 1]], a = pick([-1, 1]) * rnd(2, 9);
  return SORTQ({ cat:"ss-sub", key:"updown", sig:[n, m, a].join(), q:`You are at ${IN(a)} on a number line. Which way does each one take you?`, pic:lineI_({ a:-10, b:10, st:1, nb:5, at:[[a, "you", COLI.p, COLI.pF]], aria:`A number line with you at ${a}` }), nudge:"Taking out a number takes you the other way.", why:() => `Putting in a positive number goes to the right, and putting in a negative number goes to the left. Taking a number out goes the other way.` }, Z.map(([t, d]) => [NW(t), d > 0 ? "r" : "l"]), [["l", "Left"], ["r", "Right"]]);
}

/* ---------- tiles ---------- */
function ssTiles(level){
  const [p, n] = until(() => [rnd(2, 7), rnd(2, 7)], z => z[0] !== z[1]), k = Math.min(p, n), v = p - n;
  return FORMQ({ cat:"ss-add", key:"tiles", q:`A 1 and a ${IN(-1)} together are worth 0. We call them a <b>zero pair</b>.`, pic:tilesQ(p, n), ...addM(p, -n, { after:true, land:"zp" }), same:false, sig:[p, n].join(), why:() => `${pl_(k, "zero pair")} ${isA(k)} worth 0. That leaves ${pl_(absI(v), "tile")} worth ${v < 0 ? IN(-1) : 1}: ${sH(p, "+", -n, v)}.` },
    [rowF("How many zero pairs can you make?", Fi(k, [[Math.max(p, n), "One tile of each kind makes a pair. Which kind runs out first?"], [p + n, "That is how many tiles there are."]])), rowF("What are all the tiles worth?", Fi(v, [[-v, `Which kind of tile is left over?`], [p + n, "That counts the tiles. The orange ones are worth less than 0."], [0, "Only the pairs are worth 0. Some tiles are left over."]]))]);
}
function ssPairs(level){
  const a = rnd(1, 5), b = until(() => rnd(2, 6), x => x !== a);
  return NUMQ({ cat:"ss-sub", key:"zpin", q:`You have ${pl_(a, "tile")} worth 1. You want to take out ${wordN(b)} tiles worth ${IN(-1)}, for ${sH(a, "-", -b)}. How many zero pairs do you have to put in first?`, pic:tilesQ(a, 0), ...subM(a, -b, { after:true, land:"out" }), same:false, calc:false, sig:[a, b].join(), why:() => `There are no tiles worth ${IN(-1)}, so put in ${pl_(b, "zero pair")}. They are worth 0 altogether. Then take the ${b} tiles worth ${IN(-1)} out: ${pl_(a + b, "tile")} worth 1 are left, so ${sH(a, "-", -b, a + b)}.` }, [Fi(b, [[a, "That is how many you have. How many do you need to take out?"], [2 * b, "Each pair has one tile of each kind."], [a + b, "That is what is left at the end."]])], "@0@");
}

/* ---------- add and subtract ---------- */
function ssAdd(level){
  const N = { sweet:6, mild:9 }[level], [a, b] = until(() => pick([[rnd(1, N), -rnd(1, N)], [-rnd(1, N), rnd(1, N)], [-rnd(1, N - 1), -rnd(1, N - 1)]]), z => difA(...z) && absI(z[0]) > 1), v = a + b;
  return NUMQ({ cat:"ss-add", key:"add", q:"What is the answer?", ...addM(a, b, a * b < 0 ? { stop:"two" } : { stop:"two" }), calc:false, sig:[a, b].join(), why:() => howAS(a, "+", b) }, [Fi(v, slipAS(a, "+", b))], `${sH(a, "+", b)} = @0@`);
}
function ssSub(level){
  const N = { sweet:5, mild:8 }[level], [a, b] = until(() => pick(level === "sweet" ? [[-rnd(3, 7), -rnd(1, 6)], [rnd(1, N), -rnd(1, N)], [rnd(1, N), -rnd(1, N)], [rnd(1, 5), rnd(2, 6)]] : [[rnd(1, N), -rnd(1, N)], [-rnd(1, N), -rnd(2, N)], [-rnd(1, 7), rnd(1, 7)], [rnd(1, 8), rnd(3, 9)]]), z => difA(...z)), v = a - b;
  return NUMQ({ cat:"ss-sub", key:"sub", q:"What is the answer?", ...subM(a, b), calc:false, sig:[a, b].join(), why:() => howAS(a, "-", b) }, [Fi(v, slipAS(a, "-", b))], `${sH(a, "-", b)} = @0@`);
}
/* where do you end up? */
function ssEnd(level){
  const [a, op, b] = until(() => [nz(-6, 6), half(.6) ? "+" : "-", nz(-7, 7)], z => (z[2] < 0 || z[0] < 0) && absI(absS(...z)) < 10 && absI(z[2]) > 1 && absS(...z) !== -z[0] && difA(z[0], z[2])), v = absS(a, op, b);
  return BDQ({ cat:op === "+" ? "ss-add" : "ss-sub", key:"end", q:`Start at ${IN(a)}. Where do you end up for ${sH(a, op, b)}? Put the marker there.`, ...asM(a, op, b, { after:true }), sig:a + op + b, why:() => howAS(a, op, b) }, { mode:"line", X:[{ v, t:"end" }], a:-10, b:10, st:1, nb:5, snap:1, whyX:(i, w) => w === 2 * a - v ? `You went the wrong way from ${IN(a)}. ${op === "-" ? "Taking out goes the other way." : `Putting in a ${sgW(b)} number goes to the ${b < 0 ? "left" : "right"}.`}` : `That is ${pl_(absI(w - a), "space")} from ${IN(a)}. It should be ${absI(b)}.` });
}
/* a pattern that says why taking out a negative goes up */
function ssPatt(level){
  const a = pick([-2, 1, 2, 3, 4, 5]), R = [2, 1, 0, -1, -2], V = R.map(b => a - b);
  return FORMQ({ cat:"ss-sub", key:"patt", q:"The number taken out gets 1 less each time. Follow the pattern.", pic:tabH(["", "="], R.map((b, i) => [sH(a, "-", b), i < 3 ? V[i] : "?"]), "patt"), ...wmQ({ kind:"patt", a }, { after:true, land:"x3" }), same:false, sig:String(a), why:() => `Take out 1 less, and the answer is 1 more: ${V.map(IN).join(", ")}. Taking out ${IN(-1)} does the same as putting in 1.` }, [rowOrd("Each time, the answer is", [["1 more", "Look at the first three answers."], ["1 less", "Look at the first three answers."]], 0), rowF(`${sH(a, "-", -1)}`, Fi(V[3], [[a - 1, "Keep following the pattern: is it going up or down?"]])), rowF(`${sH(a, "-", -2)}`, Fi(V[4], [[a - 2, "Keep following the pattern: is it going up or down?"]]))]);
}
/* larger numbers */
function ssBig(level){
  const [a, op, b] = until(() => [nz(-60, 60), pick(["+", "-", "-"]), nz(-60, 60)], z => (z[0] < 0 || z[2] < 0) && absI(z[0]) > 11 && absI(z[2]) > 11 && absI(absI(z[0]) - absI(z[2])) > 4), v = absS(a, op, b);
  return FORMQ({ cat:op === "+" ? "ss-add" : "ss-sub", key:"big", q:`${sH(a, op, b)}`, ...asM(a, op, b, { after:true, land:op === "+" ? "ans" : "trn" }), sig:a + op + b, why:() => howAS(a, op, b) }, [rowOrd(`From ${IN(a)}, which way do you go?`, [["left", op === "-" ? `Taking out a ${sgW(b)} number goes the other way from putting it in.` : `Putting in a ${sgW(b)} number goes to the ${b < 0 ? "left" : "right"}.`], ["right", op === "-" ? `Taking out a ${sgW(b)} number goes the other way from putting it in.` : `Putting in a ${sgW(b)} number goes to the ${b < 0 ? "left" : "right"}.`]], v > a ? 1 : 0), rowF("The answer", Fi(v, slipAS(a, op, b)))]);
}
/* with the calculator: which way and about how much, then exactly */
function ssCalc(level){
  const [a, op, b] = until(() => [nz(-900, 900), pick(["+", "-", "-"]), nz(-900, 900)], z => (z[0] < 0 && z[2] < 0 || half(.3) && z[2] < 0) && absI(z[0]) > 120 && absI(z[2]) > 120 && [0, 2].every(i => absI(z[i]) % 100 > 6 && absI(z[i]) % 100 < 94 && absI(absI(z[i]) % 100 - 50) > 8)), v = absS(a, op, b), h = x => Math.round(x / 100) * 100, r = absS(h(a), op, h(b)); if(!r || sgI(r) !== sgI(v) || absI(v) < 60) return null;
  const E0 = EX([a, b], op); return FORMQ({ cat:op === "+" ? "ss-add" : "ss-sub", key:"calc", q:`Think first, then use the calculator: ${sH(a, op, b)}`, calc:true, keys:keysS(E0), sig:a + op + b, why:() => `About ${sH(h(a), op, h(b), r)}. Exactly: ${IN(v)}. On the calculator, the (−) key makes a number negative, and the − key subtracts.` },
    [rowPick("About how much is it?", [[IN(r)], [IN(-r), "Check which side of zero it is on."], [IN(absS(h(a), op === "+" ? "-" : "+", h(b))), op === "-" ? `Taking out ${IN(h(b))} goes the other way from putting it in.` : "Look at the sign in the middle."], [IN(r + (r > 0 ? 300 : -300)), "Work it out with the numbers rounded to the nearest 100."]].filter(z => z[0] !== IN(0)).slice(0, 3)), rowF("The exact answer", Fi(v, slipAS(a, op, b)))]);
}
/* three or four numbers, from left to right */
function ssThree(level){
  const n = level === "spicy" ? 4 : 3, E0 = until(() => EX(upTo(n).map(() => nz(-12, 12)), upTo(n - 1).map(() => pick(["+", "-"]))), E => E.N.filter(v => v < 0).length >= 2 && E.O.includes("-") && new Set(E.N.map(absI)).size === n && absI(bkV(E)) > 1 && absI(bkV(E)) < 30 && E.O.some((o, i) => o === "-" && E.N[i + 1] < 0)), v = bkV(E0), R = bkRows(E0), wr = E0.N.reduce((s, x, i) => i ? E0.O[i - 1] === "+" ? s + x : s - absI(x) : x, 0);
  return NUMQ({ cat:"ss-sub", key:"three", q:"What is the answer?", calc:false, sig:bkT(E0), why:() => `Go from left to right: ${bkH(E0)} ${R.slice(1).map(x => bkH(x, undefined, { eq:true })).join(" ")}.` }, [Fi(v, [[wr, "Taking out a negative number goes to the right."], [-v, "Check the signs again, one step at a time."], [E0.N.reduce((s, x) => s + x, 0), "Some of the signs in the middle say subtract."]])], `${RH(E0)} = @0@`);
}
/* which are the same? */
function ssSame(level){
  const [a, b] = until(() => [rnd(2, 9), rnd(2, 9)], z => z[0] !== z[1]), F0 = level === "sweet" ? [[a, "-", -b], [a, "+", b], [a, "+", -b], [a, "-", b]] : [[-a, "-", -b], [-a, "+", b], [-a, "+", -b], [-a, "-", b], [b, "-", a]], T = level === "sweet" ? pick([[a, "+", b], [a, "-", b]]) : pick([[-a, "+", b], [-a, "-", b]]), tv = absS(...T), L = shuffle(F0.filter(z => z.join() !== T.join())).slice(0, 4), k = L.filter(z => absS(...z) === tv).length; if(!k || k === L.length || tv === 0) return null;
  return SORTQ({ cat:"ss-same", key:"same", keep:true, sig:T.join() + L.map(z => z.join("")).join(), q:`Which of these are the same as ${sH(...T)}?`, ...wmQ({ kind:"pair", i:level === "sweet" ? T[1] === "+" ? 0 : 1 : T[1] === "+" ? 7 : 4, a, b }, { after:true, land:"two" }), nudge:"Taking out a number does the same as putting in its opposite.", why:() => `${sH(...T, tv)}. ${L.map(z => sH(...z, absS(...z))).join(", ")}.` }, L.map(z => [sH(...z), absS(...z) === tv ? "s" : "d"]), [["s", "The same"], ["d", "Different"]]);
}
function ssMiss(level){
  const at = pick(level === "mild" ? [0, 1] : [0, 1, 1]), [a, op, b] = until(() => [nz(-9, 9), pick(["+", "-"]), nz(-9, 9)], z => { const v = absS(...z); return z.some(x => x < 0) && difA(z[0], z[2]) && v && absI(v) !== absI(z[0]) && absI(v) !== absI(z[2]) && absI(z[0]) > 1 && absI(z[2]) > 1; }), v = absS(a, op, b), x = at ? b : a, h = `<span class="nw eqn">${at ? vs(a) : "@0@"} ${BK[op]} ${at ? "@0@" : nB(b)} = ${vs(v)}</span>`;
  return NUMQ({ cat:"ss-miss", key:"miss" + at, q:"What is the missing number?", calc:false, ...(at ? wmQ({ kind:op === "+" ? "addm" : "subm", a, op, b, r:v }, { after:true, land:"who" }) : {}), sig:a + op + b + at, why:() => at ? `${IN(a)} to ${IN(v)} is ${absI(v - a)} to the ${v > a ? "right" : "left"}. ${op === "+" ? `So put in ${IN(b)}` : `To go ${v > a ? "right" : "left"} by taking out, take out ${IN(b)}`}: ${sH(a, op, b, v)}.` : `Work backwards from ${IN(v)}: ${sH(v, op === "+" ? "-" : "+", b, a)}. Check: ${sH(a, op, b, v)}.` },
    [Fi(x, [[-x, `Try it: ${at ? sH(a, op, -x, absS(a, op, -x)) : sH(-x, op, b, absS(-x, op, b))}.`], [at ? v : v, "That is the answer. What was there before?"], [at ? v - a : null, "That is how far it moves. Taking out goes the other way."], [at ? null : absS(v, op, b), "Go back the other way to find the start."]].filter(z => z[0] !== x))], h);
}

/* ---------- stories ---------- */
const stoM = (level, ms, ok) => levI(WM, 4, level, q => q.kind === "sto" && ms.includes(q.m) && (!ok || ok(q)));
const stoT = q => { const [a, b] = STO[q.c][q.m](q); return [nbI(a), nbI(b)]; };
/* the words for the answer to a story */
const outS = (q, v) => q.m === "gap" ? STO[q.c].dif(v) : q.m === "chg" ? STO[q.c].mv(v) : nbI(STO[q.c].out(v));
const sen3 = q => { const [x, op, y] = senL(q); return q.m === "end" ? [q.s, op, absI(q.d)] : q.m === "gap" ? [q.s, "-", q.e] : null; };
function ssStory(level){
  const q = levI(WM, 4, level, q => q.kind === "sto" && ["end", "gap"].includes(q.m)), [t, ask] = stoT(q), [a, op, b] = sen3(q), v = absS(a, op, b), W = q.m === "gap" ? [[sH(q.s, "+", q.e), "That puts the second one in. How far apart are they?"], [sH(q.e, "-", q.s), "That is the other way round: it says how much less."], [sH(absI(q.s), "-", absI(q.e)), "They are on different sides of zero. Keep the signs."]] : [[sH(a, op === "+" ? "-" : "+", b), `Does it go ${op === "+" ? "up" : "down"}?`], [sH(-a, op, b), `Where does it start?`], [sH(b, op === "+" ? "-" : "+", a), "What is there first, and what happens to it?"]];
  return FORMQ({ cat:"ss-sto", key:"sto" + q.c + q.m, q:`${t} ${ask}`, ...wmQ(q, { start:"what", stop:"what", land:"ans" }), sig:[q.c, q.m, q.s, q.d].join(), why:() => `${q.m === "gap" ? "“How much more” is a subtraction: take the lower one out of the higher one." : `It starts at ${IN(a)} and goes ${op === "+" ? "up" : "down"} ${b}.`} ${sH(a, op, b, v)}.` },
    [rowPick("Which one says it?", [[sH(a, op, b)], ...W.filter(z => absS(...pullS(z[0])) !== v).slice(0, 2)]), rowF("The answer", Fi(v, slipAS(a, op, b).filter(z => z[0] !== v)))]);
}
const pullS = h => { const E = bkRead(plainT(h).replace(/\u00a0/g, " ")); return [E.N[0], E.O[0], E.N[1]]; };
/* write the sentence yourself */
function ssBuild(level){
  const q = stoM(level === "spicy" ? "med" : "med", ["gap"], null), z = half() ? stoM("mild", ["end"]) : q, [t, ask] = stoT(z), [a, op, b] = sen3(z), v = absS(a, op, b), K = [...new Set([a, b, -a, -b])].sort((x, y) => x - y);
  return ROWQ({ cat:"ss-sto", key:"build" + z.c + z.m, q:`${t} ${ask} Write the number sentence. Don’t work it out.`, ...wmQ(z, { after:true, land:"ans" }), sig:[z.c, z.m, z.s, z.d].join(), why:() => `${z.m === "gap" ? "“How much more” is a subtraction." : `It starts at ${IN(a)} and goes ${op === "+" ? "up" : "down"} ${b}.`} ${sH(a, op, b)}, which is ${IN(v)}.` },
    { sol:EX([a, b], op), keys:K, ops:["+", "-"], br:false, chk:(E, w) => { if(E.N.length < 2) return { nudge:"That is only one number. Write what happens to it as well." }; const S1 = E.N.map(absI).sort((x, y) => x - y).join(), S0 = [a, b].map(absI).sort((x, y) => x - y).join(); if(E.N.length !== 2 || S1 !== S0) return { nudge:`Use the two numbers in the story: ${absI(a)} and ${absI(b)}.` }; return w === v ? true : w === -v && z.m === "gap" ? "That is the other way round: how much less." : `${bkH(E, w)}. ${z.m === "gap" ? "That isn’t how far apart they are." : "Does that fit the story?"}`; } });
}
/* the start, the change or the end is missing */
function ssTab(level){
  const c = "temp", R = until(() => upTo(3).map(j => { const s = rnd(-9, 12), d = nz(-12, 12), m = ["end", "chg", "sta"][j]; return { s, d, e:s + d, m }; }), L => L.every(r => absI(r.e) < 14 && absI(r.d) > 2 && r.s && r.e && r.s !== r.d && r.e !== r.d && r.s !== -r.e) && L.filter(r => r.s < 0).length > 0 && L.filter(r => r.e < 0).length > 0 && L.some(r => r.s * r.e < 0)), D = shuffle(["Mon", "Tue", "Wed", "Thu", "Fri"]).slice(0, 3), sg = d => d > 0 ? `up ${d}` : `down ${-d}`;
  return FORMQ({ cat:"ss-sto", key:"tab", q:"The temperature (°C) at dawn, how it changed, and at noon. Fill in the gaps.", pic:tabH(["Day", "Dawn", "Change", "Noon"], R.map((r, i) => [D[i], r.m === "sta" ? "?" : r.s, r.m === "chg" ? "?" : sg(r.d), r.m === "end" ? "?" : r.e])), same:false, sig:R.map(r => [r.s, r.d].join()).join(), why:() => R.map((r, i) => `${D[i]}: ${r.m === "end" ? sH(r.s, r.d > 0 ? "+" : "-", absI(r.d), r.e) : r.m === "chg" ? sH(r.e, "-", r.s, r.d) : sH(r.e, r.d > 0 ? "-" : "+", absI(r.d), r.s)}.`).join(" ") },
    R.map((r, i) => r.m === "end" ? rowF(`${D[i]}, noon`, Fi(r.e, [[r.s - r.d, `It went ${r.d > 0 ? "up" : "down"}.`], [-r.e, "Which side of zero is it on?"]])) : r.m === "chg" ? rowF(`${D[i]}, the change`, Fi(r.d, [[-r.d, `Did it go up or down?`], [r.s + r.e, "How far is it from the first to the second?"]])) : rowF(`${D[i]}, dawn`, Fi(r.s, [[r.e + r.d, `It ${r.d > 0 ? "rose to get here, so it was lower" : "fell to get here, so it was higher"} before.`], [-r.s, "Which side of zero is it on?"]]))));
}
function ssStart(level){
  const q = stoM(level, ["sta", "chg"]) || stoM("med", ["chg"]), [t, ask] = stoT(q), v = q.m === "sta" ? q.s : q.d;
  return NUMQ({ cat:"ss-sto", key:q.m + q.c, q:`${t} ${ask}${q.m === "chg" ? " Write it as an integer." : ""}`, ...wmQ(q, { after:true, land:"ans" }), calc:false, sig:[q.c, q.m, q.s, q.d].join(), why:() => q.m === "sta" ? `Go back the other way: ${sH(q.e, q.d > 0 ? "-" : "+", absI(q.d), q.s)}.` : `From ${IN(q.s)} to ${IN(q.e)}: ${sH(q.e, "-", q.s, q.d)}. It went ${q.d > 0 ? "up" : "down"} ${absI(q.d)}.` }, [Fi(v, q.m === "sta" ? [[q.e + q.d, `It went ${q.d > 0 ? "up" : "down"} to get here, so it was ${q.d > 0 ? "lower" : "higher"} before.`], [-v, "Which side of zero is it on?"]] : [[-v, "Did it go up or down?"], [q.s + q.e, "How far is it from the first to the second?"], [absI(absI(q.s) - absI(q.e)) * sgI(v), q.s * q.e < 0 ? "They are on different sides of zero, so go through zero." : null]].filter(z => z[1]))], "@0@");
}
/* a bank statement */
function ssBank(level){
  const Z = until(() => { const b0 = rnd(10, 60), L = [-rnd(25, 90), rnd(10, 45), -rnd(5, 30)], B = [b0]; L.forEach(x => B.push(B[B.length - 1] + x)); return { L, B }; }, z => z.B[1] < -5 && z.B[2] < 0 && z.B[3] < 0 && new Set(z.B.map(absI)).size === 4), w = pick(PEOPLE), N = shuffle(["Phone bill", "Netball fees", "Bike repair", "Bus pass"]).slice(0, 2), gone = pick([0, 1]);
  return FORMQ({ cat:"ss-sto", key:"bank", q:`This is ${w}’s bank balance. A negative balance is money that ${w} owes. Fill in the gaps.`, pic:tabH(["", "In or out", "Balance"], [["Start", "", balI(Z.B[0])], [N[0], balI(Z.L[0]), "?"], ["Birthday money", gone ? "?" : `+${balI(Z.L[1])}`, balI(Z.B[2])], [N[1], balI(Z.L[2]), "?"]]), same:false, sig:Z.B.join(), why:() => `${sH(Z.B[0], "+", Z.L[0], Z.B[1])}. ${sH(Z.B[1], "+", Z.L[1], Z.B[2])}. ${sH(Z.B[2], "+", Z.L[2], Z.B[3])}.` },
    [rowF(`After ${lc(N[0])} ($)`, Fi(Z.B[1], [[-Z.B[1], `More goes out than there was. Does ${w} have money, or owe money?`], [Z.B[0] - Z.L[0], "Money goes out, so the balance goes down."]])), gone ? rowF("Birthday money ($)", Fi(Z.L[1], [[-(Z.B[1] + Z.B[2]), "How far is it from one balance to the next?"], [Z.B[2] + Z.B[1], "How far is it from one balance to the next?"]])) : null, rowF(`After ${lc(N[1])} ($)`, Fi(Z.B[3], [[Z.B[2] - Z.L[2], "Money goes out, so the balance goes down."], [-Z.B[3], "Which side of zero is it on?"]]))].filter(Boolean));
}
/* which story goes with it? */
const senS = s => NW(plainT(ssH(s)).replace(/\s*=\s*\?$/, ""));
function ssWhich(level){
  const q = levI(WM, 4, "spicy", q => q.kind === "wri"), W = WR[q.i], L = W.L(q);
  return CH({ cat:"ss-sto", key:"which" + q.i, q:`Which story goes with ${senS(W.sen(q))}?`, ...wmQ(q, { after:true, land:"pick" }), sig:[q.i, q.a, q.b].join(), why:() => `${senS(W.sen(q))} is this one: ${nbI(L[0][0])}` }, L.map(([t, s], i) => [nbI(t), i ? `That one says ${senS(s)}.` : null]));
}

/* ---------- bricks, squares and cards ---------- */
function ssPyr(level){
  const hard = level === "spicy", Z = until(() => { const c = some(3, -9, 9, L => !L.includes(0)); if(!c) return null; const m = [c[0] + c[1], c[1] + c[2]]; return { c, m, t:m[0] + m[1] }; }, z => z.c.filter(v => v < 0).length >= 1 && z.m.every(v => v && absI(v) < 16) && z.t && new Set([...z.c, ...z.m, z.t].map(absI)).size >= 5), { c, m, t } = Z;
  if(!hard) return FORMQ({ cat:"ss-miss", key:"pyr", q:"Each brick is the <b>sum</b> of the two bricks under it.", pic:pyrQ([["C"], ["A", "B"], c]), sig:c.join(), why:() => `${sH(c[0], "+", c[1], m[0])}. ${sH(c[1], "+", c[2], m[1])}. ${sH(m[0], "+", m[1], t)}.` }, [rowF("<b>A</b>", Fi(m[0], slipAS(c[0], "+", c[1]))), rowF("<b>B</b>", Fi(m[1], slipAS(c[1], "+", c[2]))), rowF("<b>C</b>", Fi(t, slipAS(m[0], "+", m[1])))]);
  return NUMQ({ cat:"ss-miss", key:"pyrX", q:"Each brick is the <b>sum</b> of the two bricks under it. What goes in the pink brick?", pic:pyrQ([[t], [m[0], null], [null, "?", c[2]]].map((r, i) => i === 2 ? [null, "?", c[2]] : r)), calc:false, sig:c.join(), why:() => `The other brick in the middle row is ${sH(t, "-", m[0], m[1])}. Then ${sH(m[1], "-", c[2], c[1])}.` }, [Fi(c[1], [[m[1], "That is the empty brick in the middle row. Go one row down."], [t - c[2], "That goes down only one row."], [m[1] + c[2], "The two bricks under it add up to it, so subtract."], [-c[1], "Check the sign: add the two bricks again."]])], "@0@");
}
function ssMagic(level){
  const k = pick([-1, 1]) * rnd(1, 2), c = pick([-3, -2, -1, 1]), B = pick([[4, -3, 2, -1, 1, 3, 0, 5, -2], [2, -3, 4, 3, 1, -1, -2, 5, 0]]), base = [[2, 7, 6], [9, 5, 1], [4, 3, 8]].map(r => r.map(v => (v - 5) * k + c)), S0 = 3 * c, sw = half() ? base : base.map((r, i) => r.map((v, j) => base[j][i])); void B;
  const hide = pick([[[0, 1], [1, 0], [2, 2]], [[0, 2], [1, 0], [2, 1]], [[0, 0], [1, 2], [2, 1]]]), H1 = (i, j) => hide.findIndex(z => z[0] === i && z[1] === j), L = "ABC";
  return FORMQ({ cat:"ss-miss", key:"magic", q:"In this square, every row, column and diagonal adds up to the same number.", pic:tabH(null, sw.map((r, i) => r.map((v, j) => H1(i, j) >= 0 ? `<b class="qm">${L[H1(i, j)]}</b>` : v)), "plain"), sig:sw.flat().join() + hide.join(), why:() => `Every line adds up to ${IN(S0)}. ${hide.map(([i, j], n) => `<b>${L[n]}</b> is ${IN(sw[i][j])}.`).join(" ")}` }, [rowF("Each line adds up to", Fi(S0, [[-S0, "Check the signs."]])), ...hide.map(([i, j], n) => rowF(`<b>${L[n]}</b>`, Fi(sw[i][j], [[-sw[i][j], "Check the sign: add up the line again."]])))]);
}
function ssCards(level){
  const L = until(() => some(4, -9, 9), z => z.filter(v => v < 0).length === 2 && !z.includes(0) && new Set(z.map(absI)).size === 4), S2 = L.slice().sort((a, b) => a - b), big = half(), a = big ? S2[3] : S2[0], b = big ? S2[0] : S2[3], v = a - b;
  return FORMQ({ cat:"ss-make", key:"cards", q:`Put two different cards into <span class="nw">${BOXI} ${MINUS} ${BOXI}</span> so that the answer is the <b>${big ? "greatest" : "least"}</b> number you can make.`, pic:`<div class="cdR">${L.map(x => `<span>${vs(x)}</span>`).join("")}</div>`, sig:L.join() + big, why:() => `${big ? "Start with the greatest card, and take out the least." : "Start with the least card, and take out the greatest."} ${sH(a, "-", b, v)}.` }, [rowF("The first card", Fi(a, [[b, `That is the one to take out.`]])), rowF("The card you take out", Fi(b, [[a, "That is the one to start with."], [big ? S2.find(x => x > 0) : S2[2], big ? `Taking out a negative number makes the answer greater.` : "Taking out a greater number makes the answer less."]])), rowF("The answer", Fi(v, slipAS(a, "-", b)))]);
}
function ssMake(level){
  const V = [() => { const r = -rnd(2, 6); return { q:`Find two integers with a <b>sum</b> of ${IN(r)}. One is positive and one is negative.`, c:([x, y]) => x * y >= 0 ? "One has to be positive and one negative." : x + y !== r ? `${sH(x, "+", y, x + y)}.` : true, s:[r - 3, 3], w:`${sH(r - 3, "+", 3, r)} works, and so do many others.`, t:"@0@ and @1@" }; },
    () => { const r = rnd(6, 12); return { q:`Fill the boxes with two <b>negative</b> integers, to make it true.`, c:([x, y]) => x >= 0 || y >= 0 ? "Both have to be negative." : x - y !== r ? `${sH(x, "-", y, x - y)}.` : true, s:[-2, -2 - r], w:`The one that is taken out has to be ${r} further to the left: ${sH(-2, "-", -2 - r, r)}.`, t:`<span class="nw">@0@ ${MINUS} @1@ = ${r}</span>` }; },
    () => { const s = -rnd(1, 5), d = until(() => rnd(5, 13), x => (x + s) % 2 === 0); return { q:`Find two integers. Their <b>sum</b> is ${IN(s)}, and they are ${d} apart.`, c:([x, y]) => x + y !== s ? `${sH(x, "+", y, x + y)}.` : absI(x - y) !== d ? `They are ${absI(x - y)} apart.` : true, s:[(s - d) / 2, (s + d) / 2], w:`${sH((s - d) / 2, "+", (s + d) / 2, s)}, and they are ${d} apart.`, t:"@0@ and @1@" }; }], z = pick(V)();
  return MAKEQ({ cat:"ss-make", key:"make", sig:z.q, q:z.q, why:() => z.w }, z.s.map((v, i) => Fi(v, [], { al:i ? "The second integer" : "The first integer" })), z.t, z.c, z.s);
}
function ssLett(level){
  const x = -rnd(2, 9), y = until(() => rnd(2, 9), v => v !== -x), X = '<i class="lv">x</i>', Y = '<i class="lv">y</i>', L = [[`<span class="nw">${MINUS}${X}</span>`, -x, "The opposite of a negative number is positive."], [`<span class="nw">${X} ${MINUS} ${Y}</span>`, x - y, null], [`<span class="nw">${Y} ${MINUS} ${X}</span>`, y - x, `Put ${IN(x)} in brackets: ${sH(y, "-", x)}.`]];
  return FORMQ({ cat:"ss-sign", key:"lett", q:`${X} is ${IN(x)}, and ${Y} is ${y}. What is each one?`, sig:[x, y].join(), ...wmQ({ kind:"lett", x }, { after:true, land:"val" }), why:() => `The opposite of ${IN(x)} is ${IN(-x)}. ${sH(x, "-", y, x - y)}. ${sH(y, "-", x, y - x)}.` }, L.map(([h, v, w]) => rowF(h, Fi(v, [[-v, w || "Check the sign."], h === L[1][0] ? [y + x, "That is the sum of the two numbers."] : null, h === L[2][0] ? [y + x, "Taking out a negative number goes to the right."] : null].filter(Boolean)))));
}

/* ---------- is it right? ---------- */
const ssMis = misQ("ss-mis", {
  two:() => { const [a, b] = until(() => [rnd(2, 8), rnd(2, 8)], z => z[0] !== z[1]); return { q:`${sH(-a, "-", b, a + b)}, because two minus signs make a plus.`, L:[["Only one of them says subtract. The first one says that the number is negative"], [`The answer should be ${IN(b - a)}`, `That puts ${b} in. It should be taken out.`], ["You can’t subtract from a negative number", "You can. Go further to the left."]], w:`Start at ${IN(-a)}, and go ${b} to the left: ${sH(-a, "-", b, -a - b)}.`, o:subM(-a, b, { after:true }) }; },
  keep:() => { const [a, b] = until(() => [rnd(2, 5), rnd(4, 9)], z => z[1] - z[0] > 1); return { q:`${sH(-a, "+", b, -a - b)}, because the first number is negative.`, L:[["Putting in a positive number goes to the right, not further left"], [`The answer should be ${IN(a + b)}`, `The two numbers pull in different directions.`], ["Nothing. A negative number stays negative", `It can cross zero. ${b} is more than ${a}.`]], w:`${pl_(a, "zero pair")} ${isA(a)} worth 0, and ${b - a} are left: ${sH(-a, "+", b, b - a)}.`, o:addM(-a, b, { after:true }) }; },
  gone:() => { const [a, b] = until(() => [rnd(2, 8), rnd(2, 8)], z => z[0] !== z[1]); return { q:`${sH(a, "-", -b, a - b)}, because subtracting always makes it less.`, L:[["Taking out a negative number makes it greater"], [`The answer should be ${IN(-a - b)}`, `It starts at ${a} and goes to the right.`], [`${sH(a, "-", -b)} can’t be done`, "It can. Put in some zero pairs first."]], w:`Taking out ${IN(-b)} does the same as putting in ${b}: ${sH(a, "-", -b, a + b)}.`, o:subM(a, -b, { after:true }) }; },
  chg:() => { const s = -rnd(3, 9), d = rnd(4, 12); if(s + d === 0 || s + d === d) return null; return { q:`It was ${tmpI(s)}, and it rose ${degI(d)}. Now it is ${tmpI(d)}.`, L:[["That is how much it rose, not where it ended up"], ["It should be colder now", "It rose, so it is warmer."], [`It should be ${tmpI(s - d)}`, "That is where it would be if it fell."]], w:`${sH(s, "+", d, s + d)}, so it is ${tmpI(s + d)}.` }; },
  gap:() => { const [a, b] = until(() => [rnd(3, 12), rnd(3, 12)], z => absI(z[0] - z[1]) > 1); return { q:`It is ${tmpI(a)} in the city and ${tmpI(-b)} in the mountains. The city is ${degI(absI(a - b))} warmer.`, L:[["They are on different sides of zero, so the two sizes have to be added"], ["The city is colder", `${IN(a)} is greater than ${IN(-b)}.`], [`It should be ${degI(b)}`, `That only gets you from ${IN(-b)} to 0.`]], w:`${sH(a, "-", -b, a + b)}. From ${IN(-b)} it is ${b} up to 0, then ${a} more.` }; },
  far:() => { const [a, b] = until(() => [rnd(12, 40), rnd(12, 40)], z => z[0] - z[1] > 5); return { q:`${sH(-a, "-", -b, -a - b)}, because both numbers are negative.`, L:[["That puts the second number in. The sign in the middle says take it out"], [`The answer should be ${IN(a + b)}`, `Taking out ${IN(-b)} goes ${b} to the right, but it starts at ${IN(-a)}.`], ["The answer to a subtraction is always positive", `Not always. Here it is ${IN(b - a)}.`]], w:`Taking out ${IN(-b)} does the same as putting in ${b}: ${sH(-a, "+", b, b - a)}.`, o:subM(-a, -b, { after:true }) }; }
}, { sweet:["chg", "keep"], mild:["two", "keep", "gone", "chg"], medium:["two", "gone", "gap", "far"], spicy:["far", "gap", "two"] });
const ASS = [["The sum of two negative integers is negative.", "a", "Both go to the left."], ["The sum of a positive integer and a negative integer is negative.", "s", `True for 2 and ${IN(-5)}, but not for 5 and ${IN(-2)}.`], ["Taking out a negative number makes the answer less.", "n", "It always goes to the right."], ["The difference of two negative integers is negative.", "s", `${sH(-6, "-", -2, -4)}, but ${sH(-2, "-", -6, 4)}.`], ["An integer and its opposite add up to 0.", "a", "They are all zero pairs."], ["A negative integer take away a positive integer is positive.", "n", "It starts to the left of zero and goes further left."], ["Subtracting an integer gives the same as adding its opposite.", "a", "Taking out goes the other way from putting in."], ["Adding an integer makes the answer greater.", "s", "Only when the integer is positive."], ["A positive integer take away a negative integer is positive.", "a", "It starts to the right of zero and goes further right."], ["Two opposites are equal.", "s", "Only for 0. It is its own opposite."]];
const ssAsn = level => asnQ({ cat:"ss-mis", key:"asn", q:"Is each one always true, sometimes true or never true?" }, ASS, level === "spicy" ? 4 : 3);
