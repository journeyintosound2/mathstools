/*
  CHHS Exam Builder — Area Question Bank
  --------------------------------------
  Save as:

  question-banks/area/index.js

  Requires:
  - engines/area/area-engine.js
*/

import {
  createQuestion,
  QUESTION_KINDS,
  SPACE_SIZES
} from "../../schemas/question.schema.js";

import {
  attachQuestionTranslations
} from "../../utils/translation.js";

const TOPIC = "Area";

const TYPE_LIST = [
  { id: "area-rectangles", label: "Area of rectangles and squares" },
  { id: "area-triangles", label: "Area of triangles" },
  { id: "area-parallelograms", label: "Area of parallelograms" },

  { id: "composite-rectangles-triangles", label: "Composite area: plane shapes" },
  { id: "area-worded-problems", label: "Worded area problems" },

  { id: "area-circles-radius", label: "Area of circles using radius" },
  { id: "area-circles-diameter", label: "Area of circles using diameter" },
  { id: "area-sectors", label: "Area of sectors" },
  { id: "area-semicircles", label: "Area of semicircles" },
  { id: "area-quadrants", label: "Area of quadrants" },
  { id: "curved-composite-area", label: "Composite area with circles, semicircles and quadrants" },

  { id: "area-trapeziums", label: "Area of trapeziums" },
  { id: "area-rhombuses", label: "Area of rhombuses" },
  { id: "area-kites", label: "Area of kites" },
  { id: "choose-area-units", label: "Area units: which one can’t be right?" },
  { id: "convert-area-units", label: "Convert metric units of area" },

  { id: "grid-count-area", label: "Find area by counting squares" },
  { id: "area-find-dimension", label: "Find a missing dimension from the area" },
  { id: "annulus-area", label: "Area of a ring (annulus)" },
  { id: "area-coverage", label: "Real-world coverage (paint/turf)" },
  { id: "error-spot-area", label: "Spot the error (reasoning)" },
  { id: "true-false-area", label: "Area facts: true or false (reasoning)" },
  { id: "multi-part-area", label: "Multi-part area problem" }
];

function randInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function choice(items) {
  return items[randInt(0, items.length - 1)];
}

function shuffle(items) {
  const arr = items.slice();

  for (let i = arr.length - 1; i > 0; i--) {
    const j = randInt(0, i);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }

  return arr;
}

function randomId(prefix = "area") {
  return crypto.randomUUID
    ? crypto.randomUUID()
    : `${prefix}-${Date.now()}-${Math.random()}`;
}

function makeBalancedPlan(typeIds, count) {
  const ids = typeIds.length ? typeIds.slice() : TYPE_LIST.map(t => t.id);
  const plan = [];

  let i = 0;
  while (plan.length < count) {
    plan.push(ids[i % ids.length]);
    i += 1;
  }

  return shuffle(plan);
}

function areaQuestion({
  type,
  marks = 1,
  prompt,
  answer,
  working = [],
  diagram = null,
  choices = null,
  space = SPACE_SIZES.MEDIUM
}) {
  return createQuestion({
    id: randomId(),
    topic: TOPIC,
    level: "mixed",
    type,
    marks,
    prompt,
    diagram,
    choices,
    answer,
    working,
    space,
    tags: ["area", type]
  });
}

function unitLabel(value, unit) {
  return `${value} ${unit}`;
}

function squareUnit(unit) {
  return `${unit}²`;
}

function areaLabel(value, unit) {
  return `${value} ${squareUnit(unit)}`;
}

function piAreaTerm(coefficient, unit = "") {
  const rounded = Math.round(coefficient * 1000) / 1000;
  if (rounded === 1) return `π${unit ? " " + squareUnit(unit) : ""}`;
  return `${rounded}π${unit ? " " + squareUnit(unit) : ""}`;
}

function approx(value, dp = 1) {
  return String(Math.sign(value) * Math.round(Math.abs(value) * 10 ** dp + 1e-7) / 10 ** dp);
}

function decimalArea(value, unit) {
  return `${approx(value, 1)} ${squareUnit(unit)}`;
}

function exactMode() {
  return Math.random() < 0.55;
}

function promptSuffix(exact) {
  return exact ? "Give your answer in terms of π." : "Give your answer correct to 1 decimal place.";
}

/* thin gaps between thousands, as in 10 000 */
function spaced(value) {
  return String(value).replace(/^\d{5,}/, m => m.replace(/\B(?=(\d{3})+$)/g, " "));
}

/* triangles with a right angle and whole sides: [height, how far along the foot is, sloping side] */
const SLOPES = [[4, 3, 5], [3, 4, 5], [8, 6, 10], [6, 8, 10], [12, 5, 13], [12, 9, 15], [15, 8, 17], [8, 15, 17], [12, 16, 20], [5, 12, 13]];

/* one from the list, and not the same one again until the others have been used */
const DECKS = new Map();
function deal(items) {
  let d = DECKS.get(items);
  if (!d || !d.length) DECKS.set(items, d = shuffle(items));
  return d.pop();
}

/* choices for a multiple-choice question: the right one, then the others while they are different and more than 0 */
function fourChoices(right, others) {
  const out = [right];
  others.forEach(x => { if (out.length < 4 && !out.includes(x) && parseFloat(x) > 0) out.push(x); });
  return shuffle(out);
}

function fourWrong(right, others) {
  return others.filter((v, i) => v !== right && v > 0 && others.indexOf(v) === i).slice(0, 3);
}

function areaDiagram(diagramType, config = {}) {
  return {
    engine: "area-engine",
    config: {
      diagramType,
      ...config
    }
  };
}

function cleanNumber(value, dp = 2) {
  if (Math.abs(value - Math.round(value)) < 1e-9) return String(Math.round(value));
  return String(Math.sign(value) * Math.round(Math.abs(value) * 10 ** dp + 1e-7) / 10 ** dp);
}

function money(value) {
  return `$${Number(value).toFixed(2)}`;
}

function edgeLabel(edge, text, dx = 0, dy = 0, className = "area-small-label") {
  return { edge, text, dx, dy, className };
}

function internalLine(from, to, className = "area-dash") {
  return { from, to, className };
}

function rightAngleMark(x, y, orientation = "bottom-right", size = 18) {
  return { x, y, orientation, size };
}

function customCompositeDiagram(points, edgeLabels = [], internalLines = [], rightAngles = [], dimensionArrows = [], pointLabels = []) {
  return areaDiagram("composite-straight", {
    points,
    edgeLabels,
    internalLines,
    rightAngles,
    dimensionArrows,
    pointLabels
  });
}

/* -----------------------------
   Rectangles, triangles and parallelograms
----------------------------- */

function areaRectanglesQuestion() {
  const unit = choice(["cm", "m", "mm"]);
  const square = Math.random() < 0.35;

  if (square) {
    const side = randInt(4, 18);
    const area = side * side;

    return areaQuestion({
      type: "area-rectangles",
      marks: 1,
      prompt: `Find the area of the square.`,
      diagram: areaDiagram("rectangle", {
        shape: "square",
        lengthLabel: unitLabel(side, unit),
        widthLabel: unitLabel(side, unit)
      }),
      answer: areaLabel(area, unit),
      working: [`A = l × b`, `A = ${side} × ${side} = ${area} ${squareUnit(unit)}.`],
      space: SPACE_SIZES.SMALL
    });
  }

  const length = randInt(5, 24);
  const width = randInt(3, 15);
  const area = length * width;

  return areaQuestion({
    type: "area-rectangles",
    marks: 1,
    prompt: `Find the area of the rectangle.`,
    diagram: areaDiagram("rectangle", {
      lengthLabel: unitLabel(length, unit),
      widthLabel: unitLabel(width, unit)
    }),
    answer: areaLabel(area, unit),
    working: [`A = l × b`, `A = ${length} × ${width} = ${area} ${squareUnit(unit)}.`],
    space: SPACE_SIZES.SMALL
  });
}

function areaTrianglesQuestion() {
  const unit = choice(["cm", "m", "mm"]);
  if (Math.random() < 0.5) {
    const [height, along, side] = choice(SLOPES);
    const base = along + randInt(2, 12);
    const area = base * height / 2;

    return areaQuestion({
      type: "area-triangles",
      marks: 2,
      prompt: `Find the area of the triangle.`,
      diagram: areaDiagram("triangle", {
        baseLabel: unitLabel(base, unit),
        heightLabel: unitLabel(height, unit),
        sideLabel: unitLabel(side, unit),
        foot: along / base
      }),
      answer: areaLabel(area, unit),
      working: [`A = ½ × b × h`, `A = ½ × ${base} × ${height} = ${area} ${squareUnit(unit)}.`, `The sloping side, ${unitLabel(side, unit)}, isn’t needed.`],
      space: SPACE_SIZES.MEDIUM
    });
  }
  const base = randInt(6, 24);
  const height = randInt(4, 16);
  const area = base * height / 2;

  return areaQuestion({
    type: "area-triangles",
    marks: 2,
    prompt: `Find the area of the triangle.`,
    diagram: areaDiagram("triangle", {
      baseLabel: unitLabel(base, unit),
      heightLabel: unitLabel(height, unit),
      oblique: Math.random() < 0.5
    }),
    answer: areaLabel(area, unit),
    working: [`A = ½ × b × h`, `A = ½ × ${base} × ${height} = ${area} ${squareUnit(unit)}.`],
    space: SPACE_SIZES.MEDIUM
  });
}

function areaParallelogramsQuestion() {
  const unit = choice(["cm", "m", "mm"]);
  if (Math.random() < 0.5) {
    const [height, along, side] = choice(SLOPES.filter(z => z[1] <= z[0]));
    const base = Math.max(6, along + randInt(3, 14));
    const area = base * height;

    return Object.assign(areaQuestion({
      type: "area-parallelograms",
      marks: 1,
      prompt: `Find the area of the parallelogram.`,
      diagram: areaDiagram("parallelogram", {
        baseLabel: unitLabel(base, unit),
        heightLabel: unitLabel(height, unit),
        sideLabel: unitLabel(side, unit),
        lean: along / base
      }),
      answer: areaLabel(area, unit),
      working: [`A = b × h`, `A = ${base} × ${height} = ${area} ${squareUnit(unit)}.`, `The sloping side, ${unitLabel(side, unit)}, isn’t needed.`],
      space: SPACE_SIZES.SMALL
    }), { mcDistractors: fourWrong(area, [base * side, area / 2, 2 * (base + side), side * height, area + base]).map(v => areaLabel(v, unit)) });
  }
  const base = randInt(6, 24);
  const height = randInt(4, 16);
  const area = base * height;

  return areaQuestion({
    type: "area-parallelograms",
    marks: 1,
    prompt: `Find the area of the parallelogram.`,
    diagram: areaDiagram("parallelogram", {
      baseLabel: unitLabel(base, unit),
      heightLabel: unitLabel(height, unit)
    }),
    answer: areaLabel(area, unit),
    working: [`A = b × h`, `A = ${base} × ${height} = ${area} ${squareUnit(unit)}.`],
    space: SPACE_SIZES.SMALL
  });
}

function compositeRectanglesTrianglesQuestion() {
  const unit = choice(["cm", "m"]);
  const shape = choice([
    "l-shape",
    "u-shape",
    "t-shape",
    "rectangle-triangle",
    "arrow-shape",
    "trapezium-strip",
    "rectangle-triangle-side",
    "frame-cutout",
    "notched-rectangle",
    "wide-arrow",
    "bowtie",
    "trapezium-plus-triangle",
    "rhombus-diagonals",
    "kite-diagonals",
    "kite-cutout",
    "parallelogram-rectangle"
  ]);

  if (shape === "kite-cutout") {
    const width = choice([14, 16, 18, 20]);
    const height = choice([10, 12]);
    const across = choice([6, 8, 10]);
    const up = choice([6, 8]);
    const area = width * height - across * up / 2;
    const s = 380 / width, x = 170, y = 90, cx = x + width * s / 2, y0 = y + (height - up) * s / 2, cy = y0 + up * s * 0.38;

    return areaQuestion({
      type: "composite-rectangles-triangles",
      marks: 2,
      prompt: `Find the shaded area.`,
      diagram: areaDiagram("composite-straight", {
        points: [{ x, y }, { x: x + width * s, y }, { x: x + width * s, y: y + height * s }, { x, y: y + height * s }],
        holes: [[{ x: cx, y: y0 }, { x: cx + across * s / 2, y: cy }, { x: cx, y: y0 + up * s }, { x: cx - across * s / 2, y: cy }]],
        internalLines: [internalLine({ x: cx - across * s / 2, y: cy }, { x: cx + across * s / 2, y: cy }), internalLine({ x: cx, y: y0 }, { x: cx, y: y0 + up * s })],
        edgeLabels: [
          edgeLabel([0, 1], unitLabel(width, unit), 0, -26),
          edgeLabel([1, 2], unitLabel(height, unit), 42, 0)
        ],
        pointLabels: [
          { x: cx - across * s / 4 + 2, y: cy - 12, text: String(across) },
          { x: cx + 14, y: y0 + up * s * 0.68, text: String(up) }
        ]
      }),
      answer: areaLabel(area, unit),
      working: [
        `Rectangle area = ${width} × ${height} = ${width * height} ${squareUnit(unit)}.`,
        `Kite area = ½ × ${across} × ${up} = ${across * up / 2} ${squareUnit(unit)}.`,
        `Shaded area = ${width * height} − ${across * up / 2} = ${area} ${squareUnit(unit)}.`
      ],
      space: SPACE_SIZES.MEDIUM
    });
  }

  if (shape === "parallelogram-rectangle") {
    const width = choice([10, 12, 14, 16]);
    const rectHeight = choice([4, 5, 6]);
    const slantHeight = choice([4, 5, 6]);
    const lean = choice([3, 4]);
    const area = width * rectHeight + width * slantHeight;
    const s = Math.min(330 / (width + lean), 250 / (rectHeight + slantHeight)), x = 230, y = 80 + slantHeight * s, h1 = rectHeight * s, h2 = slantHeight * s, w = width * s, k = lean * s;

    return areaQuestion({
      type: "composite-rectangles-triangles",
      marks: 2,
      prompt: `Find the area of the composite figure.`,
      diagram: customCompositeDiagram([
        { x: x + k, y: y - h2 }, { x: x + k + w, y: y - h2 }, { x: x + w, y }, { x: x + w, y: y + h1 }, { x, y: y + h1 }, { x, y }
      ], [
        edgeLabel([3, 4], unitLabel(width, unit), 0, 30)
      ], [
        internalLine({ x, y }, { x: x + w, y })
      ], [], [
        { from: { x: x - 34, y: y - h2 }, to: { x: x - 34, y }, text: unitLabel(slantHeight, unit), offset: -14, vertical: true },
        { from: { x: x - 34, y }, to: { x: x - 34, y: y + h1 }, text: unitLabel(rectHeight, unit), offset: -14, vertical: true }
      ]),
      answer: areaLabel(area, unit),
      working: [
        `Rectangle area = ${width} × ${rectHeight} = ${width * rectHeight} ${squareUnit(unit)}.`,
        `Parallelogram area = ${width} × ${slantHeight} = ${width * slantHeight} ${squareUnit(unit)}.`,
        `Total area = ${area} ${squareUnit(unit)}.`
      ],
      space: SPACE_SIZES.MEDIUM
    });
  }

  if (shape === "trapezium-strip") {
    const left = choice([18, 20, 22, 25]);
    const right = choice([10, 12, 14, 16]);
    const distance = choice([8, 10, 12, 14]);
    const area = (left + right) / 2 * distance;
    const pts = [
      { x: 170, y: 315 },
      { x: 170, y: 95 },
      { x: 520, y: 150 },
      { x: 520, y: 315 }
    ];

    return areaQuestion({
      type: "composite-rectangles-triangles",
      marks: 2,
      prompt: `Find the area of the composite figure.`,
      diagram: customCompositeDiagram(pts, [
        edgeLabel([3, 0], unitLabel(distance, unit), 0, 32),
        edgeLabel([0, 1], unitLabel(left, unit), -44, 0),
        edgeLabel([2, 3], unitLabel(right, unit), 44, 0)
      ], [], [
        rightAngleMark(170, 315, "bottom-right"),
        rightAngleMark(520, 315, "bottom-left")
      ]),
      answer: areaLabel(area, unit),
      working: [
        `The parallel sides are ${left} ${unit} and ${right} ${unit}.`,
        `The perpendicular distance between them is ${distance} ${unit}.`,
        `Area = ½ × (${left} + ${right}) × ${distance} = ${area} ${squareUnit(unit)}.`
      ],
      space: SPACE_SIZES.MEDIUM
    });
  }

  if (shape === "rectangle-triangle-side") {
    const rectWidth = choice([8, 10, 12]);
    const height = choice([8, 10, 12, 14]);
    const totalWidth = rectWidth + choice([5, 6, 7, 8]);
    const triangleWidth = totalWidth - rectWidth;
    const area = rectWidth * height + triangleWidth * height / 2;
    const x = 150;
    const y = 120;
    const sx = 360 / totalWidth;
    const sy = 190 / height;
    const pts = [
      { x, y },
      { x: x + rectWidth * sx, y },
      { x: x + totalWidth * sx, y: y + height * sy / 2 },
      { x: x + rectWidth * sx, y: y + height * sy },
      { x, y: y + height * sy }
    ];

    return areaQuestion({
      type: "composite-rectangles-triangles",
      marks: 2,
      prompt: `Find the area of the composite figure.`,
      diagram: customCompositeDiagram(pts, [
        edgeLabel([0, 1], unitLabel(rectWidth, unit), 0, -24),
        edgeLabel([4, 0], unitLabel(height, unit), -42, 0)
      ], [
        internalLine({ x: x + rectWidth * sx, y }, { x: x + rectWidth * sx, y: y + height * sy })
      ], [], [
        { from: { x, y: y + height * sy + 40 }, to: { x: x + totalWidth * sx, y: y + height * sy + 40 }, text: unitLabel(totalWidth, unit), offset: 18 }
      ]),
      answer: areaLabel(area, unit),
      working: [
        `Rectangle area = ${rectWidth} × ${height} = ${rectWidth * height} ${squareUnit(unit)}.`,
        `Triangle base = ${totalWidth} − ${rectWidth} = ${triangleWidth} ${unit}.`,
        `Triangle area = ½ × ${triangleWidth} × ${height} = ${triangleWidth * height / 2} ${squareUnit(unit)}.`,
        `Total area = ${area} ${squareUnit(unit)}.`
      ],
      space: SPACE_SIZES.MEDIUM
    });
  }

  if (shape === "frame-cutout") {
    const outerW = choice([30, 36, 40, 46]);
    const outerH = choice([50, 60, 72]);
    const innerW = choice([10, 14, 18, 20]);
    const innerH = choice([22, 30, 36, 46]);
    const area = outerW * outerH - innerW * innerH;
    const pts = [
      { x: 180, y: 70 }, { x: 520, y: 70 }, { x: 520, y: 335 }, { x: 180, y: 335 }
    ];
    const x1 = 300, y1 = 135, x2 = 400, y2 = 270;

    return areaQuestion({
      type: "composite-rectangles-triangles",
      marks: 2,
      prompt: `Find the shaded area.`,
      diagram: areaDiagram("composite-straight", {
        points: pts,
        holes: [[{ x: x1, y: y1 }, { x: x2, y: y1 }, { x: x2, y: y2 }, { x: x1, y: y2 }]],
        edgeLabels: [
          edgeLabel([0, 1], unitLabel(outerW, unit), 0, -26),
          edgeLabel([1, 2], unitLabel(outerH, unit), 40, 0)
        ],
        pointLabels: [
          { x: (x1 + x2) / 2, y: y1 + 22, text: unitLabel(innerW, unit) },
          { x: (x1 + x2) / 2, y: (y1 + y2) / 2, text: unitLabel(innerH, unit) }
        ]
      }),
      answer: areaLabel(area, unit),
      working: [
        `Outer rectangle area = ${outerW} × ${outerH} = ${outerW * outerH} ${squareUnit(unit)}.`,
        `Inner rectangle area = ${innerW} × ${innerH} = ${innerW * innerH} ${squareUnit(unit)}.`,
        `Shaded area = ${outerW * outerH} − ${innerW * innerH} = ${area} ${squareUnit(unit)}.`
      ],
      space: SPACE_SIZES.MEDIUM
    });
  }

  if (shape === "notched-rectangle") {
    const width = choice([8, 9, 10, 12]);
    const height = choice([10, 12, 14]);
    const notchDepth = choice([5, 6, 7]);
    const area = width * height - width * notchDepth / 2;
    const pts = [
      { x: 215, y: 90 }, { x: 505, y: 90 }, { x: 505, y: 320 },
      { x: 360, y: 320 - notchDepth * 230 / height }, { x: 215, y: 320 }
    ];

    return areaQuestion({
      type: "composite-rectangles-triangles",
      marks: 2,
      prompt: `Find the area of the composite figure.`,
      diagram: customCompositeDiagram(pts, [
        edgeLabel([0, 1], unitLabel(width, unit), 0, -24),
        edgeLabel([1, 2], unitLabel(height, unit), 40, 0)
      ], [], [], [
        // How far the cut goes in, from the bottom edge. (It was drawn from the top edge down to the cut, which is a different length.)
        { from: { x: 360, y: 320 - notchDepth * 230 / height }, to: { x: 360, y: 320 }, text: unitLabel(notchDepth, unit), offset: 26, vertical: true }
      ]),
      answer: areaLabel(area, unit),
      working: [
        `Outer rectangle area = ${width} × ${height} = ${width * height} ${squareUnit(unit)}.`,
        `Triangular cut-out area = ½ × ${width} × ${notchDepth} = ${width * notchDepth / 2} ${squareUnit(unit)}.`,
        `Area = ${area} ${squareUnit(unit)}.`
      ],
      space: SPACE_SIZES.MEDIUM
    });
  }

  if (shape === "wide-arrow") {
    const rectLength = choice([18, 20, 25]);
    const rectHeight = choice([4, 5, 6]);
    const triangleLength = choice([6, 8, 10]);
    const triangleHeight = rectHeight * 3;
    const area = rectLength * rectHeight + triangleLength * triangleHeight / 2;
    const x = 180;
    const y = 170;
    const sx = 330 / (rectLength + triangleLength);
    const sy = 135 / triangleHeight;
    const midY = y + triangleHeight * sy / 2;
    const pts = [
      { x, y: midY },
      { x: x + triangleLength * sx, y },
      { x: x + triangleLength * sx, y: midY - rectHeight * sy / 2 },
      { x: x + (triangleLength + rectLength) * sx, y: midY - rectHeight * sy / 2 },
      { x: x + (triangleLength + rectLength) * sx, y: midY + rectHeight * sy / 2 },
      { x: x + triangleLength * sx, y: midY + rectHeight * sy / 2 },
      { x: x + triangleLength * sx, y: y + triangleHeight * sy }
    ];

    return areaQuestion({
      type: "composite-rectangles-triangles",
      marks: 2,
      prompt: `Find the area of the composite figure.`,
      diagram: customCompositeDiagram(pts, [
        edgeLabel([3, 4], unitLabel(rectHeight, unit), 38, 0),
        edgeLabel([2, 3], unitLabel(rectLength, unit), 0, -26),
        edgeLabel([2, 5], unitLabel(triangleHeight, unit), -34, 0)
      ], [
        internalLine(pts[2], pts[5])
      ], [], [
        // The triangular arrow head is treated as a triangle with a vertical base.
        // Its perpendicular height is the horizontal distance from the tip to that base,
        // so the dimension arrow must be horizontal rather than along the sloping side.
        {
          from: { x: pts[0].x, y: pts[0].y - 60 },
          to: { x: pts[2].x, y: pts[0].y - 60 },
          text: unitLabel(triangleLength, unit),
          offset: -14
        }
      ]),
      answer: areaLabel(area, unit),
      working: [
        `Rectangle area = ${rectLength} × ${rectHeight} = ${rectLength * rectHeight} ${squareUnit(unit)}.`,
        `Triangle area = ½ × ${triangleLength} × ${triangleHeight} = ${triangleLength * triangleHeight / 2} ${squareUnit(unit)}.`,
        `Total area = ${area} ${squareUnit(unit)}.`
      ],
      space: SPACE_SIZES.MEDIUM
    });
  }

  if (shape === "bowtie") {
    const halfWidth = choice([7, 8, 9, 10]);
    const height = choice([6, 8, 10]);
    const area = halfWidth * height;
    const cx = 360;
    const cy = 220;
    const pts = [
      { x: cx - halfWidth * 16, y: cy - height * 10 },
      { x: cx, y: cy },
      { x: cx - halfWidth * 16, y: cy + height * 10 },
      { x: cx + halfWidth * 16, y: cy + height * 10 },
      { x: cx, y: cy },
      { x: cx + halfWidth * 16, y: cy - height * 10 }
    ];

    return areaQuestion({
      type: "composite-rectangles-triangles",
      marks: 2,
      prompt: `Find the total shaded area.`,
      diagram: areaDiagram("composite-straight", {
        bowtie: true,
        points: pts,
        edgeLabels: [
          edgeLabel([0, 2], unitLabel(height, unit), -36, 0),
          edgeLabel([5, 3], unitLabel(height, unit), 36, 0)
        ],
        dimensionArrows: [
          { from: { x: pts[2].x, y: pts[2].y + 32 }, to: { x: cx, y: pts[2].y + 32 }, text: unitLabel(halfWidth, unit), offset: 15 },
          { from: { x: cx, y: pts[3].y + 32 }, to: { x: pts[3].x, y: pts[3].y + 32 }, text: unitLabel(halfWidth, unit), offset: 15 }
        ]
      }),
      answer: areaLabel(area, unit),
      working: [
        `Each triangle area = ½ × ${halfWidth} × ${height} = ${halfWidth * height / 2} ${squareUnit(unit)}.`,
        `There are two congruent triangles.`,
        `Total area = ${area} ${squareUnit(unit)}.`
      ],
      space: SPACE_SIZES.MEDIUM
    });
  }

  if (shape === "trapezium-plus-triangle") {
    return advancedCompositeAreaQuestion("composite-rectangles-triangles");
  }

  if (shape === "rhombus-diagonals") {
    const q = areaRhombusesQuestion();
    return { ...q, type: "composite-rectangles-triangles" };
  }

  if (shape === "kite-diagonals") {
    const q = areaKitesQuestion();
    return { ...q, type: "composite-rectangles-triangles" };
  }

  if (shape === "rectangle-triangle") {
    const width = randInt(10, 20);
    const rectHeight = randInt(5, 12);
    const triangleHeight = randInt(4, 10);
    const area = width * rectHeight + width * triangleHeight / 2;

    return areaQuestion({
      type: "composite-rectangles-triangles",
      marks: 2,
      prompt: `Find the area of the composite figure.`,
      diagram: areaDiagram("composite-straight", {
        shape: "rectangle-triangle",
        baseLabel: unitLabel(width, unit),
        heightLabel: unitLabel(rectHeight, unit),
        triangleHeightLabel: unitLabel(triangleHeight, unit)
      }),
      answer: areaLabel(area, unit),
      working: [
        `Rectangle area = ${width} × ${rectHeight} = ${width * rectHeight} ${squareUnit(unit)}.`,
        `Triangle area = ½ × ${width} × ${triangleHeight} = ${width * triangleHeight / 2} ${squareUnit(unit)}.`,
        `Total area = ${area} ${squareUnit(unit)}.`
      ],
      space: SPACE_SIZES.MEDIUM
    });
  }

  if (shape === "u-shape") {
    const width = choice([18, 20, 24, 28]);
    const height = choice([14, 16, 18, 20]);
    const cutWidth = choice([6, 8, 10]);
    const cutDepth = choice([6, 8, 10, 12]);
    const area = width * height - cutWidth * cutDepth;
    const x = 150;
    const y = 105;
    const sx = 420 / width;
    const sy = 220 / height;
    const leftArm = (width - cutWidth) / 2;
    const pts = [
      { x, y },
      { x: x + width * sx, y },
      { x: x + width * sx, y: y + height * sy },
      { x: x + (leftArm + cutWidth) * sx, y: y + height * sy },
      { x: x + (leftArm + cutWidth) * sx, y: y + (height - cutDepth) * sy },
      { x: x + leftArm * sx, y: y + (height - cutDepth) * sy },
      { x: x + leftArm * sx, y: y + height * sy },
      { x, y: y + height * sy }
    ];

    return areaQuestion({
      type: "composite-rectangles-triangles",
      marks: 2,
      prompt: `Find the area of the composite figure.`,
      diagram: customCompositeDiagram(pts, [
        edgeLabel([0, 1], unitLabel(width, unit), 0, -28),
        edgeLabel([1, 2], unitLabel(height, unit), 42, 0),
        edgeLabel([4, 5], unitLabel(cutWidth, unit), 0, -24),
        edgeLabel([5, 6], unitLabel(cutDepth, unit), -42, 0)
      ]),
      answer: areaLabel(area, unit),
      working: [
        `Outer rectangle area = ${width} × ${height} = ${width * height} ${squareUnit(unit)}.`,
        `Cut-out area = ${cutWidth} × ${cutDepth} = ${cutWidth * cutDepth} ${squareUnit(unit)}.`,
        `Area = ${width * height} − ${cutWidth * cutDepth} = ${area} ${squareUnit(unit)}.`
      ],
      space: SPACE_SIZES.MEDIUM
    });
  }

  if (shape === "t-shape") {
    const topWidth = choice([18, 20, 24, 30]);
    const topHeight = choice([4, 5, 6]);
    const stemWidth = choice([6, 8, 10]);
    const stemHeight = choice([10, 12, 14, 16]);
    const area = topWidth * topHeight + stemWidth * stemHeight;
    const x = 150;
    const y = 100;
    const sx = 420 / topWidth;
    const sy = 250 / (topHeight + stemHeight);
    const side = (topWidth - stemWidth) / 2;
    const pts = [
      { x, y },
      { x: x + topWidth * sx, y },
      { x: x + topWidth * sx, y: y + topHeight * sy },
      { x: x + (side + stemWidth) * sx, y: y + topHeight * sy },
      { x: x + (side + stemWidth) * sx, y: y + (topHeight + stemHeight) * sy },
      { x: x + side * sx, y: y + (topHeight + stemHeight) * sy },
      { x: x + side * sx, y: y + topHeight * sy },
      { x, y: y + topHeight * sy }
    ];

    return areaQuestion({
      type: "composite-rectangles-triangles",
      marks: 2,
      prompt: `Find the area of the composite figure.`,
      diagram: customCompositeDiagram(pts, [
        edgeLabel([0, 1], unitLabel(topWidth, unit), 0, -26),
        edgeLabel([1, 2], unitLabel(topHeight, unit), 36, 0),
        edgeLabel([4, 5], unitLabel(stemWidth, unit), 0, 30),
        edgeLabel([3, 4], unitLabel(stemHeight, unit), 46, 0)
      ]),
      answer: areaLabel(area, unit),
      working: [
        `Top rectangle area = ${topWidth} × ${topHeight} = ${topWidth * topHeight} ${squareUnit(unit)}.`,
        `Stem area = ${stemWidth} × ${stemHeight} = ${stemWidth * stemHeight} ${squareUnit(unit)}.`,
        `Total area = ${area} ${squareUnit(unit)}.`
      ],
      space: SPACE_SIZES.MEDIUM
    });
  }

  if (shape === "arrow-shape") {
    const rectLength = choice([14, 16, 18, 20]);
    const height = choice([6, 8, 10]);
    const triangleLength = choice([5, 6, 8]);
    const area = rectLength * height + triangleLength * height / 2;
    const x = 150;
    const y = 130;
    const sx = 360 / (rectLength + triangleLength);
    const sy = 180 / height;
    const pts = [
      { x, y },
      { x: x + rectLength * sx, y },
      { x: x + (rectLength + triangleLength) * sx, y: y + height * sy / 2 },
      { x: x + rectLength * sx, y: y + height * sy },
      { x, y: y + height * sy }
    ];

    return areaQuestion({
      type: "composite-rectangles-triangles",
      marks: 2,
      prompt: `Find the area of the composite figure.`,
      diagram: customCompositeDiagram(pts, [
        edgeLabel([0, 1], unitLabel(rectLength, unit), 0, -28),
        edgeLabel([4, 0], unitLabel(height, unit), -42, 0)
      ], [
        internalLine({ x: x + rectLength * sx, y }, { x: x + rectLength * sx, y: y + height * sy })
      ], [], [
        // How far the point sticks out, not the length of its sloping side.
        { from: { x: x + rectLength * sx, y: y + height * sy + 36 }, to: { x: x + (rectLength + triangleLength) * sx, y: y + height * sy + 36 }, text: unitLabel(triangleLength, unit), offset: 18 }
      ]),
      answer: areaLabel(area, unit),
      working: [
        `Rectangle area = ${rectLength} × ${height} = ${rectLength * height} ${squareUnit(unit)}.`,
        `Triangle area = ½ × ${triangleLength} × ${height} = ${triangleLength * height / 2} ${squareUnit(unit)}.`,
        `Total area = ${area} ${squareUnit(unit)}.`
      ],
      space: SPACE_SIZES.MEDIUM
    });
  }

  const top = randInt(14, 24);
  const leftHeight = randInt(8, 16);
  const rightHeight = randInt(4, leftHeight - 2);
  const notchWidth = randInt(4, 9);
  const bottom = top - notchWidth;
  const area = bottom * leftHeight + notchWidth * rightHeight;

  return areaQuestion({
    type: "composite-rectangles-triangles",
    marks: 2,
    prompt: `Find the area of the composite figure.`,
    diagram: areaDiagram("composite-straight", {
      shape: "l-shape",
      topLabel: unitLabel(top, unit),
      leftHeightLabel: unitLabel(leftHeight, unit),
      rightHeightLabel: unitLabel(rightHeight, unit),
      notchWidthLabel: unitLabel(notchWidth, unit),
      bottomLabel: unitLabel(bottom, unit)
    }),
    answer: areaLabel(area, unit),
    working: [
      `Split the shape into two rectangles.`,
      `Area = ${bottom} × ${leftHeight} + ${notchWidth} × ${rightHeight}.`,
      `Area = ${area} ${squareUnit(unit)}.`
    ],
    space: SPACE_SIZES.MEDIUM
  });
}

function areaWordedProblemsQuestion() {
  const unit = choice(["m", "cm"]);
  const mode = choice(["tiling", "path-around-garden", "wall-cutout", "concrete-path", "perimeter-to-area"]);

  if (mode === "tiling") {
    const length = choice([5, 6, 8, 10]);
    const width = choice([2.5, 3, 3.5, 4, 4.5]);
    const area = length * width;
    const cost = choice([32.85, 40, 48, 72.45, 74].filter(c => Math.abs(area * c * 100 - Math.round(area * c * 100)) < 1e-6));
    const total = area * cost;

    return areaQuestion({
      type: "area-worded-problems",
      marks: 3,
      prompt: `A rectangular room is ${length} m long and ${width} m wide. Tiles cost ${money(cost)} per square metre. Find the cost of tiling the room.`,
      answer: money(total),
      working: [`Area = ${length} × ${width} = ${cleanNumber(area)} m².`, `Cost = ${cleanNumber(area)} × ${money(cost)} = ${money(total)}.`],
      space: SPACE_SIZES.LARGE
    });
  }

  if (mode === "path-around-garden") {
    const length = choice([7, 8, 9, 10, 12]);
    const width = choice([3, 4, 5, 6]);
    const path = choice([1, 1.5, 2]);
    const outerLength = length + 2 * path;
    const outerWidth = width + 2 * path;
    const area = outerLength * outerWidth - length * width;

    return areaQuestion({
      type: "area-worded-problems",
      marks: 3,
      prompt: `A rectangular garden is ${length} m long and ${width} m wide. A path ${path} m wide is built around the garden. What is the area of the path?`,
      answer: areaLabel(cleanNumber(area), "m"),
      working: [`Outer rectangle = ${outerLength} m by ${outerWidth} m.`, `Outer area = ${cleanNumber(outerLength * outerWidth)} m².`, `Garden area = ${length} × ${width} = ${length * width} m².`, `Path area = ${cleanNumber(area)} m².`],
      space: SPACE_SIZES.LARGE
    });
  }

  if (mode === "wall-cutout") {
    const length = choice([4.8, 5.2, 6, 7.5]);
    const width = choice([2.4, 2.7, 3, 3.2]);
    const doorHeight = choice([2, 2.1, 2.2]);
    const doorWidth = choice([0.8, 0.9, 1]);
    const area = length * width - doorHeight * doorWidth;

    return areaQuestion({
      type: "area-worded-problems",
      marks: 3,
      prompt: `A rectangular wall is ${length} m by ${width} m. A doorway ${doorHeight} m by ${doorWidth} m is cut into it. What area of wall remains?`,
      answer: areaLabel(cleanNumber(area), "m"),
      working: [`Wall area = ${length} × ${width} = ${cleanNumber(length * width)} m².`, `Doorway area = ${doorHeight} × ${doorWidth} = ${cleanNumber(doorHeight * doorWidth)} m².`, `Remaining area = ${cleanNumber(area)} m².`],
      space: SPACE_SIZES.LARGE
    });
  }

  if (mode === "concrete-path") {
    const length = choice([9, 10, 12, 15]);
    const width = choice([1.2, 1.5, 2]);
    const cost = choice([40, 48, 52.5, 65]);
    const area = length * width;
    const total = area * cost;

    return areaQuestion({
      type: "area-worded-problems",
      marks: 3,
      prompt: `A rectangular path is ${length} m long and ${width} m wide. Concrete costs ${money(cost)} per square metre. Find the cost of concreting the path.`,
      answer: money(total),
      working: [`Area = ${length} × ${width} = ${cleanNumber(area)} m².`, `Cost = ${cleanNumber(area)} × ${money(cost)} = ${money(total)}.`],
      space: SPACE_SIZES.LARGE
    });
  }

  const perimeter = choice([48, 60, 72, 84, 96]);
  const side = perimeter / 4;
  const area = side * side;

  return areaQuestion({
    type: "area-worded-problems",
    marks: 2,
    prompt: `The perimeter of a square is ${perimeter} m. Find the area of the square.`,
    answer: areaLabel(area, "m"),
    working: [`Side length = ${perimeter} ÷ 4 = ${side} m.`, `Area = ${side} × ${side} = ${area} m².`],
    space: SPACE_SIZES.MEDIUM
  });
}

/* -----------------------------
   Circles and curved area
----------------------------- */

function areaCirclesRadiusQuestion() {
  const unit = choice(["cm", "m"]);
  const radius = randInt(3, 15);
  const exact = exactMode();
  const exactAnswer = piAreaTerm(radius * radius, unit);
  const decimalAnswer = decimalArea(Math.PI * radius * radius, unit);

  return areaQuestion({
    type: "area-circles-radius",
    marks: 2,
    prompt: `Find the area of the circle. ${promptSuffix(exact)}`,
    diagram: areaDiagram("circle", {
      given: "radius",
      radius,
      radiusLabel: unitLabel(radius, unit),
      unit
    }),
    answer: exact ? exactAnswer : decimalAnswer,
    working: exact
      ? [`A = πr²`, `A = π × ${radius}² = ${exactAnswer}.`]
      : [`A = πr²`, `A = π × ${radius}²`, `A ≈ ${decimalAnswer}.`],
    space: SPACE_SIZES.MEDIUM
  });
}

function areaCirclesDiameterQuestion() {
  const unit = choice(["cm", "m"]);
  const radius = randInt(3, 12);
  const diameter = radius * 2;
  const exact = exactMode();
  const exactAnswer = piAreaTerm(radius * radius, unit);
  const decimalAnswer = decimalArea(Math.PI * radius * radius, unit);

  return areaQuestion({
    type: "area-circles-diameter",
    marks: 2,
    prompt: `Find the area of the circle. ${promptSuffix(exact)}`,
    diagram: areaDiagram("circle", {
      given: "diameter",
      diameter,
      diameterLabel: unitLabel(diameter, unit),
      unit
    }),
    answer: exact ? exactAnswer : decimalAnswer,
    working: exact
      ? [`Radius = ${diameter} ÷ 2 = ${radius} ${unit}.`, `A = πr²`, `A = π × ${radius}² = ${exactAnswer}.`]
      : [`Radius = ${diameter} ÷ 2 = ${radius} ${unit}.`, `A = πr²`, `A = π × ${radius}²`, `A ≈ ${decimalAnswer}.`],
    space: SPACE_SIZES.MEDIUM
  });
}

function areaSectorsQuestion() {
  const unit = choice(["cm", "m"]);
  const exact = exactMode();
  let angle, radius, coefficient;
  // An exact answer has to be exact: 30° and a radius of 4 is 4/3 of π, and 1.333π isn't that.
  do {
    angle = choice([30, 45, 60, 90, 120, 180, 270, 40, 72, 100, 135, 150, 200, 240]);
    radius = randInt(4, 14);
    coefficient = angle / 360 * radius * radius;
  } while (exact && Math.abs(coefficient * 100 - Math.round(coefficient * 100)) > 1e-9);
  const exactAnswer = piAreaTerm(coefficient, unit);
  const decimalAnswer = decimalArea(coefficient * Math.PI, unit);

  return areaQuestion({
    type: "area-sectors",
    marks: 2,
    prompt: `Find the area of the sector. ${promptSuffix(exact)}`,
    diagram: areaDiagram("sector", {
      angle,
      radius,
      radiusLabel: unitLabel(radius, unit),
      unit
    }),
    answer: exact ? exactAnswer : decimalAnswer,
    working: exact
      ? [`A = θ/360 × πr²`, `A = ${angle}/360 × π × ${radius}² = ${exactAnswer}.`]
      : [`A = θ/360 × πr²`, `A = ${angle}/360 × π × ${radius}²`, `A ≈ ${decimalAnswer}.`],
    space: SPACE_SIZES.MEDIUM
  });
}

function areaSemicirclesQuestion() {
  const unit = choice(["cm", "m"]);
  const radius = randInt(4, 16);
  const coefficient = radius * radius / 2;
  const exact = exactMode();
  const exactAnswer = piAreaTerm(coefficient, unit);
  const decimalAnswer = decimalArea(coefficient * Math.PI, unit);

  return areaQuestion({
    type: "area-semicircles",
    marks: 2,
    prompt: `Find the area of the semicircle. ${promptSuffix(exact)}`,
    diagram: areaDiagram("partial-circle", {
      shape: "semicircle",
      radius,
      radiusLabel: unitLabel(radius, unit),
      unit
    }),
    answer: exact ? exactAnswer : decimalAnswer,
    working: exact
      ? [`A = ½ × πr²`, `A = ½ × π × ${radius}² = ${exactAnswer}.`]
      : [`A = ½ × πr²`, `A = ½ × π × ${radius}²`, `A ≈ ${decimalAnswer}.`],
    space: SPACE_SIZES.MEDIUM
  });
}

function areaQuadrantsQuestion() {
  const unit = choice(["cm", "m"]);
  const radius = randInt(4, 16);
  const coefficient = radius * radius / 4;
  const exact = exactMode();
  const exactAnswer = piAreaTerm(coefficient, unit);
  const decimalAnswer = decimalArea(coefficient * Math.PI, unit);

  return areaQuestion({
    type: "area-quadrants",
    marks: 2,
    prompt: `Find the area of the quadrant. ${promptSuffix(exact)}`,
    diagram: areaDiagram("partial-circle", {
      shape: "quadrant",
      radius,
      radiusLabel: unitLabel(radius, unit),
      unit
    }),
    answer: exact ? exactAnswer : decimalAnswer,
    working: exact
      ? [`A = ¼ × πr²`, `A = ¼ × π × ${radius}² = ${exactAnswer}.`]
      : [`A = ¼ × πr²`, `A = ¼ × π × ${radius}²`, `A ≈ ${decimalAnswer}.`],
    space: SPACE_SIZES.MEDIUM
  });
}

function curvedCompositeAreaQuestion() {
  const unit = choice(["cm", "m"]);
  const shape = choice(["rectangle-semicircle", "square-minus-quadrant", "annulus", "semicircle", "stadium", "rectangle-semicircle-cutout"]);

  if (shape === "square-minus-quadrant") {
    const side = choice([6, 8, 10, 12, 14]);
    const exact = exactMode();
    const exactAnswer = `(${side * side} − ${piAreaTerm(side * side / 4)}) ${squareUnit(unit)}`;
    const decimalAnswer = decimalArea(side * side - Math.PI * side * side / 4, unit);

    return areaQuestion({
      type: "curved-composite-area",
      marks: 3,
      prompt: `Find the shaded area. ${promptSuffix(exact)}`,
      diagram: areaDiagram("curved-composite", {
        shape: "square-minus-quadrant",
        side,
        sideLabel: unitLabel(side, unit),
        unit
      }),
      answer: exact ? exactAnswer : decimalAnswer,
      working: exact
        ? [`Square area = ${side}² = ${side * side} ${squareUnit(unit)}.`, `Quadrant area = ${piAreaTerm(side * side / 4, unit)}.`, `Shaded area = ${exactAnswer}.`]
        : [`Square area = ${side}² = ${side * side} ${squareUnit(unit)}.`, `Quadrant area = ¼ × π × ${side}².`, `Shaded area ≈ ${decimalAnswer}.`],
      space: SPACE_SIZES.LARGE
    });
  }

  if (shape === "annulus") {
    const outer = choice([10, 12, 15, 18, 20]);
    const inner = choice([3, 4, 5, 6, 8]);
    const exact = exactMode();
    const coefficient = outer * outer - inner * inner;
    const exactAnswer = piAreaTerm(coefficient, unit);
    const decimalAnswer = decimalArea(Math.PI * coefficient, unit);

    return areaQuestion({
      type: "curved-composite-area",
      marks: 3,
      prompt: `Find the shaded area. ${promptSuffix(exact)}`,
      diagram: areaDiagram("curved-composite", {
        shape: "annulus",
        outerLabel: unitLabel(outer, unit),
        innerLabel: unitLabel(inner, unit),
        unit
      }),
      answer: exact ? exactAnswer : decimalAnswer,
      working: exact
        ? [`Outer circle area = ${piAreaTerm(outer * outer, unit)}.`, `Inner circle area = ${piAreaTerm(inner * inner, unit)}.`, `Shaded area = ${exactAnswer}.`]
        : [`Outer circle area = π × ${outer}².`, `Inner circle area = π × ${inner}².`, `Shaded area ≈ ${decimalAnswer}.`],
      space: SPACE_SIZES.LARGE
    });
  }

  if (shape === "semicircle") {
    const diameter = choice([10, 12, 14, 16, 20, 24]);
    const radius = diameter / 2;
    const exact = exactMode();
    const coefficient = radius * radius / 2;
    const exactAnswer = piAreaTerm(coefficient, unit);
    const decimalAnswer = decimalArea(Math.PI * coefficient, unit);

    return areaQuestion({
      type: "curved-composite-area",
      marks: 2,
      prompt: `Find the shaded area of the semicircle. ${promptSuffix(exact)}`,
      diagram: areaDiagram("curved-composite", {
        shape: "semicircle",
        diameterLabel: unitLabel(diameter, unit),
        unit
      }),
      answer: exact ? exactAnswer : decimalAnswer,
      working: exact
        ? [`Radius = ${diameter} ÷ 2 = ${radius} ${unit}.`, `Area = ½ × π × ${radius}² = ${exactAnswer}.`]
        : [`Radius = ${diameter} ÷ 2 = ${radius} ${unit}.`, `Area = ½ × π × ${radius}².`, `Area ≈ ${decimalAnswer}.`],
      space: SPACE_SIZES.MEDIUM
    });
  }

  if (shape === "stadium") {
    const straightLength = choice([8, 10, 12, 14, 16]);
    const diameter = choice([4, 6, 8, 10]);
    const radius = diameter / 2;
    const exact = exactMode();
    const rectangleArea = straightLength * diameter;
    const exactAnswer = `(${rectangleArea} + ${piAreaTerm(radius * radius)}) ${squareUnit(unit)}`;
    const decimalAnswer = decimalArea(rectangleArea + Math.PI * radius * radius, unit);

    return areaQuestion({
      type: "curved-composite-area",
      marks: 3,
      prompt: `Find the area of the composite figure. ${promptSuffix(exact)}`,
      diagram: areaDiagram("curved-composite", {
        shape: "stadium",
        lengthLabel: unitLabel(straightLength, unit),
        diameterLabel: unitLabel(diameter, unit),
        unit
      }),
      answer: exact ? exactAnswer : decimalAnswer,
      working: exact
        ? [`Rectangle area = ${straightLength} × ${diameter} = ${rectangleArea} ${squareUnit(unit)}.`, `The two semicircles make one circle with radius ${radius} ${unit}.`, `Circle area = ${piAreaTerm(radius * radius, unit)}.`, `Total area = ${exactAnswer}.`]
        : [`Rectangle area = ${rectangleArea} ${squareUnit(unit)}.`, `The two semicircles make one circle with radius ${radius} ${unit}.`, `Total area ≈ ${decimalAnswer}.`],
      space: SPACE_SIZES.LARGE
    });
  }

  if (shape === "rectangle-semicircle-cutout") {
    const width = choice([20, 30, 40, 50]);
    const height = choice([20, 30, 40]);
    const notchDiameter = height / 2;
    const radius = notchDiameter / 2;
    const exact = exactMode();
    const rectangleArea = width * height;
    const exactAnswer = `(${rectangleArea} − ${piAreaTerm(radius * radius)}) ${squareUnit(unit)}`;
    const decimalAnswer = decimalArea(rectangleArea - Math.PI * radius * radius, unit);

    return areaQuestion({
      type: "curved-composite-area",
      marks: 3,
      prompt: `Find the shaded area. ${promptSuffix(exact)}`,
      diagram: areaDiagram("curved-composite", {
        shape: "rectangle-semicircle-cutout",
        widthLabel: unitLabel(width, unit),
        heightLabel: unitLabel(height, unit),
        notchLabel: unitLabel(notchDiameter, unit),
        unit
      }),
      answer: exact ? exactAnswer : decimalAnswer,
      working: exact
        ? [`Rectangle area = ${width} × ${height} = ${rectangleArea} ${squareUnit(unit)}.`, `Two semicircular cutouts make one circle with radius ${radius} ${unit}.`, `Cut-out area = ${piAreaTerm(radius * radius, unit)}.`, `Shaded area = ${exactAnswer}.`]
        : [`Rectangle area = ${rectangleArea} ${squareUnit(unit)}.`, `Two semicircular cutouts make one circle with radius ${radius} ${unit}.`, `Shaded area ≈ ${decimalAnswer}.`],
      space: SPACE_SIZES.LARGE
    });
  }

  const width = choice([8, 10, 12, 14, 16]);
  const height = choice([4, 6, 8, 10]);
  const radius = height / 2;
  const exact = exactMode();
  const rectangleArea = width * height;
  const exactAnswer = `(${rectangleArea} + ${piAreaTerm(radius * radius / 2)}) ${squareUnit(unit)}`;
  const decimalAnswer = decimalArea(rectangleArea + Math.PI * radius * radius / 2, unit);

  return areaQuestion({
    type: "curved-composite-area",
    marks: 3,
    prompt: `Find the area of the composite figure. ${promptSuffix(exact)}`,
    diagram: areaDiagram("curved-composite", {
      shape: "rectangle-semicircle",
      width,
      height,
      widthLabel: unitLabel(width, unit),
      heightLabel: unitLabel(height, unit),
      unit
    }),
    answer: exact ? exactAnswer : decimalAnswer,
    working: exact
      ? [`Rectangle area = ${width} × ${height} = ${rectangleArea} ${squareUnit(unit)}.`, `Semicircle radius = ${radius} ${unit}.`, `Semicircle area = ${piAreaTerm(radius * radius / 2, unit)}.`, `Total area = ${exactAnswer}.`]
      : [`Rectangle area = ${width} × ${height} = ${rectangleArea} ${squareUnit(unit)}.`, `Semicircle radius = ${radius} ${unit}.`, `Total area ≈ ${decimalAnswer}.`],
    space: SPACE_SIZES.LARGE
  });
}

/* -----------------------------
   Trapeziums, rhombuses and kites
----------------------------- */

function areaTrapeziumsQuestion() {
  const unit = choice(["cm", "m"]);
  if (Math.random() < 0.5) {
    const [height, along, side] = choice(SLOPES.filter(z => z[1] <= z[0]));
    const top = randInt(5, 14), other = randInt(1, 6), bottom = top + along + other;
    const area = height / 2 * (top + bottom);

    return areaQuestion({
      type: "area-trapeziums",
      marks: 2,
      prompt: `Find the area of the trapezium.`,
      diagram: areaDiagram("trapezium", {
        topLabel: unitLabel(top, unit),
        bottomLabel: unitLabel(bottom, unit),
        heightLabel: unitLabel(height, unit),
        sideLabel: unitLabel(side, unit),
        leftBy: along / bottom
      }),
      answer: areaLabel(area, unit),
      working: [`A = h/2 × (a + b)`, `A = ${height}/2 × (${top} + ${bottom}) = ${area} ${squareUnit(unit)}.`, `The sloping side, ${unitLabel(side, unit)}, isn’t needed.`],
      space: SPACE_SIZES.MEDIUM
    });
  }
  const a = randInt(6, 16);
  const b = a + randInt(4, 12);
  const h = randInt(4, 12);
  const area = h / 2 * (a + b);

  return areaQuestion({
    type: "area-trapeziums",
    marks: 2,
    prompt: `Find the area of the trapezium.`,
    diagram: areaDiagram("trapezium", {
      topLabel: unitLabel(a, unit),
      bottomLabel: unitLabel(b, unit),
      heightLabel: unitLabel(h, unit)
    }),
    answer: areaLabel(area, unit),
    working: [`A = h/2 × (a + b)`, `A = ${h}/2 × (${a} + ${b}) = ${area} ${squareUnit(unit)}.`],
    space: SPACE_SIZES.MEDIUM
  });
}

function areaRhombusesQuestion() {
  const unit = choice(["cm", "m"]);
  const x = randInt(8, 24);
  const y = randInt(6, 20);
  const area = x * y / 2;

  return areaQuestion({
    type: "area-rhombuses",
    marks: 2,
    prompt: `Find the area of the rhombus.`,
    diagram: areaDiagram("rhombus", {
      diagonalXLabel: unitLabel(x, unit),
      diagonalYLabel: unitLabel(y, unit)
    }),
    answer: areaLabel(area, unit),
    working: [`A = ½ × x × y`, `A = ½ × ${x} × ${y} = ${area} ${squareUnit(unit)}.`],
    space: SPACE_SIZES.MEDIUM
  });
}

function areaKitesQuestion() {
  const unit = choice(["cm", "m"]);
  const x = randInt(8, 24);
  const y = randInt(6, 20);
  const area = x * y / 2;

  return areaQuestion({
    type: "area-kites",
    marks: 2,
    prompt: `Find the area of the kite.`,
    diagram: areaDiagram("kite", {
      diagonalXLabel: unitLabel(x, unit),
      diagonalYLabel: unitLabel(y, unit)
    }),
    answer: areaLabel(area, unit),
    working: [`A = ½ × x × y`, `A = ½ × ${x} × ${y} = ${area} ${squareUnit(unit)}.`],
    space: SPACE_SIZES.MEDIUM
  });
}

function advancedCompositeAreaQuestion(forceType = "advanced-composite-area") {
  const unit = choice(["cm", "m"]);
  const top = choice([14, 16, 18, 20]);
  const bottom = top + choice([3, 4, 5, 6]);
  const trapeziumHeight = choice([6, 8, 10, 12]);
  const triangleHeight = choice([5, 7, 9]);
  const triangleArea = top * triangleHeight / 2;
  const trapeziumArea = trapeziumHeight / 2 * (top + bottom);
  const totalArea = triangleArea + trapeziumArea;

  return areaQuestion({
    type: forceType,
    marks: 3,
    prompt: `Find the area of the composite figure.`,
    diagram: areaDiagram("advanced-composite", {
      trapeziumTopLabel: unitLabel(top, unit),
      trapeziumBottomLabel: unitLabel(bottom, unit),
      trapeziumHeightLabel: unitLabel(trapeziumHeight, unit),
      triangleHeightLabel: unitLabel(triangleHeight, unit),
      unit
    }),
    answer: areaLabel(totalArea, unit),
    working: [
      `Split the shape into a trapezium and a triangle.`,
      `Trapezium area = ½ × (${top} + ${bottom}) × ${trapeziumHeight} = ${trapeziumArea} ${squareUnit(unit)}.`,
      `Triangle area = ½ × ${top} × ${triangleHeight} = ${triangleArea} ${squareUnit(unit)}.`,
      `Total area = ${totalArea} ${squareUnit(unit)}.`
    ],
    space: SPACE_SIZES.LARGE
  });
}

/* -----------------------------
   Units
----------------------------- */

/* Real sizes, each said in three units, and one or two sizes that it can't be. No unit is wrong for a
   thing (a desk top can be given in m² or in cm²): it is the size that can't be right. */
const AREA_REAL = [
  { item: "a postage stamp", ok: ["12 cm²", "1200 mm²", "0.0012 m²"], no: ["12 m²", "12 mm²"], size: "about 3 cm by 4 cm" },
  { item: "a classroom floor", ok: ["60 m²", "600 000 cm²", "0.006 ha"], no: ["60 cm²", "6 ha"], size: "about 10 m by 6 m" },
  { item: "a phone screen", ok: ["100 cm²", "10 000 mm²", "0.01 m²"], no: ["100 mm²", "1 m²"], size: "about 7 cm by 14 cm" },
  { item: "a desk top", ok: ["0.7 m²", "7000 cm²", "700 000 mm²"], no: ["70 m²", "70 cm²"], size: "about 1.2 m by 0.6 m" },
  { item: "a football field", ok: ["7000 m²", "0.7 ha", "0.007 km²"], no: ["70 m²", "7 km²"], size: "about 100 m by 70 m" },
  { item: "a door", ok: ["1.6 m²", "16 000 cm²", "1 600 000 mm²"], no: ["16 m²", "160 cm²"], size: "about 2 m by 0.8 m" },
  { item: "a sheet of A4 paper", ok: ["620 cm²", "62 000 mm²", "0.062 m²"], no: ["62 cm²", "6.2 m²"], size: "about 21 cm by 30 cm" },
  { item: "a bank card", ok: ["46 cm²", "4600 mm²", "0.0046 m²"], no: ["46 mm²", "4.6 m²"], size: "about 8.5 cm by 5.5 cm" },
  { item: "a netball court", ok: ["465 m²", "0.0465 ha", "4 650 000 cm²"], no: ["4.65 m²", "46 ha"], size: "about 30 m by 15 m" },
  { item: "an Olympic swimming pool", ok: ["1250 m²", "0.125 ha", "12 500 000 cm²"], no: ["12.5 m²", "1250 ha"], size: "50 m by 25 m" },
  { item: "a farm that is 2 km long and 2 km wide", ok: ["4 km²", "400 ha", "4 000 000 m²"], no: ["400 m²", "4 ha"], size: "2 km by 2 km" },
  { item: "a park that is 300 m long and 200 m wide", ok: ["6 ha", "60 000 m²", "0.06 km²"], no: ["600 m²", "6 km²"], size: "300 m by 200 m" },
  { item: "a rug that is 3 m long and 2 m wide", ok: ["6 m²", "60 000 cm²", "6 000 000 mm²"], no: ["600 cm²", "6 ha"], size: "3 m by 2 m" }
];

function chooseAreaUnitsQuestion() {
  const it = deal(AREA_REAL);
  const wrong = choice(it.no);

  return areaQuestion({
    type: "choose-area-units",
    marks: 1,
    prompt: `Three of these are about the area of ${it.item}. Which one can’t be right?`,
    choices: shuffle([wrong, ...it.ok]),
    answer: wrong,
    working: [`It is ${it.size}, so its area is about ${it.ok[0]}.`, `${it.ok.join(", ").replace(/, ([^,]*)$/, " and $1")} are the same size. ${wrong} isn’t.`],
    space: SPACE_SIZES.NONE
  });
}

function convertAreaUnitsQuestion() {
  const mode = choice(["cm2-to-mm2", "m2-to-cm2", "ha-to-m2", "km2-to-m2", "m2-to-ha", "back", "back"]);

  if (mode === "back") {
    // From the smaller unit to the bigger one, and hectares with square kilometres.
    const [from, to, n, values] = choice([
      ["mm²", "cm²", 100, [300, 450, 800, 1200, 2500, 75]],
      ["cm²", "m²", 10000, [20000, 45000, 60000, 5000, 12000]],
      ["ha", "km²", 100, [200, 350, 500, 80, 1200]]
    ]);
    const value = choice(values);
    return areaQuestion({
      type: "convert-area-units",
      marks: 1,
      prompt: `Convert ${spaced(value)} ${from} to ${to}.`,
      answer: `${value / n} ${to}`,
      working: [`1 ${to} = ${spaced(n)} ${from}`, `${spaced(value)} ÷ ${spaced(n)} = ${value / n}, so it is ${value / n} ${to}.`],
      space: SPACE_SIZES.SMALL
    });
  }

  if (mode === "cm2-to-mm2") {
    const value = randInt(2, 30);
    return areaQuestion({
      type: "convert-area-units",
      marks: 1,
      prompt: `Convert ${value} cm² to mm².`,
      answer: `${value * 100} mm²`,
      working: [`1 cm² = 100 mm²`, `${value} cm² = ${value * 100} mm².`],
      space: SPACE_SIZES.SMALL
    });
  }

  if (mode === "m2-to-cm2") {
    const value = randInt(2, 20);
    return areaQuestion({
      type: "convert-area-units",
      marks: 1,
      prompt: `Convert ${value} m² to cm².`,
      answer: `${spaced(value * 10000)} cm²`,
      working: [`1 m² = 10 000 cm²`, `${value} m² = ${spaced(value * 10000)} cm².`],
      space: SPACE_SIZES.SMALL
    });
  }

  if (mode === "ha-to-m2") {
    const value = randInt(2, 12);
    return areaQuestion({
      type: "convert-area-units",
      marks: 1,
      prompt: `Convert ${value} ha to m².`,
      answer: `${spaced(value * 10000)} m²`,
      working: [`1 ha = 10 000 m²`, `${value} ha = ${spaced(value * 10000)} m².`],
      space: SPACE_SIZES.SMALL
    });
  }

  if (mode === "km2-to-m2") {
    const value = randInt(2, 8);
    return areaQuestion({
      type: "convert-area-units",
      marks: 1,
      prompt: `Convert ${value} km² to m².`,
      answer: `${spaced(value * 1000000)} m²`,
      working: [`1 km² = 1 000 000 m²`, `${value} km² = ${spaced(value * 1000000)} m².`],
      space: SPACE_SIZES.SMALL
    });
  }

  const value = choice([10000, 20000, 30000, 50000, 75000, 100000]);
  return areaQuestion({
    type: "convert-area-units",
    marks: 1,
    prompt: `Convert ${spaced(value)} m² to ha.`,
    answer: `${value / 10000} ha`,
    working: [`1 ha = 10 000 m²`, `${spaced(value)} m² = ${value / 10000} ha.`],
    space: SPACE_SIZES.SMALL
  });
}

// ── Find area by counting squares on a grid (10E) ────────

/* shapes on the squares, as [across, up] corners */
const GRID_SHAPES = [
  () => { const w = randInt(5, 8), h = randInt(4, 6), a = randInt(2, w - 2), b = randInt(1, h - 2); return { p: [[0, 0], [w, 0], [w, b], [a, b], [a, h], [0, h]], say: `Cut it into two rectangles: ${w} × ${b} and ${a} × ${h - b}.` }; },
  () => { const w = randInt(3, 8), h = choice([2, 4, 6]); return { p: [[0, 0], [w, 0], [0, h]], say: `It is half of a rectangle that is ${w} by ${h}.` }; },
  () => { const w = choice([4, 6, 8]), h = randInt(3, 6), x = randInt(1, w - 1); return { p: [[0, 0], [w, 0], [x, h]], say: `It is half of a rectangle that is ${w} by ${h}.` }; },
  () => { const w = randInt(3, 6), h = randInt(2, 5), x = randInt(1, 3); return { p: [[0, 0], [w, 0], [w + x, h], [x, h]], say: `Move the triangle at one end to the other end. It is ${w} by ${h}.` }; },
  () => { const a = randInt(2, 4), h = choice([2, 4]), x = randInt(1, 2), y = randInt(1, 2); return { p: [[0, 0], [a + x + y, 0], [x + a, h], [x, h]], say: `Halfway up it is ${a + (x + y) / 2} squares wide, and it is ${h} squares high.` }; }
];

function gridCountAreaQuestion() {
  if (Math.random() < 0.7) {
    const { p, say } = choice(GRID_SHAPES)();
    const area = Math.abs(p.reduce((s, c, i) => { const d = p[(i + 1) % p.length]; return s + c[0] * d[1] - d[0] * c[1]; }, 0)) / 2;

    return createQuestion({
      id: randomId(),
      topic: TOPIC,
      level: "mixed",
      type: "grid-count-area",
      marks: 1,
      prompt: `Each square on the grid is 1 cm². Find the area of the shaded shape.`,
      diagram: areaDiagram("grid-count", { cols: Math.max(...p.map(c => c[0])) + 1, rows: Math.max(...p.map(c => c[1])) + 1, shape: p }),
      answer: `${area} cm²`,
      working: [say, `Area = ${area} cm².`],
      space: SPACE_SIZES.SMALL,
      mcEligible: false,
      tags: ["area", "grid", "counting squares", "diagram"]
    });
  }
  const cols = randInt(3, 9);
  const rows = randInt(2, 6);
  const area = cols * rows;

  return createQuestion({
    id: randomId(),
    topic: TOPIC,
    level: "mixed",
    type: "grid-count-area",
    marks: 1,
    prompt: `Each square on the grid is 1 cm². Find the area of the shaded rectangle.`,
    diagram: areaDiagram("grid-count", { cols, rows }),
    answer: `${area} cm²`,
    working: [
      `Count the squares: ${cols} columns × ${rows} rows.`,
      `Area = ${cols} × ${rows} = ${area} cm².`
    ],
    space: SPACE_SIZES.SMALL,
    mcEligible: false,
    tags: ["area", "grid", "counting squares", "diagram"]
  });
}

function areaFindDimensionQuestion() {
  const variant = choice(["rectangle", "triangle", "parallelogram"]);
  const unit = choice(["cm", "m"]);

  if (variant === "rectangle") {
    const w = randInt(3, 12);
    const known = randInt(4, 15);
    const area = w * known;
    return areaQuestion({
      type: "area-find-dimension",
      marks: 2,
      prompt: `A rectangle has an area of ${areaLabel(area, unit)} and a length of ${unitLabel(known, unit)}. Find its width.`,
      diagram: areaDiagram("rectangle", { lengthLabel: unitLabel(known, unit), widthLabel: "w" }),
      answer: unitLabel(w, unit),
      working: [`A = l × w`, `${area} = ${known} × w`, `w = ${area} ÷ ${known} = ${unitLabel(w, unit)}`],
      space: SPACE_SIZES.MEDIUM
    });
  }

  if (variant === "parallelogram") {
    const h = randInt(3, 12);
    const base = randInt(4, 15);
    const area = base * h;
    return areaQuestion({
      type: "area-find-dimension",
      marks: 2,
      prompt: `A parallelogram has an area of ${areaLabel(area, unit)} and a base of ${unitLabel(base, unit)}. Find its perpendicular height.`,
      answer: unitLabel(h, unit),
      working: [`A = b × h`, `${area} = ${base} × h`, `h = ${area} ÷ ${base} = ${unitLabel(h, unit)}`],
      space: SPACE_SIZES.MEDIUM
    });
  }

  const h = randInt(3, 12) * 2; // even so half is whole
  const base = randInt(4, 14);
  const area = base * h / 2;
  return areaQuestion({
    type: "area-find-dimension",
    marks: 2,
    prompt: `A triangle has an area of ${areaLabel(area, unit)} and a base of ${unitLabel(base, unit)}. Find its perpendicular height.`,
    answer: unitLabel(h, unit),
    working: [`A = ½ × b × h`, `${area} = ½ × ${base} × h`, `h = (2 × ${area}) ÷ ${base} = ${unitLabel(h, unit)}`],
    space: SPACE_SIZES.MEDIUM
  });
}

function annulusAreaQuestion() {
  const inner = randInt(2, 6);
  const outer = inner + randInt(1, 4);
  const unit = "m";
  const exact = exactMode();
  const coeff = outer * outer - inner * inner;
  const decimalVal = approx(Math.PI * coeff, 1);

  return areaQuestion({
    type: "annulus-area",
    marks: 3,
    prompt: `A circular garden path forms a ring. The outer radius is ${unitLabel(outer, unit)} and the inner radius is ${unitLabel(inner, unit)}. Find the area of the path (shaded). ${promptSuffix(exact)}`,
    diagram: areaDiagram("curved-composite", { shape: "annulus", outerLabel: unitLabel(outer, unit), innerLabel: unitLabel(inner, unit) }),
    answer: exact ? piAreaTerm(coeff, unit) : `${decimalVal} ${squareUnit(unit)}`,
    working: [
      `Area = πR² − πr² = π(R² − r²)`,
      `= π(${outer}² − ${inner}²) = π(${outer * outer} − ${inner * inner}) = ${coeff}π ${squareUnit(unit)}`,
      exact ? `= ${piAreaTerm(coeff, unit)}` : `≈ ${decimalVal} ${squareUnit(unit)}`
    ],
    space: SPACE_SIZES.MEDIUM
  });
}

function areaCoverageQuestion() {
  const l = randInt(4, 15);
  const w = choice([2.4, 2.5, 2.7, 3, 3.5]);
  const area = Number(cleanNumber(l * w));
  const coverage = choice([10, 12, 16]);
  const litres = Math.ceil(area / coverage);
  const cost = choice([12, 15, 18]);

  return createQuestion({
    id: randomId(),
    topic: TOPIC,
    level: "mixed",
    type: "area-coverage",
    marks: 3,
    prompt: `A wall is ${l} m long and ${w} m high. It has no doors or windows.`,
    diagram: areaDiagram("rectangle", { lengthLabel: `${l} m`, widthLabel: `${w} m` }),
    subparts: [
      { label: "(a)", prompt: `Find the area of the wall.`, marks: 1, answer: `${area} m²`, working: [`A = ${l} × ${w} = ${area} m².`] },
      { label: "(b)", prompt: `One litre of paint covers ${coverage} m². How many litres are needed (whole litres)?`, marks: 1, answer: `${litres} litres`, working: [Number.isInteger(area / coverage) ? `${area} ÷ ${coverage} = ${litres}, so ${litres} litres.` : `${area} ÷ ${coverage} ≈ ${(area / coverage).toFixed(2)}, so round up to ${litres} litres.`] },
      { label: "(c)", prompt: `Paint costs $${cost} per litre. Find the total cost.`, marks: 1, answer: `$${litres * cost}`, working: [`${litres} × $${cost} = $${litres * cost}.`] }
    ],
    answer: `(a) ${area} m²; (b) ${litres} litres; (c) $${litres * cost}`,
    working: [],
    space: SPACE_SIZES.NONE,
    mcEligible: false,
    tags: ["area", "real-world", "multi-part", "coverage"]
  });
}

function errorSpotAreaQuestion() {
  // Each one: what the student wrote, what is wrong with it, the right number and the wrong one, and other slips.
  const scenarios = [
    () => { const b = randInt(4, 12), h = randInt(3, 9); return { what: `Area of a triangle with a base of ${b} cm and a height of ${h} cm`, bad: b * h, issue: "the area of a triangle is ½ × b × h", good: b * h / 2, more: [b * h / 4, b + h] }; },
    () => { const s = randInt(3, 12); return { what: `Area of a square with sides of ${s} cm`, bad: 4 * s, issue: "that is the perimeter; area = side × side", good: s * s, more: [2 * s, s * s * 2] }; },
    () => { const l = randInt(5, 12), w = randInt(2, 8); return { what: `Area of a ${l} cm by ${w} cm rectangle`, bad: 2 * (l + w), issue: "that is the perimeter; area = length × width", good: l * w, more: [l + w, l * w * 2] }; },
    () => { const [h, , s] = choice(SLOPES), b = s + randInt(1, 6); return { what: `Area of a parallelogram with a base of ${b} cm, a sloping side of ${s} cm and a height of ${h} cm`, bad: b * s, issue: "the sloping side isn’t the height; area = b × h", good: b * h, more: [b * h / 2, 2 * (b + s)] }; },
    () => { const x = randInt(4, 12), y = randInt(4, 12); return { what: `Area of a kite with diagonals of ${x} cm and ${y} cm`, bad: x * y, issue: "that is the rectangle round the kite; the area of a kite is ½ × x × y", good: x * y / 2, more: [x + y, x * y / 4] }; },
    () => { const a = randInt(3, 8), b = a + 2 * randInt(1, 4), h = randInt(3, 8); return { what: `Area of a trapezium with parallel sides of ${a} cm and ${b} cm and a height of ${h} cm`, bad: (a + b) * h, issue: "the two parallel sides together have to be halved", good: (a + b) * h / 2, more: [b * h, a * h] }; },
    () => { const p = choice([4, 6, 8]), q = choice([3, 5]), a = choice([2, 3]), b = choice([2, 4]); return { what: `Area of a shape made of two rectangles, ${p} cm by ${q} cm and ${a} cm by ${b} cm`, bad: p * q * a * b, issue: "the rectangles are joined, so their areas are added", good: p * q + a * b, more: [Math.abs(p * q - a * b), 2 * (p + q + a + b)] }; }
  ];
  let s;
  do { s = choice(scenarios)(); } while (s.bad === s.good);
  s.wrong = `${s.what} = ${s.bad} cm²`;
  s.correct = `${s.good} cm²`;
  const distractors = fourChoices(s.correct, [s.bad, ...s.more, s.good + 4, s.good + 7].map(v => `${v} cm²`));

  return createQuestion({
    id: randomId(),
    topic: TOPIC,
    level: "mixed",
    type: "error-spot-area",
    kind: QUESTION_KINDS.MULTIPLE_CHOICE,
    marks: 1,
    prompt: `A student wrote:  ${s.wrong}\nThis is incorrect. What is the correct answer?`,
    choices: distractors,
    answer: s.correct,
    working: [`The error: ${s.issue}.`, `Correct answer: ${s.correct}.`],
    space: SPACE_SIZES.NONE,
    tags: ["area", "reasoning", "error analysis"]
  });
}

const AREA_FACTS = [
  { stmt: "The area of a rectangle is length × width.", val: true, reason: "A = l × w." },
  { stmt: "The area of a triangle is base × height.", val: false, reason: "It is ½ × base × height." },
  { stmt: "1 m² = 100 cm².", val: false, reason: "1 m² = 10 000 cm² (100 × 100)." },
  { stmt: "A parallelogram with base b and perpendicular height h has area bh.", val: true, reason: "A = b × h." },
  { stmt: "Doubling the side length of a square doubles its area.", val: false, reason: "It multiplies the area by 4." },
  { stmt: "1 cm² = 100 mm².", val: true, reason: "1 cm is 10 mm, and 10 × 10 = 100." },
  { stmt: "1 hectare = 1000 m².", val: false, reason: "A hectare is 100 m by 100 m, so it is 10 000 m²." },
  { stmt: "There are 100 hectares in 1 km².", val: true, reason: "1 km is 1000 m, so 10 hectares fit along each side, and 10 × 10 = 100." },
  { stmt: "Any side of a triangle can be used as its base.", val: true, reason: "Each side has its own height." },
  { stmt: "The height of a triangle can be outside the triangle.", val: true, reason: "It is outside when one angle at the base is more than 90°." },
  { stmt: "The sloping side of a parallelogram is its height.", val: false, reason: "The height meets the base at a right angle." },
  { stmt: "A triangle and a parallelogram have the same base and the same height. The triangle has half of the area of the parallelogram.", val: true, reason: "Two of the triangles make the parallelogram." },
  { stmt: "The area of a kite is one diagonal × the other diagonal.", val: false, reason: "That is the rectangle round it. The kite is half of that." },
  { stmt: "The area of a trapezium is its height × the length that is halfway between its two parallel sides.", val: true, reason: "½ × (a + b) is halfway between a and b." },
  { stmt: "Two shapes with the same perimeter always have the same area.", val: false, reason: "5 cm by 1 cm and 3 cm by 3 cm both have a perimeter of 12 cm. Their areas are 5 cm² and 9 cm²." },
  { stmt: "Cutting a shape into more pieces makes its total area bigger.", val: false, reason: "The pieces still cover the same amount." },
  { stmt: "A sector with an angle of 90° is a quarter of its circle.", val: true, reason: "90 out of 360 is a quarter." },
  { stmt: "Doubling the radius of a circle doubles its area.", val: false, reason: "It multiplies the area by 4." },
  { stmt: "A semicircle that is 10 cm right across has a radius of 10 cm.", val: false, reason: "Its radius is half of that: 5 cm." }
];

function trueFalseAreaQuestion() {
  const it = deal(AREA_FACTS);

  return createQuestion({
    id: randomId(),
    topic: TOPIC,
    level: "mixed",
    type: "true-false-area",
    marks: 1,
    prompt: `True or false? ${it.stmt}  (Give a reason.)`,
    answer: it.val ? "True" : "False",
    working: [it.reason],
    space: SPACE_SIZES.SMALL,
    mcEligible: false,
    tags: ["area", "reasoning", "true false"]
  });
}

function multiPartAreaQuestion() {
  const l = randInt(6, 14);
  const w = randInt(4, Math.min(10, l - 1));
  const area = l * w;
  // Square pavers that fit exactly along both sides, at prices that pavers are sold for.
  const [tileSide, tileArea, costPer] = choice([[0.5, 0.25, 9], [0.5, 0.25, 12], [0.4, 0.16, 7], [0.2, 0.04, 2]].filter(z => [l, w].every(v => Math.abs(v / z[0] - Math.round(v / z[0])) < 1e-9)));
  const along = Math.round(l / tileSide), across = Math.round(w / tileSide);
  const tiles = along * across;

  return createQuestion({
    id: randomId(),
    topic: TOPIC,
    level: "mixed",
    type: "multi-part-area",
    marks: 3,
    prompt: `A rectangular courtyard is ${l} m long and ${w} m wide.`,
    diagram: areaDiagram("rectangle", { lengthLabel: `${l} m`, widthLabel: `${w} m` }),
    subparts: [
      { label: "(a)", prompt: `Find the area of the courtyard.`, marks: 1, answer: `${area} m²`, working: [`A = ${l} × ${w} = ${area} m².`] },
      { label: "(b)", prompt: `Pavers are ${tileSide} m by ${tileSide} m. How many pavers cover the courtyard?`, marks: 1, answer: `${tiles} pavers`, working: [`${along} fit along the length and ${across} fit along the width.`, `${along} × ${across} = ${tiles} pavers. Or ${area} ÷ ${tileArea} = ${tiles}.`] },
      { label: "(c)", prompt: `Each paver costs $${costPer}. Find the total cost of the pavers.`, marks: 1, answer: `$${tiles * costPer}`, working: [`${tiles} × $${costPer} = $${tiles * costPer}.`] }
    ],
    answer: `(a) ${area} m²; (b) ${tiles} pavers; (c) $${tiles * costPer}`,
    working: [],
    space: SPACE_SIZES.NONE,
    mcEligible: false,
    tags: ["area", "multi-part", "real-world"]
  });
}

const GENERATORS = {
  "area-rectangles": areaRectanglesQuestion,
  "area-triangles": areaTrianglesQuestion,
  "area-parallelograms": areaParallelogramsQuestion,
  "composite-rectangles-triangles": compositeRectanglesTrianglesQuestion,
  "area-worded-problems": areaWordedProblemsQuestion,
  "area-circles-radius": areaCirclesRadiusQuestion,
  "area-circles-diameter": areaCirclesDiameterQuestion,
  "area-sectors": areaSectorsQuestion,
  "area-semicircles": areaSemicirclesQuestion,
  "area-quadrants": areaQuadrantsQuestion,
  "curved-composite-area": curvedCompositeAreaQuestion,
  "area-trapeziums": areaTrapeziumsQuestion,
  "area-rhombuses": areaRhombusesQuestion,
  "area-kites": areaKitesQuestion,
  "advanced-composite-area": advancedCompositeAreaQuestion,
  "choose-area-units": chooseAreaUnitsQuestion,
  "convert-area-units": convertAreaUnitsQuestion,
  "grid-count-area": gridCountAreaQuestion,
  "area-find-dimension": areaFindDimensionQuestion,
  "annulus-area": annulusAreaQuestion,
  "area-coverage": areaCoverageQuestion,
  "error-spot-area": errorSpotAreaQuestion,
  "true-false-area": trueFalseAreaQuestion,
  "multi-part-area": multiPartAreaQuestion
};

export function getAreaQuestionTypes() {
  return TYPE_LIST.slice();
}

export function generateAreaQuestions({
  count = 8,
  allowedTypes = null
} = {}) {
  const typeIds = Array.isArray(allowedTypes)
    ? allowedTypes.filter(id => GENERATORS[id])
    : TYPE_LIST.map(t => t.id);

  if (!typeIds.length) return [];

  const plan = makeBalancedPlan(typeIds, count);

  return plan.map(type => GENERATORS[type]()).map(attachQuestionTranslations);
}
