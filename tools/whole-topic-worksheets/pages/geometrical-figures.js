/* Properties of Geometrical Figures — MA4-GEO-C-01. Quiz types from the
   whole-topic quiz bank (banks/geometrical-figures.js) under the three content
   statements, plus sketching questions written for paper. */
(() => {
  const C = WSF.C;
  const { pick } = C;

  const TRI = [
    ['scalene', 'acute-angled', true, 'Three different sides, all angles less than 90°.'],
    ['scalene', 'right-angled', true, 'Three different sides and one 90° angle (for example sides 3, 4, 5).'],
    ['scalene', 'obtuse-angled', true, 'Three different sides and one angle more than 90°.'],
    ['isosceles', 'acute-angled', true, 'Two equal sides; the base angles are equal and all angles are less than 90°.'],
    ['isosceles', 'right-angled', true, 'Two equal sides meeting at a 90° angle; the other two angles are 45° each.'],
    ['isosceles', 'obtuse-angled', true, 'Two equal sides meeting at an angle more than 90°.'],
    ['equilateral', 'acute-angled', true, 'All sides equal and every angle is 60°.'],
    ['equilateral', 'right-angled', false, 'An equilateral triangle has three 60° angles, so it can never have a right angle.'],
    ['equilateral', 'obtuse-angled', false, 'An equilateral triangle has three 60° angles, so it can never have an obtuse angle.']
  ];
  const QUAD = [
    ['exactly one pair of parallel sides', 'trapezium', 'Only one pair of opposite sides is parallel.'],
    ['two pairs of parallel sides and no right angles', 'parallelogram (or a rhombus)', 'Both pairs of opposite sides are parallel.'],
    ['four equal sides and no right angles', 'rhombus', 'All sides equal; opposite sides parallel; diagonals cross at right angles.'],
    ['four right angles and two pairs of different side lengths', 'rectangle', 'Four 90° angles; opposite sides equal.'],
    ['two pairs of equal adjacent sides', 'kite', 'Two pairs of adjacent sides are equal; one diagonal is an axis of symmetry.'],
    ['four equal sides and four right angles', 'square', 'All sides equal and every angle 90°.'],
    ['diagonals that are equal in length and bisect each other', 'rectangle (or a square)', 'Equal diagonals that bisect each other means four right angles.'],
    ['diagonals that cross at right angles and bisect each other', 'rhombus (or a square)', 'Diagonals that bisect each other at right angles give four equal sides.']
  ];

  WSF.page({
    topic: 'Properties of Geometrical Figures', outcome: 'MA4-GEO-C-01', langKey: 'mmt-geo-ws-lang', bank: true,
    translateTopic: 'Geometrical Figures', defaultCount: 12, statements: STATEMENTS,
    stmtOf: {
      'b-tri-sides': 'classify-triangles', 'b-tri-angles': 'classify-triangles', 'b-tri-sum': 'apply-properties',
      'b-quad-name': 'classify-quadrilaterals', 'b-quad-sum': 'apply-properties', 'b-props': 'classify-quadrilaterals',
      'e-isosceles': 'apply-properties', 'e-exterior': 'apply-properties', 'e-special-quad': 'apply-properties',
      'e-algebraic': 'apply-properties', 'e-hierarchy': 'classify-quadrilaterals', 'e-both': 'classify-triangles',
      'e-convex': 'classify-quadrilaterals', 'e-unknown-side': 'apply-properties',
      'b-read-marks': 'classify-triangles', 'e-clues': 'classify-quadrilaterals', 'e-always': 'classify-quadrilaterals', 'e-proof': 'apply-properties'
    },
    order: ['b-read-marks', 'p-marks', 'b-tri-sides', 'b-tri-angles', 'p-sketch-tri', 'b-tri-sum', 'b-quad-name', 'b-props', 'p-sketch-quad', 'b-quad-sum',
      'e-both', 'p-possible', 'e-isosceles', 'e-exterior', 'e-hierarchy', 'e-always', 'e-clues', 'e-convex', 'p-sketch-quad-e', 'e-special-quad', 'e-algebraic', 'e-unknown-side', 'e-proof'],
    paperTypes: [
      { id: 'p-marks', level: 'basic', stmt: 'classify-triangles', label: 'Add the marks to a figure',
        gen() {
          const G = config => ({ engine: 'geometry-engine', config, scale: 1.05, maxH: 330 });
          const k = pick(['iso', 'kite', 'par', 'rho', 'rai']), L = pick(k === 'iso' || k === 'rai' ? [['A', 'B', 'C'], ['P', 'Q', 'R'], ['X', 'Y', 'Z']] : [['A', 'B', 'C', 'D'], ['P', 'Q', 'R', 'S'], ['W', 'X', 'Y', 'Z']]);
          const [a, b, c, d] = L, put = P => Object.fromEntries(P.map((p, i) => [L[i], p])), t = (x, y, n) => ({ from: x, to: y, count: n || 1 });
          const h = pick([90, 110, 130]);
          const S = {
            iso: [put([[30, 170], [230, 170], [130, 170 - h]]), `In △${a}${b}${c}, ${a}${c} = ${b}${c}. Add marks to show it.`, { ticks: [t(a, c), t(b, c)] }, `The same mark on ${a}${c} and on ${b}${c}`, 'The same mark on two sides means that they are equal.'],
            rai: [put([[30, 160], [250, 160], [140, 50]]), `In △${a}${b}${c}, ${a}${c} = ${b}${c} and ∠${c} = 90°. Add marks to show both facts.`, { ticks: [t(a, c), t(b, c)], angles: [{ at: c, from: b, to: a, right: true, label: false }] }, `The same mark on ${a}${c} and on ${b}${c}, and a small square at ${c}`, 'A small square means 90°.'],
            kite: [put([[130, 20], [200, 80], [130, 210], [60, 80]]), `${L.join('')} is a kite with ${a}${b} = ${a}${d} and ${b}${c} = ${d}${c}. Add marks to show it.`, { ticks: [t(a, b), t(a, d), t(b, c, 2), t(d, c, 2)] }, `One mark on ${a}${b} and ${a}${d}, two marks on ${b}${c} and ${d}${c}`, 'The two pairs have different lengths, so they need different marks.'],
            par: [put([[40, 160], [230, 160], [280, 60], [90, 60]]), `${L.join('')} is a parallelogram. Add arrows to show its parallel sides.`, { parallel: [t(a, b), t(d, c), t(a, d, 2), t(b, c, 2)] }, `One arrow on ${a}${b} and ${d}${c}, two arrows on ${a}${d} and ${b}${c}`, 'Sides with the same number of arrows are parallel.'],
            rho: [put([[40, 160], [165, 160], [240, 60], [115, 60]]), `${L.join('')} is a rhombus. Add marks to show its equal sides.`, { ticks: [t(a, b), t(b, c), t(c, d), t(d, a)] }, 'The same mark on all four sides', 'All four sides of a rhombus are equal.']
          }[k];
          const base = { points: S[0], polygons: [{ pts: L }] };
          return { prompt: S[1], diagram: G(base), keyDiagram: G(Object.assign({}, base, S[2])), mode: 'none', noAnswerBox: true, answerHTML: S[3], why: S[4], key: k + L.join('') + (k === 'iso' ? h : '') };
        } },
      { id: 'p-sketch-tri', level: 'basic', stmt: 'classify-triangles', label: 'Sketch a triangle from its name',
        gen() {
          const t = pick(TRI.filter(x => x[2]));
          return { prompt: `Sketch a triangle that is <b>${t[0]}</b> and <b>${t[1]}</b>. Mark any equal sides and any right angle.`,
            mode: 'none', drawSpace: 30, noAnswerBox: true, answerHTML: `A ${t[0]} ${t[1]} triangle`, why: t[3] };
        } },
      { id: 'p-sketch-quad', level: 'basic', stmt: 'classify-quadrilaterals', label: 'Sketch and name a quadrilateral',
        gen() {
          const q = pick(QUAD.slice(0, 6));
          return { prompt: `Sketch a quadrilateral with <b>${q[0]}</b>. Mark its equal sides, parallel sides and right angles, then name it.`,
            mode: 'none', drawSpace: 28, answerHTML: q[1], why: q[2] };
        } },
      { id: 'p-possible', level: 'expected', stmt: 'classify-triangles', label: 'Is the triangle possible?',
        gen() {
          const t = pick(TRI);
          return { prompt: `Is it possible to draw a triangle that is <b>${t[0]}</b> and <b>${t[1]}</b>? If it is, sketch one. If not, explain why not.`,
            mode: 'none', drawSpace: 24, answerHTML: t[2] ? 'Yes' : 'No', why: t[3] };
        } },
      { id: 'p-sketch-quad-e', level: 'expected', stmt: 'classify-quadrilaterals', label: 'Name a quadrilateral from its diagonals or sides',
        gen() {
          const q = pick(QUAD.slice(4));
          return { prompt: `A quadrilateral has <b>${q[0]}</b>. Sketch it and name the most specific quadrilateral it could be.`,
            mode: 'none', drawSpace: 26, answerHTML: q[1], why: q[2] };
        } }
    ]
  });
})();
