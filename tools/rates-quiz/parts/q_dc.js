/* =====================================================================
   DRAW THE CHANGE — from words to a graph. The plan is the same every
   time: where does it start, which way does it go, and where is it
   steepest? The heights and the numbers don't matter, only the shape.
   ===================================================================== */
/* one part. s what is going on · p what happens, in plain words · it what the graph shows · K · st where it may start [from, to, words], c its class: 0 at 0, 1 a little above, 2 near the top · en where it has to end */
const TOPS = w => [.35, 1, `near the top: ${w}`], ZERO = w => [0, .1, `at 0: ${w}`], LOWS = w => [.05, .75, `above 0: ${w}`];
const DST = [
  { id:"soup", K:[-1, -1], c:2, s:"A bowl of hot soup is left on the bench.", p:"It cools quickly at first, and then more and more slowly.", it:"the temperature of the soup", ax:"Temperature", st:TOPS("the soup is hot"), v:[.92, .3] },
  { id:"matt", K:[-1, -1], c:2, s:"A blow-up mattress is full of air, and the plug is pulled out.", p:"The air rushes out at first, and then it comes out more and more slowly.", it:"the air in the mattress", ax:"Air in the mattress", st:TOPS("the mattress is full"), v:[.94, .08] },
  { id:"ice", K:[-1, -1], c:2, s:"Some ice is put in a drink.", p:"It melts quickly at first, and then more and more slowly.", it:"the mass of the ice", ax:"Mass of the ice", st:TOPS("the ice hasn’t melted yet"), v:[.9, .1] },
  { id:"med", K:[-1, -1], c:2, s:"A patient is given some medicine.", p:"Every hour, half of what is left in the body is used up.", it:"the medicine left in the body", ax:"Medicine left", st:TOPS("none of it has been used up yet"), v:[.92, .1] },
  { id:"bridge", K:[-1, 1], c:2, s:"A stone is dropped from a bridge.", p:"It falls faster and faster until it hits the water.", it:"its height above the river", ax:"Height above the river", st:TOPS("the stone is up on the bridge"), en:[0, .1, "It has to end at 0: the stone hits the water."], until:"until it hits the water", v:[.92, 0] },
  { id:"book", K:[-1, 1], c:2, s:"Ella starts to read a long book.", p:"She reads a few pages on the first day, and more pages every day after that, until she finishes it.", it:"the number of pages left", ax:"Pages left", st:TOPS("she hasn’t read any pages yet"), en:[0, .1, "It has to end at 0: she finishes the book."], until:"until she finishes it", v:[.92, 0] },
  { id:"skate", K:[1, 1], c:0, s:"A skater starts from rest at the top of a ramp.", p:"She rolls faster and faster.", it:"the distance she has gone", ax:"Distance gone", st:ZERO("she hasn’t gone anywhere yet"), v:[0, .92] },
  { id:"secret", K:[1, 1], c:1, s:"A few people know a secret.", p:"Every hour, more people hear it than in the hour before.", it:"the number of people who know it", ax:"People who know it", st:[.02, .5, "a little above 0: a few people know it already"], v:[.18, .94] },
  { id:"germ", K:[1, 1], c:1, s:"There are a few bacteria in a dish.", p:"The number doubles every hour.", it:"the number of bacteria", ax:"Number of bacteria", st:[.02, .5, "a little above 0: there are a few already"], v:[.18, .94] },
  { id:"song", K:[1, -1], c:0, s:"Lily starts to learn the words of a new song.", p:"She learns a lot in the first hour, and less every hour after that.", it:"the number of words she knows", ax:"Words she knows", st:ZERO("she doesn’t know any words yet"), v:[0, .9] },
  { id:"brake", K:[1, -1], c:0, s:"A driver brakes, and the car comes to a stop.", p:"It goes a long way in the first second, and less far every second after that.", it:"the distance it goes while stopping", ax:"Distance", st:ZERO("it has only just started to brake"), v:[0, .88] },
  { id:"vase", K:[1, -1], c:1, s:"A vase already has some water in it. A steady tap fills it.", p:"The vase gets wider and wider towards the top.", it:"the depth of the water", ax:"Depth of the water", st:LOWS("there is already some water"), v:[.22, .9] },
  { id:"batt", K:[1, -1], c:0, s:"A phone is completely flat, and it is plugged in.", p:"It charges quickly at first, and then more and more slowly.", it:"its charge", ax:"Charge", st:ZERO("the phone is flat"), v:[0, .94] },
  { id:"pool", K:[1, 0], c:0, s:"A pump starts to fill an empty pool.", p:"The pump never speeds up or slows down.", it:"the water in the pool", ax:"Water in the pool", st:ZERO("the pool is empty"), v:[0, .88] },
  { id:"save", K:[1, 0], c:1, s:"Ruby already has some money in the bank.", p:"She puts in the same amount every week.", it:"the money in the bank", ax:"Money in the bank", st:LOWS("she already has some money"), v:[.25, .9] },
  { id:"candle", K:[-1, 0], c:2, s:"A tall candle is lit.", p:"It burns down by the same amount every hour.", it:"the height of the candle", ax:"Height of the candle", st:TOPS("it has only just been lit"), v:[.9, .2] },
  { id:"plane", K:[-1, 0], c:2, s:"A plane is coming in to land.", p:"It comes down by the same amount every minute until it lands.", it:"its height above the ground", ax:"Height above the ground", st:TOPS("the plane is still in the air"), en:[0, .1, "It has to end at 0: the plane lands."], until:"until it lands", v:[.92, 0] }
];
const VBR = { 1:"increases", "-1":"decreases" }, vbN = (k, bold) => k[0] === 0 ? "<b>stays the same</b>" : `<b>${VBR[k[0]]} at ${RNR[k[1]]}</b>`;
const seenD = []; const dstR = (K, ok) => { const L = DST.filter(z => (!K || sameK(z.K, K)) && (!ok || ok(z))), F1 = L.filter(z => !seenD.includes(z.id)), z = pick(F1.length ? F1 : L.length ? L : DST); seenD.push(z.id); if(seenD.length > 9) seenD.shift(); return z; };
const kindD5 = key => turnR(key, KINDS.concat(KINDS, [pick(CONK)]));
/* the words of a story: plain, or with its NESA name */
const wordsD = (Z, named) => named ? `${Z.s} ${cap(Z.it)} ${vbN(Z.K)}${Z.until ? ` ${Z.until}` : ""}.` : `${Z.s} ${Z.p}`;
const DofS = (Z, o) => Object.assign({ X:6, ts:[0, 6], k:[Z.K], y0:Z.st, en:Z.en, it:Z.it, yt:Z.ax, xt:"Time", ans:{ y:Z.v, L:[Z.K[1] * 2.6] } }, o || {});
const PLANW = D => D.k.length > 1 ? "" : `It starts ${D.y0 ? D.y0[2].replace(/:.*/, "") : "there"}, ${D.k[0][0] > 0 ? "goes up" : "goes down"}, and is ${D.k[0][1] ? steepAt(D.k[0]) : "straight all the way"}: ${STW[D.k[0][1]]}.`;

/* ---------- plan it ---------- */
const CLS = ["at 0", "a little above 0", "near the top"];
function dcPlan(level){
  const Z = dstR(kindD5("pl" + level)), named = level === "medium" || level === "mild" && Math.random() < .5, [d, t] = Z.K, w = `It should start ${Z.st[2]}.`;
  return FORMQ({ cat:"dc-plan", key:Z.id, q:`${wordsD(Z, named)} You are going to draw ${Z.it}. Plan the graph first.`, pic2:() => cvPic(DofS(Z), { y:Z.v, L:[t * 2.6] }, { c:GRNR, steps:true }), why:() => PLANW(DofS(Z)) }, [
    rowKeep("It starts", "abc"[Z.c], CLS.map((c, i) => ["abc"[i], c, i === Z.c ? null : w])),
    rowKeep("It goes", d > 0 ? "u" : "d", [["u", "up", `${cap(Z.it)} gets smaller, so the graph goes down.`], ["d", "down", `${cap(Z.it)} gets bigger, so the graph goes up.`]]),
    rowKeep("It is steepest", t > 0 ? "e" : t < 0 ? "s" : "n", [["s", "at the start", t > 0 ? "It changes by more and more, so the biggest steps are at the end." : "It changes by the same amount all the time, so no part is steeper."], ["e", "at the end", t < 0 ? "It changes most at the start, so the biggest steps come first." : "It changes by the same amount all the time, so no part is steeper."], ["n", "nowhere: straight", `It doesn’t change by the same amount all the time: ${STW[t]}.`]])]);
}

/* ---------- draw one part ---------- */
function dcDraw(level){
  const Z = dstR(kindD5("dr" + level)), named = level === "medium" || level === "spicy" || level === "mild" && Math.random() < .6, D = DofS(Z, { steps:early(level) });
  return CURVQ({ cat:"dc-draw", key:Z.id, q:`${wordsD(Z, named)} Draw ${Z.it}.`, why:() => PLANW(D) }, D);
}
/* only the bend: the ends are there already */
function dcBend(level){
  const Z = dstR(kindD5("be" + level)), named = level !== "sweet", [d, t] = Z.K, D = DofS(Z, { fix:true, steps:early(level), st:{ y:Z.v.slice(), L:[t ? pick([0, -t * 2]) : pick([2, -2])] } });
  return CURVQ({ cat:"dc-bend", key:Z.id, q:`${wordsD(Z, named)} The graph starts and ends in the right places. Give it the right bend.`, why:() => t ? `${cap(STW[t].replace("its", "the"))}, so it is ${steepAt(Z.K)}.` : `The steps stay the same, so it is straight.` }, D);
}

/* ---------- which graph? each wrong one fails one of the three checks ---------- */
const descD = (D, st) => D.k.map((_, i) => { const a = st.y[i], b = st.y[i + 1], L = st.L[i]; return Math.abs(b - a) < .03 ? "is flat" : `goes ${b > a ? "up" : "down"}${L > 0 ? " and gets steeper" : L < 0 ? " and gets flatter" : " in a straight line"}`; }).join(", then "), hiW = v => v < .04 ? "at 0" : v < .5 ? "a little above 0" : "near the top";
const mgD = (D, st) => GOPT(HC.miniGraph({ win:[10.6, 10], lines:[{ f:x => .15 + 9.4 * cvF(D, st)(x * D.X / 10), a:0, b:10, c:INKR }] }), `A graph that starts ${hiW(st.y[0])}, and ${descD(D, st)}`);
/* a graph with one thing wrong. w: "start" | "way" | "bend" | "line". The axis has no numbers, so a graph that comes down can start at any height: only a start at 0, or one that should be at 0, can be wrong */
function wrongD(Z, w){
  const [d, t] = Z.K, y = Z.v, L = t * 2.6;
  if(w === "bend") return { y, L:[t ? -L : 2.6 * pick([1, -1])] }; if(w === "line") return t ? { y, L:[0] } : null;
  if(w === "way") return { y:[y[1], y[0]], L:[L] };
  return Z.c === 2 ? null : { y:Z.c === 0 ? [.4, .95] : [0, .9], L:[L] };
}
const whyW = (Z, w) => ({ start:`Check the start. It should start ${Z.st[2]}.`, way:`Check which way it goes. ${cap(Z.it)} gets ${Z.K[0] > 0 ? "bigger" : "smaller"}, so the graph goes ${upR(Z.K[0])}.`, bend:Z.K[1] ? `Check where it is steepest. ${cap(STW[Z.K[1]].replace("its", "the"))}, so it should be ${steepAt(Z.K)}.` : "Check the steps. They stay the same, so it should be straight.", line:`That one is straight. ${cap(STW[Z.K[1]].replace("its", "the"))}, so it should bend.` })[w];
function dcPick(level){
  if(level === "spicy") return dcPickM(level);
  const Z = dstR(kindD5("pi" + level)), D = DofS(Z), v = { y:Z.v, L:D.ans.L }, W = ["bend", "way", Z.c === 2 ? "line" : "start"].map(w => [wrongD(Z, w), whyW(Z, w)]); if(Z.c === 2 && !Z.K[1]){ const L0 = W[0][0].L[0]; W[2] = [{ y:Z.v, L:[-L0] }, whyW(Z, "bend")]; }
  return MC({ cat:"dc-pick", key:Z.id, gph:true, q:`${wordsD(Z, level === "medium")} Which graph shows ${Z.it}?`, opts:[mgD(D, v)].concat(W.map(w => mgD(D, w[0]))), whys:[null].concat(W.map(w => w[1])), why:() => PLANW(D) });
}

/* ---------- two parts, or three ---------- */
/* w with NESA's names · p in plain words */
const MLT = [
  { id:"tram", s:"A tram leaves a stop.", it:"its distance from the stop", ax:"Distance from the stop", k:[[1, 1], [1, 0], [1, -1]], st:ZERO("it is at the stop"), v:[0, .2, .72, .92], end:" until it stops", p:"It speeds up, goes along at a steady speed, and then slows down until it stops." },
  { id:"ball", s:"A ball is hit straight up.", it:"its height above the ground", ax:"Height above the ground", k:[[1, -1], [-1, 1]], st:[0, .3, "near 0: it is hit close to the ground"], en:[0, .1, "It has to end at 0: the ball lands."], v:[.05, .92, 0], end:" until it lands", p:"It goes up more and more slowly. Then it falls faster and faster until it lands." },
  { id:"bean", s:"A bean plant has just come up.", it:"its height", ax:"Height of the plant", k:[[1, 1], [1, -1]], st:[0, .15, "near 0: it has just come up"], v:[.04, .48, .92], p:"It grows more every day than the day before. After a few weeks, it grows less every day." },
  { id:"tank", s:"A water tank is full.", it:"the water in the tank", ax:"Water in the tank", k:[[-1, 0], [0, 0], [1, -1]], st:TOPS("the tank is full"), v:[.92, .32, .32, .86], p:"Water runs out at a steady rate. Then nobody uses any. Then it is filled again: quickly at first, and then more and more slowly." },
  { id:"oven", s:"An oven is at room temperature when it is turned on.", it:"the temperature", ax:"Temperature", k:[[1, -1], [0, 0], [-1, -1]], st:LOWS("the oven is at room temperature"), v:[.12, .85, .85, .25], p:"It heats up quickly at first, and then more and more slowly. It stays hot while a cake bakes. When it is turned off, it cools quickly at first, and then more and more slowly." },
  { id:"video", s:"A few people have seen a video.", it:"the total number of people who have seen it", ax:"People who have seen it", k:[[1, 1], [1, -1]], st:[0, .3, "near 0: only a few people have seen it"], v:[.05, .5, .94], p:"At first, more new people see it every day. After a week, fewer new people see it every day." },
  { id:"bath", s:"An empty bath is filled.", it:"the depth of the water", ax:"Depth of the water", k:[[1, 0], [0, 0], [-1, -1]], st:ZERO("the bath is empty"), en:[0, .1, "It has to end at 0: the bath is empty again."], v:[0, .85, .85, 0], end:" until it is empty", p:"The tap runs at a steady rate. The tap is turned off, and someone has a bath. Then the plug is pulled out: the water runs out quickly at first, and then more and more slowly, until it is empty." },
  { id:"dive", s:"A scuba diver is at the surface.", it:"her depth under the water", ax:"Depth under the water", k:[[1, 0], [0, 0], [-1, 0]], st:ZERO("she is at the surface"), en:[0, .1, "It has to end at 0: she is back at the surface."], v:[0, .85, .85, 0], end:" until she is back at the surface", p:"She goes down by the same amount every minute. She stays at one depth for a while. Then she comes back up to the surface by the same amount every minute." }
];
const namedM = Z => `${Z.s} ${cap(Z.it)} ${Z.k.map((k, i) => { const P = Z.k[i - 1], t = P && P[0] === k[0] && k[0] ? `<b>at ${RNR[k[1]]}</b>` : vbN(k); return `${i ? i === Z.k.length - 1 ? " and then " : " then " : ""}${t}`; }).join(",")}${Z.end || ""}.`;
const DofM = (Z, o) => { const n = Z.k.length; return Object.assign({ X:6, ts:Array.from({ length:n + 1 }, (_, i) => 6 * i / n), k:Z.k, y0:Z.st, en:Z.en, it:Z.it, yt:Z.ax, xt:"Time", ans:{ y:Z.v, L:Z.k.map(k => k[0] ? k[1] * 2.4 : 0) } }, o || {}); };
const seenM = []; const mltR = ok => { const L = MLT.filter(z => !ok || ok(z)), F1 = L.filter(z => !seenM.includes(z.id)), z = pick(F1.length ? F1 : L); seenM.push(z.id); if(seenM.length > 5) seenM.shift(); return z; };
const WHYM = Z => `${cap(PARTW(Z.k.length)[0])} part: ${sayK(Z.k[0])}. ${Z.k.slice(1).map((k, i) => `${cap(PARTW(Z.k.length)[i + 1])} part: ${sayK(k)}.`).join(" ")}`;
function dcMulti(level){
  const Z = mltR(z => level === "medium" ? true : z.id !== "dive"), D = DofM(Z);
  return CURVQ({ cat:"dc-multi", key:Z.id, q:`${level === "medium" ? namedM(Z) : `${Z.s} ${Z.p}`} Draw ${Z.it}.`, why:() => WHYM(Z) }, D);
}
/* the last part of a graph */
function dcPart(level){
  const Z = mltR(z => z.k[z.k.length - 1][1] !== 0), n = Z.k.length, D = DofM(Z, { one:n - 1, steps:early(level) }), y = Z.v.slice(); D.st = { y:y.slice(0, n).concat([y[n - 1]]), L:D.ans.L.slice(0, n - 1).concat([0]) }; if(Z.k[n - 1][0] < 0 && y[n - 1] < .3) return null;
  return CURVQ({ cat:"dc-part", key:Z.id, q:`${level === "spicy" ? `${Z.s} ${Z.p}` : namedM(Z)} The graph has been started. Draw the last part.`, why:() => `The last part ${sayK(Z.k[n - 1])}, so it is ${steepAt(Z.k[n - 1])}.` }, D);
}
function dcPickM(level){
  const Z = mltR(), D = DofM(Z), n = Z.k.length, A = D.ans, b = Z.k.map((k, i) => k[1] ? i : -1).filter(i => i >= 0), fl = i => ({ y:A.y, L:A.L.map((v, j) => j === i ? -v : v) }), O = [];
  if(b.length) O.push([fl(b[0]), `Look at the ${PARTW(n)[b[0]]} part: it should be ${steepAt(Z.k[b[0]])}.`]); if(b.length > 1) O.push([fl(b[1]), `Look at the ${PARTW(n)[b[1]]} part: it should be ${steepAt(Z.k[b[1]])}.`], [{ y:A.y, L:A.L.map(v => -v) }, `Every curved part bends the wrong way. Think about the size of the steps.`]);
  if(O.length < 3 && b.length) O.push([{ y:A.y, L:A.L.map(() => 0) }, `Not every part is straight. In the ${PARTW(n)[b[0]]} part, ${STW[Z.k[b[0]][1]]}.`]); if(O.length < 3){ const i = Z.k.findIndex(k => k[1] === 0 && k[0]); O.push([{ y:A.y, L:A.L.map((v, j) => j === i ? 2.4 : v) }, `The ${PARTW(n)[i]} part changes at a steady rate, so it should be straight.`]); } if(O.length < 3) return null;
  return MC({ cat:"dc-pick", key:Z.id, gph:true, q:`${Z.s} ${Z.p} Which graph shows ${Z.it}?`, opts:[mgD(D, A)].concat(O.slice(0, 3).map(z => mgD(D, z[0]))), whys:[null].concat(O.slice(0, 3).map(z => z[1])), why:() => WHYM(Z) });
}

/* ---------- points from steps ---------- */
const STP5 = [
  { K:[1, -1], y0:0, D:[8, 6, 4, 2], w:"A tank is empty. Water runs in: 8 L in the first minute, then 6 L, then 4 L, then 2 L.", it:"Water (L)", x:"Minutes" }, { K:[1, 1], y0:0, D:[2, 4, 6, 8], w:"A cyclist rolls down a hill. She goes 2 m in the first second, then 4 m, then 6 m, then 8 m.", it:"Distance (m)", x:"Seconds" },
  { K:[-1, -1], y0:20, D:[8, 6, 4, 2], w:"A tank has 20 L in it. Water runs out: 8 L in the first minute, then 6 L, then 4 L, then 2 L.", it:"Water left (L)", x:"Minutes" }, { K:[-1, 1], y0:20, D:[2, 4, 6, 8], w:"A drone is 20 m up. It comes down 2 m in the first second, then 4 m, then 6 m, then 8 m.", it:"Height (m)", x:"Seconds" },
  { K:[1, 0], y0:4, D:[4, 4, 4, 4], w:"A plant is 4 cm tall. It grows 4 cm every week.", it:"Height (cm)", x:"Weeks" }, { K:[1, 1], y0:2, D:[2, 4, 8], w:"There are 2 people at a bus stop. The number doubles every minute.", it:"People", x:"Minutes" }, { K:[-1, -1], y0:16, D:[8, 4, 2], w:"A jar has 16 lollies in it. Every day, half of them get eaten.", it:"Lollies left", x:"Days" }
];
function dcPlot(level){
  const Z = turnR("pt" + level, level === "sweet" ? STP5.slice(0, 5) : STP5), [d, t] = Z.K, ys = Z.D.reduce((a, v) => a.concat(a[a.length - 1] + d * v), [Z.y0]), P = ys.map((y, x) => [x, y]), n = P.length;
  const chk = pts => { const has = p => pts.some(q => eqPt(p, q)), miss = P.find(p => !has(p)); if(!miss) return true; const at = pts.find(q => q[0] === miss[0]), i = miss[0]; if(!at) return `Put one point at each time, from 0 to ${n - 1}.`; if(i === 0) return `It starts at ${vs(Z.y0)}.`; if(at[1] === Z.D[i - 1]) return `${vs(Z.D[i - 1])} is the step. Start from the point before: ${vs(ys[i - 1])} ${d > 0 ? "+" : "−"} ${vs(Z.D[i - 1])} = ${vs(ys[i])}.`; return `At ${vs(i)}, it is ${vs(ys[i - 1])} ${d > 0 ? "+" : "−"} ${vs(Z.D[i - 1])} = ${vs(ys[i])}.`; };
  const pl = { win:[0, n - 1, 0, 20], xg:1, yg:2, sq:62, sqy:25, snap:[1, 2], fs:12.5, xt:Z.x, yt:Z.it, aria:"Axes to plot points on. Use the arrow keys and Enter to place a point." };
  return PLOTQ({ cat:"dc-plot", key:"p" + Z.K.join("") + Z.y0, q:`${Z.w} Plot ${wordN(n)} points, starting at 0 ${Z.x.toLowerCase()}.`, why:() => `The heights are ${ys.map(v => vs(v)).join(", ")}. ${t ? `The steps ${stR(t)}, so the graph gets ${t > 0 ? "steeper" : "flatter"}` : "The steps stay the same, so the points are in a straight line"}: it is ${nmRB(d, t)}.` }, pl, n, chk, P, { join:"path", ansDraw:(g, line) => line(P, GRNR) });
}

/* ---------- containers ---------- */
const JW = { straight:["is a straight line", "is the same width all the way up"], cone:["gets steeper", "gets narrower towards the top"], wide:["gets flatter", "gets wider towards the top"], bottle:["is straight, and then gets steeper", "is the same width at first, and then gets narrower"], round:["gets flatter, and then steeper", "gets wider, and then narrower"], waist:["gets steeper, and then flatter", "gets narrower, and then wider"] };
const whyJ = a => a === "straight" ? "It is the same width all the way up, so the depth goes up by the same amount each time. The graph is a straight line." : `It ${JW[a][1]}. Where it is narrow, the depth goes up quickly. So the graph ${JW[a][0]}.`;
const mgJ = id => mgF(x => .15 + 9.4 * fillR(id)(x / 10), `A graph that ${JW[id][0]}`), jarO = id => GOPT(jarS(id, { fill:0 }), cap(JARS[id].nm));
const jarsR = (level, n) => { const one = ["straight", "cone", "wide"], two = ["bottle", "round", "waist"], a = level === "sweet" ? turnR("ja", one) : level === "mild" ? turnR("jb", one.concat(two)) : turnR("jc", two), O = level === "sweet" ? one.filter(z => z !== a).concat(pick(two)) : shuffle(one.concat(two).filter(z => z !== a)); return [a].concat(O.slice(0, n)); };
function dcJar(level){
  const L = jarsR(level, 3), a = L[0], back = level !== "sweet" && Math.random() < .5, J = JARS[a];
  if(back) return MC({ cat:"dc-jar", key:"b" + a, gph:true, q:"A steady tap fills one of these containers. The graph shows the depth of the water as it fills. Which container is it?", pic:gridF({ win:[0, 10, 0, 10], xg:1, yg:1, sq:30, sqy:20, fs:12.5, xf:() => "", yf:() => "", xt:"Time", yt:"Depth of the water", aria:`The depth against time: a graph that ${JW[a][0]}` }, [{ fn:x => 9.4 * fillR(a)(x / 10), from:0, to:10, c:TEA, sw:3.4 }]), opts:L.map(jarO), whys:[null].concat(L.slice(1).map(z => `That one ${JW[z][1]}, so its graph ${JW[z][0]}.`)), why:() => `The graph ${JW[a][0]}. So the container ${JW[a][1]}.${a === "straight" ? "" : " Where it is narrow, the depth goes up quickly."}` });
  return MC({ cat:"dc-jar", key:"j" + a, gph:true, q:`A steady tap fills ${J.nm}. Which graph shows the depth of the water as it fills?`, pic:jarS(a), opts:L.map(mgJ), whys:[null].concat(L.slice(1).map(z => `That graph ${JW[z][0]}. The container would be one that ${JW[z][1]}.`)), why:() => whyJ(a) });
}
function dcJarD(level){
  const a = turnR("jd" + level, level === "medium" ? ["cone", "wide", "bottle", "straight"] : ["bottle", "round", "waist"]), J = JARS[a], k = J.k, f = fillR(a), n = k.length, tn = n > 1 ? turnJ(a) : 1, hm = n > 1 ? f(tn) : 1;
  const D = { X:6, ts:n > 1 ? [0, 3, 6] : [0, 6], k, y0:ZERO("it is empty"), it:"the depth", yt:"Depth of the water", xt:"Time", ans:{ y:n > 1 ? [0, a === "bottle" ? .5 : .46, .92] : [0, .92], L:k.map(z => z[1] * 2.2) }, pl:{ sq:58, sqy:40 } };
  return withP(CURVQ({ cat:"dc-jar", key:"d" + a, q:`A steady tap fills ${J.nm}, from empty to full. Draw the depth of the water.`, why:() => whyJ(a) }, D), jarS(a));
}

/* ---------- a trip ---------- */
const TRD = [
  { id:"bus", s:"A bus is at its first stop.", it:"its distance from the first stop", k:[[1, 1], [1, 0], [1, -1]], v:[0, .2, .72, .92], st:ZERO("it is at the first stop"), p:"It sets off and speeds up. Then it drives at a steady speed. Then it slows down until it stops at the next stop." },
  { id:"jog", s:"Leo is at training, a long way from home.", it:"his distance from home", ax:"Distance from home", k:[[-1, 0], [-1, -1]], v:[.92, .4, 0], st:TOPS("he is a long way from home"), en:[0, .1, "It has to end at 0: he gets home."], p:"He jogs home at a steady speed. Near the end he gets tired, and slows down until he gets home." },
  { id:"shop", s:"Mia is at home.", it:"her distance from home", ax:"Distance from home", k:[[1, 0], [0, 0], [-1, 0]], v:[0, .8, .8, 0], st:ZERO("she is at home"), en:[0, .1, "It has to end at 0: she gets home."], p:"She walks to the shops at a steady speed. She spends some time there. Then she walks home at a steady speed." },
  { id:"ride", s:"Zara is at home with her bike.", it:"her distance from home", ax:"Distance from home", k:[[1, 1], [1, 0], [0, 0]], v:[0, .25, .85, .85], st:ZERO("she is at home"), p:"She sets off and speeds up. Then she rides at a steady speed. Then she stops to talk to a friend." },
  { id:"back", s:"Noah is at the beach, a long way from home.", it:"his distance from home", ax:"Distance from home", k:[[0, 0], [-1, 1], [-1, 0]], v:[.9, .9, .62, 0], st:TOPS("he is a long way from home"), en:[0, .1, "It has to end at 0: he gets home."], p:"He waits for a while. Then he sets off for home on his scooter, and speeds up. Then he goes at a steady speed until he gets home." },
  { id:"tr4", s:"A train is at a station.", it:"its distance from the station", k:[[1, 1], [1, 0], [1, -1], [0, 0]], v:[0, .2, .62, .85, .85], st:ZERO("it is at the station"), p:"It sets off and speeds up. It goes at a steady speed. It slows down until it stops. Then it waits.", sp:true },
  { id:"out4", s:"Ava is at home.", it:"her distance from home", ax:"Distance from home", k:[[1, 1], [1, -1], [0, 0], [-1, 0]], v:[0, .45, .85, .85, 0], st:ZERO("she is at home"), en:[0, .1, "It has to end at 0: she gets home."], p:"She sets off on her bike and speeds up. She slows down until she stops at the park. She stays there. Then she rides home at a steady speed.", sp:true }
];
function dcTrip(level){
  const Z = turnR("td" + level, level === "spicy" ? TRD.filter(z => z.sp || ["ride", "back"].includes(z.id)) : TRD.filter(z => !z.sp)), D = DofM(Object.assign({ ax:cap(Z.it.replace(/^(its|her|his) /, "")) }, Z));
  return CURVQ({ cat:"dc-trip", key:Z.id, q:`${Z.s} ${Z.p} Draw ${Z.it}.`, why:() => `${WHYM(Z)} Speeding up gets steeper, slowing down gets flatter, and a steady speed is straight.` }, D);
}

/* ---------- somebody's graph: which check does it fail? ---------- */
const CHK3 = ["It starts in the wrong place", "It goes the wrong way", "It is steepest in the wrong place", "Nothing is wrong"];
function dcLook(level){
  const w = turnR("lk", ["start", "bend", "bend", "way", null]), Z = dstR(null, z => w === "way" ? z.c === 1 : w === "bend" ? z.K[1] !== 0 : w === "start" ? z.c < 2 : true), D = DofS(Z), who = pick(PEOPLE), st = w === "way" ? { y:[.45, .06], L:D.ans.L } : w ? wrongD(Z, w) : { y:Z.v, L:D.ans.L }, right = w === "start" ? 0 : w === "way" ? 1 : w === "bend" ? 2 : 3, named = !early(level), why = w ? whyW(Z, w) : `${PLANW(D)} That is what ${who}’s graph does.`;
  const wn = i => i === right ? null : i === 3 ? why : i === 0 ? `It starts ${hiW(st.y[0])}, and that is right.` : i === 1 ? `It goes ${upR(Math.sign(st.y[1] - st.y[0]))}, and that is right.` : `It is ${Z.K[1] ? steepAt(Z.K) : "a straight line"}, and that is right.`;
  return MC({ cat:"dc-look", key:"l" + Z.id, keep:true, right, q:`${wordsD(Z, named)} ${who} drew ${Z.it}. Is anything wrong with the graph?`, pic:cvPic(D, st, { pl:{ sq:54, sqy:38 }, steps:early(level) }), pic2:w ? () => cvPic(D, D.ans, { pl:{ sq:54, sqy:38 }, steps:true, c:GRNR }) : null, opts:CHK3, whys:CHK3.map((_, i) => wn(i)), why:() => why });
}

/* ---------- what does the graph say? ---------- */
const SAYG = [
  { it:"the water in a tank", ax:"Water in the tank", up:"It fills", dn:"It empties", x:"minute" }, { it:"the number of people in a hall", ax:"People in the hall", up:"People come in", dn:"People leave", x:"minute" }, { it:"the temperature of an oven", ax:"Temperature", up:"It heats up", dn:"It cools down", x:"minute" }, { it:"how far a cyclist is from home", ax:"Distance from home", up:"She rides away", dn:"She comes back", x:"minute" }
];
const sayG = (Z, [d, t]) => `${d > 0 ? Z.up : Z.dn} ${t > 0 ? "slowly at first, and then faster and faster" : t < 0 ? "quickly at first, and then more and more slowly" : `at the same rate all the time`}`;
function dcSay(level){
  const Z = turnR("sy", SAYG), two = level === "spicy", k = two ? pick([[[1, 1], [1, -1]], [[1, -1], [-1, 1]], [[-1, -1], [1, 1]], [[1, 0], [-1, -1]], [[-1, 1], [1, 0]]]) : [kindD5("say")];
  const y = { "1,1/1,-1":[.05, .5, .94], "1,-1/-1,1":[.05, .92, .05], "-1,-1/1,1":[.92, .15, .92], "1,0/-1,-1":[.05, .92, .15], "-1,1/1,0":[.92, .15, .92] }[k.map(z => z.join()).join("/")] || (k[0][0] > 0 ? [.05, .92] : [.92, .08]), D = { X:6, ts:two ? [0, 3, 6] : [0, 6], k, yt:Z.ax, xt:"Time", ans:{ y, L:k.map(z => z[1] * 2.4) } };
  const fl = a => a[1] ? [a[0], -a[1]] : [a[0], pick([1, -1])], hw = t => t > 0 ? "slowly at first, then fast" : t < 0 ? "fast at first, then slowly" : "at the same rate all the time", vb = z => z[0] > 0 ? Z.up : Z.dn, T = K => two ? `${vb(K[0])}: ${hw(K[0][1])}. Then ${lc(vb(K[1]))}: ${hw(K[1][1])}` : sayG(Z, K[0]), O = two ? [[fl(k[0]), k[1]], [k[0], fl(k[1])], [fl(k[0]), fl(k[1])]] : [[fl(k[0])], [[-k[0][0], k[0][1]]], [k[0][1] ? [k[0][0], 0] : [k[0][0], -1]]];
  const wy = K => { const i = K.findIndex((z, j) => !sameK(z, k[j])), a = k[i], b = K[i], pr = two ? `In the ${PARTW(2)[i]} part, the` : "The"; return a[0] !== b[0] ? `The graph goes ${upR(a[0])}.` : `${pr} graph ${a[1] > 0 ? "gets steeper, so the change is faster and faster" : a[1] < 0 ? "gets flatter, so the change is slower and slower" : "is straight, so the rate stays the same"}.`; };
  const u = optsD([[T(k)]].concat(O.map(K => [T(K), wy(K)])), 4);
  return MC({ cat:"dc-say", key:"s" + Z.ax, q:`This graph shows ${Z.it}. What does it say?`, pic:cvPic(D, D.ans, { pl:{ sq:54, sqy:38 } }), pic2:() => cvPic(D, D.ans, { pl:{ sq:54, sqy:38 }, steps:true }), opts:u.opts, whys:u.whys, why:() => two ? k.map((z, i) => `${cap(PARTW(2)[i])} part: ${sayK(z)}.`).join(" ") : `The graph ${sayK(k[0])}.` });
}

/* ---------- draw the other side of the story ---------- */
const OTHD = { bridge:["how far the stone has fallen", "Distance fallen", "it hasn’t fallen yet"], book:["how many pages Ella has read", "Pages read", "she hasn’t read any yet"], soup:["how much the soup has cooled", "Drop in temperature", "it hasn’t cooled yet"], med:["how much medicine has been used up", "Medicine used up", "none has been used up yet"], ice:["how much ice has melted", "Ice melted", "none has melted yet"], matt:["how much air has come out", "Air that has come out", "none has come out yet"] };
function dcOther(level){
  const Z = dstR(pick([[-1, 1], [-1, -1]]), z => !!OTHD[z.id]), [q, ax, w0] = OTHD[Z.id], [, t] = Z.K, D = DofS(Z, { k:[[1, t]], y0:ZERO(w0), en:null, it:q, yt:ax, ans:{ y:[0, r6(Z.v[0] - Z.v[1])], L:[t * 2.6] }, pl:{ sq:54, sqy:36 } });
  return withP(CURVQ({ cat:"dc-other", key:Z.id, q:`${Z.s} The small graph shows ${Z.it}. Now draw ${q}.`, why:() => `It starts at 0 and goes up. The steps are the same size as in the first graph, so they ${stR(t)} here too.` }, D), cvPic(DofS(Z), { y:Z.v, L:[t * 2.6] }, { pl:{ sq:30, sqy:24, fs:12 } }));
}
