
/* =====================================================================
   QUESTIONS — the figures come from the teaching tool's own question
   makers and derive (the same photos, grids, triangles, contexts and
   plans), so the answer and the model agree. An item: { cat, eng ("ss"
   or null), mq (the tool's question, or null), R (the tool's derive of
   it), stop (the step the model stops at before checking), start (the
   step it opens on), set (the tool's settings for the model), maskV
   (values hidden until the question is checked), hideNums (numbers
   hidden in the step words), q (the question), pic (a picture on the
   card), lines (the answer line, with @F0@ boxes), steps:[one], ruler
   (a plan to measure with a ruler you drag) }.
   ===================================================================== */
const stepOf = (cat, t, extra) => Object.assign({ t, cat, vals:[], first:null, last:false, marks:null, nudges:0, nudgeText:null, fixText:null, skipped:false, sel:null }, extra);
function itemOf(o, lines, step){
  return { cat:o.cat, eng:o.mq ? "ss" : null, mq:o.mq || null, R:o.R || null, stop:o.stop, start:o.start || null, set:o.set || null, mask:o.mask || null, maskV:o.maskV || null,
    hideNums:(o.hideNums || []).filter(x => x != null).map(x => typeof x === "number" ? vs(x) : x), q:o.q, pic:o.pic || "", lines, steps:[step], wide:!!o.wide, ctx:o.ctx || "", view:o.view || "", key:o.key || "",
    ruler:o.ruler || null, grid:o.grid || null, same:!!o.same };
}
/* the slips and nudges that would equal the answer aren't slips */
const sameAt = (a, b, dp) => dp == null ? Math.abs(a - b) <= 1e-6 * Math.max(1, Math.abs(b)) : Math.abs(rd(a, dp) - rd(b, dp)) < 1e-9;
const keepOff = (l, ans, dp, tol) => (l || []).filter(x => isFinite(x.x) && !(tol ? Math.abs(x.x - ans) <= tol + 1e-9 : sameAt(x.x, ans, dp)));
/* one box: { ans, dp (null = exactly), tol, frac (a scale factor: a fraction is fine, and a fraction that doesn't end as a decimal must be a fraction),
   slips:[{ x, msg }], nudges:[{ x, msg }], unit, pre, post } */
function fieldOf(o, i){
  const g = k => Array.isArray(o[k]) ? o[k][i] : o[k];
  const ans = Array.isArray(o.ans) ? o.ans[i] : o.ans, dp = g("dp") == null ? null : g("dp"), tol = g("tol") || null;
  return { t:g("int") ? "int" : "num", base:i, ans, dp, tol, frac:!!g("frac"), kf:g("kf") || null,
    slips:keepOff(Array.isArray(o.ans) ? (o.slips || [])[i] : o.slips, ans, dp, tol), nudges:keepOff(Array.isArray(o.ans) ? (o.nudges || [])[i] : o.nudges, ans, dp, tol),
    int:!!g("int"), round2:!!g("round2"), chk:Array.isArray(o.chk) ? o.chk[i] : o.chk || null };
}
function ONE(o){
  const f = fieldOf(o, 0);
  const u = o.unit || "";
  return itemOf(o, [`${o.pre ? `<span class="ansW">${o.pre}</span> ` : ""}@F0@${UNIT(o.post != null ? o.post : u)}`], stepOf(o.cat, "fields", { fields:[f], why:o.why }));
}
/* several boxes, each with a label: o.ans = [a, b, …], o.labs = [label, …], o.units = [after, …] */
function MULTI(o){
  const fs = o.ans.map((a, i) => fieldOf(o, i));
  const post = i => UNIT((o.units || [])[i] || "");
  const lines = o.labs.map((l, i) => `<span class="ansW">${l}</span> @F${i}@${post(i)}`);
  const it = itemOf(o, lines, stepOf(o.cat, "fields", { fields:fs, why:o.why, noSwap:!!o.noSwap, multiCheck:o.multiCheck || null }));
  it.plines = lines;
  return it;
}
/* a choice: the right one first, shuffled (keep: in the order given) */
function MC(o){
  const raw = o.opts.map((h, i) => ({ h, ok:o.right != null ? i === o.right : i === 0, why:(o.whys || [])[i] || null }));
  const opts = o.keep ? raw : shuffle(raw);
  const it = itemOf(o, [], stepOf(o.cat, "mc", { opts, why:o.why }));
  const longest = Math.max(...opts.map(x => String(x.h).replace(/<[^>]+>/g, "").length));
  it.mcRow = !!o.row && longest <= 16; it.mcTwo = !!o.two || (!!o.row && longest > 16);
  return it;
}
/* click a point on a grid: o.grid = the picture's options (GF.grid), o.ans = [x, y], o.slips = [{ p:[x, y], msg }] */
function PT(o){
  return itemOf(o, [], stepOf(o.cat, "pt", { ans:o.ans, gridO:o.grid, slips:o.slips || [], why:o.why }));
}
/* a similarity statement: △ABC ~ △[ ][ ][ ]. o.first = "ABC", o.letters = the other figure's letters, o.ans = ["Q", "R", "P"] */
function STMT(o){
  return itemOf(o, [], stepOf(o.cat, "stmt", { fname:o.first, letters:o.letters, ans:o.ans, tri:o.tri !== false, sel:[], slips:o.slips || [], why:o.why }));
}
