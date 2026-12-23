/* =====================================================================
   STRAIGHT LINES: what the Start and Step, the Parallel and Perpendicular
   and the mixed papers share. A line is { m, c } or { k } (upright), as in
   the teaching tool.
   ===================================================================== */
const { LN, UP, eqH, sameL, yOf, crossOf, perpOf, readL } = SS;
const VS = { chart:"What stays the same?", every:"For every", start:"A start and a step", temp:"Two thermometers", read:"Read the line", draw:"Draw the line", table:"From a table", on:"Is it on the line?", pick:"Four lines", par:"Two lines", perp:"A quarter turn", kind:"Two lines", eqn:"A line through a point" };
const E_ = (L, o) => eqH(L, o);
/* a line as it could be typed */
const numS = r => (r.n < 0 ? "-" : "") + Math.abs(r.n) + (r.d === 1 ? "" : "/" + r.d);
function eqSay(L){ if(L.k) return "x = " + numS(L.k); const m = L.m, c = L.c; if(!m.n) return "y = " + numS(c); return "y = " + (m.d === 1 && Math.abs(m.n) === 1 ? (m.n < 0 ? "-" : "") : numS(m)) + "x" + (c.n ? (c.n < 0 ? " - " : " + ") + numS({ n:Math.abs(c.n), d:c.d }) : ""); }
/* a line for the level: Sweet goes up in whole steps; Mild can go down; Medium and Spicy have fractions too */
const GRADSET = { sweet:"whole", mild:"whole", medium:"mix", spicy:"mix" };
function lineFor(level, o, ok){
  o = o || {}; const f = level === "spicy" ? .75 : level === "medium" ? .55 : 0;
  return withSet("ss", { grad:GRADSET[level], order:false }, () => tryQ(() => SS.makeLine(Object.assign({ f, no1:level !== "sweet" && Math.random() < .7 }, level === "sweet" ? { c0:0, c1:4 } : {}, o)), L => (level !== "sweet" || L.m.n > 0 && L.c.n > 0) && (!ok || ok(L)))) || LN(2, 1);
}
const LO = (q, o) => Object.assign({ eng:"ss", mq:q, stepT:{} }, o);
/* the usual wrong equations for a line, each with its reason */
function eqSlips(L, more){
  const m = L.m, c = L.c, out = (more || []).slice(), way = m.n < 0 ? "down" : "up";
  if(c.n){ out.push([LN(c, m), "The start and the step are the wrong way round: the step goes with x, because it happens x times."]); out.push([LN(m, -c.v === c.v ? 0 : rat(-c.n, c.d)), `The gradient is right. Check the start: it crosses the y-axis at ${ratT(c)}.`]); out.push([LN(m, 0), "Don’t forget the start: where does it cross the y-axis?"]); }
  if(m.n){ out.push([LN(rat(-m.n, m.d), c), `The start is right. From left to right the line goes ${way}, so the gradient is ${m.n < 0 ? "negative" : "positive"}.`]); out.push([LN(rat(m.d * Math.sign(m.n), Math.abs(m.n)), c), "That gradient is run ÷ rise. It should be rise ÷ run."]); out.push([LN(rat(-m.d * Math.sign(m.n), Math.abs(m.n)), c), "That gradient is run ÷ rise. It should be rise ÷ run."]); }
  const seen = [L], res = []; out.forEach(z => { if(z[0] && !seen.some(s => sameL(s, z[0]))){ seen.push(z[0]); res.push(z); } }); return res;
}
/* y = [ ]x + [ ] : the two numbers in their places */
const boxesQ = (o, L, sl) => { const m = L.m.v, c = L.c.v, neg = c < 0; return NUMQ(Object.assign({ calc:false }, o), [
  F(m, { al:"The gradient", frac:L.m.d > 1, w:"co", slips:slipL(m, [[Math.abs(c), "That is the start. The step goes with x, because it happens x times."], [-m, `Does it go up or down from left to right?`]].concat(sl && sl.m || [])) }),
  F(Math.abs(c), { al:"The start", w:"co", slips:slipL(Math.abs(c), [[m, "That is the step. The start is where x is 0."], [r6(m + c), "That is after one step. The start is where x is 0."]].concat(sl && sl.c || [])) })], `${Y_} = @0@${X_} ${neg ? "−" : "+"} @1@`); };
/* the line through two points, drawn on a grid: any two points of the line will do */
function drawQ(o, L, more){
  more = more || {}; const win = more.win || [-6, 6, -6, 6], from = more.from || null, n = from ? 1 : 2, m = L.m, on = p => L.k ? Math.abs(p[0] - L.k.v) < 1e-9 : Math.abs(yOf(L, p[0]) - p[1]) < 1e-9;
  const chk = ps => { const P = from ? [from].concat(ps) : ps, [a, b] = P; if(Math.hypot(a[0] - b[0], a[1] - b[1]) < 1e-9) return { nudge:"Two different points, please: those two are the same." }; if(P.every(on)) return true;
    const g = more.slip && more.slip(P); if(g) return g; if(L.k || !m.n) return "";
    if(a[0] === b[0]) return "That line stands straight up."; const mm = rat(b[1] - a[1], b[0] - a[0]), c = a[1] - mm.v * a[0]; if(!from && Math.abs(mm.v - m.v) < 1e-9) return `It is just as steep as it should be, but it crosses the y-axis at ${vs(r6(c), 2)}, not at ${ratT(L.c)}.`; if(Math.abs(mm.v + m.v) < 1e-9) return `That line goes ${m.v > 0 ? "down" : "up"} from left to right.`; if(Math.abs(mm.v * m.v - 1) < 1e-9 || Math.abs(mm.v * m.v + 1) < 1e-9) return "That is run ÷ rise. The gradient is rise ÷ run: up or down for every 1 across."; return !from && Math.abs(c - L.c.v) < 1e-9 ? "It starts at the right place. Check the step." : ""; };
  const inW = p => p[0] >= win[0] && p[0] <= win[1] && p[1] >= win[2] && p[1] <= win[3], A = L.k ? [[L.k.v, 0], [L.k.v, 2]] : (() => { const p0 = from || [0, L.c.v], d = m.d, k = [1, -1, 2, -2].find(k => inW([p0[0] + k * d, p0[1] + k * m.n])) || 1; return [p0, [r6(p0[0] + k * d), r6(p0[1] + k * m.n)]]; })();
  return PLOTQ(o, Object.assign({ win, sq:25 }, more.plane), n, chk, from ? [A[1]] : A, { join:"line", from, names:more.names || null, ansDraw:(g, line) => { const z = clipLine(L, win); return z ? line(z, PLN.green, "7 6") : ""; } });
}
/* a small table of values for the question */
const tabQ = (xs, ys, hx, hy) => `<table class="tq"><tr><th>${hx || X_}</th>${xs.map(x => `<td>${vs(x)}</td>`).join("")}</tr><tr><th>${hy || Y_}</th>${ys.map(y => `<td>${vs(y)}</td>`).join("")}</tr></table>`;
/* the tool's stories */
const EV = SS.EVERY, ST0 = SS.START, YUs = (s, v) => SS.YU(s, v), XUs = (s, x) => SS.XU(s, x);
/* a story's two things as they are said: "the distance", "the number of shirts" */
const nmX = s => /^(nights|shirts|serves)$/.test(s.x.n) ? `number of ${s.x.n}` : s.x.n, nmY = s => s.y.n === "savings" ? "amount you have" : /^(pages left|beats)$/.test(s.y.n) ? `number of ${s.y.n}` : s.y.n;
const letXY = s => `Let ${X_} be the ${nmX(s)}${s.x.u && s.x.u !== s.x.n && !s.x.n.includes(s.x.u) ? ` in ${s.x.u}` : ""}, and ${Y_} the ${nmY(s)}${s.y.$ ? " in dollars" : s.y.u && s.y.u !== s.y.n && !s.y.n.includes(s.y.u) && s.y.u !== "%" ? ` in ${s.y.u}` : s.y.u === "%" ? " as a percentage" : ""}.`;
let lastStory = "";
function startQ(dn, ok){ const L = ST0.filter(s => !!s.down === !!dn && s.id !== lastStory && (!ok || ok(s))), s = pick(L), p = s.mc ? pick(s.mc) : [pick(s.m), pick(s.c)], q = { tab:3, kind:dn ? "down" : "up", id:s.id, m:p[0], c:p[1] }; lastStory = s.id; return { q, s, m:q.m, c:q.c, L:LN(q.m, q.c), R:SS.derive(q) }; }
