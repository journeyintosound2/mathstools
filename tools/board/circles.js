/* ================= tools/board/circles.js: circles rolled, wrapped, sliced and opened out, true to scale (2 January 2027) =================
   After board.js and shapes.js. slPts and rgP are the ones in tools/relate/slices.js: a circle of radius 1, cut into n slices or n rings, on its way to being straight. */
const PI = Math.PI, easeN = t => t * t * (3 - 2 * t), segN = (p, a, b) => clampN((p - a) / (b - a), 0, 1), lerpN = (a, b, t) => a + (b - a) * t, twoD = (v, d) => Number(v).toFixed(d == null ? 2 : d);
const circ = (x, y, r, a) => `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" ${a || ""}/>`;
/* an arc in px, from angle a to angle b (turns from the top, clockwise) */
function arcPx(x, y, r, a, b){ const d = b - a; if(Math.abs(d) < 1e-6) return ""; const P = t => [x + r * Math.sin(2 * PI * t), y - r * Math.cos(2 * PI * t)], n = Math.ceil(Math.abs(d) * 4 - 1e-9); let s = ""; for(let i = 0; i < n; i++){ const p = P(a + d * i / n), q = P(a + d * (i + 1) / n); s += (i ? "" : `M${f1(p[0])} ${f1(p[1])}`) + `A${f1(r)} ${f1(r)} 0 0 ${d > 0 ? 1 : 0} ${f1(q[0])} ${f1(q[1])}`; } return s; }
function slPts(n, p){
  const th = 2 * PI / n, m = n / 2, c = 2 * Math.sin(th / 2), H = Math.cos(th / 2), g = .07, q1 = clampN(p, 0, 1), q2 = clampN(p - 1, 0, 1), f = 1 - q1, X = easeN(segN(q2, 0, .4)) * c / 4, W = easeN(segN(q2, .3, 1)), even = m % 2 === 0, C = [[0, 0]];
  for(let i = 0; i < m; i++){ const a = (i - (m - 1) / 2) * th * f, q = C[i]; C.push([q[0] + c * Math.cos(a), q[1] + c * Math.sin(a)]); }
  const md = even ? C[m / 2] : [(C[(m - 1) / 2][0] + C[(m + 1) / 2][0]) / 2, (C[(m - 1) / 2][1] + C[(m + 1) / 2][1]) / 2]; let y = lerpN(even ? -1 : -H, lerpN(-(H + g), -H / 2, W), q1); const L = [];
  for(let i = 0; i < m; i++){ const a = (i - (m - 1) / 2) * th * f, q = C[i], r = C[i + 1], u = [-Math.sin(a), Math.cos(a)], mi = [(q[0] + r[0]) / 2, (q[1] + r[1]) / 2], Z = z => [z[0] - md[0], z[1] - md[1]]; L.push({ i, a:Z([mi[0] + u[0] * H, mi[1] + u[1] * H]), q:Z(q), r:Z(r) }); }
  if(p < 1){ const top = Math.max(...L.map(z => Math.max(z.a[1], z.q[1], z.r[1]))); y = Math.min(y, -top - .03 * segN(q1, 0, .15)); }
  const bot = L.map(z => { const Z = w => [w[0] - X, w[1] + y]; return { h:"b", i:z.i, a:Z(z.a), q:Z(z.q), r:Z(z.r) }; }), tp = L.map(z => { const Z = w => [-w[0] + X, -w[1] - y]; return { h:"t", i:z.i, a:Z(z.a), q:Z(z.q), r:Z(z.r) }; });
  return { P:bot.concat(tp), c, H, m, w:m * c, x0:-m * c / 2 - c / 4, x1:m * c / 2 - c / 4 };
}
const slEnd = (n, p) => { const P = slPts(n, p).P.filter(z => z.h === "b"); return P[P.length - 1].r; }, slTop = (n, p) => { const z = slPts(n, p).P.filter(z => z.h === "t"), k = z[Math.floor(z.length / 2)]; return [(k.q[0] + k.r[0]) / 2, (k.q[1] + k.r[1]) / 2]; };
const rgP = (rho, p, s) => { const k = (1 - p) / rho; return k < 1e-4 ? [s, -rho] : [Math.sin(k * s) / k, -rho + (1 - Math.cos(k * s)) / k]; };
/* the place along a path H(t), from a to b, that is nearest to q */
function nearOnH(H, a, b, q){ let best = a, d0 = 1e9; for(let i = 0; i <= 160; i++){ const t = a + (b - a) * i / 160, h = H(t), d = Math.hypot(h[0] - q[0], h[1] - q[1]); if(d < d0){ d0 = d; best = t; } } return best - a < .035 ? a : b - best < .035 ? b : best; }
