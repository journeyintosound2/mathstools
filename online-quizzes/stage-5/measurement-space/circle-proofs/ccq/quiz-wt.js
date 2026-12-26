/* =====================================================================
   CIRCLE PROOFS — STUDENT QUIZZES (2026-12-23)
   built file: do not edit
   ---------------------------------------------------------------------
   Source: tools/circle-c-quiz/parts/*.js, the parts it shares with
   Chords and Angles in Circles (tools/circle-a-quiz/parts/c*.js) and the
   engine of Prove It in Circles: Circle Theorems, wrapped by
   tools/circle-c-quiz/build.py. Fix the engine in its tool, then re-run
   build.py.

   Two pages, one engine (window.CAQ.scope), Stage 5 Path, MA5-CIR-P-01.

   WHICH THEOREM? (wt)  The topic is never signalled: all fifteen
   theorems are mixed. One step: choose the theorem FIRST, then find the
   value; “none of these: we can’t tell” is always there, and is
   sometimes right. Several steps: a value and a reason for each, chosen
   from one list of reasons for the whole question.

   CIRCLE PROOFS (pf)  Sweet and Mild fill gaps in a proof. From Medium
   students write the proof: they choose each line and the reason for it
   from a bank that also has lines that aren’t true (Jeff, 23 Dec 2026:
   “filling gaps at Sweet and Mild, then choosing every line and reason
   from Medium; nothing is typed, so marking stays fair”). One proof with
   a flaw in every paper from Medium.

   A proof is marked with the tool’s own data: a line has the reasons
   that justify it, and the lines each reason needs first. So any order
   that makes sense is right, and so is any of the tool’s ways.

   THE ANSWER AND THE REASON ARE MARKED SEPARATELY (Jeff, 23 Dec 2026).
   The score out of ten counts the answers (the value, or the lines of
   the proof); the reasons have a score of their own.

   Only the FIRST check scores; an unfinished answer is a free nudge;
   Next on an unanswered question counts as wrong. Nothing typed and no
   proof is ever saved, only marks and counts.
   ===================================================================== */
(() => {
"use strict";
const CFG = Object.assign({ scope:"wt", tool:"circles-which-theorem-student-quiz", title:"Which Theorem?", short:"Which Theorem?", mastery:"circles-which-theorem" }, window.CAQ || {});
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
ENG.pic = (function(HOOK){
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
  const NB = s => s.replace(/\([\da-z +−]{1,12}\)/g, m => m.replace(/ /g, "\u00a0")).replace(/\)°/g, ")\u2060°").replace(/ ([=≈⊥∥≡~]) /g, "\u00a0$1\u00a0").replace(/(°|\d|<\/i>) ([+−×]) (?=\d|<i class="lv)/g, "$1\u00a0$2\u00a0").replace(/(\d) (cm|m|km)\b/g, "$1\u00a0$2");
  const SENT = t => ({ sent:NB(t) });
  const ANSL = h => ({ h, ans:true });
  const ANSS = t => ({ sent:t, ans:true });

  /* =====================================================================
     MATHS FOR THIS TOOL (DOM-free): the circle core (the same as the other circle tools'), the theorems in teaching order and
     what each one's proof rests on, the proofs themselves, and the questions.
     A proof is DATA. A line has its statement, the reasons that justify it, and for each reason the lines it needs first. So a
     class may write a proof in any order that makes sense, and the tool can say what is missing.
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
  /* where the tangents from P touch the circle centre C, radius r: the one anticlockwise from P first */
  function tanPts(P, C, r){ C = C || O0; r = r == null ? 1 : r; const v = sub2(P, C), h = hdg(v), a = acosD(r / Math.max(r, Math.hypot(v[0], v[1]))); return [add2(C, onC(h + a, r)), add2(C, onC(h - a, r))]; }
  /* the direction of the tangent at angle a, going anticlockwise round the circle */
  const tanV = a => dirV(a + 90);
  /* the other point where the line from P through A meets the circle centre O, radius r */
  function again2(P, A, r){ const d = norm(sub2(A, P)), t = -2 * dot2(A, d); return add2(A, mul2(d, t)); }
  /* two circles, radius a at O and b at distance d: how far from O their common chord is, and half its length (0 when they only touch) */
  const comM = (a, b, d) => (d * d + a * a - b * b) / (2 * d);
  const comH = (a, b, d) => Math.sqrt(Math.max(0, a * a - comM(a, b, d) ** 2));

  const FR = (n, d) => `<span class="fr"><span class="fn">${n}</span><span class="fd">${d}</span></span>`;
  /* ---------------- expressions in x and y: "90-x", "2x+2y" ----------------
     With numbers for x and y they are written as sizes (62°); without, as letters (90° − x). */
  const exT = e => e.match(/[+-]?[^+-]+/g).map(t => { const m = t.match(/^([+-]?)(\d*)([xyw]?)$/); return { s:m[1] === "-" ? -1 : 1, n:m[2] === "" ? 1 : +m[2], v:m[3] }; });
  const exV = (e, v) => exT(e).reduce((s, t) => s + t.s * t.n * (t.v ? v[t.v] : 1), 0);
  const exS = (e, v) => v && exT(e).every(t => !t.v || v[t.v] != null) ? vs(exV(e, v)) + "°" : exT(e).map((t, i) => (i ? (t.s < 0 ? " − " : " + ") : t.s < 0 ? "−" : "") + (t.v ? (t.n === 1 ? "" : t.n) + t.v : t.n + "°")).join("");
  /* a statement as it is written: {…} is an expression; [n] is a length in cm, only written when there are numbers */
  const PLN = (s, v) => s.replace(/\{([^}]*)\}/g, (m, e) => exS(e, v)).replace(/ \* /g, " × ");
  /* …and as maths on the page: ∠ABC, △ABC, AB, x, fractions PA/PC, and words between them */
  function MH(s, v){
    let t = PLN(s, v); const out = [], keep = h => { out.push(h); return "\u0001" + (out.length - 1) + "\u0002"; };
    t = t.replace(/\b([A-Z]{2})\/([A-Z]{2})\b/g, (m, a, b) => keep(FR(PT(a), PT(b))));
    t = t.replace(/∠([A-Z]{1,3})/g, (m, a) => keep(ANG(a))).replace(/△([A-Z]{3})/g, (m, a) => keep(TRI(a)));
    t = t.replace(/\b([A-Z]{1,5})²/g, (m, a) => keep(SQ(PT(a)))).replace(/\b[A-Z]{1,5}\b/g, m => keep(PT(m)));
    t = t.replace(/[A-Za-z,;:’'][A-Za-z ,;:’'-]*[A-Za-z,;:’']/g, m => /^[xyw]$/.test(m) ? m : keep(`<span class="wd">${m}</span>`));
    t = t.replace(/(^|[^A-Za-z\u0001-\u0002])([xyw])(?![A-Za-z])/g, (m, a, b) => a + keep(LV(b))).replace(/(^|\d)([xyw])(?![A-Za-z])/g, (m, a, b) => a + keep(LV(b)));
    t = t.replace(/(\u0001)?(\d+(?:\.\d+)?)(\u0002)?/g, (m, a, b, c) => a && c ? m : keep(NUM(b)));
    while(/\u0001\d+\u0002/.test(t)) t = t.replace(/\u0001(\d+)\u0002/g, (m, i) => out[+i]);
    return t;
  }

  /* ---------------- the theorems, in teaching order ----------------
     A proof may use only the theorems before it. use = the theorems its first proof here rests on, alt = what the other proof
     rests on (if there is one), b = its name on a brick of the wall. */
  const TH = [
    { k:"perp", t:"Perpendicular from the centre", full:"The perpendicular from the centre to a chord bisects the chord.", use:[] },
    { k:"mid", t:"Centre to the midpoint", full:"The line from the centre to the midpoint of a chord is perpendicular to the chord.", use:[] },
    { k:"equal", t:"Equal chords", full:"Equal chords subtend equal angles at the centre.", use:[] },
    { k:"cen", t:"Angle at the centre", full:"The angle at the centre is twice the angle at the circumference standing on the same arc.", use:[] },
    { k:"semi", t:"Angle in a semicircle", full:"An angle in a semicircle is a right angle.", use:["cen"], alt:[] },
    { k:"same", t:"Angles on the same arc", full:"Angles at the circumference standing on the same arc are equal.", use:["cen"] },
    { k:"cyc", t:"Cyclic quadrilateral", full:"Opposite angles of a cyclic quadrilateral add to 180°.", use:["cen"], alt:["same"] },
    { k:"ext", t:"Exterior angle", full:"An exterior angle of a cyclic quadrilateral is equal to the interior angle at the opposite corner.", use:["cyc"] },
    { k:"tanEq", t:"Two tangents", full:"The two tangents to a circle from an external point are equal.", use:[] },
    { k:"altS", t:"Alternate segment", full:"The angle between a tangent and a chord at the point of contact is equal to the angle in the alternate segment.", use:["same", "semi"], alt:["cen"] },
    { k:"comC", t:"Circles that cross", full:"When two circles cross, the line of centres bisects the common chord at right angles.", use:[] },
    { k:"tou", t:"Circles that touch", full:"When two circles touch, their centres and the point of contact are in a straight line.", use:[] },
    { k:"chP", t:"Chords that cross", full:"When two chords cross, the products of their parts are equal.", use:["same"] },
    { k:"secP", t:"Two secants", full:"For two secants from an external point, the outside part times the whole length is the same.", use:["same"] },
    { k:"tanP", t:"Tangent and secant", full:"The square of the tangent is equal to the outside part of the secant times its whole length.", use:["altS"] }
  ];
  TH.forEach((t, i) => { t.n = i + 1; });
  const THK = {}; TH.forEach(t => { THK[t.k] = t; });
  /* does the proof of a rest on b, directly or through others? The chain from a down to b, or null */
  function restsOn(a, b){ if(a === b) return [a]; for(const u of THK[a].use){ const c = restsOn(u, b); if(c) return [a].concat(c); } return null; }

  /* ---------------- the reasons, in NSW wording ----------------
     t = on the choice chips, w(p) = written beside a line, full = the fact, nd = what it needs (said when it is chosen wrongly). */
  const RS = {
    given:{ t:"given", w:p => p.g || "given", full:"We are told this in the question.", nd:"Nobody told us this. Look at what is given." },
    rad:{ t:"equal radii", w:() => "equal radii", full:"Radii of the same circle are equal.", nd:"That is for two radii of the same circle." },
    com:{ t:"common side", w:() => "common side", full:"It is a side of both triangles.", nd:"That is for one side that belongs to both triangles, so it equals itself." },
    comA:{ t:"common angle", w:() => "common angle", full:"It is an angle of both triangles.", nd:"That is for one angle that belongs to both triangles." },
    vo:{ t:"vertically opposite angles", w:() => "vertically opposite angles", full:"When two straight lines cross, the vertically opposite angles are equal.", nd:"That needs two straight lines that cross, with the angles on opposite sides." },
    iso:{ t:"base angles of an isosceles triangle", w:p => `base angles of isosceles △${p.tri}`, full:"The base angles of an isosceles triangle are equal.", nd:"That needs a triangle with two equal sides, and the angles opposite them." },
    isoC:{ t:"sides opposite equal angles", w:p => `sides opposite equal angles of △${p.tri}`, full:"In a triangle, the sides opposite equal angles are equal.", nd:"That needs two equal angles in one triangle." },
    tri:{ t:"angle sum of a triangle", w:p => `angle sum of △${p.tri}`, full:"The angles of a triangle add to 180°.", nd:"That is about the three angles of one triangle." },
    triE:{ t:"exterior angle of a triangle", w:p => `exterior angle of △${p.tri}`, full:"An exterior angle of a triangle equals the sum of the two opposite interior angles.", nd:"That needs one side of a triangle to be extended." },
    line:{ t:"angles on a straight line", w:p => p.g || "angles on a straight line", full:"Angles on a straight line add to 180°.", nd:"That is for angles side by side on one straight line." },
    lineC:{ t:"the two angles make 180°", w:() => "the two angles make 180°", full:"If two angles side by side add to 180°, their outside arms are in a straight line.", nd:"That needs two angles, side by side, that add to 180°." },
    point:{ t:"angles at a point", w:() => "angles at a point", full:"Angles at a point add to 360°.", nd:"That is for all the angles round one point." },
    alt:{ t:"alternate angles, parallel lines", w:p => `alternate angles, ${p.par}`, full:"Alternate angles are equal when the lines are parallel.", nd:"That needs two parallel lines and a line across them." },
    altC:{ t:"alternate angles are equal", w:() => "alternate angles are equal", full:"If alternate angles are equal, the lines are parallel.", nd:"That needs a pair of equal alternate angles." },
    coC:{ t:"co-interior angles add to 180°", w:() => "co-interior angles add to 180°", full:"If co-interior angles add to 180°, the lines are parallel.", nd:"That needs a pair of co-interior angles that add to 180°." },
    SSS:{ t:"SSS", w:() => "SSS", full:"Three pairs of equal sides.", nd:"SSS needs three pairs of equal sides." },
    SAS:{ t:"SAS", w:() => "SAS", full:"Two pairs of sides, and the angles between them.", nd:"SAS needs two pairs of sides and the angles between them." },
    AAS:{ t:"AAS", w:() => "AAS", full:"Two pairs of equal angles, and a pair of matching sides.", nd:"AAS needs two pairs of equal angles and a pair of matching sides." },
    RHS:{ t:"RHS", w:() => "RHS", full:"A right angle, equal hypotenuses, and another pair of equal sides.", nd:"RHS needs right angles, equal hypotenuses and another pair of equal sides." },
    AAA:{ t:"AAA", w:() => "AAA", full:"Two pairs of angles are equal, so the third pair is too. The triangles are similar.", nd:"AAA needs equal angles. It shows that triangles are similar, not congruent." },
    mS:{ t:"matching sides of congruent triangles", w:() => "matching sides of congruent triangles", full:"Congruent triangles have equal matching sides.", nd:"That needs two congruent triangles first." },
    mA:{ t:"matching angles of congruent triangles", w:() => "matching angles of congruent triangles", full:"Congruent triangles have equal matching angles.", nd:"That needs two congruent triangles first." },
    mP:{ t:"matching parts of congruent triangles", w:() => "matching parts of congruent triangles", full:"Congruent triangles have equal matching sides and angles.", nd:"That needs two congruent triangles first." },
    mR:{ t:"matching sides of similar triangles", w:() => "matching sides of similar triangles", full:"Matching sides of similar triangles are in the same ratio.", nd:"That needs two similar triangles first." },
    mAs:{ t:"matching angles of similar triangles", w:() => "matching angles of similar triangles", full:"Similar triangles have equal matching angles.", nd:"That needs two similar triangles first." },
    look:{ t:"it looks true in the figure", w:() => "it looks equal in the figure", full:"A figure can’t prove anything.", nd:"A figure shows one case. A proof needs a reason." },
    way:{ t:"in the same way", w:p => `in the same way, in △${p.tri}`, full:"The same steps work in the other triangle.", nd:"That is for repeating steps you have already done." },
    tanR:{ t:"tangent ⊥ radius", w:() => "tangent ⊥ radius", full:"A tangent is perpendicular to the radius at the point of contact.", nd:"That needs a tangent, and the radius to its point of contact." },
    perp:{ t:"perpendicular from the centre to a chord", w:() => "the perpendicular from the centre bisects the chord", nd:"That needs the perpendicular from the centre to a chord." },
    mid:{ t:"line from the centre to the midpoint", w:() => "the line from the centre to the midpoint of a chord is perpendicular to it", nd:"That needs the midpoint of a chord." },
    equal:{ t:"equal chords, equal angles at the centre", w:() => "equal chords subtend equal angles at the centre", nd:"That needs two equal chords." },
    cen:{ t:"angle at the centre is twice the angle at the circumference", w:() => "angle at the centre is twice the angle at the circumference", nd:"That needs an angle at the centre and one at the circumference, on the same arc." },
    semi:{ t:"angle in a semicircle", w:() => "angle in a semicircle", nd:"That needs a diameter, and we must know that it is one." },
    same:{ t:"angles standing on the same arc", w:p => `angles standing on the same arc${p.arc ? " " + p.arc : ""}`, nd:"That needs two angles at the circumference, standing on the same arc." },
    cyc:{ t:"opposite angles of a cyclic quadrilateral", w:p => `opposite angles of cyclic quadrilateral${p.q ? " " + p.q : ""}`, nd:"That needs a quadrilateral with all four corners on the circle." },
    ext:{ t:"exterior angle of a cyclic quadrilateral", w:p => `exterior angle of cyclic quadrilateral${p.q ? " " + p.q : ""}`, nd:"That needs a side of a cyclic quadrilateral to be extended." },
    tanEq:{ t:"tangents from an external point", w:() => "tangents from an external point are equal", nd:"That is for the two tangents from one point." },
    altS:{ t:"angle in the alternate segment", w:() => "angle in the alternate segment", nd:"That needs a tangent, and a chord from its point of contact." },
    comC:{ t:"line of centres and common chord", w:() => "the line of centres bisects the common chord at right angles", nd:"That needs two circles that cross." },
    tou:{ t:"circles that touch", w:() => "circles touch, so the centres and the point of contact are in line", nd:"That needs two circles that touch." },
    chP:{ t:"intersecting chords", w:() => "intersecting chords", nd:"That needs two chords that cross inside the circle." },
    secP:{ t:"secants from an external point", w:() => "secants from an external point", nd:"That needs two secants from one point outside." },
    tanP:{ t:"tangent and secant from an external point", w:() => "tangent and secant from an external point", nd:"That needs a tangent and a secant from the same point." }
  };
  TH.forEach(t => { RS[t.k].full = t.full; });
  const reasonText = (r, p) => RS[r].w(p || {});
  /* the wrong reasons to offer beside each */
  const CONF = { given:["same", "mS", "rad"], rad:["given", "mS", "com"], com:["given", "rad", "mS"], comA:["vo", "same", "given"], vo:["same", "comA", "alt"], iso:["same", "alt", "mA"], isoC:["iso", "mS", "rad"], tri:["line", "iso", "cyc"], triE:["ext", "tri", "cen"], line:["cyc", "tri", "point"],
    lineC:["line", "point", "semi"], point:["line", "cyc", "tri"], alt:["same", "altS", "iso"], altC:["altS", "coC", "same"], coC:["altC", "line", "cyc"], SSS:["RHS", "SAS", "AAS"], SAS:["SSS", "RHS", "AAS"], AAS:["RHS", "SSS", "AAA"], RHS:["SSS", "SAS", "AAA"], AAA:["AAS", "SAS", "RHS"], mS:["rad", "given", "mR"], mA:["iso", "same", "given"], mP:["given", "rad", "mR"], mR:["mS", "rad", "given"], mAs:["mA", "same", "iso"],
    way:["given", "same", "mA"], look:["given", "rad", "tanEq"], tanR:["semi", "given", "line"], perp:["mid", "comC", "mS"], mid:["perp", "comC", "tanR"], equal:["same", "cen", "mA"], cen:["same", "triE", "iso"], semi:["tanR", "cyc", "given"], same:["cen", "vo", "iso"], cyc:["line", "tri", "same"], ext:["cyc", "triE", "same"], tanEq:["rad", "mS", "iso"], altS:["same", "alt", "tanR"], comC:["perp", "tou", "mS"], tou:["comC", "line", "tanR"],
    chP:["secP", "mR", "tanP"], secP:["chP", "tanP", "mR"], tanP:["secP", "chP", "tanEq"] };

  /* ---------------- figures ----------------
     A figure has a state (st: angles on the circle in degrees, and other numbers), and pts(st) puts its points in place. The
     whole figure may be turned (rot) and flipped. mv = the points a hand can drag: drag(st, name, m) changes the state;
     ok(st) = the picture the proof is about (order of the points, room between them). */
  const SG = s => s.trim().split(/\s+/).filter(Boolean).map(t => { const [n, c, e0, e1] = t.split(":"); return [n[0], n[1], { c:c || "ch", e0:+e0 || 0, e1:+e1 || 0 }]; });
  const cr3 = (a, b, c, d) => { const r = sub2(b, a), s = sub2(d, c), t = cross2(sub2(c, a), s) / cross2(r, s); return add2(a, mul2(r, t)); };
  const foot = (p, a, b) => { const d = sub2(b, a), t = dot2(sub2(p, a), d) / dot2(d, d); return add2(a, mul2(d, t)); };
  const angB = (V, A, B) => { const p = sub2(A, V), q = sub2(B, V); return acosD(clamp(dot2(p, q) / (Math.hypot(p[0], p[1]) * Math.hypot(q[0], q[1]) || 1), -1, 1)); };
  const btw = (x, lo, hi) => x >= lo - 1e-9 && x <= hi + 1e-9;
  const onR = st => { const P = { O:O0 }; Object.keys(st).forEach(k => { if(/^[A-Z]$/.test(k) && typeof st[k] === "number") P[k] = onC(st[k]); }); return P; };
  /* drag a point round the circle: the shorter way from where it is */
  const dragC = (st, n, m) => { st[n] += angN(hdg(m) - st[n]); };
  const gapsOK = (st, order, g) => { for(let i = 0; i < order.length; i++){ const a = st[order[i]], b = st[order[(i + 1) % order.length]]; const d = i + 1 < order.length ? b - a : b + 360 - a; if(d < (Array.isArray(g) ? g[i] : g) - 1e-9) return false; } return true; };
  /* two circles: O at the origin with radius 1, P at (d, 0) with radius r2, crossing at A (above) and B */
  const two = st => { const m = comM(1, st.r2, st.d), h = comH(1, st.r2, st.d); return { O:O0, P:[st.d, 0], A:[m, h], B:[m, -h] }; };
  const crossOK = st => st.d < 1 + st.r2 - .12 && st.d > Math.abs(1 - st.r2) + .2 && comM(1, st.r2, st.d) > .12 && st.d - comM(1, st.r2, st.d) > .12 && comH(1, st.r2, st.d) > .42;
  const dragP2 = (st, n, m) => { st.d = m[0]; };
  /* where the line from p in direction h meets the circle centre c, radius r, other than at p itself */
  const meet = (p, h, c, r) => { const d = dirV(h), w = sub2(p, c), t = -2 * dot2(w, d); return add2(p, mul2(d, t)); };
  const FIG = {
    perp:{ st:() => ({ A:206, B:334 }), pts:s => { const P = onR(s); P.M = mid(P.A, P.B); return P; }, lab:"OABM", segs:"AB:ch OM:dst", base:"r:OMB", mv:"AB", drag:dragC, ok:s => btw(s.B - s.A, 78, 156) },
    mid:{ st:() => ({ A:206, B:334 }), pts:s => { const P = onR(s); P.M = mid(P.A, P.B); return P; }, lab:"OABM", segs:"AB:ch OM:dst", base:"t1:AM,MB", mv:"AB", drag:dragC, ok:s => btw(s.B - s.A, 78, 156) },
    equal:{ st:() => ({ a:148, w:78, c:306 }), pts:s => ({ O:O0, A:onC(s.a), B:onC(s.a + s.w), C:onC(s.c), D:onC(s.c + s.w) }), lab:"OABCD", segs:"AB:ch CD:ch", base:"t1:AB,CD", mv:"ABC", ok:s => btw(s.w, 40, 118) && s.c - s.a - s.w >= 18 && s.a + 360 - s.c - s.w >= 18,
      drag:(s, n, m) => { const h = hdg(m); if(n === "A") s.a += angN(h - s.a); else if(n === "B") s.w += angN(h - s.a - s.w); else s.c += angN(h - s.c); } },
    cen:{ st:() => ({ A:206, B:322, C:448 }), pts:s => { const P = onR(s); P.D = onC(s.C + 180); return P; }, lab:"OABC", segs:"CA:ch CB:ch OA:rad OB:rad", base:"", mv:"ABC", drag:dragC, ok:s => { const d = s.C - 180; return btw(s.B - s.A, 60, 160) && d - s.A >= 22 && s.B - d >= 22; }, stop:[s => s.C - 180 - s.A < 22 || s.B - s.C + 180 < 22, "Go further, and O is outside the angle. Then the proof takes one angle from the other."] },
    cenO:{ st:() => ({ A:222, B:300, C:512 }), pts:s => { const P = onR(s); P.D = onC(s.C + 180); return P; }, lab:"OABC", segs:"CA:ch CB:ch OA:rad OB:rad", base:"", mv:"ABC", drag:dragC, ok:s => { const d = s.C - 180; return btw(s.B - s.A, 50, 130) && d - s.B >= 22 && s.C - s.B >= 60 && s.A + 360 - s.C >= 34; }, stop:[s => s.C - 180 - s.B < 22, "Go further, and O is inside the angle. Then the proof adds the two angles."] },
    semi:{ st:() => ({ A:180, C:62 }), pts:s => ({ O:O0, A:onC(s.A), B:onC(s.A + 180), C:onC(s.C) }), lab:"OABC", segs:"AB:dst AC:ch CB:ch", base:"", mv:"AC", drag:dragC, ok:s => btw(md(s.C - s.A - 180), 24, 156) },
    same:{ st:() => ({ A:214, B:326, C:416, D:486 }), pts:onR, lab:"OABCD", segs:"CA:ch CB:ch DA:ch DB:ch", base:"", mv:"ABCD", drag:dragC, ok:s => gapsOK(s, "ABCD", [60, 26, 30, 26]) && s.B - s.A <= 164 },
    cyc:{ st:() => ({ A:98, B:192, C:252, D:338 }), pts:onR, lab:"OABCD", segs:"AB:ch BC:ch CD:ch DA:ch", base:"", mv:"ABCD", drag:dragC, ok:s => gapsOK(s, "ABCD", 34) && btw(s.D - s.B, 80, 166) },
    ext:{ st:() => ({ A:76, B:166, C:226, D:326 }), pts:s => { const P = onR(s); P.E = add2(P.D, mul2(norm(sub2(P.D, P.C)), .52)); return P; }, lab:"ABCDE", noO:true, segs:"AB:ch BC:ch CD:ch DA:ch DE:ink", base:"", mv:"ABCD", drag:dragC, ring:1.44, ok:s => gapsOK(s, "ABCD", 36) },
    tanEq:{ st:() => ({ p:[1.96, 0] }), pts:s => { const [A, B] = tanPts(s.p); return { O:O0, A, B, P:s.p }; }, lab:"OABP", segs:"PA:tan:0:.26 PB:tan:0:.26", base:"", mv:"P", drag:(s, n, m) => { s.p = m; }, ok:s => btw(Math.hypot(s.p[0], s.p[1]), 1.32, 2.5) && Math.abs(s.p[1]) < 1.15 },
    altS:{ st:() => ({ A:270, B:368, C:510 }), pts:s => { const P = onR(s), v = tanV(s.A); P.D = onC(s.A + 180); P.T = add2(P.A, mul2(v, 1.22)); P.S = sub2(P.A, mul2(v, 1.22)); return P; }, lab:"OABCST", segs:"ST:tan:.12:.12 AB:ch BC:ch CA:ch", base:"", mv:"ABC",
      drag:(s, n, m) => { const h = hdg(m); if(n === "A"){ const g = angN(h - s.A); s.A += g; s.B += g; s.C += g; } else s[n] += angN(h - s[n]); }, ok:s => btw(s.B - s.A, 66, 154) && btw(s.C - s.A, 206, 320), stop:[s => s.B - s.A > 154, "Go further, and ∠TAB isn’t acute any more. The theorem is still true, but the proof needs a small change."] },
    comC:{ st:() => ({ r2:1.24, d:1.72 }), pts:s => { const P = two(s); P.M = [P.A[0], 0]; return P; }, circs:s => [["O", 1], ["P", s.r2]], lab:"OPABM", segs:"OP:ink AB:ch", base:"", mv:"P", drag:dragP2, ok:crossOK },
    tou:{ st:() => ({ r2:.7 }), pts:s => ({ O:O0, T:[1, 0], P:[1 + s.r2, 0], S:[1, 1.1], U:[1, -1.02] }), circs:s => [["O", 1], ["P", s.r2]], lab:"OPT", segs:"", base:"", mv:"P", drag:(s, n, m) => { s.r2 = m[0] - 1; }, ok:s => btw(s.r2, .34, 1.02) },
    chP:{ st:() => ({ A:152, C:226, B:334, D:424 }), pts:s => { const P = onR(s); P.P = cr3(P.A, P.B, P.C, P.D); delete P.O; return P; }, lab:"ABCDP", noO:true, segs:"AB:ch CD:ch", base:"", mv:"ABCD", drag:dragC, ok:s => gapsOK(s, "ACBD", 40) },
    secP:{ st:() => ({ d:2.05, h:19, k:-13 }), pts:s => { const P = [-s.d, 0], on = h => { const b = s.d * cosD(h), q = Math.sqrt(Math.max(0, b * b - s.d * s.d + 1)); return [add2(P, mul2(dirV(h), b - q)), add2(P, mul2(dirV(h), b + q))]; }, [A, B] = on(s.h), [C, D] = on(s.k); return { P, A, B, C, D }; }, lab:"ABCDP", noO:true, segs:"PB:ink:0:.16 PD:ink:0:.16", base:"", mv:"BD",
      drag:(s, n, m) => { const h = hdg(add2(m, [s.d, 0])); if(n === "B") s.h = h; else s.k = h; }, ok:s => btw(s.h, 7, 24) && btw(s.k, -24, -7) },
    tanP:{ st:() => ({ d:2.05, h:12 }), pts:s => { const P = [-s.d, 0], b = s.d * cosD(s.h), q = Math.sqrt(Math.max(0, b * b - s.d * s.d + 1)), T = tanPts(P)[1][1] < 0 ? tanPts(P)[1] : tanPts(P)[0]; return { P, T, A:add2(P, mul2(dirV(s.h), b - q)), B:add2(P, mul2(dirV(s.h), b + q)) }; }, lab:"ABPT", noO:true, segs:"PB:ink:0:.16 PT:tan:0:.24", base:"", mv:"B",
      drag:(s, n, m) => { s.h = hdg(add2(m, [s.d, 0])); }, ok:s => btw(s.h, -6, 23) },
    /* the problems of tab 4 */
    tanPar:{ st:() => ({ A:90, w:128 }), pts:s => { const v = tanV(s.A), A = onC(s.A); return { O:O0, A, B:onC(s.A + s.w), C:onC(s.A - s.w), S:add2(A, mul2(v, 1.18)), T:sub2(A, mul2(v, 1.18)) }; }, lab:"ABCST", noO:true, segs:"ST:tan:.12:.12 AB:ch AC:ch BC:ch", base:"t1:AB,AC", mv:"AB", ok:s => btw(s.w, 104, 152), drag:(s, n, m) => { if(n === "A") s.A += angN(hdg(m) - s.A); else s.w += angN(hdg(m) - s.A - s.w); } },
    parCh:{ st:() => ({ u:50, l:60 }), pts:s => { const P = { A:onC(90 + s.u), B:onC(90 - s.u), C:onC(270 + s.l), D:onC(270 - s.l) }; P.P = cr3(P.A, P.C, P.B, P.D); return P; }, lab:"ABCDP", noO:true, segs:"AB:ch DC:ch AC:ink BD:ink", base:"p:AB,DC", mv:"AC", ok:s => btw(s.u, 30, 74) && btw(s.l, 34, 76) && 180 - s.u - s.l >= 48, drag:(s, n, m) => { const h = hdg(m); if(n === "A") s.u = angN(h - 90); else s.l = angN(h - 270); } },
    bisCh:{ st:() => ({ A:90, w:80, C:244 }), pts:s => ({ A:onC(s.A), B:onC(s.A + s.w), C:onC(s.C), D:onC(s.A - s.w) }), lab:"ABCD", noO:true, segs:"AB:ch BC:ch CD:ch DA:ch BD:ink AC:ink", base:"t1:AB,AD", mv:"ABC", ok:s => btw(s.w, 58, 112) && s.C - s.A - s.w >= 34 && s.A - s.w + 360 - s.C >= 34, drag:(s, n, m) => { const h = hdg(m); if(n === "A") s.A += angN(h - s.A); else if(n === "B") s.w += angN(h - s.A - s.w); else s.C += angN(h - s.C); } },
    tan2:{ st:() => ({ x:28 }), pts:s => ({ O:O0, A:onC(90 - s.x), B:onC(s.x - 90), P:[1 / sinD(s.x), 0] }), lab:"OABP", segs:"PA:tan:0:.24 PB:tan:0:.24 OA:rad AB:ch", base:"", mv:"P", ok:s => btw(s.x, 24, 46), drag:(s, n, m) => { s.x = Math.asin(clamp(1 / Math.max(1.01, m[0]), 0, 1)) / D2R; } },
    bisTan:{ st:() => ({ C:56 }), pts:s => { const A = onC(180), C = onC(s.C); return { O:O0, A, B:onC(0), C, D:add2(A, mul2(C, 1 - dot2(A, C))) }; }, lab:"OABCD", segs:"AB:dst AC:ch AD:ink DC:tan:.2:.62", base:"r:ADC", mv:"C", drag:dragC, ok:s => btw(s.C, 36, 104) },
    coll:{ st:() => ({ r2:.86, d:1.22 }), pts:s => { const P = two(s); P.C = sub2(mul2(P.O, 2), P.A); P.D = sub2(mul2(P.P, 2), P.A); return P; }, circs:s => [["O", 1], ["P", s.r2]], lab:"OPABCD", segs:"AC:dst AD:dst CB:ch BD:ch", base:"", mv:"P", drag:dragP2, ok:s => crossOK(s) && s.d >= .9 },
    par2:{ st:() => ({ r2:.84, d:1.26, h:10, k:-7 }), pts:s => { const P = two(s), O = P.O, C = meet(P.A, s.h, O, 1), D = meet(P.A, s.h, P.P, s.r2), E = meet(P.B, s.k, O, 1), F = meet(P.B, s.k, P.P, s.r2); return Object.assign(P, { C, D, E, F }); }, circs:s => [["O", 1], ["P", s.r2]], lab:"ABCDEF", noO:true, segs:"CD:ink EF:ink CE:ch DF:ch", base:"", mv:"CE",
      ok:s => crossOK(s) && btw(s.h, -4, 22) && btw(s.k, -20, 6), drag:(s, n, m) => { const P = two(s), V = n === "C" ? P.A : P.B, h = angN(hdg(sub2(V, m))); if(n === "C") s.h = h; else s.k = h; } },
    quad4:{ st:() => ({ t:[4, 6, 3, 5], h:250 }), pts:s => { const [a, b, c, d] = s.t, r = Math.sqrt((a * b * c + a * b * d + a * c * d + b * c * d) / (a + b + c + d)), g = t => 2 * Math.atan(t / r) / D2R, hp = s.h, hq = hp + g(b), hr = hq + g(c), hs = hr + g(d), V = (h, t) => onC(h + g(t) / 2, Math.hypot(1, t / r)); return { O:O0, P:onC(hp), Q:onC(hq), R:onC(hr), S:onC(hs), A:V(hs, a), B:V(hp, b), C:V(hq, c), D:V(hr, d) }; }, lab:"ABCDPQRS", noO:true, segs:"AB:tan BC:tan CD:tan DA:tan", base:"", mv:"", ok:() => true, drag:() => {} },
    comTan:{ st:() => ({ r2:1.18, d:1.5, a:4, b:9 }), pts:s => { const P0 = two(s), h = P0.A[1], un = 2 * h / (s.b - s.a), Q = [P0.A[0], h + s.a * un], t1 = tanPts(Q, O0, 1), t2 = tanPts(Q, P0.P, s.r2), S = t1[0][0] < t1[1][0] ? t1[0] : t1[1], T = t2[0][0] > t2[1][0] ? t2[0] : t2[1]; return { O:O0, W:P0.P, A:P0.A, B:P0.B, P:Q, S, T }; }, circs:s => [["O", 1], ["W", s.r2]], lab:"ABPST", noO:true, segs:"PB:ink:0:.16 PS:tan:0:.24 PT:tan:0:.24", base:"", mv:"", ok:() => true, drag:() => {} },
    ptpc:{ st:() => ({ T:120, A:190, B:310 }), pts:s => { const P = onR(s); delete P.O; P.P = cr3(P.A, P.B, P.T, add2(P.T, tanV(s.T))); const a = dist(P.T, P.A), b = dist(P.T, P.B); P.C = lerp2(P.A, P.B, a / (a + b)); return P; }, lab:"TABPC", noO:true, segs:"PT:tan:0:.24 PB:ink:0:.16 TA:ch TB:ch TC:dst", base:"", mv:"B", ok:s => btw(s.B, 282, 326), drag:dragC },
    cenQ:{ st:() => ({ A:206, B:264, C:334, D:92 }), pts:onR, lab:"OABC", segs:"OA:rad OC:rad AB:ch BC:ch", base:"", mv:"AB", drag:dragC, ok:s => s.B - s.A >= 30 && s.C - s.B >= 30 && btw(s.C - s.A, 100, 156) }
  };
  Object.keys(FIG).forEach(k => { FIG[k].k = k; FIG[k].segs = SG(FIG[k].segs); if(!FIG[k].circs) FIG[k].circs = () => [["O", 1]]; });
  /* the points of a figure in its state, turned and flipped */
  const turnP = (p, z) => { const q = z.flip ? [-p[0], p[1]] : p; return z.rot ? rotP(q, z.rot) : q; };
  const unturn = (p, z) => { const q = z.rot ? rotP(p, -z.rot) : p; return z.flip ? [-q[0], q[1]] : q; };
  function figPts(F, z, more){ const P = F.pts(z.st), out = {}; if(!P.O) P.O = O0; if(more) Object.assign(P, more(P)); Object.keys(P).forEach(n => { out[n] = turnP(P[n], z); }); return out; }

  /* ---------------- the proofs ----------------
     Ln(id, statement, reasons, marks, more). reasons = [[key, "ids it needs", details], …]; no reason (algebra) = [["", "ids"]].
     marks, drawn on the figure from that line on:  a:OAC=x an angle's size · r:OMA a right angle · t1:OA,OB ticks ·
     and only while it is the newest line:  f:OMA,OMB two triangles · c:AB-C the arc AB that C isn't on · s:OM an interval.
     X(statement, why) = a card in the bank that isn't true; X(statement, why, 1) = true, but it doesn't help. */
  const Ln = (id, s, by, mk, o) => Object.assign({ id, s, by:by.map(b => ({ r:b[0], need:(b[1] || "").split(" ").filter(Boolean), p:b[2] || {} })), mk:mk || "" }, o || {});
  const X = (s, why, idle) => ({ s, why, idle:!!idle });
  const PRO = {
    perp:{ th:"perp", fig:"perp", given:"O is the centre of the circle, and OM is perpendicular to the chord AB.", prove:"AM = MB", way:[{ draw:"OA:rad OB:rad", say:"Join OA and OB.", L:[
      Ln("a", "∠OMA = ∠OMB = 90°", [["given", "", { g:"OM ⊥ AB" }]], "r:OMA r:OMB"), Ln("b", "OA = OB", [["rad"]], "t1:OA,OB s:OA s:OB"), Ln("c", "OM = OM", [["com"]], "s:OM"),
      Ln("i", "∠OAM = ∠OBM", [["iso", "b", { tri:"OAB" }]], "a:OAM= a:OBM=", { opt:true }),
      Ln("d", "△OMA ≡ △OMB", [["RHS", "a b c"], ["AAS", "a i b"]], "f:OMA,OMB"), Ln("e", "AM = MB", [["mS", "d"]], "t2:AM,MB s:AM s:MB")],
      X:[X("OM = MA", "OM and MA are different lengths here. Change the chord and only one of them grows."), X("∠OAM = ∠AOM", "These two add to 90°. They are equal only when each is 45°.")] }], meas:[["AM", "AM"], ["MB", "MB"]], note:"AM = MB" },
    mid:{ th:"mid", fig:"mid", given:"O is the centre of the circle, and M is the midpoint of the chord AB.", prove:"OM ⊥ AB", way:[{ draw:"OA:rad OB:rad", say:"Join OA and OB.", L:[
      Ln("a", "OA = OB", [["rad"]], "t2:OA,OB s:OA s:OB"), Ln("b", "AM = MB", [["given", "", { g:"M is the midpoint" }]], "s:AM s:MB"), Ln("c", "OM = OM", [["com"]], "s:OM"),
      Ln("i", "∠OAM = ∠OBM", [["iso", "a", { tri:"OAB" }]], "a:OAM= a:OBM=", { opt:true }),
      Ln("d", "△OMA ≡ △OMB", [["SSS", "a b c"], ["SAS", "a b i"]], "f:OMA,OMB"), Ln("e", "∠OMA = ∠OMB", [["mA", "d"]], "a:OMA= a:OMB="), Ln("f", "∠OMA + ∠OMB = 180°", [["line"]], "s:AB"), Ln("g", "∠OMA = 90°, so OM ⊥ AB", [["", "e f"]], "r:OMA r:OMB -a:OMA -a:OMB")],
      X:[X("OM = MB", "OM and MB are different lengths here. Change the chord and only one of them grows."), X("∠OMA = ∠OAM", "∠OAM is much smaller. These two are in the same triangle, not matching angles.")] }], meas:[["∠OMA", "OMA"], ["∠OMB", "OMB"]], note:"OM ⊥ AB" },
    equal:{ th:"equal", fig:"equal", given:"O is the centre of the circle, and the chords AB and CD are equal.", prove:"∠AOB = ∠COD", way:[{ draw:"OA:rad OB:rad OC:rad OD:rad", say:"Join OA, OB, OC and OD.", L:[
      Ln("a", "AB = CD", [["given"]], "s:AB s:CD"), Ln("b", "OA = OC", [["rad"]], "t2:OA,OC s:OA s:OC"), Ln("c", "OB = OD", [["rad"]], "t2:OB,OD s:OB s:OD"),
      Ln("d", "△OAB ≡ △OCD", [["SSS", "a b c"]], "f:OAB,OCD"), Ln("e", "∠AOB = ∠COD", [["mA", "d"]], "a:AOB= a:COD=")],
      X:[X("OA = AB", "OA is a radius and AB is a chord. They needn’t be equal."), X("∠AOB = ∠OAB", "That would make △OAB equilateral. Nobody said so.")] }], meas:[["∠AOB", "AOB"], ["∠COD", "COD"]], note:"∠AOB = ∠COD" },
    cen:{ th:"cen", fig:"cen", given:"O is the centre of the circle. ∠AOB and ∠ACB stand on the same arc AB.", prove:"∠AOB = 2 × ∠ACB", let:{ x:"OCA", y:"OCB" }, way:[{ name:"O inside ∠ACB", draw:"CD:dst", lab:"D", say:"Join CO and go on to D. Let ∠OCA = x and ∠OCB = y.", dmk:"a:OCA=x a:OCB=y", L:[
      Ln("a", "OA = OC", [["rad"]], "t1:OA,OC s:OA s:OC"), Ln("b", "∠OAC = {x}", [["iso", "a", { tri:"OAC" }]], "a:OAC=x"), Ln("c", "∠AOD = {2x}", [["triE", "b", { tri:"OAC" }]], "a:AOD=2x"), Ln("d", "∠BOD = {2y}", [["way", "c", { tri:"OBC" }], ["triE", "c", { tri:"OBC" }]], "t1:OB a:OBC=y a:BOD=2y"),
      Ln("e", "∠AOB = {2x+2y}", [["", "c d"]], "s:OA s:OB"), Ln("f", "∠ACB = {x+y}", [["", ""]], "s:CA s:CB", { nt:"Add the two angles at C." }), Ln("g", "∠AOB = 2 × ∠ACB", [["", "e f"]], "c:AB-C")],
      X:[X("∠AOD = {x}", "∠AOD is outside △OAC. It equals the two angles x together."), X("∠OAC = {y}", "Look at △OAC: OA = OC, so ∠OAC is equal to ∠OCA.")] },
      { name:"O outside ∠ACB", fig:"cenO", draw:"CD:dst", lab:"D", say:"Join CO and go on to D. Let ∠OCA = x and ∠OCB = y.", dmk:"a:OCA=x*1.7 a:OCB=y", L:[
      Ln("a", "OA = OC", [["rad"]], "t1:OA,OC s:OA s:OC"), Ln("b", "∠OAC = {x}", [["iso", "a", { tri:"OAC" }]], "a:OAC=x"), Ln("c", "∠AOD = {2x}", [["triE", "b", { tri:"OAC" }]], "a:AOD=2x*1.7"), Ln("d", "∠BOD = {2y}", [["way", "c", { tri:"OBC" }], ["triE", "c", { tri:"OBC" }]], "t1:OB a:BOD=2y"),
      Ln("e", "∠AOB = {2x-2y}", [["", "c d"]], "s:OA s:OB"), Ln("f", "∠ACB = {x-y}", [["", ""]], "s:CA s:CB", { nt:"Take the smaller angle at C from the larger one." }), Ln("g", "∠AOB = 2 × ∠ACB", [["", "e f"]], "c:AB-C")],
      X:[X("∠AOB = {2x+2y}", "O is outside the angle, so ∠BOD is part of ∠AOD. Take it away."), X("∠OAC = {y}", "Look at △OAC: OA = OC, so ∠OAC is equal to ∠OCA.")] }], meas:[["∠AOB", "AOB"], ["∠ACB", "ACB"]], note:"∠AOB = 2 × ∠ACB" },
    semi:{ th:"semi", fig:"semi", given:"AB is a diameter of the circle, centre O. C is on the circle.", prove:"∠ACB = 90°", let:{ x:"OAC", y:"OBC" }, way:[{ name:"With the angle at the centre", draw:"", say:"Nothing to draw in this time: O is on AB already.", L:[
      Ln("a", "∠AOB = 180°", [["given", "", { g:"AB is a diameter" }], ["line", "", { g:"AOB is a straight line" }]], "a:AOB=180~C"), Ln("b", "∠AOB = 2 × ∠ACB", [["cen"]], "c:AB-C s:CA s:CB"), Ln("c", "∠ACB = 180° ÷ 2 = 90°", [["", "a b"]], "r:ACB")],
      X:[X("∠ACB = 2 × ∠AOB", "It is the other way round: the angle at the centre is the larger one."), X("AC = CB", "Only when C is half way round. C can be anywhere on the circle.")] },
      { name:"With two isosceles triangles", draw:"OC:rad", say:"Join OC. Let ∠OAC = x and ∠OBC = y.", dmk:"a:OAC=x a:OBC=y", L:[
      Ln("a", "OA = OC", [["rad"]], "t1:OA,OC s:OA s:OC"), Ln("b", "∠OCA = {x}", [["iso", "a", { tri:"OAC" }]], "a:OCA=x"), Ln("c", "∠OCB = {y}", [["way", "b", { tri:"OBC" }], ["iso", "b", { tri:"OBC" }]], "t1:OB a:OCB=y"),
      Ln("d", "{2x+2y} = 180°", [["tri", "b c", { tri:"ABC" }]], "f:ABC"), Ln("e", "∠ACB = {x+y}", [["", ""]], "s:CA s:CB", { nt:"Add the two angles at C." }), Ln("f", "∠ACB = 90°", [["", "d e"]], "r:ACB -a:OCA -a:OCB")],
      X:[X("∠OCA = {y}", "Look at △OAC: OA = OC, so ∠OCA is equal to ∠OAC."), X("{x+y} = 180°", "x and y are only two of the four angles in △ABC.")] }], meas:[["∠AOB", "AOB"], ["∠ACB", "ACB"]], note:"∠ACB = 90°" },
    same:{ th:"same", fig:"same", given:"O is the centre of the circle. C and D are on the circle, on the same side of AB.", prove:"∠ACB = ∠ADB", way:[{ draw:"OA:rad OB:rad", say:"Join OA and OB.", L:[
      Ln("a", "∠AOB = 2 × ∠ACB", [["cen"]], "c:AB-C a:ACB= s:CA s:CB"), Ln("b", "∠AOB = 2 × ∠ADB", [["cen"]], "c:AB-D a:ADB= s:DA s:DB"), Ln("c", "∠ACB = ∠ADB", [["", "a b"]], "c:AB-C")],
      X:[X("∠AOB = ∠ACB", "Both stand on the arc AB, but the angle at the centre is twice as large."), X("∠CAD = ∠ACB", "These stand on different arcs: CD and AB.")] }], meas:[["∠ACB", "ACB"], ["∠ADB", "ADB"]], note:"∠ACB = ∠ADB" },
    cyc:{ th:"cyc", fig:"cyc", given:"A, B, C and D are on the circle, centre O.", prove:"∠BAD + ∠BCD = 180°", let:{ x:"BAD", y:"BCD" }, way:[{ name:"With angles at the centre", draw:"OB:rad OD:rad", say:"Join OB and OD. Let ∠BAD = x and ∠BCD = y.", dmk:"a:BAD=x a:BCD=y", L:[
      Ln("a", "∠BOD = {2x}", [["cen"]], "a:BOD=2x c:BD-A"), Ln("b", "reflex ∠BOD = {2y}", [["cen"]], "a:BOD=2y~C c:BD-C"), Ln("c", "{2x+2y} = 360°", [["point", "a b"]], ""), Ln("d", "{x+y} = 180°, so ∠BAD + ∠BCD = 180°", [["", "c"]], "")],
      X:[X("{2x+2y} = 180°", "The two angles at O go all the way round a point, not half way."), X("{x} = {y}", "These two stand on different arcs. Only one of them is on the arc BCD.")] },
      { name:"With the diagonals", let:{ x:"BAC", y:"CAD" }, draw:"AC:ink BD:ink", say:"Draw the diagonals AC and BD. Let ∠BAC = x and ∠CAD = y.", dmk:"a:BAC=x a:CAD=y", L:[
      Ln("a", "∠BDC = {x}", [["same", "", { arc:"BC" }]], "a:BDC=x c:BC-A"), Ln("b", "∠CBD = {y}", [["same", "", { arc:"CD" }]], "a:CBD=y c:CD-A"), Ln("c", "{x+y} + ∠BCD = 180°", [["tri", "a b", { tri:"BCD" }]], "f:BCD"), Ln("d", "∠BAD + ∠BCD = 180°", [["", "c"]], "")],
      X:[X("∠ADB = {x}", "∠ADB stands on the arc AB. ∠BAC stands on the arc BC."), X("{x} = {y}", "Only if C is half way between B and D. Nobody said so.")] }], meas:[["∠BAD", "BAD"], ["∠BCD", "BCD"]], note:"∠BAD + ∠BCD = 180°" },
    ext:{ th:"ext", fig:"ext", given:"ABCD is a cyclic quadrilateral, and CDE is a straight line.", prove:"∠ADE = ∠ABC", way:[{ draw:"", say:"Nothing to draw in this time.", L:[
      Ln("a", "∠ABC + ∠ADC = 180°", [["cyc", "", { q:"ABCD" }]], "a:ABC= a:ADC="), Ln("b", "∠ADE + ∠ADC = 180°", [["line"]], "a:ADE= a:ADC= s:CE"), Ln("c", "∠ADE = ∠ABC", [["", "a b"]], "a:ADE= a:ABC= -a:ADC")],
      X:[X("∠ADE = ∠ADC", "They add to 180°. They are equal only if both are 90°."), X("∠ABC + ∠BCD = 180°", "These are next to each other, not opposite.")] }], meas:[["∠ADE", "ADE"], ["∠ABC", "ABC"]], note:"∠ADE = ∠ABC" },
    tanEq:{ th:"tanEq", fig:"tanEq", given:"PA and PB are tangents, touching the circle at A and B. O is the centre.", prove:"PA = PB", way:[{ draw:"OA:rad OB:rad OP:dst", say:"Join OA, OB and OP.", L:[
      Ln("a", "∠OAP = ∠OBP = 90°", [["tanR"]], "r:OAP r:OBP"), Ln("b", "OA = OB", [["rad"]], "t1:OA,OB s:OA s:OB"), Ln("c", "OP = OP", [["com"]], "s:OP"), Ln("d", "△OAP ≡ △OBP", [["RHS", "a b c"]], "f:OAP,OBP"), Ln("e", "PA = PB", [["mS", "d"]], "t2:PA,PB s:PA s:PB")],
      X:[X("OA = PA", "OA is a radius. Move P away and PA grows, but OA doesn’t."), X("∠AOP = 45°", "It changes when P moves.")] }], meas:[["PA", "PA"], ["PB", "PB"]], note:"PA = PB" },
    altS:{ th:"altS", fig:"altS", given:"SAT is a tangent, touching the circle at A. AB is a chord, and C is in the alternate segment for ∠TAB.", prove:"∠TAB = ∠ACB", let:{ x:"TAB" }, way:[{ name:"With a diameter", draw:"AD:dst DB:ink", lab:"D", say:"Draw the diameter AD and join DB. Let ∠TAB = x.", dmk:"a:TAB=x", L:[
      Ln("a", "∠DAT = 90°", [["tanR"]], "s:AD s:AT"), Ln("b", "∠DAB = {90-x}", [["", "a"]], "a:DAB=90-x*1.2"), Ln("c", "∠ABD = 90°", [["semi"]], "r:ABD"), Ln("d", "∠ADB = {x}", [["tri", "b c", { tri:"ABD" }]], "a:ADB=x"), Ln("e", "∠ACB = ∠ADB", [["same", "", { arc:"AB" }]], "c:AB-C a:ACB="), Ln("f", "∠ACB = {x} = ∠TAB", [["", "d e"]], "a:ACB=x")],
      X:[X("∠DAB = {x}", "∠DAB and ∠TAB make a right angle together."), X("∠ACB = 90°", "AB isn’t a diameter, so this isn’t an angle in a semicircle.")] },
      { name:"With two radii", draw:"OA:rad OB:rad", say:"Join OA and OB. Let ∠TAB = x.", dmk:"a:TAB=x", L:[
      Ln("a", "∠OAT = 90°", [["tanR"]], "s:OA s:AT"), Ln("b", "∠OAB = {90-x}", [["", "a"]], "a:OAB=90-x"), Ln("r", "OA = OB", [["rad"]], "t1:OA,OB s:OA s:OB"), Ln("c", "∠OBA = {90-x}", [["iso", "b r", { tri:"OAB" }]], "a:OBA=90-x"), Ln("d", "∠AOB = {2x}", [["tri", "b c", { tri:"OAB" }]], "a:AOB=2x"), Ln("e", "∠ACB = {x} = ∠TAB", [["cen", "d"]], "c:AB-C a:ACB=x")],
      X:[X("∠OAB = {x}", "∠OAB and ∠TAB make a right angle together."), X("∠AOB = {x}", "△OAB has two angles of 90° − x. Add them up.")] }], meas:[["∠TAB", "TAB"], ["∠ACB", "ACB"]], note:"∠TAB = ∠ACB" },
    comC:{ th:"comC", fig:"comC", given:"Two circles, centres O and P, cross at A and B. OP and AB meet at M.", prove:"AM = MB and OP ⊥ AB", way:[{ draw:"OA:rad OB:rad PA:dst PB:dst", say:"Join OA, OB, PA and PB.", L:[
      Ln("a", "OA = OB", [["rad"]], "t1:OA,OB s:OA s:OB"), Ln("b", "PA = PB", [["rad"]], "t2:PA,PB s:PA s:PB"), Ln("c", "OP = OP", [["com"]], "s:OP"), Ln("d", "△OAP ≡ △OBP", [["SSS", "a b c"]], "f:OAP,OBP"), Ln("e", "∠AOM = ∠BOM", [["mA", "d"]], "a:AOM= a:BOM="),
      Ln("m", "OM = OM", [["com"]], "s:OM"), Ln("f", "△OAM ≡ △OBM", [["SAS", "a e m"]], "f:OAM,OBM"), Ln("g", "AM = MB and ∠OMA = ∠OMB", [["mP", "f"]], "t3:AM,MB s:AM s:MB"), Ln("h", "∠OMA = 90°, so OP ⊥ AB", [["line", "g"]], "r:OMA r:OMB")],
      X:[X("OA = PA", "They are radii of different circles."), X("OM = MP", "Only if the circles are the same size.")] }], meas:[["AM", "AM"], ["MB", "MB"], ["∠OMA", "OMA"]], note:"AM = MB and OP ⊥ AB" },
    tou:{ th:"tou", fig:"tou", given:"Two circles, centres O and P, touch at T.", prove:"O, T and P are in a straight line", way:[{ draw:"SU:tan:.06:.06 OT:rad PT:dst", lab:"S", say:"Draw the common tangent ST, and join OT and PT.", L:[
      Ln("a", "∠OTS = 90°", [["tanR"]], "r:OTS s:OT"), Ln("b", "∠PTS = 90°", [["tanR"]], "r:PTS s:PT"), Ln("c", "∠OTS + ∠PTS = 180°", [["", "a b"]], ""), Ln("d", "OTP is a straight line", [["lineC", "c"]], "s:OP")],
      X:[X("OT = PT", "They are radii of different circles."), X("ST = OT", "Nothing tells us how long ST is.")] }], meas:[["∠OTS", "OTS"], ["∠PTS", "PTS"]], note:"OTP is a straight line" },
    chP:{ th:"chP", fig:"chP", given:"The chords AB and CD cross at P.", prove:"PA × PB = PC × PD", way:[{ draw:"AD:dst CB:dst", say:"Join AD and CB.", L:[
      Ln("a", "∠APD = ∠CPB", [["vo"]], "a:APD= a:CPB="), Ln("b", "∠PDA = ∠PBC", [["same", "", { arc:"AC" }]], "a:PDA=#2 a:PBC=#2 c:AC-B"), Ln("i", "∠PAD = ∠PCB", [["same", "", { arc:"BD" }]], "a:PAD=#3 a:PCB=#3 c:BD-A", { opt:true }),
      Ln("d", "△PAD ~ △PCB", [["AAA", "a b"], ["AAA", "a i"], ["AAA", "b i"]], "f:PAD,PCB"), Ln("e", "PA/PC = PD/PB", [["mR", "d"]], "s:PA s:PC s:PD s:PB"), Ln("g", "PA × PB = PC × PD", [["", "e"]], "s:AB s:CD")],
      X:[X("∠PDA = ∠PCB", "These stand on different arcs: AC and BD."), X("PA = PC", "Only for special chords. Look at the figure: they are different lengths.")] }], meas:[["PA × PB", "PA*PB"], ["PC × PD", "PC*PD"]], note:"PA × PB = PC × PD" },
    secP:{ th:"secP", fig:"secP", given:"One secant from P cuts the circle at A and B. Another cuts it at C and D.", prove:"PA × PB = PC × PD", way:[{ draw:"AD:dst CB:dst", say:"Join AD and CB.", L:[
      Ln("a", "∠APD = ∠CPB", [["comA"]], "a:APC=*1.5"), Ln("b", "∠PDA = ∠PBC", [["same", "", { arc:"AC" }]], "a:PDA=#2 a:PBC=#2 c:AC-B"), Ln("d", "△PAD ~ △PCB", [["AAA", "a b"]], "f:PAD,PCB"), Ln("e", "PA/PC = PD/PB", [["mR", "d"]], "s:PA s:PC s:PD s:PB"), Ln("g", "PA × PB = PC × PD", [["", "e"]], "s:PB s:PD")],
      X:[X("PA × AB = PC × CD", "Every length must start at P: use the whole length, not the part inside the circle."), X("PA = PC", "Only if the secants match. Turn one of them and it changes.")] }], meas:[["PA × PB", "PA*PB"], ["PC × PD", "PC*PD"]], note:"PA × PB = PC × PD" },
    tanP:{ th:"tanP", fig:"tanP", given:"PT is a tangent, touching the circle at T. A secant from P cuts the circle at A and B.", prove:"PT² = PA × PB", way:[{ draw:"TA:dst TB:dst", say:"Join TA and TB.", L:[
      Ln("a", "∠APT = ∠TPB", [["comA"]], "a:APT=*1.5"), Ln("b", "∠PTA = ∠PBT", [["altS"]], "a:PTA=#2 a:PBT=#2"), Ln("d", "△PAT ~ △PTB", [["AAA", "a b"]], "f:PAT,PTB"), Ln("e", "PA/PT = PT/PB", [["mR", "d"]], "s:PA s:PT s:PB"), Ln("g", "PT² = PA × PB", [["", "e"]], "s:PT s:PB")],
      X:[X("∠PTA = ∠TAB", "The alternate segment gives the angle at B, on the other side of the chord TA."), X("PT = PB", "Turn the secant and PB changes, but PT doesn’t.")] }], meas:[["PT²", "PT*PT"], ["PA × PB", "PA*PB"]], note:"PT² = PA × PB" },

    /* ---- the problems: solve with a number first, then prove ---- */
    tanPar:{ rid:1, set:"one", t:"A tangent and an isosceles triangle", fig:"tanPar", given:"A, B and C are on the circle, and AB = AC. SAT is the tangent at A.", prove:"ST ∥ BC", let:{ x:"ABC" }, every:"every triangle with AB = AC", way:[{ draw:"", say:"Let ∠ABC = {x}.", dmk:"a:ABC=x", L:[
      Ln("a", "∠ACB = {x}", [["iso", "", { tri:"ABC" }]], "a:ACB=x"), Ln("b", "∠SAB = {x}", [["altS", "a"]], "a:SAB=x"), Ln("c", "∠SAB = ∠ABC", [["", "b"]], "s:ST s:BC"), Ln("d", "ST ∥ BC", [["altC", "c"]], "p:ST,BC")],
      X:[X("∠BAC = {x}", "The base angles of this triangle are at B and C, opposite the equal sides."), X("∠SAB = 90°", "The tangent is perpendicular to the radius OA, not to the chord AB.")] }], meas:[["∠SAB", "SAB"], ["∠ABC", "ABC"]], note:"ST ∥ BC" },
    parCh:{ rid:2, set:"one", t:"Parallel chords", fig:"parCh", given:"AB and DC are parallel chords. AC and BD cross at P.", prove:"PA = PB", let:{ x:"ACD" }, every:"every pair of parallel chords", way:[{ draw:"", say:"Let ∠ACD = {x}.", dmk:"a:ACD=x", L:[
      Ln("a", "∠BAC = {x}", [["alt", "", { par:"AB ∥ DC" }]], "a:BAC=x"), Ln("b", "∠ABD = {x}", [["same", "", { arc:"AD" }]], "a:ABD=x c:AD-B"), Ln("c", "∠PAB = ∠PBA", [["", "a b"]], "f:PAB"), Ln("d", "PA = PB", [["isoC", "c", { tri:"PAB" }]], "t1:PA,PB s:PA s:PB")],
      X:[X("∠DAC = {x}", "∠DAC stands on the arc DC. ∠ACD stands on the arc AD."), X("AB = DC", "They are parallel, but they aren’t the same length.")] }], meas:[["PA", "PA"], ["PB", "PB"]], note:"PA = PB" },
    bisCh:{ rid:3, set:"one", t:"Equal sides, equal angles", fig:"bisCh", given:"ABCD is a cyclic quadrilateral, and AB = AD.", prove:"AC bisects ∠BCD", let:{ x:"ABD" }, every:"every cyclic quadrilateral with AB = AD", way:[{ draw:"", say:"Let ∠ABD = {x}.", dmk:"a:ABD=x", L:[
      Ln("a", "∠ADB = {x}", [["iso", "", { tri:"ABD" }]], "a:ADB=x f:ABD"), Ln("b", "∠ACB = {x}", [["same", "a", { arc:"AB" }]], "a:ACB=x c:AB-C"), Ln("c", "∠ACD = {x}", [["same", "", { arc:"AD" }]], "a:ACD=x c:AD-C"), Ln("d", "∠ACB = ∠ACD, so AC bisects ∠BCD", [["", "b c"]], "s:AC")],
      X:[X("∠CBD = {x}", "∠CBD stands on the arc CD. Nobody told us about CD."), X("∠ABC = 90°", "AC isn’t given as a diameter.")] }], meas:[["∠ACB", "ACB"], ["∠ACD", "ACD"]], note:"∠ACB = ∠ACD" },
    tan2:{ rid:4, set:"tan", t:"Two tangents and a chord", fig:"tan2", given:"PA and PB are tangents, touching the circle at A and B. O is the centre.", prove:"∠APB = 2 × ∠OAB", let:{ x:"OAB" }, every:"every point P outside the circle", way:[{ draw:"", say:"Let ∠OAB = {x}.", dmk:"a:OAB=x", L:[
      Ln("a", "∠OAP = 90°", [["tanR"]], "s:OA s:AP"), Ln("b", "∠PAB = {90-x}", [["", "a"]], "a:PAB=90-x", { nr:"tanR" }), Ln("c", "PA = PB", [["tanEq"]], "t1:PA,PB s:PA s:PB"), Ln("d", "∠PBA = {90-x}", [["iso", "b c", { tri:"PAB" }]], "a:PBA=90-x"), Ln("e", "∠APB = {2x}", [["tri", "b d", { tri:"PAB" }]], "a:APB=2x"), Ln("f", "∠APB = 2 × ∠OAB", [["", "e"]], "")],
      X:[X("∠PAB = {x}", "∠PAB and ∠OAB make a right angle together."), X("PA = AB", "Only when △PAB is equilateral.")] }], meas:[["∠APB", "APB"], ["∠OAB", "OAB"]], note:"∠APB = 2 × ∠OAB" },
    bisTan:{ rid:5, set:"tan", t:"A tangent and a perpendicular", fig:"bisTan", given:"AB is a diameter, centre O. DC is the tangent at C, and AD ⊥ DC.", prove:"AC bisects ∠BAD", let:{ x:"BAC" }, every:"every position of C", way:[{ draw:"OC:rad", say:"Join OC. Let ∠BAC = {x}.", dmk:"a:BAC=x", L:[
      Ln("a", "∠OCD = 90°", [["tanR"]], "r:OCD"), Ln("b", "OC ∥ AD", [["coC", "a"]], "p:OC,AD"), Ln("r", "OA = OC", [["rad"]], "t1:OA,OC s:OA s:OC"), Ln("c", "∠ACO = {x}", [["iso", "r", { tri:"OAC" }]], "a:ACO=x"), Ln("d", "∠CAD = {x}", [["alt", "b c", { par:"OC ∥ AD" }]], "a:CAD=x*1.35"), Ln("e", "∠BAC = ∠CAD, so AC bisects ∠BAD", [["", "d"]], "s:AC")],
      X:[X("AD = OC", "They are parallel, but they aren’t the same length."), X("∠ACD = 90°", "The right angle at C is between the tangent and the radius OC, not AC.")] }], meas:[["∠BAC", "BAC"], ["∠CAD", "CAD"]], note:"∠BAC = ∠CAD" },
    ptpc:{ rid:6, set:"tan", t:"A tangent, a secant and a bisector", fig:"ptpc", given:"PT is a tangent, and PAB is a secant. TC bisects ∠ATB.", prove:"PT = PC", let:{ x:"PTA", y:"ATC" }, every:"every secant from P", way:[{ draw:"", say:"Let ∠PTA = {x}, and ∠ATC = ∠CTB = {y}.", dmk:"a:PTA=x a:ATC=y*1.2 a:CTB=y*1.2", L:[
      Ln("a", "∠TBA = {x}", [["altS"]], "a:TBA=x"), Ln("b", "∠PTC = {x+y}", [["", ""]], "s:TP s:TC", { nt:"Add the two angles at T." }), Ln("c", "∠PCT = {x+y}", [["triE", "a", { tri:"BCT" }]], "a:PCT=x+y f:BCT"), Ln("d", "∠PTC = ∠PCT", [["", "b c"]], "f:PTC"), Ln("e", "PT = PC", [["isoC", "d", { tri:"PTC" }]], "t1:PT,PC s:PT s:PC")],
      X:[X("∠TAB = {x}", "The alternate segment gives the angle at B, on the other side of the chord TA."), X("AC = CB", "TC bisects the angle at T. It doesn’t have to bisect the side AB.")] }], meas:[["PT", "PT"], ["PC", "PC"]], note:"PT = PC" },
    quad4:{ rid:7, set:"tan", t:"A quadrilateral round a circle", fig:"quad4", given:"The sides of ABCD are tangents, touching the circle at P, Q, R and S.", prove:"AB + CD = BC + DA", every:"every quadrilateral that fits round a circle", way:[{ draw:"", say:"Four pairs of tangents. Mark each pair.", L:[
      Ln("a", "AP = AS", [["tanEq"]], "t1:AP,AS s:AP s:AS"), Ln("b", "BP = BQ", [["tanEq"]], "t2:BP,BQ s:BP s:BQ"), Ln("c", "CR = CQ", [["tanEq"]], "t3:CR,CQ s:CR s:CQ"), Ln("d", "DR = DS", [["tanEq"]], "t4:DR,DS s:DR s:DS"),
      Ln("e", "AB + CD = AP + BP + CR + DR", [["", ""]], "s:AB s:CD", { nt:"Each side is made of two parts." }), Ln("f", "BC + DA = BQ + CQ + DS + AS", [["", ""]], "s:BC s:DA", { nt:"Each side is made of two parts." }), Ln("g", "AB + CD = BC + DA", [["", "a b c d e f"]], "s:AB s:CD")],
      X:[X("AP = BP", "These are tangents from different points, A and B."), X("AB = CD", "Nobody said that. Only pairs from the same corner are equal.")] }], meas:[["AB + CD", "AB+CD"], ["BC + DA", "BC+DA"]], note:"AB + CD = BC + DA" },
    coll:{ rid:8, set:"two", t:"Two circles, two diameters", fig:"coll", given:"Two circles cross at A and B. AC and AD are diameters.", prove:"C, B and D are in a straight line", every:"every pair of circles that cross", way:[{ draw:"AB:ink", say:"Draw the common chord AB.", L:[
      Ln("a", "∠ABC = 90°", [["semi"]], "r:ABC s:AC"), Ln("b", "∠ABD = 90°", [["semi"]], "r:ABD s:AD"), Ln("c", "∠ABC + ∠ABD = 180°", [["", "a b"]], ""), Ln("d", "CBD is a straight line", [["lineC", "c"]], "s:CD")],
      X:[X("AC = AD", "They are diameters of different circles."), X("BC = BD", "Only if the circles are the same size.")] }], meas:[["∠ABC", "ABC"], ["∠ABD", "ABD"]], note:"CBD is a straight line" },
    par2:{ rid:9, set:"two", t:"Two circles, two lines", fig:"par2", given:"Two circles cross at A and B. CAD and EBF are straight lines.", prove:"CE ∥ DF", let:{ x:"ACE" }, every:"every pair of lines through A and B", way:[{ draw:"AB:ink", say:"Draw the common chord AB. Let ∠ACE = {x}.", dmk:"a:ACE=x", L:[
      Ln("a", "∠ABF = {x}", [["ext", "", { q:"CABE" }]], "a:ABF=x"), Ln("b", "∠ADF = {180-x}", [["cyc", "a", { q:"ABFD" }]], "a:ADF=180-x"), Ln("c", "∠ACE + ∠ADF = 180°", [["", "b"]], ""), Ln("d", "CE ∥ DF", [["coC", "c"]], "p:CE,DF")],
      X:[X("∠ADF = {x}", "∠ADF is opposite ∠ABF in a cyclic quadrilateral, so they add to 180°."), X("CE = DF", "They are parallel, but they aren’t the same length.")] }], meas:[["∠ACE", "ACE"], ["∠ADF", "ADF"]], note:"CE ∥ DF" },
    comTan:{ rid:10, set:"two", t:"Two circles, two tangents", fig:"comTan", given:"Two circles cross at A and B, and P is on the line AB. PS and PT are tangents.", prove:"PS = PT", every:"every point P on the line AB, outside the circles", way:[{ draw:"", say:"PAB is a secant of both circles.", L:[
      Ln("a", "PS² = PA × PB", [["tanP"]], "s:PS s:PB"), Ln("b", "PT² = PA × PB", [["tanP"]], "s:PT s:PB"), Ln("c", "PS² = PT²", [["", "a b"]], "s:PS s:PT"), Ln("d", "PS = PT", [["", "c"]], "t1:PS,PT")],
      X:[X("PS = PA", "PS² = PA × PB, so PS is longer than PA."), X("AS = AT", "A isn’t the centre of a circle through S and T.")] }], meas:[["PS", "PS"], ["PT", "PT"]], note:"PS = PT" }
  };
  Object.keys(PRO).forEach(k => { const P = PRO[k]; P.k = k; P.way.forEach(w => { w.fig = w.fig || P.fig; w.dseg = SG(w.draw); w.goal = w.L[w.L.length - 1].id; w.by = {}; w.L.forEach(l => { w.by[l.id] = l; }); }); });
  /* what a statement says about a figure: the value of one side of an equation (degrees or lengths), and whether an equation is
     true there, or so nearly true that it would look true */
  const letV = (L, P) => { const o = {}; Object.keys(L || {}).forEach(k => { const a = L[k]; o[k] = angB(P[a[1]], P[a[0]], P[a[2]]); }); return o; };
  function valOf(t, P, v){
    t = t.trim(); let m;
    if(/ [+−] /.test(t)){ const T = t.split(/ ([+−]) /); let s = valOf(T[0], P, v); for(let i = 1; i < T.length; i += 2) s += (T[i] === "+" ? 1 : -1) * valOf(T[i + 1], P, v); return s; }
    if((m = t.match(/^(\d+) × (.+)$/))) return +m[1] * valOf(m[2], P, v);
    if((m = t.match(/^([A-Z]{2}) × ([A-Z]{2})$/))) return valOf(m[1], P, v) * valOf(m[2], P, v);
    if((m = t.match(/^(reflex )?∠([A-Z]{3})$/))){ const a = angB(P[m[2][1]], P[m[2][0]], P[m[2][2]]); return m[1] ? 360 - a : a; }
    if((m = t.match(/^([A-Z])([A-Z])(²?)$/))){ const d = dist(P[m[1]], P[m[2]]); return m[3] ? d * d : d; }
    if((m = t.match(/^([A-Z]{2})\/([A-Z]{2})$/))) return valOf(m[1], P, v) / valOf(m[2], P, v);
    if((m = t.match(/^\{([^}]*)\}$/))) return exV(m[1], v);
    if((m = t.match(/^([\d.]+)°$/))) return +m[1];
    return NaN;
  }
  const looksTrue = (s, P, v) => { const T = s.split(" = "); if(T.length < 2) return false; const a = valOf(T[0], P, v), b = valOf(T[1], P, v); return /[∠{°]/.test(s) ? Math.abs(a - b) < 3 : Math.abs(a / b - 1) < .06; };
  /* the wrong lines that go with each figure: none of them may look true when a question is made */
  const WRONG = {}; Object.keys(PRO).forEach(k => PRO[k].way.forEach(w => { (WRONG[w.fig] = WRONG[w.fig] || []).push([w.X.map(x => x.s), w.let || PRO[k].let]); }));
  const clearFig = (F, z) => { const P = figPts(F, z); return !(WRONG[F.k] || []).some(([L, l]) => L.some(s => looksTrue(s, P, letV(l, P)))); };
  const THEOREMS = TH.map(t => t.k), RIDERS = Object.keys(PRO).filter(k => PRO[k].rid);

  /* ---------------- checking a line ----------------
     Can this line be written now, with this reason? have = the ids already written. ok, or what is wrong:
     "early" (the lines it needs aren't there), "goal" (it is what we want to prove), "reason" (that reason doesn't give it),
     "later" (a theorem that comes after this one), "loop" (a theorem whose own proof rests on this one), "self". */
  const missing = (b, have) => b.need.filter(n => !have.includes(n));
  function canSay(w, L, have){
    const best = L.by.map(b => missing(b, have)).sort((a, b) => a.length - b.length)[0];
    return best.length ? { ok:false, k:L.id === w.goal ? "goal" : "early", miss:best } : { ok:true };
  }
  function checkWhy(P, w, L, r, have){
    const hit = L.by.filter(b => b.r === r).map(b => ({ b, m:missing(b, have) })).sort((a, b) => a.m.length - b.m.length)[0];
    if(hit) return hit.m.length ? { ok:false, k:"early", miss:hit.m } : { ok:true, b:hit.b };
    if(P.th && THK[r]){
      if(r === P.th) return { ok:false, k:"self" };
      const c = restsOn(r, P.th); if(c) return { ok:false, k:"loop", chain:c };
      if(THK[r].n > THK[P.th].n) return { ok:false, k:"later" };
    }
    return { ok:false, k:"reason" };
  }
  /* the reasons to choose from: the right one, three it is confused with, and (for a theorem) one that comes later */
  function whyOpts(P, w, L, have){
    const now = L.by.filter(b => !missing(b, have || []).length), right = (now.length ? now.concat(L.by.filter(b => !now.includes(b))) : L.by).map(b => b.r), t = P.th && THK[P.th];
    const okR = k => !right.includes(k) && !(t && THK[k] && THK[k].n >= t.n);
    const wrong = [...new Set(L.by.flatMap(b => CONF[b.r]).concat(["given", "same", "iso", "line"]))].filter(okR).slice(0, 3);
    const o = [right[0]].concat(wrong);
    if(t){ const later = TH.filter(x => x.n > t.n), loop = later.filter(x => restsOn(x.k, t.k)), pickL = loop.length ? pick(loop.slice(0, 3)) : later.length ? later[0] : null; if(pickL && !right.includes(pickL.k)) o.push(pickL.k); }
    return shuffle(o);
  }
  /* the cards on offer now: every line that can be written (up to three), then ones that can't yet, then wrong ones */
  function bankNow(w, have, seed){
    const left = w.L.filter(l => !have.includes(l.id));
    const now = left.filter(l => canSay(w, l, have).ok), then = left.filter(l => !canSay(w, l, have).ok);
    now.sort((a, b) => (a.opt ? 1 : 0) - (b.opt ? 1 : 0));
    const a = now.slice(0, 3), b = then.slice(0, a.length > 2 ? 1 : 2), c = w.X.map((x, i) => Object.assign({ id:"x" + i }, x)).filter(x => !have.includes(x.id));
    const L = a.concat(b, c.slice(0, Math.max(1, 5 - a.length - b.length)));
    /* the same order every time for the same cards, but not the order of the proof */
    const h = s => { let v = seed; for(const ch of s) v = (v * 31 + ch.charCodeAt(0)) % 9973; return v; };
    return L.sort((p, q) => h(p.s) - h(q.s));
  }

  /* ---------------- what should I draw in? ----------------
     o: [verdict, words, lines, marks, what it gives, extra points]. verdict: ok, also (it works as well), no. */
  const Op = (v, t, seg, mk, say, p) => ({ v, t, seg:SG(seg), mk, say, p });
  const DRAW = [
    { k:"perp", h:"cen", set:"one", o:[Op("ok", "the radii OA and OB", "OA:rad OB:rad", "t1:OA,OB", "OA = OB, and OM is in both triangles. Now there are two right-angled triangles to compare."),
      Op("no", "the tangent at A", "KL:tan", "", "A tangent makes a right angle with OA. But OA isn’t drawn, and nothing here is about M.", P => ({ K:add2(P.A, mul2(tanT(P, "A"), .7)), L:add2(P.A, mul2(tanT(P, "A"), -.7)) })),
      Op("no", "a diameter parallel to AB", "KL:dst", "p:KL,AB", "It has a length we know, but it doesn’t touch A, M or B.", P => { const d = norm(sub2(P.B, P.A)); return { K:d, L:mul2(d, -1) }; })] },
    { k:"cen", h:"cen", set:"one", o:[Op("ok", "the line CO, on to the circle at D", "CD:dst", "t1:OA,OC,OB", "OA, OB and OC are equal, so it cuts the figure into two isosceles triangles, each with an exterior angle at O."),
      Op("no", "the chord AB", "AB:ch", "t1:OA,OB a:OAB= a:OBA=", "△OAB is isosceles. That tells us about A, B and O, but nothing about the angle at C."),
      Op("no", "the bisector of ∠AOB", "OK:dst", "a:AOK= a:BOK=", "It halves the angle at the centre, but it doesn’t join it to the angle at C.", P => ({ K:norm(add2(P.A, P.B)) }))] },
    { k:"same", h:"cen", set:"one", o:[Op("ok", "the radii OA and OB", "OA:rad OB:rad", "c:AB-C a:AOB=", "∠AOB stands on the same arc as both angles, so it is twice ∠ACB and twice ∠ADB."),
      Op("no", "the chord CD", "CD:ch", "c:CD-A a:CAD= a:CBD=", "It makes more equal angles, but they stand on a different arc: CD."),
      Op("loop", "the tangent at A", "KL:tan", "", "The alternate segment would give both angles. But that theorem is proved with this one, so we would be going round in a circle.", P => ({ K:add2(P.A, mul2(tanT(P, "A"), .8)), L:add2(P.A, mul2(tanT(P, "A"), -.8)) }))] },
    { k:"cyc", h:"cen", set:"one", o:[Op("ok", "the radii OB and OD", "OB:rad OD:rad", "a:BOD=2x a:BOD=2y~C a:BAD=x a:BCD=y", "Two angles at the centre: one is twice ∠BAD and the other is twice ∠BCD. Together they go all the way round O."),
      Op("also", "the diagonals AC and BD", "AC:ink BD:ink", "a:BAC=x a:CAD=y a:BDC=x a:CBD=y", "Angles standing on the same arc move both parts of ∠BAD into △BCD. This proof works too."),
      Op("no", "the tangent at A", "KL:tan", "", "It gives angles at A, but nothing that reaches C.", P => ({ K:add2(P.A, mul2(tanT(P, "A"), .8)), L:add2(P.A, mul2(tanT(P, "A"), -.8)) }))] },
    { k:"tanEq", h:"tan", set:"tan", o:[Op("ok", "OA, OB and OP", "OA:rad OB:rad OP:dst", "r:OAP r:OBP t1:OA,OB", "Radii to the points of contact make right angles. OP is the hypotenuse of both triangles."),
      Op("loop", "the chord AB", "AB:ch", "", "△PAB is isosceles only if PA = PB. That is what we want to prove, so we can’t use it."),
      Op("no", "only OP", "OP:dst", "", "Now there are two shapes to compare, but no facts about them. The radii are still missing.")] },
    { k:"altS", h:"dia", set:"tan", o:[Op("ok", "the diameter AD, and the chord DB", "AD:dst DB:ink", "r:DAT r:ABD", "Two right angles: one with the tangent, and one in the semicircle. ∠ADB stands on the same arc as ∠ACB.", P => ({ D:mul2(P.A, -1) })),
      Op("also", "the radii OA and OB", "OA:rad OB:rad", "r:OAT t1:OA,OB", "A right angle with the tangent, an isosceles triangle, and an angle at the centre. This proof works too."),
      Op("no", "the tangent at B", "KL:tan", "", "Two equal tangents make an isosceles triangle, but C isn’t part of it.", P => ({ K:add2(P.B, mul2(tanT(P, "B"), .7)), L:add2(P.B, mul2(tanT(P, "B"), -.7)) }))] },
    { k:"chP", h:"join", set:"one", o:[Op("ok", "AD and CB", "AD:dst CB:dst", "a:PDA=#2 a:PBC=#2 a:APD= a:CPB=", "Two triangles with equal angles. PA and PD are sides of one, and PC and PB are sides of the other."),
      Op("also", "AC and DB", "AC:dst DB:dst", "a:PAC=#2 a:PDB=#2 a:APC= a:DPB=", "△PAC and △PDB have equal angles too. This proof works as well."),
      Op("no", "the line from O to P", "OP:dst", "", "It shows how far P is from the centre, but it makes no triangle with PA, PB, PC or PD in it.")] },
    { k:"tanP", h:"join", set:"tan", o:[Op("ok", "TA and TB", "TA:dst TB:dst", "a:PTA=#2 a:PBT=#2", "Two triangles that share ∠P. The alternate segment gives another pair of equal angles."),
      Op("no", "the tangent at A", "KL:tan", "", "Two tangents make an isosceles triangle, but it leaves out PB.", P => ({ K:add2(P.A, mul2(tanT(P, "A"), .6)), L:add2(P.A, mul2(tanT(P, "A"), -.6)) })),
      Op("no", "a diameter parallel to AB", "KL:dst", "p:KL,AB", "It doesn’t touch P or T, so it tells us nothing about PT.", P => { const d = norm(sub2(P.B, P.A)); return { K:d, L:mul2(d, -1) }; })] },
    { k:"comC", h:"two", set:"two", o:[Op("ok", "the radii to A and B, from both centres", "OA:rad OB:rad PA:dst PB:dst", "t1:OA,OB t2:PA,PB", "Two pairs of equal radii, and OP is common: two congruent triangles."),
      Op("no", "the tangents at A", "KL:tan", "", "A tangent makes a right angle with a radius, but B isn’t part of it.", P => ({ K:add2(P.A, mul2(tanT(P, "A"), .7)), L:add2(P.A, mul2(tanT(P, "A"), -.7)) })),
      Op("no", "another line through A", "KL:ink", "", "It cuts both circles again, but none of its lengths or angles are known.", P => { const v = rotP(norm(sub2(P.P, P.O)), 12); return { K:add2(P.A, mul2(v, 1.1)), L:add2(P.A, mul2(v, -1.1)) }; })] },
    { k:"tou", h:"tan", set:"two", o:[Op("ok", "the common tangent at T, and OT and PT", "SU:tan:.06:.06 OT:rad PT:dst", "r:OTS r:PTS", "Two right angles, side by side at T: 90° + 90° = 180°."),
      Op("loop", "the straight line OP", "OP:ink", "", "Does it go through T? That is what we want to prove, so we can’t draw it that way."),
      Op("no", "a chord of each circle from T", "TK:ch TL:ch", "", "Chords from T can go in any direction. They tell us nothing about the centres.", P => ({ K:rotP(P.T, 100), L:add2(P.P, rotP(sub2(P.T, P.P), 152)) }))] },
    { k:"coll", h:"two", set:"two", o:[Op("ok", "the common chord AB", "AB:ink", "r:ABC r:ABD", "Each circle now has an angle in a semicircle at B: 90° + 90° = 180°."),
      Op("loop", "the straight line CD", "CD:ink", "", "Is B on it? That is what we want to prove, so we can’t use it."),
      Op("no", "the tangent at A", "KL:tan", "", "It gives a right angle at A, but nothing at B.", P => ({ K:add2(P.A, mul2(tanT(P, "A"), .7)), L:add2(P.A, mul2(tanT(P, "A"), -.7)) }))] },
    { k:"par2", h:"two", set:"two", o:[Op("ok", "the common chord AB", "AB:ink", "", "Now there are two cyclic quadrilaterals, CABE and ABFD, and they share the side AB."),
      Op("no", "the line of centres", "OP:dst", "", "It is perpendicular to AB, but it tells us nothing about C, D, E or F."),
      Op("no", "the chords CB and DB", "CB:ink DB:ink", "", "They make more triangles, but no angle at C is linked to an angle at D yet.")] },
    { k:"bisTan", h:"tan", set:"tan", o:[Op("ok", "the radius OC", "OC:rad", "r:OCD t1:OA,OC p:OC,AD", "A right angle with the tangent, so OC is parallel to AD. And △OAC is isosceles."),
      Op("also", "the chord CB", "CB:ch", "r:ACB", "∠ACB is an angle in a semicircle, and the alternate segment links ∠ACD with ∠ABC. This proof works too."),
      Op("no", "the tangent at A", "KL:tan", "", "It is perpendicular to AB, but C and D aren’t part of it.", P => ({ K:add2(P.A, mul2(tanT(P, "A"), .7)), L:add2(P.A, mul2(tanT(P, "A"), -.7)) }))] }
  ];
  /* the direction of the tangent at a named point of the circle centre O */
  const tanT = (P, n) => { const v = norm(sub2(P[n], P.O)); return [-v[1], v[0]]; };
  /* lines worth drawing: a line is worth drawing when it gives a fact we can use */
  const HAB = [["cen", "The centre?", "Join it to points on the circle. Equal radii make isosceles triangles."], ["tan", "A tangent?", "Draw the radius to the point of contact. It makes a right angle."], ["dia", "A diameter?", "Join its ends to a point on the circle. The angle there is 90°."],
    ["join", "Lines that cross, or meet outside?", "Join the ends to make similar triangles."], ["two", "Two circles that cross?", "Draw the common chord. It belongs to both."]];

  /* ---------------- which theorem? ----------------
     Each maker gives a figure, what is known (black) and what we want (pink), and the theorem that joins them — or none. */
  const ringF = (a, seg, o) => Object.assign({ pts:onR(a), lab:Object.keys(a).join(""), segs:SG(seg) }, o || {});
  /* a figure made from lengths, moved so that its circle has centre O and radius 1 */
  function unitC(P, on){
    const [A, B, C] = [...on].map(n => P[n]), a2 = dot2(A, A), b2 = dot2(B, B), c2 = dot2(C, C), d = 2 * (A[0] * (B[1] - C[1]) + B[0] * (C[1] - A[1]) + C[0] * (A[1] - B[1]));
    const o = [(a2 * (B[1] - C[1]) + b2 * (C[1] - A[1]) + c2 * (A[1] - B[1])) / d, (a2 * (C[0] - B[0]) + b2 * (A[0] - C[0]) + c2 * (B[0] - A[0])) / d], r = dist(o, A), out = { O:O0 };
    Object.keys(P).forEach(n => { out[n] = mul2(sub2(P[n], o), 1 / r); });
    return out;
  }
  const evn = (a, b) => 2 * rnd(a / 2, b / 2);
  const WH = {
    perp:() => { const w = rnd(96, 132), F = ringF({ A:270 - w / 2, B:270 + w / 2 }, "AB:ch OM:dst"), n = rnd(4, 9); F.pts.M = mid(F.pts.A, F.pts.B); F.lab = "OABM"; return { F, base:"r:OMB n:AM=" + n, want:"n:MB=?", ask:"OM ⊥ AB and AM = " + n + " cm. How long is MB?", ans:"MB = " + n + " cm", opts:["mid", "tanEq", "comC"], why:"OM comes from the centre and is perpendicular to the chord, so it bisects the chord." }; },
    cen:() => { const v = evn(100, 144), F = ringF({ A:270 - v / 2, B:270 + v / 2, C:rnd(70, 112) }, "CA:ch CB:ch OA:rad OB:rad"); F.lab = "OABC"; return { F, base:`a:AOB=${v}`, want:"a:ACB=?", lit:"c:AB-C", ask:`∠AOB = ${v}°. How large is ∠ACB?`, ans:`∠ACB = ${v / 2}°`, opts:["same", "cyc", "semi"], why:"One angle is at the centre and the other is at the circumference. Both stand on the arc AB." }; },
    semi:() => { const F = { pts:{ O:O0, A:onC(180), B:onC(0), C:onC(rnd(44, 78)) }, lab:"OABC", segs:SG("AB:dst AC:ch CB:ch") }; return { F, base:"", want:"a:ACB=?", lit:"r:ACB", ask:"AB is a diameter. How large is ∠ACB?", ans:"∠ACB = 90°", opts:["cen", "tanEq", "altS"], why:"AB is a diameter, so ∠ACB is an angle in a semicircle." }; },
    same:() => { const v = evn(76, 124), F = ringF({ A:270 - v / 2, B:270 + v / 2, C:rnd(28, 62), D:rnd(100, 146) }, "CA:ch CB:ch DA:ch DB:ch", { noO:true }); F.lab = "ABCD"; return { F, base:`a:ACB=${v / 2}`, want:"a:ADB=?", lit:"c:AB-C", ask:`∠ACB = ${v / 2}°. How large is ∠ADB?`, ans:`∠ADB = ${v / 2}°`, opts:["cen", "cyc", "altS"], why:"Both angles are at the circumference, and both stand on the arc AB." }; },
    cyc:() => { const v = evn(136, 212), a = 270 - v / 2, F = ringF({ B:a, C:a + v * (.4 + Math.random() * .2), D:a + v, A:90 + rnd(-24, 24) }, "AB:ch BC:ch CD:ch DA:ch", { noO:true }); F.lab = "ABCD"; return { F, base:`a:BAD=${v / 2}`, want:"a:BCD=?", ask:`∠BAD = ${v / 2}°. How large is ∠BCD?`, ans:`∠BCD = ${180 - v / 2}°`, opts:["same", "ext", "cen"], why:"All four corners are on the circle, and the two angles are opposite each other." }; },
    ext:() => { const v = evn(136, 208), a = 270 - v / 2, F = ringF({ C:a + Math.round(v * .38), D:a + v, A:90 + rnd(-20, 24), B:a }, "AB:ch BC:ch CD:ch DA:ch DE:ink", { noO:true }), P = F.pts; P.E = add2(P.D, mul2(norm(sub2(P.D, P.C)), .6)); F.lab = "ABCDE"; const w = Math.round(angB(P.B, P.A, P.C)); return Math.abs(angB(P.B, P.A, P.C) - w) > .01 ? null : { F, base:`a:ABC=${w}`, want:"a:ADE=?", ask:`∠ABC = ${w}°. How large is ∠ADE?`, ans:`∠ADE = ${w}°`, opts:["cyc", "same", "altS"], why:"CD is extended to E, so ∠ADE is an exterior angle of the cyclic quadrilateral. ∠ABC is at the opposite corner." }; },
    tanEq:() => { const h = rnd(54, 62), n = rnd(6, 12), F = { pts:{ O:O0, A:onC(h), B:onC(-h), P:[1 / cosD(h), 0] }, lab:"OABP", segs:SG("PA:tan:0:.24 PB:tan:0:.24") }; return { F, base:"n:PA=" + n, want:"n:PB=?", ask:"PA and PB are tangents, and PA = " + n + " cm. How long is PB?", ans:"PB = " + n + " cm", opts:["perp", "tanP", "tou"], why:"PA and PB are the two tangents from the same point, P." }; },
    altS:() => { const v = rnd(50, 72), F = ringF({ A:270, B:270 + 2 * v, C:rnd(146, 172) }, "ST:tan:.12:.12 AB:ch BC:ch CA:ch", { noO:true }), P = F.pts; P.T = [1.2, -1]; P.S = [-1.2, -1]; F.lab = "ABCST"; return { F, base:`a:TAB=${v}`, want:"a:ACB=?", ask:`SAT is a tangent, and ∠TAB = ${v}°. How large is ∠ACB?`, ans:`∠ACB = ${v}°`, opts:["same", "tanEq", "ext"], why:"∠TAB is between a tangent and the chord AB. ∠ACB is in the alternate segment." }; },
    chP:() => { const [a, b, c, d] = pick([[3, 8, 4, 6], [4, 9, 6, 6], [4, 6, 3, 8], [4, 10, 5, 8]]), t = pick([62, 70, 78]), F = { pts:unitC({ P:O0, A:[-a, 0], B:[b, 0], C:mul2(dirV(t), -c), D:mul2(dirV(t), d) }, "ABC"), lab:"ABCDP", noO:true, segs:SG("AB:ch CD:ch") }; return { F, base:`n:PA=${a} n:PB=${b} n:PC=${c}`, want:"n:PD=?", ask:`PA = ${a} cm, PB = ${b} cm and PC = ${c} cm. How long is PD?`, ans:`PD = ${d} cm`, opts:["secP", "same", "perp"], why:"Two chords cross at P, inside the circle, so PA × PB = PC × PD." }; },
    tanP:() => { const [a, b, t] = pick([[4, 9, 6], [8, 18, 12], [9, 16, 12], [9, 25, 15]]), F = { pts:unitC({ P:O0, A:[a, 0], B:[b, 0], T:mul2(dirV(pick([-40, -46, -52])), t) }, "ABT"), lab:"ABPT", noO:true, segs:SG("PB:ink:0:.16 PT:tan:0:.24") }; return { F, base:`n:PA=${a}`, want:"n:PT=?", ask:`PT is a tangent, PA = ${a} cm and PB = ${b} cm. How long is PT?`, ans:`PT = ${t} cm`, opts:["secP", "tanEq", "altS"], why:"A tangent and a secant from the same point: PT² = PA × PB." }; },
    comC:() => { const n = rnd(6, 12), P = two({ r2:.86, d:1.24 }); P.M = [P.A[0], 0]; const F = { pts:P, lab:"OPABM", circs:[["O", 1], ["P", .86]], segs:SG("OP:ink AB:ch") }; return { F, base:"n:AM=" + n, want:"n:MB=?", ask:"O and P are the centres, and AM = " + n + " cm. How long is MB?", ans:"MB = " + n + " cm", opts:["tou", "tanEq", "equal"], why:"OP joins the centres of two circles that cross, so it bisects the common chord AB." }; },
    /* look-alikes: the theorem that comes to mind doesn't fit. ok = what does */
    tQuad:() => { const v = evn(112, 146), F = ringF({ A:270 - v / 2, B:270 + rnd(-14, 14), C:270 + v / 2 }, "OA:rad OC:rad AB:ch BC:ch"); F.lab = "OABC"; return { F, trap:"cyc", base:`a:AOC=${v}`, want:"a:ABC=?", ok:"cen", opts:["cyc", "same"], ask:`∠AOC = ${v}°. How large is ∠ABC?`, ans:`∠ABC = ${180 - v / 2}°`, lit:"c:AC-B", why:`O isn’t on the circle, so OABC isn’t a cyclic quadrilateral. ∠ABC stands on the major arc, so it is half of reflex ∠AOC: half of ${360 - v}°.` }; },
    tArc:() => { const F = ringF({ A:200, B:rnd(296, 312), C:rnd(20, 34), D:rnd(112, 128) }, "AC:ch AB:ch BD:ch DC:ch", { noO:true }), P = F.pts; F.lab = "ABCD"; const w = Math.round(angB(P.A, P.B, P.C)); return Math.abs(angB(P.A, P.B, P.C) - w) > .01 || Math.abs(angB(P.C, P.A, P.D) - w) < 7 ? null : { F, trap:"same", base:`a:BAC=${w}`, want:"a:ACD=?", ok:"none", opts:["same", "cyc", "altS"], ask:`∠BAC = ${w}°. How large is ∠ACD?`, ans:"We can’t tell. The two angles stand on different arcs.", lit:"c:BC-A c:AD-C", why:"Follow the arms of each angle. ∠BAC stands on the arc BC, and ∠ACD stands on the arc AD." }; },
    tDia:() => { const F = ringF({ A:186, B:pick([350, 352, 20, 18]), C:rnd(60, 84) }, "AB:ch AC:ch CB:ch"); F.lab = "OABC"; return { F, trap:"semi", base:"", want:"a:ACB=?", ok:"none", opts:["semi", "cen", "tanEq"], ask:"AB is a chord. How large is ∠ACB?", ans:"We can’t tell. AB isn’t a diameter.", lx:P => ({ K:mul2(P.A, -1) }), lseg:"AK:dst", why:"Look at O. A diameter goes through the centre, and AB misses it." }; },
    tTan:() => { const F = ringF({ A:262, B:evn(20, 34), C:rnd(140, 164) }, "ST:ink:.12:.12 AB:ch BC:ch CA:ch", { noO:true }), P = F.pts, g = 14, d = [cosD(-8 + g), sinD(-8 + g)]; P.T = add2(P.A, mul2(d, 1.2)); P.S = sub2(P.A, mul2(d, 1.1)); F.lab = "ABCST"; const w = Math.round(angB(P.A, P.T, P.B)); return Math.abs(angB(P.C, P.A, P.B) - w) < 7 ? null : { F, trap:"altS", base:`a:TAB=${w}`, want:"a:ACB=?", appr:true, ok:"none", opts:["altS", "ext", "tanEq"], ask:`SAT is a straight line, and ∠TAB = ${w}°. How large is ∠ACB?`, ans:"We can’t tell. ST isn’t a tangent.", lx:P => ({ K:again2(P.S, P.A, 1) }), ldot:"AK", why:"The alternate segment needs a tangent. Follow ST: it goes inside the circle and cuts it again." }; }
  };
  const WHK = ["perp", "cen", "semi", "same", "cyc", "ext", "tanEq", "altS", "chP", "tanP", "comC"], TRAPS = ["tQuad", "tArc", "tDia", "tTan"];

  /* ---------------- spot the flaw ----------------
     lv: 1 a wrong reason · 2 a wrong line · 3 something we can't say · 4 (Spicy) a circular argument: the proof uses what it is
     meant to prove, or a theorem whose own proof rests on it. at = the line with the flaw (from 1). fx = the lines put right. */
  const Rw = (s, r, p, mk) => ({ s, r:r || "", p:p || {}, mk:mk || "" });
  const FLAW = [
    { lv:1, k:"tanEq", at:1, bad:Rw("∠OAP = ∠OBP = 90°", "semi", null, "r:OAP r:OBP"), why:"There is no diameter here. The angles are 90°, but because each one is between a tangent and the radius to its point of contact." },
    { lv:1, k:"ext", at:1, bad:Rw("∠ABC + ∠ADC = 180°", "same", { arc:"AC" }, "a:ABC= a:ADC="), why:"B and D are on different sides of AC, so these angles stand on different arcs. They add to 180° because they are opposite angles of a cyclic quadrilateral." },
    { lv:1, k:"chP", at:1, bad:Rw("∠APD = ∠CPB", "same", { arc:"AC" }, "a:APD= a:CPB="), why:"P isn’t on the circle, so these aren’t angles at the circumference. They are vertically opposite." },
    { lv:1, k:"tanP", at:2, bad:Rw("∠PTA = ∠PBT", "same", { arc:"TA" }, "a:PTA=#2 a:PBT=#2"), why:"One arm of ∠PTA is a tangent, not a chord. This is the angle in the alternate segment." },
    { lv:1, k:"parCh", at:1, bad:Rw("∠BAC = {x}", "same", { arc:"AD" }, "a:BAC=x"), why:"∠BAC stands on the arc BC, and ∠ACD stands on the arc AD. They are equal because AB ∥ DC: they are alternate angles." },
    { lv:2, k:"same", at:1, bad:Rw("∠ACB = 2 × ∠AOB", "cen", null, "a:ACB= s:CA s:CB"), why:"It is the wrong way round. The angle at the centre is the larger one: ∠AOB = 2 × ∠ACB." },
    { lv:2, k:"cyc", at:3, bad:Rw("{2x+2y} = 180°", "point"), why:"The two angles at O go all the way round, so they add to 360°. With 180° the last line would be x + y = 90°." , last:"{x+y} = 90°, so ∠BAD + ∠BCD = 90°" },
    { lv:2, k:"tanEq", at:4, bad:Rw("△OAP ≡ △OPB", "RHS", null, "f:OAP,OBP"), why:"The letters don’t match. The right angles are at A and B, so A goes with B, and P goes with P: △OAP ≡ △OBP. Matching sides are read from the order of the letters." },
    { lv:2, k:"secP", at:5, bad:Rw("PA × AB = PC × CD", "", null, "s:AB s:CD"), why:"Line 4 has PA, PC, PD and PB. Every length starts at P, so the whole lengths PB and PD belong here, not AB and CD." },
    { lv:2, k:"altS", at:2, bad:Rw("∠DAB = {x}", "", null, "a:DAB=x*1.2"), why:"∠DAB and ∠TAB make the right angle ∠DAT together, so ∠DAB = 90° − x." },
    { lv:3, k:"perp", way:0, own:{ lines:[Rw("OA = OB", "rad", null, "t1:OA,OB s:OA s:OB"), Rw("OM = OM", "com", null, "s:OM"), Rw("△OMA ≡ △OMB", "SSS", null, "f:OMA,OMB"), Rw("AM = MB", "mS", null, "t2:AM,MB")] }, at:3, why:"SSS needs three pairs of sides, and we have only two. The third pair is AM and MB, and that is what we want to prove. The right angles at M haven’t been used.", fx:[[3, Rw("∠OMA = ∠OMB = 90°, so △OMA ≡ △OMB", "RHS", null, "r:OMA r:OMB f:OMA,OMB")]] },
    { lv:3, k:"bisCh", own:{ lines:[Rw("AB = AD", "given", null, "s:AB s:AD"), Rw("∠ABC = ∠ADC = 90°", "semi", null, "r:ABC r:ADC"), Rw("AC = AC", "com", null, "s:AC"), Rw("△ABC ≡ △ADC", "RHS", null, "f:ABC,ADC"), Rw("∠ACB = ∠ACD", "mA", null, "a:ACB= a:ACD=")] }, at:2, why:"Nobody said that AC is a diameter. ∠ABC and ∠ADC add to 180°, but they don’t have to be 90° each.", fxT:"Use equal angles instead: ∠ABD = ∠ADB, and then angles standing on the same arc.", fxAll:"bisCh" },
    { lv:3, k:"cenQ", own:{ fig:"cenQ", given:"A, B and C are on the circle, centre O.", prove:"∠ABC = 180° − ½ × ∠AOC", draw:"", lines:[Rw("OABC is a quadrilateral", "", null, "s:OA s:AB s:BC s:OC"), Rw("∠AOC + ∠ABC = 180°", "cyc", { q:"OABC" }, "a:AOC= a:ABC="), Rw("∠ABC = 180° − ∠AOC", "", null, "a:ABC=")] }, at:2, why:"O is the centre. It isn’t on the circle, so OABC isn’t a cyclic quadrilateral.",
      fxD:"DA:ch DC:ch", fxL:"D", fx:[[1, Rw("Take D on the major arc. ∠ADC = ½ × ∠AOC", "cen", null, "a:ADC= a:AOC=")], [2, Rw("∠ABC + ∠ADC = 180°", "cyc", { q:"ABCD" }, "a:ABC= a:ADC=")], [3, Rw("∠ABC = 180° − ½ × ∠AOC", "", null, "a:ABC=")]] },
    { lv:3, k:"tanEq", own:{ lines:[Rw("OA = OB", "rad", null, "t1:OA,OB"), Rw("OP = OP", "com", null, "s:OP"), Rw("∠APO = ∠BPO", "mA", null, "a:APO= a:BPO="), Rw("△OAP ≡ △OBP", "SAS", null, "f:OAP,OBP"), Rw("PA = PB", "mS", null, "t2:PA,PB")] }, at:3, why:"“Matching angles of congruent triangles” comes after we know that the triangles are congruent. Here it is used to show that they are.", fx:[[3, Rw("∠OAP = ∠OBP = 90°", "tanR", null, "r:OAP r:OBP")], [4, Rw("△OAP ≡ △OBP", "RHS", null, "f:OAP,OBP")]] },
    { lv:3, k:"tan2", own:{ lines:[Rw("PA = PB", "tanEq", null, "t1:PA,PB s:PA s:PB"), Rw("PA = AB", "look", null, "s:PA s:AB"), Rw("∠APB = ∠PAB = 60°", "", null, "a:APB=60 a:PAB=60 f:PAB"), Rw("∠OAB = 90° − 60° = 30°", "tanR", null, "a:OAB=30"), Rw("∠APB = 2 × ∠OAB", "", null, "")] }, st:{ x:32 }, chain:true, at:2, why:"It looks equal, but nobody told us. It is true for only one position of P. Move P, and △PAB isn’t equilateral any more.", fxT:"Use x in place of 30°, so that the proof works for every position of P.", fxAll:"tan2" },
    { lv:4, k:"same", uses:"altS", own:{ draw:"KL:tan", dp:P => ({ K:add2(P.A, mul2(tanT(P, "A"), -.85)), L:add2(P.A, mul2(tanT(P, "A"), .85)) }), dl:"L", say:"Draw the tangent at A, and mark L on it.", lines:[Rw("∠LAB = ∠ACB", "altS", null, "a:LAB= a:ACB="), Rw("∠LAB = ∠ADB", "altS", null, "a:LAB= a:ADB="), Rw("∠ACB = ∠ADB", "", null, "a:ACB= a:ADB=")] }, at:1, why:"The angle in the alternate segment is theorem 10. We proved it with angles standing on the same arc, theorem 6. That is the one we are proving here." },
    { lv:4, k:"cyc", uses:"ext", own:{ draw:"DE:ink", dp:P => ({ E:add2(P.D, mul2(norm(sub2(P.D, P.C)), .62)) }), dl:"E", say:"Extend CD to E.", prove:"∠ABC + ∠ADC = 180°", lines:[Rw("∠ADE = ∠ABC", "ext", { q:"ABCD" }, "a:ADE= a:ABC="), Rw("∠ADE + ∠ADC = 180°", "line", null, "a:ADE= a:ADC="), Rw("∠ABC + ∠ADC = 180°", "", null, "a:ABC= a:ADC=")] }, at:1, why:"The exterior angle is theorem 8. We proved it with opposite angles of a cyclic quadrilateral, theorem 7. That is the one we are proving here." },
    { lv:4, k:"altS", uses:"tanP", fig:"tanP", own:{ given:"PT is a tangent, touching the circle at T. A secant from P cuts the circle at A and B.", prove:"∠PTA = ∠PBT", draw:"TA:dst TB:dst", say:"Join TA and TB.", lines:[Rw("PT² = PA × PB", "tanP", null, "s:PT s:PB"), Rw("PA/PT = PT/PB", "", null, "s:PA s:PT s:PB"), Rw("∠APT = ∠TPB", "comA", null, "a:APT=*1.5"), Rw("△PAT ~ △PTB", "SAS", null, "f:PAT,PTB"), Rw("∠PTA = ∠PBT", "mAs", null, "a:PTA=#2 a:PBT=#2")] }, at:1, why:"The tangent and secant rule is theorem 15. We proved it with the angle in the alternate segment, theorem 10. That is the one we are proving here." },
    { lv:4, k:"cen", uses:"altS", own:{ draw:"KL:tan AB:ink", dp:P => ({ K:add2(P.A, mul2(tanT(P, "A"), -.85)), L:add2(P.A, mul2(tanT(P, "A"), .85)) }), dl:"L", say:"Draw the tangent at A, and mark L on it. Join AB. Let ∠LAB = x.", dmk:"a:LAB=x", lines:[Rw("∠ACB = {x}", "altS", null, "a:ACB=x"), Rw("∠OAB = {90-x}", "tanR", null, "a:OAB=90-x"), Rw("∠AOB = {2x}", "tri", { tri:"OAB" }, "a:AOB=2x t1:OA,OB"), Rw("∠AOB = 2 × ∠ACB", "", null, "")] }, at:1, why:"The angle in the alternate segment is theorem 10. We proved it with theorem 6, and theorem 6 with the angle at the centre, theorem 4. That is the one we are proving here." },
    { lv:4, k:"perp", uses:"perp", own:{ lines:[Rw("OA = OB", "rad", null, "t1:OA,OB s:OA s:OB"), Rw("AM = MB", "perp", null, "t2:AM,MB s:AM s:MB"), Rw("OM = OM", "com", null, "s:OM"), Rw("△OMA ≡ △OMB", "SSS", null, "f:OMA,OMB"), Rw("AM = MB", "mS", null, "t2:AM,MB")] }, at:2, why:"Line 2 is what we want to prove, and its reason is the theorem itself. A proof can’t use its own answer." }
  ];
  FLAW.forEach((f, i) => { f.i = i; });
  const LVN = { 1:"a wrong reason", 2:"a wrong line", 3:"something we can’t say", 4:"a circular argument" };
  /* the lines of a proof with a flaw: [{ s, r, p, mk }], and the same proof put right */
  function flawLines(f){
    const P = PRO[f.k], w = P && P.way[f.way || 0], asR = l => Rw(l.s, l.by[0].r, l.by[0].p, l.mk);
    let bad;
    if(f.own && f.own.lines) bad = f.own.lines.slice();
    else { const L = w.L.filter(l => !l.opt); bad = f.lines ? f.lines.map(id => id === 0 ? f.bad : asR(w.by[id])) : L.map((l, i) => i === f.at - 1 ? f.bad : asR(l)); if(f.last) bad[bad.length - 1] = Rw(f.last); }
    let good = bad.slice(), ch = [];
    if(f.fx) f.fx.forEach(([n, r]) => { good[n - 1] = r; ch.push(n); });
    else if(f.fxAll){ good = w.L.filter(l => !l.opt).map(asR); ch = good.map((l, i) => i + 1); }
    else if(f.bad && !f.lines){ const L = w.L.filter(l => !l.opt); good = L.map(asR); ch = [f.at]; if(f.last) ch.push(L.length); }
    return { bad, good, ch };
  }

  /* =====================================================================
     THE QUESTIONS
     ===================================================================== */
  /* figures that are much wider than they are tall stay level; the others may be turned */
  const LEVEL = ["tanEq", "secP", "tanP", "comC", "tou", "tan2", "coll", "par2", "comTan"];
  const even2 = x => 2 * Math.round(x / 2);
  /* a figure's state, a little different each time, turned and flipped */
  function newZ(k, plain){
    const F = FIG[k], z = { st:F.st(), rot:0, flip:false };
    if(plain) return z;
    z.flip = Math.random() < .5;
    if(!LEVEL.includes(k)) z.rot = pick(k === "ptpc" || k === "bisTan" ? [0, 0, 8, -8] : k === "altS" || k === "tanPar" ? [0, 0, 180, 12, -14] : [0, 0, 14, -14, 180, 166]);
    for(let i = 0; i < 60; i++){
      const st = F.st(), j = () => rnd(-3, 3) * 2;
      if(k === "tanPar"){ st.w = even2(rnd(112, 144)); } else if(k === "parCh"){ st.u = rnd(20, 34) * 2; st.l = rnd(21, 34) * 2; } else if(k === "bisCh"){ st.w = even2(rnd(64, 104)); st.C += j(); }
      else if(k === "tan2") st.x = rnd(25, 40); else if(k === "bisTan") st.C = even2(rnd(44, 88)); else if(k === "ptpc"){ st.B = pick([302, 306, 310, 314]); }
      else if(k === "coll" || k === "comC"){ st.r2 = pick(k === "coll" ? [.8, .86, .92] : [1.24, 1.16, .84]); st.d = k === "coll" ? pick([1.16, 1.22, 1.28]) : st.r2 > 1 ? 1.72 : 1.3; }
      else if(k === "tou") st.r2 = pick([.62, .7, .8]); else if(k === "par2"){ st.h = rnd(6, 16); st.k = -rnd(4, 14); } else if(k === "quad4"){ do { st.t = shuffle(pick([[4, 6, 3, 5], [5, 7, 4, 6], [3, 7, 4, 5]])); } while(st.t[0] + st.t[1] === st.t[2] + st.t[3] || st.t[1] + st.t[2] === st.t[3] + st.t[0]); st.h = pick([250, 262, 240]); }
      else if(k === "comTan"){ [st.a, st.b] = pick([[4, 9], [8, 18], [5, 20]]); }
      else if(k === "secP"){ st.h = rnd(14, 20); st.k = -rnd(11, 18); } else if(k === "tanP") st.h = rnd(8, 16); else if(k === "tanEq") st.p = [pick([1.86, 1.96, 2.06]), 0];
      else Object.keys(st).forEach(n => { if(typeof st[n] === "number") st[n] += j(); });
      if(F.ok(st) && clearFig(F, { st, rot:0, flip:false })){ z.st = st; break; }
    }
    return z;
  }
  /* turn one line until the angle that is called x is a whole number of degrees */
  function wholeX(k, z){
    const L = PRO[k].let; if(!L) return null;
    const F = FIG[PRO[k].way[0].fig], m = n => { const P = figPts(F, z), a = L[n]; return angB(P[a[1]], P[a[0]], P[a[2]]); };
    if(k === "par2"){ const goal = Math.round(m("x")), f = v => { z.st.k = v; return m("x") - goal; }; let lo = z.st.k - 1.5, hi = z.st.k + 1.5; if(f(lo) * f(hi) < 0) for(let i = 0; i < 60; i++){ const c = (lo + hi) / 2; if(f(lo) * f(c) <= 0) hi = c; else lo = c; } z.st.k = (lo + hi) / 2; }
    const out = {}; Object.keys(L).forEach(n => { out[n] = Math.round(m(n) * 2) / 2; }); return out;
  }
  /* the numbers of a problem whose lengths are known */
  function numRows(k, z){
    const P = PRO[k];
    if(k === "quad4"){ const [a, b, c, d] = z.st.t, pr = (V, x, y, n) => [`${V}${x} = ${n}, so ${V}${y} = ${n}`, "tanEq", `n:${V}${x}=${n} n:${V}${y}=${n}`]; return [pr("A", "P", "S", a), pr("B", "P", "Q", b), pr("C", "Q", "R", c), pr("D", "R", "S", d), [`AB + CD = ${a + b} + ${c + d} = ${a + b + c + d} | BC + DA = ${b + c} + ${a + d} = ${a + b + c + d}`, "", ""]]; }
    if(k === "comTan"){ const { a, b } = z.st, s = Math.sqrt(a * b); return [[`PA = ${a} and PB = ${b}`, "given", `n:PA=${a}`], [`PS² = ${a} × ${b} = ${a * b}, so PS = ${s}`, "tanP", `n:PS=${s}`], [`PT² = ${a} × ${b} = ${a * b}, so PT = ${s}`, "tanP", `n:PT=${s}`]]; }
    return null;
  }
  /* four quick questions and one look-alike */
  function makeWhich(){
    const L = shuffle(WHK).slice(0, 4).map(k => ({ k })); L.splice(rnd(1, 4), 0, { k:pick(TRAPS) });
    return L.map(o => {
      let d = null; for(let i = 0; i < 400 && !d; i++) d = WH[o.k]();
      const ok = d.ok || o.k, opts = shuffle((ok === "none" ? d.opts : [ok].concat(d.opts.slice(0, 2))).map(r => [r, RS[r].t])).concat([["none", "none of these: we can’t tell"]]);
      const lvl = ["tanEq", "tanP", "comC"].includes(o.k) || !!d.trap && o.k === "tTan";
      return Object.assign(d, { k:o.k, ok, opts, z:{ rot:lvl ? 0 : pick([0, 90, 180, 200, -24, 30]), flip:Math.random() < .5 } });
    });
  }
  const pool = (tab, set) => tab === 1 ? DRAW.map((d, i) => i).filter(i => set.t1k === "mix" || DRAW[i].set === set.t1k) : tab === 4 ? RIDERS.filter(k => set.t4k === "mix" || PRO[k].set === set.t4k) : tab === 5 ? FLAW.map((f, i) => i).filter(i => set.t5k === "mix" || String(FLAW[i].lv) === set.t5k) : [];
  const proofQ = (k, w, plain) => ({ tab:PRO[k].rid ? 4 : 2, k, w:w || 0, z:newZ(PRO[k].way[w || 0].fig, plain) });
  const drawQ = (i, plain) => ({ tab:1, i, z:newZ(PRO[DRAW[i].k].fig, plain) });
  const flawQ = (i, plain) => { const f = FLAW[i]; const z = newZ(f.fig || (f.own && f.own.fig) || PRO[f.k].way[f.way || 0].fig, plain); if(f.st) z.st = Object.assign(z.st, f.st); return { tab:5, i, z }; };
  /* the last few are not asked again straight away */
  const SEEN = { 1:[], 4:[], 5:[] };
  function fresh(tab, L){ let P = L.filter(x => !SEEN[tab].includes(x)); if(!P.length){ SEEN[tab] = SEEN[tab].slice(-1); P = L.filter(x => !SEEN[tab].includes(x)); } const x = pick(P.length ? P : L); SEEN[tab].push(x); if(SEEN[tab].length > 6) SEEN[tab].shift(); return x; }
  function makeQ(tab, set){
    if(tab === 1) return drawQ(fresh(1, pool(1, set)));
    if(tab === 2){ if(set.t2k !== "order") return proofQ(set.t2k, S.q && S.q.tab === 2 && S.q.k === set.t2k ? (S.q.w + 1) % PRO[set.t2k].way.length : 0); const now = S.q && S.q.tab === 2 ? THK[S.q.k].n : 0; return proofQ(THEOREMS[now % THEOREMS.length], 0); }
    if(tab === 3) return { tab:3, items:makeWhich() };
    if(tab === 4) return proofQ(fresh(4, pool(4, set)), 0);
    /* one of each, from Sweet to Spicy, and round again */
    const now = S.q && S.q.tab === 5 ? FLAW[S.q.i].lv : 0, lv = now % 4 + 1;
    return flawQ(fresh(5, set.t5k === "mix" ? pool(5, set).filter(i => FLAW[i].lv === lv) : pool(5, set)));
  }
  const DEFQ = {
    1:() => drawQ(S.set.t1k === "mix" ? 1 : pool(1, S.set)[0], true),
    2:() => proofQ(S.set.t2k === "order" ? "perp" : S.set.t2k, 0, true),
    3:() => ({ tab:3, items:makeWhich() }),
    4:() => proofQ(S.set.t4k === "mix" ? "tanPar" : pool(4, S.set)[0], 0, true),
    5:() => flawQ(S.set.t5k === "mix" ? 0 : pool(5, S.set)[0], true)
  };
  const qSig = q => !q ? "" : JSON.stringify(q.tab === 3 ? q.items.map(i => i.k + i.ask) : [q.tab, q.i, q.k, q.w, q.z]);
  /* everything a question works with */
  function derive(q){
    const R = { tab:q.tab };
    if(q.tab === 1){ R.D = DRAW[q.i]; R.P = PRO[R.D.k]; R.w = R.P.way[0]; R.F = FIG[R.P.fig]; R.given = R.P.given; R.prove = R.P.prove; }
    if(q.tab === 2 || q.tab === 4){ R.P = PRO[q.k]; R.w = R.P.way[q.w]; R.F = FIG[R.w.fig]; R.given = R.P.given; R.prove = R.P.prove; if(q.tab === 4){ R.vals = wholeX(q.k, q.z); R.num = R.vals ? null : numRows(q.k, q.z); } }
    if(q.tab === 5){
      const f = FLAW[q.i], o = f.own || {}, P = PRO[f.k]; R.f = f; R.P = P; R.w = P ? P.way[f.way || 0] : null; R.F = FIG[f.fig || o.fig || R.w.fig]; R.given = o.given || P.given; R.prove = o.prove || P.prove; Object.assign(R, flawLines(f));
      R.dseg = SG(o.draw != null ? o.draw : f.own && f.own.fig ? "" : R.w.draw); R.dp = o.dp || null; R.dl = o.dl != null ? o.dl : o.draw != null ? (P && o.draw === R.w.draw ? R.w.lab || "" : /U:/.test(o.draw) ? "S" : "") : R.w && R.w.lab || ""; R.say = o.say != null ? o.say : o.fig ? "" : R.w.say; R.dmk = o.dmk != null ? o.dmk : o.lines ? "" : R.w.dmk || "";
      if(f.fxAll){ R.dmkF = PRO[f.fxAll].way[0].dmk; }
    }
    return R;
  }

  /* =====================================================================
     STATE AND SETTINGS
     ===================================================================== */
  const TABS = [1, 2, 3, 4, 5];
  const S = { set:{ tab:1, t1k:"mix", t2k:"order", t4k:"mix", t5k:"mix", pred:true, lock:true, num:true },
    q:null, R:null, step:0, pr:1, tw:null, votes:{}, live:null, drag:null, bld:null, tr:null };
  const save = () => {};
  function setTab(t){ S.set.tab = t; }
  const HIDE = (k, s) => HOOK.hide(k, s);

  /* =====================================================================
     THE STEPS
     A step may carry: ask = { q, opts:[[value, words]], ok } (chips on the board; the class chooses), say = a statement
     beside the picture, side = a card beside the picture, from = the step whose choice the tip should mention, and what the
     picture shows: on = the lines of the proof in force, cur = the newest, d = the construction is drawn, vals = numbers for x and y.
     ===================================================================== */
  let ST = [], IDX = {}, WL = [];
  const lastStep = () => ST.length - 1;
  const atS = (k, id) => IDX[id] != null && k >= IDX[id];
  const isS = (k, id) => IDX[id] != null && k === IDX[id];
  const WHY = r => ` <span class="why">(${NB(r)})</span>`;
  const UN = u => u === "°" || u === "" ? u : `<span class="un">${u}</span>`;
  const rTxt = (r, p, v) => NB(PLN(reasonText(r, p), v));
  /* a line of a proof: a long one may break before "so" or "and", never inside the maths */
  const PARTS = (s, v) => { const L = s.split(/ (?=so (?:∠|OP|OM|AC|OC|[A-Z]{2}[ ²]))| (?=and (?:∠|[A-Z]{2} ))/); return L.length < 2 ? MH(s, v) : L.map(x => { const m = x.match(/^(so|and) (.*)$/); return `<span class="prt">${m ? `<span class="wd">${m[1]}</span> ${MH(m[2], v)}` : MH(x, v)}</span>`; }).join(" "); };
  const lineH = (s, r, p, v) => PARTS(s, v) + (r ? WHY(rTxt(r, p, v)) : "");
  const full = (r, s) => r ? RS[r].full : s || "";
  const thName = k => `theorem ${THK[k].n}`;
  const listAnd = L => L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " and " + L[L.length - 1];
  const dot = s => /[.?!]$/.test(s) ? s : s + ".";
  function buildSteps(){
    const st = [], set = S.set, q = S.q;
    const add = (id, t, tip, o) => st.push(Object.assign({ id, t, tip:HIDE("tip:" + id, NB(tip)), w:[] }, o || {}));
    add("card", "The question", "");
    [null, stepsDraw, stepsProve, stepsWhich, stepsProve, stepsFlaw][q.tab](add, S.R, set);
    ST = st; IDX = {}; ST.forEach((s, i) => { IDX[s.id] = i; });
    buildWL();
  }
  /* the rows of the proof beside the board. While the class writes it, its rows are the ones the class has written */
  function buildWL(){
    WL = [];
    ST.forEach((s, i) => (s.w || []).forEach(x => { const l = Object.assign({ s:i }, typeof x === "string" ? { h:x } : x); if(l.h) l.h = HIDE("w:" + s.id, l.h); WL.push(l); }));
    if(IDX.build != null){
      const w = S.R.w, have = S.bld ? S.bld.have : [], rest = restOf(w, have.map(h => h.id));
      const row = (id, r, p, s) => ({ s, id, h:lineH(w.by[id].s, r, p), ans:id === w.goal });
      have.forEach(h => WL.push(row(h.id, h.r, h.p, IDX.build)));
      rest.forEach(id => { const b = w.by[id].by[0]; WL.push(row(id, b.r, b.p, IDX.build + 1)); });
      let n = 0; WL.forEach(l => { if(l.id) l.h = `<span class="pfN">${++n}</span>` + l.h; });
      WL.sort((a, b) => a.s - b.s);
      /* a long proof has the panel to itself: the lines with numbers are put away once the class starts to write */
      if(WL.filter(l => l.soft).length + n > 8) WL.forEach(l => { if(l.soft) l.till = IDX.build; });
    }
  }
  /* what is still to be written: the lines the proof needs, in the order of the model proof */
  function restOf(w, have){
    const need = new Set(), add = id => { if(have.includes(id) || need.has(id)) return; need.add(id); const L = w.by[id], b = L.by.map(z => [z, z.need.filter(n => !have.includes(n)).length]).sort((a, c) => a[1] - c[1])[0][0]; b.need.forEach(add); };
    add(w.goal);
    return w.L.filter(l => need.has(l.id)).map(l => l.id);
  }
  const bldDone = () => !!(S.bld && S.R.w && S.bld.have.some(h => h.id === S.R.w.goal));
  const taskH = R => `<div class="taskW">${NB(MH2(R.given))}</div><div class="taskA">Prove that ${NB(MH2(R.prove))}.</div>`;
  /* a sentence with maths in it (the words stay in the page's own type) */
  const MH2 = (s, v) => PLN(s, v).replace(/∠([A-Z]{1,3})/g, (m, a) => ANG(a)).replace(/△([A-Z]{3})/g, (m, a) => TRI(a)).replace(/(^|[^A-Za-z>])([xy])(?![A-Za-z<])/g, (m, a, b) => a + LV(b));

  /* ---------------- tab 1: what should I draw in? ---------------- */
  function stepsDraw(add, R, set){
    const D = R.D, oks = D.o.filter(o => o.v === "ok" || o.v === "also"), ok = D.o.find(o => o.v === "ok");
    add("given", "What we know", "What do we know, and what do we want to prove? Which facts could we use if there were one more line?", { dur:700, task:true, w:[SENT("Given: " + R.given), SENT(`<b>Prove:</b> ${MH2(R.prove)}`)] });
    if(set.pred) add("try", "Try a line", `Choose a line to draw in, and see what it gives.${oks.length > 1 ? " There is more than one good answer here." : ""}`, { dur:500, side:sideTry, tryIt:true });
    add("right", "A line that helps", "Which of these facts would you use first? What would you still need?", { dur:1300, opt:D.o.indexOf(ok), say:{ t:`Draw in ${ok.t}. ${ok.say}` }, w:[SENT(`<b>Draw in</b> ${ok.t}`)] });
    add("hab", "Lines worth drawing", "A line is worth drawing when it gives you a fact you can use. Which of these did we use here?", { dur:800, opt:D.o.indexOf(ok), side:sideHab, w:[{ sent:"<b>And then the proof:</b>" }].concat(R.w.L.filter(l => !l.opt).map((l, i) => ({ h:`<span class="pfN">${i + 1}</span>` + lineH(l.s, l.by[0].r, l.by[0].p), ans:l.id === R.w.goal }))) });
  }
  /* ---------------- tabs 2 and 4: prove it ---------------- */
  function stepsProve(add, R, set){
    const P = R.P, w = R.w, rid = !!P.rid, L = restOf(w, []), F = R.F, v = R.vals;
    add("given", "What we know", rid ? "What do we know, and what do we want to prove? Which theorems could join them?" : `Theorem ${THK[P.th].n}. What do we know, and what do we want to prove?`, { dur:700, task:true, w:[SENT("Given: " + R.given), SENT(`<b>Prove:</b> ${MH2(R.prove)}`)] });
    const sayD = w.say.replace(/Let .*$/, "").trim(), hasLet = /Let /.test(w.say);
    if(w.dseg.length || !rid) add("draw", w.dseg.length ? "Draw it in" : "Nothing to draw", w.dseg.length ? "What can we say now that we couldn’t say before?" : "Look at what is there already. What can we say about it?", { dur:1400, d:1, dm:!rid, say:{ t:PLN(rid ? sayD : w.say), h:w.dseg.length ? "Draw it in" : "Nothing to draw" }, w:[SENT(MH2(rid ? sayD : w.say))] });
    if(rid && set.num && (v || R.num)){
      const rows = v ? w.L.filter(l => !l.opt && /\{/.test(l.s)).map(l => ({ s:l.s, r:l.nr || l.by[0].r, p:l.by[0].p, id:l.id, nt:l.nt })) : R.num.map((r, i) => ({ s:r[0], r:r[1], p:{}, mk:r[2], id:"n" + i }));
      if(v) add("start", "Start with a number", "Which other angles can we find? A number shows the way through the figure.", { dur:900, say:{ h:"Try a number first", t:PLN((w.say.match(/Let .*$/) || [""])[0], v) }, d:1, dm:1, vals:v, w:[{ sent:`<b>With a number:</b> ${MH2((w.say.match(/Let .*$/) || [""])[0].replace(/^Let /, "").replace(/\.$/, ""), v)}`, soft:true }] });
      rows.forEach((r, i) => add("n" + i, v ? "Find another angle" : i ? "Find another length" : "Start with numbers", i === rows.length - 1 ? "Now we have them all. Do you think it always works like this?" : v ? "Which angle could we find next?" : "What could we find next?", { dur:1100, d:1, dm:1, vals:v || {}, nums:rows.slice(0, i + 1), numCur:i, say:{ h:r.s.split(" | ").map(x => MH(x, v)).join("<br>"), t:full(r.r, r.nt) || "It works for these numbers." }, w:r.s.split(" | ").map(x => ({ h:lineH(x, r.r, r.p, v), soft:true })) }));
      if(set.pred) add("one", "Is that a proof?", `It works here. Does that prove it for ${P.every}? Choose.`, { dur:500, d:1, dm:1, vals:v || {}, nums:rows, ask:{ q:"Is one example a proof?", opts:[["yes", "yes: it worked"], ["no", "no: the next one could be different"]], ok:"no" } });
      add("let", v ? "Now use a letter" : "Now without numbers", (v ? `The number showed the way. Now put ${v.y != null ? "x and y in their places" : "x in its place"}, so that every line is true for ${P.every}.` : `The numbers showed the way. Now take them away, so that every line is true for ${P.every}.`), { dur:1300, from:"one", d:1, dm:1, say:{ h:cap(`for ${P.every}`), t:hasLet ? (w.say.match(/Let .*$/) || [""])[0] : w.say }, w:[SENT(`<b>For ${P.every}:</b> ${MH2(hasLet ? (w.say.match(/Let .*$/) || [""])[0] : w.say)}`)] });
    } else if(rid && (hasLet || !w.dseg.length)) add("let", "Start the proof", PLN(hasLet ? w.say.match(/Let .*$/)[0] : w.say), { dur:900, d:1, dm:1, say:{ h:cap(`for ${P.every}`), t:PLN(hasLet ? w.say.match(/Let .*$/)[0] : w.say) }, w:[SENT(MH2(hasLet ? w.say.match(/Let .*$/)[0] : w.say))] });
    if(set.pred) add("build", "Write the proof", "Choose a line we can write now, then say why it is true. A line may use only what is already in the proof.", { dur:600, d:1, dm:1, live:true, side:sideBuild });
    else L.forEach((id, i) => { const l = w.by[id], b = l.by[0]; add("l" + i, id === w.goal ? "So it is proved" : `Line ${i + 1}`, id === w.goal ? "That is what we wanted to prove. Which lines did it need?" : "What can we say next? Why?", { dur:1100, say:{ h:MH(l.s), t:b.r ? full(b.r) : l.nt || (i ? "Put the lines above together." : "Read it from the figure.") }, d:1, dm:1, on:L.slice(0, i + 1), cur:id, w:[{ h:`<span class="pfN">${i + 1}</span>` + lineH(l.s, b.r, b.p), ans:id === w.goal }] }); });
    add("done", rid ? "Proved" : `Theorem ${THK[P.th].n} is proved`, rid ? `${dot(cap(R.prove))} It is true for ${P.every}, because no line used a number.` : `${THK[P.th].full} ${TH.some(x => x.use.includes(P.th)) ? "Which theorems can use it now?" : "What kind of problem would you use it for?"}`, { dur:900, d:1, dm:1, on:L, side:sideDone });
    if(F.mv) add("live", "Your turn: move the points", "Drag a point with a ring. The sizes change, but the proof doesn’t: no line depends on them.", { dur:900, d:1, on:[], side:sideLive });
  }
  /* ---------------- tab 3: which theorem? ---------------- */
  function stepsWhich(add, R, set){
    const L = S.q.items, n = L.length;
    L.forEach((x, i) => {
      add("n" + i, `Question ${i + 1} of ${n}`, `${x.ask} Which theorem tells us? Choose.`, { dur:700, it:i, ask:{ q:`${x.ask} Which theorem?`, opts:x.opts, ok:x.ok } });
      add("a" + i, x.ok === "none" ? "We can’t tell" : THK[x.ok].t, x.why, { dur:900, it:i, an:1, from:"n" + i, say:{ h:x.ok === "none" ? "None of them fits" : MH(x.ans), t:x.ok === "none" ? x.why : THK[x.ok].full }, w:[x.ok === "none" ? { sent:`<span class="pfN">${i + 1}</span>${MH2(x.ans)}`, trap:true } : { h:`<span class="pfN">${i + 1}</span>${lineH(x.ans, x.ok, {})}`, trap:!!x.trap }] });
    });
  }
  /* ---------------- tab 5: spot the flaw ---------------- */
  function stepsFlaw(add, R, set){
    const f = R.f, n = R.bad.length, row = (l, i, o) => Object.assign({ h:`<span class="pfN">${i + 1}</span>${lineH(l.s, l.r, l.p)}` }, o || {});
    add("given", "What we know", "Someone has written a proof. First, what do they know, and what do they want to prove?", { dur:700, task:true, w:[SENT("Given: " + R.given), SENT(`<b>Prove:</b> ${MH2(R.prove)}`)] });
    add("read", "Read the proof", `Read each line. Is it true? Does the reason fit? Do we know it yet?${set.pred ? " One line has a flaw. Tap it." : " Tap a line to see it on the figure."}`, { dur:1100, d:1, dm:1, side:sideRead, w:(R.say ? [SENT(MH2(R.say))] : []).concat(R.bad.map((l, i) => row(l, i, { fl:i + 1 }))) });
    add("why", `The flaw is in line ${f.at}`, "What should the line say, or what should its reason be?", { dur:900, d:1, dm:1, say:{ t:f.why, h:cap(LVN[f.lv]) } });
    if(f.lv === 4) add("loop", "Round in a circle", f.uses === f.k ? `Theorem ${THK[f.k].n} is holding itself up. Take it away and nothing is left.` : `Follow the arrows. ${restsOn(f.uses, f.k).slice(0, -1).map((a, i, L) => `Theorem ${THK[a].n} rests on ${thName(restsOn(f.uses, f.k)[i + 1])}.`).join(" ")} In this proof, ${thName(f.k)} rests on ${thName(f.uses)}. Nothing is standing on the ground.`, { dur:1200, d:1, dm:1, side:sideLoop });
    const ch = R.ch, same = ch.map(i => R.good[i - 1]).filter(Boolean);
    if(f.lv === 4) add("fix", "Put it right", `Use only what comes before ${thName(f.k)}: ${lcF(PRO[f.k].way[0].say)} Then the proof stands on facts we already have.`, { dur:900, side:sideFix, fixP:f.k });
    else add("fix", "Put it right", f.fxT || (same.length > 1 ? "Change the lines in green, and the proof works." : "Change this line, and the proof works."), { dur:900, d:1, dm:1, fix:1, say:{ t:f.fxT || same.map(l => `${PLN(l.s)}${l.r ? ` (${rTxt(l.r, l.p)})` : ""}`).join(" · "), h:"Put right" }, w:f.fxAll ? [{ sent:"<b>Put right:</b>" }].concat(R.good.map(l => ({ h:lineH(l.s, l.r, l.p), ans:true }))) : [] });
  }
  const lcF = s => s.charAt(0).toLowerCase() + s.slice(1);
  /* the tip under the board; after a choice it says how it went */
  function tipOf(s){
    if(!s.from) return s.tip;
    const a = ST.find(x => x.id === s.from), v = a && S.votes[a.id]; if(v == null) return s.tip;
    return `<b class="${v === a.ask.ok ? "cG" : "cM"}">${v === a.ask.ok ? "Yes." : "Not quite."}</b> ${s.tip}`;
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
    G.W = W; G.H = H; G.u = (W < 600 ? 12.5 : clamp(Math.min(W / 46, H / 22), 11, 25)) * fz;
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
  const boxC = (r, c) => { c = c || O0; return [[c[0] - r, c[1] - r], [c[0] + r, c[1] + r]]; };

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
      const more = inside && wide ? [turned(1.06, .16), turned(1.06, -.16), dd * 1.7 <= lim ? ins(1.7) : null, turned(1.25, .22), turned(1.25, -.22)] : inside ? [1.75, 2.2].map(f => dd * f <= lim ? ins(f) : null) : [];
      const cands = [inside, inside && dd * 1.35 <= lim ? ins(1.35) : null, ...more, outside(d2, d1), outside(d1, d2), behind].filter(Boolean);
      if(wide && inside) cands.slice(-3).forEach(q => { q.pen = 90; });
      /* never inside another angle marked at the same corner */
      (o.others || []).forEach(([m, h]) => cands.forEach(q => { let g = Math.atan2(q.y - fs * .34 - V[1], q.x - V[0]) - m; while(g > Math.PI) g -= 2 * Math.PI; while(g < -Math.PI) g += 2 * Math.PI; if(Math.abs(g) < h) q.pen = (q.pen || 0) + 60; }));
      (o.gaps || []).forEach(([m, h]) => cands.forEach(q => { let g = Math.atan2(q.y - fs * .34 - V[1], q.x - V[0]) - m; while(g > Math.PI) g -= 2 * Math.PI; while(g < -Math.PI) g += 2 * Math.PI; if(Math.abs(g) < h) q.pen = (q.pen || 0) + 26; }));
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

  function mixV(a, b, e){ return typeof a === "number" ? lerp(a, b, e) : Array.isArray(a) ? a.map((x, i) => mixV(x, b[i], e)) : b; }
  const scrD = d => [d[0], -d[1]];

  /* a line through a and b that goes on e0 past a and e1 past b (model lengths): an arrowhead on each end that goes on */
  function segL(key, F, a, b, e0, e1, c, o){
    const d = norm(sub2(b, a)), p = F.P(sub2(a, mul2(d, e0))), q = F.P(add2(b, mul2(d, e1)));
    return Object.assign({ t:"lin", k:key, x1:p[0], y1:p[1], x2:q[0], y2:q[1], h0:e0 > .01, h1:e1 > .01, c, sw:3.2, o:1, z:1 }, o || {});
  }
  /* an arc of a circle, lit up. r = [start, end] in degrees; C and rad = whose circle */
  const litS = (key, F, r, c, o) => arcC(key, F, 1, r[0], r[1], c || COL.arc, Object.assign({ sw:7 }, o || {}));
  /* an angle at the centre: from r[0] anticlockwise to r[1] */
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
  /* a letter where there is most room: dirs = the model directions already used at the point; out = the one to lean towards */
  const letR = (sp, key, F, p, h, dirs, out, o) => { const d = roomDir(dirs.map(X => norm(scrD(X))), out ? mul2(norm(scrD(out)), o && o.lean || 1) : null); ptL(sp, key, F, p, h, scrD(d), o); };

  /* =====================================================================
     THE SCENES: a figure, and the marks a proof has put on it so far
     ===================================================================== */
  const isLive = k => isS(k, "live");
  function parseMk(s){
    const out = [], pr = b => b.split(",");
    (s || "").split(/\s+/).filter(Boolean).forEach(t => {
      const off = t[0] === "-"; if(off) t = t.slice(1);
      const i = t.indexOf(":"), ty = t[0], b = t.slice(i + 1);
      if(ty === "a"){ const m = b.match(/^([A-Z]{3})(?:=([^*~]*))?(?:\*([\d.]+))?(?:~([A-Z]))?$/); out.push({ ty, off, id:"a" + b[1] + [b[0], b[2]].sort().join("") + (m[4] ? "~" : ""), a:b[0], v:b[1], b:b[2], e:m[2] || "", rr:+m[3] || 1, not:m[4] || null }); }
      else if(ty === "r") out.push({ ty, off, id:"r" + b[1] + [b[0], b[2]].sort().join(""), a:b[0], v:b[1], b:b[2] });
      else if(ty === "t") pr(b).forEach(x => out.push({ ty, off, id:"t" + [...x].sort().join(""), a:x[0], b:x[1], n:+t.slice(1, i) || 1 }));
      else if(ty === "p") pr(b).forEach(x => out.push({ ty, off, id:"p" + [...x].sort().join(""), a:x[0], b:x[1] }));
      else if(ty === "n"){ const [x, v] = b.split("="); out.push({ ty, off, id:"n" + [...x].sort().join(""), a:x[0], b:x[1], e:v }); }
      else if(ty === "f") out.push({ ty, tr:pr(b) });
      else if(ty === "c") out.push({ ty, a:b[0], b:b[1], v:b[3] });
      else if(ty === "s") out.push({ ty, a:b[0], b:b[1] });
    });
    return out;
  }
  /* the marks in force: a later mark on the same angle takes the place of an earlier one */
  function marksOf(V){
    const keep = new Map(), hot = [];
    V.layers.forEach(l => parseMk(l.mk).forEach(m => {
      Object.assign(m, { cur:!!l.cur, red:!!l.red, grn:!!l.grn, col:l.col });
      if("fcs".includes(m.ty)){ if(l.cur) hot.push(m); return; }
      keep.delete(m.id); if(!m.off) keep.set(m.id, m);
    }));
    return { keep:[...keep.values()], hot };
  }
  /* the lines written at step k: the class's own, in the class's order, then what was left */
  function onIds(k){
    const st = ST[k]; if(!st || !S.R.w) return [];
    if(IDX.build == null) return st.on || [];
    if(k < IDX.build) return [];
    const have = S.bld ? S.bld.have.map(h => h.id) : []; if(k === IDX.build) return have;
    return isLive(k) ? [] : have.concat(restOf(S.R.w, have));
  }
  /* what is measured while the points move */
  const ptsNow = () => figPts(S.R.F, S.live ? Object.assign({}, S.q.z, { st:S.live.st }) : S.q.z);
  const r1 = x => Math.round(x * 10) / 10;
  const SCALE = 5;   /* the circle's radius in cm, in the pictures that move */
  function measV(key, P){ if(/\*/.test(key)) return key.split("*").reduce((p, x) => p * measV(x, P), 1); return key.length === 3 ? angB(P[key[1]], P[key[0]], P[key[2]]) : dist(P[key[0]], P[key[1]]) * SCALE; }
  function measRows(){
    const P = ptsNow(), M = S.R.P.meas, sum = / \+ .*180/.test(S.R.P.note) || S.R.P.k === "par2"; let first = null;
    return M.map(([lab, key], i) => { let v = measV(key, P); if(sum && i === 1) v = 180 - first; v = r1(v); if(!i) first = v; return { lab, key, v }; });
  }
  const newFig = k => { const st = ST[k]; return !!(st && st.fixP && FIG[PRO[st.fixP].way[0].fig] !== S.R.F); };
  function viewOf(k){
    const q = S.q, R = S.R, st = ST[k], id = st.id;
    if(q.tab === 3){
      const i = st.it || 0, d = q.items[i], an = !!st.an, F = d.F, P0 = Object.assign({ O:O0 }, F.pts), P = {};
      if(an && d.lx) Object.assign(P0, d.lx(P0));
      Object.keys(P0).forEach(n => { P[n] = turnP(P0[n], d.z); });
      const val = (d.ans.match(/ = ([\d.]+)/) || [])[1], sq = val === "90" && /^a/.test(d.want), layers = [{ mk:d.base }];
      if(!an || d.ok === "none") layers.push({ mk:d.want }); else if(!sq) layers.push({ mk:d.want.replace("?", val), grn:1, cur:1 });
      if(an && d.lit) layers.push({ mk:d.lit, cur:1, grn:sq });
      return { px:"i" + i + "_", pts:P, circs:F.circs || [["O", 1]], segs:F.segs.map(([a, b, o]) => ({ a, b, o, k:"sg" + a + b })).concat(an && d.lseg ? SG(d.lseg).map(([a, b, o], j) => ({ a, b, o:Object.assign({ dash:1 }, o), k:"sc" + j })) : []), lab:F.lab, noO:F.noO, hdl:"", vals:null, layers, dots:an && d.ldot ? [...d.ldot] : [] };
    }
    /* a proof put right may need the theorem's own figure */
    if(newFig(k)){
      const w = PRO[st.fixP].way[0], F = FIG[w.fig], L = [["sg", F.segs], ["sf", w.dseg]].flatMap(([p, x]) => x.map(([a, b, o], j) => ({ a, b, o, k:p + (p === "sg" ? a + b : j) })));
      return { px:"fx_", pts:figPts(F, { st:F.st() }), circs:F.circs(F.st()), segs:L, lab:F.lab + (w.lab || ""), noO:F.noO, hdl:"", vals:null, dots:[], layers:[{ mk:F.base }, { mk:w.dmk || "" }].concat(w.L.filter(l => !l.opt).map(l => ({ mk:l.mk }))) };
    }
    const F = R.F, live = isLive(k) && !!needLive(), z = live ? Object.assign({}, q.z, { st:S.live.st }) : q.z;
    const V = { circs:F.circs(z.st), segs:F.segs.map(([a, b, o]) => ({ a, b, o, k:"sg" + a + b })), lab:F.lab, noO:F.noO, layers:[], vals:null, dots:[], hdl:live ? F.mv : "" };
    let more = null;
    const draw = (L, key) => L.forEach(([a, b, o], j) => V.segs.push({ a, b, o, k:key + j }));
    if(F.base) V.layers.push({ mk:F.base });
    if(q.tab === 1){
      const i = id === "try" ? S.tryI : st.opt;
      if(i != null){ const o = R.D.o[i]; more = o.p; draw(id === "try" ? o.seg.map(([a, b, s]) => [a, b, Object.assign({}, s, { c:"try" })]) : o.seg, "sx" + i + "_"); V.layers.push({ mk:o.mk, cur:1 }); (o.t.match(/[A-Z]/g) || []).forEach(n => { if(!V.lab.includes(n)) V.lab += n; }); }
    } else if(q.tab === 5){
      const f = R.f, n = f.at;
      if(st.d){ draw(R.dseg, "sc"); more = R.dp; V.lab += R.dl; } if(st.lit) V.layers.push({ mk:st.lit, cur:1 });
      if(st.dm && R.dmk) V.layers.push({ mk:R.dmk });
      if(id === "read" && S.look) V.layers.push({ mk:R.bad[S.look - 1].mk, cur:1 });
      if(id === "why" || id === "loop") R.bad.slice(0, n).forEach((l, i) => V.layers.push({ mk:l.mk, cur:i === n - 1, red:i === n - 1 }));
      if(id === "fix"){
        if(st.fixP){ const w = PRO[st.fixP].way[0]; draw(w.dseg, "sf"); V.lab += w.lab || ""; if(w.dmk) V.layers.push({ mk:w.dmk }); w.L.filter(l => !l.opt).forEach(l => V.layers.push({ mk:l.mk })); }
        else { if(R.dmkF) V.layers.push({ mk:R.dmkF }); if(f.fxD){ draw(SG(f.fxD), "sf"); V.lab += f.fxL; } R.good.forEach((l, i) => V.layers.push({ mk:l.mk, cur:!f.fxAll && R.ch.includes(i + 1), grn:!f.fxAll && R.ch.includes(i + 1) })); }
      }
    } else {
      const w = R.w; V.vals = st.vals || null;
      if(st.d){ draw(w.dseg, "sc"); V.lab += w.lab || ""; }
      if(live) measRows().forEach((m, i) => { const col = [COL.ch, COL.dstD, COL.ink][i]; if(/\*/.test(m.key)){ if(m.key[0] === m.key[3] && m.key.slice(0, 2) === m.key.slice(3)) V.layers.push({ mk:`n:${m.key.slice(0, 2)}=${r1(measV(m.key.slice(0, 2), ptsNow()))}`, col }); else m.key.split("*").forEach(x => V.layers.push({ mk:`n:${x}=${r1(measV(x, ptsNow()))}`, col })); } else V.layers.push({ mk:m.key.length === 3 ? `a:${m.key}=${m.v}` : `n:${m.key}=${m.v}`, col }); });
      else {
        if(st.dm && w.dmk) V.layers.push({ mk:w.dmk, cur:id === "draw" || id === "start" || id === "let" });
        if(st.nums) st.nums.forEach((r, i) => V.layers.push({ mk:r.mk != null ? r.mk : w.by[r.id].mk, cur:i === st.numCur }));
        const ids = onIds(k), cur = st.live ? ids[ids.length - 1] : st.cur; ids.forEach(x => V.layers.push({ mk:w.by[x].mk, cur:x === cur, grn:!!w.by[x].grn })); if(st.lit) V.layers.push({ mk:st.lit, cur:1 });
      }
    }
    V.pts = figPts(F, z, more);
    return V;
  }
  /* the part of the model that has to fit: everything this question will ever draw, so the picture never changes size */
  let wKey = "", wBox = {};
  const segEnds = (P, a, b, o) => { const d = norm(sub2(P[b], P[a])); return [sub2(P[a], mul2(d, o.e0 || 0)), add2(P[b], mul2(d, o.e1 || 0))]; };
  function liveWorld(){
    const q = S.q, F = S.R.F, W = [], put = st => { const z = Object.assign({}, q.z, { st }), P = figPts(F, z); [...F.lab].forEach(n => W.push(P[n])); F.segs.forEach(([a, b, o]) => W.push(...segEnds(P, a, b, o))); F.circs(st).forEach(([c, r]) => W.push(...boxC(r, P[c]))); };
    const cp = o => JSON.parse(JSON.stringify(o)); put(q.z.st);
    [...F.mv].forEach(n => { for(let i = 0; i < 60; i++) [.4, 1, 1.35, 1.7, 2.05, 2.4].forEach(r => { const st = cp(q.z.st); F.drag(st, n, mul2(dirV(i * 6), r)); if(F.ok(st)) put(st); }); });
    if(F.ring) for(let i = 0; i < 24; i++) W.push(mul2(dirV(i * 15), F.ring));
    const xs = W.map(p => p[0]), ys = W.map(p => p[1]); return [[Math.min(...xs), Math.min(...ys)], [Math.max(...xs), Math.max(...ys)]];
  }
  function worldOf(k){
    const q = S.q, R = S.R, st = ST[k], key = q.tab === 3 ? "i" + (st.it || 0) : isLive(k) ? "live" : newFig(k) ? "fix" : "all";
    if(wKey !== String(qKey)){ wKey = String(qKey); wBox = {}; }
    if(wBox[key]) return wBox[key];
    let W = [];
    if(key === "live") W = liveWorld();
    else if(key === "fix"){ const V = viewOf(k); [...V.lab].forEach(n => W.push(V.pts[n])); V.segs.forEach(({ a, b, o }) => W.push(...segEnds(V.pts, a, b, o))); V.circs.forEach(([c, r]) => W.push(...boxC(r, V.pts[c]))); }
    else if(q.tab === 3){ const d = q.items[st.it || 0], P = {}; Object.keys(d.F.pts).forEach(n => { P[n] = turnP(d.F.pts[n], d.z); }); if(!P.O) P.O = O0; [...d.F.lab].forEach(n => W.push(P[n])); d.F.segs.forEach(([a, b, o]) => W.push(...segEnds(P, a, b, o))); (d.F.circs || [["O", 1]]).forEach(([c, r]) => W.push(...boxC(r, P[c]))); }
    else {
      const F = R.F, P = figPts(F, q.z), add = (P1, L) => L.forEach(([a, b, o]) => W.push(...segEnds(P1, a, b, o)));
      [...F.lab].forEach(n => W.push(P[n])); add(P, F.segs); F.circs(q.z.st).forEach(([c, r]) => W.push(...boxC(r, P[c])));
      if(q.tab === 1) R.D.o.forEach(o => add(figPts(F, q.z, o.p), o.seg));
      else if(q.tab === 5) add(figPts(F, q.z, R.dp), R.dseg); else add(P, R.w.dseg);
    }
    return wBox[key] = W;
  }
  function camAt(k){ const res = resFor(k), F = fitTo(worldOf(k), boxFor(res)); F.rc = { x0:4, x1:G.W - 4 - (G.wide ? res.right || 0 : 0), y0:(res.top || 0) + 4, y1:G.H - 4 - (res.bot || 0) }; G.rc = F.rc; return F; }
  /* the camera glides from the step before (not from one quick question to the next) */
  function cam(k){
    const B = camAt(k), e = G.e; if(e >= 1 || k === 0 || G.tr || S.q.tab === 3 || newFig(k)) return B;
    const A = camAt(k - 1), m = (a, b) => lerp(a, b, e); G.rc = B.rc;
    return mkF(m(A.s, B.s), m(A.ox, B.ox), m(A.oy, B.oy), { x0:m(A.rc.x0, B.rc.x0), x1:m(A.rc.x1, B.rc.x1), y0:m(A.rc.y0, B.rc.y0), y1:m(A.rc.y1, B.rc.y1) });
  }

  const segC = c => c === "try" ? COL.arc : RCOL[c] || COL.ink;
  const angC = m => m.red ? COL.red : m.e === "?" ? COL.unk : m.grn ? COL.ans : m.col || (/^[\d.]+$/.test(m.e) ? COL.ink : /x/.test(m.e) && /y/.test(m.e) ? COL.line : /x/.test(m.e) ? COL.ch : /y/.test(m.e) || !m.e ? COL.dstD : m.e === "#2" ? COL.ch : COL.rad);
  const fade = (c, a) => { const p = hex3(c); return `rgba(${p[0]},${p[1]},${p[2]},${a})`; };
  function sceneRaw(k){
    if(!S.q || !ST[k]) return [];
    G.lv = null;
    const V = viewOf(k), sp = [], u = G.u, F = cam(k), px = V.px || "", P = V.pts, Q = {}, M = marksOf(V), grow = key => G.grow && G.grow.has(px + key) ? ease(seg(G.e, .04, .72)) : 1;
    Object.keys(P).forEach(n => { Q[n] = F.P(P[n]); });
    /* the triangles, the interval and the arc that the newest line is about */
    M.hot.filter(m => m.ty === "f").forEach(m => m.tr.forEach((t, i) => { const c = m.red ? COL.red : i ? COL.dst : COL.rad; sp.push(pgS("fl" + i + t, [...t].map(n => Q[n]), { fill:fade(c, .15), c:fade(c, .55), sw:6 })); }));
    V.circs.forEach(([n, r], i) => sp.push(cirS("cc" + i, F, P[n], r, V.circs.length > 1 ? [COL.rad, COL.dst][i] : COL.line, { sw:3 })));
    M.hot.filter(m => m.ty === "s").forEach(m => sp.push(lnS("hs" + [m.a, m.b].sort().join(""), Q[m.a], Q[m.b], m.red ? COL.red : COL.arc, { sw:10, o:.28, z:0 })));
    M.hot.filter(m => m.ty === "c").forEach((m, i) => runS(sp, F, "rn" + i + m.a + m.b + m.v, P[m.v], P[m.a], P[m.b], arcNot(hdg(P[m.a]), hdg(P[m.b]), hdg(P[m.v])), G.e, i ? COL.ch : COL.arc, 0, .9));
    /* intervals, and lines that go on */
    V.segs.forEach(({ a, b, o, k:key }) => {
      const c = segC(o.c), g = grow(key), q = g < 1 ? lerp2(P[a], P[b], g) : P[b], fi = g < 1 || G.grow && G.grow.has(px + key) ? { fi:[0, .03] } : {}, sw = o.c === "try" ? 4 : o.c === "ch" || o.c === "tan" ? 3.3 : 3;
      if(o.e0 || o.e1) sp.push(segL(key, F, P[a], q, o.e0 * g, o.e1 * g, c, Object.assign({ sw }, fi)));
      else sp.push(lnS(key, Q[a], F.P(q), c, Object.assign({ sw, dash:o.dash ? "8 6" : null }, fi)));
    });
    M.keep.forEach(m => {
      const c = m.red ? COL.red : m.grn ? COL.ans : m.cur ? COL.dstD : COL.line;
      if(m.ty === "r") sp.push(raSp(m.id, Q[m.v], Q[m.a], Q[m.b], { c, sw:m.cur ? 3 : 2 }));
      if(m.ty === "t") tickS(sp, m.id, Q[m.a], Q[m.b], m.n, c);
      if(m.ty === "p"){ const h = mid(Q[m.a], Q[m.b]), busy = Object.keys(Q).some(n => V.lab.includes(n) && dist(Q[n], h) < u * 1.2) || V.segs.some(s => { const d = sub2(Q[s.b], Q[s.a]), w = sub2(h, Q[s.a]), L = Math.hypot(d[0], d[1]), t = dot2(w, d) / (L * L); return Math.abs(cross2(d, w)) / L < u * .6 && t > .02 && t < .98 && Math.abs(cross2(norm(d), norm(sub2(Q[m.b], Q[m.a])))) > .1; }); chevS(sp, m.id, lerp2(Q[m.a], Q[m.b], busy ? .72 : .53), sub2(Q[m.b], Q[m.a]), c); }
    });
    V.dots.forEach(n => sp.push(Object.assign(dotS("rd" + n, Q[n], COL.red, u * .36), { z:3 })));
    /* letters: each one where there is most room */
    const A0 = new Set(M.keep.filter(m => m.ty === "a" && !m.not).map(m => m.v)), dirs = {}; [...V.lab].forEach(n => { dirs[n] = []; });
    V.segs.forEach(({ a, b, o }) => [...V.lab].forEach(n => {
      if(n === a){ dirs[n].push(sub2(Q[b], Q[a])); if(o.e0) dirs[n].push(sub2(Q[a], Q[b])); }
      else if(n === b){ dirs[n].push(sub2(Q[a], Q[b])); if(o.e1) dirs[n].push(sub2(Q[b], Q[a])); }
      else if(Math.abs(dist(Q[a], Q[n]) + dist(Q[n], Q[b]) - dist(Q[a], Q[b])) < .5) dirs[n].push(sub2(Q[a], Q[n]), sub2(Q[b], Q[n]));
    }));
    M.keep.forEach(m => { if((m.ty === "a" || m.ty === "r") && dirs[m.v]){ const d = add2(norm(sub2(Q[m.a], Q[m.v])), norm(sub2(Q[m.b], Q[m.v]))); if(Math.hypot(d[0], d[1]) > .01) dirs[m.v].push(m.not ? mul2(d, -1) : d); } });
    [...V.lab].forEach(n => {
      let out = [0, 0], on = false; V.circs.forEach(([c, r]) => { const D = dist(P[n], P[c]); if(D > 1e-9){ const rim = Math.abs(D - r) < 1e-6; if(rim) on = true; out = add2(out, mul2(norm(sub2(Q[n], Q[c])), rim ? 1 : .35)); } });
      const len = Math.hypot(out[0], out[1]), d = roomDir(dirs[n].map(norm), len < .05 ? null : mul2(out, (on ? 2.4 : 1.2) / len)), h = V.hdl.includes(n);
      ptL(sp, n, F, P[n], n, [d[0], -d[1]], h ? { far:1.3 } : M.keep.some(m => m.not && m.v === n && A0.has(n)) ? { far:2.15 } : {});
      if(h) sp.push(hdlS("h" + n, Q[n], COL.arc));
    });
    if(!V.lab.includes("O") && !V.noO) sp.push(dotS("dO", Q.O, COL.soft, u * .2));
    /* angles */
    const A = M.keep.filter(m => m.ty === "a"), secOf = m => { const g = X => Math.atan2(Q[X][1] - Q[m.v][1], Q[X][0] - Q[m.v][0]), a1 = g(m.a); let d = g(m.b) - a1; while(d > Math.PI) d -= 2 * Math.PI; while(d < -Math.PI) d += 2 * Math.PI; return [a1 + d / 2, Math.abs(d / 2)]; };
    /* the other angles the lines make at a corner: a label in one of them could be read as its size */
    const gapsAt = m => {
      const v = Q[m.v], dir = [], put = w => { if(Math.hypot(w[0], w[1]) > 1){ const a = Math.atan2(w[1], w[0]); if(!dir.some(b => Math.abs(Math.sin((a - b) / 2)) < .01)) dir.push(a); } };
      V.segs.forEach(({ a, b, o }) => { const x = sub2(Q[a], v), y = sub2(Q[b], v), L = dist(Q[a], Q[b]); if(Math.abs(cross2(x, y)) / L > 1) return; if(a === m.v || b === m.v || dot2(x, y) < 0){ put(x); put(y); if(a === m.v && o.e0) put(mul2(y, -1)); if(b === m.v && o.e1) put(mul2(x, -1)); } });
      dir.sort((a, b) => a - b); const own = secOf(m);
      return dir.map((a, i) => { const h = ((i + 1 < dir.length ? dir[i + 1] : dir[0] + 2 * Math.PI) - a) / 2; return [a + h, h]; }).filter(([c, h]) => h < 1.5 && Math.abs(Math.sin((c - own[0]) / 2)) > Math.sin(own[1] / 2) - .01);
    };
    A.forEach(m => {
      const c = angC(m), pa = Q[m.a], pb = Q[m.b], v = Q[m.v], plainE = !m.e || m.e[0] === "#", n = m.e[0] === "#" ? +m.e[1] : 1, near = Math.min(dist(v, pa), dist(v, pb));
      const lab = plainE ? null : m.e === "?" ? "?" : /^[\d.]+$/.test(m.e) ? m.e + "°" : exS(m.e, V.vals), r = Math.min(u * 1.6, near * .3) * m.rr, fill = fade(c, .12), sw = m.cur ? 3.4 : 2.4;
      if(m.not){ const w = arcNot(hdg(P[m.a]), hdg(P[m.b]), hdg(P[m.not])); cenS(sp, m.id, F, w, { c, fill, lab:lab && HIDE("v:" + m.id, lab), r:u * 1.15 * m.rr, sw, bo:m.cur ? 1 : 0, fs:.96 }); return; }
      const rim = Math.abs(Math.hypot(P[m.v][0], P[m.v][1]) - 1) < 1e-6, deep = rim && V.lab.includes("O") && ![pa, pb].some(X => { const e = norm(sub2(X, v)), w = sub2(Q.O, v); return Math.abs(cross2(e, w)) < 1 && dot2(e, w) > 0; }) ? dist(v, Q.O) * .55 : null;
      for(let i = 0; i < n; i++) arcSp(sp, m.id + (i || ""), v, pa, pb, { deep, gaps:gapsAt(m), others:A.filter(o => o !== m && o.v === m.v && !o.not).map(secOf), r:r * (1 - i * .24), c, fill:i ? null : fill, lab:i || !lab ? null : HIDE("v:" + m.id, lab), sw, fs:u * (lab && lab.length === 1 ? 1.12 : .96), bo:m.cur ? 1 : 0 });
    });
    /* lengths */
    M.keep.filter(m => m.ty === "n").forEach(m => {
      const c = m.e === "?" ? COL.unk : m.grn ? COL.ans : m.col || (m.cur ? COL.dstD : COL.ink), out = V.circs.length > 1 ? mid(Q[V.circs[0][0]], Q[V.circs[1][0]]) : Q.O || F.P(O0), at = mid(Q[m.a], Q[m.b]);
      sp.push(sLab(m.id, Q[m.a], Q[m.b], dist(at, out) < u ? add2(at, [0, 40]) : out, m.e === "?" ? "?" : m.e + " cm", { c, fs:u * .96, pri:4, bo:m.cur ? 1 : 0 }));
    });
    if(V.hdl) G.lv = { F };
    if(px) sp.forEach(s => { s.k = px + s.k; });
    return sp;
  }
  const sceneAt = k => declutter(sceneRaw(k));

  /* ---------------- the question card's figure ---------------- */
  function cardSVG(){
    const keep = Object.assign({}, G), q = S.q;
    if(q.tab === 3) return "";
    const W = 440, H = 236;
    Object.assign(G, { W, H, u:14.5, wide:false, card:true, e:1, grow:null });
    let out = "";
    try {
      const sp = sceneAt(0), L = [[], [], [], [], []];
      sp.forEach(s => { if(s.t === "hdl") return; const h = renderSprite(s); if(h) L[clamp(s.z == null ? 1 : s.z, 0, 4)].push(h); });
      out = L.map(a => a.join("")).join("");
    } catch(e){ out = ""; }
    Object.assign(G, keep); G.card = false;
    return out ? `<svg class="qFig" viewBox="0 0 ${W} ${H}" aria-hidden="true">${out}</svg>` : "";
  }

  /* ---------------- room for what sits beside the picture ----------------
     On a wide board everything that is said, asked or written goes in a column on its right, and the figure has the whole
     height. The column is there for every step, so the figure never moves or changes size. On a narrow board the questions and
     statements are a strip along the top, and a card sits underneath in a space that stays the same height. */
  let topSig = "", topHs = [];
  function topRes(k){
    const sig = [qKey, Math.round(G.W), G.u.toFixed(2), G.wide, ST.length].join("|");
    if(sig !== topSig){
      topSig = sig;
      const el = document.createElement("div"); el.className = "ov"; el.style.cssText = `visibility:hidden;left:0;top:0;width:${(G.W - 16).toFixed(0)}px;`; $("bOv").appendChild(el);
      topHs = ST.map((s, i) => { if(s.side) return 0; const o = ovFor(i).find(x => x.place === "top"); if(!o) return 0; el.innerHTML = o.html; return el.offsetHeight + G.u * .75; });
      el.remove();
    }
    return topHs[k] || 0;
  }
  function resFor(k){
    return { top:0, right:0, bot:0 };
    if(G.wide){ r.right = G.cw + G.u * .4; return r; }
    if(ST[k] && ST[k].side) r.bot = G.H * .5 + G.u * .3; else r.top = topRes(k);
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
      if(s.t === "dim") lines.push(s), placed.push(boxOf({ x:(s.x1 + s.x2) / 2, y:(s.y1 + s.y2) / 2 + s.fs * .34, h:s.h, fs:s.fs }));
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
        curves.forEach(q => { if(onRim(q, b)) score += 22; }); lines.forEach(q => { if(onLine(q, b)) score += 25; }); marks.forEach(q => { if(s.k !== q.k + "L" && onMark(q, b)) score += 12; });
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
        const L = Math.hypot(s.x2 - s.x1, s.y2 - s.y1); if(L < .5) return "";
        const d = [(s.x2 - s.x1) / L, (s.y2 - s.y1) / L], n = [-d[1], d[0]], hl = u * .52, w = hl * .42;
        const tip = (x, y, g) => `<path d="M${f1(x)} ${f1(y)}L${f1(x - g * d[0] * hl + n[0] * w)} ${f1(y - g * d[1] * hl + n[1] * w)}L${f1(x - g * d[0] * hl - n[0] * w)} ${f1(y - g * d[1] * hl - n[1] * w)}Z" fill="${s.c}"/>`;
        const i0 = s.h0 === false ? 0 : hl * .8, i1 = s.h1 === false ? 0 : hl * .8;
        return `<g ${op}><line x1="${f1(s.x1 + d[0] * i0)}" y1="${f1(s.y1 + d[1] * i0)}" x2="${f1(s.x2 - d[0] * i1)}" y2="${f1(s.y2 - d[1] * i1)}" stroke="${s.c}" stroke-width="${s.sw.toFixed(2)}" stroke-linecap="${s.dash ? "butt" : "round"}"${dashA(s)}/>${i1 ? tip(s.x2, s.y2, 1) : ""}${i0 ? tip(s.x1, s.y1, -1) : ""}</g>`;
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
  const sideTry = null, sideHab = null, sideBuild = null, sideDone = null, sideLive = null, sideRead = null, sideLoop = null, sideFix = null;
  const ovFor = () => [];
  const needLive = () => S.live;
  /* a line that is drawn in grows from one end */
  const growOf = (A, B) => { const h = new Set(A.map(s => s.k)); return new Set(B.filter(s => (s.t === "ln" || s.t === "lin") && /(^|_)s[cxf]/.test(s.k) && !/^fx_/.test(s.k) && !h.has(s.k)).map(s => s.k)); };
  function frame(){
    const k = S.step; G.e = 1; G.grow = null; G.tr = false;
    if(S.tr && S.pr >= 1){
      const e = ease(S.tr.t), A = S.tr.A, B = sceneAt(k);
      G.grow = growOf(A, B); G.e = e; G.tr = true; const L = sceneRaw(k); G.e = 1; G.grow = null; G.tr = false;
      return blend(A, B, L, e);
    }
    if(k === 0 || S.pr >= 1) return sceneAt(k);
    const e = ease(S.pr), A = sceneAt(k - 1), B = sceneAt(k);
    G.grow = growOf(A, B); G.e = e; const L = sceneRaw(k); G.e = 1; G.grow = null;
    return blend(A, B, L, e);
  }
  const italP = h => h.replace(/>([^<>]+)</g, (m, t) => ">" + t.replace(/(^|[^A-Za-z&;#])([a-ln-z])(?![A-Za-z;])/g, '$1<tspan font-style="italic">$2</tspan>') + "<");
  return {
      reset(){ lastSvg = ""; HOLD.clear(); qKey++; },
      get $(){ return $; },
      get ANG(){ return ANG; },
      get ANSL(){ return ANSL; },
      get ANSS(){ return ANSS; },
      get CC(){ return CC; },
      get CODE(){ return CODE; },
      get COL(){ return COL; },
      get CONF(){ return CONF; },
      get D2R(){ return D2R; },
      get DEFQ(){ return DEFQ; },
      get DG(){ return DG; },
      get DRAW(){ return DRAW; },
      get FIG(){ return FIG; },
      get FLAW(){ return FLAW; },
      get FONTS(){ return FONTS; },
      get FR(){ return FR; },
      get G(){ return G; },
      get HAB(){ return HAB; },
      get HIDE(){ return HIDE; },
      get HOLD(){ return HOLD; },
      get IDX(){ return IDX; },
      get LEVEL(){ return LEVEL; },
      get LV(){ return LV; },
      get LVN(){ return LVN; },
      get Ln(){ return Ln; },
      get MC(){ return MC; },
      get MH(){ return MH; },
      get MH2(){ return MH2; },
      get MINUS(){ return MINUS; },
      get NB(){ return NB; },
      get NUM(){ return NUM; },
      get O0(){ return O0; },
      get Op(){ return Op; },
      get PARTS(){ return PARTS; },
      get PLN(){ return PLN; },
      get PRO(){ return PRO; },
      get PT(){ return PT; },
      get RAD(){ return RAD; },
      get RCOL(){ return RCOL; },
      get RIDERS(){ return RIDERS; },
      get RS(){ return RS; },
      get Rw(){ return Rw; },
      get S(){ return S; },
      get SCALE(){ return SCALE; },
      get SEEN(){ return SEEN; },
      get SENT(){ return SENT; },
      get SG(){ return SG; },
      get SQ(){ return SQ; },
      get ST(){ return ST; },
      get TABS(){ return TABS; },
      get TH(){ return TH; },
      get THEOREMS(){ return THEOREMS; },
      get THK(){ return THK; },
      get TRAPS(){ return TRAPS; },
      get TRI(){ return TRI; },
      get TW(){ return TW; },
      get UN(){ return UN; },
      get WH(){ return WH; },
      get WHK(){ return WHK; },
      get WHY(){ return WHY; },
      get WL(){ return WL; },
      get WRONG(){ return WRONG; },
      get X(){ return X; },
      get acosD(){ return acosD; },
      get add2(){ return add2; },
      get again2(){ return again2; },
      get angB(){ return angB; },
      get angC(){ return angC; },
      get angN(){ return angN; },
      get anglesOf(){ return anglesOf; },
      get arcC(){ return arcC; },
      get arcNot(){ return arcNot; },
      get arcPath(){ return arcPath; },
      get arcSp(){ return arcSp; },
      get arcW(){ return arcW; },
      get atS(){ return atS; },
      get bankNow(){ return bankNow; },
      get bldDone(){ return bldDone; },
      get blend(){ return blend; },
      get boxC(){ return boxC; },
      get boxFor(){ return boxFor; },
      get boxOf(){ return boxOf; },
      get btw(){ return btw; },
      get buildSteps(){ return buildSteps; },
      get buildWL(){ return buildWL; },
      get cam(){ return cam; },
      get camAt(){ return camAt; },
      get canSay(){ return canSay; },
      get cand(){ return cand; },
      get cap(){ return cap; },
      get cardSVG(){ return cardSVG; },
      get cenOf(){ return cenOf; },
      get cenS(){ return cenS; },
      get checkWhy(){ return checkWhy; },
      get chevS(){ return chevS; },
      get cirS(){ return cirS; },
      get clamp(){ return clamp; },
      get clearFig(){ return clearFig; },
      get clearN(){ return clearN; },
      get comH(){ return comH; },
      get comM(){ return comM; },
      get cosD(){ return cosD; },
      get cr3(){ return cr3; },
      get cross2(){ return cross2; },
      get crossOK(){ return crossOK; },
      get dashA(){ return dashA; },
      get declutter(){ return declutter; },
      get derive(){ return derive; },
      get dimSp(){ return dimSp; },
      get dirV(){ return dirV; },
      get dist(){ return dist; },
      get dot(){ return dot; },
      get dot2(){ return dot2; },
      get dotS(){ return dotS; },
      get dragC(){ return dragC; },
      get dragP2(){ return dragP2; },
      get drawQ(){ return drawQ; },
      get ease(){ return ease; },
      get endOf(){ return endOf; },
      get esc(){ return esc; },
      get even2(){ return even2; },
      get evn(){ return evn; },
      get exS(){ return exS; },
      get exT(){ return exT; },
      get exV(){ return exV; },
      get f1(){ return f1; },
      get fade(){ return fade; },
      get figPts(){ return figPts; },
      get fitTo(){ return fitTo; },
      get flawLines(){ return flawLines; },
      get flawQ(){ return flawQ; },
      get foot(){ return foot; },
      get frame(){ return frame; },
      get fresh(){ return fresh; },
      get full(){ return full; },
      get fx(){ return fx; },
      get gapsOK(){ return gapsOK; },
      get growOf(){ return growOf; },
      get hdg(){ return hdg; },
      get hdlS(){ return hdlS; },
      get hex3(){ return hex3; },
      get hitB(){ return hitB; },
      get insA(){ return insA; },
      get isHex(){ return isHex; },
      get isInt(){ return isInt; },
      get isLive(){ return isLive; },
      get isS(){ return isS; },
      get italP(){ return italP; },
      get lastStep(){ return lastStep; },
      get lastSvg(){ return lastSvg; },
      get layoutBoard(){ return layoutBoard; },
      get lcF(){ return lcF; },
      get lerp(){ return lerp; },
      get lerp2(){ return lerp2; },
      get letR(){ return letR; },
      get letV(){ return letV; },
      get lineH(){ return lineH; },
      get lineS(){ return lineS; },
      get listAnd(){ return listAnd; },
      get litS(){ return litS; },
      get liveWorld(){ return liveWorld; },
      get lnS(){ return lnS; },
      get looksTrue(){ return looksTrue; },
      get makeQ(){ return makeQ; },
      get makeWhich(){ return makeWhich; },
      get marksOf(){ return marksOf; },
      get md(){ return md; },
      get measRows(){ return measRows; },
      get measV(){ return measV; },
      get meet(){ return meet; },
      get mid(){ return mid; },
      get missing(){ return missing; },
      get mixC(){ return mixC; },
      get mixV(){ return mixV; },
      get mkF(){ return mkF; },
      get mul2(){ return mul2; },
      get needLive(){ return needLive; },
      get newFig(){ return newFig; },
      get newZ(){ return newZ; },
      get norm(){ return norm; },
      get numRows(){ return numRows; },
      get onC(){ return onC; },
      get onIds(){ return onIds; },
      get onLine(){ return onLine; },
      get onR(){ return onR; },
      get onRim(){ return onRim; },
      get oneText(){ return oneText; },
      get outN(){ return outN; },
      get ovFor(){ return ovFor; },
      get parseMk(){ return parseMk; },
      get pgS(){ return pgS; },
      get pick(){ return pick; },
      get plain(){ return plain; },
      get pool(){ return pool; },
      get proofQ(){ return proofQ; },
      get ptL(){ return ptL; },
      get ptsNow(){ return ptsNow; },
      get qSig(){ return qSig; },
      get r1(){ return r1; },
      get rTxt(){ return rTxt; },
      get raSp(){ return raSp; },
      get radText(){ return radText; },
      get reasonText(){ return reasonText; },
      get reduceMotion(){ return reduceMotion; },
      get renderBoard(){ return renderBoard; },
      get renderSprite(){ return renderSprite; },
      get resFor(){ return resFor; },
      get restOf(){ return restOf; },
      get restsOn(){ return restsOn; },
      get ringF(){ return ringF; },
      get rnd(){ return rnd; },
      get roomDir(){ return roomDir; },
      get rotP(){ return rotP; },
      get runS(){ return runS; },
      get sArea(){ return sArea; },
      get sLab(){ return sLab; },
      get save(){ return save; },
      get sceneAt(){ return sceneAt; },
      get sceneRaw(){ return sceneRaw; },
      get scrD(){ return scrD; },
      get seg(){ return seg; },
      get segC(){ return segC; },
      get segEnds(){ return segEnds; },
      get segL(){ return segL; },
      get setTab(){ return setTab; },
      get sgmC(){ return sgmC; },
      get shuffle(){ return shuffle; },
      get sideBuild(){ return sideBuild; },
      get sideDone(){ return sideDone; },
      get sideFix(){ return sideFix; },
      get sideHab(){ return sideHab; },
      get sideLive(){ return sideLive; },
      get sideLoop(){ return sideLoop; },
      get sideRead(){ return sideRead; },
      get sideTry(){ return sideTry; },
      get sinD(){ return sinD; },
      get stepsDraw(){ return stepsDraw; },
      get stepsFlaw(){ return stepsFlaw; },
      get stepsProve(){ return stepsProve; },
      get stepsWhich(){ return stepsWhich; },
      get sub2(){ return sub2; },
      get tanPts(){ return tanPts; },
      get tanT(){ return tanT; },
      get tanV(){ return tanV; },
      get taskH(){ return taskH; },
      get thName(){ return thName; },
      get tickS(){ return tickS; },
      get tipOf(){ return tipOf; },
      get topHs(){ return topHs; },
      get topRes(){ return topRes; },
      get topSig(){ return topSig; },
      get tsp(){ return tsp; },
      get turnP(){ return turnP; },
      get two(){ return two; },
      get txS(){ return txS; },
      get txW(){ return txW; },
      get unitC(){ return unitC; },
      get unturn(){ return unturn; },
      get valOf(){ return valOf; },
      get viewOf(){ return viewOf; },
      get visLen(){ return visLen; },
      get vs(){ return vs; },
      get wBox(){ return wBox; },
      get wKey(){ return wKey; },
      get wholeX(){ return wholeX; },
      get whyOpts(){ return whyOpts; },
      get wordS(){ return wordS; },
      get worldOf(){ return worldOf; }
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
    E0.buildSteps(); if(o.ready) o.ready();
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
   WHAT THIS FAMILY ADDS — the reasons it uses, what to look for, slips,
   and the makers' helpers (after the shared c4_items.js).
   ===================================================================== */
const K4 = ENG.pic, { TH, THK, PRO, FIG, RIDERS, THEOREMS } = K4;
Object.assign(MODELSET, { pred:false, num:false, lock:true });
/* reasons that only a question with numbers needs */
Object.assign(K4.RS, {
  pyth:{ t:"Pythagoras’ theorem", w:() => "Pythagoras’ theorem", full:"" },
  quad:{ t:"angle sum of a quadrilateral", w:p => `angle sum of quadrilateral${p.q ? " " + p.q : ""}`, full:"" }
});
Object.assign(A_RS, { pyth:K4.RS.pyth, quad:K4.RS.quad });
const whyW = (r, p) => A_RS[r].w(p || {});
const WHYH = (r, p) => `<span class="why">(${K4.NB(whyW(r, p))})</span>`;
/* short names, for a list to choose from (the full wording is in the working) */
Object.assign(RSHORT, { perp:"perpendicular from the centre", mid:"centre to midpoint of chord", equal:"equal chords, equal angles", cen:"angle at the centre is twice", semi:"angle in a semicircle", same:"angles standing on the same arc", cyc:"opposite angles, cyclic quadrilateral", ext:"exterior angle, cyclic quadrilateral",
  tanEq:"tangents from an external point", altS:"angle in the alternate segment", comC:"line of centres, common chord", tou:"circles that touch", chP:"intersecting chords", secP:"secants, external point", tanP:"tangent and secant", tanR:"tangent ⊥ radius",
  iso:"base angles, isosceles triangle", tri:"angle sum of a triangle", triE:"exterior angle of a triangle", quad:"angle sum of a quadrilateral", pyth:"Pythagoras’ theorem", line:"angles on a straight line", point:"angles at a point" });
/* what each reason is for: said when it is chosen and doesn't fit */
Object.keys(ENG.pic.RS).forEach(k => { const n = ENG.pic.RS[k].nd; if(!n) return; const m = n.match(/^That (needs|is for|is about) (.*)\.$/); USEIT[k] = m ? (m[1] === "needs" ? "it needs " : m[1] === "is about" ? "it is about " : "it is for ") + m[2] : lc(n.replace(/\.$/, "")); });
Object.assign(USEIT, { pyth:"it is for the three sides of a right-angled triangle", quad:"it is for the four angles of a quadrilateral" });
/* the reasons fall into these groups in the results (the same groups as the other two circle families) */
Object.assign(RCAT, { cen:"cr-cc", same:"cr-same", semi:"cr-semi", cyc:"cr-cyc", ext:"cr-cyce", perp:"cr-perp", mid:"cr-perp", equal:"cr-equal", tanR:"cr-tan", tanEq:"cr-teq", altS:"cr-alt", comC:"cr-two", tou:"cr-two", chP:"cr-chp", secP:"cr-sec", tanP:"cr-tanp",
  SSS:"cr-con", SAS:"cr-con", AAS:"cr-con", RHS:"cr-con", AAA:"cr-con", mS:"cr-mat", mA:"cr-mat", mP:"cr-mat", mR:"cr-mat", mAs:"cr-mat", given:"cr-giv", rad:"cr-rad", com:"cr-giv", comA:"cr-giv", none:"cr-none", draw:"cr-draw" });
/* reasons in an order that is easy to look through: facts we start with, triangles, then the theorems */
const RORD = ["given", "rad", "com", "comA", "way", "vo", "line", "lineC", "point", "tri", "triE", "quad", "iso", "isoC", "pyth", "alt", "altC", "coC", "SSS", "SAS", "AAS", "RHS", "AAA", "mS", "mA", "mP", "mR", "mAs", "tanR"].concat(THEOREMS);
const inOrd = L => L.slice().sort((a, b) => RORD.indexOf(a) - RORD.indexOf(b));

/* ---------- where to look: a question for each reason, without naming it ---------- */
const LOOKQ = {
  given:"What are we told about this?", rad:"These lines go from the centre to the circle. What do we know about their lengths?", com:"Which side do the two triangles share?", comA:"Which angle do the two triangles share?",
  vo:"Two straight lines cross here. Which angles are opposite each other?", iso:"Two sides of this triangle are equal. Which angles does that make equal?", isoC:"Two angles of this triangle are equal. Which sides does that make equal?",
  tri:"Look at the three angles of this triangle. What do they add to?", triE:"One side of the triangle goes on past the corner. Which two angles does the outside angle equal?", quad:"What do the four angles of this quadrilateral add to, and which ones do you know?",
  line:"These angles are side by side on a straight line. What do they add to?", lineC:"What do these two angles add to? What does that tell us about their outside arms?", point:"These angles go all the way round a point. What do they add to?",
  alt:"Two lines are parallel, and another line crosses both. Look for a Z shape.", altC:"These angles make a Z shape, and they are equal. What does that tell us about the lines?", coC:"These two angles are between the lines, on the same side. What do they add to? What does that tell us?",
  SSS:"How many pairs of equal parts do the two triangles have now? Are the triangles congruent?", mS:"The triangles are congruent. Which sides match?", mR:"The triangles are similar. Which sides match?", AAA:"How many pairs of equal angles do the two triangles have now?",
  way:"The other triangle works in the same way.", tanR:"A tangent meets a radius here, at the point of contact. What angle do they make?", pyth:"There is a right-angled triangle here. Which side is the hypotenuse, and which lengths do you know?",
  perp:"A line from the centre meets the chord at right angles. What does it do to the chord?", mid:"A line from the centre meets the chord at its midpoint. At what angle?", equal:"The two chords are the same length. Compare the angles they make at the centre.",
  cen:"Follow the arms of both angles: they stand on the same arc. Where is the vertex of each one, at the centre or on the circle?", semi:"Does one side of this triangle go through the centre? What size is the angle opposite it?",
  same:"Follow the arms of both angles. Which arc does each one stand on?", cyc:"Are all four corners on the circle? Where are the two angles, compared with each other?", ext:"One side of the quadrilateral goes on past a corner. Which corner is opposite that one?",
  tanEq:"Two lines from the same point touch the circle. Compare their lengths.", altS:"One angle is between a tangent and a chord. Which angle is on the other side of that chord?", comC:"One line joins the centres. The other joins the points where the circles cross. How do they meet?",
  tou:"Two circles meet at just one point. Where is that point, compared with the two centres?", chP:"Two chords cross inside the circle. Multiply the two parts of each one.", secP:"Two lines from the same point cut the circle twice each. For each one, multiply the outside part by the whole length.",
  tanP:"One line touches the circle and the other cuts it twice, from the same point. Square the tangent.", none:"Is everything there that the theorem needs? Look closely.", "":"Put the lines above together. What do they give?"
};
["SAS", "AAS", "RHS"].forEach(k => { LOOKQ[k] = LOOKQ.SSS; }); LOOKQ.mA = "The triangles are congruent. Which angles match?"; LOOKQ.mP = "The triangles are congruent. Which parts match?"; LOOKQ.mAs = "The triangles are similar. Which angles match?";
Object.keys(LOOKQ).forEach(k => { if(k) HINTS[k] = () => LOOKQ[k]; });
["perp", "mid", "equal", "cen", "semi", "same", "cyc", "ext", "tanEq", "altS", "comC", "tou", "chP", "secP", "tanP", "tanR", "iso", "tri", "triE", "quad", "pyth", "line", "point"].forEach(k => { HINTS[k] = () => LOOKQ[k]; });

/* ---------- slips: a wrong value that comes from a known mistake ---------- */
function slipsC(r, u, v){
  const out = [], add = (x, msg) => { if(x != null && isFinite(x) && x > 0 && Math.abs(x - v) > .03) out.push({ x, msg }); }, a = u[0], b = u[1];
  if(a == null) return out;
  if(r === "cen"){ add(v > a ? a / 2 : a * 2, v > a ? "You halved it. The angle at the centre is the larger one." : "You doubled it. The angle at the circumference is the smaller one."); add(a, "Those two aren’t equal: one is at the centre, so it is twice the other."); add(180 - a, "They don’t add to 180°: one is twice the other."); }
  if(r === "same" || r === "altS" || r === "ext"){ add(180 - a, "These two angles are equal. They don’t add to 180°."); add(2 * a, "“Twice” is for an angle at the centre. These two are equal."); add(a / 2, "“Half” is for an angle at the centre and one at the circumference. These two are equal."); }
  if(r === "cyc"){ add(a, "Opposite angles of a cyclic quadrilateral add to 180°. They aren’t equal."); add(360 - a, "They add to 180°, not 360°."); add(90 - a, "They add to 180°, not 90°."); }
  if(r === "semi"){ add(180, "The angle at the centre is 180°. The angle in the semicircle is half of that."); }
  if(r === "tri" && b != null){ add(a + b, "That is the other two angles added. Take that away from 180°."); add(180 - a, "Take away both of the other angles."); add(180 - b, "Take away both of the other angles."); }
  if(r === "triE" && b != null){ add(180 - a - b, "That is the third angle of the triangle. The exterior angle equals the two opposite interior angles added."); add(a, "Add both of the opposite interior angles."); add(b, "Add both of the opposite interior angles."); }
  if(r === "iso"){ if(Math.abs(v - a) > .01){ add(180 - a, "That is both base angles together: share it equally."); add(a, "The equal angles are the base angles, opposite the equal sides."); } else { add(180 - 2 * a, "That is the angle between the equal sides. The base angles are equal to each other."); add((180 - a) / 2, "The angle you know is a base angle already. The other one is equal to it."); } }
  if(r === "quad"){ add(a, "The four angles add to 360°, and two of them are 90°."); add(360 - a, "Take away the two right angles as well."); add(2 * a, "“Twice” is for an angle at the circumference. This one is outside the circle."); }
  if(r === "tanR"){ add(180, "A tangent and the radius to its point of contact make a right angle."); }
  if(r === "perp" || r === "comC"){ add(2 * a, "That is the whole chord. The question asks for half of it."); add(a / 4, "Halve the chord once only."); if(Math.abs(v - a) < .01) add(a / 2, "The two halves are equal: the length you know is a half already."); else add(a, "That is the whole chord. It is cut in half."); }
  if(r === "tanEq"){ add(2 * a, "The two tangents from a point are equal."); add(a / 2, "The two tangents from a point are equal."); }
  if(r === "pyth" && b != null){ const h = Math.max(a, b, v); if(v < h){ add(Math.sqrt(a * a + b * b), "You added the squares. This side isn’t the hypotenuse, so take one square from the other."); add(Math.abs(a - b), "Square the lengths first."); add(Math.abs(a * a - b * b), "That is the square of the length: take the square root."); } else { add(a + b, "Square the lengths first."); add(a * a + b * b, "That is the square of the length: take the square root."); add(Math.sqrt(Math.abs(a * a - b * b)), "This side is the hypotenuse, so add the squares."); } }
  if(r === "tou"){ add(Math.abs(a - b), "That is for one circle inside the other. Here one is outside the other."); }
  if(r === "chP" || r === "secP"){ if(u.length === 3){ add(b * u[2] / a, "Multiply the two lengths on the same line. Then divide by the one you know on the other line."); add(a * u[2] / b, "Multiply the two lengths on the same line. Then divide by the one you know on the other line."); add(a * b, "That is the product. Divide it by the length you know on the other line."); add(a + b - u[2], "It is the products that are equal, not the sums."); } else if(u.length === 2) add(a * b, "That is the product of the two parts of AB. Both parts of the other chord are equal, so take the square root."); }
  if(r === "tanP"){ add(a * b, "That is the square of the tangent: take the square root."); add(Math.sqrt(a * Math.abs(b - a)), "It looks as if you used only the part of the secant inside the circle. Use the whole length from P."); add((a + b) / 2, "Multiply the two lengths, then take the square root."); }
  if(r === "equal"){ add(180 - a, "Equal chords make equal angles at the centre."); add(a / 2, "Equal chords make equal angles at the centre."); }
  return out;
}

/* =====================================================================
   A QUESTION WITH NUMBERS — a figure of our own in the tool's format.
   o: { cat, key, pts, lab, segs, circs, noO, base (what is known),
        words, ask, giv:{name:value}, draw:{ opts:[[id, words]], ok, seg, why },
        rows:[{ k, n (its name), v, u, r, p, uses:[names], l (the line, worked out), mk, lk (what is lit before checking), st (a statement), noR }] }
   The model has one step for each row. Before checking, a step lights up
   where to look and the value reads "?".
   ===================================================================== */
const NOTURN = new Set(["wt-two"]);
const mkR = o => ({ tab:2, own:true, P:{ rid:1, given:"", prove:"", every:"", meas:[], note:"" }, F:{ k:"own", pts:() => Object.assign({}, o.pts), segs:typeof o.segs === "string" ? K4.SG(o.segs) : o.segs, lab:o.lab, noO:!!o.noO, circs:() => o.circs || [["O", 1]], base:o.base || "", mv:"", drag:() => {}, ok:() => true },
  w:{ L:[], X:[], by:{}, goal:"", dseg:K4.SG(o.draw ? o.draw.seg : o.xseg || ""), dmk:"", say:"", lab:o.draw && o.draw.lab || "" }, given:"", prove:"", vals:null, num:null });
/* before checking: a value reads "?", a right angle isn't drawn as one, ticks aren't there yet */
const maskMk = s => (s || "").split(/\s+/).filter(Boolean).map(t => t[0] === "a" ? t.replace(/=[^*~]*/, "=?") : t[0] === "n" ? t.replace(/=.*/, "=?") : t[0] === "r" ? "a:" + t.slice(2) + "=?" : /^[tp]\d*:/.test(t) || t[0] === "-" ? "" : t).join(" ");
const SEGN = { rad:"rad" };
/* how a figure may be turned: anything at Mild and above, the usual way up at Sweet */
const turnOf = (level, o) => ({ st:{}, rot:o.noTurn ? 0 : level === "sweet" ? 0 : o.level2 ? pick([0, 180, 8, -8, 172]) : pick([0, 90, 180, 270, 24, -30, 150, 200]), flip:level === "sweet" ? false : Math.random() < .5 });
let picQ = null;
function NUMQ(level, o){
  const R = mkR(o), z = o.z || turnOf(level, o), mq = { tab:2, k:"own", w:0, z }, rows = o.rows, dr = o.draw;
  rows.forEach((r, i) => { const L = { id:"r" + i, s:r.l || "", by:[{ r:r.r || "", need:[], p:r.p || {} }], mk:r.mk || "", grn:i === rows.length - 1 }; R.w.L.push(L); R.w.by[L.id] = L; });
  R.w.goal = "r" + (rows.length - 1);
  R.src = o; R.want = o.want;
  return { R, mq };
}
/* the line of working: ∠ACB = ½ × 128° = 64° (reason) */
const lineW = r => `${K4.NB(K4.MH(r.l))}${r.r && !r.noR ? " " + WHYH(r.r, r.p) : r.nt ? ` <span class="why">(${r.nt})</span>` : ""}`;
const solOf = o => `<div class="sol">${o.draw ? `<div class="solL">Draw in ${o.draw.opts.find(x => x[0] === o.draw.ok)[1]}.</div>` : ""}${o.rows.map(r => `<div class="solL">${lineW(r)}</div>`).join("")}</div>`;
const FIGSZ = { W:480, H:330 };
const picFor = (it, lit) => { ENG.pic.reset(); const keep = it.lit; it.lit = lit || null; const h = ePic("pic", it.mq, it.R, "given", Object.assign({ maskV:{}, aria:"The figure for this question" }, FIGSZ, it.picO || {}, { ready:() => { ownSteps(it, true); } })); it.lit = keep; return h; };
/* =====================================================================
   WHICH THEOREM? — one step (the theorem first, then the value), then
   questions whose steps come from different theorems. Every figure is
   made from its angles or lengths, so the picture, the question and the
   answer can't disagree.
   ===================================================================== */
const onC = K4.onC, SGL = s => typeof s === "string" ? K4.SG(s) : s;
const evnR = (a, b) => 2 * rnd(Math.ceil(a / 2), Math.floor(b / 2));
const ringP = a => { const P = { O:[0, 0] }; Object.keys(a).forEach(k => { P[k] = onC(a[k]); }); return P; };
const sinDg = d => Math.sin(d * Math.PI / 180), cosDg = d => Math.cos(d * Math.PI / 180), acosDg = x => Math.acos(x) * 180 / Math.PI;
/* two secants (and a tangent) from P with lengths a, b and c, d: the circle that has them, as a unit circle with P on the left */
function secFig(a, b, c, d, dd){
  const k = a * b, r = Math.sqrt(dd * dd - k), P = [-dd / r, 0], h1 = acosDg((a + b) / 2 / dd), h2 = acosDg((c + d) / 2 / dd), ht = acosDg(Math.sqrt(k) / dd), at = (h, L) => K4.add2(P, K4.mul2(K4.dirV(h), L / r));
  return { P, h1, h2, ht, at, r };
}
/* ---------- one step: the tool's own quick questions, and more like them ---------- */
const WT1 = {
  mid:() => { const w = rnd(96, 132), P = ringP({ A:270 - w / 2, B:270 + w / 2 }); P.M = K4.mid(P.A, P.B); return { F:{ pts:P, lab:"OABM", segs:"AB:ch OM:dst" }, base:"t1:AM,MB", want:"a:OMA=?", ask:"M is the midpoint of the chord AB. How large is ∠OMA?", ans:"∠OMA = 90°", opts:["perp", "tanR", "semi"], why:"OM goes from the centre to the midpoint of the chord, so it is perpendicular to the chord." }; },
  equal:() => { const v = evnR(56, 104), a = rnd(150, 170), c = a + v + rnd(24, 60), P = ringP({ A:a, B:a + v, C:c, D:c + v }); return { F:{ pts:P, lab:"OABCD", segs:"AB:ch CD:ch OA:rad OB:rad OC:rad OD:rad" }, base:`t1:AB,CD a:AOB=${v}`, want:"a:COD=?", ask:`The chords AB and CD are equal, and ∠AOB = ${v}°. How large is ∠COD?`, ans:`∠COD = ${v}°`, opts:["cen", "same", "perp"], why:"AB and CD are equal chords, so they make equal angles at the centre." }; },
  secP:() => { const [a, b, c, d, dd] = pick([[4, 9, 3, 12, 8.6], [5, 20, 4, 25, 15.4], [6, 24, 8, 18, 16.4], [6, 12, 8, 9, 10.4]]), G = secFig(a, b, c, d, dd), P = { O:[0, 0], P:G.P, A:G.at(G.h1, a), B:G.at(G.h1, b), C:G.at(-G.h2, c), D:G.at(-G.h2, d) }; return { F:{ pts:P, lab:"ABCDP", noO:true, segs:"PB:ink:0:.14 PD:ink:0:.14" }, base:`n:PA=${a} n:PC=${c}`, want:"", ask:`PA = ${a} cm, PB = ${b} cm and PC = ${c} cm. How long is PD?`, ans:`PD = ${d} cm`, u:[a, b, c], opts:["chP", "tanEq", "tanP"], why:"Two secants from the same point: PA × PB = PC × PD." }; },
  tou:() => { const [a, b] = pick([[5, 3], [6, 4], [7, 4], [8, 5], [9, 6], [7, 5]]), k = b / a; return { F:{ pts:{ O:[0, 0], T:[1, 0], P:[1 + k, 0] }, circs:[["O", 1], ["P", k]], lab:"OPT", segs:"OT:rad PT:dst" }, base:`n:OT=${a} n:PT=${b}`, want:"", ask:`The two circles touch at T. O and P are their centres, OT = ${a} cm and PT = ${b} cm. How long is OP?`, ans:`OP = ${a + b} cm`, u:[a, b], opts:["comC", "tanEq", "perp"], why:"The circles touch, so O, T and P are in a straight line, and the two radii add." }; },
  tanR:() => { const h = rnd(48, 60), P = { O:[0, 0], T:onC(h), P:[1 / cosDg(h), 0] }; return { F:{ pts:P, lab:"OTP", segs:"PT:tan:0:.26 OT:rad OP:dst" }, base:"", want:"a:OTP=?", ask:"PT is a tangent, touching the circle at T. How large is ∠OTP?", ans:"∠OTP = 90°", opts:["semi", "mid", "altS"], why:"OT is the radius to the point of contact, so it is perpendicular to the tangent." }; },
  /* look-alikes: something the theorem needs isn't there */
  tCyc:() => { const P = ringP({ A:rnd(196, 206), B:270 + rnd(-8, 8), C:rnd(332, 344) }), v = Math.round(K4.angB(P.B, P.A, P.C)); P.D = K4.mul2(onC(rnd(80, 100)), .62); const w = K4.angB(P.D, P.A, P.C); if(Math.abs(K4.angB(P.B, P.A, P.C) - v) > .01 || Math.abs(w + v - 180) < 8 || Math.abs(w - 90) < 3) return null; return { F:{ pts:P, lab:"ABCD", noO:true, segs:"AB:ch BC:ch CD:ink DA:ink" }, trap:"cyc", base:`a:ABC=${v}`, want:"a:ADC=?", ok:"none", opts:["cyc", "same", "cen"], ask:`∠ABC = ${v}°. How large is ∠ADC?`, ans:"We can’t tell. D isn’t on the circle.", why:"A cyclic quadrilateral has all four corners on the circle. D is inside it." }; },
  tPerp:() => { const w = rnd(104, 126), P = ringP({ A:270 - w / 2, B:270 + w / 2 }), n = rnd(4, 7); P.M = [P.A[0] + .3 * (P.B[0] - P.A[0]), P.A[1]]; return { F:{ pts:P, lab:"OABM", segs:"AB:ch OM:dst" }, trap:"perp", base:"n:AM=" + n, want:"n:MB=?", ok:"none", opts:["perp", "mid", "chP"], ask:`OM meets the chord AB at M, and AM = ${n} cm. How long is MB?`, ans:"We can’t tell. Nobody said that OM is perpendicular to AB.", why:"There is no right angle at M, and M isn’t given as the midpoint. The theorem needs one of these." }; },
  tCenX:() => { const v = evnR(104, 136), P = ringP({ A:270 - v / 2, B:270 + v / 2, C:rnd(74, 106) }); P.K = [.02, .3]; P.P = [rnd(-4, 4) / 100, -.26]; const w = Math.round(K4.angB(P.P, P.A, P.B)); const E0 = K4.angB(P.P, P.A, P.B); if(Math.abs(E0 - w) > .4) return null; return { F:{ pts:P, lab:"OABCP", segs:"CA:ch CB:ch PA:ink PB:ink" }, trap:"cen", base:`a:APB=${w}`, want:"a:ACB=?", ok:"none", opts:["cen", "same", "cyc"], ask:`O is the centre of the circle, and ∠APB = ${w}°. How large is ∠ACB?`, ans:"We can’t tell. P isn’t the centre.", why:"“Twice” is for an angle at the centre. This angle is at P, and the centre is O." }; },
  tTanQ:() => { const n = rnd(6, 11), h = rnd(54, 60), px = 1 / cosDg(h), P = { O:[0, 0], P:[px, 0], A:onC(h) }, u = K4.dirV(180 + rnd(17, 21)), m = -(px * u[0]), q = Math.sqrt(m * m - px * px + 1); P.B = K4.add2(P.P, K4.mul2(u, m - q)); return { F:{ pts:P, lab:"OABP", segs:"PA:tan:0:.24 PB:ink:0:1.1" }, trap:"tanEq", base:"n:PA=" + n, want:"n:PB=?", ok:"none", opts:["tanEq", "tanP", "perp"], ask:`PA touches the circle at A, and PA = ${n} cm. How long is PB?`, ans:"We can’t tell. PB isn’t a tangent.", why:"Follow the line PB: it goes inside the circle. The theorem needs two tangents." }; }
};
const ONE_SET = { ang:["cen", "semi", "same", "cyc", "ext", "equal"], tan:["tanR", "tanEq", "altS"], len:["perp", "mid", "chP", "secP", "tanP", "comC", "tou"] };
const ONECAT = k => ONE_SET.ang.includes(k) ? "wt-ang" : ONE_SET.tan.includes(k) ? "wt-tan" : "wt-len";
const TRAPK = ["tQuad", "tArc", "tDia", "tTan", "tCyc", "tPerp", "tCenX", "tTanQ"];
const TRAPLV = { sweet:["tDia", "tArc", "tCyc", "tTanQ"], mild:["tDia", "tArc", "tTan", "tCyc", "tPerp", "tCenX", "tTanQ"], medium:["tQuad", "tTan", "tPerp", "tCenX", "tArc", "tCyc"], spicy:["tQuad", "tTan", "tCenX", "tPerp"] };
/* the numbers a one-step question starts from (for the slips) */
const baseVals = d => d.u || (d.base.match(/=([\d.]+)/g) || []).map(x => +x.slice(1));
function oneStep(level, k){
  let d = null; for(let i = 0; i < 400 && !d; i++) d = (WT1[k] || K4.WH[k])();
  if(!d) return null;
  const ok = d.ok || k, F = d.F, trap = TRAPK.includes(k), m = d.ans.match(/^(∠?[A-Z]+) = ([\d.]+)(°| cm)$/), nW = level === "sweet" ? 2 : 3;
  /* the theorems to choose from: the right one, others it is confused with, and always “none of these” */
  const wrong = distinct(d.opts.concat(K4.CONF[ok] || [], K4.CONF[d.trap] || [], ["same", "cyc", "tanEq"]).filter(x => x !== ok && (K4.THK[x] || x === "tanR"))).slice(0, nW + 1);
  const ths = inOrd((ok === "none" ? wrong : [ok].concat(wrong)).slice(0, nW + 1));
  const lx = d.lx ? d.lx(Object.assign({ O:[0, 0] }, F.pts)) : null, val = m ? +m[2] : null, unit = m ? m[3].trim() : "", wantN = d.want ? (d.want[0] === "a" ? "∠" : "") + d.want.slice(2).replace(/=.*/, "") : (d.ask.match(/How (?:long|large) is (∠?[A-Z]+)/) || [])[1];
  const sq = val === 90 && /^a/.test(d.want), ansMk = !m ? "" : sq ? `-${d.want.replace("=?", "=")} r:${d.want.slice(2, 5)}` : d.want ? d.want.replace("?", String(val)) : unit === "cm" ? `s:${m[1]}` : "";
  const o = { pts:Object.assign({ O:[0, 0] }, F.pts, lx || {}), lab:F.lab, noO:F.noO, circs:F.circs, segs:F.segs, xseg:d.lseg || "", base:`${d.base} ${d.want}`, noTurn:["tanEq", "tanP", "secP", "comC", "tou", "tTanQ", "tPerp"].includes(k) && level !== "spicy", xlab:d.ldot ? "K" : "",
    rows:[{ r:ok === "none" ? "" : ok, l:m ? d.ans : "", mk:`${ansMk} ${d.lit && !/^r:/.test(d.lit) ? d.lit : ""}`, v:val, u:unit }] };
  const Z = NUMQ(level, o), text = K4.NB(K4.MH2(d.ask));
  const looks = { cen:d.lit, same:d.lit, semi:"s:AB", tDia:"s:AB", tArc:d.lit, perp:"s:OM s:AB", mid:"s:OM s:AB", tPerp:"s:OM s:AB", tanEq:"s:PA s:PB", tTanQ:"s:PA s:PB", altS:"s:ST s:AB", tTan:"s:ST s:AB", comC:"s:OP s:AB", tou:"s:OP", chP:"s:AB s:CD", secP:"s:PB s:PD", tanP:"s:PT s:PB", tanR:"s:PT s:OT", equal:"s:AB s:CD", ext:"s:CE", cyc:"s:AB s:BC s:CD s:DA", tCyc:"s:AB s:BC s:CD s:DA", tQuad:"s:OA s:AB s:BC s:OC", tCenX:"s:PA s:PB" }[k] || "";
  const lookT = { tQuad:"Look at the four corners of OABC. Is each one on the circle? Which arc does ∠ABC stand on?", tDia:"Follow AB. Does it go through the centre?", tArc:LOOKQ.same, tCyc:LOOKQ.cyc, tPerp:"What do we know about OM and AB? What does the theorem need?", tCenX:"Follow the arms of both angles. Where is the vertex of each one?", tTanQ:"Follow both lines from P. Does each one touch the circle?", tTan:"Follow ST. Does it touch the circle, or cut it?" }[k] || LOOKQ[ok];
  const s = stepOf(trap && ok === "none" ? "wt-none" : trap ? "wt-ang" : ONECAT(ok), "th", { ok, alts:ALT1[k] || [], ths, trap:d.trap || null, nm:wantN, unit:/^∠/.test(wantN) ? "°" : "cm", ans:val, vals:["", ""], th:null, slips:ok === "none" || !m ? [] : slipsC(ok, baseVals(d), val),
    whyT:`${K4.NB(K4.MH2(d.why))}`, ansT:d.ans, decoy:d.trap || (ok === "none" ? d.opts[0] : null) });
  const it = itemOf({ cat:s.cat, eng:"pic", mq:Z.mq, R:Z.R, stop:"last", start:"given", same:true, q:text, key:"th-" + (trap ? k : ok) }, [], s);
  it.model = set => {
    const st = [{ id:"card" }, { id:"given", t:"What we know", tip:"Look at what is marked. What do we want to find?", dur:600, on:[] }, { id:"look", t:"Where to look", tip:lookT, dur:800, on:[], lit:looks }];
    if(set) st.push({ id:"ans", t:ok === "none" ? "We can’t tell" : cap(RSN(ok)), tip:ok === "none" ? `<b>${K4.NB(K4.MH2(d.ans))}</b> ${s.whyT}` : `${s.whyT} <b>${K4.NB(K4.MH2(d.ans))}</b>`, dur:1000, d:1, on:["r0"], cur:"r0" });
    return st;
  };
  it.pic = picFor(it);
  return it;
}

/* ---------- several steps, from different theorems ----------
   Each maker gives { words, rows, … } (see NUMQ). l is the line as it is written; uses are the numbers it starts from. */
const A_ = (k, v) => `a:${k}=${v}`;
const WTC = {
  semiSame:() => { const a = rnd(24, 40), P = ringP({ A:180, B:0, C:2 * a, D:-rnd(56, 100) }), b = 90 - a; return { pts:P, lab:"OABCD", segs:"AB:dst AC:ch CB:ch AD:ch DC:ch", base:A_("CAB", a), want:"a:ADC=?", words:`AB is a diameter, and ∠CAB = ${a}°.`, ask:"Find ∠ADC.", rows:[
    { k:"ACB", v:90, r:"semi", uses:[], l:"∠ACB = 90°", mk:"r:ACB s:AB" }, { k:"ABC", v:b, r:"tri", p:{ tri:"ABC" }, uses:[90, a], l:`∠ABC = 180° − 90° − ${a}° = ${b}°`, mk:`${A_("ABC", b)} f:ABC` }, { k:"ADC", v:b, r:"same", p:{ arc:"AC" }, uses:[b], l:`∠ADC = ∠ABC = ${b}°`, mk:`${A_("ADC", b)} c:AC-B` }] }; },
  cenCyc:() => { const v = evnR(104, 148), P = ringP({ A:270 - v / 2, C:270 + v / 2, B:270 + rnd(-16, 16), D:90 + rnd(-24, 24) }), h = v / 2; return { pts:P, lab:"OABCD", segs:"OA:rad OC:rad AB:ch BC:ch CD:ch DA:ch", base:A_("AOC", v), want:"a:ABC=?", words:`O is the centre, and ∠AOC = ${v}°.`, ask:"Find ∠ABC.", rows:[
    { k:"ADC", v:h, r:"cen", uses:[v], l:`∠ADC = ½ × ${v}° = ${h}°`, mk:`${A_("ADC", h)} c:AC-D` }, { k:"ABC", v:180 - h, r:"cyc", alts:["cen"], p:{ q:"ABCD" }, uses:[h], l:`∠ABC = 180° − ${h}° = ${180 - h}°`, mk:`${A_("ABC", 180 - h)}` }] }; },
  altCen:() => { const v = rnd(48, 68), P = ringP({ A:270, B:270 + 2 * v, C:rnd(150, 176) }); P.T = [1.2, -1]; P.S = [-1.2, -1]; return { pts:P, lab:"OABCST", segs:"ST:tan:.12:.12 AB:ch BC:ch CA:ch OA:rad OB:rad", base:A_("TAB", v), want:"a:AOB=?", words:`SAT is a tangent, touching the circle at A. O is the centre, and ∠TAB = ${v}°.`, ask:"Find ∠AOB.", rows:[
    { k:"ACB", v, r:"altS", uses:[v], l:`∠ACB = ∠TAB = ${v}°`, mk:A_("ACB", v) + " s:AB" }, { k:"AOB", v:2 * v, r:"cen", uses:[v], l:`∠AOB = 2 × ${v}° = ${2 * v}°`, mk:`${A_("AOB", 2 * v)} c:AB-C` }] }; },
  twoTanAlt:() => { const h = rnd(54, 63), p = 180 - 2 * h, P = { O:[0, 0], A:onC(h), B:onC(-h), P:[1 / cosDg(h), 0], C:onC(180 + rnd(-26, 26)) }; return { pts:P, lab:"ABCP", noO:true, noTurn:true, segs:"PA:tan:0:.24 PB:tan:0:.24 AB:ch AC:ch BC:ch", base:A_("APB", p), want:"a:ACB=?", words:`PA and PB are tangents, touching the circle at A and B. ∠APB = ${p}°.`, ask:"Find ∠ACB.", rows:[
    { st:true, k:"eq", n:"PA = PB", r:"tanEq", l:"PA = PB", mk:"t1:PA,PB s:PA s:PB" }, { k:"PAB", v:h, r:"iso", p:{ tri:"PAB" }, uses:[p], l:`∠PAB = (180° − ${p}°) ÷ 2 = ${h}°`, mk:`${A_("PAB", h)} f:PAB` }, { k:"ACB", v:h, r:"altS", uses:[h], l:`∠ACB = ∠PAB = ${h}°`, mk:A_("ACB", h) + " s:AB" }] }; },
  tanRad:() => { const p = evnR(26, 38), P = { O:[0, 0], T:onC(90 - p), P:[1 / sinDg(p), 0], A:onC(180) }, q = 90 - p; return { pts:P, lab:"OTPA", noTurn:true, segs:"PT:tan:0:.24 PA:dst OT:rad TA:ch", base:A_("TPA", p), want:"a:PAT=?", words:`PT is a tangent, touching the circle at T. PA goes through the centre O, and ∠TPA = ${p}°.`, ask:"Find ∠PAT.", rows:[
    { k:"OTP", v:90, r:"tanR", uses:[], l:"∠OTP = 90°", mk:"r:OTP s:OT s:PT" }, { k:"TOP", v:q, r:"tri", p:{ tri:"OTP" }, uses:[90, p], l:`∠TOP = 180° − 90° − ${p}° = ${q}°`, mk:`${A_("TOP", q)} f:OTP` }, { k:"PAT", v:q / 2, r:"cen", alts:["triE", "iso"], uses:[q], l:`∠PAT = ½ × ${q}° = ${q / 2}°`, mk:A_("PAT", q / 2) }] }; },
  extIso:() => { const w = evnR(100, 124), b = 200 + rnd(-8, 8), v = 180 - w, P = ringP({ A:b - w, B:b, C:b + w, D:b + 180 + rnd(-8, 8) }); P.E = K4.add2(P.D, K4.mul2(K4.norm(K4.sub2(P.D, P.C)), .6)); return { pts:P, lab:"ABCDE", noO:true, segs:"AB:ch BC:ch CD:ch DA:ch AC:ink DE:ink", base:`t1:AB,BC ${A_("ADE", v)}`, want:"a:BAC=?", words:`ABCD is a cyclic quadrilateral with AB = BC. CDE is a straight line, and ∠ADE = ${v}°.`, ask:"Find ∠BAC.", rows:[
    { k:"ABC", v, r:"ext", p:{ q:"ABCD" }, uses:[v], l:`∠ABC = ∠ADE = ${v}°`, mk:`${A_("ABC", v)} s:CE` }, { k:"BAC", v:w / 2, r:"iso", p:{ tri:"ABC" }, uses:[v], l:`∠BAC = (180° − ${v}°) ÷ 2 = ${w / 2}°`, mk:`${A_("BAC", w / 2)} f:ABC` }] }; },
  sameTri:() => { const a = rnd(26, 40), p = rnd(66, 88), q = rnd(82, 104), s = (p + q) % 2 ? 1 : 0, P = ringP({ A:200, B:200 + p + s, C:200 + p + s + 2 * a, D:200 + p + s + 2 * a + q }), e = (p + s + q) / 2; P.X = K4.cr3(P.A, P.C, P.B, P.D); if(360 - p - s - 2 * a - q < 40) return null; return { pts:P, lab:"ABCDX", noO:true, segs:"AC:ink BD:ink AB:ch DC:ch", base:`${A_("BAC", a)} ${A_("DXC", e)}`, want:"a:ACD=?", words:`The chords AC and BD cross at X. ∠BAC = ${a}° and ∠DXC = ${e}°.`, ask:"Find ∠ACD.", rows:[
    { k:"BDC", v:a, r:"same", p:{ arc:"BC" }, uses:[a], l:`∠BDC = ∠BAC = ${a}°`, mk:`${A_("BDC", a)} c:BC-A` }, { k:"ACD", v:180 - e - a, r:"tri", p:{ tri:"XCD" }, uses:[e, a], l:`∠ACD = 180° − ${e}° − ${a}° = ${180 - e - a}°`, mk:`${A_("ACD", 180 - e - a)} f:XCD` }] }; },
  perpPyth:() => { const [m, h, r] = pick([[8, 6, 10], [12, 5, 13], [6, 8, 10], [12, 9, 15], [15, 8, 17], [4, 3, 5], [24, 7, 25]]), t = acosDg(h / r), P = ringP({ A:270 - t, B:270 + t }); P.M = K4.mid(P.A, P.B); return { pts:P, lab:"OABM", segs:"AB:ch OM:dst OA:rad", base:`r:OMA n:OM=${h}`, want:"n:OA=?", words:`OM is perpendicular to the chord AB. AB = ${2 * m} cm and OM = ${h} cm.`, ask:"Find the radius OA.", rows:[
    { k:"AM", len:1, v:m, r:"perp", uses:[2 * m], l:`AM = ${2 * m} ÷ 2 = ${m} cm`, mk:`n:AM=${m} s:AB` }, { k:"OA", len:1, v:r, r:"pyth", uses:[m, h], l:`OA² = ${m}² + ${h}² = ${r * r}, so OA = ${r} cm`, mk:`n:OA=${r} f:OMA` }] }; },
  tanPyth:() => { const [r, t, d] = pick([[5, 12, 13], [6, 8, 10], [8, 15, 17], [9, 12, 15], [7, 24, 25], [12, 16, 20]].filter(x => x[2] / x[0] < 2.7)), h = acosDg(r / d), P = { O:[0, 0], T:onC(h), P:[d / r, 0] }; return { pts:P, lab:"OTP", noTurn:true, segs:"PT:tan:0:.24 OT:rad OP:dst", base:`n:OT=${r} n:OP=${d}`, want:"n:PT=?", words:`PT is a tangent, touching the circle at T. The radius is ${r} cm, and OP = ${d} cm.`, ask:"Find PT.", rows:[
    { k:"OTP", v:90, r:"tanR", uses:[], l:"∠OTP = 90°", mk:"r:OTP s:OT s:PT" }, { k:"PT", len:1, v:t, r:"pyth", uses:[d, r], l:`PT² = ${d}² − ${r}² = ${t * t}, so PT = ${t} cm`, mk:`n:PT=${t} f:OTP` }] }; },
  diaChords:() => { const [a, b, c] = pick([[4, 9, 6], [2, 8, 4], [3, 12, 6], [8, 18, 12], [4, 16, 8], [5, 20, 10]]), r = (a + b) / 2, x = (a - r) / r, P = { O:[0, 0], A:[-1, 0], B:[1, 0], P:[x, 0], C:[x, c / r], D:[x, -c / r] }; return { pts:P, lab:"OABCDP", segs:"AB:dst CD:ch", base:`r:BPC n:PA=${a} n:PB=${b}`, want:"n:PC=?", words:`AB is a diameter, and it is perpendicular to the chord CD. PA = ${a} cm and PB = ${b} cm.`, ask:"Find PC.", rows:[
    { st:true, k:"eq", n:"PC = PD", r:"perp", l:"PC = PD", mk:"t1:PC,PD s:CD" }, { k:"PC", len:1, v:c, r:"chP", uses:[a, b], l:`PC × PC = ${a} × ${b} = ${a * b}, so PC = ${c} cm`, mk:`n:PC=${c} s:AB s:CD` }] }; },
  tanSecTwo:() => { const [a, b, t] = pick([[4, 9, 6], [8, 18, 12], [9, 16, 12], [9, 25, 15], [3, 12, 6]]), F = K4.unitC({ P:[0, 0], A:[a, 0], B:[b, 0], T:K4.mul2(K4.dirV(-rnd(18, 46)), t) }, "ABT"), T2 = K4.tanPts(F.P); F.S = K4.dist(T2[0], F.T) < K4.dist(T2[1], F.T) ? T2[1] : T2[0]; if(K4.angB(F.P, F.S, F.B) < 17 || K4.angB(F.P, F.T, F.B) < 17) return null; return { pts:F, lab:"ABPTS", noO:true, noTurn:true, segs:"PB:ink:0:.16 PT:tan:0:.24 PS:tan:0:.24", base:`n:PA=${a}`, want:"n:PS=?", words:`PT and PS are tangents, and PAB is a secant. PA = ${a} cm and PB = ${b} cm.`, ask:"Find PS.", rows:[
    { k:"PT", len:1, v:t, r:"tanP", uses:[a, b], l:`PT² = ${a} × ${b} = ${a * b}, so PT = ${t} cm`, mk:`n:PT=${t} s:PT s:PB` }, { k:"PS", len:1, v:t, r:"tanEq", uses:[t], l:`PS = PT = ${t} cm`, mk:`n:PS=${t} s:PS s:PT` }] }; },
  comPyth:() => { const [m, r1, r2, x, y] = pick([[12, 13, 15, 5, 9], [8, 10, 17, 6, 15], [12, 13, 20, 5, 16], [15, 17, 25, 8, 20], [24, 25, 30, 7, 18]]), k = r2 / r1, h = m / r1, P = { O:[0, 0], P:[(x + y) / r1, 0], M:[x / r1, 0], A:[x / r1, h], B:[x / r1, -h] }; return { pts:P, circs:[["O", 1], ["P", k]], lab:"OPABM", noTurn:true, segs:"OP:ink AB:ch OA:rad PA:dst", base:`n:OA=${r1} n:PA=${r2}`, want:"", words:`Two circles, centres O and P, cross at A and B. OP and AB meet at M. AB = ${2 * m} cm, OA = ${r1} cm and PA = ${r2} cm.`, ask:"Find the distance OP.", rows:[
    { k:"AM", len:1, v:m, r:"comC", uses:[2 * m], l:`AM = ${2 * m} ÷ 2 = ${m} cm, and OP ⊥ AB`, mk:`n:AM=${m} r:OMA s:AB s:OP` }, { k:"OM", len:1, v:x, r:"pyth", uses:[r1, m], l:`OM² = ${r1}² − ${m}² = ${x * x}, so OM = ${x} cm`, mk:`n:OM=${x} f:OMA` }, { k:"MP", len:1, v:y, r:"pyth", uses:[r2, m], l:`MP² = ${r2}² − ${m}² = ${y * y}, so MP = ${y} cm`, mk:`n:MP=${y} f:PMA` }, { k:"OP", len:1, v:x + y, noR:1, uses:[x, y], l:`OP = ${x} + ${y} = ${x + y} cm`, nt:"add the two parts", mk:"s:OP" }] }; },
  tanQuad:() => { const h = rnd(54, 63), p = 180 - 2 * h, P = { O:[0, 0], A:onC(h), B:onC(-h), P:[1 / cosDg(h), 0], C:onC(180 + rnd(-20, 20)), D:onC(rnd(-8, 8)) }; return { pts:P, lab:"OABCDP", noTurn:true, segs:"PA:tan:0:.24 PB:tan:0:.24 OA:rad OB:rad AC:ch BC:ch AD:ch DB:ch", base:A_("APB", p), want:"a:ADB=?", words:`PA and PB are tangents, touching the circle at A and B. O is the centre, and ∠APB = ${p}°.`, ask:"Find ∠ADB.", rows:[
    { k:"OAP", v:90, r:"tanR", uses:[], l:"∠OAP = ∠OBP = 90°", mk:"r:OAP r:OBP" }, { k:"AOB", v:2 * h, r:"quad", p:{ q:"OAPB" }, uses:[p], l:`∠AOB = 360° − 90° − 90° − ${p}° = ${2 * h}°`, mk:`${A_("AOB", 2 * h)} s:OA s:AP s:PB s:OB` }, { k:"ACB", v:h, r:"cen", uses:[2 * h], l:`∠ACB = ½ × ${2 * h}° = ${h}°`, mk:`${A_("ACB", h)} c:AB-C` }, { k:"ADB", v:180 - h, r:"cyc", alts:["cen"], p:{ q:"ADBC" }, uses:[h], l:`∠ADB = 180° − ${h}° = ${180 - h}°`, mk:A_("ADB", 180 - h) }] }; },
  semiAlt:() => { const v = rnd(28, 40), P = ringP({ A:180, B:0, C:2 * v }), u = K4.tanV(2 * v); P.T = K4.sub2(P.C, K4.mul2(u, 1.05)); P.S = K4.add2(P.C, K4.mul2(u, .85)); return { pts:P, lab:"OABCST", segs:"ST:tan:.06:.06 AB:dst AC:ch CB:ch", base:A_("TCB", v), want:"a:ABC=?", words:`AB is a diameter, and SCT is the tangent at C. ∠TCB = ${v}°.`, ask:"Find ∠ABC.", rows:[
    { k:"CAB", v, r:"altS", uses:[v], l:`∠CAB = ∠TCB = ${v}°`, mk:`${A_("CAB", v)} s:CB` }, { k:"ACB", v:90, r:"semi", uses:[], l:"∠ACB = 90°", mk:"r:ACB s:AB" }, { k:"ABC", v:90 - v, r:"tri", p:{ tri:"ABC" }, uses:[90, v], l:`∠ABC = 180° − 90° − ${v}° = ${90 - v}°`, mk:`${A_("ABC", 90 - v)} f:ABC` }] }; },
  tanSecAng:() => { const a = rnd(28, 38), p = rnd(26, 36), g = 2 * (180 - 2 * a - p), T = 122, P = ringP({ T, A:T + 2 * a, B:T + 2 * a + g }); P.P = K4.cr3(P.A, P.B, P.T, K4.add2(P.T, K4.tanV(T))); if(Math.hypot(P.P[0], P.P[1]) > 2.5) return null; return { pts:P, lab:"TABP", noO:true, noTurn:true, segs:"PT:tan:0:.24 PB:ink:0:.16 TA:ch TB:ch", base:`${A_("PTA", a)} ${A_("TPA", p)}`, want:"a:ATB=?", words:`PT is a tangent, and PAB is a secant. ∠PTA = ${a}° and ∠TPA = ${p}°.`, ask:"Find ∠ATB.", rows:[
    { k:"TBA", v:a, r:"altS", uses:[a], l:`∠TBA = ∠PTA = ${a}°`, mk:`${A_("TBA", a)} s:TA` }, { k:"TAB", v:a + p, r:"triE", alts:["tri"], p:{ tri:"PTA" }, uses:[a, p], l:`∠TAB = ${a}° + ${p}° = ${a + p}°`, mk:`${A_("TAB", a + p)} f:PTA` }, { k:"ATB", v:180 - 2 * a - p, r:"tri", p:{ tri:"TAB" }, uses:[a, a + p], l:`∠ATB = 180° − ${a}° − ${a + p}° = ${180 - 2 * a - p}°`, mk:`${A_("ATB", 180 - 2 * a - p)} f:TAB` }] }; },
  equalCen:() => { const v = rnd(46, 66), b = 270 + rnd(-6, 6), P = ringP({ A:b - v, B:b, C:b + v, D:b + 180 + rnd(-22, 22) }); return { pts:P, lab:"OABCD", segs:"AB:ch BC:ch OA:rad OB:rad OC:rad AD:ch CD:ch", base:`t1:AB,BC ${A_("AOB", v)}`, want:"a:ADC=?", words:`O is the centre. The chords AB and BC are equal, and ∠AOB = ${v}°.`, ask:"Find ∠ADC.", rows:[
    { k:"BOC", v, r:"equal", uses:[v], l:`∠BOC = ∠AOB = ${v}°`, mk:`${A_("BOC", v)} s:AB s:BC` }, { k:"ADC", v, r:"cen", uses:[2 * v], l:`∠ADC = ½ × ∠AOC = ½ × ${2 * v}° = ${v}°`, mk:`${A_("ADC", v)} c:AC-D` }] }; },
  midCen:() => { const w = evnR(46, 68), a = 90 - w, P = ringP({ A:270 - w, B:270 + w, C:90 }); P.M = K4.mid(P.A, P.B); return { pts:P, lab:"OABCM", segs:"AB:ch CM:dst OA:rad CA:ch", base:`t1:AM,MB ${A_("OAM", a)}`, want:"a:ACM=?", words:`M is the midpoint of the chord AB, and CM goes through the centre O. ∠OAM = ${a}°.`, ask:"Find ∠ACM.", rows:[
    { k:"OMA", v:90, r:"mid", uses:[], l:"∠OMA = 90°", mk:"r:OMA s:OM s:AB" }, { k:"AOM", v:w, r:"tri", p:{ tri:"OMA" }, uses:[90, a], l:`∠AOM = 180° − 90° − ${a}° = ${w}°`, mk:`${A_("AOM", w)} f:OMA` }, { k:"ACM", v:w / 2, r:"cen", uses:[w], l:`∠ACM = ½ × ${w}° = ${w / 2}°`, mk:A_("ACM", w / 2) }] }; },
  touTan:() => { const [a, b, d, t] = pick([[5, 8, 13, 12], [6, 4, 10, 8], [8, 9, 17, 15], [9, 6, 15, 12], [10, 16, 26, 24], [12, 8, 20, 16]]), k = b / a, h = acosDg(a / d), P = { O:[0, 0], P:[d / a, 0], T:[1, 0], S:onC(h) }; return { pts:P, circs:[["O", 1], ["P", k]], lab:"OPTS", noTurn:true, segs:"OT:rad PT:dst PS:tan:0:.24 OS:rad", base:`n:OT=${a} n:PT=${b}`, want:"n:PS=?", words:`Two circles, centres O and P, touch at T. PS is a tangent to the circle with centre O. The radii are ${a} cm and ${b} cm.`, ask:"Find PS.", rows:[
    { k:"OP", len:1, v:d, r:"tou", uses:[a, b], l:`OTP is a straight line, so OP = ${a} + ${b} = ${d} cm`, mk:"s:OP" }, { k:"OSP", v:90, r:"tanR", uses:[], l:"∠OSP = 90°", mk:"r:OSP s:OS s:PS" }, { k:"PS", len:1, v:t, r:"pyth", uses:[d, a], l:`PS² = ${d}² − ${a}² = ${t * t}, so PS = ${t} cm`, mk:`n:PS=${t} f:OSP` }] }; },
  secTan:() => { const [a, b, c, d, dd, t] = pick([[5, 20, 4, 25, 15.4, 10], [6, 24, 8, 18, 16.4, 12], [3, 12, 4, 9, 8.6, 6]]), G = secFig(a, b, c, d, dd), P = { O:[0, 0], P:G.P, A:G.at(G.h1 < G.h2 ? G.h1 : -G.h1, a), B:G.at(G.h1 < G.h2 ? G.h1 : -G.h1, b), C:G.at(G.h1 < G.h2 ? -G.h2 : G.h2, c), D:G.at(G.h1 < G.h2 ? -G.h2 : G.h2, d), T:G.at(G.ht, t) }; return { pts:P, lab:"ABCDPT", noO:true, noTurn:true, segs:"PB:ink:0:.14 PD:ink:0:.14 PT:tan:0:.2", base:`n:PA=${a} n:PC=${c}`, want:"n:PT=?", words:`PT is a tangent, and PAB and PCD are secants. PA = ${a} cm, PB = ${b} cm and PC = ${c} cm.`, ask:"Find PD and PT.", rows:[
    { k:"PD", len:1, v:d, r:"secP", uses:[a, b, c], l:`${c} × PD = ${a} × ${b} = ${a * b}, so PD = ${d} cm`, mk:`s:PB s:PD` }, { k:"PT", len:1, v:t, r:"tanP", uses:[a, b], l:`PT² = ${a} × ${b} = ${a * b}, so PT = ${t} cm`, mk:`n:PT=${t} s:PT s:PB` }] }; },
  /* a line to draw in first */
  twoCirc:() => { const z = K4.newZ("par2"), v = K4.wholeX("par2", z).x, F = FIG.par2; z.rot = 0; return { pts:F.pts(z.st), circs:F.circs(z.st), z:{ st:{}, rot:0, flip:z.flip }, lab:"ABCDEF", noO:true, segs:"CD:ink EF:ink CE:ch DF:ch", base:A_("ACE", v), want:"a:ADF=?", words:`Two circles cross at A and B. CAD and EBF are straight lines, and ∠ACE = ${v}°.`, ask:"Find ∠ADF.",
    draw:{ opts:[["ab", "the common chord AB"], ["cf", "the line CF"], ["ta", "the tangent at A"]], ok:"ab", seg:"AB:ink", why:"It makes two cyclic quadrilaterals that share a side." }, rows:[
    { k:"ABF", v, r:"ext", alts:["cyc"], p:{ q:"CABE" }, uses:[v], l:`∠ABF = ∠ACE = ${v}°`, mk:`${A_("ABF", v)} s:EF` }, { k:"ADF", v:180 - v, r:"cyc", p:{ q:"ABFD" }, uses:[v], l:`∠ADF = 180° − ${v}° = ${180 - v}°`, mk:A_("ADF", 180 - v) }] }; },
  semiCyc:() => { const a = rnd(26, 40), P = ringP({ A:180, B:0, C:2 * a, D:2 * a + Math.round((180 - 2 * a) * (.42 + Math.random() * .16)) }), b = 90 - a; return { pts:P, lab:"OABCD", segs:"AB:dst AC:ch AD:ch DC:ch", base:A_("BAC", a), want:"a:ADC=?", words:`AB is a diameter, and ∠BAC = ${a}°.`, ask:"Find ∠ADC.",
    draw:{ opts:[["cb", "the chord CB"], ["od", "the radius OD"], ["tb", "the tangent at B"]], ok:"cb", seg:"CB:ch", why:"It makes an angle in a semicircle, and a cyclic quadrilateral." }, rows:[
    { k:"ACB", v:90, r:"semi", uses:[], l:"∠ACB = 90°", mk:"r:ACB s:AB" }, { k:"ABC", v:b, r:"tri", p:{ tri:"ABC" }, uses:[90, a], l:`∠ABC = 180° − 90° − ${a}° = ${b}°`, mk:`${A_("ABC", b)} f:ABC` }, { k:"ADC", v:180 - b, r:"cyc", p:{ q:"ABCD" }, uses:[b], l:`∠ADC = 180° − ${b}° = ${180 - b}°`, mk:A_("ADC", 180 - b) }] }; },
  tanPerpD:() => { const c = evnR(48, 84), x = c / 2, F = FIG.bisTan, P = F.pts({ C:c }); return { pts:P, lab:"OABCD", noTurn:true, segs:"AB:dst AC:ch AD:ink DC:tan:.2:.62", base:`r:ADC ${A_("BAC", x)}`, want:"a:CAD=?", words:`AB is a diameter. DC is the tangent at C, and AD ⊥ DC. ∠BAC = ${x}°.`, ask:"Find ∠CAD.",
    draw:{ opts:[["oc", "the radius OC"], ["cen", "the line OD"], ["ta", "the tangent at A"]], ok:"oc", seg:"OC:rad", why:"A radius to the point of contact makes a right angle, and equal radii make an isosceles triangle." }, rows:[
    { k:"ACO", v:x, r:"iso", p:{ tri:"OAC" }, uses:[x], l:`∠ACO = ∠BAC = ${x}°`, mk:`${A_("ACO", x)} t1:OA,OC f:OAC` }, { k:"OCD", v:90, r:"tanR", uses:[], l:"∠OCD = 90°", mk:"s:OC s:CD" }, { k:"ACD", v:90 - x, noR:1, uses:[90, x], l:`∠ACD = 90° − ${x}° = ${90 - x}°`, nt:"take ∠ACO from the right angle", mk:A_("ACD", 90 - x) }, { k:"CAD", v:x, r:"tri", p:{ tri:"ACD" }, uses:[90, 90 - x], l:`∠CAD = 180° − 90° − ${90 - x}° = ${x}°`, mk:`${A_("CAD", x)} f:ACD` }] }; },
  tanDia:() => { const v = rnd(50, 66), P = ringP({ A:270, B:270 + 2 * v }); P.T = [1.25, -1]; P.S = [-1.1, -1]; P.D = [0, 1]; const x = 90 - v; return { pts:P, lab:"OABDST", segs:"ST:tan:.12:.12 AD:dst DB:ch", base:A_("ADB", v), want:"a:TAB=?", words:`AD is a diameter, and SAT is the tangent at A. ∠ADB = ${v}°.`, ask:"Join AB. Find ∠DAB and ∠TAB.", preseg:"AB:ch", rows:[
    { k:"ABD", v:90, r:"semi", uses:[], l:"∠ABD = 90°", mk:"r:ABD s:AD" }, { k:"DAB", v:x, r:"tri", p:{ tri:"ABD" }, uses:[90, v], l:`∠DAB = 180° − 90° − ${v}° = ${x}°`, mk:`${A_("DAB", x)} f:ABD` }, { k:"TAB", v, r:"altS", alts:["tanR"], uses:[v], l:`∠TAB = ∠ADB = ${v}°`, mk:`${A_("TAB", v)} s:AB` }] }; }
};
/* a reason a careful student could defend beside the right one is never offered as a wrong one */
const CLASH = { ext:["cyc"], semi:["cen"], comC:["perp", "mid"], perp:["comC"], iso:["tri"], triE:["tri"], cyc:["cen"], altS:["tanR"] };
const ALT1 = { tQuad:["cyc"], ext:["cyc"], semi:["cen"] };
/* the reasons to choose from: one list for the whole question, with some that aren't needed */
const POOLN = { mild:4, medium:6, spicy:8 };
function poolFor(rows, n){
  const need = distinct(rows.filter(r => r.r && !r.noR).map(r => r.r)), out = need.slice(), no = need.flatMap(k => CLASH[k] || []);
  const more = distinct(need.flatMap(k => (K4.CONF[k] || QCONF[k] || []).slice(0, 3)).concat(shuffle(["same", "cyc", "cen", "semi", "tanEq", "perp", "altS", "chP", "tri", "iso"]))).filter(k => A_RS[k] && !need.includes(k) && !no.includes(k) && !["given", "rad", "com", "mS", "mA", "mR", "mP", "alt", "altC", "coC", "look", "way", "vo", "comA", "point", "line"].includes(k));
  while(out.length < Math.max(n, need.length + 2) && more.length) out.push(more.splice(rnd(0, Math.min(2, more.length - 1)), 1)[0]);
  return inOrd(out);
}
function multi(level, k){
  let o = null; for(let i = 0; i < 300 && !o; i++) o = WTC[k]();
  if(!o) return null;
  o.base = `${o.base} ${o.want}`; if(o.preseg) o.segs += " " + o.preseg;
  o.level2 = true;
  const spicy = level === "spicy", ask = o.draw && spicy, Z = NUMQ(level, o), pool = poolFor(o.rows, POOLN[level] || 6), n = o.rows.length;
  /* below Spicy the line is there already */
  if(o.draw && !ask){ Z.R.F.segs = Z.R.F.segs.concat(K4.SG(o.draw.seg)); Z.R.w.dseg = []; o.predrawn = true; }
  const rows = [];
  if(ask) rows.push({ draw:true, key:"draw", name:"Draw in", opts:shuffle(o.draw.opts.slice()), r:o.draw.ok, why:o.draw.why });
  o.rows.forEach(r => {
    if(r.st){ rows.push({ st:true, key:r.k, name:K4.NB(K4.MH(r.n)), r:r.r, opts:pool, why:"" }); return; }
    const nm = r.len ? r.k : "∠" + r.k;
    rows.push({ key:r.k, name:nm, unit:r.len ? "cm" : "°", ans:r.v, dp:null, tolX:null, r:r.noR ? null : r.r, p:r.p, alts:r.alts || [], opts:r.noR ? null : pool, slips:slipsC(r.r, r.uses, r.v), hint:r.r ? LOOKQ[r.r] : "Put together the parts you have found.", pre:"" });
  });
  const cat = ask ? "wt-draw" : n >= 3 ? "wt-three" : "wt-two";
  const s = stepOf(cat, "chain", { rows, vals:rows.map(() => ""), rsel:rows.map(() => null), esel:rows.map(() => null), emarks:null, efirst:null, vmarks:null, rmarks:null, rfirst:null, level, why:() => solOf(o) });
  const it = itemOf({ cat, eng:"pic", mq:Z.mq, R:Z.R, stop:"last", start:"given", same:true, key:"ch-" + k,
    q:`${K4.NB(K4.MH2(o.words))} ${K4.NB(K4.MH2(o.ask.replace(/^Join AB\. /, "AB is joined. ")))} <span class="qSm">${ask ? "First choose a line to draw in. Then give a reason for each step." : "Give a reason for each step."}</span>` }, [], s);
  it.model = set => numSteps(it, o, set);
  it.pic = picFor(it);
  return it;
}
function numSteps(it, o, set){
  const L = it.R.w.L, dr = o.draw && !o.predrawn;
  L.forEach((l, i) => { const m = o.rows[i].mk || "", sq = m.match(/\br:([A-Z]{3})/g); l.mk = set ? (sq ? sq.map(x => "-a:" + x.slice(2) + "=").join(" ") + " " : "") + m : maskMk(m); });
  const st = [{ id:"card" }, { id:"given", t:"What we know", tip:"Look at what is marked. What do we want to find, and what could we find first?", dur:700, on:[] }];
  if(dr && set) st.push({ id:"draw", t:"Draw it in", tip:`Draw in ${o.draw.opts.find(x => x[0] === o.draw.ok)[1]}. ${o.draw.why}`, dur:1200, d:1, on:[] });
  o.rows.forEach((r, i) => st.push({ id:"s" + i, t:set ? r.r && !r.noR ? cap(RSN(r.r)) : "Put it together" : r.st ? "Compare two lengths" : `Find ${r.len ? r.k : "∠" + r.k}`, tip:set ? lineW(r) : r.r ? LOOKQ[r.r] : "Put together the parts you have found.", dur:1000, d:dr ? 1 : 0, on:L.slice(0, i + 1).map(l => l.id), cur:L[i].id }));
  return st;
}
/* =====================================================================
   THE PAPERS — ten a level.
   Which Theorem?: Sweet, one step in the usual position and two where no
     theorem fits; Mild, turned, more to choose from, three with two
     steps; Medium, two or three steps with one list of reasons; Spicy,
     three steps or more, two circles, and a line to draw in.
   Circle Proofs: Sweet, what to draw in, which line comes next, a few
     gaps; Mild, more gaps; Medium, write the proof; Spicy, longer proofs,
     what to draw in first, a circular argument.
   No theorem is used twice in a paper if it can be helped.
   ===================================================================== */
const PLANS_Q = {};
/* nothing to ask for here: tapping a choice, or a line, shows it on the figure */
FREE_CATS.add("pf-draw"); FREE_CATS.add("pf-flaw");
const ONEOF = (L, f) => lv0 => f(lv0, pick(L));
if(CFG.scope === "wt"){
  const one = L => ONEOF(L, oneStep), trap = lv0 => oneStep(lv0, pick(TRAPLV[lv0])), two = L => ONEOF(L, multi);
  PLANS_Q.wt = {
    sweet:[one(["cen", "semi"]), one(["perp", "mid"]), one(["same", "cyc"]), trap, one(["tanEq", "tanR"]), one(["semi", "cen", "equal"]), trap, one(["cyc", "same", "ext"]), one(["chP", "secP", "tanP"]), one(["altS"])],
    mild:[one(["same", "cyc", "cen"]), one(["tanP", "secP"]), trap, two(["cenCyc", "sameTri", "equalCen"]), one(["ext", "altS"]), one(["comC", "tou"]), two(["altCen", "extIso"]), trap, one(["mid", "perp", "tanR"]), two(["perpPyth", "tanPyth"])],
    medium:[two(["semiSame", "midCen"]), two(["twoTanAlt", "tanRad"]), trap, two(["diaChords", "tanSecTwo", "secTan"]), two(["cenCyc", "altCen"]), two(["semiAlt", "tanDia"]), two(["extIso", "sameTri", "equalCen"]), two(["tanSecTwo", "secTan"]), two(["tanRad", "twoTanAlt"]), two(["midCen", "semiSame"])],
    spicy:[two(["tanQuad"]), two(["twoCirc"]), two(["tanSecAng"]), two(["touTan"]), trap, two(["semiCyc"]), two(["comPyth"]), two(["tanPerpD"]), two(["semiAlt", "tanDia"]), two(["twoTanAlt", "semiSame", "midCen"])]
  };
} else {
  const SG_ = ["perp", "equal", "tanEq", "same", "semi", "ext", "tou", "mid"], MG = ["mid", "cyc", "semi:1", "cen", "chP", "secP", "tanP", "altS:1", "comC", "parCh", "bisCh", "tanPar", "cyc:1"];
  const MB_ = ["perp", "equal", "same", "tanEq", "ext", "cyc", "tou", "chP", "coll", "parCh", "bisCh", "tanPar", "semi"], SB = ["cen", "altS", "altS:1", "tanP", "secP", "tan2", "bisTan", "ptpc", "par2", "comTan", "semi:1", "cyc:1", "comC", "cen:1", "mid", "quad4"];
  const gap = L => lv0 => pGap(lv0, L), nxt = L => lv0 => pNext(lv0, L), bld = L => lv0 => pBuild(lv0, L);
  PLANS_Q.pf = {
    sweet:[pDraw, gap(SG_), nxt(SG_), gap(SG_), pDraw, gap(SG_), nxt(SG_), gap(SG_), gap(SG_), gap(SG_)],
    mild:[pDraw, gap(MG), nxt(MG), gap(MG), gap(MG), pDraw, gap(MG), nxt(MG), gap(MG), gap(MG)],
    medium:[bld(["perp", "equal", "tanEq", "same"]), pDraw, bld(["ext", "semi", "tou"]), pFlaw, bld(["cyc", "same", "coll"]), nxt(MB_.concat(["secP", "tanP"])), bld(["parCh", "bisCh", "tanPar"]), pDraw, bld(["chP", "tou", "tanEq"]), nxt(MB_)],
    spicy:[bld(["tanP", "secP", "semi:1", "cyc:1"]), pDraw, bld(["tan2", "ptpc", "quad4"]), pFlaw, bld(["par2", "comTan"]), nxt(SB), bld(["altS", "altS:1", "bisTan"]), pUse, bld(["cen", "comC", "mid", "cen:1"]), nxt(SB)]
  };
}
/* every page here is one paper: nothing is mixed from others */
const MIXPAT = [];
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
  Object.assign(S, { live:null, go:null, drag:null, tw:null, tr:null, bld:null, look:null, tryI:null, votes:{} });
  E.buildSteps(); ownSteps(it); if(E.reset) E.reset();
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
  applyLit(); E.layoutBoard(); E.renderBoard(); paintTap();
}
let hintKey = "", revKey = "";
const LOCK = `<span class="lock">${CFG.scope === "pf" ? "Check your answer to see the proof." : "Check your answer to see the values and the reasons."}</span>`;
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
const litWord = () => MQ && MQ.steps[0].litable ? " Tap a line to see it on the figure." : "";
const HINT_FIG = () => Q.levelKey === "spicy" ? "After you check, the steps are here to look through." + litWord() : "Stuck? Press <b>Show me</b> for a hint about where to look. Your teacher can see when you use it." + litWord() + "";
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
   THE MODEL'S STEPS FOR THIS FAMILY: every item makes its own list, one
   before checking (where to look) and one after (the working, or the
   proof line by line). And LIT: the line that was tapped, shown on the
   figure. It is read from the line itself (its angles, its lengths, its
   triangles), so it never says whether the line is right.
   ===================================================================== */
function ownSteps(it, small){
  const L = it.model ? it.model(!small && it.settled) : [{ id:"card" }, { id:"given", t:"", tip:"" }], st = K4.ST;
  st.length = 0; L.forEach(s => st.push(Object.assign({ w:[] }, s)));
  Object.keys(K4.IDX).forEach(k => delete K4.IDX[k]); st.forEach((s, i) => { K4.IDX[s.id] = i; });
  if(small && it.lit) st.forEach((s, i) => { if(i) s.lit = it.lit; });
  if(small && it.trying != null) K4.S.tryI = it.trying;
  if(small && it.look) K4.S.look = it.look;
}
/* what a line is about, as marks for the figure */
function litOf(s){
  const out = [], seen = new Set(), add = t => { if(!seen.has(t)){ seen.add(t); out.push(t); } };
  const T = s.replace(/\{[^}]*\}/g, "");
  const tr = (T.match(/△[A-Z]{3}/g) || []).map(x => x.slice(1)); if(tr.length) add("f:" + tr.join(","));
  (T.match(/reflex ∠[A-Z]{3}|∠[A-Z]{3}/g) || []).forEach(x => { const a = x.slice(-3); add(/^reflex/.test(x) ? `a:${a}=~C` : `a:${a}=`); });
  if(!tr.length) (T.replace(/∠[A-Z]{3}|△[A-Z]{3}/g, " ").match(/\b[A-Z]{2,3}\b/g) || []).forEach(x => add("s:" + (x.length === 3 ? x[0] + x[2] : x)));
  return out.join(" ");
}
function applyLit(){
  const it = MQ, st = E && E.ST[MS.step]; if(!it || !st) return;
  const s = it.steps[0], S = E.S;
  if(it.trying != null && !it.settled) S.tryI = it.trying;
  if(s.flaw){ S.look = s.lit0 || null; return; }
  if(s.litable){ if(st.lit0 === undefined) st.lit0 = st.lit || ""; st.lit = s.lit0 ? s.lit0 : st.lit0; }
}
/* tap a line: it lights up on the figure (beside the card, and on the card's own figure on a phone) */
function setLit(it, v){ const s = it.steps[0]; s.lit0 = v || null; if(MQ === it && it.mq) paintModel(); repic(it); }
function repic(it){
  const h = document.querySelector("#qCard .qPic"); if(!h || !it.pic || h.getClientRects().length === 0) return;
  const s = it.steps[0]; it.look = s.flaw ? s.lit0 : null;
  h.innerHTML = picFor(it, s.flaw ? null : s.lit0);
  if(MQ === it) loadModel(it, true);
}
/* a proof: before checking, each step points at what its line is about; after, the lines and their reasons */
function proofSteps(it, set){
  const X = it.X, w = X.w, s = it.steps[0], L = X.ids.map(id => w.by[id]), asked = s.dopts && !s.dset && !set;
  const st = [{ id:"card" }, { id:"given", t:"What we know", tip:"What do we know, and what do we want to prove?", dur:700, d:asked ? 0 : 1, dm:asked ? 0 : 1, on:s.have || [] }];
  if(set && s.dopts){ st[1].d = st[1].dm = 0; st.push({ id:"draw", t:"Draw it in", tip:T1(K4.PLN(w.say)), dur:1200, d:1, dm:1, on:[] }); }
  if(asked) return st;
  const from = s.have ? s.have.length : 0;
  L.forEach((l, i) => {
    if(i < from) return;
    const r = l.by[0].r, tip = set ? `<b>${S1(l.s)}</b> ${r ? `(${RT(r, l.by[0].p)})` : `(${rowNote(l)})`}` : LOOKQ[r] || LOOKQ[""];
    if(set) st.push({ id:"l" + i, t:l.id === w.goal ? "So it is proved" : `Line ${i + 1}`, tip, dur:1000, d:1, dm:1, on:X.ids.slice(0, i + 1), cur:l.id });
    else if(!s.have || i === from) st.push({ id:"l" + i, t:s.t === "build" ? "One of the lines" : `Line ${i + 1}`, tip, dur:900, d:1, dm:1, on:s.t === "gap" ? X.ids.slice(0, i).filter((q, a) => !s.slots.some(z => z.i === a && z.k === "S")) : s.have || [], lit:hintMk(l) });
  });
  return st;
}
const hintMk = l => (l.mk || "").split(/\s+/).filter(Boolean).filter(t => t[0] !== "-").map(t => t[0] === "a" ? t.replace(/=[^*~]*/, "=") : t[0] === "r" ? `a:${t.slice(2)}=` : t[0] === "t" ? t.slice(t.indexOf(":") + 1).split(",").map(x => "s:" + x).join(" ") : t[0] === "p" ? t.slice(2).split(",").map(x => "s:" + x).join(" ") : t).join(" ");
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
  if(OWN[s.t]) return OWN[s.t].mark(it, s);
  if(s.t === "chain"){
    const isV = r => !r.draw && !r.st && !r.eq, need = s.rows.map((r, i) => isV(r) ? i : null).filter(i => i != null);
    if(s.rows.some((r, i) => r.eq && !s.esel[i])) return { invalid:"Choose an equation first." };
    if(need.some(i => empty(s.vals[i]))) return { invalid:need.length > 1 ? PARSE_MSG.vals : PARSE_MSG.empty };
    const res = s.rows.map((r, i) => !isV(r) ? { ok:true } : markNum({ ans:r.ans, dp:r.dp, tolX:r.tolX, tol:null, int:false, slips:r.slips || [], nudges:[] }, s.vals[i]));
    const inv = res.find(x => x.invalid); if(inv) return { invalid:inv.invalid };
    if(s.rows.some((r, i) => r.r && !s.rsel[i])) return { invalid:PARSE_MSG.reasons };
    const nud = res.find(x => x.nudge); if(nud) return { nudge:nud.nudge };
    const vm = res.map(x => !!x.ok), rm = s.rows.map((r, i) => r.r ? s.rsel[i] === r.r || !!vm[i] && (r.alts || []).includes(s.rsel[i]) : null);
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
   THIS FAMILY'S KINDS OF ANSWER
     th     choose the theorem (or “none of these”), then type the value
     gap    fill the gaps in a proof: tap a gap, then choose what goes in it
     build  write a proof: tap a line to add it, then choose its reason
     pick   tap one of several lines; then, from Medium, say why
   Each one draws itself (html), listens (bind), marks (mark: vOK for the
   answer, rlist for the reasons) and says what an empty answer counts as
   (skip). Tapping never loses what is there: every button is a real
   button, so the keyboard works too.
   ===================================================================== */
const OWN = {};
const chipV = (ok, a) => `<span class="vd ${ok ? "ok" : "no"}">${ok ? "✓" : "✗"} ${a}</span>`;
const redraw = it => { const y = window.scrollY, a = document.activeElement, k = a && a.dataset && a.dataset.fk; paint(); window.scrollTo(0, y); if(k){ const e = $("qCard").querySelector(`[data-fk="${k}"]`); if(e) e.focus({ preventScroll:true }); } };
const closed = s => s.last || s.skipped;
/* what is said under the answer */
function ownFeedback(it, s){
  const arrow = stacked() ? "↓" : "→", o = OWN[s.t];
  if(s.first === null){
    if(s.nudgeText) return setPrompt(s.nudgeText, "warn");
    if(figOnly(it) || !it.mq) return setPrompt("", "");
    return setPrompt(`<span class="hIco" aria-hidden="true">${arrow}</span><span>Use the model if it helps: <b>Show me</b> points out where to look.</span>`, "hint");
  }
  const vds = `<div class="vds">${chipV(s.vfirst, o.word(it, s))}${s.rlist.length ? chipV(s.rlist.every(x => x[1]), s.rlist.length > 1 ? "Reasons" : "Reason") : ""}</div>`, sol = o.sol(it, s);
  if(s.skipped) return setPrompt(`<b>Skipped.</b> ${o.skipT || "Here is the working."}${sol}`, "bad");
  if(s.last && s.vfirst && s.rlist.every(x => x[1])) return setPrompt(`<b>Right first time!</b>${vds}${sol}`, "good");
  if(s.last) return setPrompt(`<b>✓ Fixed. Well done.</b>${sol}`, "fixed");
  if(s.nudgeText) return setPrompt(s.nudgeText, "warn");
  setPrompt(`${s.tries === 1 ? vds : ""}<div>${s.fixText || ""}</div>${s.t === "th" ? sol : ""}`, "bad");
}
/* tap a line to see it on the figure. A gap that is still empty isn’t shown */
const inFig = (it, mk) => { const X = it.X; if(!X) return mk; const P = K4.figPts(X.R.F, X.mq.z); return mk.split(" ").filter(t => t.replace(/^[a-z]:/, "").replace(/=.*/, "").replace(/,/g, "").split("").every(c => P[c])).join(" "); };
function bindLit(card, it, s){
  if(!it.settled || s.t !== "pick" || !s.flaw) card.querySelectorAll("[data-lit]").forEach(el => el.addEventListener("click", e => {
    if(e.target.closest("button") && !el.matches("button")) return;
    lightLine(it, s, el.dataset.lit);
  }));
}
function lightLine(it, s, id){
  if(s.flaw){ setLit(it, +id); return; }
  const w = it.X.w; let t = id[0] === "x" ? w.X[+id.slice(1)].s : w.by[id].s;
  if(s.t === "gap"){ const i = s.L.findIndex(l => l.id === id), j = s.slots.findIndex(z => z.i === i && z.k === "S"); if(j >= 0) t = s.slots[j].pre + (s.fill[j] && !closed(s) ? s.fill[j] : closed(s) ? s.slots[j].right : "") + s.slots[j].post; }
  const mk = inFig(it, litOf(t)), same = s.litId === id; s.litId = same ? null : id;
  document.querySelectorAll("#qCard [data-lit]").forEach(e => e.classList.toggle("lit", !same && e.dataset.lit === id));
  setLit(it, same ? null : mk);
}
const litNow = (it, s, id) => { s.litId = null; lightLine(it, s, id); };

/* ---------------------------------------------------------------- th */
OWN.th = {
  word:(it, s) => s.ok === "none" ? "We can’t tell" : s.unit === "°" ? "Angle" : "Length",
  html(it, s){
    const L = closed(s), rm = s.first !== null && s.th ? (s.thOK ? " right" : " wrong") : "", opts = s.ths.concat("none");
    let h = `<div class="thW"><div class="stH">${L ? "The theorem" : "Which theorem tells us?"}</div><div class="rBtns thB${opts.length > 4 ? " two" : ""}" role="radiogroup" aria-label="Which theorem?">` + opts.map(k => { const on = s.th === k; return `<button type="button" class="rBtn${on ? " on" + rm : ""}${L && k === s.ok ? " right" : ""}${s.first !== null && k === s.ok ? " isR" : ""}${k === "none" ? " noneB" : ""}" role="radio" aria-checked="${on}" data-th="${k}" data-fk="th${k}"${L ? " disabled" : ""}>${k === "none" ? "none of these: we can’t tell" : RSN(k)}</button>`; }).join("") + `</div>`;
    if(s.th && s.th !== "none" && !(L && s.ok === "none") || L && s.ok !== "none"){ const vm = s.first !== null && s.vm != null ? (s.vm ? " right" : " wrong") : "";
      h += `<div class="chain"><div class="chRow noR"><span class="chName">${/^∠/.test(s.nm) ? NAMEQ(s.nm) : PTN(s.nm)}</span><span class="chEq">=</span><span class="chVal"><input class="cell ans dec${vm}" data-v="0" data-ty="num" data-fk="v" inputmode="decimal" autocomplete="off" autocorrect="off" spellcheck="false" value="${esc(s.vals[0] == null ? "" : s.vals[0])}"${L ? " readonly" : ""} aria-label="${esc(s.nm)}: your value"><span class="unitS">${s.unit}</span></span></div></div>`; }
    return h + `</div>`;
  },
  bind(card, it, s){
    card.querySelectorAll("[data-th]").forEach(b => b.addEventListener("click", () => { s.th = b.dataset.th; s.nudgeText = null; if(s.first !== null) s.thOK = false, s.vm = null; redraw(it); const inp = $("qCard").querySelector("input[data-v]:not([readonly])"); if(inp && !("ontouchstart" in window)) inp.focus({ preventScroll:true }); }));
  },
  mark(it, s){
    if(!s.th) return { invalid:"Choose a theorem, or “none of these”." };
    if(s.th !== "none" && empty(s.vals[0])) return { invalid:`Now find ${s.unit === "°" ? "the angle" : "the length"}, and type it.` };
    let res = { ok:false };
    if(s.th !== "none"){ res = markNum({ ans:s.ok === "none" ? NaN : s.ans, dp:null, tol:null, slips:s.slips, nudges:[] }, s.vals[0]); if(res.invalid) return res; if(res.nudge) return res; }
    const vOK = s.ok === "none" ? s.th === "none" : s.th !== "none" && !!res.ok, alt = vOK && s.alts.includes(s.th), rOK = s.th === s.ok || alt;
    s.thOK = rOK; s.vm = s.th === "none" ? null : !!res.ok; s.altT = alt ? `Your reason works too, with one more step. ${cap(RSN(s.ok))} gives it straight away. ` : "";
    let msg = "";
    if(!rOK) msg += s.th === "none" ? "There is a theorem that fits here. " : `“${cap(RSN(s.th))}” doesn’t fit: ${USEIT[s.th]}. `;
    if(!vOK && rOK) msg += wq(res.why || LOOKQ[s.ok]) + " ";
    return { ok:vOK && rOK, vOK, rlist:[[s.ok === "none" ? "cr-none" : rcat(s.ok), rOK]], fix:vOK && rOK ? null : msg };
  },
  skip:s => [[s.ok === "none" ? "cr-none" : rcat(s.ok), false]],
  sol:(it, s) => `<div class="sol"><div class="solL">${K4.NB(K4.MH2(s.ansT))}${s.ok === "none" ? "" : " " + WHYH(s.ok)}</div></div><div class="solW">${s.altT || ""}${s.whyT}</div>`
};

/* --------------------------------------------------------------- gap */
const slotTxt = (s, j) => { const z = s.slots[j], v = s.fill[j]; return v == null ? (z.k === "R" ? "reason?" : "?") : z.k === "R" ? RSS(v) : `<span>${S1(v)}</span>`; };
function lineRows(it, s, rowsH, cls){ return `<ol class="pfL ${cls || ""}">${rowsH.join("")}</ol>`; }
OWN.gap = {
  word:() => "Lines", skipT:"Here is the proof.",
  html(it, s){
    const L = closed(s), done = s.first !== null, slotB = j => { const z = s.slots[j], m = done && s.marks ? (s.marks[j] ? " right" : " wrong") : "", show = L ? z.k === "R" ? A_RS[z.right].t : `<span>${S1(z.right)}</span>` : slotTxt(s, j); return L ? `<span class="slot done${m}">${show}</span>` : `<button type="button" class="slot${z.k === "R" ? " r" : ""}${s.fill[j] == null ? " emp" : ""}${s.act === j ? " act" : ""}${m}" data-slot="${j}" data-fk="s${j}" aria-label="Gap ${j + 1}${s.fill[j] == null ? ", empty" : ""}">${show}</button>`; };
    const rows = s.L.map((l, i) => { const a = s.slots.findIndex(z => z.i === i && z.k === "S"), b = s.slots.findIndex(z => z.i === i && z.k === "R"), z = s.slots[a];
      const st = a < 0 ? S1(l.s) : `${S1(z.pre)} ${slotB(a)}${z.post ? " " + S1(z.post) : ""}`, r = b >= 0 ? `<span class="why">(${slotB(b)})</span>` : l.by[0].r ? `<span class="why">(${RT(l.by[0].r, l.by[0].p)})</span>` : "";
      return `<li class="pfRow${s.litId === l.id ? " lit" : ""}" data-lit="${l.id}"><span class="pfN">${i + 1}</span><span class="pfS">${st} ${r}</span></li>`; });
    let h = lineRows(it, s, rows, "gaps");
    if(!L){ const z = s.slots[s.act]; h += z ? `<div class="bank"><div class="stH">${z.k === "R" ? `Why is line ${z.i + 1} true?` : `What goes in the gap in line ${z.i + 1}?`}</div><div class="chips">${z.opts.map(o => `<button type="button" class="pChip${z.k === "R" ? " r" : ""}${s.fill[s.act] === o ? " on" : ""}" data-fill="${esc(o)}">${z.k === "R" ? cap(A_RS[o].t) : S1(o)}</button>`).join("")}</div></div>` : `<div class="bank full"><div class="stH">Every gap is filled. Read the proof through, then check. Tap a gap to change it.</div></div>`; }
    return h;
  },
  bind(card, it, s){
    card.querySelectorAll("[data-slot]").forEach(b => b.addEventListener("click", () => { s.act = +b.dataset.slot; redraw(it); }));
    card.querySelectorAll("[data-fill]").forEach(b => b.addEventListener("click", () => { const j = s.act; s.fill[j] = b.dataset.fill; if(s.marks) s.marks = s.marks.map((m, a) => a === j ? true : m), s.touched = true; const n = s.fill.findIndex((v, a) => v == null && a > j), m = n >= 0 ? n : s.fill.findIndex(v => v == null); s.act = m >= 0 ? m : -1; s.nudgeText = null; redraw(it); const f = $("qCard").querySelector("[data-fill], [data-check]"); if(f) f.focus({ preventScroll:true }); }));
  },
  mark(it, s){
    if(s.fill.some(v => v == null)) return { invalid:"Fill every gap first." };
    const X = s.X, marks = s.slots.map((z, j) => z.k === "R" ? z.oks.includes(s.fill[j]) : s.fill[j] === z.right), bad = marks.indexOf(false);
    let msg = "";
    if(bad >= 0){ const z = s.slots[bad], l = s.L[z.i]; msg = `<b>Line ${z.i + 1}.</b> ${z.k === "R" ? whyNot(X.P, X.w, l, s.fill[bad], X.ids.slice(0, z.i)) || "" : gapWhy(X, l, z, s.fill[bad])}`; s.act = bad; }
    return { ok:bad < 0, vOK:s.slots.every((z, j) => z.k === "R" || marks[j]), marks, rlist:s.slots.map((z, j) => z.k === "R" ? [rcat(z.right), marks[j]] : null).filter(Boolean), fix:msg };
  },
  skip:s => s.slots.filter(z => z.k === "R").map(z => [rcat(z.right), false]),
  sol:() => ""
};
/* why something doesn’t go in a gap */
function gapWhy(X, l, z, v){
  const x = X.w.X.find(q => q.s === z.pre + v + z.post); if(x) return T1(x.why);
  if(v[0] === "△") return `The letters don’t match. ${T1(z.pre.trim().split(" ")[0])} has its corners in this order: match each one with the corner that is like it.`;
  const r = l.by[0].r; return `${S1(z.pre + v + z.post)} isn’t always true. ${LOOKQ[r] || LOOKQ[""]}`;
}

/* ------------------------------------------------------------- build */
/* does this line need a reason, or does it follow from the lines above? */
const freeL = l => l.by.some(b => !b.r);
const rowNote = l => l.nt ? lc(l.nt.replace(/\.$/, "")) : "from the lines above";
OWN.build = {
  word:() => "Lines", skipT:"Here is a proof.",
  html(it, s){
    const L = closed(s), X = s.X, w = X.w, done = s.first !== null && s.rmk; let h = "";
    /* Spicy: the line to draw in comes first. It is checked by itself, and then the proof is written */
    if(s.dopts){
      const g = s.dopts.find(o => o.v === "ok"), o = s.dset ? s.dopts[s.dsel] : null;
      if(!s.dset && !L) return `<div class="stH">What should we draw in?</div><div class="rBtns drB">${s.dopts.map((q, j) => `<button type="button" class="rBtn${s.dsel === j ? " on" : ""}" data-dr="${j}" data-fk="d${j}">${T1(q.t)}</button>`).join("")}</div>`;
      h += `<div class="dDone ${!o ? "" : s.dmk ? "right" : "wrong"}">${!o ? `Draw in ${T1(lc(g.t))}.` : o === g ? `<b>${T1(o.t)}.</b> ${T1(o.say)}` : o.v === "also" ? `<b>${T1(o.t)}.</b> That works too. This proof uses ${T1(lc(g.t))}.` : `<b>Not ${T1(lc(o.t))}.</b> ${T1(o.say)} Draw in ${T1(lc(g.t))}.`}</div><div class="chPre">${T1(K4.PLN(w.say))}</div>`;
    }
    if(L){ const ids = s.last && s.rows.length ? null : X.ids; const rows = (ids ? ids.map(id => ({ id, r:w.by[id].by[0].r })) : s.rows).map((r, i) => { const l = w.by[r.id]; return `<li class="pfRow${s.litId === r.id ? " lit" : ""}" data-lit="${r.id}"><span class="pfN">${i + 1}</span><span class="pfS">${S1(l.s)} <span class="why">(${freeL(l) ? rowNote(l) : ids ? RT(l.by[0].r, l.by[0].p) : RT(r.r, (l.by.find(b => b.r === r.r) || l.by[0]).p)})</span></span></li>`; }); return h + lineRows(it, s, rows, "done"); }
    const rows = s.rows.map((r, i) => { const x = r.id[0] === "x", l = x ? w.X[+r.id.slice(1)] : w.by[r.id], m = done ? s.rmk[i] : null, free = !x && freeL(l);
      return `<li class="pfRow bl${s.litId === r.id ? " lit" : ""}${m ? (m.line ? "" : " wrong") : ""}${s.act === i ? " act" : ""}" data-lit="${r.id}"><span class="pfN">${i + 1}</span><span class="pfS">${S1(l.s)} ${free ? `<span class="why">(${rowNote(l)})</span>` : `<button type="button" class="slot r${r.r ? "" : " emp"}${s.act === i ? " act" : ""}${m && r.r ? (m.why ? " right" : " wrong") : ""}" data-row="${i}" data-fk="r${i}">${r.r ? RSS(r.r) : "reason?"}</button>`}</span><span class="pfB">${i ? `<button type="button" class="ib" data-up="${i}" title="Move up" aria-label="Move line ${i + 1} up">&#9650;</button>` : ""}<button type="button" class="ib" data-del="${i}" title="Take out" aria-label="Take line ${i + 1} out">&times;</button></span></li>`; });
    h += rows.length ? lineRows(it, s, rows, "build") : `<div class="pfEmpty">Your proof goes here.</div>`;
    if(s.act != null && s.rows[s.act]){ const r = s.rows[s.act]; h += `<div class="bank"><div class="stH">Why is line ${s.act + 1} true?</div><div class="chips">${s.pool.map(k => `<button type="button" class="pChip r${r.r === k ? " on" : ""}" data-why="${k}">${cap(A_RS[k].t)}</button>`).join("")}</div></div>`; }
    else { const left = s.bank.filter(b => !s.rows.some(r => r.id === b.id)); h += `<div class="bank"><div class="stH">${!s.rows.length ? "Which line comes first?" : s.rows.some(r => r.id === w.goal) ? "Lines you haven’t used" : "Which line comes next?"}</div><div class="chips">${left.map(b => `<button type="button" class="pChip" data-add="${b.id}">${b.h}</button>`).join("") || `<span class="none">No lines left.</span>`}</div></div>`; }
    return h;
  },
  bind(card, it, s){
    const w = s.X.w, ch = () => { s.nudgeText = null; if(s.rmk) s.rmk = null; };
    card.querySelectorAll("[data-dr]").forEach(b => b.addEventListener("click", () => { s.dsel = +b.dataset.dr; ch(); redraw(it); }));
    card.querySelectorAll("[data-add]").forEach(b => b.addEventListener("click", () => {
      const id = b.dataset.add, x = id[0] === "x", free = !x && freeL(w.by[id]); ch(); s.rows.push({ id, r:null }); s.act = free ? null : s.rows.length - 1; s.litId = null; redraw(it); litNow(it, s, id);
      const f = $("qCard").querySelector(".bank .pChip"); if(f) f.focus({ preventScroll:true });
    }));
    card.querySelectorAll("[data-row]").forEach(b => b.addEventListener("click", () => { const i = +b.dataset.row; s.act = s.act === i ? null : i; redraw(it); }));
    card.querySelectorAll("[data-why]").forEach(b => b.addEventListener("click", () => { const r = s.rows[s.act]; if(!r) return; ch(); r.r = b.dataset.why; const n = s.rows.findIndex(q => !q.r && (q.id[0] === "x" || !freeL(w.by[q.id]))); s.act = n >= 0 ? n : null; redraw(it); const f = $("qCard").querySelector(".bank .pChip"); if(f) f.focus({ preventScroll:true }); }));
    card.querySelectorAll("[data-del]").forEach(b => b.addEventListener("click", () => { ch(); s.rows.splice(+b.dataset.del, 1); s.act = null; redraw(it); setLit(it, null); }));
    card.querySelectorAll("[data-up]").forEach(b => b.addEventListener("click", () => { const i = +b.dataset.up; ch(); [s.rows[i - 1], s.rows[i]] = [s.rows[i], s.rows[i - 1]]; s.act = null; redraw(it); }));
  },
  mark(it, s){
    const X = s.X, w = X.w, P = X.P;
    if(s.dopts && !s.dset){
      if(s.dsel == null) return { invalid:"Choose what to draw in first." };
      return { stage(){ s.dset = true; s.dmk = s.dopts[s.dsel].v === "ok" || s.dopts[s.dsel].v === "also"; it.pic = picFor(it); redraw(it); if(MQ === it) loadModel(it, true); } };
    }
    if(!s.rows.length) return { invalid:"Tap a line to start the proof." };
    const noR = s.rows.findIndex(r => !r.r && (r.id[0] === "x" || !freeL(w.by[r.id]))); if(noR >= 0){ s.act = noR; return { invalid:`Choose a reason for line ${noR + 1}.` }; }
    if(!s.rows.some(r => r.id === w.goal)) return { nudge:`Your proof doesn’t reach ${T1(X.R.prove)} yet. What else do we need to say?` };
    const have = [], msgs = []; s.rmk = s.rows.map((r, i) => {
      if(r.id[0] === "x"){ msgs.push(`<b>Line ${i + 1}.</b> That isn’t always true. ${T1(w.X[+r.id.slice(1)].why)}`); return { line:false, why:false }; }
      const l = w.by[r.id], c = K4.canSay(w, l, have); let line = c.ok, why = true;
      if(!c.ok){ const later = c.miss.filter(m => s.rows.some(q => q.id === m)); msgs.push(`<b>Line ${i + 1}.</b> ${c.miss.length ? `We can’t say this yet. First we need to know that ${K4.listAnd(c.miss.map(m => T1(w.by[m].s)))}${later.length === c.miss.length ? ". That line is in your proof, but it comes too late" : ""}.` : "Not yet."}`); }
      if(!freeL(l)){ const all = distinct(have.concat(l.by.flatMap(b => b.need))), q = K4.checkWhy(P, w, l, r.r, line ? have : all); why = q.ok || (!line && l.by.some(b => b.r === r.r)); if(!why) msgs.push(`<b>Line ${i + 1}.</b> ${whyNot(P, w, l, r.r, line ? have : all)}`); }
      have.push(r.id); return { line, why };
    });
    const vOK = s.rmk.every(m => m.line), rl = s.rows.map((r, i) => r.id[0] === "x" ? null : freeL(w.by[r.id]) ? null : [rcat(w.by[r.id].by[0].r), s.rmk[i].why]).filter(Boolean);
    /* the proof can be put right, but the line drawn in was marked when it was chosen */
    const ok = vOK && rl.every(x => x[1]); if(s.dopts) rl.unshift(["cr-draw", s.dmk]); s.act = null;
    return { ok, vOK, rlist:rl, fix:ok ? null : `${msgs[0]}${msgs.length > 1 ? ` <span class="more">(${msgs.length - 1} more to look at.)</span>` : ""}` };
  },
  skip:s => (s.dopts ? [["cr-draw", false]] : []).concat(s.X.ids.map(id => s.X.w.by[id]).filter(l => !freeL(l)).map(l => [rcat(l.by[0].r), false])),
  sol:() => ""
};

/* -------------------------------------------------------------- pick */
OWN.pick = {
  word:(it, s) => s.flaw ? "The line" : "Next line", skipT:"",
  html(it, s){
    const L = closed(s), m = s.first !== null && s.pmk != null;
    let h = `<div class="mcList lines">` + s.opts.map((o, i) => { const on = s.sel === i; return `<button type="button" class="mcOpt${on ? " on" + (m ? (o.ok ? " right" : " wrong") : "") : ""}${L && o.ok ? " right" : ""}" data-pk="${i}" data-fk="p${i}"${s.flaw ? ` data-lit="${o.id}"` : ""}${L && !s.flaw ? " disabled" : ""}><span class="key">${s.nums ? i + 1 : "ABCD"[i]}</span><span class="mo">${o.h}</span></button>`; }).join("") + `</div>`;
    if(s.rs && (s.sel != null || L)) h += `<div class="stH">${s.ask2 || "Why is it true?"}</div>${s.rsT ? `<div class="rBtns">` : `<div class="chips">`}${s.rs.map(k => { const on = s.sel2 === k, c = on && m ? (s.r2 ? " right" : " wrong") : L && s.oks.includes(k) ? " right" : ""; return `<button type="button" class="${s.rsT ? "rBtn" : "pChip r"}${on ? " on" : ""}${c}" data-p2="${k}" data-fk="q${k}"${L ? " disabled" : ""}>${s.rsT ? s.rsT[k] : cap(A_RS[k].t)}</button>`; }).join("")}</div>`;
    return h;
  },
  bind(card, it, s){
    card.querySelectorAll("[data-pk]").forEach(b => b.addEventListener("click", () => { const i = +b.dataset.pk; if(closed(s)){ if(s.flaw) setLit(it, s.opts[i].id); return; } s.sel = i; s.pmk = null; s.nudgeText = null; redraw(it); if(s.flaw) setLit(it, s.opts[i].id); else litNow(it, s, s.opts[i].id); }));
    card.querySelectorAll("[data-p2]").forEach(b => b.addEventListener("click", () => { s.sel2 = b.dataset.p2; s.pmk = null; redraw(it); }));
  },
  mark(it, s){
    if(s.sel == null) return { invalid:s.flaw ? "Tap the line that goes wrong first." : "Choose a line first." };
    if(s.rs && !s.sel2) return { invalid:s.flaw ? "Now say what is wrong with it." : "Choose the reason as well." };
    const o = s.opts[s.sel], vOK = !!o.ok, rOK = !s.rs || (vOK && s.oks.includes(s.sel2)); s.pmk = true; s.r2 = rOK;
    let msg = "";
    if(!vOK) msg = s.flaw ? (o.id < s.flaw.at ? `Line ${o.id} is all right. Read on.` : `Something goes wrong before line ${o.id}. Look at the lines above it.`) : o.why;
    else if(!rOK) msg = s.flaw ? `That is the line. Look again at what is wrong with it. ${T1(s.flaw.why)}` : `The line is right. ${whyNot(s.X.P, s.X.w, s.right, s.sel2, s.have)}`;
    return { ok:vOK && rOK, vOK, rlist:s.rs ? [[s.flaw ? "cr-flaw" : rcat(s.right.by[0].r), rOK]] : [], fix:msg };
  },
  skip:s => s.rs ? [[s.flaw ? "cr-flaw" : rcat(s.right.by[0].r), false]] : [],
  sol:(it, s) => s.flaw ? `<div class="solW"><b>Line ${s.flaw.at}.</b> ${T1(s.flaw.why)}</div>` : `<div class="sol"><div class="solL">${lineP(s.right)}</div></div>`
};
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
  if(OWN[it.steps[0].t]) return ownFeedback(it, it.steps[0]);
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
  if(OWN[s.t]) return `<div class="ownW">${OWN[s.t].html(it, s)}</div>`;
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
  let h = `<div class="qBody${s.t === "mc" ? " isMC" : ""}${OWN[s.t] ? " isOwn is-" + s.t : ""}${s.t === "chain" ? " isChain" : ""}${it.mcPics ? " isPics" : ""}${qLen > 130 ? " long" : ""}${it.pic ? " withPic" : ""}${it.settled ? " done" : ""}">`;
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
  if(!side && body0) { body0.classList.remove("side", "tight", "tighter", "tightest"); if(cur().sideBy && window.innerWidth > 980) body0.classList.add("side"); }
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
  if(body0) for(const c of ["tight", "tighter", "tightest"]){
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
  if(OWN[s.t]) OWN[s.t].bind(card, it, s);
  if(s.litable) bindLit(card, it, s);
  card.querySelectorAll("[data-check]").forEach(b => b.addEventListener("click", check));
  card.querySelectorAll("[data-calc]").forEach(b => b.addEventListener("click", () => Calc.toggle(true)));
}
/* a choice: the button, the arc on the card and the arc on the board all choose the same thing */
function pickOpt(i){
  const it = cur(), s = it.steps[0]; if(s.t !== "mc" || s.last || s.skipped) return;
  s.sel = i; if(it.onPick) it.onPick(it, i);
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
  if(res.stage){ res.stage(); return; }
  s.nudgeText = null; s.tries = (s.tries || 0) + 1;
  s.marks = res.marks; s.last = res.ok; s.fixText = res.fix;
  if(s.t === "chain"){ s.vmarks = res.vmarks; s.rmarks = res.rmarks; s.emarks = res.emarks; }
  if(s.first === null){
    /* the answer and the reasons are scored apart: this question's mark is for the answer */
    s.first = s.t === "chain" || OWN[s.t] ? res.vOK : res.ok; if(OWN[s.t]){ s.vfirst = res.vOK; s.rlist = res.rlist || []; }
    if(s.t === "chain"){ s.vfirst = res.vOK; s.rfirst = res.rmarks; s.efirst = s.rows.some(r => r.eq) ? res.eOK : null; }
    settle(it, s.first);
    if(res.ok) confetti(1);
  }
  paint();
  const fb = $("fb"); if(fb && fb.scrollIntoView) fb.scrollIntoView({ block:"nearest", behavior:reduceMotion ? "auto" : "smooth" });
  if(res.ok) $("nextBtn").focus({ preventScroll:true }); else if(s.t !== "chain" || !res.vOK) focusAnswer();
}
function skipStep(s){ if(s.first === null){ if(OWN[s.t]) s.rlist = OWN[s.t].skip(s); s.first = false; s.last = false; s.skipped = true; if(s.t === "chain"){ s.vfirst = false; s.rfirst = s.rows.map(r => r.r ? false : null); s.efirst = s.rows.some(r => r.eq) ? false : null; } } }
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
   THIS FAMILY'S WORDS
   ===================================================================== */
const CAT_NAMES = {
  "wt-ang":"One step: angles in circles", "wt-tan":"One step: tangents", "wt-len":"One step: lengths, and two circles", "wt-none":"No theorem fits: we can’t tell", "wt-two":"Two steps", "wt-three":"Three steps or more", "wt-draw":"A line to draw in first",
  "pf-draw":"What to draw in", "pf-next":"Which line comes next?", "pf-gap":"Fill the gaps in a proof", "pf-write":"Write the whole proof", "pf-flaw":"Spot the flaw", "pf-use":"May a proof use this theorem?"
};
const RCAT_NAMES = {
  "cr-perp":"Reason: perpendicular from the centre, midpoint of a chord", "cr-equal":"Reason: equal chords", "cr-cc":"Reason: angle at the centre is twice", "cr-semi":"Reason: angle in a semicircle", "cr-same":"Reason: angles standing on the same arc", "cr-cyc":"Reason: opposite angles, cyclic quadrilateral", "cr-cyce":"Reason: exterior angle, cyclic quadrilateral",
  "cr-tan":"Reason: tangent ⊥ radius", "cr-teq":"Reason: two tangents from a point", "cr-alt":"Reason: angle in the alternate segment", "cr-two":"Reason: circles that cross or touch", "cr-chp":"Reason: intersecting chords", "cr-sec":"Reason: secants from an external point", "cr-tanp":"Reason: tangent and secant",
  "cr-none":"No theorem fits", "cr-giv":"Reason: given, or common to both", "cr-rad":"Reason: equal radii", "cr-con":"Reason: congruent or similar triangles (SSS, SAS, AAS, RHS, AAA)", "cr-mat":"Reason: matching sides and angles", "cr-gen":"Reason: triangles, lines and Pythagoras’ theorem", "cr-draw":"Choose the line to draw in", "cr-flaw":"What is wrong with the line"
};
const DESC = {
  wt:{ sweet:`One step, in the usual position. Choose the theorem from three, or “none of these”, then find the angle or the length. The model beside.`,
    mild:`Turned figures, four theorems to choose from, and three questions with two steps. The model beside.`,
    medium:`Two or three steps from different theorems, with a reason for each from one list. The model on request.`,
    spicy:`Three steps or more, two circles, and a line to draw in first. The steps come only after you check.` },
  pf:{ sweet:`What should we draw in? Which line comes next? Then a proof with a few gaps to fill. The model beside.`,
    mild:`More gaps, longer proofs, tangents and two circles. The model beside.`,
    medium:`Write the proof: choose every line and its reason. Some lines aren’t true. Find the flaw in someone’s proof. The model on request.`,
    spicy:`Longer proofs and problems, what to draw in first, and arguments that go round in a circle. The steps come only after you check.` }
};
const SUB = { wt:"Ten questions, with all the circle theorems mixed. Choose the <b>theorem</b> as well as the <b>answer</b>: the two are marked separately, so you get two scores.", pf:"Ten questions on proving things about circles. The <b>lines</b> and the <b>reasons</b> are marked separately, so you get two scores." };
const SUBX = () => "";
/* =====================================================================
   THE CALCULATOR — the site's MMT-100AU scientific calculator, docked in
   a panel the student can drag (a switch in the top bar, or C). "Put in
   answer" copies the result into the box.
   ===================================================================== */
const CALC_KEY = "mmt.circlesCQuiz.calc";
const CALC_URL = "/calculator/?embed=1";
const CALC_ICO = `<svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true"><rect x="4.5" y="2.5" width="15" height="19" rx="2.5" fill="none" stroke="currentColor" stroke-width="2"/><rect x="7.5" y="5.5" width="9" height="4" rx="1" fill="currentColor"/><circle cx="8.6" cy="13.2" r="1.25" fill="currentColor"/><circle cx="12" cy="13.2" r="1.25" fill="currentColor"/><circle cx="15.4" cy="13.2" r="1.25" fill="currentColor"/><circle cx="8.6" cy="17.2" r="1.25" fill="currentColor"/><circle cx="12" cy="17.2" r="1.25" fill="currentColor"/><circle cx="15.4" cy="17.2" r="1.25" fill="currentColor"/></svg>`;
const Calc = (() => {
  let open = false, pos = null;
  const allowed = CFG.scope !== "pf" && !/[?&]calc=(0|off|no)\b/i.test(location.search);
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
    if(s.rlist) s.rlist.forEach(([k, ok]) => { rcats[k] = rcats[k] || [0, 0]; rcats[k][1]++; rt++; if(ok){ rcats[k][0]++; rs++; } });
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
  $("lvlSub").innerHTML = `${SUB[CFG.scope]} ${SUBX(CFG.scope)}`;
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
  OWN, setLit, scoresOf:scores, get MQ(){ return MQ; }, get E(){ return E; } };

})();
