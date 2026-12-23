  /* =====================================================================
     DEFINITIONS, PROPERTIES AND TESTS — THE WORKSHEET'S BANK (built file: do not edit)
     Written by tools/geo-c-quiz/build.py: the teaching tools' engines, cut from their tool-shell
     sources and wrapped (ENG.prv, ENG.dpt); the quizzes' question makers; then ws/common.js and
     the paper's own makers. Change a tool's maths or these files, then re-run build.py and
     tools/worksheet-frame/rebuild.py . definitions-properties-tests-ws
     ===================================================================== */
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
  const HOOKS = {}; ["prv", "dpt"].forEach(k => { HOOKS[k] = { $:id => stubEl(k, id), hide:hideFor, redraw:() => {} }; });
const ENG = {};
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
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const shuffle = a => { const b = a.slice(); for(let i = b.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  const WORDS = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"];
  const wordN = n => WORDS[n] || String(n);
  const empty = v => v == null || String(v).trim() === "";
  const CFG = { scope:"mix" };
  const reduceMotion = true;
  let MQ = null;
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
     THE PAPER (tools/geo-c-quiz/ws/common.js): Congruence and Similarity
     Proofs, and Definitions, Properties and Tests. The quizzes' question
     makers (above) give the figures, the facts, the proofs and the
     answers; this part sets them out on paper: figures drawn in mm,
     choices to circle, and a proof frame that fades with the level
     (Sweet: the statements printed and a bank of reasons; Mild: each line
     half written; Medium: numbered lines with the first and last
     started; Spicy: ruled lines). Every proof is set out the NSW way: name
     the two triangles, one fact a line with its reason in brackets, then
     the last line with the corners in matching order and the test. The
     answer key writes every proof out in full.
     ===================================================================== */
  const LVI = { sweet:0, mild:1, medium:2, spicy:3 };
  let OPTS = {};
  /* no two questions on a paper the same */
  const sigOfIt = it => it.key ? "k:" + it.key : String(it.q).replace(/<[^>]+>/g, "").slice(0, 180) + "|" + (it.steps[0].opts ? it.steps[0].opts.map(o => o.h).join("/").slice(0, 120) : "") + "|" + String(it.pic || "").length;
  function freshIt(used, make){
    for(let t = 0; t < 30; t++){
      let it = null; try{ it = make(); } catch(e){ if(window.__GCQ_DEBUG__) console.error(e); it = null; }
      if(!it) continue;
      const k = sigOfIt(it);
      if(used.has(k)) continue;
      used.add(k); return it;
    }
    let it = null; for(let t = 0; t < 10 && !it; t++){ try{ it = make(); } catch(e){ it = null; } }
    return it;
  }
  const stripT = s => String(s || "").replace(/<[^>]+>/g, "");
  /* a picture from the quiz (drawn in px) set to a size in mm for paper: mm wide, and never more than maxH tall */
  const mmPic = (h, mm, maxH) => String(h || "")
    .replace(/<svg class="pcPic ([^"]*)" viewBox="([-\d. ]+)"(?: width="[^"]*" height="[^"]*")?/g, (m, a, vb) => {
      const v = vb.trim().split(/\s+/).map(Number), w = v[2], hh = v[3];
      let W = mm, H = mm * hh / w; if(maxH && H > maxH){ W = W * maxH / H; H = maxH; }
      return `<svg class="pcPic ${a}" viewBox="${vb}" width="${W.toFixed(1)}mm" height="${H.toFixed(1)}mm"`; });
  const PIC = () => OPTS.density === "roomy" ? 70 : OPTS.density === "tight" ? 52 : 60;
  /* ---------- the card ---------- */
  const HEAD = (q0, n, html) => `<div class="qHead"><span class="qNum ${q0.cls}">${n}</span><div class="qTx">${html}</div></div>`;
  const wls = k => k ? `<div class="say ind">${'<div class="wl"></div>'.repeat(k)}</div>` : "";
  const BX = c => `<span class="bx${c ? " " + c : ""}"></span>`;
  const PRE = w => !w ? "" : /^[A-Za-z]/.test(w) ? `<span class="wd">${w}</span>` : `<span class="mpre">${w}</span>`;
  const PLINE = (w, tail) => `<div class="mrow ind">${PRE(w)}<span class="ln"></span>${tail ? `<span class="wd tl">${tail}</span>` : ""}</div>`;
  const keyLine = h => `<div class="keyAns ind">${h}</div>`;
  const whyLine = h => `<div class="keyWhy ind">${h}</div>`;
  /* the scaffold for this question: 0 the fullest (Sweet), 3 lines only */
  const lvl = q0 => OPTS.space === "lines" ? 3 : OPTS.space === "full" ? Math.min(1, LVI[q0.level]) : LVI[q0.level];
  /* The paper is measured, then drawn. A card is made once for each set of options, so a shuffled bank (or a figure drawn when
     the card is) can't come out a line taller the second time. */
  function card(q0, n, o, key){ const M = q0.made || (q0.made = {}), id = JSON.stringify([n, !!key, o]); return M[id] || (M[id] = cardNow(q0, n, o, key)); }
  function cardNow(q0, n, o, key){
    const L = lvl(q0);
    const answer = key ? (q0.key ? keyLine(q0.key) : "") + (q0.why ? whyLine(q0.why) : "") : (q0.ans ? q0.ans(L) : PLINE("Answer:"));
    const kFig = key && q0.figKey ? q0.figKey : (typeof q0.fig === "function" ? q0.fig(L) : q0.fig);
    const body = key && q0.bodyKey != null ? (typeof q0.bodyKey === "function" ? q0.bodyKey(L) : q0.bodyKey) : (typeof q0.body === "function" ? q0.body(L) : q0.body);
    let inner;
    if(kFig && q0.side) inner = `<div class="gfig ind"><div class="figC">${kFig}</div><div class="col">${body ? `<div>${body}</div>` : ""}${answer}</div></div>`;
    else inner = (kFig ? `<div class="figRow ind">${kFig}</div>` : "") + (body ? `<div class="ind">${body}</div>` : "") + answer;
    return `<div class="qCard ${q0.cc || ""}"${q0.full ? ' style="grid-column:1 / -1"' : ""}>${HEAD(q0, n, typeof q0.ask === "function" ? q0.ask(L) : q0.ask)}${inner}</div>`;
  }
  /* ---------- a quiz item on paper ---------- */
  const MCLET = "ABCD";
  const mcHTML = s => `<div class="mcP ind">${s.opts.map((o, i) => `<div class="mcPo"><span class="mcL">${MCLET[i]}</span><span class="mcT">${o.h}</span></div>`).join("")}</div>`;
  /* the reasons' words (set by each page: Prove It's or the Definitions tool's) */
  let RSN = k => k;
  /* a chain of reasoning: a line for every step, the angle or length and its reason; at Sweet and Mild the reasons to choose from are printed */
  function chainHTML(it, L){
    const s = it.steps[0];
    let h = "";
    if(L <= 1){
      const bank = shuffle([...new Set(s.rows.flatMap(r => r.opts))]);
      h += `<div class="rBank ind"><span class="rbH">Reasons to choose from:</span> ${bank.map(k => `<span class="rbI">${RSN(k)}</span>`).join("")}</div>`;
    }
    s.rows.forEach(r => {
      if(r.pre && L <= 1) h += `<div class="hintP ind">${r.pre}</div>`;
      h += `<div class="chP ind"><span class="chN">${NAMEQ(r.name)}</span> = ${L <= 1 ? BX("w") : `<span class="ln sh"></span>`}<span class="wd tl">${r.unit}</span><span class="wd">because</span><span class="ln"></span></div>`;
    });
    return h;
  }
  /* a choice to circle, or (from writeAt) the answer written on a line */
  function answerOf(it, L, extra){
    extra = extra || {};
    const s = it.steps[0];
    if(s.t === "mc"){
      if(extra.writeAt != null && L >= extra.writeAt) return PLINE(extra.writeW || "Answer:") + (extra.why ? PLINE("Why:") : "");
      return mcHTML(s) + `<div class="circ ind">Circle the letter.</div>` + (extra.why ? PLINE("Why:") + (L >= 2 ? wls(1) : "") : "");
    }
    if(s.t === "stmt") return `<div class="ptAns ind stmtP">${s.tri ? "△" : ""}${PTN(s.fname)}&ensp;${s.sym}&ensp;${s.tri ? "△" : ""}${s.ans.map(() => BX("s")).join("")}</div>`;
    if(s.t === "chain") return chainHTML(it, L);
    if(s.t === "fields"){
      const lines = it.plines || it.lines;
      if(L <= 1) return lines.map(line => `<div class="ptAns ind">${line.replace(/@F\d+@/g, BX("w"))}</div>`).join("");
      return wls(L === 2 ? 1 : 2) + lines.map(line => `<div class="mrow ind">${line.replace(/@F\d+@/g, `<span class="ln sh"></span>`)}</div>`).join("");
    }
    return "";
  }
  function keyOf(it, extra){
    const s = it.steps[0];
    if(s.t === "mc"){ const i = s.opts.findIndex(o => o.ok); return extra && extra.writeAt != null && extra.L >= extra.writeAt ? `<b>${s.opts[i].h}</b>` : `<b>${MCLET[i]}</b>&ensp;${s.opts[i].h}`; }
    if(s.t === "stmt") return `${s.tri ? "△" : ""}${s.fname} ${s.sym} ${s.tri ? "△" : ""}<b>${s.ans.join("")}</b>`;
    if(s.t === "chain") return s.rows.map(r => `${NAMEQ(r.name)} = <b>${vsN(r.ans)}${r.unit === "°" ? "°" : r.unit ? " " + r.unit : ""}</b> (${RSN(r.r)})`).join("<br>");
    if(s.t === "fields") return (it.plines || it.lines).map(l => l.replace(/@F(\d+)@/g, (_, j) => `<b>${vsN(s.fields[+j].ans)}</b>`)).join("&emsp;");
    return "";
  }
  /* o: { side, cc, fig, figKey, ask, body, bodyKey, ans(L), why (a Why line under a choice), writeAt (write instead of circle from this level), key, whyKey } */
  function fromItem(it, o, level){
    o = o || {};
    const s = it.steps[0];
    const L0 = level != null ? (OPTS.space === "lines" ? 3 : OPTS.space === "full" ? Math.min(1, LVI[level]) : LVI[level]) : 0;
    const fig = o.fig != null ? o.fig : mmPic(it.pic || "", PIC(), o.maxH || 46);
    return { it, side:o.side != null ? o.side : !!fig, cc:o.cc || "", ask:o.ask || it.q, fig, figKey:o.figKey || null, body:o.body, bodyKey:o.bodyKey,
      ans:o.ans || (L => answerOf(it, L, o)), key:o.key != null ? o.key : keyOf(it, Object.assign({ L:L0 }, o)), why:o.whyKey != null ? o.whyKey : s.why(), full:!!o.full };
  }
  /* ---------- the proof frame (the NSW layout), faded by the level ----------
     E: the tool's engine (ENG.prv or ENG.dpt); P: its problem (facts, the two triangles, the test). */
  const rsnOf = (E, P, L) => { const m = String(E.lineHTML(P, L)).match(/<span class="pfR">\(([\s\S]*)\)<\/span>\s*$/); return m ? m[1] : ""; };
  const halfOf = (E, P, L) => { const h = E.stmtHTML(P, L), i = h.indexOf(" = "); return (L.k === "eqS" || L.k === "eqA") && i > 0 ? h.slice(0, i + 3) : null; };
  function proofFrame(E, P, L, o){
    o = o || {};
    const sym = P.sym || "≡", facts = P.facts, n = facts.length, rs = `<span class="pfB">(<span class="ln rs"></span>)</span>`;
    let h = "";
    if(L <= 0){
      const mine = [...new Set(facts.filter(f => f.r).map(f => RSN(f.r)))];
      const more = (o.extraR || []).filter(t => !mine.includes(t));
      const bank = shuffle(mine.concat(more.slice(0, Math.max(2, 5 - mine.length))));
      const tests = sym === "≡" ? ["SSS", "SAS", "AAS", "RHS"] : ["AAA", "SSS", "SAS", "RHS"];
      h += `<div class="rBank ind"><span class="rbH">Reasons to choose from:</span> ${bank.map(t => `<span class="rbI">${t}</span>`).join("")}<span class="rbH">&ensp;Tests:</span> ${tests.map(t => `<span class="rbI">${t}</span>`).join("")}</div>`;
      h += `<div class="pfP ind"><div class="pfL in">${E.inHTML(P)}</div>`;
      facts.forEach(f => { h += `<div class="pfL"><span class="pfS">${E.stmtHTML(P, f)}</span>${f.r ? rs : ""}</div>`; });
      h += `<div class="pfL"><span class="pfS">∴ ${E.nameHTML(P.T1s, P.T2s, sym)}</span>${rs}</div></div>`;
    } else if(L === 1){
      h += `<div class="pfP ind"><div class="pfL in">${E.inHTML(P)}</div>`;
      facts.forEach(f => { const hf = halfOf(E, P, f); h += `<div class="pfL">${hf ? `<span class="pfS">${hf}</span><span class="ln st sh"></span>` : `<span class="ln st"></span>`}${f.r ? rs : ""}</div>`; });
      h += `<div class="pfL"><span class="pfS">∴ △</span>${BX("s")}${BX("s")}${BX("s")}<span class="pfS">&ensp;${sym}&ensp;△</span>${BX("s")}${BX("s")}${BX("s")}<span class="pfB">(${BX("s")}${BX("s")}${BX("s")})</span></div></div>`;
    } else if(L === 2){
      h += `<div class="pfP ind"><div class="pfL"><span class="pfN">1</span><span class="pfS">In △</span><span class="ln sh"></span><span class="pfS">and △</span><span class="ln sh"></span></div>`;
      for(let i = 0; i < n; i++) h += `<div class="pfL"><span class="pfN">${i + 2}</span><span class="ln"></span></div>`;
      h += `<div class="pfL"><span class="pfN">${n + 2}</span><span class="pfS">∴</span><span class="ln"></span></div></div>`;
    } else {
      h += wls(n + 3);
    }
    return h;
  }
  /* the rest of a property's (or a test's) proof, after the congruence: the steps and their reasons */
  const chainKey = (D, pf) => (pf.chain || []).filter(c => !c.sent || c.ans).map(c => `${D.B(c.h)}${c.r ? ` (${D.B(D.RSN[c.r].w(c.p || {}))})` : c.rr ? ` (${c.rr.join("; ")})` : ""}`).join("<br>");
  /* ---------- the frame ---------- */
  function startPage(c){
    const URLP = new URLSearchParams(location.search);
    function fitAll(){
      document.querySelectorAll("#out .qCard").forEach(cardEl => {
        const lim = cardEl.getBoundingClientRect().right - 4;
        cardEl.querySelectorAll(".ptAns, .mrow, .keyAns, .mcP, .chP, .rBank, .pfL, .pfBox .wl").forEach(el => {
          let g = 0;
          const over = () => el.getBoundingClientRect().right > lim || el.scrollWidth > el.clientWidth + 1;
          while(g++ < 12 && over()) el.style.fontSize = (parseFloat(getComputedStyle(el).fontSize) * .92) + "px";
        });
      });
    }
    const PAGE = WSFrame({
      title:c.title,
      paperTitle:(o, key) => c.paper + (key ? " — ANSWERS" : ""),
      code:c.code,
      levels:c.levels, defaultLevels:["sweet", "mild"], types:c.types,
      readOpts:o => Object.assign(o, { space:document.getElementById("spaceSel").value }),
      beforeBuild:o => { OPTS = o; },
      redraw:["spaceSel"],
      example:c.example,
      after:o => { OPTS = o; fitAll(); },
      yourTurn:c.yourTurn,
      reset:() => { document.getElementById("spaceSel").value = "fade"; }
    });
    /* a link can preset the paper: ?levels=sweet,mild&types=A,B,C&key=1 */
    (() => {
      let ch = false;
      if(URLP.get("levels")){ const ls = URLP.get("levels").split(","); c.levels.forEach(l => { document.getElementById("lv" + l.k).checked = ls.includes(l.k); }); ch = true; }
      if(URLP.get("types")){ const ts = URLP.get("types").split(","); c.types.forEach(T => { const on = ts.includes(T.k); document.getElementById("k" + T.k).checked = on; document.getElementById("opt" + T.k).classList.toggle("on", on); if(on && !(parseInt(document.getElementById("n" + T.k).value, 10) > 0)) document.getElementById("n" + T.k).value = T.n; }); ch = true; }
      if(URLP.get("key") === "1"){ document.getElementById("keyToggle").checked = true; ch = true; }
      if(ch){ PAGE.refreshNA && PAGE.refreshNA(); PAGE.generate(true); }
    })();
    window.__WS__ = Object.assign(PAGE, { TYPES:c.types, ENG, setOpts:o => { OPTS = Object.assign({}, OPTS, o); } }, c.api || {});
    return PAGE;
  }
  const mk = fn => (level, i, n, opts, used) => fn(level, i, opts, used);
  const LV_ = ex => [
    { k:"sweet",  name:"Sweet",  ex:ex[0], cls:"sweet",  col:"#16a34a" },
    { k:"mild",   name:"Mild",   ex:ex[1], cls:"mild",   col:"#d97706" },
    { k:"medium", name:"Medium", ex:ex[2], cls:"medium", col:"#ea580c" },
    { k:"spicy",  name:"Spicy",  ex:ex[3], cls:"spicy",  col:"#dc2626" }
  ];
  const two = o => o.density === "roomy" ? 1 : 2;
  const at = (L, i, list) => list[i % list.length];
  /* =====================================================================
     DEFINITIONS, PROPERTIES AND TESTS — the paper's sections
     (tools/geo-c-quiz/ws/dpt.js). The order is the teaching tool's tabs:
     which is the definition (A), the family tree to fill in (B), always,
     sometimes or never (C), prove a property (D), is it a test? (E),
     prove a test (F), use what's proven (G), name the shape (H), spot the
     mistake (I, off) and fluency (J, off). The definitions are the
     inclusive ones (a square is a rectangle and a rhombus, a rhombus is a
     kite and a parallelogram, a parallelogram is a trapezium).
     ===================================================================== */
  RSN = k => cap(DPT().B(RS_DPT(k)));
  const NMs = nm => DPT().NAME[nm] || nm;
  const circW = ws => ws.map(w => `<span class="cw">${w}</span>`).join(`<span class="cwo">or</span>`);
  /* ---------- A: which is the definition? (written from Medium) ---------- */
  function wDef(level, i, o, used){
    const it = freshIt(used, () => ptDef(level === "spicy" || level === "medium" ? "mild" : level));
    if(!it) return null;
    const nm = it.mq && it.mq.shape, D = DPT(), L = LVI[level];
    if(L >= 2 && nm){
      return { it, side:true, ask:`Write the definition of ${anD(nm)}: the least we need to say to be sure it is ${anD(nm)}. Then name one property of every ${NMs(nm)} (true of every one, but not part of the definition).`,
        fig:mmPic(it.pic, PIC() * .8, 36), ans:() => PLINE(`${cap(anD(nm))} is`) + PLINE("A property:"),
        key:`${cap(anD(nm))} is <b>${D.SH[nm].defT}</b>.`, why:`A property: ${andJ((D.SH[nm].props || []).slice(0, 2).map(k => D.PROP[k] ? D.PROP[k].t : "").filter(Boolean))} (each needs a proof).` };
    }
    return fromItem(it, { maxH:34 }, level);
  }
  /* ---------- B: the family tree, to fill in ---------- */
  const TREE_N = ["quadrilateral", "trapezium", "kite", "parallelogram", "rectangle", "rhombus", "square"];
  function treeSVG(fill, key){
    const T = DPT().TREE.quad, W = 120, H = 92, bw = 30, bh = 9.5;
    const P = nm => { const n = T.nodes[nm]; return [8 + n[0] * (W - 16), 6 + n[1] * (H - 12)]; };
    let s = `<svg class="pcPic treeP" viewBox="0 0 ${W} ${H}" width="${W}mm" height="${H}mm" role="img" aria-label="The family tree of quadrilaterals">`;
    T.edges.forEach(([a, b]) => { const p = P(a), q = P(b); s += `<line x1="${p[0]}" y1="${p[1] + bh / 2}" x2="${q[0]}" y2="${q[1] - bh / 2}" stroke="#64748b" stroke-width=".5" marker-end="url(#trA)"/>`; });
    s += `<defs><marker id="trA" viewBox="0 0 6 6" refX="5.5" refY="3" markerWidth="3.2" markerHeight="3.2" orient="auto"><path d="M0,0 L6,3 L0,6 z" fill="#64748b"/></marker></defs>`;
    TREE_N.forEach(nm => {
      const p = P(nm), shown = fill.includes(nm) || key;
      s += `<rect x="${(p[0] - bw / 2).toFixed(1)}" y="${(p[1] - bh / 2).toFixed(1)}" width="${bw}" height="${bh}" rx="2" fill="#fff" stroke="${shown && !fill.includes(nm) ? "#15803d" : "#334155"}" stroke-width=".45"/>`;
      if(shown) s += `<text class="ui" x="${p[0]}" y="${(p[1] + 1.4).toFixed(1)}" text-anchor="middle" font-size="3.9" fill="${fill.includes(nm) ? "#111827" : "#15803d"}">${cap(T.nodes[nm][2].toLowerCase())}</text>`;
    });
    return s + `</svg>`;
  }
  function wTree(level, i, o, used){
    const L = LVI[level], D = DPT();
    const fill = L === 0 ? ["quadrilateral", "parallelogram", "square"] : L === 1 ? ["quadrilateral", "square"] : ["quadrilateral"];
    const left = TREE_N.filter(x => !fill.includes(x));
    const bank = L <= 1 ? `<div class="rBank ind"><span class="rbH">Word bank:</span> ${shuffle(left).map(x => `<span class="rbI">${cap(NMs(x))}</span>`).join("")}</div>` : "";
    /* two questions the tree answers */
    const Qs = shuffle([["square", "rhombus"], ["rhombus", "kite"], ["rectangle", "trapezium"], ["square", "kite"], ["rhombus", "rectangle"], ["kite", "parallelogram"], ["parallelogram", "rhombus"], ["trapezium", "parallelogram"]]).slice(0, L >= 2 ? 3 : 2);
    const yes = ([x, y]) => D.ancestors(x).has(y);
    const qRow = (q, key) => `<div class="ptAns ind"><span class="wt">Is every ${NMs(q[0])} ${anD(q[1])}?</span> ${key ? `<b>${yes(q) ? "Yes" : "No"}</b>${yes(q) ? `: ${NMs(q[1])} is above ${NMs(q[0])}.` : `: some ${NMs(q[0])}s are not.`}` : circW(["Yes", "No"])}</div>`;
    return { it:{ q:"tree" + i + Qs.join() }, side:true, full:true, cc:"wsTree",
      ask:`Fill in the family tree of quadrilaterals. An arrow goes from a shape to a special kind of it (every square is a rhombus, so an arrow goes from rhombus to square).`,
      fig:treeSVG(fill, false), figKey:treeSVG(fill, true),
      body:bank, bodyKey:"", ans:() => Qs.map(q => qRow(q)).join("") + (L >= 2 ? PLINE("Why is a rhombus a kite?") : ""),
      key:Qs.map(q => qRow(q, true)).join(""), why:L >= 2 ? `A rhombus has all sides equal, so it has two pairs of adjacent sides equal: it fits the definition of a kite.` : "" };
  }
  /* ---------- C: always, sometimes or never ---------- */
  function wAsn(level, i, o, used){
    const L = LVI[level], n = L === 0 ? 4 : 5;
    const pool = shuffle(asnPool(level)), pickd = [], seen = new Set();
    const want = L === 0 ? [0, 1, 0, 1] : [0, 1, 2, 1, 0];
    want.forEach(a => { const c = pool.find(x => x.ans === a && !seen.has(x.t) && !used.has("C" + x.t)) || pool.find(x => !seen.has(x.t)); if(c){ seen.add(c.t); used.add("C" + c.t); pickd.push(c); } });
    const AN = ["Always", "Sometimes", "Never"];
    const row = (c, j, key) => `<tr><td class="tq">${"abcdef"[j]}) ${c.t}</td><td class="ta">${key ? `<b>${AN[c.ans]}</b>` : `<span class="asn">A&ensp;S&ensp;N</span>`}</td>${L >= 2 ? `<td class="tw">${key ? c.why : ""}</td>` : ""}</tr>`;
    const tbl = key => `<table class="tblP asnT ind"><tr><th>Statement</th><th>Circle: always, sometimes or never</th>${L >= 2 ? "<th>Why (a sketch may help)</th>" : ""}</tr>${pickd.map((c, j) => row(c, j, key)).join("")}</table>`;
    return { it:{ q:"asn" + pickd.map(c => c.t).join() }, side:false, full:true, ask:`Always, sometimes or never? Circle A, S or N.${L >= 2 ? " Then say why." : ""}`,
      fig:"", body:tbl(false), bodyKey:tbl(true), ans:() => "", key:"", why:L < 2 ? pickd.map((c, j) => `${"abcdef"[j]}) ${c.why}`).join(" ") : "" };
  }
  /* ---------- D: prove a property; F: prove a test ---------- */
  function proofCard(level, src, pf, P, proving, given, finishAt){
    const D = DPT(), L = LVI[level];
    const cons = pf.cons && pf.cons.h ? ` ${D.B(pf.cons.h)}.` : "";
    const finish = L >= finishAt && (pf.chain || []).some(c => c.r);
    const ask = `<div class="qGiven"><b>Proving:</b> ${proving}</div>${given}${cons} First, prove that ${D.nameHTML(P.T1s, P.T2s, "≡")}.${finish ? " Then finish the proof, with a reason for every step." : ""}`;
    const extraR = shuffle(["looks", "vert", "alt", "com", "iso"].filter(k => !P.facts.some(f => f.r === k))).slice(0, 2).map(RSN);
    const pic = pf.cons ? (ePic("dpt", src, "cons", { aria:"The figure for the proof, with the line we draw" }) || src.pic) : src.pic;
    return { it:{ q:ask }, side:true, cc:"wsProof", ask, fig:mmPic(pic, PIC(), 50),
      ans:Lx => proofFrame(D, P, Lx, { extraR }) + (finish ? `<div class="hintP ind">Then:</div>` + wls(Lx >= 3 ? 3 : 2) : ""),
      key:proofRowsD(P) + (finish ? `<div class="keyAns chainK">${chainKey(D, pf)}</div>` : ""), why:"" };
  }
  function wProp(level, i, o, used){
    for(let t = 0; t < 12; t++){
      const id = pick(PROP_LV[level] || PROP_LV.mild.concat(["rectPar", "rhomPar"]));
      if(used.has("D" + id) && t < 8) continue;
      const { pf, P, src, title } = propSrc(id); if(!P) continue;
      used.add("D" + id);
      return proofCard(level, src, pf, P, `${title.charAt(0).toLowerCase() + title.slice(1)}.`, `${pf.given.map(g => DPT().B(g)).join(". ")}.`, 1);
    }
    return null;
  }
  function wTproof(level, i, o, used){
    for(let t = 0; t < 12; t++){
      const id = pick(TPROOF_LV.medium.filter(x => level === "spicy" || x !== "isoConv"));
      if(used.has("F" + id) && t < 8) continue;
      const { T, pf, P, src } = testSrc(id); if(!P) continue;
      used.add("F" + id);
      return proofCard(level, src, pf, P, testSentenceD(T), `We are told ${DPT().B(pf.given[0]).replace(/^./, c => c.toLowerCase())}.`, 1);
    }
    return null;
  }
  /* ---------- E: is it a test? (true, or sketch a shape that breaks it) ---------- */
  function wIsTest(level, i, o, used){
    const D = DPT(), L = LVI[level];
    const pool = D.TESTS5.filter(T => (L >= 1 || !T.tri) && !used.has("E" + T.id));
    const want = i % 2 === 0 ? false : true;
    const T = pick(pool.filter(x => x.truth === want)) || pick(pool);
    if(!T) return null;
    used.add("E" + T.id);
    const then = NMs(T.then), an = anW(then);
    const src = dSrc({ tab:3, test:T }, { pf:T.truth ? D.testProof(T.id) : null });
    src.P = src.pf ? D.congProblem(src.pf) : null;
    const pic = ePic("dpt", src, "card", { aria:"The shape, with the test's conditions marked" });
    const ask = `${T.tri ? "A triangle has two angles equal" : `A quadrilateral: ${ifText(T)}`}. Is it always ${an}? If not, sketch one that isn't, and name it.`;
    return { it:{ q:"E" + T.id }, side:true, ask, fig:L <= 1 ? mmPic(pic, PIC() * .8, 36) : "",
      ans:() => `<div class="ptAns ind"><span class="wt">Always ${an}?</span> ${circW(["Yes: a test", "No"])}</div><div class="drawBox ind sk"></div>` + PLINE("If not, it is"),
      key:T.truth ? `<b>Yes: it is a test.</b> However the corners move, it stays ${an}.` : `<b>No.</b> It can be ${T.ce.nm}.`,
      why:T.truth ? `It can be proved with congruent triangles, so it is true for every one.` : `${T.ce.why} One counterexample is enough to show it is not a test.` };
  }
  /* ---------- G: use what's proven ---------- */
  function wUse(level, i, o, used){
    const it = freshIt(used, () => ptUse(level));
    return fromItem(it, { maxH:44 }, level);
  }
  /* ---------- H: name the shape (written from Medium) ---------- */
  function wName(level, i, o, used){
    const it = freshIt(used, () => ttName(level));
    return fromItem(it, { writeAt:2, writeW:"It is a", why:LVI[level] >= 2, maxH:40 }, level);
  }
  /* ---------- I: spot the mistake ---------- */
  function wMis(level, i, o, used){
    const pool = shuffle(asnPool(level === "sweet" ? "mild" : level).filter(c => c.ans > 0 && !used.has("I" + c.t)));
    const c = pool[0]; if(!c) return null;
    used.add("I" + c.t);
    const who = pick(["Sam", "Mia", "Leo", "Ava", "Kai", "Zara", "Noah", "Isla", "Ravi", "Hana"]);
    const said = c.t.replace(/^(.)/, m => m.toLowerCase()).replace(/\.$/, "");
    const claim = c.kind === "tree" ? `Every ${said.replace(/^an? /, "")}` : said.replace(/^in /, "In ");
    return { it:{ q:"I" + c.t }, side:false, ask:`${who} says: “${cap(claim)}.” Explain why ${who} is wrong. A sketch may help.`,
      fig:"", ans:() => `<div class="drawBox ind sk"></div>` + wls(2), key:c.ans === 1 ? "Only sometimes." : "Never.", why:c.why };
  }
  /* ---------- J: fluency: the definitions ---------- */
  const DEF_J = ["trapezium", "parallelogram", "rectangle", "rhombus", "square", "kite", "isosceles", "equilateral"];
  function wFlu(level, i){
    const D = DPT(), parts = shuffle(DEF_J).slice(0, 6);
    const lead = nm => nm === "isosceles" || nm === "equilateral" ? `${cap(anD(nm))} triangle is` : `${cap(anD(nm))} is`;
    const row = (nm, j, key) => `<div class="fPart"><span class="dL">${"abcdef"[j]})</span><span class="fQ">${lead(nm)}</span>${key ? `<b class="dA">${D.SH[nm].defT}</b>` : `<span class="ln"></span>`}</div>`;
    return { it:{ q:"fluJ" + i + parts.join() }, cc:"drl", side:false, ask:"Write each definition: the least we need to say.",
      fig:"", body:`<div class="fGrid one ind">${parts.map((p, j) => row(p, j)).join("")}</div>`, bodyKey:`<div class="fGrid one ind">${parts.map((p, j) => row(p, j, true)).join("")}</div>`, ans:() => "", key:"", why:"" };
  }
  const TYPES = [
    { k:"A", col:"#0d9488", bg:"#f0fdfa", n:2, title:"Which is the definition?",
      desc:"A definition is the least we need to say to be sure of a shape. Circle it at Sweet and Mild; write it, and a property, from Medium.",
      ex:() => `a rhombus: a quadrilateral with all sides equal`, head:() => "Which is the definition?", cols:two, make:mk(wDef), card },
    { k:"B", col:"#0f766e", bg:"#ecfeff", n:1, title:"The family tree",
      desc:"The family tree of quadrilaterals to fill in (a word bank at Sweet and Mild, fewer boxes filled as the level rises), then questions it answers: is every square a rhombus? is every rhombus a kite?",
      ex:() => `square below rectangle and rhombus`, head:() => "Fill in the family tree.", cols:() => 1, span:() => 9, make:mk(wTree), card },
    { k:"C", col:"#047857", bg:"#ecfdf5", n:1, title:"Always, sometimes or never",
      desc:"Statements about the shapes and their properties to judge: always, sometimes or never (with why from Medium).",
      ex:() => `a rectangle is a square: sometimes`, head:() => "Always, sometimes or never?", cols:() => 1, span:() => 9, make:mk(wAsn), card },
    { k:"D", col:"#0369a1", bg:"#f0f9ff", n:1, title:"Prove a property",
      desc:"Isosceles base angles, the parallelogram's sides, angles and diagonals, the rectangle's and rhombus's diagonals, the kite: the congruence part in the NSW layout (frames fading Sweet to Spicy), then the rest of the proof from Mild.",
      ex:() => `△ABM ≡ △ADM (SSS), so the diagonals are perpendicular`, head:() => "Prove the property.", cols:() => 1, span:() => 9, make:mk(wProp), card },
    { k:"E", col:"#7c3aed", bg:"#faf5ff", n:2, title:"Is it a test?",
      desc:"A test is a converse: if a quadrilateral has these, is it always that shape? True, or sketch a shape that breaks it and name it (equal diagonals make a rectangle? no: an isosceles trapezium).",
      ex:() => `diagonals equal → rectangle? No: an isosceles trapezium`, head:() => "Is it always that shape?", cols:two, make:mk(wIsTest), card },
    { k:"F", col:"#9333ea", bg:"#faf5ff", n:1, title:"Prove a test",
      desc:"Prove a true test with congruent triangles: both pairs of opposite sides equal make a parallelogram, the diagonals bisecting each other, a parallelogram with a right angle or equal diagonals, a rhombus from a parallelogram.",
      ex:() => `AM = CM, BM = DM: △AMB ≡ △CMD (SAS)`, head:() => "Prove the test.", cols:() => 1, span:() => 9, make:mk(wTproof), card },
    { k:"G", col:"#db2777", bg:"#fdf2f8", n:2, title:"Use what's proven",
      desc:"Find angles and lengths in parallelograms, rectangles, rhombuses, kites, trapeziums and isosceles triangles, with the reason for every step (a reason bank at Sweet and Mild).",
      ex:() => `∠C = 70° (opposite angles of a parallelogram are equal)`, head:() => "Find each one, with a reason.", cols:two, make:mk(wUse), card },
    { k:"H", col:"#be123c", bg:"#fff1f2", n:2, title:"Name the shape",
      desc:"What we know about a quadrilateral (its sides, angles or diagonals): the most special name we can be sure of. Circled at Sweet and Mild; written with the reason from Medium.",
      ex:() => `diagonals bisect each other and are equal: a rectangle`, head:() => "Name the shape.", cols:two, make:mk(wName), card },
    { k:"I", col:"#dc2626", bg:"#fef2f2", n:2, off:true, tag:"extra", tagCls:"extra", title:"Spot the mistake",
      desc:"A claim about the shapes that is only sometimes true, or never: explain why it is wrong (a sketch may help).",
      ex:() => `"every rhombus is a square": only sometimes`, head:() => "Explain the mistake.", cols:two, make:mk(wMis), card },
    { k:"J", col:"#334155", bg:"#f8fafc", n:1, off:true, tag:"extra", tagCls:"extra", title:"Fluency",
      desc:"Six definitions to write, the least we need to say.",
      ex:() => `a kite: two pairs of adjacent sides equal`, head:() => "Write the definitions.", cols:() => 1, make:mk(wFlu), card }
  ];
  function example(){
    const W = t => `<span class="w">${t}</span>`;
    return `<div class="exStrip"><div class="exBody"><div class="exHead">Worked example — <span style="text-transform:none;letter-spacing:0">a rhombus.</span></div>`
      + `<div class="exLine"><span class="k">DEFINITION</span>${W("A rhombus is ")}<span class="nw">a quadrilateral with all sides equal</span>${W(": the least we need to say.")}</div>`
      + `<div class="exLine"><span class="k">PROPERTY</span>${W("Its diagonals are perpendicular and bisect its angles: true of every rhombus, proved with congruent triangles.")}</div>`
      + `<div class="exLine"><span class="k">TEST</span>${W("If a parallelogram has two adjacent sides equal, it is a rhombus: a converse, also proved.")}</div></div></div>`;
  }
  startPage({ title:"Definitions, Properties and Tests", paper:"Definitions, Properties and Tests", code:"Stage 5 · MA5-GEO-P-02",
    types:TYPES, levels:LV_(["one shape at a time, word and reason banks, frames", "always, sometimes or never, the diagonals, half-written lines", "tests to judge, counterexamples, chains of reasons", "no frames, name the shape, a reason for every step"]), example,
    yourTurn:n => [
      `Write a statement about quadrilaterals that is sometimes true. Sketch one shape where it is true and one where it isn't.`,
      `Equal diagonals do not make a rectangle. Sketch a quadrilateral with equal diagonals that is not a rectangle, and name it.`,
      `Why is a square a rhombus, but a rhombus not always a square? Use the definitions.`,
      `Write a test for a rectangle, and explain why it is enough to be sure.`,
      `Choose a property of a kite and write how you would prove it.`
    ][n % 5],
    api:{ wDef, wTree, wAsn, wProp, wIsTest, wTproof, wUse, wName, wMis, wFlu, treeSVG } });
