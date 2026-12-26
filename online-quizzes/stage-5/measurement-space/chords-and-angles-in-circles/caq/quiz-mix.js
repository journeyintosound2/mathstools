/* =====================================================================
   CHORDS AND ANGLES IN CIRCLES — STUDENT QUIZZES (2026-12-23)
   built file: do not edit
   ---------------------------------------------------------------------
   Source: tools/circle-a-quiz/parts/*.js + the teaching tools' engines
   (Find the Centre: Chords of a Circle; Follow the Arc: Angles in
   Circles), each wrapped in a factory of its own by
   tools/circle-a-quiz/build.py. Fix an engine in its tool, then re-run
   build.py. Each page loads only the engines it needs.

   Four pages, one engine (window.CAQ.scope): Chords and the Centre ·
   Angles on an Arc · Cyclic Quadrilaterals · Mixed (all three in turn).
   Each runs Sweet to Spicy, ten questions, Stage 5 Path, MA5-CIR-P-01.

   The card on the left is ONE question and ONE answer. The panel on the
   right is THE MODEL: the teaching tool's own board for that question,
   with Show me ▸ / ◀. Before checking, each step lights up the arc or
   the triangle to look at, but its angle reads "?" and its reason isn't
   named; after checking the whole story unlocks. The figure is always on
   the board, large. Sweet and Mild: the steps are there to press.
   Medium: on request (recorded). Spicy: only after checking.

   THE ANSWER AND THE REASON ARE MARKED SEPARATELY (Jeff, 23 Dec 2026).
   Almost every question asks for a value and the reason for it, at every
   level: two reasons to choose from at Sweet, three at Mild, four from
   Medium. The score out of ten counts the answers; the reasons have a
   score of their own, sorted by theorem, on the certificate and in the
   teacher's results. So a class that knows the angle but not the theorem
   shows up as just that.

   Only the FIRST check scores; an empty or unreadable check, or a nudge,
   is free; Next on an unanswered question counts as wrong. Nothing typed
   is ever saved.
   ===================================================================== */
(() => {
"use strict";
const CFG = Object.assign({ scope:"mix", tool:"circles-chords-and-angles-mixed-student-quiz", title:"Chords and Angles in Circles: Mixed", short:"Mixed", mastery:"circles-chords-and-angles-mixed" }, window.CAQ || {});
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
   HIDING THE ANSWER — the tools pass every value on the board (v:key)
   through HIDE. Until the question is checked, a value the student is
   asked for reads "?" (or keeps its letter, x), whatever step the model
   is on. The step words are replaced in loadModel: a question to think
   about before checking, the tool's own words after.
   ===================================================================== */
function hideFor(k, s){
  const it = MQ; if(!it || it.settled) return s;
  if(k.startsWith("v:") && it.maskV && it.maskV[k.slice(2)] != null) return it.maskV[k.slice(2)];
  return s;
}
const HOOK = { $:id => document.getElementById(id), hide:hideFor, redraw:() => { if(typeof paintModel === "function") paintModel(); } };


/* =====================================================================
   THE TEACHING TOOLS' ENGINES (copied and wrapped by build.py)
   ===================================================================== */
const ENG = {};
ENG.ftc = (function(HOOK){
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
     MATHS (DOM-free): numbers as they are written, points and polygons.
     Model points are [x, y] with y up.
     ===================================================================== */
  const D2R = Math.PI / 180;
  const sinD = a => Math.sin(a * D2R), cosD = a => Math.cos(a * D2R);
  const acosD = x => Math.acos(clamp(x, -1, 1)) / D2R;
  const isInt = x => Math.abs(x - Math.round(x)) < 1e-9;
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
  const fx = (x, dp) => {
    const t = Math.abs(x).toFixed(dp), [ip, d] = t.split(".");
    const g = ip.length >= 5 ? ip.replace(/\B(?=(\d{3})+(?!\d))/g, "\u202F") : ip;
    return (x < 0 && +t !== 0 ? MINUS : "") + g + (d ? "." + d : "");
  };

  /* ---------------- points ---------------- */
  const add2 = (p, q) => [p[0] + q[0], p[1] + q[1]], sub2 = (p, q) => [p[0] - q[0], p[1] - q[1]], mul2 = (p, k) => [p[0] * k, p[1] * k];
  const dot2 = (p, q) => p[0] * q[0] + p[1] * q[1], cross2 = (p, q) => p[0] * q[1] - p[1] * q[0];
  const norm = v => { const l = Math.hypot(v[0], v[1]) || 1; return [v[0] / l, v[1] / l]; };
  const mid = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
  const dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
  const lerp2 = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
  const cenOf = pts => [pts.reduce((s, p) => s + p[0], 0) / pts.length, pts.reduce((s, p) => s + p[1], 0) / pts.length];
  const rotP = (p, deg) => { const a = deg * D2R, c = Math.cos(a), s = Math.sin(a); return [p[0] * c - p[1] * s, p[0] * s + p[1] * c]; };

  /* ---------------- figures ---------------- */
  function sArea(P){ let s = 0; for(let i = 0; i < P.length; i++){ const p = P[i], q = P[(i + 1) % P.length]; s += p[0] * q[1] - q[0] * p[1]; } return s / 2; }
  /* the angle inside the figure at each corner, in degrees */
  function anglesOf(P){
    const n = P.length, s = sArea(P) >= 0 ? 1 : -1;
    return P.map((p, i) => {
      const v1 = sub2(P[(i + n - 1) % n], p), v2 = sub2(P[(i + 1) % n], p);
      let a = Math.atan2(cross2(v2, v1), dot2(v2, v1)) / D2R * s;
      if(a < 0) a += 360;
      return a;
    });
  }

  /* ---------------- maths as HTML ---------------- */
  const NUM = s => `<span class="num">${s}</span>`;
  const LV = (t, cls) => `<i class="lv${cls ? " " + cls : ""}">${t}</i>`;
  const PT = s => `<span class="pt">${s}</span>`;
  const ANG = s => `<span class="nw">∠${PT(s)}</span>`;
  const TRI = s => `<span class="nw">△${PT(s)}</span>`;
  const DG = v => `${NUM(vs(v))}°`;
  const SQ = x => `<span class="nw">${x}<span class="sp">2</span></span>`;
  const RAD = x => `<span class="rad"><svg class="rsv" viewBox="0 0 10 24" preserveAspectRatio="none" aria-hidden="true"><path d="M.6 14.5 2.6 13 5.4 22.5 9.6 .9"/></svg><span class="rx">${x}</span></span>`;
  /* equations and measurements in a sentence don't break across lines */
  const NB = s => s.replace(/ ([=≈⊥]) /g, "\u00a0$1\u00a0").replace(/(\d) (cm|m|km)\b/g, "$1\u00a0$2");
  const SENT = t => ({ sent:NB(t) });
  const ANSL = h => ({ h, ans:true });
  const ANSS = t => ({ sent:t, ans:true });
  /* a name in the working: x, y, r (italic, pink), ∠ABC, or AB */
  const NAMEH = nm => /^[a-z]$/.test(nm) ? LV(nm, "cUnk") : nm.startsWith("∠") ? ANG(nm.slice(1)) : /^[A-Z]+$/.test(nm) ? PT(nm) : nm;

  /* =====================================================================
     MATHS FOR THIS TOOL (DOM-free): the circle core (later Circle Geometry tools copy it), the reasons,
     the figures that ask for a length or an angle with their chains of reasoning, and the questions.
     The centre O is at [0, 0]. A position on the circle is an angle in degrees, anticlockwise from the right.
     A quiz or worksheet can cut this section (it uses only the geometry core above).
     ===================================================================== */
  /* CIRCLE CORE */
  const dirV = a => [cosD(a), sinD(a)];
  const hdg = v => Math.atan2(v[1], v[0]) / D2R;
  const angN = a => { a %= 360; if(a > 180) a -= 360; if(a <= -180) a += 360; return a; };
  const O0 = [0, 0];
  /* the point on the circle (centre O, radius r) at angle a */
  const onC = (a, r) => mul2(dirV(a), r == null ? 1 : r);
  /* the foot of the perpendicular from P to the line AB */
  const footOf = (P, A, B) => { const d = norm(sub2(B, A)); return add2(A, mul2(d, dot2(sub2(P, A), d))); };
  /* a line through T, a point on a circle centre O, in the direction v: the other point where it meets the circle.
     The foot of the perpendicular from O is the middle of the chord, so S is as far past it as T is before it.
     If the line is perpendicular to OT the foot is T itself, and S = T: the line is the tangent. */
  const otherPt = (T, v) => { const d = norm(v); return sub2(T, mul2(d, 2 * dot2(T, d))); };
  /* the centre of the circle through three points, or null if they are in a line */
  function circum(A, B, C){
    const b = sub2(B, A), c = sub2(C, A), D = 2 * cross2(b, c);
    if(Math.abs(D) < 1e-9) return null;
    const b2 = dot2(b, b), c2 = dot2(c, c);
    return add2(A, [(c[1] * b2 - b[1] * c2) / D, (b[0] * c2 - c[0] * b2) / D]);
  }
  /* the largest angle of a triangle, and the corner it is at */
  function bigAngle(P){ const a = anglesOf(P); const m = Math.max(...a); return { a:m, i:a.indexOf(m) }; }

  /* ---------------- the reasons, in NSW wording ----------------
     t = the name (on the choice chips), full = the fact itself, w(p) = how it is written beside a line of working.
     Later Circle Geometry tools add theirs to this bank. */
  const RS = {
    rad:{ t:"equal radii", full:"All radii of a circle are equal.", w:() => "equal radii" },
    perpB:{ t:"perpendicular from the centre to a chord", full:"The perpendicular from the centre of a circle to a chord bisects the chord.", w:() => "perpendicular from the centre bisects the chord" },
    midB:{ t:"line from the centre to a midpoint", full:"The line from the centre of a circle to the midpoint of a chord is perpendicular to the chord.", w:() => "line from the centre to the midpoint of a chord is perpendicular to it" },
    bisO:{ t:"perpendicular bisector of a chord", full:"The perpendicular bisector of a chord passes through the centre.", w:() => "perpendicular bisector of a chord passes through the centre" },
    eqAng:{ t:"equal chords, equal angles at the centre", full:"Equal chords of a circle subtend equal angles at the centre.", w:() => "equal chords subtend equal angles at the centre" },
    eqDist:{ t:"equal chords, equal distances", full:"Equal chords of a circle are equidistant from the centre.", w:() => "equal chords are equidistant from the centre" },
    distEq:{ t:"equal distances, equal chords", full:"Chords that are equidistant from the centre are equal.", w:() => "chords equidistant from the centre are equal" },
    tanR:{ t:"tangent ⊥ radius", full:"A tangent is perpendicular to the radius at the point of contact.", w:() => "tangent ⊥ radius at the point of contact" },
    pyth:{ t:"Pythagoras’ theorem", full:"The square on the hypotenuse equals the sum of the squares on the other two sides.", w:() => "Pythagoras’ theorem" },
    iso:{ t:"isosceles triangle", full:"The base angles of an isosceles triangle are equal.", w:p => `base angles of isosceles △${p.tri}, ${p.eq}` },
    tri:{ t:"angle sum of a triangle", full:"The angles of a triangle add to 180°.", w:p => `angle sum of △${p.tri}` },
    point:{ t:"angles at a point", full:"Angles at a point add to 360°.", w:() => "angles at a point" }
  };
  const CONF = { perpB:["midB", "eqDist", "rad"], pyth:["tri", "perpB", "tanR"], eqAng:["iso", "eqDist", "rad"], eqDist:["perpB", "eqAng", "rad"],
    distEq:["perpB", "rad", "eqAng"], tanR:["perpB", "rad", "tri"], iso:["tri", "eqAng", "tanR"], tri:["point", "iso", "tanR"], point:["tri", "iso", "tanR"], rad:["perpB", "tanR", "eqDist"], bisO:["perpB", "midB", "rad"] };
  /* a reason that would be true as well isn't offered as a wrong one: an angle of an isosceles triangle found from the angle
     between its equal sides (or the other way) needs both the equal base angles and the angle sum */
  const clashR = (c, R, k) => {
    if(!((c.r === "tri" && k === "iso") || (c.r === "iso" && k === "tri"))) return false;
    const A = R.fig && R.fig.ang[c.key], P = R.fig && R.fig.pts, at = n => P[n] || [0, 0];
    if(!A || A.ref) return false;
    if(c.r === "iso"){ const u = (c.uses || []).map(x => R.fig.ang[x]).find(Boolean); return !!u && Math.abs(u.val - A.val) > 1e-6; }
    const s = [[A.v, A.a], [A.v, A.b], [A.a, A.b]].map(([m, n]) => dist(at(m), at(n))), e = 1e-6 * Math.max(...s);
    return Math.abs(s[0] - s[1]) < e || Math.abs(s[0] - s[2]) < e || Math.abs(s[1] - s[2]) < e;
  };
  const wrongRs = (c, R) => [...new Set(CONF[c.r].filter(k => !clashR(c, R, k)).concat(["point", "tanR", "perpB"]))].filter(k => k !== c.r && !clashR(c, R, k));
  const reasonText = (r, p) => RS[r].w(p || {});

  /* ---------------- the words: the parts of a circle ---------------- */
  const PARTS = {
    radius:{ t:"radius", an:"a radius", def:"An interval from the centre to a point on the circle.", c:["diameter", "chord", "tangent"] },
    diameter:{ t:"diameter", an:"a diameter", def:"A chord through the centre. It is the longest chord: two radii long.", c:["radius", "secant", "tangent"] },
    chord:{ t:"chord", an:"a chord", def:"An interval joining two points on the circle.", c:["secant", "arc", "radius"] },
    tangent:{ t:"tangent", an:"a tangent", def:"A line that touches the circle at one point.", c:["secant", "chord", "diameter"] },
    secant:{ t:"secant", an:"a secant", def:"A line that cuts the circle at two points. The part inside is a chord.", c:["tangent", "chord", "diameter"] },
    minArc:{ t:"minor arc", an:"a minor arc", def:"Part of the circle between two points: a minor arc is less than half of the circle.", c:["major arc", "chord", "sector"] },
    majArc:{ t:"major arc", an:"a major arc", def:"Part of the circle between two points: a major arc is more than half of the circle.", c:["minor arc", "segment", "diameter"] },
    sector:{ t:"sector", an:"a sector", def:"The region between two radii and an arc.", c:["segment", "minor arc", "chord"] },
    segment:{ t:"segment", an:"a segment", def:"The region between a chord and an arc.", c:["sector", "minor arc", "tangent"] },
    angC:{ t:"angle at the centre", an:"an angle at the centre", def:"Its arms are two radii. ∠AOB stands on the arc AB.", c:["angle at the circumference", "sector", "segment"] },
    angP:{ t:"angle at the circumference", an:"an angle at the circumference", def:"Its vertex is on the circle and its arms are chords. ∠APB stands on the arc AB.", c:["angle at the centre", "segment", "sector"] }
  };
  /* what a line at distance d from the centre is called (radius r) */
  const lineName = (d, r) => d > r + 1e-9 ? "outside" : Math.abs(d - r) <= 1e-9 ? "tangent" : d < 1e-9 ? "diameter" : "secant";

  /* ---------------- figures that ask for a length or an angle ----------------
     Each maker returns
       fig = { r, pts:{A:[x, y]}, lab:[names shown], segs:[[a, b, {c, at, dash}]], ra:[[v, a, b, at]], tick:[[a, b, n, at]],
               ang:{ key:{ v, a, b, val, show:"given"|"x"|"find", name, at } }, len:{ key:{ a, b, away, val, u, show, name, dim, at } }, pic }
       chain = [{ key, name, val, u, r, p, q, opts, ok, full, lines, tip, title, uses, mv }]
     at = the chain step that brings it in (it isn't there before). Lengths are in the figure's own units, so it is to scale. */
  const TRIPLES = [[3, 4, 5], [6, 8, 10], [9, 12, 15], [12, 16, 20], [15, 20, 25], [5, 12, 13], [8, 15, 17], [7, 24, 25]];
  /* a leg or the hypotenuse, as it is written: 8 cm, or √51 ≈ 7.14 cm */
  const isSq = n => isInt(Math.sqrt(n));
  const rootH = (n, u) => isSq(n) ? `${NUM(vs(Math.sqrt(n)))}${UN(u)}` : `${RAD(NUM(vs(n)))} ≈ ${NUM(fx(Math.sqrt(n), 2))}${UN(u)}`;
  const rootT = (n, u) => isSq(n) ? `${vs(Math.sqrt(n))} ${u}` : `√${vs(n)} ≈ ${fx(Math.sqrt(n), 2)} ${u}`;
  const EQS = v => isInt(v * 100) ? "=" : "≈";
  const pythLeg = (nm, hyp, leg, u) => [`${SQ(PT(nm))} = ${SQ(NUM(vs(hyp)))} − ${SQ(NUM(vs(leg)))} = ${NUM(vs(hyp * hyp - leg * leg))}${WHY(reasonText("pyth"))}`, `${PT(nm)} = ${rootH(hyp * hyp - leg * leg, u)}`];
  const pythHyp = (nm, a, b, u) => [`${SQ(PT(nm))} = ${SQ(NUM(vs(a)))} + ${SQ(NUM(vs(b)))} = ${NUM(vs(a * a + b * b))}${WHY(reasonText("pyth"))}`, `${PT(nm)} = ${rootH(a * a + b * b, u)}`];
  const DRAWQ = "What should we draw in?";
  const drawSt = o => Object.assign({ draw:true, q:DRAWQ, title:"Draw in a radius", full:"", uses:[] }, o);

  /* a chord AB at distance d from O, half as long as h: M is its midpoint. rot turns the figure; up puts the chord above O */
  function chordPts(r, d, h, rot, up){
    const n = dirV((up ? 90 : -90) + rot), t = dirV(rot), M = mul2(n, d);
    return { O:O0, M, A:add2(M, mul2(t, -h)), B:add2(M, mul2(t, h)) };
  }
  function figHalf(q){
    const { r, d, h, find } = q, u = q.u || "cm", R2 = r * r;
    const pts = chordPts(r, d, h, q.rot || 0), W = 2 * h;
    const fig = { r, pts, lab:["O", "A", "B", "M"], segs:[["A", "B", { c:"ch" }], ["O", "M", { c:"dst" }], ["O", "A", { c:"rad", at:0 }]], ra:[["M", "O", "B"]], tick:[["A", "M", 1, find === "chord" ? 2 : 1], ["M", "B", 1, find === "chord" ? 2 : 1]], ang:{}, len:{}, fill:[["O", "M", "A", 0]] };
    const draw = drawSt({ sayT:"A radius to the end of the chord makes a right-angled triangle.", opts:[["rad", "the radius OA"], ["tan", "a tangent at A"], ["dia", "a diameter parallel to AB"], ["cho", "another chord"]], ok:"rad",
      tip:`Draw in the radius OA. With OM and AM it makes a right-angled triangle, OMA, and OA${find === "radius" ? " is what we want" : ` = ${vs(r)} ${u}`}.`, lines:[SENT("Draw in the radius OA: △OMA is right-angled at M")] });
    const half = { key:"AM", name:"AM", val:h, u, r:"perpB", uses:["AB"], title:"Halve the chord", lines:[`${PT("AM")} = ${NUM(vs(W))} ÷ 2 = ${NUM(vs(h))}${UN(u)}${WHY(reasonText("perpB"))}`], tip:`OM is perpendicular to AB, so it cuts AB in half: AM = ${vs(W)} ÷ 2 = ${vs(h)} ${u}.` };
    const len = fig.len;
    let chain, words, ask;
    if(find === "chord"){
      len.OA = { a:"O", b:"A", away:"M", val:r, u, show:"given", at:0 }; len.OM = { a:"O", b:"M", away:"A", val:d, u, show:"given" };
      len.AM = { a:"A", b:"M", away:"O", val:h, u, show:"find", at:1, hideAt:2 }; len.AB = { a:"A", b:"B", away:"O", val:W, u, show:"x", name:"x", whole:true };
      const n = R2 - d * d;
      chain = [draw,
        { key:"AM", name:"AM", val:h, u, r:"pyth", uses:["OA", "OM"], title:"AM", lines:pythLeg("AM", r, d, u), tip:`In the right-angled triangle OMA, OA is the hypotenuse. AM² = ${vs(r)}² − ${vs(d)}² = ${vs(n)}, so AM = ${rootT(n, u)}.` },
        { key:"AB", name:"AB", val:W, u, r:"perpB", uses:["AM"], title:"AB", lines:[`${PT("AB")} = 2 × ${isSq(n) ? NUM(vs(h)) : RAD(NUM(vs(n)))} ${EQS(W)} ${NUM(isInt(W) ? vs(W) : fx(W, 2))}${UN(u)}${WHY(reasonText("perpB"))}`], tip:`OM cuts AB in half, so AB = 2 × AM ${EQS(W)} ${isInt(W) ? vs(W) : fx(W, 2)} ${u}.` }];
      words = `O is the centre of a circle of radius ${vs(r)} ${u}. OM ⊥ AB and OM = ${vs(d)} ${u}.`; ask = "Find the length of the chord AB.";
    } else if(find === "dist"){
      len.OA = { a:"O", b:"A", away:"M", val:r, u, show:"given", at:0 }; len.AB = { a:"A", b:"B", away:"O", val:W, u, show:"given", whole:true };
      len.AM = { a:"A", b:"M", away:"O", val:h, u, show:"find", at:1 }; len.OM = { a:"O", b:"M", away:"A", val:d, u, show:"x", name:"x" };
      const n = R2 - h * h;
      chain = [draw, half, { key:"OM", name:"OM", val:d, u, r:"pyth", uses:["OA", "AM"], title:"OM", lines:pythLeg("OM", r, h, u), tip:`OM² = ${vs(r)}² − ${vs(h)}² = ${vs(n)}, so OM = ${rootT(n, u)}.` }];
      words = `O is the centre of a circle of radius ${vs(r)} ${u}. OM ⊥ AB and AB = ${vs(W)} ${u}.`; ask = "How far is the chord AB from the centre?";
    } else {
      len.AB = { a:"A", b:"B", away:"O", val:W, u, show:"given", whole:true }; len.OM = { a:"O", b:"M", away:"A", val:d, u, show:"given" };
      len.AM = { a:"A", b:"M", away:"O", val:h, u, show:"find", at:1 }; len.OA = { a:"O", b:"A", away:"M", val:r, u, show:"x", name:"x", at:0 };
      const n = d * d + h * h;
      chain = [draw, half, { key:"OA", name:"OA", val:r, u, r:"pyth", uses:["OM", "AM"], title:"OA", lines:pythHyp("OA", h, d, u), tip:`OA² = ${vs(h)}² + ${vs(d)}² = ${vs(n)}, so OA = ${rootT(n, u)}.` }];
      words = `O is the centre of the circle. OM ⊥ AB, AB = ${vs(W)} ${u} and OM = ${vs(d)} ${u}.`; ask = "Find the radius of the circle.";
    }
    return { fig, chain, words, ask, find:[chain[chain.length - 1].key] };
  }
  /* water in a pipe */
  function figPipe(q){
    const { r, d, h, over } = q, u = "cm", W = 2 * h, dep = over ? r + d : r - d;
    const pts = Object.assign(chordPts(r, d, h, 0, over), { E:[0, -r] });
    const fig = { r, pts, lab:["A", "B"], labAt:{ O:0, M:0, E:3 }, segs:[["A", "B", { c:"water" }], ["O", "M", { c:"dst", at:0 }], ["O", "A", { c:"rad", at:0 }]], ra:[["M", "O", "A", 0]], tick:[["A", "M", 1, 1], ["M", "B", 1, 1]], ang:{},
      len:{ AB:{ a:"A", b:"B", away:over ? "O" : "E", val:W, u, show:"given", whole:true, near:true }, OA:{ a:"O", b:"A", away:"M", val:r, u, show:"given", at:0 }, AM:{ a:"A", b:"M", away:"O", val:h, u, show:"find", at:1 }, OM:{ a:"O", b:"M", away:"A", val:d, u, show:"find", at:2 },
        ME:{ a:"M", b:"E", away:"A", val:dep, u, show:"x", name:"x", dims:1.17, beside:true } }, fill:[["O", "M", "A", 0]], pic:{ k:"pipe", over } };
    const chain = [
      drawSt({ sayT:"A radius to the end of the chord makes a right-angled triangle.", title:"Draw in a radius", opts:[["rad", "the radius OA, and OM ⊥ AB"], ["tan", "a tangent at A"], ["cho", "another chord"], ["dia", "a diameter through A"]], ok:"rad", tip:"Mark the centre O. Draw in the radius OA, and OM perpendicular to the water’s surface AB: △OMA is right-angled.", lines:[SENT("Draw in OA, and OM ⊥ AB")] }),
      { key:"AM", name:"AM", val:h, u, r:"perpB", uses:["AB"], title:"Halve the chord", lines:[`${PT("AM")} = ${NUM(vs(W))} ÷ 2 = ${NUM(vs(h))}${UN(u)}${WHY(reasonText("perpB"))}`], tip:`The surface AB is a chord, and OM ⊥ AB cuts it in half: AM = ${vs(h)} cm.` },
      { key:"OM", name:"OM", val:d, u, r:"pyth", uses:["OA", "AM"], title:"OM", lines:pythLeg("OM", r, h, u), tip:`OM² = ${vs(r)}² − ${vs(h)}² = ${vs(d * d)}, so OM = ${vs(d)} cm.` },
      { key:"ME", name:"the depth", val:dep, u, r:"rad", uses:["OM"], title:"The depth", lines:[`depth = ${PT("OE")} ${over ? "+" : "−"} ${PT("OM")}${WHY("OE is a radius")}`, `depth = ${NUM(vs(r))} ${over ? "+" : "−"} ${NUM(vs(d))} = ${NUM(vs(dep))}${UN(u)}`],
        tip:`E is the lowest point, so OE is a radius: ${vs(r)} cm. The water ${over ? "is above the centre, so its depth is" : "is below the centre, so its depth is"} ${vs(r)} ${over ? "+" : "−"} ${vs(d)} = ${vs(dep)} cm.` }];
    return { fig, chain, words:`A round pipe has a radius of ${vs(r)} cm. The water in it is ${vs(W)} cm wide at the surface${over ? ", and the pipe is more than half full" : ""}.`, ask:"How deep is the water?", find:["ME"] };
  }
  /* an arch: part of a circle, its width and height known */
  function figArch(q){
    const { r, d, h } = q, u = "m", W = 2 * h, H = r - d;
    const pts = Object.assign(chordPts(r, d, h, 0, true), { E:[0, r] });
    const fig = { r, pts, lab:["A", "B", "E", "M"], labAt:{ O:0 }, segs:[["A", "B", { c:"ch" }], ["E", "M", { c:"dst" }], ["O", "M", { c:"rad", at:0 }], ["O", "A", { c:"rad", at:0 }]], ra:[["M", "E", "B"]], tick:[["A", "M", 1, 1], ["M", "B", 1, 1]], ang:{},
      len:{ AB:{ a:"A", b:"B", away:"E", val:W, u, show:"given", whole:true, near:true }, EM:{ a:"E", b:"M", away:"A", val:H, u, show:"given" }, AM:{ a:"A", b:"M", away:"E", val:h, u, show:"find", at:1 },
        OM:{ a:"O", b:"M", away:"A", val:d, u, show:"find", at:2, txt:`(r − ${vs(H)}) m`, txt2:`${vs(d)} m` }, OA:{ a:"O", b:"A", away:"M", val:r, u, show:"x", name:"r", at:0 } }, fill:[["O", "M", "A", 0]], pic:{ k:"arch" } };
    const n = h * h + H * H, rr = LV("r");
    const chain = [
      drawSt({ sayT:"The perpendicular bisector of a chord passes through the centre.", title:"Finish the circle", opts:[["rad", "the centre O below M, and the radius OA"], ["tan", "a tangent at E"], ["cho", "the chord AE"], ["dia", "a square on AB"]], ok:"rad", tip:"The perpendicular bisector of the chord AB goes through the centre, so O is straight below E and M. Draw in the radius OA. Call the radius r.", lines:[SENT("O is on the perpendicular bisector of AB. Let the radius be <i class=\"lv\">r</i> metres.")] }),
      { key:"AM", name:"AM", val:h, u, r:"perpB", uses:["AB"], title:"Halve the chord", lines:[`${PT("AM")} = ${NUM(vs(W))} ÷ 2 = ${NUM(vs(h))}${UN(u)}${WHY(reasonText("perpB"))}`], tip:`AM is half the width of the arch: ${vs(W)} ÷ 2 = ${vs(h)} m.` },
      { key:"OM", name:"OM", val:d, u, r:"rad", uses:["EM"], title:"OM", lines:[`${PT("OM")} = ${rr} − ${NUM(vs(H))}${WHY(`OE = OA = r, equal radii`)}`], tip:`OE is a radius too, so OE = r. Take away EM = ${vs(H)}: OM = r − ${vs(H)}.` },
      { key:"OA", name:"r", val:r, u, r:"pyth", uses:["AM", "OM"], title:"The radius", lines:[`${SQ(rr)} = ${SQ(NUM(vs(h)))} + ${SQ(`(${rr} − ${NUM(vs(H))})`)}${WHY(reasonText("pyth"))}`, `${SQ(rr)} = ${NUM(vs(h * h))} + ${SQ(rr)} − ${NUM(vs(2 * H))}${rr} + ${NUM(vs(H * H))}`, `${NUM(vs(2 * H))}${rr} = ${NUM(vs(n))}`, `${rr} = ${NUM(vs(r))}${UN(u)}`],
        tip:`r² = ${vs(h)}² + (r − ${vs(H)})². Expand: the r² terms cancel, ${vs(2 * H)}r = ${vs(n)}, so r = ${vs(r)} m.` }];
    return { fig, chain, words:`The arch of a bridge is part of a circle. It is ${vs(W)} m wide and ${vs(H)} m high in the middle.`, ask:"Find the radius of the circle.", find:["OA"] };
  }
  /* two parallel chords: two answers */
  function figPar(q){
    const { r, h1, d1, h2, d2 } = q, u = "cm";
    const a = chordPts(r, d1, h1, 0), c = chordPts(r, d2, h2, 0, true);
    const pts = { O:O0, A:a.A, B:a.B, M:a.M, C:c.A, D:c.B, N:c.M };
    const fig = { r, pts, lab:["O", "A", "B", "C", "D"], labAt:{ M:0, N:0 }, segs:[["A", "B", { c:"ch" }], ["C", "D", { c:"ch" }], ["O", "M", { c:"dst", at:0 }], ["O", "N", { c:"dst", at:0 }], ["O", "A", { c:"rad", at:0 }], ["O", "C", { c:"rad", at:0 }]], ra:[["M", "O", "B", 0], ["N", "O", "D", 0]], tick:[], ang:{}, par:[["A", "B"], ["C", "D"]],
      len:{ AB:{ a:"A", b:"B", away:"O", val:2 * h1, u, show:"given", whole:true, hideAt:4 }, CD:{ a:"C", b:"D", away:"O", val:2 * h2, u, show:"given", whole:true, hideAt:4 }, MN:{ a:"M", b:"N", val:d1 + d2, u, show:"find", dims:1.1, beside:true, at:3, hideAt:4 }, MN2:{ a:"M", b:"N", val:d2 - d1, u, show:"find", dims:1.1, beside:true, at:4 }, OA:{ a:"O", b:"A", away:"M", val:r, u, show:"given", at:0 }, OC:{ a:"O", b:"C", away:"N", val:r, u, show:"given", at:0 },
        OM:{ a:"O", b:"M", away:"A", val:d1, u, show:"find", at:1 }, ON:{ a:"O", b:"N", away:"C", val:d2, u, show:"find", at:2 } } };
    const chain = [
      drawSt({ sayT:"A radius to the end of each chord makes two right-angled triangles.", title:"Draw in the radii", opts:[["rad", "radii OA and OC, and the perpendiculars from O"], ["tan", "tangents at A and C"], ["cho", "the chord AC"], ["dia", "a circle round △OAB"]], ok:"rad", tip:"Draw in OA and OC, and the perpendiculars OM and ON from the centre. The chords are parallel, so M, O and N are in line.", lines:[SENT("Draw in OA, OC, OM ⊥ AB and ON ⊥ CD")] }),
      { key:"OM", name:"OM", val:d1, u, r:"perpB", uses:["AB", "OA"], title:"AB from O", lines:[`${PT("AM")} = ${NUM(vs(h1))}${UN(u)}${WHY(reasonText("perpB"))}`, `${SQ(PT("OM"))} = ${SQ(NUM(vs(r)))} − ${SQ(NUM(vs(h1)))} = ${NUM(vs(d1 * d1))}, ${PT("OM")} = ${NUM(vs(d1))}${UN(u)}`], tip:`OM halves AB: AM = ${vs(h1)} cm. Then OM² = ${vs(r)}² − ${vs(h1)}² = ${vs(d1 * d1)}, so OM = ${vs(d1)} cm.` },
      { key:"ON", name:"ON", val:d2, u, r:"perpB", uses:["CD", "OC"], title:"CD from O", lines:[`${PT("CN")} = ${NUM(vs(h2))}${UN(u)}, ${SQ(PT("ON"))} = ${SQ(NUM(vs(r)))} − ${SQ(NUM(vs(h2)))} = ${NUM(vs(d2 * d2))}`, `${PT("ON")} = ${NUM(vs(d2))}${UN(u)}`], tip:`The same way, CN = ${vs(h2)} cm and ON = ${vs(d2)} cm. The shorter chord is further from the centre.` },
      { key:"MN", name:"MN", val:d1 + d2, u, uses:["OM", "ON"], title:"On opposite sides of O", noAsk:true, sayT:"On opposite sides of the centre: add the distances.", lines:[`opposite sides of ${PT("O")}: ${NUM(vs(d1))} + ${NUM(vs(d2))} = ${NUM(vs(d1 + d2))}${UN(u)}`], tip:`With O between the chords, they are ${vs(d1)} + ${vs(d2)} = ${vs(d1 + d2)} cm apart. Is that the only answer?` },
      { key:"MN2", name:"MN", val:d2 - d1, u, uses:["OM", "ON"], title:"On the same side of O", noAsk:true, sayT:"On the same side of the centre: subtract the distances.", turn:["C", "D", "N"], lines:[`same side of ${PT("O")}: ${NUM(vs(d2))} − ${NUM(vs(d1))} = ${NUM(vs(d2 - d1))}${UN(u)}`], tip:`Turn CD half a turn about O: it is still parallel to AB, and still ${vs(d2)} cm from O. Now both chords are on the same side, and they are ${vs(d2)} − ${vs(d1)} = ${vs(d2 - d1)} cm apart. The question has two answers.` }];
    return { fig, chain, words:`AB and CD are parallel chords of a circle of radius ${vs(r)} cm, centre O. AB = ${vs(2 * h1)} cm and CD = ${vs(2 * h2)} cm.`, ask:"How far apart could they be?", find:["MN", "MN2"], ans:`${vs(d1 + d2)} cm or ${vs(d2 - d1)} cm` };
  }
  /* equal chords AB and CD: A at angle t1, C at t2, each with v degrees at the centre */
  function eqPts(r, v, t1, t2){ return { O:O0, A:onC(t1, r), B:onC(t1 + v, r), C:onC(t2, r), D:onC(t2 + v, r) }; }
  function figEq(q){
    const { v, t1, t2, fam } = q, pts = eqPts(1, v, t1, t2), b = (180 - v) / 2;
    const segs = [["A", "B", { c:"ch" }], ["C", "D", { c:"ch" }], ["O", "A", { c:"rad" }], ["O", "B", { c:"rad" }], ["O", "C", { c:"rad" }], ["O", "D", { c:"rad" }]];
    const tick = [["A", "B", 1], ["C", "D", 1]];
    const given = "O is the centre of the circle and AB = CD.";
    if(fam === "ang"){
      const ang = { AOB:{ v:"O", a:"A", b:"B", val:v, show:"given" }, COD:{ v:"O", a:"C", b:"D", val:v, show:"find", name:"∠COD" }, x:{ v:"C", a:"O", b:"D", val:b, show:"x", name:"x" } };
      const chain = [
        { key:"COD", name:"∠COD", val:v, u:"°", r:"eqAng", uses:["AOB"], title:"∠COD", lines:[`${ANG("COD")} = ${ANG("AOB")} = ${DG(v)}${WHY(reasonText("eqAng"))}`], tip:`The chords are equal, so their angles at the centre are equal: ∠COD = ${v}°.` },
        { key:"x", name:"x", val:b, u:"°", r:"iso", p:{ tri:"OCD", eq:"OC = OD" }, uses:["COD"], title:"x", lines:[`${LV("x", "cUnk")} = (180° − ${DG(v)}) ÷ 2 = ${DG(b)}${WHY(reasonText("iso", { tri:"OCD", eq:"OC = OD" }))}`], tip:`OC and OD are radii, so △OCD is isosceles and its base angles are equal: x = (180° − ${v}°) ÷ 2 = ${vs(b)}°.` }];
      return { fig:{ r:1, pts, lab:["O", "A", "B", "C", "D"], segs, ra:[], tick, ang, len:{} }, chain, words:`${given} ∠AOB = ${v}°.`, ask:"Find x.", find:["x"] };
    }
    if(fam === "base"){
      const p1 = { tri:"OAB", eq:"OA = OB" };
      const ang = { OAB:{ v:"A", a:"O", b:"B", val:b, show:"given" }, OBA:{ v:"B", a:"O", b:"A", val:b, show:"find", name:"∠OBA" }, AOB:{ v:"O", a:"A", b:"B", val:v, show:"find", name:"∠AOB" }, x:{ v:"O", a:"C", b:"D", val:v, show:"x", name:"x" } };
      const chain = [
        { key:"OBA", name:"∠OBA", val:b, u:"°", r:"iso", p:p1, uses:["OAB"], title:"∠OBA", lines:[`${ANG("OBA")} = ${DG(b)}${WHY(reasonText("iso", p1))}`], tip:`OA and OB are radii, so △OAB is isosceles: ∠OBA = ∠OAB = ${vs(b)}°.` },
        { key:"AOB", name:"∠AOB", val:v, u:"°", r:"tri", p:p1, uses:["OAB", "OBA"], title:"∠AOB", lines:[`${ANG("AOB")} = 180° − 2 × ${DG(b)} = ${DG(v)}${WHY(reasonText("tri", p1))}`], tip:`∠AOB = 180° − ${vs(b)}° − ${vs(b)}° = ${v}°.` },
        { key:"x", name:"x", val:v, u:"°", r:"eqAng", uses:["AOB"], title:"x", lines:[`${LV("x", "cUnk")} = ${ANG("AOB")} = ${DG(v)}${WHY(reasonText("eqAng"))}`], tip:`AB = CD, so the angles at the centre are equal: x = ${v}°.` }];
      return { fig:{ r:1, pts, lab:["O", "A", "B", "C", "D"], segs, ra:[], tick, ang, len:{} }, chain, words:`${given} ∠OAB = ${vs(b)}°.`, ask:"Find x.", find:["x"] };
    }
    return null;
  }
  function figEqDist(q){
    const { r, d, h, t1, t2 } = q, v = 2 * Math.atan2(h, d) / D2R, u = "cm", P = eqPts(r, v, t1, t2);
    const pts = Object.assign(P, { M:mid(P.A, P.B), N:mid(P.C, P.D) });
    const fig = { r, pts, lab:["O", "A", "B", "C", "D", "M", "N"], segs:[["A", "B", { c:"ch" }], ["C", "D", { c:"ch" }], ["O", "M", { c:"dst" }], ["O", "N", { c:"dst" }], ["O", "A", { c:"rad" }]], ra:[["M", "O", "B"], ["N", "O", "D"]], tick:[["A", "B", 1, 2], ["C", "D", 1, 2]], ang:{},
      len:{ OA:{ a:"O", b:"A", away:"M", val:r, u, show:"given" }, OM:{ a:"O", b:"M", away:"A", val:d, u, show:"given" }, ON:{ a:"O", b:"N", away:"C", val:d, u, show:"given" }, AM:{ a:"A", b:"M", away:"O", val:h, u, show:"find", at:0, hideAt:1 }, AB:{ a:"A", b:"B", away:"O", val:2 * h, u, show:"find", at:1, whole:true }, x:{ a:"C", b:"D", away:"O", val:2 * h, u, show:"x", name:"x" } }, fill:[["O", "M", "A", 0]] };
    const chain = [
      { key:"AM", name:"AM", val:h, u, r:"pyth", uses:["OA", "OM"], title:"AM", lines:pythLeg("AM", r, d, u), tip:`△OMA is right-angled at M: AM² = ${vs(r)}² − ${vs(d)}² = ${vs(h * h)}, so AM = ${vs(h)} cm.` },
      { key:"AB", name:"AB", val:2 * h, u, r:"perpB", uses:["AM"], title:"AB", lines:[`${PT("AB")} = 2 × ${NUM(vs(h))} = ${NUM(vs(2 * h))}${UN(u)}${WHY(reasonText("perpB"))}`], tip:`OM ⊥ AB cuts AB in half, so AB = ${vs(2 * h)} cm.` },
      { key:"x", name:"x", val:2 * h, u, r:"distEq", uses:["OM", "ON"], title:"x", lines:[`${PT("CD")} = ${PT("AB")} = ${NUM(vs(2 * h))}${UN(u)}${WHY(reasonText("distEq"))}`], tip:`OM = ON: the chords are the same distance from the centre, so they are equal. CD = ${vs(2 * h)} cm.` }];
    return { fig, chain, words:`O is the centre. OA = ${vs(r)} cm, OM ⊥ AB, ON ⊥ CD and OM = ON = ${vs(d)} cm.`, ask:"Find the length of CD.", find:["x"] };
  }
  const PNAME = { 5:"pentagon", 6:"hexagon", 8:"octagon", 9:"nonagon", 10:"decagon", 12:"dodecagon" };
  function figInscribed(q){
    const n = q.n, v = 360 / n, b = (180 - v) / 2, LET = "ABCDEFGHIJKL", st = -90 - v / 2, pts = { O:O0 }, segs = [], tick = [];
    for(let i = 0; i < n; i++) pts[LET[i]] = onC(st + i * v, 1);
    for(let i = 0; i < n; i++){ segs.push([LET[i], LET[(i + 1) % n], { c:"ch" }]); tick.push([LET[i], LET[(i + 1) % n], 1]); }
    segs.push(["O", "A", { c:"rad" }], ["O", "B", { c:"rad" }]);
    const p1 = { tri:"OAB", eq:"OA = OB" };
    const ang = { x:{ v:"O", a:"A", b:"B", val:v, show:"x", name:"x" }, y:{ v:"A", a:"B", b:"O", val:b, show:"x", name:"y" } };
    const chain = [
      { key:"x", name:"x", val:v, u:"°", r:"eqAng", uses:[], title:"x", lines:[`${LV("x", "cUnk")} = 360° ÷ ${n} = ${DG(v)}${WHY(reasonText("eqAng"))}`], tip:`The ${n} sides are equal chords, so they make ${n} equal angles at the centre. Together they make 360°: x = 360° ÷ ${n} = ${vs(v)}°.`, spokes:true },
      { key:"y", name:"y", val:b, u:"°", r:"iso", p:p1, uses:["x"], title:"y", lines:[`${LV("y", "cUnk")} = (180° − ${DG(v)}) ÷ 2 = ${DG(b)}${WHY(reasonText("iso", p1))}`], tip:`OA and OB are radii, so △OAB is isosceles: y = (180° − ${vs(v)}°) ÷ 2 = ${vs(b)}°.` }];
    return { fig:{ r:1, pts, lab:n <= 6 ? ["O"].concat(LET.slice(0, n).split("")) : ["O", "A", "B"], segs, ra:[], tick, ang, len:{} }, chain, words:`A regular ${PNAME[n]} is drawn in a circle, centre O, with every corner on the circle.`, ask:"Find x and y.", find:["x", "y"], n };
  }
  /* a tangent PT and the radius OT */
  function figTan(q){
    const { find, r, t } = q, u = "cm", o = Math.sqrt(r * r + t * t), ta = q.ta;
    const T = onC(ta, r), P = add2(T, mul2(dirV(ta - 90), t)), pts = { O:O0, T, P };
    const fig = { r, pts, lab:["O", "T", "P"], segs:[["T", "P", { c:"tan", ext:.18 }], ["O", "T", { c:"rad" }], ["O", "P", { c:"ink" }]], ra:[["T", "O", "P", 0]], tick:[], ang:{ T:{ v:"T", a:"O", b:"P", val:90, show:"find", name:"∠OTP", raOnly:true } }, len:{}, fill:[["O", "T", "P", 0]] };
    const L = fig.len, set = (k, a, b, away, val) => { L[k] = { a, b, away, val, u, show:find === k ? "x" : "given", name:"x" }; };
    set("OT", "O", "T", "P", r); set("PT", "T", "P", "O", t); set("OP", "O", "P", "T", o);
    const nm = find === "OP" ? pythHyp("OP", r, t, u) : find === "PT" ? pythLeg("PT", q.o, r, u) : pythLeg("OT", q.o, t, u);
    const n = find === "OP" ? r * r + t * t : find === "PT" ? q.o * q.o - r * r : q.o * q.o - t * t;
    if(find !== "OP") L.OP.val = q.o;
    const txt = find === "OP" ? `OP² = ${vs(r)}² + ${vs(t)}² = ${vs(n)}` : find === "PT" ? `PT² = ${vs(q.o)}² − ${vs(r)}² = ${vs(n)}` : `OT² = ${vs(q.o)}² − ${vs(t)}² = ${vs(n)}`;
    const chain = [
      { key:"T", name:"∠OTP", val:90, u:"°", r:"tanR", uses:[], title:"The right angle", lines:[`${ANG("OTP")} = 90°${WHY(reasonText("tanR"))}`], tip:"PT is a tangent and OT is the radius to the point of contact, so they meet at right angles." },
      { key:find, name:find, val:Math.sqrt(n), u, r:"pyth", uses:Object.keys(L).filter(k => k !== find), title:find, lines:nm, tip:`△OTP is right-angled at T, so OP is the hypotenuse. ${txt}, so ${find} = ${rootT(n, u)}.` }];
    const g = { OP:`OT = ${vs(r)} cm and PT = ${vs(t)} cm`, PT:`OT = ${vs(r)} cm and OP = ${vs(q.o)} cm`, OT:`PT = ${vs(t)} cm and OP = ${vs(q.o)} cm` }[find];
    return { fig, chain, words:`O is the centre. PT is a tangent, touching the circle at T. ${g}.`, ask:find === "OT" ? "Find the radius OT." : `Find the length of ${find}.`, find:[find] };
  }
  function figTanAng(q){
    const v = q.v, ta = q.ta;
    if(q.fam === "tang"){
      const T = onC(ta, 1), P = add2(T, mul2(dirV(ta - 90), Math.tan(v * D2R))), p1 = { tri:"OTP" };
      const fig = { r:1, pts:{ O:O0, T, P }, lab:["O", "T", "P"], segs:[["T", "P", { c:"tan", ext:.18 }], ["O", "T", { c:"rad" }], ["O", "P", { c:"ink" }]], ra:[["T", "O", "P", 0]], tick:[], len:{},
        ang:{ O:{ v:"O", a:"T", b:"P", val:v, show:"given" }, T:{ v:"T", a:"O", b:"P", val:90, show:"find", name:"∠OTP", raOnly:true }, x:{ v:"P", a:"O", b:"T", val:90 - v, show:"x", name:"x" } } };
      const chain = [
        { key:"T", name:"∠OTP", val:90, u:"°", r:"tanR", uses:[], title:"The right angle", lines:[`${ANG("OTP")} = 90°${WHY(reasonText("tanR"))}`], tip:"PT is a tangent and OT is the radius to the point of contact, so ∠OTP = 90°." },
        { key:"x", name:"x", val:90 - v, u:"°", r:"tri", p:p1, uses:["O", "T"], title:"x", lines:[`${LV("x", "cUnk")} = 180° − 90° − ${DG(v)} = ${DG(90 - v)}${WHY(reasonText("tri", p1))}`], tip:`The angles of △OTP add to 180°: x = 180° − 90° − ${v}° = ${90 - v}°.` }];
      return { fig, chain, words:`O is the centre. PT is a tangent, touching the circle at T. ∠TOP = ${v}°.`, ask:"Find x.", find:["x"] };
    }
    /* a tangent at T and a chord TA: ∠ATP = v */
    const T = onC(ta, 1), P = add2(T, mul2(dirV(ta - 90), 1.25)), A = onC(ta - 2 * v, 1), p1 = { tri:"OTA", eq:"OT = OA" };
    const fig = { r:1, pts:{ O:O0, T, P, A }, lab:["O", "T", "P", "A"], segs:[["T", "P", { c:"tan", ext:.35 }], ["O", "T", { c:"rad" }], ["O", "A", { c:"rad" }], ["T", "A", { c:"ch" }]], ra:[], tick:[], len:{},
      ang:{ g:{ v:"T", a:"A", b:"P", val:v, show:"given" }, OTA:{ v:"T", a:"O", b:"A", val:90 - v, show:"find", name:"∠OTA" }, OAT:{ v:"A", a:"O", b:"T", val:90 - v, show:"find", name:"∠OAT" }, x:{ v:"O", a:"T", b:"A", val:2 * v, show:"x", name:"x" } } };
    const chain = [
      { key:"OTA", name:"∠OTA", val:90 - v, u:"°", r:"tanR", uses:["g"], title:"∠OTA", lines:[`${ANG("OTP")} = 90°${WHY(reasonText("tanR"))}`, `${ANG("OTA")} = 90° − ${DG(v)} = ${DG(90 - v)}`], tip:`PT is a tangent, so ∠OTP = 90°. ∠OTA is what is left: 90° − ${v}° = ${90 - v}°.` },
      { key:"OAT", name:"∠OAT", val:90 - v, u:"°", r:"iso", p:p1, uses:["OTA"], title:"∠OAT", lines:[`${ANG("OAT")} = ${DG(90 - v)}${WHY(reasonText("iso", p1))}`], tip:`OT and OA are radii, so △OTA is isosceles: ∠OAT = ∠OTA = ${90 - v}°.` },
      { key:"x", name:"x", val:2 * v, u:"°", r:"tri", p:p1, uses:["OTA", "OAT"], title:"x", lines:[`${LV("x", "cUnk")} = 180° − 2 × ${DG(90 - v)} = ${DG(2 * v)}${WHY(reasonText("tri", p1))}`], tip:`x = 180° − ${90 - v}° − ${90 - v}° = ${2 * v}°: twice the angle between the tangent and the chord.` }];
    return { fig, chain, words:`O is the centre. PT is a tangent, touching the circle at T. ∠ATP = ${v}°.`, ask:"Find x.", find:["x"] };
  }
  const USE = { half:figHalf, pipe:figPipe, arch:figArch, par:figPar, ang:figEq, base:figEq, dist:figEqDist, poly:figInscribed, len:figTan, tang:figTanAng, tcho:figTanAng };
  const FAMS = { 2:["half", "half", "half", "pipe", "arch", "par"], 3:["ang", "base", "dist", "poly"], 4:["len", "len", "tang", "tcho"] };
  const FAM_NAME = { half:"Chord, radius and distance", pipe:"Water in a pipe", arch:"An arch", par:"Two parallel chords", ang:"Equal chords", base:"Equal chords", dist:"Equal distances", poly:"A polygon in a circle", len:"Tangent and radius", tang:"Tangent and radius", tcho:"Tangent, radius and chord" };

  /* =====================================================================
     THE QUESTIONS
     ===================================================================== */
  const trip = max => { let t; do { t = pick(TRIPLES); } while(t[2] > (max || 25)); return Math.random() < .5 ? t : [t[1], t[0], t[2]]; };
  function makeUse(tab, fam, set){
    const whole = set.num !== "any" && (set.num === "whole" || Math.random() < .6);
    if(fam === "half"){
      const find = pick(["chord", "dist", "radius"]), rot = pick([0, 0, 12, -14, 20, -8]);
      for(let i = 0; i < 80; i++){
        let r, d, h;
        if(whole) [d, h, r] = trip();
        else if(find === "chord"){ r = rnd(6, 15); d = rnd(2, r - 2); h = Math.sqrt(r * r - d * d); if(isInt(h)) continue; }
        else if(find === "dist"){ r = rnd(6, 15); h = rnd(3, r - 1); d = Math.sqrt(r * r - h * h); if(isInt(d)) continue; }
        else { d = rnd(2, 9); h = rnd(3, 11); r = Math.sqrt(d * d + h * h); if(isInt(r)) continue; }
        if(d / r < .26 || h / r < .4) continue;
        return { tab, kind:"use", fam, find, r, d, h, rot };
      }
      return { tab, kind:"use", fam, find, r:10, d:6, h:8, rot };
    }
    if(fam === "pipe"){ let t; do { t = trip(25); } while(t[0] / t[2] < .3 || t[0] / t[2] > .82); return { tab, kind:"use", fam, d:t[0], h:t[1], r:t[2], over:Math.random() < .35 }; }
    if(fam === "arch"){ let t; do { t = trip(25); } while(t[0] / t[2] < .27 || t[0] / t[2] > .85); return { tab, kind:"use", fam, d:t[0], h:t[1], r:t[2] }; }
    if(fam === "par"){ const c = pick([[5, 4, 3], [10, 8, 6], [13, 12, 5], [15, 12, 9], [25, 24, 7], [25, 20, 15], [17, 15, 8], [20, 16, 12]]); return { tab, kind:"use", fam, r:c[0], h1:c[1], d1:c[2], h2:c[2], d2:c[1] }; }
    if(fam === "ang" || fam === "base"){ const v = 2 * rnd(30, 56), t1 = pick([200, 185, 215]), g = 360 - 2 * v; return { tab, kind:"use", fam, v, t1, t2:t1 + v + Math.round(g * (.35 + Math.random() * .3)) }; }
    if(fam === "dist"){ let t; do { t = trip(17); } while(t[0] / t[2] < .35 || t[1] / t[2] < .45); const v = 2 * Math.atan2(t[1], t[0]) / D2R, t1 = 180 + pick([0, 8, -10]), g = 360 - 2 * v; return { tab, kind:"use", fam, d:t[0], h:t[1], r:t[2], t1, t2:t1 + v + g * .5 }; }
    if(fam === "poly") return { tab, kind:"use", fam, n:pick([5, 6, 8, 9, 10, 12]) };
    if(fam === "len"){
      const find = pick(["OP", "PT", "OT"]), ta = pick([90, 72, 60, 108]);
      for(let i = 0; i < 80; i++){
        let r, t, o;
        if(whole) [r, t, o] = trip();
        else if(find === "OP"){ r = rnd(3, 9); t = rnd(4, 14); o = Math.sqrt(r * r + t * t); if(isInt(o)) continue; }
        else if(find === "PT"){ r = rnd(3, 9); o = rnd(r + 3, 17); t = Math.sqrt(o * o - r * r); if(isInt(t)) continue; }
        else { t = rnd(5, 13); o = rnd(t + 1, 17); r = Math.sqrt(o * o - t * t); if(isInt(r)) continue; }
        if(t / r > 2.6 || t / r < .7) continue;
        return { tab, kind:"use", fam, find, r, t, o, ta };
      }
      return { tab, kind:"use", fam, find, r:5, t:12, o:13, ta };
    }
    if(fam === "tang") return { tab, kind:"use", fam, v:rnd(34, 64), ta:pick([90, 75, 105, 60]) };
    if(fam === "tcho") return { tab, kind:"use", fam, v:rnd(28, 66), ta:pick([90, 80, 100]) };
    return null;
  }
  /* a broken plate: the piece's edge, from one end of its rim back to the other (angle, distance from the centre) */
  function shardEdge(a0, a1){
    const n = 7, out = [[a1, .84]];
    for(let i = 1; i < n; i++){ const f = i / n; out.push([lerp(a1, a0, f) + rnd(-4, 4), (i % 2 ? .46 : .6) + Math.random() * .09]); }
    out.push([a0, .84]);
    return out;
  }
  function make5(kind){
    const c = rnd(78, 102), w = rnd(52, 62), j = () => rnd(-5, 5);
    const a = [c + w + j(), c + rnd(-10, 10), c - w + j()];
    if(kind === "place"){ const s = rnd(0, 359); return { tab:5, kind, a:[s + 200 + j(), s + 80 + j(), s + 318 + j()], r:pick([2, 3, 4, 5]) }; }
    if(kind === "points"){ const s = rnd(-20, 20); return { tab:5, kind, a:[190 + s, 75 + s + j(), 335 + s + j()], r:1 }; }
    const a0 = c - w - 14, a1 = c + w + 14;
    return { tab:5, kind:"plate", a, r:rnd(9, 15), a0, a1, edge:shardEdge(a0, a1) };
  }
  const NAMEIT = Object.keys(PARTS);
  function makeQ(tab, set){
    if(tab === 1){ const k = set.t1k === "tour" ? "tour" : "name"; return k === "tour" ? { tab, kind:"tour", psi:pick([72, 108, 62, 118, 250, 290]) } : { tab, kind:"name", parts:shuffle(NAMEIT.filter(p => !S.st4 || (p !== "angC" && p !== "angP"))).slice(0, 5).map(p => ({ p, rot:rnd(0, 359), o:shuffle(PARTS[p].c.concat([PARTS[p].t])) })) }; }
    if(tab === 5) return make5(set.t5k === "mix" ? pick(["plate", "points", "place"]) : set.t5k);
    const k = set["t" + tab + "k"], fams = FAMS[tab];
    if(k === "prove" || (k === "mix" && Math.random() < .2)) return proveQ(tab);
    const f = k === "mix" ? pick(fams) : k === "ctx" ? pick(["pipe", "arch", "par"]) : k === "use" ? "half" : fams.includes(k) ? k : pick(fams);
    return makeUse(tab, f, set);
  }
  function proveQ(tab){
    if(tab === 2) return { tab, kind:"prove", d:pick([.42, .5, .58]), rot:pick([0, 14, -16, 24, -10]) };
    if(tab === 3){ const v = pick([84, 92, 100, 76]), t1 = pick([188, 200, 178]); return { tab, kind:"prove", v, t1, t2:t1 + v + pick([62, 74, 86]) }; }
    return { tab:4, kind:"prove", ta:pick([35, 48, 28, 140, 150]), th:pick([56, 60, 52]) };
  }
  const DEFQ = {
    1:() => ({ tab:1, kind:"tour", psi:72 }),
    2:() => ({ tab:2, kind:"prove", d:.5, rot:0 }),
    3:() => ({ tab:3, kind:"prove", v:92, t1:188, t2:354 }),
    4:() => ({ tab:4, kind:"prove", ta:35, th:58 }),
    5:() => make5("plate")
  };
  const qSig = q => !q ? "" : JSON.stringify([q.tab, q.kind, q.fam, q.find, q.r, q.d, q.h, q.t, q.v, q.n, q.over, q.a, q.psi, q.rot, q.ta, q.t2, q.parts && q.parts.map(p => p.p)]);
  function okQ(q){
    if(!q) return { ok:false, msg:"No question." };
    if(q.kind !== "use") return { ok:true };
    if(q.fam === "half" && !(q.d > 0 && q.h > 0 && q.r > 0 && Math.abs(q.d * q.d + q.h * q.h - q.r * q.r) < 1e-6)) return { ok:false, msg:"Those lengths don’t fit a circle." };
    if(q.fam === "len" && !(q.r > 0 && q.t > 0)) return { ok:false, msg:"Those lengths don’t fit." };
    return { ok:!!USE[q.fam] };
  }
  /* the numbers a question works with */
  function derive(q){
    const R = { tab:q.tab, kind:q.kind };
    if(q.kind === "use"){
      Object.assign(R, USE[q.fam](q), { fam:q.fam });
      R.chain.forEach(c => { if(c.r && !c.opts){ c.ok = c.r; c.opts = shuffle([c.r].concat(wrongRs(c, R)).slice(0, 4)).map(r => [r, RS[r].t]); c.full = RS[c.r].full; } else if(c.opts && !c.sh){ c.opts = shuffle(c.opts); c.sh = true; } });
      return R;
    }
    if(q.tab === 5){
      R.P = q.a.map(a => onC(a, 1)); R.O = O0;
      /* in a line */
      R.L = [[-.95, .1], [-.1, .1], [.95, .1]];
    }
    return R;
  }

  /* =====================================================================
     STATE AND SETTINGS
     ===================================================================== */
  const TABS = [1, 2, 3, 4, 5];
  const S = { set:{ tab:1, t1k:"name", t2k:"mix", t3k:"mix", t4k:"mix", t5k:"mix", num:"mix", pred:true, why:true, conv:true },
    q:null, R:null, step:0, pr:1, tw:null, votes:{}, live:null, go:null, drag:null, calc:false, st4:false };
  const save = () => {};
  function setTab(t){ S.set.tab = t; }
  const HIDE = (k, s) => HOOK.hide(k, s);

  /* =====================================================================
     THE STEPS
     A step may carry: ask = { q, opts:[[value, words]], ok } (chips on the board; the class chooses), say = a statement
     beside the picture, side = a card beside the picture, from = the step whose choice the tip should mention.
     ===================================================================== */
  let ST = [], IDX = {}, WL = [];
  const lastStep = () => ST.length - 1;
  const atS = (k, id) => IDX[id] != null && k >= IDX[id];
  const isS = (k, id) => IDX[id] != null && k === IDX[id];
  const WHY = r => ` <span class="why">(${NB(r)})</span>`;
  const UN = u => u === "°" ? "°" : `<span class="un">${u}</span>`;
  const TH = "∴ ";
  function buildSteps(){
    const q = S.q, R = S.R, st = [], set = S.set;
    const add = (id, t, tip, o) => st.push(Object.assign({ id, t, tip:HIDE("tip:" + id, NB(tip)), w:[] }, o || {}));
    add("card", "The question", "");
    if(q.kind === "use") stepsUse(add, R, set);
    else if(q.tab === 1) q.kind === "tour" ? stepsTour(add, R, set) : stepsName(add, q);
    else if(q.tab === 2) stepsHalve(add, R, set);
    else if(q.tab === 3) stepsEqual(add, R, set);
    else if(q.tab === 4) stepsTangent(add, R, set);
    else stepsThree(add, q, R, set);
    ST = st; IDX = {}; ST.forEach((s, i) => { IDX[s.id] = i; });
    WL = []; ST.forEach((s, i) => (s.w || []).forEach(x => { const l = Object.assign({ s:i }, typeof x === "string" ? { h:x } : x); if(l.h) l.h = HIDE("w:" + s.id, l.h); WL.push(l); }));
  }

  /* ---------------- tab 1: name the parts ---------------- */
  function stepsTour(add, R, set){
    const nm = (w, d) => `<b class="nmL">${w}</b> <span class="why">${d}</span>`;
    add("circle", "The circle", "Every point on the circle is the same distance from the centre, O. An interval from O to the circle is a radius, and so is its length: all radii are equal.", { dur:2600, w:[nm("radius", "from the centre to the circle")] });
    if(set.pred) add("p1", "Predict", "Slide the line towards the circle. How many points can a straight line share with a circle? Choose all the answers together.", { ask:{ q:"A line and a circle can share", opts:[["12", "1 or 2 points"], ["012", "0, 1 or 2 points"], ["2", "always 2 points"], ["3", "up to 3 points"]], ok:"012" } });
    add("touch", "It touches: a tangent", "The line touches the circle at one point, T, the point of contact. Now it is a tangent.", { dur:1700, from:"p1", w:[nm("tangent", "a line that touches the circle at one point")] });
    add("cut", "It cuts: a secant", "Slide it further in. The line cuts the circle at two points, A and B. Now it is a secant.", { dur:1500, w:[nm("secant", "a line that cuts the circle at two points")] });
    add("chord", "The part inside: a chord", "The interval AB, inside the circle, is a chord: it joins two points on the circle.", { dur:900, w:[nm("chord", "an interval joining two points on the circle")] });
    add("diam", "Through the centre: a diameter", "When the chord goes through the centre it is a diameter: two radii end to end, and the longest chord there is.", { dur:1700, w:[nm("diameter", "a chord through the centre: 2 × radius")] });
    add("arcs", "Two arcs", "Slide it back. A and B cut the circle into two arcs. The shorter one is the minor arc AB; the longer one is the major arc AB.", { dur:1700, w:[nm("arc", "part of the circle: minor (shorter) or major (longer)")] });
    add("segs", "Two segments", "The chord cuts the inside into two segments. A segment is the region between a chord and an arc.", { dur:1100, w:[nm("segment", "the region between a chord and an arc")] });
    add("sect", "A sector", "Join A and B to the centre. A sector is the region between two radii and an arc, like a slice of pizza.", { dur:1200, w:[nm("sector", "the region between two radii and an arc")] });
    if(!S.st4){
      add("angC", "An angle at the centre", "∠AOB is an angle at the centre. It stands on the arc AB: its arms go through the ends of the arc. We also say the arc subtends the angle.", { dur:1000, w:[nm("angle at the centre", "∠AOB stands on the arc AB")] });
      add("angP", "An angle at the circumference", "Join A and B to P, a point on the circle. ∠APB is an angle at the circumference, and it stands on the same arc AB.", { dur:1200, w:[nm("angle at the circumference", "∠APB stands on the arc AB")] });
    }
    add("live", "Your turn: move the line", "Drag the orange point: the line stays at right angles to OM. When is it a tangent? When is the chord longest?", { dur:900, side:sideLine });
  }
  function stepsName(add, q){
    q.parts.forEach((x, i) => {
      const P = PARTS[x.p];
      add("n" + i, `Name it (${i + 1} of ${q.parts.length})`, "What is the pink part called? Choose.", { dur:700, ask:{ q:"The pink part is", opts:x.o.map(t => [t, t]), ok:P.t } });
      add("a" + i, cap(P.t), P.def, { dur:500, from:"n" + i, say:{ t:P.def }, w:[`<b class="nmL">${P.t}</b> <span class="why">${P.def}</span>`] });
    });
    add("live", "Your turn: move the line", "Drag the orange point and say what the line is each time: outside the circle, a tangent, a secant, or a diameter.", { dur:900, side:sideLine });
  }

  /* ---------------- tab 2: halve a chord ---------------- */
  const TESTS = [["SSS", "SSS"], ["SAS", "SAS"], ["AAS", "AAS"], ["RHS", "RHS"]];
  const CM = "matching sides of congruent triangles", CA = "matching angles of congruent triangles";
  function stepsHalve(add, R, set){
    if(set.pred) add("pred", "Predict", "OM is perpendicular to AB. Does M cut AB in half? Choose.", { ask:{ q:"M is the middle of AB", opts:[["always", "for every chord"], ["some", "only for some chords"], ["never", "never exactly"]], ok:"always" } });
    add("fold", "Fold it", "Fold the circle along the line OM. A lands exactly on B. So M looks like the middle, but a picture isn’t a proof.", { dur:2600, from:"pred", w:[SENT("Given: O is the centre and OM ⊥ AB")] });
    add("radii", "Draw in two radii", "Draw in OA and OB. They are radii, so they are equal. Now there are two triangles, △OMA and △OMB.", { dur:1200, w:[SENT("In △OMA and △OMB:"), `${PT("OA")} = ${PT("OB")}${WHY("equal radii")}`] });
    add("facts", "What else do we know?", "OM is in both triangles, and both angles at M are right angles because OM ⊥ AB.", { dur:1100, w:[`${PT("OM")} = ${PT("OM")}${WHY("common side")}`, `${ANG("OMA")} = ${ANG("OMB")} = 90°${WHY("OM ⊥ AB")}`] });
    if(set.why) add("test", "Which test?", "A right angle, the hypotenuses equal and one more side equal. Which congruence test is that? Choose.", { ask:{ q:"The triangles are congruent by", opts:TESTS, ok:"RHS" } });
    add("cong", "Congruent", "Right angle, hypotenuse, side: △OMA ≡ △OMB (RHS).", { dur:1000, from:"test", say:{ big:`${TRI("OMA")} ≡ ${TRI("OMB")} <span class="un">(RHS)</span>` }, w:[`${TH}${TRI("OMA")} ≡ ${TRI("OMB")} <span class="un">(RHS)</span>`] });
    add("half", "So the chord is halved", "AM and BM are matching sides, so AM = BM. The perpendicular from the centre of a circle to a chord bisects the chord.", { dur:1100, say:rsnTop("perpB"), w:[ANSL(`${TH}${PT("AM")} = ${PT("BM")}${WHY(CM)}`)] });
    if(set.conv){
      add("mid", "The other way round", "Now start with M as the midpoint of AB. OA = OB, AM = BM and OM is common, so △OMA ≡ △OMB (SSS). The angles at M are equal and make a straight line, so each is 90°: OM ⊥ AB.", { dur:1100, say:rsnTop("midB"), w:[SENT("If M is the midpoint: △OMA ≡ △OMB (SSS)"), `${TH}${ANG("OMA")} = ${ANG("OMB")} = 90°${WHY(CA + ", straight line")}`] });
      add("bis", "Every perpendicular bisector meets O", "So the perpendicular bisector of AB is the line OM: it goes through the centre. The same is true for every chord. That will find a centre for us later.", { dur:1500, say:rsnTop("bisO"), w:[ANSS("The perpendicular bisector of a chord passes through the centre.")] });
    }
    add("live", "Your turn: move the chord", "Drag A or B round the circle. AM and BM change, but they are always equal, and OM is always perpendicular to AB.", { dur:900, side:sideHalve });
  }

  /* ---------------- tab 3: equal chords ---------------- */
  function stepsEqual(add, R, set){
    if(set.pred) add("pred", "Predict", "Slide the chord CD round the circle without changing its length. What happens to its distance from O? Choose.", { ask:{ q:"Its distance from O", opts:[["same", "stays the same"], ["dep", "depends where it is"], ["cant", "we can’t tell"]], ok:"same" } });
    add("radii", "Draw in the radii", "Join A, B, C and D to the centre. The radii are all equal, and we are told AB = CD.", { dur:1200, from:"pred", w:[SENT("In △OAB and △OCD:"), `${PT("OA")} = ${PT("OC")}${WHY("equal radii")}`, `${PT("OB")} = ${PT("OD")}${WHY("equal radii")}`, `${PT("AB")} = ${PT("CD")}${WHY("given")}`] });
    add("turn", "Turn it", "Turn △OAB about the centre. Every point stays on the circle, and AB lands exactly on CD.", { dur:2400 });
    if(set.why) add("test", "Which test?", "Three pairs of equal sides. Which congruence test is that? Choose.", { ask:{ q:"The triangles are congruent by", opts:TESTS, ok:"SSS" } });
    add("ang", "Equal angles at the centre", "△OAB ≡ △OCD (SSS), so ∠AOB = ∠COD. Equal chords of a circle subtend equal angles at the centre.", { dur:1200, from:"test", say:rsnTop("eqAng"), w:[`${TH}${TRI("OAB")} ≡ ${TRI("OCD")} <span class="un">(SSS)</span>`, ANSL(`${TH}${ANG("AOB")} = ${ANG("COD")}${WHY(CA)}`)] });
    add("perp", "How far from the centre?", "The distance from O to a chord is the perpendicular distance. Draw OM ⊥ AB and ON ⊥ CD. Each one halves its chord, so AM = CN.", { dur:1300, w:[SENT("OM ⊥ AB and ON ⊥ CD"), `${PT("AM")} = ${PT("CN")}${WHY("halves of equal chords: perpendicular from the centre bisects the chord")}`] });
    add("dist", "Equal distances", "OA = OC, AM = CN and there is a right angle, so △OMA ≡ △ONC (RHS). So OM = ON: equal chords are equidistant from the centre.", { dur:1200, say:rsnTop("eqDist"), w:[`${TH}${TRI("OMA")} ≡ ${TRI("ONC")} <span class="un">(RHS)</span>`, ANSL(`${TH}${PT("OM")} = ${PT("ON")}${WHY(CM)}`)] });
    add("all", "All the way round", "Slide the chord right round. Every midpoint is the same distance from O, so the midpoints make a circle, and every chord just touches it.", { dur:3400 });
    if(set.conv) add("conv", "The other way round", "It works backwards too. Equal angles at the centre stand on equal chords (SAS). Chords the same distance from the centre are equal (RHS, then double).", { dur:900, say:rsnTop("distEq"), w:[ANSS("Equal angles at the centre stand on equal chords."), ANSS("Chords equidistant from the centre are equal.")] });
    add("live", "Your turn: move the chords", "Drag C to slide CD round, and B to change both lengths. Then unlock CD: which chord is closer to the centre, the longer or the shorter?", { dur:900, side:sideEqual });
  }

  /* ---------------- tab 4: one tangent at each point ---------------- */
  function stepsTangent(add, R, set){
    const th = S.q.th;
    if(set.pred) add("pred", "Predict", "Lots of lines go through T. How many of them touch the circle at T without cutting it again? Choose.", { ask:{ q:"Lines through T that only touch", opts:[["0", "none"], ["1", "exactly one"], ["2", "two"], ["n", "as many as you like"]], ok:"1" } });
    add("tilt", "A line through T", `Take a line through T that makes an angle of ${th}° with the radius OT. It cuts the circle again, at S.`, { dur:1200, from:"pred", w:[`${DG(th)}${WHY("to OT: cuts the circle again at S")}`] });
    add("sweep", "Tilt it", "Turn the line about T. As its angle with the radius gets closer to 90°, S slides towards T. At exactly 90° they meet, and the line only touches.", { dur:3400, w:[`${DG(90)}${WHY("to OT: S meets T, so it only touches")}`] });
    add("past", "Keep turning", "Go past 90° and S comes out on the other side: the line cuts the circle again. So 90° is the only angle that works.", { dur:2200, w:[`${DG(180 - th)}${WHY("to OT: cuts the circle again")}`] });
    add("why", "Why it cuts again", "Go back, and draw OM perpendicular to the line. It halves the chord TS, so S is as far past M as T is before it. If M isn’t at T, there must be a second point.", { dur:2000, w:[`${PT("TM")} = ${PT("MS")}${WHY(reasonText("perpB"))}`] });
    add("ninety", "Why 90° only touches", "At 90°, M is at T, so there is no second point. Any other point P on the line is further from O than T is, because OP is the hypotenuse of △OTP. So P is outside the circle.", { dur:2000, w:[`${PT("OP")} > ${PT("OT")}${WHY("hypotenuse is the longest side of right-angled △OTP")}`] });
    add("res", "One tangent, at right angles", "So at any point on a circle there is one tangent, and it is perpendicular to the radius at the point of contact.", { dur:900, say:rsnTop("tanR"), w:[ANSS("There is one tangent at each point, and it is perpendicular to the radius.")] });
    add("live", "Your turn: tilt the line", "Drag the line to tilt it, or drag T round the circle. Can you make the line touch and not cut?", { dur:900, side:sideTilt });
  }

  /* ---------------- tab 5: three points, one circle ---------------- */
  const T5 = {
    plate:{ mark:["Three points on the rim", "Mark three points on the rim: A, B and C. The centre of the plate is the same distance from all three."], X:"the centre", done:r => ["The whole plate", `Draw the circle with centre O and radius OA. It fits the rim. The radius is ${r} cm, so the plate was ${2 * r} cm across.`], w:r => [`radius ${PT("OA")} = ${NUM(r)}${UN("cm")}`, ANSL(`diameter = ${NUM(2 * r)}${UN("cm")}`)] },
    points:{ mark:["Three points", "Here are three points, not in a straight line. We want the centre of a circle that goes through all of them: a point the same distance from A, B and C."], X:"the centre", done:() => ["One circle", "Draw the circle with centre O and radius OA. It goes through B and C as well. The two bisectors cross only once, so there is only one circle."], w:() => [ANSS("Exactly one circle goes through three points that aren’t in a straight line.")] },
    place:{ mark:["Three campsites", "The water tank must be the same distance from the campsites A, B and C."], X:"the tank", done:r => ["Put the tank at O", `O is the same distance from all three campsites: ${r} km. It is the centre of the circle through A, B and C.`], w:r => [ANSL(`${PT("OA")} = ${PT("OB")} = ${PT("OC")} = ${NUM(r)}${UN("km")}`)] }
  };
  function stepsThree(add, q, R, set){
    const T = T5[q.kind], X = T.X;
    if(set.pred && q.kind === "points") add("pred", "Predict", "How many circles go through all three points? Choose.", { ask:{ q:"Through all three points there", opts:[["0", "is no circle"], ["1", "is one circle"], ["2", "are two circles"], ["n", "are as many as you like"]], ok:"1" } });
    add("mark", T.mark[0], T.mark[1], { dur:1000, from:set.pred && q.kind === "points" ? "pred" : null });
    add("two", "Just A and B", `Where could ${X} be if we only had A and B? Anywhere on the perpendicular bisector of AB: every point on it is the same distance from A and B. As it moves, the circle grows and shrinks but always goes through A and B.`, { dur:4200, w:[`${PT("OA")} = ${PT("OB")}${WHY("O is on the perpendicular bisector of AB")}`] });
    if(set.pred) add("ask", "Now add C", `This circle misses C. What should we draw to find ${X}? Choose.`, { ask:{ q:"Draw", opts:[["bis", "the perpendicular bisector of BC"], ["join", "the interval BC"], ["tan", "a tangent at C"], ["mid", "the midpoint of AC"]], ok:"bis" } });
    add("three", "Now B and C", `${cap(X)} must also be the same distance from B and C, so it is on the perpendicular bisector of BC too.`, { dur:1500, from:set.pred ? "ask" : null, w:[`${PT("OB")} = ${PT("OC")}${WHY("O is on the perpendicular bisector of BC")}`] });
    add("meet", "Where they cross", "The two bisectors cross at O. On the first, OA = OB. On the second, OB = OC. So OA = OB = OC.", { dur:1900, w:[`${TH}${PT("OA")} = ${PT("OB")} = ${PT("OC")}`] });
    const d = T.done(q.r); add("circ", d[0], d[1], { dur:2400, w:T.w(q.r) });
    add("line", "What if they’re in a line?", "Put the three points in a straight line. Now the bisectors are parallel, so they never cross: no circle goes through three points in a straight line.", { dur:1800, w:[SENT("3 points in a straight line: the bisectors are parallel, so there is no circle")] });
    add("live", "Your turn: move the points", "Drag A, B and C. When is the centre inside the triangle? Outside it? On one of its sides?", { dur:900, side:sideThree });
  }

  /* ---------------- find a length or an angle ---------------- */
  function stepsUse(add, R, set){
    const m = R.chain.length;
    add("given", "What we know", `What do we know, and what do we want? ${R.find.length > 1 || R.ans ? "Look for what isn’t on the figure yet." : R.fam === "arch" ? "Is there enough on the figure to find it?" : "The pink letter is what we want."}`, { dur:900, w:[SENT(R.words)] });
    R.chain.forEach((c, i) => {
      const asks = c.opts && !c.noAsk && set.why;
      if(asks) add("r" + i, c.draw ? "What should we draw in?" : `Which reason? (${i + 1} of ${m})`, c.draw ? "What can we add to the figure to make a triangle we can use? Choose." : `Next, find ${c.name}. Which fact gives it? Choose a reason.`,
        { dur:700, ask:{ q:c.draw ? "Draw in" : `Which fact gives ${NAMEH(c.name)}?`, opts:c.opts, ok:c.ok } });
      const last = i === m - 1;
      add("s" + i, c.title, c.tip, { dur:1400, from:asks ? "r" + i : null, say:c.r ? rsnTop(c.r) : c.sayT ? { t:c.sayT } : null, w:c.lines.map((h, j) => typeof h === "string" && last && j === c.lines.length - 1 && !R.ans ? ANSL(h) : h) });
    });
    if(R.ans) add("ans", "Two answers", `The chords are ${R.ans} apart.`, { dur:800, say:{ big:R.ans }, w:[ANSL(R.ans)] });
  }
  const rsnTop = r => ({ t:RS[r].full });

  /* the tips that depend on what the class chose */
  function tipOf(s){
    const f = s.from && IDX[s.from] != null ? ST[IDX[s.from]] : null, v = f ? S.votes[s.from] : null;
    if(v == null) return s.tip;
    if(v === f.ask.ok) return s.tip + " We chose that: right!";
    const o = f.ask.opts.find(x => x[0] === v);
    return s.tip + (o ? ` We chose “${o[1]}”: not this time.` : "");
  }

  /* =====================================================================
     THE BOARD
     A frame is a list of keyed sprites. A scene is a pure function of (step, progress): its pose (where the line,
     the chord, the points are) glides from the step before, so everything on the circle stays on the circle while it
     moves; new sprites fade in, old ones fade out, and Back plays every move in reverse.
     Colours by role: radius blue, chord purple, distance from the centre teal, arc orange, tangent brown; the unknown
     pink, the answer green.
     ===================================================================== */
  const G = { W:800, H:500, u:16, lv:null, e:1, card:false };
  const COL = { ink:"#0f172a", muted:"#64748b", soft:"#94a3b8", faint:"#cbd5e1", line:"#334155",
    ans:"#15803d", ansF:"rgba(34,197,94,.16)", unk:"#db2777", unkF:"rgba(219,39,119,.20)", red:"#dc2626",
    rad:"#2563eb", radF:"rgba(37,99,235,.13)", ch:"#7c3aed", chF:"rgba(124,58,237,.14)", dst:"#0d9488", dstD:"#0f766e", dstF:"rgba(13,148,136,.13)",
    arc:"#ea580c", arcF:"rgba(234,88,12,.13)", tan:"#a16207", water:"#0284c7", waterF:"rgba(14,165,233,.22)", hi:"#fef08a" };
  const RCOL = { rad:COL.rad, ch:COL.ch, dst:COL.dst, tan:COL.tan, ink:COL.ink, water:COL.water };
  /* text on the board: ^{…} index, [b] blue, [o] orange, [p] purple, [e] pink, [g] green, [m] muted, [k] ink, [t] teal, [r] red */
  const CC = { b:COL.rad, o:COL.arc, p:COL.ch, e:COL.unk, g:COL.ans, m:COL.muted, k:COL.ink, t:COL.dstD, r:COL.red };
  function layoutBoard(){
    const w = $("boardWrap"), W = Math.max(300, w.clientWidth), H = Math.max(240, w.clientHeight);
    const fz = { s:1, m:1.1, l:1.22 }[$("app").dataset.fsz || "s"] || 1;
    G.W = W; G.H = H; G.u = clamp(Math.min(W / 46, H / 22), 11, 25) * fz;
    G.wide = false; G.u = clamp(Math.min(W / 39, H / 18.5), 12.5, 27);
    G.cw = clamp(W * .3, 214, 330);
    $("board").setAttribute("viewBox", `0 0 ${W} ${H}`);
  }
  const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const CODE = /^\[[bopegmktr]\]/;
  function tsp(src){
    let out = "", i = 0, col = null, up = false, buf = "";
    const emit = (txt, sup) => {
      if(!txt) return;
      const a = col ? ` fill="${CC[col]}"` : "";
      if(sup){ out += `<tspan dy="-.48em" font-size=".66em"${a}>${esc(txt)}</tspan>`; up = true; }
      else { out += `<tspan${up ? ` dy=".317em"` : ""}${a}>${esc(txt)}</tspan>`; up = false; }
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
  function mkF(s, ox, oy, rc){ return { s, ox, oy, rc, P:p => [ox + p[0] * s, oy - p[1] * s], M:q => [(q[0] - ox) / s, (oy - q[1]) / s] }; }
  function fitTo(pts, box){
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
    const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
    const bw = Math.max(1e-6, x1 - x0), bh = Math.max(1e-6, y1 - y0), s = Math.min(box.w / bw, box.h / bh);
    return mkF(s, box.x + (box.w - bw * s) / 2 - x0 * s, box.y + (box.h - bh * s) / 2 + y1 * s);
  }
  function boxFor(o){
    const u = G.u, L = u * (o.l == null ? 2.4 : o.l), Rr = u * (o.r == null ? 2.4 : o.r) + (o.right || 0), T = u * (o.t == null ? 1.7 : o.t) + (o.top || 0), B = u * (o.b == null ? 1.8 : o.b) + (o.bot || 0);
    return { x:L, y:T, w:Math.max(60, G.W - L - Rr), h:Math.max(60, G.H - T - B) };
  }
  /* the part of the model a step shows */
  const boxC = (r, c) => { c = c || O0; return [[c[0] - r, c[1] - r], [c[0] + r, c[1] + r]]; };
  function worldOf(k){
    const q = S.q, R = S.R, id = ST[k] ? ST[k].id : "";
    if(q.kind === "use"){
      const P = R.fig.pts;
      if(q.fam === "arch" && !atS(k, "s0")) return [[-q.h * 1.3, q.d - (q.r - q.d) * .35], [q.h * 1.3, q.r + (q.r - q.d) * .28]];
      /* the depth of the water is measured outside the pipe: room for its number */
      if(q.fam === "pipe") return boxC(R.fig.r * 1.08).concat([[R.fig.r * 1.5, 0]]);
      if(q.fam === "par") return boxC(R.fig.r).concat([[R.fig.r * 1.42, 0]]);
      return boxC(R.fig.r).concat(Object.keys(P).map(n => P[n]));
    }
    if(q.tab === 1) return id === "live" ? boxC(1.22) : q.kind === "name" ? boxC(1.08) : boxC(1).concat([mul2(dirV(q.psi), 1.24)]);
    if(q.tab === 4) return id === "live" ? boxC(1.16) : boxC(1).concat([add2(onC(q.ta), mul2(dirV(q.ta - 90), .95))]);
    if(q.tab === 5 && G.card && q.kind === "plate") return [[-1, .1], [1, 1]];
    if(q.tab === 5) return id === "live" ? boxC(1.12) : boxC(1.02);
    return boxC(1);
  }
  function camAt(k){
    const res = resFor(k), F = fitTo(worldOf(k), boxFor(res));
    F.rc = { x0:4, x1:G.W - 4 - (G.wide ? res.right || 0 : 0), y0:(res.top || 0) + 4, y1:G.H - 4 - (res.bot || 0) };
    G.rc = F.rc;
    return F;
  }
  /* the camera glides from the step before */
  function cam(k){
    const B = camAt(k), e = G.e; if(e >= 1 || k === 0) return B;
    const A = camAt(k - 1), m = (a, b) => lerp(a, b, e);
    return mkF(m(A.s, B.s), m(A.ox, B.ox), m(A.oy, B.oy), { x0:m(A.rc.x0, B.rc.x0), x1:m(A.rc.x1, B.rc.x1), y0:m(A.rc.y0, B.rc.y0), y1:m(A.rc.y1, B.rc.y1) });
  }

  /* ---------------- sprite makers (screen points, unless they take F) ---------------- */
  const pgS = (k, pts, o) => Object.assign({ t:"pg", k, pts:pts.map(p => p.slice()), fill:"none", c:"none", sw:2, o:1, z:0 }, o || {});
  const lnS = (k, p, q, c, o) => Object.assign({ t:"ln", k, x1:p[0], y1:p[1], x2:q[0], y2:q[1], c:c || COL.ink, sw:2.6, o:1, z:1 }, o || {});
  const txS = (key, x, y, h, o) => Object.assign({ t:"tx", k:key, x, y, h, fs:G.u, a:"middle", cls:"mt", c:COL.ink, o:1, z:3, halo:true }, o || {});
  const hdlS = (k, p, c) => ({ t:"hdl", k, x:p[0], y:p[1], r:G.u * .6, c:c || COL.arc, o:1, z:4 });
  const dotS = (k, p, c, r) => ({ t:"dot", k, x:p[0], y:p[1], r:r || G.u * .27, c:c || COL.ink, o:1, z:2 });
  const cirS = (k, F, C, r, c, o) => { const p = F.P(C); return Object.assign({ t:"cir", k, x:p[0], y:p[1], r:r * F.s, c, fill:"none", sw:2.6, o:1, z:1 }, o || {}); };
  /* an arc of a circle centre O, from a0 anticlockwise to a1 (degrees, model); fillA fills the sector, a "sgm" fills the segment */
  const arcC = (k, F, r, a0, a1, c, o) => { const p = F.P(O0); return Object.assign({ t:"arc", k, x:p[0], y:p[1], r:r * F.s, a1:-a0 * D2R, a2:-a1 * D2R, c, sw:2.6, o:1, z:1 }, o || {}); };
  const sgmC = (k, F, r, a0, a1, fill, o) => { const p = F.P(O0); return Object.assign({ t:"sgm", k, x:p[0], y:p[1], r:r * F.s, a1:-a0 * D2R, a2:-a1 * D2R, fill, o:1, z:0 }, o || {}); };
  function raSp(key, C, A, B, o){
    o = o || {};
    const u1 = norm(sub2(A, C)), v1 = norm(sub2(B, C)), s = Math.min(G.u * .78, .3 * Math.min(dist(A, C), dist(B, C)));
    return { t:"ra", k:key, x:C[0], y:C[1], ux:u1[0], uy:u1[1], vx:v1[0], vy:v1[1], s, o:o.o == null ? 1 : o.o, z:1, c:o.c || COL.line, sw:o.sw || 1.9 };
  }
  /* a line (it goes on for ever): drawn to the edge of the picture, with arrowheads. p and v are in the model */
  function lineS(key, F, p, v, c, o){
    o = o || {};
    const P0 = F.P(p), d = norm([v[0], -v[1]]), r = F.rc, lim = (o.lim || 1.62) * F.s * (o.unit || 1);
    let t0 = -lim, t1 = lim;
    [[0, r.x0, r.x1], [1, r.y0, r.y1]].forEach(([i, lo, hi]) => { if(Math.abs(d[i]) < 1e-9) return; let a = (lo - P0[i]) / d[i], b = (hi - P0[i]) / d[i]; if(a > b) [a, b] = [b, a]; t0 = Math.max(t0, a); t1 = Math.min(t1, b); });
    if(t1 < t0) t0 = t1 = 0;
    const a = add2(P0, mul2(d, t0)), b = add2(P0, mul2(d, t1));
    return Object.assign({ t:"lin", k:key, x1:a[0], y1:a[1], x2:b[0], y2:b[1], c, sw:2.6, o:1, z:1 }, o.st || {});
  }
  /* the normal to a side, pointing away from a point */
  function outN(p1, p2, cen){
    const d = norm(sub2(p2, p1)); let n = [-d[1], d[0]];
    if(dot2(n, sub2(mid(p1, p2), cen)) < 0) n = [-n[0], -n[1]];
    return n;
  }
  /* a label beside an interval, on the side away from cen; it may slide along, or further out */
  function sLab(key, p1, p2, cen, h, o){
    o = o || {};
    const u = G.u, fs = o.fs || u, n = outN(p1, p2, cen), w = txW(h, fs, o.cls || "mt"), at = (t, f) => {
      const q = lerp2(p1, p2, t), off = (Math.abs(n[0]) * w / 2 + Math.abs(n[1]) * fs * .42) + u * (o.off == null ? .42 : o.off) + (f || 0) * fs;
      return { x:q[0] + n[0] * off, y:q[1] + n[1] * off + fs * .34 };
    };
    const back = t => { const q = lerp2(p1, p2, t), off = (Math.abs(n[0]) * w / 2 + Math.abs(n[1]) * fs * .42) + u * .42; return { x:q[0] - n[0] * off, y:q[1] - n[1] * off + fs * .34 }; };
    /* just outside the circle, opposite the chord's middle, or turned a little round the rim */
    const past = a => { const K = o.whole, m = a ? rotP(n, a) : n, off = K.r + Math.abs(m[0]) * w / 2 + Math.abs(m[1]) * fs * .5 + u * .4; return { x:K.O[0] + m[0] * off, y:K.O[1] + m[1] * off + fs * .34 }; };
    const c = o.whole === true ? [at(.74, 0), at(.26, 0), at(.5, .95), back(.74), back(.26), at(.5, 1.9)] : o.whole ? [at(.5, .95), past(), past(20), past(-20), at(.5, 1.9), at(.26, 0), at(.74, 0), back(.3), back(.7)] : [at(.36, 0), at(.64, 0), at(.5, .8), at(.24, 0), at(.76, 0), back(.5), back(.36), back(.64)];
    return Object.assign(txS(key, 0, 0, h, { fs, c:o.c || COL.ink, pri:o.pri || 3, cls:o.cls || "mt", alts:c, bo:o.bo || 0 }), at(.5, 0));
  }
  function arcSp(sp, key, V, P, Q, o){
    o = o || {};
    const u = G.u, r = o.r || u * 1.5, c = o.c || COL.ink, op = o.o == null ? 1 : o.o;
    const a1 = Math.atan2(P[1] - V[1], P[0] - V[0]);
    let d = Math.atan2(Q[1] - V[1], Q[0] - V[0]) - a1;
    while(d > Math.PI) d -= 2 * Math.PI; while(d < -Math.PI) d += 2 * Math.PI;
    if(d < 0){ sp.push({ t:"arc", k:key, x:V[0], y:V[1], r, a1:a1 + d, a2:a1, c, o:op, z:1, fillA:o.fill, sw:o.sw }); }
    else sp.push({ t:"arc", k:key, x:V[0], y:V[1], r, a1, a2:a1 + d, c, o:op, z:1, fillA:o.fill, sw:o.sw });
    if(o.lab){
      const fs = o.fs || u * .92, w = txW(o.lab, fs, "mt"), bi = a1 + d / 2, near = Math.min(dist(V, P), dist(V, Q));
      const dd = Math.max(r + Math.abs(Math.cos(bi)) * w / 2 + Math.abs(Math.sin(bi)) * fs * .42 + fs * .42, (w / 2 + fs * .45) / Math.max(.05, Math.sin(Math.min(Math.PI / 2, Math.abs(d) / 2))));
      const d1 = norm(sub2(P, V)), d2 = norm(sub2(Q, V)), dt = dot2(d1, d2);
      const outside = (da, db) => { const n = norm([-(db[0] - dt * da[0]), -(db[1] - dt * da[1])]), along = r + w / 2 + fs * .35; return { x:V[0] + da[0] * along + n[0] * fs * .8, y:V[1] + da[1] * along + n[1] * fs * .8 + fs * .34 }; };
      const behind = { x:V[0] - Math.cos(bi) * (w / 2 + fs * .7), y:V[1] - Math.sin(bi) * fs * .9 + fs * .34 };
      const ins = f => ({ x:V[0] + Math.cos(bi) * dd * f, y:V[1] + Math.sin(bi) * dd * f + fs * .34 });
      const inside = dd <= Math.min(near * .8, o.deep || Infinity) ? ins(1) : null;
      /* a wide angle has room on both sides of its middle: its label stays inside it, so it can't be read as the angle next door */
      const lim = Math.min(near * .8, o.deep || Infinity), wide = Math.abs(d) > .9, turned = (f, g) => ({ x:V[0] + Math.cos(bi + g * d) * dd * f, y:V[1] + Math.sin(bi + g * d) * dd * f + fs * .34 });
      const more = inside && wide ? [turned(1.06, .16), turned(1.06, -.16), dd * 1.7 <= lim ? ins(1.7) : null, turned(1.25, .22), turned(1.25, -.22)] : [];
      const cands = [inside, inside && dd * 1.35 <= lim ? ins(1.35) : null, ...more, outside(d2, d1), outside(d1, d2), behind].filter(Boolean);
      if(wide && inside) cands.slice(-3).forEach(q => { q.pen = 90; });
      sp.push(Object.assign(txS(key + "L", 0, 0, o.lab, { fs, c:o.lc || c, o:op, pri:4, hs:o.short || null, alts:cands.slice(1), cnt:!!o.cnt, bo:o.bo || 0 }), cands[0]));
    }
  }
  /* a measuring line between two points, moved sideways by off (screen vector), its number in the middle */
  function dimSp(key, p1, p2, off, h, c, o){
    o = o || {};
    const d = norm(sub2(p2, p1));
    return { t:"dim", k:key, x1:p1[0] + off[0], y1:p1[1] + off[1], x2:p2[0] + off[0], y2:p2[1] + off[1], nx:-d[1], ny:d[0], beside:!!o.beside, h, c:c || COL.ink, fs:o.fs || G.u * .95, o:o.o == null ? 1 : o.o, z:2 };
  }
  /* little arrowheads on an interval, marking it parallel to another */
  function chevS(sp, key, P, dir, c){
    const u = G.u * .42, d = norm(dir), nn = [-d[1], d[0]];
    sp.push(lnS(key + "a", add2(P, add2(mul2(d, -u), mul2(nn, u * .8))), P, c, { sw:2.2, z:2 }), lnS(key + "b", add2(P, add2(mul2(d, -u), mul2(nn, -u * .8))), P, c, { sw:2.2, z:2 }));
  }
  /* n small ticks across the middle of an interval */
  function tickS(sp, key, p1, p2, n, col, o){
    const m = mid(p1, p2), d = norm(sub2(p2, p1)), nn = [-d[1], d[0]], L = G.u * .4, gap = G.u * .32;
    for(let j = 0; j < n; j++){ const c = add2(m, mul2(d, (j - (n - 1) / 2) * gap)); sp.push(lnS(key + j, add2(c, mul2(nn, -L)), add2(c, mul2(nn, L)), col, { sw:2.3, z:2, o:o && o.o != null ? o.o : 1 })); }
  }
  /* a point: its dot and its letter. d = the direction (model) the letter goes in; it may turn away if something is there */
  function ptL(sp, key, F, p, h, d, o){
    o = o || {};
    const P = F.P(p), v = norm([d[0], -d[1]]), fs = (o.fs || 1.04) * G.u, off = fs * (o.far || .95), op = o.o == null ? 1 : o.o;
    if(o.dot !== false) sp.push(Object.assign(dotS("d" + key, P, o.c || COL.ink, o.r), { o:op }));
    if(!h) return;
    const at = (a, f) => { const e = rotP(v, a); return { x:P[0] + e[0] * off * f, y:P[1] + e[1] * off * f + fs * .36 }; };
    sp.push(Object.assign(txS("n" + key, 0, 0, h, { fs, c:o.lc || o.c || COL.ink, pri:o.pri || 5, o:op, alts:[at(38, 1.05), at(-38, 1.05), at(75, 1.1), at(-75, 1.1), at(0, 1.6), at(115, 1.1), at(-115, 1.1), at(180, 1.1)] }), at(0, 1)));
  }
  /* the name of a part, written on the picture */
  function wordS(key, P, h, c, o){
    o = o || {}; const fs = G.u * (o.fs || .98);
    return txS(key, P[0], P[1] + fs * .34, h, Object.assign({ fs, c, cls:"ui", pri:6, alts:(o.at || []).map(q => ({ x:q[0], y:q[1] + fs * .34 })) }, o.st || {}));
  }
  /* how far from a line (screen normal n) a word must sit to clear it */
  const clearN = (n, h, fs) => Math.abs(n[0]) * txW(h, fs, "ui") / 2 + Math.abs(n[1]) * fs * .5 + G.u * .5;
  /* the direction with the most room round a point: dirs = the directions already used (screen), out = the one to lean towards */
  function roomDir(dirs, out){
    const A = dirs.map(d => Math.atan2(d[1], d[0])); let best = null, bs = -1e9;
    for(let i = 0; i < 48; i++){
      const a = i / 48 * 2 * Math.PI; let m = Math.PI;
      A.forEach(b => { let d = Math.abs(a - b) % (2 * Math.PI); if(d > Math.PI) d = 2 * Math.PI - d; m = Math.min(m, d); });
      const s = Math.min(1.1, m) + (out ? .22 * (Math.cos(a) * out[0] + Math.sin(a) * out[1]) : 0);
      if(s > bs + 1e-9){ bs = s; best = [Math.cos(a), Math.sin(a)]; }
    }
    return best;
  }

  /* =====================================================================
     THE SCENES
     ===================================================================== */
  /* the pose of a step, gliding from the step before while it plays */
  function mixV(a, b, e){ return typeof a === "number" ? lerp(a, b, e) : Array.isArray(a) ? a.map((x, i) => mixV(x, b[i], e)) : b; }
  function poseNow(f, k){
    const B = f(k); if(G.e >= 1 || k === 0) return B;
    const A = f(k - 1), out = {};
    Object.keys(B).forEach(p => { out[p] = A[p] == null ? B[p] : mixV(A[p], B[p], G.e); });
    return out;
  }
  const isLive = k => isS(k, "live");
  function needLive(){
    if(S.live && S.live.tab === S.q.tab) return S.live;
    const q = S.q;
    S.live = q.tab === 1 ? { tab:1, psi:q.kind === "tour" ? q.psi : 72, d:.5 }
      : q.tab === 2 ? (() => { const w = acosD(q.d), b = -90 + q.rot; return { tab:2, a:b - w, b:b + w }; })()
      : q.tab === 3 ? { tab:3, t1:q.t1, v1:q.v, t2:q.t2, v2:q.v, lock:true }
      : q.tab === 4 ? { tab:4, ta:q.ta, th:q.th }
      : { tab:5, P:S.R.P.map(p => p.slice()) };
    return S.live;
  }
  const TEAL = COL.dst;

  /* ---------------- tab 1: a line and a circle ---------------- */
  function pose1(k){
    const q = S.q;
    if(isLive(k)){ const L = needLive(); return { d:L.d, psi:L.psi }; }
    if(q.kind === "name") return { d:1.3, psi:72 };
    return { psi:q.psi, d:!atS(k, "touch") ? 1.2 : isS(k, "touch") ? 1 : isS(k, "diam") ? 0 : .5 };
  }
  /* the line, its foot M, and where it meets the circle */
  function lineGeo(p){
    const n = dirV(p.psi), t = [-n[1], n[0]], M = mul2(n, p.d), h = p.d < 1 ? Math.sqrt(1 - p.d * p.d) : 0, w = p.d < 1 ? acosD(p.d) : 0;
    return { n, t, M, h, w, A:add2(M, mul2(t, h)), B:add2(M, mul2(t, -h)), aA:p.psi + w, aB:p.psi - w };
  }
  function lineScene(sp, F, p){
    const u = G.u, L = lineGeo(p), nm = lineName(p.d, 1), c = nm === "tangent" ? COL.tan : COL.line, Os = F.P(O0), Ms = F.P(L.M);
    sp.push(lineS("ln", F, L.M, L.t, c, { st:{ sw:3 } }));
    if(nm === "secant" || nm === "diameter"){
      sp.push(lnS("ch", F.P(L.A), F.P(L.B), COL.ch, { sw:4 }));
      ptL(sp, "A", F, L.A, "A", add2(L.A, mul2(L.n, .9)), { c:COL.ch }); ptL(sp, "B", F, L.B, "B", add2(L.B, mul2(L.n, .9)), { c:COL.ch });
    }
    if(nm !== "diameter"){
      sp.push(lnS("om", Os, Ms, TEAL, { sw:3 }));
      sp.push(raSp("raM", Ms, Os, F.P(add2(L.M, L.t)), { c:TEAL }));
    }
    ptL(sp, "O", F, O0, "O", mul2(L.n, -1));
    sp.push(Object.assign(txS("nM", 0, 0, nm === "tangent" ? "T" : nm === "diameter" ? "" : "M", { fs:u * 1.04, c:nm === "tangent" ? COL.tan : COL.dstD, pri:6 }), (() => { const q = add2(Ms, mul2([L.n[0] + L.t[0] * .8, -(L.n[1] + L.t[1] * .8)], u * 1.15)); return { x:q[0], y:q[1] + u * .36 }; })()));
    sp.push(hdlS("hM", Ms, COL.arc));
    const sn = [L.n[0], -L.n[1]], wq = f => add2(F.P(add2(L.M, mul2(L.t, f * Math.max(L.h + .46, .8)))), mul2(sn, clearN(sn, nm, u * .98))), q = wq(-1);
    sp.push(wordS("wL", q, nm === "outside" ? "" : nm, nm === "secant" || nm === "diameter" ? COL.ch : c, { at:[wq(1), wq(-.45), wq(.45)] }));
    G.lv = { F };
  }
  function sc1(k){
    const q = S.q, sp = [], F = cam(k), u = G.u, is = id => isS(k, id), at = id => atS(k, id), p = poseNow(pose1, k), Os = F.P(O0);
    if(q.kind === "name" && !isLive(k)) return scName(k, F);
    if(is("circle") && G.e < 1) sp.push(arcC("cs", F, 1, p.psi - 130, p.psi - 130 + 359.9 * G.e, COL.line, { sw:3, fi:[0, .06] }));
    else sp.push(cirS("c", F, O0, 1, COL.line, { sw:3, fo:[0, .05] }));
    if(isLive(k)){ lineScene(sp, F, p); return sp; }
    const L = lineGeo(p), dn = [L.n[0], -L.n[1]], A = F.P(L.A), B = F.P(L.B);
    if(is("circle") || (k === 0)){
      const a = p.psi - 130 + (is("circle") ? 360 * G.e : 0), R1 = F.P(onC(a));
      if(k){ sp.push(lnS("or", Os, R1, COL.rad, { sw:3.4, fi:[0, .1] })); sp.push(Object.assign(dotS("dr", R1, COL.rad), { fi:[0, .1] })); sp.push(Object.assign(sLab("wr", Os, R1, add2(Os, [0, 60]), "radius", { cls:"ui", c:COL.rad, pri:6, fs:u * .98 }), { cnt:true })); }
    }
    ptL(sp, "O", F, O0, "O", at("sect") ? mul2(L.n, -1) : add2(mul2(L.n, -1), mul2(L.t, .6)));
    const lo = is("p1") || is("touch") || is("cut") ? 1 : is("chord") || is("diam") ? .28 : 0;
    if(lo) sp.push(lineS("ln", F, L.M, L.t, is("touch") ? COL.tan : COL.line, { st:{ sw:3, o:lo } }));
    const wEnd = (f, h) => add2(F.P(add2(L.M, mul2(L.t, -f))), mul2(dn, clearN(dn, h, u * .98)));
    if(is("touch")){ ptL(sp, "T", F, L.M, "T", L.n, { c:COL.tan, pri:7 }); sp.push(wordS("wt", wEnd(.95, "tangent"), "tangent", COL.tan)); }
    if(at("cut")){
      const dA = add2(L.A, mul2(L.n, .9)), dB = add2(L.B, mul2(L.n, .9));
      ptL(sp, "A", F, L.A, "A", dA); ptL(sp, "B", F, L.B, "B", dB);
      if(is("cut")) sp.push(wordS("wt", wEnd(L.h + .42, "secant"), "secant", COL.line));
    }
    if(at("chord") && !at("angC")) sp.push(lnS("ch", A, B, COL.ch, { sw:4, o:is("sect") ? .3 : 1 }));
    if(is("chord")) sp.push(sLab("wc", lerp2(A, B, .55), B, F.P(mul2(L.n, 5)), "chord", { cls:"ui", c:COL.ch, pri:6, fs:u * .98 }));
    if(is("diam")){ sp.push(sLab("wc", lerp2(A, B, .5), B, F.P(mul2(L.n, -5)), "diameter", { cls:"ui", c:COL.ch, pri:6, fs:u * .98 })); tickS(sp, "t1", A, Os, 1, COL.rad); tickS(sp, "t2", Os, B, 1, COL.rad); }
    if(is("arcs")){
      sp.push(arcC("ma", F, 1, L.aA, L.aB + 360, "#0369a1", { sw:6 })); sp.push(arcC("mi", F, 1, L.aB, L.aA, COL.arc, { sw:6 }));
      sp.push(wordS("wmi", add2(F.P(L.n), mul2(dn, u * 1.1)), "minor arc AB", COL.arc));
      sp.push(wordS("wma", F.P(mul2(L.n, -.6)), "major arc AB", "#0369a1"));
    }
    if(is("segs")){
      sp.push(sgmC("s1", F, 1, L.aB, L.aA, "rgba(124,58,237,.22)")); sp.push(sgmC("s2", F, 1, L.aA, L.aB + 360, "rgba(14,165,233,.14)"));
      sp.push(wordS("ws1", F.P(mul2(L.n, (1 + p.d) / 2)), "minor segment", "#5b21b6")); sp.push(wordS("ws2", F.P(mul2(L.n, -.5)), "major segment", "#0369a1"));
    }
    if(at("sect")){
      const ro = is("angP") ? .3 : 1;
      if(is("sect")){ sp.push(arcC("sc", F, 1, L.aB, L.aA, "none", { fillA:"rgba(234,88,12,.20)", z:0 })); sp.push(wordS("ws", F.P(mul2(L.n, .74)), "sector", "#9a3412")); }
      sp.push(lnS("oa", Os, A, COL.rad, { sw:3.2, o:ro })); sp.push(lnS("ob", Os, B, COL.rad, { sw:3.2, o:ro }));
    }
    if(at("angC")){
      sp.push(arcC("mi", F, 1, L.aB, L.aA, COL.arc, { sw:6.5 }));
      sp.push(wordS("wmi", add2(F.P(L.n), mul2(dn, u * 1.1)), "arc AB", COL.arc));
      arcSp(sp, "aO", Os, A, B, { r:u * 1.4, c:COL.rad, fill:COL.radF, lab:is("angC") ? "∠AOB" : null, lc:COL.rad, o:is("angP") ? .3 : 1, sw:3 });
    }
    if(at("angP")){
      const Pm = onC(p.psi + 205), P = F.P(Pm);
      sp.push(lnS("pa", P, A, COL.ch, { sw:3.2 })); sp.push(lnS("pb", P, B, COL.ch, { sw:3.2 }));
      ptL(sp, "P", F, Pm, "P", Pm);
      arcSp(sp, "aP", P, A, B, { r:u * 1.8, c:COL.ch, fill:COL.chF, lab:"∠APB", lc:COL.ch, sw:3 });
    }
    return sp;
  }
  /* one part of the circle, pink while it is asked for, green once it is named */
  function scName(k, F){
    const q = S.q, id = ST[k].id, i = k === 0 ? 0 : +id.slice(1), x = q.parts[i], ans = id[0] === "a", sp = [], u = G.u;
    sp.push(cirS("c", F, O0, 1, COL.line, { sw:3 }));
    if(!x){ ptL(sp, "O", F, O0, "O", [0, -1]); return sp; }
    const c = ans ? COL.ans : COL.unk, f = ans ? "rgba(34,197,94,.26)" : COL.unkF, r = x.rot, Os = F.P(O0), K = n => n + i;
    const n = dirV(r + 90), t = [-n[1], n[0]], aA = r + 145, aB = r + 35, A = onC(aA), B = onC(aB), As = F.P(A), Bs = F.P(B), M = mid(A, B), on = m => F.P(m);
    const pt = (nm, m, d) => ptL(sp, K(nm), F, m, nm, d || m);
    let w = null, w2 = [], od = mul2(n, -1);
    if(x.p === "radius"){ const e = onC(r + 60); sp.push(lnS(K("p"), Os, on(e), c, { sw:5 })); sp.push(dotS(K("dp"), on(e), COL.ink)); w = F.P(mul2(n, -.5)); od = mul2(e, -1); }
    if(x.p === "diameter"){ const e = onC(r + 12), g = mul2(e, -1); sp.push(lnS(K("p"), on(e), on(g), c, { sw:5 })); sp.push(dotS(K("dp"), on(e), COL.ink), dotS(K("dq"), on(g), COL.ink)); w = F.P(mul2(n, .5)); od = [n[0] * -1, n[1] * -1]; }
    if(x.p === "chord"){ sp.push(lnS(K("p"), As, Bs, c, { sw:5 })); sp.push(dotS(K("dp"), As, COL.ink), dotS(K("dq"), Bs, COL.ink)); w = F.P(mul2(n, .25)); }
    if(x.p === "tangent"){ sp.push(lineS(K("p"), F, n, t, c, { st:{ sw:4.6 }, lim:1.05 })); sp.push(dotS(K("dp"), F.P(n), COL.ink)); w = F.P(mul2(n, .6)); }
    if(x.p === "secant"){ sp.push(lineS(K("p"), F, M, t, c, { st:{ sw:4.6 }, lim:1.3 })); sp.push(dotS(K("dp"), As, COL.ink), dotS(K("dq"), Bs, COL.ink)); w = F.P(mul2(n, .25)); }
    if(x.p === "minArc" || x.p === "majArc"){
      const mn = x.p === "minArc"; sp.push(arcC(K("p"), F, 1, mn ? aB : aA, mn ? aA : aB + 360, c, { sw:7 })); sp.push(dotS(K("dp"), As, COL.ink), dotS(K("dq"), Bs, COL.ink)); w = F.P(mul2(n, mn ? .55 : -.5));
    }
    if(x.p === "sector"){ sp.push(arcC(K("p"), F, 1, aB, aA, c, { fillA:f, z:0, sw:4 })); sp.push(lnS(K("o"), Os, As, c, { sw:3.6 }), lnS(K("q"), Os, Bs, c, { sw:3.6 })); w = F.P(mul2(n, .66)); }
    if(x.p === "segment"){ w2 = [F.P(mul2(n, .25))]; sp.push(sgmC(K("p"), F, 1, aB, aA, f)); sp.push(arcC(K("q"), F, 1, aB, aA, c, { sw:4 }), lnS(K("o"), As, Bs, c, { sw:3.6 })); w = F.P(mul2(n, .79)); }
    if(x.p === "angC"){ sp.push(lnS(K("o"), Os, As, COL.line), lnS(K("q"), Os, Bs, COL.line)); sp.push(arcC(K("m"), F, 1, aB, aA, COL.arc, { sw:5, o:.55 })); arcSp(sp, K("p"), Os, As, Bs, { r:u * 1.9, c, fill:f, sw:4 }); pt("A", A); pt("B", B); w = F.P(mul2(n, -.55)); }
    if(x.p === "angP"){ const P = mul2(n, -1), Ps = F.P(P); sp.push(lnS(K("o"), Ps, As, COL.line), lnS(K("q"), Ps, Bs, COL.line)); sp.push(arcC(K("m"), F, 1, aB, aA, COL.arc, { sw:5, o:.55 })); arcSp(sp, K("p"), Ps, As, Bs, { r:u * 2.2, c, fill:f, sw:4 }); pt("A", A); pt("B", B); pt("P", P); w = F.P(mul2(n, .45)); }
    ptL(sp, "O", F, O0, "O", od);
    if(ans && w) sp.push(wordS(K("w"), w, PARTS[x.p].t, COL.ans, { fs:1.1, at:w2 }));
    return sp;
  }

  /* ---------------- tab 2: the perpendicular from the centre ---------------- */
  function pose2(k){
    if(isLive(k)){ const L = needLive(); return { a:L.a, b:L.b, f:0 }; }
    const q = S.q, w = acosD(q.d), b = -90 + q.rot;
    return { a:b - w, b:b + w, f:isS(k, "fold") ? 1 : 0 };
  }
  function sc2(k){
    const sp = [], F = cam(k), is = id => isS(k, id), at = id => atS(k, id), p = poseNow(pose2, k), live = isLive(k);
    const A = onC(p.a), B = onC(p.b), M = mid(A, B), thru = dist(M, O0) < 1e-3, t = norm(sub2(B, A)), n = thru ? [t[1], -t[0]] : norm(M), As = F.P(A), Bs = F.P(B), Ms = F.P(M), Os = F.P(O0);
    const an = hdg(n), f = p.f, mid2 = at("mid") && !live;
    /* the circle, or (while it is folded) the half that stays and the half that folds over */
    if(f > .0005){
      sp.push(arcC("c", F, 1, an, an + 180, COL.line, { sw:3, fi:[0, .04] }));
      sp.push(arcC("cg", F, 1, an - 180, an, COL.faint, { sw:2, dash:"4 6", fi:[0, .1] }));
      const cs = Math.cos(f * Math.PI), pts = [];
      for(let i = 0; i <= 40; i++){ const a = an + 180 + i / 40 * 180, m = onC(a), x = dot2(m, t), y = dot2(m, n); pts.push(F.P(add2(mul2(n, y), mul2(t, x * cs)))); }
      sp.push(pgS("flap", pts, { fill:cs < 0 ? "rgba(96,165,250,.30)" : "rgba(147,197,253,.24)", c:COL.line, sw:2.4, z:2, fi:[0, .04] }));
      const Am = add2(M, mul2(t, -dist(A, M) * cs));
      sp.push(lnS("ch2", Ms, Bs, COL.ch, { sw:3.6 }));
      sp.push(lnS("ch1", F.P(Am), Ms, COL.ch, { sw:3.6, z:2 }));
      sp.push(lineS("crease", F, O0, n, COL.dst, { st:{ sw:2, dash:"7 6", o:Math.min(1, f * 2), fi:[0, .2] }, lim:1.2 }));
      ptL(sp, "A", F, Am, "A", cs > 0 ? add2(A, mul2(n, .3)) : add2(B, mul2(n, -1.6)), { lc:COL.ink });
    } else {
      sp.push(cirS("c0", F, O0, 1, COL.line, { sw:3, fo:[0, .05], fi:[.95, 1] }));
      sp.push(lnS("ch1", As, Ms, COL.ch, { sw:3.6 })); sp.push(lnS("ch2", Ms, Bs, COL.ch, { sw:3.6 }));
      ptL(sp, "A", F, A, "A", add2(A, mul2(n, .3)), live ? { far:1.5 } : {});
    }
    ptL(sp, "B", F, B, "B", add2(B, mul2(n, .3)), live ? { far:1.5 } : {});
    if(at("radii") || live){
      const c1 = at("cong") || live ? COL.radF : COL.radF, c2 = at("cong") || live ? COL.radF : COL.dstF;
      if(!thru){ sp.push(pgS("t1", [Os, Ms, As], { fill:c1 })); sp.push(pgS("t2", [Os, Ms, Bs], { fill:c2 })); }
      sp.push(lnS("oa", Os, As, COL.rad, { sw:3 })); sp.push(lnS("ob", Os, Bs, COL.rad, { sw:3 }));
      tickS(sp, "ka", Os, As, 2, COL.rad); tickS(sp, "kb", Os, Bs, 2, COL.rad);
    }
    if(is("bis")){
      sp.push(lineS("pb", F, O0, n, COL.dst, { st:{ sw:3 }, lim:1.2 }));
      [[an + 118, 34], [an + 236, 44]].forEach(([c, w], i) => {
        const a = onC(c - w), b = onC(c + w), m = mid(a, b);
        sp.push(lnS("x" + i, F.P(a), F.P(b), COL.ch, { sw:2.6, o:.55 })); sp.push(lineS("xb" + i, F, O0, m, COL.dst, { st:{ sw:2.2, o:.6, dash:"8 6" }, lim:1.2 })); sp.push(raSp("xr" + i, F.P(m), F.P(b), F.P(add2(m, m)), { c:COL.dst, o:.6 }));
        tickS(sp, "xk" + i, F.P(a), F.P(m), 1, COL.ch, { o:.55 }); tickS(sp, "xl" + i, F.P(m), F.P(b), 1, COL.ch, { o:.55 });
      });
    }
    if(!thru) sp.push(lnS("om", Os, Ms, COL.dst, { sw:is("facts") || is("test") ? 4.6 : 3.4 }));
    if(!is("fold") || G.e < 1 || f === 0){
      const col = mid2 ? COL.ans : COL.dst;
      if(!thru && f < .02) sp.push(raSp("rb", Ms, Os, Bs, { c:col, sw:mid2 ? 2.8 : 1.9 }));
      if(!thru && f < .02 && (at("facts") || live)) sp.push(raSp("ra", Ms, Os, As, { c:col, sw:mid2 ? 2.8 : 1.9 }));
    }
    if(at("half") || live){ const c = mid2 ? COL.ink : COL.ans; tickS(sp, "m1", As, Ms, 1, c); tickS(sp, "m2", Ms, Bs, 1, c); }
    ptL(sp, "O", F, O0, "O", add2(mul2(n, -1), mul2(t, .75)));
    ptL(sp, "M", F, M, "M", thru ? add2(n, mul2(t, 1)) : add2(n, mul2(t, .95)), { c:COL.dstD });
    if(live){ sp.push(hdlS("hA", As, COL.arc), hdlS("hB", Bs, COL.arc)); G.lv = { F }; }
    return sp;
  }

  /* ---------------- tab 3: equal chords ---------------- */
  function pose3(k){
    if(isLive(k)){ const L = needLive(); return { t1:L.t1, v1:L.v1, t2:L.t2, v2:L.v2, sl:0, tu:1 }; }
    const q = S.q; return { t1:q.t1, v1:q.v, t2:q.t2, v2:q.v, sl:atS(k, "all") ? 360 : 0, tu:atS(k, "turn") ? 1 : 0 };
  }
  function sc3(k){
    const sp = [], F = cam(k), u = G.u, is = id => isS(k, id), at = id => atS(k, id), live = isLive(k), p = poseNow(pose3, k), sl = is("all") ? p.sl : 0;
    const A = onC(p.t1), B = onC(p.t1 + p.v1), C = onC(p.t2 + sl), D = onC(p.t2 + p.v2 + sl), M = mid(A, B), N = mid(C, D), P = m => F.P(m), Os = F.P(O0);
    const same = Math.abs(p.v1 - p.v2) < .05;
    sp.push(cirS("c", F, O0, 1, COL.line, { sw:3 }));
    const tri = at("radii") && !is("all") || live, faint = (at("perp") && !live) ? .45 : live ? .35 : 1;
    if(tri){
      sp.push(pgS("f1", [Os, P(A), P(B)], { fill:COL.radF, o:faint })); sp.push(pgS("f2", [Os, P(C), P(D)], { fill:COL.radF, o:faint }));
      [["oa", A], ["ob", B], ["oc", C], ["od", D]].forEach(([n, X]) => sp.push(lnS(n, Os, P(X), COL.rad, { sw:2.8, o:faint })));
    }
    if(is("turn")){
      const r = (p.t2 - p.t1) * p.tu, a = onC(p.t1 + r), b = onC(p.t1 + p.v1 + r);
      sp.push(pgS("cp", [Os, P(a), P(b)], { fill:"rgba(234,88,12,.24)", c:COL.arc, sw:3, z:2, fi:[0, .1] }));
      if(p.tu > .02) sp.push(arcC("tr", F, .36, p.t1 + p.v1 / 2, p.t1 + p.v1 / 2 + r, COL.arc, { sw:2, dash:"5 5", fi:[0, .1] }));
    }
    if(is("all")){
      const d = cosD(p.v2 / 2), n = Math.floor(sl / 18);
      for(let i = 0; i <= n && i < 20; i++){ const g = p.t2 + i * 18; sp.push(lnS("g" + i, P(onC(g)), P(onC(g + p.v2)), COL.ch, { sw:1.4, o:.28, z:0, fi:[0, .1] })); }
      if(sl > .5) sp.push(arcC("tr2", F, d, p.t2 + p.v2 / 2, p.t2 + p.v2 / 2 + Math.min(359.9, sl), COL.dst, { sw:3.4, fi:[0, .1] }));
    }
    sp.push(lnS("ab", P(A), P(B), COL.ch, { sw:3.8 })); sp.push(lnS("cd", P(C), P(D), COL.ch, { sw:3.8 }));
    const half = at("perp") || live;
    if(half){
      const g = (at("dist") && !live) || (live && same) ? COL.ans : COL.dst;
      const sm = m => dist(m, O0) < 1e-3;
      if(!sm(M)){ sp.push(lnS("om", Os, P(M), g, { sw:3.4 })); sp.push(raSp("r1", P(M), Os, P(B), { c:g })); }
      if(!sm(N)){ sp.push(lnS("on", Os, P(N), g, { sw:3.4 })); sp.push(raSp("r2", P(N), Os, P(D), { c:g })); }
      ptL(sp, "M", F, M, "M", sm(M) ? [0, 1] : M, { c:COL.dstD, r:u * .2 }); ptL(sp, "N", F, N, "N", sm(N) ? [0, 1] : N, { c:COL.dstD, r:u * .2 });
      if(at("dist") && !live && !is("all")){ tickS(sp, "e1", Os, P(M), 1, COL.ans); tickS(sp, "e2", Os, P(N), 1, COL.ans); }
      if(is("perp") || is("dist")) [[A, M], [M, B], [C, N], [N, D]].forEach(([x, y], i) => tickS(sp, "h" + i, P(x), P(y), 1, COL.ch));
    }
    if(!(is("perp") || is("dist"))){ if(!live || same){ tickS(sp, "k1", P(A), P(B), half ? 0 : 1, COL.ch); tickS(sp, "k2", P(C), P(D), half ? 0 : 1, COL.ch); } }
    if((is("ang") || is("conv"))){
      const lab = HIDE("v:ang", vs(p.v1) + "°");
      arcSp(sp, "a1", Os, P(A), P(B), { r:u * 1.3, c:COL.ans, fill:COL.ansF, lab:is("ang") ? lab : null, sw:3 }); arcSp(sp, "a2", Os, P(C), P(D), { r:u * 1.3, c:COL.ans, fill:COL.ansF, lab:is("ang") ? lab : null, sw:3 });
    }
    [["A", A], ["B", B], ["C", C], ["D", D]].forEach(([n, X]) => ptL(sp, n, F, X, n, X, live && n !== "A" ? { far:1.45 } : {}));
    const oD = roomDir([A, B, C, D].map(X => [X[0], -X[1]]), null); ptL(sp, "O", F, O0, "O", [oD[0], -oD[1]]);
    if(live){ sp.push(hdlS("hC", P(C), COL.arc), hdlS("hB", P(B), COL.arc)); if(!S.live.lock) sp.push(hdlS("hD", P(D), COL.arc)); G.lv = { F }; }
    return sp;
  }

  /* ---------------- tab 4: the tangent ---------------- */
  function pose4(k){
    const q = S.q;
    if(isLive(k)){ const L = needLive(); return { ta:L.ta, th:L.th }; }
    const t = q.th; return { ta:q.ta, th:isS(k, "sweep") ? 90 : isS(k, "past") ? 180 - t : atS(k, "ninety") ? 90 : t };
  }
  function sc4(k){
    const sp = [], F = cam(k), u = G.u, is = id => isS(k, id), at = id => atS(k, id), live = isLive(k), p = poseNow(pose4, k);
    const T = onC(p.ta), v = dirV(p.ta + 180 + p.th), Q = otherPt(T, v), M = mid(T, Q), Os = F.P(O0), Ts = F.P(T), Qs = F.P(Q), Ms = F.P(M), flat = Math.abs(p.th - 90) < .35;
    sp.push(cirS("c", F, O0, 1, COL.line, { sw:3 }));
    sp.push(lnS("ot", Os, Ts, COL.rad, { sw:3.4 }));
    if(is("pred") || (k === 0)) [28, 52, 72, 112, 132, 154].forEach((a, i) => sp.push(lineS("fan" + i, F, T, dirV(p.ta + 180 + a), COL.soft, { st:{ sw:1.8, o:.75 }, lim:1.2 })));
    const line = at("tilt") || live, c = flat ? COL.tan : COL.line;
    if(line){
      sp.push(lineS("ln", F, T, v, c, { st:{ sw:3.2 }, lim:1.75 }));
      if(!flat){
        sp.push(lnS("ts", Ts, Qs, COL.ch, { sw:3.8 }));
        ptL(sp, "S", F, Q, "S", add2(Q, mul2(sub2(Q, T), .5)), { c:COL.ch, o:Math.min(1, dist(T, Q) / .1) });
        if(!is("why")) arcSp(sp, "th", Ts, Os, F.P(add2(T, v)), { r:u * 1.6, c:COL.arc, fill:COL.arcF, lab:HIDE("v:th", Math.round(p.th) + "°"), lc:"#9a3412", sw:2.6, cnt:true });
      } else {
        sp.push(raSp("ra", Ts, Os, F.P(add2(T, v)), { c:at("res") || live ? COL.ans : COL.arc, sw:2.8 }));
        const e = F.P(add2(T, mul2(v, .62))), o = norm(sub2(Ts, Os)); if(!is("ninety")) sp.push(wordS("wt", add2(e, mul2(o, clearN(o, "tangent", u * .98))), "tangent", COL.tan));
      }
    }
    const showM = is("why") || (is("ninety") && G.e < 1 && !flat) || (live && !flat);
    if(showM){
      const oM = dist(M, O0) > .02; if(oM){ sp.push(lnS("om", Os, Ms, COL.dst, { sw:3.4 })); sp.push(raSp("rm", Ms, Os, Ts, { c:COL.dst })); }
      const dd = Math.min(1, dist(T, M) / .12); tickS(sp, "k1", Ts, Ms, 1, COL.ch, { o:dd }); tickS(sp, "k2", Ms, Qs, 1, COL.ch, { o:dd });
      ptL(sp, "M", F, M, "M", oM ? M : [0, 1], { c:COL.dstD, o:dd });
    }
    if(is("ninety")){
      const X = add2(T, mul2(v, .95)), Xs = F.P(X), d = dist(X, O0), Y = mul2(X, 1 / d), o = seg(G.e, .55, 1);
      sp.push(Object.assign(lnS("op", Os, Xs, COL.ink, { sw:2.8 }), { o })); sp.push(Object.assign(lnS("oy", Os, F.P(Y), COL.rad, { sw:3.4 }), { o }));
      ptL(sp, "P", F, X, "P", add2(X, mul2(dirV(p.ta), .4)), { o }); sp.push(Object.assign(dotS("dy", F.P(Y), COL.rad, u * .22), { o }));
    }
    ptL(sp, "T", F, T, "T", T, { c:COL.tan, pri:7, far:live ? 1.5 : .95 });
    ptL(sp, "O", F, O0, "O", mul2(dirV(p.ta), -1));
    if(live){ sp.push(hdlS("hL", F.P(add2(T, mul2(v, .8))), COL.arc), hdlS("hT", Ts, COL.rad)); G.lv = { F }; }
    return sp;
  }

  /* ---------------- tab 5: three points ---------------- */
  function pose5(k){
    const R = S.R; if(isLive(k)) return { P:needLive().P, x:O0 };
    const m = mid(R.P[0], R.P[1]);
    return { P:isS(k, "line") ? R.L : R.P, x:atS(k, "meet") ? O0 : lerp2(m, O0, .42) };
  }
  const tentSvg = (p, s) => { const f = v => v.toFixed(1); return `<path d="M${f(p[0] - s)} ${f(p[1] + s * .7)} L${f(p[0])} ${f(p[1] - s)} L${f(p[0] + s)} ${f(p[1] + s * .7)}Z" fill="#f59e0b" stroke="#92400e" stroke-width="1.8" stroke-linejoin="round"/><path d="M${f(p[0] - s * .32)} ${f(p[1] + s * .7)} L${f(p[0])} ${f(p[1] - s * .15)} L${f(p[0] + s * .32)} ${f(p[1] + s * .7)}Z" fill="#78350f"/>`; };
  const tankSvg = (p, s) => { const f = v => v.toFixed(1); return `<rect x="${f(p[0] - s)}" y="${f(p[1] - s * .8)}" width="${f(2 * s)}" height="${f(s * 1.7)}" rx="${f(s * .25)}" fill="#38bdf8" stroke="#075985" stroke-width="1.8"/><ellipse cx="${f(p[0])}" cy="${f(p[1] - s * .8)}" rx="${f(s)}" ry="${f(s * .36)}" fill="#e0f2fe" stroke="#075985" stroke-width="1.8"/>`; };
  function bisS(sp, key, F, a, b, c, o){
    const m = mid(a, b), d = norm(sub2(b, a)), n = [-d[1], d[0]];
    sp.push(lineS(key, F, m, n, c, { st:{ sw:3, o:o == null ? 1 : o }, lim:2.6 }));
    sp.push(raSp(key + "r", F.P(m), F.P(add2(m, n)), F.P(b), { c, o:o == null ? 1 : o }));
    tickS(sp, key + "s", F.P(a), F.P(m), key === "b1" ? 1 : 2, COL.ch, { o:o == null ? 1 : o }); tickS(sp, key + "t", F.P(m), F.P(b), key === "b1" ? 1 : 2, COL.ch, { o:o == null ? 1 : o });
  }
  function sc5(k){
    const q = S.q, sp = [], F = cam(k), u = G.u, is = id => isS(k, id), at = id => atS(k, id), live = isLive(k), p = poseNow(pose5, k), [A, B, C] = p.P, P = m => F.P(m);
    const X = live ? circum(A, B, C) : p.x, line = at("line");
    if(q.kind === "plate" && !line){
      const rim = []; for(let i = 0; i <= 28; i++) rim.push(onC(lerp(q.a0, q.a1, i / 28))); const edge = q.edge.map(([a, r]) => onC(a, r));
      const rimIn = []; for(let i = 0; i <= 28; i++) rimIn.push(onC(lerp(q.a0 + 1, q.a1 - 1, i / 28), .86));
      if(is("circ")) sp.push(cirS("pl", F, O0, 1, "none", { fill:"rgba(191,219,254,.35)", o:G.e, z:0 }), cirS("pl2", F, O0, .84, "#93c5fd", { sw:1.6, o:G.e, z:0 }));
      sp.push(pgS("sh", rim.concat(edge).map(P), { fill:"#dbeafe", c:"#60a5fa", sw:2.2, z:0 }));
      sp.push({ t:"raw", k:"shr", svg:`<path d="M${rimIn.map(m => P(m).map(v => v.toFixed(1)).join(" ")).join("L")}" fill="none" stroke="#93c5fd" stroke-width="1.8"/>`, o:1, z:0 });
    }
    const o1 = at("circ") && !line && !live ? .45 : live ? .6 : 1;
    if(at("two") || live) sp.push(lnS("ab", P(A), P(B), COL.ch, { sw:2.8, o:line ? 1 : .75 }));
    if(at("three") || live) sp.push(lnS("bc", P(B), P(C), COL.ch, { sw:2.8, o:line ? 1 : .75 }));
    if(live) sp.push(lnS("ca", P(C), P(A), COL.ch, { sw:2.8, o:.75 }));
    if(at("two") || live){ const i0 = sp.length; bisS(sp, "b1", F, A, B, COL.dst, o1); if(is("two")) sp.slice(i0).forEach(s => { s.fi = [0, .18]; }); }
    if(at("three") || live) bisS(sp, "b2", F, B, C, "#0369a1", o1);
    /* the centre being tried: it slides along the bisector of AB, and its circle always goes through A and B */
    if((is("two") || is("ask") || is("three")) && !live){
      let x = X; if(is("two") && G.e < 1){ const m = mid(A, B), aw = norm(m); x = lerp2(add2(m, mul2(aw, .4)), X, G.e); }
      const o = is("three") ? .35 : 1, i0 = sp.length;
      sp.push(cirS("tr", F, x, dist(x, A), COL.rad, { sw:2.4, dash:"8 6", o })); sp.push(lnS("xa", P(x), P(A), COL.rad, { sw:2.6, o }), lnS("xb", P(x), P(B), COL.rad, { sw:2.6, o }));
      tickS(sp, "ka", P(x), P(A), 1, COL.rad, { o }); tickS(sp, "kb", P(x), P(B), 1, COL.rad, { o });
      const xd = roomDir([A, B].map(Y => { const w = sub2(Y, x); return [w[0], -w[1]]; }), null); ptL(sp, "X", F, x, "?", [xd[0], -xd[1]], { c:COL.unk, o, fs:1.3, r:u * .34, pri:7 });
      sp.slice(i0).forEach(s => { s.fi = [.05, .25]; });
    }
    if((at("meet") && !line || live) && X && dist(X, O0) < 40){
      const mv = is("meet") && G.e < 1, o = mv ? seg(G.e, .7, 1) : 1;
      if(mv){ sp.push(cirS("tr", F, X, dist(X, A), COL.rad, { sw:2.4, dash:"8 6", o:1 - G.e * .9 })); }
      [["oa", A], ["ob", B], ["oc", C]].forEach(([n, Y], i) => { const oo = i === 2 ? o : 1; sp.push(lnS(n, P(X), P(Y), COL.rad, { sw:3, o:live ? .8 : oo })); tickS(sp, n + "k", P(X), P(Y), 1, COL.rad, { o:oo }); });
      if(is("circ")){ const a = hdg(A); if(G.e < 1) sp.push(arcC("cw", F, 1, a, a + 359.9 * G.e, COL.ans, { sw:3.6 })); else sp.push(cirS("cc", F, O0, 1, COL.ans, { sw:3.6 })); }
      if(live) sp.push(cirS("cc", F, X, dist(X, A), COL.ans, { sw:3.4 }));
      const od = roomDir([A, B, C].map(Y => { const w = sub2(Y, X); return [w[0], -w[1]]; }), null);
      if(q.kind === "place" && is("circ")) sp.push({ t:"raw", k:"tank", svg:tankSvg(P(X), u * .8), o:seg(G.e, .5, 1), z:2 });
      ptL(sp, "O", F, X, "O", [od[0], -od[1]], { c:COL.ink, dot:!(q.kind === "place" && is("circ")), far:q.kind === "place" && is("circ") ? 1.75 : .95, pri:6 });
    }
    const cen = cenOf(p.P);
    [["A", A], ["B", B], ["C", C]].forEach(([n, Y]) => {
      const show = q.kind !== "plate" || at("mark") || live; if(!show) return;
      let d = line ? [0, 1] : sub2(Y, live ? cen : O0);
      if(q.kind === "place" && !line && !live){ sp.push({ t:"raw", k:"tn" + n, svg:tentSvg(P(Y), u * .72), o:1, z:2 }); ptL(sp, n, F, Y, n, d, { dot:false, far:1.6 }); }
      else ptL(sp, n, F, Y, n, d, live ? { far:1.5 } : {});
    });
    if(live){ ["A", "B", "C"].forEach((n, i) => sp.push(hdlS("h" + n, P(p.P[i]), COL.arc))); G.lv = { F }; }
    return sp;
  }

  /* ---------------- a figure that asks for a length or an angle ---------------- */
  function scU(k){
    const R = S.R, q = S.q, u = G.u, sp = [], fig = R.fig, ch = R.chain, F = cam(k), r = fig.r, P = m => F.P(m), Os = F.P(O0);
    const found = ch.map((c, i) => atS(k, "s" + i)), on = x => x == null || atS(k, "s" + x);
    let cur = -1; ch.forEach((c, i) => { if(isS(k, "r" + i) || isS(k, "s" + i)) cur = i; });
    const ask = cur >= 0 && isS(k, "r" + cur), idx = {}; ch.forEach((c, i) => { idx[c.key] = i; });
    const uses = new Set(cur >= 0 ? ch[cur].uses || [] : []);
    /* the points (a chord may turn about O) */
    const pts = {}; Object.keys(fig.pts).forEach(n => { pts[n] = fig.pts[n]; });
    ch.forEach((c, i) => { if(c.turn && found[i]){ const a = 180 * (isS(k, "s" + i) ? G.e : 1); c.turn.forEach(n => { pts[n] = rotP(fig.pts[n], a); }); } });
    const Q = {}; Object.keys(pts).forEach(n => { Q[n] = P(pts[n]); });
    /* the picture behind it */
    if(fig.pic && fig.pic.k === "pipe"){
      const aA = hdg(pts.A), aB = hdg(pts.B);
      sp.push(sgmC("wa", F, r, aA > 90 ? aA - 360 : aA, aB, COL.waterF)); sp.push(cirS("pipe", F, O0, r * 1.045, "#94a3b8", { sw:r * .09 * F.s, o:.55, z:0 }));
    }
    const arch = fig.pic && fig.pic.k === "arch";
    if(arch){
      const f = v => v.toFixed(1), W = q.h * 1.22, top = r + (r - q.d) * .2, a = Q.A, b = Q.B, rr = r * F.s, c1 = P([-W, q.d]), c2 = P([-W, top]), c3 = P([W, top]), c4 = P([W, q.d]);
      sp.push({ t:"raw", k:"arch", svg:`<path d="M${f(c1[0])} ${f(c1[1])} L${f(c2[0])} ${f(c2[1])} L${f(c3[0])} ${f(c3[1])} L${f(c4[0])} ${f(c4[1])} L${f(b[0])} ${f(b[1])} A${f(rr)} ${f(rr)} 0 0 0 ${f(a[0])} ${f(a[1])}Z" fill="#e7e5e4" stroke="#a8a29e" stroke-width="1.6"/>`, o:1, z:0 });
      sp.push(arcC("arcA", F, r, hdg(pts.B), hdg(pts.A), COL.line, { sw:4 }));
      if(on(0)) sp.push(arcC("c", F, r, hdg(pts.A), hdg(pts.B) + 360, COL.soft, { sw:2.4, dash:"7 6" }));
    } else sp.push(cirS("c", F, O0, r, COL.line, { sw:3 }));
    (fig.fill || []).forEach(([a, b, c, at], i) => { if(on(at)) sp.push(pgS("fl" + i, [Q[a], Q[b], Q[c]], { fill:COL.radF })); });
    /* intervals */
    fig.segs.forEach(([a, b, o]) => {
      if(!on(o.at)) return;
      let x = Q[a], y = Q[b]; const c = RCOL[o.c] || COL.ink;
      if(o.ext){ const d = norm(sub2(pts[b], pts[a])); sp.push(lineS("sg" + a + b, F, mid(pts[a], pts[b]), d, c, { st:{ sw:3 }, lim:(dist(pts[a], pts[b]) / 2 + o.ext * r) })); return; }
      sp.push(lnS("sg" + a + b, x, y, c, { sw:o.c === "ch" || o.c === "water" ? 3.4 : 3 }));
    });
    if(R.fam === "poly" && found[0]) for(let i = 2; i < R.n; i++) sp.push(lnS("sp" + i, Os, P(onC(-90 - 180 / R.n + i * 360 / R.n, r)), COL.rad, { sw:1.8, o:.4 }));
    (fig.par || []).forEach(([a, b], i) => { const w = Q[b][0] >= Q[a][0] ? 1 : -1; chevS(sp, "pv" + i, lerp2(Q[a], Q[b], w > 0 ? .2 : .8), mul2(sub2(Q[b], Q[a]), G.e < 1 ? 1 : w), COL.ink); });
    fig.ra.forEach(([v, a, b, at], i) => { if(on(at)) sp.push(raSp("ra" + i, Q[v], Q[a], Q[b], { c:COL.line })); });
    fig.tick.forEach(([a, b, n, at]) => { if(on(at)) tickS(sp, "tk" + a + b, Q[a], Q[b], n, COL.ch); });
    /* letters */
    const dirs = {}; Object.keys(pts).forEach(n => { dirs[n] = []; });
    fig.segs.forEach(([a, b, o]) => { dirs[a].push(sub2(Q[b], Q[a])); dirs[b].push(sub2(Q[a], Q[b])); if(o.ext) dirs[a].push(sub2(Q[a], Q[b])), dirs[b].push(sub2(Q[b], Q[a]));
      Object.keys(pts).forEach(n => { if(n !== a && n !== b && Math.abs(dist(Q[a], Q[n]) + dist(Q[n], Q[b]) - dist(Q[a], Q[b])) < .5) dirs[n].push(sub2(Q[a], Q[n]), sub2(Q[b], Q[n])); }); });
    Object.keys(pts).forEach(n => {
      const at = fig.labAt && fig.labAt[n], show = fig.lab.includes(n) || (at != null && on(at)), isO = n === "O";
      if(!show) return;
      const onR = Math.abs(dist(pts[n], O0) - r) < 1e-6, out = isO ? null : norm(sub2(Q[n], Os));
      const d = roomDir(dirs[n].map(norm), onR ? mul2(out, 2.4) : out);
      ptL(sp, n, F, pts[n], n, [d[0], -d[1]], {});
    });
    if(!fig.lab.includes("O") && !(fig.labAt && fig.labAt.O != null && on(fig.labAt.O)) && !arch && !fig.pic) sp.push(dotS("dO", Os));
    /* angles */
    Object.keys(fig.ang).forEach(key => {
      const A = fig.ang[key], ci = idx[key], isF = ci != null && found[ci], isC = ci != null && ci === cur, V = Q[A.v], pa = Q[A.a], pb = Q[A.b];
      if(!(A.show === "given" || A.show === "x" || isF || (isC && ask))) return;
      if(A.raOnly && isF){ sp.push(raSp("rq" + key, V, pa, pb, { c:isC ? COL.ans : COL.line, sw:isC ? 2.8 : 1.9 })); return; }
      let c = COL.line, lab = vs(A.val) + "°", lc = COL.ink, fill = null;
      if(A.show === "x" && !isF){ c = lc = COL.unk; lab = A.name; fill = "rgba(219,39,119,.10)"; }
      else if(isC && ask){ c = lc = COL.unk; lab = "?"; fill = "rgba(219,39,119,.10)"; }
      else if(isF){ const fin = R.find.includes(key); c = lc = fin ? COL.ans : COL.dstD; fill = fin ? COL.ansF : COL.dstF; lab = A.show === "x" ? `${A.name} = ${vs(A.val)}°` : vs(A.val) + "°"; }
      const near = Math.min(dist(V, pa), dist(V, pb)), fsL = u * .96;
      /* where "x = 30°" has no room, its value is enough: it is green, and the working says x */
      if(A.show === "x" && isF && (txW(lab, fsL, "mt") / 2 + fsL * .45) / Math.sin(Math.min(90, A.val / 2) * Math.PI / 180) > near * .62) lab = vs(A.val) + "°";
      arcSp(sp, "g" + key, V, pa, pb, { r:Math.min(u * 1.6, near * .3), c, fill, lab:HIDE("v:" + key, lab), lc, sw:isC ? 3.2 : 2.4, fs:u * (lab.length === 1 ? 1.1 : .96), bo:uses.has(key) ? 1 : 0 });
    });
    /* lengths */
    Object.keys(fig.len).forEach(key => {
      const L = fig.len[key], ci = idx[key], isF = ci != null && found[ci], isC = ci != null && ci === cur && ask;
      if(L.hideAt != null && on(L.hideAt)) return;
      if(L.show === "find" ? !(isF || isC || (L.dims && on(L.at))) : !on(L.at)) return;
      const val = (isInt(L.val * 1) ? vs(L.val) : "≈ " + fx(L.val, 2)) + " " + L.u;
      let h = val, c = COL.ink, full = L.whole ? L.a + L.b + " " : "";
      if(L.txt){ h = isF ? L.txt : "?"; if(L.txt2 && atS(k, "s" + (ch.length - 1))) h = L.txt2; c = isF ? COL.dstD : COL.unk; }
      else if(L.show === "x" && !isF){ h = L.name; c = COL.unk; }
      else if(isC){ h = "?"; c = COL.unk; }
      else if(L.show !== "given" && (isF || L.dims)){ const fin = R.find.includes(key); c = fin ? COL.ans : COL.dstD; if(L.show === "x" && !L.whole && L.name.length === 1) h = `${L.name} ${isInt(L.val) ? "= " : ""}${val}`; }
      h = HIDE("v:" + key, L.whole ? full + (h[0] === "≈" ? "" : "= ") + h : h);
      const it = L.show === "x" && !isF && !L.whole;
      if(L.dims){ const s = L.dims * r * F.s; sp.push(dimSp("ln" + key, Q[L.a], Q[L.b], [s, 0], h, c, { fs:u * (it ? 1.15 : .96), beside:L.beside }));
        [Q[L.a], Q[L.b]].forEach((p0, j) => sp.push(lnS("lx" + key + j, p0, add2(p0, [s, 0]), COL.soft, { sw:1.4, dash:"3 5", z:0 }))); if(ch[cur] && ch[cur].turn) sp.slice(-3).forEach(x => { x.fi = [.88, 1]; }); return; }
      sp.push(sLab("ln" + key, Q[L.a], Q[L.b], L.away === "+" ? add2(mid(Q[L.a], Q[L.b]), [0, -50]) : L.away === "in" ? sub2(mul2(mid(Q[L.a], Q[L.b]), 2), Os) : Q[L.away], h, { fs:u * (it ? 1.15 : .96), pri:L.whole ? 3.5 : 4, c, whole:L.near ? true : L.whole ? { O:Os, r:r * F.s } : null, bo:uses.has(key) ? 1 : 0 }));
    });
    return sp;
  }
  function sceneRaw(k){
    const q = S.q; if(!q) return [];
    G.lv = null;
    return q.kind === "use" ? scU(k) : [null, sc1, sc2, sc3, sc4, sc5][q.tab](k);
  }

  /* ---------------- the question card's figure ---------------- */
  function cardSVG(){
    const keep = Object.assign({}, G), q = S.q;
    if(q.tab === 1 && q.kind === "name") return "";
    const W = 440, H = 236;
    Object.assign(G, { W, H, u:14.5, wide:false, card:true, e:1 });
    let out = "";
    try {
      const sp = sceneAt(0), L = [[], [], [], [], []];
      sp.forEach(s => { if(s.t === "hdl") return; const h = renderSprite(s); if(h) L[clamp(s.z == null ? 1 : s.z, 0, 4)].push(h); });
      out = L.map(a => a.join("")).join("");
    } catch(e){ out = ""; }
    Object.assign(G, keep); G.card = false;
    return out ? `<svg class="qFig" viewBox="0 0 ${W} ${H}" aria-hidden="true">${out}</svg>` : "";
  }
  const sceneAt = k => declutter(sceneRaw(k));

  /* ---------------- room for what sits beside the picture ----------------
     A circle is as wide as it is tall, so on a wide board everything that is said or asked goes in a column on its right, and
     the circle has the whole height. The column is there for every step of the question, so the circle never moves or changes
     size. On a narrow board the questions and statements are a strip along the top, a live card sits underneath, and the picture
     makes room for them. */
  let topSig = "", topHs = [];
  function topRes(k){
    const sig = [qKey, Math.round(G.W), G.u.toFixed(2), G.wide, ST.length].join("|");
    if(sig !== topSig){
      topSig = sig;
      const el = document.createElement("div"); el.className = "ov"; el.style.cssText = `visibility:hidden;left:0;top:0;width:${(G.W - 16).toFixed(0)}px;`; $("bOv").appendChild(el);
      topHs = ST.map((s, i) => { const o = ovFor(i).find(x => x.place === "top"); if(!o) return 0; el.innerHTML = o.html; return el.offsetHeight + G.u * .75; });
      el.remove();
    }
    return topHs[k] || 0;
  }
  function resFor(k){
    return { top:0, right:0, bot:0 };
    if(G.wide){ r.right = G.cw + G.u * .4; return r; }
    const side = ovFor(k).find(o => o.place === "side");
    if(side){ const el = OVS[side.key], h = el && el.offsetHeight ? el.offsetHeight : 0; r.bot = h ? h + G.u * .6 : G.u * 8; }
    else r.top = topRes(k);
    return r;
  }

  /* ---------------- labels never collide ----------------
     Each label has places it may go (alts); the first free one is taken, and remembered (ci). While a step plays, a label
     glides from the place it had to the place it will have, both worked out for where the point is now. */
  const HOLD = new Map();
  const cand = (s, i) => i > 0 && s.alts && s.alts[i - 1] ? s.alts[i - 1] : { x:s.x0 == null ? s.x : s.x0, y:s.y0 == null ? s.y : s.y0 };
  function boxOf(s){
    const fs = s.fs || G.u, w = txW(s.h || "", fs, s.cls || "mt"), x = clamp(s.x, w / 2 + 3, Math.max(w / 2 + 3, G.W - w / 2 - 3)), y = clamp(s.y, fs * .9, G.H - fs * .3), p = s.bo ? fs * .22 : 0;
    return { x, y, x0:x - w / 2 - p, x1:x + w / 2 + p, y0:y - fs * .76 - p * .5, y1:y + fs * .16 + p * .5 };
  }
  const hitB = (a, b) => Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0) > 1 && Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0) > 1;
  /* does the circle, or an interval, run through a label? */
  function onRim(c, b){
    const nx = clamp(c.x, b.x0, b.x1) - c.x, ny = clamp(c.y, b.y0, b.y1) - c.y, fx1 = Math.max(Math.abs(b.x0 - c.x), Math.abs(b.x1 - c.x)), fy1 = Math.max(Math.abs(b.y0 - c.y), Math.abs(b.y1 - c.y));
    return Math.hypot(nx, ny) < c.r && Math.hypot(fx1, fy1) > c.r;
  }
  function onLine(l, b){
    let t0 = 0, t1 = 1; const dx = l.x2 - l.x1, dy = l.y2 - l.y1, m = 2;
    for(const [d, p, lo, hi] of [[dx, l.x1, b.x0 + m, b.x1 - m], [dy, l.y1, b.y0 + m, b.y1 - m]]){
      if(Math.abs(d) < 1e-9){ if(p < lo || p > hi) return false; continue; }
      let a = (lo - p) / d, c = (hi - p) / d; if(a > c) [a, c] = [c, a];
      t0 = Math.max(t0, a); t1 = Math.min(t1, c); if(t0 > t1) return false;
    }
    return true;
  }
  /* where a measuring line's number goes: in a gap in the line, or beside it when the line is short (or it is asked to) */
  function dimAt(s){
    const dx = s.x2 - s.x1, dy = s.y2 - s.y1, L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, fs = s.fs, w = txW(s.h || "", fs, "mt"), gap = Math.abs(ux) * w / 2 + Math.abs(uy) * fs * .55 + fs * .2;
    const fits = !s.beside && L > gap * 2 + 8, mx = (s.x1 + s.x2) / 2;
    return { fits, gap, x:fits ? mx : mx + Math.abs(uy) * (w / 2 + fs * .5), y:(s.y1 + s.y2) / 2 + fs * .34 };
  }
  function declutter(sp){
    const placed = [], curves = [], lines = [];
    sp.forEach(s => {
      const o = s.o == null ? 1 : s.o; if(o < .3) return;
      if(s.t === "cir" && s.sw >= 2.6 && !s.dash) curves.push(s);
      if((s.t === "ln" && Math.hypot(s.x2 - s.x1, s.y2 - s.y1) > G.u * 1.5 || s.t === "lin") && o > .5) lines.push(s);
      if(s.t === "dim") { const d = dimAt(s); placed.push(boxOf({ x:d.x, y:d.y, h:s.h, fs:s.fs })); }
      if(s.t === "dot" || s.t === "hdl"){ const r = s.r * .9; placed.push({ x0:s.x - r, x1:s.x + r, y0:s.y - r, y1:s.y + r, dot:true }); }
    });
    const T = sp.filter(s => s.t === "tx" && s.h && (s.o == null || s.o > .3)), live = !G.card && S.live && isLive(S.step);
    T.sort((a, b) => (b.pri == null ? 3 : b.pri) - (a.pri == null ? 3 : a.pri));
    T.forEach(s => {
      s.x0 = s.x; s.y0 = s.y;
      const n = 1 + (s.alts ? s.alts.length : 0), order = [...Array(n).keys()], hold = live ? HOLD.get(s.k) : null;
      if(hold > 0 && hold < n){ order.splice(hold, 1); order.unshift(hold); }
      let best = order[0], bs = 1e9;
      for(const i of order){
        const c = cand(s, i), b = boxOf({ x:c.x, y:c.y, h:s.h, fs:s.fs, cls:s.cls, bo:s.bo }), off = Math.abs(b.x - c.x) + Math.abs(b.y - c.y);
        let score = off * .5 + (c.pen || 0); if(G.rc && !G.card && (b.x1 > G.rc.x1 + 2 || b.y0 < G.rc.y0 - 4 || b.y1 > G.rc.y1 + 4)) score += 60; placed.forEach(p => { if(hitB(p, b)) score += p.dot ? 40 : 1000; });
        curves.forEach(q => { if(onRim(q, b)) score += 22; }); lines.forEach(q => { if(onLine(q, b)) score += 14; });
        if(score < bs - 1e-6){ bs = score; best = i; }
        if(score < 1) break;
      }
      const c = cand(s, best), b = boxOf({ x:c.x, y:c.y, h:s.h, fs:s.fs, cls:s.cls, bo:s.bo });
      s.ci = best; s.x = b.x; s.y = b.y; placed.push(b);
      if(live) HOLD.set(s.k, best);
    });
    return sp;
  }

  /* ---------------- blending ---------------- */
  const hex3 = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const isHex = h => typeof h === "string" && /^#[0-9a-f]{6}$/i.test(h);
  const mixC = (a, b, e) => { if(a === b || !isHex(a) || !isHex(b)) return b; const p = hex3(a), q = hex3(b); return "#" + p.map((v, i) => Math.round(lerp(v, q[i], e)).toString(16).padStart(2, "0")).join(""); };
  /* a sprite may say when it fades in (fi) or out (fo): what moves must be seen from the start of the move.
     A = the step before, at rest; B = this step, at rest (for where its labels go); L = this step as it is now */
  function blend(A, B, L, e){
    const out = [], mA = new Map(), mB = new Map(), mL = new Set(L.map(s => s.k));
    A.forEach(s => mA.set(s.k, s)); B.forEach(s => mB.set(s.k, s));
    const fin = seg(e, .35, .95), fout = 1 - seg(e, 0, .4), O = s => s.o == null ? 1 : s.o;
    A.forEach(a => { if(!mL.has(a.k)) out.push(Object.assign({}, a, { o:O(a) * (a.fo ? 1 - seg(e, a.fo[0], a.fo[1]) : fout) })); });
    L.forEach(l => {
      const a = mA.get(l.k), b = mB.get(l.k), m = Object.assign({}, l);
      if(l.t === "tx" && l.h){
        const ib = b && b.ci != null ? b.ci : a && a.ci != null ? a.ci : 0, ia = a && a.t === "tx" && a.ci != null ? a.ci : ib, p = cand(l, ia), q = cand(l, ib), bx = boxOf({ x:lerp(p.x, q.x, e), y:lerp(p.y, q.y, e), h:l.h, fs:l.fs, cls:l.cls });
        m.x = bx.x; m.y = bx.y;
      }
      if(!a || a.t !== l.t || (a.pts && l.pts && a.pts.length !== l.pts.length)){
        if(a) out.push(Object.assign({}, a, { o:O(a) * fout }));
        m.o = O(l) * (l.fi ? seg(e, l.fi[0], l.fi[1]) : fin); out.push(m); return;
      }
      m.o = lerp(O(a), O(l), e);
      if(a.c) m.c = mixC(a.c, l.c, e);
      if(typeof a.sw === "number" && typeof l.sw === "number") m.sw = lerp(a.sw, l.sw, e);
      if(a.bo != null || l.bo != null) m.bo = lerp(a.bo || 0, l.bo || 0, e);
      if(a.fs && l.fs) m.fs = lerp(a.fs, l.fs, e);
      if(typeof l.h === "string" && a.h !== l.h && !l.cnt){ m.h2 = a.h; m.mix = e; }
      out.push(m);
    });
    return out;
  }
  function frame(){
    const k = S.step; G.e = 1;
    if(k === 0 || S.pr >= 1) return sceneAt(k);
    const e = ease(S.pr), A = sceneAt(k - 1), B = sceneAt(k);
    G.e = e; const L = sceneRaw(k); G.e = 1;
    return blend(A, B, L, e);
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
    return `<text x="${f1(x)}" y="${f1(y)}" font-size="${fs.toFixed(1)}" text-anchor="${a}" class="${cls}${halo ? " halo" : ""}" fill="${c}" opacity="${op.toFixed(3)}"${tr}>${tsp(h)}</text>`;
  }
  const dashA = s => s.dash ? ` stroke-dasharray="${s.dash}"` : "";
  /* drawn in pieces of at most 115°: one long arc between two close points would be thrown off centre by the rounding */
  function arcPath(s, close){
    const d = s.a2 - s.a1; if(Math.abs(d) < .002) return "";
    const at = a => f1(s.x + s.r * Math.cos(a)) + " " + f1(s.y + s.r * Math.sin(a)), n = Math.ceil(Math.abs(d) / 2);
    let A = ""; for(let i = 1; i <= n; i++) A += ` A${f1(s.r)} ${f1(s.r)} 0 0 ${d > 0 ? 1 : 0} ${at(s.a1 + d * i / n)}`;
    return close === "pie" ? `M${f1(s.x)} ${f1(s.y)} L${at(s.a1)}${A} Z` : `M${at(s.a1)}${A}${close ? " Z" : ""}`;
  }
  function renderSprite(s){
    const o = s.o == null ? 1 : s.o;
    if(o <= .003) return "";
    const u = G.u, op = `opacity="${o.toFixed(3)}"`;
    switch(s.t){
      case "pg": return !s.pts || s.pts.length < 3 ? "" : `<polygon points="${s.pts.map(p => f1(p[0]) + "," + f1(p[1])).join(" ")}" fill="${s.fill}" stroke="${s.c}" stroke-width="${(s.sw || 2).toFixed(2)}" stroke-linejoin="round"${dashA(s)} ${op}/>`;
      case "cir": return s.r > 0 && s.r < 1e5 ? `<circle cx="${f1(s.x)}" cy="${f1(s.y)}" r="${f1(s.r)}" fill="${s.fill || "none"}" stroke="${s.c}" stroke-width="${s.sw.toFixed(2)}"${dashA(s)} ${op}/>` : "";
      case "ln": return `<line x1="${f1(s.x1)}" y1="${f1(s.y1)}" x2="${f1(s.x2)}" y2="${f1(s.y2)}" stroke="${s.c}" stroke-width="${(s.sw || 2).toFixed(2)}" stroke-linecap="round"${dashA(s)} ${op}/>`;
      case "lin": {
        const L = Math.hypot(s.x2 - s.x1, s.y2 - s.y1); if(L < 4) return "";
        const d = [(s.x2 - s.x1) / L, (s.y2 - s.y1) / L], n = [-d[1], d[0]], hl = u * .52, w = hl * .42;
        const tip = (x, y, g) => `<path d="M${f1(x)} ${f1(y)}L${f1(x - g * d[0] * hl + n[0] * w)} ${f1(y - g * d[1] * hl + n[1] * w)}L${f1(x - g * d[0] * hl - n[0] * w)} ${f1(y - g * d[1] * hl - n[1] * w)}Z" fill="${s.c}"/>`;
        return `<g ${op}><line x1="${f1(s.x1 + d[0] * hl * .8)}" y1="${f1(s.y1 + d[1] * hl * .8)}" x2="${f1(s.x2 - d[0] * hl * .8)}" y2="${f1(s.y2 - d[1] * hl * .8)}" stroke="${s.c}" stroke-width="${s.sw.toFixed(2)}"${dashA(s)}/>${tip(s.x2, s.y2, 1)}${tip(s.x1, s.y1, -1)}</g>`;
      }
      case "dot": return `<circle cx="${f1(s.x)}" cy="${f1(s.y)}" r="${f1(s.r)}" fill="${s.c}" stroke="#fff" stroke-width="1.6" ${op}/>`;
      case "ra": { const p = [s.x + s.ux * s.s, s.y + s.uy * s.s], q = [p[0] + s.vx * s.s, p[1] + s.vy * s.s], w = [s.x + s.vx * s.s, s.y + s.vy * s.s];
        return `<path d="M${f1(p[0])} ${f1(p[1])} L${f1(q[0])} ${f1(q[1])} L${f1(w[0])} ${f1(w[1])}" fill="none" stroke="${s.c || COL.line}" stroke-width="${(s.sw || 1.9).toFixed(2)}" stroke-linejoin="round" ${op}/>`; }
      case "arc": {
        const d = arcPath(s); if(!d) return "";
        return `<g ${op}>${s.fillA ? `<path d="${arcPath(s, "pie")}" fill="${s.fillA}"/>` : ""}${s.c === "none" ? "" : `<path d="${d}" fill="none" stroke="${s.c}" stroke-width="${(s.sw || 2.4).toFixed(2)}" stroke-linecap="${s.dash ? "butt" : "round"}"${dashA(s)}/>`}</g>`;
      }
      case "sgm": { const d = arcPath(s, true); return d ? `<path d="${d}" fill="${s.fill}" ${op}/>` : ""; }
      case "tx": {
        const fs = s.fs || u, cls = s.cls || "mt", c = s.c || COL.ink;
        if(!s.h && !s.h2) return "";
        let bg = "";
        if(s.bo > .01 && s.h){ const w = txW(s.h, fs, cls) + fs * .5; bg = `<rect x="${f1(s.x - w / 2)}" y="${f1(s.y - fs * .92)}" width="${f1(w)}" height="${f1(fs * 1.24)}" rx="${f1(fs * .3)}" fill="${COL.hi}" opacity="${(o * s.bo).toFixed(3)}"/>`; }
        if(s.h2 != null && s.mix < 1 && s.h2 !== s.h)
          return bg + oneText(s.x, s.y, s.h2, fs, "middle", cls, c, o * (1 - seg(s.mix, 0, .5)), !(s.bo > .5)) + oneText(s.x, s.y, s.h || "", fs, "middle", cls, c, o * seg(s.mix, .5, 1), !(s.bo > .5));
        { const t = oneText(s.x, s.y, s.h, fs, "middle", cls, c, o, !(s.bo > .5)); return bg + (cls === "mt" ? italP(t) : t); }
      }
      case "dim": {
        const t = u * .32, dx = s.x2 - s.x1, dy = s.y2 - s.y1, L = Math.hypot(dx, dy); if(L < 4) return "";
        const ux = dx / L, uy = dy / L, mx = (s.x1 + s.x2) / 2, my = (s.y1 + s.y2) / 2, fs = s.fs, D = dimAt(s), gap = D.gap, fits = D.fits;
        let h = `<path d="M${f1(s.x1 - s.nx * t)} ${f1(s.y1 - s.ny * t)} L${f1(s.x1 + s.nx * t)} ${f1(s.y1 + s.ny * t)} M${f1(s.x2 - s.nx * t)} ${f1(s.y2 - s.ny * t)} L${f1(s.x2 + s.nx * t)} ${f1(s.y2 + s.ny * t)}`;
        h += fits ? ` M${f1(s.x1)} ${f1(s.y1)} L${f1(mx - ux * gap)} ${f1(my - uy * gap)} M${f1(mx + ux * gap)} ${f1(my + uy * gap)} L${f1(s.x2)} ${f1(s.y2)}"/>` : ` M${f1(s.x1)} ${f1(s.y1)} L${f1(s.x2)} ${f1(s.y2)}"/>`;
        return `<g ${op} stroke="${s.c}" stroke-width="1.8" fill="none">${h}</g>` + italP(oneText(D.x, D.y, s.h, fs, "middle", "mt", s.c, o, true));
      }
      case "hdl": return `<g ${op}><circle cx="${f1(s.x)}" cy="${f1(s.y)}" r="${f1(s.r * 1.75)}" fill="${s.c}" opacity=".16"/><circle cx="${f1(s.x)}" cy="${f1(s.y)}" r="${f1(s.r)}" fill="#fff" stroke="${s.c}" stroke-width="3"/></g>`;
      case "raw": return `<g ${op}>${s.svg}</g>`;
    }
    return "";
  }
  let lastSvg = "";
  function renderBoard(){
    const sp = frame(), L = [[], [], [], [], []];
    sp.forEach(s => { const h = renderSprite(s); if(h) L[clamp(s.z == null ? 1 : s.z, 0, 4)].push(h); });
    const out = L.map(a => a.join("")).join("");
    if(out !== lastSvg){ $("board").innerHTML = out; lastSvg = out; }
    G.handles = sp.filter(s => s.t === "hdl" && s.o > .5).map(s => ({ k:s.k, x:s.x, y:s.y, r:s.r }));
  }

  /* ---------------- on top of the board ---------------- */
  /* a pronumeral in a label on the board is italic, as it is in the working */
  const italP = h => h.replace(/>([^<>]+)</g, (m, t) => ">" + t.replace(/(^|[^A-Za-z&;#])([a-ln-z])(?![A-Za-z;])/g, '$1<tspan font-style="italic">$2</tspan>') + "<");
  const cardWrap = (inner, cls) => `<div class="ovCard${cls ? " " + cls : ""}" style="font-size:${Math.max(G.u * .92, 13.6).toFixed(1)}px">${inner}</div>`;
  const chip = (act, v, t, st, dis) => `<button type="button" class="ovChip${st || ""}" data-act="${act}" data-v="${v}"${dis ? " disabled" : ""}>${t}</button>`;
  /* something to say: in the column on a wide board, or along the top on a narrow one */
  const sayIt = (key, head, body) => G.wide ? { key, place:"side", html:cardWrap((head ? `<div class="vHead">${head}</div>` : "") + body, "sayC") } : { key, place:"top", html:`<div class="ovRow">${head ? `<span class="ovAsk">${head}</span>` : ""}${body}</div>` };
  function ovFor(k){
    const st = ST[k], out = [];
    return out;
    if(st.ask){
      const v = S.votes[st.id], ok = st.ask.ok, cls = o => v == null ? "" : o === v ? (o === ok ? " ok" : " no") : o === ok ? " ok" : "";
      const chips = st.ask.opts.map(([o, t]) => chip("vote", o, t, cls(o))).join("");
      out.push(sayIt("ask", st.ask.q, G.wide ? `<div class="askL${st.ask.opts.every(o => o[1].length < 7) ? " two" : ""}">${chips}</div>` : chips));
    }
    else if(st.id === "given") out.push(sayIt("task", "", `<div class="taskW">${NB(S.R.words)}</div><div class="taskA">${S.R.ask}</div>`));
    else if(st.side) out.push({ key:"side", place:"side", html:cardWrap(st.side()) });
    else if(st.say) out.push(sayIt("say", "", `<div class="${st.say.big ? "sayB stmt" : "sayT"}">${st.say.big || st.say.t}</div>`));
    return out;
  }
  const OVS = {};
  function renderOverlay(){
    const k = S.step, box = $("bOv"), u = G.u, want = [], prog = k === 0 ? 0 : S.pr >= 1 ? 1 : ease(S.pr);
    const now = ovFor(k), was = S.pr < 1 && k > 0 ? ovFor(k - 1) : [];
    now.forEach(o => { const w = was.find(x => x.key === o.key && x.html === o.html); want.push([o, w ? 1 : seg(prog, .35, 1), o.key]); });
    /* the one before fades out under its own key, so its words don't change while it goes */
    was.forEach(o => { if(!now.some(x => x.key === o.key && x.html === o.html)) want.push([o, 1 - seg(prog, 0, .35), o.key + "~"]); });
    const keep = new Set();
    want.forEach(([o, op, key]) => {
      keep.add(key);
      let el = OVS[key];
      if(!el){ el = document.createElement("div"); el.className = "ov"; box.appendChild(el); OVS[key] = el; el.dataset.sig = ""; }
      if(el.dataset.sig !== o.html){ el.innerHTML = o.html; el.dataset.sig = o.html; }
      const style = o.place === "top" ? `left:8px;right:8px;top:${(u * .35).toFixed(0)}px;`
        : G.wide ? `right:${(u * .4).toFixed(0)}px;top:${(u * .5).toFixed(0)}px;width:${G.cw.toFixed(0)}px;` : `left:8px;right:8px;bottom:${(u * .3).toFixed(0)}px;`;
      el.style.cssText = style + `opacity:${op.toFixed(3)};`;
      el.classList.toggle("on", op > .6 && !key.endsWith("~"));
      /* a card that is taller than the board (large text on a short screen) gets smaller text */
      if(G.wide && o.place === "side"){
        const c = el.firstElementChild, id = [qKey, k, G.H | 0, u.toFixed(2)].join("|"), base = Math.max(u * .92, 13.6); if(el.fitId !== id){ el.fitId = id; el.fitZ = 1; }
        for(let i = 0; i < 12; i++){ if(el.fitZ < 1) c.style.fontSize = (base * el.fitZ).toFixed(1) + "px"; const h = c.offsetHeight, m = G.H - u * .75; if(h <= m || el.fitZ < .55) break; el.fitZ *= clamp(m / h, .8, .98); }
      }
    });
    Object.keys(OVS).forEach(key => { if(!keep.has(key)){ OVS[key].remove(); delete OVS[key]; } });
  }

  /* ---------------- the cards beside a picture that moves (a circle of radius 10 cm) ---------------- */
  const cmv = x => `${NUM(fx(x * 10, 1))}<span class="un">cm</span>`;
  const rowV = (n, v, c) => `<div class="vRow"${c ? ` style="color:${c}"` : ""}><span>${n}</span><span>${v}</span></div>`;
  const sayV = (t, good) => `<div class="vSay${good ? " good" : ""}">${t}</div>`;
  const btns = b => `<div class="ovBtns">${b}</div>`;
  function sideLine(){
    const L = needLive(), nm = lineName(L.d, 1), h = L.d < 1 ? Math.sqrt(1 - L.d * L.d) : 0;
    return `<div class="vHead">${{ outside:"Outside the circle", tangent:"A tangent", secant:"A secant", diameter:"Through the centre" }[nm]}</div>` + rowV("Radius", cmv(1), COL.rad) + rowV(PT("OM"), cmv(L.d), COL.dstD) + (h ? rowV(`Chord ${PT("AB")}`, cmv(2 * h), COL.ch) : "") +
      sayV({ outside:"OM is longer than the radius, so the line misses the circle.", tangent:"OM is a radius: the line touches the circle at one point.", secant:"OM is shorter than the radius, so the line cuts the circle twice.", diameter:"The chord is a diameter: the longest chord." }[nm], nm === "tangent") +
      btns(chip("line", "tangent", "Tangent") + chip("line", "secant", "Secant") + chip("line", "diameter", "Diameter"));
  }
  function sideHalve(){
    const L = needLive(), A = onC(L.a), B = onC(L.b), M = mid(A, B), d = dist(M, O0), h = dist(A, B) / 2;
    return `<div class="vHead">Always halved</div>` + rowV("Radius", cmv(1), COL.rad) + rowV(PT("OM"), cmv(d), COL.dstD) + rowV(PT("AM"), cmv(h), COL.ans) + rowV(PT("MB"), cmv(h), COL.ans) + rowV(`Chord ${PT("AB")}`, cmv(2 * h), COL.ch) +
      sayV(d < 1e-3 ? "AB goes through O: it is a diameter." : "The closer the chord is to O, the longer it is.") + btns(chip("chord", "dia", "Diameter") + chip("chord", "reset", "Start again"));
  }
  function sideEqual(){
    const L = needLive(), c1 = 2 * sinD(L.v1 / 2), c2 = 2 * sinD(L.v2 / 2), d1 = Math.abs(cosD(L.v1 / 2)), d2 = Math.abs(cosD(L.v2 / 2)), same = Math.abs(L.v1 - L.v2) < .05;
    const t = `<table class="vTab"><tr><th></th><th>${PT("AB")}</th><th>${PT("CD")}</th></tr><tr><td>Chord</td><td>${fx(c1 * 10, 1)}</td><td>${fx(c2 * 10, 1)}</td></tr><tr><td>Angle at ${PT("O")}</td><td>${fx(L.v1, 0)}°</td><td>${fx(L.v2, 0)}°</td></tr><tr><td>From ${PT("O")}</td><td>${fx(d1 * 10, 1)}</td><td>${fx(d2 * 10, 1)}</td></tr></table>`;
    return `<div class="vHead">${same ? "Equal chords" : "Different chords"}</div>${t}<div class="ovNote">Lengths in cm. The radius is 10 cm.</div>` + sayV(same ? "Equal chords, equal angles, equal distances." : `The longer chord, ${c1 > c2 ? "AB" : "CD"}, is closer to the centre.`, same) +
      btns(chip("lock", L.lock ? "off" : "on", L.lock ? "Unlock CD" : "Make them equal", L.lock ? "" : " on") + chip("chord", "reset", "Start again"));
  }
  function sideTilt(){
    const L = needLive(), at = Math.abs(L.th - 90) < .35, s = Math.abs(2 * cosD(L.th));
    return `<div class="vHead">${at ? "A tangent" : "It cuts the circle again"}</div>` + rowV("Angle with OT", `${NUM(fx(L.th, 0))}°`, "#9a3412") + rowV(PT("TS"), at ? "no second point" : cmv(s), COL.ch) +
      sayV(at ? "Only at 90° does the line touch and not cut." : `At ${fx(L.th, 0)}° it cuts the circle again at S.`, at) + btns(chip("tilt", "90", "Make it 90°") + chip("tilt", "reset", "Start again"));
  }
  function sideThree(){
    const L = needLive(), g = bigAngle(L.P), X = circum(L.P[0], L.P[1], L.P[2]), flat = !X || g.a > 179.2, nm = "ABC"[g.i], a = Math.round(g.a);
    const kind = flat ? "In a line" : Math.abs(g.a - 90) < .06 ? "Right-angled" : g.a < 90 ? "Acute-angled" : "Obtuse-angled";
    return `<div class="vHead">${kind}</div>` + (flat ? "" : rowV("Largest angle", `${ANG(nm)} = ${NUM(Math.abs(g.a - 90) >= .06 && a === 90 ? fx(g.a, 1) : a)}°`)) +
      sayV(flat ? "The bisectors are parallel. No circle goes through all three points." : Math.abs(g.a - 90) < .06 ? `The centre is on the longest side: that side is a diameter.` : g.a < 90 ? "The centre is inside the triangle." : "The centre is outside the triangle.", Math.abs(g.a - 90) < .06) +
      btns(chip("tri", "acute", "Acute") + chip("tri", "right", "Right angle") + chip("tri", "obtuse", "Obtuse") + chip("tri", "line", "In a line"));
  }
  return {
      reset(){ lastSvg = ""; HOLD.clear(); },
      get $(){ return $; },
      get ANG(){ return ANG; },
      get ANSL(){ return ANSL; },
      get ANSS(){ return ANSS; },
      get CA(){ return CA; },
      get CC(){ return CC; },
      get CM(){ return CM; },
      get CODE(){ return CODE; },
      get COL(){ return COL; },
      get CONF(){ return CONF; },
      get D2R(){ return D2R; },
      get DEFQ(){ return DEFQ; },
      get DG(){ return DG; },
      get DRAWQ(){ return DRAWQ; },
      get EQS(){ return EQS; },
      get FAMS(){ return FAMS; },
      get FAM_NAME(){ return FAM_NAME; },
      get FONTS(){ return FONTS; },
      get G(){ return G; },
      get HIDE(){ return HIDE; },
      get HOLD(){ return HOLD; },
      get IDX(){ return IDX; },
      get LV(){ return LV; },
      get MC(){ return MC; },
      get MINUS(){ return MINUS; },
      get NAMEH(){ return NAMEH; },
      get NAMEIT(){ return NAMEIT; },
      get NB(){ return NB; },
      get NUM(){ return NUM; },
      get O0(){ return O0; },
      get OVS(){ return OVS; },
      get PARTS(){ return PARTS; },
      get PNAME(){ return PNAME; },
      get PT(){ return PT; },
      get RAD(){ return RAD; },
      get RCOL(){ return RCOL; },
      get RS(){ return RS; },
      get S(){ return S; },
      get SENT(){ return SENT; },
      get SQ(){ return SQ; },
      get ST(){ return ST; },
      get T5(){ return T5; },
      get TABS(){ return TABS; },
      get TEAL(){ return TEAL; },
      get TESTS(){ return TESTS; },
      get TH(){ return TH; },
      get TRI(){ return TRI; },
      get TRIPLES(){ return TRIPLES; },
      get TW(){ return TW; },
      get UN(){ return UN; },
      get USE(){ return USE; },
      get WHY(){ return WHY; },
      get WL(){ return WL; },
      get acosD(){ return acosD; },
      get add2(){ return add2; },
      get angN(){ return angN; },
      get anglesOf(){ return anglesOf; },
      get arcC(){ return arcC; },
      get arcPath(){ return arcPath; },
      get arcSp(){ return arcSp; },
      get atS(){ return atS; },
      get bigAngle(){ return bigAngle; },
      get bisS(){ return bisS; },
      get blend(){ return blend; },
      get boxC(){ return boxC; },
      get boxFor(){ return boxFor; },
      get boxOf(){ return boxOf; },
      get btns(){ return btns; },
      get buildSteps(){ return buildSteps; },
      get cam(){ return cam; },
      get camAt(){ return camAt; },
      get cand(){ return cand; },
      get cap(){ return cap; },
      get cardSVG(){ return cardSVG; },
      get cardWrap(){ return cardWrap; },
      get cenOf(){ return cenOf; },
      get chevS(){ return chevS; },
      get chip(){ return chip; },
      get chordPts(){ return chordPts; },
      get cirS(){ return cirS; },
      get circum(){ return circum; },
      get clamp(){ return clamp; },
      get clashR(){ return clashR; },
      get clearN(){ return clearN; },
      get cmv(){ return cmv; },
      get cosD(){ return cosD; },
      get cross2(){ return cross2; },
      get dashA(){ return dashA; },
      get declutter(){ return declutter; },
      get derive(){ return derive; },
      get dimAt(){ return dimAt; },
      get dimSp(){ return dimSp; },
      get dirV(){ return dirV; },
      get dist(){ return dist; },
      get dot2(){ return dot2; },
      get dotS(){ return dotS; },
      get drawSt(){ return drawSt; },
      get ease(){ return ease; },
      get eqPts(){ return eqPts; },
      get esc(){ return esc; },
      get f1(){ return f1; },
      get figArch(){ return figArch; },
      get figEq(){ return figEq; },
      get figEqDist(){ return figEqDist; },
      get figHalf(){ return figHalf; },
      get figInscribed(){ return figInscribed; },
      get figPar(){ return figPar; },
      get figPipe(){ return figPipe; },
      get figTan(){ return figTan; },
      get figTanAng(){ return figTanAng; },
      get fitTo(){ return fitTo; },
      get footOf(){ return footOf; },
      get frame(){ return frame; },
      get fx(){ return fx; },
      get hdg(){ return hdg; },
      get hdlS(){ return hdlS; },
      get hex3(){ return hex3; },
      get hitB(){ return hitB; },
      get isHex(){ return isHex; },
      get isInt(){ return isInt; },
      get isLive(){ return isLive; },
      get isS(){ return isS; },
      get isSq(){ return isSq; },
      get italP(){ return italP; },
      get lastStep(){ return lastStep; },
      get lastSvg(){ return lastSvg; },
      get layoutBoard(){ return layoutBoard; },
      get lerp(){ return lerp; },
      get lerp2(){ return lerp2; },
      get lineGeo(){ return lineGeo; },
      get lineName(){ return lineName; },
      get lineS(){ return lineS; },
      get lineScene(){ return lineScene; },
      get lnS(){ return lnS; },
      get make5(){ return make5; },
      get makeQ(){ return makeQ; },
      get makeUse(){ return makeUse; },
      get mid(){ return mid; },
      get mixC(){ return mixC; },
      get mixV(){ return mixV; },
      get mkF(){ return mkF; },
      get mul2(){ return mul2; },
      get needLive(){ return needLive; },
      get norm(){ return norm; },
      get okQ(){ return okQ; },
      get onC(){ return onC; },
      get onLine(){ return onLine; },
      get onRim(){ return onRim; },
      get oneText(){ return oneText; },
      get otherPt(){ return otherPt; },
      get outN(){ return outN; },
      get ovFor(){ return ovFor; },
      get pgS(){ return pgS; },
      get pick(){ return pick; },
      get plain(){ return plain; },
      get pose1(){ return pose1; },
      get pose2(){ return pose2; },
      get pose3(){ return pose3; },
      get pose4(){ return pose4; },
      get pose5(){ return pose5; },
      get poseNow(){ return poseNow; },
      get proveQ(){ return proveQ; },
      get ptL(){ return ptL; },
      get pythHyp(){ return pythHyp; },
      get pythLeg(){ return pythLeg; },
      get qSig(){ return qSig; },
      get raSp(){ return raSp; },
      get radText(){ return radText; },
      get reasonText(){ return reasonText; },
      get reduceMotion(){ return reduceMotion; },
      get renderBoard(){ return renderBoard; },
      get renderOverlay(){ return renderOverlay; },
      get renderSprite(){ return renderSprite; },
      get resFor(){ return resFor; },
      get rnd(){ return rnd; },
      get roomDir(){ return roomDir; },
      get rootH(){ return rootH; },
      get rootT(){ return rootT; },
      get rotP(){ return rotP; },
      get rowV(){ return rowV; },
      get rsnTop(){ return rsnTop; },
      get sArea(){ return sArea; },
      get sLab(){ return sLab; },
      get save(){ return save; },
      get sayIt(){ return sayIt; },
      get sayV(){ return sayV; },
      get sc1(){ return sc1; },
      get sc2(){ return sc2; },
      get sc3(){ return sc3; },
      get sc4(){ return sc4; },
      get sc5(){ return sc5; },
      get scName(){ return scName; },
      get scU(){ return scU; },
      get sceneAt(){ return sceneAt; },
      get sceneRaw(){ return sceneRaw; },
      get seg(){ return seg; },
      get setTab(){ return setTab; },
      get sgmC(){ return sgmC; },
      get shardEdge(){ return shardEdge; },
      get shuffle(){ return shuffle; },
      get sideEqual(){ return sideEqual; },
      get sideHalve(){ return sideHalve; },
      get sideLine(){ return sideLine; },
      get sideThree(){ return sideThree; },
      get sideTilt(){ return sideTilt; },
      get sinD(){ return sinD; },
      get stepsEqual(){ return stepsEqual; },
      get stepsHalve(){ return stepsHalve; },
      get stepsName(){ return stepsName; },
      get stepsTangent(){ return stepsTangent; },
      get stepsThree(){ return stepsThree; },
      get stepsTour(){ return stepsTour; },
      get stepsUse(){ return stepsUse; },
      get sub2(){ return sub2; },
      get tankSvg(){ return tankSvg; },
      get tentSvg(){ return tentSvg; },
      get tickS(){ return tickS; },
      get tipOf(){ return tipOf; },
      get topHs(){ return topHs; },
      get topRes(){ return topRes; },
      get topSig(){ return topSig; },
      get trip(){ return trip; },
      get tsp(){ return tsp; },
      get txS(){ return txS; },
      get txW(){ return txW; },
      get visLen(){ return visLen; },
      get vs(){ return vs; },
      get wordS(){ return wordS; },
      get worldOf(){ return worldOf; },
      get wrongRs(){ return wrongRs; }
  };
})(HOOK);
ENG.fta = (function(HOOK){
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
     MATHS (DOM-free): numbers as they are written, points and polygons.
     Model points are [x, y] with y up.
     ===================================================================== */
  const D2R = Math.PI / 180;
  const sinD = a => Math.sin(a * D2R), cosD = a => Math.cos(a * D2R);
  const acosD = x => Math.acos(clamp(x, -1, 1)) / D2R;
  const isInt = x => Math.abs(x - Math.round(x)) < 1e-9;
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
  const fx = (x, dp) => {
    const t = Math.abs(x).toFixed(dp), [ip, d] = t.split(".");
    const g = ip.length >= 5 ? ip.replace(/\B(?=(\d{3})+(?!\d))/g, "\u202F") : ip;
    return (x < 0 && +t !== 0 ? MINUS : "") + g + (d ? "." + d : "");
  };

  /* ---------------- points ---------------- */
  const add2 = (p, q) => [p[0] + q[0], p[1] + q[1]], sub2 = (p, q) => [p[0] - q[0], p[1] - q[1]], mul2 = (p, k) => [p[0] * k, p[1] * k];
  const dot2 = (p, q) => p[0] * q[0] + p[1] * q[1], cross2 = (p, q) => p[0] * q[1] - p[1] * q[0];
  const norm = v => { const l = Math.hypot(v[0], v[1]) || 1; return [v[0] / l, v[1] / l]; };
  const mid = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
  const dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
  const lerp2 = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
  const cenOf = pts => [pts.reduce((s, p) => s + p[0], 0) / pts.length, pts.reduce((s, p) => s + p[1], 0) / pts.length];
  const rotP = (p, deg) => { const a = deg * D2R, c = Math.cos(a), s = Math.sin(a); return [p[0] * c - p[1] * s, p[0] * s + p[1] * c]; };

  /* ---------------- figures ---------------- */
  function sArea(P){ let s = 0; for(let i = 0; i < P.length; i++){ const p = P[i], q = P[(i + 1) % P.length]; s += p[0] * q[1] - q[0] * p[1]; } return s / 2; }
  /* the angle inside the figure at each corner, in degrees */
  function anglesOf(P){
    const n = P.length, s = sArea(P) >= 0 ? 1 : -1;
    return P.map((p, i) => {
      const v1 = sub2(P[(i + n - 1) % n], p), v2 = sub2(P[(i + 1) % n], p);
      let a = Math.atan2(cross2(v2, v1), dot2(v2, v1)) / D2R * s;
      if(a < 0) a += 360;
      return a;
    });
  }

  /* ---------------- maths as HTML ---------------- */
  const NUM = s => `<span class="num">${s}</span>`;
  const LV = (t, cls) => `<i class="lv${cls ? " " + cls : ""}">${t}</i>`;
  const PT = s => `<span class="pt">${s}</span>`;
  const ANG = s => `<span class="nw">∠${PT(s)}</span>`;
  const TRI = s => `<span class="nw">△${PT(s)}</span>`;
  const DG = v => `${NUM(vs(v))}°`;
  const SQ = x => `<span class="nw">${x}<span class="sp">2</span></span>`;
  const RAD = x => `<span class="rad"><svg class="rsv" viewBox="0 0 10 24" preserveAspectRatio="none" aria-hidden="true"><path d="M.6 14.5 2.6 13 5.4 22.5 9.6 .9"/></svg><span class="rx">${x}</span></span>`;
  /* equations and measurements in a sentence don't break across lines */
  const NB = s => s.replace(/\([\da-z +−]{1,12}\)/g, m => m.replace(/ /g, "\u00a0")).replace(/\)°/g, ")\u2060°").replace(/ ([=≈⊥∥]) /g, "\u00a0$1\u00a0").replace(/(\d) (cm|m|km)\b/g, "$1\u00a0$2");
  const SENT = t => ({ sent:NB(t) });
  const ANSL = h => ({ h, ans:true });
  const ANSS = t => ({ sent:t, ans:true });
  /* a name in the working: x, y, r (italic, pink), ∠ABC, or AB */
  const NAMEH = nm => /^[a-z]$/.test(nm) ? LV(nm, "cUnk") : nm.startsWith("∠") ? ANG(nm.slice(1)) : /^[A-Z]+$/.test(nm) ? PT(nm) : nm;

  /* =====================================================================
     MATHS FOR THIS TOOL (DOM-free): the circle core (the same as Find the Centre's, with arcs added), the reasons, the figures that
     ask for an angle with their chains of reasoning, and the questions.
     The centre O is at [0, 0] and the radius is 1. A position on the circle is an angle in degrees, anticlockwise from the right.
     A quiz or worksheet can cut this section (it uses only the geometry core above).
     ===================================================================== */
  /* CIRCLE CORE */
  const dirV = a => [cosD(a), sinD(a)];
  const hdg = v => Math.atan2(v[1], v[0]) / D2R;
  const angN = a => { a %= 360; if(a > 180) a -= 360; if(a <= -180) a += 360; return a; };
  const O0 = [0, 0];
  /* the point on the circle (centre O, radius r) at angle a */
  const onC = (a, r) => mul2(dirV(a), r == null ? 1 : r);
  /* a turn as a number from 0 up to 360 */
  const md = x => ((x % 360) + 360) % 360;
  /* the arc that ∠APB stands on: from a to b (or b to a), the one p is not on. [start, end], anticlockwise */
  function arcNot(a, b, p){ const w = md(b - a); return md(p - a) < w ? [b, b + md(a - b)] : [a, a + w]; }
  const arcW = r => r[1] - r[0];
  /* the angle at the circumference standing on that arc: half of the angle at the centre */
  const insA = (a, b, p) => arcW(arcNot(a, b, p)) / 2;
  /* where two chords meet */
  function meetP(A, C, B, D){ const u = sub2(C, A), v = sub2(D, B), t = cross2(sub2(B, A), v) / cross2(u, v); return add2(A, mul2(u, t)); }

  /* ---------------- the reasons, in NSW wording ----------------
     t = the name (on the choice chips), full = the fact itself, w(p) = how it is written beside a line of working. */
  const RS = {
    cc:{ t:"angle at the centre is twice the angle at the circumference", full:"The angle at the centre is twice the angle at the circumference standing on the same arc.", w:() => "angle at the centre is twice the angle at the circumference standing on the same arc" },
    same:{ t:"angles standing on the same arc", full:"Angles at the circumference standing on the same arc are equal.", w:p => `angles standing on the same arc${p.arc ? " " + p.arc : ""}` },
    semi:{ t:"angle in a semicircle", full:"An angle in a semicircle is a right angle.", w:() => "angle in a semicircle" },
    cyc:{ t:"opposite angles of a cyclic quadrilateral", full:"Opposite angles of a cyclic quadrilateral are supplementary: they add to 180°.", w:() => "opposite angles of a cyclic quadrilateral" },
    cycE:{ t:"exterior angle of a cyclic quadrilateral", full:"An exterior angle of a cyclic quadrilateral is equal to the interior opposite angle.", w:() => "exterior angle of a cyclic quadrilateral" },
    iso:{ t:"isosceles triangle", full:"The base angles of an isosceles triangle are equal.", w:p => `base angles of isosceles △${p.tri}, ${p.eq}` },
    tri:{ t:"angle sum of a triangle", full:"The angles of a triangle add to 180°.", w:p => `angle sum of △${p.tri}` },
    triE:{ t:"exterior angle of a triangle", full:"An exterior angle of a triangle equals the sum of the two opposite interior angles.", w:p => `exterior angle of △${p.tri}` },
    point:{ t:"angles at a point", full:"Angles at a point add to 360°.", w:() => "angles at a point" },
    line:{ t:"angles on a straight line", full:"Angles on a straight line add to 180°.", w:() => "angles on a straight line" },
    alt:{ t:"alternate angles, parallel lines", full:"Alternate angles are equal when the lines are parallel.", w:p => `alternate angles, ${p.par}` },
    pyth:{ t:"Pythagoras’ theorem", full:"The square on the hypotenuse equals the sum of the squares on the other two sides.", w:() => "Pythagoras’ theorem" }
  };
  /* the wrong reasons to offer beside each */
  const CONF = { cc:["same", "semi", "cyc"], same:["cc", "cyc", "iso"], semi:["same", "cyc", "tri"], cyc:["same", "cc", "line"], cycE:["cyc", "triE", "same"], iso:["same", "tri", "cc"], tri:["cyc", "point", "iso"],
    triE:["line", "tri", "cc"], point:["cyc", "cc", "line"], line:["cyc", "point", "tri"], alt:["same", "cyc", "iso"], pyth:["tri", "cc", "same"] };
  /* a reason that would be true as well isn't offered as a wrong one: an angle of an isosceles triangle found from the angle
     between its equal sides (or the other way) needs both the equal base angles and the angle sum */
  const clashR = (c, R, k) => {
    if(!((c.r === "tri" && k === "iso") || (c.r === "iso" && k === "tri"))) return false;
    const A = R.fig && R.fig.ang[c.key], P = R.fig && R.fig.pts, at = n => P[n] || [0, 0];
    if(!A || A.ref) return false;
    if(c.r === "iso"){ const u = (c.uses || []).map(x => R.fig.ang[x]).find(Boolean); return !!u && Math.abs(u.val - A.val) > 1e-6; }
    const s = [[A.v, A.a], [A.v, A.b], [A.a, A.b]].map(([m, n]) => dist(at(m), at(n))), e = 1e-6 * Math.max(...s);
    return Math.abs(s[0] - s[1]) < e || Math.abs(s[0] - s[2]) < e || Math.abs(s[1] - s[2]) < e;
  };
  const wrongRs = (c, R) => [...new Set(CONF[c.r].filter(k => !clashR(c, R, k)).concat(["point", "line", "semi"]))].filter(k => k !== c.r && !clashR(c, R, k));
  const reasonText = (r, p) => RS[r].w(p || {});

  /* ---------------- figures that ask for an angle (or a length) ----------------
     Each maker returns
       fig = { r, pts:{A:[x, y]}, lab:[names shown], segs:[[a, b, {c, at, ext}]], tick:[[a, b, n, at]], par:[[a, b]], ra:[[v, a, b, at]],
               ang:{ key:{ v, a, b, val, show:"given"|"x"|"find", name, at, ref, rr, txt, raOnly } }, len:{ key:{ a, b, away, val, u, show, name } } }
       chain = [{ key, name, val, u, r, p, opts, ok, lines, tip, title, uses, arc:[[a, b, not]] }]
     at = the chain step that brings it in. ref = the reflex angle. rr = the size of its mark. txt = an angle written with x.
     arc = the arc this step uses, lit up: from a to b, the one that the point "not" is not on. Every figure is to scale. */
  const ring = o => { const P = { O:O0 }; Object.keys(o).forEach(n => { P[n] = onC(o[n]); }); return P; };
  const X_ = () => LV("x", "cUnk");
  const drawSt = o => Object.assign({ draw:true, q:"What should we draw in?", title:"Draw in a radius", full:"", uses:[] }, o);
  const CEN = "O is the centre of the circle.";
  const HALF = (nm, v) => `${nm} = ½ × ${DG(v)} = ${DG(v / 2)}${WHY(reasonText("cc"))}`;
  const DBL = (nm, v) => `${nm} = 2 × ${DG(v)} = ${DG(2 * v)}${WHY(reasonText("cc"))}`;

  /* the centre and the circumference: q.v = the angle at the centre, a = where A is, c = where C is */
  function figCC(q){
    const { v, a, c, find } = q, pts = ring({ A:a, B:a + v, C:c });
    const fig = { r:1, pts, lab:["O", "A", "B", "C"], segs:[["O", "A", { c:"rad" }], ["O", "B", { c:"rad" }], ["C", "A", { c:"ch" }], ["C", "B", { c:"ch" }]], tick:[], ra:[], len:{},
      ang:{ O:{ v:"O", a:"A", b:"B", val:v, show:find === "O" ? "x" : "given", name:"x" }, C:{ v:"C", a:"A", b:"B", val:v / 2, show:find === "C" ? "x" : "given", name:"x" } } };
    const arc = [["A", "B", "C"]];
    const chain = [find === "C"
      ? { key:"C", name:"x", val:v / 2, u:"°", r:"cc", uses:["O"], title:"x", arc, lines:[HALF(X_(), v)], tip:`∠AOB and ∠ACB both stand on the arc AB. The angle at the centre is twice the angle at the circumference, so x = ½ × ${v}° = ${vs(v / 2)}°.` }
      : { key:"O", name:"x", val:v, u:"°", r:"cc", uses:["C"], title:"x", arc, lines:[DBL(X_(), v / 2)], tip:`∠AOB and ∠ACB both stand on the arc AB. The angle at the centre is twice the angle at the circumference, so x = 2 × ${vs(v / 2)}° = ${v}°.` }];
    return { fig, chain, words:`${CEN} ${find === "C" ? `∠AOB = ${v}°.` : `∠ACB = ${vs(v / 2)}°.`}`, ask:"Find x.", find:[find] };
  }
  /* a base angle of △OAB is known */
  function figIso(q){
    const { v, a, c } = q, b = (180 - v) / 2, pts = ring({ A:a, B:a + v, C:c }), p1 = { tri:"OAB", eq:"OA = OB" };
    const fig = { r:1, pts, lab:["O", "A", "B", "C"], segs:[["O", "A", { c:"rad" }], ["O", "B", { c:"rad" }], ["A", "B", { c:"ch" }], ["C", "A", { c:"ch" }], ["C", "B", { c:"ch" }]], tick:[], ra:[], len:{},
      ang:{ OAB:{ v:"A", a:"O", b:"B", val:b, show:"given" }, OBA:{ v:"B", a:"O", b:"A", val:b, show:"find", name:"∠OBA" }, AOB:{ v:"O", a:"A", b:"B", val:v, show:"find", name:"∠AOB" }, C:{ v:"C", a:"A", b:"B", val:v / 2, show:"x", name:"x" } } };
    const chain = [
      { key:"OBA", name:"∠OBA", val:b, u:"°", r:"iso", p:p1, uses:["OAB"], title:"∠OBA", lines:[`${ANG("OBA")} = ${DG(b)}${WHY(reasonText("iso", p1))}`], tip:`OA and OB are radii, so △OAB is isosceles: ∠OBA = ∠OAB = ${vs(b)}°.` },
      { key:"AOB", name:"∠AOB", val:v, u:"°", r:"tri", p:p1, uses:["OAB", "OBA"], title:"∠AOB", lines:[`${ANG("AOB")} = 180° − 2 × ${DG(b)} = ${DG(v)}${WHY(reasonText("tri", p1))}`], tip:`∠AOB = 180° − ${vs(b)}° − ${vs(b)}° = ${v}°.` },
      { key:"C", name:"x", val:v / 2, u:"°", r:"cc", uses:["AOB"], title:"x", arc:[["A", "B", "C"]], lines:[HALF(X_(), v)], tip:`∠AOB and x stand on the same arc AB, so x is half of ∠AOB: x = ½ × ${v}° = ${vs(v / 2)}°.` }];
    return { fig, chain, words:`${CEN} ∠OAB = ${vs(b)}°.`, ask:"Find x.", find:["C"] };
  }
  /* C on the minor arc: the reflex angle */
  function figRefl(q){
    const { v, a, c, find } = q, w = 360 - v, h = w / 2, pts = ring({ A:a, B:a + v, C:c }), arc = [["A", "B", "C"]];
    const fig = { r:1, pts, lab:["O", "A", "B", "C"], segs:[["O", "A", { c:"rad" }], ["O", "B", { c:"rad" }], ["C", "A", { c:"ch" }], ["C", "B", { c:"ch" }]], tick:[], ra:[], len:{},
      ang:{ AOB:{ v:"O", a:"A", b:"B", val:v, show:find === "O" ? "x" : "given", name:"x", rr:1.12 }, R:{ v:"O", a:"A", b:"B", val:w, ref:true, show:"find", name:"reflex ∠AOB", rr:1.18 }, C:{ v:"C", a:"A", b:"B", val:h, show:find === "C" ? "x" : "given", name:"x" } } };
    const RF = `reflex ${ANG("AOB")}`;
    const chain = find === "C" ? [
      { key:"R", name:"reflex ∠AOB", val:w, u:"°", r:"point", uses:["AOB"], title:"The reflex angle", lines:[`${RF} = 360° − ${DG(v)} = ${DG(w)}${WHY(reasonText("point"))}`], tip:`Follow the arms of ∠ACB to the arc: it stands on the major arc AB. The angle at the centre standing on that arc is the reflex angle: 360° − ${v}° = ${w}°.`, arc },
      { key:"C", name:"x", val:h, u:"°", r:"cc", uses:["R"], title:"x", arc, lines:[HALF(X_(), w)], tip:`x is half of the reflex angle: x = ½ × ${w}° = ${vs(h)}°. It must be obtuse, because it stands on a major arc.` }]
    : [
      { key:"R", name:"reflex ∠AOB", val:w, u:"°", r:"cc", uses:["C"], title:"The reflex angle", arc, lines:[DBL(RF, h)], tip:`∠ACB stands on the major arc AB. So twice ∠ACB is the reflex angle at the centre: 2 × ${vs(h)}° = ${w}°.` },
      { key:"AOB", name:"x", val:v, u:"°", r:"point", uses:["R"], title:"x", lines:[`${X_()} = 360° − ${DG(w)} = ${DG(v)}${WHY(reasonText("point"))}`], tip:`x and the reflex angle make a full turn: x = 360° − ${w}° = ${v}°.` }];
    return { fig, chain, words:`${CEN} ${find === "C" ? `∠AOB = ${v}°.` : `∠ACB = ${vs(h)}°.`}`, ask:"Find x.", find:[find === "C" ? "C" : "AOB"] };
  }
  /* an arrowhead: OA, OB, and base angles p at A and q at B */
  function figArrow(q){
    const { p, s, c } = q, h = p + s, pts = ring({ C:c, A:c + 180 - 2 * p, B:c - 180 + 2 * s });
    const p1 = { tri:"OAC", eq:"OA = OC" }, p2 = { tri:"OBC", eq:"OB = OC" };
    const back = q.find === "B";
    const fig = { r:1, pts, lab:["O", "A", "B", "C"], segs:[["O", "A", { c:"rad" }], ["O", "B", { c:"rad" }], ["C", "A", { c:"ch" }], ["C", "B", { c:"ch" }], ["O", "C", { c:"rad", at:0 }]], tick:[], ra:[], len:{},
      ang:{ OAC:{ v:"A", a:"O", b:"C", val:p, show:"given" }, OBC:{ v:"B", a:"O", b:"C", val:s, show:back ? "x" : "given", name:"x" }, OCA:{ v:"C", a:"O", b:"A", val:p, show:"find", name:"∠OCA", rr:1.25 }, OCB:{ v:"C", a:"O", b:"B", val:s, show:"find", name:"∠OCB", rr:1.25 }, AOB:{ v:"O", a:"A", b:"B", val:2 * h, show:back ? "given" : "x", name:"x" } } };
    const draw = drawSt({ sayT:"A radius to C makes two isosceles triangles.", opts:[["rad", "the radius OC"], ["tan", "a tangent at C"], ["cho", "the chord AB"], ["per", "the perpendicular from O to CA"]], ok:"rad", tip:"Draw in the radius OC. Now △OAC and △OBC are both isosceles.", lines:[SENT("Draw in the radius OC")] });
    const isoA = { key:"OCA", name:"∠OCA", val:p, u:"°", r:"iso", p:p1, uses:["OAC"], title:"∠OCA", lines:[`${ANG("OCA")} = ${DG(p)}${WHY(reasonText("iso", p1))}`], tip:`OA = OC, so △OAC is isosceles: ∠OCA = ∠OAC = ${p}°.` };
    const arc = [["A", "B", "C"]];
    const chain = back ? [draw, isoA,
      { key:"OCB", name:"∠OCB", val:s, u:"°", r:"cc", uses:["AOB", "OCA"], title:"∠OCB", arc, lines:[`${ANG("ACB")} = ½ × ${DG(2 * h)} = ${DG(h)}${WHY(reasonText("cc"))}`, `${ANG("OCB")} = ${DG(h)} − ${DG(p)} = ${DG(s)}`], tip:`∠ACB is half of ∠AOB: ${h}°. Take away ∠OCA: ∠OCB = ${h}° − ${p}° = ${s}°.` },
      { key:"OBC", name:"x", val:s, u:"°", r:"iso", p:p2, uses:["OCB"], title:"x", lines:[`${X_()} = ${ANG("OCB")} = ${DG(s)}${WHY(reasonText("iso", p2))}`], tip:`OB = OC, so △OBC is isosceles: x = ∠OCB = ${s}°.` }]
    : [draw, isoA,
      { key:"OCB", name:"∠OCB", val:s, u:"°", r:"iso", p:p2, uses:["OBC"], title:"∠OCB", lines:[`${ANG("OCB")} = ${DG(s)}${WHY(reasonText("iso", p2))}`], tip:`The same way, OB = OC, so ∠OCB = ∠OBC = ${s}°.` },
      { key:"AOB", name:"x", val:2 * h, u:"°", r:"cc", uses:["OCA", "OCB"], title:"x", arc, lines:[`${ANG("ACB")} = ${DG(p)} + ${DG(s)} = ${DG(h)}`, DBL(X_(), h)], tip:`∠ACB = ${p}° + ${s}° = ${h}°. x stands on the same arc AB, at the centre, so x = 2 × ${h}° = ${2 * h}°.` }];
    return { fig, chain, words:`${CEN} ∠OAC = ${p}° and ${back ? `∠AOB = ${2 * h}°` : `∠OBC = ${s}°`}.`, ask:"Find x.", find:[back ? "OBC" : "AOB"] };
  }
  /* the bow tie: chords AC and BD cross at E. w = the arcs AB, BC, CD, DA */
  const fourAt = (w, rot) => ({ A:rot, B:rot + w[0], C:rot + w[0] + w[1], D:rot + w[0] + w[1] + w[2] });
  function figBow(q){
    const w = q.w, pts = ring(fourAt(w, q.rot)), p = w[1] / 2, s = w[3] / 2, m = 180 - p - s, two = q.find === "two";
    pts.E = meetP(pts.A, pts.C, pts.B, pts.D);
    const fig = { r:1, pts, lab:["A", "B", "C", "D"].concat(two ? [] : ["E"]), segs:[["A", "B", { c:"ch" }], ["D", "C", { c:"ch" }], ["A", "C", { c:"ch" }], ["B", "D", { c:"ch" }]], tick:[], ra:[], len:{}, noO:true,
      ang:two ? { BAC:{ v:"A", a:"B", b:"C", val:p, show:"given" }, ABD:{ v:"B", a:"A", b:"D", val:s, show:"given" }, x:{ v:"D", a:"B", b:"C", val:p, show:"x", name:"x" }, y:{ v:"C", a:"A", b:"D", val:s, show:"x", name:"y" } }
        : { BAC:{ v:"A", a:"B", b:"C", val:p, show:"given" }, DEC:{ v:"E", a:"D", b:"C", val:m, show:"given" }, BDC:{ v:"D", a:"B", b:"C", val:p, show:"find", name:"∠BDC" }, x:{ v:"C", a:"A", b:"D", val:s, show:"x", name:"x" } } };
    const line = (nm, eq, v, arc) => `${nm} = ${ANG(eq)} = ${DG(v)}${WHY(reasonText("same", { arc }))}`;
    if(two) return { fig, chain:[
      { key:"x", name:"x", val:p, u:"°", r:"same", uses:["BAC"], title:"x", arc:[["B", "C", "A"]], lines:[line(X_(), "BAC", p, "BC")], tip:`Follow the arms of x to the arc: it stands on the arc BC. So does ∠BAC. So x = ${vs(p)}°.` },
      { key:"y", name:"y", val:s, u:"°", r:"same", uses:["ABD"], title:"y", arc:[["A", "D", "B"]], lines:[line(LV("y", "cUnk"), "ABD", s, "AD")], tip:`y stands on the arc AD. So does ∠ABD. So y = ${vs(s)}°.` }],
      words:`A, B, C and D are points on a circle. ∠BAC = ${vs(p)}° and ∠ABD = ${vs(s)}°.`, ask:"Find x and y.", find:["x", "y"] };
    const p1 = { tri:"DEC" };
    return { fig, chain:[
      { key:"BDC", name:"∠BDC", val:p, u:"°", r:"same", uses:["BAC"], title:"∠BDC", arc:[["B", "C", "A"]], lines:[line(ANG("BDC"), "BAC", p, "BC")], tip:`∠BDC stands on the arc BC. So does ∠BAC. So ∠BDC = ${vs(p)}°.` },
      { key:"x", name:"x", val:s, u:"°", r:"tri", p:p1, uses:["BDC", "DEC"], title:"x", lines:[`${X_()} = 180° − ${DG(m)} − ${DG(p)} = ${DG(s)}${WHY(reasonText("tri", p1))}`], tip:`In △DEC the angles add to 180°: x = 180° − ${vs(m)}° − ${vs(p)}° = ${vs(s)}°.` }],
      words:`A, B, C and D are points on a circle. AC and BD cross at E. ∠BAC = ${vs(p)}° and ∠DEC = ${vs(m)}°.`, ask:"Find x.", find:["x"] };
  }
  /* a triangle in a semicircle. g = ∠CAB */
  const DIA = "AB is a diameter";
  const semiC = (o) => Object.assign({ key:"ACB", name:"∠ACB", val:90, u:"°", r:"semi", uses:[], title:"∠ACB", arc:[["A", "B", "C"]], lines:[`${ANG("ACB")} = 90°${WHY(reasonText("semi"))}`], tip:"AB is a diameter, so ∠ACB stands on a semicircle. Half of 180° is 90°: ∠ACB is a right angle." }, o || {});
  function figSemi(q){
    const g = q.g, s = 90 - g, up = q.up ? 1 : -1, pts = ring({ A:q.rot + 180, B:q.rot, C:q.rot + up * 2 * g }), p1 = { tri:"ABC" };
    const fig = { r:1, pts, lab:["O", "A", "B", "C"], segs:[["A", "B", { c:"ch" }], ["A", "C", { c:"ch" }], ["C", "B", { c:"ch" }]], tick:[], ra:[], len:{}, dia:true,
      ang:{ CAB:{ v:"A", a:"C", b:"B", val:g, show:"given" }, ACB:{ v:"C", a:"A", b:"B", val:90, show:"find", name:"∠ACB", raOnly:true }, x:{ v:"B", a:"C", b:"A", val:s, show:"x", name:"x" } } };
    return { fig, chain:[semiC(), { key:"x", name:"x", val:s, u:"°", r:"tri", p:p1, uses:["CAB"], title:"x", lines:[`${X_()} = 180° − 90° − ${DG(g)} = ${DG(s)}${WHY(reasonText("tri", p1))}`], tip:`In △ABC the angles add to 180°: x = 180° − 90° − ${vs(g)}° = ${vs(s)}°.` }],
      words:`AB is a diameter of the circle, centre O. ∠CAB = ${vs(g)}°.`, ask:"Find x.", find:["x"] };
  }
  /* the same, with a point D on the other side: the diameter, then the same arc */
  function figSemiD(q){
    const g = q.g, s = 90 - g, pts = ring({ A:q.rot + 180, B:q.rot, C:q.rot + 2 * s, D:q.d }), p1 = { tri:"ABC" };
    const fig = { r:1, pts, lab:["O", "A", "B", "C", "D"], segs:[["A", "B", { c:"ch" }], ["A", "C", { c:"ch" }], ["C", "B", { c:"ch" }], ["D", "B", { c:"ch" }], ["D", "C", { c:"ch" }]], tick:[], ra:[], len:{}, dia:true,
      ang:{ ABC:{ v:"B", a:"A", b:"C", val:g, show:"given" }, ACB:{ v:"C", a:"A", b:"B", val:90, show:"find", name:"∠ACB", raOnly:true }, CAB:{ v:"A", a:"C", b:"B", val:s, show:"find", name:"∠CAB" }, x:{ v:"D", a:"B", b:"C", val:s, show:"x", name:"x" } } };
    return { fig, chain:[semiC(), { key:"CAB", name:"∠CAB", val:s, u:"°", r:"tri", p:p1, uses:["ABC"], title:"∠CAB", lines:[`${ANG("CAB")} = 180° − 90° − ${DG(g)} = ${DG(s)}${WHY(reasonText("tri", p1))}`], tip:`In △ABC: ∠CAB = 180° − 90° − ${vs(g)}° = ${vs(s)}°.` },
      { key:"x", name:"x", val:s, u:"°", r:"same", uses:["CAB"], title:"x", arc:[["B", "C", "D"]], lines:[`${X_()} = ${ANG("CAB")} = ${DG(s)}${WHY(reasonText("same", { arc:"BC" }))}`], tip:`x stands on the arc BC. So does ∠CAB. So x = ${vs(s)}°.` }],
      words:`AB is a diameter of the circle, centre O. ∠ABC = ${vs(g)}°.`, ask:"Find x.", find:["x"] };
  }
  const isSq = n => isInt(Math.sqrt(n));
  const rootH = (n, u) => isSq(n) ? `${NUM(vs(Math.sqrt(n)))}${UN(u)}` : `${RAD(NUM(vs(n)))} ≈ ${NUM(fx(Math.sqrt(n), 2))}${UN(u)}`;
  const rootT = (n, u) => isSq(n) ? `${vs(Math.sqrt(n))} ${u}` : `√${vs(n)} ≈ ${fx(Math.sqrt(n), 2)} ${u}`;
  /* lengths in a semicircle: AC = m, CB = n, the diameter AB = d */
  function figSemiL(q){
    const { m, n, d, find } = q, u = "cm", th = Math.atan2(n, m) / D2R, pts = { O:O0, A:onC(q.rot + 180, d / 2), B:onC(q.rot, d / 2), C:onC(q.rot + 2 * th, d / 2) };
    const L = (a, b, away, val, k) => ({ a, b, away, val, u, show:find === k ? "x" : "given", name:"x", whole:false });
    const fig = { r:d / 2, pts, lab:["O", "A", "B", "C"], segs:[["A", "B", { c:"ch" }], ["A", "C", { c:"ch" }], ["C", "B", { c:"ch" }]], tick:[], ra:[], dia:true, ang:{ ACB:{ v:"C", a:"A", b:"B", val:90, show:"find", name:"∠ACB", raOnly:true } },
      len:{ AC:L("A", "C", "B", m, "AC"), CB:L("C", "B", "A", n, "CB"), AB:Object.assign(L("A", "B", "C", d, "AB"), { off:.7 }) } };
    const k2 = find === "AB" ? m * m + n * n : d * d - m * m, nm = find;
    const lines = find === "AB" ? [`${SQ(PT("AB"))} = ${SQ(NUM(vs(m)))} + ${SQ(NUM(vs(n)))} = ${NUM(vs(k2))}${WHY(reasonText("pyth"))}`, `${PT("AB")} = ${rootH(k2, u)}`]
      : [`${SQ(PT(nm))} = ${SQ(NUM(vs(d)))} − ${SQ(NUM(vs(m)))} = ${NUM(vs(k2))}${WHY(reasonText("pyth"))}`, `${PT(nm)} = ${rootH(k2, u)}`];
    return { fig, chain:[semiC(), { key:find, name:find, val:Math.sqrt(k2), u, r:"pyth", uses:Object.keys(fig.len).filter(k => k !== find), title:find, lines, tip:find === "AB" ? `△ACB is right-angled at C, so AB is the hypotenuse: AB² = ${vs(m)}² + ${vs(n)}² = ${vs(k2)}, so AB = ${rootT(k2, u)}.` : `△ACB is right-angled at C, so AB is the hypotenuse: CB² = ${vs(d)}² − ${vs(m)}² = ${vs(k2)}, so CB = ${rootT(k2, u)}.` }],
      words:`AB is a diameter of the circle, centre O. AC = ${vs(m)} cm and ${find === "AB" ? `CB = ${vs(n)} cm` : `AB = ${vs(d)} cm`}.`, ask:find === "AB" ? "Find the length of the diameter AB." : "Find the length of CB.", find:[find] };
  }
  /* opposite angles of a cyclic quadrilateral */
  const quadSegs = [["A", "B", { c:"ch" }], ["B", "C", { c:"ch" }], ["C", "D", { c:"ch" }], ["D", "A", { c:"ch" }]];
  const quadA = w => ({ A:(w[1] + w[2]) / 2, B:(w[2] + w[3]) / 2, C:(w[3] + w[0]) / 2, D:(w[0] + w[1]) / 2 });
  /* the angles of ABCD from where its corners are */
  const angQ = P => quadA([P[1] - P[0], P[2] - P[1], P[3] - P[2], 360 - P[3] + P[0]]);
  const OPPL = (nm, v) => `${nm} = 180° − ${DG(v)} = ${DG(180 - v)}${WHY(reasonText("cyc"))}`;
  function figOpp(q){
    const w = q.w, a = quadA(w), pts = ring(fourAt(w, q.rot)), Y = LV("y", "cUnk");
    const fig = { r:1, pts, lab:["A", "B", "C", "D"], segs:quadSegs.slice(), tick:[], ra:[], len:{}, noO:true,
      ang:{ A:{ v:"A", a:"B", b:"D", val:a.A, show:"given" }, B:{ v:"B", a:"A", b:"C", val:a.B, show:"given" }, x:{ v:"C", a:"B", b:"D", val:a.C, show:"x", name:"x" }, y:{ v:"D", a:"C", b:"A", val:a.D, show:"x", name:"y" } } };
    return { fig, chain:[
      { key:"x", name:"x", val:a.C, u:"°", r:"cyc", uses:["A"], title:"x", lines:[OPPL(X_(), a.A)], tip:`All four corners are on the circle, so ABCD is cyclic. x is opposite ∠A: x = 180° − ${vs(a.A)}° = ${vs(a.C)}°.` },
      { key:"y", name:"y", val:a.D, u:"°", r:"cyc", uses:["B"], title:"y", lines:[OPPL(Y, a.B)], tip:`y is opposite ∠B: y = 180° − ${vs(a.B)}° = ${vs(a.D)}°.` }],
      words:`ABCD is a cyclic quadrilateral. ∠BAD = ${vs(a.A)}° and ∠ABC = ${vs(a.B)}°.`, ask:"Find x and y.", find:["x", "y"] };
  }
  /* the exterior angle: CD produced to E */
  function figExt(q){
    const w = q.w, a = quadA(w), pts = ring(fourAt(w, q.rot)), back = q.find === "B";
    pts.E = add2(pts.D, mul2(norm(sub2(pts.D, pts.C)), .62));
    const fig = { r:1, pts, lab:["A", "B", "C", "D", "E"], segs:quadSegs.concat([["D", "E", { c:"ink" }]]), tick:[], ra:[], len:{}, noO:true,
      ang:{ E:{ v:"D", a:"A", b:"E", val:a.B, show:back ? "given" : "x", name:"x" }, B:{ v:"B", a:"A", b:"C", val:a.B, show:back ? "x" : "given", name:"x" }, A:{ v:"A", a:"B", b:"D", val:a.A, show:"given" }, C:{ v:"C", a:"B", b:"D", val:a.C, show:"x", name:"y" } } };
    const k = back ? "B" : "E";
    return { fig, chain:[
      { key:k, name:"x", val:a.B, u:"°", r:"cycE", uses:[back ? "E" : "B"], title:"x", lines:[`${X_()} = ${ANG(back ? "ADE" : "ABC")} = ${DG(a.B)}${WHY(reasonText("cycE"))}`], tip:`∠ADE is an exterior angle of the cyclic quadrilateral. The interior angle opposite is ∠ABC. They are equal: x = ${vs(a.B)}°.` },
      { key:"C", name:"y", val:a.C, u:"°", r:"cyc", uses:["A"], title:"y", lines:[OPPL(LV("y", "cUnk"), a.A)], tip:`y is opposite ∠BAD: y = 180° − ${vs(a.A)}° = ${vs(a.C)}°.` }],
      words:`ABCD is a cyclic quadrilateral. CDE is a straight line. ∠BAD = ${vs(a.A)}° and ${back ? "∠ADE" : "∠ABC"} = ${vs(a.B)}°.`, ask:"Find x and y.", find:[k, "C"] };
  }
  /* a cyclic quadrilateral and the centre */
  function figCenQ(q){
    const w = q.w, a = quadA(w), pts = ring(fourAt(w, q.rot)), back = q.find === "O", v = 2 * a.A;
    const fig = { r:1, pts, lab:["O", "A", "B", "C", "D"], segs:quadSegs.concat([["O", "B", { c:"rad" }], ["O", "D", { c:"rad" }]]), tick:[], ra:[], len:{},
      ang:{ BOD:{ v:"O", a:"B", b:"D", val:v, show:back ? "x" : "given", name:"x" }, A:{ v:"A", a:"B", b:"D", val:a.A, show:back ? "find" : "x", name:back ? "∠BAD" : "x" }, C:{ v:"C", a:"B", b:"D", val:a.C, show:back ? "given" : "x", name:"y" } } };
    const arc = [["B", "D", "A"]], Y = LV("y", "cUnk");
    const chain = back ? [
      { key:"A", name:"∠BAD", val:a.A, u:"°", r:"cyc", uses:["C"], title:"∠BAD", lines:[OPPL(ANG("BAD"), a.C)], tip:`∠BAD is opposite ∠BCD in the cyclic quadrilateral ABCD: 180° − ${vs(a.C)}° = ${vs(a.A)}°.` },
      { key:"BOD", name:"x", val:v, u:"°", r:"cc", uses:["A"], title:"x", arc, lines:[DBL(X_(), a.A)], tip:`x and ∠BAD stand on the same arc BCD, so x = 2 × ${vs(a.A)}° = ${vs(v)}°.` }]
    : [{ key:"A", name:"x", val:a.A, u:"°", r:"cc", uses:["BOD"], title:"x", arc, lines:[HALF(X_(), v)], tip:`∠BOD and x stand on the same arc BCD, so x = ½ × ${vs(v)}° = ${vs(a.A)}°.` },
      { key:"C", name:"y", val:a.C, u:"°", r:"cyc", uses:["A"], title:"y", lines:[OPPL(Y, a.A)], tip:`y is opposite x in the cyclic quadrilateral ABCD: y = 180° − ${vs(a.A)}° = ${vs(a.C)}°.` }];
    return { fig, chain, words:`${CEN} A, B, C and D are on the circle. ${back ? `∠BCD = ${vs(a.C)}°.` : `∠BOD = ${vs(v)}°.`}`, ask:back ? "Find x." : "Find x and y.", find:back ? ["BOD"] : ["A", "C"] };
  }
  /* ---------------- tab 5: three steps, and algebra ---------------- */
  /* a diameter, then the angle sum, then opposite angles */
  function figDiaQ(q){
    const g = q.g, s = 90 - g, pts = ring({ A:q.rot + 180, B:q.rot, C:q.rot + 2 * g, D:q.rot + q.d }), p1 = { tri:"ABC" };
    const fig = { r:1, pts, lab:["O", "A", "B", "C", "D"], segs:quadSegs.concat([["A", "C", { c:"ch" }]]), tick:[], ra:[], len:{}, dia:true,
      ang:{ CAB:{ v:"A", a:"C", b:"B", val:g, show:"given" }, ACB:{ v:"C", a:"A", b:"B", val:90, show:"find", name:"∠ACB", raOnly:true }, ABC:{ v:"B", a:"A", b:"C", val:s, show:"find", name:"∠ABC" }, x:{ v:"D", a:"A", b:"C", val:90 + g, show:"x", name:"x" } } };
    return { fig, chain:[semiC(), { key:"ABC", name:"∠ABC", val:s, u:"°", r:"tri", p:p1, uses:["CAB"], title:"∠ABC", lines:[`${ANG("ABC")} = 180° − 90° − ${DG(g)} = ${DG(s)}${WHY(reasonText("tri", p1))}`], tip:`In △ABC: ∠ABC = 180° − 90° − ${vs(g)}° = ${vs(s)}°.` },
      { key:"x", name:"x", val:90 + g, u:"°", r:"cyc", uses:["ABC"], title:"x", lines:[OPPL(X_(), s)], tip:`ABCD is cyclic, and x is opposite ∠ABC: x = 180° − ${vs(s)}° = ${vs(90 + g)}°.` }],
      words:`AB is a diameter of the circle, centre O. ∠CAB = ${vs(g)}°.`, ask:"Find x.", find:["x"] };
  }
  /* AB = AD in a cyclic quadrilateral */
  function figIsoQ(q){
    const s = q.s, pts = ring({ A:q.rot, B:q.rot + s, C:q.rot + 180 + q.c, D:q.rot - s }), h = (360 - 2 * s) / 2, p1 = { tri:"ABD", eq:"AB = AD" };
    const fig = { r:1, pts, lab:["A", "B", "C", "D"], segs:quadSegs.concat([["B", "D", { c:"ch" }]]), tick:[["A", "B", 1], ["A", "D", 1]], ra:[], len:{}, noO:true,
      ang:{ C:{ v:"C", a:"B", b:"D", val:s, show:"given" }, A:{ v:"A", a:"B", b:"D", val:h, show:"find", name:"∠BAD" }, x:{ v:"B", a:"A", b:"D", val:s / 2, show:"x", name:"x" } } };
    return { fig, chain:[{ key:"A", name:"∠BAD", val:h, u:"°", r:"cyc", uses:["C"], title:"∠BAD", lines:[OPPL(ANG("BAD"), s)], tip:`ABCD is cyclic, and ∠BAD is opposite ∠BCD: 180° − ${vs(s)}° = ${vs(h)}°.` },
      { key:"x", name:"x", val:s / 2, u:"°", r:"iso", p:p1, uses:["A"], title:"x", lines:[`${X_()} = (180° − ${DG(h)}) ÷ 2 = ${DG(s / 2)}${WHY(reasonText("iso", p1))}`], tip:`AB = AD, so △ABD is isosceles and its base angles are equal: x = (180° − ${vs(h)}°) ÷ 2 = ${vs(s / 2)}°.` }],
      words:`ABCD is a cyclic quadrilateral with AB = AD. ∠BCD = ${vs(s)}°.`, ask:"Find x.", find:["x"] };
  }
  /* parallel chords and the centre */
  function figPar(q){
    const { m, n } = q, g = (180 - m - n) / 2, pts = ring({ A:90 + m, B:90 - m, D:270 - n, C:270 + n }), p2 = { tri:"OBC", eq:"OB = OC" }, p1 = { par:"AB ∥ DC" };
    const fig = { r:1, pts, lab:["O", "A", "B", "C", "D"], segs:[["A", "B", { c:"ch" }], ["D", "C", { c:"ch" }], ["B", "D", { c:"ch" }], ["B", "C", { c:"ch" }], ["O", "B", { c:"rad" }], ["O", "C", { c:"rad" }]], tick:[], ra:[], len:{}, par:[["A", "B"], ["D", "C"]],
      ang:{ ABD:{ v:"B", a:"A", b:"D", val:g, show:"given" }, BDC:{ v:"D", a:"B", b:"C", val:g, show:"find", name:"∠BDC" }, BOC:{ v:"O", a:"B", b:"C", val:2 * g, show:"find", name:"∠BOC" }, x:{ v:"C", a:"O", b:"B", val:90 - g, show:"x", name:"x" } } };
    return { fig, chain:[{ key:"BDC", name:"∠BDC", val:g, u:"°", r:"alt", p:p1, uses:["ABD"], title:"∠BDC", lines:[`${ANG("BDC")} = ${ANG("ABD")} = ${DG(g)}${WHY(reasonText("alt", p1))}`], tip:`AB and DC are parallel, so the alternate angles are equal: ∠BDC = ${vs(g)}°.` },
      { key:"BOC", name:"∠BOC", val:2 * g, u:"°", r:"cc", uses:["BDC"], title:"∠BOC", arc:[["B", "C", "D"]], lines:[DBL(ANG("BOC"), g)], tip:`∠BOC and ∠BDC stand on the same arc BC, so ∠BOC = 2 × ${vs(g)}° = ${vs(2 * g)}°.` },
      { key:"x", name:"x", val:90 - g, u:"°", r:"iso", p:p2, uses:["BOC"], title:"x", lines:[`${X_()} = (180° − ${DG(2 * g)}) ÷ 2 = ${DG(90 - g)}${WHY(reasonText("iso", p2))}`], tip:`OB and OC are radii, so △OBC is isosceles: x = (180° − ${vs(2 * g)}°) ÷ 2 = ${vs(90 - g)}°.` }],
      words:`O is the centre and AB ∥ DC. ∠ABD = ${vs(g)}°.`, ask:"Find x.", find:["x"] };
  }
  /* angles written with x: e = [a, b] means ax + b */
  const linT = e => { const [a, b] = e, c = a === 1 ? "x" : a + "x"; return b === 0 ? c : `${c} ${b < 0 ? "−" : "+"} ${Math.abs(b)}`; };
  const linH = e => { const [a, b] = e, c = (a === 1 ? "" : NUM(a)) + LV("x"); return b === 0 ? c : `${c} ${b < 0 ? "−" : "+"} ${NUM(Math.abs(b))}`; };
  const linD = e => e[1] === 0 ? linT(e) + "°" : `(${linT(e)})°`;
  const valE = (e, x) => e[0] * x + e[1];
  function figAlg(q){
    const { x, e1, e2, k } = q, v1 = valE(e1, x), v2 = valE(e2, x), sum = [e1[0] + e2[0], e1[1] + e2[1]], sub = e => `${e[0] === 1 ? "" : NUM(e[0]) + " × "}${NUM(x)}${e[1] === 0 ? "" : ` ${e[1] < 0 ? "−" : "+"} ${NUM(Math.abs(e[1]))}`}`;
    const solve = (c, r) => [c === 1 ? null : `${NUM(c)}${LV("x")} = ${NUM(vs(r))}`, `${X_()} = ${NUM(vs(r / c))}`].filter(Boolean);
    let fig, main, words, chk, pre = [];
    if(k === "cc"){
      const f = figCC({ v:v1, a:q.a, c:q.c, find:"C" }); fig = f.fig; fig.ang.O = Object.assign(fig.ang.O, { show:"given", txt:linD(e1), at2:1 }); fig.ang.C = Object.assign(fig.ang.C, { show:"given", txt:linD(e2), at2:1 });
      const d = [2 * e2[0], 2 * e2[1]], big = e1[0] > d[0], lines = [`${linH(e1)} = 2(${linH(e2)})${WHY(reasonText("cc"))}`, `${linH(e1)} = ${linH(d)}`].concat(big ? solve(e1[0] - d[0], d[1] - e1[1]) : solve(d[0] - e1[0], e1[1] - d[1]));
      main = { r:"cc", arc:[["A", "B", "C"]], uses:["O", "C"], lines, tip:`Both angles stand on the arc AB, so ∠AOB is twice ∠ACB: ${linT(e1)} = 2(${linT(e2)}). Solve the equation: x = ${x}.` };
      words = `${CEN} ∠AOB = ${linD(e1)} and ∠ACB = ${linD(e2)}.`;
      chk = [[`${ANG("AOB")} = ${sub(e1)} = ${DG(v1)}`, `${ANG("ACB")} = ${sub(e2)} = ${DG(v2)}`], `${v1}° is 2 × ${v2}°, so it checks.`];
    } else if(k === "same"){
      const f = figBow({ w:q.w, rot:q.rot, find:"two" }); fig = f.fig; fig.ang = { BAC:{ v:"A", a:"B", b:"C", val:v1, show:"given", txt:linD(e1), at2:1 }, BDC:{ v:"D", a:"B", b:"C", val:v2, show:"given", txt:linD(e2), at2:1 } };
      main = { r:"same", arc:[["B", "C", "A"]], uses:["BAC", "BDC"], lines:[`${linH(e1)} = ${linH(e2)}${WHY(reasonText("same", { arc:"BC" }))}`].concat(e1[0] > e2[0] ? solve(e1[0] - e2[0], e2[1] - e1[1]) : solve(e2[0] - e1[0], e1[1] - e2[1])), tip:`Both angles stand on the arc BC, so they are equal: ${linT(e1)} = ${linT(e2)}. Solve the equation: x = ${x}.` };
      words = `A, B, C and D are points on a circle. ∠BAC = ${linD(e1)} and ∠BDC = ${linD(e2)}.`;
      chk = [[`${ANG("BAC")} = ${sub(e1)} = ${DG(v1)}`, `${ANG("BDC")} = ${sub(e2)} = ${DG(v2)}`], `They are equal, so it checks.`];
    } else if(k === "cyc"){
      const f = figOpp({ w:q.w, rot:q.rot }); fig = f.fig; fig.ang = { A:{ v:"A", a:"B", b:"D", val:v1, show:"given", txt:linD(e1), at2:1 }, C:{ v:"C", a:"B", b:"D", val:v2, show:"given", txt:linD(e2), at2:1 } };
      main = { r:"cyc", uses:["A", "C"], lines:[`${linH(e1)} + ${linH(e2)} = 180${WHY(reasonText("cyc"))}`, `${linH(sum)} = 180`].concat(solve(sum[0], 180 - sum[1])), tip:`They are opposite angles of a cyclic quadrilateral, so they add to 180°. ${linT(sum)} = 180, so x = ${x}.` };
      words = `ABCD is a cyclic quadrilateral. ∠BAD = ${linD(e1)} and ∠BCD = ${linD(e2)}.`;
      chk = [[`${ANG("BAD")} = ${sub(e1)} = ${DG(v1)}`, `${ANG("BCD")} = ${sub(e2)} = ${DG(v2)}`], `${v1}° + ${v2}° = 180°, so it checks.`];
    } else {
      const f = figSemi({ g:v1, rot:q.rot, up:true }); fig = f.fig; pre = [semiC()]; fig.ang.CAB = Object.assign(fig.ang.CAB, { txt:linD(e1), at2:2 }); fig.ang.x = { v:"B", a:"C", b:"A", val:v2, show:"given", txt:linD(e2), at2:2 };
      main = { r:"tri", p:{ tri:"ABC" }, uses:["CAB", "x"], lines:[`${linH(e1)} + ${linH(e2)} + 90 = 180${WHY(reasonText("tri", { tri:"ABC" }))}`, `${linH(sum)} = 90`].concat(solve(sum[0], 90 - sum[1])), tip:`The angles of △ABC add to 180° and ∠ACB is 90°, so the other two add to 90°. ${linT(sum)} = 90, so x = ${x}.` };
      words = `AB is a diameter of the circle, centre O. ∠CAB = ${linD(e1)} and ∠ABC = ${linD(e2)}.`;
      chk = [[`${ANG("CAB")} = ${sub(e1)} = ${DG(v1)}`, `${ANG("ABC")} = ${sub(e2)} = ${DG(v2)}`], `${v1}° + ${v2}° + 90° = 180°, so it checks.`];
    }
    const chain = pre.concat([Object.assign({ key:"alg", name:"x", val:x, u:"", title:"Solve for x", ansL:true }, main), { key:"chk", name:"check", val:x, u:"", title:"Check it", noAsk:true, sayT:chk[1], lines:chk[0], uses:[], tip:`Put x = ${x} back into both angles. ${chk[1]}` }]);
    return { fig, chain, words, ask:"Find the value of x.", find:["alg"], alg:true };
  }
  const USE = { cc:figCC, iso:figIso, refl:figRefl, arrow:figArrow, bow:figBow, semi:figSemi, semiD:figSemiD, semiL:figSemiL, opp:figOpp, ext:figExt, cenq:figCenQ, diaq:figDiaQ, isoq:figIsoQ, par:figPar, alg:figAlg };
  const FAMS = { 2:["cc", "cc", "iso", "refl", "arrow"], 3:["bow", "bow", "semi", "semiD", "semiL"], 4:["opp", "ext", "cenq"] };
  const FAMS5 = { one:["cc", "refl", "bow", "semi", "opp", "ext", "cenq"], three:["diaq", "par", "isoq", "semiD", "arrow", "iso"], alg:["alg"] };
  const FAM_NAME = { cc:"Centre and circumference", iso:"Start with an isosceles triangle", refl:"Which angle at the centre?", arrow:"Draw in a radius", bow:"Points on a circle", semi:"A diameter", semiD:"A diameter", semiL:"A diameter", opp:"Cyclic quadrilateral", ext:"An exterior angle", cenq:"A cyclic quadrilateral and the centre", diaq:"A diameter and a cyclic quadrilateral", isoq:"Equal sides", par:"Parallel chords", alg:"Angles with x in them" };

  /* =====================================================================
     THE QUESTIONS
     ===================================================================== */
  const TRIPLES = [[3, 4, 5], [6, 8, 10], [9, 12, 15], [5, 12, 13], [8, 15, 17], [12, 16, 20], [7, 24, 25], [15, 20, 25]];
  const ev = (a, b) => 2 * rnd(Math.ceil(a / 2), Math.floor(b / 2));
  /* four arcs (even numbers of degrees) with each at least lo and at most hi */
  function arcs4(lo, hi, ok){
    for(let i = 0; i < 400; i++){ const w = [ev(lo, hi), ev(lo, hi), ev(lo, hi)]; w.push(360 - w[0] - w[1] - w[2]); if(w[3] >= lo && w[3] <= hi && (!ok || ok(w))) return w; }
    return [88, 74, 96, 102];
  }
  const TURNS = [0, 0, 24, -28, 90, 180, -70, 130];
  function makeAlg(){
    const k = pick(["cc", "same", "cyc", "semi"]), q = { kind:"use", fam:"alg", k };
    for(let i = 0; i < 900; i++){
      const x = rnd(5, 24), a = rnd(1, 7), c = rnd(1, 6); let v1, v2;
      if(k === "cc"){ v2 = rnd(38, 72); v1 = 2 * v2; if(a === 2 * c) continue; }
      else if(k === "same"){ v1 = v2 = rnd(34, 62); if(a === c) continue; }
      else if(k === "cyc"){ v1 = rnd(62, 118); if(Math.abs(v1 - 90) < 6) continue; v2 = 180 - v1; }
      else { v1 = rnd(33, 57); if(Math.abs(v1 - 45) < 3) continue; v2 = 90 - v1; } /* wide enough for both labels */
      const e1 = [a, v1 - a * x], e2 = [c, v2 - c * x];
      if(Math.abs(e1[1]) > 30 || Math.abs(e2[1]) > 30 || (e1[1] === 0 && e2[1] === 0) || (a === c && e1[1] === e2[1])) continue;
      if(Math.abs(e1[0] - (k === "cc" ? 2 : 1) * e2[0]) > 5) continue;
      Object.assign(q, { x, e1, e2 });
      if(k === "cc"){ const t = pick([0, 20, -24, 180]); q.a = 270 - v1 / 2 + t; q.c = 90 + rnd(-12, 12) + t; }
      if(k === "same"){ q.w = arcs4(68, 132, w => w[1] === 2 * v1); if(q.w[1] !== 2 * v1){ const r = 360 - 2 * v1, s = Math.round(r * .34); q.w = [s, 2 * v1, s, r - 2 * s]; } q.rot = pick([200, 160, 20]); }
      if(k === "cyc"){ const t = 2 * v1, m = ev(t * .36, t * .64), n = 360 - t, o = ev(n * .38, n * .62); q.w = [o, m, t - m, n - o]; q.rot = pick([100, 140, 60, 200]); }
      if(k === "semi") q.rot = pick([0, 0, 14, -16]);
      return q;
    }
    return { kind:"use", fam:"alg", k:"cyc", x:20, e1:[3, 10], e2:[5, 10], w:[104, 66, 74, 116], rot:100 };
  }
  function makeUse(tab, fam, set){
    const Q = o => Object.assign({ tab, kind:"use", fam }, o), t = pick(TURNS);
    if(fam === "cc"){
      const v = ev(56, 150), a = 270 - v / 2 + t, find = pick(["C", "C", "O"]);
      /* C anywhere on the major arc: the centre inside the angle, on an arm, or outside it */
      const w = pick(["in", "in", "arm", "out"]), far = 180 - v; let c = 90 + t + rnd(-1, 1) * rnd(4, Math.max(5, Math.round(v * .3)));
      if(w === "arm") c = a + 180; if(w === "out" && far > 44) c = a + v + 180 + Math.round(far * (.35 + Math.random() * .3));
      return Q({ v, a, c, find });
    }
    if(fam === "iso"){ const v = ev(72, 136), a = 270 - v / 2 + t; return Q({ v, a, c:90 + t + rnd(-24, 24) }); }
    if(fam === "refl"){ const v = ev(96, 152), a = 270 - v / 2 + t; return Q({ v, a, c:270 + t + rnd(-14, 14), find:pick(["C", "O"]) }); }
    if(fam === "arrow"){ let p, s; do { p = rnd(16, 42); s = rnd(16, 42); } while(p + s > 72 || p + s < 40 || Math.abs(p - s) < 4); return Q({ p, s, c:90 + t, find:pick(["O", "B"]) }); }
    if(fam === "bow"){ return Q({ w:arcs4(52, 128, w => Math.abs(w[1] - w[3]) > 7 && w[1] + w[3] < 220), rot:pick([200, 206, 20, 110, 290]), find:pick(["two", "one"]) }); }
    if(fam === "semi"){ let g; do g = rnd(22, 68); while(Math.abs(g - 45) < 3); return Q({ g, rot:pick([0, 0, 18, -22, 180]), up:Math.random() < .7 }); }
    if(fam === "semiD"){ let g; do g = rnd(26, 64); while(Math.abs(g - 45) < 3); const rot = pick([0, 0, 12, -14]); return Q({ g, rot, d:rot + 180 + rnd(50, 122) }); }
    if(fam === "semiL"){
      const whole = set.num !== "any" && (set.num === "whole" || Math.random() < .6), find = pick(["CB", "AB"]);
      for(let i = 0; i < 80; i++){
        let m, n, d;
        if(whole){ const T = pick(TRIPLES); [m, n, d] = Math.random() < .5 ? T : [T[1], T[0], T[2]]; }
        else if(find === "AB"){ m = rnd(3, 11); n = rnd(3, 11); d = Math.sqrt(m * m + n * n); if(isInt(d)) continue; }
        else { d = rnd(7, 15); m = rnd(3, d - 1); n = Math.sqrt(d * d - m * m); if(isInt(n)) continue; }
        if(m / d < .36 || n / d < .36) continue;
        return Q({ m, n, d, find, rot:pick([0, 0, 10, -12]) });
      }
      return Q({ m:6, n:8, d:10, find, rot:0 });
    }
    if(fam === "opp") return Q({ w:arcs4(52, 128, w => { const a = quadA(w); return Math.abs(a.A - 90) > 5 && Math.abs(a.B - 90) > 3 && Math.abs(a.A - a.B) > 4; }), rot:pick([100, 130, 60, 200, 20]) });
    if(fam === "ext"){ const w = arcs4(58, 122, w => { const a = quadA(w); return Math.abs(a.B - 90) > 5 && Math.abs(a.A - 90) > 5 && Math.abs(a.A - a.B) > 4; }); /* turned so that CD points across the board */ const s = pick([0, 180]); return Q({ w, rot:s - w[0] - w[1] - w[2] / 2 + 270 + pick([0, 10, -10]), find:pick(["E", "B"]) }); }
    if(fam === "cenq") return Q({ w:arcs4(44, 130, w => { const a = quadA(w); return a.A > 52 && a.A < 82; }), rot:pick([100, 120, 80, 250]), find:pick(["AC", "AC", "O"]) });
    if(fam === "diaq"){ const g = rnd(20, 38); return Q({ g, rot:pick([0, 0, 10, -12]), d:2 * g + rnd(Math.round((180 - 2 * g) * .38), Math.round((180 - 2 * g) * .62)) }); }
    if(fam === "isoq") return Q({ s:ev(72, 116), rot:pick([90, 110, 70, 160]), c:rnd(8, 24) * pick([1, -1]) });
    if(fam === "par"){ let m, n; do { m = rnd(38, 72); n = rnd(38, 72); } while((m + n) % 2 || m + n < 88 || m + n > 124 || Math.abs(m - n) < 6); return Q({ m, n }); }
    if(fam === "alg") return Object.assign(makeAlg(), { tab });
    return null;
  }
  /* ---------------- tab 1: five questions about arcs ---------------- */
  const LET4 = "ABCD";
  function makeAsk(t){
    const rot = rnd(0, 359), w = arcs4(56, 124), at = fourAt(w, rot), P = i => LET4[((i % 4) + 4) % 4];
    if(t === "arc" || t === "thru"){
      const i = rnd(0, 3), V = P(i), thru = t === "thru", j = rnd(0, 1), a = thru ? P(i + 1) : j ? P(i + 1) : P(i + 2), b = thru ? P(i + 3) : j ? P(i + 2) : P(i + 3), nm = (x, y) => [x, y].sort().join("");
      const ok = thru ? a + P(i + 2) + b : nm(a, b), all = [nm(P(i), P(i + 1)), nm(P(i + 1), P(i + 2)), nm(P(i + 2), P(i + 3)), nm(P(i + 3), P(i))];
      const o = thru ? [ok, a + V + b, nm(a, P(i + 2)), nm(P(i + 2), b)] : all;
      return { t, at, v:V, a, b, ok, o:shuffle(o), pts:LET4 };
    }
    if(t === "twin"){
      const i = rnd(0, 3), a = P(i), b = P(i + 1), sw = Math.random() < .5, V = sw ? P(i + 2) : P(i + 3), W = sw ? P(i + 3) : P(i + 2), A3 = (x, v, y) => x < y ? x + v + y : y + v + x;
      return { t, at, v:V, a, b, w:W, ok:A3(a, W, b), o:shuffle([A3(a, W, b), A3(V, a, W), A3(V, b, W), A3(a, W, V)]), pts:LET4 };
    }
    if(t === "cen"){
      const v = rnd(84, 150), mn = Math.random() < .5, a = rot, c = mn ? a + v * (.38 + Math.random() * .24) : a + v + (360 - v) * (.35 + Math.random() * .3);
      return { t, at:{ A:a, B:a + v, C:c }, v:"C", a:"A", b:"B", ref:mn, ok:mn ? "ref" : "ord", pts:"ABC" };
    }
    const kd = pick(["none", "none", "cen", "circ"]), v = rnd(80, 130), a = rot;
    return { t:"kind", at:{ A:a, B:a + v }, v:"C", a:"A", b:"B", ok:kd, pts:"AB", V:kd === "cen" ? O0 : kd === "circ" ? onC(a + v + (360 - v) * (.4 + Math.random() * .2)) : mul2(dirV(a + v / 2 + 180 + rnd(-30, 30)), pick([.42, .5, .58])) };
  }
  function makeQ(tab, set){
    if(tab === 1){
      if(set.t1k === "tour") return { tab, kind:"tour", a:pick([215, 208, 222]), v:pick([110, 104, 116]), p:pick([100, 92, 108]) };
      const L = shuffle(["arc", "twin", "cen", "thru"]); L.splice(rnd(1, 4), 0, "kind"); return { tab, kind:"ask", items:L.map(makeAsk) };
    }
    const k = set["t" + tab + "k"];
    if(tab === 5){ const g = k === "mix" ? pick(["three", "three", "one", "alg"]) : k; return makeUse(5, pick(FAMS5[g] || FAMS5.three), set); }
    if(k === "prove" || (k === "mix" && Math.random() < .2)) return proveQ(tab);
    return makeUse(tab, FAMS[tab].includes(k) ? k : k === "dia" ? pick(["semi", "semiD", "semiL"]) : pick(FAMS[tab]), set);
  }
  function proveQ(tab){
    if(tab === 2) return { tab, kind:"prove", v:pick([100, 96, 104, 92]) };
    if(tab === 3) return { tab, kind:"prove", v:pick([96, 92, 100, 88]) };
    return { tab:4, kind:"prove", P:pick([[100, 190, 242, 340], [94, 186, 246, 334], [104, 196, 240, 344]]), P2:pick([[60, 206, 256, 334], [66, 200, 262, 338]]) };
  }
  const DEFQ = {
    1:() => ({ tab:1, kind:"tour", a:215, v:110, p:100 }),
    2:() => ({ tab:2, kind:"prove", v:100 }),
    3:() => ({ tab:3, kind:"prove", v:96 }),
    4:() => ({ tab:4, kind:"prove", P:[100, 190, 242, 340], P2:[60, 206, 256, 334] }),
    5:() => ({ tab:5, kind:"use", fam:"diaq", g:28, rot:0, d:118 })
  };
  const qSig = q => !q ? "" : JSON.stringify([q.tab, q.kind, q.fam, q.k, q.find, q.v, q.a, q.c, q.p, q.s, q.g, q.d, q.w, q.m, q.n, q.x, q.e1, q.e2, q.rot, q.P, q.items && q.items.map(i => i.t + i.ok)]);
  function okQ(q){
    if(!q) return { ok:false, msg:"No question." };
    if(q.kind !== "use") return { ok:true };
    return { ok:!!USE[q.fam] };
  }
  /* the numbers a question works with */
  function derive(q){
    const R = { tab:q.tab, kind:q.kind };
    if(q.kind === "use"){
      Object.assign(R, USE[q.fam](q), { fam:q.fam });
      R.chain.forEach(c => { if(c.r && !c.opts){ c.ok = c.r; c.opts = shuffle([c.r].concat(wrongRs(c, R)).slice(0, 4)).map(r => [r, RS[r].t]); } else if(c.opts && !c.sh){ c.opts = shuffle(c.opts); c.sh = true; } });
    }
    return R;
  }

  /* =====================================================================
     STATE AND SETTINGS
     ===================================================================== */
  const TABS = [1, 2, 3, 4, 5];
  const S = { set:{ tab:1, t1k:"ask", t2k:"mix", t3k:"mix", t4k:"mix", t5k:"mix", num:"mix", pred:true, why:true, conv:true },
    q:null, R:null, step:0, pr:1, tw:null, votes:{}, live:null, go:null, drag:null, calc:false };
  const save = () => {};
  function setTab(t){ S.set.tab = t; }
  const HIDE = (k, s) => HOOK.hide(k, s);

  /* =====================================================================
     THE STEPS
     A step may carry: ask = { q, opts:[[value, words]], ok } (chips on the board; the class chooses), say = a statement
     beside the picture, side = a card beside the picture, from = the step whose choice the tip should mention.
     ===================================================================== */
  let ST = [], IDX = {}, WL = [];
  const lastStep = () => ST.length - 1;
  const atS = (k, id) => IDX[id] != null && k >= IDX[id];
  const isS = (k, id) => IDX[id] != null && k === IDX[id];
  const WHY = r => ` <span class="why">(${NB(r)})</span>`;
  const UN = u => u === "°" || u === "" ? u : `<span class="un">${u}</span>`;
  const TH = "∴ ";
  function buildSteps(){
    const q = S.q, R = S.R, st = [], set = S.set;
    const add = (id, t, tip, o) => st.push(Object.assign({ id, t, tip:HIDE("tip:" + id, NB(tip)), w:[] }, o || {}));
    add("card", "The question", "");
    if(q.kind === "use") stepsUse(add, R, set);
    else if(q.tab === 1) q.kind === "tour" ? stepsArc(add, set) : stepsAsk(add, q);
    else if(q.tab === 2) stepsCentre(add, q, set);
    else if(q.tab === 3) stepsSame(add, q, set);
    else stepsCyclic(add, q, set);
    ST = st; IDX = {}; ST.forEach((s, i) => { IDX[s.id] = i; });
    WL = []; ST.forEach((s, i) => (s.w || []).forEach(x => { const l = Object.assign({ s:i }, typeof x === "string" ? { h:x } : x); if(l.h) l.h = HIDE("w:" + s.id, l.h); WL.push(l); }));
  }
  const rsnTop = r => ({ t:RS[r].full });
  const nmL = (w, d) => `<b class="nmL">${w}</b> <span class="why">${d}</span>`;
  const RX = nm => `<span class="nw">reflex ${ANG(nm)}</span>`;

  /* ---------------- tab 1: which arc? ---------------- */
  function stepsArc(add, set){
    const two = [["1", "arc 1"], ["2", "arc 2"]];
    add("look", "An angle at the circumference", "P is on the circle and the arms of ∠APB are chords, so ∠APB is an angle at the circumference. A and B cut the circle into two arcs.", { dur:1000, w:[nmL("angle at the circumference", "its vertex is on the circle and its arms are chords")] });
    if(set.pred) add("p1", "Which arc?", "Every angle at the circumference stands on an arc. Which of the two arcs does ∠APB stand on? Choose.", { dur:700, ask:{ q:"∠APB stands on", opts:two, ok:"1" } });
    add("run", "Follow the arms to the arc", "Start at P and follow both arms until they reach the circle again, at A and B. The arc between them, inside the angle, is the arc that ∠APB stands on. We also say that the arc subtends the angle.", { dur:2600, from:"p1", w:[nmL("stands on", "∠APB stands on the arc AB inside its arms: the arc that P isn’t on")] });
    add("cen", "At the centre too", "Join A and B to the centre. ∠AOB is an angle at the centre, and it stands on the same arc AB. Follow its arms and see.", { dur:2600, w:[nmL("angle at the centre", "its arms are two radii. ∠AOB stands on the same arc AB")] });
    add("slide", "Slide P", "Slide P along the circle. The arms still go to A and B, so all of these angles stand on the same arc.", { dur:2800, w:[nmL("the same arc", "every angle here stands on the arc AB")] });
    if(set.pred) add("p2", "Past A", "Now P goes past A, on to the other side. The arms still go to A and B. Which arc does ∠APB stand on now? Choose.", { dur:1900, ask:{ q:"Now ∠APB stands on", opts:two, ok:"2" } });
    add("run2", "Follow the arms again", "Follow the arms from P. The arc inside the angle is the long way round: the major arc AB. ∠APB is obtuse now.", { dur:2600, from:"p2", w:[nmL("the major arc", "when P is on the minor arc, ∠APB stands on the major arc")] });
    add("ref", "The reflex angle at the centre", "Which angle at the centre stands on the major arc? Not ∠AOB, but the angle on its other side: the reflex angle AOB.", { dur:1500, w:[nmL("reflex ∠AOB", "stands on the major arc AB")] });
    add("res", "One rule", "Look at the vertex and the two ends of the arms. That is all you need, however the diagram is turned.", { dur:900, say:{ t:"An angle at the circumference stands on the arc that its vertex isn’t on." }, w:[ANSS("An angle at the circumference stands on the arc that its vertex isn’t on.")] });
    add("live", "Your turn: move the points", "Drag P, A or B. Say which arc ∠APB stands on, and which angle at the centre stands on the same arc. Then follow the arms to check.", { dur:900, side:sideArc });
  }
  /* named with its ends in alphabetical order, as the other angles are */
  const ANGN = i => "∠" + (i.a < i.b ? i.a + i.v + i.b : i.b + i.v + i.a);
  const KIND = { cen:["an angle at the centre", "Its vertex is at the centre and its arms are radii, so it is an angle at the centre."], circ:["an angle at the circumference", "Its vertex is on the circle and its arms are chords, so it is an angle at the circumference."], none:["neither of them", "Its vertex isn’t on the circle, and it isn’t the centre. The angle facts about circles don’t work for it."] };
  function stepsAsk(add, q){
    const n = q.items.length;
    q.items.forEach((x, i) => {
      const nm = ANGN(x), head = `${i + 1} of ${n}`;
      let ask, t, tip, w;
      if(x.t === "arc" || x.t === "thru"){
        ask = { q:`${nm} stands on`, opts:x.o.map(a => [a, "arc " + a]), ok:x.ok }; t = `Arc ${x.ok}`;
        tip = `Follow the arms from ${x.v}: they go to ${x.a} and ${x.b}. ${nm} stands on the arc ${x.ok}${x.t === "thru" ? `, which goes through ${x.ok[1]}: the arc that ${x.v} isn’t on` : `, the arc that ${x.v} isn’t on`}.`; w = `${ANG(nm.slice(1))} stands on the arc ${PT(x.ok)}`;
      } else if(x.t === "twin"){
        ask = { q:`Same arc as ${nm}`, opts:x.o.map(a => [a, "∠" + a]), ok:x.ok }; t = "∠" + x.ok; const ar = [x.a, x.b].sort().join("");
        tip = `Follow the arms from ${x.v}: ${nm} stands on the arc ${ar}. Now find another point joined to both ${x.a} and ${x.b}: it is ${x.w}. So ∠${x.ok} stands on the arc ${ar} too.`; w = `${ANG(nm.slice(1))} and ${ANG(x.ok)} stand on the arc ${PT(ar)}`;
      } else if(x.t === "cen"){
        ask = { q:`Same arc as ${nm}`, opts:[["ord", "∠AOB"], ["ref", "the reflex angle AOB"]], ok:x.ok }; t = x.ref ? "The reflex angle AOB" : "∠AOB";
        tip = x.ref ? "C is on the minor arc, so ∠ACB stands on the major arc AB. The angle at the centre standing on the major arc is the reflex angle." : "C is on the major arc, so ∠ACB stands on the minor arc AB. So does ∠AOB."; w = `${ANG("ACB")} and ${x.ref ? RX("AOB") : ANG("AOB")} stand on the ${x.ref ? "major" : "minor"} arc ${PT("AB")}`;
      } else { ask = { q:`${nm} is`, opts:["cen", "circ", "none"].map(k => [k, KIND[k][0]]), ok:x.ok }; t = cap(KIND[x.ok][0]); tip = KIND[x.ok][1]; w = `${ANG("ACB")}: ${x.ok === "none" ? "vertex not on the circle, not at the centre" : KIND[x.ok][0]}`; }
      add("n" + i, `Question ${head}`, x.t === "kind" ? "Look at the vertex. What kind of angle is it? Choose." : x.t === "arc" || x.t === "thru" ? "Which arc does the pink angle stand on? Follow its arms. Choose." : "Which angle stands on the same arc as the pink one? Choose.", { dur:700, ask });
      add("a" + i, t, tip, { dur:x.t === "kind" ? 600 : 2200, from:"n" + i, w:[SENT(w)] });
    });
    add("live", "Your turn: move the points", "Drag P, A or B. Say which arc ∠APB stands on, and which angle at the centre stands on the same arc. Then follow the arms to check.", { dur:900, side:sideArc });
  }

  /* ---------------- tab 2: the angle at the centre ---------------- */
  function stepsCentre(add, q, set){
    const v = q.v, h = v / 2, AOB = ANG("AOB"), APB = ANG("APB"), x = LV("x"), y = LV("y"), twice = `${TH}${AOB} = 2 × ${APB}`, p1 = { tri:"OAP", eq:"OA = OP" };
    if(set.pred) add("pred", "Predict", "∠AOB and ∠APB stand on the same arc. How do their sizes compare? Choose.", { ask:{ q:"∠AOB is", opts:[["same", "the same as ∠APB"], ["twice", "twice ∠APB"], ["plus", "90° more than ∠APB"], ["dep", "it depends where P is"]], ok:"twice" } });
    add("meas", "Measure them", `∠AOB = ${v}° and ∠APB = ${h}°. In this picture the angle at the centre is twice as big. Does it always work?`, { dur:900, from:"pred", w:[`${AOB} = ${DG(v)}, ${APB} = ${DG(h)}`] });
    add("slide", "Move P", `Slide P along the arc. ∠APB is still ${h}°. Stop when the centre is on the arm PB: that is the easiest place to see why.`, { dur:2600 });
    if(set.why) add("r1", "What do we know?", "OA and OP are both radii. What does that tell us about △OAP? Choose.", { ask:{ q:"△OAP", opts:[["iso", "has two equal angles"], ["right", "is right-angled"], ["equi", "has three equal angles"]], ok:"iso" } });
    add("iso", "Equal radii, equal angles", "OA = OP, so △OAP is isosceles and its base angles are equal. Call each of them x.", { dur:1100, from:"r1", w:[SENT("The centre on an arm:"), `${ANG("OPA")} = ${ANG("OAP")} = ${x}${WHY(reasonText("iso", p1))}`] });
    if(set.why) add("r2", "Which fact?", "∠AOB is outside △OAP, on the straight line PB. Which fact gives its size? Choose.", { ask:{ q:"∠AOB comes from the", opts:[["tri", "angle sum of a triangle"], ["triE", "exterior angle of a triangle"], ["point", "angles at a point"]], ok:"triE" } });
    add("ext", "Twice as big", "∠AOB is an exterior angle of △OAP. It equals the two opposite interior angles together: x + x = 2x. So ∠AOB is twice ∠APB.", { dur:1200, from:"r2", w:[`${AOB} = ${x} + ${x} = ${NUM(2)}${x}${WHY(reasonText("triE", p1))}`, twice] });
    if(set.why) add("in0", "The centre inside the angle", "Move P so the centre is inside the angle. We want to use the easy case again. What should we draw in? Choose.", { dur:1700, ask:{ q:"Draw in", opts:[["tan", "a tangent at P"], ["cho", "the chord AB"], ["dia", "the diameter through P"], ["per", "the perpendicular from O to AB"]], ok:"dia" } });
    add("in", "The easy case, twice", "Draw the diameter PQ. On each side of it is the easy case: ∠AOQ = 2x and ∠BOQ = 2y. Add them: ∠AOB = 2x + 2y, and ∠APB = x + y.", { dur:1700, from:"in0", w:[SENT("The centre inside: draw the diameter PQ."), `${AOB} = ${NUM(2)}${x} + ${NUM(2)}${y} = ${NUM(2)}(${x} + ${y})`, twice] });
    if(set.why) add("out0", "The centre outside the angle", "Move P further, so the centre is outside the angle. ∠AOQ = 2x and ∠BOQ = 2y again. What is ∠AOB now? Choose.", { dur:1700, ask:{ q:"∠AOB is", opts:[["add", "2x + 2y"], ["sub", "2x − 2y"], ["one", "x − y"]], ok:"sub" } });
    add("out", "Take away", "Now ∠APB is x take away y. At the centre, ∠AOB is 2x take away 2y. That is still twice ∠APB.", { dur:1700, from:"out0", w:[SENT("The centre outside:"), `${AOB} = ${NUM(2)}${x} − ${NUM(2)}${y} = ${NUM(2)}(${x} − ${y})`, twice] });
    if(set.why) add("ref0", "P on the minor arc", "P has gone past A. Follow the arms: ∠APB stands on the major arc now. Which angle at the centre stands on that arc? Choose.", { dur:1900, ask:{ q:"The angle at the centre is", opts:[["ord", "∠AOB"], ["ref", "the reflex angle AOB"], ["no", "there isn’t one"]], ok:"ref" } });
    add("ref", "The reflex angle", "The diameter PQ makes the easy case twice: the reflex angle AOB is 2x + 2y, and ∠APB = x + y. So the reflex angle is twice ∠APB.", { dur:1900, from:"ref0", w:[SENT("P on the minor arc:"), `${RX("AOB")} = ${NUM(2)}${x} + ${NUM(2)}${y} = 2 × ${APB}`] });
    add("res", "Wherever P is", "We have proved it for every place P can be. Check the arc first: both angles must stand on the same one.", { dur:1400, say:rsnTop("cc"), w:[ANSS(RS.cc.full)] });
    add("live", "Your turn: move the points", "Drag P round the circle, and drag A and B to change the arc. The angle at the centre is always twice the angle at P.", { dur:900, side:sideCentre });
  }

  /* ---------------- tab 3: the same arc, and the semicircle ---------------- */
  function stepsSame(add, q, set){
    const h = q.v / 2, AOB = ANG("AOB"), APB = ANG("APB"), AQB = ANG("AQB");
    if(set.pred) add("pred", "Predict", "P and Q are both on the circle, and both angles stand on the arc AB. How do their sizes compare? Choose.", { ask:{ q:"∠APB and ∠AQB", opts:[["p", "∠APB is bigger"], ["q", "∠AQB is bigger"], ["eq", "they are equal"], ["cant", "we can’t tell"]], ok:"eq" } });
    if(set.why) add("r1", "What should we draw in?", "We know one fact about angles standing on the same arc. What can we draw in to use it? Choose.", { from:"pred", ask:{ q:"Draw in", opts:[["cho", "the chord PQ"], ["rad", "the radii OA and OB"], ["tan", "a tangent at A"]], ok:"rad" } });
    add("twice", "The angle at the centre", "∠AOB stands on the arc AB too. It is twice ∠APB, and it is also twice ∠AQB.", { dur:1200, from:set.why ? "r1" : "pred", w:[`${AOB} = 2 × ${APB}${WHY(reasonText("cc"))}`, `${AOB} = 2 × ${AQB}${WHY("the same reason")}`] });
    add("eq", "So they are equal", `Both angles are half of ∠AOB: ½ × ${q.v}° = ${h}°. You may also see this fact written as “angles in the same segment”.`, { dur:1000, say:rsnTop("same"), w:[ANSL(`${TH}${APB} = ${AQB}${WHY(reasonText("same", {}))}`)] });
    add("all", "All the way along", `Slide P from one end of the arc to the other. The angle is ${h}° everywhere.`, { dur:3400 });
    if(set.why) add("bw", "The other pair", "Now look at the arc PQ. ∠PAQ stands on it. Which other angle stands on it too? Choose.", { dur:1200, ask:{ q:"Also on the arc PQ", opts:[["PBQ", "∠PBQ"], ["APB", "∠APB"], ["AQB", "∠AQB"]], ok:"PBQ" } });
    add("bow", "Two pairs in every bow tie", "∠PAQ and ∠PBQ stand on the arc PQ, so they are equal as well. A shape like this, with two crossing chords, always has two pairs of equal angles.", { dur:1200, from:"bw", w:[`${ANG("PAQ")} = ${ANG("PBQ")}${WHY(reasonText("same", { arc:"PQ" }))}`] });
    add("pin", "Pull P inside the circle", "P has to be on the circle. Pull it inside and the angle gets bigger: it isn’t equal to ∠AQB any more.", { dur:1700, w:[SENT("P inside the circle: ∠APB is bigger than ∠AQB")] });
    add("pout", "Push P outside", "Push P outside the circle and the angle gets smaller.", { dur:2000, w:[SENT("P outside the circle: ∠APB is smaller than ∠AQB")] });
    if(set.why) add("r2", "Open the arc to a semicircle", "Put P back on the circle, and slide A and B until AB is a diameter. What is ∠AOB now? Choose.", { dur:2600, ask:{ q:"∠AOB is", opts:[["90", "90°"], ["180", "180°"], ["360", "360°"]], ok:"180" } });
    add("semi", "A right angle", "AOB is a straight line, so ∠AOB = 180°. ∠APB is half of that: 90°.", { dur:set.why ? 1100 : 2600, from:"r2", say:rsnTop("semi"), w:[`${AOB} = 180°${WHY("AB is a diameter, so AOB is a straight line")}`, ANSL(`${TH}${APB} = ½ × 180° = 90°${WHY(reasonText("semi"))}`)] });
    add("round", "Right angles all the way round", "Slide P round the semicircle. Every one of these angles is a right angle.", { dur:3000 });
    if(set.conv) add("page", "The other way round", "A right angle at P means 180° at the centre, so AB must be a diameter. Put the corner of a sheet of paper on any circle: its edges cut the circle at the ends of a diameter. Do it twice, and the diameters cross at the centre.", { dur:2600, say:{ t:"If ∠APB is a right angle, AB is a diameter." }, w:[ANSS("If ∠APB = 90° and P is on the circle, AB is a diameter.")] });
    add("live", "Your turn: move the points", "Drag P and Q along the circle, and A and B to change the arc. What happens when P and Q are on different arcs?", { dur:900, side:sideSame });
  }

  /* ---------------- tab 4: cyclic quadrilaterals ---------------- */
  function stepsCyclic(add, q, set){
    const a0 = angQ(q.P), a1 = angQ(q.P2), a = LV("a"), c = LV("c"), d = v => vs(v) + "°";
    add("word", "A cyclic quadrilateral", "A, B, C and D are all on the circle, so ABCD is a cyclic quadrilateral. All four corners must be on one circle.", { dur:1000, w:[nmL("cyclic quadrilateral", "all four corners are on one circle")] });
    if(set.pred) add("pred", "Predict", "∠A and ∠C are opposite each other. So are ∠B and ∠D. What is true about opposite angles here? Choose.", { ask:{ q:"Opposite angles", opts:[["eq", "are equal"], ["180", "add to 180°"], ["360", "add to 360°"], ["no", "have no pattern"]], ok:"180" } });
    add("meas", "Measure them", `∠A + ∠C = ${d(a0.A)} + ${d(a0.C)} = 180°, and ∠B + ∠D = ${d(a0.B)} + ${d(a0.D)} = 180°.`, { dur:900, from:"pred", w:[`${ANG("A")} + ${ANG("C")} = ${DG(a0.A)} + ${DG(a0.C)} = 180°`, `${ANG("B")} + ${ANG("D")} = ${DG(a0.B)} + ${DG(a0.D)} = 180°`] });
    add("move", "Move all four corners", `The angles change, but opposite angles still add to 180°: ${d(a1.A)} + ${d(a1.C)} and ${d(a1.B)} + ${d(a1.D)}. Why?`, { dur:2400, w:[`${DG(a1.A)} + ${DG(a1.C)} = 180°, ${DG(a1.B)} + ${DG(a1.D)} = 180°`] });
    add("arcs", "Follow the arms", "∠A stands on the arc BCD. ∠C stands on the other arc, BAD. Together, the two arcs make the whole circle.", { dur:2400, w:[SENT("∠A stands on the arc BCD, and ∠C on the arc BAD")] });
    if(set.why) add("r1", "What should we draw in?", "Both arcs go from B to D. What can we draw in to use the angle at the centre? Choose.", { ask:{ q:"Draw in", opts:[["ac", "the diagonal AC"], ["rad", "the radii OB and OD"], ["bd", "the diagonal BD"], ["tan", "a tangent at A"]], ok:"rad" } });
    add("twice", "At the centre", "Call ∠A and ∠C a and c. The angles at the centre standing on the same arcs are twice as big: 2a, and the reflex angle 2c.", { dur:1200, from:"r1", w:[`${ANG("BOD")} = ${NUM(2)}${a}${WHY(reasonText("cc"))}`, `${RX("BOD")} = ${NUM(2)}${c}${WHY("the same reason")}`] });
    if(set.why) add("r2", "Put them together", "2a and 2c go all the way round the point O. What do they add to? Choose.", { ask:{ q:"2a + 2c =", opts:[["90", "90°"], ["180", "180°"], ["360", "360°"]], ok:"360" } });
    add("sum", "Opposite angles", "2a + 2c = 360°, so a + c = 180°. The angles of any quadrilateral add to 360°, so ∠B + ∠D = 180° as well.", { dur:1000, from:"r2", say:rsnTop("cyc"), w:[`${NUM(2)}${a} + ${NUM(2)}${c} = 360°${WHY(reasonText("point"))}`, ANSL(`${TH}${a} + ${c} = 180°`)] });
    if(set.why) add("e0", "Extend a side", "Extend the side CD to E. ∠ADE is an exterior angle of the quadrilateral. Which angle is it equal to? Choose.", { dur:1300, ask:{ q:"∠ADE is equal to", opts:[["A", "∠BAD"], ["B", "∠ABC"], ["C", "∠BCD"], ["D", "∠ADC"]], ok:"B" } });
    add("ext", "The exterior angle", "∠ADE and ∠ADC make a straight line, so they add to 180°. ∠ABC and ∠ADC are opposite angles, so they add to 180° too. So ∠ADE = ∠ABC.", { dur:1300, from:"e0", say:rsnTop("cycE"), w:[`${ANG("ADE")} = 180° − ${ANG("ADC")}${WHY(reasonText("line"))}`, ANSL(`${TH}${ANG("ADE")} = ${ANG("ABC")}${WHY("both are 180° − ∠ADC")}`)] });
    if(set.pred) add("n0", "Is this one cyclic?", "OBCD has corners at B, C and D on the circle, and one corner at the centre O. Is it a cyclic quadrilateral? Choose.", { dur:1300, ask:{ q:"OBCD is cyclic", opts:[["y", "yes"], ["n", "no"]], ok:"n" } });
    add("not", "No: O isn’t on the circle", `All four corners must be on the circle, and O is the centre. Its opposite angles are ${d(2 * a1.A)} and ${d(a1.C)}, which don’t add to 180°. Look for this trap in diagrams.`, { dur:1000, from:"n0", w:[SENT("OBCD is not cyclic: O is not on the circle")] });
    add("live", "Your turn: move the corners", "Drag the corners round the circle. Then take D off the circle: what happens to the opposite angles?", { dur:900, side:sideCyc });
  }

  /* ---------------- find an angle, one step at a time ---------------- */
  function stepsUse(add, R, set){
    const m = R.chain.length;
    add("given", "What we know", R.alg ? "The angles are written with x. How are the two angles related?" : R.fig.len.AB ? "What do we know, and what do we want? What kind of chord is AB?" : `What do we know, and what do we want? Follow the arms of the pink angle${R.find.length > 1 ? "s" : ""} to the arc.`, { dur:900, w:[SENT(R.words)] });
    R.chain.forEach((c, i) => {
      const asks = c.opts && !c.noAsk && set.why;
      if(asks) add("r" + i, c.draw ? "What should we draw in?" : `Which reason? (${i + 1} of ${R.alg ? m - 1 : m})`, c.draw ? "What can we add to the figure to make triangles we can use? Choose." : `Next, find ${c.name}. Which fact gives it? Choose a reason.`,
        { dur:700, ask:{ q:c.draw ? "Draw in" : `Which fact gives ${NAMEH(c.name)}?`, opts:c.opts, ok:c.ok } });
      const last = i === m - 1 && !R.alg;
      add("s" + i, c.title, c.tip, { dur:c.arc ? 1800 : 1300, from:asks ? "r" + i : null, say:c.r ? rsnTop(c.r) : c.sayT ? { t:c.sayT } : null, w:c.lines.map((h, j) => typeof h === "string" && (last || c.ansL) && j === c.lines.length - 1 ? ANSL(h) : h) });
    });
  }

  /* the tips that depend on what the class chose */
  function tipOf(s){
    const f = s.from && IDX[s.from] != null ? ST[IDX[s.from]] : null, v = f ? S.votes[s.from] : null;
    if(v == null) return s.tip;
    if(v === f.ask.ok) return s.tip + " We chose that: right!";
    const o = f.ask.opts.find(x => x[0] === v);
    return s.tip + (o ? ` We chose “${o[1]}”: not this time.` : "");
  }

  /* =====================================================================
     THE BOARD
     A frame is a list of keyed sprites. A scene is a pure function of (step, progress): its pose (where the line,
     the chord, the points are) glides from the step before, so everything on the circle stays on the circle while it
     moves; new sprites fade in, old ones fade out, and Back plays every move in reverse.
     Colours by role: radius blue, chord and the angle at the circumference purple, the arc an angle stands on orange, a found
     angle teal; the unknown pink, the answer green.
     ===================================================================== */
  const G = { W:800, H:500, u:16, lv:null, e:1, card:false };
  const COL = { ink:"#0f172a", muted:"#64748b", soft:"#94a3b8", faint:"#cbd5e1", line:"#334155",
    ans:"#15803d", ansF:"rgba(34,197,94,.16)", unk:"#db2777", unkF:"rgba(219,39,119,.20)", red:"#dc2626",
    rad:"#2563eb", radF:"rgba(37,99,235,.13)", ch:"#7c3aed", chF:"rgba(124,58,237,.14)", dst:"#0d9488", dstD:"#0f766e", dstF:"rgba(13,148,136,.13)",
    arc:"#ea580c", arcF:"rgba(234,88,12,.13)", tan:"#a16207", water:"#0284c7", waterF:"rgba(14,165,233,.22)", hi:"#fef08a" };
  const RCOL = { rad:COL.rad, ch:COL.ch, dst:COL.dst, tan:COL.tan, ink:COL.ink, water:COL.water };
  /* text on the board: ^{…} index, [b] blue, [o] orange, [p] purple, [e] pink, [g] green, [m] muted, [k] ink, [t] teal, [r] red */
  const CC = { b:COL.rad, o:COL.arc, p:COL.ch, e:COL.unk, g:COL.ans, m:COL.muted, k:COL.ink, t:COL.dstD, r:COL.red };
  function layoutBoard(){
    const w = $("boardWrap"), W = Math.max(300, w.clientWidth), H = Math.max(240, w.clientHeight);
    const fz = { s:1, m:1.1, l:1.22 }[$("app").dataset.fsz || "s"] || 1;
    G.W = W; G.H = H; G.u = clamp(Math.min(W / 46, H / 22), 11, 25) * fz;
    G.wide = false; G.u = clamp(Math.min(W / 39, H / 18.5), 12.5, 27);
    G.cw = clamp(W * .3, 214, 330);
    $("board").setAttribute("viewBox", `0 0 ${W} ${H}`);
  }
  const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const CODE = /^\[[bopegmktr]\]/;
  function tsp(src){
    let out = "", i = 0, col = null, up = false, buf = "";
    const emit = (txt, sup) => {
      if(!txt) return;
      const a = col ? ` fill="${CC[col]}"` : "";
      if(sup){ out += `<tspan dy="-.48em" font-size=".66em"${a}>${esc(txt)}</tspan>`; up = true; }
      else { out += `<tspan${up ? ` dy=".317em"` : ""}${a}>${esc(txt)}</tspan>`; up = false; }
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
  function mkF(s, ox, oy, rc){ return { s, ox, oy, rc, P:p => [ox + p[0] * s, oy - p[1] * s], M:q => [(q[0] - ox) / s, (oy - q[1]) / s] }; }
  function fitTo(pts, box){
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
    const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
    const bw = Math.max(1e-6, x1 - x0), bh = Math.max(1e-6, y1 - y0), s = Math.min(box.w / bw, box.h / bh);
    return mkF(s, box.x + (box.w - bw * s) / 2 - x0 * s, box.y + (box.h - bh * s) / 2 + y1 * s);
  }
  function boxFor(o){
    const u = G.u, L = u * (o.l == null ? 2.4 : o.l), Rr = u * (o.r == null ? 2.4 : o.r) + (o.right || 0), T = u * (o.t == null ? 1.7 : o.t) + (o.top || 0), B = u * (o.b == null ? 1.8 : o.b) + (o.bot || 0);
    return { x:L, y:T, w:Math.max(60, G.W - L - Rr), h:Math.max(60, G.H - T - B) };
  }
  /* the part of the model a step shows */
  const boxC = (r, c) => { c = c || O0; return [[c[0] - r, c[1] - r], [c[0] + r, c[1] + r]]; };
  function worldOf(k){
    const q = S.q, R = S.R, id = ST[k] ? ST[k].id : "";
    if(q.kind === "use"){ const P = R.fig.pts; return boxC(R.fig.r).concat(Object.keys(P).map(n => P[n])); }
    if(id === "live") return boxC(1.1);
    if(q.tab === 1 && q.kind === "tour") return boxC(1.04);
    if(q.tab === 3 && id === "pout") return boxC(1).concat([onC(152, 1.38)]);
    if(q.tab === 4 && (id === "e0" || id === "ext")) return boxC(1).concat([E4(onC(q.P2[2]), onC(q.P2[3]))]);
    return boxC(1);
  }
  function camAt(k){
    const res = resFor(k), F = fitTo(worldOf(k), boxFor(res));
    F.rc = { x0:4, x1:G.W - 4 - (G.wide ? res.right || 0 : 0), y0:(res.top || 0) + 4, y1:G.H - 4 - (res.bot || 0) };
    G.rc = F.rc;
    return F;
  }
  /* the camera glides from the step before */
  function cam(k){
    const B = camAt(k), e = G.e; if(e >= 1 || k === 0) return B;
    const A = camAt(k - 1), m = (a, b) => lerp(a, b, e);
    return mkF(m(A.s, B.s), m(A.ox, B.ox), m(A.oy, B.oy), { x0:m(A.rc.x0, B.rc.x0), x1:m(A.rc.x1, B.rc.x1), y0:m(A.rc.y0, B.rc.y0), y1:m(A.rc.y1, B.rc.y1) });
  }

  /* ---------------- sprite makers (screen points, unless they take F) ---------------- */
  const pgS = (k, pts, o) => Object.assign({ t:"pg", k, pts:pts.map(p => p.slice()), fill:"none", c:"none", sw:2, o:1, z:0 }, o || {});
  const lnS = (k, p, q, c, o) => Object.assign({ t:"ln", k, x1:p[0], y1:p[1], x2:q[0], y2:q[1], c:c || COL.ink, sw:2.6, o:1, z:1 }, o || {});
  const txS = (key, x, y, h, o) => Object.assign({ t:"tx", k:key, x, y, h, fs:G.u, a:"middle", cls:"mt", c:COL.ink, o:1, z:3, halo:true }, o || {});
  const hdlS = (k, p, c) => ({ t:"hdl", k, x:p[0], y:p[1], r:G.u * .6, c:c || COL.arc, o:1, z:4 });
  const dotS = (k, p, c, r) => ({ t:"dot", k, x:p[0], y:p[1], r:r || G.u * .27, c:c || COL.ink, o:1, z:2 });
  const cirS = (k, F, C, r, c, o) => { const p = F.P(C); return Object.assign({ t:"cir", k, x:p[0], y:p[1], r:r * F.s, c, fill:"none", sw:2.6, o:1, z:1 }, o || {}); };
  /* an arc of a circle centre O, from a0 anticlockwise to a1 (degrees, model); fillA fills the sector, a "sgm" fills the segment */
  const arcC = (k, F, r, a0, a1, c, o) => { const p = F.P(O0); return Object.assign({ t:"arc", k, x:p[0], y:p[1], r:r * F.s, a1:-a0 * D2R, a2:-a1 * D2R, c, sw:2.6, o:1, z:1 }, o || {}); };
  const sgmC = (k, F, r, a0, a1, fill, o) => { const p = F.P(O0); return Object.assign({ t:"sgm", k, x:p[0], y:p[1], r:r * F.s, a1:-a0 * D2R, a2:-a1 * D2R, fill, o:1, z:0 }, o || {}); };
  function raSp(key, C, A, B, o){
    o = o || {};
    const u1 = norm(sub2(A, C)), v1 = norm(sub2(B, C)), s = Math.min(G.u * .78, .3 * Math.min(dist(A, C), dist(B, C)));
    return { t:"ra", k:key, x:C[0], y:C[1], ux:u1[0], uy:u1[1], vx:v1[0], vy:v1[1], s, o:o.o == null ? 1 : o.o, z:1, c:o.c || COL.line, sw:o.sw || 1.9 };
  }
  /* a line (it goes on for ever): drawn to the edge of the picture, with arrowheads. p and v are in the model */
  function lineS(key, F, p, v, c, o){
    o = o || {};
    const P0 = F.P(p), d = norm([v[0], -v[1]]), r = F.rc, lim = (o.lim || 1.62) * F.s * (o.unit || 1);
    let t0 = -lim, t1 = lim;
    [[0, r.x0, r.x1], [1, r.y0, r.y1]].forEach(([i, lo, hi]) => { if(Math.abs(d[i]) < 1e-9) return; let a = (lo - P0[i]) / d[i], b = (hi - P0[i]) / d[i]; if(a > b) [a, b] = [b, a]; t0 = Math.max(t0, a); t1 = Math.min(t1, b); });
    if(t1 < t0) t0 = t1 = 0;
    const a = add2(P0, mul2(d, t0)), b = add2(P0, mul2(d, t1));
    return Object.assign({ t:"lin", k:key, x1:a[0], y1:a[1], x2:b[0], y2:b[1], c, sw:2.6, o:1, z:1 }, o.st || {});
  }
  /* the normal to a side, pointing away from a point */
  function outN(p1, p2, cen){
    const d = norm(sub2(p2, p1)); let n = [-d[1], d[0]];
    if(dot2(n, sub2(mid(p1, p2), cen)) < 0) n = [-n[0], -n[1]];
    return n;
  }
  /* a label beside an interval, on the side away from cen; it may slide along, or further out */
  function sLab(key, p1, p2, cen, h, o){
    o = o || {};
    const u = G.u, fs = o.fs || u, n = outN(p1, p2, cen), w = txW(h, fs, o.cls || "mt"), at = (t, f) => {
      const q = lerp2(p1, p2, t), off = (Math.abs(n[0]) * w / 2 + Math.abs(n[1]) * fs * .42) + u * (o.off == null ? .42 : o.off) + (f || 0) * fs;
      return { x:q[0] + n[0] * off, y:q[1] + n[1] * off + fs * .34 };
    };
    const back = t => { const q = lerp2(p1, p2, t), off = (Math.abs(n[0]) * w / 2 + Math.abs(n[1]) * fs * .42) + u * .42; return { x:q[0] - n[0] * off, y:q[1] - n[1] * off + fs * .34 }; };
    const past = () => { const K = o.whole, off = K.r + Math.abs(n[0]) * w / 2 + Math.abs(n[1]) * fs * .5 + u * .4; return { x:K.O[0] + n[0] * off, y:K.O[1] + n[1] * off + fs * .34 }; };
    const c = o.whole === true ? [at(.74, 0), at(.26, 0), at(.5, .95), back(.74), back(.26), at(.5, 1.9)] : o.whole ? [at(.5, .95), past(), at(.5, 1.9), at(.26, 0), at(.74, 0), back(.3), back(.7)] : [at(.36, 0), at(.64, 0), at(.5, .8), at(.24, 0), at(.76, 0), back(.5), back(.36), back(.64)];
    return Object.assign(txS(key, 0, 0, h, { fs, c:o.c || COL.ink, pri:o.pri || 3, cls:o.cls || "mt", alts:c, bo:o.bo || 0 }), at(.5, 0));
  }
  function arcSp(sp, key, V, P, Q, o){
    o = o || {};
    const u = G.u, r = o.r || u * 1.5, c = o.c || COL.ink, op = o.o == null ? 1 : o.o;
    const a1 = Math.atan2(P[1] - V[1], P[0] - V[0]);
    let d = Math.atan2(Q[1] - V[1], Q[0] - V[0]) - a1;
    while(d > Math.PI) d -= 2 * Math.PI; while(d < -Math.PI) d += 2 * Math.PI;
    if(o.ref) d += d > 0 ? -2 * Math.PI : 2 * Math.PI;
    if(d < 0){ sp.push({ t:"arc", k:key, x:V[0], y:V[1], r, a1:a1 + d, a2:a1, c, o:op, z:1, fillA:o.fill, sw:o.sw }); }
    else sp.push({ t:"arc", k:key, x:V[0], y:V[1], r, a1, a2:a1 + d, c, o:op, z:1, fillA:o.fill, sw:o.sw });
    if(o.lab){
      const fs = o.fs || u * .92, w = txW(o.lab, fs, "mt"), bi = a1 + d / 2, near = Math.min(dist(V, P), dist(V, Q));
      const dd = Math.max(r + Math.abs(Math.cos(bi)) * w / 2 + Math.abs(Math.sin(bi)) * fs * .42 + fs * .42, (w / 2 + fs * .45) / Math.max(.05, Math.sin(Math.min(Math.PI / 2, Math.abs(d) / 2))));
      const d1 = norm(sub2(P, V)), d2 = norm(sub2(Q, V)), dt = dot2(d1, d2);
      const outside = (da, db) => { const n = norm([-(db[0] - dt * da[0]), -(db[1] - dt * da[1])]), along = r + w / 2 + fs * .35; return { x:V[0] + da[0] * along + n[0] * fs * .8, y:V[1] + da[1] * along + n[1] * fs * .8 + fs * .34 }; };
      const behind = { x:V[0] - Math.cos(bi) * (w / 2 + fs * .7), y:V[1] - Math.sin(bi) * fs * .9 + fs * .34 };
      const ins = f => ({ x:V[0] + Math.cos(bi) * dd * f, y:V[1] + Math.sin(bi) * dd * f + fs * .34 });
      const inside = dd <= Math.min(near * .8, o.deep || Infinity) ? ins(1) : null;
      /* a wide angle has room on both sides of its middle: its label stays inside it, so it can't be read as the angle next door */
      const lim = Math.min(near * .8, o.deep || Infinity), wide = Math.abs(d) > .9, turned = (f, g) => ({ x:V[0] + Math.cos(bi + g * d) * dd * f, y:V[1] + Math.sin(bi + g * d) * dd * f + fs * .34 });
      const more = inside && wide ? [turned(1.06, .16), turned(1.06, -.16), dd * 1.7 <= lim ? ins(1.7) : null, turned(1.25, .22), turned(1.25, -.22)] : [];
      const cands = [inside, inside && dd * 1.35 <= lim ? ins(1.35) : null, ...more, outside(d2, d1), outside(d1, d2), behind].filter(Boolean);
      if(wide && inside) cands.slice(-3).forEach(q => { q.pen = 90; });
      sp.push(Object.assign(txS(key + "L", 0, 0, o.lab, { fs, c:o.lc || c, o:op, pri:4, hs:o.short || null, alts:cands.slice(1), cnt:!!o.cnt, bo:o.bo || 0 }), cands[0]));
    }
  }
  /* a measuring line between two points, moved sideways by off (screen vector), its number in the middle */
  function dimSp(key, p1, p2, off, h, c, o){
    o = o || {};
    const d = norm(sub2(p2, p1));
    return { t:"dim", k:key, x1:p1[0] + off[0], y1:p1[1] + off[1], x2:p2[0] + off[0], y2:p2[1] + off[1], nx:-d[1], ny:d[0], h, c:c || COL.ink, fs:o.fs || G.u * .95, o:o.o == null ? 1 : o.o, z:2 };
  }
  /* little arrowheads on an interval, marking it parallel to another */
  function chevS(sp, key, P, dir, c){
    const u = G.u * .42, d = norm(dir), nn = [-d[1], d[0]];
    sp.push(lnS(key + "a", add2(P, add2(mul2(d, -u), mul2(nn, u * .8))), P, c, { sw:2.2, z:2 }), lnS(key + "b", add2(P, add2(mul2(d, -u), mul2(nn, -u * .8))), P, c, { sw:2.2, z:2 }));
  }
  /* n small ticks across the middle of an interval */
  function tickS(sp, key, p1, p2, n, col, o){
    const m = mid(p1, p2), d = norm(sub2(p2, p1)), nn = [-d[1], d[0]], L = G.u * .4, gap = G.u * .32;
    for(let j = 0; j < n; j++){ const c = add2(m, mul2(d, (j - (n - 1) / 2) * gap)); sp.push(lnS(key + j, add2(c, mul2(nn, -L)), add2(c, mul2(nn, L)), col, { sw:2.3, z:2, o:o && o.o != null ? o.o : 1 })); }
  }
  /* a point: its dot and its letter. d = the direction (model) the letter goes in; it may turn away if something is there */
  function ptL(sp, key, F, p, h, d, o){
    o = o || {};
    const P = F.P(p), v = norm([d[0], -d[1]]), fs = (o.fs || 1.04) * G.u, off = fs * (o.far || .95), op = o.o == null ? 1 : o.o;
    if(o.dot !== false) sp.push(Object.assign(dotS("d" + key, P, o.c || COL.ink, o.r), { o:op }));
    if(!h) return;
    const at = (a, f) => { const e = rotP(v, a); return { x:P[0] + e[0] * off * f, y:P[1] + e[1] * off * f + fs * .36 }; };
    sp.push(Object.assign(txS("n" + key, 0, 0, h, { fs, c:o.lc || o.c || COL.ink, pri:o.pri || 5, o:op, alts:[at(38, 1.05), at(-38, 1.05), at(75, 1.1), at(-75, 1.1), at(0, 1.6), at(115, 1.1), at(-115, 1.1), at(180, 1.1)] }), at(0, 1)));
  }
  /* the name of a part, written on the picture */
  function wordS(key, P, h, c, o){
    o = o || {}; const fs = G.u * (o.fs || .98);
    return txS(key, P[0], P[1] + fs * .34, h, Object.assign({ fs, c, cls:"ui", pri:6, alts:(o.at || []).map(q => ({ x:q[0], y:q[1] + fs * .34 })) }, o.st || {}));
  }
  /* how far from a line (screen normal n) a word must sit to clear it */
  const clearN = (n, h, fs) => Math.abs(n[0]) * txW(h, fs, "ui") / 2 + Math.abs(n[1]) * fs * .5 + G.u * .5;
  /* the direction with the most room round a point: dirs = the directions already used (screen), out = the one to lean towards */
  function roomDir(dirs, out){
    const A = dirs.map(d => Math.atan2(d[1], d[0])); let best = null, bs = -1e9;
    for(let i = 0; i < 48; i++){
      const a = i / 48 * 2 * Math.PI; let m = Math.PI;
      A.forEach(b => { let d = Math.abs(a - b) % (2 * Math.PI); if(d > Math.PI) d = 2 * Math.PI - d; m = Math.min(m, d); });
      const s = Math.min(1.1, m) + (out ? .22 * (Math.cos(a) * out[0] + Math.sin(a) * out[1]) : 0);
      if(s > bs + 1e-9){ bs = s; best = [Math.cos(a), Math.sin(a)]; }
    }
    return best;
  }

  /* =====================================================================
     THE SCENES
     ===================================================================== */
  /* the pose of a step, gliding from the step before while it plays */
  function mixV(a, b, e){ return typeof a === "number" ? lerp(a, b, e) : Array.isArray(a) ? a.map((x, i) => mixV(x, b[i], e)) : b; }
  function poseNow(f, k){
    const B = f(k); if(G.e >= 1 || k === 0) return B;
    const A = f(k - 1), out = {};
    Object.keys(B).forEach(p => { out[p] = A[p] == null ? B[p] : mixV(A[p], B[p], G.e); });
    return out;
  }
  const isLive = k => isS(k, "live");
  function needLive(){
    if(S.live && S.live.tab === S.q.tab) return S.live;
    const q = S.q;
    S.live = q.tab === 1 ? { tab:1, a:q.a || 215, b:(q.a || 215) + (q.v || 110), p:100, run:1 }
      : q.tab === 2 ? { tab:2, a:270 - q.v / 2, b:270 + q.v / 2, p:80, xy:false }
      : q.tab === 3 ? { tab:3, a:270 - q.v / 2, b:270 + q.v / 2, p:128, q:62 }
      : { tab:4, P:q.P2.slice(), off:false, D:onC(q.P2[3]) };
    return S.live;
  }
  const BLU = "#0369a1", GOLD = "#a16207", LITD = "#9a3412";
  /* an angle's size as it is written: whole or half degrees at rest, whole while it moves */
  const dgT = v => (G.e < 1 && !isInt(v * 2) ? String(Math.round(v)) : vs(Math.round(v * 10) / 10)) + "°";
  const angAt = (V, A, B) => { const p = sub2(A, V), q = sub2(B, V); return acosD(dot2(p, q) / (Math.hypot(p[0], p[1]) * Math.hypot(q[0], q[1]) || 1)); };
  const scrD = d => [d[0], -d[1]];

  /* the arc an angle stands on, lit up */
  const litS = (key, F, r, c, o) => arcC(key, F, 1, r[0], r[1], c || COL.arc, Object.assign({ sw:7 }, o || {}));
  /* an angle at the centre (it may be reflex): from r[0] anticlockwise to r[1] */
  function cenS(sp, key, F, r, o){
    o = o || {};
    const u = G.u, p = F.P(O0), R = o.r || u * 1.35, c = o.c || COL.rad, op = o.o == null ? 1 : o.o, w = arcW(r);
    sp.push({ t:"arc", k:key, x:p[0], y:p[1], r:R, a1:-r[0] * D2R, a2:-r[1] * D2R, c, o:op, z:1, fillA:o.fill, sw:o.sw || 3 });
    if(!o.lab) return;
    const fs = (o.fs || .96) * u, tw = txW(o.lab, fs, "mt"), at = (a, f) => { const d = scrD(dirV(a)), D = R + (Math.abs(d[0]) * tw / 2 + Math.abs(d[1]) * fs * .5) + fs * .42 * f; return { x:p[0] + d[0] * D, y:p[1] + d[1] * D + fs * .36 }; };
    const m = (r[0] + r[1]) / 2, far = w < 50 ? 2.2 : 1;
    sp.push(Object.assign(txS(key + "L", 0, 0, o.lab, { fs, c:o.lc || c, o:op, pri:4.5, cnt:!!o.cnt, bo:o.bo || 0, alts:[at(m, far + 1.4), at(m + w * .2, 1), at(m - w * .2, 1), at(m + w * .32, 1), at(m - w * .32, 1), at(m, far + 3)] }), at(m, far)));
  }
  /* follow the arms: a runner goes from V along each arm, then the arc between the ends lights up. r = the arc. e from 0 to 1 */
  function runS(sp, F, key, V, A, B, r, e, c, t0, t1){
    c = c || COL.arc; e = seg(e, t0 || 0, t1 || 1);
    const e1 = seg(e, 0, .52), e2 = seg(e, .52, .96), Vs = F.P(V), done = e >= 1, fi = [0, .02], m = (r[0] + r[1]) / 2;
    if(e <= 0) return;
    [["1", A], ["2", B]].forEach(([n, X]) => {
      const X1 = F.P(lerp2(V, X, e1));
      sp.push(lnS(key + "t" + n, Vs, X1, c, { sw:8, o:.32, z:0, fi }));
      if(e1 < 1 || (!done && e2 < 1)) sp.push(Object.assign(dotS(key + "d" + n, e1 < 1 ? X1 : F.P(onC(n === endOf(r, A, B) ? lerp(r[0], m, e2) : lerp(r[1], m, e2))), c, G.u * .36), { z:4, fi }));
    });
    if(e2 > 0 && !done){ sp.push(litS(key + "a", F, [r[0], lerp(r[0], m, e2)], c, { fi })); sp.push(litS(key + "b", F, [lerp(r[1], m, e2), r[1]], c, { fi })); }
    if(done) sp.push(litS(key + "lit", F, r, c, { fi }));
  }
  /* which of A and B is at the start of the arc */
  const endOf = (r, A) => dist(onC(r[0]), A) < 1e-6 ? "1" : "2";
  /* the points A, B and P (or C), their chords and radii */
  function armS(sp, F, P, A, B, n, o){
    o = o || {}; const op = o.o == null ? 1 : o.o, c = o.c || COL.ch;
    sp.push(lnS("ar" + n + "a", F.P(P), F.P(A), c, { sw:o.sw || 3.2, o:op })); sp.push(lnS("ar" + n + "b", F.P(P), F.P(B), c, { sw:o.sw || 3.2, o:op }));
  }
  function radS(sp, F, A, B, o){ o = o == null ? 1 : o; sp.push(lnS("oa", F.P(O0), F.P(A), COL.rad, { sw:3.2, o })); sp.push(lnS("ob", F.P(O0), F.P(B), COL.rad, { sw:3.2, o })); }
  /* the letter O, where there is most room */
  function letO(sp, F, pts, o){ const d = pts.length ? roomDir(pts.map(X => norm(scrD(X))), null) : [1, 0]; ptL(sp, "O", F, O0, "O", scrD(d), Object.assign({ pri:4.2 }, o || {})); }
  const ghosts = (sp, F, key, from, to, now, step, A, B, c) => { const s = to > from ? 1 : -1, n = Math.floor(Math.abs(now - from) / step + 1e-6); for(let i = 0; i <= n; i++){ const X = onC(from + s * i * step); sp.push(lnS(key + i + "a", F.P(X), F.P(A), c || COL.ch, { sw:1.5, o:.3, z:0, fi:[0, .06] })); sp.push(lnS(key + i + "b", F.P(X), F.P(B), c || COL.ch, { sw:1.5, o:.3, z:0, fi:[0, .06] })); sp.push(Object.assign(dotS(key + i + "d", F.P(X), COL.soft, G.u * .17), { o:.7, fi:[0, .06] })); } };

  /* ---------------- tab 1: which arc? ---------------- */
  function pose1(k){
    const q = S.q;
    if(isLive(k) || q.kind === "ask"){ const L = needLive(); return { a:L.a, b:L.b, p:L.p }; }
    const b = q.a + q.v;
    return { a:q.a, b, p:atS(k, "p2") || atS(k, "run2") ? q.a + q.v * .42 : atS(k, "slide") ? q.a - 26 : q.p };
  }
  function sc1(k){
    const q = S.q; if(q.kind === "ask" && !isLive(k)) return scAsk(k);
    const sp = [], F = cam(k), u = G.u, is = id => isS(k, id), at = id => atS(k, id), live = isLive(k), p = poseNow(pose1, k), L = S.live;
    const A = onC(p.a), B = onC(p.b), P = onC(p.p), r = arcNot(p.a, p.b, p.p), e = G.e, asks = is("p1") || is("p2");
    sp.push(cirS("c", F, O0, 1, COL.line, { sw:3 }));
    if(asks || (at("look") && !at("run") && !is("look"))){
      const r1 = [p.a, p.b], r2 = [p.b, p.a + 360], c1 = "#b45309", w = (r0, h, c, key) => { let m = (r0[0] + r0[1]) / 2; if(Math.abs(angN(m - p.p)) < 34) m = p.p + (angN(m - p.p) < 0 ? -1 : 1) * Math.min(52, arcW(r0) * .33); const d = scrD(dirV(m)); return wordS(key, add2(F.P(onC(m)), mul2(d, clearN(d, h, u))), h, c); };
      const o = is("p2") && e < 1 ? seg(e, .7, 1) : 1;
      sp.push(litS("w1", F, r1, c1, { o })); sp.push(litS("w2", F, r2, BLU, { o })); sp.push(Object.assign(w(r1, "arc 1", c1, "wd1"), { o })); sp.push(Object.assign(w(r2, "arc 2", BLU, "wd2"), { o }));
    }
    if(is("slide")) ghosts(sp, F, "g", q.p, q.a - 26, p.p, 17, A, B);
    if(is("run") || is("run2")) runS(sp, F, "rn", P, A, B, r, e, null, is("run2") && !S.set.pred ? .4 : 0, 1);
    if(is("cen")){ runS(sp, F, "rn", P, A, B, r, 1); if(e < 1) runS(sp, F, "ro", O0, A, B, r, e, COL.rad, .25, 1); }
    if(is("slide") || at("ref") && !live) sp.push(litS("rnlit", F, r));
    if(live){ if(S.go && S.go.to.run != null || L.run < 1) runS(sp, F, "rn", P, A, B, r, L.run); else sp.push(litS("rnlit", F, r)); }
    armS(sp, F, P, A, B, "P");
    const major = arcW(r) > 180.01;
    if(is("cen") || is("slide") || at("ref") || live){
      const o = is("slide") ? .35 : 1; radS(sp, F, A, B, o);
      cenS(sp, "aO", F, r, { c:COL.rad, fill:COL.radF, o, r:u * (major ? 1.15 : 1.35), lab:is("cen") ? "∠AOB" : (is("ref") || is("res")) ? "reflex ∠AOB" : null });
    }
    arcSp(sp, "aP", F.P(P), F.P(A), F.P(B), { r:u * 1.7, c:COL.ch, fill:COL.chF, lab:is("slide") || live ? null : "∠APB", lc:COL.ch, sw:3 });
    const f = live ? { far:1.5 } : {};
    ptL(sp, "A", F, A, "A", A, f); ptL(sp, "B", F, B, "B", B, f); ptL(sp, "P", F, P, "P", P, Object.assign({ c:COL.ch }, f));
    letO(sp, F, is("cen") || is("slide") || at("ref") || live ? [A, B] : [], {});
    if(live){ sp.push(hdlS("hP", F.P(P), COL.ch), hdlS("hA", F.P(A), COL.arc), hdlS("hB", F.P(B), COL.arc)); G.lv = { F }; }
    return sp;
  }
  /* one question about an arc: the angle is pink, then the arms are followed */
  function scAsk(k){
    const q = S.q, F = cam(k), sp = [], u = G.u, id = ST[k].id, i = k === 0 ? 0 : +id.slice(1), x = q.items[i], ans = id[0] === "a", K = n => n + i, e = ans ? G.e : 0;
    sp.push(cirS("c", F, O0, 1, COL.line, { sw:3 }));
    if(!x || k === 0){ ptL(sp, "O", F, O0, "O", [0, -1]); return sp; }
    const at = {}; Object.keys(x.at).forEach(n => { at[n] = onC(x.at[n]); });
    if(x.V) at.C = x.V;
    const V = at[x.v], A = at[x.a], B = at[x.b], ln = (a, b, c, o) => sp.push(lnS(K("s" + a + b), F.P(at[a]), F.P(at[b]), c || COL.line, Object.assign({ sw:2.8 }, o || {})));
    const c = ans ? COL.ans : COL.unk, cen = x.t === "kind" && x.ok === "cen", r = x.t === "kind" ? null : arcNot(x.at[x.a], x.at[x.b], x.at[x.v]);
    if(r && ans){
      if(x.t === "twin"){ const W = at[x.w]; if(e < 1){ runS(sp, F, K("ra"), V, A, B, r, e, null, 0, .55); runS(sp, F, K("rb"), W, A, B, r, e, COL.ans, .5, 1); if(e >= .55) sp.push(litS(K("l"), F, r, null, { fi:[0, .02] })); } else { runS(sp, F, K("ra"), V, A, B, r, 1); } }
      else runS(sp, F, K("ra"), V, A, B, r, e, null, 0, x.t === "cen" ? .75 : 1);
    }
    if(x.t === "twin"){ [[x.v, x.w], [x.w, x.a], [x.w, x.b]].forEach(([a, b]) => ln(a, b, ans && a === x.w ? COL.ans : COL.line)); }
    if(x.t === "cen" || cen){ if(!cen){ sp.push(lnS(K("oa"), F.P(O0), F.P(A), COL.rad, { sw:3 })); sp.push(lnS(K("ob"), F.P(O0), F.P(B), COL.rad, { sw:3 })); } if(ans && x.t === "cen") cenS(sp, K("ao"), F, r, { c:COL.ans, fill:COL.ansF, r:u * 1.35, o:seg(e, .7, 1), fi:[0, .01] }); }
    ln(x.v, x.a, COL.line, { sw:3.2 }); ln(x.v, x.b, COL.line, { sw:3.2 });
    arcSp(sp, K("an"), F.P(V), F.P(A), F.P(B), { r:u * 1.7, c:x.t === "kind" ? c : COL.unk, fill:x.t === "kind" && ans ? COL.ansF : COL.unkF, sw:4 });
    if(x.t === "twin" && ans) arcSp(sp, K("aw"), F.P(at[x.w]), F.P(A), F.P(B), { r:u * 1.7, c:COL.ans, fill:COL.ansF, sw:4, o:seg(e, .45, .7) });
    x.pts.split("").forEach(n => ptL(sp, K(n), F, at[n], n, at[n]));
    if(x.t === "kind"){ if(!cen){ const d = roomDir([sub2(A, V), sub2(B, V)].map(z => norm(scrD(z))), dist(V, O0) > .9 ? mul2(norm(scrD(V)), 2) : null); ptL(sp, K("C"), F, V, "C", scrD(d)); } else ptL(sp, K("C"), F, O0, "C", mul2(add2(A, B), -1)); }
    if(x.t === "cen") letO(sp, F, [A, B]); else if(x.t === "kind" && !cen) ptL(sp, "O", F, O0, "O", scrD(roomDir([norm(scrD(sub2(V, O0)))], null)));
    else if(cen) sp.push(wordS(K("wc"), F.P(mul2(norm(add2(A, B)), -.42)), "C is the centre", COL.muted, { fs:.86 }));
    else sp.push(dotS("dO", F.P(O0), COL.soft, u * .2));
    return sp;
  }

  /* ---------------- tab 2: the angle at the centre ---------------- */
  function pose2(k){
    const q = S.q;
    if(isLive(k)){ const L = needLive(); return { a:L.a, b:L.b, p:L.p }; }
    const h = q.v / 2, a = 270 - h, b = 270 + h, on = id => atS(k, id + "0") || atS(k, id);
    return { a, b, p:atS(k, "res") ? 80 : on("ref") ? 270 - q.v * .13 : on("out") ? b - 180 + (180 - q.v) * .6 : on("in") ? 80 : atS(k, "slide") ? b - 180 : 104 };
  }
  /* the angles x (on A's side of the diameter PQ) and y (on B's side), at P and at the centre */
  function xyS(sp, F, p, o){
    const u = G.u, Q = p.p + 180, P = onC(p.p), wa = angN(Q - p.a), wb = angN(Q - p.b), rA = wa > 0 ? [p.a, p.a + wa] : [p.a + wa, p.a], rB = wb > 0 ? [p.b, p.b + wb] : [p.b + wb, p.b];
    const nest = wa * wb > 0, big = Math.abs(wa) > Math.abs(wb), Qs = F.P(onC(Q)), Ps = F.P(P);
    const ra = nest && big ? 2.35 : nest ? 1.35 : 1.75, rb = nest && !big ? 2.35 : nest ? 1.35 : 1.75;
    if(Math.abs(wa) > 1) arcSp(sp, "xP", Ps, F.P(onC(p.a)), Qs, { r:u * ra, c:COL.dstD, lab:"x", lc:COL.dstD, sw:2.8, fs:u * 1.08 });
    if(Math.abs(wb) > 1) arcSp(sp, "yP", Ps, F.P(onC(p.b)), Qs, { r:u * rb, c:GOLD, lab:"y", lc:GOLD, sw:2.8, fs:u * 1.08 });
    const ro = o && o.ref ? 1.8 : 1.3; if(Math.abs(wa) > 1) cenS(sp, "xO", F, rA, { r:u * (nest && big ? 1.9 : nest ? 1.05 : ro), c:COL.dstD, fill:COL.dstF, lab:"2x", fs:1.04 });
    if(Math.abs(wb) > 1) cenS(sp, "yO", F, rB, { r:u * (nest && !big ? 1.9 : nest ? 1.05 : ro), c:GOLD, fill:"rgba(161,98,7,.13)", lab:"2y", fs:1.04 });
    if(o && o.base){
      arcSp(sp, "xA", F.P(onC(p.a)), F.P(O0), Ps, { r:u * 1.55, c:COL.dstD, lab:"x", lc:COL.dstD, sw:2.8, fs:u * 1.08 });
      arcSp(sp, "yB", F.P(onC(p.b)), F.P(O0), Ps, { r:u * 1.55, c:GOLD, lab:"y", lc:GOLD, sw:2.8, fs:u * 1.08 });
    }
  }
  function sc2(k){
    const q = S.q, sp = [], F = cam(k), u = G.u, is = id => isS(k, id), at = id => atS(k, id), live = isLive(k), p = poseNow(pose2, k), L = S.live, e = G.e;
    const A = onC(p.a), B = onC(p.b), P = onC(p.p), Os = F.P(O0), Ps = F.P(P), As = F.P(A), Bs = F.P(B), r = arcNot(p.a, p.b, p.p), Qp = onC(p.p + 180);
    const easy = is("iso") || is("r2") || is("ext"), dia = is("in") || is("out") || is("ref"), xy = dia || (live && L.xy), settled = !dia || e > .02;
    sp.push(cirS("c", F, O0, 1, COL.line, { sw:3 }));
    if(easy || is("r1")) sp.push(pgS("tA", [Os, As, Ps], { fill:COL.radF }));
    if(is("in") || is("out")){ sp.push(pgS("tA", [Os, As, Ps], { fill:COL.dstF })); sp.push(pgS("tB", [Os, Bs, Ps], { fill:"rgba(161,98,7,.10)" })); }
    sp.push(litS("lit", F, r));
    if(is("slide")) ghosts(sp, F, "g", 104, q.v / 2 + 90, p.p, 9, A, B);
    armS(sp, F, P, A, B, "P"); radS(sp, F, A, B);
    if(easy || is("r1")){ sp.push(lnS("op", Os, Ps, COL.rad, { sw:3.6 })); tickS(sp, "k1", Os, As, 1, COL.rad); tickS(sp, "k2", Os, Ps, 1, COL.rad); }
    if(xy){ sp.push(lnS("pq", Ps, F.P(Qp), COL.ink, { sw:2.4, dash:"8 6" })); ptL(sp, "Q", F, Qp, "Q", Qp, live ? { far:1.2 } : {}); }
    if(easy){
      arcSp(sp, "xP", Ps, As, Bs, { r:u * 1.75, c:COL.dstD, fill:COL.dstF, lab:"x", lc:COL.dstD, sw:3, fs:u * 1.12 });
      arcSp(sp, "xA", As, Os, Ps, { r:u * 1.55, c:COL.dstD, fill:COL.dstF, lab:"x", lc:COL.dstD, sw:3, fs:u * 1.12 });
      if(is("ext")) cenS(sp, "xO", F, r, { c:COL.ans, fill:COL.ansF, lab:"2x", fs:1.1 }); else if(is("r2")) cenS(sp, "xO", F, r, { c:COL.unk, fill:COL.unkF, lab:"?", fs:1.1 });
    } else if(xy && settled) xyS(sp, F, p, { base:is("in"), ref:arcW(r) > 180.01 });
    else {
      const val = !is("card") && at("meas") && !is("out0") && !is("in0") && !is("ref0"), ask = is("out0") || is("ref0") || is("in0");
      const vP = insA(p.a, p.b, p.p);
      arcSp(sp, "xP", Ps, As, Bs, { r:u * 1.75, c:COL.ch, fill:COL.chF, lab:val ? HIDE("v:P", dgT(vP)) : null, lc:COL.ch, sw:3, cnt:true });
      cenS(sp, "xO", F, r, { c:is("res") ? COL.ans : ask ? COL.unk : COL.rad, fill:is("res") ? COL.ansF : ask ? COL.unkF : COL.radF, lab:is("ref0") ? null : ask ? "?" : val ? HIDE("v:O", dgT(2 * vP)) : null, cnt:true });
      if(is("ref0")) sp.pop();
    }
    const f = live ? { far:1.5 } : {};
    ptL(sp, "A", F, A, "A", A, f); ptL(sp, "B", F, B, "B", B, f); ptL(sp, "P", F, P, "P", P, Object.assign({ c:COL.ch }, f));
    letO(sp, F, [A, B].concat(xy || easy || is("r1") ? [P] : [], xy ? [Qp] : []));
    if(live){ sp.push(hdlS("hP", Ps, COL.ch), hdlS("hA", As, COL.arc), hdlS("hB", Bs, COL.arc)); G.lv = { F }; }
    return sp;
  }

  /* ---------------- tab 3: the same arc ---------------- */
  const ends3 = q => [270 - q.v / 2, 270 + q.v / 2];
  function pose3(k){
    const q = S.q;
    if(isLive(k)){ const L = needLive(); return { a:L.a, b:L.b, p:L.p, q:L.q, pr:1 }; }
    const [a, b] = ends3(q), half = atS(k, "r2") || atS(k, "semi");
    return half ? { a:180, b:360, p:118, q:62, pr:1 } : { a, b, p:isS(k, "pin") ? 168 : isS(k, "pout") ? 152 : 128, q:62, pr:isS(k, "pin") ? .64 : isS(k, "pout") ? 1.34 : 1 };
  }
  /* a slide from one end of the arc to the other and back to where it was */
  const sweepP = (e, p0, lo, hi) => e < .3 ? lerp(p0, lo, ease(e / .3)) : e < .86 ? lerp(lo, hi, (e - .3) / .56) : lerp(hi, p0, ease((e - .86) / .14));
  function sc3(k){
    const q = S.q, sp = [], F = cam(k), u = G.u, is = id => isS(k, id), at = id => atS(k, id), live = isLive(k), p = poseNow(pose3, k), e = G.e, A = onC(p.a), B = onC(p.b), Os = F.P(O0);
    if(is("page")) return scPage(sp, F, e);
    let pp = p.p; const lo = is("all") ? p.b - 360 + 12 : 16, hi = is("all") ? p.a - 12 : 164, sw = is("all") || is("round");
    if(sw) pp = sweepP(e, p.p, lo, hi);
    const P = onC(pp, p.pr), Q = onC(p.q), half = !live && at("r2"), As = F.P(A), Bs = F.P(B), Ps = F.P(P), Qs = F.P(Q), showQ = live || !half && !is("all");
    const r = live ? arcNot(p.a, p.b, p.p) : [p.a, p.b], bow = is("bw") || is("bow"), off = is("pin") || is("pout");
    sp.push(cirS("c", F, O0, 1, COL.line, { sw:3 }));
    if(!bow) sp.push(litS("lit", F, r)); else sp.push(litS("lit2", F, [p.q, pp], BLU));
    if(sw){ const n = Math.floor((e < .3 ? 0 : Math.min(1, (e - .3) / .56)) * (hi - lo) / (is("all") ? 22 : 24.6) + 1e-6); if(e >= .3) ghosts(sp, F, "g", lo, hi, lo + n * (is("all") ? 22 : 24.6), is("all") ? 22 : 24.6, A, B);
      if(is("round")) for(let i = 0; i <= n && e >= .3; i++){ const X = onC(lo + i * 24.6); sp.push(Object.assign(raSp("gr" + i, F.P(X), As, Bs, { c:COL.ans, sw:1.8 }), { o:.75, fi:[0, .06] })); } }
    if(half || live && Math.abs(Math.abs(angN(p.a - p.b)) - 180) < .01) sp.push(lnS("ab", As, Bs, COL.rad, { sw:3.6, o:half && is("r2") ? seg(e, .85, 1) : 1 }));
    armS(sp, F, P, A, B, "P"); if(showQ) armS(sp, F, Q, A, B, "Q", { c:BLU });
    const rad = (is("twice") || is("eq") || live || is("r2")) && !bow;
    if(rad) radS(sp, F, A, B, live ? .55 : 1);
    const vP = off ? angAt(P, A, B) : insA(p.a, p.b, pp), vQ = insA(p.a, p.b, p.q), val = at("eq") || live;
    if(half && !is("r2")){ sp.push(raSp("aP", Ps, As, Bs, { c:COL.ans, sw:3 })); if(is("semi")) cenS(sp, "aO", F, [180, 360], { c:COL.rad, fill:COL.radF, lab:HIDE("v:O", "180°") }); }
    else if(!bow){
      const right = Math.abs(vP - 90) < .01;
      if(right && live) sp.push(raSp("aP", Ps, As, Bs, { c:COL.ans, sw:3 }));
      else arcSp(sp, "aP", Ps, As, Bs, { r:u * 1.75, c:is("eq") ? COL.ans : COL.ch, fill:is("eq") ? COL.ansF : COL.chF, lab:is("r2") ? "?" : val ? HIDE("v:P", off ? "≈ " + Math.round(vP) + "°" : dgT(vP)) : null, lc:is("eq") ? COL.ans : COL.ch, sw:3, cnt:true });
      if(showQ){ if(Math.abs(vQ - 90) < .01 && live) sp.push(raSp("aQ", Qs, As, Bs, { c:COL.ans, sw:3 })); else arcSp(sp, "aQ", Qs, As, Bs, { r:u * 1.75, c:is("eq") ? COL.ans : BLU, fill:is("eq") ? COL.ansF : "rgba(3,105,161,.13)", lab:val ? HIDE("v:Q", dgT(vQ)) : null, lc:is("eq") ? COL.ans : BLU, sw:3 }); }
      if(rad) cenS(sp, "aO", F, r, { c:is("r2") ? COL.unk : COL.rad, fill:is("r2") ? COL.unkF : COL.radF, o:live ? .55 : 1, lab:is("eq") ? HIDE("v:O", dgT(2 * vP)) : is("r2") ? "?" : null });
    } else {
      arcSp(sp, "bA", As, Ps, Qs, { r:u * 1.9, c:is("bow") ? COL.ans : COL.unk, fill:is("bow") ? COL.ansF : COL.unkF, sw:3.4, lab:is("bow") ? HIDE("v:A", dgT((pp - p.q) / 2)) : null, lc:COL.ans });
      if(is("bow")) arcSp(sp, "bB", Bs, Ps, Qs, { r:u * 1.9, c:COL.ans, fill:COL.ansF, sw:3.4, lab:HIDE("v:A", dgT((pp - p.q) / 2)), lc:COL.ans });
    }
    const f = live ? { far:1.5 } : {};
    ptL(sp, "A", F, A, "A", A, f); ptL(sp, "B", F, B, "B", B, f); if(showQ) ptL(sp, "Q", F, Q, "Q", Q, Object.assign({ c:BLU }, f));
    if(is("pin")){ const d = roomDir([sub2(A, P), sub2(B, P)].map(z => norm(scrD(z))), null); ptL(sp, "P", F, P, "P", scrD(d), { c:COL.ch }); } else ptL(sp, "P", F, P, "P", P, Object.assign({ c:COL.ch }, f));
    letO(sp, F, half ? is("round") ? [A, B, [0, 1]] : [A, B, [0, -1]] : rad ? [A, B] : []);
    if(live){ sp.push(hdlS("hP", Ps, COL.ch), hdlS("hQ", Qs, BLU), hdlS("hA", As, COL.arc), hdlS("hB", Bs, COL.arc)); G.lv = { F }; }
    return sp;
  }
  /* the corner of a sheet of paper on the circle, twice */
  function scPage(sp, F, e){
    const u = G.u; sp.push(cirS("c", F, O0, 1, COL.line, { sw:3 }));
    const one = (n, a, p, t0, t1, last) => {
      const s = seg(e, t0, t1), A = onC(a), B = onC(a + 180), P = onC(p), k = 1.09, off = mul2(onC(p), (1 - ease(seg(s, 0, .5))) * .5), PA = mul2(sub2(A, P), k), PB = mul2(sub2(B, P), k), Z = add2(P, off), o = seg(s, 0, .2) * (last ? 1 : 1 - seg(e, .5, .6));
      if(s <= 0) return;
      const fi = [0, .01];
      sp.push(pgS("pg" + n, [Z, add2(Z, PA), add2(add2(Z, PA), PB), add2(Z, PB)].map(m => F.P(m)), { fill:"rgba(254,249,195,.80)", c:"#ca8a04", sw:2, z:0, o, fi }));
      sp.push(Object.assign(raSp("pr" + n, F.P(Z), F.P(add2(Z, PA)), F.P(add2(Z, PB)), { c:"#a16207", sw:2.6 }), { o, fi }));
      const d = seg(s, .55, 1); if(d > 0){ sp.push(lnS("dm" + n, F.P(A), F.P(lerp2(A, B, d)), COL.rad, { sw:3.6, fi })); [[A, "a"], [B, "b"]].forEach(([X, m]) => sp.push(Object.assign(dotS("dd" + n + m, F.P(X), COL.rad), { fi }))); }
    };
    one("1", 200, 112, 0, .5, false); one("2", 146, 40, .5, 1, true);
    if(e > .9){ sp.push(Object.assign(cirS("rO", F, O0, .085, COL.ans, { sw:3 }), { o:seg(e, .9, 1), fi:[.9, 1] })); }
    ptL(sp, "O", F, O0, "O", [.35, 1], { c:COL.ans, o:seg(e, .88, 1), fs:1.2 });
    return sp;
  }

  /* ---------------- tab 4: cyclic quadrilaterals ---------------- */
  function pose4(k){
    if(isLive(k)){ const L = needLive(); return { P:L.P }; }
    return { P:atS(k, "move") ? S.q.P2 : S.q.P };
  }
  const E4 = (C, D) => add2(D, mul2(norm(sub2(D, C)), .55));
  function sc4(k){
    const sp = [], F = cam(k), u = G.u, is = id => isS(k, id), at = id => atS(k, id), live = isLive(k), p = poseNow(pose4, k).P, e = G.e, L = S.live;
    const X = p.map(a => onC(a)); if(live && L.off) X[3] = L.D;
    const [A, B, C, D] = X, s = X.map(m => F.P(m)), Os = F.P(O0), an = live && L.off ? anglesOf(X) : (() => { const a = angQ(p); return [a.A, a.B, a.C, a.D]; })();
    const nots = is("n0") || is("not"), exts = is("e0") || is("ext"), mid4 = at("arcs") && !exts && !nots && !live;
    sp.push(cirS("c", F, O0, 1, COL.line, { sw:3 }));
    const rA = [p[1], p[3]], rC = [p[3], p[1] + 360];
    if(is("arcs")){ runS(sp, F, "ra", A, B, D, rA, e, COL.arc, 0, .5); if(e >= .5 && e < 1) runS(sp, F, "ra", A, B, D, rA, 1); runS(sp, F, "rc", C, D, B, rC, e, BLU, .5, 1); }
    else if(mid4){ sp.push(litS("ralit", F, rA)); sp.push(litS("rclit", F, rC, BLU)); }
    if(nots){
      sp.push(pgS("qd", [Os, s[1], s[2], s[3]], { fill:"rgba(124,58,237,.10)", c:"none" }));
      [["AB", 0, 1], ["DA", 3, 0]].forEach(([n, i, j]) => sp.push(lnS("sd" + n, s[i], s[j], COL.soft, { sw:2, o:.4 })));
      sp.push(lnS("sdBC", s[1], s[2], COL.ch, { sw:3.4 })); sp.push(lnS("sdCD", s[2], s[3], COL.ch, { sw:3.4 })); sp.push(lnS("oa", Os, s[1], COL.ch, { sw:3.4 })); sp.push(lnS("ob", Os, s[3], COL.ch, { sw:3.4 }));
    } else {
      sp.push(pgS("qd", s, { fill:"rgba(124,58,237,.08)", c:"none" }));
      [["AB", 0, 1], ["BC", 1, 2], ["CD", 2, 3], ["DA", 3, 0]].forEach(([n, i, j]) => sp.push(lnS("sd" + n, s[i], s[j], COL.ch, { sw:3.4 })));
    }
    if((is("twice") || is("r2") || is("sum")) && !live){ sp.push(lnS("oa", Os, s[1], COL.rad, { sw:3.2 })); sp.push(lnS("ob", Os, s[3], COL.rad, { sw:3.2 }));
      cenS(sp, "o1", F, rA, { r:u * 1.65, c:COL.arc, fill:COL.arcF, lab:"2a", lc:LITD, fs:1.06 }); cenS(sp, "o2", F, rC, { r:u * 1.85, c:BLU, fill:"rgba(3,105,161,.12)", lab:"2c", fs:1.06 }); }
    const mark = (i, c, fill, lab, o) => arcSp(sp, "a" + "ABCD"[i], s[i], s[(i + 3) % 4], s[(i + 1) % 4], Object.assign({ r:u * 1.6, c, fill, lab, lc:c === COL.arc ? LITD : c, sw:3, cnt:true }, o || {}));
    const PUR = COL.ch, GRN = COL.dstD, tealF = COL.dstF;
    if(is("meas") || is("move") || live){ const v = [0, 1, 2, 3].map(i => HIDE("v:" + "ABCD"[i], live && L.off ? Math.round(an[i]) + "°" : dgT(an[i]))); mark(0, PUR, COL.chF, v[0]); mark(2, PUR, COL.chF, v[2]); mark(1, GRN, tealF, v[1]); mark(3, GRN, tealF, v[3]); }
    if(is("pred")){ mark(0, PUR, COL.chF); mark(2, PUR, COL.chF); mark(1, GRN, tealF); mark(3, GRN, tealF); }
    if(mid4){ const lt = is("twice") || is("r2") || is("sum"); mark(0, COL.arc, COL.arcF, lt ? "a" : null, { fs:u * 1.1 }); mark(2, BLU, "rgba(3,105,161,.12)", lt ? "c" : null, { fs:u * 1.1 }); }
    if(exts){
      const E = E4(C, D), Es = F.P(E); sp.push(lnS("de", s[3], Es, COL.line, { sw:3.2 })); ptL(sp, "E", F, E, "E", sub2(E, D));
      const c = is("ext") ? COL.ans : COL.unk, fl = is("ext") ? COL.ansF : COL.unkF;
      arcSp(sp, "xe", s[3], s[0], Es, { r:u * 1.6, c, fill:fl, lab:is("ext") ? HIDE("v:B", dgT(an[1])) : "?", lc:c, sw:3.2 });
      if(is("ext")){ mark(1, COL.ans, COL.ansF, HIDE("v:B", dgT(an[1]))); mark(3, COL.soft, null, HIDE("v:D", dgT(an[3])), { lc:COL.muted, r:u * 1.2 }); }
    }
    if(is("not")){ cenS(sp, "o1", F, rA, { r:u * 1.3, c:COL.red, fill:"rgba(220,38,38,.10)", lab:HIDE("v:O", dgT(2 * an[0])) }); mark(2, COL.red, "rgba(220,38,38,.10)", HIDE("v:C", dgT(an[2]))); }
    X.forEach((m, i) => { const off = live && i === 3 && L.off; ptL(sp, "ABCD"[i], F, m, "ABCD"[i], off ? scrD(roomDir([sub2(A, m), sub2(C, m)].map(z => norm(scrD(z))), null)) : m, Object.assign(live ? { far:1.5 } : {}, nots && i === 0 ? { o:.4 } : {})); });
    if(at("r1") || at("twice") || live){ if(!exts) letO(sp, F, is("twice") || is("r2") || is("sum") || nots ? [B, D] : [], live ? { c:COL.muted } : {}); }
    if(live){ X.forEach((m, i) => sp.push(hdlS("h" + "ABCD"[i], s[i], i === 3 && L.off ? COL.unk : COL.arc))); G.lv = { F }; }
    return sp;
  }

  /* ---------------- a figure that asks for a length or an angle ---------------- */
  function scU(k){
    const R = S.R, q = S.q, u = G.u, sp = [], fig = R.fig, ch = R.chain, F = cam(k), r = fig.r, P = m => F.P(m), Os = F.P(O0);
    const found = ch.map((c, i) => atS(k, "s" + i)), on = x => x == null || atS(k, "s" + x);
    let cur = -1; ch.forEach((c, i) => { if(isS(k, "r" + i) || isS(k, "s" + i)) cur = i; });
    const ask = cur >= 0 && isS(k, "r" + cur), idx = {}; ch.forEach((c, i) => { idx[c.key] = i; });
    const uses = new Set(cur >= 0 ? ch[cur].uses || [] : []);
    const pts = fig.pts, Q = {}; Object.keys(pts).forEach(n => { Q[n] = P(pts[n]); });
    sp.push(cirS("c", F, O0, r, COL.line, { sw:3 }));
    /* the arc this step uses: follow the arms of its angle, and the arc lights up */
    if(cur >= 0 && !ask && ch[cur].arc) ch[cur].arc.forEach(([a, b, n], i) => {
      const A = fig.ang[ch[cur].key], v = A && A.v !== "O" && A.a !== "O" && A.b !== "O" ? A.v : n, w = arcNot(hdg(pts[a]), hdg(pts[b]), hdg(pts[n]));
      runS(sp, r === 1 ? F : mkF(F.s * r, F.ox, F.oy, F.rc), "rn" + i, mul2(pts[v], 1 / r), mul2(pts[a], 1 / r), mul2(pts[b], 1 / r), w, G.e, null, 0, .8);
    });
    /* intervals */
    fig.segs.forEach(([a, b, o]) => {
      if(!on(o.at)) return;
      let x = Q[a], y = Q[b]; const c = RCOL[o.c] || COL.ink;
      if(o.ext){ const d = norm(sub2(pts[b], pts[a])); sp.push(lineS("sg" + a + b, F, mid(pts[a], pts[b]), d, c, { st:{ sw:3 }, lim:(dist(pts[a], pts[b]) / 2 + o.ext * r) })); return; }
      sp.push(lnS("sg" + a + b, x, y, c, { sw:o.c === "ch" || o.c === "water" ? 3.4 : 3 }));
    });
    (fig.par || []).forEach(([a, b], i) => { chevS(sp, "pv" + i, lerp2(Q[a], Q[b], .42), sub2(Q[b], Q[a]), COL.ink); });
    fig.ra.forEach(([v, a, b, at], i) => { if(on(at)) sp.push(raSp("ra" + i, Q[v], Q[a], Q[b], { c:COL.line })); });
    fig.tick.forEach(([a, b, n, at]) => { if(on(at)) tickS(sp, "tk" + a + b, Q[a], Q[b], n, COL.ch); });
    /* letters */
    const dirs = {}; Object.keys(pts).forEach(n => { dirs[n] = []; });
    fig.segs.forEach(([a, b, o]) => { dirs[a].push(sub2(Q[b], Q[a])); dirs[b].push(sub2(Q[a], Q[b])); if(o.ext) dirs[a].push(sub2(Q[a], Q[b])), dirs[b].push(sub2(Q[b], Q[a]));
      Object.keys(pts).forEach(n => { if(n !== a && n !== b && Math.abs(dist(Q[a], Q[n]) + dist(Q[n], Q[b]) - dist(Q[a], Q[b])) < .5) dirs[n].push(sub2(Q[a], Q[n]), sub2(Q[b], Q[n])); }); });
    /* a letter keeps out of the angles marked at its point */
    Object.keys(fig.ang).forEach(key => { const A = fig.ang[key]; if(A.show !== "find" || idx[key] != null && (found[idx[key]] || idx[key] === cur)){ const d = add2(norm(sub2(Q[A.a], Q[A.v])), norm(sub2(Q[A.b], Q[A.v]))); if(Math.hypot(d[0], d[1]) > .01) dirs[A.v].push(mul2(d, A.ref ? -1 : 1)); } });
    Object.keys(pts).forEach(n => {
      const isO = n === "O"; if(!fig.lab.includes(n)) return;
      const onR = Math.abs(dist(pts[n], O0) - r) < 1e-6, out = isO ? null : norm(sub2(Q[n], Os));
      const d = roomDir(dirs[n].map(norm), onR ? mul2(out, 2.4) : out);
      ptL(sp, n, F, pts[n], n, [d[0], -d[1]], {});
    });
    /* angles */
    Object.keys(fig.ang).forEach(key => {
      const A = fig.ang[key], ci = idx[key], isF = ci != null && found[ci], isC = ci != null && ci === cur, V = Q[A.v], pa = Q[A.a], pb = Q[A.b];
      if(!(A.show === "given" || A.show === "x" || isF || (isC && ask))) return;
      if(A.raOnly && isF){ sp.push(raSp("rq" + key, V, pa, pb, { c:isC ? COL.ans : COL.line, sw:isC ? 2.8 : 1.9 })); return; }
      let short = null, c = COL.line, lab = A.txt && !(A.at2 != null && on(A.at2)) ? A.txt : vs(A.val) + "°", lc = COL.ink, fill = null;
      if(A.show === "x" && !isF){ c = lc = COL.unk; lab = A.name; fill = "rgba(219,39,119,.10)"; }
      else if(isC && ask){ c = lc = COL.unk; lab = "?"; fill = "rgba(219,39,119,.10)"; }
      else if(isF){ const fin = R.find.includes(key); c = lc = fin ? COL.ans : COL.dstD; fill = fin ? COL.ansF : COL.dstF; lab = A.show === "x" ? `${A.name} = ${vs(A.val)}°` : vs(A.val) + "°"; }
      const near = Math.min(dist(V, pa), dist(V, pb)), fsL = u * .96, half = Math.sin(Math.min(90, A.ref ? 90 : A.val / 2) * D2R);
      /* where "x = 51°" has no room, its value is enough: it is green, and the working says x */
      if(A.show === "x" && isF && (txW(lab, fsL, "mt") / 2 + fsL * .45) / half > near * .62) lab = vs(A.val) + "°"; else if(A.show === "x" && isF) short = vs(A.val) + "°";
      /* a label deep in a narrow angle at the circumference would sit by the centre, and look like the angle there: it goes beside its own
         corner instead (only where the centre is drawn; an angle where two chords cross keeps its label inside it) */
      const deep = !A.ref && !fig.noO && pts.O && dist(V, Os) > r * F.s * .9 ? dist(V, Os) * .55 : null;
      arcSp(sp, "g" + key, V, pa, pb, { deep, r:Math.min(u * 1.6, near * .3) * (A.rr || 1), ref:A.ref, c, fill, short, lab:HIDE("v:" + key, lab), lc, sw:isC ? 3.2 : 2.4, fs:u * (lab.length === 1 ? 1.1 : .96), bo:uses.has(key) ? 1 : 0 });
    });
    /* lengths */
    Object.keys(fig.len).forEach(key => {
      const L = fig.len[key], ci = idx[key], isF = ci != null && found[ci], isC = ci != null && ci === cur && ask, val = (isInt(L.val) ? vs(L.val) : "≈ " + fx(L.val, 2)) + " " + L.u;
      let h = val, c = COL.ink; if(L.show === "x" && !isF){ h = isC ? "?" : L.name; c = COL.unk; } else if(L.show === "x"){ c = COL.ans; h = `x ${isInt(L.val) ? "= " : ""}${val}`; }
      sp.push(sLab("ln" + key, Q[L.a], Q[L.b], Q[L.away], HIDE("v:" + key, h), { fs:u * (h.length === 1 ? 1.15 : .96), pri:4, c, off:L.off, bo:uses.has(key) ? 1 : 0 }));
    });
    return sp;
  }
  function sceneRaw(k){
    const q = S.q; if(!q) return [];
    G.lv = null;
    return q.kind === "use" ? scU(k) : [null, sc1, sc2, sc3, sc4][q.tab](k);
  }

  /* ---------------- the question card's figure ---------------- */
  function cardSVG(){
    const keep = Object.assign({}, G), q = S.q;
    if(q.kind === "ask") return "";
    const W = 440, H = 236;
    Object.assign(G, { W, H, u:14.5, wide:false, card:true, e:1 });
    let out = "";
    try {
      const sp = sceneAt(0), L = [[], [], [], [], []];
      sp.forEach(s => { if(s.t === "hdl") return; const h = renderSprite(s); if(h) L[clamp(s.z == null ? 1 : s.z, 0, 4)].push(h); });
      out = L.map(a => a.join("")).join("");
    } catch(e){ out = ""; }
    Object.assign(G, keep); G.card = false;
    return out ? `<svg class="qFig" viewBox="0 0 ${W} ${H}" aria-hidden="true">${out}</svg>` : "";
  }
  const sceneAt = k => declutter(sceneRaw(k));

  /* ---------------- room for what sits beside the picture ----------------
     A circle is as wide as it is tall, so on a wide board everything that is said or asked goes in a column on its right, and
     the circle has the whole height. The column is there for every step of the question, so the circle never moves or changes
     size. On a narrow board the questions and statements are a strip along the top, a live card sits underneath, and the picture
     makes room for them. */
  let topSig = "", topHs = [];
  function topRes(k){
    const sig = [qKey, Math.round(G.W), G.u.toFixed(2), G.wide, ST.length].join("|");
    if(sig !== topSig){
      topSig = sig;
      const el = document.createElement("div"); el.className = "ov"; el.style.cssText = `visibility:hidden;left:0;top:0;width:${(G.W - 16).toFixed(0)}px;`; $("bOv").appendChild(el);
      topHs = ST.map((s, i) => { const o = ovFor(i).find(x => x.place === "top"); if(!o) return 0; el.innerHTML = o.html; return el.offsetHeight + G.u * .75; });
      el.remove();
    }
    return topHs[k] || 0;
  }
  function resFor(k){
    return { top:0, right:0, bot:0 };
    if(G.wide){ r.right = G.cw + G.u * .4; return r; }
    const side = ovFor(k).find(o => o.place === "side");
    if(side){ const el = OVS[side.key], h = el && el.offsetHeight ? el.offsetHeight : 0; r.bot = h ? h + G.u * .6 : G.u * 8; }
    else r.top = topRes(k);
    return r;
  }

  /* ---------------- labels never collide ----------------
     Each label has places it may go (alts); the first free one is taken, and remembered (ci). While a step plays, a label
     glides from the place it had to the place it will have, both worked out for where the point is now. */
  const HOLD = new Map();
  const cand = (s, i) => i > 0 && s.alts && s.alts[i - 1] ? s.alts[i - 1] : { x:s.x0 == null ? s.x : s.x0, y:s.y0 == null ? s.y : s.y0 };
  function boxOf(s){
    const fs = s.fs || G.u, w = txW(s.h || "", fs, s.cls || "mt"), x = clamp(s.x, w / 2 + 3, Math.max(w / 2 + 3, G.W - w / 2 - 3)), y = clamp(s.y, fs * .9, G.H - fs * .3), p = s.bo ? fs * .22 : 0;
    return { x, y, x0:x - w / 2 - p, x1:x + w / 2 + p, y0:y - fs * .76 - p * .5, y1:y + fs * .16 + p * .5 };
  }
  const hitB = (a, b) => Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0) > 1 && Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0) > 1;
  /* does the circle, or an interval, run through a label? */
  function onRim(c, b){
    const nx = clamp(c.x, b.x0, b.x1) - c.x, ny = clamp(c.y, b.y0, b.y1) - c.y, fx1 = Math.max(Math.abs(b.x0 - c.x), Math.abs(b.x1 - c.x)), fy1 = Math.max(Math.abs(b.y0 - c.y), Math.abs(b.y1 - c.y));
    return Math.hypot(nx, ny) < c.r && Math.hypot(fx1, fy1) > c.r;
  }
  function onLine(l, b){
    let t0 = 0, t1 = 1; const dx = l.x2 - l.x1, dy = l.y2 - l.y1, m = 2;
    for(const [d, p, lo, hi] of [[dx, l.x1, b.x0 + m, b.x1 - m], [dy, l.y1, b.y0 + m, b.y1 - m]]){
      if(Math.abs(d) < 1e-9){ if(p < lo || p > hi) return false; continue; }
      let a = (lo - p) / d, c = (hi - p) / d; if(a > c) [a, c] = [c, a];
      t0 = Math.max(t0, a); t1 = Math.min(t1, c); if(t0 > t1) return false;
    }
    return true;
  }
  function declutter(sp){
    const placed = [], curves = [], lines = [];
    sp.forEach(s => {
      const o = s.o == null ? 1 : s.o; if(o < .3) return;
      if(s.t === "cir" && s.sw >= 2.6 && !s.dash) curves.push(s);
      if((s.t === "ln" && Math.hypot(s.x2 - s.x1, s.y2 - s.y1) > G.u * 1.5 || s.t === "lin") && o > .5) lines.push(s);
      if(s.t === "dim") placed.push(boxOf({ x:(s.x1 + s.x2) / 2, y:(s.y1 + s.y2) / 2 + s.fs * .34, h:s.h, fs:s.fs }));
      if(s.t === "dot" || s.t === "hdl"){ const r = s.r * .9; placed.push({ x0:s.x - r, x1:s.x + r, y0:s.y - r, y1:s.y + r, dot:true }); }
    });
    const marks = sp.filter(s => s.t === "arc" && s.r < G.u * 4 && (s.o == null || s.o > .3)), onMark = (m, b) => { for(let i = 0; i <= 12; i++){ const a = lerp(m.a1, m.a2, i / 12), x = m.x + Math.cos(a) * m.r, y = m.y + Math.sin(a) * m.r; if(x > b.x0 && x < b.x1 && y > b.y0 && y < b.y1) return true; } return false; };
    const T = sp.filter(s => s.t === "tx" && s.h && (s.o == null || s.o > .3)), live = !G.card && S.live && isLive(S.step);
    T.sort((a, b) => (b.pri == null ? 3 : b.pri) - (a.pri == null ? 3 : a.pri));
    T.forEach(s => {
      s.x0 = s.x; s.y0 = s.y;
      const n = 1 + (s.alts ? s.alts.length : 0), order = [...Array(n).keys()], hold = live ? HOLD.get(s.k) : null;
      if(hold > 0 && hold < n){ order.splice(hold, 1); order.unshift(hold); }
      let best = order[0], bs = 1e9;
      const look = () => { best = order[0]; bs = 1e9; for(const i of order){
        const c = cand(s, i), b = boxOf({ x:c.x, y:c.y, h:s.h, fs:s.fs, cls:s.cls, bo:s.bo }), off = Math.abs(b.x - c.x) + Math.abs(b.y - c.y);
        let score = off * .5 + (c.pen || 0); if(G.rc && !G.card && (b.x1 > G.rc.x1 + 2 || b.y0 < G.rc.y0 - 4 || b.y1 > G.rc.y1 + 4)) score += 60; placed.forEach(p => { if(hitB(p, b)) score += p.dot ? 40 : 1000; else if(!p.dot && s.h.length > 6 && hitB(p, { x0:b.x0 - s.fs * .5, x1:b.x1 + s.fs * .5, y0:b.y0, y1:b.y1 })) score += 16; });
        curves.forEach(q => { if(onRim(q, b)) score += 22; }); lines.forEach(q => { if(onLine(q, b)) score += 14; }); marks.forEach(q => { if(s.k !== q.k + "L" && onMark(q, b)) score += 12; });
        if(score < bs - 1e-6){ bs = score; best = i; }
        if(score < 1) break;
      } };
      look(); if(s.hs && bs > 9){ s.h = s.hs; look(); }
      const c = cand(s, best), b = boxOf({ x:c.x, y:c.y, h:s.h, fs:s.fs, cls:s.cls, bo:s.bo });
      s.ci = best; s.x = b.x; s.y = b.y; placed.push(b);
      if(live) HOLD.set(s.k, best);
    });
    return sp;
  }

  /* ---------------- blending ---------------- */
  const hex3 = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const isHex = h => typeof h === "string" && /^#[0-9a-f]{6}$/i.test(h);
  const mixC = (a, b, e) => { if(a === b || !isHex(a) || !isHex(b)) return b; const p = hex3(a), q = hex3(b); return "#" + p.map((v, i) => Math.round(lerp(v, q[i], e)).toString(16).padStart(2, "0")).join(""); };
  /* a sprite may say when it fades in (fi) or out (fo): what moves must be seen from the start of the move.
     A = the step before, at rest; B = this step, at rest (for where its labels go); L = this step as it is now */
  function blend(A, B, L, e){
    const out = [], mA = new Map(), mB = new Map(), mL = new Set(L.map(s => s.k));
    A.forEach(s => mA.set(s.k, s)); B.forEach(s => mB.set(s.k, s));
    const fin = seg(e, .35, .95), fout = 1 - seg(e, 0, .4), O = s => s.o == null ? 1 : s.o;
    A.forEach(a => { if(!mL.has(a.k)) out.push(Object.assign({}, a, { o:O(a) * (a.fo ? 1 - seg(e, a.fo[0], a.fo[1]) : fout) })); });
    L.forEach(l => {
      const a = mA.get(l.k), b = mB.get(l.k), m = Object.assign({}, l);
      if(l.t === "tx" && l.h){
        if(l.hs && b && b.h === l.hs) l.h = m.h = l.hs;
        const ib = b && b.ci != null ? b.ci : a && a.ci != null ? a.ci : 0, ia = a && a.t === "tx" && a.ci != null ? a.ci : ib, p = cand(l, ia), q = cand(l, ib), bx = boxOf({ x:lerp(p.x, q.x, e), y:lerp(p.y, q.y, e), h:l.h, fs:l.fs, cls:l.cls });
        m.x = bx.x; m.y = bx.y;
      }
      if(!a || a.t !== l.t || (a.pts && l.pts && a.pts.length !== l.pts.length)){
        if(a) out.push(Object.assign({}, a, { o:O(a) * fout }));
        m.o = O(l) * (l.fi ? seg(e, l.fi[0], l.fi[1]) : fin); out.push(m); return;
      }
      m.o = lerp(O(a), O(l), e);
      if(a.c) m.c = mixC(a.c, l.c, e);
      if(typeof a.sw === "number" && typeof l.sw === "number") m.sw = lerp(a.sw, l.sw, e);
      if(a.bo != null || l.bo != null) m.bo = lerp(a.bo || 0, l.bo || 0, e);
      if(a.fs && l.fs) m.fs = lerp(a.fs, l.fs, e);
      if(typeof l.h === "string" && a.h !== l.h && !l.cnt){ m.h2 = a.h; m.mix = e; }
      out.push(m);
    });
    return out;
  }
  function frame(){
    const k = S.step; G.e = 1;
    if(k === 0 || S.pr >= 1) return sceneAt(k);
    const e = ease(S.pr), A = sceneAt(k - 1), B = sceneAt(k);
    G.e = e; const L = sceneRaw(k); G.e = 1;
    return blend(A, B, L, e);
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
    return `<text x="${f1(x)}" y="${f1(y)}" font-size="${fs.toFixed(1)}" text-anchor="${a}" class="${cls}${halo ? " halo" : ""}" fill="${c}" opacity="${op.toFixed(3)}"${tr}>${tsp(h)}</text>`;
  }
  const dashA = s => s.dash ? ` stroke-dasharray="${s.dash}"` : "";
  /* drawn in pieces of at most 115°: one long arc between two close points would be thrown off centre by the rounding */
  function arcPath(s, close){
    const d = s.a2 - s.a1; if(Math.abs(d) < .002) return "";
    const at = a => f1(s.x + s.r * Math.cos(a)) + " " + f1(s.y + s.r * Math.sin(a)), n = Math.ceil(Math.abs(d) / 2);
    let A = ""; for(let i = 1; i <= n; i++) A += ` A${f1(s.r)} ${f1(s.r)} 0 0 ${d > 0 ? 1 : 0} ${at(s.a1 + d * i / n)}`;
    return close === "pie" ? `M${f1(s.x)} ${f1(s.y)} L${at(s.a1)}${A} Z` : `M${at(s.a1)}${A}${close ? " Z" : ""}`;
  }
  function renderSprite(s){
    const o = s.o == null ? 1 : s.o;
    if(o <= .003) return "";
    const u = G.u, op = `opacity="${o.toFixed(3)}"`;
    switch(s.t){
      case "pg": return !s.pts || s.pts.length < 3 ? "" : `<polygon points="${s.pts.map(p => f1(p[0]) + "," + f1(p[1])).join(" ")}" fill="${s.fill}" stroke="${s.c}" stroke-width="${(s.sw || 2).toFixed(2)}" stroke-linejoin="round"${dashA(s)} ${op}/>`;
      case "cir": return s.r > 0 && s.r < 1e5 ? `<circle cx="${f1(s.x)}" cy="${f1(s.y)}" r="${f1(s.r)}" fill="${s.fill || "none"}" stroke="${s.c}" stroke-width="${s.sw.toFixed(2)}"${dashA(s)} ${op}/>` : "";
      case "ln": return `<line x1="${f1(s.x1)}" y1="${f1(s.y1)}" x2="${f1(s.x2)}" y2="${f1(s.y2)}" stroke="${s.c}" stroke-width="${(s.sw || 2).toFixed(2)}" stroke-linecap="round"${dashA(s)} ${op}/>`;
      case "lin": {
        const L = Math.hypot(s.x2 - s.x1, s.y2 - s.y1); if(L < 4) return "";
        const d = [(s.x2 - s.x1) / L, (s.y2 - s.y1) / L], n = [-d[1], d[0]], hl = u * .52, w = hl * .42;
        const tip = (x, y, g) => `<path d="M${f1(x)} ${f1(y)}L${f1(x - g * d[0] * hl + n[0] * w)} ${f1(y - g * d[1] * hl + n[1] * w)}L${f1(x - g * d[0] * hl - n[0] * w)} ${f1(y - g * d[1] * hl - n[1] * w)}Z" fill="${s.c}"/>`;
        return `<g ${op}><line x1="${f1(s.x1 + d[0] * hl * .8)}" y1="${f1(s.y1 + d[1] * hl * .8)}" x2="${f1(s.x2 - d[0] * hl * .8)}" y2="${f1(s.y2 - d[1] * hl * .8)}" stroke="${s.c}" stroke-width="${s.sw.toFixed(2)}"${dashA(s)}/>${tip(s.x2, s.y2, 1)}${tip(s.x1, s.y1, -1)}</g>`;
      }
      case "dot": return `<circle cx="${f1(s.x)}" cy="${f1(s.y)}" r="${f1(s.r)}" fill="${s.c}" stroke="#fff" stroke-width="1.6" ${op}/>`;
      case "ra": { const p = [s.x + s.ux * s.s, s.y + s.uy * s.s], q = [p[0] + s.vx * s.s, p[1] + s.vy * s.s], w = [s.x + s.vx * s.s, s.y + s.vy * s.s];
        return `<path d="M${f1(p[0])} ${f1(p[1])} L${f1(q[0])} ${f1(q[1])} L${f1(w[0])} ${f1(w[1])}" fill="none" stroke="${s.c || COL.line}" stroke-width="${(s.sw || 1.9).toFixed(2)}" stroke-linejoin="round" ${op}/>`; }
      case "arc": {
        const d = arcPath(s); if(!d) return "";
        return `<g ${op}>${s.fillA ? `<path d="${arcPath(s, "pie")}" fill="${s.fillA}"/>` : ""}${s.c === "none" ? "" : `<path d="${d}" fill="none" stroke="${s.c}" stroke-width="${(s.sw || 2.4).toFixed(2)}" stroke-linecap="${s.dash ? "butt" : "round"}"${dashA(s)}/>`}</g>`;
      }
      case "sgm": { const d = arcPath(s, true); return d ? `<path d="${d}" fill="${s.fill}" ${op}/>` : ""; }
      case "tx": {
        const fs = s.fs || u, cls = s.cls || "mt", c = s.c || COL.ink;
        if(!s.h && !s.h2) return "";
        let bg = "";
        if(s.bo > .01 && s.h){ const w = txW(s.h, fs, cls) + fs * .5; bg = `<rect x="${f1(s.x - w / 2)}" y="${f1(s.y - fs * .92)}" width="${f1(w)}" height="${f1(fs * 1.24)}" rx="${f1(fs * .3)}" fill="${COL.hi}" opacity="${(o * s.bo).toFixed(3)}"/>`; }
        if(s.h2 != null && s.mix < 1 && s.h2 !== s.h)
          return bg + oneText(s.x, s.y, s.h2, fs, "middle", cls, c, o * (1 - seg(s.mix, 0, .5)), !(s.bo > .5)) + oneText(s.x, s.y, s.h || "", fs, "middle", cls, c, o * seg(s.mix, .5, 1), !(s.bo > .5));
        { const t = oneText(s.x, s.y, s.h, fs, "middle", cls, c, o, !(s.bo > .5)); return bg + (cls === "mt" ? italP(t) : t); }
      }
      case "dim": {
        const t = u * .32, dx = s.x2 - s.x1, dy = s.y2 - s.y1, L = Math.hypot(dx, dy); if(L < 4) return "";
        const ux = dx / L, uy = dy / L, mx = (s.x1 + s.x2) / 2, my = (s.y1 + s.y2) / 2, fs = s.fs, w = txW(s.h, fs, "mt"), gap = Math.abs(ux) * w / 2 + Math.abs(uy) * fs * .55 + fs * .2;
        let h = `<path d="M${f1(s.x1 - s.nx * t)} ${f1(s.y1 - s.ny * t)} L${f1(s.x1 + s.nx * t)} ${f1(s.y1 + s.ny * t)} M${f1(s.x2 - s.nx * t)} ${f1(s.y2 - s.ny * t)} L${f1(s.x2 + s.nx * t)} ${f1(s.y2 + s.ny * t)}`;
        const fits = L > gap * 2 + 8;
        h += fits ? ` M${f1(s.x1)} ${f1(s.y1)} L${f1(mx - ux * gap)} ${f1(my - uy * gap)} M${f1(mx + ux * gap)} ${f1(my + uy * gap)} L${f1(s.x2)} ${f1(s.y2)}"/>` : ` M${f1(s.x1)} ${f1(s.y1)} L${f1(s.x2)} ${f1(s.y2)}"/>`;
        return `<g ${op} stroke="${s.c}" stroke-width="1.8" fill="none">${h}</g>` + oneText(fits ? mx : mx + Math.abs(uy) * (w / 2 + fs * .5), my + fs * .34, s.h, fs, "middle", "mt", s.c, o, true);
      }
      case "hdl": return `<g ${op}><circle cx="${f1(s.x)}" cy="${f1(s.y)}" r="${f1(s.r * 1.75)}" fill="${s.c}" opacity=".16"/><circle cx="${f1(s.x)}" cy="${f1(s.y)}" r="${f1(s.r)}" fill="#fff" stroke="${s.c}" stroke-width="3"/></g>`;
      case "raw": return `<g ${op}>${s.svg}</g>`;
    }
    return "";
  }
  let lastSvg = "";
  function renderBoard(){
    const sp = frame(), L = [[], [], [], [], []];
    sp.forEach(s => { const h = renderSprite(s); if(h) L[clamp(s.z == null ? 1 : s.z, 0, 4)].push(h); });
    const out = L.map(a => a.join("")).join("");
    if(out !== lastSvg){ $("board").innerHTML = out; lastSvg = out; }
    G.handles = sp.filter(s => s.t === "hdl" && s.o > .5).map(s => ({ k:s.k, x:s.x, y:s.y, r:s.r }));
  }

  /* ---------------- on top of the board ---------------- */
  /* a pronumeral in a label on the board is italic, as it is in the working */
  const italP = h => h.replace(/>([^<>]+)</g, (m, t) => ">" + t.replace(/(^|[^A-Za-z&;#])([a-ln-z])(?![A-Za-z;])/g, '$1<tspan font-style="italic">$2</tspan>') + "<");
  const cardWrap = (inner, cls) => `<div class="ovCard${cls ? " " + cls : ""}" style="font-size:${Math.max(G.u * .92, 13.6).toFixed(1)}px">${inner}</div>`;
  const chip = (act, v, t, st, dis) => `<button type="button" class="ovChip${st || ""}" data-act="${act}" data-v="${v}"${dis ? " disabled" : ""}>${t}</button>`;
  /* something to say: in the column on a wide board, or along the top on a narrow one */
  const sayIt = (key, head, body) => G.wide ? { key, place:"side", html:cardWrap((head ? `<div class="vHead">${head}</div>` : "") + body, "sayC") } : { key, place:"top", html:`<div class="ovRow">${head ? `<span class="ovAsk">${head}</span>` : ""}${body}</div>` };
  function ovFor(k){
    const st = ST[k], out = [];
    return out;
    if(st.ask){
      const v = S.votes[st.id], ok = st.ask.ok, cls = o => v == null ? "" : o === v ? (o === ok ? " ok" : " no") : o === ok ? " ok" : "";
      const chips = st.ask.opts.map(([o, t]) => chip("vote", o, t, cls(o))).join("");
      out.push(sayIt("ask", st.ask.q, G.wide ? `<div class="askL${st.ask.opts.every(o => o[1].length < 7) ? " two" : ""}">${chips}</div>` : chips));
    }
    else if(st.id === "given") out.push(sayIt("task", "", `<div class="taskW">${NB(S.R.words)}</div><div class="taskA">${S.R.ask}</div>`));
    else if(st.side) out.push({ key:"side", place:"side", html:cardWrap(st.side()) });
    else if(st.say) out.push(sayIt("say", "", `<div class="${st.say.big ? "sayB stmt" : "sayT"}">${st.say.big || st.say.t}</div>`));
    return out;
  }
  const OVS = {};
  function renderOverlay(){
    const k = S.step, box = $("bOv"), u = G.u, want = [], prog = k === 0 ? 0 : S.pr >= 1 ? 1 : ease(S.pr);
    const now = ovFor(k), was = S.pr < 1 && k > 0 ? ovFor(k - 1) : [];
    now.forEach(o => { const w = was.find(x => x.key === o.key && x.html === o.html); want.push([o, w ? 1 : seg(prog, .35, 1), o.key]); });
    /* the one before fades out under its own key, so its words don't change while it goes */
    was.forEach(o => { if(!now.some(x => x.key === o.key && x.html === o.html)) want.push([o, 1 - seg(prog, 0, .35), o.key + "~"]); });
    const keep = new Set();
    want.forEach(([o, op, key]) => {
      keep.add(key);
      let el = OVS[key];
      if(!el){ el = document.createElement("div"); el.className = "ov"; box.appendChild(el); OVS[key] = el; el.dataset.sig = ""; }
      if(el.dataset.sig !== o.html){ el.innerHTML = o.html; el.dataset.sig = o.html; }
      const style = o.place === "top" ? `left:8px;right:8px;top:${(u * .35).toFixed(0)}px;`
        : G.wide ? `right:${(u * .4).toFixed(0)}px;top:${(u * .5).toFixed(0)}px;width:${G.cw.toFixed(0)}px;` : `left:8px;right:8px;bottom:${(u * .3).toFixed(0)}px;`;
      el.style.cssText = style + `opacity:${op.toFixed(3)};`;
      el.classList.toggle("on", op > .6 && !key.endsWith("~"));
      /* a card that is taller than the board (large text on a short screen) gets smaller text */
      if(G.wide && o.place === "side"){
        const c = el.firstElementChild, id = [qKey, k, G.H | 0, u.toFixed(2)].join("|"), base = Math.max(u * .92, 13.6); if(el.fitId !== id){ el.fitId = id; el.fitZ = 1; }
        for(let i = 0; i < 12; i++){ if(el.fitZ < 1) c.style.fontSize = (base * el.fitZ).toFixed(1) + "px"; const h = c.offsetHeight, m = G.H - u * .75; if(h <= m || el.fitZ < .55) break; el.fitZ *= clamp(m / h, .8, .98); }
      }
    });
    Object.keys(OVS).forEach(key => { if(!keep.has(key)){ OVS[key].remove(); delete OVS[key]; } });
  }

  /* ---------------- the cards beside a picture that moves ---------------- */
  const rowV = (n, v, c) => `<div class="vRow"${c ? ` style="color:${c}"` : ""}><span>${n}</span><span>${v}</span></div>`;
  const sayV = (t, good) => `<div class="vSay${good ? " good" : ""}">${t}</div>`;
  const btns = b => `<div class="ovBtns">${b}</div>`;
  const dgH = v => `${NUM(vs(Math.round(v * 10) / 10))}°`;
  const isSemi = r => Math.abs(arcW(r) - 180) < .01;
  function sideArc(){
    const L = needLive(), r = arcNot(L.a, L.b, L.p), big = arcW(r) > 180.01, semi = isSemi(r);
    return `<div class="vHead">${ANG("APB")} stands on the ${semi ? "arc" : big ? "major arc" : "minor arc"} ${PT("AB")}</div>` + sayV(semi ? "AB is a diameter, so both arcs are semicircles." : `P is on the ${big ? "minor" : "major"} arc, so the angle stands on the ${big ? "major" : "minor"} arc.`) +
      `<p class="vNote" style="color:${COL.rad}">At the centre, ${semi ? "the straight angle AOB" : big ? `the ${RX("AOB")}` : ANG("AOB")} stands on the same arc.</p>` + btns(chip("follow", "1", "Follow the arms") + chip("hop", "1", "P to the other arc"));
  }
  function sideCentre(){
    const L = needLive(), r = arcNot(L.a, L.b, L.p), v = arcW(r), big = v > 180.01, semi = isSemi(r), wa = angN(L.p + 180 - L.a), wb = angN(L.p + 180 - L.b), arm = Math.abs(wa) < .01 || Math.abs(wb) < .01;
    const head = semi ? "AB is a diameter" : big ? "The reflex angle" : arm ? "The centre is on an arm" : wa * wb < 0 ? "The centre is inside the angle" : "The centre is outside the angle";
    return `<div class="vHead">${head}</div>` + rowV(big ? `Reflex ${ANG("AOB")}` : ANG("AOB"), dgH(v), COL.rad) + rowV(ANG("APB"), dgH(v / 2), COL.ch) + sayV(`${dgT(v)} = 2 × ${dgT(v / 2)}`, true) +
      btns(chip("cas", "in", "Inside") + chip("cas", "arm", "On an arm") + chip("cas", "out", "Outside") + chip("cas", "ref", "Reflex") + chip("xy", "1", L.xy ? "Hide x and y" : "Show x and y", L.xy ? " on" : ""));
  }
  function sideSame(){
    const L = needLive(), r1 = arcNot(L.a, L.b, L.p), r2 = arcNot(L.a, L.b, L.q), same = Math.abs(md(r1[0] - r2[0])) < .01, vp = arcW(r1) / 2, vq = arcW(r2) / 2, semi = isSemi(r1);
    return `<div class="vHead">${semi ? "Angles in a semicircle" : same ? "The same arc" : "Different arcs"}</div>` + rowV(ANG("APB"), dgH(vp), COL.ch) + rowV(ANG("AQB"), dgH(vq), BLU) + (same && !semi ? "" : rowV("Together", dgH(vp + vq))) +
      sayV(semi ? "AB is a diameter, so both angles are 90°." : same ? "They stand on the same arc, so they are equal." : `They stand on different arcs. They add to 180°, wherever the points are.`, semi || same) +
      btns(chip("sm", "dia", "Diameter") + chip("sm", "same", "Same arc") + chip("sm", "diff", "Different arcs"));
  }
  function sideCyc(){
    const L = needLive(), X = L.P.map(a => onC(a)), offC = L.off && Math.abs(dist(L.D, O0) - 1) > 1e-6; if(L.off) X[3] = L.D;
    const e = anglesOf(X), a = offC ? e.map(v => Math.round(v)) : e.map(v => Math.round(v * 2) / 2), T = (i, j, c) => rowV(`<span class="nw">${ANG("ABCD"[i])} + ${ANG("ABCD"[j])}</span>`, `${vs(a[i] + a[j])}°`, c);
    return `<div class="vHead">${offC ? "Not cyclic" : "A cyclic quadrilateral"}</div>` + T(0, 2, COL.ch) + T(1, 3, COL.dstD) + sayV(offC ? `D is ${dist(L.D, O0) > 1 ? "outside" : "inside"} the circle: opposite angles don’t add to 180°.` : "All four corners are on the circle: opposite angles add to 180°.", !offC) +
      btns(chip("off", "1", L.off ? "Put D back" : "Take D off the circle", L.off ? " on" : "") + chip("cyc", "rect", "Rectangle") + chip("cyc", "kite", "Kite") + chip("cyc", "reset", "Start again"));
  }
  return {
      reset(){ lastSvg = ""; HOLD.clear(); },
      get $(){ return $; },
      get ANG(){ return ANG; },
      get ANGN(){ return ANGN; },
      get ANSL(){ return ANSL; },
      get ANSS(){ return ANSS; },
      get BLU(){ return BLU; },
      get CC(){ return CC; },
      get CEN(){ return CEN; },
      get CODE(){ return CODE; },
      get COL(){ return COL; },
      get CONF(){ return CONF; },
      get D2R(){ return D2R; },
      get DBL(){ return DBL; },
      get DEFQ(){ return DEFQ; },
      get DG(){ return DG; },
      get DIA(){ return DIA; },
      get E4(){ return E4; },
      get FAMS(){ return FAMS; },
      get FAMS5(){ return FAMS5; },
      get FAM_NAME(){ return FAM_NAME; },
      get FONTS(){ return FONTS; },
      get G(){ return G; },
      get GOLD(){ return GOLD; },
      get HALF(){ return HALF; },
      get HIDE(){ return HIDE; },
      get HOLD(){ return HOLD; },
      get IDX(){ return IDX; },
      get KIND(){ return KIND; },
      get LET4(){ return LET4; },
      get LITD(){ return LITD; },
      get LV(){ return LV; },
      get MC(){ return MC; },
      get MINUS(){ return MINUS; },
      get NAMEH(){ return NAMEH; },
      get NB(){ return NB; },
      get NUM(){ return NUM; },
      get O0(){ return O0; },
      get OPPL(){ return OPPL; },
      get OVS(){ return OVS; },
      get PT(){ return PT; },
      get RAD(){ return RAD; },
      get RCOL(){ return RCOL; },
      get RS(){ return RS; },
      get RX(){ return RX; },
      get S(){ return S; },
      get SENT(){ return SENT; },
      get SQ(){ return SQ; },
      get ST(){ return ST; },
      get TABS(){ return TABS; },
      get TH(){ return TH; },
      get TRI(){ return TRI; },
      get TRIPLES(){ return TRIPLES; },
      get TURNS(){ return TURNS; },
      get TW(){ return TW; },
      get UN(){ return UN; },
      get USE(){ return USE; },
      get WHY(){ return WHY; },
      get WL(){ return WL; },
      get X_(){ return X_; },
      get acosD(){ return acosD; },
      get add2(){ return add2; },
      get angAt(){ return angAt; },
      get angN(){ return angN; },
      get angQ(){ return angQ; },
      get anglesOf(){ return anglesOf; },
      get arcC(){ return arcC; },
      get arcNot(){ return arcNot; },
      get arcPath(){ return arcPath; },
      get arcSp(){ return arcSp; },
      get arcW(){ return arcW; },
      get arcs4(){ return arcs4; },
      get armS(){ return armS; },
      get atS(){ return atS; },
      get blend(){ return blend; },
      get boxC(){ return boxC; },
      get boxFor(){ return boxFor; },
      get boxOf(){ return boxOf; },
      get btns(){ return btns; },
      get buildSteps(){ return buildSteps; },
      get cam(){ return cam; },
      get camAt(){ return camAt; },
      get cand(){ return cand; },
      get cap(){ return cap; },
      get cardSVG(){ return cardSVG; },
      get cardWrap(){ return cardWrap; },
      get cenOf(){ return cenOf; },
      get cenS(){ return cenS; },
      get chevS(){ return chevS; },
      get chip(){ return chip; },
      get cirS(){ return cirS; },
      get clamp(){ return clamp; },
      get clashR(){ return clashR; },
      get clearN(){ return clearN; },
      get cosD(){ return cosD; },
      get cross2(){ return cross2; },
      get dashA(){ return dashA; },
      get declutter(){ return declutter; },
      get derive(){ return derive; },
      get dgH(){ return dgH; },
      get dgT(){ return dgT; },
      get dimSp(){ return dimSp; },
      get dirV(){ return dirV; },
      get dist(){ return dist; },
      get dot2(){ return dot2; },
      get dotS(){ return dotS; },
      get drawSt(){ return drawSt; },
      get ease(){ return ease; },
      get endOf(){ return endOf; },
      get ends3(){ return ends3; },
      get esc(){ return esc; },
      get ev(){ return ev; },
      get f1(){ return f1; },
      get figAlg(){ return figAlg; },
      get figArrow(){ return figArrow; },
      get figBow(){ return figBow; },
      get figCC(){ return figCC; },
      get figCenQ(){ return figCenQ; },
      get figDiaQ(){ return figDiaQ; },
      get figExt(){ return figExt; },
      get figIso(){ return figIso; },
      get figIsoQ(){ return figIsoQ; },
      get figOpp(){ return figOpp; },
      get figPar(){ return figPar; },
      get figRefl(){ return figRefl; },
      get figSemi(){ return figSemi; },
      get figSemiD(){ return figSemiD; },
      get figSemiL(){ return figSemiL; },
      get fitTo(){ return fitTo; },
      get fourAt(){ return fourAt; },
      get frame(){ return frame; },
      get fx(){ return fx; },
      get ghosts(){ return ghosts; },
      get hdg(){ return hdg; },
      get hdlS(){ return hdlS; },
      get hex3(){ return hex3; },
      get hitB(){ return hitB; },
      get insA(){ return insA; },
      get isHex(){ return isHex; },
      get isInt(){ return isInt; },
      get isLive(){ return isLive; },
      get isS(){ return isS; },
      get isSemi(){ return isSemi; },
      get isSq(){ return isSq; },
      get italP(){ return italP; },
      get lastStep(){ return lastStep; },
      get lastSvg(){ return lastSvg; },
      get layoutBoard(){ return layoutBoard; },
      get lerp(){ return lerp; },
      get lerp2(){ return lerp2; },
      get letO(){ return letO; },
      get linD(){ return linD; },
      get linH(){ return linH; },
      get linT(){ return linT; },
      get lineS(){ return lineS; },
      get litS(){ return litS; },
      get lnS(){ return lnS; },
      get makeAlg(){ return makeAlg; },
      get makeAsk(){ return makeAsk; },
      get makeQ(){ return makeQ; },
      get makeUse(){ return makeUse; },
      get md(){ return md; },
      get meetP(){ return meetP; },
      get mid(){ return mid; },
      get mixC(){ return mixC; },
      get mixV(){ return mixV; },
      get mkF(){ return mkF; },
      get mul2(){ return mul2; },
      get needLive(){ return needLive; },
      get nmL(){ return nmL; },
      get norm(){ return norm; },
      get okQ(){ return okQ; },
      get onC(){ return onC; },
      get onLine(){ return onLine; },
      get onRim(){ return onRim; },
      get oneText(){ return oneText; },
      get outN(){ return outN; },
      get ovFor(){ return ovFor; },
      get pgS(){ return pgS; },
      get pick(){ return pick; },
      get plain(){ return plain; },
      get pose1(){ return pose1; },
      get pose2(){ return pose2; },
      get pose3(){ return pose3; },
      get pose4(){ return pose4; },
      get poseNow(){ return poseNow; },
      get proveQ(){ return proveQ; },
      get ptL(){ return ptL; },
      get qSig(){ return qSig; },
      get quadA(){ return quadA; },
      get quadSegs(){ return quadSegs; },
      get raSp(){ return raSp; },
      get radS(){ return radS; },
      get radText(){ return radText; },
      get reasonText(){ return reasonText; },
      get reduceMotion(){ return reduceMotion; },
      get renderBoard(){ return renderBoard; },
      get renderOverlay(){ return renderOverlay; },
      get renderSprite(){ return renderSprite; },
      get resFor(){ return resFor; },
      get ring(){ return ring; },
      get rnd(){ return rnd; },
      get roomDir(){ return roomDir; },
      get rootH(){ return rootH; },
      get rootT(){ return rootT; },
      get rotP(){ return rotP; },
      get rowV(){ return rowV; },
      get rsnTop(){ return rsnTop; },
      get runS(){ return runS; },
      get sArea(){ return sArea; },
      get sLab(){ return sLab; },
      get save(){ return save; },
      get sayIt(){ return sayIt; },
      get sayV(){ return sayV; },
      get sc1(){ return sc1; },
      get sc2(){ return sc2; },
      get sc3(){ return sc3; },
      get sc4(){ return sc4; },
      get scAsk(){ return scAsk; },
      get scPage(){ return scPage; },
      get scU(){ return scU; },
      get sceneAt(){ return sceneAt; },
      get sceneRaw(){ return sceneRaw; },
      get scrD(){ return scrD; },
      get seg(){ return seg; },
      get semiC(){ return semiC; },
      get setTab(){ return setTab; },
      get sgmC(){ return sgmC; },
      get shuffle(){ return shuffle; },
      get sideArc(){ return sideArc; },
      get sideCentre(){ return sideCentre; },
      get sideCyc(){ return sideCyc; },
      get sideSame(){ return sideSame; },
      get sinD(){ return sinD; },
      get stepsArc(){ return stepsArc; },
      get stepsAsk(){ return stepsAsk; },
      get stepsCentre(){ return stepsCentre; },
      get stepsCyclic(){ return stepsCyclic; },
      get stepsSame(){ return stepsSame; },
      get stepsUse(){ return stepsUse; },
      get sub2(){ return sub2; },
      get sweepP(){ return sweepP; },
      get tickS(){ return tickS; },
      get tipOf(){ return tipOf; },
      get topHs(){ return topHs; },
      get topRes(){ return topRes; },
      get topSig(){ return topSig; },
      get tsp(){ return tsp; },
      get txS(){ return txS; },
      get txW(){ return txW; },
      get valE(){ return valE; },
      get visLen(){ return visLen; },
      get vs(){ return vs; },
      get wordS(){ return wordS; },
      get worldOf(){ return worldOf; },
      get wrongRs(){ return wrongRs; },
      get xyS(){ return xyS; }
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
/* a scale factor as written: a whole number, a terminating decimal (1.5), or a fraction (4/3); a reduction as a fraction (½) */
const terminD = d => { d = Math.round(d); while(d % 2 === 0) d /= 2; while(d % 5 === 0) d /= 5; return d === 1; };
const kHTML = k => k.d === 1 ? String(k.n) : terminD(k.d) && k.v > 1 ? vsN(k.v) : FRH(k.n, k.d);
const kPlain = k => k.d === 1 ? String(k.n) : terminD(k.d) && k.v > 1 ? vsN(k.v) : `${k.n}/${k.d}`;
const KS = k => `<span class="cK">${kHTML(k)}</span>`;
const andJ = a => a.length <= 1 ? a.join("") : a.slice(0, -1).join(", ") + " and " + a[a.length - 1];

/* =====================================================================
   THE TOOLS' OWN PICTURES, DRAWN SMALL: a tool's board for a question
   at one step (as its question card does), so the picture on the card
   is the picture the model starts from. Each engine has one state; every
   picture is drawn when a paper is made, before any model is loaded, and
   the state is put back afterwards. ePic.geo = where the circle is in
   the last picture (for the arcs a student can click).
   ===================================================================== */
let picDirty = false;
const TRANSIENT = ["live", "go", "drag", "tw"];
function ePic(key, mq, R, stepId, o){
  o = o || {};
  const E0 = ENG[key]; if(!E0) return "";
  const S = E0.S, G = E0.G;
  const keepG = Object.assign({}, G), keepSet = Object.assign({}, S.set), keep = {};
  Object.keys(S).forEach(k => { if(k !== "set") keep[k] = S[k]; });
  Object.assign(S.set, { pred:false, why:false });
  S.q = mq; S.R = R || E0.derive(mq);
  TRANSIENT.forEach(k => { if(k in S) S[k] = null; });
  if("votes" in S) S.votes = {};
  const W = o.W || 460, H = o.H || 270;
  /* o.maskV: values this picture hides (a found angle shown as ?), as if it were the model before checking */
  const keepMQ = MQ; MQ = o.maskV ? { settled:false, maskV:o.maskV } : null;
  let out = "", geo = null;
  try{
    E0.buildSteps();
    const k = E0.IDX[stepId || "card"] != null ? E0.IDX[stepId || "card"] : 0;
    Object.assign(G, { W, H, u:o.u || 14, wide:false, card:true, e:1 });
    S.step = k; S.pr = 1;
    const sp = E0.sceneAt(k), L = [[], [], [], [], []];
    ePic.sp = sp;
    sp.forEach(s => { if(s.t === "cir" && s.k === "c") geo = { x:s.x, y:s.y, r:s.r }; if(s.t === "hdl") return; if(o.skip && o.skip(s)) return; const h = E0.renderSprite(s); if(h) L[clamp(s.z == null ? 1 : s.z, 0, 4)].push(h); });
    out = L.map(a => a.join("")).join("");
  } catch(e){ if(window.__CAQ_DEBUG__) console.error(e); out = ""; }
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
  ePic.geo = geo ? Object.assign({ vb }, geo) : null;
  return `<svg class="pcPic ePic e${key}" viewBox="${vb.join(" ")}" data-vw="${vb[2]}" data-vh="${vb[3]}" role="img" aria-label="${esc(o.aria || "The circle for this question")}">${out}${o.over ? o.over(ePic.geo) : ""}</svg>`;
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
const PARSE_MSG = { empty:"Type your answer first.", num:"Type a number, like 57 or 12.5.", vals:"Fill in every box first.", reasons:"Choose a reason as well." };
/* =====================================================================
   QUESTIONS — the figures come from the teaching tools' own makers (or
   are built in the same format, for a single step), with a chain of
   reasoning: each link has a value, a reason and the arc it uses. So the
   question, the answer, the working and the model can't disagree.

   An item: { cat, eng ("ftc", "fta" or null), mq (the tool's question), R
   (its figure and chain), stop (the last model step before checking),
   start (the step it opens on), maskV (values hidden until checked), q,
   pic, steps:[one] }. A step is
     chain  a value and a reason for every row (the usual question),
     mc     a choice (words, or small pictures, or arcs to click).
   ===================================================================== */
const stepOf = (cat, t, extra) => Object.assign({ t, cat, vals:[], first:null, last:false, marks:null, nudges:0, nudgeText:null, fixText:null, skipped:false, sel:null }, extra);
function itemOf(o, lines, step){
  return { cat:o.cat, eng:o.mq ? o.eng : null, mq:o.mq || null, R:o.R || null, stop:o.stop, start:o.start || null, maskV:o.maskV || null, q:o.q, pic:o.pic || "", lines, steps:[step],
    view:o.view || "", key:o.key || "", same:!!o.same, after:!!o.after, tap:o.tap || null, hint0:o.hint0 || "", chainR:o.chainR || null, figW:o.figW || null, n0T:o.n0T || "", givenT:o.givenT || "", stepT:o.stepT || null };
}
const LVN = { sweet:0, mild:1, medium:2, spicy:3 };
const lvAt = (level, a) => a[LVN[level]];
/* a choice: the right one first, shuffled (keep: in the order given) */
function MC(o){
  const raw = o.opts.map((h, i) => ({ h, ok:o.right != null ? i === o.right : i === 0, why:(o.whys || [])[i] || null, id:(o.ids || [])[i] }));
  const opts = o.keep ? raw : shuffle(raw);
  const it = itemOf(o, [], stepOf(o.cat, "mc", { opts, why:o.why }));
  const longest = Math.max(...opts.map(x => String(x.h).replace(/<[^>]+>/g, "").length));
  it.mcPics = !!o.pics; it.sideBy = !!o.sideBy; it.mcRow = !!o.row && longest <= 24; it.mcTwo = !it.mcPics && (!!o.two || (!!o.row && longest > 24));
  return it;
}

/* ---------------- the reasons ---------------- */
const A_RS = {}, QCONF = {};
Object.keys(ENG).forEach(k => { Object.assign(A_RS, ENG[k].RS); Object.assign(QCONF, ENG[k].CONF); });
/* wrong reasons for a step both tools leave out; and none that would also be true beside the right one */
Object.assign(QCONF, { midB:["tanR", "eqAng", "iso"], perpB:["eqDist", "tanR", "pyth"], pyth:["tri", "perpB", "iso"], eqAng:["iso", "eqDist", "tri"], eqDist:["perpB", "eqAng", "tanR"], distEq:["perpB", "eqAng", "tanR"] });
if(!ENG.ftc) QCONF.pyth = ["tri", "cc", "same"];
/* short names, for a list to choose from beside several steps (the full wording is on the buttons and in the working) */
const RSHORT = { cc:"angle at the centre is twice", same:"angles standing on the same arc", semi:"angle in a semicircle", cyc:"opposite angles, cyclic quad", cycE:"exterior angle, cyclic quad",
  perpB:"perpendicular from the centre", midB:"centre to midpoint of chord", eqAng:"equal chords, equal angles", eqDist:"equal chords, equal distances", distEq:"equal distances, equal chords",
  tanR:"tangent ⊥ radius", alt:"alternate angles, parallel lines" };
const RSN = k => A_RS[k] ? A_RS[k].t : k;
const RSS = k => RSHORT[k] || RSN(k);
/* what each reason is for: said when it is chosen and doesn't fit */
const USEIT = {
  cc:"it is for an angle at the centre and an angle at the circumference standing on the same arc",
  same:"it is for two angles at the circumference standing on the same arc",
  semi:"it is for an angle at the circumference standing on a diameter",
  cyc:"it is for two opposite corners of a quadrilateral with all four corners on the circle",
  cycE:"it is for a cyclic quadrilateral with one side extended",
  iso:"it is for the two base angles of a triangle with two equal sides",
  tri:"it is for the three angles of one triangle",
  triE:"it is for a triangle with one side extended",
  point:"it is for all the angles round one point",
  line:"it is for angles side by side on a straight line",
  alt:"it needs a pair of parallel lines",
  pyth:"it is for the three sides of a right-angled triangle",
  perpB:"it is for a line from the centre at right angles to a chord",
  midB:"it is for a line from the centre to the midpoint of a chord",
  bisO:"it is for finding the centre",
  eqAng:"it compares the angles at the centre that equal chords make",
  eqDist:"it starts with equal chords and gives equal distances from the centre",
  distEq:"it starts with equal distances from the centre and gives equal chords",
  tanR:"it is for a tangent and the radius to the point where it touches",
  rad:"it is for two radii of the same circle"
};
/* the reasons fall into these groups in the results */
const RCAT = { cc:"cr-cc", same:"cr-same", semi:"cr-semi", cyc:"cr-cyc", cycE:"cr-cyce", perpB:"cr-perp", midB:"cr-perp", bisO:"cr-perp", eqAng:"cr-equal", eqDist:"cr-equal", distEq:"cr-equal", tanR:"cr-tan", draw:"cr-draw" };
const rcat = k => RCAT[k] || "cr-gen";

/* ---------------- words ---------------- */
/* a pronumeral in a sentence is italic */
const itX = s => String(s).replace(/(^|[^A-Za-z&;#<\/])([xyr])(?![A-Za-z;>])/g, '$1<i class="mv">$2</i>').replace(/(\d)([xy])(?![A-Za-z])/g, '$1<i class="mv">$2</i>');
const nbW = s => String(s).replace(/∠([A-Z]+) = /g, "∠$1\u00a0=\u00a0").replace(/([A-Z]{2}) ([=⊥∥]) /g, "$1\u00a0$2\u00a0").replace(/(\d) (cm|m|km)\b/g, "$1\u00a0$2");
const wq = s => itX(nbW(s));
/* the working, one line for each step, as it is written: the reason in brackets */
function solHTML(R, from){
  if(!R.chain.length) return "";
  return `<div class="sol">` + R.chain.slice(from || 0).filter(c => !c.draw).map(c => c.lines.map(h => `<div class="solL">${typeof h === "string" ? h : h.sent != null ? h.sent : h.h}</div>`).join("")).join("") + `</div>`;
}

/* ---------------- slips: a wrong value that comes from a known mistake ---------------- */
/* a family of quizzes can add its own: f(c, R, u, v, add), u = the values the step uses. They come first */
const SLIPX = [];
const given = (R, k) => { const a = R.fig.ang[k], l = R.fig.len[k], c = R.chain.find(x => x.key === k); return a ? a.val : l ? l.val : c ? c.val : null; };
function slipsFor(c, R){
  const u = (c.uses || []).map(k => given(R, k)).filter(v => v != null), v = c.val, out = [], add = (x, msg) => { if(x != null && isFinite(x) && x > 0) out.push({ x, msg }); };
  const len = c.u !== "°" && c.u !== "";
  if(R.alg && c.key === "alg"){ (R.algSlips || []).forEach(s => add(s.x, s.msg)); return out; }
  SLIPX.forEach(f => f(c, R, u, v, add));
  if(c.r === "cc" && u.length){
    const atO = /^(O|AOB|BOD|BOC|R)$/.test(c.key) && R.fig.ang[c.key] && R.fig.ang[c.key].v === "O";
    if(u.length === 1){
      if(atO){ add(u[0] / 2, "You halved it. The angle at the centre is the bigger one: twice the angle at the circumference."); add(u[0], "Those two aren’t equal: one is at the centre, so it is twice the other."); add(360 - 2 * u[0], "That is the other angle at the centre. Follow the arms to see which arc the angle at the circumference stands on."); }
      else { add(u[0] * 2, "You doubled it. The angle at the circumference is the smaller one: half of the angle at the centre."); add(u[0], "Those two aren’t equal: one is at the centre, so it is twice the other."); add((360 - u[0]) / 2, "That is half of the reflex angle. Follow the arms to see which arc this angle stands on."); }
      add(180 - u[0], "Those angles don’t add to 180°: one is twice the other.");
    }
  }
  if(c.r === "same" && u.length === 1){ add(u[0] * 2, "Both angles are at the circumference, so neither is twice the other: they are equal."); add(u[0] / 2, "Both angles are at the circumference, so neither is twice the other: they are equal."); add(180 - u[0], "Angles standing on the same arc are equal. They don’t add to 180°."); }
  if(c.r === "cyc" && u.length === 1){ add(u[0], "Opposite angles of a cyclic quadrilateral add to 180°. They aren’t equal."); add(360 - u[0], "Opposite angles add to 180°, not 360°."); add(90 - u[0], "Opposite angles add to 180°, not 90°."); add(u[0] / 2, "Opposite angles of a cyclic quadrilateral add to 180°."); }
  if(c.r === "cycE" && u.length === 1){ add(180 - u[0], "That would be the angle beside it. The exterior angle is equal to the interior angle at the opposite corner."); add(2 * u[0], "They are equal: there is no angle at the centre here."); }
  if(c.r === "iso" && u.length === 1){
    if(Math.abs(u[0] - v) < 1e-6){ add(180 - 2 * u[0], "That is the angle between the two equal sides. The base angles are equal to each other."); add(180 - u[0], "That is the other two angles of the triangle together. The base angles are equal to each other."); add((180 - u[0]) / 2, "The angle you know is a base angle already. The other base angle is equal to it."); }
    else { add(180 - u[0], "That is both base angles together: share it equally between them."); add(u[0], "The equal angles are the base angles, opposite the equal sides. The angle you know is the one between those sides."); add(180 - 2 * u[0], "The angle you know is between the equal sides, so it isn’t one of the base angles."); }
  }
  if(c.r === "tri"){ u.forEach(x => { add(180 - x, "Take away all of the other angles in the triangle, not just one."); }); add(u.reduce((a, b) => a + b, 0), "That is the other angles added. Take that away from 180°."); if(u.length === 1) add(360 - 90 - u[0], "The angles of a triangle add to 180°, not 360°."); }
  if(c.r === "point" && u.length === 1){ add(180 - u[0], "Angles at a point add to 360°. (180° is for a straight line.)"); add(u[0] / 2, "Angles at a point add to 360°."); }
  if(c.r === "eqAng" && u.length === 1 && c.u === "°") add((180 - u[0]) / 2, "That is a base angle of the triangle. The angles at the centre are equal.");
  if(c.r === "perpB" && u.length === 1){ add(u[0], "Compare the whole chord with half of it: the perpendicular from the centre cuts the chord in half."); add(v > u[0] ? u[0] / 2 : u[0] * 2, v > u[0] ? "That halves it again: the whole chord is twice as long." : "That doubles it: AM is only half of the chord."); }
  if(c.r === "pyth"){
    const HYP = R.hypN && R.hypN[c.key] || "The radius";
    const H = Math.max(v, ...u), legs = u.filter(x => x !== H);
    if(u.length === 2){ if(v < H){ add(Math.sqrt(u[0] * u[0] + u[1] * u[1]), `You added the squares. ${HYP} is the hypotenuse here, so take one square from the other.`); add(Math.abs(u[0] - u[1]), "Square the lengths first: Pythagoras’ theorem uses the squares."); add(Math.abs(u[0] * u[0] - u[1] * u[1]), "That is the square of the length: take the square root."); }
      else { add(u[0] + u[1], "Square the lengths first: Pythagoras’ theorem uses the squares."); add(u[0] * u[0] + u[1] * u[1], "That is the square of the length: take the square root."); add(Math.sqrt(Math.abs(u[0] * u[0] - u[1] * u[1])), "You took one square from the other. This side is the hypotenuse, so add the squares."); } }
    (R.wholeOf && R.wholeOf[c.key] || []).forEach(x => add(x, "It looks as if you used the whole chord. The right-angled triangle has only half of it."));
  }
  if(len && c.key === "ME"){ const o = given(R, "OM"), r = given(R, "OA"); add(o, "That is how far the surface is from the centre. The depth goes right down to the bottom of the pipe."); add(v < r ? r + o : r - o, v < r ? "The water is below the centre here, so take OM away from the radius." : "The water is above the centre here, so add OM to the radius."); add(r, "That is the radius. Is the surface level with the centre?"); }
  return out;
}

/* ---------- a question to think about at each step ----------
   The model says it before checking; it is also the hint for a value that is wrong and isn’t a known slip. */
const triOf = c => c.p && c.p.tri ? `△${c.p.tri}` : "the triangle";
const HINTS = {
  cc:(c, R) => R.alg ? "Follow the arms of both angles. One is at the centre and one is on the circle. How is the size of one related to the other? Write that as an equation." : "Follow the arms of both angles: they stand on the same arc, the one lit up. One is at the centre and one is on the circle. How are their sizes related?",
  same:(c, R) => R.alg ? "Follow the arms of both angles to the arc. What do you know about two angles like that? Write it as an equation." : "Follow the arms to the arc that is lit up. Which angle that you know stands on that arc too?",
  semi:() => "AB goes through the centre. Which arc does the angle at C stand on, and how big is the angle at the centre on that arc?",
  cyc:(c, R) => R.alg ? "All four corners are on the circle, and these two are opposite each other. What do they add to? Write it as an equation." : "All four corners are on the circle. Which corner is opposite this one, and what do the two angles add to?",
  cycE:() => "One side of the quadrilateral has been extended. Which interior angle is at the opposite corner?",
  iso:c => { const e = (c.p && c.p.eq || "").split(" = "); return e.length === 2 ? `${c.p.eq}${e.every(x => x.includes("O")) ? ": they are both radii" : ""}. What does that tell you about the angles of △${c.p.tri}?` : "Two sides are equal. What does that tell you about the angles?"; },
  tri:(c, R) => R.alg ? "The angle at C is known now. What do the three angles of △ABC add to? Write it as an equation." : `Look at the three angles of ${triOf(c)}. Which ones do you know?`,
  point:() => "This angle and the one beside it make a full turn about O. How many degrees is that?",
  alt:c => `${c.p && c.p.par || "Two lines are parallel"}, and another line crosses both of them. Look for a Z shape.`,
  pyth:() => "This triangle has a right angle. Which side is the hypotenuse, and which two lengths do you know?",
  perpB:() => "The line from the centre is at right angles to the chord. What does it do to the chord?",
  midB:() => "M is the midpoint of the chord, and O is the centre. What angle does OM make with the chord?",
  eqAng:(c, R) => R.fam === "poly" ? "The sides of the polygon are equal chords. How many equal angles do they make at the centre, and what do those add to?" : "The two chords are the same length. Compare the angles they make at the centre.",
  eqDist:() => "The two chords are the same length. Compare how far they are from the centre.",
  distEq:() => "The two chords are the same distance from the centre. What does that tell you about them?",
  tanR:() => "PT only touches the circle, at T. What angle does it make with the radius OT?",
  rad:() => "E is the lowest point of the pipe, so OE is a radius. What do you do with OM to get the depth?"
};
/* a step without a reason of its own has its hint by its name */
const HINTK = { MN:() => "O is between the two chords. Use OM and ON.", MN2:() => "Both chords are on the same side of O now. Use OM and ON again." };
/* questions whose model steps are there at Medium without asking for them */
const FREE_CATS = new Set();
/* the tools' settings while their model is in the panel */
const MODELSET = { pred:false, why:false, conv:true };
const hintFor = (c, R) => HINTK[c.key] && !(c.r && HINTS[c.r]) ? HINTK[c.key](c, R) : (HINTS[c.r] ? HINTS[c.r](c, R) : "What do you know now?");
/* ---------------- a value and a reason for every step ----------------
   o: { cat, eng, mq, R, level, q (or words + ask from R), names:{key:[lead words]}, pre:{key:html},
        only:[keys] = the steps that are asked (the others only show in the working),
        eq:{ key, opts:[[id, html, x, why]], ok, ask } = choose the equation first: it goes with the reason of the step "key", and
          the value (its own mark) comes after. x = the value that equation would give,
        slips:{key:[{x, msg}]}, all:true = nothing the figure finds is shown before checking, tail:words after the question }
   A step with no value (PA = PB) asks only for its reason. */
/* the wrong reasons for a step: never one that would be right as well (the tool's own check) */
const wrongFor = (c, R, rk, eng) => { const ok = k => k !== rk && A_RS[k] && !(ENG[eng].clashR && ENG[eng].clashR(Object.assign({}, c, { r:rk }), R, k)); return distinct(QCONF[rk].filter(ok).concat(["point", "tanR", "line", "same", "perpB"].filter(ok))); };
const NOPT = { sweet:2, mild:3, medium:4, spicy:4 };
const isWhole = v => Math.abs(v * 10 - Math.round(v * 10)) < 1e-7;
function FIND(o){
  const R = o.R, ch = R.chain, level = o.level, spicy = level === "spicy", drawAt = ch.findIndex(c => c.draw), askDraw = drawAt >= 0 && spicy && !o.predraw;
  const rows = [], maskV = {};
  ch.forEach((c, i) => {
    if(c.draw){ if(askDraw) rows.push({ draw:true, key:"draw", name:"Draw in", opts:shuffle(c.opts.slice()), r:c.ok, why:c.sayT }); return; }
    if(o.only ? !o.only.includes(c.key) : c.noAsk && !(o.askToo || []).includes(c.key)) return;
    const rk = c.r && !(o.noReason || []).includes(c.key) ? c.r : null, optsR = r0 => shuffle([r0].concat(wrongFor(c, R, r0, o.eng)).slice(0, NOPT[level]));
    if(o.eq && !rows.some(r => r.eq)){
      const e = ch.find(x => x.key === o.eq.key), er = e.r;
      rows.push({ eq:true, key:"eq", name:"the equation", ask:o.eq.ask || "Which equation is right?", eopts:shuffle(o.eq.opts.slice()), eok:o.eq.ok, r:er, opts:shuffle([er].concat(wrongFor(e, R, er, o.eng)).slice(0, NOPT[level])) });
    }
    if(c.val == null){ rows.push({ st:true, key:c.key, name:(o.names || {})[c.key] || c.name, r:rk, opts:optsR(rk), why:c.tip, pre:(o.pre || {})[c.key] || "" }); return; }
    const whole = isWhole(c.val);
    rows.push({ key:c.key, name:(o.names || {})[c.key] || c.name, unit:c.u, ans:whole ? r10(c.val) : rd(c.val, 2), dp:whole ? null : 2, tolX:whole ? null : .021, r:rk, p:c.p,
      opts:rk && !o.eq ? optsR(rk) : null, slips:((o.slips || {})[c.key] || []).concat(slipsFor(c, R)).filter(s => Math.abs(s.x - c.val) > .03), hint:hintFor(c, R), pre:(o.pre || {})[c.key] || "" });
    if(o.eq) rows[rows.length - 1].r = null;
    const A = R.fig.ang[c.key], L = R.fig.len[c.key];
    if(A) maskV[c.key] = A.show === "x" ? A.name : "?";
    if(L) maskV[c.key] = L.whole ? `${L.a}${L.b} = ${L.show === "x" ? L.name : "?"}` : L.show === "x" ? L.name : "?";
  });
  if(o.all){ [R.fig.ang, R.fig.len].forEach(G0 => Object.keys(G0).forEach(k => { const A = G0[k]; if(maskV[k] == null && A.show !== "given") maskV[k] = A.show === "x" ? A.name : "?"; })); }
  const nV = rows.filter(r => !r.draw).length, dec = rows.some(r => r.dp != null);
  const tail = o.tail != null ? o.tail : nV > 1 ? " Work one step at a time, with a reason for each." : askDraw ? "" : " Give the reason too.";
  const q = o.q != null ? o.q : `${wq(R.words)} ${wq(R.ask)}${tail}${dec ? " Give lengths to 2 decimal places where you need to." : ""}`;
  const last = ch.reduce((m, c, i) => (o.only ? !o.only.includes(c.key) : c.noAsk && !(o.askToo || []).includes(c.key)) ? m : i, 0), pre = drawAt >= 0 && !askDraw;
  const start = pre ? "s" + drawAt : "given";
  const it = itemOf({ cat:o.cat, eng:o.eng, mq:o.mq, R, q, stop:"s" + last, start, same:true, maskV, view:o.view || "", key:o.key || "", pic:ePic(o.eng, o.mq, o.all ? safeR(R, true) : R, start, { maskV, u:o.u, H:o.H }), givenT:o.givenT, stepT:o.stepT }, [], stepOf(o.cat, "chain", { rows, vals:rows.map(() => ""), rsel:rows.map(() => null), esel:rows.map(() => null), emarks:null, efirst:null, vmarks:null, rmarks:null, rfirst:null, level, why:() => solHTML(R) }));
  it.chainR = R; it.R0 = safeR(R, o.all);
  return it;
}
/* before checking, a right angle the student is asked for isn't drawn as one. all: nor is any mark that a step brings in */
const safeR = (R, all) => {
  const ang = {}, hid = [];
  Object.keys(R.fig.ang).forEach(k => { const A = R.fig.ang[k]; ang[k] = Object.assign({}, A, { raOnly:false }); if(A.show !== "given" && Math.abs(A.val - 90) < 1e-6) hid.push(A.v); });
  return Object.assign({}, R, { fig:Object.assign({}, R.fig, { ang, ra:(R.fig.ra || []).filter(x => !hid.includes(x[0]) && !(all && x[3] != null)), tick:(R.fig.tick || []).filter(x => !(all && x[3] != null)) }) });
};
/* a picture question, or a claim to judge, with the same figure as a model after checking */
const picOf = (eng, mq, R, step, o) => ePic(eng, mq, R, step || "given", o);
/* a figure of our own in the tool's format */
const ownR = (o, fam) => Object.assign({ tab:o.tab || 2, kind:"use", fam:fam || "own", chain:[], words:"", ask:"", find:[] }, o, { fig:Object.assign({ r:1, segs:[], ra:[], tick:[], ang:{}, len:{} }, o.fig) });
const ownQ = tab => ({ tab, kind:"use", fam:"own" });
/* ---------------- always, sometimes or never ---------------- */
const ASN = ["always true", "sometimes true", "never true"];
function trueItem(cat, eng, bank, level){
  const li = LVN[level], F = ENG[eng], x = pick(bank.filter(b => b.l <= li && b.l >= li - 2)), mq = x.tab ? (x.tab === 5 && eng === "ftc" ? F.make5("points") : x.mq ? x.mq(F) : F.proveQ(x.tab)) : null;
  return MC({ cat, eng, mq, R:mq ? (x.R ? x.R(F, mq) : F.derive(mq)) : null, after:!!mq, q:`Is this always, sometimes or never true?<span class="claim">${x.t}</span>`, opts:ASN, right:x.a, keep:true, key:x.t, view:x.view || "Why?", why:() => `It is <b>${ASN[x.a]}</b>. ${wq(x.y)}` });
}
/* ---------------- spot the mistake ---------------- */
const NOWRONG = "Nothing is wrong: the answer is right";
/* m: { q, R, eng, lines, right (a key), pool:{key:text}, why, step } */
function misItem(cat, m, level){
  const who = pick(NAMESP), keys = Object.keys(m.pool).filter(k => k !== m.right && !(m.not || []).includes(k)), others = shuffle(keys).slice(0, m.right === "ok" ? 3 : 2);
  const opts = [m.right === "ok" ? NOWRONG : m.pool[m.right]].concat(others.map(k => m.pool[k]), m.right === "ok" ? [] : [NOWRONG]);
  return MC({ cat, eng:m.eng, mq:m.mq, R:m.R, same:true, stop:"given", start:"given", q:`${wq(m.words)} ${who} writes:<span class="claim work">${m.lines.map(l => `<span class="cl">${wq(l)}</span>`).join("")}</span>Is ${who} right? If not, what went wrong?`,
    pic:picOf(m.eng, m.mq, m.R, m.step || "given", { skip:m.skip }), opts, key:cat + m.right, view:"The question", why:() => (m.right === "ok" ? "The working is right. " : "") + wq(m.why) + solHTML(m.R) });
}
/* =====================================================================
   CHORDS AND THE CENTRE — the makers (Find the Centre's engine).
   One step: halve a chord, a midpoint, equal chords (angles, distances),
   a tangent and its radius. Several steps: Pythagoras' theorem in a
   circle, isosceles triangles on equal chords, a regular polygon, a
   tangent and a chord, a pipe, an arch, parallel chords. And: name the
   part, find the centre, always / sometimes / never, spot the mistake.
   ===================================================================== */
const F1 = ENG.ftc;
const Lg = (a, b, away, val, show, o) => Object.assign({ a, b, away, val, u:"cm", show, name:"x" }, o || {});
const cmN = v => `${V(v)} cm`;
/* a chord's half-length h and distance d from the centre, with the radius, all whole and not a sliver */
function tripC(max){ let t; do { t = F1.trip(max || 20); } while(t[0] / t[2] < .3 || t[1] / t[2] < .45); return { d:t[0], h:t[1], r:t[2] }; }
const TURNC = { sweet:[0, 0, 0, 10], mild:[0, 22, -30, 90, 160], medium:[35, -40, 90, 180, 130], spicy:[40, -65, 90, 180, 200] };
const turnC = level => pick(TURNC[level]);

/* one step: OM ⊥ AB (or M is the midpoint) */
function hHalf(level, k){
  k = k || pick(level === "sweet" ? ["AM", "AB"] : ["AM", "AB", "mid"]);
  const { d, h, r } = tripC(), W = 2 * h, pts = F1.chordPts(r, d, h, turnC(level)), PT = F1.PT, NUM = F1.NUM, un = F1.UN("cm");
  const fig = { r, pts, lab:["O", "A", "B", "M"], segs:[["A", "B", { c:"ch" }], ["O", "M", { c:"dst" }]], ra:k === "mid" ? [] : [["M", "O", "B"]], tick:[], ang:{}, len:{} };
  let chain, words, ask, find;
  if(k === "mid"){
    fig.tick = [["A", "M", 1], ["M", "B", 1]]; fig.ang.x = { v:"M", a:"O", b:"A", val:90, show:"x", name:"x", raOnly:true };
    chain = [{ key:"x", name:"x", val:90, u:"°", r:"midB", uses:[], title:"x", lines:[`${F1.LV("x", "cUnk")} = 90°${F1.WHY(F1.reasonText("midB"))}`], tip:"M is the midpoint of the chord, so the line from the centre to M is perpendicular to the chord: x = 90°." }];
    words = "O is the centre of the circle. M is the midpoint of the chord AB."; ask = "Find x, the size of ∠OMA."; find = ["x"];
  } else if(k === "AM"){
    fig.len = { AB:Lg("A", "B", "O", W, "given", { whole:true }), AM:Lg("A", "M", "in", h, "x") }; fig.tick = [["A", "M", 1, 0], ["M", "B", 1, 0]];
    chain = [{ key:"AM", name:"AM", val:h, u:"cm", r:"perpB", uses:["AB"], title:"AM", lines:[`${PT("AM")} = ${NUM(V(W))} ÷ 2 = ${NUM(V(h))}${un}${F1.WHY(F1.reasonText("perpB"))}`], tip:`OM is perpendicular to AB, so it cuts AB in half: AM = ${V(W)} ÷ 2 = ${V(h)} cm.` }];
    words = `O is the centre of the circle and OM ⊥ AB. AB = ${V(W)} cm.`; ask = "Find x, the length of AM."; find = ["AM"];
  } else {
    fig.len = { AM:Lg("A", "M", "in", h, "given"), AB:Lg("A", "B", "O", W, "x", { whole:true }) }; fig.tick = [["A", "M", 1, 0], ["M", "B", 1, 0]];
    chain = [{ key:"AB", name:"AB", val:W, u:"cm", r:"perpB", uses:["AM"], title:"AB", lines:[`${PT("AB")} = 2 × ${NUM(V(h))} = ${NUM(V(W))}${un}${F1.WHY(F1.reasonText("perpB"))}`], tip:`OM is perpendicular to AB, so it cuts AB in half. AB is twice AM: 2 × ${V(h)} = ${V(W)} cm.` }];
    words = `O is the centre of the circle and OM ⊥ AB. AM = ${V(h)} cm.`; ask = "Find x, the length of the chord AB."; find = ["AB"];
  }
  return FIND({ cat:"ch-half", eng:"ftc", level, mq:ownQ(2), R:ownR({ tab:2, fig, chain, words, ask, find }), key:"half" + k, view:"The chord and the centre" });
}
/* one step: equal chords */
function hEqual(level, k){
  k = k || pick(["ang", "dist", "ch"]);
  if(k === "ang"){
    const q = F1.makeUse(3, "ang", {}), R0 = F1.derive(q), v = q.v, ang = { AOB:R0.fig.ang.AOB, COD:Object.assign({}, R0.fig.ang.COD, { show:"x", name:"x" }) };
    const c = Object.assign({}, R0.chain[0], { key:"COD", name:"x", title:"x", lines:[`${F1.LV("x", "cUnk")} = ${F1.ANG("AOB")} = ${F1.DG(v)}${F1.WHY(F1.reasonText("eqAng"))}`], tip:`The chords are equal, so the angles they make at the centre are equal: x = ${v}°.` });
    return FIND({ cat:"ch-equal", eng:"ftc", level, mq:q, R:ownR({ tab:3, fig:Object.assign({}, R0.fig, { ang }), chain:[c], words:`O is the centre of the circle and AB = CD. ∠AOB = ${v}°.`, ask:"Find x.", find:["COD"] }), key:"eqang", view:"Equal chords" });
  }
  const q = F1.makeUse(3, "dist", {}), f0 = F1.derive(q).fig, d = q.d, W = 2 * q.h, PT = F1.PT, un = F1.UN("cm");
  const fig = Object.assign({}, f0, { segs:f0.segs.filter(s => s[1] !== "A" || s[0] !== "O"), fill:[], ang:{} });
  let chain, words, ask;
  if(k === "dist"){
    fig.tick = [["A", "B", 1], ["C", "D", 1]]; fig.len = { OM:Lg("O", "M", "A", d, "given"), ON:Lg("O", "N", "C", d, "x") };
    chain = [{ key:"ON", name:"ON", val:d, u:"cm", r:"eqDist", uses:["OM"], title:"ON", lines:[`${PT("ON")} = ${PT("OM")} = ${F1.NUM(V(d))}${un}${F1.WHY(F1.reasonText("eqDist"))}`], tip:`AB = CD, so the two chords are the same distance from the centre: ON = ${V(d)} cm.` }];
    words = `O is the centre of the circle and AB = CD. OM ⊥ AB, ON ⊥ CD and OM = ${V(d)} cm.`; ask = "Find x, the length of ON.";
  } else {
    fig.tick = [["O", "M", 1], ["O", "N", 1]]; fig.len = { AB:Lg("A", "B", "O", W, "given", { whole:true }), CD:Lg("C", "D", "O", W, "x", { whole:true }) };
    chain = [{ key:"CD", name:"CD", val:W, u:"cm", r:"distEq", uses:["AB"], title:"CD", lines:[`${PT("CD")} = ${PT("AB")} = ${F1.NUM(V(W))}${un}${F1.WHY(F1.reasonText("distEq"))}`], tip:`OM = ON, so the chords are the same distance from the centre. That makes them equal: CD = ${V(W)} cm.` }];
    words = `O is the centre of the circle. OM ⊥ AB, ON ⊥ CD and OM = ON. AB = ${V(W)} cm.`; ask = "Find x, the length of CD.";
  }
  return FIND({ cat:"ch-equal", eng:"ftc", level, mq:Object.assign({}, q, { fam:"own" }), R:ownR({ tab:3, fig, chain, words, ask, find:[chain[0].key] }), key:"eq" + k, view:"Equal chords" });
}
/* one step: a tangent is perpendicular to the radius */
function hTan1(level){
  const q = F1.makeUse(4, "tang", {}); if(level !== "sweet") q.ta = pick([90, 40, 150, 200, 320]);
  const f0 = F1.derive(q).fig, fig = Object.assign({}, f0, { segs:f0.segs.slice(0, 2), ang:{ T:Object.assign({}, f0.ang.T, { show:"x", name:"x" }) } });
  const chain = [{ key:"T", name:"x", val:90, u:"°", r:"tanR", uses:[], title:"x", lines:[`${F1.LV("x", "cUnk")} = 90°${F1.WHY(F1.reasonText("tanR"))}`], tip:"PT is a tangent and OT is the radius to the point of contact, so they meet at right angles: x = 90°." }];
  return FIND({ cat:"ch-tan", eng:"ftc", level, mq:Object.assign({}, q, { fam:"own" }), R:ownR({ tab:4, fig, chain, words:"O is the centre of the circle. PT touches the circle at one point, T.", ask:"Find x, the size of ∠OTP.", find:["T"] }), key:"tan1", view:"A tangent and its radius" });
}
/* several steps: chord, radius and distance */
function hPyth(level, find){
  let q; for(let i = 0; i < 200; i++){ q = F1.makeUse(2, "half", { num:level === "spicy" ? "any" : "whole" }); if(!find || q.find === find) break; }
  if(level === "sweet" || level === "mild") q.rot = pick([0, 0, 12, -14]); else q.rot = turnC(level);
  const R = F1.derive(q), W = 2 * q.h; R.ask = { chord:"Find x, the length of the chord AB.", dist:"Find x, the distance OM from the centre to the chord.", radius:"Find x, the radius OA." }[q.find]; R.wholeOf = q.find === "dist" ? { OM:[Math.sqrt(Math.abs(q.r * q.r - W * W))] } : q.find === "radius" ? { OA:[Math.sqrt(q.d * q.d + W * W)] } : {};
  return FIND({ cat:"ch-pyth", eng:"ftc", level, mq:q, R, key:"pyth" + q.find, view:"The chord and the centre" });
}
/* equal chords, a regular polygon */
const SLIP_POLY = n => ({ x:[{ x:180 - 360 / n, msg:"That is an interior angle of the polygon. x is at the centre: the equal chords share 360° between them." }, { x:180 / n, msg:"All the way round the centre is 360°, not 180°." }], y:[{ x:180 - 360 / n, msg:"That is the whole interior angle of the polygon. OA cuts it in half." }] });
function hChain(level, fam){
  fam = fam || pick(["ang", "base", "dist", "poly"]);
  const q = F1.makeUse(3, fam, {}), R = F1.derive(q), it = FIND({ cat:"ch-chain", eng:"ftc", level, mq:q, R:fam === "dist" ? Object.assign(R, { ask:"Find x, the length of CD." }) : R, key:"ch" + fam, view:fam === "poly" ? "A polygon in a circle" : "Equal chords" });
  if(fam === "poly"){ const s = SLIP_POLY(q.n); it.steps[0].rows.forEach(r => { r.slips = (s[r.key] || []).filter(x => Math.abs(x.x - r.ans) > .03); }); }
  return it;
}
/* a tangent, a radius and a third side, or a chord */
function hTan(level, fam){
  fam = fam || pick(["len", "tang", "tcho"]);
  const q = F1.makeUse(4, fam, { num:level === "spicy" ? "any" : "whole" }); if(level !== "mild") q.ta = pick([90, 72, 108, 250, 285, 200, 340]);
  const R = F1.derive(q); if(fam === "len") R.ask = q.find === "OT" ? "Find x, the radius OT." : `Find x, the length of ${q.find}.`;
  return FIND({ cat:"ch-tan", eng:"ftc", level, mq:q, R, key:"tan" + fam + (q.find || ""), view:"A tangent and its radius" });
}
/* in context: a pipe, an arch, two parallel chords */
function hCtx(level, fam){
  fam = fam || pick(["pipe", "arch", "par"]);
  const q = F1.makeUse(2, fam, {}); if(fam === "pipe" && level === "medium") q.over = false;
  const R = F1.derive(q);
  if(fam === "pipe") return FIND({ cat:"ch-ctx", eng:"ftc", level, mq:q, R, names:{ ME:"the depth" }, noReason:["ME"], key:"pipe" + (q.over ? "o" : ""), view:"Water in a pipe" });
  if(fam === "arch"){
    R.chain = R.chain.map(c => c.key === "OM" ? Object.assign({}, c, { noAsk:true }) : c);
    const it = FIND({ cat:"ch-ctx", eng:"ftc", level, mq:q, R, predraw:true, names:{ OA:"the radius" }, pre:{ OA:`Call the radius ${LT("r")}. Then OM = ${LT("r")} − ${V(q.r - q.d)}, and △OMA is right-angled.` }, key:"arch", view:"The arch" });
    const row = it.steps[0].rows.find(r => r.key === "OA"), H = q.r - q.d; row.slips = [{ x:Math.sqrt(q.h * q.h + H * H), msg:"The arch’s height isn’t a side of the right-angled triangle. The sides are AM and OM, and the radius is the hypotenuse." }, { x:2 * q.r, msg:"That is the diameter." }].filter(s => Math.abs(s.x - q.r) > .03);
    return it;
  }
  const it = FIND({ cat:"ch-ctx", eng:"ftc", level, mq:q, R, askToo:["MN", "MN2"], names:{ MN:"O between the chords: distance apart", MN2:"both chords on one side of O: distance apart" }, key:"par", view:"Two parallel chords",
    q:`${wq(R.words)} The chords could be on opposite sides of O or on the same side, so there are <b>two answers</b>. Find how far apart the chords are each time.` });
  return it;
}
/* ---------------- name the part ---------------- */
const PKEY = { sweet:["radius", "diameter", "chord", "tangent", "secant", "minArc", "majArc", "sector", "segment"], mild:["secant", "segment", "sector", "minArc", "majArc", "angC", "angP", "tangent", "chord"] };
function hPart(level, words){
  const P = F1.PARTS, k = pick(PKEY[level] || PKEY.mild), p = P[k], opts = [p.t].concat(shuffle(p.c));
  if(words) return MC({ cat:"ch-part", q:`Which part of a circle is this? “${p.def}”`, opts, two:true, key:"def" + k, why:() => `${cap(p.an)}: ${lc(p.def)}` });
  const mq = { tab:1, kind:"name", parts:[{ p:k, rot:rnd(0, 359), o:opts }] };
  return MC({ cat:"ch-part", q:"What is the pink part called?", pic:ePic("ftc", mq, null, "n0", { H:300 }), opts, two:true, key:"part" + k, why:() => `It is ${p.an}. ${p.def}` });
}
/* ---------------- find the centre ---------------- */
function hCen(level){
  const mk = [
    () => ({ k:"plate", mq:F1.make5("plate"), q:"You find a piece of a round plate. How can you find where its centre was?", opts:["Draw two chords of the rim, then the perpendicular bisector of each one", "Draw two chords of the rim, then join their midpoints", "Draw a tangent to the rim, then halve the piece", "Draw the longest line across the piece, then halve it"],
      whys:[null, "The line joining two midpoints doesn’t have to go near the centre.", "A tangent only touches the rim. It is the radius to that point that goes to the centre.", "The longest line across the piece isn’t a diameter: half of the plate is missing."],
      why:"The perpendicular bisector of any chord passes through the centre. Two of them cross at the centre." }),
    () => ({ k:"bis", mq:F1.proveQ(2), q:"AB is a chord of a circle. What must be on the perpendicular bisector of AB?", opts:["the centre of the circle", "the point A", "every point of the circle", "the midpoint of every other chord"],
      whys:[null, "The bisector cuts AB at its midpoint, not at its end.", "The bisector meets the circle at only two points.", "Other chords have midpoints in other places."], why:"The perpendicular bisector of a chord passes through the centre of the circle." }),
    () => ({ k:"three", mq:F1.make5("points"), q:"A, B and C are three points that aren’t in a straight line. How many circles go through all three?", opts:["exactly one", "none", "two", "as many as you like"],
      whys:[null, "The perpendicular bisectors of AB and BC cross, and that point is the centre of a circle through all three.", "The perpendicular bisectors of AB and BC cross only once, so there is only one centre.", "That is true for two points. A third point fixes the circle."], why:"The perpendicular bisectors of AB and BC cross at one point, and it is the same distance from A, B and C. So there is exactly one circle." }),
    () => ({ k:"place", mq:F1.make5("place"), q:"A water tank must be the same distance from three campsites, A, B and C. Where should it go?", opts:["where the perpendicular bisectors of AB and BC cross", "at the midpoint of AC", "where the lines AB and BC cross", "halfway between B and the midpoint of AC"],
      whys:[null, "That is the same distance from A and C, but not from B.", "AB and BC cross at B, one of the campsites.", "That looks central, but the three distances aren’t equal."], why:"Every point on the perpendicular bisector of AB is the same distance from A and B, and every point on the perpendicular bisector of BC is the same distance from B and C. Where they cross, all three distances are equal." })
  ];
  const m = (level === "sweet" ? pick([mk[1], mk[1], mk[2]]) : pick(mk))();
  return MC({ cat:"ch-cen", eng:"ftc", mq:m.mq, R:F1.derive(m.mq), after:true, q:m.q, opts:m.opts, whys:m.whys, key:"cen" + m.k, view:"Find the centre", why:() => m.why });
}
/* ---------------- always, sometimes or never ---------------- */
const TRUE_CH = [
  { t:"A diameter is a chord of the circle.", a:0, y:"A chord joins two points on the circle, and a diameter does that. It is the longest chord.", l:0 },
  { t:"A radius is a chord of the circle.", a:2, y:"A chord joins two points on the circle. One end of a radius is the centre.", l:0 },
  { t:"Two radii of the same circle are the same length.", a:0, y:"Every point on the circle is the same distance from the centre.", l:0 },
  { t:"A line from the centre at right angles to a chord cuts the chord in half.", a:0, y:"The perpendicular from the centre of a circle to a chord bisects the chord.", tab:2, l:0 },
  { t:"A line from the centre to a point on a chord is perpendicular to the chord.", a:1, y:"Only when the point is the midpoint of the chord.", tab:2, l:1 },
  { t:"A line that cuts a chord in half goes through the centre.", a:1, y:"It does when it is perpendicular to the chord as well. Lots of other lines go through the midpoint and miss the centre.", tab:2, l:1 },
  { t:"The perpendicular bisector of a chord goes through the centre.", a:0, y:"The perpendicular bisector of a chord passes through the centre. It works for every chord.", tab:2, l:1 },
  { t:"Two equal chords of a circle are the same distance from the centre.", a:0, y:"Equal chords of a circle are equidistant from the centre.", tab:3, l:0 },
  { t:"The longer of two chords of a circle is further from the centre.", a:2, y:"It is the other way round: the longer chord is closer to the centre. The longest chord, the diameter, goes through it.", tab:3, l:1 },
  { t:"Two chords that make equal angles at the centre of a circle are equal.", a:0, y:"The triangles are congruent (SAS), so equal angles at the centre stand on equal chords.", tab:3, l:1 },
  { t:"A line through a point T on a circle is a tangent.", a:1, y:"Only when it is perpendicular to the radius OT. Every other line through T cuts the circle again.", tab:4, l:1 },
  { t:"A tangent is perpendicular to the radius at the point where it touches.", a:0, y:"A tangent is perpendicular to the radius at the point of contact.", tab:4, l:1 },
  { t:"There is a circle that goes through three points A, B and C.", a:1, y:"Only when the points aren’t in a straight line. If they are, the perpendicular bisectors are parallel and never cross.", tab:5, l:2 },
  { t:"Two chords that cut each other in half are both diameters.", a:0, y:"The line from the centre to the point where they cross would be perpendicular to both chords. That can’t happen, unless the point is the centre.", l:3 }
];
const hTrue = level => trueItem("ch-true", "ftc", TRUE_CH, level);
/* ---------------- spot the mistake ---------------- */
const POOL_CH = { whole:"The whole chord was used instead of half of it", add:"The squares were added, but the radius is the hypotenuse", dbl:"The last step is missing: that is only half of the chord", perp:"The line isn’t at right angles to the chord, so it doesn’t halve it", sq:"The lengths weren’t squared first" };
function hMis(level){
  const kinds = level === "mild" ? ["whole", "add", "dbl", "perp"] : ["whole", "add", "dbl", "perp", "ok"], k = pick(kinds);
  let q; const want = k === "whole" ? "radius" : k === "perp" ? "chord" : "chord";
  for(let i = 0; i < 200; i++){ q = F1.makeUse(2, "half", { num:"whole" }); if(q.find === want && q.r <= 20) break; }
  q.rot = pick([0, 12, -14, 180]);
  const R = F1.derive(q), { r, d, h } = q, W = 2 * h, sq = v => `${V(v)}²`;
  const o = { eng:"ftc", mq:q, R, words:R.words + " " + R.ask, right:k, pool:POOL_CH, step:"given" };
  if(k === "perp"){
    const pts = Object.assign({}, F1.chordPts(r, d, h, q.rot)), u = F1.norm(F1.sub2(pts.B, pts.A)); delete pts.M; pts.K = F1.add2(pts.A, F1.mul2(u, W * .32));
    const g = Math.round(F1.anglesOf([pts.K, pts.O, pts.B])[0]);
    const fig = { r, pts, lab:["O", "A", "B", "K"], segs:[["A", "B", { c:"ch" }], ["O", "K", { c:"dst" }]], ang:{ K:{ v:"K", a:"O", b:"B", val:g, show:"given" } }, len:{ AB:Lg("A", "B", "O", W, "given", { whole:true }) } };
    const R2 = ownR({ tab:2, fig, words:`O is the centre of the circle. OK meets the chord AB at K, and ∠OKB = ${g}°. AB = ${V(W)} cm.`, find:[] });
    return misItem("ch-mis", { eng:"ftc", mq:ownQ(2), R:R2, words:R2.words, lines:[`AK = ${V(W)} ÷ 2 = ${V(h)} cm`, "because a line from the centre bisects the chord"], right:"perp", pool:POOL_CH, why:`OK makes an angle of ${g}° with AB, not 90°. Only the perpendicular from the centre bisects a chord, so K isn’t the midpoint.` }, level);
  }
  if(k === "whole") Object.assign(o, { lines:[`OA² = ${sq(W)} + ${sq(d)} = ${V(W * W + d * d)}`, `OA ≈ ${V(rd(Math.sqrt(W * W + d * d), 2))} cm`], why:"The right-angled triangle has OM and AM as its short sides, and AM is half of the chord." });
  if(k === "add") Object.assign(o, { lines:[`AM² = ${sq(r)} + ${sq(d)} = ${V(r * r + d * d)}`, `AM ≈ ${V(rd(Math.sqrt(r * r + d * d), 2))} cm, so AB ≈ ${V(rd(2 * Math.sqrt(r * r + d * d), 2))} cm`], not:["sq"], why:"In △OMA the right angle is at M, so the radius OA is the hypotenuse. Take one square from the other." });
  if(k === "dbl") Object.assign(o, { lines:[`AM² = ${sq(r)} − ${sq(d)} = ${V(h * h)}`, `so the chord is ${V(h)} cm long`], why:`AM = ${V(h)} cm is right, but OM cuts AB in half, so AB is twice as long.` });
  if(k === "ok") Object.assign(o, { lines:[`AM² = ${sq(r)} − ${sq(d)} = ${V(h * h)}, so AM = ${V(h)} cm`, `AB = 2 × ${V(h)} = ${V(W)} cm`], why:"" });
  return misItem("ch-mis", o, level);
}
/* Follow the Arc's engine, and what both Angles on an Arc and Cyclic Quadrilaterals use */
const F2 = ENG.fta;
const X2 = () => F2.LV("x", "cUnk");
/* angles written with x */
function algSlips(q){
  const [a, b] = q.e1, [c, d] = q.e2, eq = (A, B) => A ? B / A : NaN, out = [], add = (x, msg) => { if(isFinite(x) && x > 0 && Math.abs(x - q.x) > .03) out.push({ x, msg }); };
  if(q.k === "cc"){ add(eq(a - c, d - b), "You made the two angles equal. The angle at the centre is twice the other one."); add(eq(2 * a - c, d - 2 * b), "You doubled the wrong one. The angle at the centre is the bigger angle: it is twice the angle at the circumference."); add(eq(a + c, 180 - b - d), "They don’t add to 180°: the angle at the centre is twice the angle at the circumference."); add(eq(a - 2 * c, d - b), "Double the whole angle: 2 multiplies both terms in the brackets."); }
  if(q.k === "same"){ add(eq(a + c, 180 - b - d), "Angles standing on the same arc are equal. They don’t add to 180°."); add(eq(a - 2 * c, 2 * d - b), "Both angles are at the circumference, so neither is twice the other."); }
  if(q.k === "cyc"){ add(eq(a - c, d - b), "You made them equal. Opposite angles of a cyclic quadrilateral add to 180°."); add(eq(a + c, 360 - b - d), "Opposite angles add to 180°, not 360°."); add(eq(a + c, 90 - b - d), "Opposite angles add to 180°, not 90°."); }
  if(q.k === "semi"){ add(eq(a + c, 180 - b - d), "The three angles add to 180°, and the right angle takes 90° of that. These two add to 90°."); add(eq(a - c, d - b), "Those two angles don’t have to be equal. With the right angle, they add to 180°."); }
  return out;
}
function algItem(cat, level, k){
  let q; for(let i = 0; i < 400; i++){ q = F2.makeAlg(); if(q.k === k) break; }
  q.tab = 5; const R = F2.derive(q); R.algSlips = algSlips(q);
  return FIND({ cat, eng:"fta", level, mq:q, R, key:"alg" + k, view:"Angles with x in them", q:`${wq(R.words)} Find the value of ${LT("x")}.${R.chain[0].key === "ACB" ? " Work one step at a time, with a reason for each." : " Give the reason you used for the equation."}` });
}
/* =====================================================================
   ANGLES ON AN ARC — the makers (Follow the Arc's engine). First which
   arc an angle stands on (its own dot point in the syllabus), then the
   angle at the centre, the reflex angle, the same arc and the
   semicircle, several steps, and angles written with x.
   ===================================================================== */
/* the arcs of the picture, ready to click: one for each choice */
const arcPathQ = (g, a0, a1, r) => { const p = a => { const t = a * Math.PI / 180; return `${(g.x + r * Math.cos(t)).toFixed(1)} ${(g.y - r * Math.sin(t)).toFixed(1)}`; }; return `M${p(a0)} A${r.toFixed(1)} ${r.toFixed(1)} 0 ${a1 - a0 > 180 ? 1 : 0} 0 ${p(a1)}`; };
const tapSVG = (g, tap, sel) => tap.map((t, i) => `<g class="tapArc${sel === i ? " on" : ""}" data-tap="${i}"><path class="hit" d="${arcPathQ(g, t.a0, t.a1, g.r)}"/><path class="see" d="${arcPathQ(g, t.a0, t.a1, g.r)}"/></g>`).join("");
/* Look at an angle, follow its arms */
const ASKQ = { arc:x => `Which arc does ${ANGN(x.a < x.b ? x.a + x.v + x.b : x.b + x.v + x.a)} stand on? Follow its arms to the circle.` };
function aAsk(level, t){
  t = t || pick(["arc", "arc", "twin", "cen", "thru", "kind"]);
  const x = F2.makeAsk(t), mq = { tab:1, kind:"ask", items:[x] }, R = F2.derive(mq), nm = F2.ANGN(x), S = String;
  let q, opts, why, tap = null, cat = "ar-arc", whys = [];
  if(t === "arc"){
    /* the choices go round the circle in order, so the arcs and their names match */
    const L = "ABCD", at = n => x.at[n], o = [0, 1, 2, 3].map(i => [L[i], L[(i + 1) % 4]]), names = o.map(([a, b]) => [a, b].sort().join(""));
    tap = o.map(([a, b]) => ({ a0:at(a), a1:at(a) + ((at(b) - at(a)) % 360 + 360) % 360 }));
    q = `Which arc does <span class="nw">${nm}</span>, the pink angle, stand on? Click the arc on the circle, or its name.`;
    const it = MC({ cat, eng:"fta", mq, R, same:true, stop:"n0", start:"n0", tap, q, pic:ePic("fta", mq, R, "n0", { H:310, over:g => tapSVG(g, tap) }), opts:names.map(n => `arc ${n}`), right:names.indexOf(x.ok), keep:true, row:true, key:"arc", view:"Follow the arms",
      hint0:"Start at the vertex. Follow both arms until they reach the circle again. Which arc is between them, inside the angle?",
      why:() => `Follow the arms from ${x.v}: they reach the circle at ${x.a} and ${x.b}. ${nm} stands on the arc ${x.ok}, the arc that ${x.v} isn’t on.` });
    return it;
  }
  if(t === "thru"){ q = `Which arc does <span class="nw">${nm}</span>, the pink angle, stand on? (Arc ABC is the arc from A to C that goes through B.)`; opts = x.o.map(o => `arc ${o}`); why = `Follow the arms from ${x.v}: they reach the circle at ${x.a} and ${x.b}. The arc inside the angle goes through ${x.ok[1]}: it is the arc ${x.ok}.`; }
  if(t === "twin"){ q = `Which angle stands on the same arc as <span class="nw">${nm}</span>, the pink angle?`; opts = x.o.map(o => `∠${o}`); const ar = [x.a, x.b].sort().join(""); why = `${nm} stands on the arc ${ar}. ${x.w} is joined to both ${x.a} and ${x.b}, so ∠${x.ok} stands on the arc ${ar} too.`; }
  if(t === "cen"){ q = `Which angle at the centre stands on the same arc as <span class="nw">∠ACB</span>, the pink angle?`; opts = ["∠AOB, the angle less than 180°", "the reflex angle AOB"]; x.o = ["ord", "ref"]; why = x.ref ? "C is on the minor arc, so ∠ACB stands on the major arc AB. The angle at the centre standing on the major arc is the reflex angle AOB." : "C is on the major arc, so ∠ACB stands on the minor arc AB. So does ∠AOB."; }
  if(t === "kind"){ q = "What kind of angle is the pink angle?"; opts = ["an angle at the centre", "an angle at the circumference", "neither of them"]; x.o = ["cen", "circ", "none"]; why = F2.KIND[x.ok][1]; }
  return MC({ cat, eng:"fta", mq, R, same:true, stop:"n0", start:"n0", q, pic:ePic("fta", mq, R, "n0", { H:310 }), opts, right:x.o.indexOf(x.ok), keep:true, row:opts.length === 4, key:"ask" + t + x.ok, view:"Follow the arms",
    hint0:t === "kind" ? "Look at the vertex. Is it on the circle? Is it at the centre?" : "Follow both arms of the pink angle until they reach the circle again. Which arc is between them, inside the angle?", why:() => why });
}
/* the angle at the centre and at the circumference */
function aCC(level, find){
  const q = F2.makeUse(2, "cc", {}); if(find) q.find = find;
  if(level === "sweet"){ q.a = 270 - q.v / 2; q.c = 90 + rnd(-16, 16); }
  return FIND({ cat:"ar-cc", eng:"fta", level, mq:q, R:F2.derive(q), key:"cc" + q.find, view:"The centre and the circumference" });
}
/* one step: the same arc */
function aSame(level){
  const q = Object.assign(F2.makeUse(3, "bow", {}), { find:"two" }); if(level === "sweet") q.rot = pick([200, 206]);
  const R0 = F2.derive(q), p = q.w[1] / 2, fig = Object.assign({}, R0.fig, { ang:{ BAC:R0.fig.ang.BAC, x:R0.fig.ang.x } });
  return FIND({ cat:"ar-same", eng:"fta", level, mq:q, R:ownR({ tab:3, fig, chain:[R0.chain[0]], words:`A, B, C and D are points on a circle. ∠BAC = ${V(p)}°.`, ask:"Find x.", find:["x"] }), key:"same1", view:"The same arc" });
}
/* one step: an angle in a semicircle */
function aSemi1(level){
  const q = F2.makeUse(3, "semi", {}); if(level === "sweet"){ q.rot = 0; q.up = true; }
  const f0 = F2.derive(q), fig = Object.assign({}, f0.fig, { ang:{ ACB:Object.assign({}, f0.fig.ang.ACB, { show:"x", name:"x" }) } });
  const c = Object.assign({}, f0.chain[0], { name:"x", title:"x", lines:[`${X2()} = 90°${F2.WHY(F2.reasonText("semi"))}`], tip:"AB is a diameter, so x stands on a semicircle. At the centre that is 180°, and half of 180° is 90°." });
  return FIND({ cat:"ar-semi", eng:"fta", level, mq:q, R:ownR({ tab:3, fig, chain:[c], words:"AB is a diameter of the circle, centre O. C is on the circle.", ask:"Find x, the size of ∠ACB.", find:["ACB"] }), key:"semi1", view:"A diameter" });
}
/* the tool's own families, several steps */
const A_CAT = { cc:"ar-cc", refl:"ar-ref", bow:"ar-same", semi:"ar-semi", semiL:"ar-semi", semiD:"ar-chain", iso:"ar-chain", arrow:"ar-chain", par:"ar-chain" };
const A_VIEW = { refl:"The reflex angle", bow:"The same arc", semi:"A diameter", semiL:"A diameter", semiD:"A diameter, then the same arc", iso:"Two radii, then the centre", arrow:"Two isosceles triangles", par:"Parallel chords and the centre" };
function aUse(level, fam, find){
  const q = F2.makeUse(fam === "refl" || fam === "iso" || fam === "arrow" ? 2 : fam === "par" ? 5 : 3, fam, { num:level === "spicy" ? "any" : "whole" }); if(find) q.find = find;
  return FIND({ cat:A_CAT[fam], eng:"fta", level, mq:q, R:F2.derive(q), key:fam + (q.find || ""), view:A_VIEW[fam] });
}
const aAlg = (level, k) => algItem("ar-alg", level, k || pick(["cc", "same", "semi"]));
/* ---------------- always, sometimes or never ---------------- */
const TRUE_AR = [
  { t:"Two angles at the circumference standing on the same arc are equal.", a:0, y:"Each one is half of the same angle at the centre.", tab:3, l:0 },
  { t:"The angle at the centre is twice an angle at the circumference.", a:1, y:"It is when they stand on the same arc. An angle at the circumference standing on a different arc can be another size.", tab:2, l:1 },
  { t:"An angle in a semicircle is 90°.", a:0, y:"The angle at the centre is 180°, and half of that is 90°.", tab:3, l:0 },
  { t:"An angle at the circumference standing on a major arc is acute.", a:2, y:"The angle at the centre on that arc is a reflex angle, more than 180°. Half of it is more than 90°.", tab:2, l:2 },
  { t:"Angles standing on the same chord are equal.", a:1, y:"They are when both are on the same side of the chord, so they stand on the same arc. On opposite sides they add to 180°.", tab:3, l:1 },
  { t:"An angle at the circumference changes as its vertex moves along the arc.", a:2, y:"The arms still go to the same two points, so it stands on the same arc and stays the same size.", tab:3, l:0 },
  { t:"If ∠ACB = 90° and A, B and C are on a circle, then AB is a diameter.", a:0, y:"The angle at the centre standing on the same arc is 2 × 90° = 180°, a straight line through O.", l:2 },
  { t:"Equal angles at the circumference of a circle stand on the same arc.", a:1, y:"They stand on equal arcs. The arcs can be in different places on the circle.", l:3 },
  { t:"The angle at the centre is an obtuse angle.", a:1, y:"It can be any size up to 360°. It is twice the angle at the circumference standing on the same arc.", tab:2, l:1 }
];
const aTrue = level => trueItem("ar-true", "fta", TRUE_AR, level);
/* ---------------- spot the mistake ---------------- */
const POOL_AR = { half:"The angle was doubled when it should be halved (or halved when it should be doubled)", refl:"The wrong angle at the centre was used: it should be the reflex angle", arc:"The two angles stand on different arcs", vert:"The vertex isn’t on the circle, so this fact doesn’t work here", dia:"AB isn’t a diameter, so the angle isn’t in a semicircle" };
function aMis(level){
  const kinds = level === "mild" ? ["half", "refl", "arc", "vert"] : ["half", "refl", "arc", "vert", "dia", "ok"], k = pick(kinds);
  const o = { eng:"fta", right:k, pool:POOL_AR };
  if(k === "half" || k === "ok"){
    const q = F2.makeUse(2, "cc", {}), R = F2.derive(q), v = q.v, ok = k === "ok";
    Object.assign(o, { mq:q, R, words:R.words + " " + R.ask, not:ok ? [] : ["refl"], lines:[q.find === "C" ? `x = ${ok ? `½ × ${v}° = ${V(v / 2)}` : `2 × ${v}° = ${2 * v}`}°` : `x = ${ok ? `2 × ${V(v / 2)}° = ${v}` : `½ × ${V(v / 2)}° = ${V(v / 4)}`}°`, "(angle at the centre and angle at the circumference, same arc)"], why:ok ? "" : "The angle at the centre is the bigger one: twice the angle at the circumference." });
  }
  if(k === "refl"){
    const q = Object.assign(F2.makeUse(2, "refl", {}), { find:"C" }), R = F2.derive(q);
    Object.assign(o, { mq:q, R, words:R.words + " " + R.ask, not:["half", "arc"], lines:[`x = ½ × ${q.v}° = ${V(q.v / 2)}°`, "(angle at the centre is twice the angle at the circumference)"], why:"Follow the arms of x: it stands on the major arc AB. The angle at the centre on that arc is the reflex angle." });
  }
  if(k === "arc"){
    const q = Object.assign(F2.makeUse(3, "bow", {}), { find:"two" }), R0 = F2.derive(q), p = q.w[1] / 2, s = q.w[3] / 2;
    const fig = Object.assign({}, R0.fig, { ang:{ BAC:R0.fig.ang.BAC, y:Object.assign({}, R0.fig.ang.y, { name:"x" }) } }), R = ownR({ tab:3, fig, words:`A, B, C and D are points on a circle. ∠BAC = ${V(p)}°.`, find:[] });
    Object.assign(o, { mq:q, R, words:`${R.words} Find x.`, lines:[`x = ∠BAC = ${V(p)}°`, "(angles standing on the same arc)"], why:`∠BAC stands on the arc BC, but x is ∠ACD and stands on the arc AD. Different arcs, so there is no reason for them to be equal. The other angle standing on the arc BC is ∠BDC.` });
  }
  if(k === "vert"){
    const v = 2 * rnd(44, 62), a = 270 - v / 2 + pick([0, 20, -24]), pts = F2.ring({ A:a, B:a + v }), dir = a + v / 2 + 180 + rnd(-14, 14); pts.C = F2.mul2(F2.dirV(dir), .5);
    const g = Math.round(F2.anglesOf([pts.C, pts.A, pts.B])[0]);
    const fig = { r:1, pts, lab:["O", "A", "B", "C"], segs:[["O", "A", { c:"rad" }], ["O", "B", { c:"rad" }], ["C", "A", { c:"ink" }], ["C", "B", { c:"ink" }]], ang:{ O:{ v:"O", a:"A", b:"B", val:v, show:"given" }, C:{ v:"C", a:"A", b:"B", val:g, show:"x", name:"x" } } };
    const R = ownR({ tab:2, fig, words:`O is the centre of the circle. A and B are on the circle, and ∠AOB = ${v}°.`, find:[] });
    Object.assign(o, { mq:ownQ(2), R, words:`${R.words} Find x.`, not:["refl", "arc"], lines:[`x = ½ × ${v}° = ${V(v / 2)}°`, "(angle at the centre is twice the angle at the circumference)"], why:"C is inside the circle, so x isn’t an angle at the circumference. We can’t find x from what we are told." });
  }
  if(k === "dia"){
    const v = 2 * rnd(66, 78), a = 270 - v / 2, pts = F2.ring({ A:a, B:a + v, C:90 + rnd(-30, 30) });
    const fig = { r:1, pts, lab:["O", "A", "B", "C"], segs:[["A", "B", { c:"ch" }], ["A", "C", { c:"ch" }], ["C", "B", { c:"ch" }]], ang:{ C:{ v:"C", a:"A", b:"B", val:v / 2, show:"x", name:"x" } } };
    const R = ownR({ tab:3, fig, words:"O is the centre of the circle. A, B and C are on the circle.", find:[] });
    Object.assign(o, { mq:ownQ(3), R, words:`${R.words} Find x.`, not:["half", "refl"], lines:["x = 90°", "(angle in a semicircle)"], why:"AB doesn’t go through the centre O, so it isn’t a diameter. The fact only works when the arc is exactly half of the circle." });
  }
  return misItem("ar-mis", o, level);
}
/* =====================================================================
   CYCLIC QUADRILATERALS — the makers (Follow the Arc's engine): is it
   cyclic?, opposite angles, the exterior angle, the centre as well, the
   test (do the opposite angles add to 180°?), several steps and algebra.
   ===================================================================== */
const quadFig = (pts, o) => ownR({ tab:4, fig:Object.assign({ r:1, pts, lab:["A", "B", "C", "D"], segs:[["A", "B", { c:"ch" }], ["B", "C", { c:"ch" }], ["C", "D", { c:"ch" }], ["D", "A", { c:"ch" }]], noO:true }, o || {}) });
const picQ = R => ePic("fta", ownQ(4), R, "given", { W:240, H:200, u:15, pad:5 });
/* four quadrilaterals: which one is cyclic (or isn't)? */
function yIs(level){
  const turn = () => rnd(0, 359), four = () => { const w = F2.arcs4(50, 130), r = turn(); return F2.ring(F2.fourAt(w, r)); };
  const bad = {
    cen:() => { const v = 2 * rnd(50, 70), r = turn(), P = F2.ring({ A:r, B:r + v / 2, C:r + v }); return { pts:{ A:P.A, B:P.B, C:P.C, D:[0, 0], O:[0, 0] }, o:{ lab:["A", "B", "C", "D"] }, why:"In that one a corner is at the centre. The centre isn’t on the circle." }; },
    ins:() => { const P = four(); P.D = F2.mul2(P.D, .62); return { pts:P, o:{}, why:"In that one D is inside the circle." }; },
    out:() => { const P = four(); P.C = F2.mul2(P.C, 1.34); return { pts:P, o:{}, why:"In that one C is outside the circle." }; }
  };
  const mkBad = k => { const b = bad[k](); return { h:picQ(quadFig(b.pts, b.o)), why:b.why }; }, mkOk = () => ({ h:picQ(quadFig(four())), why:"All four corners of that one are on the circle, so it is cyclic." });
  const flip = level !== "sweet" && Math.random() < .5, list = flip ? [mkBad(pick(["cen", "cen", "ins", "out"])), mkOk(), mkOk(), mkOk()] : [mkOk(), mkBad("cen"), mkBad("ins"), mkBad("out")];
  return MC({ cat:"cy-is", q:flip ? "Which one is <b>not</b> a cyclic quadrilateral?" : "Which one is a cyclic quadrilateral?", opts:list.map(x => x.h), whys:list.map((x, i) => i ? x.why : null), pics:true, key:"is" + flip,
    why:() => `A cyclic quadrilateral has <b>all four</b> corners on the circle.${flip ? " " + list[0].why : ""}` });
}
/* one step: opposite angles, or the exterior angle */
function yOpp1(level){
  const q = F2.makeUse(4, "opp", {}), R0 = F2.derive(q), a = F2.quadA(q.w), f = R0.fig;
  return FIND({ cat:"cy-opp", eng:"fta", level, mq:q, R:ownR({ tab:4, fig:Object.assign({}, f, { ang:{ A:f.ang.A, x:f.ang.x } }), chain:[R0.chain[0]], words:`ABCD is a cyclic quadrilateral. ∠BAD = ${V(a.A)}°.`, ask:"Find x.", find:["x"] }), key:"opp1", view:"Opposite angles" });
}
function yExt1(level){
  const q = F2.makeUse(4, "ext", {}); if(level === "sweet") q.find = "E";
  const R0 = F2.derive(q), a = F2.quadA(q.w), f = R0.fig, back = q.find === "B";
  return FIND({ cat:"cy-ext", eng:"fta", level, mq:q, R:ownR({ tab:4, fig:Object.assign({}, f, { ang:{ E:f.ang.E, B:f.ang.B } }), chain:[R0.chain[0]], words:`ABCD is a cyclic quadrilateral. CDE is a straight line. ${back ? "∠ADE" : "∠ABC"} = ${V(a.B)}°.`, ask:"Find x.", find:[back ? "B" : "E"] }), key:"ext1" + q.find, view:"An exterior angle" });
}
const Y_CAT = { opp:"cy-opp", ext:"cy-ext", cenq:"cy-cen", diaq:"cy-chain", isoq:"cy-chain" };
const Y_VIEW = { opp:"Opposite angles", ext:"An exterior angle", cenq:"The centre and the quadrilateral", diaq:"A diameter and the quadrilateral", isoq:"Equal sides in the quadrilateral" };
function yUse(level, fam, find){
  const q = F2.makeUse(fam === "diaq" || fam === "isoq" ? 5 : 4, fam, {}); if(find) q.find = find;
  return FIND({ cat:Y_CAT[fam], eng:"fta", level, mq:q, R:F2.derive(q), key:fam + (q.find || ""), view:Y_VIEW[fam] });
}
const yAlg = level => algItem("cy-alg", level, "cyc");
/* ---------------- the test: are the four points on a circle? ---------------- */
/* a quadrilateral with these four angles, drawn to scale */
function quadPic(an){
  const D = Math.PI / 180, dir = a => [Math.cos(a * D), Math.sin(a * D)], best = { s:-1 };
  for(let t = .55; t < 1.7; t += .05){
    /* A at the origin, B along the bottom; BC has length t; C and D follow from the angles */
    const A = [0, 0], B = [1.25, 0], bc = dir(180 - an[1]), C = [B[0] + bc[0] * t, B[1] + bc[1] * t], ad = dir(an[0]), cd = dir(180 - an[1] + 180 - an[2]);
    const det = ad[0] * -cd[1] + ad[1] * cd[0]; if(Math.abs(det) < 1e-6) continue;
    const u = ((C[0]) * -cd[1] + C[1] * cd[0]) / det, w = (ad[0] * C[1] - ad[1] * C[0]) / det; if(u < .3 || w < .3 || u > 2.4 || w > 2.4) continue;
    const L = [1.25, t, w, u], s = Math.min(...L) / Math.max(...L); if(s > best.s) Object.assign(best, { s, P:[A, B, C, [ad[0] * u, ad[1] * u]] });
  }
  if(!best.P) return null;
  const P = best.P, xs = P.map(p => p[0]), ys = P.map(p => p[1]), x0 = Math.min(...xs), y0 = Math.min(...ys), k = Math.min(250 / (Math.max(...xs) - x0), 165 / (Math.max(...ys) - y0)), Q = P.map(p => [40 + (p[0] - x0) * k, 200 - (p[1] - y0) * k]);
  const cx = Q.reduce((a, p) => a + p[0], 0) / 4, cy = Q.reduce((a, p) => a + p[1], 0) / 4, W = 80 + (Math.max(...xs) - x0) * k;
  const lab = Q.map((p, i) => { const d = Math.hypot(p[0] - cx, p[1] - cy), ox = (p[0] - cx) / d, oy = (p[1] - cy) / d, a = Q[(i + 1) % 4], b = Q[(i + 3) % 4], n = (v, o) => { const m = Math.hypot(v[0] - o[0], v[1] - o[1]); return [(v[0] - o[0]) / m, (v[1] - o[1]) / m]; }, u1 = n(a, p), u2 = n(b, p), m = [u1[0] + u2[0], u1[1] + u2[1]], ml = Math.hypot(m[0], m[1]) || 1;
    return `<text class="mt" x="${(p[0] + ox * 17).toFixed(1)}" y="${(p[1] + oy * 17 + 6).toFixed(1)}" text-anchor="middle" font-size="18" fill="#0f172a">${"ABCD"[i]}</text><text class="mt" x="${(p[0] + m[0] / ml * 31).toFixed(1)}" y="${(p[1] + m[1] / ml * 27 + 5).toFixed(1)}" text-anchor="middle" font-size="15.5" fill="#334155">${V(an[i])}°</text>`; }).join("");
  return `<svg class="pcPic ePic efta" viewBox="0 0 ${W.toFixed(0)} 232" data-vw="${W.toFixed(0)}" data-vh="232" role="img" aria-label="The quadrilateral ABCD with its four angles"><polygon points="${Q.map(p => p.map(v => v.toFixed(1)).join(",")).join(" ")}" fill="rgba(124,58,237,.07)" stroke="#7c3aed" stroke-width="3" stroke-linejoin="round"/>${lab}</svg>`;
}
function yTest(level){
  const yes = Math.random() < .5; let an, pic = null;
  for(let i = 0; i < 60 && !pic; i++){
    const a = rnd(68, 112), b = rnd(70, 110), e = yes ? 0 : pick([-24, -18, -14, 14, 18, 24]), c = 180 - a + e; an = [a, b, c, 360 - a - b - c];
    if(an.some(x => x < 60 || x > 128) || Math.abs(a - b) < 4 || Math.abs(a - 90) < 3 || (!yes && (a === c || b === an[3])) || Math.abs(a + b - 180) < 4) continue;
    pic = quadPic(an);
  }
  if(!pic) return null;
  const [a, b, c, d] = an;
  return MC({ cat:"cy-test", sideBy:true, q:"Are the points A, B, C and D on one circle? Use the angles, not your eye.", pic, two:false, key:"test" + yes,
    opts:[yes ? "Yes: the opposite angles add to 180°" : "No: the opposite angles don’t add to 180°", yes ? "Yes: the four angles add to 360°" : "Yes: the four angles add to 360°", yes ? "No: the opposite angles aren’t equal" : "Yes: the opposite angles add to 180°", yes ? "No: the four sides aren’t equal" : "No: the opposite angles aren’t equal"],
    whys:[null, "The angles of every quadrilateral add to 360°, so that doesn’t tell us.", yes ? "Opposite angles of a cyclic quadrilateral add to 180°. They don’t have to be equal." : `∠A + ∠C = ${a} + ${c} = ${a + c}°, not 180°.`, yes ? "The sides of a cyclic quadrilateral can be any lengths." : "The right idea is that they don’t add to 180°. Opposite angles don’t have to be equal."],
    why:() => `∠A + ∠C = ${a}° + ${c}° = ${a + c}° and ∠B + ∠D = ${b}° + ${d}° = ${b + d}°. ${yes ? "Both pairs of opposite angles add to 180°, so ABCD is cyclic." : "Opposite angles of a cyclic quadrilateral add to 180°, so ABCD isn’t cyclic."}` });
}
/* ---------------- always, sometimes or never ---------------- */
const TRUE_CY = [
  { t:"The opposite angles of a cyclic quadrilateral add to 180°.", a:0, y:"The two angles at the centre make a full turn, 360°. Each opposite angle is half of one of them, so together they are 180°.", tab:4, l:0 },
  { t:"The opposite angles of a cyclic quadrilateral are equal.", a:1, y:"They add to 180°, so they are equal only when both are 90°. A rectangle is one example.", tab:4, l:1 },
  { t:"A rectangle is a cyclic quadrilateral.", a:0, y:"Its opposite angles are 90° + 90° = 180°. The centre of the circle is where the diagonals cross.", l:0 },
  { t:"A parallelogram is a cyclic quadrilateral.", a:1, y:"Its opposite angles are equal. For them to add to 180° each must be 90°, so only a rectangle works.", l:2 },
  { t:"A quadrilateral with one corner at the centre and three on the circle is cyclic.", a:2, y:"All four corners must be on the circle. The centre isn’t.", l:0 },
  { t:"Two adjacent angles of a cyclic quadrilateral add to 180°.", a:1, y:"It is the opposite angles that must add to 180°. Adjacent angles do only when a pair of sides is parallel.", tab:4, l:2 },
  { t:"An exterior angle of a cyclic quadrilateral is equal to the interior angle at the opposite corner.", a:0, y:"Both of them make 180° with the angle beside the exterior angle.", tab:4, l:1 },
  { t:"A kite is a cyclic quadrilateral.", a:1, y:"Only when the two equal opposite angles are both right angles.", l:3 },
  { t:"An isosceles trapezium is a cyclic quadrilateral.", a:0, y:"Its base angles are equal in pairs, and the parallel sides make adjacent angles add to 180°. So the opposite angles add to 180° too.", l:3 },
  { t:"A quadrilateral with angles of 80°, 95°, 100° and 85°, in that order, is cyclic.", a:0, y:"80 + 100 = 180 and 95 + 85 = 180: both pairs of opposite angles add to 180°.", l:1 }
];
const yTrue = level => trueItem("cy-true", "fta", TRUE_CY, level);
/* ---------------- spot the mistake ---------------- */
const POOL_CY = { eq:"The opposite angles were made equal, but they add to 180°", adj:"The angle next door was used, not the opposite one", cen:"One corner is the centre, so the quadrilateral isn’t cyclic", ext:"The exterior angle was taken from 180°, but it equals the interior opposite angle", turn:"The angles were taken from 360° instead of 180°" };
function yMis(level){
  const kinds = level === "mild" ? ["eq", "adj", "cen", "ext"] : ["eq", "adj", "cen", "cen", "ext", "ok"], k = pick(kinds), o = { eng:"fta", right:k, pool:POOL_CY };
  if(k === "cen"){
    const q = Object.assign(F2.makeUse(2, "refl", {}), { find:"C" }), R = F2.derive(q), v = q.v;
    Object.assign(o, { mq:q, R, words:`O is the centre of the circle. A, B and C are on the circle and ∠AOB = ${v}°. Find x.`, lines:[`x = 180° − ${v}° = ${180 - v}°`, "(opposite angles of a cyclic quadrilateral)"], not:["turn"], why:"O is the centre, not a point on the circle, so AOBC isn’t a cyclic quadrilateral. x stands on the major arc AB: use the reflex angle at the centre." });
  } else if(k === "ext"){
    const q = Object.assign(F2.makeUse(4, "ext", {}), { find:"E" }), R0 = F2.derive(q), a = F2.quadA(q.w), f = R0.fig, R = ownR({ tab:4, fig:Object.assign({}, f, { ang:{ E:f.ang.E, B:f.ang.B } }), chain:[R0.chain[0]], words:`ABCD is a cyclic quadrilateral. CDE is a straight line. ∠ABC = ${V(a.B)}°.`, find:["E"] });
    Object.assign(o, { mq:q, R, words:R.words + " Find x.", lines:[`x = 180° − ${V(a.B)}° = ${V(180 - a.B)}°`, "(exterior angle of a cyclic quadrilateral)"], not:["cen", "eq"], why:"180° − ∠ABC gives ∠ADC, the angle inside. The exterior angle ∠ADE is equal to the interior angle at the opposite corner, ∠ABC." });
  } else {
    const q = F2.makeUse(4, "opp", {}), R0 = F2.derive(q), a = F2.quadA(q.w), f = R0.fig, two = k === "adj" || k === "ok", R = ownR({ tab:4, fig:Object.assign({}, f, { ang:Object.assign({ A:f.ang.A, x:f.ang.x }, two ? { B:f.ang.B } : {}) }), chain:[R0.chain[0]], words:`ABCD is a cyclic quadrilateral. ∠BAD = ${V(a.A)}°${two ? ` and ∠ABC = ${V(a.B)}°` : ""}.`, find:["x"] });
    const L = { eq:`x = ∠BAD = ${V(a.A)}°`, adj:`x = 180° − ${V(a.B)}° = ${V(180 - a.B)}°`, ok:`x = 180° − ${V(a.A)}° = ${V(a.C)}°` }[k];
    Object.assign(o, { mq:q, R, words:R.words + " Find x.", lines:[L, "(opposite angles of a cyclic quadrilateral)"], not:["ext"], why:{ eq:"Opposite angles of a cyclic quadrilateral are supplementary: they add to 180°.", adj:"x is at C. The corner opposite C is A, not B.", ok:"" }[k] });
  }
  return misItem("cy-mis", o, level);
}
/* =====================================================================
   THE PAPERS — ten a level, in the order of the lesson. The ladder is
   the one in the teaching tools: Sweet, the usual diagram and one step;
   Mild, turned and flipped, two steps; Medium, the diagrams students
   misread (the reflex angle, crossed chords, the centre outside the
   angle, extra lines) and several steps; Spicy, algebra in the angles, a
   line to draw in, lengths that aren't whole, several theorems.
   Within a paper no two questions in a row are the same kind.
   ===================================================================== */
const PLANS_Q = {};
FREE_CATS.add("ar-arc");
/* an entry is a maker of the level; L_ gives one its extra arguments */
const L_ = (f, ...a) => lv0 => f(lv0, ...a);
if(typeof hHalf === "function") PLANS_Q.chord = {
  sweet:[hPart, L_(hHalf, "AM"), hPart, L_(hEqual, "ang"), hTan1, L_(hHalf, "AB"), hTrue, L_(hEqual, "dist"), hCen, L_(hHalf, "AM")],
  mild:[hPart, hHalf, L_(hPyth, "dist"), L_(hChain, "ang"), L_(hHalf, "mid"), L_(hEqual, "ch"), hTan1, hCen, L_(hPyth, "radius"), hMis],
  medium:[L_(hPyth, "chord"), L_(hChain, "base"), L_(hTan, "len"), hMis, L_(hChain, "poly"), L_(hCtx, "pipe"), hTrue, L_(hPyth, "radius"), hCen, L_(hTan, "tang")],
  spicy:[L_(hPyth, "chord"), L_(hCtx, "arch"), L_(hTan, "tcho"), hMis, L_(hChain, "dist"), L_(hCtx, "par"), hTrue, L_(hTan, "len"), L_(hCtx, "pipe"), L_(hPyth, "dist")]
};
if(typeof aAsk === "function") PLANS_Q.arc = {
  sweet:[L_(aAsk, "arc"), L_(aAsk, "kind"), L_(aCC, "C"), L_(aAsk, "arc"), aSame, aSemi1, L_(aCC, "O"), L_(aAsk, "twin"), aTrue, L_(aUse, "semi")],
  mild:[L_(aAsk, "twin"), aCC, L_(aUse, "bow", "two"), L_(aAsk, "thru"), L_(aUse, "semi"), L_(aAsk, "cen"), aCC, L_(aUse, "iso"), aMis, L_(aUse, "bow", "two")],
  medium:[L_(aAsk, "cen"), L_(aUse, "refl"), L_(aUse, "bow", "one"), aMis, L_(aUse, "semiD"), aCC, L_(aUse, "arrow", "O"), aTrue, L_(aUse, "semiL"), L_(aUse, "iso")],
  spicy:[L_(aAlg, "cc"), L_(aUse, "refl", "O"), L_(aUse, "arrow", "B"), aMis, L_(aAlg, "same"), L_(aUse, "par"), aTrue, L_(aAlg, "semi"), L_(aUse, "semiL"), L_(aUse, "semiD")]
};
if(typeof yIs === "function") PLANS_Q.cyc = {
  sweet:[yIs, yOpp1, yTrue, yExt1, L_(yUse, "opp"), yIs, yOpp1, yTest, yExt1, L_(yUse, "opp")],
  mild:[yIs, L_(yUse, "opp"), L_(yUse, "ext", "E"), yTest, L_(yUse, "cenq", "AC"), yMis, L_(yUse, "ext", "B"), yTrue, L_(yUse, "cenq", "AC"), yOpp1],
  medium:[L_(yUse, "cenq", "O"), yTest, L_(yUse, "isoq"), yMis, L_(yUse, "ext"), L_(yUse, "diaq"), yTrue, L_(yUse, "cenq", "AC"), yAlg, yMis],
  spicy:[yAlg, L_(yUse, "diaq"), yMis, L_(yUse, "cenq", "O"), yTrue, yAlg, L_(yUse, "isoq"), yTest, L_(yUse, "diaq"), yAlg]
};
/* the mixed quiz: which of the three each question comes from */
const MIXPAT = ["chord", "arc", "cyc", "chord", "arc", "cyc", "arc", "chord", "cyc", "arc"];
/* =====================================================================
   PUTTING A PAPER TOGETHER (every circle quiz uses this)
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
  const tryMake = f => { let last = null; for(let t = 0; t < 12; t++){ try{ const it = f(level); if(!it) continue; if(seen.has(sigOf(it))) continue; last = it; if(t < 8 && it.key && keys[it.key]) continue; return it; } catch(e){ if(window.__CAQ_DEBUG__) console.error(e); } } return last; };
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
   figure. Before checking, each step shows WHERE to look (the arc lights
   up, the triangle is there) and asks a question; the value reads "?"
   and the reason isn't named. After checking, the tool's own words, the
   values and the reasons are there. The steps that need the class (a
   vote, points to drag) aren't part of the model.
   ===================================================================== */
const MS = { step:1, pr:1, tw:null, speed:1 };
let E = null;                                        /* the engine on the board */
const onRequest = () => Q.levelKey === "medium";
/* a model that explains the answer comes after it: the panel waits */
const gated = it => !!(it && it.mq && !it.settled && it.after);
/* the figure is always there, large. At Medium its steps are on request; at Spicy they come only after checking */
const figOnly = it => !!(it && it.mq && !it.settled && !it.after && (Q.levelKey === "spicy" || (Q.levelKey === "medium" && !it.modelOpen && !FREE_CATS.has(it.cat))));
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
const DROPS = new Set(["pred", "p1", "p2", "test", "r1", "r2", "r3", "ask", "live"]);
function dropSteps(){
  const st = E.ST, keep = st.filter(s => !DROPS.has(s.id));
  st.length = 0; keep.forEach(s => st.push(s));
  Object.keys(E.IDX).forEach(k => delete E.IDX[k]);
  st.forEach((s, i) => { E.IDX[s.id] = i; });
}
function patchSteps(it){
  const locked = !it.settled;
  E.ST.forEach(s => { s.say = null; s.side = null; s.ask = null; });
  if(it.R && it.R.kind === "use" && it.R.chain) it.R.chain.forEach((c, i) => {
    const s = E.ST[E.IDX["s" + i]]; if(!s) return;
    if(c.draw){ if(locked) s.tip = it.start === "s" + i ? `${c.tip} What does that give us?` : s.tip; return; }
    if(locked && it.stepT && it.stepT[c.key]){ s.t = it.stepT[c.key]; s.tip = hintFor(c, it.R); }
    else if(locked && c.val == null){ s.t = "Which fact?"; s.tip = hintFor(c, it.R); }
    else if(locked){ s.t = `Find ${c.name === "check" ? "it" : (it.steps[0].rows || []).find(r => r.key === c.key) ? it.steps[0].rows.find(r => r.key === c.key).name.replace(/^O between.*|^both chords.*/, "the distance") : c.name}`; s.tip = c.key === "chk" ? "" : hintFor(c, it.R); }
    else if(c.r && !(it.steps[0].rows || []).some(r => r.key === c.key && !r.r)) s.tip = `${c.tip} <span class="why">(${E.reasonText(c.r, c.p)})</span>`;
  });
  const g = E.ST[E.IDX.given]; if(g){ g.t = "What we know"; g.tip = it.givenT ? it.givenT : it.steps[0].t === "chain" ? (it.R.alg ? "The two angles are written with x. How are they related?" : "Look at what is marked. What do we want to find?") : "Look at what is marked on the figure."; }
  const n0 = E.ST[E.IDX.n0]; if(n0){ n0.t = it.n0T || "The pink angle"; n0.tip = it.hint0 || "Look at the vertex and the two arms."; }
}
/* the step the model opens on: its own start (a step id), or the first */
const startIdx = it => it && it.start && E && E.IDX[it.start] != null ? E.IDX[it.start] : 1;
function loadModel(it, force){
  /* a picture drawn on a card borrows the engine's state: then the model loads again */
  if(MQ === it && !force && !picDirty) return;
  picDirty = false;
  MQ = it; MS.tw = null;
  if(!it || !it.mq){ E = null; return; }
  E = ENG[it.eng];
  const S = E.S;
  Object.assign(S.set, MODELSET);
  /* before checking, a right angle that is the answer isn't drawn as one (R0) */
  S.q = it.mq; S.R = !it.settled && it.R0 ? it.R0 : (it.R || E.derive(it.mq));
  Object.assign(S, { live:null, go:null, drag:null, tw:null, votes:{} });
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
const LOCK = `<span class="lock">Check your answer to see the values and the reasons.</span>`;
const tipText = s => itXt(s.tip);
/* x and y in the step words are italic */
const itXt = s => String(s || "").replace(/(^|[^A-Za-z&;#<\/"=-])([xyr])(?![A-Za-z;>"=])/g, '$1<i class="mv">$2</i>').replace(/(\d)([xy])(?![A-Za-z])/g, '$1<i class="mv">$2</i>');
const stepHTML = (i, lim, measure) => { const s = E.ST[i]; return s ? `<span><b>${i}. ${itXt(s.t)}</b> ${tipText(s) || ""}${i >= lim && MQ && !MQ.settled && (measure || !MS.tw) ? " " + LOCK : ""}</span>` : ""; };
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
const HINT_FIG = () => Q.levelKey === "spicy" ? "After you check, the steps are here to look through." : "Stuck? Press <b>Show me</b> for a hint about where to look. Your teacher can see when you use it.";
function renderHint(){
  const h = $("bHint");
  if(!E || gated(MQ)){ if(h.dataset.sig !== ""){ h.innerHTML = ""; h.dataset.sig = ""; h.style.minHeight = ""; } return; }
  fitHint();
  const html = figOnly(MQ) ? `<span>${HINT_FIG()}</span>` : stepHTML(MS.step, limitStep());
  if(h.dataset.sig !== html){ h.innerHTML = html; h.dataset.sig = html; }
}
function panelHead(){
  const has = !!E && !gated(MQ), fig = has && figOnly(MQ);
  $("stepBox").style.visibility = has && !(fig && Q.levelKey === "spicy") ? "" : "hidden";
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

/* ---------- arcs to click on the board: the same as the ones on the card ---------- */
function paintTap(){
  const it = MQ, lay = $("tapLayer"), s = it && it.steps[0];
  if(!it || !it.tap || it.settled || !E){ if(lay.innerHTML) lay.innerHTML = ""; return; }
  const c = E.sceneAt(MS.step).find(z => z.t === "cir" && z.k === "c"); if(!c) return;
  lay.setAttribute("viewBox", `0 0 ${E.G.W} ${E.G.H}`);
  const h = tapSVG({ x:c.x, y:c.y, r:c.r }, it.tap, s.sel);
  if(lay.dataset.sig !== h || !lay.innerHTML){ lay.innerHTML = h; lay.dataset.sig = h; }
}
/* =====================================================================
   MARKING — the value and the reason are marked separately. A value is
   right when it equals the answer (a length that isn't whole: to 2
   decimal places, and a last digit out because a rounded length was used
   on the way is fine). A nudge, and an unreadable or unfinished answer,
   are free. A wrong value that comes from a known mistake says so; a
   wrong reason says what that reason is for.
   ===================================================================== */
const eqv = (a, b) => Math.abs(a - b) <= 1e-6 * Math.max(1, Math.abs(b));
const dpWord = dp => dp === 0 ? "a whole number" : `${wordN(dp)} decimal place${dp === 1 ? "" : "s"}`;
const endsF = kf => !kf || terminD(kf.d / gcdN(Math.round(kf.n), Math.round(kf.d)));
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
    /* a scale factor that doesn't end as a decimal, typed rounded */
    if(f.frac && !r.frac && !endsF(f.kf) && (r.dpW || 0) >= 1 && Math.abs(x - f.ans) <= .5 * Math.pow(10, -r.dpW) + 1e-9){
      if(f.round2 && r.dpW >= 2) return { ok:true };
      const n = Math.round(f.kf.n), d = Math.round(f.kf.d), g = gcdN(n, d);
      return { nudge:f.round2 ? `Give it to at least 2 decimal places (or as a fraction, ${n / g}/${d / g}).` : `That's rounded. ${vsN(f.ans)} doesn't end as a decimal: write it as a fraction, ${n / g}/${d / g}, so it's exact.` };
    }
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
const nameQ = r => /^[a-z]$/.test(r.name) ? LT(r.name) : r.name;
function markStep(it, s){
  if(s.t === "chain"){
    const isV = r => !r.draw && !r.st && !r.eq, need = s.rows.map((r, i) => isV(r) ? i : null).filter(i => i != null);
    if(s.rows.some((r, i) => r.eq && !s.esel[i])) return { invalid:"Choose an equation first." };
    if(need.some(i => empty(s.vals[i]))) return { invalid:need.length > 1 ? PARSE_MSG.vals : PARSE_MSG.empty };
    const res = s.rows.map((r, i) => !isV(r) ? { ok:true } : markNum({ ans:r.ans, dp:r.dp, tolX:r.tolX, tol:null, int:false, slips:r.slips || [], nudges:[] }, s.vals[i]));
    const inv = res.find(x => x.invalid); if(inv) return { invalid:inv.invalid };
    if(s.rows.some((r, i) => r.r && !s.rsel[i])) return { invalid:PARSE_MSG.reasons };
    const nud = res.find(x => x.nudge); if(nud) return { nudge:nud.nudge };
    const vm = res.map(x => !!x.ok), rm = s.rows.map((r, i) => r.r ? s.rsel[i] === r.r : null);
    const em = s.rows.map((r, i) => r.eq ? s.esel[i] === r.eok : null), eOK = em.every(x => x !== false);
    const vOK = vm.every(Boolean), rOK = rm.every(x => x !== false), many = s.rows.length > 1 && !s.rows.some(r => r.eq);
    let msg = "";
    /* the equation first: a length that follows from a wrong one was worked out correctly */
    if(!eOK){
      const k = em.indexOf(false), r = s.rows[k], o = r.eopts.find(x => x[0] === s.esel[k]), v = s.vals[need[need.length - 1]], y = readNum(v);
      msg += `The equation isn’t right. ${o[3]} ${!vOK && o[2] != null && !y.err && Math.abs(y.x - o[2]) < .06 ? "You solved it correctly, so start again from the equation." : ""} `;
    }
    if(!vOK && eOK){
      const k = vm.indexOf(false), r = s.rows[k]; msg += (many ? `Look at ${nameQ(r)} first. ` : "") + wq(res[k].why || r.hint || "") + " ";
    }
    if(!rOK){
      const k = rm.indexOf(false), r = s.rows[k];
      if(r.draw) msg += `Draw in ${r.opts.find(o => o[0] === r.r)[1]}: ${lc(wq(r.why || ""))} `;
      else if(r.st) msg += `For ${r.name}, “${RSN(s.rsel[k])}” doesn’t fit: ${USEIT[s.rsel[k]] || "it is for something else"}. `;
      else msg += `${many ? `For ${nameQ(r)}, “${RSN(s.rsel[k])}` : `“${cap(RSN(s.rsel[k]))}`}” doesn’t fit: ${USEIT[s.rsel[k]] || "it is for something else"}. `;
    }
    return { ok:vOK && rOK && eOK, vOK, rOK, eOK, vmarks:vm, rmarks:rm, emarks:em, marks:null, fix:vOK && rOK && eOK ? null : msg };
  }
  if(s.sel == null) return { invalid:"Choose an answer first." };
  const o = s.opts[s.sel], ok = !!o.ok;
  return { ok, marks:s.opts.map((x, i) => i === s.sel ? ok : null), fix:ok ? null : (o.why ? o.why + " " : "") + s.why() };
}
/* =====================================================================
   THE CARD — one question and one answer. Usually that is a value and
   the reason for it: with one or two steps the reasons are buttons, with
   more they are a list to choose from beside each value.
   ===================================================================== */
const Q = { levelKey:null, items:[], i:0, calcUsed:false };
const cur = () => Q.items[Q.i];
const lv = () => LEVELS[Q.levelKey];
const stacked = () => window.innerWidth <= 980;
let lastInput = null;
function setPrompt(msg, kind){ const f = $("fb"); if(!f) return; f.className = "fb" + (kind ? " " + kind : ""); f.innerHTML = msg; }
/* the verdict on the answer and the verdict on the reason, side by side */
const verdict = s => {
  const vr = s.rows.filter(r => !r.draw && !r.st && !r.eq), vs = vr.length, rs = s.rows.filter(r => r.r).length, ang = vr.every(r => r.unit === "°") ? "angle" : vr.some(r => r.unit === "°") ? "value" : vr[0].unit === "" ? "value" : "length";
  const chip = (ok, a) => `<span class="vd ${ok ? "ok" : "no"}">${ok ? "✓" : "✗"} ${a}</span>`;
  return `<div class="vds">${s.efirst != null ? chip(s.efirst, "Equation") : ""}${chip(s.vfirst, vs > 1 ? cap(ang) + "s" : cap(ang))}${rs ? chip(s.rfirst.every(x => x !== false), rs > 1 ? "Reasons" : "Reason") : ""}</div>`;
};
function feedback(it){
  const s = it.steps[0], arrow = stacked() ? "↓" : "→";
  if(s.first === null){
    if(s.nudgeText) return setPrompt(s.nudgeText, "warn");
    if(it.tap || !it.mq || it.after || figOnly(it)) return setPrompt("", "");
    if(s.t === "chain") return setPrompt(`<span class="hIco" aria-hidden="true">${arrow}</span><span>Use the model if it helps: <b>Show me</b> points out where to look.</span>`, "hint");
    return setPrompt("", "");
  }
  const work = s.t === "chain" ? s.why() : "";
  if(s.skipped) return setPrompt(s.t === "chain" ? `<b>Skipped.</b> Here is the working.${work}` : `<b>Skipped.</b> ${s.why()}`, "bad");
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
const optOf = o => Array.isArray(o) ? o : [o, null];
const plainT = h => String(h).replace(/<[^>]+>/g, "");
const reasonBtns = (s, r, i, rm, locked, nm) => `<div class="rBtns${r.opts.length === 2 ? " two" : ""}" role="radiogroup" aria-label="The reason for ${esc(plainT(nm))}">` + r.opts.map(o => { const k = o, on = s.rsel[i] === k; return `<button type="button" class="rBtn${on ? " on" + rm : ""}${locked && k === r.r ? " right" : ""}${s.first !== null && k === r.r ? " isR" : ""}" role="radio" aria-checked="${on}" data-rb="${i}" data-k="${k}"${locked ? " disabled" : ""}>${RSN(k)}</button>`; }).join("") + `</div>`;
const reasonList = (s, r, i, rm, rk, locked) => `<span class="${r.draw ? "" : "brk"}"><select class="chWhy${rm}" data-r="${i}"${locked ? " disabled" : ""} aria-label="${r.draw ? "What to draw in" : `The reason for ${esc(plainT(r.name))}`}"><option value="">${r.draw ? "Choose what to draw in…" : "Choose a reason…"}</option>` + r.opts.map(o => { const [k, l] = optOf(o); return `<option value="${k}"${s.rsel[i] === k ? " selected" : ""}>${l || RSS(k)}</option>`; }).join("") + `</select></span>`
  + (locked && rk && rk[i] === false ? `<span class="chKey">${r.draw ? optOf(r.opts.find(o => optOf(o)[0] === r.r))[1] : RSS(r.r)}</span>` : "");
/* what has to be chosen before the values are asked for */
const waitFor = s => s.rows[0].draw && !s.rsel[0] ? "draw" : s.rows[0].eq && !s.esel[0] ? "eq" : null;
function chainHTML(it, s){
  const locked = s.last || s.skipped, vk = s.vmarks, rk = s.rmarks, chips = chipReasons(s);
  /* a line to draw in, or an equation, is chosen first: the steps that use it come after */
  const wait = waitFor(s) && !locked;
  let h = `<div class="chain${locked ? " locked" : ""}${chips ? " chips" : " lists"}${s.rows.length > 2 ? " many" : ""}">`;
  s.rows.forEach((r, i) => {
    if(wait && i) return;
    const vm = vk && !r.draw ? (vk[i] ? " right" : " wrong") : "", rm = rk && r.r ? (rk[i] ? " right" : " wrong") : "", val = s.vals[i] == null ? "" : esc(s.vals[i]);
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
    const nm = /^[a-z]$/.test(r.name) || r.name.startsWith("∠") ? NAMEQ(r.name) : /^[A-Z]{2}$/.test(r.name) ? PTN(r.name) : r.name;
    const why = r.opts ? (chips && !r.draw
      ? reasonBtns(s, r, i, rm, locked, r.name) : reasonList(s, r, i, rm, rk, locked)) : "";
    if(r.draw){ h += `<div class="chRow drawRow"><span class="chName">Draw in</span>${why}</div>`; return; }
    h += `<div class="chRow${r.opts ? "" : " noR"}${r.name.length > 8 ? " longN" : ""}"><span class="chName">${cap0(nm, r.name)}</span><span class="chEq">=</span>`
      + `<span class="chVal"><input class="cell ans dec${vm}" data-v="${i}" data-ty="num" inputmode="decimal" autocomplete="off" autocorrect="off" spellcheck="false" value="${val}"${locked ? " readonly" : ""} aria-label="${esc(r.name)}: your value"><span class="unitS">${r.unit}</span></span>`
      + (why ? `<span class="chBec">because</span>${why}` : "") + `</div>`;
  });
  return h + `</div>`;
}
const cap0 = (h, name) => name.length > 8 && !name.startsWith("∠") ? cap(h) : h;
function answerHTML(it, s){
  if(s.t === "mc"){
    const locked = s.last || s.skipped;
    return `<div class="mcList${it.mcRow ? " row" : ""}${it.mcTwo ? " two" : ""}${it.mcPics ? " pics" : ""}">` + s.opts.map((o, i) => {
      const st = s.marks && s.marks[i] != null ? (s.marks[i] ? " right" : " wrong") : "", show = locked && o.ok ? " right" : "";
      return `<button class="mcOpt${s.sel === i ? " on" : ""}${st || show}" type="button" data-opt="${i}"${locked ? " disabled" : ""}><span class="key">${"ABCD"[i]}</span><span class="mo">${o.h}</span></button>`;
    }).join("") + `</div>`;
  }
  const wait = waitFor(s), dec = s.rows.some(r => r.dp != null);
  return chainHTML(it, s) + (s.last || s.skipped ? "" : `<div class="typeHint">${wait === "draw" ? "First choose what to draw in." : wait === "eq" ? "First choose the equation. Then solve it." : dec ? "Give a length that isn’t whole to 2 decimal places." : s.rows[0].eq ? "Now solve it." : s.rows.length > 1 ? "Type each value, then choose the reason for it." : ""}</div>`);
}
function paint(){
  const it = cur(); if(!it) return;
  loadModel(it);
  $("qCounter").textContent = `Question ${Q.i + 1} / ${Q.items.length}`;
  $("progressFill").style.width = (Q.items.filter(x => x.settled).length / Q.items.length * 100) + "%";
  const s = it.steps[0];
  const qLen = String(it.q || "").replace(/<[^>]+>/g, "").length;
  let h = `<div class="qBody${s.t === "mc" ? " isMC" : ""}${s.t === "chain" ? " isChain" : ""}${it.mcPics ? " isPics" : ""}${qLen > 130 ? " long" : ""}${it.pic ? " withPic" : ""}${it.settled ? " done" : ""}">`;
  if(it.q) h += `<div class="qText">${it.q}</div>`;
  if(it.pic) h += `<div class="qPic">${it.pic}</div>`;
  h += answerHTML(it, s);
  h += `<div class="checkRow">` + (s.last || s.skipped ? "" : `<button class="checkBtn" type="button" data-check="0">${s.first === null ? "Check" : "Check again"}</button>`)
    + (s.t === "chain" && !(s.last || s.skipped) && Calc.allowed ? `<button class="calcInline" type="button" data-calc title="Open the calculator">${CALC_ICO}<span>Calculator</span></button>` : "") + `</div>`;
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
  /* the arcs of a question that is done: the right one green */
  if(it.tap) card.querySelectorAll(".qPic [data-tap]").forEach(g => { const i = +g.dataset.tap; g.classList.toggle("on", !it.settled && s.sel === i); g.classList.toggle("right", it.settled && s.opts[i].ok); g.classList.toggle("wrong", it.settled && s.sel === i && !s.opts[i].ok); });
  card.querySelectorAll("input[data-v]").forEach(inp => {
    inp.addEventListener("focus", () => { lastInput = inp; Calc.paint(); });
    inp.addEventListener("input", () => { s.vals[+inp.dataset.v] = inp.value; inp.classList.remove("right", "wrong"); });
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
  if(it.tap && !it.settled) card.querySelectorAll("[data-opt]").forEach(b => { const hov = on => document.querySelectorAll(`[data-tap="${b.dataset.opt}"]`).forEach(g => g.classList.toggle("hov", on)); b.addEventListener("mouseenter", () => hov(true)); b.addEventListener("mouseleave", () => hov(false)); });
  card.querySelectorAll("[data-rb]").forEach(b => b.addEventListener("click", () => {
    const i = +b.dataset.rb; s.rsel[i] = b.dataset.k;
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
    sel.addEventListener("change", () => { const i = +sel.dataset.r, first = !s.rsel[i]; s.rsel[i] = sel.value || null; sel.classList.remove("right", "wrong"); if(s.rows[i].draw && first && sel.value){ paint(); focusAnswer(); } });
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
/* a choice: the button, the arc on the card and the arc on the board all choose the same thing */
function pickOpt(i){
  const it = cur(), s = it.steps[0]; if(s.t !== "mc" || s.last || s.skipped) return;
  s.sel = i;
  $("qCard").querySelectorAll(".mcOpt").forEach(x => { x.classList.toggle("on", +x.dataset.opt === i); x.classList.remove("wrong"); });
  document.querySelectorAll("[data-tap]").forEach(g => g.classList.toggle("on", +g.dataset.tap === i));
  $("tapLayer").dataset.sig = "";
}
$("tapLayer").addEventListener("click", e => { const g = e.target.closest && e.target.closest("[data-tap]"); if(g) pickOpt(+g.dataset.tap); });
function focusAnswer(){
  const el = $("qCard").querySelector("input[data-v]:not([readonly]), .drawRow select");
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
  s.nudgeText = null; s.tries = (s.tries || 0) + 1;
  s.marks = res.marks; s.last = res.ok; s.fixText = res.fix;
  if(s.t === "chain"){ s.vmarks = res.vmarks; s.rmarks = res.rmarks; s.emarks = res.emarks; }
  if(s.first === null){
    /* the answer and the reasons are scored apart: this question's mark is for the answer */
    s.first = s.t === "chain" ? res.vOK : res.ok;
    if(s.t === "chain"){ s.vfirst = res.vOK; s.rfirst = res.rmarks; s.efirst = s.rows.some(r => r.eq) ? res.eOK : null; }
    settle(it, s.first);
    if(res.ok) confetti(1);
  }
  paint();
  const fb = $("fb"); if(fb && fb.scrollIntoView) fb.scrollIntoView({ block:"nearest", behavior:reduceMotion ? "auto" : "smooth" });
  if(res.ok) $("nextBtn").focus({ preventScroll:true }); else if(s.t !== "chain" || !res.vOK) focusAnswer();
}
function skipStep(s){ if(s.first === null){ s.first = false; s.last = false; s.skipped = true; if(s.t === "chain"){ s.vfirst = false; s.rfirst = s.rows.map(r => r.r ? false : null); s.efirst = s.rows.some(r => r.eq) ? false : null; } } }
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
  "ch-part":"Name the part of a circle", "ch-half":"Half a chord", "ch-equal":"Equal chords", "ch-pyth":"Chord, radius and distance (Pythagoras’ theorem)", "ch-chain":"Equal chords, several steps",
  "ch-tan":"A tangent and its radius", "ch-ctx":"Circles in context", "ch-cen":"Find the centre", "ch-true":"Chords: always, sometimes or never?", "ch-mis":"Chords: spot the mistake",
  "ar-arc":"Which arc does the angle stand on?", "ar-cc":"Angle at the centre and at the circumference", "ar-ref":"The reflex angle at the centre", "ar-same":"Angles on the same arc", "ar-semi":"Angle in a semicircle",
  "ar-chain":"Angles on an arc, several steps", "ar-alg":"Angles on an arc, written with x", "ar-true":"Angles: always, sometimes or never?", "ar-mis":"Angles: spot the mistake",
  "cy-is":"Is it a cyclic quadrilateral?", "cy-opp":"Opposite angles of a cyclic quadrilateral", "cy-ext":"Exterior angle of a cyclic quadrilateral", "cy-cen":"A cyclic quadrilateral and the centre", "cy-test":"Are the four points on a circle?",
  "cy-chain":"Cyclic quadrilaterals, several steps", "cy-alg":"Cyclic quadrilaterals, written with x", "cy-true":"Cyclic: always, sometimes or never?", "cy-mis":"Cyclic: spot the mistake"
};
/* the reasons, by theorem */
const RCAT_NAMES = {
  "cr-perp":"Reason: perpendicular from the centre to a chord", "cr-equal":"Reason: equal chords", "cr-tan":"Reason: tangent ⊥ radius", "cr-cc":"Reason: angle at the centre is twice", "cr-same":"Reason: angles standing on the same arc",
  "cr-semi":"Reason: angle in a semicircle", "cr-cyc":"Reason: opposite angles, cyclic quadrilateral", "cr-cyce":"Reason: exterior angle, cyclic quadrilateral", "cr-gen":"Reason: triangles, turns and parallel lines", "cr-draw":"Choose the line to draw in"
};
const DESC = {
  chord:{ sweet:`Name the parts of a circle, halve a chord, equal chords, a tangent and its radius. One step each, and a reason from two choices. The model beside.`,
    mild:`Turned diagrams, a chord with Pythagoras’ theorem, two steps, find the centre, spot the mistake. A reason from three choices. The model beside.`,
    medium:`Isosceles triangles on equal chords, a polygon in a circle, water in a pipe, tangents, several steps. A reason from four choices. The model on request.`,
    spicy:`An arch, two parallel chords (two answers), a tangent and a chord, lengths that aren’t whole. Choose the line to draw in. The steps come only after you check.` },
  arc:{ sweet:`Which arc does the angle stand on? Click it. Then the angle at the centre, the same arc and the semicircle, one step each, with a reason from two choices. The model beside.`,
    mild:`Turned diagrams, crossed chords, a diameter, two radii, spot the mistake. One, two or three steps with a reason for each, from three choices. The model beside.`,
    medium:`The reflex angle, the centre outside the angle, a radius drawn in, several steps with a reason for each, from four choices. The model on request.`,
    spicy:`Angles written with x, parallel chords, a radius to draw in, working backwards, several theorems. The steps come only after you check.` },
  cyc:{ sweet:`Is it a cyclic quadrilateral? Opposite angles and the exterior angle, one or two steps, with a reason from two choices. The model beside.`,
    mild:`The centre as well, the exterior angle both ways, are the four points on a circle?, spot the mistake. A reason from three choices. The model beside.`,
    medium:`A diameter or equal sides in the quadrilateral, several steps, angles written with x. A reason from four choices. The model on request.`,
    spicy:`Angles written with x, three steps with different theorems, always, sometimes or never, mistakes that hide. The steps come only after you check.` },
  mix:{ sweet:`Chords, angles on an arc and cyclic quadrilaterals in turn, one or two steps, with a reason from two choices. The models beside.`, mild:`The same mix, turned and with more steps. A reason from three choices. The models beside.`,
    medium:`All three, with the diagrams that are easy to misread, and a reason from four choices. The models on request.`, spicy:`The hardest of all three. The steps come only after you check.` }
};
const SUB = { chord:"Ten questions on chords, the centre, and the tangent at a point.", arc:"Ten questions on angles at the centre and at the circumference.", cyc:"Ten questions on cyclic quadrilaterals.", mix:"Ten questions: chords, angles on an arc, and cyclic quadrilaterals." };
/* a note under the level chooser’s first line */
const SUBX = scope => scope === "chord" ? "" : " “Angles standing on the same arc” is sometimes called “angles in the same segment”.";
/* =====================================================================
   THE CALCULATOR — the site's MMT-100AU scientific calculator, docked in
   a panel the student can drag (a switch in the top bar, or C). "Put in
   answer" copies the result into the box.
   ===================================================================== */
const CALC_KEY = "mmt.circlesAQuiz.calc";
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
/* the score out of ten is for the answers; every reason (and every line to draw in) is counted apart */
function scores(){
  const counted = isPartial() ? Q.items.filter(x => x.settled) : Q.items;
  const score = counted.filter(x => x.correct).length;
  const total = isPartial() && window.MMTSubmit.total ? window.MMTSubmit.total() : Q.items.length;
  const cats = {}, rcats = {}; let rs = 0, rt = 0, es = 0, et = 0;
  counted.forEach(it => it.steps.forEach(s => {
    const c = s.cat; cats[c] = cats[c] || [0, 0]; cats[c][1]++; if(s.first === true) cats[c][0]++;
    if(s.t === "chain" && s.efirst != null){ et++; rcats["cr-eq"] = rcats["cr-eq"] || [0, 0]; rcats["cr-eq"][1]++; if(s.efirst){ es++; rcats["cr-eq"][0]++; } }
    if(s.t === "chain") s.rows.forEach((r, i) => { if(!r.r) return; const k = r.draw ? "cr-draw" : rcat(r.r), ok = !!(s.rfirst && s.rfirst[i]); rcats[k] = rcats[k] || [0, 0]; rcats[k][1]++; rt++; if(ok){ rcats[k][0]++; rs++; } });
  }));
  return { score, total, counted:counted.length, cats, rcats, rs, rt, es, et };
}
function modelTag(){
  if(Q.levelKey === "spicy") return "model:none";
  if(!onRequest()) return "model:beside";
  const withM = Q.items.filter(it => it.mq && !it.after && !FREE_CATS.has(it.cat));
  return "model:" + withM.filter(it => it.modelUsed).length + "/" + withM.length;
}
function renderCert(){
  const s = scores(), L0 = lv();
  const pct = s.total ? Math.round(s.score / s.total * 100) : 0;
  $("certScore").innerHTML = `<span class="cS"><b>${s.score} / ${s.total}</b><small>answers</small></span>${s.et ? `<span class="cS es"><b>${s.es} / ${s.et}</b><small>equations</small></span>` : ""}${s.rt ? `<span class="cS rs"><b>${s.rs} / ${s.rt}</b><small>reasons</small></span>` : ""}`;
  $("certLine").innerHTML = `${CFG.short} &middot; ${L0.name} &middot; ${pct}%`;
  const rP = s.rt ? s.rs / s.rt : null, aP = s.total ? s.score / s.total : 0;
  $("certTalk").textContent = rP == null ? "" : s.et && s.es / s.et < .7 && aP < .8 ? "Next time, take more care with the equation: every length in it starts at the point where the lines meet." : aP >= .8 && rP >= .8 ? "Your answers and your reasons are both strong." : aP - rP > .15 ? "Your answers are stronger than your reasons. Next time, say which fact you are using before you calculate." : rP - aP > .15 ? "You know which fact to use. Check the working more carefully next time." : "Look at the lists below to see what to practise next.";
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
  $("lvlSub").innerHTML = `${SUB[CFG.scope]} Most questions ask for <b>an answer and the reason for it</b>, and the two are marked separately, so you get two scores.${SUBX(CFG.scope)}`;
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
window.__CAQ__ = { Q, CFG, MS, ENG, PLANS_Q, LEVELS, ORDER, buildPaper, startLevel, scores, finish, next, check, paint, markStep, markNum, readNum, RSN, RSS, A_RS, QCONF, USEIT, HINTS,
  modelNext, modelBack, limitStep, paintModel, modelTag, loadModel, Calc, startIdx, ePic, CAT_NAMES, RCAT_NAMES, pickOpt, slipsFor, gated,
  get MQ(){ return MQ; }, get E(){ return E; } };

})();
