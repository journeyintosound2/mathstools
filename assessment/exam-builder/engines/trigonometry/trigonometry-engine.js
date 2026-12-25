/*
  MMT Exam Builder — Stage 5 Trigonometry Diagram Engine
  ------------------------------------------------------
  Save as:

  engines/trigonometry/trigonometry-engine.js

  Exposes:
  window.MMT_TRIGONOMETRY_ENGINE.render(target, config)

  Supported diagramType values:
  - "right-triangle"
  - "similar-right-triangles"
  - "practical-trig"
  - "bearing-diagram"
  - "bearing-triangle"

  Designed for printable Stage 5 right-triangle trigonometry diagrams.
*/

window.MMT_TRIGONOMETRY_ENGINE = (() => {
  const SVG_NS = "http://www.w3.org/2000/svg";

  const VIEW = {
    w: 720,
    h: 430
  };

  function el(name, attrs = {}) {
    const node = document.createElementNS(SVG_NS, name);

    Object.entries(attrs).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        node.setAttribute(key, String(value));
      }
    });

    return node;
  }

  function makeSvg(label = "trigonometry diagram") {
    const svg = el("svg", {
      viewBox: `0 0 ${VIEW.w} ${VIEW.h}`,
      width: "100%",
      height: "100%",
      role: "img",
      "aria-label": label,
      class: "trig-svg"
    });

    const style = el("style");
    style.textContent = `
      .trig-svg{overflow:visible;display:block}
      .trig-side{stroke:#111827;stroke-width:5;stroke-linecap:round;stroke-linejoin:round;fill:none}
      .trig-fill{fill:#eff6ff;stroke:#111827;stroke-width:4;stroke-linejoin:round}
      .trig-guide{stroke:#64748b;stroke-width:2.4;stroke-linecap:round;fill:none;stroke-dasharray:8 7}
      .trig-right{stroke:#111827;stroke-width:3.2;fill:none;stroke-linejoin:round}
      .trig-angle{stroke:#2563eb;stroke-width:4;fill:none;stroke-linecap:round}
      .trig-angle.secondary{stroke:#16a34a}
      .trig-label,.trig-vertex,.trig-small-label{
        font-family:"Cambria Math","STIX Two Math","Times New Roman",serif;
        font-weight:700;
        fill:#111827;
        text-anchor:middle;
        dominant-baseline:middle;
        paint-order:stroke;
        stroke:#fff;
        stroke-width:5px;
        stroke-linejoin:round;
      }
      .trig-label{font-size:28px}
      .trig-vertex{font-size:24px}
      .trig-small-label{font-size:20px}
      .trig-caption{
        font-family:"Cambria Math","Times New Roman",serif;
        font-size:21px;
        font-weight:700;
        fill:#111827;
        text-anchor:middle;
      }
      .trig-context-label{
        font-family:"Cambria Math","STIX Two Math","Times New Roman",serif;
        font-size:24px;
        font-weight:700;
        fill:#111827;
        text-anchor:middle;
        dominant-baseline:middle;
        paint-order:stroke;
        stroke:#fff;
        stroke-width:4px;
        stroke-linejoin:round;
      }
      .trig-axis{stroke:#94a3b8;stroke-width:2;stroke-linecap:round;fill:none}
      .trig-ground{stroke:#111827;stroke-width:4;stroke-linecap:round}
      .trig-water{stroke:#38bdf8;stroke-width:3;stroke-linecap:round;fill:none;opacity:.9}
      .trig-context-stroke{stroke:#111827;stroke-width:4;stroke-linecap:round;stroke-linejoin:round;fill:none}
      .trig-context-fill{fill:#e0f2fe;stroke:#111827;stroke-width:3;stroke-linejoin:round}
      .trig-context-soft{fill:#dcfce7;stroke:#166534;stroke-width:3;stroke-linejoin:round}
      .trig-light{stroke:#f59e0b;stroke-width:2.5;stroke-linecap:round;fill:none;opacity:.9}
      .trig-dashed{stroke:#64748b;stroke-width:2.5;stroke-dasharray:8 7;fill:none}
      .trig-horizon{stroke:#94a3b8;stroke-width:2.5;stroke-dasharray:8 7;fill:none}
      .bearing-ray{stroke:#111827;stroke-width:4.5;stroke-linecap:round;fill:none}
      .bearing-north{stroke:#111827;stroke-width:3.2;stroke-linecap:round;fill:none}
      .bearing-guide{stroke:#64748b;stroke-width:2.3;stroke-dasharray:7 6;fill:none}
      .bearing-arc{stroke:#2563eb;stroke-width:4;stroke-linecap:round;fill:none}
      .bearing-point{fill:#111827;stroke:#fff;stroke-width:2}
      .bearing-compass{stroke:#cbd5e1;stroke-width:2;fill:none}
      .bearing-label{font-family:"Cambria Math","STIX Two Math","Times New Roman",serif;font-size:24px;font-weight:700;fill:#111827;text-anchor:middle;dominant-baseline:middle;paint-order:stroke;stroke:#fff;stroke-width:5px;stroke-linejoin:round}
    `;

    svg.appendChild(style);
    return svg;
  }

  function degToRad(deg) {
    return deg * Math.PI / 180;
  }

  function radToDeg(rad) {
    return rad * 180 / Math.PI;
  }

  function rotatePoint(p, deg) {
    const r = degToRad(deg);
    const cos = Math.cos(r);
    const sin = Math.sin(r);

    return {
      x: p.x * cos - p.y * sin,
      y: p.x * sin + p.y * cos
    };
  }

  function bbox(points) {
    const xs = points.map(p => p.x);
    const ys = points.map(p => p.y);

    return {
      minX: Math.min(...xs),
      maxX: Math.max(...xs),
      minY: Math.min(...ys),
      maxY: Math.max(...ys)
    };
  }

  function fitPoints(points, {
    width = VIEW.w,
    height = VIEW.h,
    marginX = 120,
    marginY = 84,
    centerX = VIEW.w / 2,
    centerY = VIEW.h / 2,
    maxScale = 2.2
  } = {}) {
    const b = bbox(points);
    const currentW = Math.max(1, b.maxX - b.minX);
    const currentH = Math.max(1, b.maxY - b.minY);
    const availableW = Math.max(120, width - marginX * 2);
    const availableH = Math.max(110, height - marginY * 2);
    const scale = Math.min(availableW / currentW, availableH / currentH, Number(maxScale));

    const midX = (b.minX + b.maxX) / 2;
    const midY = (b.minY + b.maxY) / 2;

    return points.map(p => ({
      x: centerX + (p.x - midX) * scale,
      y: centerY + (p.y - midY) * scale
    }));
  }

  function distance(a, b) {
    return Math.hypot(b.x - a.x, b.y - a.y);
  }

  function unitVector(from, to) {
    const d = distance(from, to) || 1;

    return {
      x: (to.x - from.x) / d,
      y: (to.y - from.y) / d
    };
  }

  function midpoint(a, b) {
    return {
      x: (a.x + b.x) / 2,
      y: (a.y + b.y) / 2
    };
  }

  function add(a, b) {
    return { x: a.x + b.x, y: a.y + b.y };
  }

  function scale(v, amount) {
    return { x: v.x * amount, y: v.y * amount };
  }

  function normal(a, b) {
    const u = unitVector(a, b);
    return { x: -u.y, y: u.x };
  }

  function angleOf(from, to) {
    return radToDeg(Math.atan2(to.y - from.y, to.x - from.x));
  }

  function polar(cx, cy, angleDeg, r) {
    const a = degToRad(angleDeg);

    return {
      x: cx + Math.cos(a) * r,
      y: cy + Math.sin(a) * r
    };
  }

  function smallestAngleDiff(a, b) {
    let diff = ((b - a) % 360 + 360) % 360;
    if (diff > 180) diff -= 360;
    return diff;
  }

  function arcPath(center, angle1, angle2, r) {
    let diff = smallestAngleDiff(angle1, angle2);
    const endAngle = angle1 + diff;
    const start = polar(center.x, center.y, angle1, r);
    const end = polar(center.x, center.y, endAngle, r);
    const largeArc = Math.abs(diff) > 180 ? 1 : 0;
    const sweep = diff > 0 ? 1 : 0;

    return `M ${start.x.toFixed(2)} ${start.y.toFixed(2)} A ${r} ${r} 0 ${largeArc} ${sweep} ${end.x.toFixed(2)} ${end.y.toFixed(2)}`;
  }

  function text(svg, value, x, y, cls = "trig-label") {
    if (value === undefined || value === null || value === "") return;

    const node = el("text", {
      x,
      y,
      class: cls
    });

    node.textContent = value;
    svg.appendChild(node);
  }

  function rotatedText(svg, value, x, y, angleDeg, cls = "trig-label") {
    if (value === undefined || value === null || value === "") return;

    const node = el("text", {
      x,
      y,
      class: cls,
      transform: `rotate(${angleDeg} ${x} ${y})`
    });

    node.textContent = value;
    svg.appendChild(node);
  }

  function line(svg, a, b, cls = "trig-side") {
    svg.appendChild(el("line", {
      x1: a.x,
      y1: a.y,
      x2: b.x,
      y2: b.y,
      class: cls
    }));
  }

  function polygon(svg, points, cls = "trig-fill") {
    svg.appendChild(el("polygon", {
      points: points.map(p => `${p.x},${p.y}`).join(" "),
      class: cls
    }));
  }

  function drawRightAngle(svg, A, B, C) {
    const u = unitVector(A, B);
    const v = unitVector(A, C);
    const size = Math.min(26, distance(A, B) * 0.24, distance(A, C) * 0.24);

    const p1 = add(A, scale(u, size));
    const p2 = add(add(A, scale(u, size)), scale(v, size));
    const p3 = add(A, scale(v, size));

    svg.appendChild(el("path", {
      d: `M ${p1.x} ${p1.y} L ${p2.x} ${p2.y} L ${p3.x} ${p3.y}`,
      class: "trig-right"
    }));
  }

  /* half the width and height of a label, and how far its centre has to be from a line for the whole
     label to sit clear of it (n = the unit normal of that line) */
  const FS = { "trig-label": 28, "trig-context-label": 24, "bearing-label": 24, "trig-vertex": 24, "trig-small-label": 20 };
  const halfOf = (label, cls = "trig-label") => ({ w: String(label ?? "").length * (FS[cls] || 24) * 0.25 + 2, h: (FS[cls] || 24) * 0.4 });
  const clearOf = (n, label, cls = "trig-label", gap = 10) => { const b = halfOf(label, cls); return gap + Math.abs(n.x) * b.w + Math.abs(n.y) * b.h; };

  /* along the bisector, the nearest place where the label is clear of both arms and of the arc */
  function angleLabelRadius(vertex, p1, p2, label, radius, cls = "trig-label", least = 0) {
    const a1 = angleOf(vertex, p1), d = smallestAngleDiff(a1, angleOf(vertex, p2)), mid = degToRad(a1 + d / 2), half = degToRad(Math.abs(d) / 2);
    const need = [p1, p2].map(p => { const u = unitVector(vertex, p); return clearOf({ x: -u.y, y: u.x }, label, cls, 5) / Math.sin(half); });
    const b = halfOf(label, cls), past = radius + 5 + Math.abs(Math.cos(mid)) * b.w + Math.abs(Math.sin(mid)) * b.h;
    const cap = Math.min(distance(vertex, p1), distance(vertex, p2)) * 0.68;
    return Math.max(least, past, Math.min(Math.max(...need), Math.max(cap, past)));
  }

  function drawAngleArc(svg, vertex, p1, p2, label, {
    radius = 42,
    labelRadius = null,
    cls = "trig-angle",
    labelCls = "trig-label",
    labelDx = 0,
    labelDy = 0
  } = {}) {
    labelRadius = angleLabelRadius(vertex, p1, p2, label, radius, labelCls);
    const a1 = angleOf(vertex, p1);
    const a2 = angleOf(vertex, p2);
    const d = smallestAngleDiff(a1, a2);
    const end = a1 + d;
    const mid = a1 + d / 2;
    const labelPoint = polar(vertex.x, vertex.y, mid, labelRadius);

    svg.appendChild(el("path", {
      d: arcPath(vertex, a1, end, radius),
      class: cls
    }));

    text(svg, label, labelPoint.x + labelDx, labelPoint.y + labelDy, labelCls);
  }

  function labelVertices(svg, points, labels = {}) {
    const centre = {
      x: (points.A.x + points.B.x + points.C.x) / 3,
      y: (points.A.y + points.B.y + points.C.y) / 3
    };

    Object.entries(points).forEach(([key, point]) => {
      const label = labels[key] ?? key;
      if (!label) return;

      const u = unitVector(centre, point);
      text(svg, label, point.x + u.x * 28, point.y + u.y * 28, "trig-vertex");
    });
  }

  function sideMidpointByRole(points, role, referenceVertex) {
    const roleSides = getRoleSides(referenceVertex);
    const side = roleSides[role];

    if (!side) return null;

    return {
      side,
      midpoint: midpoint(points[side[0]], points[side[1]])
    };
  }

  function sideLabelPoint(points, side, label = "", cls = "trig-label") {
    const a = points[side[0]];
    const b = points[side[1]];
    const m = midpoint(a, b);
    const centre = {
      x: (points.A.x + points.B.x + points.C.x) / 3,
      y: (points.A.y + points.B.y + points.C.y) / 3
    };

    let n = normal(a, b);
    const test = add(m, n);
    const d1 = distance(test, centre);
    const d0 = distance(m, centre);

    if (d1 < d0) n = scale(n, -1);

    return add(m, scale(n, clearOf(n, label, cls)));
  }

  function getRoleSides(referenceVertex = "B") {
    if (referenceVertex === "C") {
      return {
        hypotenuse: ["B", "C"],
        adjacent: ["A", "C"],
        opposite: ["A", "B"]
      };
    }

    return {
      hypotenuse: ["B", "C"],
      adjacent: ["A", "B"],
      opposite: ["A", "C"]
    };
  }

  function buildTrianglePoints(config = {}) {
    const angle = Math.max(8, Math.min(82, Number(config.angle ?? 38)));
    const hypotenuse = Number(config.hypotenusePx ?? 310);
    const referenceVertex = config.referenceVertex === "C" ? "C" : "B";

    let legAB;
    let legAC;

    // Right angle is at A. If the marked angle is at B, AB is adjacent
    // and AC is opposite. If the marked angle is at C, AC is adjacent
    // and AB is opposite. This keeps the drawn angle approximately to scale.
    if (referenceVertex === "C") {
      legAB = hypotenuse * Math.sin(degToRad(angle));
      legAC = hypotenuse * Math.cos(degToRad(angle));
    } else {
      legAB = hypotenuse * Math.cos(degToRad(angle));
      legAC = hypotenuse * Math.sin(degToRad(angle));
    }

    const base = {
      A: { x: 0, y: 0 },
      B: { x: legAB, y: 0 },
      C: { x: 0, y: -legAC }
    };

    const rotation = Number(config.rotation ?? 0);
    const rotated = {
      A: rotatePoint(base.A, rotation),
      B: rotatePoint(base.B, rotation),
      C: rotatePoint(base.C, rotation)
    };

    const fitted = fitPoints([rotated.A, rotated.B, rotated.C], {
      marginX: Number(config.marginX ?? 100),
      marginY: Number(config.marginY ?? 62),
      centerX: Number(config.centerX ?? VIEW.w / 2),
      centerY: Number(config.centerY ?? VIEW.h / 2)
    });

    return {
      A: fitted[0],
      B: fitted[1],
      C: fitted[2]
    };
  }

  function renderRightTriangle(target, config = {}) {
    const svg = makeSvg("right-angled triangle");
    const points = buildTrianglePoints(config);
    const referenceVertex = config.referenceVertex === "C" ? "C" : "B";
    const otherVertex = referenceVertex === "B" ? "C" : "B";
    const angleLabel = config.angleLabel || (config.angle ? `${config.angle}°` : "θ");
    const vertexLabels = config.vertexLabels || { A: "A", B: "B", C: "C" };

    polygon(svg, [points.A, points.B, points.C]);
    line(svg, points.A, points.B);
    line(svg, points.B, points.C);
    line(svg, points.C, points.A);
    drawRightAngle(svg, points.A, points.B, points.C);

    if (config.showAngle !== false) {
      drawAngleArc(
        svg,
        points[referenceVertex],
        points.A,
        points[otherVertex],
        angleLabel,
        {
          radius: Number(config.angleRadius ?? 31),
          labelRadius: Number(config.angleLabelRadius ?? 50)
        }
      );
    }

    if (config.showVertices !== false) {
      labelVertices(svg, points, vertexLabels);
    }

    const sideLabels = config.sideLabels || {};
    const roleSides = getRoleSides(referenceVertex);

    Object.entries(sideLabels).forEach(([role, value]) => {
      const side = roleSides[role];

      if (!side) return;

      const point = sideLabelPoint(points, side, value);
      text(svg, value, point.x, point.y, "trig-label");
    });

    if (config.caption) {
      text(svg, config.caption, VIEW.w / 2, VIEW.h - 26, "trig-caption");
    }

    target.innerHTML = "";
    target.appendChild(svg);
  }

  function triangleGroup(svg, {
    x = 0,
    y = 0,
    scaleFactor = 1,
    angle = 35,
    labels = {},
    title = ""
  } = {}) {
    const hyp = 220 * scaleFactor;
    const adj = hyp * Math.cos(degToRad(angle));
    const opp = hyp * Math.sin(degToRad(angle));

    const A = { x, y };
    const B = { x: x + adj, y };
    const C = { x, y: y - opp };
    const points = { A, B, C };

    polygon(svg, [A, B, C]);
    line(svg, A, B);
    line(svg, B, C);
    line(svg, C, A);
    drawRightAngle(svg, A, B, C);
    drawAngleArc(svg, B, A, C, `${angle}°`, {
      radius: 26 * scaleFactor,
      cls: "trig-angle secondary",
      labelCls: "trig-small-label"
    });

    const roleSides = getRoleSides("B");

    Object.entries(labels).forEach(([role, value]) => {
      const side = roleSides[role];
      const p = sideLabelPoint(points, side, value, "trig-small-label");
      text(svg, value, p.x, p.y, "trig-small-label");
    });

    if (title) {
      text(svg, title, x + adj / 2, y + 42, "trig-caption");
    }
  }

  function renderSimilarRightTriangles(target, config = {}) {
    const svg = makeSvg("similar right-angled triangles");
    const angle = Number(config.angle ?? 35);
    const small = config.small || {};
    const large = config.large || {};

    triangleGroup(svg, {
      x: 100,
      y: 290,
      scaleFactor: 0.8,
      angle,
      labels: small.labels || {},
      title: small.title || "Triangle A"
    });

    triangleGroup(svg, {
      x: 360,
      y: 310,
      scaleFactor: 1.15,
      angle,
      labels: large.labels || {},
      title: large.title || "Triangle B"
    });

    if (config.caption) {
      text(svg, config.caption, VIEW.w / 2, 42, "trig-caption");
    }

    target.innerHTML = "";
    target.appendChild(svg);
  }


  function drawSegmentLabel(svg, a, b, label, {
    dx = 0,
    dy = 0,
    cls = "trig-label",
    t = 0.5,
    normalOffset = 0
  } = {}) {
    if (!label) return;
    const m = {
      x: a.x + (b.x - a.x) * t,
      y: a.y + (b.y - a.y) * t
    };
    const u = unitVector(a, b);
    const n = { x: -u.y, y: u.x };
    text(svg, label, m.x + dx + n.x * normalOffset, m.y + dy + n.y * normalOffset, cls);
  }

  function drawTree(svg, base, top) {
    const trunkWidth = 16;
    svg.appendChild(el("rect", {
      x: base.x - trunkWidth / 2,
      y: top.y + 42,
      width: trunkWidth,
      height: Math.max(40, base.y - top.y - 42),
      rx: 4,
      class: "trig-context-fill"
    }));

    [
      { x: top.x, y: top.y + 35, r: 35 },
      { x: top.x - 28, y: top.y + 58, r: 30 },
      { x: top.x + 28, y: top.y + 58, r: 30 },
      { x: top.x, y: top.y + 70, r: 34 }
    ].forEach(c => {
      svg.appendChild(el("circle", {
        cx: c.x,
        cy: c.y,
        r: c.r,
        class: "trig-context-soft"
      }));
    });
  }

  function drawBuilding(svg, base, top) {
    const w = 86;
    svg.appendChild(el("rect", {
      x: base.x - w / 2,
      y: top.y,
      width: w,
      height: base.y - top.y,
      rx: 3,
      class: "trig-context-fill"
    }));

    for (let row = 0; row < 4; row++) {
      for (let col = 0; col < 2; col++) {
        const wy = top.y + 24 + row * 38;
        if (wy > base.y - 24) continue;
        svg.appendChild(el("rect", {
          x: base.x - 28 + col * 34,
          y: wy,
          width: 17,
          height: 18,
          rx: 2,
          fill: "#fff",
          stroke: "#111827",
          "stroke-width": 1.5
        }));
      }
    }
  }

  function drawLadder(svg, foot, top, wallBase) {
    line(svg, wallBase, top, "trig-context-stroke");

    const u = unitVector(foot, top);
    const n = { x: -u.y, y: u.x };
    const halfWidth = 8;
    const rail1Start = add(foot, scale(n, halfWidth));
    const rail1End = add(top, scale(n, halfWidth));
    const rail2Start = add(foot, scale(n, -halfWidth));
    const rail2End = add(top, scale(n, -halfWidth));

    line(svg, rail1Start, rail1End, "trig-context-stroke");
    line(svg, rail2Start, rail2End, "trig-context-stroke");

    for (let i = 1; i <= 6; i++) {
      const t = i / 7;
      const centre = {
        x: foot.x + (top.x - foot.x) * t,
        y: foot.y + (top.y - foot.y) * t
      };
      line(svg, add(centre, scale(n, halfWidth + 1)), add(centre, scale(n, -(halfWidth + 1))), "trig-context-stroke");
    }
  }

  function drawLighthouse(svg, base, top) {
    const h = base.y - top.y;
    const p = [
      { x: base.x - 35, y: base.y },
      { x: base.x + 35, y: base.y },
      { x: top.x + 18, y: top.y + 34 },
      { x: top.x - 18, y: top.y + 34 }
    ];

    svg.appendChild(el("polygon", {
      points: p.map(pt => `${pt.x},${pt.y}`).join(" "),
      class: "trig-context-fill"
    }));

    svg.appendChild(el("rect", {
      x: top.x - 28,
      y: top.y + 4,
      width: 56,
      height: 30,
      rx: 4,
      class: "trig-context-fill"
    }));

    line(svg, { x: top.x - 45, y: top.y + 20 }, { x: top.x - 85, y: top.y + 4 }, "trig-light");
    line(svg, { x: top.x - 45, y: top.y + 20 }, { x: top.x - 86, y: top.y + 36 }, "trig-light");
  }

  function drawCliff(svg, base, top) {
    svg.appendChild(el("path", {
      d: `M ${top.x} ${top.y} L ${base.x} ${base.y} L ${base.x - 104} ${base.y} L ${base.x - 104} ${top.y + 6} Q ${top.x - 60} ${top.y - 5} ${top.x} ${top.y} Z`,
      fill: "#e7e5e4",
      stroke: "#111827",
      "stroke-width": 3,
      "stroke-linejoin": "round"
    }));
  }

  function drawBoat(svg, point) {
    svg.appendChild(el("path", {
      d: `M ${point.x - 42} ${point.y - 10} L ${point.x + 42} ${point.y - 10} L ${point.x + 24} ${point.y + 10} L ${point.x - 24} ${point.y + 10} Z`,
      class: "trig-context-fill"
    }));

    line(svg, { x: point.x, y: point.y - 10 }, { x: point.x, y: point.y - 62 }, "trig-context-stroke");
    svg.appendChild(el("path", {
      d: `M ${point.x} ${point.y - 58} L ${point.x + 36} ${point.y - 24} L ${point.x} ${point.y - 24} Z`,
      fill: "#f8fafc",
      stroke: "#111827",
      "stroke-width": 3,
      "stroke-linejoin": "round"
    }));
  }

  function drawObserver(svg, point) {
    svg.appendChild(el("circle", {
      cx: point.x,
      cy: point.y - 28,
      r: 10,
      fill: "#111827"
    }));
    line(svg, { x: point.x, y: point.y - 18 }, { x: point.x, y: point.y + 18 }, "trig-context-stroke");
    line(svg, { x: point.x, y: point.y - 2 }, { x: point.x - 20, y: point.y + 14 }, "trig-context-stroke");
    line(svg, { x: point.x, y: point.y - 2 }, { x: point.x + 20, y: point.y + 14 }, "trig-context-stroke");
  }

  function drawWater(svg, y, startX = 70, endX = 650, gap = 20) {
    line(svg, { x: startX, y }, { x: endX, y }, "trig-ground");
    for (let i = 0; i < 3; i++) {
      const yy = y + gap + i * 14, a = startX + 24 + i * 18, b = endX - 24 - i * 10, n = Math.max(2, Math.round((b - a) / 74)), s = (b - a) / n;
      svg.appendChild(el("path", { d: `M ${a} ${yy}` + Array.from({ length: n }, () => ` q ${s / 4} -7 ${s / 2} 0 t ${s / 2} 0`).join(""), class: "trig-water" }));
    }
  }

  function renderPracticalTrig(target, config = {}) {
    const svg = makeSvg("practical trigonometry diagram");
    const context = String(config.context || "tree");
    const angle = Math.max(10, Math.min(80, Number(config.angle ?? 35)));
    const angleLabel = config.angleLabel || `${angle}°`;
    const isDepression = config.angleType === "depression" || (config.angleType == null && ["cliff", "boat"].includes(context));
    const groundY = 330;

    if (isDepression) {
      /* to scale: the drop and the distance across fit the angle */
      const across = Math.max(120, Math.min(400, 230 / Math.tan(degToRad(angle)))), drop = Math.min(across * Math.tan(degToRad(angle)), 270);
      const top = { x: 190, y: groundY - drop };
      const foot = { x: 190, y: groundY };
      const targetPoint = { x: foot.x + across, y: groundY };
      const horizon = { x: Math.max(targetPoint.x, top.x + 190), y: top.y };

      drawWater(svg, groundY, foot.x, targetPoint.x + 70);

      if (context === "lighthouse") {
        drawLighthouse(svg, foot, top);
      } else {
        drawCliff(svg, foot, top);
      }

      drawBoat(svg, targetPoint);
      line(svg, top, horizon, "trig-horizon");
      line(svg, top, targetPoint, "trig-side");
      line(svg, foot, targetPoint, "trig-guide");
      drawRightAngle(svg, foot, top, targetPoint);
      drawAngleArc(svg, top, horizon, targetPoint, angleLabel, {
        radius: 42,
        labelRadius: 72
      });

      drawSegmentLabel(svg, foot, targetPoint, config.adjacentLabel, { dy: -20 });
      drawSegmentLabel(svg, top, foot, config.oppositeLabel, { dx: context === "lighthouse" ? -52 - halfOf(config.oppositeLabel).w : -48 });
      drawSegmentLabel(svg, top, targetPoint, config.hypotenuseLabel, { dx: 22, dy: -20 });

      if (config.caption) {
        text(svg, config.caption, VIEW.w / 2, VIEW.h - 24, "trig-caption");
      }

      target.innerHTML = "";
      target.appendChild(svg);
      return;
    }

    const observer = { x: 120, y: groundY };
    let h = 210;
    let dx = h / Math.tan(degToRad(angle));

    if (dx > 420) {
      dx = 420;
      h = dx * Math.tan(degToRad(angle));
    }

    if (dx < 110) {
      dx = 110;
      h = dx * Math.tan(degToRad(angle));
    }

    h = Math.min(h, 300);

    const base = { x: observer.x + dx, y: groundY };
    const top = { x: base.x, y: groundY - h };
    const drawWaterScene = context === "lighthouse" || context === "cliff";

    if (drawWaterScene) {
      drawWater(svg, groundY, 40, Math.max(520, base.x + 120), config.adjacentLabel ? 52 : 20);
    } else {
      line(svg, { x: 70, y: groundY }, { x: 650, y: groundY }, "trig-ground");
    }

    if (context === "tree") {
      drawTree(svg, base, top);
    } else if (context === "building") {
      drawBuilding(svg, base, top);
    } else if (context === "ladder") {
      drawLadder(svg, observer, top, base);
    } else if (context === "ramp") {
      svg.appendChild(el("polygon", {
        points: `${observer.x},${groundY} ${base.x},${groundY} ${top.x},${top.y}`,
        fill: "#f1f5f9",
        stroke: "#111827",
        "stroke-width": 3,
        "stroke-linejoin": "round"
      }));
    } else if (context === "cliff") {
      svg.appendChild(el("path", { d: `M ${top.x} ${top.y} L ${base.x} ${base.y} L ${base.x + 104} ${base.y} L ${base.x + 104} ${top.y + 6} Q ${top.x + 60} ${top.y - 5} ${top.x} ${top.y} Z`, fill: "#e7e5e4", stroke: "#111827", "stroke-width": 3, "stroke-linejoin": "round" }));
      drawBoat(svg, { x: observer.x - 34, y: groundY });
    } else if (context === "lighthouse") {
      drawLighthouse(svg, base, top);
      drawBoat(svg, { x: observer.x - 34, y: groundY });          // the angle is at its bow
    } else {
      drawBuilding(svg, base, top);
    }

    const suppressObserver = ["ramp", "ladder", "lighthouse", "cliff"].includes(context);
    if (!suppressObserver) {
      drawObserver(svg, observer);
      line(svg, base, top, "trig-guide");
    }

    line(svg, observer, base, "trig-side");
    line(svg, observer, top, "trig-side");
    drawRightAngle(svg, base, observer, top);
    drawAngleArc(svg, observer, base, top, angleLabel, {
      radius: 42,
      labelRadius: 72
    });

    drawSegmentLabel(svg, observer, base, config.adjacentLabel, { dy: 32 });
    const wide = { tree: 60, building: 44, lighthouse: 36, ladder: 4, cliff: 14 }[context] ?? 6;
    drawSegmentLabel(svg, base, top, config.oppositeLabel, { dx: wide + 12 + halfOf(config.oppositeLabel).w });

    if (context === "ramp" && config.hypotenuseLabel) {
      const m = midpoint(observer, top);
      const ang = angleOf(observer, top);
      rotatedText(svg, config.hypotenuseLabel, m.x - 12, m.y - 20, ang, "trig-context-label");
    } else {
      if (config.hypotenuseLabel) { const u = unitVector(observer, top), n = { x: u.y, y: -u.x }; drawSegmentLabel(svg, observer, top, config.hypotenuseLabel, { normalOffset: -clearOf(n, config.hypotenuseLabel, "trig-label", 18) }); }
    }

    if (config.caption) {
      text(svg, config.caption, VIEW.w / 2, VIEW.h - 24, "trig-caption");
    }

    target.innerHTML = "";
    target.appendChild(svg);
  }


  function bearingToPoint(origin, bearingDeg, length) {
    const a = degToRad(bearingDeg);
    return {
      x: origin.x + Math.sin(a) * length,
      y: origin.y - Math.cos(a) * length
    };
  }

  function normaliseBearing(value) {
    return ((Number(value) % 360) + 360) % 360;
  }

  function bearingToScreenAngle(bearingDeg) {
    return normaliseBearing(bearingDeg) - 90;
  }

  function formatBearingLabel(value) {
    const bearing = Math.round(normaliseBearing(value));
    return `${String(bearing).padStart(3, "0")}°`;
  }

  function shortestBearingDiff(startBearing, endBearing) {
    let diff = normaliseBearing(endBearing) - normaliseBearing(startBearing);
    diff = ((diff + 540) % 360) - 180;
    return diff;
  }

  function bearingArcPathBetween(center, startBearing, endBearing, radius, preferClockwise = null) {
    let diff = preferClockwise === true
      ? (normaliseBearing(endBearing) - normaliseBearing(startBearing) + 360) % 360
      : preferClockwise === false
        ? -((normaliseBearing(startBearing) - normaliseBearing(endBearing) + 360) % 360)
        : shortestBearingDiff(startBearing, endBearing);

    if (Math.abs(diff) < 0.001) diff = 360;

    const startAngle = bearingToScreenAngle(startBearing);
    const endAngle = startAngle + diff;
    const start = polar(center.x, center.y, startAngle, radius);
    const end = polar(center.x, center.y, endAngle, radius);
    const largeArc = Math.abs(diff) > 180 ? 1 : 0;
    const sweep = diff > 0 ? 1 : 0;

    return `M ${start.x.toFixed(2)} ${start.y.toFixed(2)} A ${radius} ${radius} 0 ${largeArc} ${sweep} ${end.x.toFixed(2)} ${end.y.toFixed(2)}`;
  }

  function drawArrowHead(svg, tip, angleDeg, size = 13, cls = "bearing-ray") {
    const left = polar(tip.x, tip.y, angleDeg + 150, size);
    const right = polar(tip.x, tip.y, angleDeg - 150, size);

    svg.appendChild(el("path", {
      d: `M ${left.x} ${left.y} L ${tip.x} ${tip.y} L ${right.x} ${right.y}`,
      class: cls
    }));
  }

  function drawDoubleArrow(svg, a, b, label, {
    cls = "bearing-north",
    labelCls = "trig-label",
    labelDx = 0,
    labelDy = 0,
    arrowSize = 10
  } = {}) {
    line(svg, a, b, cls);
    drawArrowHead(svg, a, angleOf(b, a), arrowSize, cls);
    drawArrowHead(svg, b, angleOf(a, b), arrowSize, cls);
    if (label) {
      text(svg, label, (a.x + b.x) / 2 + labelDx, (a.y + b.y) / 2 + labelDy, labelCls);
    }
  }

  function drawNorthArrow(svg, origin, length = 105, label = "N") {
    const top = { x: origin.x, y: origin.y - length };
    line(svg, origin, top, "bearing-north");
    drawArrowHead(svg, top, -90, 12, "bearing-north");
    text(svg, label, top.x, top.y - 20, "bearing-label");
  }

  function drawBearingAxes(svg, origin, radius = 118, options = {}) {
    const showAllLabels = options.showAllLabels !== false;
    const dot = options.dot !== false;

    const n = bearingToPoint(origin, 0, radius);
    const e = bearingToPoint(origin, 90, radius);
    const s = bearingToPoint(origin, 180, radius);
    const w = bearingToPoint(origin, 270, radius);

    line(svg, origin, n, "bearing-north");
    line(svg, origin, e, "bearing-north");
    line(svg, origin, s, "bearing-north");
    line(svg, origin, w, "bearing-north");
    drawArrowHead(svg, n, -90, 12, "bearing-north");
    drawArrowHead(svg, e, 0, 12, "bearing-north");
    drawArrowHead(svg, s, 90, 12, "bearing-north");
    drawArrowHead(svg, w, 180, 12, "bearing-north");

    if (showAllLabels) {
      text(svg, "N", n.x, n.y - 22, "bearing-label");
      text(svg, "E", e.x + 23, e.y, "bearing-label");
      text(svg, "S", s.x, s.y + 24, "bearing-label");
      text(svg, "W", w.x - 24, w.y, "bearing-label");
    } else {
      text(svg, "N", n.x, n.y - 22, "bearing-label");
    }

    if (dot) {
      svg.appendChild(el("circle", { cx: origin.x, cy: origin.y, r: 6, class: "bearing-point" }));
    }
  }

  function compassReferenceForBearing(bearing) {
    const b = normaliseBearing(bearing);
    if (b > 0 && b < 90) return { start: 0, angle: b, text: `N ${Math.round(b)}° E` };
    if (b > 90 && b < 180) return { start: 180, angle: 180 - b, text: `S ${Math.round(180 - b)}° E` };
    if (b > 180 && b < 270) return { start: 180, angle: b - 180, text: `S ${Math.round(b - 180)}° W` };
    if (b > 270 && b < 360) return { start: 0, angle: 360 - b, text: `N ${Math.round(360 - b)}° W` };
    return { start: b, angle: 0, text: formatBearingLabel(b) };
  }

  function drawBearingAngle(svg, origin, startBearing, endBearing, label, radius = 58, options = {}) {
    const preferClockwise = options.preferClockwise ?? null;
    svg.appendChild(el("path", {
      d: bearingArcPathBetween(origin, startBearing, endBearing, radius, preferClockwise),
      class: options.cls || "bearing-arc"
    }));

    const diff = preferClockwise === true
      ? (normaliseBearing(endBearing) - normaliseBearing(startBearing) + 360) % 360
      : preferClockwise === false
        ? -((normaliseBearing(startBearing) - normaliseBearing(endBearing) + 360) % 360)
        : shortestBearingDiff(startBearing, endBearing);

    /* a wide sweep crosses an axis line, so its label goes in the middle of one of the quarters it covers */
    let midBearing = normaliseBearing(startBearing + diff / 2);
    if (diff > 90) { const q = [45, 135, 225, 315].filter(b => b > 18 && b < diff - 18).sort((a, b) => Math.abs(a - diff / 2) - Math.abs(b - diff / 2)); if (q.length) midBearing = normaliseBearing(startBearing + q[0]); }
    const u = unitVector(origin, bearingToPoint(origin, midBearing, 1)), b = halfOf(label, "bearing-label");
    const r = Math.abs(diff) < 90 ? angleLabelRadius(origin, bearingToPoint(origin, startBearing, 190), bearingToPoint(origin, endBearing, 190), label, radius, "bearing-label") : radius + 6 + Math.abs(u.x) * b.w + Math.abs(u.y) * b.h;
    text(svg, label, origin.x + u.x * r, origin.y + u.y * r, "bearing-label");
  }

  function drawBearingRay(svg, origin, bearing, length, cls = "bearing-ray") {
    const endpoint = bearingToPoint(origin, bearing, length);
    line(svg, origin, endpoint, cls);
    drawArrowHead(svg, endpoint, bearingToScreenAngle(bearing), 13, cls);
    return endpoint;
  }

  /* the origin's letter goes in a quarter that has neither the ray nor (for a true bearing) the arc in it */
  function originLabel(svg, origin, bearing, label, swept) {
    const spots = [[225, -22, 24], [315, -22, -24], [135, 22, 24], [45, 22, -24]], b = normaliseBearing(bearing);
    const free = spots.find(([q]) => Math.abs(shortestBearingDiff(q, b)) > 46 && !(swept && q < b)) || spots.find(([q]) => Math.abs(shortestBearingDiff(q, b)) > 46) || spots[0];
    text(svg, label, origin.x + free[1], origin.y + free[2], "bearing-label");
  }

  function renderBearingDiagram(target, config = {}) {
    const svg = makeSvg("bearing diagram");
    const origin = { x: Number(config.originX ?? VIEW.w / 2), y: Number(config.originY ?? VIEW.h / 2 + 25) };
    const bearing = normaliseBearing(config.bearing ?? 65);
    const rayLength = Number(config.rayLength ?? 175);
    const endpoint = bearingToPoint(origin, bearing, rayLength);
    const mode = String(config.mode || "true");
    const axisRadius = Number(config.axisRadius ?? 118);
    const label = config.bearingLabel ?? (config.showBearingValue ? formatBearingLabel(bearing) : "?");

    drawBearingAxes(svg, origin, axisRadius, { showAllLabels: config.showCardinalLabels !== false });
    line(svg, origin, endpoint, "bearing-ray");
    drawArrowHead(svg, endpoint, bearingToScreenAngle(bearing), 13, "bearing-ray");
    svg.appendChild(el("circle", { cx: endpoint.x, cy: endpoint.y, r: 6, class: "bearing-point" }));

    originLabel(svg, origin, bearing, config.pointLabel || "O", config.referenceBearing == null && mode === "true");
    { const u = unitVector(origin, endpoint); text(svg, config.targetLabel || "A", endpoint.x + u.x * 24, endpoint.y + u.y * 24, "bearing-label"); }

    let startBearing = Number(config.referenceBearing ?? 0);
    let arcLabel = label;
    let preferClockwise = null;

    if (mode === "compass" && config.referenceBearing == null) {
      const ref = compassReferenceForBearing(bearing);
      startBearing = ref.start;
      arcLabel = config.bearingLabel ?? `${Math.round(ref.angle)}°`;
    }

    if (mode === "true" && config.referenceBearing == null) {
      startBearing = 0;
      preferClockwise = true;
    }

    if (config.referenceBearing != null && config.angleLabel != null) {
      arcLabel = config.angleLabel;
    }

    drawBearingAngle(svg, origin, startBearing, bearing, arcLabel, Number(config.arcRadius ?? 58), { preferClockwise });

    if (config.distanceLabel) {
      drawSegmentLabel(svg, origin, endpoint, config.distanceLabel, { dx: 0, dy: -22, cls: "trig-label" });
    }

    if (config.caption) {
      text(svg, config.caption, VIEW.w / 2, VIEW.h - 24, "trig-caption");
    }

    target.innerHTML = "";
    target.appendChild(svg);
  }

  function renderBearingTriangle(target, config = {}) {
    const svg = makeSvg("bearing right-triangle diagram");
    const origin = { x: Number(config.originX ?? VIEW.w / 2), y: Number(config.originY ?? VIEW.h / 2 + 28) };
    const bearing = normaliseBearing(config.bearing ?? 45);
    const rayLength = Number(config.hypotenusePx ?? 160);
    const endpoint = bearingToPoint(origin, bearing, rayLength);
    const arcRadius = Number(config.arcRadius ?? 50);
    const xFoot = { x: endpoint.x, y: origin.y };

    drawBearingAxes(svg, origin, Number(config.axisRadius ?? 158), { showAllLabels: true });
    line(svg, origin, endpoint, "bearing-ray");
    drawArrowHead(svg, endpoint, bearingToScreenAngle(bearing), 13, "bearing-ray");
    svg.appendChild(el("circle", { cx: endpoint.x, cy: endpoint.y, r: 6, class: "bearing-point" }));

    if (config.showProjections !== false) {
      line(svg, endpoint, xFoot, "bearing-guide");

      if (Math.abs(endpoint.x - origin.x) > 20 && Math.abs(endpoint.y - origin.y) > 20) {
        const corner = { x: endpoint.x, y: origin.y };
        drawRightAngle(svg, corner, origin, endpoint);
      }
    }

    const angleLabel = config.angleLabel || formatBearingLabel(bearing);
    drawBearingAngle(svg, origin, 0, bearing, angleLabel, arcRadius, {
      preferClockwise: true,
      labelOffset: Number(config.angleLabelOffset ?? 12),
      labelDx: Number(config.angleLabelDx ?? 0),
      labelDy: Number(config.angleLabelDy ?? 0)
    });

    /* the length goes on the side of the ray with more room before the next axis line */
    const hypLabel = config.hypotenuseLabel || config.distanceLabel;
    if (hypLabel) {
      const u = unitVector(origin, endpoint), past = bearing % 90; let n = { x: -u.y, y: u.x };                  // clockwise of the ray
      const toFoot = n.x * (xFoot.x - endpoint.x) + n.y * (xFoot.y - endpoint.y) > 0;                          // with the right triangle drawn, the other side of the ray from it
      if (config.showProjections !== false ? toFoot : past > 45) n = { x: -n.x, y: -n.y };
      const d = clearOf(n, hypLabel, "trig-context-label", 8), t = 0.78;
      text(svg, hypLabel, origin.x + (endpoint.x - origin.x) * t + n.x * d, origin.y + (endpoint.y - origin.y) * t + n.y * d, "trig-context-label");
    }

    if (config.eastLabel || config.westLabel || config.horizontalLabel) {
      const horizontalLabel = config.eastLabel || config.westLabel || config.horizontalLabel;
      drawSegmentLabel(svg, origin, { x: endpoint.x, y: origin.y }, horizontalLabel, { dy: endpoint.y < origin.y ? 24 : -22, cls: "trig-context-label", t: 0.55 });
    }

    if (config.northLabel || config.southLabel || config.verticalLabel) {
      const verticalLabel = config.northLabel || config.southLabel || config.verticalLabel;
      drawSegmentLabel(svg, { x: endpoint.x, y: origin.y }, endpoint, verticalLabel, { dx: (endpoint.x >= origin.x ? 1 : -1) * (12 + halfOf(verticalLabel, "trig-context-label").w), cls: "trig-context-label" });
    }

    originLabel(svg, origin, bearing, config.pointLabel || "A", true);
    { const u = unitVector(origin, endpoint); text(svg, config.targetLabel || "B", endpoint.x + u.x * 24, endpoint.y + u.y * 24, "bearing-label"); }

    if (config.caption) {
      text(svg, config.caption, VIEW.w / 2, VIEW.h - 24, "trig-caption");
    }

    target.innerHTML = "";
    target.appendChild(svg);
  }


  function renderNonRightTriangleC(target, config = {}) {
    const svg = makeSvg(config.ariaLabel || "non-right triangle trigonometry diagram");

    const raw = config.vertices || {
      A: { x: 0, y: -150 },
      B: { x: -150, y: 110 },
      C: { x: 180, y: 115 }
    };

    const labels = config.vertexLabels || { A: "A", B: "B", C: "C" };
    const sourcePoints = [
      { key: "A", ...raw.A },
      { key: "B", ...raw.B },
      { key: "C", ...raw.C }
    ];

    const fitted = fitPoints(sourcePoints, {
      marginX: Number(config.marginX ?? 96),
      marginY: Number(config.marginY ?? 70),
      centerX: Number(config.centerX ?? VIEW.w / 2),
      centerY: Number(config.centerY ?? VIEW.h / 2),
      // Stage 5 Trigonometry C uses real side lengths such as 6, 11 and 17.
      // These are data values, not SVG coordinates, so allow the triangle to
      // scale up to fill the diagram panel instead of being capped at 2.2x.
      maxScale: Number(config.maxScale ?? 28)
    });

    const P = {
      A: fitted[0],
      B: fitted[1],
      C: fitted[2]
    };

    const centroid = {
      x: (P.A.x + P.B.x + P.C.x) / 3,
      y: (P.A.y + P.B.y + P.C.y) / 3
    };

    function outwardLabel(a, b, label, opts = {}) {
      if (!label) return;
      const m = midpoint(a, b);
      const u = unitVector(a, b);
      let n = { x: -u.y, y: u.x };
      const away = { x: m.x - centroid.x, y: m.y - centroid.y };
      if (n.x * away.x + n.y * away.y < 0) n = { x: -n.x, y: -n.y };

      const off = clearOf(n, label, opts.cls || "trig-label", 12);
      text(svg, label, m.x + n.x * off, m.y + n.y * off, opts.cls || "trig-label");
    }

    polygon(svg, [P.A, P.B, P.C], config.fillClass || "trig-fill");

    if (config.showDashedAltitude) {
      const foot = config.altitudeFoot === "BC"
        ? { x: P.A.x, y: P.B.y }
        : { x: P.A.x, y: P.C.y };
      line(svg, P.A, foot, "trig-guide");
    }

    const sideLabels = config.sideLabels || {};
    outwardLabel(P.B, P.C, sideLabels.a || sideLabels.BC || sideLabels.CB, config.sideLabelOptions?.a || {});
    outwardLabel(P.A, P.C, sideLabels.b || sideLabels.AC || sideLabels.CA, config.sideLabelOptions?.b || {});
    outwardLabel(P.A, P.B, sideLabels.c || sideLabels.AB || sideLabels.BA, config.sideLabelOptions?.c || {});

    const angleLabels = config.angleLabels || {};
    if (angleLabels.A) drawAngleArc(svg, P.A, P.B, P.C, angleLabels.A, { radius: Number(config.angleRadiusA ?? 42), labelRadius: Number(config.angleLabelRadiusA ?? 70) });
    if (angleLabels.B) drawAngleArc(svg, P.B, P.A, P.C, angleLabels.B, { radius: Number(config.angleRadiusB ?? 42), labelRadius: Number(config.angleLabelRadiusB ?? 70) });
    if (angleLabels.C) drawAngleArc(svg, P.C, P.A, P.B, angleLabels.C, { radius: Number(config.angleRadiusC ?? 42), labelRadius: Number(config.angleLabelRadiusC ?? 70) });

    const vertexOffsets = config.vertexOffsets || {
      A: { dx: 0, dy: -26 },
      B: { dx: -24, dy: 24 },
      C: { dx: 24, dy: 24 }
    };

    ["A", "B", "C"].forEach(key => {
      const offset = vertexOffsets[key] || { dx: 0, dy: 0 };
      text(svg, labels[key] || key, P[key].x + Number(offset.dx || 0), P[key].y + Number(offset.dy || 0), "trig-vertex");
    });

    if (config.caption) {
      text(svg, config.caption, VIEW.w / 2, VIEW.h - 28, "trig-caption");
    }

    target.innerHTML = "";
    target.appendChild(svg);
  }

  function renderBlankDiagramSpace(target, config = {}) {
    const svg = makeSvg(config.ariaLabel || "blank diagram space");

    // Student-drawn diagram spaces need to behave differently from generated
    // diagrams: they should use the full question width, have a plain white
    // drawing area, and be tall enough for pencil-and-paper sketches.
    const isLarge = config.size === "large";
    const wrapper = target.closest?.(".question-diagram") || target;

    if (config.fullWidth !== false) {
      wrapper.style.maxWidth = config.maxWidth || "none";
      wrapper.style.width = config.wrapperWidth || "100%";
      wrapper.style.marginLeft = config.marginLeft || "0";
      wrapper.style.marginRight = config.marginRight || "0";
      wrapper.style.marginTop = config.marginTop || "5mm";
      wrapper.style.marginBottom = config.marginBottom || "6mm";
      wrapper.style.alignItems = "stretch";
      wrapper.style.justifyContent = "stretch";
      wrapper.style.minHeight = config.wrapperMinHeight || (isLarge ? "98mm" : "84mm");
    }

    target.style.width = "100%";

    // Near-full viewBox dimensions so the drawn box aligns visually with the
    // prompt/answer-space margins instead of sitting as a small centred box.
    const x = Number(config.x ?? 6);
    const y = Number(config.y ?? 12);
    const w = Number(config.w ?? (VIEW.w - 12));
    const h = Number(config.h ?? (isLarge ? 350 : 300));

    svg.appendChild(el("rect", {
      x,
      y,
      width: w,
      height: h,
      rx: 3,
      fill: "#ffffff",
      stroke: config.showBorder === false ? "none" : (config.stroke || "#111827"),
      "stroke-width": config.showBorder === false ? 0 : Number(config.strokeWidth ?? 2.4)
    }));

    if (config.caption) {
      const captionY = Math.min(VIEW.h - 18, y + h + 36);
      text(svg, config.caption, VIEW.w / 2, captionY, "trig-caption");
    }

    target.innerHTML = "";
    target.appendChild(svg);
  }

  function renderRectangularPrism3dC(target, config = {}) {
    const svg = makeSvg(config.ariaLabel || "rectangular prism with a diagonal of its base and a diagonal through it");
    const num = (s, d) => { const v = parseFloat(s); return Number.isFinite(v) ? v : d; }, l = num(config.lengthLabel, 12), w = num(config.widthLabel, 7), h = num(config.heightLabel, 6);
    const dx = w * 0.56, dy = w * 0.36, k = Math.min(430 / (l + dx), 250 / (h + dy)), X0 = VIEW.w / 2 - (l + dx) * k / 2, Y0 = VIEW.h / 2 + (h + dy) * k / 2, at = (x, y) => ({ x: X0 + x * k, y: Y0 - y * k });
    const P = { A: at(0, 0), B: at(l, 0), C: at(l + dx, dy), D: at(dx, dy), E: at(0, h), F: at(l, h), G: at(l + dx, h + dy), H: at(dx, h + dy) };
    /* [the diagonal through the solid, the diagonal of the base, the corner that is straight above the base one] */
    const [s, f, up] = { "A-G": ["AG", "AC", "CG"], "B-H": ["BH", "BD", "DH"], "C-E": ["CE", "CA", "AE"], "D-F": ["DF", "DB", "BF"] }[config.diagonalVariant] || ["AG", "AC", "CG"];
    shape(svg, [P.B, P.C, P.G, P.F], "#f3f7ff"); shape(svg, [P.E, P.F, P.G, P.H], "#f8fbff");
    if (config.showFaceDiagonal && config.showSpaceDiagonal) shape(svg, [P[f[0]], P[f[1]], P[s[1]]], "#dbe7ff");
    [["D", "A"], ["D", "C"], ["D", "H"]].forEach(([a, b]) => line(svg, P[a], P[b], "trig-guide"));
    [["A", "B"], ["B", "C"], ["C", "G"], ["G", "F"], ["F", "E"], ["E", "A"], ["B", "F"], ["E", "H"], ["H", "G"]].forEach(([a, b]) => line(svg, P[a], P[b], "trig-context-stroke"));
    if (config.showFaceDiagonal) { line(svg, P[f[0]], P[f[1]], "trig-angle secondary"); besideLine(svg, P[f[0]], P[f[1]], config.faceDiagonalLabel || "d", P[s[1]], "trig-label", 0.42); drawRightAngle(svg, P[up[0]], P[f[0]], P[up[1]]); }
    if (config.showSpaceDiagonal) { line(svg, P[s[0]], P[s[1]], "trig-angle"); besideLine(svg, P[s[0]], P[s[1]], config.spaceDiagonalLabel || "x", P[up[0]], "trig-label", 0.45); }
    besideLine(svg, P.A, P.B, config.lengthLabel, P.F); besideLine(svg, P.B, P.C, config.widthLabel, P.E); besideLine(svg, P.C, P.G, config.heightLabel, P.A);
    target.innerHTML = ""; target.appendChild(svg);
  }

  /* ── three dimensions ───────────────────────────────────────
     Ground points are (east, north) and heights are straight up, in real proportion. East runs across the
     page, north runs back into it, so a bearing is read on the ground and an elevation above it. */
  let lean = 0.36;                              // which way north leans: to the left for a bearing between north and east, so the two stay apart
  const ground = (e, n, up = 0) => ({ x: e + lean * n, y: -(0.44 * n + up) });
  const onBearing = (deg, r, up = 0) => ground(Math.sin(degToRad(deg)) * r, Math.cos(degToRad(deg)) * r, up);
  function fit3d(points, W, H, centreY) {
    const v = Object.values(points), xs = v.map(p => p.x), ys = v.map(p => p.y), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), k = Math.min(W / (x1 - x0 || 1), H / (y1 - y0 || 1));
    const out = {}; Object.entries(points).forEach(([key, p]) => { out[key] = { x: VIEW.w / 2 + (p.x - (x0 + x1) / 2) * k, y: centreY + (p.y - (y0 + y1) / 2) * k }; }); return { P: out, k };
  }
  const shape = (svg, pts, fill, stroke = "none") => svg.appendChild(el("polygon", { points: pts.map(p => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" "), fill, stroke, "stroke-width": 0, "stroke-linejoin": "round" }));
  const curve = (svg, pts, cls) => svg.appendChild(el("path", { d: pts.map((p, i) => `${i ? "L" : "M"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(" "), class: cls }));
  /* a label beside the line a–b, on the side away from the point "from" */
  function besideLine(svg, a, b, label, from, cls = "trig-label", t = 0.5) {
    if (!label) return; const u = unitVector(a, b); let n = { x: -u.y, y: u.x }; const m = { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t };
    if (n.x * (from.x - m.x) + n.y * (from.y - m.y) > 0) n = { x: -n.x, y: -n.y }; const d = clearOf(n, label, cls, 9); text(svg, label, m.x + n.x * d, m.y + n.y * d, cls);
  }

  function renderTentPole3dC(target, config = {}) {
    const svg = makeSvg(config.ariaLabel || "a vertical pole held by two ropes");
    lean = 0.36; const num = (s, d) => { const v = parseFloat(s); return Number.isFinite(v) ? v : d; }, A = num(config.angleALabel, 43), B = num(config.angleBLabel, 39);
    const oa = 1 / Math.tan(degToRad(A)), ob = 1 / Math.tan(degToRad(B)), dirA = 220, dirB = 130;              // the two ground lines are at right angles
    const { P, k } = fit3d({ O: ground(0, 0), T: ground(0, 0, 1), A: onBearing(dirA, oa), B: onBearing(dirB, ob) }, 500, 285, 205);
    shape(svg, [P.O, P.A, P.B], "#eef6e8"); shape(svg, [P.O, P.A, P.T], "#e6efff"); shape(svg, [P.O, P.B, P.T], "#f3f7ff");
    line(svg, P.O, P.A, "trig-guide"); line(svg, P.O, P.B, "trig-guide"); line(svg, P.A, P.B, "trig-side");
    line(svg, P.T, P.A, "trig-side"); line(svg, P.T, P.B, "trig-side"); line(svg, P.O, P.T, "trig-context-stroke");
    const at = (e, r) => { const q = onBearing(e, r); return { x: P.O.x + q.x * k, y: P.O.y + q.y * k }; }, both = { x: at(dirA, 0.13).x + at(dirB, 0.13).x - P.O.x, y: at(dirA, 0.13).y + at(dirB, 0.13).y - P.O.y };
    curve(svg, [at(dirA, 0.13), both, at(dirB, 0.13)], "trig-right");
    drawAngleArc(svg, P.A, P.O, P.T, config.angleALabel || "43°", { radius: 40 }); drawAngleArc(svg, P.B, P.O, P.T, config.angleBLabel || "39°", { radius: 40 });
    text(svg, config.heightLabel || "2.1 m", P.O.x + 10 + halfOf(config.heightLabel || "2.1 m", "trig-context-label").w, P.O.y * 0.68 + P.T.y * 0.32, "trig-context-label");
    text(svg, config.pegALabel || "A", P.A.x - 22, P.A.y + 6, "trig-vertex"); text(svg, config.pegBLabel || "B", P.B.x + 22, P.B.y + 6, "trig-vertex");
    if (config.distanceLabel !== "") besideLine(svg, P.A, P.B, config.distanceLabel || "?", P.T);
    target.innerHTML = ""; target.appendChild(svg);
  }

  function render3DBearingElevationC(target, config = {}) {
    const svg = makeSvg(config.ariaLabel || "a true bearing on the ground and an angle of elevation above it");
    const bearing = normaliseBearing(config.bearing ?? 36), el0 = parseFloat(config.elevationLabel) || 35, up = Math.tan(degToRad(el0)), N = 0.62; lean = bearing < 180 ? -0.36 : 0.36;      // north leans away from the triangle, so the bearing has room beside it
    const flat = [[0, 0], [0, N], [N, 0], [Math.sin(degToRad(bearing)), Math.cos(degToRad(bearing))]], lo = i => Math.min(...flat.map(p => p[i])) - 0.1, hi = i => Math.max(...flat.map(p => p[i])) + 0.1;
    const { P, k } = fit3d({ O: ground(0, 0), N: onBearing(0, N), E: onBearing(90, N), D: onBearing(bearing, 1), T: onBearing(bearing, 1, up), g0: ground(lo(0), lo(1)), g1: ground(hi(0), lo(1)), g2: ground(hi(0), hi(1)), g3: ground(lo(0), hi(1)) }, 470, 300, 210);
    const g = (deg, r) => { const q = onBearing(deg, r); return { x: P.O.x + q.x * k, y: P.O.y + q.y * k }; };
    shape(svg, [P.g0, P.g1, P.g2, P.g3], "#f1f7ec");
    shape(svg, [P.O, P.D, P.T], "#e3ecff");
    line(svg, P.O, P.N, "bearing-north"); drawArrowHead(svg, P.N, angleOf(P.O, P.N), 13, "bearing-north"); line(svg, P.O, P.E, "bearing-guide");
    text(svg, "N", P.N.x + 8, P.N.y - 20, "bearing-label"); text(svg, "E", P.E.x + 18, P.E.y, "bearing-label");
    line(svg, P.O, P.D, "trig-guide"); line(svg, P.D, P.T, "trig-side"); line(svg, P.O, P.T, "trig-side"); drawRightAngle(svg, P.D, P.O, P.T);
    /* the bearing's arc lies on the ground, clockwise from north */
    const R = 0.24, steps = Math.max(8, Math.round(bearing / 5)), pts = Array.from({ length: steps + 1 }, (_, i) => g(bearing * i / steps, R)); curve(svg, pts, "bearing-arc");
    const lab = config.bearingLabel || formatBearingLabel(bearing);
    if (bearing < 180) {      // the triangle stands to the right of north: the bearing goes in the space between them, above its arc
      const n = unitVector(P.O, P.N), t = unitVector(P.O, P.T), b = unitVector({ x: 0, y: 0 }, { x: n.x + t.x, y: n.y + t.y }), half = Math.acos(Math.max(-1, Math.min(1, n.x * t.x + n.y * t.y))) / 2, d = Math.max(34 / Math.sin(half), R * k * 0.55 + 22);
      text(svg, lab, P.O.x + b.x * d, P.O.y + b.y * d, "bearing-label");
    } else { const m = g(Math.min(bearing / 2, 120), R), u = unitVector(P.O, m), o = clearOf(u, lab, "bearing-label", 6); text(svg, lab, m.x + u.x * o, m.y + u.y * o, "bearing-label"); }
    drawAngleArc(svg, P.O, P.D, P.T, config.elevationLabel || "29°", { radius: Math.min(74, distance(P.O, P.D) * 0.42) });
    besideLine(svg, P.D, P.T, config.heightLabel || "30 m", P.O); besideLine(svg, P.O, P.D, config.horizontalLabel || "", P.T, "trig-label", 0.6);
    svg.appendChild(el("circle", { cx: P.T.x, cy: P.T.y, r: 7, class: "bearing-point" })); svg.appendChild(el("circle", { cx: P.O.x, cy: P.O.y, r: 6, class: "bearing-point" }));
    originLabel(svg, P.O, bearing, config.originLabel || "P", true);
    if (config.topLabel) text(svg, config.topLabel, P.T.x, P.T.y - 24, "bearing-label");
    target.innerHTML = ""; target.appendChild(svg);
  }

  function render(target, config = {}) {
    if (!target) return;

    const diagramType = config.diagramType || config.type || "right-triangle";

    if (diagramType === "similar-right-triangles") {
      renderSimilarRightTriangles(target, config);
      return;
    }

    if (diagramType === "practical-trig") {
      renderPracticalTrig(target, config);
      return;
    }

    if (diagramType === "bearing-diagram") {
      renderBearingDiagram(target, config);
      return;
    }

    if (diagramType === "bearing-triangle") {
      renderBearingTriangle(target, config);
      return;
    }

    if (diagramType === "non-right-triangle") {
      renderNonRightTriangleC(target, config);
      return;
    }

    if (diagramType === "blank-diagram-space") {
      renderBlankDiagramSpace(target, config);
      return;
    }

    if (diagramType === "rectangular-prism-3d") {
      renderRectangularPrism3dC(target, config);
      return;
    }

    if (diagramType === "tent-pole-3d") {
      renderTentPole3dC(target, config);
      return;
    }

    if (diagramType === "bearing-elevation-3d") {
      render3DBearingElevationC(target, config);
      return;
    }

    renderRightTriangle(target, config);
  }

  return { render };
})();
