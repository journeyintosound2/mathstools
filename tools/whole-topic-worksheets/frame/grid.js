  function grid(o) {
    const NS = "http://www.w3.org/2000/svg";
    const xMin = o.xMin ?? -6, xMax = o.xMax ?? 6, yMin = o.yMin ?? -6, yMax = o.yMax ?? 6;
    const cell = o.cell || 34, pad = 26;
    const W = (xMax - xMin) * cell + pad * 2, H = (yMax - yMin) * cell + pad * 2;
    const X = x => pad + (x - xMin) * cell, Y = y => pad + (yMax - y) * cell;
    const svg = document.createElementNS(NS, "svg");
    svg.setAttribute("viewBox", `0 0 ${W} ${H}`); svg.setAttribute("class", "qgrid");
    svg.setAttribute("role", "img"); svg.setAttribute("aria-label", "Cartesian plane");
    const el = (n, a, txt) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); if (txt != null) e.textContent = txt; svg.appendChild(e); return e; };
    for (let x = xMin; x <= xMax; x++) el("line", { x1: X(x), y1: Y(yMin), x2: X(x), y2: Y(yMax), class: "gl" });
    for (let y = yMin; y <= yMax; y++) el("line", { x1: X(xMin), y1: Y(y), x2: X(xMax), y2: Y(y), class: "gl" });
    if (yMin <= 0 && yMax >= 0) el("line", { x1: X(xMin) - 6, y1: Y(0), x2: X(xMax) + 10, y2: Y(0), class: "ax", "marker-end": "" });
    if (xMin <= 0 && xMax >= 0) el("line", { x1: X(0), y1: Y(yMin) + 6, x2: X(0), y2: Y(yMax) - 10, class: "ax" });
    if (yMin <= 0 && yMax >= 0) { el("path", { d: `M${X(xMax) + 14},${Y(0)} l-10,-5 v10 z`, class: "axh" }); el("text", { x: X(xMax) + 12, y: Y(0) - 10, class: "axl" }, "x"); }
    if (xMin <= 0 && xMax >= 0) { el("path", { d: `M${X(0)},${Y(yMax) - 14} l-5,10 h10 z`, class: "axh" }); el("text", { x: X(0) + 12, y: Y(yMax) - 8, class: "axl" }, "y"); }
    const ox = xMin <= 0 && xMax >= 0 ? X(0) : X(xMin), oy = yMin <= 0 && yMax >= 0 ? Y(0) : Y(yMin);
    const step = o.labelStep || 1;
    for (let x = xMin; x <= xMax; x += step) if (x !== 0) el("text", { x: X(x), y: oy + 15, class: "tk", "text-anchor": "middle" }, C.fmt(x));
    for (let y = yMin; y <= yMax; y += step) if (y !== 0) el("text", { x: ox - 7, y: Y(y) + 4, class: "tk", "text-anchor": "end" }, C.fmt(y));
    if (xMin <= 0 && xMax >= 0 && yMin <= 0 && yMax >= 0) el("text", { x: X(0) - 7, y: Y(0) + 15, class: "tk", "text-anchor": "end" }, "0");
    // lines, clipped to the box
    const placed = [], cross = [], segs = [], toName = [];
    (o.lines || []).forEach((L, i) => (o.lines || []).slice(i + 1).forEach(M2 => { if (L.m !== M2.m) { const x = (M2.b - L.b) / (L.m - M2.m); cross.push([X(x), Y(L.m * x + L.b)]); } }));
    (o.lines || []).forEach(L => {
      const pts = [];
      const add = (x, y) => { if (x >= xMin - 1e-9 && x <= xMax + 1e-9 && y >= yMin - 1e-9 && y <= yMax + 1e-9) pts.push([x, y]); };
      add(xMin, L.m * xMin + L.b); add(xMax, L.m * xMax + L.b);
      if (L.m !== 0) { add((yMin - L.b) / L.m, yMin); add((yMax - L.b) / L.m, yMax); }
      pts.sort((a, b) => a[0] - b[0]);
      if (pts.length >= 2) {
        const a = pts[0], b = pts[pts.length - 1];
        el("line", { x1: X(a[0]), y1: Y(a[1]), x2: X(b[0]), y2: Y(b[1]), class: "ln", stroke: L.color || "#be123c" });
        if (L.label) toName.push([L, a, b]);
      }
      if (pts.length >= 2) segs.push([X(pts[0][0]), Y(pts[0][1]), X(pts[pts.length - 1][0]), Y(pts[pts.length - 1][1])]);
    });
    /* Name each line where its label is clear of every line, the axis numbers, the points, any crossing and the
       names already placed: tried along the line, on both sides of it. */
    toName.forEach(([L, a, b]) => {
      const x1 = X(a[0]), y1 = Y(a[1]), x2 = X(b[0]), y2 = Y(b[1]), len = Math.hypot(x2 - x1, y2 - y1) || 1, ux = (x2 - x1) / len, uy = (y2 - y1) / len;
      const w = String(L.label).length * 7.5 + 6, h = 16; let best = null, low = 1e9;
      for (let t = 0.08; t <= 0.93; t += 0.05) for (const side of [1, -1]) {
        const nx = side * -uy, ny = side * ux, off = (Math.abs(nx) * w + Math.abs(ny) * h) / 2 + 5;
        const cx = x1 + (x2 - x1) * t + nx * off, cy = y1 + (y2 - y1) * t + ny * off, box = [cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2];
        const hits = q => box[0] < q[2] && box[2] > q[0] && box[1] < q[3] && box[3] > q[1];
        const near = s => { for (let i = 0; i <= 60; i++) { const px = s[0] + (s[2] - s[0]) * i / 60, py = s[1] + (s[3] - s[1]) * i / 60; if (px > box[0] - 2 && px < box[2] + 2 && py > box[1] - 2 && py < box[3] + 2) return true; } return false; };
        let cost = Math.abs(t - 0.82) * 4 + (ny > 0 ? 1 : 0);
        if (box[0] < 2 || box[2] > W - 2 || box[1] < 2 || box[3] > H - 2) cost += 60;
        cost += 40 * segs.filter(near).length + 60 * placed.filter(hits).length + 40 * cross.filter(c => hits([c[0] - 14, c[1] - 14, c[0] + 14, c[1] + 14])).length;
        cost += 40 * (o.points || []).filter(p => hits([X(p.x) - 9, Y(p.y) - 22, X(p.x) + 24, Y(p.y) + 9])).length;
        if (hits([ox - 24, 0, ox + 4, H])) cost += 25;                       // the numbers beside the y-axis
        if (hits([0, oy - 3, W, oy + 18])) cost += 25;                      // the numbers under the x-axis
        if (cost < low) { low = cost; best = { cx, cy, box }; }
      }
      placed.push(best.box);
      const tx = el("text", { x: best.cx, y: best.cy + 4.5, class: "lnl", fill: L.color || "#be123c", "text-anchor": "middle" }, L.label);
      tx.setAttribute("paint-order", "stroke");
    });
    (o.points || []).forEach(p => {
      el("circle", { cx: X(p.x), cy: Y(p.y), r: 6.5, class: "pt", fill: p.color || "#1d4ed8" });
      if (p.label) { const t = el("text", { x: X(p.x) + 9, y: Y(p.y) - 9, class: "ptl" }, p.label); t.setAttribute("paint-order", "stroke"); }
    });
    return svg;
  }
