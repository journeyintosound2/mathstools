/* =====================================================================
   CIRCUMFERENCE AND SECTORS — STUDENT QUIZ (2026-11-30)
   ---------------------------------------------------------------------
   The Area of a Trapezium quiz's pattern: the card on the left is ONE
   question and ONE answer space; the panel on the right is the circle.

   The panel, by level:
     Sweet, Mild   THE MODEL. Roll it: the question's own circle stands on a
                   ruler (cm, or counted in diameters) and the student rolls
                   it — drag it, or "Roll it for me" — one full turn. Wrap it:
                   diameters are wound round the rim one at a time; three fit
                   and leave a bit. Never marked, never prints a circumference.
     Medium        the diagram only: the calculator is the tool now.
     Spicy         the shape, and "walk round the edge": the straight edges,
                   then the curved part, then all the way round — the part
                   of a sector's perimeter students forget.
   Parts-of-a-circle questions draw the circle with ONE part highlighted.

   The ladder:
     Sweet  name the parts; radius ↔ diameter; wrap and roll; C = π × d with
            π ≈ 3.14 (whole diameters, so every answer is exact)
     Mild   the π button, rounded to 1 decimal place; answers in terms of π;
            more parts; a classic mistake to spot
     Medium decimal lengths to 2 decimal places, working backwards from the
            circumference, wheels that turn many times, a mistake to spot
     Spicy  arc length and the PERIMETER of semicircles, quadrants, ¾ circles,
            sectors and a running track (curved part + straight edges)

   Rounding is decided per question and said in the question. Sweet: π ≈ 3.14
   gives exact answers, and the π-button answer is accepted too. Mild (1 dp):
   the 3.14 answer is accepted as well — at 1 dp the two agree for these
   sizes. Medium and Spicy: the π button; a 3.14 answer is a free nudge, not a
   mark lost. An answer right but not rounded, or a decimal where π was asked
   for, is also a free nudge.

   The CALCULATOR (top right, or C) has a π key and "Put in answer".

   Marking (as the other quizzes): only the FIRST check scores; Check again
   lets them fix it; an empty check or a nudge is free; Next on an unanswered
   question counts it as wrong. Nothing typed is ever saved — marks and counts.
   ===================================================================== */
(() => {
"use strict";
const CFG = { tool:"circumference-student-quiz", title:"Circumference and Sectors", mastery:"circumference" };
const QUIZ_N = 10;
const $ = id => document.getElementById(id);
const SVGNS = "http://www.w3.org/2000/svg";
const reduceMotion = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pick = a => a[Math.floor(Math.random() * a.length)];
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const ease = t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
const shuffle = a => { const b = a.slice(); for(let i = b.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const fmt = n => String(Math.round(n * 1e6) / 1e6);
const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");
const X = "×", PI = Math.PI;
const eqS = s => `<span class="eq">${s}</span>`;
const rnd = (v, dp) => Math.round(v * Math.pow(10, dp)) / Math.pow(10, dp);
const fx = (v, dp) => rnd(v, dp).toFixed(dp);
const piK = k => (Math.abs(k - 1) < 1e-9 ? "" : fmt(k)) + "π";
const exactT = (c, k) => Math.abs(c) < 1e-12 ? piK(k) : `${fmt(c)} + ${piK(k)}`;
const dpWords = dp => dp === 0 ? "to the nearest whole number" : `to ${dp} decimal place${dp === 1 ? "" : "s"}`;

/* =====================================================================
   DIAGRAMS (copied from the worksheet creator's drawing, in px)
   ===================================================================== */
const tw = (s, fs) => String(s).length * fs * .56;
const arcPts = (cx, cy, rad, a0, a1, n) => { const out = []; n = n || Math.max(8, Math.ceil(Math.abs(a1 - a0) / 5)); for(let i = 0; i <= n; i++){ const a = (a0 + (a1 - a0) * i / n) * PI / 180; out.push([cx + rad * Math.cos(a), cy + rad * Math.sin(a)]); } return out; };
const COL = { fill:"rgba(22,163,74,.24)", fill2:"rgba(124,58,237,.28)", edge:"#14532d", hl:"#c2410c", dia:"#1d4ed8", lab:"#1f2937",
  arc:"#7c3aed", dim:"#cbd5e1", key:"#15803d", ghost:"#64748b", gold:"#f59e0b" };
function frame(o, bb, labs){
  const lw = Math.max(0, ...labs.map(t => tw(t, o.fs)));
  const mx = Math.max(o.fs * 1.4, Math.min(o.w * .3, lw * .62 + 10)), myB = o.fs * 2.4, myT = o.fs * 1.6;
  const side = o.sideLab ? Math.min(o.w * .45, lw + 16) : 0, mL = o.sideLab ? o.fs * 1.4 : mx, mR = o.sideLab ? side : mx;
  const sc = Math.min((o.w - mL - mR) / Math.max(.01, bb[2] - bb[0]), (o.h - myB - myT) / Math.max(.01, bb[3] - bb[1]), o.maxS || 1e9);
  const ox = o.sideLab ? (o.w - (bb[2] - bb[0]) * sc - side) / 2 - bb[0] * sc : (o.w - (bb[2] - bb[0]) * sc) / 2 - bb[0] * sc;
  const oy = myT + (o.h - myB - myT - (bb[3] - bb[1]) * sc) / 2 + bb[3] * sc;
  const S = p => [ox + p[0] * sc, oy - p[1] * sc];
  const pts = A => A.map(p => S(p).map(v => v.toFixed(1)).join(",")).join(" ");
  const ln = (p, q, st) => { const A = S(p), B = S(q); return `<line x1="${A[0].toFixed(1)}" y1="${A[1].toFixed(1)}" x2="${B[0].toFixed(1)}" y2="${B[1].toFixed(1)}" ${st}/>`; };
  const textAt = (xy, text, fill, weight, size) => `<text x="${xy[0].toFixed(1)}" y="${xy[1].toFixed(1)}" font-size="${(size || o.fs).toFixed(1)}" fill="${fill}" font-weight="${weight || 700}" text-anchor="middle" dominant-baseline="central" paint-order="stroke" stroke="#fff" stroke-width="${((size || o.fs) * .32).toFixed(1)}" stroke-linejoin="round">${esc(text)}</text>`;
  const outside = (p, q, cen, text, fill, weight) => {
    const A = S(p), B = S(q), M = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2], C = S(cen);
    const dx = B[0] - A[0], dy = B[1] - A[1], dl = Math.hypot(dx, dy) || 1;
    let nx = -dy / dl, ny = dx / dl;
    if(nx * (M[0] - C[0]) + ny * (M[1] - C[1]) < 0){ nx = -nx; ny = -ny; }
    const off = Math.abs(nx) * tw(text, o.fs) / 2 + Math.abs(ny) * o.fs * .62 + 5;
    return textAt([M[0] + nx * off, M[1] + ny * off], text, fill, weight);
  };
  const above = (p, q, text, fill, weight) => {
    const A = S(p), B = S(q), M = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2];
    const dx = B[0] - A[0], dy = B[1] - A[1], dl = Math.hypot(dx, dy) || 1;
    let nx = -dy / dl, ny = dx / dl; if(ny > 0 || (Math.abs(ny) < 1e-6 && nx > 0)){ nx = -nx; ny = -ny; }
    const off = Math.abs(nx) * tw(text, o.fs) / 2 + Math.abs(ny) * o.fs * .62 + 4;
    return textAt([M[0] + nx * off, M[1] + ny * off], text, fill, weight);
  };
  const beyond = (E, text, fill, weight) => {
    const A = S(E), C = S([0, 0]), dx = A[0] - C[0], dy = A[1] - C[1], dl = Math.hypot(dx, dy) || 1, ux = dx / dl, uy = dy / dl;
    const off = Math.abs(ux) * tw(text, o.fs) / 2 + Math.abs(uy) * o.fs * .62 + 8;
    return textAt([A[0] + ux * off, A[1] + uy * off], text, fill, weight);
  };
  const dot = (p, rr, f) => { const A = S(p); return `<circle cx="${A[0].toFixed(1)}" cy="${A[1].toFixed(1)}" r="${rr || 3}" fill="${f || COL.edge}"/>`; };
  return { S, pts, ln, textAt, outside, above, beyond, dot, sc };
}
function outline(s){
  const r = s.r;
  switch(s.kind){
    case "circle":  return { P:arcPts(0, 0, r, 0, 360, 120), arcs:[arcPts(0, 0, r, 0, 360, 120)], straights:[] };
    case "semi":    return { P:arcPts(0, 0, r, 0, 180, 60), arcs:[arcPts(0, 0, r, 0, 180, 60)], straights:[[[-r, 0], [r, 0]]] };
    case "quarter": return { P:[[0, 0]].concat(arcPts(0, 0, r, 0, 90, 36)), arcs:[arcPts(0, 0, r, 0, 90, 36)], straights:[[[0, 0], [r, 0]], [[0, 0], [0, r]]] };
    case "three":   return { P:[[0, 0]].concat(arcPts(0, 0, r, 0, -270, 96)), arcs:[arcPts(0, 0, r, 0, -270, 96)], straights:[[[0, 0], [r, 0]], [[0, 0], [0, r]]] };
    case "sector":  { const a0 = 90 - s.th / 2, a1 = 90 + s.th / 2, A = arcPts(0, 0, r, a0, a1, 60);
                      return { P:[[0, 0]].concat(A), arcs:[A], straights:[[[0, 0], A[0]], [[0, 0], A[A.length - 1]]] }; }
    case "stadium": { const h = s.L / 2, Rt = arcPts(h, 0, r, -90, 90, 48), Lt = arcPts(-h, 0, r, 90, 270, 48);
                      return { P:Rt.concat(Lt), arcs:[Rt, Lt], straights:[[[-h, r], [h, r]], [[-h, -r], [h, -r]]], joins:[[[h, -r], [h, r]], [[-h, -r], [-h, r]]] }; }
  }
}
const bboxOf = P => [Math.min(...P.map(p => p[0])), Math.min(...P.map(p => p[1])), Math.max(...P.map(p => p[0])), Math.max(...P.map(p => p[1]))];
/* s: { kind, r, th, L, show:"r"|"d"|"", missing, em:"none"|"straight"|"curve"|"all" } */
function geoSVG(s, o){
  const U = " cm";
  const lab = (name, v, miss) => miss ? `${name} = ?` : `${name} = ${fmt(v)}${U}`;
  const r = s.r, shp = outline(s), bb = bboxOf(shp.P);
  const labs = s.kind === "stadium" ? [fmt(s.L) + U, fmt(2 * r) + U] : [lab("r", r)];
  const sideLab = ((s.kind === "circle" || s.kind === "semi") && s.show === "r") || s.kind === "three";
  const F = frame(Object.assign({}, o, { sideLab }), bb, labs), { S, pts, ln, outside, above, beyond, dot, textAt } = F;
  const strong = c => `stroke="${c}" stroke-width="3" stroke-linecap="round"`;
  const em = s.em || "none";
  let g = `<polygon points="${pts(shp.P)}" fill="${COL.fill}" stroke="${COL.edge}" stroke-width="2.2" stroke-linejoin="round"/>`;
  const curveOn = em === "curve" || em === "all", strOn = em === "straight" || em === "all";
  shp.arcs.forEach(A => { g += `<polyline points="${pts(A)}" fill="none" stroke="${curveOn ? COL.arc : COL.edge}" stroke-width="${curveOn ? 7 : 2.2}" stroke-linecap="round" stroke-linejoin="round"${curveOn ? ' class="glow"' : ""}/>`; });
  shp.straights.forEach(e => { g += ln(e[0], e[1], `stroke="${strOn ? COL.gold : COL.edge}" stroke-width="${strOn ? 7 : 2.2}" stroke-linecap="round"${strOn ? ' class="glow"' : ""}`); });
  if(shp.joins) shp.joins.forEach(e => { g += ln(e[0], e[1], `stroke="${COL.ghost}" stroke-width="1.6" stroke-dasharray="5 5"`); });
  if(s.kind === "circle"){
    if(s.show === "d"){
      g += ln([-r, 0], [r, 0], strong(COL.dia)) + dot([-r, 0]) + dot([r, 0]);
      g += above([-r, 0], [r, 0], lab("d", 2 * r, s.missing), s.missing ? COL.ghost : COL.dia, 800);
    } else if(s.show === "r"){
      g += ln([0, 0], [r, 0], strong(COL.hl)) + dot([0, 0]);
      g += beyond([r, 0], lab("r", r, s.missing), s.missing ? COL.ghost : COL.hl, 800);
    } else g += dot([0, 0]);
  } else if(s.kind === "semi"){
    if(s.show === "d"){ g += ln([-r, 0], [r, 0], strong(COL.dia)); g += outside([-r, 0], [r, 0], [0, r / 2], lab("d", 2 * r), COL.dia, 800); }
    else { const a = 25 * PI / 180, E = [r * Math.cos(a), r * Math.sin(a)]; g += ln([0, 0], E, strong(COL.hl)) + dot([0, 0]); g += beyond(E, lab("r", r), COL.hl, 800); }
  } else if(s.kind === "quarter" || s.kind === "three" || s.kind === "sector"){
    const edge = shp.straights[0];
    const cen = s.kind === "quarter" ? [r * .42, r * .42] : s.kind === "three" ? [r * .5, r * .5] : (s.th > 180 ? [0, -r * .3] : [0, r * .6]);
    g += ln(edge[0], edge[1], strong(COL.hl));
    g += s.kind === "three" ? beyond(edge[1], lab("r", r), COL.hl, 800) : outside(edge[0], edge[1], cen, lab("r", r), COL.hl, 800);
    const O = S([0, 0]), m = Math.min(12, F.sc * r * .13);
    if(s.kind === "sector"){
      const a0 = 90 - s.th / 2, a1 = 90 + s.th / 2, rr = Math.min(r * .22, 26 / F.sc);
      g += `<polyline points="${pts(arcPts(0, 0, rr, a0, a1, 24))}" fill="none" stroke="${COL.edge}" stroke-width="1.6"/>`;
      g += textAt(S([0, (s.th > 180 ? -1 : 1) * (rr + o.fs * .8 / F.sc)]), s.th + "°", COL.lab, 800);
    } else {
      g += `<polyline points="${(O[0] + m).toFixed(1)},${O[1].toFixed(1)} ${(O[0] + m).toFixed(1)},${(O[1] - m).toFixed(1)} ${O[0].toFixed(1)},${(O[1] - m).toFixed(1)}" fill="none" stroke="${COL.edge}" stroke-width="1.6"/>`;
    }
  } else if(s.kind === "stadium"){
    const h = s.L / 2;
    g += outside([-h, r], [h, r], [0, 0], fmt(s.L) + U, COL.lab, 800);
    g += outside([-h, -r], [-h, r], [-h - r, 0], fmt(2 * r) + U, COL.dia, 800);
  }
  return g;
}
/* ONE part of a circle, highlighted */
function partSVG(f, o){
  const at = (a, rad) => [rad * Math.cos(a * PI / 180), rad * Math.sin(a * PI / 180)];
  const m = o.at == null ? 40 : o.at;
  const bb = [-1.35, -1.25, 1.35, 1.25];
  const F = frame(Object.assign({}, o), bb, []), { S, pts, ln, dot } = F;
  let g = `<polygon points="${pts(arcPts(0, 0, 1, 0, 360, 120))}" fill="rgba(22,163,74,.10)" stroke="${COL.edge}" stroke-width="2.4"/>`;
  const feat = `stroke="${COL.arc}" stroke-width="6" stroke-linecap="round" class="glow"`;
  if(f === "radius") g += ln([0, 0], at(m, 1), feat) + dot(at(m, 1), 4, COL.arc);
  else if(f === "diameter") g += ln(at(m + 180, 1), at(m, 1), feat) + dot(at(m, 1), 4, COL.arc) + dot(at(m + 180, 1), 4, COL.arc);
  else if(f === "chord"){ g += ln(at(m - 55, 1), at(m + 55, 1), feat); }
  else if(f === "arc") g += `<polyline points="${pts(arcPts(0, 0, 1, m - 40, m + 40, 40))}" fill="none" ${feat}/>`;
  else if(f === "circumference") g += `<polyline points="${pts(arcPts(0, 0, 1, 0, 360, 120))}" fill="none" ${feat}/>`;
  else if(f === "sector") g += `<polygon points="${pts([[0, 0]].concat(arcPts(0, 0, 1, m - 35, m + 35, 40)))}" fill="${COL.fill2}" stroke="${COL.arc}" stroke-width="3" class="glow"/>`;
  else if(f === "segment") g += `<polygon points="${pts(arcPts(0, 0, 1, m - 60, m + 60, 50))}" fill="${COL.fill2}" stroke="${COL.arc}" stroke-width="3" class="glow"/>`;
  else if(f === "tangent"){ const T = at(m, 1), u = [-Math.sin(m * PI / 180), Math.cos(m * PI / 180)]; g += ln([T[0] + u[0] * .9, T[1] + u[1] * .9], [T[0] - u[0] * .9, T[1] - u[1] * .9], feat) + dot(T, 4.5, COL.arc); }
  if(f === "centre") g += `<circle cx="${S([0, 0])[0].toFixed(1)}" cy="${S([0, 0])[1].toFixed(1)}" r="9" fill="${COL.arc}" class="glow"/>`;
  else g += dot([0, 0], 3.2);
  return g;
}

/* =====================================================================
   QUESTIONS
   ===================================================================== */
function base(level, o){
  return Object.assign({ level, model:null, diag:null, mStep:0, roll:0, wrapK:0, unit:"cm", settled:false, correct:false, q:"", ask:"", working:"" }, o || {});
}
function step(t, o){ return Object.assign({ t, first:null, last:false, vals:[], marks:null, fixText:null, sel:null, nudges:0 }, o); }
/* a typed answer: dec (rounded), whole (with a tolerance), pi (exact c + kπ) */
const fDec = (lab, ans, dp, unit, o) => Object.assign({ lab, mode:"dec", ans, dp, unit }, o || {});
const fWhole = (lab, ans, unit, o) => Object.assign({ lab, mode:"whole", ans, unit, tol:0 }, o || {});
const fPi = (lab, c, k, unit) => ({ lab, mode:"pi", c, k, unit });
let USED = new Set();
function uniq(tag, make){ for(let t = 0; t < 200; t++){ const v = make(); const key = tag + ":" + JSON.stringify(v); if(!USED.has(key) || t > 150){ USED.add(key); return v; } } return make(); }
const dec1 = (lo, hi) => R(lo * 10, hi * 10) / 10;
const notWhole = v => Math.abs(v - Math.round(v)) > 1e-9;
const piWord = it => it.level === "sweet" ? "Use π ≈ 3.14." : "Use the π button on the calculator.";

/* --- parts of a circle --- */
const PART_INFO = {
  centre:"The centre is the point in the middle, the same distance from every point on the circle.",
  radius:"A radius joins the centre to the circle.",
  diameter:"A diameter goes from one side to the other THROUGH the centre. It is two radii long.",
  chord:"A chord joins two points on the circle. It does not have to go through the centre.",
  arc:"An arc is part of the circle itself — a piece of the curve.",
  circumference:"The circumference is the whole way round the circle: its perimeter.",
  sector:"A sector is cut off by two radii and an arc, like a slice of pizza.",
  segment:"A segment is cut off by a chord and an arc.",
  tangent:"A tangent touches the circle at exactly one point."
};
function qPart(level, f, pool){
  const it = base(level, { diag:{ part:f, at:pick([30, 40, 50, 140, 210, 320]) } });
  it.q = "What is the highlighted part of the circle called?";
  const others = shuffle(pool.filter(x => x !== f && !(f === "radius" && x === "centre"))).slice(0, 3);
  const opts = shuffle([f].concat(others)).map(x => ({ h:x[0].toUpperCase() + x.slice(1), ok:x === f }));
  it.steps = [ step("mc", { cat:"c-parts", opts, why:() => PART_INFO[f] }) ];
  return it;
}
function qRelate(level, dir){
  const v = uniq("rel", () => R(3, level === "sweet" ? 12 : 30));
  const it = base(level, { diag:{ kind:"circle", r:dir === "r2d" ? v : v / 2, show:dir === "r2d" ? "r" : "d" } });
  if(dir === "r2d"){
    it.q = `The radius of this circle is ${eqS(v + " cm")}. What is its diameter?`;
    it.steps = [ step("num", { cat:"c-relate", fields:[ fWhole("d =", 2 * v, "cm") ], why:() => `The diameter is two radii: ${eqS(`2 ${X} ${v} = ${2 * v}`)} cm.` }) ];
  } else {
    const d = 2 * v;
    it.diag.r = v;
    it.q = `The diameter of this circle is ${eqS(d + " cm")}. What is its radius?`;
    it.steps = [ step("num", { cat:"c-relate", fields:[ fWhole("r =", v, "cm") ], why:() => `The radius is half the diameter: ${eqS(`${d} ÷ 2 = ${v}`)} cm.` }) ];
  }
  return it;
}
/* --- the model's own questions --- */
function qWrap(level){
  const d = uniq("wrap", () => R(4, 10));
  const it = base(level, { model:"roll", method:"wrap", diag:{ kind:"circle", r:d / 2, show:"d" } });
  it.q = "Wind diameters around the circle, one after another. How many fit around the circumference?";
  const opts = shuffle([ { h:"A bit more than 3", ok:true }, { h:"Exactly 3", ok:false }, { h:"Exactly 4", ok:false }, { h:"A bit less than 3", ok:false } ]);
  it.steps = [ step("mc", { cat:"c-pi", opts, why:() => "Three diameters fit and leave a small gap: the circumference is a bit more than 3 diameters. That number is π ≈ 3.14." }) ];
  return it;
}
function qRatio(level){
  const it = base(level, { model:"roll", method:"wrap", diag:{ kind:"circle", r:uniq("ratio", () => R(3, 9)), show:"d" } });
  it.q = "For any circle, the circumference ÷ the diameter is…";
  const opts = shuffle([ { h:"π, about 3.14 — the same for every circle", ok:true }, { h:"2, because the diameter is two radii", ok:false },
    { h:"Bigger for a bigger circle", ok:false }, { h:"Exactly 3", ok:false } ]);
  it.steps = [ step("mc", { cat:"c-pi", opts, why:() => "Every circle's circumference is π diameters, so C ÷ d = π ≈ 3.14, whatever the size. Wrap it in the panel: three diameters and a bit." }) ];
  return it;
}
function qRoll(level){
  const d = uniq("roll", () => R(4, 9));
  const it = base(level, { model:"roll", diag:{ kind:"circle", r:d / 2, show:"d" } });
  it.q = `This circle has a diameter of ${eqS(d + " cm")}. Roll it along the ruler for one full turn. About how far does it roll, to the nearest centimetre?`;
  it.steps = [ step("num", { cat:"c-roll", fields:[ fWhole("About", Math.round(PI * d), "cm", { tol:1 }) ],
    why:() => `One full turn rolls out the circumference: ${eqS(`π ${X} ${d} ≈ ${fx(PI * d, 1)}`)} cm, so about ${Math.round(PI * d)} cm.` }) ];
  return it;
}
/* --- circumference --- */
function circWhy(it, d, fromR){
  const pre = fromR ? `Double the radius first: ${eqS(`d = 2 ${X} ${fmt(d / 2)} = ${fmt(d)}`)} cm. ` : "";
  if(it.level === "sweet") return pre + `${eqS(`C = 3.14 ${X} ${fmt(d)} = ${fmt(3.14 * d)}`)} cm.`;
  return pre + `${eqS(`C = π ${X} ${fmt(d)} = ${(PI * d).toFixed(4)}…`)} ≈ ${eqS(fx(PI * d, it.dp))} cm (${dpWords(it.dp)}).`;
}
function circField(it, d){
  if(it.level === "sweet") return fDec("C =", 3.14 * d, 2, "cm", { accept:[rnd(PI * d, 2)], note:`The π button gives ${fx(PI * d, 2)} — that is fine here too.` });
  if(it.level === "mild") return fDec("C =", PI * d, 1, "cm", { accept:[rnd(3.14 * d, 1)], note:`That matches π ≈ 3.14. The π button gives ${fx(PI * d, 1)}.` });
  return fDec("C =", PI * d, it.dp, "cm", { nudge314:3.14 * d });
}
function qCirc(level, src, o){
  o = o || {};
  const it = base(level, { dp:level === "mild" ? 1 : 2, model:level === "sweet" || level === "mild" ? "roll" : null });
  let d;
  if(level === "sweet") d = src === "r" ? 2 * uniq("cr", () => R(2, 6)) : uniq("cd", () => R(3, 12));
  else if(level === "mild") d = src === "r" ? 2 * uniq("cr", () => R(3, 14)) : uniq("cd", () => R(5, 24));
  else d = src === "r" ? 2 * uniq("cr", () => { const v = dec1(2, 15); return notWhole(v) ? v : v + .3; }) : uniq("cd", () => { const v = dec1(4, 30); return notWhole(v) ? v : v + .6; });
  it.diag = { kind:"circle", r:d / 2, show:src };
  const len = src === "r" ? `radius ${eqS(fmt(d / 2) + " cm")}` : `diameter ${eqS(fmt(d) + " cm")}`;
  const round = level === "sweet" ? "" : ` Round ${dpWords(it.dp)}.`;
  it.q = `Find the circumference of a circle with ${len}. ${piWord(it)}${round}`;
  it.steps = [ step("num", { cat:src === "r" ? "c-circ-r" : "c-circ", fields:[ circField(it, d) ], why:() => circWhy(it, d, src === "r") }) ];
  return it;
}
function qExact(level, src){
  const it = base(level, { model:level === "mild" ? "roll" : null });
  let d;
  if(level === "medium") d = src === "r" ? 2 * uniq("er", () => R(3, 15) + .5) : uniq("ed", () => R(5, 40));
  else d = src === "r" ? 2 * uniq("er", () => R(2, 12)) : uniq("ed", () => R(3, 20));
  it.diag = { kind:"circle", r:d / 2, show:src };
  const len = src === "r" ? `radius ${eqS(fmt(d / 2) + " cm")}` : `diameter ${eqS(fmt(d) + " cm")}`;
  it.q = `Find the circumference of a circle with ${len}. Give your answer in terms of π.`;
  it.steps = [ step("num", { cat:"c-exact", fields:[ fPi("C =", 0, d, "cm") ],
    why:() => (src === "r" ? `${eqS(`C = 2 ${X} π ${X} ${fmt(d / 2)}`)} = ` : `${eqS(`C = π ${X} ${fmt(d)}`)} = `) + `${eqS(piK(d))} cm. Leave π as it is — no rounding.` }) ];
  it.piHelp = true;
  return it;
}
function qBack(level, ask, exact){
  const it = base(level);
  const d = ask === "r" ? uniq("bd", () => R(4, 30)) : uniq("bd", () => R(5, 40));
  it.diag = { kind:"circle", r:d / 2, show:"d", missing:true };
  if(exact){
    it.q = `A circle has a circumference of ${eqS(piK(d) + " cm")}. What is its ${ask === "r" ? "radius" : "diameter"}?`;
    it.steps = [ step("num", { cat:"c-back", fields:[ ask === "r" ? fDec("r =", d / 2, 1, "cm") : fWhole("d =", d, "cm") ],
      why:() => `C = π ${X} d, so ${eqS(`d = ${piK(d)} ÷ π = ${d}`)} cm` + (ask === "r" ? `, and the radius is ${eqS(`${d} ÷ 2 = ${fmt(d / 2)}`)} cm.` : ".") }) ];
    return it;
  }
  const C = fx(PI * d, 2);
  it.q = `A circle has a circumference of ${eqS(C + " cm")}. Find its ${ask === "r" ? "radius" : "diameter"}` + (ask === "r" ? (d % 2 ? ", to 1 decimal place." : ".") : ", to the nearest centimetre.");
  it.steps = [ step("num", { cat:"c-back", fields:[ ask === "r" ? fDec("r =", d / 2, 1, "cm") : fWhole("d =", d, "cm") ],
    why:() => `C = π ${X} d, so divide by π: ${eqS(`d = ${C} ÷ π ≈ ${(+C / PI).toFixed(3)}`)}, about ${d} cm` + (ask === "r" ? `. Halve it: ${eqS(`r = ${d} ÷ 2 = ${fmt(d / 2)}`)} cm.` : ".") }) ];
  return it;
}
function qTurns(level){
  const d = uniq("turns", () => pick([50, 55, 60, 64, 66, 70])), n = pick([10, 20, 25, 50, 100]);
  const it = base(level, { diag:{ kind:"circle", r:d / 2, show:"d" } });
  const m = PI * d * n / 100;
  it.q = `A bike wheel has a diameter of ${eqS(d + " cm")}. How far does the bike travel in ${eqS(n)} full turns of the wheel? Give your answer in metres, to 1 decimal place.`;
  it.steps = [ step("num", { cat:"c-context", fields:[ fDec("Distance =", m, 1, "m", { nudge314:3.14 * d * n / 100, cm:PI * d * n }) ],
    why:() => `One turn is ${eqS(`π ${X} ${d} ≈ ${fx(PI * d, 2)}`)} cm. ${n} turns: ${eqS(`${n} ${X} π ${X} ${d} ≈ ${fx(PI * d * n, 1)}`)} cm. 100 cm = 1 m, so ${eqS(`≈ ${fx(m, 1)}`)} m.` }) ];
  return it;
}
function qWheelBack(level){
  const d = uniq("wb", () => R(40, 75)), C = fx(PI * d, 1);
  const it = base(level, { diag:{ kind:"circle", r:d / 2, show:"d", missing:true } });
  it.q = `A wheel rolls ${eqS(C + " cm")} in one full turn. What is the diameter of the wheel, to the nearest centimetre?`;
  it.steps = [ step("num", { cat:"c-back", fields:[ fWhole("d =", d, "cm") ], why:() => `One turn rolls out the circumference, so ${eqS(`d = ${C} ÷ π ≈ ${(+C / PI).toFixed(2)}`)}, about ${d} cm.` }) ];
  return it;
}
const NAMES = ["Mia","Sam","Noah","Zara","Kai","Lily","Jai","Ava","Leo","Ruby","Omar","Tia"];
function qMistake(level, kind){
  const name = pick(NAMES), it = base(level);
  let opts, why;
  if(kind === "rad"){
    const r = uniq("mr", () => R(3, 12));
    it.diag = { kind:"circle", r, show:"r" };
    it.q = `${name} found the circumference of a circle with radius ${eqS(r + " cm")}:`;
    it.working = `C = π ${X} ${r} ≈ ${fx(PI * r, 1)} cm`;
    it.ask = `What did ${name} do wrong?`;
    opts = [ { h:"Used the radius instead of the diameter", ok:true }, { h:"Should have used πr²", ok:false }, { h:"Should have halved it", ok:false }, { h:"Nothing — it is right", ok:false } ];
    why = `C = π ${X} d and the diameter is ${eqS(`2 ${X} ${r} = ${2 * r}`)} cm, so ${eqS(`C = π ${X} ${2 * r} ≈ ${fx(PI * 2 * r, 1)}`)} cm.`;
  } else if(kind === "area"){
    const r = uniq("ma", () => R(3, 12));
    it.diag = { kind:"circle", r, show:"r" };
    it.q = `${name} found the circumference of a circle with radius ${eqS(r + " cm")}:`;
    it.working = `C = π ${X} ${r}² ≈ ${fx(PI * r * r, 1)} cm`;
    it.ask = `What did ${name} do wrong?`;
    opts = [ { h:"Used πr², which is the area, not the distance around", ok:true }, { h:"Used the diameter instead of the radius", ok:false }, { h:"Forgot to square π", ok:false }, { h:"Nothing — it is right", ok:false } ];
    why = `The circumference is ${eqS(`2 ${X} π ${X} ${r} ≈ ${fx(2 * PI * r, 1)}`)} cm. πr² is the area inside.`;
  } else if(kind === "dbl"){
    const d = uniq("md", () => R(6, 24));
    it.diag = { kind:"circle", r:d / 2, show:"d" };
    it.q = `${name} found the circumference of a circle with diameter ${eqS(d + " cm")}:`;
    it.working = `C = 2 ${X} π ${X} ${d} ≈ ${fx(2 * PI * d, 1)} cm`;
    it.ask = `What did ${name} do wrong?`;
    opts = [ { h:"Doubled the diameter — C = 2πr uses the radius", ok:true }, { h:"Should have halved π", ok:false }, { h:"Should have squared the diameter", ok:false }, { h:"Nothing — it is right", ok:false } ];
    why = `With the diameter it is just ${eqS(`C = π ${X} ${d} ≈ ${fx(PI * d, 1)}`)} cm.`;
  } else if(kind === "semi"){
    const d = uniq("ms", () => R(6, 20));
    it.diag = { kind:"semi", r:d / 2, show:"d" }; it.model = "walk";
    it.q = `${name} found the perimeter of this semicircle:`;
    it.working = `P = ½ ${X} π ${X} ${d} ≈ ${fx(PI * d / 2, 1)} cm`;
    it.ask = `What did ${name} do wrong?`;
    opts = [ { h:"Left out the straight edge, the diameter", ok:true }, { h:"Should not have halved it", ok:false }, { h:"Used the diameter instead of the radius", ok:false }, { h:"Nothing — it is right", ok:false } ];
    why = `That is only the curved part. Add the diameter: ${eqS(`${fx(PI * d / 2, 2)} + ${d} ≈ ${fx(PI * d / 2 + d, 1)}`)} cm.`;
  } else {
    const r = uniq("mq", () => R(4, 14));
    it.diag = { kind:"quarter", r, show:"r" }; it.model = "walk";
    it.q = `${name} found the perimeter of this quadrant:`;
    it.working = `P = ¼ ${X} 2 ${X} π ${X} ${r} + ${r} ≈ ${fx(PI * r / 2 + r, 1)} cm`;
    it.ask = `What did ${name} do wrong?`;
    opts = [ { h:"Added only one radius — a quadrant has two straight edges", ok:true }, { h:"Should have used ½, not ¼", ok:false }, { h:"Should have used πr²", ok:false }, { h:"Nothing — it is right", ok:false } ];
    why = `Curved part ${eqS(`¼ ${X} 2 ${X} π ${X} ${r} ≈ ${fx(PI * r / 2, 2)}`)}, plus two radii, ${eqS(`2 ${X} ${r} = ${2 * r}`)}: about ${eqS(fx(PI * r / 2 + 2 * r, 1))} cm.`;
  }
  it.steps = [ step("mc", { cat:"c-mistake", opts:shuffle(opts), why:() => why }) ];
  return it;
}
/* --- Spicy: arcs and the perimeter of parts of a circle --- */
const FR = { semi:{ v:.5, t:"½", name:"semicircle" }, quarter:{ v:.25, t:"¼", name:"quadrant" }, three:{ v:.75, t:"¾", name:"three-quarter circle" } };
const frOf = s => s.kind === "sector" ? { v:s.th / 360, t:`${s.th}/360`, name:`sector with an angle of ${s.th}°` } : FR[s.kind];
function qPerim(level, kind, o){
  o = o || {};
  const th = kind === "sector" ? pick([40, 60, 72, 80, 100, 120, 135, 150, 240]) : 0;
  const r = uniq("p" + kind, () => kind === "semi" && o.d ? R(3, 10) : R(3, 15));
  const s = { kind, r, th, show:kind === "semi" ? "d" : "r" };
  const fr = frOf(s), d = 2 * r, curve = fr.v * PI * d, straight = 2 * r;
  const it = base(level, { model:"walk", diag:s });
  const what = o.arc ? "the length of the curved edge (the arc)" : "the perimeter";
  const shapeWord = kind === "semi" ? `a semicircle with diameter ${eqS(d + " cm")}` : kind === "sector" ? `a sector with radius ${eqS(r + " cm")} and an angle of ${eqS(th + "°")}` : `a ${fr.name} with radius ${eqS(r + " cm")}`;
  it.q = `Find ${what} of ${shapeWord}.` + (o.exact ? " Give your answer in terms of π." : " Use the π button. Round to 1 decimal place.");
  const cWork = `${fr.t} ${X} π ${X} ${d}`;
  const sWord = kind === "semi" ? `the diameter, ${d}` : `two radii, ${eqS(`2 ${X} ${r} = ${straight}`)}`;
  let field, why;
  if(o.arc){
    field = o.exact ? fPi("Arc =", 0, fr.v * d, "cm") : fDec("Arc =", curve, 1, "cm", { nudge314:fr.v * 3.14 * d });
    why = `The arc is ${fr.t} of the circumference: ${eqS(`${cWork} = ${o.exact ? piK(fr.v * d) : "≈ " + fx(curve, 2)}`)} cm.`;
  } else {
    field = o.exact ? fPi("P =", straight, fr.v * d, "cm") : fDec("P =", curve + straight, 1, "cm", { nudge314:fr.v * 3.14 * d + straight });
    why = `Curved part: ${eqS(`${cWork} ${o.exact ? "= " + piK(fr.v * d) : "≈ " + fx(curve, 2)}`)} cm. Straight edges: ${sWord} cm. ` +
      `Perimeter ${eqS(o.exact ? `= ${exactT(straight, fr.v * d)}` : `≈ ${fx(curve, 2)} + ${straight} ≈ ${fx(curve + straight, 1)}`)} cm.`;
  }
  it.steps = [ step("num", { cat:o.arc ? "c-arc" : "c-perim", fields:[ field ], why:() => why }) ];
  if(o.exact) it.piHelp = true;
  return it;
}
function qStadium(level){
  const r = uniq("st", () => R(4, 12)), Lh = uniq("stL", () => R(r + 4, 3 * r + 8));
  const it = base(level, { model:"walk", diag:{ kind:"stadium", r, L:Lh } });
  const P = 2 * Lh + PI * 2 * r;
  it.q = `A running track is two straights joined by two semicircles. Find the distance once around it. Use the π button. Round to 1 decimal place.`;
  it.steps = [ step("num", { cat:"c-perim", fields:[ fDec("P =", P, 1, "cm", { nudge314:2 * Lh + 3.14 * 2 * r }) ],
    why:() => `The two semicircles make one whole circle of diameter ${2 * r}: ${eqS(`π ${X} ${2 * r} ≈ ${fx(PI * 2 * r, 2)}`)} cm. Add the two straights, ${eqS(`2 ${X} ${Lh} = ${2 * Lh}`)} cm: ${eqS(`≈ ${fx(P, 1)}`)} cm. The dotted joins are not part of the edge.` }) ];
  return it;
}

/* ---------------------------------------------------------- the four papers */
const LEVELS = {
  sweet:  { name:"Sweet",  ico:"\u{1F36C}", d:"Name the parts of a circle, wrap and roll a circle, and find circumferences with π ≈ 3.14. A circle to play with sits beside the questions." },
  mild:   { name:"Mild",   ico:"\u{1F343}", d:"Radius or diameter? Use the π button and round to 1 decimal place, or leave π in the answer. The circle to play with is still there." },
  medium: { name:"Medium", ico:"\u{1F336}️", d:"No model. Decimal lengths to 2 decimal places, working backwards from the circumference, wheels that turn many times, and a mistake to spot." },
  spicy:  { name:"Spicy",  ico:"\u{1F525}", d:"Arcs, and the perimeter of semicircles, quadrants, sectors and a running track: the curved part PLUS the straight edges." }
};
const ORDER = ["sweet","mild","medium","spicy"];
const PARTS_SWEET = ["centre","radius","diameter","circumference","chord"];
const PARTS_MILD = ["radius","diameter","chord","arc","sector","segment","tangent"];
function buildPaper(level){
  USED = new Set();
  const L0 = level;
  if(level === "sweet"){
    const pp = shuffle(PARTS_SWEET);
    return [ qPart(L0, pp[0], PARTS_SWEET), qRelate(L0, "r2d"), qWrap(L0), qCirc(L0, "d"), qPart(L0, pp[1], PARTS_SWEET),
             qRoll(L0), qCirc(L0, "d"), qRelate(L0, "d2r"), qCirc(L0, "r"), qCirc(L0, "d") ];
  }
  if(level === "mild"){
    const pp = shuffle(["chord","arc","sector","segment","tangent"]);
    return [ qCirc(L0, "d"), qPart(L0, pp[0], PARTS_MILD), qCirc(L0, "r"), qExact(L0, "d"), qRatio(L0),
             qCirc(L0, "r"), qExact(L0, "r"), qMistake(L0, "rad"), qCirc(L0, "d"), qPart(L0, pp[1], PARTS_MILD) ];
  }
  if(level === "medium") return [ qCirc(L0, "d"), qCirc(L0, "r"), qBack(L0, "d"), qExact(L0, "r"), qTurns(L0),
    qMistake(L0, pick(["area", "dbl"])), qBack(L0, "r"), qCirc(L0, "d"), qWheelBack(L0), qBack(L0, "r", true) ];
  return [ qPerim(L0, "semi", { arc:true }), qPerim(L0, "semi", { d:true }), qPerim(L0, "quarter"), qPerim(L0, "quarter", { arc:true, exact:true }),
    qPerim(L0, "sector"), qPerim(L0, "semi", { exact:true, d:true }), qMistake(L0, pick(["semi", "quart"])), qPerim(L0, "three"),
    qPerim(L0, "sector"), qStadium(L0) ];
}

/* =====================================================================
   MARKING
   ===================================================================== */
const UNIT_RX = /\s*(cm|mm|km|m)\s*$/i;
function num(raw){
  let s = String(raw == null ? "" : raw).trim().toLowerCase().replace(UNIT_RX, "").replace(/,/g, "").replace(/\s+/g, " ");
  if(!s) return NaN;
  s = s.replace(/½/g, " 1/2").replace(/¼/g, " 1/4").replace(/¾/g, " 3/4").trim();
  let m;
  if((m = s.match(/^(-?\d+) (\d+)\/(\d+)$/))) return +m[3] ? +m[1] + m[2] / m[3] : NaN;
  if((m = s.match(/^(-?\d*\.?\d+)\/(\d*\.?\d+)$/))) return +m[2] ? m[1] / m[2] : NaN;
  if(/^-?\d*\.?\d+$/.test(s)) return parseFloat(s);
  return NaN;
}
const hasPi = raw => /π|pi/i.test(String(raw || ""));
const dpOf = raw => { const m = String(raw).replace(UNIT_RX, "").match(/\.(\d+)/); return m ? m[1].length : 0; };
/* an exact answer c + kπ: "8π", "8pi", "10 + 5π", "5π+10", "π" — any order, × optional */
function piIn(raw){
  let s = String(raw == null ? "" : raw).toLowerCase().replace(UNIT_RX, "").replace(/pi/g, "π").replace(/\s+/g, "").replace(/[×*·]/g, "").replace(/−/g, "-");
  if(!s) return null;
  if(!/^[-+]?[0-9.π\/+\-]+$/.test(s)) return null;
  const terms = s.match(/[+-]?[^+-]+/g); if(!terms) return null;
  let c = 0, k = 0;
  for(const t0 of terms){
    let sign = 1, t = t0;
    if(t[0] === "+") t = t.slice(1); else if(t[0] === "-"){ sign = -1; t = t.slice(1); }
    if(t.includes("π")){
      const parts = t.split("π"); if(parts.length !== 2) return null;
      const co = (parts[0] + parts[1]).replace(/^\//, "1/");
      let v = co === "" ? 1 : num(co);
      if(parts[1].startsWith("/")){ v = (parts[0] === "" ? 1 : num(parts[0])) / num(parts[1].slice(1)); }
      if(isNaN(v)) return null;
      k += sign * v;
    } else { const v = num(t); if(isNaN(v)) return null; c += sign * v; }
  }
  return { c, k };
}
const close = (a, b, e) => Math.abs(a - b) < (e || 1e-6);
const empty = s => String(s == null ? "" : s).trim() === "";
function markField(f, raw){
  if(empty(raw)) return { invalid:"Type your answer first." };
  if(f.mode === "pi"){
    const p = piIn(raw);
    if(!hasPi(raw)){
      const v = num(raw);
      if(!isNaN(v) && Math.abs(v - (f.c + f.k * PI)) < .06 * Math.max(1, f.k)) return { nudge:`Right size — but leave π in your answer, like ${exactT(f.c, f.k)}. No rounding.` };
      if(isNaN(v)) return { invalid:"Type your answer with π in it, like 8π. Use the π button beside the box." };
    }
    if(!p) return { invalid:"Type it like 8π or 10 + 5π." };
    return { ok:close(p.c, f.c, 1e-9) && close(p.k, f.k, 1e-9) };
  }
  if(hasPi(raw)) return { nudge:"Give it as a number: work it out on the calculator, then round." };
  const v = num(raw);
  if(isNaN(v)) return { invalid:"Type a number, like 25.1." };
  if(f.mode === "whole") return { ok:Math.abs(v - f.ans) <= f.tol + 1e-9 };
  const want = rnd(f.ans, f.dp);
  if(close(v, want)) return { ok:true };
  if((f.accept || []).some(a => close(v, rnd(a, f.dp)))) return { ok:true, note:f.note };
  if(f.nudge314 != null && (close(v, rnd(f.nudge314, f.dp)) || close(v, f.nudge314, 1e-6)) && !close(v, want)) return { nudge:"That is the answer with π ≈ 3.14. Use the π button on the calculator for this one." };
  if(dpOf(raw) > f.dp && Math.abs(v - f.ans) < .5 * Math.pow(10, -f.dp) + 1e-9) return { nudge:`Nearly — round it ${dpWords(f.dp)}.` };
  if(f.cm != null && (close(v, rnd(f.cm, 1)) || Math.abs(v - f.cm) < .5)) return { nudge:"That is in centimetres. The question asks for metres: 100 cm = 1 m." };
  return { ok:false };
}
function markStep(it, s){
  if(s.t === "num"){
    const res = s.fields.map((f, i) => markField(f, s.vals[i]));
    const inv = res.find(r => r.invalid); if(inv) return { invalid:inv.invalid };
    const nud = res.find(r => r.nudge); if(nud) return { nudge:nud.nudge };
    const marks = res.map(r => !!r.ok), ok = marks.every(Boolean);
    return { ok, marks, note:res.map(r => r.note).filter(Boolean)[0] || null, fix:ok ? null : s.why() };
  }
  if(s.sel == null) return { invalid:"Choose an answer first." };
  const ok = !!s.opts[s.sel].ok;
  return { ok, marks:s.opts.map((o, i) => i === s.sel ? ok : null), fix:ok ? null : s.why() };
}

/* =====================================================================
   THE CARD — one question, one answer
   ===================================================================== */
const S = { levelKey:null, items:[], i:0, method:"roll", unit:"cm" };
const cur = () => S.items[S.i];
const lv = () => LEVELS[S.levelKey];
const stacked = () => window.innerWidth <= 980;
let lastInput = null;
function setPrompt(msg, kind){ const f = $("fb"); if(!f) return; f.className = "fb" + (kind ? " " + kind : ""); f.innerHTML = msg; }
function feedback(it){
  const s = it.steps[0];
  if(s.first === null){
    if(s.nudgeText) return setPrompt(s.nudgeText, "warn");
    if(it.model) return setPrompt(`<span class="hIco" aria-hidden="true">${stacked() ? "↓" : "→"}</span><span>${it.model === "walk" ? "Walk round the edge if it helps" : it.method === "wrap" ? "Wrap the circle if it helps" : "Roll the circle if it helps"}</span>`, "hint");
    return setPrompt("", "");
  }
  if(s.skipped) return setPrompt(`<b>Skipped.</b> ${s.why()}`, "bad");
  if(s.first) return setPrompt(`<b>✓ Right first time!</b>${s.note ? ` <span class="noteT">${s.note}</span>` : ""}`, "good");
  if(s.last) return setPrompt(`<b>✓ Fixed — well done.</b>`, "fixed");
  if(s.nudgeText) return setPrompt(s.nudgeText, "warn");
  setPrompt(`<b>Not quite.</b> ${s.fixText || s.why()}`, "bad");
}
function answerHTML(it, s){
  const locked = s.last || s.skipped;
  if(s.t === "num") return `<div class="answers">` + s.fields.map((f, i) => {
    const m = s.marks ? (s.marks[i] ? " right" : " wrong") : "", v = s.vals[i] == null ? "" : s.vals[i];
    const piBtn = f.mode === "pi" && !locked ? `<button class="piIns" type="button" data-pi="${i}" title="Type π" aria-label="Type π">π</button>` : "";
    const ph = f.mode === "pi" ? ' placeholder="e.g. 8π"' : "";
    return `<label class="ansRow"><span class="lab">${f.lab}</span><input class="cell ans${f.mode === "pi" ? " piCell" : ""}${m}" data-i="${i}" inputmode="${f.mode === "pi" ? "text" : "decimal"}" autocomplete="off" value="${esc(v)}"${ph}${locked ? " readonly" : ""} aria-label="${esc(f.lab)} in ${f.unit}">${piBtn}<span class="unit">${f.unit}</span></label>`;
  }).join("") + `</div>`;
  return `<div class="mcList">` + s.opts.map((o, i) => {
    const st = s.marks && s.marks[i] != null ? (s.marks[i] ? " right" : " wrong") : "";
    const show = locked && o.ok ? " right" : "";
    return `<button class="mcOpt${s.sel === i ? " on" : ""}${st || show}" type="button" data-opt="${i}"${locked ? " disabled" : ""}><span class="key">${"ABCD"[i]}</span><span>${o.h}</span></button>`;
  }).join("") + `</div>`;
}
const CALC_ICO = `<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><rect x="4.5" y="2.5" width="15" height="19" rx="2.5" fill="none" stroke="currentColor" stroke-width="2"/><rect x="7.5" y="5.5" width="9" height="4" rx="1" fill="currentColor"/><circle cx="8.6" cy="13.2" r="1.25" fill="currentColor"/><circle cx="12" cy="13.2" r="1.25" fill="currentColor"/><circle cx="15.4" cy="13.2" r="1.25" fill="currentColor"/><circle cx="8.6" cy="17.2" r="1.25" fill="currentColor"/><circle cx="12" cy="17.2" r="1.25" fill="currentColor"/><circle cx="15.4" cy="17.2" r="1.25" fill="currentColor"/></svg>`;
function paint(){
  const it = cur(); if(!it) return;
  $("qCounter").textContent = `Question ${S.i + 1} / ${S.items.length}`;
  $("progressFill").style.width = (S.items.filter(x => x.settled).length / S.items.length * 100) + "%";
  const s = it.steps[0];
  let h = `<div class="qBody">`;
  if(it.q) h += `<div class="qText">${it.q}</div>`;
  if(it.working) h += `<div class="working">${eqS(it.working)}</div>`;
  if(it.ask) h += `<div class="qText">${it.ask}</div>`;
  h += answerHTML(it, s);
  h += `<div class="checkRow">` + (s.last || s.skipped ? "" : `<button class="checkBtn" type="button" data-check="0">${s.first === null ? "Check" : "Check again"}</button>`)
    + (s.t === "num" && !(s.last || s.skipped) ? `<button class="calcInline" type="button" data-calc title="Open the calculator">${CALC_ICO}<span>Calculator</span></button>` : "") + `</div>`;
  h += `<div class="fb" id="fb" aria-live="polite"></div></div>`;
  $("qCard").innerHTML = h;
  feedback(it);
  bindCard();
  drawBoard();
  if(fitBoard()) drawBoard();
  $("prevBtn").disabled = S.i === 0;
  $("nextBtn").innerHTML = S.i === S.items.length - 1 ? "Finish →" : "Next →";
  $("nextBtn").classList.toggle("ready", !!it.settled);
  Calc.paint();
}
function bindCard(){
  const card = $("qCard"), it = cur(), s = it.steps[0];
  lastInput = card.querySelector("input[data-i]:not([readonly])");
  card.querySelectorAll("input[data-i]").forEach(inp => {
    inp.addEventListener("focus", () => { lastInput = inp; });
    inp.addEventListener("input", () => { s.vals[+inp.dataset.i] = inp.value; inp.classList.remove("right", "wrong"); });
    inp.addEventListener("keydown", e => {
      if(e.key !== "Enter") return;
      e.preventDefault();
      if(s.last || s.skipped){ next(); return; }
      check();
    });
  });
  card.querySelectorAll("[data-pi]").forEach(b => b.addEventListener("mousedown", e => e.preventDefault()));
  card.querySelectorAll("[data-pi]").forEach(b => b.addEventListener("click", () => {
    const inp = card.querySelector(`input[data-i="${b.dataset.pi}"]`); if(!inp) return;
    insertAt(inp, "π"); s.vals[+inp.dataset.i] = inp.value; inp.focus();
  }));
  card.querySelectorAll("[data-opt]").forEach(b => b.addEventListener("click", () => {
    s.sel = +b.dataset.opt;
    b.parentNode.querySelectorAll(".mcOpt").forEach(x => x.classList.toggle("on", x === b));
  }));
  card.querySelectorAll("[data-check]").forEach(b => b.addEventListener("click", check));
  card.querySelectorAll("[data-calc]").forEach(b => b.addEventListener("click", () => Calc.toggle(true)));
}
function insertAt(inp, t){
  const a = inp.selectionStart != null ? inp.selectionStart : inp.value.length, b = inp.selectionEnd != null ? inp.selectionEnd : a;
  inp.value = inp.value.slice(0, a) + t + inp.value.slice(b);
  try{ inp.setSelectionRange(a + t.length, a + t.length); } catch(e){}
}
function focusAnswer(){
  const el = $("qCard").querySelector("input[data-i]:not([readonly])");
  if(el && !("ontouchstart" in window)) el.focus({ preventScroll:true });
}
function check(){
  const it = cur(), s = it.steps[0];
  if(s.last || s.skipped) return;
  const res = markStep(it, s);
  if(res.invalid){ setPrompt(res.invalid, "warn"); return; }
  if(res.nudge){ s.nudges++; s.nudgeText = res.nudge; setPrompt(res.nudge, "warn"); return; }
  s.nudgeText = null;
  s.marks = res.marks; s.last = res.ok; s.fixText = res.fix;
  if(s.first === null){
    s.first = res.ok; s.note = res.note; it.settled = true; it.correct = res.ok;
    /* a wrong first answer: the model shows the whole story */
    if(!res.ok && it.model){ stopAnim(); finishModel(it); }
    if(res.ok) confetti(1);
    if(window.MMTSubmit && window.MMTSubmit.refresh) window.MMTSubmit.refresh();
  }
  paint();
  if(res.ok) $("nextBtn").focus({ preventScroll:true }); else focusAnswer();
}
function next(){
  const it = cur();
  if(!it.settled){
    it.steps.forEach(s => { if(s.first === null){ s.first = false; s.last = false; s.skipped = true; } });
    it.settled = true; it.correct = false;
    if(window.MMTSubmit && window.MMTSubmit.refresh) window.MMTSubmit.refresh();
  }
  stopAnim();
  if(S.i < S.items.length - 1){ S.i++; startItem(); paint(); focusAnswer(); window.scrollTo({ top:0, behavior:reduceMotion ? "auto" : "smooth" }); }
  else finish();
}
/* the roll/wrap model opens on the student's last choice, unless the question is about one of them */
function startItem(){
  const it = cur(); if(!it || !it.model || it.settled) return;
  if(it.model === "roll"){
    it.method = it.steps[0].cat === "c-pi" ? "wrap" : it.steps[0].cat === "c-roll" ? "roll" : (it.method || S.method);
    it.unit = S.unit;
  }
}

/* =====================================================================
   THE PANEL
   ===================================================================== */
const svg = $("board");
let ANIM = null, raf = 0, RL = null;
function boardSize(){ const wrap = $("boardWrap"); return { w:Math.max(260, wrap.clientWidth), h:Math.max(220, wrap.clientHeight) }; }
function setSVG(w, h, inner){ svg.setAttribute("viewBox", `0 0 ${w} ${h}`); svg.innerHTML = inner; }
function wrapSteps(){ return [ { t:"The circle and its diameter" }, { t:"One diameter round the rim" }, { t:"Two diameters" }, { t:"Three diameters" }, { t:"And a bit is left" } ]; }
function walkSteps(it){
  const one = it.diag.kind === "semi" ? "The straight edge" : "The straight edges";
  return [ { t:"The shape" }, { t:one, em:"straight" }, { t:"The curved part", em:"curve" }, { t:"All the way round", em:"all" } ];
}
function drawBoard(){
  const it = cur(); if(!it) return;
  const { w, h } = boardSize(), fs = w < 520 ? 15 : 18;
  RL = null;
  if(it.diag && it.diag.part){ setSVG(w, h, partSVG(it.diag.part, { w, h, fs, at:it.diag.at })); panelHead(it); return; }
  if(it.model === "roll"){ if(it.method === "wrap") drawWrap(it, w, h, fs); else drawRoll(it, w, h, fs); panelHead(it); return; }
  if(it.model === "walk"){
    const st = walkSteps(it)[it.mStep];
    setSVG(w, h, geoSVG(Object.assign({}, it.diag, { em:st.em }), { w, h, fs }));
    panelHead(it); return;
  }
  if(it.diag) setSVG(w, h, geoSVG(it.diag, { w, h, fs })); else setSVG(w, h, "");
  panelHead(it);
}
/* ROLL IT: the question's circle on a ruler, rolled without slipping (one turn = π diameters) */
function drawRoll(it, w, h, fs){
  const d = 2 * it.diag.r, C = PI * d;
  const M = { L:34, R:30, T:24, B:64 };
  const len = C + d * .75;
  const s = Math.min((w - M.L - M.R) / (len + d * .5), (h - M.T - M.B) / (d * 1.05));
  /* the circle and its ruler sit in the middle of the panel, not on its floor */
  const x0 = M.L + d * .5 * s, rP = d / 2 * s, yL = Math.round(Math.min(h - M.B, (h + 2 * rP) / 2 + 6));
  RL = { s, x0, C, d };
  const q = it.roll, xc = x0 + q * C * s, yc = yL - rP;
  let g = "";
  /* the ruler */
  g += `<line x1="${M.L - 10}" y1="${yL}" x2="${w - M.R + 10}" y2="${yL}" stroke="#334155" stroke-width="2.4"/>`;
  const maxU = (w - M.R - x0) / s;
  if(it.unit === "d"){
    for(let k = 0; k * d <= maxU + 1e-6; k++){
      const x = x0 + k * d * s;
      g += `<line x1="${x}" y1="${yL}" x2="${x}" y2="${yL + 14}" stroke="#1d4ed8" stroke-width="2.4"/>`;
      g += `<text x="${x}" y="${yL + 30}" font-size="${fs}" fill="#1d4ed8" text-anchor="middle" font-weight="800">${k === 0 ? "0" : k + "d"}</text>`;
      for(let j = 1; j < 10 && (k + j / 10) * d <= maxU; j++){ const xx = x + j / 10 * d * s; g += `<line x1="${xx}" y1="${yL}" x2="${xx}" y2="${yL + (j === 5 ? 10 : 6)}" stroke="#94a3b8" stroke-width="1.2"/>`; }
    }
  } else {
    const step = [1, 2, 5, 10, 20].find(v => v * s >= 7) || 50, labE = [1, 2, 5, 10, 20, 50].find(v => v * s >= fs * 2.4 && v % step === 0) || step * 5;
    for(let v = 0; v <= maxU + 1e-6; v += step){
      const x = x0 + v * s, big = v % labE === 0;
      g += `<line x1="${x.toFixed(1)}" y1="${yL}" x2="${x.toFixed(1)}" y2="${yL + (big ? 13 : 7)}" stroke="${big ? "#334155" : "#94a3b8"}" stroke-width="${big ? 2 : 1.2}"/>`;
      if(big) g += `<text x="${x.toFixed(1)}" y="${yL + 29}" font-size="${fs * .9}" fill="#334155" text-anchor="middle" font-weight="700">${v}</text>`;
    }
    g += `<text x="${w - M.R + 8}" y="${yL - 10}" font-size="${fs * .85}" fill="#64748b" text-anchor="end" font-weight="800">cm</text>`;
  }
  /* what has been rolled out */
  if(q > 0) g += `<line x1="${x0}" y1="${yL}" x2="${xc}" y2="${yL}" stroke="${COL.arc}" stroke-width="6" stroke-linecap="round"/>`;
  g += `<line x1="${x0}" y1="${yL - 6}" x2="${x0}" y2="${yL + 6}" stroke="#dc2626" stroke-width="3"/>`;
  /* the wheel: rim that has touched the line is purple, the start mark red */
  const turn = 2 * PI * q;
  const rimPts = n => { const out = []; for(let i = 0; i <= n; i++){ const a = -PI / 2 - turn + i / n * 2 * PI; out.push([xc + rP * Math.cos(a), yc - rP * Math.sin(a)]); } return out; };
  g += `<circle cx="${xc}" cy="${yc}" r="${rP}" fill="${COL.fill}" stroke="${COL.edge}" stroke-width="2.6"/>`;
  if(q > 0){
    const P = []; const n = 60;
    for(let i = 0; i <= n; i++){ const a = -PI / 2 - turn + (i / n) * turn; P.push([xc + rP * Math.cos(a), yc - rP * Math.sin(a)]); }
    g += `<polyline points="${P.map(p => p[0].toFixed(1) + "," + p[1].toFixed(1)).join(" ")}" fill="none" stroke="${COL.arc}" stroke-width="5" stroke-linecap="round"/>`;
  }
  /* the diameter, turning with the wheel */
  const da = -turn, dx = rP * Math.cos(da), dy = rP * Math.sin(da);
  g += `<line x1="${xc - dx}" y1="${yc + dy}" x2="${xc + dx}" y2="${yc - dy}" stroke="${COL.dia}" stroke-width="2.6" opacity=".8"/>`;
  g += `<circle cx="${xc}" cy="${yc}" r="3" fill="${COL.edge}"/>`;
  const am = -PI / 2 - turn, mx = xc + rP * Math.cos(am), my = yc - rP * Math.sin(am);
  g += `<circle cx="${mx}" cy="${my}" r="6.5" fill="#dc2626" stroke="#fff" stroke-width="2"/>`;
  if(q === 0) g += `<text x="${x0}" y="${yc}" font-size="${fs * .95}" fill="${COL.dia}" text-anchor="middle" font-weight="800" paint-order="stroke" stroke="#fff" stroke-width="5">d = ${fmt(d)} cm</text>`;
  if(q >= 1 - 1e-9){
    g += `<line x1="${xc}" y1="${yL - 2 * rP - 14}" x2="${xc}" y2="${yL}" stroke="#dc2626" stroke-width="2" stroke-dasharray="5 4"/>`;
    g += `<text x="${xc}" y="${yL - 2 * rP - 24}" font-size="${fs * .9}" fill="#dc2626" text-anchor="middle" font-weight="800">one full turn</text>`;
  } else if(q === 0){
    g += `<text x="${w / 2}" y="${Math.max(M.T + 4, yL - 2 * rP - 40)}" font-size="${fs * .9}" fill="#64748b" text-anchor="middle" font-weight="700">Drag the circle to roll it along the ruler</text>`;
  }
  setSVG(w, h, g);
}
/* WRAP IT: diameters wound round the rim, one at a time */
const WCOL = ["#2563eb", "#7c3aed", "#16a34a"];
function drawWrap(it, w, h, fs){
  const r = Math.min(w * .28, (h - 90) / 2), cx = w / 2, cy = h / 2 + 6;
  const k = it.mStep, t = ANIM ? ANIM.t : 1;
  let g = `<circle cx="${cx}" cy="${cy}" r="${r}" fill="rgba(22,163,74,.12)" stroke="${COL.edge}" stroke-width="2.6"/>`;
  /* angles measured clockwise from the top: diameter i covers [2i, 2i + 2] radians */
  const P = (a, rr) => [cx + rr * Math.sin(a), cy - rr * Math.cos(a)];
  const arc = (a0, a1, rr) => { const n = Math.max(6, Math.ceil((a1 - a0) / .04)); const out = []; for(let i = 0; i <= n; i++) out.push(P(a0 + (a1 - a0) * i / n, rr)); return out.map(p => p[0].toFixed(1) + "," + p[1].toFixed(1)).join(" "); };
  g += `<line x1="${cx - r}" y1="${cy}" x2="${cx + r}" y2="${cy}" stroke="${COL.dia}" stroke-width="3"/>`;
  g += `<text x="${cx}" y="${cy - 14}" font-size="${fs}" fill="${COL.dia}" text-anchor="middle" font-weight="800" paint-order="stroke" stroke="#fff" stroke-width="5">d</text>`;
  const shown = Math.min(3, k);
  for(let i = 0; i < shown; i++){
    const grow = i === k - 1 && k <= 3 ? t : 1, a0 = 2 * i, a1 = a0 + 2 * grow;
    g += `<polyline points="${arc(a0, a1, r + 9)}" fill="none" stroke="${WCOL[i]}" stroke-width="9" stroke-linecap="butt"/>`;
    if(grow > .9){ const m = P(a0 + 1, r + 34); g += `<text x="${m[0]}" y="${m[1]}" font-size="${fs}" fill="${WCOL[i]}" text-anchor="middle" dominant-baseline="central" font-weight="800">${i + 1}</text>`; }
    const e = P(a0, r + 2), e2 = P(a0, r + 16);
    g += `<line x1="${e[0]}" y1="${e[1]}" x2="${e2[0]}" y2="${e2[1]}" stroke="#fff" stroke-width="3"/>`;
  }
  if(k >= 4){
    const a = ANIM ? t : 1;
    g += `<polyline points="${arc(6, 2 * PI, r + 9)}" fill="none" stroke="#dc2626" stroke-width="9" opacity="${a}"/>`;
    const m = P((6 + 2 * PI) / 2, r + 40);
    g += `<text x="${m[0] + 16}" y="${m[1]}" font-size="${fs}" fill="#dc2626" text-anchor="middle" dominant-baseline="central" font-weight="800" opacity="${a}">a bit</text>`;
  }
  const s0 = P(0, r - 8), s1 = P(0, r + 20);
  g += `<line x1="${s0[0]}" y1="${s0[1]}" x2="${s1[0]}" y2="${s1[1]}" stroke="#0f172a" stroke-width="3"/>`;
  setSVG(w, h, g);
}
function finishModel(it){
  if(it.model === "walk") it.mStep = walkSteps(it).length - 1;
  else if(it.method === "wrap") it.mStep = wrapSteps().length - 1;
  else it.roll = 1;
}
function panelHead(it){
  const m = it.model, roll = m === "roll" && it.method !== "wrap";
  $("viewTag").textContent = m ? "Model" : "Diagram";
  $("methSeg").hidden = m !== "roll";
  $("unitSeg").hidden = !roll;
  $("stepBox").hidden = !m;
  if(!m) return;
  $("methSeg").querySelectorAll("button").forEach(b => { const on = b.dataset.m === (it.method || "roll"); b.classList.toggle("on", on); b.setAttribute("aria-pressed", String(on)); });
  $("unitSeg").querySelectorAll("button").forEach(b => { const on = b.dataset.u === it.unit; b.classList.toggle("on", on); b.setAttribute("aria-pressed", String(on)); });
  if(roll){
    $("stepCap").innerHTML = it.roll >= 1 - 1e-9 ? "<b>✓</b> One full turn" : it.roll > 0 ? "Keep rolling…" : "Drag it, or";
    $("mBack").innerHTML = "↺"; $("mBack").title = "Back to the start"; $("mBack").disabled = it.roll === 0;
    $("mNext").innerHTML = "Roll it ▸"; $("mNext").disabled = it.roll >= 1 - 1e-9;
  } else {
    const steps = m === "walk" ? walkSteps(it) : wrapSteps(), k = it.mStep;
    $("stepCap").innerHTML = `<b>${k + 1}/${steps.length}</b> ${steps[k].t}`;
    $("mBack").innerHTML = "&#9664;"; $("mBack").title = "Back a step"; $("mBack").disabled = k === 0;
    $("mNext").innerHTML = "Show me &#9656;"; $("mNext").disabled = k >= steps.length - 1;
  }
  $("mNext").classList.toggle("busy", !!ANIM);
}
function animate(dur, t0, t1, onEnd){
  cancelAnimationFrame(raf);
  if(reduceMotion){ ANIM = null; onEnd && onEnd(); drawBoard(); return; }
  ANIM = { t:t0, end:onEnd }; const start = performance.now();
  const f = now => {
    const p = clamp((now - start) / dur, 0, 1);
    ANIM.t = t0 + (t1 - t0) * ease(p); drawBoard();
    if(p < 1) raf = requestAnimationFrame(f); else { ANIM = null; onEnd && onEnd(); drawBoard(); }
  };
  raf = requestAnimationFrame(f);
}
let rollAnim = 0;
function rollTo(it, target){
  cancelAnimationFrame(rollAnim);
  const q0 = it.roll, ms = reduceMotion ? 0 : clamp(Math.abs(target - q0) * 2600, 300, 2600), t0 = performance.now();
  if(!ms){ it.roll = target; drawBoard(); return; }
  const f = now => { const p = clamp((now - t0) / ms, 0, 1); it.roll = q0 + (target - q0) * ease(p); drawBoard(); if(p < 1) rollAnim = requestAnimationFrame(f); else { it.roll = target; drawBoard(); } };
  rollAnim = requestAnimationFrame(f);
}
function stopAnim(){ cancelAnimationFrame(rollAnim); if(ANIM){ cancelAnimationFrame(raf); const e = ANIM.end; ANIM = null; e && e(); } }
function modelNext(){
  const it = cur(); if(!it || !it.model || ANIM) return;
  if(it.model === "roll" && it.method !== "wrap"){ rollTo(it, 1); return; }
  const n = (it.model === "walk" ? walkSteps(it) : wrapSteps()).length;
  if(it.mStep >= n - 1) return;
  it.mStep++;
  if(it.model === "walk") drawBoard(); else animate(it.mStep >= 4 ? 700 : 1300, 0, 1);
}
function modelBack(){
  const it = cur(); if(!it || !it.model || ANIM) return;
  if(it.model === "roll" && it.method !== "wrap"){ rollTo(it, 0); return; }
  if(it.mStep === 0) return;
  it.mStep--; drawBoard();
}
function setMethod(m){
  const it = cur(); if(!it || it.model !== "roll" || it.method === m) return;
  stopAnim(); it.method = m; S.method = m;
  if(m === "wrap") it.mStep = it.settled && !it.correct ? wrapSteps().length - 1 : 0;
  drawBoard();
}
function setUnit(u){ const it = cur(); if(!it) return; it.unit = u; S.unit = u; drawBoard(); }
$("mNext").addEventListener("click", modelNext);
$("mBack").addEventListener("click", modelBack);
$("methSeg").querySelectorAll("button").forEach(b => b.addEventListener("click", () => setMethod(b.dataset.m)));
$("unitSeg").querySelectorAll("button").forEach(b => b.addEventListener("click", () => setUnit(b.dataset.u)));
/* dragging rolls the wheel: relative, so a grab never makes it jump */
let drag = null;
function svgX(e){ const m = svg.getScreenCTM(); if(!m) return 0; const p = svg.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; return p.matrixTransform(m.inverse()).x; }
svg.addEventListener("pointerdown", e => {
  const it = cur(); if(!it || it.model !== "roll" || it.method === "wrap" || !RL) return;
  cancelAnimationFrame(rollAnim);
  drag = { x:svgX(e), q:it.roll }; svg.setPointerCapture(e.pointerId); svg.classList.add("dragging"); e.preventDefault();
});
svg.addEventListener("pointermove", e => {
  if(!drag || !RL) return;
  const it = cur(); it.roll = clamp(drag.q + (svgX(e) - drag.x) / (RL.C * RL.s), 0, 1);
  if(it.roll > .995) it.roll = 1;
  drawBoard();
});
const endDrag = () => { if(drag){ drag = null; svg.classList.remove("dragging"); } };
svg.addEventListener("pointerup", endDrag); svg.addEventListener("pointercancel", endDrag);

/* The panel is sized to the real page (as the Area Model quizzes): the board gets what is left */
function fitBoard(){
  const wrap = $("boardWrap");
  if(window.innerWidth <= 980){ if(wrap.style.height) wrap.style.height = ""; $("qCard").style.maxHeight = ""; return false; }
  const work = $("work"), card = $("boardCard");
  const wr = work.getBoundingClientRect(), nav = document.querySelector(".navRow").getBoundingClientRect();
  const lay = getComputedStyle(document.querySelector(".layout"));
  const outside = (wr.top + window.scrollY) + (nav.bottom - wr.bottom) + parseFloat(lay.paddingBottom) + document.querySelector(".brandFoot").offsetHeight;
  const extra = card.offsetHeight - wrap.offsetHeight;
  const want = Math.round(clamp(window.innerHeight - outside - extra - 2, 260, 620));
  const moved = Math.abs(wrap.offsetHeight - want) > 1;
  if(moved) wrap.style.height = want + "px";
  $("qCard").style.maxHeight = Math.max(card.offsetHeight, window.innerHeight - outside - 2) + "px";
  return moved;
}
let rz = 0;
const onResize = () => { cancelAnimationFrame(rz); rz = requestAnimationFrame(() => { fitBoard(); if(cur()) drawBoard(); Calc.keepOnScreen(); }); };
window.addEventListener("resize", onResize);
if(window.ResizeObserver){ const ro = new ResizeObserver(onResize); ro.observe($("boardWrap")); ro.observe(document.querySelector(".boardHead")); }

/* =====================================================================
   THE CALCULATOR — the site's MMT-100AU, docked (tools/quiz-frame/calc/):
   a switch in the top bar, and "Put in answer"
   ===================================================================== */
/* @mmt-calc */
/* =====================================================================
   THE CALCULATOR: the site's MMT-100AU, docked.
   Written from tools/quiz-frame/calc/dock.js, the one source: change it
   there, then build the quizzes again (README beside it).
   o = { key:  where "open or closed" is remembered (localStorage),
         input: () => the answer box used last (or null),
         put:   (box, text, value) => puts the result in that box, false if it can't,
         opened: () => runs when a student opens it,
         stats: true: the Statistics results can be tapped to put one in the answer
                (n, Σx, Σx², x̄, σx, sx; the quartiles and the median are left out: they are what the quiz asks for),
         statPut: () => runs when a statistic is put in }
   ===================================================================== */
const MMT_DOCK = o => {
  const id = x => document.getElementById(x), lim = (v, a, b) => Math.max(a, Math.min(b, v));
  const allowed = !/[?&]calc=(0|off|no)\b/i.test(location.search);
  let open = false, pos = null;
  const frame = () => id("calcFrame");
  const win = () => { try{ return frame().contentWindow || null; } catch(e){ return null; } };
  const api = () => { try{ return win().MMTCalc || null; } catch(e){ return null; } };
  const box = () => { const b = o.input(); return b && !b.readOnly && !b.disabled && document.contains(b) ? b : null; };
  function size(){
    const el = id("calc"), small = innerWidth <= 700;
    /* never taller than the screen: a phone held sideways would lose the close button off the top */
    const room = innerHeight - (el.offsetHeight - frame().offsetHeight) - 24;
    const h = Math.round(Math.min(room, lim(small ? innerHeight * .62 : innerHeight - 150, 360, 640)));
    el.style.setProperty("--ch", h + "px"); el.style.setProperty("--cw", Math.round(h * 10 / 19) + "px");
  }
  function place(){
    const el = id("calc"); if(!pos){ el.style.left = el.style.top = el.style.right = el.style.bottom = ""; return; }
    const r = el.getBoundingClientRect();
    pos.x = lim(pos.x, 6, innerWidth - r.width - 6); pos.y = lim(pos.y, 6, innerHeight - r.height - 6);
    el.style.left = pos.x + "px"; el.style.top = pos.y + "px"; el.style.right = "auto"; el.style.bottom = "auto";
  }
  function paint(){ if(allowed) id("calcPut").disabled = !box(); }
  function toggle(on, quiet){
    if(!allowed) return;
    open = on == null ? !open : !!on;
    if(open) o.opened();
    id("calc").hidden = !open;
    const b = id("calcBtn"); b.setAttribute(b.hasAttribute("aria-pressed") ? "aria-pressed" : "aria-checked", String(open)); b.classList.toggle("on", open);
    if(open && !frame().getAttribute("src")) frame().setAttribute("src", "/calculator/?embed=1");
    if(!quiet){ try{ localStorage.setItem(o.key, open ? "1" : "0"); } catch(e){} }
    if(open){ size(); place(); paint(); if(!quiet) focusIt(); }
  }
  /* with a keyboard and a mouse, what is typed next goes to the calculator */
  function focusIt(){ if(!matchMedia("(hover:hover) and (pointer:fine)").matches) return; try{ win().focus(); } catch(e){} }
  const shake = () => { const b = id("calcPut"); b.classList.add("shake"); setTimeout(() => b.classList.remove("shake"), 500); };
  /* as few digits as it needs: 1016.5, not 1016.4999999999999 */
  const plain = v => String(+v.toPrecision(11));
  function put(v){
    const b = box(); if(!b) return false;
    if(v == null || !isFinite(v)){ shake(); return false; }
    if(o.put(b, plain(v), v) === false) return false;
    b.classList.remove("right", "wrong"); b.focus({ preventScroll:true });
    const cell = b.closest(".cell") || b; cell.classList.add("flash"); setTimeout(() => cell.classList.remove("flash"), 700);
    return true;
  }
  /* the frame has loaded: Escape closes it, and a Statistics result can be tapped */
  function ready(){
    const w = win(), d = w && w.document; if(!d || !w.MMTCalc) return;
    d.addEventListener("keydown", e => { if(e.key === "Escape"){ toggle(false); const b = box(); if(b) b.focus({ preventScroll:true }); } });
    if(open && document.activeElement === frame()) focusIt();
    const tab = o.stats && d.getElementById("statResTable"); if(!tab) return;
    const st = d.createElement("style");
    st.textContent = "#statResTable tr:nth-child(n+7){display:none}#statResTable tr{cursor:pointer}#statResTable tr:hover td{background:rgba(22,163,74,.16)}"
      + "#statResTable td:last-child::after{content:' ↵';opacity:.55}.mmtTap{margin:.5em 0 0;font-size:4.4cqw;font-weight:700;text-align:center}";
    d.head.append(st);
    const p = d.createElement("p"); p.className = "mmtTap"; p.textContent = "Tap a result to put it in your answer."; tab.after(p);
    tab.addEventListener("click", e => {
      const tr = e.target.closest("tr"); if(!tr) return;
      const v = parseFloat(tr.cells[1].textContent.replace(/−/g, "-").replace(/[\s\u00a0\u202f]/g, ""));
      if(isFinite(v) && put(v) && o.statPut) o.statPut();
    });
  }
  function build(){
    if(!allowed){ id("calcBtn").hidden = true; id("calc").hidden = true; return; }
    frame().addEventListener("load", ready);
    id("calcBtn").addEventListener("click", () => toggle());
    id("calcClose").addEventListener("click", () => toggle(false));
    id("calcPut").addEventListener("mousedown", e => e.preventDefault());
    id("calcPut").addEventListener("click", () => { const c = api(); if(c) put(c.value); });
    /* a new question, or another box: can the result go anywhere? */
    if(id("qCard")) new MutationObserver(paint).observe(id("qCard"), { childList:true, subtree:true });
    document.addEventListener("focusin", paint);
    const head = id("calcHead"); let dg = null;
    head.addEventListener("pointerdown", e => { if(e.target.closest("button")) return; const r = id("calc").getBoundingClientRect(); dg = { dx:e.clientX - r.left, dy:e.clientY - r.top }; head.setPointerCapture(e.pointerId); });
    head.addEventListener("pointermove", e => { if(!dg) return; pos = { x:e.clientX - dg.dx, y:e.clientY - dg.dy }; place(); });
    const stop = () => { dg = null; }; head.addEventListener("pointerup", stop); head.addEventListener("pointercancel", stop);
    document.addEventListener("keydown", e => {
      if(e.target && /^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName) || e.target && e.target.isContentEditable) return;
      if((e.key === "c" || e.key === "C") && !e.ctrlKey && !e.metaKey && !e.altKey && !id("levelModal").classList.contains("open")){ toggle(); e.preventDefault(); }
      else if(e.key === "Escape" && open) toggle(false);
    });
    let saved = null; try{ saved = localStorage.getItem(o.key); } catch(e){}
    if(saved === "1") toggle(true, true);
    paint();
  }
  return { build, toggle, paint, put, allowed, keepOnScreen:() => { if(open){ size(); place(); } }, get open(){ return open; }, get api(){ return api(); } };
};
/* @/mmt-calc */
const Calc = MMT_DOCK({
  key:"mmt.circumferenceQuiz.calc", input:() => lastInput, opened:() => {},
  put:(b, t) => { const it = cur(); if(!it) return false; b.value = t; it.steps[0].vals[+b.dataset.i] = t; }
});

/* =====================================================================
   SCORES, CERTIFICATE, SAVE
   ===================================================================== */
const CAT_NAMES = { "c-parts":"Parts of a circle", "c-relate":"Radius and diameter", "c-pi":"Circumference ÷ diameter", "c-roll":"Roll it out",
  "c-circ":"Circumference from the diameter", "c-circ-r":"Circumference from the radius", "c-exact":"Answers in terms of π", "c-back":"Work backwards",
  "c-context":"Wheels and turns", "c-mistake":"Spot the mistake", "c-arc":"Arc length", "c-perim":"Perimeter of parts of a circle" };
const CATS = Object.keys(CAT_NAMES);
function isPartial(){ return !!(window.MMTSubmit && window.MMTSubmit.isPartial && window.MMTSubmit.isPartial()); }
function scores(){
  const counted = isPartial() ? S.items.filter(x => x.settled) : S.items;
  const score = counted.filter(x => x.correct).length;
  const total = isPartial() && window.MMTSubmit.total ? window.MMTSubmit.total() : S.items.length;
  const cats = {};
  counted.forEach(it => it.steps.forEach(s => { const c = s.cat; cats[c] = cats[c] || [0, 0]; cats[c][1]++; if(s.first === true) cats[c][0]++; }));
  return { score, total, counted:counted.length, cats };
}
function renderCert(){
  const s = scores(), L0 = lv();
  const pct = s.total ? Math.round(s.score / s.total * 100) : 0;
  $("certScore").textContent = `${s.score} / ${s.total}`;
  $("certLine").innerHTML = `${CFG.title} &middot; ${L0.name} &middot; ${pct}%`;   // .certSub belongs to the sign-in script
  $("certBreak").innerHTML = CATS.filter(c => s.cats[c]).map(c => `${CAT_NAMES[c]}: ${s.cats[c][0]} / ${s.cats[c][1]}`).join("<br>");
  return { s, pct };
}
function finish(){
  stopAnim();
  if(!isPartial()) S.items.forEach(it => { if(!it.settled){ it.settled = true; it.correct = false; it.steps.forEach(s => { if(s.first === null) s.first = false; }); } });
  const { s, pct } = renderCert(), L0 = lv();
  $("progressFill").style.width = "100%";
  $("certModal").classList.add("open");
  /* No typed answer is ever in the payload — only marks and counts. Object shape: the dashboard gets the labels. */
  const types = CATS.filter(c => s.cats[c]).map(c => ({ typeId:c, label:CAT_NAMES[c], correct:s.cats[c][0], total:s.cats[c][1] })).concat(["level:" + S.levelKey]);
  if(window.MMTSave) window.MMTSave({
    tool:CFG.tool, topic:"measurement-space",
    level:L0.name, levelKey:S.levelKey,
    score:s.score, total:s.total, percent:pct,
    masteryTopic:CFG.mastery,
    types,
    certificateText:CFG.title + " — " + L0.name + ": " + s.score + "/" + s.total,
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
function buildLevelList(){
  $("lvlList").innerHTML = ORDER.map(k => { const L0 = LEVELS[k];
    return `<button class="lvlRow ${k}" type="button" data-k="${k}"><span class="lvlIco">${L0.ico}</span><strong>${L0.name}</strong><span class="d">${L0.d}</span><span class="go">&rsaquo;</span></button>`; }).join("");
  $("lvlList").querySelectorAll(".lvlRow").forEach(b => b.addEventListener("click", () => startLevel(b.dataset.k)));
}
function openLevels(){ $("certModal").classList.remove("open"); $("levelModal").classList.add("open"); }
function startLevel(k){
  stopAnim();
  S.levelKey = k; S.items = buildPaper(k); S.i = 0;
  $("levelModal").classList.remove("open"); $("certModal").classList.remove("open");
  const chip = $("levelChip"); chip.hidden = false; chip.className = "lvlChip " + k; chip.textContent = LEVELS[k].name;
  if(window.MMTSubmit && window.MMTSubmit.reset) window.MMTSubmit.reset();
  startItem(); paint(); focusAnswer();
}
$("nextBtn").addEventListener("click", next);
$("prevBtn").addEventListener("click", () => { if(S.i > 0){ stopAnim(); S.i--; paint(); } });
$("menuBtn").addEventListener("click", openLevels);
$("changeLvlBtn").addEventListener("click", openLevels);
$("againBtn").addEventListener("click", () => startLevel(S.levelKey));
$("copyBtn").addEventListener("click", async () => {
  const s = scores();
  const line = "\u{1F3C6} Mills Maths Tools — " + CFG.title + "\n" + `${lv().name}: ${s.score}/${s.total}\n` + (window.MMTAuth && window.MMTAuth.shareLine ? window.MMTAuth.shareLine() : "");
  try{ await navigator.clipboard.writeText(line); $("copyBtn").textContent = "Copied ✓"; } catch(e){ $("copyBtn").textContent = "Couldn’t copy"; }
  setTimeout(() => { $("copyBtn").textContent = "Copy my result"; }, 1800);
});
$("toolsBtn").addEventListener("click", e => {
  e.stopPropagation();
  const m = $("toolsMenu"), was = m.classList.contains("open");
  m.classList.toggle("open", !was); $("toolsBtn").setAttribute("aria-expanded", String(!was));
});
document.addEventListener("click", () => { $("toolsMenu").classList.remove("open"); $("toolsBtn").setAttribute("aria-expanded", "false"); });
document.addEventListener("keydown", e => { if(e.key === "Escape") $("toolsMenu").classList.remove("open"); });

import("/portal/shared/earlySubmit.js").then(m => {
  window.MMTSubmit = m.MMTSubmit;
  m.MMTSubmit.register({
    progress: () => ({ attempted:S.items.filter(x => x.settled).length, correct:S.items.filter(x => x.correct).length, quizLength:QUIZ_N }),
    finish: () => finish()
  });
}).catch(() => {});

Calc.build();
buildLevelList();
fitBoard();
openLevels();

/* a small surface for the automated checks; nothing in the page reads it */
window.__CQ__ = { S, LEVELS, ORDER, buildPaper, startLevel, scores, finish, next, check, paint, markStep, markField, num, piIn, Calc,
  modelNext, modelBack, setMethod, setUnit, rollTo, walkSteps, wrapSteps, get RL(){ return RL; }, get ANIM(){ return ANIM; } };
})();
