/* =====================================================================
   CONVERSION GRAPHS — one fact and (0, 0) make the whole graph. Read it
   both ways, go past its edge, draw it, write its equation. Then the ones
   that don't start at (0, 0): still a straight line, but not a direct
   variation, so doubling doesn't work.
   A reading is right within half a small square.
   ===================================================================== */
/* ---------- the pairs, dealt in turn so that a paper has many of them ---------- */
const POOLC = { sweet:UPR.filter(P => P.lv === "a"), mild:UPR.filter(P => P.lv === "b" || ["inch", "cup"].includes(P.id)), medium:UPR.filter(P => P.lv !== "a"), spicy:UPR.filter(P => P.lv !== "a") };
const DECKC = {}, prC = (level, ok, name) => { const k = level + (name || ""), L = POOLC[level].filter(P => !ok || ok(P)); let D = DECKC[k] || []; if(!D.some(P => L.includes(P))) D = D.concat(shuffle(L)); const i = D.findIndex(P => L.includes(P)), P = D[i]; D.splice(i, 1); DECKC[k] = D; return P; };
/* the graph of the question takes the panel until it is checked; then the tool's own board comes, with its steps */
const OLQ = (mq, o) => Object.assign({ eng:"ol", mq, same:false }, o);
const tipR = (P, v) => `Go up from ${vs(v)} to the line, then across. Each small square up the side is ${uvC(P.b, P.gy[1])}.`, tipB = (P, v) => `Go across from ${vs(v)} to the line, then down. Each small square along the bottom is ${uvC(P.a, P.gx[1])}.`;
const mqC = (P, tab, i, j) => Object.assign({ tab, kind:tab === 1 ? "fact" : "pair", i:i || 0, j:j || 0, lvl:"b" }, P.$ ? { own:true, o:{ a:P.a.n, b:P.b.n, f:P.f } } : { id:P.id });
/* a converted number, as a sentence gives it */
const cvN = (P, v) => P.ex && isR2(v) ? r6(v) : +v.toFixed(v >= 20 ? 0 : 1), cv = (P, v) => vs(cvN(P, v), 3), cvU = (P, u, v) => `${P.ex && isR2(v) ? "" : "about "}${uvC(u, cvN(P, v), 3)}`;
/* a number and its unit stay together */
const nbC = t => t.replace(/(\d) (?=[°a-zA-Z])/g, "$1\u00a0");
const wdC = v => String(v >= 20 ? Math.round(v) : Math.round(v * 10) / 10).length > 3 ? "wide" : "co", hm = u => `How many ${u.n} is that?`;
/* a slip in a reading is near a number, not on it */
const slipR = (ans, tol, list) => { const out = [], ok = x => Math.abs(x - ans) > tol + 1e-9; list.forEach(([x, msg]) => { if(x == null || !isFinite(x)) return; (Math.abs(x) < 2 ? [x] : [x, Math.round(x), Math.floor(x), Math.ceil(x), r6(Math.round(x * 10) / 10)]).forEach(y => { if(ok(y) && !out.some(z => Math.abs(z.x - y) < 1e-9)) out.push({ x:y, msg }); }); }); return out; };
/* small squares counted as 1 each: [the answer, numbers every, small squares every] */
const ones = (v, [M, m]) => { const n = Math.floor(v / M + 1e-9), k = Math.round((v - n * M) / m); return m !== 1 && k > 0 ? n * M + k : null; };
const sqW = (u, m) => `Each small square is ${uvC(u, m)}, not 1.`;
/* a reading from a to b (go), or back from b to a: the box, and what to say */
function boxC(P, v, back, o){
  const k = kC(P), a = r6(back ? v / k : v * k), g = back ? P.gx : P.gy, u = back ? P.a : P.b, from = back ? P.b : P.a, tol = g[1] / 2;
  return F(a, Object.assign({ w:wdC(a), tol, unit:P.$ ? u.n : u.s || u.n, al:`the number of ${u.n}`, slips:slipR(a, tol, [[ones(a, g), sqW(u, g[1])], [back ? v * k : v / k, `That starts on the wrong axis. ${vs(v)} is a number of ${from.n}, so start at ${vs(v)} on the ${from.n} axis.`], [v, `${vs(v)} is the number you started with.`]]) }, o || {}));
}
const wayC = (P, v, back) => { const k = kC(P), a = r6(back ? v / k : v * k); return back ? `Start at ${vs(v)} up the side, go across to the line, then down: ${cvU(P, P.a, a)}.` : `Start at ${vs(v)} along the bottom, go up to the line, then across: ${cvU(P, P.b, a)}.`; };
const readPic = (P, o) => gdPic(P, plC(P, o), [lnC(kC(P))], [[kC(P), 0]], `A conversion graph, a straight line from (0, 0): ${P.a.n} along the bottom, ${P.b.n} up the side`);
/* what to read: [number, sentence, which of the tool's own it is] */
const HOTEL = P => [[7 * P.f[1], `A plane ticket costs ${uvC(P.b, 7 * P.f[1])}.`, 0], [3 * P.f[1], `A hotel room costs ${uvC(P.b, 3 * P.f[1])} a night.`, 1]];
const goL = P => P.$ ? [600, 400].map((v, i) => [v, `${pick(PEOPLE)} changes ${uvC(P.a, v)}.`, i]) : P.go.map((z, i) => [z[0], nbC(z[1]), i]), retL = P => P.$ ? HOTEL(P) : P.ret.map((z, i) => [z[0], nbC(z[1]), i]);
const rateC = P => P.$ ? `${factC(P)}. This graph uses that rate. ` : "";

/* ---------- more, or fewer? ---------- */
function cgMore(level){
  const P = prC(level), back = Math.random() < .5, [v, say, i] = pick(back ? retL(P) : goL(P)), k = kC(P), A = back ? P.b : P.a, B = back ? P.a : P.b, r = back ? 1 / k : k, big = r > 1, c = big ? [P.cmp[1], P.cmp[0]] : [P.cmp[0], P.cmp[1]];
  const n = r6(v * r), aB = `One ${A.one} is`;
  return withS(FORMQ(OLQ(mqC(P, 2, back ? 0 : i, back ? i : 0), { cat:"cg-more", key:"mo" + P.id, after:true, only2:back ? ["back"] : ["read"], tips:{ read:tipR(P, v), back:tipB(P, v) }, view:"One Line, Two Units", q:`${say} You want to know that in ${B.n}. ${cap(factC(P))}.`, why:() => `${cap(factC(P))}. So one ${A.one} is ${c[0]} than one ${B.one}, and it takes ${big ? "more" : "fewer"} ${B.n}: ${cvU(P, B, n)}.` }),
    [rowPick(aB, [[`${c[0]} than one ${B.one}`], [`${c[1]} than one ${B.one}`, `${cap(factC(P))}: which one do you need fewer of?`]]), rowPick(`The number of ${B.n} is`, [[big ? `more than ${vs(v)}` : `less than ${vs(v)}`], [big ? `less than ${vs(v)}` : `more than ${vs(v)}`, `One ${A.one} is ${c[0]} than one ${B.one}. So do you need more ${B.n}, or fewer?`]])]), { also:p => p[0] !== p[1] && p[0] != null && p[1] != null ? `Those two don’t go together. If each one is ${P.cmp[1]}, you need fewer of them.` : "" });
}

/* ---------- which line shows the fact? ---------- */
function cgLine(level){
  const P = prC(level), k = kC(P), X = XC(P), Y = k * X, c0 = Y * pick([.3, .36]), m3 = k * pick([.55, .6]), L = shuffle([["ok", k, 0], ["up", (Y - c0) / X, c0], ["low", m3, 0]]), col = ["#6d28d9", "#c2410c", "#0369a1"], at = [.62, .8, .46], pl = plC(P);
  const lab = (n, m, c, q, cl, w) => ({ raw:g => { const x = X * q, y = c + m * x; return `<text x="${f1q(g.X(x) + (w === "low" ? 9 : -9))}" y="${f1q(g.Y(y) + (w === "low" ? 19 : -8))}" text-anchor="${w === "low" ? "start" : "end"}" font-size="19" class="halo ui" fill="${cl}">${n}</text>`; } });
  const pic = s => picV(pl, L.flatMap(([w, m, c], i) => [lnC(m, c, s && w !== "ok" ? "#94a3b8" : s ? CGRN : col[i], { sw:s && w !== "ok" ? 2 : 3 }), lab("ABC"[i], m, c, w === "low" ? .72 : w === "up" ? .3 : .55, s && w !== "ok" ? "#64748b" : s ? CGRN : col[i], w)]).concat(s ? [PTV([X, Y], CGRN, { t:"", at:"l" }), PTV([0, 0], CGRN, { t:"" })] : []), "Three lines, A, B and C, on one grid"), o = L.findIndex(z => z[0] === "ok");
  const w = { up:`At 0 ${P.a.n}, that line isn’t at 0. But 0 ${P.a.n} is 0 ${P.b.n}.`, low:`Try ${uvC(P.a, X)}. It should be ${abC(P)}${uvC(P.b, r6(Y))}.` };
  return MC(OLQ(mqC(P, 1), { cat:"cg-line", key:"li" + P.id, after:true, only2:["zero", "far", "draw", "check"], view:"Make the graph", q:`${cap(factC(P))}. Which line shows that?`, pic:pic(0), pic2:() => pic(1), opts:L.map((z, i) => `Line ${"ABC"[i]}`), right:o, keep:true, row:true, whys:L.map(z => w[z[0]] || null), why:() => `It has to go through ${PTH([0, 0])}, because 0 ${P.a.n} is 0 ${P.b.n}. And ${uvC(P.a, X)} has to be ${abC(P)}${uvC(P.b, r6(Y))}: ten times the fact. Only line ${"ABC"[o]} does both.` }));
}

/* ---------- what is one small square worth? ---------- */
function cgScale(level){
  const P = prC(level, P => P.gy[1] !== 1 || P.gx[1] !== 1, "s"), box = (u, [M, m]) => F(m, { w:wdC(m), unit:u.s || u.n, al:`one small square, in ${u.n}`, slips:slipL(m, [[M, `That is from one number to the next. How many small squares does it take?`], [M / m, `That is how many small squares there are from 0 to ${vs(M)}. Share the ${vs(M)} between them.`], [m === 1 ? null : 1, `Count: there are ${wordN(M / m)} small squares from 0 to ${vs(M)}.`]]) });
  const w = (u, [M, m], t) => M === m ? `${t}, every line has its own number, so a small square is ${uvC(u, m)}` : `${t}, ${wordN(M / m)} small squares make ${vs(M)}, and ${NW(`${vs(M)} ÷ ${M / m} = ${vs(m)}`)}`;
  return NUMQ({ cat:"cg-scale", key:"sc" + P.id, q:`Here is a graph to change ${P.a.n} to ${P.b.n}. How much is one small square worth?`, pic:picV(plC(P), [lnC(kC(P))], "A conversion graph with big and small squares"), why:() => `${w(P.a, P.gx, "Along the bottom")}. ${w(P.b, P.gy, "Up the side")}.` }, [box(P.a, P.gx), box(P.b, P.gy)], "Along the bottom: @0@|Up the side: @1@");
}

/* ---------- read it: one way, back the other way, or both ---------- */
const chkL = (P, v, back) => onSq(back ? v / kC(P) : v * kC(P), (back ? P.gx : P.gy)[1]);
function cgRead(level, P0){
  const P = P0 || prC(level), [v, say, i] = pick(goL(P));
  return NUMQ(OLQ(mqC(P, 2, i, 0), { cat:P.$ ? "cg-cur" : "cg-read", key:"re" + P.id, after:true, calc:false, only2:["read"], tips:{ read:tipR(P, v) }, view:"One Line, Two Units", q:`${rateC(P)}${say} ${hm(P.b)}`, pic:readPic(P), why:() => wayC(P, v, false) }), [boxC(P, v, false)], "@0@");
}
function cgBack(level, P0){
  const P = P0 || prC(level), [v, say, i] = pick(retL(P));
  return NUMQ(OLQ(mqC(P, 2, 0, i), { cat:P.$ ? "cg-cur" : "cg-back", key:"ba" + P.id, after:true, calc:false, only2:["back"], tips:{ back:tipB(P, v) }, view:"One Line, Two Units", q:`${rateC(P)}${say} ${hm(P.a)}`, pic:readPic(P), why:() => wayC(P, v, true) }), [boxC(P, v, true)], "@0@");
}
function cgBoth(level){
  const P = prC(level, P => level !== "spicy" || P.lv === "c"), [v, s1, i] = pick(goL(P)), [u, s2, j] = pick(retL(P)), A = uvC(P.a, v), B = uvC(P.b, u), f = [boxC(P, v, false), boxC(P, u, true)], sw = Math.random() < .5;
  return NUMQ(OLQ(mqC(P, 2, i, j), { cat:"cg-read", key:"bo" + P.id, after:true, calc:false, only2:["read", "back"], tips:{ read:tipR(P, v), back:tipB(P, u) }, view:"One Line, Two Units", q:sw ? `${s2} ${s1} Read the graph both ways.` : `${s1} ${s2} Read the graph both ways.`, pic:readPic(P), why:() => `${wayC(P, v, false)} ${wayC(P, u, true)}` }), f, sw ? `${B} is @1@|${A} is @0@` : `${A} is @0@|${B} is @1@`);
}
/* money: the rate is in the question */
function cgCur(level){ const P = pick(CPR.filter(P => level !== "mild" || ![110, 5500].includes(P.f[1]))); return Math.random() < .35 ? cgRead(level, P) : cgBack(level, P); }

/* ---------- draw the graph from one fact ---------- */
const gradS = s => s.y / s.x, sayE = (P, X, y) => `Your line says ${uvC(P.a, X)} is ${uvC(P.b, r6(+y.toPrecision(4)))}.`;
function lineS(g, win, m, c, col, d){ const [x0, x1, , y1] = win, xe = Math.min(x1, m > 0 ? (y1 - c) / m : x1); return `<path d="M${f1q(g.X(x0))} ${f1q(g.Y(c))}L${f1q(g.X(xe))} ${f1q(g.Y(c + m * xe))}" fill="none" stroke="${col}" stroke-width="3.2" stroke-linecap="round"${d ? ' stroke-dasharray="8 6"' : ""}/>`; }
const howC = how => how === "ok" || how === "ans" ? FCOL.ok : how === "bad" ? FCOL.bad : FCOL.f;
function cgDraw(level){
  const free = level !== "sweet", P = level === "medium" && Math.random() < .4 ? pick(CPR.filter(P => P.f[1] < 200)) : prC(level), k = kC(P), X = XC(P), Y1 = r6(k * X), pl = plC(P, { W:520, H:330 }), [sx, sy] = [P.gx[1], P.gy[1]], tol = sy / 2;
  const st0 = free ? { x:r6(Math.round(X * .5 / sx) * sx), y:r6(Math.round((k < P.Y / X * .6 ? .85 : .25) * P.Y / sy) * sy) } : { x:X, y:r6(Math.round((Math.random() < .5 ? .4 : .62) * Y1 / sy) * sy) };
  pl.aria = `A grid: ${P.a.n} along the bottom, ${P.b.n} up the side. Drag the point, or choose it with the Tab key and move it with the arrow keys. The line goes from (0, 0) through the point.`;
  return PADQ({ cat:"cg-draw", key:"dr" + P.id, q:`${cap(factC(P))}. ${free ? "Draw the conversion graph: drag the point until the line is right." : `Draw the conversion graph: drag the end of the line to the right height.`}`, why:() => `The line starts at ${PTH([0, 0])}. Ten times the fact gives a point at the other end: ${uvC(P.a, X)} is ${abC(P)}${uvC(P.b, Y1)}.` },
    { plane:pl, st:st0, ans:{ x:X, y:Y1 },
      hs:[{ name:free ? "The point on the line" : "The end of the line", c:FCOL.g, dir:free ? "xy" : "y", at:s => [s.x, s.y], put:(s, x, y) => { if(free) s.x = snapQ(x, sx / 2, sx, X); s.y = snapQ(y, sy / 2, sy / 2, P.Y); return s; }, step:[sx / 2, sy / 2], say:s => `${uvC(P.a, s.x)}, ${uvC(P.b, s.y)}` }],
      draw:(s, g, how) => lineS(g, pl.win, gradS(s), 0, howC(how), how === "ans") + endQ(g.X(0), g.Y(0), "c", FCOL.ink, 4.4) + (how ? endQ(g.X(s.x), g.Y(s.y), "c", howC(how), 5) : ""),
      tell:s => free ? P.$ ? `The point is ${vs(s.x)} along and ${vs(s.y)} up.` : `The point is at ${uvC(P.a, s.x)} and ${uvC(P.b, s.y)}.` : sayE(P, X, s.y),
      chk:s => {
        const e = gradS(s) * X, d = Math.abs(e - Y1); if(d <= tol + 1e-6) return true;
        if(Math.abs(s.y - k * s.x) <= tol + 1e-6 && s.x < X * .45) return { nudge:`That point is close, but it is near ${PTH([0, 0])}, so a small slip there is a big one at the other end. Drag it further along the line.` };
        if(Math.abs(e - X / k) < tol * 3) return `That is the graph of ${uvC(P.a, P.f[1])} for ${uvC(P.b, P.f[0])}. Which number goes along the bottom?`;
        if(Math.abs(e - (X + P.f[1] - P.f[0])) < tol) return "That adds the same amount every time. It is multiplying that stays the same.";
        return e > Y1 ? `Too steep: your line says ${uvC(P.a, P.f[0])} is more than ${uvC(P.b, P.f[1])}.` : `Not steep enough: your line says ${uvC(P.a, P.f[0])} is less than ${uvC(P.b, P.f[1])}.`;
      } });
}
/* a graph from y = kx, with a fraction */
function cgDrawEq(level){
  const [n, d, X, Y, gx, gy] = pick([[3, 4, 12, 10, [2, 1], [2, 1]], [2, 3, 12, 10, [2, 1], [2, 1]], [5, 4, 12, 16, [2, 1], [2, 1]], [8, 5, 10, 16, [2, 1], [2, 1]], [2, 5, 20, 10, [5, 1], [2, 1]], [4, 3, 12, 16, [2, 1], [2, 1]], [5, 2, 10, 25, [2, 1], [5, 1]], [5, 6, 12, 10, [2, 1], [2, 1]]]), k = n / d, P = { a:{ n:"x" }, b:{ n:"y" }, gx, gy, Y }, pl = plC(P, { X, W:500, H:330, xt:null, yt:null }), E = vrH(DIRV(k)).replace(kN(k), FR(vs(n), vs(d))), sl = "Try a number for x that is easy to work with";
  pl.aria = "A grid. Drag the point, or choose it with the Tab key and move it with the arrow keys. The line goes from (0, 0) through the point.";
  return PADQ({ cat:"cg-draw", key:"deq" + n + d, q:`Draw the graph of ${E}. Drag the point until the line is right.`, why:() => `Choose a number for ${X_} that ${d} goes into. When ${EQ0(`${X_} = ${X}`)}, ${EQ0(`${Y_} = ${FR(vs(n), vs(d))} × ${X} = ${vs(k * X)}`)}. The gradient is ${FR(vs(n), vs(d))}: ${n} up for every ${d} across.` },
    { plane:pl, st:{ x:Math.round(X / 2), y:r6(Math.round((k < Y / X * .75 ? .8 : .3) * Y)) }, ans:{ x:X, y:r6(k * X) }, hs:[{ name:"The point on the line", c:FCOL.g, dir:"xy", at:s => [s.x, s.y], put:(s, x, y) => { s.x = snapQ(x, .5, 1, X); s.y = snapQ(y, .5, .5, Y); return s; }, step:[.5, .5] }],
      draw:(s, g, how) => lineS(g, pl.win, gradS(s), 0, howC(how), how === "ans") + endQ(g.X(0), g.Y(0), "c", FCOL.ink, 4.4) + (how ? endQ(g.X(s.x), g.Y(s.y), "c", howC(how), 5) : ""),
      tell:s => `The line goes through ${PTH([0, 0])} and ${PTH([s.x, s.y])}.`,
      chk:s => { const e = gradS(s) * X, d1 = Math.abs(e - k * X); if(d1 <= .5 + 1e-6) return true; if(Math.abs(s.y - k * s.x) <= .5 + 1e-6 && s.x < X * .45) return { nudge:`That point is close, but it is near ${PTH([0, 0])}, so a small slip there is a big one at the other end. Drag it further along the line.` }; return Math.abs(gradS(s) - d / n) < .06 ? `That is upside down: ${d} up for every ${n} across. The top number is the up.` : e > k * X ? "Too steep." : "Not steep enough."; } });
}
/* °C to °F, or to kelvins: the line doesn't start at (0, 0) */
function cgDrawT(level){
  const Z = pick([UZ.temp, UZ.temp, UZ.kelvin]), F_ = Z.id === "temp", X = 50, m = Z.m.v, y1 = Z.c + m * X, P = { a:Z.a, b:Z.b, gx:Z.gx, gy:Z.gy, Y:Z.Y }, pl = plC(P, { X, W:520, H:330 }), sy = Z.gy[1], tol = sy / 2;
  pl.aria = `A grid: ${Z.a.n} along the bottom, ${Z.b.n} up the side. Drag each end of the line, or choose an end with the Tab key and move it with the up and down arrow keys.`;
  return PADQ({ cat:"cg-lin", key:"dt" + Z.id, q:`${uvC(Z.a, 0)} is ${F_ ? "" : "about "}${uvC(Z.b, Z.c)}. ${F_ ? `Every ${uvC(Z.a, 5)} more is another ${uvC(Z.b, 9)}.` : `Every ${uvC(Z.a, 1)} more is another ${uvC(Z.b, 1)}.`} Draw the conversion graph: drag each end of the line.`, why:() => `At ${uvC(Z.a, 0)} the line is at ${vs(Z.c)}. At ${uvC(Z.a, X)} it is ${F_ ? NW(`${vs(Z.c)} + 10 × 9 = ${vs(y1)}`) : NW(`${vs(Z.c)} + 50 = ${vs(y1)}`)}. It is a straight line, but it doesn’t start at ${PTH([0, 0])}, so it isn’t a direct variation.` },
    { plane:pl, st:{ a:0, b:r6(sy * Math.round(Z.Y * .55 / sy)) }, ans:{ a:Z.c, b:y1 }, hs:[{ name:`The line at ${uvC(Z.a, 0)}`, c:CORA, dir:"y", at:s => [0, s.a], put:(s, x, y) => { s.a = snapQ(y, sy / 5, 0, Z.Y); return s; }, step:[1, sy / 5] }, { name:`The line at ${uvC(Z.a, X)}`, c:FCOL.g, dir:"y", at:s => [X, s.b], put:(s, x, y) => { s.b = snapQ(y, sy / 5, 0, Z.Y); return s; }, step:[1, sy / 5] }],
      draw:(s, g, how) => `<path d="M${f1q(g.X(0))} ${f1q(g.Y(s.a))}L${f1q(g.X(X))} ${f1q(g.Y(s.b))}" fill="none" stroke="${howC(how)}" stroke-width="3.2" stroke-linecap="round"${how === "ans" ? ' stroke-dasharray="8 6"' : ""}/>` + (how ? endQ(g.X(0), g.Y(s.a), "c", howC(how), 5) + endQ(g.X(X), g.Y(s.b), "c", howC(how), 5) : ""),
      tell:s => `${uvC(Z.a, 0)} is ${uvC(Z.b, s.a)}, and ${uvC(Z.a, X)} is ${uvC(Z.b, s.b)}.`,
      chk:s => { const A = Math.abs(s.a - Z.c) <= tol + 1e-6, B = Math.abs(s.b - y1) <= tol + 1e-6; if(A && B) return true; if(!A && s.a < tol) return `At ${uvC(Z.a, 0)} the line isn’t at 0. Read the first sentence again.`; if(A && Math.abs(s.b - m * X) <= tol) return `The other end is ${vs(m * X)} more than the start, so add the ${vs(Z.c)}.`; return A ? "The start is right. Check the other end." : B ? "The far end is right. Check the start." : "Check both ends."; } });
}

/* ---------- which scale fits? ---------- */
function cgFit(level){
  const P = prC(level, P => P.gy[0] / P.gy[1] > 1 || true, "f"), X = XC(P), y1 = r6(kC(P) * X), M = P.gy[0], n = P.Y / M, u = P.b, top = m => uvC(u, r6(m * n));
  return MC(OLQ(mqC(P, 1), { cat:"cg-fit", key:"fi" + P.id, after:true, only2:["zero", "far", "draw", "check"], view:"Make the graph", q:`${cap(factC(P))}. You are making a graph for up to ${uvC(P.a, X)}. Your grid has ${wordN(n)} big squares up the side. How much should each one be worth?`, opts:[M, M / 2, M * 2, M * 10].map(m => uvC(u, r6(m))), whys:[null, `Then the side stops at ${top(M / 2)}, and the line goes off the top.`, `It fits, but the side goes up to ${top(M * 2)}, so the line only uses about half of the grid. It is harder to read.`, `Then the side goes up to ${top(M * 10)}, and the line is squashed along the bottom.`], why:() => `${uvC(P.a, X)} is ${abC(P)}${uvC(u, y1)}, so the side has to go up to at least that. ${cap(wordN(n))} big squares of ${uvC(u, M)} make ${uvC(u, P.Y)}. The line fits, and it uses most of the grid.` }));
}

/* ---------- past the edge ---------- */
function cgEdge(level){
  const sp = level === "spicy", md = level === "medium", P = prC(level, P => P.off && (!sp || P.id !== "screen"), "e"), k = kC(P), i = rnd(0, P.off.length - 1), z = P.off[i], tol = P.gy[1] / 2, E = uvC(P.a, XC(P)), Eb = uvC(P.b, P.Y);
  const mq = tab => mqC(P, 3, i), O = o => OLQ(mq(), Object.assign({ cat:"cg-edge", after:true, only2:["stuck", "zoom", "two", "why"], view:"Off the edge", pic:readPic(P) }, o));
  if(level === "sweet" || level === "mild"){
    const y0 = r6(k * z.base), y1 = r6(k * z.v), b1 = boxC(P, z.base, false), f2 = F(y1, { w:"wide", tol:tol * z.mult, unit:P.b.s || P.b.n, al:`the number of ${P.b.n}`, slips:slipR(y1, tol * z.mult, [[y0, `That is for ${uvC(P.a, z.base)}. ${vs(z.v)} is ${vs(z.mult)} times as much.`], [y0 + z.v - z.base, `Going from ${vs(z.base)} to ${vs(z.v)} is multiplying by ${vs(z.mult)}, not adding.`], [y0 * z.mult / 10, `Check: ${NW(`${vs(z.base)} × ? = ${vs(z.v)}`)}`], [y0 * z.mult * 10, `Check: ${NW(`${vs(z.base)} × ? = ${vs(z.v)}`)}`]]) });
    const why = () => `${NW(`${vs(z.base)} × ${vs(z.mult)} = ${vs(z.v)}`)}. ${cap(uvC(P.a, z.base))} is ${cvU(P, P.b, y0)}, so ${uvC(P.a, z.v)} is ${abC(P)}${NW(`${cv(P, y0)} × ${vs(z.mult)} = ${vs(r6(cvN(P, y0) * z.mult))}`)}. That works because the graph starts at ${PTH([0, 0])}.`;
    return level === "sweet" ? NUMQ(O({ key:"ed" + P.id, q:`${nbC(z.say)} The graph stops at ${E}. How many ${P.b.n} is that?`, why }), [b1, f2], `${uvC(P.a, z.base)} is @0@|${uvC(P.a, z.v)} is @1@`) : NUMQ(O({ key:"ed" + P.id, q:`${nbC(z.say)} The graph stops at ${E}. How many ${P.b.n} is that?`, why }), [f2], `@0@`);
  }
  const [tot, parts] = P.two, yt = r6(k * tot);
  if(sp){ /* the other way: start from the side, past the top */
    const B = r6(k * z.v), A = z.v, t = P.gx[1] / 2 * z.mult, b0 = r6(B / z.mult);
    return NUMQ(O({ key:"eb" + P.id, q:`The side of this graph stops at ${Eb}. How many ${P.a.n} is ${uvC(P.b, B)}?`, why:() => `${NW(`${vs(b0)} × ${vs(z.mult)} = ${vs(B)}`)}. ${uvC(P.b, b0)} is ${abC(P)}${uvC(P.a, z.base)}, so it is ${abC(P)}${uvC(P.a, A)}. The graph starts at ${PTH([0, 0])}, so multiplying works on both axes.` }), [F(A, { w:"wide", tol:t, unit:P.a.s || P.a.n, al:`the number of ${P.a.n}`, slips:slipR(A, t, [[B * k, `That multiplies. Going from ${P.b.n} back to ${P.a.n}, start on the other axis.`], [z.base, `That is for ${uvC(P.b, b0)}. Now multiply by ${vs(z.mult)}.`]]) })], "@0@");
  }
  const say = parts.map(v => vs(v)).join(" + ");
  return NUMQ(O({ key:"et" + P.id, q:`The graph stops at ${E}. How many ${P.b.n} is ${uvC(P.a, tot)}?`, only2:["stuck", "zoom", "two", "why"], why:() => `Break it up: ${NW(`${say} = ${vs(tot)}`)}. Reading each part gives ${NW(`${parts.map(v => cv(P, r6(k * v))).join(" + ")}`)}, which is ${cvU(P, P.b, yt)}. The graph starts at ${PTH([0, 0])}, so the parts add up.` }), [F(yt, { w:"wide", tol:tol * parts.length, unit:P.b.s || P.b.n, al:`the number of ${P.b.n}`, slips:slipR(yt, tol * parts.length, [[tot / k, `That goes the wrong way. ${vs(tot)} is a number of ${P.a.n}.`], [k * XC(P), `That is for ${E}. There is more to add.`], [k * XC(P) + tot - XC(P), `${uvC(P.a, tot - XC(P))} more isn’t ${uvC(P.b, tot - XC(P))} more. Read that part from the graph as well.`]]) })], "@0@");
}

/* ---------- the equation ---------- */
const EQP = { mild:["inch", "mile", "acre", "speed"], medium:["mile", "kg", "foot", "acre", "speed", "knot", "gallon", "tyre"], spicy:["mile", "kg", "foot", "speed", "acre"] };
function cgEq(level){
  const rev = level === "spicy", P = pairOf(pick(EQP[level])), k = kC(P), A = rev ? P.b : P.a, B = rev ? P.a : P.b, r = rev ? rat(P.f[0], P.f[1]).v : k, R = VR(1, r), [a, b] = rev ? [P.f[1], P.f[0]] : P.f, ask = `${cap(factC(P))}. ${X_} is the number of ${A.n}, and ${Y_} is the number of ${B.n}.`;
  const o = OLQ(mqC(P, rev ? 5 : 1), { cat:"cg-eq", key:"eq" + P.id, after:true, only2:rev ? ["two5", "grad", "mean", "prod"] : ["zero", "far", "draw", "check", "eq"], set:{ lvl:"c" }, view:rev ? "Swap the axes" : "Make the graph", q:`${ask} ${level === "mild" ? "Which equation is right?" : "Write the equation of the graph."}`, why:() => `The graph starts at ${PTH([0, 0])}, so ${vrG(1)}. ${K_} is the number of ${B.n} for one ${A.one}: ${EQ0(`${FR(vs(b), vs(a))}${kN(r) === ratH(rat(b, a)) ? "" : ` = ${kN(r)}`}`)}. So ${vrH(R)}.` });
  if(level === "mild") return MC(Object.assign(o, { opts:[vrH(R), vrH(DIRV(1 / r)), EQ0(`${Y_} = ${X_} ${b > a ? "+" : "−"} ${vs(Math.abs(b - a))}`), vrH(DIRV(b))], whys:[null, `Try ${EQ0(`${X_} = ${vs(a)}`)}. It should give ${vs(b)}.`, `That works for ${uvC(A, a)}, but at ${EQ0(`${X_} = 0`)} it doesn’t give 0.`, `${vs(b)} is for ${uvC(A, a)}, not for 1.`] }));
  return VARQ(o, R, { thru:[a, b], slips:[[x => a / b * x, rev ? `That changes ${B.n} to ${A.n}. Here ${X_} is the number of ${A.n}.` : `Try ${EQ0(`${X_} = ${vs(a)}`)}. It should give ${vs(b)}.`], [x => b * x, `${vs(b)} is for ${uvC(A, a)}. ${K_} is for one ${A.one}.`]] });
}
const pairOf = id => UPR.find(P => P.id === id);

/* ---------- swap the axes ---------- */
function cgSwap(level){
  const P = level === "spicy" ? pick([curBy("British pounds"), curBy("Fijian dollars"), curBy("euros")]) : pairOf(pick(["inch", "hand", "mile", "acre", "tbsp", "speed"])), k = kC(P), q = rat(P.f[0], P.f[1]).v;
  return withS(FORMQ(OLQ(mqC(P, 5), { cat:"cg-swap", key:"sw" + P.id, after:true, only2:["two5", "grad", "mean", "prod"], view:"Swap the axes", q:`${cap(factC(P))}. This is the graph. Then it is drawn again with ${P.b.n} along the bottom.`, pic:picV(plC(P), [lnC(k), PTV([XC(P), r6(k * XC(P))], CTEA, { t:`(${vs(XC(P))}, ${vs(r6(k * XC(P)))})`, at:"l" })], "A conversion graph with one point marked"), why:() => `Gradient is up ÷ across: ${NW(`${vs(r6(k * XC(P)))} ÷ ${vs(XC(P))} = ${kN(k)}`)}, the number of ${P.b.n} for one ${P.a.one}. With the axes swapped it is ${NW(`${vs(XC(P))} ÷ ${vs(r6(k * XC(P)))} = ${kN(q)}`)}, the number of ${P.a.n} for one ${P.b.one}. Each gradient is the reciprocal of the other.` }),
    [rowNum("The gradient of this graph is", k, { w:"co", frac:!isR2(k), al:"the gradient", slips:slipL(k, [[q, "That is across ÷ up. Gradient is up ÷ across."]]) }), rowPick("It is the number of", [[`${P.b.n} for one ${P.a.one}`], [`${P.a.n} for one ${P.b.one}`, `Go 1 across: that is one ${P.a.one}. How far up does the line go?`]]), rowNum("Drawn again, the gradient is", q, { w:"co", frac:!isR2(q * 10), al:"the gradient with the axes swapped", slips:slipL(q, [[k, `It changes: now one step across is one ${P.b.one}.`], [-k, "Swapping the axes doesn’t make the line go down."], [-q, "Swapping the axes doesn’t make the line go down."]]) })]), {});
}

/* ---------- two currencies on one graph ---------- */
/* [one, the other, dollars] that read on the small squares */
const DUO = [["New Zealand dollars", "euros"], ["Singapore dollars", "British pounds"], ["New Zealand dollars", "British pounds"], ["Fijian dollars", "euros"]];
function duoC(){ const [P, R] = pick(DUO).map(curBy), Y = P.Y, G = { a:AUD, b:{ n:"what you get", s:"" }, gx:[200, 50], gy:[200, 50], Y, f:P.f }, pl = plC(G, { X:1000, yt:"What you get", W:470, H:330 }), L = [[P, CPUR], [R, CORA]];
  const nm = (Q, c, up) => ({ raw:g => { const x = up ? 690 : 610, y = kC(Q) * x; return `<text x="${f1q(g.X(x) + (up ? -14 : 8))}" y="${f1q(g.Y(y) + (up ? -4 : 20))}" text-anchor="${up ? "end" : "start"}" font-size="14.5" class="halo ui" fill="${c}">${cap(Q.b.n)}</text>`; } });
  return { P, R, G, pic:ex => { const lay = [lnC(kC(P), 0, CPUR), lnC(kC(R), 0, CORA), nm(P, CPUR, true), nm(R, CORA, false)].concat(ex || []); return ex ? picV(pl, lay, "Two conversion graphs on one grid") : gdPic(G, pl, lay, [[kC(P), 0, CPUR], [kC(R), 0, CORA]], `Two conversion graphs on one grid, both from (0, 0): Australian dollars along the bottom, ${P.b.n} and ${R.b.n} up the side`); } };
}
const ratesC = (P, R) => `On one day, ${uvC(AUD, 100)} bought ${uvC(P.b, P.f[1])}, or ${uvC(R.b, R.f[1])}.`;
function cgTwo(level){
  const D = duoC(), { P, R } = D, v = pick([500, 500, 750, 250].filter(v => [P, R].every(Q => onSq(kC(Q) * v, 25)))), box = Q => { const a = r6(kC(Q) * v), O = Q === P ? R : P; return { w:"wide", tol:25, al:`the number of ${Q.b.n}`, slips:slipR(a, 25, [[kC(O) * v, `That is from the ${O.b.n} line.`], [ones(a, [200, 50]), "Each small square is 50, not 1."]]) }; };
  return FORMQ({ cat:"cg-cur", key:"tw" + P.f[1] + R.f[1], q:`${ratesC(P, R)} You have ${uvC(AUD, v)}.`, pic:D.pic(), pic2:() => D.pic([rdC([v, kC(P) * v], false, CPUR), rdC([v, kC(R) * v], false, CORA)]), why:() => `Up from ${vs(v)}, one line gives ${uvC(P.b, r6(kC(P) * v))} and the other gives ${uvC(R.b, r6(kC(R) * v))}. You get more ${P.b.n} for the same money, so each one is worth less.` },
    [rowNum(`${cap(P.b.n)}`, r6(kC(P) * v), box(P)), rowNum(`${cap(R.b.n)}`, r6(kC(R) * v), box(R)), rowPick(`So one ${R.b.one} is worth`, [[`more than one ${P.b.one}`], [`less than one ${P.b.one}`, `You get more ${P.b.n} for the same money. So is each one worth more, or less?`]])]);
}
function cgChain(level){
  const D = duoC(), up = Math.random() < .5, [S, T] = up ? [D.R, D.P] : [D.P, D.R], v = pick([250, 500, 750].filter(v => onSq(kC(S) * v, 50))), a = r6(kC(S) * v), b = r6(kC(T) * v), who = pick(PEOPLE);
  return NUMQ({ cat:"cg-chain", key:"ch" + S.f[1] + T.f[1], calc:false, q:`${ratesC(D.P, D.R)} ${who} comes home with ${uvC(S.b, a)}. How many ${T.b.n} is that worth?`, pic:D.pic(), pic2:() => D.pic([rdC([v, a], true, S === D.P ? CPUR : CORA), rdC([v, b], false, T === D.P ? CPUR : CORA)]), why:() => `Start at ${vs(a)} up the side, go across to the ${S.b.n} line and down: ${uvC(AUD, v)}. Then go from there to the ${T.b.n} line: ${uvC(T.b, b)}. The two lines share the Australian dollars.` },
    [F(b, { w:"wide", tol:50, unit:T.b.n, al:`the number of ${T.b.n}`, slips:slipR(b, 50, [[v, `That is the number of Australian dollars. Now go to the ${T.b.n} line.`], [kC(T) * a, `${vs(a)} is a number of ${S.b.n}. Find the Australian dollars first.`]]) })], "@0@");
}

/* ---------- linear, but is it a direct variation? ---------- */
const tPlane = (Z, o) => plC({ a:Z.a, b:Z.b, gx:Z.gx, gy:Z.gy, Y:Z.Y }, Object.assign({ X:50 }, o || {}));
const tPic = Z => { const pl = tPlane(Z); return gdPic(null, pl, [lnC(Z.m.v, Z.c)], [[Z.m.v, Z.c]], `A straight line that starts at ${Z.c} on the side axis: ${Z.a.n} along the bottom, ${Z.b.n} up the side`); };
const tmq = Z => ({ tab:4, kind:Z.id, i:0, lvl:"b" });
function cgZero(level){
  const Z = pick([UZ.temp, UZ.temp, UZ.kelvin]), v = pick([10, 20]), f = x => r6(Z.c + Z.m.v * x), ab = Z.ex ? "" : "about ";
  return withS(FORMQ(OLQ(tmq(Z), { cat:"cg-lin", key:"ze" + Z.id, after:true, only2:["read", "try", "start", "name"], view:"Does it start at zero?", q:`This graph changes ${uvC(Z.a, 0).replace(/^0\s*/, "")} to ${Z.b.s}. ${uvC(Z.a, v)} is ${ab}${uvC(Z.b, f(v))}.`, pic:tPic(Z), why:() => `${uvC(Z.a, 0)} is ${ab}${uvC(Z.b, Z.c)}, so the line doesn’t start at ${PTH([0, 0])}. ${uvC(Z.a, 2 * v)} is ${ab}${uvC(Z.b, f(2 * v))}, not ${vs(2 * f(v))}. It is a straight line, but it isn’t a direct variation: doubling doesn’t work.` }),
    [rowNum(`${uvC(Z.a, 0)} is ${ab}`.trim(), Z.c, { w:"co", tol:Z.gy[1] / 2, unit:Z.b.s, al:`0 degrees Celsius in ${Z.b.n}`, slips:slipR(Z.c, Z.gy[1] / 2, [[0, "Look where the line starts, on the side."]]) }), rowNum(`${uvC(Z.a, 2 * v)} is ${ab}`.trim(), f(2 * v), { w:"co", tol:Z.gy[1] / 2, unit:Z.b.s, al:`${2 * v} degrees Celsius in ${Z.b.n}`, slips:slipR(f(2 * v), Z.gy[1] / 2, [[2 * f(v), "That doubles the first one. Read the graph and see."]]) }), rowPick("The graph is", [["linear, but not a direct variation"], ["linear, and a direct variation", `A direct variation starts at (0, 0), and doubling works.`], ["not linear", "Linear means that it is a straight line."]])]), {});
}
function cgTemp(level){
  const Z = UZ.temp, f = x => r6(Z.c + Z.m.v * x), [v, s1] = pick([[25, "It is 25 °C at the beach."], [15, "A cold drink is 15 °C."], [35, "A hot day is 35 °C."], [40, "A heatwave gets to 40 °C."]]), [w, s2] = pick([[104, "A thermometer from the USA says 104 °F."], [86, "The water in a pool is 86 °F."], [50, "A fridge in the USA is at 50 °F, which is too warm."], [68, "A room in New York is at 68 °F."]].filter(z => (z[0] - 32) / 1.8 !== v)), x = r6((w - 32) / 1.8);
  return NUMQ({ cat:"cg-lin", key:"te", calc:false, q:nbC(`${s1} ${s2} Read the graph both ways.`), pic:tPic(Z), pic2:() => picV(tPlane(Z), [lnC(Z.m.v, Z.c), rdC([v, f(v)], false, CORA), rdC([x, w], true, CPUR)], "The graph with both readings drawn on it"), why:() => `${uvC(Z.a, v)} is ${uvC(Z.b, f(v))}, and ${uvC(Z.b, w)} is ${uvC(Z.a, x)}. You read it the same way as any other conversion graph, but it starts at 32 on the side, not at 0.` },
    [F(f(v), { w:"co", tol:5, unit:"°F", al:"degrees Fahrenheit", slips:slipR(f(v), 5, [[1.8 * v, "Don’t forget the start: 0 °C is 32 °F."], [ones(f(v), Z.gy), "Each small square up the side is 10, not 1."]]) }), F(x, { w:"co", tol:2.5, unit:"°C", al:"degrees Celsius", slips:slipR(x, 2.5, [[w / 1.8, "Don’t forget the start: 0 °C is 32 °F."], [f(w), "That starts on the wrong axis. Start on the side, at the °F."]]) })], `${uvC(Z.a, v)} is @0@|${uvC(Z.b, w)} is @1@`);
}
/* an exchange office that takes a fee first */
const FEES = [[10, "euros", .6], [10, "British pounds", .5], [20, "British pounds", .5], [5, "euros", .6], [10, "Singapore dollars", .9], [20, "US dollars", .65]];
function cgFee(level){
  const [fee, cur, r] = pick(FEES), P = curBy(cur), a = 100, y1 = r6(r * (a - fee)), y2 = r6(r * (2 * a - fee));
  return withS(FORMQ({ cat:"cg-lin", key:"fe" + fee + cur, calc:true, q:`An exchange office takes a fee of $${fee}. Then you get ${r} ${cur} for every Australian dollar that is left.`, pic2:() => picV(plC({ a:AUD, b:P.b, gx:[50, 10], gy:[50, 10], Y:Math.ceil(r * 250 / 50) * 50 }, { X:250, W:430, H:260 }), [{ fn:x => r * (x - fee), from:fee, c:CTEA, sw:3 }, PTV([a, y1], CORA, { t:`(${a}, ${vs(y1)})`, at:"b" }), PTV([2 * a, y2], CORA, { t:`(${2 * a}, ${vs(y2)})`, at:"b" }), PTV([fee, 0], CPUR, { t:"" })], "The graph of what you get: a straight line that starts to the right of zero"), why:() => `${NW(`(${a} − ${fee}) × ${r} = ${vs(y1)}`)}, and ${NW(`(${2 * a} − ${fee}) × ${r} = ${vs(y2)}`)}. Twice the dollars gives more than twice the ${cur}, because you only pay the fee once. The graph is a straight line, but it doesn’t start at ${PTH([0, 0])}.` },
    [rowNum(`For $${a} you get`, y1, { w:"co", unit:cur, al:`the number of ${cur} for $${a}`, slips:slipL(y1, [[r * a, "Take the fee off first."], [r * a - fee, `The fee is ${fee} Australian dollars. Take it off before you change the money.`]]) }), rowNum(`For $${2 * a} you get`, y2, { w:"co", unit:cur, al:`the number of ${cur} for $${2 * a}`, slips:slipL(y2, [[2 * y1, "That doubles the first one. You only pay the fee once: work it out."], [r * 2 * a, "Take the fee off first."], [r * 2 * a - fee, `The fee is ${fee} Australian dollars. Take it off before you change the money.`]]) }), rowPick("Is it a direct variation?", [["No"], ["Yes", "Twice the dollars has to give exactly twice as much."]])]), {});
}
const LINEARS = { dir:[["Miles and kilometres", "0 miles is 0 km"], ["Kilograms and pounds", "0 kg is 0 pounds"], ["Kilometres and metres", "0 km is 0 m"], ["Australian dollars and euros, with no fee", "$0 is 0 euros"], ["US gallons and litres", "0 gallons is 0 L"], ["Hours and minutes", "0 hours is 0 minutes"], ["Hectares and square metres", "0 ha is 0 m²"]], lin:[["Degrees Celsius and degrees Fahrenheit", "0 °C is 32 °F"], ["Degrees Celsius and kelvins", "0 °C is about 273 K"], ["Australian dollars and euros, when a $10 fee is taken first", "$10 is 0 euros, so $0 isn’t on it"], ["Kilometres in a taxi and the fare, with $6 to start", "0 km is $6"]] };
function cgSort(level){
  const R = shuffle(LINEARS.dir).slice(0, 3).map(z => z.concat("dir")).concat([LINEARS.lin[0]].concat(shuffle(LINEARS.lin.slice(1)).slice(0, 1)).map(z => z.concat("lin")));
  return SORTQ({ cat:"cg-lin", key:"so", q:"Each pair makes a straight-line graph. Which ones are direct variations?", nudge:"If one is 0, is the other one 0?", why:() => `A direct variation starts at ${PTH([0, 0])}. These don’t: ${R.filter(z => z[2] === "lin").map(z => `${lc(z[0])} (${z[1]})`).join("; ")}.` }, R.map(z => [z[0], z[2]]), [["dir", "Direct"], ["lin", "Not direct"]]);
}

/* ---------- compare two amounts in different units ---------- */
/* id, a number of a, a number of b, the story, the line, [right, wrong] when a is more, and when b is more */
const COMP = [
  { id:"inch", v:14, w:40, q:"One shelf is 14 inches deep. Another is 40 cm deep.", r:"The deeper shelf is the", o:["14 inch one", "40 cm one"] },
  { id:"cup", v:7, w:2000, q:"One jug holds 7 cups. Another holds 2000 mL.", r:"The jug that holds more is the", o:["7 cup one", "2000 mL one"] },
  { id:"tbsp", v:7, w:120, q:"One bottle holds 7 tablespoons. Another holds 120 mL.", r:"The bottle that holds more is the", o:["7 tablespoon one", "120 mL one"] },
  { id:"hand", v:16, w:150, q:"One horse is 16 hands high. Another is 150 cm high.", r:"The taller horse is the", o:["16 hand one", "150 cm one"] },
  { id:"mile", v:45, w:60, q:"A car in the USA goes 45 miles in an hour. A car in Australia goes 60 km in an hour.", r:"The faster car is", o:["in the USA", "in Australia"] },
  { id:"kg", v:25, w:50, q:"An airline lets each bag have a mass of 50 pounds. Ana’s bag has a mass of 25 kg.", r:"Ana’s bag is", o:["over the limit", "under the limit"] },
  { id:"foot", v:60, w:20, q:"A yacht is 60 feet long. A mooring takes boats up to 20 m long.", r:"The yacht", o:["is too long", "fits"] },
  { id:"acre", v:40, w:14, q:"One farm is 40 acres. Another is 14 hectares.", r:"The bigger farm is the", o:["40 acre one", "14 hectare one"] },
  { id:"speed", v:25, w:80, q:"A motorbike is going at 25 m/s. The speed limit is 80 km/h.", r:"The motorbike is", o:["over the limit", "under the limit"] },
  { id:"screen", v:60, w:140, q:"One TV is 60 inches from corner to corner. Another is 140 cm.", r:"The bigger TV is the", o:["60 inch one", "140 cm one"] },
  { id:"knot", v:40, w:65, q:"The wind at one beach is 40 knots. At another it is 65 km/h.", r:"The stronger wind is", o:["40 knots", "65 km/h"] },
  { id:"gallon", v:20, w:85, q:"One fish tank holds 20 US gallons. Another holds 85 L.", r:"The tank that holds more is the", o:["20 gallon one", "85 L one"] },
  { id:"tyre", v:32, w:250, q:"The sticker on a car says 250 kPa. The gauge on the tyre pump says 32 psi.", r:"The tyre needs", o:["less air", "more air"] }
];
/* past the edge of the graph: a number in tens, hundreds or thousands of what it shows */
const COMPX = [
  { id:"mile", v:240, w:350, m:10, q:"A road trip in the USA is 240 miles. One in Australia is 350 km.", r:"The longer trip is", o:["in the USA", "in Australia"] },
  { id:"knot", v:460, w:800, m:10, q:"One plane flies at 460 knots. Another flies at 800 km/h.", r:"The faster plane flies at", o:["460 knots", "800 km/h"] },
  { id:"kg", v:480, w:1200, m:10, q:"A horse has a mass of 480 kg. A float can carry up to 1200 pounds.", r:"The horse is", o:["over the limit", "under the limit"] },
  { id:"foot", v:38000, w:10000, m:1000, q:"One plane flies at 38 000 feet. Another flies at 10 000 m.", r:"The higher plane is at", o:["38 000 feet", "10 000 m"] },
  { id:"gallon", v:15000, w:50000, m:1000, q:"A pool in the USA holds 15 000 US gallons. A pool in Australia holds 50 000 L.", r:"The pool that holds more is", o:["in the USA", "in Australia"] },
  { id:"speed", v:240, w:800, m:10, q:"One plane flies at 240 m/s. Another flies at 800 km/h.", r:"The faster plane flies at", o:["240 m/s", "800 km/h"] },
  { id:"acre", v:450, w:200, m:10, q:"One farm is 450 acres. Another is 200 hectares.", r:"The bigger farm is the", o:["450 acre one", "200 hectare one"] }
];
const compBy = level => { const L = (level === "spicy" ? COMPX : COMP).filter(z => POOLC[level].some(P => P.id === z.id)), P = prC(level, P => L.some(z => z.id === P.id), "c"); return L.find(z => z.id === P.id); };
function cgComp(level){
  const z = compBy(level), P = pairOf(z.id), k = kC(P), y = r6(k * z.v), m = z.m || 1, tol = P.gy[1] / 2 * m, A = y > z.w, o = A ? z.o : [z.o[1], z.o[0]], base = r6(z.v / m);
  return withS(FORMQ({ cat:"cg-comp", key:"co" + z.id, calc:m > 1, q:nbC(z.q), pic:readPic(P), pic2:() => picV(plC(P), [lnC(k), rdC([base, r6(k * base)], false)], "The graph, with the reading drawn on it"), why:() => `${z.m ? `Read ${uvC(P.a, base)}: ${cvU(P, P.b, r6(k * base))}. So ` : ""}${uvC(P.a, z.v)} is ${m > 1 ? `${abC(P)}${uvC(P.b, r6(cvN(P, r6(k * base)) * m))}` : cvU(P, P.b, y)}. That is ${A ? "more" : "less"} than ${uvC(P.b, z.w)}.` },
    [rowNum(`${uvC(P.a, z.v)} is ${abC(P)}`.trim(), y, { w:wdC(y), tol, unit:P.b.s || P.b.n, al:`${plainT(uvC(P.a, z.v))} in ${P.b.n}`, slips:slipR(y, tol, [[z.v / k, `That starts on the wrong axis. ${vs(z.v)} is a number of ${P.a.n}.`], [m === 1 ? ones(y, P.gy) : null, sqW(P.b, P.gy[1])], [m > 1 ? k * base : null, `That is for ${uvC(P.a, base)}. ${vs(z.v)} is ${vs(m)} times as much.`]]) }), rowPick(z.r, [[o[0]], [o[1], `Compare them in the same unit: is ${cv(P, y)} more than ${vs(z.w)}?`]])]), {});
}

/* ---------- spot the mistake ---------- */
function cgMis(level){
  const who = pick(PEOPLE), W0 = pick({ sweet:["short", "add", "sq"], mild:["sq", "axis", "one", "add"], medium:["back", "temp", "zero", "one"], spicy:["worth", "neg", "zero", "temp", "back"] }[level]), Z = (q, L, r, w, y, o) => MISV("cg-mis", W0, q, L, r, w, y, o);
  if(W0 === "short") return Z(`${who} is changing 12 inches to centimetres.`, ["A centimetre is shorter than an inch", "So there will be fewer than 12 centimetres"], "The first line is right. But shorter ones mean that you need more of them", [["An inch is shorter than a centimetre", "2 inches is about 5 cm. Which one do you need fewer of?"], ["It has to be exactly 12 centimetres", "That is only true if they are the same length."], ["Nothing", "Would 12 centimetres reach as far as 12 inches?"]], () => `2 inches is about 5 cm, so 12 inches is about 30 cm. The smaller the unit, the more of them you need.`);
  if(W0 === "add"){ const [a, b, x, u, w] = pick(level === "sweet" ? [[2, 5, 20, "inches", "cm"], [2, 5, 16, "inches", "cm"]] : [[5, 8, 50, "miles", "km"], [5, 11, 40, "kg", "pounds"]]); return Z(`${a} ${u} is about ${b} ${w}. ${who} works out ${x} ${u}.`, [`${b} is ${b - a} more than ${a}`, `So ${x} ${u} is about ${x + b - a} ${w}`], "The fact has to be multiplied, not added to", [[`It should be ${x - b + a} ${w}`, `${a} ${u} is about ${b} ${w}, so the second number is bigger.`], [`${b} isn’t ${b - a} more than ${a}`, "It is. But does that stay the same?"], ["Nothing", `0 ${u} would be ${b - a} ${w}. Does that make sense?`]], () => `${x} is ${NW(`${a} × ${x / a}`)}, so it is about ${NW(`${b} × ${x / a} = ${b * x / a}`)} ${w}. Adding ${b - a} would mean that 0 ${u} is ${b - a} ${w}.`); }
  if(W0 === "sq"){ const P = pairOf(pick(level === "sweet" ? ["inch", "hand"] : ["mile", "kg"])), v = { inch:14, hand:17, mile:30, kg:20 }[P.id], y = r6(kC(P) * v), [M, m] = P.gy, n = Math.floor(y / M + 1e-9) * M, q = Math.round((y - n) / m), U = P.b.s || P.b.n; return Z(`${who} reads ${uvC(P.a, v)} from the graph.`, [`The point is ${q === 1 ? "1 small square" : `${q} small squares`} above ${n}`, `So it is ${n + q} ${U}`], `Each small square is ${m} ${U}, not 1`, [[`The point isn’t ${q === 1 ? "1 small square" : `${q} small squares`} above ${n}`, "Count them: it is. How much is each one worth?"], ["It should start on the other axis", `${v} is a number of ${P.a.n}, so it starts along the bottom.`], ["Nothing", `How many small squares are there from ${n} to ${n + M}?`]], () => `${M / m} small squares make ${M}, so each one is ${m}. ${NW(`${n} + ${q === 1 ? m : `${q} × ${m}`} = ${n + q * m}`)}, so it is ${P.ex ? "" : "about "}${n + q * m} ${U}.`, { pic:picV(plC(P), [lnC(kC(P)), rdC([v, y], false)], "The graph, with the reading drawn on it") }); }
  if(W0 === "axis"){ const P = pairOf(pick(["mile", "kg"])), w = P.id === "mile" ? 40 : 33, x = r6(w / kC(P)), y = Math.round(w * kC(P)); return Z(`A sign says ${uvC(P.b, w)}. ${who} wants it in ${P.a.n}.`, [`Start at ${w} along the bottom`, "Go up to the line, then across", `It is about ${y} ${P.a.n}`], `${w} is a number of ${P.b.n}, so start up the side`, [["Go down to the line, not up", "The line is above the bottom axis."], [`It should be ${NW(`${w} × 2 = ${w * 2}`)} ${P.a.n}`, "Where does the 2 come from?"], ["Nothing", `One ${P.a.one} is ${P.cmp[1]} than one ${P.b.one}. So should there be more ${P.a.n}, or fewer?`]], () => `Start at ${w} up the side, go across to the line, then down: about ${vs(x)} ${P.a.n}. One ${P.a.one} is ${P.cmp[1]} than one ${P.b.one}, so there are fewer of them.`); }
  if(W0 === "one"){ const P = prC(level, P => !P.ex, "m"); return Z(`${who} knows one fact: ${factC(P)}.`, ["A line needs two points", "I only have one, so I can’t draw the graph"], `There is another point: 0 ${P.a.n} is 0 ${P.b.n}`, [["A line only needs one point", "Many lines go through one point."], ["A conversion graph needs at least five points", "Two points are enough for a straight line. More are a good check."], ["Nothing", `What is 0 ${P.a.n} in ${P.b.n}?`]], () => `The line goes from ${PTH([0, 0])} through ${PTH(P.f)}. It helps to use a point further along: ${uvC(P.a, XC(P))} is about ${uvC(P.b, r6(kC(P) * XC(P)))}.`); }
  if(W0 === "back"){ const [P, w] = pick([["mile", 80], ["kg", 44], ["speed", 90], ["gallon", 76]].map(z => [pairOf(z[0]), z[1]])), k = kC(P), x = r6(w / k); return Z(`${vrH(DIRV(k))} changes ${P.a.n} (${X_}) to ${P.b.n} (${Y_}). ${who} changes ${uvC(P.b, w)} to ${P.a.n}.`, [NW(`${w} × ${vs(k)} = ${vs(r6(w * k))}`), `So it is ${abC(P)}${vs(r6(w * k))} ${P.a.n}`], `${w} is ${Y_}, not ${X_}, so divide by ${vs(k)}`, [[`It should be ${NW(`${w} + ${vs(k)}`)}`, "The equation multiplies. Going back undoes that."], [`${NW(`${w} × ${vs(k)}`)} isn’t ${vs(r6(w * k))}`, "It is. But is it the right thing to do?"], ["Nothing", `One ${P.a.one} is ${P.cmp[1]} than one ${P.b.one}. So should the number get bigger, or smaller?`]], () => `${EQ0(`${w} = ${vs(k)}${X_}`)}, so ${EQ0(`${X_} = ${w} ÷ ${vs(k)} = ${vs(x)}`)}. It is ${abC(P)}${uvC(P.a, x)}.`); }
  if(W0 === "temp"){ const v = pick([10, 15, 20]), y = r6(32 + 1.8 * v); return Z(`${uvC(UU.C, v)} is ${uvC(UU.F, y)}. ${who} works out ${uvC(UU.C, 2 * v)}.`, [`${2 * v} is twice ${v}`, NW(`2 × ${y} = ${2 * y}`), `So ${uvC(UU.C, 2 * v)} is ${uvC(UU.F, 2 * y)}`], `Doubling only works if the graph starts at (0, 0). ${uvC(UU.C, 0)} is ${uvC(UU.F, 32)}`, [[`It should be ${NW(`${y} + ${v} = ${y + v}`)}`, "One degree Celsius isn’t the same step as one degree Fahrenheit."], ["The graph isn’t a straight line", "It is: every 5 °C more is another 9 °F."], ["Nothing", `Then 0 °C would be 0 °F. Is it?`]], () => `Every 5 °C more is another 9 °F. From ${v} to ${2 * v} is ${wordN(v / 5)} lots of 5, so add ${NW(`${v / 5} × 9 = ${v / 5 * 9}`)}: ${NW(`${y} + ${v / 5 * 9} = ${r6(32 + 3.6 * v)}`)}. It is ${uvC(UU.F, r6(32 + 3.6 * v))}.`); }
  if(W0 === "zero") return Z(`${uvC(UU.C, 20)} is ${uvC(UU.F, 68)}. ${who} draws the graph.`, [`One point is ${PTH([20, 68])}`, `Every conversion graph starts at ${PTH([0, 0])}`, "Join them with a straight line"], `${uvC(UU.C, 0)} is ${uvC(UU.F, 32)}, so this one starts at 32`, [["The graph should be a curve", "Every 5 °C more is another 9 °F, so it is a straight line."], [`The point should be ${PTH([68, 20])}`, "That is right only if °F go along the bottom."], ["Nothing", "Water freezes at 0 °C. What is that in °F?"]], () => `The line goes through ${PTH([0, 32])} and ${PTH([20, 68])}. A conversion graph starts at ${PTH([0, 0])} only when 0 of one unit is 0 of the other.`);
  if(W0 === "worth") return Z("On one day, 100 Australian dollars bought 9000 Japanese yen, or 60 euros.", ["9000 is much more than 60", "So one yen is worth more than one euro"], "You get more yen for the same money, so each yen is worth less", [["9000 isn’t more than 60", "It is. What does that say about one yen?"], ["One yen and one euro are worth the same", "Then you would get the same number of each."], ["Nothing", "Which would you rather have: 1 yen or 1 euro?"]], () => `One Australian dollar buys 90 yen, but only 0.6 of a euro. The more you get for a dollar, the less each one is worth.`);
  return Z(`On a graph with inches along the bottom and centimetres up the side, the gradient is 2.5. ${who} swaps the axes.`, ["The axes go the other way round", "So the gradient is −2.5"], "The gradient is the reciprocal, 0.4: more centimetres is still more inches", [["The gradient is still 2.5", "One step across is now 1 cm. Is that 2.5 inches?"], ["The gradient is 0", "Then every length would be 0 inches."], ["Nothing", "A negative gradient means that one goes down as the other goes up."]], () => `Now one step across is 1 cm, and that is ${NW("1 ÷ 2.5 = 0.4")} of an inch. The line still goes up.`);
}
