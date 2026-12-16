
/* =====================================================================
   QUESTIONS — the data comes from the teaching tool's own makeQ and its
   working from its own derive, so the answer and the model agree. An
   item: { cat, eng, mq (the tool's question, or null), R (the tool's
   derive of it, kept so the model draws the same lines and letters),
   stop (the step the model stops at before checking), set (the tool's
   settings for the model), maskV, hideNums, q (the question), pic (the
   data as a picture or table), lines (the answer line, with @F0@
   boxes), steps:[one] }.
   ===================================================================== */
const stepOf = (cat, t, extra) => Object.assign({ t, cat, vals:[], moved:[], first:null, last:false, marks:null, nudges:0, nudgeText:null, fixText:null, skipped:false, sel:null }, extra);
function itemOf(o, lines, step){ return { cat:o.cat, eng:o.mq ? "tv" : null, mq:o.mq || null, R:o.R || null, stop:o.stop, set:o.set || null, mask:o.mask || null, maskV:o.maskV || null,
  hideNums:(o.hideNums || []).map(x => typeof x === "number" ? V(x) : x), q:o.q, pic:o.pic || "", lines, steps:[step], wide:!!o.wide }; }
/* one box: { ans, dp (null = exactly), tol (right within this much: a reading from a graph), slips:[{ x, msg }], unit (the context's unit) } */
function ONE(o){
  const tol = o.tol || 0;
  const keep = l => (l || []).filter(x => isFinite(x.x) && Math.abs(x.x - o.ans) > tol + 1e-9);
  const f = { t:o.int ? "int" : "num", base:0, ans:o.ans, dp:o.dp == null ? null : o.dp, tol:o.tol || null, slips:keep(o.slips), alt:[], int:!!o.int };
  const u = o.unit || "";
  return itemOf(o, [`${o.pre ? `<span class="ansW">${o.pre.trim()}</span> ` : ""}${unitBefore(u)}@F0@${UNIT(o.post != null ? o.post : unitAfter(u))}`], stepOf(o.cat, "fields", { fields:[f], why:o.why }));
}
/* two boxes with labels */
function TWO(o){
  const keep = (l, a) => (l || []).filter(x => isFinite(x.x) && Math.abs(x.x - a) > 1e-9);
  const fs = o.ans.map((a, i) => ({ t:"num", base:i, ans:a, dp:o.dp == null ? null : o.dp, tol:null, slips:keep((o.slips || [])[i], a), alt:[] }));
  /* long labels (mean stopping distance =) get a line each, or the boxes are squeezed */
  const lines = (o.labs[0] + o.labs[1]).length > 22 ? [`<span class="ansW">${o.labs[0]}</span> @F0@`, `<span class="ansW">${o.labs[1]}</span> @F1@`]
    : [`<span class="ansW">${o.labs[0]}</span> @F0@ <span class="ansW sep">${o.labs[1]}</span> @F1@`];
  return itemOf(o, lines, stepOf(o.cat, "fields", { fields:fs, why:o.why, swapOk:o.swapOk }));
}
/* a choice: the right one first, shuffled (keep: in the order given) */
function MC(o){
  const raw = o.opts.map((h, i) => ({ h, ok:o.right != null ? i === o.right : i === 0 }));
  const opts = o.keep ? raw : shuffle(raw);
  const it = itemOf(o, [], stepOf(o.cat, "mc", { opts, why:o.why }));
  const longest = Math.max(...opts.map(x => String(x.h).replace(/<[^>]+>/g, "").length));
  it.mcRow = !!o.row && longest <= 16; it.mcTwo = !!o.two || (!!o.row && longest > 16); it.mcPics = !!o.pics;
  return it;
}
/* a sentence with gaps: o.tpl has @G0@, @G1@…; o.gaps = [{ opts, ok }] (the choices stay in the order given) */
function GAPS(o){
  return itemOf(o, [], stepOf(o.cat, "gaps", { gaps:o.gaps, tpl:o.tpl, why:o.why }));
}
/* plot the pairs: o.P (every pair, in the table's order), o.given (the ones plotted already), o.fr, o.mx, o.my */
function PLOT(o){
  const f = { P:o.P, given:o.given || [], fr:o.fr, xn:o.xn, yn:o.yn, mx:o.mx, my:o.my, readout:!!o.readout, showRight:true };
  return itemOf(o, [], stepOf(o.cat, "plot", { fields:[f], why:o.why }));
}
/* draw a line of best fit: two handles at xa and xb; o.best = a line of best fit to compare with; o.count = the count above and below shown as it moves */
function LINE(o){
  const f = { P:o.P, fr:o.fr, xn:o.xn, yn:o.yn, xa:o.xa, xb:o.xb, best:o.best, count:!!o.count, out:o.out == null ? -1 : o.out, my0:o.my0, c:o.c };
  return itemOf(o, [], stepOf(o.cat, "line", { fields:[f], why:o.why }));
}
/* pick a point: o.ans = its index */
function PICK(o){
  const f = { P:o.P, fr:o.fr, xn:o.xn, yn:o.yn, ans:o.ans };
  return itemOf(o, [], stepOf(o.cat, "pick", { fields:[f], why:o.why }));
}
/* make a tool question that passes the tool's own check and the test: { q, R } */
function gen(tab, kind, test, opt){
  for(let t = 0; t < 120; t++){
    const q = TV.makeQ(tab, kind, opt || {});
    if(!q || !TV.okQ(q).ok) continue;
    const R = TV.derive(q);
    if(test && !test(q, R)) continue;
    return { q, R };
  }
  return null;
}
/* the tool's settings for the model: no votes (they need the class), the common mistakes, the sentence at the end */
const tvSet = (tab, o) => Object.assign({ tab, kind1:"mix", kind2:"mix", kind3:"mix", kind4:"mix", kind5:"mix", size:"few", pred:false, mist:true, count:true, stick:true, mean:false, eq:false, outl:true, why:true, sent:true }, o || {});
/* the scatter plot of a question, as the tool draws its frame */
/* a plain plot (no options) is the same picture as the model's first step: marked so the quiz can show it once */
const scat = (R, o) => { const h = PX.scatter(Object.assign({ P:R.P, fr:R.fr, xn:XN(R.c), yn:YN(R.c), aria:`a scatter plot of ${R.c.ys} against ${R.c.xs}` }, o || {})); return o ? h : h.replace("<svg ", '<svg data-same="1" '); };
const ctxLine = R => cap(R.c.t(R.n)) + ".";
const DIRW = { pos:"positive", neg:"negative", none:"no" };
const FORMW = { lin:"linear", curve:"non-linear" };
/* lines with a meaning, for pictures: the good line (as the tool draws it) and its usual mistakes */
const COLC = ["#0891b2", "#9333ea", "#ca8a04", "#db2777"];
function wrongLine(R, k){
  const P = R.P, L = R.L, S2 = P.slice().sort((p, q) => p[0] - q[0] || p[1] - q[1]), first = S2[0], last = S2[S2.length - 1];
  const ys = P.map(p => p[1]), yr = Math.max(...ys) - Math.min(...ys), mx = L.mx, my = L.my;
  if(k === "ends") return lineThrough(first, last);
  if(k === "zero") return { m:my / mx, b:0 };
  if(k === "high"){ const res = P.map(p => p[1] - yOn(L, p[0])).sort((a, b) => a - b); return { m:L.m, b:L.b + res[Math.floor(res.length * .85)] + yr * .1 }; }
  if(k === "low"){ const res = P.map(p => p[1] - yOn(L, p[0])).sort((a, b) => a - b); return { m:L.m, b:L.b + res[Math.floor(res.length * .15)] - yr * .1 }; }
  if(k === "steep"){ const m = L.m * 2.3; return { m, b:my - m * mx }; }
  if(k === "flat"){ const m = L.m * .25; return { m, b:my - m * mx }; }
  return L;
}
const lineGapR = (A, R) => Math.max(Math.abs(yOn(A, R.xlo) - yOn(R.L, R.xlo)), Math.abs(yOn(A, R.xhi) - yOn(R.L, R.xhi))) / (R.yr || 1);
/* a frame whose small squares put every point on a crossing: rounds the points to the grid (for plotting and reading exactly).
   The values are friendly: whole steps of 1, 2 or 5 of something. At Sweet every point sits on a labelled line or halfway
   between two, so a point is read without counting small squares. */
function onGrid(P, o){
  o = o || {};
  const fo = o.zero ? { zero:true } : {}, fr = frameOf(P, fo), sw = o.lv === "sweet";
  const mo = { strict:true, ks:sw ? [2, 1] : [10, 5, 2, 1] };
  const mx = PX.minorOf(fr.xs, fr.x1 - fr.x0, o.maxX || 25, mo), my = PX.minorOf(fr.ys, fr.y1 - fr.y0, o.maxY || 20, mo);
  const Q = [], xs = new Set();
  P.forEach(([x, y]) => { const a = r10(Math.round(x / mx) * mx), b = r10(Math.round(y / my) * my); if(a < fr.x0 || a > fr.x1 || b < fr.y0 || b > fr.y1) return; if(xs.has(a)) return; xs.add(a); Q.push([a, b]); });
  /* the rounded points must keep the same frame (the model draws the same axes) */
  const f2 = frameOf(Q, fo);
  if(["x0", "x1", "xs", "y0", "y1", "ys"].some(k => Math.abs(f2[k] - fr[k]) > 1e-9)) return null;
  return { P:Q, fr, mx, my };
}
