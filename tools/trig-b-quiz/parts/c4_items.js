/* =====================================================================
   QUESTIONS — the sightings and the journeys come from the teaching
   tools' own makeQ and derive (the same contexts, angles, lengths and
   calculator keys), so the answer and the model agree. An item:
   { cat, eng ("lul", "wwb" or null), mq (the tool's question, or null),
   R (the tool's derive of it), stop (the step the model stops at before
   checking), start (the step it opens on), set (the tool's settings for
   the model), maskV (values hidden until the question is checked), q (the
   question), pic (a picture on the card), lines (the answer line, with
   @F0@ boxes), steps:[one] }.
   ===================================================================== */
const stepOf = (cat, t, extra) => Object.assign({ t, cat, vals:[], moved:[], first:null, last:false, marks:null, nudges:0, nudgeText:null, fixText:null, skipped:false, sel:null }, extra);
function itemOf(o, lines, step){
  return { cat:o.cat, eng:o.mq ? (o.eng || "lul") : null, mq:o.mq || null, R:o.R || null, stop:o.stop, start:o.start || null, set:o.set || null, mask:o.mask || null, maskV:o.maskV || null,
    hideNums:(o.hideNums || []).map(x => typeof x === "number" ? V(x) : x), q:o.q, pic:o.pic || "", lines, steps:[step], wide:!!o.wide, ctx:o.ctx || "", view:o.view || "" };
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
/* a choice: the right one first, shuffled (keep: in the order given); pics: the choices are pictures */
function MC(o){
  const raw = o.opts.map((h, i) => ({ h, ok:o.right != null ? i === o.right : i === 0 }));
  const opts = o.keep ? raw : shuffle(raw);
  const it = itemOf(o, [], stepOf(o.cat, "mc", { opts, why:o.why }));
  const longest = Math.max(...opts.map(x => String(x.h).replace(/<[^>]+>/g, "").length));
  it.mcRow = !!o.row && longest <= 16; it.mcTwo = !!o.two || (!!o.row && longest > 16); it.mcPics = !!o.pics;
  return it;
}
/* a true bearing: drag the pointer on a compass rose, or type three digits.
   o: { ans (whole degrees), slips:[{ x, msg }] (bearings), roseOnly (set the pointer: the box is hidden, the pointer snaps to o.step), step, pre,
        ref:{ b, lab } (a grey line already on the rose), readout:"true"|"comp" (the pointer's bearing shown under the rose as it turns), keyLab } */
const bDiff = (a, b) => { const d = Math.abs(n360(a) - n360(b)) % 360; return Math.min(d, 360 - d); };
function BEAR(o){
  const st = stepOf(o.cat, "bear", { ans:n360(Math.round(o.ans)), slips:(o.slips || []).filter(s => isFinite(s.x) && bDiff(s.x, o.ans) >= .5).map(s => ({ x:n360(s.x), msg:s.msg })),
    roseOnly:!!o.roseOnly, snap:o.step || 1, tol:o.tol || 0, ptr:null, val:"", why:o.why, rose:o.rose === true || !!o.roseOnly, pre:o.pre || "",
    ref:o.ref || null, readout:o.readout || "", keyLab:o.keyLab || "" });
  return itemOf(o, [], st);
}
/* a compass bearing: N or S, the angle, E or W. o: { b (the bearing it is), slips:[{ f, a, t, msg }] } */
function COMP(o){
  const c = compOf(o.b);
  return itemOf(o, [], stepOf(o.cat, "comp", { cf:c.f, ca:Math.round(c.a), ct:c.t, slips:o.slips || [], cv:{ f:"", a:"", t:"" }, why:o.why }));
}

/* ---------- the tools' settings for the model: no class votes, estimates or drags (they need the class) ---------- */
const luSet = (tab, o) => Object.assign({ tab, look:"mix", find:"mix", eye:"mix", kind:"mix", ang:"deg", dp:1, ar:"deg", pred:false, est:false, wrong:true, soh:false }, o || {});
const wwSet = (tab, o) => Object.assign({ tab, conv:"mix", prob:"mix", legs:"mix", find:"mix", dp:1, pred:false, comp:true, grid:true, soh:false }, o || {});
/* an answer that sits on a rounding edge (x.x5) could fairly go either way on a calculator: those questions are made again */
const edgy = (x, dp) => { const f = Math.pow(10, dp), t = Math.abs(x * f) % 1; return Math.abs(t - .5) < .03; };
const edgyMin = x => { const t = (x * 60) % 1; return Math.abs(t - .5) < .04; };
const RADMSG = "Is your calculator in degrees? That's the answer in radians: check the screen shows DEG, not RAD.";
const EARLYMSG = w => `Very close, but you rounded ${w} before you finished. Keep the calculator's full value (or use Ans) and round only at the end.`;
const radV = { sin:Math.sin, cos:Math.cos, tan:Math.tan };
const radInv = { sin:Math.asin, cos:Math.acos, tan:Math.atan };
const R2D = 180 / Math.PI;
