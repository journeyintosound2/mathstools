/* ============================================================================
   Mills Maths Tools — Resources by Stage : TOOL FAMILIES + WHOLE-TOPIC QUIZZES
   ----------------------------------------------------------------------------
   Read only by resources/index.html (the teacher task picker does not need it).

   MMT_TOOL_FAMILIES
     "<interactive tool url>": [ "<worksheet url>", "<quiz url>", ... ]
     On Resources by Stage an interactive is ONE row; its worksheet creator,
     student quiz (and its own lesson plan / flash cards) sit in a small
     dropdown on the right of that row. Members filed under the same content
     statement as the tool are folded into it; a member filed somewhere the
     tool is not still shows as its own row there. Order here = order in the
     dropdown. Every URL must also be a row in toolLinks.js (that is where the
     title and kind come from). A new tool with siblings needs a line here.

   MMT_WHOLE_TOPIC_QUIZZES
     "<quiz url>": "<topic name>"
     These sit OUTSIDE the content statements, in the yellow part of the banner
     at the foot of their outcome, titled "Whole Topic Quiz – <topic name>". A toolLinks row
     tagged "whole topic" is treated the same way (its title is the name).

   MMT_WHOLE_TOPIC_WORKSHEETS
     "<worksheet creator url>": "<topic name>"
     The same for the whole-topic worksheet creators (one per outcome, Basic
     and Expected — Part A / Parts A and B in Stage 3 — every content statement): the light-blue part of the banner
     at the foot of the outcome, titled "Whole Topic Worksheet – <topic name>", beside the
     quiz. They are never filed under a content statement, so each shows
     once. A new one needs a line here.

   MMT_WHOLE_TOPIC_ORDERS
     "<page url>": "<topic name>"
     A suggested teaching order: what to open for a topic, when, and why in that
     order. Every Stage 4 and 5 outcome has one (30 Dec 2026). The pages in
     /teaching-orders/ are built by tools/teaching-orders/build.mjs. Purple,
     third in the same banner (quiz, worksheet, suggested teaching order). The
     page needs a "Lesson plan" row in toolLinks.js under every outcome it
     covers (with no ideas), and it shows in the banner of each of them.
   ========================================================================== */

window.MMT_TOOL_FAMILIES = {
  "/interactive-tools/stage-5/algebra/how-is-it-changing/": [
    "/interactive-tools/stage-5/algebra/how-is-it-changing/lesson-plan.html",
    "/worksheet-creators/stage-5/ratios-rates/rates-of-change.html",
    "/online-quizzes/stage-5/ratios-rates/rates-of-change/how-is-it-changing.html",
    "/online-quizzes/stage-5/ratios-rates/rates-of-change/draw-the-change.html",
    "/online-quizzes/stage-5/ratios-rates/rates-of-change/mixed.html"
  ],
  "/interactive-tools/stage-5/algebra/one-line-two-units/": [
    "/worksheet-creators/stage-5/ratios-rates/direct-and-inverse-variation.html",
    "/online-quizzes/stage-5/ratios-rates/direct-and-inverse-variation/conversion-graphs.html"
  ],
  "/interactive-tools/stage-5/algebra/does-it-fit/": [
    "/worksheet-creators/stage-5/algebra/circles-and-other-curves.html",
    "/online-quizzes/stage-5/algebra/non-linear-path/circles-and-other-curves.html",
    "/online-quizzes/stage-5/algebra/non-linear-path/lines-meet-curves.html",
    "/online-quizzes/stage-5/algebra/non-linear-path/mixed.html",
    "/worksheet-creators/stage-5/algebra/exponentials-and-hyperbolas.html",
    "/online-quizzes/stage-5/algebra/non-linear-path/exponentials-and-hyperbolas.html"
  ],
  "/interactive-tools/stage-5/algebra/read-it-sketch-it/": [
    "/worksheet-creators/stage-5/algebra/parabolas-from-equations.html",
    "/online-quizzes/stage-5/algebra/non-linear-path/sketch-a-parabola.html",
    "/online-quizzes/stage-5/algebra/non-linear-path/mixed.html"
  ],
  "/interactive-tools/stage-5/algebra/is-it-really/": [
    "/worksheet-creators/stage-5/algebra/shapes-on-the-plane.html",
    "/online-quizzes/stage-5/algebra/linear-path/shapes-and-proofs.html",
    "/online-quizzes/stage-5/algebra/linear-path/mixed.html"
  ],
  "/interactive-tools/stage-5/algebra/any-point-any-form/": [
    "/worksheet-creators/stage-5/algebra/equations-of-lines.html",
    "/online-quizzes/stage-5/algebra/linear-path/any-form.html",
    "/online-quizzes/stage-5/algebra/linear-path/mixed.html"
  ],
  "/interactive-tools/stage-5/algebra/slide-flip-turn/": [
    "/interactive-tools/stage-5/algebra/slide-flip-turn/tracing-paper.html",
    "/worksheet-creators/stage-5/algebra/moves-and-symmetry.html",
    "/online-quizzes/stage-5/algebra/linear-path/moves-and-symmetry.html",
    "/online-quizzes/stage-5/algebra/linear-path/mixed.html"
  ],
  "/interactive-tools/stage-5/algebra/slide-flip-turn/?tab=1&stage=3": [
    "/interactive-tools/stage-5/algebra/slide-flip-turn/tracing-paper.html?stage=3"
  ],
  "/interactive-tools/stage-5/algebra/same-graph-different-story/": [
    "/interactive-tools/stage-5/algebra/same-graph-different-story/subject-cards.html",
    "/worksheet-creators/stage-5/algebra/which-relationship.html",
    "/online-quizzes/stage-5/algebra/non-linear-relationships/which-relationship.html"
  ],
  "/interactive-tools/stage-5/algebra/same-graph-different-story/?tab=4": [
    "/worksheet-creators/stage-5/ratios-rates/direct-and-inverse-variation.html",
    "/online-quizzes/stage-5/ratios-rates/direct-and-inverse-variation/direct-inverse-or-neither.html",
    "/online-quizzes/stage-5/ratios-rates/direct-and-inverse-variation/find-k-then-use-it.html"
  ],
  "/interactive-tools/stage-5/algebra/same-graph-different-story/?tab=1&kind=start": [
    "/worksheet-creators/stage-5/algebra/linear-relationships.html",
    "/online-quizzes/stage-5/algebra/linear-relationships/start-and-step.html"
  ],
  "/interactive-tools/stage-5/algebra/outbreak/": [
    "/interactive-tools/stage-5/algebra/outbreak/lesson-plan.html",
    "/worksheet-creators/stage-5/algebra/which-relationship.html?types=K,L,M",
    "/online-quizzes/stage-5/algebra/non-linear-relationships/outbreak-missions.html",
    "/online-quizzes/stage-5/algebra/non-linear-relationships/mixed.html"
  ],
  "/interactive-tools/stage-5/algebra/outbreak/?tab=4": [
    "/interactive-tools/stage-5/algebra/outbreak/lesson-plan.html",
    "/worksheet-creators/stage-5/algebra/which-relationship.html?types=K,L,M",
    "/online-quizzes/stage-5/algebra/non-linear-relationships/outbreak-missions.html"
  ],
  "/interactive-tools/stage-5/algebra/outbreak/?tab=2": [
    "/online-quizzes/stage-5/algebra/non-linear-relationships/outbreak-missions.html"
  ],
  "/interactive-tools/stage-5/algebra/one-in-one-out/": [
    "/worksheet-creators/stage-5/algebra/functions-domain-and-range.html",
    "/online-quizzes/stage-5/algebra/functions/one-in-one-out.html",
    "/online-quizzes/stage-5/algebra/functions/mixed.html"
  ],
  "/interactive-tools/stage-5/algebra/one-in-one-out/?tab=4": [
    "/worksheet-creators/stage-5/algebra/functions-domain-and-range.html?types=G,H,I,J",
    "/online-quizzes/stage-5/algebra/functions/one-in-one-out.html"
  ],
  "/interactive-tools/stage-5/algebra/move-the-graph/": [
    "/worksheet-creators/stage-5/algebra/moving-graphs-and-regions.html?types=A,B,C,D,E,F,G",
    "/online-quizzes/stage-5/algebra/functions/moving-graphs.html",
    "/online-quizzes/stage-5/algebra/functions/mixed.html",
    "/worksheet-creators/stage-5/algebra/exponentials-and-hyperbolas.html",
    "/online-quizzes/stage-5/algebra/non-linear-path/exponentials-and-hyperbolas.html"
  ],
  "/interactive-tools/stage-5/algebra/any-number-for-ten/": [
    "/worksheet-creators/stage-5/algebra/polynomials-operations-and-division.html?types=A,B,C,D,E",
    "/online-quizzes/stage-5/algebra/polynomials/parts-and-operations.html",
    "/online-quizzes/stage-5/algebra/polynomials/mixed.html"
  ],
  "/interactive-tools/stage-5/algebra/whats-left-over/": [
    "/worksheet-creators/stage-5/algebra/polynomials-operations-and-division.html?types=F,G,I,J",
    "/worksheet-creators/stage-5/algebra/polynomials-factors-and-graphs.html?types=A,B,C,D",
    "/online-quizzes/stage-5/algebra/polynomials/division.html",
    "/online-quizzes/stage-5/algebra/polynomials/factors-and-zeroes.html",
    "/online-quizzes/stage-5/algebra/polynomials/mixed.html"
  ],
  "/interactive-tools/stage-5/algebra/cross-touch-bend/": [
    "/worksheet-creators/stage-5/algebra/polynomials-factors-and-graphs.html?types=E,F,G,H,I,J,K",
    "/online-quizzes/stage-5/algebra/polynomials/polynomial-graphs.html",
    "/online-quizzes/stage-5/algebra/polynomials/mixed.html"
  ],
  "/interactive-tools/stage-5/algebra/add-the-steps/": [
    "/worksheet-creators/stage-5/algebra/logarithms-laws-and-equations.html",
    "/worksheet-creators/stage-5/algebra/logarithms-meaning-graphs-and-scales.html?types=J",
    "/online-quizzes/stage-5/algebra/logarithms/laws.html",
    "/online-quizzes/stage-5/algebra/logarithms/graphs-equations-and-scales.html",
    "/online-quizzes/stage-5/algebra/logarithms/mixed.html"
  ],
  "/interactive-tools/stage-5/measurement-space/only-the-joins-matter/": [
    "/worksheet-creators/stage-5/measurement-space/networks-trails-and-bridges.html?types=A,B,C,D,E,F",
    "/online-quizzes/stage-5/measurement-space/networks/vertices-edges-and-degree.html",
    "/online-quizzes/stage-5/measurement-space/networks/mixed.html"
  ],
  "/interactive-tools/stage-5/measurement-space/every-bridge-once/": [
    "/worksheet-creators/stage-5/measurement-space/networks-trails-and-bridges.html?types=G,H,I,J,K,L,M",
    "/online-quizzes/stage-5/measurement-space/networks/trails-and-bridges.html",
    "/online-quizzes/stage-5/measurement-space/networks/mixed.html",
    "/interactive-tools/stage-5/measurement-space/every-bridge-once/lesson-plan.html"
  ],
  "/interactive-tools/stage-5/measurement-space/untangle-it/": [
    "/worksheet-creators/stage-5/measurement-space/planar-graphs-and-eulers-formula.html",
    "/online-quizzes/stage-5/measurement-space/networks/planar-graphs-and-eulers-formula.html",
    "/online-quizzes/stage-5/measurement-space/networks/mixed.html"
  ],
  "/interactive-tools/stage-5/algebra/what-power/": [
    "/worksheet-creators/stage-5/algebra/logarithms-meaning-graphs-and-scales.html?types=A,B,C,D,E,F,G,H,I",
    "/online-quizzes/stage-5/algebra/logarithms/what-power.html",
    "/online-quizzes/stage-5/algebra/logarithms/graphs-equations-and-scales.html",
    "/online-quizzes/stage-5/algebra/logarithms/mixed.html"
  ],
  "/interactive-tools/stage-5/algebra/which-side/": [
    "/worksheet-creators/stage-5/algebra/moving-graphs-and-regions.html?types=H,I,J,K,L",
    "/online-quizzes/stage-5/algebra/functions/regions.html",
    "/online-quizzes/stage-5/algebra/functions/mixed.html"
  ],
  "/interactive-tools/stage-5/algebra/growing-steps/": [
    "/worksheet-creators/stage-5/algebra/parabolas-and-exponentials.html",
    "/online-quizzes/stage-5/algebra/non-linear-relationships/parabolas.html",
    "/online-quizzes/stage-5/algebra/non-linear-relationships/mixed.html"
  ],
  "/interactive-tools/stage-5/algebra/growing-steps/?tab=3": [
    "/worksheet-creators/stage-5/algebra/parabolas-and-exponentials.html",
    "/online-quizzes/stage-5/algebra/non-linear-relationships/parabolas.html"
  ],
  "/interactive-tools/stage-5/algebra/growing-steps/?tab=5": [
    "/worksheet-creators/stage-5/algebra/which-relationship.html",
    "/online-quizzes/stage-5/algebra/non-linear-relationships/which-relationship.html"
  ],
  "/interactive-tools/stage-5/algebra/add-or-multiply/": [
    "/worksheet-creators/stage-5/algebra/which-relationship.html",
    "/online-quizzes/stage-5/algebra/non-linear-relationships/which-relationship.html",
    "/online-quizzes/stage-5/algebra/non-linear-relationships/exponential-graphs.html",
    "/online-quizzes/stage-5/algebra/non-linear-relationships/mixed.html"
  ],
  "/interactive-tools/stage-5/algebra/add-or-multiply/?tab=4": [
    "/worksheet-creators/stage-5/algebra/which-relationship.html",
    "/online-quizzes/stage-5/algebra/non-linear-relationships/exponential-graphs.html",
    "/online-quizzes/stage-5/algebra/non-linear-relationships/which-relationship.html"
  ],
  "/interactive-tools/stage-5/algebra/add-or-multiply/?tab=5": [
    "/worksheet-creators/stage-5/algebra/which-relationship.html?types=H,I"
  ],
  "/interactive-tools/stage-5/algebra/walk-the-graph/": [
    "/interactive-tools/stage-5/algebra/walk-the-graph/lesson-plan.html",
    "/worksheet-creators/stage-4/ratios-rates/rates-and-distance-time-graphs.html?types=K,L,M,N,O",
    "/worksheet-creators/stage-5/algebra/linear-relationships.html?types=A,B",
    "/online-quizzes/stage-4/ratios-rates/distance-time-graphs.html",
    "/online-quizzes/stage-5/algebra/linear-relationships/reading-graphs.html"
  ],
  "/interactive-tools/stage-5/algebra/walk-the-graph/?tab=4": [
    "/worksheet-creators/stage-5/algebra/linear-relationships.html?types=A,B&levels=medium,spicy",
    "/online-quizzes/stage-5/algebra/linear-relationships/reading-graphs.html"
  ],
  "/interactive-tools/stage-5/algebra/walk-the-graph/?tab=5": [
    "/online-quizzes/stage-5/algebra/linear-relationships/reading-graphs.html"
  ],
  "/interactive-tools/stage-5/algebra/one-triangle-three-questions/": [
    "/worksheet-creators/stage-5/algebra/intervals-on-the-plane.html",
    "/online-quizzes/stage-5/algebra/linear-relationships/intervals-on-the-plane.html",
    "/online-quizzes/stage-5/algebra/linear-path/formulas-on-the-plane.html"
  ],
  "/interactive-tools/stage-5/algebra/one-triangle-three-questions/?tab=3": [
    "/worksheet-creators/stage-5/algebra/intervals-on-the-plane.html",
    "/online-quizzes/stage-5/algebra/linear-relationships/intervals-on-the-plane.html"
  ],
  "/interactive-tools/stage-5/algebra/one-triangle-three-questions/?tab=4": [
    "/worksheet-creators/stage-5/algebra/intervals-on-the-plane.html?levels=spicy&types=D,E,G,K",
    "/online-quizzes/stage-5/algebra/linear-path/formulas-on-the-plane.html"
  ],
  "/interactive-tools/stage-5/algebra/start-and-step/": [
    "/worksheet-creators/stage-5/algebra/linear-relationships.html",
    "/online-quizzes/stage-5/algebra/linear-relationships/start-and-step.html",
    "/online-quizzes/stage-5/algebra/linear-relationships/parallel-and-perpendicular.html",
    "/online-quizzes/stage-5/algebra/linear-relationships/mixed.html"
  ],
  "/interactive-tools/stage-5/algebra/start-and-step/?tab=3": [
    "/worksheet-creators/stage-5/algebra/linear-relationships.html",
    "/online-quizzes/stage-5/algebra/linear-relationships/start-and-step.html",
    "/online-quizzes/stage-5/algebra/linear-relationships/mixed.html"
  ],
  "/interactive-tools/stage-5/algebra/start-and-step/?tab=5": [
    "/worksheet-creators/stage-5/algebra/linear-relationships.html",
    "/online-quizzes/stage-5/algebra/linear-relationships/parallel-and-perpendicular.html"
  ],
  "/interactive-tools/stage-5/algebra/start-and-step/?tab=4&kind=table&stage=4": [],
  "/interactive-tools/stage-5/measurement-space/cut-it-up/": [
    "/worksheet-creators/stage-5/measurement-space/composite-areas.html",
    "/online-quizzes/stage-5/measurement-space/area-and-surface-area/composite-areas.html",
    "/online-quizzes/stage-5/measurement-space/area-and-surface-area/mixed.html"
  ],
  "/interactive-tools/stage-5/measurement-space/open-it-out/": [
    "/worksheet-creators/stage-5/measurement-space/nets-and-surface-area.html",
    "/online-quizzes/stage-5/measurement-space/area-and-surface-area/nets-and-prisms.html",
    "/online-quizzes/stage-5/measurement-space/area-and-surface-area/mixed.html"
  ],
  "/interactive-tools/stage-5/measurement-space/unroll-it/": [
    "/worksheet-creators/stage-5/measurement-space/nets-and-surface-area.html",
    "/online-quizzes/stage-5/measurement-space/area-and-surface-area/cylinders-and-composite-solids.html",
    "/online-quizzes/stage-5/measurement-space/area-and-surface-area/mixed.html"
  ],
  "/interactive-tools/stage-5/measurement-space/layer-by-layer/": [
    "/worksheet-creators/stage-5/measurement-space/volume-of-composite-solids.html",
    "/online-quizzes/stage-5/measurement-space/volume-of-composite-solids/prisms-cylinders-and-sectors.html",
    "/online-quizzes/stage-5/measurement-space/volume-of-composite-solids/composite-solids-and-capacity.html",
    "/online-quizzes/stage-5/measurement-space/volume-of-composite-solids/mixed.html"
  ],
  "/interactive-tools/stage-5/measurement-space/slant-heights/": [
    "/worksheet-creators/stage-5/measurement-space/pyramids-cones-and-spheres.html",
    "/online-quizzes/stage-5/measurement-space/pyramids-cones-and-spheres/slant-heights.html",
    "/online-quizzes/stage-5/measurement-space/pyramids-cones-and-spheres/pyramids-and-cones.html",
    "/online-quizzes/stage-5/measurement-space/pyramids-cones-and-spheres/spheres-and-composite-solids.html",
    "/online-quizzes/stage-5/measurement-space/pyramids-cones-and-spheres/mixed.html"
  ],
  "/interactive-tools/stage-5/measurement-space/one-third/": [
    "/worksheet-creators/stage-5/measurement-space/volume-of-pyramids-cones-and-spheres.html",
    "/online-quizzes/stage-5/measurement-space/volume-of-pyramids-cones-and-spheres/pyramids-and-cones.html",
    "/online-quizzes/stage-5/measurement-space/volume-of-pyramids-cones-and-spheres/spheres-and-composite-solids.html",
    "/online-quizzes/stage-5/measurement-space/volume-of-pyramids-cones-and-spheres/mixed.html"
  ],
  /* ---- Stage 3 ---- */
  "/interactive-tools/stage-3/number/timestable-chart/": [
    "/worksheet-creators/stage-3/number/times-table-chart-printable.html"
  ],
  "/interactive-tools/stage-3/number/addition-compensation/": [
    "/online-quizzes/stage-3/number/addition-compensation.html"
  ],
  "/interactive-tools/stage-3/number/constant-difference/": [
    "/online-quizzes/stage-3/number/constant-difference.html"
  ],
  "/interactive-tools/stage-3/number/division-grouping-bubbles/": [
    "/worksheet-creators/stage-3/number/division-grouping.html",
    "/online-quizzes/stage-3/number/division-grouping.html"
  ],
  "/interactive-tools/stage-3/number/fraction-of-amount-division/questions.html": [
    "/online-quizzes/stage-3/number/fraction-of-amount-division.html"
  ],
  "/interactive-tools/stage-3/number/fraction-of-amount-division/": [
    "/worksheet-creators/stage-3/number/fraction-of-amount-division.html",
    "/online-quizzes/stage-3/number/fraction-of-amount-division.html"
  ],
  "/interactive-tools/stage-3/number/ten-times-as-large/": [
    "/interactive-tools/stage-3/number/ten-times-as-large/lesson-plan.html",
    "/worksheet-creators/stage-3/number/ten-times-as-large.html",
    "/online-quizzes/stage-3/number/ten-times-as-large.html",
    "/online-quizzes/stage-2/number/ten-times-as-large.html"
  ],
  "/interactive-tools/stage-3/number/multiply-divide-by-ten/": [
    "/worksheet-creators/stage-3/number/multiply-divide-by-ten.html",
    "/online-quizzes/stage-3/number/multiply-divide-by-ten.html",
    "/interactive-tools/stage-3/number/multiply-divide-by-ten/flash-cards.html",
    "/interactive-tools/stage-3/number/multiply-divide-by-ten/student-flash.html"
  ],
  "/interactive-tools/stage-3/number/build-a-million/": [
    "/interactive-tools/stage-3/number/build-a-million/lesson-plan.html",
    "/worksheet-creators/stage-3/number/build-a-million.html",
    "/online-quizzes/stage-3/number/build-a-million.html",
    "/online-quizzes/stage-2/number/build-ten-thousand.html"
  ],
  "/interactive-tools/stage-3/number/between-which-two/": [
    "/interactive-tools/stage-3/number/between-which-two/lesson-plan.html",
    "/worksheet-creators/stage-3/number/between-which-two.html",
    "/online-quizzes/stage-3/number/between-which-two.html",
    "/online-quizzes/stage-2/number/between-which-two.html",
    "/online-quizzes/stage-3/number/whole-number-zoom.html"
  ],
  "/interactive-tools/stage-3/number/cut-it-in-ten/": [
    "/interactive-tools/stage-3/number/cut-it-in-ten/lesson-plan.html",
    "/worksheet-creators/stage-3/number/cut-it-in-ten.html",
    "/online-quizzes/stage-3/number/cut-it-in-ten.html",
    "/online-quizzes/stage-2/number/cut-it-in-ten.html"
  ],
  "/interactive-tools/stage-3/number/does-longer-mean-larger/": [
    "/interactive-tools/stage-3/number/does-longer-mean-larger/lesson-plan.html",
    "/worksheet-creators/stage-3/number/does-longer-mean-larger.html",
    "/online-quizzes/stage-3/number/does-longer-mean-larger.html",
    "/online-quizzes/stage-2/number/does-longer-mean-larger.html"
  ],
  "/interactive-tools/stage-3/number/same-number-new-name/": [
    "/interactive-tools/stage-3/number/same-number-new-name/lesson-plan.html",
    "/worksheet-creators/stage-3/number/same-number-new-name.html",
    "/online-quizzes/stage-3/number/same-number-new-name.html",
    "/online-quizzes/stage-2/number/same-number-new-name.html"
  ],
  "/interactive-tools/stage-3/number/partition-splitter/": [
    "/interactive-tools/stage-3/number/partition-splitter/partition-flash.html",
    "/interactive-tools/stage-3/number/partition-splitter/student-flash.html"
  ],
  "/interactive-tools/stage-3/number/ratio-table-division/": [
    "/worksheet-creators/stage-3/number/ratio-table-division.html"
  ],

  /* ---- Stage 4 · Number ---- */
  "/interactive-tools/stage-4/number/adding-fractions/": [
    "/worksheet-creators/stage-4/number/adding-subtracting-fractions.html",
    "/worksheet-creators/stage-4/number/operating-with-fractions-and-decimals.html?types=A,B,C,D,E,F",
    "/online-quizzes/stage-4/number/adding-subtracting-fractions.html",
    "/online-quizzes/stage-4/number/fractions-and-decimals/mixed-numbers-and-from-a-whole.html"
  ],
  "/interactive-tools/stage-4/number/what-is-the-little-number-doing/": [
    "/worksheet-creators/stage-4/number/powers-and-prime-factors.html",
    "/online-quizzes/stage-4/number/powers-and-roots/powers-and-index-notation.html",
    "/online-quizzes/stage-4/number/powers-and-roots/indices-mixed.html",
    "/interactive-tools/stage-4/number/what-is-the-little-number-doing/fold-it.html"
  ],
  "/interactive-tools/stage-4/number/what-is-it-made-of/": [
    "/worksheet-creators/stage-4/number/powers-and-prime-factors.html",
    "/online-quizzes/stage-4/number/powers-and-roots/divisibility-and-prime-factors.html",
    "/online-quizzes/stage-4/number/powers-and-roots/indices-mixed.html",
    "/interactive-tools/stage-4/number/what-is-it-made-of/prime-tiles.html"
  ],
  "/interactive-tools/stage-4/number/how-long-is-the-edge/": [
    "/worksheet-creators/stage-4/number/roots-and-index-laws.html",
    "/online-quizzes/stage-4/number/powers-and-roots/square-roots-and-cube-roots.html",
    "/online-quizzes/stage-4/number/powers-and-roots/indices-mixed.html",
    "/interactive-tools/stage-4/number/how-long-is-the-edge/chart.html"
  ],
  "/interactive-tools/stage-4/number/factor-circles/": [
    "/worksheet-creators/stage-4/number/factor-circles.html",
    "/online-quizzes/stage-4/number/factor-circles.html",
    "/interactive-tools/stage-4/number/factor-circles/lesson-plan.html"
  ],
  "/interactive-tools/stage-4/number/fraction-bar-number-line/": [
    "/online-quizzes/stage-4/number/fraction-thinking-quest.html"
  ],
  "/interactive-tools/stage-4/number/fraction-grid-number-line/": [
    "/worksheet-creators/stage-4/number/fraction-grid-number-line.html"
  ],
  "/interactive-tools/stage-4/number/fraction-to-percentage/questions.html": [
    "/online-quizzes/stage-4/number/fraction-to-percentage.html"
  ],
  "/interactive-tools/stage-4/number/fraction-to-percentage/": [
    "/worksheet-creators/stage-4/number/fraction-to-percentage.html",
    "/online-quizzes/stage-4/number/fraction-to-percentage.html"
  ],
  "/interactive-tools/stage-4/number/how-far-which-way/": [
    "/worksheet-creators/stage-4/number/integers-size-order-and-stories.html",
    "/online-quizzes/stage-4/number/integers/size-and-order.html",
    "/online-quizzes/stage-4/number/integers/mixed.html"
  ],
  "/interactive-tools/stage-4/number/what-is-the-minus-doing/": [
    "/worksheet-creators/stage-4/number/integers-size-order-and-stories.html",
    "/online-quizzes/stage-4/number/integers/signs-and-stories.html",
    "/online-quizzes/stage-4/number/integers/mixed.html"
  ],
  "/interactive-tools/stage-4/number/why-is-it-positive/": [
    "/worksheet-creators/stage-4/number/multiplying-and-dividing-integers.html",
    "/online-quizzes/stage-4/number/integers/multiplying-and-dividing.html",
    "/online-quizzes/stage-4/number/integers/mixed.html"
  ],
  "/interactive-tools/stage-4/number/where-do-the-brackets-go/": [
    "/worksheet-creators/stage-4/number/multiplying-and-dividing-integers.html",
    "/online-quizzes/stage-4/number/integers/order-of-operations.html",
    "/online-quizzes/stage-4/number/integers/mixed.html"
  ],
  "/interactive-tools/stage-4/number/integer-addition/": [
    "/worksheet-creators/stage-4/number/integer-addition.html",
    "/online-quizzes/stage-4/number/integer-addition.html"
  ],
  "/interactive-tools/stage-4/number/integer-combined-signs/": [
    "/online-quizzes/stage-4/number/integer-combined-signs.html",
    "/interactive-tools/stage-4/number/integer-combined-signs/lesson-plan.html"
  ],
  "/interactive-tools/stage-4/number/multiplying-fractions-area-model/questions.html": [
    "/online-quizzes/stage-4/number/multiplying-fractions.html"
  ],
  "/interactive-tools/stage-4/number/multiplying-fractions-area-model/": [
    "/worksheet-creators/stage-4/number/multiplying-fractions.html",
    "/online-quizzes/stage-4/number/multiplying-fractions.html"
  ],
  "/interactive-tools/stage-4/number/negatives-on-the-number-line/": [
    "/worksheet-creators/stage-4/number/negatives-on-the-number-line.html",
    "/online-quizzes/stage-4/number/negatives-on-the-number-line.html"
  ],
  "/interactive-tools/stage-4/number/order-of-operations-in-words/": [
    "/worksheet-creators/stage-4/number/order-of-operations-in-words.html",
    "/online-quizzes/stage-4/number/order-of-operations-in-words.html"
  ],
  "/interactive-tools/stage-4/number/how-many-fit/": [
    "/worksheet-creators/stage-4/number/operating-with-fractions-and-decimals.html?types=G,H,I,J,K,L",
    "/online-quizzes/stage-4/number/fractions-and-decimals/multiply-and-divide.html",
    "/online-quizzes/stage-4/number/fractions-and-decimals/mixed.html"
  ],
  "/interactive-tools/stage-4/number/percent-of-what/": [
    "/worksheet-creators/stage-4/number/working-with-percentages.html",
    "/online-quizzes/stage-4/number/percentages/parts-and-percentages.html",
    "/online-quizzes/stage-4/number/percentages/up-down-and-back-to-the-start.html",
    "/online-quizzes/stage-4/number/percentages/gst-profit-and-loss.html",
    "/online-quizzes/stage-4/number/percentages/mixed.html"
  ],
  "/interactive-tools/stage-4/number/which-is-bigger/": [
    "/worksheet-creators/stage-4/number/comparing-fractions-and-decimals.html",
    "/online-quizzes/stage-4/number/fractions-and-decimals/compare-and-order.html",
    "/online-quizzes/stage-4/number/fractions-and-decimals/mixed.html"
  ],
  "/interactive-tools/stage-4/number/rounding-decimals/": [
    "/worksheet-creators/stage-4/number/comparing-fractions-and-decimals.html?types=I,J",
    "/online-quizzes/stage-4/number/decimal-zoom.html",
    "/online-quizzes/stage-4/number/fractions-and-decimals/mixed.html"
  ],

  /* ---- Stage 4 · Algebra ---- */
  "/interactive-tools/stage-4/algebra/collecting-like-terms/questions.html": [
    "/online-quizzes/stage-4/algebra/collecting-like-terms.html"
  ],
  "/interactive-tools/stage-4/algebra/collecting-like-terms/": [
    "/worksheet-creators/stage-4/algebra/collecting-like-terms.html",
    "/online-quizzes/stage-4/algebra/collecting-like-terms.html",
    "/interactive-tools/stage-4/algebra/collecting-like-terms/lesson-plan.html"
  ],
  "/interactive-tools/stage-4/algebra/counting-strategies-linear/": [
    "/worksheet-creators/stage-4/algebra/counting-strategies-linear.html",
    "/online-quizzes/stage-4/algebra/counting-strategies-first-quadrant.html",
    "/online-quizzes/stage-4/algebra/counting-strategies-all-quadrants.html"
  ],
  "/interactive-tools/stage-4/algebra/is-it-true/questions.html": [
    "/online-quizzes/stage-4/algebra/solving-equations/expressions-equations-and-checking.html"
  ],
  "/interactive-tools/stage-4/algebra/is-it-true/": [
    "/worksheet-creators/stage-4/algebra/equations-scales-to-working.html",
    "/online-quizzes/stage-4/algebra/solving-equations/expressions-equations-and-checking.html",
    "/online-quizzes/stage-4/algebra/solving-equations/equations-mixed.html"
  ],
  "/interactive-tools/stage-4/algebra/keep-it-level/questions.html": [
    "/online-quizzes/stage-4/algebra/solving-equations/solving-on-the-scales.html"
  ],
  "/interactive-tools/stage-4/algebra/keep-it-level/": [
    "/worksheet-creators/stage-4/algebra/equations-scales-to-working.html",
    "/online-quizzes/stage-4/algebra/solving-equations/solving-on-the-scales.html",
    "/online-quizzes/stage-4/algebra/solving-equations/equations-mixed.html"
  ],
  "/interactive-tools/stage-4/algebra/whats-the-equation/questions.html": [
    "/online-quizzes/stage-4/algebra/solving-equations/stories-and-formulas.html"
  ],
  "/interactive-tools/stage-4/algebra/whats-the-equation/": [
    "/worksheet-creators/stage-4/algebra/stories-formulas-and-squares.html",
    "/online-quizzes/stage-4/algebra/solving-equations/stories-and-formulas.html",
    "/online-quizzes/stage-4/algebra/solving-equations/equations-mixed.html"
  ],
  "/interactive-tools/stage-4/algebra/two-ways-back/questions.html": [
    "/online-quizzes/stage-4/algebra/solving-equations/solving-x-squared-equals-c.html"
  ],
  "/interactive-tools/stage-4/algebra/two-ways-back/": [
    "/worksheet-creators/stage-4/algebra/stories-formulas-and-squares.html",
    "/online-quizzes/stage-4/algebra/solving-equations/solving-x-squared-equals-c.html",
    "/online-quizzes/stage-4/algebra/solving-equations/equations-mixed.html"
  ],
  "/interactive-tools/stage-4/algebra/multi-step-double-numberline/questions.html": [
    "/online-quizzes/stage-4/algebra/multi-step-equations/two-step.html",
    "/online-quizzes/stage-4/algebra/multi-step-equations/two-step-grouping.html",
    "/online-quizzes/stage-4/algebra/multi-step-equations/pronumerals-both-sides.html",
    "/online-quizzes/stage-4/algebra/multi-step-equations/fractions-harder.html",
    "/online-quizzes/stage-4/algebra/multi-step-equations/mixed.html"
  ],
  "/interactive-tools/stage-4/algebra/multi-step-double-numberline/": [
    "/worksheet-creators/stage-4/algebra/multi-step-double-numberline.html",
    "/online-quizzes/stage-4/algebra/multi-step-equations/two-step.html",
    "/online-quizzes/stage-4/algebra/multi-step-equations/two-step-grouping.html",
    "/online-quizzes/stage-4/algebra/multi-step-equations/pronumerals-both-sides.html",
    "/online-quizzes/stage-4/algebra/multi-step-equations/fractions-harder.html",
    "/online-quizzes/stage-4/algebra/multi-step-equations/mixed.html"
  ],
  "/interactive-tools/stage-4/algebra/double-numberline/questions.html": [
    "/online-quizzes/stage-4/algebra/double-numberline/student-quiz.html",
    "/online-quizzes/stage-4/algebra/double-numberline/student-quiz-add-subtract.html",
    "/online-quizzes/stage-4/algebra/double-numberline/student-quiz-mult-div.html"
  ],
  "/interactive-tools/stage-4/algebra/double-numberline/": [
    "/worksheet-creators/stage-4/algebra/double-numberline.html",
    "/online-quizzes/stage-4/algebra/double-numberline/student-quiz.html",
    "/online-quizzes/stage-4/algebra/double-numberline/student-quiz-add-subtract.html",
    "/online-quizzes/stage-4/algebra/double-numberline/student-quiz-mult-div.html",
    "/interactive-tools/stage-4/algebra/double-numberline/lesson-plan.html"
  ],
  "/interactive-tools/stage-4/algebra/what-can-n-be/questions.html": [
    "/online-quizzes/stage-4/algebra/letters-and-terms/pronumerals-words-and-patterns.html"
  ],
  "/interactive-tools/stage-4/algebra/what-can-n-be/": [
    "/worksheet-creators/stage-4/algebra/letters-words-and-patterns.html",
    "/online-quizzes/stage-4/algebra/letters-and-terms/pronumerals-words-and-patterns.html",
    "/online-quizzes/stage-4/algebra/letters-and-terms/algebraic-techniques-mixed.html"
  ],
  "/interactive-tools/stage-4/algebra/how-would-you-say-it/questions.html": [
    "/online-quizzes/stage-4/algebra/letters-and-terms/pronumerals-words-and-patterns.html"
  ],
  "/interactive-tools/stage-4/algebra/how-would-you-say-it/": [
    "/worksheet-creators/stage-4/algebra/letters-words-and-patterns.html",
    "/online-quizzes/stage-4/algebra/letters-and-terms/pronumerals-words-and-patterns.html",
    "/online-quizzes/stage-4/algebra/letters-and-terms/algebraic-techniques-mixed.html"
  ],
  "/interactive-tools/stage-4/algebra/does-the-order-matter/questions.html": [
    "/online-quizzes/stage-4/algebra/letters-and-terms/multiplying-dividing-and-mixed-operations.html"
  ],
  "/interactive-tools/stage-4/algebra/does-the-order-matter/": [
    "/worksheet-creators/stage-4/algebra/laws-multiplying-and-dividing.html",
    "/online-quizzes/stage-4/algebra/letters-and-terms/multiplying-dividing-and-mixed-operations.html",
    "/online-quizzes/stage-4/algebra/letters-and-terms/algebraic-techniques-mixed.html"
  ],
  "/interactive-tools/stage-4/algebra/groups-of-what/questions.html": [
    "/online-quizzes/stage-4/algebra/letters-and-terms/brackets-and-expanding.html"
  ],
  "/interactive-tools/stage-4/algebra/groups-of-what/": [
    "/worksheet-creators/stage-4/algebra/brackets-and-factorising.html",
    "/online-quizzes/stage-4/algebra/letters-and-terms/brackets-and-expanding.html",
    "/online-quizzes/stage-4/algebra/letters-and-terms/algebraic-techniques-mixed.html"
  ],
  "/interactive-tools/stage-4/algebra/what-goes-into-every-term/questions.html": [
    "/online-quizzes/stage-4/algebra/letters-and-terms/factorising.html"
  ],
  "/interactive-tools/stage-4/algebra/what-goes-into-every-term/": [
    "/worksheet-creators/stage-4/algebra/brackets-and-factorising.html",
    "/online-quizzes/stage-4/algebra/letters-and-terms/factorising.html",
    "/online-quizzes/stage-4/algebra/letters-and-terms/algebraic-techniques-mixed.html"
  ],
  "/interactive-tools/stage-4/algebra/number-groups/questions.html": [
    "/online-quizzes/stage-4/algebra/number-groups.html"
  ],
  "/interactive-tools/stage-4/algebra/number-groups/": [
    "/worksheet-creators/stage-4/algebra/number-groups.html",
    "/online-quizzes/stage-4/algebra/number-groups.html",
    "/interactive-tools/stage-4/algebra/number-groups/lesson-plan.html"
  ],
  "/interactive-tools/stage-4/algebra/substitution/questions.html": [
    "/online-quizzes/stage-4/algebra/substitution.html"
  ],
  "/interactive-tools/stage-4/algebra/substitution/": [
    "/worksheet-creators/stage-4/algebra/substitution.html",
    "/online-quizzes/stage-4/algebra/substitution.html",
    "/interactive-tools/stage-4/algebra/substitution/lesson-plan.html"
  ],
  "/interactive-tools/stage-4/algebra/whats-between/": [
    "/interactive-tools/stage-4/algebra/whats-between/pages.html",
    "/worksheet-creators/stage-4/algebra/points-and-patterns.html",
    "/online-quizzes/stage-4/algebra/patterns-and-lines/points-on-the-plane.html"
  ],
  "/interactive-tools/stage-4/algebra/visual-patterns/": [
    "/worksheet-creators/stage-4/algebra/visual-patterns.html",
    "/online-quizzes/stage-4/algebra/visual-patterns.html"
  ],
  "/interactive-tools/stage-4/algebra/what-is-figure-0/": [
    "/interactive-tools/stage-4/algebra/what-is-figure-0/pages.html",
    "/worksheet-creators/stage-4/algebra/points-and-patterns.html",
    "/online-quizzes/stage-4/algebra/patterns-and-lines/patterns-and-rules.html"
  ],
  "/interactive-tools/stage-4/algebra/where-is-the-3/": [
    "/interactive-tools/stage-4/algebra/where-is-the-3/pages.html",
    "/worksheet-creators/stage-4/algebra/lines-and-where-they-meet.html",
    "/online-quizzes/stage-4/algebra/patterns-and-lines/one-relationship-five-ways.html"
  ],
  "/interactive-tools/stage-4/algebra/room-for-one-more/": [
    "/interactive-tools/stage-4/algebra/room-for-one-more/pages.html",
    "/worksheet-creators/stage-4/algebra/lines-and-where-they-meet.html",
    "/online-quizzes/stage-4/algebra/patterns-and-lines/lines-and-solutions.html"
  ],
  "/interactive-tools/stage-4/algebra/whos-in-front/": [
    "/interactive-tools/stage-4/algebra/whos-in-front/pages.html",
    "/worksheet-creators/stage-4/algebra/lines-and-where-they-meet.html",
    "/online-quizzes/stage-4/algebra/patterns-and-lines/lines-and-solutions.html",
    "/online-quizzes/stage-4/algebra/patterns-and-lines/mixed.html"
  ],

  /* ---- Stage 4 · Measurement and space ---- */
  "/interactive-tools/stage-4/measurement-space/area-of-a-parallelogram/questions.html": [
    "/online-quizzes/stage-4/measurement-space/area-of-a-parallelogram.html"
  ],
  "/interactive-tools/stage-4/measurement-space/area-of-a-parallelogram/": [
    "/worksheet-creators/stage-4/measurement-space/area-of-a-parallelogram.html",
    "/online-quizzes/stage-4/measurement-space/area-of-a-parallelogram.html"
  ],
  "/interactive-tools/stage-4/measurement-space/area-of-a-trapezium/questions.html": [
    "/online-quizzes/stage-4/measurement-space/area-of-a-trapezium.html"
  ],
  "/interactive-tools/stage-4/measurement-space/area-of-a-trapezium/": [
    "/worksheet-creators/stage-4/measurement-space/area-of-a-trapezium.html",
    "/online-quizzes/stage-4/measurement-space/area-of-a-trapezium.html"
  ],
  "/interactive-tools/stage-5/number/earning-money/": [
    "/worksheet-creators/stage-5/number/earning-money.html",
    "/online-quizzes/stage-5/number/earning-money.html"
  ],
  "/interactive-tools/stage-5/number/commission-piecework-royalties/": [
    "/worksheet-creators/stage-5/number/commission-piecework-royalties.html",
    "/online-quizzes/stage-5/number/commission-piecework-royalties.html"
  ],
  "/interactive-tools/stage-5/number/leave-loading/": [
    "/worksheet-creators/stage-5/number/leave-loading.html",
    "/online-quizzes/stage-5/number/leave-loading.html"
  ],
  "/interactive-tools/stage-5/number/paying-over-time/": [
    "/worksheet-creators/stage-5/number/paying-over-time.html",
    "/online-quizzes/stage-5/number/paying-over-time.html"
  ],
  "/interactive-tools/stage-5/algebra/simplifying-algebraic-fractions/": [
    "/worksheet-creators/stage-5/algebra/simplifying-algebraic-fractions.html",
    "/online-quizzes/stage-5/algebra/simplifying-algebraic-fractions/simplify.html",
    "/online-quizzes/stage-5/algebra/simplifying-algebraic-fractions/multiply-and-divide.html",
    "/online-quizzes/stage-5/algebra/simplifying-algebraic-fractions/add-and-subtract.html",
    "/online-quizzes/stage-5/algebra/simplifying-algebraic-fractions/mixed.html"
  ],
  "/interactive-tools/stage-5/number/index-laws/": [
    "/worksheet-creators/stage-5/number/index-laws.html",
    "/online-quizzes/stage-5/number/index-laws/multiply.html",
    "/online-quizzes/stage-5/number/index-laws/divide.html",
    "/online-quizzes/stage-5/number/index-laws/powers.html",
    "/online-quizzes/stage-5/number/index-laws/mixed.html"
  ],
  "/interactive-tools/stage-5/number/index-laws/?tab=4": [
    "/online-quizzes/stage-5/number/index-laws/negative-indices.html",
    "/worksheet-creators/stage-5/number/index-laws.html?laws=neg"
  ],
  "/interactive-tools/stage-5/number/powers-ladder/numbers.html": [
    "/worksheet-creators/stage-4/number/roots-and-index-laws.html",
    "/online-quizzes/stage-4/number/powers-and-roots/index-laws-with-numbers.html",
    "/online-quizzes/stage-4/number/powers-and-roots/indices-mixed.html"
  ],
  "/interactive-tools/stage-5/number/index-laws/numbers.html": [
    "/worksheet-creators/stage-4/number/roots-and-index-laws.html",
    "/online-quizzes/stage-4/number/powers-and-roots/index-laws-with-numbers.html",
    "/online-quizzes/stage-4/number/powers-and-roots/indices-mixed.html"
  ],
  "/interactive-tools/stage-5/number/real-numbers/": [
    "/worksheet-creators/stage-5/number/real-numbers.html",
    "/online-quizzes/stage-5/number/real-numbers/fraction-to-decimal.html",
    "/online-quizzes/stage-5/number/real-numbers/decimal-to-fraction.html",
    "/online-quizzes/stage-5/number/real-numbers/rational-or-irrational.html",
    "/online-quizzes/stage-5/number/real-numbers/mixed.html"
  ],
  "/interactive-tools/stage-5/number/powers-ladder/": [
    "/worksheet-creators/stage-5/number/powers-ladder.html",
    "/online-quizzes/stage-5/number/powers-ladder/index-form.html",
    "/online-quizzes/stage-5/number/powers-ladder/mixed.html"
  ],
  "/interactive-tools/stage-5/number/powers-ladder/?tab=4": [
    "/worksheet-creators/stage-5/number/powers-ladder.html?work=frac",
    "/online-quizzes/stage-5/number/powers-ladder/fractional-indices.html",
    "/online-quizzes/stage-5/number/powers-ladder/mixed.html"
  ],
  "/interactive-tools/stage-5/number/surds/": [
    "/worksheet-creators/stage-5/number/surds.html",
    "/online-quizzes/stage-5/number/surds/roots-and-simplify.html",
    "/online-quizzes/stage-5/number/surds/add-and-subtract.html",
    "/online-quizzes/stage-5/number/surds/multiply-and-divide.html",
    "/online-quizzes/stage-5/number/surds/expand.html",
    "/online-quizzes/stage-5/number/surds/mixed.html"
  ],
  "/interactive-tools/stage-5/number/real-numbers/?stage=4": [
    "/worksheet-creators/stage-5/number/real-numbers.html?stage=4",
    "/online-quizzes/stage-5/number/real-numbers/fraction-to-decimal.html",
    "/online-quizzes/stage-5/number/real-numbers/decimal-to-fraction.html",
    "/online-quizzes/stage-5/number/real-numbers/rational-or-irrational.html"
  ],
  "/interactive-tools/stage-5/algebra/special-products/": [
    "/worksheet-creators/stage-5/algebra/special-products.html",
    "/online-quizzes/stage-5/algebra/special-products/perfect-squares.html",
    "/online-quizzes/stage-5/algebra/special-products/difference-of-two-squares.html",
    "/online-quizzes/stage-5/algebra/special-products/mixed.html"
  ],
  "/interactive-tools/stage-5/algebra/factorising/": [
    "/worksheet-creators/stage-5/algebra/factorising.html",
    "/online-quizzes/stage-5/algebra/factorising/common-factor.html",
    "/online-quizzes/stage-5/algebra/factorising/monic.html",
    "/online-quizzes/stage-5/algebra/factorising/non-monic.html",
    "/online-quizzes/stage-5/algebra/factorising/mixed.html"
  ],
  "/interactive-tools/stage-5/algebra/factorising/?tab=3": [
    "/worksheet-creators/stage-5/algebra/factorising.html",
    "/online-quizzes/stage-5/algebra/factorising/non-monic.html",
    "/online-quizzes/stage-5/algebra/factorising/mixed.html"
  ],
  "/interactive-tools/stage-5/algebra/expanding-brackets/": [
    "/worksheet-creators/stage-5/algebra/expanding-brackets.html",
    "/online-quizzes/stage-5/algebra/expanding-brackets/one-bracket.html",
    "/online-quizzes/stage-5/algebra/expanding-brackets/expand-and-simplify.html",
    "/online-quizzes/stage-5/algebra/expanding-brackets/two-brackets.html",
    "/online-quizzes/stage-5/algebra/expanding-brackets/mixed.html"
  ],
  "/interactive-tools/stage-5/algebra/where-did-the-x-go/": [
    "/interactive-tools/stage-5/algebra/where-did-the-x-go/lesson-plan.html",
    "/worksheet-creators/stage-5/algebra/multiplying-and-dividing-algebraic-fractions.html",
    "/online-quizzes/stage-5/algebra/multiplying-and-dividing-algebraic-fractions/multiplying-algebraic-fractions.html",
    "/online-quizzes/stage-5/algebra/multiplying-and-dividing-algebraic-fractions/dividing-algebraic-fractions.html",
    "/online-quizzes/stage-5/algebra/multiplying-and-dividing-algebraic-fractions/algebraic-fractions-all-four.html"
  ],
  "/interactive-tools/stage-5/algebra/algebraic-fractions/": [
    "/worksheet-creators/stage-5/algebra/algebraic-fractions.html",
    "/online-quizzes/stage-5/algebra/algebraic-fractions.html",
    "/online-quizzes/stage-5/algebra/algebraic-fractions-binomial.html"
  ],
  "/interactive-tools/stage-5/number/income-tax/": [
    "/worksheet-creators/stage-5/number/income-tax.html",
    "/online-quizzes/stage-5/number/income-tax.html"
  ],
  "/interactive-tools/stage-5/number/simple-interest/": [
    "/worksheet-creators/stage-5/number/simple-interest.html",
    "/online-quizzes/stage-5/number/simple-interest.html"
  ],
  "/interactive-tools/stage-5/number/compound-interest/": [
    "/worksheet-creators/stage-5/number/compound-interest.html",
    "/online-quizzes/stage-5/number/compound-interest.html"
  ],
  "/interactive-tools/stage-4/measurement-space/area-of-a-circle/questions.html": [
    "/online-quizzes/stage-4/measurement-space/area-of-a-circle.html"
  ],
  "/interactive-tools/stage-4/measurement-space/area-of-a-circle/": [
    "/worksheet-creators/stage-4/measurement-space/area-of-a-circle.html",
    "/online-quizzes/stage-4/measurement-space/area-of-a-circle.html"
  ],
  "/interactive-tools/stage-4/measurement-space/how-much-of-the-circle/": [
    "/interactive-tools/stage-4/measurement-space/how-much-of-the-circle/pages.html",
    "/worksheet-creators/stage-4/measurement-space/area-of-a-circle.html",
    "/online-quizzes/stage-4/measurement-space/area-of-shapes/sectors-and-joined-shapes.html",
    "/online-quizzes/stage-4/measurement-space/area-of-shapes/area-mixed.html"
  ],
  "/interactive-tools/stage-4/measurement-space/circumference-of-a-circle/questions.html": [
    "/online-quizzes/stage-4/measurement-space/circumference.html"
  ],
  "/interactive-tools/stage-4/measurement-space/circumference-of-a-circle/": [
    "/worksheet-creators/stage-4/measurement-space/circumference-of-a-circle.html",
    "/online-quizzes/stage-4/measurement-space/circumference.html"
  ],
  "/interactive-tools/stage-4/measurement-space/area-of-a-triangle/questions.html": [
    "/online-quizzes/stage-4/measurement-space/area-of-a-triangle.html"
  ],
  "/interactive-tools/stage-4/measurement-space/area-of-a-triangle/": [
    "/worksheet-creators/stage-4/measurement-space/area-of-a-triangle.html",
    "/online-quizzes/stage-4/measurement-space/area-of-a-triangle.html"
  ],
  "/interactive-tools/stage-4/measurement-space/how-big-is-a-hectare/": [
    "/interactive-tools/stage-4/measurement-space/how-big-is-a-hectare/pages.html",
    "/worksheet-creators/stage-4/measurement-space/units-and-heights.html",
    "/online-quizzes/stage-4/measurement-space/area-of-shapes/units-of-area.html",
    "/online-quizzes/stage-4/measurement-space/area-of-shapes/area-mixed.html"
  ],
  "/interactive-tools/stage-4/measurement-space/which-height-goes-with-it/": [
    "/interactive-tools/stage-4/measurement-space/which-height-goes-with-it/pages.html",
    "/worksheet-creators/stage-4/measurement-space/units-and-heights.html",
    "/online-quizzes/stage-4/measurement-space/area-of-shapes/base-height-and-any-side.html",
    "/online-quizzes/stage-4/measurement-space/area-of-shapes/area-mixed.html"
  ],
  "/interactive-tools/stage-4/measurement-space/how-many-formulas/": [
    "/interactive-tools/stage-4/measurement-space/how-many-formulas/pages.html",
    "/worksheet-creators/stage-4/measurement-space/kites-and-composite-shapes.html",
    "/online-quizzes/stage-4/measurement-space/area-of-shapes/kites-rhombuses-and-trapeziums.html",
    "/online-quizzes/stage-4/measurement-space/area-of-shapes/area-mixed.html"
  ],
  "/interactive-tools/stage-4/measurement-space/how-do-you-see-it/": [
    "/interactive-tools/stage-4/measurement-space/how-do-you-see-it/pages.html",
    "/worksheet-creators/stage-4/measurement-space/kites-and-composite-shapes.html",
    "/online-quizzes/stage-4/measurement-space/area-of-shapes/composite-shapes.html",
    "/online-quizzes/stage-4/measurement-space/area-of-shapes/area-mixed.html"
  ],
  "/interactive-tools/stage-4/measurement-space/perimeter-area-rectangle/": [
    "/worksheet-creators/stage-4/measurement-space/perimeter-area-rectangle.html",
    "/online-quizzes/stage-4/measurement-space/area-model.html",
    "/online-quizzes/stage-4/measurement-space/perimeter-area-rectangle.html",
    "/interactive-tools/stage-4/measurement-space/perimeter-area-rectangle/lesson-plan.html"
  ],
  "/interactive-tools/stage-4/measurement-space/what-is-on-the-edge/": [
    "/interactive-tools/stage-4/measurement-space/what-is-on-the-edge/pages.html",
    "/worksheet-creators/stage-4/measurement-space/circumference-of-a-circle.html",
    "/online-quizzes/stage-4/measurement-space/length/arcs-and-edges.html",
    "/online-quizzes/stage-4/measurement-space/length/mixed.html"
  ],
  "/interactive-tools/stage-4/measurement-space/what-fraction-of-the-way-round/": [
    "/interactive-tools/stage-4/measurement-space/what-fraction-of-the-way-round/pages.html",
    "/worksheet-creators/stage-4/measurement-space/circumference-of-a-circle.html",
    "/online-quizzes/stage-4/measurement-space/length/arcs-and-edges.html"
  ],
  "/interactive-tools/stage-4/measurement-space/how-many-turns/": [
    "/interactive-tools/stage-4/measurement-space/how-many-turns/pages.html",
    "/worksheet-creators/stage-4/measurement-space/circumference-of-a-circle.html",
    "/online-quizzes/stage-4/measurement-space/length/circles-and-pi.html"
  ],
  "/interactive-tools/stage-4/measurement-space/is-it-always-3-and-a-bit/": [
    "/interactive-tools/stage-4/measurement-space/is-it-always-3-and-a-bit/pages.html",
    "/worksheet-creators/stage-4/measurement-space/circumference-of-a-circle.html",
    "/online-quizzes/stage-4/measurement-space/length/circles-and-pi.html"
  ],
  "/interactive-tools/stage-4/measurement-space/how-far-from-the-middle/": [
    "/interactive-tools/stage-4/measurement-space/how-far-from-the-middle/pages.html",
    "/worksheet-creators/stage-4/measurement-space/circumference-of-a-circle.html",
    "/online-quizzes/stage-4/measurement-space/length/circles-and-pi.html"
  ],
  "/interactive-tools/stage-4/measurement-space/is-there-a-quicker-way/": [
    "/interactive-tools/stage-4/measurement-space/is-there-a-quicker-way/pages.html",
    "/worksheet-creators/stage-4/measurement-space/perimeter-plane-shapes.html",
    "/online-quizzes/stage-4/measurement-space/length/cuts-and-methods.html"
  ],
  "/interactive-tools/stage-4/measurement-space/perimeter-plane-shapes/": [
    "/worksheet-creators/stage-4/measurement-space/perimeter-plane-shapes.html",
    "/online-quizzes/stage-4/measurement-space/perimeter-plane-shapes.html"
  ],
  "/interactive-tools/stage-4/measurement-space/where-can-c-go/": [
    "/worksheet-creators/stage-4/measurement-space/triangles-and-quadrilaterals.html",
    "/online-quizzes/stage-4/measurement-space/triangles-and-quadrilaterals/triangles.html",
    "/online-quizzes/stage-4/measurement-space/triangles-and-quadrilaterals/mixed.html"
  ],
  "/interactive-tools/stage-4/measurement-space/is-a-square-a-rectangle/": [
    "/worksheet-creators/stage-4/measurement-space/triangles-and-quadrilaterals.html",
    "/online-quizzes/stage-4/measurement-space/triangles-and-quadrilaterals/quadrilaterals.html",
    "/online-quizzes/stage-4/measurement-space/triangles-and-quadrilaterals/mixed.html",
    "/interactive-tools/stage-4/measurement-space/is-a-square-a-rectangle/lesson-plan.html"
  ],
  "/interactive-tools/stage-4/measurement-space/must-it-be/": [
    "/worksheet-creators/stage-4/measurement-space/angles-and-sides-with-reasons.html",
    "/online-quizzes/stage-4/measurement-space/triangles-and-quadrilaterals/find-it-and-say-why.html",
    "/online-quizzes/stage-4/measurement-space/triangles-and-quadrilaterals/mixed.html",
    "/interactive-tools/stage-4/measurement-space/must-it-be/tear-the-corners.html"
  ],
  "/interactive-tools/stage-4/measurement-space/angle-chase/": [
    "/worksheet-creators/stage-4/measurement-space/angles-and-parallel-lines.html",
    "/online-quizzes/stage-4/measurement-space/angle-chase/naming-and-angles-at-a-point.html",
    "/online-quizzes/stage-4/measurement-space/angle-chase/parallel-lines.html",
    "/online-quizzes/stage-4/measurement-space/angle-chase/reason-it-out.html",
    "/online-quizzes/stage-4/measurement-space/angle-chase/mixed.html"
  ],
  "/interactive-tools/stage-4/measurement-space/angles-parallel-lines/questions.html": [
    "/online-quizzes/stage-4/measurement-space/parallel-lines-slide-turn-explain.html"
  ],
  "/interactive-tools/stage-4/measurement-space/angles-parallel-lines/": [
    "/worksheet-creators/stage-4/measurement-space/parallel-lines-slide-turn-explain.html",
    "/online-quizzes/stage-4/measurement-space/parallel-lines-slide-turn-explain.html"
  ],
  "/interactive-tools/stage-4/measurement-space/reading-a-protractor/questions.html": [
    "/online-quizzes/stage-4/measurement-space/reading-a-protractor.html"
  ],
  "/interactive-tools/stage-4/measurement-space/reading-a-protractor/": [
    "/online-quizzes/stage-4/measurement-space/reading-a-protractor.html"
  ],
  "/interactive-tools/stage-4/measurement-space/unit-conversion-number-line/": [
    "/worksheet-creators/stage-4/measurement-space/unit-conversion.html",
    "/online-quizzes/stage-4/measurement-space/unit-conversion.html"
  ],

  /* ---- Stage 4 · Ratios and rates ---- */
  "/interactive-tools/stage-4/ratios-rates/how-many-times-as-much/": [
    "/worksheet-creators/stage-4/ratios-rates/stacked-bar-ratio.html",
    "/online-quizzes/stage-4/ratios-rates/comparing-and-simplifying-ratios.html",
    "/online-quizzes/stage-4/ratios-rates/ratios-and-rates-mixed.html"
  ],
  "/interactive-tools/stage-4/ratios-rates/is-it-worth-it/": [
    "/worksheet-creators/stage-4/ratios-rates/rates-and-distance-time-graphs.html",
    "/online-quizzes/stage-4/ratios-rates/best-buys-speed-and-other-rates.html",
    "/online-quizzes/stage-4/ratios-rates/distance-time-graphs.html",
    "/online-quizzes/stage-4/ratios-rates/ratios-and-rates-mixed.html"
  ],
  "/interactive-tools/stage-4/ratios-rates/can-you-stack-them/": [
    "/worksheet-creators/stage-4/ratios-rates/rates-and-distance-time-graphs.html",
    "/online-quizzes/stage-4/ratios-rates/rates-and-their-units.html",
    "/online-quizzes/stage-4/ratios-rates/ratios-and-rates-mixed.html"
  ],
  "/interactive-tools/stage-4/ratios-rates/stacked-bar-ratio/": [
    "/worksheet-creators/stage-4/ratios-rates/stacked-bar-ratio.html",
    "/online-quizzes/stage-4/ratios-rates/stacked-bar-ratio.html",
    "/online-quizzes/stage-4/ratios-rates/ratios-and-rates-mixed.html"
  ],

  /* ---- Stage 5 ---- */
  "/interactive-tools/stage-5/algebra/complete-the-square/": [
    "/worksheet-creators/stage-5/algebra/complete-the-square.html",
    "/online-quizzes/stage-5/algebra/complete-the-square/completed-square-form.html",
    "/online-quizzes/stage-5/algebra/complete-the-square/solve.html",
    "/online-quizzes/stage-5/algebra/complete-the-square/mixed.html"
  ],
  "/interactive-tools/stage-5/algebra/complete-the-square/?tab=1": [
    "/worksheet-creators/stage-5/algebra/complete-the-square.html",
    "/online-quizzes/stage-5/algebra/complete-the-square/completed-square-form.html",
    "/online-quizzes/stage-5/algebra/complete-the-square/mixed.html"
  ],
  "/interactive-tools/stage-5/algebra/complete-the-square/?tab=2": [
    "/worksheet-creators/stage-5/algebra/complete-the-square.html",
    "/online-quizzes/stage-5/algebra/complete-the-square/solve.html",
    "/online-quizzes/stage-5/algebra/complete-the-square/mixed.html"
  ],
  "/interactive-tools/stage-5/algebra/complete-the-square/?tab=3": [
    "/worksheet-creators/stage-5/algebra/complete-the-square.html",
    "/online-quizzes/stage-5/algebra/complete-the-square/mixed.html"
  ],
  "/interactive-tools/stage-5/algebra/keep-it-true/": [
    "/worksheet-creators/stage-5/algebra/keep-it-true.html",
    "/online-quizzes/stage-5/algebra/keep-it-true/choose-the-move.html",
    "/online-quizzes/stage-5/algebra/keep-it-true/clear-the-fractions.html",
    "/online-quizzes/stage-5/algebra/keep-it-true/words-and-formulas.html",
    "/online-quizzes/stage-5/algebra/keep-it-true/inequalities.html",
    "/online-quizzes/stage-5/algebra/keep-it-true/change-the-subject.html",
    "/online-quizzes/stage-5/algebra/keep-it-true/mixed.html"
  ],
  "/interactive-tools/stage-5/algebra/two-lines-one-point/": [
    "/worksheet-creators/stage-5/algebra/two-lines-one-point.html",
    "/online-quizzes/stage-5/algebra/two-lines-one-point/graphically.html",
    "/online-quizzes/stage-5/algebra/two-lines-one-point/substitution.html",
    "/online-quizzes/stage-5/algebra/two-lines-one-point/elimination.html",
    "/online-quizzes/stage-5/algebra/two-lines-one-point/word-problems.html",
    "/online-quizzes/stage-5/algebra/two-lines-one-point/mixed.html"
  ],
  "/interactive-tools/stage-5/algebra/two-lines-one-point/?tab=1": [
    "/worksheet-creators/stage-5/algebra/two-lines-one-point.html?types=A,B,C,G",
    "/online-quizzes/stage-5/algebra/two-lines-one-point/graphically.html"
  ],
  "/interactive-tools/stage-5/algebra/where-the-two-sides-meet/": [
    "/worksheet-creators/stage-5/algebra/where-the-two-sides-meet.html",
    "/online-quizzes/stage-5/algebra/where-the-two-sides-meet/solve-by-graphing.html",
    "/online-quizzes/stage-5/algebra/where-the-two-sides-meet/squares-and-cubes.html",
    "/online-quizzes/stage-5/algebra/where-the-two-sides-meet/mixed.html"
  ],
  "/interactive-tools/stage-5/algebra/where-the-two-sides-meet/?tab=1": [
    "/worksheet-creators/stage-5/algebra/where-the-two-sides-meet.html?types=A,B,C",
    "/online-quizzes/stage-5/algebra/where-the-two-sides-meet/solve-by-graphing.html"
  ],
  "/interactive-tools/stage-5/algebra/where-the-two-sides-meet/?tab=4": [
    "/worksheet-creators/stage-5/algebra/where-the-two-sides-meet.html?types=E,G,H&levels=medium,spicy",
    "/online-quizzes/stage-5/algebra/where-the-two-sides-meet/squares-and-cubes.html"
  ],
  "/interactive-tools/stage-5/statistics-probability/standard-deviation/": ["/online-quizzes/stage-5/statistics-probability/data-analysis/standard-deviation.html", "/worksheet-creators/stage-5/statistics-probability/standard-deviation.html"],
  "/interactive-tools/stage-5/statistics-probability/quartiles-box-plots/": ["/online-quizzes/stage-5/statistics-probability/data-analysis/quartiles-box-plots.html", "/worksheet-creators/stage-5/statistics-probability/quartiles-box-plots.html"],
  "/interactive-tools/stage-5/statistics-probability/comparing-datasets/": ["/online-quizzes/stage-5/statistics-probability/data-analysis/comparing-datasets.html", "/worksheet-creators/stage-5/statistics-probability/comparing-datasets.html", "/online-quizzes/stage-5/statistics-probability/data-analysis/data-a-mixed.html"],
  "/interactive-tools/stage-5/measurement-space/look-up-look-down/": [
    "/worksheet-creators/stage-5/measurement-space/angles-of-elevation-and-depression.html",
    "/online-quizzes/stage-5/measurement-space/trigonometry/trig-b-elevation-depression.html",
    "/online-quizzes/stage-5/measurement-space/trigonometry/trig-b-mixed.html",
    "/interactive-tools/stage-5/measurement-space/look-up-look-down/clinometer-lesson-plan.html"
  ],
  "/interactive-tools/stage-5/measurement-space/which-way-bearings/": [
    "/worksheet-creators/stage-5/measurement-space/bearings.html",
    "/online-quizzes/stage-5/measurement-space/trigonometry/trig-b-bearings.html",
    "/online-quizzes/stage-5/measurement-space/trigonometry/trig-b-mixed.html"
  ],
  "/interactive-tools/stage-5/measurement-space/inside-the-box/": [
    "/worksheet-creators/stage-5/measurement-space/trigonometry-in-3d.html",
    "/online-quizzes/stage-5/measurement-space/trigonometry/trig-c-3d.html",
    "/online-quizzes/stage-5/measurement-space/trigonometry/trig-c-mixed.html"
  ],
  "/interactive-tools/stage-5/measurement-space/any-triangle/": [
    "/worksheet-creators/stage-5/measurement-space/sine-cosine-and-area-rules.html",
    "/online-quizzes/stage-5/measurement-space/trigonometry/trig-c-sine-cosine.html",
    "/online-quizzes/stage-5/measurement-space/trigonometry/trig-c-area-which-rule.html",
    "/online-quizzes/stage-5/measurement-space/trigonometry/trig-c-mixed.html"
  ],
  "/interactive-tools/stage-5/measurement-space/any-triangle/?tab=5": [
    "/worksheet-creators/stage-5/measurement-space/unit-circle-trig.html?types=J",
    "/online-quizzes/stage-5/measurement-space/trigonometry/trig-d-equations.html"
  ],
  "/interactive-tools/stage-5/measurement-space/one-ratio-two-angles/": [
    "/worksheet-creators/stage-5/measurement-space/unit-circle-trig.html?types=D,E,F,G,J",
    "/online-quizzes/stage-5/measurement-space/trigonometry/trig-d-exact-values.html",
    "/online-quizzes/stage-5/measurement-space/trigonometry/trig-d-equations.html"
  ],
  "/interactive-tools/stage-4/measurement-space/stack-and-fill/": [
    "/worksheet-creators/stage-4/measurement-space/volume-and-capacity.html",
    "/online-quizzes/stage-4/measurement-space/stack-and-fill/views-and-prisms.html",
    "/online-quizzes/stage-4/measurement-space/stack-and-fill/cylinders-and-capacity.html",
    "/online-quizzes/stage-4/measurement-space/stack-and-fill/missing-lengths-and-problems.html",
    "/online-quizzes/stage-4/measurement-space/stack-and-fill/mixed.html"
  ],
  "/interactive-tools/stage-4/measurement-space/how-big-is-the-square/": [
    "/interactive-tools/stage-4/measurement-space/how-big-is-the-square/pages.html",
    "/worksheet-creators/stage-4/measurement-space/squares-on-dot-paper.html",
    "/online-quizzes/stage-4/measurement-space/squares-on-the-sides/squares-areas-and-sides.html",
    "/online-quizzes/stage-4/measurement-space/squares-on-the-sides/mixed.html"
  ],
  "/interactive-tools/stage-4/measurement-space/squares-on-the-sides/": [
    "/interactive-tools/stage-4/measurement-space/squares-on-the-sides/pages.html",
    "/worksheet-creators/stage-4/measurement-space/squares-on-the-sides.html",
    "/online-quizzes/stage-4/measurement-space/squares-on-the-sides/the-theorem.html",
    "/online-quizzes/stage-4/measurement-space/squares-on-the-sides/mixed.html"
  ],
  "/interactive-tools/stage-4/measurement-space/the-missing-square/": [
    "/interactive-tools/stage-4/measurement-space/the-missing-square/pages.html",
    "/worksheet-creators/stage-4/measurement-space/squares-on-the-sides.html",
    "/online-quizzes/stage-4/measurement-space/squares-on-the-sides/find-a-side.html",
    "/online-quizzes/stage-4/measurement-space/squares-on-the-sides/mixed.html"
  ],
  "/interactive-tools/stage-4/measurement-space/is-the-corner-right/": [
    "/interactive-tools/stage-4/measurement-space/is-the-corner-right/pages.html",
    "/worksheet-creators/stage-4/measurement-space/squares-on-the-sides.html",
    "/online-quizzes/stage-4/measurement-space/squares-on-the-sides/right-angled.html",
    "/online-quizzes/stage-4/measurement-space/squares-on-the-sides/mixed.html"
  ],
  "/interactive-tools/stage-4/measurement-space/the-short-cut/": [
    "/interactive-tools/stage-4/measurement-space/the-short-cut/pages.html",
    "/worksheet-creators/stage-4/measurement-space/squares-on-the-sides.html",
    "/online-quizzes/stage-4/measurement-space/squares-on-the-sides/mixed.html"
  ],
  "/interactive-tools/stage-5/measurement-space/same-shape-any-size/": [
    "/worksheet-creators/stage-5/measurement-space/same-shape-any-size.html",
    "/online-quizzes/stage-5/measurement-space/same-shape-any-size/similar-figures.html",
    "/online-quizzes/stage-5/measurement-space/same-shape-any-size/scale-factor.html",
    "/online-quizzes/stage-5/measurement-space/same-shape-any-size/scale-drawings.html",
    "/online-quizzes/stage-5/measurement-space/same-shape-any-size/mixed.html"
  ],
  "/interactive-tools/stage-5/measurement-space/enough-to-be-sure/": [
    "/worksheet-creators/stage-5/measurement-space/congruent-similar-triangles.html",
    "/online-quizzes/stage-5/measurement-space/geometrical-figures-b/congruent-triangles.html",
    "/online-quizzes/stage-5/measurement-space/geometrical-figures-b/similar-triangles.html",
    "/online-quizzes/stage-5/measurement-space/geometrical-figures-b/mixed.html"
  ],
  "/interactive-tools/stage-5/measurement-space/same-shape-any-size/?tab=6": [
    "/worksheet-creators/stage-5/measurement-space/congruent-similar-triangles.html?types=I",
    "/online-quizzes/stage-5/measurement-space/geometrical-figures-b/areas-and-volumes.html",
    "/online-quizzes/stage-5/measurement-space/geometrical-figures-b/mixed.html"
  ],
  "/interactive-tools/stage-5/measurement-space/all-the-way-round/": [
    "/worksheet-creators/stage-5/measurement-space/angles-in-polygons.html",
    "/online-quizzes/stage-5/measurement-space/geometrical-figures-b/angles-in-polygons.html",
    "/online-quizzes/stage-5/measurement-space/geometrical-figures-b/mixed.html"
  ],
  "/interactive-tools/stage-5/measurement-space/find-the-centre/": [
    "/worksheet-creators/stage-5/measurement-space/chords-and-angles-in-circles.html",
    "/online-quizzes/stage-5/measurement-space/chords-and-angles-in-circles/chords-and-the-centre.html",
    "/online-quizzes/stage-5/measurement-space/chords-and-angles-in-circles/chords-and-angles-mixed.html"
  ],
  "/interactive-tools/stage-5/measurement-space/follow-the-arc/": [
    "/worksheet-creators/stage-5/measurement-space/chords-and-angles-in-circles.html",
    "/online-quizzes/stage-5/measurement-space/chords-and-angles-in-circles/angles-on-an-arc.html",
    "/online-quizzes/stage-5/measurement-space/chords-and-angles-in-circles/cyclic-quadrilaterals.html",
    "/online-quizzes/stage-5/measurement-space/chords-and-angles-in-circles/chords-and-angles-mixed.html"
  ],
  "/interactive-tools/stage-5/measurement-space/just-touching/": [
    "/worksheet-creators/stage-5/measurement-space/tangents-and-secants.html",
    "/online-quizzes/stage-5/measurement-space/tangents-and-secants/tangents.html",
    "/online-quizzes/stage-5/measurement-space/tangents-and-secants/the-alternate-segment.html",
    "/online-quizzes/stage-5/measurement-space/tangents-and-secants/tangents-and-secants-mixed.html"
  ],
  "/interactive-tools/stage-5/measurement-space/same-product/": [
    "/worksheet-creators/stage-5/measurement-space/tangents-and-secants.html",
    "/online-quizzes/stage-5/measurement-space/tangents-and-secants/products-of-lengths.html",
    "/online-quizzes/stage-5/measurement-space/tangents-and-secants/tangents-and-secants-mixed.html"
  ],
  "/interactive-tools/stage-5/measurement-space/prove-it-in-circles/": [
    "/worksheet-creators/stage-5/measurement-space/circle-proofs.html",
    "/online-quizzes/stage-5/measurement-space/circle-proofs/which-theorem.html",
    "/online-quizzes/stage-5/measurement-space/circle-proofs/circle-proofs.html"
  ],
  "/interactive-tools/stage-5/measurement-space/prove-it/": [
    "/worksheet-creators/stage-5/measurement-space/congruence-similarity-proofs.html",
    "/online-quizzes/stage-5/measurement-space/geometrical-figures-c/congruence-similarity-proofs.html",
    "/online-quizzes/stage-5/measurement-space/geometrical-figures-c/mixed.html"
  ],
  "/interactive-tools/stage-5/measurement-space/definitions-properties-tests/": [
    "/worksheet-creators/stage-5/measurement-space/definitions-properties-tests.html",
    "/online-quizzes/stage-5/measurement-space/geometrical-figures-c/properties.html",
    "/online-quizzes/stage-5/measurement-space/geometrical-figures-c/tests.html",
    "/online-quizzes/stage-5/measurement-space/geometrical-figures-c/mixed.html"
  ],
  "/interactive-tools/stage-5/measurement-space/same-angle-same-shape/": [
    "/worksheet-creators/stage-5/measurement-space/right-angled-trigonometry.html",
    "/online-quizzes/stage-5/measurement-space/trigonometry/trig-a-name-the-sides.html",
    "/online-quizzes/stage-5/measurement-space/trigonometry/trig-a-find-a-side.html",
    "/online-quizzes/stage-5/measurement-space/trigonometry/trig-a-find-an-angle.html",
    "/online-quizzes/stage-5/measurement-space/trigonometry/trig-a-mixed.html"
  ],
  "/interactive-tools/stage-5/statistics-probability/samples-and-surveys/": [
    "/worksheet-creators/stage-5/statistics-probability/samples-and-surveys.html",
    "/online-quizzes/stage-5/statistics-probability/data-analysis/samples-and-sampling.html",
    "/online-quizzes/stage-5/statistics-probability/data-analysis/surveys-and-reports.html",
    "/online-quizzes/stage-5/statistics-probability/data-analysis/data-c-mixed.html",
    "/worksheet-creators/stage-5/statistics-probability/statistical-inquiry-planner.html",
    "/worksheet-creators/stage-5/statistics-probability/statistical-inquiry-lesson-plan.html"
  ],
  "/interactive-tools/stage-5/statistics-probability/two-variables/": [
    "/worksheet-creators/stage-5/statistics-probability/two-variables.html",
    "/online-quizzes/stage-5/statistics-probability/data-analysis/variables-and-cause.html",
    "/online-quizzes/stage-5/statistics-probability/data-analysis/scatter-plots.html",
    "/online-quizzes/stage-5/statistics-probability/data-analysis/describe-and-predict.html",
    "/online-quizzes/stage-5/statistics-probability/data-analysis/data-b-mixed.html"
  ],
  "/interactive-tools/stage-5/measurement-space/scientific-notation/": [
    "/worksheet-creators/stage-5/measurement-space/scientific-notation.html",
    "/online-quizzes/stage-5/measurement-space/magnitude/scientific-notation.html",
    "/online-quizzes/stage-5/measurement-space/magnitude/mixed.html"
  ],
  "/interactive-tools/stage-5/measurement-space/rounding-significant-figures/": [
    "/worksheet-creators/stage-5/measurement-space/rounding-significant-figures.html",
    "/online-quizzes/stage-5/measurement-space/magnitude/rounding-significant-figures.html",
    "/online-quizzes/stage-5/measurement-space/magnitude/mixed.html"
  ],
  "/interactive-tools/stage-5/measurement-space/absolute-percentage-error/": [
    "/worksheet-creators/stage-5/measurement-space/absolute-percentage-error.html",
    "/online-quizzes/stage-5/measurement-space/magnitude/absolute-percentage-error.html",
    "/online-quizzes/stage-5/measurement-space/magnitude/mixed.html"
  ],
  "/interactive-tools/stage-5/algebra/zero-product/": [
    "/worksheet-creators/stage-5/algebra/zero-product.html",
    "/online-quizzes/stage-5/algebra/zero-product/zero-product-and-monic.html"
  ],
  "/interactive-tools/stage-5/algebra/zero-product/?tab=2": [
    "/worksheet-creators/stage-5/algebra/zero-product.html",
    "/online-quizzes/stage-5/algebra/zero-product/zero-product-and-monic.html"
  ],
  "/interactive-tools/stage-5/algebra/zero-product/?tab=3": [
    "/worksheet-creators/stage-5/algebra/zero-product.html?types=A,E&levels=medium,spicy",
    "/online-quizzes/stage-5/algebra/zero-product/non-monic.html"
  ],
  "/interactive-tools/stage-5/algebra/zero-product/?tab=4": [
    "/worksheet-creators/stage-5/algebra/zero-product.html?types=F,G,K&levels=mild,medium,spicy",
    "/online-quizzes/stage-5/algebra/zero-product/choose-a-method.html",
    "/online-quizzes/stage-5/algebra/zero-product/mixed.html"
  ],
  "/interactive-tools/stage-5/algebra/keep-it-true/?tab=4": [
    "/worksheet-creators/stage-5/algebra/keep-it-true.html?work=ineq",
    "/online-quizzes/stage-5/algebra/keep-it-true/inequalities.html"
  ],
  "/interactive-tools/stage-5/algebra/keep-it-true/?tab=5": [
    "/worksheet-creators/stage-5/algebra/keep-it-true.html?work=subject",
    "/online-quizzes/stage-5/algebra/keep-it-true/change-the-subject.html"
  ],
  "/interactive-tools/stage-5/algebra/keep-it-true/?tab=2": [
    "/worksheet-creators/stage-5/algebra/keep-it-true.html?work=fractions&levels=medium,spicy",
    "/online-quizzes/stage-5/algebra/keep-it-true/clear-the-fractions.html"
  ],
  "/interactive-tools/stage-5/measurement-space/unit-circle-trig-ratios/": [
    "/interactive-tools/stage-5/measurement-space/unit-circle-trig-ratios/lesson-plan.html",
    "/flip-cards/unit-circle-related-angles.html",
    "/worksheet-creators/stage-5/measurement-space/unit-circle-trig.html",
    "/online-quizzes/stage-5/measurement-space/trigonometry/trig-d-unit-circle-graphs.html",
    "/online-quizzes/stage-5/measurement-space/trigonometry/trig-d-mixed.html"
  ],
  "/interactive-tools/stage-4/statistics-probability/what-kind-of-data/": [
    "/worksheet-creators/stage-4/statistics-probability/classifying-and-drawing-data.html",
    "/online-quizzes/stage-4/statistics-probability/data-and-graphs/what-kind-of-data.html",
    "/online-quizzes/stage-4/statistics-probability/data-and-graphs/mixed.html"
  ],
  "/interactive-tools/stage-4/statistics-probability/whats-typical/": [
    "/worksheet-creators/stage-4/statistics-probability/mean-median-mode-and-range.html",
    "/online-quizzes/stage-4/statistics-probability/analysing-data/whats-typical.html",
    "/online-quizzes/stage-4/statistics-probability/analysing-data/mixed.html"
  ],
  "/interactive-tools/stage-4/statistics-probability/what-moves/": [
    "/worksheet-creators/stage-4/statistics-probability/outliers-shape-and-conclusions.html",
    "/online-quizzes/stage-4/statistics-probability/analysing-data/what-moves.html",
    "/online-quizzes/stage-4/statistics-probability/analysing-data/mixed.html"
  ],
  "/interactive-tools/stage-4/statistics-probability/what-can-we-conclude/": [
    "/worksheet-creators/stage-4/statistics-probability/outliers-shape-and-conclusions.html",
    "/online-quizzes/stage-4/statistics-probability/analysing-data/what-can-we-conclude.html",
    "/online-quizzes/stage-4/statistics-probability/analysing-data/mixed.html"
  ],
  "/interactive-tools/stage-4/statistics-probability/what-does-the-graph-say/": [
    "/worksheet-creators/stage-4/statistics-probability/reading-and-questioning-graphs.html",
    "/online-quizzes/stage-4/statistics-probability/data-and-graphs/what-does-the-graph-say.html",
    "/online-quizzes/stage-4/statistics-probability/data-and-graphs/mixed.html"
  ],
  "/interactive-tools/stage-4/statistics-probability/build-the-graph/": [
    "/worksheet-creators/stage-4/statistics-probability/classifying-and-drawing-data.html",
    "/online-quizzes/stage-4/statistics-probability/data-and-graphs/build-the-graph.html",
    "/online-quizzes/stage-4/statistics-probability/data-and-graphs/mixed.html"
  ],
  "/interactive-tools/stage-5/statistics-probability/two-shots/": [
    "/worksheet-creators/stage-5/statistics-probability/multistage-experiments.html?types=A,B,C,D,E,G,J,L",
    "/online-quizzes/stage-5/statistics-probability/multistage-probability/every-outcome.html",
    "/online-quizzes/stage-5/statistics-probability/multistage-probability/a-share-of-a-share.html",
    "/online-quizzes/stage-5/statistics-probability/multistage-probability/mixed.html"
  ],
  "/interactive-tools/stage-5/statistics-probability/does-it-remember/": [
    "/worksheet-creators/stage-5/statistics-probability/multistage-experiments.html?types=F,G,H,K",
    "/online-quizzes/stage-5/statistics-probability/multistage-probability/a-share-of-a-share.html",
    "/online-quizzes/stage-5/statistics-probability/multistage-probability/every-outcome.html",
    "/online-quizzes/stage-5/statistics-probability/multistage-probability/mixed.html"
  ],
  "/interactive-tools/stage-5/statistics-probability/at-least-one/": [
    "/worksheet-creators/stage-5/statistics-probability/multistage-experiments.html?types=I,J,M,N",
    "/online-quizzes/stage-5/statistics-probability/multistage-probability/at-least-one.html",
    "/online-quizzes/stage-5/statistics-probability/multistage-probability/mixed.html"
  ],
  "/interactive-tools/stage-5/statistics-probability/battle-royale/": [
    "/worksheet-creators/stage-5/statistics-probability/multistage-experiments.html?types=D,E,G,J,K",
    "/online-quizzes/stage-5/statistics-probability/multistage-probability/a-share-of-a-share.html",
    "/online-quizzes/stage-5/statistics-probability/multistage-probability/mixed.html"
  ],
  "/interactive-tools/stage-5/statistics-probability/coin-flip/": [
    "/worksheet-creators/stage-5/statistics-probability/multistage-experiments.html?types=A,D,G,J,K",
    "/online-quizzes/stage-5/statistics-probability/multistage-probability/every-outcome.html",
    "/online-quizzes/stage-5/statistics-probability/multistage-probability/a-share-of-a-share.html",
    "/online-quizzes/stage-5/statistics-probability/multistage-probability/mixed.html"
  ],
  "/interactive-tools/stage-5/statistics-probability/stand-in/": [
    "/worksheet-creators/stage-5/statistics-probability/plan-run-and-judge-a-simulation.html",
    "/online-quizzes/stage-5/statistics-probability/multistage-probability/simulations.html",
    "/online-quizzes/stage-5/statistics-probability/multistage-probability/mixed.html"
  ],
  "/interactive-tools/stage-5/statistics-probability/venn-diagrams/": [
    "/worksheet-creators/stage-5/statistics-probability/venn-diagrams-and-two-way-tables.html?types=A,B,C,D,E,F",
    "/online-quizzes/stage-5/statistics-probability/venn-diagrams-tables-and-claims/venn-diagrams-and-sets.html",
    "/online-quizzes/stage-5/statistics-probability/venn-diagrams-tables-and-claims/mixed.html"
  ],
  "/interactive-tools/stage-5/statistics-probability/same-people-two-pictures/": [
    "/worksheet-creators/stage-5/statistics-probability/venn-diagrams-and-two-way-tables.html?types=D,E,G,H,I,M",
    "/online-quizzes/stage-5/statistics-probability/venn-diagrams-tables-and-claims/two-way-tables.html",
    "/online-quizzes/stage-5/statistics-probability/venn-diagrams-tables-and-claims/mixed.html"
  ],
  "/interactive-tools/stage-5/statistics-probability/this-that-or-both/": [
    "/worksheet-creators/stage-5/statistics-probability/venn-diagrams-and-two-way-tables.html?types=J,K,L,N,O",
    "/online-quizzes/stage-5/statistics-probability/venn-diagrams-tables-and-claims/and-or-not.html",
    "/online-quizzes/stage-5/statistics-probability/venn-diagrams-tables-and-claims/mixed.html"
  ],
  "/interactive-tools/stage-5/statistics-probability/who-is-it/": [
    "/worksheet-creators/stage-5/statistics-probability/conditions-and-claims.html?types=A,B,C,D,E,F,G,H,I",
    "/online-quizzes/stage-5/statistics-probability/venn-diagrams-tables-and-claims/given-that.html",
    "/online-quizzes/stage-5/statistics-probability/venn-diagrams-tables-and-claims/mixed.html"
  ],
  "/interactive-tools/stage-5/statistics-probability/says-who/": [
    "/worksheet-creators/stage-5/statistics-probability/conditions-and-claims.html?types=J,K,L,M,N",
    "/online-quizzes/stage-5/statistics-probability/venn-diagrams-tables-and-claims/given-that.html",
    "/online-quizzes/stage-5/statistics-probability/venn-diagrams-tables-and-claims/mixed.html"
  ],
  "/interactive-tools/stage-4/statistics-probability/are-you-in/": [
    "/interactive-tools/stage-4/statistics-probability/are-you-in/cards.html",
    "/worksheet-creators/stage-4/statistics-probability/chance-and-complements.html?types=A,B,C,D,Q,R",
    "/online-quizzes/stage-4/statistics-probability/chance-experiments/sample-space-and-chance.html",
    "/online-quizzes/stage-4/statistics-probability/chance-experiments/mixed.html"
  ],
  "/interactive-tools/stage-4/statistics-probability/which-bag/": [
    "/interactive-tools/stage-4/statistics-probability/which-bag/bags.html",
    "/worksheet-creators/stage-4/statistics-probability/chance-and-complements.html?types=E,F,G,H,I",
    "/online-quizzes/stage-4/statistics-probability/chance-experiments/sharing-out-1.html",
    "/online-quizzes/stage-4/statistics-probability/chance-experiments/mixed.html"
  ],
  "/interactive-tools/stage-4/statistics-probability/everyone-else/": [
    "/interactive-tools/stage-4/statistics-probability/everyone-else/pairs.html",
    "/worksheet-creators/stage-4/statistics-probability/chance-and-complements.html?types=J,K,L,M,N",
    "/online-quizzes/stage-4/statistics-probability/chance-experiments/complementary-events.html",
    "/online-quizzes/stage-4/statistics-probability/chance-experiments/mixed.html"
  ],
  "/interactive-tools/stage-4/statistics-probability/count-it-or-try-it/": [
    "/interactive-tools/stage-4/statistics-probability/count-it-or-try-it/sheets.html",
    "/worksheet-creators/stage-4/statistics-probability/expected-and-observed.html?types=A,B,C,D,E,F,G,H,M,N,O",
    "/online-quizzes/stage-4/statistics-probability/chance-experiments/expected-and-observed.html",
    "/online-quizzes/stage-4/statistics-probability/chance-experiments/mixed.html"
  ],
  "/interactive-tools/stage-4/statistics-probability/fair-day/": [
    "/interactive-tools/stage-4/statistics-probability/fair-day/pages.html",
    "/worksheet-creators/stage-4/statistics-probability/expected-and-observed.html?types=I,J",
    "/online-quizzes/stage-4/statistics-probability/chance-experiments/mixed.html"
  ],
  "/interactive-tools/stage-4/statistics-probability/bin-toss/": [
    "/interactive-tools/stage-4/statistics-probability/bin-toss/lesson-plan.html",
    "/interactive-tools/stage-4/statistics-probability/bin-toss/student-interactive/"
  ]
};

window.MMT_WHOLE_TOPIC_QUIZZES = {
  /* ---- Early Stage 1 (Kindergarten; one level; read aloud, picture answers) ---- */
  "/online-quizzes/early-stage-1/number/counting.html": "Counting and Seeing How Many",
  "/online-quizzes/early-stage-1/number/numbers-to-20.html": "Numbers to 20",
  "/online-quizzes/early-stage-1/number/adding-taking-away.html": "Adding and Taking Away",
  "/online-quizzes/early-stage-1/number/parts-of-numbers.html": "Parts of Numbers to 10",
  "/online-quizzes/early-stage-1/number/patterns.html": "Patterns",
  "/online-quizzes/early-stage-1/number/sharing-equal-groups.html": "Sharing and Equal Groups",
  "/online-quizzes/early-stage-1/measurement-space/position.html": "Position",
  "/online-quizzes/early-stage-1/measurement-space/length.html": "Length",
  "/online-quizzes/early-stage-1/measurement-space/half-a-length.html": "Half a Length",
  "/online-quizzes/early-stage-1/measurement-space/2d-shapes.html": "2D Shapes",
  "/online-quizzes/early-stage-1/measurement-space/area.html": "Area",
  "/online-quizzes/early-stage-1/measurement-space/3d-objects.html": "3D Objects",
  "/online-quizzes/early-stage-1/measurement-space/volume.html": "Volume and Capacity",
  "/online-quizzes/early-stage-1/measurement-space/mass.html": "Mass",
  "/online-quizzes/early-stage-1/measurement-space/time.html": "Time",
  "/online-quizzes/early-stage-1/statistics-probability/data.html": "Data",
  /* ---- Stage 1 and Stage 2 (levels are the syllabus parts; read aloud) ---- */
  "/online-quizzes/stage-1/number/reading-ordering-numbers.html": "Reading and Ordering Numbers",
  "/online-quizzes/stage-1/number/partitioning-numbers.html": "Partitioning Numbers",
  "/online-quizzes/stage-1/number/adding-taking-away.html": "Adding and Taking Away",
  "/online-quizzes/stage-1/number/equal-groups.html": "Equal Groups",
  "/online-quizzes/stage-1/measurement-space/position.html": "Position",
  "/online-quizzes/stage-1/measurement-space/length.html": "Length",
  "/online-quizzes/stage-1/measurement-space/halves-quarters-eighths.html": "Halves, Quarters and Eighths",
  "/online-quizzes/stage-1/measurement-space/2d-shapes.html": "2D Shapes",
  "/online-quizzes/stage-1/measurement-space/area.html": "Area",
  "/online-quizzes/stage-1/measurement-space/3d-objects.html": "3D Objects",
  "/online-quizzes/stage-1/measurement-space/volume-capacity.html": "Capacity and Volume",
  "/online-quizzes/stage-1/measurement-space/mass.html": "Mass",
  "/online-quizzes/stage-1/measurement-space/time.html": "Time",
  "/online-quizzes/stage-1/statistics-probability/data-collecting.html": "Collecting Data",
  "/online-quizzes/stage-1/statistics-probability/data-interpreting.html": "Reading Graphs and Tables",
  "/online-quizzes/stage-1/statistics-probability/chance.html": "Chance",
  "/online-quizzes/stage-2/number/whole-numbers.html": "Whole Numbers",
  "/online-quizzes/stage-2/number/decimals.html": "Decimals",
  "/online-quizzes/stage-2/number/addition-subtraction.html": "Addition and Subtraction",
  "/online-quizzes/stage-2/number/additive-number-sentences.html": "Missing Numbers: Adding and Subtracting",
  "/online-quizzes/stage-2/number/multiplication-division.html": "Multiplication and Division",
  "/online-quizzes/stage-2/number/multiplicative-number-sentences.html": "Missing Numbers: Multiplying and Dividing",
  "/online-quizzes/stage-2/number/fractions.html": "Fractions",
  "/online-quizzes/stage-2/measurement-space/position.html": "Maps and Directions",
  "/online-quizzes/stage-2/measurement-space/length.html": "Length",
  "/online-quizzes/stage-2/measurement-space/angles.html": "Angles",
  "/online-quizzes/stage-2/measurement-space/2d-shapes.html": "2D Shapes",
  "/online-quizzes/stage-2/measurement-space/transformations.html": "Moving and Joining Shapes",
  "/online-quizzes/stage-2/measurement-space/area.html": "Area",
  "/online-quizzes/stage-2/measurement-space/3d-objects.html": "3D Objects",
  "/online-quizzes/stage-2/measurement-space/volume-capacity.html": "Capacity and Volume",
  "/online-quizzes/stage-2/measurement-space/mass.html": "Mass",
  "/online-quizzes/stage-2/measurement-space/time.html": "Time",
  "/online-quizzes/stage-2/statistics-probability/data-collecting-graphing.html": "Collecting and Graphing Data",
  "/online-quizzes/stage-2/statistics-probability/data-interpreting.html": "Reading Tables and Graphs",
  "/online-quizzes/stage-2/statistics-probability/chance.html": "Chance",
  /* ---- Stage 3 (levels are the syllabus parts: Part A / Parts A and B, or Part B) ---- */
  "/online-quizzes/stage-3/number/whole-numbers-integers.html": "Represents Numbers: Whole Numbers and Integers",
  "/online-quizzes/stage-3/number/decimals.html": "Represents Numbers: Decimals",
  "/online-quizzes/stage-3/number/percentages.html": "Represents Numbers: Percentages",
  "/online-quizzes/stage-3/number/additive-relations.html": "Additive Relations",
  "/online-quizzes/stage-3/number/multiplying-dividing.html": "Multiplicative Relations: Multiplying and Dividing",
  "/online-quizzes/stage-3/number/number-sentences-patterns.html": "Multiplicative Relations: Number Sentences and Patterns",
  "/online-quizzes/stage-3/number/fractions.html": "Fractions: Comparing, Adding and Subtracting",
  "/online-quizzes/stage-3/number/fractions-of-quantities.html": "Fractions: Fractions of Quantities",
  "/online-quizzes/stage-3/measurement-space/position.html": "Geometric Measure: Position",
  "/online-quizzes/stage-3/measurement-space/length.html": "Geometric Measure: Length",
  "/online-quizzes/stage-3/measurement-space/angles.html": "Geometric Measure: Angles",
  "/online-quizzes/stage-3/measurement-space/2d-shapes.html": "2D Spatial Structure: Shapes and Transformations",
  "/online-quizzes/stage-3/measurement-space/area-rectangles.html": "2D Spatial Structure: Area of Rectangles",
  "/online-quizzes/stage-3/measurement-space/area-triangles-composite.html": "2D Spatial Structure: Area of Composite Figures, Parallelograms and Triangles",
  "/online-quizzes/stage-3/measurement-space/3d-objects.html": "3D Spatial Structure: 3D Objects",
  "/online-quizzes/stage-3/measurement-space/volume-capacity.html": "3D Spatial Structure: Volume and Capacity",
  "/online-quizzes/stage-3/measurement-space/mass.html": "Non-Spatial Measure: Mass",
  "/online-quizzes/stage-3/measurement-space/time.html": "Non-Spatial Measure: Time",
  "/online-quizzes/stage-3/statistics-probability/data-collecting-displaying.html": "Data: Collecting and Displaying Data",
  "/online-quizzes/stage-3/statistics-probability/data-interpreting.html": "Data: Interpreting Data",
  "/online-quizzes/stage-3/statistics-probability/chance.html": "Chance",
  /* ---- Stage 4 ---- */
  "/online-quizzes/stage-4/number/computation-with-integers.html":                         "Computation with Integers",
  "/online-quizzes/stage-4/number/fractions-decimals-percentages.html":                    "Fractions, Decimals and Percentages",
  "/online-quizzes/stage-4/number/indices.html":                                           "Indices",
  "/online-quizzes/stage-4/ratios-rates/ratios-and-rates.html":                            "Ratios and Rates",
  "/online-quizzes/stage-4/algebra/algebraic-techniques.html":                             "Algebraic Techniques",
  "/online-quizzes/stage-4/algebra/equations.html":                                        "Equations",
  "/online-quizzes/stage-4/algebra/linear-relationships.html":                             "Linear Relationships",
  "/online-quizzes/stage-4/measurement-space/length.html":                                 "Length",
  "/online-quizzes/stage-4/measurement-space/pythagoras.html":                             "Right-Angled Triangles (Pythagoras)",
  "/online-quizzes/stage-4/measurement-space/area.html":                                   "Area",
  "/online-quizzes/stage-4/measurement-space/volume.html":                                 "Volume",
  "/online-quizzes/stage-4/measurement-space/angle-relationships.html":                    "Angle Relationships",
  "/online-quizzes/stage-4/measurement-space/properties-of-geometrical-figures.html":      "Properties of Geometrical Figures",
  "/online-quizzes/stage-4/statistics-probability/data-classification-visualisation.html": "Data Classification and Visualisation",
  "/online-quizzes/stage-4/statistics-probability/data-analysis.html":                     "Data Analysis",
  "/online-quizzes/stage-4/statistics-probability/probability.html":                       "Probability",
  /* ---- Stage 5 (Core and Path outcomes; levels Basic / Expected) ---- */
  "/online-quizzes/stage-5/number/financial-mathematics-a.html": "Financial Mathematics A: Earning, Spending and Simple Interest",
  "/online-quizzes/stage-5/number/financial-mathematics-b.html": "Financial Mathematics B: Compound Interest and Depreciation",
  "/online-quizzes/stage-5/algebra/algebraic-techniques-a.html": "Algebraic Techniques A: Algebraic Fractions and Expanding",
  "/online-quizzes/stage-5/algebra/algebraic-techniques-b.html": "Algebraic Techniques B: Factorising and Binomial Products",
  "/online-quizzes/stage-5/algebra/algebraic-techniques-c.html": "Algebraic Techniques C: Special Products and Factorising",
  "/online-quizzes/stage-5/number/indices-a.html": "Indices A: Index Laws, Zero and Negative Indices",
  "/online-quizzes/stage-5/number/indices-b.html": "Indices B: Negative Indices in Algebra",
  "/online-quizzes/stage-5/number/indices-c.html": "Indices C: Surds and Fractional Indices",
  "/online-quizzes/stage-5/algebra/equations-a.html": "Equations A: Linear Equations",
  "/online-quizzes/stage-5/algebra/equations-b.html": "Equations B: Quadratics, Cubics and Inequalities",
  "/online-quizzes/stage-5/algebra/equations-c.html": "Equations C: Literal, Quadratic and Simultaneous Equations",
  "/online-quizzes/stage-5/algebra/linear-relationships-a.html": "Linear Relationships A: Midpoint, Gradient and Distance",
  "/online-quizzes/stage-5/algebra/linear-relationships-b.html": "Linear Relationships B: Gradient–Intercept Form",
  "/online-quizzes/stage-5/algebra/linear-relationships-c.html": "Linear Relationships C: Coordinate Geometry and Transformations",
  "/online-quizzes/stage-5/algebra/non-linear-relationships-a.html": "Non-Linear Relationships A: Tables and Graphs",
  "/online-quizzes/stage-5/algebra/non-linear-relationships-b.html": "Non-Linear Relationships B: Parabolas and Exponential Curves",
  "/online-quizzes/stage-5/algebra/non-linear-relationships-c.html": "Non-Linear Relationships C: Parabolas, Hyperbolas, Circles and More",
  "/online-quizzes/stage-5/ratios-rates/variation-and-rates-a.html": "Variation and Rates of Change A: Direct and Inverse Variation",
  "/online-quizzes/stage-5/ratios-rates/variation-and-rates-b.html": "Variation and Rates of Change B: Rates of Change",
  "/online-quizzes/stage-5/algebra/polynomials.html": "Polynomials",
  "/online-quizzes/stage-5/algebra/logarithms.html": "Logarithms",
  "/online-quizzes/stage-5/algebra/functions-and-other-graphs.html": "Functions and Other Graphs",
  "/online-quizzes/stage-5/number/numbers-of-any-magnitude.html": "Numbers of Any Magnitude",
  "/online-quizzes/stage-5/measurement-space/trigonometry-a.html": "Trigonometry A: Right-Angled Triangles",
  "/online-quizzes/stage-5/measurement-space/trigonometry-b.html": "Trigonometry B: Elevation, Depression and Bearings",
  "/online-quizzes/stage-5/measurement-space/trigonometry-c.html": "Trigonometry C: Non-Right-Angled Triangles and 3D Problems",
  "/online-quizzes/stage-5/measurement-space/trigonometry-d.html": "Trigonometry D: The Unit Circle and Trigonometric Equations",
  "/online-quizzes/stage-5/measurement-space/area-and-surface-area-a.html": "Area and Surface Area A: Composite Areas, Prisms and Cylinders",
  "/online-quizzes/stage-5/measurement-space/area-and-surface-area-b.html": "Area and Surface Area B: Pyramids, Cones and Spheres",
  "/online-quizzes/stage-5/measurement-space/volume-a.html": "Volume A: Prisms, Cylinders and Composite Solids",
  "/online-quizzes/stage-5/measurement-space/volume-b.html": "Volume B: Pyramids, Cones and Spheres",
  "/online-quizzes/stage-5/measurement-space/geometrical-figures-a.html": "Properties of Geometrical Figures A: Similar Figures and Scale",
  "/online-quizzes/stage-5/measurement-space/geometrical-figures-b.html": "Properties of Geometrical Figures B: Congruence, Similarity and Reasoning",
  "/online-quizzes/stage-5/measurement-space/geometrical-figures-c.html": "Properties of Geometrical Figures C: Geometric Proofs",
  "/online-quizzes/stage-5/measurement-space/circle-geometry.html": "Circle Geometry",
  "/online-quizzes/stage-5/measurement-space/introduction-to-networks.html": "Introduction to Networks",
  "/online-quizzes/stage-5/statistics-probability/data-analysis-a.html": "Data Analysis A: Quartiles, Box Plots and Standard Deviation",
  "/online-quizzes/stage-5/statistics-probability/data-analysis-b.html": "Data Analysis B: Bivariate Data",
  "/online-quizzes/stage-5/statistics-probability/data-analysis-c.html": "Data Analysis C: Statistical Inquiries and Media Reports",
  "/online-quizzes/stage-5/statistics-probability/probability-a.html": "Probability A: Multistage Chance Experiments",
  "/online-quizzes/stage-5/statistics-probability/probability-b.html": "Probability B: Venn Diagrams, Two-Way Tables and Conditional Probability",
};

window.MMT_WHOLE_TOPIC_WORKSHEETS = {
  /* ---- Early Stage 1 (Kindergarten; very large print; the quiz's own questions) ---- */
  "/worksheet-creators/early-stage-1/number/counting/": "Counting and Seeing How Many",
  "/worksheet-creators/early-stage-1/number/numbers-to-20/": "Numbers to 20",
  "/worksheet-creators/early-stage-1/number/adding-taking-away/": "Adding and Taking Away",
  "/worksheet-creators/early-stage-1/number/parts-of-numbers/": "Parts of Numbers to 10",
  "/worksheet-creators/early-stage-1/number/patterns/": "Patterns",
  "/worksheet-creators/early-stage-1/number/sharing-equal-groups/": "Sharing and Equal Groups",
  "/worksheet-creators/early-stage-1/measurement-space/position/": "Position",
  "/worksheet-creators/early-stage-1/measurement-space/length/": "Length",
  "/worksheet-creators/early-stage-1/measurement-space/half-a-length/": "Half a Length",
  "/worksheet-creators/early-stage-1/measurement-space/2d-shapes/": "2D Shapes",
  "/worksheet-creators/early-stage-1/measurement-space/area/": "Area",
  "/worksheet-creators/early-stage-1/measurement-space/3d-objects/": "3D Objects",
  "/worksheet-creators/early-stage-1/measurement-space/volume/": "Volume and Capacity",
  "/worksheet-creators/early-stage-1/measurement-space/mass/": "Mass",
  "/worksheet-creators/early-stage-1/measurement-space/time/": "Time",
  "/worksheet-creators/early-stage-1/statistics-probability/data/": "Data",
  /* ---- Stage 1 and Stage 2 (levels are the syllabus parts; large print) ---- */
  "/worksheet-creators/stage-1/number/reading-ordering-numbers/": "Reading and Ordering Numbers",
  "/worksheet-creators/stage-1/number/partitioning-numbers/": "Partitioning Numbers",
  "/worksheet-creators/stage-1/number/adding-taking-away/": "Adding and Taking Away",
  "/worksheet-creators/stage-1/number/equal-groups/": "Equal Groups",
  "/worksheet-creators/stage-1/measurement-space/position/": "Position",
  "/worksheet-creators/stage-1/measurement-space/length/": "Length",
  "/worksheet-creators/stage-1/measurement-space/halves-quarters-eighths/": "Halves, Quarters and Eighths",
  "/worksheet-creators/stage-1/measurement-space/2d-shapes/": "2D Shapes",
  "/worksheet-creators/stage-1/measurement-space/area/": "Area",
  "/worksheet-creators/stage-1/measurement-space/3d-objects/": "3D Objects",
  "/worksheet-creators/stage-1/measurement-space/volume-capacity/": "Capacity and Volume",
  "/worksheet-creators/stage-1/measurement-space/mass/": "Mass",
  "/worksheet-creators/stage-1/measurement-space/time/": "Time",
  "/worksheet-creators/stage-1/statistics-probability/data-collecting/": "Collecting Data",
  "/worksheet-creators/stage-1/statistics-probability/data-interpreting/": "Reading Graphs and Tables",
  "/worksheet-creators/stage-1/statistics-probability/chance/": "Chance",
  "/worksheet-creators/stage-2/number/whole-numbers/": "Whole Numbers",
  "/worksheet-creators/stage-2/number/decimals/": "Decimals",
  "/worksheet-creators/stage-2/number/addition-subtraction/": "Addition and Subtraction",
  "/worksheet-creators/stage-2/number/additive-number-sentences/": "Missing Numbers: Adding and Subtracting",
  "/worksheet-creators/stage-2/number/multiplication-division/": "Multiplication and Division",
  "/worksheet-creators/stage-2/number/multiplicative-number-sentences/": "Missing Numbers: Multiplying and Dividing",
  "/worksheet-creators/stage-2/number/fractions/": "Fractions",
  "/worksheet-creators/stage-2/measurement-space/position/": "Maps and Directions",
  "/worksheet-creators/stage-2/measurement-space/length/": "Length",
  "/worksheet-creators/stage-2/measurement-space/angles/": "Angles",
  "/worksheet-creators/stage-2/measurement-space/2d-shapes/": "2D Shapes",
  "/worksheet-creators/stage-2/measurement-space/transformations/": "Moving and Joining Shapes",
  "/worksheet-creators/stage-2/measurement-space/area/": "Area",
  "/worksheet-creators/stage-2/measurement-space/3d-objects/": "3D Objects",
  "/worksheet-creators/stage-2/measurement-space/volume-capacity/": "Capacity and Volume",
  "/worksheet-creators/stage-2/measurement-space/mass/": "Mass",
  "/worksheet-creators/stage-2/measurement-space/time/": "Time",
  "/worksheet-creators/stage-2/statistics-probability/data-collecting-graphing/": "Collecting and Graphing Data",
  "/worksheet-creators/stage-2/statistics-probability/data-interpreting/": "Reading Tables and Graphs",
  "/worksheet-creators/stage-2/statistics-probability/chance/": "Chance",
  /* ---- Stage 3 (levels are the syllabus parts: Part A / Parts A and B) ---- */
  "/worksheet-creators/stage-3/number/whole-numbers-integers/": "Represents Numbers: Whole Numbers and Integers",
  "/worksheet-creators/stage-3/number/decimals/": "Represents Numbers: Decimals",
  "/worksheet-creators/stage-3/number/percentages/": "Represents Numbers: Percentages",
  "/worksheet-creators/stage-3/number/additive-relations/": "Additive Relations",
  "/worksheet-creators/stage-3/number/multiplying-dividing/": "Multiplicative Relations: Multiplying and Dividing",
  "/worksheet-creators/stage-3/number/number-sentences-patterns/": "Multiplicative Relations: Number Sentences and Patterns",
  "/worksheet-creators/stage-3/number/fractions/": "Fractions: Comparing, Adding and Subtracting",
  "/worksheet-creators/stage-3/number/fractions-of-quantities/": "Fractions: Fractions of Quantities",
  "/worksheet-creators/stage-3/measurement-space/position/": "Geometric Measure: Position",
  "/worksheet-creators/stage-3/measurement-space/length/": "Geometric Measure: Length",
  "/worksheet-creators/stage-3/measurement-space/angles/": "Geometric Measure: Angles",
  "/worksheet-creators/stage-3/measurement-space/2d-shapes/": "2D Spatial Structure: Shapes and Transformations",
  "/worksheet-creators/stage-3/measurement-space/area-rectangles/": "2D Spatial Structure: Area of Rectangles",
  "/worksheet-creators/stage-3/measurement-space/area-triangles-composite/": "2D Spatial Structure: Area of Composite Figures, Parallelograms and Triangles",
  "/worksheet-creators/stage-3/measurement-space/3d-objects/": "3D Spatial Structure: 3D Objects",
  "/worksheet-creators/stage-3/measurement-space/volume-capacity/": "3D Spatial Structure: Volume and Capacity",
  "/worksheet-creators/stage-3/measurement-space/mass/": "Non-Spatial Measure: Mass",
  "/worksheet-creators/stage-3/measurement-space/time/": "Non-Spatial Measure: Time",
  "/worksheet-creators/stage-3/statistics-probability/data-collecting-displaying/": "Data: Collecting and Displaying Data",
  "/worksheet-creators/stage-3/statistics-probability/data-interpreting/": "Data: Interpreting Data",
  "/worksheet-creators/stage-3/statistics-probability/chance/": "Chance",
  /* ---- Stage 4 ---- */
  "/worksheet-creators/stage-4/number/computation-with-integers/": "Computation with Integers",
  "/worksheet-creators/stage-4/number/fractions-decimals-percentages.html": "Fractions, Decimals and Percentages",
  "/worksheet-creators/stage-4/ratios-rates/ratios-and-rates/": "Ratios and Rates",
  "/worksheet-creators/stage-4/algebra/algebraic-techniques/": "Algebraic Techniques",
  "/worksheet-creators/stage-4/number/indices/": "Indices",
  "/worksheet-creators/stage-4/algebra/equations/": "Equations",
  "/worksheet-creators/stage-4/algebra/linear-relationships/": "Linear Relationships",
  "/worksheet-creators/stage-4/measurement-space/length/": "Length",
  "/worksheet-creators/stage-4/measurement-space/pythagoras-theorem/": "Right-Angled Triangles (Pythagoras' Theorem)",
  "/worksheet-creators/stage-4/measurement-space/area/": "Area",
  "/worksheet-creators/stage-4/measurement-space/volume/": "Volume",
  "/worksheet-creators/stage-4/measurement-space/angle-relationships/": "Angle Relationships",
  "/worksheet-creators/stage-4/measurement-space/properties-of-geometrical-figures/": "Properties of Geometrical Figures",
  "/worksheet-creators/stage-4/statistics-probability/data-classification-visualisation/": "Data Classification and Visualisation",
  "/worksheet-creators/stage-4/statistics-probability/data-analysis/": "Data Analysis",
  "/worksheet-creators/stage-4/statistics-probability/probability/": "Probability",
  /* ---- Stage 5 (levels Basic / Expected; each outcome is Core or Path) ---- */
  "/worksheet-creators/stage-5/number/financial-mathematics-a/": "Financial Mathematics A: Earning, Spending and Simple Interest",
  "/worksheet-creators/stage-5/number/financial-mathematics-b/": "Financial Mathematics B: Compound Interest and Depreciation",
  "/worksheet-creators/stage-5/algebra/algebraic-techniques-a/": "Algebraic Techniques A: Algebraic Fractions and Expanding",
  "/worksheet-creators/stage-5/algebra/algebraic-techniques-b/": "Algebraic Techniques B: Factorising and Binomial Products",
  "/worksheet-creators/stage-5/algebra/algebraic-techniques-c/": "Algebraic Techniques C: Special Products and Factorising",
  "/worksheet-creators/stage-5/number/indices-a/": "Indices A: Index Laws, Zero and Negative Indices",
  "/worksheet-creators/stage-5/number/indices-b/": "Indices B: Negative Indices in Algebra",
  "/worksheet-creators/stage-5/number/indices-c/": "Indices C: Surds and Fractional Indices",
  "/worksheet-creators/stage-5/algebra/equations-a/": "Equations A: Linear Equations",
  "/worksheet-creators/stage-5/algebra/equations-b/": "Equations B: Quadratics, Cubics and Inequalities",
  "/worksheet-creators/stage-5/algebra/equations-c/": "Equations C: Literal, Quadratic and Simultaneous Equations",
  "/worksheet-creators/stage-5/algebra/linear-relationships-a/": "Linear Relationships A: Midpoint, Gradient and Distance",
  "/worksheet-creators/stage-5/algebra/linear-relationships-b/": "Linear Relationships B: Gradient–Intercept Form",
  "/worksheet-creators/stage-5/algebra/linear-relationships-c/": "Linear Relationships C: Coordinate Geometry and Transformations",
  "/worksheet-creators/stage-5/algebra/non-linear-relationships-a/": "Non-Linear Relationships A: Tables and Graphs",
  "/worksheet-creators/stage-5/algebra/non-linear-relationships-b/": "Non-Linear Relationships B: Parabolas and Exponential Curves",
  "/worksheet-creators/stage-5/algebra/non-linear-relationships-c/": "Non-Linear Relationships C: Parabolas, Hyperbolas, Circles and More",
  "/worksheet-creators/stage-5/ratios-rates/variation-and-rates-a/": "Variation and Rates of Change A: Direct and Inverse Variation",
  "/worksheet-creators/stage-5/ratios-rates/variation-and-rates-b/": "Variation and Rates of Change B: Rates of Change",
  "/worksheet-creators/stage-5/algebra/polynomials/": "Polynomials",
  "/worksheet-creators/stage-5/algebra/logarithms/": "Logarithms",
  "/worksheet-creators/stage-5/algebra/functions-and-other-graphs/": "Functions and Other Graphs",
  "/worksheet-creators/stage-5/number/numbers-of-any-magnitude/": "Numbers of Any Magnitude",
  "/worksheet-creators/stage-5/measurement-space/trigonometry-a/": "Trigonometry A: Right-Angled Triangles",
  "/worksheet-creators/stage-5/measurement-space/trigonometry-b/": "Trigonometry B: Elevation, Depression and Bearings",
  "/worksheet-creators/stage-5/measurement-space/trigonometry-c/": "Trigonometry C: Non-Right-Angled Triangles and 3D Problems",
  "/worksheet-creators/stage-5/measurement-space/trigonometry-d/": "Trigonometry D: The Unit Circle and Trigonometric Equations",
  "/worksheet-creators/stage-5/measurement-space/area-and-surface-area-a/": "Area and Surface Area A: Composite Areas, Prisms and Cylinders",
  "/worksheet-creators/stage-5/measurement-space/area-and-surface-area-b/": "Area and Surface Area B: Pyramids, Cones and Spheres",
  "/worksheet-creators/stage-5/measurement-space/volume-a/": "Volume A: Prisms, Cylinders and Composite Solids",
  "/worksheet-creators/stage-5/measurement-space/volume-b/": "Volume B: Pyramids, Cones and Spheres",
  "/worksheet-creators/stage-5/measurement-space/geometrical-figures-a/": "Properties of Geometrical Figures A: Similar Figures and Scale",
  "/worksheet-creators/stage-5/measurement-space/geometrical-figures-b/": "Properties of Geometrical Figures B: Congruence, Similarity and Reasoning",
  "/worksheet-creators/stage-5/measurement-space/geometrical-figures-c/": "Properties of Geometrical Figures C: Geometric Proofs",
  "/worksheet-creators/stage-5/measurement-space/circle-geometry/": "Circle Geometry",
  "/worksheet-creators/stage-5/measurement-space/introduction-to-networks/": "Introduction to Networks",
  "/worksheet-creators/stage-5/statistics-probability/data-analysis-a/": "Data Analysis A: Quartiles, Box Plots and Standard Deviation",
  "/worksheet-creators/stage-5/statistics-probability/data-analysis-b/": "Data Analysis B: Bivariate Data",
  "/worksheet-creators/stage-5/statistics-probability/data-analysis-c/": "Data Analysis C: Statistical Inquiries and Media Reports",
  "/worksheet-creators/stage-5/statistics-probability/probability-a/": "Probability A: Multistage Chance Experiments",
  "/worksheet-creators/stage-5/statistics-probability/probability-b/": "Probability B: Venn Diagrams, Two-Way Tables and Conditional Probability"
};

window.MMT_WHOLE_TOPIC_ORDERS = {
  "/interactive-tools/stage-4/algebra/what-can-n-be/teaching-order.html": "Stage 4 Algebraic Techniques",
  "/interactive-tools/stage-4/algebra/is-it-true/teaching-order.html": "Stage 4 Equations",
  "/interactive-tools/stage-4/algebra/whats-between/teaching-order.html": "Stage 4 Linear Relationships",
  "/interactive-tools/stage-4/measurement-space/is-there-a-quicker-way/teaching-order.html": "Stage 4 Length",
  "/interactive-tools/stage-4/measurement-space/squares-on-the-sides/teaching-order.html": "Stage 4 Pythagoras",
  "/interactive-tools/stage-4/number/what-is-the-little-number-doing/teaching-order.html": "Stage 4 Indices",
  "/interactive-tools/stage-4/statistics-probability/bin-toss/teaching-order.html": "Stage 4 Probability",
  "/interactive-tools/stage-5/statistics-probability/two-shots/teaching-order.html": "Stage 5 Probability",
  "/teaching-orders/stage-4/data-classification-and-visualisation.html": "Stage 4 Data Classification and Visualisation",
  "/teaching-orders/stage-4/data-analysis.html": "Stage 4 Data Analysis",
  "/teaching-orders/stage-4/integers.html": "Stage 4 Computation with Integers",
  "/teaching-orders/stage-4/fractions-decimals-percentages.html": "Stage 4 Fractions, Decimals and Percentages",
  "/teaching-orders/stage-4/ratios-and-rates.html": "Stage 4 Ratios and Rates",
  "/teaching-orders/stage-4/area.html": "Stage 4 Area",
  "/teaching-orders/stage-4/volume.html": "Stage 4 Volume",
  "/teaching-orders/stage-4/angle-relationships.html": "Stage 4 Angle Relationships",
  "/teaching-orders/stage-4/properties-of-geometrical-figures.html": "Stage 4 Properties of Geometrical Figures",
  "/teaching-orders/stage-5/data-analysis-a.html": "Stage 5 Data Analysis A",
  "/teaching-orders/stage-5/data-analysis-b.html": "Stage 5 Data Analysis B",
  "/teaching-orders/stage-5/data-analysis-c.html": "Stage 5 Data Analysis C",
  "/teaching-orders/stage-5/trigonometry-a.html": "Stage 5 Trigonometry A",
  "/teaching-orders/stage-5/trigonometry-b.html": "Stage 5 Trigonometry B",
  "/teaching-orders/stage-5/trigonometry-c.html": "Stage 5 Trigonometry C",
  "/teaching-orders/stage-5/trigonometry-d.html": "Stage 5 Trigonometry D",
  "/teaching-orders/stage-5/area-and-surface-area-a.html": "Stage 5 Area and Surface Area A",
  "/teaching-orders/stage-5/area-and-surface-area-b.html": "Stage 5 Area and Surface Area B",
  "/teaching-orders/stage-5/volume-a.html": "Stage 5 Volume A",
  "/teaching-orders/stage-5/volume-b.html": "Stage 5 Volume B",
  "/teaching-orders/stage-5/properties-of-geometrical-figures-a.html": "Stage 5 Properties of Geometrical Figures A",
  "/teaching-orders/stage-5/properties-of-geometrical-figures-b.html": "Stage 5 Properties of Geometrical Figures B",
  "/teaching-orders/stage-5/properties-of-geometrical-figures-c.html": "Stage 5 Properties of Geometrical Figures C",
  "/teaching-orders/stage-5/circle-geometry.html": "Stage 5 Circle Geometry",
  "/teaching-orders/stage-5/introduction-to-networks.html": "Stage 5 Introduction to Networks",
  "/teaching-orders/stage-5/financial-mathematics-a.html": "Stage 5 Financial Mathematics A",
  "/teaching-orders/stage-5/financial-mathematics-b.html": "Stage 5 Financial Mathematics B",
  "/teaching-orders/stage-5/algebraic-techniques-a.html": "Stage 5 Algebraic Techniques A",
  "/teaching-orders/stage-5/algebraic-techniques-b.html": "Stage 5 Algebraic Techniques B",
  "/teaching-orders/stage-5/algebraic-techniques-c.html": "Stage 5 Algebraic Techniques C",
  "/teaching-orders/stage-5/indices-a.html": "Stage 5 Indices A",
  "/teaching-orders/stage-5/indices-b.html": "Stage 5 Indices B",
  "/teaching-orders/stage-5/indices-c.html": "Stage 5 Indices C",
  "/teaching-orders/stage-5/equations-a.html": "Stage 5 Equations A",
  "/teaching-orders/stage-5/equations-b.html": "Stage 5 Equations B",
  "/teaching-orders/stage-5/equations-c.html": "Stage 5 Equations C",
  "/teaching-orders/stage-5/numbers-of-any-magnitude.html": "Stage 5 Numbers of Any Magnitude",
  "/teaching-orders/stage-5/polynomials.html": "Stage 5 Polynomials",
  "/teaching-orders/stage-5/logarithms.html": "Stage 5 Logarithms",
  "/teaching-orders/stage-5/functions-and-other-graphs.html": "Stage 5 Functions and Other Graphs",
  "/teaching-orders/stage-5/linear-relationships-a.html": "Stage 5 Linear Relationships A",
  "/teaching-orders/stage-5/linear-relationships-b.html": "Stage 5 Linear Relationships B",
  "/teaching-orders/stage-5/linear-relationships-c.html": "Stage 5 Linear Relationships C",
  "/teaching-orders/stage-5/non-linear-relationships-a.html": "Stage 5 Non-linear Relationships A",
  "/teaching-orders/stage-5/non-linear-relationships-b.html": "Stage 5 Non-linear Relationships B",
  "/teaching-orders/stage-5/non-linear-relationships-c.html": "Stage 5 Non-linear Relationships C",
  "/teaching-orders/stage-5/variation-and-rates-of-change-a.html": "Stage 5 Variation and Rates of Change A",
  "/teaching-orders/stage-5/variation-and-rates-of-change-b.html": "Stage 5 Variation and Rates of Change B",
};
