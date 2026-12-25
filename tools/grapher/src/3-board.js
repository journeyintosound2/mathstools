/* ============================================================================
   The number plane: drawing it, and moving things on it.
   ============================================================================ */
const board = $("board"), MF = '"STIX Two Math","Cambria Math","Latin Modern Math","Times New Roman",Georgia,serif', UF = 'system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif';
let W = 800, Hh = 600, ux = .025, uy = .025, hits = [], boxes = [], drag = null, over = null, tween = null, dots = [];
const X = x => W / 2 + (x - S.w.x) / ux, Y = y => Hh / 2 - (y - S.w.y) / uy, iX = p => S.w.x + (p - W / 2) * ux, iY = p => S.w.y - (p - Hh / 2) * uy, f1 = v => Math.round(v * 10) / 10;
function geo(){ const w = S.w; if(w.q){ ux = uy = Math.max(2 * w.a / W, 2 * w.b / Hh); } else { ux = 2 * w.a / W; uy = 2 * w.b / Hh; } }
const win = () => ({ x0:iX(0), x1:iX(W), y0:iY(Hh), y1:iY(0) });

/* ---------- maths set out in the drawing: the same marks as the list, measured on a canvas ---------- */
const cv = document.createElement("canvas").getContext("2d"), LC = new Map();
const wide = (s, z, st, uf, wt) => { cv.font = `${st} ${wt || 500} ${z}px ${uf ? UF : MF}`; return cv.measureText(s).width; };
function lay(n, z, st){
  const T = s => ({ w:wide(s, z, st), a:z * .74, d:z * .2, f:(x, y, c) => `<text x="${f1(x)}" y="${f1(y)}" font-size="${f1(z)}" font-family='${MF}' font-weight="500" ${st === "italic" ? 'font-style="italic" ' : ""}fill="${c}" xml:space="preserve">${esc(s)}</text>` });
  if(n.nodeType === 3) return T(n.nodeValue);
  const cl = n.classList || { contains:() => false }, seq = (L) => ({ w:L.reduce((s, k) => s + k.w, 0), a:Math.max(z * .74, ...L.map(k => k.a)), d:Math.max(z * .2, ...L.map(k => k.d)), f:(x, y, c) => L.map(k => { const h = k.f(x, y, c); x += k.w; return h; }).join("") }), kids = (zz, s) => seq([...n.childNodes].map(k => lay(k, zz || z, s || st)));
  if(n.nodeName === "I"){ const k = kids(z, "italic"); return { ...k, w:k.w + z * .05 }; }
  if(n.nodeName === "SUP"){ const k = kids(z * .7), u = z * .4; return { w:k.w + z * .04, a:k.a + u, d:0, f:(x, y, c) => k.f(x + z * .02, y - u, c) }; }
  if(n.nodeName === "SUB"){ const k = kids(z * .7), u = z * .2; return { w:k.w + z * .04, a:z * .5, d:Math.max(z * .2, k.d + u), f:(x, y, c) => k.f(x + z * .02, y + u, c) }; }
  if(cl.contains("fr")){ const p = lay(n.childNodes[0], z * .78, st), q = lay(n.childNodes[1], z * .78, st), w = Math.max(p.w, q.w) + z * .26, b = z * .27; return { w:w + z * .12, a:b + z * .1 + p.a + p.d, d:q.a + q.d + z * .1 - b, f:(x, y, c) => p.f(x + z * .06 + (w - p.w) / 2, y - b - z * .09 - p.d, c) + q.f(x + z * .06 + (w - q.w) / 2, y - b + z * .09 + q.a, c) + `<path d="M${f1(x + z * .06)} ${f1(y - b)}h${f1(w)}" stroke="${c}" stroke-width="${f1(z * .065)}" fill="none"/>` }; }
  if(cl.contains("rad")){ const k = lay(n.lastChild, z, st), g = z * .55; return { w:g + k.w + z * .12, a:k.a + z * .16, d:k.d, f:(x, y, c) => `<path d="M${f1(x + g * .05)} ${f1(y - z * .3)}l${f1(g * .22)} ${f1(-z * .08)}l${f1(g * .3)} ${f1(z * .42)}L${f1(x + g)} ${f1(y - k.a - z * .1)}h${f1(k.w + z * .1)}" stroke="${c}" stroke-width="${f1(z * .062)}" fill="none" stroke-linejoin="round"/>` + k.f(x + g + z * .04, y, c) }; }
  return kids();
}
function maths(h, z){ const k = z + "|" + h; let m = LC.get(k); if(!m){ const t = document.createElement("template"); t.innerHTML = `<span>${h}</span>`; m = lay(t.content.firstChild, z, "normal"); if(LC.size > 600) LC.clear(); LC.set(k, m); } return m; }
const HALO = 'stroke="#fff" stroke-width="5.5" stroke-opacity=".94" stroke-linejoin="round" paint-order="stroke"';
/* does a drawn line go through this box?  L: [x, y, x, y, …] */
let ink = [], labs = [];
const crossesBox = (L, x0, y0, x1, y1) => { for(let i = 0; i + 3 < L.length; i += 2){ let a = 0, b = 1; const px = L[i], py = L[i + 1], dx = L[i + 2] - px, dy = L[i + 3] - py; let ok = true; for(const [p, q] of [[-dx, px - x0], [dx, x1 - px], [-dy, py - y0], [dy, y1 - py]]){ if(p === 0){ if(q < 0){ ok = false; break; } } else { const r = q / p; if(p < 0){ if(r > a) a = r; } else if(r < b) b = r; if(a > b){ ok = false; break; } } } if(ok) return true; } return false; };
const inkOf = d => d.split("M").slice(1).forEach(q => { const n = q.match(/-?\d+(?:\.\d+)?/g); if(n && n.length >= 4) ink.push(n.map(Number)); });
const covered = (x, y, w, t) => labs.reduce((s, b) => s + Math.max(0, Math.min(x + w, b[2]) - Math.max(x, b[0])) * Math.max(0, Math.min(y + t, b[3]) - Math.max(y, b[1])), 0);
/* a label in the first of these places that is free. at: [[x, y, "l|r|c", "t|m|b"], …] */
function label(at, h, c, o){
  o = o || {}; const z = (o.z || 19) * S.a.z, u = o.ui, m = u ? { w:wide(h, z, "normal", 1, 800), a:z * .76, d:z * .22 } : maths(h, z), px = o.bare ? 3 : 8, py = o.bare ? 1 : 4, w = m.w + px * 2, t = m.a + m.d + py * 2; let best = null, bs = Infinity;
  at.forEach((p, i) => { let x = p[2] === "l" ? p[0] : p[2] === "r" ? p[0] - w : p[0] - w / 2, y = p[3] === "t" ? p[1] : p[3] === "b" ? p[1] - t : p[1] - t / 2; const cx = Math.min(W - w - 4, Math.max(4, x)), cy = Math.min(Hh - t - 4, Math.max(4, y)); let s = (Math.abs(cx - x) + Math.abs(cy - y)) * 30 + i; x = cx; y = cy; boxes.forEach(b => { const ox = Math.min(x + w, b[2]) - Math.max(x, b[0]), oy = Math.min(y + t, b[3]) - Math.max(y, b[1]); if(ox > 0 && oy > 0) s += 200 + ox * oy; }); ink.forEach(L => { if(crossesBox(L, x + 2, y + 2, x + w - 2, y + t - 2)) s += 24; }); if(s < bs){ bs = s; best = [x, y]; } });
  const [x, y] = best; if(o.skip && covered(best[0], best[1], w, t) > w * t * .12) return ""; boxes.push([x, y, x + w, y + t]); labs.push([x, y, x + w, y + t, h]);
  return (!o.bd ? "" : `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(t)}" rx="9" fill="#fff" fill-opacity=".93" ${o.bd ? `stroke="${o.bd}" stroke-width="1.6"` : ""}/>`) + (u ? `<text x="${f1(x + px)}" y="${f1(y + py + m.a)}" font-size="${f1(z)}" font-family='${UF}' font-weight="800" fill="${c}" ${o.bd ? "" : HALO}>${esc(h)}</text>` : o.bd ? m.f(x + px, y + py + m.a, c) : `<g ${HALO}>${m.f(x + px, y + py + m.a, c)}</g>`);
}
const around = (x, y, d) => [[x + d, y - d, "l", "b"], [x - d, y - d, "r", "b"], [x + d, y + d, "l", "t"], [x - d, y + d, "r", "t"], [x, y - d * 1.6, "c", "b"], [x, y + d * 1.6, "c", "t"], [x + d * 2, y, "l", "m"], [x - d * 2, y, "r", "m"], [x + d * 4, y - d * 3, "l", "b"], [x - d * 4, y - d * 3, "r", "b"], [x + d * 4, y + d * 3, "l", "t"], [x - d * 4, y + d * 3, "r", "t"], [x, y - d * 5, "c", "b"], [x, y + d * 5, "c", "t"]];
const num = q => S.a.f ? GR.qH(q, true) : GR.qH(q), numV = (q, v) => q ? num(q) : "≈ " + GR.round(v).replace("-", MINUS).replace(/\^(-?\d+)/, (m, e) => `<sup>${e.replace("-", MINUS)}</sup>`), pair = p => `(${numV(p.qx, p.x)}, ${numV(p.qy, p.y)})`;

/* ---------- the grid ---------- */
const steps = () => { const sx = S.a.xs || GR.step(W * ux, W, 30 * S.a.z), sy = S.a.ys || (S.w.q && !S.a.xs ? sx : GR.step(Hh * uy, Hh, 30 * S.a.z)); const ok = (s, u) => s / u >= 12 ? s : GR.step(W * u, W, 30 * S.a.z); return [ok(sx, ux), ok(sy, uy)]; };
const tick = (v, s) => { if(S.a.f && s < 1){ const q = GR.near(v, 99); if(q) return GR.qH(q, true); } const d = Math.max(0, Math.min(8, -Math.floor(Math.log10(s) + 1e-9))); if(Math.abs(v) >= 1e7 || s < 1e-6) return GR.round(v).replace("-", MINUS).replace(/\^(-?\d+)/, (m, e) => `<sup>${e.replace("-", MINUS)}</sup>`); let t = Math.abs(v).toFixed(String(+s.toPrecision(6)).includes(".") ? Math.max(d, String(+s.toPrecision(6)).split(".")[1].length) : 0); if(t.includes(".")) t = t.replace(/\.?0+$/, ""); if(t.length > 4 && !t.includes(".")) t = t.replace(/\B(?=(\d{3})+$)/g, "\u2009"); return (v < 0 && +t !== 0 ? MINUS : "") + t; };
function grid(){
  const [sx, sy] = steps(), v = win(), P = [], minor = (s, u) => { const k = [5, 2, 4].find(n => { const m = s / n; return m / u >= 11 && (n !== 4 || String(+s.toPrecision(1))[0] === "2" || /2/.test(String(s)[0])); }); return k || 1; }, line = (d, c, w) => P.push(`<path d="${d}" stroke="${c}" stroke-width="${w}" fill="none"/>`), nx = minor(sx, ux), ny = minor(sy, uy);
  if(S.a.g){ const L = (s, a, b, vert) => { let d = ""; for(let i = Math.ceil(a / s); i <= Math.floor(b / s) && d.length < 60000; i++){ const p = f1(vert ? X(i * s) : Y(i * s)); d += vert ? `M${p} 0V${Hh}` : `M0 ${p}H${W}`; } return d; }; if(nx > 1) line(L(sx / nx, v.x0, v.x1, 1), "#edf2f7", 1); if(ny > 1) line(L(sy / ny, v.y0, v.y1, 0), "#edf2f7", 1); line(L(sx, v.x0, v.x1, 1), "#cbd5e1", 1.1); line(L(sy, v.y0, v.y1, 0), "#cbd5e1", 1.1); }
  const ax = X(0), ay = Y(0), z = 15 * S.a.z, inX = ax > 0 && ax < W, inY = ay > 0 && ay < Hh;
  if(inY) line(`M0 ${f1(ay)}H${W}M${W - 12} ${f1(ay - 6)}l10 6l-10 6`, "#0f172a", 2); if(inX) line(`M${f1(ax)} ${Hh}V0M${f1(ax - 6)} 12l6 -10l6 10`, "#0f172a", 2);
  /* the numbers: along the axis, or along the edge when the axis is off the screen */
  const by = inY ? Math.min(Math.max(ay, 0), Hh - z * 1.5) : ay <= 0 ? 0 : Hh - z * 1.5, N = [], put = (h, x, y, al, zero) => { const m = maths(h, z), w = m.w, px = al === "c" ? x - w / 2 : al === "r" ? x - w : x, b = [px - 2, y - m.a - 1, px + w + 2, y + m.d + 1]; if(b[0] < 1 || b[2] > W - 1 || b[1] < 1 || b[3] > Hh - 1) return; N.push([b, `<g><rect x="${f1(b[0])}" y="${f1(b[1])}" width="${f1(b[2] - b[0])}" height="${f1(b[3] - b[1])}" rx="3" fill="#fff" fill-opacity=".82"/>${m.f(px, y, "#334155")}</g>`]); };
  const widest = Math.max(...[v.x0, v.x1].map(q => maths(tick(Math.round(q / sx) * sx, sx), z).w)), ev1 = [1, 2, 5, 10].find(k => k * sx / ux > widest + 10) || 20;
  for(let i = Math.ceil(v.x0 / sx); i <= v.x1 / sx; i++) if(i && i % ev1 === 0) put(tick(i * sx, sx), X(i * sx), by + z * .38 + maths(tick(i * sx, sx), z).a, "c");
  const ev2 = S.w.q ? ev1 : sy / uy < z * 1.7 ? 2 : 1, wy = Math.max(...[v.y0, v.y1].map(q => maths(tick(Math.round(q / sy) * sy, sy), z).w)), lx = inX && ax > wy + 12 ? ax - 7 : ax >= W ? W - 6 : null;
  for(let i = Math.ceil(v.y0 / sy); i <= v.y1 / sy; i++) if(i && i % ev2 === 0) lx != null ? put(tick(i * sy, sy), lx, Y(i * sy) + z * .27, "r") : put(tick(i * sy, sy), Math.max(ax, 0) + 7, Y(i * sy) + z * .27, "l");
  if(inX && inY) put("0", ax - 7, ay + z * 1.12, "r");
  /* the names */
  const nm = (h, single) => single && /^[a-z]$/i.test(h) ? `<i class="v">${esc(h)}</i>` : null; let names = "";
  if(S.a.xn){ const y = inY ? Math.min(Hh - 8, ay - 10) : Hh - z * 2; names += nm(S.a.xn, 1) ? label([[W - 6, y, "r", "b"], [W - 60, y, "r", "b"]], nm(S.a.xn, 1), "#0f172a", { z:20, bare:1 }) : label([[W - 6, y, "r", "b"], [W - 60, y, "r", "b"]], S.a.xn, "#0f172a", { z:14, ui:1, bare:1 }); }
  if(S.a.yn){ const x = inX ? ax + 10 : 10; names += nm(S.a.yn, 1) ? label([[x, 2, "l", "t"]], nm(S.a.yn, 1), "#0f172a", { z:20, bare:1 }) : label([[x, 4, "l", "t"]], S.a.yn, "#0f172a", { z:14, ui:1, bare:1 }); }
  return { back:P.join(""), nums:N, names };
}

/* ---------- a graph as a path ---------- */
/* a circle: straight pieces so short that they can't be seen, and only the ones near the screen */
function ringOf(g){
  const a = val(g.a), b = val(g.b), px = Math.max(g.r / ux, g.r / uy), n = Math.min(60000, Math.max(48, Math.ceil(Math.PI / Math.acos(Math.max(0, 1 - .1 / px))))), near = p => p[0] > -80 && p[0] < W + 80 && p[1] > -80 && p[1] < Hh + 80; let d = "", was = null, on = false;
  for(let i = 0; i <= n; i++){ const t = 2 * Math.PI * i / n, p = [X(a + g.r * Math.cos(t)), Y(b + g.r * Math.sin(t))], ok = near(p); if(ok || on){ if(!on) d += was ? `M${f1(was[0])} ${f1(was[1])}L${f1(p[0])} ${f1(p[1])}` : `M${f1(p[0])} ${f1(p[1])}`; else d += `L${f1(p[0])} ${f1(p[1])}`; } on = ok; was = p; } return d;
}
/* the place on a circle nearest to (x, y).  snap: a crossing that is close, or a whole step across (up, near its sides) */
function ringAt(g, x, y, snap){
  const a = val(g.a), b = val(g.b), t = Math.atan2(y - b, x - a), p = { x:a + g.r * Math.cos(t), y:b + g.r * Math.sin(t) }; if(!snap) return p; let q = null, best = 9; dots.forEach(d => { if(d.k === "c") return; const e = Math.hypot(X(d.x) - X(p.x), Y(d.y) - Y(p.y)); if(e < best){ best = e; q = d; } }); if(q) return q;
  const side = Math.abs(Math.sin(t)) < .7, u = side ? uy : ux, G = steps()[side ? 1 : 0], v = side ? p.y : p.x, n = Math.round(v / G) * G, k = Math.abs(n - v) < 7 * u ? snapQ(n, G) : snapQ(v, GR.step((side ? Hh : W) * u, side ? Hh : W, 9)); return GR.ringY(g, k, side ? p.x >= a : p.y >= b, side) || p;
}
/* one step round a circle, clockwise for d = 1: the next whole step across, and the far left and far right on the way */
function ringNext(g, p, d, s){
  const a = val(g.a), b = val(g.b), r = GR.sqrtQ(g.r2), end = k => ({ x:a + k * g.r, y:b, qx:r ? (k > 0 ? GR.add(g.a, r) : GR.sub(g.a, r)) : null, qy:g.b }), e = 1e-9 * (1 + g.r), up = Math.abs(p.y - b) > e ? p.y > b : p.x > a ? d < 0 : d > 0, k = up ? d : -d;
  const n = (k > 0 ? Math.floor(p.x / s + 1e-6) + 1 : Math.ceil(p.x / s - 1e-6) - 1) * s; return (k > 0 ? n < a + g.r - e : n > a - g.r + e) && GR.ringY(g, snapQ(n, s), up) || end(k);
}
function pathOf(g, lo, hi){
  if(g.t === "circ") return ringOf(g);
  const v = win(), w = { x0:Math.max(v.x0, lo == null ? -Infinity : lo), x1:Math.min(v.x1, hi == null ? Infinity : hi), y0:v.y0, y1:v.y1 }, c = q => Math.max(-4000, Math.min(6000, q));
  if(g.t === "line" && g.up){ const x = f1(X(val(g.k))); return `M${x} -5V${Hh + 5}`; } if(w.x1 <= w.x0) return "";
  if(g.t === "line"){ const a = w.x0 === v.x0 ? w.x0 - 5 * ux : w.x0, b = w.x1 === v.x1 ? w.x1 + 5 * ux : w.x1, ya = GR.at(g, a), yb = GR.at(g, b), y = q => Hh / 2 - (q - S.w.y) / uy; let x0 = X(a), x1 = X(b), p = y(ya), q = y(yb); const m = (q - p) / (x1 - x0); [[-3000, p, q], [4000, p, q]].forEach(([L]) => { if((p - L) * (q - L) < 0){ const xs = x0 + (L - p) / m; if((L < 0) === (p < q)){ x0 = xs; p = L; } else { x1 = xs; q = L; } } }); return `M${f1(x0)} ${f1(p)}L${f1(x1)} ${f1(q)}`; }
  return GR.pieces(g, w, Math.min(700, Math.max(200, Math.round(W / 2)))).map(p => "M" + p.map(([x, y]) => `${f1(X(x))} ${f1(c(Y(y)))}`).join("L")).join("");
}
const sees = g => { const v = win(); if(g.t === "circ"){ const a = val(g.a), b = val(g.b), n = Math.hypot(Math.max(v.x0 - a, 0, a - v.x1), Math.max(v.y0 - b, 0, b - v.y1)), f = Math.hypot(Math.max(a - v.x0, v.x1 - a), Math.max(b - v.y0, v.y1 - b)); return n <= g.r && f >= g.r; } if(g.t === "line") return g.up ? val(g.k) >= v.x0 && val(g.k) <= v.x1 : !(Math.max(GR.at(g, v.x0), GR.at(g, v.x1)) < v.y0 || Math.min(GR.at(g, v.x0), GR.at(g, v.x1)) > v.y1); for(let i = 0; i <= 240; i++){ const y = GR.at(g, v.x0 + (v.x1 - v.x0) * i / 240); if(y >= v.y0 && y <= v.y1) return true; } return false; };
const place = (g, x) => { const qx = GR.near(x, 1000), y = GR.at(g, x), qy = qx ? GR.exactAt(g, qx) : null; return { x, y, qx, qy:qy && Math.abs(val(qy) - y) < 1e-9 * (1 + Math.abs(y)) ? qy : GR.near(y, 60) }; };
/* the two ends of a rise-and-run triangle */
function triOf(r, g){ const x = qOf(r.o.tr.x), n = qOf(r.o.tr.r); if(!x || !n || GR.isZ(n)) return null; const A = place(g, val(x)), B = place(g, val(GR.add(x, n))); A.qx = x; B.qx = GR.add(x, n); return isFinite(A.y) && isFinite(B.y) ? { A, B, run:n, rise:A.qy && B.qy ? GR.sub(B.qy, A.qy) : null, rv:B.y - A.y } : null; }
const stepsDrawn = (A, B, c) => `<path d="M${f1(X(A.x))} ${f1(Y(A.y))}H${f1(X(B.x))}V${f1(Y(B.y))}" stroke="${c}" stroke-width="3.4" fill="none" stroke-linejoin="round"/>`;
function stepLabels(A, B, rise, rv, run){
  const lim = (v, m) => Math.max(4, Math.min(m - 4, v)), ax = X(A.x), ay = Y(A.y), bx = X(B.x), by = Y(B.y), up = by < ay, rt = bx > ax, x0 = lim(Math.min(ax, bx), W), x1 = lim(Math.max(ax, bx), W), y0 = lim(Math.min(ay, by), Hh), y1 = lim(Math.max(ay, by), Hh); let h = "";
  const seeRun = ay > -2 && ay < Hh + 2 && x1 - x0 > 2, seeRise = bx > -2 && bx < W + 2 && (y1 - y0 > 2 || Math.abs(ay - by) < 2 && ay > 0 && ay < Hh);
  if(seeRun){ const P = [], o = [up ? 7 : -7, up ? -7 : 7, up ? 26 : -26]; o.forEach(d => [.5, .3, .7, .12, .88].forEach(k => P.push([x0 + (x1 - x0) * k, ay + d, "c", d > 0 ? "t" : "b"]))); h += label(P, `run ${numV(run, B.x - A.x)}`, STEPC, { z:18 }); }
  if(seeRise){ const P = [], o = [rt ? 9 : -9, rt ? -9 : 9, rt ? 34 : -34]; o.forEach(d => [.5, .3, .7, .1, .9].forEach(k => P.push([bx + d, y0 + (y1 - y0) * k, d > 0 ? "l" : "r", "m"]))); h += label(P, `rise ${numV(rise, rv)}`, STEPC, { z:18 }); }
  return h;
}

const DOTW = { v:"vertex ", c:"centre " }, radW = g => { const e = GR.sqrtQ(g.r2); return e ? num(e) : GR.tex(["sqrt", ["n", g.r2]]); };
const regs = () => S.r.filter(r => !r.h && R[r.i].k === "reg");
/* ---------- the whole picture ---------- */
let cornerH = 0, queued = false; const paint = () => { if(!queued){ queued = true; requestAnimationFrame(() => { queued = false; draw(); }); } };
function draw(){
  if(!W || !Hh) return; geo(); const F = []; hits = []; labs = []; ink = [[0, Y(0), W, Y(0)], [X(0), 0, X(0), Hh]]; boxes = [[W - 58, 0, W, cornerH]]; dots = []; const G = grid(), A = [], B = [], CL = [], C = { push:(k, f) => CL.push([k, CL.length, f]) }, leg = (a, b) => ink.push([X(a.x), Y(a.y), X(b.x), Y(a.y), X(b.x), Y(b.y)]), dot = (x, y, c, r, f) => `<circle cx="${f1(X(x))}" cy="${f1(Y(y))}" r="${r || 6}" fill="${f || c}" stroke="${f ? c : "#fff"}" stroke-width="${f ? 3 : 2}"/>`, grab = (x, y, c) => `<circle cx="${f1(X(x))}" cy="${f1(Y(y))}" r="15" fill="${c}" fill-opacity=".16"/><circle cx="${f1(X(x))}" cy="${f1(Y(y))}" r="8" fill="#fff" stroke="${c}" stroke-width="3.4"/>`, hit = (x, y, k, o) => hits.push({ x:X(x), y:Y(y), k, ...o }), shown = (x, y) => X(x) > -8 && X(x) < W + 8 && Y(y) > -8 && Y(y) < Hh + 8, guard = (x, y, r) => { if(shown(x, y)) boxes.push([X(x) - r, Y(y) - r, X(x) + r, Y(y) + r]); };
  const L = graphs(), v = win(), T = S.k && GR.read(S.k.t[S.k.i]);
  if(T && T.k === "graph"){ const ok = S.k.d[S.k.i]; A.push(`<path d="${pathOf(T.g)}" fill="none" stroke="${ok ? GREEN : TCOL}" stroke-opacity="${ok ? .35 : 1}" stroke-width="${ok ? 13 : 5}" stroke-linecap="round" ${ok ? "" : 'stroke-dasharray="2 12"'}/>`); }
  /* what an inequality shades: the points that make it true */
  const RG = regs(), all1 = S.a.b && RG.length > 1; (all1 ? [RG] : RG.map(r => [r])).forEach(g => { const r = g[0], c = q => Math.max(-9000, Math.min(12000, q)), d = GR.shade(g.flatMap(k => R[k.i].H), { x0:v.x0 - 4 * ux, x1:v.x1 + 4 * ux, y0:v.y0, y1:v.y1 }, Math.min(500, Math.max(200, Math.round(W / 2)))).map(p => "M" + p.map(([x, y]) => `${f1(X(x))} ${f1(c(Y(y)))}`).join("L") + "Z").join(""); if(d) F.push(`<path d="${d}" fill="${all1 ? GREEN : COL[r.c]}" fill-opacity="${all1 || r.i === sel ? .24 : .18}"/>`); });
  L.forEach(l => { const big = l.i === sel, d = pathOf(l.g, l.lo, l.hi), c = COL[l.c]; if(!l.g.up) inkOf(d); else ink.push([X(val(l.g.k)), 0, X(val(l.g.k)), Hh]); A.push(`<path d="${d}" fill="none" stroke="${c}" stroke-width="${(big ? 4 : 3.1) * (S.a.z > 1 ? 1.25 : 1)}" stroke-linejoin="round" stroke-linecap="round" ${(l.reg ? l.open : l.r.o.da) ? 'stroke-dasharray="11 8"' : ""}/>`);
    if(!l.g.up) [l.lo, l.hi].forEach(e => { if(isFinite(e) && isFinite(GR.at(l.g, e))) B.push(dot(e, GR.at(l.g, e), c, 5.5)); }); });
  /* points, intervals and tables */
  S.r.forEach(r => { if(r.h) return; const z = R[r.i], c = COL[r.c];
    if(z.k === "seg"){ const a = z.a, b = z.b; ink.push([X(a.x), Y(a.y), X(b.x), Y(b.y)]); A.push(`<path d="M${f1(X(a.x))} ${f1(Y(a.y))}L${f1(X(b.x))} ${f1(Y(b.y))}" stroke="${c}" stroke-width="4" stroke-linecap="round"/>`); if(!z.A) B.push(dot(a.x, a.y, c), dot(b.x, b.y, c)); if(r.o.rr){ const [p, q] = a.x <= b.x ? [a, b] : [b, a]; A.push(stepsDrawn(p, q, STEPC)); leg(p, q); guard(p.x, p.y, 10); guard(q.x, q.y, 10); C.push(1, () => [stepLabels(p, q, p.qy && q.qy ? GR.sub(q.qy, p.qy) : null, q.y - p.y, p.qx && q.qx ? GR.sub(q.qx, p.qx) : null)].join("")); }
      if(r.o.md){ const m = mid(a, b); B.push(dot(m.x, m.y, STEPC, 6, "#fff")); guard(m.x, m.y, 8); C.push(2, () => [label(around(X(m.x), Y(m.y), 9), pair(m), STEPC, { z:18 })].join("")); } }
    if(z.k === "pt"){ const g = z.free ? grab(z.x, z.y, c) : ""; B.push(g + dot(z.x, z.y, c, 6.5)); guard(z.x, z.y, 9); if(z.free) hit(z.x, z.y, "pt", { i:r.i }); if(shown(z.x, z.y)) C.push(0, () => [label(around(X(z.x), Y(z.y), 11), GR.ptH(numV(z.qx, z.x), numV(z.qy, z.y), z.name).replace(/^(<span.*?<\/span>)?(.*)$/, (m, n, p) => r.o.nc ? n || p : (n || "") + p), c, { z:18 })].join("")); }
    if(z.k === "tab"){ const P = z.p.filter(Boolean); if(r.o.j && P.length > 1) A.push(`<path d="M${P.map(p => `${f1(X(p.x))} ${f1(Y(p.y))}`).join("L")}" fill="none" stroke="${c}" stroke-width="3" stroke-linejoin="round"/>`); P.forEach(p => { if(shown(p.x, p.y)){ B.push(dot(p.x, p.y, c, 6)); guard(p.x, p.y, 7); hit(p.x, p.y, "dot", { p, c }); } }); }
    if(z.k === "reg"){ if(r.o.in) z.H.forEach(({ g }) => [...GR.xInts(g, v.x0, v.x1), ...GR.yInt(g)].forEach(p => { if(shown(p.x, p.y)){ B.push(dot(p.x, p.y, c, 5.5, "#fff")); guard(p.x, p.y, 8); C.push(3, () => [label(around(X(p.x), Y(p.y), 9), pair(p), c, { z:17, skip:1 })].join("")); } }));
      if(r.o.lb){ const P = labelSpots(z.g, r); if(P.length) C.push(4, () => [label(P, GR.rowH(z), c, { z:19, skip:1 })].join("")); } }
    if(z.k === "graph"){ const g = z.g;
      if(r.o.tb){ tableOf(r, g).forEach(p => { if(p.qy && shown(p.x, p.y)) B.push(dot(p.x, p.y, c, 5.2)); }); }
      if(r.o.tr && !g.up){ const t = triOf(r, g); if(t){ if(g.t !== "line") A.push(`<path d="M${f1(X(t.A.x))} ${f1(Y(t.A.y))}L${f1(X(t.B.x))} ${f1(Y(t.B.y))}" stroke="${STEPC}" stroke-width="2.4" stroke-dasharray="7 6"/>`); A.push(stepsDrawn(t.A, t.B, STEPC)); leg(t.A, t.B); B.push(grab(t.A.x, t.A.y, STEPC), grab(t.B.x, t.B.y, STEPC)); hit(t.A.x, t.A.y, "trA", { i:r.i }); hit(t.B.x, t.B.y, "trB", { i:r.i }); guard(t.A.x, t.A.y, 13); guard(t.B.x, t.B.y, 13); C.push(1, () => [stepLabels(t.A, t.B, t.rise, t.rv, t.run)].join("")); } }
      if(r.o.mv && g.t === "line"){ if(g.up){ const y = iY(Hh / 2); B.push(grab(val(g.k), y, c)); hit(val(g.k), y, "mvk", { i:r.i }); } else { const h = moveX(), y = GR.at(g, h); B.push(grab(0, val(g.c), "#2563eb"), grab(h, y, STEPC)); hit(0, val(g.c), "mvc", { i:r.i }); hit(h, y, "mvm", { i:r.i, h }); guard(0, val(g.c), 13); guard(h, y, 13); C.push(1, () => [shown(0, val(g.c)) ? label([[X(0) + 15, Y(val(g.c)), "l", "m"], [X(0) - 15, Y(val(g.c)), "r", "m"], [X(0) + 15, Y(val(g.c)) - 14, "l", "b"], [X(0) + 15, Y(val(g.c)) + 14, "l", "t"], [X(0) - 15, Y(val(g.c)) - 14, "r", "b"], [X(0) - 15, Y(val(g.c)) + 14, "r", "t"]], "up and down", "#2563eb", { z:13, ui:1, skip:1 }) : "", shown(h, y) ? label([[X(h) + 15, Y(y), "l", "m"], [X(h) - 15, Y(y), "r", "m"], [X(h) + 15, Y(y) - 14, "l", "b"], [X(h) + 15, Y(y) + 14, "l", "t"], [X(h) - 15, Y(y) - 14, "r", "b"], [X(h) - 15, Y(y) + 14, "r", "t"]], "steepness", STEPC, { z:13, ui:1, skip:1 }) : ""].join("")); } }
      if(r.o.vx && g.t === "circ"){ const o = { x:val(g.a), y:val(g.b), qx:g.a, qy:g.b }, e = { x:o.x + g.r, y:o.y }; A.push(`<path d="M${f1(X(o.x))} ${f1(Y(o.y))}H${f1(X(e.x))}" stroke="${STEPC}" stroke-width="3" fill="none"/>`); ink.push([X(o.x), Y(o.y), X(e.x), Y(e.y)]); B.push(dot(e.x, e.y, STEPC, 5)); if(shown(o.x, o.y)){ B.push(dot(o.x, o.y, c, 6.5)); guard(o.x, o.y, 9); C.push(2, () => [label(around(X(o.x), Y(o.y), 11), `centre ${pair(o)}`, c, { z:17.5, skip:1 })].join("")); } const x0 = Math.max(8, X(o.x)), x1 = Math.min(W - 8, X(e.x)), y = Y(o.y); if(x1 - x0 > 30 && y > 8 && y < Hh - 8) C.push(2, () => [label([[(x0 + x1) / 2, y - 7, "c", "b"], [(x0 + x1) / 2, y + 7, "c", "t"], [x0 * .3 + x1 * .7, y - 7, "c", "b"], [x0 * .3 + x1 * .7, y + 7, "c", "t"], [x1 + 12, y, "l", "m"], [x1 + 10, y + 14, "l", "t"], [x1 + 10, y - 14, "l", "b"]], `radius ${radW(g)}`, STEPC, { z:17, skip:1 })].join("")); }
      if(r.o.vx){ const p = GR.vertex(g); if(p && p.x > v.x0 && p.x < v.x1){ const px = X(p.x); A.push(`<path d="M${f1(px)} 0V${Hh}" stroke="${c}" stroke-width="2.2" stroke-dasharray="9 7" fill="none" opacity=".75"/>`); if(shown(p.x, p.y)){ B.push(dot(p.x, p.y, c, 6.5)); guard(p.x, p.y, 9); C.push(2, () => [label(around(px, Y(p.y), 11), `vertex ${pair(p)}`, c, { z:17.5, skip:1 })].join("")); } } }
      const ZK = r.o.zk && g.t === "fn" ? GR.zeros(g, v.x0, v.x1) : null; if(ZK) ZK.forEach(p => { if(shown(p.x, 0)){ B.push(dot(p.x, 0, c, 6.5)); guard(p.x, 0, 9); C.push(2, () => [label(around(X(p.x), Y(0), 11), `${GR.it("x")} = ${numV(p.qx, p.x)}, ${zeroW(p.m)}`, c, { z:17, skip:1 })].join("")); } });
      if(r.o.in){ const V = r.o.vx && GR.vertex(g); [...(ZK ? [] : GR.xInts(g, v.x0, v.x1)), ...GR.yInt(g)].forEach(p => { if(V && Math.abs(V.x - p.x) < 1e-9 && Math.abs(V.y - p.y) < 1e-9) return; if(shown(p.x, p.y)){ B.push(dot(p.x, p.y, c, 5.5, "#fff")); guard(p.x, p.y, 8); C.push(3, () => [label(around(X(p.x), Y(p.y), 9), pair(p), c, { z:17, skip:1 })].join("")); } }); }
      if(r.o.lb){ const q = GR.rowH(z), P = labelSpots(g, r); if(P.length) C.push(4, () => [label(P, q, c, { z:19, skip:1 })].join("")); } } });
  /* where the chosen graph meets the axes and the others: small dots to tap */
  const me = L.find(l => l.i === sel) || (L.length === 1 ? L[0] : null); if(me && !(drag && drag.k === "pan")){ const add = (p, k) => { if(p.x < me.lo || p.x > me.hi || !shown(p.x, p.y) || dots.some(d => Math.hypot(X(d.x) - X(p.x), Y(d.y) - Y(p.y)) < 6)) return; dots.push({ ...p, k }); }; L.forEach(l => { if(l !== me) GR.cross(me.g, l.g, v.x0, v.x1).forEach(p => { if(p.x >= l.lo && p.x <= l.hi) add(p, "x"); }); }); { const p = me.g.t === "circ" ? { x:val(me.g.a), y:val(me.g.b), qx:me.g.a, qy:me.g.b } : GR.vertex(me.g); if(p && !me.r.o.vx) add(p, me.g.t === "circ" ? "c" : "v"); } GR.xInts(me.g, v.x0, v.x1).forEach(p => add(p, "i")); GR.yInt(me.g).forEach(p => add(p, "i")); dots.slice(0, 40).forEach(p => { B.unshift(`<circle cx="${f1(X(p.x))}" cy="${f1(Y(p.y))}" r="5" fill="#94a3b8" stroke="#fff" stroke-width="1.6"/>`); hit(p.x, p.y, "dot", { p, c:COL[me.c], g:me.i }); guard(p.x, p.y, 6); }); }
  /* reading a graph */
  if(probe){ const l = probe.i ? L.find(k => k.i === probe.i) : null, p = probe.p; if((!probe.i || l) && isFinite(p.y)){ const c = probe.c || COL[l.c], x = X(p.x), y = Y(p.y); A.push(`<path d="M${f1(x)} ${f1(y)}V${f1(Math.max(0, Math.min(Hh, Y(0))))}M${f1(x)} ${f1(y)}H${f1(Math.max(0, Math.min(W, X(0))))}" stroke="${c}" stroke-width="1.8" stroke-dasharray="5 5" fill="none"/>`); B.push(`<circle cx="${f1(x)}" cy="${f1(y)}" r="13" fill="${c}" fill-opacity=".2"/>` + dot(p.x, p.y, c, 7)); guard(p.x, p.y, 10); C.push(-1, () => [label(around(x, y, 13), (DOTW[p.k] || "") + pair(p), c, { z:21, bd:c })].join("")); } }
  const words = CL.sort((a, b) => a[0] - b[0] || a[1] - b[1]).map(f => f[2]()).join("");
  const free = G.nums.filter(([b]) => !boxes.slice(0).some(q => q[0] < b[2] && q[2] > b[0] && q[1] < b[3] && q[3] > b[1]));
  board.setAttribute("viewBox", `0 0 ${W} ${Hh}`); board.innerHTML = `<rect width="${W}" height="${Hh}" fill="#fff"/>${G.back}<g>${free.map(n => n[1]).join("")}</g>${F.join("")}${A.join("")}${G.names}${B.join("")}${words}`;
}
const mid = (a, b) => { const q = a.qx && b.qx && a.qy && b.qy, h = Q(1, 2); return { x:(a.x + b.x) / 2, y:(a.y + b.y) / 2, qx:q && GR.mul(h, GR.add(a.qx, b.qx)), qy:q && GR.mul(h, GR.add(a.qy, b.qy)) }; };
const moveX = () => { const [sx] = steps(), v = win(), w = (v.x1 - v.x0); let h = Math.max(1, Math.round(w * .2 / sx)) * sx; if(h > v.x1 - w * .06) h = -h; return h; };
function labelSpots(g, r){ const P = []; if(g.t === "circ"){ [40, 140, 320, 220, 60, 120, 300, 240, 20, 160, 340, 200].forEach(d => { const c = Math.cos(d * Math.PI / 180), s = Math.sin(d * Math.PI / 180), x = X(val(g.a) + g.r * c), y = Y(val(g.b) + g.r * s); if(x > 10 && x < W - 10 && y > 20 && y < Hh - 20) P.push([x + 7 * c, y - 7 * s, c > 0 ? "l" : "r", s > 0 ? "b" : "t"]); }); return P; } for(let i = 9; i >= 1; i--){ const px = W * (i % 2 ? .5 + i * .046 : .5 - i * .046), x = iX(px); if(g.up){ const y = Hh * i / 10; P.push([X(val(g.k)) + 10, y, "l", "m"], [X(val(g.k)) - 10, y, "r", "m"]); continue; } const y = Y(GR.at(g, x)); if(isFinite(y) && y > 26 && y < Hh - 26){ const s = (Y(GR.at(g, x + 10 * ux)) - y) / 10; P.push(s < 0 ? [px - 8, y - 6, "r", "b"] : [px + 8, y - 6, "l", "b"], s < 0 ? [px + 8, y + 6, "l", "t"] : [px - 8, y + 6, "r", "t"]); } } return P; }
/* the table a graph makes: from, step, how many */
function tableOf(r, g){ const t = r.o.tb, f = qOf(t.f) || Q(0), s = qOf(t.s) || Q(1), L = []; let u = f; for(let i = 0; i < t.n; i++){ const x = t.g ? u : GR.add(f, GR.mul(Q(i), s)); if(t.g){ u = GR.mul(u, s); if(String(u.n).length + String(u.d).length > 24) u = x; } const y = g.t === "line" && g.up ? null : GR.exactAt(g, x), v = GR.at(g, val(x)); L.push({ qx:x, qy:isFinite(v) ? y || { about:1 } : null, x:val(x), y:v }); } return L; }

/* ---------- moving the window ---------- */
function setW(w, quick){ cancelAnimationFrame(tween); if(quick || matchMedia("(prefers-reduced-motion:reduce)").matches){ S.w = w; paint(); subs(); return; } const a = { ...S.w, a:S.w.q ? ux * W / 2 : S.w.a, b:S.w.q ? uy * Hh / 2 : S.w.b }, t0 = performance.now(), q = w.q, za = q ? Math.max(2 * w.a / W, 2 * w.b / Hh) * W / 2 : w.a, zb = q ? za * Hh / W : w.b; const go = t => { const k = Math.min(1, (t - t0) / 260), e = 1 - (1 - k) ** 3, m = (p, r) => p + (r - p) * e, g = (p, r) => p * (r / p) ** e; if(k < 1){ S.w = { x:m(a.x, w.x), y:m(a.y, w.y), a:g(a.a, za), b:g(a.b, zb), q:0 }; draw(); tween = requestAnimationFrame(go); } else { S.w = w; draw(); subs(); } }; tween = requestAnimationFrame(go); }
function zoom(k, px, py, quick){ const v = S.w, x = px == null ? v.x : iX(px), y = py == null ? v.y : iY(py), a = Math.min(1e8, Math.max(1e-5, v.a * k)), r = a / v.a, w = { ...v, x:x + (v.x - x) * r, y:y + (v.y - y) * r, a, b:v.b * r }; setW(w, quick); saved("zoom"); }
function fit(){
  const P = [], L = graphs(); S.r.forEach(r => { if(r.h) return; const z = R[r.i]; if(z.k === "pt") P.push(z); if(z.k === "seg") P.push(z.a, z.b); if(z.k === "tab") P.push(...z.p.filter(Boolean)); });
  L.forEach(l => { const ok = p => isFinite(p.x) && isFinite(p.y) && P.push(p); GR.yInt(l.g).forEach(ok); GR.xInts(l.g, -2000, 2000).forEach(ok); if(l.g.t === "circ"){ const a = val(l.g.a), b = val(l.g.b); ok({ x:a - l.g.r, y:b - l.g.r }); ok({ x:a + l.g.r, y:b + l.g.r }); } if(l.g.up) ok({ x:val(l.g.k), y:0 }); if(l.g.q && l.g.q.length === 3){ const x = -val(l.g.q[1]) / 2 / val(l.g.q[2]); ok({ x, y:l.g.f(x) }); } L.forEach(m => { if(m !== l) GR.cross(l.g, m.g, -200, 200).forEach(ok); }); });
  if(S.k){ const g = GR.read(S.k.t[S.k.i]).g; GR.yInt(g).forEach(p => P.push(p)); }
  let w = HOME(); if(P.length){ const xs = [0, ...P.map(p => p.x)], ys = [0, ...P.map(p => p.y)], x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys); if(x0 < -9.5 || x1 > 9.5 || y0 < -9.5 || y1 > 9.5 || !S.w.q){ const X0 = Math.max(x1 - x0, 1e-3) , Y0 = Math.max(y1 - y0, 1e-3), far = Y0 / X0 > 6 || X0 / Y0 > 6, a = far && X0 < 10 && !P.some(p => p.x) ? 10 : X0 * .59, b = Y0 * .59; w = { x:(x0 + x1) / 2, y:(y0 + y1) / 2, a, b, q:far || !S.w.q ? 0 : 1 }; if(x0 === x1) { w.x = 0; w.a = 10; } if(y0 === y1){ w.y = 0; w.b = Math.max(10, w.b); } } }
  setW(w); saved();
}

/* ---------- touching the graph ---------- */
const snapStep = (range, px) => GR.step(range, px, 17), qSnap = (v, s) => { const p = Math.round(1 / s), q = s < 1 ? Q(Math.round(v / s), p) : Q(BigInt(Math.round(v / s)) * BigInt(Math.round(s))); return q; };
const snapQ = (v, s) => { if(s >= 1 || Number.isInteger(+(1 / s).toFixed(6))) return qSnap(v, s); const k = Math.round(v / s); return GR.mul(Q(k), GR.dec(String(+s.toPrecision(3)))) || Q(0); };
const sX = () => snapStep(W * ux, W), sY = () => snapStep(Hh * uy, Hh);
function probeAt(l, x, snap, y){ if(l.g.t === "circ") return ringAt(l.g, x, y, snap); const s = GR.step(W * ux, W, 9); let q = null, best = 8 * ux; if(snap){ if(l.g.up){ const y = snapQ(x, sY()); return { x:val(l.g.k), y:val(y), qx:l.g.k, qy:y }; } dots.forEach(d => { if(Math.abs(d.x - x) < best){ best = Math.abs(d.x - x); q = d; } }); if(q) return q; const [gx] = steps(), n = Math.round(x / gx) * gx; x = Math.abs(n - x) < 7 * ux ? n : x; q = snapQ(x, Math.abs(n - x) < 1e-12 ? gx : s); } x = Math.max(l.lo, Math.min(l.hi, q ? val(q) : x)); const p = place(l.g, x); if(q && val(q) === x) p.qx = q; return p; }
const nearG = (px, py, max) => { let b = null, bd = max; graphs().forEach(l => { let d; if(l.g.up) d = Math.abs(X(val(l.g.k)) - px); else if(l.g.t === "circ"){ const p = ringAt(l.g, iX(px), iY(py)); d = Math.hypot(X(p.x) - px, Y(p.y) - py); } else { d = Infinity; for(let k = -max; k <= max; k += 4){ const x = iX(px + k); if(x < l.lo || x > l.hi) continue; const y = Y(GR.at(l.g, x)); if(isFinite(y)) d = Math.min(d, Math.hypot(k, y - py)); } } if(d < bd - (l.i === sel ? -4 : 0)){ bd = d; b = l; } }); return b; };
const hitAt = (px, py, r) => { let b = null, bd = r; hits.forEach(h => { const d = Math.hypot(h.x - px, h.y - py) - (h.k === "dot" ? -6 : 0); if(d < bd){ bd = d; b = h; } }); return b; };
const P2 = new Map(); let pinch = null;
const pos = e => { const b = board.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
board.addEventListener("pointerdown", e => {
  if(e.button > 0) return; const [x, y] = pos(e); closePop(); if(document.activeElement && document.activeElement !== board && document.activeElement.blur) document.activeElement.blur(); board.focus({ preventScroll:true }); try { board.setPointerCapture(e.pointerId); } catch(z){} P2.set(e.pointerId, [x, y]); cancelAnimationFrame(tween); if(S.w.q === 0 && tween) tween = null;
  if(P2.size === 2){ const [a, b] = [...P2.values()]; drag = null; pinch = { d:Math.hypot(a[0] - b[0], a[1] - b[1]) || 1, w:{ ...S.w }, m:[iX((a[0] + b[0]) / 2), iY((a[1] + b[1]) / 2)], u:[ux, uy] }; return; }
  const touch = e.pointerType !== "mouse", h = hitAt(x, y, touch ? 30 : 17);
  if(h && h.k === "dot"){ probe = { i:h.g || 0, p:h.p, c:h.c }; tell(); drag = { k:"tap" }; }
  else if(h) drag = { ...h, dx:h.x - x, dy:h.y - y }; else { const l = nearG(x, y, touch ? 26 : 13); if(l){ if(sel !== l.i) select(l.i); drag = { k:"read", l:l.i, j:l.j || 0 }; readTo(x, y); } else drag = { k:"pan", x, y, w:{ ...S.w }, far:0 }; }
  board.classList.add("drag"); paint(); e.preventDefault();
});
function readTo(px, py){ const l = graphs().find(g => g.i === drag.l && (g.j || 0) === drag.j); if(!l) return; probe = { i:l.i, p:probeAt(l, l.g.up ? iY(py) : iX(px), true, iY(py)) }; tell(); }
board.addEventListener("pointermove", e => {
  const [x, y] = pos(e);
  if(P2.has(e.pointerId)) P2.set(e.pointerId, [x, y]);
  if(pinch && P2.size >= 2){ const [a, b] = [...P2.values()], k = pinch.d / (Math.hypot(a[0] - b[0], a[1] - b[1]) || 1), w = pinch.w, c = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; S.w = { ...w, a:Math.min(1e8, Math.max(1e-5, w.a * k)), b:Math.min(1e8, Math.max(1e-5, w.b * k)) }; geo(); S.w.x += pinch.m[0] - iX(c[0]); S.w.y += pinch.m[1] - iY(c[1]); paint(); return; }
  if(!drag){ if(e.pointerType === "mouse"){ const o = hitAt(x, y, 17) || nearG(x, y, 11); if(!!o !== over){ over = !!o; board.classList.toggle("on", over); } } return; }
  if(drag.k === "pan"){ drag.far = Math.max(drag.far, Math.hypot(x - drag.x, y - drag.y)); if(drag.far > 3){ S.w = { ...drag.w, x:drag.w.x - (x - drag.x) * ux, y:drag.w.y + (y - drag.y) * uy }; paint(); } return; }
  if(drag.k === "read"){ readTo(x, y); paint(); return; }
  if(drag.k !== "tap") pull(x + drag.dx, y + drag.dy);
});
function pull(px, py){
  const r = get(drag.i); if(!r) return; const z = R[r.i], qx = snapQ(iX(px), sX()), qy = snapQ(iY(py), sY());
  if(drag.k === "pt"){ const s = `${z.name || ""}(${qtx(qx)}, ${qtx(qy)})`; if(s === r.s) return; r.s = s; }
  if(drag.k === "trA"){ if(r.o.tr.x === qtx(qx)) return; r.o.tr.x = qtx(qx); }
  if(drag.k === "trB"){ const n = GR.sub(qx, qOf(r.o.tr.x)); if(GR.isZ(n) || r.o.tr.r === qtx(n)) return; r.o.tr.r = qtx(n); }
  if(drag.k === "mvk"){ if(!turn(r, { up:true, k:qx })) return; } if(drag.k === "mvc"){ if(!turn(r, { m:z.g.m, c:qy })) return; }
  if(drag.k === "mvm"){ const h = GR.near(drag.h), m = GR.div(GR.sub(qy, z.g.c), h); if(!turn(r, { m, c:z.g.c })) return; }
  drag.did = 1; changed(r, "drag" + r.i);
}
/* a new gradient or crossing: into the sliders if the equation uses them, or into the equation itself */
function turn(r, L){
  const z = R[r.i]; if(L.up){ if(GR.eqQ(L.k, z.g.k)) return false; r.s = GR.lineT({ up:true, k:L.k }); return true; } if(GR.eqQ(L.m, z.g.m) && GR.eqQ(L.c, z.g.c)) return false;
  const lin = /^\s*y\s*=\s*(-|\u2212)?\s*([a-z])?\s*x\s*(?:([+\-\u2212])\s*([a-z]))?\s*$/.exec(r.s), put = (n, q) => { const t = S.r.find(k => k.t === "e" && R[k.i].k === "num" && R[k.i].n === n); if(!t) return; t.s = `${n} = ${qtx(q)}`; const v = val(q), s = t.o.sl; if(s && (v < val(qOf(s.lo)) || v > val(qOf(s.hi)))){ s.lo = String(Math.min(val(qOf(s.lo)), Math.floor(v))); s.hi = String(Math.max(val(qOf(s.hi)), Math.ceil(v))); } };
  if(lin && lin[2] && lin[2] !== "x" && lin[2] !== "y"){ if(!GR.eqQ(L.m, z.g.m)){ put(lin[2], lin[1] ? GR.neg(L.m) : L.m); return true; } if(lin[4]){ put(lin[4], lin[3] !== "+" ? GR.neg(L.c) : L.c); return true; } }
  r.s = GR.lineT({ m:L.m, c:L.c }, true); return true;
}
const up = e => { P2.delete(e.pointerId); if(pinch){ if(P2.size < 2){ pinch = null; subs(); saved(); } return; } if(!drag) return; const d = drag; drag = null; board.classList.remove("drag"); if(d.k === "pan"){ if(d.far <= 3){ if(probe) probe = null; else if(sel) select(0); } else { subs(); saved("pan"); } } if(d.did) saved(); paint(); };
board.addEventListener("pointerup", up); board.addEventListener("pointercancel", up);
board.addEventListener("wheel", e => { e.preventDefault(); const [x, y] = pos(e), d = e.deltaMode ? e.deltaY * 24 : e.deltaY; zoom(Math.exp(Math.max(-90, Math.min(90, d)) * (e.ctrlKey ? .009 : .0022)), x, y, true); }, { passive:false });
["gesturestart", "gesturechange"].forEach(t => document.addEventListener(t, e => e.preventDefault()));
board.addEventListener("keydown", e => {
  if(e.ctrlKey || e.metaKey || e.altKey) return; const L = graphs(), k = e.key, i = L.findIndex(l => l.i === (probe && probe.i || sel));
  if(k === "ArrowLeft" || k === "ArrowRight"){ e.preventDefault(); const d = k === "ArrowRight" ? 1 : -1; if(!L.length){ S.w = { ...S.w, x:S.w.x + d * steps()[0] }; paint(); saved("pan"); return; } const l = L[Math.max(0, i)], s = steps()[0] / (e.shiftKey ? 10 : 1); if(l.g.up){ probe = { i:l.i, p:probeAt(l, (probe ? probe.p.y : 0) + d * steps()[1], true) }; } else if(l.g.t === "circ"){ const p = probe && probe.i === l.i && probe.p.k !== "c" ? probe.p : null; probe = { i:l.i, p:p ? ringNext(l.g, p, d, s) : GR.ringY(l.g, l.g.a, true) }; } else { let x = probe && probe.i === l.i ? probe.p.x + d * s : Math.round(S.w.x / s) * s; const q = snapQ(x, s); x = val(q); const p = place(l.g, x); p.qx = q; probe = { i:l.i, p }; } if(sel !== l.i) select(l.i); const px = X(probe.p.x); if(px < 20 || px > W - 20) S.w = { ...S.w, x:probe.p.x }; tell(); paint(); }
  else if((k === "ArrowUp" || k === "ArrowDown") && L.length > 1){ e.preventDefault(); const l = L[(Math.max(0, i) + (k === "ArrowDown" ? 1 : L.length - 1)) % L.length], was = probe; select(l.i); if(was){ probe = { i:l.i, p:l.g.up ? probeAt(l, 0, true) : place(l.g, was.p.x) }; tell(); } paint(); }
});
const plain = h => { const t = document.createElement("template"); t.innerHTML = h.replace(/<span class="fr"><span>(.*?)<\/span><span>(.*?)<\/span><\/span>/g, "$1/$2").replace(/<sup>/g, " to the power ").replace(/<sub>(.*?)<\/sub>/g, " base $1 of "); return t.content.textContent; };
let toldT = 0; function tell(){ clearTimeout(toldT); toldT = setTimeout(() => { if(probe) $("live").textContent = (DOTW[probe.p.k] || "") + plain(pair(probe.p)); }, 250); }
