/* =====================================================================
   QUESTIONS — the figures, proofs, shapes and problems come from the
   teaching tools' own makers (Prove It's figure families, Definitions,
   Properties and Tests' shapes, proofs, tests and problems), so the
   answer and the model agree. An item:
   { cat, eng ("prv" or "dpt", or null), mq (the tool's question, with its
   tab), P (a Prove It problem), flaw, pf (a property or test proof),
   set (the tool's settings for the model), stop (the step the model stops
   at before checking), start (the step it opens on), work (the board is
   where the answer is made: the proof is written by tapping the figure,
   or the shape is dragged), keepLive (the steps left live: "build",
   "break"), mask (things hidden until checked), q (the question), pic
   (a picture on the card), steps:[one] }.
   ===================================================================== */
const stepOf = (cat, t, extra) => Object.assign({ t, cat, vals:[], first:null, last:false, marks:null, nudges:0, nudgeText:null, fixText:null, skipped:false, sel:null }, extra);
function itemOf(o, lines, step){
  return { cat:o.cat, eng:o.mq ? o.eng : null, mq:o.mq || null, R:o.R || null, stop:o.stop, start:o.start || null, set:o.set || null, mask:o.mask || null, maskV:o.maskV || null,
    hideNums:(o.hideNums || []).filter(x => x != null).map(x => typeof x === "number" ? vsN(x) : x), q:o.q, pic:o.pic || "", lines, steps:[step], wide:!!o.wide, ctx:o.ctx || "", view:o.view || "", key:o.key || "",
    same:!!o.same, paper:o.paper || null, tipSwap:o.tipSwap || null,
    P:o.P || null, flaw:o.flaw || null, pf:o.pf || null, work:!!o.work, keepLive:o.keepLive || [], drag:null, bld:null, who:o.who || null, noTree:!!o.noTree };
}
/* the slips and nudges that would equal the answer aren't slips */
const sameAt = (a, b, dp) => dp == null ? Math.abs(a - b) <= 1e-6 * Math.max(1, Math.abs(b)) : Math.abs(rd(a, dp) - rd(b, dp)) < 1e-9;
const keepOff = (l, ans, dp, tol) => (l || []).filter(x => isFinite(x.x) && !(tol ? Math.abs(x.x - ans) <= tol + 1e-9 : sameAt(x.x, ans, dp)));
/* one box: { ans, dp (null = exactly), tol, frac (a scale factor: a fraction is fine, and one that doesn't end as a decimal must be a fraction),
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
/* several boxes, each with a label: o.ans = [a, b, …], o.labs = [label, …], o.units = [after, …]; o.joins = words between them on one line */
function MULTI(o){
  const fs = o.ans.map((a, i) => fieldOf(o, i));
  const post = i => UNIT((o.units || [])[i] || "");
  const lines = o.line ? [o.line] : o.labs.map((l, i) => `<span class="ansW">${l}</span> @F${i}@${post(i)}`);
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
  it.mcRow = !!o.row && longest <= 18; it.mcTwo = !!o.two || (!!o.row && longest > 18);
  return it;
}
/* a statement: △ABC ≡ △[ ][ ][ ] (or ~). o.first = "ABC", o.sym = "≡" or "~", o.letters = the other figure's letters, o.ans = ["Q", "R", "P"] */
function STMT(o){
  return itemOf(o, [], stepOf(o.cat, "stmt", { fname:o.first, sym:o.sym || "≡", letters:o.letters, ans:o.ans, tri:o.tri !== false, sel:[], slips:o.slips || [], why:o.why }));
}
/* a chain of reasoning: one angle (or length) and one reason for every step.
   o.rows = [{ name ("x", "∠ABC"), unit ("°" or "cm"), ans, r (the right reason's key), opts (four reason keys), pre (what the line starts with) }];
   o.rsT = the reason's words for a key */
function CHAIN(o){
  const rows = o.rows.map(r => Object.assign({ unit:"°" }, r));
  return itemOf(o, [], stepOf(o.cat, "chain", { rows, vals:rows.map(() => ""), rsel:rows.map(() => null), why:o.why, rmarks:null, rsT:o.rsT }));
}
/* a proof: written with the tool's own builder (lines from a bank, or by tapping the figure), read by its own checker */
function PROOF(o){
  const it = itemOf(Object.assign({ work:o.bmode === "click", keepLive:["build"], stop:"build", start:"build" }, o), [], stepOf(o.cat, "proof", { bmode:o.bmode, why:o.why }));
  it.set = Object.assign({}, o.set || {}, { pred:true, bmode:o.bmode });
  it.always = { "tip:build":o.bmode === "click" ? "Tap two sides or two angles in the figure, choose the reason, and add the line. Then build the last line and press Check. Show me ▸ shows one way to write it once you have checked." : "Choose the lines in order, then the last line, and press Check. Show me ▸ shows one way to write it once you have checked." };
  return it;
}
/* the same item's model on the board: eng, the tool's question and its settings, where it opens and where it stops */
const LVN = { sweet:0, mild:1, medium:2, spicy:3 };
const lvAt = (level, a) => a[LVN[level]];
