  /* =====================================================================
     ANGLES IN POLYGONS — THE WORKSHEET'S BANK (built file: do not edit)
     Written by tools/geo-b-quiz/build.py: the teaching tools' engines, cut from their tool-shell
     sources and wrapped (ENG.etb, ENG.ss, ENG.awr); pics.js; the quizzes' question makers; then
     ws/common.js and the paper's own makers. Change a tool's maths or these files, then re-run
     build.py and tools/worksheet-frame/rebuild.py . angles-in-polygons
     ===================================================================== */
const TIPFIX = { arcs:s => s.replace(/\s*Drag (each|the) pencil round\./g, "") };
function hideFor(k, s){
  const i = k.indexOf(":"), kind = i < 0 ? k : k.slice(0, i), id = i < 0 ? "" : k.slice(i + 1);
  if(kind === "tip" && TIPFIX[id] && typeof s === "string") s = TIPFIX[id](s);
  const it = MQ; if(!it || it.settled) return s;
  const m = it.mask || {};
  if(m[kind] && m[kind][id] != null) return m[kind][id];
  if(kind === "tip" && it.tipSwap && typeof s === "string") it.tipSwap.forEach(([a, b]) => { s = s.split(a).join(b); });
  if(kind === "v" && it.maskV && it.maskV.includes(id)) return "?";
  if(kind === "tip" && it.hideNums && it.hideNums.length && typeof s === "string"){
    let t = s;
    it.hideNums.forEach(n => { const re = new RegExp("((?:=|≈|\\bis|\\bat|\\bbe|\\babout|\\bmake|\\bso)\\s*(?:<[^>]*>\\s*)*)" + String(n).replace(/[.$]/g, "\\$&").replace(/−/g, "[−-]") + "(?!\\d|\\.\\d)", "g"); t = t.replace(re, "$1?"); });
    return t;
  }
  return s;
}
  const HOOK = { $:() => null, hide:hideFor, redraw:() => {} };
const ENG = {};
ENG.awr = (function(HOOK){
  "use strict";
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
     MATHS (DOM-free): the geometry core (figures, enlargements, turns and flips, matching corners),
     the pictures, the lattice shapes, the plans, and the questions. Later tools in the series
     (Properties of Geometrical Figures) copy the geometry core; a quiz or worksheet can cut this section.
     Model points are [x, y] with y up. A figure is a list of corners in order round the figure.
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
  const calcShow = f => Number(f.toPrecision(10)).toString().replace("-", MINUS);
  const numKeys = v => String(v).split("").map(c => c === "." ? "dot" : c);
  const KEYCAP = { sqrt:["√"], sq:["x²"], cube:["x³"], shift:["SHIFT", "sh"], add:["+"], sub:["−"], mul:["×"], div:["÷"], eq:["=", "eq"], dot:["·", "d"], po:["("], pc:[")"], frac:["a/b"] };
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
  const enlarge = (p, O, k) => add2(O, mul2(sub2(p, O), k));
  /* is p strictly inside the polygon P? */
  function inPoly(p, P){
    let c = false;
    for(let i = 0, j = P.length - 1; i < P.length; j = i++){
      const a = P[i], b = P[j];
      if(((a[1] > p[1]) !== (b[1] > p[1])) && (p[0] < (b[0] - a[0]) * (p[1] - a[1]) / (b[1] - a[1] + 1e-12) + a[0])) c = !c;
    }
    if(!c) return false;
    for(let i = 0; i < P.length; i++){ const a = P[i], b = P[(i + 1) % P.length]; if(Math.abs(cross2(sub2(b, a), sub2(p, a))) < 1e-9 && dot2(sub2(p, a), sub2(p, b)) <= 1e-9) return false; }
    return true;
  }
  /* the matching: corner i of P goes to corner map[i] of Q. Similar if the angles match and every
     side is multiplied by the same number. Returns the scale factor, or null. */
  function simK(P, Q, map){
    const n = P.length, aP = anglesOf(P), aQ = anglesOf(Q);
    let k = null;
    for(let i = 0; i < n; i++){
      if(Math.abs(aP[i] - aQ[map[i]]) > 1e-6) return null;
      const j = (i + 1) % n, lp = dist(P[i], P[j]), lq = dist(Q[map[i]], Q[map[j]]);
      if(lp < 1e-9) return null;
      const kk = lq / lp;
      if(k == null) k = kk; else if(Math.abs(kk - k) > 1e-6 * Math.max(1, k)) return null;
    }
    return k;
  }
  /* every matching that goes round the figures in order (turned, or turned and flipped) */
  function maps(n){
    const out = [];
    for(let s = 0; s < n; s++){ out.push([...Array(n)].map((_, i) => (s + i) % n)); out.push([...Array(n)].map((_, i) => (s - i + n) % n)); }
    return out;
  }
  function findMatch(P, Q){ for(const m of maps(P.length)){ const k = simK(P, Q, m); if(k != null) return { map:m, k }; } return null; }

  /* ---------------- scale factors: a fraction n/d, kept exact ---------------- */
  const RAT = (n, d) => { d = d || 1; const g = gcd(n, d) || 1; return { n:n / g, d:d / g, v:n / d }; };
  /* a terminating decimal is shown as a decimal, anything else as a fraction */
  const termin = d => { while(d % 2 === 0) d /= 2; while(d % 5 === 0) d /= 5; return d === 1; };
  const kText = k => k.d === 1 ? String(k.n) : termin(k.d) ? vs(k.v) : `${k.n}/${k.d}`;
  /* a length that may be a fraction of a whole number of units: shown as a number, or (if it recurs) a fraction */
  const lenText = (v, d) => isInt(v * 100) ? vs(v) : (d ? `${Math.round(v * d)}/${d}` : fx(v, 2));

  /* =====================================================================
     MATHS FOR THIS TOOL (DOM-free): polygons with whole-number angles, walking round them,
     regular polygons, and the Reason it out figures with their chains of reasoning.
     A quiz or worksheet can cut this section (it uses only the geometry core above).
     ===================================================================== */
  const PNAME = { 3:"triangle", 4:"quadrilateral", 5:"pentagon", 6:"hexagon", 7:"heptagon", 8:"octagon", 9:"nonagon", 10:"decagon", 12:"dodecagon" };
  const polyName = n => PNAME[n] || `${n}-sided polygon`;
  const aPoly = n => (/^[aeiou]/.test(polyName(n)) || n === 11 || n === 18 ? "an " : "a ") + polyName(n);
  const LET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  const angSum = n => (n - 2) * 180;
  const dirV = a => [cosD(a), sinD(a)];
  const hdg = v => Math.atan2(v[1], v[0]) / D2R;
  const angN = a => { a %= 360; if(a > 180) a -= 360; if(a <= -180) a += 360; return a; };
  const bb2 = pts => { const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]); return { x0:Math.min(...xs), x1:Math.max(...xs), y0:Math.min(...ys), y1:Math.max(...ys) }; };
  /* round each value to a whole number so that the whole numbers still add to the total (largest remainders) */
  function roundTo(vals, total){
    const fl = vals.map(v => Math.floor(v + 1e-9));
    let rem = Math.round(total - fl.reduce((s, v) => s + v, 0));
    const ord = vals.map((v, i) => [v - Math.floor(v + 1e-9), i]).sort((a, b) => b[0] - a[0]);
    for(let j = 0; rem > 0 && j < ord.length; j++, rem--) fl[ord[j][1]]++;
    for(let j = ord.length - 1; rem < 0 && j >= 0; j--, rem++) fl[ord[j][1]]--;
    return fl;
  }
  /* the angles of a convex polygon (corners anticlockwise), as shown: whole degrees, the exterior angles
     adding to exactly 360° and each interior angle = 180° − its exterior angle (so they add to (n − 2) × 180°) */
  function shownAngles(P){
    const ext = roundTo(anglesOf(P).map(a => 180 - a), 360);
    return { ext, int:ext.map(e => 180 - e) };
  }
  /* is the polygon (anticlockwise) convex, with no corner too sharp or too flat and no side too short? */
  function convexOK(P, o){
    o = o || {};
    const n = P.length; if(n < 3) return false;
    if(sArea(P) <= 0) return false;
    const minA = o.minA || 14, maxA = o.maxA || 174, minL = o.minL || .12;
    const a = anglesOf(P);
    for(let i = 0; i < n; i++){
      const v1 = sub2(P[(i + 1) % n], P[i]), v2 = sub2(P[(i + 2) % n], P[(i + 1) % n]);
      if(cross2(v1, v2) <= 0) return false;
      if(a[i] < minA || a[i] > maxA) return false;
      if(dist(P[i], P[(i + 1) % n]) < minL) return false;
    }
    let tot = 0; for(let i = 0; i < n; i++){ const v1 = sub2(P[(i + 1) % n], P[i]), v2 = sub2(P[(i + 2) % n], P[(i + 1) % n]); tot += Math.atan2(cross2(v1, v2), dot2(v1, v2)); }
    return Math.abs(tot - 2 * Math.PI) < 1e-6;
  }
  /* a convex polygon with whole-number angles: exterior angles e (adding to 360°) give the directions of the
     sides; the lengths are chosen, the last two solved so the polygon closes. Corner 0 is at the bottom left,
     side 0 runs along the bottom, and the corners go anticlockwise. */
  function angRange(n){
    const bi = 180 - 360 / n;
    if(n === 3) return [34, 104];
    if(n === 4) return [52, 132];
    return [Math.max(60, Math.round(bi - 42)), Math.min(168, Math.round(bi + 32))];
  }
  function polyGen(n, o){
    o = o || {};
    const base = 360 / n, [aLo, aHi] = o.rng || angRange(n), eLo = 180 - aHi, eHi = 180 - aLo;
    for(let t = 0; t < 900; t++){
      const e = Array(n).fill(Math.floor(base)); let r = 360 - e.reduce((s, v) => s + v, 0);
      for(let i = 0; r > 0; i = (i + 1) % n, r--) e[i]++;
      for(let m = 0; m < n * 5; m++){
        const i = rnd(0, n - 1), j = rnd(0, n - 1); if(i === j) continue;
        const d = rnd(1, Math.max(3, Math.round(base * .55)));
        if(e[i] - d >= eLo && e[j] + d <= eHi){ e[i] -= d; e[j] += d; }
      }
      if(e.some(v => v < eLo || v > eHi)) continue;
      if(o.distinct && new Set(e).size < Math.min(n, 4)) continue;
      const s = o.s != null ? o.s : rnd(-9, 9);
      const th = [s]; for(let i = 1; i < n; i++) th.push(th[i - 1] + e[i]);
      const L = th.map(() => .72 + Math.random() * .56);
      let sx = 0, sy = 0; for(let i = 0; i < n - 2; i++){ sx += L[i] * cosD(th[i]); sy += L[i] * sinD(th[i]); }
      const a = dirV(th[n - 2]), b = dirV(th[n - 1]), det = a[0] * b[1] - a[1] * b[0];
      if(Math.abs(det) < 1e-6) continue;
      L[n - 2] = (-sx * b[1] + sy * b[0]) / det; L[n - 1] = (-a[0] * sy + a[1] * sx) / det;
      const mn = Math.min(...L), mx = Math.max(...L);
      if(!(mn > .4) || mx / mn > (n === 3 ? 2.8 : 2.4)) continue;
      const P = [[0, 0]]; for(let i = 0; i < n - 1; i++) P.push(add2(P[i], mul2(dirV(th[i]), L[i])));
      const bb = bb2(P), w = bb.x1 - bb.x0, h = bb.y1 - bb.y0;
      if(w / h > (o.wide || 2.1) || h / w > (o.tall || 1.35)) continue;
      /* side 0 must be the bottom of the figure (the walk starts on it) */
      if(P[0][1] > bb.y0 + h * .18 || P[1][1] > bb.y0 + h * .18) continue;
      const sc = 4 / Math.max(w, h), c = [(bb.x0 + bb.x1) / 2, (bb.y0 + bb.y1) / 2];
      const Q = P.map(p => mul2(sub2(p, c), sc));
      return { P:Q, ang:e.map(v => 180 - v), ext:e, th };
    }
    return null;
  }
  /* a regular polygon of side 1, side 0 along the bottom */
  function regPts(n, side){
    side = side || 1;
    const out = [[0, 0]]; let h = 0;
    for(let i = 1; i < n; i++){ out.push(add2(out[i - 1], mul2(dirV(h), side))); h += 360 / n; }
    const c = cenOf(out);
    return out.map(p => sub2(p, c));
  }
  /* an open walk: m sides of length 1, turning e° to the left after each */
  function openPath(e, m){
    const out = [[0, 0]]; let h = 0;
    for(let i = 0; i < m; i++){ out.push(add2(out[i], dirV(h))); h += e; }
    const bb = bb2(out), c = [(bb.x0 + bb.x1) / 2, (bb.y0 + bb.y1) / 2];
    return out.map(p => sub2(p, c));
  }

  /* ---------------- the walk ----------------
     A plan is a list of legs: walk from a to b (heading h), or turn at a corner from h0 to h1.
     Walking takes 55% of the time (shared by length), turning 45% (shared by angle). */
  function walkPlan(pts, ext, o){
    o = o || {};
    const n = pts.length, closed = o.closed !== false, legs = [];
    const start = o.corner ? pts[0] : mid(pts[0], pts[1]);
    let h = hdg(sub2(pts[1], pts[0])), pos = start;
    const sides = closed ? n : n - 1;
    for(let i = 1; i <= sides; i++){
      const to = pts[i % n];
      legs.push({ k:"w", a:pos, b:to, h, len:dist(pos, to), side:i - 1 });
      /* the turn at this corner: to the direction of the next side (worked out from the corners, so it is exact) */
      const nx = closed ? pts[(i + 1) % n] : i < sides ? pts[i + 1] : null;
      const e = nx ? angN(hdg(sub2(nx, to)) - hdg(sub2(to, pts[(i + n - 1) % n]))) : o.lastTurn ? o.lastTurn : null;
      if(e != null){ legs.push({ k:"t", at:to, h0:h, h1:h + e, e, c:closed ? i % n : i }); h += e; }
      pos = to;
    }
    if(closed && !o.corner) legs.push({ k:"w", a:pos, b:start, h, len:dist(pos, start), side:0 });
    const totL = legs.filter(l => l.k === "w").reduce((s, l) => s + l.len, 0), totA = legs.filter(l => l.k === "t").reduce((s, l) => s + Math.abs(l.e), 0) || 1;
    let acc = 0;
    legs.forEach(l => { l.t0 = acc; acc += l.k === "w" ? .55 * l.len / totL : .45 * Math.abs(l.e) / totA; l.t1 = acc; });
    legs.forEach(l => { l.t0 /= acc; l.t1 /= acc; });
    return { legs, start, h0:hdg(sub2(pts[1], pts[0])), totA, closed };
  }
  /* where the walker is at time t (0 to 1): position, heading, how far it has turned, which turns are done */
  function walkAt(W, t){
    t = clamp(t, 0, 1);
    let dist0 = 0, turned = 0, done = 0, cur = null;
    for(const l of W.legs){
      if(t >= l.t1){ if(l.k === "w") dist0 += l.len; else { turned += l.e; done++; } continue; }
      const f = l.t1 > l.t0 ? (t - l.t0) / (l.t1 - l.t0) : 1;
      if(l.k === "w") return { p:lerp2(l.a, l.b, f), h:l.h, turned, done, walked:dist0 + l.len * f, cur:null, side:l.side, f };
      return { p:l.at, h:l.h0 + l.e * f, turned:turned + l.e * f, done, walked:dist0, cur:{ c:l.c, f, e:l.e, h0:l.h0 }, side:-1 };
    }
    const last = W.legs[W.legs.length - 1];
    return { p:last.k === "w" ? last.b : last.at, h:last.k === "w" ? last.h : last.h1, turned, done, walked:dist0, cur:null, side:-1, f:1 };
  }

  /* =====================================================================
     THE REASON BANK: the reasons in NSW wording, in one place (the proof builder in a later tool uses the same).
     t = the name (on the choice chips), full = the fact itself, w(p) = how it is written beside a line of working.
     ===================================================================== */
  const RS = {
    line:{ t:"angles on a straight line", full:"Angles on a straight line add to 180°.", w:() => "angles on a straight line" },
    point:{ t:"angles at a point", full:"Angles at a point add to 360°.", w:() => "angles at a point" },
    vert:{ t:"vertically opposite angles", full:"Vertically opposite angles are equal.", w:() => "vertically opposite angles" },
    alt:{ t:"alternate angles", full:"Alternate angles on parallel lines are equal.", w:p => `alternate angles, ${p.par}` },
    corr:{ t:"corresponding angles", full:"Corresponding angles on parallel lines are equal.", w:p => `corresponding angles, ${p.par}` },
    coint:{ t:"co-interior angles", full:"Co-interior angles on parallel lines add to 180°.", w:p => `co-interior angles, ${p.par}` },
    tri:{ t:"angle sum of a triangle", full:"The angles of a triangle add to 180°.", w:p => `angle sum of △${p.tri}` },
    quad:{ t:"angle sum of a quadrilateral", full:"The angles of a quadrilateral add to 360°.", w:p => `angle sum of quadrilateral ${p.quad}` },
    poly:{ t:"angle sum of a polygon", full:"The angles of an n-sided polygon add to (n − 2) × 180°.", w:p => `angle sum of ${aPoly(p.n)}` },
    ext:{ t:"exterior angles of a polygon", full:"The exterior angles of a convex polygon add to 360°.", w:() => "exterior angle sum of a convex polygon" },
    triExt:{ t:"exterior angle of a triangle", full:"An exterior angle of a triangle equals the sum of the two interior opposite angles.", w:p => `exterior angle of △${p.tri}` },
    iso:{ t:"base angles of an isosceles triangle", full:"The base angles of an isosceles triangle are equal.", w:p => `base angles of isosceles △${p.tri}, ${p.eq}` },
    isoS:{ t:"sides opposite equal angles", full:"In a triangle, the sides opposite equal angles are equal.", w:p => `sides opposite equal angles in △${p.tri}` },
    reg:{ t:"angles of a regular polygon", full:"The angles of a regular polygon are all equal: each is the angle sum ÷ n.", w:p => `angles of a regular ${polyName(p.n)}` },
    sq:{ t:"angles of a square", full:"Each angle of a square is 90°.", w:p => `angle of square ${p.sq}` },
    equi:{ t:"angles of an equilateral triangle", full:"Each angle of an equilateral triangle is 60°.", w:p => `equilateral △${p.tri}` }
  };
  /* the reasons most often confused with each one: the wrong choices on the chips */
  const CONF = { line:["point", "vert", "tri"], point:["line", "vert", "ext"], vert:["line", "alt", "corr"], alt:["corr", "coint", "vert"],
    corr:["alt", "coint", "vert"], coint:["alt", "corr", "line"], tri:["quad", "triExt", "line"], quad:["tri", "poly", "point"],
    poly:["ext", "quad", "reg"], ext:["poly", "point", "line"], triExt:["tri", "line", "iso"], iso:["isoS", "equi", "tri"],
    isoS:["iso", "reg", "equi"], reg:["poly", "ext", "iso"], sq:["reg", "point", "line"], equi:["iso", "reg", "tri"] };
  const reasonText = (r, p) => RS[r].w(p || {});

  /* =====================================================================
     REASON IT OUT: the figures. Each maker returns
       fig = { pts:{A:[x,y]}, lab:[names shown], segs:[[a,b]], par:[[a,b]], tick:[[a,b,n]], ra:[[v,a,b]],
               ang:{ key:{ v, a, b, val, show:"given"|"x"|"find", name } }, len:{ key:{ a, b, h, unk } } }
       chain = [{ k, name, expr, val, r, p, uses:[keys], pre }]
       ask = the question in words; find = the unknowns' names
     Every value is a whole number, and the drawing is made from the angles, so it is to scale.
     ===================================================================== */
  const triFromBase = (L, b, c) => { const t = L * sinD(c) / sinD(b + c); return [t * cosD(b), t * sinD(b)]; };
  const pick2 = (a, n) => shuffle(a).slice(0, n);
  const FAMS = { poly:["poly", "ext", "reg", "two"], tri:["par", "iso", "isoS", "quad"] };
  const FAM_ALL = FAMS.poly.concat(FAMS.tri);
  const FAM_NAME = { poly:"Polygon angle sum", ext:"Exterior angles", reg:"Regular polygon", two:"Two regular polygons", par:"Parallel lines", iso:"Isosceles triangle", isoS:"An unknown side", quad:"Quadrilateral" };
  function figPoly(q){
    const n = q.n, G0 = q.poly, P = G0.P, j = q.j;
    const pts = {}, lab = [];
    P.forEach((p, i) => { pts["P" + i] = p; });
    const avg = P.reduce((s, p, i) => s + dist(p, P[(i + 1) % n]), 0) / n;
    pts.X = add2(P[j], mul2(dirV(G0.th[(j + n - 1) % n]), avg * .5));
    const segs = P.map((p, i) => ["P" + i, "P" + (i + 1) % n]).concat([["P" + j, "X"]]);
    const ang = {};
    P.forEach((p, i) => { ang["i" + i] = { v:"P" + i, a:"P" + (i + n - 1) % n, b:"P" + (i + 1) % n, val:G0.ang[i], show:i === j ? "x" : "given", name:i === j ? "x" : null }; });
    ang.y = { v:"P" + j, a:"X", b:"P" + (j + 1) % n, val:180 - G0.ang[j], show:"x", name:"y" };
    const S0 = angSum(n), others = G0.ang.filter((v, i) => i !== j);
    const chain = [
      { k:"i" + j, name:"x", expr:`${S0}° − (${others.join("° + ")}°)`, val:G0.ang[j], r:"poly", p:{ n }, uses:Object.keys(ang).filter(k => k !== "i" + j && k !== "y"),
        pre:`The angles of ${aPoly(n)} add to (${n} − 2) × 180° = ${S0}°.` },
      { k:"y", name:"y", expr:`180° − ${G0.ang[j]}°`, val:180 - G0.ang[j], r:"line", uses:["i" + j] }
    ];
    return { fig:{ pts, lab, segs, par:[], tick:[], ra:[], ang, len:{}, fill:[P.map((p, i) => "P" + i)] }, chain, ask:"Find x and y.", words:`The figure is ${aPoly(n)}, with one side extended.`, find:["x", "y"] };
  }
  function figExt(q){
    const n = q.n, G0 = q.poly, P = G0.P, j = q.j;
    const pts = {}, avg = P.reduce((s, p, i) => s + dist(p, P[(i + 1) % n]), 0) / n;
    P.forEach((p, i) => { pts["P" + i] = p; pts["X" + i] = add2(p, mul2(dirV(G0.th[(i + n - 1) % n]), avg * .48)); });
    const segs = P.map((p, i) => ["P" + i, "P" + (i + 1) % n]).concat(P.map((p, i) => ["P" + i, "X" + i]));
    const ang = {};
    P.forEach((p, i) => { ang["e" + i] = { v:"P" + i, a:"X" + i, b:"P" + (i + 1) % n, val:G0.ext[i], show:i === j ? "x" : "given", name:i === j ? "a" : null }; });
    ang.b = { v:"P" + j, a:"P" + (j + n - 1) % n, b:"P" + (j + 1) % n, val:G0.ang[j], show:"x", name:"b" };
    const others = G0.ext.filter((v, i) => i !== j);
    const chain = [
      { k:"e" + j, name:"a", expr:`360° − (${others.join("° + ")}°)`, val:G0.ext[j], r:"ext", uses:Object.keys(ang).filter(k => /^e/.test(k) && k !== "e" + j) },
      { k:"b", name:"b", expr:`180° − ${G0.ext[j]}°`, val:G0.ang[j], r:"line", uses:["e" + j] }
    ];
    return { fig:{ pts, lab:[], segs, par:[], tick:[], ra:[], ang, len:{}, fill:[P.map((p, i) => "P" + i)] }, chain, ask:"Find a and b.", words:`The figure is ${aPoly(n)} with each side extended: the exterior angles are marked.`, find:["a", "b"] };
  }
  /* turn points so that corner i is the lowest (then the corner's angle opens upwards) */
  function lowest(P, i){ const c = cenOf(P), a = hdg(sub2(P[i], c)); return P.map(p => rotP(sub2(p, c), -90 - a)); }
  function figReg(q){
    const n = q.n, P = lowest(regPts(n, 1), 1), pts = {}, lab = [];
    P.forEach((p, i) => { pts[LET[i]] = p; if(n <= 8 || i < 3 || i === n - 1) lab.push(LET[i]); });
    const segs = P.map((p, i) => [LET[i], LET[(i + 1) % n]]).concat([["A", "C"]]);
    const tick = P.map((p, i) => [LET[i], LET[(i + 1) % n], 1]);
    const S0 = angSum(n), x = S0 / n, y = (180 - x) / 2;
    const ang = { x:{ v:"B", a:"A", b:"C", val:x, show:"x", name:"x" }, y:{ v:"A", a:"B", b:"C", val:y, show:"x", name:"y" } };
    const nm = LET.slice(0, n);
    const chain = [
      { k:"x", name:"x", expr:`${S0}° ÷ ${n}`, val:x, r:"reg", p:{ n }, uses:[], pre:`The angles of ${aPoly(n)} add to (${n} − 2) × 180° = ${S0}°.` },
      { k:"y", name:"y", expr:`(180° − ${x}°) ÷ 2`, val:y, r:"iso", p:{ tri:"ABC", eq:"AB = BC" }, uses:["x"] }
    ];
    return { fig:{ pts, lab, segs, par:[], tick, ra:[], ang, len:{}, fill:[LET.slice(0, n).split("")] }, chain, ask:"Find x and y.", words:`${n <= 8 ? nm : nm.slice(0, 3) + "…" + nm[n - 1]} is a regular ${polyName(n)}.`, find:["x", "y"] };
  }
  function figTwo(q){
    const n = q.n, P = regPts(n, 1), o = P[0], pts = {}, lab = [];
    /* turned a quarter-turn clockwise, so the polygon is on the right of AB and the square on the left: the figure is wide */
    const T = p => rotP(p, -90);
    const Q = P.map(p => T(sub2(p, o)));
    Q.forEach((p, i) => { pts[LET[i]] = p; if(n <= 6 || i < 2 || i === n - 1) lab.push(LET[i]); });
    const Z = LET[n - 1];
    pts.R = T([1, -1]); pts.S = T([0, -1]); lab.push("R", "S");
    const segs = Q.map((p, i) => [LET[i], LET[(i + 1) % n]]).concat([["B", "R"], ["R", "S"], ["S", "A"]]);
    const tick = Q.map((p, i) => [LET[i], LET[(i + 1) % n], 1]).concat([["B", "R", 1], ["R", "S", 1], ["S", "A", 1]]);
    const S0 = angSum(n), int = S0 / n, x = 360 - int - 90;
    const ang = {
      aI:{ v:"A", a:Z, b:"B", val:int, show:"find", name:`∠${Z}AB` },
      aS:{ v:"A", a:"B", b:"S", val:90, show:"find", name:"∠BAS" },
      x:{ v:"A", a:"S", b:Z, val:x, show:"x", name:"x" }
    };
    const nm = LET.slice(0, n);
    const chain = [
      { k:"aI", name:`∠${Z}AB`, expr:`${S0}° ÷ ${n}`, val:int, r:"reg", p:{ n }, uses:[], pre:`The angles of ${aPoly(n)} add to (${n} − 2) × 180° = ${S0}°.` },
      { k:"aS", name:"∠BAS", expr:"", val:90, r:"sq", p:{ sq:"ABRS" }, uses:[] },
      { k:"x", name:"x", expr:`360° − ${int}° − 90°`, val:x, r:"point", uses:["aI", "aS"] }
    ];
    return { fig:{ pts, lab, segs, par:[], tick, ra:[["R", "B", "S"], ["S", "R", "A"]], ang, len:{}, fill:[LET.slice(0, n).split(""), ["A", "B", "R", "S"]] }, chain,
      ask:"Find x.", words:`${n <= 6 ? nm : nm.slice(0, 2) + "…" + Z} is a regular ${polyName(n)} and ABRS is a square.`, find:["x"] };
  }
  function figPar(q){
    const a = q.a, g = q.g, c = 180 - g, L = 4;
    const F = [0, 0], G = [L, 0], E = triFromBase(L, a, g);
    const x0 = Math.min(F[0], E[0]) - 1.5, x1 = Math.max(G[0], E[0]) + 1.5;
    const pts = { A:[x0, E[1]], B:[x1, E[1]], C:[x0, 0], D:[x1, 0], E, F, G };
    const segs = [["A", "B"], ["C", "D"], ["E", "F"], ["E", "G"]];
    const ang = {
      gA:{ v:"E", a:"A", b:"F", val:a, show:"given" },
      gC:{ v:"G", a:"E", b:"D", val:c, show:"given" },
      aF:{ v:"F", a:"E", b:"G", val:a, show:"find", name:"∠EFG" },
      aG:{ v:"G", a:"E", b:"F", val:g, show:"find", name:"∠EGF" },
      x:{ v:"E", a:"F", b:"G", val:180 - a - g, show:"x", name:"x" }
    };
    const chain = [
      { k:"aF", name:"∠EFG", expr:"", val:a, r:"alt", p:{ par:"AB ∥ CD" }, uses:["gA"] },
      { k:"aG", name:"∠EGF", expr:`180° − ${c}°`, val:g, r:"line", uses:["gC"] },
      { k:"x", name:"x", expr:`180° − ${a}° − ${g}°`, val:180 - a - g, r:"tri", p:{ tri:"EFG" }, uses:["aF", "aG"] }
    ];
    return { fig:{ pts, lab:Object.keys(pts), segs, par:[["A", "B"], ["C", "D"]], tick:[], ra:[], ang, len:{} }, chain, ask:"Find x.", words:"AB ∥ CD.", find:["x"] };
  }
  function figIso(q){
    const e = q.e, b = 180 - e, L = 4, A = triFromBase(L, b, b);
    const pts = { A, B:[0, 0], C:[L, 0], D:[L + 1.9, 0] };
    const segs = [["A", "B"], ["A", "C"], ["B", "D"]];
    const ang = {
      gE:{ v:"C", a:"A", b:"D", val:e, show:"given" },
      aC:{ v:"C", a:"A", b:"B", val:b, show:"find", name:"∠ACB" },
      aB:{ v:"B", a:"C", b:"A", val:b, show:"find", name:"∠ABC" },
      x:{ v:"A", a:"B", b:"C", val:180 - 2 * b, show:"x", name:"x" }
    };
    const chain = [
      { k:"aC", name:"∠ACB", expr:`180° − ${e}°`, val:b, r:"line", uses:["gE"] },
      { k:"aB", name:"∠ABC", expr:"", val:b, r:"iso", p:{ tri:"ABC", eq:"AB = AC" }, uses:["aC"] },
      { k:"x", name:"x", expr:`180° − ${b}° − ${b}°`, val:180 - 2 * b, r:"tri", p:{ tri:"ABC" }, uses:["aC", "aB"] }
    ];
    return { fig:{ pts, lab:["A", "B", "C", "D"], segs, par:[], tick:[["A", "B", 1], ["A", "C", 1]], ra:[], ang, len:{} }, chain, ask:"Find x.", words:"AB = AC, and BC is extended to D.", find:["x"] };
  }
  function figIsoS(q){
    const b = q.b, L = 4, A = triFromBase(L, b, b), s = q.s;
    const pts = { A, B:[0, 0], C:[L, 0], D:[L + 1.9, 0] };
    const segs = [["A", "B"], ["A", "C"], ["B", "D"]];
    const ang = {
      gB:{ v:"B", a:"C", b:"A", val:b, show:"given" },
      gE:{ v:"C", a:"A", b:"D", val:180 - b, show:"given" },
      aC:{ v:"C", a:"A", b:"B", val:b, show:"find", name:"∠ACB" }
    };
    const len = { AC:{ a:"A", b:"C", h:`${vs(s)} cm` }, x:{ a:"A", b:"B", h:"x cm", unk:true, val:s } };
    const chain = [
      { k:"aC", name:"∠ACB", expr:`180° − ${180 - b}°`, val:b, r:"line", uses:["gE"] },
      { k:"x", name:"x", side:true, expr:"", val:s, r:"isoS", p:{ tri:"ABC" }, uses:["aC", "gB"], pre:`∠ABC = ∠ACB = ${b}°, so AB = AC.` }
    ];
    return { fig:{ pts, lab:["A", "B", "C", "D"], segs, par:[], tick:[], ra:[], ang, len }, chain, ask:"Find x.", words:"BC is extended to D.", find:["x"] };
  }
  function figQuad(q){
    const G0 = q.poly, P = G0.P, nm = ["A", "B", "C", "D"], pts = {};
    P.forEach((p, i) => { pts[nm[i]] = p; });
    pts.E = add2(P[2], mul2(norm(sub2(P[2], P[1])), dist(P[1], P[2]) * .55));
    const [a, b, c, d] = G0.ang, e = 180 - c;
    const segs = [["A", "B"], ["B", "E"], ["C", "D"], ["D", "A"]];
    const ang = {
      gA:{ v:"A", a:"D", b:"B", val:a, show:"given" },
      gB:{ v:"B", a:"A", b:"C", val:b, show:"given" },
      gE:{ v:"C", a:"D", b:"E", val:e, show:"given" },
      aC:{ v:"C", a:"B", b:"D", val:c, show:"find", name:"∠BCD" },
      x:{ v:"D", a:"C", b:"A", val:d, show:"x", name:"x" }
    };
    const chain = [
      { k:"aC", name:"∠BCD", expr:`180° − ${e}°`, val:c, r:"line", uses:["gE"] },
      { k:"x", name:"x", expr:`360° − (${a}° + ${b}° + ${c}°)`, val:d, r:"quad", p:{ quad:"ABCD" }, uses:["gA", "gB", "aC"] }
    ];
    return { fig:{ pts, lab:["A", "B", "C", "D", "E"], segs, par:[], tick:[], ra:[], ang, len:{} }, chain, ask:"Find x.", words:"BC is extended to E.", find:["x"] };
  }
  const FIG = { poly:figPoly, ext:figExt, reg:figReg, two:figTwo, par:figPar, iso:figIso, isoS:figIsoS, quad:figQuad };
  /* a fresh question for a family */
  function makeFam(fam){
    if(fam === "poly"){ const n = pick([5, 6, 6, 7]); const poly = polyGen(n, { distinct:true }); return poly ? { tab:4, fam, n, poly, j:rnd(1, n - 1) } : null; }
    if(fam === "ext"){ const n = pick([4, 5, 5, 6]); const poly = polyGen(n, { distinct:true }); return poly ? { tab:4, fam, n, poly, j:rnd(1, n - 1) } : null; }
    if(fam === "reg") return { tab:4, fam, n:pick([5, 6, 9, 10, 12]) };
    if(fam === "two") return { tab:4, fam, n:pick([5, 6, 8]) };
    if(fam === "par"){ let a, g; do { a = rnd(38, 74); g = rnd(38, 78); } while(a + g > 150 || Math.abs(a - g) < 6); return { tab:4, fam, a, g }; }
    if(fam === "iso") return { tab:4, fam, e:rnd(102, 144) };
    if(fam === "isoS") return { tab:4, fam, b:rnd(42, 74), s:pick([5, 6, 7, 8, 9, 10, 12, 6.5, 7.5]) };
    if(fam === "quad"){ const poly = polyGen(4, { rng:[62, 128] }); return poly ? { tab:4, fam, poly } : null; }
    return null;
  }

  /* =====================================================================
     THE QUESTIONS
     ===================================================================== */
  const REG_FWD = [3, 4, 5, 6, 8, 9, 10, 12, 15, 18, 20];
  const REG_BACK = [5, 6, 8, 9, 10, 12, 15, 18, 20, 24];
  function pickN(tab, set){
    if(tab === 1){
      if(S.st4) return Math.random() < .4 ? 3 : 4;
      const m = set.t1n;
      return m === "34" ? pick([3, 4]) : m === "58" ? rnd(5, 8) : m === "912" ? rnd(9, 12) : pick([4, 5, 5, 6, 6, 7, 8]);
    }
    const m = set.t2n;
    return m === "35" ? rnd(3, 5) : m === "610" ? rnd(6, 10) : pick([3, 4, 5, 5, 6, 6, 7]);
  }
  function canNo(){ let e; do { e = rnd(22, 98); } while(360 % e === 0); return e; }
  function makeQ(tab, set){
    if(tab === 1 || tab === 2){ const n = pickN(tab, set); const poly = polyGen(n); return poly ? { tab, n, poly } : null; }
    if(tab === 3){
      const k = set.t3k === "mix" ? pick(["fwd", "back", "back", "can", "can"]) : set.t3k;
      if(k === "fwd") return { tab, kind:k, n:pick(REG_FWD) };
      if(k === "back"){ const n = pick(REG_BACK); return { tab, kind:k, given:Math.random() < .6 ? "int" : "ext", n }; }
      if(Math.random() < .45){ const n = pick(REG_BACK.concat([4, 36])); return { tab, kind:"can", int:180 - 360 / n }; }
      return { tab, kind:"can", int:180 - canNo() };
    }
    const fams = set.t4fam === "poly" ? FAMS.poly : set.t4fam === "tri" ? FAMS.tri : FAM_ALL;
    return makeFam(pick(fams));
  }
  const DEFQ = {
    1:() => { const n = S.st4 ? 4 : 6; return { tab:1, n, poly:polyGen(n) }; },
    2:() => ({ tab:2, n:5, poly:polyGen(5) }),
    3:() => ({ tab:3, kind:"back", given:"int", n:15 }),
    4:() => makeFam("iso")
  };
  const qSig = q => !q ? "" : q.tab === 3 ? [q.kind, q.n, q.int, q.given].join("/") : q.tab === 4 ? [q.fam, q.n, q.a, q.g, q.e, q.b, q.j, q.poly && q.poly.ang.join(",")].join("/") : q.tab + "/" + q.poly.ang.join(",");
  function okQ(q){
    if(!q) return { ok:false, msg:"No question." };
    if(q.tab === 1 || q.tab === 2){
      if(!(q.n >= 3 && q.n <= 12)) return { ok:false, msg:"Use 3 to 12 sides." };
      if(!q.poly || !convexOK(q.poly.P)) return { ok:false, msg:"That polygon couldn't be drawn." };
      return { ok:true };
    }
    if(q.tab === 3){
      if(q.kind === "fwd") return q.n >= 3 && q.n <= 40 ? { ok:true } : { ok:false, msg:"Use 3 to 40 sides." };
      if(q.kind === "back"){ return q.n >= 3 && q.n <= 40 ? { ok:true } : { ok:false, msg:"That would need more than 40 sides: try a smaller angle." }; }
      return q.int > 0 && q.int < 180 ? { ok:true } : { ok:false, msg:"An interior angle is between 0° and 180°." };
    }
    if(!q.fam || !FIG[q.fam]) return { ok:false, msg:"No figure." };
    if((q.fam === "poly" || q.fam === "ext" || q.fam === "quad") && !q.poly) return { ok:false, msg:"No figure." };
    return { ok:true };
  }
  /* the numbers a question works with */
  function derive(q){
    const R = { tab:q.tab };
    if(q.tab === 1 || q.tab === 2){
      Object.assign(R, { n:q.n, P:q.poly.P.map(p => p.slice()), ang:q.poly.ang.slice(), ext:q.poly.ext.slice(), th:q.poly.th.slice(), S:angSum(q.n) });
      R.L = LET.slice(0, q.n).split("");
      R.tri = []; for(let i = 1; i < q.n - 1; i++) R.tri.push([0, i, i + 1]);
      R.O = cenOf(R.P);
      if(q.tab === 2) R.W = walkPlan(R.P, null);
      const n = q.n, o = n === 3 ? [90, 180, 270, 360] : n === 4 ? [180, 360, 540, 720] : [360, angSum(n), (n - 1) * 180, n * 180];
      R.opts = o.sort((a, b) => a - b);
      R.optsT = ["180°", "360°", "540°", "it depends on the shape"];
      return R;
    }
    if(q.tab === 3){
      R.kind = q.kind;
      if(q.kind === "can"){
        R.int = q.int; R.e = 180 - q.int; R.nf = 360 / R.e; R.ok = isInt(R.nf) && R.nf >= 3; R.n = R.ok ? Math.round(R.nf) : null;
        if(R.ok){ R.P = regPts(R.n); R.W = walkPlan(R.P, null, { corner:true }); }
        else { const m = Math.floor(360 / R.e); R.m = m; R.P = openPath(R.e, m); R.W = walkPlan(R.P, null, { corner:true, closed:false, lastTurn:R.e }); }
        return R;
      }
      R.n = q.n; R.e = 360 / q.n; R.int = 180 - R.e; R.given = q.given; R.ok = true;
      R.P = regPts(R.n); R.W = walkPlan(R.P, null, { corner:true });
      return R;
    }
    const f = FIG[q.fam](q);
    Object.assign(R, f, { fam:q.fam });
    /* the choices for each step's reason, in a fixed order for this question */
    R.chain.forEach((c, i) => { c.opts = shuffle([c.r].concat(CONF[c.r])).slice(0, 4); if(!c.opts.includes(c.r)) c.opts[rnd(0, 3)] = c.r; });
    return R;
  }

  /* =====================================================================
     STATE AND SETTINGS
     ===================================================================== */
  const TABS = [1, 2, 3, 4];
  const S = { set:{ tab:1, t1n:"mix", t1other:true, t2n:"mix", t3k:"mix", t4fam:"mix", t4why:true, pred:true },
    q:null, R:null, step:0, pr:1, tw:null, vote:null, votes:{}, live:null, drag:null, calc:false, sweepA:null, st4:false };
  const save = () => {};
  function setTab(t){ S.set.tab = t; }
  const HIDE = (k, s) => HOOK.hide(k, s);

  /* ---------------- maths as HTML ---------------- */
  const NUM = s => `<span class="num">${s}</span>`;
  const FR = (n, d) => `<span class="fr"><span class="fn">${n}</span><span class="fd">${d}</span></span>`;
  const LV = (t, cls) => `<i class="lv${cls ? " " + cls : ""}">${t}</i>`;
  const PT = s => `<span class="pt">${s}</span>`;
  const ANG = s => `<span class="nw">∠${PT(s)}</span>`;
  const TRI = s => `<span class="nw">△${PT(s)}</span>`;
  const DG = v => `${NUM(vs(v))}°`;
  const SENT = t => ({ sent:t });
  const ANSL = h => ({ h, ans:true });
  /* the colours of the corners (12, none of them the answer's green or the unknown's pink) */
  const PAL = ["#2563eb", "#ea580c", "#7c3aed", "#0d9488", "#b45309", "#4f46e5", "#0891b2", "#4d7c0f", "#9a3412", "#a21caf", "#0369a1", "#475569"];
  const PALF = ["rgba(37,99,235,.16)", "rgba(234,88,12,.16)", "rgba(124,58,237,.16)", "rgba(13,148,136,.16)", "rgba(180,83,9,.16)", "rgba(79,70,229,.16)", "rgba(8,145,178,.16)", "rgba(77,124,15,.16)", "rgba(154,52,18,.16)", "rgba(162,28,175,.16)", "rgba(3,105,161,.16)", "rgba(71,85,105,.16)"];
  const PC = i => PAL[i % PAL.length], PF = i => PALF[i % PALF.length];
  const CS = (i, s) => `<span style="color:${PC(i)}">${s}</span>`;
  /* a name in the working: x, y (italic, pink) or ∠ABC */
  const NAMEH = nm => /^[a-z]$/.test(nm) ? LV(nm, "cUnk") : nm.startsWith("∠") ? ANG(nm.slice(1)) : nm;

  /* =====================================================================
     THE STEPS
     ===================================================================== */
  let ST = [], IDX = {}, WL = [];
  const lastStep = () => ST.length - 1;
  const atS = (k, id) => IDX[id] != null && k >= IDX[id];
  const isS = (k, id) => IDX[id] != null && k === IDX[id];
  const dg = v => `${vs(v)}°`;
  /* = 24°, or ≈ 51.43° when it isn't whole */
  const eqT = v => isInt(v) ? `= ${vs(v)}°` : `≈ ${vs(v)}°`;
  const eqH = v => isInt(v) ? `= ${DG(v)}` : `≈ ${DG(v)}`;
  const WHY = r => ` <span class="why">(${r})</span>`;
  function buildSteps(){
    const q = S.q, R = S.R, st = [], set = S.set;
    const add = (id, t, tip, o) => st.push(Object.assign({ id, t, tip:HIDE("tip:" + id, tip), w:[] }, o || {}));
    add("card", "The question", "");
    if(q.tab === 1) steps1(add, R, set);
    else if(q.tab === 2) steps2(add, R, set);
    else if(q.tab === 3) steps3(add, R, set);
    else steps4(add, R, set);
    ST = st; IDX = {}; ST.forEach((s, i) => { IDX[s.id] = i; });
    WL = []; ST.forEach((s, i) => (s.w || []).forEach(h => WL.push(Object.assign({ s:i }, typeof h === "string" ? { h } : h))));
  }

  /* ---------------- tab 1: cut it into triangles ---------------- */
  function steps1(add, R, set){
    const n = R.n, nm = polyName(n), S0 = R.S, pred = set.pred;
    if(pred) add("pred", "Predict", `What do you think the ${n} angles inside ${aPoly(n).replace(/^an? /, "this ")} add to? Choose.`, { live:true });
    add("angles", "Measure them", `Here are the ${n} angles inside the ${nm}, measured to the nearest degree. Add them up.`,
      { dur:1500, dyn:"pred1", w:[`${R.ang.map(a => DG(a)).join(" + ")} = ${DG(S0)}`] });
    if(n === 3){
      add("par", "A line through C", "Draw a line through C, parallel to AB.", { dur:1100, w:[SENT("a line through C, parallel to AB")] });
      add("alt", "Alternate angles", `∠A and ∠B turn up again at C: on the parallel lines they are alternate angles, so they are equal (${R.ang[0]}° and ${R.ang[1]}°).`,
        { dur:1800, w:[`at C: ${DG(R.ang[0])} and ${DG(R.ang[1])}${WHY("alternate angles")}`] });
      add("line", "A straight line", "At C the three angles sit side by side on a straight line, so they add to 180°. That works for every triangle.",
        { dur:1100, w:[ANSL(`${ANG("A")} + ${ANG("B")} + ${ANG("C")} = 180°${WHY("angles on a straight line")}`)] });
    } else {
      add("cut", "Cut it into triangles", `From corner A, draw a diagonal to every corner it isn't already joined to: ${n - 3} diagonal${n - 3 === 1 ? "" : "s"}. They cut the ${nm} into ${n - 2} triangles.`,
        { dur:900 + 450 * (n - 3), w:[`${n - 3} diagonal${n - 3 === 1 ? "" : "s"} from A: ${n - 2} triangles`] });
      add("tri", "Each triangle is 180°", `The angles of each triangle add to 180°. Together the triangles' angles make up the angles of the ${nm} exactly: nothing left over, nothing missing.`,
        { dur:1300, w:[`${n - 2} × 180°`] });
      add("sum", "The angle sum", `So the angles add to (${n} − 2) × 180° = ${S0}°: the same as we measured.`,
        { dur:1000, w:[ANSL(`angle sum = (${n} − 2) × 180° = ${DG(S0)}`)] });
      add("table", S.st4 ? "Triangles and quadrilaterals" : "Any polygon", S.st4 ? "A quadrilateral cuts into 2 triangles: its angles add to 2 × 180° = 360°. A triangle's add to 180°."
        : "Each extra side makes one more triangle, so 180° more. A polygon with n sides cuts into n − 2 triangles: its angle sum is (n − 2) × 180°.",
        { dur:900, w:[S.st4 ? "triangle: 180°; quadrilateral: 2 × 180° = 360°" : `angle sum of an ${LV("n")}-sided polygon = (${LV("n")} − 2) × 180°`] });
      if(set.t1other) add("other", "Another way", `Join a point inside to every corner: ${n} triangles, ${n} × 180° = ${n * 180}°. Take away the 360° around the point: ${n * 180}° − 360° = ${S0}°.`,
        { dur:1400, w:[`${n} × 180° − 360° = ${DG(S0)}`] });
    }
    add("drag", "Your turn: change the shape", "Drag any corner. The angles change but their sum doesn't. Add or take away a corner: the sum changes by 180°.", { live:true, dur:700 });
  }

  /* ---------------- tab 2: exterior angles ---------------- */
  function steps2(add, R, set){
    const n = R.n, nm = polyName(n), S0 = R.S, L = R.L;
    add("def", "The exterior angle", `At ${L[1]}, extend the side ${L[0]}${L[1]} past ${L[1]}. The exterior angle is the angle between that extension and the next side, ${L[1]}${L[2]}. With the interior angle it makes a straight line.`,
      { dur:1300, w:[SENT("exterior angle: between one side extended and the next side")] });
    if(set.pred) add("pred", "Predict", "The walker walks all the way round, turning left at every corner. How far will it turn altogether? Choose.", { live:true });
    add("walk", "Walk all the way round", "At each corner the walker turns through the exterior angle. Back at the start it faces the way it started: it has turned once, all the way round.",
      { dur:1800 + 1150 * n, dyn:"pred2", w:[`turns: ${R.ext.map(e => DG(e)).join(" + ")} = ${DG(360)}`] });
    add("shrink", "Shrink it to a point", `Shrink the ${nm}. Its sides keep their directions, so the exterior angles keep their sizes, and they close up around one point: one full turn.`, { dur:2800 });
    add("add", "They add to 360°", "The exterior angles of any convex polygon add to 360°.", { dur:900, w:[ANSL("exterior angle sum = 360°")] });
    add("pair", "Back to the angle sum", `At each corner, interior + exterior = 180° (a straight line). ${n} corners: ${n} × 180° = ${n * 180}°. Take away the exterior angles: ${n * 180}° − 360° = ${S0}° = (${n} − 2) × 180°.`,
      { dur:1700, w:[`${n} × 180° − 360° = ${DG(S0)}`] });
    if(n === 3){
      const eC = R.ext[2];
      add("opp", "The exterior angle of a triangle", `The exterior angle at C is 180° − ∠C. So is ∠A + ∠B. An exterior angle of a triangle equals the sum of the two interior opposite angles: ${R.ang[0]}° + ${R.ang[1]}° = ${eC}°.`,
        { dur:1300, w:[ANSL(`exterior angle at C = ${ANG("A")} + ${ANG("B")} = ${DG(R.ang[0])} + ${DG(R.ang[1])} = ${DG(eC)}`)] });
    }
    add("drag", "Your turn: change the shape", "Drag any corner. Every exterior angle changes, but they still add to 360°. Walk round again to check.", { live:true, dur:700 });
  }

  /* ---------------- tab 3: regular polygons ---------------- */
  function steps3(add, R, set){
    const k = R.kind;
    if(k === "fwd"){
      const n = R.n, nm = polyName(n);
      add("walk", "Walk round it", `The walker turns at every corner of the regular ${nm}. The ${n} turns are all the same, and together they make one full turn: 360°.`,
        { dur:1500 + 650 * Math.min(n, 14), w:[`${n} equal turns = 360°`] });
      add("ext", "Each exterior angle", `Each turn is 360° ÷ ${n} ${eqT(R.e)}: the exterior angle.`, { dur:1000, w:[`exterior angle = 360° ÷ ${n} ${eqH(R.e)}`] });
      add("int", "Each interior angle", `Interior + exterior = 180°, so each interior angle is 180° − ${dg(R.e)} ${eqT(R.int)}.`, { dur:1000, w:[ANSL(`interior angle = 180° − ${DG(R.e)} ${eqH(R.int)}`)] });
      add("chk", "Check with the angle sum", `The angles add to (${n} − 2) × 180° = ${angSum(n)}°, and ${angSum(n)}° ÷ ${n} ${eqT(R.int)}. The same.`,
        { dur:900, w:[`(${n} − 2) × 180° ÷ ${n} = ${DG(angSum(n))} ÷ ${n} ${eqH(R.int)}`] });
      return;
    }
    if(k === "back"){
      const n = R.n;
      if(R.given === "int"){
        add("ext", "The exterior angle", `At every corner interior + exterior = 180°, so each exterior angle is 180° − ${dg(R.int)} = ${dg(R.e)}.`, { dur:1200, w:[`exterior angle = 180° − ${DG(R.int)} = ${DG(R.e)}`] });
        add("turns", "How many turns?", `The walker turns ${dg(R.e)} at every corner and must turn 360° altogether: 360° ÷ ${dg(R.e)} = ${n} turns, so ${n} corners.`,
          { dur:1000, w:[ANSL(`number of sides = 360° ÷ ${DG(R.e)} = ${NUM(n)}`)] });
      } else {
        add("turns", "How many turns?", `The walker turns ${dg(R.e)} at every corner and must turn 360° altogether: 360° ÷ ${dg(R.e)} = ${n} turns, so ${n} corners.`,
          { dur:1000, w:[ANSL(`number of sides = 360° ÷ ${DG(R.e)} = ${NUM(n)}`)] });
        add("int", "Each interior angle", `Interior + exterior = 180°, so each interior angle is 180° − ${dg(R.e)} = ${dg(R.int)}.`, { dur:1000, w:[ANSL(`interior angle = 180° − ${DG(R.e)} = ${DG(R.int)}`)] });
      }
      add("walk", "Walk it", `Check: ${n} turns of ${dg(R.e)} bring the walker back to the start. It's a regular ${polyName(n)}.`,
        { dur:2200 + 650 * Math.min(n, 14), w:[`${n} × ${DG(R.e)} = 360°`] });
      return;
    }
    /* can a regular polygon have this angle? */
    if(set.pred) add("pick", "Predict", `Can a regular polygon have interior angles of ${dg(R.int)}? Choose.`, { live:true });
    add("ext", "The exterior angle", `Each exterior angle would be 180° − ${dg(R.int)} = ${dg(R.e)}.`, { dur:1100, dyn:"pick3", w:[`exterior angle = 180° − ${DG(R.int)} = ${DG(R.e)}`] });
    if(R.ok) add("turns", "How many turns?", `360° ÷ ${dg(R.e)} = ${R.n}: a whole number of turns.`, { dur:1000, w:[`360° ÷ ${DG(R.e)} = ${NUM(R.n)}`] });
    else {
      const a = Math.floor(R.nf);
      add("turns", "How many turns?", `360° ÷ ${dg(R.e)} = ${vs(R.nf)}: not a whole number. ${a} turns make ${a * R.e}°; ${a + 1} make ${(a + 1) * R.e}°.`,
        { dur:1100, w:[`360° ÷ ${DG(R.e)} ${isInt(R.nf * 100) ? "=" : "≈"} ${NUM(vs(R.nf))}`] });
    }
    add("walk", "Try walking it", R.ok ? `${R.n} turns of ${dg(R.e)} bring the walker back to the start: a regular ${polyName(R.n)}.`
      : `After ${R.m} turns the walker has turned ${R.m * R.e}°: not all the way round, and it isn't back at the start. One more turn would make ${(R.m + 1) * R.e}°: too far. It can never close up.`,
      { dur:2300 + 700 * Math.min(R.ok ? R.n : R.m, 14) });
    add("verdict", R.ok ? "Yes, it can" : "No, it can't", R.ok ? `A regular ${polyName(R.n)} has interior angles of ${dg(R.int)}.` : `The number of sides would be ${isInt(R.nf * 100) ? "" : "about "}${vs(R.nf)}, and a polygon can't have part of a side. No regular polygon has interior angles of ${dg(R.int)}.`,
      { dur:800, w:[ANSL(R.ok ? `Yes: a regular ${polyName(R.n)} (${R.n} sides)` : `No: 360 ÷ ${R.e} isn't a whole number`)] });
  }

  /* ---------------- tab 4: reason it out ---------------- */
  function chainLine(c, R){
    const nm = NAMEH(c.name), why = WHY(reasonText(c.r, c.p));
    if(c.side) return `${nm} = ${NUM(vs(c.val))}<span class="un">cm</span>${why}`;
    return `${nm} = ${c.expr ? c.expr.replace(/(\d+)°/g, (m, d) => DG(+d)) + " = " : ""}${DG(c.val)}${why}`;
  }
  function steps4(add, R, set){
    const m = R.chain.length, last = R.chain.filter(c => R.find.includes(c.name));
    add("given", "What we know", `${R.words} Read what's marked on the figure: the sizes given, ${R.fig.tick.length ? "equal sides, " : ""}${R.fig.par.length ? "parallel lines, " : ""}and what we must find.`,
      { dur:1000, w:[SENT(R.words)] });
    R.chain.forEach((c, i) => {
      const what = c.side ? "the length x" : c.name === "x" || c.name === "y" || c.name === "a" || c.name === "b" ? c.name : c.name;
      if(set.t4why) add("r" + i, `Which reason? (${i + 1} of ${m})`, `Next, find ${what}. Which fact gives it? Choose a reason.`, { live:true, dur:800 });
      const w = []; if(c.pre) w.push(SENT(c.pre)); w.push(R.find.includes(c.name) && i === m - 1 ? { h:chainLine(c, R) } : chainLine(c, R));
      add("s" + i, c.side ? "x" : c.name, `${c.pre ? c.pre + " " : ""}${c.side ? `x = ${vs(c.val)} cm` : `${c.name} = ${c.expr ? c.expr + " = " : ""}${c.val}°`} (${reasonText(c.r, c.p)}).`, { dur:1500, dyn:"why" + i, w });
    });
    add("chain", "The chain of reasoning", `Each answer came from facts we already had, one link at a time. ${last.map(c => c.side ? `x = ${vs(c.val)} cm` : `${c.name} = ${c.val}°`).join(", ")}.`,
      { dur:1200, w:[ANSL(last.map(c => c.side ? `${LV("x", "cUnk")} = ${NUM(vs(c.val))}<span class="un">cm</span>` : `${NAMEH(c.name)} = ${DG(c.val)}`).join(", "))] });
  }

  /* the tips that depend on what the class chose */
  function tipOf(s){
    const R = S.R;
    if(s.dyn === "pred1" && S.set.pred && S.vote != null) return s.tip + (+S.vote === R.S ? ` We predicted ${S.vote}°: right!` : ` We predicted ${S.vote}°.`);
    if(s.dyn === "pred2" && S.set.pred && S.vote != null) return s.tip + (S.vote === "360°" ? " We predicted 360°: right!" : ` We predicted ${S.vote}.`);
    if(s.dyn === "pick3" && S.set.pred && S.vote != null) return s.tip + ` We said ${S.vote === "yes" ? "it can" : "it can't"}: let's check.`;
    if(s.dyn && s.dyn.startsWith("why") && S.set.t4why){
      const i = +s.dyn.slice(3), v = S.votes[i], c = R.chain[i];
      if(v) return s.tip + (v === c.r ? " We chose that reason: right!" : ` We chose “${RS[v].t}”: not this time.`);
    }
    return s.tip;
  }

  /* =====================================================================
     THE BOARD
     A frame is a list of keyed sprites; between steps, sprites with the same key glide (polygons glide
     corner by corner), new ones fade in and old ones fade out, so Back plays every move in reverse.
     A sprite marked own:true is drawn as the scene makes it (its scene used the step's progress G.e),
     for moves that must turn rather than glide.
     Colours by role: the first figure grey, the second (the one that moves) teal; matching parts and the
     facts blue, orange, purple (with 1, 2, 3 marks); the unknown pink; the answer green.
     ===================================================================== */
  const G = { W:800, H:500, u:16, sides:[], lv:null, e:1, card:false };
  const COL = { ink:"#0f172a", muted:"#64748b", soft:"#94a3b8", faint:"#cbd5e1", grid:"#e2e8f0", grid2:"#cbd5e1", line:"#334155",
    ans:"#15803d", ansF:"rgba(34,197,94,.14)", unk:"#db2777", unkF:"rgba(219,39,119,.08)", red:"#dc2626", redF:"rgba(220,38,38,.08)",
    k:"#0d9488", kD:"#0f766e", kF:"rgba(13,148,136,.14)", oF:"rgba(100,116,139,.13)", ray:"#94a3b8",
    p:["#2563eb", "#ea580c", "#7c3aed", "#a16207"], pD:["#1d4ed8", "#c2410c", "#6d28d9", "#854d0e"], pF:["rgba(37,99,235,.16)", "rgba(234,88,12,.16)", "rgba(124,58,237,.16)", "rgba(161,98,7,.16)"] };
  function layoutBoard(){
    const w = $("boardWrap"), W = Math.max(300, w.clientWidth), H = Math.max(240, w.clientHeight);
    const fz = { s:1, m:1.1, l:1.22 }[$("app").dataset.fsz || "s"] || 1;
    G.W = W; G.H = H; G.u = clamp(Math.min(W / 46, H / 22), 11, 25) * fz;
    G.wide = W >= 680;
    G.cw = clamp(W * .3, 228, 330);
    $("board").setAttribute("viewBox", `0 0 ${W} ${H}`);
  }
  /* ---------------- text: ^{…} index, [b] blue, [o] orange, [p] purple, [e] pink, [g] green, [m] muted, [k] ink, [t] teal (k), [r] red ---------------- */
  const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const CC = { b:COL.pD[0], o:COL.pD[1], p:COL.pD[2], e:COL.unk, g:COL.ans, m:COL.muted, k:COL.ink, t:COL.kD, r:COL.red };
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
  /* a live step's camera: it follows the shape, but holds still while a corner is being dragged */
  function liveFit(pts, box){
    const L = S.live, b = bbox(pts);
    if(!L.cam){ L.cam = Object.assign({}, b); }
    L.camT = b;
    const c = L.cam;
    return fitTo([[c.x0, c.y0], [c.x1, c.y1]], box);
  }
  /* the normal to a side, pointing away from a point inside */
  function outN(p1, p2, cen){
    const d = norm(sub2(p2, p1)); let n = [-d[1], d[0]];
    if(dot2(n, sub2(mid(p1, p2), cen)) < 0) n = [-n[0], -n[1]];
    return n;
  }

  /* ---------------- sprite makers ---------------- */
  const pgS = (k, pts, o) => Object.assign({ t:"pg", k, pts:pts.map(p => p.slice()), fill:"none", c:"none", sw:2, o:1, z:0 }, o || {});
  const lnS = (k, p, q, c, o) => Object.assign({ t:"ln", k, x1:p[0], y1:p[1], x2:q[0], y2:q[1], c:c || COL.ink, sw:2.6, o:1, z:1 }, o || {});
  function raSp(key, C, A, B, o){
    o = o || {};
    const u1 = norm(sub2(A, C)), v1 = norm(sub2(B, C)), s = Math.min(G.u * .8, .24 * Math.min(dist(A, C), dist(B, C)));
    return { t:"ra", k:key, x:C[0], y:C[1], ux:u1[0], uy:u1[1], vx:v1[0], vy:v1[1], s, o:o.o == null ? 1 : o.o, z:1, c:o.c || COL.line, f:o.f || null };
  }
  function triSp(sp, key, A, B, C, o){
    o = o || {};
    const op = o.o == null ? 1 : o.o, col = o.col || {}, sw = o.sw || {};
    sp.push({ t:"poly", k:key + ":f", ax:A[0], ay:A[1], bx:B[0], by:B[1], cx:C[0], cy:C[1], fill:o.fill || "rgba(148,163,184,.08)", o:op, z:0 });
    [["AB", A, B], ["BC", B, C], ["AC", A, C]].forEach(([n, p, q]) => {
      sp.push({ t:"ln", k:key + ":" + n, x1:p[0], y1:p[1], x2:q[0], y2:q[1], c:col[n] || COL.ink, sw:sw[n] || 2.6, dash:o.dash && o.dash[n], o:op * (o.so && o.so[n] != null ? o.so[n] : 1), z:1 });
    });
    if(o.ra !== false) sp.push(raSp(key + ":ra", C, A, B, { o:op, f:o.raF, c:o.raC }));
  }
  function outLab(key, p1, p2, cen, h, o){
    o = o || {};
    const u = G.u, fs = o.fs || u * 1.0, m = mid(p1, p2), n = outN(p1, p2, cen), off = o.off == null ? u * .62 : o.off;
    const a = Math.abs(n[0]) > .42 ? (n[0] > 0 ? "start" : "end") : "middle";
    const x = m[0] + n[0] * off, y = m[1] + n[1] * off + (a === "middle" ? (n[1] > 0 ? fs * .82 : -fs * .2) : fs * .34);
    return { t:"tx", k:key, x, y, h, fs, a, cls:o.cls || "mt", c:o.c || COL.ink, o:o.o == null ? 1 : o.o, z:3, halo:true, pri:o.pri || 3, alts:o.alts };
  }
  function outPos(p1, p2, cen, off, fs){
    const m = mid(p1, p2), n = outN(p1, p2, cen), a = Math.abs(n[0]) > .42 ? (n[0] > 0 ? "start" : "end") : "middle";
    return { x:m[0] + n[0] * off, y:m[1] + n[1] * off + (a === "middle" ? (n[1] > 0 ? fs * .82 : -fs * .2) : fs * .34), a, rot:0 };
  }
  /* a name written along the inside of a side, kept upright */
  function inLab(key, p1, p2, cen, h, c, o){
    o = o || {};
    const u = G.u, fs = o.fs || u * .74, m = mid(p1, p2), n = outN(p1, p2, cen), len = dist(p1, p2);
    if(txW(h, fs, "ui") > len - u * 1.6) return null;
    let rot = Math.atan2(p2[1] - p1[1], p2[0] - p1[0]) * 180 / Math.PI;
    if(rot > 90) rot -= 180; if(rot < -90) rot += 180;
    const x = m[0] - n[0] * fs * .95, y = m[1] - n[1] * fs * .95;
    const alts = [Object.assign(outPos(p1, p2, cen, G.u * 2.1, fs), { rx:0, ry:0 }), Object.assign(outPos(p1, p2, cen, G.u * 3.1, fs), { rx:0, ry:0 })];
    return { t:"tx", k:key, x, y:y + fs * .34, rx:x, ry:y, rot, h, fs, a:"middle", cls:"ui lbl", c, o:o.o == null ? 1 : o.o, z:3, pri:1, alts, drop:true };
  }
  function arcSp(sp, key, V, P, Q, o){
    o = o || {};
    const u = G.u, r = o.r || u * 1.5, c = o.c || COL.c, op = o.o == null ? 1 : o.o;
    const a1 = Math.atan2(P[1] - V[1], P[0] - V[0]);
    let d = Math.atan2(Q[1] - V[1], Q[0] - V[0]) - a1;
    while(d > Math.PI) d -= 2 * Math.PI; while(d < -Math.PI) d += 2 * Math.PI;
    sp.push({ t:"arc", k:key, x:V[0], y:V[1], r, a1, a2:a1 + d, c, o:op, z:1, fillA:o.fill, sw:o.sw });
    if(o.lab){
      const fs = o.fs || u * .92, w = txW(o.lab, fs, "mt"), bi = a1 + d / 2, near = Math.min(dist(V, P), dist(V, Q));
      const dd = Math.max(r + fs * .85, (w / 2 + fs * .45) / Math.max(.05, Math.sin(Math.abs(d) / 2)));
      const d1 = norm(sub2(P, V)), d2 = norm(sub2(Q, V)), dt = d1[0] * d2[0] + d1[1] * d2[1];
      const outside = (da, db) => { const n = norm([-(db[0] - dt * da[0]), -(db[1] - dt * da[1])]), along = r + w / 2 + fs * .35; return { x:V[0] + da[0] * along + n[0] * fs * .8, y:V[1] + da[1] * along + n[1] * fs * .8 + fs * .34, a:"middle", rot:0 }; };
      const behind = { x:V[0] - Math.cos(bi) * (w / 2 + fs * .7), y:V[1] - Math.sin(bi) * fs * .9 + fs * .34, a:"middle", rot:0 };
      const inside = dd <= near * .8 ? { x:V[0] + Math.cos(bi) * dd, y:V[1] + Math.sin(bi) * dd + fs * .34, a:"middle", rot:0 } : null;
      const cands = [inside, outside(d2, d1), outside(d1, d2), behind].filter(Boolean);
      sp.push(Object.assign({ t:"tx", k:key + "L", h:o.lab, fs, cls:"mt", c:o.lc || c, o:op, z:3, halo:true, pri:4, alts:cands.slice(1) }, cands[0]));
    }
  }
  function dimSp(key, p1, p2, cen, off, h, c, o){
    o = o || {};
    const n = outN(p1, p2, cen);
    return { t:"dim", k:key, x1:p1[0] + n[0] * off, y1:p1[1] + n[1] * off, x2:p2[0] + n[0] * off, y2:p2[1] + n[1] * off, nx:n[0], ny:n[1], h, c:c || COL.ink, fs:o.fs || G.u * .9, o:o.o == null ? 1 : o.o, z:2 };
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
  /* a label inside the triangle, beside a side (used when the squares sit outside the sides) */
  function inSideLab(key, p1, p2, cen, h, o){
    o = o || {};
    const u = G.u, fs = o.fs || u, m = mid(p1, p2), n = outN(p1, p2, cen), off = o.off || u * .78;
    const alts = [.3, .7, .5].map((t, i) => { const q = add2(p1, mul2(sub2(p2, p1), t)), f = i === 2 ? 1.6 : 1; return { x:q[0] - n[0] * off * f, y:q[1] - n[1] * off * f + fs * .34 }; });
    return { t:"tx", k:key, x:m[0] - n[0] * off, y:m[1] - n[1] * off + fs * .34, h, fs, a:"middle", cls:o.cls || "mt", c:COL.ink, o:1, z:3, halo:true, pri:o.pri || 3, alts };
  }
  /* a square's label: the first of the texts that fits (e.g. "12² = 144", else "144") */
  function sqLabFit(key, sq, texts, c){
    const side = dist(sq[0], sq[1]);
    for(const h of texts){
      let fs = clamp(side * .3, G.u * .78, G.u * 1.5); const w = txW(h, fs, "mt");
      if(w > side * .86) fs = fs * side * .86 / w;
      if(fs >= G.u * .82 || h === texts[texts.length - 1]) return sqLab(key, sq, h, c, { fs:Math.max(fs, G.u * .62) });
    }
  }
  /* a square's area label in its middle, as big as fits */
  function sqLab(key, sq, h, c, o){
    o = o || {};
    const m = mid(sq[0], sq[2]), side = dist(sq[0], sq[1]);
    let fs = o.fs || clamp(side * .3, G.u * .78, G.u * 1.6);
    const w = txW(h, fs, "mt"); if(w > side * .88) fs = Math.max(G.u * .62, fs * side * .88 / w);
    return Object.assign(txS(key, m[0], m[1] + fs * .34, h, { fs, c, pri:5 }), o.extra || {});
  }


  /* ---------------- marks and labels for figures ---------------- */
  /* a grid over the whole drawing box (model units) */
  function gridBox(k, F, box){ const a = F.M([box.x, box.y + box.h]), b = F.M([box.x + box.w, box.y]); return gridS(k, F, { x0:a[0], y0:a[1], x1:b[0], y1:b[1] }); }
  function gridS(k, F, b, o){
    o = o || {};
    return { t:"gr", k, ox:F.ox, oy:F.oy, s:F.s, i0:Math.floor(b.x0 - (o.pad || 0)), i1:Math.ceil(b.x1 + (o.pad || 0)), j0:Math.floor(b.y0 - (o.pad || 0)), j1:Math.ceil(b.y1 + (o.pad || 0)), c:o.c || COL.grid, o:o.o == null ? 1 : o.o, z:0 };
  }
  function pointIn(p, P){
    let c = false;
    for(let i = 0, j = P.length - 1; i < P.length; j = i++){
      const a = P[i], b = P[j];
      if(((a[1] > p[1]) !== (b[1] > p[1])) && (p[0] < (b[0] - a[0]) * (p[1] - a[1]) / (b[1] - a[1] + 1e-12) + a[0])) c = !c;
    }
    return c;
  }
  /* a corner's letter, just outside the figure (screen points) */
  function vLab(key, P, i, h, o){
    o = o || {};
    const n = P.length, p = P[i], a = P[(i + n - 1) % n], b = P[(i + 1) % n];
    const v1 = norm(sub2(a, p)), v2 = norm(sub2(b, p));
    let d = add2(v1, v2); if(Math.hypot(d[0], d[1]) < 1e-6) d = [-v1[1], v1[0]];
    d = norm(d);
    const out = pointIn(add2(p, mul2(d, 3)), P) ? mul2(d, -1) : d;
    const fs = o.fs || G.u * 1.05, off = o.off || fs * .95;
    const s = txS(key, p[0] + out[0] * off, p[1] + out[1] * off + fs * .36, h, { fs, c:o.c || COL.ink, pri:o.pri || 5, cls:"mt", o:o.o == null ? 1 : o.o });
    s.alts = [1.45, 1.9].map(f => ({ x:p[0] + out[0] * off * f, y:p[1] + out[1] * off * f + fs * .36 }))
      .concat([55, -55, 100, -100].map(a => { const d = rotP(out, a); return { x:p[0] + d[0] * off * 1.2, y:p[1] + d[1] * off * 1.2 + fs * .36 }; }));
    return s;
  }
  /* a side's number, just outside it, free to slide along the side (or further out) if something is in the way */
  function sLab(key, p1, p2, cen, h, o){
    const s = outLab(key, p1, p2, cen, h, o), m = mid(p1, p2), dx = s.x - m[0], dy = s.y - m[1], n = outN(p1, p2, cen), f = (o && o.fs) || G.u;
    if(!s.alts) s.alts = [.32, .68, .2, .8].map(t => { const q = lerp2(p1, p2, t); return { x:q[0] + dx, y:q[1] + dy }; })
      .concat([{ x:s.x + n[0] * f * .8, y:s.y + n[1] * f * .8 }]);
    return s;
  }
  /* marks on an angle: n arcs (1 to 4), or the right-angle square */
  function angMk(sp, key, P, i, n, col, o){
    o = o || {};
    const m = P.length, V = P[i], A = P[(i + m - 1) % m], B = P[(i + 1) % m];
    const a = Math.abs(Math.atan2(cross2(sub2(A, V), sub2(B, V)), dot2(sub2(A, V), sub2(B, V)))) / D2R;
    const near = Math.min(dist(A, V), dist(B, V));
    if(o.ra !== false && Math.abs(a - 90) < .6){ sp.push(Object.assign(raSp(key, V, A, B, { c:col, o:o.o }), { s:Math.min(G.u * .75, near * .22) })); if(o.lab) sp.push(Object.assign(txS(key + "L", 0, 0, ""), { o:0 })); return; }
    const r0 = Math.min(o.r || G.u * 1.15, near * .34), gap = G.u * .26;
    for(let j = 0; j < n; j++) arcSp(sp, key + "a" + j, V, A, B, { r:r0 + j * gap, c:col, o:o.o, sw:2.1, lab:j === n - 1 ? o.lab : null, lc:o.lc || col, fs:o.fs });
    if(o.fill) arcSp(sp, key + "f", V, A, B, { r:r0 + (n - 1) * gap, c:"none", fill:o.fill, o:o.o });
  }
  /* n small ticks across the middle of a side */
  function tickS(sp, key, p1, p2, n, col, o){
    const m = mid(p1, p2), d = norm(sub2(p2, p1)), nn = [-d[1], d[0]], L = G.u * .4, gap = G.u * .32;
    for(let j = 0; j < n; j++){ const c = add2(m, mul2(d, (j - (n - 1) / 2) * gap)); sp.push(lnS(key + j, add2(c, mul2(nn, -L)), add2(c, mul2(nn, L)), col, { sw:2.3, z:2, o:o && o.o != null ? o.o : 1 })); }
  }
  const sideSeg = (P, i) => [P[i], P[(i + 1) % P.length]];
  /* a straight arrow with a word on it */
  function arwLab(sp, key, p, q, h, c, o){
    o = o || {};
    sp.push({ t:"arw", k:key, x1:p[0], y1:p[1], x2:q[0], y2:q[1], c, o:o.o == null ? 1 : o.o, z:2, dash:o.dash });
    if(h){ const m = mid(p, q), n = norm([-(q[1] - p[1]), q[0] - p[0]]), fs = o.fs || G.u * .95; sp.push(txS(key + "L", m[0] + n[0] * fs * (o.side || -.9), m[1] + n[1] * fs * (o.side || -.9) + fs * .34, h, { fs, c, cls:o.cls || "mt", pri:6, o:o.o == null ? 1 : o.o })); }
  }
  /* put model figures side by side: each list of points moved so its lowest point is on y = 0 and they sit left to right */
  function rowOf(figs, gap){
    let x = 0; const out = [];
    figs.forEach(P => { const b = bbox(P); out.push(P.map(p => [p[0] - b.x0 + x, p[1] - b.y0])); x += b.x1 - b.x0 + gap; });
    return out;
  }
  /* the turn from one pose to another: mirror in the y-axis (scale x from -1 to 1) and turn, about the figure's middle */
  function poseOf(P, o, e){
    const s = o.m ? lerp(-1, 1, e) : 1, r = lerp(o.r || 0, 0, e);
    return P.map(p => rotP([p[0] * s, p[1]], r));
  }

  /* ---------------- helpers for this board ---------------- */
  /* a model heading (degrees, anticlockwise, y up) as a direction on the screen (y down) */
  const dirS = a => [cosD(a), -sinD(a)];
  /* a corner letter for a named point, away from a centre (with other places to try) */
  function nLab(key, p, cen, h, o){
    o = o || {};
    let d = sub2(p, cen); if(Math.hypot(d[0], d[1]) < 1e-6) d = [0, -1]; d = norm(d);
    const fs = o.fs || G.u * 1.0, off = o.off || fs * .95;
    const s = txS(key, p[0] + d[0] * off, p[1] + d[1] * off + fs * .36, h, { fs, c:o.c || COL.ink, pri:o.pri || 5, cls:"mt", o:o.o == null ? 1 : o.o });
    s.alts = [1.5, 2].map(f => ({ x:p[0] + d[0] * off * f, y:p[1] + d[1] * off * f + fs * .36 }))
      .concat([60, -60, 110, -110].map(a => { const e = rotP(d, a); return { x:p[0] + e[0] * off * 1.2, y:p[1] + e[1] * off * 1.2 + fs * .36 }; }));
    return s;
  }
  /* the interior angle at corner i of a polygon on the screen (anticlockwise in the model) */
  function intArc(sp, key, Pp, i, o){
    const n = Pp.length, V = Pp[i], A = Pp[(i + 1) % n], B = Pp[(i + n - 1) % n], u = G.u;
    const near = Math.min(dist(V, A), dist(V, B));
    arcSp(sp, key, V, A, B, { r:o.r || Math.min(u * 1.2, near * .3), c:o.c, fill:o.fill, lab:o.lab, fs:o.fs || u * .8, lc:o.lc || o.c, o:o.o, sw:o.sw });
  }
  /* an angle at V from heading a0 turning anticlockwise through t degrees (model headings), drawn with radius r */
  function turnArc(sp, key, V, a0, t, o){
    const P = add2(V, mul2(dirS(a0), o.near)), Q = add2(V, mul2(dirS(a0 + t), o.near));
    arcSp(sp, key, V, P, Q, { r:o.r, c:o.c, fill:o.fill, lab:o.lab, fs:o.fs, lc:o.lc, o:o.o, sw:o.sw });
  }
  const perim = P => P.reduce((s, p, i) => s + dist(p, P[(i + 1) % P.length]), 0);
  /* the ends of the extended sides (model), so the frame holds them */
  function extEnds(P, closed){
    const n = P.length, avg = perim(P) / n, out = [];
    for(let i = closed === false ? 1 : 0; i < n; i++){ const prev = P[(i + n - 1) % n]; out.push(add2(P[i], mul2(norm(sub2(P[i], prev)), avg * .5 + .06))); }
    return out;
  }
  /* the exterior angles of a polygon: the incoming side extended (dashed), and the angle to the next side.
     st[i] = how much of corner i's angle is shown (0 to 1); vals = the values written when a whole angle shows */
  function extMarks(sp, P, F, st, o){
    o = o || {};
    const n = P.length, u = G.u, avg = perim(P) / n * F.s, op = o.o == null ? 1 : o.o;
    for(let i = 0; i < n; i++){
      if(!(st[i] > 0)) continue;
      const V = P[i], prev = P[(i + n - 1) % n], nx = P[(i + 1) % n];
      const hIn = hdg(sub2(V, prev)), hOut = hdg(sub2(nx, V)), e = angN(hOut - hIn);
      const Vs = F.P(V), Ls = o.extL || avg * .5, Xs = add2(Vs, mul2(dirS(hIn), Ls)), sideL = dist(Vs, F.P(nx));
      const col = o.col ? o.col(i) : PC(i);
      sp.push(lnS("xl" + i, Vs, Xs, col, { sw:2, dash:"6 5", z:1, o:op }));
      const r = o.r || Math.min(u * 1.55, Math.min(Ls, sideL) * .42);
      turnArc(sp, "xa" + i, Vs, hIn, e * Math.min(1, st[i]), { near:Math.max(r * 2.2, Math.min(Ls, sideL)), r, c:col, fill:o.nofill ? null : PF(i), o:op,
        lab:st[i] >= 1 && o.vals ? HIDE("v:e" + i, o.vals[i] + "°") : st[i] >= 1 && o.labs ? o.labs[i] : null, fs:o.fs || u * .8, lc:o.lc ? o.lc(i) : col, sw:2.2 });
    }
  }

  /* ---------------- the little walker (seen from above) ---------------- */
  function walkerSvg(p, h, ph, s){
    const sw = Math.sin(ph * Math.PI * 2) * .3 * s, f1v = v => v.toFixed(1);
    return `<g transform="translate(${f1v(p[0])} ${f1v(p[1])}) rotate(${(-h).toFixed(1)})">` +
      `<ellipse cx="${f1v(s * .1 + sw)}" cy="${f1v(-.26 * s)}" rx="${f1v(.3 * s)}" ry="${f1v(.15 * s)}" fill="#334155"/>` +
      `<ellipse cx="${f1v(s * .1 - sw)}" cy="${f1v(.26 * s)}" rx="${f1v(.3 * s)}" ry="${f1v(.15 * s)}" fill="#334155"/>` +
      `<circle cx="${f1v(-sw * .7)}" cy="${f1v(-.64 * s)}" r="${f1v(.15 * s)}" fill="#f1c7a0" stroke="#c48a5c" stroke-width="1"/>` +
      `<circle cx="${f1v(sw * .7)}" cy="${f1v(.64 * s)}" r="${f1v(.15 * s)}" fill="#f1c7a0" stroke="#c48a5c" stroke-width="1"/>` +
      `<ellipse cx="0" cy="0" rx="${f1v(.36 * s)}" ry="${f1v(.6 * s)}" fill="#14b8a6" stroke="#0f766e" stroke-width="1.6"/>` +
      `<circle cx="${f1v(.06 * s)}" cy="0" r="${f1v(.34 * s)}" fill="#f1c7a0" stroke="#c48a5c" stroke-width="1.2"/>` +
      `<path d="M${f1v(.06 * s)} ${f1v(-.34 * s)} A${f1v(.34 * s)} ${f1v(.34 * s)} 0 0 0 ${f1v(.06 * s)} ${f1v(.34 * s)} Q${f1v(-.08 * s)} 0 ${f1v(.06 * s)} ${f1v(-.34 * s)}Z" fill="#7c4a24"/>` +
      `<circle cx="${f1v(.4 * s)}" cy="0" r="${f1v(.07 * s)}" fill="#c48a5c"/>` +
      `<path d="M${f1v(.78 * s)} ${f1v(-.2 * s)} L${f1v(1.02 * s)} 0 L${f1v(.78 * s)} ${f1v(.2 * s)}" fill="none" stroke="#0f766e" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" opacity=".75"/></g>`;
  }
  function walkerS(sp, W, t, F, o){
    o = o || {};
    const w = walkAt(W, t), p = F.P(w.p), s = G.u * (o.size || 1.4);
    const ph = w.walked * F.s / (G.u * 1.6);
    sp.push({ t:"raw", k:"walker", svg:walkerSvg(p, w.h, ph, s), o:o.o == null ? 1 : o.o, z:4, own:!!o.own });
    return w;
  }

  /* ---------------- the turn dial: how far the walker has turned ---------------- */
  function dialPlan(res){
    const u = G.u, side = G.W > G.H * 1.25, r = clamp(Math.min(G.W, G.H) * .12, u * 2.2, u * 3.6);
    return side ? { side, r, right:r * 2 + u * 2.6 } : { side, r, bot:r * 2 + u * 3.4 };
  }
  function dialCentre(D, res){
    const u = G.u;
    if(D.side){ const top = (res.top || 0) + u * .6, bot = G.H - (res.bot || 0) - u * 1.6; return [G.W - (res.right || 0) - u * 1.3 - D.r, (top + bot) / 2]; }
    return [(G.W - (G.wide ? res.right || 0 : 0)) / 2, G.H - (res.bot || 0) - u * 2.1 - D.r];
  }
  /* secs: [{a0, a1, col}] in degrees turned (0 = the start); turned = how far so far */
  function dialSvg(c, r, h0, secs, turned, o){
    o = o || {};
    const f = v => v.toFixed(1), sa = d => dirS(h0 + d), at = (d, rr) => add2(c, mul2(sa(d), rr));
    let s = `<circle cx="${f(c[0])}" cy="${f(c[1])}" r="${f(r)}" fill="#fff" stroke="#cbd5e1" stroke-width="1.6"/>`;
    secs.forEach(S0 => {
      const d = S0.a1 - S0.a0; if(d < .05) return;
      const p1 = at(S0.a0, r), p2 = at(S0.a1, r), lg = d > 180 ? 1 : 0;
      if(d >= 359.95) s += `<circle cx="${f(c[0])}" cy="${f(c[1])}" r="${f(r)}" fill="${S0.col}" opacity="${S0.op || .82}"/>`;
      else s += `<path d="M${f(c[0])} ${f(c[1])} L${f(p1[0])} ${f(p1[1])} A${f(r)} ${f(r)} 0 ${lg} 0 ${f(p2[0])} ${f(p2[1])}Z" fill="${S0.col}" opacity="${S0.op || .82}" stroke="#fff" stroke-width="1.2"/>`;
    });
    const st = at(0, r * 1.18), st0 = at(0, r * .2);
    s += `<line x1="${f(st0[0])}" y1="${f(st0[1])}" x2="${f(st[0])}" y2="${f(st[1])}" stroke="#64748b" stroke-width="1.6" stroke-dasharray="4 3"/>`;
    const nd = at(turned, r * .86), hb = add2(c, mul2(sa(turned), r * .62)), nn = dirS(h0 + turned + 90);
    s += `<line x1="${f(c[0])}" y1="${f(c[1])}" x2="${f(nd[0])}" y2="${f(nd[1])}" stroke="#0f172a" stroke-width="3" stroke-linecap="round"/>`;
    s += `<path d="M${f(nd[0])} ${f(nd[1])} L${f(hb[0] + nn[0] * r * .13)} ${f(hb[1] + nn[1] * r * .13)} L${f(hb[0] - nn[0] * r * .13)} ${f(hb[1] - nn[1] * r * .13)}Z" fill="#0f172a"/>`;
    s += `<circle cx="${f(c[0])}" cy="${f(c[1])}" r="${f(r * .09)}" fill="#0f172a"/>`;
    const fs = G.u * .95, big = o.over ? COL.red : turned >= 359.5 && turned <= 360.5 ? COL.ans : COL.ink;
    s += `<text x="${f(c[0])}" y="${f(c[1] + r + fs * 1.15)}" font-size="${f(fs)}" text-anchor="middle" class="mt halo" fill="${big}">turned ${vs(Math.round(turned * 10) / 10)}°</text>`;
    return s;
  }
  function dialS(sp, c, r, h0, secs, turned, o){ sp.push({ t:"raw", k:"dial", svg:dialSvg(c, r, h0, secs, turned, o), o:o && o.op != null ? o.op : 1, z:2, own:!!(o && o.own) }); }
  /* the sectors of a walk so far, one per turn, coloured by corner */
  function walkSecs(W, w, col){
    const out = []; let acc = 0;
    W.legs.filter(l => l.k === "t").forEach((l, j) => {
      const f = j < w.done ? 1 : w.cur && j === w.done ? w.cur.f : 0;
      if(f > 0){ const c = col(l, j); out.push({ a0:Math.min(acc, 360), a1:Math.min(acc + l.e * f, 360), col:c }); if(acc + l.e * f > 360) out.push({ a0:Math.max(acc, 360) - 360, a1:acc + l.e * f - 360, col:COL.red, op:.55 }); }
      acc += l.e * f;
    });
    return out;
  }

  /* ---------------- tab 1: cut it into triangles ---------------- */
  const T1C = "#2563eb";
  function newLive(tab){ const R = S.R; S.live = { tab, P:R.P.map(p => p.slice()), t:1, n0:R.n }; }
  function parEnds(P){ const d = norm(sub2(P[1], P[0])), L = dist(P[0], P[1]) * .62; return [add2(P[2], mul2(d, -L)), add2(P[2], mul2(d, L))]; }
  function sc1(k){
    const R = S.R, u = G.u, sp = [], res = resFor(k), live = atS(k, "drag");
    if(live && (!S.live || S.live.tab !== 1)) newLive(1);
    const P = live ? S.live.P : R.P, n = P.length;
    const box = boxFor(Object.assign({ l:2.4, r:2.4, t:2.2, b:2.2 }, res));
    const fitPts = R.n === 3 ? P.concat(parEnds(R.P)) : P;
    const F = live ? liveFit(P, box) : fitTo(fitPts, box);
    const Pp = P.map(F.P), cen = cenOf(Pp);
    const cutting = !live && R.n > 3 && atS(k, "cut") && !atS(k, "other"), triStep = !live && isS(k, "tri"), other = !live && isS(k, "other");
    sp.push(pgS("poly", Pp, { fill:cutting ? "rgba(255,255,255,0)" : COL.oF, c:COL.ink, sw:2.6, z:1 }));
    const L = LET.slice(0, n).split("");
    L.forEach((l, i) => sp.push(vLab("L" + i, Pp, i, l, { fs:u * .95, pri:3, off:live ? u * 1.75 : null })));
    /* the triangles from corner A */
    if(cutting){
      const m = n - 3, e = isS(k, "cut") ? G.e : 1;
      for(let j = 0; j < m; j++){
        const f = m ? seg(e, j / m, (j + 1) / m) : 1;
        if(f > 0) sp.push(Object.assign(lnS("dg" + j, Pp[0], lerp2(Pp[0], Pp[j + 2], f), PC(j), { sw:2.4, z:1 }), { own:isS(k, "cut") }));
      }
      for(let j = 0; j < n - 2; j++){
        const f = m ? seg(e, Math.min(j, m - 1) / m, (Math.min(j, m - 1) + 1) / m) : 1;
        const T = [Pp[0], Pp[j + 1], Pp[j + 2]];
        sp.push(Object.assign(pgS("tf" + j, T, { fill:PF(j), c:"none", z:0, o:f }), { own:isS(k, "cut") }));
        if(triStep){
          const tc = cenOf(T);
          sp.push(txS("t180" + j, tc[0], tc[1] + u * .3, "180°", { fs:u * .82, c:PC(j), pri:6, cls:"mt" }));
          [[0, 1, 2], [1, 2, 0], [2, 0, 1]].forEach(([a, b, c]) => arcSp(sp, `ta${j}_${a}`, T[a], T[b], T[c], { r:Math.min(u * .95, Math.min(dist(T[a], T[b]), dist(T[a], T[c])) * .28), c:PC(j), sw:2.4 }));
        }
      }
    }
    /* a point inside, joined to every corner */
    if(other){
      const O = F.P(R.O);
      Pp.forEach((p, i) => sp.push(lnS("sp" + i, O, p, COL.kD, { sw:1.8, dash:"5 4", z:1 })));
      sp.push(dotS("O", O, COL.kD, u * .28));
      arcSp(sp, "Oc", O, add2(O, [u * 3, 0]), add2(O, [u * 3, -.001]), { r:u * 1.05, c:COL.red, sw:2.4 });
      sp.push({ t:"raw", k:"Ocirc", svg:`<circle cx="${O[0].toFixed(1)}" cy="${O[1].toFixed(1)}" r="${(u * 1.05).toFixed(1)}" fill="${COL.redF}" stroke="${COL.red}" stroke-width="2.2"/>`, z:2 });
      sp.push(txS("O360", O[0], O[1] - u * 1.5, "360°", { fs:u * .86, c:COL.red, pri:7, cls:"mt" }));
    }
    /* the triangle: the line through C, and the angles of A and B carried to C */
    if(R.n === 3 && !live){
      const [A, B, C] = Pp, d = norm(sub2(B, A)), Lp = dist(A, B) * .62 * 1;
      const E1 = F.P(parEnds(R.P)[0]), E2 = F.P(parEnds(R.P)[1]);
      if(atS(k, "par")){
        sp.push(lnS("par", E1, E2, COL.p[2], { sw:2.4, z:1 }));
        chevS(sp, "pv1", lerp2(A, B, .5), d, COL.p[2], 1);
        chevS(sp, "pv2", lerp2(C, E2, .55), d, COL.p[2], 1);
        const at = isS(k, "par") ? 0 : 1;
        const rr = Math.min(u * 1.5, Math.min(dist(A, B), dist(A, C), dist(B, C)) * .3);
        if(at) arcSp(sp, "cA", C, sub2(C, mul2(d, 80)), A, { r:rr, c:PC(0), fill:PF(0), lab:R.ang[0] + "°", fs:u * .84, sw:2.4 });
        else arcSp(sp, "cA", A, B, C, { r:rr, c:PC(0), fill:PF(0), sw:2.4 });
        if(at) arcSp(sp, "cB", C, add2(C, mul2(d, 80)), B, { r:rr, c:PC(1), fill:PF(1), lab:R.ang[1] + "°", fs:u * .84, sw:2.4 });
        else arcSp(sp, "cB", B, C, A, { r:rr, c:PC(1), fill:PF(1), sw:2.4 });
      }
      if(atS(k, "line")){
        const rr = u * 2.3, a0 = Math.atan2(-d[1], -d[0]), f = v => v.toFixed(1);
        const p1 = add2(C, mul2(d, -rr)), p2 = add2(C, mul2(d, rr));
        sp.push({ t:"raw", k:"strA", svg:`<path d="M${f(p2[0])} ${f(p2[1])} A${f(rr)} ${f(rr)} 0 0 1 ${f(p1[0])} ${f(p1[1])}" fill="none" stroke="${COL.ans}" stroke-width="2.4" stroke-dasharray="5 4"/>`, z:2 });
        const below = add2(C, mul2([-d[1], d[0]], rr + u * .9));
        sp.push(txS("str180", below[0], below[1] + u * .3, "180°", { fs:u * .95, c:COL.ans, pri:8, cls:"mt" }));
      }
    }
    /* the angles of the polygon */
    const showA = live ? shownAngles(P).int : R.ang;
    const labOn = live || atS(k, "angles");
    const arcO = triStep ? 0 : 1;
    const tri3 = R.n === 3 && !live, rr3 = tri3 ? Math.min(u * 1.5, Math.min(dist(Pp[0], Pp[1]), dist(Pp[0], Pp[2]), dist(Pp[1], Pp[2])) * .3) : null;
    for(let i = 0; i < n; i++){
      const nr = Math.min(dist(Pp[i], Pp[(i + 1) % n]), dist(Pp[i], Pp[(i + n - 1) % n]));
      const c3 = tri3 && i < 2 ? PC(i) : T1C;
      intArc(sp, "a" + i, Pp, i, { c:c3, fill:tri3 && i < 2 ? PF(i) : "rgba(37,99,235,.08)", lab:labOn ? (live ? showA[i] + "°" : HIDE("v:a" + i, showA[i] + "°")) : null, o:arcO, sw:2.2, lc:tri3 && i < 2 ? c3 : COL.ink, r:live ? Math.min(u * 1.75, nr * .32) : tri3 ? rr3 : null });
    }
    if(live){
      Pp.forEach((p, i) => sp.push(hdlS("h" + i, p, COL.kD)));
      G.lv = { F, kind:"t1", Pp };
    }
    return sp;
  }

  /* ---------------- tab 2: exterior angles ---------------- */
  function sc2(k){
    const R = S.R, u = G.u, sp = [], res = resFor(k), live = atS(k, "drag");
    if(live && (!S.live || S.live.tab !== 2)) newLive(2);
    const P = live ? S.live.P : R.P, n = P.length;
    const D = dialPlan(res);
    const box = boxFor(Object.assign({ l:2.6, r:2.6, t:2.4, b:2.4 }, res, { right:(res.right || 0) + (D.right || 0), bot:(res.bot || 0) + (D.bot || 0) }));
    const shrink = !live && atS(k, "shrink") && !atS(k, "pair"), sh = !live && isS(k, "shrink") ? G.e : shrink ? 1 : 0;
    const fp = P.concat(extEnds(P));
    const F = live ? liveFit(fp, box) : fitTo(fp, box);
    const O = cenOf(P), Ps = P.map(p => lerp2(p, O, sh * .985)), Pp = Ps.map(F.P);
    const vals = live ? shownAngles(P) : { ext:R.ext, int:R.ang };
    const W = live ? walkPlan(P, null) : R.W;
    sp.push(pgS("poly", Pp, { fill:COL.oF, c:COL.ink, sw:2.6, z:1, o:1 - sh * .8 }));
    const L = LET.slice(0, n).split("");
    if(!atS(k, "pair") || live) L.forEach((l, i) => sp.push(vLab("L" + i, Pp, i, l, { fs:u * .95, pri:3, o:1 - sh, off:live ? u * 1.75 : null })));
    const walking = !live && isS(k, "walk"), tw = walking ? S.pr : 1;
    /* how much of each corner's exterior angle is shown */
    const st = Array(n).fill(0);
    if(live) st.fill(1);
    else if(atS(k, "walk")){
      if(walking){ const w = walkAt(W, tw); W.legs.filter(l => l.k === "t").forEach((l, j) => { st[l.c] = j < w.done ? 1 : w.cur && j === w.done ? Math.max(.001, w.cur.f) : 0; }); }
      else st.fill(1);
    } else if(atS(k, "def")) st[1] = 1;
    const own = walking || isS(k, "shrink");
    if(atS(k, "pair") && !live && !isS(k, "opp")){
      for(let i = 0; i < n; i++) intArc(sp, "ia" + i, Pp, i, { c:COL.muted, fill:"rgba(100,116,139,.10)", lab:vals.int[i] + "°", fs:u * .74, lc:COL.muted, sw:1.8 });
    }
    if(st.some(v => v > 0)){
      const rW = lerp(Math.min(u * 1.55, perim(P) / n * F.s * .22), Math.min(u * 3.8, box.h * .26), sh);
      const opts = { vals:(atS(k, "walk") || live) ? vals.ext : null, fs:u * (atS(k, "pair") ? .74 : .82) };
      if(shrink){ opts.r = rW; opts.extL = rW * 1.25; }
      if(isS(k, "def") || (isS(k, "pred"))) opts.labs = { 1:isS(k, "def") ? "exterior angle" : `${vals.ext[1]}°` };
      if(isS(k, "opp")) opts.col = i => i === 2 ? COL.ans : COL.soft;
      const before = sp.length;
      extMarks(sp, Ps, F, st, opts);
      if(own) for(let j = before; j < sp.length; j++) sp[j].own = true;
    }
    if(isS(k, "def") || isS(k, "pred")){
      intArc(sp, "ia1", Pp, 1, { c:COL.muted, fill:"rgba(100,116,139,.10)", lab:isS(k, "def") ? "interior angle" : null, fs:u * .74, lc:COL.muted, sw:1.8 });
    }
    if(isS(k, "opp")){
      [0, 1].forEach(i => intArc(sp, "ia" + i, Pp, i, { c:COL.ans, fill:COL.ansF, lab:vals.int[i] + "°", fs:u * .8, lc:COL.ans, sw:2.2 }));
      intArc(sp, "ia2", Pp, 2, { c:COL.muted, lab:vals.int[2] + "°", fs:u * .74, lc:COL.muted, sw:1.8 });
    }
    /* the walker and the dial */
    const tW = live ? (S.live.t == null ? 1 : S.live.t) : walking ? tw : atS(k, "walk") ? 1 : 0;
    if(live || !atS(k, "shrink")) walkerS(sp, W, tW, F, { own:walking || live });
    if(live || ((atS(k, "pred") || atS(k, "walk")) && !atS(k, "pair"))){
      const w2 = walkAt(W, tW);
      dialS(sp, dialCentre(D, res), D.r, W.h0, tW > 0 ? walkSecs(W, w2, l => PC(l.c)) : [], tW > 0 ? w2.turned : 0, { own:walking || live });
    }
    if(live){
      Pp.forEach((p, i) => sp.push(hdlS("h" + i, p, COL.kD)));
      G.lv = { F, kind:"t2", Pp };
    }
    return sp;
  }

  /* ---------------- tab 3: regular polygons ---------------- */
  const T3C = ["#0d9488", "#5eead4"];
  /* a fit with a largest scale */
  function fitMax(pts, box, sMax){
    const bb = bb2(pts), bw = Math.max(1e-6, bb.x1 - bb.x0), bh = Math.max(1e-6, bb.y1 - bb.y0);
    const s = Math.min(box.w / bw, box.h / bh, sMax), ox = box.x + (box.w - bw * s) / 2 - bb.x0 * s, oy = box.y + (box.h - bh * s) / 2 + bb.y1 * s;
    return { s, P:p => [ox + p[0] * s, oy - p[1] * s], M:q => [(q[0] - ox) / s, (oy - q[1]) / s] };
  }
  const blendF = (A, B, z) => ({ s:lerp(A.s, B.s, z), P:p => lerp2(A.P(p), B.P(p), z), M:B.M });
  function sc3(k){
    const R = S.R, u = G.u, sp = [], res = resFor(k), P = R.P, closed = R.ok;
    const D = dialPlan(res);
    const box = boxFor(Object.assign({ l:2.6, r:2.6, t:2.4, b:2.4 }, res, { right:(res.right || 0) + (D.right || 0), bot:(res.bot || 0) + (D.bot || 0) }));
    const n = P.length, W = R.W, kind = R.kind;
    const Fall = fitTo(P.concat(extEnds(P, closed)), box);
    const walking = isS(k, "walk"), after = atS(k, "walk") && !walking;
    /* before the walk (how many sides? can it?) the board looks at one corner; the walk starts by pulling back to the whole path */
    let F = Fall, z = 1;
    if(kind !== "fwd"){
      z = walking ? ease(seg(S.pr, 0, .16)) : after ? 1 : 0;
      if(z < 1){ const ce = add2(P[1], mul2(norm(sub2(P[1], P[0])), .62)); F = blendF(fitMax([P[0], P[1], P[2], ce, add2(P[0], [0, -.25])], box, Fall.s * 3.2), Fall, z); }
    }
    const tw = walking ? (kind !== "fwd" ? seg(S.pr, .16, 1) : S.pr) : after ? 1 : 0;
    const w = walkAt(W, tw), Pp = P.map(F.P);
    const full = kind === "fwd" || after;
    const sides = closed ? n : n - 1;
    for(let i = 0; i < sides; i++){
      const a = Pp[i], b = Pp[(i + 1) % n];
      let f;
      if(full) f = 1;
      else if(walking) f = w.side >= 0 ? (i < w.side ? 1 : i === w.side ? w.f : 0) : i < w.done + (w.cur ? 1 : 0) ? 1 : 0;
      else f = i < 2 ? 1 : 0;
      if(f > 0) sp.push(Object.assign(lnS("s" + i, a, lerp2(a, b, f), COL.ink, { sw:2.6, z:1 }), { own:walking }));
    }
    if(full && closed) sp.push(pgS("pf", Pp, { fill:COL.oF, c:"none", z:0 }));
    const e = R.e, turns = W.legs.filter(l => l.k === "t");
    const lc = () => COL.kD;
    if(closed){
      const st = Array(n).fill(0);
      if(walking) turns.forEach((l, j) => { st[l.c % n] = j < w.done ? 1 : w.cur && j === w.done ? Math.max(.001, w.cur.f) : 0; });
      else if(after) st.fill(1);
      else if(kind === "fwd"){ if(atS(k, "ext")) st.fill(1); }
      else st[1] = 1;
      const knownE = kind === "fwd" || !(kind === "back" && R.given === "int" && !atS(k, "ext")) && !(kind === "can" && !atS(k, "ext"));
      const labs = {}; for(let i = 0; i < n; i++) labs[i] = (n <= 9 || i === 1) ? (knownE || i !== 1 ? HIDE("v:e", `${vs(e)}°`) : "?") : "";
      if(!knownE) labs[1] = "?";
      const before = sp.length;
      extMarks(sp, P, F, st, { labs, col:i => T3C[i % 2], lc, fs:u * .8 });
      if(walking) for(let j = before; j < sp.length; j++) sp[j].own = true;
    } else {
      /* an open walk: the exterior angle at each corner reached; the last one, past a full turn, in red */
      const before = sp.length;
      for(let i = 1; i < n; i++){
        const j = i - 1, s = walking ? (j < w.done ? 1 : w.cur && j === w.done ? w.cur.f : 0) : after ? 1 : i === 1 ? 1 : 0;
        if(!(s > 0)) continue;
        const last = false, V = Pp[i], hIn = hdg(sub2(P[i], P[i - 1])), Ls = dist(Pp[i], Pp[i - 1]) * .5, Xs = add2(V, mul2(dirS(hIn), Ls)), col = T3C[j % 2];
        sp.push(lnS("xl" + i, V, Xs, col, { sw:2, dash:"6 5", z:1 }));
        const r = Math.min(u * 1.3, Ls * .5);
        const lab = s >= 1 && !last ? (i === 1 && !atS(k, "ext") ? "?" : `${vs(e)}°`) : null;
        turnArc(sp, "xa" + i, V, hIn, e * s, { near:Math.max(r * 2.2, Ls), r, c:col, fill:last ? COL.redF : "rgba(13,148,136,.18)", lab, fs:u * .78, lc:COL.kD });
      }
      if(walking) for(let j = before; j < sp.length; j++) sp[j].own = true;
    }
    /* the interior angle at corner 1 */
    if(!(atS(k, "walk") && kind !== "fwd")){
      const knownI = kind === "fwd" ? atS(k, "int") : kind === "back" ? (R.given === "int" || atS(k, "int")) : true;
      if(kind !== "fwd" || atS(k, "int")) intArc(sp, "ia1", Pp, 1, { c:COL.ans, fill:COL.ansF, lab:knownI ? `${vs(R.int)}°` : "?", fs:u * .84, lc:knownI ? COL.ans : COL.unk, sw:2.2 });
    }
    /* the walker and the dial */
    walkerS(sp, W, tw, F, { own:walking || (kind !== "fwd" && !after) });
    if(atS(k, "walk") || atS(k, "turns") || kind === "fwd"){
      let secs, turned;
      const ghost = () => { if(closed) return; const a0 = R.m * e, a1 = a0 + e; secs.push({ a0:Math.min(a0, 360), a1:Math.min(a1, 360), col:COL.red, op:.3 }); if(a1 > 360) secs.push({ a0:0, a1:a1 - 360, col:COL.red, op:.3 }); };
      if(atS(k, "walk")){ secs = walkSecs(W, w, (l, j) => T3C[j % 2]); turned = w.turned; if(after) ghost(); }
      else if(kind === "fwd"){ secs = []; turned = 0; }
      else { secs = []; let acc = 0; const m = closed ? R.n : R.m; for(let j = 0; j < m; j++){ secs.push({ a0:acc, a1:acc + e, col:T3C[j % 2] }); acc += e; } turned = acc; ghost(); }
      dialS(sp, dialCentre(D, res), D.r, W.h0, secs, turned, { own:walking });
    }
    if(!closed && after){
      const a = Pp[0], b = Pp[n - 1];
      sp.push(lnS("gap", a, b, COL.unk, { sw:2.4, dash:"4 4", z:3 }));
      sp.push(dotS("g0", a, COL.unk, u * .26));
      const c = cenOf(Pp), m = mid(a, b), d = norm(sub2(m, c));
      sp.push(txS("gapL", m[0] + d[0] * u * 2.2, m[1] + d[1] * u * 2.2, "doesn't close", { fs:u * .82, cls:"ui", c:COL.unk, pri:7 }));
    }
    return sp;
  }

  /* ---------------- tab 4: reason it out ---------------- */
  const PUR = "#7c3aed";
  function sc4(k){
    const R = S.R, u = G.u, sp = [], res = resFor(k), fig = R.fig, chain = R.chain;
    const names = Object.keys(fig.pts), mp = names.map(nm => fig.pts[nm]);
    const box = boxFor(Object.assign({ l:2.6, r:2.6, t:2.2, b:2.2 }, res));
    const F = fitTo(mp, box), Pt = {}; names.forEach(nm => { Pt[nm] = F.P(fig.pts[nm]); });
    const cen = cenOf(names.map(nm => Pt[nm]));
    (fig.fill || []).forEach((nm, i) => sp.push(pgS("fl" + i, nm.map(x => Pt[x]), { fill:i ? "rgba(13,148,136,.08)" : COL.oF, c:"none", z:0 })));
    fig.segs.forEach(([a, b], i) => sp.push(lnS("sg" + i, Pt[a], Pt[b], COL.ink, { sw:2.4, z:1 })));
    fig.par.forEach(([a, b], i) => chevS(sp, "pv" + i, lerp2(Pt[a], Pt[b], .32), sub2(Pt[b], Pt[a]), PUR, 1));
    fig.lab.forEach(nm => sp.push(nLab("n" + nm, Pt[nm], cen, nm, { fs:u * .95, pri:5 })));
    fig.ra.forEach(([v, a, b], i) => sp.push(raSp("ra" + i, Pt[v], Pt[a], Pt[b], { c:COL.line })));
    /* which step we are at: found[i] once its step is reached; cur = the step being worked on */
    const found = chain.map((c, i) => atS(k, "s" + i));
    let cur = -1; chain.forEach((c, i) => { if(isS(k, "r" + i) || isS(k, "s" + i)) cur = i; });
    const ask = cur >= 0 && isS(k, "r" + cur), atChain = atS(k, "chain");
    const idx = {}; chain.forEach((c, i) => { idx[c.k] = i; });
    const uses = cur >= 0 ? new Set(chain[cur].uses) : new Set();
    const ticks = fig.tick.slice();
    if(R.fam === "isoS" && found[1]) ticks.push(["A", "B", 1], ["A", "C", 1]);
    ticks.forEach(([a, b, nn], i) => tickS(sp, "tk" + a + b, Pt[a], Pt[b], nn, COL.ink));
    const arcPos = {};
    Object.keys(fig.ang).forEach(key => {
      const A = fig.ang[key], V = Pt[A.v], pa = Pt[A.a], pb = Pt[A.b];
      const near = Math.min(dist(V, pa), dist(V, pb));
      const ci = idx[key], isFound = ci != null && found[ci], isCur = ci === cur;
      let show = A.show === "given" || A.show === "x" || isFound || isCur;
      if(!show) return;
      if(A.val === 90 && A.show !== "x" && (isFound || A.show === "given")){ sp.push(raSp("rq" + key, V, pa, pb, { c:isFound ? COL.kD : COL.line })); arcPos[key] = add2(V, mul2(norm(add2(norm(sub2(pa, V)), norm(sub2(pb, V)))), u * .9)); if(isCur) sp.push(txS("q" + key, arcPos[key][0], arcPos[key][1], "", {})); }
      let col = COL.p[0], lab = A.val + "°", lc = COL.ink, sw = 2.2;
      if(A.show === "x"){ col = COL.unk; lab = A.name; lc = COL.unk; }
      if(isCur && ask){ col = COL.unk; lab = A.show === "x" ? A.name : "?"; lc = COL.unk; sw = 3; }
      else if(isFound){ col = R.find.includes(A.name) ? COL.ans : COL.kD; lab = A.show === "x" ? `${A.name} = ${A.val}°` : `${A.val}°`; lc = col; }
      if(uses.has(key) && !isCur){ col = PUR; lc = PUR; sw = 3; }
      const r = Math.min(u * (A.show === "x" && R.fam === "two" ? 1.7 : 1.45), near * .3);
      if(!(A.val === 90 && A.show !== "x" && (isFound || A.show === "given"))) arcSp(sp, "g" + key, V, pa, pb, { r, c:col, fill:isCur || isFound ? (col === COL.ans ? COL.ansF : col === COL.unk ? COL.unkF : "rgba(13,148,136,.10)") : null, lab, fs:u * (lab === "?" || /^[a-z]$/.test(lab) ? 1.05 : .92), lc, sw });
      const bis = norm(add2(norm(sub2(pa, V)), norm(sub2(pb, V))));
      arcPos[key] = arcPos[key] || add2(V, mul2(bis, r));
    });
    /* lengths */
    Object.keys(fig.len).forEach(key => {
      const Ln = fig.len[key], a = Pt[Ln.a], b = Pt[Ln.b];
      const ci = chain.findIndex(c => c.side), isFound = Ln.unk && ci >= 0 && found[ci];
      const h = Ln.unk ? (isFound ? `x = ${vs(Ln.val)} cm` : "x cm") : Ln.h;
      sp.push(sLab("ln" + key, a, b, cen, h, { fs:u * .86, pri:6, c:Ln.unk ? (isFound ? COL.ans : COL.unk) : COL.ink }));
      if(Ln.unk) arcPos.x = mid(a, b);
    });
    /* the chain: arrows from the angles used to the one found */
    const arrow = (key, from, to, col, op) => {
      const p = arcPos[from], q = arcPos[to]; if(!p || !q || dist(p, q) < u * 3) return;
      const m = mid(p, q), d = norm(sub2(q, p)), nn = [-d[1], d[0]], bend = Math.min(u * 2.2, dist(p, q) * .22);
      const c = add2(m, mul2(nn, bend)), f = v => v.toFixed(1);
      const end = lerp2(c, q, .88), tip = sub2(q, mul2(norm(sub2(q, c)), u * .5)), dd = norm(sub2(tip, end)), n2 = [-dd[1], dd[0]], hl = u * .5;
      const head = `M${f(tip[0])} ${f(tip[1])}L${f(tip[0] - dd[0] * hl + n2[0] * hl * .45)} ${f(tip[1] - dd[1] * hl + n2[1] * hl * .45)}L${f(tip[0] - dd[0] * hl - n2[0] * hl * .45)} ${f(tip[1] - dd[1] * hl - n2[1] * hl * .45)}Z`;
      sp.push({ t:"raw", k:key, svg:`<path d="M${f(p[0])} ${f(p[1])} Q${f(c[0])} ${f(c[1])} ${f(tip[0])} ${f(tip[1])}" fill="none" stroke="${col}" stroke-width="2.2" stroke-dasharray="6 4" opacity="${op}"/><path d="${head}" fill="${col}" opacity="${op}"/>`, z:3 });
      return [.25 * p[0] + .5 * c[0] + .25 * tip[0], .25 * p[1] + .5 * c[1] + .25 * tip[1]];
    };
    const badge = (key, q, i) => { const f = v => v.toFixed(1), rr = u * .62; sp.push({ t:"raw", k:key, svg:`<circle cx="${f(q[0])}" cy="${f(q[1])}" r="${f(rr)}" fill="${PUR}" stroke="#fff" stroke-width="2"/><text x="${f(q[0])}" y="${f(q[1] + rr * .42)}" font-size="${f(rr * 1.2)}" text-anchor="middle" class="ui" fill="#fff" font-weight="900">${i + 1}</text>`, z:4 }); };
    chain.forEach((c, i) => {
      const at = isS(k, "s" + i) || isS(k, "r" + i);
      let mids = [];
      if((at || atChain) && c.uses.length && c.uses.length <= 3) c.uses.forEach(uk => { const m = arrow(`ar${i}_${uk}`, uk, c.side ? "x" : c.k, PUR, at ? .9 : .6); if(m) mids.push(m); });
      if(atChain && found[i]) mids.forEach((q, j) => badge(`bd${i}_${j}`, q, i));
    });
    return sp;
  }

  /* ---------------- the question card's figure ---------------- */
  function cardSVG(){
    const keep = Object.assign({}, G), q = S.q, R = S.R;
    if(q.tab === 3 && q.kind !== "fwd") return "";
    const W = 440, H = 230;
    Object.assign(G, { W, H, u:12.5, wide:false, card:true, e:1 });
    let out = "";
    try {
      const sp = sceneAt(0), L = [[], [], [], [], []];
      sp.forEach(s => { if(s.t === "hdl" || s.k === "walker" || s.k === "dial") return; const h = renderSprite(s); if(h) L[clamp(s.z == null ? 1 : s.z, 0, 4)].push(h); });
      out = L.map(a => a.join("")).join("");
    } catch(e){ out = ""; }
    Object.assign(G, keep); G.card = false;
    return out ? `<svg class="qFig" viewBox="0 0 ${W} ${H}" aria-hidden="true">${out}</svg>` : "";
  }
  function sceneAt(k){
    const q = S.q;
    if(!q) return [];
    G.lv = null; G.sides = [];
    const f = [null, sc1, sc2, sc3, sc4][q.tab];
    return declutter(f(k));
  }

  /* ---------------- the reservations an overlay needs on the board ---------------- */
  function resFor(k){
    const o = ovFor(k), r = { top:0, right:0, bot:0 };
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
    return `<text x="${f1(x)}" y="${f1(y)}" font-size="${fs.toFixed(1)}" text-anchor="${a}" class="${cls}${halo ? " halo" : ""}" fill="${c}" opacity="${op.toFixed(3)}"${tr}>${tsp(h)}</text>`;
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
  const cardWrap = (inner, fz) => `<div class="ovCard" style="font-size:${(G.u * (fz || .92)).toFixed(1)}px">${inner}</div>`;
  const big = (h, f) => `<div class="ovRow"><span class="ovBig stmt" style="font-size:${(G.u * (f || 1.3)).toFixed(0)}px">${h}</span></div>`;
  /* the angle sums, a row for each number of sides */
  function sumTable(n){
    const rows = S.st4 ? [3, 4] : [3, 4, 5, 6, 7, 8].concat(n > 8 ? [n] : []);
    let h = `<table class="tt"><tr><th>Sides</th><th>Triangles</th><th>Angle sum</th></tr>`;
    rows.forEach(r => { h += `<tr class="${r === n ? "on" : ""}"><td class="tn">${r}</td><td class="tn">${r - 2}</td><td class="tn">${(r - 2)} × 180° = ${angSum(r)}°</td></tr>`; });
    if(!S.st4) h += `<tr class="gen"><td class="tn">${LV("n")}</td><td class="tn">${LV("n")} − 2</td><td class="tn">(${LV("n")} − 2) × 180°</td></tr>`;
    return h + `</table>`;
  }
  function liveVals(){ return shownAngles(S.live.P); }
  function ovFor(k){
    const q = S.q, id = ST[k] ? ST[k].id : "", R = S.R, out = [];
    if(!q || !id || G.card) return out;
    const top = (key, html) => out.push({ key, place:KIND_TOP, html, on:true });
    const side = (key, html, hh) => out.push({ key, place:KIND_SIDE, html, hh, on:true });
    const chip = (act, v, t, st) => `<button type="button" class="ovChip${st || ""}" data-act="${act}" data-v="${v}">${t}</button>`;
    const voteSt = (key, ok) => S.vote == null ? "" : String(key) === String(S.vote) ? (String(key) === String(ok) ? " ok" : " no") : String(key) === String(ok) ? " ok" : "";
    const cornerBtns = n => `<div class="ovBtns"><button type="button" class="ovChip" data-act="less"${n <= 3 ? " disabled" : ""}>− corner</button><button type="button" class="ovChip" data-act="more"${n >= 12 ? " disabled" : ""}>+ corner</button><button type="button" class="ovChip" data-act="reset">Start again</button></div>`;
    if(q.tab === 1){
      if(id === "pred") top("pred", `<div class="ovRow"><span class="ovAsk">They add to</span>${R.opts.map(v => chip("vote", v, v + "°", voteSt(v, R.S))).join("")}</div>`);
      if(id === "sum") top("sum", big(`(${R.n} − 2) × 180° = ${HIDE("v:S", R.S + "°")}`));
      if(id === "line") top("line", big(`${ANG("A")} + ${ANG("B")} + ${ANG("C")} = 180°`, 1.15));
      if(id === "table") side("table", cardWrap(`<div class="ovNote">${S.st4 ? "Angle sums" : "Every extra side, one more triangle"}</div>${sumTable(R.n)}`, .84), G.u * 10);
      if(id === "other") top("other", big(`${R.n} × 180° − 360° = ${HIDE("v:S", R.S + "°")}`));
      if(id === "drag"){
        const L = S.live || { P:R.P }, n = L.P.length, v = shownAngles(L.P).int;
        let h = `<div class="ovNote">${cap(polyName(n))}: ${n} corners</div><div class="liveBig">(${n} − 2) × 180° = <b>${angSum(n)}°</b></div>`;
        h += `<div class="ovNote" style="margin-top:.35em;line-height:1.4">The angles add to ${v.reduce((s, a) => s + a, 0)}°.</div>` + cornerBtns(n);
        side("drag", cardWrap(h), G.u * 8);
      }
    }
    if(q.tab === 2){
      if(id === "pred") top("pred", `<div class="ovRow"><span class="ovAsk">It turns</span>${R.optsT.map(v => chip("vote", v, v, voteSt(v, "360°"))).join("")}</div>`);
      if(id === "add") top("add", big(R.ext.map((e, i) => CS(i, HIDE("v:e" + i, e + "°"))).join(" + ") + " = 360°", R.n > 6 ? 1.0 : 1.2));
      if(id === "pair") top("pair", big(`${R.n} × 180° − 360° = ${R.S}° = (${R.n} − 2) × 180°`, 1.05));
      if(id === "opp") top("opp", big(`${ANG("A")} + ${ANG("B")} = ${R.ang[0]}° + ${R.ang[1]}° = ${R.ext[2]}°`, 1.1));
      if(id === "drag"){
        const L = S.live || { P:R.P }, n = L.P.length, v = shownAngles(L.P).ext;
        let h = `<div class="ovNote">The exterior angles</div><div class="liveBig">${v.join("° + ")}° = <b>360°</b></div>`;
        h += `<div class="ovBtns"><button type="button" class="ovChip go" data-act="walk">Walk round &#9656;</button></div>` + cornerBtns(n);
        side("drag", cardWrap(h, n > 7 ? .82 : .92), G.u * 9);
      }
    }
    if(q.tab === 3){
      if(id === "pick") top("pick", `<div class="ovRow"><span class="ovAsk">A regular polygon with ${R.int}° angles?</span>${chip("vote", "yes", "it can", voteSt("yes", R.ok ? "yes" : "no"))}${chip("vote", "no", "it can't", voteSt("no", R.ok ? "yes" : "no"))}</div>`);
      if(id === "turns"){
        if(R.kind === "can" && !R.ok) top("turns", big(`360° ÷ ${R.e}° ${isInt(R.nf * 100) ? "=" : "≈"} ${HIDE("v:n", vs(R.nf))}`));
        else top("turns", big(`360° ÷ ${R.e}° = ${HIDE("v:n", String(R.n))}`));
      }
      if(id === "ext" && R.kind === "fwd") top("ext", big(`360° ÷ ${R.n} ${HIDE("v:e", eqT(R.e))}`));
      if(id === "int" && R.kind !== "can") top("int", big(`180° − ${vs(R.e)}° ${HIDE("v:int", eqT(R.int))}`));
      if(id === "verdict") top("verdict", `<div class="ovRow"><span class="verdict ${R.ok ? "eq" : "ne"}">${R.ok ? `Yes: a regular ${polyName(R.n)}` : `No: ${isInt(R.nf * 100) ? "" : "about "}${vs(R.nf)} sides isn't possible`}</span></div>`);
    }
    if(q.tab === 4){
      const ch = R.chain, cur = ch.findIndex((c, i) => id === "r" + i || id === "s" + i);
      if(id === "given" || id === "card") top("task", `<div class="ovRow"><span class="ovAsk">${R.words}</span><span class="ovTask">${R.ask}</span></div>`);
      else if(cur >= 0 && id === "r" + cur){
        const c = ch[cur], v = S.votes[cur], nm = c.side ? "x" : c.name;
        const st = r => v == null ? "" : r === v ? (r === c.r ? " ok" : " no") : r === c.r ? " ok" : "";
        top("why", `<div class="ovRow"><span class="ovAsk">Which reason gives ${NAMEH(nm)}?</span>${c.opts.map(r => `<button type="button" class="ovChip${st(r)}" data-act="why" data-i="${cur}" data-v="${r}">${RS[r].t}</button>`).join("")}</div>`);
      }
      else if(cur >= 0){
        const c = ch[cur];
        top("why", `<div class="ovRow"><span class="rsn">${RS[c.r].full}</span></div>`);
      }
      else if(id === "chain"){
        const last = ch.filter(c => R.find.includes(c.name));
        top("task", `<div class="ovRow"><span class="ovAsk">${R.ask}</span><span class="verdict eq">${last.map(c => c.side ? `x = ${vs(c.val)} cm` : `${c.name} = ${c.val}°`).join(", ")}</span></div>`);
      }
    }
    return out;
  }

  const OVS = {};
  function renderOverlay(){
    const k = S.step, box = $("bOv"), u = G.u;
    const want = [];
    const prog = k === 0 ? 0 : S.pr >= 1 ? 1 : ease(S.pr);
    ovFor(k).forEach(o => want.push([o, seg(prog, .35, 1)]));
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
      get ANG(){ return ANG; },
      get ANSL(){ return ANSL; },
      get CC(){ return CC; },
      get CODE(){ return CODE; },
      get COL(){ return COL; },
      get CONF(){ return CONF; },
      get CS(){ return CS; },
      get D2R(){ return D2R; },
      get DEFQ(){ return DEFQ; },
      get DG(){ return DG; },
      get FAMS(){ return FAMS; },
      get FAM_ALL(){ return FAM_ALL; },
      get FAM_NAME(){ return FAM_NAME; },
      get FIG(){ return FIG; },
      get FONTS(){ return FONTS; },
      get FR(){ return FR; },
      get G(){ return G; },
      get HIDE(){ return HIDE; },
      get IDX(){ return IDX; },
      get KEYCAP(){ return KEYCAP; },
      get KIND_SIDE(){ return KIND_SIDE; },
      get KIND_TOP(){ return KIND_TOP; },
      get LET(){ return LET; },
      get LV(){ return LV; },
      get MC(){ return MC; },
      get MINUS(){ return MINUS; },
      get NAMEH(){ return NAMEH; },
      get NUM(){ return NUM; },
      get NUMK(){ return NUMK; },
      get OVS(){ return OVS; },
      get PAL(){ return PAL; },
      get PALF(){ return PALF; },
      get PC(){ return PC; },
      get PF(){ return PF; },
      get PNAME(){ return PNAME; },
      get PT(){ return PT; },
      get PUR(){ return PUR; },
      get RAT(){ return RAT; },
      get REG_BACK(){ return REG_BACK; },
      get REG_FWD(){ return REG_FWD; },
      get RS(){ return RS; },
      get S(){ return S; },
      get SENT(){ return SENT; },
      get ST(){ return ST; },
      get T1C(){ return T1C; },
      get T3C(){ return T3C; },
      get TABS(){ return TABS; },
      get TRI(){ return TRI; },
      get TW(){ return TW; },
      get WHY(){ return WHY; },
      get WL(){ return WL; },
      get aPoly(){ return aPoly; },
      get acosD(){ return acosD; },
      get add2(){ return add2; },
      get angMk(){ return angMk; },
      get angN(){ return angN; },
      get angRange(){ return angRange; },
      get angSum(){ return angSum; },
      get anglesOf(){ return anglesOf; },
      get arcSp(){ return arcSp; },
      get areaOf(){ return areaOf; },
      get arwLab(){ return arwLab; },
      get atS(){ return atS; },
      get atanD(){ return atanD; },
      get bb2(){ return bb2; },
      get bbox(){ return bbox; },
      get big(){ return big; },
      get blend(){ return blend; },
      get blendF(){ return blendF; },
      get boxFor(){ return boxFor; },
      get boxOf(){ return boxOf; },
      get buildSteps(){ return buildSteps; },
      get calcShow(){ return calcShow; },
      get canNo(){ return canNo; },
      get cap(){ return cap; },
      get cardSVG(){ return cardSVG; },
      get cardWrap(){ return cardWrap; },
      get cenOf(){ return cenOf; },
      get chainLine(){ return chainLine; },
      get chevS(){ return chevS; },
      get clamp(){ return clamp; },
      get convexOK(){ return convexOK; },
      get cosD(){ return cosD; },
      get cross2(){ return cross2; },
      get declutter(){ return declutter; },
      get derive(){ return derive; },
      get dg(){ return dg; },
      get dialCentre(){ return dialCentre; },
      get dialPlan(){ return dialPlan; },
      get dialS(){ return dialS; },
      get dialSvg(){ return dialSvg; },
      get dimSp(){ return dimSp; },
      get dirS(){ return dirS; },
      get dirV(){ return dirV; },
      get dist(){ return dist; },
      get dot2(){ return dot2; },
      get dotS(){ return dotS; },
      get ease(){ return ease; },
      get enlarge(){ return enlarge; },
      get eqH(){ return eqH; },
      get eqT(){ return eqT; },
      get esc(){ return esc; },
      get extEnds(){ return extEnds; },
      get extMarks(){ return extMarks; },
      get f1(){ return f1; },
      get figExt(){ return figExt; },
      get figIso(){ return figIso; },
      get figIsoS(){ return figIsoS; },
      get figPar(){ return figPar; },
      get figPoly(){ return figPoly; },
      get figQuad(){ return figQuad; },
      get figReg(){ return figReg; },
      get figTwo(){ return figTwo; },
      get findMatch(){ return findMatch; },
      get fitMax(){ return fitMax; },
      get fitTo(){ return fitTo; },
      get frame(){ return frame; },
      get fx(){ return fx; },
      get gcd(){ return gcd; },
      get gridBox(){ return gridBox; },
      get gridS(){ return gridS; },
      get hdg(){ return hdg; },
      get hdlS(){ return hdlS; },
      get hitQ(){ return hitQ; },
      get inLab(){ return inLab; },
      get inPoly(){ return inPoly; },
      get inSideLab(){ return inSideLab; },
      get intArc(){ return intArc; },
      get isInt(){ return isInt; },
      get isS(){ return isS; },
      get kText(){ return kText; },
      get lastStep(){ return lastStep; },
      get lastSvg(){ return lastSvg; },
      get layoutBoard(){ return layoutBoard; },
      get lenText(){ return lenText; },
      get lerp(){ return lerp; },
      get lerp2(){ return lerp2; },
      get liveFit(){ return liveFit; },
      get liveVals(){ return liveVals; },
      get lnS(){ return lnS; },
      get lowest(){ return lowest; },
      get makeFam(){ return makeFam; },
      get makeQ(){ return makeQ; },
      get maps(){ return maps; },
      get mid(){ return mid; },
      get mul2(){ return mul2; },
      get nLab(){ return nLab; },
      get newLive(){ return newLive; },
      get norm(){ return norm; },
      get numKeys(){ return numKeys; },
      get okQ(){ return okQ; },
      get oneText(){ return oneText; },
      get openPath(){ return openPath; },
      get orient(){ return orient; },
      get outLab(){ return outLab; },
      get outN(){ return outN; },
      get outPos(){ return outPos; },
      get ovFor(){ return ovFor; },
      get parEnds(){ return parEnds; },
      get perim(){ return perim; },
      get pgS(){ return pgS; },
      get pick(){ return pick; },
      get pick2(){ return pick2; },
      get pickN(){ return pickN; },
      get plain(){ return plain; },
      get pointIn(){ return pointIn; },
      get polyGen(){ return polyGen; },
      get polyName(){ return polyName; },
      get poseOf(){ return poseOf; },
      get ptxS(){ return ptxS; },
      get qSig(){ return qSig; },
      get r1(){ return r1; },
      get r2(){ return r2; },
      get raSp(){ return raSp; },
      get radText(){ return radText; },
      get reasonText(){ return reasonText; },
      get reduceMotion(){ return reduceMotion; },
      get regPts(){ return regPts; },
      get renderBoard(){ return renderBoard; },
      get renderOverlay(){ return renderOverlay; },
      get renderSprite(){ return renderSprite; },
      get resFor(){ return resFor; },
      get rnd(){ return rnd; },
      get rotP(){ return rotP; },
      get roundTo(){ return roundTo; },
      get rowOf(){ return rowOf; },
      get rx(){ return rx; },
      get sArea(){ return sArea; },
      get sLab(){ return sLab; },
      get save(){ return save; },
      get sc1(){ return sc1; },
      get sc2(){ return sc2; },
      get sc3(){ return sc3; },
      get sc4(){ return sc4; },
      get sceneAt(){ return sceneAt; },
      get seg(){ return seg; },
      get setTab(){ return setTab; },
      get shownAngles(){ return shownAngles; },
      get shuffle(){ return shuffle; },
      get sideSeg(){ return sideSeg; },
      get sidesOf(){ return sidesOf; },
      get simK(){ return simK; },
      get sinD(){ return sinD; },
      get sqLab(){ return sqLab; },
      get sqLabFit(){ return sqLabFit; },
      get steps1(){ return steps1; },
      get steps2(){ return steps2; },
      get steps3(){ return steps3; },
      get steps4(){ return steps4; },
      get sub2(){ return sub2; },
      get sumTable(){ return sumTable; },
      get termin(){ return termin; },
      get tickS(){ return tickS; },
      get tipOf(){ return tipOf; },
      get triFromBase(){ return triFromBase; },
      get triSp(){ return triSp; },
      get tsp(){ return tsp; },
      get turnArc(){ return turnArc; },
      get txS(){ return txS; },
      get txW(){ return txW; },
      get vLab(){ return vLab; },
      get visLen(){ return visLen; },
      get vs(){ return vs; },
      get walkAt(){ return walkAt; },
      get walkPlan(){ return walkPlan; },
      get walkSecs(){ return walkSecs; },
      get walkerS(){ return walkerS; },
      get walkerSvg(){ return walkerSvg; }
  };
})(HOOK);
/* =====================================================================
   PICTURES ON THE CARD (tools/geo-b-quiz/pics.js; shared with the
   worksheets). The figures themselves mostly come from the teaching
   tools' own boards (ePic); these are the pictures the tools don't draw:
     GB.tris  a row of triangles at ONE scale (so congruent triangles look
              congruent): each with its corners named and its marks — side
              lengths, angles with their arcs, right angles, equal-side
              ticks. Used for "pick the congruent pair" and "are these two
              triangles similar?".
   Model points are [x, y] with y up. On paper (o.paper) sizes are mm.
   ===================================================================== */
const GB = (() => {
  const COL = { ink:"#0f172a", muted:"#64748b", line:"#334155", fill:"rgba(100,116,139,.10)", fill2:"rgba(13,148,136,.10)", k:"#0f766e",
    arcs:["#1d4ed8", "#c2410c", "#6d28d9"], unk:"#db2777" };
  const f1 = v => (Math.round(v * 10) / 10).toFixed(1);
  const escT = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const D2R = Math.PI / 180;
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1]], add = (a, b) => [a[0] + b[0], a[1] + b[1]], mul = (a, s) => [a[0] * s, a[1] * s];
  const len = v => Math.hypot(v[0], v[1]), nrm = v => { const l = len(v) || 1; return [v[0] / l, v[1] / l]; };
  const cen = P => [P.reduce((s, p) => s + p[0], 0) / P.length, P.reduce((s, p) => s + p[1], 0) / P.length];
  /* a triangle from its sides: P0 at the origin, P1 along the x-axis, P2 above. a = P1P2, b = P2P0, c = P0P1 */
  function fromSides(a, b, c){ const cA = (b * b + c * c - a * a) / (2 * b * c); return [[0, 0], [c, 0], [b * cA, b * Math.sqrt(Math.max(0, 1 - cA * cA))]]; }
  /* turn (degrees) and flip a triangle about its centre */
  function pose(P, r, m){
    const c = cen(P), cs = Math.cos(r * D2R), sn = Math.sin(r * D2R);
    return P.map(p => { let d = sub(p, c); if(m) d = [-d[0], d[1]]; return [d[0] * cs - d[1] * sn, d[0] * sn + d[1] * cs]; });
  }
  const angAt = (P, i) => { const a = sub(P[(i + 2) % 3], P[i]), b = sub(P[(i + 1) % 3], P[i]); return Math.acos(Math.max(-1, Math.min(1, (a[0] * b[0] + a[1] * b[1]) / (len(a) * len(b))))) / D2R; };
  /* tris: [{ P (3 points), names:["A","B","C"], sides:{ 0:"5", … } (side i = Pi to Pi+1), angs:{ i:{ lab, n } }, ra:i, ticks:{ i:n }, fill, cap }]
     o: { W, H (px, or mm with paper), gap (model units), pad, fs, aria } */
  function tris(list, o){
    o = o || {};
    const paper = !!o.paper, W = o.W || 520, H = o.H || 220;
    /* each triangle in its own frame, laid side by side at one scale */
    const frames = list.map(t => { const xs = t.P.map(p => p[0]), ys = t.P.map(p => p[1]); return { x0:Math.min(...xs), x1:Math.max(...xs), y0:Math.min(...ys), y1:Math.max(...ys) }; });
    const gap = o.gap == null ? 2.4 : o.gap, room = o.room == null ? 1.4 : o.room;
    const tw = frames.reduce((s, f) => s + (f.x1 - f.x0), 0) + gap * (list.length - 1) + room * 2, th = Math.max(...frames.map(f => f.y1 - f.y0)) + room * 2 + (list.some(t => t.cap) ? 1.4 : 0);
    /* o.scale: model units to mm, fixed (a triangle in cm printed at its true size is scale 10) */
    const s = o.scale || Math.min(W / tw, H / th);
    const ww = tw * s, hh = th * s;
    const fs = o.fs || (paper ? 3.6 : Math.max(12, Math.min(17, s * .62)));
    const sw = paper ? .35 : 2.2, swA = paper ? .3 : 1.8;
    let x = room, h = "";
    const capY = list.some(t => t.cap) ? (th - .5) : null;
    list.forEach((t, j) => {
      const f = frames[j], dx = x - f.x0, oy = room + (Math.max(...frames.map(g => g.y1 - g.y0)) - (f.y1 - f.y0)) / 2;
      const X = p => (p[0] + dx) * s, Y = p => (room + (f.y1 - p[1]) + (oy - room)) * s;
      const PP = t.P.map(p => [X(p), Y(p)]), cc = cen(PP);
      /* a cut-out: a dashed line to cut along, a pair of scissors at one corner */
      h += `<polygon points="${PP.map(p => f1(p[0]) + "," + f1(p[1])).join(" ")}" fill="${t.cut ? "#fff" : t.fill || (j ? COL.fill2 : COL.fill)}" stroke="${COL.line}" stroke-width="${sw}" stroke-linejoin="round"${t.cut ? ` stroke-dasharray="${paper ? "1.6 1.1" : "7 5"}"` : ""}/>`;
      if(t.cut){ const m = mul(add(PP[0], PP[1]), .5); h += `<text x="${f1(m[0])}" y="${f1(m[1] + fs * .38)}" text-anchor="middle" font-size="${f1(fs * 1.15)}" fill="${COL.muted}" class="ui">✂</text>`; }
      /* right angle */
      if(t.ra != null){
        const i = t.ra, a = nrm(sub(PP[(i + 2) % 3], PP[i])), b = nrm(sub(PP[(i + 1) % 3], PP[i])), q = paper ? 2.6 : 11;
        const p1 = add(PP[i], mul(a, q)), p3 = add(PP[i], mul(b, q)), p2 = add(p1, mul(b, q));
        h += `<path d="M${f1(p1[0])} ${f1(p1[1])}L${f1(p2[0])} ${f1(p2[1])}L${f1(p3[0])} ${f1(p3[1])}" fill="none" stroke="${COL.ink}" stroke-width="${swA}"/>`;
      }
      /* angles: an arc (n arcs for matching) and the size */
      Object.keys(t.angs || {}).forEach(k => {
        const i = +k, A = t.angs[k], a = nrm(sub(PP[(i + 2) % 3], PP[i])), b = nrm(sub(PP[(i + 1) % 3], PP[i]));
        const a0 = Math.atan2(a[1], a[0]), a1 = Math.atan2(b[1], b[0]);
        let da = a1 - a0; while(da <= -Math.PI) da += 2 * Math.PI; while(da > Math.PI) da -= 2 * Math.PI;
        const r0 = paper ? 4.6 : 20, col = A.col || COL.arcs[(A.n || 1) - 1] || COL.ink;
        for(let q = 0; q < (A.n || 1); q++){
          const r = r0 + q * (paper ? .9 : 4), p0 = add(PP[i], [Math.cos(a0) * r, Math.sin(a0) * r]), p1 = add(PP[i], [Math.cos(a0 + da) * r, Math.sin(a0 + da) * r]);
          h += `<path d="M${f1(p0[0])} ${f1(p0[1])}A${f1(r)} ${f1(r)} 0 0 ${da > 0 ? 1 : 0} ${f1(p1[0])} ${f1(p1[1])}" fill="none" stroke="${col}" stroke-width="${swA}"/>`;
        }
        if(A.lab){
          const mid = a0 + da / 2, rl = r0 + (paper ? 4.4 : 17) + (A.n > 1 ? (A.n - 1) * (paper ? .9 : 4) : 0), p = add(PP[i], [Math.cos(mid) * rl, Math.sin(mid) * rl]);
          h += `<text x="${f1(p[0])}" y="${f1(p[1] + fs * .34)}" text-anchor="middle" font-size="${f1(fs * .92)}" fill="${A.lc || COL.ink}" stroke="#fff" stroke-width="${paper ? .8 : 3}" paint-order="stroke" stroke-linejoin="round">${escT(A.lab)}</text>`;
        }
      });
      /* sides: the length outside the side, and ticks across it */
      Object.keys(t.sides || {}).forEach(k => {
        const i = +k, a = PP[i], b = PP[(i + 1) % 3], m = mul(add(a, b), .5), d = nrm(sub(b, a));
        let nn = [-d[1], d[0]]; if((m[0] - cc[0]) * nn[0] + (m[1] - cc[1]) * nn[1] < 0) nn = mul(nn, -1);
        const off = fs * (Math.abs(nn[1]) > .7 ? .95 : 1.25), p = add(m, mul(nn, off));
        const S0 = t.sides[k], lab = typeof S0 === "object" ? S0.lab : S0, lc = typeof S0 === "object" && S0.c ? S0.c : COL.ink;
        h += `<text x="${f1(p[0])}" y="${f1(p[1] + fs * .34)}" text-anchor="middle" font-size="${f1(fs)}" fill="${lc}" stroke="#fff" stroke-width="${paper ? .8 : 3}" paint-order="stroke" stroke-linejoin="round">${escT(lab)}</text>`;
      });
      Object.keys(t.ticks || {}).forEach(k => {
        const i = +k, a = PP[i], b = PP[(i + 1) % 3], m = mul(add(a, b), .5), d = nrm(sub(b, a)), nn = [-d[1], d[0]], n = t.ticks[k], tl = paper ? 1.6 : 7, sp = paper ? .9 : 4;
        for(let q = 0; q < n; q++){ const c0 = add(m, mul(d, (q - (n - 1) / 2) * sp)); const e0 = add(c0, mul(nn, tl)), e1 = add(c0, mul(nn, -tl));
          h += `<line x1="${f1(e0[0])}" y1="${f1(e0[1])}" x2="${f1(e1[0])}" y2="${f1(e1[1])}" stroke="${COL.ink}" stroke-width="${swA}"/>`; }
      });
      /* the corners' names, out from the middle */
      (t.names || []).forEach((n, i) => { const d = nrm(sub(PP[i], cc)), p = add(PP[i], mul(d, fs * .95));
        h += `<text x="${f1(p[0])}" y="${f1(p[1] + fs * .34)}" text-anchor="middle" font-size="${f1(fs * 1.02)}" font-weight="800" fill="${COL.ink}" class="ptn">${escT(n)}</text>`; });
      if(t.cap && capY != null) h += `<text x="${f1((x + (f.x1 - f.x0) / 2) * s)}" y="${f1(capY * s)}" text-anchor="middle" font-size="${f1(fs * .92)}" font-weight="800" fill="${COL.muted}" class="ui">${escT(t.cap)}</text>`;
      x += (f.x1 - f.x0) + gap;
    });
    const dim = paper ? ` width="${f1(ww)}mm" height="${f1(hh)}mm"` : "";
    return `<svg class="pcPic gbTris" viewBox="0 0 ${f1(ww)} ${f1(hh)}"${dim} data-vw="${f1(ww)}" data-vh="${f1(hh)}" role="img" aria-label="${escT(o.aria || "Triangles")}">${h}</svg>`;
  }
  return { tris, fromSides, pose, angAt, cen };
})();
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
   THE TOOLS' OWN PICTURES, DRAWN SMALL: a tool's board for a question
   at one step (as its question card does), so the picture on the card
   is the picture the model starts from. Each engine has one state; every
   picture is drawn when a paper is made, before any model is loaded, and
   the state is put back afterwards.
   ===================================================================== */
let picDirty = false;
const TRANSIENT = ["vote", "live", "drag", "fam", "turn", "meas", "tw", "sweepA"];
function ePic(key, mq, setO, stepId, o){
  o = o || {};
  const E0 = ENG[key]; if(!E0) return "";
  const S = E0.S, G = E0.G;
  const keepG = Object.assign({}, G), keepSet = Object.assign({}, S.set), keep = {};
  Object.keys(S).forEach(k => { if(k !== "set") keep[k] = S[k]; });
  Object.assign(S.set, { pred:false, mis:false, t4why:false }, setO || {});
  S.q = mq; S.R = o.R || E0.derive(mq);
  TRANSIENT.forEach(k => { if(k in S) S[k] = null; });
  if("votes" in S) S.votes = {};
  const W = o.W || 460, H = o.H || 250;
  /* o.hide: the masks this picture is drawn with (a value shown as x, or left off), as if it were the model before checking */
  const keepMQ = MQ; if(o.hide) MQ = Object.assign({ settled:false }, o.hide);
  let out = "";
  try{
    E0.buildSteps();
    const k = stepId == null ? 1 : (E0.IDX[stepId] != null ? E0.IDX[stepId] : 1);
    Object.assign(G, { W, H, u:o.u || 12.5, wide:false, card:true, e:1 });
    S.step = k; S.pr = 1;
    const sp = E0.sceneAt(k), L = [[], [], [], [], []];
    sp.forEach(s => { if(s.t === "hdl") return; if(o.skip && o.skip(s)) return; const h = E0.renderSprite(s); if(h) L[clamp(s.z == null ? 1 : s.z, 0, 4)].push(h); });
    out = L.map(a => a.join("")).join("");
  } catch(e){ if(window.__GBQ_DEBUG__) console.error(e); out = ""; }
  MQ = keepMQ;
  Object.keys(G).forEach(k => { if(!(k in keepG)) delete G[k]; }); Object.assign(G, keepG); G.card = false;
  Object.keys(S.set).forEach(k => delete S.set[k]); Object.assign(S.set, keepSet);
  Object.keys(S).forEach(k => { if(k !== "set" && !(k in keep)) delete S[k]; }); Object.assign(S, keep);
  picDirty = true;
  if(!out) return "";
  /* trimmed to its ink: the tool lays a figure out for every step of its story, and a card shows one step */
  let vb = [0, 0, W, H];
  if(o.trim !== false && typeof document !== "undefined" && document.body){
    try{
      const host = document.createElement("div");
      host.style.cssText = "position:absolute;left:-9999px;top:0;width:" + W + "px;height:" + H + "px;visibility:hidden;pointer-events:none";
      host.innerHTML = `<svg class="pcPic ePic" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">${out}</svg>`;
      document.body.appendChild(host);
      const bb = host.firstChild.getBBox();
      host.remove();
      if(bb && bb.width > 20 && bb.height > 20){ const m = o.pad == null ? 8 : o.pad; vb = [Math.max(0, bb.x - m), Math.max(0, bb.y - m), Math.min(W, bb.x + bb.width + m) - Math.max(0, bb.x - m), Math.min(H, bb.y + bb.height + m) - Math.max(0, bb.y - m)].map(v => Math.round(v * 10) / 10); }
    } catch(e){}
  }
  return `<svg class="pcPic ePic e${key}" viewBox="${vb.join(" ")}" data-vw="${vb[2]}" data-vh="${vb[3]}" role="img" aria-label="${esc(o.aria || "The figures for this question")}">${out}</svg>`;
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
const PARSE_MSG = { empty:"Type your answer first.", num:"Type a number, like 12, 4.5 or 3/2.", two:"Fill in every box.", stmt:"Fill in every corner of the statement.", chain:"Fill in every angle and choose a reason for every step." };
/* =====================================================================
   QUESTIONS — the figures come from the teaching tools' own question
   makers and derive (the same triangles, constructions, polygons and
   chains of reasoning), so the answer and the model agree. An item:
   { cat, eng ("etb", "ss" or "awr", or null), mq (the tool's question),
   R (the tool's derive of it), stop (the step the model stops at before
   checking), start (the step it opens on), set (the tool's settings for
   the model), mask / maskV (values hidden until the question is checked),
   hideNums (numbers hidden in the step words), q (the question), pic (a
   picture on the card), lines (the answer line, with @F0@ boxes),
   steps:[one] }.
   ===================================================================== */
const stepOf = (cat, t, extra) => Object.assign({ t, cat, vals:[], first:null, last:false, marks:null, nudges:0, nudgeText:null, fixText:null, skipped:false, sel:null }, extra);
function itemOf(o, lines, step){
  return { cat:o.cat, eng:o.mq ? o.eng : null, mq:o.mq || null, R:o.R || null, stop:o.stop, start:o.start || null, set:o.set || null, mask:o.mask || null, maskV:o.maskV || null,
    hideNums:(o.hideNums || []).filter(x => x != null).map(x => typeof x === "number" ? vsN(x) : x), q:o.q, pic:o.pic || "", lines, steps:[step], wide:!!o.wide, ctx:o.ctx || "", view:o.view || "", key:o.key || "",
    same:!!o.same, paper:o.paper || null, tipSwap:o.tipSwap || null };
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
   o.rows = [{ name ("x", "∠ABC"), unit ("°" or "cm"), ans, r (the right reason's key), opts (four reason keys), pre (what the line starts with) }] */
function CHAIN(o){
  const rows = o.rows.map(r => Object.assign({ unit:"°" }, r));
  return itemOf(o, [], stepOf(o.cat, "chain", { rows, vals:rows.map(() => ""), rsel:rows.map(() => null), why:o.why, rmarks:null }));
}
/* the same item's model on the board: eng, the tool's question and its settings, where it opens and where it stops */
const modelOf = (eng, mq, R, set, stop, start, view, o) => Object.assign({ eng, mq, R, set, stop, start, view, same:true }, o || {});
const LVN = { sweet:0, mild:1, medium:2, spicy:3 };
const lvAt = (level, a) => a[LVN[level]];
/* =====================================================================
   ANGLES IN POLYGONS (scope poly) — All the Way Round (ENG.awr): cut it
   into triangles (tab 1), walk all the way round (tab 2), regular
   polygons (tab 3), and reason it out (tab 4): a chain of angles, each
   with its reason from the tool's bank of NSW reasons.
   The model: the triangle cut at Sweet, the walker from Mild, on request
   at Medium, none at Spicy. A chain asks for an angle AND a reason at
   every step, at every level.
   ===================================================================== */
const AW = ENG.awr;
const { derive:aDerive, polyGen:aGen, angSum:aSum, polyName:aName, aPoly:aAn, RS:A_RS, CONF:A_CONF, reasonText:aWhy, LET:A_LET,
  canNo:aCanNo, REG_FWD:A_FWD, REG_BACK:A_BACK, makeFam:aFam } = AW;
const awSet = (tab, o) => Object.assign({ tab, t1n:"mix", t1other:false, t2n:"mix", t3k:"mix", t4fam:"mix", t4why:false, pred:false }, o || {});
const A_VIEW = { 1:"Cut it into triangles", 2:"Walk all the way round", 3:"A regular polygon", 4:"Reason it out" };
/* the tool's board at one step, drawn small; the walker and its dial are left off a picture */
const aPic = (q, step, o) => ePic("awr", q, awSet(q.tab, q.tab === 4 ? { t4fam:q.fam } : {}), step, Object.assign({ W:460, H:250, u:13, skip:s => s.k === "walker" || s.k === "dial" }, o || {}));
const aModel = (q, R, stop, start, o) => modelOf("awr", q, R, awSet(q.tab, q.tab === 4 ? { t4fam:q.fam } : {}), stop, start, A_VIEW[q.tab], o);
const NMP = n => n <= 12 && n !== 11 ? aName(n) : `${n}-sided polygon`;
const anP = n => (/^[aeiou]/.test(NMP(n)) || n === 11 || n === 18 ? "an " : "a ") + NMP(n);
const sumWhy = n => `A polygon with ${n} sides cuts into ${n} − 2 = ${n - 2} triangles from one corner, and the angles of each triangle add to 180°: (${n} − 2) × 180° = ${aSum(n)}°.`;
function polyQ(tab, n, o){
  for(let t = 0; t < 30; t++){ const poly = aGen(n, o); if(poly) return { tab, n, poly }; }
  return null;
}
/* ---------- cut it into triangles ---------- */
function pTri(level){
  const n = level === "sweet" ? pick([4, 5, 6, 6, 7]) : pick([6, 7, 8, 9, 10]);
  const q = polyQ(1, n); if(!q) return null;
  const R = aDerive(q), S0 = R.S;
  const it = MULTI(Object.assign(aModel(q, R, "tri", "cut", { maskV:["S"] }), { cat:"ap-tri", ans:[n - 2, S0], int:true,
    q:`Here is ${anP(n)}. Diagonals from corner A cut it into triangles. How many triangles are there, and what do the angles of the ${NMP(n)} add to?`,
    pic:aPic(q, "cut", { hide:{ maskV:["S"] } }),
    labs:["Number of triangles =", "Angle sum ="], units:["", "°"],
    slips:[[{ x:n, msg:`Count the triangles again: from one corner there are ${n - 3} diagonals, making ${n - 2} triangles.` }, { x:n - 3, msg:`That's the number of diagonals from A. They make one more triangle than that.` }],
      [{ x:n * 180, msg:`That's ${n} × 180°: there are ${n - 2} triangles, not ${n}.` }, { x:(n - 1) * 180, msg:`That's (${n} − 1) × 180°: there are ${n - 2} triangles.` }, { x:360, msg:"That's a quadrilateral's angle sum." }]],
    why:() => sumWhy(n) }));
  return it;
}
function pSum(level){
  const big = level === "spicy" || (level === "medium" && Math.random() < .6) || (level === "mild" && Math.random() < .45);
  const n = level === "sweet" ? pick([5, 6, 7, 8]) : big ? pick([13, 14, 15, 16, 18, 20, 24, 30]) : pick([7, 8, 9, 10, 12]);
  const S0 = aSum(n), slips = [{ x:n * 180, msg:`That's ${n} × 180°. From one corner the ${NMP(n)} cuts into ${n} − 2 triangles, not ${n}.` }, { x:(n - 1) * 180, msg:`That's (${n} − 1) × 180°: it cuts into ${n} − 2 triangles.` },
    { x:360, msg:"360° is what the EXTERIOR angles add to (or a quadrilateral's angles)." }, { x:(n - 2) * 90, msg:"Each triangle's angles add to 180°, not 90°." }];
  const words = n <= 12 && n !== 11 ? `${anP(n)} (${n} sides)` : `a polygon with ${n} sides`;
  let mdl = {};
  if(n <= 12){ const q = polyQ(1, n); if(q){ const R = aDerive(q); mdl = aModel(q, R, "tri", "cut", { maskV:["S"] }); } }
  return ONE(Object.assign(mdl, { cat:"ap-sum", q:`What do the interior angles of ${words} add to?`, pre:"Angle sum =", post:"°", ans:S0, dp:null, int:true, slips, why:() => sumWhy(n) }));
}
/* a missing interior angle: every angle but one given (Spicy: two of them in terms of x) */
function pMiss(level){
  const n = level === "sweet" ? pick([4, 5, 5]) : level === "mild" ? pick([5, 6]) : level === "medium" ? pick([6, 7, 8]) : pick([5, 6, 7]);
  const q = polyQ(1, n, { distinct:true }); if(!q) return null;
  const R = aDerive(q), A = R.ang, S0 = R.S;
  const j = rnd(1, n - 1);
  if(level === "spicy"){
    const ks = A.map((v, k) => k).filter(k => k !== j && A[k] - A[j] >= 6 && A[k] - A[j] <= 60);
    if(!ks.length) return null;
    const k = pick(ks), d = A[k] - A[j], others = A.filter((v, i) => i !== j && i !== k), os = others.reduce((s, v) => s + v, 0);
    const mask = { v:{ ["a" + j]:"x", ["a" + k]:`x + ${d}°` } };
    return ONE(Object.assign({ cat:"ap-miss", R, pic:aPic(q, "angles", { hide:{ mask } }), q:`Find x. The figure is ${anP(n)}.`, pre:`${XV} =`, post:"°", ans:A[j], int:true,
      slips:[{ x:S0 - os - d, msg:"That's 2x. Halve it to find x." }, { x:(S0 - os) / 2, msg:`Take the ${d}° away before halving: 2x + ${d}° = ${S0 - os}°.` }, { x:(n * 180 - os - d) / 2, msg:`The angles add to (${n} − 2) × 180° = ${S0}°.` }],
      why:() => `The angles of ${anP(n)} add to (${n} − 2) × 180° = ${S0}°. So x + (x + ${d}°) + ${others.join("° + ")}° = ${S0}°: 2x + ${d + os}° = ${S0}°, 2x = ${S0 - d - os}°, x = ${A[j]}°.` }));
  }
  const others = A.filter((v, i) => i !== j), os = others.reduce((s, v) => s + v, 0);
  const mask = { v:{ ["a" + j]:"x" } };
  return ONE(Object.assign(aModel(q, R, "sum", "angles", { mask }), { cat:"ap-miss", pic:aPic(q, "angles", { hide:{ mask } }), q:`Find x. The figure is ${anP(n)}.`, pre:`${XV} =`, post:"°", ans:A[j], int:true,
    slips:[{ x:n * 180 - os, msg:`The angles add to (${n} − 2) × 180° = ${S0}°, not ${n} × 180°.` }, { x:(n - 1) * 180 - os, msg:`The angles add to (${n} − 2) × 180° = ${S0}°.` }, { x:360 - os, msg:`360° is a quadrilateral's angle sum; ${anP(n)}'s is ${S0}°.` }, { x:180 - A[j], msg:"That's the exterior angle at that corner." }],
    why:() => `The angles of ${anP(n)} add to (${n} − 2) × 180° = ${S0}°. x = ${S0}° − (${others.join("° + ")}°) = ${S0}° − ${os}° = ${A[j]}°.` }));
}
/* ---------- exterior angles ---------- */
function pExt360(level){
  const n = pick([5, 6, 7, 8]), q = polyQ(2, n); if(!q) return null;
  const R = aDerive(q), S0 = R.S;
  return MC(Object.assign(aModel(q, R, "def", "def"), { cat:"ap-ext360", q:`What do the exterior angles of ${anP(n)} add to (one at each corner)?`,
    opts:["360°, for any convex polygon", `${S0}°, the same as the interior angles`, `${n * 180}°`, "It depends on the shape"], two:true,
    why:() => `Walk all the way round: at each corner you turn through the exterior angle, and back at the start you have turned once, all the way round: 360°. Every convex polygon's exterior angles add to 360°.` }));
}
function pExtMiss(level){
  const n = level === "mild" ? pick([4, 5, 5, 6]) : pick([5, 6, 7]), q = polyQ(2, n, { distinct:true }); if(!q) return null;
  const R = aDerive(q), E = R.ext, j = rnd(0, n - 1);
  if(level === "spicy"){
    const ks = E.map((v, k) => k).filter(k => k !== j && E[k] - E[j] >= 5 && E[k] - E[j] <= 40);
    if(!ks.length) return null;
    const k = pick(ks), d = E[k] - E[j], others = E.filter((v, i) => i !== j && i !== k), os = others.reduce((s, v) => s + v, 0);
    const mask = { v:{ ["e" + j]:"x", ["e" + k]:`x + ${d}°` } };
    return ONE({ cat:"ap-extmiss", pic:aPic(q, "walk", { hide:{ mask } }), q:`The exterior angles of ${anP(n)} are marked. Find x.`, pre:`${XV} =`, post:"°", ans:E[j], int:true,
      slips:[{ x:360 - os - d, msg:"That's 2x. Halve it." }, { x:(360 - os) / 2, msg:`Take the ${d}° away before halving.` }, { x:(aSum(n) - os - d) / 2, msg:"The EXTERIOR angles add to 360°, not the angle sum." }],
      why:() => `The exterior angles add to 360°: 2x + ${d + os}° = 360°, 2x = ${360 - d - os}°, x = ${E[j]}°.` });
  }
  const others = E.filter((v, i) => i !== j), os = others.reduce((s, v) => s + v, 0);
  const mask = { v:{ ["e" + j]:"a" } };
  const two = level !== "mild" && Math.random() < .55;
  const o = Object.assign(aModel(q, R, "add", "walk", { mask }), { cat:"ap-extmiss", pic:aPic(q, "walk", { hide:{ mask } }),
    q:`The exterior angles of ${anP(n)} are marked. Find ${two ? `a, and the interior angle at the same corner` : "a"}.`,
    why:() => `The exterior angles of a convex polygon add to 360°: a = 360° − (${others.join("° + ")}°) = 360° − ${os}° = ${E[j]}°.` + (two ? ` The interior angle and the exterior angle make a straight line: 180° − ${E[j]}° = ${180 - E[j]}°.` : "") });
  const sl = [{ x:aSum(n) - os, msg:`That uses the interior angle sum. The EXTERIOR angles add to 360°.` }, { x:180 - E[j], msg:"That's the interior angle. The exterior angle is the turn." }];
  if(!two) return ONE(Object.assign(o, { pre:`${LT("a", "cUnk")} =`, post:"°", ans:E[j], int:true, slips:sl }));
  return MULTI(Object.assign(o, { ans:[E[j], 180 - E[j]], int:true, labs:[`${LT("a", "cUnk")} =`, "Interior angle ="], units:["°", "°"], slips:[sl, [{ x:E[j], msg:"That's the exterior angle again." }]] }));
}
/* ---------- regular polygons ---------- */
const REGN = { mild:[5, 6, 8, 9, 10, 12], medium:[9, 10, 12, 15, 18, 20], spicy:[15, 18, 20, 24, 30, 36] };
function pRegE(level){
  const n = pick(REGN[level === "sweet" ? "mild" : level]), q = { tab:3, kind:"fwd", n }, R = aDerive(q), e = R.e, i = R.int;
  return MULTI(Object.assign(aModel(q, R, "walk", "walk", { maskV:["e", "int"], hideNums:[vsN(e), vsN(i)] }), { cat:"ap-rege",
    q:`A regular ${NMP(n)} has ${n} equal sides and ${n} equal angles. Find each exterior angle and each interior angle.`,
    ans:[e, i], labs:["Each exterior angle =", "Each interior angle ="], units:["°", "°"], dp:null,
    slips:[[{ x:aSum(n) / n, msg:"That's each INTERIOR angle. Each exterior angle is 360° ÷ the number of sides." }, { x:180 / n, msg:`The exterior angles add to 360°: 360° ÷ ${n}.` }], [{ x:e, msg:"That's the exterior angle." }, { x:360 / n * 2, msg:`Interior + exterior = 180°: 180° − ${vsN(e)}°.` }]],
    why:() => `The ${n} exterior angles are equal and add to 360°: each is 360° ÷ ${n} = ${vsN(e)}°. Interior + exterior = 180°: each interior angle is 180° − ${vsN(e)}° = ${vsN(i)}°. (Check: ${aSum(n)}° ÷ ${n} = ${vsN(i)}°.)` }));
}
function pRegI(level){
  const n = pick(REGN[level === "sweet" ? "mild" : level]), q = { tab:3, kind:"fwd", n }, R = aDerive(q), e = R.e, i = R.int;
  return ONE(Object.assign(aModel(q, R, "ext", "walk", { maskV:["int"], hideNums:[vsN(i)] }), { cat:"ap-regi", q:`What is each interior angle of a regular ${NMP(n)}?`,
    pre:"Each interior angle =", post:"°", ans:i, dp:null,
    slips:[{ x:e, msg:"That's each EXTERIOR angle (360° ÷ n). The interior angle is 180° minus it." }, { x:n * 180 / n, msg:"Use (n − 2) × 180°, then share it between the n angles." }, { x:360 / n, msg:"360° ÷ n is the exterior angle." }],
    why:() => `Each exterior angle is 360° ÷ ${n} = ${vsN(e)}°, so each interior angle is 180° − ${vsN(e)}° = ${vsN(i)}°. Or: the angles add to (${n} − 2) × 180° = ${aSum(n)}°, and ${aSum(n)}° ÷ ${n} = ${vsN(i)}°.` }));
}
function pSides(level){
  const ext = level === "mild" || (level !== "spicy" && Math.random() < .35);
  const n = pick(level === "mild" ? [5, 6, 8, 9, 10, 12] : level === "medium" ? [8, 9, 10, 12, 15, 18, 20] : [15, 18, 20, 24, 30, 36, 40]);
  const q = { tab:3, kind:"back", given:ext ? "ext" : "int", n }, R = aDerive(q), e = R.e, i = R.int;
  const md = aModel(q, R, ext ? "turns" : "ext", ext ? "turns" : "ext", { maskV:["n", "int"], hideNums:[String(n), vsN(i)] });
  if(level === "spicy" && ext) return MULTI(Object.assign({ cat:"ap-n", q:`Each exterior angle of a regular polygon is ${vsN(e)}°. How many sides does it have, and what is each interior angle?`,
    ans:[n, i], int:[true, false], labs:["Number of sides =", "Each interior angle ="], units:["", "°"], dp:null,
    slips:[[{ x:180 / e, msg:"The exterior angles add to 360°: 360° ÷ the exterior angle." }], [{ x:e, msg:"That's the exterior angle." }]],
    why:() => `The exterior angles add to 360°: ${vsN(360)}° ÷ ${vsN(e)}° = ${n} sides. Each interior angle: 180° − ${vsN(e)}° = ${vsN(i)}°.` }));
  return ONE(Object.assign(level === "spicy" ? {} : md, { cat:"ap-n", pre:"Number of sides =", ans:n, int:true,
    q:ext ? `Each exterior angle of a regular polygon is ${vsN(e)}°. How many sides does it have?` : `Each interior angle of a regular polygon is ${vsN(i)}°. How many sides does it have?`,
    slips:ext ? [{ x:180 / e, msg:"The exterior angles add to 360°: 360° ÷ the exterior angle." }] : [{ x:360 / i, msg:`That divides 360° by the INTERIOR angle. First find the exterior angle: 180° − ${vsN(i)}° = ${vsN(e)}°.` }, { x:180 / e, msg:"The exterior angles add to 360°, not 180°." }],
    why:() => (ext ? "" : `Each exterior angle is 180° − ${vsN(i)}° = ${vsN(e)}°. `) + `The exterior angles add to 360°: 360° ÷ ${vsN(e)}° = ${n}, so it has ${n} sides.` }));
}
/* can a regular polygon have this interior angle? */
function pCan(level){
  let int, ok;
  if(Math.random() < .45){ const n = pick(A_BACK.concat([4, 36])); int = 180 - 360 / n; ok = true; }
  else { int = 180 - aCanNo(); ok = false; }
  if(!Number.isInteger(int)) return null;
  const q = { tab:3, kind:"can", int }, R = aDerive(q), e = R.e, nf = 360 / e;
  const nfT = Number.isInteger(nf) ? String(nf) : (Math.abs(nf * 100 - Math.round(nf * 100)) < 1e-9 ? vsN(nf) : "about " + vsN(Math.round(nf * 100) / 100));
  const right = ok ? `Yes: it would have ${R.n} sides` : `No: 360° ÷ ${e}° = ${nfT}, not a whole number of sides`;
  const wr = ok ? [`No: 360° ÷ ${int}° isn't a whole number`, "No: an interior angle must divide 180° exactly", `Yes: it would have ${Math.round(360 / int * 10) / 10} sides`]
    : [`Yes: it would have ${Math.round(nf)} sides`, "Yes: any angle less than 180° works", "No: an interior angle must be a multiple of 10°"];
  return MC(Object.assign(level === "spicy" ? {} : aModel(q, R, "ext", "ext", { maskV:["n"], hideNums:[nfT.replace("about ", ""), String(R.n)] }), { cat:"ap-can",
    q:`Can a regular polygon have interior angles of ${int}°?`, opts:[right].concat(wr), two:true,
    why:() => `Each exterior angle would be 180° − ${int}° = ${e}°, and the exterior angles add to 360°: 360° ÷ ${e}° = ${nfT}. ` + (ok ? `A whole number: a regular ${NMP(R.n)} has interior angles of ${int}°.` : `A polygon can't have part of a side, so no regular polygon has interior angles of ${int}°.`) }));
}
/* interior = k × exterior: how many sides? */
function pMulti(level){
  const k = pick([2, 3, 4, 5, 8]), e = 180 / (k + 1), n = 360 / e, i = k * e;
  return ONE({ cat:"ap-n", q:`In a regular polygon, each interior angle is ${k} times each exterior angle. How many sides does it have?`, pre:"Number of sides =", ans:n, int:true,
    slips:[{ x:e, msg:"That's the exterior angle: now divide 360° by it." }, { x:i, msg:"That's the interior angle: the number of sides is 360° ÷ the exterior angle." }, { x:360 / (180 / k), msg:`Interior + exterior = 180°: ${k}e + e = 180°, so e = 180° ÷ ${k + 1}.` }],
    why:() => `Call the exterior angle e. Interior + exterior = 180°: ${k}e + e = 180°, so ${k + 1}e = 180° and e = ${vsN(e)}°. The exterior angles add to 360°: 360° ÷ ${vsN(e)}° = ${n} sides.` });
}
/* from the angle sum back to the polygon */
function pBack(level){
  const n = pick(level === "medium" ? [7, 8, 9, 10, 12] : [12, 14, 15, 16, 18, 20]), S0 = aSum(n);
  if(level === "spicy" && Math.random() < .55){
    const i = S0 / n;
    if(Math.abs(i * 100 - Math.round(i * 100)) > 1e-9) return null;
    return MULTI({ cat:"ap-back", q:`The interior angles of a regular polygon add to ${S0}°. How many sides does it have, and what is each interior angle?`,
      ans:[n, i], int:[true, false], labs:["Number of sides =", "Each interior angle ="], units:["", "°"], dp:null,
      slips:[[{ x:S0 / 180, msg:`${S0}° ÷ 180° is the number of triangles: n − 2. Add 2.` }], [{ x:S0 / (S0 / 180), msg:"Share the angle sum between n angles, not n − 2." }]],
      why:() => `(n − 2) × 180° = ${S0}°: n − 2 = ${S0} ÷ 180 = ${n - 2}, so n = ${n}. Each angle: ${S0}° ÷ ${n} = ${vsN(i)}°.` });
  }
  return ONE({ cat:"ap-back", q:`The interior angles of a polygon add to ${S0}°. How many sides does it have?`, pre:"Number of sides =", ans:n, int:true,
    slips:[{ x:S0 / 180, msg:`${S0}° ÷ 180° = ${n - 2} is the number of triangles, which is n − 2. Add 2.` }, { x:S0 / 180 + 1, msg:"The number of triangles is n − 2: add 2, not 1." }, { x:S0 / 360, msg:"Each triangle is 180°, so divide by 180°." }],
    why:() => `(n − 2) × 180° = ${S0}°, so n − 2 = ${S0} ÷ 180 = ${n - 2}, and n = ${n}.` });
}
/* ---------- reason it out: an angle and a reason for every step ---------- */
function famQ(fam, level){
  if(fam === "poly"){ const n = pick(level === "sweet" ? [5, 5, 6] : [5, 6, 6, 7]), poly = aGen(n, { distinct:true }); return poly ? { tab:4, fam, n, poly, j:rnd(1, n - 1) } : null; }
  if(fam === "ext"){ const n = pick([4, 5, 5, 6]), poly = aGen(n, { distinct:true }); return poly ? { tab:4, fam, n, poly, j:rnd(1, n - 1) } : null; }
  if(fam === "reg") return { tab:4, fam, n:pick(level === "mild" ? [5, 6, 9, 10] : [5, 6, 9, 10, 12]) };
  if(fam === "two") return { tab:4, fam, n:pick([5, 6, 8]) };
  return aFam(fam);
}
const CHAINF = { sweet:["poly", "quad"], mild:["poly", "ext", "quad", "reg"], medium:["ext", "reg", "two", "iso", "quad"], spicy:["two", "reg", "iso", "par", "ext"] };
function pChain(level, fam0){
  const fam = fam0 || pick(CHAINF[level]);
  let q = null; for(let t = 0; t < 12 && !q; t++) q = famQ(fam, level);
  if(!q) return null;
  const R = aDerive(q), early = LVN[level] <= 1;
  const rows = R.chain.map(c => ({ name:c.side ? "x" : c.name, unit:c.side ? "cm" : "°", ans:c.val, r:c.r, opts:c.opts.slice(), pre:early && c.pre ? c.pre : "" }));
  const line = c => (c.pre ? c.pre + " " : "") + (c.side ? `x = ${vsN(c.val)} cm` : `${c.name} = ${c.expr ? c.expr + " = " : ""}${c.val}°`) + ` (${aWhy(c.r, c.p)}).`;
  const it = CHAIN(Object.assign(aModel(q, R, "given", "given"), { cat:"ap-chain", pic:aPic(q, "given", { W:360, H:230, u:13.5 }),
    q:`${R.words} ${R.ask} Work one step at a time: give each angle${R.chain.some(c => c.side) ? " (or side)" : ""} and the reason for it.`,
    rows, why:() => R.chain.map(line).join(" ") }));
  it.chainR = R;
  return it;
}
/* ---------- spot the mistake ---------- */
function pMis(level){
  const who = pick(NAMESP), kinds = level === "sweet" ? ["nx", "quad"] : level === "mild" ? ["nx", "ext", "regInt", "quad"] : ["nx", "ext", "regInt", "sides", "can"];
  const kind = pick(kinds);
  if(kind === "nx"){ const n = pick([6, 7, 8]);
    return MC({ cat:"ap-mis", q:`${who} says the interior angles of ${anP(n)} add to ${n} × 180° = ${n * 180}°. What went wrong?`,
      opts:[`From one corner it cuts into ${n} − 2 = ${n - 2} triangles, not ${n}: ${aSum(n)}°`, `Nothing: each side makes a triangle`, `It should be ${n} × 360°`, `It should be 360°, like every polygon`], two:true,
      why:() => sumWhy(n) }); }
  if(kind === "quad") return MC({ cat:"ap-mis", q:`${who} says: "A quadrilateral's angles add to 360° only if it is a square or a rectangle." What went wrong?`,
    opts:["Every quadrilateral cuts into 2 triangles: its angles always add to 360°", "Nothing: other quadrilaterals add to less", "Only a square's angles add to 360°", "Quadrilaterals' angles add to 180°"], two:true,
    why:() => "A diagonal cuts any quadrilateral into 2 triangles, so its angles add to 2 × 180° = 360°, whatever its shape." });
  if(kind === "ext"){ const n = pick([5, 6, 8]);
    return MC({ cat:"ap-mis", q:`${who} says the exterior angles of ${anP(n)} add to ${aSum(n)}°, the same as its interior angles. What went wrong?`,
      opts:["The exterior angles of any convex polygon add to 360°", "Nothing: they are the same", `They add to ${n} × 180° = ${n * 180}°`, "Exterior angles add to 180°"], two:true,
      why:() => `Walk all the way round: you turn through every exterior angle and end up facing the way you started, one full turn. They add to 360°. (Interior + exterior at the ${n} corners: ${n * 180}° − 360° = ${aSum(n)}°.)` }); }
  if(kind === "regInt"){ const n = pick([8, 9, 10, 12]), e = 360 / n;
    return MC({ cat:"ap-mis", q:`${who} says each interior angle of a regular ${NMP(n)} is 360° ÷ ${n} = ${vsN(e)}°. What went wrong?`,
      opts:[`360° ÷ ${n} is each EXTERIOR angle: each interior angle is 180° − ${vsN(e)}° = ${vsN(180 - e)}°`, "Nothing: that's right", `It should be 180° ÷ ${n}`, `It should be ${n} × 180° ÷ 360°`], two:true,
      why:() => `The exterior angles add to 360°, so each is 360° ÷ ${n} = ${vsN(e)}°. Interior + exterior = 180°: ${vsN(180 - e)}°.` }); }
  if(kind === "sides"){ const n = pick([10, 12, 18, 20]), i = 180 - 360 / n;
    return MC({ cat:"ap-mis", q:`Each interior angle of a regular polygon is ${vsN(i)}°. ${who} works out 360° ÷ ${vsN(i)}° and says it can't be a polygon. What went wrong?`,
      opts:[`Divide 360° by the EXTERIOR angle: 180° − ${vsN(i)}° = ${vsN(360 / n)}°, and 360° ÷ ${vsN(360 / n)}° = ${n} sides`, "Nothing: no polygon has that angle", `Divide 180° by ${vsN(i)}°`, `Divide ${vsN(i)}° by 360°`], two:true,
      why:() => `The exterior angles add to 360°. Each exterior angle is 180° − ${vsN(i)}° = ${vsN(360 / n)}°, so there are 360° ÷ ${vsN(360 / n)}° = ${n} sides.` }); }
  const e = aCanNo(), int = 180 - e, nf = 360 / e;
  return MC({ cat:"ap-mis", q:`${who} says there is a regular polygon with interior angles of ${int}°: "360° ÷ ${e}° ≈ ${vsN(Math.round(nf * 10) / 10)}, so about ${Math.round(nf)} sides." What went wrong?`,
    opts:["The number of sides must be a whole number, so there's no such polygon", "Nothing: round it to the nearest whole number", "Divide 180° by the exterior angle instead", "It should be 360° ÷ the interior angle"], two:true,
    why:() => `${Math.round(nf)} sides would need exterior angles of exactly 360° ÷ ${Math.round(nf)} = ${vsN(360 / Math.round(nf))}°, not ${e}°. A polygon can't have part of a side: there is no regular polygon with interior angles of ${int}°.` });
}
  /* =====================================================================
     THE PAPER (tools/geo-b-quiz/ws/common.js): Congruent and Similar
     Triangles, and Angles in Polygons. The quizzes' question makers (above)
     give the figures, the answers and the working; this part sets them
     out on paper: figures drawn in mm (triangles to construct and to cut
     out at their true size, polygons to measure with a protractor),
     choices to circle, boxes for numbers (Sweet and Mild) or lines to
     write the working on, a reason for every step of a chain, and an
     answer key that gives the working.
     ===================================================================== */
  const LVI = { sweet:0, mild:1, medium:2, spicy:3 };
  let OPTS = {};
  /* no two questions on a paper the same */
  const sigOfIt = it => it.key ? "k:" + it.key : String(it.q).replace(/<[^>]+>/g, "").slice(0, 180) + "|" + (it.steps[0].opts ? it.steps[0].opts.map(o => o.h).join("/").slice(0, 120) : "") + "|" + String(it.pic || "").length;
  function freshIt(used, make){
    for(let t = 0; t < 30; t++){
      let it = null; try{ it = make(); } catch(e){ it = null; }
      if(!it) continue;
      const k = sigOfIt(it);
      if(used.has(k)) continue;
      used.add(k); return it;
    }
    let it = null; for(let t = 0; t < 10 && !it; t++){ try{ it = make(); } catch(e){ it = null; } }
    return it;
  }
  /* the screen's words, for paper */
  const paperText = s => String(s || "").replace(/ Work one step at a time: give each angle( \(or side\))? and the reason for it\./, " Give a reason for every step.");
  const stripT = s => String(s || "").replace(/<[^>]+>/g, "");
  /* a picture from the quiz (drawn in px) set to a size in mm for paper: mm wide, and never more than maxH tall */
  const mmPic = (h, mm, maxH) => String(h || "")
    .replace(/<svg class="pcPic ([^"]*)" viewBox="([-\d. ]+)"(?: width="[^"]*" height="[^"]*")?/g, (m, a, vb) => {
      const v = vb.trim().split(/\s+/).map(Number), w = v[2], hh = v[3];
      let W = mm, H = mm * hh / w; if(maxH && H > maxH){ W = W * maxH / H; H = maxH; }
      return `<svg class="pcPic ${a}" viewBox="${vb}" width="${W.toFixed(1)}mm" height="${H.toFixed(1)}mm"`; });
  const PIC = () => OPTS.density === "roomy" ? 74 : OPTS.density === "tight" ? 56 : 64;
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
    const answer = key ? keyLine(q0.key) + (q0.why ? whyLine(q0.why) : "") : (q0.ans ? q0.ans(L) : PLINE("Answer:"));
    const kFig = key && q0.figKey ? q0.figKey : (typeof q0.fig === "function" ? q0.fig(L) : q0.fig);
    const body = key && q0.bodyKey != null ? q0.bodyKey : (typeof q0.body === "function" ? q0.body(L) : q0.body);
    let inner;
    if(kFig && q0.side) inner = `<div class="gfig ind"><div class="figC">${kFig}</div><div class="col">${body ? `<div>${body}</div>` : ""}${answer}</div></div>`;
    else inner = (kFig ? `<div class="figRow ind">${kFig}</div>` : "") + (body ? `<div class="ind">${body}</div>` : "") + answer;
    return `<div class="qCard ${q0.cc || ""}"${q0.full ? ' style="grid-column:1 / -1"' : ""}>${HEAD(q0, n, typeof q0.ask === "function" ? q0.ask(L) : q0.ask)}${inner}</div>`;
  }
  /* ---------- a quiz item on paper ---------- */
  const MCLET = "ABCD";
  function mcHTML(s){
    return `<div class="mcP ind">${s.opts.map((o, i) => `<div class="mcPo"><span class="mcL">${MCLET[i]}</span><span class="mcT">${o.h}</span></div>`).join("")}</div>`;
  }
  /* a chain of reasoning: a line for every step, the angle and its reason; at Sweet and Mild the reasons to choose from are printed */
  const RSN = k => (typeof A_RS !== "undefined" && A_RS[k] ? A_RS[k].t : k);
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
  function answerOf(it, L, extra){
    const s = it.steps[0];
    if(s.t === "mc") return mcHTML(s) + `<div class="circ ind">Circle the letter.</div>` + (extra && extra.why ? PLINE("Why:") + (L >= 2 ? wls(1) : "") : "");
    if(s.t === "stmt") return `<div class="ptAns ind stmtP">${s.tri ? "△" : ""}${PTN(s.fname)}&ensp;${s.sym}&ensp;${s.tri ? "△" : ""}${s.ans.map(() => BX("s")).join("")}</div>`;
    if(s.t === "chain") return chainHTML(it, L);
    if(s.t === "fields"){
      const lines = it.plines || it.lines;
      if(L <= 1) return (extra && extra.work ? wls(extra.work) : "") + lines.map(line => `<div class="ptAns ind">${line.replace(/@F\d+@/g, BX("w"))}</div>`).join("");
      return wls(L === 2 ? 1 : 2) + lines.map(line => `<div class="mrow ind">${line.replace(/@F\d+@/g, `<span class="ln sh"></span>`)}</div>`).join("");
    }
    return "";
  }
  const fracKey = f => f.frac && f.kf && !terminD(f.kf.d / gcdN(Math.round(f.kf.n), Math.round(f.kf.d))) ? (() => { const n = Math.round(f.kf.n), d = Math.round(f.kf.d), g = gcdN(n, d); return `${n / g}/${d / g}`; })() : V(f.ans);
  function keyOf(it){
    const s = it.steps[0];
    if(s.t === "mc"){ const i = s.opts.findIndex(o => o.ok); return `<b>${MCLET[i]}</b>&ensp;${s.opts[i].h}`; }
    if(s.t === "stmt") return `${s.tri ? "△" : ""}${s.fname} ${s.sym} ${s.tri ? "△" : ""}<b>${s.ans.join("")}</b>`;
    if(s.t === "chain") return s.rows.map(r => `${NAMEQ(r.name)} = <b>${V(r.ans)}${r.unit === "°" ? "°" : " " + r.unit}</b> (${RSN(r.r)})`).join("<br>");
    if(s.t === "fields") return (it.plines || it.lines).map(l => l.replace(/@F(\d+)@/g, (_, j) => `<b>${fracKey(s.fields[+j])}</b>`)).join("&emsp;");
    return "";
  }
  /* o: { side, cc, fig, figKey, ask, body, bodyKey, ans(L), why (a Why line under a choice), work (lines above the boxes), key, whyKey } */
  function fromItem(it, o){
    o = o || {};
    const s = it.steps[0];
    const fig = o.fig != null ? o.fig : mmPic(it.pic || "", PIC(), o.maxH || 46);
    return { it, side:!!o.side, cc:o.cc || "", ask:o.ask || paperText(it.q), fig, figKey:o.figKey || null, body:o.body, bodyKey:o.bodyKey,
      ans:o.ans || (L => answerOf(it, L, o)), key:o.key || keyOf(it), why:o.whyKey || s.why(), full:!!o.full };
  }
  /* ---------- the frame ---------- */
  function startPage(c){
    const URLP = new URLSearchParams(location.search);
    function fitAll(){
      document.querySelectorAll("#out .qCard").forEach(cardEl => {
        const lim = cardEl.getBoundingClientRect().right - 4;
        cardEl.querySelectorAll(".ptAns, .mrow, .keyAns, .mcP, .chP, .rBank").forEach(el => {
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
    window.__WS__ = Object.assign(PAGE, { TYPES:c.types, ENG, GB, setOpts:o => { OPTS = Object.assign({}, OPTS, o); } }, c.api || {});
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
     ANGLES IN POLYGONS — the paper's sections (tools/geo-b-quiz/ws/poly.js).
     The order is the teaching tool's tabs (All the Way Round): cut it into
     triangles (A), the angle sum (B), a missing angle (C), measure the
     exterior angles with a protractor (D), missing exterior angles and
     interior + exterior (E), regular polygons (F), how many sides? can it?
     (G), reason it out, with a reason for every step (H), spot the mistake
     (I) and fluency (J, off). The polygons come from the tool's own engine,
     drawn from their angles, so they are to scale: print at 100% to
     measure them.
     ===================================================================== */
  const Bx = c => BX(c || "");
  const LETS = "abcdefghijkl";
  /* ---------- A: cut it into triangles ---------- */
  const NCUT = { sweet:[4, 5, 6], mild:[5, 6, 7, 8], medium:[6, 7, 8, 9], spicy:[7, 8, 9, 10] };
  function wCutP(level, i, o, used){
    let n = at(level, i, NCUT[level]), q = null;
    for(let t = 0; t < 20 && (!q || used.has("A" + q.poly.ang.join())); t++) q = polyQ(1, n);
    used.add("A" + q.poly.ang.join());
    const R = aDerive(q), S0 = R.S, L = LVI[level];
    const blank = { v:Object.fromEntries(R.ang.map((v, j) => ["a" + j, ""])) };
    const fig = mmPic(aPic(q, "angles", { hide:{ mask:blank }, W:420, H:250 }), 62, 46);
    const figKey = mmPic(aPic(q, "cut", { hide:{ mask:blank }, W:420, H:250 }), 62, 46);
    const ans = L0 => L0 <= 1
      ? `<div class="ptAns ind"><span class="wt">Diagonals from A:</span> ${Bx("s")} <span class="wt">so</span> ${Bx("s")} <span class="wt">triangles</span></div><div class="ptAns ind"><span class="wt">Angle sum =</span> ${Bx("s")} × 180° = ${Bx("w")}°</div>`
      : wls(1) + PLINE("Angle sum =", "°");
    return { it:{ q:"cut" + q.poly.ang.join() }, side:true, ask:`Here is ${anP(n)}. Draw every diagonal from A. How many triangles do they make? What do the angles inside the ${NMP(n)} add to?`, fig, figKey, ans,
      key:`${n - 3} diagonal${n === 4 ? "" : "s"}, ${n - 2} triangles; (${n} − 2) × 180° = ${S0}°`, why:`Each triangle's angles add to 180°, and together they make up the angles of the ${NMP(n)} exactly.` };
  }
  /* ---------- B: the angle sum (a table) ---------- */
  const TROWS = { sweet:[3, 4, 5, 6, 7, 8], mild:[3, 4, 5, 6, 8, 10, 12], medium:[5, 7, 9, 10, 12, 15, 20], spicy:[6, 9, 11, 14, 18, 24, 30] };
  function wTable(level, i, o, used){
    const L = LVI[level], rows = TROWS[level].slice(), back = L >= 2;
    /* which cells are given: Sweet and Mild give the polygon; from Medium some rows give only the angle sum (backwards) */
    const spec = rows.map((n, j) => ({ n, giveN:!(back && j % 3 === 1), giveT:L === 0 && j < 2, giveS:(L === 0 && j === 0) || (back && j % 3 === 1) }));
    const nmCell = n => n <= 12 && n !== 11 ? cap(NMP(n)) : `${n}-sided polygon`;
    const cell = (show, v) => show ? `<td>${v}</td>` : `<td class="blank"></td>`;
    const tbl = key => `<table class="tblP ind"><tr><th>Polygon</th><th>Sides (n)</th><th>Triangles from one corner</th><th>Angle sum</th></tr>`
      + spec.map(r => `<tr>${cell(r.giveN || key, r.giveN || key ? nmCell(r.n) : "")}${cell(r.giveN || key, r.n)}${cell(r.giveT || key, r.n - 2)}${cell(r.giveS || key, aSum(r.n) + "°")}</tr>`).join("")
      + (L >= 1 ? `<tr><td>n-sided polygon</td><td><i class="mv">n</i></td>${key ? `<td><i class="mv">n</i> − 2</td><td>(<i class="mv">n</i> − 2) × 180°</td>` : `<td class="blank"></td><td class="blank"></td>`}</tr>` : "") + `</table>`;
    used.add("B" + level + i);
    return { it:{ q:"table" + level + i }, cc:"wsTbl", side:false, full:true, ask:"Complete the table." + (back ? " Some rows give the angle sum: work backwards to the polygon." : ""),
      fig:"", body:tbl(false), bodyKey:tbl(true), ans:() => "", key:"", why:"Each extra side makes one more triangle: 180° more. A polygon with n sides cuts into n − 2 triangles, so its angles add to (n − 2) × 180°." };
  }
  /* ---------- C: a missing angle ---------- */
  function wMissP(level, i, o, used){
    const it = freshIt(used, () => pMiss(level)), s = it.steps[0], L = LVI[level], n = it.R ? it.R.n : 0;
    const ans = L0 => L0 <= 1 && n
      ? `<div class="ptAns ind"><span class="wt">Angle sum =</span> (${n} − 2) × 180° = ${Bx("w")}°</div><div class="ptAns ind">${XV} = ${Bx("w")} − ${Bx("w")} = ${Bx("w")}°</div>`
      : wls(L0 >= 3 ? 3 : 2) + PLINE(`${XV} =`, "°");
    return fromItem(it, { side:true, fig:mmPic(it.pic, 66, 50), ans });
  }
  /* ---------- D: measure the exterior angles with a protractor ---------- */
  function wMeasure(level, i, o, used){
    const n = at(level, i, level === "sweet" ? [4, 5] : [5, 6, 4]);
    let q = null; for(let t = 0; t < 20 && (!q || used.has("D" + q.poly.ext.join())); t++) q = polyQ(2, n, { distinct:true });
    used.add("D" + q.poly.ext.join());
    const R = aDerive(q), lets = R.ext.map((v, j) => LETS[j]);
    const mask = { v:Object.fromEntries(R.ext.map((v, j) => ["e" + j, lets[j]])) };
    const fig = mmPic(aPic(q, "walk", { hide:{ mask }, W:520, H:300, u:12 }), 96, 64);
    const figKey = mmPic(aPic(q, "walk", { W:520, H:300, u:12 }), 96, 64);
    const rows = `<div class="ptAns ind">${lets.map(l => `<span class="nw"><i class="mv">${l}</i> = ${Bx("s")}°</span>`).join("&ensp;")}</div>`;
    const ans = L0 => rows + `<div class="ptAns ind">${lets.map(l => `<i class="mv">${l}</i>`).join(" + ")} = ${Bx("w")}°</div>` + (L0 >= 1 ? PLINE("What do you notice?") : "");
    return { it:{ q:"measure" + R.ext.join() }, cc:"wsMeas", side:false, full:true,
      ask:`Each side of this ${NMP(n)} is extended. Measure each exterior angle (${andJ(lets.map(l => `<i class="mv">${l}</i>`))}) with a protractor, to the nearest degree. Then add them up.`, fig, figKey, ans,
      key:`${lets.map((l, j) => `${l} = ${R.ext[j]}°`).join(", ")}; they add to 360°`, why:"Walk all the way round: at each corner you turn through the exterior angle, and back at the start you have turned once: 360°. (Measurements within a degree or two are fine; the total is 360°.)" };
  }
  /* ---------- E: missing exterior angles, and interior + exterior ---------- */
  function wExt(level, i, o, used){
    const K = { sweet:[pExtMiss, pExt360], mild:[pExtMiss, pExt360], medium:[pExtMiss], spicy:[pExtMiss] }[level];
    const it = freshIt(used, () => at(level, i, K)(level === "sweet" ? "mild" : level)), s = it.steps[0];
    return fromItem(it, { side:!!it.pic, fig:it.pic ? mmPic(it.pic, 66, 50) : "", work:s.t === "fields" ? 1 : 0, ans:s.t === "mc" ? (L => answerOf(it, L, { why:true })) : undefined });
  }
  /* ---------- F: regular polygons ---------- */
  const REGT = { sweet:[3, 4, 5, 6, 8], mild:[4, 5, 6, 8, 9, 10], medium:[5, 8, 9, 10, 12, 15, 18], spicy:[9, 12, 15, 18, 20, 24, 36] };
  function wReg(level, i, o, used){
    if(i % 2 === 1){
      const it = freshIt(used, () => (level === "sweet" || level === "mild" ? pRegE : pRegI)(level === "sweet" ? "mild" : level));
      return fromItem(it, { work:LVI[level] >= 2 ? 2 : 1 });
    }
    const L = LVI[level], rows = REGT[level], back = L >= 2;
    const spec = rows.map((n, j) => ({ n, giveN:!(back && j % 3 === 2), giveE:L === 0 && j === 0, giveI:(back && j % 3 === 2) || (L === 0 && j === 0) }));
    const cell = (show, v) => show ? `<td>${v}</td>` : `<td class="blank"></td>`;
    const ext = n => vsN(360 / n) + "°", int = n => vsN(180 - 360 / n) + "°";
    const tbl = key => `<table class="tblP ind"><tr><th>Regular polygon</th><th>Sides (n)</th><th>Each exterior angle</th><th>Each interior angle</th></tr>`
      + spec.map(r => `<tr>${cell(r.giveN || key, cap(NMP(r.n)))}${cell(r.giveN || key, r.n)}${cell(r.giveE || key, ext(r.n))}${cell(r.giveI || key, int(r.n))}</tr>`).join("") + `</table>`;
    used.add("F" + level + i);
    return { it:{ q:"reg" + level + i }, cc:"wsTbl", side:false, full:true, ask:"Complete the table of regular polygons." + (back ? " Some rows give the interior angle: work backwards." : ""),
      fig:"", body:tbl(false), bodyKey:tbl(true), ans:() => "", key:"", why:"Each exterior angle is 360° ÷ n (they add to 360° and are equal); each interior angle is 180° − the exterior angle." };
  }
  /* ---------- G: how many sides? can it? ---------- */
  function wSidesP(level, i, o, used){
    const K = { sweet:[pSides, pBack], mild:[pSides, pBack, pCan], medium:[pSides, pCan, pBack], spicy:[pSides, pMulti, pCan, pBack] }[level];
    const it = freshIt(used, () => at(level, i, K)(level === "sweet" ? "mild" : level)), s = it.steps[0];
    return fromItem(it, { work:s.t === "fields" ? (LVI[level] >= 2 ? 2 : 1) : 0, ans:s.t === "mc" ? (L => answerOf(it, L, { why:true })) : undefined });
  }
  /* ---------- H: reason it out: an angle and a reason for every step ---------- */
  function wChainP(level, i, o, used){
    const it = freshIt(used, () => pChain(level));
    return fromItem(it, { side:true, fig:mmPic(it.pic, 66, 54) });
  }
  /* ---------- I: spot the mistake ---------- */
  function wMisP(level, i, o, used){
    const it = freshIt(used, () => pMis(level));
    return fromItem(it, { ans:L => answerOf(it, L) + PLINE("Fix it:") });
  }
  /* ---------- J: fluency ---------- */
  function wFluP(level, i, o, used){
    const parts = [], seen = new Set();
    while(parts.length < 6){
      const kind = parts.length % 3;
      let p;
      if(kind === 0){ const n = pick([5, 6, 7, 8, 9, 10, 12]); p = { q:`angle sum of ${anP(n)}:`, a:aSum(n) + "°" }; }
      else if(kind === 1){ const n = pick([5, 6, 8, 9, 10, 12, 18, 20]); p = { q:`each exterior angle, regular ${NMP(n)}:`, a:vsN(360 / n) + "°" }; }
      else { const n = pick([6, 8, 9, 10, 12, 15, 18, 20]); p = { q:`regular, exterior angle ${vsN(360 / n)}°: sides`, a:String(n) }; }
      if(seen.has(p.q)) continue; seen.add(p.q); parts.push(p);
    }
    const row = (p, j, key) => `<div class="dPart"><span class="dL">${"abcdef"[j]})</span><span class="dQ">${p.q}</span>${key ? `<b class="dA">${p.a}</b>` : `<span class="ln sh"></span>`}</div>`;
    return { it:{ q:"flu" + parts.map(p => p.q).join() }, cc:"drl", side:false, ask:"Quick angles (no calculator).",
      fig:"", body:`<div class="dGrid ind">${parts.map((p, j) => row(p, j)).join("")}</div>`, bodyKey:`<div class="dGrid ind">${parts.map((p, j) => row(p, j, true)).join("")}</div>`, ans:() => "", key:"", why:"" };
  }
  const TYPES = [
    { k:"A", col:"#2563eb", bg:"#eff6ff", n:2, title:"Cut it into triangles",
      desc:"A polygon: draw every diagonal from one corner, count the triangles, and find the angle sum (n − 2) × 180°. A frame at Sweet and Mild. The key draws the diagonals.",
      ex:() => `a hexagon: 3 diagonals, 4 triangles, 720°`, head:() => "Cut it into triangles.", cols:two, make:mk(wCutP), card },
    { k:"B", col:"#1d4ed8", bg:"#eef2ff", n:1, title:"The angle sum (a table)",
      desc:"A table of polygons: sides, triangles from one corner, angle sum, and the rule for n sides. From Medium some rows give the angle sum: work backwards to the polygon.",
      ex:() => `octagon: 8 sides, 6 triangles, 1080°`, head:() => "The angle sum.", cols:() => 1, span:() => 9, make:mk(wTable), card },
    { k:"C", col:"#7c3aed", bg:"#faf5ff", n:2, title:"A missing angle",
      desc:"A polygon with every angle given but one: find x. Pentagons at Sweet to octagons at Medium; at Spicy two angles in terms of x (x and x + 25°).",
      ex:() => `540° − (100° + 115° + 95° + 120°) = 110°`, head:() => "Find x.", cols:two, make:mk(wMissP), card },
    { k:"D", col:"#0d9488", bg:"#f0fdfa", n:1, title:"Measure the exterior angles",
      desc:"A polygon with every side extended, drawn to scale: measure each exterior angle with a protractor, add them, and notice the total (360°). Print at 100%.",
      ex:() => `a + b + c + d + e = 360°`, head:() => "Measure the exterior angles.", cols:() => 1, span:() => 9, make:mk(wMeasure), card },
    { k:"E", col:"#047857", bg:"#ecfdf5", n:2, title:"Missing exterior angles",
      desc:"The exterior angles add to 360°: a missing one, and the interior angle at the same corner (interior + exterior = 180°). At Spicy two in terms of x.",
      ex:() => `a = 360° − (80° + 95° + 70° + 60°) = 55°`, head:() => "Exterior angles.", cols:two, make:mk(wExt), card },
    { k:"F", col:"#a16207", bg:"#fefce8", n:2, title:"Regular polygons",
      desc:"Each exterior angle (360° ÷ n) and each interior angle (180° − the exterior angle) of a regular polygon: a table to complete, and single questions. From Medium some rows work backwards.",
      ex:() => `a regular octagon: 45° and 135°`, head:() => "Regular polygons.", cols:two, make:mk(wReg), card },
    { k:"G", col:"#b45309", bg:"#fffbeb", n:2, title:"How many sides? Can it?",
      desc:"A regular polygon's number of sides from an exterior or interior angle; can a regular polygon have angles of 130°?; interior = k × exterior (Spicy); back from the angle sum.",
      ex:() => `interior 150°: exterior 30°, 360 ÷ 30 = 12 sides`, head:() => "How many sides?", cols:two, make:mk(wSidesP), card },
    { k:"H", col:"#db2777", bg:"#fdf2f8", n:2, title:"Reason it out",
      desc:"Find the unknown angles one step at a time and give a reason for every step: a polygon with a side extended, exterior angles, a regular polygon, two regular polygons sharing a side, an isosceles triangle, parallel lines. A bank of reasons at Sweet and Mild; written from Medium.",
      ex:() => `x = 540° − 430° = 110° (angle sum of a pentagon)`, head:() => "Reason it out.", cols:two, make:mk(wChainP), card },
    { k:"I", col:"#dc2626", bg:"#fef2f2", n:2, title:"Spot the mistake",
      desc:"n × 180° for the angle sum, the exterior angles said to add to the angle sum, 360° ÷ n called the interior angle, 360° ÷ the interior angle, a part of a side. Circle what went wrong, then fix it.",
      ex:() => `6 × 180°? It cuts into 4 triangles: 720°`, head:() => "Spot the mistake, then fix it.", cols:two, make:mk(wMisP), card },
    { k:"J", col:"#334155", bg:"#f8fafc", n:1, off:true, tag:"extra", tagCls:"extra", title:"Fluency",
      desc:"Six quick ones: angle sums, a regular polygon's exterior angle, and the number of sides from it.",
      ex:() => `a heptagon: 900°`, head:() => "Quick angles.", cols:() => 1, make:mk(wFluP), card }
  ];
  function example(){
    const W = t => `<span class="w">${t}</span>`;
    return `<div class="exStrip"><div class="exBody"><div class="exHead">Worked example — <span style="text-transform:none;letter-spacing:0">a pentagon has angles of 100°, 115°, 95°, 120° and x. Find x.</span></div>`
      + `<div class="exLine"><span class="k">TRIANGLES</span>${W("From one corner the pentagon cuts into")} <span class="nw">5 − 2 = 3</span>${W(" triangles.")}</div>`
      + `<div class="exLine"><span class="k">ANGLE SUM</span><span class="nw">(5 − 2) × 180° = 540°</span>${W(" (angle sum of a pentagon).")}</div>`
      + `<div class="exLine"><span class="k">THE REST</span><span class="nw">100° + 115° + 95° + 120° = 430°</span></div>`
      + `<div class="exLine"><span class="k">ANSWER</span><span class="nw"><i class="mv">x</i> = 540° − 430° = 110°</span>${W(". Check: the five angles add to 540°.")}</div></div></div>`;
  }
  startPage({ title:"Angles in Polygons", paper:"Angles in Polygons", code:"Stage 5 · MA5-GEO-P-01",
    types:TYPES, levels:LV_(["quadrilaterals to octagons, frames, a reason bank", "exterior angles, regular polygons, a reason bank", "backwards to the sides, can it?, reasons written", "x in two angles, longer chains, mistakes"]), example,
    yourTurn:n => [
      `Draw a polygon with 7 sides. Cut it into triangles from one corner and from a point inside. Do both give the same angle sum?`,
      `Can a regular polygon have exterior angles of 25°? Of 24°? Explain.`,
      `Make up a "find x" question with a hexagon, and solve it with a reason.`,
      `Why do the exterior angles of a convex polygon always add to 360°?`,
      `Make up a "spot the mistake" question for a partner, with the answer.`
    ][n % 5],
    api:{ wCutP, wTable, wMissP, wMeasure, wExt, wReg, wSidesP, wChainP, wMisP, wFluP } });
