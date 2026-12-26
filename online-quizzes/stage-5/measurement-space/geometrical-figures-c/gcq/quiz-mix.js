/* =====================================================================
   PROPERTIES OF GEOMETRICAL FIGURES C — STUDENT QUIZZES (2026-12-21)
   built file: do not edit
   ---------------------------------------------------------------------
   Source: tools/geo-c-quiz/parts/*.js + the teaching tools' engines
   (Prove It; Definitions, Properties and Tests), each wrapped in a
   factory of its own by tools/geo-c-quiz/build.py. The cut takes each
   tool's proof builder with it (the bank of lines, tapping the figure,
   the checker), so a proof is written here exactly as in the tool. Fix
   an engine in its tool, then re-run build.py. Each page loads only the
   engines it needs.

   Four pages, one engine (window.GCQ.scope): Congruence and Similarity
   Proofs · Properties of Triangles and Quadrilaterals · Tests for
   Quadrilaterals · Mixed (all three in turn). Each runs Sweet to Spicy,
   ten questions, Stage 5 Path, MA5-GEO-P-02 (Properties of geometrical
   figures C).

   The card on the left is ONE question and ONE answer. The panel on the
   right is THE MODEL: the teaching tool's own board for that question,
   with Show me ▸ / ◀ and the proof as it builds. Before checking it
   stops short of the answer; after checking it unlocks, and a wrong
   first answer plays it to the end. Sweet and Mild: beside the question.
   Medium: on request (recorded). Spicy: no model. Where the answer IS
   the board (write the proof by tapping the figure; drag the shape to
   try to break a test) the board is there at every level, as the place
   to work, and its steps unlock only after checking.

   Answers: a choice, a statement in matching order (△ABC ≡ △[ ][ ][ ]),
   a chain of reasoning (one angle and one reason for every step), and a
   proof: the lines chosen from a bank (Sweet, Mild) or written by
   tapping the figure (Medium, Spicy), then the last line. A proof is
   read as written by the tool's own checker: any valid proof is right.
   Only the FIRST check scores; an empty or unreadable check, or a nudge,
   is free; Next on an unanswered question counts as wrong. Nothing typed
   is ever saved.
   ===================================================================== */
(() => {
"use strict";
const CFG = Object.assign({ scope:"mix", tool:"geo-c-mixed-student-quiz", title:"Geometrical Figures C: Mixed", short:"Mixed", mastery:"geo-c-mixed" }, window.GCQ || {});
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

/* @STUBS@ — what the tools' side panel and page would be: plain elements nobody sees */
const STUB = {};
function stubEl(k, id){
  const key = k + ":" + id;
  if(!STUB[key]){
    const el = typeof document !== "undefined" ? (id === "board" ? document.createElementNS("http://www.w3.org/2000/svg", "svg") : document.createElement("div")) : null;
    if(el && id === "app") el.dataset.fsz = "s";
    STUB[key] = el;
  }
  return STUB[key];
}
/* @HIDE@ =================================================================
   HIDING THE ANSWER — the tools pass their step words (tip:…) and the
   live name of a dragged shape (v:stat) through HIDE. The model stops
   before the step that gives the answer; anything it would show early
   is masked (it.mask), and step words that would say it have it
   replaced (it.tipSwap).
   ===================================================================== */
function hideFor(k, s){
  const i = k.indexOf(":"), kind = i < 0 ? k : k.slice(0, i), id = i < 0 ? "" : k.slice(i + 1);
  const it = MQ; if(!it) return s;
  if(it.settled) return it.always && it.always[k] != null ? it.always[k] : s;
  const m = it.mask || {};
  if(m[kind] && m[kind][id] != null) return m[kind][id];
  if(it.always && it.always[k] != null) return it.always[k];
  if(kind === "tip" && it.tipSwap && typeof s === "string") it.tipSwap.forEach(([a, b]) => { s = s.split(a).join(b); });
  return s;
}
/* @HOOKS@ — each engine draws on its own board and its own overlay; its side panel is a stub */
const HOOKS = {};
["prv", "dpt"].forEach(k => {
  HOOKS[k] = {
    $:id => (id === "boardWrap" ? $("boardWrap") : (id === "board" || id === "bOv" || id === "bStat" || id === "bldHost") ? $(id + "-" + k) : null) || stubEl(k, id),
    hide:hideFor,
    redraw:() => { if(typeof engineRedraw === "function") engineRedraw(k); }
  };
});

/* =====================================================================
   THE TEACHING TOOLS' ENGINES (copied and wrapped by build.py)
   ===================================================================== */
const ENG = {};
ENG.prv = (function(HOOK){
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
     MATHS: the geometry core (from Same Shape, Any Size and Enough to Be Sure; DOM-free).
     Model points are [x, y] with y up.
     ===================================================================== */
  const D2R = Math.PI / 180;
  const sinD = a => Math.sin(a * D2R), cosD = a => Math.cos(a * D2R);
  const acosD = x => Math.acos(clamp(x, -1, 1)) / D2R, atanD = x => Math.atan(x) / D2R;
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
  const fx = (x, dp) => {
    const t = Math.abs(x).toFixed(dp), [ip, d] = t.split(".");
    const g = ip.length >= 5 ? ip.replace(/\B(?=(\d{3})+(?!\d))/g, "\u202F") : ip;
    return (x < 0 && +t !== 0 ? MINUS : "") + g + (d ? "." + d : "");
  };
  const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while(b){ [a, b] = [b, a % b]; } return a; };

  /* ---------------- points ---------------- */
  const add2 = (p, q) => [p[0] + q[0], p[1] + q[1]], sub2 = (p, q) => [p[0] - q[0], p[1] - q[1]], mul2 = (p, k) => [p[0] * k, p[1] * k];
  const dot2 = (p, q) => p[0] * q[0] + p[1] * q[1], cross2 = (p, q) => p[0] * q[1] - p[1] * q[0];
  const norm = v => { const l = Math.hypot(v[0], v[1]) || 1; return [v[0] / l, v[1] / l]; };
  const mid = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
  const dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
  const lerp2 = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
  const cenOf = pts => [pts.reduce((s, p) => s + p[0], 0) / pts.length, pts.reduce((s, p) => s + p[1], 0) / pts.length];
  const rotP = (p, deg) => { const a = deg * D2R, c = Math.cos(a), s = Math.sin(a); return [p[0] * c - p[1] * s, p[0] * s + p[1] * c]; };
  /* turning and flipping: o = { r: degrees, m: mirror first (in the y-axis) } */
  function orient(p, o){ if(!o) return p; return rotP(o.m ? [-p[0], p[1]] : p, o.r || 0); }

  /* ---------------- figures ---------------- */
  function sArea(P){ let s = 0; for(let i = 0; i < P.length; i++){ const p = P[i], q = P[(i + 1) % P.length]; s += p[0] * q[1] - q[0] * p[1]; } return s / 2; }
  const areaOf = P => Math.abs(sArea(P));
  /* the sides in order: side i joins corner i to corner i + 1 */
  const sidesOf = P => P.map((p, i) => dist(p, P[(i + 1) % P.length]));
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
  /* the enlargement from O with scale factor k */
  const asinD = x => Math.asin(clamp(x, -1, 1)) / D2R;
  const angN = a => { a %= 360; if(a > 180) a -= 360; if(a <= -180) a += 360; return a; };
  const dirD = a => [cosD(a), sinD(a)];
  const angOf = v => Math.atan2(v[1], v[0]) / D2R;
  const circPts = (c, r, n) => [...Array(n || 44)].map((_, i) => { const a = i / (n || 44) * 2 * Math.PI; return [c[0] + r * Math.cos(a), c[1] + r * Math.sin(a)]; });
  /* a triangle from its sides: A at the origin, B along the x-axis, C above. a = BC, b = CA, c = AB */
  function triFromSides(a, b, c){ const cA = (b * b + c * c - a * a) / (2 * b * c); return [[0, 0], [c, 0], [b * cA, b * Math.sqrt(Math.max(0, 1 - cA * cA))]]; }
  /* the sides and angles of a triangle P = [A, B, C]: a = BC, b = CA, c = AB */
  function triData(P){ const s = sidesOf(P), an = anglesOf(P); return { c:s[0], a:s[1], b:s[2], A:an[0], B:an[1], C:an[2] }; }
  const okTri = (a, b, c) => a + b > c + .4 && b + c > a + .4 && a + c > b + .4;

  /* =====================================================================
     MATHS for Prove It (DOM-free): the figures, the facts, the proofs and the checker.
     A figure F: pts (model points, y up), lines (each a list of the points on one straight line, in order),
     and its marks: ticks [a, b, n], arcs [x, v, y, n], ras [x, v, y], par [a, b, n], lens { "AB":"6" }.
     A side is two letters, an angle three (the middle one is the vertex).
     A line of a proof L = { k, a, b, r, … }:
       k = "eqS" (two sides equal), "eqA" (two angles equal), "ra" (two right angles), "com" (a common side),
           "comA" (a common angle), "ratio" (a ÷ b = v: a side of the second triangle over its match in the first)
       r = the reason's key (RSN); par = the parallel lines an angle reason names.
     A conclusion C = { t1:"ABC", t2:"PQR", sym:"≡" | "~", test }.
     The checker reads the proof as written: every line must be true, known and justified; the last line's
     corners must be in matching order; the lines must make the test it names (for SAS, side, angle, side
     in that order: Jeff, 20 Dec 2026).
     ===================================================================== */
  const RSN = {
    given:{ t:"given", w:() => "given" },
    com:{ t:"common side", w:() => "common side" },
    comA:{ t:"common angle", w:() => "common angle" },
    vert:{ t:"vertically opposite angles", w:() => "vertically opposite angles" },
    alt:{ t:"alternate angles", w:L => L && L.par ? `alternate angles, ${L.par}` : "alternate angles" },
    corr:{ t:"corresponding angles", w:L => L && L.par ? `corresponding angles, ${L.par}` : "corresponding angles" },
    iso:{ t:"base angles of an isosceles triangle", w:L => L && L.tri ? `base angles of isosceles △${L.tri}` : "base angles of an isosceles triangle" },
    tri:{ t:"angle sum of a triangle", w:() => "angle sum of a triangle" },
    looks:{ t:"it looks equal", w:() => "it looks equal" },
    mcs:{ t:"matching sides of congruent triangles", w:() => "matching sides of congruent triangles" },
    mca:{ t:"matching angles of congruent triangles", w:() => "matching angles of congruent triangles" },
    mss:{ t:"matching sides of similar triangles", w:() => "matching sides of similar triangles" },
    msa:{ t:"matching angles of similar triangles", w:() => "matching angles of similar triangles" }
  };
  /* the reasons on the chips, and the ones each is most often confused with */
  const R_CHIPS = ["given", "com", "comA", "vert", "alt", "corr", "iso", "tri", "looks"];
  const RCONF = { given:["com", "looks"], com:["given", "looks"], comA:["vert", "given"], vert:["alt", "comA"], alt:["corr", "vert"], corr:["alt", "vert"], iso:["given", "tri"], tri:["given", "comA"] };
  const TESTS = { cong:["SSS", "SAS", "AAS", "RHS"], sim:["AAA", "SSS", "SAS", "RHS"] };
  const NEED = { cong:{ SSS:"three pairs of equal sides", SAS:"two pairs of equal sides and the equal angles between them", AAS:"two pairs of equal angles and a pair of matching sides", RHS:"right angles, equal hypotenuses and another pair of equal sides" },
    sim:{ AAA:"three pairs of equal angles", SSS:"three pairs of sides in the same ratio", SAS:"two pairs of sides in the same ratio and the equal angles between them", RHS:"right angles, and the hypotenuses and another pair of sides in the same ratio" } };

  /* ---------------- a figure ---------------- */
  const sk = s => s.split("").sort().join("");
  const bbox = pts => ({ x0:Math.min(...pts.map(p => p[0])), x1:Math.max(...pts.map(p => p[0])), y0:Math.min(...pts.map(p => p[1])), y1:Math.max(...pts.map(p => p[1])) });
  const hd = v => { let a = Math.round(Math.atan2(v[1], v[0]) / D2R * 10) / 10; if(a < 0) a += 360; if(a >= 360) a -= 360; return a; };
  const fLen = (F, s) => dist(F.pts[s[0]], F.pts[s[1]]);
  function fAng(F, a){ const V = F.pts[a[1]], v1 = sub2(F.pts[a[0]], V), v2 = sub2(F.pts[a[2]], V); return Math.abs(Math.atan2(cross2(v1, v2), dot2(v1, v2))) / D2R; }
  function akey(F, a){ const V = F.pts[a[1]], h = [hd(sub2(F.pts[a[0]], V)), hd(sub2(F.pts[a[2]], V))].sort((x, y) => x - y); return a[1] + "|" + h[0] + "|" + h[1]; }
  const lineOf = (F, s) => F.lines.find(L => L.includes(s[0]) && L.includes(s[1]));
  const segOK = (F, s) => !!s && s.length === 2 && s[0] !== s[1] && !!F.pts[s[0]] && !!F.pts[s[1]] && !!lineOf(F, s);
  const angOK = (F, a) => !!a && a.length === 3 && segOK(F, a[0] + a[1]) && segOK(F, a[1] + a[2]) && fAng(F, a) > .5 && fAng(F, a) < 179.5;
  /* the rays from a point along the lines drawn */
  function raysAt(F, V){
    const out = new Set();
    F.lines.forEach(L => { const i = L.indexOf(V); if(i < 0) return; if(i > 0) out.add(hd(sub2(F.pts[L[i - 1]], F.pts[V]))); if(i < L.length - 1) out.add(hd(sub2(F.pts[L[i + 1]], F.pts[V]))); });
    return out;
  }
  /* an angle's name: one letter where only two lines meet, three letters otherwise */
  const angNm = (F, a) => raysAt(F, a[1]).size === 2 ? a[1] : a;
  /* every side that can be named: two points on one line */
  function segsOf(F){ const out = []; F.lines.forEach(L => { for(let i = 0; i < L.length; i++) for(let j = i + 1; j < L.length; j++) out.push(L[i] + L[j]); }); return out; }
  /* every triangle in the figure: three corners joined by lines, not in a line */
  function trisOf(F){
    const P = Object.keys(F.pts), out = [];
    for(let i = 0; i < P.length; i++) for(let j = i + 1; j < P.length; j++) for(let k = j + 1; k < P.length; k++){
      const a = P[i], b = P[j], c = P[k];
      if(segOK(F, a + b) && segOK(F, b + c) && segOK(F, a + c) && lineOf(F, a + b) !== lineOf(F, b + c) && Math.abs(sArea([F.pts[a], F.pts[b], F.pts[c]])) > 1e-6) out.push(a + b + c);
    }
    return out;
  }
  /* the angle of triangle t (three letters) at its corner v */
  const tAng = (t, v) => { const i = t.indexOf(v); return t[(i + 2) % 3] + v + t[(i + 1) % 3]; };
  /* side i of a triangle is the side opposite corner i */
  const tSide = (t, i) => t[(i + 1) % 3] + t[(i + 2) % 3];
  function sideIdx(t, s){ if(!s || s.length !== 2 || s[0] === s[1] || !t.includes(s[0]) || !t.includes(s[1])) return -1; return [0, 1, 2].find(i => !s.includes(t[i])); }

  /* a length we know: marked, or the sum of marked parts along one line (AB = AD + DB) */
  function knownLen(P, s){
    const F = P.F, lab = F.lens || {};
    const v = l => { const t = lab[l] != null ? lab[l] : lab[l[1] + l[0]]; return t != null && t !== "x" && !isNaN(+t) ? +t : null; };
    if(v(s) != null) return { v:v(s), parts:null };
    const L = lineOf(F, s); if(!L) return null;
    let i = L.indexOf(s[0]), j = L.indexOf(s[1]); if(i > j) [i, j] = [j, i];
    let sum = 0; const parts = [];
    for(let t = i; t < j; t++){ const pv = v(L[t] + L[t + 1]); if(pv == null) return null; sum += pv; parts.push([L[t] + L[t + 1], pv]); }
    return { v:rx(sum), parts };
  }

  /* ---------------- facts ---------------- */
  const fS = (a, b, r, o) => Object.assign({ k:"eqS", a, b, r }, o || {});
  const fA = (a, b, r, o) => Object.assign({ k:"eqA", a, b, r }, o || {});
  const fRA = (a, b) => ({ k:"ra", a, b, r:"given" });
  const fC = a => ({ k:"com", a, r:"com" });
  const fCA = a => ({ k:"comA", a, r:"comA" });
  const fQ = (a, b) => ({ k:"ratio", a, b, r:null });
  /* the key of what a line says (the same for every way of writing it) */
  function fKey(F, L){
    if(L.k === "eqS") return "S:" + [sk(L.a), sk(L.b)].sort().join("=");
    if(L.k === "eqA" || L.k === "ra"){ const x = akey(F, L.a), y = akey(F, L.b); return x === y ? "CA:" + x : "A:" + [x, y].sort().join("="); }
    if(L.k === "com") return "C:" + sk(L.a);
    if(L.k === "comA") return "CA:" + akey(F, L.a);
    return "";
  }
  function fTrue(F, L){
    if(L.k === "eqS") return Math.abs(fLen(F, L.a) - fLen(F, L.b)) < 1e-6 * Math.max(1, fLen(F, L.a));
    if(L.k === "eqA") return Math.abs(fAng(F, L.a) - fAng(F, L.b)) < 1e-4;
    if(L.k === "ra") return Math.abs(fAng(F, L.a) - 90) < 1e-4 && Math.abs(fAng(F, L.b) - 90) < 1e-4;
    return true;
  }
  const isAng = L => L.k === "eqA" || L.k === "ra" || L.k === "comA";

  /* ---------------- the families of figures ----------------
     Each returns { id, rel, test, lay, F, T1, T2, words, facts (the model proof, in order), extra (true and known,
     not needed), then (what follows), goal (the "prove that" for Find the triangles) }. */
  const ORI = () => ({ r:pick([0, 0, 0, 90, -90, 180, rnd(-24, 24)]), m:Math.random() < .5 });
  const LET4 = [["P", "Q", "R", "S"], ["W", "X", "Y", "Z"], ["K", "L", "M", "N"]];
  const LET2 = [["P", "Q", "R"], ["X", "Y", "Z"], ["D", "E", "F"], ["L", "M", "N"]];
  const blank = () => ({ pts:{}, lines:[], ticks:[], arcs:[], ras:[], par:[], lens:{} });

  function gApart(rel, test){
    const L2 = pick(LET2), [p, q, r] = L2, k = rel === "sim" ? pick([2, 1.5, 3]) : 1;
    let a = 5, b = 6, c = 7;
    for(let t = 0; t < 600; t++){
      if(test === "RHS"){ const tr = pick([[3, 4, 5], [6, 8, 10], [4, 3, 5], [8, 6, 10], [5, 12, 13], [9, 12, 15]]); [a, b, c] = tr; }
      else { a = rnd(4, 9); b = rnd(4, 9); c = rnd(5, 10); if(!okTri(a, b, c) || new Set([a, b, c]).size < 3) continue; const an = anglesOf(triFromSides(a, b, c)); if(Math.min(...an) < 34 || an.some(x => Math.abs(x - 90) < 4)) continue; }
      if(rel === "sim" && [a, b, c].some(v => !isInt(v * k * 2))) continue;
      break;
    }
    const T = triFromSides(a, b, c), ori = { r:pick([1, -1]) * rnd(40, 150), m:Math.random() < .5 };
    const cT = cenOf(T), bb = bbox(T), rad = Math.max(...T.map(x => dist(x, cT))) * k;
    const c2 = [bb.x1 + rad + Math.max(a, b, c) * (.22 + .14 * k), cT[1]];
    const T2 = T.map(x => add2(c2, mul2(orient(sub2(x, cT), ori), k)));
    const F = blank();
    Object.assign(F.pts, { A:T[0], B:T[1], C:T[2], [p]:T2[0], [q]:T2[1], [r]:T2[2] });
    F.lines = [["A", "B"], ["B", "C"], ["C", "A"], [p, q], [q, r], [r, p]];
    const T1 = ["A", "B", "C"], U = [p, q, r];
    const sd = (t, i) => t[i] + t[(i + 1) % 3], an = (t, i) => t[(i + 2) % 3] + t[i] + t[(i + 1) % 3];
    const tick = (i, n) => { F.ticks.push([T1[i], T1[(i + 1) % 3], n], [U[i], U[(i + 1) % 3], n]); };
    const arc = (i, n) => { F.arcs.push([T1[(i + 2) % 3], T1[i], T1[(i + 1) % 3], n], [U[(i + 2) % 3], U[i], U[(i + 1) % 3], n]); };
    const lens = (i, x) => { F.lens[sd(T1, i)] = String(vs([c, a, b][i])); F.lens[sd(U, i)] = x || String(vs([c, a, b][i] * k)); };
    const o = { id:"apart-" + rel + "-" + test, rel, test, lay:"apart", F, T1, T2:U, words:"", extra:[], k };
    if(rel === "cong"){
      if(test === "SSS"){ tick(0, 1); tick(1, 2); tick(2, 3); o.facts = [fS(sd(T1, 0), sd(U, 0), "given"), fS(sd(T1, 1), sd(U, 1), "given"), fS(sd(T1, 2), sd(U, 2), "given")]; o.then = [{ L:fA(an(T1, 2), an(U, 2), "mca") }]; }
      else if(test === "SAS"){ tick(0, 1); tick(2, 2); arc(0, 1); o.facts = [fS(sd(T1, 0), sd(U, 0), "given"), fA(an(T1, 0), an(U, 0), "given"), fS(sd(T1, 2), sd(U, 2), "given")]; o.then = [{ L:fS(sd(T1, 1), sd(U, 1), "mcs") }]; }
      else if(test === "AAS"){ arc(0, 1); arc(1, 2); const si = rnd(0, 2); tick(si, 1); o.facts = [fA(an(T1, 0), an(U, 0), "given"), fA(an(T1, 1), an(U, 1), "given"), fS(sd(T1, si), sd(U, si), "given")]; o.then = [{ L:fS(sd(T1, (si + 1) % 3), sd(U, (si + 1) % 3), "mcs") }]; }
      else { F.ras.push([T1[1], T1[2], T1[0]], [U[1], U[2], U[0]]); tick(0, 1); tick(1, 2); o.facts = [fRA(an(T1, 2), an(U, 2)), fS(sd(T1, 0), sd(U, 0), "given"), fS(sd(T1, 1), sd(U, 1), "given")]; o.then = [{ L:fS(sd(T1, 2), sd(U, 2), "mcs") }]; }
    } else {
      if(test === "SSS"){ lens(0); lens(1); lens(2); o.facts = [fQ(sd(U, 0), sd(T1, 0)), fQ(sd(U, 1), sd(T1, 1)), fQ(sd(U, 2), sd(T1, 2))]; o.then = [{ L:fA(an(U, 0), an(T1, 0), "msa") }]; }
      else if(test === "SAS"){ lens(0); lens(2); lens(1, "x"); arc(0, 1); o.facts = [fQ(sd(U, 0), sd(T1, 0)), fA(an(U, 0), an(T1, 0), "given"), fQ(sd(U, 2), sd(T1, 2))]; o.xs = sd(U, 1); o.kp = [sd(U, 0), sd(T1, 0)]; }
      else if(test === "AAA"){ arc(0, 1); arc(1, 2); lens(0); lens(1, "x"); o.facts = [fA(an(T1, 0), an(U, 0), "given"), fA(an(T1, 1), an(U, 1), "given"), fA(an(T1, 2), an(U, 2), "tri")]; o.xs = sd(U, 1); o.kp = [sd(U, 0), sd(T1, 0)]; }
      else { F.ras.push([T1[1], T1[2], T1[0]], [U[1], U[2], U[0]]); lens(0); lens(1); lens(2, "x"); o.facts = [fRA(an(T1, 2), an(U, 2)), fQ(sd(U, 0), sd(T1, 0)), fQ(sd(U, 1), sd(T1, 1))]; o.xs = sd(U, 2); o.kp = [sd(U, 0), sd(T1, 0)]; }
    }
    return o;
  }
  function gKite(test){
    const w = rnd(26, 40) / 10, h1 = rnd(18, 32) / 10, h2 = rnd(40, 62) / 10, F = blank();
    Object.assign(F.pts, { A:[0, h1], B:[w, 0], C:[0, -h2], D:[-w, 0] });
    F.lines = [["A", "B"], ["B", "C"], ["C", "D"], ["D", "A"], ["A", "C"]];
    F.ticks = [["A", "B", 1], ["A", "D", 1]];
    const o = { id:"kite-" + test, rel:"cong", test, lay:"common", F, T1:["A", "B", "C"], T2:["A", "D", "C"], extra:[] };
    if(test === "SSS"){
      F.ticks.push(["C", "B", 2], ["C", "D", 2]);
      o.words = "{AB} = {AD} and {CB} = {CD}.";
      o.facts = [fS("AB", "AD", "given"), fS("CB", "CD", "given"), fC("AC")];
      o.then = [{ L:fA("BAC", "DAC", "mca") }, { h:"{AC} bisects ∠{BAD}" }];
    } else {
      F.arcs = [["B", "A", "C", 1], ["D", "A", "C", 1]];
      o.words = "{AB} = {AD} and {AC} bisects ∠{BAD}.";
      o.facts = [fS("AB", "AD", "given"), fA("BAC", "DAC", "given"), fC("AC")];
      o.then = [{ L:fS("BC", "DC", "mcs") }, { h:"{ABCD} is a kite: two pairs of adjacent sides are equal" }];
    }
    return o;
  }
  function gIso(test){
    const b = rnd(22, 36) / 10, h = rnd(40, 60) / 10, F = blank();
    Object.assign(F.pts, { A:[0, h], B:[-b, 0], D:[0, 0], C:[b, 0] });
    F.lines = [["A", "B"], ["A", "C"], ["B", "D", "C"], ["A", "D"]];
    F.ticks = [["A", "B", 1], ["A", "C", 1]];
    const o = { id:"iso-" + test, rel:"cong", test, lay:"common", F, T1:["A", "B", "D"], T2:["A", "C", "D"], extra:[fA("ABD", "ACD", "iso", { tri:"ABC" })] };
    if(test === "RHS"){
      F.ras = [["A", "D", "B"]];
      o.words = "{AB} = {AC} and {AD} ⊥ {BC}.";
      o.facts = [fRA("ADB", "ADC"), fS("AB", "AC", "given"), fC("AD")];
    } else {
      F.arcs = [["B", "A", "D", 1], ["C", "A", "D", 1]];
      o.words = "{AB} = {AC} and {AD} bisects ∠{BAC}.";
      o.facts = [fS("AB", "AC", "given"), fA("BAD", "CAD", "given"), fC("AD")];
    }
    o.then = [{ L:fS("BD", "CD", "mcs") }, { h:"{D} is the midpoint of {BC}" }];
    return o;
  }
  function gPerp(){
    const a = rnd(22, 34) / 10, h = rnd(36, 56) / 10, F = blank();
    Object.assign(F.pts, { A:[-a, 0], M:[0, 0], B:[a, 0], P:[0, h] });
    F.lines = [["A", "M", "B"], ["P", "M"], ["P", "A"], ["P", "B"]];
    F.ticks = [["A", "M", 1], ["M", "B", 1]]; F.ras = [["P", "M", "A"]];
    return { id:"perp-SAS", rel:"cong", test:"SAS", lay:"common", F, T1:["A", "M", "P"], T2:["B", "M", "P"], extra:[],
      words:"{M} is the midpoint of {AB}, and {PM} ⊥ {AB}.",
      facts:[fS("AM", "BM", "given"), fRA("AMP", "BMP"), fC("PM")],
      then:[{ L:fS("PA", "PB", "mcs") }, { h:"{P} is the same distance from {A} and {B}" }] };
  }
  function gTwoRight(){
    const L = rnd(50, 70) / 10, s = L * rnd(55, 74) / 100, x = s * s / L, y = s * Math.sqrt(L * L - s * s) / L, F = blank();
    Object.assign(F.pts, { A:[0, 0], B:[x, y], C:[L, 0], D:[x, -y] });
    F.lines = [["A", "B"], ["B", "C"], ["C", "D"], ["D", "A"], ["A", "C"]];
    F.ras = [["A", "B", "C"], ["A", "D", "C"]]; F.ticks = [["A", "B", 1], ["A", "D", 1]];
    const alt = Math.random() < .5;
    return { id:"tworight-RHS", rel:"cong", test:"RHS", lay:"common", F, T1:["A", "B", "C"], T2:["A", "D", "C"], extra:[],
      words:"∠{ABC} = ∠{ADC} = 90°, and {AB} = {AD}.",
      facts:[fRA("ABC", "ADC"), fC("AC"), fS("AB", "AD", "given")],
      then:alt ? [{ L:fA("BAC", "DAC", "mca") }, { h:"{AC} bisects ∠{BAD}" }] : [{ L:fS("BC", "DC", "mcs") }, { h:"{ABCD} is a kite: two pairs of adjacent sides are equal" }] };
  }
  function gBowtie(test){
    let r1, r2; do { r1 = rnd(28, 40) / 10; r2 = rnd(22, 34) / 10; } while(Math.abs(r1 - r2) < .4);
    const al = rnd(18, 32), be = rnd(18, 32), A = mul2(dirD(180 + al), r1), B = mul2(dirD(180 - be), r2), F = blank();
    Object.assign(F.pts, { A, B, M:[0, 0], D:mul2(A, -1), C:mul2(B, -1) });
    F.lines = [["A", "M", "D"], ["B", "M", "C"], ["A", "B"], ["D", "C"]];
    F.ticks = [["A", "M", 1], ["M", "D", 1]];
    const o = { id:"bowtie-" + test, rel:"cong", test, lay:"cross", F, T1:["A", "M", "B"], T2:["D", "M", "C"], extra:[] };
    if(test === "SAS"){
      F.ticks.push(["B", "M", 2], ["M", "C", 2]);
      o.words = "{AD} and {BC} bisect each other at {M}.";
      o.facts = [fS("AM", "DM", "given"), fA("AMB", "DMC", "vert"), fS("BM", "CM", "given")];
      o.then = [{ L:fA("MAB", "MDC", "mca") }, { h:"{AB} ∥ {DC}: the alternate angles are equal" }];
    } else {
      F.par = [["A", "B", 1], ["D", "C", 1]];
      o.words = "{AB} ∥ {DC}, and {M} is the midpoint of {AD}.";
      o.facts = [fA("MAB", "MDC", "alt", { par:"{AB} ∥ {DC}" }), fS("AM", "DM", "given"), fA("AMB", "DMC", "vert")];
      o.extra = [fA("MBA", "MCD", "alt", { par:"{AB} ∥ {DC}" })];
      o.then = [{ L:fS("BM", "CM", "mcs") }, { h:"{M} is the midpoint of {BC}" }];
    }
    return o;
  }
  function gPara(){
    const w = rnd(42, 60) / 10, s = rnd(10, 22) / 10, h = rnd(24, 34) / 10, F = blank();
    Object.assign(F.pts, { A:[0, 0], B:[w, 0], C:[w + s, h], D:[s, h] });
    F.lines = [["A", "B"], ["B", "C"], ["C", "D"], ["D", "A"], ["A", "C"]];
    F.par = [["A", "B", 1], ["D", "C", 1], ["A", "D", 2], ["B", "C", 2]];
    return { id:"para-AAS", rel:"cong", test:"AAS", lay:"common", F, T1:["A", "B", "C"], T2:["C", "D", "A"], extra:[],
      words:"{ABCD} is a parallelogram.",
      facts:[fA("BAC", "DCA", "alt", { par:"{AB} ∥ {DC}" }), fA("BCA", "DAC", "alt", { par:"{AD} ∥ {BC}" }), fC("AC")],
      then:[{ L:fS("AB", "CD", "mcs") }, { h:"the opposite sides of a parallelogram are equal" }] };
  }
  function gRect(){
    const w = rnd(46, 62) / 10, h = rnd(26, 36) / 10, F = blank();
    Object.assign(F.pts, { A:[0, 0], B:[w, 0], C:[w, h], D:[0, h] });
    F.lines = [["A", "B"], ["B", "C"], ["C", "D"], ["D", "A"], ["A", "C"], ["B", "D"]];
    F.ras = [["D", "A", "B"], ["A", "B", "C"]]; F.ticks = [["A", "D", 1], ["B", "C", 1]];
    return { id:"rect-SAS", rel:"cong", test:"SAS", lay:"overlap", F, T1:["D", "A", "B"], T2:["C", "B", "A"], extra:[],
      words:"∠{DAB} = ∠{CBA} = 90°, and {AD} = {BC}.",
      facts:[fS("DA", "CB", "given"), fRA("DAB", "CBA"), fC("AB")],
      then:[{ L:fS("DB", "CA", "mcs") }, { h:"the diagonals {AC} and {BD} are equal" }] };
  }
  function gOverlap(){
    const b = rnd(26, 36) / 10, h = rnd(44, 60) / 10, t = rnd(45, 60) / 100, F = blank();
    const A = [0, h], B = [-b, 0], C = [b, 0];
    Object.assign(F.pts, { A, B, C, D:lerp2(A, B, t), E:lerp2(A, C, t) });
    F.lines = [["A", "D", "B"], ["A", "E", "C"], ["B", "C"], ["B", "E"], ["C", "D"]];
    F.ticks = [["A", "D", 1], ["A", "E", 1]];
    return { id:"overlap-SAS", rel:"cong", test:"SAS", lay:"overlap", F, T1:["A", "B", "E"], T2:["A", "C", "D"], extra:[fA("ABC", "ACB", "iso", { tri:"ABC" })],
      words:"{AB} = {AC} and {AD} = {AE}.",
      facts:[fS("AB", "AC", "given"), fCA("BAE"), fS("AE", "AD", "given")],
      then:[{ L:fS("BE", "CD", "mcs") }] };
  }
  function gNested(){
    let a, b, d, x, A, ok = false;
    for(let t = 0; t < 400 && !ok; t++){
      a = pick([4, 5, 6, 8, 9, 10]); b = rnd(2, 8); d = rnd(3, 12); x = d * (a + b) / a;
      if(!isInt(x * 2) || x > 22 || x < 6) continue;
      const ph = rnd(56, 74); A = mul2(dirD(ph), a + b);
      const an = anglesOf([[0, 0], [x, 0], A]); if(Math.min(...an) < 30) continue;
      ok = true;
    }
    const F = blank(), B = [0, 0], C = [x, 0], tt = a / (a + b);
    Object.assign(F.pts, { A, B, C, D:lerp2(A, B, tt), E:lerp2(A, C, tt) });
    F.lines = [["A", "D", "B"], ["A", "E", "C"], ["D", "E"], ["B", "C"]];
    F.par = [["D", "E", 1], ["B", "C", 1]];
    F.lens = { AD:String(a), DB:String(b), DE:vs(d), BC:"x" };
    return { id:"nested-AAA", rel:"sim", test:"AAA", lay:"overlap", F, T1:["A", "D", "E"], T2:["A", "B", "C"], extra:[],
      words:"{DE} ∥ {BC}.",
      facts:[fCA("DAE"), fA("ADE", "ABC", "corr", { par:"{DE} ∥ {BC}" }), fA("AED", "ACB", "corr", { par:"{DE} ∥ {BC}" })],
      xs:"BC", kp:["AB", "AD"] };
  }
  function gCross(){
    let t0 = null, k = 2;
    for(let t = 0; t < 400; t++){
      const s = intTri(3, 7, 32); if(!s) continue;
      k = pick([2, 1.5, 3]); if(![s.a, s.b, s.c].every(v => isInt(v * k * 2))) continue;
      t0 = s; break;
    }
    if(!t0){ t0 = { a:4, b:5, c:6 }; k = 2; }
    const ac = t0.a, bc = t0.b, ab = t0.c, g = triData(triFromSides(bc, ac, ab)).C, a1 = 180 + g / 2, a2 = 180 - g / 2, F = blank();
    Object.assign(F.pts, { C:[0, 0], A:mul2(dirD(a1), ac), B:mul2(dirD(a2), bc), E:mul2(dirD(a1 + 180), ac * k), D:mul2(dirD(a2 + 180), bc * k) });
    F.lines = [["A", "C", "E"], ["B", "C", "D"], ["A", "B"], ["D", "E"]];
    F.par = [["A", "B", 1], ["D", "E", 1]];
    F.lens = { AC:String(ac), CE:vs(ac * k), AB:String(ab), DE:"x" };
    return { id:"cross-AAA", rel:"sim", test:"AAA", lay:"cross", F, T1:["A", "B", "C"], T2:["E", "D", "C"], extra:[],
      words:"{AB} ∥ {DE}.",
      facts:[fA("BAC", "DEC", "alt", { par:"{AB} ∥ {DE}" }), fA("ABC", "EDC", "alt", { par:"{AB} ∥ {DE}" }), fA("ACB", "ECD", "vert")],
      xs:"DE", kp:["CE", "CA"] };
  }
  function intTri(lo, hi, minA){
    for(let t = 0; t < 400; t++){
      const a = rnd(lo, hi), b = rnd(lo, hi), c = rnd(lo, hi);
      if(!okTri(a, b, c) || new Set([a, b, c]).size < 3) continue;
      const d = triData(triFromSides(a, b, c)); if(Math.min(d.A, d.B, d.C) < (minA || 30) || [d.A, d.B, d.C].some(x => Math.abs(x - 90) < 4)) continue;
      return { a, b, c };
    }
    return null;
  }
  function gNestedSAS(){
    let a = 4, e = 6, k = 2;
    for(let t = 0; t < 400; t++){
      k = pick([2, 3, 1.5, 2.5]); a = rnd(3, 9); e = rnd(3, 9);
      if(Math.abs(a - e) < 2 || !isInt(a * (k - 1) * 2) || !isInt(e * (k - 1) * 2) || !isInt(a * (k - 1)) && !isInt(e * (k - 1))) continue;
      if(a * k > 18 || e * k > 18) continue;
      break;
    }
    const th = rnd(46, 72), tilt = rnd(-10, 10), d1 = dirD(-90 - th / 2 + tilt), d2 = dirD(-90 + th / 2 + tilt), F = blank();
    Object.assign(F.pts, { A:[0, 0], D:mul2(d1, a), B:mul2(d1, a * k), E:mul2(d2, e), C:mul2(d2, e * k) });
    F.lines = [["A", "D", "B"], ["A", "E", "C"], ["D", "E"], ["B", "C"]];
    F.lens = { AD:String(a), DB:vs(a * (k - 1)), AE:String(e), EC:vs(e * (k - 1)) };
    return { id:"nested-SAS", rel:"sim", test:"SAS", lay:"overlap", F, T1:["A", "D", "E"], T2:["A", "B", "C"], extra:[], k,
      words:"",
      facts:[fQ("AB", "AD"), fCA("DAE"), fQ("AC", "AE")],
      then:[{ L:fA("ADE", "ABC", "msa") }, { h:"{DE} ∥ {BC}: the corresponding angles are equal" }] };
  }
  function gRightAlt(){
    const [d, c] = pick([[4, 9], [2, 8], [3, 12], [4, 16], [9, 16], [8, 18], [5, 20]]), x = Math.sqrt(d * c), F = blank();
    Object.assign(F.pts, { A:[0, 0], D:[d, 0], C:[c, 0], B:[d, Math.sqrt(x * x - d * d)] });
    F.lines = [["A", "D", "C"], ["A", "B"], ["B", "C"], ["B", "D"]];
    F.ras = [["A", "D", "B"], ["A", "B", "C"]];
    F.lens = { AD:String(d), DC:String(c - d), AB:"x" };
    return { id:"rightalt-AAA", rel:"sim", test:"AAA", lay:"overlap", F, T1:["A", "D", "B"], T2:["A", "B", "C"], extra:[],
      words:"∠{ABC} = 90°, and {BD} ⊥ {AC}.",
      facts:[fCA("DAB"), fRA("ADB", "ABC"), fA("ABD", "ACB", "tri")],
      xs:"AB", kp:null, rt:{ d, c, x } };
  }
  /* the generators, filed by what they prove and how the figure is drawn */
  const GENS = [
    { id:"apart-cong-SSS", rel:"cong", lay:"apart", f:() => gApart("cong", "SSS") }, { id:"apart-cong-SAS", rel:"cong", lay:"apart", f:() => gApart("cong", "SAS") },
    { id:"apart-cong-AAS", rel:"cong", lay:"apart", f:() => gApart("cong", "AAS") }, { id:"apart-cong-RHS", rel:"cong", lay:"apart", f:() => gApart("cong", "RHS") },
    { id:"apart-sim-SSS", rel:"sim", lay:"apart", f:() => gApart("sim", "SSS") }, { id:"apart-sim-SAS", rel:"sim", lay:"apart", f:() => gApart("sim", "SAS") },
    { id:"apart-sim-AAA", rel:"sim", lay:"apart", f:() => gApart("sim", "AAA") }, { id:"apart-sim-RHS", rel:"sim", lay:"apart", f:() => gApart("sim", "RHS") },
    { id:"kite-SSS", rel:"cong", lay:"common", f:() => gKite("SSS"), rel4:true }, { id:"kite-SAS", rel:"cong", lay:"common", f:() => gKite("SAS"), rel4:true },
    { id:"iso-RHS", rel:"cong", lay:"common", f:() => gIso("RHS"), rel4:true }, { id:"iso-SAS", rel:"cong", lay:"common", f:() => gIso("SAS"), rel4:true },
    { id:"perp-SAS", rel:"cong", lay:"common", f:gPerp }, { id:"tworight-RHS", rel:"cong", lay:"common", f:gTwoRight, rel4:true },
    { id:"para-AAS", rel:"cong", lay:"common", f:gPara, rel4:true },
    { id:"bowtie-SAS", rel:"cong", lay:"cross", f:() => gBowtie("SAS") }, { id:"bowtie-AAS", rel:"cong", lay:"cross", f:() => gBowtie("AAS") },
    { id:"cross-AAA", rel:"sim", lay:"cross", f:gCross },
    { id:"rect-SAS", rel:"cong", lay:"overlap", f:gRect, rel4:true }, { id:"overlap-SAS", rel:"cong", lay:"overlap", f:gOverlap, rel5:true },
    { id:"nested-AAA", rel:"sim", lay:"overlap", f:gNested }, { id:"nested-SAS", rel:"sim", lay:"overlap", f:gNestedSAS },
    { id:"rightalt-AAA", rel:"sim", lay:"overlap", f:gRightAlt }
  ];

  /* ---------------- other letters, now and then ---------------- */
  function relabel(o, from, to){
    const m = {}; from.forEach((l, i) => { m[l] = to[i]; });
    const L = s => s.split("").map(ch => m[ch] || ch).join("");
    const W = s => s ? s.replace(/\{([A-Z]+)\}/g, (z, t) => "{" + L(t) + "}") : s;
    const F = o.F, pts = {};
    Object.keys(F.pts).forEach(n => { pts[L(n)] = F.pts[n]; });
    F.pts = pts; F.lines = F.lines.map(l => l.map(L));
    F.ticks = F.ticks.map(t => [L(t[0]), L(t[1]), t[2]]); F.arcs = F.arcs.map(t => [L(t[0]), L(t[1]), L(t[2]), t[3]]);
    F.ras = F.ras.map(t => t.map(L)); F.par = F.par.map(t => [L(t[0]), L(t[1]), t[2]]);
    const lens = {}; Object.keys(F.lens).forEach(s => { lens[L(s)] = F.lens[s]; }); F.lens = lens;
    const fx = f => { const g = Object.assign({}, f); ["a", "b", "tri"].forEach(p => { if(g[p]) g[p] = L(g[p]); }); if(g.par) g.par = W(g.par); return g; };
    o.T1 = o.T1.map(L); o.T2 = o.T2.map(L); o.words = W(o.words);
    o.facts = o.facts.map(fx); o.extra = (o.extra || []).map(fx);
    if(o.then) o.then = o.then.map(t => t.L ? { L:fx(t.L) } : { h:W(t.h) });
    if(o.xs) o.xs = L(o.xs); if(o.kp) o.kp = o.kp.map(L);
    return o;
  }

  /* ---------------- a problem, ready to use ---------------- */
  function finish(o){
    const P = o, F = P.F;
    if(P.ori){ Object.keys(F.pts).forEach(n => { F.pts[n] = orient(F.pts[n], P.ori); }); }
    P.sym = P.rel === "cong" ? "≡" : "~";
    P.T1s = P.T1.join(""); P.T2s = P.T2.join("");
    P.facts.forEach(f => { if(f.k === "ratio") f.v = rx(fLen(F, f.a) / fLen(F, f.b)); });
    /* what we know: the marks, the words, and what the figure itself tells us */
    P.K = new Map();
    const addK = (f, rs) => { const key = fKey(F, f); if(!key) return; if(!P.K.has(key)) P.K.set(key, new Set()); rs.forEach(r => P.K.get(key).add(r)); };
    P.facts.concat(P.extra || []).forEach(f => { if(f.k !== "ratio" && f.r !== "tri") addK(f, [f.r]); });
    P.parOf = {}; P.facts.concat(P.extra || []).forEach(f => { if(f.par) P.parOf[fKey(F, f)] = f.par; });
    /* what we only know once the triangles are proved congruent (or similar): every other pair of matching parts */
    P.cons = new Set(); P.consL = [];
    for(let i = 0; i < 3; i++){
      const s1 = tSide(P.T1s, i), s2 = tSide(P.T2s, i), a1 = tAng(P.T1s, P.T1[i]), a2 = tAng(P.T2s, P.T2[i]);
      if(P.rel === "cong" && sk(s1) !== sk(s2)){ const L = fS(s1, s2, "mcs"), key = fKey(F, L); if(!P.K.has(key)){ P.cons.add(key); P.consL.push(L); } }
      if(akey(F, a1) !== akey(F, a2)){ const L = fA(a1, a2, P.rel === "cong" ? "mca" : "msa"), key = fKey(F, L); if(!P.K.has(key)){ P.cons.add(key); P.consL.push(L); } }
    }
    /* what follows, for a pair of similar triangles: the unknown side x */
    if(P.rel === "sim" && P.xs){
      if(P.rt){
        const { d, c, x } = P.rt;
        P.then = [
          { h:`${RAT_H("{AB}", "{AD}")} = ${RAT_H("{AC}", "{AB}")}`, r:"mss" },
          { h:`{AC} = {AD} + {DC} = ${d} + ${vs(c - d)} = ${c}` },
          { h:`${RAT_H("<i>x</i>", String(d))} = ${RAT_H(String(c), "<i>x</i>")}` },
          { h:`<i>x</i>² = ${d} × ${c} = ${d * c}` },
          { h:`<i>x</i> = √${d * c} = ${vs(x)}`, ans:true }
        ];
        P.xv = x;
      } else {
        const ix = sideIdx(P.T2s, P.xs) >= 0 ? sideIdx(P.T2s, P.xs) : sideIdx(P.T1s, P.xs), inT2 = sideIdx(P.T2s, P.xs) >= 0;
        const xm = inT2 ? tSide(P.T1s, ix) : tSide(P.T2s, ix), xv = knownLen(P, xm), kp = P.kp, k0 = knownLen(P, kp[0]), k1 = knownLen(P, kp[1]);
        const kk = k0.v / k1.v, x = rx(inT2 ? xv.v * kk : xv.v / kk);
        P.xv = x; P.then = [{ h:`${RAT_H("{" + P.xs + "}", "{" + xm + "}")} = ${RAT_H("{" + kp[0] + "}", "{" + kp[1] + "}")}`, r:"mss" }];
        [[kp[0], k0], [kp[1], k1], [xm, xv]].forEach(([s, kv]) => { if(kv.parts && kv.parts.length > 1) P.then.push({ h:`{${s}} = ${kv.parts.map(p => "{" + p[0] + "}").join(" + ")} = ${kv.parts.map(p => vs(p[1])).join(" + ")} = ${vs(kv.v)}` }); });
        P.then.push({ h:`${RAT_H("<i>x</i>", vs(xv.v))} = ${RAT_H(vs(k0.v), vs(k1.v))}` });
        P.then.push({ h:`<i>x</i> = ${vs(xv.v)} × ${RAT_H(vs(k0.v), vs(k1.v))} = ${vs(x)}`, ans:true });
      }
    }
    /* the goal for Find the triangles: the first thing that follows */
    const t0 = P.then && P.then[0];
    P.goal = P.rel === "sim" && P.xs ? "find" : t0 && t0.L ? t0.L : null;
    P.prop = P.then ? (P.then.find(t => t.h && !t.r && P.rel === "cong") || null) : null;
    P.tris = trisOf(F);
    return P;
  }
  /* a ratio written as a fraction (names in braces are drawn as names) */
  const RAT_H = (n, d) => `[[${n}|${d}]]`;
  function makeProblem(set, tab){
    let pool = GENS.filter(g => (set.rel === "mix" || g.rel === set.rel) && (set.lay === "mix" || g.lay === set.lay));
    if(tab === 1 && set.lay === "mix") pool = pool.filter(g => g.lay !== "apart");
    if(tab === 4 && set.lay === "mix") pool = pool.filter(g => g.lay !== "apart" || g.rel === "sim");
    if(!pool.length) pool = GENS.filter(g => set.rel === "mix" || g.rel === set.rel);
    const g = pick(pool);
    for(let t = 0; t < 20; t++){
      let o = g.f();
      if(g.rel4 && Math.random() < .4){ const from = ["A", "B", "C", "D"], to = pick(LET4); if(!Object.keys(o.F.pts).some(n => !from.includes(n))) o = relabel(o, from, to); }
      if(g.rel5 && Math.random() < .4) o = relabel(o, ["A", "B", "C", "D", "E"], ["P", "Q", "R", "S", "T"]);
      o.ori = o.lay === "apart" ? null : ORI();
      o.gid = g.id;
      const P = finish(o);
      if(probOK(P)) return P;
    }
    return finish(gKite("SSS"));
  }
  /* every problem is checked before it is used: the model proof passes, every fact is true */
  function probOK(P){
    try {
      if(!P.facts.every(f => f.k === "ratio" || fTrue(P.F, f))) return false;
      const res = checkProof(P, P.facts, { t1:P.T1s, t2:P.T2s, sym:P.sym, test:P.test });
      return res.ok;
    } catch(e){ return false; }
  }

  /* ---------------- the checker ---------------- */
  function lineCheck(P, L){
    const F = P.F, no = (why, msg) => ({ ok:false, why, msg });
    if(!L || !L.k) return no("shape", "Write a statement.");
    if(L.k === "eqS" && (!segOK(F, L.a) || !segOK(F, L.b))) return no("shape", "That isn't a side in the figure.");
    if(L.k === "com" && !segOK(F, L.a)) return no("shape", "That isn't a side in the figure.");
    if((L.k === "eqA" || L.k === "ra") && (!angOK(F, L.a) || !angOK(F, L.b))) return no("shape", "That isn't an angle in the figure.");
    if(L.k === "comA" && !angOK(F, L.a)) return no("shape", "That isn't an angle in the figure.");
    if(L.k === "ratio"){
      const a = knownLen(P, L.a), b = knownLen(P, L.b);
      if(!segOK(F, L.a) || !segOK(F, L.b)) return no("shape", "That isn't a side in the figure.");
      if(!a || !b) return no("unknown", "We don't know both of those lengths.");
      if(L.v == null || Math.abs(a.v / b.v - L.v) > 1e-4 * Math.max(1, Math.abs(L.v))) return no("false", `That doesn't work out: ${L.a} ÷ ${L.b} = ${vs(a.v)} ÷ ${vs(b.v)}.`);
      return { ok:true };
    }
    if(L.k === "com"){ const t1 = P.T1s.includes(L.a[0]) && P.T1s.includes(L.a[1]), t2 = P.T2s.includes(L.a[0]) && P.T2s.includes(L.a[1]); if(!(t1 && t2)) return no("com", `${L.a} isn't a side of both triangles.`); }
    if(L.k === "comA"){ const v = L.a[1]; if(!(P.T1s.includes(v) && P.T2s.includes(v) && akey(F, L.a) === akey(F, tAng(P.T1s, v)) && akey(F, L.a) === akey(F, tAng(P.T2s, v)))) return no("com", `That angle isn't in both triangles.`); }
    if(!fTrue(F, L)) return no("false", "That isn't true in this figure.");
    const key = fKey(F, L), rs = P.K.get(key);
    if(L.r === "looks") return no("looks", "We can't go by how it looks: every line needs a reason.");
    if(!rs){
      if(L.r === "tri" && L.k === "eqA") return { ok:"defer" };
      if(P.cons.has(key)) return no("circ", `True, but we only know this once the triangles are proved ${P.rel === "cong" ? "congruent" : "similar"}.`);
      return no("unknown", "Nothing given or marked tells us this.");
    }
    if(!L.r) return no("reason", "This line needs a reason.");
    if(!rs.has(L.r)){
      if(L.r === "tri" && L.k === "eqA") return { ok:"defer" };
      return no("reason", `True, but the reason isn't "${RSN[L.r] ? RSN[L.r].t : L.r}".`);
    }
    return { ok:true };
  }
  /* does t1 → t2 match corner for corner? */
  function corrOK(P, t1, t2){
    const F = P.F;
    for(let i = 0; i < 3; i++) if(Math.abs(fAng(F, tAng(t1, t1[i])) - fAng(F, tAng(t2, t2[i]))) > 1e-3) return false;
    const r = [0, 1, 2].map(i => fLen(F, tSide(t2, i)) / fLen(F, tSide(t1, i)));
    if(P.rel === "cong") return r.every(x => Math.abs(x - 1) < 1e-6);
    return r.every(x => Math.abs(x - r[0]) < 1e-6);
  }
  /* which matching parts each line gives, under the conclusion's matching */
  function piecesOf(P, lines, lr, t1, t2){
    const F = P.F, sides = {}, angs = {}, rats = {}, map = {};
    for(let i = 0; i < 3; i++) map[t1[i]] = t2[i];
    const mapS = s => s.split("").map(x => map[x] || "?").join("");
    lines.forEach((L, j) => {
      const r = lr[j]; if(!(r.ok === true || r.ok === "defer")) return;
      if(L.k === "eqS" || L.k === "com"){
        const a = L.a, b = L.k === "com" ? L.a : L.b;
        for(const [x, y] of [[a, b], [b, a]]){ const i = sideIdx(t1, x); if(i >= 0 && sk(mapS(x)) === sk(y) && sideIdx(t2, y) >= 0){ if(sides[i] == null) sides[i] = j; return; } }
        r.nomatch = true; return;
      }
      if(isAng(L)){
        const a = L.a, b = L.k === "comA" ? L.a : L.b;
        for(const [x, y] of [[a, b], [b, a]]){
          const v = t1.split("").find(q => akey(F, tAng(t1, q)) === akey(F, x));
          if(v && akey(F, tAng(t2, map[v])) === akey(F, y)){ const i = t1.indexOf(v); if(!angs[i]) angs[i] = { j, right:Math.abs(fAng(F, x) - 90) < 1e-4, defer:r.ok === "defer" }; return; }
        }
        r.nomatch = true; return;
      }
      if(L.k === "ratio"){
        let i = sideIdx(t1, L.b); if(i >= 0 && sk(mapS(L.b)) === sk(L.a)){ rats[i] = { j, v:L.v, dir:2 }; return; }
        i = sideIdx(t1, L.a); if(i >= 0 && sk(mapS(L.a)) === sk(L.b)){ rats[i] = { j, v:1 / L.v, dir:1 }; return; }
        r.nomatch = true;
      }
    });
    /* the angle sum gives a third pair of angles only once the other two pairs are in */
    Object.keys(angs).forEach(i => {
      const a = angs[i]; if(!a.defer) return;
      const others = [0, 1, 2].filter(x => x !== +i);
      const fine = others.every(x => angs[x] && !angs[x].defer && angs[x].j < a.j);
      const r = lr[a.j];
      if(fine){ r.ok = true; } else { r.ok = false; r.why = "tri"; r.msg = "The angle sum gives the third pair of angles only after the other two pairs are shown equal."; delete angs[i]; }
    });
    lr.forEach(r => { if(r.ok === "defer"){ r.ok = false; r.why = "reason"; r.msg = "True, but the reason isn't \"angle sum of a triangle\"."; } });
    return { sides, angs, rats };
  }
  const pairsOf = a => { const out = []; for(let i = 0; i < a.length; i++) for(let j = i + 1; j < a.length; j++) out.push([a[i], a[j]]); return out; };
  const between = (m, a, b) => m > Math.min(a, b) && m < Math.max(a, b);
  const ksOf = o => Object.keys(o).map(Number);
  function sameR(R, ids){ return ids.every(i => R[i].dir === R[ids[0]].dir) && ids.every(i => Math.abs(R[i].v - R[ids[0]].v) < 1e-6); }
  /* does the set of pieces make the test? (SAS: the angle between the sides, written between them) */
  function meets(P, pc, t, loose){
    const S = pc.sides, A = pc.angs, R = pc.rats, sS = ksOf(S), sA = ksOf(A), sR = ksOf(R);
    if(P.rel === "cong"){
      if(t === "SSS") return sS.length === 3;
      if(t === "SAS") return pairsOf(sS).some(([i, j]) => { const v = 3 - i - j, a = A[v]; return a && (loose || between(a.j, S[i], S[j])); });
      if(t === "AAS") return sA.length >= 2 && sS.length >= 1;
      if(t === "RHS") return sA.some(v => A[v].right && S[v] != null && sS.some(i => i !== v));
      return false;
    }
    if(t === "AAA") return sA.length === 3;
    if(t === "SSS") return sR.length === 3 && sameR(R, sR);
    if(t === "SAS") return pairsOf(sR).some(([i, j]) => { const v = 3 - i - j, a = A[v]; return a && sameR(R, [i, j]) && (loose || between(a.j, R[i].j, R[j].j)); });
    if(t === "RHS") return sA.some(v => A[v].right && R[v] && sR.some(i => i !== v && sameR(R, [i, v])));
    return false;
  }
  function testCheck(P, pc, test){
    const no = (why, msg) => ({ ok:false, why, msg }), cong = P.rel === "cong";
    if(!test) return no("test", "Name the test.");
    if(cong && test === "AAA") return no("aaa", "AAA is not a test for congruent triangles: three angles fix the shape, not the size.");
    if(test === "SSA" || test === "ASS") return no("ssa", "SSA is not a test: two sides and an angle that isn't between them can make two different triangles.");
    if(meets(P, pc, test)) return { ok:true };
    if(test === "SAS"){
      const S2 = cong ? pc.sides : pc.rats, ii = ksOf(S2);
      if(ii.length >= 2){
        if(meets(P, pc, "SAS", true)) return no("sasOrder", cong ? "For SAS, write it in order: a side, the angle between the sides, then the other side." : "For SAS, write it in order: a ratio, the angle between the sides, then the other ratio.");
        if(ksOf(pc.angs).length) return no("ssa", "That angle isn't between the two sides: that's SSA, which is not a test.");
      }
    }
    if(!cong && ksOf(pc.rats).length >= 2 && !sameR(pc.rats, ksOf(pc.rats))){
      const R = pc.rats, d = ksOf(R).every(i => R[i].dir === R[ksOf(R)[0]].dir);
      return no("ratio", d ? "The ratios aren't all the same: the sides are not in the same ratio." : "Write every ratio the same way round: the second triangle's side over the first's.");
    }
    const got = TESTS[P.rel].filter(t => meets(P, pc, t));
    if(got.length) return no("test", `These lines make ${got[0]}, not ${test}.`);
    return no("few", `Not enough for ${test}: it needs ${NEED[P.rel][test]}.`);
  }
  function conclCheck(P, lines, lr, c){
    const no = (why, msg) => ({ ok:false, why, msg });
    if(!c || !c.t1 || !c.t2 || c.t1.length !== 3 || c.t2.length !== 3) return no("open", "Finish the last line: name both triangles.");
    const A = sk(P.T1s), B = sk(P.T2s), s1 = sk(c.t1), s2 = sk(c.t2);
    if(!((s1 === A && s2 === B) || (s1 === B && s2 === A))) return no("tris", "Those aren't the two triangles.");
    if(c.sym && c.sym !== P.sym) return P.rel === "sim" ? no("sym", "The sides are in a ratio, not equal: the triangles are similar (~), not congruent.") : no("sym", "They are the same size: prove they are congruent (≡).");
    if(!c.sym) return no("sym", P.rel === "sim" ? "Choose ~ (similar)." : "Choose ≡ (congruent).");
    if(!corrOK(P, c.t1, c.t2)) return no("order", "The corners aren't in matching order.");
    const pc = piecesOf(P, lines, lr, c.t1, c.t2);
    const r = testCheck(P, pc, c.test);
    r.pc = pc;
    return r;
  }
  function checkProof(P, lines, c){
    const lr = lines.map(L => lineCheck(P, L));
    const cr = conclCheck(P, lines, lr, c);
    lr.forEach(r => { if(r.ok === "defer"){ r.ok = false; r.why = "reason"; r.msg = "True, but the reason isn't \"angle sum of a triangle\"."; } });
    return { lines:lr, c:cr, ok:lr.length > 0 && lr.every(r => r.ok === true) && cr.ok === true };
  }

  /* ---------------- the bank of lines to choose from ---------------- */
  function bankFor(P){
    const F = P.F, good = P.facts.map(f => Object.assign({ good:true }, f)), bad = [];
    const cand = [];
    const fig = P.facts.filter(f => f.r && RCONF[f.r] && f.r !== "given");
    const wr = pick(fig.length ? fig : P.facts.filter(f => f.r && RCONF[f.r]));
    if(wr) cand.push(Object.assign({}, wr, { r:pick(RCONF[wr.r]) }));
    if(P.consL.length){ const c = pick(P.consL); cand.push(Object.assign({}, c, { r:pick(["given", "looks"]) })); }
    if(P.rel === "cong"){
      const s1 = P.T1.map((v, i) => tSide(P.T1s, i)), s2 = P.T2.map((v, i) => tSide(P.T2s, i));
      const unequal = [];
      s1.forEach(a => s2.forEach(b => { if(sk(a) !== sk(b) && Math.abs(fLen(F, a) - fLen(F, b)) > 1e-3) unequal.push([a, b]); }));
      if(unequal.length){ const u = pick(unequal); cand.push(fS(u[0], u[1], "given")); }
    } else {
      const rf = P.facts.filter(f => f.k === "ratio");
      if(rf.length){ const f = pick(rf); cand.push(Object.assign({}, f, { v:rx(f.v + pick([.5, 1, -.5])) })); }
      if(P.consL.length > 1){ const c = pick(P.consL); cand.push(Object.assign({}, c, { r:"looks" })); }
    }
    /* more if needed: a pair of angles that don't match, or a true line with no reason */
    for(let i = 0; i < 3; i++) for(let j = 0; j < 3; j++){
      if(i === j) continue;
      const a1 = tAng(P.T1s, P.T1[i]), a2 = tAng(P.T2s, P.T2[j]);
      if(Math.abs(fAng(F, a1) - fAng(F, a2)) > 2 && akey(F, a1) !== akey(F, a2)) cand.push(fA(a1, a2, pick(["vert", "corr", "alt", "given"])));
    }
    const near = cand.slice(0, 3).concat(shuffle(cand.slice(3)));
    near.forEach(f => { if(bad.length >= 3) return; const r = lineCheck(P, f); if(r.ok !== true && r.ok !== "defer" && !bad.some(b => sameLine(b, f) || fKey(F, b) === fKey(F, f)) && !good.some(g => sameLine(g, f))) bad.push(Object.assign({ good:false }, f)); });
    if(bad.length < 2){ const f = pick(P.facts.filter(x => x.k !== "ratio")); if(f) bad.push(Object.assign({}, f, { r:"looks", good:false })); }
    const lines = shuffle(good.concat(bad));
    /* the last line: the right one, the corners out of order, another test, the other symbol */
    const right = { t1:P.T1s, t2:P.T2s, sym:P.sym, test:P.test, good:true };
    const opts = [right];
    const wo = wrongOrder(P); if(wo) opts.push({ t1:P.T1s, t2:wo, sym:P.sym, test:P.test });
    const wt = wrongTest(P); if(wt) opts.push({ t1:P.T1s, t2:P.T2s, sym:P.sym, test:wt });
    opts.push({ t1:P.T1s, t2:P.T2s, sym:P.sym === "≡" ? "~" : "≡", test:P.rel === "sim" ? (P.test === "AAA" ? "AAS" : P.test) : P.test === "AAS" ? "AAA" : P.test });
    return { lines, concl:shuffle(opts) };
  }
  const sameLine = (a, b) => a.k === b.k && a.a === b.a && a.b === b.b && a.r === b.r && a.v === b.v;
  function wrongOrder(P){
    const t = P.T2s, perms = [t[0] + t[2] + t[1], t[1] + t[0] + t[2], t[2] + t[1] + t[0], t[1] + t[2] + t[0], t[2] + t[0] + t[1]];
    const bad = perms.filter(x => !corrOK(P, P.T1s, x));
    return bad.length ? pick(bad.slice(0, 3)) : null;
  }
  function wrongTest(P){
    const pc = checkProof(P, P.facts, { t1:P.T1s, t2:P.T2s, sym:P.sym, test:P.test }).c.pc;
    const near = { cong:{ SSS:["SAS"], SAS:["SSS", "AAS"], AAS:["SAS", "AAA"], RHS:["SAS", "SSS"] }, sim:{ AAA:["SAS", "SSS"], SSS:["SAS", "AAA"], SAS:["SSS", "AAA"], RHS:["SAS", "SSS"] } }[P.rel][P.test];
    const ok = near.filter(t => !(pc && meets(P, pc, t, true)));
    return ok.length ? pick(ok) : null;
  }

  /* ---------------- a proof with one mistake ---------------- */
  function flawKinds(P){
    const k = ["order", "test", "reason"];
    if(P.test === "SAS") k.push("sasOrder", "sasOrder");
    if(P.rel === "cong" && P.consL.some(c => c.k === "eqS")) k.push("assume");
    if(P.rel === "cong" && P.facts.filter(isAng).length >= 2 && P.facts.some(f => f.k === "eqS" || f.k === "com")) k.push("aaa");
    if(P.rel === "sim") k.push("sym");
    if(P.facts.some(f => f.k === "com" || f.r === "given")) k.push("looks");
    if(!P.facts.some(f => f.r && RCONF[f.r])) k.splice(k.indexOf("reason"), 1);
    return k;
  }
  function makeFlaw(P, kind){
    const lines = P.facts.map(f => Object.assign({}, f)), c = { t1:P.T1s, t2:P.T2s, sym:P.sym, test:P.test };
    const out = { kind, lines, c, bad:"c", why:"", fixLines:null, fixC:null };
    const right = Object.assign({}, c);
    if(kind === "order"){
      const wo = wrongOrder(P); if(!wo) return null;
      c.t2 = wo; out.fixC = right;
      const i = [0, 1, 2].find(j => wo[j] !== P.T2s[j]);
      out.why = `The corners aren't in matching order: ${P.T1s[i]} matches ${P.T2s[i]}, not ${wo[i]}.`;
    } else if(kind === "test"){
      const wt = wrongTest(P); if(!wt) return null;
      c.test = wt; out.fixC = right;
      out.why = `These lines make ${P.test} (${NEED[P.rel][P.test]}), not ${wt}.`;
    } else if(kind === "reason"){
      const ix = lines.map((f, j) => j).filter(j => lines[j].r && RCONF[lines[j].r]); if(!ix.length) return null;
      const j = pick(ix.filter(x => lines[x].r !== "given").length ? ix.filter(x => lines[x].r !== "given") : ix), was = lines[j].r, now = pick(RCONF[was].filter(r => r !== "looks"));
      lines[j] = Object.assign({}, lines[j], { r:now }); out.bad = j;
      out.fixLines = P.facts.map(f => Object.assign({}, f)); out.fixAt = j;
      out.why = `This is true, but not because of ${RSN[now].t}: the reason is ${RSN[was].w(P.facts[j])}.`;
    } else if(kind === "sasOrder"){
      const ai = lines.findIndex(isAng); if(ai < 0) return null;
      const a = lines.splice(ai, 1)[0]; lines.push(a);
      out.bad = lines.length - 1; out.fixLines = P.facts.map(f => Object.assign({}, f)); out.fixAt = ai;
      out.why = `For SAS the angle must be the one between the two sides, written between them: side, angle, side. Written last, it reads as SSA, which is not a test.`;
    } else if(kind === "assume"){
      const cs = P.consL.filter(x => x.k === "eqS"); if(!cs.length) return null;
      const L = Object.assign({}, pick(cs), { r:"mcs" }), at = rnd(0, lines.length - 1);
      lines.splice(at, 0, L); out.bad = at; out.fixLines = P.facts.map(f => Object.assign({}, f)); out.fixAt = -1;
      out.why = "This is what the triangles being congruent tells us, so it can't be used to prove they are congruent. Leave it out.";
    } else if(kind === "aaa"){
      const si = lines.findIndex(f => f.k === "eqS" || f.k === "com"), angI = [0, 1, 2].filter(i => P.facts.some(f => isAng(f) && angIdx(P, f) === i));
      if(si < 0 || angI.length < 2) return null;
      const third = [0, 1, 2].find(i => !angI.includes(i));
      if(third == null) return null;
      const L = fA(tAng(P.T1s, P.T1[third]), tAng(P.T2s, P.T2[third]), "tri");
      const removed = lines.splice(si, 1, L)[0];
      c.test = "AAA"; out.bad = "c"; out.fixLines = P.facts.map(f => Object.assign({}, f)); out.fixC = right; out.fixAt = si;
      out.why = `AAA is not a test for congruent triangles: three angles fix the shape, not the size. Use the side: ${lineText(P, removed)} makes ${P.test}.`;
    } else if(kind === "sym"){
      c.sym = "≡"; out.fixC = right;
      out.why = "The sides are in a ratio, not equal: the triangles are the same shape but not the same size. They are similar (~), not congruent.";
    } else if(kind === "looks"){
      const ji = lines.map((f, j) => j).filter(j => lines[j].k === "com" || lines[j].r === "given"); if(!ji.length) return null;
      const j = pick(ji); lines[j] = Object.assign({}, lines[j], { r:"looks" }); out.bad = j;
      out.fixLines = P.facts.map(f => Object.assign({}, f)); out.fixAt = j;
      out.why = `We can't go by how it looks: every line needs a reason. This one is ${P.facts[j].k === "com" ? "a common side" : "given (it is marked)"}.`;
    }
    const res = checkProof(P, lines, c);
    if(res.ok) return null;
    return out;
  }
  function angIdx(P, f){ const v = P.T1.find(q => akey(P.F, tAng(P.T1s, q)) === akey(P.F, f.a) || akey(P.F, tAng(P.T1s, q)) === akey(P.F, f.b || f.a)); return v ? P.T1.indexOf(v) : -1; }
  function flawFor(P){ const ks = shuffle(flawKinds(P)); for(const k of ks){ const f = makeFlaw(P, k); if(f) return f; } return null; }

  /* ---------------- a line in words (plain text) ---------------- */
  function lineText(P, L){
    const F = P.F, nm = a => angNm(F, a);
    if(L.k === "eqS") return `${L.a} = ${L.b}`;
    if(L.k === "eqA") return `∠${nm(L.a)} = ∠${nm(L.b)}`;
    if(L.k === "ra") return `∠${nm(L.a)} = ∠${nm(L.b)} = 90°`;
    if(L.k === "com") return `${L.a} is common`;
    if(L.k === "comA") return `∠${nm(L.a)} is common`;
    if(L.k === "ratio"){ const a = knownLen(P, L.a), b = knownLen(P, L.b); return `${L.a}/${L.b} = ${a ? vs(a.v) : "?"}/${b ? vs(b.v) : "?"}`; }
    return "";
  }

  /* =====================================================================
     STATE AND SETTINGS
     ===================================================================== */
  const TABS = [1, 2, 3, 4, 5];
  const S = { set:{ tab:1, rel:"mix", lay:"mix", bmode:"bank", pred:true }, P:null, flaw:null, step:0, pr:1, tw:null, vote:{}, bld:null, settle:0 };
  const save = () => {};
  function setTab(t){ S.set.tab = t; }
  const HIDE = (k, s) => HOOK.hide(k, s);

  /* ---------------- maths as HTML ---------------- */
  const NUM = s => `<span class="num">${s}</span>`;
  const FR = (n, d) => `<span class="fr"><span class="fn">${n}</span><span class="fd">${d}</span></span>`;
  const LV = (t, cls) => `<i class="lv${cls ? " " + cls : ""}">${t}</i>`;
  const XV = LV("x", "cUnk");
  const PT = s => `<span class="pt">${s}</span>`;
  const TRI = s => `<span class="nw">△${PT(s)}</span>`;
  const ANG = s => `<span class="nw">∠${PT(s)}</span>`;
  /* names written in braces in the problems ({AB} ∥ {DC}) */
  const B = s => (s || "").replace(/\{([A-Z]+)\}/g, (z, t) => PT(t));
  const BT = s => (s || "").replace(/\{([A-Z]+)\}/g, "$1");
  /* a ratio [[a|b]] inside a line of working */
  const RH = s => s.replace(/\[\[([^|\]]+)\|([^\]]+)\]\]/g, (z, n, d) => FR(B(n), B(d)));
  const MC = ["#dc2626", "#15803d", "#2563eb"];          /* matching corners */
  const FCOL = ["#db2777", "#7c3aed", "#0d9488", "#ca8a04"]; /* the facts, in order */
  const PINK = "#db2777", SEL = "#f59e0b";
  const colr = (s, c) => c ? `<span style="color:${c}">${s}</span>` : s;
  const SYMW = { "≡":"congruent", "~":"similar" };

  /* a line of a proof as HTML: the statement, then (the reason) */
  function stmtHTML(P, L){
    const F = P.F, nm = a => angNm(F, a);
    if(L.k === "eqS") return `${PT(L.a)} = ${PT(L.b)}`;
    if(L.k === "eqA") return `${ANG(nm(L.a))} = ${ANG(nm(L.b))}`;
    if(L.k === "ra") return `${ANG(nm(L.a))} = ${ANG(nm(L.b))} = ${NUM("90")}°`;
    if(L.k === "com") return `${PT(L.a)} is common`;
    if(L.k === "comA") return `${ANG(nm(L.a))} is common`;
    if(L.k === "ratio"){ const a = knownLen(P, L.a), b = knownLen(P, L.b); return `${FR(PT(L.a), PT(L.b))} = ${FR(NUM(a ? vs(a.v) : "?"), NUM(b ? vs(b.v) : "?"))} = ${NUM(vs(L.v))}`; }
    return "";
  }
  const rsnText = L => L.r && RSN[L.r] ? RSN[L.r].w(L) : "";
  function lineHTML(P, L, o){
    o = o || {};
    const r = rsnText(L);
    return `<span class="pfS">${colr(stmtHTML(P, L), o.c)}</span>${r ? `<span class="pfR">(${B(r)})</span>` : ""}`;
  }
  /* △ABC ≡ △ADC, the corners coloured by what they match */
  function nameHTML(t1, t2, sym, colour){
    const L = (t, i) => colour ? `<span style="color:${MC[i]}">${t}</span>` : t;
    return `<span class="nw">△<span class="pt">${t1.split("").map(L).join("")}</span></span> ${sym} <span class="nw">△<span class="pt">${t2.split("").map(L).join("")}</span></span>`;
  }
  function conclHTML(c, colour){ return `<span class="pfS">∴ ${nameHTML(c.t1, c.t2, c.sym, colour)}</span>${c.test ? `<span class="pfR">(${c.test})</span>` : ""}`; }
  const inHTML = P => `In ${TRI(P.T1s)} and ${TRI(P.T2s)}`;

  /* ---------------- the parts a line is about ---------------- */
  function partsOf(L){
    if(L.k === "eqS" || L.k === "ratio") return ["s:" + sk(L.a), "s:" + sk(L.b)];
    if(L.k === "com") return ["s:" + sk(L.a)];
    if(L.k === "eqA" || L.k === "ra") return ["a:" + L.a, "a:" + L.b];
    if(L.k === "comA") return ["a:" + L.a];
    return [];
  }
  const hlOf = (L, c) => { const o = {}; partsOf(L).forEach(k => { o[k] = c; }); return o; };
  /* what we are proving, for Find the triangles and Then what? */
  function goalParts(P){ if(P.goal === "find") return ["s:" + sk(P.xs)]; return P.goal ? partsOf(P.goal) : []; }
  function goalHTML(P){
    if(P.goal === "find") return `Find ${XV}`;
    if(P.goal) return `Prove that ${stmtHTML(P, P.goal)}`;
    return `Prove that ${nameHTML(P.T1s, P.T2s, P.sym)}`;
  }
  const partName = (P, k) => k[0] === "s" ? PT(k.slice(2)) : ANG(angNm(P.F, k.slice(2)));
  /* the letters of the matching corners: A ↔ A, B ↔ D, C ↔ C */
  const corrHTML = P => P.T1.map((v, i) => `<span style="color:${MC[i]}">${PT(v)} ↔ ${PT(P.T2[i])}</span>`).join(", ");
  /* the test, letter by letter as the facts arrive */
  function testLetters(P){
    return P.facts.map(f => {
      if(f.k === "ra") return P.test === "RHS" ? "R" : "A";
      if(isAng(f)) return "A";
      if(P.test === "RHS"){ const hyp = [0, 1, 2].find(i => Math.abs(fAng(P.F, tAng(P.T1s, P.T1[i])) - 90) < 1e-4); const sd = f.k === "ratio" ? f.b : f.a; const i1 = sideIdx(P.T1s, sd), i2 = sideIdx(P.T2s, sd); if(i1 === hyp || (i1 < 0 && i2 === hyp)) return "H"; }
      return "S";
    });
  }
  const WHAT = { SSS:"three sides", SAS:"two sides and the angle between them", AAS:"two angles and a matching side", RHS:"a right angle, the hypotenuse and another side", AAA:"three angles" };
  const WHAT_S = { SSS:"three pairs of sides in the same ratio", SAS:"two pairs of sides in the same ratio and the angle between them", AAA:"three pairs of equal angles", RHS:"a right angle, and the hypotenuse and another side in the same ratio" };
  const testWords = P => P.rel === "cong" ? WHAT[P.test] : WHAT_S[P.test];

  /* why each line is true, in words, for the step text */
  function whyText(P, L, i){
    const st = stmtHTML(P, L), F = P.F;
    if(L.k === "ratio"){ const a = knownLen(P, L.a), b = knownLen(P, L.b); return `${PT(L.a)} ÷ ${PT(L.b)} = ${NUM(vs(a.v))} ÷ ${NUM(vs(b.v))} = ${NUM(vs(L.v))}: ${i ? "the same ratio." : "the sides of the second triangle are " + NUM(vs(L.v)) + " times as long."}`; }
    if(L.k === "com") return `${PT(L.a)} is a side of both triangles: a common side.`;
    if(L.k === "comA") return `${ANG(angNm(F, L.a))} is an angle of both triangles: a common angle.`;
    if(L.k === "ra") return `${ANG(angNm(F, L.a))} and ${ANG(angNm(F, L.b))} are both right angles${P.words && /90°|⊥/.test(P.words) ? ": given" : ""}.`;
    if(L.r === "vert") return `${ANG(angNm(F, L.a))} and ${ANG(angNm(F, L.b))} are vertically opposite angles, so they are equal.`;
    if(L.r === "alt" || L.r === "corr") return `${B(L.par)}, so ${st}: ${RSN[L.r].t}.`;
    if(L.r === "tri") return `Two pairs of angles are equal, so the third pair must be too: the angle sum of a triangle is 180°.`;
    if(L.r === "iso") return `${st}: ${B(RSN.iso.w(L))}.`;
    const marked = L.k === "eqS" ? P.F.ticks.some(t => sk(t[0] + t[1]) === sk(L.a)) : P.F.arcs.some(t => akey(F, t[0] + t[1] + t[2]) === akey(F, L.a));
    return marked ? `The marks show ${st}: given.` : `We are told ${st}: given.`;
  }

  /* =====================================================================
     THE STEPS
     ===================================================================== */
  let ST = [], IDX = {};
  const lastStep = () => ST.length - 1;
  const ROW = (key, h, cls) => ({ key, h, cls:cls || "" });
  function buildSteps(){
    const P = S.P, set = S.set, tab = S.q.tab, st = [];
    const add = (id, t, tip, o) => st.push(Object.assign({ id, t, tip:HIDE("tip:" + id, tip), w:[], sc:{} }, o || {}));
    add("card", "The question", "", { sc:{ sh:0, lift:0, match:0, hlSet:{} } });
    if(tab === 1) steps1(P, add, set);
    else if(tab === 2) steps2(P, add, set);
    else if(tab === 3) steps3(P, add, set);
    else if(tab === 4) steps4(P, add, set);
    else steps5(P, add, set);
    ST = st; IDX = {}; ST.forEach((s, i) => { IDX[s.id] = i; });
  }
  /* the two triangles to choose from: the right pair and some that are not */
  function pairChoices(P){
    const right = [P.T1s, P.T2s].map(sk).sort().join("|");
    const all = [], tr = P.tris;
    for(let i = 0; i < tr.length; i++) for(let j = i + 1; j < tr.length; j++){ const key = [sk(tr[i]), sk(tr[j])].sort().join("|"); if(key !== right) all.push([tr[i], tr[j]]); }
    const gp = goalParts(P), has = t => gp.some(k => k[0] === "s" ? t.includes(k[2]) && t.includes(k[3]) : t.includes(k[3]));
    all.sort((a, b) => (has(b[0]) + has(b[1])) - (has(a[0]) + has(a[1])) + (Math.random() - .5) * .9);
    const ch = all.slice(0, 3).map(p => ({ t:[p[0], p[1]], ok:false }));
    ch.push({ t:[P.T1s, P.T2s], ok:true });
    return shuffle(ch);
  }
  function orderChoices(P){
    const t = P.T2s, perms = [t, t[0] + t[2] + t[1], t[1] + t[0] + t[2], t[2] + t[1] + t[0], t[1] + t[2] + t[0], t[2] + t[0] + t[1]];
    const bad = shuffle(perms.filter(x => !corrOK(P, P.T1s, x))).slice(0, 3);
    return shuffle([{ t2:t, ok:true }].concat(bad.map(x => ({ t2:x, ok:false }))));
  }

  /* ---------------- tab 1: find the two triangles ---------------- */
  function steps1(P, add, set){
    const gp = goalParts(P), ghl = {}; gp.forEach(k => { ghl[k] = PINK; });
    const g = P.goal;
    let lookTip;
    if(g === "find") lookTip = `We want ${XV}, the length of ${PT(P.xs)}. Look for two triangles that are the same shape: ${XV} is a side of one of them.`;
    else if(g) lookTip = `We want to prove ${stmtHTML(P, g)}. Look for two triangles: one with ${partName(P, gp[0])} and one with ${partName(P, gp[1] || gp[0])}.`;
    else lookTip = `Look for the two triangles we need.`;
    add("look", "What are we proving?", lookTip, { dur:900, sc:{ hlSet:ghl } });
    const ch = pairChoices(P);
    if(set.pred && ch.length >= 2) add("pick", "Which two triangles?", "Choose the two triangles. Then press Next.", { live:"pick", ch });
    const shared = P.lay === "common" ? " They share a side." : P.lay === "overlap" ? " They overlap: one sits partly on top of the other." : P.lay === "cross" ? " They meet where the lines cross." : "";
    add("show", "The two triangles", `${TRI(P.T1s)} and ${TRI(P.T2s)}.${shared}`, { dur:900, sc:{ sh:1 }, w:[ROW("pair", `${TRI(P.T1s)} and ${TRI(P.T2s)}`)] });
    const flip = needFlip(P);
    add("lift", "Lift them out", `Lift the two triangles out of the figure${flip ? ` and turn ${TRI(P.T2s)} over` : ` and turn ${TRI(P.T2s)}`} so they face the same way.`, { dur:2000, sc:{ lift:1 } });
    add("match", "Match the corners", `The marks match up: ${corrHTML(P)}.`, { dur:1100, sc:{ match:1 }, w:[ROW("corr", corrHTML(P))] });
    if(set.pred) add("order", "Name them in order", "Which name keeps the corners in matching order?", { live:"order", ch:orderChoices(P) });
    add("name", "Name them", `Write the corners in matching order: ${P.T1.map((v, i) => `${PT(v)} with ${PT(P.T2[i])}`).join(", ")}.`, { dur:900, w:[ROW("name", nameHTML(P.T1s, P.T2s, P.sym, true))] });
    if(g === "find"){
      const ix = sideIdx(P.T2s, P.xs) >= 0 ? sideIdx(P.T2s, P.xs) : sideIdx(P.T1s, P.xs), other = sideIdx(P.T2s, P.xs) >= 0 ? tSide(P.T1s, ix) : tSide(P.T2s, ix);
      add("goal", "So x is…", `${XV} is ${PT(P.xs)}, which matches ${PT(other)}: both are opposite the corners ${PT(P.T1[ix])} and ${PT(P.T2[ix])}.`, { dur:900, sc:{ hlSet:Object.assign({}, ghl, { ["s:" + sk(other)]:PINK }) }, w:[ROW("goal", `${XV} = ${PT(P.xs)} matches ${PT(other)}`)] });
    } else if(g){
      const kind = g.k === "eqS" ? "sides" : "angles";
      add("goal", "Matching parts", `${partName(P, gp[0])} and ${partName(P, gp[1])} are matching ${kind}. Prove the triangles ${SYMW[P.sym]}, and ${stmtHTML(P, g)} follows.`, { dur:900, w:[ROW("goal", `${partName(P, gp[0])} and ${partName(P, gp[1])} are matching ${kind}`)] });
    }
  }
  const needFlip = P => (sArea(P.T1.map(v => P.F.pts[v])) > 0) !== (sArea(P.T2.map(v => P.F.pts[v])) > 0);

  /* ---------------- tab 2: what do we know? ---------------- */
  function steps2(P, add, set){
    add("look", "The two triangles", `${inHTML(P)}: what do we know is ${P.rel === "cong" ? "equal" : "equal, or in the same ratio"}? Every fact needs a reason.`, { dur:900, sc:{ sh:1 }, w:[ROW("in", inHTML(P), "inL")] });
    const letters = testLetters(P);
    P.facts.forEach((L, i) => {
      add("f" + i, `Fact ${i + 1}`, whyText(P, L, i), { dur:1000, sc:{ hl:hlOf(L, FCOL[i]) }, w:[ROW("f" + i, lineHTML(P, L, { c:FCOL[i] }))] });
    });
    if(set.pred) add("tpick", "Which test?", "Which test do these facts make?", { live:"test", ch:shuffle(TESTS[P.rel].concat(P.rel === "cong" ? ["AAA"] : ["AAS"])).map(t => ({ t, ok:t === P.test })) });
    const sasNote = P.test === "SAS" ? ` The angle is the one between the two ${P.rel === "cong" ? "sides" : "pairs of sides"}.` : "";
    add("test", P.test, `That makes ${P.test}: ${testWords(P)}.${sasNote}`, { dur:900, w:[ROW("test", `<span class="trk">${letters.map(l => `<span class="tp on">${l}</span>`).join("")}</span><span class="pfR" style="margin-left:.7em">${P.test}: ${testWords(P)}</span>`)] });
  }

  /* ---------------- tab 3: write the proof ---------------- */
  function steps3(P, add, set){
    add("look", "The two triangles", `Prove that ${nameHTML(P.T1s, P.T2s, P.sym)}.`, { dur:900, sc:{ sh:1 } });
    if(set.pred) add("build", "Your turn", S.set.bmode === "click" ? "Write the proof: tap two sides or two angles in the figure, then choose the reason. Then press Next to see one way to write it." : "Write the proof: choose the lines in order, then the last line. Check it, then press Next to see one way to write it.", { live:"build", dur:400 });
    add("in", "Name the triangles", "Start by naming the two triangles.", { dur:700, w:[ROW("in", inHTML(P), "inL")], sc:{ hlSet:{} } });
    P.facts.forEach((L, i) => {
      add("l" + i, `Line ${i + 1}`, whyText(P, L, i) + (i === 0 ? " Each line is a fact, with its reason in brackets." : ""), { dur:900, sc:{ hl:hlOf(L, FCOL[i]) }, w:[ROW("l" + i, lineHTML(P, L, { c:FCOL[i] }))] });
    });
    const c = { t1:P.T1s, t2:P.T2s, sym:P.sym, test:P.test };
    add("concl", "The last line", `The last line says what we proved and names the test, with the corners in matching order: ${P.T1.map((v, i) => `${PT(v)} with ${PT(P.T2[i])}`).join(", ")}.${P.test === "SAS" ? " For SAS the angle line sits between the two side lines." : ""}`, { dur:900, w:[ROW("c", conclHTML(c, true))] });
  }

  /* ---------------- tab 4: then what? ---------------- */
  function steps4(P, add, set){
    const c = { t1:P.T1s, t2:P.T2s, sym:P.sym, test:P.test };
    const proofRows = [ROW("in", inHTML(P), "inL")].concat(P.facts.map((L, i) => ROW("l" + i, lineHTML(P, L))), [ROW("c", conclHTML(c))]);
    add("proof", "The proof", `First, prove ${nameHTML(P.T1s, P.T2s, P.sym)} (${P.test}).`, { dur:900, sc:{ sh:1 }, w:proofRows });
    const gp = goalParts(P), ghl = {}; gp.forEach(k => { ghl[k] = PINK; });
    if(P.goal === "find"){
      const ix = sideIdx(P.T2s, P.xs) >= 0 ? sideIdx(P.T2s, P.xs) : sideIdx(P.T1s, P.xs), other = sideIdx(P.T2s, P.xs) >= 0 ? tSide(P.T1s, ix) : tSide(P.T2s, ix);
      if(set.pred){
        const sides = [0, 1, 2].map(i => sideIdx(P.T2s, P.xs) >= 0 ? tSide(P.T1s, i) : tSide(P.T2s, i));
        add("why", `Which side matches ${XV}?`, `${XV} is ${PT(P.xs)}. Which side of the other triangle matches it?`, { live:"why", ch:shuffle(sides.map(s => ({ h:PT(s), ok:s === other }))) });
      }
      add("match", "Matching sides", `${XV} = ${PT(P.xs)} matches ${PT(other)}: both are opposite ${PT(P.T1[ix])} and ${PT(P.T2[ix])}. Matching sides are in the same ratio.`, { dur:1800, sc:{ lift:1, match:1, hlSet:Object.assign({}, ghl, { ["s:" + sk(other)]:PINK }) } });
      P.then.forEach((t, i) => add("t" + i, i === P.then.length - 1 ? `${XV} =` : i === 0 ? "Matching sides" : "Work it out", i === 0 ? `Write the matching sides as two equal ratios: ${B(RSN.mss.t)}.` : t.ans ? "Solve for x." : "Put in the lengths we know.", { dur:900, w:[ROW("t" + i, `<span class="pfS">${RH(t.h)}</span>${t.r ? `<span class="pfR">(${RSN[t.r].t})</span>` : ""}`, t.ans ? "ansL" : "")] }));
      return;
    }
    const g = P.goal;
    if(set.pred && g){
      const right = g.r, opts = shuffle([right, "given", g.k === "eqS" ? "com" : "vert", "looks"].filter((x, i, a) => a.indexOf(x) === i));
      add("why", "Why?", `Why is ${stmtHTML(P, g)}? Choose the reason.`, { live:"why", ch:opts.map(r => ({ h:RSN[r].t, ok:r === right })) });
    }
    add("match", "Matching parts", `${partName(P, gp[0])} and ${partName(P, gp[1])} are matching ${g.k === "eqS" ? "sides" : "angles"} of the ${SYMW[P.sym]} triangles.`, { dur:1800, sc:{ lift:1, match:1, hlSet:ghl } });
    P.then.forEach((t, i) => {
      if(t.L) add("t" + i, "So…", `${stmtHTML(P, t.L)} because ${RSN[t.L.r].t}.`, { dur:900, w:[ROW("t" + i, `<span class="pfS">∴ ${stmtHTML(P, t.L)}</span><span class="pfR">(${RSN[t.L.r].t})</span>`, "ansL")] });
      else add("t" + i, "And so", `${cap(B(t.h))}.`, { dur:900, w:[ROW("t" + i, `So ${B(t.h)}.`, "sentL")] });
    });
  }

  /* ---------------- tab 5: spot the flaw ---------------- */
  function steps5(P, add, set){
    const f = S.flaw, n = f.lines.length;
    const rows = [ROW("in", inHTML(P), "inL")].concat(f.lines.map((L, i) => ROW("l" + i, `<span class="pfN">${i + 1}</span>${lineHTML(P, L)}`)), [ROW("c", `<span class="pfN">${n + 1}</span>${conclHTML(f.c)}`)]);
    add("read", "Read the proof", `Check every line: is it true? Is the reason right? Is the last line right?`, { dur:900, sc:{ sh:1 }, w:rows });
    const badKey = f.bad === "c" ? "c" : "l" + f.bad, badNo = f.bad === "c" ? n + 1 : f.bad + 1;
    if(set.pred) add("pick", "Which line?", "Which line is wrong? Choose it, then press Next.", { live:"flaw", ch:[...Array(n + 1)].map((_, i) => ({ h:`Line ${i + 1}`, ok:i + 1 === badNo })) });
    const bl = f.bad === "c" ? null : f.lines[f.bad];
    add("flaw", `Line ${badNo}`, B(f.why), { dur:900, sc:bl && bl.k !== "ratio" ? { hlSet:hlOf(bl, "#dc2626") } : {}, mark:{ [badKey]:"badL" } });
    const fix = [];
    if(f.kind === "assume") fix.push(ROW("fx", `Leave line ${badNo} out: the proof works without it.`, "sentL fixL"));
    else if(f.kind === "sasOrder") P.facts.forEach((L, i) => fix.push(ROW("fx" + i, lineHTML(P, L), "fixL")));
    else if(f.kind === "aaa"){ fix.push(ROW("fxs", lineHTML(P, P.facts[f.fixAt]), "fixL")); fix.push(ROW("fxc", conclHTML(f.fixC), "fixL")); }
    else if(f.fixC) fix.push(ROW("fxc", conclHTML(f.fixC, true), "fixL"));
    else if(f.fixLines) fix.push(ROW("fx", lineHTML(P, f.fixLines[f.fixAt]), "fixL"));
    const fixTip = f.kind === "sasOrder" ? "Put the angle line between the two side lines." : f.kind === "assume" ? "Leave the line out." : f.fixC ? "The last line, fixed." : "The line, fixed.";
    add("fix", "Fix it", fixTip, { dur:900, w:[ROW("fxh", "Fixed:", "inL")].concat(fix), mark:{ [badKey]:"badL struck" } });
  }

  /* the working at a step: every row added so far, with any marks */
  function workAt(k){
    const rows = [], marks = {};
    for(let i = 0; i <= k && i < ST.length; i++){ ST[i].w.forEach(r => rows.push(Object.assign({}, r))); Object.assign(marks, ST[i].mark || {}); }
    rows.forEach(r => { if(marks[r.key]) r.cls = (r.cls + " " + marks[r.key]).trim(); });
    return rows;
  }
  /* the board at a step: each step changes only what it names */
  function sceneAt(k){
    const s = { sh:0, lift:0, match:0, hl:{} };
    for(let i = 0; i <= k && i < ST.length; i++){
      const c = ST[i].sc || {};
      ["sh", "lift", "match"].forEach(p => { if(c[p] != null) s[p] = c[p]; });
      if(c.hlSet) s.hl = Object.assign({}, c.hlSet);
      if(c.hl) s.hl = Object.assign({}, s.hl, c.hl);
    }
    return s;
  }

  /* =====================================================================
     THE BOARD
     The figure is drawn from its model (y up) through a camera. Lifting the triangles out puts a copy of
     each beside the figure, the second turned (and flipped if need be) to face the same way as the first.
     Every frame is a pure function of (step, progress), so Back plays every move in reverse.
     ===================================================================== */
  const G = { W:800, H:500, fz:1, key:"", cp:null, cam:null, res:{ r:0, t:0, b:0 } };
  const svgEl = $("board"), ovEl = $("bOv");
  function layoutBoard(){
    const w = $("boardWrap");
    G.W = Math.max(200, w.clientWidth); G.H = Math.max(200, w.clientHeight);
    G.fz = { s:1, m:1.12, l:1.25 }[$("app").dataset.fsz || "s"] || 1;
    const key = G.W + "x" + G.H + "|" + qKey;
    if(key !== G.key){ G.key = key; G.cp = placeCopies(S.P); }
  }
  const figPts = P => Object.keys(P.F.pts).map(n => P.F.pts[n]);
  /* the copies: where each one goes, how far it turns, and whether it is flipped */
  function copyOf(P, T, ref){
    const pts = T.map(v => P.F.pts[v]), c0 = cenOf(pts);
    let m = false, th = 0;
    if(ref){
      const rp = ref.map(v => P.F.pts[v]);
      m = (sArea(rp) > 0) !== (sArea(pts) > 0);
      const v1 = sub2(rp[1], rp[0]), v2 = sub2(pts[1], pts[0]), v2m = m ? [-v2[0], v2[1]] : v2;
      th = angN(angOf(v1) - angOf(v2m));
    }
    const rel = pts.map(p => { const v = sub2(p, c0); return rotP(m ? [-v[0], v[1]] : v, th); });
    return { T, c0, m, th, rel, bb:bbox(rel) };
  }
  function placeCopies(P){
    if(!P) return null;
    const fb = bbox(figPts(P)), c1 = copyOf(P, P.T1, null), c2 = copyOf(P, P.T2, P.T1);
    const fw = fb.x1 - fb.x0, fh = fb.y1 - fb.y0, gap = Math.max(fw, fh) * .26;
    const w1 = c1.bb.x1 - c1.bb.x0, h1 = c1.bb.y1 - c1.bb.y0, w2 = c2.bb.x1 - c2.bb.x0, h2 = c2.bb.y1 - c2.bb.y0;
    const fcy = (fb.y0 + fb.y1) / 2, fcx = (fb.x0 + fb.x1) / 2;
    const opts = [];
    { const x0 = fb.x1 + gap; opts.push({ a:[x0 - c1.bb.x0, fcy - (c1.bb.y0 + c1.bb.y1) / 2], b:[x0 + w1 + gap * 1.1 - c2.bb.x0, fcy - (c2.bb.y0 + c2.bb.y1) / 2] }); }
    { const x0 = fb.x1 + gap, tot = h1 + h2 + gap * 1.2, top = fcy + tot / 2; opts.push({ a:[x0 + Math.max(w1, w2) / 2 - (c1.bb.x0 + c1.bb.x1) / 2, top - c1.bb.y1], b:[x0 + Math.max(w1, w2) / 2 - (c2.bb.x0 + c2.bb.x1) / 2, top - h1 - gap * 1.2 - c2.bb.y1] }); }
    { const y0 = fb.y0 - gap, tot = w1 + w2 + gap * 1.1, left = fcx - tot / 2; opts.push({ a:[left - c1.bb.x0, y0 - c1.bb.y1], b:[left + w1 + gap * 1.1 - c2.bb.x0, y0 - c2.bb.y1] }); }
    let best = null;
    opts.forEach(o => {
      const all = figPts(P).concat(c1.rel.map(p => add2(p, o.a)), c2.rel.map(p => add2(p, o.b))), b = bbox(all);
      const sc = Math.min((G.W - 120) / Math.max(.01, b.x1 - b.x0), (G.H - 110) / Math.max(.01, b.y1 - b.y0));
      if(!best || sc > best.sc) best = { sc, o };
    });
    c1.cf = best.o.a; c2.cf = best.o.b;
    return { c1, c2 };
  }
  /* a copy's corners at lift e: slide, turn, and flip (squeezed through flat) */
  function copyPts(c, e){
    const cen = lerp2(c.c0, c.cf, e), sx = c.m ? 1 - 2 * e : 1;
    return c.T.map(v => { const p = S.P.F.pts[v], d = sub2(p, c.c0); return add2(cen, rotP([d[0] * sx, d[1]], c.th * e)); });
  }
  /* the camera: fit everything on show into the board, less what overlays cover */
  function camFor(sc, res){
    const P = S.P;
    let pts = figPts(P);
    if(sc.lift > .001 && G.cp){ pts = pts.concat(copyPts(G.cp.c1, 1), copyPts(G.cp.c2, 1)); }
    const b = bbox(pts), pad = 46 * G.fz;
    const vx0 = pad, vx1 = G.W - res.r - pad, vy0 = res.t + pad, vy1 = G.H - res.b - pad;
    const s = Math.min((vx1 - vx0) / Math.max(.01, b.x1 - b.x0), (vy1 - vy0) / Math.max(.01, b.y1 - b.y0));
    return { s, ox:(vx0 + vx1) / 2 - (b.x0 + b.x1) / 2 * s, oy:(vy0 + vy1) / 2 + (b.y0 + b.y1) / 2 * s };
  }
  const toPx = p => [G.cam.ox + p[0] * G.cam.s, G.cam.oy - p[1] * G.cam.s];
  const toModel = q => [(q[0] - G.cam.ox) / G.cam.s, (G.cam.oy - q[1]) / G.cam.s];
  const f1 = v => v.toFixed(1);

  /* ---------------- drawing pieces (all in px) ---------------- */
  function tickSvg(a, b, n, col){
    const m = mid(a, b), u = norm(sub2(b, a)), nv = [-u[1], u[0]], L = 7, out = [];
    for(let i = 0; i < n; i++){ const o = (i - (n - 1) / 2) * 5.5, c = add2(m, mul2(u, o)); out.push(`<line x1="${f1(c[0] - nv[0] * L)}" y1="${f1(c[1] - nv[1] * L)}" x2="${f1(c[0] + nv[0] * L)}" y2="${f1(c[1] + nv[1] * L)}" stroke="${col}" stroke-width="2.2" stroke-linecap="round"/>`); }
    return out.join("");
  }
  /* the small angle at V between the rays to A and B */
  function arcPath(V, A, B, r){
    const a1 = Math.atan2(A[1] - V[1], A[0] - V[0]), a2 = Math.atan2(B[1] - V[1], B[0] - V[0]);
    let d = a2 - a1; while(d > Math.PI) d -= 2 * Math.PI; while(d < -Math.PI) d += 2 * Math.PI;
    const p1 = [V[0] + r * Math.cos(a1), V[1] + r * Math.sin(a1)], p2 = [V[0] + r * Math.cos(a1 + d), V[1] + r * Math.sin(a1 + d)];
    return { d:`M${f1(p1[0])} ${f1(p1[1])} A${f1(r)} ${f1(r)} 0 0 ${d > 0 ? 1 : 0} ${f1(p2[0])} ${f1(p2[1])}`, p1, p2, a1, sw:d };
  }
  function arcSvg(V, A, B, n, col, r0){
    let o = ""; for(let i = 0; i < n; i++) o += `<path d="${arcPath(V, A, B, (r0 || 20) + i * 5).d}" fill="none" stroke="${col}" stroke-width="2"/>`;
    return o;
  }
  function wedgeSvg(V, A, B, r, col, op){
    const a = arcPath(V, A, B, r);
    return `<path d="M${f1(V[0])} ${f1(V[1])} L${f1(a.p1[0])} ${f1(a.p1[1])} A${f1(r)} ${f1(r)} 0 0 ${a.sw > 0 ? 1 : 0} ${f1(a.p2[0])} ${f1(a.p2[1])} Z" fill="${col}" fill-opacity="${op.toFixed(3)}" stroke="${col}" stroke-opacity="${Math.min(1, op * 2.4).toFixed(3)}" stroke-width="1.6"/>`;
  }
  function raSvg(V, A, B, col){
    const L = 11, u = norm(sub2(A, V)), w = norm(sub2(B, V)), p1 = add2(V, mul2(u, L)), p3 = add2(V, mul2(w, L)), p2 = add2(p1, mul2(w, L));
    return `<path d="M${f1(p1[0])} ${f1(p1[1])} L${f1(p2[0])} ${f1(p2[1])} L${f1(p3[0])} ${f1(p3[1])}" fill="none" stroke="${col}" stroke-width="1.8"/>`;
  }
  function chevSvg(a, b, n, col){
    const m = mid(a, b), u = norm(sub2(b, a)), nv = [-u[1], u[0]], out = [];
    for(let i = 0; i < n; i++){ const c = add2(m, mul2(u, (i - (n - 1) / 2) * 7 + 3)), t1 = add2(c, add2(mul2(u, -7), mul2(nv, 5))), t2 = add2(c, add2(mul2(u, -7), mul2(nv, -5)));
      out.push(`<path d="M${f1(t1[0])} ${f1(t1[1])} L${f1(c[0])} ${f1(c[1])} L${f1(t2[0])} ${f1(t2[1])}" fill="none" stroke="${col}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>`); }
    return out.join("");
  }
  const txt = (x, y, s, o) => `<text x="${f1(x)}" y="${f1(y)}" text-anchor="middle" dominant-baseline="central" class="${o && o.cls || "mt"} halo" font-size="${f1((o && o.fs || 19) * G.fz)}" fill="${o && o.fill || "#0f172a"}"${o && o.op != null ? ` opacity="${o.op.toFixed(3)}"` : ""}${o && o.it ? ` font-style="italic"` : ""}>${s}</text>`;
  /* where a point's letter goes: in the widest gap between the lines that meet there */
  function letterSpot(Vp, dirs, r){
    if(!dirs.length) return [Vp[0], Vp[1] - r];
    const hs = dirs.map(d => Math.atan2(d[1], d[0])).sort((a, b) => a - b);
    let best = 0, at = 0;
    hs.forEach((h, i) => { const nx = i === hs.length - 1 ? hs[0] + 2 * Math.PI : hs[i + 1], g = nx - h; if(g > best){ best = g; at = h + g / 2; } });
    return [Vp[0] + r * Math.cos(at), Vp[1] + r * Math.sin(at)];
  }
  /* px segments of the figure, for keeping labels off lines */
  function segPx(P){ const out = []; P.F.lines.forEach(L => { for(let i = 0; i < L.length - 1; i++) out.push([toPx(P.F.pts[L[i]]), toPx(P.F.pts[L[i + 1]])]); }); return out; }
  function dSeg(p, a, b){ const ab = sub2(b, a), t = clamp(dot2(sub2(p, a), ab) / Math.max(1e-9, dot2(ab, ab)), 0, 1); return dist(p, add2(a, mul2(ab, t))); }
  function lenSpot(a, b, segs, off){
    const m = mid(a, b), u = norm(sub2(b, a)), nv = [-u[1], u[0]];
    const c1 = add2(m, mul2(nv, off)), c2 = add2(m, mul2(nv, -off));
    const room = c => Math.min(...segs.map(s => dSeg(c, s[0], s[1])));
    return room(c1) >= room(c2) ? c1 : c2;
  }

  function drawFigure(sc){
    const P = S.P, F = P.F, out = [], px = {}, segs = segPx(P);
    Object.keys(F.pts).forEach(n => { px[n] = toPx(F.pts[n]); });
    const fade = 1 - .45 * sc.lift;
    /* the two triangles, shaded */
    if(sc.sh > .001){
      out.push(`<polygon points="${P.T1.map(v => px[v].map(f1).join(",")).join(" ")}" fill="#3b82f6" fill-opacity="${(.15 * sc.sh * fade).toFixed(3)}"/>`);
      out.push(`<polygon points="${P.T2.map(v => px[v].map(f1).join(",")).join(" ")}" fill="#f97316" fill-opacity="${(.15 * sc.sh * fade).toFixed(3)}"/>`);
    }
    /* highlighted angles under the lines */
    Object.keys(sc.hl).forEach(k => { const h = sc.hl[k]; if(k[0] !== "a" || h.a < .01) return; const a = k.slice(2); out.push(wedgeSvg(px[a[1]], px[a[0]], px[a[2]], 30 * G.fz, h.c, .3 * h.a)); });
    /* the lines */
    F.lines.forEach(L => { const a = px[L[0]], b = px[L[L.length - 1]]; out.push(`<line x1="${f1(a[0])}" y1="${f1(a[1])}" x2="${f1(b[0])}" y2="${f1(b[1])}" stroke="#1e293b" stroke-width="2.4" stroke-linecap="round" opacity="${(.55 + .45 * fade).toFixed(3)}"/>`); });
    /* highlighted sides on top */
    Object.keys(sc.hl).forEach(k => { const h = sc.hl[k]; if(k[0] !== "s" || h.a < .01) return; const s = k.slice(2), a = px[s[0]], b = px[s[1]]; out.push(`<line x1="${f1(a[0])}" y1="${f1(a[1])}" x2="${f1(b[0])}" y2="${f1(b[1])}" stroke="${h.c}" stroke-width="7" stroke-linecap="round" opacity="${(.7 * h.a).toFixed(3)}"/>`); });
    /* the marks */
    const mk = "#334155";
    F.ticks.forEach(t => out.push(tickSvg(px[t[0]], px[t[1]], t[2], mk)));
    F.arcs.forEach(t => out.push(arcSvg(px[t[1]], px[t[0]], px[t[2]], t[3], mk, 20 * G.fz)));
    F.ras.forEach(t => out.push(raSvg(px[t[1]], px[t[0]], px[t[2]], mk)));
    const ref = {};
    F.par.forEach(t => { let a = px[t[0]], b = px[t[1]]; const d = sub2(F.pts[t[1]], F.pts[t[0]]); if(ref[t[2]] && dot2(ref[t[2]], d) < 0){ [a, b] = [b, a]; } else if(!ref[t[2]]) ref[t[2]] = d; out.push(chevSvg(a, b, t[2], "#0f766e")); });
    /* lengths */
    Object.keys(F.lens).forEach(s => {
      const a = px[s[0]], b = px[s[1]], v = F.lens[s], p = lenSpot(a, b, segs, 17 * G.fz);
      out.push(v === "x" ? txt(p[0], p[1], "x", { fill:"#be185d", it:true, fs:21 }) : txt(p[0], p[1], v, { fs:17 }));
    });
    /* the points */
    Object.keys(F.pts).forEach(n => {
      const V = px[n], dirs = [];
      F.lines.forEach(L => { const i = L.indexOf(n); if(i < 0) return; if(i > 0) dirs.push(sub2(px[L[i - 1]], V)); if(i < L.length - 1) dirs.push(sub2(px[L[i + 1]], V)); });
      const p = letterSpot(V, dirs, 17 * G.fz);
      out.push(`<circle cx="${f1(V[0])}" cy="${f1(V[1])}" r="3" fill="#0f172a"/>`);
      out.push(txt(p[0], p[1], n, { fs:20 }));
    });
    return out.join("");
  }
  /* a lifted copy, with the marks and lengths that belong to its sides and corners */
  function drawCopy(sc, c, i){
    const P = S.P, F = P.F, e = sc.lift;
    if(e < .001) return "";
    const q = copyPts(c, ease(e)).map(toPx), T = c.T, ts = T.join(""), op = clamp(e * 3, 0, 1);
    const at = v => q[T.indexOf(v)];
    const fill = i ? "#f97316" : "#3b82f6", stroke = i ? "#c2410c" : "#1d4ed8";
    const out = [`<g opacity="${op.toFixed(3)}">`];
    out.push(`<polygon points="${q.map(p => p.map(f1).join(",")).join(" ")}" fill="${fill}" fill-opacity=".16" stroke="${stroke}" stroke-width="2.6" stroke-linejoin="round"/>`);
    /* highlights */
    Object.keys(sc.hl).forEach(k => {
      const h = sc.hl[k]; if(h.a < .01) return;
      if(k[0] === "s"){ const s = k.slice(2); if(sideIdx(ts, s) < 0) return; const a = at(s[0]), b = at(s[1]); out.push(`<line x1="${f1(a[0])}" y1="${f1(a[1])}" x2="${f1(b[0])}" y2="${f1(b[1])}" stroke="${h.c}" stroke-width="7" stroke-linecap="round" opacity="${(.7 * h.a).toFixed(3)}"/>`); }
      else { const a = k.slice(2), v = T.find(x => akey(F, tAng(ts, x)) === akey(F, a)); if(!v) return; const ta = tAng(ts, v); out.push(wedgeSvg(at(v), at(ta[0]), at(ta[2]), 28 * G.fz, h.c, .3 * h.a)); }
    });
    const mk = "#334155";
    F.ticks.forEach(t => { if(sideIdx(ts, sk(t[0] + t[1])) >= 0) out.push(tickSvg(at(t[0]), at(t[1]), t[2], mk)); });
    F.arcs.forEach(t => { const v = T.find(x => akey(F, tAng(ts, x)) === akey(F, t[0] + t[1] + t[2])); if(v){ const ta = tAng(ts, v); out.push(arcSvg(at(v), at(ta[0]), at(ta[2]), t[3], mk, 18 * G.fz)); } });
    F.ras.forEach(t => { const v = T.find(x => akey(F, tAng(ts, x)) === akey(F, t[0] + t[1] + t[2])); if(v){ const ta = tAng(ts, v); out.push(raSvg(at(v), at(ta[0]), at(ta[2]), mk)); } });
    const cen = cenOf(q);
    [0, 1, 2].forEach(j => {
      const s = tSide(ts, j), a = at(s[0]), b = at(s[1]), m = mid(a, b), nv = norm(sub2(m, cen)), p = add2(m, mul2(nv, 15 * G.fz));
      const kl = knownLen(P, s), isX = P.xs && sk(P.xs) === sk(s);
      if(isX) out.push(txt(p[0], p[1], "x", { fill:"#be185d", it:true, fs:20 }));
      else if(kl) out.push(txt(p[0], p[1], vs(kl.v), { fs:16 }));
    });
    T.forEach((v, j) => {
      const V = q[j], d = norm(sub2(V, cen)), p = add2(V, mul2(d, 16 * G.fz)), col = sc.match > .5 ? MC[j] : "#0f172a";
      out.push(txt(p[0], p[1], v, { fs:20, fill:col }));
      if(sc.match > .01) out.push(`<circle cx="${f1(V[0])}" cy="${f1(V[1])}" r="${f1(5 * sc.match)}" fill="${MC[j]}"/>`);
    });
    out.push("</g>");
    return out.join("");
  }
  /* the click-to-write selection */
  function drawSel(){
    const b = S.bld; if(!b || !isLive("build") || S.set.bmode !== "click") return "";
    const P = S.P, out = [], px = n => toPx(P.F.pts[n]);
    const one = (k, col) => {
      if(k.k === "s"){ const a = px(k.v[0]), c = px(k.v[1]); out.push(`<line x1="${f1(a[0])}" y1="${f1(a[1])}" x2="${f1(c[0])}" y2="${f1(c[1])}" stroke="${col}" stroke-width="8" stroke-linecap="round" opacity=".75"/>`); }
      else out.push(wedgeSvg(px(k.v[1]), px(k.v[0]), px(k.v[2]), 34 * G.fz, col, .42));
    };
    if(b.sel) one(b.sel, SEL);
    if(b.sel2) one(b.sel2, "#0ea5e9");
    return out.join("");
  }
  /* blend two scenes: numbers mix, highlights fade */
  function blendSc(a, b, e){
    const o = { sh:lerp(a.sh, b.sh, e), lift:lerp(a.lift, b.lift, e), match:lerp(a.match, b.match, e), hl:{} };
    new Set(Object.keys(a.hl).concat(Object.keys(b.hl))).forEach(k => {
      const ia = a.hl[k] ? 1 : 0, ib = b.hl[k] ? 1 : 0;
      o.hl[k] = { c:(b.hl[k] || a.hl[k]), a:lerp(ia, ib, e) };
    });
    return o;
  }
  const solid = s => Object.assign({}, s, { hl:Object.fromEntries(Object.entries(s.hl).map(([k, c]) => [k, { c, a:1 }])) });
  let lastSvg = "";
  function renderBoard(){
    const k = S.step, e = ease(S.pr), b1 = sceneAt(k), b0 = k > 0 ? sceneAt(k - 1) : b1;
    const camA = camFor(b0, resAt(k - 1)), camB = camFor(b1, resAt(k));
    G.cam = { s:lerp(camA.s, camB.s, e), ox:lerp(camA.ox, camB.ox, e), oy:lerp(camA.oy, camB.oy, e) };
    const sc = k > 0 ? blendSc(b0, b1, e) : solid(b1);
    if(k > 0) Object.keys(sc.hl).forEach(x => { if(typeof sc.hl[x].c !== "string") sc.hl[x].c = PINK; });
    svgEl.setAttribute("viewBox", `0 0 ${G.W} ${G.H}`);
    const svg = drawFigure(sc) + drawSel() + (G.cp ? drawCopy(sc, G.cp.c1, 0) + drawCopy(sc, G.cp.c2, 1) : "");
    if(svg !== lastSvg){ svgEl.innerHTML = svg; lastSvg = svg; }
  }
  /* what the overlays cover at a step */
  function resAt(k){
    const s = ST[k]; if(!s || !s.live) return { r:0, t:0, b:0 };
    if(s.live === "build"){ if(G.bldPanel) return { r:0, t:0, b:0 }; return G.narrow ? { r:0, t:0, b:G.bldH || 0 } : { r:(G.bldW || 0) + 14, t:0, b:0 }; }
    return { r:0, t:(G.ovH || 0) + 8, b:0 };
  }
  const isLive = id => { const s = ST[S.step]; return !!(s && s.live === id && S.pr > .55); };

  /* =====================================================================
     ON TOP OF THE BOARD: the choices, and the proof builder
     ===================================================================== */
  function chipsHTML(s){
    const v = S.vote[s.id], done = v != null;
    const ch = s.ch.map((c, i) => {
      const lab = c.t && Array.isArray(c.t) ? `${TRI(c.t[0])} and ${TRI(c.t[1])}` : c.t2 ? nameHTML(S.P.T1s, c.t2, S.P.sym) : c.t || c.h;
      const cls = done ? (c.ok ? " cOk" : i === v ? " cNo" : "") : "";
      return `<button class="ovChip${cls}" type="button" data-act="vote" data-i="${i}"${done && !c.ok && i !== v ? " disabled" : ""}>${lab}</button>`;
    }).join("");
    const pick = done ? s.ch[v] : null;
    const note = !done ? "" : pick.ok ? `<span class="ovNote good">Yes. Press Next.</span>` : `<span class="ovNote bad">Not that one: the green one is right. Press Next to see why.</span>`;
    return `<div class="ovCard"><div class="ovRow${s.ch.length > 4 ? "" : ""}"><span class="ovAsk">${s.t}</span>${ch}</div>${note ? `<div class="ovRow" style="margin-top:.35em">${note}</div>` : ""}</div>`;
  }

  /* ---------------- the proof builder ---------------- */
  /* Start again keeps the same bank of lines */
  function newBuild(keep){
    const P = S.P, bank = keep && S.bld ? S.bld.bank : bankFor(P);
    S.bld = { lines:[], c:{ t1:"", t2:"", sym:"", test:"" }, cpick:-1, res:null, sel:null, pend:null, cyc:null, bank };
  }
  function bldRowsHTML(){
    const P = S.P, b = S.bld, r = b.res;
    let h = `<div class="bRow in">${inHTML(P)}</div>`;
    if(!b.lines.length && S.set.bmode !== "click") h += `<div class="bEmpty">Choose a line below.</div>`;
    b.lines.forEach((L, i) => {
      const v = r ? r.lines[i] : null, cls = v ? (v.ok === true ? " vOk" : " vNo") : "";
      h += `<div class="bRow${cls}">${lineHTML(P, L)}<span class="bxs">${i ? `<button class="bx" type="button" data-act="up" data-i="${i}" title="Move up" aria-label="Move this line up">▲</button>` : ""}<button class="bx" type="button" data-act="del" data-i="${i}" title="Take it out" aria-label="Take this line out">✕</button></span>${v && v.ok !== true ? `<span class="vm">${B(v.msg)}</span>` : ""}</div>`;
    });
    if(b.pend){
      h += `<div class="bRow pend"><span class="pfS">${stmtHTML(P, b.pend.L)}</span><span class="pfR">${b.pend.L.k === "ratio" ? "" : b.pend.L.r ? "(" + B(rsnText(b.pend.L)) + ")" : "( ? )"}</span></div>`;
    }
    const c = b.c;
    if(c.t1 || c.t2 || c.sym || c.test){
      const v = r ? r.c : null, cls = v ? (v.ok === true ? " vOk" : " vNo") : "";
      const sl = s => [0, 1, 2].map(i => `<span class="slot">${s[i] || "&nbsp;"}</span>`).join("");
      const line = S.set.bmode === "click" ? `<span class="pfS">∴ △${sl(c.t1)} ${c.sym || "<span class='slot'>&nbsp;</span>"} △${sl(c.t2)}</span><span class="pfR">(${c.test || "&nbsp;?&nbsp;"})</span>` : conclHTML(c);
      h += `<div class="bRow${cls}">${line}${v && v.ok !== true ? `<span class="vm">${B(v.msg)}</span>` : v ? `<span class="vm">${B("Proved.")}</span>` : ""}</div>`;
    }
    return h;
  }
  function builderHTML(){
    const P = S.P, b = S.bld, click = S.set.bmode === "click";
    let h = `<div class="ovCard bld">${G.bldPanel ? "" : "<h4>Your proof</h4>"}<div class="bProof">${bldRowsHTML()}</div>`;
    if(b.res) h += `<div class="bMsg ${b.res.ok ? "good" : "bad"}">${b.res.ok ? "✓ That proves it." : `${b.res.lines.filter(x => x.ok !== true).length + (b.res.c.ok === true ? 0 : 1)} to fix. Change the lines in red, then check again.`}</div>`;
    if(!click){
      h += `<h4>Choose the lines, in order</h4><div class="bCards">` + b.bank.lines.map((L, i) => `<button class="bCard${b.lines.includes(L) ? " used" : ""}" type="button" data-act="add" data-i="${i}">${lineHTML(P, L)}</button>`).join("") + `</div>`;
      h += `<h4>Choose the last line</h4><div class="bCards">` + b.bank.concl.map((c, i) => `<button class="bCard${b.cpick === i ? " on" : ""}" type="button" data-act="conc" data-i="${i}">${conclHTML(c)}</button>`).join("") + `</div>`;
    } else {
      const again = b.sel && b.sel.k === "s" ? "Tap it again for a longer side." : "Tap it again for a bigger angle.";
      if(b.pend && (b.pend.L.k === "ratio" || b.pend.L.k === "ra" || b.pend.L.k === "com" || b.pend.L.k === "comA")) h += `<div class="bMsg tip">${again}</div><div class="bBtns"><button class="ovChip go" type="button" data-act="addp">Add this line</button>${b.pend.L.k === "ratio" ? `<button class="ovChip" type="button" data-act="flip" title="Write the ratio the other way up">Turn it over</button>` : ""}<button class="ovChip" type="button" data-act="cancel">Cancel</button></div>`;
      else if(b.pend) h += `<div class="bMsg tip">${again} Then choose the reason:</div><div class="bRs">` + R_CHIPS.map(r => `<button class="ovChip" type="button" data-act="rsn" data-r="${r}">${RSN[r].t}</button>`).join("") + `<button class="ovChip" type="button" data-act="cancel">Cancel</button></div>`;
      else if(b.sel){
        const nm = b.sel.k === "s" ? PT(b.sel.v) : ANG(angNm(P.F, b.sel.v));
        h += `<div class="bMsg tip">Chosen: ${nm}. ${again} Then tap the ${b.sel.k === "s" ? "side" : "angle"} it ${P.rel === "sim" && b.sel.k === "s" ? "matches" : "equals"}.</div><div class="bBtns">${P.rel === "cong" || b.sel.k === "a" ? `<button class="ovChip" type="button" data-act="common">${nm} is common</button>` : ""}<button class="ovChip" type="button" data-act="cancel">Cancel</button></div>`;
      }
      else h += `<div class="bMsg tip">Tap a side or an angle in the figure${P.rel === "sim" ? ". For sides, tap one in the second triangle, then its match in the first." : "."}</div>`;
      h += `<h4>The last line</h4><div class="bLet">` + Object.keys(P.F.pts).sort().map(n => `<button class="ovChip" type="button" data-act="let" data-l="${n}">${n}</button>`).join("") + `<button class="ovChip" type="button" data-act="letBack" title="Take the last letter out">⌫</button></div>`;
      h += `<div class="bLet">` + ["≡", "~"].map(s => `<button class="ovChip${b.c.sym === s ? " on" : ""}" type="button" data-act="sym" data-s="${s}">${s} ${SYMW[s]}</button>`).join("") + `</div>`;
      h += `<div class="bLet">` + ["SSS", "SAS", "AAS", "RHS", "AAA"].map(t => `<button class="ovChip${b.c.test === t ? " on" : ""}" type="button" data-act="test" data-t="${t}">${t}</button>`).join("") + `</div>`;
    }
    h += `<div class="bBtns"><button class="ovChip go" type="button" data-act="check">Check</button><button class="ovChip" type="button" data-act="clear">Start again</button></div></div>`;
    return h;
  }
  let ovSig = "", bldSig = "";
  function renderOverlay(){
    const s = ST[S.step], show = s && s.live && S.pr > .55;
    G.narrow = G.W < 720;
    let html = "", style = "";
    /* the builder: in the side panel when it is open (the panel is the proof), else on the board */
    const building = show && s.live === "build", inPanel = building && !$("app").classList.contains("noPanel");
    G.bldPanel = inPanel;
    $("workCol").classList.toggle("building", inPanel);
    $("workIn").hidden = inPanel; $("bldHost").hidden = !inPanel;
    $("workTitle").textContent = inPanel ? "Your proof" : "The proof";
    if(inPanel){
      if(!S.bld) newBuild();
      const h = builderHTML();
      if(h !== bldSig){ const host = $("bldHost"), top = host.scrollTop; host.innerHTML = h; bldSig = h; host.scrollTop = top; }
    } else bldSig = "";
    if(building && !inPanel){
      if(!S.bld) newBuild();
      G.bldW = G.narrow ? G.W - 20 : Math.min(Math.round(G.W * .48), 500);
      style = G.narrow ? `left:10px;right:10px;bottom:10px;height:${Math.round(G.H * .52)}px` : `right:10px;top:10px;bottom:10px;width:${G.bldW}px`;
      html = `<div class="ov on bldWrap" style="${style};display:flex;flex-direction:column">${builderHTML()}</div>`;
    } else if(show && !building){
      html = `<div class="ov on" style="left:50%;top:8px;transform:translateX(-50%);width:max-content;max-width:94%">${chipsHTML(s)}</div>`;
    }
    if(html !== ovSig){
      const sc = ovEl.querySelector(".bld"), top = sc ? sc.scrollTop : 0;
      ovEl.innerHTML = html; ovSig = html;
      const n = ovEl.querySelector(".bld"); if(n){ n.scrollTop = top; n.style.maxHeight = "100%"; n.style.overflow = "auto"; }
    }
    const o = ovEl.firstElementChild;
    G.ovH = o && !building ? o.offsetHeight : 0;
    G.bldH = building && !inPanel && G.narrow ? Math.round(G.H * .52) + 14 : 0;
    ovEl.style.opacity = show ? seg(S.pr, .55, .9).toFixed(3) : "1";
  }
  function clearSel(){ const b = S.bld; if(!b) return; b.sel = b.sel2 = b.pend = null; b.key1 = b.key2 = null; }
  const onAct = e => {
    const t = e.target.closest("[data-act]"); if(!t) return;
    const act = t.dataset.act, i = +t.dataset.i, s = ST[S.step], b = S.bld, P = S.P;
    if(act === "vote"){ if(S.vote[s.id] == null){ S.vote[s.id] = i; } draw(); return; }
    if(!b) return;
    const touched = () => { b.res = null; draw(); };
    if(act === "add"){ const L = b.bank.lines[i]; if(!b.lines.includes(L)) b.lines.push(L); touched(); }
    else if(act === "del"){ b.lines.splice(i, 1); touched(); }
    else if(act === "up" && i > 0){ [b.lines[i - 1], b.lines[i]] = [b.lines[i], b.lines[i - 1]]; touched(); }
    else if(act === "conc"){ b.cpick = i; b.c = Object.assign({}, b.bank.concl[i]); delete b.c.good; touched(); }
    else if(act === "clear"){ newBuild(true); draw(); }
    else if(act === "check"){ b.res = checkProof(P, b.lines, b.c); if(!b.lines.length) b.res.ok = false; draw(); }
    else if(act === "cancel"){ clearSel(); draw(); }
    else if(act === "rsn"){ if(b.pend){ b.lines.push(Object.assign({}, b.pend.L, { r:t.dataset.r })); clearSel(); touched(); } }
    else if(act === "flip"){ if(b.pend && b.pend.L.k === "ratio"){ const L = b.pend.L; const ka = knownLen(P, L.b), kb = knownLen(P, L.a); b.pend = { L:{ k:"ratio", a:L.b, b:L.a, v:ka && kb ? rx(ka.v / kb.v) : null } }; draw(); } }
    else if(act === "addp"){ if(b.pend){ b.lines.push(Object.assign({}, b.pend.L)); clearSel(); touched(); } }
    else if(act === "common"){ if(b.sel){ b.lines.push(b.sel.k === "s" ? { k:"com", a:b.sel.v, r:"com" } : { k:"comA", a:b.sel.v, r:"comA" }); clearSel(); touched(); } }
    else if(act === "let"){ const c = b.c; if(c.t1.length < 3) c.t1 += t.dataset.l; else if(c.t2.length < 3) c.t2 += t.dataset.l; touched(); }
    else if(act === "letBack"){ const c = b.c; if(c.t2.length) c.t2 = c.t2.slice(0, -1); else c.t1 = c.t1.slice(0, -1); touched(); }
    else if(act === "sym"){ b.c.sym = t.dataset.s; touched(); }
    else if(act === "test"){ b.c.test = t.dataset.t; touched(); }
  };
  ovEl.addEventListener("click", onAct);
  $("bldHost").addEventListener("click", e => { e.stopPropagation(); onAct(e); });

  /* ---------------- tapping the figure (Write it by: Clicking the figure) ---------------- */
  function raysAtPx(V){
    const F = S.P.F, out = [];
    F.lines.forEach(L => { const i = L.indexOf(V); if(i < 0) return; if(i > 0) out.push({ P:L[i - 1], h:hd(sub2(F.pts[L[i - 1]], F.pts[V])) }); if(i < L.length - 1) out.push({ P:L[i + 1], h:hd(sub2(F.pts[L[i + 1]], F.pts[V])) }); });
    return out;
  }
  /* what a tap at q (px) means: a side, or an angle; tapping the same place again picks the next one up */
  function hitTest(q){
    const P = S.P, F = P.F;
    let bestS = null, dS = 1e9;
    F.lines.forEach((L, li) => { for(let i = 0; i < L.length - 1; i++){ const d = dSeg(q, toPx(F.pts[L[i]]), toPx(F.pts[L[i + 1]])); if(d < dS){ dS = d; bestS = { li, i }; } } });
    let bestV = null, dV = 1e9;
    Object.keys(F.pts).forEach(n => { const d = dist(q, toPx(F.pts[n])); if(d < dV){ dV = d; bestV = n; } });
    const sideAt = () => {
      const L = F.lines[bestS.li], c = [];
      for(let a = 0; a <= bestS.i; a++) for(let z = bestS.i + 1; z < L.length; z++) c.push(L[a] + L[z]);
      c.sort((x, y) => fLen(F, x) - fLen(F, y));
      return { key:"s" + bestS.li + "." + bestS.i, list:c.map(v => ({ k:"s", v })) };
    };
    const angAt = () => {
      const m = toModel(q), V = bestV, ht = hd(sub2(m, F.pts[V])), rs = raysAt2(V), c = [];
      rs.forEach(r1 => rs.forEach(r2 => { const d = (r2.h - r1.h + 360) % 360; if(d > .5 && d < 179.5 && (ht - r1.h + 360) % 360 < d) c.push({ d, v:r1.P + V + r2.P }); }));
      c.sort((x, y) => x.d - y.d);
      return { key:"a" + V + Math.round(ht / 6), list:c.map(x => ({ k:"a", v:x.v })) };
    };
    /* right on a line: the side. Near a corner, inside an angle: the angle. Otherwise the nearest side. */
    let pick = null;
    if(dS <= 3.5 && !(dV < 10)) pick = sideAt();
    else if(bestV && dV < 50 * G.fz){ pick = angAt(); if(!pick.list.length) pick = null; }
    if(!pick && dS <= 16) pick = sideAt();
    if(!pick && bestV && dV < 64 * G.fz){ pick = angAt(); if(!pick.list.length) pick = null; }
    return pick;
  }
  function raysAt2(V){
    const F = S.P.F, out = [];
    F.lines.forEach(L => { const i = L.indexOf(V); if(i < 0) return; if(i > 0) out.push({ P:L[i - 1], h:hd(sub2(F.pts[L[i - 1]], F.pts[V])) }); if(i < L.length - 1) out.push({ P:L[i + 1], h:hd(sub2(F.pts[L[i + 1]], F.pts[V])) }); });
    return out;
  }
  /* a right angle marked on the figure */
  /* (or next to a marked right angle on a straight line) */
  function isRA(P, a){
    const F = P.F; if(Math.abs(fAng(F, a) - 90) > 1e-3) return false;
    const h = s => akey(F, s).split("|").slice(1);
    return F.ras.some(r => { if(r[1] !== a[1]) return false; const k1 = h(r[0] + r[1] + r[2]), k2 = h(a); return k1[0] === k2[0] && k1[1] === k2[1] || k1.some(x => k2.includes(x)); });
  }
  /* the line the two chosen parts make */
  function makePend(){
    const b = S.bld, P = S.P, a = b.sel.v, c = b.sel2.v; let L;
    if(b.sel.k === "s"){
      if(sk(a) === sk(c)) L = { k:"com", a, r:"com" };
      else if(P.rel === "sim"){ const ka = knownLen(P, a), kc = knownLen(P, c); L = { k:"ratio", a, b:c, v:ka && kc ? rx(ka.v / kc.v) : null }; }
      else L = { k:"eqS", a, b:c, r:null };
    } else {
      if(akey(P.F, a) === akey(P.F, c)) L = { k:"comA", a, r:"comA" };
      else L = (isRA(P, a) && isRA(P, c)) ? { k:"ra", a, b:c, r:"given" } : { k:"eqA", a, b:c, r:null };
    }
    b.pend = { L };
  }
  /* a tap on the board: the first part, then the part it equals (or matches); a second tap in the same
     place moves on to the next part there (a longer side, a bigger angle) */
  function tapFigure(q){
    const b = S.bld; if(!b) return;
    const h = hitTest(q); if(!h) return;
    b.res = null;
    if(b.sel2 && h.key === b.key2){ b.i2 = (b.i2 + 1) % h.list.length; b.sel2 = h.list[b.i2]; makePend(); draw(); return; }
    if(b.sel && !b.sel2 && h.key === b.key1){ b.i1 = (b.i1 + 1) % h.list.length; b.sel = h.list[b.i1]; draw(); return; }
    if(b.sel && !b.sel2 && h.list[0].k === b.sel.k){ b.sel2 = h.list[0]; b.key2 = h.key; b.i2 = 0; makePend(); draw(); return; }
    b.sel = h.list[0]; b.key1 = h.key; b.i1 = 0; b.sel2 = null; b.key2 = null; b.pend = null; draw();
  }
  svgEl.addEventListener("pointerdown", e => {
    if(!isLive("build") || S.set.bmode !== "click" || !S.bld) return;
    const r = svgEl.getBoundingClientRect();
    tapFigure([(e.clientX - r.left) * G.W / r.width, (e.clientY - r.top) * G.H / r.height]);
  });
  svgEl.addEventListener("pointermove", e => {
    if(!isLive("build") || S.set.bmode !== "click" || !S.bld){ $("boardWrap").classList.remove("pointer"); return; }
    const r = svgEl.getBoundingClientRect(), q = [(e.clientX - r.left) * G.W / r.width, (e.clientY - r.top) * G.H / r.height];
    $("boardWrap").classList.toggle("pointer", !!hitTest(q));
  });
  function bumpQ(){ qKey++; G.key = ""; lastSvg = ""; ovSig = "\u0000"; bldSig = ""; }
  return {
      get ANG(){ return ANG; },
      get B(){ return B; },
      get BT(){ return BT; },
      get D2R(){ return D2R; },
      get FCOL(){ return FCOL; },
      get FR(){ return FR; },
      get G(){ return G; },
      get GENS(){ return GENS; },
      get HIDE(){ return HIDE; },
      get IDX(){ return IDX; },
      get LET2(){ return LET2; },
      get LET4(){ return LET4; },
      get LV(){ return LV; },
      get MC(){ return MC; },
      get MINUS(){ return MINUS; },
      get NEED(){ return NEED; },
      get NUM(){ return NUM; },
      get ORI(){ return ORI; },
      get PINK(){ return PINK; },
      get PT(){ return PT; },
      get RAT_H(){ return RAT_H; },
      get RCONF(){ return RCONF; },
      get RH(){ return RH; },
      get ROW(){ return ROW; },
      get RSN(){ return RSN; },
      get R_CHIPS(){ return R_CHIPS; },
      get S(){ return S; },
      get SEL(){ return SEL; },
      get ST(){ return ST; },
      get SYMW(){ return SYMW; },
      get TABS(){ return TABS; },
      get TESTS(){ return TESTS; },
      get TRI(){ return TRI; },
      get WHAT(){ return WHAT; },
      get WHAT_S(){ return WHAT_S; },
      get XV(){ return XV; },
      get acosD(){ return acosD; },
      get add2(){ return add2; },
      get akey(){ return akey; },
      get angIdx(){ return angIdx; },
      get angN(){ return angN; },
      get angNm(){ return angNm; },
      get angOK(){ return angOK; },
      get angOf(){ return angOf; },
      get anglesOf(){ return anglesOf; },
      get arcPath(){ return arcPath; },
      get arcSvg(){ return arcSvg; },
      get areaOf(){ return areaOf; },
      get asinD(){ return asinD; },
      get atanD(){ return atanD; },
      get bankFor(){ return bankFor; },
      get bbox(){ return bbox; },
      get between(){ return between; },
      get blank(){ return blank; },
      get bldRowsHTML(){ return bldRowsHTML; },
      get bldSig(){ return bldSig; },
      get blendSc(){ return blendSc; },
      get buildSteps(){ return buildSteps; },
      get builderHTML(){ return builderHTML; },
      get bumpQ(){ return bumpQ; },
      get camFor(){ return camFor; },
      get cap(){ return cap; },
      get cenOf(){ return cenOf; },
      get checkProof(){ return checkProof; },
      get chevSvg(){ return chevSvg; },
      get chipsHTML(){ return chipsHTML; },
      get circPts(){ return circPts; },
      get clamp(){ return clamp; },
      get clearSel(){ return clearSel; },
      get colr(){ return colr; },
      get conclCheck(){ return conclCheck; },
      get conclHTML(){ return conclHTML; },
      get copyOf(){ return copyOf; },
      get copyPts(){ return copyPts; },
      get corrHTML(){ return corrHTML; },
      get corrOK(){ return corrOK; },
      get cosD(){ return cosD; },
      get cross2(){ return cross2; },
      get dSeg(){ return dSeg; },
      get dirD(){ return dirD; },
      get dist(){ return dist; },
      get dot2(){ return dot2; },
      get drawCopy(){ return drawCopy; },
      get drawFigure(){ return drawFigure; },
      get drawSel(){ return drawSel; },
      get ease(){ return ease; },
      get f1(){ return f1; },
      get fA(){ return fA; },
      get fAng(){ return fAng; },
      get fC(){ return fC; },
      get fCA(){ return fCA; },
      get fKey(){ return fKey; },
      get fLen(){ return fLen; },
      get fQ(){ return fQ; },
      get fRA(){ return fRA; },
      get fS(){ return fS; },
      get fTrue(){ return fTrue; },
      get figPts(){ return figPts; },
      get finish(){ return finish; },
      get flawFor(){ return flawFor; },
      get flawKinds(){ return flawKinds; },
      get fx(){ return fx; },
      get gApart(){ return gApart; },
      get gBowtie(){ return gBowtie; },
      get gCross(){ return gCross; },
      get gIso(){ return gIso; },
      get gKite(){ return gKite; },
      get gNested(){ return gNested; },
      get gNestedSAS(){ return gNestedSAS; },
      get gOverlap(){ return gOverlap; },
      get gPara(){ return gPara; },
      get gPerp(){ return gPerp; },
      get gRect(){ return gRect; },
      get gRightAlt(){ return gRightAlt; },
      get gTwoRight(){ return gTwoRight; },
      get gcd(){ return gcd; },
      get goalHTML(){ return goalHTML; },
      get goalParts(){ return goalParts; },
      get hd(){ return hd; },
      get hitTest(){ return hitTest; },
      get hlOf(){ return hlOf; },
      get inHTML(){ return inHTML; },
      get intTri(){ return intTri; },
      get isAng(){ return isAng; },
      get isInt(){ return isInt; },
      get isLive(){ return isLive; },
      get isRA(){ return isRA; },
      get knownLen(){ return knownLen; },
      get ksOf(){ return ksOf; },
      get lastStep(){ return lastStep; },
      get lastSvg(){ return lastSvg; },
      get layoutBoard(){ return layoutBoard; },
      get lenSpot(){ return lenSpot; },
      get lerp(){ return lerp; },
      get lerp2(){ return lerp2; },
      get letterSpot(){ return letterSpot; },
      get lineCheck(){ return lineCheck; },
      get lineHTML(){ return lineHTML; },
      get lineOf(){ return lineOf; },
      get lineText(){ return lineText; },
      get makeFlaw(){ return makeFlaw; },
      get makePend(){ return makePend; },
      get makeProblem(){ return makeProblem; },
      get meets(){ return meets; },
      get mid(){ return mid; },
      get mul2(){ return mul2; },
      get nameHTML(){ return nameHTML; },
      get needFlip(){ return needFlip; },
      get newBuild(){ return newBuild; },
      get norm(){ return norm; },
      get okTri(){ return okTri; },
      get onAct(){ return onAct; },
      get orderChoices(){ return orderChoices; },
      get orient(){ return orient; },
      get ovEl(){ return ovEl; },
      get ovSig(){ return ovSig; },
      get pairChoices(){ return pairChoices; },
      get pairsOf(){ return pairsOf; },
      get partName(){ return partName; },
      get partsOf(){ return partsOf; },
      get pick(){ return pick; },
      get piecesOf(){ return piecesOf; },
      get placeCopies(){ return placeCopies; },
      get probOK(){ return probOK; },
      get qKey(){ return qKey; },
      get r1(){ return r1; },
      get r2(){ return r2; },
      get raSvg(){ return raSvg; },
      get raysAt(){ return raysAt; },
      get raysAt2(){ return raysAt2; },
      get raysAtPx(){ return raysAtPx; },
      get reduceMotion(){ return reduceMotion; },
      get relabel(){ return relabel; },
      get renderBoard(){ return renderBoard; },
      get renderOverlay(){ return renderOverlay; },
      get resAt(){ return resAt; },
      get rnd(){ return rnd; },
      get rotP(){ return rotP; },
      get rsnText(){ return rsnText; },
      get rx(){ return rx; },
      get sArea(){ return sArea; },
      get sameLine(){ return sameLine; },
      get sameR(){ return sameR; },
      get save(){ return save; },
      get sceneAt(){ return sceneAt; },
      get seg(){ return seg; },
      get segOK(){ return segOK; },
      get segPx(){ return segPx; },
      get segsOf(){ return segsOf; },
      get setTab(){ return setTab; },
      get shuffle(){ return shuffle; },
      get sideIdx(){ return sideIdx; },
      get sidesOf(){ return sidesOf; },
      get sinD(){ return sinD; },
      get sk(){ return sk; },
      get solid(){ return solid; },
      get steps1(){ return steps1; },
      get steps2(){ return steps2; },
      get steps3(){ return steps3; },
      get steps4(){ return steps4; },
      get steps5(){ return steps5; },
      get stmtHTML(){ return stmtHTML; },
      get sub2(){ return sub2; },
      get svgEl(){ return svgEl; },
      get tAng(){ return tAng; },
      get tSide(){ return tSide; },
      get tapFigure(){ return tapFigure; },
      get testCheck(){ return testCheck; },
      get testLetters(){ return testLetters; },
      get testWords(){ return testWords; },
      get tickSvg(){ return tickSvg; },
      get toModel(){ return toModel; },
      get toPx(){ return toPx; },
      get triData(){ return triData; },
      get triFromSides(){ return triFromSides; },
      get trisOf(){ return trisOf; },
      get txt(){ return txt; },
      get vs(){ return vs; },
      get wedgeSvg(){ return wedgeSvg; },
      get whyText(){ return whyText; },
      get workAt(){ return workAt; },
      get wrongOrder(){ return wrongOrder; },
      get wrongTest(){ return wrongTest; }
  };
})(HOOKS.prv);
ENG.dpt = (function(HOOK){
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
     MATHS: the geometry core (from Same Shape, Any Size and Enough to Be Sure; DOM-free).
     Model points are [x, y] with y up.
     ===================================================================== */
  const D2R = Math.PI / 180;
  const sinD = a => Math.sin(a * D2R), cosD = a => Math.cos(a * D2R);
  const acosD = x => Math.acos(clamp(x, -1, 1)) / D2R, atanD = x => Math.atan(x) / D2R;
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
  const fx = (x, dp) => {
    const t = Math.abs(x).toFixed(dp), [ip, d] = t.split(".");
    const g = ip.length >= 5 ? ip.replace(/\B(?=(\d{3})+(?!\d))/g, "\u202F") : ip;
    return (x < 0 && +t !== 0 ? MINUS : "") + g + (d ? "." + d : "");
  };
  const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while(b){ [a, b] = [b, a % b]; } return a; };

  /* ---------------- points ---------------- */
  const add2 = (p, q) => [p[0] + q[0], p[1] + q[1]], sub2 = (p, q) => [p[0] - q[0], p[1] - q[1]], mul2 = (p, k) => [p[0] * k, p[1] * k];
  const dot2 = (p, q) => p[0] * q[0] + p[1] * q[1], cross2 = (p, q) => p[0] * q[1] - p[1] * q[0];
  const norm = v => { const l = Math.hypot(v[0], v[1]) || 1; return [v[0] / l, v[1] / l]; };
  const mid = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
  const dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
  const lerp2 = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
  const cenOf = pts => [pts.reduce((s, p) => s + p[0], 0) / pts.length, pts.reduce((s, p) => s + p[1], 0) / pts.length];
  const rotP = (p, deg) => { const a = deg * D2R, c = Math.cos(a), s = Math.sin(a); return [p[0] * c - p[1] * s, p[0] * s + p[1] * c]; };
  /* turning and flipping: o = { r: degrees, m: mirror first (in the y-axis) } */
  function orient(p, o){ if(!o) return p; return rotP(o.m ? [-p[0], p[1]] : p, o.r || 0); }

  /* ---------------- figures ---------------- */
  function sArea(P){ let s = 0; for(let i = 0; i < P.length; i++){ const p = P[i], q = P[(i + 1) % P.length]; s += p[0] * q[1] - q[0] * p[1]; } return s / 2; }
  const areaOf = P => Math.abs(sArea(P));
  /* the sides in order: side i joins corner i to corner i + 1 */
  const sidesOf = P => P.map((p, i) => dist(p, P[(i + 1) % P.length]));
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
  /* the enlargement from O with scale factor k */
  const asinD = x => Math.asin(clamp(x, -1, 1)) / D2R;
  const angN = a => { a %= 360; if(a > 180) a -= 360; if(a <= -180) a += 360; return a; };
  const dirD = a => [cosD(a), sinD(a)];
  const angOf = v => Math.atan2(v[1], v[0]) / D2R;
  const circPts = (c, r, n) => [...Array(n || 44)].map((_, i) => { const a = i / (n || 44) * 2 * Math.PI; return [c[0] + r * Math.cos(a), c[1] + r * Math.sin(a)]; });
  /* a triangle from its sides: A at the origin, B along the x-axis, C above. a = BC, b = CA, c = AB */
  function triFromSides(a, b, c){ const cA = (b * b + c * c - a * a) / (2 * b * c); return [[0, 0], [c, 0], [b * cA, b * Math.sqrt(Math.max(0, 1 - cA * cA))]]; }
  /* the sides and angles of a triangle P = [A, B, C]: a = BC, b = CA, c = AB */
  function triData(P){ const s = sidesOf(P), an = anglesOf(P); return { c:s[0], a:s[1], b:s[2], A:an[0], B:an[1], C:an[2] }; }
  const okTri = (a, b, c) => a + b > c + .4 && b + c > a + .4 && a + c > b + .4;

  /* =====================================================================
     MATHS for Prove It (DOM-free): the figures, the facts, the proofs and the checker.
     A figure F: pts (model points, y up), lines (each a list of the points on one straight line, in order),
     and its marks: ticks [a, b, n], arcs [x, v, y, n], ras [x, v, y], par [a, b, n], lens { "AB":"6" }.
     A side is two letters, an angle three (the middle one is the vertex).
     A line of a proof L = { k, a, b, r, … }:
       k = "eqS" (two sides equal), "eqA" (two angles equal), "ra" (two right angles), "com" (a common side),
           "comA" (a common angle), "ratio" (a ÷ b = v: a side of the second triangle over its match in the first)
       r = the reason's key (RSN); par = the parallel lines an angle reason names.
     A conclusion C = { t1:"ABC", t2:"PQR", sym:"≡" | "~", test }.
     The checker reads the proof as written: every line must be true, known and justified; the last line's
     corners must be in matching order; the lines must make the test it names (for SAS, side, angle, side
     in that order: Jeff, 20 Dec 2026).
     ===================================================================== */
  const RSN = {
    given:{ t:"given", w:() => "given" },
    com:{ t:"common side", w:() => "common side" },
    comA:{ t:"common angle", w:() => "common angle" },
    vert:{ t:"vertically opposite angles", w:() => "vertically opposite angles" },
    alt:{ t:"alternate angles", w:L => L && L.par ? `alternate angles, ${L.par}` : "alternate angles" },
    corr:{ t:"corresponding angles", w:L => L && L.par ? `corresponding angles, ${L.par}` : "corresponding angles" },
    iso:{ t:"base angles of an isosceles triangle", w:L => L && L.tri ? `base angles of isosceles △${L.tri}${L.eq ? ", " + L.eq : ""}` : "base angles of an isosceles triangle" },
    tri:{ t:"angle sum of a triangle", w:() => "angle sum of a triangle" },
    looks:{ t:"it looks equal", w:() => "it looks equal" },
    mcs:{ t:"matching sides of congruent triangles", w:() => "matching sides of congruent triangles" },
    mca:{ t:"matching angles of congruent triangles", w:() => "matching angles of congruent triangles" },
    mss:{ t:"matching sides of similar triangles", w:() => "matching sides of similar triangles" },
    msa:{ t:"matching angles of similar triangles", w:() => "matching angles of similar triangles" },
    /* Definitions, Properties and Tests: definitions, results proven earlier, converses and tests */
    cons:{ t:"construction", w:() => "construction" },
    rhomS:{ t:"sides of a rhombus are equal", w:() => "sides of a rhombus are equal" },
    rectA:{ t:"angles of a rectangle are right angles", w:() => "angles of a rectangle are right angles" },
    sqA:{ t:"angles of a square are right angles", w:() => "angles of a square are right angles" },
    sqS:{ t:"sides of a square are equal", w:() => "sides of a square are equal" },
    equi:{ t:"angles of an equilateral triangle are 60°", w:() => "angles of an equilateral triangle are 60°" },
    pOppS:{ t:"opposite sides of a parallelogram are equal", w:() => "opposite sides of a parallelogram are equal" },
    pOppA:{ t:"opposite angles of a parallelogram are equal", w:() => "opposite angles of a parallelogram are equal" },
    pDiag:{ t:"diagonals of a parallelogram bisect each other", w:() => "diagonals of a parallelogram bisect each other" },
    pRectPar:{ t:"a rectangle is a parallelogram", w:() => "a rectangle is a parallelogram" },
    pRhomPar:{ t:"a rhombus is a parallelogram", w:() => "a rhombus is a parallelogram" },
    rDiag:{ t:"diagonals of a rectangle are equal and bisect each other", w:() => "diagonals of a rectangle are equal and bisect each other" },
    pRhomPerp:{ t:"diagonals of a rhombus are perpendicular", w:() => "diagonals of a rhombus are perpendicular" },
    pRhomBis:{ t:"diagonals of a rhombus bisect its angles", w:() => "diagonals of a rhombus bisect its angles" },
    pKiteBis:{ t:"the diagonal between the equal sides of a kite bisects the angles at its ends", w:() => "the diagonal between the equal sides of a kite bisects the angles at its ends" },
    altC:{ t:"alternate angles are equal", w:() => "alternate angles are equal" },
    coC:{ t:"co-interior angles are supplementary", w:() => "co-interior angles are supplementary" },
    coint:{ t:"co-interior angles", w:L => L && L.par ? `co-interior angles, ${L.par}` : "co-interior angles" },
    str:{ t:"angles on a straight line", w:() => "angles on a straight line" },
    quad:{ t:"angle sum of a quadrilateral", w:() => "angle sum of a quadrilateral" },
    above:{ t:"from the lines above", w:() => "from the lines above" },
    dPar:{ t:"both pairs of opposite sides are parallel", w:() => "both pairs of opposite sides are parallel" },
    dRect:{ t:"all angles are right angles", w:() => "all angles are right angles" },
    dRhom:{ t:"all sides are equal", w:() => "all sides are equal" },
    dSq:{ t:"a rectangle and a rhombus is a square", w:() => "a rectangle and a rhombus is a square" },
    dIso:{ t:"two sides are equal", w:() => "two sides are equal" },
    tParSides:{ t:"both pairs of opposite sides are equal", w:() => "both pairs of opposite sides are equal" },
    tParOne:{ t:"one pair of opposite sides is equal and parallel", w:() => "one pair of opposite sides is equal and parallel" },
    tParDiag:{ t:"the diagonals bisect each other", w:() => "the diagonals bisect each other" },
    tRect3:{ t:"three angles are right angles", w:() => "three angles are right angles" },
    tParRight:{ t:"a parallelogram with a right angle is a rectangle", w:() => "a parallelogram with a right angle is a rectangle" },
    tParAdj:{ t:"a parallelogram with two adjacent sides equal is a rhombus", w:() => "a parallelogram with two adjacent sides equal is a rhombus" },
    tParDiagEq:{ t:"a parallelogram with equal diagonals is a rectangle", w:() => "a parallelogram with equal diagonals is a rectangle" },
    tParPerp:{ t:"a parallelogram with perpendicular diagonals is a rhombus", w:() => "a parallelogram with perpendicular diagonals is a rhombus" },
    tRhomRight:{ t:"a rhombus with a right angle is a square", w:() => "a rhombus with a right angle is a square" }
  };
  /* the reasons on the chips, and the ones each is most often confused with */
  const R_CHIPS = ["given", "com", "comA", "vert", "alt", "corr", "iso", "tri", "looks"];
  const RCONF = { cons:["given", "looks"], pOppS:["given", "pDiag"], pDiag:["pOppS", "given"], rhomS:["given", "pOppS"], rectA:["given", "tri"], given:["com", "looks"], com:["given", "looks"], comA:["vert", "given"], vert:["alt", "comA"], alt:["corr", "vert"], corr:["alt", "vert"], iso:["given", "tri"], tri:["given", "comA"] };
  const TESTS = { cong:["SSS", "SAS", "AAS", "RHS"], sim:["AAA", "SSS", "SAS", "RHS"] };
  const NEED = { cong:{ SSS:"three pairs of equal sides", SAS:"two pairs of equal sides and the equal angles between them", AAS:"two pairs of equal angles and a pair of matching sides", RHS:"right angles, equal hypotenuses and another pair of equal sides" },
    sim:{ AAA:"three pairs of equal angles", SSS:"three pairs of sides in the same ratio", SAS:"two pairs of sides in the same ratio and the equal angles between them", RHS:"right angles, and the hypotenuses and another pair of sides in the same ratio" } };

  /* ---------------- a figure ---------------- */
  const sk = s => s.split("").sort().join("");
  const bbox = pts => ({ x0:Math.min(...pts.map(p => p[0])), x1:Math.max(...pts.map(p => p[0])), y0:Math.min(...pts.map(p => p[1])), y1:Math.max(...pts.map(p => p[1])) });
  const hd = v => { let a = Math.round(Math.atan2(v[1], v[0]) / D2R * 10) / 10; if(a < 0) a += 360; if(a >= 360) a -= 360; return a; };
  const fLen = (F, s) => dist(F.pts[s[0]], F.pts[s[1]]);
  function fAng(F, a){ const V = F.pts[a[1]], v1 = sub2(F.pts[a[0]], V), v2 = sub2(F.pts[a[2]], V); return Math.abs(Math.atan2(cross2(v1, v2), dot2(v1, v2))) / D2R; }
  function akey(F, a){ const V = F.pts[a[1]], h = [hd(sub2(F.pts[a[0]], V)), hd(sub2(F.pts[a[2]], V))].sort((x, y) => x - y); return a[1] + "|" + h[0] + "|" + h[1]; }
  const lineOf = (F, s) => F.lines.find(L => L.includes(s[0]) && L.includes(s[1]));
  const segOK = (F, s) => !!s && s.length === 2 && s[0] !== s[1] && !!F.pts[s[0]] && !!F.pts[s[1]] && !!lineOf(F, s);
  const angOK = (F, a) => !!a && a.length === 3 && segOK(F, a[0] + a[1]) && segOK(F, a[1] + a[2]) && fAng(F, a) > .5 && fAng(F, a) < 179.5;
  /* the rays from a point along the lines drawn */
  function raysAt(F, V){
    const out = new Set();
    F.lines.forEach(L => { const i = L.indexOf(V); if(i < 0) return; if(i > 0) out.add(hd(sub2(F.pts[L[i - 1]], F.pts[V]))); if(i < L.length - 1) out.add(hd(sub2(F.pts[L[i + 1]], F.pts[V]))); });
    return out;
  }
  /* an angle's name: one letter where only two lines meet, three letters otherwise */
  const angNm = (F, a) => raysAt(F, a[1]).size === 2 ? a[1] : a;
  /* every side that can be named: two points on one line */
  function segsOf(F){ const out = []; F.lines.forEach(L => { for(let i = 0; i < L.length; i++) for(let j = i + 1; j < L.length; j++) out.push(L[i] + L[j]); }); return out; }
  /* every triangle in the figure: three corners joined by lines, not in a line */
  function trisOf(F){
    const P = Object.keys(F.pts), out = [];
    for(let i = 0; i < P.length; i++) for(let j = i + 1; j < P.length; j++) for(let k = j + 1; k < P.length; k++){
      const a = P[i], b = P[j], c = P[k];
      if(segOK(F, a + b) && segOK(F, b + c) && segOK(F, a + c) && lineOf(F, a + b) !== lineOf(F, b + c) && Math.abs(sArea([F.pts[a], F.pts[b], F.pts[c]])) > 1e-6) out.push(a + b + c);
    }
    return out;
  }
  /* the angle of triangle t (three letters) at its corner v */
  const tAng = (t, v) => { const i = t.indexOf(v); return t[(i + 2) % 3] + v + t[(i + 1) % 3]; };
  /* side i of a triangle is the side opposite corner i */
  const tSide = (t, i) => t[(i + 1) % 3] + t[(i + 2) % 3];
  function sideIdx(t, s){ if(!s || s.length !== 2 || s[0] === s[1] || !t.includes(s[0]) || !t.includes(s[1])) return -1; return [0, 1, 2].find(i => !s.includes(t[i])); }

  /* a length we know: marked, or the sum of marked parts along one line (AB = AD + DB) */
  function knownLen(P, s){
    const F = P.F, lab = F.lens || {};
    const v = l => { const t = lab[l] != null ? lab[l] : lab[l[1] + l[0]]; return t != null && t !== "x" && !isNaN(+t) ? +t : null; };
    if(v(s) != null) return { v:v(s), parts:null };
    const L = lineOf(F, s); if(!L) return null;
    let i = L.indexOf(s[0]), j = L.indexOf(s[1]); if(i > j) [i, j] = [j, i];
    let sum = 0; const parts = [];
    for(let t = i; t < j; t++){ const pv = v(L[t] + L[t + 1]); if(pv == null) return null; sum += pv; parts.push([L[t] + L[t + 1], pv]); }
    return { v:rx(sum), parts };
  }

  /* ---------------- facts ---------------- */
  const fS = (a, b, r, o) => Object.assign({ k:"eqS", a, b, r }, o || {});
  const fA = (a, b, r, o) => Object.assign({ k:"eqA", a, b, r }, o || {});
  const fRA = (a, b, r) => ({ k:"ra", a, b, r:r || "given" });
  const fC = a => ({ k:"com", a, r:"com" });
  const fCA = a => ({ k:"comA", a, r:"comA" });
  const fQ = (a, b) => ({ k:"ratio", a, b, r:null });
  /* the key of what a line says (the same for every way of writing it) */
  function fKey(F, L){
    if(L.k === "eqS") return "S:" + [sk(L.a), sk(L.b)].sort().join("=");
    if(L.k === "eqA" || L.k === "ra"){ const x = akey(F, L.a), y = akey(F, L.b); return x === y ? "CA:" + x : "A:" + [x, y].sort().join("="); }
    if(L.k === "com") return "C:" + sk(L.a);
    if(L.k === "comA") return "CA:" + akey(F, L.a);
    return "";
  }
  function fTrue(F, L){
    if(L.k === "eqS") return Math.abs(fLen(F, L.a) - fLen(F, L.b)) < 1e-6 * Math.max(1, fLen(F, L.a));
    if(L.k === "eqA") return Math.abs(fAng(F, L.a) - fAng(F, L.b)) < 1e-4;
    if(L.k === "ra") return Math.abs(fAng(F, L.a) - 90) < 1e-4 && Math.abs(fAng(F, L.b) - 90) < 1e-4;
    return true;
  }
  const isAng = L => L.k === "eqA" || L.k === "ra" || L.k === "comA";

  function finish(o){
    const P = o, F = P.F;
    if(P.ori){ Object.keys(F.pts).forEach(n => { F.pts[n] = orient(F.pts[n], P.ori); }); }
    P.sym = P.rel === "cong" ? "≡" : "~";
    P.T1s = P.T1.join(""); P.T2s = P.T2.join("");
    P.facts.forEach(f => { if(f.k === "ratio") f.v = rx(fLen(F, f.a) / fLen(F, f.b)); });
    /* what we know: the marks, the words, and what the figure itself tells us */
    P.K = new Map();
    const addK = (f, rs) => { const key = fKey(F, f); if(!key) return; if(!P.K.has(key)) P.K.set(key, new Set()); rs.forEach(r => P.K.get(key).add(r)); };
    P.facts.concat(P.extra || []).forEach(f => { if(f.k !== "ratio" && f.r !== "tri") addK(f, [f.r]); });
    P.parOf = {}; P.facts.concat(P.extra || []).forEach(f => { if(f.par) P.parOf[fKey(F, f)] = f.par; });
    /* what we only know once the triangles are proved congruent (or similar): every other pair of matching parts */
    P.cons = new Set(); P.consL = [];
    for(let i = 0; i < 3; i++){
      const s1 = tSide(P.T1s, i), s2 = tSide(P.T2s, i), a1 = tAng(P.T1s, P.T1[i]), a2 = tAng(P.T2s, P.T2[i]);
      if(P.rel === "cong" && sk(s1) !== sk(s2)){ const L = fS(s1, s2, "mcs"), key = fKey(F, L); if(!P.K.has(key)){ P.cons.add(key); P.consL.push(L); } }
      if(akey(F, a1) !== akey(F, a2)){ const L = fA(a1, a2, P.rel === "cong" ? "mca" : "msa"), key = fKey(F, L); if(!P.K.has(key)){ P.cons.add(key); P.consL.push(L); } }
    }
    /* what follows, for a pair of similar triangles: the unknown side x */
    if(P.rel === "sim" && P.xs){
      if(P.rt){
        const { d, c, x } = P.rt;
        P.then = [
          { h:`${RAT_H("{AB}", "{AD}")} = ${RAT_H("{AC}", "{AB}")}`, r:"mss" },
          { h:`{AC} = {AD} + {DC} = ${d} + ${vs(c - d)} = ${c}` },
          { h:`${RAT_H("<i>x</i>", String(d))} = ${RAT_H(String(c), "<i>x</i>")}` },
          { h:`<i>x</i>² = ${d} × ${c} = ${d * c}` },
          { h:`<i>x</i> = √${d * c} = ${vs(x)}`, ans:true }
        ];
        P.xv = x;
      } else {
        const ix = sideIdx(P.T2s, P.xs) >= 0 ? sideIdx(P.T2s, P.xs) : sideIdx(P.T1s, P.xs), inT2 = sideIdx(P.T2s, P.xs) >= 0;
        const xm = inT2 ? tSide(P.T1s, ix) : tSide(P.T2s, ix), xv = knownLen(P, xm), kp = P.kp, k0 = knownLen(P, kp[0]), k1 = knownLen(P, kp[1]);
        const kk = k0.v / k1.v, x = rx(inT2 ? xv.v * kk : xv.v / kk);
        P.xv = x; P.then = [{ h:`${RAT_H("{" + P.xs + "}", "{" + xm + "}")} = ${RAT_H("{" + kp[0] + "}", "{" + kp[1] + "}")}`, r:"mss" }];
        [[kp[0], k0], [kp[1], k1], [xm, xv]].forEach(([s, kv]) => { if(kv.parts && kv.parts.length > 1) P.then.push({ h:`{${s}} = ${kv.parts.map(p => "{" + p[0] + "}").join(" + ")} = ${kv.parts.map(p => vs(p[1])).join(" + ")} = ${vs(kv.v)}` }); });
        P.then.push({ h:`${RAT_H("<i>x</i>", vs(xv.v))} = ${RAT_H(vs(k0.v), vs(k1.v))}` });
        P.then.push({ h:`<i>x</i> = ${vs(xv.v)} × ${RAT_H(vs(k0.v), vs(k1.v))} = ${vs(x)}`, ans:true });
      }
    }
    /* the goal for Find the triangles: the first thing that follows */
    const t0 = P.then && P.then[0];
    P.goal = P.rel === "sim" && P.xs ? "find" : t0 && t0.L ? t0.L : null;
    P.prop = P.then ? (P.then.find(t => t.h && !t.r && P.rel === "cong") || null) : null;
    P.tris = trisOf(F);
    return P;
  }
  /* a ratio written as a fraction (names in braces are drawn as names) */
  const RAT_H = (n, d) => `[[${n}|${d}]]`;
  function probOK(P){
    try {
      if(!P.facts.every(f => f.k === "ratio" || fTrue(P.F, f))) return false;
      const res = checkProof(P, P.facts, { t1:P.T1s, t2:P.T2s, sym:P.sym, test:P.test });
      return res.ok;
    } catch(e){ return false; }
  }

  /* ---------------- the checker ---------------- */
  function lineCheck(P, L){
    const F = P.F, no = (why, msg) => ({ ok:false, why, msg });
    if(!L || !L.k) return no("shape", "Write a statement.");
    if(L.k === "eqS" && (!segOK(F, L.a) || !segOK(F, L.b))) return no("shape", "That isn't a side in the figure.");
    if(L.k === "com" && !segOK(F, L.a)) return no("shape", "That isn't a side in the figure.");
    if((L.k === "eqA" || L.k === "ra") && (!angOK(F, L.a) || !angOK(F, L.b))) return no("shape", "That isn't an angle in the figure.");
    if(L.k === "comA" && !angOK(F, L.a)) return no("shape", "That isn't an angle in the figure.");
    if(L.k === "ratio"){
      const a = knownLen(P, L.a), b = knownLen(P, L.b);
      if(!segOK(F, L.a) || !segOK(F, L.b)) return no("shape", "That isn't a side in the figure.");
      if(!a || !b) return no("unknown", "We don't know both of those lengths.");
      if(L.v == null || Math.abs(a.v / b.v - L.v) > 1e-4 * Math.max(1, Math.abs(L.v))) return no("false", `That doesn't work out: ${L.a} ÷ ${L.b} = ${vs(a.v)} ÷ ${vs(b.v)}.`);
      return { ok:true };
    }
    if(L.k === "com"){ const t1 = P.T1s.includes(L.a[0]) && P.T1s.includes(L.a[1]), t2 = P.T2s.includes(L.a[0]) && P.T2s.includes(L.a[1]); if(!(t1 && t2)) return no("com", `${L.a} isn't a side of both triangles.`); }
    if(L.k === "comA"){ const v = L.a[1]; if(!(P.T1s.includes(v) && P.T2s.includes(v) && akey(F, L.a) === akey(F, tAng(P.T1s, v)) && akey(F, L.a) === akey(F, tAng(P.T2s, v)))) return no("com", `That angle isn't in both triangles.`); }
    if(!fTrue(F, L)) return no("false", "That isn't true in this figure.");
    const key = fKey(F, L), rs = P.K.get(key);
    if(L.r === "looks") return no("looks", "We can't go by how it looks: every line needs a reason.");
    if(!rs){
      if(L.r === "tri" && L.k === "eqA") return { ok:"defer" };
      if(P.cons.has(key)) return no("circ", `True, but we only know this once the triangles are proved ${P.rel === "cong" ? "congruent" : "similar"}.`);
      return no("unknown", "Nothing given or marked tells us this.");
    }
    if(!L.r) return no("reason", "This line needs a reason.");
    if(!rs.has(L.r)){
      if(L.r === "tri" && L.k === "eqA") return { ok:"defer" };
      return no("reason", `True, but the reason isn't "${RSN[L.r] ? RSN[L.r].t : L.r}".`);
    }
    return { ok:true };
  }
  /* does t1 → t2 match corner for corner? */
  function corrOK(P, t1, t2){
    const F = P.F;
    for(let i = 0; i < 3; i++) if(Math.abs(fAng(F, tAng(t1, t1[i])) - fAng(F, tAng(t2, t2[i]))) > 1e-3) return false;
    const r = [0, 1, 2].map(i => fLen(F, tSide(t2, i)) / fLen(F, tSide(t1, i)));
    if(P.rel === "cong") return r.every(x => Math.abs(x - 1) < 1e-6);
    return r.every(x => Math.abs(x - r[0]) < 1e-6);
  }
  /* which matching parts each line gives, under the conclusion's matching */
  function piecesOf(P, lines, lr, t1, t2){
    const F = P.F, sides = {}, angs = {}, rats = {}, map = {};
    for(let i = 0; i < 3; i++) map[t1[i]] = t2[i];
    const mapS = s => s.split("").map(x => map[x] || "?").join("");
    lines.forEach((L, j) => {
      const r = lr[j]; if(!(r.ok === true || r.ok === "defer")) return;
      if(L.k === "eqS" || L.k === "com"){
        const a = L.a, b = L.k === "com" ? L.a : L.b;
        for(const [x, y] of [[a, b], [b, a]]){ const i = sideIdx(t1, x); if(i >= 0 && sk(mapS(x)) === sk(y) && sideIdx(t2, y) >= 0){ if(sides[i] == null) sides[i] = j; return; } }
        r.nomatch = true; return;
      }
      if(isAng(L)){
        const a = L.a, b = L.k === "comA" ? L.a : L.b;
        for(const [x, y] of [[a, b], [b, a]]){
          const v = t1.split("").find(q => akey(F, tAng(t1, q)) === akey(F, x));
          if(v && akey(F, tAng(t2, map[v])) === akey(F, y)){ const i = t1.indexOf(v); if(!angs[i]) angs[i] = { j, right:Math.abs(fAng(F, x) - 90) < 1e-4, defer:r.ok === "defer" }; return; }
        }
        r.nomatch = true; return;
      }
      if(L.k === "ratio"){
        let i = sideIdx(t1, L.b); if(i >= 0 && sk(mapS(L.b)) === sk(L.a)){ rats[i] = { j, v:L.v, dir:2 }; return; }
        i = sideIdx(t1, L.a); if(i >= 0 && sk(mapS(L.a)) === sk(L.b)){ rats[i] = { j, v:1 / L.v, dir:1 }; return; }
        r.nomatch = true;
      }
    });
    /* the angle sum gives a third pair of angles only once the other two pairs are in */
    Object.keys(angs).forEach(i => {
      const a = angs[i]; if(!a.defer) return;
      const others = [0, 1, 2].filter(x => x !== +i);
      const fine = others.every(x => angs[x] && !angs[x].defer && angs[x].j < a.j);
      const r = lr[a.j];
      if(fine){ r.ok = true; } else { r.ok = false; r.why = "tri"; r.msg = "The angle sum gives the third pair of angles only after the other two pairs are shown equal."; delete angs[i]; }
    });
    lr.forEach(r => { if(r.ok === "defer"){ r.ok = false; r.why = "reason"; r.msg = "True, but the reason isn't \"angle sum of a triangle\"."; } });
    return { sides, angs, rats };
  }
  const pairsOf = a => { const out = []; for(let i = 0; i < a.length; i++) for(let j = i + 1; j < a.length; j++) out.push([a[i], a[j]]); return out; };
  const between = (m, a, b) => m > Math.min(a, b) && m < Math.max(a, b);
  const ksOf = o => Object.keys(o).map(Number);
  function sameR(R, ids){ return ids.every(i => R[i].dir === R[ids[0]].dir) && ids.every(i => Math.abs(R[i].v - R[ids[0]].v) < 1e-6); }
  /* does the set of pieces make the test? (SAS: the angle between the sides, written between them) */
  function meets(P, pc, t, loose){
    const S = pc.sides, A = pc.angs, R = pc.rats, sS = ksOf(S), sA = ksOf(A), sR = ksOf(R);
    if(P.rel === "cong"){
      if(t === "SSS") return sS.length === 3;
      if(t === "SAS") return pairsOf(sS).some(([i, j]) => { const v = 3 - i - j, a = A[v]; return a && (loose || between(a.j, S[i], S[j])); });
      if(t === "AAS") return sA.length >= 2 && sS.length >= 1;
      if(t === "RHS") return sA.some(v => A[v].right && S[v] != null && sS.some(i => i !== v));
      return false;
    }
    if(t === "AAA") return sA.length === 3;
    if(t === "SSS") return sR.length === 3 && sameR(R, sR);
    if(t === "SAS") return pairsOf(sR).some(([i, j]) => { const v = 3 - i - j, a = A[v]; return a && sameR(R, [i, j]) && (loose || between(a.j, R[i].j, R[j].j)); });
    if(t === "RHS") return sA.some(v => A[v].right && R[v] && sR.some(i => i !== v && sameR(R, [i, v])));
    return false;
  }
  function testCheck(P, pc, test){
    const no = (why, msg) => ({ ok:false, why, msg }), cong = P.rel === "cong";
    if(!test) return no("test", "Name the test.");
    if(cong && test === "AAA") return no("aaa", "AAA is not a test for congruent triangles: three angles fix the shape, not the size.");
    if(test === "SSA" || test === "ASS") return no("ssa", "SSA is not a test: two sides and an angle that isn't between them can make two different triangles.");
    if(meets(P, pc, test)) return { ok:true };
    if(test === "SAS"){
      const S2 = cong ? pc.sides : pc.rats, ii = ksOf(S2);
      if(ii.length >= 2){
        if(meets(P, pc, "SAS", true)) return no("sasOrder", cong ? "For SAS, write it in order: a side, the angle between the sides, then the other side." : "For SAS, write it in order: a ratio, the angle between the sides, then the other ratio.");
        if(ksOf(pc.angs).length) return no("ssa", "That angle isn't between the two sides: that's SSA, which is not a test.");
      }
    }
    if(!cong && ksOf(pc.rats).length >= 2 && !sameR(pc.rats, ksOf(pc.rats))){
      const R = pc.rats, d = ksOf(R).every(i => R[i].dir === R[ksOf(R)[0]].dir);
      return no("ratio", d ? "The ratios aren't all the same: the sides are not in the same ratio." : "Write every ratio the same way round: the second triangle's side over the first's.");
    }
    const got = TESTS[P.rel].filter(t => meets(P, pc, t));
    if(got.length) return no("test", `These lines make ${got[0]}, not ${test}.`);
    return no("few", `Not enough for ${test}: it needs ${NEED[P.rel][test]}.`);
  }
  function conclCheck(P, lines, lr, c){
    const no = (why, msg) => ({ ok:false, why, msg });
    if(!c || !c.t1 || !c.t2 || c.t1.length !== 3 || c.t2.length !== 3) return no("open", "Finish the last line: name both triangles.");
    const A = sk(P.T1s), B = sk(P.T2s), s1 = sk(c.t1), s2 = sk(c.t2);
    if(!((s1 === A && s2 === B) || (s1 === B && s2 === A))) return no("tris", "Those aren't the two triangles.");
    if(c.sym && c.sym !== P.sym) return P.rel === "sim" ? no("sym", "The sides are in a ratio, not equal: the triangles are similar (~), not congruent.") : no("sym", "They are the same size: prove they are congruent (≡).");
    if(!c.sym) return no("sym", P.rel === "sim" ? "Choose ~ (similar)." : "Choose ≡ (congruent).");
    if(!corrOK(P, c.t1, c.t2)) return no("order", "The corners aren't in matching order.");
    const pc = piecesOf(P, lines, lr, c.t1, c.t2);
    const r = testCheck(P, pc, c.test);
    r.pc = pc;
    return r;
  }
  function checkProof(P, lines, c){
    const lr = lines.map(L => lineCheck(P, L));
    const cr = conclCheck(P, lines, lr, c);
    lr.forEach(r => { if(r.ok === "defer"){ r.ok = false; r.why = "reason"; r.msg = "True, but the reason isn't \"angle sum of a triangle\"."; } });
    return { lines:lr, c:cr, ok:lr.length > 0 && lr.every(r => r.ok === true) && cr.ok === true };
  }

  /* ---------------- the bank of lines to choose from ---------------- */
  function bankFor(P){
    const F = P.F, good = P.facts.map(f => Object.assign({ good:true }, f)), bad = [];
    const cand = [];
    const fig = P.facts.filter(f => f.r && RCONF[f.r] && f.r !== "given");
    const wr = pick(fig.length ? fig : P.facts.filter(f => f.r && RCONF[f.r]));
    if(wr) cand.push(Object.assign({}, wr, { r:pick(RCONF[wr.r]) }));
    if(P.consL.length){ const c = pick(P.consL); cand.push(Object.assign({}, c, { r:pick(["given", "looks"]) })); }
    if(P.rel === "cong"){
      const s1 = P.T1.map((v, i) => tSide(P.T1s, i)), s2 = P.T2.map((v, i) => tSide(P.T2s, i));
      const unequal = [];
      s1.forEach(a => s2.forEach(b => { if(sk(a) !== sk(b) && Math.abs(fLen(F, a) - fLen(F, b)) > 1e-3) unequal.push([a, b]); }));
      if(unequal.length){ const u = pick(unequal); cand.push(fS(u[0], u[1], "given")); }
    } else {
      const rf = P.facts.filter(f => f.k === "ratio");
      if(rf.length){ const f = pick(rf); cand.push(Object.assign({}, f, { v:rx(f.v + pick([.5, 1, -.5])) })); }
      if(P.consL.length > 1){ const c = pick(P.consL); cand.push(Object.assign({}, c, { r:"looks" })); }
    }
    /* more if needed: a pair of angles that don't match, or a true line with no reason */
    for(let i = 0; i < 3; i++) for(let j = 0; j < 3; j++){
      if(i === j) continue;
      const a1 = tAng(P.T1s, P.T1[i]), a2 = tAng(P.T2s, P.T2[j]);
      if(Math.abs(fAng(F, a1) - fAng(F, a2)) > 2 && akey(F, a1) !== akey(F, a2)) cand.push(fA(a1, a2, pick(["vert", "corr", "alt", "given"])));
    }
    const near = cand.slice(0, 3).concat(shuffle(cand.slice(3)));
    near.forEach(f => { if(bad.length >= 3) return; const r = lineCheck(P, f); if(r.ok !== true && r.ok !== "defer" && !bad.some(b => sameLine(b, f) || fKey(F, b) === fKey(F, f)) && !good.some(g => sameLine(g, f))) bad.push(Object.assign({ good:false }, f)); });
    if(bad.length < 2){ const f = pick(P.facts.filter(x => x.k !== "ratio")); if(f) bad.push(Object.assign({}, f, { r:"looks", good:false })); }
    const lines = shuffle(good.concat(bad));
    /* the last line: the right one, the corners out of order, another test, the other symbol */
    const right = { t1:P.T1s, t2:P.T2s, sym:P.sym, test:P.test, good:true };
    const opts = [right];
    const wo = wrongOrder(P); if(wo) opts.push({ t1:P.T1s, t2:wo, sym:P.sym, test:P.test });
    const wt = wrongTest(P); if(wt) opts.push({ t1:P.T1s, t2:P.T2s, sym:P.sym, test:wt });
    opts.push({ t1:P.T1s, t2:P.T2s, sym:P.sym === "≡" ? "~" : "≡", test:P.rel === "sim" ? (P.test === "AAA" ? "AAS" : P.test) : P.test === "AAS" ? "AAA" : P.test });
    return { lines, concl:shuffle(opts) };
  }
  const sameLine = (a, b) => a.k === b.k && a.a === b.a && a.b === b.b && a.r === b.r && a.v === b.v;
  function wrongOrder(P){
    const t = P.T2s, perms = [t[0] + t[2] + t[1], t[1] + t[0] + t[2], t[2] + t[1] + t[0], t[1] + t[2] + t[0], t[2] + t[0] + t[1]];
    const bad = perms.filter(x => !corrOK(P, P.T1s, x));
    return bad.length ? pick(bad.slice(0, 3)) : null;
  }
  function wrongTest(P){
    const pc = checkProof(P, P.facts, { t1:P.T1s, t2:P.T2s, sym:P.sym, test:P.test }).c.pc;
    const near = { cong:{ SSS:["SAS"], SAS:["SSS", "AAS"], AAS:["SAS", "AAA"], RHS:["SAS", "SSS"] }, sim:{ AAA:["SAS", "SSS"], SSS:["SAS", "AAA"], SAS:["SSS", "AAA"], RHS:["SAS", "SSS"] } }[P.rel][P.test];
    const ok = near.filter(t => !(pc && meets(P, pc, t, true)));
    return ok.length ? pick(ok) : null;
  }

  /* =====================================================================
     MATHS for Definitions, Properties and Tests (DOM-free).
     A shape is its corners (model points, y up, anticlockwise: A, B, C, D or A, B, C) and the conditions on them.
     A condition is one array:
       ["eq", "AB", "CD"]   two lengths equal (sides, diagonals, or halves of a diagonal through M)
       ["par", "AB", "DC"]  two sides parallel
       ["ra", "DAB"]        a right angle (the middle letter is the corner)
       ["perp", "AC", "BD"] the diagonals perpendicular
       ["mid", "AC", "BD"]  the diagonals bisect each other
       ["eqA", "ABC", "ACB"] two angles equal
     M is where the diagonals meet. Dragging a corner moves the shape as little as it can while every condition
     stays true (a least-squares solve), so the shape on the board is only ever what the conditions allow.
     ===================================================================== */
  const blank = () => ({ pts:{}, lines:[], ticks:[], arcs:[], ras:[], par:[], lens:{} });
  const LETS = "ABCD";
  const ptMap = pts => { const m = {}; pts.forEach((p, i) => { m[LETS[i]] = p; }); return m; };
  function diagM(P){
    const a = P.A, c = P.C, b = P.B, d = P.D, r = sub2(c, a), s = sub2(d, b), den = cross2(r, s);
    if(Math.abs(den) < 1e-12) return mid(a, c);
    return add2(a, mul2(r, cross2(sub2(b, a), s) / den));
  }
  const ptOf = (P, n) => n === "M" ? diagM(P) : P[n];
  const lenOf = (P, s) => dist(ptOf(P, s[0]), ptOf(P, s[1]));
  /* an angle in radians, from 0 to π */
  function angAt(P, a){ const V = ptOf(P, a[1]), v1 = sub2(ptOf(P, a[0]), V), v2 = sub2(ptOf(P, a[2]), V); return Math.atan2(Math.abs(cross2(v1, v2)), dot2(v1, v2)); }
  const angDeg = (P, a) => angAt(P, a) / D2R;
  const unitOf = (P, s) => norm(sub2(ptOf(P, s[1]), ptOf(P, s[0])));
  function resid(P, c){
    switch(c[0]){
      case "eq": return [lenOf(P, c[1]) - lenOf(P, c[2])];
      case "par": return [4 * cross2(unitOf(P, c[1]), unitOf(P, c[2]))];
      case "ra": return [4 * Math.cos(angAt(P, c[1]))];
      case "perp": return [4 * dot2(unitOf(P, c[1]), unitOf(P, c[2]))];
      case "mid": return sub2(mid(P.A, P.C), mid(P.B, P.D));
      case "eqA": return [4 * (angAt(P, c[1]) - angAt(P, c[2]))];
    }
    return [];
  }
  function consErr(pts, cons){ const P = ptMap(pts); let e = 0; cons.forEach(c => resid(P, c).forEach(x => { e = Math.max(e, Math.abs(x)); })); return e; }

  /* ---------------- least squares (Levenberg–Marquardt, numeric Jacobian) ---------------- */
  function gaussSolve(M, b){
    const n = b.length, A = M.map((r, i) => r.concat([b[i]]));
    for(let c = 0; c < n; c++){
      let p = c; for(let r = c + 1; r < n; r++) if(Math.abs(A[r][c]) > Math.abs(A[p][c])) p = r;
      if(Math.abs(A[p][c]) < 1e-14) return null;
      [A[c], A[p]] = [A[p], A[c]];
      for(let r = 0; r < n; r++){ if(r === c) continue; const f = A[r][c] / A[c][c]; if(f) for(let k = c; k <= n; k++) A[r][k] -= f * A[c][k]; }
    }
    return A.map((r, i) => r[n] / r[i]);
  }
  function solveLS(p0, f, iters){
    let p = p0.slice(), r = f(p), e = r.reduce((s, x) => s + x * x, 0), lam = 1e-3;
    const n = p.length;
    for(let it = 0; it < iters && e > 1e-24; it++){
      const J = [];
      for(let j = 0; j < n; j++){ const q = p.slice(); q[j] += 1e-6; const rq = f(q); J.push(rq.map((x, i) => (x - r[i]) / 1e-6)); }
      const A = J.map(a => J.map(b => a.reduce((s, x, k) => s + x * b[k], 0)));
      const g = J.map(a => a.reduce((s, x, k) => s + x * r[k], 0));
      let moved = false;
      for(let t = 0; t < 10; t++){
        const M = A.map((row, i) => row.map((v, j) => i === j ? v + lam * (v + 1e-9) : v));
        const d = gaussSolve(M, g.map(x => -x));
        if(d){ const q = p.map((v, i) => v + d[i]), rq = f(q), eq = rq.reduce((s, x) => s + x * x, 0); if(eq < e){ p = q; r = rq; e = eq; lam = Math.max(1e-9, lam / 4); moved = true; break; } }
        lam *= 8;
      }
      if(!moved) break;
    }
    return { p, e };
  }
  /* drag corner i towards T; the other corners move only as much as the conditions need */
  function dragShape(pts, i, T, cons){
    const n = pts.length, flat = q => { const a = []; for(let k = 0; k < n; k++) a.push([q[2 * k], q[2 * k + 1]]); return a; };
    const f = q => {
      const Q = flat(q), r = [Q[i][0] - T[0], Q[i][1] - T[1]];
      for(let k = 0; k < n; k++) if(k !== i) r.push(.3 * (Q[k][0] - pts[k][0]), .3 * (Q[k][1] - pts[k][1]));
      const P = ptMap(Q); cons.forEach(c => resid(P, c).forEach(x => r.push(40 * x)));
      return r;
    };
    let p = solveLS(pts.flat(), f, 30).p;
    if(cons.length){
      const p1 = p.slice();
      const g = q => { const P = ptMap(flat(q)), r = []; cons.forEach(c => resid(P, c).forEach(x => r.push(x))); q.forEach((v, k) => r.push(1e-3 * (v - p1[k]))); return r; };
      p = solveLS(p, g, 25).p;
    }
    const out = flat(p);
    return consErr(out, cons) < 1e-6 ? out : null;
  }
  /* a shape we are willing to draw: convex, anticlockwise, no tiny sides or slivers, inside the box */
  function shapeOK(pts, box){
    const n = pts.length;
    if(sArea(pts) <= 0) return false;
    for(let i = 0; i < n; i++){
      if(dist(pts[i], pts[(i + 1) % n]) < 1.1) return false;
      if(cross2(sub2(pts[(i + 1) % n], pts[i]), sub2(pts[(i + 2) % n], pts[(i + 1) % n])) <= 0) return false;
    }
    if(anglesOf(pts).some(a => a < 14 || a > 166)) return false;
    if(box && pts.some(p => p[0] < box.x0 || p[0] > box.x1 || p[1] < box.y0 || p[1] > box.y1)) return false;
    return true;
  }

  /* ---------------- what shape is it? (the most special name) ---------------- */
  const nearL = (a, b) => Math.abs(a - b) <= .012 * Math.max(a, b);
  const nearA = (a, b) => Math.abs(a - b) < .9;
  function classify(pts){
    if(pts.length === 3){
      const s = sidesOf(pts), e = [nearL(s[0], s[1]), nearL(s[1], s[2]), nearL(s[2], s[0])];
      return { nm:e.every(x => x) ? "equilateral" : e.some(x => x) ? "isosceles" : "triangle", right:anglesOf(pts).some(a => nearA(a, 90)) };
    }
    const P = ptMap(pts), s = sidesOf(pts), an = anglesOf(pts);
    const par = (a, b) => Math.abs(cross2(unitOf(P, a), unitOf(P, b))) < Math.sin(.9 * D2R);
    const p1 = par("AB", "DC"), p2 = par("AD", "BC");
    const allR = an.every(a => nearA(a, 90)), allS = nearL(s[0], s[1]) && nearL(s[1], s[2]) && nearL(s[2], s[3]);
    const kite = (nearL(s[0], s[3]) && nearL(s[1], s[2])) || (nearL(s[0], s[1]) && nearL(s[2], s[3]));
    let nm;
    if(allR && allS) nm = "square"; else if(allR) nm = "rectangle"; else if(allS || (kite && p1 && p2)) nm = "rhombus";
    else if(p1 && p2) nm = "parallelogram"; else if(kite) nm = "kite"; else if(p1 || p2) nm = "trapezium"; else nm = "quadrilateral";
    const isoTrap = nm === "trapezium" && (p1 ? nearL(s[1], s[3]) : nearL(s[0], s[2]));
    return { nm, isoTrap };
  }
  const NAME = { quadrilateral:"quadrilateral", trapezium:"trapezium", kite:"kite", parallelogram:"parallelogram", rectangle:"rectangle", rhombus:"rhombus", square:"square", triangle:"triangle", isosceles:"isosceles triangle", equilateral:"equilateral triangle" };
  const aN = s => (/^[aeiou]/i.test(s) ? "an " : "a ") + s;
  const clsWords = c => c.isoTrap ? "an isosceles trapezium" : c.nm === "triangle" ? "a triangle, but not isosceles" : aN(NAME[c.nm]);

  /* ---------------- the family tree ---------------- */
  const TREE = {
    quad:{ nodes:{ quadrilateral:[.5, .04, "Quadrilateral"], trapezium:[0, .27, "Trapezium"], kite:[1, .27, "Kite"], parallelogram:[0, .5, "Parallelogram"],
      rectangle:[0, .73, "Rectangle"], rhombus:[1, .73, "Rhombus"], square:[.5, .96, "Square"] },
      edges:[["quadrilateral", "trapezium"], ["quadrilateral", "kite"], ["trapezium", "parallelogram"], ["parallelogram", "rectangle"], ["parallelogram", "rhombus"], ["kite", "rhombus"], ["rectangle", "square"], ["rhombus", "square"]] },
    tri:{ nodes:{ triangle:[.5, .08, "Triangle"], isosceles:[.5, .5, "Isosceles"], equilateral:[.5, .92, "Equilateral"] }, edges:[["triangle", "isosceles"], ["isosceles", "equilateral"]] }
  };
  const treeOf = nm => nm in TREE.tri.nodes ? "tri" : "quad";
  function ancestors(nm){
    const t = TREE[treeOf(nm)], out = new Set([nm]);
    let grew = true;
    while(grew){ grew = false; t.edges.forEach(([a, b]) => { if(out.has(b) && !out.has(a)){ out.add(a); grew = true; } }); }
    return out;
  }
  /* "a rectangle is also a parallelogram, a trapezium and a quadrilateral" */
  const listAnd = a => a.length <= 1 ? (a[0] || "") : a.slice(0, -1).join(", ") + " and " + a[a.length - 1];
  const alsoOf = nm => [...ancestors(nm)].filter(x => x !== nm).sort((a, b) => TREE[treeOf(nm)].nodes[b][1] - TREE[treeOf(nm)].nodes[a][1]).map(x => aN(NAME[x]));

  /* ---------------- the marks a set of conditions draws ---------------- */
  /* returns letters: ticks [side, n], par [side, n], ras [angle], arcs [angle, n], diag (draw the diagonals), M (they meet at M), perp (right angle at M) */
  function consMarks(cons){
    const m = { ticks:[], par:[], ras:[], arcs:[], diag:false, M:false, perp:false };
    const uf = {}, root = x => (uf[x] == null || uf[x] === x) ? x : root(uf[x]);
    const join = (a, b) => { if(uf[a] == null) uf[a] = a; if(uf[b] == null) uf[b] = b; const ra = root(a), rb = root(b); if(ra !== rb) uf[ra] = rb; };
    const hasMid = cons.some(c => c[0] === "mid");
    const isDiag = s => sk(s) === "AC" || sk(s) === "BD";
    cons.forEach(c => {
      if(c[0] === "eq"){
        if(hasMid && isDiag(c[1]) && isDiag(c[2])){ join("AM", "MC"); join("BM", "MD"); join("AM", "BM"); }
        else join(c[1], c[2]);
        if(isDiag(c[1]) || c[1].includes("M")) m.diag = true;
      }
      if(c[0] === "mid"){ join("AM", "MC"); join("BM", "MD"); m.diag = m.M = true; }
      if(c[0] === "perp"){ m.diag = m.M = m.perp = true; }
      if(c[0] === "ra") m.ras.push(c[1]);
    });
    const groups = {}; Object.keys(uf).forEach(k => { const r = root(k); (groups[r] = groups[r] || []).push(k); });
    let t = 0; Object.values(groups).forEach(g => { if(g.length < 2) return; t++; g.forEach(s => m.ticks.push([s, t])); });
    const pu = {}, proot = x => (pu[x] == null || pu[x] === x) ? x : proot(pu[x]);
    cons.forEach(c => { if(c[0] === "par"){ if(pu[c[1]] == null) pu[c[1]] = c[1]; if(pu[c[2]] == null) pu[c[2]] = c[2]; pu[proot(c[1])] = proot(c[2]); } });
    const pg = {}; Object.keys(pu).forEach(k => { const r = proot(k); (pg[r] = pg[r] || []).push(k); });
    let p = 0; Object.values(pg).forEach(g => { p++; g.forEach(s => m.par.push([s, p])); });
    const au = {}, aroot = x => (au[x] == null || au[x] === x) ? x : aroot(au[x]);
    cons.forEach(c => { if(c[0] === "eqA"){ [c[1], c[2]].forEach(a => { if(au[a] == null) au[a] = a; }); au[aroot(c[1])] = aroot(c[2]); } });
    const ag = {}; Object.keys(au).forEach(k => { const r = aroot(k); (ag[r] = ag[r] || []).push(k); });
    let a = 0; Object.values(ag).forEach(g => { a++; g.forEach(x => m.arcs.push([x, a])); });
    return m;
  }
  /* everything true of the shape in front of us, as marks */
  function groupsBy(items, val, same){
    const gs = [];
    items.forEach(k => { const v = val(k), g = gs.find(x => same(x.v, v)); if(g) g.k.push(k); else gs.push({ v, k:[k] }); });
    return gs.filter(g => g.k.length > 1).map(g => g.k);
  }
  function autoMarks(pts, diag){
    const P = ptMap(pts), n = pts.length, L = n === 3 ? "ABC" : "ABCD";
    const m = { ticks:[], par:[], ras:[], arcs:[], diag:!!diag && n === 4, M:!!diag && n === 4, perp:false };
    const sides = [...Array(n)].map((_, i) => L[i] + L[(i + 1) % n]);
    let t = 0;
    groupsBy(sides, s => lenOf(P, s), nearL).forEach(g => { t++; g.forEach(s => m.ticks.push([s, t])); });
    if(n === 4){ let pc = 0; [["AB", "DC"], ["AD", "BC"]].forEach(([a, b]) => { if(Math.abs(cross2(unitOf(P, a), unitOf(P, b))) < 1e-3){ pc++; m.par.push([a, pc], [b, pc]); } }); }
    const corners = [...Array(n)].map((_, i) => L[(i + n - 1) % n] + L[i] + L[(i + 1) % n]);
    corners.forEach(a => { if(nearA(angDeg(P, a), 90)) m.ras.push(a); });
    let ac = 0; const bis = new Set();
    if(m.diag){
      groupsBy(["AM", "MC", "BM", "MD"], s => lenOf(P, s), nearL).forEach(g => { t++; g.forEach(s => m.ticks.push([s, t])); });
      if(Math.abs(dot2(unitOf(P, "AC"), unitOf(P, "BD"))) < 1e-3) m.perp = true;
      const halves = ["BAM", "DAM", "BCM", "DCM", "ABM", "CBM", "ADM", "CDM"];
      groupsBy(halves, a => angDeg(P, a), nearA).forEach(g => {
        const vs = g.map(a => a[1]); if(!vs.some((v, i) => vs.indexOf(v) !== i) || ac >= 2) return;
        ac++; g.forEach(a => { m.arcs.push([a, ac]); bis.add(a[1]); });
      });
    }
    groupsBy(corners.filter(a => !m.ras.includes(a) && !bis.has(a[1])), a => angDeg(P, a), nearA).forEach(g => { if(ac >= 3) return; ac++; g.forEach(a => m.arcs.push([a, ac])); });
    return m;
  }
  /* the marks as a Prove It figure's marks */
  function marksToF(m, F, op){
    m.ticks.forEach(([s, n]) => F.ticks.push([s[0], s[1], n]));
    m.par.forEach(([s, n]) => F.par.push([s[0], s[1], n]));
    m.ras.forEach(a => F.ras.push([a[0], a[1], a[2]]));
    m.arcs.forEach(([a, n]) => F.arcs.push([a[0], a[1], a[2], n]));
    if(m.perp) F.ras.push(["A", "M", "B"]);
    return F;
  }

  /* ---------------- properties you can watch while you drag ---------------- */
  function Qof(pts){
    const P = ptMap(pts);
    const Q = {
      P, len:s => lenOf(P, s), ang:a => angDeg(P, a),
      par:(a, b) => Math.abs(cross2(unitOf(P, a), unitOf(P, b))) < Math.sin(.6 * D2R),
      eq:(a, b) => nearL(lenOf(P, a), lenOf(P, b)), eqA:(a, b) => nearA(angDeg(P, a), angDeg(P, b)),
      bis:() => dist(mid(P.A, P.C), mid(P.B, P.D)) < .01 * Math.max(lenOf(P, "AC"), lenOf(P, "BD")),
      perp:() => Math.abs(dot2(unitOf(P, "AC"), unitOf(P, "BD"))) < Math.sin(.6 * D2R)
    };
    return Q;
  }
  const PROP = {
    oppS:{ t:"opposite sides are equal", f:Q => Q.eq("AB", "DC") && Q.eq("AD", "BC") },
    oppA:{ t:"opposite angles are equal", f:Q => Q.eqA("DAB", "BCD") && Q.eqA("ABC", "CDA") },
    oppP:{ t:"opposite sides are parallel", f:Q => Q.par("AB", "DC") && Q.par("AD", "BC") },
    bis:{ t:"the diagonals bisect each other", f:Q => Q.bis() },
    eqD:{ t:"the diagonals are equal", f:Q => Q.eq("AC", "BD") },
    bisR:{ t:"the diagonals bisect each other at right angles", f:Q => Q.bis() && Q.perp() },
    bisAng:{ t:"the diagonals bisect its angles", f:Q => Q.eqA("BAC", "DAC") && Q.eqA("ABD", "CBD") && Q.eqA("BCA", "DCA") && Q.eqA("ADB", "CDB") },
    perp:{ t:"the diagonals are perpendicular", f:Q => Q.perp() },
    kBis:{ t:"the diagonal between the equal sides bisects the angles at its ends", f:Q => Q.eqA("BAC", "DAC") && Q.eqA("BCA", "DCA") },
    kHalf:{ t:"that diagonal bisects the other diagonal", f:Q => { const M = diagM(Q.P); return nearL(dist(M, Q.P.B), dist(M, Q.P.D)); } },
    kOpp:{ t:"one pair of opposite angles is equal", f:Q => Q.eqA("ABC", "CDA") || Q.eqA("DAB", "BCD") },
    coInt:{ t:"the co-interior angles between the parallel sides add to 180°", f:Q => Math.abs(Q.ang("DAB") + Q.ang("CDA") - 180) < .9 && Math.abs(Q.ang("ABC") + Q.ang("BCD") - 180) < .9 },
    isoB:{ t:"the base angles are equal", f:Q => Q.eqA("ABC", "BCA") },
    isoAx:{ t:"the line that bisects the angle between the equal sides is the perpendicular bisector of the base", f:Q => Q.eqA("ABC", "BCA") },
    eq60:{ t:"all three angles are 60°", f:Q => ["CAB", "ABC", "BCA"].every(a => nearA(Q.ang(a), 60)) },
    eqIso:{ t:"it is isosceles whichever side is the base", f:Q => Q.eq("AB", "BC") && Q.eq("BC", "CA") }
  };

  /* ---------------- the shapes and their definitions ---------------- */
  const rhPts = (s, a, cx, cy) => { const A = [0, 0], B = [s, 0], D = [s * cosD(a), s * sinD(a)], C = add2(B, D), c = cenOf([A, B, C, D]); return [A, B, C, D].map(p => [p[0] - c[0] + (cx || 0), p[1] - c[1] + (cy || 0)]); };
  const PARA = [[-3.9, -2], [2.1, -2], [3.9, 2.1], [-2.1, 2.1]];
  const RECT = [[-3.4, -2.1], [3.4, -2.1], [3.4, 2.1], [-3.4, 2.1]];
  const SQUARE = [[-2.3, -2.3], [2.3, -2.3], [2.3, 2.3], [-2.3, 2.3]];
  const RHOMB = rhPts(4.6, 62);
  const KITE = [[-2.4, 0], [0, -2.6], [4.4, 0], [0, 2.6]];
  const TRAP = [[-3.9, -2], [3.9, -2], [1.5, 2.1], [-2.5, 2.1]];
  const ISOT = [[-3.6, -2], [3.6, -2], [1.9, 2.1], [-1.9, 2.1]];
  const ISO = [[0, 3.3], [-2.5, -2.1], [2.5, -2.1]];
  const EQUI = (() => { const a = 5.6, h = a * Math.sqrt(3) / 2; return [[0, 2 * h / 3], [-a / 2, -h / 3], [a / 2, -h / 3]]; })();
  const SCAL = [[-1.1, 3.2], [-2.9, -2.1], [2.8, -2.1]];
  const RHOMB_CON = [["eq", "AB", "BC"], ["eq", "BC", "CD"], ["eq", "CD", "DA"]];
  const RECT_CON = [["ra", "DAB"], ["ra", "ABC"], ["ra", "BCD"], ["ra", "CDA"]];
  const PAR_CON = [["par", "AB", "DC"], ["par", "AD", "BC"]];
  const SH = {
    isosceles:{ pts:ISO, def:[["eq", "AB", "AC"]], defT:"a triangle with two sides equal", props:["isoB", "isoAx"],
      weak:{ c:[], t:"a line from {A} meets {BC} at its midpoint", why:"Every triangle has a line from a corner to the middle of the opposite side, so that can't make it isosceles.", pts:SCAL, med:true },
      less:{ c:[["eqA", "ABC", "BCA"]], t:"two angles are equal", test:"isoConv", why:"If two angles are equal, the sides opposite them are equal: that is the converse, a test." } },
    equilateral:{ pts:EQUI, def:[["eq", "AB", "AC"], ["eq", "AB", "BC"]], defT:"a triangle with all three sides equal", props:["eq60", "eqIso"],
      weak:{ c:[["eq", "AB", "AC"]], t:"two sides are equal", why:"Two equal sides make it isosceles. The third side can be any length.", pts:ISO } },
    trapezium:{ pts:TRAP, def:[["par", "AB", "DC"]], defT:"a quadrilateral with at least one pair of opposite sides parallel", props:["coInt"],
      weak:{ c:[["eq", "AD", "BC"]], t:"one pair of opposite sides is equal", why:"Two equal sides don't have to be anywhere near parallel.", pts:[[-3.8, -2], [3.2, -2.5], [1.2, 1.9], [-2.3, 2.3]] } },
    parallelogram:{ pts:PARA, def:PAR_CON, defT:"a quadrilateral with both pairs of opposite sides parallel", props:["oppS", "oppA", "bis"], diag:true,
      weak:{ c:[["par", "AB", "DC"]], t:"one pair of opposite sides is parallel", why:"One pair of parallel sides makes a trapezium: the other two sides can lean in.", pts:TRAP },
      less:{ c:[["eq", "AB", "DC"], ["eq", "AD", "BC"]], t:"both pairs of opposite sides are equal", test:"parSides", why:"Both pairs of opposite sides equal is enough to make a parallelogram: a test." } },
    rectangle:{ pts:RECT, def:RECT_CON, defT:"a quadrilateral with all angles right angles", props:["oppP", "oppS", "eqD", "bis"], diag:true,
      weak:{ c:[["eq", "AB", "DC"], ["eq", "AD", "BC"]], t:"opposite sides are equal", why:"Opposite sides equal makes a parallelogram: it can lean.", pts:PARA },
      less:{ c:[["ra", "DAB"], ["ra", "ABC"], ["ra", "BCD"]], t:"three angles are right angles", test:"rect3", why:"Three right angles are enough: the angles add to 360°, so the fourth is 90° too. That's a test." } },
    rhombus:{ pts:RHOMB, def:RHOMB_CON, defT:"a quadrilateral with all sides equal", props:["oppP", "oppA", "bisR", "bisAng"], diag:true,
      weak:{ c:[["eq", "AB", "AD"], ["eq", "CB", "CD"]], t:"two pairs of adjacent sides are equal", why:"Two pairs of equal adjacent sides make a kite.", pts:KITE },
      less:{ c:[["par", "AB", "DC"], ["par", "AD", "BC"], ["eq", "AB", "AD"]], t:"it is a parallelogram with two adjacent sides equal", test:"parAdj", why:"A parallelogram with two adjacent sides equal is a rhombus: a test." } },
    square:{ pts:SQUARE, def:RECT_CON.concat(RHOMB_CON), defT:"a quadrilateral that is both a rectangle and a rhombus: all angles right angles and all sides equal", props:["oppP", "eqD", "bisR", "bisAng"], diag:true,
      weak:{ c:RHOMB_CON, t:"all sides are equal", why:"All sides equal makes a rhombus: it can lean.", pts:RHOMB },
      less:{ c:RHOMB_CON.concat([["ra", "DAB"]]), t:"it is a rhombus with one right angle", test:"rhomRight", why:"A rhombus with one right angle is a square: a test." } },
    kite:{ pts:KITE, def:[["eq", "AB", "AD"], ["eq", "CB", "CD"]], defT:"a quadrilateral with two pairs of adjacent sides equal", props:["perp", "kBis", "kHalf", "kOpp"], diag:true,
      weak:{ c:[["eq", "AB", "AD"]], t:"one pair of adjacent sides is equal", why:"One pair of equal sides doesn't make a kite: the other two can be any lengths.", pts:[[-2.4, 0.3], [0.4, -2.3], [4.2, 0.9], [-0.2, 3.0]] } }
  };
  /* put a shape exactly on its conditions (a hand-made instance can be a little out) */
  function fitCons(pts, cons){
    if(!cons || !cons.length) return pts;
    const n = pts.length, flat = q => { const a = []; for(let k = 0; k < n; k++) a.push([q[2 * k], q[2 * k + 1]]); return a; };
    let p0 = pts.flat();
    [1e-2, 1e-6].forEach(w => { const a = p0.slice(); p0 = solveLS(a, q => { const P = ptMap(flat(q)), r = []; cons.forEach(c => resid(P, c).forEach(x => r.push(x))); q.forEach((v, k) => r.push(w * (v - a[k]))); return r; }, 80).p; });
    return flat(p0);
  }
  Object.keys(SH).forEach(k => { const w = SH[k].weak; if(w && w.c.length) w.pts = fitCons(w.pts, w.c); });
  const SH_ORDER = ["isosceles", "equilateral", "trapezium", "parallelogram", "rectangle", "rhombus", "square", "kite"];
  /* true things that aren't enough, for "which is the definition?" */
  const FILLER = { tri:["its angles add to 180°", "it has three sides"], quad:["its angles add to 360°", "it has four sides"] };
  const isTri = nm => nm === "isosceles" || nm === "equilateral";

  /* =====================================================================
     PROOFS: the properties (in the order they are proved) and the tests.
     A proof = { F (a Prove It figure), given (rows), cons (a construction: lines, marks, words), cong (two triangles
     proved congruent with the builder), chain (what follows, a line at a time: h, r (reason) or rr (reasons in words),
     hl (parts to light), mk (marks it adds), ans (the last line)) }.
     ===================================================================== */
  /* a figure from corner points: the sides, and (if asked) the diagonals meeting at M, or a foot D on BC */
  function figFrom(pts, o){
    o = o || {};
    const F = blank(), n = pts.length;
    pts.forEach((p, i) => { F.pts[LETS[i]] = p; });
    if(n === 3){
      if(o.foot){ F.pts.D = mid(pts[1], pts[2]); F.lines = [["A", "B"], ["A", "C"], ["B", "D", "C"], ["A", "D"]]; }
      else F.lines = [["A", "B"], ["B", "C"], ["C", "A"]];
    } else {
      F.lines = [["A", "B"], ["B", "C"], ["C", "D"], ["D", "A"]];
      if(o.M){ F.pts.M = diagM(F.pts); F.lines.push(["A", "M", "C"], ["B", "M", "D"]); }
      else if(o.diag) F.lines.push(["A", "C"], ["B", "D"]);
    }
    return F;
  }
  const PAR_W = "{AB} ∥ {DC}", PAR_W2 = "{AD} ∥ {BC}";
  function propProof(id){
    const P = id;
    switch(P){
      case "isoBase": {
        const F = figFrom(ISO, { foot:true }); F.ticks = [["A", "B", 1], ["A", "C", 1]];
        return { F, sh:"isosceles", given:["△{ABC} is isosceles: {AB} = {AC}"], cons:{ L:[["A", "D"]], arcs:[["B", "A", "D", 1], ["C", "A", "D", 1]], h:"Draw {AD}, the bisector of ∠{BAC}, meeting {BC} at {D}" },
          cong:{ T1:["A", "B", "D"], T2:["A", "C", "D"], test:"SAS", facts:[fS("AB", "AC", "given"), fA("BAD", "CAD", "cons"), fC("AD")] },
          chain:[{ h:"∴ ∠{ABC} = ∠{ACB}", r:"mca", hl:["a:ABD", "a:ACD"], arcs:[["A", "B", "D", 2], ["A", "C", "D", 2]], ans:true }] };
      }
      case "equi60": {
        const F = figFrom(EQUI); F.ticks = [["A", "B", 1], ["B", "C", 1], ["C", "A", 1]];
        return { F, sh:"equilateral", given:["△{ABC} is equilateral: {AB} = {BC} = {CA}"],
          chain:[
            { h:"∠{ABC} = ∠{ACB}", r:"iso", p:{ tri:"ABC", eq:"{AB} = {AC}" }, hl:["a:ABC", "a:ACB"] },
            { h:"∠{BAC} = ∠{BCA}", r:"iso", p:{ tri:"ABC", eq:"{BA} = {BC}" }, hl:["a:BAC", "a:BCA"] },
            { h:"∴ ∠{A} = ∠{B} = ∠{C}", r:"above", hl:["a:BAC", "a:ABC", "a:ACB"] },
            { h:"3 × ∠{A} = 180°", r:"tri", hl:["a:BAC", "a:ABC", "a:ACB"] },
            { h:"∴ ∠{A} = ∠{B} = ∠{C} = 60°", ans:true, arcs:[["C", "A", "B", 1], ["A", "B", "C", 1], ["B", "C", "A", 1]] }] };
      }
      case "paraSides": {
        const F = figFrom(PARA); F.lines.push(["A", "C"]); marksToF(consMarks(PAR_CON), F);
        return { F, sh:"parallelogram", given:[`{ABCD} is a parallelogram: ${PAR_W} and ${PAR_W2}`], cons:{ L:[["A", "C"]], h:"Draw the diagonal {AC}" },
          cong:{ T1:["A", "B", "C"], T2:["C", "D", "A"], test:"AAS", facts:[fA("BAC", "DCA", "alt", { par:PAR_W }), fA("BCA", "DAC", "alt", { par:PAR_W2 }), fC("AC")] },
          chain:[
            { h:"∴ {AB} = {CD}", r:"mcs", hl:["s:AB", "s:CD"], ticks:[["A", "B", 1], ["C", "D", 1]] },
            { h:"∴ {BC} = {DA}", r:"mcs", hl:["s:BC", "s:DA"], ticks:[["B", "C", 2], ["D", "A", 2]] },
            { h:"∴ ∠{ABC} = ∠{CDA}", r:"mca", hl:["a:ABC", "a:CDA"], arcs:[["A", "B", "C", 1], ["C", "D", "A", 1]] },
            { h:"In the same way, the diagonal {BD} gives ∠{DAB} = ∠{BCD}.", sent:true },
            { h:"Opposite sides and opposite angles of a parallelogram are equal.", ans:true, sent:true }] };
      }
      case "paraDiag": {
        const F = figFrom(PARA, { M:true }); marksToF(consMarks(PAR_CON), F);
        return { F, sh:"parallelogram", uses:["paraSides"], given:[`{ABCD} is a parallelogram: ${PAR_W} and ${PAR_W2}`], cons:{ L:[["A", "M", "C"], ["B", "M", "D"]], h:"Draw the diagonals {AC} and {BD}, meeting at {M}" },
          cong:{ T1:["A", "B", "M"], T2:["C", "D", "M"], test:"AAS", facts:[fA("BAM", "DCM", "alt", { par:PAR_W }), fA("ABM", "CDM", "alt", { par:PAR_W }), fS("AB", "CD", "pOppS")] },
          chain:[
            { h:"∴ {AM} = {CM}", r:"mcs", hl:["s:AM", "s:CM"], ticks:[["A", "M", 3], ["C", "M", 3]] },
            { h:"∴ {BM} = {DM}", r:"mcs", hl:["s:BM", "s:DM"], ticks:[["B", "M", 4], ["D", "M", 4]] },
            { h:"The diagonals of a parallelogram bisect each other.", ans:true, sent:true }] };
      }
      case "rectPar": {
        const F = figFrom(RECT); marksToF(consMarks(RECT_CON), F);
        return { F, sh:"rectangle", given:["{ABCD} is a rectangle: all its angles are right angles"],
          chain:[
            { h:"∠{DAB} + ∠{ABC} = 90° + 90° = 180°", r:"rectA", hl:["a:DAB", "a:ABC"] },
            { h:"∴ {AD} ∥ {BC}", r:"coC", hl:["s:AD", "s:BC"], par:[["A", "D", 1], ["B", "C", 1]] },
            { h:"∠{ABC} + ∠{BCD} = 90° + 90° = 180°", r:"rectA", hl:["a:ABC", "a:BCD"] },
            { h:"∴ {AB} ∥ {DC}", r:"coC", hl:["s:AB", "s:DC"], par:[["A", "B", 2], ["D", "C", 2]] },
            { h:"∴ {ABCD} is a parallelogram", r:"dPar", ans:true },
            { h:"So everything proved for parallelograms is true of rectangles: opposite sides are equal, and the diagonals bisect each other.", sent:true }] };
      }
      case "rectDiag": {
        const F = figFrom(RECT, { diag:true }); marksToF(consMarks(RECT_CON), F);
        return { F, sh:"rectangle", uses:["rectPar", "paraSides"], given:["{ABCD} is a rectangle: all its angles are right angles"], cons:{ L:[["A", "C"], ["B", "D"]], h:"Draw the diagonals {AC} and {BD}" },
          cong:{ T1:["D", "A", "B"], T2:["C", "B", "A"], test:"SAS", facts:[fS("DA", "CB", "pOppS"), fRA("DAB", "CBA", "rectA"), fC("AB")] },
          chain:[{ h:"∴ {DB} = {CA}", r:"mcs", hl:["s:DB", "s:CA"], ticks:[["D", "B", 3], ["C", "A", 3]] },
            { h:"The diagonals of a rectangle are equal.", ans:true, sent:true }] };
      }
      case "rhomPar": {
        const F = figFrom(RHOMB); F.lines.push(["A", "C"]); marksToF(consMarks(RHOMB_CON), F);
        return { F, sh:"rhombus", given:["{ABCD} is a rhombus: all its sides are equal"], cons:{ L:[["A", "C"]], h:"Draw the diagonal {AC}" },
          cong:{ T1:["A", "B", "C"], T2:["C", "D", "A"], test:"SSS", facts:[fS("AB", "CD", "rhomS"), fS("BC", "DA", "rhomS"), fC("AC")] },
          chain:[
            { h:"∴ ∠{BAC} = ∠{DCA}", r:"mca", hl:["a:BAC", "a:DCA"], arcs:[["B", "A", "C", 1], ["D", "C", "A", 1]] },
            { h:"∴ {AB} ∥ {DC}", r:"altC", hl:["s:AB", "s:DC"], par:[["A", "B", 1], ["D", "C", 1]] },
            { h:"∴ ∠{BCA} = ∠{DAC}", r:"mca", hl:["a:BCA", "a:DAC"], arcs:[["B", "C", "A", 2], ["D", "A", "C", 2]] },
            { h:"∴ {AD} ∥ {BC}", r:"altC", hl:["s:AD", "s:BC"], par:[["A", "D", 2], ["B", "C", 2]] },
            { h:"∴ {ABCD} is a parallelogram", r:"dPar", ans:true },
            { h:"So a rhombus has every property of a parallelogram: opposite angles are equal, and the diagonals bisect each other.", sent:true }] };
      }
      case "rhomDiag": {
        const F = figFrom(RHOMB, { M:true }); marksToF(consMarks(RHOMB_CON), F);
        return { F, sh:"rhombus", uses:["rhomPar", "paraDiag"], given:["{ABCD} is a rhombus: all its sides are equal"], cons:{ L:[["A", "M", "C"], ["B", "M", "D"]], h:"Draw the diagonals {AC} and {BD}, meeting at {M}" },
          cong:{ T1:["A", "B", "M"], T2:["A", "D", "M"], test:"SSS", facts:[fS("AB", "AD", "rhomS"), fS("BM", "DM", "pDiag"), fC("AM")] },
          chain:[
            { h:"∴ ∠{AMB} = ∠{AMD}", r:"mca", hl:["a:AMB", "a:AMD"] },
            { h:"∠{AMB} + ∠{AMD} = 180°", r:"str", hl:["a:AMB", "a:AMD"] },
            { h:"∴ ∠{AMB} = ∠{AMD} = 90°, so {AC} ⊥ {BD}", r:"above", ras:[["A", "M", "B"]] },
            { h:"∴ ∠{BAM} = ∠{DAM}, so {AC} bisects ∠{BAD}", r:"mca", hl:["a:BAM", "a:DAM"], arcs:[["B", "A", "M", 1], ["D", "A", "M", 1]] },
            { h:"The diagonals of a rhombus are perpendicular and bisect its angles.", ans:true, sent:true }] };
      }
      case "kiteDiag": {
        const F = figFrom(KITE); F.lines.push(["A", "C"]); F.ticks = [["A", "B", 1], ["A", "D", 1], ["C", "B", 2], ["C", "D", 2]];
        return { F, sh:"kite", given:["{ABCD} is a kite: {AB} = {AD} and {CB} = {CD}"], cons:{ L:[["A", "C"]], h:"Draw the diagonal {AC}" },
          cong:{ T1:["A", "B", "C"], T2:["A", "D", "C"], test:"SSS", facts:[fS("AB", "AD", "given"), fS("CB", "CD", "given"), fC("AC")] },
          chain:[
            { h:"∴ ∠{BAC} = ∠{DAC}, so {AC} bisects ∠{BAD}", r:"mca", hl:["a:BAC", "a:DAC"], arcs:[["B", "A", "C", 1], ["D", "A", "C", 1]] },
            { h:"∴ ∠{BCA} = ∠{DCA}, so {AC} bisects ∠{BCD}", r:"mca", hl:["a:BCA", "a:DCA"], arcs:[["B", "C", "A", 2], ["D", "C", "A", 2]] },
            { h:"∴ ∠{ABC} = ∠{ADC}", r:"mca", hl:["a:ABC", "a:ADC"], arcs:[["A", "B", "C", 3], ["A", "D", "C", 3]] },
            { h:"The diagonal between the equal sides of a kite bisects the angles at its ends, and one pair of opposite angles is equal.", ans:true, sent:true }] };
      }
    }
    return null;
  }
  const PROPS = [
    { id:"isoBase", t:"The base angles of an isosceles triangle are equal" },
    { id:"equi60", t:"Each angle of an equilateral triangle is 60°" },
    { id:"paraSides", t:"The opposite sides and opposite angles of a parallelogram are equal" },
    { id:"paraDiag", t:"The diagonals of a parallelogram bisect each other" },
    { id:"rectPar", t:"A rectangle is a parallelogram" },
    { id:"rectDiag", t:"The diagonals of a rectangle are equal" },
    { id:"rhomPar", t:"A rhombus is a parallelogram" },
    { id:"rhomDiag", t:"The diagonals of a rhombus are perpendicular and bisect its angles" },
    { id:"kiteDiag", t:"The diagonal between the equal sides of a kite bisects the angles at its ends" }
  ];
  const propT = id => (PROPS.find(p => p.id === id) || {}).t || "";

  /* ---------------- the tests: true ones are proved, false ones break ---------------- */
  const TESTS5 = [
    { id:"parSides", truth:true, then:"parallelogram", if:"both pairs of opposite sides are equal", hyp:[["eq", "AB", "DC"], ["eq", "AD", "BC"]], pts:PARA },
    { id:"oneEqOnePar", truth:false, then:"parallelogram", if:"one pair of opposite sides is equal and the other pair is parallel", hyp:[["eq", "AD", "BC"], ["par", "AB", "DC"]], pts:PARA,
      ce:{ pts:ISOT, nm:"an isosceles trapezium", why:"Its legs are equal and the other two sides are parallel, but the equal sides lean towards each other. It is not a parallelogram.", fix:"If the equal sides are also the parallel sides, it is a test: one pair of opposite sides equal and parallel." } },
    { id:"parOnePair", truth:true, then:"parallelogram", if:"one pair of opposite sides is equal and parallel", hyp:[["eq", "AB", "DC"], ["par", "AB", "DC"]], pts:PARA },
    { id:"parDiag", truth:true, then:"parallelogram", if:"the diagonals bisect each other", hyp:[["mid", "AC", "BD"]], pts:PARA },
    { id:"eqDiag", truth:false, then:"rectangle", if:"the diagonals are equal", hyp:[["eq", "AC", "BD"]], pts:RECT,
      ce:{ pts:ISOT, nm:"an isosceles trapezium", why:"Its diagonals are equal, but its angles are not right angles. (A kite can have equal diagonals too.)", fix:"A parallelogram with equal diagonals is a rectangle: that is a test." } },
    { id:"rect3", truth:true, then:"rectangle", if:"three of its angles are right angles", hyp:[["ra", "DAB"], ["ra", "ABC"], ["ra", "BCD"]], pts:RECT },
    { id:"parRight", truth:true, then:"rectangle", if:"it is a parallelogram with one right angle", hyp:PAR_CON.concat([["ra", "DAB"]]), pts:RECT },
    { id:"parDiagEq", truth:true, then:"rectangle", if:"it is a parallelogram with equal diagonals", hyp:PAR_CON.concat([["eq", "AC", "BD"]]), pts:RECT },
    { id:"allAng", truth:false, then:"square", if:"all its angles are equal", hyp:[["eqA", "DAB", "ABC"], ["eqA", "ABC", "BCD"], ["eqA", "BCD", "CDA"]], pts:SQUARE,
      ce:{ pts:RECT, nm:"a rectangle", why:"All its angles are equal (each is 90°), but its sides are not all equal.", fix:"All angles equal makes a rectangle. A rectangle with two adjacent sides equal is a square." } },
    { id:"parAdj", truth:true, then:"rhombus", if:"it is a parallelogram with two adjacent sides equal", hyp:PAR_CON.concat([["eq", "AB", "AD"]]), pts:RHOMB },
    { id:"adjPairs", truth:false, then:"rhombus", if:"two pairs of adjacent sides are equal", hyp:[["eq", "AB", "AD"], ["eq", "CB", "CD"]], pts:RHOMB,
      ce:{ pts:KITE, nm:"a kite", why:"Two pairs of adjacent sides are equal, but not all four sides are.", fix:"A parallelogram with two adjacent sides equal is a rhombus: that is a test." } },
    { id:"parPerp", truth:true, then:"rhombus", if:"it is a parallelogram with perpendicular diagonals", hyp:PAR_CON.concat([["perp", "AC", "BD"]]), pts:RHOMB },
    { id:"perpDiag", truth:false, then:"rhombus", if:"its diagonals are perpendicular", hyp:[["perp", "AC", "BD"]], pts:RHOMB,
      ce:{ pts:KITE, nm:"a kite", why:"Its diagonals are perpendicular, but its sides are not all equal.", fix:"A parallelogram with perpendicular diagonals is a rhombus: that is a test." } },
    { id:"rhomRight", truth:true, then:"square", if:"it is a rhombus with one right angle", hyp:RHOMB_CON.concat([["ra", "DAB"]]), pts:SQUARE },
    { id:"allSides", truth:false, then:"square", if:"all its sides are equal", hyp:RHOMB_CON, pts:SQUARE,
      ce:{ pts:RHOMB, nm:"a rhombus", why:"All its sides are equal, but its angles are not right angles.", fix:"A rhombus with one right angle is a square: that is a test." } },
    { id:"isoConv", truth:true, then:"isosceles", if:"two of its angles are equal", hyp:[["eqA", "ABC", "BCA"]], pts:ISO, tri:true }
  ];
  const testOf = id => TESTS5.find(t => t.id === id);
  const testSentence = T => T.tri ? `If two angles of a triangle are equal, then the sides opposite them are equal: it is isosceles.` : `If ${T.if}, then the quadrilateral is ${aN(NAME[T.then])}.`;
  function testProof(id){
    switch(id){
      case "parSides": {
        const F = figFrom(PARA); F.lines.push(["A", "C"]); marksToF(consMarks(testOf(id).hyp), F);
        return { F, given:["{AB} = {DC} and {AD} = {BC}"], cons:{ L:[["A", "C"]], h:"Draw the diagonal {AC}" },
          cong:{ T1:["A", "B", "C"], T2:["C", "D", "A"], test:"SSS", facts:[fS("AB", "CD", "given"), fS("BC", "DA", "given"), fC("AC")] },
          chain:[
            { h:"∴ ∠{BAC} = ∠{DCA}", r:"mca", hl:["a:BAC", "a:DCA"] },
            { h:"∴ {AB} ∥ {DC}", r:"altC", hl:["s:AB", "s:DC"], par:[["A", "B", 1], ["D", "C", 1]] },
            { h:"∴ ∠{BCA} = ∠{DAC}", r:"mca", hl:["a:BCA", "a:DAC"] },
            { h:"∴ {AD} ∥ {BC}", r:"altC", hl:["s:AD", "s:BC"], par:[["A", "D", 2], ["B", "C", 2]] },
            { h:"∴ {ABCD} is a parallelogram", r:"dPar", ans:true }] };
      }
      case "parOnePair": {
        const F = figFrom(PARA); F.lines.push(["A", "C"]); marksToF(consMarks(testOf(id).hyp), F);
        return { F, given:["{AB} = {DC} and {AB} ∥ {DC}"], cons:{ L:[["A", "C"]], h:"Draw the diagonal {AC}" },
          cong:{ T1:["A", "B", "C"], T2:["C", "D", "A"], test:"SAS", facts:[fS("AB", "CD", "given"), fA("BAC", "DCA", "alt", { par:PAR_W }), fC("AC")] },
          chain:[
            { h:"∴ ∠{BCA} = ∠{DAC}", r:"mca", hl:["a:BCA", "a:DAC"] },
            { h:"∴ {AD} ∥ {BC}", r:"altC", hl:["s:AD", "s:BC"], par:[["A", "D", 2], ["B", "C", 2]] },
            { h:"∴ {ABCD} is a parallelogram", r:"dPar", ans:true }] };
      }
      case "parDiag": {
        const F = figFrom(PARA, { M:true }); marksToF(consMarks(testOf(id).hyp), F);
        return { F, given:["{AM} = {CM} and {BM} = {DM}"],
          cong:{ T1:["A", "M", "B"], T2:["C", "M", "D"], test:"SAS", facts:[fS("AM", "CM", "given"), fA("AMB", "CMD", "vert"), fS("MB", "MD", "given")] },
          chain:[
            { h:"∴ ∠{BAM} = ∠{DCM}", r:"mca", hl:["a:BAM", "a:DCM"] },
            { h:"∴ {AB} ∥ {DC}", r:"altC", hl:["s:AB", "s:DC"], par:[["A", "B", 1], ["D", "C", 1]] },
            { h:"In the same way, △{AMD} ≡ △{CMB} (SAS), so ∠{DAM} = ∠{BCM} and {AD} ∥ {BC}.", sent:true, par:[["A", "D", 2], ["B", "C", 2]] },
            { h:"∴ {ABCD} is a parallelogram", r:"dPar", ans:true }] };
      }
      case "rect3": {
        const F = figFrom(RECT); marksToF(consMarks(testOf(id).hyp), F);
        return { F, given:["∠{DAB} = ∠{ABC} = ∠{BCD} = 90°"],
          chain:[
            { h:"∠{DAB} + ∠{ABC} + ∠{BCD} + ∠{CDA} = 360°", r:"quad", hl:["a:DAB", "a:ABC", "a:BCD", "a:CDA"] },
            { h:"90° + 90° + 90° + ∠{CDA} = 360°", r:"given" },
            { h:"∴ ∠{CDA} = 90°", hl:["a:CDA"], ras:[["C", "D", "A"]] },
            { h:"∴ {ABCD} is a rectangle", r:"dRect", ans:true }] };
      }
      case "parRight": {
        const F = figFrom(RECT); marksToF(consMarks(testOf(id).hyp), F);
        return { F, uses:["paraSides"], given:[`{ABCD} is a parallelogram and ∠{DAB} = 90°`],
          chain:[
            { h:"∠{ABC} = 180° − 90° = 90°", r:"coint", p:{ par:PAR_W2 }, hl:["a:ABC"], ras:[["A", "B", "C"]] },
            { h:"∠{BCD} = ∠{DAB} = 90°", r:"pOppA", hl:["a:BCD", "a:DAB"], ras:[["B", "C", "D"]] },
            { h:"∠{CDA} = ∠{ABC} = 90°", r:"pOppA", hl:["a:CDA", "a:ABC"], ras:[["C", "D", "A"]] },
            { h:"∴ {ABCD} is a rectangle", r:"dRect", ans:true }] };
      }
      case "parDiagEq": {
        const F = figFrom(RECT, { diag:true }); marksToF(consMarks(testOf(id).hyp), F);
        return { F, uses:["paraSides"], given:["{ABCD} is a parallelogram and {AC} = {BD}"],
          cong:{ T1:["D", "A", "B"], T2:["C", "B", "A"], test:"SSS", facts:[fS("DA", "CB", "pOppS"), fS("DB", "CA", "given"), fC("AB")] },
          chain:[
            { h:"∴ ∠{DAB} = ∠{CBA}", r:"mca", hl:["a:DAB", "a:CBA"] },
            { h:"∠{DAB} + ∠{CBA} = 180°", r:"coint", p:{ par:PAR_W2 }, hl:["a:DAB", "a:CBA"] },
            { h:"∴ ∠{DAB} = 90°", r:"above", ras:[["D", "A", "B"]] },
            { h:"∴ {ABCD} is a rectangle", r:"tParRight", ans:true }] };
      }
      case "parAdj": {
        const F = figFrom(RHOMB); marksToF(consMarks(PAR_CON), F); F.ticks.push(["A", "B", 1], ["A", "D", 1]);
        return { F, uses:["paraSides"], given:["{ABCD} is a parallelogram and {AB} = {AD}"],
          chain:[
            { h:"{AB} = {DC} and {AD} = {BC}", r:"pOppS", hl:["s:AB", "s:DC", "s:AD", "s:BC"], ticks:[["D", "C", 1], ["B", "C", 1]] },
            { h:"{AB} = {AD}", r:"given", hl:["s:AB", "s:AD"] },
            { h:"∴ {AB} = {BC} = {CD} = {DA}", r:"above" },
            { h:"∴ {ABCD} is a rhombus", r:"dRhom", ans:true }] };
      }
      case "parPerp": {
        const F = figFrom(RHOMB, { M:true }); marksToF(consMarks(testOf(id).hyp), F);
        return { F, uses:["paraDiag"], given:["{ABCD} is a parallelogram and {AC} ⊥ {BD}"],
          cong:{ T1:["A", "M", "B"], T2:["A", "M", "D"], test:"SAS", facts:[fS("BM", "DM", "pDiag"), fRA("AMB", "AMD", "given"), fC("AM")] },
          chain:[
            { h:"∴ {AB} = {AD}", r:"mcs", hl:["s:AB", "s:AD"], ticks:[["A", "B", 1], ["A", "D", 1]] },
            { h:"∴ {ABCD} is a rhombus", r:"tParAdj", ans:true }] };
      }
      case "rhomRight": {
        const F = figFrom(SQUARE); marksToF(consMarks(testOf(id).hyp), F);
        return { F, uses:["rhomPar"], given:["{ABCD} is a rhombus and ∠{DAB} = 90°"],
          chain:[
            { h:"{ABCD} is a parallelogram", r:"pRhomPar" },
            { h:"∴ {ABCD} is a rectangle", r:"tParRight", ras:[["A", "B", "C"], ["B", "C", "D"], ["C", "D", "A"]] },
            { h:"∴ {ABCD} is a square", r:"dSq", ans:true }] };
      }
      case "isoConv": {
        const F = figFrom(ISO, { foot:true }); F.arcs = [["A", "B", "D", 1], ["A", "C", "D", 1]];
        return { F, given:["∠{ABC} = ∠{ACB}"], cons:{ L:[["A", "D"]], arcs:[["B", "A", "D", 2], ["C", "A", "D", 2]], h:"Draw {AD}, the bisector of ∠{BAC}, meeting {BC} at {D}" },
          cong:{ T1:["A", "B", "D"], T2:["A", "C", "D"], test:"AAS", facts:[fA("ABD", "ACD", "given"), fA("BAD", "CAD", "cons"), fC("AD")] },
          chain:[{ h:"∴ {AB} = {AC}", r:"mcs", hl:["s:AB", "s:AC"], ticks:[["A", "B", 1], ["A", "C", 1]] },
            { h:"∴ △{ABC} is isosceles", r:"dIso", ans:true }] };
      }
    }
    return null;
  }
  /* the congruence part of a proof as a Prove It problem (the builder and the checker work on it) */
  function congProblem(pr){
    if(!pr || !pr.cong) return null;
    const o = { id:"dpt", rel:"cong", test:pr.cong.test, lay:"common", F:pr.F, T1:pr.cong.T1, T2:pr.cong.T2, words:"", facts:pr.cong.facts.map(f => Object.assign({}, f)), extra:[] };
    return finish(o);
  }

  /* =====================================================================
     USE WHAT'S PROVEN: problems with numbers (find the angle, the length) and without (name the shape)
     ===================================================================== */
  const D = d => `${d}°`;
  function rot(pts, deg){ const c = cenOf(pts); return pts.map(p => add2(c, rotP(sub2(p, c), deg))); }
  function uParaAng(){
    const a = pick([56, 58, 62, 64, 66, 68, 72, 74]), w = rnd(58, 68) / 10, s = rnd(38, 46) / 10;
    const pts = [[0, 0], [w, 0], add2([w, 0], [s * cosD(a), s * sinD(a)]), [s * cosD(a), s * sinD(a)]];
    const F = figFrom(pts); marksToF(consMarks(PAR_CON), F);
    F.lab = [{ id:"g", a:"DAB", t:D(a) }, { id:"x", a:"ABC", t:"x" }, { id:"y", a:"BCD", t:"y" }];
    return { kind:"num", F, words:"{ABCD} is a parallelogram.", find:["x", "y"],
      chain:[{ lab:"x", v:D(180 - a), h:`<i>x</i> = 180° − ${a}° = ${180 - a}°`, r:"coint", p:{ par:PAR_W2 }, hl:["a:DAB", "a:ABC"] },
        { lab:"y", v:D(a), h:`<i>y</i> = ${a}°`, r:"pOppA", hl:["a:DAB", "a:BCD"] }] };
  }
  function uParaDiag(){
    const m = rnd(8, 14), k = rnd(2, 5), b = rnd(5, 9), th = rnd(50, 72);
    const u = [cosD(0), sinD(0)], v = [cosD(th), sinD(th)];
    const sc = 6.5 / (2 * m);
    const A = mul2(u, -m * sc), C = mul2(u, m * sc), B = mul2(v, -b * sc), Dp = mul2(v, b * sc);
    const F = figFrom(rot([A, B, C, Dp], -12), { M:true }); marksToF(consMarks(PAR_CON), F);
    F.lens = { AM:`x + ${k}`, MC:String(m), BM:String(b) };
    return { kind:"num", F, words:"{ABCD} is a parallelogram. Its diagonals meet at {M}.", find:["x", "BD"],
      chain:[{ h:`<i>x</i> + ${k} = ${m}`, r:"pDiag", hl:["s:AM", "s:MC"] },
        { h:`<i>x</i> = ${m} − ${k} = ${m - k}`, ans:false },
        { h:`{MD} = {BM} = ${b}`, r:"pDiag", hl:["s:BM", "s:MD"] },
        { h:`{BD} = ${b} + ${b} = ${2 * b}`, ans:true }] };
  }
  function uRectDiag(){
    const a = pick([24, 26, 28, 32, 34, 36, 38]), w = 7, h = 7 * Math.tan(a * D2R);
    const pts = [[0, 0], [w, 0], [w, h], [0, h]];
    const F = figFrom(pts, { M:true }); marksToF(consMarks(RECT_CON), F);
    F.lab = [{ id:"g", a:"MAB", t:D(a) }, { id:"x", a:"MBA", t:"x" }, { id:"y", a:"AMB", t:"y" }];
    return { kind:"num", F, words:"{ABCD} is a rectangle. Its diagonals meet at {M}.", find:["x", "y"],
      chain:[{ h:"{MA} = {MB}", r:"rDiag", hl:["s:MA", "s:MB"], ticks:[["M", "A", 1], ["M", "B", 1]] },
        { lab:"x", v:D(a), h:`<i>x</i> = ${a}°`, r:"iso", p:{ tri:"MAB", eq:"{MA} = {MB}" }, hl:["a:MAB", "a:MBA"] },
        { lab:"y", v:D(180 - 2 * a), h:`<i>y</i> = 180° − ${a}° − ${a}° = ${180 - 2 * a}°`, r:"tri", hl:["a:AMB"] }] };
  }
  function uRhomb(){
    const a = pick([24, 26, 28, 32, 34, 36, 38, 40]), half = 90 - a, s = 4.8;
    const pts = rhPts(s, 2 * half);
    const F = figFrom(pts, { M:true }); marksToF(consMarks(RHOMB_CON), F);
    F.lab = [{ id:"g", a:"ABM", t:D(a) }, { id:"x", a:"BAM", t:"x" }, { id:"y", a:"BAD", t:"y", r:1.75 }];
    return { kind:"num", F, words:"{ABCD} is a rhombus. Its diagonals meet at {M}.", find:["x", "y"],
      chain:[{ h:"∠{AMB} = 90°", r:"pRhomPerp", hl:["a:AMB"], ras:[["A", "M", "B"]] },
        { lab:"x", v:D(half), h:`<i>x</i> = 180° − 90° − ${a}° = ${half}°`, r:"tri", hl:["a:BAM"] },
        { lab:"y", v:D(2 * half), h:`<i>y</i> = 2 × ${half}° = ${2 * half}°`, r:"pRhomBis", hl:["a:BAM", "a:DAM"] }] };
  }
  function uKite(){
    const p = pick([40, 44, 46, 50, 52, 56]), q = pick([24, 26, 28, 30, 32, 34]), L = 7;
    const ab = L * sinD(q) / sinD(p + q);
    const A = [0, 0], C = [L, 0], B = [ab * cosD(p), -ab * sinD(p)], Dp = [ab * cosD(p), ab * sinD(p)];
    const F = figFrom([A, B, C, Dp]); F.lines.push(["A", "C"]);
    F.ticks = [["A", "B", 1], ["A", "D", 1], ["C", "B", 2], ["C", "D", 2]];
    F.lab = [{ id:"g", a:"BAD", t:D(2 * p), r:1.3 }, { id:"g2", a:"BCD", t:D(2 * q) }, { id:"x", a:"BAC", t:"x" }, { id:"y", a:"ABC", t:"y" }];
    return { kind:"num", F, words:"{ABCD} is a kite with {AB} = {AD} and {CB} = {CD}.", find:["x", "y"],
      chain:[{ lab:"x", v:D(p), h:`<i>x</i> = ${2 * p}° ÷ 2 = ${p}°`, r:"pKiteBis", hl:["a:BAC", "a:DAC"] },
        { h:`∠{BCA} = ${2 * q}° ÷ 2 = ${q}°`, r:"pKiteBis", hl:["a:BCA", "a:DCA"] },
        { lab:"y", v:D(180 - p - q), h:`<i>y</i> = 180° − ${p}° − ${q}° = ${180 - p - q}°`, r:"tri", hl:["a:ABC"] }] };
  }
  function uIso(){
    const a = pick([32, 36, 40, 44, 48, 52, 56, 64, 72, 76, 84, 96]), h = 5.4, w = h * Math.tan(a / 2 * D2R);
    const F = figFrom([[0, h], [-w, 0], [w, 0]]); F.ticks = [["A", "B", 1], ["A", "C", 1]];
    F.lab = [{ id:"g", a:"BAC", t:D(a) }, { id:"x", a:"ABC", t:"x" }, { id:"x2", a:"ACB", t:"x" }];
    const x = (180 - a) / 2;
    return { kind:"num", F, words:"△{ABC} is isosceles with {AB} = {AC}.", find:["x"],
      chain:[{ h:"∠{ABC} = ∠{ACB}", r:"iso", p:{ tri:"ABC", eq:"{AB} = {AC}" }, hl:["a:ABC", "a:ACB"] },
        { h:`2<i>x</i> + ${a}° = 180°`, r:"tri", hl:["a:ABC", "a:ACB", "a:BAC"] },
        { lab:"x", lab2:"x2", v:D(x), h:`<i>x</i> = (180° − ${a}°) ÷ 2 = ${x}°`, ans:true }] };
  }
  function uTrap(){
    const a = pick([58, 62, 66, 68, 72, 76]), b = pick([48, 52, 54, 56, 64]), h = 4, w = 8.5;
    const Dp = [h / Math.tan(a * D2R), h], C = [w - h / Math.tan(b * D2R), h];
    const F = figFrom([[0, 0], [w, 0], C, Dp]); F.par = [["A", "B", 1], ["D", "C", 1]];
    F.lab = [{ id:"g", a:"DAB", t:D(a) }, { id:"g2", a:"ABC", t:D(b) }, { id:"x", a:"ADC", t:"x" }, { id:"y", a:"BCD", t:"y" }];
    return { kind:"num", F, words:"{ABCD} is a trapezium with {AB} ∥ {DC}.", find:["x", "y"],
      chain:[{ lab:"x", v:D(180 - a), h:`<i>x</i> = 180° − ${a}° = ${180 - a}°`, r:"coint", p:{ par:PAR_W }, hl:["a:DAB", "a:ADC"] },
        { lab:"y", v:D(180 - b), h:`<i>y</i> = 180° − ${b}° = ${180 - b}°`, r:"coint", p:{ par:PAR_W }, hl:["a:ABC", "a:BCD"] }] };
  }
  function uSqEqui(){
    const s = 6, F = blank();
    Object.assign(F.pts, { A:[0, 0], B:[s, 0], C:[s, s], D:[0, s], E:[s / 2, s * Math.sqrt(3) / 2] });
    F.lines = [["A", "B"], ["B", "C"], ["C", "D"], ["D", "A"], ["A", "E"], ["B", "E"], ["D", "E"]];
    F.ras = [["D", "A", "B"], ["A", "B", "C"], ["B", "C", "D"], ["C", "D", "A"]];
    F.ticks = [["A", "B", 1], ["B", "C", 1], ["C", "D", 1], ["D", "A", 1], ["A", "E", 1], ["B", "E", 1]];
    F.lab = [{ id:"x", a:"EAD", t:"x" }, { id:"y", a:"ADE", t:"y" }];
    return { kind:"num", F, words:"{ABCD} is a square and △{ABE} is equilateral.", find:["x", "y"],
      chain:[{ h:"∠{BAE} = 60°", r:"equi", hl:["a:BAE"] },
        { lab:"x", v:D(30), h:"<i>x</i> = 90° − 60° = 30°", r:"sqA", hl:["a:DAB", "a:EAD"] },
        { h:"{AE} = {AB} = {AD}", rr:["sides of an equilateral triangle are equal", "sides of a square are equal"], hl:["s:AE", "s:AD"] },
        { lab:"y", v:D(75), h:"<i>y</i> = (180° − 30°) ÷ 2 = 75°", r:"iso", p:{ tri:"ADE", eq:"{AE} = {AD}" }, hl:["a:ADE", "a:AED"] }] };
  }
  const UGEN = [uParaAng, uParaDiag, uRectDiag, uRhomb, uKite, uIso, uTrap, uSqEqui];
  /* name the shape: a chain of tests, each naming a more special shape */
  const WGEN = [
    { id:"w1", c:[["mid", "AC", "BD"], ["eq", "AC", "BD"]], pts:() => rot(RECT, rnd(-12, 12)), ans:"rectangle",
      words:"The diagonals of {ABCD} bisect each other, and they are equal.", chain:[{ cls:"parallelogram", r:"tParDiag" }, { cls:"rectangle", r:"tParDiagEq" }] },
    { id:"w2", c:[["mid", "AC", "BD"], ["perp", "AC", "BD"]], pts:() => rot(rhPts(4.6, rnd(56, 70)), rnd(-10, 10)), ans:"rhombus",
      words:"The diagonals of {ABCD} bisect each other at right angles.", chain:[{ cls:"parallelogram", r:"tParDiag" }, { cls:"rhombus", r:"tParPerp" }] },
    { id:"w3", c:[["eq", "AB", "DC"], ["eq", "AD", "BC"], ["ra", "DAB"]], pts:() => rot(RECT, rnd(-12, 12)), ans:"rectangle",
      words:"Both pairs of opposite sides of {ABCD} are equal, and ∠{DAB} = 90°.", chain:[{ cls:"parallelogram", r:"tParSides" }, { cls:"rectangle", r:"tParRight" }] },
    { id:"w4", c:[["eq", "AB", "DC"], ["par", "AB", "DC"], ["eq", "AB", "AD"]], pts:() => rot(rhPts(4.6, rnd(56, 70)), rnd(-10, 10)), ans:"rhombus",
      words:"In {ABCD}, {AB} = {DC} and {AB} ∥ {DC}, and {AB} = {AD}.", chain:[{ cls:"parallelogram", r:"tParOne" }, { cls:"rhombus", r:"tParAdj" }] },
    { id:"w5", c:[["mid", "AC", "BD"], ["eq", "AC", "BD"], ["perp", "AC", "BD"]], pts:() => rot(SQUARE, rnd(-14, 14)), ans:"square",
      words:"The diagonals of {ABCD} bisect each other, are equal, and are perpendicular.", chain:[{ cls:"parallelogram", r:"tParDiag" }, { cls:"rectangle", r:"tParDiagEq" }, { cls:"rhombus", r:"tParPerp" }, { cls:"square", r:"dSq" }] },
    { id:"w6", c:RHOMB_CON.concat([["ra", "DAB"]]), pts:() => rot(SQUARE, rnd(-14, 14)), ans:"square",
      words:"All four sides of {ABCD} are equal, and ∠{DAB} = 90°.", chain:[{ cls:"rhombus", r:"dRhom" }, { cls:"square", r:"tRhomRight" }] }
  ];
  /* the reasons on the chips for "which reason?", and the ones each is confused with */
  const RGROUP = [
    ["alt", "corr", "coint", "vert", "str", "tri", "quad", "iso", "equi", "sqA", "rectA"],
    ["altC", "coC", "alt", "coint", "corr"],
    ["mcs", "mca", "pOppS", "pOppA", "pDiag", "rDiag", "pRhomPerp", "pRhomBis", "pKiteBis", "rhomS", "given", "above"],
    ["dPar", "dRect", "dRhom", "dSq", "tParSides", "tParOne", "tParDiag", "tRect3", "tParRight", "tParAdj", "tParDiagEq", "tParPerp", "tRhomRight", "pRhomPar", "pRectPar"]
  ];
  const NEAR5 = { mcs:["mca", "given"], mca:["mcs", "alt"], altC:["alt", "coC"], coC:["coint", "altC"], coint:["coC", "alt"], alt:["altC", "corr"],
    pOppS:["pOppA", "pDiag"], pOppA:["pOppS", "coint"], pDiag:["pOppS", "rDiag"], rDiag:["pDiag", "pOppS"], tri:["quad", "iso"], quad:["tri", "str"],
    iso:["tri", "equi"], str:["vert", "tri"], above:["given", "mca"], dPar:["tParSides", "dRhom"], dRect:["tParRight", "dSq"], dRhom:["tParAdj", "dSq"],
    dSq:["dRect", "tRhomRight"], tParRight:["tParDiagEq", "dRect"], tParAdj:["tParPerp", "dRhom"], tParDiagEq:["tParRight", "tParPerp"], tParPerp:["tParAdj", "tParDiagEq"],
    tParDiag:["tParSides", "tParOne"], tParSides:["tParOne", "tParDiag"], tParOne:["tParSides", "tParDiag"], tRhomRight:["tParRight", "dSq"],
    pRhomPerp:["pRhomBis", "pDiag"], pRhomBis:["pRhomPerp", "pKiteBis"], pKiteBis:["pRhomBis", "iso"], equi:["iso", "tri"], sqA:["rectA", "quad"], rectA:["sqA", "given"], pRhomPar:["dPar", "pRectPar"] };
  function reasonChoices(r){
    const g = RGROUP.find(x => x.includes(r)) || RGROUP[2];
    const near = (NEAR5[r] || []).filter(x => x !== r);
    const rest = shuffle(g.filter(x => x !== r && !near.includes(x)));
    return shuffle([r].concat(near.slice(0, 2), rest).slice(0, 4));
  }
  /* =====================================================================
     STATE AND SETTINGS
     ===================================================================== */
  const TABS = [1, 2, 3, 4];
  const S = { set:{ tab:1, shapes:"all", prop:"next", tests:"mix", uses:"mix", bmode:"bank", pred:true }, q:null, P:null, pf:null, step:0, pr:1, tw:null, vote:{}, bld:null, settle:0, drag:{}, ix:{ 1:-1, 2:-1, 3:-1 } };
  const save = () => {};
  function setTab(t){ S.set.tab = t; }
  const HIDE = (k, s) => HOOK.hide(k, s);

  /* ---------------- maths as HTML ---------------- */
  const NUM = s => `<span class="num">${s}</span>`;
  const FR = (n, d) => `<span class="fr"><span class="fn">${n}</span><span class="fd">${d}</span></span>`;
  const LV = (t, cls) => `<i class="lv${cls ? " " + cls : ""}">${t}</i>`;
  const PT = s => `<span class="pt">${s}</span>`;
  const TRI = s => `<span class="nw">△${PT(s)}</span>`;
  const ANG = s => `<span class="nw">∠${PT(s)}</span>`;
  const B = s => (s || "").replace(/\{([A-Z]+)\}/g, (z, t) => PT(t));
  const BT = s => (s || "").replace(/\{([A-Z]+)\}/g, "$1").replace(/<[^>]+>/g, "");
  const MC = ["#dc2626", "#15803d", "#2563eb"];
  const FCOL = ["#db2777", "#7c3aed", "#0d9488", "#ca8a04"];
  const PINK = "#db2777", SEL = "#f59e0b";
  const colr = (s, c) => c ? `<span style="color:${c}">${s}</span>` : s;
  const SYMW = { "≡":"congruent", "~":"similar" };
  const RSN_T = r => RSN[r] ? RSN[r].t : r;
  /* each definition as a short statement, for the lists */
  const DEFS = { isosceles:"two sides are equal", equilateral:"all three sides are equal", trapezium:"at least one pair of opposite sides is parallel",
    parallelogram:"both pairs of opposite sides are parallel", rectangle:"all angles are right angles", rhombus:"all sides are equal",
    square:"all angles are right angles and all sides are equal", kite:"two pairs of adjacent sides are equal" };

  /* a line of a congruence proof (Prove It's layout) */
  function stmtHTML(P, L){
    const F = P.F, nm = a => angNm(F, a);
    if(L.k === "eqS") return `${PT(L.a)} = ${PT(L.b)}`;
    if(L.k === "eqA") return `${ANG(nm(L.a))} = ${ANG(nm(L.b))}`;
    if(L.k === "ra") return `${ANG(nm(L.a))} = ${ANG(nm(L.b))} = ${NUM("90")}°`;
    if(L.k === "com") return `${PT(L.a)} is common`;
    if(L.k === "comA") return `${ANG(nm(L.a))} is common`;
    return "";
  }
  const rsnText = L => L.r && RSN[L.r] ? RSN[L.r].w(L) : "";
  function lineHTML(P, L, o){
    o = o || {};
    const r = rsnText(L);
    return `<span class="pfS">${colr(stmtHTML(P, L), o.c)}</span>${r ? ` <span class="pfR">(${B(r)})</span>` : ""}`;
  }
  function nameHTML(t1, t2, sym, colour){
    const L = (t, i) => colour ? `<span style="color:${MC[i]}">${t}</span>` : t;
    return `<span class="nw">△<span class="pt">${t1.split("").map(L).join("")}</span></span> ${sym} <span class="nw">△<span class="pt">${t2.split("").map(L).join("")}</span></span>`;
  }
  function conclHTML(c, colour){ return `<span class="pfS">∴ ${nameHTML(c.t1, c.t2, c.sym, colour)}</span>${c.test ? ` <span class="pfR">(${c.test})</span>` : ""}`; }
  const inHTML = P => `In ${TRI(P.T1s)} and ${TRI(P.T2s)}`;
  function partsOf(L){
    if(L.k === "eqS") return ["s:" + sk(L.a), "s:" + sk(L.b)];
    if(L.k === "com") return ["s:" + sk(L.a)];
    if(L.k === "eqA" || L.k === "ra") return ["a:" + L.a, "a:" + L.b];
    if(L.k === "comA") return ["a:" + L.a];
    return [];
  }
  const hlOf = (L, c) => { const o = {}; partsOf(L).forEach(k => { o[k] = c; }); return o; };
  const hlKeys = (ks, c) => { const o = {}; (ks || []).forEach(k => { o[k[0] === "s" ? "s:" + sk(k.slice(2)) : k] = c; }); return o; };
  const corrHTML = P => P.T1.map((v, i) => `<span style="color:${MC[i]}">${PT(v)} ↔ ${PT(P.T2[i])}</span>`).join(", ");
  /* a line of what follows: the statement, then its reason in brackets */
  const chainR = c => c.rr ? c.rr.join("; ") : c.r ? RSN[c.r].w(c.p || {}) : "";
  const chainHTML = c => `<span class="pfS">${B(c.h)}</span>${chainR(c) ? ` <span class="pfR">(${B(chainR(c))})</span>` : ""}`;
  /* the colour for a found or proved part on the board */
  const GREEN = "#15803d";

  /* why each congruence line is true, in words, for the step text */
  function whyText(P, L){
    const F = P.F, st = stmtHTML(P, L);
    if(L.k === "com") return `${PT(L.a)} is a side of both triangles: a common side.`;
    if(L.k === "ra") return `${ANG(angNm(F, L.a))} and ${ANG(angNm(F, L.b))} are both right angles: ${B(RSN[L.r].t)}.`;
    if(L.r === "vert") return `${ANG(angNm(F, L.a))} and ${ANG(angNm(F, L.b))} are vertically opposite angles, so they are equal.`;
    if(L.r === "alt" || L.r === "corr") return `${B(L.par)}, so ${st}: ${RSN[L.r].t}.`;
    if(L.r === "cons") return `${st}: that is how we drew the line (construction).`;
    if(L.r === "given") return `We are told ${st}: given.`;
    return `${st}: ${B(RSN[L.r].t)} (proved already).`;
  }
  const WHAT = { SSS:"three sides", SAS:"two sides and the angle between them", AAS:"two angles and a matching side", RHS:"a right angle, the hypotenuse and another side" };
  /* reasons we have proved already, for the "uses" note */
  const USE_OF = { isoBase:["iso"], equi60:["equi"], paraSides:["pOppS", "pOppA"], paraDiag:["pDiag"], rectPar:["pRectPar"], rectDiag:["rDiag"], rhomPar:["pRhomPar"], rhomDiag:["pRhomPerp", "pRhomBis"], kiteDiag:["pKiteBis"] };

  /* =====================================================================
     THE STEPS
     A scene for the board: mode "shape" (a shape to look at or drag, with the marks its conditions draw, the family
     tree and the live name) or mode "proof" (a figure for a proof, with its construction, the two triangles lifted
     out, the parts lit, and the marks each proved line adds).
     ===================================================================== */
  let ST = [], IDX = {};
  const lastStep = () => ST.length - 1;
  const ROW = (key, h, cls) => ({ key, h, cls:cls || "" });
  const SHAPE = o => Object.assign({ mode:"shape", cons:[], auto:false, diag:false, med:false, live:false, tree:null, stat:false, want:null }, o);
  function buildSteps(){
    const st = [], tab = S.q.tab, set = S.set;
    const add = (id, t, tip, o) => st.push(Object.assign({ id, t, tip:HIDE("tip:" + id, tip), w:[], sc:{} }, o || {}));
    if(tab === 1) steps1(add, set);
    else if(tab === 2) steps2(add, set);
    else if(tab === 3) steps3(add, set);
    else steps4(add, set);
    ST = st; IDX = {}; ST.forEach((s, i) => { IDX[s.id] = i; });
  }
  const live = (fn, extra) => Object.assign({ dyn:fn }, extra || {});
  /* the property rows, each ticked or crossed for the shape as it is now */
  const propRows = (nm, key) => SH[nm].props.map(p => ROW("pp" + p, "", "propL " + key)).map((r, i) => Object.assign(r, { dyn:pts => {
    const ok = PROP[SH[nm].props[i]].f(Qof(pts));
    return `<span class="ck ${ok ? "y" : "n"}">${ok ? "✓" : "✗"}</span><span class="pfT">${PROP[SH[nm].props[i]].t}</span>`;
  } }));

  /* ---------------- tab 1: what is a definition? ---------------- */
  function steps1(add, set){
    const nm = S.q.shape, sh = SH[nm], name = NAME[nm], an = aN(name), tri = isTri(nm);
    const defShort = DEFS[nm], props = shuffle(sh.props.map(p => PROP[p].t)), all = props.slice(0, 1).concat([defShort], props.slice(1));
    add("card", "The question", "", { sc:SHAPE({ pts:sh.pts, cons:sh.def }) });
    add("all", "Everything we know", `Here is ${an} with everything we know about it marked. That's a lot. Which of these do we need to be sure it's ${an}?`,
      { dur:1000, sc:SHAPE({ pts:sh.pts, auto:true, diag:!!sh.diag }), w:[ROW("allh", `Everything true of ${an}:`, "inL")].concat(all.map((t, i) => ROW("all" + i, `<span class="dot">•</span><span class="pfT">${cap(t)}</span>`, "propL"))) });
    if(set.pred){
      const others = props.slice(0, 2).concat(FILLER[tri ? "tri" : "quad"]).slice(0, 3);
      add("pick", "Which is the definition?", `Which one is the definition: the least we need to say to be sure it's ${an}?`,
        { live:"vote", wide:true, ch:shuffle([{ h:cap(defShort), ok:true }].concat(others.map(t => ({ h:cap(t), ok:false })))), sc:SHAPE({ pts:sh.pts, auto:true, diag:!!sh.diag }) });
    }
    const defRow = ROW("def", `<b>Definition:</b> ${cap(an)} is ${sh.defT}.`, "defL");
    add("def", "The definition", `A definition is the least we need to say to identify a shape. ${cap(an)} is ${sh.defT}. Drag a corner: it stays ${an}, and everything else on the list stays true. Those are its properties: each one needs a proof.`,
      { dur:1100, reset:true, sc:SHAPE({ pts:sh.pts, cons:sh.def, diag:!!sh.diag, live:true, tree:{ cur:"auto", tgt:nm }, stat:true, want:nm }),
        w:[defRow, ROW("ph", "Its properties: watch them as you drag", "inL")].concat(propRows(nm, "k_def")) });
    if(sh.weak){
      if(set.pred) add("wpick", "Is less enough?", `Would it be enough to say ${B(sh.weak.t)}?`, { live:"vote", ch:[{ h:"Yes, then it must be " + an, ok:false }, { h:"No, not always", ok:true }], sc:SHAPE({ pts:sh.pts, cons:sh.def, diag:!!sh.diag, tree:{ cur:nm, tgt:nm } }) });
      add("weak", "Not enough", `What if we only said ${B(sh.weak.t)}? ${sh.weak.why} Drag it and watch the name and the tree.`,
        { dur:1500, reset:true, sc:SHAPE({ pts:sh.weak.pts, cons:sh.weak.c, med:!!sh.weak.med, live:true, tree:{ cur:"auto", tgt:nm }, stat:true, want:nm }),
          w:[defRow, ROW("weak", `<b>Not enough:</b> ${B(sh.weak.t)}.`, "badL"), Object.assign(ROW("weakNow", "", "sentL k_weak"), { dyn:pts => `This one is ${clsWords(classify(pts))}.` })] });
    }
    if(sh.less){
      add("less", "Can we say less?", `${cap(sh.less.t)}: is that enough? ${sh.less.why} Drag it: it can't stop being ${an}.`,
        { dur:1300, reset:true, sc:SHAPE({ pts:sh.pts, cons:sh.less.c, live:true, tree:{ cur:"auto", tgt:nm }, stat:true, want:nm }),
          w:[defRow, ROW("less", `<b>Also enough:</b> ${cap(B(sh.less.t))}. That's a test: prove it in Prove a test.`, "fixL")] });
    }
    const also = alsoOf(nm), kids = TREE[treeOf(nm)].edges.filter(e => e[0] === nm).map(e => aN(NAME[e[1]]));
    add("tree", "In the family", `${cap(an)} is also ${listAnd(also)}: everything proved for ${also.length > 1 ? "those" : "that"} is true of ${an} too.${kids.length ? ` And ${listAnd(kids)} ${kids.length > 1 ? "are special kinds" : "is a special kind"} of ${name}.` : ""}`,
      { dur:900, reset:true, sc:SHAPE({ pts:sh.pts, cons:sh.def, diag:false, tree:{ cur:nm, tgt:nm, all:true } }),
        w:[defRow, ROW("also", `<b>It is also</b> ${listAnd(also)}.`, "sentL")].concat(kids.length ? [ROW("kids", `<b>Special kinds:</b> ${listAnd(kids)}.`, "sentL")] : []) });
  }

  /* ---------------- a proof: what we're told, the construction, the congruent triangles, what follows ---------------- */
  function proofSteps(add, set, pf, P, o){
    const giv = pf.given.map((g, i) => ROW("g" + i, `<span class="pfS">${B(g)}</span> <span class="pfR">(given)</span>`, "wrapL"));
    add("given", o.givenT || "What we know", o.givenTip, { dur:1000, reset:o.reset, sc:{ mode:"proof", sh:0, lift:0, match:0, consP:0, hlSet:{}, mkSet:[] }, w:(o.head || []).concat(giv) });
    if(pf.cons) add("cons", "Draw a line", `${B(pf.cons.h)}: now there are two triangles.`, { dur:1300, sc:{ consP:1 }, w:[ROW("cons", `<span class="pfS">${B(pf.cons.h)}</span> <span class="pfR">(construction)</span>`, "wrapL")] });
    if(P){
      if(set.pred) add("build", "Your turn", S.set.bmode === "click" ? `Prove ${nameHTML(P.T1s, P.T2s, "≡")}: tap two sides or two angles in the figure, then choose the reason. Then press Next to see one way.` : `Prove ${nameHTML(P.T1s, P.T2s, "≡")}: choose the lines in order, then the last line. Check it, then press Next to see one way.`, { live:"build", dur:400, sc:{ sh:1 } });
      add("in", "The two triangles", `Lift out ${TRI(P.T1s)} and ${TRI(P.T2s)}: the marks match up, ${corrHTML(P)}.`, { dur:2000, sc:{ sh:1, lift:1, match:1 }, w:[ROW("in", `In ${TRI(P.T1s)} and ${TRI(P.T2s)}`, "inL")] });
      P.facts.forEach((L, i) => add("l" + i, `Line ${i + 1}`, whyText(P, L), { dur:900, sc:{ hl:hlOf(L, FCOL[i]) }, w:[ROW("l" + i, lineHTML(P, L, { c:FCOL[i] }))] }));
      const c = { t1:P.T1s, t2:P.T2s, sym:"≡", test:P.test };
      add("concl", P.test, `That makes ${P.test}: ${WHAT[P.test]}.${P.test === "SAS" ? " The angle is the one between the two sides." : ""}`, { dur:900, w:[ROW("c", conclHTML(c, true))] });
    }
    pf.chain.forEach((c, i) => {
      if(set.pred && c.r) add("w" + i, "Which reason?", `${B(c.h).replace(/^∴\s*/, "")}: which reason?`, { live:"vote", wide:true, ch:reasonChoices(c.r).map(x => ({ h:cap(B(RSN[x].t)), ok:x === c.r })), sc:i === 0 ? { lift:0, sh:0, hlSet:hlKeys(c.hl, PINK) } : { hlSet:hlKeys(c.hl, PINK) } });
      const mk = { ticks:c.ticks, arcs:c.arcs, par:c.par, ras:c.ras };
      add("c" + i, c.sent ? (c.ans ? "So" : "And") : i === pf.chain.length - 1 ? "So" : "Then", `${cap(B(c.h).replace(/^∴\s*/, ""))}${c.sent ? "" : chainR(c) ? ` (${B(chainR(c))})` : ""}.`.replace(/\.\.$/, "."),
        { dur:1000, sc:Object.assign({ hlSet:hlKeys(c.hl, GREEN), mk:[mk] }, i === 0 ? { lift:0, sh:0 } : {}), w:[ROW("c" + i, c.sent ? B(c.h) : chainHTML(c), (c.ans ? (c.sent ? "sentL ansL" : "ansL") : c.sent ? "sentL" : "") + (!c.sent && BT(c.h).length > 26 ? " wrapL" : ""))] });
    });
  }

  /* ---------------- tab 2: prove a property ---------------- */
  function steps2(add, set){
    const id = S.q.prop, pf = S.pf, P = S.P, t = propT(id), used = pf.uses || [];
    add("card", "The question", "", { sc:{ mode:"proof", sh:0, lift:0, match:0, consP:0, hlSet:{}, mkSet:[] } });
    const u = used.length ? ` We may use what we've proved already: ${listAnd(used.map(x => propT(x).toLowerCase()))}.` : "";
    proofSteps(add, set, pf, P, { givenT:"Start from the definition", givenTip:`${B(pf.given[0])}. That is all we know to start with.${u}`, head:[ROW("prove", `<b>Prove:</b> ${t}.`, "goalL")] });
    const rs = (USE_OF[id] || []).map(r => `“${RSN[r].t}”`);
    add("done", "Proved", `${t}. From now on we can use it as a reason: ${listAnd(rs)}.`, { dur:900, sc:{ hlSet:{} }, w:[ROW("done", `✓ Proved: ${t.charAt(0).toLowerCase() + t.slice(1)}.`, "doneL")] });
  }

  /* ---------------- tab 3: prove a test (or break it) ---------------- */
  function steps3(add, set){
    const T = S.q.test, want = T.then, an = aN(NAME[want]);
    const head = [ROW("if", `<b>If</b> ${B(T.tri ? "two angles of a triangle are equal" : T.if)},`, "goalL"), ROW("then", `<b>is it always</b> ${an}?`, "goalL")];
    add("card", "The question", "", { sc:SHAPE({ pts:T.pts, cons:T.hyp }) });
    add("marks", "What we're told", `${cap(B(T.tri ? "two angles are equal" : T.if))}: those are the marks. ${T.tri ? "Here the triangle is isosceles" : `Here it is ${an}`}. Is it always?`, { dur:900, sc:SHAPE({ pts:T.pts, cons:T.hyp, tree:{ cur:"auto", tgt:want } }), w:head });
    if(set.pred) add("vote", "Is it a test?", `Is it always ${an}?`, { live:"vote", ch:[{ h:`Yes, always ${an}`, ok:T.truth }, { h:"No, not always", ok:!T.truth }], sc:SHAPE({ pts:T.pts, cons:T.hyp, tree:{ cur:"auto", tgt:want } }) });
    add("break", "Try to break it", `Drag the corners: the marks stay true. Can you make one that is not ${an}? Watch the name and the tree.`, { dur:900, sc:SHAPE({ pts:T.pts, cons:T.hyp, live:true, tree:{ cur:"auto", tgt:want }, stat:true, want }), w:[Object.assign(ROW("now", "", "sentL k_break"), { dyn:pts => `This one is ${clsWords(classify(pts))}.` })] });
    if(!T.truth){
      add("broken", "It breaks", `Here's one: ${T.ce.nm}. ${T.ce.why} One counterexample is enough: it is not a test.`, { dur:1700, sc:SHAPE({ pts:T.ce.pts, cons:T.hyp, live:true, tree:{ cur:"auto", tgt:want }, stat:true, want }),
        w:[ROW("no", `✗ Not a test. Counterexample: ${T.ce.nm}.`, "badL")] });
      add("fix", "What would work?", T.ce.fix, { dur:900, sc:SHAPE({ pts:T.ce.pts, cons:T.hyp, tree:{ cur:"auto", tgt:want } }), w:[ROW("fix", T.ce.fix, "sentL fixL")] });
      return;
    }
    add("holds", "It doesn't break", `However we drag it, it stays ${an}. But dragging only tries some shapes: a proof shows it is true for every one.`, { dur:1100, sc:SHAPE({ pts:T.pts, cons:T.hyp, tree:{ cur:want, tgt:want } }), w:[ROW("holds", "It didn't break. Now prove it.", "sentL")] });
    const pf = S.pf, P = S.P, used = pf.uses || [];
    proofSteps(add, set, pf, P, { reset:true, head:[ROW("ifp", `<b>Prove:</b> ${testSentence(T)}`, "goalL")], givenT:"What we're told", givenTip:`${B(pf.given[0])}.${used.length ? ` We may use what we've proved: ${listAnd(used.map(x => propT(x).toLowerCase()))}.` : ""}` });
    add("done", "It's a test", `${testSentence(T)} From now on we can use it to show a shape is ${an}.`, { dur:900, sc:{ hlSet:{} }, w:[ROW("done", `✓ A test: ${testSentence(T)}`, "doneL")] });
  }

  /* ---------------- tab 4: use what's proven ---------------- */
  function steps4(add, set){
    const U = S.q.use;
    if(U.kind === "num"){
      add("card", "The question", "", { sc:{ mode:"proof", sh:0, lift:0, match:0, consP:0, hlSet:{}, mkSet:[], found:[] } });
      add("given", "What we know", `${B(U.words)} Find ${listAnd(U.find.map(f => f.length === 1 ? LV(f, "cUnk") : PT(f)))}, with a reason for every step.`, { dur:900, w:[ROW("words", B(U.words), "sentL")] });
      U.chain.forEach((c, i) => {
        if(set.pred && c.r) add("w" + i, "Which reason?", `${B(c.h).replace(/ = [^=]*$/, "")}: which reason?`, { live:"vote", wide:true, ch:reasonChoices(c.r).map(x => ({ h:cap(B(RSN[x].t)), ok:x === c.r })), sc:{ hlSet:hlKeys(c.hl, PINK) } });
        add("s" + i, c.lab ? `Find ${LV(c.lab, "")}` : "Then", `${B(c.h)}${chainR(c) ? ` (${B(chainR(c))})` : ""}.`, { dur:1100, sc:{ hlSet:hlKeys(c.hl, GREEN), mk:[{ ticks:c.ticks, ras:c.ras }], found:[c.lab, c.lab2].filter(Boolean) }, w:[ROW("s" + i, chainHTML(c), c.ans || i === U.chain.length - 1 ? "ansL" : "")] });
      });
      const fin = U.chain.filter(c => c.lab).map(c => `${LV(c.lab, "")} = ${c.v}`);
      add("done", "The answer", fin.length ? `${fin.join(", ")}: each from what was given or what we proved, with its reason.` : "Each step used what was given or what we proved, with its reason.", { dur:800, sc:{ hlSet:{} } });
      return;
    }
    const pts = U.pts, an = aN(NAME[U.ans]);
    add("card", "The question", "", { sc:SHAPE({ pts, cons:U.c }) });
    add("given", "What we know", `${B(U.words)} What is the most we can say about {ABCD}? Use the tests we have proved.`, { dur:900, sc:SHAPE({ pts, cons:U.c, tree:{ cur:"quadrilateral", tgt:null } }), w:[ROW("words", B(U.words), "sentL")] });
    if(set.pred) add("name", "What is it?", "What is ABCD? Choose the most special name.", { live:"vote", ch:shuffle(["square", "rectangle", "rhombus", "parallelogram", "kite"].map(n => ({ h:cap(NAME[n]), ok:n === U.ans }))), sc:SHAPE({ pts, cons:U.c, tree:{ cur:"quadrilateral", tgt:null } }) });
    U.chain.forEach((c, i) => {
      const h = `∴ {ABCD} is ${aN(NAME[c.cls])}`;
      if(set.pred) add("w" + i, "Which reason?", `${PT("ABCD")} is ${aN(NAME[c.cls])}: which reason?`, { live:"vote", wide:true, ch:reasonChoices(c.r).map(x => ({ h:cap(B(RSN[x].t)), ok:x === c.r })), sc:SHAPE({ pts, cons:U.c, tree:{ cur:i ? U.chain[i - 1].cls : "quadrilateral", also:U.chain.slice(0, Math.max(0, i - 1)).map(x => x.cls), all:true } }) });
      add("s" + i, cap(NAME[c.cls]), `${PT("ABCD")} is ${aN(NAME[c.cls])}: ${B(RSN[c.r].t)}.`, { dur:1000, sc:SHAPE({ pts, cons:U.c, tree:{ cur:c.cls, also:U.chain.slice(0, i).map(x => x.cls), all:true } }), w:[ROW("s" + i, chainHTML({ h, r:c.r }), i === U.chain.length - 1 ? "ansL" : "")] });
    });
    add("done", "The answer", `${PT("ABCD")} is ${an}, so it is also ${listAnd(alsoOf(U.ans))}.`, { dur:800, sc:SHAPE({ pts, cons:U.c, tree:{ cur:U.ans, all:true } }), w:[ROW("done", `<b>It is also</b> ${listAnd(alsoOf(U.ans))}.`, "sentL")] });
  }

  /* the working at a step: every row added so far (a step marked reset starts afresh) */
  function workAt(k){
    let rows = [];
    for(let i = 0; i <= k && i < ST.length; i++){ if(ST[i].reset) rows = []; ST[i].w.forEach(r => rows.push(Object.assign({}, r))); }
    return rows;
  }
  /* the board at a step: shape scenes are whole; proof scenes change only what each step names */
  function sceneAt(k){
    const s = { mode:"proof", sh:0, lift:0, match:0, consP:0, hl:{}, mk:[], found:[] };
    for(let i = 0; i <= k && i < ST.length; i++){
      const c = ST[i].sc || {};
      if(c.mode === "shape"){ Object.assign(s, c); s.hl = {}; s.mk = []; continue; }
      if(c.mode === "proof"){ s.mode = "proof"; }
      ["sh", "lift", "match", "consP"].forEach(p => { if(c[p] != null) s[p] = c[p]; });
      if(c.hlSet) s.hl = Object.assign({}, c.hlSet);
      if(c.hl) s.hl = Object.assign({}, s.hl, c.hl);
      if(c.mkSet) s.mk = c.mkSet.slice();
      if(c.mk) s.mk = s.mk.concat(c.mk);
      if(c.found) s.found = s.found.concat(c.found);
    }
    s.id = ST[k] ? ST[k].id : "";
    return s;
  }
  /* =====================================================================
     THE BOARD
     Two kinds of scene, drawn through one camera:
       a shape (tabs 1 and 3, naming a shape): the shape, the marks its conditions make, the family tree, the live name;
       a proof figure (tabs 2 and 3, the numbers in tab 4): Prove It's figure, the construction drawn in, the two
       triangles lifted out and matched, the parts lit, and the marks each proved line adds (green).
     Every frame is a pure function of (step, progress, the shape as dragged), so Back plays every move in reverse.
     ===================================================================== */
  const G = { W:800, H:500, fz:1, key:"", cp:null, cam:null };
  const svgEl = $("board"), ovEl = $("bOv");
  const curF = () => S.P ? S.P.F : S.pf ? S.pf.F : S.q && S.q.use && S.q.use.F ? S.q.use.F : null;
  function layoutBoard(){
    const w = $("boardWrap");
    G.W = Math.max(200, w.clientWidth); G.H = Math.max(200, w.clientHeight);
    G.fz = { s:1, m:1.12, l:1.25 }[$("app").dataset.fsz || "s"] || 1;
    G.narrow = G.W < 720;
    const key = G.W + "x" + G.H + "|" + qKey;
    if(key !== G.key){ G.key = key; G.cp = S.P ? placeCopies(S.P) : null; }
  }
  const f1 = v => v.toFixed(1);
  /* where the family tree goes: down the right, or along the bottom on a narrow board */
  function treeRect(){
    if(G.W >= 560){ const w = clamp(G.W * .3, 210, 320) * Math.min(1.12, G.fz), h = Math.min(G.H - 24, 400); return { x:G.W - w - 12, y:(G.H - h) / 2, w, h, side:true }; }
    const h = clamp(G.H * .34, 118, 168); return { x:10, y:G.H - h - 8, w:G.W - 20, h, side:false };
  }
  /* what covers the board at a step: the tree, the status line, the choices or the builder */
  function resAt(k){
    const s = ST[k], sc = k >= 0 && k < ST.length ? sceneAt(k) : null, r = { r:0, t:0, b:0 };
    if(sc && sc.mode === "shape" && treeOn(sc, k)){ const tr = treeRect(); if(tr.side) r.r = tr.w + 20; else r.b = tr.h + 14; }
    if(sc && sc.stat) r.t = Math.max(r.t, 46);
    if(s && s.live === "build"){ if(!G.bldPanel){ if(G.narrow) r.b = Math.max(r.b, G.bldH || 0); else r.r = Math.max(r.r, (G.bldW || 0) + 14); } }
    else if(s && s.live) r.t = Math.max(r.t, (G.ovH || 0) + 8);
    return r;
  }
  /* the camera: fit the shape or figure into what is left of the board */
  function camOf(sc, res){
    let pts;
    if(sc.mode === "shape") pts = sc.pts;
    else { const F = curF(); pts = F ? Object.values(F.pts) : [[0, 0]]; if(sc.lift > .001 && G.cp) pts = pts.concat(copyPts(G.cp.c1, 1), copyPts(G.cp.c2, 1)); }
    const b = bbox(pts), pad = (sc.mode === "shape" ? 58 : 46) * G.fz;
    const vx0 = pad, vx1 = G.W - res.r - pad, vy0 = res.t + pad, vy1 = G.H - res.b - pad;
    const s = Math.min((vx1 - vx0) / Math.max(.01, b.x1 - b.x0), (vy1 - vy0) / Math.max(.01, b.y1 - b.y0));
    return { s, ox:(vx0 + vx1) / 2 - (b.x0 + b.x1) / 2 * s, oy:(vy0 + vy1) / 2 + (b.y0 + b.y1) / 2 * s };
  }
  /* on a narrow board the tree goes along the bottom, and steps away while the choices are up */
  const treeOn = (sc, k) => !!sc.tree && (G.W >= 560 || !(ST[k] && ST[k].live));
  const toPx = p => [G.cam.ox + p[0] * G.cam.s, G.cam.oy - p[1] * G.cam.s];
  const toModel = q => [(q[0] - G.cam.ox) / G.cam.s, (G.cam.oy - q[1]) / G.cam.s];

  /* ---------------- drawing pieces (all in px) ---------------- */
  function tickSvg(a, b, n, col, op){
    const m = mid(a, b), u = norm(sub2(b, a)), nv = [-u[1], u[0]], L = 7, out = [];
    for(let i = 0; i < n; i++){ const o = (i - (n - 1) / 2) * 5.5, c = add2(m, mul2(u, o)); out.push(`<line x1="${f1(c[0] - nv[0] * L)}" y1="${f1(c[1] - nv[1] * L)}" x2="${f1(c[0] + nv[0] * L)}" y2="${f1(c[1] + nv[1] * L)}" stroke="${col}" stroke-width="2.2" stroke-linecap="round"${op != null ? ` opacity="${op.toFixed(3)}"` : ""}/>`); }
    return out.join("");
  }
  function arcPath(V, A, B, r){
    const a1 = Math.atan2(A[1] - V[1], A[0] - V[0]), a2 = Math.atan2(B[1] - V[1], B[0] - V[0]);
    let d = a2 - a1; while(d > Math.PI) d -= 2 * Math.PI; while(d < -Math.PI) d += 2 * Math.PI;
    const p1 = [V[0] + r * Math.cos(a1), V[1] + r * Math.sin(a1)], p2 = [V[0] + r * Math.cos(a1 + d), V[1] + r * Math.sin(a1 + d)];
    return { d:`M${f1(p1[0])} ${f1(p1[1])} A${f1(r)} ${f1(r)} 0 0 ${d > 0 ? 1 : 0} ${f1(p2[0])} ${f1(p2[1])}`, p1, p2, a1, sw:d };
  }
  function arcSvg(V, A, B, n, col, r0, op){
    let o = ""; for(let i = 0; i < n; i++) o += `<path d="${arcPath(V, A, B, (r0 || 20) + i * 5).d}" fill="none" stroke="${col}" stroke-width="2"${op != null ? ` opacity="${op.toFixed(3)}"` : ""}/>`;
    return o;
  }
  function wedgeSvg(V, A, B, r, col, op){
    const a = arcPath(V, A, B, r);
    return `<path d="M${f1(V[0])} ${f1(V[1])} L${f1(a.p1[0])} ${f1(a.p1[1])} A${f1(r)} ${f1(r)} 0 0 ${a.sw > 0 ? 1 : 0} ${f1(a.p2[0])} ${f1(a.p2[1])} Z" fill="${col}" fill-opacity="${op.toFixed(3)}" stroke="${col}" stroke-opacity="${Math.min(1, op * 2.4).toFixed(3)}" stroke-width="1.6"/>`;
  }
  function raSvg(V, A, B, col, op){
    const L = 11, u = norm(sub2(A, V)), w = norm(sub2(B, V)), p1 = add2(V, mul2(u, L)), p3 = add2(V, mul2(w, L)), p2 = add2(p1, mul2(w, L));
    return `<path d="M${f1(p1[0])} ${f1(p1[1])} L${f1(p2[0])} ${f1(p2[1])} L${f1(p3[0])} ${f1(p3[1])}" fill="none" stroke="${col}" stroke-width="1.8"${op != null ? ` opacity="${op.toFixed(3)}"` : ""}/>`;
  }
  function chevSvg(a, b, n, col, op){
    const m = mid(a, b), u = norm(sub2(b, a)), nv = [-u[1], u[0]], out = [];
    for(let i = 0; i < n; i++){ const c = add2(m, mul2(u, (i - (n - 1) / 2) * 7 + 3)), t1 = add2(c, add2(mul2(u, -7), mul2(nv, 5))), t2 = add2(c, add2(mul2(u, -7), mul2(nv, -5)));
      out.push(`<path d="M${f1(t1[0])} ${f1(t1[1])} L${f1(c[0])} ${f1(c[1])} L${f1(t2[0])} ${f1(t2[1])}" fill="none" stroke="${col}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"${op != null ? ` opacity="${op.toFixed(3)}"` : ""}/>`); }
    return out.join("");
  }
  const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");
  const txt = (x, y, s, o) => `<text x="${f1(x)}" y="${f1(y)}" text-anchor="${o && o.anc || "middle"}" dominant-baseline="central" class="${o && o.cls || "mt"} halo" font-size="${f1((o && o.fs || 19) * G.fz)}" fill="${o && o.fill || "#0f172a"}"${o && o.op != null ? ` opacity="${o.op.toFixed(3)}"` : ""}${o && o.it ? ` font-style="italic"` : ""}${o && o.fw ? ` font-weight="${o.fw}"` : ""}>${s}</text>`;
  /* a length or value with its pronumeral in italics: "x + 4" */
  const itx = s => esc(s).replace(/\b([a-z])\b/g, `<tspan font-style="italic">$1</tspan>`);
  function letterSpot(Vp, dirs, r, avoid){
    if(!dirs.length) return [Vp[0], Vp[1] - r];
    const hs = dirs.map(d => Math.atan2(d[1], d[0])).sort((a, b) => a - b);
    const gaps = hs.map((h, i) => { const nx = i === hs.length - 1 ? hs[0] + 2 * Math.PI : hs[i + 1]; return { g:nx - h, at:h + (nx - h) / 2 }; }).sort((a, b) => b.g - a.g);
    const inside = at => (avoid || []).some(w => Math.acos(clamp(Math.cos(at) * w.bis[0] + Math.sin(at) * w.bis[1], -1, 1)) < w.half);
    const pick = gaps.find(x => !inside(x.at)) || gaps[0];
    return [Vp[0] + r * Math.cos(pick.at), Vp[1] + r * Math.sin(pick.at)];
  }
  function dSeg(p, a, b){ const ab = sub2(b, a), t = clamp(dot2(sub2(p, a), ab) / Math.max(1e-9, dot2(ab, ab)), 0, 1); return dist(p, add2(a, mul2(ab, t))); }
  function lenSpot(a, b, segs, off){
    const m = mid(a, b), u = norm(sub2(b, a)), nv = [-u[1], u[0]];
    const c1 = add2(m, mul2(nv, off)), c2 = add2(m, mul2(nv, -off));
    const room = c => Math.min(...segs.map(s => dSeg(c, s[0], s[1])));
    return room(c1) >= room(c2) ? c1 : c2;
  }
  const MARK = "#334155";
  /* the marks (from consMarks or autoMarks) on a shape, in px */
  function marksSvg(m, P, col, op){
    const at = n => toPx(ptOf(P, n)), out = [];
    m.ticks.forEach(([s, n]) => out.push(tickSvg(at(s[0]), at(s[1]), n, col, op)));
    const ref = {};
    m.par.forEach(([s, n]) => { let a = at(s[0]), b = at(s[1]); const d = sub2(ptOf(P, s[1]), ptOf(P, s[0])); if(ref[n] && dot2(ref[n], d) < 0) [a, b] = [b, a]; else if(!ref[n]) ref[n] = d; out.push(chevSvg(a, b, n, "#0f766e", op)); });
    m.ras.forEach(a => out.push(raSvg(at(a[1]), at(a[0]), at(a[2]), col, op)));
    m.arcs.forEach(([a, n]) => out.push(arcSvg(at(a[1]), at(a[0]), at(a[2]), n, col, 20 * G.fz, op)));
    if(m.perp) out.push(raSvg(at("M"), at("A"), at("B"), col, op));
    return out.join("");
  }
  function shapeMarks(sc){ return sc.auto ? autoMarks(sc.ptsNow, sc.diag) : consMarks(sc.cons); }

  /* ---------------- a shape ---------------- */
  function drawShapeBody(pts, sc, op){
    const q = pts.map(toPx), P = ptMap(pts), n = pts.length, out = [];
    out.push(`<polygon points="${q.map(p => p.map(f1).join(",")).join(" ")}" fill="#2563eb" fill-opacity="${(.07 * op).toFixed(3)}" stroke="#1e293b" stroke-width="2.6" stroke-linejoin="round" opacity="${op.toFixed(3)}"/>`);
    const diag = sc.diag || (sc.cons && consMarks(sc.cons).diag);
    if(diag && n === 4){ [["A", "C"], ["B", "D"]].forEach(([a, b]) => { const p1 = toPx(P[a]), p2 = toPx(P[b]); out.push(`<line x1="${f1(p1[0])}" y1="${f1(p1[1])}" x2="${f1(p2[0])}" y2="${f1(p2[1])}" stroke="#64748b" stroke-width="1.6" stroke-dasharray="6 5" opacity="${op.toFixed(3)}"/>`); }); }
    if(sc.med && n === 3){ const M = mid(P.B, P.C), a = toPx(P.A), m = toPx(M); out.push(`<line x1="${f1(a[0])}" y1="${f1(a[1])}" x2="${f1(m[0])}" y2="${f1(m[1])}" stroke="#7c3aed" stroke-width="2.2" opacity="${op.toFixed(3)}"/>`, tickSvg(toPx(P.B), m, 1, "#7c3aed", op), tickSvg(m, toPx(P.C), 1, "#7c3aed", op)); }
    return out.join("");
  }
  function drawLetters(pts, op, live){
    const q = pts.map(toPx), c = cenOf(q), out = [];
    q.forEach((V, i) => {
      const d = norm(sub2(V, c)), p = add2(V, mul2(d, 19 * G.fz));
      if(live) out.push(`<circle cx="${f1(V[0])}" cy="${f1(V[1])}" r="${f1(9 * G.fz)}" fill="#fff" stroke="#2563eb" stroke-width="2.6" opacity="${op.toFixed(3)}"/>`);
      else out.push(`<circle cx="${f1(V[0])}" cy="${f1(V[1])}" r="3" fill="#0f172a" opacity="${op.toFixed(3)}"/>`);
      out.push(txt(p[0], p[1], LETS[i], { fs:20, op }));
    });
    return out.join("");
  }
  /* the family tree */
  function drawTree(tr, pts, op){
    if(!tr || op < .01) return "";
    const R = treeRect(), cur = tr.cur === "auto" ? classify(pts).nm : tr.cur, T = TREE[treeOf(cur || tr.tgt || "quadrilateral")];
    const anc = cur ? ancestors(cur) : new Set();
    (tr.also || []).forEach(x => ancestors(x).forEach(y => anc.add(y)));
    const nw = Math.min((R.w - 18) / 2, R.side ? 150 : 130), nh = clamp(R.h * (R.side ? .085 : .17), 20, 32), fs = clamp(nh * .48, 10.5, 14.5);
    const at = k => { const n = T.nodes[k]; return [R.x + nw / 2 + 4 + n[0] * (R.w - nw - 8), R.y + nh / 2 + 4 + n[1] * (R.h - nh - 8)]; };
    const out = [`<g opacity="${op.toFixed(3)}">`, `<rect x="${f1(R.x)}" y="${f1(R.y)}" width="${f1(R.w)}" height="${f1(R.h)}" rx="14" fill="#f8fafc" stroke="#e2e8f0"/>`];
    T.edges.forEach(([a, b]) => { const p = at(a), q = at(b), on = anc.has(a) && anc.has(b); out.push(`<line x1="${f1(p[0])}" y1="${f1(p[1])}" x2="${f1(q[0])}" y2="${f1(q[1])}" stroke="${on ? "#2563eb" : "#cbd5e1"}" stroke-width="${on ? 2.6 : 1.6}"/>`); });
    Object.keys(T.nodes).forEach(k => {
      const p = at(k), isC = k === cur, isA = anc.has(k) && !isC, isT = tr.tgt === k && !isC;
      const fill = isC ? "#2563eb" : isA ? "#dbeafe" : "#fff", stroke = isC ? "#1d4ed8" : isA ? "#93c5fd" : isT ? "#7c3aed" : "#cbd5e1", col = isC ? "#fff" : isA ? "#1e40af" : isT ? "#6d28d9" : "#64748b";
      out.push(`<rect x="${f1(p[0] - nw / 2)}" y="${f1(p[1] - nh / 2)}" width="${f1(nw)}" height="${f1(nh)}" rx="${f1(nh / 2)}" fill="${fill}" stroke="${stroke}" stroke-width="${isT ? 2.4 : 1.6}"${isT ? ` stroke-dasharray="5 3"` : ""}/>`);
      out.push(`<text x="${f1(p[0])}" y="${f1(p[1])}" text-anchor="middle" dominant-baseline="central" class="tt" font-size="${f1(fs)}" fill="${col}" font-weight="${isC ? 900 : 800}">${T.nodes[k][2]}</text>`);
    });
    out.push("</g>");
    return out.join("");
  }

  /* ---------------- a proof figure (Prove It's, with a construction, extra marks and labels) ---------------- */
  function segPxF(F){ const out = []; F.lines.forEach(L => { for(let i = 0; i < L.length - 1; i++) out.push([toPx(F.pts[L[i]]), toPx(F.pts[L[i + 1]])]); }); return out; }
  const lineKey = L => L.join("");
  function drawFigure(sc, op){
    const F = curF(); if(!F) return "";
    const P = S.P, out = [`<g opacity="${op.toFixed(3)}">`], px = {}, segs = segPxF(F), consL = S.pf && S.pf.cons ? S.pf.cons.L.map(lineKey) : [];
    Object.keys(F.pts).forEach(n => { px[n] = toPx(F.pts[n]); });
    const fade = 1 - .45 * sc.lift;
    if(P && sc.sh > .001){
      out.push(`<polygon points="${P.T1.map(v => px[v].map(f1).join(",")).join(" ")}" fill="#3b82f6" fill-opacity="${(.15 * sc.sh * fade).toFixed(3)}"/>`);
      out.push(`<polygon points="${P.T2.map(v => px[v].map(f1).join(",")).join(" ")}" fill="#f97316" fill-opacity="${(.15 * sc.sh * fade).toFixed(3)}"/>`);
    }
    Object.keys(sc.hl).forEach(k => { const h = sc.hl[k]; if(k[0] !== "a" || h.a < .01) return; const a = k.slice(2); if(!px[a[0]] || !px[a[1]] || !px[a[2]]) return; out.push(wedgeSvg(px[a[1]], px[a[0]], px[a[2]], 30 * G.fz, h.c, .3 * h.a)); });
    F.lines.forEach(L => {
      const a = px[L[0]], b = px[L[L.length - 1]], isC = consL.includes(lineKey(L));
      if(isC){ if(sc.consP < .01) return; const e = clamp(sc.consP * 1.25, 0, 1), c = lerp2(a, b, e); out.push(`<line x1="${f1(a[0])}" y1="${f1(a[1])}" x2="${f1(c[0])}" y2="${f1(c[1])}" stroke="#7c3aed" stroke-width="2.4" stroke-linecap="round"/>`); return; }
      out.push(`<line x1="${f1(a[0])}" y1="${f1(a[1])}" x2="${f1(b[0])}" y2="${f1(b[1])}" stroke="#1e293b" stroke-width="2.4" stroke-linecap="round" opacity="${(.55 + .45 * fade).toFixed(3)}"/>`);
    });
    Object.keys(sc.hl).forEach(k => { const h = sc.hl[k]; if(k[0] !== "s" || h.a < .01) return; const s = k.slice(2), a = px[s[0]], b = px[s[1]]; if(!a || !b) return; out.push(`<line x1="${f1(a[0])}" y1="${f1(a[1])}" x2="${f1(b[0])}" y2="${f1(b[1])}" stroke="${h.c}" stroke-width="7" stroke-linecap="round" opacity="${(.7 * h.a).toFixed(3)}"/>`); });
    F.ticks.forEach(t => out.push(tickSvg(px[t[0]], px[t[1]], t[2], MARK)));
    F.arcs.forEach(t => out.push(arcSvg(px[t[1]], px[t[0]], px[t[2]], t[3], MARK, 20 * G.fz)));
    F.ras.forEach(t => out.push(raSvg(px[t[1]], px[t[0]], px[t[2]], MARK)));
    const ref = {};
    F.par.forEach(t => { let a = px[t[0]], b = px[t[1]]; const d = sub2(F.pts[t[1]], F.pts[t[0]]); if(ref[t[2]] && dot2(ref[t[2]], d) < 0){ [a, b] = [b, a]; } else if(!ref[t[2]]) ref[t[2]] = d; out.push(chevSvg(a, b, t[2], "#0f766e")); });
    /* the construction's own marks, and the marks proved lines add (green) */
    if(S.pf && S.pf.cons && S.pf.cons.arcs && sc.consP > .01) S.pf.cons.arcs.forEach(t => out.push(arcSvg(px[t[1]], px[t[0]], px[t[2]], t[3], "#7c3aed", 26 * G.fz, sc.consP)));
    (sc.mk || []).forEach(m => {
      const o = m.op != null ? m.op : 1;
      (m.ticks || []).forEach(t => out.push(tickSvg(px[t[0]], px[t[1]], t[2], GREEN, o)));
      (m.arcs || []).forEach(t => out.push(arcSvg(px[t[1]], px[t[0]], px[t[2]], t[3], GREEN, 26 * G.fz, o)));
      (m.ras || []).forEach(t => out.push(raSvg(px[t[1]], px[t[0]], px[t[2]], GREEN, o)));
      const rf = {}; (m.par || []).forEach(t => { let a = px[t[0]], b = px[t[1]]; const d = sub2(F.pts[t[1]], F.pts[t[0]]); if(rf[t[2]] && dot2(rf[t[2]], d) < 0) [a, b] = [b, a]; else if(!rf[t[2]]) rf[t[2]] = d; out.push(chevSvg(a, b, t[2], GREEN, o)); });
    });
    /* labels: lengths, then angles (given ink, unknown pink, found green) */
    Object.keys(F.lens).forEach(s => { const a = px[s[0]], b = px[s[1]], p = lenSpot(a, b, segs, 17 * G.fz); out.push(txt(p[0], p[1], itx(F.lens[s]), { fs:17 })); });
    (F.lab || []).forEach(l => {
      const V = px[l.a[1]], u1 = norm(sub2(px[l.a[0]], V)), u2 = norm(sub2(px[l.a[2]], V)), th = Math.acos(clamp(dot2(u1, u2), -1, 1));
      let bis = add2(u1, u2); bis = Math.hypot(bis[0], bis[1]) < 1e-6 ? [-u1[1], u1[0]] : norm(bis);
      const r = clamp(15 / Math.sin(th / 2), 27, 62) * G.fz * (l.r || 1), p = add2(V, mul2(bis, r));
      const fd = sc.found && (sc.found[l.id] != null), unk = /^[a-z]$/.test(l.t);
      const val = fd ? sc.found[l.id] : null, col = fd ? GREEN : unk ? "#be185d" : "#0f172a";
      out.push(arcSvg(V, px[l.a[0]], px[l.a[2]], 1, col, 16 * G.fz, fd ? sc.found[l.id + "!"] : undefined));
      if(fd){ const a = sc.found[l.id + "!"]; if(a < 1) out.push(txt(p[0], p[1], l.t, { fill:"#be185d", it:true, fs:19, op:1 - a })); out.push(txt(p[0], p[1], esc(val), { fill:GREEN, fs:16, op:a, fw:800 })); }
      else out.push(txt(p[0], p[1], unk ? l.t : esc(l.t), { fill:col, it:unk, fs:unk ? 19 : 16 }));
    });
    Object.keys(F.pts).forEach(n => {
      const V = px[n], dirs = [];
      F.lines.forEach(L => { const i = L.indexOf(n); if(i < 0) return; if(consL.includes(lineKey(L)) && sc.consP < .5) return; if(i > 0) dirs.push(sub2(px[L[i - 1]], V)); if(i < L.length - 1) dirs.push(sub2(px[L[i + 1]], V)); });
      const avoid = (F.lab || []).filter(l => l.a[1] === n).map(l => { const u1 = norm(sub2(px[l.a[0]], V)), u2 = norm(sub2(px[l.a[2]], V)); return { bis:norm(add2(u1, u2)), half:Math.acos(clamp(dot2(u1, u2), -1, 1)) / 2 }; });
      const p = letterSpot(V, dirs, 17 * G.fz, avoid), cOnly = consL.length && !Object.values(F.lines).some(L => !consL.includes(lineKey(L)) && L.includes(n));
      const o = cOnly ? clamp(sc.consP * 2, 0, 1) : 1;
      if(o < .01) return;
      out.push(`<circle cx="${f1(V[0])}" cy="${f1(V[1])}" r="3" fill="#0f172a" opacity="${o.toFixed(3)}"/>`);
      out.push(txt(p[0], p[1], n, { fs:20, op:o }));
    });
    out.push("</g>");
    return out.join("");
  }
  /* the lifted copies (Prove It's) */
  const figPts = P => Object.keys(P.F.pts).map(n => P.F.pts[n]);
  function copyOf(P, T, ref){
    const pts = T.map(v => P.F.pts[v]), c0 = cenOf(pts);
    let m = false, th = 0;
    if(ref){
      const rp = ref.map(v => P.F.pts[v]);
      m = (sArea(rp) > 0) !== (sArea(pts) > 0);
      const v1 = sub2(rp[1], rp[0]), v2 = sub2(pts[1], pts[0]), v2m = m ? [-v2[0], v2[1]] : v2;
      th = angN(angOf(v1) - angOf(v2m));
    }
    const rel = pts.map(p => { const v = sub2(p, c0); return rotP(m ? [-v[0], v[1]] : v, th); });
    return { T, c0, m, th, rel, bb:bbox(rel) };
  }
  function placeCopies(P){
    if(!P) return null;
    const fb = bbox(figPts(P)), c1 = copyOf(P, P.T1, null), c2 = copyOf(P, P.T2, P.T1);
    const fw = fb.x1 - fb.x0, fh = fb.y1 - fb.y0;
    const w1 = c1.bb.x1 - c1.bb.x0, h1 = c1.bb.y1 - c1.bb.y0, w2 = c2.bb.x1 - c2.bb.x0, h2 = c2.bb.y1 - c2.bb.y0;
    const fcy = (fb.y0 + fb.y1) / 2, fcx = (fb.x0 + fb.x1) / 2;
    const makeOpts = gap => {
      const opts = [];
      { const x0 = fb.x1 + gap; opts.push({ a:[x0 - c1.bb.x0, fcy - (c1.bb.y0 + c1.bb.y1) / 2], b:[x0 + w1 + gap * 1.1 - c2.bb.x0, fcy - (c2.bb.y0 + c2.bb.y1) / 2] }); }
      { const x0 = fb.x1 + gap, tot = h1 + h2 + gap * 1.2, top = fcy + tot / 2; opts.push({ a:[x0 + Math.max(w1, w2) / 2 - (c1.bb.x0 + c1.bb.x1) / 2, top - c1.bb.y1], b:[x0 + Math.max(w1, w2) / 2 - (c2.bb.x0 + c2.bb.x1) / 2, top - h1 - gap * 1.2 - c2.bb.y1] }); }
      { const y0 = fb.y0 - gap, tot = w1 + w2 + gap * 1.1, left = fcx - tot / 2; opts.push({ a:[left - c1.bb.x0, y0 - c1.bb.y1], b:[left + w1 + gap * 1.1 - c2.bb.x0, y0 - c2.bb.y1] }); }
      return opts;
    };
    const scaleOf = o => { const b = bbox(figPts(P).concat(c1.rel.map(p => add2(p, o.a)), c2.rel.map(p => add2(p, o.b)))); return Math.min((G.W - 120) / Math.max(.01, b.x1 - b.x0), (G.H - 110) / Math.max(.01, b.y1 - b.y0)); };
    /* the gap must also hold the letters, which are a fixed size on screen: on a small board the gap grows */
    const needPx = 52 * G.fz;
    let best = null;
    [0, 1, 2].forEach(i => {
      let gap = Math.max(fw, fh) * .26, o = makeOpts(gap)[i], sc = scaleOf(o);
      for(let n = 0; n < 3 && gap * sc < needPx; n++){ gap = needPx / sc * 1.04; o = makeOpts(gap)[i]; sc = scaleOf(o); }
      if(!best || sc > best.sc) best = { sc, o };
    });
    c1.cf = best.o.a; c2.cf = best.o.b;
    return { c1, c2 };
  }
  function copyPts(c, e){
    const cen = lerp2(c.c0, c.cf, e), sx = c.m ? 1 - 2 * e : 1;
    return c.T.map(v => { const p = S.P.F.pts[v], d = sub2(p, c.c0); return add2(cen, rotP([d[0] * sx, d[1]], c.th * e)); });
  }
  function drawCopy(sc, c, i){
    const P = S.P, F = P.F, e = sc.lift;
    if(e < .001) return "";
    const q = copyPts(c, ease(e)).map(toPx), T = c.T, ts = T.join(""), op = clamp(e * 3, 0, 1);
    const at = v => q[T.indexOf(v)];
    const fill = i ? "#f97316" : "#3b82f6", stroke = i ? "#c2410c" : "#1d4ed8";
    const out = [`<g opacity="${op.toFixed(3)}">`];
    out.push(`<polygon points="${q.map(p => p.map(f1).join(",")).join(" ")}" fill="${fill}" fill-opacity=".16" stroke="${stroke}" stroke-width="2.6" stroke-linejoin="round"/>`);
    Object.keys(sc.hl).forEach(k => {
      const h = sc.hl[k]; if(h.a < .01) return;
      if(k[0] === "s"){ const s = k.slice(2); if(sideIdx(ts, s) < 0) return; const a = at(s[0]), b = at(s[1]); out.push(`<line x1="${f1(a[0])}" y1="${f1(a[1])}" x2="${f1(b[0])}" y2="${f1(b[1])}" stroke="${h.c}" stroke-width="7" stroke-linecap="round" opacity="${(.7 * h.a).toFixed(3)}"/>`); }
      else { const a = k.slice(2); if(!F.pts[a[0]] || !F.pts[a[1]] || !F.pts[a[2]]) return; const v = T.find(x => akey(F, tAng(ts, x)) === akey(F, a)); if(!v) return; const ta = tAng(ts, v); out.push(wedgeSvg(at(v), at(ta[0]), at(ta[2]), 28 * G.fz, h.c, .3 * h.a)); }
    });
    F.ticks.forEach(t => { if(sideIdx(ts, sk(t[0] + t[1])) >= 0) out.push(tickSvg(at(t[0]), at(t[1]), t[2], MARK)); });
    const consArcs = S.pf && S.pf.cons && S.pf.cons.arcs ? S.pf.cons.arcs : [];
    F.arcs.concat(consArcs).forEach(t => { const v = T.find(x => akey(F, tAng(ts, x)) === akey(F, t[0] + t[1] + t[2])); if(v){ const ta = tAng(ts, v); out.push(arcSvg(at(v), at(ta[0]), at(ta[2]), t[3], MARK, 18 * G.fz)); } });
    F.ras.forEach(t => { const v = T.find(x => akey(F, tAng(ts, x)) === akey(F, t[0] + t[1] + t[2])); if(v){ const ta = tAng(ts, v); out.push(raSvg(at(v), at(ta[0]), at(ta[2]), MARK)); } });
    const cen = cenOf(q);
    T.forEach((v, j) => {
      const V = q[j], d = norm(sub2(V, cen)), p = add2(V, mul2(d, 16 * G.fz)), col = sc.match > .5 ? MC[j] : "#0f172a";
      out.push(txt(p[0], p[1], v, { fs:20, fill:col }));
      if(sc.match > .01) out.push(`<circle cx="${f1(V[0])}" cy="${f1(V[1])}" r="${f1(5 * sc.match)}" fill="${MC[j]}"/>`);
    });
    out.push("</g>");
    return out.join("");
  }
  /* the click-to-write selection */
  function drawSel(){
    const b = S.bld; if(!b || !isLive("build") || S.set.bmode !== "click") return "";
    const P = S.P, out = [], px = n => toPx(P.F.pts[n]);
    const one = (k, col) => {
      if(k.k === "s"){ const a = px(k.v[0]), c = px(k.v[1]); out.push(`<line x1="${f1(a[0])}" y1="${f1(a[1])}" x2="${f1(c[0])}" y2="${f1(c[1])}" stroke="${col}" stroke-width="8" stroke-linecap="round" opacity=".75"/>`); }
      else out.push(wedgeSvg(px(k.v[1]), px(k.v[0]), px(k.v[2]), 34 * G.fz, col, .42));
    };
    if(b.sel) one(b.sel, SEL);
    if(b.sel2) one(b.sel2, "#0ea5e9");
    return out.join("");
  }

  /* ---------------- one frame ---------------- */
  /* the points of a shape scene as they are now (dragged, if it was) */
  const livePts = sc => (sc.mode === "shape" && S.drag[sc.id]) || sc.pts;
  function blendHl(a, b, e){
    const o = {};
    new Set(Object.keys(a.hl || {}).concat(Object.keys(b.hl || {}))).forEach(k => { const ia = a.hl && a.hl[k] ? 1 : 0, ib = b.hl && b.hl[k] ? 1 : 0; o[k] = { c:(b.hl && b.hl[k]) || a.hl[k], a:lerp(ia, ib, e) }; });
    return o;
  }
  function proofScene(a, b, e){
    const o = { mode:"proof", sh:lerp(a.sh || 0, b.sh || 0, e), lift:lerp(a.lift || 0, b.lift || 0, e), match:lerp(a.match || 0, b.match || 0, e), consP:lerp(a.consP || 0, b.consP || 0, e), hl:blendHl(a, b, e) };
    const am = a.mk || [], bm = b.mk || [];
    o.mk = bm.map((m, i) => Object.assign({}, m, { op:i < am.length ? 1 : e }));
    if(am.length > bm.length) am.slice(bm.length).forEach(m => o.mk.push(Object.assign({}, m, { op:1 - e })));
    o.found = {};
    const U = S.q.use, val = id => { const c = U && U.chain.find(x => x.lab === id || x.lab2 === id); return c ? c.v : ""; };
    new Set((a.found || []).concat(b.found || [])).forEach(id => { const ia = (a.found || []).includes(id) ? 1 : 0, ib = (b.found || []).includes(id) ? 1 : 0, f = lerp(ia, ib, e); if(f > .001){ o.found[id] = val(id); o.found[id + "!"] = f; } });
    return o;
  }
  const solidP = s => proofScene(s, s, 1);
  let lastSvg = "";
  function renderBoard(){
    const k = S.step, e = ease(S.pr), s1 = sceneAt(k), s0 = k > 0 ? sceneAt(k - 1) : s1;
    const camA = camOf(s0, resAt(k - 1)), camB = camOf(s1, resAt(k));
    G.cam = { s:lerp(camA.s, camB.s, e), ox:lerp(camA.ox, camB.ox, e), oy:lerp(camA.oy, camB.oy, e) };
    svgEl.setAttribute("viewBox", `0 0 ${G.W} ${G.H}`);
    let svg = "";
    const shapeLayer = (sc, pts, op, liveOk) => {
      sc.ptsNow = pts;
      return drawShapeBody(pts, sc, op) + marksSvg(shapeMarks(sc), ptMap(pts), MARK, op) + drawLetters(pts, op, liveOk);
    };
    if(s0.mode === "shape" && s1.mode === "shape"){
      const p0 = livePts(s0), p1 = livePts(s1), same = p0.length === p1.length;
      const pts = same ? p0.map((p, i) => lerp2(p, p1[i], e)) : p1;
      const liveOk = s1.live && S.pr > .55 && !S.tw;
      if(same){
        s0.ptsNow = pts; s1.ptsNow = pts;
        svg += drawShapeBody(pts, e < .5 ? s0 : s1, 1);
        if(e < .999) svg += marksSvg(shapeMarks(s0), ptMap(pts), MARK, 1 - e);
        if(e > .001) svg += marksSvg(shapeMarks(s1), ptMap(pts), MARK, e);
        svg += drawLetters(pts, 1, liveOk);
      } else svg += shapeLayer(s1, p1, 1, liveOk);
      const t0 = treeOn(s0, k - 1) ? s0.tree : null, t1 = treeOn(s1, k) ? s1.tree : null, sameT = t0 && t1 && JSON.stringify(t0) === JSON.stringify(t1);
      if(sameT) svg += drawTree(t1, pts, 1);
      else { if(t0) svg += drawTree(t0, pts, 1 - e); if(t1) svg += drawTree(t1, pts, e); }
    } else if(s0.mode === "shape" && s1.mode === "proof"){
      const F = curF(), p0 = livePts(s0), tgt = F ? p0.map((p, i) => F.pts[LETS[i]] || p) : p0, ee = clamp(e * 2, 0, 1);
      const pts = p0.map((p, i) => lerp2(p, tgt[i], ee));
      svg += shapeLayer(s0, pts, 1 - seg(e, .35, 1), false);
      if(s0.tree) svg += drawTree(s0.tree, pts, 1 - e);
      svg += drawFigure(proofScene(s1, s1, 1), seg(e, .35, 1));
    } else if(s0.mode === "proof" && s1.mode === "shape"){
      svg += drawFigure(solidP(s0), 1 - e);
      svg += shapeLayer(s1, livePts(s1), e, false);
      if(s1.tree) svg += drawTree(s1.tree, livePts(s1), e);
    } else {
      const sc = k > 0 ? proofScene(s0, s1, e) : solidP(s1);
      svg += drawFigure(sc, 1) + drawSel();
      if(G.cp && S.P) svg += drawCopy(sc, G.cp.c1, 0) + drawCopy(sc, G.cp.c2, 1);
    }
    if(svg !== lastSvg){ svgEl.innerHTML = svg; lastSvg = svg; }
    paintStat(s1);
  }
  /* the live name of the shape: "Still a rectangle ✓" or "Not a parallelogram: it's a kite" */
  function paintStat(sc){
    const el = $("bStat"), show = sc.mode === "shape" && sc.stat && S.pr > .5;
    if(!show){ el.hidden = true; return; }
    const pts = livePts(sc), c = classify(pts), ok = ancestors(c.nm).has(sc.want), wn = aN(NAME[sc.want]);
    const h = ok ? (c.nm === sc.want ? `<b>✓ Still ${wn}</b>` : `<b>✓ ${cap(clsWords(c))}</b>: still ${wn}`) : `<b>✗ Not ${wn}</b>${HIDE("v:stat", `: it's ${clsWords(c)}`)}`;
    const hint = sc.live && !S.drag[sc.id] ? `<span class="sHint">Drag a corner</span>` : "";
    const html = h + hint;
    el.hidden = false;
    if(el.dataset.sig !== html){ el.innerHTML = html; el.dataset.sig = html; }
    el.classList.toggle("ok", ok); el.classList.toggle("no", !ok);
    el.style.left = "12px"; el.style.top = "10px";
    el.style.opacity = seg(S.pr, .5, .85).toFixed(3);
  }
  const isLive = id => { const s = ST[S.step]; return !!(s && s.live === id && S.pr > .55); };

  /* ---------------- dragging a corner ---------------- */
  let drag = null;
  function liveScene(){ const s = ST[S.step]; if(!s || S.tw || S.pr < .55) return null; const sc = sceneAt(S.step); return sc.mode === "shape" && sc.live ? sc : null; }
  function nearCorner(q){
    const sc = liveScene(); if(!sc) return -1;
    const pts = livePts(sc); let best = -1, d0 = 30 * G.fz;
    pts.forEach((p, i) => { const d = dist(q, toPx(p)); if(d < d0){ d0 = d; best = i; } });
    return best;
  }
  const evPx = e => { const r = svgEl.getBoundingClientRect(); return [(e.clientX - r.left) * G.W / r.width, (e.clientY - r.top) * G.H / r.height]; };
  function dragBox(){
    const res = resAt(S.step), a = toModel([26, res.t + 22]), b = toModel([G.W - res.r - 26, G.H - res.b - 26]);
    return { x0:Math.min(a[0], b[0]), x1:Math.max(a[0], b[0]), y0:Math.min(a[1], b[1]), y1:Math.max(a[1], b[1]) };
  }
  function moveCorner(i, T){
    const sc = liveScene(); if(!sc) return false;
    const pts = livePts(sc), q = dragShape(pts, i, T, sc.cons);
    if(!q || !shapeOK(q, dragBox())) return false;
    S.drag[sc.id] = q; draw(); return true;
  }
  svgEl.addEventListener("pointerdown", e => {
    if(isLive("build") && S.set.bmode === "click" && S.bld){ tapFigure(evPx(e)); return; }
    const i = nearCorner(evPx(e)); if(i < 0) return;
    drag = { i, id:e.pointerId }; svgEl.setPointerCapture(e.pointerId); $("boardWrap").classList.add("dragging"); e.preventDefault();
  });
  svgEl.addEventListener("pointermove", e => {
    const q = evPx(e);
    if(drag){ moveCorner(drag.i, toModel(q)); return; }
    if(isLive("build") && S.set.bmode === "click" && S.bld){ $("boardWrap").classList.toggle("pointer", !!hitTest(q)); $("boardWrap").classList.remove("grab"); return; }
    $("boardWrap").classList.remove("pointer");
    $("boardWrap").classList.toggle("grab", nearCorner(q) >= 0);
  });
  const endDrag = () => { if(drag){ drag = null; $("boardWrap").classList.remove("dragging"); } };
  svgEl.addEventListener("pointerup", endDrag); svgEl.addEventListener("pointercancel", endDrag);

  /* =====================================================================
     ON TOP OF THE BOARD: the choices, and the proof builder
     ===================================================================== */
  function chipsHTML(s){
    const v = S.vote[s.id], done = v != null;
    const ch = s.ch.map((c, i) => {
      const lab = c.h;
      const cls = done ? (c.ok ? " cOk" : i === v ? " cNo" : "") : "";
      return `<button class="ovChip${cls}" type="button" data-act="vote" data-i="${i}"${done && !c.ok && i !== v ? " disabled" : ""}>${lab}</button>`;
    }).join("");
    const pick = done ? s.ch[v] : null;
    const note = !done ? "" : pick.ok ? `<span class="ovNote good">Yes. Press Next.</span>` : `<span class="ovNote bad">Not that one: the green one is right. Press Next to see why.</span>`;
    return `<div class="ovCard${s.wide ? " pickWide" : ""}"><div class="ovRow${s.wide ? " vcol" : ""}"><span class="ovAsk">${s.t}</span>${ch}</div>${note ? `<div class="ovRow" style="margin-top:.35em">${note}</div>` : ""}</div>`;
  }

  /* ---------------- the proof builder ---------------- */
  /* Start again keeps the same bank of lines */
  function newBuild(keep){
    const P = S.P, bank = keep && S.bld ? S.bld.bank : bankFor(P);
    S.bld = { lines:[], c:{ t1:"", t2:"", sym:"", test:"" }, cpick:-1, res:null, sel:null, pend:null, cyc:null, bank };
  }
  function bldRowsHTML(){
    const P = S.P, b = S.bld, r = b.res;
    let h = `<div class="bRow in">${inHTML(P)}</div>`;
    if(!b.lines.length && S.set.bmode !== "click") h += `<div class="bEmpty">Choose a line below.</div>`;
    b.lines.forEach((L, i) => {
      const v = r ? r.lines[i] : null, cls = v ? (v.ok === true ? " vOk" : " vNo") : "";
      h += `<div class="bRow${cls}">${lineHTML(P, L)}<span class="bxs">${i ? `<button class="bx" type="button" data-act="up" data-i="${i}" title="Move up" aria-label="Move this line up">▲</button>` : ""}<button class="bx" type="button" data-act="del" data-i="${i}" title="Take it out" aria-label="Take this line out">✕</button></span>${v && v.ok !== true ? `<span class="vm">${B(v.msg)}</span>` : ""}</div>`;
    });
    if(b.pend){
      h += `<div class="bRow pend"><span class="pfS">${stmtHTML(P, b.pend.L)}</span><span class="pfR">${b.pend.L.k === "ratio" ? "" : b.pend.L.r ? "(" + B(rsnText(b.pend.L)) + ")" : "( ? )"}</span></div>`;
    }
    const c = b.c;
    if(c.t1 || c.t2 || c.sym || c.test){
      const v = r ? r.c : null, cls = v ? (v.ok === true ? " vOk" : " vNo") : "";
      const sl = s => [0, 1, 2].map(i => `<span class="slot">${s[i] || "&nbsp;"}</span>`).join("");
      const line = S.set.bmode === "click" ? `<span class="pfS">∴ △${sl(c.t1)} ${c.sym || "<span class='slot'>&nbsp;</span>"} △${sl(c.t2)}</span><span class="pfR">(${c.test || "&nbsp;?&nbsp;"})</span>` : conclHTML(c);
      h += `<div class="bRow${cls}">${line}${v && v.ok !== true ? `<span class="vm">${B(v.msg)}</span>` : v ? `<span class="vm">${B("Proved.")}</span>` : ""}</div>`;
    }
    return h;
  }
  function builderHTML(){
    const P = S.P, b = S.bld, click = S.set.bmode === "click";
    let h = `<div class="ovCard bld">${G.bldPanel ? "" : "<h4>Your proof</h4>"}<div class="bProof">${bldRowsHTML()}</div>`;
    if(b.res) h += `<div class="bMsg ${b.res.ok ? "good" : "bad"}">${b.res.ok ? "✓ That proves it." : `${b.res.lines.filter(x => x.ok !== true).length + (b.res.c.ok === true ? 0 : 1)} to fix. Change the lines in red, then check again.`}</div>`;
    if(!click){
      h += `<h4>Choose the lines, in order</h4><div class="bCards">` + b.bank.lines.map((L, i) => `<button class="bCard${b.lines.includes(L) ? " used" : ""}" type="button" data-act="add" data-i="${i}">${lineHTML(P, L)}</button>`).join("") + `</div>`;
      h += `<h4>Choose the last line</h4><div class="bCards">` + b.bank.concl.map((c, i) => `<button class="bCard${b.cpick === i ? " on" : ""}" type="button" data-act="conc" data-i="${i}">${conclHTML(c)}</button>`).join("") + `</div>`;
    } else {
      const again = b.sel && b.sel.k === "s" ? "Tap it again for a longer side." : "Tap it again for a bigger angle.";
      if(b.pend && (b.pend.L.k === "ratio" || b.pend.L.k === "com" || b.pend.L.k === "comA")) h += `<div class="bMsg tip">${again}</div><div class="bBtns"><button class="ovChip go" type="button" data-act="addp">Add this line</button>${b.pend.L.k === "ratio" ? `<button class="ovChip" type="button" data-act="flip" title="Write the ratio the other way up">Turn it over</button>` : ""}<button class="ovChip" type="button" data-act="cancel">Cancel</button></div>`;
      else if(b.pend) h += `<div class="bMsg tip">${again} Then choose the reason:</div><div class="bRs">` + chipList(P).map(r => `<button class="ovChip" type="button" data-act="rsn" data-r="${r}">${RSN[r].t}</button>`).join("") + `<button class="ovChip" type="button" data-act="cancel">Cancel</button></div>`;
      else if(b.sel){
        const nm = b.sel.k === "s" ? PT(b.sel.v) : ANG(angNm(P.F, b.sel.v));
        h += `<div class="bMsg tip">Chosen: ${nm}. ${again} Then tap the ${b.sel.k === "s" ? "side" : "angle"} it ${P.rel === "sim" && b.sel.k === "s" ? "matches" : "equals"}.</div><div class="bBtns">${P.rel === "cong" || b.sel.k === "a" ? `<button class="ovChip" type="button" data-act="common">${nm} is common</button>` : ""}<button class="ovChip" type="button" data-act="cancel">Cancel</button></div>`;
      }
      else h += `<div class="bMsg tip">Tap a side or an angle in the figure${P.rel === "sim" ? ". For sides, tap one in the second triangle, then its match in the first." : "."}</div>`;
      h += `<h4>The last line</h4><div class="bLet">` + Object.keys(P.F.pts).sort().map(n => `<button class="ovChip" type="button" data-act="let" data-l="${n}">${n}</button>`).join("") + `<button class="ovChip" type="button" data-act="letBack" title="Take the last letter out">⌫</button></div>`;
      h += `<div class="bLet">` + ["≡", "~"].map(s => `<button class="ovChip${b.c.sym === s ? " on" : ""}" type="button" data-act="sym" data-s="${s}">${s} ${SYMW[s]}</button>`).join("") + `</div>`;
      h += `<div class="bLet">` + ["SSS", "SAS", "AAS", "RHS", "AAA"].map(t => `<button class="ovChip${b.c.test === t ? " on" : ""}" type="button" data-act="test" data-t="${t}">${t}</button>`).join("") + `</div>`;
    }
    h += `<div class="bBtns"><button class="ovChip go" type="button" data-act="check">Check</button><button class="ovChip" type="button" data-act="clear">Start again</button></div></div>`;
    return h;
  }
  let ovSig = "", bldSig = "";
  function growBoard(extra){
    const w = $("boardWrap");
    if(extra > 0){
      if(!w.dataset.base) w.dataset.base = w.clientHeight;
      const want = Math.round(+w.dataset.base + extra);
      if(Math.abs(w.clientHeight - want) > 2){ w.style.height = want + "px"; return true; }
      return false;
    }
    if(w.dataset.base){ w.style.height = ""; delete w.dataset.base; return true; }
    return false;
  }
  window.addEventListener("resize", () => { const w = $("boardWrap"); if(w.dataset.base){ w.style.height = ""; delete w.dataset.base; } }, true);
  function renderOverlay(){
    const s = ST[S.step], show = s && s.live && S.pr > .55;
    G.narrow = G.W < 720;
    let html = "", style = "";
    /* the builder: in the side panel when it is open (the panel is the proof), else on the board */
    const building = show && s.live === "build", inPanel = building && !$("app").classList.contains("noPanel");
    G.bldPanel = inPanel;
    $("workCol").classList.toggle("building", inPanel);
    $("workIn").hidden = inPanel; $("bldHost").hidden = !inPanel;
    $("workTitle").textContent = inPanel ? "Your proof" : S.q && (S.q.tab === 2 || (S.q.tab === 3 && S.q.test.truth && S.step >= (IDX.given || 99))) ? "The proof" : "The working";
    if(inPanel){
      if(!S.bld) newBuild();
      const h = builderHTML();
      if(h !== bldSig){ const host = $("bldHost"), top = host.scrollTop; host.innerHTML = h; bldSig = h; host.scrollTop = top; }
    } else bldSig = "";
    if(building && !inPanel){
      if(!S.bld) newBuild();
      G.bldW = G.narrow ? G.W - 20 : Math.min(Math.round(G.W * .48), 500);
      style = G.narrow ? `left:10px;right:10px;bottom:10px;height:${Math.round(G.H * .52)}px` : `right:10px;top:10px;bottom:10px;width:${G.bldW}px`;
      html = `<div class="ov on bldWrap" style="${style};display:flex;flex-direction:column">${builderHTML()}</div>`;
    } else if(show && !building){
      const cx = Math.round((G.W - treeReserve()) / 2);
      html = `<div class="ov on" style="left:${cx}px;top:8px;transform:translateX(-50%);width:max-content;max-width:${Math.round((G.W - treeReserve()) * .96)}px">${chipsHTML(s)}</div>`;
    }
    if(html !== ovSig){
      const sc = ovEl.querySelector(".bld"), top = sc ? sc.scrollTop : 0;
      ovEl.innerHTML = html; ovSig = html;
      const n = ovEl.querySelector(".bld"); if(n){ n.scrollTop = top; n.style.maxHeight = "100%"; n.style.overflow = "auto"; }
    }
    const o = ovEl.firstElementChild;
    G.ovH = o && !building ? o.offsetHeight : 0;
    G.bldH = building && !inPanel && G.narrow ? Math.round(G.H * .52) + 14 : 0;
    /* on a phone the choices take most of the board, so the board grows by their height instead of the figure shrinking */
    if(growBoard(show && !building && G.W < 560 ? G.ovH + 8 : 0)) layoutBoard();
    ovEl.style.opacity = show ? seg(S.pr, .55, .9).toFixed(3) : "1";
  }
  function clearSel(){ const b = S.bld; if(!b) return; b.sel = b.sel2 = b.pend = null; b.key1 = b.key2 = null; }
  const onAct = e => {
    const t = e.target.closest("[data-act]"); if(!t) return;
    const act = t.dataset.act, i = +t.dataset.i, s = ST[S.step], b = S.bld, P = S.P;
    if(act === "vote"){ if(S.vote[s.id] == null){ S.vote[s.id] = i; } draw(); return; }
    if(!b) return;
    const touched = () => { b.res = null; draw(); };
    if(act === "add"){ const L = b.bank.lines[i]; if(!b.lines.includes(L)) b.lines.push(L); touched(); }
    else if(act === "del"){ b.lines.splice(i, 1); touched(); }
    else if(act === "up" && i > 0){ [b.lines[i - 1], b.lines[i]] = [b.lines[i], b.lines[i - 1]]; touched(); }
    else if(act === "conc"){ b.cpick = i; b.c = Object.assign({}, b.bank.concl[i]); delete b.c.good; touched(); }
    else if(act === "clear"){ newBuild(true); draw(); }
    else if(act === "check"){ b.res = checkProof(P, b.lines, b.c); if(!b.lines.length) b.res.ok = false; draw(); }
    else if(act === "cancel"){ clearSel(); draw(); }
    else if(act === "rsn"){ if(b.pend){ b.lines.push(Object.assign({}, b.pend.L, { r:t.dataset.r })); clearSel(); touched(); } }
    else if(act === "flip"){ if(b.pend && b.pend.L.k === "ratio"){ const L = b.pend.L; const ka = knownLen(P, L.b), kb = knownLen(P, L.a); b.pend = { L:{ k:"ratio", a:L.b, b:L.a, v:ka && kb ? rx(ka.v / kb.v) : null } }; draw(); } }
    else if(act === "addp"){ if(b.pend){ b.lines.push(Object.assign({}, b.pend.L)); clearSel(); touched(); } }
    else if(act === "common"){ if(b.sel){ b.lines.push(b.sel.k === "s" ? { k:"com", a:b.sel.v, r:"com" } : { k:"comA", a:b.sel.v, r:"comA" }); clearSel(); touched(); } }
    else if(act === "let"){ const c = b.c; if(c.t1.length < 3) c.t1 += t.dataset.l; else if(c.t2.length < 3) c.t2 += t.dataset.l; touched(); }
    else if(act === "letBack"){ const c = b.c; if(c.t2.length) c.t2 = c.t2.slice(0, -1); else c.t1 = c.t1.slice(0, -1); touched(); }
    else if(act === "sym"){ b.c.sym = t.dataset.s; touched(); }
    else if(act === "test"){ b.c.test = t.dataset.t; touched(); }
  };
  ovEl.addEventListener("click", onAct);
  $("bldHost").addEventListener("click", e => { e.stopPropagation(); onAct(e); });

  /* ---------------- tapping the figure (Write it by: Clicking the figure) ---------------- */
  function raysAtPx(V){
    const F = S.P.F, out = [];
    F.lines.forEach(L => { const i = L.indexOf(V); if(i < 0) return; if(i > 0) out.push({ P:L[i - 1], h:hd(sub2(F.pts[L[i - 1]], F.pts[V])) }); if(i < L.length - 1) out.push({ P:L[i + 1], h:hd(sub2(F.pts[L[i + 1]], F.pts[V])) }); });
    return out;
  }
  /* what a tap at q (px) means: a side, or an angle; tapping the same place again picks the next one up */
  function hitTest(q){
    const P = S.P, F = P.F;
    let bestS = null, dS = 1e9;
    F.lines.forEach((L, li) => { for(let i = 0; i < L.length - 1; i++){ const d = dSeg(q, toPx(F.pts[L[i]]), toPx(F.pts[L[i + 1]])); if(d < dS){ dS = d; bestS = { li, i }; } } });
    let bestV = null, dV = 1e9;
    Object.keys(F.pts).forEach(n => { const d = dist(q, toPx(F.pts[n])); if(d < dV){ dV = d; bestV = n; } });
    const sideAt = () => {
      const L = F.lines[bestS.li], c = [];
      for(let a = 0; a <= bestS.i; a++) for(let z = bestS.i + 1; z < L.length; z++) c.push(L[a] + L[z]);
      c.sort((x, y) => fLen(F, x) - fLen(F, y));
      return { key:"s" + bestS.li + "." + bestS.i, list:c.map(v => ({ k:"s", v })) };
    };
    const angAt = () => {
      const m = toModel(q), V = bestV, ht = hd(sub2(m, F.pts[V])), rs = raysAt2(V), c = [];
      rs.forEach(r1 => rs.forEach(r2 => { const d = (r2.h - r1.h + 360) % 360; if(d > .5 && d < 179.5 && (ht - r1.h + 360) % 360 < d) c.push({ d, v:r1.P + V + r2.P }); }));
      c.sort((x, y) => x.d - y.d);
      return { key:"a" + V + Math.round(ht / 6), list:c.map(x => ({ k:"a", v:x.v })) };
    };
    /* right on a line: the side. Near a corner, inside an angle: the angle. Otherwise the nearest side. */
    let pick = null;
    if(dS <= 3.5 && !(dV < 10)) pick = sideAt();
    else if(bestV && dV < 50 * G.fz){ pick = angAt(); if(!pick.list.length) pick = null; }
    if(!pick && dS <= 16) pick = sideAt();
    if(!pick && bestV && dV < 64 * G.fz){ pick = angAt(); if(!pick.list.length) pick = null; }
    return pick;
  }
  function raysAt2(V){
    const F = S.P.F, out = [];
    F.lines.forEach(L => { const i = L.indexOf(V); if(i < 0) return; if(i > 0) out.push({ P:L[i - 1], h:hd(sub2(F.pts[L[i - 1]], F.pts[V])) }); if(i < L.length - 1) out.push({ P:L[i + 1], h:hd(sub2(F.pts[L[i + 1]], F.pts[V])) }); });
    return out;
  }
  /* a right angle marked on the figure */
  /* (or next to a marked right angle on a straight line) */
  function isRA(P, a){
    const F = P.F; if(Math.abs(fAng(F, a) - 90) > 1e-3) return false;
    const h = s => akey(F, s).split("|").slice(1);
    return F.ras.some(r => { if(r[1] !== a[1]) return false; const k1 = h(r[0] + r[1] + r[2]), k2 = h(a); return k1[0] === k2[0] && k1[1] === k2[1] || k1.some(x => k2.includes(x)); });
  }
  /* the line the two chosen parts make */
  function makePend(){
    const b = S.bld, P = S.P, a = b.sel.v, c = b.sel2.v; let L;
    if(b.sel.k === "s"){
      if(sk(a) === sk(c)) L = { k:"com", a, r:"com" };
      else if(P.rel === "sim"){ const ka = knownLen(P, a), kc = knownLen(P, c); L = { k:"ratio", a, b:c, v:ka && kc ? rx(ka.v / kc.v) : null }; }
      else L = { k:"eqS", a, b:c, r:null };
    } else {
      if(akey(P.F, a) === akey(P.F, c)) L = { k:"comA", a, r:"comA" };
      else L = (isRA(P, a) && isRA(P, c)) ? { k:"ra", a, b:c, r:null } : { k:"eqA", a, b:c, r:null };
    }
    b.pend = { L };
  }
  /* a tap on the board: the first part, then the part it equals (or matches); a second tap in the same
     place moves on to the next part there (a longer side, a bigger angle) */
  function tapFigure(q){
    const b = S.bld; if(!b) return;
    const h = hitTest(q); if(!h) return;
    b.res = null;
    if(b.sel2 && h.key === b.key2){ b.i2 = (b.i2 + 1) % h.list.length; b.sel2 = h.list[b.i2]; makePend(); draw(); return; }
    if(b.sel && !b.sel2 && h.key === b.key1){ b.i1 = (b.i1 + 1) % h.list.length; b.sel = h.list[b.i1]; draw(); return; }
    if(b.sel && !b.sel2 && h.list[0].k === b.sel.k){ b.sel2 = h.list[0]; b.key2 = h.key; b.i2 = 0; makePend(); draw(); return; }
    b.sel = h.list[0]; b.key1 = h.key; b.i1 = 0; b.sel2 = null; b.key2 = null; b.pend = null; draw();
  }
  /* the reasons on the click-mode chips: the usual ones and this proof's own */
  function chipList(P){
    const out = ["given", "com", "vert", "alt", "cons"];
    P.facts.forEach(f => { if(f.r && !out.includes(f.r)) out.push(f.r); });
    ["pOppS", "rectA", "looks"].forEach(r => { if(!out.includes(r)) out.push(r); });
    return out;
  }
  /* the tree takes the right of the board on a shape step */
  function treeReserve(){ const sc = sceneAt(S.step); if(sc.mode === "shape" && sc.tree){ const tr = treeRect(); return tr.side ? tr.w + 20 : 0; } return 0; }
  function bumpQ(){ qKey++; G.key = ""; lastSvg = ""; ovSig = "\u0000"; bldSig = ""; }
  return {
      get ANG(){ return ANG; },
      get B(){ return B; },
      get BT(){ return BT; },
      get D(){ return D; },
      get D2R(){ return D2R; },
      get DEFS(){ return DEFS; },
      get EQUI(){ return EQUI; },
      get FCOL(){ return FCOL; },
      get FILLER(){ return FILLER; },
      get FR(){ return FR; },
      get G(){ return G; },
      get GREEN(){ return GREEN; },
      get HIDE(){ return HIDE; },
      get IDX(){ return IDX; },
      get ISO(){ return ISO; },
      get ISOT(){ return ISOT; },
      get KITE(){ return KITE; },
      get LETS(){ return LETS; },
      get LV(){ return LV; },
      get MARK(){ return MARK; },
      get MC(){ return MC; },
      get MINUS(){ return MINUS; },
      get NAME(){ return NAME; },
      get NEAR5(){ return NEAR5; },
      get NEED(){ return NEED; },
      get NUM(){ return NUM; },
      get PARA(){ return PARA; },
      get PAR_CON(){ return PAR_CON; },
      get PAR_W(){ return PAR_W; },
      get PAR_W2(){ return PAR_W2; },
      get PINK(){ return PINK; },
      get PROP(){ return PROP; },
      get PROPS(){ return PROPS; },
      get PT(){ return PT; },
      get Qof(){ return Qof; },
      get RAT_H(){ return RAT_H; },
      get RCONF(){ return RCONF; },
      get RECT(){ return RECT; },
      get RECT_CON(){ return RECT_CON; },
      get RGROUP(){ return RGROUP; },
      get RHOMB(){ return RHOMB; },
      get RHOMB_CON(){ return RHOMB_CON; },
      get ROW(){ return ROW; },
      get RSN(){ return RSN; },
      get RSN_T(){ return RSN_T; },
      get R_CHIPS(){ return R_CHIPS; },
      get S(){ return S; },
      get SCAL(){ return SCAL; },
      get SEL(){ return SEL; },
      get SH(){ return SH; },
      get SHAPE(){ return SHAPE; },
      get SH_ORDER(){ return SH_ORDER; },
      get SQUARE(){ return SQUARE; },
      get ST(){ return ST; },
      get SYMW(){ return SYMW; },
      get TABS(){ return TABS; },
      get TESTS(){ return TESTS; },
      get TESTS5(){ return TESTS5; },
      get TRAP(){ return TRAP; },
      get TREE(){ return TREE; },
      get TRI(){ return TRI; },
      get UGEN(){ return UGEN; },
      get USE_OF(){ return USE_OF; },
      get WGEN(){ return WGEN; },
      get WHAT(){ return WHAT; },
      get aN(){ return aN; },
      get acosD(){ return acosD; },
      get add2(){ return add2; },
      get akey(){ return akey; },
      get alsoOf(){ return alsoOf; },
      get ancestors(){ return ancestors; },
      get angAt(){ return angAt; },
      get angDeg(){ return angDeg; },
      get angN(){ return angN; },
      get angNm(){ return angNm; },
      get angOK(){ return angOK; },
      get angOf(){ return angOf; },
      get anglesOf(){ return anglesOf; },
      get arcPath(){ return arcPath; },
      get arcSvg(){ return arcSvg; },
      get areaOf(){ return areaOf; },
      get asinD(){ return asinD; },
      get atanD(){ return atanD; },
      get autoMarks(){ return autoMarks; },
      get bankFor(){ return bankFor; },
      get bbox(){ return bbox; },
      get between(){ return between; },
      get blank(){ return blank; },
      get bldRowsHTML(){ return bldRowsHTML; },
      get bldSig(){ return bldSig; },
      get blendHl(){ return blendHl; },
      get buildSteps(){ return buildSteps; },
      get builderHTML(){ return builderHTML; },
      get bumpQ(){ return bumpQ; },
      get camOf(){ return camOf; },
      get cap(){ return cap; },
      get cenOf(){ return cenOf; },
      get chainHTML(){ return chainHTML; },
      get chainR(){ return chainR; },
      get checkProof(){ return checkProof; },
      get chevSvg(){ return chevSvg; },
      get chipList(){ return chipList; },
      get chipsHTML(){ return chipsHTML; },
      get circPts(){ return circPts; },
      get clamp(){ return clamp; },
      get classify(){ return classify; },
      get clearSel(){ return clearSel; },
      get clsWords(){ return clsWords; },
      get colr(){ return colr; },
      get conclCheck(){ return conclCheck; },
      get conclHTML(){ return conclHTML; },
      get congProblem(){ return congProblem; },
      get consErr(){ return consErr; },
      get consMarks(){ return consMarks; },
      get copyOf(){ return copyOf; },
      get copyPts(){ return copyPts; },
      get corrHTML(){ return corrHTML; },
      get corrOK(){ return corrOK; },
      get cosD(){ return cosD; },
      get cross2(){ return cross2; },
      get curF(){ return curF; },
      get dSeg(){ return dSeg; },
      get diagM(){ return diagM; },
      get dirD(){ return dirD; },
      get dist(){ return dist; },
      get dot2(){ return dot2; },
      get drag(){ return drag; },
      get dragBox(){ return dragBox; },
      get dragShape(){ return dragShape; },
      get drawCopy(){ return drawCopy; },
      get drawFigure(){ return drawFigure; },
      get drawLetters(){ return drawLetters; },
      get drawSel(){ return drawSel; },
      get drawShapeBody(){ return drawShapeBody; },
      get drawTree(){ return drawTree; },
      get ease(){ return ease; },
      get endDrag(){ return endDrag; },
      get esc(){ return esc; },
      get evPx(){ return evPx; },
      get f1(){ return f1; },
      get fA(){ return fA; },
      get fAng(){ return fAng; },
      get fC(){ return fC; },
      get fCA(){ return fCA; },
      get fKey(){ return fKey; },
      get fLen(){ return fLen; },
      get fQ(){ return fQ; },
      get fRA(){ return fRA; },
      get fS(){ return fS; },
      get fTrue(){ return fTrue; },
      get figFrom(){ return figFrom; },
      get figPts(){ return figPts; },
      get finish(){ return finish; },
      get fitCons(){ return fitCons; },
      get fx(){ return fx; },
      get gaussSolve(){ return gaussSolve; },
      get gcd(){ return gcd; },
      get groupsBy(){ return groupsBy; },
      get growBoard(){ return growBoard; },
      get hd(){ return hd; },
      get hitTest(){ return hitTest; },
      get hlKeys(){ return hlKeys; },
      get hlOf(){ return hlOf; },
      get inHTML(){ return inHTML; },
      get isAng(){ return isAng; },
      get isInt(){ return isInt; },
      get isLive(){ return isLive; },
      get isRA(){ return isRA; },
      get isTri(){ return isTri; },
      get itx(){ return itx; },
      get knownLen(){ return knownLen; },
      get ksOf(){ return ksOf; },
      get lastStep(){ return lastStep; },
      get lastSvg(){ return lastSvg; },
      get layoutBoard(){ return layoutBoard; },
      get lenOf(){ return lenOf; },
      get lenSpot(){ return lenSpot; },
      get lerp(){ return lerp; },
      get lerp2(){ return lerp2; },
      get letterSpot(){ return letterSpot; },
      get lineCheck(){ return lineCheck; },
      get lineHTML(){ return lineHTML; },
      get lineKey(){ return lineKey; },
      get lineOf(){ return lineOf; },
      get listAnd(){ return listAnd; },
      get live(){ return live; },
      get livePts(){ return livePts; },
      get liveScene(){ return liveScene; },
      get makePend(){ return makePend; },
      get marksSvg(){ return marksSvg; },
      get marksToF(){ return marksToF; },
      get meets(){ return meets; },
      get mid(){ return mid; },
      get moveCorner(){ return moveCorner; },
      get mul2(){ return mul2; },
      get nameHTML(){ return nameHTML; },
      get nearA(){ return nearA; },
      get nearCorner(){ return nearCorner; },
      get nearL(){ return nearL; },
      get newBuild(){ return newBuild; },
      get norm(){ return norm; },
      get okTri(){ return okTri; },
      get onAct(){ return onAct; },
      get orient(){ return orient; },
      get ovEl(){ return ovEl; },
      get ovSig(){ return ovSig; },
      get paintStat(){ return paintStat; },
      get pairsOf(){ return pairsOf; },
      get partsOf(){ return partsOf; },
      get pick(){ return pick; },
      get piecesOf(){ return piecesOf; },
      get placeCopies(){ return placeCopies; },
      get probOK(){ return probOK; },
      get proofScene(){ return proofScene; },
      get proofSteps(){ return proofSteps; },
      get propProof(){ return propProof; },
      get propRows(){ return propRows; },
      get propT(){ return propT; },
      get ptMap(){ return ptMap; },
      get ptOf(){ return ptOf; },
      get qKey(){ return qKey; },
      get r1(){ return r1; },
      get r2(){ return r2; },
      get raSvg(){ return raSvg; },
      get raysAt(){ return raysAt; },
      get raysAt2(){ return raysAt2; },
      get raysAtPx(){ return raysAtPx; },
      get reasonChoices(){ return reasonChoices; },
      get reduceMotion(){ return reduceMotion; },
      get renderBoard(){ return renderBoard; },
      get renderOverlay(){ return renderOverlay; },
      get resAt(){ return resAt; },
      get resid(){ return resid; },
      get rhPts(){ return rhPts; },
      get rnd(){ return rnd; },
      get rot(){ return rot; },
      get rotP(){ return rotP; },
      get rsnText(){ return rsnText; },
      get rx(){ return rx; },
      get sArea(){ return sArea; },
      get sameLine(){ return sameLine; },
      get sameR(){ return sameR; },
      get save(){ return save; },
      get sceneAt(){ return sceneAt; },
      get seg(){ return seg; },
      get segOK(){ return segOK; },
      get segPxF(){ return segPxF; },
      get segsOf(){ return segsOf; },
      get setTab(){ return setTab; },
      get shapeMarks(){ return shapeMarks; },
      get shapeOK(){ return shapeOK; },
      get shuffle(){ return shuffle; },
      get sideIdx(){ return sideIdx; },
      get sidesOf(){ return sidesOf; },
      get sinD(){ return sinD; },
      get sk(){ return sk; },
      get solidP(){ return solidP; },
      get solveLS(){ return solveLS; },
      get steps1(){ return steps1; },
      get steps2(){ return steps2; },
      get steps3(){ return steps3; },
      get steps4(){ return steps4; },
      get stmtHTML(){ return stmtHTML; },
      get sub2(){ return sub2; },
      get svgEl(){ return svgEl; },
      get tAng(){ return tAng; },
      get tSide(){ return tSide; },
      get tapFigure(){ return tapFigure; },
      get testCheck(){ return testCheck; },
      get testOf(){ return testOf; },
      get testProof(){ return testProof; },
      get testSentence(){ return testSentence; },
      get tickSvg(){ return tickSvg; },
      get toModel(){ return toModel; },
      get toPx(){ return toPx; },
      get treeOf(){ return treeOf; },
      get treeOn(){ return treeOn; },
      get treeRect(){ return treeRect; },
      get treeReserve(){ return treeReserve; },
      get triData(){ return triData; },
      get triFromSides(){ return triFromSides; },
      get trisOf(){ return trisOf; },
      get txt(){ return txt; },
      get uIso(){ return uIso; },
      get uKite(){ return uKite; },
      get uParaAng(){ return uParaAng; },
      get uParaDiag(){ return uParaDiag; },
      get uRectDiag(){ return uRectDiag; },
      get uRhomb(){ return uRhomb; },
      get uSqEqui(){ return uSqEqui; },
      get uTrap(){ return uTrap; },
      get unitOf(){ return unitOf; },
      get vs(){ return vs; },
      get wedgeSvg(){ return wedgeSvg; },
      get whyText(){ return whyText; },
      get workAt(){ return workAt; },
      get wrongOrder(){ return wrongOrder; },
      get wrongTest(){ return wrongTest; }
  };
})(HOOKS.dpt);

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
   THE TOOLS' STATE FOR ONE QUESTION, AND THEIR PICTURES DRAWN SMALL
   engineQ puts a question on an engine (its question, its problem, its
   settings, the student's proof or drag so far) and builds its steps.
   ePic draws an engine's board for a question at one step into a
   trimmed svg (as its question card does), then puts the engine back:
   every picture is drawn when a paper is made, before any model loads.
   ===================================================================== */
const DEFSET = {};
function engineQ(key, src){
  const E0 = ENG[key], S = E0.S;
  if(!DEFSET[key]) DEFSET[key] = Object.assign({}, S.set);
  Object.keys(S.set).forEach(k => delete S.set[k]);
  Object.assign(S.set, DEFSET[key], { pred:false }, src.set || {});
  S.q = src.mq; S.P = src.P || null; S.vote = {}; S.tw = null; S.bld = src.bld || null;
  if(key === "prv"){ S.flaw = src.flaw || null; S.who = src.who || "Sam"; }
  else { S.pf = src.pf || null; S.drag = src.drag || {}; }
  E0.bumpQ();
  E0.buildSteps();
}
let picDirty = false;
function ePic(key, src, stepId, o){
  o = o || {};
  const E0 = ENG[key]; if(!E0) return "";
  const S = E0.S, G = E0.G;
  const keepG = Object.assign({}, G), keepSet = Object.assign({}, S.set), keep = {};
  Object.keys(S).forEach(k => { if(k !== "set") keep[k] = S[k]; });
  const keepMQ = MQ; MQ = Object.assign({ settled:false }, o.hide || {});
  const W = o.W || 520, H = o.H || 330;
  let out = "";
  try{
    engineQ(key, Object.assign({}, src, { bld:null, drag:o.drag || {} }));
    const k = stepId == null ? 0 : (E0.IDX[stepId] != null ? E0.IDX[stepId] : 0);
    Object.assign(G, { W, H, fz:o.fz || 1, narrow:false, bldPanel:true, ovH:0, bldH:0, bldW:0, key:"pic" });
    G.cp = S.P ? E0.placeCopies(S.P) : null;
    S.step = k; S.pr = 1;
    E0.renderBoard();
    out = E0.lastSvg || "";
  } catch(e){ if(window.__GCQ_DEBUG__) console.error(e); out = ""; }
  MQ = keepMQ;
  Object.keys(G).forEach(k => { if(!(k in keepG)) delete G[k]; }); Object.assign(G, keepG);
  Object.keys(S.set).forEach(k => delete S.set[k]); Object.assign(S.set, keepSet);
  Object.keys(S).forEach(k => { if(k !== "set" && !(k in keep)) delete S[k]; }); Object.assign(S, keep);
  try{ E0.bumpQ(); if(S.q) E0.buildSteps(); } catch(e){}
  picDirty = true;
  if(!out) return "";
  /* trimmed to its ink: the tool lays the figure out for the whole board, and a card shows only the figure */
  let vb = [0, 0, W, H];
  if(o.trim !== false && typeof document !== "undefined" && document.body){
    try{
      const host = document.createElement("div");
      host.style.cssText = "position:absolute;left:-9999px;top:0;width:" + W + "px;height:" + H + "px;visibility:hidden;pointer-events:none";
      host.innerHTML = `<svg class="pcPic ePic" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">${out}</svg>`;
      document.body.appendChild(host);
      const bb = host.firstChild.getBBox();
      host.remove();
      if(bb && bb.width > 20 && bb.height > 20){ const m = o.pad == null ? 10 : o.pad; vb = [bb.x - m, bb.y - m, bb.width + 2 * m, bb.height + 2 * m].map(v => Math.round(v * 10) / 10); }
    } catch(e){}
  }
  return `<svg class="pcPic ePic e${key}" viewBox="${vb.join(" ")}" data-vw="${vb[2]}" data-vh="${vb[3]}" role="img" aria-label="${esc(o.aria || "The figure for this question")}">${out}</svg>`;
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
const PARSE_MSG = { empty:"Type your answer first.", num:"Type a number, like 12, 4.5 or 3/2.", two:"Fill in every box.", stmt:"Fill in every corner of the statement.", chain:"Fill in every value and choose a reason for every step.", proof:"Write your proof first: the lines, then the last line.", last:"Finish the last line: both triangles, ≡ or ~, and the test." };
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
/* =====================================================================
   CONGRUENCE AND SIMILARITY PROOFS (Prove It's figures, facts, proofs,
   flaws and checker). The ladder: Sweet congruent triangles that sit
   apart or share a side; Mild a common side, vertically opposite angles,
   AAA for similar triangles; Medium overlapping and nested triangles,
   parallel lines, then what?; Spicy similarity with a length to find,
   and flaws that hide in the order of the lines.
   Proofs are written with Prove It's own builder: lines chosen from a
   bank at Sweet and Mild, written by tapping the figure at Medium and
   Spicy (Jeff, 20 Dec 2026). Line order matters only for SAS.
   ===================================================================== */
const PRV = () => ENG.prv;
const NAMES_C = ["Sam", "Mia", "Leo", "Ava", "Kai", "Zara", "Noah", "Isla", "Ravi", "Hana", "Tom", "Lily", "Jack", "Priya"];
/* the problem for a level: which kind of triangles, and how they sit */
function prvProblem(level, tab, o){
  o = o || {};
  const V = PRV();
  const relOf = () => o.rel || (level === "sweet" ? "cong" : level === "mild" ? (Math.random() < .3 ? "sim" : "cong") : pick(["cong", "cong", "sim"]));
  const layOf = () => o.lay || (level === "sweet" ? pick(["apart", "common", "common"]) : level === "mild" ? pick(["common", "cross", "apart"]) : pick(["common", "cross", "overlap", "overlap"]));
  for(let t = 0; t < 24; t++){
    const P = V.makeProblem({ rel:relOf(), lay:layOf() }, tab);
    if(!o.ok || o.ok(P)) return P;
  }
  for(let t = 0; t < 30; t++){ const P = V.makeProblem({ rel:o.rel || "mix", lay:"mix" }, tab); if(!o.ok || o.ok(P)) return P; }
  return null;
}
const prvSrc = (P, tab, o) => Object.assign({ eng:"prv", mq:{ tab }, P, who:pick(NAMES_C) }, o || {});
const prvPic = (P, tab, flaw) => ePic("prv", { mq:{ tab }, P, flaw:flaw || null }, "card", { aria:"The figure, with what we are told marked on it" });
const givenLine = P => P.words ? `<div class="qGiven"><b>Given:</b> ${PRV().B(P.words)}</div>` : "";
/* a proof as written: In △… and △…, the lines, the last line */
function proofRows(P, lines, c, o){
  o = o || {};
  const V = PRV(), num = i => o.num ? `<span class="pfN">${i}</span>` : "";
  let h = `<div class="wl inL">${V.inHTML(P)}</div>`;
  lines.forEach((L, i) => { h += `<div class="wl${o.bad === i ? " badL" : ""}">${num(i + 1)}${o.blank === i ? `<span class="pfS">${V.stmtHTML(P, L)}</span><span class="pfR qMiss">( ? )</span>` : V.lineHTML(P, L)}</div>`; });
  if(c) h += `<div class="wl${o.bad === "c" ? " badL" : ""}">${num(lines.length + 1)}${o.hideC ? `<span class="pfS">∴ ?</span>` : V.conclHTML(c)}</div>`;
  return `<div class="pfBox">${h}</div>`;
}
const modelProof = P => proofRows(P, P.facts, { t1:P.T1s, t2:P.T2s, sym:P.sym, test:P.test });
const RS_PRV = k => PRV().RSN[k] ? PRV().RSN[k].t : k;
/* four reasons: the right one and the ones it is most often confused with */
function reasonOpts(r){
  const V = PRV(), near = (V.RCONF[r] || []).filter(x => x !== r);
  const rest = shuffle(V.R_CHIPS.filter(x => x !== r && !near.includes(x) && x !== "comA"));
  return [r].concat(near.slice(0, 2), rest).slice(0, 4);
}

/* ---------- find the two triangles ---------- */
function cpPair(level){
  const V = PRV(), P = prvProblem(level, 1, { lay:level === "sweet" ? "common" : null, ok:P => P.lay !== "apart" && P.goal });
  if(!P) return null;
  const g = P.goal;
  const want = g === "find" ? `We want ${XV}, the length of ${V.PT(P.xs)}.` : `We want to prove ${V.stmtHTML(P, g)}.`;
  const ch = V.pairChoices(P);
  if(ch.length < 3) return null;
  return MC(Object.assign(prvSrc(P, 1, { stop:"look", start:"look" }), {
    cat:"cp-pair", view:"Prove It: find the two triangles",
    q:`${givenLine(P)}${want} Which two triangles should we prove ${P.rel === "cong" ? "congruent" : "similar"}?`,
    pic:prvPic(P, 1), same:true,
    opts:[`${V.TRI(P.T1s)} and ${V.TRI(P.T2s)}`].concat(ch.filter(c => !c.ok).slice(0, 3).map(c => `${V.TRI(c.t[0])} and ${V.TRI(c.t[1])}`)),
    why:() => `${V.TRI(P.T1s)} and ${V.TRI(P.T2s)}: ${g === "find" ? `${XV} is a side of one, and its matching side is in the other.` : `${V.partName(P, V.goalParts(P)[0])} is in one and ${V.partName(P, V.goalParts(P)[1] || V.goalParts(P)[0])} in the other, as matching parts.`}`
  }));
}

/* ---------- what do we know? why is this fact true? ---------- */
function cpFact(level){
  const V = PRV();
  const want = level === "sweet" ? ["com", "given", "vert"] : ["com", "vert", "alt", "corr", "iso", "comA", "tri"];
  const P = prvProblem(level, 2, { ok:P => P.facts.some(L => L.r && want.includes(L.r)) });
  if(!P) return null;
  const idx = P.facts.map((L, i) => i).filter(i => P.facts[i].r && want.includes(P.facts[i].r));
  const i = idx.find(j => P.facts[j].r !== "given") != null && Math.random() < .8 ? pick(idx.filter(j => P.facts[j].r !== "given")) : pick(idx);
  const L = P.facts[i];
  const opts = reasonOpts(L.r);
  return MC(Object.assign(prvSrc(P, 2, { stop:i ? "f" + (i - 1) : "look", start:"look" }), {
    cat:"cp-fact", view:"Prove It: what do we know?",
    q:`${givenLine(P)}${V.inHTML(P)}: ${L.k === "com" || L.k === "comA" ? `why can we write “${V.stmtHTML(P, L)}”` : `why is ${V.stmtHTML(P, L)}`}?`,
    pic:prvPic(P, 2), same:true,
    opts:opts.map(k => cap(RS_PRV(k))),
    why:() => V.B(V.whyText(P, L, i))
  }));
}

/* ---------- which test do these facts make? ---------- */
function cpTest(level, rel){
  const V = PRV();
  const P = prvProblem(level, 2, { rel:rel || (level === "sweet" ? "cong" : null) });
  if(!P) return null;
  const all = P.rel === "cong" ? ["SSS", "SAS", "AAS", "RHS", "AAA"] : ["AAA", "SSS", "SAS", "RHS", "AAS"];
  const others = shuffle(all.filter(t => t !== P.test));
  /* AAA is the trap for congruent triangles, AAS (not a test) for similar ones: always among the choices from Mild */
  const trap = P.rel === "cong" ? "AAA" : "AAS";
  const pickO = level === "sweet" ? others.filter(t => t !== trap).slice(0, 3) : [trap].concat(others.filter(t => t !== trap)).slice(0, 3);
  const n = P.facts.length;
  return MC(Object.assign(prvSrc(P, 2, { stop:"f" + (n - 1), start:"look" }), {
    cat:"cp-test", view:"Prove It: what do we know?", row:true,
    q:`${givenLine(P)}These are the facts:${proofRows(P, P.facts, null)}Which test do they make, to prove ${V.nameHTML(P.T1s, P.T2s, P.sym)}?`,
    pic:prvPic(P, 2), same:true,
    opts:[P.test].concat(pickO),
    whys:[null].concat(pickO.map(t => t === "AAA" && P.rel === "cong" ? "AAA is not a test for congruent triangles: the same shape can come in any size." : t === "AAS" && P.rel === "sim" ? "AAS is not one of the tests for similar triangles: two pairs of equal angles already make AAA." : null)),
    why:() => `That makes ${P.test}: ${V.testWords(P)}.${P.test === "SAS" ? ` The angle is the one between the two ${P.rel === "cong" ? "sides" : "pairs of sides"}.` : ""}`
  }));
}

/* ---------- the statement, in matching order ---------- */
function cpStmt(level){
  const V = PRV();
  const P = prvProblem(level, 1, { ok:P => P.lay !== "apart" || level !== "sweet" });
  if(!P) return null;
  const src = prvSrc(P, 1, { stop:"lift", start:"look" });
  const why = () => `Match the corners by the marks: ${P.T1.map((v, i) => `${V.PT(v)} with ${V.PT(P.T2[i])}`).join(", ")}. So ${V.nameHTML(P.T1s, P.T2s, P.sym)}.`;
  if(level === "sweet"){
    const ch = V.orderChoices(P);
    return MC(Object.assign(src, { cat:"cp-stmt", view:"Prove It: match the corners",
      q:`${givenLine(P)}${V.TRI(P.T1s)} and the other triangle are ${P.rel === "cong" ? "congruent" : "similar"}. Which statement has the corners in matching order?`,
      pic:prvPic(P, 1), same:true,
      opts:[V.nameHTML(P.T1s, P.T2s, P.sym)].concat(ch.filter(c => !c.ok).slice(0, 3).map(c => V.nameHTML(P.T1s, c.t2, P.sym))), why }));
  }
  return STMT(Object.assign(src, { cat:"cp-stmt", view:"Prove It: match the corners",
    q:`${givenLine(P)}${V.TRI(P.T1s)} is ${P.rel === "cong" ? "congruent" : "similar"} to the triangle with corners ${andJ(shuffle(P.T2).map(l => V.PT(l)))}. Write the statement with the corners in matching order.`,
    pic:prvPic(P, 1), same:true, first:P.T1s, sym:P.sym, letters:shuffle(P.T2), ans:P.T2.slice(), why }));
}

/* ---------- a missing reason ---------- */
function cpMiss(level){
  const V = PRV();
  const P = prvProblem(level, 3, { ok:P => P.facts.some(L => L.r && L.r !== "given") });
  if(!P) return null;
  const idx = P.facts.map((L, i) => i).filter(i => P.facts[i].r && P.facts[i].r !== "given");
  const i = pick(idx), L = P.facts[i];
  const who = pick(NAMES_C);
  return MC(Object.assign(prvSrc(P, 3, { who, stop:i ? "l" + (i - 1) : "in", start:"in" }), {
    cat:"cp-miss", view:"Prove It: write the proof",
    q:`${givenLine(P)}${who} is proving ${V.nameHTML(P.T1s, P.T2s, P.sym)}. One reason is missing.${proofRows(P, P.facts, { t1:P.T1s, t2:P.T2s, sym:P.sym, test:P.test }, { blank:i })}What goes in the gap?`,
    pic:prvPic(P, 3), same:true,
    opts:reasonOpts(L.r).map(k => cap(RS_PRV(k))),
    why:() => V.B(V.whyText(P, L, i))
  }));
}

/* ---------- write the proof (the tool's builder: a bank of lines, or tap the figure) ---------- */
function cpWrite(level){
  const V = PRV();
  const bmode = level === "sweet" || level === "mild" ? "bank" : "click";
  const P = prvProblem(level, 3, { ok:P => P.facts.length >= 3 && (level !== "sweet" || P.lay !== "overlap") });
  if(!P) return null;
  return PROOF(Object.assign(prvSrc(P, 3), {
    cat:"cp-write", view:bmode === "click" ? "Prove It: tap the figure to write" : "Prove It: write the proof", bmode,
    q:`${givenLine(P)}Prove that ${V.nameHTML(P.T1s, P.T2s, P.sym)}.`,
    pic:prvPic(P, 3), same:true,
    why:() => `One way to write it:${modelProof(P)}`
  }));
}

/* ---------- then what? from ≡ to a matching part ---------- */
function cpThen(level){
  const V = PRV();
  const P = prvProblem(level, 4, { rel:"cong", ok:P => P.goal && P.goal !== "find" && P.goal.r });
  if(!P) return null;
  const g = P.goal, proved = `${V.nameHTML(P.T1s, P.T2s, P.sym)} (${P.test})`;
  const src = prvSrc(P, 4, { stop:"proof", start:"proof" });
  if(level === "mild" || level === "sweet"){
    const right = g.r, opts = [right, "given", g.k === "eqS" ? "com" : "vert", "looks"].filter((x, i, a) => a.indexOf(x) === i);
    return MC(Object.assign(src, { cat:"cp-then", view:"Prove It: then what?",
      q:`${givenLine(P)}We have proved ${proved}. So ${V.stmtHTML(P, g)}. Why?`,
      pic:prvPic(P, 4), same:true,
      opts:opts.map(k => cap(RS_PRV(k))),
      why:() => `${V.partName(P, V.goalParts(P)[0])} and ${V.partName(P, V.goalParts(P)[1])} are matching ${g.k === "eqS" ? "sides" : "angles"}: they are in the same place in the two congruent triangles.` }));
  }
  /* which equal pair follows: the matching sides (or angles), not any two that look alike */
  const F = P.F, seg = (t, i) => V.tSide(t, i), ang = (t, i) => t[(i + 2) % 3] + t[i] + t[(i + 1) % 3];
  const sides = g.k === "eqS";
  const pr = (a, b) => sides ? `${V.PT(a)} = ${V.PT(b)}` : `${V.ANG(V.angNm(F, a))} = ${V.ANG(V.angNm(F, b))}`;
  const val = x => sides ? V.fLen(F, x) : V.fAng(F, x);
  const right = [0, 1, 2].map(i => sides ? [seg(P.T1s, i), seg(P.T2s, i)] : [ang(P.T1s, i), ang(P.T2s, i)]).filter(([a, b]) => V.sk(a) !== V.sk(b));
  const wrong = [];
  [0, 1, 2].forEach(i => [0, 1, 2].forEach(j => { if(i === j) return; const a = sides ? seg(P.T1s, i) : ang(P.T1s, i), b = sides ? seg(P.T2s, j) : ang(P.T2s, j);
    if(V.sk(a) !== V.sk(b) && Math.abs(val(a) - val(b)) > .05 * Math.max(val(a), val(b))) wrong.push([a, b]); }));
  if(!right.length || wrong.length < 3) return null;
  const r0 = pick(right);
  return MC(Object.assign(src, { cat:"cp-then", view:"Prove It: then what?",
    q:`${givenLine(P)}We have proved ${proved}. Which of these must be true, because they are matching ${sides ? "sides" : "angles"} of the congruent triangles?`,
    pic:prvPic(P, 4), same:true,
    opts:[pr(r0[0], r0[1])].concat(shuffle(wrong).slice(0, 3).map(([a, b]) => pr(a, b))),
    why:() => `In ${V.nameHTML(P.T1s, P.T2s, P.sym)} the corners match in order (${P.T1.map((v, i) => `${V.PT(v)} with ${V.PT(P.T2[i])}`).join(", ")}), so ${pr(r0[0], r0[1])}: matching ${sides ? "sides" : "angles"} of congruent triangles.` }));
}

/* ---------- similar triangles: prove, then find x ---------- */
function cpFind(level){
  const V = PRV();
  const P = prvProblem(level, 4, { rel:"sim", ok:P => P.goal === "find" && isFinite(P.xv) && (level !== "medium" || P.lay !== "overlap" || Math.random() < .6) });
  if(!P) return null;
  return ONE(Object.assign(prvSrc(P, 4, { stop:"match", start:"proof" }), {
    cat:"cp-find", view:"Prove It: then what?",
    q:`${givenLine(P)}${V.nameHTML(P.T1s, P.T2s, P.sym)} (${P.test}). Find ${XV}.`,
    pic:prvPic(P, 4), same:true,
    ans:P.xv, dp:null, pre:`${XV} =`,
    why:() => P.then.map(t => V.B(V.RH(t.h))).join("; ") + "."
  }));
}

/* ---------- spot the flaw ---------- */
const FLAW_LV = { mild:["looks", "reason", "test"], medium:["looks", "reason", "test", "order", "assume", "sasOrder"], spicy:["order", "assume", "sasOrder", "test", "reason"] };
function cpFlaw(level){
  const V = PRV();
  for(let t = 0; t < 20; t++){
    const P = prvProblem(level, 5); if(!P) continue;
    const kinds = shuffle(V.flawKinds(P).filter(k => (FLAW_LV[level] || FLAW_LV.mild).includes(k)));
    for(const k of kinds){
      const f = V.makeFlaw(P, k); if(!f) continue;
      const n = f.lines.length; if(n + 1 > 5) continue;
      const badNo = f.bad === "c" ? n + 1 : f.bad + 1;
      const who = pick(NAMES_C);
      const opts = [...Array(n + 1)].map((_, i) => `Line ${i + 1}`);
      return MC(Object.assign(prvSrc(P, 5, { flaw:f, who, stop:"read", start:"read" }), {
        cat:"cp-flaw", view:"Prove It: spot the flaw", row:true, keep:true,
        q:`${givenLine(P)}${who} proved that ${V.nameHTML(P.T1s, P.T2s, P.sym)}. One line is wrong.${proofRows(P, f.lines, f.c, { num:true })}Which line?`,
        pic:prvPic(P, 5, f), same:true,
        opts, right:badNo - 1,
        why:() => `Line ${badNo}: ${V.B(f.why)}`
      }));
    }
  }
  return null;
}
/* =====================================================================
   DEFINITIONS, PROPERTIES AND TESTS — shared by the Properties and the
   Tests papers (the tool's shapes, family tree, proofs, tests and
   problems). The definitions are the tool's (inclusive): a square is a
   rectangle and a rhombus, a rhombus is a kite and a parallelogram, a
   parallelogram is a trapezium.
   ===================================================================== */
const DPT = () => ENG.dpt;
const RS_DPT = k => DPT().RSN[k] ? DPT().RSN[k].t : k;
const dSrc = (mq, o) => Object.assign({ eng:"dpt", mq }, o || {});
const QUADS = ["trapezium", "parallelogram", "rectangle", "rhombus", "square", "kite"];
const anD = nm => DPT().aN(DPT().NAME[nm]);
/* a shape as the tool draws it on its question card: the corners, the marks its definition makes */
const shapePic = nm => ePic("dpt", { mq:{ tab:1, shape:nm } }, "card", { aria:`${cap(anD(nm))}, with the marks its definition makes` });
/* the tool's steps for a question, read without showing them (the choices it offers, the steps' names) */
function stepsOf(src, set){
  engineQ("dpt", Object.assign({}, src, { set:Object.assign({}, src.set || {}, set || {}) }));
  picDirty = true;
  return DPT().ST.slice();
}
const descOf = nm => QUADS.concat(["isosceles", "equilateral"]).filter(d => d !== nm && DPT().ancestors(d).has(nm));
/* shapes of one kind, dragged at random with the tool's own solver (every condition of the definition kept) */
const SAMPLES = {};
function samplesOf(nm){
  if(SAMPLES[nm]) return SAMPLES[nm];
  const D = DPT(), sh = D.SH[nm], out = [sh.pts.map(p => p.slice())];
  let pts = sh.pts.map(p => p.slice());
  for(let t = 0; out.length < 36 && t < 500; t++){
    const i = rnd(0, pts.length - 1), T = [pts[i][0] + (Math.random() - .5) * 3.2, pts[i][1] + (Math.random() - .5) * 3.2];
    const nx = D.dragShape(pts, i, T, sh.def);
    if(nx && D.shapeOK(nx) && D.consErr(nx, sh.def) < 1e-4){ pts = nx; out.push(nx); }
  }
  return SAMPLES[nm] = out;
}
/* is a property true of every one, of some, or of none? (measured on the dragged shapes and the special ones below it) */
function propTruth(nm, key){
  const D = DPT(), f = D.PROP[key].f, holds = p => { try{ return !!f(D.Qof(p)); } catch(e){ return false; } };
  const ss = samplesOf(nm);
  if(ss.every(holds)) return "always";
  if(ss.some(holds) || descOf(nm).some(d => holds(D.SH[d].pts) || samplesOf(d).some(holds))) return "sometimes";
  return "never";
}
/* a property's words as a sentence about a shape */
const propSent = (nm, key) => `In ${anD(nm)}, ${DPT().PROP[key].t}.`;
/* a reason's choices: the right one and three it is confused with (never "from the lines above", never another step's reason in the same chain).
   The reasons for a line of a congruence proof come from Prove It's chips; the rest from the tool's groups. */
const BASIC_R = ["given", "com", "comA", "vert", "alt", "corr", "iso", "tri", "cons"];
function rsChoices(r, avoid){
  const D = DPT(), seen = new Set([r]), out = [r], bad = x => x === "above" || x === "looks" && out.includes("looks") || (avoid || []).includes(x);
  const addAll = list => list.forEach(x => { if(out.length < 4 && !seen.has(x) && !bad(x) && D.RSN[x]){ seen.add(x); out.push(x); } });
  if(BASIC_R.includes(r)){ addAll(D.RCONF[r] || []); addAll(shuffle(D.R_CHIPS.filter(x => x !== "comA" || r === "com"))); }
  for(let t = 0; t < 12 && out.length < 4; t++) addAll(D.reasonChoices(r));
  return out;
}
/* the most general shape below nm that is also y (a rhombus before a square) */
const mostGeneral = list => list.slice().sort((a, b) => DPT().ancestors(a).size - DPT().ancestors(b).size)[0];
/* the steps of a chain of reasoning as answer rows: each quantity found (an angle or a length) with its reason */
const plainOf = h => String(h || "").replace(/<[^>]+>/g, "").replace(/\{([A-Z]+)\}/g, "$1").trim();
/* each value found (an angle or a length) becomes a row: the value and its reason. A step with no value of its own
   (∠ABC = ∠ACB) is printed above the row it leads to, with its reason, unless its reason IS that row's reason. */
function chainRows(chain){
  const D = DPT(), rows = [], all = chain.map(c => c.r).filter(Boolean);
  let pend = [], lastR = null;
  const rT = c => c.r ? D.B(D.RSN[c.r].w(c.p || {})) : c.rr ? c.rr.join("; ") : "";
  chain.forEach(c => {
    if(c.sent) return;
    const t = plainOf(c.h), i = t.indexOf(" = ");
    const nm = c.lab || (i > 0 ? t.slice(0, i).trim() : "");
    const vm = c.v ? plainOf(c.v).match(/(-?\d+(?:\.\d+)?)\s*(°)?/) : t.match(/=\s*(-?\d+(?:\.\d+)?)\s*(°)?\s*$/);
    const okName = /^[a-z]$/.test(nm) || /^∠?[A-Z]{2,3}$/.test(nm);
    if(!okName || !vm || (i > 0 && /[+−×÷]/.test(t.slice(0, i)))){ pend.push(c); return; }
    const carrier = c.r ? null : [...pend].reverse().find(p => p.r);
    const r = c.r || (carrier && carrier.r) || lastR;
    if(!r) return;
    const pre = pend.filter(p => p !== carrier).map(p => `${D.B(p.h)}${rT(p) ? ` (${rT(p)})` : ""}`).join("<br>");
    rows.push({ name:nm, ans:+vm[1], unit:vm[2] ? "°" : "", r, opts:shuffle(rsChoices(r, all.filter(x => x !== r))), pre:pre || null });
    lastR = r; pend = [];
  });
  return rows;
}
/* the reason for one step of a proof (a property's or a test's): a line of the congruence part, or a step after it */
function proofReason(level, src, pf, P, head, view){
  const D = DPT();
  /* a line of the congruence proof (not a given) or a step that follows from it */
  const opts = [];
  P.facts.forEach((L, i) => { if(L.r && L.r !== "given") opts.push({ kind:"l", i, L }); });
  pf.chain.forEach((c, i) => { if(c.r && !c.sent) opts.push({ kind:"c", i, c }); });
  if(!opts.length) return null;
  const o = level === "sweet" ? (opts.find(x => x.kind === "c") && Math.random() < .5 ? pick(opts.filter(x => x.kind === "c")) : pick(opts)) : pick(opts);
  const all = P.facts.map(L => L.r).concat(pf.chain.map(c => c.r)).filter(Boolean);
  if(o.kind === "l"){
    const r = o.L.r;
    return MC(Object.assign(src, { cat:src.cat, view, stop:o.i ? "l" + (o.i - 1) : "in", start:"given",
      q:`${head}${D.inHTML(P)}: ${o.L.k === "com" || o.L.k === "comA" ? `why can we write “${D.stmtHTML(P, o.L)}”` : `why is ${D.stmtHTML(P, o.L)}`}?`, pic:src.pic, same:true,
      opts:rsChoices(r, all.filter(x => x !== r && x !== "given")).map(k => cap(D.B(RS_DPT(k)))),
      why:() => `${D.stmtHTML(P, o.L)}: ${D.B(D.RSN[r].w(o.L))}.` }));
  }
  const r = o.c.r, step = D.B(o.c.h).replace(/^∴\s*/, "");
  return MC(Object.assign(src, { cat:src.cat, view, stop:o.i ? "c" + (o.i - 1) : "concl", start:"given",
    q:`${head}We have proved ${D.nameHTML(P.T1s, P.T2s, "≡")} (${P.test}). So ${step}. Why?`, pic:src.pic, same:true,
    opts:rsChoices(r, all.filter(x => x !== r && x !== "given")).map(k => cap(D.B(RS_DPT(k)))),
    why:() => `${step}: ${D.B(D.RSN[r].w(o.c.p || {}))}.` }));
}
function proofRowsD(P){
  const D = DPT();
  let h = `<div class="wl inL">${D.inHTML(P)}</div>`;
  P.facts.forEach(L => { h += `<div class="wl">${D.lineHTML(P, L)}</div>`; });
  h += `<div class="wl">${D.conclHTML({ t1:P.T1s, t2:P.T2s, sym:"≡", test:P.test })}</div>`;
  return `<div class="pfBox">${h}</div>`;
}

/* =====================================================================
   PROPERTIES OF TRIANGLES AND QUADRILATERALS (the tool's tabs 1, 2, 4):
   which is the definition (the least we need to say), always, sometimes
   or never, which property every one of a shape has, where it sits in
   the family tree, the reason for a step of a property's proof, write
   the congruence part of the proof (bank at Sweet and Mild, tapping the
   figure from Medium), and use what's proven to find an angle or a
   length with a reason for every step.
   ===================================================================== */
const DEF_LV = { sweet:["rectangle", "rhombus", "parallelogram", "isosceles", "square"], mild:["rectangle", "rhombus", "parallelogram", "isosceles", "square", "kite", "equilateral", "trapezium"] };
function ptDef(level){
  const D = DPT(), nm = pick(DEF_LV[level] || DEF_LV.mild);
  const src = dSrc({ tab:1, shape:nm });
  const st = stepsOf(src, { pred:true }).find(s => s.id === "pick");
  if(!st || !st.ch || st.ch.length < 3) return null;
  const right = st.ch.find(c => c.ok), wrong = st.ch.filter(c => !c.ok).slice(0, 3);
  return MC(Object.assign(src, { cat:"pt-def", view:"Definitions: what is a definition?", stop:"all", start:"card",
    q:`Which of these is the definition of ${anD(nm)}: the least we need to say to be sure it is ${anD(nm)}?`,
    pic:shapePic(nm), same:true,
    opts:[right.h].concat(wrong.map(c => c.h)),
    why:() => `${cap(anD(nm))} is ${D.SH[nm].defT}. That is enough to identify it. Everything else true of every ${D.NAME[nm]} is a property: it follows from the definition, and needs a proof.` }));
}

/* ---------- always, sometimes or never ---------- */
const NEVER_S = [
  ["A parallelogram has exactly one pair of parallel sides.", "Both pairs of opposite sides of a parallelogram are parallel: that is its definition."],
  ["The diagonals of a rectangle are different lengths.", "The diagonals of a rectangle are always equal (a property, proved with congruent triangles)."],
  ["The diagonals of a rhombus meet at an angle that is not 90°.", "The diagonals of a rhombus are always perpendicular."],
  ["An equilateral triangle has a right angle.", "Each angle of an equilateral triangle is 60°."],
  ["The base angles of an isosceles triangle are different sizes.", "The base angles of an isosceles triangle are always equal."],
  ["A trapezium has no parallel sides.", "A trapezium has at least one pair of opposite sides parallel: that is its definition."],
  ["The opposite angles of a parallelogram are different sizes.", "The opposite angles of a parallelogram are always equal."],
  ["A square has two different lengths of side.", "All the sides of a square are equal: it is a rhombus."]
];
function asnPool(level){
  const D = DPT(), out = [];
  /* is every X a Y? always if Y is above X in the tree; sometimes if a shape below both is both */
  const shapes = level === "sweet" ? ["square", "rectangle", "rhombus", "parallelogram", "kite"] : QUADS.concat(["isosceles", "equilateral"]);
  shapes.forEach(x => shapes.forEach(y => {
    if(x === y || D.treeOf(x) !== D.treeOf(y) || y === "quadrilateral") return;
    const always = D.ancestors(x).has(y);
    const some = always || descOf(x).concat([x]).some(d => D.ancestors(d).has(y));
    const ans = always ? 0 : some ? 1 : 2;
    const below = descOf(x).filter(d => D.ancestors(d).has(y));
    out.push({ t:`${cap(anD(x))} is ${anD(y)}.`, ans, kind:"tree",
      why:ans === 0 ? `Every ${D.NAME[x]} is ${anD(y)}: in the family tree, ${D.NAME[y]} is above ${D.NAME[x]}.` : ans === 1 ? `Only some: ${below.length ? anD(mostGeneral(below)) : `${anD(x)} that is also ${anD(y)}`} is both, but not every ${D.NAME[x]} is ${anD(y)}.` : `Never.` });
  }));
  if(level !== "sweet"){
    ["parallelogram", "rectangle", "rhombus", "square", "kite", "trapezium"].forEach(nm => ["oppS", "oppA", "oppP", "bis", "eqD", "perp", "bisAng"].forEach(k => {
      const tr = propTruth(nm, k);
      if(tr === "never") return;
      const some = descOf(nm).filter(d => propTruth(d, k) === "always");
      out.push({ t:propSent(nm, k), ans:tr === "always" ? 0 : 1, kind:"prop",
        why:tr === "always" ? `It is a property of every ${D.NAME[nm]}: it can be proved from the definition.` : `Only sometimes: it is true when the ${D.NAME[nm]} is ${some.length ? anD(mostGeneral(some)) : "a special one"}, but not for every ${D.NAME[nm]}.` });
    }));
    NEVER_S.forEach(([t, w]) => out.push({ t, ans:2, kind:"never", why:`Never. ${w}` }));
  }
  return out;
}
function ptAsn(level, want){
  const pool = asnPool(level);
  const wantAns = want != null ? want : level === "sweet" ? pick([0, 0, 1, 1]) : pick([0, 1, 1, 2]);
  const c = pick(pool.filter(x => x.ans === wantAns)) || pick(pool);
  return MC({ cat:"pt-asn", keep:true, row:true, q:`Always, sometimes or never? ${c.t}`, opts:["Always", "Sometimes", "Never"], right:c.ans, why:() => c.why, key:"asn:" + c.t });
}

/* ---------- which property does every one have? ---------- */
const HAS_LV = { sweet:["parallelogram", "rectangle"], mild:["parallelogram", "rectangle", "kite", "trapezium"] };
function ptHas(level){
  const D = DPT(), nm = pick(HAS_LV[level] || HAS_LV.mild);
  const DEFK = { parallelogram:["oppP"], trapezium:[] };
  const keys = ["oppS", "oppA", "oppP", "bis", "eqD", "perp", "bisAng", "bisR"].filter(k => nm !== "trapezium" || k !== "oppP").concat(nm === "trapezium" ? ["coInt"] : []).filter(k => !(DEFK[nm] || []).includes(k));
  const always = keys.filter(k => propTruth(nm, k) === "always"), some = keys.filter(k => propTruth(nm, k) === "sometimes");
  if(!always.length || some.length < 3) return null;
  const r = pick(always), w = shuffle(some).slice(0, 3);
  return MC({ cat:"pt-has", q:`Which of these is true of <b>every</b> ${D.NAME[nm]}?`, pic:shapePic(nm),
    opts:[cap(D.PROP[r].t)].concat(w.map(k => cap(D.PROP[k].t))),
    whys:[null].concat(w.map(k => { const ds = descOf(nm).filter(x => propTruth(x, k) === "always"); return `Only sometimes${ds.length ? `: when it is ${anD(mostGeneral(ds))}` : ""}.`; })),
    why:() => `Every ${D.NAME[nm]}: ${D.PROP[r].t}. It is a property, proved from the definition (${D.SH[nm].defT}).` });
}

/* ---------- the family tree ---------- */
function ptTree(level){
  const D = DPT();
  if(Math.random() < .5){
    /* every X is also a … */
    const nm = pick(["rectangle", "rhombus", "parallelogram"]);
    const up = [...D.ancestors(nm)].filter(a => a !== nm && a !== "quadrilateral"), no = QUADS.filter(a => a !== nm && !D.ancestors(nm).has(a));
    if(!up.length || no.length < 2) return null;
    const r = pick(up), w = shuffle(no).slice(0, 3);
    return MC(Object.assign(dSrc({ tab:1, shape:nm }), { cat:"pt-tree", view:"Definitions: the family tree", stop:"all", start:"card",
      q:`Every ${D.NAME[nm]} is also …`, pic:shapePic(nm), same:true,
      opts:[anD(r)].concat(w.map(anD)),
      whys:[null].concat(w.map(a => `Not every ${D.NAME[nm]}: only some ${D.NAME[nm]}s are ${anD(a)}.`)),
      why:() => `${cap(anD(nm))} is ${D.SH[nm].defT}, so it is ${anD(r)}: in the family tree, ${D.NAME[r]} is above ${D.NAME[nm]}.` }));
  }
  /* which of these is always a Y? */
  const y = pick(["parallelogram", "rectangle", "rhombus", "kite"]);
  const down = descOf(y).filter(d => QUADS.includes(d)), no = QUADS.filter(a => a !== y && !D.ancestors(a).has(y));
  if(!down.length || no.length < 2) return null;
  const r = pick(down), w = shuffle(no).slice(0, 3);
  return MC({ cat:"pt-tree", q:`Which of these is <b>always</b> ${anD(y)}?`,
    opts:[cap(anD(r))].concat(w.map(a => cap(anD(a)))),
    whys:[null].concat(w.map(a => `Only some ${D.NAME[a]}s are ${anD(y)}.`)),
    why:() => `Every ${D.NAME[r]} is ${anD(y)}: in the family tree, ${D.NAME[y]} is above ${D.NAME[r]}.`, key:"tree:" + y + r });
}

/* ---------- the reason for a step of a property's proof ---------- */
const PROP_LV = { sweet:["isoBase", "paraSides", "rectDiag", "rhomDiag"], mild:["isoBase", "equi60", "paraSides", "paraDiag", "rectDiag", "rhomDiag", "kiteDiag"] };
function propSrc(id){
  const D = DPT(), pf = D.propProof(id), P = D.congProblem(pf);
  const src = dSrc({ tab:2, prop:id }, { pf, P });
  src.pic = ePic("dpt", src, "given", { aria:"The figure for the proof" });
  return { pf, P, src, title:(D.PROPS.find(p => p.id === id) || {}).t || "" };
}
function ptReason(level){
  const id = pick(PROP_LV[level] || PROP_LV.mild.concat(["rectPar", "rhomPar"]));
  const { pf, P, src, title } = propSrc(id);
  if(!P) return null;
  src.cat = "pt-reason";
  return proofReason(level, src, pf, P, `<div class="qGiven"><b>Proving:</b> ${title.charAt(0).toLowerCase() + title.slice(1)}.</div>`, "Definitions: prove a property");
}
function ptWrite(level){
  const D = DPT(), bmode = level === "sweet" || level === "mild" ? "bank" : "click";
  const id = pick(PROP_LV[level] || PROP_LV.mild.concat(["rectPar", "rhomPar"]));
  const { pf, P, src, title } = propSrc(id);
  if(!P) return null;
  const cons = pf.cons && pf.cons.h ? ` ${D.B(pf.cons.h)}.` : "";
  return PROOF(Object.assign(src, { same:true, cat:"pt-write", view:bmode === "click" ? "Definitions: tap the figure to write" : "Definitions: write the proof", bmode,
    q:`<div class="qGiven"><b>Proving:</b> ${title.charAt(0).toLowerCase() + title.slice(1)}.</div>${pf.given.map(g => D.B(g)).join(". ")}.${cons} First, prove that ${D.nameHTML(P.T1s, P.T2s, "≡")}.`,
    why:() => `One way to write it:${proofRowsD(P)}` }));
}
/* ---------- use what's proven: find the angles and lengths, a reason for every step ---------- */
const USE_LV = { sweet:["uParaAng", "uIso", "uRectDiag", "uTrap"], mild:["uParaAng", "uIso", "uRectDiag", "uTrap", "uKite", "uRhomb"] };
function ptUse(level){
  const D = DPT(), names = USE_LV[level] || D.UGEN.map(g => g.name);
  const g = D.UGEN.find(f => f.name === pick(names)) || pick(D.UGEN);
  const U = g(), rows = chainRows(U.chain);
  if(!rows.length || rows.length > 3) return null;
  const src = dSrc({ tab:4, use:U });
  return CHAIN(Object.assign(src, { cat:"pt-use", view:"Definitions: use what's proven", stop:"given", start:"card", rsT:k => cap(D.B(RS_DPT(k))),
    q:`${D.B(U.words)} Find ${andJ(rows.map(r => NAMEQ(r.name)))}, with the reason for each step.`,
    pic:ePic("dpt", src, "card", { aria:"The figure, with the angles and lengths we know" }), same:true,
    rows, why:() => U.chain.filter(c => !c.sent).map(c => `${D.B(c.h)}${c.r ? ` (${D.B(D.RSN[c.r].w(c.p || {}))})` : c.rr ? ` (${c.rr.join("; ")})` : ""}`).join("; ") + "." }));
}
/* =====================================================================
   TESTS FOR QUADRILATERALS (the tool's tabs 3 and 4). A test is a
   converse: if a quadrilateral has these, is it ALWAYS that shape?
   Sweet and Mild: drag the shape (held to the test's conditions) to try
   to break it, then say whether it is always that shape or which shape
   shows it isn't (the live name keeps the new shape's name hidden until
   checked). Medium and Spicy: the same judgement without the drag, the
   written congruence proof of a true test (tapping the figure), the
   reasons in a test's proof, and naming a shape from what we know.
   ===================================================================== */
/* For each test: shapes that can NEVER have its conditions without being the shape it names (so "it can be one of
   those that isn't …" is false). Checked by the solver in the harness. A rhombus is a kite, a parallelogram and a
   trapezium, so a rhombus-shaped counterexample makes all three possible: they are never offered then. */
const T_NEVER = {
  parSides:["kite", "isosceles trapezium", "trapezium"], oneEqOnePar:["kite", "rhombus"], parOnePair:["kite", "isosceles trapezium", "trapezium"],
  parDiag:["kite", "isosceles trapezium", "trapezium"], eqDiag:["rhombus", "parallelogram"], rect3:["kite", "trapezium", "rhombus"],
  parRight:["rhombus", "kite", "trapezium"], parDiagEq:["rhombus", "kite", "trapezium"], allAng:["rhombus", "kite"],
  parAdj:["rectangle", "kite", "trapezium"], adjPairs:["rectangle", "parallelogram"], parPerp:["rectangle", "kite", "trapezium"],
  perpDiag:["rectangle", "parallelogram"], rhomRight:["kite", "parallelogram", "rectangle"], allSides:["rectangle"],
  isoConv:["right-angled triangle", "obtuse-angled triangle", "acute-angled triangle"]
};
/* the most a test's conditions make sure of (a false test is sure of less than it claims) */
const T_IMPL = { parSides:"parallelogram", oneEqOnePar:"trapezium", parOnePair:"parallelogram", parDiag:"parallelogram", eqDiag:"quadrilateral",
  rect3:"rectangle", parRight:"rectangle", parDiagEq:"rectangle", allAng:"rectangle", parAdj:"rhombus", adjPairs:"kite", parPerp:"rhombus",
  perpDiag:"quadrilateral", rhomRight:"square", allSides:"rhombus" };
const anW = w => (/^[aeiou]/i.test(w) ? "an " : "a ") + w;
const testOfD = id => DPT().TESTS5.find(T => T.id === id);
const ifText = T => DPT().B(T.tri ? "two angles of a triangle are equal" : T.if);
function ttBreak(level, truth){
  const D = DPT(), drag = level === "sweet" || level === "mild";
  const pool = D.TESTS5.filter(T => (truth == null || T.truth === truth) && (level !== "sweet" || !T.tri));
  const T = pick(pool), then = D.NAME[T.then] || T.then, an = anW(then);
  const src = dSrc({ tab:3, test:T }, { pf:T.truth ? D.testProof(T.id) : null });
  src.P = src.pf ? D.congProblem(src.pf) : null;
  const no = (T_NEVER[T.id] || []).map(x => `No: it can be ${anW(x)} that isn't ${an}`);
  const opts = T.truth ? [`Yes: it is always ${an}`].concat(shuffle(no).slice(0, 3)) : [`No: it can be ${T.ce.nm} that isn't ${an}`, `Yes: it is always ${an}`].concat(shuffle(no).slice(0, 2));
  const q = `${T.tri ? "If two angles of a triangle are equal" : `A quadrilateral: if ${ifText(T)}`}, is it always ${an}?${drag ? " Drag the corners to try to break it (the marks stay true)." : ""}`;
  const it = MC(Object.assign(src, { cat:"tt-break", view:drag ? "Tests: try to break it" : "Tests: try to break it", stop:drag ? "break" : "marks", start:drag ? "break" : "marks",
    q, pic:drag ? "" : ePic("dpt", src, "card", { aria:"The shape, with the test's conditions marked" }), same:!drag,
    work:drag, keepLive:drag ? ["break"] : [],
    opts, mask:{ v:{ stat:"" } }, tipSwap:[["Watch the name and the tree.", "Does it stay " + an + "?"]], noTree:true,
    why:() => T.truth ? `It is a test: however the corners move, it stays ${an}, and the proof shows it is true for every one.` : `Not a test: ${T.ce.nm}. ${T.ce.why} One counterexample is enough.` }));
  return it;
}
/* which of these is enough to be sure? */
const SURE = ["parallelogram", "rectangle", "rhombus", "square"];
function ttWhich(level){
  const D = DPT(), x = pick(SURE), an = anD(x);
  const quadT = D.TESTS5.filter(T => !T.tri);
  const enough = quadT.filter(T => D.ancestors(T_IMPL[T.id]).has(x) && T.then === x && T.truth);
  const notE = quadT.filter(T => !D.ancestors(T_IMPL[T.id]).has(x));
  if(!enough.length || notE.length < 3) return null;
  const r = pick(enough);
  /* the distractors: the false tests for this shape first (the ones that look enough), then others */
  const near = shuffle(notE.filter(T => T.then === x)), far = shuffle(notE.filter(T => T.then !== x));
  const w = near.concat(far).slice(0, 3);
  const said = T => cap(ifText(T).replace(/^it is /, "it is "));
  return MC({ cat:"tt-which", q:`Which of these is enough to be sure a quadrilateral is ${an}?`,
    opts:[said(r)].concat(w.map(said)),
    whys:[null].concat(w.map(T => T.truth ? `That makes it ${anD(T.then)}, but not always ${an}.` : `Not enough: it can be ${T.ce.nm}.`)),
    why:() => `${testSentenceD(r)} It is a test: it was proved with congruent triangles.`, key:"which:" + x + r.id });
}
const testSentenceD = T => { try{ return DPT().B(DPT().testSentence(T)); } catch(e){ return `If ${ifText(T)}, it is ${anD(T.then)}.`; } };
/* the reason for a step of a test's proof */
const TPROOF_LV = { mild:["parSides", "parOnePair", "parDiag", "parRight", "rect3"], medium:["parSides", "parOnePair", "parDiag", "rect3", "parRight", "parDiagEq", "parAdj", "parPerp", "rhomRight", "isoConv"] };
function testSrc(id){
  const D = DPT(), T = testOfD(id), pf = D.testProof(id), P = pf ? D.congProblem(pf) : null;
  const src = dSrc({ tab:3, test:T }, { pf, P });
  src.pic = ePic("dpt", src, "given", { aria:"The figure for the proof" });
  return { T, pf, P, src };
}
function ttReason(level){
  const D = DPT(), id = pick(TPROOF_LV[level] || TPROOF_LV.medium);
  const { T, pf, P, src } = testSrc(id);
  if(!P) return null;
  src.cat = "tt-reason";
  return proofReason(level, src, pf, P, `<div class="qGiven"><b>Proving:</b> ${testSentenceD(T)}</div>`, "Tests: prove a test");
}
function ttWrite(level){
  const D = DPT(), id = pick(TPROOF_LV.medium.filter(x => level === "spicy" || x !== "isoConv"));
  const { T, pf, P, src } = testSrc(id);
  if(!P) return null;
  const cons = pf.cons && pf.cons.h ? ` ${D.B(pf.cons.h)}.` : "";
  return PROOF(Object.assign(src, { same:true, cat:"tt-write", view:"Tests: tap the figure to write", bmode:"click",
    q:`<div class="qGiven"><b>Proving:</b> ${testSentenceD(T)}</div>We are told ${D.B(pf.given[0]).replace(/^./, c => c.toLowerCase())}.${cons} First, prove that ${D.nameHTML(P.T1s, P.T2s, "≡")}.`,
    why:() => `One way to write it:${proofRowsD(P)}` }));
}
/* name the shape: the most special name we can be sure of */
function ttName(level){
  const D = DPT(), w = pick(D.WGEN.filter(x => level !== "sweet" || ["w2", "w3", "w6"].includes(x.id)));
  const U = { kind:"name", id:w.id, pts:w.pts(), c:w.c, ans:w.ans, words:w.words, chain:w.chain };
  const src = dSrc({ tab:4, use:U });
  const less = [...D.ancestors(w.ans)].filter(a => a !== w.ans && QUADS.includes(a));
  const more = descOf(w.ans).filter(a => QUADS.includes(a));
  const other = QUADS.filter(a => a !== w.ans && !less.includes(a) && !more.includes(a));
  const w3 = shuffle(less).slice(0, 1).concat(shuffle(more).slice(0, 1), shuffle(other)).slice(0, 3);
  if(w3.length < 3) return null;
  return MC(Object.assign(src, { cat:"tt-name", view:"Tests: name the shape", stop:"given", start:"card",
    q:`${D.B(w.words)} What is the most special name we can be sure of for ${D.PT("ABCD")}?`,
    pic:ePic("dpt", src, "card", { aria:"The quadrilateral, with what we know marked" }), same:true,
    opts:[cap(D.NAME[w.ans])].concat(w3.map(a => cap(D.NAME[a]))),
    whys:[null].concat(w3.map(a => less.includes(a) ? `It is ${anD(a)}, but we can say more: it is ${anD(w.ans)}.` : more.includes(a) ? `We can't be sure of that: nothing tells us it is ${anD(a)}.` : `Not from what we know.`)),
    why:() => w.chain.map(c => `${D.PT("ABCD")} is ${anD(c.cls)} (${D.B(RS_DPT(c.r))})`).join(", so ") + "." }));
}
/* =====================================================================
   THE PAPERS — ten a level, in the order of the lesson. The ladder:
   Sweet and Mild keep the tool's model beside the question; Medium the
   model on request; Spicy has no model (but a proof written by tapping
   the figure, or a shape dragged, is made on the tool's board at every
   level).
   Congruence and Similarity Proofs: find the two triangles, why each
   fact is true, which test, the statement in matching order, a missing
   reason, write the proof, then what?, find a length, spot the flaw.
   Properties of Triangles and Quadrilaterals: which is the definition,
   always/sometimes/never, which property every one has, the family
   tree, the reason for a step of a property's proof, write its
   congruence part, use what's proven (a reason for every step).
   Tests for Quadrilaterals: try to break it (drag at Sweet and Mild),
   which is enough, the reasons in a test's proof, write it (Medium and
   Spicy, tapping the figure), name the shape.
   Within a paper no two questions in a row are the same kind.
   ===================================================================== */
const PLANS_Q = {};
const L_ = (f, ...a) => lv0 => f(lv0, ...a);
if(typeof cpPair === "function") PLANS_Q.prf = {
  sweet:[cpPair, cpFact, L_(cpTest, "cong"), cpWrite, cpStmt, cpMiss, cpFact, L_(cpTest, "cong"), cpWrite, cpMiss],
  mild:[cpPair, cpFact, cpStmt, L_(cpTest, "cong"), cpWrite, cpMiss, cpThen, cpFlaw, cpWrite, L_(cpTest, "sim")],
  medium:[cpFact, cpTest, cpStmt, cpWrite, cpThen, cpFlaw, cpWrite, cpFind, cpFlaw, cpMiss],
  spicy:[cpWrite, cpFlaw, cpFind, cpThen, cpWrite, cpStmt, cpFlaw, cpFind, cpWrite, cpTest]
};
if(typeof ptDef === "function") PLANS_Q.prop = {
  sweet:[ptDef, L_(ptAsn, 0), ptHas, ptReason, ptWrite, ptUse, ptTree, ptDef, ptUse, L_(ptAsn, 1)],
  mild:[ptDef, ptAsn, ptHas, ptTree, ptReason, ptWrite, ptUse, ptAsn, ptReason, ptUse],
  medium:[ptAsn, ptHas, ptReason, ptWrite, ptUse, ptTree, L_(ptAsn, 2), ptReason, ptUse, ptDef],
  spicy:[ptAsn, ptReason, ptWrite, ptUse, ptHas, L_(ptAsn, 1), ptReason, ptUse, ptWrite, L_(ptAsn, 2)]
};
if(typeof ttBreak === "function") PLANS_Q.test = {
  sweet:[L_(ttBreak, false), L_(ttBreak, true), ttWhich, L_(ttBreak, false), ttName, L_(ttBreak, true), ttWhich, L_(ttBreak, false), ttName, L_(ttBreak, true)],
  mild:[L_(ttBreak, false), ttWhich, L_(ttBreak, true), ttName, ttReason, L_(ttBreak, false), ttWhich, ttName, L_(ttBreak, true), ttReason],
  medium:[L_(ttBreak, false), ttWhich, ttWrite, ttReason, ttName, L_(ttBreak, true), ttWrite, ttReason, ttName, ttWhich],
  spicy:[ttWrite, L_(ttBreak, false), ttReason, ttName, ttWrite, ttWhich, L_(ttBreak, true), ttReason, ttWrite, ttName]
};
/* no two of a kind in a row, if it can be helped */
function spread(items){
  const out = [], left = items.slice();
  while(left.length){
    const prev = out.length ? out[out.length - 1].cat : null;
    const cnt = {}; left.forEach(x => { cnt[x.cat] = (cnt[x.cat] || 0) + 1; });
    let i = -1;
    left.forEach((x, j) => { if(x.cat !== prev && (i < 0 || cnt[x.cat] > cnt[left[i].cat])) i = j; });
    if(i < 0) i = 0;
    out.push(left.splice(i, 1)[0]);
  }
  return out;
}
/* the same question never twice on a paper */
const sigOf = it => String(it.q).replace(/<[^>]+>/g, "").slice(0, 260) + "|" + it.steps[0].t + "|" + (it.steps[0].opts ? it.steps[0].opts.map(o => o.h).join("/").slice(0, 160) : "")
  + "|" + (it.P ? it.P.gid + it.P.T1s + it.P.T2s : "") + "|" + (it.key || "");
const MIXPAT = ["prf", "prop", "test", "prf", "prop", "test", "prf", "prop", "test", "prf"];
function buildPaper(level){
  const seen = new Set(), keys = new Set(), items = [];
  const tryMake = (f, fresh) => { for(let t = 0; t < (fresh ? 16 : 8); t++){ try{ const it = f(); if(it && !seen.has(sigOf(it)) && !(fresh && it.key && keys.has(it.key))) return it; } catch(e){ if(window.__GCQ_DEBUG__) console.error(e); } } return null; };
  const take = it => { if(!it) return; seen.add(sigOf(it)); if(it.key) keys.add(it.key); items.push(it); };
  const mk = (scope, f) => () => f(level);
  if(CFG.scope === "mix"){
    const pool = {};
    ["prf", "prop", "test"].forEach(k => { pool[k] = shuffle(PLANS_Q[k][level]).map(f => tryMake(mk(k, f), true) || tryMake(mk(k, f), false)).filter(Boolean); });
    MIXPAT.forEach(k => {
      const used = new Set(items.map(x => x.steps[0].cat));
      let j = pool[k].findIndex(x => !used.has(x.steps[0].cat) && !seen.has(sigOf(x)));
      if(j < 0) j = pool[k].findIndex(x => !seen.has(sigOf(x)));
      if(j < 0) j = 0;
      if(pool[k].length) take(pool[k].splice(j, 1)[0]);
    });
  } else {
    const makers = PLANS_Q[CFG.scope][level].slice();
    makers.forEach((f, i) => {
      let it = tryMake(mk(CFG.scope, f), true) || tryMake(mk(CFG.scope, f), false);
      for(let j = 1; !it && j < makers.length; j++) it = tryMake(mk(CFG.scope, makers[(i + j) % makers.length]), false);
      take(it);
    });
  }
  const out = spread(items);
  /* Medium: the model on request — but never where the board is the answer (a proof tapped on the figure, a shape dragged) */
  if(level === "medium") out.forEach(it => { if(it.mq && !it.work) it.gate = true; });
  /* Spicy: no model — except the board a proof is tapped on (its steps still unlock after checking) */
  if(level === "spicy") out.forEach(it => { if(!it.work){ it.mq = null; } });
  return out;
}
/* =====================================================================
   THE MODEL ON THE BOARD: the tool's engine (Prove It, or Definitions,
   Properties and Tests), its steps, its board, the proof as it builds
   underneath, and (where the answer is made on the board) its proof
   builder or its draggable shape. The steps that ask the class (a vote,
   "which reason?") aren't part of the model; a step the question needs
   live (write the proof, drag the shape) stays live until checked.
   ===================================================================== */
const MS = { step:1, pr:1, tw:null, speed:1 };
let E = null, EK = null;                              /* the engine on the board, and its key */
const onRequest = () => Q.levelKey === "medium";
const gated = it => !!(it && it.mq && it.gate && !it.settled && !it.modelOpen);
const lastStepM = () => E ? E.ST.length - 1 : 0;
function limitStep(){
  if(!MQ || !MQ.mq || !E) return 1;
  if(MQ.settled || MQ.stop === "last") return lastStepM();
  const ids = Array.isArray(MQ.stop) ? MQ.stop : [MQ.stop];
  let best = -1;
  ids.forEach(id => { const i = E.IDX[id]; if(i != null && i > best) best = i; });
  return best < 0 ? 0 : best;
}
const viewName = it => it && it.mq ? (it.view || "The model") : "The model";
/* what the class would be asked (a vote, a choice) isn't part of the model; what plays, plays by itself */
function dropSteps(){
  const st = E.ST, keepLive = (MQ.keepLive || []), s0 = MQ.steps[0], live = !(s0.last || s0.skipped) || (MQ.work && s0.t !== "proof");
  const keep = st.filter(s => !s.ch);
  keep.forEach(s => {
    const on = live && keepLive.includes(s.id);
    if(s.live && !on) s.live = false;
    if(s.sc && s.sc.live && !on) s.sc = Object.assign({}, s.sc, { live:false });
  });
  /* the family tree would name the new shape as it is dragged: it waits until the question is checked */
  if(MQ.noTree && live) keep.forEach(s => { if(s.sc && s.sc.tree) s.sc = Object.assign({}, s.sc, { tree:null }); });
  st.length = 0; keep.forEach(s => st.push(s));
  Object.keys(E.IDX).forEach(k => delete E.IDX[k]);
  st.forEach((s, i) => { E.IDX[s.id] = i; });
}
const startIdx = it => it && it.start && E && E.IDX[it.start] != null ? E.IDX[it.start] : Math.min(1, lastStepM());
/* the student's proof and drag belong to the question: kept on the item, put back on the engine when it loads */
function keepWork(){ if(MQ && E && MQ.eng === EK){ MQ.bld = E.S.bld || MQ.bld; if(EK === "dpt") MQ.drag = E.S.drag || MQ.drag; } }
/* an svg has no hidden property: the attribute is set and taken off */
const hideEl = (el, on) => { if(el) el.toggleAttribute("hidden", !!on); };
function showEngine(k){
  ["prv", "dpt"].forEach(x => ["board", "bOv", "bStat"].forEach(id => { if(x !== k) hideEl($(id + "-" + x), true); }));
  if(k){ hideEl($("board-" + k), false); hideEl($("bOv-" + k), false); }
}
function loadModel(it, force){
  if(MQ === it && !force && !picDirty) return;
  keepWork();
  picDirty = false;
  MQ = it; MS.tw = null;
  if(!it || !it.mq){ E = null; EK = null; showEngine(null); return; }
  E = ENG[it.eng]; EK = it.eng;
  engineQ(it.eng, { mq:it.mq, P:it.P, flaw:it.flaw, pf:it.pf, set:it.set, bld:it.bld, drag:it.drag || {}, who:it.who });
  dropSteps();
  hintKey = ""; workKey = "\u0000";
  MS.step = clamp(it.mStep != null ? it.mStep : startIdx(it), 0, Math.max(limitStep(), startIdx(it))); MS.pr = 1;
  $("viewTag").textContent = viewName(it);
  showEngine(it.eng);
}
/* the engine drew itself (a line chosen, a part tapped, a corner dragged) */
function engineRedraw(k){
  if(!E || EK !== k || !MQ) return;
  keepWork();
  paintModel();
}
function renderBoardQ(){
  const svg = $("board-" + EK);
  if(!E || !E.S.q){ if(svg) svg.textContent = ""; return; }
  E.S.step = MS.step; E.S.pr = MS.pr; E.S.tw = MS.tw ? { dir:MS.tw.dir, dur:MS.tw.dur } : null;
  $("boardCard").classList.toggle("locked", !!(MQ && !MQ.settled));
  $("boardCard").classList.toggle("isLive", !!(E.ST[MS.step] && (E.ST[MS.step].live || (E.ST[MS.step].sc || {}).live)));
  E.layoutBoard();
  try{ E.renderOverlay(); } catch(e){ if(window.__GCQ_DEBUG__) console.error(e); }
  E.renderBoard();
}
let hintKey = "", workKey = "";
const LOCK = `<span class="lock">Check your answer to see the rest.</span>`;
const stepHTML = (i, lim, measure) => { const s = E.ST[i]; return s ? `<span><b>${i}. ${s.t}</b> ${s.tip || ""}${i >= lim && lim < lastStepM() && (measure || !MS.tw) ? " " + LOCK : ""}</span>` : ""; };
function fitHint(){
  const h = $("bHint"), key = MQ && (MQ.eng + "|" + E.ST.length + "|" + (MQ.settled ? 1 : 0)) + "@" + h.clientWidth;
  if(key === hintKey) return;
  hintKey = key;
  const keep = h.innerHTML, was = h.style.minHeight; h.style.minHeight = "";
  let mx = 0; const lim = limitStep();
  E.ST.forEach((s, i) => { if(!i || i > lim) return; h.innerHTML = stepHTML(i, lim, true); mx = Math.max(mx, h.scrollHeight); });
  h.innerHTML = keep; h.dataset.sig = "\u0000";
  h.style.minHeight = mx + "px";
  if(was !== h.style.minHeight) requestAnimationFrame(() => { if(fitBoard()) paintModel(); });
}
function renderHint(){
  const h = $("bHint");
  if(!E || gated(MQ) || MS.step < 1){ if(h.dataset.sig !== ""){ h.innerHTML = ""; h.dataset.sig = ""; h.style.minHeight = ""; } return; }
  fitHint();
  const html = stepHTML(MS.step, limitStep());
  if(h.dataset.sig !== html){ h.innerHTML = html; h.dataset.sig = html; }
}
/* the proof (or the working) so far, as the tool's side panel shows it */
function renderWorkQ(){
  const box = $("mWork");
  if(!E || gated(MQ)){ if(!box.hidden){ box.hidden = true; box.innerHTML = ""; workKey = ""; } return; }
  let rows = [];
  try{ rows = E.workAt(MS.step); } catch(e){ rows = []; }
  let pts = null;
  const html = rows.map(r => {
    let h = r.h;
    if(r.dyn && MQ.noTree && !MQ.settled) return "";
    if(r.dyn){ try{ if(!pts) pts = E.livePts(E.sceneAt(MS.step)); h = r.dyn(pts); } catch(e){} }
    return `<div class="wl ${r.cls || ""}">${h}</div>`;
  }).join("");
  const k = html;
  if(k === workKey) return;
  workKey = k;
  box.hidden = !html;
  box.innerHTML = html;
  box.scrollTop = box.scrollHeight;
}
function panelHead(){
  const has = !!E && !gated(MQ);
  $("stepBox").style.visibility = has ? "" : "hidden";
  if(!has) return;
  const n = lastStepM(), k = MS.step, st = E.ST[k], lim = limitStep();
  $("stepCap").innerHTML = `<b>${k}/${n}</b> ${st ? st.t : ""}`;
  $("mBack").disabled = k <= 1 && !MS.tw;
  const locked = k >= lim && lim < n && !MS.tw;
  $("mNext").disabled = k >= lim && !MS.tw;
  $("mNext").innerHTML = locked ? "Check first" : "Show me &#9656;";
  $("mNext").title = locked ? "Check your answer to see the rest" : "Next step";
}
function paintModel(){
  const it = MQ, none = !it || !it.mq;
  $("work").classList.toggle("noModel", none);
  $("boardCard").hidden = none;
  if(none){ showEngine(null); $("mWork").hidden = true; $("work").classList.remove("picInModel"); return; }
  const g = gated(it);
  $("work").classList.toggle("picInModel", !g && !!it.pic && !!it.same);
  $("gate").hidden = !g;
  $("boardCard").classList.toggle("isGated", g);
  if(g){ showEngine(null); hideEl($("board-" + EK), false); $("board-" + EK).textContent = ""; E.bumpQ(); renderHint(); renderWorkQ(); panelHead(); return; }
  showEngine(EK);
  renderBoardQ(); renderHint(); renderWorkQ(); panelHead();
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
  MS.tw = { dir, dur:st && st.dur || 1100 };
  wake();
}
function modelNext(){
  if(!MQ || !MQ.mq || gated(MQ)) return;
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
$("gateBtn").addEventListener("click", () => {
  const it = cur(); if(!it || !it.mq) return;
  it.modelOpen = true; if(!it.settled) it.modelUsed = true;
  MS.step = startIdx(it); MS.pr = reduceMotion ? 1 : 0;
  paintModel(); if(!reduceMotion) startTw(1);
});

/* =====================================================================
   MARKING — a number is right when it equals the answer. A statement is
   right when every corner is in matching order; a chain of reasoning
   when every angle (or length) AND every reason is right. A proof is
   read by the teaching tool's own checker, line by line: every line
   true, known and with the right reason, the last line in matching
   order with the right test (any valid proof, not one model answer).
   An empty or unfinished proof is free; so is a nudge.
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
function markProof(it, s){
  const E0 = ENG[it.eng];
  if(MQ === it && E === E0) keepWork();
  const b = it.bld;
  if(!b || !b.lines || !b.lines.length) return { invalid:PARSE_MSG.proof };
  const c = b.c || {};
  if(!c.t1 || !c.t2 || c.t1.length < 3 || c.t2.length < 3 || !c.sym || !c.test) return { invalid:PARSE_MSG.last };
  const pend = b.pend ? "You started a line: choose its reason or press Cancel." : null;
  if(pend) return { invalid:pend };
  const res = E0.checkProof(it.P, b.lines, c);
  b.res = res;
  if(res.ok) return { ok:true, marks:null, fix:null };
  const n = res.lines.filter(v => v.ok !== true).length + (res.c.ok === true ? 0 : 1);
  return { ok:false, marks:null, fix:`Fix the ${n === 1 ? "line" : wordN(n) + " lines"} in red and check again, or press <b>Show me ▸</b> for one way to write it.` };
}
function markStep(it, s){
  if(s.t === "proof") return markProof(it, s);
  if(s.t === "chain"){
    /* every angle and every reason: a row is right when both are */
    if(s.rows.some((r, i) => empty(s.vals[i]) || !s.rsel[i])) return { invalid:PARSE_MSG.chain };
    const res = s.rows.map((r, i) => markNum({ ans:r.ans, dp:null, tol:null, int:false, slips:[], nudges:[] }, s.vals[i]));
    const inv = res.find(x => x.invalid); if(inv) return { invalid:inv.invalid };
    const rm = s.rows.map((r, i) => ({ v:!!res[i].ok, r:s.rsel[i] === r.r }));
    const ok = rm.every(m => m.v && m.r);
    const firstBad = rm.findIndex(m => !(m.v && m.r)), row = firstBad >= 0 ? s.rows[firstBad] : null;
    let lead = "";
    if(row){
      const nm = row.name, m = rm[firstBad];
      if(m.v && !m.r) lead = `${nm} = ${vsN(row.ans)}${row.unit === "°" ? "°" : " " + row.unit} is right, but the reason isn't: it is “${s.rsT(row.r)}”. `;
      else if(!m.v && m.r) lead = `The reason for ${nm} is right; check the working. `;
    }
    return { ok, rmarks:rm, marks:null, fix:ok ? null : lead + s.why() };
  }
  if(s.t === "stmt"){
    if(s.sel.length < s.ans.length || s.sel.some(x => !x)) return { invalid:PARSE_MSG.stmt };
    const ok = s.sel.every((l, i) => l === s.ans[i]);
    const sl = ok ? null : s.slips.find(o => o.seq.every((l, i) => l === s.sel[i]));
    return { ok, marks:s.sel.map((l, i) => l === s.ans[i]), fix:ok ? null : (sl ? sl.msg + " " : "") + s.why() };
  }
  if(s.t === "fields"){
    const vals = s.fields.map(f2 => { const r = readNum(s.vals[f2.base]); return r.err ? null : r.x; });
    const res = s.fields.map(f2 => markNum(f2, s.vals[f2.base], vals));
    const inv = res.find(r => r.invalid); if(inv) return { invalid:s.fields.length > 1 && res.some(r => !r.invalid) && res.some(r => r.invalid && r.invalid === PARSE_MSG.empty) ? PARSE_MSG.two : inv.invalid };
    const nud = res.find(r => r.nudge); if(nud) return { nudge:nud.nudge };
    const marks = res.map(r => !!r.ok), ok = marks.every(Boolean);
    const sl = res.map(r => r.why).find(Boolean);
    return { ok, marks, fix:ok ? null : (sl ? `${sl} ` : "") + s.why() };
  }
  if(s.sel == null) return { invalid:"Choose an answer first." };
  const o = s.opts[s.sel], ok = !!o.ok;
  return { ok, marks:s.opts.map((x, i) => i === s.sel ? ok : null), fix:ok ? null : (o.why ? o.why + " " : "") + s.why() };
}

/* =====================================================================
   THE CARD — one question, one answer: a choice, boxes to type in, a
   congruence or similarity statement to build, a chain of reasoning (a
   value and a reason for every step), or a proof written with the
   teaching tool's own builder (its panel is moved into the card; its
   Check is the quiz's Check).
   ===================================================================== */
const Q = { levelKey:null, items:[], i:0, calcUsed:false };
const cur = () => Q.items[Q.i];
const lv = () => LEVELS[Q.levelKey];
const stacked = () => window.innerWidth <= 980;
let lastInput = null;
function setPrompt(msg, kind){ const f = $("fb"); if(!f) return; f.className = "fb" + (kind ? " " + kind : ""); f.innerHTML = msg; }
function feedback(it){
  const s = it.steps[0];
  if(s.first === null){
    if(s.nudgeText) return setPrompt(s.nudgeText, "warn");
    if(s.t === "proof") return setPrompt(`<span class="hIco" aria-hidden="true">${stacked() ? "↓" : "→"}</span><span>${s.bmode === "click" ? "Tap two sides or two angles, choose the reason. Then the last line." : "Choose each line in order, then the last line."}</span>`, "hint");
    if(it.work) return setPrompt(`<span class="hIco" aria-hidden="true">${stacked() ? "↓" : "→"}</span><span>Drag the corners of the shape on the board. Does it stay the same kind of shape?</span>`, "hint");
    if(!it.mq || Q.levelKey === "spicy") return setPrompt("", "");
    const what = viewName(it).replace(/^The /, "").replace(/^[A-Z](?=[a-z])/, c => c.toLowerCase());
    if(gated(it)) return setPrompt(`<span class="hIco" aria-hidden="true">${stacked() ? "↓" : "→"}</span><span>Stuck? You can ask for the model: ${what}.</span>`, "hint");
    return setPrompt(`<span class="hIco" aria-hidden="true">${stacked() ? "↓" : "→"}</span><span>Use the model if it helps: press Show me.</span>`, "hint");
  }
  if(s.skipped) return setPrompt(`<b>Skipped.</b> ${s.t === "proof" ? "Press <b>Show me ▸</b> to see one way to write the proof." : s.why()}`, "bad");
  if(s.first) return setPrompt(`<b>✓ Right first time!</b> ${s.t === "proof" ? "Every line is true, with the right reason, and the last line names the test with the corners in matching order." : s.why()}`, "good");
  if(s.last) return setPrompt(`<b>✓ Fixed — well done.</b>`, "fixed");
  if(s.nudgeText) return setPrompt(s.nudgeText, "warn");
  setPrompt(`<b>Not quite.</b> ${s.fixText || s.why()}`, "bad");
}
const markCls = (s, i) => s.marks ? (s.marks[i] ? " right" : " wrong") : "";
function fieldHTML(s, f, i){
  const locked = s.last || s.skipped, m = markCls(s, i), ro = locked ? " readonly" : "";
  const val0 = j => s.vals[j] == null ? "" : esc(s.vals[j]);
  const wide = f.t === "int" ? " short" : " dec";
  return `<input class="cell ans${wide}${m}" data-v="${f.base}" data-ty="${f.t}" inputmode="${f.frac ? "text" : f.t === "int" ? "numeric" : "decimal"}" autocomplete="off" autocorrect="off" spellcheck="false" value="${val0(f.base)}"${ro} aria-label="Your answer">`;
}
const fill = (h, s) => h.replace(/@F(\d+)@/g, (_, j) => fieldHTML(s, s.fields[+j], +j));

/* ---------- a statement: △ABC ≡ △[ ][ ][ ] (or ~) ---------- */
function stmtHTML(it, s){
  const locked = s.last || s.skipped, sym = s.tri ? "△" : "";
  const slot = i => { const l = s.sel[i], mk = s.marks ? (s.marks[i] ? " right" : " wrong") : "";
    return `<button class="sSlot${l ? " full" : ""}${i === s.sel.findIndex(x => !x) || (!s.sel.some(x => !x) && i === s.sel.length && !l) ? " next" : ""}${mk}" type="button" data-slot="${i}"${locked ? " disabled" : ""} aria-label="Corner ${i + 1} of the second figure${l ? ": " + l : ""}">${l || ""}</button>`; };
  while(s.sel.length < s.ans.length) s.sel.push(null);
  const what = s.sym === "≡" ? "congruence" : "similarity";
  let h = `<div class="stmtRow" tabindex="${locked ? -1 : 0}" aria-label="The ${what} statement: type the letters, or click them">`
    + `<span class="sFirst">${sym}${PTN(s.fname)}</span><span class="sSim${s.sym === "≡" ? " cong" : ""}">${s.sym}</span><span class="sSecond">${sym}${s.ans.map((_, i) => slot(i)).join("")}</span></div>`;
  if(!locked){
    const used = new Set(s.sel.filter(Boolean));
    h += `<div class="sChips">` + s.letters.map(l => `<button class="sChip${used.has(l) ? " used" : ""}" type="button" data-chip="${l}"${used.has(l) ? " disabled" : ""}>${l}</button>`).join("")
      + `<button class="sClear" type="button" data-sclear title="Clear the statement">Clear</button></div>`
      + `<div class="typeHint">Click the letters in order (or type them). Click a corner of the statement to take its letter out.</div>`;
  } else if(!s.first) h += `<div class="sKey">${sym}${PTN(s.fname)} ${s.sym} ${sym}${PTN(s.ans.join(""))}</div>`;
  return h;
}
/* ---------- a chain of reasoning: an angle and a reason for every step ---------- */
function chainHTML(it, s){
  const locked = s.last || s.skipped, mk = s.rmarks;
  let h = `<div class="chain${locked ? " locked" : ""}">`;
  s.rows.forEach((r, i) => {
    const m = mk ? mk[i] : null, vm = m ? (m.v ? " right" : " wrong") : "", rmk = m ? (m.r ? " right" : " wrong") : "";
    const val = s.vals[i] == null ? "" : esc(s.vals[i]);
    if(r.pre) h += `<div class="chPre">${r.pre}</div>`;
    h += `<div class="chRow"><span class="chName">${NAMEQ(r.name)}</span><span class="chEq">=</span>`
      + `<span class="chVal"><input class="cell ans dec${vm}" data-v="${i}" data-ty="num" inputmode="decimal" autocomplete="off" autocorrect="off" spellcheck="false" value="${val}"${locked ? " readonly" : ""} aria-label="${esc(r.name)}: your value"><span class="unitS">${r.unit}</span></span>`
      + `<span class="chBec">because</span>`
      + `<select class="chWhy${rmk}" data-r="${i}"${locked ? " disabled" : ""} aria-label="The reason for ${esc(r.name)}"><option value="">Choose a reason…</option>`
      + r.opts.map(k => `<option value="${k}"${s.rsel[i] === k ? " selected" : ""}>${s.rsT(k)}</option>`).join("") + `</select>`
      + (locked && m && !m.r ? `<span class="chKey">${s.rsT(r.r)}</span>` : "") + `</div>`;
  });
  return h + `</div>`;
}
/* ---------- a proof: the tool's builder (moved in after painting), or once it is done, the proof as written ---------- */
function proofDoneHTML(it, s){
  const E0 = ENG[it.eng], P = it.P, b = it.bld || { lines:[], c:{} }, r = b.res;
  let h = `<div class="bRow in">${E0.inHTML(P)}</div>`;
  b.lines.forEach((L, i) => { const v = r ? r.lines[i] : null; h += `<div class="bRow${v ? (v.ok === true ? " vOk" : " vNo") : ""}">${E0.lineHTML(P, L)}${v && v.ok !== true ? `<span class="vm">${E0.B(v.msg)}</span>` : ""}</div>`; });
  const c = b.c || {};
  if(c.t1 || c.t2){ const v = r ? r.c : null; h += `<div class="bRow${v ? (v.ok === true ? " vOk" : " vNo") : ""}">${E0.conclHTML({ t1:c.t1 || "", t2:c.t2 || "", sym:c.sym || "?", test:c.test || "?" })}${v && v.ok !== true ? `<span class="vm">${E0.B(v.msg)}</span>` : ""}</div>`; }
  return `<div class="pfDone"><div class="pfHead">Your proof</div><div class="bProof">${h}</div></div>`;
}
const proofOpen = s => !(s.last || s.skipped);
function answerHTML(it, s){
  if(s.t === "proof") return proofOpen(s) ? `<div class="proofSlot" data-eng="${it.eng}"></div>` : proofDoneHTML(it, s);
  if(s.t === "mc"){
    const locked = s.last || s.skipped;
    return `<div class="mcList${it.mcRow ? " row" : ""}${it.mcTwo ? " two" : ""}">` + s.opts.map((o, i) => {
      const st = s.marks && s.marks[i] != null ? (s.marks[i] ? " right" : " wrong") : "", show = locked && o.ok ? " right" : "";
      return `<button class="mcOpt${s.sel === i ? " on" : ""}${st || show}" type="button" data-opt="${i}"${locked ? " disabled" : ""}><span class="key">${"ABCD"[i]}</span><span class="mo">${o.h}</span></button>`;
    }).join("") + `</div>`;
  }
  if(s.t === "stmt") return stmtHTML(it, s);
  if(s.t === "chain") return chainHTML(it, s) + (s.last || s.skipped ? "" : `<div class="typeHint">Type each ${s.rows.some(r => r.unit !== "°") ? "value" : "angle"}, then choose the reason that gives it.</div>`);
  let h = it.lines.map(L => `<div class="eqLine">${fill(L, s)}</div>`).join("");
  if(s.last || s.skipped) return `<div class="ansBlock">${h}</div>`;
  const f0 = s.fields[0];
  if(s.fields.length >= 2) h += `<div class="typeHint">Type a number in each box${s.fields.some(f => f.frac) ? " (a scale factor can be a fraction, like 3/2)" : ""}.</div>`;
  else if(f0.dp != null && f0.dp > 0) h += `<div class="typeHint">Give your answer to ${dpWord(f0.dp)}.</div>`;
  else if(f0.frac) h += `<div class="typeHint">A whole number, a decimal or a fraction (like 3/2).</div>`;
  else h += `<div class="typeHint">Type a number. You can leave the unit off.</div>`;
  return `<div class="ansBlock">${h}</div>`;
}
function parkHosts(){ ["prv", "dpt"].forEach(k => { const h = $("bldHost-" + k); if(h && h.parentNode !== $("parking")) $("parking").appendChild(h); }); }
function placeHost(it){
  const slot = $("qCard").querySelector(".proofSlot"); if(!slot) return;
  const h = $("bldHost-" + it.eng); if(!h) return;
  slot.appendChild(h);
}
function paint(){
  const it = cur(); if(!it) return;
  parkHosts();
  loadModel(it);
  $("qCounter").textContent = `Question ${Q.i + 1} / ${Q.items.length}`;
  $("progressFill").style.width = (Q.items.filter(x => x.settled).length / Q.items.length * 100) + "%";
  const s = it.steps[0];
  const qLen = String(it.q || "").replace(/<[^>]+>/g, "").length;
  let h = `<div class="qBody${s.t === "mc" ? " isMC" : ""}${s.t === "chain" ? " isChain" : ""}${s.t === "proof" ? " isProof" : ""}${qLen > 130 ? " long" : ""}${it.pic ? " withPic" : ""}">`;
  if(it.q) h += `<div class="qText">${it.q}</div>`;
  if(it.pic) h += `<div class="qPic">${it.pic}</div>`;
  h += answerHTML(it, s);
  h += `<div class="checkRow">` + (s.last || s.skipped || s.t === "proof" ? "" : `<button class="checkBtn" type="button" data-check="0">${s.first === null ? "Check" : "Check again"}</button>`)
    + ((s.t === "fields" || s.t === "chain") && !(s.last || s.skipped) && Calc.allowed ? `<button class="calcInline" type="button" data-calc title="Open the calculator">${CALC_ICO}<span>Calculator</span></button>` : "") + `</div>`;
  h += `<div class="fb" id="fb" aria-live="polite"></div></div>`;
  $("qCard").innerHTML = h;
  feedback(it);
  bindCard();
  if(s.t === "proof" && proofOpen(s)) placeHost(it);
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
  if(!side && body0) body0.classList.remove("side", "tight", "tighter");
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
  card.querySelectorAll("input[data-v]").forEach(inp => {
    inp.addEventListener("focus", () => { lastInput = inp; Calc.paint(); });
    inp.addEventListener("input", () => { s.vals[+inp.dataset.v] = inp.value; inp.classList.remove("right", "wrong"); });
    inp.addEventListener("keydown", e => {
      if(e.key !== "Enter") return;
      e.preventDefault();
      if(s.last || s.skipped){ next(); return; }
      if(s.t === "chain"){
        /* a value done: its reason next, then the next value */
        const sel = card.querySelector(`select[data-r="${inp.dataset.v}"]`);
        if(sel && !s.rsel[+inp.dataset.v]){ sel.focus(); return; }
      }
      const allI = [...card.querySelectorAll("input[data-v]:not([readonly])")], k = allI.indexOf(inp);
      const nextEmpty = allI.slice(k + 1).find(x => empty(s.vals[+x.dataset.v]));
      if(nextEmpty){ nextEmpty.focus(); return; }
      check();
    });
  });
  card.querySelectorAll("[data-opt]").forEach(b => b.addEventListener("click", () => {
    s.sel = +b.dataset.opt;
    b.parentNode.querySelectorAll(".mcOpt").forEach(x => x.classList.toggle("on", x === b));
  }));
  card.querySelectorAll("select[data-r]").forEach(sel => {
    sel.addEventListener("change", () => { s.rsel[+sel.dataset.r] = sel.value || null; sel.classList.remove("right", "wrong"); });
    sel.addEventListener("keydown", e => {
      if(e.key !== "Enter") return;
      e.preventDefault();
      const nx = card.querySelector(`input[data-v="${+sel.dataset.r + 1}"]:not([readonly])`);
      if(nx && empty(s.vals[+nx.dataset.v])){ nx.focus(); return; }
      check();
    });
  });
  card.querySelectorAll("[data-check]").forEach(b => b.addEventListener("click", check));
  if(s.t === "proof" && !proofOpen(s)) parkHosts();
  card.querySelectorAll("[data-calc]").forEach(b => b.addEventListener("click", () => Calc.toggle(true)));
  if(s.t === "stmt") bindStmt();
}
/* ---------- the statement: click (or type) the letters in order ---------- */
function bindStmt(){
  const it = cur(), s = it.steps[0], card = $("qCard");
  if(s.last || s.skipped) return;
  const redraw = () => { const row = card.querySelector(".stmtRow"), had = document.activeElement === row;
    const wrap = document.createElement("div"); wrap.innerHTML = stmtHTML(it, s);
    const old = [...card.querySelectorAll(".stmtRow, .sChips, .typeHint")];
    old[0].insertAdjacentHTML("beforebegin", wrap.innerHTML); old.forEach(el => el.remove());
    bindStmt(); if(had) card.querySelector(".stmtRow").focus({ preventScroll:true }); };
  const put = l => { const i = s.sel.findIndex(x => !x); if(i < 0 || s.sel.includes(l)) return; s.sel[i] = l; s.marks = null; s.nudgeText = null; redraw(); setPrompt("", ""); };
  card.querySelectorAll("[data-chip]").forEach(b => b.addEventListener("click", () => put(b.dataset.chip)));
  card.querySelectorAll("[data-slot]").forEach(b => b.addEventListener("click", () => { s.sel[+b.dataset.slot] = null; s.marks = null; redraw(); }));
  const cl = card.querySelector("[data-sclear]"); if(cl) cl.addEventListener("click", () => { s.sel = s.sel.map(() => null); s.marks = null; redraw(); });
  const row = card.querySelector(".stmtRow");
  row.onkeydown = e => {
    const L = e.key.length === 1 ? e.key.toUpperCase() : "";
    if(L && s.letters.includes(L)){ e.preventDefault(); put(L); return; }
    if(e.key === "Backspace"){ e.preventDefault(); let i = s.sel.length - 1; while(i >= 0 && !s.sel[i]) i--; if(i >= 0){ s.sel[i] = null; s.marks = null; redraw(); } return; }
    if(e.key === "Enter"){ e.preventDefault(); check(); }
  };
}
function focusAnswer(){
  const el = $("qCard").querySelector("input[data-v]:not([readonly]), .stmtRow[tabindex='0'], .proofSlot .bCard:not(.used), .proofSlot .ovChip");
  if(el && !("ontouchstart" in window)) el.focus({ preventScroll:true });
}
function settle(it, ok){
  it.settled = true; it.correct = ok; it.seen = true;
  if(window.MMTSubmit && window.MMTSubmit.refresh) window.MMTSubmit.refresh();
  if(!it.mq || Q.levelKey === "spicy") return;
  const keep = MS.step;
  loadModel(it, true);
  if(ok || it.work || it.steps[0].t === "proof"){ MS.step = clamp(keep, 1, lastStepM()); MS.pr = 1; }
  else { MS.step = lastStepM(); MS.pr = reduceMotion ? 1 : 0; if(!reduceMotion) startTw(1); }
}
function check(){
  const it = cur(), s = it.steps[0];
  if(s.last || s.skipped) return;
  const res = markStep(it, s);
  if(res.invalid){ setPrompt(res.invalid, "warn"); return; }
  if(res.nudge){ s.nudges++; s.nudgeText = res.nudge; setPrompt(res.nudge, "warn"); return; }
  s.nudgeText = null;
  s.marks = res.marks; s.last = res.ok; s.fixText = res.fix; s.marked = true;
  if(res.rmarks) s.rmarks = res.rmarks;
  if(s.first === null){
    s.first = res.ok;
    settle(it, res.ok);
    if(res.ok) confetti(1);
  }
  paint();
  const fb = $("fb"); if(fb && fb.scrollIntoView) fb.scrollIntoView({ block:"nearest", behavior:reduceMotion ? "auto" : "smooth" });
  if(res.ok) $("nextBtn").focus({ preventScroll:true }); else focusAnswer();
}
function next(){
  const it = cur();
  if(!it.settled){
    it.steps.forEach(s => { if(s.first === null){ s.first = false; s.last = false; s.skipped = true; } });
    settle(it, false);
  }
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
/* the builder's own Check is the quiz's Check: only the first one scores */
$("qCard").addEventListener("click", e => {
  const t = e.target.closest && e.target.closest('[data-act="check"]');
  if(t && t.closest(".bldHostQ")){ e.stopPropagation(); e.preventDefault(); check(); }
}, true);
let rz = 0;
const onResize = () => { cancelAnimationFrame(rz); rz = requestAnimationFrame(() => { fitEqs(); fitBoard(); hintKey = ""; paintModel(); fitPic(); Calc.keepOnScreen(); }); };
window.addEventListener("resize", onResize);
if(window.ResizeObserver){ const ro = new ResizeObserver(onResize); ro.observe($("boardWrap")); }
/* =====================================================================
   THE CALCULATOR — the site's MMT-100AU scientific calculator, docked in
   a panel the student can drag (a switch in the top bar, or C). "Put in
   answer" copies the result into the box.
   ===================================================================== */
const CALC_KEY = "mmt.geoCQuiz.calc";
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
const CAT_NAMES = {
  "cp-pair":"Find the two triangles", "cp-fact":"Why is it true? (a reason for a fact)", "cp-test":"Which test do the facts make?",
  "cp-stmt":"The statement in matching order", "cp-miss":"A missing reason", "cp-write":"Write the proof",
  "cp-then":"Then what? (matching sides and angles)", "cp-find":"Prove similar, then find a length", "cp-flaw":"Spot the flaw in a proof",
  "pt-def":"Which is the definition?", "pt-asn":"Always, sometimes or never?", "pt-has":"A property of every one",
  "pt-tree":"The family tree of quadrilaterals", "pt-reason":"The reason for a step of a property's proof",
  "pt-write":"Write the congruence part of a property's proof", "pt-use":"Use what's proven (a value and a reason for every step)",
  "tt-break":"Is it a test? (try to break it)", "tt-which":"Which is enough to be sure?", "tt-reason":"The reason for a step of a test's proof",
  "tt-write":"Write the congruence part of a test's proof", "tt-name":"Name the shape from what we know"
};
const CATS = Object.keys(CAT_NAMES);
function isPartial(){ return !!(window.MMTSubmit && window.MMTSubmit.isPartial && window.MMTSubmit.isPartial()); }
function scores(){
  const counted = isPartial() ? Q.items.filter(x => x.settled) : Q.items;
  const score = counted.filter(x => x.correct).length;
  const total = isPartial() && window.MMTSubmit.total ? window.MMTSubmit.total() : Q.items.length;
  const cats = {};
  counted.forEach(it => it.steps.forEach(s => { const c = s.cat; cats[c] = cats[c] || [0, 0]; cats[c][1]++; if(s.first === true) cats[c][0]++; }));
  return { score, total, counted:counted.length, cats };
}
function modelTag(){
  if(Q.levelKey === "spicy") return "model:none";
  if(!onRequest()) return "model:beside";
  const withM = Q.items.filter(it => it.mq);
  return "model:" + withM.filter(it => it.modelUsed).length + "/" + withM.length;
}
function renderCert(){
  const s = scores(), L0 = lv();
  const pct = s.total ? Math.round(s.score / s.total * 100) : 0;
  $("certScore").textContent = `${s.score} / ${s.total}`;
  $("certLine").innerHTML = `${CFG.short} &middot; ${L0.name} &middot; ${pct}%`;
  $("certBreak").innerHTML = CATS.filter(c => s.cats[c]).map(c => `${CAT_NAMES[c]}: ${s.cats[c][0]} / ${s.cats[c][1]}`).join("<br>");
  return { s, pct };
}
function finish(){
  if(!isPartial()) Q.items.forEach(it => { if(!it.settled){ it.settled = true; it.correct = false; it.steps.forEach(s => { if(s.first === null) s.first = false; }); } });
  const { s, pct } = renderCert(), L0 = lv();
  $("progressFill").style.width = "100%";
  $("certModal").classList.add("open");
  /* No typed answer is ever in the payload — only marks and counts. Object shape: the dashboard gets the labels. */
  const types = CATS.filter(c => s.cats[c]).map(c => ({ typeId:c, label:CAT_NAMES[c], correct:s.cats[c][0], total:s.cats[c][1] }))
    .concat(["level:" + Q.levelKey, "scope:" + CFG.scope, modelTag(), "calc:" + (!Calc.allowed ? "off" : Q.calcUsed ? "used" : "unused")].filter(Boolean));
  if(window.MMTSave) window.MMTSave({
    tool:CFG.tool, topic:"measurement-space",
    level:L0.name, levelKey:Q.levelKey,
    score:s.score, total:s.total, percent:pct,
    masteryTopic:CFG.mastery,
    types,
    certificateText:CFG.short + " — " + L0.name + ": " + s.score + "/" + s.total,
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
const DESC = {
  prf:{ sweet:`Congruent triangles that sit apart or share a side: which two triangles, why each fact is true (given, a common side, vertically opposite angles), which test, the statement in matching order, a missing reason, and write the proof by choosing its lines. The model beside.`,
    mild:`A common side, crossing lines and parallel lines, AAA for similar triangles, the statement written in matching order, then what? (a matching side or angle), spot the flaw, write the proof by choosing its lines. The model beside.`,
    medium:`Overlapping and nested triangles, which test (AAA is not a test for congruence), write the proof by tapping the figure, matching parts, prove similar then find a length, flaws. The model on request.`,
    spicy:`Write the proof by tapping the figure, flaws that hide in the order of the lines, prove similar then find a length, the matching parts. No model (but the figure to tap).` },
  prop:{ sweet:`Which is the definition (the least we need to say), always or sometimes, a property of every parallelogram and rectangle, the family tree, a reason for one step of a proof, write the congruence part by choosing lines, and find an angle with a reason for each step. The model beside.`,
    mild:`More shapes (kite, trapezium, equilateral), always, sometimes or never, the diagonals, a reason for a step, write the congruence part, find angles and lengths with a reason for every step. The model beside.`,
    medium:`Never (and why not), the reasons inside a proof, write the congruence part by tapping the figure, longer chains of reasoning. The model on request.`,
    spicy:`Always, sometimes or never with the diagonals, the reasons in a proof, write the congruence part by tapping the figure, chains of three steps. No model (but the figure to tap).` },
  test:{ sweet:`Drag the shape to try to break a test: is it always that shape, or which shape shows it isn't? Which condition is enough to be sure, and name the shape from what we know. The shape to drag on the board.`,
    mild:`Try to break more tests (the diagonals, two pairs of adjacent sides), which is enough, name the shape, and the reason for a step of a test's proof. The shape to drag on the board.`,
    medium:`Is it a test? (without dragging), write the congruence part of a test's proof by tapping the figure, the reasons in a proof, name the shape. The model on request.`,
    spicy:`Write a test's proof by tapping the figure, tests to judge, the reasons, the most special name. No model (but the figure to tap).` },
  mix:{ sweet:`Congruence and similarity proofs, properties of triangles and quadrilaterals, and tests for quadrilaterals, in turn. The models beside.`, mild:`The same mix, a step harder. The models beside.`,
    medium:`All three, with proofs written by tapping the figure. The models on request.`, spicy:`The hardest of all three. No model (but the figure to tap).` }
};
const SUB = { prf:"Ten questions on formal proofs with congruent and similar triangles.", prop:"Ten questions on definitions and properties of triangles and special quadrilaterals.",
  test:"Ten questions on tests for special quadrilaterals.", mix:"Ten questions: proofs, properties and tests." };
const TOOLNM = { prf:"Prove It", prop:"Definitions, Properties and Tests", test:"Definitions, Properties and Tests", mix:"Prove It, and Definitions, Properties and Tests" };
function buildLevelList(){
  $("lvlSub").innerHTML = `${SUB[CFG.scope]} At Sweet and Mild the <b>model</b> from the teaching tool (${TOOLNM[CFG.scope]}) is beside most questions: press <b>Show me</b> to step through it. At Medium you can ask for it; at Spicy there is none. The answer stays hidden until you check. A proof is written the NSW way: one fact a line with its reason in brackets, then the last line with the corners in matching order and the test (congruent: SSS, SAS, AAS, RHS; similar: AAA, SSS, SAS, RHS).${CFG.scope === "prop" || CFG.scope === "mix" ? " In a chain of reasoning, give every value <b>and</b> the reason for it." : ""}`;
  $("lvlList").innerHTML = ORDER.map(k => { const L0 = LEVELS[k];
    return `<button class="lvlRow ${k}" type="button" data-k="${k}"><span class="lvlIco">${L0.ico}</span><strong>${L0.name}</strong><span class="d">${DESC[CFG.scope][k]}</span><span class="go">&rsaquo;</span></button>`; }).join("");
  $("lvlList").querySelectorAll(".lvlRow").forEach(b => b.addEventListener("click", () => startLevel(b.dataset.k)));
}
function openLevels(){ $("certModal").classList.remove("open"); $("levelModal").classList.add("open"); }
function startLevel(k){
  Q.levelKey = k; Q.items = buildPaper(k); Q.i = 0; MQ = null; Q.calcUsed = Calc.open;
  if(k === "spicy") Q.items.forEach(it => { if(!it.work) it.mq = null; });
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
  const line = "\u{1F3C6} Mills Maths Tools — " + CFG.title + "\n" + `${lv().name}: ${s.score}/${s.total}\n` + (window.MMTAuth && window.MMTAuth.shareLine ? window.MMTAuth.shareLine() : "");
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
window.__GCQ__ = { Q, CFG, MS, ENG, PLANS_Q, LEVELS, ORDER, buildPaper, startLevel, scores, finish, next, check, paint, markStep, markNum, readNum,
  modelNext, modelBack, limitStep, paintModel, modelTag, loadModel, Calc, startIdx, ePic, CAT_NAMES, engineQ, keepWork,
  get MQ(){ return MQ; }, get E(){ return E; } };

})();
