
/* =====================================================================
   QUESTIONS — the angles, the exact values, the equations and the
   triangles come from the teaching tools' own makers and solvers
   (exact, solveT, makeQ, derive), so the answer and the model agree. An
   item: { cat, eng ("ort", "any" or null), mq (the tool's question, or
   null), R (the tool's derive of it), stop (the step the model stops at
   before checking), start, set (the tool's settings for the model),
   maskV (values hidden until checked), hideNums (numbers to hide in the
   step words), q (the question), pic, lines (with @F0@ boxes), steps:[one],
   noCalc (an exact question: the calculator isn't offered on the card) }.
   ===================================================================== */
const LVI_ = { sweet:0, mild:1, medium:2, spicy:3 };
const stepOf = (cat, t, extra) => Object.assign({ t, cat, vals:[], first:null, last:false, marks:null, nudges:0, nudgeText:null, fixText:null, skipped:false, sel:null }, extra);
function itemOf(o, lines, step){
  return { cat:o.cat, eng:o.mq ? (o.eng || "ort") : null, mq:o.mq || null, R:o.R || null, stop:o.stop, start:o.start || null, set:o.set || null, mask:o.mask || null, maskV:o.maskV || null,
    hideNums:o.hideNums || [], q:o.q, pic:o.pic || "", lines, steps:[step], wide:!!o.wide, view:o.view || "", noCalc:!!o.noCalc, sig:o.sig || "" };
}
const sameAt = (a, b, dp) => dp == null ? Math.abs(a - b) <= 1e-6 * Math.max(1, Math.abs(b)) : Math.abs(rd(a, dp) - rd(b, dp)) < 1e-9;
const keepOff = (l, ans, dp, tol) => (l || []).filter(x => isFinite(x.x) && !(tol ? Math.abs(x.x - ans) <= tol + 1e-9 : sameAt(x.x, ans, dp)));
const UNIT = u => u ? `<span class="unitS">${u}</span>` : "";
/* one number: { ans, dp (null = exactly), tol, slips:[{ x, msg }], nudges:[{ x, msg }], unit, pre } */
function ONE(o){
  const f = { t:o.int ? "int" : "num", base:0, ans:o.ans, dp:o.dp == null ? null : o.dp, tol:o.tol || null, slips:keepOff(o.slips, o.ans, o.dp, o.tol),
    nudges:keepOff(o.nudges, o.ans, o.dp, o.tol), int:!!o.int };
  return itemOf(o, [`${o.pre ? `<span class="ansW">${o.pre}</span> ` : ""}@F0@${UNIT(o.unit || "")}`], stepOf(o.cat, "fields", { fields:[f], why:o.why }));
}
/* a choice: the right one first, shuffled (keep: in the order given) */
function MC(o){
  const raw = o.opts.map((h, i) => ({ h, ok:o.right != null ? i === o.right : i === 0, msg:(o.msgs || [])[i] || "" }));
  const opts = o.keep ? raw : shuffle(raw);
  const it = itemOf(o, [], stepOf(o.cat, "mc", { opts, why:o.why }));
  const longest = Math.max(...opts.map(x => String(x.h).replace(/<[^>]+>/g, "").length));
  it.mcRow = !!o.row && longest <= 16; it.mcTwo = !!o.two || (!!o.row && longest > 16);
  return it;
}
/* an exact value from the cards (Sweet and Mild): o.e the value, o.sign (Mild: choose + or − as well), o.pre the left side */
function EXC(o){
  const it = itemOf(o, [], stepOf(o.cat, "exc", { e:o.e, sign:!!o.sign, sg:null, pre:o.pre, why:o.why, slips:o.slips || [], chk:o.chk || null }));
  it.noCalc = true;
  return it;
}
/* an exact value typed (Medium and Spicy): the maths box, top and bottom, and an "undefined" key */
function EXS(o){
  const it = itemOf(o, [], stepOf(o.cat, "exs", { e:o.e, x:o.x != null ? o.x : exVal(o.e), pre:o.pre, und:false, why:o.why, slips:o.slips || [], vals:["", ""], chk:o.chk || null }));
  it.noCalc = true;
  return it;
}
/* click every solution on the circle (Sweet and Mild): o.f, o.k, o.sols (0° to 360°), o.line (draw it), o.labels ("all" | "sel") */
function PTS(o){
  const pts = [...new Set(o.sols.map(a => mod360(Math.round(a))))].sort((a, b) => a - b);
  const it = itemOf(o, [], stepOf(o.cat, "pts", { f:o.f, k:o.k, kLab:o.kLab, sols:o.sols, pts, line:!!o.line, labels:o.labels || "sel", sel:[], why:o.why }));
  it.noCalc = true;
  return it;
}
/* every angle, typed as a list (Medium and Spicy): o.sols, o.dp (null: exact; 0: the nearest degree), o.none (the right answer is "no solutions"),
   o.slips:[{ list:[…], msg }], o.pre (θ =) */
function ANGS(o){
  return itemOf(o, [], stepOf(o.cat, "angs", { sols:o.sols.slice().sort((a, b) => a - b), dp:o.dp == null ? null : o.dp, none:!o.sols.length, noneOn:false, slips:o.slips || [],
    pre:o.pre || `${TH} =`, range:o.range || [0, 360], why:o.why, vals:[""], rad:o.rad || null, chk:o.chk || null }));
}
/* ---------- the tools' settings for the model: no class votes, cards or drags (they need the class) ---------- */
const ortSet = (tab, o) => Object.assign({ tab, t1:"mix", t2:"mix", rng:"std", r3:"all", k4:"mix", f4:"mix", sp4:false, ex:"inv", ar:"deg", pred:false, graph:true }, o || {});
const atSet = (tab, o) => Object.assign({ tab, k1:"mix", k2:"mix", k4:"all", k5:"mix", n5:"mix", obt:true, letters:"mix", dp:1, ar:"deg", pred:false, why:true, soh:false }, o || {});
const ortMask = ["ans", "ansT", "ansM", "ansB", "ansD", "cRes", "x"];
/* the model on THIS question (or another one, for naming questions): the tool's question, its tab's settings, where it stops */
function modelO(q, stop, view, extra){
  if(!O.okQ(q).ok) return {};
  return Object.assign({ eng:"ort", mq:q, R:O.derive(q), set:ortSet(q.tab, q.tab === 3 && (q.a < 0 || q.a > 360) ? { rng:"neg" } : {}), stop, maskV:ortMask.slice(), view }, extra || {});
}
/* the exact value of f at a, from the tool */
const EX = (f, a) => exact(f, a);
const exList = (f, a) => [f, a];
