
/* =====================================================================
   QUESTIONS — the data comes from the teaching tool's own makeQ and
   derive (the same town, the same samples, the same reports), so the
   answer and the model agree. An item: { cat, eng, mq (the tool's
   question, or null), R (the tool's derive of it), stop (the step the
   model stops at before checking), start (the step it opens on), set
   (the tool's settings for the model), mask (values hidden until the
   question is checked), q (the question), pic (a picture or table on the
   card; data-same when it is the model's own first view), lines (the
   answer line, with @F0@ boxes), steps:[one] }.
   ===================================================================== */
const stepOf = (cat, t, extra) => Object.assign({ t, cat, vals:[], moved:[], first:null, last:false, marks:null, nudges:0, nudgeText:null, fixText:null, skipped:false, sel:null }, extra);
function itemOf(o, lines, step){
  return { cat:o.cat, eng:o.mq ? "ss" : null, mq:o.mq || null, R:o.R || null, stop:o.stop, start:o.start || null, set:o.set || null, mask:o.mask || null, maskV:o.maskV || null,
    hideNums:(o.hideNums || []).map(x => typeof x === "number" ? V(x) : x), q:o.q, pic:o.pic || "", lines, steps:[step], wide:!!o.wide, ctx:o.ctx || "" };
}
/* one box: { ans, dp (null = exactly), tol, slips:[{ x, msg }], unit, pre, post } */
function ONE(o){
  const tol = o.tol || 0;
  const keep = l => (l || []).filter(x => isFinite(x.x) && Math.abs(x.x - o.ans) > tol + 1e-9);
  const f = { t:o.int ? "int" : "num", base:0, ans:o.ans, dp:o.dp == null ? null : o.dp, tol:o.tol || null, slips:keep(o.slips), alt:[], int:!!o.int, pct:!!o.pct };
  const u = o.unit || "";
  return itemOf(o, [`${o.pre ? `<span class="ansW">${o.pre.trim()}</span> ` : ""}${unitBefore(u)}@F0@${UNIT(o.post != null ? o.post : unitAfter(u))}`], stepOf(o.cat, "fields", { fields:[f], why:o.why }));
}
/* several boxes, each with a label: o.ans = [a, b, …], o.labs = [label, …], o.units = [after, …] */
function MULTI(o){
  const keep = (l, a) => (l || []).filter(x => isFinite(x.x) && Math.abs(x.x - a) > 1e-9);
  const fs = o.ans.map((a, i) => ({ t:o.int ? "int" : "num", base:i, ans:a, dp:o.dp == null ? null : o.dp, tol:null, slips:keep((o.slips || [])[i], a), alt:[], int:!!o.int, pct:!!o.pct }));
  const post = i => UNIT((o.units || [])[i] || "");
  const total = o.labs.join("").length;
  const lines = o.rows || total > 26 || o.ans.length > 2 ? o.labs.map((l, i) => `<span class="ansW">${l}</span> @F${i}@${post(i)}`)
    : [o.labs.map((l, i) => `<span class="ansW${i ? " sep" : ""}">${l}</span> @F${i}@${post(i)}`).join(" ")];
  const it = itemOf(o, lines, stepOf(o.cat, "fields", { fields:fs, why:o.why, swapOk:o.swapOk, sum:o.sum }));
  /* on paper every answer has a row of its own */
  it.plines = o.labs.map((l, i) => `<span class="ansW">${l}</span> @F${i}@${post(i)}`);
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
/* a sentence with gaps: o.tpl has @G0@, @G1@…; o.gaps = [{ opts, ok }] (the choices stay in the order given) */
function GAPS(o){
  return itemOf(o, [], stepOf(o.cat, "gaps", { gaps:o.gaps, tpl:o.tpl, why:o.why }));
}
/* make a tool question that passes the tool's own check and the test: { q, R } */
function gen(tab, kind, test, opt){
  for(let t = 0; t < 160; t++){
    const q = SS.makeQ(tab, kind, opt || {});
    if(!q || !SS.okQ(q).ok) continue;
    const R = SS.derive(q);
    if(test && !test(q, R)) continue;
    return { q, R };
  }
  return null;
}
/* the tool's settings for the model: no votes (they need the class), the sentence at the end */
const ssSet = (tab, o) => Object.assign({ tab, kind1:"mix", kind2:"mix", kind3:"mix", kind4:"mix", kind5:"mix", ctx:"mix", size:40, pred:false, cost:true, early:false, sent:true }, o || {});
const MW = m => METH[m].n.toLowerCase();
const methName = m => ({ random:"simple random", system:"systematic", strat:"stratified", conv:"convenience", self:"self-selected" })[m];
/* a percentage typed: 57.5 or 57.5% (the % is read as a unit) */
const PCT = { unit:"%", post:"%" };
/* the usual slips with a percentage: the count itself, or the wrong total */
const pcSlips = (y, n, extra) => [{ x:y, msg:`That's how many said yes. As a percentage: ${y} ÷ ${n} × 100.` }, { x:r10(n - y), msg:"That's how many said no." }, { x:r10(100 - pct(y, n)), msg:"That's the percentage who said no." }].concat(extra || []);
