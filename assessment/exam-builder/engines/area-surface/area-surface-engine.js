/*
  MMT Exam Builder — Area and Surface Area Engine
  ------------------------------------------------
  Renders the Stage 5 Area and Surface Area A diagrams. Every shape and solid is drawn TO SCALE from
  the lengths printed on it, so a picture never says something its numbers don't.

  diagramType: rectilinear-composite | shaded-area | composite-circle | rectangular-prism |
    triangular-prism | trapezoidal-prism | composite-prism | net | net-comparison | cylinder |
    cylinder-net | half-cylinder | composite-cylinder

  Lengths are strings ("18 cm"): the number sets the size and the string is the label.
  Prisms are one front face pushed back along D. Which edges are hidden is worked out point by point
  (behind the front face, or behind a side face that is nearer), so a stepped solid is right as well.
*/
(function () {
  const NS = "http://www.w3.org/2000/svg", INK = "#1f2937", FRONT = "#e6efff", TOP = "#f5f9ff", SIDE = "#cfdffb", SOFT = "#eef4ff", HID = "#64748b", F = 22;
  const esc = v => String(v ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const num = (v, d) => { const n = parseFloat(String(v ?? "").replace(/ (?=\d{3})/g, "")); return Number.isFinite(n) && n > 0 ? n : d; };
  const r1 = v => Math.round(v * 10) / 10;
  const twOf = s => String(s ?? "").length * F * 0.5 + 4;

  /* a drawing keeps its own extent, so nothing is ever cut off */
  function board() {
    let body = "", x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    const see = (x, y) => { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); };
    const B = {
      see, add: s => { body += s; },
      poly(P, o = {}) { P.forEach(p => see(p[0], p[1])); body += `<path d="M${P.map(p => r1(p[0]) + " " + r1(p[1])).join(" L")}${o.open ? "" : " Z"}" fill="${o.fill || "none"}" stroke="${o.stroke || INK}" stroke-width="${o.w ?? 3}" stroke-linejoin="round" stroke-linecap="round"${o.dash ? ` stroke-dasharray="${o.dash}"` : ""}/>`; },
      line(a, b, o = {}) { B.poly([a, b], { ...o, open: true }); },
      ellipse(cx, cy, rx, ry, o = {}) { see(cx - rx, cy - ry); see(cx + rx, cy + ry); body += `<ellipse cx="${r1(cx)}" cy="${r1(cy)}" rx="${r1(rx)}" ry="${r1(ry)}" fill="${o.fill || "none"}" stroke="${INK}" stroke-width="3"/>`; },
      arc(cx, cy, rx, ry, top, o = {}) { see(cx - rx, cy - (top ? ry : 0)); see(cx + rx, cy + (top ? 0 : ry)); body += `<path d="M${r1(cx - rx)} ${r1(cy)} A${r1(rx)} ${r1(ry)} 0 0 ${top ? 1 : 0} ${r1(cx + rx)} ${r1(cy)}" fill="none" stroke="${o.stroke || INK}" stroke-width="${o.w || 3}"${o.dash ? ` stroke-dasharray="${o.dash}"` : ""}/>`; },
      text(x, y, s, o = {}) { const t = twOf(s); see(x - t / 2 - 2, y - 13); see(x + t / 2 + 2, y + 13); body += `<text x="${r1(x)}" y="${r1(y + 7.5)}" text-anchor="middle" font-family="Cambria Math, STIX Two Math, Times New Roman, serif" font-size="${o.size || F}" font-weight="700" fill="${INK}" paint-order="stroke" stroke="#ffffff" stroke-width="5" stroke-linejoin="round">${esc(s)}</text>`; },
      /* a label beside the line a–b, on the side the normal (nx, ny) points to */
      beside(a, b, nx, ny, s, gap = 9) { const L = Math.hypot(nx, ny) || 1, ux = nx / L, uy = ny / L, d = gap + Math.abs(ux) * twOf(s) / 2 + Math.abs(uy) * 11; B.text((a[0] + b[0]) / 2 + ux * d, (a[1] + b[1]) / 2 + uy * d, s); },
      /* a measuring line with an arrowhead at each end */
      dim(a, b, s, nx, ny) { const L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, ux = (b[0] - a[0]) / L, uy = (b[1] - a[1]) / L; B.line(a, b, { w: 1.8 }); [[a, 1], [b, -1]].forEach(([p, k]) => { const q = [p[0] + ux * 11 * k, p[1] + uy * 11 * k]; body += `<path d="M${r1(p[0])} ${r1(p[1])} L${r1(q[0] - uy * 4.5)} ${r1(q[1] + ux * 4.5)} L${r1(q[0] + uy * 4.5)} ${r1(q[1] - ux * 4.5)} Z" fill="${INK}"/>`; }); B.beside(a, b, nx, ny, s, 8); },
      right(p, u, v, k = 13) { B.poly([[p[0] + u[0] * k, p[1] + u[1] * k], [p[0] + (u[0] + v[0]) * k, p[1] + (u[1] + v[1]) * k], [p[0] + v[0] * k, p[1] + v[1] * k]], { open: true, w: 2 }); },
      svg() { const m = 6; return `<svg xmlns="${NS}" viewBox="${r1(x0 - m)} ${r1(y0 - m)} ${r1(x1 - x0 + 2 * m)} ${r1(y1 - y0 + 2 * m)}" role="img" aria-label="Area and surface area diagram">${body}</svg>`; }
    };
    return B;
  }
  const inside = (P, x, y) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > y) !== (P[j][1] > y) && x < (P[j][0] - P[i][0]) * (y - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) c = !c; return c; };
  const segDist = (a, b, x, y) => { const dx = b[0] - a[0], dy = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1))); return Math.hypot(a[0] + t * dx - x, a[1] + t * dy - y); };

  /* ── flat shapes ─────────────────────────────────────────── */
  /* pts in real units, y up, anticlockwise; labels = [text, inside?] for each edge */
  function flat(pts, labels, W = 300, H = 200) {
    const B = board(), xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), k = Math.min(W / (Math.max(...xs) - Math.min(...xs)), H / (Math.max(...ys) - Math.min(...ys)));
    const P = pts.map(p => [p[0] * k, -p[1] * k]); B.poly(P, { fill: FRONT });
    labels.forEach((l, i) => { if (!l) return; const a = P[i], b = P[(i + 1) % P.length], s = l[1] ? -1 : 1; B.beside(a, b, -(b[1] - a[1]) * s, (b[0] - a[0]) * s, l[0]); });
    return B;
  }
  function renderRectilinear(c) {
    const W = num(c.top, 24), H = num(c.right, 28), b = num(c.bottom, 12), l = num(c.left, 10);        // the piece that is missing is at the bottom left
    return flat([[W - b, 0], [W, 0], [W, H], [0, H], [0, H - l], [W - b, H - l]], [[c.bottom || "12 cm"], [c.right || "28 cm"], [c.top || "24 cm"], [c.left || "10 cm"], null, [c.inner || "18 cm"]], 260, 220).svg();
  }
  function renderShaded(c) {
    const W = num(c.outerWidth, 45), H = num(c.outerHeight, 20), w = num(c.holeWidth, 30), h = num(c.holeHeight, 10), B = board(), k = Math.min(330 / W, 230 / H), box = (x, y, a, b) => [[x, y], [x + a, y], [x + a, y + b], [x, y + b]];
    B.poly(box(0, 0, W * k, H * k), { fill: "#cfe8d6" });
    const x = (W - w) * k * 0.42, y = (H - h) * k * 0.55;
    B.poly(box(x, y, w * k, h * k), { fill: "#ffffff" });
    B.beside([0, H * k], [W * k, H * k], 0, 1, c.outerWidth || "45 m"); B.beside([W * k, 0], [W * k, H * k], 1, 0, c.outerHeight || "20 m");
    /* the lengths of the hole are written inside it */
    B.text(x + w * k / 2, y + 17, c.holeWidth || "30 m"); B.text(x + w * k - twOf(c.holeHeight) / 2 - 7, y + h * k / 2 + (h * k < 62 ? 12 : 6), c.holeHeight || "10 m");
    return B.svg();
  }
  function renderCircleComposite(c) {
    const w = num(c.width, 4.8), h = num(c.height, 5.5), k = Math.min(200 / w, 230 / (h + w / 2)), r = w * k / 2, B = board(), H = h * k;
    B.see(0, -r); B.add(`<path d="M0 ${r1(H)} V0 A${r1(r)} ${r1(r)} 0 0 1 ${r1(2 * r)} 0 V${r1(H)} Z" fill="${FRONT}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`); B.see(0, H); B.see(2 * r, H);
    B.line([0, 0], [2 * r, 0], { dash: "8 7", w: 2, stroke: HID });
    B.dim([2 * r + 24, 0], [2 * r + 24, H], c.height || "5.5 m", 1, 0); B.dim([0, H + 22], [2 * r, H + 22], c.width || "4.8 m", 0, 1);
    return B.svg();
  }

  /* ── prisms ──────────────────────────────────────────────── */
  /* poly: the front face in real units, y up, anticlockwise. o.smooth[i]: vertex i is part of a curve (no edge runs back from it); o.curve: the vertices of that curve in order.
     o.labels[i] = [text, inside?] for front edge i; o.depth = [real length, label]; o.at: the front vertex whose edge carries that label */
  /* o.curve: the front vertices of one arc, in order; o.flat: the edges that are not part of it (edge 0 unless said) */
  function prism(poly, o) {
    const flatEdges = o.flat || [0];
    const B = board(), D0 = [0.52, 0.34], n = poly.length, len = o.depth[0], sm = o.smooth || [];
    const xs = poly.map(p => p[0]), ys = poly.map(p => p[1]), w = Math.max(...xs) - Math.min(...xs), h = Math.max(...ys) - Math.min(...ys);
    const k = Math.min(380 / (w + len * D0[0]), 215 / (h + len * D0[1])), D = [len * D0[0] * k, -len * D0[1] * k];
    const P = poly.map(p => [(p[0] - Math.min(...xs)) * k, -(p[1] - Math.min(...ys)) * k]), Q = P.map(p => [p[0] + D[0], p[1] + D[1]]), nx = i => (i + 1) % n;
    const out = i => [-(P[nx(i)][1] - P[i][1]), P[nx(i)][0] - P[i][0]], vis = P.map((p, i) => { const u = out(i); return u[0] * D[0] + u[1] * D[1] > 1e-6; });
    P.forEach((p, i) => { if (vis[i]) { const u = out(i), up = Math.abs(u[1]) > Math.abs(u[0]) * 0.6; B.poly([P[i], P[nx(i)], Q[nx(i)], Q[i]], { fill: up || o.curve ? TOP : SIDE, w: 0, stroke: "none" }); } });
    B.poly(P, { fill: FRONT, w: 0, stroke: "none" });
    const eps = 0.8;
    const hidden = (x, y, t) => {
      if (t > 0.002 && inside(P, x, y) && P.every((p, i) => segDist(p, P[nx(i)], x, y) > eps)) return true;
      return P.some((p, i) => { if (!vis[i]) return false; const e = [P[nx(i)][0] - p[0], P[nx(i)][1] - p[1]], det = e[0] * D[1] - e[1] * D[0], L = Math.hypot(e[0], e[1]); if (Math.abs(det) < 1e-6) return false; const a = ((x - p[0]) * D[1] - (y - p[1]) * D[0]) / det, v = (e[0] * (y - p[1]) - e[1] * (x - p[0])) / det; const g = o.curve && !flatEdges.includes(i) ? -0.01 : eps; return a * L > g && (1 - a) * L > g && v > -0.002 && v < t - 0.004; });
    };
    const edge = (a, b, ta, tb) => {
      const N = 60; let run = [], was = null; const flush = () => { if (run.length > 1) B.line(run[0], run[run.length - 1], was ? { dash: "7 6", w: 1.8, stroke: HID } : {}); };
      for (let i = 0; i <= N; i++) { const f = i / N, p = [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f], g = Math.min(Math.max(f, 0.004), 0.996), hd = hidden(a[0] + (b[0] - a[0]) * g, a[1] + (b[1] - a[1]) * g, ta + (tb - ta) * g); if (was !== null && hd !== was) { run.push(p); flush(); run = []; } run.push(p); was = hd; }
      flush();
    };
    const curved = i => !!o.curve && !flatEdges.includes(i);
    if (o.curve) { const back = o.curve.map(i => Q[i]); let seg = [], was = null; const put = () => { if (seg.length > 1) B.poly(seg, was ? { open: true, dash: "7 6", w: 1.8, stroke: HID } : { open: true }); }; back.forEach((q, i) => { const hd = hidden(q[0], q[1], 1); if (was !== null && hd !== was) { seg.push(q); put(); seg = []; } seg.push(q); was = hd; }); put(); }
    P.forEach((p, i) => { if (!curved(i)) edge(Q[i], Q[nx(i)], 1, 1); });
    P.forEach((p, i) => { const pr = (i + n - 1) % n; if (!sm[i] || vis[i] !== vis[pr]) edge(P[i], Q[i], 0, 1); });
    B.poly(P);
    (o.labels || []).forEach((l, i) => { if (!l) return; const u = out(i), s = l[1] ? -1 : 1; B.beside(P[i], P[nx(i)], u[0] * s, u[1] * s, l[0]); });
    const at = o.at ?? P.reduce((m, p, i) => (p[1] - P[m][1] > 0.5 || (Math.abs(p[1] - P[m][1]) <= 0.5 && p[0] > P[m][0]) ? i : m), 0);
    B.beside(P[at], Q[at], -D[1], D[0], o.depth[1], 7);
    if (o.extra) o.extra(B, P, k, D);
    return B.svg();
  }
  function renderRectangularPrism(c) {
    const l = num(c.length, 18), w = num(c.width, 12), h = num(c.height, 10);
    return prism([[0, 0], [l, 0], [l, h], [0, h]], { depth: [w, c.width || "12 cm"], labels: [[c.length || "18 cm"], null, null, [c.height || "10 cm"]] });
  }
  function renderTriangularPrism(c) {
    const b = num(c.base, 6), h = num(c.height, 8);                       // right-angled at the bottom left
    return prism([[0, 0], [b, 0], [0, h]], { depth: [num(c.length, 15), c.length || "15 cm"], labels: [[c.base || "6 cm"], [c.side || "10 cm"], [c.height || "8 cm"]], extra: (B, P) => B.right(P[0], [1, 0], [0, -1]) });
  }
  function renderTrapezoidalPrism(c) {
    const a = num(c.top, 11), b = num(c.bottom, 17), h = num(c.height, 4), e = (b - a) / 2;
    return prism([[0, 0], [b, 0], [b - e, h], [e, h]], { depth: [num(c.length, 16), c.length || "16 cm"], labels: [[c.bottom || "17 cm"], null, [c.top || "11 cm"], [c.side || "5 cm"]],
      extra: (B, P) => { const t = P[3], f = [t[0], P[0][1]]; B.line(t, f, { dash: "7 6", w: 2, stroke: HID }); B.right(f, [1, 0], [0, -1], 11); B.text(t[0] + twOf(c.height) / 2 + 12, (t[1] + f[1]) / 2 + 9, c.height || "4 cm"); } });
  }
  function renderCompositePrism(c) {
    const W = num(c.length, 36), H = num(c.height, 34), t = num(c.top, 12), r = num(c.right, 16);      // tall at the left, a step down to the right
    return prism([[0, 0], [W, 0], [W, r], [t, r], [t, H], [0, H]], { depth: [num(c.depth, 20), c.depth || "20 cm"], labels: [[c.length || "36 cm"], [c.right || "16 cm", true], null, null, [c.top || "12 cm", true], [c.height || "34 cm"]] });
  }
  function renderHalfCylinder(c) {
    const d = num(c.diameter, 18), r = d / 2, N = 60, pts = [[-r, 0], [r, 0]], smooth = [false, false];
    for (let i = 1; i < N; i++) { const a = Math.PI * i / N; pts.push([r * Math.cos(a), r * Math.sin(a)]); smooth.push(true); }
    const curve = pts.map((p, i) => i).slice(1).concat(0);
    return prism(pts, { smooth, curve, depth: [num(c.length, 30), c.length || "30 cm"], labels: [[c.diameter || "18 cm"]], at: 1 });
  }

  /* ── cylinders ───────────────────────────────────────────── */
  const tilt = w => Math.max(9, Math.min(34, w * 0.15));
  function tube(B, cx, top, w, h, ry) {
    B.add(`<path d="M${r1(cx - w / 2)} ${r1(top)} V${r1(top + h)} A${r1(w / 2)} ${r1(ry)} 0 0 0 ${r1(cx + w / 2)} ${r1(top + h)} V${r1(top)} Z" fill="${FRONT}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`); B.see(cx - w / 2, top + h + ry); B.see(cx + w / 2, top);
    B.ellipse(cx, top, w / 2, ry, { fill: TOP });
  }
  function renderCylinder(c) {
    const d = num(c.diameter, 10), h = num(c.height, 14), k = Math.min(190 / d, 200 / h), w = d * k, H = h * k, ry = tilt(w), B = board();
    tube(B, 0, 0, w, H, ry); B.arc(0, H, w / 2, ry, true, { dash: "7 6", w: 1.8, stroke: HID });
    B.dim([-w / 2, -ry - 18], [w / 2, -ry - 18], c.diameter || "10 cm", 0, -1); B.dim([w / 2 + 22, 0], [w / 2 + 22, H], c.height || "14 cm", 1, 0);
    return B.svg();
  }
  function renderCompositeCylinder(c) {
    const L = num(c.largeDiameter, 24), l = num(c.smallDiameter, 12), H = num(c.largeHeight, 6), h = num(c.smallHeight, 15), k = Math.min(330 / L, 200 / (h + H)), W = L * k, w = l * k, B = board(), ry = tilt(W), rs = ry * w / W;
    tube(B, 0, 0, W, H * k, ry); B.arc(0, H * k, W / 2, ry, true, { dash: "7 6", w: 1.8, stroke: HID });
    tube(B, 0, -h * k, w, h * k, rs); B.arc(0, 0, w / 2, rs, true, { dash: "7 6", w: 1.8, stroke: HID });
    B.dim([-w / 2, -h * k - rs - 16], [w / 2, -h * k - rs - 16], c.smallDiameter || "12 cm", 0, -1); B.dim([w / 2 + 20, -h * k], [w / 2 + 20, 0], c.smallHeight || "15 cm", 1, 0);
    B.dim([W / 2 + 20, 0], [W / 2 + 20, H * k], c.largeHeight || "6 cm", 1, 0); B.dim([-W / 2, H * k + ry + 20], [W / 2, H * k + ry + 20], c.largeDiameter || "24 cm", 0, 1);
    return B.svg();
  }

  /* ── nets ────────────────────────────────────────────────── */
  /* a net of a rectangular prism as rectangles [x, y, w, h, name] in real units (y down) */
  function netFaces(l, w, h, form = {}) {
    const rows = form.rows || [["back", h], ["base", w], ["front", h], ["top", w]], out = []; let y = 0; const at = {};
    rows.forEach(([name, t]) => { out.push([0, y, l, t, name]); at[name] = [y, t]; y += t; });
    /* an end is h by w: beside the base or top it is h across, beside the front or back it is w across */
    (form.ends || [["left", "base"], ["right", "base"]]).forEach(([side, on]) => { const [yy, t] = at[on], across = /base|top/.test(on) ? h : w; out.push([side === "left" ? -across : l, yy, across, t, "end"]); });
    return { faces: out, at };
  }
  function drawNet(B, F0, k, ox, oy, names) { F0.forEach(([x, y, w, h, name]) => { B.poly([[ox + x * k, oy + y * k], [ox + (x + w) * k, oy + y * k], [ox + (x + w) * k, oy + (y + h) * k], [ox + x * k, oy + (y + h) * k]], { fill: SOFT, w: 2.6 }); if (names && w * k > 46 && h * k > 26) B.text(ox + (x + w / 2) * k, oy + (y + h / 2) * k, name, { size: 18 }); }); }
  function renderNet(c) {
    const l = num(c.length, 8), w = num(c.width, 5), h = num(c.height, 3), N = netFaces(l, w, h), k = Math.min(330 / (l + 2 * h), 290 / (2 * w + 2 * h)), B = board();
    drawNet(B, N.faces, k, 0, 0, true);
    const by = N.at.base[0] * k, ty = N.at.top[0] * k;
    B.beside([0, ty + w * k], [l * k, ty + w * k], 0, 1, c.length || "8 cm");                 // along the top's far edge
    B.beside([(l + h) * k, by], [(l + h) * k, by + w * k], 1, 0, c.width || "5 cm");          // the end is as wide as the base
    B.beside([l * k, 0], [l * k, h * k], 1, 0, c.height || "3 cm");
    return B.svg();
  }
  function renderNetComparison(c) {
    const l = num(c.length, 6), w = num(c.width, 4), h = num(c.height, 2), B = board(), forms = c.forms || [{}, { ends: [["right", "base"], ["right", "top"]] }], k = Math.min(16, 230 / (l + 2 * Math.max(w, h)));
    let x = 0;
    forms.forEach((f, i) => { const N = netFaces(l, w, h, f), xs = N.faces.flatMap(q => [q[0], q[0] + q[2]]), lo = Math.min(...xs) * k, hi = Math.max(...xs) * k; drawNet(B, N.faces, k, x - lo, 0, false); B.text(x - lo + l * k / 2, -24, String.fromCharCode(65 + i), { size: 26 }); x += hi - lo + 60; });
    return B.svg();
  }
  function renderCylinderNet(c) {
    const r = num(c.radius, 4), h = num(c.height, 10), L = 2 * Math.PI * r, k = Math.min(300 / L, 300 / (h + 4 * r)), B = board(), W = L * k, H = h * k, R = r * k;
    B.poly([[0, 0], [W, 0], [W, H], [0, H]], { fill: SOFT }); B.ellipse(W / 2, -R, R, R, { fill: SOFT }); B.ellipse(W / 2, H + R, R, R, { fill: SOFT });
    B.line([W / 2, -R], [W / 2 + R, -R], { w: 2.4 }); B.add(`<circle cx="${r1(W / 2)}" cy="${r1(-R)}" r="3.6" fill="${INK}"/>`);
    B.text(W / 2 + R + twOf(c.radius) / 2 + 10, -R, c.radius || "4 cm"); B.dim([W + 20, 0], [W + 20, H], c.height || "10 cm", 1, 0);
    return B.svg();
  }

  /* ── the volume engine's solids, to scale ────────────────── */
  /* The volume engine calls this first (its own fixed pictures are the fallback). Sizes that differ by more
     than five times are drawn closer together, so a thin slab can still be seen; every label is the true length. */
  const near = (...v) => { const top = Math.max(...v); return v.map(x => Math.max(x, top / 5)); };
  const VOLUME = {
    "rectangular-prism": (c, u) => { const [l, w, h] = near(+c.length, +c.width, +c.height); return prism([[0, 0], [l, 0], [l, h], [0, h]], { depth: [w, u(c.width)], labels: [[u(c.length)], null, null, [u(c.height)]] }); },
    "capacity-tank": (c, u) => { const [l, w, h] = near(+c.length, +c.width, +c.height); return prism([[0, 0], [l, 0], [l, h], [0, h]], { depth: [w, u(c.width)], labels: [[u(c.length)], null, null, [c.heightLabel || u(c.height)]] }); },
    "uniform-cross-section": (c, u) => {
      const shapes = { rectangle: [[0, 0], [1.4, 0], [1.4, 1], [0, 1]], triangle: [[0, 0], [1.7, 0], [0.6, 1.4]], trapezium: [[0, 0], [1.7, 0], [1.3, 1], [0.35, 1]], pentagon: [[0, 0], [1.3, 0], [1.55, 0.75], [0.65, 1.3], [-0.25, 0.75]] }, S = shapes[c.shape] || shapes.rectangle;
      const area = Math.abs(S.reduce((s, p, i) => { const q = S[(i + 1) % S.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0)) / 2, f = Math.sqrt(+c.crossArea / area), [side, len] = near(f, +c.length);
      return prism(S.map(p => [p[0] * side, p[1] * side]), { depth: [len, u(c.length)], extra: (B, P) => { const n = P.length, x = P.reduce((s, p) => s + p[0], 0) / n, y = P.reduce((s, p) => s + p[1], 0) / n; B.text(x, y, `${c.crossArea} ${c.unit || "cm"}²`); } });
    },
    "triangular-prism": (c, u) => { const [b, h, l] = near(+c.base, +c.height, +c.length); return prism([[0, 0], [b, 0], [b * 0.36, h]], { depth: [l, u(c.length)], labels: [[u(c.base)]], extra: (B, P) => upright(B, P[2], P[0][1], u(c.height)) }); },
    "quadrilateral-prism": (c, u) => {
      if (c.kind === "parallelogram") { const [b, h, l] = near(+c.base, +c.height, +c.length), s = h * 0.45; return prism([[0, 0], [b, 0], [b + s, h], [s, h]], { depth: [l, u(c.length)], labels: [[u(c.base)]], extra: (B, P) => upright(B, P[3], P[0][1], u(c.height)) }); }
      if (c.kind === "rhombus") { const [a, b, l] = near(+c.d1, +c.d2, +c.length); return prism([[a / 2, 0], [a, b / 2], [a / 2, b], [0, b / 2]], { depth: [l, u(c.length)], at: 1, extra: (B, P) => { B.line(P[3], P[1], { dash: "7 6", w: 2, stroke: HID }); B.line(P[0], P[2], { dash: "7 6", w: 2, stroke: HID }); B.right([P[0][0], P[1][1]], [1, 0], [0, 1], 10); B.text(P[3][0] + (P[1][0] - P[3][0]) * 0.27, P[1][1] - 14, u(c.d1)); B.text(P[0][0] + twOf(u(c.d2)) / 2 + 7, P[1][1] + (P[0][1] - P[1][1]) * 0.45, u(c.d2)); } }); }
      const [t, b, h, l] = near(+c.top, +c.bottom, +c.height, +c.length), e = (b - t) * 0.4; return prism([[0, 0], [b, 0], [e + t, h], [e, h]], { depth: [l, u(c.length)], labels: [[u(c.bottom)], null, [u(c.top)]], extra: (B, P) => upright(B, P[3], P[0][1], u(c.height)) });
    },
    "composite-prism": (c, u) => {
      const step = (W, t, lo, hi, d) => prism([[0, 0], [W, 0], [W, lo], [t, lo], [t, hi], [0, hi]], { depth: [d, u(d)], labels: [[u(W)], [u(lo), true], null, null, [u(t), true], [u(hi)]] });
      if (c.kind === "l-block") return step(+c.length, +c.split, +c.heightA, +c.heightB, +c.width);
      if (c.kind === "stepped-block") return step(+c.lowerLength, +c.upperLength, +c.lowerHeight, +c.lowerHeight + +c.upperHeight, +c.depth);
      if (c.kind === "t-block") { const T = +c.topLength, w = +c.topWidth, S = +c.stemLength, s = +c.stemWidth, a = (T - s) / 2; return prism([[a, 0], [a + s, 0], [a + s, S], [T, S], [T, S + w], [0, S + w], [0, S], [a, S]], { depth: [+c.depth, u(c.depth)], at: 1, labels: [[u(s)], null, null, null, [u(T), true], [u(w)], null, [u(S)]] }); }
      const L = +c.length, H = +c.height, x = +c.cutLength, y = +c.cutHeight, a = (L - x) / 2; return prism([[0, 0], [L, 0], [L, H], [a + x, H], [a + x, H - y], [a, H - y], [a, H], [0, H]], { depth: [+c.width, u(c.width)], labels: [[u(L)], null, null, null, [u(x), true], [u(y), true], null, [u(H)]] });
    },
    "cylinder": (c, u) => {
      const r = +(c.radius ?? c.diameter / 2), [d, h] = near(2 * r, +c.height), name = c.diameter ? u(c.diameter) : u(c.radius);
      if (c.orientation === "horizontal") return round(d / 2, h, u(c.height), name, !c.diameter);
      const k = Math.min(200 / d, 200 / h), w = d * k, H = h * k, ry = tilt(w), B = board(); tube(B, 0, 0, w, H, ry); B.arc(0, H, w / 2, ry, true, { dash: "7 6", w: 1.8, stroke: HID });
      if (c.diameter) B.dim([-w / 2, -ry - 18], [w / 2, -ry - 18], name, 0, -1);
      else { B.line([0, 0], [w / 2, 0], { w: 2 }); B.add(`<circle cx="0" cy="0" r="3.4" fill="${INK}"/>`); B.beside([0, -ry], [w / 2, -ry], 0, -1, name, 6); }
      B.dim([w / 2 + 22, 0], [w / 2 + 22, H], u(c.height), 1, 0); return B.svg();
    },
    "part-circle-prism": (c, u) => {
      const a = c.kind === "semicircle" ? 180 : c.kind === "quadrant" ? 90 : +c.angle || 90, [r, l] = near(+c.radius, +c.length), N = 48, arc = Array.from({ length: N + 1 }, (_, i) => { const t = a * i / N * Math.PI / 180; return [r * Math.cos(t), r * Math.sin(t)]; });
      if (a === 180) return prism(arc.slice(-1).concat(arc.slice(0, -1)), { smooth: arc.map((p, i) => i > 1), curve: arc.map((p, i) => i).slice(1).concat(0), depth: [l, u(c.length)], at: 1, extra: (B, P) => { const O = [(P[0][0] + P[1][0]) / 2, P[0][1]]; B.add(`<circle cx="${r1(O[0])}" cy="${r1(O[1])}" r="3.6" fill="${INK}"/>`); B.beside(O, P[1], 0, 1, u(c.radius)); } });
      const pts = [[0, 0]].concat(arc), n = pts.length;
      return prism(pts, { smooth: pts.map((p, i) => i > 1 && i < n - 1), curve: pts.map((p, i) => i).slice(1), flat: [0, n - 1], depth: [l, u(c.length)], at: 1, labels: [[u(c.radius)]], extra: (B, P) => { if (a === 90) B.right(P[0], [1, 0], [0, -1], 15); else { const q = Array.from({ length: 21 }, (_, i) => { const t = a * i / 20 * Math.PI / 180; return [P[0][0] + 26 * Math.cos(t), P[0][1] - 26 * Math.sin(t)]; }), m = a / 2 * Math.PI / 180; B.poly(q, { open: true, w: 2 }); B.text(P[0][0] + 54 * Math.cos(m), P[0][1] - 48 * Math.sin(m), `${a}°`); } } });
    },
    "composite-cylinder": (c, u) => renderCompositeCylinder({ largeDiameter: u(2 * c.r1), smallDiameter: u(2 * c.r2), largeHeight: u(c.h1), smallHeight: u(c.h2) }),
    "prism-cylinder-composite": (c, u) => {
      const r = +c.radius, L = +c.length, W = +c.width, H = +c.height;
      if (c.kind === "half-cylinder-on-prism") {
        const N = 48, arc = Array.from({ length: N + 1 }, (_, i) => { const t = Math.PI * i / N; return [r + r * Math.cos(t), H + r * Math.sin(t)]; }), pts = [[0, 0], [2 * r, 0]].concat(arc), n = pts.length;
        return prism(pts, { smooth: pts.map((p, i) => i > 1), curve: pts.map((p, i) => i).slice(2), flat: [0, 1, n - 1], depth: [L, u(L)], at: 1, labels: pts.map((p, i) => (i === 0 ? [u(W)] : i === n - 1 ? [u(H)] : null)), extra: (B, P) => { B.line(P[n - 1], P[2], { dash: "7 6", w: 2, stroke: HID }); } });
      }
      const h = +c.cylLength, D0 = [0.52, 0.34], k = Math.min(330 / (L + W * D0[0]), 260 / (H + W * D0[1] + h)), B = board(), d = [W * D0[0] * k, -W * D0[1] * k], l = L * k, H1 = H * k;
      B.poly([[0, 0], [l, 0], [l, H1], [0, H1]], { fill: FRONT }); B.poly([[0, 0], [l, 0], [l + d[0], d[1]], [d[0], d[1]]], { fill: TOP }); B.poly([[l, 0], [l + d[0], d[1]], [l + d[0], d[1] + H1], [l, H1]], { fill: SIDE });
      const cx = (l + d[0]) / 2, cy = d[1] / 2, w = 2 * r * k, ry = Math.max(8, r * D0[1] * k * 0.92); tube(B, cx, cy - h * k, w, h * k, ry);
      B.line([cx, cy - h * k], [cx + w / 2, cy - h * k], { w: 2 }); B.add(`<circle cx="${r1(cx)}" cy="${r1(cy - h * k)}" r="3.4" fill="${INK}"/>`); B.beside([cx, cy - h * k - ry], [cx + w / 2, cy - h * k - ry], 0, -1, u(r), 6);
      B.dim([cx + w / 2 + 20, cy - h * k], [cx + w / 2 + 20, cy], u(h), 1, 0); B.beside([0, H1], [l, H1], 0, 1, u(L)); B.beside([l, H1], [l + d[0], d[1] + H1], -d[1], d[0], u(W), 7); B.beside([0, H1], [0, 0], -1, 0, u(H)); return B.svg();
    }
  };
  /* a dashed height from a top corner straight down to the base, with its right angle and its length */
  function upright(B, top, baseY, label) { const f = [top[0], baseY]; B.line(top, f, { dash: "7 6", w: 2, stroke: HID }); B.right(f, [1, 0], [0, -1], 11); B.text(top[0] + twOf(label) / 2 + 8, top[1] + (baseY - top[1]) * 0.6, label); }
  /* a cylinder lying down */
  function round(r, len, lenText, name, isRadius) {
    const N = 72, pts = Array.from({ length: N }, (_, i) => { const t = 2 * Math.PI * i / N; return [r + r * Math.cos(t), r + r * Math.sin(t)]; });
    return prism(pts, { smooth: pts.map(() => true), curve: pts.map((p, i) => i).concat(0), flat: [], depth: [len, lenText], at: Math.round(N * 0.842), extra: (B, P) => { const O = [(P[0][0] + P[N / 2][0]) / 2, P[0][1]]; if (isRadius) { B.line(O, P[0], { w: 2 }); B.add(`<circle cx="${r1(O[0])}" cy="${r1(O[1])}" r="3.6" fill="${INK}"/>`); B.beside(O, P[0], 0, -1, name, 4); } else { B.line(P[N / 2], P[0], { w: 2 }); B.beside(P[N / 2], P[0], 0, -1, name, 4); } } });
  }
  function volume(node, c) { const f = VOLUME[c.diagramType || "rectangular-prism"]; if (!f) return false; const unit = c.unit || "cm", u = v => `${v} ${unit}`; let s = ""; try { s = f(c, u); } catch (e) { return false; } if (!s || /NaN|Infinity/.test(s)) return false; node.innerHTML = s; return true; }

  const RENDER = {
    "rectilinear-composite": renderRectilinear, "shaded-area": renderShaded, "composite-circle": renderCircleComposite, "rectangular-prism": renderRectangularPrism, "triangular-prism": renderTriangularPrism,
    "trapezoidal-prism": renderTrapezoidalPrism, "composite-prism": renderCompositePrism, "net": renderNet, "net-comparison": renderNetComparison, "cylinder": renderCylinder, "cylinder-net": renderCylinderNet,
    "half-cylinder": renderHalfCylinder, "composite-cylinder": renderCompositeCylinder
  };
  function render(root, config = {}) { if (root) root.innerHTML = (RENDER[config.diagramType || config.type] || renderRectilinear)(config); }
  window.MMT_AREA_SURFACE_ENGINE = { render, volume };
})();
