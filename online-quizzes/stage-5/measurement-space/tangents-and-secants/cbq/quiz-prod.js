/* =====================================================================
   TANGENTS AND SECANTS — STUDENT QUIZZES (2026-12-23)
   built file: do not edit
   ---------------------------------------------------------------------
   Source: tools/circle-b-quiz/parts/*.js, the parts shared with Chords
   and Angles in Circles (tools/circle-a-quiz/parts), and the teaching
   tools' engines (Just Touching: Tangents to a Circle; Same Product:
   Chords, Secants and Tangents), each wrapped in a factory of its own by
   tools/circle-b-quiz/build.py. Fix an engine in its tool, then re-run
   build.py. Each page loads only the engines it needs.

   Four pages, one engine (window.CAQ.scope): Tangents (tan) · The
   Alternate Segment (seg) · Products of Lengths (prod) · Mixed (all
   three in turn). Each runs Sweet to Spicy, ten questions, Stage 5 Path,
   MA5-CIR-P-01.

   The card on the left is ONE question and ONE answer. The panel on the
   right is THE MODEL: the teaching tool's own board for that question,
   with Show me ▸ / ◀. Before checking, each step points out where to
   look, but its value reads "?" and its reason isn't named; after
   checking the whole story unlocks. Sweet and Mild: the steps are there
   to press. Medium: on request (recorded). Spicy: only after checking.

   THE ANSWER AND THE REASON ARE MARKED SEPARATELY (Jeff, 23 Dec 2026),
   at every level: two reasons to choose from at Sweet, three at Mild,
   four from Medium. In Products of Lengths, at Sweet and Mild, students
   also CHOOSE THE EQUATION before they type the length, and that has a
   mark of its own (Jeff, 23 Dec 2026): a class that solves equations
   well but starts from the wrong one shows up as just that. Quadratic
   equations come only at Spicy.

   Only the FIRST check scores; an empty or unreadable check, or a nudge,
   is free; Next on an unanswered question counts as wrong. Nothing typed
   is ever saved.
   ===================================================================== */
(() => {
"use strict";
const CFG = Object.assign({ scope:"mix", tool:"circles-tangents-and-secants-mixed-student-quiz", title:"Tangents and Secants: Mixed", short:"Mixed", mastery:"circles-tangents-and-secants-mixed" }, window.CAQ || {});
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
ENG.spr = (function(HOOK){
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
  const rotP = (p, deg) => { const a = deg * D2R, c = Math.cos(a), s = Math.sin(a); return [p[0] * c - p[1] * s, p[0] * s + p[1] * c]; };



  /* ---------------- maths as HTML ---------------- */
  const NUM = s => `<span class="num">${s}</span>`;
  const LV = (t, cls) => `<i class="lv${cls ? " " + cls : ""}">${t}</i>`;
  const PT = s => `<span class="pt">${s}</span>`;
  const ANG = s => `<span class="nw">∠${PT(s)}</span>`;
  const TRI = s => `<span class="nw">△${PT(s)}</span>`;
  const SQ = x => `<span class="nw">${x}<span class="sp">2</span></span>`;
  const RAD = x => `<span class="rad"><svg class="rsv" viewBox="0 0 10 24" preserveAspectRatio="none" aria-hidden="true"><path d="M.6 14.5 2.6 13 5.4 22.5 9.6 .9"/></svg><span class="rx">${x}</span></span>`;
  /* equations and measurements in a sentence don't break across lines */
  const NB = s => s.replace(/\([\da-z +−]{1,12}\)/g, m => m.replace(/ /g, "\u00a0")).replace(/\)°/g, ")\u2060°").replace(/ ([=≈⊥∥]) /g, "\u00a0$1\u00a0").replace(/(\d) (cm|m|km)\b/g, "$1\u00a0$2");
  const SENT = t => ({ sent:NB(t) });
  const ANSL = h => ({ h, ans:true });
  const ANSS = t => ({ sent:t, ans:true });
  /* a name in the working: x, y, r (italic, pink), ∠ABC, or AB */
  const NAMEH = nm => /^[a-z]$/.test(nm) ? LV(nm, "cUnk") : nm.startsWith("∠") ? ANG(nm.slice(1)) : /^[A-Z]+$/.test(nm) ? PT(nm) : nm;
  const FR = (n, d) => `<span class="fr"><span class="fn">${n}</span><span class="fd">${d}</span></span>`;

  /* =====================================================================
     MATHS FOR THIS TOOL (DOM-free): the circle core (the same as in the other three circle tools, with lines through
     a point added), the reasons, the figures that ask for a length with their chains of reasoning, and the questions.
     The centre O is at [0, 0]. A position on a circle is an angle in degrees, anticlockwise from the right.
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
  /* where the tangents from P touch the circle centre C, radius r: the one anticlockwise from P first */
  function tanPts(P, C, r){ C = C || O0; r = r == null ? 1 : r; const v = sub2(P, C), h = hdg(v), a = acosD(r / Math.max(r, Math.hypot(v[0], v[1]))); return [add2(C, onC(h + a, r)), add2(C, onC(h - a, r))]; }
  /* the direction of the tangent at angle a, going anticlockwise round the circle */
  const tanV = a => dirV(a + 90);
  /* A line through P in the direction h (degrees), and the circle centre O, radius r. a and b = how far along it the circle is, the
     near one first (a is negative when P is inside: the circle is then on both sides of P). A and B are the points */
  function cutL(P, h, r){
    r = r == null ? 1 : r;
    const u = dirV(h), m = -dot2(P, u), k = r * r - (dot2(P, P) - m * m), touch = Math.abs(k) < 1e-7, w = touch ? 0 : Math.sqrt(Math.max(0, k)), a = m - w, b = m + w;
    return { a, b, A:add2(P, mul2(u, a)), B:add2(P, mul2(u, b)), hit:k > -1e-9, touch };
  }
  /* the one number that belongs to P: PA × PB for every line through P */
  const powP = (P, r) => Math.abs(dot2(P, P) - (r == null ? 1 : r) ** 2);
  /* the angle between OP and the line through P whose two lengths are a and b (d = OP), P inside or outside */
  const turnFor = (a, b, d, inside) => acosD((inside ? b - a : a + b) / (2 * d));
  /* the pairs of whole numbers with product N that a line through P can really have, P at distance d from the centre: inside,
     the two lengths together are a chord; outside, their difference is */
  function pairsAt(N, r, d, inside){
    const L = [];
    for(let a = 1; a * a <= N + 1e-9; a++) if(isInt(N / a)){ const b = N / a, ch = inside ? a + b : b - a; if(ch <= 2 * r + 1e-9 && (inside ? b - a : a + b) <= 2 * d + 1e-9) L.push([a, b]); }
    return L;
  }
  /* the centre of the circle through three points */
  function cen3(A, B, C){
    const [ax, ay] = A, [bx, by] = B, [cx, cy] = C, D = 2 * (ax * (by - cy) + bx * (cy - ay) + cx * (ay - by)), a2 = ax * ax + ay * ay, b2 = bx * bx + by * by, c2 = cx * cx + cy * cy;
    return [(a2 * (by - cy) + b2 * (cy - ay) + c2 * (ay - by)) / D, (a2 * (cx - bx) + b2 * (ax - cx) + c2 * (bx - ax)) / D];
  }

  /* ---------------- the reasons, in NSW wording ----------------
     t = the name (on the choice chips), full = the fact itself, w(p) = how it is written beside a line of working. */
  const RS = {
    chP:{ t:"intersecting chords", full:"When two chords cross at P, the product of the two parts is the same for both: PA × PB = PC × PD.", w:() => "intersecting chords" },
    secP:{ t:"secants from an external point", full:"For secants from an external point P, the product of the two distances from P to the circle is the same: PA × PB = PC × PD.", w:() => "secants from an external point" },
    tanP:{ t:"tangent and secant from an external point", full:"The square of the tangent is equal to the product of the two distances along the secant: PT² = PA × PB.", w:() => "tangent and secant from an external point" },
    tanEq:{ t:"tangents from an external point", full:"The two tangents to a circle from an external point are equal.", w:() => "tangents from an external point are equal" },
    tanR:{ t:"tangent ⊥ radius", full:"A tangent is perpendicular to the radius at the point of contact.", w:() => "tangent ⊥ radius at the point of contact" },
    perpB:{ t:"perpendicular from the centre to a chord", full:"The perpendicular from the centre of a circle to a chord bisects the chord.", w:() => "perpendicular from the centre bisects the chord" },
    altS:{ t:"angle in the alternate segment", full:"The angle between a tangent and a chord at the point of contact is equal to the angle in the alternate segment.", w:() => "angle in the alternate segment" },
    same:{ t:"angles standing on the same arc", full:"Angles at the circumference standing on the same arc are equal.", w:p => `angles standing on the same arc${p.arc ? " " + p.arc : ""}` },
    cc:{ t:"angle at the centre is twice the angle at the circumference", full:"The angle at the centre is twice the angle at the circumference standing on the same arc.", w:() => "angle at the centre is twice the angle at the circumference" },
    semi:{ t:"angle in a semicircle", full:"An angle in a semicircle is a right angle.", w:() => "angle in a semicircle" },
    cyc:{ t:"opposite angles of a cyclic quadrilateral", full:"Opposite angles of a cyclic quadrilateral are supplementary: they add to 180°.", w:() => "opposite angles of a cyclic quadrilateral" },
    vop:{ t:"vertically opposite angles", full:"Vertically opposite angles are equal.", w:() => "vertically opposite angles" },
    cang:{ t:"common angle", full:"The two triangles share this angle.", w:() => "common angle" },
    tri:{ t:"angle sum of a triangle", full:"The angles of a triangle add to 180°.", w:() => "angle sum of a triangle" },
    mss:{ t:"matching sides of similar triangles", full:"Matching sides of similar triangles are in the same ratio.", w:() => "matching sides of similar triangles are in the same ratio" },
    pyth:{ t:"Pythagoras’ theorem", full:"The square on the hypotenuse equals the sum of the squares on the other two sides.", w:() => "Pythagoras’ theorem" }
  };
  /* the wrong reasons to offer beside each. Each of them is really wrong where it is offered (a step can name others to leave out: no) */
  const CONF = { chP:["secP", "tanP", "perpB"], secP:["chP", "tanP", "tanEq"], tanP:["tanEq", "secP", "chP"], tanEq:["tanP", "tanR", "perpB"], perpB:["chP", "tanR", "secP"] };
  const wrongRs = c => [...new Set(CONF[c.r].concat(["tanR", "altS", "semi"]))].filter(k => k !== c.r && !(c.no || []).includes(k));
  const reasonText = (r, p) => RS[r].w(p || {});
  /* ---------------- figures that ask for a length ----------------
     Each maker returns
       fig = { r, circs:[{ k, c, r, at }] (one circle centre O unless it says otherwise), pts:{A:[x, y]}, lab:[names shown], labAt:{ N:step },
               segs:[[a, b, { c, at, e0, e1 }]] (e0, e1 = how far the line goes on past a and past b), tick:[[a, b, n, at]], ra:[[v, a, b, at]],
               len:{ key:{ a, b, away, val, u, show:"given"|"x"|"find", name, by, txt, at2, dim } } }
       chain = [{ key, name, val, u, r, p, opts, ok, lines, tip, title, uses, no, qq, pre, askT, sayT, sayF }]
     by = the step that finds it (its own key's step unless it says otherwise). txt = written with x. dim = a measuring line, that many
     letter-heights outside ("all": below the circle). away = the point its label keeps away from. Every figure is to scale. */
  const X_ = () => LV("x", "cUnk"), Y_ = () => LV("y", "cUnk");
  const CM = v => `${NUM(vs(v))}${UN("cm")}`;
  const isSq = n => isInt(Math.sqrt(n));
  const r4 = v => Math.round(v * 1e6) / 1e6;
  /* √60 = 2√15: the largest square that divides n comes out */
  function surdOf(n){ let s = 1; for(let k = 2; k * k <= n; k++) if(n % (k * k) === 0) s = k; return [s, n / (s * s)]; }
  const rootH = n => { if(isSq(n)) return CM(Math.sqrt(n)); const [s, m] = surdOf(n); return `${RAD(NUM(vs(n)))}${s > 1 ? ` = ${NUM(s)}${RAD(NUM(m))}` : ""} ≈ ${NUM(fx(Math.sqrt(n), 2))}${UN("cm")}`; };
  const rootT = n => { if(isSq(n)) return `${vs(Math.sqrt(n))} cm`; const [s, m] = surdOf(n); return `√${vs(n)}${s > 1 ? ` = ${s}√${m}` : ""} ≈ ${fx(Math.sqrt(n), 2)} cm`; };
  /* PA × PB, as it is written in the working */
  const PR = (a, b) => `<span class="nw">${PT(a)} × ${PT(b)}</span>`;
  const NN = (...n) => `<span class="nw">${n.map(x => NUM(vs(x))).join(" × ")}</span>`;
  const CEN = "O is the centre of the circle.";
  const CHS = "Chords AB and CD cross at P.";
  const SECS = "One secant from P cuts the circle at A and B. Another cuts it at C and D.";
  const TSEC = "PT is a tangent, touching the circle at T. A secant from P cuts the circle at A and B.";
  const segO = (a, b, c, o) => [a, b, Object.assign({ c }, o || {})];

  /* ---------------- the geometry. P is at the origin until the figure is put in its place ---------------- */
  const ray = (t, h) => mul2(dirV(h), t);
  const rawIn = (a, b, c, d, th) => ({ P:O0, A:ray(-a, 0), B:ray(b, 0), C:ray(-c, th), D:ray(d, th) });
  const rawOut = (a, b, c, d, th) => ({ P:O0, A:ray(a, th), B:ray(b, th), C:ray(c, 0), D:ray(d, 0) });
  const rawTan = (t, a, b, th) => ({ P:O0, A:ray(a, 0), B:ray(b, 0), T:ray(t, th) });
  const ctrOf = w => cen3(w.A, w.B, w.T || w.C);
  /* the centre goes to [0, 0]. side: P is at the side (on the left, or on the right when rot = 180) */
  function putFig(w, q, side){
    const O = ctrOf(w), r = dist(O, w.A), t = (side ? -hdg(O) : 0) + (q.rot || 0), pts = { O:O0 };
    Object.keys(w).forEach(n => { const v = rotP(sub2(w[n], O), t); pts[n] = q.flip ? [v[0], -v[1]] : v; });
    return { pts, r };
  }
  /* is the figure easy to read? No part too short, and P not too far away */
  function niceIn(a, b, c, d, th){ const r = dist(ctrOf(rawIn(a, b, c, d, th)), ray(b, 0)); return Math.min(a, b, c, d) / r > .34; }
  function niceOut(a, b, c, d, th){ const O = ctrOf(rawOut(a, b, c, d, th)), r = dist(O, ray(d, 0)), h = hdg(O), D = Math.hypot(O[0], O[1]) / r; return Math.min(b - a, d - c) / r > .6 && Math.min(a, c) / r > .4 && D < 2.6 && h > 5 && h < th - 5; }
  function niceTan(t, a, b, th){ const O = ctrOf(rawTan(t, a, b, th)), r = dist(O, ray(b, 0)), h = hdg(O), D = Math.hypot(O[0], O[1]) / r; return (b - a) / r > .7 && a / r > .34 && D < 2.6 && h > 3 && h < th; }
  function findTh(f, lo, hi){ const L = []; for(let t = lo; t <= hi; t += 2) if(f(t)) L.push(t); return L.length ? pick(L) : null; }

  const L_ = (a, b, away, val, show, o) => Object.assign({ a, b, away, val, u:"cm", show, name:"x" }, o || {});
  /* the side of a chord with more room for its label: away from the closer of the two other ends */
  const roomy = (P, n, x, y) => Math.abs(angN(hdg(sub2(P[x], P.P)) - hdg(sub2(P[n], P.P)))) < Math.abs(angN(hdg(sub2(P[y], P.P)) - hdg(sub2(P[n], P.P)))) ? x : y;
  const chSegs = [segO("A", "B", "ch"), segO("C", "D", "ch")];
  const secSegs = [segO("P", "B", "ink", { e1:.22 }), segO("P", "D", "ink", { e1:.22 })];
  const tanSegs = [segO("P", "B", "ink", { e1:.22 }), segO("P", "T", "tan", { e1:.3 })];

  /* ---------------- the steps many questions share ---------------- */
  /* the whole length from P: outside part + part inside */
  const stWhole = (n, a, m, o) => { const [A, B] = n, PB = "P" + B, PA = "P" + A, AB = A + B; return Object.assign({ key:PB, name:PB, val:a + m, u:"cm", uses:[PA, AB], title:PB, askT:"Which length?", qq:`Multiply ${PT(PA)} by`, pre:`We know ${PA} and ${AB}. Which length goes with ${PA} in the product? Choose.`,
    opts:[["in", `${AB}, the part inside`], ["whole", `${PB}, the whole length from P`], ["dif", `${AB} − ${PA}`]], ok:"whole", sayT:"Every length in the product starts at P.", lines:[`${PT(PB)} = ${NUM(vs(a))} + ${NUM(vs(m))} = ${CM(a + m)}`],
    tip:`Every length in the product starts at P. ${PB} goes from P to the far point ${B}: ${vs(a)} + ${vs(m)} = ${vs(a + m)} cm.` }, o || {}); };
  /* one length of a product from the other three: k × ? = a × b */
  const stProd = (r, key, nm, H, lhs, rhs, k, a, b, o) => { const N = r4(a * b), v = N / k; return Object.assign({ key, name:nm, val:v, u:"cm", r, title:nm, lines:[`${PR(...lhs)} = ${PR(...rhs)}${WHY(reasonText(r))}`, `${NUM(vs(k))} × ${H} = ${NN(a, b)} = ${NUM(vs(N))}`, `${H} = ${NUM(vs(N))} ÷ ${NUM(vs(k))} = ${CM(v)}`] }, o || {}); };
  const stSq = (r, key, nm, H, sq, rhs, a, b, o) => { const N = r4(a * b); return Object.assign({ key, name:nm, val:Math.sqrt(N), u:"cm", r, title:nm, lines:[`${sq} = ${PR(...rhs)}${WHY(reasonText(r))}`, `${SQ(H)} = ${NN(a, b)} = ${NUM(vs(N))}`, `${H} = ${rootH(N)}`] }, o || {}); };

  /* ---------------- two chords: PA = a, PB = b, PC = c, PD = d, th = the angle between them ---------------- */
  function figCh(q){
    const { a, b, c, d, th, find } = q, { pts, r } = putFig(rawIn(a, b, c, d, th), q), W = find === "CD", N = a * b;
    const fig = { r, pts, lab:["A", "B", "C", "D", "P"], noO:true, segs:chSegs, tick:[], ra:[], ang:{},
      len:{ PA:L_("P", "A", roomy(pts, "A", "C", "D"), a, "given"), PB:L_("P", "B", roomy(pts, "B", "C", "D"), b, "given"), PC:L_("P", "C", roomy(pts, "C", "A", "B"), c, "given"), PD:L_("P", "D", roomy(pts, "D", "A", "B"), d, W ? "find" : "x", { name:W ? "PD" : "x" }) } };
    const chain = [stProd("chP", "PD", W ? "PD" : "x", W ? PT("PD") : X_(), ["PC", "PD"], ["PA", "PB"], c, a, b, { uses:["PA", "PB", "PC"],
      tip:`P cuts AB into ${vs(a)} and ${vs(b)}, and CD into ${vs(c)} and ${W ? "PD" : "x"}. The products are equal: ${vs(c)} × ${W ? "PD" : "x"} = ${vs(a)} × ${vs(b)} = ${vs(N)}, so ${W ? "PD" : "x"} = ${vs(d)} cm.` })];
    if(W) chain.push({ key:"CD", name:"CD", val:c + d, u:"cm", uses:["PC", "PD"], noAsk:true, title:"CD", sayT:"Add the two parts of the chord.", lines:[`${PT("CD")} = ${NUM(vs(c))} + ${NUM(vs(d))} = ${CM(c + d)}`], tip:`The question asks for the whole chord: CD = ${vs(c)} + ${vs(d)} = ${vs(c + d)} cm.` });
    return { fig, chain, words:`${CHS} PA = ${vs(a)} cm, PB = ${vs(b)} cm and PC = ${vs(c)} cm.`, ask:W ? "Find the length of CD." : "Find x, the length of PD.", find:[W ? "CD" : "PD"] };
  }
  /* P is the midpoint of CD */
  function figHalf(q){
    const { a, b, th } = q, N = a * b, x = Math.sqrt(N), { pts, r } = putFig(rawIn(a, b, x, x, th), q);
    const fig = { r, pts, lab:["A", "B", "C", "D", "P"], noO:true, segs:chSegs, tick:[["P", "C", 1], ["P", "D", 1]], ra:[], ang:{},
      len:{ PA:L_("P", "A", roomy(pts, "A", "C", "D"), a, "given"), PB:L_("P", "B", roomy(pts, "B", "C", "D"), b, "given"), PC:L_("P", "C", roomy(pts, "C", "A", "B"), x, "x"), PD:L_("P", "D", roomy(pts, "D", "A", "B"), x, "x", { by:0 }) } };
    return { fig, chain:[stSq("chP", "PC", "x", X_(), PR("PC", "PD"), ["PA", "PB"], a, b, { uses:["PA", "PB"], tip:`P is the midpoint of CD, so PC and PD are both x. The products are equal: x² = ${vs(a)} × ${vs(b)} = ${vs(N)}, so x = ${rootT(N)}.` })],
      words:`${CHS} P is the midpoint of CD. PA = ${vs(a)} cm and PB = ${vs(b)} cm.`, ask:"Find x, the length of PC.", find:["PC", "PD"] };
  }
  /* AB is a diameter, perpendicular to the chord CD: h = PA, w = CD. An arch, or only the circle */
  function figArch(q){
    const { h, w, arch } = q, c = w / 2, b = c * c / h, r = (h + b) / 2, u = arch ? "m" : "cm", M = v => `${NUM(vs(v))}${UN(u)}`, pt = v => (q.flip ? [v[0], -v[1]] : v), pts = { O:O0, A:pt([0, r]), B:pt([0, -r]), P:pt([0, r - h]), C:pt([-c, r - h]), D:pt([c, r - h]) };
    const G_ = (a1, b1, aw, v, s, o) => L_(a1, b1, aw, v, s, Object.assign({ u }, o || {}));
    const fig = { r, pts, lab:["O", "A", "B", "C", "D", "P"], segs:[segO("A", "B", "ch"), segO("C", "D", "ch")], tick:[["C", "P", 1, 0], ["P", "D", 1, 0]], ra:[["P", "A", "D"]], ang:{}, shade:arch ? ["C", "D"] : null,
      len:{ PA:G_("P", "A", "C", h, "given"), CD:G_("C", "D", "A", w, "given", { dim:"all" }), PC:G_("P", "C", "A", c, "find", { by:0, name:"PC" }), PB:G_("P", "B", "C", b, "find", { name:"PB" }) } };
    return { fig, chain:[
      { key:"PC", name:"PC and PD", val:c, u, r:"perpB", uses:["CD"], title:"Halve the chord", lines:[`${PT("PC")} = ${PT("PD")} = ${NUM(vs(w))} ÷ 2 = ${M(c)}${WHY(reasonText("perpB"))}`], tip:`AB goes through the centre, and it is perpendicular to CD. So it cuts CD in half: PC = PD = ${vs(c)} ${u}.` },
      { key:"PB", name:"PB", val:b, u, r:"chP", uses:["PA", "PC"], title:"PB", lines:[`${PR("PA", "PB")} = ${PR("PC", "PD")}${WHY(reasonText("chP"))}`, `${NUM(vs(h))} × ${PT("PB")} = ${NN(c, c)} = ${NUM(vs(c * c))}`, `${PT("PB")} = ${NUM(vs(c * c))} ÷ ${NUM(vs(h))} = ${M(b)}`], tip:`AB and CD are two chords that cross at P: ${vs(h)} × PB = ${vs(c)} × ${vs(c)} = ${vs(c * c)}, so PB = ${vs(b)} ${u}.` },
      { key:"r", name:"radius", val:r, u, uses:["PA", "PB"], noAsk:true, title:"The radius", sayT:"AB is a diameter: add its two parts, then halve.", lines:[`${PT("AB")} = ${NUM(vs(h))} + ${NUM(vs(b))} = ${M(h + b)}`, `radius = ${NUM(vs(h + b))} ÷ 2 = ${M(r)}`], tip:`AB is a diameter: AB = ${vs(h)} + ${vs(b)} = ${vs(h + b)} ${u}, so the radius is ${vs(r)} ${u}.` }],
      words:arch ? `The arch is part of a circle. It is ${vs(w)} m wide (CD) and ${vs(h)} m high in the middle (PA). AB is a diameter, perpendicular to CD.` : `${CEN} The diameter AB is perpendicular to the chord CD at P. PA = ${vs(h)} cm and CD = ${vs(w)} cm.`, ask:"Find the radius of the circle.", find:["r"] };
  }

  /* ---------------- two secants from P: PA = a, PB = b, PC = c, PD = d ---------------- */
  function figSec(q){
    const { a, b, c, d, th, find } = q, { pts, r } = putFig(rawOut(a, b, c, d, th), q, true), cen = find === "r", W = find === "PD", m = b - a, k = d - c, N = a * b;
    const fig = { r, pts, lab:["A", "B", "C", "D", "P"].concat(cen ? ["O"] : []), noO:!cen, segs:secSegs, tick:[], ra:[], ang:{},
      len:{ PA:L_("P", "A", "D", a, "given"), AB:L_("A", "B", "D", m, "given"), PC:L_("P", "C", "B", c, "given"), PB:L_("P", "B", "D", b, "find", { by:0, name:"PB", dim:3.1 }), PD:L_("P", "D", "B", d, W ? "x" : "find", { name:W ? "x" : "PD", dim:3.1 }) } };
    if(find === "CD") fig.len.CD = L_("C", "D", "B", k, "x");
    if(cen) fig.len.r = L_("O", "D", "B", r, "x", { name:"r" });
    const nm = W ? "x" : "PD", H = W ? X_() : PT("PD");
    const chain = [stWhole("AB", a, m), stProd("secP", "PD", nm, H, ["PC", "PD"], ["PA", "PB"], c, a, b, { uses:["PA", "PB", "PC"], tip:`Both secants start at P, so the products are equal: ${vs(c)} × ${nm} = ${vs(a)} × ${vs(b)} = ${vs(N)}. So ${nm} = ${vs(d)} cm, all the way from P to D.` })];
    if(find === "CD") chain.push({ key:"CD", name:"x", val:k, u:"cm", uses:["PC", "PD"], noAsk:true, title:"x", sayT:"Take off the part outside the circle.", lines:[`${X_()} = ${NUM(vs(d))} − ${NUM(vs(c))} = ${CM(k)}`], tip:`PD starts at P, but x is only the part inside the circle: x = ${vs(d)} − ${vs(c)} = ${vs(k)} cm.` });
    if(cen) chain.push({ key:"r", name:"r", val:r, u:"cm", uses:["PC", "PD"], noAsk:true, title:"The radius", sayT:"CD goes through the centre, so it is a diameter.", lines:[`${PT("CD")} = ${NUM(vs(d))} − ${NUM(vs(c))} = ${CM(k)}`, `${LV("r", "cUnk")} = ${NUM(vs(k))} ÷ 2 = ${CM(k / 2)}`], tip:`CD is a diameter: CD = ${vs(d)} − ${vs(c)} = ${vs(k)} cm, so the radius is ${vs(k / 2)} cm.` });
    return { fig, chain, words:`${cen ? CEN + " " : ""}${SECS}${cen ? " CD is a diameter." : ""} PA = ${vs(a)} cm, AB = ${vs(m)} cm and PC = ${vs(c)} cm.`, ask:W ? "Find x, the length of PD." : cen ? "Find the radius." : "Find x, the length of CD.", find:[W ? "PD" : cen ? "r" : "CD"] };
  }

  /* ---------------- a tangent and a secant from P: PT = t, PA = a, PB = b ---------------- */
  function figTan(q){
    const { a, b, th, find } = q, N = r4(a * b), t = Math.sqrt(N), { pts, r } = putFig(rawTan(t, a, b, th), q, true), m = b - a, cen = find === "r", fwd = find === "PT";
    const fig = { r, pts, lab:["A", "B", "P", "T"].concat(cen ? ["O"] : []), noO:!cen, segs:tanSegs, tick:[], ra:[], ang:{},
      len:{ PA:L_("P", "A", "T", a, "given"), PT:L_("P", "T", "B", t, fwd ? "x" : "given"), PB:L_("P", "B", "T", b, "find", { by:0, name:"PB", dim:3.1 }) } };
    if(fwd) fig.len.AB = L_("A", "B", "T", m, "given"); else if(!cen) fig.len.AB = L_("A", "B", "T", m, "x"); else fig.len.r = L_("O", "B", "T", r, "x", { name:"r" });
    const back = stProd("tanP", "PB", "PB", PT("PB"), ["PA", "PB"], ["PT", "PT"], a, t, t, { uses:["PA", "PT"], tip:`The square of the tangent is equal to the product for the secant: ${vs(a)} × PB = ${vs(t)}² = ${vs(N)}. So PB = ${vs(b)} cm, all the way from P to B.` });
    back.lines[0] = `${PR("PA", "PB")} = ${SQ(PT("PT"))}${WHY(reasonText("tanP"))}`; back.lines[1] = `${NUM(vs(a))} × ${PT("PB")} = ${SQ(NUM(vs(t)))} = ${NUM(vs(N))}`;
    const chain = fwd ? [stWhole("AB", a, m), stSq("tanP", "PT", "x", X_(), SQ(PT("PT")), ["PA", "PB"], a, b, { uses:["PA", "PB"], tip:`The square of the tangent is equal to the product for the secant: x² = ${vs(a)} × ${vs(b)} = ${vs(N)}, so x = ${rootT(N)}.` })]
      : cen ? [back, { key:"r", name:"r", val:r, u:"cm", uses:["PA", "PB"], noAsk:true, title:"The radius", sayT:"AB goes through the centre, so it is a diameter.", lines:[`${PT("AB")} = ${NUM(vs(b))} − ${NUM(vs(a))} = ${CM(m)}`, `${LV("r", "cUnk")} = ${NUM(vs(m))} ÷ 2 = ${CM(m / 2)}`], tip:`AB is a diameter: AB = ${vs(b)} − ${vs(a)} = ${vs(m)} cm, so the radius is ${vs(m / 2)} cm.` }]
      : [back, { key:"AB", name:"x", val:m, u:"cm", uses:["PA", "PB"], noAsk:true, title:"x", sayT:"Take off the part outside the circle.", lines:[`${X_()} = ${NUM(vs(b))} − ${NUM(vs(a))} = ${CM(m)}`], tip:`PB starts at P, but x is only the part inside the circle: x = ${vs(b)} − ${vs(a)} = ${vs(m)} cm.` }];
    return { fig, chain, words:`${cen ? CEN + " " : ""}${TSEC}${cen ? " AB is a diameter." : ""} PA = ${vs(a)} cm and ${fwd ? `AB = ${vs(m)} cm` : `PT = ${vs(t)} cm`}.`, ask:fwd ? "Find x, the length of PT." : cen ? "Find the radius." : "Find x, the length of AB.", find:[fwd ? "PT" : cen ? "r" : "AB"] };
  }
  /* a tangent, a secant, and a chord CD that crosses AB at K: AK = e, KB = f, CK = g, KD = h */
  function figTanX(q){
    const { a, b, th, e, g, h, tw } = q, t = Math.sqrt(a * b), f = b - a - e, w = rawTan(t, a, b, th), X = ray(a + e, 0); w.K = X;
    const O = ctrOf(w), r = dist(O, w.A), v = dirV(tw); w.C = add2(X, mul2(v, -g)); w.D = add2(X, mul2(v, h));
    const { pts } = putFig(w, q, true);
    const fig = { r, pts, lab:["A", "B", "C", "D", "P", "T", "K"], noO:true, segs:tanSegs.concat([segO("C", "D", "ch")]), tick:[], ra:[], ang:{},
      len:{ PA:L_("P", "A", "T", a, "given"), PT:L_("P", "T", "B", t, "given"), AK:L_("A", "K", "D", e, "given"), CK:L_("C", "K", "B", g, "given"), KD:L_("K", "D", "A", h, "x"), PB:L_("P", "B", "T", b, "find", { by:0, name:"PB", dim:3.1 }), KB:L_("K", "B", "D", f, "find", { by:1, name:"KB" }) } };
    const s1 = stProd("tanP", "PB", "PB", PT("PB"), ["PA", "PB"], ["PT", "PT"], a, t, t, { uses:["PA", "PT"], tip:`Start with the tangent and the secant from P: ${vs(a)} × PB = ${vs(t)}² = ${vs(a * b)}, so PB = ${vs(b)} cm.` });
    s1.lines[0] = `${PR("PA", "PB")} = ${SQ(PT("PT"))}${WHY(reasonText("tanP"))}`; s1.lines[1] = `${NUM(vs(a))} × ${PT("PB")} = ${SQ(NUM(vs(t)))} = ${NUM(vs(a * b))}`;
    return { fig, chain:[s1,
      { key:"KB", name:"KB", val:f, u:"cm", uses:["PB", "PA", "AK"], noAsk:true, title:"KB", sayT:"Take off the parts of PB that we know.", lines:[`${PT("KB")} = ${NUM(vs(b))} − ${NUM(vs(a))} − ${NUM(vs(e))} = ${CM(f)}`], tip:`PB is made of PA, AK and KB: KB = ${vs(b)} − ${vs(a)} − ${vs(e)} = ${vs(f)} cm.` },
      stProd("chP", "KD", "x", X_(), ["CK", "KD"], ["AK", "KB"], g, e, f, { uses:["AK", "KB", "CK"], sayF:"AB and CD are chords that cross at K, so AK × KB = CK × KD.", tip:`Now use the point K, where the chords AB and CD cross: ${vs(g)} × x = ${vs(e)} × ${vs(f)} = ${vs(e * f)}, so x = ${vs(h)} cm.` })],
      words:`${TSEC} The chord CD crosses AB at K. PT = ${vs(t)} cm, PA = ${vs(a)} cm, AK = ${vs(e)} cm and CK = ${vs(g)} cm.`, ask:"Find x, the length of KD.", find:["KD"] };
  }
  /* two circles that cross at A and B, and a tangent to each from P on BA extended. The centres are h1 above the line and h2 below it */
  function figTwo(q){
    const { a, b, h1, h2 } = q, N = r4(a * b), t = Math.sqrt(N), M = (a + b) / 2, k = (b - a) / 2, r1 = Math.hypot(k, h1), r2 = Math.hypot(k, h2), sw = v => rotP(sub2(v, [M, h1]), q.rot || 0), fl = v => (q.flip ? [v[0], -v[1]] : v), at = v => fl(sw(v));
    const O = [M, h1], Q = [M, -h2], T = tanPts(O0, O, r1).reduce((x, y) => x[1] > y[1] ? x : y), Z = tanPts(O0, Q, r2).reduce((x, y) => x[1] < y[1] ? x : y);
    const pts = { O:O0, Q:at(Q), P:at(O0), A:at([a, 0]), B:at([b, 0]), T:at(T), S:at(Z) }, m = b - a;
    const fig = { r:r1, circs:[{ k:"c", c:"O", r:r1 }, { k:"c2", c:"Q", r:r2, col:1 }], pts, lab:["A", "B", "P", "S", "T"], noO:true, segs:[segO("P", "B", "ink", { e1:.22 }), segO("P", "T", "tan", { e1:.25 }), segO("P", "S", "tan", { e1:.25 })], tick:[], ra:[], ang:{},
      len:{ PA:L_("P", "A", "S", a, "given"), AB:L_("A", "B", "S", m, "given"), PT:L_("P", "T", "B", t, "x"), PS:L_("P", "S", "B", t, "x", { name:"y" }) } };
    return { fig, chain:[stWhole("AB", a, m),
      stSq("tanP", "PT", "x", X_(), SQ(PT("PT")), ["PA", "PB"], a, b, { uses:["PA", "PB"], tip:`PT is a tangent to the first circle, and PAB is a secant of it: x² = ${vs(a)} × ${vs(b)} = ${vs(N)}, so x = ${rootT(N)}.` }),
      { key:"PS", name:"y", val:t, u:"cm", uses:["PA", "PB"], noAsk:true, title:"The same line", sayT:"PAB is a secant of both circles, so both tangents have the same product.", lines:[`${SQ(PT("PS"))} = ${PR("PA", "PB")} = ${NUM(vs(N))}${WHY("the same reason, in the other circle")}`, `${Y_()} = ${X_()} = ${rootH(N)}`], tip:`PAB is a secant of the other circle as well: y² = ${vs(N)} too. The circles are different sizes, but the two tangents from P are equal.` }],
      words:`Two circles cross at A and B, and P is on the line AB. PT is a tangent to one circle and PS is a tangent to the other. PA = ${vs(a)} cm and AB = ${vs(m)} cm.`, ask:"Find x and y.", find:["PT", "PS"] };
  }

  /* ---------------- lengths written with x ----------------
     k = "chL" x × a = (x + k) × c · "chQ" x(x + k) = c × d · "secQ" x(x + k) = c × d · "tanQ" x(x + k) = t² */
  const xk = k => k === 0 ? "x" : `x + ${k}`;
  const xkH = k => k === 0 ? LV("x") : `${LV("x")} + ${NUM(k)}`;
  function figAlg(q){
    const { x, k } = q, sum = xk(k), kind = q.k2;
    let fig, words, lines, tip, chk, r;
    const neg = v => `Lengths are positive, so x isn’t −${v}.`;
    if(kind === "chL"){
      const { a, c, th } = q, f = figCh({ a:x, b:a, c, d:x + k, th, rot:q.rot, flip:q.flip, find:"PD" }); fig = f.fig; r = "chP";
      fig.len.PA = Object.assign(fig.len.PA, { txt:"x", at2:1 }); fig.len.PD = Object.assign(fig.len.PD, { show:"given", txt:sum, at2:1 });
      lines = [`${NUM(a)} × ${LV("x")} = ${NUM(c)} × (${xkH(k)})${WHY(reasonText(r))}`, `${NUM(a)}${LV("x")} = ${c === 1 ? "" : NUM(c)}${LV("x")} + ${NUM(c * k)}`].concat(a - c === 1 ? [] : [`${NUM(a - c)}${LV("x")} = ${NUM(c * k)}`], [`${X_()} = ${NUM(x)}`]);
      tip = `The products are equal: ${a}x = ${c}(${sum}). Expand and solve: x = ${x}.`; words = `${CHS} The lengths are in centimetres.`;
      chk = [[`${PR("PA", "PB")} = ${NN(x, a)} = ${NUM(x * a)}`, `${PR("PC", "PD")} = ${NN(c, x + k)} = ${NUM(c * (x + k))}`], "The products are equal, so it checks."];
    } else {
      const b = x + k, N = x * b;
      if(kind === "chQ"){
        fig = figCh({ a:x, b, c:q.c, d:q.d, th:q.th, rot:q.rot, flip:q.flip, find:"PD" }).fig; r = "chP"; words = `${CHS} The lengths are in centimetres.`;
        fig.len.PA = Object.assign(fig.len.PA, { txt:"x", at2:1 }); fig.len.PB = Object.assign(fig.len.PB, { txt:sum, at2:1 }); fig.len.PD = Object.assign(fig.len.PD, { show:"given" });
      } else if(kind === "secQ"){
        fig = figSec({ a:x, b, c:q.c, d:q.d, th:q.th, rot:q.rot, flip:q.flip, find:"PD" }).fig; r = "secP"; words = `${SECS} The lengths are in centimetres.`;
        delete fig.len.PB; delete fig.len.PD; fig.len.PA = Object.assign(fig.len.PA, { txt:"x", at2:1 }); fig.len.CD = L_("C", "D", "B", q.d - q.c, "given");
      } else {
        fig = figTan({ a:x, b, th:q.th, rot:q.rot, flip:q.flip, find:"AB" }).fig; r = "tanP"; words = `${TSEC} The lengths are in centimetres.`;
        delete fig.len.PB; fig.len.PA = Object.assign(fig.len.PA, { txt:"x", at2:1 }); fig.len.AB = L_("A", "B", "T", k, "given");
      }
      const t = Math.sqrt(N), rhs = kind === "tanQ" ? SQ(NUM(t)) : NN(q.c, q.d), rhsT = kind === "tanQ" ? `${t}²` : `${q.c} × ${q.d}`;
      lines = [`${LV("x")}(${xkH(k)}) = ${rhs} = ${NUM(N)}${WHY(reasonText(r))}`, `${SQ(LV("x"))} + ${NUM(k)}${LV("x")} − ${NUM(N)} = 0`.replace(`${NUM(1)}${LV("x")}`, LV("x")), `(${LV("x")} − ${NUM(x)})(${LV("x")} + ${NUM(b)}) = 0`, `${X_()} = ${NUM(x)}${WHY("a length is positive")}`];
      tip = `${kind === "secQ" ? `PB is x + ${k}, and PD is ${q.c} + ${q.d - q.c} = ${q.d}. ` : kind === "tanQ" ? `PB is x + ${k}. ` : ""}The products are equal: x(${sum}) = ${rhsT} = ${N}. That is a quadratic equation, and x = ${x}. ${neg(b)}`;
      chk = [[`${PR("PA", "PB")} = ${NN(x, b)} = ${NUM(N)}`, kind === "tanQ" ? `${SQ(PT("PT"))} = ${SQ(NUM(t))} = ${NUM(N)}` : `${PR("PC", "PD")} = ${NN(q.c, q.d)} = ${NUM(N)}`], "The products are equal, so it checks."];
    }
    const uses = Object.keys(fig.len);
    return { fig, chain:[{ key:"alg", name:"x", val:x, u:"", r, title:"Solve for x", ansL:true, lines, tip, uses },
      { key:"chk", name:"check", val:x, u:"", title:"Check it", noAsk:true, sayT:chk[1], lines:chk[0], uses:[], tip:`Put x = ${x} back in. ${chk[1]}` }], words, ask:"Find the value of x.", find:["alg"], alg:true };
  }

  const USE = { ch:figCh, half:figHalf, arch:figArch, sec:figSec, tan:figTan, tanX:figTanX, two:figTwo, alg:figAlg };
  /* a question = the figure and what it asks for */
  const FAMS = { 1:["ch:PD", "ch:PD", "ch:CD", "half", "arch", "arch"], 2:["sec:PD", "sec:PD", "sec:CD", "sec:CD", "sec:r"], 3:["tan:PT", "tan:PT", "tan:AB", "tan:r"] };
  const FAMS5 = { one:["ch:PD", "half", "sec:PD", "tan:PT", "tan:AB"], three:["arch", "sec:CD", "sec:r", "tan:r", "tanX", "tanX", "two"], alg:["alg"] };
  /* the kinds of question in the settings */
  const KINDS = { clen:["ch:PD", "ch:PD", "ch:CD", "half"], crad:["arch"], slen:["sec:PD", "sec:CD"], srad:["sec:r"], tlen:["tan:PT", "tan:AB"], trad:["tan:r"] };
  const FAM_NAME = { ch:"Two chords that cross", half:"A chord cut in half", arch:"A diameter and a chord", sec:"Two secants", tan:"A tangent and a secant", tanX:"A tangent, a secant and a chord", two:"Two circles, two tangents", alg:"Using x" };
  /* =====================================================================
     THE QUESTIONS
     ===================================================================== */
  /* which way up a figure is: chords can lie at any angle; P is on the left or the right, a little tilted */
  const TURN = [0, 12, -14, 24, -24, 90, 70, 110];
  const SIDE = [0, 0, 180, 8, -8, 188, 172];
  const divs = (n, lo, hi) => { const L = []; for(let k = lo; k <= hi; k++) if(n % k === 0) L.push(k); return L; };
  const diff = L => new Set(L).size === L.length;
  /* does this question have whole-number answers? (set.num: whole, mix, any = only square roots) */
  const wantSq = set => set.num === "whole" || set.num !== "any" && Math.random() < .5;
  function numCh(){
    for(let i = 0; i < 3000; i++){
      const a = rnd(2, 9), b = rnd(3, 16), N = a * b, c = pick(divs(N, 2, 16)), d = N / c;
      if(d > 18 || !diff([a, b, c, d]) || Math.max(a, b, c, d) / Math.min(a, b, c, d) > 6) continue;
      const th = findTh(t => niceIn(a, b, c, d, t), 54, 126); if(th != null) return { a, b, c, d, th };
    }
    return { a:3, b:8, c:4, d:6, th:80 };
  }
  function numHalf(sq){
    for(let i = 0; i < 3000; i++){
      const a = rnd(2, 9), b = rnd(3, 20), N = a * b; if(a === b || isSq(N) !== sq || N > 160) continue;
      const x = Math.sqrt(N), th = findTh(t => niceIn(a, b, x, x, t), 54, 126); if(th != null) return { a, b, th };
    }
    return { a:4, b:9, th:84 };
  }
  const ARCH = []; for(let h = 2; h <= 16; h++) for(let c = 3; c <= 20; c++){ const b = c * c / h, r = (h + b) / 2; if(isInt(b) && isInt(2 * r) && h / r > .34 && h / r < .82 && b <= 32) ARCH.push([h, 2 * c]); }
  function numSec(cen){
    for(let i = 0; i < 6000; i++){
      const a = rnd(2, 9), m = rnd(2, 12), b = a + m, N = a * b, c = pick(divs(N, 2, 14)), d = N / c, k = d - c;
      if(d > 24 || k < 2 || a === c || !diff([a, m, c, k]) || m === c && k === a) continue;
      if(cen){ const w = (a + b) / (c + d); if(w > .97 || w < .78) continue; const th = acosD(w); if(Math.min(m, k) / (k / 2) > .6 && Math.min(a, c) / (k / 2) > .34 && (c + d) / k < 2.6) return { a, b, c, d, th }; continue; }
      const th = findTh(t => niceOut(a, b, c, d, t), 24, 62); if(th != null) return { a, b, c, d, th };
    }
    return cen ? { a:5, b:12, c:4, d:15, th:acosD(17 / 19) } : { a:4, b:12, c:3, d:16, th:34 };
  }
  function numTan(sq, cen){
    for(let i = 0; i < 6000; i++){
      const a = rnd(2, 9), m = rnd(3, 18), b = a + m, N = a * b; if(isSq(N) !== sq || a === m) continue;
      if(cen){ const w = m / (a + b); if(a / (m / 2) < .34 || (a + b) / m > 2.6 || w < .4) continue; return { a, b, th:Math.asin(w) / D2R }; }
      const th = findTh(t => niceTan(Math.sqrt(N), a, b, t), 26, 64); if(th != null) return { a, b, th };
    }
    return cen ? { a:4, b:16, th:Math.asin(.6) / D2R } : sq ? { a:4, b:9, th:44 } : { a:5, b:12, th:44 };
  }
  function numTanX(){
    for(let i = 0; i < 9000; i++){
      const n = numTan(true), m = n.b - n.a; if(m < 7) continue;
      const e = rnd(2, m - 2), f = m - e, g = pick(divs(e * f, 2, 14)), h = e * f / g; if(!diff([e, f, g, h]) || g === n.a) continue;
      const wT = rawTan(Math.sqrt(n.a * n.b), n.a, n.b, n.th), O = ctrOf(wT), r = dist(O, ray(n.a, 0)), X = ray(n.a + e, 0), D = dist(O, X), w = (h - g) / (2 * D); if(D < .05 * r || Math.abs(w) > 1 || Math.min(e, f, g, h) / r < .45) continue;
      for(const s of shuffle([1, -1])){ const tw = hdg(sub2(O, X)) + s * acosD(w), z = Math.abs(angN(tw)); /* C and D keep clear of T, so the three names never crowd */
        const v = dirV(tw); if(z > 58 && z < 122 && Math.min(dist(wT.T, add2(X, mul2(v, -g))), dist(wT.T, add2(X, mul2(v, h)))) > .36 * r) return Object.assign(n, { e, g, h, tw }); }
    }
    return Object.assign({ a:4, b:16, th:Math.asin(.6) / D2R }, { e:4, g:4, h:8, tw:90 });
  }
  function numTwo(sq){
    for(let i = 0; i < 3000; i++){
      const a = rnd(3, 9), m = rnd(4, 14), b = a + m, N = a * b; if(isSq(N) !== sq) continue;
      const k = m / 2, h1 = k * (.35 + Math.random() * .8), h2 = k * (.1 + Math.random() * .5), r1 = Math.hypot(k, h1), r2 = Math.hypot(k, h2);
      if(r1 / r2 < 1.18 || a / r1 < .4 || (a + k) / r1 > 2.4) continue;
      return { a, b, h1:Math.round(h1 * 100) / 100, h2:Math.round(h2 * 100) / 100 };
    }
    return { a:4, b:9, h1:2.4, h2:.8 };
  }
  function numAlg(){
    const k2 = pick(["chL", "chL", "chQ", "secQ", "tanQ"]);
    for(let i = 0; i < 9000; i++){
      const x = rnd(2, 9), k = rnd(1, 9);
      if(k2 === "chL"){ const a = rnd(3, 12), c = rnd(2, 11); if(a <= c || a * x !== c * (x + k) || !diff([x, a, c, x + k])) continue; const th = findTh(t => niceIn(x, a, c, x + k, t), 54, 126); if(th != null) return { k2, x, k, a, c, th }; continue; }
      const b = x + k, N = x * b; if(b > 20) continue;
      if(k2 === "tanQ"){ if(!isSq(N) || k === x) continue; const th = findTh(t => niceTan(Math.sqrt(N), x, b, t), 26, 64); if(th != null) return { k2, x, k, th }; continue; }
      const c = pick(divs(N, 2, 14)), d = N / c; if(c === x || c === b || d > 20 || d <= c && k2 === "secQ") continue;
      const th = k2 === "chQ" ? findTh(t => niceIn(x, b, c, d, t), 54, 126) : findTh(t => niceOut(x, b, c, d, t), 24, 62);
      if(th != null && (k2 === "chQ" || d - c > 1 && d - c !== x)) return { k2, x, k, c, d, th };
    }
    return { k2:"chQ", x:4, k:5, c:3, d:12, th:80 };
  }
  function makeUse(tab, code, set){
    const [fam, find] = code.split(":"), io = ["ch", "half"].includes(fam), Q = o => Object.assign({ tab, kind:"use", fam, rot:pick(io ? TURN : SIDE), flip:Math.random() < .5 }, find ? { find } : {}, o), sq = wantSq(set);
    if(fam === "ch") return Q(numCh());
    if(fam === "half") return Q(numHalf(sq));
    if(fam === "arch"){ const [h, w] = pick(ARCH); return Q({ h, w, rot:0, flip:false, arch:Math.random() < .5 }); }
    if(fam === "sec") return Q(numSec(find === "r"));
    if(fam === "tan") return Q(numTan(find === "PT" ? sq : true, find === "r"));
    if(fam === "tanX") return Q(numTanX());
    if(fam === "two") return Q(Object.assign(numTwo(sq), { rot:pick([0, 180]) }));
    if(fam === "alg"){ const n = numAlg(); return Q(Object.assign(n, { rot:pick(n.k2.startsWith("ch") ? TURN : SIDE) })); }
    return null;
  }

  /* ---------------- tab 4: which equation? Five questions ----------------
     The names on the figure change, so that nobody learns "A times B" */
  const NAMES = [["A", "B", "C", "D", "P", "T"], ["K", "L", "M", "N", "X", "T"], ["E", "F", "G", "H", "Q", "T"], ["R", "S", "U", "V", "W", "T"]];
  const off = (p, q) => Math.abs(p - q) / Math.max(Math.abs(p), Math.abs(q)) > .05;
  function makeAsk(t, conf, set){
    if(t === "len" && conf === "ch") conf = pick(["sec", "tan"]);
    const why = t === "can" ? pick(["yes", "yes", "off", "cen"]) : null; if(why === "off" || why === "cen") conf = "ch";
    for(let i = 0; i < 400; i++){
      const n = conf === "ch" ? numCh() : conf === "sec" ? numSec() : numTan(t !== "num" || wantSq(set)), nm = pick(NAMES), [A, B, C, D, P, T] = nm;
      const q = { rot:pick(conf === "ch" ? TURN : SIDE), flip:Math.random() < .5 };
      if(why === "cen"){ const p = Math.max(3, n.d - n.c) / 2 + .5, r = p + n.c; Object.assign(n, { c:r - p, d:r + p }); const w = pick([.25, .4, .55]) * 2 * p, s = Math.sqrt(r * r - p * p + w * w / 4); n.a = s - w / 2; n.b = s + w / 2; n.th = acosD(w / (2 * p)); if(n.th < 50 || Math.min(n.a, n.c) / r < .34 || p / r < .34) continue; }
      const { pts, r } = putFig(conf === "ch" ? rawIn(n.a, n.b, n.c, n.d, n.th) : conf === "sec" ? rawOut(n.a, n.b, n.c, n.d, n.th) : rawTan(Math.sqrt(n.a * n.b), n.a, n.b, n.th), q, conf !== "ch");
      if(conf !== "ch" && Math.min(n.a, conf === "sec" ? n.c : n.a) / r < .48) continue;
      const { a, b, c, d } = n, m = b - a, k = d - c, tt = Math.sqrt(a * b), x = { t, conf, why, pts, r, nm:{ A, B, C, D, P, T }, n:{ a, b, c, d, t:tt }, lens:{} };
      let L;
      if(t === "eq"){
        const pa = P + A, pb = P + B, pc = P + C, pd = P + D, pt = P + T;
        if(conf === "ch"){ if(!off(a * c, b * d) || !off(a + b, c + d) || !off(a * (a + b), c * (c + d))) continue; L = [["ok", `${pa} × ${pb} = ${pc} × ${pd}`], ["w1", `${pa} × ${pc} = ${pb} × ${pd}`], ["w2", `${pa} + ${pb} = ${pc} + ${pd}`], ["w3", `${pa} × ${A}${B} = ${pc} × ${C}${D}`]]; }
        else if(conf === "sec"){ if(!off(a * m, c * k) || !off(a * d, b * c) || !off(m * b, k * d)) continue; L = [["ok", `${pa} × ${pb} = ${pc} × ${pd}`], ["in", `${pa} × ${A}${B} = ${pc} × ${C}${D}`], ["w1", `${pa} × ${pd} = ${pb} × ${pc}`], ["w2", `${A}${B} × ${pb} = ${C}${D} × ${pd}`]]; }
        else { if(!off(a * m, a * b) || !off(2 * tt, a * b) || !off(tt * tt, m * b)) continue; L = [["ok", `${pt}² = ${pa} × ${pb}`], ["in", `${pt}² = ${pa} × ${A}${B}`], ["w1", `2 × ${pt} = ${pa} × ${pb}`], ["w2", `${pt}² = ${A}${B} × ${pb}`]]; }
        x.ok = "ok";
      } else if(t === "num"){
        if(conf === "ch"){ if(!off(c * b / a, d) || !off(a + b - c, d) || !off(a * c / b, d)) continue; x.lens = { PA:vs(a), PB:vs(b), PC:vs(c), PD:"x" }; L = [["ok", `${c} × x = ${a} × ${b}`], ["w1", `${a} × x = ${b} × ${c}`], ["w2", `${c} + x = ${a} + ${b}`], ["w3", `${b} × x = ${a} × ${c}`]]; }
        else if(conf === "sec"){ if(!off(a * m / c, k) || !off(a * b / c, k) || !off(a + m - c, k)) continue; x.lens = { PA:vs(a), AB:vs(m), PC:vs(c), CD:"x" }; L = [["ok", `${c}(${c} + x) = ${a} × ${b}`], ["in", `${c} × x = ${a} × ${m}`], ["w1", `${c} × x = ${a} × ${b}`], ["w2", `${c} + x = ${a} + ${m}`]]; }
        else if(isSq(a * b) && Math.random() < .5){ if(!off(tt * tt / a, m) || !off(2 * tt / a - a, m)) continue; x.lens = { PA:vs(a), AB:"x", PT:vs(tt) }; L = [["ok", `${a}(${a} + x) = ${tt}²`], ["in", `${a} × x = ${tt}²`], ["w1", `${a}(${a} + x) = 2 × ${tt}`], ["w2", `${a} + x = ${tt}²`]]; }
        else { x.lens = { PA:vs(a), AB:vs(m), PT:"x" }; if(!off(a * a + m * m, a * b)) continue; L = [["ok", `x² = ${a} × ${b}`], ["in", `x² = ${a} × ${m}`], ["w1", `2 × x = ${a} × ${b}`], ["w2", `x² = ${a}² + ${m}²`]]; }
        x.ok = "ok";
      } else if(t === "len"){
        x.lens = { PA:vs(a), AB:vs(m) }; L = [[String(m), `${m} cm`], [String(b), `${b} cm`], [String(a * m), `${a * m} cm`]]; if(!diff(L.map(z => z[0]))) continue; x.ok = String(b);
      } else {
        if(why === "off"){ pts.D = lerp2(pts.P, pts.D, .58); if(dist(pts.D, O0) / r > .82 || dist(pts.P, pts.D) / r < .3) continue; }
        if(why === "cen"){ pts.D = O0; x.nm.D = "O"; }
        L = [["yes", "yes"], ["no", "no"]]; x.ok = why === "yes" ? "yes" : "no";
      }
      x.o = t === "can" ? L : shuffle(L); return x;
    }
    return makeAsk("eq", "sec", set);
  }

  function makeQ(tab, set){
    const k = set["t" + tab + "k"];
    if(tab === 5){ const g = k === "mix" ? pick(["three", "three", "three", "one", "alg"]) : k; return makeUse(5, pick(FAMS5[g] || FAMS5.three), set); }
    if(tab === 4){
      const T = k === "num" ? ["num", "len", "num", "num", "num"] : k === "let" ? ["eq", "eq", "can", "eq", "eq"] : (L => { L.splice(rnd(1, 3), 0, "can"); return L; })(shuffle(["eq", "num", "num", "len"]));
      const C = shuffle(["ch", "sec", "tan", "sec", "tan"]);
      return { tab, kind:"ask", items:T.map((t, i) => makeAsk(t, C[i], set)) };
    }
    if(k === "prove" || (k === "mix" && Math.random() < .16)) return proveQ(tab);
    return makeUse(tab, pick(KINDS[k] || FAMS[tab]), set);
  }
  /* the tours. N = the product, r = the radius and d = OP in cm; row = the pairs of whole numbers the line shows, in order;
     two = the pairs for the two lines in the proof */
  const TOUR = {
    1:[{ N:60, r:9.5, d:5.5, row:[[6, 10], [5, 12], [4, 15]], two:[[5, 12], [10, 6]] }, { N:24, r:7, d:5, row:[[4, 6], [3, 8], [2, 12]], two:[[3, 8], [6, 4]] }, { N:48, r:9.5, d:6.5, row:[[6, 8], [4, 12], [3, 16]], two:[[4, 12], [8, 6]] }],
    2:[{ N:60, r:8.5, d:11.5, row:[[6, 10], [4, 15], [3, 20]], two:[[4, 15], [6, 10]] }, { N:48, r:6.5, d:9.5, row:[[6, 8], [4, 12], [3, 16]], two:[[4, 12], [6, 8]] }, { N:72, r:10.5, d:13.5, row:[[6, 12], [4, 18], [3, 24]], two:[[4, 18], [6, 12]] }],
    3:[{ N:36, r:4.5, d:7.5, row:[[3, 12], [4, 9], [6, 6]], two:[[4, 9]] }, { N:144, r:9, d:15, row:[[6, 24], [8, 18], [12, 12]], two:[[8, 18]] }]
  };
  const proveQ = tab => Object.assign({ tab, kind:"prove" }, pick(TOUR[tab]));
  const DEFQ = {
    1:() => Object.assign({ tab:1, kind:"prove" }, TOUR[1][0]),
    2:() => Object.assign({ tab:2, kind:"prove" }, TOUR[2][0]),
    3:() => Object.assign({ tab:3, kind:"prove" }, TOUR[3][0]),
    4:() => makeQ(4, Object.assign({}, S.set, { t4k:"mix" })),
    5:() => ({ tab:5, kind:"use", fam:"tanX", a:4, b:16, th:Math.asin(.6) / D2R, e:4, g:4, h:8, tw:90, rot:0, flip:false })
  };
  const qSig = q => !q ? "" : JSON.stringify([q.tab, q.kind, q.fam, q.k2, q.find, q.a, q.b, q.c, q.d, q.e, q.g, q.h, q.w, q.x, q.k, q.N, q.r, q.th, q.arch, q.items && q.items.map(i => i.t + i.ok + i.conf + i.n.a + i.n.b)]);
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
      R.chain.forEach(c => { if(c.r && !c.opts){ c.ok = c.r; c.opts = shuffle([c.r].concat(wrongRs(c)).slice(0, 4)).map(r => [r, RS[r].t]); } else if(c.opts && !c.sh){ c.opts = shuffle(c.opts); c.sh = true; } });
    }
    return R;
  }

  /* =====================================================================
     STATE AND SETTINGS
     ===================================================================== */
  const TABS = [1, 2, 3, 4, 5];
  const S = { set:{ tab:1, t1k:"mix", t2k:"mix", t3k:"mix", t4k:"mix", t5k:"mix", num:"whole", pred:true, why:true, conv:false },
    q:null, R:null, step:0, pr:1, tw:null, votes:{}, live:null, go:null, drag:null, calc:false };
  const save = () => {};
  function setTab(t){ S.set.tab = t; }
  const HIDE = (k, s) => HOOK.hide(k, s);

  /* =====================================================================
     THE STEPS
     A step may carry: ask = { q, opts:[[value, words]], ok } (chips on the board; the class chooses), pre = a table to look at above
     the chips, say = a statement beside the picture, side = a card beside the picture (given the step and how far it has played),
     from = the step whose choice the tip should mention, ps = where P and the two lines are.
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
    else if(q.kind === "ask") stepsAsk(add, q);
    else [null, stepsCh, stepsSec, stepsTan][q.tab](add, q, set);
    /* a step without its own pose keeps the pose of the step before */
    let ps = null; st.slice(1).forEach(s => { ps = s.ps = Object.assign({}, ps || {}, s.ps || {}); }); st[0].ps = (st[1] || {}).ps;
    ST = st; IDX = {}; ST.forEach((s, i) => { IDX[s.id] = i; });
    WL = []; ST.forEach((s, i) => (s.w || []).forEach(x => { const l = Object.assign({ s:i }, typeof x === "string" ? { h:x } : x); if(l.h) l.h = HIDE("w:" + s.id, l.h); WL.push(l); }));
  }
  const rsnTop = r => ({ t:RS[r].full });
  const TESTS = [["AAA", "AAA"], ["SSS", "SSS"], ["SAS", "SAS"], ["RHS", "RHS"]];
  const LIVE_TIP = "Drag P. Drag B or D to turn a line. What stays the same when a line turns? What happens when P crosses the circle?";
  const PQ = (a, b, N) => `<span class="nw">${NUM(vs(a))} × ${NUM(vs(b))}${N != null ? ` = ${NUM(vs(N))}` : ""}</span>`;
  /* the way the three rows are named in a sentence: 6 × 10, 5 × 12 and 4 × 15 */
  const rows3 = q => q.row.map(([a, b]) => `${a} × ${b}`).join(", ").replace(/, ([^,]*)$/, " and $1");

  /* ---------------- tab 1: two chords that cross ---------------- */
  function stepsCh(add, q, set){
    const t = q.row.map(([a, b]) => -turnFor(a, b, q.d, true)), [[a1, b1], [a2, b2], [a3, b3]] = q.row, [[a, b], [c, d]] = q.two, N = q.N, cm = v => `${v} cm`;
    const two = { t1:-turnFor(a, b, q.d, true), t2:-turnFor(c, d, q.d, true) }, T = n => ({ side:cardTour, tour:n });
    add("look", "One chord through P", `P is a point inside the circle. The chord AB goes through P, so P cuts it into two parts: PA = ${cm(a1)} and PB = ${cm(b1)}.`, Object.assign({ dur:700, ps:{ d:q.d / q.r, ph:180, t1:t[0], t2:two.t2, n:1 }, w:[SENT("The chord AB goes through P.")] }, T({ n:1 })));
    if(set.pred) add("pred", "Predict", "Turn the chord about P so that PA gets shorter. What happens to PB? Choose.", { tour:{ n:1 }, ask:{ q:"PB gets", opts:[["sh", "shorter too"], ["same", "no change"], ["lo", "longer"]], ok:"lo" } });
    add("t1", "Turn the chord", `PA is shorter, ${cm(a2)}, and PB is longer, ${cm(b2)}.`, Object.assign({ dur:2400, from:"pred", ps:{ t1:t[1] } }, T({ n:2 })));
    add("t2", "Turn it again", `Now AB goes through the centre, so it is a diameter. PA = ${cm(a3)} and PB = ${cm(b3)}.`, Object.assign({ dur:2400, ps:{ t1:t[2] } }, T({ n:3 })));
    if(set.pred) add("same", "What stays the same?", "Look at the three rows of the table. One of these has the same answer every time. Which one? Choose.", { tour:{ n:3 }, ask:{ q:"The same every time", pre:{ n:3 }, opts:[["sum", "PA + PB"], ["dif", "PB − PA"], ["pro", "PA × PB"], ["no", "none of them"]], ok:"pro" } });
    add("prod", "The product", `${rows3(q)} are all ${N}. Draw a rectangle PA by PB. As the chord turns, the rectangle changes shape, but its area stays ${N} cm².`, Object.assign({ dur:6400, hold:.2, from:"same", ps:{ t1:t[0] }, w:[`${PR("PA", "PB")} = ${NUM(N)}${WHY("for all three chords")}`] }, T({ n:3, pro:1, rect:1, sweep:1 })));
    add("two", "Two chords", `Draw another chord through P, and call it CD. It has the same product. So it looks as if PA × PB = PC × PD, but a few examples are not a proof. Let’s prove it.`, { dur:1500, ps:Object.assign({ n:2 }, two), side:cardTwo, w:[`${PR("PA", "PB")} = ${PQ(a, b, N)}`, `${PR("PC", "PD")} = ${PQ(c, d, N)}`] });
    if(set.why) add("r1", "What should we draw in?", "Equal products come from equal ratios, and equal ratios come from similar triangles. What can we draw in to make two triangles we can use? Choose.", { ask:{ q:"Draw in", opts:[["rad", "the radii OA and OC"], ["cho", "the chords AD and CB"], ["dia", "the diameter through P"], ["tan", "the tangents at A and B"]], ok:"cho" } });
    add("join", "Two triangles", "Join AD and CB. PA and PD are sides of one triangle, △PAD. PC and PB are sides of the other, △PCB.", { dur:1300, from:"r1", w:[SENT("Join AD and CB.")] });
    if(set.why) add("r2", "Which reason?", "Follow the arms of ∠PDA, and then the arms of ∠PBC. Why are these two angles equal? Choose a reason.", { ask:{ q:`${ANG("PDA")} = ${ANG("PBC")} because`, opts:[["altS", RS.altS.t], ["same", RS.same.t], ["semi", RS.semi.t], ["cyc", RS.cyc.t]], ok:"same" } });
    add("ang", "Two pairs of equal angles", "∠PDA and ∠PBC both stand on the arc AC, so they are equal. The angles at P are equal too, because they are vertically opposite.", { dur:3600, from:"r2", say:{ t:"Two pairs of angles are equal, so the third pair is equal too." }, w:[`${ANG("PDA")} = ${ANG("PBC")}${WHY(reasonText("same", { arc:"AC" }))}`, `${ANG("APD")} = ${ANG("CPB")}${WHY(reasonText("vop"))}`] });
    if(set.why) add("r3", "Which test?", "Which test shows that △PAD and △PCB are similar? Choose.", { ask:{ q:"△PAD ~ △PCB by", opts:TESTS, ok:"AAA" } });
    add("sim", "Similar triangles", "△PAD ~ △PCB (AAA). Fold △PCB over so that it lands on the same two lines. C′B′ is parallel to AD: one triangle is an enlargement of the other.", { dur:3200, from:"r3", side:cardSim, w:[`${TRI("PAD")} ~ ${TRI("PCB")}${WHY("AAA")}`] });
    stepsRatio(add, q, set, "r4", ["PA", "PC", "PD", "PB"], [a, c, d, b], "chP", "P can be anywhere inside the circle, and the chords can be any two chords through P.");
    if(set.conv){
      add("c1", "The other way round", "Now start with four points. AB and CD cross at P, and PA × PB = PC × PD. Are the four points on one circle? Choose.", { dur:900, ask:{ q:"A, B, C and D are on one circle", opts:[["yes", "always"], ["some", "sometimes"], ["no", "never"]], ok:"yes" } });
      add("c2", "Always on a circle", "Draw the circle through A, B and C. It crosses the line CP again at some point X, and there PC × PX = PA × PB. But PA × PB = PC × PD, so PX = PD. X is D, so the circle goes through D.", { dur:3200, from:"c1", say:{ t:"If AB and CD cross at P, and PA × PB = PC × PD, then A, B, C and D are on one circle." }, w:[ANSS("If PA × PB = PC × PD, the four points are concyclic (on one circle).")] });
    }
    add("live", "Your turn: move P", LIVE_TIP, { dur:900, side:cardLive });
  }
  /* matching sides, then the products: the same end for all three proofs. n = [PA, PC, PD, PB]: PA is to PC as PD is to PB */
  function stepsRatio(add, q, set, id, n, v, rs, more){
    const [a, c, d, b] = n, sq = c === d, res = sq ? `${SQ(PT(c))} = ${PR(a, b)}` : `${PR(a, b)} = ${PR(c, d)}`;
    if(set.why) add(id, "Matching sides", `Read the sides in the same order in both triangles. ${a} matches ${c}. So which ratio is equal to ${a} ÷ ${c}? Choose.`, { side:null, ask:{ q:`${FR(PT(a), PT(c))} =`, opts:shuffle([["ok", `${d} ÷ ${b}`], ["inv", `${b} ÷ ${d}`], ["w", `${a} ÷ ${b}`]]), ok:"ok" } });
    add("res", "Equal products", `Matching sides are in the same ratio: ${a} is to ${c} as ${d} is to ${b}. Multiply both sides by ${c} and by ${b}, and the ratios become products. ${more}`, { dur:1400, from:id, say:rsnTop(rs),
      w:[`${FR(PT(a), PT(c))} = ${FR(PT(d), PT(b))}${WHY(reasonText("mss"))}`, ANSL(`${TH}${res}`), SENT(`Here ${v[0]} × ${v[3]} = ${sq ? v[1] + "²" : v[1] + " × " + v[2]} = ${vs(r4(v[0] * v[3]))}.`)] });
  }

  /* ---------------- tab 2: two secants ---------------- */
  function stepsSec(add, q, set){
    const t = q.row.map(([a, b]) => turnFor(a, b, q.d, false)), R3 = q.row, m = R3.map(([a, b]) => b - a), [[a, b], [c, d]] = q.two, N = q.N, cm = v => `${v} cm`, T = n => ({ side:cardTour, tour:n });
    const two = { t1:-turnFor(a, b, q.d, false), t2:turnFor(c, d, q.d, false) }, [[a1, b1], [a2, b2], [a3, b3]] = R3, IN = { d:.58, t1:-50.5, t2:68.7 };
    add("look", "One secant from P", `Now P is outside the circle. A secant from P cuts the circle at A, and then at B. The part outside the circle is PA = ${cm(a1)}. The part inside is AB = ${cm(m[0])}.`, Object.assign({ dur:700, ps:{ d:q.d / q.r, ph:180, t1:t[0], t2:two.t2, n:1 }, w:[SENT("PAB is a secant from P.")] }, T({ n:1, noB:1 })));
    if(set.pred) add("p0", "How long is PB?", "PB starts at P and goes to the far point, B. How long is it? Choose.", { tour:{ n:1, noB:1 }, ask:{ q:"PB is", opts:shuffle([["w", cm(b1)], ["m", cm(m[0])], ["x", cm(a1 * m[0])]]), ok:"w" } });
    add("pb", "The whole length", `PB goes all the way from P to B: ${a1} + ${m[0]} = ${b1} cm. PA and PB both start at P.`, Object.assign({ dur:1300, from:"p0", w:[`${PT("PB")} = ${PT("PA")} + ${PT("AB")} = ${NUM(a1)} + ${NUM(m[0])} = ${CM(b1)}`] }, T({ n:1 })));
    add("t1", "Turn the secant", `Turn the secant about P. Now PA = ${cm(a2)} and AB = ${cm(m[1])}, so PB = ${cm(b2)}.`, Object.assign({ dur:2400, ps:{ t1:t[1] } }, T({ n:2 })));
    add("t2", "Turn it again", `This secant goes through the centre, so AB is a diameter. PA = ${cm(a3)} and AB = ${cm(m[2])}, so PB = ${cm(b3)}.`, Object.assign({ dur:2400, ps:{ t1:t[2] } }, T({ n:3 })));
    if(set.pred) add("claim", "Which product stays the same?", "For chords, PA × PB stayed the same. What about a secant? Work out both products for each row of the table. Then choose.", { tour:{ n:3 }, ask:{ q:"The same every time", pre:{ n:3 }, opts:[["in", "PA × AB: outside part × inside part"], ["wh", "PA × PB: outside part × whole length"], ["no", "neither of them"]], ok:"wh" } });
    add("x1", "Test PA × AB", `${R3.map(([p], i) => `${p} × ${m[i]} = ${p * m[i]}`).join(", ").replace(/, ([^,]*)$/, " and $1")}. The outside part times the inside part changes as the secant turns, so this can’t be the rule.`, Object.assign({ dur:1600, w:[`${PR("PA", "AB")} = ${R3.map(([p], i) => NUM(p * m[i])).join(", ")}${WHY("it changes")}`] }, T({ n:3, pro:"in" })));
    add("x2", "Test PA × PB", `${rows3(q)} are all ${N}. The outside part times the whole length stays the same. Both lengths start at P, just as they do for chords.`, Object.assign({ dur:6400, hold:.2, from:"claim", ps:{ t1:t[0] }, w:[`${PR("PA", "PB")} = ${NUM(N)}${WHY("for all three secants")}`] }, T({ n:3, pro:1, rect:1, sweep:1 })));
    add("in", "Put P back inside", "Why does it work? Start with two chords, with P inside the circle, as in tab 1. △PAD and △PCB are similar. The angles at D and B stand on the same arc AC, and the angles at P are vertically opposite.", { dur:2600, ps:Object.assign({ n:2 }, IN), say:{ t:"△PAD ~ △PCB, so PA × PB = PC × PD." } });
    add("out", "Now slide P out", "Slide P out through the circle. The angles at D and B still stand on the same arc AC, so they are still equal. Only the angle at P is different.", { dur:5200, ps:Object.assign({ d:q.d / q.r }, two), w:[`${ANG("PDA")} = ${ANG("PBC")}${WHY(reasonText("same", { arc:"AC" }))}`] });
    if(set.why) add("r1", "The angle at P", "The angles at P are not vertically opposite any more. Why is the angle at P the same in △PAD and △PCB? Choose a reason.", { ask:{ q:`${ANG("APD")} = ${ANG("CPB")} because`, opts:[["same", RS.same.t], ["cang", RS.cang.t], ["altS", RS.altS.t], ["vop", RS.vop.t]], ok:"cang" } });
    add("sim", "Similar triangles", "The triangles share the angle at P. Two pairs of angles are equal, so △PAD ~ △PCB (AAA). Fold △PCB over and it lands on the same two lines, with C′B′ parallel to AD.", { dur:3200, from:"r1", side:cardSim, w:[`${ANG("P")} is common`, `${TRI("PAD")} ~ ${TRI("PCB")}${WHY("AAA")}`] });
    stepsRatio(add, q, set, "r2", ["PA", "PC", "PD", "PB"], [a, c, d, b], "secP", "Each product is the outside part times the whole length.");
    add("live", "Your turn: move P", LIVE_TIP, { dur:900, side:cardLive });
  }

  /* ---------------- tab 3: a tangent and a secant ---------------- */
  function stepsTan(add, q, set){
    const t = q.row.map(([a, b]) => turnFor(a, b, q.d, false)), [[c1, d1], [c2, d2], [tt]] = q.row, [[a, b]] = q.two, N = q.N, cm = v => `${vs(v)} cm`, T = n => ({ side:cardTour, tour:n });
    add("look", "A secant from P", `The secant PCD goes through the centre. PC = ${cm(c1)} and PD = ${cm(d1)}, so PC × PD = ${N}.`, Object.assign({ dur:700, ps:{ d:q.d / q.r, ph:180, t1:-turnFor(a, b, q.d, false), t2:t[0], n:1 }, w:[SENT("PCD is a secant from P.")] }, T({ n:1, pro:1, rect:1 })));
    add("t1", "Turn it", `Turn the secant about P. C and D get closer together: PC = ${cm(c2)} and PD = ${cm(d2)}. The product is still ${N}.`, Object.assign({ dur:2600, ps:{ t2:t[1] } }, T({ n:2, pro:1, rect:1 })));
    if(set.pred) add("pred", "Keep turning", "Keep turning until C and D meet, at one point T. The line only touches the circle there, so it is a tangent. How long will PT be? Choose.", { tour:{ n:2, pro:1 }, ask:{ q:"PT will be", pre:{ n:2, pro:1 }, opts:shuffle([["t", cm(tt)], ["m", cm((c2 + d2) / 2)], ["h", cm(N / 2)]]), ok:"t" } });
    add("tan", "C and D meet at T", `PC and PD are now the same length, PT. The product is still ${N}, so PT × PT = ${N} and PT = ${cm(tt)}. The rectangle is now a square.`, Object.assign({ dur:5600, hold:.2, from:"pred", ps:{ t2:t[2] }, w:[`${SQ(PT("PT"))} = ${NUM(N)}, so ${PT("PT")} = ${CM(tt)}`] }, T({ n:3, pro:1, rect:1 })));
    add("two", "A tangent and a secant", `Draw a secant from P, and call it PAB. It has the same product. So it looks as if PT² = PA × PB: here ${tt}² = ${a} × ${b}. Now we need a proof.`, { dur:1500, ps:{ n:2 }, side:cardTwo, w:[`${PR("PA", "PB")} = ${PQ(a, b, N)}`] });
    if(set.why) add("r1", "What should we draw in?", "We need two similar triangles, with PT in both of them. What can we draw in? Choose.", { ask:{ q:"Draw in", opts:[["dia", "the diameter through A"], ["rad", "the radii OA and OB"], ["cho", "the chords TA and TB"], ["tan", "the tangents at A and B"]], ok:"cho" } });
    add("join", "Two triangles", "Join TA and TB. PT is a side of both triangles, △PAT and △PTB.", { dur:1300, from:"r1", w:[SENT("Join TA and TB.")] });
    if(set.why) add("r2", "Which reason?", "∠PTA is between the tangent and the chord TA. Why is it equal to ∠PBT? Choose a reason.", { ask:{ q:`${ANG("PTA")} = ${ANG("PBT")} because`, opts:[["same", RS.same.t], ["tanR", RS.tanR.t], ["altS", RS.altS.t], ["tanEq", RS.tanEq.t]], ok:"altS" } });
    add("ang", "Two pairs of equal angles", "∠PBT stands on the arc AT, in the alternate segment, so it is equal to ∠PTA. The angle at P is in both triangles.", { dur:3000, from:"r2", say:{ t:"Two pairs of angles are equal, so the third pair is equal too." }, w:[`${ANG("PTA")} = ${ANG("PBT")}${WHY(reasonText("altS"))}`, `${ANG("P")} is common`] });
    add("sim", "Similar triangles", "△PAT ~ △PTB (AAA). Fold △PTB over and it lands on the same two lines, with T′B′ parallel to AT.", { dur:3200, side:cardSim, w:[`${TRI("PAT")} ~ ${TRI("PTB")}${WHY("AAA")}`] });
    stepsRatio(add, q, set, "r3", ["PA", "PT", "PT", "PB"], [a, tt, tt, b], "tanP", "PT is in both ratios, so it is multiplied by itself.");
    add("pyt", `Where does ${N} come from?`, `The tangent is perpendicular to the radius OT, so use Pythagoras’ theorem in △OTP: PT² = ${vs(q.d)}² − ${vs(q.r)}² = ${N}. The product depends only on the radius and on how far P is from the centre.`, { dur:1500, side:cardPyt, w:[`${SQ(PT("PT"))} = ${SQ(PT("OP"))} − ${SQ(PT("OT"))}${WHY("Pythagoras’ theorem, tangent ⊥ radius")}`, `= ${SQ(NUM(vs(q.d)))} − ${SQ(NUM(vs(q.r)))} = ${NUM(N)}`] });
    add("live", "Your turn: move P", LIVE_TIP, { dur:900, side:cardLive });
  }

  /* ---------------- five questions: which equation? ---------------- */
  function stepsAsk(add, q){
    const n = q.items.length;
    q.items.forEach((x, i) => {
      const { A, B, C, D, P, T } = x.nm, PA = P + A, PB = P + B, PC = P + C, PD = P + D, pt = P + T, { a, b, c, d } = x.n, m = b - a, k = d - c, t = r4(x.n.t);
      const ch = x.conf === "ch", sec = x.conf === "sec", eq = ch || sec ? `${PR(PA, PB)} = ${PR(PC, PD)}` : `${SQ(PT(pt))} = ${PR(PA, PB)}`, rs = ch ? "chP" : sec ? "secP" : "tanP";
      let ask, t0, tip, w;
      if(x.t === "eq"){
        ask = { q:"Which equation is true?", math:true, opts:x.o, ok:x.ok }; t0 = `Start at ${P}`;
        tip = ch ? `The chords cross at ${P}. Every length starts at ${P}: multiply the two parts of one chord, then the two parts of the other.` : sec ? `The secants meet at ${P}. Every length starts at ${P}: outside part times whole length, for each secant.` : `The tangent and the secant meet at ${P}. Every length starts at ${P}. The tangent touches the circle once, so its length is used twice.`; w = eq + WHY(reasonText(rs));
      } else if(x.t === "num"){
        ask = { q:"Which equation gives x?", math:true, opts:x.o, ok:x.ok };
        if(ch){ t0 = "Two parts of each chord"; tip = `Every length starts at ${P}. The two parts of ${A}${B} are ${a} and ${b}. The two parts of ${C}${D} are ${c} and x. So ${c} × x = ${a} × ${b}.`; w = `${NUM(c)} × ${LV("x")} = ${NN(a, b)}, so ${LV("x")} = ${NUM(d)}`; }
        else if(sec){ t0 = "Whole lengths"; tip = `Every length starts at ${P}. ${PB} is ${a} + ${m} = ${b}, and ${PD} is ${c} + x. So ${c}(${c} + x) = ${a} × ${b}.`; w = `${NUM(c)}(${NUM(c)} + ${LV("x")}) = ${NN(a, b)}, so ${LV("x")} = ${NUM(k)}`; }
        else if(x.lens.AB === "x"){ t0 = "The whole length"; tip = `Every length starts at ${P}. ${PB} is ${a} + x, and the tangent is used twice. So ${a}(${a} + x) = ${vs(t)}².`; w = `${NUM(a)}(${NUM(a)} + ${LV("x")}) = ${SQ(NUM(vs(t)))}, so ${LV("x")} = ${NUM(m)}`; }
        else { t0 = "The tangent squared"; tip = `Every length starts at ${P}. ${PB} is ${a} + ${m} = ${b}, and the tangent is used twice. So x² = ${a} × ${b}.`; w = `${SQ(LV("x"))} = ${NN(a, b)}, so ${LV("x")} = ${rootH(a * b).replace(/<span class="un">cm<\/span>/, "")}`; }
      } else if(x.t === "len"){
        ask = { q:`${PA} is ${a} cm. Multiply it by`, opts:x.o, ok:x.ok }; t0 = "The whole length"; tip = `Every length starts at ${P}, so ${PA} goes with ${PB}. ${PB} = ${a} + ${m} = ${b} cm. ${A}${B} starts at ${A}, so it isn’t used.`; w = `${PR(PA, PB)} = ${PQ(a, b, a * b)}`;
      } else {
        const f = ch ? `${PA} × ${PB} = ${PC} × ${PD}` : sec ? `${PA} × ${PB} = ${PC} × ${PD}` : `${pt}² = ${PA} × ${PB}`, y = x.why === "yes";
        ask = { q:`Is it true that ${f}?`, opts:[["yes", "yes"], ["no", "no"]], ok:x.ok }; t0 = y ? "Yes" : "No";
        tip = y ? (ch ? `All four points are on the circle, and every length starts at ${P}.` : sec ? `Both lines from ${P} cut the circle twice, and every length starts at ${P}.` : `${pt} is a tangent, and every length starts at ${P}.`) : x.why === "cen" ? `Look at the red point. ${PD} stops at the centre, but the chord goes on to the other side of the circle. The equation needs the whole of the other part.` : `Look at the red point. ${D} is not on the circle. The equation needs the point where the line meets the circle.`;
        w = y ? eq + WHY(reasonText(rs)) : SENT(x.why === "cen" ? `No: ${D} is the centre, not a point on the circle.` : `No: ${D} is not on the circle.`);
      }
      add("n" + i, `Question ${i + 1} of ${n}`, x.t === "can" ? "Look closely at where each line meets the circle. Choose." : `Find the point where the two lines meet. Every length in the ${x.t === "len" ? "product" : "equation"} starts there. Choose.`, { dur:700, ask });
      add("a" + i, t0, tip, { dur:1500, from:"n" + i, w:[w] });
    });
    add("live", "Your turn: move P", LIVE_TIP, { dur:900, side:cardLive });
  }

  /* ---------------- find the length, one step at a time ---------------- */
  function stepsUse(add, R, set){
    const ks = R.chain.filter(c => c.opts && !c.noAsk), m = ks.length; let n = 0;
    add("given", "What we know", R.alg ? "Some of the lengths are written with x. Where do the lines meet?" : "Where do the lines meet? Every length in a product starts there.", { dur:900, w:[SENT(R.words)] });
    R.chain.forEach((c, i) => {
      const asks = c.opts && !c.noAsk && set.why, last = i === R.chain.length - 1 && !R.alg;
      if(c.opts && !c.noAsk) n++;
      if(asks) add("r" + i, c.askT || (m > 1 ? `Which reason? (${n} of ${m})` : "Which reason?"), c.pre || `Next, find ${c.name}. Which fact gives it? Choose a reason.`,
        { dur:700, ask:{ q:c.qq || `Which fact gives ${NAMEH(c.name)}?`, opts:c.opts, ok:c.ok } });
      add("s" + i, c.title, c.tip, { dur:1300, from:asks ? "r" + i : null, say:c.sayF ? { t:c.sayF } : c.r ? rsnTop(c.r) : c.sayT ? { t:c.sayT } : null, w:c.lines.map((h, j) => typeof h === "string" && (last || c.ansL) && j === c.lines.length - 1 ? ANSL(h) : h) });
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
     Colours by role: from P to the near point blue, from P to the far point purple, a tangent gold, the arc an angle stands on and P
     itself orange, matching angles teal; the unknown pink, the answer green.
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
      const f = R.fig, P = f.pts, w = (f.circs || [{ c:"O", r:f.r }]).flatMap(c => boxC(c.r, P[c.c])).concat(Object.keys(P).map(n => P[n]));
      f.segs.forEach(([a, b, o]) => { const d = norm(sub2(P[b], P[a])); if(o.e0) w.push(sub2(P[a], mul2(d, o.e0 * f.r))); if(o.e1) w.push(add2(P[b], mul2(d, o.e1 * f.r))); });
      return w;
    }
    if(id === "live") return [[-2.05, -1.16], [1.08, 1.16]];
    if(q.kind === "ask"){ const x = q.items[k === 0 ? 0 : +id.slice(1)], w = boxC(1.02); return x && k ? w.concat([mul2(x.pts.P, 1 / x.r)]) : w; }
    const w = q.tab === 1 ? boxC(1.02) : [[-q.d / q.r - .03, -1.02], [1.06, 1.02]];
    /* where △PCB lands when it is folded over */
    if(id === "sim" || q.tab === 1 && id === "r4" || q.tab === 2 && id === "r2" || q.tab === 3 && id === "r3"){ const p = ST[k].ps, A = lineAt(p, p.t1), B = lineAt(p, p.t2), h = (A.h + B.h) / 2; [foldAt(A.P, h, B.A), foldAt(A.P, h, A.B)].forEach(z => w.push(z)); }
    return w;
  }
  /* room for the measuring lines outside a figure */
  function roomFor(k){
    const q = S.q, st = ST[k] || {}, id = st.id;
    if(q.kind === "use"){ const ds = Object.keys(S.R.fig.len).map(n => S.R.fig.len[n].dim).filter(Boolean); return ds.some(d => d > 2) ? { l:4.2, r:4.2, t:4, b:4.2 } : ds.includes("all") ? { b:4.4 } : {}; }
    if(q.kind === "ask" && id !== "live"){ const x = k ? q.items[+id.slice(1)] : null; return x && x.conf !== "ch" ? { l:4, r:4, t:3.8, b:3.8 } : {}; }
    if(q.tab === 1 || id === "live" || G.card) return {};
    return st.tour ? { l:3.8, t:4.6 } : id === "two" || id === "res" ? { l:3.8, t:4.6, b:4.6 } : id === "pyt" ? { l:3.6, t:3 } : {};
  }
  function camAt(k){
    const res = resFor(k), F = fitTo(worldOf(k), boxFor(Object.assign(roomFor(k), res)));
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
    /* hold = the picture waits until the card beside it is there */
    const A = f(k - 1), out = {}, e = ST[k].hold ? ease(seg(G.e, ST[k].hold, 1)) : G.e;
    Object.keys(B).forEach(p => { out[p] = A[p] == null ? B[p] : mixV(A[p], B[p], e); });
    return out;
  }
  const isLive = k => isS(k, "live");
  const GOLD = COL.tan, GOLDF = "rgba(161,98,7,.15)";
  /* the picture that moves by hand. d = OP and ph = the direction of P from O (the circle's radius is 1); t1 and t2 = the two lines, turned
     from the direction of O; r = the radius in cm */
  const RADL = 8.5;
  function needLive(){
    if(S.live && S.live.tab === S.q.tab) return S.live;
    const q = S.q, r = q.r || RADL, p = q.kind === "prove" ? ST[IDX.two != null ? IDX.two : IDX.out].ps : { d:11.5 / RADL, t1:-turnFor(4, 15, 11.5, false), t2:turnFor(6, 10, 11.5, false) };
    S.live = { tab:q.tab, r, d:p.d, ph:180, t1:p.t1, t2:p.t2, src:false };
    return S.live;
  }
  const angAt = (V, A, B) => { const p = sub2(A, V), q = sub2(B, V); return acosD(clamp(dot2(p, q) / (Math.hypot(p[0], p[1]) * Math.hypot(q[0], q[1]) || 1), -1, 1)); };
  const scrD = d => [d[0], -d[1]];

  /* a line through a and b that goes on e0 past a and e1 past b (model lengths): an arrowhead on each end that goes on */
  function segL(key, F, a, b, e0, e1, c, o){
    const d = norm(sub2(b, a)), p = F.P(sub2(a, mul2(d, e0))), q = F.P(add2(b, mul2(d, e1)));
    return Object.assign({ t:"lin", k:key, x1:p[0], y1:p[1], x2:q[0], y2:q[1], h0:e0 > .01, h1:e1 > .01, c, sw:3.2, o:1, z:1 }, o || {});
  }
  /* an arc of a circle, lit up. r = [start, end] in degrees; C and rad = whose circle */
  const litS = (key, F, r, c, o) => arcC(key, F, 1, r[0], r[1], c || COL.arc, Object.assign({ sw:7 }, o || {}));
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

  /* ---------------- lines through P (tabs 1 to 3, and every picture that moves) ---------------- */
  function poseL(k){ const p = isLive(k) ? needLive() : ST[k].ps; return { d:p.d, ph:p.ph, t1:p.t1, t2:p.t2 }; }
  /* the line through P, turned t from the direction of the centre. Outside, it can turn only as far as the tangent */
  const limT = d => d > 1 ? Math.asin(1 / d) / D2R : 180;
  function lineAt(p, t){
    const P = onC(p.ph, p.d), lim = limT(p.d), h = p.ph + 180 + clamp(t, -lim, lim), c = cutL(P, h, 1);
    return Object.assign(c, { P, h, u:dirV(h), t });
  }
  /* the reflection that folds one line onto the other */
  const foldAt = (P, h, X) => { const v = sub2(X, P), l = Math.hypot(v[0], v[1]); return l < 1e-9 ? X.slice() : add2(P, mul2(dirV(2 * h - hdg(v)), l)); };
  const cmB = v => `${G.e < 1 ? fx(v, 1) : vs(Math.round(v * 100) / 100)} cm`;
  const NEAR = COL.rad, FAR = COL.ch, PCBF = "rgba(100,116,139,.20)", PADF = "rgba(13,148,136,.20)";
  /* one line through P, with its two lengths in their colours: P to the near point blue, P to the far point purple */
  function lineC(sp, F, id, L, o){
    const P = F.P(L.P), A = F.P(L.A), B = F.P(L.B), ins = L.a < 0, op = o.o == null ? 1 : o.o, ext = ins ? 0 : .2 * clamp(L.a / .3, 0, 1), w = o.thin ? 3.2 : 5;
    if(L.touch && !ins){ sp.push(segL(id + "B", F, L.P, L.B, 0, .34, GOLD, { sw:w, o:op })); return; }
    if(!ins && !o.noB) sp.push(lnS(id + "H", P, B, FAR, { sw:o.thin ? 9 : 13, o:.24 * op, z:0 }));
    if(ins) sp.push(segL(id + "B", F, L.P, L.B, 0, 0, FAR, { sw:w, o:op })); else sp.push(segL(id + "B", F, L.A, L.B, 0, ext, o.noB ? COL.line : FAR, { sw:w * .8, o:op }));
    sp.push(lnS(id + "A", P, A, NEAR, { sw:w, o:op }));
  }
  /* its measurements: beside a chord; for a secant, on two lines that both start at P. s = which side of the line they go on */
  function lensC(sp, F, id, L, r, s, o){
    const u = G.u, P = F.P(L.P), A = F.P(L.A), B = F.P(L.B), n = scrD(mul2(dirV(L.h + 90), s));
    if(L.a < 0){ const c = [L.P[0] + L.u[1] * s, L.P[1] - L.u[0] * s]; [["lA", A, -L.a, NEAR], ["lB", B, L.b, FAR]].forEach(([n, X, v, col]) => sp.push(Object.assign(sLab(id + n, P, X, F.P(c), cmB(v * r), { c:col, pri:4 }), { cnt:true }))); return; }
    const N = f => mul2(n, u * f);
    if(L.touch){ sp.push(dimSp(id + "dT", P, B, N(1.7), cmB(L.b * r), GOLD, {})); return; }
    sp.push(dimSp(id + "dA", P, A, N(1.7), cmB(L.a * r), NEAR, {}));
    if(o && o.ab) sp.push(dimSp(id + "dM", A, B, N(1.7), cmB((L.b - L.a) * r), COL.line, {}));
    if(!(o && o.noB)) sp.push(dimSp(id + "dB", P, B, N(4.1), cmB(L.b * r), FAR, {}));
  }
  function scL(k){
    const sp = [], F = cam(k), u = G.u, q = S.q, tab = q.tab, is = id => isS(k, id), at = id => atS(k, id), live = isLive(k), p = poseNow(poseL, k), e = G.e, st = ST[k], L = S.live, r = live ? L.r : q.r;
    const L1 = lineAt(p, p.t1), L2 = lineAt(p, p.t2), P = L1.P, Ps = F.P(P), d = p.d, ins = d < 1 - 1e-9, onR = Math.abs(d - 1) < 1e-6;
    const n1 = live || st.ps.n === 2 || tab < 3, n2 = live || st.ps.n === 2 || tab === 3, tan3 = tab === 3 && L2.touch && !live;
    const id0 = tab === 2 ? "in" : "join", fst = at(id0) && !at("res") && !live, rat = is("r4") || is("r3") && tab === 3 || is("r2") && tab === 2, conv = is("c1") || is("c2");
    const angs = fst && (tab === 1 ? at("r2") || at("ang") : tab === 2 ? true : at("r2") || at("ang")), angP = fst && (tab === 2 || at("ang")), fold = is("sim") ? seg(e, .12, .92) : rat ? 1 : 0;
    /* names: a tangent meets the circle at T (a second one at S) */
    const nm = { A:L1.touch && live ? "S" : "A", C:L2.touch ? "T" : "C" }, [A, B, C, D] = [L1.A, L1.B, L2.A, L2.B], Q = X => F.P(X), Os = F.P(O0);
    if(!conv) sp.push(cirS("c", F, O0, 1, COL.line, { sw:3 })); else if(is("c2")){ const a0 = hdg(A); sp.push(arcC("cc", F, 1, a0, a0 + 360 * clamp(e * 1.06, 0, 1), COL.ans, { sw:3.4, fi:[0, .04] })); }
    /* the triangles: △PAD and △PCB (with a tangent, △PAT and △PTB) */
    if(fst){
      const f = fold, m = (L1.h + L2.h) / 2, C2 = foldAt(P, m, C), B2 = foldAt(P, m, B), deg = dist(P, A) < .02;
      if(!deg){
        sp.push(pgS("tB", [P, C, B].map(Q), { fill:PCBF, o:f > 0 ? .55 : 1 })); sp.push(pgS("tA", [P, A, D].map(Q), { fill:PADF }));
        sp.push(lnS("sAD", Q(A), Q(D), COL.dstD, { sw:3.4 })); if(dist(C, B) > .02) sp.push(lnS("sCB", Q(C), Q(B), COL.line, { sw:3.4, o:f > 0 ? .4 : 1 }));
      }
      if(f > 0){
        const Cm = lerp2(C, C2, f), Bm = lerp2(B, B2, f);
        sp.push(pgS("tF", [P, Cm, Bm].map(Q), { fill:"rgba(100,116,139,.16)", c:COL.line, sw:3.2, fi:[0, .06], z:1 }));
        if(is("sim") && e < 1){ const z = dirV(m); sp.push(lnS("fl", Q(add2(P, mul2(z, ins ? -.72 : -.1))), Q(add2(P, mul2(z, ins ? .95 : 1.9))), COL.soft, { sw:2, dash:"7 6", z:0, fi:[0, .06] })); }
        if(f >= 1){
          [["C′", C2, L2.touch ? "T′" : "C′"], ["B′", B2, "B′"]].forEach(([key, X, h]) => letR(sp, key, F, X, h, [sub2(P, X), sub2(X, P), sub2(key === "C′" ? B2 : C2, X)], sub2(X, P), { c:COL.line, lean:1.2 }));
          chevS(sp, "cv1", lerp2(Q(A), Q(D), .56), sub2(Q(D), Q(A)), COL.dstD); chevS(sp, "cv2", lerp2(Q(C2), Q(B2), .56), sub2(Q(B2), Q(C2)), COL.line);
        }
      }
    }
    /* the arc AC that the angles at D and B stand on */
    const sh = angN(hdg(C) - hdg(A)), arcAC = sh >= 0 ? [hdg(A), hdg(A) + sh] : [hdg(A) + sh, hdg(A)], wide = Math.abs(sh) > 1.5;
    if(fst && is("ang")){
      const run = (key, V, X, Y, t0, t1) => runS(sp, F, key, V, X, Y, arcNot(hdg(X), hdg(Y), hdg(V)), e, null, t0, t1);
      if(tab === 1) run("rnD", D, A, C, 0, .55); run("rnB", B, tab === 3 ? D : C, A, tab === 1 ? .4 : 0, tab === 1 ? .98 : .8);
    } else if(angs && !is("r2") && wide || is("r2") && tab === 2 && wide) sp.push(litS("rnBlit", F, arcAC));
    /* the lines */
    const thin = fst && !rat && !is("sim"), noB = st.tour && st.tour.noB;
    if(conv){ [L1, L2].forEach((l, i) => { sp.push(lnS("cv" + i, Q(l.A), Q(l.B), COL.line, { sw:3.2 })); }); }
    if(live && L.src) srcS(sp, F, p);
    if(n1) lineC(sp, F, "l1", L1, { thin, noB, o:conv ? 0 : 1 }); if(n2) lineC(sp, F, "l2", L2, { thin, o:conv ? 0 : 1 });
    /* the angles */
    if(angs){
      const x = (key, V, X, Y) => { if(angAt(V, X, Y) > 4 && dist(X, Y) > .03) arcSp(sp, key, Q(V), Q(X), Q(Y), { r:u * 1.9, c:COL.dstD, fill:COL.dstF, lab:"x", lc:COL.dstD, sw:3.2, fs:u * 1.1, cnt:true }); };
      if(tab === 3) x("xD", D, P, A); else x("xD", D, P, A);
      x("xB", B, P, C);
      if(fold >= 1) x("xB2", foldAt(P, (L1.h + L2.h) / 2, B), P, foldAt(P, (L1.h + L2.h) / 2, C));
    }
    if(angP && dist(P, A) > .1 && dist(P, C) > .1){
      const unk = is("r1") && tab === 2, c = unk ? COL.unk : "#9a3412", y = (key, X, Y, lab) => arcSp(sp, key, Ps, Q(X), Q(Y), { r:u * 1.45, c, fill:unk ? COL.unkF : "rgba(234,88,12,.13)", lab, lc:c, sw:3, fs:u * 1.1 });
      if(ins){ y("yA", A, D, "y"); if(!(fold > 0)) y("yC", C, B, "y"); } else y("yA", B, D, unk ? "?" : "y");
    }
    /* Pythagoras: OT, OP and the right angle */
    if(is("pyt")){ sp.push(lnS("oT", Os, Q(D), COL.rad, { sw:3.6 }), lnS("oP", Os, Ps, COL.ink, { sw:3, dash:"8 6" }), raSp("rT", Q(D), Os, Ps, { c:COL.line, sw:2.6 })); sp.push(sLab("oTl", Os, Q(D), Ps, `${vs(q.r)} cm`, { c:COL.rad, pri:4 }), sLab("oPl", Os, Ps, Q(D), `${vs(q.d)} cm`, { c:COL.ink, pri:4 })); }
    /* the lengths */
    if(st.tour) tab === 3 ? lensC(sp, F, "l2", L2, r, 1) : lensC(sp, F, "l1", L1, r, tab === 1 ? (p.t1 < 0 ? -1 : 1) : 1, { ab:tab === 2, noB });
    if(is("two") || is("res")){ if(ins){ lensC(sp, F, "l1", L1, r, -1); lensC(sp, F, "l2", L2, r, 1); } else { lensC(sp, F, "l1", L1, r, -1); lensC(sp, F, "l2", L2, r, 1); } }
    if(is("pyt")) lensC(sp, F, "l2", L2, r, 1);
    /* the points and their letters */
    const jn = { A:fst ? [sub2(D, A)] : [], D:fst ? [sub2(A, D)] : [], B:fst ? [sub2(C, B)] : [], C:fst ? [sub2(B, C)] : [] }, away = L0 => [L0.u, mul2(L0.u, -1)];
    const pt = (n, X, l, h, c) => letR(sp, n, F, X, h, (n === "B" || n === "D") && ins ? [mul2(l.u, -1)].concat(jn[n]) : (n === "A" || n === "C") && ins ? [l.u].concat(jn[n]) : away(l).concat(jn[n]), X, Object.assign({ lean:2, c }, live ? { far:1.5 } : {}));
    const hid = onR || Math.abs(d - 1) < .03, nr = dist(P, A) < .14 || dist(P, C) < .14;
    if(n1){ if(L1.touch && !ins) pt("B", B, L1, nm.A === "S" ? "S" : "T", GOLD); else { if(!hid) pt("A", A, L1, nr ? null : "A"); pt("B", B, L1, "B"); } }
    if(n2){ if(L2.touch && !ins) pt("D", D, L2, "T", GOLD); else { const close = dist(C, D) < .2; if(!hid) pt("C", C, L2, close || nr ? null : "C"); pt("D", D, L2, close ? null : "D"); } }
    const near = ins ? [[L1, 1], [L1, -1], [L2, 1], [L2, -1]] : [[L1, 1], [L2, 1]], pd = near.filter(([l]) => l === L1 ? n1 : n2).map(([l, s]) => mul2(l.u, s));
    if(fst && ins) pd.push(add2(mul2(L1.u, -1), L2.u), sub2(L1.u, L2.u)); /* not inside the triangles */
    letR(sp, "P", F, P, "P", pd, d < .05 ? [-1, -1] : P, Object.assign({ lean:ins ? 1.2 : 2, c:COL.arc }, live ? { far:1.5 } : {}));
    if(is("pyt") || live && L.src) letR(sp, "O", F, O0, "O", [sub2(P, O0), sub2(D, O0)], mul2(P, -1), {}); else if(!conv && !fst && d > .1) sp.push(dotS("dO", Os, COL.soft, u * .2));
    if(tan3 && is("tan")) sp.push(Object.assign(dotS("Tg", Q(D), GOLD, u * .4), { z:2 }));
    if(live){ sp.push(hdlS("hP", Ps, COL.arc), hdlS("hB", Q(B), FAR), hdlS("hD", Q(D), FAR)); G.lv = { F }; }
    return sp;
  }
  /* where the number comes from: a right-angled triangle with sides OP and the radius. Inside, half of the shortest chord; outside, the tangent */
  function srcS(sp, F, p){
    const P = onC(p.ph, p.d), ins = p.d < 1, T = ins ? add2(P, mul2(dirV(p.ph - 90), Math.sqrt(Math.max(0, 1 - p.d * p.d)))) : tanPts(P)[1], Os = F.P(O0), Ts = F.P(T), Ps = F.P(P);
    if(Math.abs(p.d - 1) < .02) return;
    sp.push(pgS("srF", [Os, Ps, Ts], { fill:GOLDF })); sp.push(lnS("sr1", Os, Ts, COL.line, { sw:2.6, dash:"8 6" }), lnS("sr2", Os, Ps, COL.line, { sw:2.6, dash:"8 6" }), lnS("sr3", Ps, Ts, GOLD, { sw:4 }));
    if(p.d > .05) sp.push(ins ? raSp("srR", Ps, Os, Ts, { c:COL.line, sw:2.4 }) : raSp("srR", Ts, Os, Ps, { c:COL.line, sw:2.4 }));
  }

  /* ---------------- one question: which equation? ---------------- */
  function scAsk(k){
    const q = S.q, F = cam(k), sp = [], u = G.u, id = ST[k].id, i = k === 0 ? 0 : +id.slice(1), x = q.items[i], ans = id[0] === "a", K = n => n + i;
    sp.push(cirS("c", F, O0, 1, COL.line, { sw:3 })); if(!x || k === 0) return sp;
    const X = {}; Object.keys(x.pts).forEach(n => { X[n] = mul2(x.pts[n], 1 / x.r); }); const Q = n => F.P(X[n]), nm = x.nm, ch = x.conf === "ch", tan = x.conf === "tan", no = x.why === "off" || x.why === "cen", P = Q("P"), { a, b, c } = x.n;
    const col = ans && !no, lines = tan ? [["A", "B"]] : [["A", "B"], ["C", "D"]];
    lines.forEach(([n, f]) => {
      const N0 = Q(n), F0 = Q(f);
      if(ch){ sp.push(lnS(K("l" + n), P, N0, col ? NEAR : COL.ink, { sw:col ? 5 : 3.2 }), lnS(K("l" + f), P, F0, col ? FAR : COL.ink, { sw:col ? 5 : 3.2 })); return; }
      if(col) sp.push(lnS(K("h" + f), P, F0, FAR, { sw:13, o:.24, z:0 }));
      sp.push(segL(K("l" + f), F, X[n], X[f], 0, .2, col ? FAR : COL.ink, { sw:col ? 4 : 3.2 })); sp.push(lnS(K("l" + n), P, N0, col ? NEAR : COL.ink, { sw:col ? 5 : 3.2 }));
    });
    if(tan) sp.push(segL(K("lT"), F, X.P, X.T, 0, .34, GOLD, { sw:col ? 5 : 3.4 }));
    /* the lengths on the figure, and in the answer the whole lengths from P */
    const lab = (key, n, f, away, h, c, o) => sp.push(sLab(K("n" + key), Q(n), Q(f), Q(away), h, Object.assign({ c, pri:4, fs:u * (h === "x" ? 1.2 : 1) }, o || {}))), W = v => v === "x" ? "x" : v + " cm", cx = v => v === "x" ? COL.unk : null, E = x.lens;
    const o2 = tan ? "T" : "D", far = n => ({ A:o2, B:o2, C:"B", D:"B", T:"B" }[n]);
    if(E.PA) lab("PA", "P", "A", far("A"), W(E.PA), col ? NEAR : COL.ink); if(E.PB) lab("PB", "P", "B", far("B"), W(E.PB), col ? FAR : COL.ink);
    if(E.AB) lab("AB", "A", "B", far("A"), W(E.AB), cx(E.AB) || COL.ink); if(E.PC) lab("PC", "P", "C", "B", W(E.PC), col ? NEAR : COL.ink);
    if(E.PD) lab("PD", "P", "D", "B", W(E.PD), cx(E.PD) || COL.ink); if(E.CD) lab("CD", "C", "D", "B", W(E.CD), cx(E.CD) || COL.ink); if(E.PT) lab("PT", "P", "T", "B", W(E.PT), cx(E.PT) || GOLD);
    if(col && !ch){
      const dm = (key, f, away, h, near) => { const n = outN(P, Q(f), Q(away)); if(near) sp.push(dimSp(K("d" + near), P, Q(near), mul2(n, u * 1.7), nm.P + nm[near], NEAR, {})); sp.push(dimSp(K("d" + f), P, Q(f), mul2(n, u * (near ? 3.8 : 3.4)), h, FAR, {})); };
      if(x.t === "eq" || x.t === "can"){ dm("B", "B", o2, nm.P + nm.B, "A"); if(!tan) dm("D", "D", "B", nm.P + nm.D, "C"); }
      else { dm("B", "B", o2, E.AB === "x" ? `${a} + x` : `${b} cm`); if(E.CD) dm("D", "D", "B", `${c} + x`); }
    } else if(col && (x.t === "eq" || x.t === "can")) [["A", "D"], ["B", "D"], ["C", "B"], ["D", "B"]].forEach(([n, w]) => lab("m" + n, "P", n, w, nm.P + nm[n], n === "A" || n === "C" ? NEAR : FAR));
    if(tan && col && (x.t === "eq" || x.t === "can")) lab("mT", "P", "T", "B", nm.P + nm.T, GOLD);
    /* letters */
    const all = tan ? ["A", "B", "T"] : ["A", "B", "C", "D"], dirsOf = n => { const w = sub2(X[n], X.P); return ch ? [mul2(w, -1)] : [w, mul2(w, -1)]; };
    all.forEach(n => letR(sp, K(n), F, X[n], nm[n], dirsOf(n), n === "D" && no ? sub2(X.D, X.P) : X[n], { lean:2, far:n === "D" && no ? 1.7 : null, c:n === "T" ? GOLD : n === "D" && no && ans ? COL.red : null }));
    letR(sp, K("P"), F, X.P, nm.P, all.map(n => sub2(X[n], X.P)), ch ? X.P : X.P, { lean:ch ? 1 : 2, c:COL.arc });
    if(no && ans) sp.push(cirS(K("no"), F, X.D, .11, COL.red, { sw:3, z:3 }));
    if(x.why !== "cen") sp.push(dotS("dO", F.P(O0), COL.soft, u * .2));
    return sp;
  }

  /* ---------------- a figure that asks for a length or an angle ---------------- */
  function scU(k){
    const R = S.R, u = G.u, sp = [], fig = R.fig, ch = R.chain, F = cam(k), r = fig.r, P = m => F.P(m), Os = F.P(O0);
    const found = ch.map((c, i) => atS(k, "s" + i)), on = x => x == null || atS(k, "s" + x);
    let cur = -1; ch.forEach((c, i) => { if(isS(k, "r" + i) || isS(k, "s" + i)) cur = i; });
    const ask = cur >= 0 && isS(k, "r" + cur), idx = {}; ch.forEach((c, i) => { idx[c.key] = i; });
    const uses = new Set(cur >= 0 ? ch[cur].uses || [] : []);
    const pts = fig.pts, Q = {}; Object.keys(pts).forEach(n => { Q[n] = P(pts[n]); });
    const CIR = fig.circs || [{ k:"c", c:"O", r }], CC2 = [fig.circs ? COL.rad : COL.line, COL.dst, COL.ch];
    (fig.fill || []).forEach(([n, a], i) => { if(on(a)) sp.push(pgS("fl" + i, n.map(x => Q[x]), { fill:COL.radF })); });
    if(fig.shade){ const w = arcNot(hdg(pts[fig.shade[0]]), hdg(pts[fig.shade[1]]), hdg(pts.B)); sp.push(sgmC("shd", F, r, w[0], w[1], "rgba(14,165,233,.16)")); }
    CIR.forEach(c => { if(on(c.at)) sp.push(cirS(c.k, F, pts[c.c], c.r, CC2[c.col || 0], { sw:3 })); });
    /* the arc this step uses: follow the arms of the angle at the circumference, and the arc lights up */
    if(cur >= 0 && !ask && ch[cur].arc) ch[cur].arc.forEach(([a, b, n], i) => {
      const w = arcNot(hdg(pts[a]), hdg(pts[b]), hdg(pts[n])), v = ch[cur].run || n;
      runS(sp, r === 1 ? F : mkF(F.s * r, F.ox, F.oy, F.rc), "rn" + i, mul2(pts[v], 1 / r), mul2(pts[a], 1 / r), mul2(pts[b], 1 / r), w, G.e, null, 0, .8);
    });
    /* intervals */
    fig.segs.forEach(([a, b, o]) => {
      if(!on(o.at)) return;
      const c = RCOL[o.c] || COL.ink;
      if(o.e0 || o.e1){ sp.push(segL("sg" + a + b, F, pts[a], pts[b], (o.e0 || 0) * r, (o.e1 || 0) * r, c)); return; }
      sp.push(lnS("sg" + a + b, Q[a], Q[b], c, { sw:o.c === "ch" || o.c === "tan" ? 3.3 : 3, dash:o.dash ? "8 6" : null }));
    });
    if(fig.tan){ const T = pts[fig.tan.p], v = mul2(tanV(fig.tan.a), fig.tan.k * r); sp.push(segL("sgT", F, sub2(T, v), add2(T, v), .1 * r, .1 * r, COL.tan)); }
    (fig.par || []).forEach(([a, b], i) => { chevS(sp, "pv" + i, lerp2(Q[a], Q[b], i ? .5 : .84), sub2(Q[b], Q[a]), COL.ink); });
    fig.ra.forEach(([v, a, b, a0], i) => { if(on(a0)) sp.push(raSp("ra" + i, Q[v], Q[a], Q[b], { c:cur === a0 && a0 != null ? COL.ans : COL.line, sw:cur === a0 && a0 != null ? 2.8 : 1.9 })); });
    fig.tick.forEach(([a, b, n, a0]) => { if(on(a0)) tickS(sp, "tk" + a + b, Q[a], Q[b], n, cur === a0 && a0 != null ? COL.ans : COL.line); });
    (fig.dots || []).forEach(n => sp.push(dotS("d" + n, Q[n], COL.ans)));
    /* letters */
    const dirs = {}; Object.keys(pts).forEach(n => { dirs[n] = []; });
    fig.segs.forEach(([a, b, o]) => { dirs[a].push(sub2(Q[b], Q[a])); dirs[b].push(sub2(Q[a], Q[b])); if(o.e0) dirs[a].push(sub2(Q[a], Q[b])); if(o.e1) dirs[b].push(sub2(Q[b], Q[a]));
      Object.keys(pts).forEach(n => { if(n !== a && n !== b && Math.abs(dist(Q[a], Q[n]) + dist(Q[n], Q[b]) - dist(Q[a], Q[b])) < .5) dirs[n].push(sub2(Q[a], Q[n]), sub2(Q[b], Q[n])); }); });
    if(fig.tan) dirs[fig.tan.p].push(scrD(tanV(fig.tan.a)), mul2(scrD(tanV(fig.tan.a)), -1));
    /* a letter keeps out of the angles marked at its point */
    const byI = (A, key) => A.by != null ? A.by : idx[key];
    Object.keys(fig.ang).forEach(key => { const A = fig.ang[key], ci = byI(A, key); if(A.show !== "find" || ci != null && (found[ci] || ci === cur)){ const d = add2(norm(sub2(Q[A.a], Q[A.v])), norm(sub2(Q[A.b], Q[A.v]))); if(Math.hypot(d[0], d[1]) > .01) dirs[A.v].push(d); } });
    Object.keys(pts).forEach(n => {
      const a0 = fig.labAt && fig.labAt[n]; if(!(fig.lab.includes(n) || a0 != null && on(a0))) return;
      /* it leans away from the middle of the circle it is on (or of both) */
      let out = [0, 0], onR = false; CIR.forEach(c => { const D = dist(pts[n], pts[c.c]); if(D > 1e-9){ if(Math.abs(D - c.r) < 1e-6 * Math.max(1, c.r)) onR = true; const v = norm(sub2(Q[n], Q[c.c])); out = add2(out, mul2(v, Math.abs(D - c.r) < 1e-6 * Math.max(1, c.r) ? 1 : .35)); } });
      const len = Math.hypot(out[0], out[1]), d = roomDir(dirs[n].map(norm), len < .05 ? null : mul2(mul2(out, 1 / len), onR ? 2.4 : 1.2));
      ptL(sp, n, F, pts[n], n, [d[0], -d[1]], {});
    });
    if(!fig.lab.includes("O") && !fig.noO && !(fig.labAt && fig.labAt.O != null)) sp.push(dotS("dO", Os, COL.soft, u * .2));
    /* angles */
    const seen = key => { const A = fig.ang[key], ci = byI(A, key); return A.show === "given" || A.show === "x" || ci != null && (found[ci] || ci === cur && ask); };
    /* the other angles the lines make at a corner, marked or not: a label in one of them could be read as its size */
    const gapsAt = A => {
      const V = Q[A.v], dir = [], put = w => { const L = Math.hypot(w[0], w[1]); if(L > 1){ const a = Math.atan2(w[1], w[0]); if(!dir.some(b => Math.abs(Math.sin((a - b) / 2)) < .01)) dir.push(a); } };
      fig.segs.forEach(([a, b, o]) => {
        if(o.at != null && !on(o.at)) return;
        const x = sub2(Q[a], V), y = sub2(Q[b], V), L = dist(Q[a], Q[b]);
        if(Math.abs(x[0] * y[1] - x[1] * y[0]) / L > 1) return;
        if(a === A.v || b === A.v || dot2(x, y) < 0){ put(x); put(y); if(a === A.v && o.e0) put(mul2(y, -1)); if(b === A.v && o.e1) put(mul2(x, -1)); }
      });
      dir.sort((a, b) => a - b); const own = secOf(A);
      return dir.map((a, i) => { const h = ((i + 1 < dir.length ? dir[i + 1] : dir[0] + 2 * Math.PI) - a) / 2; return [a + h, h]; }).filter(([m, h]) => h < 1.5 && Math.abs(Math.sin((m - own[0]) / 2)) > Math.sin(own[1] / 2) - .01);
    };
    const secOf = A => { const g = X => Math.atan2(Q[X][1] - Q[A.v][1], Q[X][0] - Q[A.v][0]), a1 = g(A.a); let d = g(A.b) - a1; while(d > Math.PI) d -= 2 * Math.PI; while(d < -Math.PI) d += 2 * Math.PI; return [a1 + d / 2, Math.abs(d / 2)]; };
    Object.keys(fig.ang).filter(seen).forEach(key => {
      const A = fig.ang[key], ci = byI(A, key), isF = ci != null && found[ci], isC = ci != null && ci === cur, V = Q[A.v], pa = Q[A.a], pb = Q[A.b];
      let short = null, c = COL.line, lab = A.txt && !(A.at2 != null && on(A.at2)) ? A.txt : vs(A.val) + "°", lc = COL.ink, fill = null;
      if(A.show === "x" && !isF){ c = lc = COL.unk; lab = A.name; fill = "rgba(219,39,119,.10)"; }
      else if(isC && ask){ c = lc = COL.unk; lab = "?"; fill = "rgba(219,39,119,.10)"; }
      else if(isF){ const fin = R.find.includes(key); c = lc = fin ? COL.ans : COL.dstD; fill = fin ? COL.ansF : COL.dstF; lab = A.show === "x" ? `${A.name} = ${vs(A.val)}°` : vs(A.val) + "°"; }
      const near = Math.min(dist(V, pa), dist(V, pb)), fsL = u * .96, half = Math.sin(Math.min(90, A.val / 2) * D2R);
      /* where "x = 51°" has no room, its value is enough: it is green, and the working says x */
      if(A.show === "x" && isF && (txW(lab, fsL, "mt") / 2 + fsL * .45) / half > near * .62) lab = vs(A.val) + "°"; else if(A.show === "x" && isF) short = vs(A.val) + "°";
      const onRim = Math.abs(dist(pts[A.v], O0) - r) < 1e-6 * Math.max(1, r), deep = !fig.noO && fig.lab.includes("O") && onRim && ![pa, pb].some(X => { const e = norm(sub2(X, V)), w = sub2(Os, V); return Math.abs(e[0] * w[1] - e[1] * w[0]) < 1 && dot2(e, w) > 0; }) ? dist(V, Os) * .55 : null;
      arcSp(sp, "g" + key, V, pa, pb, { deep, gaps:gapsAt(A), others:Object.keys(fig.ang).filter(o => o !== key && fig.ang[o].v === A.v && seen(o)).map(o => secOf(fig.ang[o])), r:Math.min(u * 1.6, near * .3) * (A.rr || 1), c, fill, short, lab:HIDE("v:" + key, lab), lc, sw:isC ? 3.2 : 2.4, fs:u * (lab.length === 1 ? 1.1 : .96), bo:uses.has(key) ? 1 : 0 });
    });
    /* lengths */
    Object.keys(fig.len).forEach(key => {
      const L = fig.len[key], ci = byI(L, key), isF = ci != null && found[ci], isC = ci != null && ci === cur && ask;
      if(!on(L.at) || L.hideAt != null && on(L.hideAt)) return;
      if(L.show === "find" && !(isF || isC)) return;
      const val = (isInt(L.val * 10) ? vs(L.val) : "≈ " + fx(L.val, 2)) + " " + L.u;
      let h = val, c = COL.ink;
      if(L.txt && L.show === "given"){ if(!(L.at2 != null && on(L.at2))) h = L.txt; }
      else if(L.txt){ h = found[ch.length - 1] ? val : isF ? L.txt : "?"; c = isF ? COL.dstD : COL.unk; }
      else if(L.show === "x" && !isF){ h = L.name; c = COL.unk; }
      else if(isC){ h = "?"; c = COL.unk; }
      else if(isF && L.show !== "given"){ const fin = R.find.includes(key); c = fin ? COL.ans : COL.dstD; if(L.show === "x") h = `${L.name} ${isInt(L.val * 10) ? "= " : ""}${val}`; }
      h = HIDE("v:" + key, h);
      const A0 = Q[L.a], B0 = Q[L.b], away = L.away === "up" ? add2(mid(A0, B0), [0, 50]) : L.away === "dn" ? add2(mid(A0, B0), [0, -50]) : Q[L.away], big = L.show === "x" && !isF;
      if(L.dim){
        const low = L.dim === "all", y = low ? Math.max(...CIR.map(c1 => Q[c1.c][1] + c1.r * F.s)) + u * 2 : 0, n = low ? [0, y - A0[1]] : (n0 => mul2(n0, (L.dim > 2 ? L.dim - .3 + 2 * Math.abs(n0[0]) : L.dim) * u))(outN(A0, B0, away));
        sp.push(dimSp("ln" + key, A0, B0, n, h, c, { fs:u * (big ? 1.15 : .96) }));
        if(low) [A0, B0].forEach((p0, j) => sp.push(lnS("lx" + key + j, p0, [p0[0], y], COL.soft, { sw:1.4, dash:"3 5", z:0 })));
        return;
      }
      sp.push(Object.assign(sLab("ln" + key, A0, B0, away, h, { fs:u * (big ? 1.15 : .96), pri:4, c, bo:uses.has(key) ? 1 : 0 }), h.includes(" = ") && L.show === "x" ? { hs:val } : {}));
    });
    return sp;
  }
  function sceneRaw(k){
    const q = S.q; if(!q) return [];
    G.lv = null;
    return q.kind === "use" ? scU(k) : q.kind === "ask" && !isLive(k) ? scAsk(k) : scL(k);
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
        return `<g ${op} stroke="${s.c}" stroke-width="1.8" fill="none">${h}</g>` + italP(oneText(fits ? mx : mx + Math.abs(uy) * (w / 2 + fs * .5), my + fs * .34, s.h, fs, "middle", "mt", s.c, o, true));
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
  function ovFor(k, e){
    const st = ST[k], out = []; if(e == null) e = 1;
    return out;
    if(st.ask){
      const v = S.votes[st.id], ok = st.ask.ok, cls = o => v == null ? "" : o === v ? (o === ok ? " ok" : " no") : o === ok ? " ok" : "";
      const chips = st.ask.opts.map(([o, t]) => chip("vote", o, st.ask.math ? t.replace(/\bx\b/g, "<i>x</i>") : t, cls(o) + (st.ask.math ? " mth" : ""))).join("");
      const pre = st.ask.pre ? `<div class="preT">${tblHTML(st.ask.pre, 1)}</div>` : "";
      out.push(sayIt("ask", st.ask.q, pre + (G.wide ? `<div class="askL${st.ask.opts.every(o => o[1].length < 7) ? " two" : ""}">${chips}</div>` : chips)));
    }
    else if(st.id === "given") out.push(sayIt("task", "", `<div class="taskW">${NB(S.R.words)}</div><div class="taskA">${S.R.ask}</div>`));
    else if(st.side) out.push({ key:"side", place:"side", live:true, html:cardWrap(st.side(k, e)) });
    else if(st.say) out.push(sayIt("say", "", `<div class="${st.say.big ? "sayB stmt" : "sayT"}">${st.say.big || st.say.t}</div>`));
    return out;
  }
  const OVS = {};
  function renderOverlay(){
    const k = S.step, box = $("bOv"), u = G.u, want = [], prog = k === 0 ? 0 : S.pr >= 1 ? 1 : ease(S.pr);
    const now = ovFor(k, prog), was = S.pr < 1 && k > 0 ? ovFor(k - 1) : [], same = (x, o) => x.key === o.key && (x.html === o.html || x.live && o.live && ST[k].side === ST[k - 1].side);
    now.forEach(o => { const w = was.find(x => same(x, o)); want.push([o, w ? 1 : ST[k].hold ? seg(prog, .06, .16) : seg(prog, .35, 1), o.key]); });
    /* the one before fades out under its own key, so its words don't change while it goes */
    was.forEach(o => { if(!now.some(x => same(x, o))) want.push([o, 1 - seg(prog, 0, ST[k].hold ? .06 : .35), o.key + "~"]); });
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

  /* ---------------- the cards beside the picture ---------------- */
  const sayV = (t, good) => `<div class="vSay${good ? " good" : ""}">${t}</div>`;
  const btns = b => `<div class="ovBtns">${b}</div>`;
  const cH = (t, c) => `<span style="color:${c}">${t}</span>`;
  const nH = v => `${isInt(v * 100) ? "" : "≈ "}${NUM(vs(Math.round(v * 100) / 100))}`;
  /* the pose of a step, part of the way through it */
  function poseE(k, e){ const keep = G.e; G.e = e; const p = poseNow(poseL, k); G.e = keep; return p; }
  /* the table of the turning line. T = { n rows, pro:1 | "in", noB }. e < 1: the last row is still moving (now = its lengths) */
  function tblHTML(T, e, now){
    const q = S.q, t = q.tab, sec = t === 2, nm = t === 3 ? ["PC", "PD"] : ["PA", "PB"], pro = T.pro, bad = pro === "in";
    const head = [cH(nm[0], NEAR)].concat(sec ? [cH("AB", COL.line)] : [], [cH(nm[1], FAR)], pro ? [bad ? "PA × AB" : `${nm[0]} × ${nm[1]}`] : []);
    const rows = q.row.map(([a, b], i) => {
      const on = i < T.n, mv = on && i === T.n - 1 && e < 1 && now, [x, y] = mv ? now : [a, b], f = v => mv ? fx(v, 1) : vs(v);
      const c = on ? [f(x)].concat(sec ? [f(y - x)] : [], [T.noB ? "" : f(y)], pro ? [`<b>${bad ? vs(a * (b - a)) : vs(q.N)}</b>`] : []) : head.map(() => "");
      return `<tr${mv ? ' class="mv"' : ""}>${c.map(v => `<td>${v}</td>`).join("")}</tr>`;
    });
    return `<table class="vTab tour${pro ? bad ? " bad" : " good" : ""}"><tr>${head.map(h => `<th>${h}</th>`).join("")}</tr>${rows.join("")}</table>`;
  }
  /* a rectangle with the two lengths as its sides. list = [[a, b, colour of its edge or null]] in cm; ghosts are thin outlines behind it */
  function rectSVG(o){
    const W = G.wide ? G.cw - 34 : Math.min(230, G.W * .5), l = !o.rest || isInt(o.cur[0]) ? 30 : 42, tp = 21, s = Math.min((W - l - 6) / o.max, (o.cap || 1e9) / o.high), H = tp + o.high * s + 4, X = v => (l + v * s).toFixed(1), Y = v => (tp + v * s).toFixed(1), [a, b] = o.cur, sq = Math.abs(a - b) < 1e-6 && o.sq;
    const R = (h, w, at) => `<rect x="${X(0)}" y="${Y(0)}" width="${(w * s).toFixed(1)}" height="${(h * s).toFixed(1)}" ${at}/>`, whole = o.rest && isInt(a) && isInt(b) && s > 6.5; let g = "";
    if(whole){ for(let i = 1; i < b; i++) g += `M${X(i)} ${Y(0)}V${Y(a)}`; for(let i = 1; i < a; i++) g += `M${X(0)} ${Y(i)}H${X(b)}`; }
    const c1 = sq ? GOLD : NEAR, c2 = sq ? GOLD : FAR, tx = (x, y, t, c, an, f) => `<text x="${x}" y="${y}" text-anchor="${an}" font-size="${f || 14}" font-weight="800" fill="${c}" style="font-family:var(--uiFont)">${t}</text>`, nv = v => o.rest ? vs(Math.round(v * 100) / 100) : fx(v, 1);
    const area = `${vs(Math.round(o.N * 100) / 100)} cm²`, fs = Math.min(16, Math.max(11, a * s * .62)), aw = area.length * fs * .56 + 12, mx = l + b * s / 2, my = tp + a * s / 2, inside = a * s > fs * 1.15;
    return `<svg class="rcS" viewBox="0 0 ${W.toFixed(0)} ${H.toFixed(0)}" width="${W.toFixed(0)}" height="${H.toFixed(0)}" aria-label="A rectangle ${nv(a)} by ${nv(b)}, area ${area}">` +
      (o.ghosts || []).map(([p, q]) => R(p, q, `fill="none" stroke="#cbd5e1" stroke-width="1.6"`)).join("") + R(a, b, `fill="${sq ? "rgba(161,98,7,.16)" : "rgba(124,58,237,.12)"}" stroke="none"`) +
      (o.two ? R(o.two[0], o.two[1], `fill="rgba(13,148,136,.10)" stroke="${COL.dst}" stroke-width="2.4" stroke-dasharray="6 4"`) : "") + (g ? `<path d="${g}" stroke="#c4b5fd" stroke-width="1" fill="none"/>` : "") +
      `<path d="M${X(b)} ${Y(0)}V${Y(a)}H${X(0)}" fill="none" stroke="${sq ? GOLD : "#a78bfa"}" stroke-width="2"/><path d="M${X(0)} ${Y(0)}H${X(b)}" stroke="${c2}" stroke-width="4.5" stroke-linecap="round"/><path d="M${X(0)} ${Y(0)}V${Y(a)}" stroke="${c1}" stroke-width="4.5" stroke-linecap="round"/>` +
      tx(l + b * s / 2, tp - 7, nv(b), c2, "middle") + tx(l - 7, tp + a * s / 2 + 5, nv(a), c1, "end") +
      (inside ? `<rect x="${(mx - aw / 2).toFixed(1)}" y="${(my - fs * .72).toFixed(1)}" width="${aw.toFixed(1)}" height="${(fs * 1.44).toFixed(1)}" rx="6" fill="#fff" opacity=".9"/>` + tx(mx.toFixed(1), (my + fs * .35).toFixed(1), area, COL.ans, "middle", fs) : "") + "</svg>";
  }
  /* tabs 1 to 3: the table fills in as the line turns, and the rectangle changes shape */
  function cardTour(k, e){
    const q = S.q, T = ST[k].tour, L = lineAt(poseE(k, e), q.tab === 3 ? poseE(k, e).t2 : poseE(k, e).t1), now = [Math.abs(L.a) * q.r, L.b * q.r].sort((x, y) => x - y), n0 = ST[k - 1] && ST[k - 1].tour ? ST[k - 1].tour.n : 0, mv = e < 1 && T.n > n0 && k > 1;
    const [ra, rb] = q.row[T.sweep ? 0 : T.n - 1], cur = e < 1 && (mv || T.sweep) ? now : [ra, rb], mx = Math.max(...q.row.map(x => x[1])), hi = Math.max(...q.row.map(x => x[0]));
    const rc = T.rect ? rectSVG({ cur, max:mx, high:hi, N:q.N, rest:e >= 1, sq:q.tab === 3, ghosts:e >= 1 || T.sweep ? q.row.slice(0, T.n) : q.row.slice(0, T.n - 1) }) : "";
    const say = T.pro === "in" ? sayV("PA × AB changes.") : T.pro ? sayV(q.tab === 3 ? "The shape changes. The area doesn’t." : "The product stays the same.", true) : "";
    return `<div class="tourC"><div class="tourT">${tblHTML(T, mv ? e : 1, now)}</div>${rc}</div>${say}`;
  }
  function cardTwo(){
    const q = S.q, [[a, b], c] = q.two, tan = !c, N = q.N, t = q.row[2][0];
    return `<div class="vHead">${tan ? "A tangent and a secant" : "Two chords through P"}</div><div class="eqL">${PR("PA", "PB")} = ${PQ(a, b, N)}</div><div class="eqL">${tan ? `${SQ(PT("PT"))} = ${SQ(NUM(t))} = ${NUM(N)}` : `${PR("PC", "PD")} = ${PQ(c[0], c[1], N)}`}</div>` +
      rectSVG({ cur:[a, b], two:tan ? [t, t] : c.slice().sort((x, y) => x - y), max:Math.max(b, ...(c || [t])), high:Math.max(a, tan ? t : Math.min(...c)), N, rest:true });
  }
  /* the two triangles named in matching order */
  function cardSim(){
    const q = S.q, t = q.tab === 3, k = (t ? q.row[2][0] : q.two[1][0]) / q.two[0][0], r1 = t ? "PAT" : "PAD", r2 = t ? "PTB" : "PCB", K = { PA:NEAR, PC:NEAR, PB:FAR, PD:FAR, PT:GOLD }, s = x => cH(x, K[x]), row = n => `<tr><td>△</td>${n.split("").map(x => `<td>${x}</td>`).join("")}<td class="sd">${s(n[0] + n[1])} ${s(n[0] + n[2])}</td></tr>`;
    return `<div class="vHead">In matching order</div><table class="simT">${row(r1)}${row(r2)}</table>` + sayV(`Here each side of △${r2} is ${vs(k)} times as long as the matching side of △${r1}.`);
  }
  function cardPyt(){
    const q = S.q; return `<div class="vHead">In △OTP</div><div class="eqL">${SQ(PT("PT"))} = ${SQ(PT("OP"))} − ${SQ(PT("OT"))}</div><div class="eqL">= ${SQ(NUM(vs(q.d)))} − ${SQ(NUM(vs(q.r)))}</div><div class="eqL">= ${NUM(vs(q.d * q.d))} − ${NUM(vs(q.r * q.r))} = ${NUM(q.N)}</div>` + sayV("The same product, from the radius and OP.", true);
  }
  /* the picture that moves: the product for both lines, and where the number comes from */
  function cardLive(){
    const L = needLive(), p = L, r = L.r, L1 = lineAt(p, p.t1), L2 = lineAt(p, p.t2), ins = p.d < 1 - 1e-9, on = Math.abs(p.d - 1) < 1e-6, out = !ins && !on, N0 = Math.abs(p.d * p.d - 1) * r * r, N = Math.abs(N0 - Math.round(N0)) < 1e-6 ? Math.round(N0) : N0, whole = v => Math.abs(v * 100 - Math.round(v * 100)) < 1e-5;
    const eq = (l, a, b, t, c) => { const x = Math.abs(l.a) * r, y = l.b * r, tg = l.touch && out, z = whole(x) && whole(y), n = v => NUM(vs(Math.round(v * 100) / 100)); return `<div class="eqL lv${whole(x) && whole(y) && vs(x).length + vs(y).length < 7 ? "" : " sm"}"><span class="eqN" style="color:${c}">${tg ? SQ(PT("P" + t)) : PR(a, b)}</span><span>${on ? NUM(0) : tg ? `${SQ(n(y))} ${z ? "=" : "≈"} ${nH(N)}` : `${n(x)} × ${n(y)} ${z ? "=" : "≈"} ${n(N)}`}</span></div>`; };
    const head = ins ? "P is inside: chords" : on ? "P is on the circle" : L1.touch || L2.touch ? "P is outside: a tangent" : "P is outside: secants", ab = l => [Math.abs(l.a) * r, l.b * r].sort((x, y) => x - y), mx = r * (1 + Math.max(1, p.d)), op = p.d * r;
    const v2 = v => NUM(vs(Math.round(v * v * 100) / 100)), from = `<span class="eqS">${ins ? `${SQ(LV("r"))} − ${SQ(PT("OP"))} = ${v2(r)} − ${v2(op)}` : `${SQ(PT("OP"))} − ${SQ(LV("r"))} = ${v2(op)} − ${v2(r)}`} = ${NUM(vs(Math.round(N * 100) / 100))}</span>`;
    return `<div class="vHead">${head}</div>` + eq(L1, "PA", "PB", "S", "#6d28d9") + eq(L2, "PC", "PD", "T", COL.dstD) + (G.wide && !on ? rectSVG({ cur:ab(L1), two:ab(L2), max:mx, high:Math.max(1, Math.sqrt(N)), cap:Math.min(G.u * 4.6, G.H * .17), N, rest:true, sq:false }) : "") +
      sayV(on ? "A and C are at P, so the product is 0." : L.src ? from : `Every line through this point has the product ${vs(Math.round(N * 100) / 100)}.`, !on) +
      `<div class="btR"><span>P is</span>${chip("pos", "in", "inside", ins ? " on" : "")}${chip("pos", "on", "on", on ? " on" : "")}${chip("pos", "out", "outside", out ? " on" : "")}</div>` +
      `<div class="btR"><span>Line</span>${chip("ln", "cen", "diameter", "", on)}${out ? chip("ln", "tan", "tangent") : chip("ln", "sho", "shortest", "", on)}</div>` +
      btns(chip("src", "1", `Where does ${on || !isInt(N) ? "it" : vs(N)} come from?`, L.src ? " on" : "", on));
  }
  return {
      reset(){ lastSvg = ""; HOLD.clear(); },
      get $(){ return $; },
      get ANG(){ return ANG; },
      get ANSL(){ return ANSL; },
      get ANSS(){ return ANSS; },
      get ARCH(){ return ARCH; },
      get CC(){ return CC; },
      get CEN(){ return CEN; },
      get CHS(){ return CHS; },
      get CM(){ return CM; },
      get CODE(){ return CODE; },
      get COL(){ return COL; },
      get CONF(){ return CONF; },
      get D2R(){ return D2R; },
      get DEFQ(){ return DEFQ; },
      get FAMS(){ return FAMS; },
      get FAMS5(){ return FAMS5; },
      get FAM_NAME(){ return FAM_NAME; },
      get FAR(){ return FAR; },
      get FONTS(){ return FONTS; },
      get FR(){ return FR; },
      get G(){ return G; },
      get GOLD(){ return GOLD; },
      get GOLDF(){ return GOLDF; },
      get HIDE(){ return HIDE; },
      get HOLD(){ return HOLD; },
      get IDX(){ return IDX; },
      get KINDS(){ return KINDS; },
      get LIVE_TIP(){ return LIVE_TIP; },
      get LV(){ return LV; },
      get L_(){ return L_; },
      get MC(){ return MC; },
      get MINUS(){ return MINUS; },
      get NAMEH(){ return NAMEH; },
      get NAMES(){ return NAMES; },
      get NB(){ return NB; },
      get NEAR(){ return NEAR; },
      get NN(){ return NN; },
      get NUM(){ return NUM; },
      get O0(){ return O0; },
      get OVS(){ return OVS; },
      get PADF(){ return PADF; },
      get PCBF(){ return PCBF; },
      get PQ(){ return PQ; },
      get PR(){ return PR; },
      get PT(){ return PT; },
      get RAD(){ return RAD; },
      get RADL(){ return RADL; },
      get RCOL(){ return RCOL; },
      get RS(){ return RS; },
      get S(){ return S; },
      get SECS(){ return SECS; },
      get SENT(){ return SENT; },
      get SIDE(){ return SIDE; },
      get SQ(){ return SQ; },
      get ST(){ return ST; },
      get TABS(){ return TABS; },
      get TESTS(){ return TESTS; },
      get TH(){ return TH; },
      get TOUR(){ return TOUR; },
      get TRI(){ return TRI; },
      get TSEC(){ return TSEC; },
      get TURN(){ return TURN; },
      get TW(){ return TW; },
      get UN(){ return UN; },
      get USE(){ return USE; },
      get WHY(){ return WHY; },
      get WL(){ return WL; },
      get X_(){ return X_; },
      get Y_(){ return Y_; },
      get acosD(){ return acosD; },
      get add2(){ return add2; },
      get angAt(){ return angAt; },
      get angN(){ return angN; },
      get arcC(){ return arcC; },
      get arcNot(){ return arcNot; },
      get arcPath(){ return arcPath; },
      get arcSp(){ return arcSp; },
      get arcW(){ return arcW; },
      get atS(){ return atS; },
      get blend(){ return blend; },
      get boxC(){ return boxC; },
      get boxFor(){ return boxFor; },
      get boxOf(){ return boxOf; },
      get btns(){ return btns; },
      get buildSteps(){ return buildSteps; },
      get cH(){ return cH; },
      get cam(){ return cam; },
      get camAt(){ return camAt; },
      get cand(){ return cand; },
      get cap(){ return cap; },
      get cardLive(){ return cardLive; },
      get cardPyt(){ return cardPyt; },
      get cardSVG(){ return cardSVG; },
      get cardSim(){ return cardSim; },
      get cardTour(){ return cardTour; },
      get cardTwo(){ return cardTwo; },
      get cardWrap(){ return cardWrap; },
      get cen3(){ return cen3; },
      get chSegs(){ return chSegs; },
      get chevS(){ return chevS; },
      get chip(){ return chip; },
      get cirS(){ return cirS; },
      get clamp(){ return clamp; },
      get cmB(){ return cmB; },
      get cosD(){ return cosD; },
      get cross2(){ return cross2; },
      get ctrOf(){ return ctrOf; },
      get cutL(){ return cutL; },
      get dashA(){ return dashA; },
      get declutter(){ return declutter; },
      get derive(){ return derive; },
      get diff(){ return diff; },
      get dimSp(){ return dimSp; },
      get dirV(){ return dirV; },
      get dist(){ return dist; },
      get divs(){ return divs; },
      get dot2(){ return dot2; },
      get dotS(){ return dotS; },
      get ease(){ return ease; },
      get endOf(){ return endOf; },
      get esc(){ return esc; },
      get f1(){ return f1; },
      get figAlg(){ return figAlg; },
      get figArch(){ return figArch; },
      get figCh(){ return figCh; },
      get figHalf(){ return figHalf; },
      get figSec(){ return figSec; },
      get figTan(){ return figTan; },
      get figTanX(){ return figTanX; },
      get figTwo(){ return figTwo; },
      get findTh(){ return findTh; },
      get fitTo(){ return fitTo; },
      get foldAt(){ return foldAt; },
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
      get lensC(){ return lensC; },
      get lerp(){ return lerp; },
      get lerp2(){ return lerp2; },
      get letR(){ return letR; },
      get limT(){ return limT; },
      get lineAt(){ return lineAt; },
      get lineC(){ return lineC; },
      get litS(){ return litS; },
      get lnS(){ return lnS; },
      get makeAsk(){ return makeAsk; },
      get makeQ(){ return makeQ; },
      get makeUse(){ return makeUse; },
      get md(){ return md; },
      get mid(){ return mid; },
      get mixC(){ return mixC; },
      get mixV(){ return mixV; },
      get mkF(){ return mkF; },
      get mul2(){ return mul2; },
      get nH(){ return nH; },
      get needLive(){ return needLive; },
      get niceIn(){ return niceIn; },
      get niceOut(){ return niceOut; },
      get niceTan(){ return niceTan; },
      get norm(){ return norm; },
      get numAlg(){ return numAlg; },
      get numCh(){ return numCh; },
      get numHalf(){ return numHalf; },
      get numSec(){ return numSec; },
      get numTan(){ return numTan; },
      get numTanX(){ return numTanX; },
      get numTwo(){ return numTwo; },
      get off(){ return off; },
      get okQ(){ return okQ; },
      get onC(){ return onC; },
      get onLine(){ return onLine; },
      get onRim(){ return onRim; },
      get oneText(){ return oneText; },
      get outN(){ return outN; },
      get ovFor(){ return ovFor; },
      get pairsAt(){ return pairsAt; },
      get pgS(){ return pgS; },
      get pick(){ return pick; },
      get plain(){ return plain; },
      get poseE(){ return poseE; },
      get poseL(){ return poseL; },
      get poseNow(){ return poseNow; },
      get powP(){ return powP; },
      get proveQ(){ return proveQ; },
      get ptL(){ return ptL; },
      get putFig(){ return putFig; },
      get qSig(){ return qSig; },
      get r4(){ return r4; },
      get raSp(){ return raSp; },
      get radText(){ return radText; },
      get rawIn(){ return rawIn; },
      get rawOut(){ return rawOut; },
      get rawTan(){ return rawTan; },
      get ray(){ return ray; },
      get reasonText(){ return reasonText; },
      get rectSVG(){ return rectSVG; },
      get reduceMotion(){ return reduceMotion; },
      get renderBoard(){ return renderBoard; },
      get renderOverlay(){ return renderOverlay; },
      get renderSprite(){ return renderSprite; },
      get resFor(){ return resFor; },
      get rnd(){ return rnd; },
      get roomDir(){ return roomDir; },
      get roomFor(){ return roomFor; },
      get roomy(){ return roomy; },
      get rootH(){ return rootH; },
      get rootT(){ return rootT; },
      get rotP(){ return rotP; },
      get rows3(){ return rows3; },
      get rsnTop(){ return rsnTop; },
      get runS(){ return runS; },
      get sLab(){ return sLab; },
      get save(){ return save; },
      get sayIt(){ return sayIt; },
      get sayV(){ return sayV; },
      get scAsk(){ return scAsk; },
      get scL(){ return scL; },
      get scU(){ return scU; },
      get sceneAt(){ return sceneAt; },
      get sceneRaw(){ return sceneRaw; },
      get scrD(){ return scrD; },
      get secSegs(){ return secSegs; },
      get seg(){ return seg; },
      get segL(){ return segL; },
      get segO(){ return segO; },
      get setTab(){ return setTab; },
      get sgmC(){ return sgmC; },
      get shuffle(){ return shuffle; },
      get sinD(){ return sinD; },
      get srcS(){ return srcS; },
      get stProd(){ return stProd; },
      get stSq(){ return stSq; },
      get stWhole(){ return stWhole; },
      get stepsAsk(){ return stepsAsk; },
      get stepsCh(){ return stepsCh; },
      get stepsRatio(){ return stepsRatio; },
      get stepsSec(){ return stepsSec; },
      get stepsTan(){ return stepsTan; },
      get stepsUse(){ return stepsUse; },
      get sub2(){ return sub2; },
      get surdOf(){ return surdOf; },
      get tanPts(){ return tanPts; },
      get tanSegs(){ return tanSegs; },
      get tanV(){ return tanV; },
      get tblHTML(){ return tblHTML; },
      get tickS(){ return tickS; },
      get tipOf(){ return tipOf; },
      get topHs(){ return topHs; },
      get topRes(){ return topRes; },
      get topSig(){ return topSig; },
      get tsp(){ return tsp; },
      get turnFor(){ return turnFor; },
      get txS(){ return txS; },
      get txW(){ return txW; },
      get visLen(){ return visLen; },
      get vs(){ return vs; },
      get wantSq(){ return wantSq; },
      get worldOf(){ return worldOf; },
      get wrongRs(){ return wrongRs; },
      get xk(){ return xk; },
      get xkH(){ return xkH; }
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
   WHAT THIS FAMILY ADDS — the reasons, the slips and the hints for
   tangents, the alternate segment and products of lengths (after the
   shared c4_items.js), and small helpers for its question makers.
   ===================================================================== */
MODELSET.conv = false;
Object.assign(RSHORT, { tanR:"tangent ⊥ radius", tanEq:"tangents from an external point", tanBi:"OP bisects the angle", altS:"angle in the alternate segment", com:"line of centres, common chord", tou:"circles that touch",
  quad:"angle sum of a quadrilateral", triE:"exterior angle of a triangle", rhom:"diagonals of a rhombus", rect:"opposite sides of a rectangle", chP:"intersecting chords", secP:"secants, external point", tanP:"tangent and secant", perpB:"perpendicular from the centre", line:"angles on a straight line" });
Object.assign(USEIT, {
  tanR:"it is for a tangent and the radius to the point where it touches",
  tanEq:"it is for the lengths of the two tangents from the same point",
  tanBi:"it is for the line from the centre to the point where two tangents meet",
  altS:"it is for an angle between a tangent and a chord, and the angle on the other side of that chord",
  com:"it is for two circles that cross at two points",
  tou:"it is for two circles that touch at one point",
  quad:"it is for the four angles of a quadrilateral",
  rhom:"it is for a quadrilateral with four equal sides",
  rect:"it is for the sides of a rectangle",
  chP:"it is for two chords that cross inside the circle",
  secP:"it is for two secants from a point outside the circle",
  tanP:"it is for a tangent and a secant from the same point",
  alt:"it is for alternate angles, and those need a pair of parallel lines",
  vop:"it is for angles opposite each other where two lines cross",
  mss:"it is for the sides of similar triangles"
});
Object.assign(RCAT, { tanR:"cr-tan", tanEq:"cr-teq", tanBi:"cr-teq", altS:"cr-alt", com:"cr-two", tou:"cr-two", chP:"cr-chp", secP:"cr-sec", tanP:"cr-tanp", perpB:"cr-perp" });
/* wrong reasons that are really wrong, and tempting */
Object.assign(QCONF, { tanR:["semi", "tanEq", "altS"], perpB:["chP", "tanR", "secP"], pyth:ENG.jt ? ["tri", "tanEq", "com"] : ["chP", "tanP", "tri"], tri:["point", "iso", "altS"] });
/* two wrong reasons a tool leaves in that a careful student could defend here */
const noR = (R, o) => { R.chain.forEach(c => { if(o[c.key]) c.no = (c.no || []).concat(o[c.key]); }); return R; };

/* ---------------- slips ---------------- */
SLIPX.push((c, R, u, v, add) => {
  const L0 = c.u !== "°" && c.u !== "";
  if(c.r === "tanR" && u.length === 1 && !L0){ add(u[0], "That is ∠PAB. Together with x it makes the angle between the tangent and the radius."); add(180 - u[0], "The tangent and the radius make 90° there, not 180°."); }
  if(c.r === "tanEq" && L0 && u.length === 1){ add(u[0] * 2, "The two tangents from a point are equal: neither is twice the other."); add(u[0] / 2, "The two tangents from a point are equal: neither is half of the other."); }
  if(c.r === "quad" && u.length === 1){ add(u[0], "Those two angles aren’t equal. The four angles of OAPB add to 360°, and two of them are 90°."); add(360 - u[0], "Take off the two right angles as well: 360° − 90° − 90° − the angle you know."); add(270 - u[0], "There are two right angles in OAPB, one at A and one at B."); add(2 * u[0], "“Twice” is for an angle at the circumference. P is outside the circle."); add(u[0] / 2, "“Half” is for an angle at the circumference. P is outside the circle."); }
  if(c.r === "tanBi" && u.length === 1){ add(2 * u[0], "That is the whole angle between the two tangents. OP cuts it in half."); add(90 - u[0], "That is the angle at O. x is at P, on the other side of OP."); add(180 - u[0], "OP cuts the angle between the tangents in half, so the two halves are equal."); }
  if(c.r === "altS" && u.length === 1){ add(180 - u[0], "The angle in the alternate segment is equal to the angle between the tangent and the chord. They don’t add to 180°."); add(2 * u[0], "“Twice” is for an angle at the centre. These two angles are equal."); add(u[0] / 2, "“Half” is for an angle at the circumference and the angle at the centre. These two angles are equal."); add(90 - u[0], "A tangent makes 90° with a radius, but this is a chord."); }
  if(c.r === "line" && u.length === 1){ add(u[0], "The two angles are side by side on a straight line: they add to 180°."); add(360 - u[0], "Angles on a straight line add to 180°, not 360°."); add(90 - u[0], "Angles on a straight line add to 180°, not 90°."); }
  if(c.r === "com" && L0) add(2 * v, "That is the whole common chord. The line of centres cuts it in half.");
  if(c.r === "rhom" && u.length === 1){ add(u[0], "That is the whole distance OP. The diagonals of a rhombus cut each other in half."); }
  if(c.r === "rect" && u.length === 2){ add(u[0] + u[1], "Take the small radius from the large one: ON is what is left of OA."); add(u[1], "That is AN. ON is the rest of the radius OA."); }
  if(c.r === "triE" && u.length === 2){ add(180 - u[0] - u[1], "That is the third angle of the triangle. The exterior angle is the sum of the two angles you know."); u.forEach(x => add(x, "Add both of the opposite interior angles.")); }
  if(c.r === "iso" && u.length === 1 && c.p && c.p.tri === "PAB" && Math.abs(u[0] - v) > 1e-6) add((360 - u[0]) / 2, "The angles of a triangle add to 180°, not 360°.");
});

/* ---------------- a question to think about at each step ---------------- */
const nmOf = c => c.name || "it";
Object.assign(HINTS, {
  tanR:(c, R) => c.key === "x" ? "What size is the angle between the tangent PA and the radius OA? x is part of it." : c.key === "sq" ? "OE and OF are radii to two points of contact. What angles do they make with the sides?" : "The radius goes to the point where the tangent touches. What angle do a tangent and that radius make?",
  tanEq:(c, R) => R.alg ? "Both lengths go from P to where a tangent touches. How do they compare? Write that as an equation." : c.val == null ? "Two tangents come from the same point. How do their lengths compare?" : "Both tangents come from the same point. How do their lengths compare?",
  tanBi:() => "△OAP and △OBP are congruent. What does OP do to the angle between the tangents?",
  altS:(c, R) => R.alg ? "One angle is between the tangent and the chord. The other is in the shaded segment, on the other side of that chord. How do they compare? Write that as an equation." : "Find the chord first. One angle is between the tangent and that chord; the shaded segment is on the other side of the chord. How do the two angles compare?",
  quad:(c, R) => R.alg ? "OAPB is a quadrilateral. What do its four angles add to, and which two do you know already? Write that as an equation." : "OAPB is a quadrilateral. What do its four angles add to, and which ones do you know?",
  line:() => "SAT is a straight line. Which two angles side by side make it up?",
  com:c => c.u === "°" ? "OP is the line of centres and AB is the common chord. At what angle do they cross?" : "OP is the line of centres and AB is the common chord. What does OP do to AB?",
  tou:() => "The circles touch at one point. Where is that point on the line through the two centres?",
  rhom:() => "The circles are equal, so OA, AP, PB and BO are all the same length. What do you know about the diagonals of a shape like that?",
  rect:c => c.key === "ON" ? "ABPN is a rectangle. How long is AN? Then how much of the radius OA is left?" : "ABPN is a rectangle. Which side is opposite AB?",
  triE:c => `∠${c.p && c.p.tri === "PTA" ? "TAB" : "x"} is outside △${c.p ? c.p.tri : ""}, on a straight line. Which two angles of that triangle add to it?`,
  chP:(c, R) => R.alg ? "The chords cross at P. Multiply the two parts of each chord. How do the products compare? Write that as an equation." : "Two chords cross here. Multiply the two parts of one chord. What do you know about the two parts of the other?",
  secP:(c, R) => R.alg ? "Every length starts at P: outside part × whole length, for each secant. Write that as an equation." : "Every length starts at P. For each secant, multiply the outside part by the whole length.",
  tanP:(c, R) => R.alg ? "Every length starts at P. The tangent is used twice. Write that as an equation." : "Every length starts at P. The tangent is used twice; the secant gives its outside part and its whole length.",
  perpB:() => "AB goes through the centre, and it is perpendicular to CD. What does it do to CD?",
  pyth:(c, R) => R.pyT && R.pyT[c.key] || "There is a right-angled triangle here. Which side is its hypotenuse, and which two lengths do you know?"
});
Object.assign(HINTK, {
  PB:() => "PB starts at P and goes to the far point, B. Which two lengths make it?",
  CD:(c, R) => R.fam === "ch" ? "The question asks for the whole chord." : "You know how far it is from P to D. x is only the part inside the circle.",
  AB:(c, R) => R.fam === "comE" ? "M is the midpoint of AB." : "You know how far it is from P to B. x is only the part inside the circle.",
  OP:() => "M is on OP, between the two centres.",
  r:(c, R) => R.fam === "rin" ? "AD and BD together make the hypotenuse. Write that as an equation." : "The line goes through the centre, so its part inside the circle is a diameter.",
  per:(c, R) => R.fam === "tou3" ? "Every side of the triangle is two radii, end to end." : "Go right round the triangle. How many times is each length used?",
  BC:() => "BC is BE and CE together. Start with what is left of AB and of AC.",
  KB:() => "PB is made of PA, AK and KB. Which ones do you know?",
  PS:() => "PAB cuts the other circle as well. What is PA × PB for that circle?"
});

/* ---------------- the makers' helpers ---------------- */
const J = ENG.jt, P4 = ENG.spr;
/* a question from the tools: nothing that the figure finds is shown before checking */
const FINDT = o => FIND(Object.assign({ eng:"jt", all:true }, o));
const FINDP = o => FIND(Object.assign({ eng:"spr", all:true }, o));
/* the words a tool says at one step of a question (for the feedback on a choice) */
function stepWords(eng, mq, R, id){
  const E0 = ENG[eng], S = E0.S, keep = [S.q, S.R], set = Object.assign({}, S.set); let tip = "", w = [];
  Object.assign(S.set, MODELSET); S.q = mq; S.R = R || E0.derive(mq); E0.buildSteps();
  const s = E0.ST[E0.IDX[id]]; if(s){ tip = s.tip; w = s.w || []; }
  [S.q, S.R] = keep; Object.assign(S.set, set); picDirty = true;
  return { tip, w:w.map(h => typeof h === "string" ? h : h.sent != null ? h.sent : h.h) };
}
/* regions of the circle to click: a segment each, or an arc (tap = [{ a0, a1 }] in degrees, seg:true for a segment) */
const arcPathQ = (g, a0, a1, r) => { const p = a => { const t = a * Math.PI / 180; return `${(g.x + r * Math.cos(t)).toFixed(1)} ${(g.y - r * Math.sin(t)).toFixed(1)}`; }; return `M${p(a0)} A${r.toFixed(1)} ${r.toFixed(1)} 0 ${a1 - a0 > 180 ? 1 : 0} 0 ${p(a1)}`; };
const tapSVG = (g, tap, sel) => tap.map((t, i) => {
  const d = arcPathQ(g, t.a0, t.a1, g.r) + "Z", a = (t.a0 + t.a1) / 2 * Math.PI / 180, h = Math.cos((t.a1 - t.a0) / 2 * Math.PI / 180), m = g.r * (1 + h) / 2, x = g.x + m * Math.cos(a), y = g.y - m * Math.sin(a), z = Math.max(13, g.r * .15);
  return `<g class="tapArc tapSeg${sel === i ? " on" : ""}" data-tap="${i}"><path class="hit" d="${d}"/><path class="see" d="${d}"/><circle class="tNo" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(z * .82).toFixed(1)}"/><text class="tNo" x="${x.toFixed(1)}" y="${(y + z * .35).toFixed(1)}" font-size="${z.toFixed(1)}" text-anchor="middle">${i + 1}</text></g>`; }).join("");
/* =====================================================================
   PRODUCTS OF LENGTHS — the makers (Same Product's engine). One rule for
   every question: each length starts at the point where the lines meet.
   At Sweet and Mild the equation is chosen first, with its reason, and
   marked by itself; then the length. The wrong equations are the ones
   students write: outside × inside, the parts paired across the chords,
   sums instead of products. From Medium nobody offers the equation.
   Quadratic equations come only at Spicy.
   ===================================================================== */
const eqm = s => `<span class="eqm">${itX(String(s).replace(/ /g, "\u00a0")).replace(/²/g, '<sup>2</sup>')}</span>`;
const farOff = (x, y) => Math.abs(x - y) / Math.max(1, Math.abs(x), Math.abs(y)) > .05;
const M_IN = (n, b) => `AB starts at A, not at P. Every length starts at P, so PA goes with PB = ${b}.`;
/* every equation for a question: [id, words, the length it would give, why it is wrong]. The first is right */
function eqsFor(q){
  const { a, b, c, d } = q, m = b - a, k = d - c, t = Math.sqrt(a * b), sum = "The products are equal, not the sums.";
  if(q.fam === "ch"){ const X = q.find === "CD" ? "PD" : "x", cross = "Each product is the two parts of one chord: PA × PB, and PC × PD.";
    return [["ok", `${c} × ${X} = ${a} × ${b}`, d], ["mis", `${a} × ${X} = ${b} × ${c}`, b * c / a, cross], ["sum", `${c} + ${X} = ${a} + ${b}`, a + b - c, sum], ["mis2", `${b} × ${X} = ${a} × ${c}`, a * c / b, cross]]; }
  if(q.fam === "half") return [["ok", `x² = ${a} × ${b}`, t], ["sum", `2x = ${a} + ${b}`, (a + b) / 2, sum + " PC and PD are both x, so their product is x²."], ["dbl", `2x = ${a} × ${b}`, a * b / 2, "PC and PD are both x, and x × x is x², not 2x."], ["sq", `x² = ${a}² + ${b}²`, Math.hypot(a, b), "That is Pythagoras’ theorem, and there is no right-angled triangle here."]];
  if(q.fam === "sec" && q.find === "PD") return [["ok", `${c} × x = ${a} × ${b}`, d], ["in", `${c} × x = ${a} × ${m}`, a * m / c, M_IN(m, b)], ["mis", `${a} × x = ${b} × ${c}`, b * c / a, "Each product is for one secant: PA × PB, and PC × PD."], ["sum", `${c} + x = ${a} + ${b}`, a + b - c, sum]];
  if(q.fam === "sec") return [["ok", `${c}(${c} + x) = ${a} × ${b}`, k], ["in", `${c} × x = ${a} × ${m}`, a * m / c, `That is outside part × inside part. Every length starts at P: PB = ${b} and PD = ${c} + x.`], ["part", `${c} × x = ${a} × ${b}`, d, `x is only the part inside the circle. All the way from P to D is ${c} + x.`], ["sum", `${c} + x = ${a} + ${m}`, b - c, "That says PD = PB. The products are equal, not the lengths."]];
  if(q.find === "PT") return [["ok", `x² = ${a} × ${b}`, t], ["in", `x² = ${a} × ${m}`, Math.sqrt(a * m), M_IN(m, b)], ["dbl", `2x = ${a} × ${b}`, a * b / 2, "The tangent is used twice in a product: x × x is x², not 2x."], ["sq", `x² = ${a}² + ${m}²`, Math.hypot(a, m), "That is Pythagoras’ theorem, and there is no right-angled triangle here."]];
  return [["ok", `${a}(${a} + x) = ${t}²`, m], ["in", `${a} × x = ${t}²`, t * t / a, `x is only the part inside the circle. All the way from P to B is ${a} + x.`], ["dbl", `${a}(${a} + x) = 2 × ${t}`, 2 * t / a - a, `The tangent is squared: ${t}² is ${t} × ${t}, not 2 × ${t}.`], ["sum", `${a} + x = ${t}`, t - a, "That says PB = PT. The products are equal, not the lengths."]];
}
/* which chain step the equation goes with, and which lengths are typed */
const P_ROWS = { "ch:PD":["PD", ["PD"]], "ch:CD":["PD", ["PD", "CD"]], "half":["PC", ["PC"]], "sec:PD":["PD", ["PD"]], "sec:CD":["PD", ["CD"]], "tan:PT":["PT", ["PT"]], "tan:AB":["PB", ["AB"]] };
const P_CAT = { ch:"pr-ch", half:"pr-half", arch:"pr-rad", sec:"pr-sec", tan:"pr-tan", tanX:"pr-two", two:"pr-two" };
const P_VIEW = { ch:"Two chords that cross", half:"A chord cut in half", arch:"A diameter and a chord", sec:"Two secants from P", tan:"A tangent and a secant", tanX:"Two products", two:"Two circles, two tangents" };
/* every length starts at P: what the right equation still lets go wrong */
function lenSlips(q){
  const { a, b, c, d } = q, N = a * b, S0 = {}, put = (k, x, msg) => { (S0[k] = S0[k] || []).push({ x, msg }); };
  if(q.fam === "ch"){ put("PD", N, `That is the product. Divide it by PC.`); put("CD", d, "That is only PD. The question asks for the whole chord CD."); put("CD", a + b, "That is AB. The two chords don’t have to be the same length."); }
  if(q.fam === "half"){ put("PC", N, "That is x². Take the square root."); put("PC", N / 2, "x² means x × x. Take the square root; don’t halve."); }
  if(q.fam === "sec"){ if(q.find === "PD"){ put("PD", N, "That is the product. Divide it by PC."); put("PD", d - c, "That is only the part inside the circle. x goes all the way from P to D."); }
    else if(q.find === "CD"){ put("CD", d, "That is PD, all the way from P to D. x is only the part inside the circle."); put("CD", N, "That is the product. Divide it by PC, then take off PC."); }
    else { put("r", d - c, "That is the diameter CD. The radius is half of it."); put("r", d / 2, "That is half of PD. Take off the part outside the circle first: the diameter is CD."); put("PD", a * (b - a) / c, `AB starts at A, not at P: PB = ${a} + ${b - a} = ${b}.`); put("PD", d - c, "That is CD, the part inside the circle. PD goes all the way from P."); } }
  if(q.fam === "tan"){ const t = Math.sqrt(N);
    if(q.find === "PT"){ put("PT", N, "That is x². Take the square root."); put("PT", N / 2, "x² means x × x. Take the square root; don’t halve."); }
    else { put("AB", b, "That is PB, all the way from P to B. x is only the part inside the circle."); put("AB", N, "That is the square of the tangent. Divide it by PA, then take off PA."); put("PB", b - a, "That is only the part inside the circle. PB goes all the way from P to B."); put("PB", t * t, "That is the square of the tangent. Divide it by PA."); put("PB", 2 * t / a, `The tangent is squared: ${V(t)}² is ${V(t)} × ${V(t)}, not 2 × ${V(t)}.`); put("r", b - a, "That is the diameter AB. The radius is half of it."); put("r", b / 2, "That is half of PB. Take off the part outside the circle first: the diameter is AB."); } }
  return S0;
}
const intOK = q => ["a", "b", "c", "d"].every(k => q[k] == null || Number.isInteger(q[k]));
function makeP(tab, code, num, ok){ let q = null; for(let i = 0; i < 400; i++){ q = P4.makeUse(tab, code, { num:num || "whole" }); if(!ok || ok(q)) return q; } return q; }
/* the equation first (Sweet, Mild), or the length with its reason */
function pLen(level, code){
  const n = { sweet:3, mild:4 }[level], tab = code.startsWith("sec") ? 2 : code.startsWith("tan") ? 3 : 1, num = level === "spicy" ? "any" : "whole";
  const q = makeP(tab, code, num, z => { if(!intOK(z)) return false; const L = eqsFor(z), r = L[0][2]; return L.slice(1).every((e, i) => farOff(e[2], r) && L.slice(i + 2).every(f => farOff(e[2], f[2]))) && (level !== "sweet" || z.a * z.b <= 80); });
  if(level === "sweet") q.rot = tab === 1 ? pick([0, 12, -14]) : pick([0, 0, 8, -8]);
  const R = P4.derive(q), [ek, rows] = P_ROWS[code], L = eqsFor(q), S0 = lenSlips(q), fin = rows[rows.length - 1]; R.fam = q.fam;
  const o = { cat:P_CAT[q.fam], level, mq:q, R, key:"len" + code, view:P_VIEW[q.fam], slips:S0 };
  if(n){
    Object.assign(o, { eq:{ key:ek, ok:"ok", opts:L.slice(0, n).map(e => [e[0], eqm(e[1]), e[2] > 0 ? (code === "ch:CD" ? e[2] + q.c : e[2]) : null, e[3] || ""]), ask:"Which equation is right?" }, only:rows, tail:"" });
    const it = FINDP(o); it.steps[0].rows.forEach(r => { if(!r.eq) r.hint = r.key === fin && rows.length > 1 ? "CD is made of its two parts, PC and PD." : "The equation is right. Solve it again, one step at a time."; });
    return it;
  }
  /* no equation is offered: the slips still know which one was used */
  const at = { "sec:CD":"CD", "tan:AB":"AB" }[code] || rows[0]; S0[at] = (S0[at] || []).concat(L.slice(1).filter(e => e[2] > 0).map(e => ({ x:e[2], msg:e[3] })));
  Object.assign(o, { only:{ "sec:CD":["PD", "CD"], "tan:AB":["PB", "AB"] }[code] || rows });
  if(code === "sec:CD") S0.PD = (S0.PD || []).concat([{ x:q.a * (q.b - q.a) / q.c, msg:M_IN(0, q.b) }, { x:q.d - q.c, msg:"That is CD, the part inside the circle. PD goes all the way from P." }]);
  return FINDP(o);
}
/* the radius: a diameter and a chord, a secant or a tangent with the line through the centre */
function pRad(level, code){
  code = code || pick(["arch", "sec:r", "tan:r"]);
  const q = makeP(code === "arch" ? 1 : code === "sec:r" ? 2 : 3, code, "whole"), R = P4.derive(q), o = { cat:"pr-rad", level, mq:q, R, key:code + (q.arch ? "a" : ""), view:code === "arch" ? "A diameter and a chord" : "The line through the centre", slips:lenSlips(q) }; R.fam = q.fam;
  if(code === "arch"){ const c0 = q.w / 2, b0 = c0 * c0 / q.h, r0 = (q.h + b0) / 2; Object.assign(o, { only:["PC", "PB", "r"], names:{ PC:"PC", r:"the radius" }, slips:{ PC:[{ x:q.w, msg:"That is the whole chord. AB goes through the centre at right angles to CD, so it cuts CD in half." }], PB:[{ x:q.w * q.w / q.h, msg:"That uses the whole chord twice. The two parts of CD are PC and PD." }, { x:c0 * c0, msg:"That is the product. Divide it by PA." }, { x:2 * c0 - q.h, msg:"The products are equal, not the sums." }], r:[{ x:q.h + b0, msg:"That is the diameter AB. The radius is half of it." }, { x:b0 / 2, msg:"PB isn’t the whole diameter. Add PA first." }, { x:b0, msg:"That is PB. The diameter is PA + PB." }] } }); void r0; }
  else Object.assign(o, { only:[code === "sec:r" ? "PD" : "PB", "r"], names:{ r:"the radius" } });
  return FINDP(o);
}
/* two products, one after the other */
function pTanX(level){
  const q = makeP(5, "tanX", "whole"), R = P4.derive(q), f = q.b - q.a - q.e, S0 = lenSlips(Object.assign({}, q, { fam:"tan", find:"AB" })); R.fam = "tanX";
  return FINDP({ cat:"pr-two", level, mq:q, R, only:["PB", "KB", "KD"], key:"tanX", view:"Two products",
    slips:{ PB:S0.PB, KB:[{ x:q.b - q.a, msg:"That is AB. Take AK off as well." }, { x:q.b - q.e, msg:"Take PA off as well: PB starts at P." }, { x:q.b, msg:"That is PB. KB is only the last part of it." }], KD:[{ x:q.g * f / q.e, msg:"Each product is the two parts of one chord: AK × KB, and CK × KD." }, { x:q.e * f, msg:"That is the product. Divide it by CK." }, { x:q.e + f - q.g, msg:"The products are equal, not the sums." }] } });
}
function pTwo(level){
  const q = makeP(5, "two", level === "spicy" ? "any" : "whole"), R = P4.derive(q), N = q.a * q.b; R.fam = "two";
  return FINDP({ cat:"pr-two", level, mq:q, R, only:["PT", "PS"], key:"two", view:"Two circles, two tangents", tail:` Give the reason for ${LT("x")}.`,
    slips:{ PT:[{ x:Math.sqrt(q.a * (q.b - q.a)), msg:M_IN(0, q.b) }, { x:N, msg:"That is x². Take the square root." }, { x:N / 2, msg:"x² means x × x. Take the square root; don’t halve." }], PS:[{ x:N, msg:"That is y². Take the square root." }] } });
}
/* lengths written with x: linear at Medium, quadratic at Spicy */
function pAlg(level, k2){
  k2 = k2 || (level === "spicy" ? pick(["chQ", "secQ", "tanQ"]) : "chL");
  let q; for(let i = 0; i < 600; i++){ q = P4.makeUse(5, "alg", {}); if(q.k2 === k2) break; }
  const R = P4.derive(q), { x, k } = q, sum = `x + ${k}`, len = [], t = Math.sqrt(x * (x + k)), S0 = [], add = (y, msg) => { if(isFinite(y) && y > 0 && Math.abs(y - x) > .03) S0.push({ x:y, msg }); };
  R.fam = "alg";
  if(k2 === "chL"){ len.push("PA = x", `PB = ${q.a}`, `PC = ${q.c}`, `PD = ${sum}`); add(q.a * q.c / 1 - k, "Multiply the two parts of the same chord: PA × PB, and PC × PD."); add(k / (q.a - q.c), `Multiply out the brackets: ${q.c} × (${sum}) is ${q.c}x + ${q.c * k}.`); add(q.c + k - q.a, "The products are equal, not the sums."); }
  if(k2 === "chQ"){ len.push("PA = x", `PB = ${sum}`, `PC = ${q.c}`, `PD = ${q.d}`); add(q.c * q.d / (k + 1), `x(${sum}) is x² + ${k}x, not ${k + 1}x: this is a quadratic equation.`); }
  if(k2 === "secQ"){ len.push("PA = x", `AB = ${k}`, `PC = ${q.c}`, `CD = ${q.d - q.c}`); add(q.c * (q.d - q.c) / k, "That is outside part × inside part. Every length starts at P: PB is " + sum + "."); add(q.c * q.d / k, "AB starts at A, not at P. PB is " + sum + "."); }
  if(k2 === "tanQ"){ len.push("PA = x", `AB = ${k}`, `PT = ${V(t)}`); add(t * t / k, "AB starts at A, not at P. PB is " + sum + "."); add(t - k, `The products are equal, not the lengths: PT² = PA × PB.`); }
  add(x + k, `That is ${sum}. x is the shorter length, PA.`);
  R.algSlips = S0;
  return FINDP({ cat:k2 === "chL" ? "pr-alg" : "pr-quad", level, mq:q, R, only:["alg"], key:"alg" + k2, view:"Using x",
    q:`${wq(`${R.words} ${len.slice(0, -1).join(", ")} and ${len[len.length - 1]}.`)} Write an equation, then find the value of ${LT("x")}. Give the reason you used for the equation.` });
}
/* ---------------- which equation? with letters, any names ---------------- */
const CNF = { ch:x => `Chords ${x.A}${x.B} and ${x.C}${x.D} cross at ${x.P}.`, sec:x => `One secant from ${x.P} cuts the circle at ${x.A} and ${x.B}. Another cuts it at ${x.C} and ${x.D}.`, tan:x => `${x.P}${x.T} is a tangent, touching the circle at ${x.T}. A secant from ${x.P} cuts the circle at ${x.A} and ${x.B}.` };
function askP(t, conf, ok){ let x; for(let i = 0; i < 200; i++){ x = P4.makeAsk(t, conf, { num:"whole" }); if(x.t === t && (!ok || ok(x))) break; } const mq = { tab:4, kind:"ask", items:[x] }, R = P4.derive(mq); return { x, mq, R, w:stepWords("spr", mq, R, "a0"), pic:ePic("spr", mq, R, "n0", { H:290 }) }; }
const EQ_WHY = { w1:c => c === "tan" ? "The tangent is used twice in the product: that is its square, not 2 ×." : "Each product is for one line: both of its lengths start at the point where the lines meet.", w2:() => "The products are equal, not the sums.", w3:() => "Every length starts at the point where the chords cross." };
function pEq(level, conf){
  conf = conf || pick(["ch", "sec", "tan"]);
  const { x, mq, R, w, pic } = askP("eq", conf), whyOf = k => k === "ok" ? null : k === "in" ? `${x.nm.A}${x.nm.B} doesn’t start at ${x.nm.P}. Every length starts at ${x.nm.P}.` : k === "w1" ? EQ_WHY.w1(conf) : k === "w2" ? (conf === "ch" ? EQ_WHY.w2() : `${x.nm.A}${x.nm.B} doesn’t start at ${x.nm.P}. Every length starts at ${x.nm.P}.`) : EQ_WHY.w3();
  const L = x.o.slice().sort((a, b) => (a[0] === "ok" ? -1 : 0) - (b[0] === "ok" ? -1 : 0));
  return MC({ cat:"pr-eq", eng:"spr", mq, R, same:true, stop:"n0", start:"n0", q:`${CNF[conf](x.nm)} Which equation is true?`, pic, opts:L.map(o => eqm(o[1])), whys:L.map(o => whyOf(o[0])), two:true, key:"eq" + conf, view:"Where do the lines meet?",
    n0T:"Where do the lines meet?", hint0:`The lines meet at ${x.nm.P}. Put a finger on ${x.nm.P}: every length in the equation starts there and ends on the circle.`, why:() => w.tip });
}
/* which length goes with PA? */
function pWhole(level){
  const { x, mq, R, w, pic } = askP("len", pick(["sec", "tan"])), { A, B, P } = x.nm, { a, b } = x.n, m = b - a;
  return MC({ cat:"pr-eq", eng:"spr", mq, R, same:true, stop:"n0", start:"n0", q:`${CNF[x.conf](x.nm)} ${P}${A} = ${a} cm and ${A}${B} = ${m} cm. In the equation, which length is ${P}${A} multiplied by?`, pic,
    opts:[`${P}${B} = ${b} cm, all the way from ${P} to ${B}`, `${A}${B} = ${m} cm, the part inside the circle`, x.conf === "sec" ? `${P}${x.nm.D}, all the way along the other secant` : `${P}${x.nm.T}, the tangent`], whys:[null, `${A}${B} starts at ${A}. Every length in the equation starts at ${P}.`, x.conf === "sec" ? "Each product is for one secant: its outside part times its whole length." : "The tangent has a product of its own: it is multiplied by itself."], key:"whole" + x.conf, view:"The whole length",
    n0T:"The whole length", hint0:`Put a finger on ${P} and go along the secant. Where does it meet the circle the second time?`, why:() => w.tip });
}
/* can we use the equation here? */
function pCan(level){
  const { x, mq, R, w, pic } = askP("can", pick(["ch", "sec", "tan", "ch"])), n = x.nm, f = x.conf === "tan" ? `${n.P}${n.T}² = ${n.P}${n.A} × ${n.P}${n.B}` : `${n.P}${n.A} × ${n.P}${n.B} = ${n.P}${n.C} × ${n.P}${n.D}`;
  return MC({ cat:"pr-can", eng:"spr", mq, R, same:true, stop:"n0", start:"n0", q:`Look at where each line ends. Is it true that <span class="nw">${eqm(f)}</span>?`, pic, opts:["Yes: every length goes to the circle", "No: one of the lengths stops before the circle", "No: the two lines aren’t the same length"], right:x.why === "yes" ? 0 : 1, whys:["One of these points isn’t on the circle.", null, "The lines don’t have to be the same length."], keep:true, key:"can" + x.why + x.conf, view:"Can we use it?",
    n0T:"Where does each line end?", hint0:`Every length in the equation goes from ${n.P} to a point on the circle. Check each end.`, why:() => w.tip });
}
/* ---------------- always, sometimes or never ---------------- */
const TRUE_PR = [
  { t:"Chords AB and CD of a circle cross at P. PA × PB = PC × PD.", a:0, y:"△PAD and △PCB are similar, and matching sides are in the same ratio. That gives equal products.", tab:1, l:0 },
  { t:"When two chords of a circle cross, they cut each other in half.", a:1, y:"Only when both of them are diameters. Then they cross at the centre.", l:0 },
  { t:"PT is a tangent and a secant from P cuts the circle at A and B. PT² = PA × PB.", a:0, y:"The square of the tangent is equal to the product of the two distances along the secant.", tab:3, l:0 },
  { t:"A secant from P cuts the circle at A, then at B. PB is the part of the secant inside the circle.", a:2, y:"The part inside the circle is AB. PB goes all the way from P to the far point.", l:0 },
  { t:"Chords AB and CD of a circle cross at P. PA + PB = PC + PD.", a:1, y:"That says that the two chords are the same length. The products are always equal; the sums aren’t.", tab:1, l:1 },
  { t:"Two secants from P cut the circle at A and B, and at C and D. PA × AB = PC × CD.", a:1, y:"Only when PA = PC. The equal products are PA × PB and PC × PD: every length starts at P.", tab:2, l:1 },
  { t:"PT is a tangent and a secant from P cuts the circle at A, then at B. PT is longer than PA and shorter than PB.", a:0, y:"PT × PT = PA × PB, so PT is between the two of them.", tab:3, l:1 },
  { t:"P is a point inside a circle. The product PA × PB is the same for every chord AB through P.", a:0, y:"Any two of those chords cross at P, so their products are equal.", tab:1, l:1 },
  { t:"PT is a tangent and a secant from P cuts the circle at A and B. PT is halfway between PA and PB.", a:2, y:"PT² = PA × PB. A length halfway between them would have a larger square, because PA and PB are different.", tab:3, l:2 },
  { t:"P is outside a circle. If P moves further from the centre, PA × PB for a secant from P gets bigger.", a:0, y:"PA × PB = PT², and the tangent PT gets longer as P moves away.", tab:3, l:2 },
  { t:"Chords AB and CD of a circle cross at P. △PAD and △PCB are congruent.", a:1, y:"They are always similar. They are congruent only when PA = PC.", tab:1, l:2 },
  { t:"AB and CD cross at P, and PA × PB = PC × PD. The points A, B, C and D are on one circle.", a:0, y:"The circle through A, B and C meets the line CP again at a point that makes the products equal, and there is only one such point: D.", l:3 }
];
const pTrue = level => trueItem("pr-true", "spr", TRUE_PR, level);
/* ---------------- spot the mistake ---------------- */
const POOL_PR = { ins:"The part inside the circle was used instead of the whole length from P", pair:"The parts of different chords were multiplied together", sum:"The lengths were added, but it is the products that are equal", part:"The last step is missing: that is the whole length from P, not the part inside", root:"The square was halved instead of taking the square root" };
function pMis(level){
  const k = pick(level === "mild" ? ["ins", "pair", "sum", "part"] : ["ins", "part", "root", "pair", "ok"]), num = { num:"whole" }, get = (tab, code, ok) => { const q = makeP(tab, code, "whole", z => intOK(z) && (!ok || ok(z))); return [q, P4.derive(q)]; };
  const o = { eng:"spr", right:k, pool:POOL_PR }; void num;
  if(k === "ins"){ const [q, R] = get(2, "sec:PD", z => farOff(z.a * (z.b - z.a) / z.c, z.d)), m = q.b - q.a, w = rd(q.a * m / q.c, 2); Object.assign(o, { mq:q, R, words:`${R.words} ${R.ask}`, not:["root", "part"], lines:[`${q.c} × x = ${q.a} × ${m} = ${q.a * m}`, `x ${Number.isInteger(q.a * m / q.c * 100) ? "=" : "≈"} ${V(w)} cm (secants from an external point)`], why:`AB = ${m} cm starts at A. Every length starts at P, so PA is multiplied by PB = ${q.a} + ${m} = ${q.b} cm.` }); }
  if(k === "pair"){ const [q, R] = get(1, "ch:PD", z => Number.isInteger(z.b * z.c / z.a) || Number.isInteger(z.b * z.c / z.a * 10)); Object.assign(o, { mq:q, R, words:`${R.words} ${R.ask}`, not:["root", "part", "ins"], pool:Object.assign({}, POOL_PR, { half:"P isn’t the midpoint, so the chords can’t be used", ten:"The product was divided by the wrong kind of length: a chord" }), lines:[`${q.a} × x = ${q.b} × ${q.c} = ${q.b * q.c}`, `x = ${V(q.b * q.c / q.a)} cm (intersecting chords)`], why:"PA and PB are the two parts of AB, so they are multiplied together. PC and PD are the two parts of CD." }); }
  if(k === "sum"){ const [q, R] = get(1, "ch:PD", z => z.a + z.b - z.c > 1); Object.assign(o, { mq:q, R, words:`${R.words} ${R.ask}`, not:["root", "part", "ins"], pool:Object.assign({}, POOL_PR, { half:"P isn’t the midpoint, so the chords can’t be used", ang:"The angle between the chords is needed first" }), lines:[`${q.c} + x = ${q.a} + ${q.b} = ${q.a + q.b}`, `x = ${q.a + q.b - q.c} cm (intersecting chords)`], why:"PA + PB is the whole chord AB. The two chords don’t have to be the same length; it is the products of their parts that are equal." }); }
  if(k === "part"){ const [q, R] = get(2, "sec:CD"); Object.assign(o, { mq:q, R, words:`${R.words} ${R.ask}`, not:["root", "pair", "sum"], pool:Object.assign({}, POOL_PR, { rs:"The reason is wrong: these are chords, not secants" }), lines:[`${q.c} × PD = ${q.a} × ${q.b} = ${q.a * q.b}`, `x = ${q.d} cm (secants from an external point)`], why:`PD = ${q.d} cm is right, but it goes all the way from P. x is only CD.` }); }
  if(k === "root"){ const [q, R] = get(3, "tan:PT", z => (z.a * z.b) % 2 === 0); Object.assign(o, { mq:q, R, words:`${R.words} ${R.ask}`, not:["pair", "part", "sum"], pool:Object.assign({}, POOL_PR, { rs:"The reason is wrong: PT isn’t a tangent" }), lines:[`x² = ${q.a} × ${q.b} = ${q.a * q.b}`, `x = ${q.a * q.b / 2} cm (tangent and secant from an external point)`], why:"The equation is right. x² = x × x, so take the square root." }); }
  if(k === "ok"){ const [q, R] = get(2, "sec:CD"); Object.assign(o, { mq:q, R, words:`${R.words} ${R.ask}`, not:["root"], lines:[`${q.c} × PD = ${q.a} × ${q.b} = ${q.a * q.b}, so PD = ${q.d} cm`, `x = ${q.d} − ${q.c} = ${q.d - q.c} cm (secants from an external point)`], why:"" }); }
  return misItem("pr-mis", o, level);
}
/* =====================================================================
   THE PAPERS — ten a level, in the order of the lesson, from the two
   teaching tools. The ladder:
   Tangents: Sweet and Mild, one circle; Medium, lengths and two circles;
     Spicy, a line to draw in, a triangle or a belt round circles, x.
   The Alternate Segment: Sweet, which segment and which angle, one step;
     Mild, turned, two steps, the centre; Medium, the obtuse angle, a
     diameter, a parallel chord, a cyclic quadrilateral, linear x; Spicy,
     several facts, a chord to draw in.
   Products of Lengths: Sweet and Mild, choose the equation, then solve
     it; Medium, no equation offered, the radius, two products, linear
     x; Spicy, quadratic equations and square roots.
   ===================================================================== */
const PLANS_Q = {};
FREE_CATS.add("sg-seg");
const L_ = (f, ...a) => lv0 => f(lv0, ...a);
if(typeof tHow === "function") PLANS_Q.tan = {
  sweet:[tHow, tEq1, L_(tRad2, "O"), tPic, L_(tKite, "O"), tTrue, L_(tPab, "A"), tHow, tBis1, L_(tKite, "P")],
  mild:[L_(tPab, "A"), L_(tKite, "P"), L_(tUse, "bis"), tMis, L_(tUse, "tri", { find:"per" }), tTrue, L_(tRad2, "P"), L_(tUse, "oab"), tMis, L_(tPab, "P")],
  medium:[L_(tUse, "len", { find:"PB" }), L_(tUse, "tou", { inn:false }), L_(tUse, "com"), tMis, L_(tUse, "oab"), L_(tUse, "tou", { inn:true }), tTrue, L_(tUse, "comE"), L_(tAlg, "kite"), L_(tUse, "comA")],
  spicy:[L_(tUse, "belt"), L_(tAlg, "len"), L_(tUse, "tri", { find:"BC" }), tMis, L_(tUse, "rin"), L_(tUse, "tou3"), tTrue, L_(tUse, "len"), L_(tUse, "ttc", { way:"rad" }), L_(tAlg, "kite")]
};
if(typeof sSeg === "function") PLANS_Q.seg = {
  sweet:[sSeg, L_(sWhich, "alt"), L_(sUse, "alt1", { find:"C" }), sSeg, sCan, L_(sUse, "alt1", { find:"T" }), sTrue, L_(sWhich, "alt"), L_(sUse, "alt2", { find:"two" }), L_(sWhich, "rev")],
  mild:[sSeg, L_(sUse, "alt1"), L_(sWhich, "rev"), L_(sUse, "alt2", { find:"tri" }), sMis, L_(sUse, "altO", { find:"O" }), sTrue, L_(sWhich, "four"), L_(sUse, "alt2", { find:"two" }), L_(sUse, "altO", { find:"T" })],
  medium:[L_(sUse, "altOb"), L_(sWhich, "four"), L_(sUse, "altP"), sMis, L_(sUse, "altD"), sTrue, L_(sUse, "altO"), sCan, sAlg, L_(sUse, "altQ")],
  spicy:[sAlg, L_(sUse, "altQ"), L_(sUse, "ttc", { way:"cho" }), sMis, L_(sUse, "tanS"), sTrue, L_(sUse, "altD"), sAlg, L_(sUse, "altP"), L_(sUse, "altOb")]
};
if(typeof pLen === "function") PLANS_Q.prod = {
  sweet:[L_(pEq, "ch"), L_(pLen, "ch:PD"), pWhole, L_(pLen, "sec:PD"), pCan, L_(pLen, "ch:PD"), L_(pEq, "tan"), L_(pLen, "tan:PT"), pTrue, L_(pLen, "sec:PD")],
  mild:[L_(pLen, "ch:CD"), L_(pEq, "sec"), L_(pLen, "sec:CD"), L_(pLen, "half"), pMis, L_(pLen, "tan:PT"), pTrue, L_(pLen, "sec:PD"), L_(pLen, "tan:AB"), pCan],
  medium:[L_(pLen, "sec:CD"), L_(pRad, "arch"), L_(pLen, "tan:PT"), pMis, L_(pAlg, "chL"), L_(pRad, "sec:r"), pTrue, L_(pLen, "tan:AB"), pTanX, L_(pRad, "tan:r")],
  spicy:[L_(pAlg, "chQ"), L_(pLen, "tan:PT"), pTanX, pMis, L_(pAlg, "secQ"), pTwo, pTrue, L_(pLen, "half"), L_(pAlg, "tanQ"), L_(pRad, "arch")]
};
/* the mixed quiz: which of the three each question comes from */
const MIXPAT = ["tan", "seg", "prod", "seg", "prod", "tan", "prod", "seg", "tan", "prod"];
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
  "ta-how":"What is a tangent?", "ta-eq":"The two tangents from a point", "ta-rad":"A tangent and its radius", "ta-kite":"Two tangents and two radii", "ta-pab":"The triangle made by two tangents", "ta-bis":"The line from the centre", "ta-len":"Lengths of tangents (Pythagoras’ theorem)", "ta-tri":"A triangle round a circle",
  "ta-com":"Circles that cross", "ta-tou":"Circles that touch", "ta-belt":"A tangent to two circles", "ta-alg":"Tangents, written with x", "ta-true":"Tangents: always, sometimes or never?", "ta-mis":"Tangents: spot the mistake",
  "sg-seg":"Which is the alternate segment?", "sg-which":"Which angle is equal?", "sg-can":"Can we use the alternate segment here?", "sg-one":"Angle in the alternate segment, one step", "sg-two":"A tangent and a triangle", "sg-ob":"The obtuse angle and its segment", "sg-cen":"The alternate segment and the centre",
  "sg-chain":"The alternate segment, several steps", "sg-alg":"The alternate segment, written with x", "sg-true":"Alternate segment: always, sometimes or never?", "sg-mis":"Alternate segment: spot the mistake",
  "pr-eq":"Which equation? Which length?", "pr-can":"Can we use the equation here?", "pr-ch":"Chords that cross", "pr-half":"A chord cut in half", "pr-sec":"Two secants", "pr-tan":"A tangent and a secant", "pr-rad":"Find the radius from a product", "pr-two":"Two products", "pr-alg":"Products with x (linear)", "pr-quad":"Products with x (quadratic)", "pr-true":"Products: always, sometimes or never?", "pr-mis":"Products: spot the mistake"
};
/* the equations and the reasons, by theorem */
const RCAT_NAMES = {
  "cr-eq":"Choose the equation", "cr-tan":"Reason: tangent ⊥ radius", "cr-teq":"Reason: two tangents from a point", "cr-alt":"Reason: angle in the alternate segment", "cr-two":"Reason: circles that cross or touch", "cr-chp":"Reason: intersecting chords", "cr-sec":"Reason: secants from an external point", "cr-tanp":"Reason: tangent and secant",
  "cr-perp":"Reason: perpendicular from the centre to a chord", "cr-cc":"Reason: angle at the centre is twice", "cr-semi":"Reason: angle in a semicircle", "cr-cyc":"Reason: opposite angles, cyclic quadrilateral", "cr-gen":"Reason: triangles, quadrilaterals and parallel lines", "cr-draw":"Choose the line to draw in"
};
const DESC = {
  tan:{ sweet:`One circle: what a tangent is, a tangent and its radius, and the two tangents from a point. One or two steps, with a reason from two choices. The model beside.`,
    mild:`Still one circle, turned round: the triangle and the quadrilateral that two tangents make, a triangle round a circle, spot the mistake. A reason from three choices. The model beside.`,
    medium:`Two circles as well: circles that cross and circles that touch. Lengths with Pythagoras’ theorem, linear equations. A reason from four choices. The model on request.`,
    spicy:`A tangent to two circles, a circle inside a triangle, three circles that touch, lengths written with x. Choose the line to draw in. The steps come only after you check.` },
  seg:{ sweet:`Which is the alternate segment? Click it. Which angle is equal? Then one step at a time, with a reason from two choices. The model beside.`,
    mild:`Turned diagrams, triangles with a tangent, the angle at the centre as well, spot the mistake. A reason from three choices. The model beside.`,
    medium:`The obtuse angle, a diameter, a parallel chord, a cyclic quadrilateral, linear equations. A reason from four choices. The model on request.`,
    spicy:`Several theorems in one question, a chord to draw in, angles written with x. The steps come only after you check.` },
  prod:{ sweet:`Chords that cross, two secants, a tangent and a secant. Choose the equation from three, and its reason from two. Then solve it. The model beside.`,
    mild:`The part inside the circle, a chord cut in half, spot the mistake. Choose the equation from four, and its reason from three. The model beside.`,
    medium:`Write the equation yourself. Find a radius, two products in one question, linear equations. A reason from four choices. The model on request.`,
    spicy:`Quadratic equations, square roots, two circles, two products in one question. The steps come only after you check.` },
  mix:{ sweet:`Tangents, the alternate segment and products of lengths in turn, one or two steps, with a reason from two choices. The models beside.`, mild:`The same mix, turned and with more steps. A reason from three choices. The models beside.`,
    medium:`All three, with two circles, the obtuse angle and the radius, and a reason from four choices. The models on request.`, spicy:`The hardest of all three, with quadratic equations. The steps come only after you check.` }
};
const SUB = { tan:"Ten questions on tangents to one circle and to two.", seg:"Ten questions on the angle between a tangent and a chord.", prod:"Ten questions on the lengths made by chords, secants and tangents.", mix:"Ten questions: tangents, the alternate segment, and products of lengths." };
/* a note under the level chooser’s first line */
const SUBX = scope => scope === "prod" || scope === "mix" ? " At Sweet and Mild you also <b>choose the equation</b> before you type a length, and that is marked by itself." : "";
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
