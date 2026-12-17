/* =====================================================================
   QUESTIONS — the triangles come from the teaching tool's own makeQ and
   derive (the same contexts, angles, sides and calculator keys), so the
   answer and the model agree. An item: { cat, eng ("tr" or null), mq (the
   tool's question, or null), R (the tool's derive of it), stop (the step
   the model stops at before checking), start (the step it opens on), set
   (the tool's settings for the model), maskV (values hidden until the
   question is checked), q (the question), pic (a triangle on the card),
   lines (the answer line, with @F0@ boxes), steps:[one] }.
   ===================================================================== */
const stepOf = (cat, t, extra) => Object.assign({ t, cat, vals:[], moved:[], first:null, last:false, marks:null, nudges:0, nudgeText:null, fixText:null, skipped:false, sel:null }, extra);
function itemOf(o, lines, step){
  return { cat:o.cat, eng:o.mq ? "tr" : null, mq:o.mq || null, R:o.R || null, stop:o.stop, start:o.start || null, set:o.set || null, mask:o.mask || null, maskV:o.maskV || null,
    hideNums:(o.hideNums || []).map(x => typeof x === "number" ? V(x) : x), q:o.q, pic:o.pic || "", lines, steps:[step], wide:!!o.wide, ctx:o.ctx || (o.R && o.R.c ? o.R.c.id : ""), view:o.view || "" };
}
/* the slips and nudges that would equal the answer at the places asked aren't slips */
const sameAt = (a, b, dp) => dp == null ? Math.abs(a - b) <= 1e-6 * Math.max(1, Math.abs(b)) : Math.abs(rd(a, dp) - rd(b, dp)) < 1e-9;
const keepOff = (l, ans, dp, tol) => (l || []).filter(x => isFinite(x.x) && !(tol ? Math.abs(x.x - ans) <= tol + 1e-9 : sameAt(x.x, ans, dp)));
/* one box: { ans, dp (null = exactly), tol, slips:[{ x, msg }], nudges:[{ x, msg }], unit, pre, post } */
function ONE(o){
  const f = { t:o.int ? "int" : "num", base:0, ans:o.ans, dp:o.dp == null ? null : o.dp, tol:o.tol || null, slips:keepOff(o.slips, o.ans, o.dp, o.tol),
    nudges:keepOff(o.nudges, o.ans, o.dp, o.tol), int:!!o.int, exact:o.exact };
  const u = o.unit || "";
  return itemOf(o, [`${o.pre ? `<span class="ansW">${o.pre}</span> ` : ""}@F0@${UNIT(o.post != null ? o.post : u)}`], stepOf(o.cat, "fields", { fields:[f], why:o.why }));
}
/* several boxes, each with a label: o.ans = [a, b, …], o.labs = [label, …], o.units = [after, …] */
function MULTI(o){
  const fs = o.ans.map((a, i) => ({ t:o.int ? "int" : "num", base:i, ans:a, dp:o.dp == null ? null : (Array.isArray(o.dp) ? o.dp[i] : o.dp), tol:null,
    slips:keepOff((o.slips || [])[i], a, Array.isArray(o.dp) ? o.dp[i] : o.dp), nudges:keepOff((o.nudges || [])[i], a, Array.isArray(o.dp) ? o.dp[i] : o.dp), int:!!o.int }));
  const post = i => UNIT((o.units || [])[i] || "");
  const lines = o.labs.map((l, i) => `<span class="ansW">${l}</span> @F${i}@${post(i)}`);
  const it = itemOf(o, lines, stepOf(o.cat, "fields", { fields:fs, why:o.why, swapOk:o.swapOk }));
  it.plines = lines;
  return it;
}
/* a fraction: two boxes, one over the other: o.n, o.d (the answer), o.pre (sin θ =), o.flip (the slip of writing it upside down) */
function FRAC(o){
  const fs = [{ t:"int", base:0, ans:o.n, dp:null, int:true, slips:[], nudges:[] }, { t:"int", base:1, ans:o.d, dp:null, int:true, slips:[], nudges:[] }];
  const line = `${o.pre ? `<span class="ansW eqW">${o.pre}</span>` : ""}<span class="fracIn"><span class="fiN">@F0@</span><span class="fiD">@F1@</span></span>`;
  const it = itemOf(o, [line], stepOf(o.cat, "fields", { fields:fs, why:o.why, frac:{ n:o.n, d:o.d, slips:o.slips || [] } }));
  it.plines = [`${o.pre ? `<span class="ansW eqW">${o.pre}</span> ` : ""}<span class="pFrac"><span class="pfN">@F0@</span><span class="pfD">@F1@</span></span>`];
  return it;
}
/* an angle in degrees and minutes: two boxes. o.v = the exact angle (degrees), o.slips / o.nudges in decimal degrees */
function DMS(o){
  const a = nearestMin(o.v);
  const fs = [{ t:"int", base:0, ans:a.d, dp:null, int:true, slips:[], nudges:[] }, { t:"int", base:1, ans:a.m, dp:null, int:true, slips:[], nudges:[] }];
  const line = `${o.pre ? `<span class="ansW">${o.pre}</span> ` : ""}<span class="dmsIn">@F0@<span class="dU">°</span>@F1@<span class="dU">′</span></span>`;
  const near = x => { const n = nearestMin(x); return n.d === a.d && n.m === a.m; };
  const it = itemOf(o, [line], stepOf(o.cat, "fields", { fields:fs, why:o.why,
    dms:{ v:o.v, d:a.d, m:a.m, slips:(o.slips || []).filter(s => isFinite(s.x) && !near(s.x)), nudges:(o.nudges || []).filter(s => isFinite(s.x) && !near(s.x)) } }));
  it.plines = [`${o.pre ? `<span class="ansW">${o.pre}</span> ` : ""}@F0@<span class="dU">°</span> @F1@<span class="dU">′</span>`];
  return it;
}
/* a choice: the right one first, shuffled (keep: in the order given) */
function MC(o){
  const raw = o.opts.map((h, i) => ({ h, ok:o.right != null ? i === o.right : i === 0 }));
  const opts = o.keep ? raw : shuffle(raw);
  const it = itemOf(o, [], stepOf(o.cat, "mc", { opts, why:o.why }));
  const longest = Math.max(...opts.map(x => String(x.h).replace(/<[^>]+>/g, "").length));
  it.mcRow = !!o.row && longest <= 16; it.mcTwo = !!o.two || (!!o.row && longest > 16);
  return it;
}
/* name every side by clicking it: o.tri = the picture's options; o.right = { AB:role, BC:role, AC:role } */
function LABEL(o){
  const it = itemOf(o, [], stepOf(o.cat, "label", { tri:o.tri, right:o.right, tags:{ AB:null, BC:null, AC:null }, why:o.why }));
  return it;
}
/* click one side: o.ans = the side (AB, BC or AC) */
function PICK(o){
  return itemOf(o, [], stepOf(o.cat, "pick", { tri:o.tri, ans:o.ans, why:o.why }));
}

/* ---------- the tool's questions, made to order ---------- */
/* the tool's settings for the model: no class votes or estimates (they need the class); the 1-triangle story on */
const trSet = (tab, o) => Object.assign({ tab, fam:"mix", ctx:"mix", fn:"mix", unk:"mix", ang:"deg", dp:1, ar:"deg", turn:false, pred:false, est:false, one:true, letters:true, soh:false }, o || {});
/* an answer that sits on a rounding edge (x.x5) could fairly go either way on a calculator: those questions are made again */
const edgy = (x, dp) => { const f = Math.pow(10, dp), t = Math.abs(x * f) % 1; return Math.abs(t - .5) < .02; };
const edgyMin = x => { const t = (x * 60) % 1; return Math.abs(t - .5) < .03; };
/* a side to find. o: { fn, unk:"top"|"bot"|"mix", ctx:"ctx"|"no"|"mix", ang:"deg"|"min"|"mix", turn, dp, test(q, R) } */
function gen4(o){
  o = o || {};
  const set = trSet(4, { fn:o.fn || "mix", unk:o.unk || "mix", ctx:o.ctx || "no", ang:o.ang || "deg", turn:!!o.turn, dp:o.dp || 1 });
  for(let t = 0; t < 200; t++){
    const q = makeQ(4, set);
    if(!q || !okQ(q).ok) continue;
    if(o.fn && o.fn !== "mix" && q.fn !== o.fn) continue;
    if(o.ctx === "ctx" && !q.ctx) continue;
    if(o.ctx === "no" && q.ctx) continue;
    const R = derive(q);
    if(edgy(R.x, set.dp)) continue;
    if(R.x >= 100 && set.dp > 1) continue;
    if(o.small && (R.kv > 20 || R.x > 40)) continue;
    if(o.test && !o.test(q, R)) continue;
    return { q, R, set };
  }
  return null;
}
/* an angle to find. o: { fn, ctx, ar:"deg"|"min", turn, test } */
function gen5(o){
  o = o || {};
  const set = trSet(5, { fn:o.fn || "mix", ctx:o.ctx || "no", ar:o.ar || "deg", turn:!!o.turn });
  for(let t = 0; t < 200; t++){
    const q = makeQ(5, set);
    if(!q || !okQ(q).ok) continue;
    if(o.fn && o.fn !== "mix" && q.fn !== o.fn) continue;
    if(o.ctx === "ctx" && !q.ctx) continue;
    if(o.ctx === "no" && q.ctx) continue;
    const R = derive(q);
    if(set.ar === "min" ? edgyMin(R.ans) : edgy(R.ans, 0)) continue;
    if(o.test && !o.test(q, R)) continue;
    return { q, R, set };
  }
  return null;
}
/* ---------- the usual slips ---------- */
const RADMSG = "Is your calculator in degrees? That's the answer in radians: check the screen shows DEG, not RAD.";
const EARLYMSG = fnA => `Very close, but you rounded ${fnA} before you finished. Keep the calculator's full value (or use Ans) and round only at the end.`;
const radV = { sin:Math.sin, cos:Math.cos, tan:Math.tan };
/* a side: what each known mistake would give */
function sideSlips(R){
  const a = R.av, kv = R.kv, f = R.fv, fn = R.fn, A = angS(R.a), fnA = `${fn} ${A}`, mul = R.mode === "mul", top = R.top, bot = R.bot;
  const slips = [];
  if(mul) slips.push({ x:kv / f, msg:`You divided. ${XV} is on top: ${fnA} = ${XV} ÷ ${vs(kv)}, so multiply: ${XV} = ${vs(kv)} × ${fnA}.` });
  else slips.push({ x:kv * f, msg:`You multiplied. ${XV} is underneath: ${fnA} = ${vs(kv)} ÷ ${XV}, so ${XV} = ${vs(kv)} ÷ ${fnA}.` });
  slips.push({ x:f / kv, msg:`That's ${fnA} ÷ ${vs(kv)}: the ratio upside down.` });
  ["sin", "cos", "tan"].filter(g => g !== fn).forEach(g => {
    const gv = FN[g](a);
    slips.push({ x:mul ? kv * gv : kv / gv, msg:`That uses ${g}, and ${g} is ${ratioWords(g)}. From the ${A} angle the two sides here are the ${NAME[R.known]} and the ${NAME[R.want]}: that's ${fn}.` });
  });
  slips.push({ x:mul ? kv * FN[fn](90 - a) : kv / FN[fn](90 - a), msg:`That uses the other angle, 90° − ${A}. Name the sides from the ${A} angle.` });
  if(R.a.m) { const ad = R.a.d + R.a.m / 100; slips.push({ x:mul ? kv * FN[fn](ad) : kv / FN[fn](ad), msg:`${A} isn't ${R.a.d}.${String(R.a.m).padStart(2, "0")}°: ${R.a.m} minutes is ${R.a.m}/60 of a degree. Use the °′″ key: ${R.a.d} °′″ ${R.a.m} °′″.` }); }
  const nudges = [];
  const rv = radV[fn](a); if(Math.abs(rv) > 1e-6) nudges.push({ x:mul ? kv * rv : kv / rv, msg:RADMSG });
  /* rounded to 2 places first: close, so a free nudge; to 1 place it is far off, so a slip that says why */
  const f2 = rd(f, 2), f1 = rd(f, 1);
  if(f2 > 0) nudges.push({ x:mul ? kv * f2 : kv / f2, msg:EARLYMSG(fnA) });
  if(f1 > 0) slips.push({ x:mul ? kv * f1 : kv / f1, msg:`You rounded ${fnA} to ${V(f1)} first, and that changes the answer a lot. Keep the calculator's full value and round only at the end.` });
  return { slips, nudges };
}
/* an angle: what each known mistake would give (decimal degrees) */
function angSlips(R){
  const r = R.rv, fn = R.fn, th = R.ans, slips = [], nudges = [];
  ["sin", "cos", "tan"].filter(g => g !== fn).forEach(g => {
    if(g !== "tan" && r > 1) return;
    slips.push({ x:INV[g](r), msg:`That's ${g}⁻¹. The two sides you have are the ${NAME[R.top]} and the ${NAME[R.bot]}: ${ratioWords(fn)} is ${fn}, so use ${fn}⁻¹.` });
  });
  if(fn === "tan") slips.push({ x:INV.tan(1 / r), msg:`That's the ratio upside down (${vs(R.vb)} ÷ ${vs(R.vt)}): it gives the other angle. tan θ = opposite ÷ adjacent.` });
  slips.push({ x:90 - th, msg:"That's the other acute angle (90° − θ). Name the sides from θ, the angle marked." });
  const rad = fn === "tan" ? Math.atan(r) : r <= 1 ? (fn === "sin" ? Math.asin(r) : Math.acos(r)) : NaN;
  if(isFinite(rad)) nudges.push({ x:rad, msg:RADMSG });
  const r2 = rd(r, 2), r1 = rd(r, 1);
  if(r2 > 0 && (fn === "tan" || r2 <= 1)) nudges.push({ x:INV[fn](r2), msg:EARLYMSG(`${vs(R.vt)} ÷ ${vs(R.vb)}`) });
  if(r1 > 0 && (fn === "tan" || r1 <= 1)) slips.push({ x:INV[fn](r1), msg:`You rounded ${vs(R.vt)} ÷ ${vs(R.vb)} to ${V(r1)} first, and that changes the angle a lot. Keep the full value (or use Ans) and round only at the end.` });
  return { slips, nudges };
}
/* ---------- pictures of the tool's triangles ---------- */
const sideLabT = (v, u) => `${vs(v)}${u ? " " + u : ""}`;
/* the triangle of a find-a-side question: the angle, the side we know, x */
function pic4(R, o){
  o = o || {};
  const labs = {}, G = { hyp:"AB", opp:"BC", adj:"AC" };
  labs[G[R.known]] = { t:sideLabT(R.kv, R.u) };
  labs[G[R.want]] = { t:"x", c:PC.COL.unk };
  return PC.tri(Object.assign({ opp:R.T.opp, adj:R.T.adj, ori:R.ori, mark:"A", angLab:angS(R.a), labs, aria:"A right-angled triangle with an angle of " + angS(R.a) + ", one side " + sideLabT(R.kv, R.u) + " and the side x to find" }, o));
}
/* the triangle of a find-an-angle question: two sides and θ */
function pic5(R, o){
  o = o || {};
  const labs = {}, G = { hyp:"AB", opp:"BC", adj:"AC" };
  R.k.forEach(k => { labs[G[k.r]] = { t:sideLabT(k.v, R.u) }; });
  return PC.tri(Object.assign({ opp:R.T.opp, adj:R.T.adj, ori:R.ori, mark:"A", angLab:"θ", angCol:PC.COL.unk, labs, aria:"A right-angled triangle with two sides given and the angle θ to find" }, o));
}
const pick2 = a => { const b = shuffle(a); return [b[0], b[1]]; };
const NONSTD = ORIS.slice(1);
