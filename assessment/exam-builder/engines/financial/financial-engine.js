/*
  MMT Exam Builder — Financial Mathematics Engine
  ------------------------------------------------
  Save as:

  engines/financial/financial-engine.js

  Browser global:
    window.MMT_FINANCIAL_ENGINE.render(node, config)

  This engine is intentionally light. Most Financial Mathematics A and B questions are
  text/table based; the engine supports optional clean financial stimuli such as
  simple-interest graphs and repayment comparisons.
*/

(function () {
  const SVG_NS = "http://www.w3.org/2000/svg";

  function svgEl(name, attrs = {}) {
    const el = document.createElementNS(SVG_NS, name);
    Object.entries(attrs).forEach(([key, value]) => {
      if (value !== undefined && value !== null) el.setAttribute(key, String(value));
    });
    return el;
  }

  function clear(node) {
    while (node.firstChild) node.removeChild(node.firstChild);
  }

  function money(value, decimals = 0) {
    const n = Number(value || 0);
    return `$${n.toFixed(decimals).replace(/\B(?=(\d{3})+(?!\d))/g, " ")}`;
  }

  function addText(svg, text, x, y, attrs = {}) {
    const el = svgEl("text", {
      x,
      y,
      "font-family": "Cambria Math, STIX Two Math, Times New Roman, serif",
      "font-size": attrs.size || 16,
      "font-weight": attrs.weight || 700,
      "text-anchor": attrs.anchor || "middle",
      fill: attrs.fill || "#111827"
    });
    el.textContent = text;
    svg.appendChild(el);
    return el;
  }

  function addLine(svg, x1, y1, x2, y2, attrs = {}) {
    const el = svgEl("line", {
      x1,
      y1,
      x2,
      y2,
      stroke: attrs.stroke || "#111827",
      "stroke-width": attrs.width || 2,
      "stroke-dasharray": attrs.dash || "",
      "stroke-linecap": attrs.cap || "round"
    });
    svg.appendChild(el);
    return el;
  }

  /* The amount in an account over time. It starts near the principal (the axis is broken below it), one gridline
     every `step` dollars, so the first and last amounts can be read from the graph. */
  function renderSimpleInterestGraph(node, config = {}) {
    clear(node);
    const principal = Number(config.principal || 1000), rate = Number(config.ratePercent || config.rate || 5), years = Math.max(1, Number(config.years || 5));
    const end = principal * (1 + rate / 100 * years), rise = end - principal;
    const step = Number(config.step) || [10, 20, 50, 100, 200, 250, 500, 1000, 2000, 5000].find(v => rise / v <= 9) || rise / 5;
    const low = Math.floor(principal / step - 1e-9) * step, top = (Math.floor(end / step + 1e-9) + 1) * step, broken = low > 0;
    const lines = Math.round((top - low) / step), gap = Math.max(30, Math.min(52, 330 / lines)), L = 84, T = 26, W = 440, H = lines * gap + (broken ? 34 : 0);
    const svg = svgEl("svg", { viewBox: `0 0 ${L + W + 34} ${T + H + 62}`, role: "img", "aria-label": "Graph of the amount in an account earning simple interest" });
    const X = v => L + v / (years + 0.4) * W, Y = v => T + (top - v) / step * gap, base = T + H;
    for (let i = 1; i <= years; i++) { addLine(svg, X(i), T, X(i), base, { stroke: "#cbd5e1", width: 1.2 }); addText(svg, String(i), X(i), base + 22, { size: 17, weight: 600 }); }
    for (let v = low; v <= top + 1e-6; v += step) { if (v > low || !broken) { addLine(svg, L, Y(v), L + W, Y(v), { stroke: "#cbd5e1", width: 1.2 }); } if (v > 0 || !broken) addText(svg, money(v).replace("$", ""), L - 10, Y(v) + 6, { size: 17, anchor: "end", weight: 600 }); }
    if (broken) { addLine(svg, L, Y(low), L + W, Y(low), { stroke: "#cbd5e1", width: 1.2 }); addText(svg, "0", L - 10, base + 6, { size: 17, anchor: "end", weight: 600 }); }
    addLine(svg, L, base, L + W + 14, base, { width: 2.4 });
    if (broken) { const m = base - 17; addLine(svg, L, T - 12, L, m - 9, { width: 2.4 }); addLine(svg, L, m + 9, L, base, { width: 2.4 }); const z = svgEl("polyline", { points: `${L},${m - 9} ${L + 7},${m - 4} ${L - 7},${m + 4} ${L},${m + 9}`, fill: "none", stroke: "#111827", "stroke-width": 2.2 }); svg.appendChild(z); }
    else { addLine(svg, L, T - 12, L, base, { width: 2.4 }); addText(svg, "0", L, base + 22, { size: 17, weight: 600 }); }
    if (broken) addText(svg, "0", L, base + 22, { size: 17, weight: 600 });
    addLine(svg, X(0), Y(principal), X(years), Y(end), { stroke: "#1d4ed8", width: 3.6 });
    [[0, principal], [years, end]].forEach(([a, b]) => svg.appendChild(svgEl("circle", { cx: X(a), cy: Y(b), r: 5.5, fill: "#1d4ed8" })));
    addText(svg, "Time (years)", L + W / 2, base + 50, { size: 18, weight: 700 });
    const yl = addText(svg, "Amount ($)", 18, T + H / 2, { size: 18, weight: 700 }); yl.setAttribute("transform", `rotate(-90 18 ${T + H / 2})`);
    node.appendChild(svg);
  }

  function renderRepaymentComparison(node, config = {}) {
    clear(node);
    const options = Array.isArray(config.options) ? config.options : [];
    const width = 720;
    const height = Math.max(220, 92 + options.length * 62);
    const svg = svgEl("svg", { viewBox: `0 0 ${width} ${height}`, role: "img", "aria-label": "Payment option comparison" });
    svg.appendChild(svgEl("rect", { x: 8, y: 8, width: width - 16, height: height - 16, rx: 18, fill: "#f8fafc" }));
    addText(svg, config.title || "Payment option comparison", width / 2, 40, { size: 20, weight: 800 });

    const x = 70;
    const y0 = 72;
    const rowH = 54;
    const maxTotal = Math.max(...options.map(option => Number(option.total || 0)), 1);

    options.forEach((option, index) => {
      const y = y0 + index * rowH;
      const total = Number(option.total || 0);
      const barW = Math.max(16, (total / maxTotal) * 410);
      addText(svg, option.label || `Option ${index + 1}`, x, y + 19, { size: 15, weight: 800, anchor: "end" });
      svg.appendChild(svgEl("rect", { x: x + 16, y, width: barW, height: 28, rx: 8, fill: "#dbeafe", stroke: "#1d4ed8", "stroke-width": 1.5 }));
      addText(svg, money(total, 2), x + 32 + barW, y + 20, { size: 14, weight: 800, anchor: "start" });
    });

    node.appendChild(svg);
  }


  function renderValueTimeline(node, config = {}) {
    clear(node);
    const values = Array.isArray(config.values) ? config.values.map(Number).filter(Number.isFinite) : [];
    const labels = Array.isArray(config.labels) ? config.labels : [];
    const title = config.title || "Value over time";
    const width = 720;
    const height = Math.max(220, 96 + values.length * 54);
    const svg = svgEl("svg", { viewBox: `0 0 ${width} ${height}`, role: "img", "aria-label": title });
    svg.appendChild(svgEl("rect", { x: 8, y: 8, width: width - 16, height: height - 16, rx: 18, fill: "#f8fafc" }));
    addText(svg, title, width / 2, 38, { size: 20, weight: 800 });

    if (!values.length) {
      addText(svg, "No values supplied", width / 2, height / 2, { size: 16, weight: 700 });
      node.appendChild(svg);
      return;
    }

    const maxValue = Math.max(...values, 1);
    const x = 165;
    const y0 = 72;
    const rowH = 48;

    values.forEach((value, index) => {
      const y = y0 + index * rowH;
      const barW = Math.max(12, (value / maxValue) * 390);
      addText(svg, labels[index] || `Period ${index}`, x - 18, y + 18, { size: 14, weight: 800, anchor: "end" });
      svg.appendChild(svgEl("rect", { x, y, width: barW, height: 25, rx: 8, fill: "#dbeafe", stroke: "#1d4ed8", "stroke-width": 1.5 }));
      addText(svg, money(value, 2), x + barW + 14, y + 18, { size: 14, weight: 800, anchor: "start" });
    });

    node.appendChild(svg);
  }

  function render(node, config = {}) {
    const type = String(config.diagramType || config.type || "simple-interest-graph");

    if (type === "simple-interest-graph") {
      renderSimpleInterestGraph(node, config);
      return;
    }

    if (type === "repayment-comparison") {
      renderRepaymentComparison(node, config);
      return;
    }

    if (type === "value-timeline" || type === "compound-value-timeline" || type === "depreciation-value-timeline") {
      renderValueTimeline(node, config);
      return;
    }

    clear(node);
    node.innerHTML = `<div class="diagram-placeholder">Financial diagram unavailable: ${type}</div>`;
  }

  window.MMT_FINANCIAL_ENGINE = { render };
})();
