/* =====================================================================
   ANGLE CHASE — STUDENT QUIZZES (2026-12-24)
   built file: do not edit
   ---------------------------------------------------------------------
   Source: tools/angle-chase-quiz/parts/*.js + the engine of the teaching
   tool Angle Chase: Points, Parallel Lines and Reasons, wrapped in a
   factory (ENG.ach) by tools/angle-chase-quiz/build.py. Fix the engine
   in the tool, then re-run build.py.

   Four pages, one engine (window.ACQ.scope): Naming and Angles at a
   Point (na) · Parallel Lines (pl) · Reason It Out (rs) · Mixed (mix).
   Each runs Sweet to Spicy, ten questions, Stage 4, MA4-ANG-C-01.

   The card on the left is ONE question. The panel on the right is THE
   MODEL: the teaching tool's own board for that question, with Show me ▸
   / ◀. The figure is always on the board, large. Before checking, each
   step shows where to look (the half turn, the slide, the two angles a
   fact connects), but the angle reads "?" and the reason isn't named;
   after checking the whole story unlocks. Sweet and Mild: the steps are
   there to press. Medium: on request (recorded). Spicy: only after
   checking.

   A REASON FOR EVERY STEP, AT EVERY LEVEL (Jeff, 24 Dec 2026), marked
   separately from the angle, as in the circle quizzes: two reasons to
   choose from at Sweet, three at Mild, four from Medium. The score out of
   ten counts the answers; the reasons have a score of their own, sorted
   by reason, on the certificate and in the teacher's results. A reason
   that would also be right is never offered as a wrong one.

   CAN IT BE FOUND? From Mild on, a question on parallel lines has a
   second way to answer: "x can't be found". Sometimes nothing on the
   figure says that the lines are parallel, so students have to look for
   the arrowheads every time.

   EQUATIONS (Jeff, 24 Dec 2026): only at Spicy, only in Reason It Out
   (and Mixed): the equation and its reason first, then x, then the angle.

   Only the FIRST check scores; an empty or unreadable check, or a nudge,
   is free; Next on an unanswered question counts as wrong. Nothing typed
   is ever saved.
   ===================================================================== */
(() => {
"use strict";
const CFG = Object.assign({ scope:"mix", tool:"angle-chase-mixed-student-quiz", title:"Angles: Mixed", short:"Mixed", mastery:"angle-chase-mixed" }, window.ACQ || {});
const QUIZ_N = 10;
const $ = id => document.getElementById(id);
const reduceMotion = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const pick = a => a[Math.floor(Math.random() * a.length)];
const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const shuffle = a => { const b = a.slice(); for(let i = b.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
const empty = v => v == null || String(v).trim() === "";
const WORDS = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"];
const wordN = n => WORDS[n] || String(n);

let MQ = null;                       /* the item whose model is on the board */

/* =====================================================================
   HIDING THE ANSWER — the tool passes every value it works out (v:key)
   through HIDE. Until the question is checked a value the student is
   asked for reads "?" (or keeps its letter, x), whatever step the model
   is on. The step words are replaced in loadModel: a question to think
   about before checking, the tool's own words after.
   ===================================================================== */
function hideFor(k, s){
  const it = MQ; if(!it || it.settled) return s;
  if(k.startsWith("v:") && it.maskV && it.maskV[k.slice(2)] != null) return it.maskV[k.slice(2)];
  return s;
}
/* how a question changes the tool's picture while it is open (it.scn): skip: sprites left off, by the start of their keys;
   say: a label's words changed; col: a sprite's look changed. it.scn2: the same, once the question is checked */
function sceneFor(sp){
  const o = MQ && (MQ.settled ? MQ.scn2 : MQ.scn); if(!o) return sp;
  const has = k => (o.skip || []).some(z => z === k || (z.endsWith("*") && String(k).startsWith(z.slice(0, -1))));
  let out = o.skip ? sp.filter(s => !has(s.k)) : sp;
  if(o.say) out = out.map(s => o.say[s.k] != null ? Object.assign({}, s, { h:o.say[s.k] }) : s).filter(s => s.t !== "tx" || s.h);
  /* plain: sizes alone, without the order they were found in or their letter (a worksheet's key) */
  if(o.plain) out = out.map(s => s.t === "tx" && typeof s.h === "string" && /°$/.test(s.h) ? Object.assign({}, s, { h:s.h.replace(/^\[p\].\[\/\]\u2009/, "").replace(/^[a-z] = /, "") }) : s);
  if(o.col) out.forEach(s => { if(o.col[s.k]) Object.assign(s, o.col[s.k]); });
  return out;
}
/* is the question still open? (the numbers on the angles to choose from stay until it is checked) */
const openQ = () => !!(MQ && !MQ.settled);
const HOOK = { $:id => document.getElementById(id), hide:hideFor, scene:sceneFor, open:openQ, redraw:() => { if(typeof paintModel === "function") paintModel(); } };



/* =====================================================================
   THE TEACHING TOOL'S ENGINE (copied and wrapped by build.py)
   ===================================================================== */
const ENG = {};
ENG.ach = (function(HOOK){
  "use strict";
  let qKey = 0;
  const $ = HOOK.$;
  const draw = () => HOOK.redraw();
  const reduceMotion = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const ease = t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  const seg = (p, a, b) => clamp((p - a) / (b - a), 0, 1);
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const shuffle = a => { const b = a.slice(); for(let i = b.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  const MINUS = "−";

  /* =====================================================================
     MATHS (DOM-free): the geometry core (numbers as they are written, points and turns).
     Model points are [x, y] with y up; headings are degrees anticlockwise from the right.
     ===================================================================== */
  const D2R = Math.PI / 180;
  const sinD = a => Math.sin(a * D2R), cosD = a => Math.cos(a * D2R);
  const isInt = x => Math.abs(x - Math.round(x)) < 1e-9;
  const r1 = x => Math.round(x * 10) / 10, r2 = x => Math.round(x * 100) / 100, rx = x => Math.round(x * 1e6) / 1e6;
  /* a number as it is written: whole numbers as they are, else 1 or 2 decimal places; a real minus;
     5 or more digits before the point are grouped in threes with a narrow space (10 000) */
  function vs(x){
    const r = Math.round(x * 100) / 100;
    let t = isInt(r) ? String(Math.round(r)) : (Math.abs(r * 10 - Math.round(r * 10)) < 1e-9 ? r.toFixed(1) : r.toFixed(2));
    const neg = t[0] === "-"; if(neg) t = t.slice(1);
    const [ip, dp] = t.split(".");
    const g = ip.length >= 5 ? ip.replace(/\B(?=(\d{3})+(?!\d))/g, "\u202F") : ip;
    return (neg ? MINUS : "") + g + (dp ? "." + dp : "");
  }

  /* ---------------- points ---------------- */
  const add2 = (p, q) => [p[0] + q[0], p[1] + q[1]], sub2 = (p, q) => [p[0] - q[0], p[1] - q[1]], mul2 = (p, k) => [p[0] * k, p[1] * k];
  const dot2 = (p, q) => p[0] * q[0] + p[1] * q[1], cross2 = (p, q) => p[0] * q[1] - p[1] * q[0];
  const norm = v => { const l = Math.hypot(v[0], v[1]) || 1; return [v[0] / l, v[1] / l]; };
  const mid = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
  const dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
  const lerp2 = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
  const rotP = (p, deg) => { const a = deg * D2R, c = Math.cos(a), s = Math.sin(a); return [p[0] * c - p[1] * s, p[0] * s + p[1] * c]; };
  /* =====================================================================
     MATHS FOR THIS TOOL (DOM-free): naming an angle, angles at a point, lines that cross, a line across
     two lines, testing for parallel lines, and the Reason it out figures with their chains of reasoning.
     A quiz or worksheet can cut this section (it uses only the geometry core above).
     Every angle is a whole number of degrees and every figure is drawn from its angles, so it is to scale.
     ===================================================================== */
  const dirV = a => [cosD(a), sinD(a)];
  const hdg = v => Math.atan2(v[1], v[0]) / D2R;
  const angN = a => { a %= 360; if(a > 180) a -= 360; if(a <= -180) a += 360; return a; };
  const ang360 = a => ((a % 360) + 360) % 360;
  const at = (p, h, l) => add2(p, mul2(dirV(h), l));
  const sum = a => a.reduce((s, v) => s + v, 0);
  /* where the line through P with heading h meets the line through Q with heading j */
  function meet(P, h, Q, j){
    const a = dirV(h), b = dirV(j), d = cross2(a, b); if(Math.abs(d) < 1e-9) return null;
    return add2(P, mul2(a, cross2(sub2(Q, P), b) / d));
  }

  /* ---------------- the reason bank: the reasons in NSW wording, in one place ----------------
     t = the name (on the choice chips), full = the fact itself, w(p) = how it is written beside a line of working */
  const RS = {
    right:{ t:"angles in a right angle", full:"Angles in a right angle add to 90°.", w:() => "angles in a right angle" },
    line:{ t:"angles on a straight line", full:"Angles on a straight line add to 180°.", w:() => "angles on a straight line" },
    point:{ t:"angles at a point", full:"Angles at a point add to 360°.", w:() => "angles at a point" },
    vert:{ t:"vertically opposite angles", full:"Vertically opposite angles are equal.", w:() => "vertically opposite angles" },
    alt:{ t:"alternate angles", full:"Alternate angles on parallel lines are equal.", w:p => `alternate angles, ${p.par}` },
    corr:{ t:"corresponding angles", full:"Corresponding angles on parallel lines are equal.", w:p => `corresponding angles, ${p.par}` },
    coint:{ t:"co-interior angles", full:"Co-interior angles on parallel lines add to 180°.", w:p => `co-interior angles, ${p.par}` },
    adj:{ t:"adjacent angles", full:"Two adjacent angles make one bigger angle: add them.", w:() => "adjacent angles" }
  };
  /* the reasons most often confused with each one: the wrong choices on the chips */
  const CONF = { right:["line", "point", "vert"], line:["right", "point", "vert"], point:["line", "right", "vert"], vert:["line", "alt", "corr"],
    alt:["corr", "coint", "vert"], corr:["alt", "coint", "vert"], coint:["alt", "corr", "line"], adj:["line", "alt", "vert"] };
  const reasonText = (r, p) => RS[r].w(p || {});

  /* ---------------- tab 1: name it ----------------
     fig = { pts, lines:[[names in order along a straight line]], par, ra, cand:[{ v, a, b, a0, t }] } */
  const rayH = (fig, v, a) => ang360(hdg(sub2(fig.pts[a], fig.pts[v])));
  /* do two three-letter names (arm, corner, arm) name the same angle in this figure? */
  function sameAngle(fig, n1, n2){
    if(n1[1] !== n2[1]) return false;
    const h = n => [rayH(fig, n[1], n[0]), rayH(fig, n[1], n[2])], [a, b] = h(n1), [c, d] = h(n2), eq = (x, y) => Math.abs(angN(x - y)) < .01;
    return (eq(a, c) && eq(b, d)) || (eq(a, d) && eq(b, c));
  }
  /* the directions of the figure's segments at a point, smallest first */
  function raysAt(fig, v){
    const out = [], p = fig.pts[v];
    fig.lines.forEach(L => { const i = L.indexOf(v); if(i < 0) return; if(i > 0) out.push(ang360(hdg(sub2(fig.pts[L[0]], p)))); if(i < L.length - 1) out.push(ang360(hdg(sub2(fig.pts[L[L.length - 1]], p)))); });
    return [...new Set(out.map(h => Math.round(h * 1e4) / 1e4))].sort((a, b) => a - b);
  }
  function cand(fig, a, v, b){
    const ha = rayH(fig, v, a), hb = rayH(fig, v, b), d = ang360(hb - ha);
    return d <= 180 ? { v, a, b, a0:ha, t:d } : { v, a:b, b:a, a0:hb, t:360 - d };
  }
  const nameOf = c => c.a + c.v + c.b;
  function fig1(q){
    const h = q.h || 0;
    if(q.fig === "rays"){
      const O = [0, 0], hs = [h]; q.gaps.forEach(g => hs.push(hs[hs.length - 1] + g));
      const pts = { O }; hs.forEach((x, i) => { pts["ABCDE"[i]] = at(O, x, 3); });
      const fig = { pts, lines:hs.map((x, i) => ["O", "ABCDE"[i]]), par:[], ra:[], order:"O" };
      const cs = [["A", "B"], ["B", "C"], ["C", "D"], ["A", "C"], ["B", "D"]].map(([a, b]) => cand(fig, a, "O", b));
      return Object.assign(fig, { cand:cs });
    }
    if(q.fig === "cross"){
      const O = [0, 0], g = q.g, pts = { O, A:at(O, h + 180, 3.4), B:at(O, h, 3.4), C:at(O, h + 180 + g, 3), D:at(O, h + g, 3) };
      const fig = { pts, lines:[["A", "O", "B"], ["C", "O", "D"]], par:[], ra:[] };
      let cs = [["B", "D"], ["D", "A"], ["A", "C"], ["C", "B"]];
      if(q.e){ pts.E = at(O, h + 90, 2.7); fig.lines.push(["O", "E"]); fig.ra.push(["O", "B", "E"]); cs = g < 90 ? [["B", "D"], ["D", "E"], ["D", "A"], ["A", "C"], ["C", "B"]] : [["E", "D"], ["D", "A"], ["B", "D"], ["A", "C"], ["C", "B"]]; }
      return Object.assign(fig, { cand:cs.map(([a, b]) => cand(fig, a, "O", b)) });
    }
    if(q.fig === "par"){
      const G0 = transGeo(h, h, h + q.g), pts = transPts(G0);
      const fig = { pts, lines:[["A", "P", "B"], ["C", "Q", "D"], ["E", "P", "Q", "F"]], par:[["A", "B"], ["C", "D"]], ra:[] };
      const cs = [["A", "P", "E"], ["E", "P", "B"], ["B", "P", "Q"], ["Q", "P", "A"], ["C", "Q", "P"], ["P", "Q", "D"], ["D", "Q", "F"], ["F", "Q", "C"]].map(([a, v, b]) => cand(fig, a, v, b));
      return Object.assign(fig, { cand:cs });
    }
    /* a triangle with one side extended */
    const L = 4, A = [0, 0], b = q.b, c = q.c, t = L * sinD(c) / sinD(b + c), pts = { B:[0, 0], C:[L, 0], A:[t * cosD(b), t * sinD(b)], D:[L + 2.3, 0] };
    const fig = { pts, lines:[["A", "B"], ["A", "C"], ["B", "C", "D"]], par:[], ra:[] };
    return Object.assign(fig, { cand:[["A", "B", "C"], ["B", "C", "A"], ["A", "C", "D"], ["B", "A", "C"]].map(([a, v, d]) => cand(fig, a, v, d)) });
  }

  /* ---------------- tab 2: angles at a point ---------------- */
  const TOTAL = { right:90, line:180, turn:360 };
  const TNAME = { right:"a right angle", line:"a straight line", turn:"a full turn" };
  const TPL = { right:"right", line:"line", turn:"point" };
  /* split a total into n whole parts, each at least lo and at most hi, the parts in q.x equal */
  function split(total, n, lo, hi, eq){
    for(let i = 0; i < 400; i++){
      const p = []; let r = total;
      if(eq){ const x = rnd(lo, Math.floor((total - lo * (n - 2)) / 2)); p.push(x, x); r -= 2 * x; }
      while(p.length < n - 1){ const v = rnd(lo, Math.max(lo, Math.min(hi, r - lo * (n - 1 - p.length)))); p.push(v); r -= v; }
      p.push(r);
      if(p.every(v => v >= lo && v <= hi) && new Set(p).size >= (eq ? n - 1 : n)) return p;
    }
    return null;
  }

  /* ---------------- tabs 4 and 5: a line across two lines ----------------
     AB has heading hA, CD has heading hC, the transversal EF has heading T; it crosses AB at P (above) and CD at Q (below).
     At each crossing the four angles are named by where they sit: U or L (above or below the line), L or R (left or right
     of the transversal). */
  const TD = 3.6;
  function transGeo(hA, hC, T, o){ o = o || {}; return { hA, hC, T, P:at([0, 0], T, TD / 2), Q:at([0, 0], T, -TD / 2), L:o.L || 5.6, X:o.X || 1.9 }; }
  function transPts(g){ return { A:at(g.P, g.hA + 180, g.L), B:at(g.P, g.hA, g.L), C:at(g.Q, g.hC + 180, g.L), D:at(g.Q, g.hC, g.L), E:at(g.P, g.T, g.X), F:at(g.Q, g.T, -g.X), P:g.P, Q:g.Q }; }
  function secOf(s, h, T){ const a = T - h; return s === "UR" ? [h, a] : s === "UL" ? [T, 180 - a] : s === "LL" ? [h + 180, a] : [T + 180, 180 - a]; }
  /* [the one at P, the one at Q] */
  const PAIRS = { corr:[["UR", "UR"], ["UL", "UL"], ["LL", "LL"], ["LR", "LR"]], alt:[["LL", "UR"], ["LR", "UL"]], coint:[["LL", "UL"], ["LR", "UR"]] };
  const PNM = { corr:"corresponding", alt:"alternate", coint:"co-interior" };
  const PORD = ["corr", "alt", "coint"];
  const steep = s => s === "UR" || s === "LL";
  /* the angle at s, given the heading of its line and the transversal */
  const sizeAt = (s, h, T) => steep(s) ? T - h : 180 - (T - h);

  /* =====================================================================
     REASON IT OUT: the figures. Each maker returns
       fig = { pts:{A:[x,y]}, lab:[names shown], lines:[[names in order]], par:[[a,b,marks]], tick, ra:[[v,a,b]], aux:[{ l:[a,b], from:i }],
               ang:{ key:{ v, a, b, val, show:"given"|"x"|"find", name, r } } }
       chain = [{ k, name, expr, val, r, p, uses:[keys], pre }]
       ask = the question in words; find = the unknowns' names; eqn = the equation and how it is solved
     ===================================================================== */
  const FAMS = { point:["perp", "three", "bis"], par:["two", "fan", "bend", "out", "mid", "pgram", "trap"], eqn:["eqv", "eql", "eqa", "eqc"] };
  const FAM_NAME = { perp:"Lines at right angles", three:"Three lines at a point", bis:"Two equal angles", two:"Parallel lines", fan:"Two transversals", bend:"A bend between parallel lines",
    out:"A bend between parallel lines", mid:"Three parallel lines", pgram:"A parallelogram", trap:"A trapezium", eqv:"With an equation", eql:"With an equation", eqa:"With an equation", eqc:"With an equation" };
  /* turn a figure (and flip it left to right first) so the same question doesn't always look the same */
  function pose(fig, q){
    const f = p => rotP(q.m ? [-p[0], p[1]] : p, q.rot || 0);
    Object.keys(fig.pts).forEach(n => { fig.pts[n] = f(fig.pts[n]); });
    return fig;
  }
  function figPerp(q){
    const a = q.a, O = [0, 0], pts = { O, A:at(O, 180, 4), B:at(O, 0, 4), D:at(O, a, 3.6), C:at(O, a + 180, 3.6), E:at(O, 90, 3) };
    const ang = { g:{ v:"O", a:"A", b:"C", val:a, show:"given" }, m:{ v:"O", a:"B", b:"D", val:a, show:"find", name:"∠BOD" }, x:{ v:"O", a:"D", b:"E", val:90 - a, show:"x", name:"x" } };
    const chain = [ { k:"m", name:"∠BOD", expr:"", val:a, r:"vert", uses:["g"] }, { k:"x", name:"x", expr:`90° − ${a}°`, val:90 - a, r:"right", uses:["m"], avoid:["line"] } ];
    return { fig:{ pts, lab:["A", "B", "C", "D", "E", "O"], lines:[["A", "O", "B"], ["C", "O", "D"], ["O", "E"]], par:[], tick:[], ra:[["O", "B", "E"]], ang }, chain, ask:"Find x.", words:"AB and CD are straight lines that cross at O, and OE ⊥ AB.", find:["x"] };
  }
  function figThree(q){
    const a = q.a, b = q.b, O = [0, 0], L = 3.7;
    const pts = { O, A:at(O, 180, L), B:at(O, 0, L), D:at(O, a, L), C:at(O, a + 180, L), F:at(O, a + b, L), E:at(O, a + b + 180, L) }, x = 180 - a - b;
    const ang = { g:{ v:"O", a:"B", b:"D", val:a, show:"given" }, h:{ v:"O", a:"C", b:"E", val:b, show:"given" }, m:{ v:"O", a:"D", b:"F", val:b, show:"find", name:"∠DOF" }, x:{ v:"O", a:"F", b:"A", val:x, show:"x", name:"x" } };
    const chain = [ { k:"m", name:"∠DOF", expr:"", val:b, r:"vert", uses:["h"] }, { k:"x", name:"x", expr:`180° − ${a}° − ${b}°`, val:x, r:"line", uses:["g", "m"] } ];
    return { fig:{ pts, lab:["A", "B", "C", "D", "E", "F"], lines:[["A", "O", "B"], ["C", "O", "D"], ["E", "O", "F"]], par:[], tick:[], ra:[], ang }, chain, ask:"Find x.", words:"AB, CD and EF are straight lines that cross at O.", find:["x"] };
  }
  function figBis(q){
    const x = q.x, c = 180 - 2 * x, O = [0, 0], L = 3.7;
    const pts = { O, A:at(O, 180, L), B:at(O, 0, L), C:at(O, x, L), D:at(O, 2 * x, L), E:at(O, x + 180, L) };
    const ang = { g:{ v:"O", a:"D", b:"A", val:c, show:"given" }, x1:{ v:"O", a:"C", b:"D", val:x, show:"x", name:"x", eq:true }, x:{ v:"O", a:"B", b:"C", val:x, show:"x", name:"x", eq:true }, y:{ v:"O", a:"A", b:"E", val:x, show:"x", name:"y" } };
    const chain = [ { k:"x", also:["x1"], name:"x", expr:`(180° − ${c}°) ÷ 2`, val:x, r:"line", uses:["g"], pre:`x and x and ${c}° make the straight line AB.` }, { k:"y", name:"y", expr:"", val:x, r:"vert", uses:["x"], avoid:["line"] } ];
    return { fig:{ pts, lab:["A", "B", "C", "D", "E", "O"], lines:[["A", "O", "B"], ["E", "O", "C"], ["O", "D"]], par:[], tick:[], ra:[], ang }, chain, ask:"Find x and y.", words:"AB and CE are straight lines that cross at O. The two angles marked x are equal.", find:["x", "y"] };
  }
  /* parallel lines with one transversal, two links: [given at, middle at, reason, x at, reason] (p = at P, q = at Q) */
  const TWO = [ ["pUR", "qUR", "corr", "qUL", "line"], ["pUL", "qUL", "corr", "qUR", "line"], ["pUL", "pLR", "vert", "qUL", "alt"], ["pUR", "pLL", "vert", "qUL", "coint"], ["pUL", "pLR", "vert", "qUR", "coint"],
    ["pLL", "qUR", "alt", "qLR", "line"], ["pLR", "qUL", "alt", "qLL", "line"], ["pUR", "pUL", "line", "qUL", "corr"], ["qLR", "qUL", "vert", "pLR", "alt"], ["qLL", "qUR", "vert", "pLR", "coint"] ];
  const RAYS = { p:{ UR:["B", "E"], UL:["E", "A"], LL:["A", "Q"], LR:["Q", "B"] }, q:{ UR:["D", "P"], UL:["P", "C"], LL:["C", "F"], LR:["F", "D"] } };
  const SUP = { line:1, coint:1 };
  function figTwoP(q){
    const [gs, ms, r1, xs, r2] = TWO[q.i], T = q.T, G0 = transGeo(0, 0, T), pts = transPts(G0), par = "AB ∥ CD";
    const A = s => { const [a, b] = RAYS[s[0]][s.slice(1)], v = s[0].toUpperCase(); return { v, a, b, val:sizeAt(s.slice(1), 0, T) }; };
    const g = A(gs), m = A(ms), x = A(xs), nm = `∠${m.a}${m.v}${m.b}`;
    const ang = { g:Object.assign(g, { show:"given" }), m:Object.assign(m, { show:"find", name:nm }), x:Object.assign(x, { show:"x", name:"x" }) };
    const chain = [ { k:"m", name:nm, expr:SUP[r1] ? `180° − ${g.val}°` : "", val:m.val, r:r1, p:{ par }, uses:["g"] }, { k:"x", name:"x", expr:SUP[r2] ? `180° − ${m.val}°` : "", val:x.val, r:r2, p:{ par }, uses:["m"], avoid:gs[0] !== xs[0] && gs.slice(1) === xs.slice(1) ? ["corr"] : [] } ];
    return { fig:{ pts, lab:["A", "B", "C", "D", "E", "F", "P", "Q"], lines:[["A", "P", "B"], ["C", "Q", "D"], ["E", "P", "Q", "F"]], par:[["A", "B", 1], ["C", "D", 1]], tick:[], ra:[], ang }, chain, ask:"Find x.", words:"AB ∥ CD, and EF crosses them at P and Q.", find:["x"] };
  }
  function figFan(q){
    const f = q.f, g = q.g, h = 3, x = 180 - f - g, F = [-h / Math.tan(f * D2R), 0], G = [h / Math.tan(g * D2R), 0], E = [0, h];
    const x0 = Math.min(F[0], -1) - 1.7, x1 = Math.max(G[0], 1) + 1.7, par = "AB ∥ CD";
    const pts = { A:[x0, h], B:[x1, h], C:[x0, 0], D:[x1, 0], E, F, G };
    const ang = { f:{ v:"F", a:"G", b:"E", val:f, show:"given" }, g:{ v:"G", a:"E", b:"F", val:g, show:"given" }, m:{ v:"E", a:"A", b:"F", val:f, show:"find", name:"∠AEF" }, n:{ v:"E", a:"G", b:"B", val:g, show:"find", name:"∠BEG" }, x:{ v:"E", a:"F", b:"G", val:x, show:"x", name:"x" } };
    const chain = [ { k:"m", name:"∠AEF", expr:"", val:f, r:"alt", p:{ par }, uses:["f"] }, { k:"n", name:"∠BEG", expr:"", val:g, r:"alt", p:{ par }, uses:["g"] }, { k:"x", name:"x", expr:`180° − ${f}° − ${g}°`, val:x, r:"line", uses:["m", "n"] } ];
    return { fig:{ pts, lab:Object.keys(pts), lines:[["A", "E", "B"], ["C", "F", "G", "D"], ["E", "F"], ["E", "G"]], par:[["A", "B", 1], ["C", "D", 1]], tick:[], ra:[], ang }, chain, ask:"Find x.", words:"AB ∥ CD.", find:["x"] };
  }
  /* a bend: x = a + b (the point E is between the lines, on the side the lines run to), or 360° − a − b */
  function figBend(q){
    const a = q.a, b = q.b, out = q.fam === "out", mid0 = q.fam === "mid", h = 1.9, E = [0, 0];
    /* B and D sit up and down from E; the parallel lines run to the right from B and D (bend) */
    const sg = out ? 1 : -1, B = [sg * h / Math.tan((out ? 180 - a : a) * D2R), h], D = [sg * h / Math.tan((out ? 180 - b : b) * D2R), -h];
    const R0 = Math.max(B[0], D[0], 0) + 3.4, x = out ? 360 - a - b : a + b;
    const pts = { A:[R0, h], B, C:[R0, -h], D, E };
    const lines = [["B", "A"], ["D", "C"], ["B", "E"], ["E", "D"]], par = [["B", "A", 1], ["D", "C", 1]], aux = [];
    if(out) pts.F = [R0, 0]; else pts.F = [Math.min(B[0], D[0], 0) - 2.2, 0];
    if(mid0){ lines.push(["E", "F"]); par.push(["E", "F", 1]); } else aux.push({ l:["E", "F"], from:0 });
    const ang = { a:{ v:"B", a:"A", b:"E", val:a, show:"given" }, b:{ v:"D", a:"C", b:"E", val:b, show:"given" }, x:{ v:"E", a:"B", b:"D", val:x, show:"x", name:"x", r:1.9, lift:true },
      m:{ v:"E", a:"B", b:"F", val:out ? 180 - a : a, show:"find", name:"∠BEF", r:.85 }, n:{ v:"E", a:"D", b:"F", val:out ? 180 - b : b, show:"find", name:"∠DEF", r:.85 } };
    const pre = mid0 ? null : "Draw EF through E, parallel to AB and CD.";
    const chain = [ { k:"m", name:"∠BEF", expr:out ? `180° − ${a}°` : "", val:ang.m.val, r:out ? "coint" : "alt", p:{ par:"AB ∥ EF" }, uses:["a"], pre }, { k:"n", name:"∠DEF", expr:out ? `180° − ${b}°` : "", val:ang.n.val, r:out ? "coint" : "alt", p:{ par:"CD ∥ EF" }, uses:["b"] },
      { k:"x", name:"x", expr:`${ang.m.val}° + ${ang.n.val}°`, val:x, r:"adj", uses:["m", "n"] } ];
    return { fig:{ pts, lab:mid0 ? ["A", "B", "C", "D", "E", "F"] : ["A", "B", "C", "D", "E"], lines, par, tick:[], ra:[], ang, aux }, chain, ask:"Find x.", words:mid0 ? "AB ∥ CD ∥ EF." : "AB ∥ CD.", find:["x"] };
  }
  function figPgram(q){
    const a = q.a, w = 5.4, s = 3.3, A = [0, 0], B = [w, 0], D = at(A, a, s), C = add2(B, D);
    const pts = { A, B, C, D };
    const ang = { g:{ v:"A", a:"B", b:"D", val:a, show:"given" }, y:{ v:"B", a:"C", b:"A", val:180 - a, show:"x", name:"y" }, x:{ v:"C", a:"D", b:"B", val:a, show:"x", name:"x" } };
    const chain = [ { k:"y", name:"y", expr:`180° − ${a}°`, val:180 - a, r:"coint", p:{ par:"AD ∥ BC" }, uses:["g"] }, { k:"x", name:"x", expr:`180° − ${180 - a}°`, val:a, r:"coint", p:{ par:"AB ∥ DC" }, uses:["y"] } ];
    return { fig:{ pts, lab:["A", "B", "C", "D"], lines:[["A", "B"], ["B", "C"], ["D", "C"], ["A", "D"]], par:[["A", "B", 1], ["D", "C", 1], ["A", "D", 2], ["B", "C", 2]], tick:[], ra:[], ang, fill:[["A", "B", "C", "D"]] }, chain, ask:"Find y, then x.", words:"ABCD is a parallelogram: AB ∥ DC and AD ∥ BC.", find:["y", "x"] };
  }
  function figTrap(q){
    const e = q.e, c = 180 - e, b = e, h = 2.9, L = 4.4;
    /* AB (bottom) ∥ DC (top); BC is extended past C to E */
    const B = [L, 0], C = at(B, 180 - b, h / sinD(b)), A = [-.6, 0], D = [C[0] - 3.1, h], E = at(C, 180 - b, 1.7);
    const pts = { A, B, C, D, E };
    const ang = { g:{ v:"C", a:"E", b:"D", val:e, show:"given" }, m:{ v:"C", a:"D", b:"B", val:c, show:"find", name:"∠BCD" }, x:{ v:"B", a:"C", b:"A", val:b, show:"x", name:"x" } };
    const chain = [ { k:"m", name:"∠BCD", expr:`180° − ${e}°`, val:c, r:"line", uses:["g"] }, { k:"x", name:"x", expr:`180° − ${c}°`, val:b, r:"coint", p:{ par:"AB ∥ DC" }, uses:["m"], avoid:["corr"] } ];
    return { fig:{ pts, lab:["A", "B", "C", "D", "E"], lines:[["A", "B"], ["B", "C", "E"], ["D", "C"], ["A", "D"]], par:[["A", "B", 1], ["D", "C", 1]], tick:[], ra:[], ang, fill:[["A", "B", "C", "D"]] }, chain, ask:"Find x.", words:"ABCD is a trapezium with AB ∥ DC, and BC is extended to E.", find:["x"] };
  }
  /* ---- with an equation: the angles are c x + d (degrees); solving takes one or two steps ---- */
  const lin = (c, d) => (c === 1 ? "x" : `${c}x`) + (d > 0 ? ` + ${d}` : d < 0 ? ` − ${-d}` : "");
  const linA = (c, d) => d ? `(${lin(c, d)})°` : `${lin(c, d)}°`;
  /* c x + d with the value of x put in */
  const sub1 = (c, d, x) => (c === 1 ? String(x) : `${c} × ${x}`) + (d > 0 ? ` + ${d}` : d < 0 ? ` − ${-d}` : "");
  function solveLin(c, d, rhs){
    const L = []; let r = rhs;
    if(d){ r = rhs - d; L.push({ t:d > 0 ? `take ${d} from both sides` : `add ${-d} to both sides`, h:`${lin(c, 0)} = ${r}` }); }
    if(c !== 1) L.push({ t:`divide both sides by ${c}`, h:`x = ${r / c}` });
    return L;
  }
  function figEqn(q){
    const { fam, c, d, x } = q, v1 = c * x + d, T0 = q.T;
    let fig, words, r, p = {}, eq, steps, chk, ang;
    if(fam === "eqv"){
      const O = [0, 0], g = v1, pts = { O, A:at(O, 180, 4), B:at(O, 0, 4), D:at(O, g, 3.6), C:at(O, g + 180, 3.6) };
      ang = { g:{ v:"O", a:"B", b:"D", val:g, show:"given" }, e:{ v:"O", a:"A", b:"C", val:g, show:"x", name:linA(c, d) } };
      fig = { pts, lab:["A", "B", "C", "D"], lines:[["A", "O", "B"], ["C", "O", "D"]], par:[] }; words = "AB and CD are straight lines that cross at O."; r = "vert";
      eq = `${lin(c, d)} = ${g}`; steps = solveLin(c, d, g); chk = `${sub1(c, d, x)} = ${g}`;
    } else if(fam === "eql"){
      const O = [0, 0], g = 180 - v1, two = q.c2 != null, pts = { O, A:at(O, 180, 4), B:at(O, 0, 4), C:at(O, v1, 3.6) };
      ang = { e:{ v:"O", a:"B", b:"C", val:v1, show:"x", name:linA(c, d) }, g:two ? { v:"O", a:"C", b:"A", val:g, show:"x", name:linA(q.c2, 0) } : { v:"O", a:"C", b:"A", val:g, show:"given" } };
      fig = { pts, lab:["A", "B", "C", "O"], lines:[["A", "O", "B"], ["O", "C"]], par:[] }; words = "AB is a straight line."; r = "line";
      if(two){ eq = `${lin(c, 0)} + ${lin(q.c2, 0)} = 180`; steps = [{ t:"collect like terms", h:`${c + q.c2}x = 180` }, { t:`divide both sides by ${c + q.c2}`, h:`x = ${x}` }]; chk = `${sub1(c, 0, x)} + ${sub1(q.c2, 0, x)} = 180`; }
      else { eq = `${lin(c, d)} + ${g} = 180`; steps = [{ t:`take ${g} from both sides`, h:`${lin(c, d)} = ${v1}` }].concat(solveLin(c, d, v1)); chk = `${sub1(c, d, x)} + ${g} = 180`; }
    } else {
      const two = q.c2 != null, G0 = transGeo(0, 0, T0), pts = transPts(G0), pr = PAIRS[q.pair][q.v], par = "AB ∥ CD", A = (side, s) => { const [a, b] = RAYS[side][s]; return { v:side.toUpperCase(), a, b, val:sizeAt(s, 0, T0) }; };
      const e = A("q", pr[1]), g = A("p", pr[0]);
      ang = { g:Object.assign(g, two ? { show:"x", name:linA(q.c2, 0) } : { show:"given" }), e:Object.assign(e, { show:"x", name:linA(c, d) }) };
      fig = { pts, lab:["A", "B", "C", "D", "E", "F", "P", "Q"], lines:[["A", "P", "B"], ["C", "Q", "D"], ["E", "P", "Q", "F"]], par:[["A", "B", 1], ["C", "D", 1]] }; words = "AB ∥ CD."; r = q.pair; p = { par };
      if(q.pair !== "coint"){ eq = `${lin(c, d)} = ${g.val}`; steps = solveLin(c, d, g.val); chk = `${sub1(c, d, x)} = ${g.val}`; }
      else if(two){ eq = `${lin(c, 0)} + ${lin(q.c2, 0)} = 180`; steps = [{ t:"collect like terms", h:`${c + q.c2}x = 180` }, { t:`divide both sides by ${c + q.c2}`, h:`x = ${x}` }]; chk = `${sub1(c, 0, x)} + ${sub1(q.c2, 0, x)} = 180`; }
      else { eq = `${lin(c, d)} + ${g.val} = 180`; steps = [{ t:`take ${g.val} from both sides`, h:`${lin(c, d)} = ${v1}` }].concat(solveLin(c, d, v1)); chk = `${sub1(c, d, x)} + ${g.val} = 180`; }
    }
    Object.assign(fig, { tick:[], ra:[], ang });
    return { fig, chain:[{ k:"e", name:"x", expr:"", val:x, r, p, uses:["g"] }], ask:"Find the value of x.", words, find:["x"], eqn:{ eq, steps, chk, x } };
  }
  const FIG = { perp:figPerp, three:figThree, bis:figBis, two:figTwoP, fan:figFan, bend:figBend, out:figBend, mid:figBend, pgram:figPgram, trap:figTrap, eqv:figEqn, eql:figEqn, eqa:figEqn, eqc:figEqn };
  /* a fresh question for a family */
  function makeFam(fam){
    const base = { tab:6, fam, m:Math.random() < .5, rot:pick([0, 0, 0, rnd(-12, 12)]) };
    if(fam === "perp") return Object.assign(base, { a:rnd(24, 66) });
    if(fam === "three"){ let a, b; do { a = rnd(28, 85); b = rnd(28, 85); } while(180 - a - b < 28 || 180 - a - b > 95 || a === b); return Object.assign(base, { a, b }); }
    if(fam === "bis") return Object.assign(base, { x:rnd(28, 68) });
    if(fam === "two"){ let T; do { T = rnd(48, 132); } while(Math.abs(T - 90) < 8); return Object.assign(base, { i:rnd(0, TWO.length - 1), T, m:false }); }
    if(fam === "fan"){ let f, g; do { f = rnd(38, 80); g = rnd(38, 80); } while(180 - f - g < 38 || f === g); return Object.assign(base, { f, g }); }
    if(fam === "bend" || fam === "mid"){ let a, b; do { a = rnd(28, 72); b = rnd(28, 72); } while(a === b || a + b === 90); return Object.assign(base, { a, b }); }
    if(fam === "out"){ let a, b; do { a = rnd(105, 150); b = rnd(105, 150); } while(a === b); return Object.assign(base, { a, b }); }
    if(fam === "pgram"){ let a; do { a = rnd(52, 128); } while(Math.abs(a - 90) < 10); return Object.assign(base, { a }); }
    if(fam === "trap") return Object.assign(base, { e:rnd(48, 78) });
    for(let i = 0; i < 600; i++){
      const x = rnd(8, 45), c = rnd(2, 6), d = Math.random() < .3 ? 0 : pick([-1, 1]) * rnd(2, 40), v = c * x + d;
      if(fam === "eql" || fam === "eqc"){
        const pair = "coint", vv = rnd(0, 1);
        if(Math.random() < .45){ const s = pick([4, 5, 6, 9, 10, 12]), c1 = rnd(1, s - 1), X = 180 / s, V = c1 * X; if(V < 42 || V > 138 || c1 === s - c1) continue; return Object.assign(base, { c:c1, d:0, c2:s - c1, x:X, pair, v:vv, T:steep(PAIRS.coint[vv][1]) ? V : 180 - V }, fam === "eqc" ? { m:false } : {}); }
        if(!d ? false : true) continue;
        if(v < 42 || v > 138 || v === 90) continue;
        return Object.assign(base, { c, d:0, x, pair, v:vv, T:steep(PAIRS.coint[vv][1]) ? v : 180 - v }, fam === "eqc" ? { m:false } : {});
      }
      if(v < 42 || v > 138 || v === 90) continue;
      if(fam === "eqv") return Object.assign(base, { c, d, x });
      const pair = pick(["alt", "corr"]), vv = rnd(0, PAIRS[pair].length - 1);
      return Object.assign(base, { c, d, x, pair, v:vv, T:steep(PAIRS[pair][vv][1]) ? v : 180 - v, m:false });
    }
    return null;
  }

  /* ---------------- questions ---------------- */
  function make1(k){
    const fig = pick(["rays", "cross", "cross", "par", "par", "tri"]), q = { tab:1, kind:k, fig };
    if(fig === "rays"){ q.gaps = [rnd(28, 62), rnd(28, 62), rnd(28, 62)]; q.h = rnd(-10, 40); }
    if(fig === "cross"){ do { q.g = rnd(38, 142); } while(Math.abs(q.g - 90) < 22); q.h = rnd(-14, 14); q.e = Math.random() < .5; }
    if(fig === "par"){ do { q.g = rnd(50, 130); } while(Math.abs(q.g - 90) < 8); q.h = rnd(-8, 8); }
    if(fig === "tri"){ do { q.b = rnd(42, 78); q.c = rnd(42, 78); } while(180 - q.b - q.c < 38); }
    const F = fig1(q), n = F.cand.length;
    q.t = rnd(0, n - 1); q.rev = Math.random() < .5;
    /* four angles to choose from, the right one among them; numbered in a mixed order */
    const big = F.cand.map((c, i) => F.cand.some((d, j) => j !== i && d.v === c.v && ang360(d.a0 - c.a0) < c.t - .5 && ang360(d.a0 - c.a0) + d.t <= c.t + .5)), pool = shuffle([...Array(n).keys()].filter(i => i !== q.t));
    /* at most one angle that is made of two smaller ones, so the picture stays easy to read */
    const out = [q.t]; pool.forEach(i => { if(out.length < 4 && !(big[i] && out.some(j => big[j]))) out.push(i); });
    q.show = shuffle(out);
    return q;
  }
  function make2(k){
    const kind = k === "mix" ? pick(["right", "line", "line", "turn", "turn"]) : k;
    if(kind === "right"){ const n = pick([2, 2, 3]), parts = split(90, n, n === 2 ? 14 : 18, 76); return parts && { tab:2, kind, parts, x:[rnd(0, n - 1)], rot:pick([0, 0, 25, 90, -20]) }; }
    if(kind === "line"){ const n = pick([2, 2, 3, 3]), eq = n === 3 && Math.random() < .35, p = split(180, n, 22, 150, eq); if(!p) return null; const parts = eq ? shuffle(p) : p; return { tab:2, kind, parts, x:eq ? parts.map((v, i) => [v, i]).filter(a => a[0] === p[0]).map(a => a[1]) : [rnd(0, n - 1)], rot:pick([0, 0, 0, 18, -16, 90]) }; }
    const n = pick([2, 3, 3, 4]), eq = n > 2 && Math.random() < .3, p = split(360, n, n === 2 ? 35 : 40, n === 2 ? 325 : 170, eq); if(!p) return null;
    const parts = eq ? shuffle(p) : p; if(n === 2 && Math.abs(parts[0] - 180) < 12) return null;
    return { tab:2, kind, parts, x:eq ? parts.map((v, i) => [v, i]).filter(a => a[0] === p[0]).map(a => a[1]) : [rnd(0, n - 1)], rot:rnd(0, 11) * 30 + rnd(-8, 8) };
  }
  function make3(k){
    const kind = k === "mix" ? pick(["cross", "cross", "cross", "bent"]) : k; let g; do { g = rnd(32, 148); } while(Math.abs(g - 90) < 8);
    const h = rnd(-14, 14);
    if(kind === "cross") return { tab:3, kind, g, h, i:rnd(0, 3) };
    let d; do { d = pick([-1, 1]) * rnd(12, 26); } while(g + d < 24 || g + d > 150 || g + d === 90);
    return { tab:3, kind, g, h, d };
  }
  function goodT(){ let a; do { a = rnd(42, 138); } while(Math.abs(a - 90) < 6); return a; }
  function make4(k, no){
    const pair = k === "mix" ? pick(PORD) : k, noPar = no && Math.random() < .2, h = rnd(-10, 10);
    return { tab:4, pair, v:rnd(0, PAIRS[pair].length - 1), sw:Math.random() < .5, g:goodT(), h, tl:noPar ? pick([-1, 1]) * rnd(3, 7) : 0, no:noPar };
  }
  function make5(){
    const pair = pick(PORD), v = rnd(0, PAIRS[pair].length - 1), a = goodT(), yes = Math.random() < .45, base = pair === "coint" ? 180 - a : a;
    return { tab:5, pair, v, a, b:yes ? base : base + pick([-1, 1]) * rnd(4, 11), h:rnd(-8, 8) };
  }
  function makeQ(tab, set){
    if(tab === 1) return make1(set.t1k === "mix" ? pick(["find", "name"]) : set.t1k);
    if(tab === 2) return make2(set.t2k);
    if(tab === 3) return make3(set.t3k);
    if(tab === 4) return make4(set.t4k, set.t4no);
    if(tab === 5) return make5();
    const fams = set.t6fam === "point" ? FAMS.point : set.t6fam === "par" ? FAMS.par : set.t6fam === "eqn" ? FAMS.eqn : FAMS.point.concat(FAMS.par);
    return makeFam(pick(fams));
  }
  const DEFQ = {
    1:() => { const q = { tab:1, kind:"find", fig:"cross", g:58, h:6, e:false, t:0, rev:false, show:[2, 0, 3, 1] }; return q; },
    2:() => ({ tab:2, kind:"line", parts:[35, 70, 75], x:[1], rot:0 }),
    3:() => ({ tab:3, kind:"cross", g:48, h:-8, i:2 }),
    4:() => ({ tab:4, pair:"alt", v:0, sw:false, g:65, h:0, tl:0 }),
    5:() => ({ tab:5, pair:"corr", v:0, a:64, b:71, h:0 }),
    6:() => ({ tab:6, fam:"two", i:0, T:68, m:false, rot:0 })
  };
  const qSig = q => !q ? "" : JSON.stringify([q.tab, q.kind, q.fig, q.t, q.g, q.parts, q.x, q.pair, q.v, q.a, q.b, q.fam, q.f, q.e, q.i, q.T, q.c, q.d]);
  function okQ(q){
    if(!q) return { ok:false, msg:"No question." };
    if(q.tab === 2){
      if(sum(q.parts) !== TOTAL[q.kind]) return { ok:false, msg:"Those angles don't add to the total." };
      if(q.parts.some(p => p < 5)) return { ok:false, msg:"Each angle must be at least 5°." };
    }
    if(q.tab === 3 && !(q.g >= 10 && q.g <= 170)) return { ok:false, msg:"Use an angle from 10° to 170°." };
    if(q.tab === 4 && !(q.g >= 30 && q.g <= 150)) return { ok:false, msg:"Use an angle from 30° to 150°." };
    if(q.tab === 5 && (!(q.a >= 30 && q.a <= 150) || !(q.b >= 20 && q.b <= 160))) return { ok:false, msg:"Use angles from 30° to 150°." };
    if(q.tab === 6 && !FIG[q.fam]) return { ok:false, msg:"No figure." };
    return { ok:true };
  }
  /* the numbers a question works with */
  function derive(q){
    const R = { tab:q.tab, kind:q.kind };
    if(q.tab === 1){
      const fig = fig1(q), T = fig.cand[q.t], nm = q.rev ? T.b + T.v + T.a : T.a + T.v + T.b, other = nm[2] + nm[1] + nm[0];
      const atV = raysAt(fig, T.v), nAng = atV.length <= 2 ? 1 : (() => { let c = 0; for(let i = 0; i < atV.length; i++) for(let j = i + 1; j < atV.length; j++) if(Math.abs(angN(atV[j] - atV[i])) < 179.9) c++; return c; })();
      Object.assign(R, { fig, T, nm, other, atV, one:nAng === 1, nAng, num:q.show.indexOf(q.t) + 1 });
      /* names to choose from: the right one, the corner first, the corner last, and another angle in the figure */
      const oth = fig.cand.filter((c, i) => i !== q.t), alt = oth.filter(c => c.v === T.v).concat(oth.filter(c => c.v !== T.v)).map(nameOf), os = [nm];
      [nm[1] + nm[0] + nm[2], nm[0] + nm[2] + nm[1]].concat(alt).forEach(s => { if(os.length < 4 && !os.some(o => sameAngle(fig, o, s))) os.push(s); });
      const seed = (q.t * 3 + (q.g || q.b || q.gaps[0])) % os.length; R.opts = os.slice(seed).concat(os.slice(0, seed));
      return R;
    }
    if(q.tab === 2){
      const n = q.parts.length, heads = [q.rot]; q.parts.forEach(p => heads.push(heads[heads.length - 1] + p));
      const val = q.parts[q.x[0]], known = q.parts.filter((p, i) => !q.x.includes(i));
      Object.assign(R, { n, heads, total:TOTAL[q.kind], parts:q.parts.slice(), x:q.x.slice(), val, known, ks:sum(known), two:q.x.length === 2, r:TPL[q.kind], L:"ABCDE".slice(0, q.kind === "turn" ? n : n + 1).split("") });
      return R;
    }
    if(q.tab === 3){
      if(q.kind === "bent"){ const x = q.g + q.d, w = 180 - x; return Object.assign(R, { g:q.g, h:q.h, d:q.d, x, w }); }
      /* four sectors anticlockwise from B: BOD, DOA, AOC, COB. The given one is q.i; x opposite, y and z beside it */
      const g = q.g, sz = [g, 180 - g, g, 180 - g], i = q.i, val = sz[i];
      return Object.assign(R, { h:q.h, g, i, val, sup:180 - val, key:["given", "y", "x", "z"], idx:{ given:i, y:(i + 1) % 4, x:(i + 2) % 4, z:(i + 3) % 4 } });
    }
    if(q.tab === 4){
      const [sp, sq] = PAIRS[q.pair][q.v], top = !q.sw, sg = top ? sp : sq, sx = top ? sq : sp;
      /* the given angle fixes the transversal; the line with x may be tilted (no parallel marks) */
      const hA = q.h + (top ? 0 : q.tl), hC = q.h + (top ? q.tl : 0), hg = top ? hA : hC, T = hg + (steep(sg) ? q.g : 180 - q.g);
      const val = q.pair === "coint" ? 180 - q.g : q.g;
      return Object.assign(R, { pair:q.pair, sp, sq, sg, sx, top, hA, hC, T, g:q.g, val, no:!!q.no, r:q.pair });
    }
    if(q.tab === 5){
      const [sp, sq] = PAIRS[q.pair][q.v], hA = q.h, T = hA + (steep(sp) ? q.a : 180 - q.a), hC = T - (steep(sq) ? q.b : 180 - q.b), need = q.pair === "coint" ? 180 - q.a : q.a;
      const yes = q.b === need, X = yes ? null : meet(at([0, 0], T, TD / 2), hA, at([0, 0], T, -TD / 2), hC);
      return Object.assign(R, { pair:q.pair, sp, sq, sg:sp, sx:sq, top:true, hA, hC, T, a:q.a, b:q.b, need, yes, X, r:q.pair, sum:q.a + q.b, gap:X ? dist(X, at([0, 0], T, TD / 2)) / TD : null });
    }
    const f = FIG[q.fam](q); pose(f.fig, q);
    Object.assign(R, f, { fam:q.fam });
    /* the choices for each step's reason, in a fixed order for this question (never one that would also be right: avoid) */
    R.chain.forEach(c => { const no = c.avoid || [], pool = CONF[c.r].concat("line", "point", "adj").filter((r, j, A) => r !== c.r && !no.includes(r) && A.indexOf(r) === j); c.opts = shuffle([c.r].concat(pool.slice(0, 3))); });
    return R;
  }

  /* =====================================================================
     STATE AND SETTINGS
     ===================================================================== */
  const TABS = [1, 2, 3, 4, 5, 6];
  const S = { set:{ tab:1, t1k:"mix", t2k:"mix", t3k:"mix", t4k:"mix", t4no:true, t6fam:"mix", t6why:true, pred:true },
    q:null, R:null, step:0, pr:1, tw:null, vote:null, votes:{}, live:null, drag:null, calc:false, st3:false };
  const save = () => {};
  function setTab(t){ S.set.tab = t; }
  const HIDE = (k, s) => HOOK.hide(k, s);

  /* ---------------- maths as HTML ---------------- */
  const NUM = s => `<span class="num">${s}</span>`;
  const LV = (t, cls) => `<i class="lv${cls ? " " + cls : ""}">${t}</i>`;
  const PT = s => `<span class="pt">${s}</span>`;
  const ANG = s => `<span class="nw">∠${PT(s)}</span>`;
  const DG = v => `${NUM(vs(v))}°`;
  const SENT = t => ({ sent:t });
  const ANSL = h => ({ h, ans:true });
  /* the colours of the given angles by order (blue, orange, purple, brown); the unknown is pink, the answer green */
  const CP = (i, s) => `<span class="cP${i % 4}">${s}</span>`;
  /* a name in the working: x, y (italic, pink) or ∠ABC */
  const NAMEH = nm => /^[a-z]$/.test(nm) ? LV(nm, "cUnk") : nm.startsWith("∠") ? ANG(nm.slice(1)) : nm;
  /* algebra in the working: letters in italics, numbers as they are */
  const ALG = s => String(s).replace(/[a-z]/g, m => LV(m)).replace(/ ([=+−×]) /g, ` $1 `);
  const cap1 = s => s.charAt(0).toUpperCase() + s.slice(1);

  /* =====================================================================
     THE STEPS
     ===================================================================== */
  let ST = [], IDX = {}, WL = [];
  const lastStep = () => ST.length - 1;
  const atS = (k, id) => IDX[id] != null && k >= IDX[id];
  const isS = (k, id) => IDX[id] != null && k === IDX[id];
  const WHY = r => ` <span class="why">(${r})</span>`;
  const PAR = "AB ∥ CD";
  function buildSteps(){
    const q = S.q, R = S.R, st = [], set = S.set;
    const add = (id, t, tip, o) => st.push(Object.assign({ id, t, tip:HIDE("tip:" + id, tip), w:[] }, o || {}));
    add("card", "The question", "");
    [null, steps1, steps2, steps3, steps4, steps5, steps6][q.tab](add, R, set);
    ST = st; IDX = {}; ST.forEach((s, i) => { IDX[s.id] = i; });
    WL = []; ST.forEach((s, i) => (s.w || []).forEach(h => WL.push(Object.assign({ s:i }, typeof h === "string" ? { h } : h))));
  }

  /* ---------------- tab 1: name it ---------------- */
  function steps1(add, R, set){
    const [a, v, b] = R.nm.split(""), fig = R.fig;
    if(set.pred) add("pick", R.kind === "find" ? "Find it" : "Name it", R.kind === "find" ? `Which angle is ∠${R.nm}? Click it, or choose its number.` : "Which name fits the shaded angle? Choose.", { live:true });
    add("corner", "The middle letter is the corner", `In ∠${R.nm} the middle letter is ${v}: the corner is at ${v}.`, { dur:900, dyn:"pick1", w:[`corner: ${PT(v)}`] });
    add("trace", "Trace it", `Put your finger on ${a}, slide along to ${v}, then out to ${b}. The angle is the turn between those two arms.`, { dur:2600, w:[`arms: ${PT(v + a)} and ${PT(v + b)}`] });
    add("back", "Two names, one angle", `Trace it the other way, from ${b} to ${v} to ${a}, and it's the same angle. ∠${R.nm} = ∠${R.other}.`, { dur:2300, w:[ANSL(`${ANG(R.nm)} or ${ANG(R.other)}`)] });
    if(R.one) add("one", "Would one letter do?", `There is only one angle at ${v}, so ∠${v} says which angle we mean.`, { dur:900, w:[SENT(`one angle at ${v}: ∠${v} is enough`)] });
    else add("one", "Would one letter do?", `More than one angle has its corner at ${v}, so ∠${v} doesn't say which angle we mean. Use three letters.`, { dur:1100, w:[SENT(`more than one angle at ${v}: use three letters`)] });
    if(fig.par.length) add("marks", "Read the marks", "Matching arrowheads on two lines mean the lines are parallel. We write AB ∥ CD.", { dur:900, w:["AB ∥ CD"] });
    if(fig.ra.length) add("marks", "Read the marks", "The small square marks a right angle, so OE is perpendicular to AB. We write OE ⊥ AB.", { dur:900, w:["OE ⊥ AB"] });
  }

  /* ---------------- tab 2: angles at a point ---------------- */
  const parLab = (R, i) => R.x.includes(i) ? "x" : R.parts[i] + "°";
  function steps2(add, R, set){
    const k = R.kind, T = R.total, r = RS[R.r], nm = TNAME[k], L = R.L;
    if(set.pred) add("pred", "What do they make?", "Put together, what do these angles make? Choose.", { live:true });
    add("turn", "Turn through them all", k === "right" ? `Start at O${L[0]} and turn through each angle to O${L[L.length - 1]}. Together they make a right angle: a quarter of a turn, 90°.`
      : k === "line" ? `Start at O${L[0]} and turn through each angle to O${L[L.length - 1]}. We finish facing the opposite way: ${L[0]}O${L[L.length - 1]} is a straight line, half a turn, 180°.`
      : `Start at O${L[0]} and turn through each angle. We finish where we started: a full turn, 360°.`, { dur:2600, dyn:"pred2", w:[SENT(r.full)] });
    const terms = R.parts.map((p, i) => R.x.includes(i) ? LV("x", "cUnk") : DG(p));
    add("sum", "Write it down", R.two ? `The angles add to ${T}°. There are two x's: 2x + ${R.ks}° = ${T}°.` : `The angles add to ${T}°.${R.known.length > 1 ? ` The ones we know make ${R.known.map(v => v + "°").join(" + ")} = ${R.ks}°.` : ""}`,
      { dur:1000, w:[`${terms.join(" + ")} = ${T}°${WHY(r.w())}`] });
    if(R.two){
      add("two", "Take away what we know", `${T}° − ${R.ks}° = ${T - R.ks}° is left for the two equal angles.`, { dur:1000, w:[`2${LV("x", "cUnk")} = ${T}° − ${DG(R.ks)} = ${DG(T - R.ks)}`] });
      add("x", "Share it equally", `Each one is ${T - R.ks}° ÷ 2 = ${R.val}°.`, { dur:1000, w:[ANSL(`${LV("x")} = ${DG(T - R.ks)} ÷ 2 = ${DG(R.val)}`)] });
    } else add("x", "Find the missing angle", `Take away what we know: ${T}° − ${R.ks}° = ${R.val}°.`, { dur:1100, w:[ANSL(`${LV("x")} = ${T}° − ${DG(R.ks)} = ${DG(R.val)}`)] });
    if(R.n === 2 && k === "right") add("word", "Complementary angles", `Two angles that add to 90° are complementary. ${R.val}° is the complement of ${R.ks}°.`, { dur:700, w:[SENT("complementary: they add to 90°")] });
    if(R.n === 2 && k === "line") add("word", "Supplementary angles", `Two angles that add to 180° are supplementary. ${R.val}° is the supplement of ${R.ks}°.`, { dur:700, w:[SENT("supplementary: they add to 180°")] });
    add("drag", "Your turn: move an arm", `Drag an arm. When one angle grows, the one next to it shrinks by the same amount, so the total is always ${T}°.`, { live:true, dur:600 });
  }

  /* ---------------- tab 3: lines that cross ---------------- */
  function steps3(add, R, set){
    if(R.kind === "bent"){
      if(set.pred) add("pred", "Are they equal?", `Is x equal to ${R.g}° as well? Look carefully at the lines, then choose.`, { live:true });
      add("ext", "Is it a straight line?", `AOB is a straight line. Carry DO on past O and it misses C: DOC bends at O. So these angles are not vertically opposite.`, { dur:1500, dyn:"pred3b", w:[SENT("DOC is not a straight line: not vertically opposite")] });
      add("x", "Use the straight line", `AOB is straight, so x + ${R.w}° = 180°, and x = ${R.x}°. It's not ${R.g}°.`, { dur:1200, w:[`${LV("x", "cUnk")} + ${DG(R.w)} = 180°${WHY("angles on a straight line")}`, ANSL(`${LV("x")} = 180° − ${DG(R.w)} = ${DG(R.x)}`)] });
      add("rule", "Two straight lines", "Vertically opposite angles need two straight lines that cross. Check both lines before you say equal.", { dur:900 });
      return;
    }
    const g = R.val, s = R.sup;
    if(set.pred) add("pred", "Which one is equal?", `Which angle is the same size as ${g}°? Click it, or choose.`, { live:true });
    add("half", "Half a turn", `Give the ${g}° angle half a turn about the point where the lines cross. A straight line turned half a turn lands back on itself, so the angle lands exactly on x.`,
      { dur:2300, dyn:"pred3", w:[ANSL(`${LV("x")} = ${DG(g)}${WHY(RS.vert.w())}`)] });
    add("why", "Why it must be so", `Along one line, ${g}° and y make 180°. Along the other, x and y make 180°. The same y each time, so what's left is the same: x = ${g}°.`,
      { dur:1500, w:[`${DG(g)} + ${LV("y")} = 180° and ${LV("x")} + ${LV("y")} = 180°`] });
    add("y", "The angle beside it", `y and ${g}° are on a straight line: y = 180° − ${g}° = ${s}°.`, { dur:1000, w:[`${LV("y", "cUnk")} = 180° − ${DG(g)} = ${DG(s)}${WHY(RS.line.w())}`] });
    add("z", "The last one", `z is vertically opposite y, so z = ${s}°. One angle told us all four.`, { dur:1000, w:[`${LV("z", "cUnk")} = ${DG(s)}${WHY(RS.vert.w())}`] });
    add("drag", "Your turn: turn a line", "Drag the end of a line. The sizes change, but vertically opposite angles stay equal. Can you make all four the same?", { live:true, dur:600 });
  }

  /* ---------------- tab 4: parallel lines ---------------- */
  const WHERE = {
    corr:s => `They are in the same position at the two crossings: ${s[0] === "U" ? "above" : "below"} the line, on the ${s[1] === "R" ? "right" : "left"} of the transversal. These are corresponding angles.`,
    alt:() => "They are between the two lines, on opposite sides of the transversal. These are alternate angles.",
    coint:() => "They are between the two lines, on the same side of the transversal. These are co-interior angles." };
  const PSAY = { corr:"same position at each crossing", alt:"between the lines, opposite sides", coint:"between the lines, same side" };
  function steps4(add, R, set){
    const p = R.pair, nm = PNM[p], g = R.g, x = R.val;
    if(set.pred) add("pred", "What are they called?", "The line EF crosses the other two: it's a transversal. What do we call this pair of angles? Choose.", { live:true });
    add("where", cap1(nm) + " angles", WHERE[p](R.sg), { dur:1300, dyn:"pred4", w:[SENT(`${cap1(nm)} angles: ${PSAY[p]}`)] });
    if(R.no){
      if(set.pred) add("can", "Can we find x?", "Look for parallel marks before you decide. Choose.", { live:true });
      add("nopar", "No marks, no answer", `Nothing here says that AB and CD are parallel. ${cap1(nm)} angles ${p === "coint" ? "add to 180°" : "are equal"} only when the lines are parallel, so we can't find x.`,
        { dur:900, dyn:"can4", w:[ANSL("AB and CD aren't marked parallel: x can't be found")] });
      add("tilt", "Your turn: tilt the line", `Drag D. The ${g}° angle doesn't change, but x does. Only when AB ∥ CD is x certain to be ${p === "coint" ? `180° − ${g}° = ${180 - g}°` : g + "°"}.`, { live:true, dur:600 });
      return;
    }
    add("par", "The lines are parallel", "The arrowheads say AB ∥ CD. So the transversal crosses both lines in exactly the same way: one crossing is a copy of the other.", { dur:1000, w:[PAR] });
    if(p === "corr") add("move", "Slide it along", `Slide the ${g}° angle along the transversal to the other crossing. It lands exactly on x.`, { dur:2100 });
    if(p === "alt") add("move", "Half a turn", `Turn the ${g}° angle half a turn about M, the point halfway between the crossings. It lands exactly on x.`, { dur:2300 });
    if(p === "coint"){
      add("move", "Slide it along", `Slide the ${g}° angle along the transversal to the other crossing. It lands beside x.`, { dur:2100 });
      add("line", "A straight line", `Side by side, ${g}° and x fill one side of the straight line EF. Together they make 180°.`, { dur:1000 });
    }
    if(p === "coint") add("x", "They add to 180°", `Co-interior angles on parallel lines add to 180°: x = 180° − ${g}° = ${x}°.`, { dur:1000, w:[`${LV("x", "cUnk")} + ${DG(g)} = 180°${WHY(reasonText("coint", { par:PAR }))}`, ANSL(`${LV("x")} = 180° − ${DG(g)} = ${DG(x)}`)] });
    else add("x", "They are equal", `${cap1(nm)} angles on parallel lines are equal: x = ${x}°.`, { dur:1000, w:[ANSL(`${LV("x")} = ${DG(x)}${WHY(reasonText(p, { par:PAR }))}`)] });
    add("tilt", "Your turn: tilt the line", `Drag D to tilt CD, or E to turn the transversal. They are still ${nm} angles, but they ${p === "coint" ? "add to 180°" : "are equal"} only when AB ∥ CD.`, { live:true, dur:600 });
  }

  /* ---------------- tab 5: are they parallel? ---------------- */
  function steps5(add, R, set){
    const p = R.pair, nm = PNM[p], co = p === "coint";
    if(set.pred) add("pred", "Are they parallel?", "Are AB and CD parallel? Use the angles, not your eyes. Choose.", { live:true });
    add("where", "Name the pair", WHERE[p](R.sg), { dur:1200, w:[SENT(`${cap1(nm)} angles: ${PSAY[p]}`)] });
    add("if", "If they were parallel…", co ? `If AB ∥ CD, co-interior angles would add to 180°. ${R.a}° + ${R.b}° = ${R.sum}°.` : `If AB ∥ CD, ${nm} angles would be equal. Here they are ${R.a}° and ${R.b}°.`,
      { dur:900, w:[co ? `${DG(R.a)} + ${DG(R.b)} = ${DG(R.sum)}` : R.yes ? `${DG(R.a)} = ${DG(R.b)}` : `${DG(R.a)} ≠ ${DG(R.b)}`] });
    if(R.yes){
      add("so", "Yes, they are parallel", `${co ? "The co-interior angles add to 180°" : `The ${nm} angles are equal`}, so AB ∥ CD.`, { dur:800, dyn:"pred5", w:[ANSL(`AB ∥ CD${WHY(co ? "co-interior angles add to 180°" : nm + " angles are equal")}`)] });
      add("out", "Go further out", "However far we follow them, the lines stay the same distance apart. They never meet.", { dur:2600 });
    } else {
      add("so", "No, they aren't parallel", `${co ? `They add to ${R.sum}°, not 180°` : `The ${nm} angles aren't equal`}, so AB and CD are not parallel${Math.abs(R.hA - R.hC) <= 5 ? ", even if they look it" : ""}.`, { dur:800, dyn:"pred5", w:[ANSL(`AB and CD are not parallel${WHY(co ? `co-interior angles add to ${R.sum}°` : nm + " angles are not equal")}`)] });
      add("out", "Go further out", `Follow the lines far enough and they meet: about ${Math.round(R.gap)} times as far away as the two crossings are apart.`, { dur:2800 });
    }
    add("tilt", "Your turn: tilt the line", `Drag D. Stop when ${co ? "the angles add to 180°" : "the angles are equal"}: that's when AB ∥ CD.`, { live:true, dur:600 });
  }

  /* ---------------- tab 6: reason it out ---------------- */
  function chainLine(c){
    const nm = NAMEH(c.name), why = WHY(reasonText(c.r, c.p));
    return `${nm} = ${c.expr ? c.expr.replace(/(\d+)°/g, (m, d) => DG(+d)) + " = " : ""}${DG(c.val)}${why}`;
  }
  function steps6(add, R, set){
    const m = R.chain.length;
    add("given", "What we know", `${R.words} Read what's marked on the figure${R.fig.par.length ? ": the parallel lines, the sizes given" : ": the sizes given"}, and what we must find.`, { dur:1000, w:[SENT(R.words)] });
    if(R.eqn){
      const c = R.chain[0], E = R.eqn;
      if(set.t6why) add("r0", "Which reason?", "Which fact connects the two marked angles? Choose a reason.", { live:true, dur:800 });
      add("s0", "Write the equation", `${RS[c.r].full} So ${E.eq}.`, { dur:1300, dyn:"why0", w:[`${ALG(E.eq)}${WHY(reasonText(c.r, c.p))}`] });
      E.steps.forEach((s, i) => add("e" + i, i === E.steps.length - 1 ? "Find x" : "Solve it", `${cap1(s.t)}: ${s.h}.`, { dur:900, w:[i === E.steps.length - 1 ? ANSL(ALG(s.h)) : ALG(s.h)] }));
      add("chain", "Check it", `Put x = ${E.x} back in: ${E.chk}. ✓`, { dur:900, w:[ALG(E.chk) + ` <span class="ok">✓</span>`] });
      return;
    }
    const last = R.chain.filter(c => R.find.includes(c.name));
    R.chain.forEach((c, i) => {
      if(set.t6why) add("r" + i, `Which reason? (${i + 1} of ${m})`, `${c.pre && /^Draw/.test(c.pre) ? c.pre + " " : ""}Next, find ${c.name}. Which fact gives it? Choose a reason.`, { live:true, dur:800 });
      const w = []; if(c.pre) w.push(SENT(c.pre)); w.push(chainLine(c));
      add("s" + i, "Find " + c.name, `${c.pre && !(set.t6why && /^Draw/.test(c.pre)) ? c.pre + " " : ""}${c.name} = ${c.expr ? c.expr + " = " : ""}${c.val}° (${reasonText(c.r, c.p)}).`, { dur:1500, dyn:"why" + i, w });
    });
    add("chain", "The chain of reasoning", `Each answer came from facts we already had, one link at a time. ${last.map(c => `${c.name} = ${c.val}°`).join(", ")}.`,
      { dur:1200, w:[ANSL(last.map(c => `${NAMEH(c.name)} = ${DG(c.val)}`).join(", "))] });
  }

  /* the tips that depend on what the class chose */
  function tipOf(s){
    const R = S.R, v = S.vote, on = S.set.pred && v != null, add = t => s.tip + " " + t;
    if(s.dyn === "pick1" && on){ const ok = R.kind === "find" ? +v === R.num : v === R.nm; return add(ok ? "We chose that one: right!" : R.kind === "find" ? `We chose angle ${v}: check its corner and its arms.` : `We chose ∠${v}: check its middle letter and its arms.`); }
    if(s.dyn === "pred2" && on) return add(v === R.kind ? "Just as we said." : `We said ${TNAME[v]}: not this time.`);
    if(s.dyn === "pred3" && on) return add(v === "x" ? "We chose x: right!" : `We chose ${v}: not this time.`);
    if(s.dyn === "pred3b" && on) return add(v === "no" ? "We said no: right!" : "We said yes: they look equal, but check the lines.");
    if(s.dyn === "pred4" && on) return add(v === R.pair ? "We chose that name: right!" : `We chose ${PNM[v]}: not this time.`);
    if(s.dyn === "can4" && S.set.pred && S.votes.can != null) return add(S.votes.can === "no" ? "We said it can't be found: right!" : "We said a size: check for the marks first.");
    if(s.dyn === "pred5" && on) return add((v === "yes") === R.yes ? "Just as we said." : `We said ${v === "yes" ? "yes" : "no"}: the angles decide, not our eyes.`);
    if(s.dyn && s.dyn.startsWith("why") && S.set.t6why){
      const i = +s.dyn.slice(3), w = S.votes[i], c = R.chain[i];
      if(w) return add(w === c.r ? "We chose that reason: right!" : `We chose “${RS[w].t}”: not this time.`);
    }
    return s.tip;
  }

  /* =====================================================================
     THE BOARD
     A frame is a list of keyed sprites; between steps, sprites with the same key glide (polygons glide
     corner by corner), new ones fade in and old ones fade out, so Back plays every move in reverse.
     A sprite marked own:true is drawn as the scene makes it (its scene used the step's progress G.e),
     for moves that must turn rather than glide.
     Colours by role: the angles we are given blue, orange, purple; an angle still to find pink; the answer green;
     an angle found on the way teal; the facts used, and parallel marks, purple.
     ===================================================================== */
  const G = { W:800, H:500, u:16, sides:[], lv:null, e:1, card:false };
  const COL = { ink:"#0f172a", muted:"#64748b", soft:"#94a3b8", faint:"#cbd5e1", grid:"#e2e8f0", grid2:"#cbd5e1", line:"#334155",
    ans:"#15803d", ansF:"rgba(34,197,94,.14)", unk:"#db2777", unkF:"rgba(219,39,119,.08)", red:"#dc2626", redF:"rgba(220,38,38,.08)",
    k:"#0d9488", kD:"#0f766e", kF:"rgba(13,148,136,.14)", oF:"rgba(100,116,139,.13)", ray:"#94a3b8",
    p:["#2563eb", "#ea580c", "#7c3aed", "#a16207"], pD:["#1d4ed8", "#c2410c", "#6d28d9", "#854d0e"], pF:["rgba(37,99,235,.16)", "rgba(234,88,12,.16)", "rgba(124,58,237,.16)", "rgba(161,98,7,.16)"] };
  function layoutBoard(){
    const w = $("boardWrap"), W = Math.max(300, w.clientWidth), H = Math.max(240, w.clientHeight);
    const fz = { s:1, m:1.1, l:1.22 }[$("app").dataset.fsz || "s"] || 1;
    G.W = W; G.H = H; G.u = clamp(Math.min(W / 46, H / 22), 13, 25) * fz;
    G.wide = false; G.u = clamp(Math.min(W / 37, H / 18), 12.5, 27);
    G.cw = clamp(W * .3, 228, 330);
    $("board").setAttribute("viewBox", `0 0 ${W} ${H}`);
  }
  /* ---------------- text: ^{…} index, [b] blue, [o] orange, [p] purple, [e] pink, [g] green, [m] muted, [k] ink, [t] teal (k), [r] red ---------------- */
  const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const CC = { b:COL.pD[0], o:COL.pD[1], p:COL.pD[2], e:COL.unk, g:COL.ans, m:COL.muted, k:COL.ink, t:COL.kD, r:COL.red };
  const CODE = /^\[[bopegmktr]\]/;
  function tsp(src, it){
    let out = "", i = 0, col = null, up = false, buf = "";
    const emit = (txt, sup) => {
      if(!txt) return;
      const a = col ? ` fill="${CC[col]}"` : "";
      if(sup){ out += `<tspan dy="-.48em" font-size=".66em"${a}>${esc(txt)}</tspan>`; up = true; }
      else { out += `<tspan${up ? ` dy=".317em"` : ""}${a}>${it ? esc(txt).replace(/[a-dxyz]/g, m => `</tspan><tspan font-style="italic"${a}>${m}</tspan><tspan${a}>`) : esc(txt)}</tspan>`; up = false; }
    };
    while(i < src.length){
      const c = src[i];
      if(c === "^" && src[i + 1] === "{"){ emit(buf, false); buf = ""; const j = src.indexOf("}", i); emit(src.slice(i + 2, j), true); i = j + 1; continue; }
      if(c === "[" && CODE.test(src.slice(i, i + 3))){ emit(buf, false); buf = ""; col = src[i + 1]; i += 3; continue; }
      if(c === "[" && src.slice(i, i + 3) === "[/]"){ emit(buf, false); buf = ""; col = null; i += 3; continue; }
      buf += c; i++;
    }
    emit(buf, false);
    if(up) out += `<tspan dy=".317em"></tspan>`;
    return out;
  }
  const plain = s => String(s).replace(/\[[bopegmktr/]\]/g, "");
  const visLen = s => plain(s).replace(/\^\{([^}]*)\}/g, (m, a) => "x".repeat(Math.ceil(a.length * .66))).length;
  /* text widths, measured with the page's own fonts (cached; cleared when the fonts arrive) */
  const MC = document.createElement("canvas").getContext("2d"), TW = new Map();
  let FONTS = null;
  function txW(s, fs, cls){
    cls = cls || "mt";
    const key = s + "|" + cls;
    let w1 = TW.get(key);
    if(w1 == null){
      if(!FONTS){ const cs = getComputedStyle(document.documentElement); FONTS = { m:cs.getPropertyValue("--mathFont") || "serif", u:cs.getPropertyValue("--uiFont") || "sans-serif" }; }
      const ui = /ui/.test(cls), lbl = /lbl/.test(cls);
      let main = plain(s).replace(/\^\{[^}]*\}/g, ""), sup = (String(s).match(/\^\{([^}]*)\}/g) || []).map(x => x.slice(2, -1)).join("");
      if(lbl) main = main.toUpperCase();
      main = main.replace(/√/g, "  ");
      MC.font = `${ui ? (lbl ? 900 : 850) : 700} 100px ${ui ? FONTS.u : FONTS.m}`;
      w1 = (MC.measureText(main).width + MC.measureText(sup).width * .66) / 100 + (lbl ? main.length * .06 : 0);
      if(!(w1 > 0)) w1 = visLen(s) * (ui ? .58 : .52);
      TW.set(key, w1);
    }
    return w1 * fs;
  }

  /* ---------------- fitting model points (y up) into a box on the board ---------------- */
  function fitTo(pts, box){
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
    const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
    const bw = Math.max(1e-6, x1 - x0), bh = Math.max(1e-6, y1 - y0);
    const s = Math.min(box.w / bw, box.h / bh);
    const ox = box.x + (box.w - bw * s) / 2 - x0 * s, oy = box.y + (box.h - bh * s) / 2 + y1 * s;
    return { s, ox, oy, P:p => [ox + p[0] * s, oy - p[1] * s], M:q => [(q[0] - ox) / s, (oy - q[1]) / s] };
  }
  function boxFor(o){
    const u = G.u, L = u * (o.l == null ? 3.4 : o.l), Rr = u * (o.r == null ? 3.2 : o.r) + (o.right || 0), T = u * (o.t == null ? 2.4 : o.t) + (o.top || 0), B = u * (o.b == null ? 3 : o.b) + (o.bot || 0);
    return { x:L, y:T, w:Math.max(60, G.W - L - Rr), h:Math.max(60, G.H - T - B) };
  }
  const bbox = pts => { const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]); return { x0:Math.min(...xs), x1:Math.max(...xs), y0:Math.min(...ys), y1:Math.max(...ys) }; };
  /* ---------------- sprite makers ---------------- */
  const pgS = (k, pts, o) => Object.assign({ t:"pg", k, pts:pts.map(p => p.slice()), fill:"none", c:"none", sw:2, o:1, z:0 }, o || {});
  const lnS = (k, p, q, c, o) => Object.assign({ t:"ln", k, x1:p[0], y1:p[1], x2:q[0], y2:q[1], c:c || COL.ink, sw:2.6, o:1, z:1 }, o || {});
  function raSp(key, C, A, B, o){
    o = o || {};
    const u1 = norm(sub2(A, C)), v1 = norm(sub2(B, C)), s = Math.min(G.u * .8, .24 * Math.min(dist(A, C), dist(B, C)));
    return { t:"ra", k:key, x:C[0], y:C[1], ux:u1[0], uy:u1[1], vx:v1[0], vy:v1[1], s, o:o.o == null ? 1 : o.o, z:1, c:o.c || COL.line, f:o.f || null };
  }
  const txS = (key, x, y, h, o) => Object.assign({ t:"tx", k:key, x, y, h, fs:G.u, a:"middle", cls:"mt", c:COL.ink, o:1, z:3, halo:true }, o || {});
  const ptxS = (key, p, h, o) => txS(key, p[0], p[1] + (o && o.fs ? o.fs : G.u) * .34, h, o);
  const hdlS = (k, p, c) => ({ t:"hdl", k, x:p[0], y:p[1], r:G.u * .6, c:c || COL.c, z:4 });
  const dotS = (k, p, c, r) => ({ t:"dot", k, x:p[0], y:p[1], r:r || G.u * .3, c:c || COL.ink, o:1, z:2 });
  /* two little arrowheads on a line, marking it parallel to another */
  function chevS(sp, key, P, dir, c, n){
    const u = G.u * .42, d = norm(dir), nn = [-d[1], d[0]];
    for(let i = 0; i < (n || 1); i++){
      const T = add2(P, mul2(d, (i - ((n || 1) - 1) / 2) * u * 1.1));
      sp.push(lnS(key + i + "a", add2(T, add2(mul2(d, -u), mul2(nn, u * .8))), T, c, { sw:2.2, z:2 }));
      sp.push(lnS(key + i + "b", add2(T, add2(mul2(d, -u), mul2(nn, -u * .8))), T, c, { sw:2.2, z:2 }));
    }
  }
  /* ---------------- helpers for this board ---------------- */
  /* a model heading (degrees, anticlockwise, y up) as a direction on the screen (y down) */
  const dirS = a => [cosD(a), -sinD(a)];
  const PF4 = ["rgba(37,99,235,.20)", "rgba(234,88,12,.20)", "rgba(124,58,237,.18)", "rgba(161,98,7,.18)"];
  const UNKF = "rgba(219,39,119,.13)", ANSF = "rgba(34,197,94,.20)", PUR = "#7c3aed";
  /* where an angle's label sits: inside the sector if it fits, else just outside its arc, always clear of both arms */
  function labSpot(V, a0, t, r, h, fs, out){
    const w = txW(h, fs), b = a0 + t / 2, hs = Math.min(89, Math.abs(t) / 2), cb = Math.abs(cosD(b)), sb = Math.abs(sinD(b));
    const hl = w / 2 * cb + fs * .42 * sb, hw = w / 2 * sb + fs * .42 * cb + fs * .14, clear = Math.abs(t) >= 178 ? hw * .4 + fs * .5 : hl + hw / Math.tan(hs * D2R);
    const inn = !out && clear + hl <= r - fs * .12, d = inn ? Math.max(clear, r * .6 - 0) : Math.max(clear, r + hl + fs * .3), dd = inn ? Math.min(d, r - hl - fs * .12) : d;
    const p = add2(V, mul2(dirS(b), dd));
    return { x:p[0], y:p[1] + fs * .34, inn, d:dd };
  }
  /* a sector at V (screen) from heading a0, turning anticlockwise through t; o: r, c, fill, lab, lc, fs, sw, o, own, sq */
  function secS(sp, key, V, a0, t, o){
    if(Math.abs(t) < .05) return;
    const u = G.u, r = o.r, op = o.o == null ? 1 : o.o;
    if(o.sq && Math.abs(t - 90) < .01) sp.push(Object.assign(raSp(key, V, add2(V, mul2(dirS(a0), r * 3)), add2(V, mul2(dirS(a0 + 90), r * 3)), { c:o.c, f:o.fill, o:op }), { s:Math.min(u * .95, r * .6), z:o.z == null ? 1 : o.z, own:!!o.own }));
    else sp.push({ t:"arc", k:key, x:V[0], y:V[1], r, a1:-a0 * D2R, a2:-(a0 + t) * D2R, c:o.c, fillA:o.fill, sw:o.sw || 2.4, o:op, z:o.z == null ? 0 : o.z, own:!!o.own });
    if(o.lab){
      const fs = o.fs || u * 1.05; let lab = o.lab, L = labSpot(V, a0, t, r, lab, fs, o.out);
      /* a long label that would end up far from its angle (or, with pin, outside its arc) is written short */
      if(o.short && o.pin && !L.inn){ lab = o.short; L = labSpot(V, a0, t, r, lab, fs, o.out); }
      if(o.short && !L.inn && L.d > r + txW(lab, fs) / 2 + u * 2.4){ lab = o.short; L = labSpot(V, a0, t, r, lab, fs, o.out); }
      const out = [1.35, 1.75].map(f => { const p = add2(V, mul2(dirS(a0 + t / 2), Math.max(L.d, r) * f)); return { x:p[0], y:p[1] + fs * .34 }; });
      sp.push(txS(key + "L", L.x, L.y, lab, { fs, c:o.lc || o.c, o:op, pri:o.pri || 6, alts:out, own:!!o.own, z:3 }));
    }
  }
  /* a point's letter, in the widest gap between the lines that meet there (heads = their headings; busy = marked angles [a0, t]) */
  function ptLab(key, p, h, heads, o){
    o = o || {};
    const fs = o.fs || G.u * .98, hs = heads.map(ang360).sort((a, b) => a - b), n = hs.length;
    let best = null;
    const gaps = n ? hs.map((a, i) => [a, n === 1 ? 360 : ang360(hs[(i + 1) % n] - a) || 360]) : [[90, 360]];
    gaps.forEach(([a, g]) => {
      const m = a + g / 2, busy = (o.busy || []).some(([b0, bt]) => ang360(m - b0) < bt - .5), sc = Math.min(g, 180) - (busy ? 400 : 0);
      if(!best || sc > best.sc) best = { sc, m, g, busy };
    });
    const hw = fs * .52, d = Math.max(o.min || 0, fs * .92, Math.min(fs * 2, hw / Math.max(.2, Math.sin(Math.min(90, best.g / 2) * D2R)) + fs * .12)), q = add2(p, mul2(dirS(best.m), d));
    const s = txS(key, q[0], q[1] + fs * .34, h, { fs, c:o.c || COL.ink, pri:o.pri || 5, o:o.o == null ? 1 : o.o });
    s.alts = gaps.map(([a, g]) => a + g / 2).filter(m => Math.abs(m - best.m) > 1).map(m => { const e = add2(p, mul2(dirS(m), d * 1.1)); return { x:e[0], y:e[1] + fs * .34 }; })
      .concat([1.4, 1.8].map(f => { const e = add2(p, mul2(dirS(best.m), d * f)); return { x:e[0], y:e[1] + fs * .34 }; }));
    return s;
  }
  /* a round badge with a number in it */
  function badgeS(key, q, t, col, o){
    const f = v => v.toFixed(1), rr = G.u * ((o && o.size) || .78);
    return { t:"raw", k:key, svg:`<circle cx="${f(q[0])}" cy="${f(q[1])}" r="${f(rr)}" fill="${col}" stroke="#fff" stroke-width="2"/><text x="${f(q[0])}" y="${f(q[1] + rr * .42)}" font-size="${f(rr * 1.2)}" text-anchor="middle" class="ui" fill="#fff" font-weight="900">${t}</text>`, z:4, o:o && o.o != null ? o.o : 1 };
  }
  /* a purple ring round a parallel mark */
  const ringS = (key, c) => ({ t:"raw", k:key, svg:`<circle cx="${c[0].toFixed(1)}" cy="${c[1].toFixed(1)}" r="${(G.u * 1.05).toFixed(1)}" fill="rgba(124,58,237,.14)" stroke="${PUR}" stroke-width="2"/>`, z:1, o:1 });
  /* the hand that turns: a thick arm with an arrowhead */
  const handS = (key, O, h, L, o) => Object.assign({ t:"arw", k:key, x1:O[0], y1:O[1], x2:O[0] + dirS(h)[0] * L, y2:O[1] + dirS(h)[1] * L, c:COL.ink, o:1, z:3 }, o || {});

  /* ---------------- the figure itself (tabs 1 and 6): lines, letters and marks ---------------- */
  const headsAt = (fig, v) => raysAt(fig, v);
  function figBase(sp, fig, res, o){
    o = o || {}; const far = o.far || {};
    const u = G.u, names = Object.keys(fig.pts), shown = names.filter(n => fig.lab ? fig.lab.includes(n) : true);
    const box = boxFor(Object.assign({ l:2.5, r:2.5, t:2.2, b:2.2 }, res)), F = fitTo(names.map(n => fig.pts[n]), box), Pt = {};
    names.forEach(n => { Pt[n] = F.P(fig.pts[n]); });
    (fig.fill || []).forEach((nm, i) => sp.push(pgS("fl" + i, nm.map(x => Pt[x]), { fill:"rgba(100,116,139,.07)", c:"none", z:0 })));
    fig.lines.forEach((L, i) => sp.push(lnS("sg" + i, Pt[L[0]], Pt[L[L.length - 1]], COL.ink, { sw:2.5, z:1 })));
    fig.par.forEach(([a, b, n], i) => {
      /* the arrowheads sit clear of the points on the line */
      const L = fig.lines.find(l => l.includes(a) && l.includes(b)) || [a, b], A = Pt[a], B = Pt[b], len = dist(A, B), on = L.filter(x => headsAt(fig, x).length > 1).map(x => dist(A, Pt[x]) / len);
      const cs = [.2, .8, .3, .7, .5, .6, .4], room = t => Math.min(...on.map(v => Math.abs(v - t) * len), 1e9), f = cs.find(t => room(t) > u * 4) || cs.slice().sort((a, b) => room(b) - room(a))[0];
      chevS(sp, "pv" + i, lerp2(A, B, f), sub2(B, A), PUR, n || 1);
    });
    const busy = {}; (o.busy || []).forEach(([v, a0, t]) => { (busy[v] = busy[v] || []).push([a0, t]); });
    shown.forEach(n => { const heads = headsAt(fig, n).concat((o.extra && o.extra[n]) || []); sp.push(ptLab("n" + n, Pt[n], n, heads, { busy:busy[n], min:far[n] })); });
    fig.ra.forEach(([v, a, b], i) => sp.push(raSp("ra" + i, Pt[v], Pt[a], Pt[b], { c:COL.line })));
    return { F, Pt };
  }

  /* ---------------- tab 1: name it ---------------- */
  function sc1(k){
    const R = S.R, u = G.u, sp = [], res = resFor(k), fig = R.fig, T = R.T, q = S.q;
    const showing = q.show.map(i => fig.cand[i]);
    const { F, Pt } = figBase(sp, fig, res, { busy:(k <= (IDX.pick || 0) && R.kind === "find" ? showing : [T]).map(c => [c.v, c.a0, c.t]), far:atS(k, "corner") ? { [T.v]:u * 1.75 } : {} });
    const V = Pt[T.v], pa = Pt[R.nm[0]], pb = Pt[R.nm[2]];
    const rOf = c => { const near = Math.min(dist(Pt[c.v], Pt[c.a]), dist(Pt[c.v], Pt[c.b])), big = showing.some(d => d !== c && d.v === c.v && ang360(d.a0 - c.a0) < c.t - .5 && ang360(d.a0 + d.t - c.a0) <= c.t + .5); return Math.min(u * (big ? 5 : 3.4), near * (big ? .66 : .46)); };
    G.hits = [];
    const early = k <= (IDX.fig || IDX.pick || 0);
    if(R.kind === "find" && (early || HOOK.open())){
      if(atS(k, "corner")) sp.push(dotS("cor", V, COL.unk, u * .42), { t:"raw", k:"ring", svg:`<circle cx="${V[0].toFixed(1)}" cy="${V[1].toFixed(1)}" r="${(u * 1.0).toFixed(1)}" fill="none" stroke="${COL.unk}" stroke-width="2.4"/>`, z:2, o:1 });
      showing.map((c, i) => [c, i]).sort((x, y) => rOf(y[0]) - rOf(x[0])).forEach(([c, i]) => {
        const r = rOf(c), col = COL.p[i], picked = S.vote != null && +S.vote === i + 1, right = S.vote != null && i + 1 === R.num;
        secS(sp, "c" + i, Pt[c.v], c.a0, c.t, { r, c:right ? COL.ans : picked ? COL.red : col, fill:right ? ANSF : picked ? COL.redF : PF4[i], sw:right || picked ? 3.4 : 2.2 });
        sp.push(badgeS("b" + i, add2(Pt[c.v], mul2(dirS(c.a0 + c.t / 2), r + u * .95)), i + 1, right ? COL.ans : picked ? COL.red : col));
        G.hits.push({ v:String(i + 1), V:Pt[c.v], a0:c.a0, t:c.t, r:r + u * 1.8, rr:r });
      });
      return sp;
    }
    const r = Math.min(u * 3.6, Math.min(dist(V, Pt[T.a]), dist(V, Pt[T.b])) * .46);
    const traced = atS(k, "trace") ? (isS(k, "trace") ? G.e : 1) : 0, shaded = R.kind === "name" || traced > 0;
    if(shaded) secS(sp, "T", V, T.a0, T.t, { r, c:atS(k, "back") ? COL.ans : COL.p[0], fill:atS(k, "back") ? ANSF : PF4[0], sw:3, o:R.kind === "name" ? 1 : seg(traced, .3, 1), own:isS(k, "trace") });
    if(k === 0 || early) return sp;
    if(atS(k, "corner")) sp.push(dotS("cor", V, COL.unk, u * .42));
    if(atS(k, "corner")) sp.push({ t:"raw", k:"ring", svg:`<circle cx="${V[0].toFixed(1)}" cy="${V[1].toFixed(1)}" r="${(u * 1.0).toFixed(1)}" fill="none" stroke="${COL.unk}" stroke-width="2.4"/>`, z:2, o:isS(k, "corner") ? 1 : 0 });
    /* the finger traces arm, corner, arm */
    const path = (e, A, B, key, own) => {
      const la = dist(A, V), lb = dist(V, B), s = e * (la + lb), P = s <= la ? lerp2(A, V, s / la) : lerp2(V, B, (s - la) / lb);
      const o = { sw:7, z:1, o:.42, own };
      sp.push(Object.assign(lnS(key + "1", A, s <= la ? P : V, COL.p[0], o))); if(s > la) sp.push(lnS(key + "2", V, P, COL.p[0], o));
      return P;
    };
    const A1 = lerp2(V, pa, .93), B1 = lerp2(V, pb, .93);
    if(isS(k, "trace") || isS(k, "back")){
      const fwd = isS(k, "trace"), P = path(G.e, fwd ? A1 : B1, fwd ? B1 : A1, fwd ? "tr" : "tb", true);
      sp.push(Object.assign(dotS("fin", P, "#b45309", u * .52), { own:true, z:3 }));
      if(!fwd) sp.push(lnS("tr1", A1, V, COL.p[0], { sw:7, z:1, o:.18 }), lnS("tr2", V, B1, COL.p[0], { sw:7, z:1, o:.18 }));
    } else if(atS(k, "back")){ sp.push(lnS("tb1", B1, V, COL.p[0], { sw:7, z:1, o:.22 }), lnS("tb2", V, A1, COL.p[0], { sw:7, z:1, o:.22 })); }
    if(isS(k, "one") && !R.one){
      /* the other angles at the same corner */
      const hs = R.atV, gaps = hs.map((h, i) => [h, ang360(hs[(i + 1) % hs.length] - h)]).filter(g => g[1] < 179.9);
      gaps.forEach(([h, g], i) => { const same = Math.abs(angN(h - T.a0)) < .5 && Math.abs(g - T.t) < .5; if(!same) secS(sp, "o" + i, V, h, g, { r:r * .86, c:COL.soft, fill:"rgba(148,163,184,.20)", lab:"?", lc:COL.muted, fs:u }); });
    }
    if(isS(k, "marks")){
      if(fig.par.length) [0, 1].forEach(i => { const c = sp.find(s => s.k === "pv" + i + "0a"); if(c) sp.push(ringS("pr" + i, [c.x2, c.y2])); });
      if(fig.ra.length){ const p = Pt.O; sp.push(raSp("raH", p, Pt.B, Pt.E, { c:PUR, f:"rgba(124,58,237,.22)" })); }
    }
    return sp;
  }

  /* ---------------- tab 2: angles at a point ---------------- */
  const CIRC = (h0, tot) => { const out = [[0, 0]]; for(let a = 0; a <= tot; a += 10) out.push(dirV(h0 + a)); return out; };
  function sc2(k){
    const R = S.R, u = G.u, sp = [], res = resFor(k), live = atS(k, "drag");
    if(live && (!S.live || S.live.tab !== 2)) S.live = { tab:2, parts:R.parts.slice() };
    const parts = live ? S.live.parts : R.parts, n = parts.length, turnK = R.kind === "turn", h0 = R.heads[0];
    const heads = [h0]; parts.forEach(p => heads.push(heads[heads.length - 1] + p));
    const F = fitTo(CIRC(h0, R.total), boxFor(Object.assign({ l:3, r:3, t:2.5, b:2.5 }, res)));
    const O = F.P([0, 0]), L = Math.min(F.s, u * 15), end = h => add2(O, mul2(dirS(h), L));
    G.lv = { O, heads, F };
    const arms = turnK ? n : n + 1, r = turnK ? Math.min(L * .62, u * 7) : Math.min(L * .52, u * 6.2), found = atS(k, "x");
    const own = isS(k, "turn"), swept = atS(k, "turn") ? (own ? G.e * R.total : R.total) : 0;
    for(let i = 0; i < arms; i++){
      const E = end(heads[i]);
      sp.push(lnS("arm" + i, O, E, COL.ink, { sw:2.8, z:2 }));
      sp.push(ptLab("L" + i, E, "ABCDEFG"[i], [heads[i] + 180], { fs:u }));
    }
    if(!turnK) sp.push(ptLab("LO", O, "O", heads.slice(0, arms), { fs:u, busy:[[h0, R.total]] }));
    if(R.kind === "right" && !live) sp.push(raSp("ra", O, end(h0), end(h0 + 90), { c:COL.ink }));
    let gi = 0;
    parts.forEach((p, i) => {
      const isX = !live && R.x.includes(i), ci = isX ? 0 : gi++, col = isX ? (found ? COL.ans : COL.unk) : COL.p[ci % 4], fill = isX ? (found ? ANSF : UNKF) : PF4[ci % 4];
      const lab = isX ? HIDE("v:x", found ? (R.two ? p + "°" : `x = ${p}°`) : "x") : p + "°";
      const cover = clamp((swept - (heads[i] - h0)) / p, 0, 1), rr = r * (R.kind === "right" ? 1.1 : 1);
      secS(sp, "s" + i, O, heads[i], p, { r:rr, c:col, fill:cover >= 1 || live ? fill : "rgba(255,255,255,0)", lab, fs:u * (isX && !found ? 1.45 : 1.2), sw:2.6, short:!isX ? p + "°" : found ? HIDE("v:x", p + "°") : null, pin:true });
      if(own && cover > 0 && cover < 1) secS(sp, "w" + i, O, heads[i], p * cover, { r:rr, c:"none", fill, own:true });
    });
    if(swept > 0 && !live){
      const rT = L * (turnK ? .84 : .8), half = Math.min(swept, 180);
      secS(sp, "tot", O, h0, half, { r:rT, c:COL.ink, sw:2.4, own }); if(swept > 180) secS(sp, "tot2", O, h0 + 180, swept - 180, { r:rT, c:COL.ink, sw:2.4, own });
      if(own) sp.push(handS("hand", O, h0 + swept, L * .9, { own:true }));
      if(swept >= R.total - .01){
        const i = parts.indexOf(Math.max(...parts)), m = heads[i] + parts[i] / 2, q = add2(O, mul2(dirS(m), rT + u * 1.5));
        sp.push(txS("totL", q[0], q[1] + u * .45, R.total + "°", { fs:u * 1.35, c:COL.ink, pri:7, own, alts:heads.slice(0, n).map((h, j) => { const e = add2(O, mul2(dirS(h + parts[j] / 2), rT + u * 1.6)); return { x:e[0], y:e[1] + u * .45 }; }) }));
      }
    }
    if(live) for(let i = 1; i < (turnK ? n : n); i++){ const p = add2(O, mul2(dirS(heads[i]), L * .78)); sp.push(hdlS("h" + i, p, COL.p[0])); }
    return sp;
  }

  /* ---------------- tab 3: lines that cross ---------------- */
  function sc3(k){
    const R = S.R, u = G.u, sp = [], res = resFor(k);
    G.hits = [];
    if(R.kind === "bent") return sc3b(k, R, sp, res);
    const live = atS(k, "drag");
    if(live && (!S.live || S.live.tab !== 3)) S.live = { tab:3, h:R.h, g:R.g };
    const h = live ? S.live.h : R.h, g = live ? S.live.g : R.g;
    const box = boxFor(Object.assign({ l:3, r:3, t:2.4, b:2.4 }, res)), hw = 1, vh = Math.max(.52, sinD(R.g) * .9);
    const F = fitTo(live ? [[-1, -.62], [1, .62]] : [[-hw, -vh * .75], [hw, vh * .75]], box), O = F.P([0, 0]);
    /* each line runs to the edge of the box */
    const reach = a => { const d = dirS(a), tx = Math.abs(d[0]) > 1e-6 ? (box.w / 2) / Math.abs(d[0]) : 1e9, ty = Math.abs(d[1]) > 1e-6 ? (box.h / 2) / Math.abs(d[1]) : 1e9; return Math.min(tx, ty, box.w * .46); };
    const l1 = reach(h), l2 = reach(h + g), end = (a, l) => add2(O, mul2(dirS(a), l));
    sp.push(lnS("ab", end(h + 180, l1), end(h, l1), COL.ink, { sw:2.8, z:2 }), lnS("cd", end(h + 180 + g, l2), end(h + g, l2), COL.ink, { sw:2.8, z:2 }));
    [["A", h + 180, l1], ["B", h, l1], ["C", h + 180 + g, l2], ["D", h + g, l2]].forEach(([n, a, l]) => sp.push(ptLab("L" + n, end(a, l), n, [a + 180], { fs:u })));
    G.lv = { O, F, h, g };
    const secs = [[h, g], [h + g, 180 - g], [h + 180, g], [h + 180 + g, 180 - g]], r = Math.min(u * 4, Math.min(l1, l2) * .5);
    const nameOfSec = {}; Object.keys(R.idx).forEach(n => { nameOfSec[R.idx[n]] = n; });
    const show = { given:true, x:atS(k, "half"), y:atS(k, "y"), z:atS(k, "z") };
    secs.forEach(([a0, t], i) => {
      const nm = nameOfSec[i], pairC = i % 2 ? 1 : 0;
      if(live){ secS(sp, "s" + i, O, a0, t, { r, c:COL.p[pairC], fill:PF4[pairC], lab:`${t}°`, fs:u * 1.2, sq:t === 90 }); return; }
      const val = nm === "given" || nm === "x" ? R.val : R.sup, isG = nm === "given", done = show[nm], picked = isS(k, "pred") && S.vote === nm, rightP = isS(k, "pred") && S.vote != null && nm === "x";
      const col = isG ? COL.p[0] : rightP ? COL.ans : picked ? COL.red : done ? (nm === "x" ? COL.ans : COL.kD) : COL.unk;
      const fill = isG ? PF4[0] : rightP ? ANSF : picked ? COL.redF : done ? (nm === "x" ? ANSF : "rgba(13,148,136,.15)") : isS(k, "y") || UNKF;
      const lab = isG ? val + "°" : done && !(isS(k, "half") && G.e < 1 && !G.rest) ? isS(k, "why") ? nm : HIDE("v:" + nm, `${nm} = ${val}°`) : nm;
      secS(sp, "s" + i, O, a0, t, { r, c:col, fill:fill === true ? UNKF : fill, lab, fs:u * (isG || done ? 1.15 : 1.4) });
      if(!isG) G.hits.push({ v:nm, V:O, a0, t, r:r + u * 1.6, rr:r });
    });
    if(isS(k, "half")){
      const [a0, t] = secs[R.i], e = G.e;
      if(e < 1){ secS(sp, "mv", O, a0 + 180 * e, t, { r, c:COL.p[0], fill:"rgba(37,99,235,.34)", sw:3.4, own:true, z:1 }); }
      const rr = r + u * 1.1; secS(sp, "path", O, a0 + t / 2, 180 * Math.max(.001, e), { r:rr, c:COL.p[0], sw:2, own:true, o:.6 * (1 - seg(e, .8, 1)) });
    }
    if(isS(k, "why")){
      const [a0] = secs[R.i], r1x = r + u * 1.0, r2x = r + u * 2.0, gx = R.val;
      secS(sp, "w1", O, a0, 180, { r:r1x, c:COL.p[1], sw:3.2 }); secS(sp, "w2", O, a0 + gx, 180, { r:r2x, c:COL.p[2], sw:3.2 });
      const p1 = add2(O, mul2(dirS(a0 + 8), r1x)), l1p = add2(O, mul2(dirS(a0 + gx / 2), r1x + u * 1.6)), l2p = add2(O, mul2(dirS(a0 + 180 + gx / 2), r2x + u * 1.6));
      sp.push(txS("w1L", l1p[0], l1p[1] + u * .35, "180°", { fs:u * 1.05, c:COL.pD[1], pri:7 }), txS("w2L", l2p[0], l2p[1] + u * .35, "180°", { fs:u * 1.05, c:COL.pD[2], pri:7 }));
    }
    if(live) [["hB", h, l1], ["hA", h + 180, l1], ["hD", h + g, l2], ["hC", h + g + 180, l2]].forEach(([n, a, l]) => sp.push(hdlS(n, end(a, l * .86), COL.p[n === "hB" || n === "hA" ? 0 : 1])));
    return sp;
  }
  /* four arms, but DOC bends at O */
  function sc3b(k, R, sp, res){
    const u = G.u, { h, g, x, w } = R, box = boxFor(Object.assign({ l:3, r:3, t:2.4, b:2.4 }, res));
    const pts = [[0, 0], at([0, 0], h, 1), at([0, 0], h + 180, 1), at([0, 0], h + g, .8), at([0, 0], h + 180 + x, .8), at([0, 0], h + 180 + g, .8)];
    const F = fitTo(pts, box), O = F.P([0, 0]), P = p => F.P(p), r = Math.min(u * 4.1, F.s * .4);
    const B = P(pts[1]), A = P(pts[2]), D = P(pts[3]), C = P(pts[4]), X = P(pts[5]);
    sp.push(lnS("ab", A, B, COL.ink, { sw:2.8, z:2 }), lnS("od", O, D, COL.ink, { sw:2.8, z:2 }), lnS("oc", O, C, COL.ink, { sw:2.8, z:2 }));
    [["A", A, h + 180], ["B", B, h], ["C", C, h + 180 + x], ["D", D, h + g]].forEach(([n, p, a]) => sp.push(ptLab("L" + n, p, n, [a + 180], { fs:u })));
    const got = atS(k, "x");
    secS(sp, "g", O, h, g, { r, c:COL.p[0], fill:PF4[0], lab:g + "°", fs:u * 1.15 });
    secS(sp, "x", O, h + 180, x, { r, c:got ? COL.ans : COL.unk, fill:got ? ANSF : UNKF, lab:got ? HIDE("v:x", `x = ${x}°`) : "x", fs:u * (got ? 1.15 : 1.4), short:got ? HIDE("v:x", x + "°") : null, pin:true });
    secS(sp, "w", O, h + 180 + x, w, { r, c:COL.p[1], fill:PF4[1], lab:w + "°", fs:u * 1.15 });
    sp.push(ptLab("LO", O, "O", [h, h + g, h + 180, h + 180 + x], { fs:u * .95, busy:[[h, g], [h + 180, x], [h + 180 + x, w]] }));
    if(atS(k, "ext")){
      const own = isS(k, "ext"), e = own ? G.e : 1;
      sp.push(lnS("ex0", D, O, COL.red, { sw:5, z:1, o:got ? 0 : .25 }));
      sp.push(lnS("ex", O, lerp2(O, X, e), COL.red, { sw:2.6, dash:"8 6", z:2, own, o:got ? 0 : 1 }));
      if(e >= 1 && !got) secS(sp, "miss", O, h + 180 + Math.min(g, x), Math.abs(R.d), { r:F.s * .66, c:COL.red, fill:"rgba(220,38,38,.14)", z:1 });
    }
    if(got) sp.push(lnS("w1", A, B, PUR, { sw:10, z:1, o:.28 }));
    return sp;
  }

  /* ---------------- tabs 4 and 5: a line across two lines ---------------- */
  function sc45(k){
    const R = S.R, u = G.u, sp = [], res = resFor(k), t5 = R.tab === 5, live = atS(k, "tilt"), box = boxFor(Object.assign({ l:2.6, r:2.6, t:2, b:2 }, res));
    if(live && (!S.live || S.live.tab !== R.tab)) S.live = { tab:R.tab, T:R.T, hA:R.hA, hC:R.hC };
    const T = live ? S.live.T : R.T, hA = live ? S.live.hA : R.hA, hC = live ? S.live.hC : R.hC;
    const asp = box.w / box.h, L0 = clamp(asp * 3.35, 3.1, 7), geo = transGeo(hA, hC, T, { L:L0 }), P0 = transPts(geo), Q0 = transPts(transGeo(R.hA, R.hC, R.T, { L:L0 }));
    /* the view: the same all through, except that tab 5 steps back to look further out */
    const vis = pts => { const b = bbox([pts.A, pts.B, pts.C, pts.D, pts.E, pts.F]); return [[b.x0, b.y0], [b.x1, b.y1]]; };
    const F0 = fitTo(live ? [[-L0 - 1.1, -3.3], [L0 + 1.1, 3.3]] : vis(Q0), box);
    let F = F0; const z = isS(k, "out") ? G.e : 0;
    if(z > 0){
      const far = R.yes ? [[-26, -9], [26, 9]] : (() => { const m = bbox([geo.P, geo.Q, R.X]), pw = (m.x1 - m.x0) * .12 + 1.5, ph = (m.y1 - m.y0) * .2 + 3; return [[m.x0 - pw, m.y0 - ph], [m.x1 + pw, m.y1 + ph]]; })();
      const F1 = fitTo(far, box), s = Math.exp(lerp(Math.log(F0.s), Math.log(F1.s), z)), f = F0.s === F1.s ? z : (1 / F0.s - 1 / s) / (1 / F0.s - 1 / F1.s);
      /* the centre of the view moves in step with the scale, so the picture seems to step straight back */
      const c0 = F0.M([G.W / 2, G.H / 2]), c1 = F1.M([G.W / 2, G.H / 2]), c = lerp2(c0, c1, f);
      F = { s, P:p => [G.W / 2 + (p[0] - c[0]) * s, G.H / 2 - (p[1] - c[1]) * s], M:q => [c[0] + (q[0] - G.W / 2) / s, c[1] - (q[1] - G.H / 2) / s] };
    }
    const P = F.P(geo.P), Q = F.P(geo.Q), own = z > 0, reach = z > 0 ? 200 : L0, fade = 1 - seg(z, 0, .35);
    const E = {}; ["A", "B", "C", "D", "E", "F"].forEach(n => { E[n] = F.P(P0[n]); });
    const ln = (key, p, h, l, o) => sp.push(lnS(key, F.P(at(p, h, -l)), F.P(at(p, h, l)), COL.ink, Object.assign({ sw:2.8, z:2, own }, o)));
    ln("ab", geo.P, hA, reach); ln("cd", geo.Q, hC, reach); sp.push(lnS("ef", E.E, E.F, COL.ink, { sw:2.8, z:2, own }));
    const paral = Math.abs(hA - hC) < .01, known = t5 ? atS(k, "so") && R.yes : !R.no;
    const marks = live ? paral : known;
    if(marks) [["A", "B"], ["C", "D"]].forEach(([a, b], i) => { const big = !t5 && isS(k, "par"), c = lerp2(E[a], E[b], R.sg[1] === "L" && !(t5) ? .85 : .16), d = sub2(E[b], E[a]); if(z < .3) chevS(sp, "pv" + i, c, d, PUR, 1); if(big) sp.push(ringS("pr" + i, c)); });
    if(fade > 0){
      [["A", hA], ["B", hA + 180], ["C", hC], ["D", hC + 180], ["E", T + 180], ["F", T]].forEach(([n, a]) => sp.push(Object.assign(ptLab("L" + n, E[n], n, [a], { fs:u, o:fade }), { own })));
    }
    /* the pair of angles */
    const pr = R.pair, nameStep = isS(k, "where"), r = Math.min(u * 3.1, dist(P, Q) * .42);
    const sP = secOf(R.sp, hA, T), sQ = secOf(R.sq, hC, T), giveP = R.top, sg = giveP ? sP : sQ, sx = giveP ? sQ : sP, Vg = giveP ? P : Q, Vx = giveP ? Q : P;
    const got = !live && atS(k, "x"), okL = Math.abs(pr === "coint" ? sg[1] + sx[1] - 180 : sg[1] - sx[1]) < .01;
    G.lv = { F, P, Q, P0:geo };
    if(live){
      secS(sp, "g", Vg, sg[0], sg[1], { r, c:COL.p[0], fill:PF4[0], lab:sg[1] + "°", fs:u * 1.15 });
      secS(sp, "x", Vx, sx[0], sx[1], { r, c:okL ? COL.ans : COL.p[1], fill:okL ? ANSF : PF4[1], lab:sx[1] + "°", fs:u * 1.15 });
      sp.push(hdlS("hD", F.P(at(geo.Q, hC, L0 * .84)), COL.p[1]), hdlS("hE", F.P(at(geo.P, T, 1.25)), COL.kD));
      return sp;
    }
    const labs = z < .2;
    secS(sp, "g", Vg, sg[0], sg[1], { r, c:COL.p[0], fill:PF4[0], lab:labs ? (t5 ? R.a : R.g) + "°" : null, fs:u * 1.15, own });
    if(t5) secS(sp, "x", Vx, sx[0], sx[1], { r, c:COL.p[1], fill:PF4[1], lab:labs ? R.b + "°" : null, fs:u * 1.15, own });
    else secS(sp, "x", Vx, sx[0], sx[1], { r, c:got ? COL.ans : COL.unk, fill:got ? ANSF : UNKF, lab:got ? HIDE("v:x", `x = ${R.val}°`) : "x", fs:u * (got ? 1.15 : 1.45), short:got ? HIDE("v:x", R.val + "°") : null, pin:got && sx[1] > 95 });
    /* where they sit: the strip between the lines, and the shape their arms make */
    if(nameStep){
      if(pr !== "corr") sp.push(pgS("strip", [E.A, E.B, E.D, E.C], { fill:"rgba(250,204,21,.16)", c:"none", z:0 }));
      const arm = (V, s, h) => add2(V, mul2(dirS(s[1] === "R" ? h : h + 180), u * 6.2)), ee = (V, s) => add2(V, mul2(dirS(s[0] === "U" ? T : T + 180), u * 3.4)), th = { sw:9, z:1, o:.3 }, col = PUR;
      sp.push(lnS("t1", P, arm(P, R.sp, hA), col, th), lnS("t2", Q, arm(Q, R.sq, hC), col, th));
      if(pr === "corr"){ const top = R.sp[0] === "U"; sp.push(lnS("t3", top ? ee(P, "U") : P, top ? Q : ee(Q, "L"), col, th)); }
      else sp.push(lnS("t3", P, Q, col, th));
    }
    /* the move */
    const mvStep = isS(k, "move"), mvDone = atS(k, "move") && !mvStep;
    if(mvStep || (mvDone && pr === "coint")){
      const e = mvStep ? G.e : 1, mP = mid(P, Q), key = "mv";
      if(pr === "alt"){
        const rot = v => { const d = sub2(v, mP), a = -180 * e; return add2(mP, rotP(d, a)); };
        secS(sp, key, rot(Vg), sg[0] + 180 * e, sg[1], { r, c:COL.p[0], fill:"rgba(37,99,235,.36)", sw:3.4, own:mvStep, z:1 });
        sp.push(dotS("M", mP, PUR, u * .34), txS("ML", mP[0] + u * 1.2, mP[1] + u * .35, "M", { fs:u, c:PUR, pri:6, alts:[{ x:mP[0] - u * 1.2, y:mP[1] + u * .35 }] }));
        const arcR = dist(Vg, mP); sp.push({ t:"arc", k:"mvp", x:mP[0], y:mP[1], r:arcR, a1:Math.atan2(Vg[1] - mP[1], Vg[0] - mP[0]), a2:Math.atan2(Vg[1] - mP[1], Vg[0] - mP[0]) - Math.PI * Math.max(.001, e), c:PUR, sw:1.8, dash:"5 5", o:.8, z:1, own:mvStep });
      } else {
        const V = lerp2(Vg, Vx, e);
        secS(sp, key, V, sg[0], sg[1], { r, c:COL.p[0], fill:"rgba(37,99,235,.34)", sw:3.4, lab:pr === "coint" && e >= 1 ? R.g + "°" : null, fs:u * 1.15, own:mvStep, z:1 });
      }
    }
    if(pr === "coint" && atS(k, "line")){
      /* the slid angle and x fill one side of EF */
      const e = r + u * .5; sp.push(lnS("half", add2(Vx, mul2(dirS(T), e)), add2(Vx, mul2(dirS(T + 180), e)), PUR, { sw:11, z:1, o:.32 }));
    }
    /* tab 5: far away */
    if(z > .75 || (!isS(k, "out") && false)){
      const o = seg(z, .75, 1);
      if(R.yes) [-20, 20].forEach((x0, i) => { const a = at(geo.P, hA, x0), d = TD * Math.abs(sinD(T - hA)), b = at(a, hA - 90, d), p = F.P(a), q = F.P(b); sp.push(Object.assign(lnS("gp" + i, p, q, COL.ans, { sw:2.4, dash:"5 4", z:2, o }), { own:true })); sp.push(txS("gpL" + i, (p[0] + q[0]) / 2 + u * (i ? -1 : 1) * 2.6, (p[1] + q[1]) / 2 + u * .3, "same", { cls:"ui", fs:u * .85, c:COL.ans, o, own:true, pri:7 })); });
      else { const X = F.P(R.X); sp.push(Object.assign(dotS("X", X, COL.red, u * .42), { o, own:true, z:3 }), txS("XL", X[0], X[1] - u * 1.1, "they meet here", { cls:"ui", fs:u * .95, c:COL.red, o, own:true, pri:8, alts:[{ x:X[0], y:X[1] + u * 1.9 }] })); }
    }
    return sp;
  }

  /* ---------------- tab 6: reason it out ---------------- */
  function sc6(k){
    const R = S.R, u = G.u, sp = [], res = resFor(k), fig = R.fig, chain = R.chain, ang = fig.ang;
    const found = chain.map((c, i) => atS(k, "s" + i)), idx = {}; chain.forEach((c, i) => { idx[c.k] = i; (c.also || []).forEach(a => { idx[a] = i; }); });
    let cur = -1; chain.forEach((c, i) => { if(isS(k, "r" + i) || isS(k, "s" + i)) cur = i; });
    const ask = cur >= 0 && isS(k, "r" + cur), atChain = atS(k, "chain") && !R.eqn, solved = R.eqn && atS(k, "e" + (R.eqn.steps.length - 1));
    const uses = cur >= 0 ? new Set(chain[cur].uses) : new Set(), secA = {};
    Object.keys(ang).forEach(key => { const A = ang[key], h1 = ang360(hdg(sub2(fig.pts[A.a], fig.pts[A.v]))), h2 = ang360(hdg(sub2(fig.pts[A.b], fig.pts[A.v]))), d = ang360(h2 - h1); secA[key] = d <= 180 ? [h1, d] : [h2, 360 - d]; });
    const vis = key => { const A = ang[key], ci = idx[key]; return A.show !== "find" || (ci != null && (found[ci] || ci === cur)); };
    const auxOn = (S.aux && (fig.aux || []).length > 0) || (fig.aux || []).some(a => found[a.from] || cur === a.from), extra = {};
    if(auxOn) fig.aux.forEach(a => { extra[a.l[0]] = [hdg(sub2(fig.pts[a.l[1]], fig.pts[a.l[0]]))]; });
    const F2 = Object.assign({}, fig, { lab:auxOn ? fig.lab.concat(fig.aux.map(a => a.l[1])) : fig.lab });
    if(auxOn) F2.lines = fig.lines.concat(fig.aux.map(a => a.l));
    const { Pt } = figBase(sp, Object.assign(F2, { lines:fig.lines }), res, { busy:Object.keys(ang).filter(vis).map(key => [ang[key].v, secA[key][0], secA[key][1]]), extra });
    if(auxOn) fig.aux.forEach((a, i) => { const p = Pt[a.l[0]], q = Pt[a.l[1]]; sp.push(lnS("ax" + i, p, q, PUR, { sw:2.6, dash:"9 6", z:1 })); chevS(sp, "axv" + i, lerp2(p, q, .8), sub2(fig.par[0] ? Pt[fig.par[0][1]] : q, fig.par[0] ? Pt[fig.par[0][0]] : p), PUR, 1); });
    const arcPos = {};
    Object.keys(ang).forEach(key => {
      if(!vis(key)) return;
      const A = ang[key], V = Pt[A.v], [a0, t] = secA[key], near = Math.min(dist(V, Pt[A.a]), dist(V, Pt[A.b])), ci = idx[key], isF = R.eqn ? false : ci != null && found[ci], isC = ci != null && ci === cur;
      let col = COL.p[0], fill = PF4[0], lab = A.val + "°", lc = COL.pD[0], sw = 2.3;
      if(A.show === "x"){ col = COL.unk; fill = UNKF; lab = A.name; lc = COL.unk; }
      if(R.eqn && solved && A.show === "x"){ col = COL.ans; fill = ANSF; lc = COL.ans; lab = isS(k, "chain") ? `${A.val}°` : A.name; }
      if(isC && ask && !R.eqn){ col = COL.unk; fill = UNKF; lab = A.show === "x" ? A.name : "?"; lc = COL.unk; sw = 3.2; }
      else if(isF){ const fin = R.find.includes(A.name); col = fin ? COL.ans : COL.kD; fill = fin ? ANSF : "rgba(13,148,136,.16)"; lab = HIDE("v:" + key, A.show === "x" ? `${A.name} = ${A.val}°` : `${A.val}°`); lc = col; }
      if(uses.has(key) && !isC){ col = PUR; fill = "rgba(124,58,237,.18)"; lc = "#5b21b6"; sw = 3.2; }
      /* on the last step, the order the angles were found in */
      const no = atChain && isF && !(R.chain[ci].also || []).includes(key) ? `[p]${"①②③④"[ci]}[/]\u2009` : "", r = Math.min(u * 2.5 * (A.r || 1), near * .42 * Math.max(1, (A.r || 1) * .95)), lifted = A.lift && (auxOn || R.fam === "mid");
      secS(sp, "g" + key, V, a0, t, { r, c:col, fill, lab:no + lab, short:isF ? HIDE("v:" + key, no + A.val + "°") : null, lc, sw, fs:u * (lab === "?" || /^[a-z]$/.test(lab) ? 1.3 : 1.02), z:0, out:lifted });
      /* a label that would sit on a line through the angle is lifted off it */
      if(lifted){ const L = sp[sp.length - 1], hF = hdg(sub2(fig.pts.F, fig.pts.E)), e = dirS(hF), q = secA.m[1] > secA.n[1] ? secA.m : secA.n, sd = angN(q[0] + q[1] / 2 - hF) > 0 ? 1 : -1, n = dirS(hF + 90 * sd), fs = L.fs;
        const w = txW(L.h, fs), d = r + w / 2 * Math.abs(cosD(hF)) + fs * .45 + (atChain ? u * 1.5 : 0), f = fs * .82 + w / 2 * Math.abs(sinD(hF)); L.x = V[0] + e[0] * d + n[0] * f; L.y = V[1] + e[1] * d + n[1] * f + fs * .34; L.alts = [1.25, 1.6].map(m => ({ x:V[0] + e[0] * d * m + n[0] * f, y:V[1] + e[1] * d * m + n[1] * f + fs * .34 })); }
      arcPos[key] = [.14, .86].map(f => add2(V, mul2(dirS(a0 + t * f), r + u * .25)));
    });
    /* the chain: arrows from the angles used to the one found */
    const arrow = (key, from, to, col, op) => {
      if(!arcPos[from] || !arcPos[to] || ang[from].v === ang[to].v) return;
      /* from the end of one arc to the end of the other, the shortest way, so it keeps clear of the labels */
      let p = null, q = null; arcPos[from].forEach(a => arcPos[to].forEach(b => { if(!p || dist(a, b) < dist(p, q)){ p = a; q = b; } }));
      if(dist(p, q) < u * 1.6) return;
      const m = mid(p, q), d = norm(sub2(q, p)), nn = [-d[1], d[0]], bend = Math.min(u * 2.2, dist(p, q) * .22), c = add2(m, mul2(nn, bend)), f = v => v.toFixed(1);
      const end = lerp2(c, q, .88), tip = sub2(q, mul2(norm(sub2(q, c)), u * .3)), dd = norm(sub2(tip, end)), n2 = [-dd[1], dd[0]], hl = u * .55;
      const head = `M${f(tip[0])} ${f(tip[1])}L${f(tip[0] - dd[0] * hl + n2[0] * hl * .45)} ${f(tip[1] - dd[1] * hl + n2[1] * hl * .45)}L${f(tip[0] - dd[0] * hl - n2[0] * hl * .45)} ${f(tip[1] - dd[1] * hl - n2[1] * hl * .45)}Z`;
      sp.push({ t:"raw", k:key, svg:`<path d="M${f(p[0])} ${f(p[1])} Q${f(c[0])} ${f(c[1])} ${f(tip[0])} ${f(tip[1])}" fill="none" stroke="${col}" stroke-width="2.3" stroke-dasharray="6 4" opacity="${op}"/><path d="${head}" fill="${col}" opacity="${op}"/>`, z:3 });
    };
    chain.forEach((c, i) => {
      const now = isS(k, "s" + i) || isS(k, "r" + i);
      if(R.eqn){ if(now) arrow("ar0", "g", "e", PUR, .85); return; }
      if(now || atChain) c.uses.forEach(uk => arrow(`ar${i}_${uk}`, uk, c.k, PUR, now ? .9 : .55));
    });
    return sp;
  }

  /* ---------------- the question card's figure ---------------- */
  function cardSVG(){
    const keep = Object.assign({}, G), q = S.q, R = S.R;
    const W = 440, H = 230;
    Object.assign(G, { W, H, u:12.5, wide:false, card:true, e:1 });
    let out = "";
    try {
      const sp = sceneAt(0), L = [[], [], [], [], []];
      sp.forEach(s => { if(s.t === "hdl") return; const h = renderSprite(s); if(h) L[clamp(s.z == null ? 1 : s.z, 0, 4)].push(h); });
      out = L.map(a => a.join("")).join("");
    } catch(e){ out = ""; }
    Object.assign(G, keep); G.card = false;
    return out ? `<svg class="qFig" viewBox="0 0 ${W} ${H}" aria-hidden="true">${out}</svg>` : "";
  }
  function sceneAt(k){
    const q = S.q;
    if(!q) return [];
    G.lv = null; G.sides = [];
    const f = [null, sc1, sc2, sc3, sc45, sc45, sc6][q.tab];
    return declutter(HOOK.scene(f(k), k));
  }

  /* ---------------- the reservations an overlay needs on the board ---------------- */
  function resFor(k){
    return { top:0, right:0, bot:0 }; const o = [], r = {};
    o.forEach(s => {
      const el = OVS[s.key], h = el && el.offsetHeight ? el.offsetHeight : 0;
      if(s.place === "top") r.top = Math.max(r.top, h ? h + G.u * .7 : G.u * 2.9);
      if(s.place === "side"){ if(G.wide) r.right = Math.max(r.right, G.cw + G.u * .6); else r.bot = Math.max(r.bot, h ? h + G.u * .6 : s.hh || G.u * 6.5); }
    });
    return r;
  }

  /* ---------------- labels never collide ---------------- */
  function boxOf(s){
    const fs = s.fs || G.u, cls = s.cls || "mt", w = txW(s.h || "", fs, cls), a = s.a || "middle";
    let x = s.x, y = s.y;
    if(!s.rot){ if(a === "middle") x = clamp(x, w / 2 + 3, G.W - w / 2 - 3); else if(a === "start") x = Math.min(x, G.W - w - 3); else x = Math.max(x, w + 3); y = clamp(y, fs * .9, G.H - fs * .25); }
    const x0 = a === "middle" ? x - w / 2 : a === "start" ? x : x - w;
    let q = [[x0, y - fs * .74], [x0 + w, y - fs * .74], [x0 + w, y + fs * .12], [x0, y + fs * .12]];
    if(s.rot){ const c = Math.cos(s.rot * D2R), sn = Math.sin(s.rot * D2R); q = q.map(([px, py]) => [s.rx + (px - s.rx) * c - (py - s.ry) * sn, s.ry + (px - s.rx) * sn + (py - s.ry) * c]); }
    return { q, x, y };
  }
  function hitQ(A, B){
    for(const P of [A, B]) for(let i = 0; i < 4; i++){
      const a = P[i], b = P[(i + 1) % 4], nx = b[1] - a[1], ny = a[0] - b[0], L = Math.hypot(nx, ny) || 1;
      const pa = A.map(p => (p[0] * nx + p[1] * ny) / L), pb = B.map(p => (p[0] * nx + p[1] * ny) / L);
      if(Math.min(...pa) >= Math.max(...pb) - 1 || Math.min(...pb) >= Math.max(...pa) - 1) return false;
    }
    return true;
  }
  function declutter(sp){
    const placed = [];
    sp.forEach(s => {
      if(s.t !== "dim" || (s.o != null && s.o < .3)) return;
      placed.push(boxOf({ x:(s.x1 + s.x2) / 2, y:(s.y1 + s.y2) / 2 + s.fs * .34, h:s.h, fs:s.fs, a:"middle" }).q);
    });
    const T = sp.filter(s => s.t === "tx" && s.h && (s.o == null || s.o > .3));
    T.sort((a, b) => (b.pri == null ? 3 : b.pri) - (a.pri == null ? 3 : a.pri));
    T.forEach(s => {
      const cands = [null].concat(s.alts || []);
      for(const c of cands){
        const t = c ? Object.assign({}, s, c) : s, b = boxOf(t);
        if(!placed.some(p => hitQ(p, b.q))){ if(c) Object.assign(s, c); if(!s.rot){ s.x = b.x; s.y = b.y; } placed.push(b.q); return; }
      }
      if(s.drop){ s.o = 0; return; }
      const b = boxOf(s); if(!s.rot){ s.x = b.x; s.y = b.y; } placed.push(b.q);
    });
    return sp;
  }

  /* ---------------- blending ---------------- */
  const NUMK = ["x", "y", "x1", "y1", "x2", "y2", "ax", "ay", "bx", "by", "cx", "cy", "r", "a1", "a2", "o", "fs", "sw", "s", "ux", "uy", "vx", "vy", "rx", "ry", "rot", "nx", "ny", "ox", "oy", "i0", "i1", "j0", "j1"];
  function blend(A, B, e, live){
    const out = [], mapA = new Map(), mapB = new Map();
    A.forEach(s => mapA.set(s.k, s)); B.forEach(s => mapB.set(s.k, s));
    const fin = seg(e, .38, 1), fout = 1 - seg(e, 0, .45);
    A.forEach(a => { if(!mapB.has(a.k)) out.push(Object.assign({}, a, { o:(a.o == null ? 1 : a.o) * fout })); });
    B.forEach(b => {
      const a = mapA.get(b.k);
      if(b.own){ out.push(b); return; }
      if(!a || a.t !== b.t || (a.pts && b.pts && a.pts.length !== b.pts.length)){
        if(a) out.push(Object.assign({}, a, { o:(a.o == null ? 1 : a.o) * fout }));
        out.push(Object.assign({}, b, { o:(b.o == null ? 1 : b.o) * fin })); return;
      }
      if(live){ out.push(b); return; }
      const m = Object.assign({}, b);
      NUMK.forEach(p => { if(typeof a[p] === "number" && typeof b[p] === "number") m[p] = lerp(a[p], b[p], e); });
      if(b.pts) m.pts = b.pts.map((p, i) => [lerp(a.pts[i][0], p[0], e), lerp(a.pts[i][1], p[1], e)]);
      if(b.t === "arc"){ const d1 = a.a2 - a.a1, d2 = b.a2 - b.a1; if(Math.sign(d1) !== Math.sign(d2) && Math.abs(d1) > .01 && Math.abs(d2) > .01){ m.a1 = b.a1; m.a2 = b.a2; m.o = (b.o == null ? 1 : b.o) * fin; } }
      if(a.h !== b.h && typeof b.h === "string"){ m.h2 = a.h; m.mix = e; }
      if(a.svg !== b.svg && b.t === "raw"){ m.svg = e < .5 ? a.svg : b.svg; }
      out.push(m);
    });
    return out;
  }
  /* a scene may use the step's progress G.e (for moves that turn rather than glide); the step before is at rest */
  function frame(){
    const k = S.step;
    G.e = 1;
    if(k === 0 || S.pr >= 1) return sceneAt(k);
    const A = sceneAt(k - 1); G.e = ease(S.pr);
    const B = sceneAt(k); G.e = 1;
    return blend(A, B, ease(S.pr), false);
  }

  /* ---------------- drawing ---------------- */
  const f1 = v => v.toFixed(1);
  /* a label with a square root in it: the root is drawn (a tick and a bar), the rest set around it */
  function radText(x, y, src, fs, a, c, op, halo){
    const m0 = String(src).match(CODE), col = m0 ? CC[src[1]] : c, s = plain(src);
    const parts = [], re = /√([\d\u202F.]+)/g; let m, last = 0;
    while((m = re.exec(s))){ if(m.index > last) parts.push({ t:s.slice(last, m.index) }); parts.push({ r:m[1] }); last = re.lastIndex; }
    if(last < s.length) parts.push({ t:s.slice(last) });
    const tick = fs * .52, wid = parts.map(p => p.r ? tick + txW(p.r, fs, "mt") + fs * .08 : txW(p.t, fs, "mt")), total = wid.reduce((u, v) => u + v, 0);
    let x0 = a === "start" ? x : a === "end" ? x - total : x - total / 2;
    x0 = clamp(x0, 3, G.W - total - 3);
    const yb = y, yt = yb - fs * .86;
    let h = `<g opacity="${op.toFixed(3)}">`;
    parts.forEach((p, i) => {
      if(p.r){
        const xs = x0, xe = x0 + wid[i];
        const d = `M${f1(xs)} ${f1(yb - fs * .36)} L${f1(xs + fs * .11)} ${f1(yb - fs * .43)} L${f1(xs + fs * .26)} ${f1(yb + fs * .04)} L${f1(xs + tick - fs * .04)} ${f1(yt)} L${f1(xe)} ${f1(yt)}`;
        if(halo) h += `<path d="${d}" fill="none" stroke="#fff" stroke-width="${f1(fs * .3)}" stroke-linejoin="round" stroke-linecap="round"/>`;
        h += `<path d="${d}" fill="none" stroke="${col}" stroke-width="${f1(Math.max(1.3, fs * .075))}" stroke-linejoin="round" stroke-linecap="round"/>`;
        h += `<text x="${f1(xs + tick)}" y="${f1(yb)}" font-size="${fs.toFixed(1)}" text-anchor="start" class="mt${halo ? " halo" : ""}" fill="${col}">${esc(p.r)}</text>`;
      } else if(p.t.trim()) h += `<text x="${f1(x0)}" y="${f1(yb)}" font-size="${fs.toFixed(1)}" text-anchor="start" class="mt${halo ? " halo" : ""}" fill="${col}" xml:space="preserve">${esc(p.t)}</text>`;
      x0 += wid[i];
    });
    return h + `</g>`;
  }
  function oneText(x, y, h, fs, a, cls, c, op, halo, rot, rx, ry){
    if(/√/.test(h) && !rot) return radText(x, y, h, fs, a, c, op, halo);
    const tr = rot ? ` transform="rotate(${rot.toFixed(2)} ${f1(rx)} ${f1(ry)})"` : "";
    return `<text x="${f1(x)}" y="${f1(y)}" font-size="${fs.toFixed(1)}" text-anchor="${a}" class="${cls}${halo ? " halo" : ""}" fill="${c}" opacity="${op.toFixed(3)}"${tr}>${tsp(h, !/ui/.test(cls))}</text>`;
  }
  function renderSprite(s){
    const o = s.o == null ? 1 : s.o;
    if(o <= .003) return "";
    const u = G.u;
    switch(s.t){
      case "poly": return `<polygon points="${f1(s.ax)},${f1(s.ay)} ${f1(s.bx)},${f1(s.by)} ${f1(s.cx)},${f1(s.cy)}" fill="${s.fill}" opacity="${o.toFixed(3)}"/>`;
      case "pg": {
        if(!s.pts || s.pts.length < 3) return "";
        let h = `<g opacity="${o.toFixed(3)}"><polygon points="${s.pts.map(p => f1(p[0]) + "," + f1(p[1])).join(" ")}" fill="${s.fill}" stroke="${s.c}" stroke-width="${(s.sw || 2).toFixed(2)}" stroke-linejoin="round"${s.dash ? ` stroke-dasharray="${s.dash}"` : ""}/>`;
        if(s.cells > 1 && s.pts.length === 4){
          const [p0, p1, p2, p3] = s.pts, L = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
          let d = "";
          for(let i = 1; i < s.cells; i++){ const t = i / s.cells, a1 = L(p0, p1, t), b1 = L(p3, p2, t), a2 = L(p0, p3, t), b2 = L(p1, p2, t); d += `M${f1(a1[0])} ${f1(a1[1])}L${f1(b1[0])} ${f1(b1[1])}M${f1(a2[0])} ${f1(a2[1])}L${f1(b2[0])} ${f1(b2[1])}`; }
          h += `<path d="${d}" fill="none" stroke="${s.cellC || "rgba(15,23,42,.25)"}" stroke-width="1.1"/>`;
        }
        return h + `</g>`;
      }
      case "gr": {
        if(!(s.s > 0)) return "";
        const i0 = Math.ceil(s.i0 - 1e-6), i1 = Math.floor(s.i1 + 1e-6), j0 = Math.ceil(s.j0 - 1e-6), j1 = Math.floor(s.j1 + 1e-6);
        const X = i => s.ox + i * s.s, Y = j => s.oy - j * s.s;
        let d = "";
        for(let i = i0; i <= i1; i++) d += `M${f1(X(i))} ${f1(Y(s.j0))}L${f1(X(i))} ${f1(Y(s.j1))}`;
        for(let j = j0; j <= j1; j++) d += `M${f1(X(s.i0))} ${f1(Y(j))}L${f1(X(s.i1))} ${f1(Y(j))}`;
        return `<path d="${d}" fill="none" stroke="${s.c}" stroke-width="1" opacity="${o.toFixed(3)}"/>`;
      }
      case "ln": return `<line x1="${f1(s.x1)}" y1="${f1(s.y1)}" x2="${f1(s.x2)}" y2="${f1(s.y2)}" stroke="${s.c}" stroke-width="${(s.sw || 2).toFixed(2)}" stroke-linecap="round"${s.dash ? ` stroke-dasharray="${s.dash}"` : ""} opacity="${o.toFixed(3)}"/>`;
      case "arw": {
        const d = norm([s.x2 - s.x1, s.y2 - s.y1]), n = [-d[1], d[0]], hl = u * .55, p = [s.x2 - d[0] * hl, s.y2 - d[1] * hl];
        return `<g opacity="${o.toFixed(3)}"><line x1="${f1(s.x1)}" y1="${f1(s.y1)}" x2="${f1(p[0])}" y2="${f1(p[1])}" stroke="${s.c}" stroke-width="2.2"${s.dash ? ` stroke-dasharray="${s.dash}"` : ""}/><path d="M${f1(s.x2)} ${f1(s.y2)}L${f1(p[0] + n[0] * hl * .5)} ${f1(p[1] + n[1] * hl * .5)}L${f1(p[0] - n[0] * hl * .5)} ${f1(p[1] - n[1] * hl * .5)}Z" fill="${s.c}"/></g>`;
      }
      case "dot": return `<circle cx="${f1(s.x)}" cy="${f1(s.y)}" r="${f1(s.r)}" fill="${s.c}" stroke="#fff" stroke-width="1.6" opacity="${o.toFixed(3)}"/>`;
      case "ra": { const p = [s.x + s.ux * s.s, s.y + s.uy * s.s], q = [p[0] + s.vx * s.s, p[1] + s.vy * s.s], w = [s.x + s.vx * s.s, s.y + s.vy * s.s];
        return `<path d="M${f1(s.x)} ${f1(s.y)} L${f1(p[0])} ${f1(p[1])} L${f1(q[0])} ${f1(q[1])} L${f1(w[0])} ${f1(w[1])}${s.f ? " Z" : ""}" fill="${s.f || "none"}" stroke="none" opacity="${o.toFixed(3)}"/><path d="M${f1(p[0])} ${f1(p[1])} L${f1(q[0])} ${f1(q[1])} L${f1(w[0])} ${f1(w[1])}" fill="none" stroke="${s.c || COL.line}" stroke-width="1.8" opacity="${o.toFixed(3)}"/>`; }
      case "arc": {
        const d = s.a2 - s.a1; if(Math.abs(d) < .002) return "";
        const p1 = [s.x + s.r * Math.cos(s.a1), s.y + s.r * Math.sin(s.a1)], p2 = [s.x + s.r * Math.cos(s.a2), s.y + s.r * Math.sin(s.a2)];
        const lg = Math.abs(d) > Math.PI ? 1 : 0, sw = d > 0 ? 1 : 0;
        const fill = s.fillA ? `<path d="M${f1(s.x)} ${f1(s.y)} L${f1(p1[0])} ${f1(p1[1])} A${f1(s.r)} ${f1(s.r)} 0 ${lg} ${sw} ${f1(p2[0])} ${f1(p2[1])} Z" fill="${s.fillA}" stroke="none"/>` : "";
        return `<g opacity="${o.toFixed(3)}">${fill}<path d="M${f1(p1[0])} ${f1(p1[1])} A${f1(s.r)} ${f1(s.r)} 0 ${lg} ${sw} ${f1(p2[0])} ${f1(p2[1])}" fill="none" stroke="${s.c}" stroke-width="${(s.sw || 2.4).toFixed(1)}"${s.dash ? ` stroke-dasharray="${s.dash}"` : ""}/></g>`;
      }
      case "tx": {
        const fs = s.fs || u, a = s.a || "middle", cls = s.cls || "mt";
        if(!s.h && !s.h2) return "";
        let x = s.x;
        const w = txW(s.h || "", fs, cls);
        if(!s.rot){ if(a === "middle") x = clamp(x, w / 2 + 3, G.W - w / 2 - 3); else if(a === "start") x = Math.min(x, G.W - w - 3); else x = Math.max(x, w + 3); }
        const y = clamp(s.y, fs * .9, G.H - fs * .25);
        if(s.h2 != null && s.mix != null && s.mix < 1 && s.h2 !== s.h)
          return oneText(x, y, s.h2, fs, a, cls, s.c || COL.ink, o * (1 - seg(s.mix, 0, .5)), s.halo, s.rot, s.rx, s.ry) + oneText(x, y, s.h || "", fs, a, cls, s.c || COL.ink, o * seg(s.mix, .5, 1), s.halo, s.rot, s.rx, s.ry);
        return oneText(x, y, s.h, fs, a, cls, s.c || COL.ink, o, s.halo, s.rot, s.rx, s.ry);
      }
      case "dim": {
        const t = u * .32, dx = s.x2 - s.x1, dy = s.y2 - s.y1, L = Math.hypot(dx, dy); if(L < 4) return "";
        const ux = dx / L, uy = dy / L, mx = (s.x1 + s.x2) / 2, my = (s.y1 + s.y2) / 2, fs = s.fs, w = txW(s.h, fs, "mt") + fs * .7;
        let h = `<g opacity="${o.toFixed(3)}" stroke="${s.c}" stroke-width="1.5" fill="none">`;
        h += `<path d="M${f1(s.x1 - s.nx * t)} ${f1(s.y1 - s.ny * t)} L${f1(s.x1 + s.nx * t)} ${f1(s.y1 + s.ny * t)} M${f1(s.x2 - s.nx * t)} ${f1(s.y2 - s.ny * t)} L${f1(s.x2 + s.nx * t)} ${f1(s.y2 + s.ny * t)}"/>`;
        if(L > w + 8){ const g = w / 2; h += `<path d="M${f1(s.x1)} ${f1(s.y1)} L${f1(mx - ux * g)} ${f1(my - uy * g)} M${f1(mx + ux * g)} ${f1(my + uy * g)} L${f1(s.x2)} ${f1(s.y2)}"/>`; }
        else h += `<path d="M${f1(s.x1)} ${f1(s.y1)} L${f1(s.x2)} ${f1(s.y2)}"/>`;
        h += `</g>`;
        return h + oneText(mx, my + fs * .34, s.h, fs, "middle", "mt", s.c, o, true);
      }
      case "hdl": return `<g opacity="${o.toFixed(3)}"><circle cx="${f1(s.x)}" cy="${f1(s.y)}" r="${f1(s.r * 1.75)}" fill="${s.c}" opacity=".14"/><circle cx="${f1(s.x)}" cy="${f1(s.y)}" r="${f1(s.r)}" fill="#fff" stroke="${s.c}" stroke-width="3"/></g>`;
      case "raw": return `<g opacity="${o.toFixed(3)}">${s.svg}</g>`;
    }
    return "";
  }
  let lastSvg = "";
  function renderBoard(){
    const sp = frame();
    const L = [[], [], [], [], []];
    sp.forEach(s => { const h = renderSprite(s); if(!h) return; L[clamp(s.z == null ? 1 : s.z, 0, 4)].push(h); });
    const out = L.map(a => a.join("")).join("");
    if(out !== lastSvg){ $("board").innerHTML = out; lastSvg = out; }
    G.handles = sp.filter(s => s.t === "hdl" && (s.o == null || s.o > .5)).map(s => ({ k:s.k, x:s.x, y:s.y, r:s.r }));
  }


  /* ---------------- on top of the board ---------------- */
  const KIND_TOP = "top", KIND_SIDE = "side";
  const cardWrap = (inner, fz) => `<div class="ovCard" style="font-size:${Math.max(14.5, G.u * (fz || .92)).toFixed(1)}px">${inner}</div>`;
  const big = (h, f) => `<div class="ovRow"><span class="ovBig stmt" style="font-size:${Math.max(16, G.u * (f || 1.3)).toFixed(0)}px">${h}</span></div>`;
  function ovFor(k){
    const q = S.q, id = ST[k] ? ST[k].id : "", R = S.R, out = [];
    return out;
    const top = (key, html) => out.push({ key, place:KIND_TOP, html, on:true });
    const side = (key, html, hh) => out.push({ key, place:KIND_SIDE, html, hh, on:true });
    const chip = (act, v, t, st, extra) => `<button type="button" class="ovChip${st || ""}" data-act="${act}" data-v="${v}"${extra || ""}>${t}</button>`;
    const vs2 = (key, ok, v) => v == null ? "" : String(key) === String(v) ? (String(key) === String(ok) ? " ok" : " no") : String(key) === String(ok) ? " ok" : "";
    const row = (ask, chips) => `<div class="ovRow"><span class="ovAsk">${ask}</span>${chips}</div>`;
    if(q.tab === 1){
      if(id === "pick" || (id === "card" && false)){
        if(R.kind === "find") top("pick", row(`Which angle is ${ANG(R.nm)}?`, q.show.map((c, i) => chip("vote", i + 1, i + 1, vs2(i + 1, R.num, S.vote))).join("")));
        else top("pick", row("The shaded angle is", R.opts.map(n => chip("vote", n, `∠${n}`, vs2(n, R.nm, S.vote))).join("")));
      }
      else if(id === "corner" || id === "trace") top("nm", big(ANG(R.nm[0] + `<span class="cUnk">${R.nm[1]}</span>` + R.nm[2]), 1.6));
      else if(id === "back") top("nm", big(`${ANG(R.nm)} = ${ANG(R.other)}`, 1.5));
      else if(id === "one") top("nm", `<div class="ovRow"><span class="verdict ${R.one ? "eq" : "ne"}">${R.one ? `∠${R.T.v} is enough here` : `∠${R.T.v} could be any of these`}</span></div>`);
      else if(id === "marks") top("nm", big(R.fig.par.length ? `<span class="cC">AB ∥ CD</span>` : `<span class="cC">OE ⊥ AB</span>`, 1.5));
    }
    if(q.tab === 2){
      if(id === "pred") top("pred", row("Together they make", ["right", "line", "turn"].map(v => chip("vote", v, TNAME[v], vs2(v, R.kind, S.vote))).join("")));
      const T = R.total, terms = R.parts.map((p, i) => { const j = R.parts.slice(0, i).filter((v, m) => !R.x.includes(m)).length; return R.x.includes(i) ? LV("x", "cUnk") : CP(j, p + "°"); }).join(" + ");
      if(id === "sum") top("eq", big(`${terms} = ${T}°`));
      if(id === "two") top("eq", big(`2${LV("x", "cUnk")} = ${T}° − ${R.ks}° = ${T - R.ks}°`));
      if(id === "x") top("eq", big(R.two ? `${LV("x")} = ${T - R.ks}° ÷ 2 = <span class="cAns">${HIDE("v:x", R.val + "°")}</span>` : `${LV("x")} = ${T}° − ${R.ks}° = <span class="cAns">${HIDE("v:x", R.val + "°")}</span>`));
      if(id === "word") top("eq", `<div class="ovRow"><span class="rsn">${R.kind === "right" ? "Complementary angles add to 90°" : "Supplementary angles add to 180°"}</span></div>`);
      if(id === "drag"){
        const p = S.live && S.live.tab === 2 ? S.live.parts : R.parts, max = R.kind === "right" ? 4 : 6;
        side("drag", cardWrap(`<div class="ovNote">${cap1(TNAME[R.kind])}</div><div class="liveBig">${p.map((v, i) => CP(i, v + "°")).join(" + ")} = <b>${T}°</b></div><div class="ovBtns">${chip("less", "", "− angle", "", p.length <= 2 ? " disabled" : "")}${chip("more", "", "+ angle", "", p.length >= max ? " disabled" : "")}${chip("reset", "", "Start again")}</div>`), G.u * 8);
      }
    }
    if(q.tab === 3){
      if(R.kind === "bent"){
        if(id === "pred") top("pred", row(`Is ${LV("x", "cUnk")} = ${R.g}°?`, chip("vote", "yes", "Yes", vs2("yes", "no", S.vote)) + chip("vote", "no", "No", vs2("no", "no", S.vote))));
        if(id === "ext") top("v", `<div class="ovRow"><span class="verdict ne">DOC isn't a straight line</span></div>`);
        if(id === "x") top("v", big(`${LV("x")} = 180° − ${R.w}° = <span class="cAns">${HIDE("v:x", R.x + "°")}</span>`));
        if(id === "rule") top("v", `<div class="ovRow"><span class="rsn">Vertically opposite angles are equal when two straight lines cross.</span></div>`);
      } else {
        if(id === "pred") top("pred", row(`The same size as ${R.val}°:`, ["x", "y", "z"].map(v => chip("vote", v, LV(v), vs2(v, "x", S.vote))).join("")));
        if(id === "half") top("v", `<div class="ovRow"><span class="rsn">${RS.vert.full}</span></div>`);
        if(id === "why") top("v", big(`${CP(1, `${R.val}° + ${LV("y")} = 180°`)} &nbsp; ${CP(2, `${LV("x")} + ${LV("y")} = 180°`)}`, 1.15));
        if(id === "y") top("v", big(`${LV("y")} = 180° − ${R.val}° = ${HIDE("v:y", R.sup + "°")}`));
        if(id === "z") top("v", big(`${R.val}° + ${R.sup}° + ${R.val}° + ${R.sup}° = 360°`, 1.15));
        if(id === "drag"){
          const g = S.live && S.live.tab === 3 ? S.live.g : R.g;
          side("drag", cardWrap(`<div class="ovNote">Vertically opposite</div><div class="liveBig">${CP(0, `${g}° = ${g}°`)}<br>${CP(1, `${180 - g}° = ${180 - g}°`)}</div><div class="ovNote" style="margin-top:.35em">Side by side: ${g}° + ${180 - g}° = 180°</div>${g === 90 ? `<div class="verdict eq">All four are right angles: AB ⊥ CD</div>` : ""}<div class="ovBtns">${chip("reset", "", "Start again")}</div>`), G.u * 9);
        }
      }
    }
    if(q.tab === 4 || q.tab === 5){
      const co = R.pair === "coint", nmA = cap1(PNM[R.pair]);
      if(q.tab === 4){
        if(id === "pred") top("pred", row("This pair is", PORD.map(p => chip("vote", p, PNM[p], vs2(p, R.pair, S.vote))).join("")));
        if(id === "where") top("nm", `<div class="ovRow"><span class="rsn">${nmA} angles: ${PSAY[R.pair]}</span></div>`);
        if(id === "can"){ const v = S.votes.can; top("can", row(`${LV("x", "cUnk")} is`, [[String(R.g), R.g + "°"], [String(180 - R.g), 180 - R.g + "°"], ["no", "we can't find it"]].map(([a, t]) => chip("can", a, t, vs2(a, "no", v))).join(""))); }
        if(id === "nopar") top("nm", `<div class="ovRow"><span class="verdict ne">Not marked parallel: we can't find x</span></div>`);
        if(id === "par") top("nm", big(`<span class="cC">AB ∥ CD</span>`, 1.4));
        if(id === "line") top("nm", big(`${R.g}° + ${LV("x", "cUnk")} = 180°`));
        if(id === "x") top("nm", big(co ? `${LV("x")} = 180° − ${R.g}° = <span class="cAns">${HIDE("v:x", R.val + "°")}</span>` : `${LV("x")} = <span class="cAns">${HIDE("v:x", R.val + "°")}</span>`));
      } else {
        if(id === "pred") top("pred", row(`Is AB ∥ CD?`, chip("vote", "yes", "Yes", vs2("yes", R.yes ? "yes" : "no", S.vote)) + chip("vote", "no", "No", vs2("no", R.yes ? "yes" : "no", S.vote))));
        if(id === "where") top("nm", `<div class="ovRow"><span class="rsn">${nmA} angles: ${PSAY[R.pair]}</span></div>`);
        if(id === "if") top("nm", big(co ? `${R.a}° + ${R.b}° = ${R.sum}°` : R.yes ? `${R.a}° = ${R.b}°` : `${R.a}° ≠ ${R.b}°`, 1.5));
        if(id === "so" || id === "out") top("nm", `<div class="ovRow"><span class="verdict ${R.yes ? "eq" : "ne"}">${R.yes ? "AB ∥ CD" : "AB and CD are not parallel"}</span></div>`);
      }
      if(id === "tilt"){
        const L = S.live && S.live.tab === q.tab ? S.live : R, a = sizeAt(R.sp, L.hA, L.T), b = sizeAt(R.sq, L.hC, L.T), par = L.hA === L.hC, s = a + b, [g, x] = R.top ? [a, b] : [b, a];
        side("tilt", cardWrap(`<div class="ovNote">${nmA} angles</div><div class="liveBig">${co ? `${CP(0, g + "°")} + ${CP(1, x + "°")} = ${par ? `<b>${s}°</b>` : `<span class="bad">${s}°</span>`}` : `${CP(0, g + "°")} ${par ? "<b>=</b>" : `<span class="bad">≠</span>`} ${CP(1, x + "°")}`}</div>` +
          `<div class="verdict ${par ? "eq" : "ne"}">${par ? "AB ∥ CD" : "AB and CD are not parallel"}</div><div class="ovBtns">${chip("parallel", "", "Make them parallel", "", par ? " disabled" : "")}${chip("reset", "", "Start again")}</div>`), G.u * 9);
      }
    }
    if(q.tab === 6){
      const ch = R.chain, cur = ch.findIndex((c, i) => id === "r" + i || id === "s" + i), E = R.eqn;
      if(id === "given") top("task", `<div class="ovRow"><span class="ovAsk">${R.words}</span><span class="ovTask">${R.ask}</span></div>`);
      else if(cur >= 0 && id === "r" + cur){
        const c = ch[cur];
        top("why", row(E ? "Which reason connects the two angles?" : `Which reason gives ${NAMEH(c.name)}?`, c.opts.map(r => chip("why", r, RS[r].t, vs2(r, c.r, S.votes[cur]), ` data-i="${cur}"`)).join("")));
      }
      else if(cur >= 0) top("why", E ? big(ALG(E.eq), 1.35) : `<div class="ovRow"><span class="rsn">${RS[ch[cur].r].full}</span></div>`);
      else if(E && /^e\d/.test(id)) top("why", big(ALG(E.steps[+id.slice(1)].h), 1.45));
      else if(id === "chain"){
        const last = ch.filter(c => R.find.includes(c.name));
        top("task", E ? big(`${ALG(E.chk)} <span class="cAns">✓</span>`, 1.3) : `<div class="ovRow"><span class="ovAsk">${R.ask}</span><span class="verdict eq">${last.map(c => `${c.name} = ${c.val}°`).join(", ")}</span></div>`);
      }
    }
    return out;
  }

  const OVS = {};
  function renderOverlay(){
    const k = S.step, box = $("bOv"), u = G.u;
    const want = [];
    const prog = k === 0 ? 0 : S.pr >= 1 ? 1 : ease(S.pr);
    /* a line that stays the same from one step to the next stays put */
    const was = S.pr < 1 && k > 0 ? ovFor(k - 1) : [];
    ovFor(k).forEach(o => want.push([o, was.some(w => w.key === o.key && w.html === o.html) ? 1 : seg(prog, .35, 1)]));
    if(S.pr < 1 && k > 0){ const keysB = new Set(want.map(w => w[0].key)); ovFor(k - 1).forEach(o => { if(!keysB.has(o.key)) want.push([o, 1 - seg(prog, 0, .5)]); }); }
    const keep = new Set();
    want.forEach(([o, op]) => {
      keep.add(o.key);
      let el = OVS[o.key];
      if(!el){ el = document.createElement("div"); el.className = "ov"; box.appendChild(el); OVS[o.key] = el; el.dataset.sig = ""; }
      if(el.dataset.sig !== o.html){
        const rng = el.querySelector("input[type=range]");
        if(rng && document.activeElement === rng && S.drag == null){
          /* keep the slider being used: only the parts marked data-dyn change */
          const t = document.createElement("div"); t.innerHTML = o.html; const nw = t.querySelectorAll("[data-dyn]");
          el.querySelectorAll("[data-dyn]").forEach((d, i) => { if(nw[i] && d.innerHTML !== nw[i].innerHTML) d.innerHTML = nw[i].innerHTML; });
        }
        else { el.innerHTML = o.html; el.dataset.sig = o.html; }
      }
      let style;
      const sideToo = G.wide && want.some(w => w[0].place === KIND_SIDE), lw = G.W - G.cw - u * 1.2;
      if(o.place === KIND_TOP) style = sideToo ? `left:${(lw / 2 + u * .2).toFixed(0)}px;top:${(u * .35).toFixed(0)}px;transform:translateX(-50%);width:${Math.min(lw - 8, 900).toFixed(0)}px;` : `left:50%;top:${(u * .35).toFixed(0)}px;transform:translateX(-50%);width:${Math.min(G.W - 16, 900)}px;`;
      else if(G.wide) style = `right:${(u * .4).toFixed(0)}px;top:${(u * .5).toFixed(0)}px;width:${G.cw.toFixed(0)}px;`;
      else style = `left:8px;right:8px;bottom:${(u * .3).toFixed(0)}px;`;
      el.style.cssText = style + `opacity:${op.toFixed(3)};`;
      el.classList.toggle("on", !!o.on && op > .6);
    });
    Object.keys(OVS).forEach(key => { if(!keep.has(key)){ OVS[key].remove(); delete OVS[key]; } });
  }
  return {
      reset(){ lastSvg = ""; },
      get $(){ return $; },
      get ALG(){ return ALG; },
      get ANG(){ return ANG; },
      get ANSF(){ return ANSF; },
      get ANSL(){ return ANSL; },
      get CC(){ return CC; },
      get CIRC(){ return CIRC; },
      get CODE(){ return CODE; },
      get COL(){ return COL; },
      get CONF(){ return CONF; },
      get CP(){ return CP; },
      get D2R(){ return D2R; },
      get DEFQ(){ return DEFQ; },
      get DG(){ return DG; },
      get FAMS(){ return FAMS; },
      get FAM_NAME(){ return FAM_NAME; },
      get FIG(){ return FIG; },
      get FONTS(){ return FONTS; },
      get G(){ return G; },
      get HIDE(){ return HIDE; },
      get IDX(){ return IDX; },
      get KIND_SIDE(){ return KIND_SIDE; },
      get KIND_TOP(){ return KIND_TOP; },
      get LV(){ return LV; },
      get MC(){ return MC; },
      get MINUS(){ return MINUS; },
      get NAMEH(){ return NAMEH; },
      get NUM(){ return NUM; },
      get NUMK(){ return NUMK; },
      get OVS(){ return OVS; },
      get PAIRS(){ return PAIRS; },
      get PAR(){ return PAR; },
      get PF4(){ return PF4; },
      get PNM(){ return PNM; },
      get PORD(){ return PORD; },
      get PSAY(){ return PSAY; },
      get PT(){ return PT; },
      get PUR(){ return PUR; },
      get RAYS(){ return RAYS; },
      get RS(){ return RS; },
      get S(){ return S; },
      get SENT(){ return SENT; },
      get ST(){ return ST; },
      get SUP(){ return SUP; },
      get TABS(){ return TABS; },
      get TD(){ return TD; },
      get TNAME(){ return TNAME; },
      get TOTAL(){ return TOTAL; },
      get TPL(){ return TPL; },
      get TW(){ return TW; },
      get TWO(){ return TWO; },
      get UNKF(){ return UNKF; },
      get WHERE(){ return WHERE; },
      get WHY(){ return WHY; },
      get WL(){ return WL; },
      get add2(){ return add2; },
      get ang360(){ return ang360; },
      get angN(){ return angN; },
      get at(){ return at; },
      get atS(){ return atS; },
      get badgeS(){ return badgeS; },
      get bbox(){ return bbox; },
      get big(){ return big; },
      get blend(){ return blend; },
      get boxFor(){ return boxFor; },
      get boxOf(){ return boxOf; },
      get buildSteps(){ return buildSteps; },
      get cand(){ return cand; },
      get cap(){ return cap; },
      get cap1(){ return cap1; },
      get cardSVG(){ return cardSVG; },
      get cardWrap(){ return cardWrap; },
      get chainLine(){ return chainLine; },
      get chevS(){ return chevS; },
      get clamp(){ return clamp; },
      get cosD(){ return cosD; },
      get cross2(){ return cross2; },
      get declutter(){ return declutter; },
      get derive(){ return derive; },
      get dirS(){ return dirS; },
      get dirV(){ return dirV; },
      get dist(){ return dist; },
      get dot2(){ return dot2; },
      get dotS(){ return dotS; },
      get ease(){ return ease; },
      get esc(){ return esc; },
      get f1(){ return f1; },
      get fig1(){ return fig1; },
      get figBase(){ return figBase; },
      get figBend(){ return figBend; },
      get figBis(){ return figBis; },
      get figEqn(){ return figEqn; },
      get figFan(){ return figFan; },
      get figPerp(){ return figPerp; },
      get figPgram(){ return figPgram; },
      get figThree(){ return figThree; },
      get figTrap(){ return figTrap; },
      get figTwoP(){ return figTwoP; },
      get fitTo(){ return fitTo; },
      get frame(){ return frame; },
      get goodT(){ return goodT; },
      get handS(){ return handS; },
      get hdg(){ return hdg; },
      get hdlS(){ return hdlS; },
      get headsAt(){ return headsAt; },
      get hitQ(){ return hitQ; },
      get isInt(){ return isInt; },
      get isS(){ return isS; },
      get labSpot(){ return labSpot; },
      get lastStep(){ return lastStep; },
      get lastSvg(){ return lastSvg; },
      get layoutBoard(){ return layoutBoard; },
      get lerp(){ return lerp; },
      get lerp2(){ return lerp2; },
      get lin(){ return lin; },
      get linA(){ return linA; },
      get lnS(){ return lnS; },
      get make1(){ return make1; },
      get make2(){ return make2; },
      get make3(){ return make3; },
      get make4(){ return make4; },
      get make5(){ return make5; },
      get makeFam(){ return makeFam; },
      get makeQ(){ return makeQ; },
      get meet(){ return meet; },
      get mid(){ return mid; },
      get mul2(){ return mul2; },
      get nameOf(){ return nameOf; },
      get norm(){ return norm; },
      get okQ(){ return okQ; },
      get oneText(){ return oneText; },
      get ovFor(){ return ovFor; },
      get parLab(){ return parLab; },
      get pgS(){ return pgS; },
      get pick(){ return pick; },
      get plain(){ return plain; },
      get pose(){ return pose; },
      get ptLab(){ return ptLab; },
      get ptxS(){ return ptxS; },
      get qSig(){ return qSig; },
      get r1(){ return r1; },
      get r2(){ return r2; },
      get raSp(){ return raSp; },
      get radText(){ return radText; },
      get rayH(){ return rayH; },
      get raysAt(){ return raysAt; },
      get reasonText(){ return reasonText; },
      get reduceMotion(){ return reduceMotion; },
      get renderBoard(){ return renderBoard; },
      get renderOverlay(){ return renderOverlay; },
      get renderSprite(){ return renderSprite; },
      get resFor(){ return resFor; },
      get ringS(){ return ringS; },
      get rnd(){ return rnd; },
      get rotP(){ return rotP; },
      get rx(){ return rx; },
      get sameAngle(){ return sameAngle; },
      get save(){ return save; },
      get sc1(){ return sc1; },
      get sc2(){ return sc2; },
      get sc3(){ return sc3; },
      get sc3b(){ return sc3b; },
      get sc45(){ return sc45; },
      get sc6(){ return sc6; },
      get sceneAt(){ return sceneAt; },
      get secOf(){ return secOf; },
      get secS(){ return secS; },
      get seg(){ return seg; },
      get setTab(){ return setTab; },
      get shuffle(){ return shuffle; },
      get sinD(){ return sinD; },
      get sizeAt(){ return sizeAt; },
      get solveLin(){ return solveLin; },
      get split(){ return split; },
      get steep(){ return steep; },
      get steps1(){ return steps1; },
      get steps2(){ return steps2; },
      get steps3(){ return steps3; },
      get steps4(){ return steps4; },
      get steps5(){ return steps5; },
      get steps6(){ return steps6; },
      get sub1(){ return sub1; },
      get sub2(){ return sub2; },
      get sum(){ return sum; },
      get tipOf(){ return tipOf; },
      get transGeo(){ return transGeo; },
      get transPts(){ return transPts; },
      get tsp(){ return tsp; },
      get txS(){ return txS; },
      get txW(){ return txW; },
      get visLen(){ return visLen; },
      get vs(){ return vs; }
  };
})(HOOK);

/* @WS@ (the worksheets' banks start here) */
const r10 = x => Math.round(x * 1e9) / 1e9;
const rd = (x, dp) => { const f = Math.pow(10, dp); return Math.round(x * f + (x >= 0 ? 1e-9 : -1e-9)) / f; };
const vsN = x => { const r = Math.round(x * 100) / 100; return String(r).replace("-", "−"); };
/* a number as written: no trailing zeros, a real minus */
const V = x => String(r10(x)).replace("-", "−");
const MINUS = "−";
const UNIT = u => u ? `<span class="unitS">${u}</span>` : "";
const lc = s => s.charAt(0).toLowerCase() + s.slice(1);
const distinct = a => { const seen = new Set(); return a.filter(x => { const k = String(x).replace(/<[^>]+>/g, ""); if(seen.has(k)) return false; seen.add(k); return true; }); };
const NAMESP = ["Sam", "Mia", "Leo", "Ava", "Kai", "Zara", "Noah", "Isla", "Ravi", "Hana", "Tom", "Lily", "Jack", "Priya"];
const gcdN = (a, b) => { a = Math.abs(Math.round(a)); b = Math.abs(Math.round(b)); while(b){ [a, b] = [b, a % b]; } return a || 1; };
/* maths as HTML: letters in italics, a fraction stacked */
const XV = `<i class="mv cUnk">x</i>`;
const KV = `<i class="mv cK">k</i>`;
const LT = (l, cls) => `<i class="mv${cls ? " " + cls : ""}">${l}</i>`;
const FRH = (n, d) => `<span class="fr"><span class="fn">${n}</span><span class="fd">${d}</span></span>`;
const M = s => `<span class="eq">${s}</span>`;
const PTN = s => `<span class="ptN">${s}</span>`;               /* a point's name: upright capitals, as on the board */
const TRI = s => `<span class="nw">△${PTN(s)}</span>`;
const ANGN = s => `<span class="nw">∠${PTN(s)}</span>`;
const SIDEN = s => `<span class="nw">${PTN(s)}</span>`;
const DEG = v => `${vsN(v)}°`;
/* a name in a question: x, y, a, b in italics (pink), ∠ABC upright */
const NAMEQ = nm => /^[a-z]$/.test(nm) ? LT(nm, "cUnk") : nm.startsWith("∠") ? ANGN(nm.slice(1)) : nm;
const andJ = a => a.length <= 1 ? a.join("") : a.slice(0, -1).join(", ") + " and " + a[a.length - 1];

/* a name stays with its sign */
const NB = t => String(t).replace(/ ([=∥⊥]) /g, "\u00a0$1\u00a0");
const AC = ENG.ach;

/* =====================================================================
   THE TOOL'S OWN PICTURES, DRAWN SMALL: the tool's board for a question
   at one step (as its question card does), so the picture on the card is
   the picture the model starts from. The engine has one state; every
   picture is drawn when a paper is made, before any model is loaded, and
   the state is put back afterwards.
   o: maskV, scn: what it hides, as if it were the model before checking;
   over(E): something drawn on top (the angles a student can click)
   ===================================================================== */
let picDirty = false;
const TRANSIENT = { live:null, sweepA:null, drag:null, tw:null, vote:null };
const MODELSET = { pred:false, t6why:false };
function ePic(mq, R, stepId, o){
  o = o || {};
  const E0 = AC, S = E0.S, G = E0.G;
  const keepG = Object.assign({}, G), keepSet = Object.assign({}, S.set), keep = {};
  Object.keys(S).forEach(k => { if(k !== "set") keep[k] = S[k]; });
  Object.assign(S.set, MODELSET);
  S.q = mq; S.R = R || E0.derive(mq); Object.assign(S, TRANSIENT, { votes:{}, aux:!!o.aux });
  const W = o.W || 460, H = o.H || 270;
  const keepMQ = MQ; MQ = { settled:!!o.settled, maskV:o.maskV || null, scn:o.scn || null, scn2:o.scn || null };
  let out = "", over = "";
  try{
    E0.buildSteps();
    const k = stepId && E0.IDX[stepId] != null ? E0.IDX[stepId] : 0;
    Object.assign(G, { W, H, u:o.u || 14, wide:false, card:true, e:1 });
    S.step = k; S.pr = 1;
    const sp = E0.sceneAt(k), L = [[], [], [], [], []];
    ePic.sp = sp;
    sp.forEach(s => { if(s.t === "hdl") return; const h = E0.renderSprite(s); if(h) L[clamp(s.z == null ? 1 : s.z, 0, 4)].push(h); });
    out = L.map(a => a.join("")).join("");
    if(o.over) over = o.over(E0);
  } catch(e){ if(window.__ACQ_DEBUG__) console.error(e); out = ""; }
  MQ = keepMQ;
  Object.keys(G).forEach(k => { if(!(k in keepG)) delete G[k]; }); Object.assign(G, keepG); G.card = false;
  Object.keys(S.set).forEach(k => delete S.set[k]); Object.assign(S.set, keepSet);
  Object.keys(S).forEach(k => { if(k !== "set" && !(k in keep)) delete S[k]; }); Object.assign(S, keep);
  picDirty = true;
  if(!out) return "";
  /* trimmed to its ink */
  let vb = [0, 0, W, H];
  if(o.trim !== false && typeof document !== "undefined" && document.body){
    try{
      const host = document.createElement("div");
      host.style.cssText = "position:absolute;left:-9999px;top:0;width:" + W + "px;height:" + H + "px;visibility:hidden;pointer-events:none";
      host.innerHTML = `<svg class="pcPic ePic" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">${out}</svg>`;
      document.body.appendChild(host);
      const bb = host.firstChild.getBBox();
      host.remove();
      if(bb && bb.width > 20 && bb.height > 20){ const m = o.pad == null ? 8 : o.pad, x0 = Math.max(-20, bb.x - m), y0 = Math.max(-20, bb.y - m); vb = [x0, y0, Math.min(W + 20, bb.x + bb.width + m) - x0, Math.min(H + 20, bb.y + bb.height + m) - y0].map(v => Math.round(v * 10) / 10); }
    } catch(e){}
  }
  return `<svg class="pcPic ePic each" viewBox="${vb.join(" ")}" data-vw="${vb[2]}" data-vh="${vb[3]}" role="img" aria-label="${esc(o.aria || "The figure for this question")}">${out}${over}</svg>`;
}

/* =====================================================================
   READING A TYPED NUMBER — spaces, a comma or a narrow space for
   thousands, an ≈ or = in front, a unit after and a real minus are all
   fine; a scale factor can be a fraction (3/2), a mixed number (1 1/2,
   1½) or a decimal; a scale can be typed as 1 : 200 or just 200.
   ===================================================================== */
const CLEAN_MINUS = /[−–—]/g;
const VULG = { "½":[1, 2], "⅓":[1, 3], "⅔":[2, 3], "¼":[1, 4], "¾":[3, 4], "⅕":[1, 5], "⅖":[2, 5], "⅗":[3, 5], "⅘":[4, 5], "⅙":[1, 6], "⅚":[5, 6], "⅛":[1, 8], "⅜":[3, 8], "⅝":[5, 8], "⅞":[7, 8] };
const dpOfStr = s => { const i = s.indexOf("."); return i < 0 ? 0 : s.length - i - 1; };
const UNIT_RE = /(?:cm²|m²|mm²|km²|cm³|m³|cm2|m2|cm3|m3|km2|cm|mm|km|kL|mL|ml|L|kg|g|m|metres?|meters?|centimetres?|kilometres?|litres?|grams?|units?|sides?|triangles?|°|degrees?|times)$/i;
function readNum(raw){
  let s = String(raw == null ? "" : raw).replace(CLEAN_MINUS, "-").trim().replace(/^(?:≈|=|about|[a-z]\s*=|∠?[A-Z]{2,3}\s*=)\s*/i, "").replace(/^\$/, "").replace(/^×\s*/, "");
  if(!s) return { err:"empty" };
  /* a scale typed whole: 1 : 200 (or 1:200) */
  const sc = s.match(/^1\s*:\s*([\d.,\s\u00a0\u2009\u202f]+)$/);
  if(sc) s = sc[1];
  /* a unit after it, then thousands separators */
  let unit = "";
  const um = s.match(UNIT_RE); if(um){ unit = um[0]; s = s.slice(0, -unit.length).trim(); }
  s = s.replace(/(\d)[,\u00a0\u2009\u202f ](?=\d{3}(\D|$))/g, "$1");
  /* a vulgar fraction, alone or after a whole number: 1½ */
  const vm = s.match(/^(-?\d*)\s*([½⅓⅔¼¾⅕⅖⅗⅘⅙⅚⅛⅜⅝⅞])$/);
  if(vm){ const [n, d] = VULG[vm[2]], w = vm[1] === "" || vm[1] === "-" ? 0 : Math.abs(parseInt(vm[1], 10)), sg = vm[1].startsWith("-") ? -1 : 1; return { x:sg * (w + n / d), frac:true, fn:w * d + n, fd:d, dpW:9, str:s, unit }; }
  /* a mixed number: 1 1/2 */
  const mm = s.match(/^(-?\d+)\s+(\d+)\s*\/\s*(\d+)$/);
  if(mm){ const w = Math.abs(parseInt(mm[1], 10)), n = +mm[2], d = +mm[3]; if(d){ const sg = mm[1].startsWith("-") ? -1 : 1; return { x:sg * (w + n / d), frac:true, fn:w * d + n, fd:d, dpW:9, str:s, unit }; } }
  /* a fraction: 3/2 */
  const fm = s.match(/^(-?\d+(?:\.\d+)?)\s*\/\s*(\d+(?:\.\d+)?)$/);
  if(fm){ const a = parseFloat(fm[1]), b = parseFloat(fm[2]); if(b) return { x:a / b, frac:true, fn:a, fd:b, dpW:9, str:s, unit }; return { err:"num" }; }
  s = s.replace(/\s+/g, "");
  if(!/^-?(\d+\.?\d*|\.\d+)$/.test(s)) return { err:"num" };
  if(s.endsWith(".")) s = s.slice(0, -1);
  return { x:parseFloat(s.startsWith(".") ? "0" + s : s.replace(/^-\./, "-0.")), dpW:dpOfStr(s), str:s, unit };
}
const PARSE_MSG = { empty:"Type your answer first.", num:"Type a number, like 57 or 12.5.", vals:"Fill in every box first.", reasons:"Choose a reason as well.", rsOnly:"Choose a reason for every line.", name:"Write the angle’s name with letters from the figure, like ∠ABC.", cf:"Choose for every one, then check." };
/* =====================================================================
   QUESTIONS — the figures come from the teaching tool's own makers, or
   are built in the same format, with a chain of reasoning: each link has
   a value, a reason and the angles it uses. So the question, the answer,
   the working and the model can't disagree.

   An item: { cat, mq (the tool's question, or null), R (its figure and
   chain), stop (the last model step before checking), start (the step it
   opens on), maskV (values hidden until checked), scn (changes to the
   picture until then), scn2 (and after), only (the model's only steps), q, pic, steps:[one] }. A step is
     chain  a value and a reason for every row (the usual question); cant:
            it can also be answered "x can't be found",
     mc     a choice (words, lines of working, or angles to click),
     name   an angle's name to write with three letters,
     cf     several things to sort, a button for each row.
   ===================================================================== */
const stepOf = (cat, t, extra) => Object.assign({ t, cat, vals:[], first:null, last:false, marks:null, nudges:0, nudgeText:null, fixText:null, skipped:false, sel:null }, extra);
function itemOf(o, step){
  return { cat:o.cat, eng:o.mq ? "ach" : null, mq:o.mq || null, R:o.R || null, stop:o.stop, start:o.start || null, maskV:o.maskV || null, scn:o.scn || null, q:NB(o.q), pic:o.pic || "", steps:[step],
    view:o.view || "", key:o.key || "", same:!!o.same, after:!!o.after, tapG:o.tapG || null, stepT:o.stepT || null, aux:!!o.aux, sideBy:!!o.sideBy, only:o.only || null, scn2:o.scn2 || null, paper:o.paper || null };
}
const LVN = { sweet:0, mild:1, medium:2, spicy:3 };
const lvAt = (level, a) => a[LVN[level]];
const early = level => LVN[level] <= 1;
/* a choice: the right one first, shuffled (keep: in the order given). lines: the choices are lines of someone's working */
function MC(o){
  const raw = o.opts.map((h, i) => ({ h, ok:o.right != null ? i === o.right : i === 0, why:(o.whys || [])[i] || null }));
  const opts = o.keep ? raw : shuffle(raw);
  const it = itemOf(o, stepOf(o.cat, "mc", { opts, why:o.why, lines:!!o.lines }));
  const longest = Math.max(...opts.map(x => String(x.h).replace(/<[^>]+>/g, "").length));
  it.mcRow = !!o.row && longest <= 24; it.mcTwo = !!o.two;
  return it;
}
/* several things to sort. labs: [key, words] for each button; rows: [words, right key] */
const SORTQ = (o, rows, labs) => itemOf(Object.assign({}, o), stepOf(o.cat, "cf", { rows:(o.keep ? rows : shuffle(rows)).map(([h, a]) => ({ h, a })), labs, picks:{}, what:o.what || "row", nudge:o.nudge || "", why:o.why }));
/* a name to write: fig: the figure (its points), nm: the shaded angle's own name */
const NAMEIT = o => itemOf(o, stepOf(o.cat, "name", { fig:o.fig, nm:o.nm, one:o.one, val:"", why:o.why }));

/* ---------------- the reasons ---------------- */
const A_RS = Object.assign({}, AC.RS, {
  comp:{ t:"complementary angles add to 90°", full:"Complementary angles add to 90°.", w:() => "complementary angles" },
  supp:{ t:"supplementary angles add to 180°", full:"Supplementary angles add to 180°.", w:() => "supplementary angles" }
});
/* the wrong reasons to offer for each one */
const QCONF = Object.assign({}, AC.CONF, { comp:["supp", "point", "vert"], supp:["comp", "point", "vert"] });
/* as it reads on a button: a reason about parallel lines says so */
const PARR = { alt:1, corr:1, coint:1 };
const RSN = k => A_RS[k] ? A_RS[k].t + (PARR[k] ? ", parallel lines" : "") : k;
const RSS = k => A_RS[k] ? A_RS[k].t : k;
/* what each reason is for: said when it is chosen and doesn't fit */
const USEIT = {
  right:"it is for angles that make up a right angle",
  line:"it is for angles side by side along a straight line",
  point:"it is for all the angles round one point",
  vert:"it is for two angles opposite each other where two straight lines cross",
  alt:"it is for two angles between parallel lines, on opposite sides of the transversal",
  corr:"it is for two angles in the same position where a transversal crosses parallel lines",
  coint:"it is for two angles between parallel lines, on the same side of the transversal",
  adj:"it is for two angles side by side that make one bigger angle",
  comp:"complementary angles make a right angle",
  supp:"supplementary angles make a straight line"
};
/* the reasons fall into these groups in the results */
const RCAT = { right:"ag-right", line:"ag-line", point:"ag-point", vert:"ag-vert", alt:"ag-alt", corr:"ag-corr", coint:"ag-coint", adj:"ag-oth", comp:"ag-oth", supp:"ag-oth" };
const rcat = k => RCAT[k] || "ag-oth";
const NOPT = { sweet:2, mild:3, medium:4, spicy:4 };
/* the choices for one step: the right one, and wrong ones that aren't also right (avoid) */
/* noPar: there are no parallel lines in the figure, so a reason about them isn't worth offering */
function reasonOpts(rk, avoid, level, noPar){
  const bad = avoid || [], no = bad.concat(noPar ? Object.keys(PARR) : []), ok = k => k !== rk && !no.includes(k) && A_RS[k];
  const near = QCONF[rk].filter(ok), rest = shuffle(["line", "vert", "point", "right"]).filter(k => ok(k) && !near.includes(k)).concat(["adj", "alt", "corr"].filter(k => k !== rk && !bad.includes(k) && !near.includes(k)));
  return shuffle([rk].concat(level === "sweet" ? shuffle(near.slice(0, 2)) : near, rest).slice(0, NOPT[level]));
}

/* ---------------- words ---------------- */
/* a pronumeral in a sentence is italic */
const itX = s => String(s).replace(/(^|[^A-Za-z&;#<\/"=-])([xyz])(?![A-Za-z;>"=])/g, '$1<i class="mv">$2</i>').replace(/(\d)([xyz])(?![A-Za-z])/g, '$1<i class="mv">$2</i>');
const wq = s => NB(itX(s));
/* the working, one line for each step, the reason in brackets */
const solHTML = L => `<div class="sol">${L.map(h => `<div class="solL">${h}</div>`).join("")}</div>`;
const WHYQ = t => ` <span class="why">(${t})</span>`;
/* a line of working: name = expression = value (reason) */
const LINE = (name, expr, val, why) => `${AC.NAMEH(name)} = ${expr ? expr.replace(/(\d+(?:\.\d+)?)°/g, (m, d) => AC.DG(+d)) + " = " : ""}${AC.DG(val)}${why ? WHYQ(why) : ""}`;
const PARAB = "AB ∥ CD";
const cl = k => k === "corr" || k === "alt" || k === "coint";
/* the working of one of the tool's chains */
function linesOf(R){
  if(R.eqn){ const c = R.chain[0], E0 = R.eqn; return [`${AC.ALG(E0.eq)}${WHYQ(AC.reasonText(c.r, c.p))}`].concat(E0.steps.map(s => AC.ALG(s.h))); }
  const L = []; R.chain.forEach(c => { if(c.pre) L.push(c.pre.replace(/(^|[^A-Za-z])x(?![A-Za-z])/g, (m, a) => a + AC.LV("x"))); L.push(AC.chainLine(c)); }); return L;
}

/* ---------------- slips: a wrong angle that comes from a known mistake ----------------
   u: the angles the step uses; v: the answer */
const EQUALS = { vert:"Vertically opposite angles are equal: they don’t add to 180°.", alt:"Alternate angles on parallel lines are equal: they don’t add to 180°.", corr:"Corresponding angles on parallel lines are equal: they don’t add to 180°." };
function slipsFor(r, u, v){
  const out = [], add = (x, msg) => { if(x != null && isFinite(x) && x > 0 && Math.abs(x - v) > .03) out.push({ x, msg }); }, s = u.reduce((a, b) => a + b, 0), one = u.length === 1;
  if(EQUALS[r]){ add(180 - u[0], EQUALS[r]); add(90 - u[0], `${cap(EQUALS[r].split(":")[0])}.`); add(360 - u[0], `${cap(EQUALS[r].split(":")[0])}.`); }
  if(r === "coint"){ add(u[0], "Co-interior angles aren’t equal: on parallel lines they add to 180°."); add(90 - u[0], "Co-interior angles on parallel lines add to 180°, not 90°."); add(360 - u[0], "Co-interior angles on parallel lines add to 180°, not 360°."); }
  if(r === "line"){ if(one) add(u[0], "Angles side by side on a straight line aren’t equal unless both are 90°: they add to 180°."); add(360 - s, "360° is a full turn. Angles on a straight line add to 180°."); add(90 - s, "90° is a right angle. Angles on a straight line add to 180°."); }
  if(r === "right"){ add(180 - s, "180° is a straight line. These angles make a right angle, so they add to 90°."); if(one) add(u[0], "The two angles aren’t equal unless both are 45°: they add to 90°."); add(360 - s, "These angles make a right angle, so they add to 90°."); }
  if(r === "point"){ add(180 - s, "180° is only half a turn. Angles at a point add to 360°."); add(90 - s, "Angles at a point add to 360°."); if(one) add(u[0], "Angles at a point add to 360°."); }
  if(r === "adj" && u.length === 2){ add(Math.abs(u[0] - u[1]), "Put the two angles together: add them."); add(180 - s, "This angle is made of the other two, so add them."); add(360 - s, "This angle is made of the other two, so add them."); u.forEach(x => add(x, "That is only one part. This angle is made of two: add them.")); }
  if(["line", "right", "point"].includes(r) && !one){ const T = { line:180, right:90, point:360 }[r]; add(s, `That is the total of the angles you know. Take it away from ${T}°.`); u.forEach(x => add(T - x, `Take away all of the angles you know from ${T}°, not just one of them.`)); }
  if(r === "comp"){ add(180 - u[0], "That is the supplement. Complementary angles add to 90°."); add(u[0], "Complementary angles add to 90°: they aren’t equal unless both are 45°."); }
  if(r === "supp"){ add(90 - u[0], "That is the complement. Supplementary angles add to 180°."); add(u[0], "Supplementary angles add to 180°: they aren’t equal unless both are 90°."); add(360 - u[0], "Supplementary angles add to 180°, not 360°."); }
  return out;
}
/* ---------- a question to think about at each step ----------
   The model says it before checking; it is also the hint for a value that is wrong and isn't a known slip. */
const PARQ = p => `${p && p.par || "The lines are parallel"}, and another line crosses both. Where are the two angles? Between the lines, or not? The same side of the transversal, or opposite sides?`;
const HINTS = {
  vert:() => "Two straight lines cross here. Which angle is exactly opposite this one?",
  line:() => "Which angles sit side by side along a straight line, and what do they add to?",
  right:() => "Look at the right angle. Which angles make it up, and what do they add to?",
  point:() => "Turn through all of the angles round the point. How many degrees is that?",
  alt:PARQ, corr:PARQ, coint:PARQ,
  adj:() => "This angle is made of two smaller ones. Do you know them both?",
  comp:() => "What do two complementary angles add to?", supp:() => "What do two supplementary angles add to?"
};
const hintFor = c => HINTS[c.r] ? HINTS[c.r](c.p) : "What do you know now?";

/* ---------------- a value and a reason for every step ----------------
   o.rows: [{ key, name ("x", "∠BOD"), ans, unit, r, p, used:[angles], avoid, slips, hint, pre, st, eq… }]; o.why: the working (lines)
   o.cant: { no:true (it can't be found), why } = the second way to answer */
function CH(o){
  const level = o.level;
  const rows = o.rows.map(r => {
    if(r.eq) return Object.assign({ opts:reasonOpts(r.r, r.avoid, level, o.noPar) }, r);
    return { key:r.key || r.name, name:r.name, unit:r.unit == null ? "°" : r.unit, ans:r.ans, dp:null, r:r.r || null, p:r.p, st:!!r.st, pre:r.pre || "", hint:r.hint || (r.r ? hintFor(r) : ""),
      opts:r.r ? reasonOpts(r.r, r.avoid, level, o.noPar) : null, slips:(r.slips || []).concat(r.r && r.used ? slipsFor(r.r, r.used, r.ans) : []).filter(s => s.x > 0 && Math.abs(s.x - r.ans) > .03) };
  });
  const nR = rows.filter(r => !r.eq).length;
  const it = itemOf(Object.assign({ same:!!o.mq }, o, { q:o.q + (o.tail != null ? o.tail : nR > 1 ? " Work one step at a time, with a reason for each." : " Give the reason too.") }),
    stepOf(o.cat, "chain", { rows, vals:rows.map(() => ""), rsel:rows.map(() => null), esel:rows.map(() => null), emarks:null, efirst:null, vmarks:null, rmarks:null, rfirst:null, level, cant:o.cant || null, cantOn:false, why:() => solHTML(o.why()) }));
  it.lines = o.why; return it;
}
/* one of the tool's chains (tab 6), as a question. o: { cat, mq, R, level, q0 (words in front), aux } */
function CHAINQ(o){
  const R = o.R, ang = R.fig.ang, val = k => ang[k] ? ang[k].val : null, maskV = {};
  Object.keys(ang).forEach(k => { const A = ang[k]; if(A.show !== "given") maskV[k] = A.show === "x" ? A.name : "?"; });
  const rows = R.chain.map(c => {
    const u = c.uses.map(val), sl = [];
    /* two equal angles beside a known one: half of what is left */
    if(c.also){ sl.push({ x:180 - u[0], msg:"That is both of the equal angles together. Share it between the two." }, { x:u[0], msg:"The two angles marked x are equal to each other, not to the angle you know." }, { x:(360 - u[0]) / 2, msg:"Angles on a straight line add to 180°." }, { x:u[0] / 2, msg:"Take the angle you know away from 180° first. Then share what is left." }); }
    return { key:c.k, name:c.name, ans:c.val, r:c.r, p:c.p, used:c.also ? null : u, avoid:c.avoid, slips:sl, pre:c.pre && !c.also ? wq(c.pre) : "" };
  });
  const last = R.chain.length - 1;
  const it = CH({ cat:o.cat, level:o.level, noPar:!R.chain.some(c => cl(c.r)), mq:o.mq, R, rows, maskV, start:"given", stop:"s" + last, view:o.view || "Reason it out", key:o.key || R.fam, aux:o.aux, scn:o.scn,
    q:(o.q0 || "") + wq(`${R.words} ${R.ask}`), tail:o.tail, pic:ePic(o.mq, R, "given", { maskV, aux:o.aux, H:o.H || 285, scn:o.scn }), why:() => linesOf(R) });
  it.chainR = R;
  return it;
}
/* a figure of our own in the tool's tab 6 format */
function own6(fig, chain, o, q){
  const mq = Object.assign({ tab:6, fam:"own", m:false, rot:0 }, q || {});
  const f = Object.assign({ par:[], tick:[], ra:[], ang:{}, lab:Object.keys(fig.pts) }, fig); AC.pose(f, mq);
  const R = Object.assign({ tab:6, fam:"own", fig:f, chain, words:"", ask:"Find x.", find:["x"] }, o || {});
  return { mq, R };
}
/* ---------- angles to click: the same on the card and on the board ----------
   tapG(E): [{ V, a0, t, r, n (the number in a badge, if the tool hasn't drawn one) }] */
const dS = a => [Math.cos(a * Math.PI / 180), -Math.sin(a * Math.PI / 180)];
function secPath(V, a0, t, r){ const p = dS(a0), q = dS(a0 + t), f = v => v.toFixed(1); return `M${f(V[0])} ${f(V[1])}L${f(V[0] + p[0] * r)} ${f(V[1] + p[1] * r)}A${f(r)} ${f(r)} 0 ${t > 180 ? 1 : 0} 0 ${f(V[0] + q[0] * r)} ${f(V[1] + q[1] * r)}Z`; }
function tapSVG(L, sel, u){
  return L.map((s, i) => [s, i]).sort((a, b) => b[0].t - a[0].t).map(([s, i]) => {
    const m = dS(s.a0 + s.t / 2), d = s.bd || s.r * .62, b = [s.V[0] + m[0] * d, s.V[1] + m[1] * d], rr = u * .74;
    return `<g class="tapSec${sel === i ? " on" : ""}" data-tap="${i}"><path class="hit" d="${secPath(s.V, s.a0, s.t, s.hr || s.r * 1.35)}"/><path class="see" d="${secPath(s.V, s.a0, s.t, s.r)}"/>${s.n ? `<circle class="bd" cx="${b[0].toFixed(1)}" cy="${b[1].toFixed(1)}" r="${rr.toFixed(1)}"/><text class="bdT" x="${b[0].toFixed(1)}" y="${(b[1] + rr * .4).toFixed(1)}" font-size="${(rr * 1.2).toFixed(1)}" text-anchor="middle">${s.n}</text>` : ""}</g>`; }).join("");
}
/* the four angles at each crossing of the tool's tab 4 or 5 figure, in order round P then round Q */
const SECS = ["UR", "UL", "LL", "LR"];
function eightOf(E0){ const L = E0.G.lv, R = E0.S.R, u = E0.G.u, r = Math.min(u * 3.1, E0.dist(L.P, L.Q) * .42), out = [];
  [["p", L.P, R.hA], ["q", L.Q, R.hC]].forEach(([k, V, h]) => SECS.forEach(s => { const [a0, t] = E0.secOf(s, h, R.T); out.push({ k:k + s, V, a0, t, r }); })); return out; }
/* =====================================================================
   WHAT EVERY PAGE SHARES: a question of the tool's own, of a size that
   suits the level
   ===================================================================== */
const mult5 = v => v % 5 === 0;
/* try a maker until the question fits */
function tryQ(f, ok, n){ for(let i = 0; i < (n || 900); i++){ const q = f(); if(q && AC.okQ(q).ok && (!ok || ok(q))) return q; } return null; }
const PTS = s => PTN(s);
const AN = s => ANGN(s);
const degH = v => `${vsN(v)}°`;
/* ---------- the reasons that connect two angles at the crossings of a transversal ----------
   a, b: "pUR", "qLL" and so on. par: the lines are parallel. Returns the reasons that are true for the pair */
function linkOf(a, b, par){
  const [ka, sa] = [a[0], a.slice(1)], [kb, sb] = [b[0], b.slice(1)], out = [];
  if(ka === kb){ const opp = { UR:"LL", LL:"UR", UL:"LR", LR:"UL" }; if(sa === sb) return []; return opp[sa] === sb ? ["vert"] : ["line"]; }
  if(!par) return [];
  const [sp, sq] = ka === "p" ? [sa, sb] : [sb, sa];
  ["corr", "alt", "coint"].forEach(k => { if(AC.PAIRS[k].some(([x, y]) => x === sp && y === sq)) out.push(k); });
  return out;
}
/* a figure of parallel lines and a transversal, in the tool's tab 6 format. secs: { key:{ s:"pUR", show, name } } */
function transFig(T, secs, o){
  o = o || {}; const hC = o.hC || 0, geo = AC.transGeo(0, hC, T), pts = AC.transPts(geo), ang = {};
  Object.keys(secs).forEach(k => { const z = secs[k], [a, b] = AC.RAYS[z.s[0]][z.s.slice(1)]; ang[k] = { v:z.s[0].toUpperCase(), a, b, val:AC.sizeAt(z.s.slice(1), z.s[0] === "q" ? hC : 0, T), show:z.show, name:z.name }; });
  return { pts, lab:["A", "B", "C", "D", "E", "F"], lines:[["A", "P", "B"], ["C", "Q", "D"], ["E", "P", "Q", "F"]], par:o.par === false ? [] : [["A", "B", 1], ["C", "D", 1]], ang };
}
/* the crossing angle: whole, a multiple of 5 at Sweet, never close to 90° */
const crossT = (level, lo, hi) => { let t; do { t = rnd(lo || 45, hi || 135); if(level === "sweet") t = Math.round(t / 5) * 5; } while(Math.abs(t - 90) < 8); return t; };
/* how far a figure is turned at each level */
const turnBy = level => lvAt(level, [0, rnd(-10, 10), pick([-1, 1]) * rnd(12, 32), pick([-1, 1]) * rnd(15, 38)]);
/* =====================================================================
   NAMING AND ANGLES AT A POINT — the tool's tabs 1, 2 and 3: name an
   angle with three letters (choose the name at Sweet, write it from
   Mild), what the marks say, angles that make a right angle, a straight
   line or a full turn, lines that cross, and lines that only look as if
   they do.
   ===================================================================== */
const NAME3 = ["fig", "corner", "trace", "back"];
const V1 = "Name it", V2 = "Angles at a point", V3 = "Lines that cross";
/* ---------- names ---------- */
const nameFigs = level => lvAt(level, [["rays", "cross", "tri"], ["par", "cross", "tri", "rays"], ["par", "par", "rays", "cross"], ["par", "rays", "cross"]]);
const cornerWhy = R => `The middle letter is the corner. ${AN(R.nm)} has its corner at ${PTS(R.nm[1])}, and its arms go out to ${PTS(R.nm[0])} and ${PTS(R.nm[2])}.`;
function aFind(level){
  const figs = nameFigs(level), q = tryQ(() => AC.make1("find"), q => figs.includes(q.fig) && q.show.length === 4); if(!q) return null;
  const R = AC.derive(q), whys = q.show.map((c, i) => { if(i + 1 === R.num) return null; const n = AC.nameOf(R.fig.cand[c]); return `Angle ${i + 1} is ${AN(n)}${n[1] !== R.nm[1] ? `: its corner is at ${PTS(n[1])}` : ""}.`; });
  const tapG = E0 => E0.G.hits.slice().sort((a, b) => a.v - b.v).map(h => ({ V:h.V, a0:h.a0, t:h.t, r:h.rr, hr:h.r }));
  return MC({ cat:"an-find", mq:q, R, same:true, start:"fig", stop:"corner", view:V1, only:NAME3, tapG, key:"find" + q.fig,
    q:`Which angle is ${AN(R.nm)}? Click it, or choose its number.`, pic:ePic(q, R, "card", { H:290, over:E0 => tapSVG(tapG(E0), null, E0.G.u) }), opts:["1", "2", "3", "4"], right:R.num - 1, whys, keep:true, row:true, why:() => cornerWhy(R) });
}
/* a shaded angle to name: from four names at Sweet, written from Mild */
function nameQ1(level, ok){
  const figs = nameFigs(level); return tryQ(() => AC.make1("name"), q => {
    if(!figs.includes(q.fig)) return false; const R = AC.derive(q); if(ok && !ok(R, q)) return false;
    /* from Medium the angle has others inside it or beside it, so the corner's letter alone won't do */
    return LVN[level] < 2 || !R.one;
  });
}
function aName(level){
  const q = nameQ1(level); if(!q) return null;
  const R = AC.derive(q), pic = ePic(q, R, "card", { H:290 });
  if(level === "sweet") return MC({ cat:"an-name", mq:q, R, same:true, start:"fig", stop:"corner", view:V1, only:NAME3, key:"name" + q.fig, pic, q:"Which name fits the shaded angle?", opts:[R.nm].concat(R.opts.filter(o => o !== R.nm)).map(o => AN(o)), row:true,
    whys:[null].concat(R.opts.filter(o => o !== R.nm).map(o => o[1] !== R.nm[1] ? `${AN(o)} has its corner at ${PTS(o[1])}. The shaded angle’s corner is at ${PTS(R.nm[1])}.` : `${AN(o)} has the right corner, but its arms go to ${PTS(o[0])} and ${PTS(o[2])}.`)), why:() => cornerWhy(R) });
  return NAMEIT({ cat:"an-name", mq:q, R, same:true, start:"fig", stop:"corner", view:V1, only:NAME3, key:"name" + q.fig, pic, q:"Name the shaded angle with three letters.", fig:R.fig, nm:R.nm, one:R.one,
    why:() => `${cornerWhy(R)} ${AN(R.other)} is the same angle.` });
}
/* is one letter enough? */
function aOne(level){
  const yes = Math.random() < .5, q = tryQ(() => AC.make1("name"), q => AC.derive(q).one === yes && (yes ? q.fig === "tri" : q.fig !== "rays" || LVN[level] < 2)); if(!q) return null;
  const R = AC.derive(q), v = R.nm[1];
  return MC({ cat:"an-one", mq:q, R, same:true, start:"fig", stop:"corner", view:V1, only:["fig", "corner", "one"], key:"one", pic:ePic(q, R, "card", { H:290 }), q:`Could we just call the shaded angle ${AN(v)}?`,
    opts:yes ? [`Yes: only one angle has its corner at ${PTS(v)}`, `No: more than one angle has its corner at ${PTS(v)}`, "No: an angle’s name always needs three letters"] : [`No: more than one angle has its corner at ${PTS(v)}`, `Yes: ${PTS(v)} is its corner`, `Yes: only one angle has its corner at ${PTS(v)}`],
    whys:yes ? [null, `Look at ${PTS(v)} again.`, "One letter will do when there is only one angle at that corner."] : [null, `${PTS(v)} is its corner, but it is the corner of other angles too.`, `Look at ${PTS(v)} again.`],
    why:() => yes ? `There is only one angle at ${PTS(v)}, so ${AN(v)} says which angle we mean.` : `There is more than one angle at ${PTS(v)}, so ${AN(v)} doesn’t say which one we mean. ${AN(R.nm)} does.` });
}
/* what the marks say */
function aMarks(level){
  const par = Math.random() < .5, q = tryQ(() => AC.make1("name"), q => par ? q.fig === "par" : q.fig === "cross" && q.e); if(!q) return null;
  const R = AC.derive(q), say = early(level), w = (s, t) => `<span class="nw">${s}</span>${say ? ` (${t})` : ""}`, scn = { skip:["T", "TL"] };
  return MC({ cat:"an-marks", mq:q, R, same:true, start:"fig", stop:"fig", only:["fig", "marks"], key:"marks" + (par ? "p" : "r"), pic:ePic(q, R, "card", { H:290, scn }), scn, view:V1, q:"What do the marks on this figure tell us?", two:!say,
    opts:par ? [w("AB ∥ CD", "AB is parallel to CD"), w("AB = CD", "AB and CD are the same length"), w("AB ⊥ CD", "AB is perpendicular to CD"), w("EF ∥ AB", "EF is parallel to AB")]
      : [w("OE ⊥ AB", "OE is perpendicular to AB"), w("OE ∥ AB", "OE is parallel to AB"), w("OE = AB", "OE and AB are the same length"), w("CD ⊥ AB", "CD is perpendicular to AB")],
    whys:par ? [null, "Equal lengths are marked with small dashes across the lines, not with arrowheads.", "⊥ means at right angles. A small square marks a right angle.", "The arrowheads are on AB and CD, not on EF."] : [null, "Arrowheads mark parallel lines. This is a small square.", "Equal lengths are marked with small dashes across the lines.", "The small square is between OE and AB, not at CD."],
    why:() => par ? `Matching arrowheads mean the lines are parallel: ${NB("AB ∥ CD")}.` : `The small square marks a right angle between OE and AB: ${NB("OE ⊥ AB")}.` });
}

/* ---------- angles at a point ---------- */
const GSAY = R => { const L = R.L; return R.kind === "line" ? `${L[0]}O${L[L.length - 1]} is a straight line. ` : R.kind === "right" ? `${AN(L[0] + "O" + L[L.length - 1])} is a right angle. ` : ""; };
const TMAKE = { right:"A right angle, 90°", line:"A straight line, 180°", turn:"A full turn, 360°" };
/* what do they make together? */
function pMake(level){
  const kind = pick(["right", "line", "line", "turn"]), q = tryQ(() => AC.make2(kind), q => q.x.length === 1 && q.parts.length >= (kind === "right" ? 2 : 3)); if(!q) return null;
  const R = AC.derive(q), k = Object.keys(TMAKE);
  return MC({ cat:"an-make", mq:q, R, same:true, start:"fig", stop:"turn", scn:{ skip:["totL"] }, view:V2, only:["fig", "turn"], key:"make", pic:ePic(q, R, "card", { H:280 }), q:"Put together, what do the marked angles make?", opts:k.map(z => TMAKE[z]), right:k.indexOf(kind), keep:true, why:() => A_RS[R.r].full });
}
/* round a point, do some of the angles make a straight line on their own? Then that reason would work too */
const halfTurn = q => { const p = q.parts, n = p.length; for(let i = 0; i < n; i++){ let s = 0; for(let j = 0; j < n - 1; j++){ s += p[(i + j) % n]; if(Math.abs(s - 180) < 4) return true; } } return false; };
/* find x: a value and its reason */
function pMiss(level, kind0, two){
  const kind = kind0 || pick(["line", "turn", "right"]), n0 = { right:[2, 2, 3, 3], line:[2, 3, 3, 3], turn:[3, 3, 4, 4] }[kind][LVN[level]], eq = !!two;
  const q = tryQ(() => AC.make2(kind), q => q.x.length === (eq ? 2 : 1) && (q.parts.length === n0 || (eq && q.parts.length >= 3) || (level === "mild" && kind === "turn" && q.parts.length === 2)) && (level !== "sweet" || q.parts.every(mult5)) && !(kind === "turn" && halfTurn(q)), 6000); if(!q) return null;
  const R = AC.derive(q), T = R.total, r = R.r, ks = R.ks, terms = R.parts.map((p, i) => R.x.includes(i) ? AC.LV("x", "cUnk") : AC.DG(p)).join(" + ");
  const slips = eq ? [{ x:T - ks, msg:`That is both of the angles marked ${LT("x")} together. Share it equally.` }, { x:ks / 2, msg:`Take the angles you know away from ${T}° first. Then share what is left.` }] : [];
  const reflex = kind === "turn" && R.n === 2;
  return CH({ cat:eq ? "an-two" : "an-miss", level, noPar:true, mq:q, R, maskV:{ x:"x" }, start:"fig", stop:"turn", scn:{ skip:["totL"] }, view:V2, key:"miss" + kind + (eq ? 2 : ""), pic:ePic(q, R, "card", { H:280 }),
    q:`${GSAY(R)}${eq ? `The two angles marked ${LT("x")} are equal. ` : ""}Find ${LT("x")}${reflex && R.val > 180 ? ", the bigger angle" : ""}.`,
    rows:[{ name:"x", ans:R.val, r, used:eq ? null : R.known, slips }], why:() => eq ? [`${terms} = ${T}°${WHYQ(A_RS[r].w())}`, `2${AC.LV("x")} = ${T}° − ${AC.DG(ks)} = ${AC.DG(T - ks)}`, `${AC.LV("x")} = ${AC.DG(R.val)}`]
      : [`${terms} = ${T}°${WHYQ(A_RS[r].w())}`, `${AC.LV("x")} = ${T}° − ${AC.DG(ks)} = ${AC.DG(R.val)}`] });
}
/* complementary and supplementary, in words */
function pComp(level){
  const c = Math.random() < .5, T = c ? 90 : 180; let a; do { a = rnd(12, T - 12); if(level === "sweet") a = Math.round(a / 5) * 5; } while(a === T / 2 || (level !== "sweet" && a % 10 === 0));
  const w = c ? "complementary" : "supplementary", n = c ? "complement" : "supplement", ask = Math.random() < .5;
  return CH({ cat:"an-comp", level, noPar:true, key:"comp", q:ask ? `${LT("x")} and ${a}° are ${w} angles. Find ${LT("x")}.` : `${LT("x")} is the ${n} of ${a}°. Find ${LT("x")}.`, rows:[{ name:"x", ans:T - a, r:c ? "comp" : "supp", used:[a] }],
    why:() => [LINE("x", `${T}° − ${a}°`, T - a, `${w} angles`)] });
}
function pSort(level){
  const mk = T => { let a; do { a = rnd(14, T - 14); } while(Math.abs(a - T / 2) < 3); return [a, T - a]; };
  const c = mk(90), s = mk(180), odd = pick([[() => { const a = rnd(35, 80); return [a, 100 - a > 5 ? 100 - a : 110 - a]; }], [() => { const a = rnd(60, 150); return [a, 200 - a]; }], [() => { const a = rnd(110, 200); return [a, 360 - a]; }]])[0]();
  const c2 = mk(90), s2 = mk(180), row = ([a, b]) => `${a}° and ${b}°`, rows = [[row(c), "c"], [row(s), "s"], [row(odd), "n"], pick([[row(c2), "c"], [row(s2), "s"]])];
  if(new Set(rows.map(r => r[0])).size < 4) return null;
  return SORTQ({ cat:"an-sort", key:"sort", q:"Complementary, supplementary or neither? Choose for each pair.", what:"pair", nudge:"Add each pair.", why:() => `Complementary angles add to 90°: ${row(c)}. Supplementary angles add to 180°: ${row(s)}. ${cap(row(odd))} add to ${odd[0] + odd[1]}°, so they are neither.` }, rows, [["c", "Complementary"], ["s", "Supplementary"], ["n", "Neither"]]);
}

/* ---------- lines that cross ---------- */
const crossQ = (level, i) => tryQ(() => AC.make3("cross"), q => (level !== "sweet" || mult5(q.g)) && (i == null || q.i === i));
/* click the angle that is vertically opposite */
function vTap(level){
  const q = crossQ(level); if(!q) return null;
  q.h = rnd(-14, 14); const R = AC.derive(q), order = shuffle([1, 2, 3]), names = ["y", "x", "z"];          /* going round from the given angle: y, x, z */
  const at = j => order[(j - q.i + 4) % 4 - 1], num = { y:at((q.i + 1) % 4), x:at((q.i + 2) % 4), z:at((q.i + 3) % 4) };
  const scn = { skip:["s*L"], say:{}, col:{} }; for(let j = 0; j < 4; j++){ scn.say["s" + j + "L"] = ""; if(j !== q.i) scn.col["s" + j] = { c:"#94a3b8", fillA:"rgba(148,163,184,.12)" }; }
  scn.skip = [];
  const tapG = E0 => names.map(n => { const h = E0.G.hits.find(z => z.v === n); return { V:h.V, a0:h.a0, t:h.t, r:h.rr, hr:h.r, n:num[n], id:num[n] }; }).sort((a, b) => a.id - b.id);
  return MC({ cat:"an-vert", mq:q, R, same:true, start:"fig", stop:"fig", scn, view:V3, only:["fig", "half"], tapG, key:"vtap", q:"AB and CD are straight lines. Which angle is <b>vertically opposite</b> the blue angle? Click it, or choose its number.",
    pic:ePic(q, R, "card", { H:280, scn, over:E0 => tapSVG(tapG(E0), null, E0.G.u) }), opts:["1", "2", "3"], right:num.x - 1, keep:true, row:true,
    whys:[1, 2, 3].map(n => n === num.x ? null : `Angle ${n} is beside the blue angle: together they make a straight line.`), why:() => "Vertically opposite angles are opposite each other where two straight lines cross. They share only the corner." });
}
/* one angle given: find the others, n of them */
function vVert(level, n){
  const q = crossQ(level); if(!q) return null;
  const R = AC.derive(q), g = R.val, s = R.sup, only = n === 1 && Math.random() < .4;
  const X = { key:"x", name:"x", ans:g, r:"vert", used:[g] }, Y = { key:"y", name:"y", ans:s, r:"line", used:[g] }, Z = { key:"z", name:"z", ans:s, r:"vert", used:[s], avoid:["line", "point"] };
  const rows = only ? [Y] : [X, Y, Z].slice(0, n), W = { x:LINE("x", "", g, "vertically opposite angles"), y:LINE("y", `180° − ${g}°`, s, "angles on a straight line"), z:LINE("z", "", s, "vertically opposite angles") };
  const names = rows.map(r => LT(r.name));
  /* only the letters the question asks for are on the figure */
  const say = {}; ["x", "y", "z"].forEach(k => { if(!rows.some(r => r.name === k)) say["s" + R.idx[k] + "L"] = ""; });
  const col = {}; ["x", "y", "z"].forEach(k => { if(!rows.some(r => r.name === k)) col["s" + R.idx[k]] = { c:"#cbd5e1", fillA:"rgba(255,255,255,0)" }; });
  const scn = { say, col }, only2 = only ? ["fig", "y"] : ["fig", "half"].concat(n > 1 ? ["why", "y"] : [], n > 2 ? ["z"] : []);
  return CH({ cat:"an-cross", level, noPar:true, mq:q, R, maskV:{ x:"x", y:"y", z:"z" }, scn, scn2:scn, only:only2, start:"fig", stop:only ? "fig" : "half", view:V3, key:"cross" + n, pic:ePic(q, R, "card", { H:280, scn }), q:`AB and CD are straight lines that cross. Find ${andJ(names)}.`, rows, why:() => rows.map(r => W[r.name]) });
}
/* the sum of two vertically opposite angles is given (Spicy) */
function vSum(level){
  const q = crossQ(level, 0); if(!q) return null;
  const R = AC.derive(q), g = R.val, s = R.sup, scn = { say:{ s0L:"", s1L:"", s2L:"", s3L:"" }, col:{} }; [0, 1, 2, 3].forEach(i => { scn.col["s" + i] = i % 2 ? { c:"#cbd5e1", fillA:"rgba(255,255,255,0)" } : { c:"#2563eb", fillA:"rgba(37,99,235,.16)" }; });
  return CH({ cat:"an-cross", level, noPar:true, mq:q, R, scn, only:["fig", "half", "y"], start:"fig", stop:"fig", view:V3, key:"vsum", pic:ePic(q, R, "card", { H:280, scn }), q:`AB and CD are straight lines that cross. The two shaded angles add to ${2 * g}°. Find the size of one shaded angle, then the size of one of the other two.`,
    rows:[{ key:"a", name:"one shaded angle", ans:g, r:"vert", slips:[{ x:2 * g, msg:"That is both of them together. They are equal, so share it between the two." }, { x:180 - g, msg:"The two shaded angles are equal, and together they are the total you are given." }, { x:180 - 2 * g, msg:"The two shaded angles are equal: share their total between the two." }], hint:"The two shaded angles are opposite each other, so how do their sizes compare?" },
      { key:"b", name:"one of the others", ans:s, r:"line", used:[g] }], why:() => [`${AC.DG(2 * g)} ÷ 2 = ${AC.DG(g)}${WHYQ("vertically opposite angles")}`, `180° − ${AC.DG(g)} = ${AC.DG(s)}${WHYQ("angles on a straight line")}`] });
}
/* four arms, but one "line" bends */
function vBent(level){
  const q = tryQ(() => AC.make3("bent"), q => Math.abs(q.d) <= (level === "spicy" ? 16 : 22) && Math.abs(q.d) >= 12); if(!q) return null;
  const R = AC.derive(q);
  return CH({ cat:"an-bent", level, noPar:true, mq:q, R, maskV:{ x:"x" }, start:"fig", stop:"ext", view:V3, key:"bent", pic:ePic(q, R, "card", { H:280 }), q:`AB is a straight line. Find ${LT("x")}.`,
    stepT:{ ext:["Is it a straight line?", "AB is a straight line. Is DOC? Carry DO on past O and see."] },
    rows:[{ name:"x", ans:R.x, r:"line", used:[R.w], slips:[{ x:R.g, msg:`${LT("x")} looks as if it is vertically opposite ${R.g}°, but DOC isn’t a straight line: it bends at O.` }] }],
    why:() => [`${AC.LV("x", "cUnk")} + ${AC.DG(R.w)} = 180°${WHYQ("angles on a straight line")}`, `${AC.LV("x")} = 180° − ${AC.DG(R.w)} = ${AC.DG(R.x)}`] });
}

/* ---------- in context: sketch it first ---------- */
function kCtx(level, i0){
  const K = [
    () => { const a = rnd(96, 134); return { q:`A laptop sits on a table. Its screen is open at ${a}° to the keyboard. What is the angle between the back of the screen and the table behind it?`, ans:180 - a, r:"line", u:[a], w:"the angle", l:`180° − ${a}°` }; },
    () => { let a, b, c; do { a = rnd(4, 9) * 10; b = rnd(8, 19) * 5; c = rnd(8, 21) * 5; } while(360 - a - b - c < 40 || new Set([a, b, c]).size < 3); return { q:`A pizza is cut from its centre. Slices of ${a}°, ${b}° and ${c}° have been eaten. What is the angle of the part that is left?`, ans:360 - a - b - c, r:"point", u:[a, b, c], w:"the angle", l:`360° − ${a}° − ${b}° − ${c}°` }; },
    () => { const a = rnd(24, 68); return { q:`Two straight blades cross at the screw of a pair of scissors. The blades are open at ${a}°. What is the angle between the two handles?`, ans:a, r:"vert", u:[a], w:"the angle", l:"" }; },
    () => { const a = rnd(23, 67); return { q:`A door is hinged in the corner of a room, where two walls meet at a right angle. The door is ${a}° from one wall. What is its angle to the other wall?`, ans:90 - a, r:"right", u:[a], w:"the angle", l:`90° − ${a}°` }; },
    () => { let a; do { a = rnd(48, 132); } while(Math.abs(a - 90) < 9); return { q:`Two straight roads cross. The angle at one corner is ${a}°. What is the angle at the corner next to it?`, ans:180 - a, r:"line", u:[a], w:"the angle", l:`180° − ${a}°` }; },
    () => { let a, b; do { a = rnd(105, 140); b = rnd(100, 145); } while(a === b || 360 - a - b < 85); return { q:`Three blades of a wind turbine meet at the centre. A child’s drawing shows two of the angles between them as ${a}° and ${b}°. What is the third angle?`, ans:360 - a - b, r:"point", u:[a, b], w:"the angle", l:`360° − ${a}° − ${b}°` }; }
  ];
  const i = i0 == null ? rnd(0, K.length - 1) : i0, z = K[i]();
  return CH({ cat:"an-ctx", level, noPar:true, key:"ctx" + i, q:`${z.q} Sketch it first.`, tail:" Give the reason too.", rows:[{ key:"a", name:z.w, ans:z.ans, r:z.r, used:z.u }], why:() => [`${z.l ? z.l.replace(/(\d+)°/g, (m, d) => AC.DG(+d)) + " = " : ""}${AC.DG(z.ans)}${WHYQ(A_RS[z.r].w())}`] });
}

/* ---------- spot the mistake ---------- */
const CLAIM = (who, t) => `<span class="claim">${who} says: “${t}”</span>`;
function aMis(level, k0){
  const who = pick(NAMESP), kinds = lvAt(level, [["name", "beside", "total"], ["name", "beside", "total", "comp"], ["beside", "bent", "comp", "one"], ["bent", "one", "beside", "part"]]), k = k0 || pick(kinds), base = { cat:"an-mis", key:"mis" + k };
  if(k === "name"){
    const q = nameQ1("mild"); if(!q) return null; const R = AC.derive(q), n = R.nm, bad = n[1] + n[0] + n[2];
    return MC(Object.assign(base, { mq:q, R, same:true, start:"fig", stop:"fig", only:NAME3, view:V1, pic:ePic(q, R, "card", { H:280 }), q:`${CLAIM(who, `The shaded angle is ${AN(bad)}.`)}What should ${who} change?`,
      opts:[`Put the corner’s letter in the middle: ${AN(n)}`, "Nothing: the letters can go in any order", "Put the letters in alphabetical order", "Use one letter: angles never need three"], whys:[null, `The middle letter is the corner. ${AN(bad)} would have its corner at ${PTS(bad[1])}.`, "The order comes from the figure, not from the alphabet.", "One letter works only when there is one angle at that corner."], why:() => cornerWhy(R) }));
  }
  if(k === "beside"){
    const q = crossQ(level), R = q && AC.derive(q); if(!R) return null; const g = R.val, scn = { say:{ ["s" + R.idx.x + "L"]:"", ["s" + R.idx.z + "L"]:"" }, col:{ ["s" + R.idx.x]:{ c:"#cbd5e1", fillA:"rgba(255,255,255,0)" }, ["s" + R.idx.z]:{ c:"#cbd5e1", fillA:"rgba(255,255,255,0)" } } };
    return MC(Object.assign(base, { mq:q, R, same:true, start:"fig", stop:"fig", scn, scn2:scn, only:["fig", "y"], view:V3, pic:ePic(q, R, "card", { H:280, scn }), q:`${CLAIM(who, `${LT("y")} = ${g}°, because vertically opposite angles are equal.`)}What went wrong?`,
      opts:[`${LT("y")} is beside ${g}°, not opposite it: ${LT("y")} = ${180 - g}°`, "Nothing: all angles where lines cross are equal", `Vertically opposite angles add to 90°: ${LT("y")} = ${g < 90 ? 90 - g : g - 90}°`, `Vertically opposite angles add to 360°: ${LT("y")} = ${360 - g}°`],
      whys:[null, "Only the opposite ones are equal. The ones beside each other add to 180°.", "Vertically opposite angles are equal.", "Vertically opposite angles are equal."], why:() => `${LT("y")} and ${g}° are side by side on a straight line, so they add to 180°.` }));
  }
  if(k === "total" || k === "part"){
    const q = tryQ(() => AC.make2("line"), q => q.parts.length === 3 && q.x.length === 1 && (level !== "sweet" || q.parts.every(mult5)) && 180 - q.parts.filter((p, i) => i !== q.x[0])[0] !== q.parts[q.x[0]]); if(!q) return null;
    const R = AC.derive(q), [a, b] = R.known, bad = k === "total" ? 360 - R.ks : 180 - a;
    return MC(Object.assign(base, { mq:q, R, same:true, start:"fig", stop:"fig", view:V2, pic:ePic(q, R, "card", { H:280 }), q:`${CLAIM(who, `${LT("x")} = ${k === "total" ? 360 : 180}° − ${k === "total" ? R.ks : a}° = ${bad}°.`)}What went wrong?`,
      opts:k === "total" ? [`The angles make a straight line, so they add to 180°: ${LT("x")} = ${R.val}°`, "Nothing: angles at a point add to 360°", `The angles make a right angle, so they add to 90°`, `${LT("x")} should be ${R.ks}°, the total of the other two`] : [`${b}° has to be taken away as well: ${LT("x")} = ${R.val}°`, "Nothing: angles on a straight line add to 180°", `They should add to 360°: ${LT("x")} = ${360 - R.ks}°`, `${LT("x")} should be ${R.ks}°, the total of the other two`],
      whys:k === "total" ? [null, "360° is a full turn. These angles are all on one side of a straight line.", "A right angle is only half of a straight line.", "The three angles together make the straight line."] : [null, `All three angles together make 180°, not just ${LT("x")} and ${a}°.`, "360° is a full turn. These are on one side of a straight line.", "The three angles together make the straight line."], why:() => `${R.parts.map((p, i) => R.x.includes(i) ? LT("x") : p + "°").join(" + ")} = 180° (angles on a straight line).` }));
  }
  if(k === "comp"){
    let a; do { a = rnd(18, 72); } while(a === 45);
    return MC(Object.assign(base, { q:`${CLAIM(who, `The complement of ${a}° is ${180 - a}°.`)}What went wrong?`, opts:[`That is the supplement. The complement is ${90 - a}°`, "Nothing: they add to 180°", `The complement is ${360 - a}°`, `The complement is ${a}°: they are equal`], whys:[null, "Complementary angles add to 90°.", "Complementary angles add to 90°, not 360°.", "Complementary angles add to 90°. They aren’t equal unless both are 45°."], why:() => "Complementary angles add to 90°. Supplementary angles add to 180°." }));
  }
  if(k === "bent"){
    const q = tryQ(() => AC.make3("bent"), q => Math.abs(q.d) <= 20); if(!q) return null; const R = AC.derive(q);
    return MC(Object.assign(base, { mq:q, R, same:true, start:"fig", stop:"fig", view:V3, pic:ePic(q, R, "card", { H:280 }), q:`AB is a straight line.${CLAIM(who, `${LT("x")} = ${R.g}°, because vertically opposite angles are equal.`)}What went wrong?`,
      opts:[`DOC isn’t a straight line, so they aren’t vertically opposite: ${LT("x")} = ${R.x}°`, "Nothing: they are opposite each other, so they are equal", `Vertically opposite angles add to 180°: ${LT("x")} = ${180 - R.g}°`, `${LT("x")} should be ${R.w}°, the angle beside it`],
      whys:[null, "Being opposite isn’t enough: both lines have to be straight.", "Vertically opposite angles are equal. But are these vertically opposite?", `${LT("x")} and ${R.w}° are on a straight line. They add to 180°.`], why:() => `${LT("x")} and ${R.w}° are on the straight line AB, so ${NB(`x = 180° − ${R.w}°`).replace("x", LT("x"))} = ${R.x}°.` }));
  }
  /* one letter where three are needed */
  const q = nameQ1("medium"); if(!q) return null; const R = AC.derive(q), v = R.nm[1];
  return MC(Object.assign(base, { mq:q, R, same:true, start:"fig", stop:"fig", only:["fig", "corner", "one"], view:V1, pic:ePic(q, R, "card", { H:280 }), q:`${CLAIM(who, `The shaded angle is ${AN(v)}.`)}Why isn’t that enough?`,
    opts:[`More than one angle has its corner at ${PTS(v)}`, `${PTS(v)} isn’t the corner of the shaded angle`, "An angle’s name always needs three letters", "It needs its size in degrees as well"], whys:[null, `${PTS(v)} is its corner. But look at what else is there.`, "One letter is enough when there is only one angle at that corner.", "A name doesn’t need a size."], why:() => `${AN(v)} could be any of the angles at ${PTS(v)}. ${AN(R.nm)} says which one.` }));
}
/* =====================================================================
   PARALLEL LINES — the tool's tabs 4 and 5: name a pair of angles, click
   the partner of an angle, find x with a reason (or say that it can't be
   found, because nothing says the lines are parallel), all of the angles
   from one of them, are the lines parallel?, what would make them
   parallel, and which two of three lines are.
   ===================================================================== */
const V4 = "A line across two lines", V5 = "Are they parallel?";
const PSAYQ = { corr:"Corresponding angles sit in the same position at the two crossings.", alt:"Alternate angles are between the two lines, on opposite sides of the transversal (the line that crosses them).", coint:"Co-interior angles are between the two lines, on the same side of the transversal (the line that crosses them).", vert:"Vertically opposite angles are opposite each other where two straight lines cross." };
const PN = k => AC.PNM[k];
const pairT = ["corr", "alt", "coint"];
/* a question of the tool's tab 4 */
function q4(level, pair, no){
  const p = pair || pick(pairT);
  return tryQ(() => { const q = AC.make4(p, false); if(level === "sweet") q.g = Math.round(q.g / 5) * 5; q.h = level === "sweet" ? 0 : turnBy(level); q.no = !!no; q.tl = no ? pick([-1, 1]) * rnd(3, 7) : 0; return q; }, q => Math.abs(q.g - 90) >= 8);
}
const NOSIZE = { say:{ gL:"", xL:"" } };
/* name the pair: it has that name whether or not the lines are parallel */
function tName(level, pair){
  const no = level !== "sweet" && Math.random() < .5, q = q4(level, pair, no); if(!q) return null;
  const R = AC.derive(q), rest = shuffle(pairT.filter(p => p !== q.pair)), nm = k => k === "vert" ? "Vertically opposite angles" : cap(PN(k)) + " angles";
  const opts = [q.pair].concat(rest, ["vert"]);
  return MC({ cat:"al-name", mq:q, R, same:true, start:"fig", stop:"where", scn:NOSIZE, scn2:NOSIZE, only:["fig", "where"], view:V4, key:"pn" + q.pair, pic:ePic(q, R, "card", { H:290, scn:NOSIZE }), q:"What do we call the two shaded angles?", opts:opts.map(nm), two:true,
    whys:opts.map((k, i) => i ? PSAYQ[k] : null), why:() => PSAYQ[q.pair] });
}
/* click the partner of the blue angle: one of the other seven */
function tTap(level, pair){
  const q = q4(level, pair, level !== "sweet" && Math.random() < .35); if(!q) return null;
  const R = AC.derive(q), scn = { skip:["x", "xL"], say:{ gL:"" } }, me = (R.top ? "p" : "q") + R.sg, want = (R.top ? "q" : "p") + R.sx, keys = ["p", "q"].flatMap(k => SECS.map(s => k + s)).filter(k => k !== me);
  const tapG = E0 => eightOf(E0).filter(z => z.k !== me).map((z, i) => Object.assign(z, { n:i + 1 }));
  const nameL = k => { const par = linkOf(me, k, true)[0]; return par === "vert" ? "vertically opposite the blue angle" : par === "line" ? "beside the blue angle, on a straight line" : par ? `${PN(par)} to the blue angle` : null; };
  return MC({ cat:"al-tap", mq:q, R, same:true, start:"fig", stop:"fig", scn, scn2:NOSIZE, only:["fig", "where"], view:V4, tapG, key:"tap" + q.pair, pic:ePic(q, R, "card", { H:300, scn, over:E0 => tapSVG(tapG(E0), null, E0.G.u) }),
    stepT:early(level) ? { fig:["What to look for", PSAYQ[q.pair]] } : null,
    q:`Which angle is <b>${PN(q.pair)}</b> to the blue angle? Click it, or choose its number.`, opts:keys.map((k, i) => String(i + 1)), right:keys.indexOf(want), keep:true, row:true,
    whys:keys.map((k, i) => { if(k === want) return null; const n = nameL(k); return n ? `Angle ${i + 1} is ${n}.` : `Angle ${i + 1} doesn’t make one of these pairs with the blue angle.`; }), why:() => PSAYQ[q.pair] });
}
const NOPAR = p => `Nothing on the figure says that ${PARAB}, so ${p === "coint" ? "the co-interior angles might not add to 180°" : `the ${PN(p)} angles might not be equal`}. ${LT("x")} can’t be found.`;
/* find x. no: true = the lines aren't marked parallel; null = by chance */
function tX(level, pair, no){
  const none = level === "sweet" ? false : no == null ? Math.random() < .25 : no, q = q4(level, pair, none); if(!q) return null;
  const R = AC.derive(q), p = q.pair, x = R.val;
  return CH({ cat:none ? "al-no" : "al-" + p, level, mq:q, R, maskV:{ x:"x" }, start:"fig", stop:level === "sweet" ? "move" : "where", view:V4, key:"x" + (none ? "n" : p), pic:ePic(q, R, "card", { H:290 }),
    q:level === "sweet" ? `${NB(PARAB)}. Find ${LT("x")}.` : `EF crosses AB and CD. Find ${LT("x")}, if you can.`, tail:level === "sweet" ? " Give the reason too." : "",
    rows:[{ name:"x", ans:x, r:p, p:{ par:PARAB }, used:[q.g] }], cant:level === "sweet" ? null : { no:none, why:none ? NOPAR(p) : `It can be found: the matching arrowheads say that ${NB(PARAB)}.` },
    why:() => none ? ["AB and CD aren’t marked parallel."] : p === "coint" ? [`${AC.LV("x", "cUnk")} + ${AC.DG(q.g)} = 180°${WHYQ(AC.reasonText(p, { par:PARAB }))}`, `${AC.LV("x")} = 180° − ${AC.DG(q.g)} = ${AC.DG(x)}`] : [LINE("x", "", x, AC.reasonText(p, { par:PARAB }))] });
}
/* the same idea as a choice, the first time it comes up */
function tCan(level){
  const q = q4(level, pick(pairT), true); if(!q) return null; const R = AC.derive(q), g = q.g, s = 180 - g;
  const eqP = q.pair !== "coint";
  return MC({ cat:"al-no", mq:q, R, same:true, start:"fig", stop:"where", view:V4, key:"can", pic:ePic(q, R, "card", { H:290 }), q:`Can you find ${LT("x")}?`,
    opts:[`No: nothing says that ${NB(PARAB)}`, `Yes: ${LT("x")} = ${eqP ? g : s}°`, `Yes: ${LT("x")} = ${eqP ? s : g}°`, "No: it has to be measured"],
    whys:[null, `That would be right if ${NB(PARAB)}. Look for the arrowheads.`, "Look for the arrowheads on the lines first.", "On parallel lines it could be worked out. So what is missing here?"], why:() => NOPAR(q.pair) });
}
/* one angle, and others from it. n: how many */
function tAll(level, n){
  const T = crossT(level, 48, 132), all = ["p", "q"].flatMap(k => SECS.map(s => k + s)), g = pick(all); let left = shuffle(all.filter(k => k !== g)); const known = [{ k:"g", s:g }], secs = { g:{ s:g, show:"given" } }, chain = [];
  const size = s => AC.sizeAt(s.slice(1), 0, T), gv = size(g);
  for(let i = 0; i < n; i++){
    const nm = "xyz"[i];
    /* the first is at the same crossing or straight across; from Medium, the last needs an angle found on the way */
    const direct = s => linkOf(g, s, true).length > 0, later = i === n - 1 && n > 2 && level !== "sweet";
    let s = left.find(z => later ? !direct(z) && known.slice(1).some(k => linkOf(k.s, z, true).length) : direct(z) && (i === 0 ? z[0] === g[0] : z[0] !== g[0])) || left.find(z => direct(z)); if(!s) return null;
    const src = known.find(k => linkOf(k.s, s, true).length && (!later || k.k !== "g")) || known.find(k => linkOf(k.s, s, true).length), r = linkOf(src.s, s, true)[0], v = size(s), sv = size(src.s), sup = r === "line" || r === "coint";
    /* any other reason that is true for this angle, from any angle known by now, isn't offered */
    const avoid = [...new Set(known.flatMap(k => linkOf(k.s, s, true)))].filter(z => z !== r);
    secs[nm] = { s, show:"x", name:nm }; chain.push({ k:nm, name:nm, expr:sup ? `180° − ${sv}°` : "", val:v, r, p:{ par:PARAB }, uses:[src.k], avoid }); known.push({ k:nm, s }); left = left.filter(z => z !== s);
  }
  /* never the same size every time */
  if(chain.every(c => c.val === gv) || (n > 2 && chain.every(c => c.val !== gv))) return null;
  const names = chain.map(c => c.name), { mq, R } = own6(transFig(T, secs), chain, { words:`${PARAB}, and EF crosses them.`, ask:`Find ${andJ(names)}.`, find:names }, { rot:turnBy(level), sig:g + T });
  return CHAINQ({ cat:"al-all", mq, R, level, key:"all", view:"One angle tells them all", H:300 });
}
/* are they parallel? The reason is part of the answer */
function tPar(level, pair){
  const p = pair || pick(pairT), q = tryQ(() => AC.make5(), q => q.pair === p && (level !== "sweet" || mult5(q.a)) && Math.abs(q.a - 90) >= 8 && (Math.abs(q.b - 90) >= 4)); if(!q) return null;
  if(level === "sweet" && !(q.b === (p === "coint" ? 180 - q.a : q.a))) q.b = (p === "coint" ? 180 - q.a : q.a) + pick([-5, 5]);
  q.h = level === "sweet" ? 0 : turnBy(level);
  const R = AC.derive(q), nm = PN(p), co = p === "coint", oth = p === "corr" ? "alternate" : "corresponding";
  const opts = R.yes ? co ? ["Yes: the co-interior angles add to 180°", "No: the co-interior angles aren’t equal", `Yes: the ${oth} angles add to 180°`] : [`Yes: the ${nm} angles are equal`, `No: ${nm} angles have to add to 180°`, `Yes: the co-interior angles are equal`]
    : co ? [`No: the co-interior angles add to ${R.sum}°, not 180°`, "Yes: they look parallel", `No: the co-interior angles aren’t equal`] : [`No: the ${nm} angles aren’t equal`, "Yes: they look parallel", `No: the ${nm} angles don’t add to 180°`];
  opts.push("We can’t tell: there are no arrowheads");
  return MC({ cat:"al-par", mq:q, R, same:true, start:"fig", stop:"where", view:V5, key:"par" + p, pic:ePic(q, R, "card", { H:290 }), q:`Is AB parallel to CD?`, opts,
    whys:[null, R.yes ? co ? "Co-interior angles on parallel lines don’t have to be equal. What do they have to do?" : `On parallel lines ${nm} angles are equal. Only co-interior angles add to 180°.` : "Don’t trust your eyes: use the angles.",
      R.yes ? `Look again at where the two angles are: they are ${nm} angles.` : co ? "They don’t have to be equal. Co-interior angles on parallel lines add to 180°." : `${cap(nm)} angles don’t add to 180° on parallel lines: they are equal.`, "The two angles are enough to decide."],
    why:() => R.yes ? `${co ? `${R.a}° + ${R.b}° = 180°, so the co-interior angles add to 180°` : `The ${nm} angles are both ${R.a}°`}. So ${NB(PARAB)}.` : `${co ? `${R.a}° + ${R.b}° = ${R.sum}°, and co-interior angles on parallel lines add to 180°` : `${R.a}° and ${R.b}° aren’t equal, and ${nm} angles on parallel lines are`}. So AB and CD aren’t parallel.` });
}
/* what would make them parallel? */
function tMake(level){
  const p = pick(pairT), pr = pick(AC.PAIRS[p]), top = Math.random() < .5, T = crossT(level), sg = (top ? "p" : "q") + pr[top ? 0 : 1], sx = (top ? "q" : "p") + pr[top ? 1 : 0], size = s => AC.sizeAt(s.slice(1), 0, T), g = size(sg), x = size(sx);
  const { mq, R } = own6(transFig(T, { g:{ s:sg, show:"given" }, x:{ s:sx, show:"x", name:"x" } }, { par:false }), [{ k:"x", name:"x", expr:p === "coint" ? `180° − ${g}°` : "", val:x, r:p, p:{ par:PARAB }, uses:["g"] }],
    { words:"", ask:"What size must x be to make AB parallel to CD?", find:["x"] }, { rot:turnBy(level), sig:sg + T });
  return CHAINQ({ cat:"al-make", mq, R, level, key:"make", view:V5, H:300 });
}
/* three lines and a line across: which two are parallel? */
function tWhich(level){
  const names = ["AB", "CD", "EF"], a0 = crossT("mild", 52, 128), co = Math.random() < .5, off = () => pick([-1, 1]) * rnd(4, 8); if(Math.abs(a0 - 90) < 14) return null;
  const want = pick([0, 1, 2, 0, 1, 2, 3]); let v;
  if(want === 3){ const d = rnd(4, 7), e = rnd(4, 7); v = shuffle([a0, a0 + d, a0 - e]); } else { const o = a0 + off(); v = want === 0 ? [a0, a0, o] : want === 1 ? [o, a0, a0] : [a0, o, a0]; }
  const T = a0, hs = v.map(x => T - x), gap = 2.9, cs = [1, 0, -1].map(k => AC.at([0, 0], T, k * gap)), L = 4.6, pts = {}, N = [["A", "B", "P"], ["C", "D", "Q"], ["E", "F", "R"]];
  N.forEach(([a, b, c], i) => { pts[a] = AC.at(cs[i], hs[i] + 180, L); pts[b] = AC.at(cs[i], hs[i], L); pts[c] = cs[i]; }); pts.G = AC.at(cs[0], T, 1.9); pts.H = AC.at(cs[2], T, -1.9);
  /* the top angle is below its line, the other two are above theirs */
  const ang = { a:co ? { v:"P", a:"Q", b:"B", val:180 - v[0], show:"given" } : { v:"P", a:"A", b:"Q", val:v[0], show:"given" }, b:{ v:"Q", a:"D", b:"P", val:v[1], show:"given" }, c:{ v:"R", a:"F", b:"Q", val:v[2], show:"given" } };
  const { mq, R } = own6({ pts, lab:["A", "B", "C", "D", "E", "F", "G", "H"], lines:[["A", "P", "B"], ["C", "Q", "D"], ["E", "R", "F"], ["G", "P", "Q", "R", "H"]], ang }, [], { ask:"", find:[] }, { rot:level === "spicy" ? pick([0, 0, 8, -8]) : 0 });
  const opts = ["AB ∥ CD", "CD ∥ EF", "AB ∥ EF"].map(NB).concat(["None of them"]), ta = ang.a.val, tb = v[1], tc = v[2], sameTB = co ? "co-interior" : "alternate";
  const why = () => `AB and CD: ${sameTB} angles, ${co ? `${ta}° + ${tb}° = ${ta + tb}°` : `${ta}° and ${tb}°`}. CD and EF: corresponding angles, ${tb}° and ${tc}°. AB and EF: ${sameTB} angles, ${co ? `${ta}° + ${tc}° = ${ta + tc}°` : `${ta}° and ${tc}°`}. ${want === 3 ? "None of the pairs fits." : `So ${opts[want]}.`}`;
  return MC({ cat:"al-which", key:"which", mq, R, same:true, start:"given", stop:"given", stepT:{ given:["Three lines", "Use the angles, not your eyes."] }, view:V5, pic:ePic(mq, R, "given", { W:460, H:380, u:13 }), q:"Which two of the lines AB, CD and EF are parallel?", opts, right:want, keep:true, two:true, why });
}
/* how many of the eight angles are the same size? */
function tCount(level){
  const q = q4(level, pick(pairT), false); if(!q) return null; const R = AC.derive(q), scn = { skip:["x", "xL"] }, g = q.g;
  return MC({ cat:"al-count", mq:q, R, same:true, start:"fig", stop:"fig", scn, scn2:scn, only:["fig"], view:V4, key:"count", pic:ePic(q, R, "card", { H:290, scn }), q:`${NB(PARAB)}. Eight angles are made where EF crosses them. How many of the eight are ${g}°?`, opts:["4", "2", "1", "8"], row:true,
    whys:[null, `There are two at each crossing: ${g}° and the one opposite it. Now count both crossings.`, `There is another one at the same crossing, vertically opposite. And what about the other crossing?`, `The ones beside it are 180° − ${g}° = ${180 - g}°.`], why:() => `At each crossing two angles are ${g}° (vertically opposite) and two are ${180 - g}°. The lines are parallel, so both crossings are the same: 4 of each.` });
}
function tSort(level){
  const rows = [["Corresponding angles", "e"], ["Alternate angles", "e"], ["Co-interior angles", "s"], ["Vertically opposite angles", "e"]];
  return SORTQ({ cat:"al-sort", key:"tsort", q:`${NB(PARAB)}, and a line crosses both. What is true for each pair?`, what:"pair", nudge:"Picture each pair on the figure.", why:() => "On parallel lines corresponding angles are equal, alternate angles are equal, and co-interior angles add to 180°. Vertically opposite angles are always equal." }, rows, [["e", "Equal"], ["s", "Add to 180°"]]);
}
/* spot the mistake */
function tMis(level, k0){
  const who = pick(NAMESP), k = k0 || pick(lvAt(level, [["co", "sup"], ["co", "sup", "nm"], ["nm", "nopar", "co"], ["nm", "nopar", "nopar", "sup"]]));
  const pair = k === "co" ? "coint" : k === "sup" ? pick(["alt", "corr"]) : k === "nm" ? pick(["alt", "corr"]) : pick(pairT), q = q4(level, pair, k === "nopar"); if(!q) return null;
  const R = AC.derive(q), g = q.g, s = 180 - g, x = LT("x"), other = pair === "alt" ? "corresponding" : "alternate", base = { cat:"al-mis", mq:q, R, same:true, start:"fig", stop:"fig", view:V4, key:"tmis" + k, pic:ePic(q, R, "card", { H:280 }) };
  if(k === "co") return MC(Object.assign(base, { q:`${CLAIM(who, `${x} = ${g}°, because co-interior angles on parallel lines are equal.`)}What went wrong?`, opts:[`Co-interior angles add to 180°: ${x} = ${s}°`, "Nothing: they are equal on parallel lines", `They are alternate angles, so ${x} = ${g}°`, `Co-interior angles add to 90°: ${x} = ${Math.abs(90 - g)}°`],
    whys:[null, "Slide one along to the other: they sit side by side on a straight line.", "Alternate angles are on opposite sides of the transversal. Are these?", "Side by side they make a straight line, not a right angle."], why:() => PSAYQ.coint + " On parallel lines they add to 180°." }));
  if(k === "sup") return MC(Object.assign(base, { q:`${CLAIM(who, `${x} = 180° − ${g}° = ${s}°, because ${PN(pair)} angles add to 180°.`)}What went wrong?`, opts:[`${cap(PN(pair))} angles are equal: ${x} = ${g}°`, `Nothing: ${PN(pair)} angles add to 180°`, `They add to 360°: ${x} = ${360 - g}°`, `${x} can’t be found from ${g}°`],
    whys:[null, "Only co-interior angles add to 180°.", `${cap(PN(pair))} angles on parallel lines are equal.`, "The arrowheads say that the lines are parallel, so it can be found."], why:() => `${PSAYQ[pair]} On parallel lines they are equal.` }));
  if(k === "nm") return MC(Object.assign(base, { q:`${CLAIM(who, `${x} = ${g}°, because ${other} angles on parallel lines are equal.`)}Is ${who} right?`, opts:[`The size is right, but they are ${PN(pair)} angles`, "Yes: the size and the reason are both right", `No: ${x} = ${s}°, because they add to 180°`, `No: ${x} can’t be found`],
    whys:[null, "Look at where the two angles are.", "These two are equal. Slide or turn one onto the other.", "The arrowheads say that the lines are parallel."], why:() => `${PSAYQ[pair]} On parallel lines they are equal, so ${NB(`x = ${g}°`).replace("x", x)}.` }));
  const claim = pair === "coint" ? `${x} = ${s}°, because co-interior angles add to 180°.` : `${x} = ${g}°, because ${PN(pair)} angles are equal.`;
  return MC(Object.assign(base, { q:`${CLAIM(who, claim)}What is wrong with that?`, opts:[`Nothing says that ${NB(PARAB)}, so ${x} can’t be found`, `They aren’t ${PN(pair)} angles`, pair === "coint" ? `Co-interior angles are equal: ${x} = ${g}°` : `${cap(PN(pair))} angles add to 180°: ${x} = ${s}°`, "Nothing: the size and the reason are right"],
    whys:[null, `They are ${PN(pair)} angles. But is that enough?`, "Look for the arrowheads first.", "Look for the arrowheads on the lines."], why:() => NOPAR(pair) }));
}
/* =====================================================================
   REASON IT OUT — the tool's tab 6: a chain of angles with a reason for
   every step, the reasons for someone else's working, the line with the
   mistake, and (only at Spicy) angles written with x: the equation and
   its reason first, then x, then the angle.
   ===================================================================== */
/* a question of one of the tool's families, with numbers that suit the level */
const FAMOK = {
  perp:q => q.a >= 24 && q.a <= 66 && q.a !== 45, three:q => { const x = 180 - q.a - q.b; return q.a !== q.b && x >= 28 && x <= 95 && x !== q.a && x !== q.b; }, bis:q => q.x >= 28 && q.x <= 68 && q.x !== 45 && q.x !== 60, two:q => q.T >= 48 && q.T <= 132 && Math.abs(q.T - 90) >= 8,
  fan:q => { const x = 180 - q.f - q.g; return q.f !== q.g && q.f >= 38 && q.g >= 38 && x >= 38 && x !== q.f && x !== q.g; }, bend:q => q.a !== q.b && q.a >= 28 && q.b >= 28 && q.a + q.b !== 90, mid:q => q.a !== q.b && q.a >= 28 && q.b >= 28 && q.a + q.b !== 90,
  out:q => q.a !== q.b && q.a >= 105 && q.b >= 105 && q.a <= 150 && q.b <= 150, pgram:q => q.a >= 52 && q.a <= 128 && Math.abs(q.a - 90) >= 10, trap:q => q.e >= 48 && q.e <= 78
};
const TURNS = level => lvAt(level, [0, rnd(-10, 10), pick([-1, 1]) * rnd(10, 30), pick([-1, 1]) * rnd(12, 40)]);
function famQ(fam, level){
  return tryQ(() => { const q = AC.makeFam(fam); if(!q) return null; if(level === "sweet") ["a", "b", "x", "f", "g", "T", "e"].forEach(k => { if(typeof q[k] === "number") q[k] = Math.round(q[k] / 5) * 5; }); q.rot = TURNS(level); if(level === "sweet") q.m = false; return q; }, q => !FAMOK[fam] || FAMOK[fam](q));
}
/* an extra line through a bend is in the figure from the start: the question names the angles it makes */
const AUX = { bend:1, out:1 };
function fixAux(R){
  if(!AUX[R.fam]) return R;
  /* the line EF is already drawn in the picture, so it is described in the question and not asked for */
  R.words = `${R.words} EF is drawn through E, parallel to them.`; R.chain.forEach(c => { if(c.pre && /^Draw/.test(c.pre)) c.pre = null; }); return R;
}
function rFam(level, fam){
  const q = famQ(fam, level); if(!q) return null;
  const R = fixAux(AC.derive(q));
  return CHAINQ({ cat:R.chain.length > 2 ? "ao-three" : "ao-two", mq:q, R, level, key:fam === "two" ? "two" + q.i : fam, aux:!!AUX[fam] });
}
/* ---------- the reasons only: the working is there ---------- */
function rReas(level, fam){
  const q = famQ(fam, level); if(!q) return null;
  const R = fixAux(AC.derive(q)), who = pick(NAMESP);
  const rows = R.chain.map(c => ({ key:c.k, name:`${AC.NAMEH(c.name)} = ${c.expr ? c.expr + " = " : ""}${c.val}°`, st:true, r:c.r, p:c.p, avoid:c.avoid, pre:c.pre && !c.also ? wq(c.pre) : "" }));
  /* the working is given, so the figure shows the angles it finds */
  const it = CH({ cat:"ao-reas", level, noPar:!R.chain.some(c => cl(c.r)), mq:q, R, rows, start:"chain", stop:"chain", scn:{ skip:["ar*"] }, view:"Reason it out", key:"reas" + fam, aux:!!AUX[fam], tail:"", q:`${wq(R.words)} Here is ${who}’s working. Choose the reason for each line.`, pic:ePic(q, R, "chain", { aux:!!AUX[fam], H:290, scn:{ skip:["ar*"] } }), why:() => linesOf(R) });
  it.chainR = R; return it;
}
/* ---------- which line has the mistake? ---------- */
const plainR = (r, p) => AC.reasonText(r, p);
function rFlaw(level, fam0){
  const fam = fam0 || pick(lvAt(level, [["perp", "two", "trap"], ["two", "fan", "trap", "three"], ["fan", "two", "mid", "trap", "pgram"], ["fan", "mid", "bend", "two", "out", "trap"]])), q = famQ(fam, level); if(!q) return null;
  const R = fixAux(AC.derive(q)), ang = R.fig.ang, C = R.chain, n = C.length, who = pick(NAMESP), line = (c, o) => { o = o || {}; const e = o.expr != null ? o.expr : c.expr, v = o.val != null ? o.val : c.val; return `${AC.NAMEH(c.name)} = ${e ? e + " = " : ""}${v}°${WHYQ(plainR(o.r || c.r, c.p || { par:R.fig.par[0] ? `${R.fig.par[0][0]}${R.fig.par[0][1]} ∥ ${R.fig.par[1][0]}${R.fig.par[1][1]}` : PARAB }))}`; };
  const usesPar = C.findIndex(c => cl(c.r)), kinds = ["reason", "value", "none"]; /* only where one line uses the parallel lines: then only that line is wrong */
  if(level !== "sweet" && C.filter(c => cl(c.r)).length === 1 && ["two", "trap"].includes(fam)) kinds.push("nopar");
  const k = pick(kinds.concat(level === "sweet" ? ["reason", "value"] : ["reason", "value", "nopar"].filter(z => kinds.includes(z)))), L = C.map(c => line(c)); let bad = n, why;
  if(k === "reason"){
    bad = rnd(0, n - 1); const c = C[bad], pool = QCONF[c.r].filter(r => A_RS[r] && !(c.avoid || []).includes(r) && r !== c.r); if(!pool.length) return null;
    /* a wrong reason that is tempting here: a parallel-line reason only when there are parallel lines */
    const par = R.fig.par.length > 0, r = pool.find(z => !!PARR[z] === !!PARR[c.r]) || pool.find(z => !PARR[z] || par); if(!r) return null;
    L[bad] = line(c, { r }); why = `The angle is right, but the reason isn’t. “${cap(RSS(r))}” ${USEIT[r].replace(/^it /, "")}. The reason should be ${plainR(c.r, c.p)}.`;
  } else if(k === "value"){
    bad = n - 1; const c = C[bad], u = c.uses.map(z => ang[z].val); let e, v;
    if(["alt", "corr", "vert"].includes(c.r)){ v = 180 - u[0]; e = `180° − ${u[0]}°`; why = `${cap(EQUALS[c.r].split(":")[0].replace(/^./, m => m.toLowerCase()))}, so ${AC.NAMEH(c.name)} = ${c.val}°.`; }
    else if(c.r === "coint"){ v = u[0]; e = ""; why = `Co-interior angles on parallel lines add to 180°. They aren’t equal: ${AC.NAMEH(c.name)} = 180° − ${u[0]}° = ${c.val}°.`; }
    else if(c.r === "adj"){ const a = Math.max(...u), b = Math.min(...u); v = a - b; e = `${a}° − ${b}°`; why = `The two angles are side by side and make ${AC.NAMEH(c.name)} together, so they are added: ${c.val}°.`; }
    else if(c.also){ v = 180 - u[0]; e = `180° − ${u[0]}°`; why = `That is both of the equal angles together: ${AC.NAMEH(c.name)} is half of it, ${c.val}°.`; }
    else if(u.length === 1){ v = u[0]; e = ""; const T = c.r === "right" ? 90 : 180; why = `The angles add to ${T}°. They aren’t equal: ${AC.NAMEH(c.name)} = ${T}° − ${u[0]}° = ${c.val}°.`; }
    else { v = 180 - u[0]; e = `180° − ${u[0]}°`; why = `${u[1]}° has to be taken away as well: ${AC.NAMEH(c.name)} = ${c.val}°.`; }
    if(v === c.val || v <= 0) return null; L[bad] = line(c, { expr:e, val:v });
  } else if(k === "nopar"){ bad = usesPar; const c = C[bad]; why = `Nothing on the figure says that ${NB(c.p.par)}. ${c.r === "coint" ? "Co-interior angles add to 180°" : `${cap(PN(c.r))} angles are equal`} only when the lines are parallel.`; }
  else why = "Every angle and every reason is right.";
  const R2 = k === "nopar" ? Object.assign({}, R, { fig:Object.assign({}, R.fig, { par:[] }) }) : R;
  if(k === "nopar" && AUX[fam]) return null;
  /* the lines aren't said to be parallel in words either */
  const words = k === "nopar" ? { two:"EF crosses AB and CD at P and Q.", fan:"AB and CD are straight lines.", trap:"BC is extended to E.", mid:"", pgram:"" }[fam] || "" : R.words, clean = /∥/.test(words) && k === "nopar" ? "" : words;
  return MC({ cat:"ao-flaw", mq:q, R:R2, same:true, start:"given", stop:"given", only:k === "nopar" ? ["given"] : null, view:"Reason it out", key:"flaw" + k + fam, aux:!!AUX[fam], lines:true, pic:ePic(q, R2, "given", { aux:!!AUX[fam], H:290 }), q:`${wq(clean)}${clean ? " " : ""}Which line of ${who}’s working has a mistake?`,
    opts:L.concat(["There is no mistake"]), right:bad, keep:true, whys:L.map((h, i) => i === bad ? null : bad === n ? "That line is right." : `Line ${i + 1} ${i > bad ? "follows from the line with the mistake" : "is right"}.`).concat([bad === n ? null : "Check every angle, and every reason. Then check the marks on the figure."]), why:() => why });
}
/* ---------- with an equation: only at Spicy ---------- */
function rEqn(level, fam){
  const q = famQ(fam, level); if(!q || q.c < 2) return null; q.rot = fam === "eqa" || fam === "eqc" ? TURNS(level) : rnd(-12, 12);
  const R = AC.derive(q), E0 = R.eqn, c = R.chain[0], a = AC.ALG, two = q.c2 != null, l = AC.lin(q.c, q.d), l2 = two ? AC.lin(q.c2, 0) : null, g = two ? null : R.fig.ang.g.val, x = q.x, v1 = q.c * x + q.d, sup = c.r === "line" || c.r === "coint", O = (h, X, why, ok) => ({ h, X, why, ok });
  let L;
  if(two){ const s = q.c + q.c2, df = Math.abs(q.c - q.c2); L = [O(`${l} + ${l2} = 180`, x, null, true), df ? O(`${l} = ${l2}`, null, "That says the two angles are equal. Look at where they are.") : null, O(`${l} + ${l2} = 360`, 360 / s, "360° is a full turn. What do these two angles make?"), O(`${l} + ${l2} = 90`, 90 / s, "90° is a right angle. What do these two angles make?")]; }
  else if(sup) L = [O(`${l} + ${g} = 180`, x, null, true), O(`${l} = ${g}`, (g - q.d) / q.c, "That says the two angles are equal. Look at where they are."), O(`${l} + ${g} = 360`, (360 - g - q.d) / q.c, "360° is a full turn. What do these two angles make?"), O(`${l} + ${g} = 90`, (90 - g - q.d) / q.c, "90° is a right angle. What do these two angles make?")];
  else L = [O(`${l} = ${g}`, x, null, true), O(`${l} + ${g} = 180`, (180 - g - q.d) / q.c, "That says the two angles add to 180°. Look at where they are."), O(`${l} + ${g} = 360`, (360 - g - q.d) / q.c, "That says the two angles add to 360°. Look at where they are."), O(`${l} + ${g} = 90`, (90 - g - q.d) / q.c, "That says the two angles add to 90°. Look at where they are.")];
  L = L.filter(Boolean).slice(0, 4); const eopts = shuffle(L.map((z, i) => ["e" + i, a(z.h), z.X, z.why])), nmA = AC.linA(q.c, q.d), nmH = `<span class="nw">${a(nmA)}</span>`;
  const reasonAvoid = [];
  const rows = [{ eq:true, key:"eq", name:"the equation", ask:"Which equation is right?", eopts, eok:"e0", r:c.r, avoid:reasonAvoid },
    { key:"x", name:"x", unit:"", ans:x, slips:sup && !two ? [{ x:v1 / q.c, msg:q.d ? "Deal with the number that is added or taken away before you divide." : "" }].filter(s => s.msg) : [], hint:`Solve the equation one step at a time. Then put your value of ${LT("x")} back in to check it.` },
    { key:"v", name:nmH, ans:v1, slips:[{ x, msg:`That is the value of ${LT("x")}. Put it into ${a(l)} to get the angle.` }, two ? { x:180 - v1, msg:"That is the other angle." } : { x:g === v1 ? -1 : g, msg:"That is the angle you were given." }], hint:`Put your value of ${LT("x")} into ${a(l)}.` }];
  const ang = R.fig.ang, maskV = {}; Object.keys(ang).forEach(k => { if(ang[k].show !== "given") maskV[k] = a ? ang[k].name : ""; });
  const it = CH({ cat:"ao-eqn", level, noPar:!cl(c.r), mq:q, R, rows, maskV, start:"given", stop:"given", view:"Reason it out", key:fam + (two ? 2 : ""), tail:"", pic:ePic(q, R, "given", { H:290 }), q:`${wq(R.words)} Find ${LT("x")}, and the size of the angle marked ${nmH}.`,
    why:() => linesOf(R).concat([`${AC.ALG(nmA)} = ${AC.DG(v1)}`]) });
  it.chainR = R; return it;
}
/* =====================================================================
   THE PAPERS — ten a level, in the order of the lesson. The ladder is
   what has to be noticed, not bigger numbers: Sweet, the usual figure,
   multiples of 5, one step; Mild, turned a little, a name to write, "if
   you can"; Medium, turned further, several steps, lines that only look
   straight; Spicy, the most turned, contexts to sketch, and equations in
   Reason It Out. Within a paper no two questions in a row are the same
   kind.
   ===================================================================== */
const PLANS_Q = {};
/* an entry is a maker of the level; L_ gives one its extra arguments */
const L_ = (f, ...a) => lv0 => f(lv0, ...a);
const ANY = (...f) => lv0 => pick(f)(lv0);
if(typeof aFind === "function") PLANS_Q.na = {
  sweet:[aFind, pMake, vTap, L_(pMiss, "line"), aName, L_(vVert, 1), L_(pMiss, "right"), aMarks, L_(pMiss, "turn"), aMis],
  mild:[aName, L_(pMiss, "right"), L_(vVert, 2), aFind, L_(pMiss, "line"), aOne, pComp, L_(pMiss, "turn"), ANY(aMarks, pSort), aMis],
  medium:[aName, L_(vVert, 3), L_(pMiss, "line", true), pSort, vBent, aFind, L_(pMiss, "turn"), kCtx, ANY(aOne, pComp), aMis],
  spicy:[aName, vBent, L_(pMiss, "turn", true), vSum, kCtx, pSort, L_(pMiss, "turn"), aMis, kCtx, L_(vVert, 3)]
};
if(typeof tX === "function") PLANS_Q.pl = {
  sweet:[L_(tName, "corr"), L_(tTap, "alt"), L_(tX, "corr"), tCan, L_(tX, "alt"), tSort, L_(tTap, "coint"), L_(tX, "coint"), tPar, tMis],
  mild:[tTap, L_(tX, null, false), tName, L_(tX, null, true), tPar, L_(tAll, 2), tCount, L_(tX, "coint", false), tPar, tMis],
  medium:[tName, L_(tAll, 3), L_(tX, null, true), tPar, tMake, tTap, L_(tX, null, false), tWhich, tX, tMis],
  spicy:[L_(tAll, 3), L_(tX, null, true), tWhich, tMake, tTap, tPar, L_(tX, null, false), tMis, L_(tAll, 3), tX]
};
if(typeof rFam === "function") PLANS_Q.rs = {
  sweet:[L_(rReas, "two"), L_(rFam, "perp"), L_(rFam, "two"), rFlaw, L_(rFam, "pgram"), L_(rReas, "perp"), L_(rFam, "bis"), L_(rFam, "two"), L_(rFam, "three"), rFlaw],
  mild:[L_(rFam, "two"), L_(rFam, "fan"), L_(rReas, "trap"), L_(rFam, "perp"), rFlaw, L_(rFam, "bis"), L_(rFam, "two"), L_(rFam, "pgram"), rFlaw, L_(rFam, "three")],
  medium:[L_(rFam, "fan"), L_(rFam, "trap"), rFlaw, L_(rFam, "bend"), L_(rFam, "two"), L_(rReas, "mid"), L_(rFam, "three"), rFlaw, L_(rFam, "out"), L_(rFam, "bis")],
  spicy:[L_(rEqn, "eqa"), L_(rFam, "bend"), rFlaw, L_(rEqn, "eqc"), L_(rFam, "fan"), L_(rEqn, "eqv"), rFlaw, L_(rFam, "mid"), L_(rEqn, "eql"), L_(rFam, "out")]
};
/* the mixed quiz: which of the three each question comes from */
const MIXPAT = ["na", "pl", "rs", "na", "pl", "rs", "pl", "na", "rs", "pl"];
/* =====================================================================
   PUTTING A PAPER TOGETHER 
   ===================================================================== */
/* no two of a kind in a row, if it can be helped; the first kind of the plan stays first */
function spread(items){
  const out = [], left = items.slice();
  if(left.length) out.push(left.shift());
  while(left.length){
    const prev = out[out.length - 1].cat;
    let i = left.findIndex(x => x.cat !== prev);
    /* the kind there is most of, if it would be left over at the end */
    const cnt = {}; left.forEach(x => { cnt[x.cat] = (cnt[x.cat] || 0) + 1; });
    const big = Object.keys(cnt).find(k => k !== prev && cnt[k] > Math.ceil(left.length / 2)); if(big) i = left.findIndex(x => x.cat === big);
    if(i < 0) i = 0;
    out.push(left.splice(i, 1)[0]);
  }
  return out;
}
/* the same question never twice on a paper */
const sigOf = it => String(it.q).replace(/<[^>]+>/g, "").slice(0, 260) + "|" + it.steps[0].t + "|" + (it.steps[0].opts ? it.steps[0].opts.map(o => o.h).join("/").slice(0, 160) : "") + "|" + (it.key || "");
function buildPaper(level){
  const seen = new Set(), keys = {}, items = [];
  const tryMake = f => { let last = null; for(let t = 0; t < 12; t++){ try{ const it = f(level); if(!it) continue; if(seen.has(sigOf(it))) continue; last = it; if(t < 8 && it.key && keys[it.key]) continue; return it; } catch(e){ if(window.__ACQ_DEBUG__) console.error(e); } } return last; };
  const take = it => { if(!it) return; seen.add(sigOf(it)); if(it.key) keys[it.key] = 1; items.push(it); };
  if(CFG.scope === "mix"){
    /* three or four from each of the three papers: a different kind each time where it can */
    const left = {}; [...new Set(MIXPAT)].forEach(k => { left[k] = shuffle(PLANS_Q[k][level]); });
    MIXPAT.forEach(k => {
      const used = new Set(items.map(x => x.cat)); let got = null;
      for(let j = 0; j < left[k].length; j++){ const it = tryMake(left[k][j]); if(!it) continue; if(!got || (used.has(got.cat) && !used.has(it.cat))) got = Object.assign(it, { _j:j }); if(!used.has(it.cat)) break; }
      if(got){ left[k].splice(got._j, 1); take(got); }
    });
  } else {
    const makers = PLANS_Q[CFG.scope][level];
    makers.forEach((f, i) => { let it = tryMake(f); for(let j = 1; !it && j < makers.length; j++) it = tryMake(makers[(i + j) % makers.length]); take(it); });
  }
  const out = CFG.scope === "mix" ? items : spread(items);
  return out;
}
/* =====================================================================
   THE MODEL ON THE BOARD: the teaching tool's engine for the question's
   figure. Before checking, each step shows WHERE to look (the half turn,
   the slide, the angles a fact connects) and asks a question; the value
   reads "?" and the reason isn't named. After checking, the tool's own
   words, the values and the reasons are there. The steps that need the
   class (a vote, an arm to drag) aren't part of the model.
   ===================================================================== */
const MS = { step:1, pr:1, tw:null, speed:1 };
let E = null;                                        /* the engine on the board */
const onRequest = () => Q.levelKey === "medium";
/* a model that explains the answer comes after it: the panel waits */
const gated = it => !!(it && it.mq && !it.settled && it.after);
/* the figure is always there, large. At Medium its steps are on request; at Spicy they come only after checking */
const figOnly = it => !!(it && it.mq && !it.settled && !it.after && (Q.levelKey === "spicy" || (Q.levelKey === "medium" && !it.modelOpen)));
const lastStepM = () => E ? E.ST.length - 1 : 0;
function limitStep(){
  if(!MQ || !MQ.mq || !E) return 1;
  if(MQ.settled || MQ.stop === "last") return lastStepM();
  if(figOnly(MQ)) return startIdx(MQ);
  const ids = Array.isArray(MQ.stop) ? MQ.stop : [MQ.stop];
  let best = -1;
  ids.forEach(id => { const i = E.IDX[id]; if(i != null && i > best) best = i; });
  return best < 1 ? 1 : best;
}
/* what the panel shows for THIS question (the same words in the tag and in "Stuck? You can ask for …") */
const viewName = it => it && it.mq ? (it.view || "The model") : "The model";
/* the steps that ask the class (a vote, an arm to drag) aren't part of the model. A first step shows the figure alone */
const DROPS = new Set(["pred", "pick", "can", "drag", "tilt"]);
function dropSteps(){
  const st = E.ST, keep = st.filter(s => !DROPS.has(s.id));
  if(MQ.mq.tab !== 6) keep.splice(1, 0, { id:"fig", t:"The figure", tip:MQ.steps[0].t === "chain" ? "Look at what is marked. What do we want to find?" : "Look at what is marked.", w:[], dur:500 });
  if(MQ.R && MQ.R.chain && !MQ.R.chain.length){ const i = keep.findIndex(s => s.id === "chain"); if(i > 0) keep.splice(i, 1); }
  if(MQ.only) for(let i = keep.length - 1; i > 0; i--) if(!MQ.only.includes(keep[i].id)) keep.splice(i, 1);
  st.length = 0; keep.forEach(s => st.push(s));
  Object.keys(E.IDX).forEach(k => delete E.IDX[k]);
  st.forEach((s, i) => { E.IDX[s.id] = i; });
}
/* before checking, a step asks where to look; after it, the tool's own words */
const LOCKED = {
  corner:R => R.kind === "find" ? ["Find the corner", `The middle letter of ∠${R.nm} is the corner. Then follow the two arms.`] : ["Find the corner", "The corner’s letter goes in the middle of the name. Then a letter from each arm."],
  turn:(R, L) => ["Turn through them all", `Start at O${L[0]} and turn through every marked angle. How far is that altogether?`],
  half:R => ["Half a turn", `Give the ${R.val}° angle half a turn about the point where the lines cross. Where does it land?`],
  where:() => ["Where are they?", "Between the two lines, or not? On the same side of the transversal, or on opposite sides?"],
  chain:() => ["The working", "The numbers show the order the angles were found in. Which fact gives each one?"],
  par:() => ["The marks", "Look for arrowheads on the two lines. What do they tell us?"],
  move:R => R.pair === "alt" ? ["Half a turn", `Turn the ${R.g}° angle half a turn about M, the point halfway between the crossings. Where does it land?`] : ["Slide it along", `Slide the ${R.g}° angle along to the other crossing. Where does it land?`]
};
function patchSteps(it){
  const locked = !it.settled, R = it.R;
  E.ST.forEach(s => {
    if(!locked && lastStepM() <= 1 && s.id !== "card"){ s.t = "The figure"; s.tip = "Compare it with the explanation."; return; }
    if(!locked){ if(s.id === "given") s.t = "What we know"; if(it.aux && s.id === "given") s.tip = `${R.words}`; return; }
    if(it.stepT && it.stepT[s.id]){ [s.t, s.tip] = it.stepT[s.id]; return; }
    const m = /^s(\d+)$/.exec(s.id);
    if(m && R.chain){ const c = R.chain[+m[1]]; s.t = `Find ${c.name}`; s.tip = hintFor(c); return; }
    if(s.id === "given"){ s.t = "What we know"; s.tip = it.steps[0].efirst !== undefined && R.eqn ? "The angles are written with x. How are the two marked angles related?" : it.steps[0].t === "chain" ? "Look at what is marked. What do we want to find?" : "Look at what is marked."; return; }
    if(LOCKED[s.id]) [s.t, s.tip] = LOCKED[s.id](R, R.L || []);
  });
}
/* the step the model opens on: its own start (a step id), or the first */
const startIdx = it => it && it.start && E && E.IDX[it.start] != null ? E.IDX[it.start] : 1;
function loadModel(it, force){
  /* a picture drawn on a card borrows the engine's state: then the model loads again */
  if(MQ === it && !force && !picDirty) return;
  picDirty = false;
  MQ = it; MS.tw = null;
  if(!it || !it.mq){ E = null; return; }
  E = AC;
  const S = E.S;
  Object.assign(S.set, MODELSET);
  S.q = it.mq; S.R = it.R || E.derive(it.mq);
  Object.assign(S, TRANSIENT, { votes:{}, aux:it.aux });
  E.buildSteps(); dropSteps(); patchSteps(it); if(E.reset) E.reset();
  hintKey = ""; revKey = "";
  MS.step = clamp(it.mStep || startIdx(it), 1, limitStep()); MS.pr = 1;
  $("viewTag").textContent = viewName(it);
}
function renderBoardQ(){
  const svg = $("board");
  if(!E || !E.S.q){ svg.textContent = ""; return; }
  E.S.step = MS.step; E.S.pr = MS.pr;
  /* the tool keeps its last drawing: a new question, or the answers unlocking, draws afresh */
  const rk = Q.i + "|" + (MQ && MQ.settled ? 1 : 0) + "|" + (MQ ? MQ.q : "");
  if(rk !== revKey){ revKey = rk; if(E.reset) E.reset(); }
  $("boardCard").classList.toggle("locked", !!(MQ && !MQ.settled));
  E.layoutBoard(); E.renderBoard(); paintTap();
}
let hintKey = "", revKey = "";
const LOCK = () => `<span class="lock">${MQ && MQ.steps[0].t === "chain" ? "Check your answer to see the values and the reasons." : "Check your answer to see the steps."}</span>`;
const tipText = s => itXt(s.tip);
/* x and y in the step words are italic */
const itXt = s => String(s || "").replace(/(^|[^A-Za-z&;#<\/"=-])([xyr])(?![A-Za-z;>"=])/g, '$1<i class="mv">$2</i>').replace(/(\d)([xy])(?![A-Za-z])/g, '$1<i class="mv">$2</i>');
const stepHTML = (i, lim, measure) => { const s = E.ST[i]; return s ? `<span><b>${i}. ${itXt(s.t)}</b> ${tipText(s) || ""}${i >= lim && MQ && !MQ.settled && lastStepM() > 1 && (measure || !MS.tw) ? " " + LOCK() : ""}</span>` : ""; };
function fitHint(){
  const h = $("bHint"), key = MQ && (MQ.eng + "|" + E.ST.length + "|" + (MQ.settled ? 1 : 0)) + "@" + h.clientWidth;
  if(key === hintKey) return;
  hintKey = key;
  const keep = h.innerHTML, was = h.style.minHeight; h.style.minHeight = "";
  let mx = 0; const lim = limitStep();
  E.ST.forEach((s, i) => { if(!i || i > lim) return; h.innerHTML = stepHTML(i, lim, true); mx = Math.max(mx, h.scrollHeight); });
  h.innerHTML = keep; h.dataset.sig = "\u0000";
  h.style.minHeight = mx + "px";
  /* a taller hint takes room from the board: size the board again */
  if(was !== h.style.minHeight) requestAnimationFrame(() => { if(fitBoard()) paintModel(); });
}
/* is there a step to look at before checking? */
const hasHelp = it => { const a = E && E.IDX[Array.isArray(it.stop) ? it.stop[0] : it.stop]; return a != null && a > startIdx(it) || !!it.stepT; };
const HINT_FIG = () => lastStepM() <= 1 ? "Use the angles, not your eyes." : !hasHelp(MQ) ? "After you check, the steps are here to look through." : Q.levelKey === "spicy" ? "After you check, the steps are here to look through." : "Stuck? Press <b>Show me</b> for a hint about where to look. Your teacher can see when you use it.";
function renderHint(){
  const h = $("bHint");
  if(!E || gated(MQ)){ if(h.dataset.sig !== ""){ h.innerHTML = ""; h.dataset.sig = ""; h.style.minHeight = ""; } return; }
  fitHint();
  const html = figOnly(MQ) ? `<span>${HINT_FIG()}</span>` : stepHTML(MS.step, limitStep());
  if(h.dataset.sig !== html){ h.innerHTML = html; h.dataset.sig = html; }
}
function panelHead(){
  const has = !!E && !gated(MQ), fig = has && figOnly(MQ);
  const none = has && (lastStepM() <= 1 || (!MQ.settled && limitStep() <= startIdx(MQ) && (!fig || !hasHelp(MQ) || MQ.stop === MQ.start)));
  $("stepBox").style.visibility = has && !none && !(fig && Q.levelKey === "spicy") ? "" : "hidden";
  if(!has) return;
  $("mBack").style.visibility = fig ? "hidden" : "";
  if(fig){ $("stepCap").innerHTML = "Stuck?"; $("mNext").disabled = false; $("mNext").innerHTML = "Show me &#9656;"; $("mNext").title = "Ask for the model (recorded)"; return; }
  const n = MQ.settled ? lastStepM() : Math.max(limitStep(), 1), k = MS.step, st = E.ST[k], lim = limitStep();
  $("stepCap").innerHTML = `<b>${k}/${n}</b> ${st ? itXt(st.t) : ""}`;
  $("mBack").disabled = k <= 1 && !MS.tw;
  const locked = k >= lim && !MQ.settled && !MS.tw;
  $("mNext").disabled = k >= lim && !MS.tw;
  $("mNext").innerHTML = locked ? "Check first" : "Show me &#9656;";
  $("mNext").title = locked ? "Check your answer to see the values and the reasons" : "Next step";
}
function paintModel(){
  const it = MQ, none = !it || !it.mq;
  $("work").classList.toggle("noModel", none);
  $("boardCard").hidden = none;
  if(none){ $("work").classList.remove("picInModel"); $("tapLayer").innerHTML = ""; return; }
  const g = gated(it);
  $("work").classList.toggle("picInModel", !g && !!it.pic && !!it.same);
  $("gate").hidden = !g;
  $("boardCard").classList.toggle("isGated", g);
  if(g){ $("board").textContent = ""; if(E && E.reset) E.reset(); $("tapLayer").innerHTML = ""; renderHint(); panelHead(); return; }
  renderBoardQ(); renderHint(); panelHead();
  it.mStep = MS.step;
}
let raf = 0, lastT = 0;
function wake(){ if(!raf){ lastT = performance.now(); raf = requestAnimationFrame(loop); } }
function loop(now){
  raf = 0;
  const dt = Math.min(64, Math.max(0, now - lastT)) * (MS.speed || 1); lastT = now;
  let busy = false;
  if(MS.tw){
    MS.pr += MS.tw.dir * dt / MS.tw.dur;
    if(MS.tw.dir > 0 && MS.pr >= 1){ MS.pr = 1; MS.tw = null; }
    else if(MS.tw.dir < 0 && MS.pr <= 0){ MS.step--; MS.pr = 1; MS.tw = null; }
    else busy = true;
  }
  paintModel();
  if(busy && !raf) raf = requestAnimationFrame(loop);
}
function startTw(dir){
  const st = E && E.ST[MS.step];
  if(reduceMotion){ if(dir > 0) MS.pr = 1; else { MS.step--; MS.pr = 1; } MS.tw = null; paintModel(); return; }
  MS.tw = { dir, dur:st && st.dur || 1300 };
  wake();
}
function modelNext(){
  if(!MQ || !MQ.mq || gated(MQ)) return;
  /* at Medium the first press asks for the model, and that is recorded */
  if(figOnly(MQ)){ if(Q.levelKey !== "medium") return; MQ.modelOpen = true; MQ.modelUsed = true; hintKey = ""; feedback(MQ); }
  if(MS.tw){ if(MS.tw.dir > 0){ MS.pr = 1; MS.tw = null; paintModel(); } else { MS.tw.dir = 1; wake(); } return; }
  if(MS.step >= limitStep()) return;
  MS.step++; MS.pr = 0; startTw(1);
}
function modelBack(){
  if(!MQ || !MQ.mq || gated(MQ)) return;
  if(MS.tw){ if(MS.tw.dir < 0){ MS.step--; MS.pr = 1; MS.tw = null; paintModel(); } else { MS.tw.dir = -1; wake(); } return; }
  if(MS.step <= 1) return;
  MS.pr = 1; startTw(-1);
}
$("mNext").addEventListener("click", modelNext);
$("mBack").addEventListener("click", modelBack);

/* ---------- angles to click on the board: the same as the ones on the card ---------- */
function paintTap(){
  const it = MQ, lay = $("tapLayer"), s = it && it.steps[0];
  if(!it || !it.tapG || it.settled || !E || MS.tw){ if(lay.innerHTML){ lay.innerHTML = ""; lay.dataset.sig = ""; } return; }
  lay.setAttribute("viewBox", `0 0 ${E.G.W} ${E.G.H}`);
  let h = ""; try{ E.G.e = 1; E.sceneAt(MS.step); h = tapSVG(it.tapG(E), s.sel, E.G.u); } catch(e){ if(window.__ACQ_DEBUG__) console.error(e); }
  if(lay.dataset.sig !== h || !lay.innerHTML){ lay.innerHTML = h; lay.dataset.sig = h; }
}
/* =====================================================================
   MARKING — the value and the reason are marked separately. A nudge, and
   an unreadable or unfinished answer, are free. A wrong value that comes
   from a known mistake says so; a wrong reason says what that reason is
   for. "x can't be found" is right only when nothing on the figure says
   that the lines are parallel. An angle's name is right with its letters
   in either order, and with any letter that lies on the same arm.
   ===================================================================== */
const eqv = (a, b) => Math.abs(a - b) <= 1e-6 * Math.max(1, Math.abs(b));
const dpWord = dp => dp === 0 ? "a whole number" : `${wordN(dp)} decimal place${dp === 1 ? "" : "s"}`;
function markNum(f, raw, all){
  if(empty(raw)) return { invalid:PARSE_MSG.empty };
  const r = readNum(raw);
  if(r.err) return { invalid:PARSE_MSG[r.err] || PARSE_MSG.num };
  const x = r.x, dp = f.dp, tol = f.tol;
  if(f.int && !Number.isInteger(x) && !eqv(x, Math.round(x))) return { invalid:"Type a whole number." };
  if(f.chk){ const c = f.chk(x, all || []); if(c === true) return { ok:true }; if(c && c.nudge) return { nudge:c.nudge }; }
  if(tol != null){
    if(Math.abs(x - f.ans) <= tol + 1e-9) return { ok:true };
  } else if(dp == null){
    if(eqv(x, f.ans)) return { ok:true };
  } else {
    if(eqv(x, f.ans) && (r.frac || r.dpW <= dp)) return { ok:true };
    if(f.tolX && (r.dpW || 0) >= dp && Math.abs(x - f.ans) <= f.tolX) return { ok:true };
    if(eqv(rd(x, dp), f.ans) && !eqv(x, f.ans)) return { nudge:`That's it before rounding: now round it to ${dpWord(dp)}.` };
    if(eqv(x, f.ans)) return { ok:true };
    if(r.dpW < dp && eqv(rd(f.ans, r.dpW), x)) return { nudge:`Nearly: give it to ${dpWord(dp)}.` };
    if(r.dpW > dp && Math.abs(x - f.ans) <= .5 * Math.pow(10, -dp) + 1e-9) return { nudge:`That has more decimal places than the question asks for: round it to ${dpWord(dp)}.` };
  }
  const near = o => Math.abs(x - o.x) <= .5 * Math.pow(10, -Math.min(r.dpW || 0, 9)) * (r.frac ? 0 : 1) + 1e-6 * Math.max(1, Math.abs(o.x)) || (dp != null && eqv(rd(x, dp), rd(o.x, dp)));
  const nu = (f.nudges || []).find(near);
  if(nu) return { nudge:nu.msg };
  const sl = (f.slips || []).find(o => near(o) || (tol != null && Math.abs(x - o.x) <= tol / 2 + 1e-9));
  if(sl) return { ok:false, why:sl.msg };
  return { ok:false };
}
const nameQ = r => /^[a-z]$/.test(r.name) ? LT(r.name) : r.name.startsWith("∠") ? ANGN(r.name.slice(1)) : r.name;
/* an angle's name as typed: ∠PQR, pqr, "angle PQR"; the letters only */
const readName = raw => String(raw || "").toUpperCase().replace(/ANGLE|∠|[^A-Z]/g, "");
function markName(s){
  const n = readName(s.val), fig = s.fig, P = Object.keys(fig.pts), v = s.nm[1];
  if(!n) return { invalid:PARSE_MSG.name };
  const odd = [...n].find(l => !P.includes(l)); if(odd) return { invalid:`There is no ${PTN(odd)} on this figure.` };
  if(n.length === 1 && n === v) return { nudge:s.one ? `${ANGN(v)} is right, and here it is enough. Now write it with three letters.` : `${PTN(v)} is the corner, but more than one angle has its corner there. Use three letters.` };
  if(n.length !== 3 || new Set(n).size < 3) return { invalid:"Use three different letters: an arm, the corner, the other arm." };
  if(n[1] === v && AC.sameAngle(fig, n, s.nm)) return { ok:true };
  const why = n[1] !== v ? `The middle letter is the corner. The corner of the shaded angle is at ${PTN(v)}, not at ${PTN(n[1])}.` : `The corner is right. Now follow the two arms of the shaded angle: which letters are on them?`;
  return { ok:false, fix:`${why} ${s.why()}` };
}
function markStep(it, s){
  if(s.t === "name") return markName(s);
  if(s.t === "cf"){
    const R0 = s.rows, P0 = s.picks; if(R0.some((r, i) => !P0[i])) return { invalid:PARSE_MSG.cf };
    const mk = R0.map((r, i) => P0[i] === r.a), bad = mk.filter(x => !x).length;
    return { ok:!bad, marks:mk, fix:bad ? `${bad === 1 ? "One of them isn’t" : bad === R0.length ? "None of them is" : `${cap(wordN(bad))} of them aren’t`} right. ${s.nudge || "Look again at each one."} Change ${bad === 1 ? "it" : "them"}, then check again.` : null };
  }
  if(s.t === "chain"){
    const isV = r => !r.st && !r.eq, need = s.rows.map((r, i) => isV(r) ? i : null).filter(i => i != null);
    /* "x can't be found" */
    if(s.cant && s.cantOn){ const ok = !!s.cant.no; return { ok, vOK:ok, rOK:ok, eOK:true, cantTried:true, vmarks:s.rows.map(() => null), rmarks:s.rows.map(r => r.r && !ok ? false : null), emarks:s.rows.map(() => null), marks:null, fix:ok ? null : s.cant.why }; }
    if(s.rows.some((r, i) => r.eq && !s.esel[i])) return { invalid:"Choose an equation first." };
    if(need.some(i => empty(s.vals[i]))) return { invalid:need.length > 1 ? PARSE_MSG.vals : s.cant ? "Type the angle, or choose “x can’t be found”." : PARSE_MSG.empty };
    const res = s.rows.map((r, i) => !isV(r) ? { ok:true } : markNum({ ans:r.ans, dp:null, tol:null, int:false, slips:r.slips || [], nudges:[] }, s.vals[i]));
    const inv = res.find(x => x.invalid); if(inv) return { invalid:inv.invalid };
    if(s.rows.some((r, i) => r.r && !s.rsel[i])) return { invalid:need.length ? PARSE_MSG.reasons : PARSE_MSG.rsOnly };
    if(s.cant && s.cant.no) return { ok:false, vOK:false, rOK:true, eOK:true, vmarks:s.rows.map(() => false), rmarks:s.rows.map(() => null), emarks:s.rows.map(() => null), marks:null, fix:s.cant.why };
    const vm = res.map(x => !!x.ok), rm = s.rows.map((r, i) => r.r ? s.rsel[i] === r.r : null), em = s.rows.map((r, i) => r.eq ? s.esel[i] === r.eok : null), eOK = em.every(x => x !== false);
    const vOK = vm.every(Boolean), rOK = rm.every(x => x !== false), many = s.rows.length > 1 && !s.rows.some(r => r.eq);
    let msg = "";
    /* the equation first: a value that follows from a wrong one was worked out correctly */
    if(!eOK){
      const k = em.indexOf(false), r = s.rows[k], o = r.eopts.find(x => x[0] === s.esel[k]), y = readNum(s.vals[need[0]]);
      msg += `The equation isn’t right. ${o[3]} ${!vOK && o[2] != null && !y.err && Math.abs(y.x - o[2]) < .06 ? "You solved it correctly, so start again from the equation." : ""} `;
    }
    if(!vOK && eOK){ const k = vm.indexOf(false), r = s.rows[k]; msg += (many ? `Look at ${nameQ(r)} first. ` : "") + itX(res[k].why || r.hint || "") + " "; }
    if(!rOK){
      const k = rm.indexOf(false), r = s.rows[k], u = USEIT[s.rsel[k]] || "it is for something else";
      msg += `${s.rows.length > 1 && !r.eq ? `For ${r.st ? r.name : nameQ(r)}, “${RSS(s.rsel[k])}` : `“${cap(RSS(s.rsel[k]))}`}” doesn’t fit: ${u}. `;
    }
    return { ok:vOK && rOK && eOK, vOK, rOK, eOK, vmarks:vm, rmarks:rm, emarks:em, marks:null, fix:vOK && rOK && eOK ? null : msg };
  }
  if(s.sel == null) return { invalid:s.lines ? "Choose a line first." : "Choose an answer first." };
  const o = s.opts[s.sel], ok = !!o.ok;
  return { ok, marks:s.opts.map((x, i) => i === s.sel ? ok : null), fix:ok ? null : (o.why ? o.why + " " : "") + s.why() };
}
/* =====================================================================
   THE CARD — one question and one answer. Usually that is an angle and
   the reason for it: with one or two steps the reasons are buttons, with
   more they are a list to choose from beside each angle. Also a choice, a
   line of working, an angle to click, a name to write, or things to sort.
   ===================================================================== */
const Q = { levelKey:null, items:[], i:0, calcUsed:false };
const cur = () => Q.items[Q.i];
const lv = () => LEVELS[Q.levelKey];
const stacked = () => window.innerWidth <= 980;
let lastInput = null;
function setPrompt(msg, kind){ const f = $("fb"); if(!f) return; f.className = "fb" + (kind ? " " + kind : ""); f.innerHTML = msg; }
/* the verdict on the answer and the verdict on the reason, side by side */
const verdict = s => {
  const vr = s.rows.filter(r => !r.st && !r.eq), vs = vr.length, rs = s.rows.filter((r, i) => r.r && s.rfirst[i] !== null).length, ang = vr.every(r => r.unit === "°") ? "angle" : "value";
  const chip = (ok, a) => `<span class="vd ${ok ? "ok" : "no"}">${ok ? "✓" : "✗"} ${a}</span>`;
  return `<div class="vds">${s.efirst != null ? chip(s.efirst, "Equation") : ""}${vs ? chip(s.vfirst, vs > 1 ? cap(ang) + "s" : cap(ang)) : ""}${rs ? chip(s.rfirst.every(x => x !== false), rs > 1 ? "Reasons" : "Reason") : ""}</div>`;
};
function feedback(it){
  const s = it.steps[0], arrow = stacked() ? "↓" : "→";
  if(s.first === null){
    if(s.nudgeText) return setPrompt(s.nudgeText, "warn");
    if(it.tapG || !it.mq || it.after || figOnly(it) || !hasHelp(it)) return setPrompt("", "");
    if(s.t === "chain") return setPrompt(`<span class="hIco" aria-hidden="true">${arrow}</span><span>Use the model if it helps: <b>Show me</b> points out where to look.</span>`, "hint");
    return setPrompt("", "");
  }
  const work = s.t === "chain" ? s.why() : "";
  if(s.skipped) return setPrompt(s.cant && s.cant.no ? `<b>Skipped.</b> ${s.cant.why}` : s.t === "chain" ? `<b>Skipped.</b> Here is the working.${work}` : `<b>Skipped.</b> ${s.why()}`, "bad");
  if(s.cant && s.cant.no){
    if(s.first) return setPrompt(`<b>✓ Right first time!</b> ${s.cant.why}`, "good");
    if(s.last) return setPrompt(`<b>✓ Fixed. Well done.</b> ${s.cant.why}`, "fixed");
    return setPrompt(`<b>Not quite.</b> ${s.fixText || s.cant.why}`, "bad");
  }
  if(s.t === "chain"){
    if(s.last && s.vfirst && s.efirst !== false && s.rfirst.every(x => x !== false)) return setPrompt(`<b>Right first time!</b>${verdict(s)}${work}`, "good");
    if(s.last) return setPrompt(`<b>✓ Fixed. Well done.</b>${work}`, "fixed");
    if(s.nudgeText) return setPrompt(s.nudgeText, "warn");
    return setPrompt(`${s.tries === 1 ? verdict(s) : ""}<div>${s.fixText || ""}</div>${work}`, "bad");
  }
  if(s.first) return setPrompt(`<b>✓ Right first time!</b> ${s.why()}`, "good");
  if(s.last) return setPrompt(`<b>✓ Fixed. Well done.</b>`, "fixed");
  setPrompt(`<b>Not quite.</b> ${s.fixText || s.why()}`, "bad");
}
/* ---------- a value and a reason ---------- */
/* buttons while they are few and short enough to read at a glance; a list when there are several steps */
const chipReasons = s => { const n = s.rows.filter(r => r.r).length, most = Math.max(0, ...s.rows.map(r => r.opts ? r.opts.length : 0)); return n <= 1 || (n === 2 && most <= 2); };
const plainT = h => String(h).replace(/<[^>]+>/g, "");
const reasonBtns = (s, r, i, rm, locked, nm) => `<div class="rBtns${r.opts.length === 2 ? " two" : ""}" role="radiogroup" aria-label="The reason for ${esc(plainT(nm))}">` + r.opts.map(o => { const k = o, on = s.rsel[i] === k; return `<button type="button" class="rBtn${on ? " on" + rm : ""}${locked && k === r.r && !(s.cant && s.cant.no) ? " right" : ""}${s.first !== null && k === r.r ? " isR" : ""}" role="radio" aria-checked="${on}" data-rb="${i}" data-k="${k}"${locked ? " disabled" : ""}>${RSN(k)}</button>`; }).join("") + `</div>`;
const reasonList = (s, r, i, rm, rk, locked) => `<span class="brk"><select class="chWhy${rm}" data-r="${i}"${locked ? " disabled" : ""} aria-label="The reason for ${esc(plainT(r.name))}"><option value="">Choose a reason…</option>` + r.opts.map(k => `<option value="${k}"${s.rsel[i] === k ? " selected" : ""}>${RSN(k)}</option>`).join("") + `</select></span>`
  + (locked && rk && rk[i] === false ? `<span class="chKey">${RSS(r.r)}</span>` : "");
/* what has to be chosen before the values are asked for */
const waitFor = s => s.rows[0].eq && !s.esel[0] ? "eq" : null;
function chainHTML(it, s){
  const locked = s.last || s.skipped, vk = s.vmarks, rk = s.rmarks, chips = chipReasons(s);
  /* a line to draw in, or an equation, is chosen first: the steps that use it come after */
  const wait = waitFor(s) && !locked;
  let h = `<div class="chain${locked ? " locked" : ""}${s.cantOn ? " cantOn" : ""}${chips ? " chips" : " lists"}${s.rows.length > 2 ? " many" : ""}">`;
  s.rows.forEach((r, i) => {
    if(wait && i) return;
    const vm = vk && vk[i] != null ? (vk[i] ? " right" : " wrong") : "", rm = rk && r.r && rk[i] != null ? (rk[i] ? " right" : " wrong") : "", val = s.vals[i] == null ? "" : esc(s.vals[i]);
    if(r.pre) h += `<div class="chPre">${r.pre}</div>`;
    /* the equation, and the reason for it: then the length has a line of its own */
    if(r.eq){
      const em = s.emarks ? (s.emarks[i] ? " right" : " wrong") : "";
      h += `<div class="chRow eqRow"><div class="eqH">${r.ask}</div><div class="eqBtns n${r.eopts.length}" role="radiogroup" aria-label="${esc(r.ask)}">` + r.eopts.map(o => { const on = s.esel[i] === o[0];
        return `<button type="button" class="eqBtn${on ? " on" + em : ""}${locked && o[0] === r.eok ? " right" : ""}" role="radio" aria-checked="${on}" data-eb="${i}" data-k="${o[0]}"${locked ? " disabled" : ""}>${o[1]}</button>`; }).join("") + `</div>`
        + (s.esel[i] || locked ? `<span class="chBec">because</span>${reasonBtns(s, r, i, rm, locked, "the equation")}` : "") + `</div>`;
      return;
    }
    if(r.st){ h += `<div class="chRow stRow"><span class="chName">${r.name}</span><span class="chBec">because</span>${chips ? reasonBtns(s, r, i, rm, locked, r.name) : reasonList(s, r, i, rm, rk, locked)}</div>`; return; }
    const nm = /^[a-z]$/.test(r.name) || r.name.startsWith("∠") ? NAMEQ(r.name) : r.name;
    const why = r.opts ? (chips
      ? reasonBtns(s, r, i, rm, locked, r.name) : reasonList(s, r, i, rm, rk, locked)) : "";
    h += `<div class="chRow${r.opts ? "" : " noR"}${plainT(r.name).length > 8 ? " longN" : ""}"><span class="chName">${cap0(nm, r.name)}</span><span class="chEq">=</span>`
      + `<span class="chVal"><input class="cell ans dec${vm}" data-v="${i}" data-ty="num" inputmode="decimal" autocomplete="off" autocorrect="off" spellcheck="false" value="${val}"${locked ? " readonly" : ""} aria-label="${esc(plainT(r.name))}: your value"><span class="unitS">${r.unit}</span></span>`
      + (why ? `<span class="chBec">because</span>${why}` : "") + `</div>`;
  });
  if(s.cant){
    const on = s.cantOn, m = on && s.last ? " right" : on && s.vmarks ? " wrong" : locked && s.cant.no ? " right" : "";
    h += `<button type="button" class="cantB${on ? " on" : ""}${m}" data-cant aria-pressed="${!!on}"${locked ? " disabled" : ""}><span>${LT("x")} can’t be found</span></button>`;
  }
  return h + `</div>`;
}
const cap0 = (h, name) => plainT(name).length > 8 && !name.startsWith("∠") ? cap(h) : h;
function answerHTML(it, s){
  if(s.t === "name"){
    const lock = s.last || s.skipped, m = s.marked ? (s.last ? " right" : " wrong") : "";
    return `<div class="nameQ"><div class="nameL"><span class="angS">∠</span><input class="cell ans nameI${m}" id="nameI" maxlength="12" autocomplete="off" autocorrect="off" autocapitalize="characters" spellcheck="false" value="${esc(s.val)}"${lock ? " readonly" : ""} aria-label="The angle’s name, three letters"></div>`
      + (lock ? "" : `<div class="ltrs" role="group" aria-label="Letters on the figure">${Object.keys(s.fig.pts).sort().map(l => `<button type="button" class="ltr" data-l="${l}">${l}</button>`).join("")}<button type="button" class="ltr del" data-l="" aria-label="Delete the last letter">⌫</button></div><div class="typeHint">Type three letters, or press them.</div>`) + `</div>`;
  }
  if(s.t === "cf"){
    const lock = s.last || s.skipped, B = (i, v, w) => { const on = s.picks[i] === v, m = lock && s.rows[i].a === v ? " right" : on && s.marks ? s.marks[i] ? " right" : " wrong" : ""; return `<button class="cfB${on ? " on" : ""}${m}" type="button" data-cf="${i}${v}" aria-pressed="${on}"${lock ? " disabled" : ""}>${w}</button>`; };
    return `<div class="cfQ${s.labs.length > 2 ? " many" : ""}" style="--cf:${s.labs.length}">${s.rows.map((r, i) => `<div class="cfL"><span>${r.h}</span>${s.labs.map(([v, w]) => B(i, v, w)).join("")}</div>`).join("")}</div>`;
  }
  if(s.t === "mc"){
    const locked = s.last || s.skipped, key = i => s.lines ? (i < s.opts.length - 1 ? i + 1 : "✓") : "ABCDEFGH"[i];
    if(it.tapG) return `<div class="mcNums" role="group" aria-label="The numbers on the figure">` + s.opts.map((o, i) => { const st = s.marks && s.marks[i] != null ? (s.marks[i] ? " right" : " wrong") : ""; return `<button class="mcOpt num${s.sel === i ? " on" : ""}${st || (locked && o.ok ? " right" : "")}" type="button" data-opt="${i}"${locked ? " disabled" : ""}>${o.h}</button>`; }).join("") + `</div>`;
    return `<div class="mcList${it.mcRow ? " row" : ""}${it.mcTwo ? " two" : ""}${s.lines ? " lines" : ""}">` + s.opts.map((o, i) => {
      const st = s.marks && s.marks[i] != null ? (s.marks[i] ? " right" : " wrong") : "", show = locked && o.ok ? " right" : "";
      return `<button class="mcOpt${s.sel === i ? " on" : ""}${st || show}" type="button" data-opt="${i}"${locked ? " disabled" : ""}><span class="key">${key(i)}</span><span class="mo">${o.h}</span></button>`;
    }).join("") + `</div>`;
  }
  const wait = waitFor(s), nV = s.rows.filter(r => !r.st && !r.eq).length;
  return chainHTML(it, s) + (s.last || s.skipped ? "" : `<div class="typeHint">${wait === "eq" ? "First choose the equation. Then solve it." : s.rows[0].eq ? "Now solve it." : s.rows.length > 1 && nV ? "Type each angle, then choose the reason for it." : ""}</div>`);
}
function paint(){
  const it = cur(); if(!it) return;
  loadModel(it);
  $("qCounter").textContent = `Question ${Q.i + 1} / ${Q.items.length}`;
  $("progressFill").style.width = (Q.items.filter(x => x.settled).length / Q.items.length * 100) + "%";
  const s = it.steps[0];
  const qLen = String(it.q || "").replace(/<[^>]+>/g, "").length;
  let h = `<div class="qBody${s.t === "mc" ? " isMC" : ""}${s.t === "chain" ? " isChain" : ""}${s.t === "name" ? " isName" : ""}${it.tapG ? " isTap" : ""}${qLen > 130 ? " long" : ""}${it.pic ? " withPic" : ""}${it.settled ? " done" : ""}">`;
  if(it.q) h += `<div class="qText">${it.q}</div>`;
  if(it.pic) h += `<div class="qPic">${it.pic}</div>`;
  h += answerHTML(it, s);
  h += `<div class="checkRow">` + (s.last || s.skipped ? "" : `<button class="checkBtn" type="button" data-check="0">${s.first === null ? "Check" : "Check again"}</button>`)
    + (s.t === "chain" && s.rows.some(r => !r.st && !r.eq) && !(s.last || s.skipped) && Calc.allowed ? `<button class="calcInline" type="button" data-calc title="Open the calculator">${CALC_ICO}<span>Calculator</span></button>` : "") + `</div>`;
  h += `<div class="fb" id="fb" aria-live="polite"></div></div>`;
  $("qCard").innerHTML = h;
  feedback(it);
  bindCard();
  if(it.mq && !it.seen && !gated(it)){ it.seen = true; MS.step = startIdx(it); MS.pr = reduceMotion ? 1 : 0; if(!reduceMotion) startTw(1); }
  fitEqs();
  paintModel();
  if(fitBoard()) paintModel();
  fitPic();
  $("prevBtn").disabled = Q.i === 0;
  $("nextBtn").innerHTML = Q.i === Q.items.length - 1 ? "Finish →" : "Next →";
  $("nextBtn").classList.toggle("ready", !!it.settled);
}
/* on a laptop the whole question fits the screen: if the card runs past the bottom, its picture gives up the room */
const natBottom = el => Math.max(0, ...[...el.children].filter(c => !c.hidden && getComputedStyle(c).display !== "none").map(c => c.getBoundingClientRect().bottom));
function fitPic(side){
  const card = $("qCard"), body0 = card.querySelector(".qBody");
  if(!side && body0) { body0.classList.remove("side", "tight", "tighter"); if(cur().sideBy && window.innerWidth > 980) body0.classList.add("side"); }
  document.body.classList.remove("tall");
  const svg = [...card.querySelectorAll(".qPic > svg")].find(e => e.getClientRects().length);
  card.style.removeProperty("--fitH"); card.style.removeProperty("--fitMin");
  if(window.innerWidth <= 980) return;
  const board = $("boardCard"), body = card.querySelector(".qBody") || card, wrap = $("boardWrap");
  for(let g = 0; g < 4; g++){
    const over = document.documentElement.scrollHeight - window.innerHeight;
    if(over <= 0) break;
    const cN = natBottom(body), bN = board.hidden ? 0 : natBottom(board), T = Math.max(cN, bN) - over;
    let moved = false;
    if(svg && cN > T){
      const h = svg.getBoundingClientRect().height, want = Math.max(body0 && body0.classList.contains("isChain") ? 112 : 150, Math.floor(h - (cN - T) - 2));
      if(want < h - 1){ card.style.setProperty("--fitMin", "0px"); card.style.setProperty("--fitH", want + "px"); moved = true; }
    }
    if(!board.hidden && bN > T){
      const h = wrap.offsetHeight, want = Math.max(236, Math.floor(h - (bN - T) - 2));
      if(want < h - 1){ wrap.style.height = want + "px"; paintModel(); moved = true; }
    }
    if(!moved) break;
  }
  /* still too tall: the choices go beside the picture */
  if(!side && body0 && (body0.classList.contains("isMC") || body0.querySelectorAll(".eqLine").length >= 2) && svg && svg.getClientRects().length
     && document.documentElement.scrollHeight - window.innerHeight > 0){ body0.classList.add("side"); fitPic(true); return; }
  if(body0) for(const c of ["tight", "tighter"]){
    if(document.documentElement.scrollHeight - window.innerHeight <= 2) break;
    body0.classList.add(c);
  }
  document.body.classList.toggle("tall", document.documentElement.scrollHeight - window.innerHeight > 2);
}
function fitEqs(){
  $("qCard").querySelectorAll(".eqLine").forEach(el => {
    el.style.fontSize = ""; el.classList.add("one");
    const base = parseFloat(getComputedStyle(el).fontSize);
    let f = base, guard = 0;
    const over = () => el.scrollWidth > el.clientWidth + 1;
    while(over() && f > base * .6 && guard++ < 20){ f *= .95; el.style.fontSize = f + "px"; }
    if(over()) el.classList.remove("one");
  });
}
function bindCard(){
  const card = $("qCard"), it = cur(), s = it.steps[0];
  lastInput = card.querySelector("input[data-v]:not([readonly])");
  /* the angles of a question that is done: the right one green */
  if(it.tapG) card.querySelectorAll(".qPic [data-tap]").forEach(g => { const i = +g.dataset.tap; g.classList.toggle("on", !it.settled && s.sel === i); g.classList.toggle("right", it.settled && s.opts[i].ok); g.classList.toggle("wrong", it.settled && s.sel === i && !s.opts[i].ok); });
  card.querySelectorAll("input[data-v]").forEach(inp => {
    inp.addEventListener("focus", () => { lastInput = inp; Calc.paint(); });
    inp.addEventListener("input", () => { s.vals[+inp.dataset.v] = inp.value; inp.classList.remove("right", "wrong"); uncant(card, s); });
    inp.addEventListener("keydown", e => {
      if(e.key !== "Enter") return;
      e.preventDefault();
      if(s.last || s.skipped){ next(); return; }
      if(s.t === "chain"){
        /* a value done: its reason next, then the next value */
        const sel = card.querySelector(`select[data-r="${inp.dataset.v}"], [data-rb="${inp.dataset.v}"]`);
        if(sel && !s.rsel[+inp.dataset.v]){ sel.focus(); return; }
      }
      const allI = [...card.querySelectorAll("input[data-v]:not([readonly])")], k = allI.indexOf(inp);
      const nextEmpty = allI.slice(k + 1).find(x => empty(s.vals[+x.dataset.v]));
      if(nextEmpty){ nextEmpty.focus(); return; }
      check();
    });
  });
  card.querySelectorAll("[data-opt]").forEach(b => b.addEventListener("click", () => pickOpt(+b.dataset.opt)));
  card.querySelectorAll(".qPic [data-tap]").forEach(g => g.addEventListener("click", () => pickOpt(+g.dataset.tap)));
  if(it.tapG && !it.settled) card.querySelectorAll("[data-opt]").forEach(b => { const hov = on => document.querySelectorAll(`[data-tap="${b.dataset.opt}"]`).forEach(g => g.classList.toggle("hov", on)); b.addEventListener("mouseenter", () => hov(true)); b.addEventListener("mouseleave", () => hov(false)); });
  const ni = $("nameI");
  if(ni && !ni.readOnly){
    const put = v => { s.val = v; ni.value = v; ni.classList.remove("right", "wrong"); };
    ni.addEventListener("input", () => { s.val = ni.value; ni.classList.remove("right", "wrong"); });
    ni.addEventListener("keydown", e => { if(e.key === "Enter"){ e.preventDefault(); check(); } });
    card.querySelectorAll(".ltr").forEach(b => { b.addEventListener("mousedown", e => e.preventDefault()); b.addEventListener("click", () => { const n = readName(s.val); put(b.dataset.l ? (n.length >= 3 ? b.dataset.l : n + b.dataset.l) : n.slice(0, -1)); }); });
  }
  card.querySelectorAll("[data-cf]").forEach(b => b.addEventListener("click", () => { const i = +b.dataset.cf[0]; s.picks[i] = b.dataset.cf.slice(1); b.parentNode.querySelectorAll("[data-cf]").forEach(x => { const on = x === b; x.classList.toggle("on", on); x.classList.remove("right", "wrong"); x.setAttribute("aria-pressed", on); }); }));
  /* "x can't be found": instead of an angle and a reason */
  card.querySelectorAll("[data-cant]").forEach(b => b.addEventListener("click", () => { s.cantOn = !s.cantOn; b.classList.remove("right", "wrong"); b.classList.toggle("on", s.cantOn); b.setAttribute("aria-pressed", String(s.cantOn)); b.closest(".chain").classList.toggle("cantOn", s.cantOn); }));
  card.querySelectorAll("[data-rb]").forEach(b => b.addEventListener("click", () => {
    const i = +b.dataset.rb; s.rsel[i] = b.dataset.k; uncant(card, s);
    b.parentNode.querySelectorAll(".rBtn").forEach(x => { x.classList.remove("right", "wrong"); x.classList.toggle("on", x === b); x.setAttribute("aria-checked", String(x === b)); });
  }));
  card.querySelectorAll("[data-eb]").forEach(b => b.addEventListener("click", () => {
    const i = +b.dataset.eb, first = !s.esel[i]; s.esel[i] = b.dataset.k; if(s.emarks) s.emarks = null;
    if(first){ paint(); const f = $("qCard").querySelector(".rBtn"); if(f) f.focus({ preventScroll:true }); return; }
    b.parentNode.querySelectorAll(".eqBtn").forEach(x => { x.classList.remove("right", "wrong"); x.classList.toggle("on", x === b); x.setAttribute("aria-checked", String(x === b)); });
  }));
  card.querySelectorAll(".rBtns, .eqBtns").forEach(g => g.addEventListener("keydown", e => {
    const a = [...g.querySelectorAll(".rBtn, .eqBtn")], k = a.indexOf(document.activeElement), d = { ArrowDown:1, ArrowRight:1, ArrowUp:-1, ArrowLeft:-1 }[e.key];
    if(d && k >= 0){ e.preventDefault(); a[(k + d + a.length) % a.length].focus(); }
  }));
  card.querySelectorAll("select[data-r]").forEach(sel => {
    sel.addEventListener("change", () => { s.rsel[+sel.dataset.r] = sel.value || null; sel.classList.remove("right", "wrong"); uncant(card, s); });
    sel.addEventListener("keydown", e => {
      if(e.key !== "Enter") return;
      e.preventDefault();
      const nx = [...card.querySelectorAll("input[data-v]:not([readonly])")].find(x => +x.dataset.v > +sel.dataset.r && empty(s.vals[+x.dataset.v]));
      if(nx){ nx.focus(); return; }
      check();
    });
  });
  card.querySelectorAll("[data-check]").forEach(b => b.addEventListener("click", check));
  card.querySelectorAll("[data-calc]").forEach(b => b.addEventListener("click", () => Calc.toggle(true)));
}
/* typing an angle or choosing a reason takes back "can't be found" */
function uncant(card, s){ if(!s.cantOn) return; s.cantOn = false; const b = card.querySelector("[data-cant]"); if(b){ b.classList.remove("on", "right", "wrong"); b.setAttribute("aria-pressed", "false"); b.closest(".chain").classList.remove("cantOn"); } }
/* a choice: the button, the angle on the card and the angle on the board all choose the same thing */
function pickOpt(i){
  const it = cur(), s = it.steps[0]; if(s.t !== "mc" || s.last || s.skipped) return;
  s.sel = i;
  $("qCard").querySelectorAll(".mcOpt").forEach(x => { x.classList.toggle("on", +x.dataset.opt === i); x.classList.remove("wrong"); });
  document.querySelectorAll("[data-tap]").forEach(g => g.classList.toggle("on", +g.dataset.tap === i));
  $("tapLayer").dataset.sig = "";
}
$("tapLayer").addEventListener("click", e => { const g = e.target.closest && e.target.closest("[data-tap]"); if(g) pickOpt(+g.dataset.tap); });
function focusAnswer(){
  const el = $("qCard").querySelector("input[data-v]:not([readonly]), #nameI:not([readonly])");
  if(el && !("ontouchstart" in window)) el.focus({ preventScroll:true });
}
function settle(it, ok){
  it.settled = true; it.correct = ok; it.seen = true;
  if(window.MMTSubmit && window.MMTSubmit.refresh) window.MMTSubmit.refresh();
  if(!it.mq) return;
  const keep = MS.step, all = ok && (it.steps[0].t !== "chain" || it.steps[0].last);
  loadModel(it, true);
  if(it.after){ MS.step = 1; MS.pr = 1; }
  else if(all){ MS.step = clamp(keep, 1, lastStepM()); MS.pr = 1; }
  else { MS.step = lastStepM(); MS.pr = reduceMotion ? 1 : 0; if(!reduceMotion) startTw(1); }
}
function check(){
  const it = cur(), s = it.steps[0];
  if(s.last || s.skipped) return;
  const res = markStep(it, s);
  if(res.invalid){ setPrompt(res.invalid, "warn"); return; }
  if(res.nudge){ s.nudges++; setPrompt(res.nudge, "warn"); return; }
  s.nudgeText = null; s.tries = (s.tries || 0) + 1; s.marked = true;
  s.marks = res.marks; s.last = res.ok; s.fixText = res.fix;
  if(s.t === "chain"){ s.vmarks = res.vmarks; s.rmarks = res.rmarks; s.emarks = res.emarks; }
  if(s.first === null){
    /* the answer and the reasons are scored apart: this question's mark is for the answer */
    s.first = s.t === "chain" && s.rows.some(r => !r.st && !r.eq) ? res.vOK : res.ok;
    if(s.t === "chain"){ s.vfirst = res.vOK; s.rfirst = res.rmarks; s.efirst = s.rows.some(r => r.eq) ? res.eOK : null; }
    settle(it, s.first);
    if(res.ok) confetti(1);
  }
  paint();
  const fb = $("fb"); if(fb && fb.scrollIntoView) fb.scrollIntoView({ block:"nearest", behavior:reduceMotion ? "auto" : "smooth" });
  if(res.ok) $("nextBtn").focus({ preventScroll:true }); else if(s.t !== "chain" || !res.vOK) focusAnswer();
}
function skipStep(s){ if(s.first === null){ s.first = false; s.last = false; s.skipped = true; if(s.t === "chain"){ s.vfirst = false; s.rfirst = s.rows.map(r => r.r && !(s.cant && s.cant.no) ? false : null); s.efirst = s.rows.some(r => r.eq) ? false : null; } } }
function next(){
  const it = cur();
  if(!it.settled){ it.steps.forEach(skipStep); settle(it, false); }
  if(Q.i < Q.items.length - 1){ Q.i++; paint(); focusAnswer(); window.scrollTo({ top:0, behavior:reduceMotion ? "auto" : "smooth" }); }
  else finish();
}

/* The panel is sized to the real page: the board gets what is left */
function fitBoard(){
  const wrap = $("boardWrap");
  if(window.innerWidth <= 980 || $("boardCard").hidden){ if(wrap.style.height && window.innerWidth > 700) wrap.style.height = ""; return false; }
  const work = $("work"), card = $("boardCard");
  const wr = work.getBoundingClientRect(), nav = document.querySelector(".navRow").getBoundingClientRect();
  const lay = getComputedStyle(document.querySelector(".layout"));
  const outside = (wr.top + window.scrollY) + (nav.bottom - wr.bottom) + parseFloat(lay.paddingBottom) + document.querySelector(".brandFoot").offsetHeight;
  const cs = getComputedStyle(card);
  let extra = parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom) + parseFloat(cs.borderTopWidth) + parseFloat(cs.borderBottomWidth);
  const kids = [...card.children].filter(c => c !== wrap && !c.hidden && getComputedStyle(c).display !== "none");
  kids.forEach(c => { const m = getComputedStyle(c); extra += c.offsetHeight + parseFloat(m.marginTop) + parseFloat(m.marginBottom); });
  extra += (parseFloat(cs.rowGap) || 0) * kids.length;
  const want = Math.round(clamp(window.innerHeight - outside - extra - 2, 236, 600));
  const moved = Math.abs(wrap.offsetHeight - want) > 1;
  if(moved) wrap.style.height = want + "px";
  return moved;
}
let rz = 0;
const onResize = () => { cancelAnimationFrame(rz); rz = requestAnimationFrame(() => { fitEqs(); fitBoard(); hintKey = ""; paintModel(); fitPic(); Calc.keepOnScreen(); }); };
window.addEventListener("resize", onResize);
if(window.ResizeObserver){ const ro = new ResizeObserver(onResize); ro.observe($("boardWrap")); }
/* =====================================================================
   THIS FAMILY'S WORDS: the kinds of question, the reasons, and what each
   level says in the level chooser
   ===================================================================== */
/* the answers, by kind of question */
const CAT_NAMES = {
  "an-find":"Find the angle from its name", "an-name":"Name the angle", "an-one":"Is one letter enough?", "an-marks":"Read the marks", "an-make":"What do the angles make?", "an-miss":"Angles at a point: find x", "an-two":"Two equal angles at a point",
  "an-comp":"Complement and supplement", "an-sort":"Complementary, supplementary or neither?", "an-vert":"Which angle is vertically opposite?", "an-cross":"Lines that cross", "an-bent":"Is it a straight line?", "an-ctx":"Angles in context", "an-mis":"Spot the mistake (angles at a point)",
  "al-name":"Name the pair", "al-tap":"Find the partner of an angle", "al-corr":"Corresponding angles", "al-alt":"Alternate angles", "al-coint":"Co-interior angles", "al-no":"Can x be found?", "al-all":"Several angles from one", "al-par":"Are the lines parallel?", "al-make":"Make the lines parallel", "al-which":"Which two lines are parallel?", "al-count":"How many are the same?", "al-sort":"Equal, or add to 180°?", "al-mis":"Spot the mistake (parallel lines)",
  "ao-two":"Two steps, a reason for each", "ao-three":"Three steps, a reason for each", "ao-reas":"Choose the reason for each line", "ao-flaw":"Which line has the mistake?", "ao-eqn":"Angles written with x"
};
/* the reasons */
const RCAT_NAMES = {
  "ag-eq":"The equation", "ag-vert":"Reason: vertically opposite angles", "ag-line":"Reason: angles on a straight line", "ag-right":"Reason: angles in a right angle", "ag-point":"Reason: angles at a point",
  "ag-alt":"Reason: alternate angles", "ag-corr":"Reason: corresponding angles", "ag-coint":"Reason: co-interior angles", "ag-oth":"Reason: adjacent, complementary and supplementary angles"
};
const DESC = {
  na:{ sweet:`Find an angle from its name, choose a name, and find one missing angle at a time. A reason from two choices. The model beside.`,
    mild:`Write the name with three letters, lines that cross, complements and supplements. A reason from three choices. The model beside.`,
    medium:`Two equal angles, three angles where lines cross, lines that only look straight, angles in context. A reason from four choices. The model on request.`,
    spicy:`More turned figures, contexts to sketch yourself, and mistakes that hide. The steps come only after you check.` },
  pl:{ sweet:`Name the pairs of angles, find the partner of an angle, and find x. A reason from two choices. The model beside.`,
    mild:`Find x if you can: sometimes nothing says that the lines are parallel. Two angles from one. A reason from three choices. The model beside.`,
    medium:`Turned figures, three angles from one, make the lines parallel, which two lines are parallel. A reason from four choices. The model on request.`,
    spicy:`The same ideas in the figures that are easiest to misread. The steps come only after you check.` },
  rs:{ sweet:`Two steps, with a reason for each from two choices. Choose the reasons for someone’s working. The model beside.`,
    mild:`Two or three steps, two transversals, a trapezium, and the line with the mistake. A reason from three choices. The model beside.`,
    medium:`Three steps, a bend between parallel lines, three parallel lines. A reason from four choices. The model on request.`,
    spicy:`Angles written with ${LT("x")}: the equation and its reason, then ${LT("x")}, then the angle. And the longest chains. The steps come only after you check.` },
  mix:{ sweet:`Names, angles at a point, parallel lines and two-step reasoning. A reason from two choices. The model beside.`, mild:`The same mix, turned and with more steps. A reason from three choices. The model beside.`,
    medium:`All of it, with three steps and lines that aren’t marked parallel. A reason from four choices. The model on request.`, spicy:`The hardest of all three, with angles written with ${LT("x")}. The steps come only after you check.` }
};
const SUB = { na:"Ten questions on naming angles, angles at a point and lines that cross.", pl:"Ten questions on corresponding, alternate and co-interior angles.", rs:"Ten questions where one angle leads to the next.", mix:"Ten questions: angles at a point, parallel lines, and reasoning." };
/* =====================================================================
   THE CALCULATOR — the site's MMT-100AU scientific calculator, docked in
   a panel the student can drag (a switch in the top bar, or C). "Put in
   answer" copies the result into the box.
   ===================================================================== */
const CALC_KEY = "mmt.angleChaseQuiz.calc";
const CALC_URL = "/calculator/?embed=1";
const CALC_ICO = `<svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true"><rect x="4.5" y="2.5" width="15" height="19" rx="2.5" fill="none" stroke="currentColor" stroke-width="2"/><rect x="7.5" y="5.5" width="9" height="4" rx="1" fill="currentColor"/><circle cx="8.6" cy="13.2" r="1.25" fill="currentColor"/><circle cx="12" cy="13.2" r="1.25" fill="currentColor"/><circle cx="15.4" cy="13.2" r="1.25" fill="currentColor"/><circle cx="8.6" cy="17.2" r="1.25" fill="currentColor"/><circle cx="12" cy="17.2" r="1.25" fill="currentColor"/><circle cx="15.4" cy="17.2" r="1.25" fill="currentColor"/></svg>`;
const Calc = (() => {
  let open = false, pos = null;
  const allowed = !/[?&]calc=(0|off|no)\b/i.test(location.search);
  const frame = () => $("calcFrame");
  const api = () => { try{ const w = frame().contentWindow; return w && w.MMTCalc ? w.MMTCalc : null; } catch(e){ return null; } };
  function size(){
    const el = $("calc"), small = innerWidth <= 700;
    /* never taller than the screen: a phone held sideways would lose the close button off the top */
    const low = innerHeight < 520; el.querySelectorAll(".cTitle, .calcNote").forEach(x => { x.style.display = low ? "none" : ""; }); el.querySelector(".calcHead").style.justifyContent = low ? "space-between" : "";
    const h = Math.round(Math.min(innerHeight - (el.offsetHeight - frame().offsetHeight) - 24, clamp((small ? innerHeight * .62 : innerHeight - 150), 360, 640)));
    el.style.setProperty("--ch", h + "px");
    el.style.setProperty("--cw", Math.round(h * 10 / 19) + "px");
  }
  function place(){
    const el = $("calc"); if(!pos){ el.style.left = el.style.top = ""; el.style.right = el.style.bottom = ""; return; }
    const r = el.getBoundingClientRect();
    pos.x = clamp(pos.x, 6, innerWidth - r.width - 6); pos.y = clamp(pos.y, 6, innerHeight - r.height - 6);
    el.style.left = pos.x + "px"; el.style.top = pos.y + "px"; el.style.right = "auto"; el.style.bottom = "auto";
  }
  function paint(){
    if(!allowed) return;
    const b = $("calcPut"); if(b) b.disabled = !lastInput || lastInput.readOnly || !document.contains(lastInput);
  }
  function toggle(on, quiet){
    if(!allowed) return;
    open = on == null ? !open : !!on;
    if(open && Q.levelKey) Q.calcUsed = true;
    $("calc").hidden = !open; $("calcBtn").setAttribute("aria-checked", String(open)); $("calcBtn").classList.toggle("on", open);
    if(open && !frame().getAttribute("src")) frame().setAttribute("src", CALC_URL);
    if(!quiet){ try{ localStorage.setItem(CALC_KEY, open ? "1" : "0"); } catch(e){} }
    if(open){ size(); place(); paint(); }
  }
  /* the model's keys, pressed on this calculator */
  function play(keys){
    if(!allowed) return;
    if(!open) toggle(true);
    let n = 0; const go = () => { const c = api(); if(c){ c.play(keys, { clear:true }); return; } if(++n < 60) setTimeout(go, 100); };
    go();
  }
  function putInAnswer(){
    const c = api(); if(!c || !lastInput || lastInput.readOnly || !document.contains(lastInput)) return;
    const v = c.value;
    if(v == null || !isFinite(v)){ const b = $("calcPut"); b.classList.add("shake"); setTimeout(() => b.classList.remove("shake"), 500); return; }
    const it = cur(); if(!it) return; const s = it.steps[0];
    const set = (inp, val) => { inp.value = val; s.vals[+inp.dataset.v] = val; inp.classList.remove("right", "wrong"); const cell = inp; cell.classList.add("flash"); setTimeout(() => cell.classList.remove("flash"), 700); };
    set(lastInput, String(+v.toPrecision(10)));
    lastInput.focus({ preventScroll:true });
  }
  function build(){
    if(!allowed){ $("calcBtn").hidden = true; $("calc").hidden = true; return; }
    $("calcBtn").addEventListener("click", () => toggle());
    $("calcClose").addEventListener("click", () => toggle(false));
    $("calcPut").addEventListener("mousedown", e => e.preventDefault());
    $("calcPut").addEventListener("click", putInAnswer);
    const head = $("calcHead"); let dg = null;
    head.addEventListener("pointerdown", e => { if(e.target.closest("button")) return; const r = $("calc").getBoundingClientRect(); dg = { dx:e.clientX - r.left, dy:e.clientY - r.top }; head.setPointerCapture(e.pointerId); });
    head.addEventListener("pointermove", e => { if(!dg) return; pos = { x:e.clientX - dg.dx, y:e.clientY - dg.dy }; place(); });
    head.addEventListener("pointerup", () => { dg = null; });
    document.addEventListener("keydown", e => {
      if(e.target && (e.target.tagName === "INPUT" || e.target.tagName === "SELECT")) return;
      if((e.key === "c" || e.key === "C") && !e.ctrlKey && !e.metaKey && !e.altKey && !$("levelModal").classList.contains("open")){ toggle(); e.preventDefault(); }
      else if(e.key === "Escape" && open) toggle(false);
    });
    let saved = null; try{ saved = localStorage.getItem(CALC_KEY); } catch(e){}
    if(saved === "1") toggle(true, true);
    paint();
  }
  return { build, toggle, paint, play, allowed, keepOnScreen:() => { if(open){ size(); place(); } }, get open(){ return open; }, get api(){ return api(); } };
})();

/* =====================================================================
   SCORES, CERTIFICATE, SAVE
   ===================================================================== */
const CATS = Object.keys(CAT_NAMES), RCATS = Object.keys(RCAT_NAMES);
function isPartial(){ return !!(window.MMTSubmit && window.MMTSubmit.isPartial && window.MMTSubmit.isPartial()); }
/* the score out of ten is for the answers; every reason is counted apart (a question that can't be answered has none) */
function scores(){
  const counted = isPartial() ? Q.items.filter(x => x.settled) : Q.items;
  const score = counted.filter(x => x.correct).length;
  const total = isPartial() && window.MMTSubmit.total ? window.MMTSubmit.total() : Q.items.length;
  const cats = {}, rcats = {}; let rs = 0, rt = 0, es = 0, et = 0;
  counted.forEach(it => it.steps.forEach(s => {
    const c = s.cat; cats[c] = cats[c] || [0, 0]; cats[c][1]++; if(s.first === true) cats[c][0]++;
    if(s.t === "chain" && s.efirst != null){ et++; rcats["ag-eq"] = rcats["ag-eq"] || [0, 0]; rcats["ag-eq"][1]++; if(s.efirst){ es++; rcats["ag-eq"][0]++; } }
    if(s.t === "chain") s.rows.forEach((r, i) => { if(!r.r || (s.rfirst && s.rfirst[i] === null)) return; const k = rcat(r.r), ok = !!(s.rfirst && s.rfirst[i]); rcats[k] = rcats[k] || [0, 0]; rcats[k][1]++; rt++; if(ok){ rcats[k][0]++; rs++; } });
  }));
  return { score, total, counted:counted.length, cats, rcats, rs, rt, es, et };
}
function modelTag(){
  if(Q.levelKey === "spicy") return "model:none";
  if(!onRequest()) return "model:beside";
  const withM = Q.items.filter(it => it.mq && !it.after && it.stop !== it.start);
  return "model:" + withM.filter(it => it.modelUsed).length + "/" + withM.length;
}
function renderCert(){
  const s = scores(), L0 = lv();
  const pct = s.total ? Math.round(s.score / s.total * 100) : 0;
  $("certScore").innerHTML = `<span class="cS"><b>${s.score} / ${s.total}</b><small>answers</small></span>${s.et ? `<span class="cS es"><b>${s.es} / ${s.et}</b><small>equations</small></span>` : ""}${s.rt ? `<span class="cS rs"><b>${s.rs} / ${s.rt}</b><small>reasons</small></span>` : ""}`;
  $("certLine").innerHTML = `${CFG.short} &middot; ${L0.name} &middot; ${pct}%`;
  const rP = s.rt ? s.rs / s.rt : null, aP = s.total ? s.score / s.total : 0;
  $("certTalk").textContent = rP == null ? "" : s.et && s.es / s.et < .7 && aP < .8 ? "Next time, take more care with the equation: are the two angles equal, or do they add to 180°?" : aP >= .8 && rP >= .8 ? "Your answers and your reasons are both strong." : aP - rP > .15 ? "Your answers are stronger than your reasons. Next time, say which fact you are using before you calculate." : rP - aP > .15 ? "You know which fact to use. Check the working more carefully next time." : "Look at the lists below to see what to practise next.";
  const col = (names, src, h) => { const k = Object.keys(names).filter(c => src[c]); return k.length ? `<div><h3>${h}</h3>${k.map(c => `<div class="cbL"><span>${names[c].replace(/^Reason: /, "").replace(/^./, m => m.toUpperCase())}</span><b class="${src[c][0] === src[c][1] ? "full" : ""}">${src[c][0]} / ${src[c][1]}</b></div>`).join("")}</div>` : ""; };
  $("certBreak").innerHTML = col(CAT_NAMES, s.cats, "Answers") + col(RCAT_NAMES, s.rcats, s.et ? "Equations and reasons" : "Reasons");
  return { s, pct };
}
function finish(){
  if(!isPartial()) Q.items.forEach(it => { if(!it.settled){ it.settled = true; it.correct = false; it.steps.forEach(skipStep); } });
  const { s, pct } = renderCert(), L0 = lv();
  $("progressFill").style.width = "100%";
  $("certModal").classList.add("open");
  /* No typed answer is ever in the payload — only marks and counts. Object shape: the dashboard gets the labels.
     The answers and the reasons are separate skills, and reasons:n/t is the total for the reasons */
  const obj = (names, src) => Object.keys(names).filter(c => src[c]).map(c => ({ typeId:c, label:names[c], correct:src[c][0], total:src[c][1] }));
  const types = obj(CAT_NAMES, s.cats).concat(obj(RCAT_NAMES, s.rcats))
    .concat(["level:" + Q.levelKey, "scope:" + CFG.scope, s.et ? `equations:${s.es}/${s.et}` : null, s.rt ? `reasons:${s.rs}/${s.rt}` : null, modelTag(), "calc:" + (!Calc.allowed ? "off" : Q.calcUsed ? "used" : "unused")].filter(Boolean));
  if(window.MMTSave) window.MMTSave({
    tool:CFG.tool, topic:"measurement-space",
    level:L0.name, levelKey:Q.levelKey,
    score:s.score, total:s.total, percent:pct,
    masteryTopic:CFG.mastery,
    types,
    certificateText:CFG.short + " — " + L0.name + ": answers " + s.score + "/" + s.total + (s.et ? ", equations " + s.es + "/" + s.et : "") + (s.rt ? ", reasons " + s.rs + "/" + s.rt : ""),
    ...(window.MMTSubmit && window.MMTSubmit.fields ? window.MMTSubmit.fields() : {})
  });
}
const CONFETTI_COLOURS = ["#2563eb","#22c55e","#f59e0b","#ec4899","#7c3aed","#ef4444","#14b8a6"];
function confetti(scale){
  if(reduceMotion) return;
  const host = document.createElement("div");
  host.className = "confetti"; host.setAttribute("aria-hidden", "true");
  document.body.appendChild(host);
  const W = innerWidth, H = innerHeight, bits = [], n = Math.round(56 * (scale || 1));
  for(let i = 0; i < n; i++){
    const e = document.createElement("i"), size = 6 + Math.random() * 7;
    e.style.cssText = "position:absolute;top:0;left:0;width:" + size + "px;height:" + (size * .6) + "px;background:" + CONFETTI_COLOURS[i % CONFETTI_COLOURS.length] + ";border-radius:" + (Math.random() < .3 ? "50%" : "2px") + ";";
    host.appendChild(e);
    bits.push({ e, x:W * (.15 + Math.random() * .7), y:-20 - Math.random() * H * .35, vx:(Math.random() - .5) * 2.2, vy:2.6 + Math.random() * 3.4, rot:Math.random() * 360, vr:(Math.random() - .5) * 18 });
  }
  const t0 = performance.now();
  (function frameC(now){
    const t = now - t0; let alive = false;
    for(const b of bits){ b.x += b.vx; b.y += b.vy; b.vy += .06; b.rot += b.vr; if(b.y < H + 40) alive = true;
      b.e.style.transform = "translate(" + b.x.toFixed(1) + "px," + b.y.toFixed(1) + "px) rotate(" + b.rot.toFixed(0) + "deg)";
      b.e.style.opacity = t > 1500 ? String(Math.max(0, 1 - (t - 1500) / 700)) : "1"; }
    if(alive && t < 2300) requestAnimationFrame(frameC); else host.remove();
  })(t0);
}

/* =====================================================================
   LEVELS + WIRING
   ===================================================================== */
const LEVELS = { sweet:{ name:"Sweet", ico:"🍬" }, mild:{ name:"Mild", ico:"🍃" }, medium:{ name:"Medium", ico:"🌶️" }, spicy:{ name:"Spicy", ico:"🔥" } };
const ORDER = ["sweet", "mild", "medium", "spicy"];
function buildLevelList(){
  $("lvlSub").innerHTML = `${SUB[CFG.scope]} Most questions ask for <b>an angle and the reason for it</b>, and the two are marked separately, so you get two scores.`;
  $("lvlList").innerHTML = ORDER.map(k => { const L0 = LEVELS[k];
    return `<button class="lvlRow ${k}" type="button" data-k="${k}"><span class="lvlIco">${L0.ico}</span><strong>${L0.name}</strong><span class="d">${DESC[CFG.scope][k]}</span><span class="go">&rsaquo;</span></button>`; }).join("");
  $("lvlList").querySelectorAll(".lvlRow").forEach(b => b.addEventListener("click", () => startLevel(b.dataset.k)));
}
function openLevels(){ $("certModal").classList.remove("open"); $("levelModal").classList.add("open"); }
function startLevel(k){
  Q.levelKey = k; Q.items = buildPaper(k); Q.i = 0; MQ = null; Q.calcUsed = Calc.open;
  /* at Spicy a question about a rule has no model to explain it; a figure keeps its steps for after checking */
  if(k === "spicy") Q.items.forEach(it => { if(it.after) it.mq = null; });
  $("levelModal").classList.remove("open"); $("certModal").classList.remove("open");
  const chip = $("levelChip"); chip.hidden = false; chip.className = "lvlChip " + k; chip.textContent = LEVELS[k].name;
  if(window.MMTSubmit && window.MMTSubmit.reset) window.MMTSubmit.reset();
  paint(); focusAnswer();
}
$("nextBtn").addEventListener("click", next);
$("prevBtn").addEventListener("click", () => { if(Q.i > 0){ Q.i--; paint(); } });
$("menuBtn").addEventListener("click", openLevels);
$("changeLvlBtn").addEventListener("click", openLevels);
$("againBtn").addEventListener("click", () => startLevel(Q.levelKey));
$("copyBtn").addEventListener("click", async () => {
  const s = scores();
  const line = "\u{1F3C6} Mills Maths Tools — " + CFG.title + "\n" + `${lv().name}: answers ${s.score}/${s.total}${s.et ? `, equations ${s.es}/${s.et}` : ""}${s.rt ? `, reasons ${s.rs}/${s.rt}` : ""}\n` + (window.MMTAuth && window.MMTAuth.shareLine ? window.MMTAuth.shareLine() : "");
  try{ await navigator.clipboard.writeText(line); $("copyBtn").textContent = "Copied ✓"; } catch(e){ $("copyBtn").textContent = "Couldn’t copy"; }
  setTimeout(() => { $("copyBtn").textContent = "Copy my result"; }, 1800);
});
if($("toolsBtn")){
  $("toolsBtn").addEventListener("click", e => {
    e.stopPropagation();
    const m = $("toolsMenu"), was = m.classList.contains("open");
    m.classList.toggle("open", !was); $("toolsBtn").setAttribute("aria-expanded", String(!was));
  });
  document.addEventListener("click", () => { $("toolsMenu").classList.remove("open"); $("toolsBtn").setAttribute("aria-expanded", "false"); });
  document.addEventListener("keydown", e => { if(e.key === "Escape") $("toolsMenu").classList.remove("open"); });
}

import("/portal/shared/earlySubmit.js").then(m => {
  window.MMTSubmit = m.MMTSubmit;
  m.MMTSubmit.register({
    progress: () => ({ attempted:Q.items.filter(x => x.settled).length, correct:Q.items.filter(x => x.correct).length, quizLength:QUIZ_N }),
    finish: () => finish()
  });
}).catch(() => {});

Calc.build();
buildLevelList();
fitBoard();
openLevels();
const lvParam = (location.search.match(/[?&]level=(sweet|mild|medium|spicy)\b/) || [])[1];
if(lvParam) startLevel(lvParam);
if(document.fonts && document.fonts.ready) document.fonts.ready.then(() => { hintKey = ""; if(fitBoard()) paintModel(); fitPic(); });

/* a small surface for the automated checks; nothing in the page reads it */
window.__ACQ__ = { Q, CFG, MS, ENG, PLANS_Q, LEVELS, ORDER, buildPaper, startLevel, scores, finish, next, check, paint, markStep, markNum, readNum, RSN, RSS, A_RS, QCONF, USEIT, HINTS, AC, linkOf, readName, tapSVG, hasHelp,
  modelNext, modelBack, limitStep, paintModel, modelTag, loadModel, Calc, startIdx, ePic, CAT_NAMES, RCAT_NAMES, RCAT, pickOpt, slipsFor, gated,
  get MQ(){ return MQ; }, get E(){ return E; } };

})();
