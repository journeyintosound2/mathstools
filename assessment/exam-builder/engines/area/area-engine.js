/*
  CHHS Exam Builder — Area Diagram Engine
  ---------------------------------------
  Save as:

  engines/area/area-engine.js

  Exposes:
  window.MMT_AREA_ENGINE.render(target, config)

  Supported diagramType values:
  - rectangle
  - triangle
  - parallelogram
  - composite-straight
  - circle
  - sector
  - partial-circle
  - curved-composite
  - trapezium
  - rhombus
  - kite
  - advanced-composite
*/

window.MMT_AREA_ENGINE = (() => {
  const SVG_NS = "http://www.w3.org/2000/svg";

  function el(name, attrs = {}) {
    const node = document.createElementNS(SVG_NS, name);

    Object.entries(attrs).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        node.setAttribute(key, String(value));
      }
    });

    return node;
  }

  function makeSvg(width = 720, height = 430, label = "area diagram") {
    const svg = el("svg", {
      viewBox: `0 0 ${width} ${height}`,
      width: "100%",
      height: "100%",
      role: "img",
      "aria-label": label,
      class: "area-svg"
    });

    const style = el("style");
    style.textContent = `
      .area-svg{overflow:visible}
      .area-fill{fill:#f3f8ff}
      .area-highlight-fill{fill:rgba(29,78,216,.12)}
      .area-removed-fill{fill:#fff}
      .area-line{stroke:#111827;stroke-width:2.4;stroke-linejoin:round;stroke-linecap:round}
      .area-dash{stroke:#111827;stroke-width:1.8;stroke-dasharray:7 6;stroke-linecap:round}
      .area-feature{stroke:#2563eb;stroke-width:2.4;fill:none;stroke-linecap:round;stroke-linejoin:round}
      .area-feature-green{stroke:#047857;stroke-width:2.4;fill:none;stroke-linecap:round;stroke-linejoin:round}
      .area-diagonal{stroke:#9f174a;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}
      .area-label{font-family:"Cambria Math","Times New Roman",serif;font-size:20px;font-weight:700;fill:#111827;text-anchor:middle;dominant-baseline:middle}
      .area-small-label{font-family:"Cambria Math","Times New Roman",serif;font-size:16px;font-weight:700;fill:#111827;text-anchor:middle;dominant-baseline:middle}
      .area-point{fill:#111827}
      .right-angle{fill:none;stroke:#111827;stroke-width:1.8}
      .equal-mark{stroke:#111827;stroke-width:2;stroke-linecap:round}
      .area-dimension{stroke:#111827;stroke-width:1.6;fill:none;stroke-linecap:round;stroke-linejoin:round}
    `;
    svg.appendChild(style);

    const defs = el("defs");
    defs.innerHTML = `
      <marker id="area-arrow" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto" markerUnits="strokeWidth">
        <path d="M 0 0 L 8 4 L 0 8 z" fill="#111827"></path>
      </marker>
      <marker id="area-arrow-start" markerWidth="8" markerHeight="8" refX="2" refY="4" orient="auto" markerUnits="strokeWidth">
        <path d="M 8 0 L 0 4 L 8 8 z" fill="#111827"></path>
      </marker>`;
    svg.appendChild(defs);

    return svg;
  }

  function number(value, fallback) {
    const n = Number(value);
    return Number.isFinite(n) ? n : fallback;
  }

  function label(svg, text, x, y, cls = "area-label", rotate = 0) {
    if (!text) return;
    const t = el("text", { x, y, class: cls });
    if (rotate) t.setAttribute("transform", `rotate(${rotate} ${x} ${y})`);
    t.textContent = text;
    svg.appendChild(t);
  }

  function pathFromPoints(points, close = true) {
    return points.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x} ${p.y}`).join(" ") + (close ? " Z" : "");
  }

  function midpoint(a, b) {
    return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
  }

  function sideLabel(svg, text, a, b, dx = 0, dy = 0, cls = "area-label") {
    const m = midpoint(a, b);
    label(svg, text, m.x + dx, m.y + dy, cls);
  }

  function dimensionArrow(svg, from, to, text = "", offset = 0, vertical = false) {
    const a = { x: number(from?.x, 0), y: number(from?.y, 0) };
    const b = { x: number(to?.x, 0), y: number(to?.y, 0) };
    svg.appendChild(el("line", {
      x1: a.x,
      y1: a.y,
      x2: b.x,
      y2: b.y,
      class: "area-dimension",
      "marker-start": "url(#area-arrow-start)",
      "marker-end": "url(#area-arrow)"
    }));
    if (text) {
      const m = midpoint(a, b);
      label(svg, text, m.x + (vertical ? offset : 0), m.y + (vertical ? 0 : offset), "area-small-label");
      // A vertical arrow's label is anchored at its edge, clear of the line, not centred on it.
      if (vertical) {
        const t = svg.lastChild;
        t.setAttribute("x", m.x + (offset < 0 ? -8 : 8));
        t.setAttribute("style", "text-anchor:" + (offset < 0 ? "end" : "start"));
      }
    }
  }

  /* The shape is drawn close to its own proportions: a side of 8 m is longer than one of 4 m. The ratio
     is read from the two labels (numbers with units); a letter, a "?" or no label keeps the usual shape.
     It is held between lo and hi, so a very long shape still leaves room for its labels. */
  const TO_M = { mm: 0.001, cm: 0.01, m: 1, km: 1000 };
  function lengthOf(text) {
    const m = /^\s*(\d+(?:[ \u00a0]\d{3})*(?:\.\d+)?)\s*(mm|cm|km|m)?\s*$/.exec(String(text == null ? "" : text));
    return m ? Number(m[1].replace(/[ \u00a0]/g, "")) * (TO_M[m[2]] || 1) : null;
  }
  function ratioOf(top, bottom, usual, lo, hi) {
    const a = lengthOf(top), b = lengthOf(bottom);
    return a && b ? Math.max(lo, Math.min(hi, a / b)) : usual;
  }
  const r1 = v => Math.round(v * 10) / 10;

  function heightBeside(svg, x, y1, y2, text) {
    // The height is labelled beside its own dashed line, inside the shape, on a white halo,
    // so nothing crosses a sloping side.
    if (!text) return;
    label(svg, text, x - 10, (y1 + y2) / 2, "area-small-label");
    const t = svg.lastChild;
    t.setAttribute("style", "text-anchor:end;paint-order:stroke;stroke:#fff;stroke-width:5px;stroke-linejoin:round");
  }

  function rightAngle(svg, x, y, orientation = "bottom-right", size = 24) {
    let d;
    if (orientation === "bottom-right") d = `M ${x} ${y - size} L ${x + size} ${y - size} L ${x + size} ${y}`;
    else if (orientation === "bottom-left") d = `M ${x} ${y - size} L ${x - size} ${y - size} L ${x - size} ${y}`;
    else if (orientation === "top-right") d = `M ${x} ${y + size} L ${x + size} ${y + size} L ${x + size} ${y}`;
    else d = `M ${x} ${y + size} L ${x - size} ${y + size} L ${x - size} ${y}`;
    svg.appendChild(el("path", { d, class: "right-angle" }));
  }

  function drawTickMark(svg, a, b, count = 1) {
    const m = midpoint(a, b);
    const vx = b.x - a.x;
    const vy = b.y - a.y;
    const length = Math.hypot(vx, vy) || 1;
    const ux = vx / length;
    const uy = vy / length;
    const px = -uy;
    const py = ux;
    const tickLength = 22;
    const spacing = 12;
    const offsets = count === 2 ? [-spacing / 2, spacing / 2] : [0];

    offsets.forEach(offset => {
      const cx = m.x + ux * offset;
      const cy = m.y + uy * offset;
      svg.appendChild(el("line", {
        x1: cx - px * tickLength / 2,
        y1: cy - py * tickLength / 2,
        x2: cx + px * tickLength / 2,
        y2: cy + py * tickLength / 2,
        class: "equal-mark"
      }));
    });
  }

  function polar(cx, cy, r, angleDeg) {
    const angle = (angleDeg - 90) * Math.PI / 180;
    return {
      x: cx + r * Math.cos(angle),
      y: cy + r * Math.sin(angle)
    };
  }

  function arcPath(cx, cy, r, startAngle, endAngle) {
    const start = polar(cx, cy, r, startAngle);
    const end = polar(cx, cy, r, endAngle);
    const largeArc = Math.abs(endAngle - startAngle) > 180 ? 1 : 0;
    return `M ${start.x} ${start.y} A ${r} ${r} 0 ${largeArc} 1 ${end.x} ${end.y}`;
  }

  function renderRectangle(target, config = {}) {
    const square = config.shape === "square";
    const svg = makeSvg(720, 420, square ? "square area diagram" : "rectangle area diagram");
    const k = square ? 1 : ratioOf(config.widthLabel, config.lengthLabel, 190 / 330, 0.4, 1.35);
    const w = square ? 240 : r1(Math.min(330, 240 / k));
    const h = square ? 240 : r1(w * k);
    const x = (720 - w) / 2;
    const y = square ? 95 : r1(210 - h / 2);

    svg.appendChild(el("rect", {
      x,
      y,
      width: w,
      height: h,
      class: "area-fill area-line"
    }));

    rightAngle(svg, x, y, "top-right", 18);
    rightAngle(svg, x + w, y, "top-left", 18);
    rightAngle(svg, x + w, y + h, "bottom-left", 18);
    rightAngle(svg, x, y + h, "bottom-right", 18);

    if (square) {
      drawTickMark(svg, { x, y }, { x: x + w, y }, 1);
      drawTickMark(svg, { x: x + w, y }, { x: x + w, y: y + h }, 1);
      drawTickMark(svg, { x: x + w, y: y + h }, { x, y: y + h }, 1);
      drawTickMark(svg, { x, y: y + h }, { x, y }, 1);
    }

    if (config.lengthLabel) {
      dimensionArrow(svg, { x, y: y + h + 30 }, { x: x + w, y: y + h + 30 }, config.lengthLabel, 14);
    }
    if (config.widthLabel) {
      dimensionArrow(svg, { x: x - 38, y }, { x: x - 38, y: y + h }, config.widthLabel, -14, true);
    }
    if (square) label(svg, "square", x + w / 2, y - 32, "area-small-label");

    target.innerHTML = "";
    target.appendChild(svg);
  }

  function renderTriangle(target, config = {}) {
    const svg = makeSvg(720, 430, "triangle area diagram");

    const k = ratioOf(config.heightLabel, config.baseLabel, 225 / 400, 0.4, 1.15);
    const w = r1(Math.min(400, 245 / k)), h = r1(w * k);
    const a = { x: r1(365 - w / 2), y: 320 };
    const b = { x: r1(365 + w / 2), y: 320 };
    // foot: how far along the base the height stands (0 to 1). side: a sloping side with its length on it.
    const foot0 = config.foot == null ? null : Math.max(0.12, Math.min(0.88, number(config.foot, 0.5)));
    const c = { x: r1(a.x + w * (foot0 != null ? foot0 : config.oblique ? 0.66 : 0.5)), y: r1(320 - h) };

    svg.appendChild(el("path", {
      d: pathFromPoints([a, b, c]),
      class: "area-fill area-line"
    }));

    const foot = { x: c.x, y: a.y };
    svg.appendChild(el("line", {
      x1: c.x,
      y1: c.y,
      x2: foot.x,
      y2: foot.y,
      class: "area-dash"
    }));
    rightAngle(svg, foot.x, foot.y, "bottom-left", w < 260 ? 18 : 24);

    sideLabel(svg, config.baseLabel || "", a, b, 0, 36);
    if (config.sideLabel) {
      sideLabel(svg, config.sideLabel, a, c, -14, -14, "area-small-label");
      svg.lastChild.setAttribute("style", "text-anchor:end");
    }
    if (config.heightLabel && config.sideLabel && foot0 < 0.5) {
      label(svg, config.heightLabel, foot.x + 10, (c.y + foot.y) / 2 + h * 0.12, "area-small-label");
      svg.lastChild.setAttribute("style", "text-anchor:start;paint-order:stroke;stroke:#fff;stroke-width:5px;stroke-linejoin:round");
    } else if (config.heightLabel) {
      heightBeside(svg, foot.x, c.y, foot.y, config.heightLabel);
    }

    target.innerHTML = "";
    target.appendChild(svg);
  }

  function renderParallelogram(target, config = {}) {
    const svg = makeSvg(720, 430, "parallelogram area diagram");
    const k = ratioOf(config.heightLabel, config.baseLabel, 195 / 380, 0.36, 1);
    // lean: how far the top is pushed along, as a part of the base. sideLabel: the length of a sloping side.
    const leanBy = config.lean == null ? null : Math.max(0.1, Math.min(1, number(config.lean, 0.25)));
    const w = r1(Math.min(leanBy == null ? 380 : 520 / (1 + leanBy), 235 / k, 380)), h = r1(w * k), lean = leanBy == null ? r1(Math.min(85, h * 0.45)) : r1(w * leanBy);
    const a = { x: r1(360 - (w - lean) / 2), y: 310 };
    const b = { x: r1(a.x + w), y: 310 };
    const c = { x: r1(b.x - lean), y: r1(310 - h) };
    const d = { x: r1(a.x - lean), y: c.y };

    svg.appendChild(el("path", {
      d: pathFromPoints([a, b, c, d]),
      class: "area-fill area-line"
    }));

    const foot = { x: c.x, y: b.y };
    svg.appendChild(el("line", {
      x1: c.x,
      y1: c.y,
      x2: foot.x,
      y2: foot.y,
      class: "area-dash"
    }));
    rightAngle(svg, foot.x, foot.y, "bottom-left");

    sideLabel(svg, config.baseLabel || "", a, b, 0, 38);
    if (config.sideLabel) {
      sideLabel(svg, config.sideLabel, a, d, -14, 14, "area-small-label");
      svg.lastChild.setAttribute("style", "text-anchor:end");
    }
    if (config.heightLabel) {
      heightBeside(svg, foot.x, c.y, foot.y, config.heightLabel);
    }

    target.innerHTML = "";
    target.appendChild(svg);
  }

  function renderCompositeStraight(target, config = {}) {
    const svg = makeSvg(720, 430, "straight-sided composite area diagram");

    if (Array.isArray(config.points) && config.points.length >= 3) {
      const pts = config.points.map(point => ({
        x: number(point.x, 0),
        y: number(point.y, 0)
      }));

      if (config.bowtie) {
        svg.appendChild(el("path", { d: pathFromPoints(pts.slice(0, 3)), class: "area-fill area-line" }));
        svg.appendChild(el("path", { d: pathFromPoints(pts.slice(3, 6)), class: "area-fill area-line" }));
      } else {
        svg.appendChild(el("path", {
          d: pathFromPoints(pts),
          class: "area-fill area-line"
        }));
      }

      const holes = Array.isArray(config.holes) ? config.holes : [];
      holes.forEach(hole => {
        if (!Array.isArray(hole) || hole.length < 3) return;
        const holePts = hole.map(point => ({ x: number(point.x, 0), y: number(point.y, 0) }));
        svg.appendChild(el("path", {
          d: pathFromPoints(holePts),
          class: "area-removed-fill area-line"
        }));
      });


      const internalLines = Array.isArray(config.internalLines) ? config.internalLines : [];
      internalLines.forEach(line => {
        const a = line.from || {};
        const b = line.to || {};
        svg.appendChild(el("line", {
          x1: number(a.x, 0),
          y1: number(a.y, 0),
          x2: number(b.x, 0),
          y2: number(b.y, 0),
          class: line.className || "area-dash"
        }));
      });

      const rightAngles = Array.isArray(config.rightAngles) ? config.rightAngles : [];
      rightAngles.forEach(item => {
        rightAngle(svg, number(item.x, 0), number(item.y, 0), item.orientation || "bottom-right", number(item.size, 18));
      });

      const edgeLabels = Array.isArray(config.edgeLabels) ? config.edgeLabels : [];
      edgeLabels.forEach(item => {
        const edge = item.edge || [];
        const a = pts[edge[0]];
        const b = pts[edge[1]];
        if (!a || !b || !item.text) return;
        sideLabel(
          svg,
          item.text,
          a,
          b,
          number(item.dx, 0),
          number(item.dy, 0),
          item.className || "area-small-label"
        );
      });

      const dimensionArrows = Array.isArray(config.dimensionArrows) ? config.dimensionArrows : [];
      dimensionArrows.forEach(item => {
        dimensionArrow(svg, item.from || {}, item.to || {}, item.text || "", number(item.offset, 0), item.vertical === true);
      });

      const pointLabels = Array.isArray(config.pointLabels) ? config.pointLabels : [];
      pointLabels.forEach(item => label(svg, item.text || "", number(item.x, 0), number(item.y, 0), item.className || "area-small-label"));

      target.innerHTML = "";
      target.appendChild(svg);
      return;
    }

    if (config.shape === "rectangle-triangle") {
      const wide = lengthOf(config.baseLabel) || 16, low = lengthOf(config.heightLabel) || 7, tip = lengthOf(config.triangleHeightLabel) || 4;
      const s = Math.min(390 / wide, 255 / (low + tip)), w = r1(wide * s), y1 = r1(75 + tip * s), y2 = r1(75 + (low + tip) * s);
      const x1 = r1(360 - w / 2), x2 = r1(360 + w / 2);

      svg.appendChild(el("path", {
        d: pathFromPoints([{ x: x1, y: y2 }, { x: x2, y: y2 }, { x: x2, y: y1 }, { x: 360, y: 75 }, { x: x1, y: y1 }]),
        class: "area-fill area-line"
      }));

      svg.appendChild(el("line", { x1, y1, x2, y2: y1, class: "area-dash" }));
      svg.appendChild(el("line", { x1: 360, y1: 75, x2: 360, y2: y1, class: "area-dash" }));
      rightAngle(svg, 360, y1, "bottom-right", 16);
      label(svg, config.baseLabel || "", 360, y2 + 34);
      dimensionArrow(svg, { x: x1 - 34, y: y1 }, { x: x1 - 34, y: y2 }, config.heightLabel || "", -14, true);
      heightBeside(svg, 360, 75 + (y1 - 75) * 0.35, y1, config.triangleHeightLabel || "");

      target.innerHTML = "";
      target.appendChild(svg);
      return;
    }

    const all = lengthOf(config.topLabel) || 20, tall = lengthOf(config.leftHeightLabel) || 11, short = lengthOf(config.rightHeightLabel) || 7, left = lengthOf(config.bottomLabel) || 12;
    const s = Math.min(390 / all, 235 / tall), x1 = r1(360 - all * s / 2), x2 = r1(360 + all * s / 2), xm = r1(x1 + left * s), ya = 95, yb = r1(95 + short * s), yc = r1(95 + tall * s);

    svg.appendChild(el("path", {
      d: pathFromPoints([{ x: x1, y: ya }, { x: x2, y: ya }, { x: x2, y: yb }, { x: xm, y: yb }, { x: xm, y: yc }, { x: x1, y: yc }]),
      class: "area-fill area-line"
    }));

    svg.appendChild(el("line", { x1: xm, y1: ya, x2: xm, y2: yb, class: "area-dash" }));
    label(svg, config.topLabel || "", 360, 68);
    const side = (text, x, y, anchor) => { label(svg, text || "", x, y); if (text) svg.lastChild.setAttribute("style", "text-anchor:" + anchor); };
    side(config.leftHeightLabel, x1 - 14, (ya + yc) / 2, "end");
    side(config.rightHeightLabel, x2 + 14, (ya + yb) / 2, "start");
    label(svg, config.notchWidthLabel || "", (xm + x2) / 2 + 4, yb + 28);
    label(svg, config.bottomLabel || "", (x1 + xm) / 2, yc + 34);

    target.innerHTML = "";
    target.appendChild(svg);
  }

  function renderCircle(target, config = {}) {
    const svg = makeSvg(720, 420, "circle area diagram");
    const cx = 360;
    const cy = 210;
    const r = 125;

    svg.appendChild(el("circle", {
      cx,
      cy,
      r,
      class: "area-fill area-line"
    }));
    svg.appendChild(el("circle", { cx, cy, r: 4.5, class: "area-point" }));

    if (config.given === "diameter") {
      svg.appendChild(el("line", { x1: cx - r, y1: cy, x2: cx + r, y2: cy, class: "area-feature" }));
      label(svg, config.diameterLabel || "", cx, cy - 30);
    } else {
      svg.appendChild(el("line", { x1: cx, y1: cy, x2: cx + r, y2: cy, class: "area-feature" }));
      label(svg, config.radiusLabel || "", cx + r / 2, cy - 28);
    }

    target.innerHTML = "";
    target.appendChild(svg);
  }

  function renderSector(target, config = {}) {
    const svg = makeSvg(720, 430, "sector area diagram");
    const cx = 360;
    const cy = 230;
    const r = 130;
    const angle = number(config.angle, 90);
    const startAngle = -angle / 2;
    const endAngle = angle / 2;
    const a = polar(cx, cy, r, startAngle);
    const b = polar(cx, cy, r, endAngle);
    const largeArc = angle > 180 ? 1 : 0;

    svg.appendChild(el("path", {
      d: `M ${cx} ${cy} L ${a.x} ${a.y} A ${r} ${r} 0 ${largeArc} 1 ${b.x} ${b.y} Z`,
      class: "area-fill area-line"
    }));

    svg.appendChild(el("path", { d: arcPath(cx, cy, 38, startAngle, endAngle), class: "area-feature-green" }));
    // A narrow wedge has no room for its angle inside, so the label goes just below the vertex.
    if (angle < 75) label(svg, `${angle}°`, cx, cy + 26, "area-small-label");
    else label(svg, `${angle}°`, cx, cy - 58, "area-small-label");
    // Radius label: halfway along the first radius, stepped off it on the side away from the sector.
    // Once the gap is narrow (a sector over 230°) there is no room on that side, so it goes inside.
    {
      const phi = (startAngle - 90) * Math.PI / 180, inside = angle > 230 ? -1 : 1, ox = inside * Math.sin(phi), oy = -inside * Math.cos(phi);
      const at = inside < 0 ? 0.62 : 0.5, step = inside < 0 ? 14 : 22;
      const mx = cx + (a.x - cx) * at + ox * step, my = cy + (a.y - cy) * at + oy * step;
      label(svg, config.radiusLabel || "", mx, my);
      if (config.radiusLabel && Math.abs(ox) > 0.35) svg.lastChild.setAttribute("style", "text-anchor:" + (ox > 0 ? "start" : "end"));
    }

    target.innerHTML = "";
    target.appendChild(svg);
  }

  function renderPartialCircle(target, config = {}) {
    const svg = makeSvg(720, 420, "partial circle area diagram");
    const shape = config.shape || "semicircle";
    const cx = 360;
    const cy = shape === "quadrant" ? 260 : 245;
    const r = 135;

    if (shape === "quadrant") {
      const start = { x: cx, y: cy - r };
      const end = { x: cx + r, y: cy };

      svg.appendChild(el("path", {
        d: `M ${cx} ${cy} L ${start.x} ${start.y} A ${r} ${r} 0 0 1 ${end.x} ${end.y} Z`,
        class: "area-fill area-line"
      }));

      label(svg, config.radiusLabel || "", cx - 34, cy - r / 2);
      label(svg, config.radiusLabel || "", cx + r / 2, cy + 32);
      rightAngle(svg, cx, cy, "bottom-right", 30);
    } else {
      svg.appendChild(el("path", {
        d: `M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy} L ${cx - r} ${cy} Z`,
        class: "area-fill area-line"
      }));

      svg.appendChild(el("line", { x1: cx, y1: cy, x2: cx + r, y2: cy, class: "area-feature" }));
      label(svg, config.radiusLabel || "", cx + r / 2, cy + 32);
    }

    target.innerHTML = "";
    target.appendChild(svg);
  }

  function renderCurvedComposite(target, config = {}) {
    const svg = makeSvg(720, 430, "curved composite area diagram");
    const shape = config.shape || "rectangle-semicircle";

    if (shape === "annulus") {
      const cx = 340, cy = 215, outer = 140;
      const inner = r1(outer * ratioOf(config.innerLabel, config.outerLabel, 0.46, 0.2, 0.92));
      const end = polar(cx, cy, outer, 112);
      svg.appendChild(el("circle", { cx, cy, r: outer, class: "area-fill area-line" }));
      svg.appendChild(el("circle", { cx, cy, r: inner, class: "area-removed-fill area-line" }));
      svg.appendChild(el("circle", { cx, cy, r: 4, class: "area-point" }));
      svg.appendChild(el("line", { x1: cx, y1: cy, x2: end.x, y2: end.y, class: "area-dimension" }));
      svg.appendChild(el("line", { x1: cx, y1: cy, x2: cx - inner, y2: cy, class: "area-dimension" }));
      // The radius of the outside circle is named where its line ends; the inside one sits on its own line when it fits.
      label(svg, config.outerLabel || "", end.x + 12, end.y + 6, "area-small-label");
      if (config.outerLabel) svg.lastChild.setAttribute("style", "text-anchor:start");
      if (inner >= 58) label(svg, config.innerLabel || "", cx - inner / 2, cy - 10, "area-small-label");
      else {
        svg.appendChild(el("line", { x1: cx - inner / 2, y1: cy, x2: cx - outer - 14, y2: cy - outer * 0.72, class: "area-dash" }));
        label(svg, config.innerLabel || "", cx - outer - 20, cy - outer * 0.72, "area-small-label");
        if (config.innerLabel) svg.lastChild.setAttribute("style", "text-anchor:end");
      }
      target.innerHTML = "";
      target.appendChild(svg);
      return;
    }

    if (shape === "semicircle") {
      const cx = 360;
      const cy = 255;
      const r = 150;
      svg.appendChild(el("path", { d: `M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy} L ${cx - r} ${cy} Z`, class: "area-fill area-line" }));
      svg.appendChild(el("circle", { cx, cy, r: 4, class: "area-point" }));
      svg.appendChild(el("line", { x1: cx - r, y1: cy, x2: cx + r, y2: cy, class: "area-dimension" }));
      label(svg, config.diameterLabel || "", cx, cy + 32, "area-small-label");
      target.innerHTML = "";
      target.appendChild(svg);
      return;
    }

    if (shape === "stadium") {
      const k = ratioOf(config.diameterLabel, config.lengthLabel, 0.5, 0.2, 1.4);
      const w = r1(Math.min(400 / (1 + k), 190 / k)), h = r1(w * k), r = r1(h / 2), x = r1(360 - w / 2), y = r1(200 - r);
      const d = `M ${x} ${y} H ${x + w} A ${r} ${r} 0 0 1 ${x + w} ${y + h} H ${x} A ${r} ${r} 0 0 1 ${x} ${y} Z`;
      svg.appendChild(el("path", { d, class: "area-fill area-line" }));
      [x, x + w].forEach(at => svg.appendChild(el("line", { x1: at, y1: y, x2: at, y2: y + h, class: "area-dash" })));
      dimensionArrow(svg, { x, y: y + h + 34 }, { x: x + w, y: y + h + 34 }, config.lengthLabel || "", 16);
      dimensionArrow(svg, { x: x - r - 32, y }, { x: x - r - 32, y: y + h }, config.diameterLabel || "", -12, true);
      target.innerHTML = "";
      target.appendChild(svg);
      return;
    }

    if (shape === "rectangle-semicircle") {
      const k = ratioOf(config.heightLabel, config.widthLabel, 0.55, 0.2, 1.3);
      const w = r1(Math.min(420 / (1 + k / 2), 220 / k)), h = r1(w * k), r = r1(h / 2), x = r1(360 - (w + r) / 2), y = r1(205 - r);
      const d = `M ${x} ${y} H ${x + w} A ${r} ${r} 0 0 1 ${x + w} ${y + h} H ${x} Z`;
      svg.appendChild(el("path", { d, class: "area-fill area-line" }));
      svg.appendChild(el("line", { x1: x + w, y1: y, x2: x + w, y2: y + h, class: "area-dash" }));
      dimensionArrow(svg, { x, y: y + h + 32 }, { x: x + w, y: y + h + 32 }, config.widthLabel || "", 16);
      dimensionArrow(svg, { x: x - 32, y }, { x: x - 32, y: y + h }, config.heightLabel || "", -12, true);
      target.innerHTML = "";
      target.appendChild(svg);
      return;
    }

    if (shape === "rectangle-semicircle-cutout") {
      const k = ratioOf(config.heightLabel, config.widthLabel, 0.46, 0.3, 1.4);
      const w = r1(Math.min(400, 230 / k)), h = r1(w * k), x = r1(360 - w / 2), y = r1(200 - h / 2), cy = 200;
      const r = r1(h * ratioOf(config.notchLabel, config.heightLabel, 0.5, 0.2, 0.9) / 2);
      // The outline itself goes round the two half circles, so nothing is drawn where they were cut out.
      svg.appendChild(el("path", {
        d: `M ${x} ${y} H ${x + w} V ${cy - r} A ${r} ${r} 0 0 0 ${x + w} ${cy + r} V ${y + h} H ${x} V ${cy + r} A ${r} ${r} 0 0 0 ${x} ${cy - r} Z`,
        class: "area-fill area-line"
      }));
      dimensionArrow(svg, { x, y: y + h + 32 }, { x: x + w, y: y + h + 32 }, config.widthLabel || "", 16);
      dimensionArrow(svg, { x: x - 32, y }, { x: x - 32, y: y + h }, config.heightLabel || "", -12, true);
      dimensionArrow(svg, { x: x + w + 24, y: cy - r }, { x: x + w + 24, y: cy + r }, config.notchLabel || "", 12, true);
      target.innerHTML = "";
      target.appendChild(svg);
      return;
    }

    if (shape === "square-minus-quadrant") {
      const x = 210;
      const y = 95;
      const size = 250;
      const cx = x;
      const cy = y + size;

      svg.appendChild(el("rect", { x, y, width: size, height: size, class: "area-fill area-line" }));
      svg.appendChild(el("path", {
        d: `M ${cx} ${cy} L ${cx} ${cy - size} A ${size} ${size} 0 0 1 ${cx + size} ${cy} Z`,
        class: "area-removed-fill"
      }));
      svg.appendChild(el("path", {
        d: `M ${cx} ${cy - size} A ${size} ${size} 0 0 1 ${cx + size} ${cy}`,
        class: "area-feature"
      }));
      label(svg, config.sideLabel || "", x + size / 2, y + size + 34, "area-small-label");
      label(svg, config.sideLabel || "", x - 38, y + size / 2, "area-small-label");

      target.innerHTML = "";
      target.appendChild(svg);
      return;
    }

    // default: rectangle with a semicircle attached
    const k = ratioOf(config.heightLabel, config.widthLabel, 0.55, 0.2, 1.3);
    const w = r1(Math.min(420 / (1 + k / 2), 220 / k)), h = r1(w * k), r = r1(h / 2), x = r1(360 - (w + r) / 2), y = r1(205 - r);
    const d = `M ${x} ${y} H ${x + w} A ${r} ${r} 0 0 1 ${x + w} ${y + h} H ${x} Z`;
    svg.appendChild(el("path", { d, class: "area-fill area-line" }));
    svg.appendChild(el("line", { x1: x + w, y1: y, x2: x + w, y2: y + h, class: "area-dash" }));
    dimensionArrow(svg, { x, y: y + h + 32 }, { x: x + w, y: y + h + 32 }, config.widthLabel || "", 16);
    dimensionArrow(svg, { x: x - 32, y }, { x: x - 32, y: y + h }, config.heightLabel || "", -12, true);

    target.innerHTML = "";
    target.appendChild(svg);
  }

  function renderTrapezium(target, config = {}) {
    const svg = makeSvg(720, 430, "trapezium area diagram");
    // Parallel sides and height close to their own proportions (the longer parallel side underneath, as labelled).
    const kt = Math.max(0.3, ratioOf(config.topLabel, config.bottomLabel, 230 / 420, 0.3, 3));
    const kh = ratioOf(config.heightLabel, config.bottomLabel, 200 / 420, 0.3, 2);
    const wide = Math.max(1, kt), bw = r1(Math.min(420 / wide, 240 / kh)), tw = r1(bw * (kt > 0.9 && kt < 1.12 ? (kt < 1 ? 0.86 : 1.16) : kt)), ht = r1(bw * kh);
    // leftBy: how far in the top starts, as a part of the bottom. sideLabel: the length of the sloping side on the left.
    const bx = r1(360 - bw / 2), over = config.leftBy == null ? r1((bw - tw) * 0.47) : r1(bw - tw - bw * number(config.leftBy, 0));
    const pts = [
      { x: bx, y: 310 },
      { x: r1(bx + bw), y: 310 },
      { x: r1(bx + bw - over), y: r1(310 - ht) },
      { x: r1(bx + bw - over - tw), y: r1(310 - ht) }
    ];

    svg.appendChild(el("path", { d: pathFromPoints(pts), class: "area-fill area-line" }));
    const hx = over >= 0 ? pts[2].x : pts[1].x, right = Math.max(pts[1].x, pts[2].x);
    svg.appendChild(el("line", { x1: hx, y1: pts[2].y, x2: hx, y2: 310, class: "area-dash" }));
    rightAngle(svg, hx, over >= 0 ? 310 : pts[2].y, over >= 0 ? "bottom-left" : "top-left", ht < 110 ? 16 : 24);

    sideLabel(svg, config.bottomLabel || "", pts[0], pts[1], 0, 38);
    sideLabel(svg, config.topLabel || "", pts[2], pts[3], 0, -34);
    if (config.sideLabel) {
      sideLabel(svg, config.sideLabel, pts[0], pts[3], -14, -12, "area-small-label");
      svg.lastChild.setAttribute("style", "text-anchor:end");
    }
    if (config.heightLabel) {
      dimensionArrow(svg, { x: right + 30, y: pts[2].y }, { x: right + 30, y: 310 }, config.heightLabel, 16, true);
    }

    target.innerHTML = "";
    target.appendChild(svg);
  }

  function renderRhombus(target, config = {}) {
    const svg = makeSvg(720, 430, "rhombus area diagram");
    const k = ratioOf(config.diagonalYLabel, config.diagonalXLabel, 280 / 390, 0.42, 1.5);
    const hw = r1(Math.min(195, 150 / k)), hh = r1(hw * k);
    const top = { x: 360, y: 215 - hh };
    const right = { x: 360 + hw, y: 215 };
    const bottom = { x: 360, y: 215 + hh };
    const left = { x: 360 - hw, y: 215 };

    svg.appendChild(el("path", { d: pathFromPoints([top, right, bottom, left]), class: "area-fill area-line" }));
    svg.appendChild(el("line", { x1: left.x, y1: left.y, x2: right.x, y2: right.y, class: "area-diagonal" }));
    svg.appendChild(el("line", { x1: top.x, y1: top.y, x2: bottom.x, y2: bottom.y, class: "area-diagonal" }));
    rightAngle(svg, 360, 215, "bottom-right", hh < 90 || hw < 110 ? 16 : 24);

    // Each diagonal's length sits on that diagonal: the horizontal one above its left half,
    // the vertical one beside its lower half.
    label(svg, config.diagonalXLabel || "", 360 - hw / 2 + 8, 215 - 13, "area-small-label");
    label(svg, config.diagonalYLabel || "", 370, 215 + Math.max(28, hh * 0.34), "area-small-label");
    if (config.diagonalYLabel) svg.lastChild.setAttribute("style", "text-anchor:start");

    target.innerHTML = "";
    target.appendChild(svg);
  }

  function renderKite(target, config = {}) {
    const svg = makeSvg(720, 430, "kite area diagram");
    const k = ratioOf(config.diagonalYLabel, config.diagonalXLabel, 300 / 360, 0.6, 1.7);
    const hw = r1(Math.min(180, 150 / k)), hh = r1(hw * 2 * k);
    const cy = r1(65 + hh * 0.38);
    const top = { x: 360, y: 65 };
    const right = { x: 360 + hw, y: cy };
    const bottom = { x: 360, y: 65 + hh };
    const left = { x: 360 - hw, y: cy };

    svg.appendChild(el("path", { d: pathFromPoints([top, right, bottom, left]), class: "area-fill area-line" }));
    svg.appendChild(el("line", { x1: left.x, y1: left.y, x2: right.x, y2: right.y, class: "area-diagonal" }));
    svg.appendChild(el("line", { x1: top.x, y1: top.y, x2: bottom.x, y2: bottom.y, class: "area-diagonal" }));
    rightAngle(svg, 360, cy, "bottom-right", hw < 120 ? 16 : 24);
    drawTickMark(svg, top, right, 1);
    drawTickMark(svg, left, top, 1);
    drawTickMark(svg, right, bottom, 2);
    drawTickMark(svg, bottom, left, 2);

    // Each diagonal's length sits on that diagonal: the horizontal one above its left half,
    // the vertical one beside its lower half.
    label(svg, config.diagonalXLabel || "", 360 - hw / 2 + 8, cy - 13, "area-small-label");
    label(svg, config.diagonalYLabel || "", 370, cy + Math.max(28, (65 + hh - cy) * 0.3), "area-small-label");
    if (config.diagonalYLabel) svg.lastChild.setAttribute("style", "text-anchor:start");

    target.innerHTML = "";
    target.appendChild(svg);
  }

  function renderAdvancedComposite(target, config = {}) {
    const svg = makeSvg(720, 430, "advanced composite area diagram");

    const top = lengthOf(config.trapeziumTopLabel) || 16, base = lengthOf(config.trapeziumBottomLabel) || 20, low = lengthOf(config.trapeziumHeightLabel) || 8, tip = lengthOf(config.triangleHeightLabel) || 6;
    const s = Math.min(410 / base, 270 / (low + tip)), y0 = 65, y1 = r1(65 + tip * s), y2 = r1(65 + (low + tip) * s);
    const B = [r1(360 - base * s / 2), r1(360 + base * s / 2)], T = [r1(360 - top * s / 2), r1(360 + top * s / 2)];

    svg.appendChild(el("path", { d: pathFromPoints([{ x: B[0], y: y2 }, { x: B[1], y: y2 }, { x: T[1], y: y1 }, { x: 360, y: y0 }, { x: T[0], y: y1 }]), class: "area-fill area-line" }));
    svg.appendChild(el("line", { x1: T[0], y1, x2: T[1], y2: y1, class: "area-dash" }));
    svg.appendChild(el("line", { x1: 360, y1: y0, x2: 360, y2: y1, class: "area-dash" }));
    rightAngle(svg, 360, y1, "bottom-right", 16);

    label(svg, config.trapeziumBottomLabel || "", 360, y2 + 34, "area-small-label");
    dimensionArrow(svg, { x: T[0], y: y1 + 16 }, { x: T[1], y: y1 + 16 }, config.trapeziumTopLabel || "", 16);
    dimensionArrow(svg, { x: B[0] - 30, y: y1 }, { x: B[0] - 30, y: y2 }, config.trapeziumHeightLabel || "", -12, true);
    heightBeside(svg, 360, y0 + (y1 - y0) * 0.35, y1, config.triangleHeightLabel || "");

    target.innerHTML = "";
    target.appendChild(svg);
  }

  function renderGridCount(target, config = {}) {
    const cols = Math.max(1, Math.min(14, number(config.cols, 5)));
    const rows = Math.max(1, Math.min(10, number(config.rows, 3)));
    const svg = makeSvg(720, 460, Array.isArray(config.shape) ? "shape on a unit grid" : "rectangle on a unit grid");

    const cell = Math.min(56, Math.floor(560 / cols), Math.floor(320 / rows));
    const w = cols * cell, h = rows * cell;
    const x0 = (720 - w) / 2, y0 = (440 - h) / 2;

    // A shape with its corners on the squares ([across, up]), or the whole rectangle.
    const shape = Array.isArray(config.shape) ? config.shape.map(p => ({ x: x0 + p[0] * cell, y: y0 + h - p[1] * cell })) : null;
    svg.appendChild(shape ? el("path", { d: pathFromPoints(shape), class: "area-highlight-fill" }) : el("rect", { x: x0, y: y0, width: w, height: h, class: "area-highlight-fill" }));
    // Grid lines.
    for (let c = 0; c <= cols; c++) {
      svg.appendChild(el("line", { x1: x0 + c * cell, y1: y0, x2: x0 + c * cell, y2: y0 + h, class: !shape && (c === 0 || c === cols) ? "area-line" : "area-dimension" }));
    }
    for (let r = 0; r <= rows; r++) {
      svg.appendChild(el("line", { x1: x0, y1: y0 + r * cell, x2: x0 + w, y2: y0 + r * cell, class: !shape && (r === 0 || r === rows) ? "area-line" : "area-dimension" }));
    }
    if (shape) svg.appendChild(el("path", { d: pathFromPoints(shape), class: "area-line", fill: "none" }));
    label(svg, "Each square is 1 cm²", 360, y0 + h + 34, "area-small-label");
    return target.innerHTML = "", target.appendChild(svg);
  }

  function render(target, config = {}) {
    const type = config.diagramType || "rectangle";

    if (type === "grid-count") return renderGridCount(target, config);
    if (type === "rectangle") return renderRectangle(target, config);
    if (type === "triangle") return renderTriangle(target, config);
    if (type === "parallelogram") return renderParallelogram(target, config);
    if (type === "composite-straight") return renderCompositeStraight(target, config);
    if (type === "circle") return renderCircle(target, config);
    if (type === "sector") return renderSector(target, config);
    if (type === "partial-circle") return renderPartialCircle(target, config);
    if (type === "curved-composite") return renderCurvedComposite(target, config);
    if (type === "trapezium") return renderTrapezium(target, config);
    if (type === "rhombus") return renderRhombus(target, config);
    if (type === "kite") return renderKite(target, config);
    if (type === "advanced-composite") return renderAdvancedComposite(target, config);

    target.innerHTML = `<div class="diagram-placeholder">Unknown area diagram: ${type}</div>`;
  }

  return { render };
})();
